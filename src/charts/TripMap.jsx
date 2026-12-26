import { useEffect, useMemo, useState } from 'react'
import { useWidth } from './useWidth.js'

// The field trip of December 2026 on a map of Tanzania: the roads driven by
// 4x4 day by day (OpenStreetMap roads, public/data/trip_routes.geojson), the
// twelve facilities visited (a small square with the team's code), the towns
// where I slept, and my outings as orange dots, sized by distance. The regions
// are drawn pale, the ones I worked in a step darker.
// props: places (trip_places rows), days (trip_days rows), walks (trip_walks
//   rows), routes (trip_routes.geojson, fetched by the page), aria,
//   side (optional: a list to set beside the map in place of the days)
const BASE = import.meta.env.BASE_URL

export function useJson(path) {
  const [d, setD] = useState(null)
  useEffect(() => {
    let alive = true
    fetch(`${BASE}${path}`).then((r) => (r.ok ? r.json() : null)).then((x) => alive && setD(x || { features: [] })).catch(() => alive && setD({ features: [] }))
    return () => { alive = false }
  }, [path])
  return d
}

export default function TripMap({ places, days, walks, routes, aria, side }) {
  const [ref, width] = useWidth(860)
  const regions = useJson('data/tz_regions.geojson')

  const geo = useMemo(() => {
    if (!regions || !regions.features.length) return null
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const f of regions.features) {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
      for (const p of polys) for (const [lo, la] of p[0]) { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la) }
    }
    return { x0, y0, x1, y1 }
  }, [regions])

  const W = Math.max(280, width)
  const narrow = W < 560
  const pad = narrow ? 6 : 10
  const H = geo ? Math.round(((geo.y1 - geo.y0) / (geo.x1 - geo.x0)) * (W - 2 * pad) + 2 * pad) : Math.round(W * 0.95)
  const px = (lo) => pad + ((lo - geo.x0) / (geo.x1 - geo.x0)) * (W - 2 * pad)
  const py = (la) => pad + ((geo.y1 - la) / (geo.y1 - geo.y0)) * (H - 2 * pad)
  const path = (rings) => rings.map((r) => r.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('') + 'Z').join('')

  const at = useMemo(() => Object.fromEntries(places.map((p) => [p.place, p])), [places])
  const facs = places.filter((p) => p.kind === 'facility')
  const workRegions = new Set(facs.map((p) => p.region))
  // the towns named on the map: where the trip began and every town I slept in
  const run = days.filter((d) => d.planned !== '1')
  const nights = [...new Set([run.length && run[0].stops ? run[0].stops.split('>')[0] : null, ...run.map((d) => d.night)])].filter((n) => n && at[n])
  // outings added up by place
  const dots = useMemo(() => {
    const m = {}
    for (const w of walks) { const o = (m[w.place] = m[w.place] || { place: w.place, km: 0, n: 0 }); o.km += Number(w.distance_km) || 0; o.n += 1 }
    return Object.values(m).filter((d) => at[d.place]).sort((a, b) => b.km - a.km)
  }, [walks, at])
  const maxKm = Math.max(1, ...dots.map((d) => d.km))
  const rOf = (km) => (narrow ? 2.6 : 3.4) + Math.sqrt(km / maxKm) * (narrow ? 9 : 14)

  // labels, placed one by one where they do not cover another
  const labels = useMemo(() => {
    if (!geo) return []
    const fs = narrow ? 9 : 11
    const boxes = []
    const out = []
    const hit = (b) => boxes.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h)
    // the marks themselves are kept clear too
    for (const f of facs) { const x = px(Number(f.lng)), y = py(Number(f.lat)); boxes.push({ x: x - 4, y: y - 4, w: 8, h: 8 }) }
    for (const d of dots) { const x = px(Number(at[d.place].lng)), y = py(Number(at[d.place].lat)), r = rOf(d.km); boxes.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r }) }
    const place = (text, x, y, cls, gap) => {
      const w = text.length * fs * 0.58, h = fs
      const ring = (g) => [[g, -h / 2, 'start'], [-g - w, -h / 2, 'end'], [-w / 2, -g - h, 'middle'], [-w / 2, g, 'middle'], [g, -h - g / 2, 'start'], [g, g / 2, 'start'], [-g - w, -h - g / 2, 'end'], [-g - w, g / 2, 'end']]
      // nearest first; further out only when the near places are taken
      const tries = [...ring(gap), ...ring(gap * 2.2), ...ring(gap * 3.4)]
      const put = (dx, dy, anchor, lead) => {
        const b = { x: x + dx, y: y + dy, w, h }
        boxes.push(b)
        out.push({ text, x: anchor === 'start' ? b.x : anchor === 'end' ? b.x + w : b.x + w / 2, y: b.y + h * 0.82, anchor, cls, lead: lead ? [x, y, anchor === 'start' ? b.x - 1 : anchor === 'end' ? b.x + w + 1 : b.x + w / 2, b.y + (dy < 0 ? h : 0)] : null })
      }
      for (let i = 0; i < tries.length; i++) {
        const [dx, dy, anchor] = tries[i]
        const b = { x: x + dx, y: y + dy, w, h }
        if (b.x < 0 || b.x + w > W || b.y < 0 || b.y + h > H || hit(b)) continue
        put(dx, dy, anchor, i >= 8)
        return
      }
      // every place is taken: the label still goes on, to the right
      put(gap, -h / 2, 'start', false)
    }
    for (const f of facs.slice().sort((a, b) => (a.visit_date < b.visit_date ? -1 : 1))) place(f.team, px(Number(f.lng)), py(Number(f.lat)), 'tmap__t', 6)
    for (const n of nights) {
      const p = at[n], d = dots.find((x) => x.place === n)
      place(n, px(Number(p.lng)), py(Number(p.lat)), 'tmap__town', d ? rOf(d.km) + 3 : 5)
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, W, H, places, walks, days])

  const lines = (routes && routes.features) || []
  const drawn = lines.filter((f) => !f.properties.planned)
  const planned = lines.filter((f) => f.properties.planned)
  const line = (f) => f.geometry.coordinates.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('')

  return (
    <div className="tmap">
      <ul className="tmap__key" aria-hidden="true">
        <li><i className="tmap__k-road" />the road, by 4x4</li>
        <li><i className="tmap__k-fac" />a team visited</li>
        <li><i className="tmap__k-dot" />my outings, bigger for more km</li>
      </ul>
      <div className="tmap__body">
      <div className="tmap__map" ref={ref}>
      {geo ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="tmap__svg">
          <g className="tmap__regions">
            {regions.features.map((f) => {
              const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
              return <path key={f.properties.region} d={polys.map((p) => path(p)).join('')} className={workRegions.has(f.properties.region) ? 'is-work' : ''} />
            })}
          </g>
          <g className="tmap__planned">{planned.map((f) => <path key={f.properties.date} d={line(f)} />)}</g>
          <g className="tmap__roads">{drawn.map((f) => <path key={f.properties.date} d={line(f)} />)}</g>
          <g className="tmap__dots">
            {dots.map((d) => { const p = at[d.place]; return <circle key={d.place} cx={px(Number(p.lng))} cy={py(Number(p.lat))} r={rOf(d.km)}><title>{`${d.place}: ${d.n} outing${d.n > 1 ? 's' : ''}, ${d.km.toFixed(1)} km`}</title></circle> })}
          </g>
          <g className="tmap__facs">
            {facs.map((f) => { const x = px(Number(f.lng)), y = py(Number(f.lat)), s = narrow ? 5 : 6.5; return <rect key={f.place} x={x - s / 2} y={y - s / 2} width={s} height={s}><title>{`${f.team}, ${f.facility} (${f.council})`}</title></rect> })}
          </g>
          <g className="tmap__labels">
            {labels.filter((l) => l.lead).map((l) => <line key={`l${l.text}`} x1={l.lead[0]} y1={l.lead[1]} x2={l.lead[2]} y2={l.lead[3]} className="tmap__lead" />)}
            {labels.map((l) => <text key={l.cls + l.text} x={l.x} y={l.y} textAnchor={l.anchor} className={l.cls}>{l.text}</text>)}
          </g>
        </svg>
      ) : <div style={{ height: H }} />}
      </div>
      {side || <TripDays places={places} days={days} routes={routes} />}
      </div>
    </div>
  )
}

