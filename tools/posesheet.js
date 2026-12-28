// POSE SHEETS (2026-12-26): every pose of a fighter, drawn and named, to choose from when a move is being staged.
//   node tools/posesheet.js <kind> OUT.jpg [scale=3 cols=12 w=92 h=84 only=regex names=a,b,c roll=0 page=0 rows=9]
// kind: hero, mage, duelist, archer, healer, or an enemy's. It prints the names left over for the next page.
const tidy = require('./tidy');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [kind, out, ...rest] = process.argv.slice(2), O = Object.fromEntries(rest.map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', port = 9400 + Math.floor(Math.random() * 500), sleep = ms => new Promise(r => setTimeout(r, ms));
const party = ['mage', 'duelist', 'archer', 'healer'], w1 = party.includes(kind) ? kind : 'mage', foe = !party.includes(kind) && kind !== 'hero';
const page = 'file:///' + path.resolve(__dirname, 'film.html').replace(/\\/g, '/').replace(/ /g, '%20') + `?fight=three&hud=0&at=0.001&with=${w1},${w1 === 'duelist' ? 'mage' : 'duelist'}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pose-'));
const chr = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const bye = c => { try { chr.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 400); };
(async () => {
  let ver = null; for (let i = 0; i < 80 && !ver; i++) { await sleep(120); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} }
  if (!ver) { console.error('Chrome did not start'); return bye(1); }
  const S = new WebSocket(ver.webSocketDebuggerUrl); let n = 0; const W = {}; let loaded; const L = new Promise(r => loaded = r);
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && W[d.id]) { W[d.id](d); delete W[d.id]; } if (d.method === 'Page.loadEventFired') loaded(); }; await new Promise(r => S.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++n; W[k] = r; S.send(JSON.stringify({ id: k, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId); await send('Page.navigate', { url: page }, sessionId); await L; await sleep(400);
  const r = await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(() => {
    const kind = ${JSON.stringify(kind)}, F = View.F; let v = View.vis.find(v => v.u.kind === kind); const A = v ? v.art : ART[KITS[kind].art || kind]; const P = A.poses, all = Object.keys(P).filter(k => typeof P[k] === 'object' && !k.startsWith('_')), only = ${JSON.stringify(O.only || '')}, names = ${JSON.stringify(O.names || '')};
    let L = names ? names.split(',') : only ? all.filter(k => new RegExp(only).test(k)) : all; const cols = ${+(O.cols || 14)}, rows = ${+(O.rows || 9)}, pg = ${+(O.page || 0)}, w = ${+(O.w || 92)}, h = ${+(O.h || 84)}, s = ${+(O.scale || 1.5)}; const tot = L.length; L = L.slice(pg * cols * rows, (pg + 1) * cols * rows);
    const c = document.createElement('canvas'); c.width = Math.round(cols * w * s); c.height = Math.round(Math.ceil(L.length / cols) * h * s); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#4a4e68'; g.fillRect(0, 0, c.width, c.height); g.font = '11px monospace';
    L.forEach((k, i) => { const x = (i % cols) * w * s, y = Math.floor(i / cols) * h * s, st = {}; g.fillStyle = (i + Math.floor(i / cols)) % 2 ? '#545874' : '#4a4e68'; g.fillRect(x, y, w * s, h * s); try { const p = Object.assign({}, P[k]); if ('beat' in p) p.beat = 0; A.draw(p, st, { tint: null, live: null }); const sc = (st.sc || 1) * s; g.drawImage(st.c, 0, 0, st.w, st.h, Math.round(x + w * s * 0.45 + st.ox * s), Math.round(y + (h - 12) * s + st.oy * s), st.w * sc, st.h * sc); } catch (e) { g.fillStyle = '#f66'; g.fillText('x', x + 4, y + 30); } g.fillStyle = '#fff'; g.fillText(k, x + 3, y + 11); });
    return { tot, url: c.toDataURL('image/jpeg', 0.92), err: '' }; })()` }, sessionId);
  if (!r.result.result || !r.result.result.value) { console.error(JSON.stringify(r.result).slice(0, 600)); return bye(1); }
  fs.writeFileSync(out, Buffer.from(r.result.result.value.url.split(',')[1], 'base64')); console.log(kind + ': ' + r.result.result.value.tot + ' poses -> ' + out); S.close(); bye(0);
})();
