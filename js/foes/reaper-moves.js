'use strict';
// SELKA, THE MOON REAPER (docs/plan/67-the-moon-reaper.md): an optional road boss of the Storm Ridge (act 5). Stand-in name.
// A farm girl with a scythe taller than she is. Nothing grows on this road, so she plants wheat on the people who walk it.
// Her body: js/foes/reaper.js. Effects, sounds, entrance, fall: reaper-fx.js. The road stop: js/moonmaid.js. All her own: mrp.
//
// HER RULE, SOWN AND REAPED. It is on the party, not on her: u.mrpW, the wheat at a fighter's feet (0 none, 1 seed, 2 sprout, 3 ripe).
// Her light attacks plant it on whoever they hit (a CLEAN block plants nothing). It grows a step as each of her turns starts.
// Reap strikes only fighters with wheat, harder the further grown it is, heals her for each ripe one that gets through, and
// cuts it all away. A fighter's CLEAN hit on her cuts their own wheat back a step (once a move); breaking her cuts everyone's.
// At half health, once: Moonrise. All wheat grows a step, whoever has none gets a seed, and from then on she plants sprouts.
//
//   mrpSow      Sowing Cut     a low cut, its weight carries round past her and comes back as a backhand, one fighter (1.15, 1.65)
//   mrpCast     Broadcast      a handful of seed thrown up over herself, then she turns down the row, the blade out (1.5, 2.1, 2.7)
//   mrpRise     Crescent       she runs in low and the whole of her goes up with the blade, one fighter (1.45)
//   mrpMill     Mill Wheel     the blade bites, its weight throws her up and over it, and it comes down on the next (1.35, 2.05, 2.75)
//   mrpReap     Reap           as low as she goes, and one long slide past everyone with wheat, the blade out through them (1.7, +0.5 each)
//   mrpMoon     Moonrise       no damage
//   mrpHarvest  Harvest Moon   after Moonrise, wheat on two or more: down off the moon on one, over her own scythe into the next, up over and a slam (2.65, 3.45, 4.3)
//
//   mrpDouble   Double Back    one fighter: a cut on the way past, one from behind on the way back, and down on them from above. The first
//                              two cuts stay in the air, and the third sets them off (1.35, 2.1, 3.0)
//   mrpRound    Round the Field  after Moonrise: the moon goes black and she runs a whole lap round the party, a cut for each from the
//                              front and one for each from behind, which leaves a seed on whoever has no wheat (2.0, 2.55, 3.1, then 4.06, 4.61, 5.16)
//   mrpLast     Moon Scythe    her ultimate, once, at 28% health after Moonrise: up to the moon, the scythe hooked over it, and she pulls it
//                              down with her feet on it. It is her blade now, big enough for all of them at once: across them from the front, over
//                              their heads and across from behind, back over and up through them into the sky, and down on them
//                              (4.2, 5.35, 6.5, 8.35). One press each for everyone. The moon breaks and goes back up
//
// WHOEVER SHE HITS, SHE GOES TO (2026-12-19, the user: "just having a projectile move from player to player is overdone"). Nothing she does
// is passed along the row by a light or a missile. A move on more than one of them is one unbroken motion of hers that gets to each:
// m.path, and mrpSpot says where on it she is. They are taken in the order they stand, from one end or the other, so she never doubles back.

const MRP_UP = [0, 0, 0.4, 0.9], MRP_HEAL = 0.04;
const mrpIs = u => !!u && u.kind === 'reaper', mrpOf = F => F.units.find(mrpIs) || null;
const mrpRow = (n, t0, gap, def) => Array.from({ length: n }, (_, i) => Object.assign({ at: t0 + i * gap, input: 'guard' }, def));
// the ones she goes past, in the order they stand: from the end where the one she picked is, or either end
function mrpLine(F, a, L) {
  const H = L.slice().sort((p, q) => p.y - q.y || p.id - q.id), w = a.want || a.target, flip = H.length > 1 && (w === H[H.length - 1] ? true : w === H[0] ? false : F.rng() < 0.5); if (flip) H.reverse();
  a.blows = a.blows.slice(0, H.length); a.blows.forEach((b, i) => { b.i = i; b.tgt = H[i]; }); a.target = H[0];
}
const mrpRowPlan = (F, a) => mrpLine(F, a, F.living('hero'));
// Reap: one blow for each fighter with wheat
function mrpReapPlan(F, a) { const H = F.living('hero').filter(h => h.mrpW); mrpLine(F, a, H.length ? H : [a.target]); }

// her two ways home, from T (after the last blow). hop: a push off low, back through the air while the scythe goes once round in her
// hands, a landing that gives. run: she turns her back, runs, and the scythe comes round over her as she turns to face them again
const mrpHop = T => [[T + 0.12, 'kPush', 0.12], [T + 0.24, 'kUp', 0.12, 'lin'], [T + 0.37, 'kOver', 0.13, 'lin'], [T + 0.5, 'kLand', 0.13, 'lin'], [T + 0.58, 'kLand', 0], [T + 0.94, 'idle', 0.36]];
const mrpRun = T => [[T + 0.12, 'kTurn', 0.12, 'in'], [T + 0.14, 'kTurnB', 0.02, 'lin'], [T + 0.26, 'kRun', 0.12, 'lin'], [T + 0.58, 'kRunB', 0.32, 'lin'], [T + 0.71, 'kStop', 0.13, 'lin'], [T + 0.73, 'kFace', 0.02, 'lin'], [T + 1.08, 'idle', 0.35, 'out']];

