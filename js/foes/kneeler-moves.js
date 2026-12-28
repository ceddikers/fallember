'use strict';
// THE KNEELING ONE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with knl.
//
// She kneels on water like glass with her eyes shut, and her sword's never out. The one in the water under her is standing up, and hers is.
//
// HER RULE: SHE ONLY EVER ANSWERS.
//   - On her own turns she does nothing (knlKneel). Any move of yours that hurts her gets one cut back at whoever did it, as soon as they're home (knlAnswer), and it isn't her turn: that stays where it was.
//     The one in the water gets up as she's hit (u.knlBy), so there's always something to see coming. Under half health there are two cuts, and the second's for somebody else (knlTwo).
//   - If nobody has hurt her for KNL_WAIT of her turns, she stands up (knlStand). Standing she takes half as much again and answers nothing. Her next turn is FIVE, and that puts her back on her knees.
//   - If her stagger breaks while she's standing she's back on her knees, and there's no FIVE.
//   u.knlUp: standing. u.knlN: how many of her turns in a row nobody had hurt her. u.knlHit: somebody has since the last one. u.knlBy: who she's about to answer.
//
//   knlAnswer  Answer         a cut back out of the water                                     1
//   knlTwo     Two Answers    one at each end                                                 2
//   knlStand   Stands Up      no hit
//   knlFive    FIVE           one inch of the sword, one white line, nothing. Then the sea opens in five places     5, wild, the waits all different
const KNL_WAIT = 2, KNL_OPEN = 1.5, KNL_LOW = 0.5, knlIs = u => !!u && u.kind === 'kneeler';
const KNL_BT = {
  knlAnswer: [0.62, 0.8, 1.06], knlTwo: [[0.62, 0.46], [0.66, 0.84], [0.95, 0.36], [0.8, 0.62]],
  // each cut, counted from the white line
  knlFive: [[0.95, 1.35, 2.1, 2.4, 3.4], [0.95, 1.7, 2.02, 2.85, 3.18], [1.35, 1.65, 2.45, 2.95, 3.75], [1.1, 1.8, 2.5, 2.8, 3.95]],
};
// when things happen in FIVE: the sea's gone flat, her thumb, the line
const KNL_FV = { flat: 0.7, th: 1.5, line: 1.62, shut: 1.35 };
const knlB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 9, str: 0.7, big: true, ranged: true }, def));
const knlSf = o => Object.assign({ P: [[0, o.x, 0]], fl: [[0, 1]], home: null }, o);
// what comes after the last hit is hung on the last hit
function knlAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }

// ANSWER. She doesn't move. Her thumb does, and the one in the water has already cut
function knlAnswerPlan(F, a) {
  const h = sfkOne(a), T = jgBeat(F, a, KNL_BT.knlAnswer), K = [[0.22, 'aA', 0.22], [T - 0.1, 'aA', 0], [T - 0.03, 'aB', 0.07, 'in'], [T + 0.34, 'aB', 0], [T + 0.42, 'aC', 0.08, 'in'], [T + 0.9, 'idle', 0.44]];
  sfkSet(F, a, K, [knlB(a, T, h, { str: 0.86, wt: 10, knlC: 0 })], knlSf({ k: 'an', x: a.actor.x, T: [T] }));
}
// TWO ANSWERS. One at each end: whoever it was, and then somebody else
function knlTwoPlan(F, a) {
  const h = sfkOne(a), O = F.living('hero').filter(q => q !== h), o = O.length ? O[Math.floor(F.rng() * O.length)] : h, [t, g] = jgBeat(F, a, KNL_BT.knlTwo), T = [t, t + g];
  const K = [[0.22, 'aA', 0.22], [T[0] - 0.1, 'aA', 0], [T[0] - 0.03, 'aB', 0.07, 'in'], [T[1] - 0.1, 'aB', 0], [T[1] - 0.03, 'aD', 0.07, 'in'], [T[1] + 0.34, 'aD', 0], [T[1] + 0.42, 'aC', 0.08, 'in'], [T[1] + 0.9, 'idle', 0.44]];
  sfkSet(F, a, K, [knlB(a, T[0], h, { str: 0.6, knlC: 0 }), knlB(a, T[1], o, { str: 0.6, knlC: 1 })], knlSf({ k: 'an', x: a.actor.x, T }));
}
// FIVE. a.sf: flat (the sea's gone still), th (her thumb), line (the white line), T (the five of them), kn (she's down again), sh (the sword clicks shut), shut (when the sea closes, after the last)
function knlFivePlan(F, a) {
  const W = jgWho(F, a, 5), R = sfkRow(F), G = jgBeat(F, a, KNL_BT.knlFive), { flat, th, line } = KNL_FV, T = G.map(g => line + g), Z = T[4]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  // (down on her knees over the longest wait near the end of it, and the sword's shut before the last of them)
  const kn = Math.max(T[3] + 0.1, Z - 1.0), sh = Math.max(kn + 0.24, Z - 0.3), K = [a.actor.knlUp ? [0, 'sA', 0] : [0.42, 'sA', 0.42], [flat, 'sA', 0], [th - 0.3, 'sB', 0.4], [th - 0.04, 'sB', 0], [th + 0.02, 'sC', 0.05, 'in'], [T[0] - 0.2, 'sC', 0], [T[2] - 0.1, 'sD', 0.7], [kn - 0.12, 'sD', 0], [sh - 0.06, 'kD', Math.min(0.5, sh - 0.06 - kn + 0.12)], [sh, 'kE', 0.06, 'in'], [Z + 0.9, 'kE', 0], [Z + 1.7, 'idle', 0.8]];
  sfkSet(F, a, K, W.map((h, i) => knlB(a, T[i], h, { str: i === 4 ? 0.7 : 0.52, wt: i === 4 ? 14 : 11, knlV: i })), knlSf({ k: 'fv', x: a.actor.x, T, flat, th, line, kn, sh, shut: KNL_FV.shut, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }));
}
// nothing. She breathes out
function knlKneelPlan(F, a) { const u = a.actor; u.knlN = u.knlHit ? 0 : (u.knlN || 0) + 1; u.knlHit = false; a.sf = knlSf({ k: 'no', x: u.x, K: [] }); }
function knlStandPlan(F, a) { const u = a.actor; u.knlN = 0; u.knlHit = false; a.sf = knlSf({ k: 'up', x: u.x, K: [], at: 1.05 }); fightEmit(F, 'knlUp', { unit: u }); }
const knlM = (name, plan, o) => Object.assign({ name, who: 'kneeler', ranged: true, delay: 1, camTall: 150, prep: (F, a) => { plan(F, a); knlAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.0 }, o), KNL_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
Object.assign(MOVES, {
  knlKneel: knlM('Kneels', knlKneelPlan, { bare: true, blows: [], hint: "She does nothing. She won't, unless somebody hits her", lead: [[0.5, 'kA', 0.5], [0.95, 'idle', 0.45]], end: 1.0 }),
  knlStand: knlM('Stands Up', knlStandPlan, { bare: true, blows: [], delay: 0.8, camTall: 170, hint: 'Nobody has hit her for two rounds. Now she takes half as much damage again', lead: [[0.42, 'rA', 0.42], [0.86, 'rB', 0.44], [1.3, 'sA', 0.4], [1.6, 'sA', 0]], end: 1.7 }),
  knlAnswer: knlM('Answer', knlAnswerPlan, { carryAll: true, end: 0.96 }), knlTwo: knlM('Two Answers', knlTwoPlan, Object.assign({ end: 0.96 }, KNL_ROW)),
  knlFive: knlM('FIVE', knlFivePlan, Object.assign({ delay: 1.2, end: 2.7, camTall: 176 }, KNL_ROW)),
});
KITS.kneeler = { name: 'The Kneeling One', plaque: 'The Kneeler', art: 'kneeler', hp: 1700, stats: { str: 74, mag: 40, def: 19, res: 24, spd: 34, eva: 0 }, stagger: 44, weak: ['frost'], resist: ['water'], pickY: 44, pulNo: true, trNo: true, hvNo: true, moves: ['knlKneel', 'knlStand', 'knlAnswer', 'knlTwo', 'knlFive'],
  ai: (F, u) => (u.knlUp ? sfkSay(u, 'knlFive') : !u.knlHit && (u.knlN || 0) + 1 >= KNL_WAIT ? sfkSay(u, 'knlStand') : sfkSay(u, 'knlKneel')),
  actEnd: (F, u, a) => { if (a.id === 'knlStand') u.knlUp = true; if (a.id === 'knlFive') { u.knlUp = false; u.knlN = 0; u.knlHit = false; } } };

// ---------------------------------------------------------------- she answers
const knlCan = (F, u) => !u.down && !u.off && !u.broken && !u.knlUp && !fxHelpless(u) && !F.over && F.living('hero').length > 0, knlNext = F => F.units.find(u => knlIs(u) && u.knlBy);
{
  // whoever hurts her with a move of their own. (Burning, thorns, what comes back off a block: nobody's asked her anything)
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const a = F.act, it = knlIs(u) && dmg > 0 && a && F.phase === 'act' && a.actor.side === 'hero' && !u.down, r = fh0.apply(this, arguments);
    if (it) { u.knlHit = true; u.knlN = 0; if (!u.knlUp && !u.knlBy && !u.down) { u.knlBy = a.actor; fightEmit(F, 'knlWake', { unit: u, by: a.actor }); } } return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const r = en0.apply(this, arguments);
    for (const u of F.units) if (knlIs(u)) { if (u.broken && u.knlUp) { u.knlUp = false; u.knlN = 0; fightEmit(F, 'knlDrop', { unit: u }); } if (u.knlBy && !knlCan(F, u)) { u.knlBy = null; fightEmit(F, 'knlSleep', { unit: u }); } }
    if (!F.over && knlNext(F)) F.gapT = Math.max(F.t + 0.05, F.gapT - TURN_GAP + 0.05);          // (straight back. Whatever else was going to play in between still does)
    return r;
  };
  // it comes before anybody else's turn does, and before what that turn starts with
  const tf0 = fightTurnFx; fightTurnFx = function (F) { return !F.over && !F.carry && knlNext(F) ? false : tf0.apply(this, arguments); };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    let u; while ((u = knlNext(F))) {
      const by = u.knlBy; u.knlBy = null; if (!knlCan(F, u)) { fightEmit(F, 'knlSleep', { unit: u }); continue; }
      const L = F.living('hero'), t = L.includes(by) && !by.off ? by : L[Math.floor(F.rng() * L.length)]; F.turn = u; F.fxHold = null; fightStart(F, u, u.hp <= u.hpMax * KNL_LOW ? 'knlTwo' : 'knlAnswer', t); if (F.act) { F.act.free = F.act.hasted = true; F.act.knlFree = true; } return;
    }
    return nt0.apply(this, arguments);
  };
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0.apply(this, arguments); for (const u of F.units) if (knlIs(u)) { if (def.knlN) u.knlN = def.knlN; if (def.knlUp) u.knlUp = true; } return F; };
}
{ const load = () => {
  RFE_KINDS.add('kneeler'); sfkFights('kneeler', 'The Kneeling One', { low: 0.45, enemies: [{ kind: 'kneeler', x: 500, y: FIGHT_Y - 20 }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['kneeler' + e]) FIGHTS['kneeler' + e] = Object.assign({}, FIGHTS['kneeler' + e], { field: 'fleet' });
  if (FIGHTS.kneelerAct) Object.assign(FIGHTS, { kneelerSoon: Object.assign({}, FIGHTS.kneelerAct, { knlN: 1 }), kneelerUp: Object.assign({}, FIGHTS.kneelerAct, { knlUp: true }) });
  SFK_DMG.push((F, u) => (knlIs(u) && u.knlUp ? KNL_OPEN : 1)); SFK_STAT.push((F, u, add) => { if (knlIs(u)) { if (u.knlUp) add('knlUp'); else add('knlDown', Math.max(1, KNL_WAIT - (u.knlN || 0))); } });
  // every move that hurts her costs one cut, so make it a good one. If somebody's nearly down, leave her be; and when she's standing, everything
  SFK_AUTO.push((F, u, id, m, t) => { if (!knlIs(t)) return 0; const c = (m && m.cost) || 0; if (t.knlUp || t.broken) return Math.min(16, 6 + c * 3); return Math.min(8, c * 2.5) - (u.hp < u.hpMax * 0.35 ? 14 : 3); });
  sfkGloss([{ id: 'knlDown', name: 'Kneeling', icon: 'knlDown', short: 'Any move that hurts her gets a cut back. Leave her alone until this runs out and she stands up.', full: "She does nothing on her own turns, but any move that hurts her gets a cut back at whoever used it, straight away. The number is how many more of her turns nobody can hurt her before she stands up." },
    { id: 'knlUp', name: 'Standing', icon: 'knlUp', short: "She takes half as much damage again and doesn't cut back. Her next turn is a big one.", full: "She takes 50% more damage and doesn't answer anything. On her next turn she cuts five times and kneels again. Break her stagger before that and she never gets to." }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
