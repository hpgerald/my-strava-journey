"""Finish a printed book: running heads, folios, bookmarks and document info.

    python scripts/book_finish.py raw.pdf out.pdf --name "Showing Up · Gerald Tesha"

Chromium prints the pages (scripts/book_pdf.mjs) without header or footer.
This step reads each page to know what it is (cover, part opener, chapter
opener, a page of a chapter, front or back matter) and then:

  * sets a running head in the top margin of every text page: on a left-hand
    page the book and part, on a right-hand page the chapter (and the year, in
    Year in Sport), each aligned to the outer edge of the text block;
  * sets the folio at the foot, on the outer edge; openers carry a folio but
    no head, and the cover, title, edition, part openers, blank pages and the
    back cover carry neither;
  * replaces Chromium's outline (every heading on every page) with bookmarks
    that follow the contents: parts, chapters, the years, the annexes;
  * writes the title, author, subject, keywords and language, and asks a
    reader to open with the bookmarks shown.

The heads and folios are set in Inter, converted from the site's own font
files and embedded. Needs PyMuPDF (pip install pymupdf) and fontTools with
brotli (pip install fonttools brotli); without fontTools the heads fall back
to a standard Helvetica.
"""
import os
import re
import sys
import tempfile

import pymupdf as fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MM = 72 / 25.4
GREY = (0.40, 0.40, 0.40)
# the text block of the sheet, as in src/styles/book.css (@page :left/:right)
INNER, OUTER, TOP, BOTTOM = 18 * MM, 12 * MM, 15 * MM, 17 * MM


def inter_ttf(weight):
    """The site's Inter cut as a TrueType file for PyMuPDF (it cannot read woff2)."""
    src = os.path.join(ROOT, 'node_modules', '@fontsource', 'inter', 'files', f'inter-latin-{weight}-normal.woff2')
    if not os.path.exists(src):
        return None
    try:
        from fontTools.ttLib import TTFont
    except ImportError:
        return None
    out = os.path.join(tempfile.gettempdir(), f'book-inter-{weight}.ttf')
    if not os.path.exists(out):
        f = TTFont(src)
        f.flavor = None
        f.save(out)
    return out


def chapter_titles():
    """Chapter number -> title, from src/lib/chapters.js."""
    js = open(os.path.join(ROOT, 'src', 'lib', 'chapters.js'), encoding='utf8').read()
    return {n: t for n, t in re.findall(r"\{\s*n:\s*'(\d+)',\s*route:\s*'[^']*',\s*title:\s*'([^']+)'", js)}


FRONT = ['Contents', 'How to read this book', 'Prologue', 'Epilogue', 'How this book was made', 'About the data',
         'How the charts were drawn', 'The methods behind the tests', 'Get in touch.']
ANNEX = {'How this book was made': 'Annex A', 'About the data': 'Annex B', 'How the charts were drawn': 'Annex C',
         'The methods behind the tests': 'Annex D'}
PARTWORD = {'ONE': 'one', 'TWO': 'two', 'THREE': 'three', 'FOUR': 'four', 'FIVE': 'five'}


def big_spans(page, min_size):
    out = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                t = s['text'].strip()
                if t and s['size'] >= min_size:
                    out.append((s['bbox'][1], t, s['size']))
    return sorted(out)


def classify(doc, titles):
    """What each page is, and the heads it should carry."""
    pages = []
    part = chap = year = front = None
    last = len(doc) - 1
    for i, p in enumerate(doc):
        text = p.get_text('text')
        lines = [l.strip() for l in text.splitlines() if l.strip()]
        head = ' '.join(lines[:6])
        kind = 'text'
        if not lines and i not in (0, last):
            # a blank page set to bring the next one to the right side
            pages.append({'i': i, 'kind': 'blank', 'part': part, 'chap': chap, 'year': year, 'front': front, 'lines': lines})
            continue
        m = re.match(r'PART (ONE|TWO|THREE|FOUR|FIVE)\b', head)
        if i == 0:
            kind = 'cover'
        elif i == last and len(lines) <= 8:
            kind = 'back'
        elif m:
            kind = 'part'
            name = lines[2] if len(lines) > 2 else ''
            part = (f'Part {PARTWORD[m.group(1)]}', name)
            chap = year = front = None
        else:
            big = big_spans(p, 17)
            # a chapter opens with its number set very large ('01') and the
            # kicker 'Chapter 1' somewhere on the page
            num = next((t for _, t, sz in big if sz >= 80 and re.fullmatch(r'\d\d', t)), None)
            if num and re.search(r'\bCHAPTER\s+' + str(int(num)) + r'\b', text, re.I):
                kind = 'opener'
                chap = (num, titles.get(num, ''))
                year = front = None
            # front and back matter open with one of their headings near the top
            for _, t, _s in big[:3]:
                if t in FRONT:
                    front = t
                    if t in ('Epilogue', 'How this book was made', 'About the data', 'How the charts were drawn', 'The methods behind the tests', 'Get in touch.'):
                        part = chap = year = None
                    kind = 'front-open'
                    break
            # a year of Year in Sport opens with the year, set large
            for _, t, s in big:
                if s >= 34 and re.fullmatch(r'20\d\d', t):
                    year = t
                    break
        pages.append({'i': i, 'kind': kind, 'part': part, 'chap': chap, 'year': year, 'front': front, 'lines': lines})
    # the title and edition pages carry no folio: the edition page is the one
    # with the copyright line, and the title page comes just before it
    for k, pg in enumerate(pages[:5]):
        if any(l.startswith('©') for l in pg['lines']):
            pg['kind'] = 'prelim'
            if k > 1 and pages[k - 1]['kind'] == 'text':
                pages[k - 1]['kind'] = 'prelim'
    return pages


