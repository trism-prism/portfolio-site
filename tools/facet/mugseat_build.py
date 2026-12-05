"""Build the footer's seated figure (rounds 75 to 81): rest and cheers.

Inputs, all generated from the approved pose (B2 with the head turned,
gen/mugseat-turn-01 frame 0, palette-locked as requests/mugseat-base.png):
  rest    the pose itself, still (round 80: no breathing)
  cheers  gen/mugcheers-up-01 frames 1-5, the peak, gen/mugcheers-down-01
          frames 1-5 (each half animated between fixed frames); the peak
          (gen/mugcheers-key-01 frame 0, aligned as requests/mugcheers-key.png)
          raises the mug in the right arm alone and faces the viewer (round 80).
  The sip (rounds 79 and 80, gen/mugsip-*) was removed in round 81.
  sword   B2's own sword, lifted out (round 77), mirrored (round 78, A)

Every frame is:
  1. palette-locked to the 28 colours (normalise.lock), hard alpha;
  2. aligned to the base by its legs (whole pixels; the clips may drift);
  3. cleared of PixelLab's drawn steam (the scene draws its own): a patch of
     the steam white mostly bordered by empty space goes, and a thin white
     streak over the hood takes the hood's colour; then cut to its largest
     connected piece, which drops stray sparkles; in the cheers, steam white
     more than a row above the mug's top goes too;
  4. given back the base's legs (the boots stay planted);
  5. given the sword, in front of the figure, except where a cheers frame's
     raised arm crosses the hilt (the arm passes in front of it);
  6. given the mug's material (--mug crystal | iron | ceramic; crystal,
     approved in round 80): the mug's own pixels, shaded across its width in
     palette colours.

Writes out/mugseat.png (one row: rest, cheers) and out/mugseat.json:
the frame size, each clip's start, frames and per-frame hold in ms, the feet
point (the middle of the boots' bottom row, where the figure meets the
floor), the seat row (where it sits on the bench) and the mug's rim at rest
(where the scene's steam rises), and where the frame goes from the pier and
the floor line.

Usage: python tools/facet/mugseat_build.py [--mug crystal|iron|ceramic]
"""
import json
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

from normalise import lock, oklab, read_palette

HERE = Path(__file__).resolve().parent
GEN = HERE / 'gen'
OUT = HERE / 'out'
BASE = HERE / 'requests' / 'mugseat-base.png'
SWORD_FROM = GEN / 'mugseat-ref-01' / 'frame-01.png'  # B2, with its sword
EDIT = GEN / 'mugseat-turn-01' / 'frame-00.png'       # B2 turned, no sword
EDIT_SHIFT = 14  # the edit drew the figure this far left of B2

# Regions in the base frame (x0, y0, x1, y1), end-exclusive.
LEGS = (36, 96, 76, 118)
HOOD = (40, 0, 76, 46)  # where a thin steam streak takes the hood's colour
HILT_ROWS = (55, 80)  # where the raised cheers arm may cross the hilt
SWORD_TIP = (82, 115)  # round 78, A: the point on the floor by the left boot
SEAT_ROW = 85  # the row the figure sits on (thighs on the plank)
PLACE_X = -24  # the hood's middle, from the pier's centre
PLACE_FEET = 12  # the boots' bottom row, below the floor line

REQ = HERE / 'requests'
# Each clip: frames as (source, hold in ms).
CLIPS = [
    ('rest', [(BASE, 1000)]),
    ('cheers', [
        *[(GEN / 'mugcheers-up-01' / f'frame-{i:02d}.png', h)
          for i, h in zip(range(1, 6), (100, 100, 110, 120, 140))],
        (REQ / 'mugcheers-key.png', 700),
        *[(GEN / 'mugcheers-down-01' / f'frame-{i:02d}.png', h)
          for i, h in zip(range(1, 6), (140, 120, 110, 100, 100))],
    ]),
]

# The mug's materials: (left, middle, right) across its width, its shaded
# edge, its rim, its highlight; palette colours only.
MUGS = {
    'crystal': ('#726bf6', '#ac67f4', '#d1befb', '#726bf6', '#d1befb', '#04c6f3'),
    'iron': ('#3f4449', '#56636a', '#7e858d', '#3f4449', '#697981', '#7e858d'),
}

PAL = read_palette()
PAL_LAB = oklab(PAL)


def load(path):
    a = np.array(Image.open(path).convert('RGBA'))
    out, _, _ = lock(a, PAL, PAL_LAB)
    return out


def shift(a, dx, dy):
    out = np.zeros_like(a)
    h, w = a.shape[:2]
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    out[yd, xd] = a[ys, xs]
    return out


def align(a, base, reach=6):
    x0, y0, x1, y1 = LEGS
    best = None
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            s = shift(a, dx, dy)[y0:y1, x0:x1]
            b = base[y0:y1, x0:x1]
            miss = ((s[..., 3] > 0) != (b[..., 3] > 0)).sum()
            diff = (np.abs(s[..., :3].astype(int) - b[..., :3]).sum(-1) > 0).sum()
            score = miss * 4 + diff
            if best is None or score < best[0]:
                best = (score, dx, dy)
    return shift(a, best[1], best[2]), best[1:]


