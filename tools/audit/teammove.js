// The team move (js/team.js) in the real game page: that it can be picked, what it costs, that it runs to its end, and that the fight comes back as it was.
//   node tools/audit.js tools/audit/teammove.js "" 6
async (S, N, A) => {
  const CASES = [
    { who: ['mage', 'duelist', 'archer', 'healer'], foes: 3, keys: 9 }, { who: ['mage', 'duelist', 'archer', 'healer'], foes: 1, keys: 2, calm: true, hp: 1 }, { who: ['mage', 'archer'], foes: 3, keys: 0 },
    { who: ['duelist', 'healer', 'mage'], foes: 1, keys: 9 }, { who: ['duelist', 'archer'], foes: 2, keys: 3, hp: 900 }, { who: ['archer', 'healer', 'duelist'], foes: 3, keys: 9, auto: true },
  ], rows = []; window.TEAM_ON = true; const heard = {}, play0 = Sfx.play; const broke = {}, emit0 = Sfx.emit; Settings.sound = true; Sfx.play = function (id) { heard[id] = (heard[id] || 0) + 1; return play0.apply(this, arguments); };
  Sfx.emit = function (id) { try { return emit0.apply(this, arguments); } catch (e) { broke[id] = e.message; } };          // (with a real audio context: a sound that throws stops the picture it's played in)
  for (const [n, c] of CASES.entries()) {
    if (n % N !== S) continue; const t0 = performance.now(); Settings.motion = c.calm ? 'reduced' : 'full'; AU.run({ area: 2, act: 1, party: c.who, lv: 9 }); const F = AU.start({ name: 'Training', kinds: Array(c.foes).fill('tusker'), calm: true }, 'fight'); F.firstTry = null;
    const bad = [], check = (ok, why) => { if (!ok) bad.push(why + ' @' + F.t.toFixed(2)); }, front = F.units.filter(u => u.side === 'hero'), bench = (F.bench || []).slice();
    for (const u of F.units) { if (u.side === 'enemy') { u.hp = u.hpMax = c.hp || 1e6; u.st = Object.assign({}, u.st, { eva: 0 }); } u.next = u.kind === 'hero' ? 0.01 : 100; u.od = OD_MAX; u.focus = 10; } View.reset(F); Fx.clear(); for (const k in broke) delete broke[k]; Sfx.attach(new OfflineAudioContext(2, 44100, 44100));
    for (const k in heard) delete heard[k]; let a, field, poses, vis, ported = false, back = false, keys = 0, shown = 0, next = 0, rowsHad = false, opt = null, most = 0, hp0 = 0, slow = 0;
    for (let j = 0; j < 9000; j++) {
      if (!a && F.phase === 'menu' && F.turn.kind === 'hero') {
        View.update(F.t); render(F.t); rowsHad = Menu.rows().some(r => r.id === 'team'); check(rowsHad, 'no row in the menu'); if (c.auto) { { const L = autoOptions(F), i = L.findIndex(o => o.cmd === 'team'); opt = [L[0].cmd + ' ' + Math.round(L[0].v), i < 0 ? 'team not offered' : 'team is number ' + (i + 1) + ', ' + Math.round(L[i].v)]; } }
        const foe = F.living('enemy')[0]; hp0 = F.living('enemy').reduce((s, u) => s + u.hp, 0); check(F.choose({ cmd: 'team', target: foe.id }), 'choose refused'); a = F.act; if (!a) { bad.push('no act'); break; } check(!!a.pc, 'no key string'); check(front.every(u => u.od < OD_MAX), 'rings not spent'); check(bench.every(u => (u.od || 0) >= 0), 'bench'); field = Stage.field; poses = F.units.map(u => [u.x, u.y]); vis = View.vis.length;
        const w0 = performance.now(); while (!Knight.ready() && performance.now() - w0 < 60000) await new Promise(r => setTimeout(r, 30)); check(Knight.ready(), 'knight never painted'); slow = Math.round(performance.now() - w0);
      }
      if (a && a.pc && !a.pc.done && F.t >= a.pc.t0 + 0.14 + keys * 0.3 && keys < Math.min(c.keys, a.pc.keys.length)) F.press(a.pc.keys[keys++], F.t);
      F.step(); App.wall = App.uiT = F.t; View.update(F.t); if (!a) continue; const s = PairScene.S; if (s && s.ported) ported = true; if (s && s.returned) { back = true; }
      if (F.t >= next) { render(F.t); shown++; for (const v of View.vis) if (!Number.isFinite(v.x + v.y + (v.lift || 0))) { check(false, 'coordinates ' + v.u.kind); break; } most = Math.max(most, View.vis.length); next = F.t + 0.3; } if (F.act !== a) break;
    }
    const len = a ? F.t - a.t0 : 0, dmg = hp0 - F.units.filter(u => u.side === 'enemy').reduce((s, u) => s + Math.max(0, u.hp), 0); for (let j = 0; j < 90; j++) { F.step(); View.update(F.t); } render(F.t);
    check(ported && back, 'the scene did not come and go'); const mute = Object.keys(heard).filter(k => !SOUNDS[k]), own = Object.keys(heard).filter(k => /^ofu/.test(k)).length; check(own > 5, 'its own sounds never ran: ' + own); check(!mute.length, 'no such sound: ' + mute.join(' ')); check(!Object.keys(broke).length, 'sounds that throw: ' + JSON.stringify(broke)); check(field === Stage.field, 'the place was not put back'); check(F.units.every((u, k) => poses[k] && u.x === poses[k][0] && u.y === poses[k][1]), 'places: ' + F.units.map((u, k) => u.kind + ' ' + [u.x, u.y] + '/' + poses[k]).join(' '));
    check(!View.vis.some(v => v.ofu), 'someone from the bench stayed'); check((F.bench || []).length === bench.length, 'bench changed'); check(F.teamUsed && !OFT.here(F), 'can be used twice'); if (!c.hp) check(dmg > 0, 'no damage'); if (c.keys >= 5) check(a && a.pc.i === a.pc.keys.length, 'keys ' + (a && a.pc.i));
    rows.push({ who: 'hero+' + c.who.join('+'), foes: c.foes, keys: a && a.pc ? a.pc.i + '/' + a.pc.keys.length : '-', secs: +len.toFixed(1), pictures: shown, dmg: c.hp ? 'all ' + F.living('enemy').length + ' left' : Math.round(dmg), blows: a ? a.blows.length : 0, waited: slow, auto: opt, took: Math.round((performance.now() - t0) / 1000), bad });
  }
  return rows;
}
