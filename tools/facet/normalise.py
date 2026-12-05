"""Make generated frames on-model before anyone reviews them (F-7, D-22).

For each raw frame of a PixelLab run (tools/facet/gen/<name>/frame-NN.png):
  1. grid:    if the frame came back scaled up, take the majority colour of each
              N x N block so one art pixel is one pixel again (--scale, default 1);
  2. alpha:   hard edges only, alpha >= 128 is opaque, the rest is transparent;
  3. palette: every opaque pixel becomes its nearest colour of the 28 locked in
              out/palette.gpl (nearest in OKLab, so purples stay purple);
  4. anchor:  the frame is placed on the master's 69 x 113 canvas at the
              whole-pixel offset where its legs best match the master's, so the
              character doesn't swim between frames or poses.

It never invents pixels. It reports, per frame, how far the raw colours were from
the palette and how much of each fixed part still matches the master. Those are
warnings for the review, not a pass: Tristan's verdict is the gate.

Writes gen/<name>/norm/frame-NN.png, norm/report.json and norm/sheet@4x.png
(master first, then each frame).
Usage: python tools/facet/normalise.py <name | run folder> [--scale N] [--pad L,T,R,B] [--no-anchor]
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
MASTER = HERE / 'out' / 'master.png'
PALETTE = HERE / 'out' / 'palette.gpl'

# Parts that a new pose must not change, in master coordinates (x0, y0, x1, y1),
# end-exclusive. Legs anchor the frame; the hood and dagger hilt are checked.
LEGS = (28, 86, 66, 113)
FIXED = {
    'hood': (26, 0, 52, 22),       # hood and its dark void (F-2)
    'dagger hilt': (35, 49, 39, 53),  # back dagger at the right hip (F-4)
    'legs': LEGS,
}
OFF_PALETTE_WARN = 0.12   # OKLab distance beyond which a raw colour is "far"


def read_palette():
    cols = []
    for line in PALETTE.read_text().splitlines():
        parts = line.split()
        if len(parts) >= 3 and all(p.isdigit() for p in parts[:3]):
            cols.append([int(p) for p in parts[:3]])
    return np.array(cols, np.uint8)


def oklab(rgb):
    c = rgb.astype(np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    l = c @ np.array([[0.4122214708, 0.2119034982, 0.0883024619],
                      [0.5363325363, 0.6806995451, 0.2817188376],
                      [0.0514459929, 0.1073969566, 0.6299787005]])
    l = np.cbrt(l)
    return l @ np.array([[0.2104542553, 1.9779984951, 0.0259040371],
                         [0.7936177850, -2.4285922050, 0.7827717662],
                         [-0.0040720468, 0.4505937099, -0.8086757660]])


def degrid(a, n):
    if n == 1:
        return a
    h, w = a.shape[0] // n, a.shape[1] // n
    out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            block = a[y * n:(y + 1) * n, x * n:(x + 1) * n].reshape(-1, 4)
            vals, counts = np.unique(block, axis=0, return_counts=True)
            out[y, x] = vals[counts.argmax()]
    return out


def lock(a, pal, pal_lab):
    out = np.zeros_like(a)
    op = a[..., 3] >= 128
    px = a[op][:, :3]
    if not len(px):
        return out, 0.0, 0.0
    d = np.linalg.norm(oklab(px)[:, None, :] - pal_lab[None], axis=2)
    idx = d.argmin(1)
    near = d[np.arange(len(px)), idx]
    out[op, :3] = pal[idx]
    out[op, 3] = 255
    return out, float(near.mean()), float((near > OFF_PALETTE_WARN).mean())


def place(a, h, w, ox, oy):
    """Put a on an h x w canvas with its top-left at (ox, oy); the rest is cut."""
    out = np.zeros((h, w, 4), np.uint8)
    ah, aw = a.shape[:2]
    y0, y1 = max(0, oy), min(h, oy + ah)
    x0, x1 = max(0, ox), min(w, ox + aw)
    if y0 < y1 and x0 < x1:
        out[y0:y1, x0:x1] = a[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    return out


def match(a, m, box):
    x0, y0, x1, y1 = box
    A, M = a[y0:y1, x0:x1], m[y0:y1, x0:x1]
    either = (A[..., 3] > 0) | (M[..., 3] > 0)
    if not either.any():
        return 1.0
    same = np.all(A == M, axis=-1) & either
    return float(same.sum() / either.sum())


def anchor(a, m, ox, oy, legs=LEGS, reach=10):
    """Best whole-pixel placement of a over the master, judged on the legs."""
    H, W = m.shape[:2]
    best = (-1.0, ox, oy)
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            s = match(place(a, H, W, ox + dx, oy + dy), m, legs)
            if s > best[0]:
                best = (s, ox + dx, oy + dy)
    return best


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    run = Path(args[0]) if Path(args[0]).is_dir() else HERE / 'gen' / args[0]
    scale = int(args[args.index('--scale') + 1]) if '--scale' in args else 1
    do_anchor = '--no-anchor' not in args
    master = np.array(Image.open(MASTER).convert('RGBA'))
    # --pad L,T,R,B: a pose that reaches past the master (a raised arm) keeps a
    # bigger canvas, with the master's own pixels at (L, T) inside it.
    L = T = 0
    if '--pad' in args:
        L, T, R, B = (int(v) for v in args[args.index('--pad') + 1].split(','))
        big = np.zeros((master.shape[0] + T + B, master.shape[1] + L + R, 4), np.uint8)
        big[T:T + master.shape[0], L:L + master.shape[1]] = master
        master = big
    move = lambda b: (b[0] + L, b[1] + T, b[2] + L, b[3] + T)
    legs, fixed = move(LEGS), {k: move(b) for k, b in FIXED.items()}
    H, W = master.shape[:2]
    pal = read_palette()
    pal_lab = oklab(pal)
    frames = sorted(run.glob('frame-[0-9][0-9].png'))
    if not frames:
        sys.exit(f'No frames in {run}')
    out = run / 'norm'
    out.mkdir(exist_ok=True)
    report, done = [], []
    for f in frames:
        raw = np.array(Image.open(f).convert('RGBA'))
        a = degrid(raw, scale)
        a, mean_d, far = lock(a, pal, pal_lab)
        # Start bottom-centred, then search around it; crop only at the end,
        # so lining up never cuts pixels off.
        ox, oy = (W - a.shape[1]) // 2, H - a.shape[0]
        moved = anchor(a, master, ox, oy, legs) if do_anchor else (1.0, ox, oy)
        a = place(a, H, W, moved[1], moved[2])
        Image.fromarray(a).save(out / f.name)
        done.append(a)
        report.append({
            'frame': f.name, 'raw_size': list(raw.shape[1::-1]), 'scale': scale,
            'palette_mean_distance': round(mean_d, 4), 'palette_far_share': round(far, 4),
            'placed_at': [moved[1], moved[2]],
            'fixed_parts_match': {k: round(match(a, master, b), 3) for k, b in fixed.items()},
        })
    (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n', newline='\n')
    tiles = [master] + done
    sheet = Image.new('RGBA', (len(tiles) * (W + 4), H), (20, 27, 40, 255))
    for i, t in enumerate(tiles):
        sheet.alpha_composite(Image.fromarray(t), (i * (W + 4), 0))
    sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(out / 'sheet@4x.png')
    for r in report:
        print(r['frame'], 'far', r['palette_far_share'], 'at', r['placed_at'], r['fixed_parts_match'])


if __name__ == '__main__':
    main()
