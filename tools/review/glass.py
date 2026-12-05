"""python -I glass.py <capdir> : swaps the lit lantern glass for each option's light, inside the lantern box only."""
import json, sys
from pathlib import Path
from PIL import Image

cap = Path(sys.argv[1])
box = json.loads((cap / 'lantern.json').read_text())
LIT = {'o': '#d9802a', 'y': '#f0a43a', 'l': '#ffd98a', 'w': '#fff1c8'}
GLASS = {  # the spark's own glass sets (lanternArt.ts GLASS), as the lit flame
    'a': {'o': '#726bf6', 'y': '#ac67f4', 'l': '#d1befb', 'w': '#f1f8fb'},
    'b': {'o': '#726bf6', 'y': '#04c6f3', 'l': '#d1befb', 'w': '#f1f8fb'},
    'c': {'o': '#008ac4', 'y': '#04c6f3', 'l': '#04c6f3', 'w': '#f1f8fb'},
}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
for tag, g in GLASS.items():
    swap = {rgb(LIT[k]): rgb(v) for k, v in g.items()}
    for size, (x0, y0, x1, y1) in box.items():
        f = cap / f'{tag}-{size}.png'
        im = Image.open(f).convert('RGB'); px = im.load(); n = 0
        for y in range(max(0, y0 - 2), min(im.height, y1 + 2)):
            for x in range(max(0, x0 - 2), min(im.width, x1 + 2)):
                c = px[x, y]
                if c in swap: px[x, y] = swap[c]; n += 1
        im.save(f)
        print(tag, size, 'pixels swapped', n)
