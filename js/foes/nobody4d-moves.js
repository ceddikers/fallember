'use strict';
// THE SECRET BOSS, FORM 4: THE WHOLE ROAD (plan 51, section 7), his last big one: the rules and the blows, data only. Loads after nobody4c-moves.js. How it looks:
// nobody4-place.js (the places going by) and nobody4-road.js (him, you, and what breaks).
//
// Once, when he is down to a quarter. He puts you through the road, and the combo goes down the whole game, a few hits and a big one in each place, and the big one is what sends
// you on into the next. A different one of you each time. Then straight up, all the way back, and he lands on the road so hard that it comes down.
//   0 the sky      through the road with a heel, then he rides you down, standing on your back
//   1 the Steppe   he has you by the ankle: over his head and into the ground, forward, back, forward; and through the Abbey's front doors with you
//   2 the Abbey    the three swords bat you about, and he isn't looking; then both his boots, and out through the window
//   3 the Mere     he skates round you with the long one; then the heavy one, into the ice, and the piece you are standing on goes up
//   4 the mist     he comes out of it from in front, from behind, from over you; then through a tree with you
//   5 the Cliff Road   everything stops. Three shoves. And up
//   6              a long way up, and then down on the middle of the road, on everybody
// Block the big one of a place perfectly (or dodge it): it doesn't stop him, but the next place is a hit shorter, and the last blow loses a twelfth of its strength (a half, for all six).
// After it the road is on the ground (F.nobLanded): no more rally, and he leaves your moves alone. Just the fight.
const N4_ROAD = { at: 0.25, half: 0.5, crash: 0.72,
  // h: the quick ones, e: the big one; go: when the place after it is there
  L: [{ h: [2.3, 3.75, 4.2], e: 5.2, id: 'sky' }, { h: [6.35, 6.8, 7.25], e: 8.2, id: 'steppe' }, { h: [9.1, 9.55, 10.0], e: 11.0, id: 'abbey' }, { h: [12.1, 12.6, 13.1], e: 14.1, id: 'mere' }, { h: [15.3, 15.8, 16.3], e: 17.3, id: 'mistpine' }, { h: [19.0, 19.42, 19.84], e: 21.0, id: 'cliff' }],
  Z: 25.4, home: 2.5 };
