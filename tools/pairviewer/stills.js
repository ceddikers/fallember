// Takes the small pictures in the list of Pair-Moves.html again (after a move has changed): each is that move at its own best moment.
//   node tools/pairviewer/stills.js              all of them
//   node tools/pairviewer/stills.js sunfall:26.6    one of them, at another moment (seconds into its scene)
const tidy = require('../tidy'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
// [seconds into its scene, where across the picture its middle is, how much of the picture is used (0.77: what is between the two bars)]
const AT = { firestorm: [16.7, 0.52], crossfire: [14.2, 0.5], sunfall: [16, 0.5], dawnbreak: [22.3, 0.45], rimeSpiral: [23, 0.5], thunderline: [21, 0.52], tideHymn: [24, 0.45], arrowstep: [28.3, 0.52], greatBell: [29.6, 0.68], nightHunt: [20, 0.52], allOfUs: [40, 0.5, 1] };
const L = process.argv.length > 2 ? process.argv.slice(2).map(s => s.split(':')).map(([id, t]) => [id, t ? +t : AT[id][0]]) : Object.keys(AT).map(id => [id, AT[id][0]]);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', port = 9400 + Math.floor(Math.random() * 500), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stills-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const page = 'file:///' + path.resolve(__dirname, '../../index.html').replace(/\\/g, '/').replace(/ /g, '%20') + '#pair-moves';
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1600,900', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 600); };
process.on('unhandledRejection', e => { console.error(e.message); bye(1); });
(async () => {
  let ver = null; for (let i = 0; i < 80 && !ver; i++) { await sleep(150); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} } if (!ver) { console.error('Chrome did not start'); return bye(1); }
  const S = new WebSocket(ver.webSocketDebuggerUrl); let n = 0; const Q = {}; S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && Q[d.id]) { Q[d.id](d); delete Q[d.id]; } }; await new Promise(r => S.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++n; Q[k] = r; S.send(JSON.stringify({ id: k, method, params, sessionId })); }), { result: { targetId } } = await send('Target.createTarget', { url: page }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const ev = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception || {}).description || r.result.exceptionDetails.text); return r.result.result.value; };
  for (let i = 0; i < 400 && !(await ev('!!window.PairViewer').catch(() => false)); i++) await sleep(150);
  for (const [id, t] of L) {
    const k = AT[id][2] || 0.77, x = Math.min(1 - k, Math.max(0, AT[id][1] - k / 2));
    const u = await ev(`(async () => { PairViewer.open('${id}'); if (!await PairViewer.seek(${t})) return ''; const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const w = App.canvas.width, h = App.canvas.height; g.drawImage(App.canvas, w * ${x}, h * ${(1 - k) / 2}, w * ${k}, h * ${k}, 0, 0, 320, 180); return c.toDataURL('image/jpeg', 0.86); })()`);
    if (!u) { console.log(id + ': no picture'); continue; } fs.writeFileSync(path.join(__dirname, id + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(id + ' at ' + t);
  }
  S.close(); bye(0);
})();
