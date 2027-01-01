import TwoLines from '../charts/TwoLines.jsx'
import RasKilomoni from '../charts/RasKilomoni.jsx'
import BondwaClimbs from '../charts/BondwaClimbs.jsx'
import { RaceCountdown } from '../charts/KiliHalf.jsx'
import { BestDay } from '../charts/YearSet.jsx'
import { YearMoments, Ladder, StreakCal, SlopeCards, DayStack, KitBars, Profile, SilenceBand, DotRows, RaceStrip, KudosDots, RainDays, MarkLines, dayLabel } from '../charts/YearKit.jsx'
import HBars from '../charts/HBars.jsx'
import TripMap from '../charts/TripMap.jsx'
import { racesOf } from './races.js'
import { buildCountdown } from './countdown.js'
import { streakGoal } from './streakTarget.js'
import { isNamedCountry } from './geo.js'
import { YEAR_OPEN as OPEN, YEAR_EVENTS as EVENTS } from './yearNotes.js'

// The Year in Sport, year by year. Each year has its own opening words, its
// own moments on the band across the year and its own chapters, each with a
// picture made for it. The words are mine, from my own answers; the numbers
// come from the log when the page loads, so a running year keeps up.
//   yearChapters(ctx) -> { open, events [{ iso, label }], chapters [...] }
//   a chapter: { id, k, t, p [..], facts [{ l, v, hot }], cap, wide, node, more { to, label } }

