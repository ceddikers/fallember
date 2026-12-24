// Plays the whole game with the human-like bot in headless Chrome, writing progress as it goes.
// node tools/humanrun-drive.js <who: casual|average|skilled> <out.json> [runs=40] [seed=1] [port=9333]
// Every 30 s the page's window.HR (tools/humanrun.js) is written to out.json; when it is done, Chrome is closed.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [who = 'average', out = 'humanrun.json', runs = '40', seed = '1', port = '9333'] = process.argv.slice(2);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const page = 'file:///' + path.resolve(__dirname, 'humanrun.html').replace(/\\/g, '/').replace(/ /g, '%20') + `?who=${who}&runs=${runs}&seed=${seed}` + (process.env.HR_EXTRA || '');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-'));
const gone = () => { for (let i = 0; i < 20; i++) { try { fs.rmSync(dir, { recursive: true, force: true }); return; } catch (e) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } } };          // (2026-12-13: its Chrome profile goes with it)
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', page], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws = null;
  for (let i = 0; i < 60 && !ws; i++) {
    await sleep(1000);
    try { const L = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), p = L.find(x => x.type === 'page' && x.url.includes('humanrun')); if (p) ws = p.webSocketDebuggerUrl; } catch (e) {}
  }
  if (!ws) { console.error('no page'); ch.kill(); gone(); process.exit(1); }
  const S = new WebSocket(ws); let id = 0; const wait = {};
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise(r => S.onopen = r);
  const ev = expr => new Promise(r => { const k = ++id; wait[k] = d => r(d.result && d.result.result && d.result.result.value); S.send(JSON.stringify({ id: k, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } })); });
  const t0 = Date.now();
  for (;;) {
    await sleep(+(process.env.HR_EVERY || 30000));
    const txt = await ev('window.HR ? JSON.stringify(window.HR) : ""');
    if (txt) {
      fs.writeFileSync(out, txt);
      const H = JSON.parse(txt), last = H.runs[H.runs.length - 1];
      console.log(Math.round((Date.now() - t0) / 60000) + ' min: ' + H.runs.length + ' runs' + (last ? ', last: act ' + last.act + ' ' + last.result : '') + (H.done ? ' DONE ' + H.end : ''));
      if (H.done) break;
    }
  }
  S.close(); ch.kill(); gone(); process.exit(0);
})();
