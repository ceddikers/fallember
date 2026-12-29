// Does the aim card tell the truth? Every party move, every press clean and lucky crits off, against what js/foresee.js said it would do. A: { lv, who }.
// Each is played plain, and again with the fighter's own gauge up (Marks, Heat, Steady, Resonance), Kindled, and with Echoes held.
async (S, N, A) => {
  const LV = A.lv || 12, out = [], P = { hero: ['mage', 'duelist'], mage: ['mage', 'duelist'], duelist: ['duelist', 'mage'], archer: ['archer', 'healer'], healer: ['healer', 'archer'] };
  const jobs = []; for (const k in P) { if (A.who && A.who !== k) continue; const T = ARTS[k]; for (const id of new Set([KITS[k].basic].concat(T.skills, T.ults, k === 'archer' ? Object.keys(MOVES).filter(i => MOVES[i].lore) : []))) for (const how of ['plain', 'gauge', 'kindle'].concat(k === 'mage' ? ['echo'] : [])) jobs.push([k, id, how]); }
  for (let i = S; i < jobs.length; i += N) {
    const [k, id, how] = jobs[i], T = ARTS[k], m = MOVES[id]; if (!m) continue; let said = null, got = 0, n = 0;
    for (let s = 1; s <= 4; s++) {
      Bank.story.beatShell = true; AU.run({ act: 1, area: 2, lv: LV, party: P[k], arts: T.ults.includes(id) ? { [k]: { skills: T.skills.slice(0, 2), ult: id, v: T.v } } : T.skills.includes(id) ? { [k]: { skills: [id], ult: T.ults[0], left: T.skills.filter(q => q !== id), v: T.v } } : undefined });
      if (m.lore) KITS.archer.lore = [id]; if (T.ults.includes(id)) KITS[k].ult = id; else if (T.skills.includes(id)) KITS[k].skills = [id];
      Run.s.seed = s * 7; const F = AU.start({ name: 'bag', kinds: ['tusker', 'tusker', 'tusker'], calm: true }, 'fight'); F.firstTry = null;
      const foes = F.units.filter(u => u.side === 'enemy'), me = F.units.find(u => u.kind === k), al = F.units.filter(u => u.side === 'hero');
      for (const u of F.units) { if (u.side === 'enemy') { u.next = 1e6; u.hp = u.hpMax = 1e6; u.st = Object.assign({}, u.st, { eva: 0, plate: 0, def: 20, res: 20 }); u.plates = 0; } else if (u !== me) { u.next = 1e6; } else { u.next = 0.01; u.focus = u.focusMax || 9; u.od = OD_MAX; u.st = Object.assign({}, u.st, { crit: 0 }); u.critLuck = 0; u.luck = -99; if (u.chimeMax) u.chime = how === 'gauge' ? u.chimeMax : Math.max(m.resCost || 0, 0); if (how === 'gauge') { if (u.heatMax) u.heat = u.heatMax; if (u.steadyMax) u.steady = 3; } if (how === 'kindle') u.kindled = 3; if (how === 'echo') u.echoes = ['fire', 'frost', 'storm'].slice(0, u.echoMax); } }
      if (how === 'gauge' && k === 'duelist') foes[0].marks = 5; const tgt = m.ally ? al.find(u => u !== me) || me : foes[0]; if (m.ally || m.party) for (const u of al) { u.hpMax = 1e6; u.hp = 10; }
      const c = id === KITS[k].basic ? { cmd: 'attack' } : T.ults.includes(id) ? { cmd: 'ult' } : { cmd: m.lore ? 'lore' : 'skill', move: id }, B = botMake(F, { seed: s, skill: 1, only: Object.assign({ target: tgt }, c) }); let began = 0, guard = 0, h0 = 0;
      while (guard++ < 6000) { if (F.phase === 'menu' && began) break; if (F.phase === 'menu' && F.turn === me && F.t > 3) { began = F.t; if (how === 'kindle') me.kindled = 3; const sv = App.F; App.F = F; said = Menu.predict(m, tgt); App.F = sv; h0 = tgt.hp; if (!F.choose(Object.assign({ target: tgt.id }, c))) { said = null; break; } } else if (F.phase === 'menu') F.choose({ cmd: 'brace' }); botStep(B); F.step(); F.events.length = 0; if (began && F.phase !== 'act' && F.t > began + 0.4) break; }
      if (!said) break;
      // Wards replace the shield on each ally. The HP bar doesn't move.
      if (id === 'stoneWard' || id === 'shellWard') {
        const ward = tgt.ward?.n;
        if (!ward || F.living('hero').some(h => h.ward?.n !== ward || h.ward.by !== me.id)) throw Error('Missing ward ' + id);
        got += ward;
      } else got += Math.abs(tgt.hp - h0);
      n++;
    }
    if (!said) { out.push([k, id, how, 'could not be used']); continue; } got = Math.round(got / n); const mid = (said[0] + said[1]) / 2, off = mid || got ? Math.round((mid - got) / Math.max(1, got) * 100) : 0;
    out.push([k, id, how, said.join('-'), got, off + '%', Math.abs(off) > 9 ? 'OFF' : '']);
  }
  return out;
}