// over all of them, from behind (after Round the Field): down low, up over their heads while the scythe goes round, and a landing that slides
const mrpVault = T => [[T + 0.16, 'yPush', 0.16, 'out'], [T + 0.32, 'yUp', 0.16, 'lin'], [T + 0.54, 'yOver', 0.22, 'lin'], [T + 0.74, 'yDown', 0.2, 'lin'], [T + 0.88, 'yLand', 0.14, 'lin'], [T + 1.04, 'kStop', 0.16], [T + 1.06, 'kFace', 0.02, 'lin'], [T + 1.4, 'idle', 0.34, 'out']];
// home in a backflip (after Harvest Moon)
const mrpFlip = T => [[T + 0.14, 'kPush', 0.14], [T + 0.28, 'fUp', 0.14, 'out'], [T + 0.42, 'fTuck', 0.14, 'lin'], [T + 0.56, 'fDrop', 0.14, 'lin'], [T + 0.66, 'kLand', 0.1, 'in'], [T + 0.76, 'kLand', 0], [T + 1.1, 'idle', 0.34]];
// Round the Field: down the front of them and back up behind, the last one she passed first. Each cut throws her into the next: out of a
// forehand she goes head over heels and comes down on the next one with it, out of that she spins right round into the next forehand, and
// past the last of them she goes over in the air and comes back behind them
const MRP_LAP = 0.55;
const mrpRunCut = (z, i, round, more) => [...(i % 2 ? [[0, z + 'Back', 0.1, 'in'], [0.12, z + 'Over', 0.12, 'out']] : [[0, z + 'Cut', 0.13, 'in'], [0.13, z + 'Thru', 0.13, 'out']]),
  ...(round ? [[0.28, z + 'Push', 0.15], [0.42, z + 'Up', 0.14, 'out'], [0.56, z + 'Tuck', 0.14, 'lin'], [0.71, z + 'Drop', 0.15, 'lin'], [0.79, z + 'Far', 0.08, 'lin'], [0.81, z + 'FarB', 0.02, 'lin']]
    : !more ? [] : i % 2 ? [[0.2, z + 'Far', 0.08, 'lin'], [0.22, z + 'FarB', 0.02, 'lin'], [0.31, z + 'Away', 0.09, 'lin'], [0.4, z + 'NearB', 0.09, 'lin'], [0.42, z + 'Near', 0.02, 'lin']]
    : [[0.24, z + 'Up', 0.11, 'out'], [0.35, z + 'Tuck', 0.11, 'lin'], [0.45, z + 'Drop', 0.1, 'lin']])];
const mrpRunRoll = (i, round, more) => (round ? [[0.34, 0.74, 0, 360]] : more && !(i % 2) ? [[0.17, 0.46, 0, 360]] : null);
function mrpRoundPlan(F, a) {
  const all = a.blows.slice(), H0 = F.living('hero'); mrpLine(F, a, H0); const H = a.blows.map(b => b.tgt), n = H.length, f = all.slice(0, n), k = all.slice(3, 3 + n);
  f.forEach((b, i) => { b.tgt = H[i]; }); k.forEach((b, i) => { b.tgt = H[n - 1 - i]; b.L -= (3 - n) * MRP_LAP; });
  f.forEach((b, i) => { b.def = Object.assign({}, b.def, { keys: mrpRunCut('q', i, i === n - 1, true), roll: mrpRunRoll(i, i === n - 1, true) }); });
  k.forEach((b, i) => { b.def = Object.assign({}, b.def, { keys: mrpRunCut('z', i, false, i < n - 1), roll: mrpRunRoll(i, false, i < n - 1) }); });
  a.blows = f.concat(k); a.blows.forEach((b, i) => { b.i = i; }); a.mrpN = n;
}
// the ground she covers. k: how far in front of them (below 0, behind them), y: off their own row
const mrpLapPts = (V, a, P, u, dir) => {
  const n = a.mrpN, D = a.move.reach + 5, at = (b, s) => { const h = b.tgt || a.target; return { t: b.L, x: h.x - dir * D * s, y: h.y }; }, F = a.blows.slice(0, n).map(b => at(b, 1)), K = a.blows.slice(n).map(b => at(b, -1)), A = F[0], Z = F[n - 1], s = Math.sign(Z.y - A.y) || (A.y > 290 ? -1 : 1), Y = y => clamp(y, 222, 344), E = K[n - 1], h = a.blows[n - 1].tgt;
  return [{ t: A.t - 0.5, x: A.x - dir * 14, y: Y(A.y - s * 40) }, ...F, { t: (Z.t + K[0].t) / 2, x: h.x, y: Y(Z.y + s * 30) }, ...K, { t: E.t + 0.3, x: E.x - dir * 4, y: Y(E.y - s * 26) }];
};
const mrpDoublePts = (V, a, P, u, dir) => {
  const [p, q, r] = a.blows.map(b => b.L), D = a.move.reach + 5, at = (t, k, y = 0) => ({ t, x: u.x - dir * k, y: u.y + y });
  return [at(p - 0.6, 172), at(p, D), at(p + 0.17, -34, 6), at(p + 0.38, -102, 3), at(q - 0.16, -98), at(q, -D), at(q + 0.17, 40, 6), at(q + 0.4, 112, 2), at(r - 0.3, 104), at(r, a.move.reach + 5)];
};

