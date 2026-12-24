// node tools/cuecheck.js [port=9371] : plan 40's timing check. The new interface changes how the press cues look, never
// when they are: this films each pressable move frame by frame (60 a second) in tools/film.html with &cuelog=1 and checks
// every cue drawn against the judge's own numbers (b.L, the landing; pressWin, the windows):
//   blades  the two closing slabs are 0 px from the key exactly from the landing on, and never 0 before it; they only close
//   ring    the plain blow's corners close to their smallest at the landing and are gone 0.6 s before it and after it
//   flash   a cue flashes cream exactly while the clock is inside the clean window round the landing
// Prints one line a move and the total; exits 1 on any fault.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [port = '9371'] = process.argv.slice(2);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FILM = 'file:///' + path.resolve(__dirname, 'film.html').replace(/\\/g, '/').replace(/ /g, '%20');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cue-'));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 1500); };
const STEP = 1 / 60;

function check(L) {
  const bad = [];
  let n = 0;
  for (const e of L) {
    if (e.L == null || e.graded) continue;
    n++;
    const d = e.d, inWin = e.judge === 'clean';          // (the judge's own answer for a press at this instant)
    if (e.flash !== inWin) bad.push(`flash ${e.flash ? 'on' : 'off'} at ${d.toFixed(3)} s from the landing (clean window ${e.win.toFixed(3)})`);
    if (e.kind === 'blades') {
      if (d <= 1e-6 && e.off !== 0) bad.push(`blades ${e.off} px apart ${(-d).toFixed(3)} s after the landing`);
      if (d > STEP * 0.75 && e.off === 0) bad.push(`blades already met ${d.toFixed(3)} s before the landing`);
    }
    if (e.kind === 'ring') {
      if (e.r != null && (d <= 0 || d >= 0.6 + 1e-9)) bad.push(`ring shown ${d.toFixed(3)} s from the landing`);
      if (e.r == null && d > 1e-6 && d < 0.6 - 1e-6) bad.push(`ring missing ${d.toFixed(3)} s before the landing`);
    }
  }
  // blades only close: for each landing, the gap never grows as the clock runs
  const by = {};
  for (const e of L) if (e.kind === 'blades' && e.L != null && !e.graded) (by[e.mv + '@' + e.L] = by[e.mv + '@' + e.L] || []).push(e);
  for (const k in by) { const s = by[k].sort((p, q) => p.t - q.t); for (let i = 1; i < s.length; i++) if (s[i].off > s[i - 1].off) { bad.push(`blades opened again at ${k} (${s[i - 1].off} to ${s[i].off} px)`); break; } }
  return { n, bad };
}

(async () => {
  let ws = null;
  for (let i = 0; i < 40 && !ws; i++) { await sleep(500); try { const P = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), p = P.find(x => x.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch (e) {} }
  if (!ws) { console.error('no chrome'); return bye(1); }
  const S = new WebSocket(ws); let id = 0; const wait = {};
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise(r => S.onopen = r);
  const call = (method, params) => new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method, params })); });
  const ev = async expr => { const d = await call('Runtime.evaluate', { expression: expr, returnByValue: true }); return d.result && d.result.result && d.result.result.value; };
  const film = async q => {
    await call('Page.navigate', { url: FILM + '?' + q + '&cuelog=1&crop=0,0,32,18&every=' + STEP.toFixed(5) });
    for (let i = 0; i < 240; i++) { await sleep(250); const t = await ev('document.title + "|" + (document.querySelector("pre#cuelog") ? 1 : 0)'); if (t && t.startsWith('Film done')) break; }
    return JSON.parse(await ev('JSON.stringify(window.CUELOG || [])') || '[]');
  };
  await call('Page.enable', {});
  // the moves to try: the hero's Attack and skills, each companion's
  await call('Page.navigate', { url: FILM + '?from=0&to=0.1&crop=0,0,8,8' }); await sleep(2500);
  const K = JSON.parse(await ev('JSON.stringify({ hero: KITS.hero.skills, mage: KITS.mage.skills, basic: { mage: kitBasic({ kind: "mage" }) } })') || '{}');
  const runs = [['hero Attack', 'hud=1&from=0&to=6']];
  for (const m of K.hero || []) runs.push(['hero ' + m, `hud=1&move=${m}&spend=1&from=0&to=9`]);
  for (const m of [K.basic && K.basic.mage].concat(K.mage || []).filter(Boolean)) runs.push(['mage ' + m, `party=1&with=mage&mfirst=1&mmove=${m}&hud=1&from=0&to=9`]);
  let faults = 0, cues = 0;
  for (const [name, q] of runs) {
    const L = await film(q), { n, bad } = check(L);
    cues += n; faults += bad.length;
    console.log(`${bad.length ? 'FAULT' : 'ok   '} ${name.padEnd(28)} ${String(n).padStart(4)} cue frames${bad.length ? '  ' + [...new Set(bad)].slice(0, 3).join('; ') : ''}`);
  }
  console.log(`\n${cues} cue frames checked, ${faults} faults`);
  bye(faults ? 1 : 0);
})();
