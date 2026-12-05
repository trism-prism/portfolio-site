"""Every sprite clip, frame by frame (round 4, after the intro slipped by).

For each sheet in src/assets/mascot/sheets.json: a contact sheet of every
frame at 4x, labelled with its index and hold, in play order; and checks:
  - size: the figure's height (hood to boots) per frame, against the
    standing master's, so no pose is a different size;
  - continuity: how much of each frame's figure overlaps the next (IoU);
    a low value is a jump, not motion;
  - feet: the lowest row per frame (a standing figure's feet shouldn't
    drift);
  - anchors: the hand / seat / anchor points the code uses, marked on the
    frames, so a wrong one shows.
Usage: python sprite_audit.py <site root> <out dir>"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

site, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
M = site / 'src/assets/mascot'
sheets = json.load(open(M / 'sheets.json'))
L = sheets['loops']

def frames_of(png, fw, fh, n):
    a = np.array(Image.open(M / png).convert('RGBA'))
    return [a[:fh, i * fw:(i + 1) * fw] for i in range(n)]

def bbox(f):
    ys, xs = np.nonzero(f[..., 3] > 0)
    return (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else None

def iou(a, b):
    A, B = a[..., 3] > 0, b[..., 3] > 0
    if A.shape != B.shape: return 1
    u = (A | B).sum()
    return (A & B).sum() / u if u else 1

clips = {}
top_w, top_h = sheets['frameWidth'], sheets['frameHeight']
clips['idle'] = ('idle.png', top_w, top_h, L['idle']['frames'], [1000 / L['idle']['fps']] * L['idle']['frames'], None, {})
for k in ('cast', 'wave', 'seat', 'seatwave'):
    v = L[k]
    marks = {}
    if 'hand' in v: marks['hand'] = (v['hand']['x'], v['hand']['y'])
    if 'seat' in v: marks['seat'] = (v['seat']['x'], v['seat']['y'])
    clips[k] = (f'{k}.png', v['frameWidth'], v['frameHeight'], v['frames'], [1000 / v['fps']] * v['frames'], None, marks)
for k, v in L.items():
    if k.startswith('host-') or k.startswith('place-'):
        order = []
        for c in ('rest', 'gesture'):
            cl = v['clips'][c]
            seq = cl.get('sequence') or list(range(len(cl['hold'])))
            order += [(c, cl['start'] + s, h) for s, h in zip(seq, cl['hold'])]
        clips[k] = (f'{k}.png', v['frameWidth'], v['frameHeight'], v['frames'], None, order, {'anchor': (v['anchor']['x'], v['anchor']['y'])})

report = []
for name, (png, fw, fh, n, holds, order, marks) in clips.items():
    if not (M / png).exists():
        continue
    fr = frames_of(png, fw, fh, n)
    if order is None:
        order = [('', i, holds[i]) for i in range(n)]
    heights = []
    for f in fr:
        b = bbox(f)
        heights.append(b[3] - b[1] + 1 if b else 0)
    seq = [fr[i] for _, i, _ in order]
    ious = [iou(seq[k], seq[(k + 1) % len(seq)]) for k in range(len(seq))]
    feet = [bbox(f)[3] if bbox(f) else -1 for f in fr]
    worst = min(ious) if ious else 1
    report.append(f'{name:18} frames {n:3} size {fw}x{fh}  height {min(heights)}-{max(heights)}  feet {min(feet)}-{max(feet)}  min IoU {worst:.2f} at step {ious.index(worst)}  loop {sum(h for *_, h in order):.0f} ms')
    sc = 4
    cols = min(len(order), 10)
    rows = (len(order) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * (fw * sc + 6), rows * (fh * sc + 22)), (40, 44, 52, 255))
    d = ImageDraw.Draw(sheet)
    for k, (c, i, h) in enumerate(order):
        f = Image.fromarray(fr[i], 'RGBA').resize((fw * sc, fh * sc), Image.NEAREST)
        x = (k % cols) * (fw * sc + 6); y = (k // cols) * (fh * sc + 22) + 18
        sheet.paste(f, (x, y), f)
        for mname, (mx, my) in marks.items():
            d.ellipse((x + mx * sc - 6, y + my * sc - 6, x + mx * sc + 6, y + my * sc + 6), outline=(255, 60, 60, 255), width=2)
        d.text((x + 2, y - 16), f'{c} #{i} {h:.0f}ms IoU>{ious[k]:.2f}', fill=(255, 255, 255, 255))
    sheet.save(out / f'{name}.png')
print('\n'.join(report))