// Moon Scythe. a.blows: four groups, each one blow on every one of them at the same moment (b.def.grp)
const MRP_LAST = [4.2, 5.35, 6.5, 8.35], MRP_LAST_AT = [[326, 310], [200, 334], [304, 300]], MRP_LAST_N = 0.28;
function mrpLastPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)), n = Math.min(3, H.length); a.blows = a.blows.filter((b, i) => i % 3 < n);
  a.blows.forEach((b, i) => { b.i = i; b.tgt = H[i % n]; b.L = a.t0 + MRP_LAST[b.def.grp - 1] + 0.001 * (i % n); }); a.target = H[0]; a.actor.mem.lastUsed = true;
  // where she stands for it: the blade goes through all three of the party's places; with fewer of them, moved over by as much as their middle is
  const m = k => H.reduce((s, h) => s + h[k], 0) / H.length; a.mrpD = { x: (m('x') - 247) * 0.8, y: clamp((m('y') - 289) * 0.8, -24, 24) };
}
const mrpLastPts = (V, a, P, u, dir) => {
  const h = a.actor, T = a.t0, D = a.mrpD || { x: 0, y: 0 }, at = (t, q) => ({ t: T + t, x: 247 + D.x - dir * (q[0] - 247), y: q[1] + D.y }), o = (t, x, y) => ({ t: T + t, x, y }), [A, B, Z] = MRP_LAST_AT, hx = h.x - dir * 6, [p, q, r, e] = MRP_LAST;
  return [o(0, h.x, h.y), o(0.8, h.x, h.y), o(1.35, hx, h.y), o(2.3, hx, h.y), o(2.8, hx - dir * 10, h.y), o(3.15, hx - dir * 34, h.y), o(3.4, hx - dir * 35, h.y), at(p - 0.16, [A[0] + 22, A[1] + 1]), at(p, A), at(p + 0.2, [A[0] - 8, A[1]]), at(p + 0.36, [A[0] - 14, A[1]]),
    at(p + 0.84, [150, 330]), at(q - 0.16, [B[0] - 26, B[1]]), at(q, B), at(q + 0.2, [B[0] + 8, B[1]]), at(q + 0.34, [B[0] + 12, B[1]]), at(q + 0.8, [392, 316]), at(q + 0.92, [402, 313]), at(r - 0.13, [A[0] + 26, A[1]]), at(r, A), at(r + 0.2, [A[0] - 6, A[1]]), at(e - 0.6, [Z[0] + 40, Z[1]]), at(e, Z), at(e + 5, Z)];
};
// one press for everyone (as the Shrouded Man's shrGroup): the first of a group takes it, the rest are given it; whoever has fallen since is left out
function mrpGroup(F, a, b) {
  const nb = a.blows[a.bi]; if (a.id !== 'mrpLast' || a.done || !nb) return;
  if (b.def.grp !== nb.def.grp) { const G = a.blows.slice(a.bi).filter(q => q.def.grp === nb.def.grp), L = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)); if (!L.length) return; a.blows.splice(a.bi, G.length, ...G.slice(0, L.length)); for (let i = 0; i < Math.min(G.length, L.length); i++) a.blows[a.bi + i].tgt = L[i]; a.blows.forEach((q, i) => { q.i = i; }); }
  else if (!nb.grade) { const no = fxHelpless(nb.tgt); nb.pressT = no ? null : b.pressT; nb.d = b.d; nb.key = no ? null : b.key; nb.grade = no ? 'miss' : b.grade; }
  a.target = nb.tgt;
}
// when her whole body turns over, in seconds of Moon Scythe: [from, to, degrees at the start, at the end]. + tips her head toward the way she faces
const MRP_ROLL = [[0.78, 1.24, 0, 360], [1.46, 1.8, 0, -52], [1.8, 2.2, -52, -62], [2.2, 2.72, -62, -360], [4.58, 5.02, 0, 360], [5.71, 6.13, 0, 360], [7.66, 8.16, 0, 360]];
const mrpRollAt = (s, R = MRP_ROLL) => { for (const [a, b, p, q] of R) if (s >= a && s < b) { const k = (s - a) / (b - a); return lerp(p, q, Math.abs(q - p) > 200 ? lerp(k, smooth(k), 0.5) : smooth(k)); } return 0; };

// how far over she is at T. The other big moves: m.roll from the move's start, a blow's own (def.roll) from that blow, m.rollHome from the last one
function mrpRollNow(a, T) {
  const m = a.move; if (a.id === 'mrpLast') return mrpRollAt(T - a.t0); if (!m.roll) return 0; let r = mrpRollAt(T - a.t0, m.roll); if (r) return r;
  if (a.done) { r = mrpRollAt(T - a.lastL - (a.tailLate || 0), m.rollHome || []); if (r) return r; }
  for (const b of a.blows) if (b.def.roll && !(a.done && b.i >= a.bi - 1)) { r = mrpRollAt(T - b.L, b.def.roll); if (r) return r; }
  return 0;
}

