"""A small PixelLab REST client for new poses and clips (F-7, D-22).

PixelLab draws; the normaliser (normalise.py) makes its output on-model; a review
page approves it; export_site.py ships it. Nothing generated goes to the site
without passing through all four.

The API token is read from the PIXELLAB_API_KEY environment variable, or from
tools/facet/.env (git-ignored) as a line `PIXELLAB_API_KEY=...`. It is never
printed, logged or written into a run folder.

Each generation is saved as a run folder under tools/facet/gen/<name>/:
  request.json   the request with every image replaced by its source path
  response.json  the job's final response with image data stripped
  frame-NN.png   the returned frames, untouched

Usage:
  python tools/facet/pixellab.py balance
  python tools/facet/pixellab.py skeleton <png>              -> keypoints JSON on stdout
  python tools/facet/pixellab.py run <endpoint> <request.json> <name> [--yes]

In request.json, any value {"$png": "path"} becomes a base64 image of that file
(paths relative to the request file). `run` prints the endpoint and asks before
spending generations unless --yes is passed.
"""
import base64, io, json, os, sys, time
from pathlib import Path

import requests
from PIL import Image

API = 'https://api.pixellab.ai/v2'
HERE = Path(__file__).resolve().parent
GEN = HERE / 'gen'


def token():
    key = os.environ.get('PIXELLAB_API_KEY')
    env = HERE / '.env'
    if not key and env.exists():
        for line in env.read_text(encoding='utf-8').splitlines():
            k, _, v = line.partition('=')
            if k.strip() == 'PIXELLAB_API_KEY':
                key = v.strip().strip('"\'')
    if not key:
        sys.exit('No PixelLab token: set PIXELLAB_API_KEY or add it to tools/facet/.env')
    return key


def session():
    s = requests.Session()
    s.headers['Authorization'] = f'Bearer {token()}'
    return s


def b64(path):
    return {'type': 'base64', 'base64': base64.b64encode(Path(path).read_bytes()).decode(), 'format': 'png'}


def resolve(node, base):
    """Swap {"$png": path} for base64 images; return (payload, provenance copy)."""
    if isinstance(node, dict):
        if set(node) == {'$png'}:
            p = (base / node['$png']).resolve()
            return b64(p), {'$png': str(p.relative_to(HERE.parents[1])).replace('\\', '/')}
        pairs = {k: resolve(v, base) for k, v in node.items()}
        return {k: a for k, (a, _) in pairs.items()}, {k: b for k, (_, b) in pairs.items()}
    if isinstance(node, list):
        pairs = [resolve(v, base) for v in node]
        return [a for a, _ in pairs], [b for _, b in pairs]
    return node, node


def check(r):
    if r.status_code >= 400:
        sys.exit(f'PixelLab {r.request.method} {r.url.replace(API, "")} -> {r.status_code}: {r.text[:800]}')
    return r.json()


def images_in(node):
    """Every base64 image in a response, in order."""
    if isinstance(node, dict):
        if node.get('type') == 'base64' and 'base64' in node:
            yield node['base64']
            return
        for v in node.values():
            yield from images_in(v)
    elif isinstance(node, list):
        for v in node:
            yield from images_in(v)


def strip(node):
    if isinstance(node, dict):
        if node.get('type') == 'base64' and 'base64' in node:
            return {'type': 'base64', 'base64': '<stripped>'}
        return {k: strip(v) for k, v in node.items()}
    if isinstance(node, list):
        return [strip(v) for v in node]
    return node


def wait(s, job_id, every=4, limit=900):
    t0 = time.time()
    while True:
        job = check(s.get(f'{API}/background-jobs/{job_id}'))
        st = job.get('status')
        if st == 'completed':
            return job
        if st in ('failed', 'cancelled', 'canceled'):
            sys.exit(f'Job {job_id} {st}: {json.dumps(strip(job))[:800]}')
        if time.time() - t0 > limit:
            sys.exit(f'Job {job_id} still {st} after {limit} s; poll it later with the same id')
        time.sleep(every)


def save_frames(resp, out):
    n = 0
    for data in images_in(resp):
        raw = base64.b64decode(data.split(',', 1)[-1])
        Image.open(io.BytesIO(raw)).convert('RGBA').save(out / f'frame-{n:02d}.png')
        n += 1
    return n


def cmd_balance():
    print(json.dumps(check(session().get(f'{API}/balance')), indent=2))


def cmd_skeleton(png):
    r = check(session().post(f'{API}/estimate-skeleton', json={'image': b64(png)}))
    print(json.dumps(r, indent=2))


def cmd_run(endpoint, req_path, name, yes):
    req_path = Path(req_path).resolve()
    payload, prov = resolve(json.loads(req_path.read_text(encoding='utf-8')), req_path.parent)
    out = GEN / name
    if out.exists() and any(out.iterdir()):
        sys.exit(f'{out} already has a run; pick a new name (runs are never overwritten)')
    if not yes:
        ans = input(f'Spend generations on POST /{endpoint.strip("/")} -> gen/{name}? [y/N] ')
        if ans.strip().lower() != 'y':
            sys.exit('Cancelled')
    s = session()
    first = check(s.post(f'{API}/{endpoint.strip("/")}', json=payload))
    final = wait(s, first['background_job_id']) if first.get('background_job_id') else first
    out.mkdir(parents=True, exist_ok=True)
    (out / 'request.json').write_text(json.dumps({'endpoint': endpoint, 'body': prov}, indent=2) + '\n', newline='\n')
    (out / 'response.json').write_text(json.dumps({'submit': strip(first), 'final': strip(final)}, indent=2) + '\n', newline='\n')
    n = save_frames(final, out)
    print(f'gen/{name}: {n} frame(s); usage {json.dumps(first.get("usage"))}')


def main():
    a = sys.argv[1:]
    if a[:1] == ['balance']:
        cmd_balance()
    elif a[:1] == ['skeleton'] and len(a) == 2:
        cmd_skeleton(a[1])
    elif a[:1] == ['run'] and len(a) >= 4:
        cmd_run(a[1], a[2], a[3], '--yes' in a)
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
