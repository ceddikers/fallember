// What every party move really deals in the engine, every press clean, on an enemy that never acts. A: { lv, n, foe }. Averages over n uses.
// Row: id, Focus, turn cost, damage to its target, damage to the others, and damage for each point of turn cost and for each Focus over a free attack.
async (S, N, A) => {
  const LV = A.lv || 8, n = A.n || 12, out = [];
  const P = { hero: ['mage', 'duelist'], mage: ['mage', 'duelist'], duelist: ['duelist', 'mage'], archer: ['archer', 'healer'], healer: ['healer', 'archer'] };
  const kinds = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  for (let ki = 0; ki < kinds.length; ki++) if (ki % N === S) {
    const k = kinds[ki], T = ARTS[k], L = [KITS[k].basic].concat(T.skills, T.ults, k === 'archer' ? Object.keys(MOVES).filter(id => MOVES[id].lore) : []);
    let basic = 0;
    for (const id of [...new Set(L)]) {
      const m = MOVES[id]; if (!m) continue; let D = 0, O = 0, t = 0, used = 0, extra = {};
      for (let s = 1; s <= n; s++) {
        Bank.story.beatShell = true; AU.run({ act: 1, area: 2, lv: LV, party: P[k], arts: T.ults.includes(id) ? { [k]: { skills: T.skills.slice(0, 2), ult: id, v: T.v } } : T.skills.includes(id) ? { [k]: { skills: [id], ult: T.ults[0], left: T.skills.filter(q => q !== id), v: T.v } } : {} }); if (m.lore) KITS.archer.lore = [id]; Coach.holds = () => false; App.live = false; App.auto = false;
        Run.s.seed = s * 7; const F = AU.start({ name: 'bag', kinds: ['tusker', 'tusker', 'tusker'], calm: true }, 'fight'); F.firstTry = null;
        for (const u of F.units) { if (u.side === 'enemy') { u.next = 1e6; u.hp = u.hpMax = 1e6; u.st = Object.assign({}, u.st, { eva: 0, plate: 0, def: 20, res: 20 }); u.plates = 0; if (A.marks) u.marks = A.marks; } else if (u.kind !== k) u.next = 1e6; else { u.next = 0.01; u.focus = 10; u.chime = 5; u.od = OD_MAX; if (A.heat && 'heat' in u) u.heat = A.heat; } }
        const c = id === KITS[k].basic ? { cmd: 'attack' } : T.ults.includes(id) ? { cmd: 'ult' } : { cmd: m.lore ? 'lore' : 'skill', move: id };
        const foes = F.units.filter(u => u.side === 'enemy'), B = botMake(F, { seed: s, skill: 1, only: Object.assign(m.ally ? { target: F.units.find(u => u.kind === k).id } : { target: foes[0].id }, c) });
        const me = F.units.find(u => u.kind === k); let began = 0, guard = 0, n0 = me.next;
        while (guard++ < 6000) { if (F.phase === 'menu' && began) break; if (F.phase === 'menu' && F.turn === me && F.t > 3) { began = F.t; if (!F.choose(B.o.only) ) { extra.no = 1; break; } } else if (F.phase === 'menu') { F.choose({ cmd: 'brace' }); } botStep(B); F.step(); F.events.length = 0; if (began && F.phase !== 'act' && F.t > began + 0.5) break; }
        if (extra.no) break; used++; D += 1e6 - foes[0].hp; O += (1e6 - foes[1].hp) + (1e6 - foes[2].hp); t += F.t - began; if (foes[0].marks) extra.marks = foes[0].marks; for (const f in foes[0].fx || {}) extra[f] = (foes[0].fx[f].k || 1) + 'x' + foes[0].fx[f].n; if (foes[0].stag) extra.stag = Math.round(foes[0].stag);
      }
      if (!used) { out.push([k, id, 'could not be used']); continue; }
      D /= used; O /= used; if (id === KITS[k].basic) basic = D; const dl = m.delay || 1;
      out.push({ k, id, name: m.name, cost: m.cost || 0, delay: dl, hint: [m.hint, m.note].filter(Boolean).join(' '), one: Math.round(D), others: Math.round(O), sec: +(t / used).toFixed(1), perDelay: Math.round(D / dl), perFocus: m.cost ? Math.round((D - basic * dl) / m.cost) : 0, extra });
    }
  }
  return out;
}
