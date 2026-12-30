'use strict';
// Is the joined page (tools/pack.js --joined) the same game? (2026-12-31)   node tools/pack-check.js FOLDER PACKED_FOLDER [page=index.html]
// Opens the folder's page twice and the packed one once, and compares every global name down to the source of each function. What already differs between two openings of the
// same page (clocks) is left out. Exit code 1 if anything else differs, is missing, or throws while loading. About half a minute. GitHub runs it before it puts the joined
// page online (.github/workflows/pages.yml).
const tidy = require('./tidy'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [FA, FB, PAGE = 'index.html'] = process.argv.slice(2), [A, B] = [FA, FB].filter(Boolean).map(d => 'file:///' + path.resolve(d, PAGE).replace(/\\/g, '/').replace(/ /g, '%20')); if (!B) { console.error('node tools/pack-check.js FOLDER PACKED_FOLDER'); process.exit(1); }
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', port = 9400 + Math.floor(Math.random() * 400), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packcheck-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', ...(process.env.CI ? ['--no-sandbox'] : []), '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
let shut = null; const bye = c => { ch.once('exit', () => process.exit(c)); if (shut) shut(); setTimeout(() => { try { ch.kill(); } catch (e) {} setTimeout(() => process.exit(c), 1500); }, 3000); }; setTimeout(() => { console.error('gave up after 110 s'); bye(2); }, 110000);
const PRE = `window.requestAnimationFrame = () => 0; window.__errs = []; addEventListener('error', e => __errs.push(e.message || 'did not load: ' + (e.target.src || '')), true);`;
const WALK = names => `(() => {
  const base = location.href.slice(0, location.href.length - %LEN%), H = s => { s = s.split(base).join('').split(String.fromCharCode(13)).join(''); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h; }, src = f => Function.prototype.toString.call(f), seen = new Map(), out = {};
  const walk = (v, d) => { const t = typeof v; if (v === null || t !== 'object' && t !== 'function') return H(t + String(v)); if (seen.has(v)) return seen.get(v);
    if (v === window || v instanceof Node || v instanceof CanvasRenderingContext2D || v instanceof AudioContext) return 7; seen.set(v, 3); let h = H(t === 'function' ? src(v) : Object.prototype.toString.call(v));
    if (ArrayBuffer.isView(v)) return h + v.length; if (v instanceof Map || v instanceof Set) h = (h * 33 ^ v.size) >>> 0;
    if (d < 9) for (const k of Object.getOwnPropertyNames(v)) { if (k === 'arguments' || k === 'caller' || k === 'prototype' && t === 'function' && !/^class/.test(src(v))) continue; const p = Object.getOwnPropertyDescriptor(v, k); h = (h * 33 ^ H(k) ^ (p.get ? H(String(p.get)) : walk(p.value, d + 1))) >>> 0; } seen.set(v, h); return h; };
  const W = Object.getOwnPropertyNames(window).filter(k => { const p = Object.getOwnPropertyDescriptor(window, k); return !p.get && p.value !== undefined && !/^(globalThis|window|self|document|top|parent|frames|location|chrome|performance|PACKED|__)/.test(k); });
  for (const n of [...new Set(${JSON.stringify(names)}.concat(W))].sort()) { let v; try { v = (0, eval)(n); } catch (e) { out[n] = 'throws'; continue; } out[n] = walk(v, 0); if (v && typeof v === 'object' && !(v instanceof Node) && !ArrayBuffer.isView(v)) for (const k of Object.getOwnPropertyNames(v).slice(0, 4000)) { const p = Object.getOwnPropertyDescriptor(v, k); if (!p.get) out[n + '.' + k] = walk(p.value, 1); } }
  return JSON.stringify([out, __errs]); })()`;
(async () => {
  let ver = null; for (let i = 0; i < 100 && !ver; i++) { await sleep(150); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} } if (!ver) { console.error('Chrome did not start'); return bye(2); }
  const W = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const wait = {}, on = {}; W.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } else if (d.method === 'Page.loadEventFired' && on[d.sessionId]) on[d.sessionId](); }; await new Promise(r => W.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++id; wait[k] = r; W.send(JSON.stringify({ id: k, method, params, sessionId })); });
  shut = () => send('Browser.close');
  const open = async url => {
    const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true }), S = (m, p) => send(m, p, sessionId);
    await S('Page.enable'); await S('Runtime.enable'); await S('Page.addScriptToEvaluateOnNewDocument', { source: PRE }); const done = new Promise(r => on[sessionId] = r); await S('Page.navigate', { url }); await done; await sleep(400);
    const names = (await S('Runtime.globalLexicalScopeNames', {})).result.names, r = await S('Runtime.evaluate', { expression: WALK(names).replace('%LEN%', PAGE.length), returnByValue: true }); await send('Target.closeTarget', { targetId }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception.description); return JSON.parse(r.result.result.value);
  };
  const [[a, ea], [k, ek]] = await Promise.all([open(A), open(B)]), [b] = await open(A);
  const all = [...new Set(Object.keys(a).concat(Object.keys(k)))], bad = all.filter(x => a[x] !== k[x] && a[x] === b[x]), clocks = all.filter(x => a[x] !== b[x]).length, late = ek.filter(e => !ea.includes(e));
  console.log(`${Object.keys(a).length} names and members compared, ${clocks} differ by themselves (clocks), ${bad.length} differ in the packed page` + (bad.length ? ': ' + bad.slice(0, 30).join(' ') : '') + (late.length ? '\nerrors only in the packed page: ' + late.slice(0, 8).join(' | ') : '')); bye(bad.length || late.length || Object.keys(a).length < 1000 ? 1 : 0);
})().catch(e => { console.error(String(e)); bye(2); });
