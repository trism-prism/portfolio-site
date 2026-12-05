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
GEN, REQ, OUT = HERE / 'gen', HERE / 'requests', HERE / 'out'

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
            for k in range(1, 5 + (i % 2)):
                px(a, cx + dx * k, cy + dy * k - (1 if dy == 0 else 0), cols[(i + k) % 4])
        for (dx, dy) in ((0, 0), (1, 0), (0, -1), (-1, 0)):
            px(a, cx + dx, cy + dy, CORE)
    else:
        pts = ((-8, -4), (-6, -9), (-11, -2), (9, -6), (12, -2), (10, -11), (-3, -14),
               (14, 2), (-13, 3), (6, -15), (16, -7), (-9, -12))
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

    union = np.zeros(frames[0].shape[:2], bool)
    for f in frames:
        union |= f[..., 3] > 0
    ys, xs = np.nonzero(union)
    x0, y0, x1, y1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
    frames = [f[y0:y1, x0:x1] for f in frames]
    sheet = np.concatenate(frames, axis=1)
    Image.fromarray(sheet, 'RGBA').save(Path(site) / 'src/assets/mascot' / f'host-{name}.png')
    Image.fromarray(sheet, 'RGBA').resize((sheet.shape[1] * 4, sheet.shape[0] * 4), Image.NEAREST).save(
        OUT / f'host-{name}@4x.png')
    b = base[y0:y1, x0:x1]
    op = b[..., 3] > 0
    ay = line - y0
    row = np.nonzero(op[ay])[0]
    return {
        'frames': len(frames),
        'frameWidth': int(x1 - x0),
        'frameHeight': int(y1 - y0),
        'clips': {'rest': rest, 'gesture': gesture},
        'kind': 'stand' if kind != 'seat' else 'seat',
        'anchor': {'x': int((row.min() + row.max()) // 2), 'y': int(ay)},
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
        # Tristan, 2026-12-01: About sketches in a book on the ledge; hover
        # turns the book round to show a small glowing doodle.
        'about': dict(src='about2', kind='seat', waist=12, up=range(1, 6), down=range(1, 6),
                      rest=breath_loop(),
                      prop=lambda f, s: doodle(f, 97, 58) if s == 'peak' else None),
        # Projects at the forge (Tristan, 2026-12-01): kneels at an anvil
        # and hammers an iridescent shard, prism sparks bursting at each
        # strike (the rest loop); hover lowers the hammer, looks up at you
        # and waves.
        'projects': dict(src='forge', kind='stand', waist=40,
                         # two strikes, each: raised, wind, strike, sparks,
                         # the hammer lifting off the shard (round 4: a
                         # recovery frame so the arm never pops up)
                         rest_frames=[('base', 0, 130),
                                      ('gs-forge-swing-01/frame-01.png', 0, 70),
                                      ('gs-forge-swing-01/frame-02.png', 'hit', 80),
                                      ('gs-forge-swing-01/frame-02.png', 'fly', 90),
                                      ('gs-forge-swing-01/frame-06.png', 0, 90),
                                      ('base', 2, 120),
                                      ('gs-forge-swing-01/frame-01.png', 0, 70),
                                      ('gs-forge-swing-01/frame-02.png', 'hit', 80),
                                      ('gs-forge-swing-01/frame-02.png', 'fly', 90),
                                      ('gs-forge-swing-01/frame-06.png', 0, 90)],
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
                             burst(f, 100, 94, 1) if s == 'hit' else
                             burst(f, 100, 94, 2) if s == 'fly' else
                             shimmer(f, 96, 89, s) if s in (1, 2) else None)),
        # Focus Areas (Tristan, 2026-12-01): constellation weaving. The
        # sprite breathes with its finger raised; the constellation itself
        # is drawn live over it (components/mascot/constellation.ts). Hover:
        # turns down to the viewer and nods.
        'focus': dict(src='weave', kind='seat', waist=12, rest=breath_loop(period=2800),
                      gesture_frames=[(f'gs-weave-up-01/frame-{i:02d}.png', 'hover', h) for i, h in
                                      ((2, 110), (3, 120), (4, 900), (3, 120), (2, 110))]),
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