def heads(pg, name):
    """(left-page head, right-page head) for a page."""
    book = name.split(' · ')[0] if ' · ' in name else name
    if re.fullmatch(r'20\d\d', book.split(' ')[0] or ''):
        book = name.split(' · ')[0]
    if pg['front'] and not pg['chap']:
        label = pg['front'].rstrip('.')
        a = ANNEX.get(pg['front'])
        return (f'Showing Up · {a}' if a else 'Showing Up', label)
    verso = 'Showing Up'
    if pg['part']:
        verso = f"Showing Up · {pg['part'][0].capitalize()}, {pg['part'][1]}"
    recto = ''
    if pg['chap']:
        recto = f"{int(pg['chap'][0])} · {pg['chap'][1]}"
        if pg['year']:
            recto += f" · {pg['year']}"
    elif pg['year']:
        recto = f"{pg['year']} · Year in Sport"
    return (verso, recto or book)


def as_artifact(doc, page, before):
    """Mark what this script drew on a page (heads, folios, colour bands) as an
    artifact, so screen readers and the reading order skip it."""
    for x in page.get_contents():
        if x not in before:
            st = doc.xref_stream(x)
            if not st.startswith(b'/Artifact'):
                doc.update_stream(x, b'/Artifact <</Type /Pagination>> BDC\n' + st + b'\nEMC\n')


