"""Build the cast clip from a normalised PixelLab run (D-22, round 3).

The run's frames (gen/<run>/norm/frame-NN.png) are on a padded canvas with the
master at (PAD_L, PAD_T). PixelLab redraws the whole figure, so two parts are
put back from the approved art, which keeps them on-model and seamless with
the idle loop:
  - the scarf tails, from idle frame 0 (the tail mask in animate.py);
  - the belt-locked parts (the dagger's pommel and grip), from the master.

The clip's frames are 2 px taller than the run's top and bottom, like the idle
sheet's, so the idle frame sits at (OFFSET_X, OFFSET_Y) inside a cast frame.
The hand: the topmost opaque pixel of the raised hand, in the cast frame,
where the spark forms.

Writes out/cast.png (frames side by side) and out/cast.json, and checks every
pixel against the palette.
Usage: python tools/facet/cast_build.py [run]   (default: cast-03)
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

from animate import BELT_LOCKED, tail_mask

HERE = Path(__file__).resolve().parent
OUT = HERE / 'out'
PAD_L, PAD_T = 6, 11          # where the run placed the master
IDLE_PAD = 2                  # idle frames carry 2 transparent rows above and below
FPS = 16


def palette():
    cols = set()
    for line in (OUT / 'palette.gpl').read_text().splitlines():
        p = line.split()
        if len(p) >= 3 and all(v.isdigit() for v in p[:3]):
            cols.add(tuple(int(v) for v in p[:3]))
    return cols


def main():
    run = sys.argv[1] if len(sys.argv) > 1 else 'cast-03'
    master = np.array(Image.open(OUT / 'master.png').convert('RGBA'))
    mh, mw = master.shape[:2]
    idle = np.array(Image.open(OUT / 'idle.png').convert('RGBA'))
    idle0 = idle[IDLE_PAD:IDLE_PAD + mh, :mw]          # idle frame 0, master-aligned
    tails = tail_mask(master) | tail_mask(idle0)
    frames = sorted((HERE / 'gen' / run / 'norm').glob('frame-[0-9][0-9].png'))
    if not frames:
        sys.exit(f'No normalised frames in gen/{run}/norm')
    pal = palette()
    out = []
    for f in frames:
        a = np.array(Image.open(f).convert('RGBA'))
        h, w = a.shape[:2]
        # Clear the redrawn tails: left of the body, from the neck to the knees,
        # except the sword and its hand.
        for y in range(PAD_T + 26, PAD_T + 80):
            for x in range(0, PAD_L + 25):
                if not (x >= PAD_L + 21 and y >= PAD_T + 63):
                    a[y, x] = 0
        ys, xs = np.nonzero(tails)
        a[ys + PAD_T, xs + PAD_L] = idle0[ys, xs]
        for x0, y0, x1, y1 in BELT_LOCKED:
            a[PAD_T + y0:PAD_T + y1, PAD_L + x0:PAD_L + x1] = master[y0:y1, x0:x1]
        frame = np.zeros((h + 2 * IDLE_PAD, w, 4), np.uint8)
        frame[IDLE_PAD:IDLE_PAD + h] = a
        out.append(frame)
    fh, fw = out[0].shape[:2]
    sheet = np.concatenate(out, axis=1)
    off = [tuple(p[:3]) for p in sheet.reshape(-1, 4) if p[3] and tuple(p[:3]) not in pal]
    if off:
        sys.exit(f'{len(off)} off-palette pixels, e.g. {off[:3]}')
    # The hand: topmost opaque pixel right of the body, in the most raised frame.
    raised = out[-2]
    ys, xs = np.nonzero(raised[:, PAD_L + mw - 12:, 3])
    top = ys.min()
    hand = {'x': int(round(xs[ys == top].mean())) + PAD_L + mw - 12, 'y': int(top)}
    Image.fromarray(sheet).save(OUT / 'cast.png')
    meta = {
        'run': run, 'frameWidth': fw, 'frameHeight': fh, 'frames': len(out), 'fps': FPS,
        # The idle frame's top left inside a cast frame.
        'idleAt': {'x': PAD_L, 'y': PAD_T},
        'hand': hand,
    }
    (OUT / 'cast.json').write_text(json.dumps(meta, indent=2) + '\n', newline='\n')
    Image.fromarray(sheet).resize((sheet.shape[1] * 4, fh * 4), Image.NEAREST).save(OUT / 'cast@4x.png')
    print(json.dumps(meta))


if __name__ == '__main__':
    main()
