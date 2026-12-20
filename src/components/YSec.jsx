import { useState, useRef, useLayoutEffect } from 'react'
import { SceneH } from './SceneContext.js'
import { keepUnits } from '../lib/typeset.js'
import { chem } from '../lib/chem.jsx'

// The picture beside a year's words grows to end on their last line: it measures
// the room left between the chart and its caption and hands the chart the
// height that fills it (charts read it with useSceneH).
export function FitFig({ children }) {
  const ref = useRef(null)
  const [want, setWant] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const measure = () => {
      const grid = el.closest('.yset__grid')
      if (!grid || grid.classList.contains('yset__grid--wide') || grid.classList.contains('yset__grid--side') || window.innerWidth < 1024) { setWant(0); return }
      const svg = el.querySelector('svg'), next = el.nextElementSibling
      if (!svg || !next) return
      // numbers in their own row: the chart ends level with the caption and link under the words
      if (grid.classList.contains('yset__grid--row')) {
        const left = [...grid.querySelectorAll(':scope > .yset__fig > .yset__cap, :scope > .yset__fig > .yset__more')].pop()
        if (!left) return
        const cur = svg.getBoundingClientRect().height
        const v = Math.max(0, Math.round(cur + left.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom))
        setWant((p) => (Math.abs(p - v) > 3 ? v : p))
        return
      }
      // the words at their own height: the story, then the numbers under it
      const words = grid.querySelector(':scope > .yset__words'), fig = el.parentElement
      const ps = words ? [...words.querySelectorAll(':scope > .yset__p')] : []
      const facts = words && words.querySelector(':scope > .yset__facts')
      const wordsH = ps.length ? ps[ps.length - 1].getBoundingClientRect().bottom - words.getBoundingClientRect().top + (facts ? facts.getBoundingClientRect().height + 28 : 0) : 0
      // the picture at its own height: everything in it but the room under the chart
      const gapUnder = next.getBoundingClientRect().top - el.getBoundingClientRect().bottom
      const figH = fig.lastElementChild.getBoundingClientRect().bottom - fig.getBoundingClientRect().top - gapUnder + 16
      const cur = svg.getBoundingClientRect().height
      // the chart grows or gives a little height so both halves end level
      const v = Math.max(0, Math.round(cur + (wordsH ? wordsH - figH : gapUnder - 16)))
      setWant((p) => (Math.abs(p - v) > 3 ? v : p))
    }
    const ro = new ResizeObserver(() => requestAnimationFrame(measure))
    const grid = el.closest('.yset__grid')
    if (grid) { ro.observe(grid); const w = grid.querySelector('.yset__words'); if (w) ro.observe(w) }
    const t = setTimeout(measure, 600)
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [])
  return <div ref={ref} className="yset__chart"><SceneH.Provider value={want}>{children}</SceneH.Provider></div>
}

// a long story reads better in two paragraphs: the sentences split where the
// two halves come closest to the same length (paragraphs written as such are kept)
export function twoParas(text) {
  if (text.length < 360) return [text]
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
  if (parts.length < 3) return [text]
  let best = 1, bestD = Infinity, acc = 0
  parts.forEach((p, i) => { acc += p.length + 1; const d = Math.abs(acc - text.length / 2); if (i < parts.length - 1 && d < bestD) { bestD = d; best = i + 1 } })
  return [parts.slice(0, best).join(' '), parts.slice(best).join(' ')]
}

// One section in the house layout: the kicker and title, the words on the left
// and the picture on the right, half and half, both ending level. Five or six
// numbers get a row of their own under both halves; fewer sit under the words.
// props: n, id, k, title, text [..], facts [{ l, v, hot }], cap, one, children
export function YSec({ n, id, k, title, text = [], facts, cap, one, children }) {
  const ps = text.filter(Boolean)
  // paragraphs written as such are kept; one long one is split in two
  const paras = one ? [ps.join(' ')] : ps.length >= 2 ? ps : twoParas(ps.join(' '))
  const fs = (facts || []).filter(Boolean)
  const rowFacts = fs.length >= 5
  const dl = (cls) => (
    <dl className={cls}>
      {fs.map((f) => <div key={f.l} className={f.hot ? 'is-hot' : ''}><dt>{chem(f.l)}</dt><dd>{f.v}</dd></div>)}
    </dl>
  )
  return (
    <>
      <hr className="rule rule--faint" />
      <section className="sgrid yset" aria-labelledby={id}>
        <p className="yset__k">{n} · {k}</p>
        <h2 id={id} className="yset__t">{chem(title)}</h2>
        <div className={`yset__grid${rowFacts ? ' yset__grid--row' : ''}`}>
          <div className="yset__words">
            {paras.map((t, i) => <p key={i} className="yset__p">{chem(keepUnits(t))}</p>)}
            {fs.length && !rowFacts ? dl('yset__facts') : null}
          </div>
          <figure className="yset__fig">
            <FitFig>{children}</FitFig>
            {cap ? <figcaption className="yset__cap">{chem(cap)}</figcaption> : null}
          </figure>
          {rowFacts ? dl('yset__facts yset__facts--row') : null}
        </div>
      </section>
    </>
  )
}
