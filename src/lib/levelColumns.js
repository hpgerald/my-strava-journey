// Words beside a picture must start and end on the same lines. CSS does most of
// it: the two columns stretch to one height, the key numbers sit at the foot of
// the words and the caption at the foot of the picture. What CSS cannot fix is
// a picture much taller than its words with nothing at their foot (or words
// much longer than the picture). Such a block is set one above the other
// instead: the words across the full width, the picture under them.
//
// Measured once the charts have drawn, again when the window changes width and
// whenever a block's content changes (a new year on Year in Sport).

const GAP = 24 // px two column ends may differ by
const BLOCKS = [
  // a year's section: its words, its picture, and the key numbers under the words
  { sel: '.yset__grid', words: ':scope > .yset__words', fig: ':scope > .yset__fig', foot: '.yset__facts', stack: 'yset__grid--wide', skip: (el) => el.classList.contains('yset__grid--wide') && !el.dataset.lvStack },
  // a finding with its numbers beside it: when one is much taller than the other,
  // the words go across the full width and the numbers sit in one row under them
  { sel: '.sgrid:not(.ev-board):not(.yset):not(.sgrid--sticky):not(.sgrid--feature):has(> .odds, > .sgrid__lead > .odds)', words: ':scope > .sgrid__statement, :scope > .sgrid__lead > .sgrid__statement', fig: ':scope > .odds, :scope > .sgrid__lead > .odds', foot: null, stack: 'sgrid--flat', skip: () => false },
  // a mountain scene: its words and its figure
  { sel: '.mtn-scene', words: '.mtn-scene__head', fig: ':scope > .mtn-scene__fig', foot: null, stack: 'mtn-scene--stack', skip: (el) => el.classList.contains('mtn-scene--text') },
]

const keyOf = (el) => `${Math.round(window.innerWidth)}|${(el.closest('section, .mtn-scene') || el).querySelector('h2')?.textContent || ''}|${el.textContent.length}`

function level(root) {
  if (!root || !window.matchMedia('(min-width: 64rem)').matches) return
  for (const b of BLOCKS) {
    root.querySelectorAll(b.sel).forEach((el) => {
      if (el.closest('.book')) return
      // a block set by this script whose own class React has since reset
      if (el.dataset.lvStack && !el.classList.contains(b.stack)) { delete el.dataset.lvStack; delete el.dataset.lvKey }
      if (b.skip(el)) return
      const key = keyOf(el)
      if (el.dataset.lvKey === key) return
      // undo an earlier decision, then measure each column at its own height
      if (el.dataset.lvStack) { el.classList.remove(b.stack); delete el.dataset.lvStack }
      const words = el.querySelector(b.words), fig = el.querySelector(b.fig)
      if (!words || !fig) return
      el.classList.add('lv-measure')
      const w = words.getBoundingClientRect(), f = fig.getBoundingClientRect()
      el.classList.remove('lv-measure')
      if (w.height < 2 || f.height < 2) return // not drawn yet
      if (f.left < w.left + 10) return // already one above the other
      const hasFoot = b.foot && (words.querySelector(b.foot) || el.querySelector(':scope > .yset__facts--row'))
      const figTaller = f.height - w.height > GAP && !hasFoot
      const wordsMuchTaller = w.height - f.height > 120 && w.height > f.height * 1.8
      if (figTaller || wordsMuchTaller) { el.classList.add(b.stack); el.dataset.lvStack = '1' }
      el.dataset.lvKey = keyOf(el)
    })
  }
}

// Text set in two columns must fill them: a short text in two columns leaves
// the second hanging. Below about seven full lines it runs across the width in
// one column instead (CSS: [data-cols="1"]).
const COLS = '.yset__grid--wide > .yset__words, .yset__grid--side > .yset__words > .yset__ps, .sgrid > .sgrid__statement, .sgrid > .sgrid__lead > .sgrid__statement, .mtn-scene--stack .mtn-scene__head, .voice__body'
function cols(root) {
  root.querySelectorAll(COLS).forEach((el) => {
    if (el.closest('.book')) return
    const ps = el.matches('.yset__words, .yset__ps') ? [...el.querySelectorAll(':scope > .yset__p')] : [el]
    const n = ps.reduce((t, p) => t + p.textContent.trim().length, 0)
    const v = n >= 560 ? '2' : '1'
    if (el.dataset.cols !== v) el.dataset.cols = v
  })
}

export function watchLevel(root) {
  if (!root || typeof window === 'undefined') return () => {}
  let t = 0
  const run = (ms = 250) => { clearTimeout(t); t = setTimeout(() => { cols(root); level(root) }, ms) }
  cols(root)
  const timers = [900, 2000, 4000].map((ms) => setTimeout(() => { cols(root); level(root) }, ms))
  const mo = new MutationObserver(() => run(400))
  mo.observe(root, { childList: true, subtree: true })
  const onResize = () => run(300)
  window.addEventListener('resize', onResize)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => run(100))
  return () => { mo.disconnect(); window.removeEventListener('resize', onResize); clearTimeout(t); timers.forEach(clearTimeout) }
}
