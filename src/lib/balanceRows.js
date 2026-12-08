// On a phone, a chart key or legend that wraps onto a second line must not
// leave one lonely item there. A key that wraps unevenly is laid out as a small
// grid instead: as few rows as the width allows, the same number of items in
// every row (or as close as the count lets), each column lined up under the
// one above. On wider screens the keys keep their own flow.

const PHONE = 768
const KEYS = '[class*="__key"], [class*="__legend"]'

const visible = (e) => {
  const s = getComputedStyle(e)
  if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'absolute' || s.position === 'fixed') return false
  const r = e.getBoundingClientRect()
  return r.width > 1 && r.height > 1
}

// how many items sit on each line
const rowsOf = (kids) => {
  const rows = []
  for (const k of kids) {
    const t = Math.round(k.getBoundingClientRect().top)
    const row = rows.find((x) => Math.abs(x.t - t) <= 6)
    if (row) row.n += 1; else rows.push({ t, n: 1 })
  }
  return rows.map((x) => x.n)
}

function balanceOne(el) {
  // start from the key's own flow each time
  if (el.dataset.balanced) {
    el.style.display = ''; el.style.gridTemplateColumns = ''; el.style.columnGap = ''; el.style.rowGap = ''; el.style.justifyContent = ''
    delete el.dataset.balanced
  }
  if (window.innerWidth >= PHONE) return
  const s = getComputedStyle(el)
  if (!(s.display.includes('flex') && s.flexWrap === 'wrap')) return
  const kids = [...el.children].filter(visible)
  if (kids.length < 3) return
  const rows = rowsOf(kids)
  if (rows.length < 2 || rows.every((n) => n === rows[0])) return
  const avail = el.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0)
  const w = kids.map((k) => Math.ceil(k.getBoundingClientRect().width))
  const n = kids.length
  // the most columns that fit, with each column as wide as its widest item
  const fits = (c, g) => {
    let tot = (c - 1) * g
    for (let j = 0; j < c; j++) { let m = 0; for (let i = j; i < n; i += c) m = Math.max(m, w[i]); tot += m }
    return tot <= avail
  }
  const plan = (g) => {
    let c = 1
    for (let k = n; k >= 1; k--) if (fits(k, g)) { c = k; break }
    // then the fewest rows that number needs, shared out evenly
    const r = Math.ceil(n / c)
    return { g, r, cols: Math.ceil(n / r) }
  }
  // with the key's own gap first; if that leaves rows of different lengths,
  // a tighter gap (never under 10 px) may fit one more item to a row
  let best = plan(parseFloat(s.columnGap) || 16)
  for (let g = best.g - 2; g >= 10 && n % best.cols; g -= 2) { const q = plan(g); if (q.r < best.r || (q.r === best.r && !(n % q.cols))) best = q }
  let { g: gap, cols } = best
  let tmpl = `repeat(${cols}, max-content)`
  // still a short last row over three or more rows: two rows of equal columns
  // instead, each item free to take a second line
  if (best.r >= 3 && n % cols && (avail - (Math.ceil(n / 2) - 1) * 10) / Math.ceil(n / 2) >= 80) {
    cols = Math.ceil(n / 2); gap = 10
    tmpl = `repeat(${cols}, minmax(0, 1fr))`
  }
  el.dataset.balanced = '1'
  el.style.display = 'grid'
  el.style.gridTemplateColumns = tmpl
  el.style.columnGap = `${gap}px`
  el.style.rowGap = s.rowGap
  el.style.justifyContent = 'start'
}

export function balanceRows(root) {
  root.querySelectorAll(KEYS).forEach((el) => { if (!el.closest('.book')) balanceOne(el) })
}

export function watchBalance(root) {
  if (!root || typeof window === 'undefined') return () => {}
  let t = 0
  const run = () => { clearTimeout(t); t = setTimeout(() => balanceRows(root), 150) }
  const mo = new MutationObserver(run)
  mo.observe(root, { childList: true, subtree: true })
  window.addEventListener('resize', run)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run)
  run()
  return () => { mo.disconnect(); window.removeEventListener('resize', run); clearTimeout(t) }
}
