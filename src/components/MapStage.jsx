import { useState } from 'react'
import PlaceMap from '../charts/PlaceMap.jsx'
import { useBook } from './BookContext.js'

// The map that filled in: the years in a short list beside the map of Tanzania,
// each region lit in the year I first went out there. Pointing at a year (or
// tapping it) sets the map to that year, with the new regions named; it rests on
// the latest year. On a phone the list sits under the map.
// props: regions [{ region, first, n }], metrics, nudge, pins
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)

export default function MapStage({ regions, metrics, nudge, pins }) {
  const book = useBook()
  const years = [...new Set(regions.map((r) => Number(r.first.slice(0, 4))))].sort((a, b) => a - b)
  const all = (() => { const y0 = years[0], y1 = years[years.length - 1]; const out = []; for (let y = y0; y <= y1; y++) out.push(y); return out })()
  const last = all[all.length - 1]
  const [year, setYear] = useState(last)
  const shown = regions.filter((r) => Number(r.first.slice(0, 4)) <= year)
  const fresh = regions.filter((r) => Number(r.first.slice(0, 4)) === year).map((r) => r.region)
  const values = Object.fromEntries(shown.map((r) => [r.region, { n: r.n }]))
  return (
    <div className="mstage">
      <div className="mstage__map">
        <p className="mstage__yr" aria-hidden="true"><b>{year}</b><span>{shown.length} of 31 regions</span></p>
        <PlaceMap
          src="data/tz_regions.geojson" nameKey="region" values={values} metrics={[metrics[0]]}
          labels={fresh} nudge={nudge} pins={pins} maxHeight={480}
          aria={`Map of Tanzania with the regions I had gone out in by ${year}: ${shown.map((r) => r.region).join(', ')}.`}
        />
      </div>
      <ol className="mstage__steps" style={{ '--n': all.length }} onMouseLeave={() => setYear(last)}>
        {all.map((y) => {
          const nw = regions.filter((r) => Number(r.first.slice(0, 4)) === y).sort((a, b) => (a.first < b.first ? -1 : 1))
          const upto = regions.filter((r) => Number(r.first.slice(0, 4)) <= y).length
          const inner = (
            <>
              <span className="mstage__k">{y}</span>
              <span className="mstage__t">{nw.length ? <>First time out in {list(nw.map((r) => r.region))}.</> : 'No new region.'}</span>
              <span className="mstage__s">{upto} of 31</span>
            </>
          )
          return (
            <li key={y} className={y === year ? 'is-on' : ''}>
              {book ? <div className="mstage__row">{inner}</div> : (
                <button type="button" className="mstage__row" aria-pressed={y === year} onMouseEnter={() => setYear(y)} onFocus={() => setYear(y)} onClick={() => setYear(y)}>{inner}</button>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
