"""Turn a generated bench into the lantern scene's bench art (round 77).

Usage: python tools/facet/bench_build.py <run> <frame> [out.ts]

Reads tools/facet/gen/<run>/frame-NN.png, makes the alpha hard, snaps every
pixel to the run's target palette, trims it, finds the seat (the first row in
the lower part that spans nine tenths of the width) and writes a TypeScript module
the set paints from synchronously: a palette and one string per row, "." for
transparent and a letter per palette colour.
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src/components/layout/Footer/scenes/lantern/benchArt.ts"


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def main():
    run, frame = sys.argv[1], int(sys.argv[2])
    out = Path(sys.argv[3]) if len(sys.argv) > 3 else OUT
    gen = ROOT / "tools/facet/gen" / run
    req = json.loads((ROOT / "tools/facet/requests" / run / "request.json").read_text())
    palette = req["target_palette"]["colors"]
    pal = [hexrgb(c) for c in palette]
    im = Image.open(gen / f"frame-{frame:02d}.png").convert("RGBA")
    bbox = im.getchannel("A").point(lambda v: 255 if v >= 128 else 0).getbbox()
    im = im.crop(bbox)
    w, h = im.size
    px = im.load()
    rows, used = [], set()
    for y in range(h):
        row = ""
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 128:
                row += "."
                continue
            k = min(range(len(pal)), key=lambda i: sum((p - q) ** 2 for p, q in zip(pal[i], (r, g, b))))
            used.add(k)
            row += "abcdefghijklmnop"[k]
        rows.append(row)
    seat = next(
        y for y in range(h // 2, h)
        if sum(c != "." for c in rows[y]) > 0.9 * w
    )
    lines = [
        f"/* The lantern scene's bench (round 77): built by tools/facet/bench_build.py",
        f"   from tools/facet/gen/{run}/frame-{frame:02d}.png. Do not edit by hand. */",
        "",
        "export const BENCH_ART = {",
        f"   w: {w},",
        f"   h: {h},",
        f"   seat: {seat}, // the seat's top row",
        f"   palette: {json.dumps(palette)},",
        "   rows: [",
        *[f'      "{r}",' for r in rows],
        "   ],",
        "} as const;",
        "",
    ]
    out.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print(out, w, "x", h, "seat", seat, "colours", len(used))


if __name__ == "__main__":
    main()
