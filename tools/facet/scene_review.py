"""Build the lantern scene review page from dev-server captures.

Usage: python tools/facet/scene_review.py <capture_dir> <page.html>
The capture dir holds scene-{desk,wide,phone,desk-hold,desk-reduced}.png and
seq-NN.png (a frame sequence of the desktop stage). Verdicts are saved in the
artifact's db (collection `reviews`), like the sprite review.
"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image


def uri(img, fmt='PNG', **kw):
    buf = io.BytesIO(); img.save(buf, fmt, **kw)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(buf.getvalue()).decode()


def main():
    cap, page = Path(sys.argv[1]), Path(sys.argv[2])
    still = lambda n: uri(Image.open(cap / f'scene-{n}.png').convert('RGB'), optimize=True)
    frames = [Image.open(p).convert('RGB') for p in sorted(cap.glob('seq-*.png'))]
    w, h = frames[0].size
    box = (w // 2 - 380, 0, w // 2 + 380, h)
    crop = [f.crop(box) for f in frames]
    buf = io.BytesIO()
    crop[0].save(buf, 'PNG', save_all=True, append_images=crop[1:], duration=83, loop=0, optimize=True)
    anim = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    data = {
        'desk': still('desk'), 'wide': still('wide'), 'phone': still('phone'),
        'reduced': still('desk-reduced'), 'anim': anim,
    }
    desk = Image.open(cap / 'scene-desk.png').convert('RGB'); cx = desk.width // 2
    zoom = desk.crop((cx - 140, 130, cx + 150, 320)); data['zoom'] = uri(zoom.resize((zoom.width * 3, zoom.height * 3), Image.NEAREST), optimize=True)
    page.write_text(TEMPLATE.replace('__DATA__', json.dumps(data)), encoding='utf-8', newline='\n')
    print(page, round(page.stat().st_size / 1024), 'KB')


TEMPLATE = r'''<title>Lantern Scene Review</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Atkinson+Hyperlegible:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap">
<style>
/* Layout: one column of review cards, each a capture over its notes and a verdict. Lantern Hours palette. */
:root{
  --bg:#0d121c; --panel:#141b28; --line:#263045; --text:#ebe4d6; --muted:#8f98aa; --accent:#f0a43a; --ok:#93b06c; --bad:#d9785c;
  --display:"Young Serif",Georgia,serif; --body:"Atkinson Hyperlegible",system-ui,sans-serif; --mono:"JetBrains Mono",ui-monospace,Consolas,monospace;
  color-scheme:dark;
}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--text);font:15px/1.55 var(--body)}
.wrap{max-width:1180px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:48px 80px;display:grid;gap:24px}
header{display:grid;gap:12px;max-width:74ch}
.kick{font:13px var(--mono);color:var(--muted)}
h1{font:400 clamp(30px,4.6vw,44px)/1.05 var(--display);margin:0}
h2{font:400 24px/1.15 var(--display);margin:0}
p{margin:0}
.muted{color:var(--muted)}
.tally{font:13px var(--mono);color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:20px;display:grid;gap:16px}
.card>header{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;max-width:none}
.card>header p{flex-basis:100%;color:var(--muted);max-width:80ch}
.state{font:12px/1 var(--mono);padding:5px 8px;border-radius:2px;border:1px solid var(--line);color:var(--muted)}
.state.approve{color:#0d121c;background:var(--ok);border-color:var(--ok)}
.state.reject{color:#0d121c;background:var(--bad);border-color:var(--bad)}
.shots{display:grid;gap:10px}
.shots.two{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
figure{margin:0;display:grid;gap:6px;min-width:0}
figure img{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:2px;image-rendering:pixelated}
figcaption{font:12px var(--mono);color:var(--muted)}
.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}
.look{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px}
.verdict{display:grid;gap:8px}
.verdict textarea{width:100%;min-height:70px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:3px;padding:8px 10px;font:14px/1.45 var(--body);resize:vertical}
.btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:13px var(--mono);background:transparent;color:var(--text);border:1px solid #3a4560;border-radius:3px;padding:6px 10px;cursor:pointer}
button.pri{background:var(--accent);color:#0d121c;border-color:var(--accent);font-weight:500}
button.no{border-color:var(--bad);color:var(--bad)}
button:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.msg{font:12px var(--mono);color:var(--muted)}
@media (max-width:760px){.row{grid-template-columns:minmax(0,1fr)}}
</style>

<div class="wrap">
  <header>
    <span class="kick">Lantern Hours · footer scene · round 3 · private</span>
    <h1>Lantern scene review</h1>
    <p>Round 3, from your notes: desktop framed like the phone, rain smooth at its approved speed, and a slower breath and steam. The footer scene around the approved sprite is a covered stone arcade at night, painted in code on the sprite's own pixel grid. The lantern is the only warm light, and rain falls only beyond the arches. These are captures from the dev server. To see it live, open the site at localhost:3217 and scroll to the bottom.</p>
    <span class="tally" id="tally">Loading saved verdicts…</span>
  </header>
  <div id="cards" style="display:grid;gap:18px"></div>
</div>

<script>
const D = __DATA__;
const ROUND = 3;
// The round each item last changed; an earlier verdict on it is shown as stale.
const SINCE = { composition: 3, stone: 2, lantern: 2, light: 2, rain: 3, phone: 1 };
const ITEMS = [
  { id:'composition', title:'Composition and scale', changed:'Round 3: desktop no longer zooms out to a row of identical arches. The arcade sinks into the night in fine dithered steps about three bays out from the figure and the lantern, so a wide screen frames the scene the way the phone does. Scale stays human (1×). Zooming in instead would have cropped the arches at this footer height.',
    shots:[['desk','Desktop, 1280 px'],['wide','Wide, 1920 px'],['anim','Live, about 2 s (desktop, centre crop)']],
    look:['Desktop feels like a natural view, not zoomed out','The dark sides read as night, not as a mask'] },
  { id:'stone', title:'Depth: piers, arches, floor', changed:'Approved in round 2. Piers are pilasters with a base and an impost block. Each arch shows its thickness, with its inner face and soffit, and voussoirs with radial joints. The floor is in perspective: its rows widen toward you and its joints converge.',
    shots:[['zoom','Close-up, 3×'],['desk','Desktop']], look:['You can tell what is wall, pier, opening and floor at a glance'] },
  { id:'lantern', title:'The lantern', changed:'Approved in round 2. Redrawn as a hanging lantern. It has a capped hood with a finial, a paned iron frame with a mullion, glass from a hot core to orange, a base point, a chain, and a scrolled bracket on a wall plate.',
    shots:[['zoom','Close-up, 3×']], look:['Detailed enough up close','Still a quiet object at 1×'] },
  { id:'light', title:'Lantern light', changed:'Approved in round 2. Four dithered steps hanging below the glass. It lights the pier, the bench and the wet floor.',
    shots:[['phone','Phone, 400 px at 2× density']], look:['Reads as lamplight on stone'] },
  { id:'rain', title:'Motion: rain, breathing, steam', changed:'Round 3: rain keeps its approved speed but has its own layer, redrawn every display frame, so drops move a pixel at a time instead of in 12 fps jumps. Breathing is slower: a 4 s breath with three scarf waves per breath, so the scarf keeps its approved pace. Steam is about 45% slower. These are best judged live on the dev server; the capture below is screenshot-limited.',
    shots:[['anim','Live capture'],['reduced','Reduced: one composed still']], look:['Rain moves smoothly','Breathing and steam feel calm'] },
  { id:'phone', title:'Phone', changed:'Approved in round 1. The new scale is shown here for reference.',
    shots:[['phone','Phone, 400 px at 2× density']], look:['Nothing important is cropped'] },
];
const el = (t, a = {}, kids = []) => { const e = document.createElement(t); for (const k in a) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); } kids.forEach(c => c && e.appendChild(c)); return e; };
const ui = {}; const state = {}; let db = null;
async function save(id, status) {
  const u = ui[id]; const note = u.ta.value.trim();
  if (status === 'reject' && !note) { u.msg.textContent = 'Add a note so Claude knows what to change.'; u.ta.focus(); return; }
  if (!db) { u.msg.textContent = 'Saving isn\'t available here. Paste your note into the chat instead.'; return; }
  u.msg.textContent = 'Saving…';
  try { await db.doc('reviews/' + id).set({ status, note, round: ROUND, updatedAt: new Date().toISOString() }); u.msg.textContent = 'Saved.'; }
  catch (e) { u.msg.textContent = 'Couldn\'t save. Try again.'; }
}
function render() {
  let a = 0, r = 0;
  ITEMS.forEach(it => { const s = state[it.id] && (state[it.id].round || 1) >= (SINCE[it.id] || ROUND) ? state[it.id] : null; const b = document.getElementById('st-' + it.id);
    b.className = 'state' + (s ? ' ' + s.status : ''); b.textContent = s ? (s.status === 'approve' ? 'Approved' : 'Needs changes') : 'Not reviewed';
    if (s) { s.status === 'approve' ? a++ : r++; if (document.activeElement !== ui[it.id].ta) ui[it.id].ta.value = s.note || ''; } });
  document.getElementById('tally').textContent = `${a} approved · ${r} need changes · ${ITEMS.length - a - r} not reviewed`;
}
const host = document.getElementById('cards');
ITEMS.forEach(it => {
  const shots = el('div', { class: 'shots' + (it.shots.length > 1 && it.id !== 'composition' ? ' two' : '') });
  it.shots.forEach(([k, cap]) => shots.appendChild(el('figure', {}, [el('img', { src: D[k], alt: cap, loading: 'lazy' }), el('figcaption', { text: cap })])));
  const look = el('ul', { class:'look' }); it.look.forEach(t => look.appendChild(el('li', { text: t })));
  const ta = el('textarea', { id:'n-' + it.id, 'aria-label':'Note on ' + it.title, placeholder:'What needs to change, in plain words' });
  const yes = el('button', { type:'button', class:'pri', text:'Approve' }); const no = el('button', { type:'button', class:'no', text:'Needs changes' }); const msg = el('span', { class:'msg' });
  yes.onclick = () => save(it.id, 'approve'); no.onclick = () => save(it.id, 'reject'); ui[it.id] = { ta, msg };
  host.appendChild(el('section', { class:'card', 'aria-labelledby':'h-' + it.id }, [
    el('header', {}, [el('h2', { id:'h-' + it.id, text: it.title }), el('span', { class:'state', id:'st-' + it.id, text:'Not reviewed' }), el('p', { text: it.changed })]),
    shots,
    el('div', { class:'row' }, [el('div', {}, [el('strong', { text:'Look for' }), look]), el('div', { class:'verdict' }, [ta, el('div', { class:'btns' }, [yes, no, msg])])])
  ]));
});
render();
(async () => {
  const tally = document.getElementById('tally');
  db = window.claude ? await window.claude.use('db') : null;
  if (!db) { tally.textContent = 'Verdicts can\'t be saved in this view. Paste your notes into the chat instead.'; return; }
  const timer = setTimeout(() => { tally.textContent = 'Saved verdicts can\'t be reached yet.'; }, 10000);
  db.collection('reviews').onSnapshot(snap => { if (!snap.metadata.fromCache) clearTimeout(timer); snap.docs.forEach(d => { state[d.id] = d.data(); }); render(); },
    () => { clearTimeout(timer); tally.textContent = 'Saved verdicts couldn\'t be loaded.'; });
})();
</script>
'''

if __name__ == '__main__':
    main()
