"""Build the round 4 clips (D-24) from their fixed PixelLab runs.

  wave   from gen/wave-02/fixed (round 5; wave-01 before): frames 1-7 (frame 0 is the master). The
         belt-locked parts come back from the master, as in the cast build.
  seatwave  from gen/seatwave-02/fixed: the seated wave the pointer starts
         (round 5), 8 frames, 0 at rest, the head turned to the viewer.
  seat   from gen/sheath-01/fixed: the seated rest loop, 8 frames, with the
         sword sheathed (round 5, sheath_build.py). Its tails ride the
         idle's wave.

Frames go on the cast frame (104 x 128: the run's canvas plus 2 transparent
rows above and below, the idle frame at (6, 11)), palette-checked, into
out/<clip>.png with out/<clip>.json. The seat also records where it sits:
`seat` is the point on the ledge under the middle of the seat (the first
empty row below it), and `edge` the ledge's front edge, where the shins hang.

Usage: python tools/facet/pose_build.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

from animate import BELT_LOCKED
from cast_build import IDLE_PAD, PAD_L, PAD_T, palette

HERE = Path(__file__).resolve().parent
OUT = HERE / 'out'


def frames(run, pick=None, belt=False):
    master = np.array(Image.open(OUT / 'master.png').convert('RGBA'))
    files = sorted((HERE / 'gen' / run / 'fixed').glob('frame-[0-9][0-9].png'))
    if pick is not None:
        files = [files[i] for i in pick]
    out = []
    for f in files:
        a = np.array(Image.open(f).convert('RGBA'))
        if belt:
            for x0, y0, x1, y1 in BELT_LOCKED:
                a[PAD_T + y0:PAD_T + y1, PAD_L + x0:PAD_L + x1] = master[y0:y1, x0:x1]
        h, w = a.shape[:2]
        fr = np.zeros((h + 2 * IDLE_PAD, w, 4), np.uint8)
        fr[IDLE_PAD:IDLE_PAD + h] = a
        out.append(fr)
    return out


def seat_point(fr):
    """The middle of the seat's underside: over the columns where the body
    rests (the widest run of columns whose lowest pixel sits on one row,
    left of the hanging shins), the row just below."""
    al = fr[..., 3] > 0
    h, w = al.shape
    low = np.array([np.nonzero(al[:, x])[0].max() if al[:, x].any() else -1 for x in range(w)])
    # the shins hang lower than the seat; the seat is the longest flat run
    best = (0, 0, 0)
    x = 0
    while x < w:
        if low[x] < 0:
            x += 1
            continue
        y = low[x]
        x1 = x
        while x1 + 1 < w and abs(low[x1 + 1] - y) <= 1:
            x1 += 1
        if x1 - x > best[1] - best[0]:
            best = (x, x1, int(low[x:x1 + 1].max()))
        x = x1 + 1
    x0, x1, y = best
    return {'x': int(round((x0 + x1) / 2)), 'y': y + 1}, {'x': x1 + 1, 'y': y + 1}


def save(name, fr, fps, extra=None):
    pal = palette()
    sheet = np.concatenate(fr, axis=1)
    off = [tuple(p[:3]) for p in sheet.reshape(-1, 4) if p[3] and tuple(p[:3]) not in pal]
    if off:
        raise SystemExit(f'{name}: {len(off)} off-palette pixels, e.g. {off[:3]}')
    fh, fw = fr[0].shape[:2]
    Image.fromarray(sheet).save(OUT / f'{name}.png')
    Image.fromarray(sheet).resize((sheet.shape[1] * 4, fh * 4), Image.NEAREST).save(OUT / f'{name}@4x.png')
    meta = {'frameWidth': fw, 'frameHeight': fh, 'frames': len(fr), 'fps': fps, 'idleAt': {'x': PAD_L, 'y': PAD_T}}
    meta.update(extra or {})
    (OUT / f'{name}.json').write_text(json.dumps(meta, indent=2) + '\n', newline='\n')
    print(name, json.dumps(meta))


def main():
    # Round 5: the waves turn the head to the viewer (wave-02, seatwave-02),
    # with the hood kept a void by void_face.py.
    save('wave', frames('wave-02', pick=range(1, 8), belt=True), 12, {'run': 'wave-02'})
    seat = frames('sheath-01')
    s, e = seat_point(seat[0])
    save('seat', seat, 6, {'run': 'sheath-01', 'seat': s, 'edge': e})
    # The seated wave, for the pointer (round 5): frame 0 is the seat at rest.
    save('seatwave', frames('seatwave-02'), 12, {'run': 'seatwave-02'})


if __name__ == '__main__':
    main()
