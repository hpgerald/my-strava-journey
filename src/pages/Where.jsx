import { useEffect, useMemo, useState } from 'react'
import { numOf } from '../lib/chapters.js'
import { useBook } from '../components/BookContext.js'
import { NumberDeck, ArtShapes, geoShapes } from '../components/YearDeck.jsx'
import { motionOK } from '../motion/env.js'
import { MOUNTAINS } from '../lib/mountainList.js'
import MapStage from '../components/MapStage.jsx'
import Eyebrow from '../components/Eyebrow.jsx'
import { Link } from 'react-router-dom'
import DetailFrame from '../components/DetailFrame.jsx'
import StorySection from '../components/StorySection.jsx'
import OddsRow from '../components/OddsRow.jsx'
import BookStory, { BookRead, BookLesson } from '../components/BookStory.jsx'
import { Reveal, useInView } from '../components/Reveal.jsx'
import PlaceMap from '../charts/PlaceMap.jsx'
import HBars from '../charts/HBars.jsx'
import ColBars from '../charts/ColBars.jsx'
import StackCols from '../charts/StackCols.jsx'
import PairBars from '../charts/PairBars.jsx'
import CumLine from '../charts/CumLine.jsx'
import RainMonths from '../charts/RainMonths.jsx'
import TripMap, { useJson } from '../charts/TripMap.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging, useSectionJump } from '../lib/sections.js'
import { slugify } from '../lib/slug.js'
import { buildPlaceReport } from '../lib/placeReport.js'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const pc = (v) => Math.round((v || 0) * 100)
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
const k1 = (v) => (v || 0).toFixed(1)
const fmtMon = (iso) => (iso ? `${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtDay = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth', 'twenty-fifth', 'twenty-sixth', 'twenty-seventh', 'twenty-eighth', 'twenty-ninth', 'thirtieth', 'thirty-first']
const fmtMonth = (iso) => (iso ? `${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const word = (n) => WORD[n] || String(n)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const andList = (xs) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1')
const tOf = (iso) => Date.parse(iso + 'T12:00:00Z')
const REG_KEYS = ['r0', 'r1', 'r2', 'r3']

// the country ledger beside the Africa map: rows arrive one after another
function Ledger({ children }) {
  const [ref, inView] = useInView()
  return <ol ref={ref} className={`wh-ledger${inView ? ' is-in' : ''}`}>{children}</ol>
}

const shortName = (r) => r.region.replace('Zanzibar Urban/West', 'Zanzibar').replace('Zanzibar Central/South', 'Zanzibar South')
const restNames = (rows) => (rows.length > 3 ? `${rows.slice(0, 3).map(shortName).join(', ')} and ${rows.length - 3} more` : rows.map(shortName).join(', ').replace(/, ([^,]*)$/, ' and $1'))
const sumOf = (rows, k) => rows.reduce((t, r) => t + (r[k] || 0), 0)
// the regions past the first four, together in one row, named in the line under it
const restRow = (rows, k, fmt, unit) => ({
  key: 'rO', label: `${rows.length} other regions`,
  sub: restNames(rows),
  value: sumOf(rows, k), display: fmt(sumOf(rows, k)), unit,
})

export default function Where() {
  const book = useBook()
  // the place numbers as sliding cards (site, motion on), with the maps as pictures
  const [deckOn] = useState(() => !book && motionOK())
  const [shapes, setShapes] = useState({})
  useEffect(() => {
    if (!deckOn) return undefined
    let live = true
    const get = (f) => fetch(`${import.meta.env.BASE_URL}data/${f}`).then((x) => x.json()).then((j) => j.features).catch(() => [])
    Promise.all([get('africa.geojson'), get('tz_regions.geojson')]).then(([af, tz]) => { if (live) setShapes({ af, tz }) })
    return () => { live = false }
  }, [deckOn])
  const activities = useTable('activities')
  const geoRows = useTable('activity_geo')
  const wxDays = useTable('weather_days')
  const wxMonths = useTable('weather_months')
  const tripPlaces = useTable('trip_places')
  const tripDays = useTable('trip_days')
  const tripWalks = useTable('trip_walks')
  const tripRoutes = useJson('data/trip_routes.geojson')
  useSectionJump()
  const { cur, prev, next } = useSectionPaging('/where')
  const P = useMemo(() => (activities.length && geoRows.length ? buildPlaceReport(activities, geoRows) : null), [activities, geoRows])

  const frame = { crumbs: [{ label: 'Home', to: '/' }, { label: 'Where' }], number: numOf('/where'), title: 'Where', subtitle: cur ? cur.subtitle : '', prev, next }
  if (!P) return <DetailFrame {...frame} />

  let secN = 0
  const num = () => ++secN
  const lastYear = Number(P.lastISO.slice(0, 4))
  const so = P.lastISO.slice(5) < '12-31' ? ' so far' : ''
  const R = P.regions
  const reg = (name) => R.find((r) => r.region === name) || { n: 0, km: 0, elev: 0, days: 0 }
  const tzC = P.countries.find((c) => c.country === 'Tanzania') || { n: 0 }
  const nCountries = P.namedCountries.length
  const awayNamed = P.abroadFolded.filter((c) => !c.isOther)

  // ---- the maps ----
  const africaValues = Object.fromEntries(P.namedCountries.map((c) => [c.country, { n: c.n, km: c.km, elev: c.elev, days: c.days }]))
  const tzValues = Object.fromEntries(R.map((r) => [r.region, { n: r.n, km: r.km, elev: r.elev, days: r.days }]))
  const metrics = [
    { key: 'n', label: 'Outings', unit: 'outings', fmt: n0 },
    { key: 'km', label: 'Km on foot', unit: 'km on foot', fmt: n0 },
    { key: 'elev', label: 'Climb', unit: 'm climbed', fmt: n0 },
    { key: 'days', label: 'Days', unit: 'days out', fmt: n0 },
  ]
  const top3 = R.slice(0, 3)
  const top3Share = top3.reduce((s, r) => s + r.n, 0) / Math.max(1, P.tzTot.n)

  // ---- flat at home, steep away ----
  const steep = R.slice().filter((r) => r.n >= 30).sort((a, b) => b.mpk - a.mpk).slice(0, 2)
  const steepN = steep.reduce((s, r) => s + r.n, 0) / P.tzTot.n
  const steepE = steep.reduce((s, r) => s + r.elev, 0) / P.tzTot.elev
  // four regions by name (the busiest and the hilliest), the rest in one row
  const pairTop = [...new Set([...R.slice(0, 2), ...R.slice().sort((a, b) => b.elev - a.elev).slice(0, 3)])].slice(0, 4)
  const pairRest = R.filter((r) => !pairTop.includes(r))
  const pairRows = [...pairTop.map((r) => ({ label: r.region, short: r.region.replace('Dar es Salaam', 'Dar'), a: r.n / P.tzTot.n, b: r.elev / P.tzTot.elev })),
    ...(pairRest.length ? [{ label: `${pairRest.length} other regions`, short: `${pairRest.length} others`, a: sumOf(pairRest, 'n') / P.tzTot.n, b: sumOf(pairRest, 'elev') / P.tzTot.elev }] : [])]
  const gradeRows = R.filter((r) => r.n >= 8).sort((a, b) => b.mpk - a.mpk)
  const gradeRest = { mpk: sumOf(gradeRows.slice(4), 'elev') / Math.max(1, sumOf(gradeRows.slice(4), 'km')) }
  const byKm = R.slice().sort((a, b) => b.km - a.km)
  const tzMpk = P.tzTot.elev / Math.max(1, P.tzTot.km)
  const home = R[0]

  // ---- the lead moving ----
  const habitYears = P.byYear.filter((y) => y.tzN >= 50)
  const leaders = habitYears.map((y) => ({ year: y.year, region: y.leader.region, n: y.leader.n, of: y.tzN }))
  const runOf = (() => { const first = leaders[0]; let i = 0; while (i < leaders.length && leaders[i].region === first.region) i++; return { region: first.region, from: first.year, to: leaders[i - 1].year, after: leaders.slice(i) } })()
  const regKeys = [...P.topRegions.map((r, i) => ({ key: REG_KEYS[i], label: r })), { key: 'rO', label: 'Other regions' }]

  // ---- the map growing ----
  const disc = P.discovered
  const newBy = P.byYear.map((y) => ({ year: y.year, n: y.newRegions.length, names: y.newRegions }))
  const newLast = newBy.find((y) => y.year === lastYear) || { n: 0, names: [] }
  const discSeries = disc.map((d, i) => ({ t: tOf(d.date), v: i + 1 }))
  discSeries.push({ t: tOf(P.lastISO), v: disc.length })
  const discMarks = disc.map((d, i) => ({ t: tOf(d.date), v: i + 1, label: i === 0 || i >= disc.length - newLast.n ? d.region.replace('Dar es Salaam', 'Dar') : '' }))

  // ---- abroad ----
  const AB = P.abroadFolded
  const kenya = P.abroad.find((c) => c.country === 'Kenya')
  const malawi = P.abroad.find((c) => c.country === 'Malawi')
  const sa = P.abroad.find((c) => c.country === 'South Africa')

  // ---- indoors ----
  const iy = P.byYear.map((y) => ({ year: y.year, share: y.n ? y.indoor / y.n : 0 }))
  const iFirst = iy[0], iLast = iy[iy.length - 1]

  // ---- the rain ----
  const WX = (() => {
    if (!wxDays.length || !wxMonths.length) return null
    // the comeback: the first outing after the longest run of zero days
    const on = [...new Set(activities.map((a) => (a.date || '').slice(0, 10)))].sort()
    let cb = on[0], gap = 0
    for (let i = 1; i < on.length; i++) { const g = (tOf(on[i]) - tOf(on[i - 1])) / 864e5; if (g > gap) { gap = g; cb = on[i] } }
    const since = wxDays.filter((d) => d.date >= cb)
    const mm = (d) => Number(d.rain_mm) || 0
    const isOut = (d) => Number(d.outings) > 0
    const wet = since.filter((d) => mm(d) >= 1), heavy = since.filter((d) => mm(d) >= 10)
    const wettest = since.filter((d) => isOut(d) && Number(d.km_foot) > 0).sort((a, b) => mm(b) - mm(a)).slice(0, 5)
    const places = R.slice(0, 3).map((r) => r.region)
    const rows = places.map((place) => ({
      place,
      months: Array.from({ length: 12 }, (_, i) => {
        const m = i + 1, w = wxMonths.find((x) => x.place === place && Number(x.month) === m) || {}
        const mine = since.filter((d) => d.place === place && Number(d.date.slice(5, 7)) === m)
        return { m, mm: Number(w.rain_mm) || 0, wet: Number(w.wet_share) || 0, out: mine.filter(isOut).length, days: mine.length }
      }),
    }))
    const dryOf = (r) => r.months.filter((x) => x.mm < 10).map((x) => x.m)
    const dryRow = rows.slice().sort((a, b) => dryOf(b).length - dryOf(a).length)[0]
    const dry = dryOf(dryRow)
    const run = dry.length && dry[dry.length - 1] - dry[0] + 1 === dry.length
    const wetRows = rows.filter((r) => !dryOf(r).length)
    const peak = (r) => r.months.reduce((b, x) => (x.mm > b.mm ? x : b), r.months[0]).m
    const peaks = [...new Set(wetRows.map(peak))]
    // out in the wet months (50 mm or more) against the drier ones, in these places
    const cells = rows.flatMap((r) => r.months)
    const shareOf = (xs) => { const d = xs.reduce((t, x) => t + x.days, 0); return d ? xs.reduce((t, x) => t + x.out, 0) / d : 0 }
    const inWet = shareOf(cells.filter((x) => x.mm >= 50)), inDry = shareOf(cells.filter((x) => x.mm < 50))
    return { cb, n: since.length, wet, heavy, wetOut: wet.filter(isOut).length, heavyOut: heavy.filter(isOut).length, wettest, rows, dryRow, dry, run, wetRows, peaks, inWet, inDry, mm }
  })()

  // ---- the maths ----
  const eff = P.byYear.filter((y) => y.tzN >= 50)
  const effBest = eff.reduce((b, y) => (y.effective > b.effective + 1e-9 ? y : b), eff[0])
  const effLow = eff.reduce((b, y) => (y.effective < b.effective ? y : b), eff[0])

  // ---- My Book: facts for the longer stories ----
  const yOf = (iso) => Number((iso || '').slice(0, 4))
  const firstAbroad = awayNamed.slice().sort((a, b) => (a.first < b.first ? -1 : 1))
  const sameYearNew = (y) => awayNamed.filter((c) => yOf(c.first) === y)
  const newAbroadPeak = [...new Set(awayNamed.map((c) => yOf(c.first)))].map((y) => ({ y, cs: sameYearNew(y) })).sort((a, b) => b.cs.length - a.cs.length)[0]
  const returned = awayNamed.filter((c) => yOf(c.last) > yOf(c.first))
  const oneTrip = awayNamed.filter((c) => yOf(c.last) === yOf(c.first))
  const dar = reg('Dar es Salaam'), kili = reg('Kilimanjaro')
  const everyYear = (name) => P.byYear.filter((y) => y.year >= 2021).every((y) => (y.shares[name] || 0) > 0)
  const hillsEvery = ['Kilimanjaro', 'Morogoro'].filter((r) => P.topRegions.includes(r) && everyYear(r))
  const widest = Math.max(...P.byYear.map((y) => y.regionsN))
  const widestYears = P.byYear.filter((y) => y.regionsN === widest).map((y) => y.year)
  const blankYears = newBy.filter((y) => y.year >= 2021 && y.year < lastYear && !y.n).map((y) => y.year)
  const top3Min = Math.min(...eff.map((y) => y.top3))

  const placeCards = [...R.slice(0, 4).map((r) => ({ name: r.region, kind: 'Region', n: r.n, km: r.km, elev: r.elev, first: r.first })),
    ...P.abroad.filter((c) => ['Kenya', 'Malawi', 'South Africa', 'Rwanda'].includes(c.country)).map((c) => ({ name: c.country, kind: 'Country', n: c.n, km: c.km, elev: c.elev, first: c.first }))]

  // the two openers: My Book starts with Africa and then Tanzania; the site
  // opens on the map of Tanzania, with the three mountains pinned on it
  const secAfrica = () => (
        <section className={`sgrid${book ? ' yis-top' : ''}`} aria-labelledby="wh-title">
          <div className="sgrid__head">
            <Eyebrow>{book ? 'Across Africa' : `${num()} · Across Africa`}</Eyebrow>
            <h2 id="wh-title" className="section-head__title">{pc(tzC.n / P.located)}% began in&nbsp;Tanzania.</h2>
          </div>
          <Reveal as="p" className="sgrid__statement">
            I do not travel much, and my trips are short. Most of my trips across the border came in 2024, when a remote job and a few
            consultancies took me away.
            {P.othersN ? ` ${cap(word(P.othersN))} outings abroad I count as others.` : ''}
          </Reveal>
          <NumberDeck label="The outings by place" plain={(
            <OddsRow
              title="The outings by place"
              items={[
                { num: nCountries, unit: '', label: 'countries with an outing', tone: 'move' },
                { book: true, num: tzC.n, unit: '', label: 'outings in Tanzania', tone: 'move' },
                { book: true, num: P.abroadN, unit: '', label: 'outings outside Tanzania', tone: 'move' },
                { book: true, num: P.indoor, unit: '', label: 'outings with no GPS start', tone: 'rest' },
              ]}
            />
          )} cards={(() => {
            const af = shapes.af || [], tz = shapes.tz || []
            const named = new Set(P.namedCountries.map((c) => c.country)), regs = new Set(R.map((r) => r.region))
            const map = (fs, on) => <ArtShapes shapes={geoShapes(fs, on)} />
            return [
              { tone: 'accent', k: 'The outings by place', value: n0(nCountries), label: 'countries with an outing', art: af.length ? map(af, (f) => named.has(f.properties.name)) : null },
              { tone: 'ink', k: 'The outings by place', value: n0(tzC.n), label: 'outings in Tanzania', art: af.length ? map(af, (f) => f.properties.name === 'Tanzania') : null },
              { tone: 'paper', k: 'Inside Tanzania', value: n0(R.length), label: 'regions with an outing', art: tz.length ? map(tz, (f) => regs.has(f.properties.region)) : null },
              { tone: 'accent', k: 'Inside Tanzania', value: `${Math.round((home.n / P.tzTot.n) * 100)}%`, label: `of the outings in ${home.region}`, art: tz.length ? map(tz, (f) => f.properties.region === home.region) : null },
            ]
          })()} />
          <div className="wh-africa">
            <figure className="sgrid__fig wh-africa__map">
              <figcaption className="sgrid__figtitle">Africa, by outings</figcaption>
              <PlaceMap
                src="data/africa.geojson" nameKey="name" values={africaValues} metrics={[metrics[0]]}
                labels={['Tanzania', 'Kenya', 'Malawi', 'South Africa', 'Rwanda']} nudge={{ Rwanda: [-0.09, -0.02], Malawi: [0.08, 0.03], Kenya: [0.09, -0.06] }} maxHeight={book ? 620 : 440}
                pins={book ? [] : MOUNTAINS.filter((m) => m.country !== 'Tanzania').map((m) => ({ key: m.id, label: m.peak, at: m.pin, to: m.to, side: 'r' }))}
                aria="Map of Africa shaded by outings in each country."
              />
            </figure>
            <figure className="sgrid__fig wh-africa__list">
              <figcaption className="sgrid__figtitle">Each country, busiest first</figcaption>
              <Ledger>
                {[tzC, ...P.abroadShort].map((c, i) => (
                  <li key={c.country} className="wh-ledger__row" style={{ '--d': `${i * 80}ms` }}>
                    <span className="wh-ledger__n mono">{n0(c.n)}</span>
                    <span className="wh-ledger__c">
                      <b>{c.country}</b>
                      <small>{n0(c.km)} km on foot · {n0(c.elev)} m up · {n0(c.days)} days</small>
                      <small>{c.isOther ? `from ${fmtMon(c.first)}` : `first on foot ${fmtMon(P.abroadFirstFoot[c.country] || c.first)}`}</small>
                    </span>
                  </li>
                ))}
              </Ledger>
            </figure>
          </div>
          <BookRead items={[['Africa, by outings', null, <PlaceMap />], ['Each country, busiest first', null, ['ledger']]]} />
        </section>
  )
  const secTz = () => (
        <section className={`sgrid${book ? '' : ' yis-top'}`} aria-labelledby="wh-tz">
          <div className="sgrid__head">
            <Eyebrow>{book ? `${num()} · Tanzania` : 'Tanzania'}</Eyebrow>
            <h2 id="wh-tz" className="section-head__title">Three places carry most of&nbsp;it.</h2>
          </div>
          <Reveal as="p" className="sgrid__statement">
            {home.region} is where the habit took hold. I started going out there a few weeks after I came back, and it still holds more of my days
            out than anywhere else. In 2026 Dar es Salaam took the lead. Kilimanjaro and Morogoro are for the hills, and most other regions
            came from trips.
          </Reveal>
          <OddsRow
            title="Inside Tanzania"
            items={[
              { book: deckOn, num: R.length, unit: '', label: 'regions with an outing', tone: 'move' },
              { book: deckOn, value: home.n / P.tzTot.n, label: `of the outings in ${home.region}`, tone: 'move' },
              { book: true, value: reg('Kilimanjaro').elev / P.tzTot.elev, label: 'of the climb in Kilimanjaro', tone: 'move' },
              { book: true, num: P.tzTot.days, unit: ' days', label: 'out in Tanzania', tone: 'rest' },
            ]}
          />
          <figure className="sgrid__fig wh-tzmap">
            <figcaption className="sgrid__figtitle">Tanzania, by region</figcaption>
            <PlaceMap
              src="data/tz_regions.geojson" nameKey="region" values={tzValues} metrics={metrics}
              labels={R.filter((r) => r.n >= 24).map((r) => r.region)} nudge={{ 'Dar es Salaam': [0.06, -0.03], Pwani: [0.03, 0.07], Kilimanjaro: [0.07, 0.025], Arusha: [-0.03, -0.03] }} maxHeight={book ? 680 : 480}
              pins={book ? [] : MOUNTAINS.filter((m) => m.country === 'Tanzania').map((m) => ({ key: m.id, label: m.peak, at: m.pin, to: m.to, side: m.id === 'kilimanjaro' ? 'r' : 'l' }))}
              aria="Map of Tanzania's regions."
            />
          </figure>
          <BookLesson of={<PlaceMap />} />
          <div className="sgrid__pair">
            <figure className="sgrid__fig sgrid__fig--chart">
              <figcaption className="sgrid__figtitle">Outings by region</figcaption>
              <div className="sgrid__chart">
                <HBars
                  aria={`Outings by region: ${R.slice(0, 4).map((r) => `${r.region} ${r.n}`).join(', ')}, and ${n0(sumOf(R.slice(4), 'n'))} in ${R.length - 4} other regions.`}
                  rows={[...R.slice(0, 4).map((r, i) => ({ key: REG_KEYS[i], label: r.region, sub: `${n0(r.days)} days · since ${fmtMon(r.first)}`, value: r.n, display: n0(r.n) })), restRow(R.slice(4), 'n', (v) => n0(v), 'outings')]}
                />
              </div>
            </figure>
            <figure className="sgrid__fig sgrid__fig--mx">
              <figcaption className="sgrid__figtitle">Kilometres on foot by region</figcaption>
              <div className="sgrid__chart">
                <HBars
                  aria={`Kilometres on foot by region: ${byKm.slice(0, 4).map((r) => `${r.region} ${n0(r.km)}`).join(', ')}, and ${n0(sumOf(byKm.slice(4), 'km'))} km in ${byKm.length - 4} other regions.`}
                  rows={[...byKm.slice(0, 4).map((r) => ({ key: P.topRegions.includes(r.region) ? REG_KEYS[P.topRegions.indexOf(r.region)] : 'rO', label: r.region, sub: `${n0(r.elev)} m up`, value: r.km, display: `${n0(r.km)} km` })), restRow(byKm.slice(4), 'km', (v) => `${n0(v)} km`, 'km')]}
                />
              </div>
            </figure>
          </div>
          <BookRead items={[
            ['Outings by region', 'My four busiest regions by the number of outings that started there, and all the others together in the last row. The line under each name gives the days I went out there and the month of my first outing.', <HBars rows={R.slice(0, 5).map((r) => ({ key: 'x', sub: 1, value: r.n }))} />],
            ['Kilometres on foot by region', 'The regions ranked by the kilometres I covered on foot there, with the rest together in the last row. The line under each name gives the metres climbed.', <HBars rows={byKm.slice(0, 5).map((r) => ({ key: 'x', sub: 1, value: r.km }))} />],
          ]} />
          <BookStory>{[
            `The map above is shaded by outings, so the darker a region, the more often I went out there. ${home.region}, Dar es Salaam and Kilimanjaro stand out, and most of the country is still pale or empty.`,
            `${dar.region} and Kilimanjaro have almost the same number of outings, ${n0(dar.n)} and ${n0(kili.n)}. The difference is the ground. Kilimanjaro climbed ${n0(kili.elev)} m and Dar es Salaam ${n0(dar.elev)} m, so Kilimanjaro gave about ${Math.round(kili.elev / Math.max(1, dar.elev))} times as much. One is flat and busy, and the other is where I go for the hills.`,
          ]}</BookStory>
        </section>
  )

  return (
    <DetailFrame
      {...frame}
    >
      <div className="yis-report">
        {book ? <>{secAfrica()}<hr className="rule rule--faint" />{secTz()}</> : (
          <>
            {secTz()}
            <hr className="rule rule--faint" />
            <section className="sgrid" aria-labelledby="wh-stage">
              <div className="sgrid__head">
                <Eyebrow>Year by year</Eyebrow>
                <h2 id="wh-stage" className="section-head__title">The map filled in one trip at&nbsp;a&nbsp;time.</h2>
              </div>
              <MapStage regions={R.filter((r) => r.first)} metrics={metrics} nudge={{ 'Dar es Salaam': [0.06, -0.03], Pwani: [0.03, 0.07], Kilimanjaro: [0.05, -0.02], Arusha: [-0.03, -0.03] }} />
            </section>
            <hr className="rule rule--faint" />
            {secAfrica()}
          </>
        )}

        {/* ===== 2. flat at home, steep away ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-steep"
          eyebrow={`${num()} · Flat ground and hills`}
          title={`The climbing is in ${word(steep.length)} regions.`}
          statement={<>
            To climb, I have to travel. Dar es Salaam gives me about {k1(reg('Dar es Salaam').mpk)} m of climbing for every kilometre.
            Morogoro gives {n0(reg('Morogoro').mpk)}, so one kilometre there climbs as much as{' '}
            {Math.round(reg('Morogoro').mpk / Math.max(0.1, reg('Dar es Salaam').mpk))} in Dar es Salaam. Most of my trail runs and hikes,{' '}
            {steep.reduce((s, r) => s + r.trail, 0)} of them, started in those hilly regions.
          </>}
          odds={{
            title: 'Metres climbed for each kilometre',
            items: [
              ...steep.map((r) => ({ book: true, num: r.mpk, unit: ' m', label: `per km in ${r.region}`, tone: 'move' })),
              { book: true, num: home.mpk, dec: 1, unit: ' m', label: `per km in ${home.region}`, tone: 'rest' },
              { book: true, num: reg('Dar es Salaam').mpk, dec: 1, unit: ' m', label: 'per km in Dar es Salaam', tone: 'rest' },
            ].slice(0, 4),
          }}
          left={{
            title: 'Share of the outings against share of the climb',
            node: <PairBars rows={pairRows} aLabel="share of outings" bLabel="share of climb" aShort="outings" bShort="climb" aria={`Share of outings and of climb by region: ${pairRows.map((r) => `${r.label} ${pc(r.a)}% of outings, ${pc(r.b)}% of climb`).join('; ')}.`} />,
          }}
          right={{
            title: 'Metres climbed per kilometre, by region',
            node: (
              <HBars
                refLine={{ value: tzMpk, label: `Tanzania average · ${k1(tzMpk)} m` }}
                aria={`Metres climbed per kilometre on foot: ${gradeRows.slice(0, 4).map((r) => `${r.region} ${k1(r.mpk)}`).join(', ')}, and ${k1(gradeRest.mpk)} in the other regions together.`}
                rows={[...gradeRows.slice(0, 4).map((r) => ({ key: r.mpk > tzMpk * 2 ? 'trail' : r.mpk > tzMpk ? 'road' : 'quiet', label: r.region, sub: `${n0(r.km)} km · ${n0(r.n)} outings`, value: r.mpk, display: `${k1(r.mpk)} m` })), { key: 'quiet', label: `${gradeRows.length - 4} other regions`, sub: restNames(gradeRows.slice(4)), value: gradeRest.mpk, display: `${k1(gradeRest.mpk)} m` }]}
              />
            ),
          }}
          read={[
              'Each region has two bars: the first is its share of my outings in Tanzania, the second its share of my climbing. The number at the end is the gap. A region with more climb than outings is hilly ground.',
              'The metres I climbed for every kilometre on foot in each region, steepest at the top, with the flatter regions together in the last row. The dashed line is the average for all of Tanzania. Regions with fewer than eight outings are left out.',
            ]}
          story={[
              `${gradeRows[0].region} is the steepest region in my log, but I have been out there only ${word(gradeRows[0].n) || n0(gradeRows[0].n)} times. Morogoro is the steep region I know well, with ${n0(reg('Morogoro').n)} outings.`,
              `${home.region}, where I have gone out the most, climbs ${k1(home.mpk)} m for every kilometre, below the Tanzania average of ${k1(tzMpk)} m.`,
            ]}
          source="Activity Log and Strava GPS start points · climb and distance on foot"
        />

        {/* ===== 3. the lead moving ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-home"
          eyebrow={`${num()} · The busiest region, year by year`}
          title={`${runOf.region} led for ${word(Number(runOf.to) - Number(runOf.from) + 1)} ${Number(runOf.to) === Number(runOf.from) ? 'year' : 'years'}.`}
          statement={<>
            My busiest region moves with my work and my trips:{' '}
            {(() => { const runs = []; for (const l of leaders) { const last = runs[runs.length - 1]; if (last && last.region === l.region) last.to = l.year; else runs.push({ region: l.region, from: l.year, to: l.year }) } const xs = runs.map((x) => `${x.region} ${x.from === x.to ? `in ${x.from}` : `from ${x.from} to ${x.to}`}`); return (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0] || '') + '.' })()}
          </>}
          odds={{
            title: 'The lead, year by year',
            items: leaders.slice(-4).map((l, i, arr) => ({ value: l.n / l.of, label: `${l.region} in ${l.year}${l.year === lastYear ? so : ''}`, tone: i === arr.length - 1 ? 'move' : 'rest', book: i < arr.length - 1 })),
          }}
          left={{
            title: 'Outings in Tanzania by region, year by year',
            node: (
              <StackCols
                keys={regKeys}
                items={P.byYear.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, partial: y.year === lastYear && !!so, display: String(y.tzN), parts: [...P.topRegions.map((r, i) => ({ key: REG_KEYS[i], value: y.shares[r] })), { key: 'rO', value: y.shares.Other }] }))}
                ticks={[0, 50, 100, 150, 200]} yCap="outings &uarr;"
                aria={`Outings in Tanzania each year by region. ${P.byYear.map((y) => `${y.year}: ${P.topRegions.map((r) => `${r} ${y.shares[r]}`).join(', ')}, other ${y.shares.Other}`).join('. ')}.`}
              />
            ),
          }}
          right={{
            title: 'Regions visited each year',
            node: (
              <ColBars
                items={P.byYear.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.regionsN, display: String(y.regionsN), tone: y.regionsN === Math.max(...P.byYear.map((z) => z.regionsN)) ? 'big' : 'mid' }))}
                ticks={[0, 4, 8, 12]} yCap="regions &uarr;"
                aria={`Regions of Tanzania with an outing each year: ${P.byYear.map((y) => `${y.year} ${y.regionsN}`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'Each column is a year of outings in Tanzania, split by region, with the busiest regions in their own colours and the rest together. The number on top is the year\u2019s total.',
              'The number of regions of Tanzania I went out in each year. The orange bar is the widest year.',
            ]}
          story={[
              hillsEvery.length ? `${hillsEvery.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${hillsEvery.length > 1 ? 'appear' : 'appears'} in every year since the comeback. Those are my hill trips, and I go back each year.` : '',
              `${widestYears.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${widestYears.length > 1 ? 'were my widest years' : 'was my widest year'}, with outings in ${word(widest)} regions. Those were years of many short trips around the country.`,
            ]}
          source="Activity Log and Strava GPS start points · outings in Tanzania by region and year"
        />

        {/* ===== 4. the map growing ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-grow"
          eyebrow={`${num()} · New places`}
          title={`${disc.length} regions in ${lastYear - Number(disc[0].date.slice(0, 4))} years.`}
          statement={<>
            Every new region came with a trip, so they arrived in bunches, in the years I travelled.
            {(() => { const last = disc[disc.length - 1]; return last ? ` The latest is ${last.region}, my ${ORDW[disc.length] || `${disc.length}th`}.` : '' })()}
            {' '}{31 - disc.length > 0 ? `${cap(word(31 - disc.length))} of the 31 are still waiting.` : ''}
            {['Rukwa', 'Njombe', 'Singida'].every((g) => disc.some((d) => d.region === g)) ? ' In 2026, three of them came from trips I chose: a 15 km race at the Kalambo Falls tourism festival in Rukwa, the trails of Kitulo National Park in Njombe, a place on my list for many years that I will go back to, and a visit to a friend in Singida, looking for hills near Dodoma that I can reach often, the way I reach Morogoro.' : ''}
          </>}
          odds={{
            title: 'New regions',
            items: [
              { book: true, num: disc.length, unit: '', label: 'regions of 31 with an outing', tone: 'move' },
              { book: true, num: Math.max(...newBy.map((y) => y.n)), unit: '', label: `new in ${newBy.reduce((b, y) => (y.n > b.n ? y : b), newBy[0]).year}, the most`, tone: 'move' },
              { book: true, num: newLast.n, unit: '', label: `new in ${lastYear}${so}`, tone: 'move' },
              { book: true, num: 30 - disc.length, unit: '', label: 'regions still blank', tone: 'rest' },
            ],
          }}
          left={{
            title: 'Regions with an outing, adding up',
            node: (
              <CumLine
                series={discSeries} marks={discMarks} yTicks={[0, 5, 10, 15]} yFmt={(v) => String(v)} yCap="regions &uarr;"
                aria={`Regions of Tanzania reached over time: ${disc.map((d) => `${d.region} ${fmtMon(d.date)}`).join(', ')}.`}
              />
            ),
          }}
          right={{
            title: 'New regions each year',
            node: (
              <ColBars
                items={newBy.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.n, display: String(y.n), tone: y.year === lastYear ? 'big' : y.n ? 'mid' : 'quiet' }))}
                ticks={[0, 2, 4, 6]} yCap="regions &uarr;"
                aria={`New regions each year: ${newBy.map((y) => `${y.year} ${y.n}`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'The line counts the regions where I had gone out at least once, rising by one each time I went out in a new region. The labels name the first region and the newest ones.',
              'The number of new regions in each year.',
            ]}
          story={[
              `The map grew in bunches. 2021 brought ${word((newBy.find((y) => y.year === 2021) || { n: 0 }).n)} new regions as I came back and started to travel again: ${(newBy.find((y) => y.year === 2021) || { names: [] }).names.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
              blankYears.length ? `Then it went quiet. In ${blankYears.join(', ').replace(/, ([^,]*)$/, ' and $1')} there was no new region at all, because my trips went across the border or back to places I already knew.${newLast.n ? ` In ${lastYear} it grew again with ${newLast.names.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''}` : '',
            ]}
          source="Activity Log and Strava GPS start points · first outing in each region"
        />

        {/* ===== 4b. the field trip of December 2026 ===== */}
        {(() => {
          const run = tripDays.filter((d) => d.planned !== '1')
          if (!tripPlaces.length || !run.length) return null
          const from = run[0].date, to = run[run.length - 1].date
          const fresh = disc.filter((d) => d.date.slice(0, 10) >= from && d.date.slice(0, 10) <= to).map((d) => d.region)
          if (!fresh.length) return null
          const facs = tripPlaces.filter((p) => p.kind === 'facility')
          const atP = Object.fromEntries(tripPlaces.map((p) => [p.place, p]))
          const firstKm = fresh.map((rg) => tripWalks.filter((x) => atP[x.place] && atP[x.place].region === rg).sort((a, b) => (a.date < b.date ? -1 : 1))[0]).filter(Boolean).map((w) => Number(w.distance_km) || 0)
          return (
            <>
              <hr className="rule rule--faint" />
              <section className="sgrid" aria-labelledby="wh-trip">
                <div className="sgrid__head">
                  <Eyebrow>{`${num()} · One trip`}</Eyebrow>
                  <h2 id="wh-trip" className="section-head__title">{`One trip, ${word(fresh.length)} new regions.`}</h2>
                </div>
                <div className="sgrid__lead">
                  <Reveal as="p" className="sgrid__statement">
                    {`${cap(word(fresh.length))} of my ${word(newLast.n)} new regions in ${lastYear} came on one trip in December: ${word(run.length)} days by 4x4 to visit ${facs.length === 12 ? 'twelve' : facs.length} field teams, from Lindi in the south up to Mara, then down to Mbeya. The first walk in each was short, between ${Math.min(...firstKm).toFixed(1)} and ${Math.max(...firstKm).toFixed(1)} km, but it counts.`}
                  </Reveal>
                </div>
                {(() => {
                    // the first outing in each new region, where and when
                    const at = Object.fromEntries(tripPlaces.map((p) => [p.place, p]))
                    const firsts = fresh.map((rg) => {
                      const w = tripWalks.filter((x) => at[x.place] && at[x.place].region === rg).sort((a, b) => (a.date < b.date ? -1 : 1))[0]
                      return w ? { rg, w, where: at[w.place].kind === 'facility' ? at[w.place].facility : w.place } : null
                    }).filter(Boolean)
                    const list = (
                      <ol className="tdays" style={{ '--rows': Math.ceil(firsts.length / 2), '--n': firsts.length }}>
                        {firsts.map(({ rg, w, where }) => (
                          <li key={rg}>
                            <div className="tdays__row tdays__row--two">
                              <span className="tdays__r"><b>{rg}</b><span className="tdays__sub">{rg === where ? '' : `${where} · `}{Number(w.date.slice(8))} Dec</span></span>
                              <span className="tdays__k">{`${(Number(w.distance_km) || 0).toFixed(1)} km`}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )
                    // in the book the trip map lives in the 2026 chapter; here only the list
                    return book ? list : (
                      <TripMap places={tripPlaces} days={tripDays} walks={tripWalks} routes={tripRoutes} side={list} strip={false} even
                        aria={`The field trip of December ${lastYear}: the roads driven, the teams visited and my outings, with ${fresh.length} regions new to me.`} />
                    )
                  })()}
                <p className="sgrid__note tmap__more"><Link to="/year-in-sport/2026">The whole trip, day by day, in the 2026 Year in Sport →</Link></p>
              </section>
            </>
          )
        })()}

        {/* ===== 5. abroad ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-abroad"
          eyebrow={`${num()} · Across the border`}
          title={`${n0(P.abroadN)} outings outside Tanzania.`}
          statement={<>
            The habit travels with me. Even on a trip of a few days, I find time to go out.
            {malawi ? ` In Malawi I went out ${malawi.n} times in two months: walking to work and back, a morning walk alone in the forest at the Lilongwe Wildlife Centre, and a day walking the course with friends during a tournament at Lilongwe Golf Club.` : ''}
            {' '}In South Africa a consultancy left time for a tour of Pilanesberg National Park and a morning walk to Waterfall City in Sandton.
            {kenya ? ` Kenya was the first, in ${fmtMonth(kenya.first)}, and in December 2022 I went back with a group to Naivasha and the Masai Mara.` : ''}
            {P.othersN ? ` The other ${word(P.othersN)} I count as others.` : ''}
          </>}
          odds={{
            title: 'Outside Tanzania',
            items: [
              { num: awayNamed.length, unit: '', label: 'other countries', tone: 'move' },
              { num: P.abroad.reduce((s, c) => s + c.km, 0), unit: ' km', label: 'on foot abroad', tone: 'move' },
              { book: true, num: P.abroad.reduce((s, c) => s + c.days, 0), unit: ' days', label: 'out abroad', tone: 'rest' },
            ],
          }}
          left={{
            title: 'Outings in each country',
            node: (
              <HBars
                aria={`Outings abroad by country: ${AB.map((c) => `${c.country} ${c.n}`).join(', ')}.`}
                rows={AB.map((c, i) => ({ key: i ? 'quiet' : 'road', label: c.country, sub: `${c.days} days · ${fmtMon(c.first)} to ${fmtMon(c.last)}`, value: c.n, display: String(c.n) }))}
              />
            ),
          }}
          right={{
            title: 'Kilometres on foot in each country',
            node: (
              <HBars
                aria={`Kilometres on foot abroad by country: ${AB.map((c) => `${c.country} ${k1(c.km)}`).join(', ')}.`}
                rows={AB.slice().sort((a, b) => b.km - a.km).map((c, i) => ({ key: i ? 'quiet' : 'trail', label: c.country, sub: `${n0(c.elev)} m up`, value: c.km, display: `${n0(c.km)} km` }))}
              />
            ),
          }}
          read={[
              'My outings in each country outside Tanzania, busiest at the top. The line under each name gives the days out there and the months of the first and last outing.',
              'The kilometres I covered on foot in each country, with the metres climbed underneath.',
            ]}
          story={[
              firstAbroad.length ? `${firstAbroad[0].country} was my first country outside Tanzania, in ${fmtMonth(firstAbroad[0].first)}.${newAbroadPeak && newAbroadPeak.cs.length > 1 ? ` ${newAbroadPeak.y} brought ${word(newAbroadPeak.cs.length)} new countries in one year: ${newAbroadPeak.cs.map((c) => c.country).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''}` : '',
              returned.length ? `${returned.map((c) => c.country).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${returned.length > 1 ? 'are the countries' : 'is the country'} I have returned to, in more than one year.` : '',
              oneTrip.length ? `${oneTrip.map((c) => c.country).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${oneTrip.length > 1 ? 'each came in one year only' : 'came in one year only'}.` : '',
            ]}
          source="Activity Log and Strava GPS start points · outings outside Tanzania"
        />

        {/* ===== 6. indoors ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-indoor"
          eyebrow={`${num()} · Indoors`}
          title="Fewer outings without GPS."
          statement={<>
            As I moved outside, the maps filled in. In my first year nearly every outing was on the treadmill, with no start point to
            place on a map. Each year since, those indoor outings have been a smaller part.
          </>}
          odds={{
            title: 'Outings with no GPS start',
            items: [
              { num: P.indoor, unit: '', label: 'outings in all', tone: 'rest' },
              { book: true, num: P.indoorBy.tread, unit: '', label: 'treadmill runs', tone: 'move' },
              { book: true, value: iFirst.share, label: `of ${iFirst.year} outings`, tone: 'rest' },
              { value: iLast.share, label: `of ${iLast.year} outings${so}`, tone: 'move' },
            ],
          }}
          left={{
            title: 'Share of each year with no GPS start',
            node: (
              <ColBars
                items={iy.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.share, display: `${pc(y.share)}%`, tone: y.year === lastYear ? 'big' : 'mid' }))}
                max={1} ticks={[0, 0.25, 0.5, 0.75, 1]} tickFmt={(v) => `${Math.round(v * 100)}%`} yCap="share of outings &uarr;"
                aria={`Share of outings with no GPS start: ${iy.map((y) => `${y.year} ${pc(y.share)}%`).join(', ')}.`}
              />
            ),
          }}
          right={{
            title: 'What the outings with no place were',
            node: (
              <HBars
                aria={`Outings with no GPS start: treadmill runs ${P.indoorBy.tread}, indoor walks ${P.indoorBy.walk}, other activities ${P.indoorBy.other}.`}
                rows={[
                  { key: 'tread', label: 'Treadmill runs', value: P.indoorBy.tread, display: n0(P.indoorBy.tread) },
                  { key: 'quiet', label: 'Other activities', value: P.indoorBy.other, display: n0(P.indoorBy.other) },
                  { key: 'walk', label: 'Indoor walks', value: P.indoorBy.walk, display: n0(P.indoorBy.walk) },
                ]}
              />
            ),
          }}
          read={[
              'The share of each year\u2019s outings that had no GPS start, so they could not be placed on a map.',
              'What those outings were. Most are treadmill runs, then other activities, and only a few indoor walks.',
            ]}
          story={[
              `Indoor walks are rare, only ${n0(P.indoorBy.walk)} in all, so almost every walk I have done has a place on the map. The treadmill runs are the big gap in the maps, and they are also the reason the first years look so empty there.`,
              `As the share without GPS fell, every chart in this chapter grew more complete. In ${lastYear}${so}, ${pc(1 - iLast.share)}% of my outings have a place.`,
            ]}
          source="Activity Log · outings without a GPS start point"
        />

        {/* ===== 7. the rain ===== */}
        {WX && WX.wettest.length ? (
          <>
            <hr className="rule rule--faint" />
            <StorySection
              id="wh-rain"
              eyebrow={`${num()} · Weather`}
              title="Out in the rain too."
              cases={[13]}
              statement={<>
                The rain has not changed how often I go out, and my places get their rain at different times.
                {WX.dry.length >= 3 && WX.run ? ` ${WX.dryRow.place} is almost dry from ${MONTH[WX.dry[0] - 1]} to ${MONTH[WX.dry[WX.dry.length - 1] - 1]}, ${word(WX.dry.length)} months with less than 10 mm, and then the rain comes all at once.` : ''}
                {WX.wetRows.length ? ` ${andList(WX.wetRows.map((r) => r.place))} ${WX.wetRows.length > 1 ? 'have' : 'has'} no month that dry${WX.peaks.length === 1 ? `, and the most rain falls in ${MONTH[WX.peaks[0] - 1]}` : ''}.` : ''}
              </>}
              odds={{
                title: 'Rain, since the comeback',
                items: [
                  { num: WX.wetOut, unit: '', label: 'days out on a day with rain', tone: 'move' },
                  { num: WX.heavyOut, unit: '', label: `of my ${n0(WX.heavy.length)} days with 10 mm or more, out`, tone: 'move' },
                  { value: WX.wet.length / Math.max(1, WX.n), label: 'of my days since the comeback had rain', tone: 'rest' },
                  { num: WX.dry.length, unit: ' months', label: `of almost no rain in ${WX.dryRow.place}`, tone: 'rest' },
                ],
              }}
              left={{
                title: 'The rains in my three places, month by month',
                node: (
                  <RainMonths
                    rows={WX.rows}
                    aria={`Average rain each month and the share of my days out, in ${andList(WX.rows.map((r) => r.place))}: ${WX.rows.map((r) => `${r.place} ${r.months.map((x) => `${MON[x.m - 1]} ${Math.round(x.mm)} mm${x.days >= 10 ? `, out ${pc(x.out / x.days)}%` : ''}`).join('; ')}`).join('. ')}.`}
                  />
                ),
              }}
              right={{
                title: 'The wettest days I went out',
                node: (
                  <HBars
                    aria={`The five wettest days I went out: ${WX.wettest.map((d) => `${Math.round(WX.mm(d))} mm in ${d.place}, ${fmtMon(d.date)}, ${k1(Number(d.km_foot))} km on foot`).join('; ')}.`}
                    rows={WX.wettest.map((d, i) => ({ key: i ? 'quiet' : 'road', label: d.place, sub: `${fmtMon(d.date)} · ${k1(Number(d.km_foot))} km on foot`, value: WX.mm(d), display: `${Math.round(WX.mm(d))} mm` }))}
                  />
                ),
              }}
              read={[
                'One row for each of my three busiest regions and one cell for each month. The darker the cell, the more rain falls there in that month, on average over the years of the record. The orange dot is the share of my days there in that month when I went out, so a big dot in a dark cell is a wet month I still went out in.',
                'The five days with the most rain on which I still went out on foot, with the region, the month and how far I went that day.',
              ]}
              story={[
                `The wettest of them was ${fmtDay(WX.wettest[0].date)} in ${WX.wettest[0].place}, with ${Math.round(WX.mm(WX.wettest[0]))} mm of rain, and I still covered ${k1(Number(WX.wettest[0].km_foot))} km on foot that day.`,
                Math.abs(WX.inWet - WX.inDry) < 0.05 ? `Across my three places I went out on ${pc(WX.inWet)}% of my days in the months with 50 mm of rain or more and ${pc(WX.inDry)}% in the drier months. The rainy season did not cut my days out.` : '',
              ]}
              source="Open-Meteo weather archive, the middle of each region · Activity Log"
            />
          </>
        ) : null}

        {/* ===== 8. the maths ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="wh-maths"
          eyebrow={`${num()} · Reach`}
          title="How widely they spread."
          leftNote={<>A year that scores four is as spread out as four regions with equal shares. Years with fewer than 50 outings in Tanzania are left out.</>}
          statement={<>
            My outings are more spread across Tanzania than they used to be. In my narrowest year,{' '}
            {effLow.leader.region} had {pc(effLow.leader.n / effLow.tzN)}% of my outings. Later years spread out as I travelled and
            as my busiest region moved.
          </>}
          odds={{
            title: 'How the outings spread',
            items: [
              { book: true, num: P.lifeEffective, dec: 1, unit: '', label: 'as spread out as this many equal regions', tone: 'move' },
              { book: true, num: effBest.effective, dec: 1, unit: '', label: `in ${effBest.year}, the widest`, tone: 'move' },
              { book: true, num: effLow.effective, dec: 1, unit: '', label: `in ${effLow.year}, the narrowest`, tone: 'rest' },
              { value: top3Share, label: 'of outings in the busiest three', tone: 'rest' },
            ],
          }}
          left={{
            title: 'How spread out each year was',
            node: (
              <ColBars
                items={eff.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.effective, display: k1(y.effective), tone: y === effBest ? 'big' : 'mid' }))}
                ticks={[0, 1, 2, 3, 4, 5]} yCap="regions &uarr;"
                aria={`Effective number of regions by year: ${eff.map((y) => `${y.year} ${k1(y.effective)}`).join(', ')}.`}
              />
            ),
          }}
          right={{
            title: 'Share of the outings in the top three regions',
            node: (
              <ColBars
                items={eff.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.top3, display: `${pc(y.top3)}%`, tone: y === effLow ? 'big' : 'mid' }))}
                max={1} ticks={[0, 0.25, 0.5, 0.75, 1]} tickFmt={(v) => `${Math.round(v * 100)}%`} yCap="share &uarr;"
                aria={`Share of outings in the three busiest regions by year: ${eff.map((y) => `${y.year} ${pc(y.top3)}%`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'The effective number of regions for each year. If a year shows four, my outings were spread as if they had been shared equally between four regions. Higher means more spread out.',
              'The share of each year\u2019s outings in Tanzania that were in my three busiest regions of that year.',
            ]}
          story={[
              'The two charts tell the same story from two sides. When the effective number goes up, the share of the top three goes down.',
              `Even in my widest years, three regions held at least ${pc(top3Min)}% of my outings. Most of my life on foot happens in a few places, and the trips add a little colour around them.`,
            ]}
          source="Activity Log and Strava GPS start points · inverse Simpson index of outings by region"
        />

        {/* ===== places ===== */}
        <hr className="rule rule--faint" />
        <section className="sgrid" aria-labelledby="wh-places">
          <div className="sgrid__head">
            <Eyebrow>{num()} · Every region</Eyebrow>
            <h2 id="wh-places" className="section-head__title">The places, one by&nbsp;one.</h2>
          </div>
          <ul className="sp-cards wh-cards">
            {placeCards.map((c) => (
              <li key={c.name} className="sp-card" id={`place-${slugify(c.name)}`}>
                <div className="sp-card__in">
                  <p className="sp-card__k">{c.kind}</p>
                  <p className="sp-card__v wh-cards__name">{c.name}</p>
                  <p className="sp-card__l">{n0(c.n)} outings · {n0(c.km)} km · {n0(c.elev)} m up</p>
                  {c.first ? <p className="sp-card__go">First out here in {fmtMon(c.first)}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DetailFrame>
  )
}