// (reach: she stands off far enough that the BLADE goes through the fighter at the blow, not the shaft. The shaft's end is 55 to 60 px out
// in front of her. If a pose at a blow or a reach changes, work out again where the blade is)
Object.assign(MOVES, {
  mrpSow: {
    name: 'Sowing Cut', who: 'reaper', reach: 56, delay: 0.95, mrp: 'sow',
    lead: [[0.5, 'sRun', 0.48], [0.95, 'sWind', 0.4]],
    blows: [{ at: 1.15, input: 'guard', wt: 5, str: 0.45, sow: true, keys: [[-0.07, 'sMid', 0.12, 'in'], [0, 'sCut', 0.07, 'lin'], [0.15, 'sThru', 0.15, 'out'], [0.28, 'sTurn', 0.13]] },
      { at: 1.65, input: 'guard', wt: 5, str: 0.5, sow: true, keys: [[0, 'sBack', 0.18, 'in'], [0.16, 'sOver', 0.16, 'out']] }],
    tail: [[0.38, 'sRest', 0.22], ...mrpHop(0.4)], end: 1.36,
  },
  mrpCast: {
    name: 'Broadcast', who: 'reaper', reach: 55, delay: 1.05, mrp: 'cast', spread: 'row', path: { hold: 0.1, off: 10 }, plan: mrpRowPlan,
    lead: [[0.42, 'bTake', 0.38], [0.64, 'bThrow', 0.18, 'in'], [0.78, 'bThrow', 0], [1.22, 'tRun', 0.42]],
    blows: mrpRow(3, 1.5, 0.6, { wt: 3, str: 0.35, sow: true }).map((b, i) => Object.assign(b, { keys: [...(i ? [] : [[-0.1, 'tNear', 0.16, 'in']]), [0, 'tOut', i ? 0.12 : 0.1, 'lin'],
      ...(i < 2 ? [[0.13, 'tFar', 0.13, 'lin'], [0.15, 'tFarB', 0.02, 'lin'], [0.3, 'tBack', 0.15, 'lin'], [0.45, 'tNearB', 0.15, 'lin'], [0.47, 'tNear', 0.02, 'lin']] : [[0.16, 'tFar', 0.16, 'out']])] })),
    tail: [[0.42, 'sRest', 0.26], ...mrpRun(0.44)], end: 1.54,
  },
  mrpRise: {
    name: 'Crescent', who: 'reaper', reach: 41, delay: 1.15, mrp: 'rise',
    lead: [[0.42, 'cSet', 0.4], [0.62, 'cGo', 0.2, 'in'], [1.24, 'cRun', 0.62, 'lin']],
    blows: [{ at: 1.45, input: 'guard', wt: 10, str: 1.2, big: true, keys: [[-0.09, 'cMid', 0.12, 'in'], [0, 'cLow', 0.09, 'lin'], [0.1, 'cRise', 0.1, 'out']] }],
    roll: [], rollHome: [[0.16, 0.6, 0, -360]],
    tail: [[0.26, 'cUp', 0.16, 'out'], [0.42, 'cFlip', 0.16, 'lin'], [0.58, 'cFall', 0.16, 'lin'], [0.68, 'cLand', 0.1, 'in'], [0.76, 'cLand', 0], [0.94, 'sRest', 0.18], ...mrpHop(0.96)], end: 1.92,
  },
  mrpMill: {
    name: 'Mill Wheel', who: 'reaper', reach: 59, delay: 1.2, mrp: 'mill', spread: 'row', path: { hold: 0.12, off: 0 }, plan: mrpRowPlan,
    lead: [[0.4, 'mSet', 0.38], [0.6, 'mTopA', 0.2, 'lin'], [0.75, 'mLowA', 0.15, 'lin'], [0.95, 'mWind', 0.2, 'lin'], [1.15, 'mTop', 0.18, 'lin']],
    blows: mrpRow(3, 1.35, 0.7, { wt: 6, str: 0.65 }).map((b, i) => Object.assign(b, { keys: [[0, 'mBite', 0.15, 'in'], ...(i < 2 ? [[0.1, 'mBite', 0], [0.23, 'mUp', 0.13, 'out'], [0.38, 'mRoll', 0.15, 'lin'], [0.54, 'mFall', 0.16, 'lin']] : [[0.12, 'mBite', 0]])], roll: i < 2 ? [[0.13, 0.57, 0, 360]] : null })),
    roll: [],
    tail: [[0.24, 'mBite', 0], [0.48, 'sRest', 0.24], ...mrpRun(0.5)], end: 1.6,
  },
  mrpDouble: {
    name: 'Double Back', who: 'reaper', reach: 57, delay: 1.25, mrp: 'double', roll: [], path: { slide: true, pts: mrpDoublePts },
    lead: [[0.42, 'cSet', 0.4], [0.6, 'cGo', 0.18, 'in'], [1.18, 'cRun', 0.58, 'lin']],
    blows: [{ at: 1.35, input: 'guard', wt: 6, str: 0.4, keys: [[0, 'qCut', 0.14, 'in'], [0.2, 'qThru', 0.2, 'out'], [0.36, 'tFar', 0.16, 'lin'], [0.38, 'tFarB', 0.02, 'lin']] },
      { at: 2.1, input: 'guard', wt: 6, str: 0.4, keys: [[0, 'zCut', 0.26, 'in'], [0.2, 'zThru', 0.2, 'out'], [0.34, 'tFarB', 0.14, 'lin'], [0.36, 'tFar', 0.02, 'lin'], [0.48, 'dUp', 0.12, 'out'], [0.63, 'dTuck', 0.15, 'lin']], roll: [[0.4, 0.78, 0, 360]] },
      { at: 3.0, input: 'guard', wt: 11, str: 0.7, big: true, keys: [[-0.12, 'mDrop', 0.16, 'lin'], [0, 'mBite', 0.12, 'in'], [0.2, 'mBite', 0]] }],
    tail: [[0.34, 'mBite', 0], [0.6, 'sRest', 0.26], ...mrpHop(0.64)], end: 1.6,
  },
  mrpRound: {
    name: 'Round the Field', who: 'reaper', reach: 56, delay: 1.4, mrp: 'round', spread: 'row', path: { slide: true, pts: mrpLapPts }, plan: mrpRoundPlan,
    lead: [[0.5, 'nLift', 0.48], [0.75, 'nLift', 0], [1.0, 'cSet', 0.25, 'in'], [1.26, 'cGo', 0.24, 'in'], [1.42, 'rUp', 0.16, 'out'], [1.56, 'rTuck', 0.14, 'lin'], [1.7, 'rDrop', 0.14, 'lin'], [1.84, 'tRun', 0.14, 'lin']], roll: [[1.34, 1.72, 0, 360]], rollHome: [[0.5, 0.98, 0, 360]],
    blows: [2, 2.55, 3.1, 4.06, 4.61, 5.16].map((at, i) => ({ at, input: 'guard', wt: 5, str: 0.32, seed: i > 2, keys: mrpRunCut(i > 2 ? 'z' : 'q', i % 3, i === 2) })),
    tail: mrpVault(0.24), end: 1.68,
  },
  mrpLast: {
    name: 'Moon Scythe', who: 'reaper', hint: 'She takes the moon down and hits everyone with it', reach: 56, delay: 1.9, mrp: 'last', ult: true, banner: true, spread: 'row', path: { slide: true, pts: mrpLastPts }, plan: mrpLastPlan,
    lead: [[0.42, 'uCoil', 0.4], [0.7, 'uCoil', 0], [0.82, 'uUp0', 0.12, 'out'], [1.02, 'uTuck', 0.18, 'lin'], [1.22, 'uUp', 0.2, 'lin'], [1.36, 'uHook', 0.14, 'in'], [1.46, 'uHook', 0], [1.8, 'uPlant', 0.3], [2.16, 'uPlantB', 0.34], [2.3, 'uKick', 0.12, 'in'], [2.54, 'uTuckB', 0.22, 'lin'], [2.7, 'uFall', 0.16, 'lin'], [2.8, 'uLand', 0.1, 'in'], [3.15, 'uSkid', 0.3, 'out'], [3.38, 'uSkid', 0], [3.52, 'uDrag', 0.14, 'in'], [3.9, 'uDragB', 0.38, 'lin']],
    blows: [1, 2, 3, 4].flatMap(g => [0, 1, 2].map(i => ({ at: MRP_LAST[g - 1] + 0.001 * i, input: 'guard', crash: i + 1, grp: g, wt: g === 4 ? 12 : 6, str: g === 4 ? 0.52 : 0.18, big: g === 4, keys: i ? [] : [
      // across them from the front; its weight takes her up and over them, head over heels, and round to face their backs
      [[-0.12, 'uNear', 0.18, 'in'], [0, 'uCut', 0.12, 'lin'], [0.14, 'uThru', 0.14, 'out'], [0.34, 'uPush', 0.2], [0.46, 'uOver', 0.12, 'out'], [0.62, 'uTuck2', 0.16, 'lin'], [0.8, 'uDrop', 0.18, 'lin'], [0.88, 'uAway', 0.08, 'in'], [0.98, 'uFar', 0.1, 'lin'], [1.0, 'uFarB', 0.02, 'lin']],
      // across from behind, and back over the same way
      [[0, 'uCutB', 0.14, 'in'], [0.14, 'uThruB', 0.14, 'out'], [0.32, 'uPushB', 0.18], [0.44, 'uOverB', 0.12, 'out'], [0.58, 'uTuckC', 0.14, 'lin'], [0.74, 'uDropB', 0.16, 'lin'], [0.82, 'uAwayB', 0.08, 'in'], [0.9, 'uFarB', 0.08, 'lin'], [0.92, 'uFar', 0.02, 'lin'], [1.02, 'uLow', 0.1, 'lin']],
      // up through them from the ground, and on up
      [[0, 'uCut', 0.12, 'lin'], [0.13, 'uLift', 0.13, 'lin'], [0.6, 'uRise', 0.47, 'out'], [0.95, 'uTop', 0.35], [1.14, 'uTop', 0], [1.3, 'uBall', 0.16, 'in'], [1.6, 'uBall', 0]],
      // and down
      [[-0.12, 'uFly', 0.13, 'in'], [0, 'uDown', 0.12, 'lin'], [0.13, 'uSlam', 0.13, 'lin']]][g - 1] }))),
    tail: [[0.75, 'uSlam', 0], [1.1, 'sRest', 0.35], [1.5, 'nHold', 0.4], [2.1, 'nHoldB', 0.6], ...mrpHop(2.15)], end: 3.12,
  },
  mrpReap: {
    name: 'Reap', who: 'reaper', reach: 62, delay: 1.25, mrp: 'reap', path: { slide: true, off: 30 }, plan: mrpReapPlan,
    lead: [[0.55, 'sRun', 0.5], [1.0, 'rLow', 0.42], [1.48, 'rLow', 0]],
    blows: mrpRow(3, 1.7, 0.5, { wt: 8, str: 0.72, reap: true }).map((b, i) => Object.assign(b, i ? { wt: 7, keys: [[0, 'rCut', 0.2, 'in'], [0.22, 'rSlide', 0.2, 'out']] } : { big: true, keys: [[-0.08, 'rMid', 0.13, 'in'], [0, 'rCut', 0.08, 'lin'], [0.22, 'rSlide', 0.2, 'out']] })),
    tail: [[0.34, 'rSlide', 0], [0.56, 'rEnd', 0.22, 'out'], [0.72, 'rEnd', 0], ...mrpRun(0.72)], end: 1.82,
  },
  mrpMoon: {
    name: 'Moonrise', who: 'reaper', hint: 'The moon comes up. Wheat grows on everyone', ranged: true, delay: 0.8, blows: [], bare: true, mrp: 'moon',
    lead: [[0.5, 'nLow', 0.48], [0.72, 'nLow', 0], [0.88, 'nFar', 0.16, 'in'], [0.9, 'nFarB', 0.02, 'lin'], [1.04, 'nAway', 0.14, 'lin'], [1.18, 'nNearB', 0.14, 'lin'], [1.2, 'nNear', 0.02, 'lin'], [1.42, 'nLift', 0.22, 'out'], [1.82, 'nUp', 0.4], [1.88, 'nUp', 0], [2.02, 'nHop', 0.14, 'out'], [2.14, 'nStamp', 0.12, 'in'], [2.24, 'nStamp', 0], [2.6, 'nHold', 0.36, 'out'], [3.1, 'nHoldB', 0.5], [3.8, 'idle', 0.65]], tail: [], end: 3.9,
  },
  mrpHarvest: {
    name: 'Harvest Moon', who: 'reaper', reach: 70, delay: 1.5, mrp: 'harvest', ult: true, spread: 'row', path: { hold: 0.14, off: 0 }, plan: mrpRowPlan,
    lead: [[0.6, 'hCoil', 0.55], [0.95, 'hCoil', 0], [1.07, 'hUp0', 0.12, 'out'], [1.24, 'hTuck', 0.17, 'lin'], [1.44, 'hLeap', 0.2, 'out'], [2.12, 'hHang', 0.68, 'lin'], [2.28, 'hBall', 0.16, 'in'], [2.34, 'hBall', 0]], roll: [[1.02, 1.42, 0, 360], [2.2, 2.56, 0, 360]], rollHome: [[1.12, 1.5, 0, -360]],
    blows: [{ at: 2.65, input: 'guard', wt: 10, str: 0.75, ripe: true, big: true, keys: [[-0.1, 'hFall', 0.2, 'in'], [0, 'hDown', 0.1, 'lin'], [0.13, 'hDown', 0],
        // the blade in the ground: she goes over it, head over heels, and lands turning into the next
        [0.24, 'hPush', 0.11, 'in'], [0.36, 'hvUp', 0.12, 'out'], [0.48, 'hvTuck', 0.12, 'lin'], [0.6, 'hvLand', 0.12, 'lin'], [0.69, 'tNear', 0.09, 'lin']], roll: [[0.26, 0.6, 0, 360]] },
      { at: 3.45, input: 'guard', wt: 8, str: 0.75, ripe: true, roll: [[0.32, 0.72, 0, 360]], keys: [[0, 'hRound', 0.11, 'lin'], [0.17, 'hPull', 0.17, 'lin'], [0.27, 'hTwist', 0.1, 'lin'], [0.41, 'hoUp', 0.14, 'out'], [0.56, 'hoTuck', 0.15, 'lin'], [0.74, 'hoFall', 0.18, 'lin']] },
      { at: 4.3, input: 'guard', wt: 9, str: 0.75, ripe: true, big: true, keys: [[0, 'hSlam', 0.12, 'in'], [0.16, 'hSlam', 0]] }],
    tail: [[0.6, 'hSlam', 0], [0.88, 'sRest', 0.28], ...mrpFlip(0.92)], end: 2.06,
  },
});

