'use strict';
// THE MAGISTRATE, the rest of his fight (docs/plan/56-three-more-secret-bosses.md, section 4, step 16). The laws and his plain
// moves: magistrate-moves.js (loaded first). What is drawn and heard: magistrate2-fx.js.
//
//   OBJECTION     His stagger bar fills and he is not dazed like other foes. He sits down on his tablets (mjObject), and the party
//                 writes him a law: a pick of three (F.mjPick, the menu in the middle of his fight). It binds only him (F.mjWrits).
//                 A Sentence that was on its way is dropped.
//     half    He Hits for Half       his attacks do half damage, for his next two turns
//     double  He Takes Double        for two rounds
//     rest    He Loses a Turn        his laws come down, and nothing can be broken until he is up again
//     nolaw   No New Laws            his laws come down, and his next turn puts none up
//     pardon  No Sentences           the party may break any law for two rounds
//   HOW MANY LAWS  One a round. After the Final Ruling two. Under a quarter of his health one of last round's stays up beside the
//                 two new ones, so there are three.
//   FINAL RULING  mjRuling, once, on his first turn at half health or less. He strikes the floor three times and the court comes back:
//                 pillars, the gallery, and the high bench under him. Three laws go up. Then each time he strikes the bench the
//                 court's own great maul drops on one of them, its shadow first: each of them once in any order, and one more for
//                 whoever has broken the most laws.

const MJ_WRITS = {
  half: { name: 'He Hits for Half', short: 'His attacks do half damage for his next two turns.', full: 'The party wrote this law. The Magistrate\'s attacks do half damage for his next two turns.', n: 2 },
  double: { name: 'He Takes Double', short: 'He takes double damage for two rounds.', full: 'The party wrote this law. The Magistrate takes double damage for two rounds.', n: 2 },
  rest: { name: 'He Loses a Turn', short: 'He loses his next turn. His laws come down until he gets up.', full: 'The party wrote this law. The Magistrate loses his next turn. His laws come down, and he cannot sentence anyone until he gets up.', n: 1 },
  nolaw: { name: 'No New Laws', short: 'His laws come down. His next turn adds no new law.', full: 'The party wrote this law. Every one of his laws comes down, and he cannot put up a new one on his next turn.', n: 1 },
  pardon: { name: 'No Sentences', short: 'For two rounds, breaking a law brings no sentence.', full: 'The party wrote this law. For two rounds the party can break any law, and he cannot sentence anyone for it.', n: 2 },
};
const MJ_WRIT_IDS = Object.keys(MJ_WRITS);
const mjWrit = (F, id) => (F && F.mjWrits && F.mjWrits.find(W => W.writ === id)) || null;
function mjWritOff(F, q) { const G = (F.mjWrits || []).filter(q); if (!G.length) return; F.mjWrits = F.mjWrits.filter(W => !G.includes(W)); F.mjOlds = (F.mjOlds || []).concat(G.map(W => Object.assign({}, W, { t1: F.t }))); }

// ---------------------------------------------------------------- poses
if (typeof mjPoseAdd === 'function') {
  const A = (n, o) => mjPoseAdd(n, o), G = MJ_POSES.aGrip;
  // thrown back by it; sat with his brow in his hand; a hand back on the maul to get up
  A('jHit', Object.assign({}, MJ_POSES.hurt, { lean: -7, tip: -20, drop: 3 }));
  A('mjObj', Object.assign({}, G, { lEx: 9, lEy: -25, lHx: 9, lHy: -38, lean: 8, tip: 20, drop: 6, face: 3, two: 0, bo: 0 }));
  A('jGrip', Object.assign({}, G));
  // FINAL RULING: the maul up over him in both hands, the last lean back, and down on the bench at his feet
  A('gUp', Object.assign({}, MJ_POSES.oLift, { adv: 0, lt: 1 })); A('gUp2', Object.assign({}, MJ_POSES.oHang2, { adv: 0, lt: 1 }));
  A('gBang', mjAim(Object.assign({}, MJ_POSES.oDown, { adv: 0, lt: 1, face: 0, ff: 12, fb: -11, drop: 6, lean: 7 }), 27, -6));
  A('gRead', Object.assign({}, MJ_POSES.lLook, { lt: 1 }));
}

