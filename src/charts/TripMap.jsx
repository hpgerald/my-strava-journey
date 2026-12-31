import { useEffect, useMemo, useState } from 'react'
import { useWidth } from './useWidth.js'
import { useBook } from '../components/BookContext.js'
import { useInView } from '../components/Reveal.jsx'
import { motionOK } from '../motion/env.js'

// The field trip of December 2026, told on one map of Tanzania.
//   - the whole country, its neighbours named around it, the lakes and the
//     ocean; the regions of the trip stand out from the rest: darker where a
//     team worked, lighter where I only passed or slept;
//   - the road driven by 4x4 (OpenStreetMap roads, trip_routes.geojson), one
//     line a day, from pale to black as the days go on, each day numbered;
//   - the twelve teams as squares with their codes, my outings as orange dots
//     sized by distance, and a few notes on the days worth telling;
//   - under the map, the two rhythms of the trip day by day: km driven above
//     the line and km on foot below it;
//   - beside the map, the days in order. Pointing at a day anywhere (a line,
//     a number, a bar, a row) lights it up everywhere and shows what happened;
//     a click keeps it lit.
// In the book the map is drawn still and plain (no day numbers or notes: the
// page is small, and the days list and the strip tell the days).
// props: places, days, walks (trip tables), routes (trip_routes.geojson), aria,
//   side (optional list to set beside the map in place of the days)
const BASE = import.meta.env.BASE_URL
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const dayNum = (iso) => parseInt(iso.slice(8), 10)
const n0 = (v) => Math.round(v).toLocaleString('en-GB')
const k1 = (v) => (Number(v) || 0).toFixed(1)

export function useJson(path) {
  const [d, setD] = useState(null)
  useEffect(() => {
    let alive = true
    fetch(`${BASE}${path}`).then((r) => (r.ok ? r.json() : null)).then((x) => alive && setD(x || { features: [] })).catch(() => alive && setD({ features: [] }))
    return () => { alive = false }
  }, [path])
  return d
}

// the neighbours, the lakes and the ocean, named where there is room
const CONTEXT = [
  ['KENYA', 37.4, -0.86], ['UGANDA', 30.9, -0.86], ['RWANDA', 29.75, -1.95], ['BURUNDI', 29.75, -3.55], ['DR CONGO', 29.4, -8.2],
  ['ZAMBIA', 31.3, -9.75], ['MALAWI', 33.55, -10.55], ['MOZAMBIQUE', 37.4, -11.95],
]
const WATER = [['Lake Victoria', 32.75, -1.2], ['Lake Tanganyika', 29.95, -5.6], ['Lake Nyasa', 34.6, -11.0], ['Indian Ocean', 40.3, -7.6]]
// a context label kept inside the map, however narrow
const ctxX = (x, text, fs, W, caps) => { const w = text.length * fs * (caps ? 0.8 : 0.62); return Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)) }

