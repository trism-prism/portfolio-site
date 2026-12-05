"""Put the approved scarf tails back on generated poses whose body has moved (D-24).

PixelLab redraws the scarf tails streaming sideways and thin (cast-01 on). The
cast build swaps the master's tails back in place; on poses where the whole
upper body moves (sitting), the tails are moved with it: the hood is found
in the frame (the offset that best matches the master's hood), the redrawn
tails are cleared left of the body, and idle frame `i`'s tails are pasted at
that offset, so a loop's scarf can keep the idle's wave.

Usage: python tools/facet/seat_build.py <run> [--idle-wave] [--keep-sword-x N]
Writes gen/<run>/fixed/frame-NN.png and gen/<run>/fixed/sheet@4x.png from
gen/<run>/norm/. Frames are on the cast canvas (master at PAD_L, PAD_T).
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

from animate import TAIL_MAX_X, TAIL_Y, tail_mask

HERE = Path(__file__).resolve().parent
OUT = HERE / 'out'
PAD_L, PAD_T = 6, 11
IDLE_PAD = 2
HOOD = (26, 0, 52, 22)  # x0, y0, x1, y1 in master px


def hood_offset(frame, master):
    x0, y0, x1, y1 = HOOD
    patch = master[y0:y1, x0:x1]
    alpha = patch[..., 3] > 0
    best, at = -1, (0, 0)
    for dy in range(-4, 24):
        for dx in range(-6, 18):
            X, Y = PAD_L + x0 + dx, PAD_T + y0 + dy
            if X < 0 or Y < 0 or X + (x1 - x0) > frame.shape[1] or Y + (y1 - y0) > frame.shape[0]:
                continue
            win = frame[Y:Y + (y1 - y0), X:X + (x1 - x0)]
            same = (np.abs(win[..., :3].astype(int) - patch[..., :3].astype(int)).sum(-1) < 30) & alpha & (win[..., 3] > 0)
            score = same.sum()
            if score > best:
                best, at = score, (dx, dy)
    return at, best / alpha.sum()


def main():
    run = sys.argv[1]
    idle_wave = '--idle-wave' in sys.argv
    keep_x = None
    if '--keep-sword-x' in sys.argv:
        keep_x = int(sys.argv[sys.argv.index('--keep-sword-x') + 1])
    master = np.array(Image.open(OUT / 'master.png').convert('RGBA'))
    mh, mw = master.shape[:2]
    idle = np.array(Image.open(OUT / 'idle.png').convert('RGBA'))
    n_idle = idle.shape[1] // mw
    tails = tail_mask(master)
    ys, xs = np.nonzero(tails)
    src = HERE / 'gen' / run / 'norm'
    dst = HERE / 'gen' / run / 'fixed'
    dst.mkdir(exist_ok=True)
    frames = sorted(src.glob('frame-[0-9][0-9].png'))
    report = []
    out = []
    for i, f in enumerate(frames):
        a = np.array(Image.open(f).convert('RGBA'))
        (dx, dy), match = hood_offset(a, master)
        # clear the redrawn tails: left of the body, from the neck down
        right = PAD_L + TAIL_MAX_X + dx
        for y in range(max(0, PAD_T + TAIL_Y[0] + dy - 4), min(a.shape[0], PAD_T + TAIL_Y[1] + dy + 6)):
            for x in range(0, max(0, right)):
                if keep_x is not None and x >= keep_x:
                    continue
                a[y, x] = 0
        k = i % n_idle if idle_wave else 0
        frame_idle = idle[IDLE_PAD:IDLE_PAD + mh, k * mw:(k + 1) * mw]
        m = tail_mask(frame_idle) | tails
        ty, tx = np.nonzero(m)
        Y, X = ty + PAD_T + dy, tx + PAD_L + dx
        ok = (Y >= 0) & (Y < a.shape[0]) & (X >= 0) & (X < a.shape[1])
        src_px = frame_idle[ty[ok], tx[ok]]
        on = src_px[:, 3] > 0
        a[Y[ok][on], X[ok][on]] = src_px[on]
        Image.fromarray(a).save(dst / f.name)
        out.append(a)
        report.append({'frame': f.name, 'hood_offset': [dx, dy], 'hood_match': round(float(match), 3)})
    sheet = np.concatenate(out, axis=1)
    h, w = sheet.shape[:2]
    bg = Image.new('RGBA', (w, h), (20, 24, 36, 255))
    bg.alpha_composite(Image.fromarray(sheet))
    bg.resize((w * 4, h * 4), Image.NEAREST).save(dst / 'sheet@4x.png')
    (dst / 'report.json').write_text(json.dumps(report, indent=1) + '\n', newline='\n')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