// The drive, day by day: the date, the stops, the km and the team visited.
function TripDays({ places, days, routes }) {
  const at = Object.fromEntries(places.map((p) => [p.place, p]))
  const kmOf = Object.fromEntries(((routes && routes.features) || []).map((f) => [f.properties.date, f.properties.km]))
  const name = (s) => (at[s] && at[s].kind === 'facility' ? at[s].team : s)
  const rows = days.filter((d) => d.planned !== '1')
  return (
    <ol className="tdays" style={{ '--rows': Math.ceil(rows.length / 2), '--n': rows.length }}>
      {rows.map((d) => {
        const st = d.stops ? d.stops.split('>') : []
        const ends = st.length ? [...new Set([st[0], ...st.filter((s) => at[s] && at[s].kind === 'facility').map(name), st[st.length - 1]])] : []
        const dt = new Date(`${d.date}T00:00:00Z`)
        return (
          <li key={d.date}>
            <span className="tdays__d">{dt.getUTCDate()} Dec</span>
            <span className="tdays__r">{st.length ? ends.join(' · ') : `A day in ${d.night}`}</span>
            <span className="tdays__k">{kmOf[d.date] != null && st.length ? `${Math.round(kmOf[d.date]).toLocaleString('en-GB')} km` : ''}</span>
          </li>
        )
      })}
    </ol>
  )
}
