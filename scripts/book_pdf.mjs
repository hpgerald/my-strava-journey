// Render My Book to an A4 PDF: public/book/showing-up-gerald-tesha.pdf
//
// Builds on the running site: start `npx vite preview --port 4173` (after
// `npm run build`), then run `node scripts/book_pdf.mjs`. The page is laid out
// with print styles from the start, at the width of the A4 text block, so every
// chart is measured at the size it will print. Re-run after each data refresh
// so the download matches the site; the Print button on the page always gives
// the current figures.
import { chromium } from 'playwright-core'
import fs from 'fs'
import path from 'path'
import { execFileSync } from 'child_process'

//
// The whole book prints from #/book/full (the My Book page itself is the reader).
// With --years it renders instead one small book a year, from #/book/<year>/full,
// into public/book/showing-up-<year>.pdf (--year 2026 renders just that one).
// Re-run --year for the running year after each weekly refresh.
const BASE = process.env.BOOK_BASE || 'http://localhost:4173/'
const exe = process.env.PW_CHROMIUM || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined)
const argv = process.argv.slice(2)
const one = argv.includes('--year') ? argv[argv.indexOf('--year') + 1] : null
const JOBS = []
if (argv.includes('--years') || one) {
  const csv = fs.readFileSync('public/data/activities.csv', 'utf8').split('\n').slice(1)
  const years = [...new Set(csv.map((l) => l.slice(l.indexOf(',') + 1, l.indexOf(',') + 5)).filter((y) => /^20\d\d$/.test(y)))].sort()
  for (const y of years) if (!one || one === y) JOBS.push({ url: `${BASE}#/book/${y}/full`, out: `public/book/showing-up-${y}.pdf`, name: `${y} · Showing Up · Gerald Tesha` })
} else {
  JOBS.push({ url: process.env.BOOK_URL || `${BASE}#/book/full`, out: process.env.BOOK_OUT || 'public/book/showing-up-gerald-tesha.pdf', name: 'Showing Up · Gerald Tesha' })
}

const browser = await chromium.launch(exe ? { executablePath: exe } : {})
for (const { url: URL, out: OUT, name: NAME } of JOBS) {
// A4 is 210 mm wide; less 15 mm margins each side leaves 180 mm, about 680 px.
// The page is laid out at 960 px, where the grid keeps its desktop columns, and
// scaled down to fit (the print styles size the bleed pages with the same scale).
const SCALE = 680 / 960
// the A4 text block is 265 mm tall, which is this many layout px at the scale
const PAGE_H = (265 * 96 / 25.4) / SCALE
const load = async () => {
  // When Chrome prints this book it reads viewport units and width queries
  // against the whole sheet (210 mm at this scale, about 1121 px) while the
  // text block stays 960 px wide. The page is measured the same way: a 1121 px
  // window with the document held to 960 px, so what is measured is what prints.
  const pg = await browser.newPage({ viewport: { width: 1121, height: 1414 }, deviceScaleFactor: 2 })
  await pg.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'html{width:960px !important}'; document.head.appendChild(st) }) })
  await pg.emulateMedia({ media: 'print', reducedMotion: 'reduce' })
  await pg.goto(URL, { waitUntil: 'networkidle' })
  await pg.waitForSelector('.bk-back', { timeout: 60000 })
  await pg.evaluate(() => document.fonts.ready)
  // let every chart settle at its final state
  await pg.waitForTimeout(5000)
  await pg.evaluate((k) => { document.documentElement.classList.add('pdf-scaled'); document.documentElement.style.setProperty('--k', String(k)); window.dispatchEvent(new Event('resize')) }, SCALE)
  await pg.evaluate((t) => { document.title = t }, NAME)
  await pg.waitForTimeout(500)
  await pg.addScriptTag({ path: 'scripts/paginate.js' })
  return pg
}

