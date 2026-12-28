'use strict';
// THE DROWNED ARMOR (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with drw.
//
// Four meters of armor, full to the neck with sea, and something small and bright swims in it. The ship it went down with is still on the end of its chain.
//
// ITS RULE: IT LEAKS (u.drwC, 0 to DRW_MAX).
//  - every break, and every turn of yours that takes DRW_HEAVY of its health or more off it, cracks a plate, and the sea runs out of it;
//  - the emptier it is, the faster its turns come, the shorter it waits before it hits, the less its hits weigh, and the more yours do;
//  - at the fourth it goes down on one knee in the sea and fills up (u.drwKn: 1 it's down, 2 it's had its turn and it's full). It's soft all that time. Then it gets up with its anchor over its head.
//
//   drwTide     Tide In      (full) three steps, and the anchor over the top                       1 heavy
//   drwPour     Pour         it tips its helmet, and a rope of sea goes along the row               3, everyone
//   drwChain    Chain        the anchor goes past, and then it comes back                           2
//   drwHollow   Hollow       (empty) it leaves the anchor where it is and comes at you               5 quick
//   drwFill     Fill         (four cracks) no attack: the sea climbs into it
//   drwFin      ALL HANDS    (once, under 30%) it hauls up its ship                                  three, a mast, and the ship on everyone
const DRW_LOW = 0.3, DRW_HEAVY = 0.06, DRW_MAX = 4, DRW_SOFT = 1.5, drwIs = u => !!u && u.kind === 'drownedarmor', drwC = u => (u && u.drwC) || 0;
const DRW_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], DRW_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const DRW_BT = {
  drwTide: [0.05, 0.6, 1.1], drwPour: [[0.62, 0.95], [1.0, 0.55], [0.52, 0.66]], drwChain: [[0.05, 1.05], [0.6, 0.8], [0.3, 1.5]],
  drwHollow: [[0.35, 0.56, 0.3, 0.74], [0.3, 0.74, 0.42, 0.56], [0.46, 0.54, 0.28, 0.98]],
  // between the three things that come off it, then the mast, then how long it's held back up there
  drwFin: [[0.8, 0.85, 1.1, 2.1], [1.05, 0.6, 1.35, 2.55], [0.6, 1.15, 0.85, 1.7]],
};
const drwQk = u => 1 - 0.08 * Math.min(3, drwC(u)), drwLt = u => 1 - 0.07 * Math.min(3, drwC(u));
const drwB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 9, big: true }, def, { str: +(def.str * drwLt(a.actor)).toFixed(3) }));
const drwStay = a => { for (const b of a.blows) b.sfkFor = null; };          // (it does this from where it is: if somebody falls first, only what's thrown goes to somebody else)
const drwSteps = (P, t0, t1, x0, g0, x1, g1, n) => { for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
// what comes after the last hit is hung on the last hit
function drwAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// it was down on one knee: it gets up first
const drwUp = (a, K) => { const u = a.actor, o = u.drwRise ? 0.66 : 0; u.drwRise = false; if (o) K.push([0, 'kA', 0]); return o; };

// TIDE IN. Three steps with the sea coming along behind it, the anchor all the way up, and all the way down
function drwTidePlan(F, a) {
  const u = a.actor, h = sfkOne(a), K = [], o = drwUp(a, K), q = drwQk(u), w = jgBeat(F, a, DRW_BT.drwTide) * q, gy = sfkGy(a, h, 0) * 0.55, X = Math.max(384, h.x + 150), t0 = o + 0.44, t1 = t0 + 1.02 * q, up = t1 + 0.36, go = up + w, L = go + 0.34, P = [[0, u.x, 0], [t0, u.x, 0]];
  drwSteps(P, t0, t1, u.x, 0, X, gy, 3); P.push([go, X + 7, gy], [L, X - 9, gy, 'in'], [L + 0.4, X - 9, gy]);
  K.push([o + 0.28, 'tA', o ? 0.5 : 0.24], [t0, 'tA', 0], [t0 + 0.24, 'tW', 0.24], [t1, 'tW', 0], [up, 'tB', 0.34], [go, 'tB2', Math.max(0.05, w), 'lin'], [go + 0.17, 'tC', 0.17, 'in'], [L, 'tD', 0.17, 'lin'], [L + 0.26, 'tD', 0], [L + 0.52, 'tE', 0.24], [L + 0.74, 'tE2', 0.14, 'in'], [L + 1.3, 'tW', 0.3], [L + 1.72, 'idle', 0.4]);
  sfkSet(F, a, K, [drwB(a, L, h, { str: 2.15, wt: 14, ranged: true })], { P, fl: [[0, 1]], T: [L], t0, t1, up, go, X, gy, rise: o, home: { at: 0.66, dur: 0.94, steps: 3, back: true } }); drwStay(a);
}
// POUR. Both hands on its helmet, and over. The rope of it goes down on the boards and then along them, and every time a thick piece gets to the end of it somebody's under it
function drwPourPlan(F, a) {
  const u = a.actor, q = drwQk(u), G = jgBeat(F, a, DRW_BT.drwPour), H = sfkRow(F).H.slice().sort((p, r) => p.y - r.y); if (F.rng() < 0.5) H.reverse(); const W = [0, 1, 2].map(i => H[i % H.length]), on = 1.02, T = [1.78]; for (const g of G) T.push(T[T.length - 1] + Math.max(H.length > 1 ? 0.46 : 0.42, g * q)); const E = T[2];
  const K = [[0.26, 'pA0', 0.26], [0.54, 'pA', 0.26], [on - 0.16, 'pA2', on - 0.72, 'lin'], [on + 0.02, 'pB', 0.18, 'in'], [T[0], 'pC', T[0] - on - 0.1, 'lin'], [T[1], 'pD', 0.34], [E, 'pE', 0.34], [E + 0.24, 'pE', 0], [E + 0.52, 'pF', 0.24, 'out'], [E + 1.06, 'idle', 0.42]];
  sfkSet(F, a, K, T.map((t, i) => drwB(a, t, W[i], { str: i === 2 ? 0.78 : 0.68, wt: i === 2 ? 10 : 8, ranged: true })), { P: [[0, u.x, 0], [0.5, u.x + 5, 0], [on, u.x - 14, 0, 'in'], [E + 0.2, u.x - 14, 0]], fl: [[0, 1]], T, on, off: E + 0.3, W, home: { at: 0.3, dur: 0.6, steps: 1, back: true } }); drwStay(a);
}
// CHAIN. Round and round at its side, and out. Past them, a long way past. Then it pulls
function drwChainPlan(F, a) {
  const u = a.actor, q = drwQk(u), [A, B] = jgWho(F, a, 2), [w, g] = jgBeat(F, a, DRW_BT.drwChain), wh = 0.42, go = 1.16 + w * q, L1 = go + 0.3, L2 = L1 + Math.max(0.74, g * q), far = go + 0.52, pull = L2 - 0.44;
  const K = [[0.3, 'cA', 0.28], [go - 0.34, 'cA', 0], [go - 0.12, 'cB', 0.22], [go - 0.05, 'cB', 0], [go + 0.05, 'cC', 0.1, 'in'], [L1 + 0.1, 'cC', 0], [Math.max(L1 + 0.3, pull - 0.24), 'cD', 0.2], [pull, 'cD', 0], [pull + 0.14, 'cE', 0.12, 'in'], [L2 + 0.12, 'cE', 0], [L2 + 0.36, 'cF', 0.2], [L2 + 0.56, 'cF', 0], [L2 + 1.02, 'idle', 0.42]];
  sfkSet(F, a, K, [drwB(a, L1, A, { str: 1.05, wt: 9, ranged: true, drwN: 0 }), drwB(a, L2, B, { str: 1.15, wt: 10, ranged: true, drwN: 1 })], { P: [[0, u.x, 0], [0.4, u.x + 6, 0, 'step'], [go - 0.1, u.x + 8, 0], [go + 0.06, u.x - 16, 0, 'in'], [pull, u.x - 16, 0], [pull + 0.16, u.x + 4, 0, 'out'], [L2 + 0.4, u.x + 4, 0]], fl: [[0, 1]], T: [L1, L2], wh, go, far, pull, W: [A, B], home: { at: 0.4, dur: 0.4, steps: 1, back: true } }); drwStay(a);
}
// HOLLOW. There's hardly anything in it, and it's very fast. It lets go of the anchor and comes over the top of the water in long low jumps
function drwHollowPlan(F, a) {
  const u = a.actor, q = drwQk(u), [A, B, C] = jgWho(F, a, 3), G = jgBeat(F, a, DRW_BT.drwHollow), T = [1.26]; [[A, A], [A, B], [B, B], [B, C]].forEach(([p, r], i) => T.push(T[i] + Math.max(p !== r ? 0.5 : 0.28, G[i] * (i % 2 ? q : 1)))); const ga = sfkGy(a, A, 2), gb = sfkGy(a, B, 2), gc = sfkGy(a, C, 2), [t1, t2, t3, t4, t5] = T, m = (u.x + A.x) / 2 + 14;
  const P = [[0, u.x, 0], [0.56, u.x + 8, 0], [0.86, m, ga * 0.5, 'lin', 0, 20], [t1 - 0.05, A.x + 60, ga, 'lin', 0, 12], [t1, A.x + 45, ga, 'in'], [t2 - 0.12, A.x + 55, ga, 'out'], [t2, A.x + 48, ga, 'in'], [t2 + 0.06, A.x + 49, ga], [t3 - 0.12, B.x + 50, gb, null, 40, 30], [t3, B.x + 45, gb, 'in', 4], [t4 - 0.1, B.x + 52, gb], [t4, B.x + 40, gb, 'in'], [t4 + 0.04, B.x + 42, gb], [t5 - 0.16, C.x + 54, gc, 'out', 104, 26], [t5, C.x + 38, gc, 'in', 0]];
  const K = [[0.2, 'oA', 0.2], [0.42, 'oA2', 0.12], [0.56, 'oA', 0.1, 'in'], [0.7, 'oR', 0.12, 'out'], [0.92, 'oR2', 0.12], [t1 - 0.12, 'oR', 0.16], [t1, 'oB', 0.1, 'in'], [t1 + 0.05, 'oB', 0], [t2 - 0.1, 'oC0', 0.12], [t2, 'oC', 0.08, 'in'], [t2 + 0.07, 'oC', 0], [t3 - 0.2, 'oV', 0.16], [t3 - 0.07, 'oH0', 0.12], [t3, 'oH', 0.07, 'in'], [t3 + 0.06, 'oH', 0], [t4 - 0.09, 'oE0', 0.12], [t4, 'oE', 0.08, 'in'], [t4 + 0.05, 'oE', 0], [t5 - 0.3, 'oU', 0.18, 'out'], [t5 - 0.12, 'oU2', 0.14], [t5, 'oD', 0.1, 'in'], [t5 + 0.22, 'oD', 0], [t5 + 0.4, 'oU3', 0.14, 'out'], [t5 + 0.86, 'oL', 0.2], [t5 + 1.3, 'idle', 0.36]];
  sfkSet(F, a, K, [A, A, B, B, C].map((h, i) => drwB(a, T[i], h, { str: [0.46, 0.44, 0.46, 0.44, 0.74][i], wt: i === 4 ? 9 : 6, big: i === 4 })), { P, fl: [[0, 1]], T, let: 0.5, hop: [0.56, 0.86], W: [A, A, B, B, C], home: { at: 0.32, dur: 0.56, hop: 58, back: true } });
}
// FILL. It has put its fists down in the sea, and the sea comes up into it through every crack there is
function drwFillPlan(F, a) { const u = a.actor, K = [[0, 'kA', 0], [0.5, 'fA', 0.5], [2.0, 'fB', 1.4, 'lin'], [2.6, 'kA', 0.5]]; a.sf = { P: [[0, u.x, 0]], K, fl: [[0, 1]], fill: [0.42, 2.1] }; jgLead(a, K); se5Due(F, a.t0 + 2.1, () => { if (!u.down) { u.drwC = 0; drwPace(u); } }); }
// ALL HANDS. Everything here is a time in seconds from the start of it:
//   thr   the anchor leaves its hands, over its shoulder. spl: it goes in, a long way out. tight: the chain's run out, and it's caught on something
//   back  it turns round with the chain over its shoulder. s: the steps, and nothing's come up yet when it takes the first. hv: the big one, and she's out of the water. hang: she's up there on the end of the chain
//   T     three things off her, and a mast. pull: down she comes. TF: she's down. off: she starts to slide back
function drwFinPlan(F, a) {
  const u = a.actor, K = [], o = drwUp(a, K), [g1, g2, g3, g4] = jgBeat(F, a, DRW_BT.drwFin), W = jgWho(F, a, 4), R = sfkRow(F); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const thr = o + 1.0, spl = thr + 0.62, tight = thr + 1.05, back = tight + 0.42, s = [back + 1.0, back + 1.66, back + 2.26], hv = s[2] + 0.56, hang = hv + 0.98, L0 = hang + 0.42, L1 = L0 + g1, L2 = L1 + g2, L3 = L2 + g3, TF = L3 + g4, pull = TF - 0.62, off = TF + 1.15, X = u.x;
  const P = [[0, X, 0], [thr - 0.2, X + 4, 0], [thr, X - 6, 0, 'in'], [tight, X - 6, 0], [tight + 0.12, X + 13, 0, 'out'], [back + 0.24, X + 13, 0], [s[0] - 0.36, X + 13, 0], [s[0] - 0.06, X + 21, 0, 'lin'], [s[0] + 0.16, X + 3, 0, 'out'], [s[1] - 0.1, X + 6, 0, 'lin'], [s[1] + 0.16, X - 15, 0, 'out'], [s[2] - 0.1, X - 12, 0, 'lin'], [s[2] + 0.16, X - 34, 0, 'out'], [hv, X - 31, 0, 'lin'], [hv + 0.3, X - 44, 0, 'in'], [hang, X - 44, 0], [hang + 0.12, X - 36, 0, 'out'], [L3, X - 36, 0], [pull - 0.5, X - 32, 0], [pull + 0.1, X - 20, 0, 'in'], [TF + 1, X - 20, 0]];
  K.push([o + 0.34, 'hA', 0.32], [thr - 0.52, 'hB', 0.3], [thr - 0.2, 'hB2', 0.24], [thr, 'hC', 0.16, 'in'], [thr + 0.2, 'hD', 0.16, 'out'], [spl, 'hD', 0], [tight - 0.04, 'hE', 0.3], [tight + 0.1, 'hF', 0.08, 'out'], [back - 0.15, 'hE2', 0.16], [back - 0.01, 'hT', 0.13], [back + 0.2, 'hG', 0.19], [back + 0.42, 'hG', 0], [s[0] - 0.36, 'hH', 0.3], [s[0] - 0.08, 'hH2', 0.24, 'lin'], [s[0] + 0.12, 'hI', 0.16, 'in'], [s[1] - 0.1, 'hI2', 0.36, 'lin'], [s[1] + 0.12, 'hJ', 0.18, 'in'], [s[2] - 0.1, 'hJ2', 0.34, 'lin'], [s[2] + 0.12, 'hI', 0.18, 'in'], [hv, 'hK', 0.3], [hv + 0.24, 'hL', 0.2, 'in'], [hv + 0.5, 'hL', 0], [hang - 0.02, 'hM', 0.34], [hang + 0.1, 'hN', 0.1, 'out'], [hang + 0.34, 'hM', 0.22], [L3 + 0.1, 'hM', 0]);
  K.push([L3 + 0.5, 'hO', 0.36], [pull - 0.62, 'hO', 0], [pull - 0.2, 'hP', 0.4], [pull - 0.02, 'hP', 0], [pull + 0.16, 'hQ', 0.16, 'in'], [TF, 'hQ', 0], [off - 0.1, 'hQ', 0], [off + 0.4, 'hR', 0.44], [off + 1.0, 'hR', 0], [off + 1.3, 'hS', 0.26], [off + 1.86, 'idle', 0.46]);
  sfkSet(F, a, K, [L0, L1, L2, L3].map((t, i) => drwB(a, t, W[i], { str: i === 3 ? 0.62 : 0.44, wt: i === 3 ? 11 : 8, ranged: true, drwF: i })).concat(rfeAll(F, a, TF, { wt: 17, str: +(1.5 * drwLt(u)).toFixed(3), drwAll: true })), { P, fl: [[0, 1], [thr + 0.16, 0], [back, 1]], T: [L0, L1, L2, L3], W, thr, spl, tight, back, s, hv, hang, pull, TF, off, rise: o, fin: true, X, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: off - TF + 1.0, dur: 0.6, steps: 1, back: true } }); drwStay(a);
  // (she's heavy. It comes apart a bit as it pulls)
  for (const t of [s[1] + 0.1, hv + 0.22]) se5Due(F, a.t0 + t, () => { if (!u.down && drwC(u) < 3) drwCrk(F, u, 'haul'); });
}
const drwM = (name, plan, o) => Object.assign({ name, who: 'drownedarmor', ranged: true, delay: 1, camTall: 186, prep: (F, a) => { plan(F, a); drwAfter(a); }, lead: [], blows: DRW_B1, tail: [], end: 1.0 }, o);
Object.assign(MOVES, {
  drwTide: drwM('Tide In', drwTidePlan, { end: 1.76, carryAll: true }), drwPour: drwM('Pour', drwPourPlan, Object.assign({ end: 1.1 }, DRW_ROW, { wild: false })), drwChain: drwM('Chain', drwChainPlan, Object.assign({ end: 1.06 }, DRW_ROW)), drwHollow: drwM('Hollow', drwHollowPlan, Object.assign({ delay: 0.9, end: 1.34 }, DRW_ROW)),
  drwFill: { name: 'Fill', who: 'drownedarmor', ranged: true, bare: true, delay: 0.7, prep: drwFillPlan, lead: [], blows: [], tail: [], end: 2.7 },
  drwFin: drwM('ALL HANDS', drwFinPlan, Object.assign({ delay: 1.3, end: 3.06 }, DRW_ROW)),
});
const DRW_W = [[['drwTide', 1.3], ['drwPour', 1.1], ['drwChain', 0.8]], [['drwTide', 0.8], ['drwPour', 1], ['drwChain', 1]], [['drwHollow', 1.8], ['drwChain', 0.8], ['drwPour', 0.5]], [['drwHollow', 2.4], ['drwChain', 0.8], ['drwPour', 0.3]]];
KITS.drownedarmor = { name: 'The Drowned Armor', art: 'drownedarmor', elite: true, hp: 3300, stats: { str: 82, mag: 40, def: 25, res: 18, spd: 30, eva: 0 }, stagger: 62, weak: ['storm'], resist: ['water'], immune: ['sleep'], pickY: 66, pulNo: true, trNo: true, hvNo: true, moves: ['drwTide', 'drwPour', 'drwChain', 'drwHollow', 'drwFill', 'drwFin'],
  ai: (F, u) => {
    const m = u.mem, low = u.hp / u.hpMax <= DRW_LOW && !m.drwFin, big = () => { m.drwFin = true; return sfkSay(u, 'drwFin'); };
    if (u.drwKn === 1) { u.drwKn = 2; return sfkSay(u, 'drwFill'); } if (u.drwKn) { u.drwKn = 0; u.drwC = 0; u.drwRise = true; drwPace(u); fightEmit(F, 'drwFull', { unit: u }); return low ? big() : sfkSay(u, 'drwTide'); }
    return low ? big() : !m.n ? sfkSay(u, 'drwTide') : sfkPick(F, u, DRW_W[Math.min(3, drwC(u))]);
  } };

