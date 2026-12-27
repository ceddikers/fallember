'use strict';
// The Arena's test bench (docs/plan/86-arena.md). Opens the whole game in a hidden browser and runs a script in it, with the clock in the script's own hands.
//
//   node tools/arena-lab.js SCRIPT.js [--pre=OTHER.js] [--out=DIR] [--boot] [--timeout=240] [--arg=anything] [--add=js/new.js,js/other.js]
//
// SCRIPT.js is the inside of an async function in the page. What it returns is printed. It has LAB:
//   LAB.log(...)                 a line on the console
//   LAB.save(name, dataUrl)      a picture (or anything as a data: address) written to DIR/name
//   LAB.shot(name, o)            the game's picture as it is now. o: crop [x, y, w, h] in 1280 by 720, scale
//   LAB.sheet(name, L, o)        many pictures on one sheet. L: [{ c: canvas, text }]. LAB.grab(o) takes one
//   LAB.fight(def, o)            starts a fight on the real stage. o: seed, skill, auto, field, party: ['mage', 'duelist'], bench
//   LAB.run(t, o)                lets it go on until the fight's clock says t (or it's over). o: each(F), every: draw a picture that often into LAB.film
//   LAB.arg                      what --arg= was
// --boot: the game starts by itself, as for a player (the title). Without it nothing runs until the script says so. The save is never written, unless the script turns Store.canWrite on.
// --pre: a script put in front of it (a save everybody needs). --add: files that aren't in index.html yet, loaded after everything else. Errors in the page are always printed.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const ROOT = path.resolve(__dirname, '..'), CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const A = process.argv.slice(2), opt = k => { const q = A.find(a => a.startsWith('--' + k + '=')); return q ? q.slice(k.length + 3) : null; }, has = k => A.includes('--' + k), script = A.find(a => !a.startsWith('--'));
const out = path.resolve(opt('out') || path.join(tidy.keep, 'arena-lab')), limit = (+opt('timeout') || 240) * 1000;

function page() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), list = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1].split('?')[0]);
  for (const a of (opt('add') || '').split(',').filter(Boolean)) if (!list.includes(a)) list.push(a);
  const old = p => { const d = opt('old'), f = d && path.join(d, path.basename(p)); return f && fs.existsSync(f) ? f : null; };          // (--old=DIR: a file that's also in there is taken from there, to film how something looked before)
  const seen = new Set(), tags = list.filter(p => (seen.has(p) ? false : seen.add(p))).map(p => `<script src="${url.pathToFileURL(old(p) || path.join(ROOT, p)).href}"></script>`).join('\n');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${url.pathToFileURL(ROOT + path.sep).href}"><style>html,body{margin:0;background:#05040a;overflow:hidden}canvas{display:block;width:1280px;height:720px}</style>
