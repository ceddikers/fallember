// What each boon is worth: the same fights with and without it. A: { n: fights per scenario, skill, only: [ids], lv: level of the boon }
// Row: [id, tier, kind, change in score, change in fight seconds, times its icon popped a fight, won] (score: AU.score, over three places in the game)
async (S, N, A) => {
  const n = A.n || 30, skill = A.skill || 0.6, SC = [
    { name: 'a1', set: p => ({ act: 3, area: 1, party: p.slice(0, 2), bench: [] }), enc: () => ACTS[3].enc.elite[0], kind: 'elite' },
    { name: 'a2 common', set: p => ({ act: 2, area: 2, party: p.slice(0, 2), bench: p.slice(2) }), enc: () => ACTS[5].enc.late[1] || ACTS[5].enc.late[0], kind: 'fight' },
    { name: 'a2 elite', set: p => ({ act: 2, area: 2, party: p.slice(0, 2), bench: p.slice(2) }), enc: () => ACTS[5].enc.elite[0], kind: 'elite' }];
  const P1 = ['mage', 'duelist', 'archer', 'healer'], P2 = ['archer', 'healer', 'mage', 'duelist'];
  const play = (boons, P) => { let sc = 0, t = 0, won = 0, m = 0, fired = {}, dmg = {}; for (const C of SC) { AU.run(Object.assign(C.set(P), { boons })); for (let i = 1; i <= n; i++) { const r = AU.fight(C.enc(), C.kind, i * 13 + 5, skill); sc += AU.score(r); t += r.t; won += r.won; m++; for (const k in r.fired) fired[k] = (fired[k] || 0) + r.fired[k]; for (const k in r.dmg) dmg[k] = (dmg[k] || 0) + r.dmg[k]; } } return { sc: sc / m, t: t / m, won: won / m, m, fired, dmg }; };
  let ids = Object.keys(BOONS).filter(id => !BOONS[id].gone && (BOONS[id].mod && Object.keys(BOONS[id].mod).length || BOONS[id].stat || BOONS[id].all || (BOONS[id].run && (BOONS[id].run.foeHp || BOONS[id].run.hpCut || BOONS[id].run.bossRing))));
  if (A.only) ids = ids.filter(id => A.only.includes(id));
  const jobs = [['base1', P1], ['base2', P2]].concat(ids.map(id => [id, BOONS[id].for === 'archer' || BOONS[id].for === 'healer' || (BOONS[id].pair && !BOONS[id].pair.includes('mage')) ? P2 : P1])), out = [];
  for (let j = 0; j < jobs.length; j++) if (j % N === S) {
    const [id, P] = jobs[j], base = /^base/.test(id), B = BOONS[id], lv = Math.min(A.lv || 1, base ? 1 : boonMax(id));
    const E = base ? [] : [].concat(...Array(lv).fill([B.party ? id : id + '@' + (B.any ? A.who || 'hero' : [].concat(B.for || 'hero')[0])]));
    const r = play(E, P); out.push({ id, P: P === P1 ? 1 : 2, tier: base ? 0 : B.tier || 1, kind: base ? '' : B.any ? 'any' : B.party ? 'party' : B.for || 'own', sc: r.sc, t: r.t, won: r.won, pops: Object.fromEntries(Object.entries(r.fired).map(([k, v]) => [k, +(v / r.m).toFixed(2)])), dmg: Object.fromEntries(Object.entries(r.dmg).map(([k, v]) => [k, Math.round(v / r.m)])) });
  }
  return out;
}
