"""The seated loop with the sword sheathed (round 5, D-25).

Tristan's round 4 note: sheathe the sword so it looks actually at rest.
PixelLab's `edit-images-v2` redrew the seated body (sheath-01) with the
sword in a scabbard at the hip and the hand open on the thigh. Rather than
regenerate the loop from it (another 3 generations), each loop frame is
composed from generated pixels only:
  - the body: sheath-01's edited frame, the same in every frame (the loop's
    upper body only jitters, it never moves);
  - the shins: seat-01's frame k, inside SHIN_BOX, where the legs swing;
  - the scarf tails: idle frame k's tails at the hood's offset, as in
    seat_build.py, so the scarf keeps the idle's wave.

Writes gen/sheath-01/fixed/frame-NN.png (8 frames) and sheet@4x.png.

With --wave, the seated wave (seatwave-01, played when the pointer is on the
mascot): PixelLab drew the sword back out of its scabbard from frame 2 on, so
SHEATH_BOX (the scabbard and the resting right hand, which don't move in the
wave) comes from the sheathed rest frame in every frame; the waving arm is
the run's own. Writes gen/seatwave-01/fixed/.

Usage: python tools/facet/sheath_build.py [edit frame index, default 0] [--wave]
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

from animate import TAIL_MAX_X, TAIL_Y, tail_mask
from seat_build import IDLE_PAD, OUT, PAD_L, PAD_T, hood_offset

HERE = Path(__file__).resolve().parent
# Where the shins swing in seat-01, in run canvas px (x0, y0, x1, y1), end-exclusive:
# below the knees and right of the seat's front edge.
SHIN_BOX = (60, 84, 104, 124)
# The scabbard and the resting right hand in the seated frames, left of the waving arm.
SHEATH_BOX = (0, 58, 46, 124)


def drop_specks(a, under=8):
    """Clear detached scraps (the edit's own tail ends left over after the
    swap): any 8-connected opaque group smaller than `under` pixels."""
    al = a[..., 3] > 0
    seen = np.zeros_like(al)
    h, w = al.shape
    for sy, sx in zip(*np.nonzero(al)):
        if seen[sy, sx]:
            continue
        stack, group = [(sy, sx)], []
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            group.append((y, x))
            for ny in (y - 1, y, y + 1):
                for nx in (x - 1, x, x + 1):
                    if 0 <= ny < h and 0 <= nx < w and al[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if len(group) < under:
            for y, x in group:
                a[y, x] = 0


def main():
    wave = '--wave' in sys.argv
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    pick = int(args[0]) if args else 0
    master = np.array(Image.open(OUT / 'master.png').convert('RGBA'))
    mh, mw = master.shape[:2]
    idle = np.array(Image.open(OUT / 'idle.png').convert('RGBA'))
    body = np.array(Image.open(HERE / 'gen' / 'sheath-01' / 'norm' / f'frame-{pick:02d}.png').convert('RGBA'))
    (dx, dy), match = hood_offset(body, master)
    idle0 = idle[IDLE_PAD:IDLE_PAD + mh, :mw]
    t0 = tail_mask(idle0) | tail_mask(master)
    run = 'seatwave-01' if wave else 'seat-01'
    loop = sorted((HERE / 'gen' / run / 'norm').glob('frame-[0-9][0-9].png'))
    dst = HERE / 'gen' / ('seatwave-01' if wave else 'sheath-01') / 'fixed'
    dst.mkdir(exist_ok=True)
    x0, y0, x1, y1 = SHEATH_BOX if wave else SHIN_BOX
    out = []
    for k, f in enumerate(loop):
        frame = np.array(Image.open(f).convert('RGBA'))
        if wave:
            # the run's own frame, with the sheathed rest's scabbard and hand
            a = frame.copy()
            # clear the run's redrawn tails left of the body (as seat_build.py does)
            right = PAD_L + TAIL_MAX_X + dx
            a[max(0, PAD_T + TAIL_Y[0] + dy - 4):PAD_T + TAIL_Y[1] + dy + 6, :max(0, right)] = 0
            a[y0:y1, x0:x1] = body[y0:y1, x0:x1]
        else:
            # the edited body, with the loop's swinging shins
            a = body.copy()
            a[y0:y1, x0:x1] = frame[y0:y1, x0:x1]
        # the scarf: clear idle frame 0's tails at the hood's offset, paste frame k's behind the body
        ty, tx = np.nonzero(t0)
        Y, X = ty + PAD_T + dy, tx + PAD_L + dx
        ok = (Y >= 0) & (Y < a.shape[0]) & (X >= 0) & (X < a.shape[1])
        a[Y[ok], X[ok]] = 0
        fk = idle[IDLE_PAD:IDLE_PAD + mh, k * mw:(k + 1) * mw]
        ty, tx = np.nonzero(tail_mask(fk))
        Y, X = ty + PAD_T + dy, tx + PAD_L + dx
        ok = (Y >= 0) & (Y < a.shape[0]) & (X >= 0) & (X < a.shape[1])
        src = fk[ty[ok], tx[ok]]
        free = a[Y[ok], X[ok], 3] == 0
        a[Y[ok][free], X[ok][free]] = src[free]
        drop_specks(a)
        Image.fromarray(a).save(dst / f'frame-{k:02d}.png')
        out.append(a)
    sheet = np.concatenate(out, axis=1)
    h, w = sheet.shape[:2]
    bg = Image.new('RGBA', (w, h), (20, 24, 36, 255))
    bg.alpha_composite(Image.fromarray(sheet))
    bg.resize((w * 4, h * 4), Image.NEAREST).save(dst / 'sheet@4x.png')
    report = {'run': run, 'edit_frame': pick, 'hood_offset': [dx, dy], 'hood_match': round(float(match), 3),
              'box': SHEATH_BOX if wave else SHIN_BOX, 'frames': len(out)}
    (dst / 'report.json').write_text(json.dumps(report, indent=1) + '\n', newline='\n')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