<script>window.LABERR = []; addEventListener('error', e => LABERR.push((e.message || 'a file did not load') + ' ' + ((e.filename || (e.target && e.target.src) || '') + ':' + (e.lineno || '')).replace(/^.*\\/js\\//, 'js/')), true); addEventListener('unhandledrejection', e => LABERR.push('promise: ' + (e.reason && e.reason.stack || e.reason)));
{ const ce = console.error; console.error = (...a) => { LABERR.push(a.map(x => (x && x.stack ? x.stack.split('\\n').slice(0, 4).join(' | ') : String(x))).join(' ').slice(0, 500)); ce.apply(console, a); }; }</script></head><body><canvas id="game" width="1280" height="720" tabindex="0"></canvas>
${tags}
<script>${has('boot') ? '' : "window.removeEventListener('load', boot);"}</script></body></html>`;
}

// in the page
function lab() {
  const L = window.LAB = { arg: '', film: [], log: (...a) => labOut(JSON.stringify({ log: a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') })), save: (name, d) => labOut(JSON.stringify({ name, d })) };
  L.ready = () => { Store.canWrite = false; if (!App.ctx) { App.canvas = document.getElementById('game'); App.ctx = App.canvas.getContext('2d'); } view.s = 1; view.ox = 0; view.oy = 0; };
  L.grab = (o = {}) => { const [x, y, w, h] = o.crop || [0, 0, 1280, 720], s = o.scale || 1, c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.imageSmoothingEnabled = !!o.smooth; g.drawImage(App.canvas, x, y, w, h, 0, 0, c.width, c.height); return c; };
  L.shot = (name, o = {}) => L.save(name, L.grab(o).toDataURL(/\.jpe?g$/.test(name) ? 'image/jpeg' : 'image/png', 0.9));
  L.sheet = (name, S, o = {}) => { if (!S.length) return; const cols = o.cols || 5, W = S[0].c.width, H = S[0].c.height + 16, c = document.createElement('canvas'); c.width = cols * W; c.height = Math.ceil(S.length / cols) * H; const g = c.getContext('2d'); g.fillStyle = '#05040a'; g.fillRect(0, 0, c.width, c.height); g.font = '12px system-ui'; S.forEach((q, i) => { const x = (i % cols) * W, y = Math.floor(i / cols) * H; g.drawImage(q.c, x, y); g.fillStyle = '#dfe4f6'; g.fillText(q.text || '', x + 4, y + H - 4); }); L.save(name, c.toDataURL(/\.jpe?g$/.test(name) ? 'image/jpeg' : 'image/png', 0.88)); };
  L.fight = (def, o = {}) => {
    L.ready(); const P = o.party || (def.heroes && def.heroes.length > 1 ? [] : ['mage', 'duelist']), d = P.length || o.bench ? withParty(def, P.map(k => (typeof k === 'string' ? { kind: k } : k)), (o.bench || []).map(k => (typeof k === 'string' ? { kind: k } : k))) : def;
    const F = App.F = makeFight(d, { seed: o.seed || 1, windows: o.windows || 'normal', mods: o.mods || {} }); App.screen = 'fight'; App.noHud = !o.hud; App.runKind = o.runKind || null; if (o.setup) o.setup(F);
    const f = o.field || d.field || fieldFor(d, null); if (!Stage.cache[f] && Stage.warmOne && !o.nowarm) try { Stage.warmOne(f); } catch (e) { /* painted as it's used */ } Stage.use(f); View.reset(F); Fx.clear(); if (o.arrive) { const l0 = App.live; App.live = true; introStart(F, null); App.live = l0; }
    L.B = botMake(F, { seed: o.seed || 1, skill: o.skill == null ? 0.9 : o.skill, auto: o.auto !== false, only: o.only }); L.film = []; L.ev = []; return F;
  };
  // o.each(F) after every step, o.on(e) every event, o.every: a picture that often (o.crop, o.scale, o.text(F)), o.real: pictures in real time, with the slow motion in it
  L.run = (T, o = {}) => {
    const F = App.F; let next = o.from == null ? F.t : o.from; const dt = o.every || 0, warm = typeof LEADIN !== 'undefined';
    while (F.t < T && !(F.over && o.stop !== false)) { if (o.bot !== false) botStep(L.B); F.step(); if (o.on) for (const e of F.events.slice()) o.on(e, F); if (o.blind) F.events.length = 0; else View.update(F.t);          /* (View.update takes the events itself: it knows who each blow struck) */ if (o.each) o.each(F); if (dt && F.t >= next) { render(F.t); L.film.push({ c: L.grab(o), text: o.text ? o.text(F) : F.t.toFixed(2) + ' ' + (F.act ? F.act.id + ' ' + F.act.bi : F.phase) }); next += dt; } }
    return F;
  };
}

(async () => {
  if (!script) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 22).join('\n')); process.exit(1); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-')), html = path.join(dir, 'lab.html'); fs.writeFileSync(html, page()); fs.mkdirSync(out, { recursive: true });
  const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=0', '--user-data-dir=' + path.join(dir, 'p'), '--allow-file-access-from-files', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,720', '--force-device-scale-factor=1',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...(has('gpu') ? [] : ['--disable-accelerated-2d-canvas']) /* (with several of these open the graphics card drops their canvases, and the pictures come out black) */, '--js-flags=--max-old-space-size=6000', url.pathToFileURL(html).href], { stdio: 'ignore' });
  const sleep = ms => new Promise(r => setTimeout(r, ms)); let code = 0; const bye = async c => { try { ch.kill(); } catch (e) { /* gone */ } await sleep(400); process.exit(c); };
  const late = setTimeout(() => { console.error('too slow: stopped after ' + limit / 1000 + ' s'); bye(1); }, limit);
  let port = 0, ws = null; for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = +fs.readFileSync(path.join(dir, 'p', 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) { /* not yet */ } }
  for (let i = 0; i < 100 && !ws; i++) { try { const T = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), p = T.find(x => x.type === 'page' && x.url.startsWith('file:')); if (p) ws = p.webSocketDebuggerUrl; } catch (e) { /* not yet */ } if (!ws) await sleep(100); }
  if (!ws) { console.error('the browser did not open'); return bye(1); }
  const S = new WebSocket(ws), wait = {}; let id = 0; await new Promise(r => (S.onopen = r));
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } else if (d.method === 'Runtime.bindingCalled' && d.params.name === 'labOut') { const q = JSON.parse(d.params.payload); if (q.log != null) console.log(q.log); else if (q.d) { const f = path.join(out, q.name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, /^data:/.test(q.d) ? Buffer.from(q.d.split(',')[1], 'base64') : q.d); console.log('wrote ' + f); } } };
  const send = (method, params = {}) => new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method, params })); }), ev = async (expression, awaitPromise = true) => { const d = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }), q = d.result || {}; if (q.exceptionDetails) { const e = q.exceptionDetails; code = 1; console.error('ERROR ' + ((e.exception && (e.exception.description || e.exception.value)) || e.text)); return undefined; } return q.result && q.result.value; };
  await send('Runtime.enable'); await send('Runtime.addBinding', { name: 'labOut' }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 600; i++) { if (await ev('typeof LABERR !== "undefined" && document.readyState === "complete"')) break; await sleep(100); }
  await ev('(' + lab.toString() + ')()'); await ev('LAB.arg = ' + JSON.stringify(opt('arg') || '')); if (!has('boot')) await ev('LAB.ready()');
  const r = await ev('(async () => {\n' + (opt('pre') ? fs.readFileSync(opt('pre'), 'utf8') + '\n' : '') + fs.readFileSync(script, 'utf8') + '\n})()'); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
  const E = await ev('JSON.stringify(LABERR.splice(0))'); for (const e of new Set(JSON.parse(E || '[]'))) { console.log('PAGE ERROR ' + e); code = 1; }
  clearTimeout(late); await bye(code);
})();
