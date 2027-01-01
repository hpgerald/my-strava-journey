import { useMemo } from 'react'
import { numOf } from '../lib/chapters.js'
import Eyebrow from '../components/Eyebrow.jsx'
import DetailFrame from '../components/DetailFrame.jsx'
import StorySection from '../components/StorySection.jsx'
import OddsRow from '../components/OddsRow.jsx'
import { Reveal, useInView } from '../components/Reveal.jsx'
import Chronicle from '../charts/Chronicle.jsx'
import { BookLesson } from '../components/BookStory.jsx'
import HBars from '../charts/HBars.jsx'
import ColBars from '../charts/ColBars.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging } from '../lib/sections.js'
import { buildChronicle } from '../lib/chronicle.js'
import { NumberDeck, ArtSpan, ArtMonths } from '../components/YearDeck.jsx'
import AnyDay from '../components/AnyDay.jsx'
import { useBook } from '../components/BookContext.js'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
const fmtDay = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtShort = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MON[parseInt(iso.slice(5, 7), 10) - 1]}` : '')
const fmtMon = (iso) => (iso ? `${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtMonth = (iso) => (iso ? `${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const ORD = (n) => `${n.toLocaleString('en-US')}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const word = (n) => WORD[n] || String(n)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const LANE = { mile: 'Milestone', first: 'First on foot', place: 'First trip to', region: 'New region', shoe: 'New shoes', streak: 'Streak' }

// the event rail: one block per year, every moment in date order
function YearBlock({ year, items }) {
  const [ref, inView] = useInView()
  return (
    <li ref={ref} className={`trail__year${inView ? ' is-in' : ''}`}>
      <p className="trail__y">{year}</p>
      <ol className="trail__list">
        {items.map((e, i) => (
          <li key={`${e.date}-${e.title}`} className={`trail__ev${e.now ? ' is-now' : ''}${e.silence ? ' is-gap' : ''}`} style={{ '--d': `${i * 50}ms` }}>
            <span className="trail__date mono">{fmtShort(e.date)}</span>
            <span className="trail__body">
              <span className="trail__kind"><i className={`msw msw--${e.silence ? 'quiet' : e.key}`} aria-hidden="true" />{e.silence ? 'Silence' : LANE[e.lane]}</span>
              <b className="trail__t">{e.title}</b>
              <span className="trail__s">{e.sub && /^\d{4}-\d\d-\d\d$/.test(e.sub.split(' ').pop()) ? e.sub.replace(/\d{4}-\d\d-\d\d$/, (d) => fmtDay(d)) : e.sub}</span>
            </span>
          </li>
        ))}
      </ol>
    </li>
  )
}

const fmtDayL = (iso) => `${parseInt(iso.slice(8, 10), 10)} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}`

export default function Timeline() {
  const activities = useTable('activities')
  const geoRows = useTable('activity_geo')
  const gearRows = useTable('gear')
  const kx = useTable('kili_expedition')
  const { prev, next } = useSectionPaging('/timeline')
  // the Kilimanjaro summit: the watch stopped short of the top, so the moment comes from the expedition table
  const summit = useMemo(() => {
    const r = kx.find((x) => String(x.stage) === '4')
    if (!r) return []
    // the summit push set out before midnight, so the top came the next morning
    const top = new Date(Date.parse(r.date.slice(0, 10) + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)
    return [{ lane: 'first', date: top, title: 'Uhuru Peak', sub: 'the top of Kilimanjaro, first attempt', key: 'trail' }]
  }, [kx])
  const geoMap = useMemo(() => Object.fromEntries(geoRows.map((g) => [g.activity_key, g])), [geoRows])
  const book = useBook()
  const C = useMemo(() => (activities.length ? buildChronicle(activities, geoRows, gearRows, summit) : null), [activities, geoRows, gearRows, summit])

  const frame = { crumbs: [{ label: 'Home', to: '/' }, { label: 'Timeline' }], number: numOf('/timeline'), title: 'Timeline', subtitle: 'From my first upload to now', prev, next }
  if (!C) return <DetailFrame {...frame} />

  let secN = 0
  const num = () => ++secN
  const span = C.dayIdx(C.lastISO) - C.dayIdx(C.firstISO) + 1
  const S = C.silence
  const cur = C.streaks.find((s) => s.current)
  const lastYear = Number(C.lastISO.slice(0, 4))
  const so = C.lastISO.slice(5) < '12-31' ? ' so far' : ''
  const abroadN = new Set(C.stays.map((s) => s.raw)).size

  // ---- pace ----
  const steps = C.milestones.filter((m) => m.n > 1)
  const firstStep = steps[0]
  const later = steps.slice(1)
  const fastest = later.reduce((b, s) => (s.days < b.days ? s : b), later[0])
  const slowest = later.reduce((b, s) => (s.days > b.days ? s : b), later[0])
  const gapYears = Object.entries(C.yearGaps).map(([y, g]) => ({ year: Number(y), g }))
  const gapCap = 40

  // ---- firsts ----
  const F = C.firsts
  const dayOf = (iso) => C.dayIdx(iso) - C.dayIdx(C.firstISO) + 1
  const firstYears = [...new Set(C.events.map((e) => Number(e.date.slice(0, 4))))].sort((a, b) => a - b)
  const firstsBy = firstYears.map((y) => ({ year: y, n: F.filter((f) => f.date.slice(0, 4) === String(y)).length }))
  const lastFirst = F[F.length - 1]

  // ---- My Book: facts for the longer stories ----
  // months in a row with an outing, counted back from the latest month
  const monthsSince = (() => {
    const have = new Set(C.monthly.filter((m) => m.n > 0).map((m) => m.m))
    let [y, mo] = (C.lastISO || '').slice(0, 7).split('-').map(Number), k = 0
    while (have.has(`${y}-${String(mo).padStart(2, '0')}`)) { k++; mo--; if (!mo) { mo = 12; y-- } }
    return k
  })()
  const lastStep = steps[steps.length - 1]
  const firstsNow = (firstsBy.find((y) => y.year === lastYear) || { n: 0 }).n
  const firstsEarly = F.filter((f) => Number(f.date.slice(0, 4)) <= 2022).length

  // ---- the rail ----
  const byYear = firstYears.map((y) => ({ year: y, items: C.events.filter((e) => e.date.slice(0, 4) === String(y)) }))

  return (
    <DetailFrame
      {...frame}
    >
      <div className="yis-report">
        {/* ===== the chronicle ===== */}
        <section className="sgrid yis-top" aria-labelledby="tl-title">
          <div className="sgrid__head">
            <Eyebrow>{fmtMon(C.firstISO)} to {fmtMon(C.lastISO)}</Eyebrow>
            <h2 id="tl-title" className="section-head__title">No long gap since&nbsp;then.</h2>
          </div>
          <Reveal as="p" className="sgrid__statement">
            A habit gets easier the longer you keep it.
            {(() => {
              const ms = C.milestones.filter((x) => x.n % 500 === 0)
              if (ms.length < 2) return ''
              const span = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000
              const firstYrs = span(C.firstISO, ms[0].date) / 365.25
              const lastMo = Math.round(span(ms[ms.length - 2].date, ms[ms.length - 1].date) / 30.44)
              return ` The first 500 outings took me ${firstYrs > 2.5 && firstYrs < 3 ? 'almost three years' : `${Math.round(firstYrs)} years`}. The last 500 took ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][lastMo] || lastMo} months.`
            })()}
            {' '}My fiftieth trip to Ras Kilomoni, the target I set for 2026, was also my 2,000th activity on Strava. I was happy
            when the two landed on the same day, and I had waited patiently for Strava's badge for it. That milestone is why this site
            exists: I wanted to tell the story once I reached it.
          </Reveal>
          <NumberDeck label="The record in time" plain={(
            <OddsRow
              title="The record in time"
              items={[
                { num: span, unit: ' days', label: 'from the first outing to the latest', tone: 'move' },
                { book: true, num: C.n, unit: '', label: 'outings in that time', tone: 'move' },
                { num: S.len, unit: ' days', label: `the silence, ${fmtMon(S.start)} to ${fmtMon(S.end)}`, tone: 'rest' },
                { num: C.maxAfter, unit: ' days', label: 'the longest layoff since', tone: 'move' },
              ]}
            />
          )} cards={(() => {
            const tq = (iso) => Date.parse(`${iso.slice(0, 10)}T12:00:00Z`)
            const sh = (iso) => Math.max(0, Math.min(1, (tq(iso) - tq(C.firstISO)) / Math.max(1, tq(C.lastISO) - tq(C.firstISO))))
            const gap = [sh(S.start), sh(S.end)]
            return [
              { tone: 'accent', k: 'The record in time', value: n0(span), unit: ' days', label: 'from the first outing to the latest', art: <ArtSpan mark={[0, 1]} gap={gap} /> },
              { tone: 'ink', k: 'The record in time', value: n0(C.n), label: 'outings in that time', art: <ArtMonths values={C.monthly.map((m) => m.n)} /> },
              { tone: 'grey', k: 'The record in time', value: n0(S.len), unit: ' days', label: `the silence, ${fmtMon(S.start)} to ${fmtMon(S.end)}`, art: <ArtSpan mark={gap} /> },
              { tone: 'paper', k: 'The record in time', value: n0(C.maxAfter), unit: ' days', label: 'the longest layoff since', art: <ArtSpan mark={[gap[1], 1]} gap={gap} /> },
            ]
          })()} />
          <Chronicle
            data={C}
            aria={`Chronicle of the record from ${fmtDay(C.firstISO)} to ${fmtDay(C.lastISO)}: ${C.events.map((e) => `${fmtDay(e.date)}, ${e.title}`).join('; ')}.`}
          />
          <ul className="chron__key" aria-hidden="true">
            <li><i className="chron__kdia" />every 500th outing, ticks every 250th</li>
            <li><i className="msw msw--tread" />treadmill run</li>
            <li><i className="msw msw--road" />outdoor run</li>
            <li><i className="msw msw--trail" />trail run</li>
            <li><i className="msw msw--walk" />walk</li>
            <li><i className="msw msw--hike" />hike</li>
            <li><i className="chron__ktrip" />a trip across the border</li>
            <li><i className="chron__kshoe" />a pair of shoes, black while still in use</li>
            <li><i className="chron__kstreak" />streaks of 20 days or more</li>
            <li><i className="chron__kgap" />layoffs of 30 days or more</li>
          </ul>
          <BookLesson of={<Chronicle />} />
        </section>

        {/* ===== 1. pace ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="tl-pace"
          eyebrow={`${num()} · The pace`}
          title='Shorter breaks.'
          leftNote={<>The first bar includes the long gap, so it is cut off.</>}
          statement={<>
            Once the habit settled, the gaps closed. The first 250 outings took me more than two years, with the long gap inside
            them. Since then every 250 has come in less than a year, and the breaks between outings got shorter too.
            {' '}{so ? <>In {lastYear}{so} there has been no break at all.</> : <>In {lastYear} there was no break at all.</>}
          </>}
          odds={{
            title: 'Days for each step',
            items: [
              { num: firstStep.days, unit: ' days', label: 'the first step, with the long gap', tone: 'rest' },
              { num: fastest.days, unit: ' days', label: `the quickest, to the ${ORD(fastest.n)}`, tone: 'move' },
              { book: true, num: slowest.days, unit: ' days', label: `the slowest since, to the ${ORD(slowest.n)}`, tone: 'rest' },
              { book: true, num: steps[steps.length - 1].days, unit: ' days', label: `to the ${ORD(steps[steps.length - 1].n)}, the latest`, tone: 'move' },
            ],
          }}
          left={{
            title: 'Days to each 250 outings',
            node: (
              <ColBars
                items={steps.map((s, i) => ({ label: ORD(s.n), short: s.n >= 1000 ? `${s.n / 1000}k` : String(s.n), value: Math.min(s.days, 400), display: n0(s.days), tone: i === 0 ? 'quiet' : s === fastest ? 'big' : 'mid' }))}
                max={440} ticks={[0, 100, 200, 300, 400]} yCap="days &uarr;" xCap="the outing reached &rarr;"
                aria={`Days taken to reach each 250 outings: ${steps.map((s) => `${ORD(s.n)} ${s.days} days`).join(', ')}.`}
              />
            ),
          }}
          right={{
            title: 'The longest break each year',
            node: (
              <ColBars
                items={gapYears.map((g) => ({ label: String(g.year), short: `'${String(g.year).slice(2)}`, value: Math.min(g.g, gapCap), display: `${n0(g.g)} d`, tone: g.g > gapCap || g.year <= 2020 ? 'quiet' : g.year === lastYear ? 'big' : 'mid' }))}
                max={gapCap * 1.12} ticks={[0, 10, 20, 30, 40]} yCap="days without an outing &uarr;"
                aria={`Longest break between outings each year: ${gapYears.map((g) => `${g.year} ${g.g} days`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'Each bar is the number of days it took me to log 250 more outings, in order from the first 250 to the latest. A shorter bar means those outings came faster.',
              'The longest gap between two outings in each year, counted in full even when it runs across New Year. The long layoff covers parts of 2020 and 2021, so those two bars run off the top: the scale stops at 40 days so the small gaps can still be seen.',
            ]}
          story={[
              `The faint bars under the chronicle above are my outings in each month. In the first two years they are thin and broken, and then comes the empty stretch of the long layoff. After I came back the row never drops to zero again: ${n0(monthsSince)} months in a row, each with at least one outing.`,
              `Since the comeback my longest layoff in any year has been ${word(C.maxAfter)} days, and layoffs of a week or more have happened ${n0(C.after.length)} times in all. ${so ? `In ${lastYear}${so} there has been none.` : `In ${lastYear} there was none.`}`,
              `At my pace now, 250 outings take about ${Math.round(lastStep.days / 30.44)} months. The bars are not getting shorter every time, and that is fine. Since I took on longer outings, a day of one outing counts the same as a day of two, and the chain matters more than the count.`,
            ]}
          source="Activity Log · dates of every 250th outing and of every gap between outings"
        />

        {/* ===== 2. firsts ===== */}
        <hr className="rule rule--faint" />
        <StorySection
          id="tl-firsts"
          eyebrow={`${num()} · Firsts`}
          title='From the treadmill to the hills.'
          statement={<>
            New firsts are harder to find now. My distance firsts, the 10 km, the half marathon, 30 km and the marathon, all came
            indoors, where there is no terrain or weather to fight, so I pushed further to make each session count. The later ones needed
            a trail, a hill or a long walk outside. My first trail run was a trail race around Lake Duluti in Arusha, through the forest,
            when a group of friends I trained with every day decided to go out and explore.
          </>}
          odds={{
            title: 'Firsts on foot',
            items: [
              { book: true, num: F.length, unit: '', label: 'firsts on foot', tone: 'move' },
              { num: F.filter((f) => f.mode === 'tread').length, unit: '', label: 'of them on the treadmill', tone: 'rest' },
              { book: true, num: Math.max(...firstsBy.map((y) => y.n)), unit: '', label: `in ${firstsBy.reduce((b, y) => (y.n > b.n ? y : b), firstsBy[0]).year}, the most in a year`, tone: 'move' },
              { book: true, num: (Date.parse(lastFirst.date) - Date.parse(F[0].date)) / (365.25 * 86400000), dec: 1, unit: ' years', label: 'from the first to the latest', tone: 'move' },
            ],
          }}
          left={{
            title: F.length > 5 ? 'How long the later firsts took' : 'How long each first took',
            node: (
              <><ul className="fmap__legend tl-legend" aria-label="Colour key">
                {['tread', 'road', 'trail', 'walk', 'hike'].map((k) => <li key={k}><i className={`msw msw--${k}`} aria-hidden="true" />{({ tread: 'Treadmill run', road: 'Outdoor run', trail: 'Trail run', walk: 'Walk', hike: 'Hike' })[k]}</li>)}
              </ul>
              <HBars
                aria={`Firsts on foot: ${F.map((f) => `${f.title}, ${fmtDay(f.date)}`).join('; ')}.`}
                rows={F.slice(-5).map((f) => ({ key: f.mode, label: f.title, sub: `${f.detail} · day ${n0(dayOf(f.date))}`, value: dayOf(f.date), display: fmtMon(f.date) }))}
              />
              {F.length > 5 ? <p className="sgrid__note">Before them came {F.slice(0, -5).map((f) => f.title.replace(/^First /, 'the first ')).join(', ').replace(/, ([^,]*)$/, ' and $1')}, all by {fmtMon(F[F.length - 6].date)}.</p> : null}</>
            ),
          }}
          right={{
            title: 'Firsts each year',
            node: (
              <ColBars
                items={firstsBy.map((y) => ({ label: String(y.year), short: `'${String(y.year).slice(2)}`, value: y.n, display: String(y.n), tone: y.n === Math.max(...firstsBy.map((z) => z.n)) ? 'big' : y.n ? 'mid' : 'quiet' }))}
                ticks={[0, 1, 2, 3, 4]} yCap="firsts &uarr;"
                aria={`Firsts on foot each year: ${firstsBy.map((y) => `${y.year} ${y.n}`).join(', ')}.`}
              />
            ),
          }}
          read={[
              'Each bar is one of my five latest firsts on foot, and its length is how many days into my log it came; the earlier ones are named under the chart. The colour shows how I did it, and the line under each name gives the detail and the day of the log.',
              'The number of firsts in each year. Years with none are grey.',
            ]}
          story={[
              `${cap(word(firstsEarly))} of my ${word(F.length)} firsts came by the end of 2022. Since then they have come one at a time, each one needing a trip or a long day.`,
              firstsNow ? '' : (so ? `There has been no new first in ${lastYear} yet. This year is about the days, and every day so far has had an outing.` : `There was no new first in ${lastYear}. The year was about the days.`),
            ]}
          source="Activity Log · the first outing on foot to pass each mark"
        />

        {/* ===== any day ===== */}
        {!book && (
          <>
            <hr className="rule rule--faint" />
            <section className="sgrid" aria-labelledby="tl-day">
              <div className="sgrid__head">
                <Eyebrow>{num()} · Explore</Eyebrow>
                <h2 id="tl-day" className="section-head__title">Pick a day, any&nbsp;day.</h2>
              </div>
              <p className="sgrid__statement">Every day from my first upload to the latest refresh: what I did, where the day sat in the habit, and the same date in the other years.</p>
              <AnyDay acts={activities} geo={geoMap} />
            </section>
          </>
        )}

        {/* ===== 3. every moment ===== */}
        <hr className="rule rule--faint" />
        <section className="sgrid" aria-labelledby="tl-rail">
          <div className="sgrid__head">
            <Eyebrow>{num()} · Year by year</Eyebrow>
            <h2 id="tl-rail" className="section-head__title">{C.events.length} moments in {word(Math.floor((Date.parse(C.lastISO) - Date.parse(C.firstISO)) / (365.25 * 86400000)))} years.</h2>
          </div>
          <ol className="trail">
            {byYear.map((y) => <YearBlock key={y.year} year={y.year} items={y.items} />)}
          </ol>
        </section>
      </div>
    </DetailFrame>
  )
}
