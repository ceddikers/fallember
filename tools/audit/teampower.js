// The team move against the three ultimates it uses up, on one enemy and on three.   node tools/audit.js tools/audit/teampower.js "" 6
async (S, N, A) => {
  const out = [], n = A.n || 3, sets = [['mage', 'duelist', 'archer', 'healer'], ['mage', 'duelist'], ['archer', 'healer', 'duelist']]; window.TEAM_ON = true;
  const fire = (party, who, team, E, s) => {
    AU.run({ area: 2, act: 1, party, lv: A.lv || 9 }); const F = AU.start({ name: 'Training', kinds: Array(E).fill('tusker'), calm: true }, 'fight'); F.firstTry = null;
    for (const u of F.units) { if (u.side === 'enemy') { u.next = 1e6; u.hp = u.hpMax = 1e6; u.st = Object.assign({}, u.st, { eva: 0, plate: 0, def: 20, res: 20 }); u.plates = 0; } else { u.next = u.kind === who ? 0.01 : 1e5; u.focus = 10; u.od = OD_MAX; } }
    const me = F.units.find(u => u.kind === who), foe = F.units.find(u => u.side === 'enemy'), B = botMake(F, { seed: s, skill: 1, only: { target: foe.id, cmd: 'ult' } }); let a = null, g = 0, k = 0, t0 = 0;
    while (g++ < 9000) {
      if (F.phase === 'menu' && a) break; if (F.phase === 'menu' && F.turn === me) { if (!F.choose(team ? { cmd: 'team', target: foe.id } : B.o.only)) return null; a = F.act; t0 = F.t; }
      if (team && a && a.pc && !a.pc.done && F.t >= a.pc.t0 + 0.14 + k * 0.3 && k < a.pc.keys.length) F.press(a.pc.keys[k++], F.t); if (!team) botStep(B); F.step(); F.events.length = 0; if (a && F.phase !== 'act' && F.t > t0 + 0.5) break;
    }
    return F.units.filter(u => u.side === 'enemy').reduce((x, u) => x + 1e6 - u.hp, 0);
  };
  for (const [i, p] of sets.entries()) for (const E of [1, 3]) {
    if ((i * 2 + (E > 1 ? 1 : 0)) % N !== S) continue; const r = { party: 'hero+' + p.join('+'), foes: E }; let sum = 0; const av = (w, t) => { let v = 0; for (let s = 1; s <= n; s++) v += fire(p, w, t, E, s) || 0; return v / n; };
    for (const w of ['hero', ...p.slice(0, 2)]) { const v = av(w, false); r[w] = Math.round(v); sum += v; } const t = av('hero', true); r.team = Math.round(t); r.three = Math.round(sum); r.ratio = +(t / sum).toFixed(2); out.push(r);
  }
  return out;
}