def main():
    a = sys.argv[1:]
    raw, out = a[0], a[1]
    name = a[a.index('--name') + 1] if '--name' in a else 'Showing Up · Gerald Tesha'
    doc = fitz.open(raw)
    titles = chapter_titles()
    pages = classify(doc, titles)

    # the full-colour pages (part openers, back cover) run their colour to every
    # edge of the sheet: Chromium lays a page out at one width for the whole
    # book, so it leaves a thin white band on the pages that bleed. The page's
    # own colour is laid under its content, edge to edge.
    for pg in pages:
        if pg['kind'] in ('part', 'back', 'cover'):
            p = doc[pg['i']]
            before = set(p.get_contents())
            dpi = 72
            pix = p.get_pixmap(dpi=dpi)
            c = pix.pixel(4, 4)[:3]
            if min(c) >= 245:
                continue
            near = lambda q: max(abs(a - b) for a, b in zip(q[:3], c)) <= 12
            xr = max(x for x in range(pix.width) if near(pix.pixel(x, 4)))
            yb = max(y for y in range(pix.height) if near(pix.pixel(4, y)))
            k = 72 / dpi
            fill = tuple(v / 255 for v in c)
            # the white bands hold nothing: cover them with the page colour
            if xr < pix.width - 1:
                p.draw_rect(fitz.Rect((xr - 1) * k, 0, p.rect.width, p.rect.height), color=None, fill=fill, overlay=True)
            if yb < pix.height - 1:
                p.draw_rect(fitz.Rect(0, (yb - 1) * k, p.rect.width, p.rect.height), color=None, fill=fill, overlay=True)
            as_artifact(doc, p, before)

    f_reg, f_med = inter_ttf(400), inter_ttf(600)
    for pg in pages:
        p = doc[pg['i']]
        if pg['kind'] in ('cover', 'back', 'part', 'prelim', 'blank'):
            continue
        before = set(p.get_contents())
        W, H = p.rect.width, p.rect.height
        right = (pg['i'] + 1) % 2 == 1  # page 1 is a right-hand page
        x0 = INNER if right else OUTER
        x1 = W - (OUTER if right else INNER)
        reg = 'inter' if f_reg else 'helv'
        med = 'interm' if f_med else 'helv'
        if f_reg:
            p.insert_font(fontname='inter', fontfile=f_reg)
        if f_med:
            p.insert_font(fontname='interm', fontfile=f_med)
        size = 7.6
        # the folio on the outer edge of the foot
        folio = str(pg['i'] + 1)
        fw = fitz.get_text_length(folio, fontname='helv', fontsize=size) if not f_med else fitz.Font(fontfile=f_med).text_length(folio, fontsize=size)
        fy = H - 9 * MM
        p.insert_text((x1 - fw if right else x0, fy), folio, fontname=med, fontsize=size, color=(0.07, 0.07, 0.07))
        # the running head, not on openers
        if pg['kind'] in ('opener', 'front-open'):
            as_artifact(doc, p, before)
            continue
        verso, recto = heads(pg, name)
        t = recto if right else verso
        if not t:
            as_artifact(doc, p, before)
            continue
        font = fitz.Font(fontfile=f_reg) if f_reg else fitz.Font('helv')
        tw = font.text_length(t, fontsize=size)
        hy = 9.5 * MM
        p.insert_text((x1 - tw if right else x0, hy), t, fontname=reg, fontsize=size, color=GREY)
        as_artifact(doc, p, before)

    # bookmarks that follow the contents
    toc = [[1, 'Cover', 1]]
    seen = set()
    prelims = [pg for pg in pages if pg['kind'] == 'prelim']
    for k, pg in enumerate(prelims):
        toc.append([1, 'Title page' if k == 0 else 'About this edition', pg['i'] + 1])
    for pg in pages:
        n = pg['i'] + 1
        if pg['kind'] == 'part' and pg['part']:
            toc.append([1, f"{pg['part'][0].capitalize()} · {pg['part'][1]}", n])
        elif pg['kind'] == 'opener' and pg['chap'] and pg['chap'] not in seen:
            seen.add(pg['chap'])
            toc.append([2, f"{int(pg['chap'][0])} · {pg['chap'][1]}", n])
        elif pg['kind'] == 'front-open' and pg['front'] not in seen:
            seen.add(pg['front'])
            lbl = pg['front'].rstrip('.')
            lbl = f"{ANNEX[pg['front']]} · {lbl}" if pg['front'] in ANNEX else lbl
            toc.append([1, lbl, n])
        if pg['year'] and pg['chap'] and (pg['chap'], pg['year']) not in seen:
            seen.add((pg['chap'], pg['year']))
            toc.append([3, pg['year'], n])
    if pages and pages[-1]['kind'] == 'back':
        toc.append([1, 'Back cover', len(doc)])
    # a level can only follow its parent: lift any entry that has none
    fixed, prev = [], 0
    for lvl, t, n in toc:
        lvl = min(lvl, prev + 1)
        fixed.append([lvl, t, n])
        prev = lvl
    doc.set_toc(fixed)

    book = name.split(' · ')[0]
    is_year = re.fullmatch(r'20\d\d', book) is not None
    doc.set_metadata({
        'title': f'{book}, a year in sport' if is_year else 'Showing Up',
        'author': 'Gerald Tesha',
        'subject': (f'{book}: one year on foot from my own Strava log, from the book Showing Up' if is_year
                    else 'A data memoir: seven years on foot in Tanzania, 2019 to 2026, from my own Strava log'),
        'keywords': 'Strava, running, walking, trail running, hiking, Tanzania, Kilimanjaro, data memoir, streak',
        'creator': 'My Strava Journey book pipeline: Chromium print, finished with PyMuPDF',
        'producer': doc.metadata.get('producer', ''),
        'creationDate': doc.metadata.get('creationDate', ''),
        'modDate': doc.metadata.get('modDate', ''),
    })
    cat = doc.pdf_catalog()
    doc.xref_set_key(cat, 'Lang', '(en)')
    doc.xref_set_key(cat, 'PageMode', '/UseOutlines')
    doc.xref_set_key(cat, 'ViewerPreferences', '<</DisplayDocTitle true>>')
    doc.save(out, garbage=3, deflate=True)
    kinds = {}
    for pg in pages:
        kinds[pg['kind']] = kinds.get(pg['kind'], 0) + 1
    print(f'  finished: {len(doc)} pages, {len(fixed)} bookmarks, ' + ', '.join(f'{v} {k}' for k, v in sorted(kinds.items())))


if __name__ == '__main__':
    main()