export default function TripMap({ places, days, walks, routes, aria, side, strip = true, even = false }) {
  const book = useBook()
  const [ref, width] = useWidth(860)
  const [root, inView] = useInView({ threshold: 0.2 })
  const regions = useJson('data/tz_regions.geojson')
  const africa = useJson('data/africa.geojson')
  const lakes = useJson('data/tz_lakes.geojson')
  const [hover, setHover] = useState(null) // { date } or { kind, id }
  const [sel, setSel] = useState(null) // a date kept lit by a click
  const [tip, setTip] = useState(null) // { x, y, html }
  const animate = !book && motionOK()
  const [phase, setPhase] = useState('play') // 'reset' clears the roads at once, 'play' draws them day by day
  const replay = () => { setSel(null); hide(); setPhase('reset'); requestAnimationFrame(() => requestAnimationFrame(() => setPhase('play'))) }

  const geo = useMemo(() => {
    if (!regions || !regions.features.length) return null
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const f of regions.features) {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
      for (const p of polys) for (const [lo, la] of p[0]) { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la) }
    }
    const m = 0.45
    return { x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m }
  }, [regions])

  const W = Math.max(280, width)
  const narrow = !book && W < 560
  const H = geo ? Math.round(((geo.y1 - geo.y0) / (geo.x1 - geo.x0)) * W) : Math.round(W * 0.97)
  const px = (lo) => ((lo - geo.x0) / (geo.x1 - geo.x0)) * W
  const py = (la) => ((geo.y1 - la) / (geo.y1 - geo.y0)) * H
  const ring = (r) => r.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('') + 'Z'
  const polyPath = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p.map(ring).join('')).join('')

  const at = useMemo(() => Object.fromEntries(places.map((p) => [p.place, p])), [places])
  const run = days.filter((d) => d.planned !== '1')
  const facs = places.filter((p) => p.kind === 'facility')
  const legs = ((routes && routes.features) || []).filter((f) => !f.properties.planned)
  const planned = ((routes && routes.features) || []).filter((f) => f.properties.planned)
  const legOf = Object.fromEntries(legs.map((f) => [f.properties.date, f]))
  const stopsOf = (d) => (d.stops ? d.stops.split('>') : [])
  // the regions of the trip: where a team worked, and where I passed or slept
  const workRegions = new Set(facs.map((p) => p.region))
  const tripRegions = new Set(run.flatMap((d) => [...stopsOf(d), d.night]).map((n) => at[n] && at[n].region).filter(Boolean))
  const walksOn = (iso) => walks.filter((w) => w.date === iso)

  // outings added up by place, and the days each place was walked
  const dots = useMemo(() => {
    const m = {}
    for (const w of walks) { const o = (m[w.place] = m[w.place] || { place: w.place, km: 0, n: 0, dates: new Set() }); o.km += Number(w.distance_km) || 0; o.n += 1; o.dates.add(w.date) }
    return Object.values(m).filter((d) => at[d.place]).sort((a, b) => b.km - a.km)
  }, [walks, at])
  const maxKm = Math.max(1, ...dots.map((d) => d.km))
  const rOf = (km) => (narrow || book ? 2.4 : 3.2) + Math.sqrt(km / maxKm) * (narrow || book ? 8 : 13)

  // the day lit now: a pointer wins over a click
  const lit = hover && hover.date ? hover.date : sel
  const dayIdx = Object.fromEntries(run.map((d, i) => [d.date, i]))
  const shade = (i) => { const t = run.length > 1 ? i / (run.length - 1) : 1; const v = Math.round(170 - t * 146); return `rgb(${v},${v},${v})` }

  // the day's outings, grouped by place: "1.1, 3.4 and 2.3 km in Musoma"
  const footLine = (ws) => {
    const by = new Map()
    for (const w of ws) { const p = at[w.place] && at[w.place].kind === 'facility' ? `at ${at[w.place].facility}` : `in ${w.place}`; by.set(p, [...(by.get(p) || []), k1(w.distance_km)]) }
    const and = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0])
    return [...by].map(([p, ks]) => `${and(ks)} km ${p}`).join('; ')
  }
  // what a day was, in a few lines
  const dayTip = (iso) => {
    const d = run.find((x) => x.date === iso)
    if (!d) return ''
    const dt = new Date(`${iso}T00:00:00Z`)
    const st = stopsOf(d)
    const leg = legOf[iso]
    const teams = st.filter((s) => at[s] && at[s].kind === 'facility').map((s) => at[s])
    const ws = walksOn(iso)
    const name = (s) => (at[s] && at[s].kind === 'facility' ? at[s].team : s)
    const route = st.length ? [...st.map(name)].filter((s, i, a) => s !== a[i - 1]).join(' → ') : `A day in ${d.night}`
    return [
      `<b>${WD[dt.getUTCDay()]} ${dayNum(iso)} Dec</b> · day ${dayIdx[iso] + 1} of ${run.length}`,
      route,
      d.mode === 'foot' ? 'On foot, no driving' : leg ? `${n0(leg.properties.km)} km by road` : 'No driving',
      ...teams.map((t) => `<b>${t.team}</b> ${t.facility}, ${t.council}`),
      ws.length ? `My outings: ${footLine(ws)}` : '',
      `Slept in ${d.night}`,
    ].filter(Boolean).join('<br>')
  }
  const facTip = (f) => `<b>${f.team}</b> · ${f.facility}<br>${f.council}, ${f.region}<br>Visited ${dayNum(f.visit_date)} Dec`
  const dotTip = (d) => `<b>${d.place}</b><br>${d.n} ${d.n === 1 ? 'outing' : 'outings'} on foot, ${k1(d.km)} km<br>${[...d.dates].sort().map((x) => `${dayNum(x)} Dec`).join(', ')}`
  const regTip = (r) => `<b>${r}</b><br>${workRegions.has(r) ? `${facs.filter((f) => f.region === r).map((f) => f.team).join(', ')} worked here` : tripRegions.has(r) ? 'On the way' : 'Not on this trip'}`

  // pointer helpers: a tip that follows the pointer inside the map box
  const show = (e, html, h) => {
    if (book) return
    const box = e.currentTarget.ownerSVGElement ? e.currentTarget.ownerSVGElement.parentElement.getBoundingClientRect() : e.currentTarget.closest('.tmap__map, .tstrip').getBoundingClientRect()
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, html, w: box.width, host: e.currentTarget.closest('.tstrip') ? 'strip' : 'map' })
    setHover(h)
  }
  const hide = () => { setTip(null); setHover(null) }
  const pick = (iso) => setSel((s) => (s === iso ? null : iso))

  // labels, placed one by one where they do not cover another
  const labels = useMemo(() => {
    if (!geo) return []
    const fs = narrow ? 9 : book ? 14 : 11 // the book raises small labels for print, so it keeps more room
    const boxes = []
    const out = []
    const hit = (b) => boxes.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h)
    for (const f of facs) { const x = px(Number(f.lng)), y = py(Number(f.lat)); boxes.push({ x: x - 4, y: y - 4, w: 8, h: 8 }) }
    for (const d of dots) { const x = px(Number(at[d.place].lng)), y = py(Number(at[d.place].lat)), r = rOf(d.km); boxes.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r }) }
    const put = (text, x, y, cls, gap) => {
      const w = text.length * fs * 0.6, h = fs
      const ringAt = (g) => [[g, -h / 2, 'start'], [-g - w, -h / 2, 'end'], [-w / 2, -g - h, 'middle'], [-w / 2, g, 'middle'], [g, -h - g / 2, 'start'], [g, g / 2, 'start'], [-g - w, -h - g / 2, 'end'], [-g - w, g / 2, 'end']]
      const tries = [...ringAt(gap), ...ringAt(gap * 2.2), ...ringAt(gap * 3.4)]
      for (let i = 0; i <= tries.length; i++) {
        const [dx, dy, anchor] = tries[i] || tries[0]
        const b = { x: x + dx, y: y + dy, w, h }
        if (i < tries.length && (b.x < 0 || b.x + w > W || b.y < 0 || b.y + h > H || hit(b))) continue
        boxes.push(b)
        out.push({ text, x: anchor === 'start' ? b.x : anchor === 'end' ? b.x + w : b.x + w / 2, y: b.y + h * 0.82, anchor, cls, lead: i >= 8 && i < tries.length ? [x, y, anchor === 'start' ? b.x - 1 : anchor === 'end' ? b.x + w + 1 : b.x + w / 2, b.y + (dy < 0 ? h : 0)] : null })
        return
      }
    }
    for (const f of facs.slice().sort((a, b) => (a.visit_date < b.visit_date ? -1 : 1))) put(f.team, px(Number(f.lng)), py(Number(f.lat)), 'tmap__t', 6)
    const towns = [...new Set([run[0] && stopsOf(run[0])[0], ...run.map((d) => d.night)])].filter((n) => n && at[n])
    for (const n of towns) { const p = at[n], d = dots.find((x) => x.place === n); put(n, px(Number(p.lng)), py(Number(p.lat)), 'tmap__town', d ? rOf(d.km) + 3 : 5) }
    // a number on each day's line, where it does not sit on another label
    if (!narrow && !book) {
      for (const f of legs) {
        if (f.properties.km < 60) continue
        const c = f.geometry.coordinates
        for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
          const [lo, la] = c[Math.floor(t * (c.length - 1))]
          const x = px(lo), y = py(la), r = 8
          const b = { x: x - r, y: y - r, w: 2 * r, h: 2 * r }
          if (hit(b)) continue
          boxes.push(b)
          out.push({ num: dayNum(f.properties.date), date: f.properties.date, x, y })
          break
        }
      }
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, W, H, places, walks, days, routes])

  // the days worth a note, from the data: the longest, the day of two teams,
  // and the longest walk of the trip
  const notes = useMemo(() => {
    if (!geo || narrow || book || even || !legs.length) return []
    const longest = legs.reduce((b, f) => (f.properties.km > b.properties.km ? f : b), legs[0])
    const two = run.find((d) => stopsOf(d).filter((s) => at[s] && at[s].kind === 'facility').length >= 2)
    const bestWalk = walks.reduce((b, w) => (!b || Number(w.distance_km) > Number(b.distance_km) ? w : b), null)
    const dayKm = bestWalk ? walksOn(bestWalk.date).reduce((t, w) => t + (Number(w.distance_km) || 0), 0) : 0
    const out = []
    const mid = (f) => { const c = f.geometry.coordinates; return c[Math.floor(c.length * 0.55)] }
    if (longest) { const [lo, la] = mid(longest); out.push({ date: longest.properties.date, ax: px(lo), ay: py(la), tx: px(36.9), ty: py(-10.35), anchor: 'end', lines: [`${dayNum(longest.properties.date)} Dec · ${n0(longest.properties.km)} km`, longest.properties.date === '2026-12-12' ? 'the longest day, and the hardest' : 'the longest day on the road'] }) }
    if (two) { const t = stopsOf(two).filter((s) => at[s] && at[s].kind === 'facility').map((s) => at[s]); const p = t[t.length - 1]; out.push({ date: two.date, ax: px(Number(p.lng)), ay: py(Number(p.lat)), tx: px(34.35), ty: py(-1.75), anchor: 'start', lines: [`${dayNum(two.date)} Dec · ${t.map((x) => x.team).join(' and ')}`, 'two teams in one day'] }) }
    if (bestWalk && at[bestWalk.place]) { const p = at[bestWalk.place]; out.push({ date: bestWalk.date, ax: px(Number(p.lng)), ay: py(Number(p.lat)), tx: px(37.2), ty: py(-8.55), anchor: 'start', lines: [`${dayNum(bestWalk.date)} Dec · ${k1(dayKm)} km on foot`, bestWalk.date.endsWith('12-25') ? 'Christmas in Gangilonga' : `the longest walk, in ${bestWalk.place}`] }) }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, W, H, routes, walks, days])

  const line = (f) => f.geometry.coordinates.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('')
  const drawn = !animate || (inView && phase === 'play')
  const dim = (iso) => (lit && iso !== lit ? ' is-dim' : lit === iso ? ' is-lit' : '')

  return (
    <div className={`tmap${lit ? ' has-lit' : ''}`} ref={root}>
      <ul className="tmap__key">
        <li aria-hidden="true"><i className="tmap__k-road" />the road by 4×4, pale to dark as the days go on</li>
        <li aria-hidden="true"><i className="tmap__k-fac" />a team visited</li>
        <li aria-hidden="true"><i className="tmap__k-dot" />my outings, bigger for more km</li>
        <li aria-hidden="true"><i className="tmap__k-work" />regions where a team worked</li>
        <li aria-hidden="true"><i className="tmap__k-way" />on the way</li>
        {animate ? (
          <li className="tmap__replay">
            <button type="button" onClick={replay} aria-label="Replay the trip on the map" title="Replay the trip">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" /><path d="M4.4 1.9v2.8h2.8" /></svg>
            </button>
          </li>
        ) : null}
      </ul>
      <div className={`tmap__body${even ? ' tmap__body--even' : ''}`}>
        <div className="tmap__map" ref={ref} onMouseLeave={hide}>
          {geo ? (
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="tmap__svg">
              <defs><clipPath id="tmap-clip"><rect x="0" y="0" width={W} height={H} /></clipPath></defs>
              <g clipPath="url(#tmap-clip)">
                <g className="tmap__world">
                  {(africa ? africa.features : []).filter((f) => f.properties.name !== 'Tanzania').map((f) => <path key={f.properties.name} d={polyPath(f.geometry)} />)}
                </g>
                <g className="tmap__regions">
                  {regions.features.map((f) => {
                    const r = f.properties.region
                    const cls = workRegions.has(r) ? 'is-work' : tripRegions.has(r) ? 'is-way' : ''
                    return <path key={r} d={polyPath(f.geometry)} className={cls} onMouseMove={(e) => show(e, regTip(r), { kind: 'region', id: r })} onClick={(e) => { setSel(null); show(e, regTip(r), { kind: 'region', id: r }) }} />
                  })}
                </g>
                <g className="tmap__lakes" aria-hidden="true">{(lakes ? lakes.features : []).map((f) => <path key={f.properties.name} d={polyPath(f.geometry)} />)}</g>
                <g className="tmap__ctx" aria-hidden="true">
                  {CONTEXT.map(([t, lo, la]) => <text key={t} x={ctxX(px(lo), t, book ? 12 : narrow ? 7.5 : 9.5, W, true)} y={py(la)} textAnchor="middle">{t}</text>)}
                  {WATER.map(([t, lo, la]) => <text key={t} x={ctxX(px(lo), t, book ? 12 : narrow ? 7.5 : 10, W)} y={py(la)} textAnchor="middle" className="is-water">{t}</text>)}
                </g>
              </g>
              <g className="tmap__planned">{planned.map((f) => <path key={f.properties.date} d={line(f)} />)}</g>
              <g className={`tmap__roads${drawn ? ' is-drawn' : ''}${phase === 'reset' ? ' is-reset' : ''}`}>
                {legs.map((f) => {
                  const iso = f.properties.date, i = dayIdx[iso] || 0
                  return <path key={iso} d={line(f)} pathLength="1" className={`tmap__leg${dim(iso)}`} style={{ stroke: shade(i), transitionDelay: animate ? `${i * 0.16}s` : '0s' }} />
                })}
              </g>
              {!book ? (
                <g className="tmap__hits">
                  {legs.map((f) => { const iso = f.properties.date; return <path key={iso} d={line(f)} onMouseMove={(e) => show(e, dayTip(iso), { date: iso })} onClick={(e) => { pick(iso); show(e, dayTip(iso), { date: iso }) }} /> })}
                </g>
              ) : null}
              <g className="tmap__dots">
                {dots.map((d) => { const p = at[d.place], on = lit && d.dates.has(lit); return <circle key={d.place} cx={px(Number(p.lng))} cy={py(Number(p.lat))} r={rOf(d.km)} className={lit ? (on ? 'is-lit' : 'is-dim') : ''} onMouseMove={(e) => show(e, dotTip(d), { kind: 'dot', id: d.place })} onClick={(e) => show(e, dotTip(d), { kind: 'dot', id: d.place })} /> })}
              </g>
              <g className="tmap__facs">
                {facs.map((f) => { const x = px(Number(f.lng)), y = py(Number(f.lat)), s = narrow ? 5 : 6.5; return <rect key={f.place} x={x - s / 2} y={y - s / 2} width={s} height={s} className={lit ? (f.visit_date === lit ? 'is-lit' : 'is-dim') : ''} onMouseMove={(e) => show(e, facTip(f), { kind: 'fac', id: f.place })} onClick={(e) => { pick(f.visit_date); show(e, facTip(f), { kind: 'fac', id: f.place }) }} /> })}
              </g>
              <g className="tmap__notes" aria-hidden="true">
                {notes.map((n) => (
                  <g key={n.date} className={lit && n.date !== lit ? 'is-dim' : ''}>
                    <path d={`M${n.ax},${n.ay}L${n.tx + (n.anchor === 'end' ? 4 : -4)},${n.ty - 4}`} />
                    <text x={n.tx} y={n.ty} textAnchor={n.anchor}>{n.lines.map((l, i) => <tspan key={l} x={n.tx} dy={i ? '1.2em' : 0} className={i ? '' : 'is-head'}>{l}</tspan>)}</text>
                  </g>
                ))}
              </g>
              <g className="tmap__labels">
                {labels.filter((l) => l.lead).map((l) => <line key={`l${l.text}`} x1={l.lead[0]} y1={l.lead[1]} x2={l.lead[2]} y2={l.lead[3]} className="tmap__lead" />)}
                {labels.filter((l) => !l.num).map((l) => <text key={l.cls + l.text} x={l.x} y={l.y} textAnchor={l.anchor} className={l.cls}>{l.text}</text>)}
                {labels.filter((l) => l.num).map((l) => (
                  <g key={`n${l.date}`} className={`tmap__num${dim(l.date)}`} onMouseMove={(e) => show(e, dayTip(l.date), { date: l.date })} onClick={(e) => { pick(l.date); show(e, dayTip(l.date), { date: l.date }) }}>
                    <circle cx={l.x} cy={l.y} r={7.5} />
                    <text x={l.x} y={l.y + 3.2} textAnchor="middle">{l.num}</text>
                  </g>
                ))}
              </g>
            </svg>
          ) : <div style={{ height: H }} />}
          {tip && tip.host === 'map' ? <div className="tmap__tip" style={{ left: Math.min(tip.x + 14, tip.w - 230), top: tip.y + 14 }} dangerouslySetInnerHTML={{ __html: tip.html }} /> : null}
        </div>
        {side || <TripDays run={run} at={at} legOf={legOf} lit={lit} onHover={(iso) => setHover(iso ? { date: iso } : null)} onPick={pick} book={book} />}
      </div>
      {strip ? <TripStrip run={run} at={at} legOf={legOf} walks={walks} lit={lit} book={book} dayTip={dayTip} show={show} hide={hide} pick={pick} tip={tip} /> : null}
    </div>
  )
}