// where she is on her way past them at T (View.strikeAt asks). Reap runs straight through without slowing; the others are
// with each one as the blow lands, stay a moment (path.hold) and travel between. path.off: how far beyond the ends she comes in from and goes on to
function mrpSpot(V, a, T) {
  const m = a.move, dir = V.dirOf(a.actor), W = m.path; let P = a._mrpP;
  if (!P && W.pts) P = a._mrpP = W.pts(V, a, null, a.target, dir);
  if (!P) {
    P = a._mrpP = a.blows.map(b => { const u = b.tgt || a.target; return { t: b.L, x: u.x - dir * (m.reach + (V.artOf(u).front || 0)), y: u.y }; });
    const A = P[0], Z = P[P.length - 1], s = Math.sign(Z.y - A.y) || (A.y > 290 ? -1 : 1), far = (p, d, t) => ({ t, x: p.x, y: clamp(p.y + s * d, 214, 336) }); P.unshift(far(A, -W.off, A.t - 0.55)); P.push(far(Z, W.off * 1.2, Z.t + (W.slide ? 0.5 : 0.3)));
  }
  const n = P.length; if (T <= P[0].t) return { x: P[0].x, y: P[0].y }; if (T >= P[n - 1].t) return { x: P[n - 1].x, y: P[n - 1].y };
  let i = 1; while (P[i].t < T) i++; const A = P[i - 1], B = P[i], d = B.t - A.t;
  if (!W.slide) { const k = smooth(clamp((T - A.t - W.hold) / Math.max(0.05, d - W.hold - 0.06), 0, 1)); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }
  const u = (T - A.t) / d, v = (j, c) => (j <= 0 || j >= n - 1 ? 0 : (P[j + 1][c] - P[j - 1][c]) / (P[j + 1].t - P[j - 1].t)) * d, h = c => (2 * u * u * u - 3 * u * u + 1) * A[c] + (u * u * u - 2 * u * u + u) * v(i - 1, c) + (3 * u * u - 2 * u * u * u) * B[c] + (u * u * u - u * u) * v(i, c);
  return { x: h('x'), y: h('y') };
}
if (typeof View !== 'undefined') { const sa0 = View.strikeAt; View.strikeAt = function (a) { return a.move.path && mrpIs(a.actor) && a.blows.length ? mrpSpot(this, a, this.F ? this.dispTime(a, this.F.t) : a.t0) : sa0.call(this, a); }; }