// ---------------------------------------------------------------- the cracks
const drwPace = u => { u.drwS0 = u.drwS0 || KITS.drownedarmor.stats.spd; u.spd = u.drwS0 * (1 + (u.drwKn ? 0 : 0.15 * Math.min(3, drwC(u)))); };
function drwCrk(F, u, why) {
  if (u.down || u.drwKn || drwC(u) >= DRW_MAX) return; u.drwC = drwC(u) + 1; fightEmit(F, 'drwCrack', { unit: u, n: u.drwC, why });
  if (u.drwC >= DRW_MAX) { u.drwKn = 1; if (u.broken && u.skip) u.skip = u.skip > 1 ? u.skip - 1 : false; fightEmit(F, 'drwKneel', { unit: u }); } drwPace(u);          // (broken as well: filling up is what it does with the turn it would have lost)
}
{
  const fh0 = fightHurt; fightHurt = function (F, u) { if (!drwIs(u) || u.down) return fh0.apply(this, arguments); const hp = u.hp, r = fh0.apply(this, arguments), a = F.act, d = hp - u.hp; if (a && d > 0) { if (u.drwBy !== a) { u.drwBy = a; u.drwSum = 0; u.drwHad = false; } u.drwSum += d; if (!u.drwHad && u.hp > 0 && u.drwSum >= DRW_HEAVY * u.hpMax) { u.drwHad = true; drwCrk(F, u, 'hit'); } } return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) { for (const u of F.units) if (u.kind === 'drownedarmor') { if (u.broken && !u.drwBr) { u.drwBr = true; drwCrk(F, u, 'broke'); } else if (!u.broken) u.drwBr = false; } return fu0.apply(this, arguments); };
}
{ const load = () => {
  RFE_KINDS.add('drownedarmor'); sfkFights('drownedarmor', 'The Drowned Armor', { low: 0.29, x: 500 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['drownedarmor' + e]) FIGHTS['drownedarmor' + e] = Object.assign({}, FIGHTS['drownedarmor' + e], { field: 'fleetlate' });
  SFK_DMG.push((F, u) => (drwIs(u) ? (u.drwKn ? DRW_SOFT : 1 + 0.1 * drwC(u)) : 1)); SFK_STAT.push((F, u, add) => { if (drwIs(u)) { if (u.drwKn) add('drwKneel'); else if (drwC(u)) add('drwCrack', drwC(u)); } });
  SFK_AUTO.push((F, u, id, m, t) => (drwIs(t) && t.drwKn ? Math.min(14, (m && m.cost || 0) * 3 + 3) : 0));          // (it's down: now's when the big ones are worth it)
  sfkGloss([{ id: 'drwCrack', name: 'Cracked', icon: 'drwCrack', short: 'Leaking. It\'s faster and its hits are lighter, and yours hurt it more.', full: 'It\'s full of sea water. A break or a very heavy hit cracks a plate and it leaks. With each crack its turns come sooner and its hits are lighter, and it takes 10% more damage. After four cracks it has to kneel down and fill up again.' },
    { id: 'drwKneel', name: 'Filling Up', icon: 'drwKneel', short: 'Down on one knee. It takes half as much damage again.', full: 'Down on one knee, letting the sea back in. It takes 50% more damage until it gets up, and then it\'s full and all its cracks are closed.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
