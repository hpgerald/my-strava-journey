// Climate and carbon, from the log and the weather tables.
//
// The carbon: every km I walked, ran or trail-ran outside (treadmill runs,
// hikes and the mountain trips left out, since nobody drives up a mountain)
// counted as a trip I could have made on wheels, at the UK government's
// average CO2 for each way of travelling (DESNZ greenhouse gas conversion
// factors 2022, as published by Our World in Data: grams of CO2e per
// passenger-km). The UK average bus stands in for a seat on a daladala.
//
// The heat: each day out held against my usual high for the same place and
// month in my other years (whole months only), then averaged over a month or
// a year. The world figures are from Copernicus (ERA5), above 1850 to 1900.

export const MODES = [
  { key: 'car', label: 'Car', g: 170.48 },
  { key: 'boda', label: 'Bodaboda', g: 113.55 },
  { key: 'dala', label: 'Daladala', g: 96.5 },
]
export const FACTOR_SOURCE = 'UK government (DESNZ) conversion factors 2022, through Our World in Data'

// the world, °C above 1850 to 1900 (Copernicus, Global Climate Highlights)
export const WORLD = { 2023: 1.48, 2024: 1.6, 2025: 1.47 }

const d10 = (a) => (a.date || '').slice(0, 10)
const kmOf = (a) => Number(a.distance_km) || 0

// an outing that could have been a trip: on foot, outside, not on a mountain trip
export const countable = (a, away) =>
  !away.has(a.activity_key) && kmOf(a) > 0 &&
  (a.sport_type === 'Walk' || a.sport_type === 'TrailRun' || (a.sport_type === 'Run' && a.trainer !== 'Yes'))

export const kgOf = (km, g = MODES[0].g) => (km * g) / 1000

// the km that count, by year and by month of a year
export function buildCarbon(activities, trips) {
  const away = new Set((trips || []).map((t) => t.activity_key))
  const xs = activities.filter((a) => countable(a, away))
  const byYear = {}, byMonth = {}
  for (const a of xs) {
    const y = Number(d10(a).slice(0, 4)), m = parseInt(d10(a).slice(5, 7), 10)
    byYear[y] = byYear[y] || { km: 0, n: 0 }
    byYear[y].km += kmOf(a); byYear[y].n += 1
    const k = `${y}-${m}`
    byMonth[k] = byMonth[k] || { km: 0, n: 0 }
    byMonth[k].km += kmOf(a); byMonth[k].n += 1
  }
  const km = xs.reduce((t, a) => t + kmOf(a), 0)
  return { km, n: xs.length, byYear, byMonth }
}

const avg = (xs) => xs.reduce((t, v) => t + v, 0) / xs.length

// each day out of year Y against my usual for the same place and month
function daysAgainstUsual(Y, weather, heat) {
  const usual = {}
  for (const r of heat) {
    if (Number(r.year) === Y || Number(r.days) < 20) continue
    const key = `${r.place}|${Number(r.month)}`
    ;(usual[key] = usual[key] || []).push(Number(r.tmax_c))
  }
  const out = []
  for (const r of weather) {
    if (!r.date.startsWith(String(Y)) || !(Number(r.outings) > 0) || r.tmax_c === '') continue
    const mo = parseInt(r.date.slice(5, 7), 10), u = usual[`${r.place}|${mo}`]
    if (!u || u.length < 3) continue
    out.push({ mo, place: r.place, v: Number(r.tmax_c) - avg(u) })
  }
  return out
}

// one year, month by month: months with ten days out or more
export function heatMonths(Y, weather, heat) {
  const days = daysAgainstUsual(Y, weather || [], heat || [])
  const by = {}
  days.forEach((d) => { (by[d.mo] = by[d.mo] || []).push(d.v) })
  const months = Object.keys(by).map(Number).sort((a, b) => a - b).filter((mo) => by[mo].length >= 10).map((mo) => ({ mo, v: avg(by[mo]) }))
  return { days, months }
}

// every year with enough days out to compare (sixty or more)
export function heatYears(weather, heat) {
  const ys = [...new Set((heat || []).map((r) => Number(r.year)))].sort((a, b) => a - b)
  return ys.map((y) => { const d = daysAgainstUsual(y, weather || [], heat || []); return { y, n: d.length, v: d.length ? avg(d.map((x) => x.v)) : 0 } })
}