// ---------------------------------------------------------------- her rule
// how: 'sow', 'grow', 'moon' going up; 'reap', 'own' (a CLEAN hit of theirs), 'broke', 'gone' going away
function mrpSet(F, h, n, how) {
  const was = h.mrpW || 0; n = clamp(n, 0, 3); if (n === was) return; h.mrpW = n;
  fightEmit(F, 'mrpWheat', { unit: h, n, was, how });
}
const mrpAll = F => F.units.concat(F.bench || []).filter(u => u.side === 'hero');
const mrpPhaseMove = (F, u) => !u.mrpMoon && u.hp <= u.hpMax / 2 ? 'mrpMoon' : null;
function mrpAi(F, u) {
  const m = u.mem, H = F.living('hero'), many = H.length > 1, W = H.map(h => h.mrpW || 0), go = id => { m.last = id; return id; };
  const phase = mrpPhaseMove(F, u);
  if (phase) return go(phase);
  if (u.mrpMoon && !m.lastUsed && u.hp <= u.hpMax * MRP_LAST_N) return go('mrpLast');
  // after the moon: Round the Field follows each Harvest Moon, and there is always another move between it and the next harvest
  if (u.mrpMoon && many && (m.last === 'mrpHarvest' || (m.last === 'mrpMoon' && F.rng() < 0.5))) return go('mrpRound');
  if (u.mrpMoon && W.filter(Boolean).length >= Math.min(2, H.length) && m.last !== 'mrpHarvest' && m.last !== 'mrpReap' && m.last !== 'mrpRound') return go('mrpHarvest');
  // (the turn after she plants, sprouts are left to grow: there is always a turn of theirs, and one of hers, to do something about it)
  if (m.last !== 'mrpReap' && (W.some(n => n >= 3) || (W.some(n => n >= 2) && m.last !== 'mrpSow' && m.last !== 'mrpCast'))) return go('mrpReap');
  // two sowings for every heavy move
  const heavy = (m.sown || 0) >= 2, L = heavy ? (many ? ['mrpRise', 'mrpMill', 'mrpDouble'] : ['mrpRise', 'mrpDouble']) : many ? ['mrpSow', 'mrpCast'] : ['mrpSow'], P = L.filter(id => id !== m.last), Q = P.length ? P : many ? L : ['mrpRise'];
  m.sown = heavy ? 0 : (m.sown || 0) + 1; return go(Q[Math.floor(F.rng() * Q.length)]);
}
KITS.reaper = { name: 'Selka, the Moon Reaper', art: 'reaper', bossy: true, hp: 23800, stats: { str: 137, mag: 84, def: 18, res: 20, spd: 56, eva: 4 }, stagger: 65, weak: [], resist: [],
  immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['mrpSow', 'mrpCast', 'mrpRise', 'mrpMill', 'mrpDouble', 'mrpReap', 'mrpMoon', 'mrpHarvest', 'mrpRound', 'mrpLast'], ai: mrpAi, phaseMove: mrpPhaseMove,
  // (Round the Field comes back to each of them: one who has fallen since is run past, nobody is cut in their place)
  onLand(F, a, b) { if (a.id === 'mrpRound' && a.blows.some(q => q.i > b.i && q.tgt.down)) { a.blows = a.blows.filter(q => q.i <= b.i || !q.tgt.down); a.blows.forEach((q, i) => { q.i = i; }); } } };
