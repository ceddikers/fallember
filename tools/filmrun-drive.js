// node tools/filmrun-drive.js OUTDIR [secs=100] [port=9341] : films tools/filmrun.html into OUTDIR/f00000.jpg ...
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [out, secs = '100', port = '9341'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// FR_PAGE: another page to film the same way, e.g. "proto/index.html?stream=1&easy=0.06"
const PG = process.env.FR_PAGE || 'filmrun.html', page = 'file:///' + path.resolve(__dirname, PG.split('?')[0]).replace(/\\/g, '/').replace(/ /g, '%20') + '?' + (PG.split('?')[1] ? PG.split('?')[1] + '&' : '') + `secs=${secs}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-'));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', '--force-device-scale-factor=1',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', page], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 1500); };
(async () => {
  let ws = null;
  for (let i = 0; i < 60 && !ws; i++) { await sleep(1000); try { const L = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), p = L.find(x => x.type === 'page' && x.url.startsWith('file:')); if (p) ws = p.webSocketDebuggerUrl; } catch (e) {} }
  if (!ws) { console.error('no page'); return bye(1); }
  const S = new WebSocket(ws); let id = 0; const wait = {};
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise(r => S.onopen = r);
  const ev = expr => new Promise(r => { const k = ++id; wait[k] = d => r(d.result && d.result.result && d.result.result.value); S.send(JSON.stringify({ id: k, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } })); });
  await new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method: 'Emulation.setDeviceMetricsOverride', params: { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false } })); });
  for (let i = 0; i < 30; i++) { if (await ev('!!(window.FR && FR.go)')) break; await sleep(500); }
  console.log('size', await ev('FR.go()'));
  let n = 0, t0 = Date.now();
  for (;;) {
    await sleep(400);
    const fr = await ev('window.FR ? JSON.stringify(FR.take()) : "[]"');
    for (const u of JSON.parse(fr || '[]')) fs.writeFileSync(path.join(out, 'f' + String(n++).padStart(5, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64'));
    const st = JSON.parse(await ev('window.FR ? JSON.stringify({ done: FR.done, left: FR.frames.length, errs: FR.errs }) : "{}"') || '{}');
    if (n && n % 300 < 20) process.stdout.write(n + ' ');
    if (st.done && !st.left) { fs.writeFileSync(path.join(out, 'log.json'), await ev('JSON.stringify({ log: FR.log, errs: FR.errs })')); console.log('\ndone', n, 'frames in', Math.round((Date.now() - t0) / 1000), 's'); return bye(0); }
    if (Date.now() - t0 > 20 * 60000) { console.error('too slow'); return bye(1); }
  }
})();
