"""Draw PixelLab skeleton requests over their first frame, to check the joints
before spending generations. Run from the repo root, writing outside the repo:
  python tools/review/skeleton_sheet.py <out_dir> <request name> [...]
"""
from pathlib import Path
import json, sys
from PIL import Image, ImageDraw
W,H=104,124; S=4
BONES=[('NECK','LEFT SHOULDER'),('NECK','RIGHT SHOULDER'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('NECK','LEFT HIP'),('NECK','RIGHT HIP'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('NECK','NOSE')]
for name in sys.argv[2:]:
    r=json.load(open(f'tools/facet/requests/{name}/request.json'))
    first=(Path('tools/facet/requests')/name/r['first_frame']['$png']).resolve()
    base=Image.open(first).convert('RGBA').resize((W*S,H*S),Image.NEAREST)
    fr=r['keypoints']; sheet=Image.new('RGBA',(W*S*len(fr),H*S),(20,24,36,255))
    for i,f in enumerate(fr):
        im=Image.new('RGBA',(W*S,H*S),(20,24,36,255)); im.alpha_composite(Image.blend(Image.new('RGBA',base.size,(20,24,36,255)),base,0.35))
        d=ImageDraw.Draw(im); k={p['label']:(p['x']*W*S,p['y']*H*S) for p in f}
        for a,b in BONES: d.line([k[a],k[b]],fill=(255,200,60) if 'LEFT' in a+b else (80,200,255),width=3)
        sheet.paste(im,(i*W*S,0))
    sheet.save(f'{sys.argv[1]}/skel-{name}.png')