// Cut the book into pages the way a typesetter would (scripts/paginate.js),
// then check the cut against Chrome's own: print it, find each planned page in
// the print by the opening words of its first piece, and give any page that
// ran over a little less room, until every planned page prints as one page.
const tight = {}
let rep = null
for (let round = 0; round < 6; round++) {
  const pg = await load()
  rep = await pg.evaluate(([h, t]) => paginate({ pageH: h, tight: t }), [PAGE_H, tight])
  const probe = OUT.replace(/\.pdf$/, '.probe.pdf')
  await pg.pdf({ path: probe, printBackground: true, preferCSSPageSize: true, scale: SCALE })
  await pg.close()
  const txt = execFileSync('pdftotext', [probe, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\f')
  fs.unlinkSync(probe)
  // find each planned page by the opening words of its first piece, in order
  const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const pagesTxt = txt.map(norm)
  const at = {}
  let cur = 0
  for (let n = 1; n <= rep.pages; n++) {
    const key = norm(rep.keyText[n - 1] || '').slice(0, 28)
    if (key.length < 12) continue
    for (const j of [cur + 1, cur + 2, cur + 3, cur + 4, cur]) if (j < pagesTxt.length && pagesTxt[j].includes(key)) { at[n] = j + 1; cur = j; break }
  }
  const over = []
  let shift = 0
  for (let n = 1; n <= rep.pages; n++) {
    if (!(n in at)) continue
    const want = n + shift
    if (at[n] > want) { // the planned page before ran onto extra pages
      let k = n - 1
      while (k > 1 && !(k in at)) k--
      over.push(k)
      shift = at[n] - n
    } else if (at[n] < want) shift = at[n] - n
  }
  const printed = txt.length - 1
  const extra = printed - rep.pages
  console.log(`  round ${round + 1}: ${rep.pages} pages planned, ${printed} printed${over.length ? `, ran over on ${over.join(', ')}` : ''}`)
  if (!over.length && extra <= 0) break
  for (const k of over) { const key = rep.keys[k - 1]; tight[key] = (tight[key] || 0) + 48 }
}
const page = await load()
rep = await page.evaluate(([h, t]) => paginate({ pageH: h, tight: t }), [PAGE_H, tight])
await page.waitForTimeout(300)
console.log(`  ${rep.pages} pages: ${rep.split} paragraphs split, ${rep.shrunk} charts eased, ${rep.justified} pages evened, ${rep.floated} notes floated, ${rep.sunk} chapter pages sunk, ${rep.plates} plates${rep.tall ? `, ${rep.tall} pieces taller than a page` : ''}`)
if (process.env.BOOK_DEBUG) fs.writeFileSync(process.env.BOOK_DEBUG, JSON.stringify(rep.list, null, 1))
for (const s of rep.short) console.log(`  page ${s.page}${s.plate ? ' set as a plate,' : ''} ${s.room}px left, starting "${s.first}"`)

const footer = `<div style="width:100%;padding:0 15mm;display:flex;justify-content:space-between;font-family:Arial,Helvetica,sans-serif;font-size:7px;letter-spacing:0.08em;text-transform:uppercase;color:#6b6b6b;"><span>${NAME.replace(/·/g, '&middot;')}</span><span class="pageNumber"></span></div>`

fs.mkdirSync(path.dirname(OUT), { recursive: true })
const opts = { printBackground: true, preferCSSPageSize: true, scale: SCALE, tagged: true, outline: true }
await page.pdf({ ...opts, path: OUT, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: footer })

// The cover, the part openers and the back cover bleed to the edge and carry no
// page number. Chromium prints the footer on every page, so when qpdf and
// pdftotext are at hand, those pages are swapped for a copy printed without it.
const has = (cmd) => { try { execFileSync('which', [cmd], { stdio: 'ignore' }); return true } catch { return false } }
if (has('qpdf') && has('pdftotext')) {
  const plain = OUT.replace(/\.pdf$/, '.plain.pdf')
  const numbered = OUT.replace(/\.pdf$/, '.numbered.pdf')
  fs.renameSync(OUT, numbered)
  await page.pdf({ ...opts, path: plain, displayHeaderFooter: false })
  const pages = execFileSync('pdftotext', ['-layout', numbered, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\f').filter((p, i, a) => i < a.length - 1 || p.trim())
  const bleed = new Set(pages.map((t, i) => (i === 0 || i === pages.length - 1 || /^\s*PART (ONE|TWO|THREE|FOUR|FIVE)\b/m.test(t) ? i + 1 : 0)).filter(Boolean))
  const args = [numbered, '--pages']
  for (let p = 1; p <= pages.length; p++) args.push(bleed.has(p) ? plain : numbered, String(p))
  args.push('--', OUT)
  execFileSync('qpdf', args)
  fs.unlinkSync(plain); fs.unlinkSync(numbered)
}
await page.close()
const mb = (fs.statSync(OUT).size / 1048576).toFixed(1)
console.log(`wrote ${OUT} (${mb} MB)`)
}
await browser.close()
