"""Keep the hood opening a void (F-2: no visible face, ever).

When a pose turns the head to the viewer (round 5's waves), PixelLab draws a
face in the hood: pale eyes and a pink mouth. This is a mechanical cleanup,
not drawing: inside the hood opening, every pixel that isn't one of the
void's own colours takes the colour of its nearest void neighbour.

The opening is found per frame, in the head box: a pixel is inside when its
row has void pixels on both sides of it and its column has void pixels
above and below it, within REACH: anything inside becomes void (the eyes'
outlines are hood purples). The rim fails the test, since it has hood on
its outer side. Pink and skin colours touching the void are face too.

Last, the deep interior is flattened to the void's black, because the
lighter void colours were drawn in eye shapes too.

Usage: python tools/facet/void_face.py <run> [frames, e.g. 1-7]
Rewrites gen/<run>/fixed/frame-NN.png in place, and sheet@4x.png, and adds
void_face to gen/<run>/fixed/report.json.
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
VOID = {(0x04, 0x02, 0x03), (0x10, 0x0b, 0x0f), (0x20, 0x16, 0x23), (0x31, 0x1a, 0x3c)}
PALE = {(0xea, 0xda, 0xdd), (0xd9, 0xc8, 0xd0), (0xc3, 0xb3, 0xbc), (0xb2, 0xa1, 0xad), (0xf1, 0xf8, 0xfb)}
FACE = {(0x94, 0x4d, 0x59), (0xb3, 0x60, 0x6d), (0xea, 0x86, 0xe0), (0xfc, 0xb2, 0x8e), (0xfd, 0xc9, 0xc2)}
LINING = {(0x56, 0x63, 0x6a), (0x3f, 0x44, 0x49), (0x69, 0x79, 0x81), (0x7e, 0x85, 0x8d)}
REACH = 7


def head_box(a):
    """The hood: the top of the figure, down to about the chin."""
    ys, xs = np.nonzero(a[..., 3])
    top = ys.min()
    return top, top + 28, max(0, xs.min()), a.shape[1]


def opening(a):
    """The hood opening's bounds: the void pixels in the head box, as drawn."""
    y0, y1, x0, x1 = head_box(a)
    ys, xs = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if a[y, x, 3] and tuple(int(v) for v in a[y, x, :3]) in VOID:
                ys.append(y)
                xs.append(x)
    return min(ys), max(ys) + 1, min(xs), max(xs) + 1


def head_from_request(run, i, w, h):
    """The opening's bounds from the run's own skeleton for frame i: between
    the ears (4 px out), from the ears' height less 6 px to the nose plus 6.
    The sprite's outline is the void's black, so a waving hand that passes
    the hood would otherwise count as inside the opening."""
    req = json.loads((HERE / 'gen' / run / 'request.json').read_text())['body']
    kp = {k['label']: (k['x'] * w, k['y'] * h) for k in req['keypoints'][i]}
    xs = [kp['LEFT EAR'][0], kp['RIGHT EAR'][0]]
    top = min(kp['LEFT EAR'][1], kp['RIGHT EAR'][1]) - 6
    return int(top), int(kp['NOSE'][1] + 6) + 1, int(min(xs) - 4), int(max(xs) + 4) + 1


def clean(a, box=None):
    """One pass. `box` (y0, y1, x0, x1) limits it to the opening as first
    drawn, so repeated passes never spread past it (onto a waving hand)."""
    y0, y1, x0, x1 = box or head_box(a)
    col = lambda y, x: tuple(int(v) for v in a[y, x, :3])
    isvoid = np.zeros(a.shape[:2], bool)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if a[y, x, 3] and col(y, x) in VOID:
                isvoid[y, x] = True
    fixed = 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            if not a[y, x, 3]:
                continue
            c = col(y, x)
            if c in VOID:
                continue
            row = isvoid[y, max(0, x - REACH):x].any() and isvoid[y, x + 1:x + 1 + REACH].any()
            colm = isvoid[max(0, y - REACH):y, x].any() and isvoid[y + 1:y + 1 + REACH, x].any()
            inside = row and colm
            # the hood's grey-teal lining, and anything near the outer silhouette, stay
            near_edge = not a[max(0, y - 2):y + 3, max(0, x - 2):x + 3, 3].all()
            # deep inside: void within 3 px on all four sides, whatever its colour
            deep = (isvoid[y, max(0, x - 3):x].any() and isvoid[y, x + 1:x + 4].any()
                    and isvoid[max(0, y - 3):y, x].any() and isvoid[y + 1:y + 4, x].any())
            if (c in LINING or near_edge) and not deep:
                continue
            if c in FACE and (row or colm) or inside:
                # the nearest void neighbour's colour
                best = None
                for r in range(1, REACH + 1):
                    for dy in range(-r, r + 1):
                        for dx in range(-r, r + 1):
                            Y, X = y + dy, x + dx
                            if 0 <= Y < a.shape[0] and 0 <= X < a.shape[1] and isvoid[Y, X]:
                                best = a[Y, X].copy()
                                break
                        if best is not None:
                            break
                    if best is not None:
                        break
                if best is not None:
                    a[y, x] = best
                    fixed += 1
    # Then flatten the deep interior to the void's black: the lighter void
    # colours were arranged as eyes too.
    black = np.array([0x04, 0x02, 0x03, 255], np.uint8)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if not isvoid[y, x] or col(y, x) == (0x04, 0x02, 0x03):
                continue
            near = lambda Y, X: 0 <= Y < a.shape[0] and 0 <= X < a.shape[1] and a[Y, X, 3] and col(Y, X) in VOID
            if all(any(near(y + dy * k, x + dx * k) for k in (1, 2, 3)) for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))):
                # only where the pixels round it are void or already cleaned
                if all(a[Y, X, 3] and (col(Y, X) in VOID) for Y in range(y - 1, y + 2) for X in range(x - 1, x + 2)):
                    a[y, x] = black
                    fixed += 1
    return fixed


def main():
    run = sys.argv[1]
    d = HERE / 'gen' / run / 'fixed'
    files = sorted(d.glob('frame-[0-9][0-9].png'))
    pick = range(len(files))
    if len(sys.argv) > 2:
        a, _, b = sys.argv[2].partition('-')
        pick = range(int(a), int(b or a) + 1)
    counts = {}
    out = []
    for i, f in enumerate(files):
        a = np.array(Image.open(f).convert('RGBA'))
        if i in pick:
            # each pass makes new void, which encloses more of the face: repeat until still
            total = 0
            # the skeleton's head (fixed frames are on the run's own canvas)
            box = head_from_request(run, i, a.shape[1], a.shape[0])
            for _ in range(8):
                n = clean(a, box)
                total += n
                if not n:
                    break
            counts[f.name] = total
            Image.fromarray(a).save(f)
        out.append(a)
    sheet = np.concatenate(out, axis=1)
    h, w = sheet.shape[:2]
    bg = Image.new('RGBA', (w, h), (20, 24, 36, 255))
    bg.alpha_composite(Image.fromarray(sheet))
    bg.resize((w * 4, h * 4), Image.NEAREST).save(d / 'sheet@4x.png')
    rp = d / 'report.json'
    report = json.loads(rp.read_text()) if rp.exists() else {}
    if isinstance(report, list):
        report = {'frames': report}
    report['void_face'] = counts
    rp.write_text(json.dumps(report, indent=1) + '\n', newline='\n')
    print(json.dumps(counts))


if __name__ == '__main__':
    main()
