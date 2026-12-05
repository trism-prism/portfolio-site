"""Build the Facet review page from the proof outputs.

Usage: python tools/facet/review_page.py <out_dir> <v8_source.png> <page.html>
Images are embedded as data URIs, so the page is one self-contained file.
Tristan's verdicts are saved in the artifact's db (collection `reviews`).
"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image


def uri(path_or_img):
    if isinstance(path_or_img, Image.Image):
        buf = io.BytesIO(); path_or_img.save(buf, 'PNG', optimize=True); data = buf.getvalue()
    else:
        data = Path(path_or_img).read_bytes()
    return 'data:image/png;base64,' + base64.b64encode(data).decode()


def main():
    out, src, page = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    meta = json.loads((out / 'sprites.json').read_text())
    master_info = json.loads((out / 'master.json').read_text())
    checks = json.loads((out / 'checks.json').read_text())
    v8 = Image.open(src).convert('RGBA'); v8 = v8.crop(v8.getbbox())
    h = 113 * 4; v8 = v8.resize((round(v8.width * h / v8.height), h), Image.LANCZOS)
    w, hh = meta['meta']['size']['w'], meta['meta']['size']['h']
    sheets = {t['name']: {'src': uri(out / f"{t['name']}.png"), 'frames': t['to'] + 1, 'fps': t['fps']} for t in meta['meta']['frameTags']}
    data = {
        'size': [w, hh], 'master': uri(out / 'master-padded.png'), 'v8': uri(v8), 'sheets': sheets,
        'palette': master_info['palette'], 'grid': master_info['grid'], 'checks': checks,
        'masterSize': master_info['size'],
        'review': json.loads((Path(__file__).parent / 'review.json').read_text()),
        'changes': json.loads((out / 'changes.json').read_text()) if (out / 'changes.json').exists() else [],
        'prev': uri(Path(__file__).parent / 'history' / 'master-r1.png'),
    }
    html = TEMPLATE.replace('__DATA__', json.dumps(data))
    page.write_text(html, encoding='utf-8')
    print(page, round(len(html) / 1024), 'KB')


TEMPLATE = r'''<title>Facet Sprite Review</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Atkinson+Hyperlegible:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap">
<style>
/* Layout: one column of review cards, each a live preview beside its checks and a verdict. Lantern Hours palette: night slate ground, lantern amber for the one accent. */
:root{
  --bg:#0d121c; --panel:#141b28; --line:#263045; --text:#ebe4d6; --muted:#8f98aa; --accent:#f0a43a; --ok:#93b06c; --bad:#d9785c;
  --display:"Young Serif",Georgia,serif; --body:"Atkinson Hyperlegible",system-ui,sans-serif; --mono:"JetBrains Mono",ui-monospace,Consolas,monospace;
  color-scheme:dark;
}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--text);font:15px/1.55 var(--body)}
.wrap{max-width:1120px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:48px 80px;display:grid;gap:28px}
header{display:grid;gap:12px;max-width:72ch}
.kick{font:13px var(--mono);color:var(--muted)}
h1{font:400 clamp(30px,4.6vw,44px)/1.05 var(--display);margin:0}
h2{font:400 26px/1.1 var(--display);margin:0}
p{margin:0}
.how{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:14px;color:var(--muted)}
.how b{color:var(--text);font-weight:700}
.tally{font:13px var(--mono);color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:22px;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px 28px}
.card>header{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;max-width:none}
.card>header p{flex-basis:100%;color:var(--muted);max-width:72ch}
.state{font:12px/1 var(--mono);padding:5px 8px;border-radius:2px;border:1px solid var(--line);color:var(--muted)}
.state.approve{color:#0d121c;background:var(--ok);border-color:var(--ok)}
.state.reject{color:#0d121c;background:var(--bad);border-color:var(--bad)}
.view{display:grid;gap:10px;min-width:0}
.stagebox{background:var(--bg);border:1px solid var(--line);border-radius:3px;overflow:auto;display:flex;justify-content:center;align-items:flex-end;padding:14px;min-height:200px}
.stagebox.wall{background:#151c2b repeating-linear-gradient(0deg,transparent 0 19px,#111726 19px 20px)}
.stagebox.checker{background:#2a2f3a conic-gradient(#323845 25%,#2a2f3a 0 50%,#323845 0 75%,#2a2f3a 0) 0 0/16px 16px}
canvas,.pix{image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.pair{display:flex;gap:18px;align-items:flex-end;justify-content:center;flex-wrap:wrap}
.pair figure{margin:0;display:grid;gap:6px;justify-items:center}
.pair figcaption{font:12px var(--mono);color:var(--muted)}
.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:13px var(--mono);color:var(--muted)}
.controls label{display:inline-flex;gap:6px;align-items:center}
button,select{font:13px var(--mono);background:transparent;color:var(--text);border:1px solid #3a4560;border-radius:3px;padding:6px 10px;cursor:pointer}
select{padding:5px 6px}
button:hover{border-color:#56658a}
button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.pri{background:var(--accent);color:#0d121c;border-color:var(--accent);font-weight:500}
button.no{border-color:var(--bad);color:var(--bad)}
.side{display:grid;gap:14px;align-content:start;min-width:0}
.checks{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14px}
.checks li{display:grid;grid-template-columns:20px 1fr;gap:6px}
.checks .y{color:var(--ok)}.checks .n{color:var(--bad)}
.look{font-size:14px;color:var(--text);display:grid;gap:4px;padding-left:18px;margin:0}
.verdict{display:grid;gap:8px}
.verdict textarea{width:100%;min-height:76px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:3px;padding:8px 10px;font:14px/1.45 var(--body);resize:vertical}
.verdict .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.verdict .msg{font:12px var(--mono);color:var(--muted)}
.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
.swatches div{display:grid;grid-template-columns:22px 1fr;gap:6px;align-items:center;font:12px var(--mono);color:var(--muted)}
.swatches i{width:22px;height:22px;border-radius:2px;border:1px solid #00000055}
.note{font-size:13px;color:var(--muted)}
.note:empty{display:none}
.changed{font-size:14px;color:var(--text);border-left:2px solid var(--accent);padding-left:10px}
@media (max-width:820px){.card{grid-template-columns:minmax(0,1fr)}}
</style>

<div class="wrap">
  <header>
    <span class="kick" id="kick">Facet · sprite proof · private</span>
    <h1>Facet sprite review</h1>
    <p>Every frame below is the master sprite's own pixels, moved by a script. Nothing is redrawn, so if the master is on-model, every frame is. Your job is to judge the master against the v8 art, then judge whether each motion feels right.</p>
    <div class="how"><span><b>Approve</b> what's right.</span><span><b>Needs changes</b> with a note in plain words, like "the pauldron lost its pink facet".</span><span>Claude reads your verdicts and notes from this page.</span></div>
    <span class="tally" id="tally">Loading saved verdicts…</span>
  </header>
  <div id="cards"></div>
</div>

<script>
const D = __DATA__;
const ITEMS = [
  { id:'master', title:'Master sprite', lede:`The v8 front-right view, snapped to a true ${D.masterSize[0]} × ${D.masterSize[1]} pixel grid and locked to ${D.palette.length} colours. Every other frame comes from this one.`,
    look:['Hood: one rear fold, the pale arch trim on the opening, no face','Scarf: two long tails with the linked-rhombus embroidery','Pauldron: layered cyan, violet and pink crystal on the right shoulder only','Satchel at the right front hip, the waist cord and its hanging prism','Sword: cyan base, violet middle, amber tip, the diamond guard','Back dagger: only its dark amethyst hilt shows from this angle, at the right hip'] },
  { id:'palette', title:'Locked palette', lede:'The only colours any frame may use. The drift check fails a frame with even one pixel outside this set.',
    look:['Nothing important was merged away, like the sword\'s amber tip or the crystal pinks','No two swatches look like the same colour'] },
  { id:'breathe', title:'Breathing', lede:'The upper body, scarf included, drops 1 px for half the cycle. The legs and feet never move.',
    look:['It reads as breathing, not as a glitch','No tear where the coat meets the belt'] },
  { id:'scarf', title:'Scarf in the wind', lede:'Each column of the two tails rides a travelling wave, weighted to zero at the knot so the neck never moves.',
    look:['The tails feel like cloth, not jelly','The embroidery stays readable while it moves','Nothing else on the figure moves'] },
  { id:'idle', title:'Idle (the loop the site would use)', lede:'Breathing and scarf together, two scarf cycles per breath.',
    look:['Calm enough to sit in a footer without pulling the eye','Speed: try 4 to 8 fps and say which feels right'] },
];

const el = (t, a = {}, kids = []) => { const e = document.createElement(t); for (const k in a) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else e.setAttribute(k, a[k]); } kids.forEach(c => c && e.appendChild(c)); return e; };
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const [W, H] = D.size;

function checkList(id) {
  const ul = el('ul', { class:'checks' });
  const add = (ok, text) => ul.appendChild(el('li', {}, [el('span', { class: ok ? 'y' : 'n', text: ok ? '✓' : '✗' }), el('span', { text })]));
  if (id === 'master') {
    add(true, `Grid fitted at ${D.grid.pitch_x} × ${D.grid.pitch_y} source px per pixel`);
    add(true, `${D.palette.length} colours, every pixel on palette`);
  } else if (id === 'palette') {
    add(true, `${D.palette.length} colours, picked by k-means from the master`);
  } else {
    const c = D.checks[id];
    add(c.off_palette_pixels === 0, `Off-palette pixels: ${c.off_palette_pixels}`);
    add(c.static_pixels_changed === 0, `Pixels changed outside the moving parts: ${c.static_pixels_changed}`);
    add(c.feet_changed === 0, `Feet moved: ${c.feet_changed} px`);
    if ('belt_locked_changed' in c) add(c.belt_locked_changed === 0, `Dagger hilt moved: ${c.belt_locked_changed} px`);
    const lost = Math.min(...c.tail_pixel_delta);
    add(lost > -6, `Scarf pixels hidden behind the arm at most: ${-lost}`);
  }
  return ul;
}

function playerView(id, master) {
  const s = D.sheets[id];
  const box = el('div', { class:'stagebox wall' });
  const cv = el('canvas'); box.appendChild(cv);
  const ctx = cv.getContext('2d');
  const sheet = new Image(); sheet.src = s.src;
  const off = el('canvas', { width: W, height: H }); const octx = off.getContext('2d', { willReadFrequently: true });
  let scale = 3, fps = s.fps, frame = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, onion = false, diff = false, last = 0;
  const masterData = (() => { const c = el('canvas', { width: W, height: H }); const x = c.getContext('2d'); x.drawImage(master, 0, 0); return x.getImageData(0, 0, W, H).data; })();
  function draw() {
    cv.width = W * scale; cv.height = H * scale; ctx.imageSmoothingEnabled = false;
    if (onion) { ctx.globalAlpha = .35; ctx.drawImage(master, 0, 0, W * scale, H * scale); ctx.globalAlpha = 1; }
    ctx.drawImage(sheet, frame * W, 0, W, H, 0, 0, W * scale, H * scale);
    if (diff) {
      octx.clearRect(0, 0, W, H); octx.drawImage(sheet, frame * W, 0, W, H, 0, 0, W, H);
      const d = octx.getImageData(0, 0, W, H).data; ctx.fillStyle = 'rgba(240,164,58,.75)';
      for (let i = 0; i < W * H; i++) { const k = i * 4; if (d[k] !== masterData[k] || d[k+1] !== masterData[k+1] || d[k+2] !== masterData[k+2] || d[k+3] !== masterData[k+3]) ctx.fillRect((i % W) * scale, Math.floor(i / W) * scale, scale, scale); }
    }
    fr.textContent = `frame ${frame + 1}/${s.frames}`;
  }
  const fr = el('span');
  const play = el('button', { type:'button', text: playing ? 'Pause' : 'Play' });
  play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; };
  const step = el('button', { type:'button', text:'Step' }); step.onclick = () => { playing = false; play.textContent = 'Play'; frame = (frame + 1) % s.frames; draw(); };
  const sc = el('select', { 'aria-label':'Zoom' }); [1,2,3,4,6].forEach(v => sc.appendChild(el('option', { value: v, text: v + '×' }))); sc.value = scale; sc.onchange = () => { scale = +sc.value; draw(); };
  const fp = el('select', { 'aria-label':'Frames per second' }); [3,4,5,6,8,10,12].forEach(v => fp.appendChild(el('option', { value: v, text: v + ' fps' }))); fp.value = fps; fp.onchange = () => { fps = +fp.value; };
  const bg = el('select', { 'aria-label':'Background' }); [['wall','Lantern wall'],['night','Night'],['checker','Checker']].forEach(([v, t]) => bg.appendChild(el('option', { value: v, text: t }))); bg.onchange = () => { box.className = 'stagebox' + (bg.value === 'night' ? '' : ' ' + bg.value); };
  const on = el('input', { type:'checkbox', id:'onion-' + id }); on.onchange = () => { onion = on.checked; draw(); };
  const df = el('input', { type:'checkbox', id:'diff-' + id }); df.onchange = () => { diff = df.checked; draw(); };
  const controls = el('div', { class:'controls' }, [play, step, sc, fp, bg,
    el('label', { for:'onion-' + id }, [on, el('span', { text:'Ghost master' })]),
    el('label', { for:'diff-' + id }, [df, el('span', { text:'Show moved pixels' })]), fr]);
  sheet.onload = draw;
  function tick(t) { if (playing && t - last > 1000 / fps) { last = t; frame = (frame + 1) % s.frames; draw(); } requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  return el('div', { class:'view' }, [box, controls]);
}

function masterView(master, v8) {
  const box = el('div', { class:'stagebox wall' });
  const pair = el('div', { class:'pair' });
  const Z = 3; const big = el('canvas', { width: W * Z, height: H * Z }); const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(master, 0, 0, W * Z, H * Z);
  const one = el('canvas', { width: W, height: H }); one.getContext('2d').drawImage(master, 0, 0);
  const ref = el('img', { src: D.v8, alt: 'v8 front-right reference art', style: `height:${H * 3}px;width:auto;max-width:100%` });
  pair.append(el('figure', {}, [ref, el('figcaption', { text:'v8 reference' })]), el('figure', {}, [big, el('figcaption', { text:'master at 3×' })]), el('figure', {}, [one, el('figcaption', { text:'1× actual size' })]));
  box.appendChild(pair);
  const blink = el('button', { type:'button', text:'Hold to swap with the reference' });
  const swap = on => { bx.clearRect(0, 0, W * Z, H * Z); if (on) { const r = v8.height / (H * Z - 6); bx.imageSmoothingEnabled = true; bx.drawImage(v8, 0, 0, v8.width / r, v8.height / r); bx.imageSmoothingEnabled = false; } else bx.drawImage(master, 0, 0, W * Z, H * Z); };
  ['pointerdown','keydown'].forEach(e => blink.addEventListener(e, ev => { if (ev.type === 'keydown' && ev.key !== ' ' && ev.key !== 'Enter') return; swap(true); }));
  ['pointerup','pointerleave','keyup','blur'].forEach(e => blink.addEventListener(e, () => swap(false)));
  const kids = [box, el('div', { class:'controls' }, [blink])];
  if (D.changes.length) {
    const xs = D.changes.map(c => c.x), ys = D.changes.map(c => c.y);
    const x0 = Math.max(0, Math.min(...xs) - 8), y0 = Math.max(0, Math.min(...ys) - 6), x1 = Math.min(D.masterSize[0], Math.max(...xs) + 9), y1 = Math.min(D.masterSize[1], Math.max(...ys) + 7);
    const Zc = 10, cw = (x1 - x0) * Zc, ch = (y1 - y0) * Zc;
    const crop = (im, mark) => { const c = el('canvas', { width: cw, height: ch }); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#151c2b'; x.fillRect(0, 0, cw, ch); x.drawImage(im, x0, y0, x1 - x0, y1 - y0, 0, 0, cw, ch);
      if (mark) { x.strokeStyle = 'rgba(240,164,58,.9)'; x.lineWidth = 2; D.changes.forEach(p => x.strokeRect((p.x - x0) * Zc + 1, (p.y - y0) * Zc + 1, Zc - 2, Zc - 2)); } return c; };
    const prev = new Image(); const wrap = el('div', { class:'pair' });
    prev.onload = () => { wrap.append(el('figure', {}, [crop(prev, false), el('figcaption', { text:'round 1' })]), el('figure', {}, [crop(master, false), el('figcaption', { text:'round 2' })]), el('figure', {}, [crop(master, true), el('figcaption', { text:'changed pixels' })])); };
    prev.src = D.prev;
    kids.push(el('div', { class:'stagebox' }, [wrap]));
  }
  return el('div', { class:'view' }, kids);
}

function paletteView() {
  const g = el('div', { class:'swatches' });
  D.palette.forEach(h => { const i = el('i'); i.style.background = h; g.appendChild(el('div', {}, [i, el('span', { text: h })])); });
  return el('div', { class:'view' }, [g]);
}

const verdictUI = {};
function verdictView(id) {
  const ta = el('textarea', { id:'note-' + id, placeholder:'What needs to change, in plain words', 'aria-label':'Note on ' + id });
  const yes = el('button', { type:'button', class:'pri', text:'Approve' });
  const no = el('button', { type:'button', class:'no', text:'Needs changes' });
  const msg = el('span', { class:'msg', text:'' });
  const wrap = el('div', { class:'verdict' }, [el('label', { for:'note-' + id, class:'note', text:'Note (optional when approving)' }), ta, el('div', { class:'row' }, [yes, no, msg])]);
  verdictUI[id] = { ta, yes, no, msg };
  yes.onclick = () => save(id, 'approve'); no.onclick = () => save(id, 'reject');
  return wrap;
}

let db = null; const state = {};
async function save(id, status) {
  const u = verdictUI[id]; const note = u.ta.value.trim();
  if (status === 'reject' && !note) { u.msg.textContent = 'Add a note so Claude knows what to change.'; u.ta.focus(); return; }
  if (!db) { u.msg.textContent = 'Saving isn\'t available in this view. Paste your note into the chat instead.'; return; }
  u.yes.disabled = u.no.disabled = true; u.msg.textContent = 'Saving…';
  try { await db.doc('reviews/' + id).set({ status, note, round: D.review.round, updatedAt: new Date().toISOString() }); u.msg.textContent = 'Saved.'; }
  catch (e) { u.msg.textContent = e && e.code === 'invalid_argument' ? 'You can view this page but not save verdicts.' : 'Couldn\'t save. Try again.'; }
  finally { u.yes.disabled = u.no.disabled = false; }
}
function render() {
  let a = 0, r = 0;
  ITEMS.forEach(it => {
    const raw = state[it.id]; const since = D.review.since[it.id] || 1; const s = raw && (raw.round || 1) >= since ? raw : null;
    const badge = document.getElementById('state-' + it.id);
    badge.className = 'state' + (s ? ' ' + s.status : '');
    badge.textContent = s ? (s.status === 'approve' ? `Approved (round ${s.round || 1})` : 'Needs changes') : raw ? `Changed since your round ${raw.round || 1} verdict` : 'Not reviewed';
    const prior = document.getElementById('prior-' + it.id);
    if (prior) prior.textContent = !s && raw && raw.note ? `Your round ${raw.round || 1} note: "${raw.note}"` : '';
    if (s) { if (s.status === 'approve') a++; else r++; const u = verdictUI[it.id]; if (document.activeElement !== u.ta && s.note !== undefined) u.ta.value = s.note; }
  });
  document.getElementById('tally').textContent = `${a} approved · ${r} need changes · ${ITEMS.length - a - r} not reviewed`;
}

(async () => {
  const [master, v8] = await Promise.all([img(D.master), img(D.v8)]);
  const host = document.getElementById('cards');
  host.style.display = 'grid'; host.style.gap = '20px';
  ITEMS.forEach(it => {
    const view = it.id === 'master' ? masterView(master, v8) : it.id === 'palette' ? paletteView() : playerView(it.id, master);
    const look = el('ul', { class:'look' }); it.look.forEach(t => look.appendChild(el('li', { text: t })));
    host.appendChild(el('section', { class:'card', 'aria-labelledby':'h-' + it.id }, [
      el('header', {}, [el('h2', { id:'h-' + it.id, text: it.title }), el('span', { class:'state', id:'state-' + it.id, text:'Not reviewed' }), el('p', { text: it.lede })]),
      view,
      el('div', { class:'side' }, [D.review.changed[it.id] ? el('p', { class:'changed', text: D.review.changed[it.id] }) : null, el('p', { class:'note', id:'prior-' + it.id }), el('strong', { text:'Automatic checks' }), checkList(it.id), el('strong', { text:'Look for' }), look, verdictView(it.id)])
    ]));
  });
  document.getElementById('kick').textContent = `Facet · sprite proof · round ${D.review.round} · private`;
  render();
  const tally = document.getElementById('tally');
  db = window.claude ? await window.claude.use('db') : null;
  if (!db) { tally.textContent = 'Verdicts can\'t be saved in this view. Paste your notes into the chat instead.'; return; }
  const timer = setTimeout(() => { tally.textContent = 'Saved verdicts can\'t be reached yet.'; }, 10000);
  db.collection('reviews').onSnapshot(snap => {
    if (!snap.metadata.fromCache) clearTimeout(timer);
    snap.docs.forEach(d => { state[d.id] = d.data(); }); render();
  }, () => { clearTimeout(timer); tally.textContent = 'Saved verdicts couldn\'t be loaded.'; });
})();
</script>
'''

if __name__ == '__main__':
    main()
