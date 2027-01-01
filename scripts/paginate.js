// The book's page maker, run in the browser just before the PDF is printed.
//
// Chrome lays the book out as one long page and only cuts it into A4 pages
// when it prints, so on its own it leaves half-empty pages wherever a chart or
// a block that must stay whole does not fit at the foot of a page, and it
// splits whatever is allowed to split wherever the page happens to end. This
// script does the cutting itself, the way a typesetter would, and then tells
// Chrome where each page starts:
//
//   1. It reads the book as a list of pieces that must stay whole (a title, a
//      paragraph, a chart, a row of numbers, a two-column block), with each
//      title and label held to the piece that follows it, and the pages that
//      already stand alone (the covers, the part pages, a chapter opening).
//   2. It fills each page in turn. A paragraph that does not fit is split
//      between lines, keeping at least two lines on each side. A chart that
//      nearly fits is drawn a little smaller (never below 80 %). Otherwise the
//      piece starts the next page, and the space left at the foot of this
//      page is shared out between its pieces, so the page still ends on the
//      bottom line.
//   3. It numbers the pages and writes the page of each chapter into the
//      contents.
//
// Book rules on top: every chapter opens at the head of a new page; the title page and each part fall on a right-hand
// page, with a blank page before where needed; the page count is a multiple of
// four with the back cover last; a year's section stays on one page unless
// that would leave a page a third empty, and is then cut between its pieces.
// printFloors (below) then brings chart labels and hairlines up to print sizes.
//
// Only the last page of a chapter may end short. Returns a report: the pages,
// and any page still ending short before the end of its chapter.
// eslint-disable-next-line no-unused-vars
function paginate({ pageH, safety = 14, minZoom = 0.6, maxShare = 0.3, tight = {}, mark = false }) {
  const root = document.querySelector('.book')
  // a page found too full when printed gets a little less room (tight)
  let LIMIT = pageH - safety
  const cs = (el) => getComputedStyle(el)
  const box = (el) => el.getBoundingClientRect()
  const Y = () => window.scrollY
  const top = (el) => box(el).top + Y()
  const bottom = (el) => box(el).bottom + Y()
  const px = (v) => parseFloat(v) || 0

  // ---- 1. the pieces -------------------------------------------------------
  const TEXT = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE', 'FIGCAPTION', 'DT', 'DD', 'PRE'])
  const WHOLE = new Set(['FIGURE', 'SVG', 'svg', 'IMG', 'TABLE', 'CANVAS', 'IFRAME', 'UL', 'OL', 'DL'])
  const visible = (el) => { const s = cs(el); if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'absolute' || s.position === 'fixed') return false; const r = box(el); return r.height > 1.5 && r.width > 1.5 }
  const hasText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
  const sideBySide = (el) => {
    const s = cs(el)
    if (s.columnCount !== 'auto' && parseInt(s.columnCount, 10) > 1) return true
    if (s.columnWidth !== 'auto') return true
    const kids = [...el.children].filter(visible)
    if (kids.length < 2) return false
    // two visible children whose boxes share a row
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = box(kids[i]), b = box(kids[j])
      if (a.top < b.bottom - 2 && b.top < a.bottom - 2) return true
    }
    return false
  }
  const bleed = (el) => cs(el).page === 'bleed'
  const forced = (el) => /page|left|right|recto|verso/.test(cs(el).breakBefore)

  // the bottom of a piece (a grid row ends with its tallest cell)
  const abot = (a) => (a.rowEls ? Math.max(...a.rowEls.map(bottom)) : bottom(a.el))
  const alast = (a) => (a.rowEls ? a.rowEls[a.rowEls.length - 1] : a.el)
  const atoms = []
  const opened = [] // containers broken into pieces: their own "keep whole" is lifted
  let pending = false // a forced page break waiting for the next piece
  let grp = null // the section being held together
  const push = (a) => { a.forced = pending || !!a.forced; pending = false; a.idx = atoms.length; a.grp = grp; atoms.push(a) }
  const walk = (el) => {
    if (!visible(el)) return
    const s = cs(el)
    if (forced(el)) pending = true
    if (bleed(el)) { push({ el, bleed: true, forced: true }); pending = true; return }
    const h = box(el).height
    const leaf = TEXT.has(el.tagName) || hasText(el) || ![...el.children].some((k) => visible(k))
    const keep = /avoid/.test(s.breakInside)
    const side = sideBySide(el)
    const meta = { el, text: el.tagName === 'P', after: /avoid/.test(s.breakAfter) || /^H[1-6]$/.test(el.tagName), before: /avoid/.test(s.breakBefore) }
    if (leaf) push({ ...meta, text: meta.text && !side })
    else if (el.matches('.sgrid.yset') && h <= LIMIT && !grp) {
      // a year's section is held together (its words, numbers and chart on
      // one page) but, unlike a block kept whole, can still be cut between
      // its pieces when keeping it whole would leave a page a third empty
      opened.push(el)
      grp = el
      for (const c of el.children) walk(c)
      grp = null
    }
    else if ((WHOLE.has(el.tagName) || keep || side) && h <= LIMIT) push(meta)
    else if (side && /grid/.test(s.display) && !(s.columnCount !== 'auto' && parseInt(s.columnCount, 10) > 1)) {
      // a grid taller than a page breaks between its rows: each row is a piece
      opened.push(el)
      const rows = []
      for (const k of [...el.children].filter(visible)) {
        const t = top(k), row = rows.find((r) => Math.abs(r.t - t) < 3)
        if (row) row.els.push(k); else rows.push({ t, els: [k] })
      }
      rows.sort((x, y) => x.t - y.t)
      for (const r of rows) push({ el: r.els[0], rowEls: r.els })
    }
    else if (side || el.tagName.toLowerCase() === 'svg') push({ ...meta, tall: true })
    else {
      opened.push(el)
      for (const c of el.children) walk(c)
    }
    if (/page/.test(s.breakAfter)) pending = true
  }
  for (const c of root.children) walk(c)
  for (const el of opened) el.style.breakInside = 'auto'

  // small labels and titles stay with what follows them; a note that must not
  // be cut from what comes before it stays with that
  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i]
    const h = box(a.el).height
    if (!a.bleed && !a.before && (a.after || (h < 34 && !a.text))) a.glueNext = true
    if (a.before && i > 0) atoms[i - 1].glueNext = true
  }
  const units = []
  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i]
    const u = units[units.length - 1]
    const z = u && u.atoms[u.atoms.length - 1]
    const held = z && a.grp && a.grp === z.grp && abot(a) - top(u.atoms[0].el) <= LIMIT
    if (u && !a.forced && !a.bleed && !u.bleed && !a.rowEls && ((z.glueNext && abot(a) - top(u.atoms[0].el) <= LIMIT * 0.45) || held)) u.atoms.push(a)
    else units.push({ atoms: [a], forced: a.forced, bleed: a.bleed })
  }

  // the outermost block that starts with this piece: a page that starts at
  // the piece starts with that block
  const outer = (el) => {
    let e = el
    while (e.parentElement && e.parentElement !== root) {
      const p = e.parentElement
      if ([...p.children].find((k) => visible(k)) !== e) break
      e = p
    }
    return e
  }
  // after a forced break (a chapter opening) the block keeps its top margin
  const startOf = (el) => { const e = outer(el); return top(e) - Math.max(0, px(cs(e).marginTop)) }
  const prevVisible = (e) => { let p = e.previousElementSibling; while (p && !visible(p)) p = p.previousElementSibling; return p }
  // start a new page at this unit. In plain block flow a forced break does
  // it; inside a flex or grid block (where Chrome does not honour every
  // forced break) an empty block fills the rest of the page instead. Margins
  // at the top of the new page are set to nothing, as print would drop them.
  const carryOver = (u, at) => {
    const e = outer(first(u))
    for (let x = first(u); x && x !== root; x = x.parentElement) { x.style.marginTop = '0px'; if (x === e) break }
    const pd = cs(e.parentElement).display
    if (/^(block|flow-root|list-item)$/.test(pd)) { e.style.breakBefore = 'page'; return top(e) }
    const fill = document.createElement('div')
    fill.className = 'bk-fill'
    fill.setAttribute('aria-hidden', 'true')
    fill.style.cssText = 'display:block;margin:0;padding:0;border:0;break-inside:avoid;grid-column:1/-1;flex:none;height:0'
    e.parentElement.insertBefore(fill, e)
    fill.style.height = `${Math.max(0, at - 1 - top(e))}px`
    return top(e)
  }
  // the room a page has once every piece on it is placed
  const lines = (p) => {
    const r = document.createRange(); r.selectNodeContents(p)
    const rows = []
    for (const q of r.getClientRects()) {
      if (q.height < 2) continue
      const t = q.top + Y(), b = q.bottom + Y()
      const row = rows.find((x) => Math.abs(x.t - t) < 4)
      if (row) { row.b = Math.max(row.b, b) } else rows.push({ t, b })
    }
    return rows.sort((a, b) => a.t - b.t)
  }
  const charts = (u) => u.atoms.flatMap((a) => [...(WHOLE.has(a.el.tagName) && a.el.tagName.toLowerCase() === 'svg' ? [a.el] : []), ...a.el.querySelectorAll('svg, img, canvas')])
    .filter((c) => visible(c) && box(c).height > 60 && !c.closest('svg *'))
    .filter((c, i, all) => !all.some((o) => o !== c && o.contains(c)))

  // ---- 2. the pages -------------------------------------------------------
  const pages = [] // { start, units: [], end, kind }
  let page = null
  const open = (start, u, kind = 'flow') => { page = { start, units: u ? [u] : [], kind, key: u ? u.atoms[0].idx : -1 }; pages.push(page); LIMIT = pageH - safety - (tight[page.key] || 0) }
  const last = (u) => u.atoms[u.atoms.length - 1].el
  const first = (u) => u.atoms[0].el
  // where a unit really ends on the page: blocks that close right after it
  // keep their bottom padding and border on this page too
  const lastVisible = (p) => { const k = [...p.children].filter(visible); return k[k.length - 1] }
  const endOf = (u) => {
    const a = u.atoms[u.atoms.length - 1]
    let x = alast(a), b = abot(a)
    while (x.parentElement && x.parentElement !== root && lastVisible(x.parentElement) === x && !(u.next && x.parentElement.contains(u.next))) { x = x.parentElement; b = Math.max(b, bottom(x)) }
    return b
  }
  const used = (pg) => (pg.units.length ? endOf(pg.units[pg.units.length - 1]) - pg.start : 0)

  // share the room left at the foot of a page between its pieces, in
  // proportion to the space already between them, so the page ends on the
  // bottom line without one gap opening wide
  const justify = (pg, room) => {
    if (pg.units.length < 2 || room < 6) return
    const gaps = []
    for (let i = 1; i < pg.units.length; i++) {
      const a = pg.units[i - 1].atoms[pg.units[i - 1].atoms.length - 1], b = first(pg.units[i])
      gaps.push({ el: b, g: Math.max(8, top(b) - abot(a)) })
    }
    // space is not opened up inside a tinted panel, where it would show as
    // an empty coloured block
    const tinted = (el) => { for (let x = el.parentElement; x && x !== root; x = x.parentElement) { const bg = cs(x).backgroundColor; if (bg && bg !== 'transparent' && bg !== 'rgb(255, 255, 255)' && !/rgba\(.*,\s*0\)$/.test(bg)) return true } return false }
    if (gaps.some((x) => !tinted(x.el))) for (const x of gaps) if (tinted(x.el)) x.g = 0
    const total = gaps.reduce((t, x) => t + x.g, 0)
    if (total <= 0) return
    // half the room is shared evenly and half by the size of each gap, and no
    // gap opens by more than CAP: one wide hole in the middle of a page reads
    // worse than a little room left at its foot
    const CAP = 56
    const live = gaps.filter((x) => x.g)
    for (const x of gaps) {
      if (!x.g) { x.add = 0; continue }
      x.add = Math.min(CAP, room * (0.5 / live.length + (0.5 * x.g) / total))
      x.el.style.marginTop = `${px(cs(x.el).marginTop) + x.add}px`
    }
    // margins can fold into each other: measure and correct once
    const over = used(pg) - LIMIT
    if (over > 0.5) {
      const sum = gaps.reduce((t, x) => t + x.add, 0) || 1
      for (const x of gaps) if (x.add) x.el.style.marginTop = `${Math.max(0, px(x.el.style.marginTop) - (over * x.add) / sum)}px`
    }
  }

  const shrink = (u, need) => {
    // the charts of this unit and of the units already on the page share the
    // easing, so no one chart is drawn much smaller than its neighbours
    const cs_ = [u, ...page.units.filter((x) => !x.cont)].flatMap(charts)
    if (!cs_.length) return false
    const before = cs_.map((c) => c.style.zoom)
    for (let z = 0.97; z >= minZoom - 1e-6; z -= 0.03) {
      cs_.forEach((c) => { c.style.zoom = String(z) })
      if (endOf(u) - page.start <= LIMIT) return true
    }
    cs_.forEach((c, i) => { c.style.zoom = before[i] })
    return false
  }

  units.forEach((u, i) => { u.next = units[i + 1] ? units[i + 1].atoms[0].el : null })
  const report = { short: [], split: 0, shrunk: 0, justified: 0, tall: 0, floated: 0, sunk: 0, kept: 0, plates: 0 }
  // finish a page that ends because the next piece does not fit: it is evened
  // out to the bottom line
  const closePage = (pg) => {
    let room = LIMIT - used(pg)
    // the front and back matter set their own page (prose on the golden
    // section, the title, the edition page, the contents, the author page):
    // a short page there is left as set, never spread out like a plate
    const f0 = pg.units[0] && !pg.units[0].cont && first(pg.units[0])
    if (f0 && f0.closest('.bk-prose, .bk-edition, .bk-title, .bk-toc, .bk-contact, .bk-methods, .bk-design, .bk-notes')) return
    if (room > 0 && room <= pageH * maxShare) { justify(pg, room); report.justified++ } else if (room > pageH * maxShare) {
      // a page that cannot be filled keeps its pieces from the top, the way
      // the page reads; the gaps between them may open to at most twice
      // their size, and the rest of the room stays at the foot of the page
      // (spreading the pieces over the whole page left wide holes between them)
      if (pg.units.length > 1) {
        let g = 0
        for (let k = 1; k < pg.units.length; k++) { const a = pg.units[k - 1].atoms[pg.units[k - 1].atoms.length - 1], b = first(pg.units[k]); g += Math.max(8, top(b) - abot(a)) }
        justify(pg, Math.min(room, g))
      }
      pg.plate = true
      report.plates++
      pg.short = LIMIT - used(pg)
    }
  }
  // a reading note stays under its own chart, so it never floats up
  const FLOAT = '.bk-story, .slesson, .fieldnote'
  // A bound book opens with the title page and each part on a right-hand
  // (odd) page, and ends with the back cover on a left-hand page, with the
  // page count a multiple of four (the sheets a printer folds). Where the
  // flow would put one of these on the wrong side, a blank page goes before it.
  const RECTO = '.bk-title, .bk-part'
  const blank = (before) => {
    const b = document.createElement('div')
    b.className = 'bk-blank'
    b.setAttribute('aria-hidden', 'true')
    b.style.cssText = 'display:block;break-before:page;break-after:page;height:2px;margin:0;padding:0;border:0'
    before.parentElement.insertBefore(b, before)
    if (page) page.end = 'chapter'
    page = null
    pages.push({ start: top(b), units: [], kind: 'blank' })
    report.blanks = (report.blanks || 0) + 1
  }
  for (let i = 0; i < units.length; i++) {
    const u = units[i]
    if (u.forced || u.bleed) {
      const e = outer(first(u))
      if ((e.matches(RECTO) || first(u).closest(RECTO)) && pages.length % 2 === 1) blank(e)
      if (e.matches('.bk-back') || first(u).closest('.bk-back')) while ((pages.length + 1) % 4 !== 0) blank(e)
    }
    if (u.bleed) { if (page) page.end = 'chapter'; page = null; pages.push({ start: top(first(u)), units: [u], kind: 'bleed' }); continue }
    if (!page || u.forced) {
      if (page && u.forced) {
        page.end = 'chapter'
      }
      open(startOf(first(u)), u)
      if (u.atoms.some((a) => a.tall)) report.tall++
      continue
    }
    const fits = () => endOf(u) - page.start <= LIMIT
    if (fits()) { page.units.push(u); continue }
    // a paragraph (alone, or under its title) splits between lines
    const tail = u.atoms[u.atoms.length - 1]
    if (tail.text) {
      const ls = lines(tail.el)
      const room = page.start + pageH - 0.5
      let k = -1
      for (let j = 0; j < ls.length; j++) if (ls[j].b <= room) k = j
      if (k >= 1 && ls.length - (k + 1) >= 2) {
        tail.el.style.orphans = '2'; tail.el.style.widows = '2'
        page.units.push(u)
        report.split++
        page = { start: ls[k + 1].t, units: [], kind: 'flow', key: 'c' + tail.idx }; pages.push(page); LIMIT = pageH - safety - (tight[page.key] || 0)
        // the rest of the paragraph is on the new page: carry its bottom
        page.units.push({ atoms: [tail], cont: true })
        continue
      }
    }
    // a chart that nearly fits is drawn a little smaller
    if (shrink(u, endOf(u) - page.start - LIMIT)) { page.units.push(u); report.shrunk++; continue }
    // a side note a little further on (how to read a chart, the story, a
    // lesson) that fits the room left is brought up to fill it, as a
    // typesetter floats a box; the piece that did not fit goes overleaf
    {
      const gap = LIMIT - used(page)
      const ob = outer(first(u))
      let moved = false
      if (gap > pageH * 0.12) {
        for (let j = i + 1; j < Math.min(units.length, i + 6); j++) {
          const c = units[j]
          if (c.forced || c.bleed) break
          const oc = outer(first(c))
          if (!oc.matches(FLOAT) || oc.parentElement !== ob.parentElement) continue
          if (!c.atoms.every((x) => oc.contains(x.el))) continue
          const h = endOf(c) - top(oc) + Math.max(0, px(cs(oc).marginTop))
          if (h > gap) continue
          ob.parentElement.insertBefore(oc, ob)
          units.splice(j, 1); units.splice(i, 0, c)
          units.forEach((x, k) => { x.next = units[k + 1] ? units[k + 1].atoms[0].el : null })
          report.floated++
          moved = true
          break
        }
      }
      if (moved) { i--; continue }
    }
    // a run of pieces held together (a title, its statement, its numbers and
    // the chart they lead to) that would leave this page more than a third
    // empty is cut between two of its pieces instead: the part that fits
    // stays here, so long as it ends on something of substance (never on a
    // title or a small label) and the next piece is not a note that belongs
    // with it
    // (titles and labels waiting at the foot for this run count as free room:
    // they would go over with it, so the page would be left that empty)
    let freeAt = used(page)
    for (let q = page.units.length - 1; q >= 1; q--) {
      const pu = page.units[q], la = !pu.cont && !pu.cut && pu.atoms[pu.atoms.length - 1]
      if (!la || !(la.glueNext || /^H[1-6]$/.test(la.el.tagName) || /__n\b|__k\b|-head|__head|__t\b/.test(String(la.el.className)))) break
      freeAt = endOf(page.units[q - 1]) - page.start
    }
    if (u.atoms.length > 1 && LIMIT - freeAt > pageH * maxShare) {
      let k = -1
      const headish = (a) => /^H[1-6]$/.test(a.el.tagName) || /__head|__k\b|__t\b|-head|__n\b/.test(String(a.el.className)) || (box(a.el).height < 34 && !a.text)
      // first a cut between pieces that may part; failing that, after a
      // statement or a row of numbers that would rather stay with its chart,
      // if that fills the page well (never after a title or a label)
      for (const strict of [true, false]) {
        for (let j = u.atoms.length - 2; j >= 0; j--) {
          const a = u.atoms[j], nx = u.atoms[j + 1]
          if (nx.before || headish(a) || (strict && a.after)) continue
          if (abot(a) - page.start > LIMIT) continue
          if (!strict && LIMIT - (abot(a) - page.start) > pageH * maxShare) break
          k = j
          break
        }
        if (k >= 0) break
      }
      if (k >= 0) {
        const u1 = { atoms: u.atoms.slice(0, k + 1), forced: u.forced, cut: true }, u2 = { atoms: u.atoms.slice(k + 1) }
        u1.next = first(u2); u2.next = u.next
        if (endOf(u1) - page.start <= LIMIT) {
          units.splice(i, 1, u1, u2)
          page.units.push(u1)
          report.cut = (report.cut || 0) + 1
          continue
        }
      }
    }
    // a title or label left at the foot of the page goes over with the piece
    // it introduces
    {
      // the titles and labels at the foot (a year's number, then its section
      // title) go over together; a piece cut to fill this page stays
      let m = 0, hh = 0
      for (let q = page.units.length - 1; q >= 1; q--) {
        const pu = page.units[q]
        const la = !pu.cont && pu.atoms[pu.atoms.length - 1]
        const head = la && !pu.cut && (la.glueNext || /^H[1-6]$/.test(la.el.tagName) || /__n\b|__k\b|-head|__head|__t\b/.test(String(la.el.className)))
        if (!head) break
        const h = endOf(pu) - top(first(pu))
        if (hh + h >= 260) break
        hh += h; m++
      }
      if (m > 0) {
        const moved = page.units[page.units.length - m]
        page.units.splice(page.units.length - m, m)
        closePage(page)
        open(carryOver(moved, page.start + pageH + 1), moved)
        i -= m // the rest of the moved pieces, then u, are placed again on the new page
        report.kept++
        continue
      }
    }
    // otherwise it starts the next page, and this page is evened out
    closePage(page)
    open(carryOver(u, page.start + pageH + 1), u)
  }

  // ---- 3. page numbers ----------------------------------------------------
  pages.forEach((pg, n) => { pg.n = n + 1 })
  // for the check after printing: a tiny mark at the head of every page
  if (mark) {
    for (const pg of pages) {
      if (!pg.units[0] || pg.units[0].cont) continue
      // an empty block of no height at the very top of the page's first
      // block: it moves nothing (margins pass through it) and its tiny text
      // shows which page it landed on
      const e = pg.kind === 'bleed' ? first(pg.units[0]) : outer(first(pg.units[0]))
      if (!/^(block|flow-root|list-item)$/.test(cs(e).display)) continue
      const m = document.createElement('div')
      m.className = 'bk-mk'
      m.textContent = `@@P${pg.n}@@`
      m.style.cssText = 'display:block;height:0;margin:0;padding:0;border:0;overflow:visible;font:2px/0 sans-serif;color:#fefefe;white-space:nowrap'
      e.insertBefore(m, e.firstChild)
    }
  }
  const pageOf = (el) => {
    const t = top(el)
    let n = 1
    for (const pg of pages) if (pg.start <= t + 1) n = pg.n
    return n
  }
  for (const a of document.querySelectorAll('.bk-toc__list a')) {
    const el = a.dataset.target ? document.getElementById(a.dataset.target) : null
    if (!el) continue
    let s = a.querySelector('.bk-toc__pg')
    if (!s) { s = document.createElement('span'); s.className = 'bk-toc__pg'; a.appendChild(s) }
    s.textContent = String(pageOf(el))
  }
  for (const pg of pages) {
    if (pg.short && pg.end !== 'chapter') report.short.push({ plate: !!pg.plate, page: pg.n, room: Math.round(pg.short), first: (pg.units[0] && first(pg.units[0]).textContent || '').trim().slice(0, 60) })
  }
  report.pages = pages.length
  report.keys = pages.map((pg) => pg.key)
  // a line of plain text that opens each page, to find the page in the print
  const keyText = (pg) => {
    if (!pg.units[0] || pg.units[0].cont) return ''
    for (const u of pg.units) for (const a of u.atoms) for (const x of (a.rowEls || [a.el])) {
      const cands = [x, ...x.querySelectorAll('p, h1, h2, h3, h4, li, dd, dt, figcaption')].filter((e) => /^(P|H[1-4]|LI|DD|DT|FIGCAPTION)$/.test(e.tagName) && !e.closest('svg'))
      for (const e of cands) { const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t.length >= 16) return t }
    }
    return ''
  }
  report.keyText = pages.map(keyText)
  report.list = pages.map((pg) => ({ n: pg.n, kind: pg.kind, start: Math.round(pg.start), used: Math.round(used(pg)), units: pg.units.map((u) => ({ t: Math.round(top(first(u))), b: Math.round(bottom(last(u))), n: u.atoms.length, tag: u.atoms.map((a) => a.el.tagName + '.' + String(a.el.className).split(' ')[0] + (a.text ? '*' : '') + (a.glueNext ? '+' : '')).join(' '), x: first(u).textContent.replace(/\s+/g, ' ').trim().slice(0, 30) })), first: (pg.units[0] ? (pg.units[0].cont ? '(cont) ' : '') + pg.units[0].atoms.map((a) => (a.rowEls || [a.el]).map((x) => x.textContent).join(' ')).join(' ') : '').replace(/\s+/g, ' ').trim().slice(0, 80) }))
  report.units = units.length
  return report
}


