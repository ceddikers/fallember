// The ten pair moves (js/duo-*.js on js/pairkit.js) in the real game page: each runs to its end with every key, with none, and on one enemy that dies at the first blow with reduced
// motion; its sounds exist; and the fight comes back as it was.   node tools/audit.js tools/audit/pairkit.js "" 6 '{"only":"firestorm,sunfall"}'
async (S, N, A) => {
  const rows = [], only = A.only ? A.only.split(',') : null, jobs = []; Bank.story.bonds = Object.assign({}, Bank.story.bonds, { moves: Object.keys(PAIR_MOVES) }); Bank.story.beatShell = true;
  const heard = {}, play0 = Sfx.play; const broke = {}, emit0 = Sfx.emit; Settings.sound = true; Sfx.play = function (id) { heard[id] = (heard[id] || 0) + 1; return play0.apply(this, arguments); };
  Sfx.emit = function (id) { try { return emit0.apply(this, arguments); } catch (e) { broke[id] = e.message; } };          // (with a real audio context: a sound that throws stops the picture it's played in)
  for (const [key, id] of Object.entries(PAIR_MOVES)) if (!only || only.includes(id)) for (const c of [{ foes: 3, keys: 9 }, { foes: 3, keys: 0 }, { foes: 1, keys: 2, calm: true, hp: 1 }]) jobs.push([key, id, c]);
  for (const [n, [key, id, c]] of jobs.entries()) {
    if (n % N !== S) continue; const [who, partner] = key.split('+'), party = [who, partner].filter(k => k !== 'hero'); if (party.length === 1) party.push(ROSTER.find(k => !party.includes(k)));
    Settings.motion = c.calm ? 'reduced' : 'full'; AU.run({ area: 2, act: 1, party, lv: 9 }); const F = AU.start({ name: 'Training', kinds: Array(c.foes).fill('tusker'), calm: true }, 'fight'); F.firstTry = null; for (const k in heard) delete heard[k];
    for (const u of F.units) { if (u.side === 'enemy') { u.hp = u.hpMax = c.hp || 1e6; u.st = Object.assign({}, u.st, { eva: 0 }); } u.next = u.kind === who ? 0.01 : 100; u.od = OD_MAX; u.focus = 10; } View.reset(F); Fx.clear(); for (const k in broke) delete broke[k]; Sfx.attach(new OfflineAudioContext(2, 44100, 44100));
    const bad = [], check = (ok, why) => { if (!ok) bad.push(why + ' @' + F.t.toFixed(2)); }; let a, field, poses, ported = false, back = false, keys = 0, shown = 0, next = 0, hp0 = 0;
    try {
      for (let j = 0; j < 9000; j++) {
        if (!a && F.phase === 'menu') { const foe = F.living('enemy')[0]; hp0 = F.living('enemy').reduce((s, u) => s + u.hp, 0); check(F.choose({ cmd: 'skill', move: id, target: foe.id }), 'choose refused'); a = F.act; if (!a) { bad.push('no act'); break; } check(a.pc && a.partner && a.partner.kind === partner, 'no key string'); check(a.actor.od < OD_MAX && a.partner.od < OD_MAX, 'rings not spent'); field = Stage.field; poses = F.units.map(u => [u.x, u.y]); }
        if (a && a.pc && !a.pc.done && F.t >= a.pc.t0 + 0.14 + keys * 0.3 && keys < Math.min(c.keys, a.pc.keys.length)) F.press(a.pc.keys[keys++], F.t);
        F.step(); App.wall = App.uiT = F.t; View.update(F.t); if (!a) continue; const s = PairScene.S; if (s && s.ported) ported = true; if (s && s.returned) back = true;
        if (F.t >= next) { render(F.t); shown++; for (const v of View.vis) if (!Number.isFinite(v.x + v.y + (v.lift || 0))) { check(false, 'coordinates ' + v.u.kind); break; } check(Number.isFinite(Cam.zoom), 'lens'); next = F.t + (F.t < a.t0 ? 0.2 : 0.22); } if (F.act !== a) break;
      }
    } catch (e) { bad.push('THREW @' + (a ? (F.t - a.t0).toFixed(2) : F.t) + ' ' + String(e.stack || e).split('\n').slice(0, 3).join(' ')); }
    const len = a ? F.t - a.t0 : 0, dmg = hp0 - F.units.filter(u => u.side === 'enemy').reduce((s, u) => s + Math.max(0, u.hp), 0), mute = Object.keys(heard).filter(k => !SOUNDS[k]); for (let j = 0; j < 90; j++) { F.step(); View.update(F.t); } render(F.t);
    check(ported && back, 'the scene did not come and go'); check(!mute.length, 'no such sound: ' + mute.join(' ')); check(!Object.keys(broke).length, 'sounds that throw: ' + JSON.stringify(broke)); check(Object.keys(heard).length > 6, 'only ' + Object.keys(heard).length + ' sounds'); check(field === Stage.field, 'the place was not put back'); check(F.units.every((u, k) => poses[k] && u.x === poses[k][0] && u.y === poses[k][1]), 'someone is out of place'); if (!c.hp) check(dmg > 0, 'no damage'); else check(!F.living('enemy').length, 'the enemy lived');
    rows.push({ id, kit: !!(MOVES[id].pair && MOVES[id].pair.kit), foes: c.foes, keys: a && a.pc ? a.pc.i + '/' + a.pc.keys.length : '-', secs: +len.toFixed(1), pictures: shown, dmg: c.hp ? 'down' : Math.round(dmg), blows: a ? a.blows.length : 0, sounds: Object.keys(heard).length, bad });
  }
  return rows;
}