// ---------------------------------------------------------------- the two moves
const MJ_RUL = { hits: [0.75, 1.45, 2.15], rise: 0.9, laws: 3.2, first: 5.7, down: 1.15, high: 46, drop: 0.26 };          // (when he strikes the floor; how long the bench takes; the laws; the first great blow; after the last, when the bench sinks; how high; his bang to its landing)
MJ_BEATS.mjRuling = [[0.95, 1.5], [1.5, 0.78], [0.78, 1.1]];
// how high the bench holds him, 0 to 1
function mjBenchUp(F, t) { const C = F && F.mjCourt; if (!C || C.t3 == null) return 0; const s = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, u = s((t - C.t3 - 0.1) / MJ_RUL.rise); return C.down != null ? u * (1 - s((t - C.down) / 0.9)) : u; }
function mjRulingPlan(F, a) {
  const u = a.actor, m = u.mem, R = m.mjRest, up = R || m.mjSat ? mjGetUp(a, R && R.out, m.mjSat) : null, s = a.mjS = up ? up.s : 0, K = up ? up.K.slice() : [], G = mjBeat(F, a), n = Math.max(1, new Set(a.blows.map(b => b.tgt)).size);
  m.mjRest = null; m.mjSat = false; mjFreeDock(F);
  for (const h of MJ_RUL.hits) K.push([s + h - 0.24, 'lLift', 0.36], [s + h, 'lDown', 0.13, 'in'], [s + h + 0.1, 'lDown', 0]);
  K.push([s + 2.75, 'idle', 0.3], [s + 3.1, 'gRead', 0.3], [s + 4.55, 'gRead', 0], [s + MJ_RUL.first - 0.62, 'gUp', 0.42], [s + MJ_RUL.first - 0.38, 'gUp2', 0.24]);
  // one for each of them, in the order the engine drew, and the last for whoever broke the most
  const on = [...new Set(a.blows.map(b => b.tgt))], most = Math.max(0, ...on.map(h => F.mjCount[h.id] || 0)), worst = on.filter(h => (F.mjCount[h.id] || 0) === most), last = worst[Math.floor(F.rng() * worst.length)];
  const B = a.blows.slice(0, n).concat(a.blows[a.blows.length - 1]); let L = a.t0 + s + MJ_RUL.first;
  B.forEach((b, i) => {
    const end = i === B.length - 1, gap = i === n - 1 ? 1.75 : G[i] || 1; b.i = i; b.L = L; b.tgt = end ? last : on[i]; b.L0 = L;
    const to = end ? [] : gap > 0.95 ? [[gap - 0.62, 'gUp', Math.min(0.5, gap - 0.75)], [gap - 0.38, 'gUp2', 0.24]] : [[gap - 0.38, 'gUp2', gap - 0.5]];
    b.def = Object.assign({}, end ? a.move.blows[3] : b.def, { keys: [[-MJ_RUL.drop, 'gBang', 0.1, 'in'], [0, 'gBang', 0], [0.1, 'gBang', 0], ...to] }); L += gap;
  });
  a.blows = B; a.target = B[0].tgt; a.move = Object.assign({}, a.move, { lead: K }); a.mjRul = m.mjRul || []; a.mjLast = last;
}
Object.assign(MOVES, {
  mjObject: {
    name: 'Objection', who: 'magistrate', hint: 'Write the next law. Only he must obey it', ranged: true, bare: true, blows: [], delay: 1, stance: 'mjObj', noName: true,
    prep(F, a) {
      const m = a.actor.mem, sat = !!(m.mjRest || m.mjSat); m.mjRest = null; m.mjSat = true; a.mjFromSeat = sat;
      if (sat) a.move = Object.assign({}, a.move, { lead: [[0.14, 'aGrip', 0.12, 'out'], [0.4, 'aGrip', 0], [0.75, 'mjObj', 0.35]], end: 0.95 });
    },
    lead: [[0.14, 'jHit', 0.12, 'out'], [0.4, 'jHit', 0], [0.7, 'rA', 0.28], [0.9, 'rB', 0.2], [1.1, 'rC', 0.2], [1.5, 'aGrip', 0.38], [1.85, 'mjObj', 0.34]], tail: [], end: 2.0,
  },
  mjRuling: {
    name: 'Final Ruling', who: 'magistrate', ranged: true, delay: 1.3, spread: 'row', mix: true, plan: mjRulingPlan,
    lead: [[0.5, 'lLift', 0.4], [0.75, 'lDown', 0.14, 'in']],
    blows: [0, 1, 2, 3].map(i => ({ at: 5.7 + i, input: 'guard', wt: i > 2 ? 14 : 10, str: i > 2 ? 0.86 : 0.76, big: true, mj: 'gavel', keys: [[0, 'gBang', 0.1, 'in']] })),
    tail: [[0.5, 'gBang', 0], [0.95, 'gRead', 0.4], [2.1, 'idle', 0.4]], end: 2.3,
  },
});
KITS.magistrate.moves.push('mjObject', 'mjRuling');

