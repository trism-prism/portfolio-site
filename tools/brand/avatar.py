"""The avatar and the app icons (round 52: vigil F in cavern 0).

    python tools/brand/avatar.py

The pose and the cavern are PixelLab runs from the mascot's master
(tools/facet/gen/avatar-vigil-wrapped-01 frame 2, avatar-cavern-01 frame 0;
requests in tools/facet/requests). This script only places one on the other
and crops: nothing is redrawn (F-5, F-7). Every output is a whole-number
scale of the art, so the pixels stay square (P-1).

Writes:
  public/brand/avatar.png                    500 px profile picture (100 art px x5)
  public/favicon_io/apple-touch-icon.png     180 px (90 art px x2)
  public/favicon_io/android-chrome-192x192.png  192 px (96 art px x2)
  public/favicon_io/android-chrome-512x512.png  512 px (the whole 128 px scene x4)
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / 'tools/facet/gen'
POSE = GEN / 'avatar-vigil-wrapped-01/frame-02.png'
CAVERN = GEN / 'avatar-cavern-01/frame-00.png'


def scene():
    bg = Image.open(CAVERN).convert('RGBA')
    fig = Image.open(POSE).convert('RGBA')
    fig.putalpha(fig.getchannel('A').point(lambda v: 255 if v >= 128 else 0))  # hard alpha (P-3)
    bg.alpha_composite(fig)
    return bg, fig.getbbox()


def crop(img, box, size):
    """A square of `size` art px from just above the hood, centred on the figure."""
    x0, y0, x1, y1 = box
    left = min(max(0, (x0 + x1) // 2 - size // 2), img.width - size)
    top = min(max(0, y0 - 8), img.height - size)
    return img.crop((left, top, left + size, top + size))


def up(img, k):
    return img.resize((img.width * k, img.height * k), Image.NEAREST).convert('RGB')


def main():
    img, box = scene()
    out = ROOT / 'public/brand'
    out.mkdir(parents=True, exist_ok=True)
    up(crop(img, box, 100), 5).save(out / 'avatar.png', optimize=True)
    icons = ROOT / 'public/favicon_io'
    up(crop(img, box, 90), 2).save(icons / 'apple-touch-icon.png', optimize=True)
    up(crop(img, box, 96), 2).save(icons / 'android-chrome-192x192.png', optimize=True)
    up(img, 4).save(icons / 'android-chrome-512x512.png', optimize=True)
    print('avatar and app icons written')


if __name__ == '__main__':
    main()