// Print floors, run once the pages are cut (type and lines inside a chart do
// not change its size, so the cut stays as it is). A chart drawn smaller to fit
// its page, or one with small axis labels, can print its labels under 6 pt and
// its finest lines under a quarter point, which a press loses. Every chart
// label is brought up to at least `minPt` (never more than `cap` times its own
// size, so dense axes keep their spacing), and every line to `minLine` points.
// `k` is the print scale: one layout px prints as k × 0.75 pt.
// eslint-disable-next-line no-unused-vars
function printFloors({ k, minPt = 6.3, cap = 1.5, minLine = 0.3 }) {
  const out = { labels: 0, lines: 0 }
  const pt = (el, v) => { const svg = el.ownerSVGElement || el; const m = svg.getScreenCTM(); return v * (m ? Math.hypot(m.a, m.b) : 1) * k * 0.75 }
  for (const t of document.querySelectorAll('.book svg text')) {
    if (!t.textContent.trim() || !t.getBoundingClientRect().height) continue
    const s = getComputedStyle(t)
    const fs = parseFloat(s.fontSize)
    const p = pt(t, fs)
    if (p >= minPt - 0.05) continue
    t.style.fontSize = `${fs * Math.min(cap, minPt / p)}px`
    out.labels++
  }
  for (const e of document.querySelectorAll('.book svg path, .book svg line, .book svg polyline, .book svg polygon, .book svg rect, .book svg circle, .book svg ellipse')) {
    const s = getComputedStyle(e)
    if (s.stroke === 'none' || !s.stroke || parseFloat(s.strokeOpacity) === 0) continue
    const w = parseFloat(s.strokeWidth)
    if (!(w > 0)) continue
    // a line drawn at a fixed width still shrinks with a chart eased to fit
    let z = 1
    for (let x = e; x && x !== document.documentElement; x = x.parentElement) z *= parseFloat(getComputedStyle(x).zoom) || 1
    const scr = s.vectorEffect === 'non-scaling-stroke' ? w * z * k * 0.75 : pt(e, w)
    if (scr >= minLine - 0.01) continue
    e.style.strokeWidth = `${w * (minLine / scr)}px`
    out.lines++
  }
  return out
}