// ---------------------------------------------------------------- how many laws, and which
mjPlan = function (F, u) {
  const m = u.mem, force = F.mjForce ? [].concat(F.mjForce) : [];
  if (mjWrit(F, 'nolaw')) return { add: [], keep: [] };
  // (his ruling falls on every one of them, so it can't come under One Voice or Plain Arms)
  if (!m.mjFinal && (u.hp <= u.hpMax / 2 || F.mjTry === 'mjRuling')) { m.mjFinal = true; m.mjRul = mjPickLaws(F, u, 3, [], ['voice', 'plain']); return { ruling: true, add: m.mjRul, keep: [] }; }
  const n = m.mjFinal ? 2 : 1, K = n > 1 && u.hp <= u.hpMax / 4 ? F.mjLaws.filter(L => !L.kept && mjMay(F, u, [L.id]).length).slice(0, 1) : [], keep = K.map(L => L.id);
  for (const L of K) L.kept = true;
  return { add: force.length ? force : mjPickLaws(F, u, n, keep), keep };
};
// nothing is against the law while he can't sentence anyone for it
{
  const ag0 = mjAgainst; mjAgainst = function (F, u, q) { if (F && F.mjWrits && F.mjWrits.length) { const e = mjOf(F); if (mjWrit(F, 'pardon') || (e && mjWrit(F, 'rest'))) return ''; } return ag0(F, u, q); };
}

