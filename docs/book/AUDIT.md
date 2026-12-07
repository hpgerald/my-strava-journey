# Showing Up: page-by-page audit

The rebuild of December 2026 started from the 196-page A4 edition printed on
7 December 2026 (kept in git at commit `15883c3`, file
`public/book/showing-up-gerald-tesha.pdf`). Every page was rendered to
contact sheets and reviewed by eye, the front matter, openers, maps, dense
chart pages, the methods and the back matter again at 100 %. Every page was
also measured with `scripts/book_audit.py`; both tables are below, before and
after.

## What the review found

| Pages (before) | Section | What I saw | What changed |
|---|---|---|---|
| 1 | Cover | Strong radial cover; the side numbers set at 5 pt as cover art. | Kept. Its colour now reaches every edge. |
| 2 | Title and copyright | Title and a narrow legal column squeezed side by side; reads as unfinished. | Split into a title page (title on the golden section) and an edition page (edition, numbers, privacy, type, rights in one ruled list at the foot). |
| 3 | Contents | Clear, but no place for a reading note or the annexes. | Rebuilt for the new front and back matter, on one page, with page numbers. |
| 4 | Prologue | Memoir and reading instructions mixed on one page. | The instructions became their own short page, "How to read this book", before the prologue. |
| 5, 25, 38, 47, 168 | Part openers | Strong orange threshold; a white band 3 to 5 mm wide at the right and foot of the sheet. | Colour runs to every edge; a 3 mm bleed copy for print. |
| 6 to 24 | 1 The Journey | Dense pairs of charts; a "Design lesson" box under almost every pair; labels at 6.5 pt and below. | Design notes moved to Annex C; type 9 % larger; axis labels one step larger; no halos. |
| 26 to 37 | 2 to 5 The mountains | Good rhythm of maps, profiles and story; chapter openings sunk to the foot of their page by design. | Kept; larger type; running heads. |
| 39 to 46 | 6 What It Means | Clear lessons, interrupted by design boxes. | Design notes to Annex C. |
| 48 to 115 | 7 Year in Sport | Same section pattern year after year; whole sections kept on one page (plates); small labels. | Larger type and labels; the page rhythm is kept (a year reads as a set). |
| 116 to 167 | 8 to 12 Sports, Records, Where, Timeline, Goals | A design lesson box on most pages; dense two-chart rows. | Design notes to Annex C; larger type; running heads. |
| 169 to 186 | 13 The Habit on Trial | Case pages dense but structured. | Larger type. |
| 187 to 191 | Methods | Small, dense reference text inside the chapter. | Moved to Annex D, with an introduction and a readable table. |
| 192 to 196 | Epilogue, annexes, contact, back cover | Sound; Annex A's stack in a narrow column. | Annex A re-set in three columns; Annexes C and D added; back cover colour to the edge. |

Across the whole book (measured):

| Measure | Before | After |
|---|---:|---:|
| Pages | 196 | 225 |
| Characters set under 7 pt | 23.8 % | 2.7 % |
| Characters set under 6 pt | 3.2 % | 0.3 % |
| Pages with labels under 6 pt | 16 | 4 |
| Pages with a design lesson in the story | 65 | 0 |
| Pages using Type 3 fonts | 196 | 2 (the masthead face on the cover and title page) |
| Running heads | none | on every text page |
| Bookmarks | 330 raw headings, some on the wrong page | 39, following the contents |
| Document info | title only | title, author, subject, keywords, language |

The 29 added pages come from the larger type (about 20) and the two new
annexes and front-matter pages (about 10).

## Still to watch

* About 80 pages still carry a few chart labels between 6 and 7 pt, most of
  them tick labels inside charts drawn for the site at fixed sizes. Four pages
  hold text under 6 pt: the hour wheels of Year in Sport and the
  kilometre-by-kilometre grid of the Kilimanjaro Half on Goals, whose cells
  cannot hold larger figures.
* The cover and title page set the masthead in the variable Archivo, which
  prints as Type 3. PDF/X allows it; some preflight tools warn.
* The year books no longer print the design notes; they live in Annex C of

## Before: the 196-page edition of 7 December 2026

196 pages.

