import { useMemo } from 'react'
import { numOf } from '../lib/chapters.js'
import DetailFrame from '../components/DetailFrame.jsx'
import Container from '../components/Container.jsx'
import { YSec } from '../components/YSec.jsx'
import { KitBars, HeatBars } from '../charts/YearKit.jsx'
import HBars from '../charts/HBars.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging } from '../lib/sections.js'
import { MODES, WORLD, buildCarbon, kgOf, heatMonths, heatYears } from '../lib/environment.js'

// Environment: climate and carbon. What my walks and runs outside would have
// cost the air as trips on wheels, and how hot my days out were against my
// usual and against the world. The whole record here; one year at a time in
// the year books (EnvYear).

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
const t2 = (kg) => (kg / 1000).toFixed(2)
const sgn = (v) => `${v >= 0.05 ? '+' : v <= -0.05 ? '−' : ''}${Math.abs(v).toFixed(1)}`
const pc = (v) => Math.round((v || 0) * 100)
// a few round steps for an axis
const ticksTo = (max) => { const step = [10, 20, 25, 50, 100, 200, 250, 500][[10, 20, 25, 50, 100, 200, 250, 500].findIndex((s) => max / s <= 5)] || 1000; return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step) }
// "about a tonne", "about 1.1 tonnes", "about 360 kg" (to the nearest ten)
const roughly = (kg) => (kg >= 950 && kg < 1050 ? 'about a tonne' : kg >= 1050 ? `about ${(kg / 1000).toFixed(1)} tonnes` : `about ${n0(Math.round(kg / 10) * 10)} kg`)

const HEAT_NOTE = {
  2026: 'The year felt hotter as the months went by. Most of that was the season and the move to Dar es Salaam, which heats up from September.',
}

// one year, month by month, against my usual for the same place and month
function heatSection({ Y, weather, heat, running, n, kick }) {
  const { days, months } = heatMonths(Y, weather, heat)
  if (months.length < 6) return null
  const warm = months.filter((x) => x.v >= 0.5), cool = months.filter((x) => x.v <= -0.5)
  const hottest = months.reduce((b, x) => (x.v > b.v ? x : b), months[0])
  const coolest = months.reduce((b, x) => (x.v < b.v ? x : b), months[0])
  // the place of the hottest month, against the same month in its other years
  const cnt = {}
  days.filter((d) => d.mo === hottest.mo).forEach((d) => { cnt[d.place] = (cnt[d.place] || 0) + 1 })
  const place = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]
  const same = heat.filter((r) => r.place === place && Number(r.month) === hottest.mo && Number(r.days) >= 15)
  const mine = same.find((r) => Number(r.year) === Y)
  const record = mine && same.length >= 4 && same.every((r) => Number(r.year) === Y || Number(r.tmax_c) < Number(mine.tmax_c))
  const title = warm.length <= cool.length ? 'Mostly the season.' : `${WORDS[warm.length] || warm.length} months hotter than usual.`
  const normal = months.length - warm.length - cool.length
  let p2 = `Held against my usual for the same place and month, ${normal >= months.length / 2 ? 'most months were close to it' : warm.length === cool.length ? 'the warm months and the cool ones came out even' : warm.length > cool.length ? 'more months ran warm than cool' : 'more months ran cool than warm'}.`
  if (warm.length && record) p2 += ` In ${place}, ${MONF[hottest.mo - 1]} was the hottest in my record.`
  // the world in the same year, where Copernicus gives it
  if (WORLD[Y]) p2 += ` The world as a whole was ${WORLD[Y].toFixed(2)}\u00b0C above 1850 to 1900 that year, by the count of the Copernicus climate service.`
  // the opening line: my own note while the year reads as mostly the season;
  // when the last months ran the hottest, the data say so instead
  const top2 = months.slice().sort((a, b) => b.v - a.v).slice(0, 2).map((x) => x.mo).sort((a, b) => a - b)
  const last2 = months.slice(-2).map((x) => x.mo)
  const lead = warm.length <= cool.length
    ? (running && HEAT_NOTE[Y]) || ''
    : top2.join() === last2.join() && warm.some((x) => x.mo === last2[1]) ? 'The year warmed up at the end: its last two months ran the hottest.' : ''
  return (
    <YSec key="heat-m" n={n} k={kick} id={`env-heat-${Y}`} title={title}
      text={[lead, p2]} one
      facts={[
        { l: `°C against my usual, ${MONF[hottest.mo - 1]}`, v: sgn(hottest.v), hot: true },
        { l: `°C against my usual, ${MONF[coolest.mo - 1]}`, v: sgn(coolest.v) },
        { l: 'months hotter by half a degree or more', v: n0(warm.length) },
        { l: 'months cooler by half a degree or more', v: n0(cool.length) },
        { l: 'months within half a degree of my usual', v: n0(normal) },
      ]}
      cap="Above the line, a month hotter than my usual for the same place and month. Below it, cooler.">
      <HeatBars items={months.map((x) => ({ label: MON[x.mo - 1], v: x.v }))} aria={`Each month of ${Y} against my usual for the same place and month: ${months.map((x) => `${MONF[x.mo - 1]} ${sgn(x.v)} °C`).join(', ')}.`} />
    </YSec>
  )
}

