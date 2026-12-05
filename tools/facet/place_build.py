"""Build the travelling mascot's places (PLAN-growth item 12, rounds 82 to 84).

Each place is a still rest pose and one gesture the pointer starts:
  projects  the vigil (approved round 52, requests/vigil-base.png); the
            gesture is a salute: gen/salute-up-01 frames 1-5, the peak
            (gen/salute-key-01 frame 0, aligned as requests/salute-key.png),
            gen/salute-down-01 frames 1-5.
  contact   seated cross-legged with a sealed letter (gen/letterseat-02
            frame 1, approved round 83, requests/letter-base.png); the
            gesture holds the letter out: gen/letter-up-01, the peak
            (requests/letter-key.png), gen/letter-down-01. At rest the crossed
            leg's foot taps the air (rounds 85 to 88): drawn here, not
            generated: the whole boot tips about the ankle, the toe up and
            the heel down, then the toe down and the heel up, a steady fidget.

Every frame goes through mugseat_build's cleanup: palette-locked, aligned to
the rest pose by its legs, PixelLab's stray steam and sparkles removed, cut to
its largest piece, and given back the rest pose's legs (for the salute,
either side of the blade, which the salute lifts).

Writes out/place-<name>.png (one row: rest, then the gesture) and
out/place-<name>.json: the frame size, each clip's start, frames and holds,
and the anchor, the point that goes on the heading's rule: the boots' bottom
middle for a standing pose, the seat's middle for a seated one.

Usage: python tools/facet/place_build.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

import mugseat_build as mb

HERE = Path(__file__).resolve().parent
GEN, REQ, OUT = HERE / 'gen', HERE / 'requests', HERE / 'out'

UP = (100, 100, 110, 120, 140)
DOWN = (140, 120, 110, 100, 100)
# name: (rest pose, gesture runs, kind, peak hold in ms, columns left out of
# the leg lock: the vigil's planted blade runs between its legs, and the
# salute lifts it, so the band between the legs comes from each frame)
PLACES = {
    'projects': ('vigil-base.png', 'salute', 'stand', 700, (61, 68)),
    'contact': ('letter-base.png', 'letter', 'seat', 800, None),
}
# Generated frames left out: the salute's first frame down drew two blades.
DROP = {'projects': {('down', 1)}}

# A rest that moves (round 88): the crossed foot taps, the whole boot tipping
# about the ankle: toe up and heel down (dorsiflexion), toe down and heel up
# (plantarflexion), as a steady fidget. (heel column, ankle column, toe
# column, first and last boot rows, the sequence as (toe offset in px, up is
# positive; hold in ms)). Round 85's generated tap swung the lower leg; round
# 86 moved only the toe; round 87 left the heel still.
IDLE = {
    'contact': (91, 98, 109, 101, 108, [
        (0, 110), (1, 110), (2, 130), (1, 110),
        (0, 110), (-1, 110), (-2, 130), (-1, 110),
    ]),
}


def toe(base, k, heel, ankle, tip, top, bottom):
    """The boot tipped about the ankle: each column moves by its share of the
    toe's offset k (up for k > 0), so the heel moves the other way. Where the
    heel drops below the shin, the shin's last row stretches to meet it."""
    a = base.copy()
    for x in range(heel, tip + 1):
        s = round(k * (x - ankle) / (tip - ankle))
        if not s:
            continue
        col = base[top:bottom + 1, x].copy()
        a[top:bottom + 1, x] = 0
        a[top - s:bottom + 1 - s, x] = col
        if s < 0 and x < ankle and base[top - 1, x, 3]:
            a[top:top - s, x] = base[top - 1, x]
    return a


def legs_box(base):
    ys, xs = np.nonzero(base[..., 3] > 0)
    return (int(xs.min()), int(ys.max() - 22), int(xs.max() + 1), int(ys.max() + 1))


def clean(a, base, gap):
    a, _ = mb.align(a, base)
    a = mb.largest(mb.unsteam(a))
    x0, y0, x1, y1 = mb.LEGS
    if gap:
        mb.paste_box(a, base, (x0, y0, gap[0], y1))
        mb.paste_box(a, base, (gap[1], y0, x1, y1))
    else:
        mb.paste_box(a, base, mb.LEGS)
    return a


def build(name, base_file, gesture, kind, peak_hold, gap):
    base = mb.load(REQ / base_file)
    mb.LEGS = legs_box(base)
    clips = [('rest', [(REQ / base_file, 1000)]), ('gesture', [
        *[(GEN / f'{gesture}-up-01' / f'frame-{i:02d}.png', h) for i, h in zip(range(1, 6), UP)
          if ('up', i) not in DROP.get(name, ())],
        (REQ / f'{gesture}-key.png', peak_hold),
        *[(GEN / f'{gesture}-down-01' / f'frame-{i:02d}.png', h) for i, h in zip(range(1, 6), DOWN)
          if ('down', i) not in DROP.get(name, ())],
    ])]
    frames, meta, start = [], {}, 0
    for clip, items in clips:
        if clip == 'rest' and name in IDLE:
            heel, ankle, tip, top, bottom, seq = IDLE[name]
            cache = {}
            hold = []
            for k, h in seq:
                if k not in cache:
                    cache[k] = len(frames)
                    frames.append(toe(base, k, heel, ankle, tip, top, bottom))
                hold.append(h)
            meta['rest'] = {'start': start, 'frames': len(cache), 'hold': hold,
                            'sequence': [cache[i] - start for i, _ in seq]}
            start += len(cache)
            continue
        for src, _ in items:
            frames.append(clean(mb.load(src), base, gap))
        meta[clip] = {'start': start, 'frames': len(items), 'hold': [h for _, h in items]}
        start += len(items)
    union = np.zeros(frames[0].shape[:2], bool)
    for f in frames:
        union |= f[..., 3] > 0
    ys, xs = np.nonzero(union)
    x0, y0, x1, y1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
    frames = [f[y0:y1, x0:x1] for f in frames]
    sheet = np.concatenate(frames, axis=1)
    Image.fromarray(sheet, 'RGBA').save(OUT / f'place-{name}.png')
    b = base[y0:y1, x0:x1]
    op = b[..., 3] > 0
    if kind == 'stand':
        ay = int(np.nonzero(op.any(1))[0].max())
        row = np.nonzero(op[ay])[0]
    else:
        # the seat: the widest row in the lower half
        lo = op.shape[0] // 2
        ay = lo + int(np.argmax(op[lo:].sum(1)))
        row = np.nonzero(op[ay])[0]
    info = {
        'frames': len(frames),
        'frameWidth': int(x1 - x0),
        'frameHeight': int(y1 - y0),
        'clips': meta,
        'kind': kind,
        'anchor': {'x': int((row.min() + row.max()) // 2), 'y': ay},
    }
    (OUT / f'place-{name}.json').write_text(json.dumps(info, indent=2) + '\n')
    Image.fromarray(sheet, 'RGBA').resize((sheet.shape[1] * 4, sheet.shape[0] * 4), Image.NEAREST).save(
        OUT / f'place-{name}@4x.png')
    print(name, json.dumps({k: info[k] for k in ('frames', 'frameWidth', 'frameHeight', 'anchor')}))


def main():
    for name, args in PLACES.items():
        build(name, *args)


if __name__ == '__main__':
    main()
