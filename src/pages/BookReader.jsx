import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DetailFrame from '../components/DetailFrame.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging } from '../lib/sections.js'
import { numOf } from '../lib/chapters.js'

// My Book: the books themselves, read in a window on the page. The whole book
// and one small book a year sit in a row of tabs; the chosen book opens in the
// reader below, page after page, with a page counter, page steps, zoom and the
// download for that book. The pages are the printed PDFs in public/book/,
// drawn with pdf.js only when they come near the window.
// The full book behind the PDF prints from #/book/full, each year from
// #/book/<year>/full (scripts/book_pdf.mjs).

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const fmtDay = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtMB = (b) => (b ? `${(b / 1048576).toFixed(1)} MB` : '')
const BASE = import.meta.env.BASE_URL
const fileOf = (key) => (key === 'all' ? 'book/showing-up-gerald-tesha.pdf' : `book/showing-up-${key}.pdf`)
const nameOf = (key) => (key === 'all' ? 'Showing Up, the whole book' : `${key}, a year in sport`)

// pdf.js loads only on this page, with its worker beside it
let pdfjsP = null
const loadPdfjs = () => {
  if (!pdfjsP) {
    pdfjsP = Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, w]) => {
      lib.GlobalWorkerOptions.workerSrc = w.default
      return lib
    })
  }
  return pdfjsP
}

