import sys
from PIL import Image
# python sheetN.py out.png cols scale crop(x0,y0,x1,y1|-) files...
out, cols, sc, crop = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
ims = [Image.open(f).convert('RGB') for f in sys.argv[5:]]
if crop != '-':
    box = tuple(int(v) for v in crop.split(','))
    ims = [i.crop(box) for i in ims]
ims = [i.resize((int(i.width * sc), int(i.height * sc)), Image.NEAREST) for i in ims]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), (40, 40, 50))
for k, i in enumerate(ims):
    s.paste(i, ((k % cols) * (w + 6), (k // cols) * (h + 6)))
s.save(out)
