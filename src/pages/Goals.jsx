import { useEffect, useMemo } from 'react'
import { buildCountdown } from '../lib/countdown.js'
import { buildLoad, loadOn } from '../lib/load.js'
import { numOf } from '../lib/chapters.js'
import Eyebrow from '../components/Eyebrow.jsx'
import { useLocation } from 'react-router-dom'
import DetailFrame from '../components/DetailFrame.jsx'
import StorySection from '../components/StorySection.jsx'
import OddsRow from '../components/OddsRow.jsx'
import { NumberDeck, ArtRing } from '../components/YearDeck.jsx'
import BookStory, { BookLesson, BookRead } from '../components/BookStory.jsx'
import { Reveal, useInView, useCountUp } from '../components/Reveal.jsx'
import GoalRace from '../charts/GoalRace.jsx'
import GhostRace from '../charts/GhostRace.jsx'
import GoalRings from '../charts/GoalRings.jsx'
import ColBars from '../charts/ColBars.jsx'
import { CloseDots, SimHist, MonthBeads } from '../charts/GoalCharts.jsx'
import { KiliSplit, KiliKm, RaceCountdown } from '../charts/KiliHalf.jsx'
import RasKilomoni from '../charts/RasKilomoni.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging, useSectionJump } from '../lib/sections.js'
import { buildGoalsReport, TARGETS } from '../lib/goalsReport.js'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
// a share of a target as a whole percent, never 100 before the target is met
const pctOf = (sh) => (sh >= 1 ? Math.round(sh * 100) : Math.min(99, Math.round(sh * 100)))
const k1 = (v) => (v || 0).toFixed(1)
const fmtDay = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtShort = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MON[parseInt(iso.slice(5, 7), 10) - 1]}` : '')
const fmtMon = (iso) => (iso ? `${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtMonth = (iso) => (iso ? `${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtDayL = (iso) => `${parseInt(iso.slice(8, 10), 10)} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}`
const doy = (y, i) => new Date(Date.UTC(y, 0, 1) + i * 86400000).toISOString().slice(0, 10)
const clock = (min) => { const t = Math.round(min * 60); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` }
const hmin = (min) => { const t = Math.round(min); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const word = (n) => WORD[n] || String(n)
const TIMES = ['never', 'once', 'twice']
const times = (n) => TIMES[n] || `${word(n)} times`
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)
const RING = { walk: 'var(--g-walk)', run: 'var(--g-run)', elev: 'var(--g-elev)' }
const unitOf = (t, v) => `${n0(v)} ${t.unit}`

