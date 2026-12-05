"""Make Facet's proof loops from the master sprite, then check them for drift.

Every frame is the master's own pixels, moved. Nothing is redrawn, so a frame can
only differ from the master where a part is meant to move:
  - breathe: the upper body (hood, shoulders, arms, pauldron, scarf) drops 1 px;
  - scarf:   each column of the two scarf tails shifts vertically on a travelling
             wave, weighted to 0 at the neck so the knot never moves;
  - idle:    both together, the loop used on the site.

Writes <name>.png sheets (frames side by side), sprites.json (Aseprite-style
json-array with frameTags) and checks.json.
Usage: python tools/facet/animate.py <master.png> <out_dir>
"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image

# Part masks, in master pixel coordinates (69 x 113 master from v8 front-right).
SEAM_Y = 50          # rows above this belong to the upper body
TAIL_MAX_X = 25      # scarf tails live left of this column
TAIL_Y = (28, 78)    # rows the tails occupy
SWORD = (21, 63)     # x >= 21 and y >= 63 is the sword and hand: never part of a tail
# Parts fixed to the belt: they never move with the breath, even above the seam.
# (x0, y0, x1, y1), end-exclusive. The back dagger's hilt peeks out at the right hip.
BELT_LOCKED = [(35, 49, 39, 53)]
FRAMES = 8


def tail_mask(m):
    h, w = m.shape[:2]
    mask = np.zeros((h, w), bool)
    for y in range(*TAIL_Y):
        for x in range(0, TAIL_MAX_X):
            if m[y, x, 3] and not (x >= SWORD[0] and y >= SWORD[1]):
                mask[y, x] = True
    return mask


def weight(x):
    return max(0.0, min(1.0, (TAIL_MAX_X - x) / TAIL_MAX_X)) ** 1.25


AMP = 2.4


def compose(m, mask, phase=None, down=False):
    """One frame: the upper body drops 1 px if `down`; the tails ride the wave if
    `phase` is set, and drop with the upper body so they never tear at the seam."""
    out = m.copy()
    out[mask] = 0
    h = m.shape[0]
    if down:
        out[1:SEAM_Y + 1, TAIL_MAX_X:] = m[0:SEAM_Y, TAIL_MAX_X:]
        out[0, TAIL_MAX_X:] = 0
        for x0, y0, x1, y1 in BELT_LOCKED:
            out[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    for x in range(TAIL_MAX_X):
        dy = (int(round(AMP * weight(x) * math.sin(phase - x * 0.32))) if phase is not None else 0) + (1 if down else 0)
        for y in np.nonzero(mask[:, x])[0]:
            ny = y + dy
            in_sword = x >= SWORD[0] and ny >= SWORD[1]
            if 0 <= ny < h and not in_sword and (not out[ny, x, 3] or mask[ny, x]):
                out[ny, x] = m[y, x]
    return out


def make(master):
    mask = tail_mask(master)
    seqs = {'breathe': [], 'scarf': [], 'idle': []}
    for i in range(FRAMES):
        ph = 2 * math.pi * i / FRAMES
        seqs['breathe'].append(compose(master, mask, None, i >= FRAMES // 2))
        seqs['scarf'].append(compose(master, mask, ph, False))
    # idle: three scarf cycles per breath, so the scarf keeps its approved pace
    # and the breath is slow (4 s at 6 fps; lantern scene review round 2)
    breath = FRAMES * 3
    for i in range(breath):
        seqs['idle'].append(compose(master, mask, 2 * math.pi * i / FRAMES, i >= breath // 2))
    return seqs, mask

FPS = {'breathe': 4, 'scarf': 6, 'idle': 6}


def checks(master, seqs, mask, palette):
    pal = {tuple(c) for c in palette}
    h, w = master.shape[:2]
    upper = np.zeros((h, w), bool); upper[:SEAM_Y + 1, TAIL_MAX_X:] = True
    # where a tail pixel may land: its columns, its rows widened by the wave and the breath
    reach = int(math.ceil(AMP)) + 1
    tail_zone = np.zeros((h, w), bool); tail_zone[max(0, TAIL_Y[0] - reach):TAIL_Y[1] + reach, :TAIL_MAX_X] = True
    tail_zone[SWORD[1]:, SWORD[0]:] = False
    moving = {'breathe': upper | tail_zone, 'scarf': tail_zone, 'idle': upper | tail_zone}
    rep = {}
    feet_ref = master[-12:].copy()
    for name, frames in seqs.items():
        r = {'frames': len(frames), 'off_palette_pixels': 0, 'static_pixels_changed': 0, 'feet_changed': 0, 'belt_locked_changed': 0, 'tail_pixel_delta': []}
        for f in frames:
            op = f[..., 3] == 255
            r['off_palette_pixels'] += int(sum(tuple(c) not in pal for c in f[op][:, :3]))
            static = ~moving[name]
            for x0, y0, x1, y1 in BELT_LOCKED:
                r['belt_locked_changed'] += int((f[y0:y1, x0:x1] != master[y0:y1, x0:x1]).any(-1).sum())
            r['static_pixels_changed'] += int((f[static] != master[static]).any(-1).sum())
            r['feet_changed'] += int((f[-12:] != feet_ref).any(-1).sum())
            r['tail_pixel_delta'].append(int((f[..., 3][:, :TAIL_MAX_X] > 0).sum() - (master[..., 3][:, :TAIL_MAX_X] > 0).sum()))
        r['pass'] = r['off_palette_pixels'] == 0 and r['static_pixels_changed'] == 0 and r['feet_changed'] == 0 and r['belt_locked_changed'] == 0
        rep[name] = r
    return rep


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    master = np.asarray(Image.open(src).convert('RGBA')).copy()
    # 2 px of headroom so the breathing and the scarf never clip at the canvas edge
    pad = np.zeros((master.shape[0] + 4, master.shape[1], 4), np.uint8); pad[2:-2] = master; master = pad
    global TAIL_Y, SWORD, SEAM_Y, BELT_LOCKED
    TAIL_Y = (TAIL_Y[0] + 2, TAIL_Y[1] + 2); SWORD = (SWORD[0], SWORD[1] + 2); SEAM_Y += 2
    BELT_LOCKED = [(x0, y0 + 2, x1, y1 + 2) for x0, y0, x1, y1 in BELT_LOCKED]
    palette = json.loads((src.parent / 'master.json').read_text())['palette']
    palette = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in palette]
    seqs, mask = make(master)
    h, w = master.shape[:2]
    meta = {'frames': [], 'meta': {'image': {}, 'size': {'w': w, 'h': h}, 'frameTags': []}}
    for name, frames in seqs.items():
        sheet = np.concatenate(frames, axis=1)
        Image.fromarray(sheet).save(out / f'{name}.png')
        Image.fromarray(sheet).resize((sheet.shape[1] * 4, sheet.shape[0] * 4), Image.NEAREST).save(out / f'{name}@4x.png')
        meta['meta']['image'][name] = f'{name}.png'
        meta['meta']['frameTags'].append({'name': name, 'from': 0, 'to': len(frames) - 1, 'direction': 'forward', 'fps': FPS[name]})
    Image.fromarray(master).save(out / 'master-padded.png')
    (out / 'sprites.json').write_text(json.dumps(meta, indent=2))
    rep = checks(master, seqs, mask, palette)
    (out / 'checks.json').write_text(json.dumps(rep, indent=2))
    print(json.dumps(rep, indent=2))


if __name__ == '__main__':
    main()
