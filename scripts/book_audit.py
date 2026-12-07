"""A page-by-page audit of a printed book, as a Markdown table.

    python scripts/book_audit.py book.pdf [--title "..."] > audit.md

For every page it records what the page is (from scripts/book_finish.py's
reading of the page), the type sizes on it, how far down the page the
content reaches, whether design-tutorial boxes interrupt the story, the
fonts that would worry a printer (Type 3), and a short recommendation drawn
from those measures. It is a measuring tool: the visual review of the pages
is done on contact sheets and at 100 %, and its notes are written by hand
into docs/book/AUDIT.md.
"""
import os
import sys
from collections import Counter

import pymupdf as fitz

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from book_finish import chapter_titles, classify  # noqa: E402

PURPOSE = {'cover': 'cover', 'back': 'back cover', 'part': 'part opener', 'prelim': 'title or edition page',
           'opener': 'chapter opener', 'front-open': 'front or back matter opener', 'text': 'story, evidence or reference'}


def page_measures(p):
    sizes = Counter()
    bottom = 0
    # the running heads and folios sit in the top and bottom 12 mm: not counted
    top_m, foot_m = 12 * 72 / 25.4, p.rect.height - 12 * 72 / 25.4
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                n = len(s['text'].strip())
                if n and (s['bbox'][1] < top_m or s['bbox'][3] > foot_m) and s['size'] < 8:
                    continue
                if n:
                    sizes[round(s['size'], 1)] += n
                    bottom = max(bottom, s['bbox'][3])
    for d in p.get_drawings():
        r = d.get('rect')
        if r and r.width < p.rect.width * 0.98 and r.y1 < foot_m:
            bottom = max(bottom, r.y1)
    chars = sum(sizes.values()) or 1
    small = sum(v for k, v in sizes.items() if k < 7) / chars
    tiny = min(sizes) if sizes else 0
    body = sizes.most_common(1)[0][0] if sizes else 0
    fill = (bottom - top_m) / (foot_m - top_m)
    t3 = any(f[2] == 'Type3' for f in p.get_fonts())
    text = p.get_text('text').lower()
    return {'small': small, 'tiny': tiny, 'body': body, 'fill': fill, 't3': t3,
            'lesson': text.count('design lesson') + text.count('the design of this chapter'),
            'read': text.count('how to read'), 'draw': len(p.get_drawings())}


def verdicts(kind, m):
    typo = 'weak' if m['small'] > 0.25 else 'fair' if m['small'] > 0.10 else 'good'
    white = 'composed'
    if kind == 'text' and m['fill'] < 0.55:
        white = 'unfinished, lower half empty'
    elif kind == 'text' and m['fill'] < 0.7:
        white = 'short page'
    chart = '-' if m['draw'] < 20 else ('labels under 6 pt' if m['tiny'] < 6 else 'labels under 7 pt' if m['tiny'] < 7 else 'readable')
    narr = 'interrupted by design notes' if m['lesson'] else 'clear'
    hier = 'clear' if kind != 'text' or m['body'] >= 8.5 else 'flat, small body'
    prt = 'Type 3 fonts' if m['t3'] else 'ok'
    acc = 'small text' if m['small'] > 0.10 else 'ok'
    rec = []
    if m['small'] > 0.10:
        rec.append('larger print scale and minimum label size')
    if m['lesson']:
        rec.append('move the design notes to Annex C')
    if white.startswith('unfinished'):
        rec.append('re-sequence or let the page end a section')
    if m['t3']:
        rec.append('static fonts, no stroked text')
    return hier, typo, white, chart, narr, prt, acc, '; '.join(rec) or 'keep'


def main():
    a = sys.argv[1:]
    src = a[0]
    title = a[a.index('--title') + 1] if '--title' in a else os.path.basename(src)
    doc = fitz.open(src)
    pages = classify(doc, chapter_titles())
    out = [f'### {title}', '', f'{len(doc)} pages.', '',
           '| Page | Section | Purpose | Body pt | Smallest pt | Text under 7 pt | Fills | Hierarchy | Typography | White space | Charts | Narrative | Print risk | Access risk | Recommendation |',
           '|---:|---|---|---:|---:|---:|---:|---|---|---|---|---|---|---|---|']
    tot = Counter()
    for pg in pages:
        p = doc[pg['i']]
        m = page_measures(p)
        sec = pg['front'] or (f"{int(pg['chap'][0])} {pg['chap'][1]}" if pg['chap'] else (pg['part'][1] if pg['part'] else '-'))
        if pg['year'] and pg['chap']:
            sec += f" · {pg['year']}"
        v = verdicts(pg['kind'], m)
        for k, x in zip(['hier', 'typo', 'white', 'chart', 'narr', 'print', 'acc'], v[:7]):
            tot[(k, x)] += 1
        out.append(f"| {pg['i'] + 1} | {sec.rstrip('.')} | {PURPOSE[pg['kind']]} | {m['body']:.1f} | {m['tiny']:.1f} | {m['small'] * 100:.0f}% | {m['fill'] * 100:.0f}% | " + ' | '.join(v) + ' |')
    out += ['', 'Totals: ' + '; '.join(f'{k} {x}: {n}' for (k, x), n in sorted(tot.items())), '']
    print('\n'.join(out))


if __name__ == '__main__':
    main()
