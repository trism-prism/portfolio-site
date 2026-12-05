"""Build Facet's master sprite from the approved v8 turnaround art.

The v8 art is AI-generated pixel art: its "pixels" are blocks of roughly 9 screen
pixels whose size and phase drift across the image. This script:
  1. fits a grid separately on x and y (pitch and phase), using the colour-edge profile;
  2. samples each grid cell from its inner region (median colour, majority alpha);
  3. locks colours to a fixed palette (k-means, deterministic);
  4. removes stray single pixels;
and writes the master sprite, a 4x preview, the palette and a report.

Usage: python tools/facet/build_master.py <source.png> <out_dir> [--colors 28]
The source stays in the vault; only derived files are written to out_dir.
"""
import argparse, json, hashlib
from pathlib import Path
import numpy as np
from PIL import Image


def edge_profile(rgb, alpha, axis):
    d = np.abs(np.diff(rgb, axis=axis)).sum(-1)
    m = alpha > 128
    m = (m[:, 1:] & m[:, :-1]) if axis == 1 else (m[1:, :] & m[:-1, :])
    return ((d > 40) & m).sum(axis=0 if axis == 1 else 1).astype(float)


def fit_grid(profile, lo=8.8, hi=9.25):
    """Best (pitch, phase) whose grid lines land on the most colour edges."""
    n = len(profile)
    best = (-1.0, None, None)
    for pitch in np.arange(lo, hi, 0.02):
        for phase in np.arange(0, pitch, 0.25):
            lines = np.arange(phase, n, pitch)
            idx = np.clip(np.round(lines).astype(int), 0, n - 1)
            score = profile[idx].sum() / len(idx)
            if score > best[0]:
                best = (score, float(pitch), float(phase))
    return best[1], best[2]


def sample_cells(img, px, ph_x, py, ph_y):
    h, w = img.shape[:2]
    xs = np.arange(ph_x - px, w, px)
    ys = np.arange(ph_y - py, h, py)
    out = np.zeros((len(ys), len(xs), 4), np.uint8)
    for j, y0 in enumerate(ys):
        for i, x0 in enumerate(xs):
            # inner 50% of the cell avoids anti-aliased block edges
            a0, a1 = int(round(y0 + py * .25)), int(round(y0 + py * .75))
            b0, b1 = int(round(x0 + px * .25)), int(round(x0 + px * .75))
            a0, b0 = max(a0, 0), max(b0, 0)
            cell = img[a0:max(a1, a0 + 1), b0:max(b1, b0 + 1)].reshape(-1, 4)
            if len(cell) == 0:
                continue
            opaque = cell[cell[:, 3] > 128]
            if len(opaque) * 2 >= len(cell):
                out[j, i, :3] = np.median(opaque[:, :3], axis=0)
                out[j, i, 3] = 255
    return out


def kmeans(colors, weights, k, iters=40, seed=7):
    rng = np.random.default_rng(seed)
    c = colors.astype(float)
    # k-means++ init, weighted
    centers = [c[rng.choice(len(c), p=weights / weights.sum())]]
    for _ in range(1, k):
        d = np.min(((c[:, None] - np.array(centers)[None]) ** 2).sum(-1), axis=1) * weights
        centers.append(c[rng.choice(len(c), p=d / d.sum())])
    centers = np.array(centers)
    for _ in range(iters):
        lab = np.argmin(((c[:, None] - centers[None]) ** 2).sum(-1), axis=1)
        for j in range(k):
            m = lab == j
            if m.any():
                centers[j] = np.average(c[m], axis=0, weights=weights[m])
    return np.round(centers).astype(np.uint8)


def lock_palette(sprite, k):
    op = sprite[..., 3] == 255
    cols, counts = np.unique(sprite[op][:, :3], axis=0, return_counts=True)
    # sqrt weighting keeps small accent colours (sword spectrum, crystal facets) alive
    pal = kmeans(cols, np.sqrt(counts.astype(float)), k)
    pal = pal[np.lexsort((pal[:, 2], pal[:, 1], pal[:, 0]))]
    flat = sprite[op][:, :3].astype(int)
    idx = np.argmin(((flat[:, None] - pal[None].astype(int)) ** 2).sum(-1), axis=1)
    out = sprite.copy()
    out[op, :3] = pal[idx]
    return out, pal