FIGHTS.reaper = { name: 'Selka, the Moon Reaper', field: 'hillsnight', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'reaper', x: 462, y: FIGHT_Y }] };
// test fights: mrp2 = sprouts on everyone, mrp3 = seed, sprout, ripe; mrpNight = the moon is up and wheat on everyone (Harvest Moon first)
FIGHTS.mrp2 = Object.assign({}, FIGHTS.reaper, { mrpW: [2, 2, 2] }); FIGHTS.mrp3 = Object.assign({}, FIGHTS.reaper, { mrpW: [3, 1, 2] }); FIGHTS.mrpNight = Object.assign({}, FIGHTS.reaper, { mrpW: [2, 3, 1], mrpMoon: true });
if (typeof withParty === 'function') for (const id of ['reaper', 'mrp2', 'mrp3', 'mrpNight']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = mrpOf(F); if (!u) return F; u.mrpMoon = !!def.mrpMoon; u.mrpRipe = 0;
    if (def.mrpW) F.units.filter(q => q.side === 'hero').forEach((h, i) => { h.mrpW = def.mrpW[i] || 0; }); return F;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { const k = mrpIs(from) && to && d ? (d.reap ? 1 + MRP_UP[to.mrpW || 0] : d.ripe && to.mrpW ? 1 + MRP_UP[3] : 1) : 1; return fd0(from, to, d, m, k === 1 ? mul : (mul == null ? 1 : mul) * k, K); };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    const r = em0(F, type, data), B = data && (type === 'land' || type === 'turn' || type === 'act') ? mrpOf(F) : null; if (!B) return r;
    // it grows as her turn starts
    if (type === 'turn' && data.unit === B && !B.down) for (const h of F.living('hero')) if (h.mrpW) mrpSet(F, h, h.mrpW + 1, 'grow');
    if (type === 'act' && data.act.id === 'mrpMoon' && !B.mrpMoon) { B.mrpMoon = true; fightEmit(F, 'mrpMoonUp', { unit: B }); for (const h of F.living('hero')) mrpSet(F, h, (h.mrpW || 0) + 1, 'moon'); }
    if (type === 'land' && data.act) {
      const a = data.act, b = data.blow, h = b && (b.tgt || a.target), g = data.grade; if (b && a.actor === B) mrpGroup(F, a, b);
      if (a.actor === B && h && h.side === 'hero') {
        const D = b.def || {};
        if (D.sow && g !== 'clean' && !data.evaded && !h.down && !B.down) mrpSet(F, h, h.mrpW ? h.mrpW + 1 : B.mrpMoon ? 2 : 1, 'sow');
        if (D.seed && !h.mrpW && g !== 'clean' && !data.evaded && !h.down && !B.down) mrpSet(F, h, 1, 'sow');          // (Round the Field: a seed, and only where there is nothing)
        if ((D.reap || D.ripe) && h.mrpW) {
          const ripe = D.ripe || h.mrpW >= 3, n = ripe && g !== 'clean' && !data.evaded && !B.down ? Math.min(B.hpMax - B.hp, Math.round(B.hpMax * MRP_HEAL)) : 0;
          if (ripe) B.mrpRipe++; mrpSet(F, h, 0, 'reap'); if (n > 0) { B.hp += n; fightEmit(F, 'heal', { unit: B, heal: n }); }
        }
      } else if (a.actor.side === 'hero' && g === 'clean' && data.dmg > 0) for (const q of [a.actor, a.partner]) if (q && q.mrpW && (q !== a.actor || a.mrpCut !== a.actor)) { if (q === a.actor) a.mrpCut = q; mrpSet(F, q, q.mrpW - 1, 'own'); }
      if (data.broke === B) for (const q of mrpAll(F)) if (q.mrpW) mrpSet(F, q, 0, 'broke');
      if (B.down || B.hp <= 0) for (const q of mrpAll(F)) if (q.mrpW) mrpSet(F, q, 0, 'gone');
      for (const q of F.units) if (q.side === 'hero' && q.down && q.mrpW) mrpSet(F, q, 0, 'gone');
    }
    return r;
  };
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks mrpStatuses)
const MRP_ST = [null, 'mrpSeed', 'mrpSprout', 'mrpRipe'];
function mrpStatuses(F, u, add) { if (!u.down && u.side === 'hero' && u.mrpW && mrpOf(F)) add(MRP_ST[u.mrpW]); }
if (typeof GLOSSARY !== 'undefined') {
  const tail = ' Reap hits only fighters with wheat. Land a CLEAN hit on her and your own wheat is cut back a step. Breaking her cuts everyone\'s.';
  for (const g of [
    { id: 'mrpSeed', name: 'Seed', icon: 'mrpSeed', short: 'She planted wheat on them. It grows each time her turn comes. Their CLEAN hit on her cuts it back a step.', full: 'The Moon Reaper planted wheat at their feet. It grows a step at the start of each of her turns: seed, sprout, ripe.' + tail },
    { id: 'mrpSprout', name: 'Sprout', icon: 'mrpSprout', short: 'Reap hits them 40% harder. Next turn it is ripe. Their CLEAN hit on her cuts it back a step.', full: 'Their wheat is half grown. Reap hits them 40% harder, and it is ripe at the start of her next turn.' + tail },
    { id: 'mrpRipe', name: 'Ripe Wheat', icon: 'mrpRipe', short: 'Reap hits them 90% harder and heals her. Their CLEAN hit on her cuts it back a step.', full: 'Their wheat is ready to cut. Reap hits them 90% harder and heals her, unless they block it CLEAN.' + tail },
  ]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
}
function mrpIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.mrpSeed) return;
  const pal = { k: '#141020', b: '#84b0f4', w: '#ffffff', s: '#5c4854', g: '#3c7038', G: '#a0d868', y: '#b88828', Y: '#ffd860', h: '#fff4c0' };
  STATUS_ART.mrpSeed = { pal, rows: ['.......', '...k...', '..kwk..', '.kwbbk.', '.kbbbk.', '..kkk..', '.sssss.'] };
  STATUS_ART.mrpSprout = { pal, rows: ['.......', 'GG...GG', '.GG.GG.', '..GgG..', '...g...', '...g...', '.sssss.'] };
  STATUS_ART.mrpRipe = { pal, rows: ['...h...', '..YhY..', '.yYhYy.', '..YYY..', '.yYyYy.', '...y...', '..sys..'] };
}
mrpIcons(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mrpIcons);          // (the table of icons, js/main.js, loads after this)
