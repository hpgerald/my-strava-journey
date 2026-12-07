"""A print-ready copy of a finished book: 3 mm bleed on every side.

    python scripts/book_print.py public/book/showing-up-gerald-tesha.pdf print/showing-up-gerald-tesha-print.pdf

The screen PDF is A4 to the edge. A printer trims after printing, so a page
whose colour runs to the edge (the part openers, the back cover) needs that
colour to run 3 mm past the trim. This places each A4 page on a sheet 6 mm
wider and taller, fills the bleed of every full-colour page with its own
edge colour, and records the trim (TrimBox, 210 x 297 mm) and the bleed
(BleedBox) for the printer. Text and charts stay vector and the fonts stay
embedded. Colour is left as it is (RGB): convert to CMYK only with the
printer's own profile. No crop marks are added; most printers add their own.

Needs PyMuPDF (pip install pymupdf). The output folder print/ is not
published with the site.
"""
import os
import sys

import pymupdf as fitz

MM = 72 / 25.4
BLEED = 3 * MM


def edge_colour(page):
    """The colour at the four corners if they agree and are not white, else None."""
    pix = page.get_pixmap(dpi=18)
    pts = [(1, 1), (pix.width - 2, 1), (1, pix.height - 2), (pix.width - 2, pix.height - 2)]
    cols = [pix.pixel(x, y)[:3] for x, y in pts]
    if any(max(abs(a - b) for a, b in zip(cols[0], c)) > 6 for c in cols):
        return None
    if min(cols[0]) > 245:
        return None
    return tuple(v / 255 for v in cols[0])


def main():
    src, out = sys.argv[1], sys.argv[2]
    doc = fitz.open(src)
    pdf = fitz.open()
    full = 0
    for p in doc:
        r = p.rect
        sheet = pdf.new_page(width=r.width + 2 * BLEED, height=r.height + 2 * BLEED)
        col = edge_colour(p)
        if col:
            sheet.draw_rect(sheet.rect, color=None, fill=col, overlay=False)
            full += 1
        sheet.show_pdf_page(fitz.Rect(BLEED, BLEED, BLEED + r.width, BLEED + r.height), doc, p.number)
        sheet.set_bleedbox(sheet.rect)
        sheet.set_trimbox(fitz.Rect(BLEED, BLEED, BLEED + r.width, BLEED + r.height))
    pdf.set_toc(doc.get_toc())
    meta = dict(doc.metadata)
    meta['title'] = (meta.get('title') or 'Showing Up') + ' (print, 3 mm bleed)'
    pdf.set_metadata(meta)
    pdf.xref_set_key(pdf.pdf_catalog(), 'Lang', '(en)')
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    pdf.save(out, garbage=3, deflate=True)
    print(f'  print copy: {len(pdf)} pages, {full} with full bleed, trim 210 x 297 mm, sheet {round((r.width + 2 * BLEED) / MM)} x {round((r.height + 2 * BLEED) / MM)} mm -> {out}')


if __name__ == '__main__':
    main()