def largest(a):
    op = a[..., 3] > 0
    h, w = op.shape
    lab = np.zeros((h, w), int)
    sizes = {}
    n = 0
    for y in range(h):
        for x in range(w):
            if op[y, x] and not lab[y, x]:
                n += 1
                lab[y, x] = n
                q = deque([(y, x)])
                c = 0
                while q:
                    cy, cx = q.popleft()
                    c += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = cy + dy, cx + dx
                            if 0 <= yy < h and 0 <= xx < w and op[yy, xx] and not lab[yy, xx]:
                                lab[yy, xx] = n
                                q.append((yy, xx))
                sizes[n] = c
    out = a.copy()
    if sizes:
        out[lab != max(sizes, key=sizes.get)] = 0
    return out


STEAM = (0xf1, 0xf8, 0xfb)


def unsteam(a):
    """Clear the generated steam; keep the mug's and pauldron's highlights."""
    h, w = a.shape[:2]
    white = (a[..., 3] > 0) & np.all(a[..., :3] == STEAM, axis=-1)
    seen = np.zeros((h, w), bool)
    hx0, hy0, hx1, hy1 = HOOD
    for y in range(h):
        for x in range(w):
            if not white[y, x] or seen[y, x]:
                continue
            comp, q = [], deque([(y, x)])
            seen[y, x] = True
            while q:
                cy, cx = q.popleft()
                comp.append((cy, cx))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = cy + dy, cx + dx
                        if 0 <= yy < h and 0 <= xx < w and white[yy, xx] and not seen[yy, xx]:
                            seen[yy, xx] = True
                            q.append((yy, xx))
            ring = {(cy + dy, cx + dx) for cy, cx in comp for dy in (-1, 0, 1) for dx in (-1, 0, 1)}
            ring = [(yy, xx) for yy, xx in ring if 0 <= yy < h and 0 <= xx < w and not white[yy, xx]]
            empty = sum(a[yy, xx, 3] == 0 for yy, xx in ring)
            ys = [c[0] for c in comp]
            xs = [c[1] for c in comp]
            if ring and empty / len(ring) > 0.5:
                for cy, cx in comp:
                    a[cy, cx] = 0
            elif (max(xs) - min(xs) <= 1 and hx0 <= min(xs) and max(xs) < hx1
                  and hy0 <= min(ys) and max(ys) < hy1):
                for cy, cx in comp:
                    for dx in (-1, 1, -2, 2):
                        xx = cx + dx
                        if 0 <= xx < w and a[cy, xx, 3] and not white[cy, xx]:
                            a[cy, cx] = a[cy, xx]
                            break
    return a


MUG = (0xea, 0xda, 0xdd)
MUG_SIDE = {(0xd9, 0xc8, 0xd0), (0xc3, 0xb3, 0xbc), STEAM, MUG}


def mug_patch(a):
    """The mug: the largest patch of its body colour (strays are elsewhere)."""
    op = a[..., 3] > 0
    mug = op & np.all(a[..., :3] == MUG, axis=-1)
    body = np.zeros_like(a)
    body[mug] = 255
    return largest(body)[..., 3] > 0


def unsteam_mug(a):
    """Cheers: clear steam white more than a row above the mug's top."""
    op = a[..., 3] > 0
    ys, xs = np.nonzero(mug_patch(a))
    if not len(ys):
        return a
    top = ys.min()
    near = xs[ys <= top + 3]
    x0, x1 = near.min() - 2, near.max() + 2
    white = op & np.all(a[..., :3] == STEAM, axis=-1)
    for y, x in zip(*np.nonzero(white)):
        if y >= top - 1 or not x0 <= x <= x1:
            continue
        a[y, x] = 0
        for dx in (-1, 1, -2, 2, -3, 3):
            xx = x + dx
            if 0 <= xx < a.shape[1] and a[y, xx, 3] and not white[y, xx]:
                a[y, x] = a[y, xx]
                break
    return a


def hexrgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def recolour_mug(a, style):
    """The mug's own pixels in a material, shaded across its width."""
    if style == 'ceramic':
        return a
    left, mid, right, edge, rim, shine = (hexrgb(c) for c in MUGS[style])
    patch = mug_patch(a)
    ys, xs = np.nonzero(patch)
    if not len(ys):
        return a
    y0, y1, x0, x1 = ys.min() - 1, ys.max() + 1, xs.min() - 1, xs.max() + 1
    # grow from the body through its own light colours, inside its box
    mug = patch.copy()
    q = deque(zip(ys, xs))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if (y0 <= yy <= y1 and x0 <= xx <= x1 and not mug[yy, xx] and a[yy, xx, 3]
                    and tuple(a[yy, xx, :3]) in MUG_SIDE):
                mug[yy, xx] = True
                q.append((yy, xx))
    my, mx = np.nonzero(mug)
    top, lx, rx = my.min(), mx.min(), mx.max()
    for y, x in zip(my, mx):
        c = tuple(int(v) for v in a[y, x, :3])
        t = (x - lx) / max(1, rx - lx)
        if c == STEAM:
            a[y, x, :3] = shine
        elif c != MUG:
            a[y, x, :3] = edge
        elif y == top:
            a[y, x, :3] = rim
        else:
            a[y, x, :3] = left if t < 0.3 else mid if t < 0.75 else right
    return a