function useEnvData() {
  const activities = useTable('activities')
  const trips = useTable('mountain_trips')
  const weather = useTable('weather_days')
  const heat = useTable('weather_heat')
  const C = useMemo(() => (activities.length ? buildCarbon(activities, trips) : null), [activities, trips])
  const lastISO = useMemo(() => activities.reduce((m, a) => (a.date > m ? a.date : m), '').slice(0, 10), [activities])
  return { activities, weather, heat, C, lastISO }
}

export default function Environment() {
  const { weather, heat, C, lastISO } = useEnvData()
  const { prev, next } = useSectionPaging('/environment')
  const frame = { crumbs: [{ label: 'Home', to: '/' }, { label: 'Environment' }], number: numOf('/environment'), title: 'Environment', subtitle: 'Climate and carbon', prev, next }
  const HY = useMemo(() => heatYears(weather, heat).filter((x) => x.n >= 60), [weather, heat])
  if (!C || !lastISO) return <DetailFrame {...frame} />

  const nowY = Number(lastISO.slice(0, 4))
  const years = Object.keys(C.byYear).map(Number).sort((a, b) => a - b)
  const kgCar = kgOf(C.km)
  const yKg = (y) => kgOf(C.byYear[y].km)
  const best = years.reduce((b, y) => (yKg(y) > yKg(b) ? y : b), years[0])
  const kmax = Math.max(...years.map(yKg))

  // ---- 1 · the carbon, year by year
  const sec1 = (
    <YSec key="c1" n={1} k="Carbon" id="env-carbon" title={`My feet kept ${roughly(kgCar)} of CO2 out of the air.`}
      text={[
        'Every km on foot is a km with no fuel burned. I took my walks, runs and trail runs outside and asked what the same distance would have cost by car.',
        `Most of the saving is recent. ${best}${best === nowY ? ', this year,' : ''} alone counts for ${pc(yKg(best) / kgCar)}% of the whole, as my walking grew and my running moved outside. Most of these outings were loops from home, so the number is what the same km would cost on wheels.`,
      ]}
      facts={[
        { l: 'km on foot outside, counted', v: n0(C.km) },
        { l: 'outings counted', v: n0(C.n) },
        { l: 'kg of CO2, had it been by car', v: n0(kgCar), hot: true },
        { l: 'kg for each outing, on average', v: (kgCar / C.n).toFixed(1) },
      ]}
      cap={`Each bar is a year, the kg of CO2 a car would put out over my km on foot outside.${years[0] < 2021 ? ` ${years.filter((y) => yKg(y) < 10).join(', ').replace(/, ([^,]*)$/, ' and $1')} had very few outings outside.` : ''}`}>
      <KitBars items={years.map((y) => ({ label: String(y), value: yKg(y), tone: y === best ? 'big' : 'quiet', display: yKg(y) >= 10 ? n0(yKg(y)) : '' }))}
        ticks={ticksTo(kmax)} yCap="kg of CO2, by car" aria={`The CO2 a car would put out over my km on foot outside, each year: ${years.map((y) => `${y} ${n0(yKg(y))} kg`).join(', ')}.`} />
    </YSec>
  )

  // ---- 2 · three ways to make the same trip, the most first
  const rows = MODES.map((m) => ({ ...m, kg: kgOf(C.km, m.g) })).sort((a, b) => b.kg - a.kg)
  const sec2 = (
    <YSec key="c2" n={2} k="On wheels" id="env-wheels" title="Every way on wheels costs more than walking."
      text={[
        'A car puts out the most for each km, and most of it goes on one or two people. A bodaboda burns less fuel for the same road. A daladala burns a lot, but the smoke is shared by everyone on board, so each seat comes out the cleanest of the three.',
        `Even the cleanest seat would have cost ${rows[rows.length - 1].kg / rows[0].kg >= 0.5 ? 'more than half' : 'a good part'} of what the car would. The figures for each km are the UK government's averages, the closest published set I could use, so they are a guide for Tanzanian roads, not a measure of them.`,
      ]}
      cap="Each bar is the CO2 the same km would cost by car, bodaboda or daladala, from the most to the least.">
      <HBars rows={rows.map((m, i) => ({ key: i === 0 ? 'accent' : 'quiet', label: m.label, value: m.kg, display: `${t2(m.kg)} t`, sub: `${n0(m.g)} g of CO2 a km` }))}
        aria={`The same ${n0(C.km)} km by car, bodaboda and daladala: ${rows.map((m) => `${m.label} ${t2(m.kg)} tonnes`).join(', ')}.`} />
    </YSec>
  )

  // ---- 3 · heat, year by year, beside the world's
  let sec3 = null
  if (HY.length >= 3) {
    const mineTop = HY.slice().sort((a, b) => b.v - a.v)
    const wYears = Object.keys(WORLD).map(Number).sort((a, b) => WORLD[b] - WORLD[a])
    const top3 = mineTop.slice(0, wYears.length).map((x) => x.y)
    const match = top3.join() === wYears.join()
    const cur = HY.find((x) => x.y === nowY)
    const cool = mineTop[mineTop.length - 1]
    const title = match ? 'My warmest years were the world’s warmest too.' : `${mineTop[0].y} was my warmest year out.`
    const p1 = match
      ? `The Copernicus climate service counts ${wYears.join(', ').replace(/, ([^,]*)$/, ' and $1')} as the warmest years on record, in that order. My own three warmest years out were the same three, in the same order, each half a degree or more above my usual for the same place and month.`
      : `Held against my usual for the same place and month, ${mineTop[0].y} was my warmest year out and ${cool.y} my coolest.`
    const p2 = `${cur && cur.v < 0 ? `${nowY} was cooler than my usual. ` : ''}My usual only goes back to ${Math.min(...heat.map((r) => Number(r.year)))}, and the Paris Agreement counts its 1.5°C limit from 1850 to 1900, so my numbers and the world's are not the same measure. Still, the same years stand out in both.`
    sec3 = (
      <YSec key="h1" n={3} k="Heat" id="env-heat" title={title}
        text={[p1, p2]}
        facts={[
          { l: `°C against my usual, ${mineTop[0].y}`, v: sgn(mineTop[0].v), hot: true },
          { l: `°C against my usual, ${cool.y}`, v: sgn(cool.v) },
          { l: 'days out compared', v: n0(HY.reduce((t, x) => t + x.n, 0)) },
          ...wYears.slice().sort((a, b) => a - b).map((y) => ({ l: `°C, the world in ${y}, above 1850 to 1900`, v: WORLD[y].toFixed(2) })),
        ].slice(0, 6)}
        cap={`Above the line, a year hotter than my usual for the same place and month. Below it, cooler.${HY[0].y > years[0] ? ` Years before ${HY[0].y} had too few days out to compare.` : ''} The world figures are from Copernicus.`}>
        <HeatBars items={HY.map((x) => ({ label: String(x.y), v: x.v }))} aria={`Each year against my usual for the same place and month: ${HY.map((x) => `${x.y} ${sgn(x.v)} °C`).join(', ')}.`} />
      </YSec>
    )
  }

  // ---- 4 · this year, month by month
  const sec4 = heatSection({ Y: nowY, weather, heat, running: true, n: sec3 ? 4 : 3, kick: `${nowY}, month by month` })

  return (
    <DetailFrame {...frame}>
      <div className="env">{sec1}{sec2}{sec3}{sec4}</div>
    </DetailFrame>
  )
}

