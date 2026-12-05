"""Build the companion's new hosts for feat/gemini-spec (Gemini's spec 3.2,
answers 1, 2, 7 and 11): About, Experience, Education, Skills, Focus Areas
and Stats. Each host is a rest loop and one hover gesture.

The character comes only from PixelLab runs (F-7): gen/gs-<host>-base-01
(the pose), gen/gs-<host>-key-01 (the hover's peak) and gen/gs-<host>-up-01
/ -down-01 (the motion between). Every frame is palette-locked by the same
lock as normalise.py (mugseat_build.load), aligned to the rest pose by its
legs, cut to its largest piece, and given back the rest pose's legs.

Drawn here, not generated (R9's lesson: small motions are scripted):
  - the breath: the upper body's own pixels drop 1 px for half the loop;
  - About's nod: the hood's own pixels dip 1, then 2 px, and rise again;
  - the props, which are not the character: a small lantern (About,
    Education) in the lantern's glass colours, pulsing; a stack of two books
    (Education); a floating prism shard over the open palm (Skills), bobbing
    at rest and spinning with sparkles on hover; runes on the stone in front
    of the finger (Focus Areas), one node blinking at rest, all lit on
    hover; a check glinting on the slate at the hover's peak (Stats).

Writes <site>/src/assets/mascot/host-<name>.png and prints each host's JSON
for sheets.json (frames, frame size, clips, kind, anchor), plus
out/host-<name>@4x.png for review.

Usage: python tools/facet/gs_build.py <site root> [host ...]   (all hosts when none named)
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

import mugseat_build as mb
from place_build import clean, legs_box

HERE = Path(__file__).resolve().parent
import os
# A worktree's tools/ may lack the PixelLab runs: FACET_SRC names the
# facet folder that has gen/ and requests/ (the main checkout's).
_SRC = Path(os.environ.get('FACET_SRC', HERE))
GEN, REQ, OUT = _SRC / 'gen', _SRC / 'requests', HERE / 'out'

UP = (100, 100, 110, 120, 140)
DOWN = (140, 120, 110, 100, 100)

# Prop colours: the lantern's glass and iron (lanternArt.ts), the pages'
# parchment, the books' covers from the character's own purples.
GLASS, CORE, DEEP = (4, 198, 243), (241, 248, 251), (7, 146, 184)
VIOLET, PEACH = (172, 103, 244), (252, 178, 142)
IRON, IRON_HI = (43, 36, 51), (87, 80, 94)
PAGE, COVER_A, COVER_B, COVER_EDGE = (235, 228, 214), (91, 45, 112), (52, 80, 110), (33, 24, 44)

B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def px(a, x, y, c):
    if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]:
        a[y, x] = (*c, 255)


def opaque_rows(a):
    return np.nonzero((a[..., 3] > 0).any(1))[0]


def seat_row(a):
    op = a[..., 3] > 0
    lo = op.shape[0] // 2
    return lo + int(np.argmax(op[lo:].sum(1)))


def ground_row(a):
    return int(opaque_rows(a).max())


def breathe(a, waist, k=1):
    """The upper body (rows above `waist`) drops k px; the rest holds."""
    out = a.copy()
    top = a[:waist].copy()
    out[:waist] = 0
    region = out[k:waist + k]
    mask = top[..., 3] > 0
    region[mask] = top[mask]
    return out


def lantern(a, x, base, lit):
    """A 5 x 7 lantern standing with its feet on row `base`, its glass lit
    (lit=1) or dimmed (0); lit, a dithered halo two pixels out."""
    shape = ['..I..', '.III.', 'IGGGI', 'IGCGI', 'IGGGI', 'IIIII', '.I.I.']
    y0 = base - len(shape) + 1
    if lit:
        for dy in range(-3, len(shape) + 2):
            for dx in range(-3, 8):
                X, Y = x + dx, y0 + dy
                d = max(abs(dx - 2) - 2, abs(dy - 3) - 3)
                if d in (1, 2) and Y <= base and B4[(Y & 3) * 4 + (X & 3)] < (6 if d == 1 else 2):
                    if a[Y, X, 3] == 0:
                        px(a, X, Y, DEEP)
    for dy, row in enumerate(shape):
        for dx, ch in enumerate(row):
            c = {'I': IRON, 'G': GLASS if lit else DEEP, 'C': CORE if lit else GLASS}.get(ch)
            if c:
                px(a, x + dx, y0 + dy, c if not (ch == 'I' and dy == 0) else IRON_HI)


def books(a, x, base):
    """Two closed books lying on row `base`, the upper one set back."""
    for (bx, w, cover, by) in ((x, 13, COVER_A, base), (x + 2, 10, COVER_B, base - 3)):
        for dx in range(w):
            px(a, bx + dx, by - 2, cover)
            px(a, bx + dx, by - 1, PAGE if 0 < dx < w - 1 else cover)
            px(a, bx + dx, by, COVER_EDGE)


SHARD = {
    'wide': ['..W..', '.CWV.', 'CCWVV', '.CPV.', '..P..'],
    'narrow': ['..W..', '..W..', '.CWV.', '..P..', '..P..'],
    'edge': ['..W..', '..W..', '..W..', '..P..', '..P..'],
}


def shard(a, cx, bottom, form='wide', sparkle=0):
    rows = SHARD[form]
    y0 = bottom - len(rows) + 1
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            c = {'C': GLASS, 'W': CORE, 'V': VIOLET, 'P': PEACH}.get(ch)
            if c:
                px(a, cx - 2 + dx, y0 + dy, c)
    if sparkle:
        for (dx, dy) in ((-4, -2), (4, 1), (-3, 3), (3, -4))[:sparkle]:
            px(a, cx + dx, y0 + 2 + dy, CORE)



GLYPHS = [
    # </>
    ["..#.....#..", ".#....#..#.", "#....#....#", ".#..#....#.", "..#.#...#.."],
    # { }
    [".##....##.", ".#......#.", "#........#", ".#......#.", ".##....##."],
    # lambda
    ["#....", ".#...", "..#..", ".#.#.", "#...#"],
    # #
    [".#.#.", "#####", ".#.#.", "#####", ".#.#."],
]


def tile(a, cx, bottom, rows, bright):
    w, h = len(rows[0]), len(rows)
    x0 = cx - (w + 4) // 2
    y0 = bottom - (h + 4) + 1
    for dx in range(w + 4):
        for dy in range(h + 4):
            edge = dx in (0, w + 3) or dy in (0, h + 3)
            corner = dx in (0, w + 3) and dy in (0, h + 3)
            if edge and not corner:
                px(a, x0 + dx, y0 + dy, GLASS if bright else DEEP)
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch == '#':
                px(a, x0 + 2 + dx, y0 + 2 + dy, CORE)


def glyph(a, cx, bottom, state):
    """Skills (round 5): a small rune tile floating over the open palm, its
    sign cycling through code marks (</>, { }, a lambda, #). On hover it
    rises, splits into three tiles fanned over the head (the marks side by
    side), holds, and gathers back to the palm."""
    if state is None:
        return
    if isinstance(state, int):
        tile(a, cx, bottom, GLYPHS[state], False)
        return
    sparkle = lambda pts: [px(a, cx + dx, bottom + dy, CORE if i % 2 else VIOLET) for i, (dx, dy) in enumerate(pts)]
    if state == 'rise1':
        tile(a, cx, bottom - 5, GLYPHS[0], True)
    elif state == 'rise2':
        tile(a, cx - 4, bottom - 12, GLYPHS[0], True)
        sparkle(((-12, -6), (4, -14)))
    elif state in ('fan1', 'fan2'):
        spread = 12 if state == 'fan1' else 15
        lift = 16 if state == 'fan1' else 22
        c0 = cx - 10
        tile(a, c0 - spread, bottom - lift + 5, GLYPHS[1], True)
        tile(a, c0, bottom - lift - 4, GLYPHS[0], True)
        tile(a, c0 + spread, bottom - lift + 5, GLYPHS[2], True)
        if state == 'fan2':
            sparkle(((-34, -30), (12, -32), (-10, -38), (-18, -14), (2, -16)))
    elif state == 'merge':
        tile(a, cx + 1, bottom - 8, GLYPHS[3], True)
        sparkle(((-5, -3), (7, -10)))

def tint(a, box, pick, k, toward=None):
    """Brightens (k > 1) or dims the pixels in `box` that `pick` accepts,
    or moves them `k` of the way toward the colour `toward`."""
    x0, y0, x1, y1 = box
    for y in range(max(0, y0), min(a.shape[0], y1)):
        for x in range(max(0, x0), min(a.shape[1], x1)):
            if a[y, x, 3] == 0:
                continue
            r, g, b = (int(v) for v in a[y, x, :3])
            if not pick(r, g, b):
                continue
            if toward is None:
                a[y, x, :3] = [min(255, int(v * k)) for v in (r, g, b)]
            else:
                a[y, x, :3] = [int(v + (t - v) * k) for v, t in zip((r, g, b), toward)]


cyanish = lambda r, g, b: b > 170 and g > 120 and r < 150
brightish = lambda r, g, b: r + g + b > 520 or (r > 190 and g > 110 and b < 140)


def screen(a, s):
    """About: the handheld's screen, flickering as the game plays; brighter
    when it is held out on hover."""
    k = {0: 1.0, 1: 1.25, 'hover': 1.3, 'peak': 1.45}.get(s, 1.0)
    tint(a, (55, 30, 128, 100), cyanish, k)
    if s in (1, 'peak'):
        tint(a, (55, 30, 128, 100), cyanish, 0.35, CORE)


def lantern(a, s):
    """Experience: the staff's lantern burning with the city's prism flame
    (its glass recoloured cyan, a white heart), a halo when it flickers up
    and when it is raised on hover."""
    box = (14, 22, 40, 52)
    tint(a, box, brightish, 1.0, GLASS)
    ys, xs = np.nonzero((a[box[1]:box[3], box[0]:box[2], 2] > 200) & (a[box[1]:box[3], box[0]:box[2], 3] > 0))
    if len(xs):
        cx, cy = int(xs.mean()) + box[0], int(ys.mean()) + box[1]
        px(a, cx, cy, CORE)
        if s in (1, 'hover', 'peak'):
            for (dx, dy) in ((-4, -1), (4, 0), (0, -5), (-3, 4), (3, 4)) [:5 if s == 'peak' else 3]:
                px(a, cx + dx, cy + dy, GLASS if (dx + dy) % 2 else VIOLET)


def pages(a, s):
    """Education: the floating book's pages glowing, a mote rising off them."""
    tint(a, (80, 30, 120, 70), lambda r, g, b: r + g + b > 560, 0.4, (209, 236, 248))
    if s == 1:
        px(a, 98, 34, GLASS)
        px(a, 102, 30, VIOLET)
    elif s == 0:
        px(a, 96, 31, VIOLET)
    elif s in ('hover', 'peak'):
        for (x, y) in ((92, 30), (104, 27), (98, 24)):
            px(a, x, y, CORE)


def orb(a, s):
    """Focus areas: the scrying orb's light breathing; motes round it; on
    hover, lifted, brighter, sparks."""
    k = {0: 0.92, 1: 1.18, 'hover': 1.25, 'peak': 1.4}.get(s, 1.0)
    tint(a, (60, 20, 110, 75), cyanish, k)
    motes = {0: ((70, 36), (92, 44)), 1: ((68, 32), (94, 40), (84, 30)),
             'hover': ((66, 28), (96, 34), (82, 22)), 'peak': ((64, 24), (98, 30), (82, 18), (74, 20))}.get(s, ())
    for i, (x, y) in enumerate(motes):
        px(a, x, y, CORE if i % 2 else VIOLET)


def _mask(a, box, pick):
    x0, y0, x1, y1 = box
    sub = a[y0:y1, x0:x1].astype(int)
    m = (sub[..., 3] > 0) & pick(sub[..., 0], sub[..., 1], sub[..., 2])
    ys, xs = np.nonzero(m)
    return xs + x0, ys + y0


def hone(a, s):
    """Experience: the whetstone drawn along the blade: a glint travelling
    down the edge, sparks where the stone bites; stilled on hover."""
    xs, ys = _mask(a, (36, 52, 124, 100), lambda r, g, b: (b > 170) & (g > 150))
    if len(xs) < 6:
        return
    order = np.argsort(xs)
    xs, ys = xs[order], ys[order]
    if isinstance(s, int):
        f = (0.35, 0.5, 0.65, 0.8)[s % 4]
        i = int(f * (len(xs) - 1))
        for k in (i, min(len(xs) - 1, i + 1)):
            px(a, int(xs[k]), int(ys[k]), CORE)
        if s % 2 == 1:
            x, y = int(xs[i]), int(ys[i])
            for (dx, dy, c) in ((2, -3, CORE), (4, -5, GLASS), (-1, -4, VIOLET)):
                px(a, x + dx, y + dy, c)


ORB = (107, 54)  # the orb's centre over the palm, in the base's frame
PONDER_SRC = ['focus3']


def ponder(a, s):
    """Focus areas: the orb on the palm breathing light; on hover it flares
    and light swirls round it (drawn here: the generated flare is a loose
    shape the frame cleaning would drop)."""
    cx, cy = ORB_AT.get(PONDER_SRC[0], ORB)
    if s in (0, 1):
        if s == 1:
            for y in range(cy - 6, cy + 7):
                for x in range(cx - 6, cx + 7):
                    if a[y, x, 3] and int(a[y, x, 2]) > 180:
                        a[y, x, :3] = np.minimum(255, a[y, x, :3].astype(int) * 1.2).astype(np.uint8)
            px(a, cx - 6, cy - 7, VIOLET)
        else:
            px(a, cx + 7, cy - 4, GLASS)
        return
    if isinstance(s, str) and s.startswith('swirl'):
        ph = int(s[-1])
        grow = min(1.0, 0.5 + ph * 0.15)
        # the orb, flaring
        R = 3 + (1 if ph >= 2 else 0)
        for y in range(cy - R - 1, cy + R + 2):
            for x in range(cx - R - 1, cx + R + 2):
                d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
                if d <= R - 1.2:
                    px(a, x, y, CORE)
                elif d <= R:
                    px(a, x, y, GLASS)
                elif d <= R + 1 and (x + y + ph) % 2 == 0:
                    px(a, x, y, VIOLET)
        # light swirling round it in a widening spiral
        for k in range(24):
            t = (k / 24) * 2 * np.pi + ph * 0.5
            rr = (7 + (k % 5)) * grow + 4
            x, y = int(round(cx + np.cos(t) * rr)), int(round(cy + np.sin(t) * rr * 0.75))
            px(a, x, y, (CORE, GLASS, VIOLET, GLASS)[(k + ph) % 4])
        # a wisp rising off it
        for k in range(3 + ph % 3):
            px(a, cx + ((k + ph) % 3) - 1, cy - R - 2 - k * 2, GLASS if k % 2 else CORE)


def journal(a, s):
    """About: writing in the journal: ink lines appearing on the right-hand
    page, a line at a time, then a fresh page."""
    xs, ys = _mask(a, (60, 60, 120, 100), lambda r, g, b: (r > 170) & (g > 150) & (b > 130))
    if len(xs) < 12 or not isinstance(s, int):
        return
    # the page: the pale pixels' right half
    mid = np.median(xs)
    sel = xs >= mid
    px0, px1 = int(xs[sel].min()) + 1, int(xs[sel].max()) - 1
    py0 = int(ys[sel].min()) + 2
    INK = (60, 44, 70)
    for line in range(s % 4):
        y = py0 + line * 2
        n = 0
        for x in range(px0, px1):
            if a[y, x, 3] and int(a[y, x, 0]) > 150 and n < (px1 - px0) - (line % 2) * 2:
                if (x + line) % 5 != 0:
                    px(a, x, y, INK)
                n += 1


CRYSTAL_HEAD = {(63, 68, 73): (70, 55, 140), (86, 99, 106): (106, 88, 192),
                (105, 121, 129): (42, 156, 192), (126, 133, 141): (4, 198, 243)}
CRYSTAL_HANDLE = {(148, 77, 89): (114, 107, 246), (179, 96, 109): (172, 103, 244)}


def crystal_hammer(f):
    """Projects (round 6): Facet arrives with a hammer conjured of crystal,
    the forge's anvil being the city's: the hammer's grey head and its
    handle recoloured in the spell's glass, only where the hammer is (raised
    overhead, or down at the anvil), in the sheet's frame."""
    def recolour(box, table):
        x0, y0, x1, y1 = box
        for y in range(max(0, y0), min(f.shape[0], y1)):
            for x in range(max(0, x0), min(f.shape[1], x1)):
                if f[y, x, 3]:
                    c = tuple(int(v) for v in f[y, x, :3])
                    if c in table:
                        f[y, x, :3] = table[c]
    recolour((18, 0, 60, 30), CRYSTAL_HEAD)
    recolour((18, 0, 66, 32), CRYSTAL_HANDLE)
    recolour((80, 58, 101, 86), CRYSTAL_HEAD)
    recolour((64, 66, 101, 84), CRYSTAL_HANDLE)
    return f


def whet(a, s):
    """Experience (round 8): the crystal whetstone's glint and the sparks
    where it bites the edge, thrown up and back off the blade (not on it,
    where the crystal's own light would swallow them), on the strokes toward
    the tip only (states: 'spark:x,y', the stone's place)."""
    if not isinstance(s, str) or not s.startswith('spark:'):
        return
    x, y = (int(v) for v in s[6:].split(','))
    # off the blade's top edge (up and left), and behind the stone (toward
    # the guard: up and right)
    for (dx, dy, c) in ((-2, -4, CORE), (1, -6, VIOLET), (-4, -7, PEACH), (3, -9, CORE),
                        (-1, -10, VIOLET), (5, -5, CORE)):
        px(a, x + dx, y + dy, c)
    px(a, x - 1, y - 2, CORE)


def pages_at(box, motes):
    """Education's book glowing faintly, a mote rising off it (box: the book)."""
    def prop(a, s):
        tint(a, box, lambda r, g, b: r + g + b > 560, 0.4, (209, 236, 248))
        if s == 1:
            px(a, *motes[0], GLASS)
            px(a, *motes[1], VIOLET)
        elif s == 0:
            px(a, *motes[2], VIOLET)
        elif s in ('hover', 'peak', 'h'):
            for m in motes:
                px(a, *m, CORE)
    return prop


def journal_at(box):
    """About's journal: ink lines appearing on the page, a line at a time."""
    def prop(a, s):
        x0, y0, x1, y1 = box
        if not isinstance(s, int):
            return
        sub = a[y0:y1, x0:x1].astype(int)
        m = (sub[..., 3] > 0) & (sub[..., 0] > 150) & (sub[..., 1] > 120)
        ys, xs = np.nonzero(m)
        if len(xs) < 8:
            return
        px0, px1, py0 = int(xs.min()) + x0 + 1, int(xs.max()) + x0 - 1, int(ys.min()) + y0 + 1
        for line in range(s % 4):
            y = py0 + line * 2
            for x in range(px0, px1):
                if a[y, x, 3] and int(a[y, x, 0]) > 150 and (x + line) % 5 != 0:
                    px(a, x, y, (60, 44, 70))
    return prop


ORB_AT = {'ponder': (107, 54), 'orb2': (99, 63), 'focus3': (63, 77)}


def runes(a, x, ground, state):
    """A small sign on the stone: 0 dim, 1 one node lit, 2 all lit."""
    marks = [(0, 0), (1, 0), (2, 0), (2, -1), (3, -2), (4, -2), (5, -2), (6, -1), (6, 0), (7, 0), (8, 0)]
    node = (4, -2)
    for (dx, dy) in marks:
        lit = state == 2 or (state == 1 and (dx, dy) == node)
        px(a, x + dx, ground + dy, CORE if lit and state == 2 else GLASS if lit else DEEP)


def doodle(a, x, y):
    """A small glowing star sketched on the sketchbook's right page, its
    centre at (x, y): a cyan cross with a white heart and violet tips."""
    for (dx, dy) in ((0, -3), (0, -2), (0, 2), (0, 3), (-3, 0), (-2, 0), (2, 0), (3, 0)):
        px(a, x + dx, y + dy, GLASS)
    for (dx, dy) in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        px(a, x + dx, y + dy, DEEP)
    for (dx, dy) in ((0, -1), (-1, 0), (0, 0), (1, 0), (0, 1)):
        px(a, x + dx, y + dy, CORE)
    for (dx, dy) in ((0, -4), (4, 0), (0, 4), (-4, 0)):
        px(a, x + dx, y + dy, VIOLET)


def sparks(a, pts, colours=(CORE, GLASS)):
    for i, (x, y) in enumerate(pts):
        px(a, x, y, colours[i % len(colours)])


def gadget_glow(a, *_):
    """The finished gadget held up, lit in the prism's colours. It is found
    in the frame itself (the opaque pixels at the top right, above the
    hood), so the legs' alignment can't move the light off it: its lighter
    pixels turn cyan, white and violet (the outline stays), a dithered halo
    sits two to four pixels out on empty pixels, and four sparkles."""
    op = a[..., 3] > 0
    ys, xs = np.nonzero(op)
    top = ys.min()
    zone = op.copy()
    zone[top + 16:] = False
    zone[:, : int(xs.min() + (xs.max() - xs.min()) * 0.76)] = False
    gy, gx = np.nonzero(zone)
    cx, cy = int(gx.mean()), int(gy.mean())
    for (y, x) in zip(gy, gx):
        r, g, b = (int(v) for v in a[y, x, :3])
        if r + g + b > 260:
            a[y, x, :3] = (CORE, GLASS, VIOLET)[(x + 2 * y) % 3]
    for dy in range(-10, 11):
        for dx in range(-10, 11):
            X, Y = cx + dx, cy + dy
            if not (0 <= Y < a.shape[0] and 0 <= X < a.shape[1]) or a[Y, X, 3]:
                continue
            near = op[max(0, Y - 4):Y + 5, max(0, X - 4):X + 5]
            if not near.any():
                continue
            d = abs(dx) + abs(dy)
            # not on the hood's side, so the light reads as the gadget's
            if dx < -3 or d > 11:
                continue
            if B4[(Y & 3) * 4 + (X & 3)] < (8 if d <= 7 else 3):
                px(a, X, Y, (GLASS, VIOLET, PEACH, DEEP)[(X + Y) % 4])
    for (dx, dy) in ((-4, -9), (8, -7), (9, 5), (3, 10)):
        px(a, cx + dx, cy + dy, CORE)


def strip_flash(a, box=(88, 60, 112, 100)):
    """Takes out a generated cyan flash (flat, off-model) inside `box`; the
    sparks are drawn instead."""
    x0, y0, x1, y1 = box
    r, g, b = a[y0:y1, x0:x1, 0].astype(int), a[y0:y1, x0:x1, 1].astype(int), a[y0:y1, x0:x1, 2].astype(int)
    m = (b > 180) & (r < 120) & (g > 120)
    a[y0:y1, x0:x1][m] = 0


def burst(a, cx, cy, stage):
    """The shard struck: prism sparks out from (cx, cy). Stage 1 short rays
    and a white core; stage 2 the sparks flown further, scattered, dimmer."""
    rays = ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1), (0, -1))
    cols = (GLASS, VIOLET, PEACH, CORE)
    if stage == 1:
        for i, (dx, dy) in enumerate(rays[:7]):
            n = 9 + (i % 2) if dy == 0 else 7 + (i % 2)
            for k in range(2, n):
                px(a, cx + dx * k, cy + dy * k - (1 if dy == 0 else 0),
                   DEEP if k >= n - 2 else cols[(i + k) % 4])
        # sparks skidding off the anvil's face, both ways
        for (dx, dy) in ((-11, 1), (-13, 0), (11, 1), (13, 0), (-6, -9), (7, -10), (0, -10)):
            px(a, cx + dx, cy + dy, CORE if abs(dx) < 12 else GLASS)
        for (dx, dy) in ((-2, 0), (2, 0), (0, -2), (-1, -1), (1, -1), (-1, 1), (1, 1)):
            px(a, cx + dx, cy + dy, GLASS)
        for (dx, dy) in ((0, 0), (1, 0), (0, -1), (-1, 0), (0, 1)):
            px(a, cx + dx, cy + dy, CORE)
    else:
        pts = ((-8, -4), (-6, -9), (-11, -2), (9, -6), (12, -2), (10, -11), (-3, -14),
               (14, 2), (-13, 3), (6, -15), (16, -7), (-9, -12),
               (-17, 1), (18, -1), (-4, -19), (3, -21), (-15, -8), (13, -14), (19, 3), (-19, -3))
        for i, (dx, dy) in enumerate(pts):
            x, y = cx + dx, cy + dy
            if 0 <= y < a.shape[0] and 0 <= x < a.shape[1] and a[y, x, 3] == 0:
                px(a, x, y, cols[i % 4])
                if i % 3 == 0 and a[y + 1, x, 3] == 0:
                    px(a, x, y + 1, DEEP)