def clean(sprite):
    """Remove alpha singletons and colour singletons that sit inside one flat colour."""
    s = sprite.copy()
    h, w = s.shape[:2]
    fixed = 0
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            n8 = s[y - 1:y + 2, x - 1:x + 2].reshape(-1, 4)
            nb = np.delete(n8, 4, axis=0)
            if s[y, x, 3] == 255 and (nb[:, 3] == 255).sum() <= 1:
                s[y, x] = 0; fixed += 1; continue
            if s[y, x, 3] == 255 and (nb[:, 3] == 255).all():
                same = (nb[:, :3] == nb[0, :3]).all()
                if same and not (nb[0, :3] == s[y, x, :3]).all():
                    s[y, x] = nb[0]; fixed += 1
    return s, fixed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('source'); ap.add_argument('out'); ap.add_argument('--colors', type=int, default=28)
    a = ap.parse_args()
    src = Image.open(a.source).convert('RGBA')
    box = src.getbbox(); src = src.crop(box)
    img = np.asarray(src).astype(np.int32)
    px, ph_x = fit_grid(edge_profile(img[..., :3], img[..., 3], 1))
    py, ph_y = fit_grid(edge_profile(img[..., :3], img[..., 3], 0))
    raw = sample_cells(img, px, ph_x, py, ph_y)
    locked, pal = lock_palette(raw, a.colors)
    master, fixed = clean(locked)
    bb = Image.fromarray(master).getbbox()
    master = master[bb[1]:bb[3], bb[0]:bb[2]]
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    Image.fromarray(master).save(out / 'master-base.png')
    # reviewed pixel patches (tools/facet/patches/master.json), each tied to a review note
    changes = []
    pfile = Path(__file__).parent / 'patches' / 'master.json'
    if pfile.exists():
        palset = {'#%02x%02x%02x' % tuple(c) for c in pal}
        for patch in json.loads(pfile.read_text())['patches']:
            for p in patch['pixels']:
                assert p['c'] in palset, f"{patch['id']}: {p['c']} is not in the locked palette"
                before = '#%02x%02x%02x' % tuple(master[p['y'], p['x'], :3]) if master[p['y'], p['x'], 3] else None
                master[p['y'], p['x']] = [*(int(p['c'][i:i + 2], 16) for i in (1, 3, 5)), 255]
                changes.append({'patch': patch['id'], 'round': patch['round'], 'reason': patch['reason'], 'x': p['x'], 'y': p['y'], 'before': before, 'after': p['c'], 'part': p.get('part', '')})
    (out / 'changes.json').write_text(json.dumps(changes, indent=2))
    Image.fromarray(master).save(out / 'master.png')
    Image.fromarray(master).resize((master.shape[1] * 4, master.shape[0] * 4), Image.NEAREST).save(out / 'master@4x.png')
    sw = np.repeat(np.repeat(pal[None], 16, 0), 16, 1)
    Image.fromarray(sw).save(out / 'palette.png')
    (out / 'palette.gpl').write_text('GIMP Palette\nName: Facet\nColumns: 8\n#\n' + ''.join(f'{r:3d} {g:3d} {b:3d}\tc{i:02d}\n' for i, (r, g, b) in enumerate(pal)))
    report = {
        'source': str(a.source), 'source_sha256': hashlib.sha256(Path(a.source).read_bytes()).hexdigest(),
        'grid': {'pitch_x': round(px, 2), 'phase_x': ph_x, 'pitch_y': round(py, 2), 'phase_y': ph_y},
        'size': [int(master.shape[1]), int(master.shape[0])], 'colors': int(len(pal)), 'cleaned_pixels': fixed,
        'palette': ['#%02x%02x%02x' % tuple(c) for c in pal],
    }
    (out / 'master.json').write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