// The book's palette. The site is drawn for screens: Strava orange at full
// strength, a warm stone grey for text and rules beside the neutral greys of
// the charts, and orange tints picked one by one. On a printed page that reads
// as loud and muddled. Before the pages are cut, every colour in the book is
// brought onto one system: Strava's own orange (`accent`, #FC4C02) with its
// tints and shades, one neutral grey ramp, and one
// black. Each colour keeps its lightness, so what was light stays light and
// the charts read the same. Other hues (the mountain maps) are left as they
// are. Canvas charts are recoloured pixel by pixel the same way.
// eslint-disable-next-line no-unused-vars
function printPalette({ accent = [252, 76, 2], shade = [140, 42, 2], ink = [24, 24, 24], panel = [244, 244, 242] } = {}) {
  const W = [255, 255, 255]
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  const LA = lum([252, 76, 2]) // the site's orange, where the ramp turns
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))))
  const kind = (c) => {
    const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = (mx - mn) / 255
    let h = 0
    if (mx > mn) { h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360 }
    if (ch < 0.1 || (h >= 20 && h <= 70 && ch < 0.2 && mx > 150)) return 'grey'
    if ((h <= 32 || h >= 345) && r > g) return 'orange'
    return 'other'
  }
  const map = (c, isPanel) => {
    const k = kind(c)
    if (k === 'grey') {
      const v = Math.round(lum(c))
      return v < 40 ? ink : [v, v, v]
    }
    if (k === 'orange') {
      const l = lum(c)
      if (l >= LA) {
        const t = (255 - l) / (255 - LA)
        // a pale orange wash behind a block of text becomes a quiet grey panel
        if (isPanel && t < 0.2) return panel
        return mix(W, accent, t)
      }
      return mix(accent, shade, (LA - l) / (LA - 45))
    }
    return c
  }
  const parse = (s) => {
    // colour-mix() comes back as color(srgb r g b / a), with channels from 0 to 1
    const c = s && s.match(/^color\(srgb ([^)]+)\)$/)
    if (c) {
      const q = c[1].split(/[\s/]+/).filter(Boolean).map(Number)
      return { c: q.slice(0, 3).map((v) => Math.round(v * 255)), a: q.length > 3 ? q[3] : 1 }
    }
    const m = s && s.match(/^rgba?\(([^)]+)\)$/)
    if (!m) return null
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }
  }
  const css = (c, a) => (a < 1 ? `rgba(${c.join(', ')}, ${a})` : `rgb(${c.join(', ')})`)
  const PROPS = [['color', 'color'], ['backgroundColor', 'background-color'], ['borderTopColor', 'border-top-color'], ['borderRightColor', 'border-right-color'], ['borderBottomColor', 'border-bottom-color'], ['borderLeftColor', 'border-left-color'], ['fill', 'fill'], ['stroke', 'stroke'], ['stopColor', 'stop-color'], ['outlineColor', 'outline-color'], ['textDecorationColor', 'text-decoration-color']]
  const out = { changed: 0, canvases: 0 }
  const els = [document.documentElement, document.body, ...document.querySelectorAll('.book, .book *')]
  const plan = []
  for (const el of els) {
    const s = getComputedStyle(el)
    for (const [js, prop] of PROPS) {
      const v = s[js]
      const p = parse(v)
      if (!p || p.a === 0) continue
      const isPanel = js === 'backgroundColor' && !(el instanceof SVGElement)
      // a see-through colour is judged as it shows on white paper
      const seen = p.a < 1 ? mix(W, p.c, p.a) : p.c
      const n = map(seen, isPanel)
      if (n.every((x, i) => x === seen[i])) continue
      plan.push([el, prop, css(n, 1)])
    }
  }
  for (const [el, prop, v] of plan) { el.style.setProperty(prop, v, 'important'); out.changed++ }
  for (const cv of document.querySelectorAll('.book canvas')) {
    try {
      const ctx = cv.getContext('2d')
      const img = ctx.getImageData(0, 0, cv.width, cv.height)
      const d = img.data, memo = new Map()
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue
        const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]
        let n = memo.get(key)
        if (!n) { n = map([d[i], d[i + 1], d[i + 2]], false); memo.set(key, n) }
        d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]
      }
      ctx.putImageData(img, 0, 0)
      out.canvases++
    } catch { /* a canvas that cannot be read keeps its colours */ }
  }
  return out
}

