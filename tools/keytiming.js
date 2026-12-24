// node tools/keytiming.js [who] : are the key rows' shapes honest about when to press? (2026-12-13, the user: "the timing on
// the new mage and ulti qtes feel a little off, can we guarantee they're ok?"; "not just mage ulti but anyone's ulti")
// Plays every move with presses of every fighter, all their ultimates too, in the real game (index.html in a headless
// Chrome), frame by frame at 60 a second, and presses each key exactly on its moment. For each move:
//   warn    the first key is up at least 0.52 s before it is due (not a string of keys, which has no beat to wait for)
//   touch   the shape is on the key in the frame drawn for its moment, and not before that frame
//   light   the key lights in that frame too, never earlier
//   grade   a press on the moment is CLEAN
// (touch and light are for moves whose shape goes along the keys; the rest have tools/cuecheck.js.) Exits 1 on any fault.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ROOT = path.resolve(__dirname, '..');

function inPage(WHO) {
  let FT = performance.now();
  const out = [], step = () => { FT += 1000 / 60; frameBody(FT); uikitFrameEnd(); };
  Coach.start = () => false; Coach.on = null; Options.open = false; Run.start(7); Run.s.fights = 3; RunUI.open('map'); for (let i = 0; i < 90; i++) step();
  for (const k of ['mage'].concat(WHO !== 'hero' && WHO !== 'mage' ? [WHO] : [])) Run.join(k);
  const nn = Run.next()[0]; nn.type = 'fight'; Run.enter(nn);
  const F = App.F, m = F.units.find(u => u.kind === WHO), K = KITS[WHO], A = typeof ARTS !== 'undefined' && ARTS[WHO] || { skills: K.skills, ults: [K.ult] };
  let n = 0; while (F.phase !== 'menu' && n++ < 3000) step();
  const ids = [...new Set([K.basic].concat(A.skills, A.ults))].filter(id => id && MOVES[id]);
  let paths = [], keys = [];
  const p0 = keyPath, c0 = cueKey;
  keyPath = function (t, L) { const r = p0.apply(this, arguments); paths.push({ t, L, r }); return r; };
  cueKey = function (x, y, S, o) { keys.push(o); return c0.apply(this, arguments); };
  for (const id of ids) {
    for (const e of F.units) if (e.side === 'enemy') { e.hp = e.hpMax = 999999; e.down = false; } else e.hp = e.hpMax;
    n = 0; while (F.phase !== 'menu' && n++ < 4000) step();
    if (F.phase !== 'menu') { out.push({ id, skip: 'no turn came' }); continue; }
    F.turn = m; m.focus = 9; m.od = 100; if (m.chimeMax) m.chime = m.chimeMax; m.kit = Object.assign({}, m.kit || {}); m.skills = (m.skills || []).concat([id]); Menu.mode = null;
    const M = MOVES[id], tg = M.ally ? m : F.units.find(u => u.side === 'enemy' && !u.down);
    if (M.ult) { K.ult = id; m.ult = id; } else if (id !== K.basic && !K.skills.includes(id)) K.skills.push(id);
    F.choose(id === K.basic ? { cmd: 'attack', target: tg.id } : M.ult ? { cmd: 'ult', target: tg.id } : { cmd: 'skill', move: id, target: tg.id });
    const a = F.act; if (!a) { out.push({ id, skip: 'could not be used here' }); continue; }
    const P = a.blows.filter(b => b.input !== 'auto'); if (!P.length) { out.push({ id, skip: 'no presses' }); while (F.act === a && n++ < 8000) step(); continue; }
    let seen = null; const touch = P.map(() => null), light = P.map(() => null); n = 0;
    while (F.act === a && n++ < 1500 && F.t < P[P.length - 1].L + 0.15) {
      paths = []; keys = []; const before = F.t; step(); const t = F.t + App.acc;
      if (seen === null && (keys.length || paths.some(q => q.r))) seen = t;
      const q = paths.find(p => p.r);          // (the shape itself, not its tail)
      if (q) P.forEach((b, i) => { const k = q.L.indexOf(b.L); if (k >= 0 && touch[i] === null && q.r.k === k && q.r.land !== undefined && q.r.h === 0) touch[i] = t - b.L; });
      if (q) for (const b of P) { const i = P.indexOf(b); if (light[i] === null && keys.some(o => o.now && !o.grade) && Math.abs(t - b.L) < 0.12 && !b.grade) light[i] = t - b.L; }
      // (a hold: down as soon as it opens, let go on the moment; a string of keys: one after another, at any pace)
      const c = a.blows[a.bi];
      if (c && c.input === 'hold' && c.holdT === null && t >= c.open + 0.04) F.press('act', t - 0.02);
      if (c && c.input === 'string' && a.str && t >= c.open + 0.1 && n % 6 === 0) F.press(a.str.keys[a.str.i], t - 0.02);
      for (const b of P) if (b.input === 'hold' && b.holdT != null && !b.grade && !b.tkSent && t >= b.L + 0.034) { b.tkSent = 1; F.press('release', b.L); }
      else if (b.input !== 'hold' && b.input !== 'string' && !b.grade && !b.tkSent && t >= b.L + 0.034) { b.tkSent = 1; F.press(b.input === 'press' ? 'act' : b.input, b.L); }
    }
    out.push({ id, got: Object.keys(MOVES).find(k => MOVES[k] === a.move) || a.id, string: !!a.str, ult: !!M.ult, hop: touch.some(v => v !== null), warn: seen === null ? null : P[0].L - seen, touch, light, grades: P.map(b => b.grade || 'none') });
    while (F.act === a && n++ < 8000) step();
  }
  return out;
}