const N4_WAYK = ['rwBoot', 'rwSlam', 'rwBat', 'rwSkate', 'rwMist', 'rwShove'], N4_WAYE = ['rwDown', 'rwDoor', 'rwPane', 'rwPlate', 'rwTree', 'rwUp'];
function nobWholeKeys(N) {
  const G = N4_ROAD, K = [[0.3, 'alLook', 0.2], [0.62, 'alNeck', 0.2], [0.8, 'alNeck', 0], [1.0, 'alNeck2', 0.14], [1.24, 'alNeck2', 0], [1.46, 'rwSee', 0.2], [1.6, 'anSq', 0.12]], h = (i, j) => G.L[i].h[j], e = i => G.L[i].e, put = (i, j, L) => { if (!N.no[i] || j) for (const k of L) K.push([h(i, j) + k[0], ...k.slice(1)]); }, big = (i, L) => { for (const k of L) K.push([e(i) + k[0], ...k.slice(1)]); };
  put(0, 0, [[-0.4, 'wcRise', 0.14], [-0.2, 'ovAxeW', 0.16], [-0.08, 'ovAxeW', 0], [0, 'ovAxe', 0.08, 'in'], [0.16, 'ovAxe', 0], [0.5, 'ovDive', 0.2]]); K.push([3.2, 'ovDive', 0], [3.44, 'rwRide', 0.2]);
  for (const j of [1, 2]) put(0, j, [[-0.2, 'rwRide', 0], [-0.08, 'wcHang', 0.1], [0, 'rwStomp', 0.07, 'in'], [0.16, 'rwRide', 0.14]]); big(0, [[-0.5, 'rwRide', 0], [-0.3, 'wcHang', 0.18], [-0.08, 'wcHang', 0], [0, 'wcStamp', 0.08, 'in'], [0.2, 'rwRide', 0.2], [0.5, 'rwGrab', 0.16], [0.74, 'rwHaul', 0.2]]);
  [0, 1, 2].forEach(j => put(1, j, [[-0.28, 'rwHaul', 0.12], [-0.13, 'rwOver', 0.14], [0, 'rwPut', 0.1, 'in'], [0.1, 'rwPut', 0]])); big(1, [[-0.62, 'rwHaul', 0.2], [-0.2, 'rwHaul', 0], [-0.1, 'rwOver', 0.1, 'lin'], [0, 'rwRam', 0.09, 'lin'], [0.2, 'rwRam', 0], [0.5, 'nlkIdle', 0.24]]);
  K.push([h(2, 0) + 0.1, 'nlkIdle', 0], [h(2, 1) - 0.1, 'nlkYawn', 0.26], [h(2, 2) + 0.1, 'nlkYawn', 0], [h(2, 2) + 0.4, 'rwSee', 0.2]); big(2, [[-0.4, 'wcCoil', 0.16], [-0.1, 'wcCoil', 0], [0, 'ovBoth', 0.08, 'in'], [0.2, 'ovBoth', 0], [0.5, 'kpTake', 0.24]]);
  [0, 1, 2].forEach(j => put(3, j, [[-0.24, 'rwGlide', 0.14], [-0.1, 'hfAw', 0.12], [-0.04, 'hfAm', 0.05, 'lin'], [0, 'hfA', 0.05, 'lin'], [0.12, 'hfAf', 0.1, 'out'], [0.22, 'rwGlide', 0.12]])); big(3, [[-0.44, 'hdHigh', 0.24], [-0.16, 'hdHighS', 0], [-0.08, 'hdOver', 0.08, 'lin'], [0, 'hdDown', 0.07, 'lin'], [0.3, 'hdDown', 0], [0.5, 'ovDive', 0.2]]);
  put(4, 0, [[-0.3, 'ovDive', 0.1], [-0.1, 'ovBootW', 0.14], [0, 'ovBoot', 0.07, 'in'], [0.12, 'ovBoot', 0], [0.26, 'ovDive', 0.14]]); put(4, 1, [[-0.14, 'wcCoil', 0.14], [0, 'wcKnee', 0.07, 'in'], [0.12, 'wcKnee', 0], [0.26, 'wcTuck', 0.14]]); put(4, 2, [[-0.14, 'ovAxeW', 0.14], [0, 'ovHeel', 0.07, 'in'], [0.12, 'ovHeel', 0], [0.3, 'wcTuck', 0.16]]);
  big(4, [[-0.56, 'rwSee', 0.2], [-0.2, 'wcCoil', 0.16], [-0.08, 'wcCoil', 0], [0, 'ovBoth', 0.07, 'in'], [0.3, 'ovBoth', 0], [0.56, 'nlkIdle', 0.2], [0.9, 'rwWalk', 0.2]]);
  put(5, 0, [[-0.1, 'anPushW', 0.14], [0, 'anPush', 0.07, 'in'], [0.14, 'anPush', 0]]); put(5, 1, [[-0.14, 'ovBootW', 0.14], [0, 'ovLow', 0.07, 'in'], [0.12, 'ovLow', 0]]); put(5, 2, [[-0.14, 'ovBootW', 0.14], [0, 'ovBoot', 0.07, 'in'], [0.14, 'ovBoot', 0], [0.34, 'rwSee', 0.18]]);
  big(5, [[-0.5, 'rwSee', 0], [-0.22, 'anDown2', 0.22], [-0.08, 'anDown2', 0], [0, 'anUp', 0.07, 'in'], [0.2, 'anUp', 0], [0.44, 'wcRise', 0.2]]); const Z = G.Z; K.push([Z - 2.5, 'wcRise', 0], [Z - 2.2, 'rwHigh', 0.3], [Z - 1.1, 'rwHigh', 0], [Z - 0.8, 'rwTop', 0.2], [Z - 0.1, 'rwTop', 0], [Z, 'rwRide', 0.1, 'in']); return K;
}
function nobWholePlan(F, a) {
  const D = a.move.blows, G = N4_ROAD, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, B = [], T = G.L.map((L, i) => M[i % n]); a.nb = { id: 'road', own: true, R, M, T, no: {}, brk: 0, Z: G.Z };
  G.L.forEach((L, i) => { L.h.forEach((t, j) => { const b = nobMk(a, D[0], t, T[i]); b.def.k = N4_WAYK[i]; b.rw = [i, j]; B.push(b); }); const b = nobMk(a, D[1], L.e, T[i]); b.def.k = N4_WAYE[i]; b.rw = [i, 3]; B.push(b); }); R.forEach((h, i) => B.push(nobMk(a, D[2], G.Z + 0.001 * i, h))); nobSet(a, B, nobWholeKeys(a.nb)); a.actor.mem.road = true; a.actor.mem.ans = null; nobRallySet(F, 0, 'left');
}
// the big one of a place, stopped: the next place's first hit is gone
function nobWholeBroke(F, a, b) {
  const N = a.nb, i = b.rw[0]; N.brk++; for (const q of a.blows) if (q.def.last) q.def.str = a.move.blows[2].str * (1 - N4_ROAD.half * N.brk / N4_ROAD.L.length); const k = a.blows.findIndex(q => q.rw && q.rw[0] === i + 1 && q.rw[1] === 0); if (k > b.i) { a.blows.splice(k, 1); a.blows.forEach((q, j) => { q.i = j; }); N.no[i + 1] = 1; a.callKeys = nobWholeKeys(N).map(q => [a.t0 + q[0], q[1], q[2], q[3]]).sort((p, q) => p[0] - q[0]); }
  fightEmit(F, 'nobWay', { unit: a.actor, act: a, by: b.tgt, n: N.brk });
}
{
  const mk = (k, str, wt, o) => Object.assign({ at: 2.3, input: 'guard', k, keys: [[0, 'ovBoot', 0.1]], wt, str }, o);
  MOVES.nobWhole = Object.assign({ name: 'The Whole Road', banner: true, who: 'nobody', reach: 25, delay: 1.2, ranged: true, links: true, road: true, spread: 'row', mix: true, plan: (F, a) => nobWholePlan(F, a), lead: [],
    blows: [mk('rwBoot', 0.1, 7, { body: true }), mk('rwDown', 0.22, 12, { end: true, big: true, body: true }), mk('rwAll', 0.62, 20, { end: true, crash: 1, last: 1, big: true })],
    tail: [[0.3, 'rwRide', 0], [0.5, 'rwBrace', 0.2], [0.72, 'rwBrace', 0], [0.8, 'rwKneel', 0.08, 'in'], [2.5, 'rwKneel', 0], [2.9, 'n3Stand', 0.4], [3.2, 'n3Stand', 0], [3.34, 'n4Fly', 0.14], [3.9, 'n4Fly', 0], [4.06, 'n3Land', 0.12], [4.4, 'idle', 0.28]], end: 4.5 }, N4_OFF, { stopTail: [[0.3, 'n3Off', 0.1, 'out'], [0.72, 'n3Off', 0], [0.8, 'rwKneel', 0.08, 'in'], [2.5, 'rwKneel', 0], [2.9, 'n3Stand', 0.4], [3.2, 'n3Stand', 0], [3.4, 'n3Walk', 0.2], [4.1, 'n3Walk', 0], [4.4, 'idle', 0.28]], stopEnd: 4.5 });
  // (a big one that was stopped doesn't end it, all but the last)
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (!a.move.road || !b.def.end || b.def.last) return fr0(F, a, b); b.def.end = false; let r; try { r = fr0(F, a, b); } finally { b.def.end = true; } if (nobSafe(b)) nobWholeBroke(F, a, b); return r; };
  // once, at a quarter; and nothing finishes him before it
  const due = (F, B) => !!B && !!KITS[B.kind].four && !B.mem.road && !B.down && B.hp <= B.hpMax * N4_ROAD.at;
  const ai0 = KITS.nobody4.ai; KITS.nobody4.ai = (F, u) => { const m = u.mem; if (due(F, u)) { m.mine = m.ans = m.all = null; return 'nobWhole'; } if (F.nobLanded) { m.mine = m.ans = m.all = null; const L = N4_LAND.filter(k => k !== m.prev); return (m.prev = L[Math.floor(nobRoll(F, 131) * L.length)]); } return ai0(F, u); };
  const fd0 = fightDamage; fightDamage = function (from, to) { const r = fd0.apply(this, arguments); return to && to.side === 'enemy' && KITS[to.kind].four && !to.mem.road ? Math.min(r, Math.max(0, to.hp - 1)) : r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = fe0(F), B = nobOf(F); if (!B || !KITS[B.kind].four || F.over) return r; if (a && a.id === 'nobWhole' && a.actor === B) { F.nobLanded = true; B.mem.mine = B.mem.ans = null; if (F.rally) { F.rally.n = 0; F.rally.calm = 0; F.rally.on = false; } }
    if (F.nobLanded) { B.mem.ans = B.mem.mine = null; return r; } if (due(F, B)) B.next = F.now; return r;
  };
  const rs0 = nobRallySet; nobRallySet = function (F, n, how) { return F.nobLanded && n ? undefined : rs0(F, n, how); };
}
// what he does down on the ground: the ones that don't need the drop under the road
const N4_LAND = ['nobRide', 'nobHalf', 'nobBack', 'nobSeat', 'nobWhich', 'nobKeep'];
KITS.nobody4.moves.push('nobWhole');
