// Every spell Sophie has, cast for real in the game page (plan 100; Ash's is ash-moves.js): can you see each key in time, does an all Clean one end on its extra,
// does a missed key take it away, does the enemy fall when it should, and is everything put back afterwards.
//   node tools/audit.js tools/audit/sophie-moves.js "" 5 '{"only":["thinIce"],"foes":["golem"],"how":["clean"]}'          (all optional; "perf":1 times each picture)
// how: clean; late (one key missed); none (every key missed); kill (all Clean, and the last hit would finish them: the extra has to); early (they'd fall to the
// first hit); lateKill (one key missed, and the last hit finishes them); one (three enemies, and only the first would fall); far (the last enemy is the target).
// A row: keys, the shortest time a key was on the picture before it had to be pressed, how far the row moved, hits, damage to each, when it ended, and what's wrong (bad).
async (S, N, A) => {
  if (typeof Arena !== 'undefined') { Arena.won = () => 1; Bank.story.beatShell = true; applyArts(); }          // (the one she wins in the Arena too)
  const T = ARTS.mage, all = [...new Set([KITS.mage.basic, ...T.skills, ...T.ults])].filter(id => MOVES[id] && (!A.only || A.only.includes(id))), rows = [], jobs = [];
  const ONE = A.foes || ['tusker3', 'golem'], HOW = { clean: ONE, late: ONE, none: ONE.slice(-1), kill: ONE, early: ONE, lateKill: ONE, one: ['tusker3'], far: ['tusker3'] };
  for (const id of all) for (const how of A.how || Object.keys(HOW)) for (const f of HOW[how]) { if (MOVES[id].ally && !['clean', 'late', 'none'].includes(how)) continue; jobs.push([id, how, f]); }
  const heard = {}, broke = {}, said = [], play0 = Sfx.play, emit0 = Sfx.emit, err0 = console.error, warn0 = console.warn; Settings.sound = true;
  Sfx.play = function (id) { heard[id] = 1; return play0.apply(this, arguments); }; Sfx.emit = function (id) { try { return emit0.apply(this, arguments); } catch (e) { if (!/non-negative number: -/.test(e.message)) broke[id] = e.message; } };
  console.error = (...a) => { said.push(a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 260)); }; console.warn = (...a) => { said.push('warn ' + a.join(' ').slice(0, 160)); };
  let row = null; const q0 = qteDraw; window.qteDraw = qteDraw = function (t, a, P, o) { if (row && o && o.at) row.push([o.at.x, o.at.y, P.map(b => b.i)]); return q0.apply(this, arguments); };
  for (let n = 0; n < jobs.length; n++) {
    if (n % N !== S) continue; const [id, how, foe] = jobs[n], m = MOVES[id], [, kind, num] = /^(\D+)(\d*)$/.exec(foe), bad = [], ult = T.ults.includes(id), basic = id === KITS.mage.basic, K = typeof So !== 'undefined' && So.K[id]; for (const k in broke) delete broke[k]; said.length = 0;
    AU.run({ act: 1, area: 2, lv: 50, party: ['mage', 'healer'], arts: ult ? { mage: { skills: T.skills.slice(0, 2), ult: id, v: T.v } } : basic ? {} : { mage: { skills: [id], ult: T.ults[0], v: T.v } } }); Settings.motion = A.calm ? 'reduced' : 'full';
    const F = AU.start({ name: 'Training', kinds: Array(+num || 1).fill(kind), calm: true }, 'fight'); F.firstTry = null; Sfx.attach(new OfflineAudioContext(2, 44100, 44100));
    for (const u of F.units) { if (u.side === 'enemy') { u.next = 1e6; u.hp = u.hpMax = 1e6; u.plates = 0; u.st = Object.assign({}, u.st, { eva: 0, plate: 0 }); } else { if (u.kind !== 'mage') u.next = 1e6; if (m.ally) u.hp = Math.round(u.hpMax * 0.3); } u.od = OD_MAX; u.focus = 10; } View.reset(F); Fx.clear();
    const me = F.units.find(u => u.kind === 'mage'), foes = F.units.filter(u => u.side === 'enemy'), mates = F.units.filter(u => u.side === 'hero'), at0 = F.units.map(u => [u.x, u.y]), hp0 = mates.map(u => u.hp), cam0 = [App.ctx.globalAlpha, App.ctx.globalCompositeOperation, App.ctx.filter].join(); me.next = 0.01;
    let a = null, P = [], H = [], miss = -1, seen = {}, jump = 0, was = null, next = 0, over = 0, down = null, armed = false, hpK = null; const ms = [], pics = [];
    for (let j = 0; j < 14000; j++) {
      if (!a && F.phase === 'menu' && F.turn === me && F.t > 1) { if (!F.choose(Object.assign({ target: (m.ally ? F.units.find(u => u.kind === 'hero') : how === 'far' ? foes[foes.length - 1] : foes[0]).id }, basic ? { cmd: 'attack' } : ult ? { cmd: 'ult' } : { cmd: 'skill', move: id }))) { bad.push('cannot be chosen'); break; }
        a = F.act; P = a.blows.filter(b => b.input !== 'auto'); H = a.blows.filter(b => b.input === 'auto'); miss = /^late/.test(how) ? (A.miss != null ? A.miss : P.length >> 1) : -1; if (how === 'early') for (const u of foes) u.hp = 2; if (how === 'one') foes[0].hp = 2; if (F.act.id !== id) bad.push('cast ' + F.act.id + ' instead'); }
      else if (!a && F.phase === 'menu' && F.turn !== me) { if (!F.choose({ cmd: 'brace' })) break; }
      if (a && F.act === a) {
        const b = a.blows[a.bi]; if (b && !b.grade && b.input !== 'auto' && how !== 'none' && P.indexOf(b) !== miss && F.t >= b.L - 1e-6) F.press(fightWants(b), F.t);
        if ((how === 'kill' || how === 'lateKill') && !armed && b === H[H.length - 1]) { armed = true; for (const u of foes) if (!u.down) u.hp = 2; }          // (the last hit would finish them)
      }
      F.step(); App.wall = App.uiT = F.t; View.update(F.t); if (!a) continue; if (down == null && foes[0].down) down = F.t - a.t0; if (F.act !== a) { over = F.t; break; }
      if (F.t >= next) {
        row = []; const p0 = performance.now(); try { render(F.t); if (A.perf) { App.ctx.getImageData(0, 0, 1, 1); ms.push([performance.now() - p0, +(F.t - a.t0).toFixed(2)]); } } catch (e) { bad.push('draw: ' + e.message + ' @' + (F.t - a.t0).toFixed(2)); break; } const R = row[0], two = row.length > 1; row = null; const nx = P.find(b => !b.grade); next = F.t + (nx ? 1 / 30 : A.perf ? 0.1 : 0.2) - 0.001;
        if (two) bad.push('two rows of keys'); if (R) { for (const i of R[2]) if (seen[i] == null) seen[i] = F.t; if (was) jump = Math.max(jump, Math.hypot(R[0] - was[0], R[1] - was[1])); was = R; const w = P.length * 12 + 6; if (R[0] - w < 2 || R[0] + w > AW - 2 || R[1] < 16 || R[1] > AH - 30) bad.push('keys off the picture'); if (R[0] + w > 428 && R[1] - 14 < 62) bad.push('keys under the party plate'); }
        const st = [App.ctx.globalAlpha, App.ctx.globalCompositeOperation, App.ctx.filter].join(); if (st !== cam0) bad.push('canvas left at ' + st + ' @' + (F.t - a.t0).toFixed(2));
        for (const v of View.vis) if (!Number.isFinite(v.x + v.y + (v.lift || 0))) { bad.push('coordinates ' + v.u.kind); break; }
      }
    }
    if (!a) { rows.push({ id, how, foe, bad: bad.concat('never began') }); continue; } const t1 = F.t - a.t0, fin = a.blows.find(b => b.fin), left = So && So.L.length, cl = ['clean', 'kill', 'early', 'one', 'far'].includes(how); if (!over) bad.push('never ended');
    for (let j = 0; j < 420; j++) { F.step(); App.wall = App.uiT = F.t; View.update(F.t); if (j % 12 === 0) try { render(F.t); } catch (e) { bad.push('after: ' + e.message); break; } }
    if (cl && !fin) bad.push('no extra'); if (!cl && fin) bad.push('an extra after a missed key'); if (cl && fin && fin.at == null) bad.push('the extra never landed');
    if (cl && ['kill', 'early'].includes(how) && fin && down != null && down < fin.L - a.t0 - 0.05) bad.push('fell ' + (fin.L - a.t0 - down).toFixed(2) + ' s before the extra');
    if (['kill', 'lateKill'].includes(how) || how === 'early') { const up = foes.filter(u => !u.down && (m.all || u === foes[0])); if (up.length) bad.push('still standing: ' + up.map(u => u.hp).join()); } if (how === 'one' && !foes[0].down) bad.push('the first still stands: ' + foes[0].hp);
    let least = 9; for (const b of P) { if (seen[b.i] == null) { bad.push('key ' + b.i + ' never shown'); continue; } least = Math.min(least, b.L - seen[b.i]); if (b.L - seen[b.i] < 0.5) bad.push('key ' + b.i + ' only ' + (b.L - seen[b.i]).toFixed(2) + ' s before its press'); } if (jump > 2) bad.push('keys move ' + Math.round(jump));
    F.units.forEach((u, k) => { const v = View.of(u); if (!u.down && Math.hypot(u.x - at0[k][0], u.y - at0[k][1]) > 1) bad.push(u.kind + ' left at ' + u.x + ',' + u.y); if (!u.down && v && !F.over && Math.hypot(v.x - at0[k][0], v.y - at0[k][1]) > 3) bad.push(u.kind + ' seen at ' + Math.round(v.x) + ',' + Math.round(v.y) + ' not ' + at0[k]); });
    if (typeof So !== 'undefined') { if (So.L.length) bad.push('its picture is still going 7 s later'); if (K && K.bad) { bad.push('fell back to the old look'); K.bad = false; } if (!K && id !== 'callSpider') bad.push('no new look'); } if (Object.keys(broke).length) bad.push('sounds that throw: ' + JSON.stringify(broke)); if (said.length) bad.push([...new Set(said)].slice(0, 3).join(' // '));
    const big = foes.map(u => (how === 'clean' || how === 'late' || how === 'none' || how === 'far' ? 1e6 - u.hp : u.down ? 'down' : u.hp)), gain = mates.map((u, i) => [u.kind, u.hp - hp0[i], u.st && u.st.ward ? 'ward ' + JSON.stringify(u.st.ward) : '', u.st && u.st.haste ? 'haste' : ''].filter(Boolean).join(' '));
    rows.push({ id, how, foe, keys: P.length, least: +least.toFixed(2), jump: Math.round(jump), hits: a.blows.length - P.length, secs: +t1.toFixed(1), fin: fin ? +(fin.L - a.t0).toFixed(2) : '-', dealt: m.ally ? gain : big, bad: [...new Set(bad)], ...(A.perf ? { ms: (q => ({ mid: +q[q.length >> 1][0].toFixed(1), p95: +q[Math.floor(q.length * 0.95)][0].toFixed(1), worst: q.slice(-3).map(e => e[0].toFixed(0) + ' @' + e[1]) }))(ms.slice().sort((x, y) => x[0] - y[0])) } : {}) });
  }
  const mute = Object.keys(heard).filter(k => !SOUNDS[k]); if (mute.length) rows.push('no such sound: ' + mute.join(' ')); console.error = err0; console.warn = warn0; return rows;
}
