'use strict';
// (plan 62, step 2) node tools/motion62-run.js [who=hero,duelist] [move=id] [kit=61] [out=docs/anim-pass/motion-62.csv] [port=9372] [cap=25 (minutes; every fighter takes about 27)]
// Opens tools/motion62.html in a headless Chrome, waits for it to measure every move, and writes its table (checks 1 to 5
// of plan 62, one row a move) to the out file. Prints the count of fails by check and closes the Chrome it started.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const A = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const port = A.port || '9372', out = path.resolve(__dirname, '..', A.out || 'docs/anim-pass/motion-62.csv');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const q = ['who', 'move', 'kit', 'dump', 'leadcheck', 'react', 'kinds'].filter(k => A[k]).map(k => k + '=' + A[k]).join('&');
const PAGE = 'file:///' + path.resolve(__dirname, 'motion62.html').replace(/\\/g, '/').replace(/ /g, '%20') + (q ? '?' + q : '');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm62-'));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 1500); };
(async () => {
  let ws = null;
  for (let i = 0; i < 40 && !ws; i++) { await sleep(500); try { const P = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), p = P.find(x => x.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch (e) {} }
  if (!ws) { console.error('no chrome'); return bye(1); }
  const S = new WebSocket(ws); let id = 0; const wait = {};
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise(r => S.onopen = r);
  const call = (method, params) => new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method, params })); });
  const ev = async expr => { const d = await call('Runtime.evaluate', { expression: expr, returnByValue: true }); return d.result && d.result.result && d.result.result.value; };
  await call('Page.enable', {});
  await call('Page.navigate', { url: PAGE });
  const T0 = Date.now();
  for (;;) {
    await sleep(2000);
    const t = await ev('document.title');
    if (t === 'Motion done') break;
    if (Date.now() - T0 > (+A.cap || 25) * 60 * 1000) { console.error('timed out'); return bye(1); }
  }
  const csv = await ev('M62.csv'), sum = await ev('document.getElementById("sum").textContent'), errs = await ev('JSON.stringify(M62.errs)');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, csv);
  if (A.dump) fs.writeFileSync(out.replace(/\.csv$/, '-samples.json'), await ev('JSON.stringify(M62.samples)'));
  console.log(sum + `  (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
  if (errs && errs !== '[]') console.log('page errors: ' + errs);
  console.log('written: ' + path.relative(path.resolve(__dirname, '..'), out));
  bye(0);
})();
