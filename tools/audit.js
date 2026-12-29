// The audit harness (2026-12-23): loads the real game (index.html, every script and wrapper in its real order) in headless
// Chrome tabs with its own clock off, runs a job in each, and merges what they return. For questions the Node tools can't ask,
// because half of the game's rules are wrapped round the engine by files they don't load.
//   node tools/audit.js <job.js> [out.json] [shards=6] [args as JSON]
// A job file is one async function: (S, N, A) => array (S: this tab's number, N: how many tabs, A: the args). It runs in the page,
// so it sees the game's globals, and AU (tools/audit/lib.js): a pretend run and fights played by the bot. The arrays come back joined, in tab order.  SHOW=0: don't print them.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [job, out = '', shards = '6', args = '{}'] = process.argv.slice(2);
if (!job) { console.log('node tools/audit.js <job.js> [out.json] [shards=6] [args]'); process.exit(1); }
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', port = 9400 + Math.floor(Math.random() * 400);
const page = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/').replace(/ /g, '%20') + (process.env.Q || '');          // (Q='?tess=old': the page with that on the end)
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 800); };
const PRE = `window.requestAnimationFrame = () => 0; Object.defineProperty(document, 'hidden', { get: () => false }); window.__errs = []; addEventListener('error', e => __errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));`;
(async () => {
  let ver = null;
  for (let i = 0; i < 80 && !ver; i++) { await sleep(150); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} }
  if (!ver) { console.error('Chrome did not start'); return bye(1); }
  const S = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const wait = {}, on = {};
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } else if (d.sessionId && on[d.sessionId]) on[d.sessionId](d); };
  await new Promise(r => S.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method, params, sessionId })); });
  const src = fs.readFileSync(job, 'utf8'), LIB = fs.readFileSync(path.join(__dirname, 'audit', 'lib.js'), 'utf8'), n = +shards, t0 = Date.now(); let bad = 0;
  const one = async s => {
    const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId);
    await send('Page.addScriptToEvaluateOnNewDocument', { source: PRE }, sessionId);
    const loaded = new Promise(r => on[sessionId] = d => { if (d.method === 'Page.loadEventFired') r(); });
    await send('Page.navigate', { url: page }, sessionId); await loaded;
    // PROF=<folder>: the browser's own profiler over the whole job, one file a tab (tools/audit/longframes.js reads them)
    if (process.env.PROF) { await send('Profiler.enable', {}, sessionId); await send('Profiler.setSamplingInterval', { interval: 1000 }, sessionId); await send('Profiler.start', {}, sessionId); }
    const r = await send('Runtime.evaluate', { expression: `(async () => { Store.canWrite = false; try { Settings.music = Settings.sound = false; } catch (e) {} (0, eval)(${JSON.stringify(LIB)}); const J = ${src.replace(/^\s*(\/\/[^\n]*\n\s*)*/, '').replace(/;\s*$/, '')}; const R = await J(${s}, ${n}, ${args}); return JSON.stringify({ R, errs: __errs }); })()`, awaitPromise: true, returnByValue: true }, sessionId);
    if (process.env.PROF) { const q = await send('Profiler.stop', {}, sessionId); fs.mkdirSync(process.env.PROF, { recursive: true }); fs.writeFileSync(path.join(process.env.PROF, 'tab' + s + '.json'), JSON.stringify(q.result.profile)); }
    const x = r.result && r.result.exceptionDetails; if (x || !r.result) { bad++; console.error('tab ' + s + ': ' + (x ? (x.exception && x.exception.description || x.text) : JSON.stringify(r).slice(0, 400))); return []; }
    const v = JSON.parse(r.result.result.value); if (v.errs.length) { bad++; console.error('tab ' + s + ' page errors: ' + [...new Set(v.errs)].join(' | ')); }
    return v.R || [];
  };
  const all = [].concat(...await Promise.all(Array.from({ length: n }, (_, s) => one(s))));
  // pictures (AU.shot): written to SHOTS (a folder), their rows left out of what is printed
  for (let i = all.length - 1; i >= 0; i--) if (all[i] && all[i].shot) { const d = process.env.SHOTS || tidy.keep; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, all[i].shot + '.jpg'), Buffer.from(all[i].png.split(',')[1], 'base64')); all.splice(i, 1); }
  if (out) fs.writeFileSync(out, JSON.stringify(all, null, 1));
  if (process.env.SHOW !== '0') for (const r of all) console.log(typeof r === 'string' ? r : JSON.stringify(r));
  console.error(all.length + ' rows, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s'); S.close(); bye(bad ? 1 : 0);
})();