// one page of the open book: a sheet of the right shape that draws itself when
// it comes near the window and lets go of its pixels when it moves far away
function Sheet({ doc, n, width, ratio, scroller }) {
  const ref = useRef(null)
  const canvas = useRef(null)
  const [near, setNear] = useState(n <= 2)
  useEffect(() => {
    const el = ref.current
    if (!el || !scroller) return undefined
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: scroller, rootMargin: '150% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [n, scroller])
  useEffect(() => {
    const c = canvas.current
    if (!c) return undefined
    if (!near || !doc || !width) { c.width = 0; c.height = 0; return undefined }
    let task = null
    let live = true
    doc.getPage(n).then((page) => {
      if (!live) return
      const v1 = page.getViewport({ scale: 1 })
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const vp = page.getViewport({ scale: (width / v1.width) * dpr })
      c.width = Math.floor(vp.width)
      c.height = Math.floor(vp.height)
      task = page.render({ canvasContext: c.getContext('2d'), viewport: vp })
      task.promise.catch(() => {})
    })
    return () => { live = false; if (task) task.cancel() }
  }, [near, doc, n, width])
  return (
    <div ref={ref} className="bkr__sheet" style={{ width, height: Math.round(width * ratio) }} data-page={n}>
      <canvas ref={canvas} aria-label={`Page ${n}`} />
    </div>
  )
}

export default function BookReader() {
  const activities = useTable('activities')
  const { prev, next } = useSectionPaging('/book')
  const [params, setParams] = useSearchParams()
  const years = useMemo(() => [...new Set(activities.map((a) => Number(a.year)).filter(Boolean))].sort((a, b) => a - b), [activities])
  const lastISO = useMemo(() => activities.reduce((m, a) => (a.date > m ? a.date : m), '').slice(0, 10), [activities])
  const want = params.get('y')
  const key = want && years.includes(Number(want)) ? want : 'all'
  const url = `${BASE}${fileOf(key)}`

  const [doc, setDoc] = useState(null)
  const [pages, setPages] = useState(0)
  const [ratio, setRatio] = useState(841.92 / 594.96)
  const [bytes, setBytes] = useState(0)
  const [state, setState] = useState('loading')
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [boxW, setBoxW] = useState(0)
  const [scroller, setScroller] = useState(null)
  const [pageInput, setPageInput] = useState('1')

  useEffect(() => { document.title = 'My Book · Showing Up · My Strava Journey' }, [])

  // open the chosen book
  useEffect(() => {
    let live = true
    let task = null
    setDoc(null); setPages(0); setPage(1); setPageInput('1'); setState('loading'); setBytes(0)
    if (scroller) scroller.scrollTop = 0
    fetch(url, { method: 'HEAD' }).then((r) => { if (live && r.ok) setBytes(Number(r.headers.get('content-length')) || 0) }).catch(() => {})
    loadPdfjs().then((lib) => {
      if (!live) return
      task = lib.getDocument({ url, disableAutoFetch: true, rangeChunkSize: 262144 })
      return task.promise.then(async (d) => {
        if (!live) return
        const p1 = await d.getPage(1)
        const v = p1.getViewport({ scale: 1 })
        setRatio(v.height / v.width)
        setDoc(d); setPages(d.numPages); setState('ready')
      })
    }).catch(() => live && setState('error'))
    return () => { live = false; if (task) task.destroy() }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  // the width of the window, for the width of a page
  useEffect(() => {
    if (!scroller) return undefined
    const ro = new ResizeObserver(() => setBoxW(scroller.clientWidth))
    ro.observe(scroller)
    setBoxW(scroller.clientWidth)
    return () => ro.disconnect()
  }, [scroller])
  const pad = boxW < 560 ? 16 : 48
  const fit = Math.max(200, Math.min(boxW - pad * 2, 760))
  const width = Math.round(fit * zoom)

  // the page in view: the one that holds the upper third of the window
  useEffect(() => {
    if (!scroller || !pages) return undefined
    let raf = 0
    const read = () => {
      raf = 0
      const line = scroller.scrollTop + scroller.clientHeight / 3
      const sheets = scroller.querySelectorAll('[data-page]')
      let n = 1
      for (const el of sheets) { if (el.offsetTop <= line) n = Number(el.dataset.page); else break }
      setPage(n)
      if (document.activeElement?.id !== 'bkr-page') setPageInput(String(n))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    scroller.addEventListener('scroll', on, { passive: true })
    read()
    return () => { scroller.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [scroller, pages, width])
  const goTo = useCallback((n) => {
    if (!scroller || !pages) return
    const k = Math.max(1, Math.min(pages, n))
    const el = scroller.querySelector(`[data-page="${k}"]`)
    if (el) scroller.scrollTo({ top: el.offsetTop - 12, behavior: Math.abs(k - page) > 3 ? 'auto' : 'smooth' })
  }, [scroller, pages, page])

  const onKey = (e) => {
    if (e.target.tagName === 'INPUT') return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(page + 1) }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(page - 1) }
    if (e.key === 'Home') { e.preventDefault(); goTo(1) }
    if (e.key === 'End') { e.preventDefault(); goTo(pages) }
  }
  const pick = (k) => { if (k === 'all') setParams({}, { replace: true }); else setParams({ y: k }, { replace: true }) }
  const tabs = [{ k: 'all', label: 'The whole book' }, ...years.map((y) => ({ k: String(y), label: String(y) }))]
  const download = `showing-up-${key === 'all' ? 'gerald-tesha' : key}.pdf`

  return (
    <DetailFrame crumbs={[{ label: 'Home', to: '/' }, { label: 'My Book' }]} number={numOf('/book')} title="My Book" subtitle="The whole story, as a book" prev={prev} next={next}>
      <div className="bkr">
        <div className="bkr__tabs" role="tablist" aria-label="Choose a book">
          {tabs.map((t) => (
            <button key={t.k} type="button" role="tab" aria-selected={key === t.k} className={`bkr__tab${key === t.k ? ' is-on' : ''}${t.k === 'all' ? ' bkr__tab--all' : ''}`} onClick={() => pick(t.k)}>{t.label}</button>
          ))}
        </div>

        <div className="bkr__head">
          <div className="bkr__title">
            <h2 className="bkr__name">{nameOf(key)}</h2>
            <p className="bkr__meta">{[pages ? `${pages} pages` : '', 'A4', fmtMB(bytes), lastISO && (key === 'all' || key === lastISO.slice(0, 4)) ? `figures to ${fmtDay(lastISO)}` : ''].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="bkr__acts">
            <a className="bk-btn bk-btn--main" href={url} download={download}>Download the PDF</a>
            <a className="bk-btn" href={url} target="_blank" rel="noopener noreferrer">Open to print <span aria-hidden="true">↗</span></a>
          </div>
        </div>

        <div className="bkr__viewer" role="region" aria-label={`${nameOf(key)}, page ${page} of ${pages || '…'}`}>
          <div className="bkr__bar">
            <div className="bkr__nav">
              <button type="button" className="bkr__icon" onClick={() => goTo(1)} disabled={page <= 1} aria-label="First page">⇤</button>
              <button type="button" className="bkr__icon" onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Previous page">←</button>
              <form className="bkr__count" onSubmit={(e) => { e.preventDefault(); goTo(parseInt(pageInput, 10) || 1) }}>
                <label className="visually-hidden" htmlFor="bkr-page">Page</label>
                <input id="bkr-page" inputMode="numeric" value={pageInput} onChange={(e) => setPageInput(e.target.value.replace(/\D/g, '').slice(0, 3))} onBlur={() => setPageInput(String(page))} />
                <span>/ {pages || '…'}</span>
              </form>
              <button type="button" className="bkr__icon" onClick={() => goTo(page + 1)} disabled={!pages || page >= pages} aria-label="Next page">→</button>
              <button type="button" className="bkr__icon" onClick={() => goTo(pages)} disabled={!pages || page >= pages} aria-label="Last page">⇥</button>
            </div>
            <div className="bkr__zoom">
              <button type="button" className="bkr__icon" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} disabled={zoom <= 0.6} aria-label="Smaller">−</button>
              <button type="button" className="bkr__fit" onClick={() => setZoom(1)} aria-label="Fit the page to the window">{Math.round(zoom * 100)}%</button>
              <button type="button" className="bkr__icon" onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))} disabled={zoom >= 2} aria-label="Larger">+</button>
            </div>
          </div>
          <div ref={setScroller} className="bkr__scroll" data-lenis-prevent="" tabIndex={0} onKeyDown={onKey} aria-label="Pages of the book, scroll or use the arrow keys">
            {state === 'error' ? (
              <p className="bkr__msg">This book could not be shown here. <a href={url} download={download}>Download the PDF</a> to read it.</p>
            ) : !doc ? (
              <div className="bkr__sheet bkr__sheet--wait" style={{ width, height: Math.round(width * ratio) }}><span>Opening the book…</span></div>
            ) : (
              <div className="bkr__pages" style={{ '--pad': `${pad}px` }}>
                {Array.from({ length: pages }, (_, i) => <Sheet key={`${key}-${i + 1}`} doc={doc} n={i + 1} width={width} ratio={ratio} scroller={scroller} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </DetailFrame>
  )
}
