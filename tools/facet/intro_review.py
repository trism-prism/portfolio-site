"""Build the intro review page from dev-server captures.

Usage: python tools/facet/intro_review.py <capture_dir> <page.html> "<desk stamps>" "<phone stamps>"
The capture dir holds desk-NN.png and phone-NN.png frame sequences (and
*-after.png). Stamps are the capture times in ms, space-separated, as the
capture script prints them. Verdicts are saved in the artifact's db.
"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image


def uri(img, **kw):
    buf = io.BytesIO(); img.save(buf, 'PNG', optimize=True, **kw)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def frames(cap, tag):
    return [Image.open(p).convert('RGB') for p in sorted(cap.glob(f'{tag}-[0-9]*.png'))]


def apng(ims, stamps, size):
    ims = [im.resize(size, Image.LANCZOS) for im in ims]
    durs = [max(60, b - a) for a, b in zip(stamps, stamps[1:])] + [900]
    buf = io.BytesIO()
    ims[0].save(buf, 'PNG', save_all=True, append_images=ims[1:], duration=durs[:len(ims)], loop=0, optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def sheet(ims, stamps, size, cols):
    ims = [im.resize(size, Image.LANCZOS) for im in ims]
    rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (cols * (size[0] + 8), rows * (size[1] + 8)), (13, 18, 28))
    for i, im in enumerate(ims):
        s.paste(im, ((i % cols) * (size[0] + 8), (i // cols) * (size[1] + 8)))
    return uri(s)


def main():
    cap, page = Path(sys.argv[1]), Path(sys.argv[2])
    ds = [int(x) for x in sys.argv[3].split()]
    ps = [int(x) for x in sys.argv[4].split()]
    desk, phone = frames(cap, 'desk'), frames(cap, 'phone')
    # the lantern, close up, as it catches (3x crop around 30% across, top)
    lit = desk[min(2, len(desk) - 1)]
    cx = int(lit.width * 0.3)
    zoom = lit.crop((cx - 60, 0, cx + 60, 110)).resize((360, 330), Image.NEAREST)
    data = {
        'anim': apng(desk, ds, (960, 600)),
        'sheet': sheet(desk, ds, (420, 262), 3),
        'phone': sheet(phone, ps, (200, 430), 5),
        'zoom': uri(zoom),
        'after': uri(Image.open(cap / 'desk-after.png').convert('RGB').resize((960, 600), Image.LANCZOS)),
        'stamps': ds,
    }
    page.write_text(TEMPLATE.replace('__DATA__', json.dumps(data)), encoding='utf-8', newline='\n')
    print(page, round(page.stat().st_size / 1024), 'KB')


TEMPLATE = r'''<title>Intro Review</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: one column of review cards, each a capture over its notes and a verdict. Lantern Hours palette; system UI type for the page chrome. */
:root{
  --bg:#0d121c; --panel:#141b28; --line:#263045; --text:#ebe4d6; --muted:#8f98aa; --accent:#f0a43a; --ok:#93b06c; --bad:#d9785c;
  --ui:system-ui,-apple-system,"Segoe UI",sans-serif; --mono:ui-monospace,Consolas,monospace;
  color-scheme:dark;
}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--text);font:15px/1.55 var(--ui)}
.wrap{max-width:1080px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:44px 80px;display:grid;gap:22px}
header.top{display:grid;gap:10px;max-width:74ch}
.kick{font:13px var(--mono);color:var(--muted)}
h1{font:600 clamp(26px,4vw,34px)/1.15 var(--ui);margin:0}
h2{font:600 20px/1.2 var(--ui);margin:0}
p{margin:0}
.tally{font:13px var(--mono);color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:20px;display:grid;gap:14px}
.card>header{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px}
.card>header p{flex-basis:100%;color:var(--muted);max-width:82ch}
.state{font:12px/1 var(--mono);padding:5px 8px;border-radius:2px;border:1px solid var(--line);color:var(--muted)}
.state.approve{color:#0d121c;background:var(--ok);border-color:var(--ok)}
.state.reject{color:#0d121c;background:var(--bad);border-color:var(--bad)}
figure{margin:0;display:grid;gap:6px;min-width:0}
figure img{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:2px}
figure img.px{image-rendering:pixelated;max-width:360px}
figcaption{font:12px var(--mono);color:var(--muted)}
.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}
.look{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px}
.facts{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px}
.verdict{display:grid;gap:8px}
.verdict textarea{width:100%;min-height:64px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:3px;padding:8px 10px;font:14px/1.45 var(--ui);resize:vertical}
.btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:13px var(--mono);background:transparent;color:var(--text);border:1px solid #3a4560;border-radius:3px;padding:6px 10px;cursor:pointer}
button.pri{background:var(--accent);color:#0d121c;border-color:var(--accent);font-weight:600}
button.no{border-color:var(--bad);color:var(--bad)}
button:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.msg{font:12px var(--mono);color:var(--muted)}
@media (max-width:760px){.row{grid-template-columns:minmax(0,1fr)}}
</style>

<div class="wrap">
  <header class="top">
    <span class="kick">Lantern Hours · intro · round 1 · private</span>
    <h1>Intro review</h1>
    <p>Rain on black. A lantern catches with a short flicker, then its light widens from the nav bar until the page is revealed. The hero's own entrance starts as the light reaches it, so there's no curtain to lift. It's 2.3 s in total, and any click, tap, key or the Skip control ends it at once.</p>
    <p><b>Watch it live:</b> reload localhost:3217. The captures below are screenshot-limited (roughly 5 frames a second), so judge the smoothness live.</p>
    <span class="tally" id="tally">Loading saved verdicts…</span>
  </header>
  <div id="cards" style="display:grid;gap:18px"></div>
</div>

<script>
const D = __DATA__;
const ROUND = 1;
const ITEMS = [
  { id:'lantern', title:'The lantern and its catch', lede:'The same lantern as the footer, drawn on a 2× grid because the intro is a close-up. It hangs on a chain in the nav bar\'s empty stretch, 30% across. It catches with a flicker (on, off, on, off, steady) from 0.45 s to 0.67 s.',
    shots:[['zoom','Close-up of the lantern as it catches, 3×', 'px']], look:['Reads as the lantern from the footer','The flicker feels like a wick catching, not a glitch'] },
  { id:'light', title:'The light spreading', lede:'The page is revealed through a dithered edge as wide as about a sixth of the light\'s radius, so it falls off like lamplight. The night left near the edge is warmed. From 0.68 s to 1.95 s, eased.',
    shots:[['sheet','Frames in order (desktop)']], look:['Reads as light spreading, not a circular wipe','Warm enough near the edge'] },
  { id:'timing', title:'Timing and the melt into the hero', lede:'2.3 s from first frame to gone. The hero\'s entrance starts at 0.95 s, while the light is still spreading. The lantern dissolves in dither steps at the end.',
    shots:[['anim','Capture (approximate timing)'],['after','Where it lands: the hero']], look:['Short enough to sit through every visit','The end melts into the page'] },
  { id:'skip', title:'Skip and accessibility', lede:'Tested headless on the dev server:',
    facts:['The Skip control ends it in about 15 ms; any click, tap, key or wheel does too.','Deep links (like /#projects) never show it.','The site\'s Reduced mode never shows it, and now the OS reduce-motion setting doesn\'t either. Upstream ignored the OS setting.','It\'s hidden from screen readers (decorative), and the skip control is out of the tab order because any key already skips.'],
    shots:[], look:['Nothing here gets in the way of reaching the résumé'] },
  { id:'phone', title:'Phone', lede:'At 400 px the lantern hangs between the mark and the nav icons, and the light reveals the stacked hero.',
    shots:[['phone','Frames in order (phone, 400 px at 2×)']], look:['Lantern placement','Nothing important is covered'] },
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
  ITEMS.forEach(it => { const s = state[it.id] && (state[it.id].round || 1) >= ROUND ? state[it.id] : null; const b = document.getElementById('st-' + it.id);
    b.className = 'state' + (s ? ' ' + s.status : ''); b.textContent = s ? (s.status === 'approve' ? 'Approved' : 'Needs changes') : 'Not reviewed';
    if (s) { s.status === 'approve' ? a++ : r++; if (document.activeElement !== ui[it.id].ta) ui[it.id].ta.value = s.note || ''; } });
  document.getElementById('tally').textContent = `${a} approved · ${r} need changes · ${ITEMS.length - a - r} not reviewed`;
}
const host = document.getElementById('cards');
ITEMS.forEach(it => {
  const shots = el('div', { style:'display:grid;gap:10px' });
  it.shots.forEach(([k, cap, cls]) => shots.appendChild(el('figure', {}, [el('img', { src: D[k], alt: cap, class: cls || '' }), el('figcaption', { text: cap })])));
  const facts = it.facts ? el('ul', { class:'facts' }) : null; if (facts) it.facts.forEach(t => facts.appendChild(el('li', { text: t })));
  const look = el('ul', { class:'look' }); it.look.forEach(t => look.appendChild(el('li', { text: t })));
  const ta = el('textarea', { id:'n-' + it.id, 'aria-label':'Note on ' + it.title, placeholder:'What needs to change, in plain words' });
  const yes = el('button', { type:'button', class:'pri', text:'Approve' }); const no = el('button', { type:'button', class:'no', text:'Needs changes' }); const msg = el('span', { class:'msg' });
  yes.onclick = () => save(it.id, 'approve'); no.onclick = () => save(it.id, 'reject'); ui[it.id] = { ta, msg };
  host.appendChild(el('section', { class:'card', 'aria-labelledby':'h-' + it.id }, [
    el('header', {}, [el('h2', { id:'h-' + it.id, text: it.title }), el('span', { class:'state', id:'st-' + it.id, text:'Not reviewed' }), el('p', { text: it.lede })]),
    facts, it.shots.length ? shots : null,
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
