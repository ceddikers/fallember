// PAIR FILMS (2026-12-26): a pair move (or the team move) filmed at its own scene times, whoever leads it and whoever would act first.
//   node tools/pairfilm.js <move> OUT.jpg "2:26:0.5"            a contact sheet, each picture with its scene time (from:to:step, or a list 4.2,4.3,...)
//   node tools/pairfilm.js <move> OUT.mp4 "0:27"                a film at the game's real speed (slow motion plays slowed), 30 pictures a second
// Options, key=value: scale=0.3 cols=8 foes=three|one|golem|<kind,kind> crop=x,y,w,h (of 1280x720) skill=1|0 (0: every press missed)
//   perf=1 (no picture: how long the scene's own drawing takes, second by second)
//   The keys at the start are pressed as in the game, and scene times count from the scene's own start, so a film from -2.6 shows them too. pc=0 leaves them out. hud=1 calm=1 ehp=0.05 js="..." (run in the page before the fight) dump=1 (prints the fighters' places)
//   crew=hero,mage,archer (who has joined, for the team move: the first three in front, the rest on the bench)
// It prints anything that broke in the page, and "BROKE" if the scene stopped drawing part-way.
const tidy = require('./tidy');
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [id, out, span = '2:26:0.5', ...rest] = process.argv.slice(2), O = Object.fromEntries(rest.map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
const film = /\.(mp4|gif)$/i.test(out), scale = +(O.scale || (film ? 0.75 : 0.3)), cols = +(O.cols || 8);
const [cx, cy, cw, ch] = (O.crop || '0,0,1280,720').split(',').map(Number);
const span2 = span.includes(':') ? span.split(':').map(Number) : null;
const qs = span2 ? (film ? null : Array.from({ length: Math.floor((span2[1] - span2[0]) / (span2[2] || 0.5) + 1e-6) + 1 }, (_, i) => +(span2[0] + i * (span2[2] || 0.5)).toFixed(4))) : span.split(',').map(Number);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', port = 9400 + Math.floor(Math.random() * 500);
const page = 'file:///' + path.resolve(__dirname, 'film.html').replace(/\\/g, '/').replace(/ /g, '%20') + `?fight=${O.foes === 'one' || O.foes === 'golem' ? 'golem' : 'three'}&at=0.001${O.pc === '0' ? '&pc=0' : ''}${O.hud === '1' ? '' : '&hud=0'}${O.calm === '1' ? '&calm=1' : ''}&skill=${O.skill || 1}&with=mage,duelist`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pairfilm-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const chr = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--allow-file-access-from-files', '--mute-audio', '--window-size=1280,720', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const bye = c => { try { chr.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {} process.exit(c); }, 500); };
// in the page: a fight with just the ones the move needs (and a third, who is hidden in the scene), the enemies never getting a turn
const SETUP = `(async () => {
  ${O.js || ''}
  const id = ${JSON.stringify(id)}, m = MOVES[id]; if (!m) return 'no such move: ' + id;
  const all = ${O.crew ? JSON.stringify(O.crew.split(',')) : "['hero', 'mage', 'duelist', 'archer', 'healer']"}, need = [m.who, m.pair && m.pair.who, ...((m.team && m.team.who) || [])].filter(k => k && all.includes(k));
  const front = [...new Set(['hero', ...need, ...all])].slice(0, 3);
  const foes = ${JSON.stringify(O.foes || 'three')}, D = foes === 'three' ? FIGHTS.three : foes === 'one' || foes === 'golem' ? FIGHTS.golem : { name: 'Probe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: placeEnemies(foes.split(',')) };
  Bank.story.bonds = { ...(Bank.story.bonds || {}), moves: Object.keys(PAIR_MOVES) };
  const F = App.F = makeFight(withParty(D, front.filter(k => k !== 'hero').map(kind => ({ kind })), all.filter(k => !front.includes(k)).map(kind => ({ kind }))), { seed: 1, windows: 'normal' });
  for (const u of F.units) { if (u.side === 'enemy') { if (${!O.ehp}) u.hp = u.hpMax = Math.max(u.hpMax, 60000); else u.hp = Math.max(1, Math.round(u.hpMax * ${O.ehp || 1})); u.next = 999; } else { u.next = u.kind === m.who ? 0.01 : 50; u.focus = FOCUS_MAX; u.od = OD_MAX; } }
  if (KITS[m.who].skills && !KITS[m.who].skills.includes(id)) KITS[m.who].skills.push(id);
  View.reset(F); Fx.clear(); render(F.t);
  const B = botMake(F, { seed: 1, skill: ${O.skill || 1} });
  window.PF = { F, B, m, a: null, broke: null };
  window.pfStep = () => {
    const P = window.PF, F = P.F;
    if (!P.a && F.phase === 'menu' && F.turn) { if (F.turn.kind === m.who) { const cmd = m.team ? 'team' : 'skill'; if (!F.choose({ cmd, move: id, target: F.living('enemy')[0].id }) && !F.act) { P.broke = 'the move was refused: ' + (typeof pairWhyNot === 'function' && m.pair ? pairWhyNot(F, F.turn, m) : ''); } P.a = F.act; } else F.choose({ cmd: 'brace' }); }
    else botStep(P.B);
    F.step(); App.wall = App.uiT = F.t;
    try { View.update(F.t); } catch (e) { P.broke = P.broke || 'update @' + (P.a ? (F.t - P.a.t0).toFixed(2) : '?') + ' ' + (e.stack || e).split('\\n').slice(0, 3).join(' '); }
    return P.a ? F.t - P.a.t0 : -99;
  };
  window.pfDraw = () => { try { render(PF.F.t); } catch (e) { PF.broke = PF.broke || 'draw @' + (PF.a ? (PF.F.t - PF.a.t0).toFixed(2) : '?') + ' ' + (e.stack || e).split('\\n').slice(0, 3).join(' '); } };
  if (m.team && typeof Knight !== 'undefined') { let k = 0; window.TEAM_ON = true; while (!PF.a && !PF.broke && k++ < 9000) pfStep(); const t0 = performance.now(); while (PF.a && !Knight.ready() && performance.now() - t0 < 100000) await new Promise(r => setTimeout(r, 60)); PF.knight = Math.round(performance.now() - t0); }          // (the team move's knight is drawn on other threads: wait for all of it)
  return 'ok';
})()`;
(async () => {
  let ver = null; for (let i = 0; i < 80 && !ver; i++) { await sleep(120); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) {} }
  if (!ver) { console.error('Chrome did not start'); return bye(1); }
  const S = new WebSocket(ver.webSocketDebuggerUrl); let n = 0; const W = {}, errs = []; let loaded; const L = new Promise(r => loaded = r);
  S.onmessage = m => { const d = JSON.parse(m.data); if (d.id && W[d.id]) { W[d.id](d); delete W[d.id]; } if (d.method === 'Page.loadEventFired') loaded(); if (d.method === 'Runtime.exceptionThrown') errs.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).split('\n').slice(0, 2).join(' ')); };
  await new Promise(r => S.onopen = r);
  const send = (method, params = {}, sessionId) => new Promise(r => { const k = ++n; W[k] = r; S.send(JSON.stringify({ id: k, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId); await send('Page.navigate', { url: page }, sessionId); await L; await sleep(150);
  const ev = async ex => { const r = await send('Runtime.evaluate', { expression: ex, awaitPromise: true, returnByValue: true }, sessionId); if (r.result.exceptionDetails) { console.error('page: ' + ((r.result.exceptionDetails.exception || {}).description || r.result.exceptionDetails.text)); return null; } return r.result.result.value; };
  const ok = await ev(SETUP); if (ok !== 'ok') { console.error(ok); return bye(1); }
  const w = Math.round(cw * scale), h = Math.round(ch * scale);
  if (O.perf === '1') {          // how long the scene's own drawing takes, by the second: average, slowest (ms), at the game's 60 a second
    const r = await ev(`(async () => { const K = PF.m.pair ? PF.m.pair.kit : PF.m.team.kit, R = {}; let ms = 0; const CP = {}; for (const n of ['cel', 'storm', 'still', 'pool']) { const f = Duo[n]; if (f) Duo[n] = function (q, name) { const t0 = performance.now(); try { return f.apply(this, arguments); } finally { const d = performance.now() - t0; if (d > 1.5) { const k = typeof name === 'string' ? name : typeof q === 'string' ? q : n, c = CP[k] || (CP[k] = { n: 0, s: 0, m: 0, at: 0 }); c.n++; c.s += d; if (d > c.m) { c.m = d; c.at = PF.F.t - PF.a.t0; } } } }; } const w = f => function () { const a = performance.now(); try { return f.apply(this, arguments); } finally { ms += performance.now() - a; } }; for (const k of ['back', 'floor', 'front', 'over']) if (K[k]) K[k] = w(K[k]); for (const m of K.mid || []) m.draw = w(m.draw); let q = -99, k = 0; while (q < ${span2[0]} && k++ < 40000) q = pfStep(); while (q < ${span2[1]} && k++ < 40000) { q = pfStep(); ms = 0; pfDraw(); const s = Math.floor(q), e = R[s] || (R[s] = { n: 0, sum: 0, max: 0, at: 0 }); e.n++; e.sum += ms; if (ms > e.max) { e.max = ms; e.at = q; } } return Object.keys(R).map(s => s + 's: ' + (R[s].sum / R[s].n).toFixed(1) + ' avg, ' + R[s].max.toFixed(1) + ' at ' + R[s].at.toFixed(2)).join('\\n') + '\\nThe slowest pieces:\\n' + Object.entries(CP).sort((a, b) => b[1].m - a[1].m).slice(0, 16).map(([k, c]) => '  ' + k + ': ' + c.n + ' drawings, ' + (c.s / c.n).toFixed(1) + ' avg, ' + c.m.toFixed(1) + ' at ' + c.at.toFixed(2)).join('\\n'); })()`); console.log(r);
  } else if (!film) {
    const url = await ev(`(async () => { const qs = ${JSON.stringify(qs)}, w = ${w}, h = ${h}, cols = ${cols}, c = document.createElement('canvas'); c.width = w * Math.min(cols, qs.length); c.height = Math.ceil(qs.length / cols) * h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; window.PLOG = [];
      for (let i = 0; i < qs.length; i++) { let q = -99, k = 0; while (q < qs[i] - 1e-6 && k++ < 40000 && !(PF.broke && /refused/.test(PF.broke))) { q = pfStep(); if (k % (qs[i] - q < 0.4 ? 12 : 60) === 0) pfDraw(); } pfDraw(); const x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(App.canvas, ${cx}, ${cy}, ${cw}, ${ch}, x, y, w, h); g.fillStyle = '#000'; g.fillRect(x, y, 40, 12); g.fillStyle = '#fff'; g.font = '10px monospace'; g.fillText(qs[i].toFixed(2), x + 3, y + 9);
        if (${O.dump === '1'}) PLOG.push(qs[i].toFixed(2) + ' ' + View.vis.map(v => v.u.kind + ' ' + Math.round(v.x) + ',' + Math.round(v.y + (v.lift || 0))).join('  ')); }
      return c.toDataURL('image/jpeg', 0.9); })()`);
    if (url) fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    if (O.dump === '1') console.log((await ev('PLOG.join("\\n")')));
  } else {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-')); let i = 0, done = false; const [q0, q1] = span2;
    await ev(`(() => { let q = -99, k = 0; while (q < ${q0} - 1e-6 && k++ < 40000 && !PF.broke) { q = pfStep(); if (k % 12 === 0) pfDraw(); } })()`);
    while (!done) {
      const r = await ev(`(async () => { const out = [], c = document.createElement('canvas'); c.width = ${w}; c.height = ${h}; const g = c.getContext('2d'); g.imageSmoothingEnabled = ${scale % 0.5 !== 0}; let q = PF.a ? PF.F.t - PF.a.t0 : -99; for (let j = 0; j < 45 && q < ${q1}; j++) { pfDraw(); g.drawImage(App.canvas, ${cx}, ${cy}, ${cw}, ${ch}, 0, 0, ${w}, ${h}); out.push(c.toDataURL('image/jpeg', 0.94)); PF.real = (PF.real || PF.F.t) + 0; let left = 1 / 30; while (left > 1e-6) { const r = Math.max(0.02, View.rate(PF.F.t)); left -= STEP / r; q = pfStep(); } } return { out, end: q >= ${q1} }; })()`);
      if (!r) break; for (const u of r.out) fs.writeFileSync(path.join(d, 'f' + String(i++).padStart(5, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); done = r.end || !r.out.length || i > 1800;
    }
    const a = /\.gif$/i.test(out) ? ['-filter_complex', '[0:v]fps=20,split[a][b];[a]palettegen=max_colors=200:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0'] : ['-c:v', 'libx264', '-crf', String(O.crf || 20), '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
    const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(d, 'f%05d.jpg'), ...a, out], { encoding: 'utf8' }); if (f.status) console.error(f.stderr); fs.rmSync(d, { recursive: true, force: true }); console.log(i + ' pictures');
  }
  const b = await ev('PF.broke'); if (b) console.log('BROKE ' + b); if (errs.length) console.log('page errors: ' + [...new Set(errs)].slice(0, 4).join(' | '));
  console.log(out); S.close(); bye(b ? 1 : 0);
})();