| Page | Section | Purpose | Body pt | Smallest pt | Text under 7 pt | Fills | Hierarchy | Typography | White space | Charts | Narrative | Print risk | Access risk | Recommendation |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|---|---|---|---|
| 1 | - | cover | 7.2 | 5.2 | 41% | 99% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 2 | - | title or edition page | 9.2 | 9.2 | 0% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 3 | Contents | front or back matter opener | 10.7 | 6.8 | 4% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 4 | Prologue | front or back matter opener | 12.2 | 6.5 | 1% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 5 | The story | part opener | 17.3 | 6.8 | 7% | 96% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 6 | 1 The Journey | chapter opener | 9.2 | 6.5 | 19% | 98% | clear | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 7 | 1 The Journey | story, evidence or reference | 9.2 | 6.2 | 7% | 98% | clear | good | composed | labels under 7 pt | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 8 | 1 The Journey | story, evidence or reference | 9.2 | 6.2 | 34% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 9 | 1 The Journey | story, evidence or reference | 7.7 | 6.5 | 22% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 10 | 1 The Journey | story, evidence or reference | 9.2 | 6.5 | 33% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 11 | 1 The Journey | story, evidence or reference | 7.7 | 6.5 | 9% | 98% | flat, small body | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 12 | 1 The Journey | story, evidence or reference | 7.7 | 5.4 | 22% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 13 | 1 The Journey | story, evidence or reference | 7.7 | 6.3 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 14 | 1 The Journey | story, evidence or reference | 9.6 | 6.2 | 39% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 15 | 1 The Journey | story, evidence or reference | 13.1 | 6.2 | 22% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 16 | 1 The Journey | story, evidence or reference | 7.7 | 6.1 | 28% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 17 | 1 The Journey | story, evidence or reference | 7.7 | 6.2 | 14% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 18 | 1 The Journey | story, evidence or reference | 9.2 | 6.3 | 19% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 19 | 1 The Journey | story, evidence or reference | 7.7 | 6.3 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 20 | 1 The Journey | story, evidence or reference | 7.7 | 5.8 | 23% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 21 | 1 The Journey | story, evidence or reference | 7.7 | 5.6 | 20% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 22 | 1 The Journey | story, evidence or reference | 7.7 | 6.5 | 22% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 23 | 1 The Journey | story, evidence or reference | 8.0 | 6.2 | 31% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 24 | 1 The Journey | story, evidence or reference | 11.4 | 6.2 | 5% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 25 | The mountains | part opener | 17.3 | 6.8 | 11% | 96% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 26 | 2 Kilimanjaro | chapter opener | 11.4 | 6.5 | 3% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 27 | 2 Kilimanjaro | story, evidence or reference | 10.7 | 6.2 | 29% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 28 | 2 Kilimanjaro | story, evidence or reference | 10.7 | 5.8 | 22% | 98% | clear | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 29 | 2 Kilimanjaro | story, evidence or reference | 10.7 | 6.2 | 8% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 30 | 3 Hanang | chapter opener | 7.7 | 6.2 | 18% | 98% | clear | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 31 | 3 Hanang | story, evidence or reference | 10.7 | 6.2 | 26% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 32 | 3 Hanang | story, evidence or reference | 10.7 | 6.2 | 36% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 33 | 4 Uluguru | chapter opener | 11.4 | 6.5 | 3% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 34 | 4 Uluguru | story, evidence or reference | 10.7 | 6.2 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 35 | 4 Uluguru | story, evidence or reference | 10.7 | 6.2 | 36% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 36 | 5 Ngong Hills | chapter opener | 10.7 | 6.2 | 22% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 37 | 5 Ngong Hills | story, evidence or reference | 10.7 | 6.2 | 34% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 38 | The lessons | part opener | 17.3 | 6.8 | 13% | 96% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 39 | 6 What It Means | chapter opener | 9.2 | 6.5 | 6% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 40 | 6 What It Means | story, evidence or reference | 9.2 | 6.5 | 14% | 98% | clear | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 41 | 6 What It Means | story, evidence or reference | 7.7 | 6.5 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 42 | 6 What It Means | story, evidence or reference | 7.7 | 6.5 | 23% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 43 | 6 What It Means | story, evidence or reference | 7.7 | 6.5 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 44 | 6 What It Means | story, evidence or reference | 7.7 | 6.5 | 23% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 45 | 6 What It Means | story, evidence or reference | 7.7 | 5.9 | 23% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 46 | 6 What It Means | story, evidence or reference | 13.1 | 6.5 | 6% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 47 | The Record | part opener | 17.3 | 6.8 | 12% | 96% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 48 | 7 Year in Sport | chapter opener | 9.2 | 6.5 | 3% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 49 | 7 Year in Sport · 2019 | story, evidence or reference | 13.1 | 6.3 | 14% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 50 | 7 Year in Sport · 2019 | story, evidence or reference | 9.9 | 6.3 | 28% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 51 | 7 Year in Sport · 2019 | story, evidence or reference | 9.9 | 6.3 | 18% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 52 | 7 Year in Sport · 2019 | story, evidence or reference | 9.9 | 5.2 | 36% | 98% | clear | weak | composed | labels under 6 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 53 | 7 Year in Sport · 2019 | story, evidence or reference | 7.7 | 6.5 | 16% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 54 | 7 Year in Sport · 2020 | story, evidence or reference | 13.1 | 6.3 | 21% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 55 | 7 Year in Sport · 2020 | story, evidence or reference | 9.9 | 6.3 | 31% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 56 | 7 Year in Sport · 2020 | story, evidence or reference | 9.9 | 6.3 | 37% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 57 | 7 Year in Sport · 2020 | story, evidence or reference | 9.9 | 5.6 | 37% | 98% | clear | weak | composed | labels under 6 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 58 | 7 Year in Sport · 2020 | story, evidence or reference | 7.7 | 6.5 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 59 | 7 Year in Sport · 2021 | story, evidence or reference | 13.1 | 6.3 | 18% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 60 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 30% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 61 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 30% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 62 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 31% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 63 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 29% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 64 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 28% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 65 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.2 | 42% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 66 | 7 Year in Sport · 2021 | story, evidence or reference | 9.9 | 6.3 | 38% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 67 | 7 Year in Sport · 2021 | story, evidence or reference | 7.7 | 6.5 | 23% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 68 | 7 Year in Sport · 2022 | story, evidence or reference | 10.3 | 6.3 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 69 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 6.3 | 32% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 70 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 5.7 | 30% | 98% | clear | weak | composed | labels under 6 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 71 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 6.3 | 26% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 72 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 6.3 | 27% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 73 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 6.3 | 34% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 74 | 7 Year in Sport · 2022 | story, evidence or reference | 6.8 | 6.2 | 47% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 75 | 7 Year in Sport · 2022 | story, evidence or reference | 9.9 | 6.3 | 40% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 76 | 7 Year in Sport · 2022 | story, evidence or reference | 7.7 | 6.5 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 77 | 7 Year in Sport · 2023 | story, evidence or reference | 10.3 | 6.3 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 78 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.3 | 27% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 79 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.3 | 24% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 80 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.3 | 25% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 81 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.3 | 33% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 82 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.2 | 40% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 83 | 7 Year in Sport · 2023 | story, evidence or reference | 9.9 | 6.3 | 36% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 84 | 7 Year in Sport · 2023 | story, evidence or reference | 7.7 | 6.5 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 85 | 7 Year in Sport · 2024 | story, evidence or reference | 10.3 | 6.3 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 86 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 23% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 87 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 29% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 88 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 25% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 89 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 28% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 90 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 34% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 91 | 7 Year in Sport · 2024 | story, evidence or reference | 6.8 | 6.2 | 47% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 92 | 7 Year in Sport · 2024 | story, evidence or reference | 9.9 | 6.3 | 40% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 93 | 7 Year in Sport · 2024 | story, evidence or reference | 10.3 | 6.5 | 25% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 94 | 7 Year in Sport · 2025 | story, evidence or reference | 13.1 | 6.3 | 19% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 95 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 32% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 96 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 21% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 97 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 30% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 98 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 38% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 99 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 29% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 100 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.2 | 43% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 101 | 7 Year in Sport · 2025 | story, evidence or reference | 9.9 | 6.3 | 41% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 102 | 7 Year in Sport · 2025 | story, evidence or reference | 10.3 | 6.5 | 24% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 103 | 7 Year in Sport · 2026 | story, evidence or reference | 13.1 | 6.3 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 104 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 24% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 105 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 34% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 106 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 17% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 107 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 108 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 109 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 23% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 110 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 22% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 111 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 26% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 112 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.3 | 35% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 113 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 6.2 | 36% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 114 | 7 Year in Sport · 2026 | story, evidence or reference | 9.9 | 5.9 | 37% | 98% | clear | weak | composed | labels under 6 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 115 | 7 Year in Sport · 2026 | story, evidence or reference | 9.2 | 6.5 | 24% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 116 | 8 Sports | chapter opener | 9.2 | 6.5 | 9% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 117 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 27% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 118 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 25% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 119 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 29% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 120 | 8 Sports | story, evidence or reference | 7.7 | 6.1 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 121 | 8 Sports | story, evidence or reference | 9.2 | 6.5 | 21% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 122 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 28% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 123 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 124 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 25% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 125 | 8 Sports | story, evidence or reference | 7.7 | 6.1 | 21% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 126 | 8 Sports | story, evidence or reference | 7.7 | 5.4 | 23% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 127 | 8 Sports | story, evidence or reference | 7.7 | 6.5 | 19% | 98% | flat, small body | fair | composed | - | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 128 | 8 Sports | story, evidence or reference | 7.7 | 6.3 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 129 | 8 Sports | story, evidence or reference | 7.7 | 6.3 | 22% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 130 | 8 Sports | story, evidence or reference | 9.2 | 6.5 | 19% | 98% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 131 | 9 Records | chapter opener | 9.2 | 6.5 | 5% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 132 | 9 Records | story, evidence or reference | 13.1 | 6.5 | 30% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 133 | 9 Records | story, evidence or reference | 7.7 | 6.5 | 25% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 134 | 9 Records | story, evidence or reference | 7.7 | 6.5 | 29% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 135 | 9 Records | story, evidence or reference | 9.2 | 6.5 | 22% | 98% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 136 | 9 Records | story, evidence or reference | 7.7 | 6.5 | 32% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 137 | 9 Records | story, evidence or reference | 9.2 | 5.6 | 16% | 98% | clear | fair | composed | labels under 6 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 138 | 9 Records | story, evidence or reference | 9.2 | 6.5 | 27% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 139 | 9 Records | story, evidence or reference | 6.5 | 6.5 | 31% | 98% | flat, small body | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 140 | 9 Records | story, evidence or reference | 7.7 | 6.5 | 29% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 141 | 9 Records | story, evidence or reference | 9.2 | 6.5 | 25% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 142 | 10 Where | chapter opener | 9.2 | 6.5 | 7% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 143 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 34% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 144 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 42% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 145 | 10 Where | story, evidence or reference | 9.2 | 6.5 | 28% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 146 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 31% | 98% | flat, small body | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 147 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 23% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 148 | 10 Where | story, evidence or reference | 9.2 | 6.5 | 19% | 98% | clear | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 149 | 10 Where | story, evidence or reference | 9.2 | 6.5 | 26% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 150 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 26% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 151 | 10 Where | story, evidence or reference | 7.7 | 6.5 | 25% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 152 | 11 Timeline | chapter opener | 9.2 | 6.5 | 7% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 153 | 11 Timeline | story, evidence or reference | 7.7 | 5.3 | 47% | 98% | flat, small body | weak | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 154 | 11 Timeline | story, evidence or reference | 9.2 | 6.5 | 18% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 155 | 11 Timeline | story, evidence or reference | 7.7 | 6.5 | 43% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 156 | 11 Timeline | story, evidence or reference | 6.8 | 6.5 | 68% | 98% | flat, small body | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 157 | 11 Timeline | story, evidence or reference | 6.8 | 6.5 | 76% | 98% | flat, small body | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 158 | 12 Goals | chapter opener | 9.2 | 6.5 | 6% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 159 | 12 Goals | story, evidence or reference | 7.7 | 6.5 | 17% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 160 | 12 Goals | story, evidence or reference | 7.7 | 6.5 | 25% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 161 | 12 Goals | story, evidence or reference | 7.7 | 5.9 | 23% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 162 | 12 Goals | story, evidence or reference | 13.1 | 6.3 | 27% | 98% | clear | weak | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 163 | 12 Goals | story, evidence or reference | 7.7 | 5.5 | 34% | 98% | flat, small body | weak | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 164 | 12 Goals | story, evidence or reference | 7.7 | 6.3 | 24% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 165 | 12 Goals | story, evidence or reference | 13.1 | 6.0 | 27% | 98% | clear | weak | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 166 | 12 Goals | story, evidence or reference | 7.7 | 5.8 | 20% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 167 | 12 Goals | story, evidence or reference | 6.5 | 6.5 | 44% | 98% | flat, small body | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 168 | The proof | part opener | 17.3 | 6.8 | 9% | 96% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 169 | 13 The Habit on Trial | chapter opener | 9.2 | 6.5 | 7% | 98% | clear | good | composed | - | interrupted by design notes | Type 3 fonts | ok | move the design notes to Annex C; static fonts, no stroked text |
| 170 | 13 The Habit on Trial | story, evidence or reference | 8.0 | 6.5 | 13% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 171 | 13 The Habit on Trial | story, evidence or reference | 8.0 | 6.5 | 5% | 98% | flat, small body | good | composed | labels under 7 pt | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 172 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.5 | 14% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 173 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.3 | 12% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 174 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.5 | 15% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 175 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 3% | 98% | flat, small body | good | composed | labels under 7 pt | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 176 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 10% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 177 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 17% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 178 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.5 | 18% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 179 | 13 The Habit on Trial | story, evidence or reference | 8.0 | 6.5 | 5% | 98% | flat, small body | good | composed | labels under 7 pt | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 180 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.5 | 15% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 181 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 15% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 182 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 10% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 183 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 11% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 184 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 6.5 | 14% | 98% | flat, small body | fair | composed | labels under 7 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 185 | 13 The Habit on Trial | story, evidence or reference | 7.7 | 5.6 | 14% | 98% | flat, small body | fair | composed | labels under 6 pt | interrupted by design notes | Type 3 fonts | small text | larger print scale and minimum label size; move the design notes to Annex C; static fonts, no stroked text |
| 186 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 6.5 | 16% | 98% | flat, small body | fair | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 187 | 13 The Habit on Trial | story, evidence or reference | 8.0 | 6.5 | 10% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 188 | 13 The Habit on Trial | story, evidence or reference | 8.2 | 6.5 | 0% | 98% | flat, small body | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 189 | 13 The Habit on Trial | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 190 | 13 The Habit on Trial | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 191 | 13 The Habit on Trial | story, evidence or reference | 8.2 | 7.6 | 0% | 98% | flat, small body | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 192 | Epilogue | front or back matter opener | 12.2 | 10.3 | 0% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 193 | How this book was made | front or back matter opener | 10.7 | 6.5 | 24% | 98% | clear | fair | composed | labels under 7 pt | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 194 | About the data | front or back matter opener | 7.7 | 7.7 | 0% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 195 | Get in touch | front or back matter opener | 13.8 | 6.5 | 26% | 98% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 196 | Get in touch | back cover | 35.7 | 6.8 | 33% | 97% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |

Totals: acc ok: 30; acc small text: 166; chart -: 44; chart labels under 6 pt: 16; chart labels under 7 pt: 136; hier clear: 117; hier flat, small body: 79; narr clear: 131; narr interrupted by design notes: 65; print Type 3 fonts: 196; typo fair: 86; typo good: 30; typo weak: 80; white composed: 196


## After: the rebuilt 225-page edition

225 pages.

| Page | Section | Purpose | Body pt | Smallest pt | Text under 7 pt | Fills | Hierarchy | Typography | White space | Charts | Narrative | Print risk | Access risk | Recommendation |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|---|---|---|---|
| 1 | - | cover | 7.1 | 5.1 | 34% | 97% | clear | weak | composed | - | clear | Type 3 fonts | small text | larger print scale and minimum label size; static fonts, no stroked text |
| 2 | - | title or edition page | 14.8 | 14.8 | 0% | 98% | clear | good | composed | - | clear | Type 3 fonts | ok | static fonts, no stroked text |
| 3 | - | title or edition page | 8.2 | 7.7 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 4 | Contents | front or back matter opener | 11.6 | 7.7 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 5 | How to read this book | front or back matter opener | 13.2 | 13.2 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 6 | Prologue | front or back matter opener | 13.2 | 13.2 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 7 | The story | part opener | 18.7 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |
| 8 | 1 The Journey | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 9 | 1 The Journey | story, evidence or reference | 9.8 | 6.7 | 2% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 10 | 1 The Journey | story, evidence or reference | 7.3 | 6.7 | 6% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 11 | 1 The Journey | story, evidence or reference | 8.2 | 6.7 | 1% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 12 | 1 The Journey | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 13 | 1 The Journey | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 14 | 1 The Journey | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 15 | 1 The Journey | story, evidence or reference | 9.8 | 6.8 | 2% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 16 | 1 The Journey | story, evidence or reference | 9.8 | 6.7 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 17 | 1 The Journey | story, evidence or reference | 10.2 | 6.7 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 18 | 1 The Journey | story, evidence or reference | 8.2 | 6.7 | 1% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 19 | 1 The Journey | story, evidence or reference | 9.8 | 6.7 | 5% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 20 | 1 The Journey | story, evidence or reference | 8.2 | 6.7 | 1% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 21 | 1 The Journey | story, evidence or reference | 13.7 | 6.8 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 22 | 1 The Journey | story, evidence or reference | 8.2 | 6.0 | 5% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 23 | 1 The Journey | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 24 | 1 The Journey | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 25 | 1 The Journey | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 26 | 1 The Journey | story, evidence or reference | 9.8 | 6.7 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 27 | 1 The Journey | story, evidence or reference | 12.1 | 6.7 | 2% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 28 | The mountains | part opener | 18.7 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |
| 29 | 2 Kilimanjaro | chapter opener | 12.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 30 | 2 Kilimanjaro | story, evidence or reference | 11.6 | 6.7 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 31 | 2 Kilimanjaro | story, evidence or reference | 11.6 | 6.7 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 32 | 2 Kilimanjaro | story, evidence or reference | 11.6 | 6.7 | 3% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 33 | 3 Hanang | chapter opener | 12.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 34 | 3 Hanang | story, evidence or reference | 11.6 | 6.7 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 35 | 3 Hanang | story, evidence or reference | 7.4 | 6.7 | 9% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 36 | 3 Hanang | story, evidence or reference | 11.6 | 6.7 | 11% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 37 | 4 Uluguru | chapter opener | 12.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 38 | 4 Uluguru | story, evidence or reference | 11.6 | 6.7 | 7% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 39 | 4 Uluguru | story, evidence or reference | 11.6 | 6.7 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 40 | 5 Ngong Hills | chapter opener | 12.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 41 | 5 Ngong Hills | story, evidence or reference | 11.6 | 6.7 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 42 | 5 Ngong Hills | story, evidence or reference | 11.6 | 6.7 | 14% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 43 | The lessons | part opener | 18.7 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |
| 44 | 6 What It Means | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 45 | 6 What It Means | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 46 | 6 What It Means | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 47 | 6 What It Means | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 48 | 6 What It Means | story, evidence or reference | 9.8 | 6.9 | 7% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 49 | 6 What It Means | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 50 | 6 What It Means | story, evidence or reference | 8.2 | 6.8 | 2% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 51 | 6 What It Means | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 52 | The Record | part opener | 18.7 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |
| 53 | 7 Year in Sport | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 54 | 7 Year in Sport · 2019 | story, evidence or reference | 13.7 | 6.8 | 5% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 55 | 7 Year in Sport · 2019 | story, evidence or reference | 10.6 | 6.8 | 8% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 56 | 7 Year in Sport · 2019 | story, evidence or reference | 10.6 | 6.8 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 57 | 7 Year in Sport · 2019 | story, evidence or reference | 10.6 | 6.2 | 15% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 58 | 7 Year in Sport · 2019 | story, evidence or reference | 11.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 59 | 7 Year in Sport · 2020 | story, evidence or reference | 13.7 | 6.8 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 60 | 7 Year in Sport · 2020 | story, evidence or reference | 10.6 | 6.8 | 11% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 61 | 7 Year in Sport · 2020 | story, evidence or reference | 10.6 | 6.8 | 16% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 62 | 7 Year in Sport · 2020 | story, evidence or reference | 10.6 | 6.2 | 15% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 63 | 7 Year in Sport · 2020 | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 64 | 7 Year in Sport · 2021 | story, evidence or reference | 13.7 | 6.8 | 8% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 65 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 66 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 7% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 67 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 68 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 8% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 69 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 70 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.2 | 11% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 71 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 72 | 7 Year in Sport · 2021 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 73 | 7 Year in Sport · 2022 | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 74 | 7 Year in Sport · 2022 | story, evidence or reference | 11.1 | 6.8 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 75 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 10% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 76 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 77 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 78 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 10% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 79 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 7% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 80 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.2 | 11% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 81 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 82 | 7 Year in Sport · 2022 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 83 | 7 Year in Sport · 2023 | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 84 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 12% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 85 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.6 | 10% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 86 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 87 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 8% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 88 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 5% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 89 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.2 | 11% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 90 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 91 | 7 Year in Sport · 2023 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 92 | 7 Year in Sport · 2023 | story, evidence or reference | 11.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 93 | 7 Year in Sport · 2024 | story, evidence or reference | 13.7 | 6.8 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 94 | 7 Year in Sport · 2024 | story, evidence or reference | 10.6 | 6.8 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 95 | 7 Year in Sport · 2024 | story, evidence or reference | 10.6 | 6.4 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 96 | 7 Year in Sport · 2024 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 97 | 7 Year in Sport · 2024 | story, evidence or reference | 10.6 | 6.8 | 5% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 98 | 7 Year in Sport · 2024 | story, evidence or reference | 10.6 | 6.8 | 10% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 99 | 7 Year in Sport · 2024 | story, evidence or reference | 7.4 | 6.2 | 12% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 100 | 7 Year in Sport · 2024 | story, evidence or reference | 7.4 | 6.8 | 3% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 101 | 7 Year in Sport · 2024 | story, evidence or reference | 9.8 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 102 | 7 Year in Sport · 2025 | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 103 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 14% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 104 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 5.8 | 10% | 98% | clear | fair | composed | labels under 6 pt | clear | ok | small text | larger print scale and minimum label size |
| 105 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 106 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 13% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 107 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 5% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 108 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 10% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 109 | 7 Year in Sport · 2025 | story, evidence or reference | 7.4 | 6.2 | 12% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 110 | 7 Year in Sport · 2025 | story, evidence or reference | 7.4 | 6.8 | 3% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 111 | 7 Year in Sport · 2025 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 112 | 7 Year in Sport · 2026 | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 113 | 7 Year in Sport · 2026 | story, evidence or reference | 8.5 | 6.8 | 10% | 98% | clear | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 114 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 115 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 116 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 2% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 117 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 118 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 3% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 119 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 9% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 120 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 121 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 122 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 5% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 123 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 6% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 124 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 5.6 | 10% | 98% | clear | fair | composed | labels under 6 pt | clear | ok | small text | larger print scale and minimum label size |
| 125 | 7 Year in Sport · 2026 | story, evidence or reference | 7.4 | 6.2 | 12% | 98% | flat, small body | fair | composed | labels under 7 pt | clear | ok | small text | larger print scale and minimum label size |
| 126 | 7 Year in Sport · 2026 | story, evidence or reference | 7.4 | 6.8 | 3% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 127 | 7 Year in Sport · 2026 | story, evidence or reference | 10.6 | 6.8 | 1% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 128 | 7 Year in Sport · 2026 | story, evidence or reference | 11.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 129 | 8 Sports | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 130 | 8 Sports | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 131 | 8 Sports | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 132 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 133 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 134 | 8 Sports | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 135 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 136 | 8 Sports | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 137 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 138 | 8 Sports | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 139 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 140 | 8 Sports | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 141 | 8 Sports | story, evidence or reference | 8.2 | 6.4 | 8% | 98% | flat, small body | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 142 | 8 Sports | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 143 | 8 Sports | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 144 | 9 Records | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 145 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 146 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 147 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 148 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 149 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 150 | 9 Records | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 151 | 9 Records | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 152 | 9 Records | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 153 | 9 Records | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 154 | 9 Records | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 155 | 10 Where | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 156 | 10 Where | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 157 | 10 Where | story, evidence or reference | 9.8 | 6.0 | 7% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 158 | 10 Where | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 159 | 10 Where | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 160 | 10 Where | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 161 | 10 Where | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 162 | 10 Where | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 163 | 10 Where | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 164 | 10 Where | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 165 | 11 Timeline | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 166 | 11 Timeline | story, evidence or reference | 8.2 | 5.7 | 2% | 98% | flat, small body | good | composed | labels under 6 pt | clear | ok | ok | keep |
| 167 | 11 Timeline | story, evidence or reference | 9.8 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 168 | 11 Timeline | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 169 | 11 Timeline | story, evidence or reference | 7.7 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 170 | 11 Timeline | story, evidence or reference | 7.7 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 171 | 12 Goals | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 172 | 12 Goals | story, evidence or reference | 13.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 173 | 12 Goals | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 174 | 12 Goals | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 175 | 12 Goals | story, evidence or reference | 13.7 | 6.8 | 2% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 176 | 12 Goals | story, evidence or reference | 8.2 | 5.4 | 30% | 98% | flat, small body | weak | composed | labels under 6 pt | clear | ok | small text | larger print scale and minimum label size |
| 177 | 12 Goals | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 178 | 12 Goals | story, evidence or reference | 13.7 | 6.5 | 4% | 98% | clear | good | composed | labels under 7 pt | clear | ok | ok | keep |
| 179 | 12 Goals | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | readable | clear | ok | ok | keep |
| 180 | 12 Goals | story, evidence or reference | 7.4 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 181 | The proof | part opener | 18.7 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |
| 182 | 13 The Habit on Trial | chapter opener | 9.8 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 183 | 13 The Habit on Trial | story, evidence or reference | 8.4 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 184 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 185 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 186 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 187 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 188 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 189 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 190 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 191 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 192 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 193 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 194 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 195 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 196 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 197 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 198 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 199 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 200 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 201 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 202 | 13 The Habit on Trial | story, evidence or reference | 8.6 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 203 | 13 The Habit on Trial | story, evidence or reference | 9.1 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 204 | Epilogue | front or back matter opener | 13.2 | 11.1 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 205 | How this book was made | front or back matter opener | 7.7 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 206 | About the data | front or back matter opener | 8.2 | 8.2 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 207 | How the charts were drawn | front or back matter opener | 8.2 | 7.7 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 208 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 209 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 210 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 211 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | interrupted by design notes | ok | ok | move the design notes to Annex C |
| 212 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 213 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 214 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 215 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 216 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 217 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 218 | How the charts were drawn | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 219 | The methods behind the tests | front or back matter opener | 8.2 | 7.4 | 0% | 98% | clear | good | composed | readable | clear | ok | ok | keep |
| 220 | The methods behind the tests | story, evidence or reference | 8.2 | 7.4 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 221 | The methods behind the tests | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 222 | The methods behind the tests | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 223 | The methods behind the tests | story, evidence or reference | 8.2 | 8.2 | 0% | 98% | flat, small body | good | composed | - | clear | ok | ok | keep |
| 224 | Get in touch | front or back matter opener | 14.4 | 7.4 | 0% | 98% | clear | good | composed | - | clear | ok | ok | keep |
| 225 | Get in touch | back cover | 38.5 | 7.7 | 0% | 95% | clear | good | composed | - | clear | ok | ok | keep |

Totals: acc ok: 196; acc small text: 29; chart -: 73; chart labels under 6 pt: 4; chart labels under 7 pt: 79; chart readable: 69; hier clear: 165; hier flat, small body: 60; narr clear: 224; narr interrupted by design notes: 1; print Type 3 fonts: 2; print ok: 223; typo fair: 27; typo good: 196; typo weak: 2; white composed: 225

