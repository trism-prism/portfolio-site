"""Facet's intro home (Tristan, 2026-12-01): clinging to the left tower by
magic. Idle (24 frames: breath and a pulsing sigil), cast (8: raise the
empty right hand to the upper right, thrust, hold) and wave (7) from the
PixelLab runs gs-cling-* (F-7), palette-locked and leg-aligned to the base
like every host. A prism sigil glows under the left hand and the left boot,
where Facet holds the wall: drawn here, not generated.

Writes <site>/src/assets/mascot/{idle,cast,wave}.png and prints the JSON for
sheets.json. Usage: python tools/facet/cling_build.py <site root>"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
import mugseat_build as mb
from place_build import clean, legs_box
from gs_build import breathe, px, GLASS, CORE, DEEP, VIOLET, PEACH

HERE = Path(__file__).resolve().parent
GEN, REQ = HERE / 'gen', HERE / 'requests'

base = mb.load(REQ / 'gs-cling-base.png')
mb.LEGS = legs_box(base)
load = lambda name: mb.largest(clean(mb.load(GEN / name), base, None))
up = [base.copy()] + [load(f'gs-cling-up-01/frame-{i:02d}.png') for i in range(1, 7)]
hi = [load(f'gs-cling-hi-01/frame-{i:02d}.png') for i in range(7)]

op = base[..., 3] > 0
ys, xs = np.nonzero(op)
# the wall-side contacts: the leftmost opaque pixels in the upper and lower halves
mid = (ys.min() + ys.max()) // 2
def leftmost(y0, y1):
    sub = op[y0:y1]
    yy, xx = np.nonzero(sub)
    i = np.argmin(xx)
    return int(xx[i]), int(yy[i] + y0)
HAND = leftmost(ys.min(), mid)
BOOT = leftmost(mid, ys.max() + 1)

def sigil(a, at, phase):
    """A prism sigil on the wall at a contact: a ring of the light's colours,
    a white heart and four rays, brighter on `phase`, the ring turning."""
    cx, cy = at[0] - 3, at[1]
    cols = (GLASS, VIOLET, PEACH)
    r = 5
    for k in range(24):
        t = k / 24 * 6.283 + phase * 0.26
        x = round(cx + r * np.cos(t)); y = round(cy + r * np.sin(t))
        if a[y, x, 3] == 0:
            px(a, x, y, cols[k % 3] if (k + phase) % 2 == 0 else DEEP)
    for (dx, dy) in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
        px(a, cx + dx, cy + dy, CORE if (dx, dy) == (0, 0) else GLASS)
    for (dx, dy) in ((-8, 0), (0, -8), (0, 8), (-7, -3)):
        if a[cy + dy, cx + dx, 3] == 0:
            px(a, cx + dx, cy + dy, CORE if phase else GLASS)

def lit(f, phase):
    f = f.copy()
    sigil(f, HAND, phase)
    sigil(f, BOOT, 1 - phase)
    return f

idle = [lit(breathe(base, mid - 10, 1) if i >= 12 else base, (i // 3) % 2) for i in range(24)]
cast = [lit(f, 1) for f in up[:6]] + [lit(up[6], 1), lit(up[6], 0)]
wave = [lit(f, i % 2) for i, f in enumerate([hi[1], hi[2], hi[5], hi[6], hi[5], hi[6], hi[1]])]

frames = idle + cast + wave
union = np.zeros(base.shape[:2], bool)
for f in frames: union |= f[..., 3] > 0
ys, xs = np.nonzero(union)
x0, y0, x1, y1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
crop = lambda f: f[y0:y1, x0:x1]
W, H = int(x1 - x0), int(y1 - y0)
site = Path(sys.argv[1]) / 'src/assets/mascot'
for name, fs in (('idle', idle), ('cast', cast), ('wave', wave)):
    sheet = np.concatenate([crop(f) for f in fs], axis=1)
    Image.fromarray(sheet, 'RGBA').save(site / f'{name}.png')
# the raised hand at the cast's peak: the topmost opaque pixel right of the body
peak = crop(cast[6])[..., 3] > 0
yy, xx = np.nonzero(peak[:, W // 2:])
i = np.argmin(yy)
hand = {'x': int(xx[i] + W // 2), 'y': int(yy[i])}
feet = int(np.nonzero((crop(base)[..., 3] > 0).any(1))[0].max())
print(json.dumps({'w': W, 'h': H, 'hand': hand, 'feet': feet,
                  'wall': {'hand': [int(HAND[0] - x0), int(HAND[1] - y0)], 'boot': [int(BOOT[0] - x0), int(BOOT[1] - y0)]}}))