def paste_box(a, src, box):
    x0, y0, x1, y1 = box
    a[y0:y1, x0:x1] = src[y0:y1, x0:x1]


def sword():
    """B2's sword: the pixels the turn edit removed, its largest piece, mirrored."""
    b2 = load(SWORD_FROM)
    ed = load(EDIT)
    al = shift(ed, EDIT_SHIFT, 0)
    h, w = b2.shape[:2]
    xs = np.arange(w)[None, :]
    ys = np.arange(h)[:, None]
    left = xs < 56
    diff = np.abs(b2[..., :3].astype(int) - al[..., :3]).sum(-1)
    m = (b2[..., 3] > 0) & left & ((al[..., 3] == 0) | ((diff > 90) & (ys > 50) & (ys < 90)))
    s = np.zeros_like(b2)
    s[m] = b2[m]
    s = largest(s)
    ys_, xs_ = np.nonzero(s[..., 3])
    s = s[ys_.min():ys_.max() + 1, xs_.min():xs_.max() + 1]
    return s[:, ::-1]


def hood_cx(a):
    op = a[..., 3] > 0
    top = np.nonzero(op.any(1))[0].min()
    xs = np.nonzero(op[top:top + 14].any(0))[0]
    return (xs.min() + xs.max() + 1) // 2


def main():
    style = sys.argv[sys.argv.index('--mug') + 1] if '--mug' in sys.argv else 'crystal'
    assert style == 'ceramic' or style in MUGS, style
    base = load(BASE)
    sw = sword()
    sh, swd = sw.shape[:2]
    sx, sy = SWORD_TIP[0] - (swd - 1), SWORD_TIP[1] - (sh - 1)
    frames, meta, start = [], {}, 0
    for name, clip in CLIPS:
        hold = [h for _, h in clip]
        for src, _ in clip:
            a = load(src)
            a, off = align(a, base)
            a = unsteam(a)
            if name != 'rest':
                a = unsteam_mug(a)
            a = largest(a)
            paste_box(a, base, LEGS)
            moved = (np.abs(a.astype(int) - base).sum(-1) > 0) & (a[..., 3] > 0)
            for yy in range(sh):
                for xx in range(swd):
                    if sw[yy, xx, 3] == 0:
                        continue
                    y, x = sy + yy, sx + xx
                    if name == 'cheers' and HILT_ROWS[0] <= y < HILT_ROWS[1] and moved[y, x]:
                        continue
                    a[y, x] = sw[yy, xx]
            frames.append(recolour_mug(a, style))
        meta[name] = {'start': start, 'frames': len(clip), 'hold': hold}
        start += len(clip)
    # Trim every frame to the union of their boxes, plus one clear pixel.
    union = np.zeros(frames[0].shape[:2], bool)
    for f in frames:
        union |= f[..., 3] > 0
    ys, xs = np.nonzero(union)
    x0, y0, x1, y1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
    frames = [f[y0:y1, x0:x1] for f in frames]
    fw, fh = x1 - x0, y1 - y0
    sheet = np.concatenate(frames, axis=1)
    Image.fromarray(sheet, 'RGBA').save(OUT / 'mugseat.png')
    # Points, in the trimmed frame.
    b = base[y0:y1, x0:x1]
    feet_y = int(np.nonzero(b[..., 3].any(1))[0].max())
    bx = np.nonzero(b[feet_y, :, 3])[0]
    bright = {tuple(PAL[i]) for i in range(len(PAL)) if PAL[i].astype(int).sum() > 640}
    mug = [(x, y) for y in range(52 - y0, 72 - y0) for x in range(44 - x0, 64 - x0)
           if b[y, x, 3] and tuple(b[y, x, :3]) in bright]
    mx = sorted(p[0] for p in mug)
    my = min(p[1] for p in mug)
    info = {
        'material': style,
        'frames': len(frames),
        'frameWidth': int(fw),
        'frameHeight': int(fh),
        'clips': meta,
        'feet': {'x': int((bx.min() + bx.max()) // 2), 'y': feet_y},
        'seatRow': SEAT_ROW - int(y0),
        'mug': {'x': int(mx[len(mx) // 2]), 'y': int(my)},
        # Where the frame's top-left goes in the scene, from the lantern's
        # pier and the floor line (round 78's mock): the hood's middle 24 px
        # left of the pier, the boots 12 px onto the floor.
        'place': {'x': int(PLACE_X - hood_cx(base) + x0), 'y': int(PLACE_FEET - feet_y)},
    }
    (OUT / 'mugseat.json').write_text(json.dumps(info, indent=2) + '\n')
    Image.fromarray(sheet, 'RGBA').resize((sheet.shape[1] * 4, sheet.shape[0] * 4), Image.NEAREST).save(OUT / 'mugseat@4x.png')
    print(json.dumps(info, indent=1))


if __name__ == '__main__':
    main()
