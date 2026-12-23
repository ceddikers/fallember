'use strict';
// THE HARBOUR MASTER, the second half (docs/plan/75-area-4-enemies.md 6.3): she tells it to look, and the hill turns round. It has a face. From here on it joins in: she
// rides on its hand, and it plays with the boats. The first half and her rule, ORDERS: harbourmaster-moves.js. How this looks: harbourmaster2-fx.js.
//
//   hbmLook    Look                    the fog comes in over everything; two lights in it; and it's looking at you (once, at half)
//   hbmRide    All Aboard              she comes past standing on its fingers; it throws her; and it rakes them home (3)
//   hbmToy     Toy Boat                it puts a boat down and spins it. She keeps it going with the whistle (4)
//   hbmPoke    It Only Wants to See    one finger, very gently. It doesn't know how big it is (2)
//   hbmBring   BRING THEM IN           under 15%, once: every boat in the harbour comes up over the pier, and she runs across the tops of them (10)

const HBM2_BT = {
  hbmRide: [[1.0, 0.8], [0.86, 1.15], [1.2, 0.7]], hbmToy: [[0.62, 0.62, 0.86], [0.5, 0.84, 0.5], [0.86, 0.46, 0.7]], hbmPoke: [[1.9, 1.5], [2.4, 1.05], [1.6, 1.95]],
  hbmBring: [[0.44, 0.44, 1.05, 0.62, 0.95, 1.3, 0.95, 1.2, 1.7], [0.62, 0.36, 1.0, 0.78, 0.86, 1.45, 0.82, 1.35, 1.35], [0.36, 0.7, 0.95, 0.56, 1.1, 1.2, 1.1, 1.1, 2.0]],
};
function hbmLookPlan(F, a) {
  const u = a.actor; a.hbm = { blow: 0.95, fog: [1.5, 2.55], sw: 2.75, eyes: 3.3, clear: [3.9, 5.0] }; a.tw = { P: [[0, u.x, 0], [0.3, u.x, 0], [0.8, u.x + 16, -8, 'walk'], [5.86, u.x + 16, -8], [6.24, u.x, 0]], fl: [[0, 1], [0.24, 0], [5.15, 1]], home: { at: 9, dur: 0.1 } };
  jgLead(a, [[0.24, 'walk', 0.16], [0.72, 'walk', 0], [0.92, 'hlA', 0.16], [1.02, 'hlB', 0.12, 'in'], [2.3, 'hlB', 0], [2.7, 'hlA', 0.34], [5.0, 'hlA', 0], [5.25, 'hlP', 0.16, 'in'], [5.9, 'hlP', 0], [6.2, 'idle', 0.26]]);
}
// H: where its hand is: [sec, x, y, how high]. x, y is the place its fingers are over
function hbmRidePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [g1, g2] = jgBeat(F, a, HBM2_BT.hbmRide), A = 2.0, B = A + g1, C = B + g2, w = i => W[i], y0 = Math.max(238, w(0).y - 9), m = A + Math.min(0.42, g1 * 0.44), on = 1.16, hx = u.x - 14, gy = y => y - u.y + 3, S = [[on, hx + 10, y0, 8]];
  const H = [[0.4, AW + 170, y0, 60], [0.92, hx, y0, 2], [on, hx, y0, 2], [on + 0.24, hx + 16, y0, 6], [A, w(0).x + 14, y0, 3], [A + 0.16, w(0).x - 50, y0, 12], [m, 40, y0 - 4, 84], [m + 0.24, 16, y0, 230], [C - 0.34, w(2).x - 76, w(2).y + 3, 210], [C - 0.12, w(2).x - 62, w(2).y + 3, 4], [C, w(2).x + 4, w(2).y + 3, 0], [C + 0.3, w(2).x + 150, w(2).y + 3, 2], [C + 0.74, AW + 190, w(2).y, 60]];
  const P = [[0.06, u.x, 0], [0.9, u.x, 0], [on, hx + 38, gy(y0), null, 84, 18], [on + 0.24, hx + 54, gy(y0), null, 88], [A, w(0).x + 52, gy(y0), 'in', 85], [A + 0.16, w(0).x - 12, gy(y0), 'lin', 94], [m, 78, gy(y0), null, 158], [m + (B - m) * 0.46, lerp(78, w(1).x + 60, 0.55), lerp(gy(y0), twnGy(a, w(1), 1), 0.6), 'lin', 192], [B - 0.1, w(1).x + 54, twnGy(a, w(1), 1), null, 72], [B, w(1).x + 46, twnGy(a, w(1), 1), 'in', 0]]; void S;
  a.hbm = { W, A, B, C, m, H, on }; twnSet(F, a, { after: true, P, fl: [[0, 1], [m, 0], [m + 0.1, 1]], home: { at: 0.42, dur: 0.62, face: 0 } },
    [[0.24, 'sgHaul', 0.18], [0.84, 'sgHaul', 0], [on - 0.1, 'jpU', 0.12], [on + 0.1, 'rdA', 0.14], [A - 0.12, 'rdA', 0], [A, 'rdC', 0.08, 'in'], [A + 0.18, 'rdC', 0], [m, 'jpU', 0.12], [m + 0.14, 'jr0', 0.1], [B - 0.16, 'jr2', B - m - 0.32, 'lin'], [B - 0.1, 'jhA', 0.05], [B, 'jhC', 0.08, 'in'], [B + 0.14, 'jhF', 0.12, 'out'], [B + 0.3, 'jhF', 0], [C - 0.1, 'sgHand', 0.14], [C + 0.1, 'sgHand', 0]],
    [twnB(a, A, w(0), Object.assign({ pk: 'hook', far: true }, HBM_MD)), twnB(a, B, w(1), Object.assign({ pk: 'hook' }, HBM_MD, { str: 1 })), twnB(a, C, w(2), Object.assign({ pk: 'claw', far: true, hstBack: true }, HBM_HV, { str: 1.2 }))]);
}
function hbmToyPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, HBM2_BT.hbmToy), T = [2.3]; for (const g of G) T.push(T[T.length - 1] + g); a.hbm = { W, T, down: 1.0, twist: 1.42 }; const K = [[0.2, 'run', 0.16], [0.42, 'run', 0], [0.66, 'ldU', 0.2], [1.3, 'ldU', 0], [1.42, 'ldC', 0.1, 'in'], [1.7, 'ldC', 0]]; T.forEach((t, i) => K.push([t - 0.16, 'wsB', 0.14], [t, i === 3 ? 'ldD' : 'ldC', 0.1, 'in'], [t + 0.12, i === 3 ? 'ldD' : 'ldC', 0]));
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.46, u.x + 44, -8, 'walk']], fl: [[0, 0], [0.5, 1]], home: { at: 0.8, dur: 0.44 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'boat', far: true, hbmN: i }, i === 3 ? HBM_HV : HBM_LT, i === 3 ? { str: 1.1 } : { str: 0.68 }))));
}
function hbmPokePlan(F, a) { const u = a.actor, W = jgWho(F, a, 2), G = jgBeat(F, a, HBM2_BT.hbmPoke), T = [G[0], G[0] + G[1]]; a.hbm = { W, T }; twnSet(F, a, { P: [[0.06, u.x, 0], [0.4, u.x + 30, -4, 'walk']], fl: [[0, 0], [0.44, 1]], home: { at: 0.8, dur: 0.44 } }, [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.6, 'hlP', 0.18], [T[0], 'hlP', 0], [T[0] + 0.26, 'ltA', 0.24], [T[1] - 0.5, 'ltA', 0], [T[1] - 0.26, 'hlP', 0.2]], T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'finger', far: true, hbmN: i }, HBM_HV, { str: i ? 1.35 : 1.0 })))); }