// one card of the goal book; `text` replaces the counted number (a race time)
function GoalCard({ id, kicker, value = 0, text, unit, label, sub, decimals = 0, tone }) {
  const [ref, inView] = useInView()
  const v = useCountUp(value, inView, { decimals, dur: 1100 })
  return (
    <li ref={ref} id={id} className={`yrec${inView ? ' is-in' : ''}${tone ? ` yrec--${tone}` : ''}`}>
      <p className="yrec__k">{kicker}</p>
      <p className="yrec__v">
        {text || Number(v).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        {unit ? <span className="yrec__u">{unit}</span> : null}
      </p>
      <p className="yrec__l">{label}</p>
      {sub ? <p className="yrec__s">{sub}</p> : null}
    </li>
  )
}

// every year's three rings side by side
function RingYears({ years, cur }) {
  return (
    <div className="gyears">
      <ul className="gyears__grid">
        {years.map((y) => (
          <li key={y.year} className={`gyears__y${y === cur && y.partial ? ' is-now' : ''}`}>
            <GoalRings
              size={170} track={12} gap={4} centre={false}
              pace={y.partial ? y.upTo / y.ndays : null}
              metrics={TARGETS.map((t) => ({ key: t.key, label: `${y.year} ${t.label.toLowerCase()}`, value: y[t.key].total, target: t.target, color: RING[t.key] }))}
            />
            <p className="gyears__l"><b>{y.year}</b> {TARGETS.filter((t) => y[t.key].closed != null).length} of 3 closed{y.partial ? ' so far' : ''}</p>
          </li>
        ))}
      </ul>
      <ul className="chron__key gyears__key" aria-hidden="true">
        {TARGETS.map((t, i) => <li key={t.key}><i className={`msw msw--${t.ring}`} />{['outer', 'middle', 'inner'][i]} ring, {t.label.toLowerCase()} {unitOf(t, t.target)}</li>)}
      </ul>
    </div>
  )
}

export default function Goals() {
  const activities = useTable('activities')
  const kili = useTable('kili_half')
  const profile = useTable('kili_half_profile')
  const rasKilomoni = useTable('ras_kilomoni')
  const kParts = useTable('kili_half_parts')
  const kKms = useTable('kili_half_km')
  const kCourse = useTable('kili_half_course')
  useSectionJump()
  const { prev, next } = useSectionPaging('/goals')
  const G = useMemo(() => (activities.length ? buildGoalsReport(activities, kili, profile, rasKilomoni, kParts, kKms, kCourse) : null), [activities, kili, profile, rasKilomoni, kParts, kKms, kCourse])

  // deep links from the home page (/goals#kili-half and the rest) land once the
  // data has drawn the section
  const location = useLocation()
  useEffect(() => {
    const id = location.hash ? location.hash.slice(1) : ''
    if (!id || !G) return
    let tries = 0
    let timer
    const go = () => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else if (tries++ < 25) timer = setTimeout(go, 100)
    }
    timer = setTimeout(go, 120)
    return () => clearTimeout(timer)
  }, [location.hash, G])

  const frame = { crumbs: [{ label: 'Home', to: '/' }, { label: 'Goals' }], number: numOf('/goals'), title: 'Goals', subtitle: 'What I aim for each year', prev, next }
  if (!G) return <DetailFrame {...frame} />

  let secN = 0
  const num = () => ++secN
  const cur = G.cur
  const so = cur.partial ? ' so far' : ''
  const habit = G.byYear.filter((y) => y.year >= 2021)
  const [W, R, E] = TARGETS
  const closedYears = (k) => habit.filter((y) => y[k].closed != null)
  const bestOf = (k) => G.byYear.reduce((b, y) => (y[k].total > b[k].total ? y : b), G.byYear[0])
  const bothBefore = habit.filter((y) => y !== cur && y.walk.closed != null && y.run.closed != null).length
  const curClosed = TARGETS.filter((t) => cur[t.key].closed != null)
  const curOpen = TARGETS.filter((t) => cur[t.key].closed == null)

  // ---- the hero headline ----
  const firstBoth = cur.walk.closed != null && cur.run.closed != null && !bothBefore
  const heroTitle = firstBoth ? `Both ${n0(W.target)} km rings closed.` : `${cap(word(curClosed.length))} of three rings closed${so}.`

  // ---- the maths ----
  const S = G.sims.elev
  const toGo = E.target - cur.elev.total
  const m0 = Math.max(0, Number(G.lastISO.slice(5, 7)) - 3)
  const d0 = Math.round((Date.UTC(cur.year, m0, 1) - Date.UTC(cur.year, 0, 1)) / 86400000)
  const recent = cur.elev.daily.slice(d0)
  const recentRate = recent.reduce((s, v) => s + v, 0) / Math.max(1, recent.length)
  const recentFinish = cur.elev.total + recentRate * G.daysLeft
  const curMonths = MON.map((mm, i) => {
    const a = Math.round((Date.UTC(cur.year, i, 1) - Date.UTC(cur.year, 0, 1)) / 86400000)
    const b = Math.round((Date.UTC(cur.year, i + 1, 1) - Date.UTC(cur.year, 0, 1)) / 86400000)
    return { i, label: MONTH[i], short: mm, v: cur.elev.daily.slice(a, b).reduce((s, x) => s + x, 0), partial: b > cur.upTo, started: a < cur.upTo }
  }).filter((m) => m.started)
  const needMonth = S ? S.needPerDay * 30.44 : 0

  // ---- the Kilimanjaro Half ----
  const race = G.race
  const first = race[0], last = race[race.length - 1], quick = G.quickest
  const faster = race.length > 1 && race.every((r, i) => !i || r.moving < race[i - 1].moving)
  // the race taken apart: the way up, the way down, every kilometre (charts/KiliHalf.jsx)
  const split = race.length > 1 && race.every((r) => r.up > 0 && r.down > 0)
  const upGain = split ? first.up - last.up : 0
  const downGain = split ? first.down - last.down : 0
  const downEachYear = split && race.every((r, i) => !i || r.down < race[i - 1].down)

  // ---- the countdown before the last edition: k days out, k km in one outing (never under 5) ----
  const countdown = last && last.date ? buildCountdown(activities, String(last.date).slice(0, 10)) : null
  // form on the morning of each edition, from time on the move (lib/load.js)
  const raceForm = (() => {
    if (!race.length || !activities.length) return []
    const first = race.reduce((m, r) => (String(r.date) < m ? String(r.date) : m), String(race[0].date)).slice(0, 10)
    const L = buildLoad(activities, `${Number(first.slice(0, 4)) - 1}-11-01`)
    return race.map((r) => { const m = loadOn(L, String(r.date).slice(0, 10)); return m ? { year: String(r.year), form: m.ctl - m.atl, ref: r } : null }).filter(Boolean)
  })()
  const freshest = raceForm.length ? raceForm.reduce((b, r) => (r.form > b.form ? r : b), raceForm[0]) : null
  const tiredest = raceForm.length ? raceForm.reduce((b, r) => (r.form < b.form ? r : b), raceForm[0]) : null

  // ---- Ras Kilomoni ----
  const rk = G.rk
  const rkWalks = rk.filter((r) => r.sport === 'Walk').length
  const rkKm = rk.reduce((s, r) => s + r.km, 0)
  const rkDays = rk.length ? Math.round((Date.parse(rk[rk.length - 1].date) - Date.parse(rk[0].date)) / 86400000) + 1 : 0
  const rkMonths = []
  for (const r of rk) { const k = r.date.slice(0, 7); let g = rkMonths.find((x) => x.k === k); if (!g) { g = { k, n: 0, km: 0 }; rkMonths.push(g) } g.n++; g.km += r.km }
  const rkTop = rkMonths.reduce((b, x) => (x.n > b.n ? x : b), rkMonths[0] || { n: 0 })
  const rkLast = rk[rk.length - 1]
  const rkOuting = rkLast ? G.outingNo(rkLast.date) : 0

  // ---- the months ----
  const empty = G.months.filter((m) => m.n === 0)
  const lastEmpty = empty[empty.length - 1]
  const centByYear = G.years.map((y) => ({ year: y, n: G.century.filter((m) => m.year === y).length, of: G.months.filter((m) => m.year === y).length }))
  const centCur = centByYear[centByYear.length - 1]
  const centTop = Math.max(...centByYear.map((c) => c.n))
  const centPrev = Math.max(...centByYear.filter((c) => c !== centCur).map((c) => c.n))

  // ---- My Book: facts for the longer stories ----
  const sumTo = (arr, n) => (arr || []).slice(0, n).reduce((s, v) => s + v, 0)
  const elevAtNow = (y) => sumTo(y.elev.daily, cur.upTo)
  const elevBest = habit.filter((y) => y !== cur).reduce((b, y) => (y.elev.total > b.elev.total ? y : b), habit[0])
  const aheadOf = habit.filter((y) => y !== cur && elevAtNow(y) < cur.elev.total).length
  const fullMonths = curMonths.filter((m) => !m.partial)
  const goodRun = (() => { let i = 0; while (i < fullMonths.length && fullMonths[i].v >= 1400) i++; return i })()
  const lateMonths = fullMonths.slice(goodRun).concat(curMonths.filter((m) => m.partial))
  const lateSum = lateMonths.reduce((s, m) => s + m.v, 0)
  const bigMonths = fullMonths.filter((m) => m.v >= 3000)
  const rkAvg = (sp) => { const xs = rk.filter((r) => (sp === 'Walk' ? r.sport === 'Walk' : r.sport !== 'Walk')); return xs.length ? xs.reduce((s, r) => s + r.km, 0) / xs.length : 0 }
  const allCentury = centCur.n === centCur.of && centCur.of > 0
  const walkYearsLow = habit.filter((y) => y !== cur && y.walk.closed == null).length

  return (
    <DetailFrame
      {...frame}
    >
      <div className="yis-report">
        {/* ===== the race against the calendar ===== */}
        <section className="sgrid yis-top" aria-labelledby="gl-title">
          <div className="sgrid__head">
            <Eyebrow>Three targets, every year since {habit[0].year}</Eyebrow>
            <h2 id="gl-title" className="section-head__title">{heroTitle}</h2>
          </div>
          <Reveal as="p" className="sgrid__statement">
            Each year I aim for the same three targets: {unitOf(W, W.target)} walking, {unitOf(R, R.target)} running and{' '}
            {unitOf(E, E.target)} of climbing on foot. That is about {n0(W.target / 12)} km a month of each, and {n0(E.target / 12)} m of
            climbing a month, which sends me to the mountains, the trails and the hikes every month to keep fit.{' '}
            {closedYears('elev').length ? `Climbing I have reached ${times(closedYears('elev').length)}.` : 'Climbing is the one I have never reached. Most of my outings are on flat ground and the hills are far, so it is the hardest of the three for me.'}
            {closedYears('walk').length && closedYears('run').length && doy(closedYears('walk')[0].year, closedYears('walk')[0].walk.closed).slice(5) === doy(closedYears('run')[0].year, closedYears('run')[0].run.closed).slice(5)
              ? ` My first running ring closed on ${fmtDayL(doy(closedYears('run')[0].year, closedYears('run')[0].run.closed))}, and ${word(closedYears('walk')[0].year - closedYears('run')[0].year)} years later, to the day, my first walking ring closed.`
              : ''}
          </Reveal>
          <NumberDeck label={`${cur.year}${so}, against the targets`} plain={(
            <OddsRow
              title={`${cur.year}${so}`}
              items={[
                { num: cur.walk.total, unit: ' km', label: `walked, ${pctOf(cur.walk.share)}% of the target`, tone: cur.walk.closed != null ? 'move' : 'rest' },
                { num: cur.run.total, unit: ' km', label: `run, ${pctOf(cur.run.share)}% of the target`, tone: cur.run.closed != null ? 'move' : 'rest' },
                { num: cur.elev.total, unit: ' m', label: `climbed on foot, ${pctOf(cur.elev.share)}% of the target`, tone: cur.elev.closed != null ? 'move' : 'rest' },
                G.daysLeft > 0 ? { book: true, num: G.daysLeft, unit: ' days', label: `left in ${cur.year}`, tone: 'rest' } : { book: true, num: TARGETS.filter((t) => cur[t.key].closed != null).length, unit: ' of 3', label: `rings closed in ${cur.year}`, tone: 'move' },
              ]}
            />
          )} cards={[
            { tone: 'accent', k: `${cur.year}${so}`, value: n0(cur.walk.total), unit: ' km', label: 'walked', note: `${pctOf(cur.walk.share)}% of the target`, art: <ArtRing share={cur.walk.share} /> },
            { tone: 'ink', k: `${cur.year}${so}`, value: n0(cur.run.total), unit: ' km', label: 'run', note: `${pctOf(cur.run.share)}% of the target`, art: <ArtRing share={cur.run.share} /> },
            { tone: 'paper', k: `${cur.year}${so}`, value: n0(cur.elev.total), unit: ' m', label: 'climbed on foot', note: `${pctOf(cur.elev.share)}% of the target`, art: <ArtRing share={cur.elev.share} /> },
            G.daysLeft > 0 ? { tone: 'accent', k: `${cur.year}${so}`, value: n0(G.daysLeft), unit: ' days', label: `left in ${cur.year}`, art: <ArtRing share={1 - G.daysLeft / 365} /> } : { tone: 'accent', k: `${cur.year}`, value: String(TARGETS.filter((t) => cur[t.key].closed != null).length), unit: ' of 3', label: 'rings closed', art: <ArtRing share={TARGETS.filter((t) => cur[t.key].closed != null).length / 3} /> },
          ]} />
          <GoalRace
            byYear={G.byYear} targets={TARGETS} fromYear={habit[0].year}
            aria={`Running totals through each year against the three targets. ${TARGETS.map((t) => `${t.label}: ${habit.map((y) => `${y.year} ${unitOf(t, y[t.key].total)}`).join(', ')}`).join('. ')}.`}
          />
          <ul className="chron__key" aria-hidden="true">
            <li><i className="grace__ksw is-now" />{cur.year}{cur.partial ? `${so}, the dot is today` : ''}</li>
            <li><i className="grace__ksw" />earlier years</li>
            <li><i className="grace__kgoal" />the target</li>
            <li><i className="grace__khit" />the day it was crossed</li>
          </ul>
          <BookLesson of={<GoalRace />} />
          <BookStory>{[
            'Each small panel is one target. The year runs from left to right and the line climbs as the total grows. Every earlier year is a grey line, this year is orange, and the dashed level is the target. Where a line crosses the dashed level, the ring for that year closed.',
            `${cur.partial ? `The climbing panel is the one still open this year. At this point of the year, ${cur.year} is ahead of` : `The climbing panel is the one that did not close. By the end of the year, ${cur.year} was ahead of`} ${word(aheadOf)} of the ${word(habit.length - 1)} earlier years${elevAtNow(elevBest) > cur.elev.total ? `, and only ${elevBest.year}, my best climbing year, had climbed more by this date` : ''}.`,
          ]}</BookStory>
        </section>

        {/* ===== 1. the rings, year by year ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="gl-rings"
          eyebrow={`${num()} · Every year against the targets`}
          title={`Running closed ${times(closedYears('run').length)}.`}
          statement={<>
            The rings follow my story. Running was strongest at the start: in {bestOf('run').year} I ran more than twice the
            target. As walking took over, running fell short in{' '}
            {list(habit.filter((y) => y.run.closed == null).map((y) => y.year))}, while my walking stayed under{' '}
            {n0(Math.ceil(Math.max(...habit.filter((y) => y !== cur).map((y) => y.walk.total)) / 100) * 100)} km a year until{' '}
            {cur.year}. The climbing came closest in {bestOf('elev').year}, at {pctOf(bestOf('elev').elev.share)}%.
          </>}
          odds={{
            title: `Rings closed, ${habit[0].year} to ${cur.year}`,
            items: [
              { num: closedYears('run').length, unit: '', label: `running, best ${unitOf(R, bestOf('run').run.total)} in ${bestOf('run').year}`, tone: 'move' },
              { num: closedYears('walk').length, unit: '', label: `walking, best ${unitOf(W, bestOf('walk').walk.total)} in ${bestOf('walk').year}`, tone: 'move' },
              { num: closedYears('elev').length, unit: '', label: `climbing, best ${unitOf(E, bestOf('elev').elev.total)} in ${bestOf('elev').year}`, tone: 'rest' },
              { book: true, num: habit.filter((y) => y.walk.closed != null && y.run.closed != null).length, unit: '', label: `years with both ${n0(W.target)} km rings closed`, tone: 'move' },
            ],
          }}
          left={{
            title: 'Each year as three rings',
            node: <RingYears years={habit} cur={cur} />, lesson: ['rings'],
          }}
          right={{
            title: 'The day each ring closed',
            node: (
              <CloseDots H={360}
                rows={habit.map((y) => ({ year: y.year, ndays: y.ndays, upTo: y.upTo, marks: TARGETS.map((t) => ({ key: t.key, label: t.label, ring: t.ring, day: y[t.key].closed, share: y[t.key].share })) }))}
                aria={`The day each target was crossed: ${habit.map((y) => `${y.year}: ${TARGETS.map((t) => (y[t.key].closed != null ? `${t.label.toLowerCase()} on ${fmtShort(doy(y.year, y[t.key].closed))}` : `${t.label.toLowerCase()} ${pctOf(y[t.key].share)}%`)).join(', ')}`).join('; ')}.`}
              />
            ),
          }}
          read={[
              `Each year is drawn as three rings: walking on the outside, running in the middle and climbing inside. A ring fills as the year\u2019s total grows toward its target, and a closed ring is a full circle.${cur.partial ? ' For the year in progress, a small notch shows how far through the year we are.' : ''}`,
              'One row for each year, with the calendar running across. A coloured ring sits on the day a target was crossed. Targets that were not met that year are listed at the end of the row with the share I reached.',
            ]}
          story={[
              `Walking is my hardest ${n0(W.target)} km, even though I walk more often than I run. For ${word(walkYearsLow)} years the walking ring stayed open, because my walks were short and the kilometres did not add up.${closedYears('walk').length ? ' It closed only when the walks got longer.' : ` In ${cur.year} the walks got longer, and the ring came within ${n0(W.target - cur.walk.total)} km${cur.partial ? ' with weeks to go' : ''}.`}`,
              `Running closed in ${list(closedYears('run').filter((y) => y !== cur).map((y) => y.year))}, and then it stayed open for ${word(habit.filter((y) => y !== cur && y.run.closed == null).length)} years. When more of my running moved outside, the running ring came back${cur.run.closed != null ? ` and closed again in ${cur.year}` : ''}.`,
            ]}
          source="Activity Log · yearly totals on foot against the three fixed targets"
        />

        {/* ===== 2. the maths of the open ring ===== */}
        {S && (
          <>
            <hr className="rule rule--faint" />
            <StorySection
              id="gl-odds"
              eyebrow={`${num()} · The open ring`}
              title='Close, but not yet.'
              statement={<>
                {cur.walk.closed == null && cur.partial && W.target - cur.walk.total < 150 ? `Walking needs only ${n0(W.target - cur.walk.total)} km more, so the climb is the ring in doubt. ` : ''}If I keep
                to my average, I will finish {(() => { const proj = cur.elev.total + S.perDay * G.daysLeft, gap = Math.abs(proj - E.target) / E.target; return proj >= E.target ? (gap < 0.05 ? 'just over' : 'over') : (gap < 0.05 ? 'just short' : 'short of it') })()}. I played out the
                rest of the year many times, using my own days of {cur.year} picked at random, to see how often it gets there.
                Since 1 {MONTH[m0]} I have climbed only {n0(recentRate)} m a day. Lately I have chosen walking, for the enjoyment and
                to build perseverance, and the climbing has slowed with it.
              </>}
              odds={{
                title: `The climb, ${cur.year}`,
                items: [
                  { book: true, num: toGo, unit: ' m', label: `still to climb in ${n0(G.daysLeft)} days`, tone: 'rest' },
                  { num: S.needPerDay, unit: ' m', label: 'a day needed from here', tone: 'rest' },
                  { num: S.perDay, unit: ' m', label: `a day so far in ${cur.year}`, tone: 'move' },
                  { book: true, value: S.hit, label: `of ${n0(S.finals.length)} replays close the ring`, tone: 'move' },
                ],
              }}
              left={{
                title: `Where ${n0(S.finals.length)} replays of the year finish`,
                node: (
                  <SimHist
                    finals={S.finals} target={E.target} unit="m"
                    aria={`Simulated finishes for the ${cur.year} climb: 10% end below ${n0(S.p10)} m, half below ${n0(S.p50)} m and 90% below ${n0(S.p90)} m. ${Math.round(S.hit * 100)}% clear ${n0(E.target)} m.`}
                  />
                ),
              }}
              right={{
                title: `Metres climbed each month of ${cur.year}`,
                node: (
                  <ColBars
                    items={curMonths.map((m) => ({ label: m.short, short: m.short.slice(0, 1), value: m.v, display: m.v >= 1000 ? `${(m.v / 1000).toFixed(1)}k` : n0(m.v), tone: m.partial ? 'quiet' : G.daysLeft >= 31 && m.v >= needMonth ? 'big' : 'mid' }))}
                    max={Math.max(G.daysLeft >= 31 ? needMonth : 0, ...curMonths.map((m) => m.v)) * 1.15}
                    ticks={[0, 1000, 2000, 3000, 4000]} tickFmt={(v) => (v ? `${v / 1000}k` : '0')}
                    refLine={G.daysLeft >= 31 ? { value: needMonth, label: `needed a month from here, ${n0(needMonth)} m`, short: `needed, ${n0(needMonth)} m` } : null}
                    yCap="metres climbed &uarr;"
                    aria={`Metres climbed on foot each month of ${cur.year}: ${curMonths.map((m) => `${m.label} ${n0(m.v)} m`).join(', ')}. ${G.daysLeft >= 31 ? ` About ${n0(needMonth)} m a month is needed from here.` : ''}`}
                  />
                ),
              }}
              read={[
              `I played out the rest of the year ${n0(S.finals.length)} times, each time picking days at random from my own days of ${cur.year}, and noted where the climb would finish. Each bar counts the finishes in that band. The dashed line is the target, and the orange bars are the finishes that reach it.`,
              G.daysLeft >= 31 ? 'The metres I climbed in each month of this year. The dashed line is what I need each month from here to reach the target, and the grey bar is the month still running.' : 'The metres I climbed in each month of this year. The grey bar is the month still running.',
            ]}
              story={[
              `The months show why the ring is still open. ${bigMonths.length ? `${bigMonths.map((m) => m.label).join(', ').replace(/, ([^,]*)$/, ' and $1')} each gave more than 3,000 m.` : ''} Then ${lateMonths.map((m) => m.label).join(', ').replace(/, ([^,]*)$/, ' and $1')} gave ${n0(lateSum)} m together.`,
              G.daysLeft >= 14 ? 'To close it, I need the climbing of my good months back in the weeks that are left. That means more trips to the hills, and the next weeks will decide it.' : `With only ${word(G.daysLeft)} ${G.daysLeft === 1 ? 'day' : 'days'} left, this ring stays open in ${cur.year}.`,
            ]}
              source={`Activity Log · climb on foot each day of ${cur.year}, resampled ${n0(S.finals.length)} times with a fixed seed`}
            />
          </>
        )}

        {/* ===== 3. the Kilimanjaro Half ===== */}
        {race.length > 1 && (
          <>
            <hr className="rule rule--faint" />
            <StorySection
              id="kili-half"
              eyebrow={`${num()} · The Kilimanjaro Half, ${word(race.length)} times`}
              title={faster ? 'A little faster each time.' : 'The Kilimanjaro Half.'}
              statement={split && downGain > upGain ? <>
                This is the race in Moshi, my hometown, and I go back every year.{countdown ? <> In {last.year} it moved from February to {parseInt(countdown.raceISO.slice(8, 10), 10)} {MONTH[parseInt(countdown.raceISO.slice(5, 7), 10) - 1]},
                to make room for the fasting before Eid, and I turned the three weeks before it into a countdown: {countdown.days[0].target} km
                on the first day, one less each day after, and never under 5 km in the last days. A walking challenge with three friends in Addis
                Ababa, while I walked at home, added more on top, and the first week became my biggest week ever.</> : null} Most of what I gained came on the way back down.
                Going up to the turnaround I kept much the same speed after my
                first year. Coming down I got quicker {downEachYear ? 'every year' : 'over the years'}{last.runKm > 4 ? <>, and in {last.year} I ran two long stretches of the descent</> : null}.
              </> : <>The same road, {word(race.length)} times, a little quicker each time.</>}
              odds={{
                title: `${cap(word(race.length))} editions of one race`,
                items: [
                  { num: first.moving - last.moving, unit: ' min', dec: 1, label: `quicker in ${last.year} than in ${first.year}, over the same road`, tone: 'move' },
                  ...(split ? [{ num: downGain, unit: ' min', dec: 1, label: 'of it gained on the way down', tone: 'move' }, { book: true, num: upGain, unit: ' min', dec: 1, label: 'gained on the way up', tone: 'rest' }] : []),
                  ...(last.runKm != null ? [{ book: true, num: last.runKm, unit: ' km', dec: 1, label: `run in ${last.year}, the rest walked`, tone: 'move' }] : []),

                ],
              }}
              left={{
                title: `All ${word(race.length)} editions, raced at once`,
                node: (
                  <GhostRace
                    race={race} courseKm={G.courseKm}
                    aria={`The ${race.length} editions of the Kilimanjaro Half replayed together along the course profile. Time on the course: ${race.map((r) => `${r.year} ${hmin(r.moving)}`).join(', ')}. When ${quick.year} finished, ${race.filter((r) => r !== quick).map((r) => `${r.year} was ${k1(G.courseKm - r.atQuickest)} km behind`).join(', ')}.`}
                  />
                ),
              }}
              right={{
                title: 'The two halves, each edition',
                node: (
                  <KiliSplit
                    race={race}
                    aria={`Time up to the turnaround and time back down at each edition: ${race.map((r) => `${r.year} ${hmin(r.up)} up and ${hmin(r.down)} down`).join(', ')}.`}
                  />
                ),
              }}
              read={[
              'The course is drawn as its height profile, climbing to the turnaround and coming back down. Each edition is a runner on its own line, moving at the pace I really went. When the quickest edition reached the finish, the others are marked where they were on the course. The times are clock time over the same 21.1 km of road, so they can differ by a minute or two from the moving time Strava shows.',
              'The way up and the way down, one panel each, and both panels cover the same number of minutes. One dot for each edition, the oldest at the top. The line joins them in order, so each half can be followed from year to year.',
            ]}
              story={split ? [
              'The climb is where I hold steady. The descent is where I find time.',
              last.runKm > 4 ? `The kilometres I ran in ${last.year} are the ones where I gained the most. Walking, I can only go so fast downhill. Running, the same road gave me about two minutes a kilometre.` : '',
              <><span lang="sw">Haba na haba hujaza kibaba</span>, little by little fills the measure. A few minutes each year added up to {n0(first.moving - last.moving)}.</>,
            ] : []}
              source="Kilimanjaro Half table · clock time over the same 21.1 km of road each year, from the Strava streams of each edition; running from step cadence, 2024 to 2026"
            >
              {split && race.every((r) => r.kms && r.kms.length) ? (
                <>
                  <figure className="sgrid__fig kh-fig">
                    <figcaption className="sgrid__figtitle">Every kilometre, {word(race.length)} times</figcaption>
                    <div className="sgrid__chart">
                      <KiliKm
                        race={race} line={G.courseLine} turnKm={last.turnKm}
                        aria={`Minutes for each kilometre of the course at each edition, under the course profile. ${race.map((r) => `${r.year}: ${hmin(r.moving)} in all`).join('; ')}. In ${last.year} I ran ${k1(last.runKm)} km, mostly on the way down, and those are the kilometres where ${last.year} gained most on ${first.year}.`}
                      />
                    </div>
                  </figure>
                  <BookRead items={[[`Every kilometre, ${word(race.length)} times`, `One row for each edition and one cell for each kilometre, set under the piece of road it covers. The darker the cell, the quicker I was. The orange line at the foot of a cell is the part of that kilometre I ran. The bars at the bottom are the minutes ${last.year} gained on ${first.year} on each kilometre, orange where I ran in ${last.year}.`, <KiliKm />]]} />
                </>
              ) : null}
              {countdown ? (
                <>
                  <figure className="sgrid__fig kh-fig kcd-fig">
                    <figcaption className="sgrid__figtitle">The countdown to race day, {last.year}</figcaption>
                    <div className="sgrid__chart">
                      <RaceCountdown
                        days={countdown.days} race={{ km: countdown.raceKm }}
                        aria={`The 21 days before the ${last.year} Kilimanjaro Half. On the day k days out I set out to cover k km in one outing, never under 5 km. I met it on ${countdown.hits} of 21 days: ${countdown.days.map((d) => `T-${d.k} ${k1(d.longest)} km`).join(', ')}. In all, ${n0(countdown.total)} km on foot in three weeks.`}
                      />
                    </div>
                    <p className="sgrid__note">Each column is a day before the race. I met the countdown on {countdown.hits} of 21 days and covered {n0(countdown.total)} km on foot in those three weeks{quick === last ? ', then ran my quickest edition' : ''}.</p>
                  </figure>
                  <BookRead items={[[`The countdown to race day, ${last.year}`, 'Each column is one of the 21 days before the race, with race day at the end. The coloured part is the longest outing of the day, in the colour of how I moved; the grey part above it is the rest of that day on foot. The black steps are the countdown: the kilometres I set out to cover that day.', <RaceCountdown />]]} />
                </>
              ) : null}
              {raceForm.length >= 2 ? (
                <figure className="sgrid__fig kh-fig kform-fig">
                  <figcaption className="sgrid__figtitle">Form on race morning</figcaption>
                  <div className="sgrid__chart">
                    <ColBars
                      items={raceForm.map((r) => ({ label: r.year, value: Math.abs(r.form), display: `${r.form > 0 ? '+' : r.form < 0 ? '−' : ''}${n0(Math.abs(r.form))}`, tone: r === freshest ? 'big' : 'mid' }))}
                      ticks={[0, 25, 50, 75, 100].filter((t) => t <= Math.max(...raceForm.map((r) => Math.abs(r.form))) * 1.2)} yCap="minutes a day below my usual &uarr;" H={260} Hn={220}
                      aria={`Form on the morning of each Kilimanjaro Half, fitness minus fatigue in minutes a day: ${raceForm.map((r) => `${r.year} ${n0(r.form)}`).join(', ')}.`}
                    />
                  </div>
                  <p className="sgrid__note">Form is my six-week fitness minus my one-week fatigue, in minutes on the move a day. {raceForm.every((r) => r.form < 0) ? 'Every edition started below zero, carrying more than I was used to. ' : ''}{freshest.year} was the freshest start{freshest.ref === quick ? ', and my quickest race' : ''}; {tiredest.year} the most tired.{countdown && freshest.ref === last && Math.abs(freshest.form) < 10 ? ' The countdown ended on short days of 5 km, and I came to the start nearly rested.' : ''}</p>
                </figure>
              ) : null}
            </StorySection>
          </>
        )}

        {/* ===== 4. Ras Kilomoni ===== */}
        {rk.length > 0 && (
          <>
            <hr className="rule rule--faint" />
            <StorySection
              id="ras-kilomoni"
              eyebrow={`${num()} · One place, ${n0(rk.length)} times`}
              title={`${rk.length === 50 ? 'Fifty' : n0(rk.length)} trips to Ras Kilomoni.`}
              statement={<>
                <span lang="sw">Bandu bandu humaliza gogo</span>, chip by chip finishes the log. In {rk[0].date.slice(0, 4)} I set myself a
                different kind of target: to reach the headland at Ras Kilomoni {rk.length === 50 ? 'fifty' : n0(rk.length)} times. I counted
                the trips in Roman numerals, {rk[0].roman} to {rkLast.roman}, {rkWalks} walks and {rk.length - rkWalks} runs. For the first
                three months I kept a steady count. Then {MONTH[parseInt(rkTop.k.slice(5, 7), 10) - 1]} came with {rkTop.n} trips, and after
                that the target was within reach. The route runs from the beach to the headland, through baobab trees and on hard
                gravel road. It misses the morning traffic and the heat of Dar es Salaam, and the gravel made it a good test of endurance.{rk.length >= 50 && rkLast.date.slice(0, 10) === '2026-08-28' ? ` I knew trip ${rkLast.roman} would also be my 2,000th activity on Strava. Fifty times on that ground is no small thing, and it was a beautiful, happy day.` : ''}
              </>}
              odds={{
                title: 'Ras Kilomoni',
                items: [
                  { book: true, num: rk.length, unit: '', label: 'trips, the target met exactly', tone: 'move' },
                  { num: rkDays, unit: ' days', label: `${fmtShort(rk[0].date)} to ${fmtShort(rkLast.date)}`, tone: 'move' },
                  { num: rkKm, unit: ' km', label: `there and back, ${k1(rkKm / rk.length)} km a trip`, tone: 'move' },
                  { num: rkOuting, unit: '', label: `outings in all by trip ${rkLast.roman}`, tone: 'rest' },
                ],
              }}
              left={{
                title: 'Every trip, in the numbers I counted them',
                node: (
                  <RasKilomoni
                    rows={rk} H={330}
                    aria={`Fifty tiles numbered ${rk[0].roman} to ${rkLast.roman}, one for each trip to Ras Kilomoni: ${rkWalks} walks and ${rk.length - rkWalks} runs.`}
                  />
                ),
              }}
              right={{
                title: 'Trips each month',
                node: (
                  <ColBars
                    items={rkMonths.map((m) => ({ label: fmtMon(`${m.k}-01`), short: MON[parseInt(m.k.slice(5, 7), 10) - 1], value: m.n, display: String(m.n), tone: m === rkTop ? 'big' : 'mid' }))}
                    ticks={[0, 5, 10, 15]} max={rkTop.n * 1.15} yCap="trips &uarr;" H={330}
                    aria={`Trips to Ras Kilomoni each month: ${rkMonths.map((m) => `${fmtMon(`${m.k}-01`)} ${m.n}`).join(', ')}.`}
                  />
                ),
              }}
              read={[
              'One tile for each trip, numbered in Roman numerals the way I counted them, from I to L. An orange tile was a run there and back, a plain one a walk.',
              'The number of trips in each month, from the first trip to the fiftieth.',
            ]}
              story={[
              `A walk there and back was about ${k1(rkAvg('Walk'))} km on average, and a run about ${k1(rkAvg('Run'))} km. The same place gave me two kinds of outing, and I used both.`,
              'A place is a good kind of target. It does not ask for a pace or a distance, only that I get there. Each trip was one more number, and at L the target was done.',
            ]}
              source="Ras Kilomoni table · every trip with its date, sport and distance"
            />
          </>
        )}

        {/* ===== 5. the months ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="month-streak"
          eyebrow={`${num()} · A goal I never set`}
          title={`Every month since ${fmtMonth(`${G.streakFrom.key}-01`)}.`}
          statement={<>
            I never set this one as a target. It came on its own, from going out week after week, even in the quiet months.
          </>}
          odds={{
            title: 'Every calendar month',
            items: [
              { num: G.streak, unit: ' months', label: `in a row with an outing, since ${fmtMon(`${G.streakFrom.key}-01`)}`, tone: 'move' },
              { num: G.century.length, unit: ' months', label: 'with 100 km or more on foot', tone: 'move' },
              { book: true, num: centCur.n, unit: ` of ${centCur.of}`, label: `months of ${cur.year} past 100 km`, tone: 'move' },
              { book: true, num: empty.length, unit: ' months', label: `with no outing, all before ${fmtMon(`${G.streakFrom.key}-01`)}`, tone: 'rest' },
            ],
          }}
          left={{
            title: 'Every month as a bead',
            node: (
              <MonthBeads
                months={G.months}
                aria={`Distance on foot each month, ${G.months[0].key} to ${G.months[G.months.length - 1].key}. Months with no outing: ${empty.map((m) => m.key).join(', ')}. ${G.century.length} months passed 100 km.`}
              />
            ),
          }}
          right={{
            title: 'Months past 100 km, each year',
            node: (
              <ColBars
                items={centByYear.map((c) => ({ label: String(c.year), short: `'${String(c.year).slice(2)}`, value: c.n, display: String(c.n), tone: c.n === centTop ? 'big' : c.n ? 'mid' : 'quiet' }))}
                ticks={[0, 3, 6, 9, 12]} max={13} yCap="months &uarr;"
                aria={`Months with 100 km or more on foot each year: ${centByYear.map((c) => `${c.year} ${c.n} of ${c.of}`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'One string for each year and one bead for each month. The size of a bead is the distance on foot that month, orange beads passed 100 km, and an empty ring is a month with no outing at all.',
              'The number of months in each year with 100 km or more on foot.',
            ]}
          story={[
              allCentury ? `${cur.year} is the first year in which every month${so} has passed 100 km. The best before was ${centPrev} months in a year.` : `The best year so far had ${centTop} months past 100 km.`,
              'The beads show the size of each year at a glance: big beads all through 2021 and 2022, smaller ones in 2023 and 2024, and big again lately. The empty rings are all in the first two years, before the habit.',
            ]}
          source="Activity Log · outings and distance on foot in every calendar month"
        />

        {/* ===== the goal book ===== */}
        <hr className="rule rule--faint" />
        <section className="sgrid" aria-labelledby="gl-book">
          <div className="sgrid__head">
            <Eyebrow>{num()} · All my goals</Eyebrow>
            <h2 id="gl-book" className="section-head__title">{cur.partial ? <>Met, and still&nbsp;open.</> : <>Met, and not&nbsp;yet.</>}</h2>
          </div>
          <ul className="yrecs">
            <GoalCard kicker="Running ring" value={closedYears('run').length} unit="times" label={`closed, best ${unitOf(R, bestOf('run').run.total)}`} sub={list(closedYears('run').map((y) => y.year))} tone="hot" />
            {closedYears('walk').length
              ? <GoalCard kicker="Walking ring" value={closedYears('walk').length} unit={closedYears('walk').length === 1 ? 'time' : 'times'} label={`closed, ${unitOf(W, bestOf('walk').walk.total)} in ${bestOf('walk').year}`} sub={`on ${fmtDay(doy(closedYears('walk')[0].year, closedYears('walk')[0].walk.closed))}`} tone="hot" />
              : <GoalCard kicker="Walking ring" value={pctOf(cur.walk.share)} unit="%" label={`of ${unitOf(W, W.target)} in ${cur.year}${so}${bestOf('walk') === cur ? ', my best walking year' : ''}`} sub={`${n0(W.target - cur.walk.total)} km to go`} />}
            <GoalCard kicker="Climbing ring" value={pctOf(cur.elev.share)} unit="%" label={`of ${unitOf(E, E.target)} in ${cur.year}${so}`} sub={S ? `${Math.round(S.hit * 100)}% chance it closes` : ''} />
            {G.marathon && <GoalCard id="marathon" kicker="The marathon" text={clock(G.marathon.min)} label={`${k1(G.marathon.dist)} km${G.marathon.min < 180 ? ' in under three hours' : ''}${G.marathon.trainer ? ', indoors on a loop' : ''}`} sub={fmtMonth(G.marathon.date)} tone="hot" />}
            {G.stage && <GoalCard id="stage-race" kicker="The four-day challenge" value={G.stage.km} decimals={1} unit="km" label={`in ${word(G.stage.days.length)} days back to back, ${k1(G.stage.km / G.stage.days.length)} km a day`} sub={`${fmtShort(G.stage.days[0].date)} to ${fmtDay(G.stage.days[G.stage.days.length - 1].date)}`} />}
            {race.length > 0 && <GoalCard kicker="Kilimanjaro Half" text={hmin(quick.stravaMoving)} label={`the quickest of ${word(race.length)}, in moving time`} sub={`${quick.year} edition`} />}
            {rk.length > 0 && <GoalCard kicker="Ras Kilomoni" value={rk.length} unit="trips" label={`${n0(rkKm)} km, target met exactly`} sub={`${fmtShort(rk[0].date)} to ${fmtDay(rkLast.date)}`} />}
            <GoalCard kicker="Months in a row" value={G.streak} unit="months" label="with at least one outing, still going" sub={`since ${fmtMon(`${G.streakFrom.key}-01`)}`} />
          </ul>
        </section>
      </div>
    </DetailFrame>
  )
}