// Columns that end level. A block of words beside a chart (or a table beside
// its notes) is set in two columns; on the site the split is fixed, so the
// two columns often end at different heights. In the book each such block is
// tried at splits from `lo` to `hi` of the width, and keeps the split at which
// both columns end closest to level (words grow shorter as their column
// widens, a chart grows taller). Run before the pages are cut.
// eslint-disable-next-line no-unused-vars
async function balanceColumns({ sel = '.mtn-scene, .yset__grid, .ev-file, .ev-show, .ydh__cols, .bk-notes__cols', lo = 0.36, hi = 0.64, step = 0.02, min = 14 } = {}) {
  const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const vis = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.position !== 'absolute' && e.getBoundingClientRect().width > 2 }
  const out = { tried: 0, set: 0, before: 0, after: 0 }
  for (const el of document.querySelectorAll('.book ' + sel.split(',').join(', .book '))) {
    if (getComputedStyle(el).display !== 'grid') continue
    // the one row of the block that holds two columns (a title may run across above)
    const rows = []
    for (const k of [...el.children].filter(vis)) {
      const t = k.getBoundingClientRect().top, row = rows.find((x) => Math.abs(x.t - t) < 4)
      if (row) row.k.push(k); else rows.push({ t, k: [k] })
    }
    const two = rows.filter((x) => x.k.length === 2)
    if (two.length !== 1 || rows.some((x) => x.k.length > 2)) continue
    const [a, b] = two[0].k
    // measure each column at its own height, not stretched to the other
    const saved = { ai: el.style.alignItems, gtc: el.style.gridTemplateColumns, ja: a.style.justifyContent, jb: b.style.justifyContent }
    el.style.alignItems = 'start'; a.style.justifyContent = 'flex-start'; b.style.justifyContent = 'flex-start'
    const diff = () => { const ha = a.getBoundingClientRect().height, hb = b.getBoundingClientRect().height; return ha - hb }
    await wait()
    const d0 = diff()
    out.tried++
    if (Math.abs(d0) < min) { Object.assign(el.style, { alignItems: saved.ai }); a.style.justifyContent = saved.ja; b.style.justifyContent = saved.jb; continue }
    out.before += Math.abs(d0)
    // the current split, as a share of the two columns' widths
    const wa = a.getBoundingClientRect().width, wb = b.getBoundingClientRect().width
    const f0 = wa / (wa + wb)
    let best = { f: f0, d: d0 }
    for (let f = lo; f <= hi + 1e-9; f += step) {
      el.style.gridTemplateColumns = `minmax(0, ${f.toFixed(3)}fr) minmax(0, ${(1 - f).toFixed(3)}fr)`
      await wait()
      const d = diff()
      // a closer finish wins; between near-equal finishes, the split nearer half and half
      if (Math.abs(d) + Math.abs(f - 0.5) * 20 < Math.abs(best.d) + Math.abs(best.f - 0.5) * 20) best = { f, d }
    }
    el.style.gridTemplateColumns = best.f === f0 ? saved.gtc : `minmax(0, ${best.f.toFixed(3)}fr) minmax(0, ${(1 - best.f).toFixed(3)}fr)`
    await wait()
    const hmax = Math.max(a.getBoundingClientRect().height, b.getBoundingClientRect().height)
    el.style.alignItems = saved.ai; a.style.justifyContent = saved.ja; b.style.justifyContent = saved.jb
    // when no split brings them close (a few lines of words beside a tall
    // chart), the two are set one above the other, each the full width
    if (Math.abs(best.d) > Math.max(120, hmax * 0.35)) {
      el.style.gridTemplateColumns = 'minmax(0, 1fr)'
      el.style.gridTemplateAreas = 'none'
      for (const k of [a, b]) { k.style.gridArea = 'auto'; k.style.gridColumn = '1 / -1' }
      out.stacked = (out.stacked || 0) + 1
      ;(out.which = out.which || []).push(String(el.className).split(' ')[0] + ': ' + el.textContent.replace(/\s+/g, ' ').trim().slice(0, 30))
      out.before -= Math.abs(d0)
      continue
    }
    if (best.f !== f0) out.set++
    out.after += Math.abs(best.d)
  }
  await wait()
  out.before = Math.round(out.before); out.after = Math.round(out.after)
  return out
}
