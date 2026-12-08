# Showing Up: the book's design system

The book is printed from the site's own pages (`#/book/full`, and
`#/book/<year>/full` for the year books) by `scripts/book_pdf.mjs`, then
finished by `scripts/book_finish.py`. These are the rules it follows. The
styles live in `src/styles/book.css` (the print section and the "book as a
book" section at its end) and `src/styles/print-fonts.css`.

## Sheet and grid

* **Trim:** A4, 210 x 297 mm. The screen PDF is A4 to the edge; the print copy
  (`--print`) adds 3 mm bleed on every side and records TrimBox and BleedBox.
* **Text block:** 180 x 265 mm on every page. Margins are mirrored for binding:
  inner 18 mm, outer 12 mm, top 15 mm, foot 17 mm (`@page :left`, `@page :right`).
  Page 1 is a right-hand page.
* **Layout width:** the page is laid out 878 px wide and printed at a scale of
  0.7745, so the sheet still reads as a desktop width to the page's width
  queries (64 rem) while the type prints about 9 % larger than before.
* **Columns:** the site's grid: two columns for words beside a chart (half and
  half), a 1 : 1.618 split where a chapter opens, six even places for a row of
  numbers. Long prose in the book runs in two columns.
* **Bleed pages:** the cover, the five part openers and the back cover. Their
  colour reaches every edge; nothing that matters sits outside the text block.

## Type

Two families, both under the SIL Open Font License:

* **Archivo** for display: titles, part and chapter numbers, numbers in rows.
* **Inter** for everything else: body, notes, labels, heads and folios.

In print both are set from their static cuts (`@fontsource/inter`,
`@fontsource/archivo`), which embed as TrueType. The masthead (cover and
title-page title) keeps the variable Archivo for its slightly narrow width.
Arrows and superscripts, missing from the Latin cuts, fall back to a TrueType
face of the printing machine (DejaVu Sans, Segoe UI), never a CFF face.

| Style | Face | Size at print |
|---|---|---|
| Book title (title page) | Archivo 800 | about 89 pt, fitted to the text block |
| Part title / numeral | Archivo 700 / 800 | 62 pt / 163 pt |
| Chapter number / title | Archivo 800 / 700 | 100 pt / 38 pt |
| Section title | Archivo 600 | 24 pt |
| Lead (statement under a section title) | Inter 400 | 12.5 pt |
| Body (every story, every section) | Inter 400 | 10 pt, leading 1.5 |
| Reference text (annexes, case files) | Inter 400 | 8.8 pt |
| Prose pages (prologue, epilogue, how to read) | Inter 400, lead in Archivo | 13 pt, lead 18.7 pt |
| Big numbers in a row | Archivo 600 | 18 to 24 pt |
| Reading notes, captions | Inter 400 | 8 pt |
| Number labels | Inter 400 | 7.5 to 8 pt |
| Chart titles (kickers) | Inter 600 caps, tracked | 7.5 pt |
| Axis labels | Inter 400 | about 7 pt |
| Running head | Inter 400, grey | 7.6 pt |
| Folio | Inter 600 | 7.6 pt |

No essential text is set under about 7.5 pt (`--fs-2xs: 13px`,
`--fs-xs: 13.5px` in print). Paragraphs keep at least two lines on each side
of a page break; titles stay with what follows them.

## Colour

* **Ink** #111111 for text and the main marks; a grey scale for context.
* **Strava orange** (#FC4C02, and a darker ink #B23400 for small orange text)
  marks the thing a section is about, and the part openers. Orange is never
  the only signal: every orange mark is also named, labelled or set apart.
* Black on orange and orange on white pass WCAG AA for large text; small
  orange text uses the darker ink.
* The PDF is RGB. Convert to CMYK only with the printer's own profile; the
  orange is a strong process colour (about 0 / 80 / 100 / 0) and holds well.

## Page types

| Type | Used for | Rules |
|---|---|---|
| Cover | page 1 | Radial record of every day, title at the foot. No folio. |
| Title page | page 2 | Title on the golden section, subtitle, author. No folio. |
| Edition page | page 3 | Edition, numbers, privacy, book, type; rights at the foot. No folio. |
| Contents | page 4 | Front matter, five parts with their chapters, back matter, with page numbers. |
| Prose page | how to read, prologue, epilogue | One column of larger text on the golden section. |
| Part opener | 5 parts | Orange to the edge: part word, numeral, title, one line, its chapters. No folio. |
| Chapter opener | 14 chapters | Large number, title, the opening essay in two columns; it may sink to the foot of its page so the chapter starts on the next. Folio, no running head. |
| Evidence page | most pages | Section title, statement, numbers, two charts with reading notes, the story. |
| Plate | a page that cannot be filled | Its pieces spread evenly top to bottom, so nothing hangs at the top of an empty page. |
| Annex | A to D | Annex label, title, lead, then a reference layout (lists, a table). |
| Author page, back cover | last two pages | Contact block on the golden section; black back cover to the edge. |

## Running heads and folios

Set by `scripts/book_finish.py` and marked as artifacts, so screen readers skip
them. Left-hand pages carry the book and the part ("Showing Up · Part four,
The Record"), right-hand pages the chapter, and the year in Year in Sport
("7 · Year in Sport · 2023"), each on the outer edge of the text block, 9.5 mm
from the top. The folio sits on the outer edge, 9 mm from the foot. Openers
carry a folio and no head; the cover, title, edition, part openers and back
cover carry neither.

## Charts in print

* Every chart is drawn as vector SVG from the data; nothing is a picture of text.
* Axis labels are one step larger in print (`text.chart-tick` 13.5 px).
* Label halos (a white stroke behind a label) are dropped in print: stroked
  text prints as Type 3, and the labels sit clear of the marks anyway.
* A chart that nearly fits a page may be drawn a little smaller, never below
  70 %, and the charts of a page are eased together.
* A reading note never moves away from its chart.
* A page that cannot be filled keeps its pieces from the top; the gaps
  between them open to at most twice their size and the rest stays at the foot.
* Under a pair of charts, a reading note says what each shows and where to
  look first, in sentence case and in grey, so it stays quieter than the story.
* How each chart was designed (the design lessons) is not printed in the story:
  it is gathered in Annex C, chapter by chapter.

## The memoir and the manual

The story runs in the first person and uses the evidence, then the detail,
then a modest reading of it. Technical material sits apart: "How to read this
book" before the prologue, the design notes in Annex C, and the statistical
methods of The Habit on Trial in Annex D.

## Accessibility and navigation

* Tagged PDF from Chromium, language English, document title shown in the
  reader's title bar, bookmarks shown on opening.
* Bookmarks follow the contents: front matter, the five parts with their
  chapters, the eight years of Year in Sport, the epilogue and the four annexes.
* All text is real text (searchable, selectable), with embedded fonts.
* Charts carry text alternatives on the site; in the book the reading notes and
  the stories give each chart's finding in words.

## Building

```
npm run build && npx vite preview --port 4173 &
node scripts/book_pdf.mjs            # the whole book, finished
node scripts/book_pdf.mjs --print    # and its 3 mm bleed copy in print/
node scripts/book_pdf.mjs --years    # one book a year
python scripts/book_audit.py public/book/showing-up-gerald-tesha.pdf > audit.md
```

The finishing step needs `pip install pymupdf fonttools brotli`; without
PyMuPDF the book prints with a plain footer instead of heads and folios.
