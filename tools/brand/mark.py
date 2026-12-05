"""The mark: "TM" in Young Serif, in holographic foil with the sword's colours
(rounds 52 and 53: style 3, ramp C), outlined so it renders the same
everywhere, a favicon included (an SVG favicon can't load a web font).

    python tools/brand/mark.py

Writes:
  public/favicon_io/mark.svg   on the mascot's darkest plum tile: the tab icon's
                               source (scripts/generate-brand-icons.js renders it)
  src/assets/brand/mark.svg    the letters alone, for the nav plate
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / 'node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff'

# The approved drawing, on a 100 x 100 box: 49 units of type, -2 tracking,
# baseline at 68, centred.
SIZE, TRACK, BASELINE = 49, -2, 68
PLUM = '#201623'
SWORD = ['#008ac4', '#04c6f3', '#726bf6', '#ac67f4', '#ea86e0', '#fcb28e']


def outline(text):
    font = TTFont(FONT)
    upm = font['head'].unitsPerEm
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    hmtx = font['hmtx']
    k = SIZE / upm
    names = [cmap[ord(ch)] for ch in text]
    width = sum(hmtx[n][0] * k for n in names) + TRACK * (len(names) - 1)
    x = 50 - width / 2
    paths = []
    for n in names:
        pen = SVGPathPen(glyphs)
        # Font units are y-up; the SVG is y-down from the baseline.
        glyphs[n].draw(TransformPen(pen, (k, 0, 0, -k, x, BASELINE)))
        paths.append(pen.getCommands())
        x += hmtx[n][0] * k + TRACK
    return ' '.join(paths)


def stops(cols):
    return ''.join(f'<stop offset="{i / (len(cols) - 1) * 100:.1f}%" stop-color="{c}"/>' for i, c in enumerate(cols))


def svg(d, tile):
    # The foil: the ramp across the letters, and a soft white sheen through them.
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
        '<defs>'
        f'<linearGradient id="foil" x1="0" y1="0" x2="1" y2=".6">{stops(SWORD)}</linearGradient>'
        '<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset=".38" stop-color="#fff" stop-opacity="0"/>'
        '<stop offset=".5" stop-color="#fff" stop-opacity=".6"/>'
        '<stop offset=".62" stop-color="#fff" stop-opacity="0"/>'
        '</linearGradient></defs>'
        + (f'<rect width="100" height="100" rx="22" fill="{PLUM}"/>' if tile else '')
        + f'<path d="{d}" fill="url(#foil)"/><path d="{d}" fill="url(#sheen)"/>'
        '</svg>\n'
    )


def main():
    d = outline('TM')
    (ROOT / 'public/favicon_io/mark.svg').write_text(svg(d, True), encoding='utf-8', newline='\n')
    out = ROOT / 'src/assets/brand'
    out.mkdir(parents=True, exist_ok=True)
    (out / 'mark.svg').write_text(svg(d, False), encoding='utf-8', newline='\n')
    print('mark written')


if __name__ == '__main__':
    main()
