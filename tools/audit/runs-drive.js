// Whole runs by the autopilot (tools/autorun.html), several at once, with a note of what the party had at the start of every fight:
// levels, boons (all, and the strong ones), health left. Its fights are made with the ultimate's own gauge, as in the game (F.odOn,
// js/engine.js); the autopilot alone plays with the old Focus-paid ultimates, because its pages never write a save. For setting up tools/audit/fights.js as real runs arrive.
//   node tools/audit/runs-drive.js out.json minutes "tag|query" "tag|query" ...      e.g. "a1-60|skill=0.6&n=10"
const tidy = require('../tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [out, mins, ...jobs] = process.argv.slice(2), port = 9850 + Math.floor(Math.random() * 100), sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', page = 'file:///' + path.resolve(__dirname, '..', 'autorun.html').replace(/\\/g, '/').replace(/ /g, '%20');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'runs-'));
const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
const bye = c => { try { ch.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 1000); };
const HOOK = `window.addEventListener('load', () => { const s0 = startRunFight; startRunFight = function (def, seed, mods, kind) { try { const s = Run.s, R = window.AUTORUN_NOW; if (s && R) { const B = s.boons || [];
  (R.starts = R.starts || []).push({ name: def.name, kind, act: s.act || 1, n: s.n, lv: [def.heroes[0]].concat(def.heroes.slice(1), def.bench || []).map(h => h.kind + ' ' + Levels.level(h.kind)).join(' '), boons: B.length, strong: B.filter(b => (boonOf(b) || {}).tier === 2).length, hp: Math.round(100 * [def.heroes[0]].concat(def.heroes.slice(1), def.bench || []).reduce((a, h) => a + h.hp / h.hpMax, 0) / (def.heroes.length + (def.bench || []).length)), gold: s.gold, gear: wornNowOf('hero').map(p => p.id + '+' + p.lv).join(','), foe: (def.enemies || []).map(e => e.kind + ' ' + e.hpMax).join(',') }); } } catch (e) {} Store.canWrite = true; try { return s0.apply(this, arguments); } finally { Store.canWrite = false; } }; });`;
(async () => {
  let ver = null; for (let i = 0; i < 80 && !ver; i++) { await sleep(150); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} }
  const S = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const wait = {}; S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } }; await new Promise(r => S.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++id; wait[k] = r; S.send(JSON.stringify({ id: k, method, params, sessionId })); });
  const T = [];
  for (const j of jobs) { const [tag, q] = j.split('|'), { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId); await send('Page.addScriptToEvaluateOnNewDocument', { source: HOOK }, sessionId); await send('Page.navigate', { url: page + '?tag=' + tag + '&' + q }, sessionId); T.push({ tag, sessionId, done: false, runs: [] }); }
  const t0 = Date.now();
  while (Date.now() - t0 < +mins * 60000 && T.some(t => !t.done)) { await sleep(3000);
    for (const t of T) if (!t.done) { const r = await send('Runtime.evaluate', { expression: `JSON.stringify({ t: document.title, r: JSON.parse(localStorage.getItem('autorun.${t.tag}') || '[]') })`, returnByValue: true }, t.sessionId); try { const v = JSON.parse(r.result.result.value); t.runs = v.r; if (/DONE/.test(v.t)) { t.done = true; await send('Page.navigate', { url: 'about:blank' }, t.sessionId); } } catch (e) {} }
    fs.writeFileSync(out, JSON.stringify(T.map(t => ({ tag: t.tag, done: t.done, runs: t.runs })))); }
  for (const t of T) console.log(t.tag, t.done ? 'done' : 'cut short', t.runs.length + ' records'); S.close(); bye(0);
})();
