import { useEffect, useRef } from 'react'
import { useInView, useCountUp } from './Reveal.jsx'

// The front page, filling the first screen with no idle space: the title on one
// line from margin to margin, every month of the record as a bar (with the long silence, the comeback and the streak marked
// on it, and the "Siku kwa siku" seal in the empty stretch on the left), and the
// four big numbers counting up along the foot. Decoration for the eye: the same
// record is told in words below it for screen readers.
// props: months [{ k: 'YYYY-MM', n }], streakFrom 'YYYY-MM', streakSinceLabel,
//   gap { days, fromKey }, comebackKey, nums { n, km, elev, streak }
const fmt = (v) => Math.round(v || 0).toLocaleString('en-US')
// a counting number in a box already as wide as its final value, so the
// unit beside it holds still while the digits climb
const Num = ({ v, to }) => (
  <span className="hx__nw"><span className="hx__nf" aria-hidden="true">{fmt(to)}</span><span>{fmt(v)}</span></span>
)
// the four numbers along the foot, counting up on their own, so each step of
// the count redraws only these and leaves the bars and the title alone
function HeroNums({ nums, go }) {
  const ready = !!nums && nums.n > 0
  const nN = useCountUp(nums ? nums.n : 0, go && ready, { dur: 2400 })
  const kmN = useCountUp(nums ? nums.km : 0, go && ready, { dur: 2400 })
  const elN = useCountUp(nums ? nums.elev : 0, go && ready, { dur: 2400 })
  const stN = useCountUp(nums ? nums.streak : 0, go && ready, { dur: 2400 })
  return (
    <div className="hx__nums">
      <div><b><Num v={nN} to={nums && nums.n} /></b><span>outings</span></div>
      <div><b><Num v={kmN} to={nums && nums.km} /><small>km</small></b><span>on foot</span></div>
      <div><b><Num v={elN} to={nums && nums.elev} /><small>m</small></b><span>climbed</span></div>
      <div className="is-acc"><b><Num v={stN} to={nums && nums.streak} /><small>days</small></b><span>in a row</span></div>
    </div>
  )
}
// the streak along the foot of the title card: the day number counting up to
// today, and the last 30 days as ticks, today's in orange
function HeroDay({ n, go }) {
  const v = useCountUp(n, go, { dur: 2200 })
  const k = Math.min(30, n)
  return (
    <div className="hx__bot">
      <p className="hx__day"><small>The streak</small><b>Day <Num v={v} to={n} /></b></p>
      <p className="hx__ticks">{Array.from({ length: 30 }, (_, i) => <i key={i} className={i === 29 ? 'is-now' : i >= 30 - k ? 'is-on' : ''} style={{ '--i': i }} />)}</p>
    </div>
  )
}
const seal = 'SIKU KWA SIKU · DAY BY DAY · SIKU KWA SIKU · DAY BY DAY · '