// The days in order, each one a button that lights its day on the map.
function TripDays({ run, at, legOf, lit, onHover, onPick, book }) {
  const name = (s) => (at[s] && at[s].kind === 'facility' ? at[s].team : s)
  return (
    <ol className="tdays" style={{ '--rows': Math.ceil(run.length / 2), '--n': run.length }}>
      {run.map((d) => {
        const st = d.stops ? d.stops.split('>') : []
        const ends = st.length ? [...new Set([st[0], ...st.filter((s) => at[s] && at[s].kind === 'facility').map(name), st[st.length - 1]])] : []
        const leg = legOf[d.date]
        const inner = (
          <>
            <span className="tdays__d">{parseInt(d.date.slice(8), 10)} Dec</span>
            <span className="tdays__r">{st.length ? ends.join(' · ') : `A day in ${d.night}`}</span>
            <span className={`tdays__k${d.mode === 'foot' ? ' is-foot' : ''}`}>{d.mode === 'foot' ? 'on foot' : leg && st.length ? `${n0(leg.properties.km)} km` : ''}</span>
          </>
        )
        return (
          <li key={d.date} className={lit === d.date ? 'is-lit' : ''}>
            {book ? <div className="tdays__row">{inner}</div> : (
              <button type="button" className="tdays__row" onMouseEnter={() => onHover(d.date)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(d.date)} onBlur={() => onHover(null)} onClick={() => onPick(d.date)} aria-pressed={lit === d.date}>{inner}</button>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// The two rhythms of the trip: km driven above the line, km on foot below it.
function TripStrip({ run, at, legOf, walks, lit, book, dayTip, show, hide, pick, tip }) {
  const [ref, width] = useWidth(860)
  const W = Math.max(280, width), narrow = W < 560
  const n = run.length
  const m = { l: narrow ? 4 : 92, r: 4 }
  const cw = (W - m.l - m.r) / n
  const upH = book ? 58 : narrow ? 64 : 84, dnH = book ? 34 : narrow ? 40 : 52, top = 30, mid = top + upH
  const H = mid + dnH + 30
  const kmMax = Math.max(1, ...run.map((d) => (legOf[d.date] ? legOf[d.date].properties.km : 0)))
  const footOf = (iso) => walks.filter((w) => w.date === iso).reduce((t, w) => t + (Number(w.distance_km) || 0), 0)
  const footMax = Math.max(1, ...run.map((d) => footOf(d.date)))
  const bw = Math.min(26, cw * 0.56)
  const touch = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: none)').matches
  return (
    <div className="tstrip" ref={ref} onMouseLeave={hide}>
      <p className="tstrip__t">The two rhythms of the trip, day by day</p>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Each day of the trip: kilometres driven and kilometres on foot. ${run.map((d) => `${parseInt(d.date.slice(8), 10)} Dec, ${d.mode === 'foot' ? 'the visit made on foot' : `${legOf[d.date] ? n0(legOf[d.date].properties.km) : 0} km driven`}, ${k1(footOf(d.date))} km on foot`).join('; ')}.`}>
        {!narrow ? (
          <g className="tstrip__axis">
            <text x={0} y={top + 10}>km driven</text>
            <text x={0} y={top + 24} className="is-sub">{`up to ${n0(kmMax)}`}</text>
            <text x={0} y={mid + 16}>km on foot</text>
            <text x={0} y={mid + 30} className="is-sub">{`up to ${k1(footMax)}`}</text>
          </g>
        ) : null}
        <line x1={m.l} x2={W - m.r} y1={mid} y2={mid} className="tstrip__base" />
        {run.map((d, i) => {
          const x = m.l + i * cw + cw / 2
          const km = legOf[d.date] ? legOf[d.date].properties.km : 0
          const ft = footOf(d.date)
          const hU = (km / kmMax) * (upH - 18), hD = (ft / footMax) * (dnH - 6)
          const teams = (d.stops ? d.stops.split('>') : []).filter((s) => at[s] && at[s].kind === 'facility').map((s) => at[s].team)
          const cls = lit ? (lit === d.date ? ' is-lit' : ' is-dim') : ''
          return (
            <g key={d.date} className={`tstrip__day${cls}`} onMouseMove={(e) => show(e, dayTip(d.date), { date: d.date })} onClick={(e) => { pick(d.date); show(e, dayTip(d.date), { date: d.date }) }}>
              <rect x={x - cw / 2} y={0} width={cw} height={H} className="tstrip__hit" />
              {teams.map((t, j) => <text key={t} x={x} y={top - 6 - (teams.length - 1 - j) * 11} textAnchor="middle" className="tstrip__team">{t}</text>)}
              <rect x={x - bw / 2} y={mid - hU} width={bw} height={hU} className="tstrip__drive" />
              {!narrow && km ? <text x={x} y={mid - hU - 4} textAnchor="middle" className="tstrip__v">{n0(km)}</text> : null}
              {!narrow && d.mode === 'foot' ? <text x={x} y={mid - 5} textAnchor="middle" className="tstrip__v is-foot">on foot</text> : null}
              <rect x={x - bw / 2} y={mid + 1} width={bw} height={hD} className="tstrip__foot" />
              <text x={x} y={H - 6} textAnchor="middle" className="tstrip__d">{parseInt(d.date.slice(8), 10)}</text>
            </g>
          )
        })}
      </svg>
      {tip && tip.host === 'strip' ? <div className="tmap__tip" style={{ left: Math.min(tip.x + 14, tip.w - 230), top: Math.max(0, tip.y - 120) }} dangerouslySetInnerHTML={{ __html: tip.html }} /> : null}
      {book ? null : <p className="tstrip__hint">{touch ? 'Tap a day, a line or a square to see what happened.' : 'Point at a day, a line or a square to see what happened; click to keep it lit.'}</p>}
    </div>
  )
}
