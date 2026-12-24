// Does anybody jump from one place to another in a single picture? Plays enemy moves at 60 pictures a second without drawing files, and lists every
// frame in which somebody's speed changes all at once (plan 79).
//
//   node tools/jumpcheck.js [--port=9470] [--all] [--trace=kind,t0,t1] MOVE:FIGHT:WHO[:more=1;query=2] ...
//   node tools/jumpcheck.js jgUlt:jg5Act:juggler clUlt:climberUltAct:climber
//
// Only the party is listed (nobody in it should ever snap); --all lists the enemy too, whose quick dashes are often meant. --trace prints one fighter's place
// and pose, frame by frame. Up is less, as on the screen. One Chrome each: run two at a time at most, on different ports. About 8 s of clock for each 10 s of fight.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const A = process.argv.slice(2), opt = k => { const q = A.find(x => x.startsWith('--' + k)); return q ? q.split('=')[1] || true : null; }, L = A.filter(x => !x.startsWith('--')), port = opt('port') || 9470, TR = opt('trace') ? opt('trace').split(',') : null;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jc-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--mute-audio', '--allow-file-access-from-files', '--window-size=1280,720', 'about:blank']);
const bye = c => { ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) {} process.exit(c); }, 700); };
setTimeout(() => { console.log('ran out of time'); bye(2); }, 100000);
(async () => {
  let ws; for (let i = 0; i < 40 && !ws; i++) { await sleep(300); try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page').webSocketDebuggerUrl; } catch (e) {} }
  const W = new WebSocket(ws), w = {}, errs = []; let id = 0; W.onmessage = m => { const d = JSON.parse(m.data); if (w[d.id]) { w[d.id](d); delete w[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text); };
  await new Promise(r => W.onopen = r); const cmd = (method, params = {}) => new Promise(r => { const k = ++id; w[k] = r; W.send(JSON.stringify({ id: k, method, params })); });
  await cmd('Runtime.enable'); await cmd('Page.enable'); let bad = 0;
  for (const s of L) {
    const [m, f, k, x] = s.split(':'), T0 = Date.now(); errs.length = 0; let r;
    await cmd('Page.navigate', { url: 'file:///' + path.resolve(__dirname, 'film.html').replace(/\\/g, '/').replace(/ /g, '%20') + `?fight=${f}&emove=${m}&first=${k}&wait=all&from=0.02&to=${opt('to') || 24}&every=0.0166667&jumps=1&hud=0${x ? '&' + x.replace(/;/g, '&') : ''}` });
    while (!r && Date.now() - T0 < 60000) { await sleep(250); const q = await cmd('Runtime.evaluate', { expression: "(document.getElementById('jumps')||{}).textContent||''", returnByValue: true }); r = q.result && q.result.result.value; }
    if (!r) { console.log(m, 'NOTHING CAME BACK', errs[0] || ''); bad++; continue; }
    const J = JSON.parse(r), U = Object.entries(J).filter(e => e[0] !== '_lands').map(e => e[1]), on = U.find(u => u.kind === k) || U[U.length - 1], i0 = on.s.findIndex(q => q[4].startsWith(m)), i1 = on.s.length - 1 - on.s.slice().reverse().findIndex(q => q[4].startsWith(m));
    console.log('==', m, 'from', on.s[i0] ? on.s[i0][0] : '?', 'to', on.s[i1] ? on.s[i1][0] : '?', errs.length ? 'ERRORS ' + errs.slice(0, 2).join(' | ').slice(0, 300) : '');
    for (const u of U) { if (u.side !== 'hero' && !opt('all')) continue; const O = []; for (let i = Math.max(2, i0); i <= Math.min(i1 + 20, u.s.length - 1); i++) { const [z, a, b] = [u.s[i - 2], u.s[i - 1], u.s[i]], v0 = [a[1] - z[1], a[6] - z[6]], v1 = [b[1] - a[1], b[6] - a[6]], d = Math.hypot(...v1), j = Math.hypot(v1[0] - v0[0], v1[1] - v0[1]); if (d > 9 && j > 8) O.push(`   t=${b[0].toFixed(2)}  ${Math.round(d)} px  (${a[1]}, ${a[6]}) -> (${b[1]}, ${b[6]}) ${b[4]}`); }
      bad += u.side === 'hero' ? O.length : 0; console.log(' ', u.kind, O.length ? O.length + ' sudden' : 'smooth'); O.slice(0, 20).forEach(q => console.log(q)); }
    if (TR) { const u = U.find(q => q.kind === TR[0]); for (const q of u.s) if (q[0] >= +TR[1] && q[0] <= +TR[2]) console.log(`   ${q[0].toFixed(3)}  ${q[1]}, ${q[6]}  roll ${q[3].roll || 0}  ${q[4]}`); }
  }
  console.log(bad ? bad + ' in the party to look at' : 'nobody in the party jumps'); bye(0);
})();