// beats: three short lines told over the board as the cold open scrolls, one
//   for the layoff, one for the comeback, one for the streak; beat: which one
//   is on (0 for none). Each beat lights its own stretch of the bars.
// bare: a title card, like the opening of a film: the name and the years along
//   the top, the title across the middle with one line under it, and the
//   streak counting up to today along the foot (streakDays)
export default function HeroBoard({ months, streakFrom, streakSinceLabel, gap, comebackKey, nums, beats = [], beat = 0, bare = false, streakDays = 0 }) {
  const [ref, inView] = useInView({ threshold: 0.05, rootMargin: '0px' })
  // fit the title to the column: measure it once at a known size, then scale,
  // again whenever the column changes width or the fonts arrive
  const tw = useRef(null)
  useEffect(() => {
    const box = tw.current
    if (!box) return undefined
    const t = box.firstElementChild
    // no transition on the size, or the measure would read the old size (under
    // reduced motion every property gets a near-zero transition)
    t.style.transition = 'none'
    const fit = () => {
      t.style.fontSize = '100px'
      const w = t.scrollWidth
      if (w > 0) t.style.fontSize = `${(100 * box.clientWidth) / w}px`
    }
    // the title stays hidden until the hero font is in and the size is final,
    // so it never jumps (its letters only start rising after a quarter second)
    let live = true
    const show = () => { if (live) { fit(); box.classList.add('is-fit') } }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    const late = setTimeout(show, 800)
    if (document.fonts && document.fonts.load) document.fonts.load('800 100px "Archivo Variable"').then(show, show)
    else show()
    return () => { live = false; clearTimeout(late); ro.disconnect() }
  }, [])
  const N = months.length
  const top = Math.max(1, ...months.map((m) => m.n))
  const at = (k) => Math.max(0, months.findIndex((m) => m.k >= k))
  const pc = (i) => `${((i / Math.max(1, N)) * 100).toFixed(2)}%`
  const years = months.map((m, i) => ({ y: m.k.slice(0, 4), i })).filter((m, i, a) => !i || m.y !== a[i - 1].y)
  const chars = [...'Showing up']
  const sIdx = at(streakFrom)
  // the stretch of the story a month belongs to
  const stretch = (k) => (k >= streakFrom ? 'is-s3' : comebackKey && k >= comebackKey ? 'is-s2' : gap && k >= gap.fromKey ? 'is-s1' : 'is-s0')

  return (
    <div ref={ref} className={`hx${bare ? ' hx--bare' : ''}${inView ? ' is-in' : ''}${beat ? ` is-beat is-beat${beat}` : ''}`}>
      {bare ? <p className="hx__top"><span>Gerald Tesha</span><span>{years.length ? `${years[0].y} to ${years[years.length - 1].y}` : ''}</span></p> : null}
      <div className="hx__tw" ref={tw}>
        <p className="hx__t">
          {chars.map((ch, i) => (ch === ' '
            ? <span key={i} className="hx__sp"> </span>
            : <span key={i} className="hx__ch" style={{ '--i': i }}>{ch}</span>))}
          <b className="hx__ch hx__dot" style={{ '--i': chars.length }}>.</b>
        </p>
      </div>
      {bare ? <p className="hx__sub">Seven years of becoming an athlete.</p> : null}

      {bare ? null : N ? (
        <div className="hx__chart">
          <div className="hx__plot">
          {bare ? null : <div className="hx__seal">
            <svg viewBox="0 0 200 200">
              <defs><path id="hx-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <g className="hx__spin">
                <text className="hx__sealt"><textPath href="#hx-ring" textLength="486" lengthAdjust="spacing">{seal}</textPath></text>
              </g>
              <circle cx="100" cy="100" r="58" className="hx__sealr" />
              <rect x="88" y="88" width="24" height="24" className="hx__sealdot" />
            </svg>
          </div>}
          <div className="hx__bars" style={{ '--n': N }}>
            {months.map((m, i) => (
              <i key={m.k} className={`${m.k >= streakFrom ? 'is-now' : m.n ? '' : 'is-empty'} ${stretch(m.k)}`}
                style={{ '--h': `${Math.max(m.n ? 3 : 0.8, (m.n / top) * 100).toFixed(1)}%`, '--j': i }} />
            ))}
          </div>
          {!bare && gap && gap.days > 30 ? (
            <p className="hx__note hx__note--gap" style={{ left: pc(comebackKey ? at(comebackKey) : at(gap.fromKey)) }}><b>{fmt(gap.days)} days</b>the long layoff</p>
          ) : null}
          {!bare && comebackKey ? (
            <p className="hx__note hx__note--back" style={{ left: pc(at(comebackKey)) }}><b>The comeback</b><span>a few outings a month became dozens</span></p>
          ) : null}
          {!bare && sIdx < N ? (
            <>
              <p className="hx__note hx__note--now"><b>The streak</b><span>every day since {streakSinceLabel}</span></p>
              <span className="hx__brk" style={{ left: pc(sIdx) }} />
            </>
          ) : null}
          </div>
          <div className="hx__yrs">
            {years.map((y, j) => (
              <span key={y.y} style={{ width: pc((years[j + 1] ? years[j + 1].i : N) - y.i) }}>
                <em className="hx__yl">{y.y}</em><em className="hx__ys">&rsquo;{y.y.slice(2)}</em>
              </span>
            ))}
          </div>
        </div>
      ) : <div className="hx__chart" />}

      {bare ? null : (
        <div className={`hx__foot${nums ? '' : ' hx__foot--nonums'}`}>
          {nums ? <HeroNums nums={nums} go={inView} /> : null}
          {beats.length ? (
            <ol className="hx__beats" aria-hidden="true">
              {beats.map((b, i) => <li key={i} className={beat === i + 1 ? 'is-on' : ''}><span className="hx__bk">{b.k}</span><span className="hx__bt"><span className="hx__btx">{b.t}</span></span></li>)}
            </ol>
          ) : null}
        </div>
      )}
      {bare && streakDays > 0 ? <HeroDay n={streakDays} go={inView} /> : null}
    </div>
  )
}
