"""Copy the approved sprite loops into the site's assets.

Only loops approved on the review page belong here. The site never sees the
authoring names: the files land in src/assets/mascot/ (the character's name
must not appear anywhere on the site).

Usage: python tools/facet/export_site.py [tag ...]   (default: idle; the site uses
idle cast wave seat seatwave mugseat place-projects place-contact)
"""
import json, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent / 'out'
DEST = ROOT / 'src' / 'assets' / 'mascot'


def main():
    tags = sys.argv[1:] or ['idle']
    meta = json.loads((OUT / 'sprites.json').read_text())
    by_name = {t['name']: t for t in meta['meta']['frameTags']}
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = {'frameWidth': meta['meta']['size']['w'], 'frameHeight': meta['meta']['size']['h'], 'loops': {}}
    for tag in tags:
        if tag in ('cast', 'wave', 'seat', 'seatwave'):
            # Clips on the cast frame (cast_build.py, pose_build.py): bigger
            # than the idle frame, which sits inside at idleAt.
            c = json.loads((OUT / f'{tag}.json').read_text())
            shutil.copyfile(OUT / f'{tag}.png', DEST / f'{tag}.png')
            keys = ('frames', 'fps', 'frameWidth', 'frameHeight', 'idleAt', 'hand', 'seat', 'edge')
            manifest['loops'][tag] = {k: c[k] for k in keys if k in c}
            continue
        if tag == 'mugseat' or tag.startswith('place-'):
            # The footer's seated figure (mugseat_build.py) and the travelling
            # mascot's places (place_build.py): one sheet of clips each, with
            # its own frame size, holds and points.
            c = json.loads((OUT / f'{tag}.json').read_text())
            shutil.copyfile(OUT / f'{tag}.png', DEST / f'{tag}.png')
            manifest['loops'][tag] = c
            continue
        t = by_name[tag]
        shutil.copyfile(OUT / f'{tag}.png', DEST / f'{tag}.png')
        manifest['loops'][tag] = {'frames': t['to'] - t['from'] + 1, 'fps': t['fps']}
    (DEST / 'sheets.json').write_text(json.dumps(manifest, indent=2) + '\n', newline='\n')
    # The site's formatting gate checks this file, so it is written in the
    # repo's Prettier format (docs/redesign/GATES.md).
    subprocess.run(['pnpm', 'exec', 'prettier', '--write', '--log-level', 'warn', str(DEST / 'sheets.json')],
                   cwd=ROOT, check=True, shell=sys.platform == 'win32')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