// ---------------------------------------------------------------- Objection: the daze turned into a pick of three
function mjObjects(F, u, by) {
  u.broken = false; u.skip = false; u.stag = u.stagMax; u.stance = u.mem.mjRest ? (u.mem.mjRest.out ? 'mjNoBook' : 'mjRecess') : u.mem.mjSat ? 'mjObj' : u.stance;
  if (!F.mjObj) F.mjObj = { by };
}
function mjWriteLaw(F, id) {
  const u = mjOf(F), W = MJ_WRITS[id]; F.mjPick = null; if (!u || !W) return;
  if (id === 'rest' || id === 'nolaw') mjDown(F, () => true);
  F.mjWrits.push({ id: 'w:' + id, writ: id, n: W.n + (id !== 'rest' && F.mods && F.mods.brokeMore ? 1 : 0), t0: F.t + 0.1 }); if (id === 'rest') u.skip = 1;
  fightEmit(F, 'mjWrit', { unit: u, writ: id });
}
{
  const cf = fightUpdate;
  fightUpdate = function (F) {
    const u = F.mjLaws && mjOf(F);
    if (u && u.broken) mjObjects(F, u, F.act && F.act.actor.side === 'hero' ? F.act.actor : null);          // (however it was filled)
    const a = F.act;
    if (u && a && a.id === 'mjRuling') {
      const s = F.t - a.t0 - a.mjS, C = F.mjCourt || (F.mjCourt = {}), H = MJ_RUL.hits;
      if (C.t1 == null && s >= H[0]) { C.t1 = F.t; mjDown(F, () => true); } if (C.t2 == null && s >= H[1]) C.t2 = F.t; if (C.t3 == null && s >= H[2]) C.t3 = F.t;
      if (!a.mjShown && s >= MJ_RUL.laws) { a.mjShown = true; mjPut(F, u, a.mjRul); }
      const L = a.blows[a.blows.length - 1].L; if (C.down == null && F.t >= L + MJ_RUL.down) C.down = F.t;
    }
    return cf(F);
  };
  const em = fightEmit;
  fightEmit = function (F, type, d) {
    const u = F.mjLaws && mjOf(F);
    if (u) {
      if (u.broken && (type === 'land' || type === 'lens' || type === 'boon')) mjObjects(F, u, d.act && d.act.actor.side === 'hero' ? d.act.actor : d.act && d.act.target && d.act.target.side === 'hero' ? d.act.target : null);
      if (d && F.mjObj) { if (d.broke === u) d.broke = null; for (const L of [d.splash, d.hits]) if (Array.isArray(L)) for (const q of L) if (q && q.unit === u) q.broke = false; }
      if (type === 'lost' && d.unit === u && mjWrit(F, 'rest')) { d.why = 'rest'; mjWritOff(F, W => W.writ === 'rest'); }
    }
    return em(F, type, d);
  };
  const nt = fightNextTurn;
  fightNextTurn = function (F) {
    const u = F.mjLaws && mjOf(F);
    if (u && F.mjObj && !fxHelpless(u)) {
      const by = F.mjObj.by; F.mjObj = null; F.mjDue = null; F.mjPicker = by && !by.down && F.units.includes(by) ? by : F.living('hero')[0];
      u.skip = false; F.turn = u; fightStart(F, u, 'mjObject', F.mjPicker); F.act.free = F.act.hasted = true; return;
    }
    if (F.mjDue && u && (mjWrit(F, 'pardon') || mjWrit(F, 'rest'))) F.mjDue = null;
    return nt(F);
  };
  const en = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; en(F);
    // (his turns are what his writs last: the law he puts up first, a Sentence and sitting down are not turns)
    if (a && F.mjWrits && F.mjWrits.length && mjIs(u) && !['mjLaw', 'mjSentence', 'mjObject'].includes(a.id)) { for (const W of F.mjWrits) if (W.writ !== 'rest') W.n--; mjWritOff(F, W => W.writ !== 'rest' && W.n <= 0); }
    if (!a || a.id !== 'mjObject' || F.over) return;
    u.stag = 0; u.stagMax0 = u.stagMax0 || u.stagMax; u.dazes = (u.dazes || 0) + 1; u.stagMax = Math.round(u.stagMax0 * (1 + STAG_GROW * u.dazes));          // (harder to fill each time, like a daze)
    const L = MJ_WRIT_IDS.filter(id => !mjWrit(F, id)), ids = []; while (ids.length < 3 && L.length) ids.push(L.splice(Math.floor(F.rng() * L.length), 1)[0]);
    const H = F.living('hero'); F.mjPick = { ids: MJ_WRIT_IDS.filter(id => ids.includes(id)), t0: F.t }; F.turn = H.includes(F.mjPicker) ? F.mjPicker : H[0]; F.phase = 'menu';
  };
  const dm = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    const F = MJ_NOW, k = !F || !F.mjWrits || !F.mjWrits.length ? 1 : mjIs(from) && mjWrit(F, 'half') ? 0.5 : mjIs(to) && mjWrit(F, 'double') && !(to.mem && to.mem.mjRest && to.mem.mjRest.out) ? 2 : 1;          // (double never stacks with the lost book)
    return dm(from, to, d, m, k === 1 ? mul : (mul == null ? 1 : mul) * k, K);
  };
  const mk = makeFight;
  makeFight = function (def, o) {
    const F = mk(def, o); MJ_NOW = F.mjLaws ? F : null; if (!F.mjLaws) return F;
    const ch = F.choose, sw = F.swap, st = F.step;
    F.choose = c => { if (!F.mjPick) return c && c.cmd === 'mjWrit' ? false : ch(c); if (!c || c.cmd !== 'mjWrit' || !F.mjPick.ids.includes(c.id)) return false; F.inputs.push([F.t, 'mjWrit', c.id]); mjWriteLaw(F, c.id); F.phase = 'gap'; F.gapT = F.t + 1.5; return true; };
    F.swap = (p, q) => (F.mjPick ? false : sw(p, q));
    if (st) F.step = function () { MJ_NOW = F; return st.apply(F, arguments); };
    return F;
  };
}
var MJ_NOW = null;          // (the fight being played, for the damage sum, which isn't told)

