// What each piece of gear's effect is worth: the same fights with the piece, and with the piece's stats but not its effect.
// A: { n: fights per scenario, skill, only: [ids], lv: temper level }. Row: { id, slot, rar, who, d: change in score from the effect,
// st: score with the stats alone, base: score with starting gear, dt: change in fight seconds, pops: times its effect fired a fight }
async (S, N, A) => {
  const n = A.n || 12, skill = A.skill || 0.6, lv = A.lv || 0, SC = [
    { set: p => ({ act: 3, area: 1, party: p.slice(0, 2), bench: [] }), enc: () => ACTS[3].enc.elite[0], kind: 'elite' },
    { set: p => ({ act: 2, area: 2, party: p.slice(0, 2), bench: p.slice(2) }), enc: () => ACTS[5].enc.late[1] || ACTS[5].enc.late[0], kind: 'fight' },
    { set: p => ({ act: 2, area: 2, party: p.slice(0, 2), bench: p.slice(2) }), enc: () => ACTS[5].enc.elite[0], kind: 'elite' }];
  const P1 = ['mage', 'duelist', 'archer', 'healer'], P2 = ['archer', 'healer', 'mage', 'duelist'], X = ['weapon', 'armor', 'charm'];
  const play = (id, P) => { let sc = 0, t = 0, won = 0, m = 0; const fired = {}; for (const C of SC) { const o = C.set(P); if (id) { const G = GEAR[id], w = G.who || 'hero'; o.gear = { [w]: X.map(s => (s === G.slot ? { id, lv } : { id: 'base_' + w + '_' + s, lv: 0 })) }; } AU.run(o); for (let i = 1; i <= n; i++) { const r = AU.fight(C.enc(), C.kind, i * 13 + 5, skill); sc += AU.score(r); t += r.t; won += r.won; m++; for (const k in r.fired) fired[k] = (fired[k] || 0) + r.fired[k]; } } return { sc: sc / m, t: t / m, won: won / m, m, fired }; };
  let ids = Object.keys(GEAR).filter(id => GEAR[id].fx && !/^base_/.test(id)); if (A.only) ids = ids.filter(id => A.only.includes(id));
  const out = [], b = {};
  for (let j = 0; j < ids.length; j++) if (j % N === S) {
    const id = ids[j], G = GEAR[id], P = G.who === 'archer' || G.who === 'healer' ? P2 : P1, k = P === P1 ? 1 : 2; b[k] = b[k] || play(null, P);
    const a = play(id, P), fx = G.fx, fx5 = G.fx5; G.fx = {}; if (fx5) G.fx5 = {}; const c = play(id, P); G.fx = fx; if (fx5) G.fx5 = fx5;
    out.push({ id, slot: G.slot, rar: G.rar, who: G.who || 'any', d: +(a.sc - c.sc).toFixed(3), st: +(c.sc - b[k].sc).toFixed(3), base: +b[k].sc.toFixed(3), dt: +(a.t - c.t).toFixed(1), pops: Object.fromEntries(Object.entries(a.fired).filter(([q]) => q in fx).map(([q, v]) => [q, +(v / a.m).toFixed(2)])) });
  }
  return out;
}