const FOOT = new Set(['Run', 'Walk', 'TrailRun', 'Hike'])
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY = 864e5
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
const k1 = (v) => (v || 0).toFixed(1)
const pc = (v) => Math.round((v || 0) * 100)
const d10 = (a) => (a.date || '').slice(0, 10)
const kmOf = (a) => Number(a.distance_km) || 0
const elOf = (a) => Number(a.elevation_gain_m) || 0
const minOf = (a) => Number(a.moving_time_min) || 0
const isFoot = (a) => FOOT.has(a.sport_type)
const tOf = (iso) => Date.parse(iso + 'T00:00:00Z')
const isoOf = (t) => new Date(t).toISOString().slice(0, 10)
const addDays = (iso, k) => isoOf(tOf(iso) + k * DAY)
const hmin = (min) => { const t = Math.round(min); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
const pace = (minPerKm) => `${Math.floor(minPerKm)}:${String(Math.round((minPerKm % 1) * 60)).padStart(2, '0')}`
const sumKm = (xs) => xs.filter(isFoot).reduce((t, a) => t + kmOf(a), 0)
const sumEl = (xs) => xs.filter(isFoot).reduce((t, a) => t + elOf(a), 0)
const daysOut = (xs) => new Set(xs.map(d10)).size
const inRange = (xs, a, b) => xs.filter((x) => { const d = d10(x); return d >= a && d <= b })
const onDay = (xs, iso) => xs.filter((x) => d10(x) === iso)
const tread = (a) => a.trainer === 'Yes'
const sundayOf = (iso) => addDays(iso, -new Date(tOf(iso)).getUTCDay())

// one value a week, Sunday to Saturday
function perWeek(acts, fromISO, toISO, f) {
  const out = []
  for (let w = sundayOf(fromISO); w <= toISO; w = addDays(w, 7)) out.push({ iso: w, v: f(inRange(acts, w, addDays(w, 6))) })
  return out
}
// one value a month of year Y
function perMonth(acts, Y, f, from = 0, to = 11) {
  const out = []
  for (let i = from; i <= to; i++) { const k = `${Y}-${String(i + 1).padStart(2, '0')}`; out.push({ i, v: f(acts.filter((a) => d10(a).slice(0, 7) === k)) }) }
  return out
}
// the runs of days in a row inside a window, longest first
function streaksIn(all, fromISO, toISO) {
  const set = new Set(all.map(d10))
  const out = []
  let s = null
  for (let d = fromISO; d <= toISO; d = addDays(d, 1)) {
    if (set.has(d)) { if (!s) s = { from: d, to: d, len: 0 }; s.to = d; s.len += 1 } else if (s) { out.push(s); s = null }
  }
  if (s) out.push(s)
  // a run that touches the window's edge carries on outside it
  for (const x of out) {
    let a = x.from, b = x.to
    while (set.has(addDays(a, -1))) a = addDays(a, -1)
    while (set.has(addDays(b, 1))) b = addDays(b, 1)
    x.fullFrom = a; x.fullTo = b; x.fullLen = Math.round((tOf(b) - tOf(a)) / DAY) + 1
  }
  return out.sort((p, q) => q.len - p.len)
}
const ticksTo = (max, step) => { const t = []; for (let v = 0; v <= max * 1.05; v += step) t.push(v); return t }
const longestFoot = (xs) => xs.filter(isFoot).reduce((b, a) => (!b || kmOf(a) > kmOf(b) ? a : b), null)
const act = (xs, iso, sport, by = kmOf) => onDay(xs, iso).filter((a) => (sport ? a.sport_type === sport : isFoot(a))).sort((p, q) => by(q) - by(p))[0]
// the region an outing started in, and the regions of a set of outings, busiest first
const regionOf = (geo, a) => ((geo || {})[a.activity_key] || {}).region || null
const regionsOf = (geo, xs) => { const c = {}; xs.forEach((a) => { const r = regionOf(geo, a); if (r) c[r] = (c[r] || 0) + 1 }); return Object.keys(c).sort((p, q) => c[q] - c[p]).map((r) => ({ r, n: c[r] })) }
const slope = (a, title, extra = {}) => (a ? { iso: d10(a), title, km: kmOf(a), elev: elOf(a), ...extra } : null)
const more = (to, label) => ({ to, label })
// time on the move, as hours and minutes
const hrs = (xs) => hmin(xs.reduce((t, a) => t + minOf(a), 0))
const kudSum = (xs) => xs.reduce((t, a) => t + (Number(a.kudos) || 0), 0)

// ---- the hand-written opening and the moments of each year ----

export function yearChapters(ctx) {
  const { Y, acts, all, geo } = ctx
  const has = new Set(all.map(d10))
  const events = (EVENTS[Y] || []).filter(([iso]) => has.has(iso)).map(([iso, label]) => ({ iso, label }))
  const build = BUILD[Y]
  const own = build ? build({ ...ctx, has }).filter(Boolean) : []
  const common = [racesCh, shoesCh, weatherCh, cheerCh].map((f) => f({ ...ctx, has })).filter(Boolean)
  return { open: OPEN[Y] || null, events, chapters: [...own, ...common] }
}

const BUILD = {
  // ================================================================ 2019
  2019: ({ Y, acts, all }) => {
    const foot = acts.filter(isFoot)
    const first = foot.length ? d10(foot[0]) : `${Y}-08-18`
    const month1 = inRange(acts, first, addDays(first, 29))
    // each new longest outing on foot
    const steps = []
    let best = 0
    for (const a of foot) if (kmOf(a) > best + 0.05) { best = kmOf(a); steps.push({ iso: d10(a), km: kmOf(a) }) }
    steps.forEach((s, i) => { if (i === steps.length - 1) s.hot = true })
    // keep one step a day: the longest of that day
    const ladder = steps.filter((s, i) => !steps[i + 1] || steps[i + 1].iso !== s.iso)
    const runs = acts.filter((a) => a.sport_type === 'Run'), indoor = runs.filter(tread)
    const walks = acts.filter((a) => a.sport_type === 'Walk')
    return [
      {
        id: 'watch', k: 'The first weeks', t: 'A new watch, and a lot to learn.',
        p: ['Before 2019 I went out here and there, with nothing to record it. When I decided to start properly I got a Samsung Gear S3 Frontier, and the first runs were indoors, testing the watch and learning Strava as I went.', 'On my second day I already ran 10 km. The first month was the busiest of the year, while everything was still new.'],
        facts: [{ l: 'outings in the first 30 days', v: n0(month1.length), hot: true }, { l: 'km on foot in those days', v: n0(sumKm(month1)) }, { l: 'days out of the 30', v: n0(daysOut(month1)) }, { l: 'runs indoors', v: n0(month1.filter((a) => a.sport_type === 'Run' && tread(a)).length) }, { l: 'hours on the move', v: hrs(month1) }, { l: 'km, the longest outing', v: k1(Math.max(0, ...month1.filter(isFoot).map(kmOf))) }],
        cap: 'Each bar is a day, taller for more kilometres.', wide: true,
        node: <YearMoments acts={all} fromISO={first} toISO={addDays(first, 29)} events={[{ iso: first, label: 'First runs' }, { iso: addDays(first, 1), label: 'First 10 km' }]} aria={`My first 30 days with the watch: ${month1.length} outings and ${n0(sumKm(month1))} km on foot.`} />,
      },
      ladder.length >= 3 ? {
        id: 'ladder', k: 'The ladder', t: `From ${k1(ladder[0].km)} km to a half marathon in four months.`,
        p: [`Every few weeks I went a little further than before. Indoors there was no terrain and no weather to fight, so I pushed more to make each session count. In December the ladder reached my first half marathon, on a loop indoors. It was a big jump for a beginner: ${n0(runs.filter((a) => kmOf(a) >= 10).length)} of my ${n0(runs.length)} runs that year went 10 km or more.`],
        facts: [{ l: 'new longest runs', v: n0(ladder.length - 1) }, { l: 'km, the top step', v: k1(ladder[ladder.length - 1].km), hot: true }, { l: 'days from the first step to the top', v: n0(Math.round((tOf(ladder[ladder.length - 1].iso) - tOf(ladder[0].iso)) / DAY)) }, { l: 'hours run in the year', v: hrs(runs) }],
        cap: 'Each step is a new longest run, with its date.',
        node: <Ladder steps={ladder} aria={`Each new longest run of ${Y}: ${ladder.map((s) => `${dayLabel(s.iso)} ${k1(s.km)} km`).join(', ')}.`} />,
      } : null,
      runs.length ? {
        id: 'indoors', k: 'The treadmill', t: `${n0(indoor.length)} of ${n0(runs.length)} runs were indoors.`,
        p: [`Most of my running that first year was indoors, on a loop, and a run there averaged ${k1(indoor.reduce((t, a) => t + kmOf(a), 0) / Math.max(1, indoor.length))} km. The loop let me go out whatever the weather and whatever the hour. ${n0(acts.filter((a) => a.weekday === 'Saturday' || a.weekday === 'Sunday').length)} of my ${n0(acts.length)} outings fell on a Saturday or a Sunday, when I had the time. The walks came later in the year, and there were only a few.`],
        facts: [{ l: 'km run indoors', v: n0(indoor.reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'hours run indoors', v: hrs(indoor) }, { l: 'km run outside', v: k1(runs.filter((a) => !tread(a)).reduce((t, a) => t + kmOf(a), 0)) }, { l: 'walks', v: n0(walks.length) }],
        cap: 'One dot is one outing, bigger for a longer one, in the order they came.',
        node: <DotRows rows={[{ label: 'runs indoors', acts: indoor, hot: true }, { label: 'other runs', acts: runs.filter((a) => !tread(a)) }, { label: 'walks', acts: walks }]} aria={`${indoor.length} runs indoors, ${runs.length - indoor.length} other runs and ${walks.length} walks in ${Y}.`} />,
      } : null,
      walks.length ? {
        id: 'outside', k: 'First steps outside', t: 'Two walks in Dar es Salaam.',
        p: ['In October I went for two walks in Dar es Salaam, two days in a row. They were the first outings on foot in my log with a place on the map, and the longer one gave me my first climb.', (() => { const after = acts.filter(isFoot).filter((a) => d10(a) > d10(walks[walks.length - 1])); return after.length && after.every((a) => a.sport_type === 'Run' && tread(a)) ? `After them I went back to the loop indoors for the rest of the year, ${n0(after.length)} more ${after.length === 1 ? 'run' : 'runs'}.` : '' })()],
        facts: [{ l: 'km, both walks', v: k1(walks.reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'm up, both walks', v: n0(walks.reduce((t, a) => t + elOf(a), 0)) }, { l: 'moving time, both walks', v: hrs(walks) }, { l: 'outings in the year', v: n0(acts.length) }],
        cap: 'The walks of the year, with their distance and climb.', wide: true,
        node: <SlopeCards items={walks.map((a, i) => slope(a, i ? 'The second walk' : 'The first walk outside'))} aria={`The walks of ${Y}.`} />,
      } : null,
    ]
  },

  // ================================================================ 2020
  2020: ({ Y, acts, all, weather }) => {
    const foot = all.filter(isFoot)
    const steps = []
    let best = 0
    for (const a of foot) { if (d10(a) > `${Y}-12-31`) break; if (kmOf(a) > best + 0.05) { best = kmOf(a); steps.push({ iso: d10(a), km: kmOf(a), year: true }) } }
    const ladder = steps.filter((x, i) => !steps[i + 1] || steps[i + 1].iso !== x.iso)
    ladder.forEach((x) => { if (x.iso.startsWith(String(Y))) x.hot = true })
    const top = ladder[ladder.length - 1]
    const beaten = top ? foot.find((a) => d10(a) > top.iso && kmOf(a) > top.km) : null
    const lastRun = acts.filter(isFoot).slice(-1)[0]
    const lastAny = acts.slice(-1)[0]
    const back = all.find((a) => d10(a) > d10(lastAny))
    const gapFrom = addDays(d10(lastAny), 1), gapTo = back ? addDays(d10(back), -1) : `${Y}-12-31`
    const gapLen = Math.round((tOf(gapTo) - tOf(gapFrom)) / DAY) + 1
    const wk = perWeek(acts, `${Y}-01-01`, d10(lastRun || lastAny), (xs) => sumKm(xs))
    const jun = acts.filter((a) => d10(a).slice(5, 7) === '06')
    const wkMax = Math.max(...wk.map((w) => w.v))
    const may = rainDays(weather, all, `${Y}-05-01`, `${Y}-05-31`)
    const mayWet = may.reduce((b, d) => (d.mm > b.mm ? d : b), may[0] || { mm: 0 })
    const mayIn = acts.filter((a) => d10(a).slice(5, 7) === '05' && tread(a))
    return [
      top && top.hot ? {
        id: 'past21', k: 'A new longest run', t: `${k1(top.km)} km, one step past the half.`,
        p: [`In March I ran further than ever, indoors, past the half marathon of the December before.${beaten ? ` It stayed my longest run until ${MONF[parseInt(d10(beaten).slice(5, 7), 10) - 1]} ${d10(beaten).slice(0, 4)}, after the comeback.` : ''} It came at the start of the best spell of that year: from March to June I went out ${n0(inRange(acts, `${Y}-03-01`, `${Y}-06-30`).length)} times.${(() => { const r2 = acts.filter((a) => isFoot(a) && Math.abs(kmOf(a) - top.km) > 0.01).reduce((m, a) => Math.max(m, kmOf(a)), 0); return r2 && r2 < top.km * 0.7 ? ` No other outing that year went past ${n0(Math.ceil(r2))} km.` : '' })()}`],
        facts: (() => { const r = all.find((a) => d10(a) === top.iso && Math.abs(kmOf(a) - top.km) < 0.01); return r ? [{ l: 'moving time', v: hmin(minOf(r)), hot: true }, { l: 'a km on average', v: pace(minOf(r) / kmOf(r)) }, { l: 'km on foot in the year', v: n0(sumKm(acts)) }, { l: 'hours on the move in the year', v: hrs(acts) }] : [] })(),
        cap: 'Each step is a new longest run since my first day. The orange step is this year.',
        node: <Ladder steps={ladder} aria={`Each new longest run since 2019: ${ladder.map((x) => `${dayLabel(x.iso)} ${x.iso.slice(0, 4)} ${k1(x.km)} km`).join(', ')}.`} />,
      } : null,
      may.length && mayWet.mm >= 20 ? {
        id: 'rains', k: 'May', t: 'When the rains came, I ran indoors.',
        p: [`Having a loop indoors meant the rain did not decide my day. In May the long rains came to Dar es Salaam. I walked outside twice in the middle of the month, and every other outing was a run indoors, the ${parseInt(mayWet.iso.slice(8), 10)}th included, when ${n0(mayWet.mm)} mm of rain fell.`],
        facts: [{ l: 'runs indoors in May', v: n0(mayIn.length), hot: true }, { l: 'km run indoors in May', v: n0(mayIn.reduce((t, a) => t + kmOf(a), 0)) }, { l: 'mm of rain in May', v: n0(may.reduce((t, d) => t + d.mm, 0)) }, { l: 'days of May with rain', v: n0(may.filter((d) => d.mm >= 1).length) }],
        cap: 'Each bar is a day of May and its rain. The dot under it is an outing.', wide: true,
        node: <RainDays days={may} aria={`Rain each day of May ${Y} in Dar es Salaam, with my outings: ${n0(mayIn.length)} runs indoors and two walks outside.`} />,
      } : null,
      {
        id: 'june', k: 'Before the gap', t: `June: ${n0(jun.length)} outings.`,
        p: ['The outings picked up in May and June, most of them short runs indoors before work. June was my busiest month of the year.', 'Then July came, and after the first week the log stops.'],
        facts: [{ l: 'km on foot in June', v: n0(sumKm(jun)), hot: true }, { l: 'km, the longest outing in June', v: k1(Math.max(0, ...jun.filter(isFoot).map(kmOf))) }, { l: 'km on foot a day out in June', v: k1(sumKm(jun) / Math.max(1, daysOut(jun))) }, { l: 'runs indoors in June', v: n0(jun.filter((a) => a.sport_type === 'Run' && tread(a)).length) }, { l: 'hours on the move in June', v: hrs(jun) }],
        cap: 'Each bar is a week, Sunday to Saturday, as tall as its kilometres on foot.', wide: true,
        node: <KitBars items={wk.map((w) => ({ label: w.iso.slice(8) <= '07' ? MON[parseInt(w.iso.slice(5, 7), 10) - 1] : '', force: true, value: w.v, tone: w.iso.slice(5, 7) === '06' || (w.iso.slice(5, 7) === '05' && w.iso.slice(8) > '27') ? 'big' : 'mid', display: w.v === wkMax ? `${n0(w.v)} km` : '' }))} ticks={ticksTo(wkMax, wkMax > 40 ? 20 : 10)} yCap="km on foot a week" aria={`Kilometres on foot each week of ${Y} until July: the biggest week ${n0(wkMax)} km.`} />,
      },
      {
        id: 'silence', k: 'The silence', t: `${n0(gapLen)} days with nothing.`,
        p: ['Then life moved: a new job, a new town and COVID-19.', `There is not one outing in my log from the second week of July ${Y} until the end of June ${Y + 1}.`],
        facts: [{ l: 'outings in the year before it', v: n0(acts.length), hot: true }, { l: 'days out', v: n0(daysOut(acts)) }, { l: 'km on foot', v: n0(sumKm(acts)) }, { l: 'hours on the move', v: hrs(acts) }],
        cap: 'The empty band runs from the day after my last outing to the day before my comeback.', wide: true,
        more: back ? more(`/year-in-sport/${d10(back).slice(0, 4)}`, `How I came back, in ${d10(back).slice(0, 4)} →`) : null,
        node: <SilenceBand fromISO={gapFrom} toISO={gapTo} aria={`${gapLen} days without an outing, from ${dayLabel(gapFrom)} ${gapFrom.slice(0, 4)} to ${dayLabel(gapTo)} ${gapTo.slice(0, 4)}.`} />,
      },
    ]
  },

  // ================================================================ 2021
  2021: ({ Y, acts, all, geo }) => {
    const first = acts.length ? d10(acts[0]) : `${Y}-06-27`
    const wk = perWeek(all, addDays(first, -7), addDays(first, 62), (xs) => daysOut(xs))
    const firstWeeks = wk.filter((w) => w.iso >= sundayOf(first))
    const full = firstWeeks.find((w) => w.v === 7)
    const mo = perMonth(acts, Y, (xs) => { const byD = {}; xs.forEach((a) => { byD[d10(a)] = (byD[d10(a)] || 0) + 1 }); const d = Object.values(byD); return d.length ? d.filter((n) => n >= 2).length / d.length : 0 }, 5, 11)
    const aug = acts.filter((a) => d10(a).slice(5, 7) === '08')
    const augDays = {}; aug.forEach((a) => { augDays[d10(a)] = (augDays[d10(a)] || 0) + 1 })
    const augDoubles = Object.values(augDays).filter((n) => n >= 2).length
    const st = streaksIn(all, first, `${Y}-12-31`)
    const big = st[0], second = st.filter((x) => x.to < big.from).sort((p, q) => q.len - p.len)[0]
    const kud = perMonth(acts, Y, (xs) => (xs.length ? xs.reduce((t, a) => t + (Number(a.kudos) || 0), 0) / xs.length : 0), 5, 11)
    const nov = acts.filter((a) => d10(a).slice(5, 7) === '11').map((a) => Number(a.kudos) || 0).sort((p, q) => q - p)
    const thirty = acts.filter((a) => a.sport_type === 'Run' && kmOf(a) >= 29.9 && d10(a).slice(5, 7) === '12')
    const climb = act(acts, `${Y}-09-26`, 'Walk'), trail = act(acts, `${Y}-12-19`, 'TrailRun')
    const kudMax = Math.max(...kud.map((m) => m.v))
    return [
      {
        id: 'comeback', k: 'The comeback', t: 'Back, and out every day.',
        p: ['A medical check-up reminded me to move about 30 minutes a day. I came back at the end of June with a 10 km run.', (() => { const h = acts.find((a) => isFoot(a) && kmOf(a) >= 21); return h && d10(h) <= addDays(first, 14) ? `The first days stayed around that distance, and on ${dayLabel(d10(h))} I ran a half marathon again.` : '' })(), full ? `Within ${['', 'one', 'two', 'three', 'four', 'five', 'six'][Math.round((tOf(full.iso) - tOf(sundayOf(first))) / (7 * DAY)) + 1] || 'a few'} weeks I was out on all seven days of the week, and I kept it that way through the summer.` : '', (() => { const julKm = sumKm(acts.filter((a) => d10(a).slice(5, 7) === '07')), before = sumKm(all.filter((a) => d10(a) < `${Y}-01-01`)); return julKm > before ? 'By the end of July I had covered more than in all of 2019 and 2020 together.' : '' })()],
        facts: (() => { const jl = acts.filter((a) => d10(a).slice(5, 7) === '07'); return [{ l: 'km on foot in July', v: n0(sumKm(jl)), hot: true }, { l: 'outings in July', v: n0(jl.length) }, { l: 'days out in July', v: n0(daysOut(jl)) }, { l: 'hours on the move in July', v: hrs(jl) }] })(),
        cap: 'Each bar is a week, Sunday to Saturday: how many of its seven days had an outing.',
        node: <KitBars items={wk.map((w) => ({ label: w.iso.slice(8) <= '07' ? MON[parseInt(w.iso.slice(5, 7), 10) - 1] : '', force: true, value: w.v, display: String(w.v), tone: w.v === 7 ? 'big' : w.v ? 'mid' : 'quiet' }))} ticks={[0, 7]} yCap="days out of seven" aria={`Days out each week around the comeback: ${wk.map((w) => `week of ${dayLabel(w.iso)} ${w.v}`).join(', ')}.`} />,
      },
      {
        id: 'doubles', k: 'Two is one, and one is none', t: 'Two outings a day.',
        p: ['Thirty minutes a day was the advice. I chose two outings, because two is one and one is none.', 'I was very aggressive at the beginning. I saw quick improvements in my well-being, I was more efficient at work, and after many years of ignoring my health I made it a priority.'],
        facts: (() => { const byD = {}; acts.forEach((a) => { byD[d10(a)] = (byD[d10(a)] || 0) + 1 }); const d = Object.values(byD); return [{ l: 'days with two outings or more', v: n0(d.filter((x) => x >= 2).length), hot: true }, { l: 'days with three or more', v: n0(d.filter((x) => x >= 3).length) }, { l: 'outings a day out, on average', v: (acts.length / Math.max(1, d.length)).toFixed(1) }, { l: 'outings after the comeback', v: n0(acts.length) }] })(),
        cap: 'Each bar is a month: the share of its days out with two outings or more.',
        node: <KitBars items={mo.map((m) => ({ label: MON[m.i], value: m.v, display: `${pc(m.v)}%`, tone: m.v === Math.max(...mo.map((x) => x.v)) ? 'big' : 'mid' }))} ticks={[0, 0.5, 1]} tickFmt={(v) => `${pc(v)}%`} yCap="days with two outings or more" aria={`Share of days out with two outings or more, by month of ${Y}: ${mo.map((m) => `${MONF[m.i]} ${pc(m.v)}%`).join(', ')}.`} />,
      },
      {
        id: 'august', k: 'August', t: 'My biggest month ever.',
        p: ['I still had the drive to do as many kilometres a day as I could, to see quick results. That month I also took on a big one, the Athletic Brewing 70.3 challenge.', `Morning and evening sessions, and a push here and there: ${n0(augDoubles)} days of the month had two outings or more. And every month from July to December went past ${n0(Math.floor(Math.min(...perMonth(acts, Y, sumKm, 6, 11).map((m) => m.v)) / 10) * 10)} km on foot.`],
        facts: [{ l: 'km on foot in August', v: n0(sumKm(aug)), hot: true }, { l: 'outings', v: n0(aug.length) }, { l: 'days out', v: n0(daysOut(aug)) }, { l: 'hours on the move', v: hrs(aug) }, { l: 'km, the longest day', v: k1(Math.max(...aug.filter(isFoot).map(kmOf))) }, { l: 'km on foot a day out', v: k1(sumKm(aug) / Math.max(1, daysOut(aug))) }],
        cap: 'Each bar is a day of August, taller for more kilometres.', wide: true,
        node: <YearMoments acts={all} fromISO={`${Y}-08-01`} toISO={`${Y}-08-31`} events={[{ iso: `${Y}-08-14`, label: 'First 30 km, indoors' }, ...(big ? [{ iso: big.from, label: `The ${big.len}-day streak begins` }] : [])].filter((e) => e.iso.slice(5, 7) === '08')} aria={`Every day of August ${Y}: ${n0(sumKm(aug))} km on foot in ${aug.length} outings.`} />,
      },
      big ? {
        id: 'streak', k: 'The long streak', t: `${n0(big.len)} days in a row.`,
        p: [`From the end of ${MONF[parseInt(big.from.slice(5, 7), 10) - 1]} to the middle of ${MONF[parseInt(big.to.slice(5, 7), 10) - 1]} I did not miss a day.${second ? ` The streak before it had run ${n0(second.len)} days.` : ''} It was painful to miss a day.`],
        facts: (() => { const xs = inRange(all, big.from, big.to); const byD = {}; xs.filter(isFoot).forEach((a) => { byD[d10(a)] = (byD[d10(a)] || 0) + kmOf(a) }); return [{ l: 'km on foot in those days', v: n0(sumKm(xs)), hot: true }, { l: 'outings in those days', v: n0(xs.length) }, { l: 'hours on the move', v: hrs(xs) }, { l: 'm climbed on foot', v: n0(sumEl(xs)) }, { l: 'km on foot a day', v: k1(sumKm(xs) / big.len) }, { l: 'days of 10 km or more', v: n0(Object.values(byD).filter((v) => v >= 10).length) }] })(),
        cap: 'Weeks run Sunday to Saturday. The orange line under the calendar is the long streak.', wide: true,
        node: <StreakCal acts={all} fromISO={first} toISO={`${Y}-12-31`} streak={{ fromISO: big.from, toISO: big.to, label: `${big.len} days in a row` }} aria={`Every day from my comeback to the end of ${Y}, with the ${big.len}-day streak from ${dayLabel(big.from)} to ${dayLabel(big.to)}.`} />,
      } : null,
      {
        id: 'group', k: 'The Dodoma group', t: 'Friends to go out with.',
        p: [(() => { const rg = regionsOf(geo, acts.filter(isFoot)), dod = rg.find((x) => x.r === 'Dodoma'), tot = rg.reduce((t, x) => t + x.n, 0); return `In Dodoma I had a group of friends, and we worked out together almost every day.${dod && tot ? ` Most of my outings on foot that year with a place on the map were there, ${n0(dod.n)} of ${n0(tot)}.` : ''}` })(), nov.length ? `People began to cheer too. My most cheered runs of the year came in November, with up to ${n0(nov[0])} kudos each.` : '', (() => { const k = acts.reduce((t, a) => t + (Number(a.kudos) || 0), 0), k0 = all.filter((a) => d10(a).startsWith(String(Y - 1))).reduce((t, a) => t + (Number(a.kudos) || 0), 0); return `The year brought ${n0(k)} kudos, against ${n0(k0)} the year before.` })()],
        facts: [{ l: 'kudos an outing in the best month', v: n0(kudMax), hot: true }, { l: 'outings with a kudo', v: n0(acts.filter((a) => Number(a.kudos) > 0).length) }, { l: 'outings with 10 kudos or more', v: n0(acts.filter((a) => Number(a.kudos) >= 10).length) }, { l: 'regions I went out in', v: n0(regionsOf(geo, acts).length) }],
        cap: 'Each bar is a month: the average kudos on one outing.',
        node: <KitBars items={kud.map((m) => ({ label: MON[m.i], value: m.v, display: n0(m.v), tone: m.v === kudMax ? 'big' : 'mid' }))} ticks={ticksTo(kudMax, kudMax > 40 ? 20 : 10)} yCap="kudos an outing" aria={`Average kudos an outing, by month of ${Y}: ${kud.map((m) => `${MONF[m.i]} ${n0(m.v)}`).join(', ')}.`} />,
      },
      thirty.length >= 4 ? {
        id: 'thirty', k: 'Back to back', t: 'Two days of 30 km, twice.',
        p: ['Twice in December I ran 30 km indoors on two days in a row: in the middle of the month, and again on the last two days of the year.', (() => { const eve = act(acts, `${Y}-12-24`, 'Run'); const dec = acts.filter((a) => d10(a).slice(5, 7) === '12'); return `The month came to ${n0(sumKm(dec))} km on foot, with ${n0(daysOut(dec))} days out and only ${n0(31 - daysOut(dec))} zero days.${eve ? ` On Christmas Eve I ran ${k1(kmOf(eve))} km as part of a 300K endurance challenge.` : ''}` })()],
        facts: [{ l: 'km in those four days', v: n0(thirty.reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'hours on the move', v: hrs(thirty) }, { l: 'a km on average', v: pace(thirty.reduce((t, a) => t + minOf(a), 0) / Math.max(1, thirty.reduce((t, a) => t + kmOf(a), 0))) }, { l: 'kudos on the four', v: n0(kudSum(thirty)) }],
        cap: 'The four days of 30 km, two pairs.',
        node: <KitBars items={thirty.map((a) => ({ label: dayLabel(d10(a)), value: kmOf(a), display: `${k1(kmOf(a))} km`, tone: 'big' }))} ticks={[0, 10, 20, 30]} yCap="km" aria={`Four runs of 30 km in December ${Y}: ${thirty.map((a) => dayLabel(d10(a))).join(', ')}.`} />,
      } : null,
      climb || trail ? {
        id: 'outside', k: 'Out of the room', t: 'The first climb, and the first trail.',
        p: [climb ? `In September I walked in Morogoro and climbed ${n0(elOf(climb))} m, my first big climb.` : '', trail ? 'In December came my first trail run, the OLADRUN Trail at Lake Duluti in Arusha, around the lake and through its forest. The group had decided to get into adventure and travel outdoors, and it was a perfect start.' : ''],
        facts: [{ l: 'm climbed on foot in the year', v: n0(sumEl(acts)), hot: true }, { l: 'outings with 300 m up or more', v: n0(acts.filter((a) => isFoot(a) && elOf(a) >= 300).length) }, { l: 'outings with a place on the map', v: n0(acts.filter((a) => regionOf(geo, a)).length) }, { l: 'regions I went out in', v: n0(regionsOf(geo, acts).length) }],
        cap: 'Each shape is one outing: wider for more distance, taller for more climb.', wide: true,
        more: more('/where', 'Every place I have been out →'),
        node: <SlopeCards items={[slope(climb, 'A walk in Morogoro, my first big climb'), slope(trail, 'First trail run, Lake Duluti', { hot: true })].filter(Boolean)} aria="My first big climb and my first trail run." />,
      } : null,
    ]
  },

  // ================================================================ 2022
  2022: ({ Y, acts, all, allStats, s, geo }) => {
    const rankN = 1 + allStats.filter((x) => x.n > s.n).length
    const rankKm = 1 + allStats.filter((x) => x.footKm > s.footKm).length
    const d90 = (() => { const m = {}; acts.forEach((a) => { m[d10(a)] = (m[d10(a)] || 0) + minOf(a) }); return Object.values(m).filter((v) => v >= 90).length })()
    const wk = perWeek(all, `${Y}-01-02`, `${Y}-04-02`, (xs) => daysOut(xs))
    const low = wk.reduce((b, w) => (w.v < b.v ? w : b), wk[0])
    const mara = longestFoot(acts)
    const elMo = perMonth(acts, Y, sumEl)
    const elMax = Math.max(...elMo.map((m) => m.v))
    const named = { 4: 'Morogoro', 5: 'Bondwa', 7: 'Morogoro', 9: 'Mbeya' }
    const cum = (sp) => { let t = 0; return perMonth(acts, Y, (xs) => xs.filter((a) => a.sport_type === sp).length).map((m) => (t += m.v)) }
    const W = cum('Walk'), R = cum('Run')
    const cross = W.findIndex((v, i) => W.slice(i).every((w, j) => w > R[i + j]))
    const nW = W[11], nR = R[11]
    const zan = acts.filter((a) => /Zanzibar|Unguja|Pemba/.test((geo[a.activity_key] || {}).region || ''))
    const ken = acts.filter((a) => (geo[a.activity_key] || {}).country === 'Kenya')
    const hikes = [act(acts, `${Y}-05-14`, null, elOf), act(acts, `${Y}-06-23`, null, elOf), act(acts, `${Y}-08-20`, null, elOf)].filter(Boolean)
    const isRun = (a) => a.sport_type === 'Run' || a.sport_type === 'TrailRun'
    const runMo = perMonth(acts, Y, (xs) => xs.filter(isRun).reduce((t, a) => t + kmOf(a), 0))
    const run300 = runMo.filter((m) => m.v >= 300)
    const lastBig = run300.length ? run300[run300.length - 1] : null
    const since = (() => { if (!lastBig) return null; const after = `${Y}-${String(lastBig.i + 1).padStart(2, '0')}`; const m = {}; all.filter((a) => isRun(a) && d10(a).slice(0, 7) > after).forEach((a) => { const k = d10(a).slice(0, 7); m[k] = (m[k] || 0) + kmOf(a) }); const e = Object.entries(m).sort((p, q) => q[1] - p[1])[0]; return e ? { ym: e[0], v: e[1] } : null })()
    const runMax = Math.max(...runMo.map((m) => m.v))
    const listOf = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0])
    const south = [slope(act(acts, `${Y}-09-28`, 'Walk'), 'A walk in Iringa'), slope(act(acts, `${Y}-10-08`, 'TrailRun', elOf), 'The Lukwangule Plateau', { hot: true }), slope(act(acts, `${Y}-10-15`, 'TrailRun'), 'Mpanga Kipengere')].filter(Boolean)
    const series = inRange(all, `${Y}-11-28`, `${Y + 1}-01-02`).filter(isFoot)
    return [
      {
        id: 'fullest', k: 'The fullest year', t: rankN === 1 ? 'More outings than any other year.' : `${n0(s.n)} outings.`,
        p: [`${n0(s.n)} outings in one year${rankKm === 1 ? ', and my best year for distance on foot too, by a few kilometres' : ''}. On ${n0(d90)} days I was on the move for 90 minutes or more.${(() => { const m = perMonth(acts, Y, (xs) => xs.length), b = m.reduce((x, y) => (y.v > x.v ? y : x), m[0]); return ` ${MONF[b.i]} was the busiest month, with ${n0(b.v)} outings, and the group carried the first weeks of the year.` })()}`],
        facts: (() => { const byD = {}; acts.forEach((a) => { byD[d10(a)] = (byD[d10(a)] || 0) + 1 }); return [{ l: 'days out', v: n0(s.activeDays), hot: true }, { l: 'km on foot', v: n0(sumKm(acts)) }, { l: 'hours on the move', v: hrs(acts) }, { l: 'm climbed on foot', v: n0(sumEl(acts)) }, { l: 'days with two outings or more', v: n0(Object.values(byD).filter((x) => x >= 2).length) }, { l: 'zero days', v: n0(365 - s.activeDays) }] })(),
        cap: 'Weeks run Sunday to Saturday. A darker day is a longer time on the move.', wide: true,
        node: <StreakCal acts={all} fromISO={`${Y}-01-01`} toISO={`${Y}-12-31`} colorBy="time" aria={`Every day of ${Y}, shaded by time on the move: ${s.activeDays} days out.`} />,
      },
      {
        id: 'drift', k: 'When the group drifted', t: 'February, and the gaps.',
        p: ['In January I was out six or seven days a week with the group. Then our schedules began to clash, and we went out together less often.', `In the week of ${dayLabel(low.iso)} I went out on ${low.v === 1 ? 'one day' : `${low.v} days`}.`, (() => { const mk = (mm) => acts.filter((a) => d10(a).slice(5, 7) === mm); return 'From March the outings came back, and by April I was running as much as in January again.' })()],
        facts: (() => { const mk = (mm) => acts.filter((a) => d10(a).slice(5, 7) === mm); return [{ l: 'km on foot in January', v: n0(sumKm(mk('01'))), hot: true }, { l: 'km on foot in February', v: n0(sumKm(mk('02'))) }, { l: 'days out in January', v: n0(daysOut(mk('01'))) }, { l: 'days out in February', v: n0(daysOut(mk('02'))) }] })(),
        cap: 'Each bar is a week, Sunday to Saturday: how many of its seven days had an outing.',
        node: <KitBars items={wk.map((w) => ({ label: w.iso.slice(8) <= '07' ? MON[parseInt(w.iso.slice(5, 7), 10) - 1] : '', force: true, value: w.v, display: String(w.v), tone: w === low ? 'big' : 'mid' }))} ticks={[0, 7]} yCap="days out of seven" aria={`Days out each week from January to March ${Y}: ${wk.map((w) => `week of ${dayLabel(w.iso)} ${w.v}`).join(', ')}.`} />,
      },
      mara ? {
        id: 'marathon', k: 'The marathon', t: `${k1(kmOf(mara))} km, indoors.`,
        p: ['It was raining outside and I wanted to break the marathon barrier, so I ran a loop indoors and took a few pauses on the way.', (() => { const r2 = acts.filter((a) => isFoot(a) && a !== mara).reduce((m, a) => Math.max(m, kmOf(a)), 0); return r2 ? `It stood well clear of the rest of the year: no other outing went past ${n0(Math.ceil(r2))} km.` : '' })()],
        facts: [{ l: 'moving time', v: hmin(minOf(mara)), hot: true }, { l: 'a km on average', v: pace(minOf(mara) / kmOf(mara)) }, { l: 'time out, stops included', v: hmin(Number(mara.elapsed_time_min) || minOf(mara)) }, { l: 'kudos', v: n0(Number(mara.kudos)) }, { l: 'outings of 20 km or more in the year', v: n0(acts.filter((a) => isFoot(a) && kmOf(a) >= 20).length) }, { l: 'km run indoors in the year', v: n0(acts.filter((a) => a.sport_type === 'Run' && tread(a)).reduce((t, a) => t + kmOf(a), 0)) }],
        cap: 'The orange dot is the marathon. The small dots are all my other outings of the year.', wide: true,
        more: more('/records', 'The marathon among my records →'),
        node: <BestDay acts={acts} aria={`The marathon, ${k1(kmOf(mara))} km, against every other outing of ${Y}.`} />,
      } : null,
      run300.length >= 2 ? {
        id: 'run300', k: 'Consistency', t: `${run300.length === 5 ? 'Five' : n0(run300.length)} months of 300 km running.`,
        p: [`The running was at its height in the first half of the year. I ran 300 km or more in ${listOf(run300.map((m) => MONF[m.i]))}.`, since ? `${MONF[lastBig.i]} was the last month like that. No month since has reached 300 km of running, and the nearest was ${MONF[parseInt(since.ym.slice(5), 10) - 1]} ${since.ym.slice(0, 4)}, at ${n0(since.v)} km.` : '', (() => { const lo = runMo.reduce((b, m) => (m.v < b.v ? m : b), runMo[0]); return lo && lo.i === 1 ? `In between, February had only ${n0(lo.v)} km of running, the month the group drifted.` : '' })()],
        facts: [{ l: 'km run, the biggest month', v: n0(runMax), hot: true }, { l: 'km run in the year', v: n0(runMo.reduce((t, m) => t + m.v, 0)) }, { l: 'km run, January to June', v: n0(runMo.filter((m) => m.i <= 5).reduce((t, m) => t + m.v, 0)) }, { l: 'km run, July to December', v: n0(runMo.filter((m) => m.i > 5).reduce((t, m) => t + m.v, 0)) }],
        cap: 'Each bar is a month of running, trail runs included. The orange months passed 300 km.',
        node: <KitBars items={runMo.map((m) => ({ label: MON[m.i], value: m.v, display: m.v === runMax ? `${n0(m.v)} km` : '', tone: m.v >= 300 ? 'big' : 'mid' }))} ticks={[0, 100, 200, 300]} yCap="km run" aria={`Kilometres run each month of ${Y}: ${runMo.map((m) => `${MONF[m.i]} ${n0(m.v)} km`).join(', ')}.`} />,
      } : null,
      {
        id: 'hills', k: 'Into the hills', t: 'The first mountains.',
        p: [(() => { const mj = inRange(acts, `${Y}-05-01`, `${Y}-06-30`).filter(isFoot), by = (r) => sumEl(mj.filter((a) => regionOf(geo, a) === r)), mo = by('Morogoro'), dd = by('Dodoma'); return `In May I climbed in Morogoro, and in June came my first hike and my first trip to Bondwa Peak, training for Kilimanjaro. In those two months Morogoro gave me ${n0(mo)} m of climbing${dd > 0 && mo / dd >= 5 ? `, more than ${['', '', '', '', '', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][Math.min(10, Math.floor(mo / dd))] || 'ten'} times what I climbed in Dodoma` : ''}. The Uluguru Mountains above Morogoro town became my training ground for the hills.` })()],
        facts: [...hikes.map((a, i) => ({ l: `m up, ${dayLabel(d10(a))}`, v: n0(elOf(a)), hot: i === 1 })), { l: 'm climbed on foot in the year', v: n0(sumEl(acts)) }],
        cap: 'Each bar is a month, as tall as its climbing on foot. The named months had a mountain day.',
        node: <KitBars items={elMo.map((m) => ({ label: MON[m.i], value: m.v, display: named[m.i] && m.v >= 300 ? (m.v >= elMax * 0.99 ? `${n0(m.v)} m` : '') : '', tone: named[m.i] ? 'big' : 'mid' }))} ticks={ticksTo(elMax, elMax > 2000 ? 1000 : 500)} yCap="m climbed" keys={[{ tone: 'big', label: 'a month with a mountain day' }, { tone: 'mid', label: 'other months' }]} aria={`Climbing on foot each month of ${Y}: ${elMo.map((m) => `${MONF[m.i]} ${n0(m.v)} m`).join(', ')}.`} />,
      },
      {
        id: 'walks', k: 'A change', t: nW > nR ? 'More walks than runs.' : 'Walks and runs, side by side.',
        p: [`${n0(nW)} walks against ${n0(nR)} runs${nW > nR ? ': the first year my walks outnumbered my runs' : ''}.`, cross > 0 ? `The lead changed hands during the year, and the walks only went ahead for good in ${MONF[cross]}.` : cross === 0 ? 'The walks were ahead all year.' : '', (() => { const avg = (sp) => { const xs = acts.filter((a) => a.sport_type === sp); return xs.length ? xs.reduce((t, a) => t + kmOf(a), 0) / xs.length : 0 }; return `The runs still carried the distance: a run averaged ${k1(avg('Run'))} km and a walk ${k1(avg('Walk'))} km. The walks were the short outings that kept the busy days going.${(() => { const runDays = new Set(acts.filter((a) => a.sport_type === 'Run').map(d10)), w = acts.filter((a) => a.sport_type === 'Walk'), both = w.filter((a) => runDays.has(d10(a))).length; const rg = regionsOf(geo, w); return ` ${n0(both)} of the walks came on a day I also ran${rg[0] ? `, and most of them started in ${rg[0].r}, ${n0(rg[0].n)}` : ''}.` })()}` })()],
        facts: [{ l: 'km walked', v: n0(acts.filter((a) => a.sport_type === 'Walk').reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'km run', v: n0(acts.filter((a) => a.sport_type === 'Run').reduce((t, a) => t + kmOf(a), 0)) }, { l: 'hours walking', v: hrs(acts.filter((a) => a.sport_type === 'Walk')) }, { l: 'hours running', v: hrs(acts.filter((a) => a.sport_type === 'Run')) }],
        cap: 'Both lines add up through the year. Where the orange line passes the grey one, the walks took the lead.',
        node: <TwoLines years={MON} xLabels={MON} xCap="month" yCap="outings, adding up" a={{ label: 'Runs', values: R }} b={{ label: 'Walks', values: W }} cross={cross} crossLabel={cross >= 0 ? `walks ahead for good` : undefined} aria={`Walks and runs adding up through ${Y}: ${nW} walks and ${nR} runs by the end of the year.`} />,
      },
      south.length >= 2 ? {
        id: 'south', k: 'Iringa, the Uluguru and Mbeya', t: 'Further south and west.',
        p: [`In the last days of September I walked in Iringa. In October I climbed the Lukwangule Plateau in the Uluguru, and ran a trail in Mpanga Kipengere in Mbeya region.`],
        facts: (() => { const xs = [act(acts, `${Y}-09-28`, 'Walk'), act(acts, `${Y}-10-08`, 'TrailRun', elOf), act(acts, `${Y}-10-15`, 'TrailRun')].filter(Boolean); return [{ l: 'km over the three outings', v: k1(xs.reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'm up over them', v: n0(xs.reduce((t, a) => t + elOf(a), 0)) }, { l: 'hours on the move', v: hrs(xs) }, { l: 'regions I went out in that year', v: n0(regionsOf(geo, acts).length) }] })(),
        cap: 'Each shape is one outing: wider for more distance, taller for more climb.', wide: true,
        more: more('/uluguru', 'The Uluguru chapter →'),
        node: <SlopeCards items={south} aria="A walk in Iringa, the Lukwangule Plateau and a trail run in Mpanga Kipengere." />,
      } : null,
      zan.length || ken.length ? {
        id: 'away', k: 'Across the water and the border', t: 'Zanzibar, and a first trip to Kenya.',
        p: [zan.length ? 'In March I went out in Zanzibar for the first time, and I came back to the islands during the year.' : '', ken.length ? 'In December I went with a group to Naivasha and the Masai Mara, my first outings in Kenya.' : ''],
        cap: 'The trips of the year, with the date of the first outing there.',
        node: <SlopeCards flat items={[zan.length ? { iso: d10(zan[0]), title: 'Zanzibar', v: n0(zan.length), u: 'outings', note: `${n0(sumKm(zan))} km on foot` } : null, ken.length ? { iso: d10(ken[0]), title: 'Kenya, Naivasha and the Masai Mara', v: n0(ken.length), u: 'outings', hot: true } : null].filter(Boolean)} aria="The trips of the year." />,
      } : null,
      series.length >= 10 ? {
        id: 'series', k: 'A series of walks', t: 'The year ended walking.',
        p: ['I closed the year with a numbered series of fourteen outings, most of them evening walks of about 6 km, from the end of November into the first days of the new year. One of them was a walk on a trip to Iringa.'],
        facts: (() => { const dec = acts.filter((a) => d10(a).slice(5, 7) === '12'); return [{ l: 'km on foot in December', v: n0(sumKm(dec)), hot: true }, { l: 'days out in December', v: n0(daysOut(dec)) }, { l: 'walks over the series', v: n0(series.filter((a) => a.sport_type === 'Walk').length) }, { l: 'km on foot over the series', v: n0(sumKm(series)) }] })(),
        cap: 'Each bar is a day, taller for more kilometres.', wide: true,
        node: <YearMoments acts={all} fromISO={`${Y}-11-27`} toISO={`${Y + 1}-01-03`} events={[{ iso: `${Y}-11-28`, label: 'The first of the series' }, { iso: `${Y}-12-02`, label: 'A walk in Iringa' }, { iso: `${Y + 1}-01-02`, label: 'The fourteenth' }]} aria={`Every day from the end of November ${Y} to the first days of ${Y + 1}, with the series of walks.`} />,
      } : null,
    ]
  },

  // ================================================================ 2023
  2023: ({ Y, acts, all, kili, course, geo }) => {
    const wk = perWeek(acts, `${Y}-01-01`, `${Y}-03-11`, sumEl)
    const wkMax = Math.max(...wk.map((w) => w.v))
    const jan = inRange(acts, `${Y}-01-21`, `${Y}-01-22`).filter(isFoot)
    const half = (kili || []).find((k) => String(k.year) === String(Y))
    const elapsed = half ? hmin(Number(half.moving_min)) : null
    const km = perMonth(acts, Y, sumKm)
    const kmMax = Math.max(...km.map((m) => m.v))
    const spring = km.filter((m) => m.i <= 3), rest = km.filter((m) => m.i >= 4)
    const light = rest.slice().sort((a, b) => a.v - b.v).slice(0, 2).sort((a, b) => a.i - b.i)
    const sel = onDay(acts, `${Y}-08-19`).sort((p, q) => (p.date < q.date ? -1 : 1))
    const nextDay = sumEl(onDay(acts, `${Y}-08-20`))
    const prs = perMonth(acts, Y, (xs) => xs.reduce((t, a) => t + (Number(a.prs) || 0), 0))
    const prTot = prs.reduce((t, m) => t + m.v, 0), prMax = Math.max(...prs.map((m) => m.v))
    const lastPr = [...prs].reverse().find((m) => m.v > 0)
    const strength = STRENGTH.filter(([iso]) => iso.startsWith(String(Y))).map(([iso, kind, half]) => {
      const rs = onDay(acts, iso).filter((a) => a.sport_type === 'Run' && (!half || (half === 'am' ? Number(a.hour) < 12 : Number(a.hour) >= 12)))
      return rs.length ? { kind, a: rs.sort((p, q) => kmOf(q) - kmOf(p))[0] } : null
    }).filter(Boolean)
    const strengthNext = STRENGTH.filter(([iso]) => iso.startsWith(String(Y + 1))).length
    const SELL = (a, i) => (i === 0 && kmOf(a) < 3 ? 'Warm-up' : kmOf(a) < 3 ? 'Cool-down' : a.sport_type === 'TrailRun' ? 'The race, on the trail' : `A ${a.sport_type === 'Hike' ? 'hike' : 'walk'} begun two minutes later`)
    return [
      {
        id: 'ready', k: 'Getting ready', t: 'Weekends in the mountains.',
        p: [jan.length ? `In January I spent two days on the trails in Morogoro, ${k1(sumKm(jan))} km on foot and ${n0(sumEl(jan))} m up over the two days.` : '', 'In February I went back to Bondwa Peak, training for Kilimanjaro, and the weeks of climbing grew toward the mountain.', (() => { const jf = inRange(acts, `${Y}-01-01`, `${Y}-02-28`).filter(isFoot), mo = sumEl(jf.filter((a) => regionOf(geo, a) === 'Morogoro')), ki = sumEl(jf.filter((a) => regionOf(geo, a) === 'Kilimanjaro')); return `Over January and February I climbed ${n0(sumEl(jf))} m on foot, ${n0(mo)} m of it in Morogoro and ${n0(ki)} m in Kilimanjaro region.` })()],
        facts: (() => { const jf = inRange(acts, `${Y}-01-01`, `${Y}-02-28`).filter(isFoot); return [{ l: 'm up, the biggest week', v: n0(wkMax), hot: true }, { l: 'km on foot, January and February', v: n0(sumKm(jf)) }, { l: 'days out, January and February', v: n0(daysOut(inRange(acts, `${Y}-01-01`, `${Y}-02-28`))) }, { l: 'outings with 500 m up or more', v: n0(jf.filter((a) => elOf(a) >= 500).length) }] })(),
        cap: 'Each bar is a week, Sunday to Saturday, as tall as its climbing on foot.',
        node: <KitBars items={wk.map((w) => ({ label: w.iso.slice(8) <= '07' ? MON[parseInt(w.iso.slice(5, 7), 10) - 1] : '', force: true, value: w.v, display: w.v === wkMax ? `${n0(w.v)} m` : '', tone: w.v >= 900 ? 'big' : 'mid' }))} ticks={ticksTo(wkMax, wkMax > 2000 ? 1000 : 500)} yCap="m climbed a week" aria={`Climbing on foot each week from January to early March ${Y}.`} />,
      },
      half ? {
        id: 'half', k: 'The first Kilimanjaro Half', t: `${n0(Number(half.kudos))} kudos, my most cheered outing.`,
        p: ['By then I had a big following on Strava, because I gave my friends kudos on their activities almost every day. This was a major race I ran outside, so it drew a lot of attention, from the people I ran with and from the online crowd.', `I finished in ${elapsed} of moving time.`],
        facts: (() => { const a = act(acts, String(half.date).slice(0, 10)); return [{ l: 'km', v: k1(Number(half.distance_km)), hot: true }, { l: 'm up', v: n0(Number(half.elevation_m)) }, { l: 'a km on average', v: pace(Number(half.moving_min) / Number(half.distance_km)) }, a ? { l: 'PRs on the day', v: n0(Number(a.prs)) } : null].filter(Boolean) })(),
        cap: 'The height along the course, from the start to the finish.',
        more: more('/goals', 'Every edition of the Half →'),
        node: <Profile pts={(course || []).map((c) => ({ d: Number(c.d_km), alt: Number(c.alt_m) }))} label={`${Y} · ${elapsed}`} aria={`The Kilimanjaro Half course, which I finished in ${elapsed} in ${Y}.`} />,
      } : null,
      {
        id: 'tenweeks', k: 'Ten weeks', t: 'The Half, Kilimanjaro, the challenge and Hanang.',
        p: ['Between the end of February and the end of April came the Kilimanjaro Half, Kilimanjaro itself to Uhuru Peak, a challenge from the Activate Uganda team, 25 km a day for four days on dates I chose, and Mount Hanang.', 'The challenge was hard in its own way. Running indoors back to back is tiring and boring. The hardest part was getting each session done early, instead of pushing it to the evening.'],
        facts: (() => { const xs = inRange(acts, `${Y}-02-20`, `${Y}-04-30`); return [{ l: 'km on foot in those ten weeks', v: n0(sumKm(xs)), hot: true }, { l: 'm climbed', v: n0(sumEl(xs)) }, { l: 'outings', v: n0(xs.length) }, { l: 'days out', v: n0(daysOut(xs)) }, { l: 'hours on the move', v: hrs(xs) }, { l: 'kudos', v: n0(kudSum(xs)) }] })(),
        cap: 'Each bar is a day, taller for more kilometres.', wide: true,
        more: more('/kilimanjaro', 'The Kilimanjaro chapter →'),
        node: <YearMoments acts={all} fromISO={`${Y}-02-20`} toISO={`${Y}-04-30`} events={[{ iso: `${Y}-02-26`, label: 'The Kilimanjaro Half' }, { iso: `${Y}-03-06`, label: 'Kilimanjaro, four days' }, { iso: `${Y}-03-24`, label: 'The challenge, four days of 25 km' }, { iso: `${Y}-04-30`, label: 'Mount Hanang' }]} aria={`Every day from late February to the end of April ${Y}.`} />,
      },
      strength.length >= 5 ? {
        id: 'strength', k: 'Strength', t: 'A short run, then 50 squats.',
        p: [`From the middle of April I often finished a short run with 50 squats or 50 push-ups. There were ${n0(strength.length)} such runs on ${n0(new Set(strength.map((x) => d10(x.a))).size)} days of the year${strengthNext ? `, and the habit came back in ${Y + 1}, with ${n0(strengthNext)} more` : ''}.`],
        facts: (() => { const rs = strength.map((x) => x.a); return [{ l: 'squats and push-ups in all', v: n0(strength.reduce((t, x) => t + (x.kind === 'B' ? 100 : 50), 0)), hot: true }, { l: 'km over those runs', v: n0(rs.reduce((t, a) => t + kmOf(a), 0)) }, { l: 'km, an average run', v: k1(rs.reduce((t, a) => t + kmOf(a), 0) / Math.max(1, rs.length)) }, { l: 'hours over those runs', v: hrs(rs) }] })(),
        cap: 'One dot is one run, bigger for a longer one, in the order they came.',
        node: <DotRows rows={[{ label: 'with squats', acts: strength.filter((x) => x.kind === 'S').map((x) => x.a), hot: true }, { label: 'with push-ups', acts: strength.filter((x) => x.kind === 'P').map((x) => x.a) }, { label: 'with both', acts: strength.filter((x) => x.kind === 'B').map((x) => x.a) }]} aria={`Runs of ${Y} finished with squats or push-ups: ${strength.length} in all.`} />,
      } : null,
      {
        id: 'breather', k: 'The quiet months', t: 'After the spring, a breather.',
        p: [`After so much in the spring, the rest of the year went quieter. ${MONF[light[0].i]} and ${MONF[light[1].i]} were my lightest months. Quiet months like these come naturally for me, a breather after the fatigue of the months before, and then I kick it back again.`, (() => { const nd = km.filter((m) => m.i >= 10); return nd.length === 2 ? `In November and December the kilometres came back, ${n0(nd[0].v)} and ${n0(nd[1].v)} km on foot.` : '' })()],
        facts: [{ l: 'km on foot from January to April', v: n0(spring.reduce((t, m) => t + m.v, 0)), hot: true }, { l: 'km in the eight months after', v: n0(rest.reduce((t, m) => t + m.v, 0)) }, { l: 'days out, January to April', v: n0(daysOut(inRange(acts, `${Y}-01-01`, `${Y}-04-30`))) }, { l: 'days out in the eight months after', v: n0(daysOut(inRange(acts, `${Y}-05-01`, `${Y}-12-31`))) }],
        cap: 'Each bar is a month, as tall as its kilometres on foot. The grey months came after the spring.',
        node: <KitBars items={km.map((m) => ({ label: MON[m.i], value: m.v, display: m.v === kmMax ? `${n0(m.v)} km` : '', tone: m.i >= 4 ? 'quiet' : m.v === kmMax ? 'big' : 'mid' }))} ticks={ticksTo(kmMax, 100)} yCap="km on foot" aria={`Kilometres on foot each month of ${Y}: ${km.map((m) => `${MONF[m.i]} ${n0(m.v)} km`).join(', ')}.`} />,
      },
      sel.length >= 2 ? {
        id: 'selous', k: 'The Selous day', t: `${n0(sumEl(sel))} m up in one day.`,
        p: ['It was the Selous Trail Marathon in Morogoro, on the halfway route to Bondwa. I did a warm-up, the main event on the trail and later a cool-down.', nextDay ? `The race itself gave me almost all of the day's climbing. The next day I was back on the trails for another ${n0(nextDay)} m, and the weekend came to ${n0(sumEl(sel) + nextDay)} m up.` : ''],
        facts: [{ l: 'km on foot in the day', v: k1(sumKm(sel)), hot: true }, { l: 'hours on the move', v: hrs(sel) }, { l: 'outings in the day', v: n0(sel.length) }, { l: 'kudos', v: n0(kudSum(sel)) }],
        cap: 'The bar is the climb of the day, cut by outing, in the order I logged them.',
        more: more('/uluguru', 'The Uluguru chapter →'),
        node: <DayStack items={sel.map((a, i) => ({ label: SELL(a, i), km: kmOf(a), elev: elOf(a), sport: a.sport_type }))} aria={`The outings of 19 August ${Y}, ${n0(sumEl(sel))} m climbed in all.`} />,
      } : null,
      prTot ? {
        id: 'prs', k: 'The PR year', t: `${n0(prTot)} PRs.`,
        p: [`A PR is a new best time on a Strava segment, a stretch of road or trail that everyone who passes it is timed on. ${MONF[prs.find((m) => m.v === prMax).i]} alone brought ${n0(prMax)}, the month of my first Kilimanjaro Half, and June came next with ${n0(prs[5].v)}, the month the races of the summer began.${lastPr && lastPr.i < 11 ? ` Every one of them came by the end of ${MONF[lastPr.i]}.` : ''}`],
        facts: [{ l: 'months with a PR', v: n0(new Set(acts.filter((x) => Number(x.prs) > 0).map((x) => d10(x).slice(5, 7))).size), hot: true }, { l: 'outings with a PR', v: n0(acts.filter((x) => Number(x.prs) > 0).length) }, { l: 'achievements in the year', v: n0(acts.reduce((t, a) => t + (Number(a.achievements) || 0), 0)) }, { l: 'PRs on runs', v: n0(acts.filter((a) => a.sport_type === 'Run' || a.sport_type === 'TrailRun').reduce((t, a) => t + (Number(a.prs) || 0), 0)) }],
        cap: 'Each bar is a month: the best times I set on Strava segments.',
        node: <KitBars items={prs.map((m) => ({ label: MON[m.i], value: m.v, display: m.v ? n0(m.v) : '', tone: m.v === prMax ? 'big' : 'mid' }))} ticks={ticksTo(prMax, 10)} yCap="PRs" aria={`PRs by month of ${Y}: ${prs.map((m) => `${MONF[m.i]} ${m.v}`).join(', ')}.`} />,
      } : null,
    ]
  },

  // ================================================================ 2024
  2024: ({ Y, acts, all, geo }) => {
    const jan = [act(acts, `${Y}-01-02`, 'TrailRun'), act(acts, `${Y}-01-06`, 'TrailRun'), act(acts, `${Y}-01-13`, 'TrailRun')].filter(Boolean)
    const countries = [...new Set(acts.map((a) => (geo[a.activity_key] || {}).country).filter((c) => c && isNamedCountry(c)))]
    const mo = perMonth(acts, Y, (xs) => xs.length)
    const sep = acts.filter((a) => d10(a).slice(5, 7) === '09')
    const moMin = mo.reduce((b, m) => (m.v < b.v ? m : b), mo[0])
    const st = streaksIn(all, `${Y}-10-01`, `${Y}-12-31`)[0]
    const mw = acts.filter((a) => (geo[a.activity_key] || {}).country === 'Malawi')
    const walksMw = mw.filter((a) => a.sport_type === 'Walk')
    const cards = [walksMw[0] && slope(walksMw[0], 'The first walk in Lilongwe'), act(acts, `${Y}-12-14`, 'Walk') && slope(act(acts, `${Y}-12-14`, 'Walk'), 'A golf tournament, walked with the players', { hot: true }), act(acts, `${Y}-12-15`, 'Walk') && slope(act(acts, `${Y}-12-15`, 'Walk'), 'A forest walk at the Lilongwe Wildlife Centre')].filter(Boolean)
    const named = countries.filter((c) => c !== 'Tanzania')
    return [
      jan.length ? {
        id: 'january', k: 'January on Kilimanjaro', t: 'Three trail days, the last one to Mweka Gate.',
        p: ['The last of them was a challenge on the Sabbath, up to Mweka Gate through the coffee farms. My watch was set to miles, so I only learned the distance in kilometres when I got back.', 'The Mweka route is mostly used for coming down the mountain. Going up it is a good test of the legs and of endurance, and the views are epic.'],
        facts: [{ l: 'km over the three trail days', v: k1(jan.reduce((t, a) => t + kmOf(a), 0)), hot: true }, { l: 'm up over them', v: n0(jan.reduce((t, a) => t + elOf(a), 0)) }, { l: 'hours on the move', v: hrs(jan) }, { l: 'km on foot in January', v: n0(sumKm(acts.filter((a) => d10(a).slice(5, 7) === '01'))) }],
        cap: 'Each shape is one outing: wider for more distance, taller for more climb.', wide: true,
        more: more('/kilimanjaro', 'The Kilimanjaro chapter →'),
        node: <SlopeCards items={jan.map((a, i) => slope(a, i === jan.length - 1 ? 'Up to Mweka Gate' : 'Trail run on Kilimanjaro', { hot: i === jan.length - 1 }))} aria="Three trail runs on Kilimanjaro in January." />,
      } : null,
      named.length ? {
        id: 'countries', k: 'Travel', t: `The habit came with me to ${countries.length === 5 ? 'five' : countries.length} countries.`,
        p: [`That year I switched to a remote job, and consultancies took me to ${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}. In South Africa I toured Pilanesberg National Park and took a morning walk to Waterfall City in Sandton.`, 'Wherever the work was, I found time to go out, even when a day only had room for a short outing.'],
        facts: (() => { const away = acts.filter((a) => { const c = (geo[a.activity_key] || {}).country; return c && c !== 'Tanzania' }); return [{ l: 'outings outside Tanzania', v: n0(away.length), hot: true }, { l: 'days out outside Tanzania', v: n0(daysOut(away)) }, { l: 'km on foot outside Tanzania', v: n0(sumKm(away)) }, { l: 'hours on the move outside Tanzania', v: hrs(away) }] })(),
        cap: 'Each bar is a day, taller for more kilometres, in the colour of its country. The palest bars have no place on the map, mostly indoors.', wide: true,
        node: <YearMoments acts={all} fromISO={`${Y}-01-01`} toISO={`${Y}-12-31`} colorBy="country" geoByKey={geo} events={[{ iso: `${Y}-04-27`, label: 'South Africa' }, { iso: `${Y}-05-28`, label: 'Kenya' }, { iso: `${Y}-08-18`, label: 'Rwanda' }, { iso: `${Y}-10-20`, label: 'Malawi' }]} aria={`Every day of ${Y}, in the colour of the country: ${countries.join(', ')}.`} />,
      } : null,
      {
        id: 'september', k: 'A pause', t: `${MONF[moMin.i]}, the quietest month.`,
        p: ['I was juggling several jobs: the remote job, travel for a retreat and preparing for a consultancy in Malawi, and at the same time a camping trip to Mikumi. The busy schedule left me little room to log anything.', (() => { const kmM = perMonth(acts, Y, sumKm), best = kmM.reduce((b, m) => (m.v > b.v ? m : b), kmM[0]); return `Even so, I went out on ${n0(daysOut(sep))} days that month. From October the outings came back, and ${MONF[best.i]} went furthest of the whole year, with much of it in Malawi.` })()],
        facts: [{ l: 'outings in September', v: n0(sep.length), hot: true }, { l: 'km on foot', v: n0(sumKm(sep)) }, { l: 'hours on the move', v: hrs(sep) }, { l: 'outings in October', v: n0(acts.filter((a) => d10(a).slice(5, 7) === '10').length) }],
        cap: 'Each bar is a month, as tall as its number of outings.',
        node: <KitBars items={mo.map((m) => ({ label: MON[m.i], value: m.v, display: m.i === moMin.i || m.v === Math.max(...mo.map((x) => x.v)) ? n0(m.v) : '', tone: m.i === moMin.i ? 'big' : 'mid' }))} ticks={ticksTo(Math.max(...mo.map((m) => m.v)), 10)} yCap="outings" aria={`Outings each month of ${Y}: ${mo.map((m) => `${MONF[m.i]} ${m.v}`).join(', ')}.`} />,
      },
      st && st.fullLen >= 30 ? {
        id: 'streak', k: 'The long streak', t: `${n0(st.fullLen)} days in a row, into the new year.`,
        p: [`From the last day of ${MONF[parseInt(st.from.slice(5, 7), 10) - 1]} I went out every day, much of it in Malawi, and the run of days carried on into ${Y + 1}.`, (() => { const h = act(acts, `${Y}-11-10`, 'Run'); return `In its first days I counted down to Poppy Day on 11 November, with a run every day${h && kmOf(h) >= 21 ? ` and a half marathon${tread(h) ? ' indoors' : ''} on the Sunday before` : ''}.` })()],
        facts: (() => { const xs = inRange(all, st.fullFrom, st.fullTo), nov = acts.filter((a) => d10(a).slice(5, 7) === '11'); return [{ l: 'outings in the streak', v: n0(xs.length), hot: true }, { l: 'km on foot in the streak', v: n0(sumKm(xs)) }, { l: 'hours on the move', v: hrs(xs) }, { l: 'm climbed on foot', v: n0(sumEl(xs)) }, { l: `outings in ${MONF[10]}`, v: n0(nov.length) }, { l: `km on foot in ${MONF[10]}`, v: n0(sumKm(nov)) }] })(),
        cap: 'Weeks run Sunday to Saturday, each day in the colour of its country; the palest days have no place on the map. The orange line is the streak.', wide: true,
        node: <StreakCal acts={all} fromISO={`${Y}-10-01`} toISO={st.fullTo > `${Y + 1}-01-31` ? st.fullTo : `${Y + 1}-01-31`} colorBy="country" geoByKey={geo} streak={{ fromISO: st.fullFrom, toISO: st.fullTo, label: `${st.fullLen} days in a row` }} aria={`Every day from October ${Y} to January ${Y + 1}, with the ${st.fullLen}-day streak.`} />,
      } : null,
      cards.length ? {
        id: 'lilongwe', k: 'Lilongwe on foot', t: 'Two months in Malawi.',
        p: [`I was there for a consultancy, commuting to work, and I went out ${n0(mw.length)} times in two months.`, 'Two days I remember best: a golf tournament at Lilongwe Golf Club, where I walked the course with a group of friends while they played, and the next morning a forest walk on my own at the Lilongwe Wildlife Centre.'],
        facts: [{ l: 'km on foot in Malawi', v: n0(sumKm(mw)), hot: true }, { l: 'days out in Malawi', v: n0(daysOut(mw)) }, { l: 'walks', v: n0(walksMw.length) }, { l: 'hours on the move', v: hrs(mw) }],
        cap: 'Three walks in Lilongwe.', wide: true,
        node: <SlopeCards flat items={cards} aria="Three walks in Lilongwe." />,
      } : null,
    ]
  },

  // ================================================================ 2025
  2025: ({ Y, acts, all, kili, ulu, geo }) => {
    const mo = perMonth(acts, Y, daysOut)
    const moMax = Math.max(...mo.map((m) => m.v))
    const half = (kili || []).find((k) => String(k.year) === String(Y)), halfPrev = (kili || []).find((k) => String(k.year) === String(Y - 1))
    const raceISO = half ? String(half.date).slice(0, 10) : `${Y}-02-23`
    const feb = acts.filter((a) => d10(a).slice(5, 7) === '02')
    const febPr = feb.reduce((t, a) => t + (Number(a.prs) || 0), 0)
    const trip = ulu && ulu.trips.find((t) => t.date.startsWith(String(Y)))
    const han = ['2023-04-30', `${Y}-05-31`, '2026-07-12'].map((iso, i) => act(all, iso, i === 0 ? 'Hike' : null)).filter(Boolean)
    const runs = perMonth(acts, Y, (xs) => { const r = xs.filter((a) => a.sport_type === 'Run'); return [r.filter(tread).reduce((t, a) => t + kmOf(a), 0), r.filter((a) => !tread(a)).reduce((t, a) => t + kmOf(a), 0)] })
    const outY = acts.filter((a) => a.sport_type === 'Run' && !tread(a)), prevOut = all.filter((a) => a.year === String(Y - 1) && a.sport_type === 'Run' && !tread(a))
    const runMax = Math.max(...runs.map((m) => m.v[0] + m.v[1]))
    const st = streaksIn(all, `${Y}-12-01`, `${Y}-12-31`).find((x) => x.to === `${Y}-12-31`)
    const kmMo = perMonth(acts, Y, sumKm)
    const bigMo = kmMo.reduce((b, m) => (m.v > b.v ? m : b), kmMo[0])
    const nextMo = kmMo.filter((m) => m !== bigMo).reduce((b, m) => (m.v > b.v ? m : b), kmMo[0] === bigMo ? kmMo[1] : kmMo[0])
    const jul = acts.filter((a) => d10(a).slice(5, 7) === '07')
    return [
      {
        id: 'hard', k: 'A hard year', t: 'The job ended, and the days held.',
        p: ['USAID funding was cut, the job ended, and I spent the bulk of the year without a job.', `I still went out on ${n0(daysOut(acts))} days. Some were short, and they kept the habit alive.`, (() => { const f = acts.filter(isFoot), w = f.filter((a) => a.sport_type === 'Walk').length; return `Walks carried the year, ${pc(w / Math.max(1, f.length))}% of my outings on foot. The free time also took me to the long routes of Kilimanjaro and back to Bondwa Peak.` })()],
        facts: [{ l: 'outings', v: n0(acts.length), hot: true }, { l: 'km on foot', v: n0(sumKm(acts)) }, { l: 'hours on the move', v: hrs(acts) }, { l: 'm climbed on foot', v: n0(sumEl(acts)) }],
        cap: 'Each bar is a month: how many of its days had an outing.',
        node: <KitBars items={mo.map((m) => ({ label: MON[m.i], value: m.v, display: n0(m.v), tone: m.v === moMax ? 'big' : 'mid' }))} ticks={[0, 10, 20, 30]} yCap="days out" aria={`Days out each month of ${Y}: ${mo.map((m) => `${MONF[m.i]} ${m.v}`).join(', ')}.`} />,
      },
      half ? {
        id: 'prep', k: 'Getting ready for the Half', t: `Long days, then ${hmin(Number(half.moving_min))}.`,
        p: ['With friends I got ready for the Kilimanjaro Half on the long routes of the mountain. The third outing of that preparation went up the Mweka Gate route and came back down to Kibosho, 30 km on foot.', halfPrev ? `Four days later I ran the Half in ${hmin(Number(half.moving_min))} of moving time, quicker than the ${hmin(Number(halfPrev.moving_min))} of the year before.` : ''],
        facts: [{ l: 'km on foot in February', v: n0(sumKm(feb)), hot: true }, { l: 'PRs in February', v: n0(febPr) }, { l: 'outings in February', v: n0(feb.length) }, { l: 'days out in February', v: n0(daysOut(feb)) }, { l: 'hours on the move in February', v: hrs(feb) }, { l: 'm climbed in February', v: n0(sumEl(feb)) }],
        cap: 'Each bar is a day, taller for more kilometres.', wide: true,
        more: more('/goals', 'Every edition of the Half →'),
        node: <YearMoments acts={all} fromISO={`${Y}-01-01`} toISO={raceISO} events={[{ iso: `${Y}-01-11`, label: 'A long run, 27.2 km' }, { iso: `${Y}-02-19`, label: 'Mweka Gate and down to Kibosho' }, { iso: raceISO, label: 'The Kilimanjaro Half' }]} aria={`Every day of ${Y} up to the Kilimanjaro Half.`} />,
      } : null,
      trip ? {
        id: 'bondwa', k: 'Bondwa Peak', t: 'My biggest climb, in the rain.',
        p: [`At the end of March I went back to Bondwa Peak. The rain was so heavy that everything was slippery, and I climbed ${n0(trip.climb)} m, more than on any other outing I have done.${trip.out ? ` I was out for ${hmin(trip.out)} from the start to the finish.` : ''} Bondwa Peak is in the Uluguru Mountains above Morogoro town, the mountain I keep going back to, and this was my hardest day on it. On my watch the top stands at 2,149 m.${(() => { const k = (ulu && ulu.trips ? ulu.trips.filter((t) => t.date <= trip.date).length : 0); return k >= 2 ? ` It was my ${['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][k] || `${k}th`} trip to the top.` : '' })()}`],
        facts: [{ l: 'km', v: k1(trip.km), hot: true }, { l: 'moving time', v: hmin(trip.moving) }, { l: 'm up a km on average', v: n0(trip.climb / Math.max(0.1, trip.km)) }, { l: 'm climbed on foot in March', v: n0(sumEl(acts.filter((a) => d10(a).slice(5, 7) === '03'))) }],
        cap: 'Every trip to Bondwa Peak: height against the distance walked. The orange line is this one.',
        more: more('/uluguru', 'The Uluguru chapter →'),
        node: <BondwaClimbs trips={ulu.trips} feature={trip.trip} aria={`Every trip to Bondwa Peak, with ${Y} in orange: ${n0(trip.climb)} m climbed.`} />,
      } : null,
      han.length >= 2 ? {
        id: 'hanang', k: 'The mountain', t: 'Back on Hanang, for a race.',
        p: ['At the end of May I went back to Hanang for the adventure race, out to Little Ngorongoro. With the camping, it gave me a few days away from the busy city.'],
        facts: [{ l: 'days on Hanang', v: n0(han.length), hot: true }, { l: 'km over them', v: k1(han.reduce((t, a) => t + kmOf(a), 0)) }, { l: 'm up over them', v: n0(han.reduce((t, a) => t + elOf(a), 0)) }, { l: 'hours on the move', v: hrs(han) }],
        cap: 'My days on Hanang. Each shape is one outing: wider for more distance, taller for more climb.', wide: true,
        more: more('/hanang', 'The Hanang chapter →'),
        node: <SlopeCards items={han.map((a) => slope(a, d10(a).startsWith(String(Y)) ? 'The adventure race' : d10(a) < `${Y}` ? 'The first day on Hanang' : 'The race again', { hot: d10(a).startsWith(String(Y)) }))} aria="My days on Hanang." />,
      } : null,
      bigMo.i === 6 ? {
        id: 'july', k: 'Midyear', t: 'July, my month of the year.',
        p: [`July went furthest, ${n0(bigMo.v)} km on foot, against ${n0(nextMo.v)} in ${MONF[nextMo.i]}, the next best. In the middle of the month I also took on 10,000 steps a day for 21 days.${(() => { const rg = regionsOf(geo, jul.filter(isFoot)).map((x) => x.r); return rg.length >= 3 ? ` It was a month on the move: I went out in ${listOf(rg)}.` : '' })()} Runs and walks shared it, ${n0(jul.filter((a) => a.sport_type === 'Run').length)} runs and ${n0(jul.filter((a) => a.sport_type === 'Walk').length)} walks.`],
        facts: [{ l: 'outings in July', v: n0(jul.length), hot: true }, { l: 'days out in July', v: n0(daysOut(jul)) }, { l: 'hours on the move', v: hrs(jul) }, { l: 'm climbed on foot', v: n0(sumEl(jul)) }],
        cap: 'Each bar is a month, as tall as its kilometres on foot.',
        node: <KitBars items={kmMo.map((m) => ({ label: MON[m.i], value: m.v, display: m === bigMo || m === nextMo ? `${n0(m.v)} km` : '', tone: m === bigMo ? 'big' : 'mid' }))} ticks={ticksTo(bigMo.v, 100)} yCap="km on foot" aria={`Kilometres on foot each month of ${Y}: ${kmMo.map((m) => `${MONF[m.i]} ${n0(m.v)} km`).join(', ')}.`} />,
      } : null,
      {
        id: 'outside', k: 'Off the treadmill', t: 'My running moved outside.',
        p: [`${n0(outY.length)} runs outside and ${n0(outY.reduce((t, a) => t + kmOf(a), 0))} km in ${Y}, against ${n0(prevOut.length)} runs and ${n0(prevOut.reduce((t, a) => t + kmOf(a), 0))} km the year before.`, (() => { const rg = regionsOf(geo, outY), top = rg[0], bm = perMonth(outY, Y, (xs) => xs.length), best = bm.reduce((b, m) => (m.v > b.v ? m : b), bm[0]); return `${top ? `Most of them were in ${top.r} region, ${n0(top.n)} runs, many of them on the long routes before the Half. ` : ''}${MONF[best.i]} brought the most runs outside of any month, ${n0(best.v)}. Running outside also brought the PRs back, ${n0(outY.reduce((t, a) => t + (Number(a.prs) || 0), 0))} of them on Strava segments.` })()],
        facts: (() => { const inY = acts.filter((a) => a.sport_type === 'Run' && tread(a)), ko = outY.reduce((t, a) => t + kmOf(a), 0), ki = inY.reduce((t, a) => t + kmOf(a), 0); return [{ l: 'km, the longest run outside', v: k1(Math.max(0, ...outY.map(kmOf))), hot: true }, { l: 'm up on runs outside', v: n0(outY.reduce((t, a) => t + elOf(a), 0)) }, { l: 'km run indoors', v: n0(ki) }, { l: 'of my running km outside', v: `${pc(ko / Math.max(1, ko + ki))}%` }] })(),
        cap: 'Each bar is a month of running: grey indoors, orange outside.',
        node: <KitBars items={runs.map((m) => ({ label: MON[m.i], parts: [{ v: m.v[0], tone: 'quiet' }, { v: m.v[1], tone: 'big' }] }))} ticks={ticksTo(runMax, runMax > 100 ? 50 : 25)} yCap="km run" keys={[{ tone: 'quiet', label: 'indoors' }, { tone: 'big', label: 'outside' }]} aria={`Kilometres run each month of ${Y}, indoors and outside.`} />,
      },
      st ? {
        id: 'decision', k: 'The decision', t: 'Stop missing days.',
        p: ['In the last days of December I decided to stop missing days.', `The streak began on the ${parseInt(st.from.slice(8), 10)}th, and it ${st.fullTo >= ctxLast(all) ? 'has not stopped since' : `ran ${n0(st.fullLen)} days`}.`],
        facts: (() => { const dec = acts.filter((a) => d10(a).slice(5, 7) === '12'); return [{ l: st.fullTo >= ctxLast(all) ? 'days in a row, still going' : 'days in a row', v: n0(st.fullLen), hot: true }, { l: 'days out in December', v: n0(daysOut(dec)) }, { l: 'outings in December', v: n0(dec.length) }, { l: 'km on foot in December', v: n0(sumKm(dec)) }] })(),
        cap: 'Weeks run Sunday to Saturday. The orange line is the streak, carrying on into the new year.', wide: true,
        more: more(`/year-in-sport/${Y + 1}`, `The streak in ${Y + 1} →`),
        node: <StreakCal acts={all} fromISO={`${Y}-11-01`} toISO={`${Y + 1}-01-31`} streak={{ fromISO: st.fullFrom, toISO: `${Y + 1}-01-31`, label: 'the streak begins' }} aria={`Every day from November ${Y} to January ${Y + 1}, with the streak that began on ${dayLabel(st.from)}.`} />,
      } : null,
    ]
  },

  // ================================================================ 2026
  2026: ({ Y, acts, all, s, kili, rk, geo, trip }) => {
    const last = ctxLast(all)
    const goal = streakGoal(new Set(all.map(d10)))
    const SO = last < `${Y}-12-31` ? ' so far' : ''
    const st = streaksIn(all, `${Y}-01-01`, last)[0]
    const half = (kili || []).find((k) => String(k.year) === String(Y))
    const cd = half ? buildCountdown(all, String(half.date).slice(0, 10)) : null
    const eds = (kili || []).map((k) => ({ y: String(k.year), t: Number(k.moving_min) }))
    const quick = eds.reduce((b, e) => (!b || e.t < b.t ? e : b), null)
    const mandara = act(acts, `${Y}-03-24`)
    const trails = [[`${Y}-02-13`, 'The Mbeya town trails'], [`${Y}-02-14`, 'The Kalambo Falls festival race'], [`${Y}-04-04`, 'The Pugu Kazimzumbwi forest'], [`${Y}-04-11`, 'The Ngong Hills'], [`${Y}-05-30`, 'Bondwa Peak'], [`${Y}-06-21`, 'The trails of Kitulo'], [`${Y}-07-05`, 'The Sanje Waterfalls trail'], [`${Y}-07-17`, 'The Marangu trails'], [`${Y}-09-11`, 'The Mount Meru foothills'], [`${Y}-11-22`, 'The Choma Waterfalls trail']].map(([iso, t]) => slope(act(acts, iso, 'TrailRun'), t)).filter(Boolean)
    const trailDays = daysOut(acts.filter((a) => a.sport_type === 'TrailRun' || a.sport_type === 'Hike'))
    const runs = acts.filter((a) => a.sport_type === 'Run' || a.sport_type === 'TrailRun')
    const longRun = runs.reduce((b, a) => (!b || kmOf(a) > kmOf(b) ? a : b), null)
    const lastMo = parseInt(last.slice(5, 7), 10) - 1
    const prs = perMonth(acts, Y, (xs) => xs.reduce((t, a) => t + (Number(a.prs) || 0), 0), 0, lastMo)
    const prTot = prs.reduce((t, m) => t + m.v, 0), prMax = Math.max(...prs.map((m) => m.v))
    const prIn = acts.filter(tread).reduce((t, a) => t + (Number(a.prs) || 0), 0), prRunOut = acts.filter((a) => a.sport_type === 'Run' && !tread(a)).reduce((t, a) => t + (Number(a.prs) || 0), 0)
    const tp = perMonth(acts, Y, (xs) => { const r = xs.filter((a) => a.sport_type === 'Run' && tread(a) && kmOf(a) > 0); const k = r.reduce((t, a) => t + kmOf(a), 0); return k ? r.reduce((t, a) => t + minOf(a), 0) / k : null }, 0, lastMo)
    const cum = (f) => { let t = 0; return perMonth(acts, Y, f, 0, lastMo).map((m) => (t += m.v)) }
    const Wk = cum((xs) => xs.filter((a) => a.sport_type === 'Walk').reduce((t, a) => t + kmOf(a), 0))
    const Rk = cum((xs) => xs.filter((a) => a.sport_type === 'Run').reduce((t, a) => t + kmOf(a), 0))
    const trailKm = acts.filter((a) => a.sport_type === 'TrailRun').reduce((t, a) => t + kmOf(a), 0)
    const cross = Wk.findIndex((v, i) => v > Rk[i] && Wk.slice(i).every((w, j) => w > Rk[i + j]))
    const yrsBefore = [...new Set(all.map((a) => Number(a.year)))].filter((y) => y < Y)
    const firstTime = yrsBefore.every((y) => { const xs = all.filter((a) => Number(a.year) === y); return xs.filter((a) => a.sport_type === 'Walk').reduce((t, a) => t + kmOf(a), 0) <= xs.filter((a) => a.sport_type === 'Run').reduce((t, a) => t + kmOf(a), 0) })
    const wLead = Wk[Wk.length - 1] > Rk[Rk.length - 1]
    const rkLast = rk && rk.length ? rk[rk.length - 1] : null
    const weru = act(acts, `${Y}-01-25`, 'TrailRun'), pande = act(acts, `${Y}-06-07`, 'TrailRun'), hanangRace = act(acts, `${Y}-07-12`, 'TrailRun')
    const water = [slope(act(acts, `${Y}-01-24`, 'Walk'), 'The Materuni Waterfalls'), slope(act(acts, `${Y}-06-17`, 'Walk'), 'Lake Ngosi', { hot: true }), slope(onDay(acts, `${Y}-06-17`).filter((a) => a.sport_type === 'Walk').sort((p, q) => kmOf(p) - kmOf(q))[0], 'The Kapologwe Waterfalls')].filter(Boolean)
    const marks = [
      { label: 'on foot', acts: acts.filter(isFoot) },
      { label: 'running', acts: acts.filter((a) => a.sport_type === 'Run' || a.sport_type === 'TrailRun') },
      { label: 'walking', acts: acts.filter((a) => a.sport_type === 'Walk') },
    ].map((x) => { let c = 0; const hit = x.acts.find((a) => (c += kmOf(a)) >= 1000); return { ...x, hit: hit ? d10(hit) : null } })
    const site = inRange(acts, `${Y}-10-06`, `${Y}-10-13`).filter(isFoot)
    return [
      st ? {
        id: 'everyday', k: 'The streak', t: goal.met ? 'The finish line.' : s.activeDays === Math.round((tOf(last) - tOf(`${Y}-01-01`)) / DAY) + 1 ? 'Every day, on purpose.' : `${n0(st.len)} days in a row.`,
        p: (() => {
          const xs = inRange(all, st.fullFrom, last), byD = {}
          xs.forEach((a) => { const d = d10(a); byD[d] = byD[d] || { km: 0, foot: 0 }; if (isFoot(a)) { byD[d].km += kmOf(a); byD[d].foot += 1 } })
          const ds = Object.entries(byD), big = ds.reduce((b, e) => (e[1].km > b[1].km ? e : b), ds[0])
          const ten = ds.filter(([, v]) => v.km >= 10).length, keep = ds.filter(([, v]) => !v.foot).length
          const before = streaksIn(all, '2019-01-01', addDays(st.fullFrom, -2))[0]
          return [
            `${goal.met ? 'I started this streak in the last days of 2025 to stop missing days, and the first target was 31 December. I reached it. The next is 31 December 2028, three calendar years, and after that five.' : 'I started this streak in the last days of 2025 to stop missing days. The first target is 31 December, and after that three years, then five.'}${before ? ` It is my longest by far: before it, the best I had done was ${n0(before.len)} days in a row, in ${before.from.slice(0, 4)}, and this one passed it on ${dayLabel(addDays(st.fullFrom, before.len))}.` : ''}`,
            `Most days were real outings. ${n0(ten)} days went 10 km or more, and the biggest, ${k1(big[1].km)} km, came on ${dayLabel(big[0])}, in the countdown to the Half. On a busy day a short session of about half an hour kept the streak alive, and ${n0(keep)} days were held that way. On ${n0(ds.filter(([, v]) => v.foot >= 2).length)} days I went out on foot twice, and those days added ${n0(ds.filter(([, v]) => v.foot >= 2).reduce((t, [, v]) => t + v.km, 0))} km. Goals and targets get me out of the door on a tired evening, and so does the pain of missing a day. Once I get the rhythm, a missed day feels like a debt I have to repay.`,
          ]
        })(),
        facts: [
          { l: 'days in a row, still going', v: n0(st.fullLen), hot: true },
          { l: 'outings in the streak', v: n0(inRange(all, st.fullFrom, last).length) },
          { l: 'km on foot in the streak', v: n0(sumKm(inRange(all, st.fullFrom, last))) },
          { l: 'hours on the move', v: n0(inRange(all, st.fullFrom, last).reduce((t, a) => t + minOf(a), 0) / 60) },
          { l: 'm climbed on foot', v: n0(sumEl(inRange(all, st.fullFrom, last))) },
          goal.met ? { l: 'days with two outings or more', v: n0(Object.values(inRange(all, st.fullFrom, last).reduce((m, a) => { m[d10(a)] = (m[d10(a)] || 0) + 1; return m }, {})).filter((n) => n >= 2).length) } : { l: 'days left to the first target', v: n0(Math.round((tOf(`${Y}-12-31`) - tOf(last)) / DAY)) },
        ],
        cap: `Weeks run Sunday to Saturday, each day in the colour of its longest outing. The orange line is the streak.${last < `${Y}-12-31` ? ' The dashed squares are the days still to come.' : ''}`, wide: true,
        node: <StreakCal acts={all} fromISO={`${Y}-01-01`} toISO={`${Y}-12-31`} upTo={last} streak={{ fromISO: st.fullFrom, toISO: last, label: `${n0(st.fullLen)} days in a row` }} aria={`Every day of ${Y}${SO}, all of them with an outing.`} />,
      } : null,
      cd ? {
        id: 'countdown', k: 'The countdown', t: '21 days to race day.',
        p: [`The Kilimanjaro Half usually happens in February. This year it moved to ${parseInt(cd.raceISO.slice(8), 10)} March to make room for the fasting before Eid, so on the first of March I began a countdown: on the day 21 days out I covered 21 km, and so on down, never under 5 km. Along with it I had a walking challenge with three friends in Addis Ababa, one Tanzanian and two Ethiopians, while I walked here at home, so I did even extra to catch up and win it.`, `${quick && quick.y === String(Y) ? 'Then I ran my quickest edition' : 'Then came the race'}${mandara ? `, and two days later I walked up to Mandara Hut, ${n0(elOf(mandara))} m up` : ''}.`],
        facts: [
          { l: 'km on foot in those three weeks', v: n0(cd.total), hot: true },
          { l: 'km a day on average', v: k1(cd.total / 21) },
          { l: 'outings on foot in those weeks', v: n0(inRange(all, cd.first, cd.days[cd.days.length - 1].iso).filter(isFoot).length) },
          { l: 'km, the biggest day', v: k1(Math.max(...cd.days.map((d) => d.tot))) },
        ],
        cap: 'Each column is a day before the race. The black steps are the countdown; the coloured part is the longest outing of the day.', wide: true,
        more: more('/goals', 'The countdown on Goals →'),
        node: (
          <div className="ycd">
            <RaceCountdown days={cd.days} race={{ km: cd.raceKm }} aria={`The 21 days before the ${Y} Kilimanjaro Half: on target on ${cd.hits} of 21 days, ${n0(cd.total)} km on foot.`} />
            <div className="ycd__side">
              <p className="ycd__k">The Half, moving time</p>
              <ul className="ycd__eds" aria-label="Moving time in each edition of the Kilimanjaro Half">
                {eds.map((e) => <li key={e.y} className={e.y === String(Y) ? 'is-hot' : ''}><b>{hmin(e.t)}</b>{e.y}</li>)}
              </ul>
            </div>
          </div>
        ),
      } : null,
      rk && rk.length ? {
        id: 'fifty', k: 'Ras Kilomoni', t: rk.length >= 50 ? 'Trip L, and 2,000 on Strava.' : `${rk.length} trips to Ras Kilomoni.`,
        p: [`In March I set myself a target: fifty trips on foot to Ras Kilomoni, the headland past Mbweni, running or walking. Fifty trips there is no joke, on that terrain and in that weather, and the count grew one trip at a time, sometimes on two days in a row.`, `By August I was close.${act(acts, `${Y}-08-12`, 'Walk') ? ' In the middle of the month I marked seven years on Strava with a short evening walk, and two weeks later came the last trip.' : ' Then came the last trip.'} It was a beautiful day, and it was also my 2,000th activity on Strava, a badge I had waited for patiently. That day is what pushed me to start this site and tell my story.`],
        facts: [
          { l: 'km on those trips', v: n0(rk.reduce((t, r) => t + r.km, 0)), hot: true },
          { l: 'km a trip on average', v: k1(rk.reduce((t, r) => t + r.km, 0) / rk.length) },
          { l: 'trips on the run', v: n0(rk.filter((r) => r.sport === 'Run' || r.sport === 'TrailRun').length) },
          { l: 'trips on a walk', v: n0(rk.filter((r) => !(r.sport === 'Run' || r.sport === 'TrailRun')).length) },
          { l: 'days from the first trip to the last', v: n0(Math.round((tOf(rk[rk.length - 1].date.slice(0, 10)) - tOf(rk[0].date.slice(0, 10))) / DAY) + 1) },
          { l: 'km, the longest trip', v: k1(Math.max(...rk.map((r) => r.km))) },
        ],
        cap: 'One tile is one trip, numbered in Roman numerals.', wide: true, side: true,
        more: more('/goals', 'Ras Kilomoni on Goals →'),
        node: <RasKilomoni rows={rk} mark={rkLast && rk.length >= 50 ? { n: 50, note: 'trip L, my 2,000th on Strava' } : null} aria={`${rk.length} tiles, one for each trip to Ras Kilomoni.`} />,
      } : null,
      trails.length ? {
        id: 'trails', k: 'Off road', t: `${n0(trailDays)} days on trails and hills.`,
        p: ['Beyond the streak, the dream is trails: as many as I can, for the beauty of raw nature, especially in the rainy season.', 'In Rukwa I ran the Kalambo Falls festival race, 15 km, and added 2 km as a cool-down. In Njombe I finally went to Kitulo National Park, on my bucket list for years, and I will be back to spend more time on its trails.'],
        cap: 'Ten trail days of the year. Each shape is one outing: wider for more distance, taller for more climb.', wide: true,
        node: <SlopeCards items={trails.map((t) => ({ ...t, hot: t.elev === Math.max(...trails.map((x) => x.elev)) }))} aria="Ten trail days of the year." />,
      } : null,
      weru && pande ? {
        id: 'longtrails', k: 'Big days out', t: 'The three longest trail days of the year.',
        p: ['The longest was a survey of the Weruweru route in Kilimanjaro region in January, as I got ready for the Half, close to where I grew up. In June came the Pande Game Reserve, a coastal forest on the edge of Dar es Salaam, about 45 km from the city centre. It was a forest reserve from 1952 and a game reserve since 1990, and the black-and-white colobus still lives there. In July I went back to Mount Hanang for its adventure race, which climbs about halfway up the mountain and turns at the place they call Little Ngorongoro.'],
        cap: 'Each shape is one outing: wider for more distance, taller for more climb.',
        node: <SlopeCards items={[slope(weru, 'The Weruweru route', { hot: true }), slope(pande, 'Pande Game Reserve'), slope(hanangRace, 'The Hanang adventure race')].filter(Boolean)} aria={`The three longest trail days of ${Y}: ${k1(kmOf(weru))} km, ${k1(kmOf(pande))} km and ${k1(kmOf(hanangRace))} km.`} />,
      } : null,
      water.length === 3 ? {
        id: 'water', k: 'Waterfalls and a crater lake', t: 'Three walks to the water.',
        p: ['The first went to the Materuni Waterfalls in January, on the Mware River at the edge of the Kilimanjaro forest, not far from where I grew up. I made a day of it, with coffee on the way, and it was the start of a year of walks to the water.', 'In June, in Mbeya region, I walked up to Lake Ngosi in the morning. It is a crater lake, the second largest in Africa, up to 74 m deep, and its name means the big one in Kinyakyusa. In the evening I went to the Kapologwe Waterfalls near Tukuyu, 25 m high on the Kala River, with a natural cave behind the falling water.'],
        cap: 'Each shape is one outing: wider for more distance, taller for more climb.',
        node: <SlopeCards items={water} aria="Walks to the Materuni Waterfalls, Lake Ngosi and the Kapologwe Waterfalls." />,
      } : null,
      longRun ? {
        id: 'long', k: 'Mbweni and back', t: `${k1(kmOf(longRun))} km, my longest run outside.`,
        p: ['A friend and I set out to try 30 km as a long run for the weekend, out to Mbweni and Ras Kilomoni and back. Mbweni sits on the northern edge of Dar es Salaam, where the city meets the Indian Ocean and the border of Bagamoyo, and long ago it was a Swahili town. Morning showers kept us cool, and it was one of my best days out, and a good test of endurance.'],
        facts: [{ l: 'moving time', v: hmin(minOf(longRun)), hot: true }, { l: 'time out, stops included', v: hmin(Number(longRun.elapsed_time_min) || minOf(longRun)) }, { l: 'a km on average', v: pace(minOf(longRun) / kmOf(longRun)) }, { l: 'm up', v: n0(elOf(longRun)) }, { l: 'PRs on the way', v: n0(Number(longRun.prs)) }, { l: 'kudos', v: n0(Number(longRun.kudos)) }],
        cap: 'The orange dot is the long run. The small dots are all my other runs of the year.', wide: true,
        node: <BestDay acts={runs} aria={`The long run, ${k1(kmOf(longRun))} km, against every other run of ${Y}.`} />,
      } : null,
      prTot ? {
        id: 'quicker', k: 'Quicker, and outside', t: `${n0(prTot)} PRs.`,
        p: [`This year I set goals, and I wanted to see improvement after the disappointments of 2024 and 2025. Indoor running the way I do it is tiring and boring, so I really have to push myself, and the work showed outside.${prIn === 0 ? ` Every PR came outside, where Strava has segments to race, ${n0(prRunOut)} of them on runs.` : ''} Most came in the spring, from March to May, around the Kilimanjaro Half, and August brought a second wave. I do not run with music. When life hits you, there is no background music to pamper you.`],
        facts: [{ l: `PRs in ${MONF[(prs.find((m) => m.v === prMax) || { i: 0 }).i]}`, v: n0(prMax), hot: true }, { l: 'a km indoors, my best month', v: (() => { const v = tp.filter((m) => m.v).map((m) => m.v); return v.length ? pace(Math.min(...v)) : '' })() }, { l: 'outings with a PR', v: n0(acts.filter((a) => Number(a.prs) > 0 && !(Number(a.avg_speed_kmh) > 12)).length) }, { l: 'months with a PR', v: n0(prs.filter((m) => m.v > 0).length) }],
        cap: 'Each bar is a month of PRs. The line under it is my indoor pace that month: higher is quicker.',
        node: <KitBars items={prs.map((m) => ({ label: MON[m.i], value: m.v, display: m.v === prMax ? n0(m.v) : '', tone: m.v === prMax ? 'big' : 'mid' }))} ticks={ticksTo(prMax, prMax > 30 ? 10 : 5)} yCap="PRs" line={{ values: tp.map((m) => m.v), fmt: (v) => `${pace(v)}/km`, label: 'indoor pace', invert: false }} aria={`PRs by month of ${Y}, with my indoor pace each month.`} />,
      } : null,
      wLead ? {
        id: 'walking', k: 'Walking takes the lead', t: 'The walks went further.',
        p: [`${firstTime ? 'For the first time my walks went further than my runs on the road and indoors' : 'My walks went further than my runs on the road and indoors'}${cross >= 0 ? `, and they have been ahead since ${MONF[cross]}` : ''}. ${Wk[Wk.length - 1] > Rk[Rk.length - 1] + trailKm ? `Even with the ${n0(trailKm)} km of trail runs added, walking is ahead.` : `With the ${n0(trailKm)} km of trail runs added, running is still a little ahead.`}`, (() => { const w = acts.filter((a) => a.sport_type === 'Walk'), rg = regionsOf(geo, w), top = rg[0], wm = perMonth(w, Y, (xs) => xs.reduce((t, a) => t + kmOf(a), 0)), best = wm.reduce((b, m) => (m.v > b.v ? m : b), wm[0]); return `${top ? `${top.r} made the walks: ${n0(top.n)} of my ${n0(w.length)} walks started there. ` : ''}A walk now averages ${k1(w.reduce((t, a) => t + kmOf(a), 0) / Math.max(1, w.length))} km, and ${MONF[best.i]} was the walking month, with ${n0(best.v)} km of walks. The longest walk of the year${SO} went ${k1(Math.max(0, ...w.map(kmOf)))} km, and ${n0(w.filter((a) => Number(a.hour) >= 16).length)} of the walks began after four in the afternoon.` })()],
        facts: [{ l: `km walked${SO}`, v: n0(Wk[Wk.length - 1]), hot: true }, { l: 'km run, road and indoors', v: n0(Rk[Rk.length - 1]) }, { l: 'hours walking', v: n0(acts.filter((a) => a.sport_type === 'Walk').reduce((t, a) => t + minOf(a), 0) / 60) }, { l: 'm climbed on walks', v: n0(acts.filter((a) => a.sport_type === 'Walk').reduce((t, a) => t + elOf(a), 0)) }],
        cap: 'Both lines add up through the year: walks in orange, runs on the road and indoors in grey.',
        node: <TwoLines years={MON.slice(0, lastMo + 1)} xLabels={MON.slice(0, lastMo + 1)} xCap="month" yCap={`km${SO}`} a={{ label: 'Runs', values: Rk }} b={{ label: 'Walks', values: Wk }} cross={cross} aria={`Kilometres walked and run adding up through ${Y}: ${n0(Wk[Wk.length - 1])} km walked and ${n0(Rk[Rk.length - 1])} km run on the road and indoors.`} />,
      } : null,
      marks.every((x) => x.hit) ? {
        id: 'thousand', k: 'The totals', t: '1,000 km, three times over.',
        p: [`All my kilometres on foot passed the mark in ${MONF[parseInt(marks[0].hit.slice(5, 7), 10) - 1]}, my running, trail runs included, in ${MONF[parseInt(marks[1].hit.slice(5, 7), 10) - 1]}, and my walking in ${MONF[parseInt(marks[2].hit.slice(5, 7), 10) - 1]}.${(() => { const at = (xs, goal) => { let c = 0; const h = xs.find((a) => (c += kmOf(a)) >= goal); return h ? d10(h) : null }, r = at(marks[1].acts, 1200), w = at(marks[2].acts, 1200); return r && w ? ` My goal for the year was 1,200 km of running and 1,200 km of walking, and both were reached, the running in ${MONF[parseInt(r.slice(5, 7), 10) - 1]} and the walking in ${MONF[parseInt(w.slice(5, 7), 10) - 1]}.` : ' My goal for the year is 1,200 km of running and 1,200 km of walking.' })()} The orange line is everything on foot together, and it passed 2,000 km before the end of ${(() => { let c = 0; const h = marks[0].acts.find((a) => (c += kmOf(a)) >= 2000); return h ? MONF[parseInt(d10(h).slice(5, 7), 10) - 1] : 'the year' })()}.`],
        facts: [
          { l: `km on foot${SO}`, v: n0(marks[0].acts.reduce((t, a) => t + kmOf(a), 0)), hot: true },
          { l: 'km of running, trail runs included', v: n0(marks[1].acts.reduce((t, a) => t + kmOf(a), 0)) },
          { l: 'km of walking', v: n0(marks[2].acts.reduce((t, a) => t + kmOf(a), 0)) },
          { l: 'km on foot a day on average', v: k1(marks[0].acts.reduce((t, a) => t + kmOf(a), 0) / Math.max(1, Math.round((tOf(last) - tOf(`${Y}-01-01`)) / DAY) + 1)) },
        ],
        cap: 'Each line adds up its kilometres through the year. The dot is the day it passed 1,000 km.',
        node: <MarkLines series={marks} target={1000} year={Y} toISO={last} aria={`Kilometres adding up through ${Y}: 1,000 km on foot by ${dayLabel(marks[0].hit)}, of running by ${dayLabel(marks[1].hit)}, of walking by ${dayLabel(marks[2].hit)}.`} />,
      } : null,
      site.length >= 4 ? {
        id: 'site', k: 'The project', t: 'Building this site, and still going out.',
        p: ['While I built this site, the days went to the screen and the outings moved to the night. Most were 10 km runs on the treadmill late in the evening, often after nine and once after eleven. On two busy nights a short session of about half an hour kept the streak alive.', 'The weekend was the exception: on the Saturday I ran 15 km in the morning, and on the Sunday I walked and then ran again at night. I did not miss a day of the week.'],
        facts: [
          { l: 'outings on foot, 6 to 13 October', v: n0(site.length), hot: true },
          { l: 'km on foot', v: n0(sumKm(site)) },
          { l: 'outings that began after 9 pm', v: n0(inRange(all, `${Y}-10-06`, `${Y}-10-13`).filter((a) => Number(a.hour) >= 21).length) },
          { l: 'hours on the move', v: hmin(inRange(all, `${Y}-10-06`, `${Y}-10-13`).reduce((t, a) => t + minOf(a), 0)) },
        ],
        cap: 'Each bar is a day of the building week, taller for more kilometres. A day with only a short session shows as a thin line.',
        node: <YearMoments acts={all} fromISO={`${Y}-10-06`} toISO={`${Y}-10-13`} showList={false} events={[]} aria={`Every day from 6 to 13 October ${Y}, the week I built this site.`} />,
      } : null,
      fieldTrip({ Y, all, trip }),
    ]
  },
}

// The field trip of December 2026: twelve field teams visited by 4x4, with an
// outing on every day of the road. The words are mine; the numbers come from
// the trip tables and the roads drawn by scripts/build_trip_routes.py.
function fieldTrip({ Y, all, trip }) {
  if (Y !== 2026 || !trip || !trip.places.length || !trip.days.length) return null
  const { places, walks, routes } = trip
  const days = trip.days.filter((d) => d.planned !== '1')
  const at = Object.fromEntries(places.map((p) => [p.place, p]))
  const facs = places.filter((p) => p.kind === 'facility')
  const first = days[0].date, last = days[days.length - 1].date
  const lines = ((routes && routes.features) || []).filter((f) => !f.properties.planned)
  const kmDriven = lines.reduce((t, f) => t + (Number(f.properties.km) || 0), 0)
  const regions = new Set(days.flatMap((d) => (d.stops ? d.stops.split('>') : [d.night])).map((n) => at[n] && at[n].region).filter(Boolean))
  const tripActs = inRange(all, first, last).filter(isFoot)
  const walked = new Set(tripActs.map(d10))
  const everyDay = days.every((d) => walked.has(d.date))
  const xmas = inRange(all, `${Y}-12-25`, `${Y}-12-25`).filter(isFoot)
  const dd = (iso) => parseInt(iso.slice(8), 10)
  return {
    id: 'fieldtrip', k: 'On the road', t: everyDay ? 'Twelve teams, and a walk every day.' : 'Twelve teams on the road.',
    p: [
      `${everyDay ? 'I walked every day of the trip, even on the long roads. ' : ''}From ${dd(first)} to ${dd(last)} December I travelled ${kmDriven ? `${n0(kmDriven)} km ` : ''}by 4x4 to visit ${facs.length === 12 ? 'twelve' : n0(facs.length)} field teams doing a health facility assessment, 248 facilities in all. The teams moved around their regions, so in each region I checked the roster to find where they were, and went to them.`,
      `The hardest day was Mtama to Masasi, then back up the coast to Vikindu. I liked the new regions and the time I spent in each, regardless of the road distance and the workload.${xmas.length ? ` On Christmas I walked ${k1(sumKm(xmas))} km in Iringa, through the Gangilonga area and its beautiful trees.` : ''} Safari ni hatua, a journey is made of steps.`,
    ],
    facts: [
      kmDriven ? { l: 'km on the road, by 4x4', v: n0(kmDriven), hot: true } : null,
      { l: 'days away', v: n0(days.length), hot: !kmDriven },
      { l: 'regions on the way', v: n0(regions.size) },
      { l: 'teams visited', v: n0(facs.length) },
      { l: 'outings on foot', v: n0(tripActs.length) },
      { l: 'km on foot', v: k1(sumKm(tripActs)) },
    ].filter(Boolean),
    cap: everyDay ? 'Under every long day on the road there is still an orange bar.' : 'The black bars are the days on the road, the orange bars the walks.',
    wide: true,
    node: <TripMap places={places} days={trip.days} walks={walks} routes={routes} aria={`The field trip of December ${Y} on a map of Tanzania: the roads driven, the ${facs.length} teams visited and my outings on the way.`} />,
  }
}

// the last day in the log
function ctxLast(all) { return all.reduce((m, a) => (d10(a) > m ? d10(a) : m), '') }

// The runs I finished with squats (S), push-ups (P) or both (B), from my own
// titles: [day, kind, 'am' | 'pm' when the day had two runs]
const STRENGTH = [
  ['2023-04-16', 'S'], ['2023-04-20', 'B'], ['2023-04-21', 'P', 'am'], ['2023-04-21', 'S', 'pm'], ['2023-04-22', 'P'], ['2023-04-24', 'P', 'am'], ['2023-04-24', 'S', 'pm'],
  ['2023-04-25', 'S', 'am'], ['2023-04-25', 'P', 'pm'], ['2023-05-02', 'S'], ['2023-09-03', 'S'], ['2023-11-01', 'S'], ['2023-11-14', 'S'], ['2023-12-03', 'B'],
  ['2024-01-26', 'S'], ['2024-01-27', 'S'], ['2024-01-29', 'S'], ['2024-01-30', 'S'], ['2024-02-06', 'S'], ['2024-02-07', 'S'], ['2024-02-08', 'S'], ['2024-02-14', 'S'],
  ['2024-09-02', 'S'], ['2024-09-03', 'S'], ['2024-12-12', 'S'], ['2024-12-19', 'S'], ['2024-12-20', 'S'],
]

// each day of a stretch with its rain where I was, and what I did that day:
// 'out' a walk or run outside, 'in' indoors only, null no outing on foot
function rainDays(weather, all, fromISO, toISO) {
  const w = {}
  for (const r of weather || []) w[r.date] = r
  const out = []
  for (let d = fromISO; d <= toISO; d = addDays(d, 1)) {
    if (!w[d]) continue
    const xs = onDay(all, d).filter(isFoot)
    out.push({ iso: d, mm: Number(w[d].rain_mm) || 0, kind: xs.some((a) => !tread(a)) ? 'out' : xs.length ? 'in' : null })
  }
  return out
}

// ================================================================ every year
// Four sections built for every year from the data: the races, the shoes, the
// weather and the most cheered outing. The words for each year are below; a
// year with none (2027) still gets the numbers, in plain words.
const WORDN = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']
const hm = (min) => hmin(min)
const raceBy = (rs, iso) => rs.find((r) => r.date === iso)

const RACE_NOTE = {
  2021: (rs) => ({ k: 'Start lines', t: 'Two races, both 10 km.', p: [
    (() => { const a = raceBy(rs, '2021-11-07'); return a ? `My first race was the NBC Dodoma Marathon, 10 km with ${n0(a.prs)} PRs on the way.` : '' })(),
    'Before it, in October, I walked its 10 km route to learn it. Four weeks after Dodoma came my second race, the UDSM Marathon in Dar es Salaam.',
  ] }),
  2022: (rs) => ({ k: 'Start lines', t: 'Four races, and my first Selous.', p: [
    (() => { const a = raceBy(rs, '2022-08-20'); return a ? `The Selous Trail Marathon in Morogoro was the biggest climb of them, ${n0(a.elev)} m up, and with ${n0(a.kudos)} kudos it became my most cheered outing of the year.` : '' })(),
    'Before it came a virtual half marathon, indoors in May, then the NBC Marathon in Dodoma and the CRDB Marathon in Dar es Salaam, 10 km each, and I walked both.',
  ], cheered: true }),
  2023: () => ({ k: 'Start lines', t: 'Five races in nine weeks.', p: [
    'Racing took over the middle of the year. From the end of June to the end of August came the JKT Marathon and the NBC Marathon in Dodoma, 10 km each, the CRDB Marathon in Dar es Salaam, the Selous Trail Marathon in Morogoro, and a week after Selous the Dar Night Run.',
    'Between them I took a short evening walk at Magoroto Lake in Tanga region, my first outing there.',
  ] }),
  2024: (rs, ctx) => ({ k: 'Start lines', t: 'Three races, one of them in the rain.', p: [
    (() => { const a = raceBy(rs, '2024-02-25'), prev = (ctx.kili || []).find((k) => String(k.year) === '2023'); return a ? `The second Kilimanjaro Half went better than the first${prev && Number(prev.moving_min) > a.min ? `, ${n0(Number(prev.moving_min) - a.min)} minutes quicker` : ''}, with ${n0(a.prs)} PRs on the way.` : '' })(),
    (() => { const w = (ctx.weather || []).filter((r) => Number(r.outdoor_foot) > 0); const d = w.find((r) => r.date === '2024-05-05'); const top = w.reduce((b, r) => (Number(r.rain_mm) > Number(b.rain_mm) ? r : b), w[0] || {}); return `The Dar City Marathon in May fell on ${d && top && top.date === d.date ? 'the wettest day I have ever gone out in' : 'one of the wettest days I have gone out in'}, and I walked its 10 km all the same. In July I walked the NBC Dodoma Marathon, 10 km again.` })(),
  ] }),
  2025: (rs) => ({ k: 'Five races', t: 'Two halves in two months.', p: [
    (() => { const a = raceBy(rs, '2025-07-27'), b = raceBy(rs, '2025-09-28'); return a && b ? `The longer races came in the second half of the year. I ran the NBC Dodoma Half in July${a.indoor ? ' indoors' : ''}, and in September I walked the Saifee Hospital Half Marathon in Dar es Salaam.` : '' })(),
    (() => { const a = raceBy(rs, '2025-08-23'); return a ? `In between I went back to the Selous Trail for the third time, and climbed ${n0(a.elev)} m.` : '' })(),
  ] }),
  2026: (rs, ctx) => ({ k: 'Start lines', t: 'Six races, two of them virtual.', p: [
    (() => {
      const k = raceBy(rs, '2026-02-14'), h = raceBy(rs, '2026-03-22'), b = raceBy(rs, '2026-05-09'), hn = raceBy(rs, '2026-07-12'), a = raceBy(rs, '2026-08-29')
      return [
        k ? 'The year of racing began on the trails, with the Kalambo Falls festival race in Rukwa in February, 15 km and 2 km more as a cool-down.' : '',
        h ? `In March came the Kilimanjaro Half, my quickest of four, in ${hmin(h.min)}.` : '',
        `A virtual race lets me race wherever I am. In April I ran the Pope's Africa Marathon 10 km on my own route in Dar es Salaam${b ? ', and in May a half marathon, on my own route in Dodoma' : ''}.`,
        hn ? `In July I went back to Mount Hanang for its adventure race, ${k1(hn.km)} km and ${n0(hn.elev)} m up.` : '',
        a ? `The last race of the year${ctxLast(ctx.all) < '2026-12-31' ? ' so far' : ''} was the Dar Night Run, with ${n0(a.prs)} PRs, the day after my 2,000th activity on Strava.` : '',
      ].filter(Boolean).join(' ')
    })(),
  ] }),
}

function racesCh(ctx) {
  const { Y, acts } = ctx
  const rs = racesOf(Y, acts)
  if (!rs.length) return null
  const o = RACE_NOTE[Y] ? RACE_NOTE[Y](rs, ctx) : {}
  const km = rs.reduce((t, r) => t + r.km, 0)
  return {
    id: 'races', k: o.k || 'Start lines',
    t: o.t || `${WORDN[rs.length] || n0(rs.length)} ${rs.length === 1 ? 'race' : 'races'}.`,
    p: o.p || [`I took part in ${rs.map((r) => r.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`],
    facts: [{ l: 'km raced', v: n0(km), hot: true }, { l: 'm climbed on race days', v: n0(rs.reduce((t, r) => t + r.elev, 0)) }, { l: 'hours of racing', v: hmin(rs.reduce((t, r) => t + r.min, 0)) }, { l: 'kudos on race days', v: n0(rs.reduce((t, r) => t + r.kudos, 0)) }, { l: 'PRs on race days', v: n0(rs.reduce((t, r) => t + r.prs, 0)) }, { l: 'achievements on race days', v: n0(rs.reduce((t, r) => t + (Number(r.act.achievements) || 0), 0)) }],
    cap: `Each dot is a race, bigger for a longer one${rs.some((r) => r.virtual || r.indoor) ? '. The grey ones I ran away from the course' : ''}.`, wide: true,
    node: <RaceStrip races={rs} year={Y} aria={`The races of ${Y}: ${rs.map((r) => `${r.name}, ${dayLabel(r.date)}, ${k1(r.km)} km`).join('; ')}.`} />,
  }
}

const SHOE_NOTE = {
  2021: (p) => ({ t: `${n0(p[0].km)} km in ${n0(p[0].days)} days.`, p: [`One pair did most of the work. The ${p[0].model} carried me from September to the end of November, and then the ${p[1] ? p[1].model : 'next pair'} took over and carried me to May 2023.`] }),
  2023: () => ({ t: 'Three new pairs.', p: ['The Lunarglide 7 lasted until May, and the Lunarglide 5 took over. In November came my first shoes made for trails, the Zegama Trail and the Pegasus Trail.'] }),
  2024: (p) => { const z = p.find((x) => /Zegama/.test(x.model)), pt = p.find((x) => /Pegasus Trail/.test(x.model)); return { t: 'One pair for the whole year.', p: [z ? `The Zegama Trail carried me from the first days of January to the last day of December, over ${n0(z.n)} outings.` : '', pt ? 'The Pegasus Trail came along in January and February, and the Kilimanjaro Half was its last outing.' : ''] } },
  2025: (p) => ({ t: `${n0(p[0].km)} km in one pair.`, p: [`The ${p[0].model} did most of the work this year, over ${n0(p[0].n)} outings from February to October. Then the Everun XT 900 took over.`] }),
  2026: (p) => { const w = p.find((x) => /Winflo/.test(x.model)), c = p.find((x) => /Comfort/.test(x.model)); return { t: 'A pair for each job.', p: [`Since the middle of April each pair has had its own job: the Comfort Footbed for my runs${c ? `, ${n0(c.runs)} of them` : ''}, and the Juniper Trail for the trails.`, w ? 'Before them the Winflo 5 carried me for eight weeks, from February to the middle of April.' : ''] } },
}

function shoesCh(ctx) {
  const { Y, acts, all, gear } = ctx
  const byId = {}
  // first day each pair was ever used, across the whole log
  const first = {}
  for (const a of (all || acts).filter(isFoot)) { const id = String(a.gear_id || '').replace(/\.0$/, ''); if (id && (!first[id] || d10(a) < first[id])) first[id] = d10(a) }
  for (const g of gear || []) byId[String(g.gear_id).replace(/\.0$/, '')] = g
  const m = {}
  for (const a of acts.filter(isFoot)) {
    const id = String(a.gear_id || '').replace(/\.0$/, '')
    if (!id || !byId[id]) continue
    const o = (m[id] = m[id] || { id, model: byId[id].model, km: 0, n: 0, runs: 0, from: d10(a), to: d10(a) })
    o.km += kmOf(a); o.n += 1; if (a.sport_type === 'Run') o.runs += 1
    if (d10(a) < o.from) o.from = d10(a)
    if (d10(a) > o.to) o.to = d10(a)
  }
  const pairs = Object.values(m).sort((p, q) => (p.from < q.from ? -1 : 1))
  const tot = pairs.reduce((t, x) => t + x.km, 0)
  if (!pairs.length || tot < 300) return null
  pairs.forEach((x) => { x.days = Math.round((tOf(x.to) - tOf(x.from)) / DAY) })
  const byKm = pairs.slice().sort((p, q) => q.km - p.km)
  const o = SHOE_NOTE[Y] ? SHOE_NOTE[Y](Y === 2021 || Y === 2025 ? byKm : pairs) : {}
  const rows = byKm.slice(0, 5)
  const began = (x) => first[x.id] || x.from
  const newest = pairs.slice().sort((p, q) => (began(p) < began(q) ? -1 : 1))[pairs.length - 1], logged = acts.filter(isFoot).filter((a) => byId[String(a.gear_id || '').replace(/\.0$/, '')])
  const isNew = began(newest).startsWith(String(Y))
  const since = isNew ? `, in use since ${MONF[parseInt(began(newest).slice(5, 7), 10) - 1]}` : ''
  const more2 = !isNew ? `The ${byKm[0].model} went furthest this year.` : byKm[0] === newest ? `The ${byKm[0].model} went furthest this year and is also the newest pair${since}.` : `The ${byKm[0].model} went furthest this year, and the ${newest.model} is the newest pair${since}.`
  return {
    id: 'shoes', k: 'The shoes', t: o.t || `${WORDN[pairs.length] || n0(pairs.length)} ${pairs.length === 1 ? 'pair' : 'pairs'} of shoes.`,
    // the pair that worked hardest: the most kilometres a week over at least four weeks
    p: (() => {
      const hard = pairs.filter((x) => x.days >= 28).sort((p, q) => q.km / q.days - p.km / p.days)[0]
      const wk = hard && hard !== byKm[0] ? ` The ${hard.model} worked hardest, about ${n0((hard.km / (hard.days + 1)) * 7)} km a week over its ${WORDN[Math.round((hard.days + 1) / 7)] ? WORDN[Math.round((hard.days + 1) / 7)].toLowerCase() : n0(Math.round((hard.days + 1) / 7))} weeks${began(hard) < `${Y}-01-01` ? ' this year' : ''}.` : ''
      // when the note already tells the story of the main pair and the newest one, do not say it again
      const note = o.p ? o.p.filter(Boolean).join(' ') : ''
      const told = note.includes(`The ${byKm[0].model} `) && (!isNew || note.includes(newest.model))
      const tail = ((told ? '' : more2) + wk).trim()
      return o.p ? [note, tail].filter(Boolean) : [`The ${byKm[0].model} went furthest, ${n0(byKm[0].km)} km.`]
    })(),
    facts: [
      { l: 'km on foot in logged shoes', v: n0(tot), hot: true },
      { l: 'outings with a pair logged', v: n0(logged.length) },
      { l: 'km an outing on average', v: k1(tot / Math.max(1, logged.length)) },
      // the furthest pair's km, unless the title already gives it
      (o.t || '').includes(n0(byKm[0].km)) ? { l: pairs.length === 1 ? 'pair in use' : 'pairs in use', v: n0(pairs.length) } : { l: `km on the ${byKm[0].model}`, v: n0(byKm[0].km) },
    ],
    cap: 'Each bar is one pair, as long as its kilometres on foot this year, the furthest at the top.',
    more: more('/sports', 'Every pair, on Sports →'),
    node: <HBars rows={rows.map((x) => ({ key: x === byKm[0] ? 'ink' : 'quiet', label: x.model, value: x.km, display: `${n0(x.km)} km`, sub: `${dayLabel(x.from)} to ${dayLabel(x.to)}` }))} aria={`The shoes of ${Y}: ${rows.map((x) => `${x.model} ${n0(x.km)} km`).join(', ')}.`} />,
  }
}

const WEATHER_NOTE = {
  2021: 'The wettest day I went out was race day in Dar es Salaam.',
  2022: 'Both the hottest and the wettest days I went out came early in the year, in Dodoma, three weeks apart.',
  2023: 'Morogoro gave me both ends of the weather. The wettest day was the first of my two days on its trails in January, and the hottest came a month later.',
  2024: 'The hottest day I went out was in Malawi, in my first week there.',
  2025: 'My hottest and my wettest days out both came in Morogoro: the wettest on the weekend of Bondwa in the rain, the hottest at the end of November.',
}

function weatherCh(ctx) {
  const { Y, weather, all, acts } = ctx
  const w = (weather || []).filter((r) => r.date.startsWith(String(Y)) && Number(r.outdoor_foot) > 0)
  if (w.length < 20) return null
  const hot = w.reduce((b, r) => (Number(r.tmax_c) > Number(b.tmax_c) ? r : b), w[0])
  const wet = w.reduce((b, r) => (Number(r.rain_mm) > Number(b.rain_mm) ? r : b), w[0])
  const nWet = w.filter((r) => Number(r.rain_mm) >= 1).length
  // the running year changes every week, so its line is written from the data
  const running = all.length && Y === Number(d10(all[all.length - 1]).slice(0, 4))
  const outRuns = acts.filter((a) => a.sport_type === 'Run' && !tread(a))
  const longRun = outRuns.length ? outRuns.reduce((b, a) => (kmOf(a) > kmOf(b) ? a : b), outRuns[0]) : null
  const wm = {}
  w.forEach((r) => { const m = parseInt(r.date.slice(5, 7), 10); wm[m] = wm[m] || { n: 0, wet: 0 }; wm[m].n += 1; if (Number(r.rain_mm) >= 1) wm[m].wet += 1 })
  const wetMo = Object.keys(wm).map(Number).reduce((b, m) => (wm[m].wet > (wm[b] || { wet: -1 }).wet ? m : b), Number(Object.keys(wm)[0]))
  const hot30 = w.filter((r) => Number(r.tmax_c) >= 30).length
  // the weather archive runs a few days behind the log: say where it stops
  const wxLast = w.reduce((m, r) => (r.date > m ? r.date : m), '')
  const behind = running && wxLast < d10(all[all.length - 1])
  const upTo = behind ? `, to ${parseInt(wxLast.slice(8), 10)} ${MONF[parseInt(wxLast.slice(5, 7), 10) - 1]}` : ''
  const firstOf = behind && wetMo === parseInt(wxLast.slice(5, 7), 10) ? 'first ' : ''
  return {
    id: 'weather', k: 'The weather', t: `Rain on ${pc(nWet / w.length)}% of my days outside.`,
    p: [`${(!running && WEATHER_NOTE[Y]) || `The hottest day I went out came in ${MONF[parseInt(hot.date.slice(5, 7), 10) - 1]}, in ${hot.place}, and the wettest in ${MONF[parseInt(wet.date.slice(5, 7), 10) - 1]}, in ${wet.place}${longRun && d10(longRun) === wet.date ? ', the day of my long run' : ''}.`} ${MONF[wetMo - 1]} was the wettest month for my days outside, with rain on ${n0(wm[wetMo].wet)} of its ${firstOf}${n0(wm[wetMo].n)} days out, and rain did not keep me in.`, `${(() => { const byP = {}; w.forEach((r) => { byP[r.place] = byP[r.place] || { n: 0, wet: 0, t: 0 }; byP[r.place].n += 1; byP[r.place].t += Number(r.tmax_c); if (Number(r.rain_mm) >= 1) byP[r.place].wet += 1 }); const ps = Object.entries(byP).filter(([, v]) => v.n >= 15).sort((a, b) => b[1].n - a[1].n); if (ps.length < 2) return ''; const hotP = ps.slice().sort((a, b) => b[1].t / b[1].n - a[1].t / a[1].n)[0]; return hotP[0] === ps[0][0] ? `Most of my days outside were in ${ps[0][0]}, ${n0(ps[0][1].n)} of them, and it was also the hottest of my usual places, about ${n0(hotP[1].t / hotP[1].n)}°C at the middle of the day.` : `Most of my days outside were in ${ps[0][0]}, ${n0(ps[0][1].n)} of them, and ${hotP[0]} was the hottest of my usual places, about ${n0(hotP[1].t / hotP[1].n)}°C at the middle of the day.` })()}`],
    facts: [{ l: `days outside on foot${upTo}`, v: n0(w.length), hot: true }, { l: 'of them with 1 mm of rain or more', v: n0(nWet) }, { l: 'days outside at 30°C or more', v: n0(hot30) }, { l: '°C, the hottest day out', v: Number(hot.tmax_c).toFixed(1) }, { l: 'mm of rain, the wettest day out', v: n0(Number(wet.rain_mm)) }, { l: 'mm of rain on my days outside', v: n0(w.reduce((t, r) => t + Number(r.rain_mm || 0), 0)) }],
    more: more('/where', 'The rain, on Where →'),
    cap: 'Each bar is a month of days outside, the orange part the days with rain. The weather is from the Open-Meteo archive.',
    node: <KitBars items={Array.from({ length: 12 }, (_, m) => wm[m + 1] || { n: 0, wet: 0 }).map((x, m) => ({ label: MON[m], value: x.n, parts: [{ v: x.wet, tone: 'big' }, { v: x.n - x.wet, tone: 'quiet' }], display: m + 1 === wetMo ? `${n0(x.wet)} wet` : '' }))} ticks={[0, 10, 20, 30]} yCap="days outside" keys={[{ tone: 'big', label: 'with rain' }, { tone: 'quiet', label: 'dry' }]} aria={`Days outside on foot each month of ${Y}, and how many had rain.`} />,
  }
}

const listOf = (xs) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1')

function cheerCh(ctx) {
  const { Y, acts, all, s, kili } = ctx
  if (Y === 2021 || Y === 2023 || (RACE_NOTE[Y] && RACE_NOTE[Y]([], ctx).cheered)) return null
  const foot = acts.filter(isFoot)
  if (!foot.length) return null
  const kd = (a) => Number(a.kudos) || 0
  const top = foot.reduce((b, a) => (kd(a) > kd(b) ? a : b), foot[0])
  const halfDays = new Set((kili || []).map((k) => String(k.date).slice(0, 10)))
  // how many years in a row the Half has been the most cheered outing
  let run = 0
  for (let y = Y; ; y--) {
    const xs = all.filter((a) => Number(a.year) === y && isFoot(a))
    if (!xs.length) break
    const t = xs.reduce((b, a) => (kd(a) > kd(b) ? a : b), xs[0])
    if (halfDays.has(d10(t))) run += 1; else break
  }
  const years = [...new Set(all.map((a) => Number(a.year)))]
  const kudosOf = (y) => all.filter((a) => Number(a.year) === y).reduce((t, a) => t + kd(a), 0)
  const most = years.reduce((b, y) => (kudosOf(y) > kudosOf(b) ? y : b), years[0])
  let t, p
  if (s.kudos < 50) {
    t = Y === years[0] ? 'Almost nobody watching.' : 'Still few watching.'
    p = [`The whole year brought ${n0(s.kudos)} kudos. By ${most}, my most cheered year, the same habit brought ${n0(kudosOf(most))}.`]
    if (Y !== years[0]) p = [`The whole year brought ${n0(s.kudos)} kudos.`]
  } else if (run >= 2) {
    t = 'The most cheered, again.'
    p = [`Race day on Kilimanjaro brings the most cheers. For the ${ORDW[run] || `${run}th`} year in a row, the Kilimanjaro Half was my most cheered outing: friends run it too, and many people follow it online.`]
  } else {
    t = 'The most cheered outing.'
    p = [`My most cheered outing of the year came on ${dayLabel(d10(top))}, a ${({ Run: 'run', Walk: 'walk', TrailRun: 'trail run', Hike: 'hike' })[top.sport_type]} of ${k1(kmOf(top))} km.`]
  }
  // the rest of the year: kudos an outing, and how they moved between the halves of the year
  const per = (xs) => (xs.length ? xs.reduce((t, a) => t + kd(a), 0) / xs.length : 0)
  const h1 = per(foot.filter((a) => d10(a).slice(5, 7) <= '06')), h2 = per(foot.filter((a) => d10(a).slice(5, 7) > '06'))
  // the running year: busier in its second half, I gave fewer kudos myself
  const runningY = all.length && Y === Number(d10(all[all.length - 1]).slice(0, 4))
  if (s.kudos >= 50) p = [...p, `Kudos come from the friends who follow me on Strava, and I give them back on their outings almost every day.${h1 && h2 && Math.abs(h1 - h2) / Math.max(h1, h2) >= 0.15 ? ` The cheers were ${h1 > h2 ? 'warmer in the first half of the year than in the second' : 'warmer in the second half of the year than in the first'}.${h1 > h2 && runningY ? ' Part of that is my own doing: with less free time in the second half, I gave fewer kudos myself, and fewer came back.' : ''}` : ''}`]
  return {
    id: 'cheer', k: 'Kudos', t, p: [p.filter(Boolean).join(' ')], one: true,
    facts: s.kudos >= 50 ? [
      { l: 'kudos in the year', v: n0(s.kudos), hot: true },
      { l: 'kudos an outing on foot', v: n0(per(foot)) },
      { l: 'an outing, January to June', v: n0(h1) },
      { l: 'an outing, July to December', v: n0(h2) },
      { l: 'outings on foot with 50 kudos or more', v: n0(foot.filter((a) => kd(a) >= 50).length) },
      { l: 'outings on foot with a kudo', v: n0(foot.filter((a) => kd(a) > 0).length) },
    ] : undefined,
    cap: 'One dot is one outing on foot, higher for more kudos. The orange one is the most cheered.', wide: true,
    node: <KudosDots acts={acts} year={Y} aria={`Kudos on each outing on foot in ${Y}, the most on ${dayLabel(d10(top))}: ${n0(kd(top))}.`} />,
  }
}

// The PRs of a year by outing and by place: which days and which region broke
// the most records on Strava segments. Outings averaging over 12 km/h are left
// out of the list: on foot that speed means a ride saved as a run.
export function segmentsCh(ctx) {
  const { Y, acts, geo } = ctx
  const pr = (a) => Number(a.prs) || 0, ach = (a) => Number(a.achievements) || 0
  const ok = acts.filter((a) => !(Number(a.avg_speed_kmh) > 12))
  const prTot = ok.reduce((t, a) => t + pr(a), 0)
  if (prTot < 20) return null
  const byR = {}
  ok.forEach((a) => { const r = regionOf(geo, a); if (r && pr(a)) byR[r] = (byR[r] || 0) + pr(a) })
  const top = Object.entries(byR).sort((p, q) => q[1] - p[1])[0]
  const busiest = (regionsOf(geo, acts)[0] || {}).r
  const races = racesOf(Y, acts)
  const raceOn = (a) => races.find((r) => r.date === d10(a) && r.sport === a.sport_type)
  const best = ok.filter((a) => pr(a) > 0).sort((p, q) => pr(q) - pr(p) || ach(q) - ach(p)).slice(0, 5)
  const NAME = { Run: 'A run', Walk: 'A walk', TrailRun: 'A trail run', Hike: 'A hike' }
  // the names I gave the outings that are not races
  const CALLED = { '2026-04-02': 'The Artemis II run', '2026-04-19': 'The long run to Mbweni' }
  const raceDays = best.filter(raceOn).map((a) => raceOn(a).name.replace(/ Marathon$/, ''))
  const sp = (t) => ok.filter((a) => a.sport_type === t).reduce((x, a) => x + pr(a), 0)
  return {
    id: 'segments', k: 'Segments', t: top ? `${pc(top[1] / prTot)}% of my PRs came in ${top[0]}.` : 'The days that broke records.',
    p: [`A PR on Strava is my best time on a segment, a stretch of road or trail where everyone who passes is timed. An achievement also counts my second and third best times there, so one good outing can bring many of both.`, `${raceDays.length >= 2 ? ` Race days broke the most records, above all ${listOf(raceDays.slice(0, 2).map((n) => `the ${n}`))}.` : ''}${top ? ` By place, most came in ${top[0]}${busiest === top[0] ? ', where I also went out most' : ''}.` : ''}${(() => { const nx = Object.entries(byR).sort((p, q) => q[1] - p[1])[1]; return top && nx ? ` The next most came in ${nx[0]}, ${n0(nx[1])} of them.` : '' })()}`.trim()],
    facts: [
      { l: 'achievements on Strava segments', v: n0(ok.reduce((t, a) => t + ach(a), 0)), hot: true },
      { l: 'outings with an achievement', v: n0(ok.filter((a) => ach(a) > 0).length) },
      { l: 'PRs on runs', v: n0(sp('Run') + sp('TrailRun')) },
      { l: 'PRs on walks', v: n0(sp('Walk')) },
    ],
    cap: 'The five outings with the most PRs. The race days are in orange.',
    node: <HBars rows={best.map((a) => ({ key: raceOn(a) ? 'accent' : 'quiet', label: raceOn(a) ? raceOn(a).name.replace(/ Marathon$/, '') : CALLED[d10(a)] || NAME[a.sport_type] || 'An outing', value: pr(a), display: `${n0(pr(a))} PRs`, sub: `${dayLabel(d10(a))} · ${k1(kmOf(a))} km` }))} aria={`The outings of ${Y} with the most PRs: ${best.map((a) => `${dayLabel(d10(a))}, ${pr(a)} PRs`).join('; ')}.`} />,
  }
}