const only = process.argv[2], D = 1 / 60 + 0.004; let faults = 0, moves = 0;
for (const who of only ? [only] : ['hero', 'mage', 'duelist', 'archer', 'healer']) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keytiming-')), page = path.join(dir, 'page.html');
  let src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  src = src.replace('<head>', `<head><base href="${url.pathToFileURL(ROOT)}/"><script>window.requestAnimationFrame = () => 0; window.ERRS = []; window.onerror = (m, f, l) => ERRS.push(m + ' ' + f + ':' + l);</script>`)
    .replace('</body>', () => `<pre id="keytiming"></pre><script>${inPage}\nsetTimeout(() => { let r; try { r = inPage('${who}'); } catch (e) { r = []; ERRS.push(e.stack); } document.getElementById('keytiming').textContent = btoa(unescape(encodeURIComponent(JSON.stringify({ r, e: ERRS })))); }, 1500);</script></body>`);
  fs.writeFileSync(page, src);
  const run = spawnSync(CHROME, ['--headless=new', ...tidy.flags, '--allow-file-access-from-files', '--window-size=1280,807', '--mute-audio', '--user-data-dir=' + path.join(dir, 'p'), '--virtual-time-budget=20000', '--dump-dom', url.pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 580000 });
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {}
  const m = /<pre id="keytiming">([^<]+)<\/pre>/.exec(run.stdout || ''); if (!m) { console.log('FAULT ' + who + ': the page gave no answer'); faults++; continue; }
  const { r, e } = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
  for (const x of e) { console.log('FAULT ' + who + ': ' + x); faults++; }
  for (const q of r) {
    if (q.skip) { console.log(`  -   ${who} ${q.id}: ${q.skip}`); continue; }
    if (q.got !== q.id && !q.got.startsWith(q.id)) console.log('  note: played ' + q.got);
    const bad = [], ms = v => Math.round(v * 1000) + ' ms'; moves++;
    if (q.warn !== null && !q.string && q.warn < 0.52) bad.push('first key only ' + q.warn.toFixed(2) + ' s ahead');
    if (q.hop) q.touch.forEach((v, i) => { if (v === null) bad.push('key ' + (i + 1) + ' never touched'); else if (v < -D || v > D) bad.push('key ' + (i + 1) + ' touched at ' + ms(v)); });
    if (q.hop) q.light.forEach((v, i) => { if (v !== null && (v < -D || v > D)) bad.push('key ' + (i + 1) + ' lit at ' + ms(v)); });
    q.grades.forEach((g, i) => { if (g !== 'clean') bad.push('press ' + (i + 1) + ' on the moment was ' + g); });
    if (bad.length) faults++;
    console.log(`${bad.length ? 'FAULT' : 'ok   '} ${who} ${q.id}${q.ult ? ' (ultimate)' : ''}: ${q.warn === null ? 'own cue' : q.warn.toFixed(2) + ' s warning'}, ${q.grades.length} press${q.grades.length > 1 ? 'es' : ''}${q.hop ? ', shape lands on time' : ''}${bad.length ? '  ' + bad.slice(0, 4).join('; ') : ''}`);
  }
}
console.log(`\n${moves} moves checked, ${faults} faults`); process.exit(faults ? 1 : 0);