// ---------------------------------------------------------------- the auto-battle's pick
function mjWritBest(F) {
  const H = F.living('hero'), low = Math.min(...H.map(h => h.hp / h.hpMax)), v = { double: 3, rest: 2.1, half: low < 0.45 ? 3.6 : 1.8, pardon: F.mjLaws.length > 1 ? 2 : 1.2, nolaw: 1.4 + 0.3 * F.mjLaws.length };
  return F.mjPick.ids.slice().sort((a, b) => v[b] - v[a])[0];
}
{
  const on = mjAutoOn; let done = false;
  mjAutoOn = function () {
    on(); if (done || typeof autoChoose !== 'function') return; done = true;
    const ac = autoChoose; autoChoose = function (F) { if (F.mjPick) { const id = mjWritBest(F); return F.choose({ cmd: 'mjWrit', id }) ? { cmd: 'mjWrit', id } : null; } return ac(F); };
    const bc = botChoose; botChoose = function (B) { return B.F.mjPick ? B.F.choose({ cmd: 'mjWrit', id: mjWritBest(B.F) }) : bc(B); };
  };
}

// ---------------------------------------------------------------- icons and notes
if (typeof GLOSSARY !== 'undefined') for (const id of MJ_WRIT_IDS) { const g = { id: 'mjWrit_' + id, name: 'Party Law: ' + MJ_WRITS[id].name, icon: 'mjWrit_' + id, short: MJ_WRITS[id].short, full: MJ_WRITS[id].full }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (mjIs(u) && !u.down) for (const W of F.mjWrits || []) add('mjWrit_' + W.writ, W.writ === 'rest' ? 0 : W.n); }; }
function mjWritIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.mjWrit_half) return;
  const pal = { r: '#e8603a', R: '#ffb07a', d: '#8a3020', p: '#e2d6ba', P: '#fff6e0', s: '#544f4a' }, put = (id, rows) => { STATUS_ART['mjWrit_' + id] = { pal, rows }; };
  put('half', ['.ppp...', '.pPp.rr', '.ppp.r.', '..s....', '..s....', '..s.rrr', '..s....']); put('double', ['r..r..r', '.r.r.r.', '..RRR..', 'rrRPRrr', '..RRR..', '.r.r.r.', 'r..r..r']);
  put('rest', ['.....rr', '......r', '..rrrrr', '..r....', '.p.....', 'ppppppp', 'p.....p']); put('nolaw', ['r.ppp.r', '.rpppr.', '.prprp.', '.pprpp.', '.prprp.', '.rpppr.', 'r.ppp.r']); put('pardon', ['.ppp...', 'p...p..', 'p......', 'ppppp..', 'prrrp..', 'pprpp..', 'ppppp..']);
}
mjWritIcons(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mjWritIcons);