// One year of it, for the year books: the carbon month by month, then the heat.
export function EnvYear({ year: Y }) {
  const { weather, heat, C, lastISO } = useEnvData()
  if (!C || !lastISO) return null
  const yr = C.byYear[Y]
  if (!yr || yr.n < 20) return null
  const running = Y === Number(lastISO.slice(0, 4)) && lastISO.slice(5) < '12-31'
  const kg = kgOf(yr.km)
  const ms = Array.from({ length: 12 }, (_, m) => (C.byMonth[`${Y}-${m + 1}`] || { km: 0, n: 0 }))
  const top = ms.reduce((b, x, m) => (kgOf(x.km) > kgOf(ms[b].km) ? m : b), 0)
  const kmax = Math.max(...ms.map((x) => kgOf(x.km)))
  const share = kgOf(yr.km) / kgOf(C.km)
  const sec = (
    <YSec key="ey1" n="Environment" k="Carbon" id={`env-carbon-${Y}`} title={`${roughly(kg).replace(/^about/, 'About')} of CO2 kept out of the air.`}
      text={[
        `Every km on foot is a km with no fuel burned. I took my walks, runs and trail runs outside in ${Y} and asked what the same distance would have cost on wheels. ${MONF[top]} saved the most.`,
        `The year holds ${pc(share)}% of the whole saving in my record${running ? ' so far' : ''}. Most of these outings were loops from home, so the number is what the same km would cost on wheels.`,
      ]}
      facts={[
        { l: 'km on foot outside, counted', v: n0(yr.km) },
        { l: 'outings counted', v: n0(yr.n) },
        ...MODES.map((m, i) => ({ l: `kg of CO2, had it been by ${m.label.toLowerCase()}`, v: n0(kgOf(yr.km, m.g)), hot: i === 0 })),
      ]}
      cap="Each bar is a month, the kg of CO2 a car would put out over my km on foot outside.">
      <KitBars items={ms.map((x, m) => ({ label: MON[m], value: kgOf(x.km), tone: m === top ? 'big' : 'quiet', display: m === top ? n0(kgOf(x.km)) : '' }))}
        ticks={ticksTo(kmax)} yCap="kg of CO2, by car" aria={`The CO2 a car would put out over my km on foot outside, each month of ${Y}: ${ms.map((x, m) => `${MONF[m]} ${n0(kgOf(x.km))} kg`).join(', ')}.`} />
    </YSec>
  )
  return (
    <Container>
      <div className="env env--year">
        {sec}
        {heatSection({ Y, weather, heat, running, n: 'Environment', kick: 'Heat' })}
      </div>
    </Container>
  )
}