// BRING THEM IN. Boats: { k: how big, T: when it gets there, w: who's in its way, v: how fast, dk: how high its deck is }
function hbmBringPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 10), G = jgBeat(F, a, HBM2_BT.hbmBring), T = [3.0]; for (const g of G) T.push(T[T.length - 1] + g); const w = i => W[i], y = i => twnGy(a, w(i), 1), bx = (i, v, s) => w(i).x + 40 + v * (T[i] - s), VM = 330;
  const boats = [0, 1, 2].map(i => ({ k: i, T: T[i], w: w(i), v: 560 + 60 * i, dk: 16, L: 62 })).concat([3, 5].map((i, n) => ({ k: 3 + n, T: T[i], w: w(i), v: VM, dk: 27, L: 104 })));
  const stem = 372, top = 150, on1 = T[3] - 0.34, j1 = T[4] - 0.3, on2 = T[4] + Math.min(0.4, G[4] * 0.45), off2 = T[5] + 0.12, up = T[6] - 0.62, sg = T[9] - 1.02; const bd = (i, s) => [bx(i, VM, s) + 34, y(i) - 1];
  const P = [[0.06, u.x, 0], [0.5, u.x - 10, 0, 'walk'], [on1 - 0.34, u.x - 10, 0], [on1, ...bd(3, on1), null, 27, 40]]; for (let s = on1 + 0.06; s < j1; s += 0.06) P.push([s, ...bd(3, s), 'lin', 27]);
  P.push([j1, ...bd(3, j1), 'lin', 27], [(j1 + T[4]) / 2, (bd(3, j1)[0] + w(4).x + 50) / 2, y(4), null, 74], [T[4], w(4).x + 46, y(4), 'in', 10], [T[4] + 0.1, w(4).x + 52, y(4), 'lin', 12], [(T[4] + on2) / 2 + 0.06, (w(4).x + 52 + bd(5, on2)[0]) / 2, (y(4) + y(5)) / 2, 'lin', 92], [on2, ...bd(5, on2), 'in', 27]); for (let s = on2 + 0.06; s < off2; s += 0.06) P.push([s, ...bd(5, s), 'lin', 27]);
  P.push([off2, ...bd(5, off2), 'lin', 27], [(off2 + up) / 2 + 0.04, 318, -30, 'lin', 170], [up, stem + 30, -44, 'in', top - 36], [T[7] - 0.36, stem + 22, -44, null, top - 36], [T[7] - 0.2, w(7).x + 84, y(7), null, 150], [T[7] - 0.1, w(7).x + 58, y(7), null, 78], [T[7], w(7).x + 46, y(7), 'in', 0], [T[7] + 0.26, w(7).x + 52, y(7)]);
  const an = s => hbmAnchor(a.hbm, s); a.hbm = { W, T, boats, stem, top, up, y: i => y(i), sg, on1, on2, off2, end: T[9], rides: T[8] - 0.52 }; { const A0 = an(T[8] - 0.52), H = 56; P.push([T[8] - 0.56, A0.x + 6, A0.y - u.y + 2, null, A0.z + 12, 30]); for (let s = T[8] - 0.5; s <= T[8] + 0.3; s += 0.05) { const q = an(s); P.push([s, q.x + 8, q.y - u.y + 2, 'lin', q.z + 12]); } void H; }
  P.push([T[8] + 0.62, u.x - 34, 0, null, 0, 34], [T[9], u.x - 34, 0]);
  const K = [[0.22, 'walk', 0.16], [0.46, 'walk', 0], [0.8, 'blA', 0.24], [1.0, 'blB', 0.12, 'in'], [1.3, 'blA', 0.2], [1.5, 'blB', 0.12, 'in'], [1.8, 'blA', 0.2], [2.0, 'blB', 0.12, 'in'], [2.3, 'blA', 0.2], [T[2], 'blB', 0.16], [on1 - 0.42, 'hoD', 0.14], [on1 - 0.24, 'hoU', 0.12], [on1, 'hoD', 0.12], [T[3], 'blA', 0.14], [j1 - 0.04, 'hoD', 0.1], [j1 + 0.12, 'jpU', 0.12], [T[4] - 0.08, 'jhA', 0.06], [T[4], 'jhC', 0.07, 'in'], [T[4] + 0.14, 'jr0', 0.08], [on2 - 0.06, 'jrB', on2 - T[4] - 0.2, 'lin'], [on2 - 0.02, 'jrBe', 0.02], [on2, 'hoD', 0], [on2 + 0.16, 'blA', 0.12], [T[5], 'blB', 0.08, 'in'], [off2, 'hoD', 0.1], [off2 + 0.16, 'hoU', 0.12], [up - 0.06, 'hoU', 0], [up + 0.06, 'hoD', 0.1], [T[6] - 0.1, 'blA', 0.2], [T[6], 'blB', 0.08, 'in'],
    [T[7] - 0.44, 'hoD', 0.12], [T[7] - 0.3, 'jpU', 0.1], [T[7] - 0.1, 'jhA', 0.1], [T[7], 'jhC', 0.07, 'in'], [T[7] + 0.14, 'jhF', 0.12, 'out'], [T[8] - 0.72, 'jhF', 0], [T[8] - 0.6, 'hoU', 0.12], [T[8] - 0.5, 'anH', 0.1], [T[8] - 0.12, 'anH', 0], [T[8], 'anK', 0.1, 'in'], [T[8] + 0.26, 'anH', 0.16], [T[8] + 0.36, 'hoU', 0.1], [T[8] + 0.62, 'hoD', 0.1], [sg, 'blA', 0.2], [sg + 0.16, 'blB', 0.08, 'in'], [sg + 0.3, 'blA', 0.1], [sg + 0.42, 'blB', 0.08, 'in'], [T[9] - 0.3, 'blA', 0.16], [T[9] - 0.02, 'sgHand', 0.08, 'in'], [T[9] + 0.3, 'sgHand', 0]];
  const wt = i => (i === 9 ? Object.assign({}, HBM_HV, { str: 2.1, wt: 15 }) : i === 6 ? Object.assign({}, HBM_HV, { str: 1.05 }) : i === 7 || i === 8 ? Object.assign({}, HBM_MD, { str: 0.8 }) : Object.assign({}, HBM_LT, { str: i < 3 ? 0.5 : 0.62 })), PKS = ['boat', 'boat', 'boat', 'boat', 'hook', 'boat', 'anchor', 'hook', 'anchor', 'palm'];
  twnSet(F, a, { after: true, P, fl: [[0, 0], [0.5, 1]], home: { at: 1.7, dur: 0.44 } }, K, T.map((t, i) => twnB(a, t, w(i), Object.assign({ pk: PKS[i], hbmN: i, far: i !== 4 && i !== 7 }, wt(i)))));
}
// the anchor hanging off the big ship's bow: where it is, s seconds in (x; y the row it's over; z how high)
function hbmAnchor(P, s) {
  const T = P.T, R = { x: P.stem + 34, y: 246, z: 30 }, sw = (h, t0, d) => { const G = { x: h.x + 16, y: h.y + 2, z: 8 }, B = { x: P.stem + 74, y: lerp(R.y, G.y, 0.6), z: 58 }; if (s < t0 - d) return null; const k1 = clamp((s - t0 + d) / (d * 0.5), 0, 1), k2 = clamp((s - t0 + d * 0.5) / (d * 0.5), 0, 1), k3 = clamp((s - t0) / 0.55, 0, 1), mx = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), z: lerp(p.z, q.z, k) }); if (s < t0 - d * 0.5) return mx(R, B, k1 * k1 * (3 - 2 * k1)); if (s < t0) return mx(B, G, k2 * k2); return mx(G, R, k3 * k3 * (3 - 2 * k3)); };
  return (s >= T[8] - 0.8 ? sw(P.W[8], T[8], 0.8) : null) || sw(P.W[6], T[6], 0.6) || R;
}
Object.assign(MOVES, {
  hbmLook: { name: 'Look', who: 'harbourmaster', hint: 'The hill at the end of the pier turns round', ranged: true, bare: true, delay: 0.5, prep: hbmLookPlan, lead: [], blows: [], tail: [], end: 6.3 },
  hbmRide: Object.assign({ name: 'All Aboard', who: 'harbourmaster', delay: 1.2, prep: hbmRidePlan, lead: [], blows: hbmBare(3), tail: [[0.4, 'sgHand', 0], [0.62, 'run', 0.18], [1.04, 'run', 0], [1.28, 'idle', 0.24]], end: 1.32, camTall: 150 }, HBM_ROW),
  hbmToy: Object.assign({ name: 'Toy Boat', who: 'harbourmaster', delay: 1.2, prep: hbmToyPlan, lead: [], blows: hbmBare(4), tail: [[0.4, 'ldD', 0], [0.7, 'ltA', 0.24], [0.84, 'run', 0.16], [1.14, 'run', 0], [1.36, 'idle', 0.22]], end: 1.4, camTall: 130 }, HBM_ROW),
  hbmPoke: Object.assign({ name: 'It Only Wants to See', who: 'harbourmaster', delay: 1.1, prep: hbmPokePlan, lead: [], blows: hbmBare(2), tail: [[0.4, 'hlP', 0], [0.7, 'ltA', 0.24], [0.84, 'run', 0.16], [1.14, 'run', 0], [1.36, 'idle', 0.22]], end: 1.4, camTall: 150 }, HBM_ROW),
  hbmBring: Object.assign({ name: 'BRING THEM IN', who: 'harbourmaster', ult: true, delay: 1.5, prep: hbmBringPlan, lead: [], blows: hbmBare(10), tail: [[0.9, 'sgHand', 0], [1.3, 'ltA', 0.3], [1.66, 'ltA', 0], [1.8, 'run', 0.16], [2.1, 'run', 0], [2.36, 'idle', 0.26]], end: 2.4, camTall: 170 }, HBM_ROW),
});
function hbm2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax; if (k <= HBM_HALF && !u.hbmHalf) { u.hbmHalf = true; m.hbm2 = 0; return 'hbmLook'; } if (!u.hbmHalf) return null;
  if (k <= HBM_LAST && !m.hbmUlt) { m.hbmUlt = true; return twnDid(u, 'hbmBring'); } if (!m.hbm2) { m.hbm2 = 1; return twnDid(u, F.living('hero').length > 1 ? 'hbmRide' : 'hbmPoke'); } return null;
}
const hbm2List = (F, u) => (u.hbmHalf ? [['hbmRide', F.living('hero').length > 1 ? 1.7 : 0.8], ['hbmToy', F.living('hero').length > 1 ? 1.6 : 0.8], ['hbmPoke', 1.5]] : []);
KITS.harbourmaster.moves.push('hbmLook', 'hbmRide', 'hbmToy', 'hbmPoke', 'hbmBring');
