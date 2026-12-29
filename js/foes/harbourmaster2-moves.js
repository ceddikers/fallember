'use strict';
// THE HARBOUR MASTER, the second half (docs/plan/75-area-4-enemies.md 6.3): she tells it to look, and the hill turns round. It has a face. From here on it joins in: she
// rides on its hand, and it plays with the boats. The first half and her rule, ORDERS: harbourmaster-moves.js. How this looks: harbourmaster2-fx.js.
//
//   hbmLook    Look                    the fog comes in over everything; two lights in it; and it's looking at you (once, at 58%)
//   hbmRide    All Aboard              she comes past standing on its fingers; it throws her; and it rakes them home (3)
//   hbmToy     Toy Boat                it puts a boat down and spins it. She keeps it going with the whistle (4)
//   hbmPoke    It Only Wants to See    one finger, very gently. It doesn't know how big it is (2)
//   hbmBring   BRING THEM IN           under 22%, once: every boat in the harbour comes up over the pier, she runs across the tops of them, and then it stands up (10)

const HBM2_BT = {
  hbmRide: [[1.0, 0.8], [0.86, 1.15], [1.2, 0.7]], hbmToy: [[0.62, 0.62, 0.86], [0.5, 0.84, 0.5], [0.86, 0.46, 0.7]], hbmPoke: [[1.9, 1.5], [2.4, 1.05], [1.6, 1.95]],
  hbmBring: [[0.62, 0.6, 1.14, 0.8, 1.12, 1.42, 1.06, 1.3, 4.75], [0.8, 0.5, 1.08, 0.92, 1.02, 1.56, 0.96, 1.42, 5.1], [0.5, 0.84, 1.06, 0.72, 1.22, 1.36, 1.2, 1.18, 4.9]],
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

// BRING THEM IN (2026-12-24, the visual pass). Three notes, three hauls: the ropes come up tight out of the mud and the pier goes over with them. Then the boats: end over end;
// sideways; out of the sky; a bigger one, that she gets on; one up through the boards; and a ship. Then one long note, and it stands up. T: when each of the ten lands.
function hbmBringPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 10), G = jgBeat(F, a, HBM2_BT.hbmBring), T = [2.95]; for (const g of G) T.push(T[T.length - 1] + g);
  const w = i => W[i], y = i => twnGy(a, w(i), 1), VM = 330, stem = 372, top = 150, [T3, T4, T5, T6, T7, T8, T9] = T.slice(3), on1 = T3 - 0.4, j1 = T4 - 0.3, on2 = T4 + Math.min(0.46, G[4] * 0.42), off2 = T5 + 0.12, up = T6 - 0.62, sl = u.x - 34;
  const bd = (i, s) => [w(i).x + 74 + hbmRun(i, T[i] - s, VM), y(i) - 1], ride = (i, s0, s1, z = () => 27) => { for (let s = s0 + 0.05; s < s1; s += 0.05) P.push([s, ...bd(i, s), 'lin', z(s)]); };
  const H = a.hbm = { calm: typeof Settings !== 'undefined' && Settings.motion === 'reduced', W, T, stem, top, up, on1, j1, on2, off2, end: T9, rides: T8 - 0.52, y, VM, hauls: [0.92, 1.42, 2.0], uy: u.y,
    go: T8 + 1.62, off: T8 + 2.45, rise: [T8 + 1.5, T8 + 2.95], look: [T8 + 1.75, T8 + 3.0, T9 - 1.2, T9 - 0.6], palm: { x: w(9).x + 38, y: w(9).y - 116 }, jump: T9 - 0.72 };
  const P = [[0.06, u.x, 0], [0.34, u.x - 10, 0], [on1 - 0.36, u.x - 10, 0], [on1, ...bd(3, on1), null, 27, 46]]; ride(3, on1, j1);
  // off the first of them with the hook, over backward, and onto the next as it comes up through the floor
  P.push([j1, ...bd(3, j1), 'lin', 27], [(j1 + T4) / 2, (bd(3, j1)[0] + w(4).x + 50) / 2, y(4), null, 82], [T4, w(4).x + 46, y(4), 'in', 10], [T4 + 0.1, w(4).x + 52, y(4), 'lin', 12], [(T4 + on2) / 2 + 0.06, (w(4).x + 52 + bd(5, on2)[0]) / 2, (y(4) + y(5)) / 2, 'lin', 100], [on2, ...bd(5, on2), 'in', 40]); ride(5, on2, off2, s => 27 + 13 * (1 - hbmR(s, on2, on2 + 0.14)));
  // up onto the ship; along her rail and back, and off the end of it
  const rz = top - 36; P.push([off2, ...bd(5, off2), 'lin', 27], [(off2 + up) / 2 + 0.04, 318, -30, 'lin', 176], [up, stem + 34, -44, 'in', rz], [T6 + 0.1, stem + 34, -44, null, rz], [T6 + 0.42, stem + 96, -44, 'walk', rz - 3], [T6 + 0.5, stem + 98, -44, 'lin', rz - 3], [T7 - 0.36, stem + 14, -44, 'in', rz], [T7 - 0.2, w(7).x + 84, y(7), null, 156], [T7 - 0.1, w(7).x + 58, y(7), null, 80], [T7, w(7).x + 46, y(7), 'in', 0], [T7 + 0.24, w(7).x + 54, y(7), 'out']);
  // she catches the anchor as it goes by
  { const A0 = hbmAnchor(H, H.rides); P.push([T8 - 0.56, A0.x + 6, A0.y - u.y + 2, null, A0.z + 12, 30]); for (let s = T8 - 0.5; s <= T8 + 0.3; s += 0.05) { const q = hbmAnchor(H, s); P.push([s, q.x + 8, q.y - u.y + 2, 'lin', q.z + 12]); } }
  P.push([T8 + 0.66, stem + 30, -44, null, rz, 44], [H.go, stem + 30, -44, null, rz]); for (let s = H.go + 0.06; s < H.off; s += 0.06) P.push([s, hbmShipAt(H, s).x + 30, -44, 'lin', rz + 18 * hbmR(s, H.go, H.off)]); P.push([H.off, AW + 170, -44, 'lin', rz + 18], [H.off + 0.02, ...hbmOnPalm(H, H.off + 0.02)]);
  // on its hand, and off it before it lands
  for (let s = H.off + 0.07; s < H.jump; s += 0.05) P.push([s, ...hbmOnPalm(H, s)]); { const q = hbmOnPalm(H, H.jump); P.push([H.jump, ...q], [H.jump + 0.16, lerp(q[0], sl + 50, 0.42), 0, 'out', q[3] + 44], [H.jump + 0.46, sl + 40, 0, 'in', 0], [T9 - 0.06, sl, 0, 'out'], [T9, sl, 0]); }
  const K = [[0.3, 'cmA', 0.2], [0.48, 'cmA', 0], [0.76, 'blA', 0.24]]; for (const h of H.hauls) K.push([h - 0.04, 'blA', 0], [h + 0.05, 'blB', 0.09, 'in'], [h + 0.3, 'blA', 0.16]);
  K.push([T[0] - 0.3, 'blA', 0], [T[0], 'sgHaul', 0.14, 'in'], [T[1] - 0.2, 'sgHaul', 0], [T[1], 'blB', 0.12, 'in'], [T[2] - 0.34, 'blA', 0.14], [T[2], 'blB', 0.1, 'in'], [on1 - 0.44, 'hoD', 0.14], [on1 - 0.26, 'hoU', 0.12], [on1, 'hoD', 0.12], [on1 + 0.2, 'rdA', 0.14], [T3 - 0.06, 'rdA', 0], [T3 + 0.04, 'blB', 0.08, 'in'], [j1 - 0.04, 'hoD', 0.1], [j1 + 0.12, 'jpU', 0.12], [T4 - 0.08, 'jhA', 0.06], [T4, 'jhC', 0.07, 'in'], [T4 + 0.14, 'jr0', 0.08], [on2 - 0.06, 'jrB', on2 - T4 - 0.2, 'lin'], [on2 - 0.02, 'jrBe', 0.02], [on2, 'hoD', 0], [on2 + 0.18, 'rdA', 0.14], [T5 - 0.08, 'rdA', 0], [T5 + 0.02, 'blB', 0.08, 'in'], [off2, 'hoD', 0.1], [off2 + 0.16, 'hoU', 0.12], [up - 0.06, 'hoU', 0], [up + 0.06, 'hoD', 0.1],
    [T6 - 0.12, 'blA', 0.22], [T6, 'blB', 0.08, 'in'], [T6 + 0.2, 'runW', 0.1], [T7 - 0.44, 'runW', 0], [T7 - 0.38, 'hoD', 0.06], [T7 - 0.28, 'jpU', 0.1], [T7 - 0.1, 'jhA', 0.1], [T7, 'jhC', 0.07, 'in'], [T7 + 0.14, 'jhF', 0.12, 'out'], [T7 + 0.26, 'jhF', 0], [T7 + 0.38, 'runW', 0.12], [T8 - 0.68, 'runW', 0], [T8 - 0.6, 'hoU', 0.08], [T8 - 0.5, 'anH', 0.1], [T8 - 0.12, 'anH', 0], [T8, 'anK', 0.1, 'in'], [T8 + 0.26, 'anH', 0.16], [T8 + 0.36, 'jpU', 0.1], [T8 + 0.62, 'jpU', 0], [T8 + 0.72, 'hoD', 0.08],
    // one long note
    [T8 + 0.94, 'nlA', 0.2], [T8 + 1.02, 'nlB', 0.08, 'in'], [T8 + 1.56, 'nlB', 0], [H.go + 0.16, 'rdS', 0.2], [H.off, 'rdS', 0], [T9 - 1.5, 'plS', 0.3], [T9 - 1.22, 'plP', 0.14, 'in'], [H.jump - 0.12, 'plP', 0], [H.jump, 'hoD', 0.1], [H.jump + 0.12, 'jr0', 0.1], [H.jump + 0.42, 'jr2h', 0.28, 'lin'], [H.jump + 0.46, 'jpL', 0.04], [T9 - 0.12, 'sgHandU', 0.1], [T9, 'sgHand', 0.08, 'in'], [T9 + 0.3, 'sgHand', 0]);
  const wt = i => (i === 9 ? Object.assign({}, HBM_HV, { str: 2.1, wt: 15 }) : i === 6 ? Object.assign({}, HBM_HV, { str: 1.05 }) : i === 7 || i === 8 ? Object.assign({}, HBM_MD, { str: 0.8 }) : Object.assign({}, HBM_LT, { str: i < 3 ? 0.5 : 0.62 })), PKS = ['boat', 'boat', 'boat', 'boat', 'hook', 'boat', 'anchor', 'hook', 'anchor', 'palm'];
  twnSet(F, a, { after: true, P, fl: [[0, 1], [T6 + 0.12, 0], [T6 + 0.46, 1]], home: { at: 1.5, dur: 0.36, face: 0 } }, K, T.map((t, i) => twnB(a, t, w(i), Object.assign({ pk: PKS[i], hbmN: i, far: i !== 4 && i !== 7 }, wt(i)))));
}
// how far a boat still has to go, d seconds before it lands (the one that comes up through the boards, 5, comes up nearly on the spot first)
const hbmRun = (i, d, v) => (i === 5 && d > 0.5 ? v * 0.5 + v * 0.16 * (1 - Math.exp((0.5 - d) / 0.16)) : v * d);
const hbmR = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
// where the ship is: up over the end of the pier, there while she's needed, and back down again with the Harbour Master still standing on her bow. pit: her bow up
function hbmShipAt(P, s) {
  const up = P.up, k = hbmR(s, P.go, P.off); if (s < up - 0.12) { const q = hbmR(s, up - 1.0, up - 0.12); return { x: lerp(AW + 170, P.stem, 1 - Math.pow(1 - q, 2)), pit: 20 * Math.sin(q * Math.PI * 0.6) }; }
  return { x: k > 0 ? lerp(P.stem, AW + 140, Math.pow(k, 1.8)) : P.stem, pit: s < up + 0.06 ? lerp(19, 0, hbmR(s, up - 0.12, up + 0.02)) : 8 * k };
}
// where its open hand is: the boards lying in the palm. In the end it comes down on whoever it is
function hbmPalm(P, s) {
  const T8 = P.T[8], E = P.end, g = P.palm, up = P.calm ? 62 : 30; if (s >= E) { const d = s - E; if (d < 0.5) return { x: g.x, y: g.y + 5 * Math.exp(-d * 9) * Math.cos(d * 26) }; const [x, y] = hbmWay([[0.5, g.x, g.y], [0.95, g.x + 14, g.y - 46], [1.3, g.x + 150, g.y - 110], [1.75, AW + 330, -150]], d); return { x, y }; }
  if (s > E - 0.27) { const k = (s - E + 0.27) / 0.27; return { x: lerp(g.x + 4, g.x, k), y: lerp(up - 16, g.y, Math.pow(k, 2.1)) }; }
  const L = P.calm ? [[T8 + 2.2, AW + 330, 74], [T8 + 3.0, 474, 68], [E - 1.1, 450, 60], [E - 0.62, g.x + 40, up], [E - 0.27, g.x + 4, up - 16]] : [[T8 + 2.3, 470, 380], [T8 + 3.05, 452, -14], [T8 + 3.35, 446, -34], [E - 1.24, 440, -40], [E - 1.0, 410, -58], [E - 0.62, g.x + 40, up - 4], [E - 0.45, g.x + 10, up], [E - 0.27, g.x + 4, up - 16]], [x, y] = hbmWay(L, s); return { x, y };
}
// her, standing on it: [x, row, easing, how high]
const hbmOnPalm = (P, s) => { const h = hbmPalm(P, s); return [h.x + 12, 0, 'lin', P.uy - (h.y - 7)]; };
// where things are. L: [[seconds, a, b, c, ...], ...]: a smooth way through all of them
function hbmWay(L, s) {
  const n = L.length; if (s <= L[0][0]) return L[0].slice(1); if (s >= L[n - 1][0]) return L[n - 1].slice(1); let i = 1; while (s > L[i][0]) i++; const p0 = L[i - 1], p1 = L[i], d = p1[0] - p0[0], k = (s - p0[0]) / d, q0 = L[Math.max(0, i - 2)], q1 = L[Math.min(n - 1, i + 1)], k2 = k * k, k3 = k2 * k, r = [];
  for (let j = 1; j < p0.length; j++) { const a = p0[j], b = p1[j], m0 = i > 1 ? (b - q0[j]) / Math.max(0.05, p1[0] - q0[0]) * d : 0, m1 = i < n - 1 ? (q1[j] - a) / Math.max(0.05, q1[0] - p0[0]) * d : 0, c0 = (b - a) * m0 <= 0 ? 0 : m0, c1 = (b - a) * m1 <= 0 ? 0 : m1; r.push((2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * c0 + (3 * k2 - 2 * k3) * b + (k3 - k2) * c1); } return r;
}
// the anchor hanging off the big ship's bow: where it is, s seconds in (x; y the row it's over; z how high)
function hbmAnchor(P, s) {
  const T = P.T, R = { x: P.stem + 34, y: 246, z: 30 }, sw = (h, t0, d) => { const G = { x: h.x + 16, y: h.y + 2, z: 8 }, B = { x: P.stem + 74, y: lerp(R.y, G.y, 0.6), z: 58 }; if (s < t0 - d) return null; const k1 = clamp((s - t0 + d) / (d * 0.5), 0, 1), k2 = clamp((s - t0 + d * 0.5) / (d * 0.5), 0, 1), k3 = clamp((s - t0) / 0.55, 0, 1), mx = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), z: lerp(p.z, q.z, k) }); if (s < t0 - d * 0.5) return mx(R, B, k1 * k1 * (3 - 2 * k1)); if (s < t0) return mx(B, G, k2 * k2); return mx(G, R, k3 * k3 * (3 - 2 * k3)); };
  return (s >= T[8] - 0.8 ? sw(P.W[8], T[8], 0.8) : null) || sw(P.W[6], T[6], 0.6) || R;
}
Object.assign(MOVES, {
  hbmLook: { name: 'Look', who: 'harbourmaster', hint: 'The hill at the end of the pier turns round', ranged: true, bare: true, delay: 0.5, prep: hbmLookPlan, lead: [], blows: [], tail: [], end: 6.3 },
  hbmRide: Object.assign({ name: 'All Aboard', who: 'harbourmaster', delay: 1, prep: hbmRidePlan, lead: [], blows: hbmBare(3), tail: [[0.4, 'sgHand', 0], [0.62, 'run', 0.18], [1.04, 'run', 0], [1.28, 'idle', 0.24]], end: 1.32, camTall: 150 }, HBM_ROW),
  hbmToy: Object.assign({ name: 'Toy Boat', who: 'harbourmaster', delay: 1.2, prep: hbmToyPlan, lead: [], blows: hbmBare(4), tail: [[0.4, 'ldD', 0], [0.7, 'ltA', 0.24], [0.84, 'run', 0.16], [1.14, 'run', 0], [1.36, 'idle', 0.22]], end: 1.4, camTall: 130 }, HBM_ROW),
  hbmPoke: Object.assign({ name: 'It Only Wants to See', who: 'harbourmaster', delay: 1.1, prep: hbmPokePlan, lead: [], blows: hbmBare(2), tail: [[0.4, 'hlP', 0], [0.7, 'ltA', 0.24], [0.84, 'run', 0.16], [1.14, 'run', 0], [1.36, 'idle', 0.22]], end: 1.4, camTall: 150 }, HBM_ROW),
  hbmBring: Object.assign({ name: 'BRING THEM IN', who: 'harbourmaster', ult: true, delay: 1.5, prep: hbmBringPlan, lead: [], blows: hbmBare(10), tail: [[0.5, 'sgHand', 0], [0.8, 'ltA', 0.3], [1.5, 'ltA', 0], [1.64, 'run', 0.14], [1.86, 'run', 0], [2.04, 'tgA', 0.16], [2.3, 'tgA', 0], [2.4, 'tgB', 0.08, 'in'], [2.62, 'tgB', 0], [2.86, 'idle', 0.22]], end: 2.9, camTall: 170 }, HBM_ROW),
});
KITS.harbourmaster.phaseMove = (F, u) => !u.hbmHalf && u.hp / u.hpMax <= HBM_HALF ? 'hbmLook' : null;
function hbm2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, phase = KITS.harbourmaster.phaseMove(F, u);
  if (phase) { u.hbmHalf = true; m.hbm2 = 0; return phase; }
  if (!u.hbmHalf) return null;
  if (k <= HBM_LAST && !m.hbmUlt) { m.hbmUlt = true; return twnDid(u, 'hbmBring'); } if (!m.hbm2) { m.hbm2 = 1; return twnDid(u, F.living('hero').length > 1 ? 'hbmRide' : 'hbmPoke'); } return null;
}
const hbm2List = (F, u) => (u.hbmHalf ? [['hbmRide', F.living('hero').length > 1 ? 1.7 : 0.8], ['hbmToy', F.living('hero').length > 1 ? 1.6 : 0.8], ['hbmPoke', 1.5]] : []);
KITS.harbourmaster.moves.push('hbmLook', 'hbmRide', 'hbmToy', 'hbmPoke', 'hbmBring');
// BRING THEM IN gathers first (2026-12-24): she calls, and out in the fog a horn answers and a lamp comes on. She calls again, quicker, and there's another, nearer. HBM_CALLS: when, in seconds before the move
const HBM_CALLS = [-1.98, -1.44, -1.0, -0.66, -0.41, -0.21];
if (typeof GATHER !== 'undefined') GATHER.hbmBring = { B: 2.35, tint: '#060a18', dark: 0, key: 0.8, tremble: 1.1, cam: { z: 1.14, up: 104, in: 1.07, lean: 0 }, K: [].concat(...HBM_CALLS.map((s, i) => { const g = i ? s - HBM_CALLS[i - 1] : 0.4; return [[s - Math.min(0.09, g * 0.36), 'cmA', Math.min(0.22, g * 0.5)], [s, i === 5 ? 'cmL' : 'cmB', Math.min(0.085, g * 0.34), 'in']]; }), [[0.08, 'cmL', 0]]) };