def shimmer(a, x, y, s):
    """The iridescent shard on the anvil catching the light at rest."""
    if s == 1:
        px(a, x, y, CORE)
    elif s == 2:
        px(a, x + 2, y + 2, VIOLET)
        px(a, x + 1, y + 1, CORE)


def check(a, x, y):
    for (dx, dy) in ((0, 0), (1, 1), (2, 0), (3, -1), (4, -2)):
        px(a, x + dx, y + dy, CORE)


def runs(name, up, down):
    up_f = [GEN / f'gs-{name}-up-01' / f'frame-{i:02d}.png' for i in up]
    if down == 'reverse':
        down_f = list(reversed(up_f))
    else:
        down_f = [GEN / f'gs-{name}-down-01' / f'frame-{i:02d}.png' for i in down]
    return up_f, down_f


def build(name, cfg, site):
    src = cfg.get('src', name)
    base = mb.load(REQ / f'gs-{src}-base.png')
    mb.LEGS = legs_box(base)
    kind = cfg['kind']
    line = seat_row(base) if kind == 'seat' else ground_row(base)
    # Seated on a bench with the feet on the walkway (round 5): the seat is
    # under the thighs, a lower leg's length above the feet.
    if cfg.get('leg'):
        line = ground_row(base) - cfg['leg']
    if cfg.get('seat_at'):
        line = cfg['seat_at'][1]
    waist = line - cfg['waist']
    prop = cfg.get('prop', lambda a, s: None)

    frames, hold_rest, seq = [], [], []
    load = lambda src: base.copy() if src == 'base' else clean(mb.load(GEN / src), base, None)
    if cfg.get('rest_frames'):
        # Rest from generated frames: (gen path or 'base', prop state, hold).
        cache = {}
        for (src_, state, hold) in cfg['rest_frames']:
            if (src_, state) not in cache:
                f = load(src_)
                prop(f, state)
                cache[(src_, state)] = len(frames)
                frames.append(f)
            seq.append(cache[(src_, state)])
            hold_rest.append(hold)
    cache = {}
    for (k, state, hold) in ([] if cfg.get('rest_frames') else cfg['rest']):
        if (k, state) not in cache:
            f = breathe(base, waist, k) if k else base.copy()
            prop(f, state)
            cache[(k, state)] = len(frames)
            frames.append(f)
        seq.append(cache[(k, state)])
        hold_rest.append(hold)
    rest = {'start': 0, 'frames': len(frames), 'hold': hold_rest, 'sequence': seq}

    # Gesture: generated frames, or the scripted nod.
    start = len(frames)
    holds = []
    if cfg.get('gesture_frames'):
        for (src_, state, hold) in cfg['gesture_frames']:
            f = load(src_)
            prop(f, state)
            frames.append(f)
            holds.append(hold)
    elif cfg.get('nod'):
        for k, h in ((1, 110), (2, 120), (2, 700), (1, 120), (0, 110)):
            f = base.copy()
            if k:
                f = breathe(base, cfg['nod'], k)
            prop(f, 'hover')
            frames.append(f)
            holds.append(h)
    else:
        up_f, down_f = runs(src, cfg['up'], cfg['down'])
        key = REQ / f'gs-{src}-key.png'
        up_h = UP[-len(up_f):]
        items = [(p, h) for p, h in zip(up_f, up_h)] + [(key, cfg.get('peak', 700))] + \
                [(p, h) for p, h in zip(down_f, DOWN)]
        for i, (src, h) in enumerate(items):
            f = clean(mb.load(src), base, None)
            prop(f, 'peak' if src == key else 'hover')
            frames.append(f)
            holds.append(h)
    gesture = {'start': start, 'frames': len(frames) - start, 'hold': holds}

    # Seated on the walkways' benches (round 6): the bench is built first,
    # to the footer bench's height, and the pose fits it: `shins` rows come
    # out of the lower legs (spread through them), so the feet rest on the
    # walkway in front of a seat a quarter of Facet's height up.
    if cfg.get('shins'):
        n = cfg['shins']
        g = ground_row(base)
        rows = sorted({int(round(v)) for v in np.linspace(g - 24, g - 9, n)})
        frames = [np.concatenate([np.zeros((len(rows),) + f.shape[1:], f.dtype),
                                  np.delete(f, rows, axis=0)], axis=0) for f in frames]
        base = np.concatenate([np.zeros((len(rows),) + base.shape[1:], base.dtype),
                               np.delete(base, rows, axis=0)], axis=0)
        line += len(rows)
    union = np.zeros(frames[0].shape[:2], bool)
    for f in frames:
        union |= f[..., 3] > 0
    ys, xs = np.nonzero(union)
    x0, y0, x1, y1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
    frames = [f[y0:y1, x0:x1] for f in frames]
    if cfg.get('post'):
        frames = [cfg['post'](np.ascontiguousarray(f).copy()) for f in frames]
    if cfg.get('mirror'):
        frames = [np.ascontiguousarray(f[:, ::-1]) for f in frames]
    sheet = np.concatenate(frames, axis=1)
    Image.fromarray(sheet, 'RGBA').save(Path(site) / 'src/assets/mascot' / f'host-{name}.png')
    Image.fromarray(sheet, 'RGBA').resize((sheet.shape[1] * 4, sheet.shape[0] * 4), Image.NEAREST).save(
        OUT / f'host-{name}@4x.png')
    b = base[y0:y1, x0:x1]
    if cfg.get('mirror'):
        b = b[:, ::-1]
    op = b[..., 3] > 0
    ay = line - y0
    row = np.nonzero(op[ay])[0]
    return {
        'frames': len(frames),
        'frameWidth': int(x1 - x0),
        'frameHeight': int(y1 - y0),
        'clips': {'rest': rest, 'gesture': gesture},
        'kind': 'stand' if kind != 'seat' else 'seat',
        'anchor': {'x': int(cfg['seat_at'][0] - x0) if cfg.get('seat_at') else int((row.min() + row.max()) // 2),
                   'y': int(ay)},
    }


def breath_loop(states=(None,), period=3200):
    """Breath in two halves; any prop states alternate across the loop."""
    half = period // 2
    if len(states) == 1:
        return [(0, states[0], half), (1, states[0], half)]
    q = period // 4
    return [(0, states[0], q), (0, states[1], q), (1, states[0], q), (1, states[1], q)]


HOSTS = {}


def main():
    site = sys.argv[1]
    e_base = mb.load(REQ / 'gs-education-base.png')
    E_SEAT = seat_row(e_base)
    f_base = mb.load(REQ / 'gs-focus-base.png')
    F_GROUND = ground_row(f_base)
    FORGE_WAIST = ground_row(mb.load(REQ / 'gs-forge-base.png')) - 40
    HOSTS.update({
        'experience': dict(kind='seat', waist=12, up=range(1, 6), down='reverse', rest=breath_loop()),
        'education': dict(kind='seat', waist=12, up=range(1, 6), down=range(1, 6),
                          rest=[(0, 'lit', 900), (0, 'dim', 900), (1, 'lit', 900), (1, 'dim', 800)],
                          prop=lambda f, s: (books(f, 4, E_SEAT), lantern(f, 19, E_SEAT - 6, 0 if s == 'dim' else 1))),
        'skills': dict(kind='stand', waist=48, up=range(1, 6), down=range(1, 6),
                       rest=[(0, 0, 600), (0, 1, 600), (1, 2, 600), (1, 1, 600)],
                       prop=lambda f, s: shard(
                           f, 95, 44 - (s if isinstance(s, int) else 1),
                           {'hover': 'narrow', 'peak': 'edge'}.get(s, 'wide') if isinstance(s, str) else 'wide',
                           3 if s == 'peak' else 1 if s == 'hover' else 0)),
        'focus': dict(kind='stand', waist=36, up=(1, 2), down=(5, 6), peak=900,
                      rest=[(0, 0, 600), (0, 1, 600), (1, 0, 600), (1, 1, 600)],
                      prop=lambda f, s: runes(f, 107, F_GROUND, 2 if s in ('hover', 'peak') else s or 0)),
        'stats': dict(kind='seat', waist=12, up=range(1, 6), down='reverse', rest=breath_loop(),
                      prop=lambda f, s: check(f, 44, 38) if s == 'peak' else None),
    })
    HOSTS.update({
        # Skills (Tristan, 2026-12-02; architecture round 5): leans back
        # against a pinnacle on the cornice, facing left, a rune tile over
        # the open palm cycling through code marks; hover: it flares.
        # The architecture's round (Tristan, 2026-12-02): new concepts.
        # About plays a handheld game on its bench; hover: holds it out to
        # show you. Experience, a traveller resting with a lantern staff;
        # hover: lifts the lantern, turns to you. Education reads a book
        # floating before it; hover: closes it and waves. Focus areas gazes
        # into a scrying orb; hover: lifts it to you, brighter.
        # Round 7 (Tristan, 2026-12-02): the bench sitters are made from the
        # footer's seated figure (mugseat), which sits the footer bench as it
        # should, so every bench is a footer-bench variant at its height and
        # the character stays one size: its seat is the footer bench's seat
        # point (the frame padded into 128 at (25, 22)). Focus areas sits on
        # the walkway's edge like Stats and Contact, made from Stats' pose.
        'about': dict(src='journal2', kind='seat', waist=24, seat_at=(82, 95),
                      rest=[(0, 0, 700), (0, 1, 700), (1, 2, 700), (1, 3, 900)], prop=journal_at((50, 55, 100, 85)),
                      gesture_frames=[('gs-journal2-anim-01/frame-01.png', 'h', 120),
                                      ('gs-journal2-anim-01/frame-02.png', 'h', 130),
                                      ('gs-journal2-anim-01/frame-03.png', 'h', 140),
                                      ('gs-journal2-key-01/frame-00.png', 'h', 1500),
                                      ('gs-journal2-anim-01/frame-03.png', 'h', 140),
                                      ('gs-journal2-anim-01/frame-02.png', 'h', 130),
                                      ('gs-journal2-anim-01/frame-01.png', 'h', 120)]),
        'education': dict(src='read2', kind='seat', waist=24, seat_at=(82, 95),
                          rest=breath_loop(states=(0, 1), period=3200),
                          prop=pages_at((62, 50, 96, 80), ((82, 48), (88, 44), (74, 46))),
                          # hover (round 8): the book closes by itself and
                          # settles into the lap; Facet looks up at you
                          gesture_frames=[('gs-read3-anim-01/frame-01.png', 'h', 120),
                                          ('gs-read3-anim-01/frame-03.png', 'h', 140),
                                          ('gs-read3-anim-01/frame-05.png', 'h', 150),
                                          ('gs-read3-key-01/frame-00.png', 'x', 1500),
                                          ('gs-read3-anim-01/frame-05.png', 'h', 150),
                                          ('gs-read3-anim-01/frame-03.png', 'h', 140),
                                          ('gs-read3-anim-01/frame-01.png', 'h', 120)]),
        # Experience: the sword held still by the right hand, the whetstone
        # in the left drawn along the blade, hilt to tip and back (frames
        # composited so only the left hand moves), sparks where it bites.
        # Experience (round 8): the sword held still, the left hand drawing a
        # slim crystal whetstone along the edge from the middle to the tip
        # (sparks), then lifted a little and brought back (none). Frames made
        # on one clean base: its sword is the only sword; the arm alone comes
        # from PixelLab's redraws (tools: gen/gs-hone3-final).
        'experience': dict(src='hone4', kind='seat', waist=24, seat_at=(82, 95), prop=whet,
                           # one stroke a second (round 9)
                           rest_frames=[('gs-hone3-final/k0.png', 0, 230),
                                        ('gs-hone3-final/k1.png', 'spark:58,88', 150),
                                        ('gs-hone3-final/k2.png', 'spark:53,92', 150),
                                        ('gs-hone3-final/k3.png', 'spark:48,96', 200),
                                        ('gs-hone3-final/u0.png', 0, 135),
                                        ('gs-hone3-final/u1.png', 0, 135)],
                           # the head lifting through every in-between (round 9)
                           gesture_frames=[(f'gs-hone4-hover/m{i}.png', 0, h) for i, h in
                                           ((0, 90), (1, 90), (2, 100), (3, 100), (4, 110), (5, 120),
                                            (6, 1400), (5, 110), (4, 100), (3, 90), (2, 90), (1, 80),
                                            (0, 80))]),
        # Focus areas (round 8): back on a bench, the footer's seated figure
        # cradling the orb in both hands, gazing into it; hover: it flares,
        # light swirling round it, and Facet leans back a little.
        'focus': dict(src='focus3', kind='seat', waist=24, seat_at=(82, 95),
                      rest=breath_loop(states=(0, 1), period=3000), prop=ponder,
                      # round 9: the flare builds (the orb brightening and
                      # growing, rings of light forming, the swirl) with Facet
                      # leaning back a little, eyes on the orb throughout; held,
                      # then easing back the same way
                      gesture_frames=[('gs-focus4-anim-01/frame-01.png', None, 130),
                                      ('gs-focus4-anim-01/frame-02.png', None, 130),
                                      ('gs-focus4-anim-01/frame-03.png', None, 130),
                                      ('gs-focus4-anim-01/frame-06.png', None, 130),
                                      ('gs-focus4-anim-01/frame-07.png', None, 140),
                                      ('gs-focus4-key-01/frame-00.png', None, 220),
                                      ('gs-focus4-anim-01/frame-08.png', None, 220),
                                      ('gs-focus4-key-01/frame-00.png', None, 220),
                                      ('gs-focus4-anim-01/frame-08.png', None, 220),
                                      ('gs-focus4-key-01/frame-00.png', None, 220),
                                      ('gs-focus4-anim-01/frame-07.png', None, 130),
                                      ('gs-focus4-anim-01/frame-06.png', None, 120),
                                      ('gs-focus4-anim-01/frame-02.png', None, 120),
                                      ('gs-focus4-anim-01/frame-01.png', None, 120)]),
        'skills': dict(src='lean', kind='stand', waist=44,
                       rest=[(0, 0, 900), (1, 1, 900), (0, 2, 900), (1, 3, 900)],
                       gesture_frames=[('base', 'rise1', 90), ('base', 'rise2', 90),
                                       ('base', 'fan1', 110), ('base', 'fan2', 1100),
                                       ('base', 'fan1', 110), ('base', 'merge', 100),
                                       ('base', 0, 120)],
                       prop=lambda f, s: glyph(f, 55, 37, s)),
        # Projects at the forge (Tristan, 2026-12-01): kneels at an anvil
        # and hammers an iridescent shard, prism sparks bursting at each
        # strike (the rest loop); hover lowers the hammer, looks up at you
        # and waves.
        'projects': dict(src='forge', kind='stand', waist=40, post=crystal_hammer,
                         # two strikes, each: raised, wind, strike, sparks,
                         # the hammer lifting off the shard (round 4: a
                         # recovery frame so the arm never pops up). Round 5
                         # (Tristan, 2026-12-02: too fast, wants a rhythm with
                         # weight): 0.9 s a strike, a held wind-up, a hit-stop
                         # on contact with the body dipping 1 px, a bigger burst.
                         rest_frames=[('base', 0, 300),
                                      ('gs-forge-swing-01/frame-01.png', 0, 150),
                                      ('gs-forge-swing-01/frame-02.png', 'hit', 110),
                                      ('gs-forge-swing-01/frame-02.png', 'fly', 140),
                                      ('gs-forge-swing-01/frame-06.png', 0, 200),
                                      ('base', 2, 300),
                                      ('gs-forge-swing-01/frame-01.png', 0, 150),
                                      ('gs-forge-swing-01/frame-02.png', 'hit', 110),
                                      ('gs-forge-swing-01/frame-02.png', 'fly', 140),
                                      ('gs-forge-swing-01/frame-06.png', 0, 200)],
                         gesture_frames=[('gs-forge-swing-01/frame-01.png', 0, 100),
                                         ('gs-forge-wave-01/frame-04.png', 'hover', 110),
                                         ('gs-forge-wave-01/frame-05.png', 'hover', 110),
                                         ('gs-forge-wave-01/frame-06.png', 'hover', 120),
                                         ('gs-forge-wave-01/frame-07.png', 'hover', 140),
                                         ('gs-forge-wave-01/frame-08.png', 'hover', 900),
                                         ('gs-forge-wave-01/frame-07.png', 'hover', 140),
                                         ('gs-forge-wave-01/frame-06.png', 'hover', 120),
                                         ('gs-forge-wave-01/frame-05.png', 'hover', 110),
                                         ('gs-forge-wave-01/frame-04.png', 'hover', 110),
                                         ('gs-forge-swing-01/frame-01.png', 0, 100)],
                         prop=lambda f, s: (
                             strip_flash(f),
                             f.__setitem__(slice(None), breathe(f, FORGE_WAIST, 1)) if s == 'hit' else None,
                             burst(f, 100, 94, 1) if s == 'hit' else
                             burst(f, 100, 94, 2) if s == 'fly' else
                             shimmer(f, 96, 89, s) if s in (1, 2) else None)),
    })
    only = sys.argv[2:]
    out = {}
    for name, cfg in HOSTS.items():
        if only and name not in only:
            continue
        out[f'host-{name}'] = build(name, cfg, site)
        print(name, json.dumps({k: out[f'host-{name}'][k] for k in ('frames', 'frameWidth', 'frameHeight', 'anchor')}))
    (OUT / 'hosts.json').write_text(json.dumps(out, indent=2) + '\n')


if __name__ == '__main__':
    main()
