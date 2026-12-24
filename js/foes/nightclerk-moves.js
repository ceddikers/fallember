'use strict';
// THE NIGHT CLERK (elite, area 4 act 2, plan 75 section 4): his moves, kit, his rule, his mind and test fights (data and engine only). Drawn in
// js/foes/nightclerk.js, effects in nightclerk-fx.js. Every name of his own starts with nck. How a move is laid out: js/foes/porter-moves.js (twn).
//
// Very tall, very thin, very polite. Forty room keys on an iron ring, on a chain.
//
// HIS RULE: CHECKED IN.
//  - every hit of his that gets past you hangs a room key on you (u.nckN, up to three);
//  - block one CLEAN and you hand a key back;
//  - with three on you, your room is ready: next turn he drops you through the floor and out over the stage, and the keys are gone;
//  - Ring for Service hits once for each of you and once more for each key; Late Fee hits as many times as you have keys, and once more.
//
//   nckKey     Your Key                   the ring round over his head and down, then back up from the floor (2)
//   nckSign    Sign Here                  a line of paper round you, his name along it, and then he tears it off (3)
//   nckFloor   Which Floor?               in at one door and out of another, behind you (1)
//   nckRing    Ring for Service           the desk bell. A door behind each of you flies open (one each, and one for each key)
//   nckFee     Late Fee                   he counts it up on his fingers first (keys + 1)
//   nckHall    No Running in the Halls    the carpet, pulled: the wave goes through all of you
//   nckOut     Your Room Is Ready         the third key. Down through the floor and out over the stage (1, heavy)
//   nckDoors   EVERY DOOR AT ONCE         once, at 30% health: a corridor, and every door in it (7)

const NCK_MAX = 3, NCK_LOW = 0.3, NCK_REACH = 54;
const nckIs = u => !!u && u.kind === 'nightclerk', nckKeysOn = h => (h && h.nckN) || 0;
const NCK_BT = {
  nckKey: [[1.4, 2.1], [1.4, 2.42], [1.72, 2.3]], nckSign: [[1.35, 1.95, 2.85], [1.35, 2.2, 2.95], [1.6, 2.05, 3.05]], nckFloor: [[1.95], [2.2], [2.55]],
  nckRing: [[1.55, 0.5], [1.55, 0.62], [1.75, 0.46]], nckFee: [[0.44, 0.62], [0.5, 0.8], [0.4, 0.95]], nckHall: [1.7, 1.95, 2.2], nckOut: [2.0, 2.2, 2.45],
  nckDoors: [[0, 0.82, 1.56, 2.4, 3.14, 3.98], [0, 0.74, 1.6, 2.34, 3.2, 3.94], [0, 0.86, 1.6, 2.46, 3.2, 4.06]],
};
const NCK_LT = { wt: 5, str: 0.55 }, NCK_MD = { wt: 7, str: 0.8 }, NCK_HV = { wt: 11, str: 1.4, big: true };

function nckKeyPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, B] = jgBeat(F, a, NCK_BT.nckKey), y = twnGy(a, g), X = g.x + NCK_REACH;
  twnSet(F, a, { P: [[0.24, u.x, 0], [A - 0.42, X + 16, y, 'walk'], [A - 0.12, X + 18, y], [A, X, y, 'in'], [A + 0.24, X + 2, y], [B - 0.34, X + 14, y], [B - 0.12, X + 14, y], [B, X - 2, y, 'in']], home: { at: 0.62, dur: 0.86, face: 0 } },
    [[0.2, 'kyDip', 0.2], [0.46, 'kyUp', 0.24], [A - 0.34, 'kyRound', A - 0.8, 'lin'], [A - 0.12, 'kyBack', 0.2], [A - 0.075, 'kyBackB', 0], [A, 'kyHit', 0.075, 'in'], [A + 0.13, 'kyThru', 0.12, 'out'], [B - 0.3, 'kyLow', B - A - 0.46], [B - 0.075, 'kyLowB', 0.16], [B, 'kyRise', 0.075, 'in'], [B + 0.13, 'kyRiseF', 0.12, 'out']],
    [twnB(a, A, g, Object.assign({ nk: 'down' }, NCK_MD)), twnB(a, B, g, Object.assign({ nk: 'up' }, NCK_HV, { str: 0.95 }))]);
}
function nckSignPlan(F, a) {
  const g = twnOnly(a), [A, B, C] = jgBeat(F, a, NCK_BT.nckSign), u = a.actor, y = twnGy(a, g) * 0.5;
  a.nckP = { A, B, C, g }; twnSet(F, a, { P: [[0.1, u.x, 0], [0.5, u.x - 16, y, 'walk'], [C - 0.1, u.x - 16, y], [C, u.x + 4, y, 'in']], home: { at: 0.6, dur: 0.4 } },
    [[0.24, 'sgTake', 0.24], [A - 0.62, 'sgBack', 0.24], [A - 0.34, 'sgThrow', 0.12, 'in'], [A - 0.05, 'sgHold', 0.2], [A + 0.02, 'sgTight', 0.06, 'in'], [A + 0.22, 'sgPen', 0.18], [B - 0.16, 'sgWrite', B - A - 0.4, 'lin'], [B - 0.1, 'sgDotA', 0.08], [B, 'sgDot', 0.07, 'in'], [B + 0.3, 'sgLook', 0.26], [C - 0.36, 'sgGrip', 0.2], [C - 0.08, 'sgGripB', 0.24], [C, 'sgTear', 0.075, 'in'], [C + 0.14, 'sgTearF', 0.13, 'out']],
    [twnB(a, A, g, Object.assign({ nk: 'wrap', far: true }, NCK_LT)), twnB(a, B, g, Object.assign({ nk: 'ink', far: true }, NCK_LT, { el: null })), twnB(a, C, g, Object.assign({ nk: 'tear', far: true }, NCK_HV, { str: 1.0 }))]);
}
function nckFloorPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [T] = jgBeat(F, a, NCK_BT.nckFloor), y = twnGy(a, g), D1 = { x: u.x - 26, y: u.y - 4 }, D2 = { x: g.x - 52, y: g.y - 3 }, H = NCK_REACH;
  const on = T - 0.42; a.nckP = { T, g, D1, D2, on, back: 0.56 };
  // in at the first, nothing for a while, out of the second. Then home the same way
  twnSet(F, a, { after: true, P: [[0.42, u.x, 0], [0.82, D1.x, -3, 'walk'], [on, D1.x, -3], [on + 0.001, D2.x, y - 4], [T - 0.13, D2.x + 4, y - 2], [T, g.x - H, y, 'in'], [T + 0.5, g.x - H, y], [T + 0.86, D2.x, y - 4, 'walk'], [T + 1.14, D2.x, y - 4], [T + 1.141, D1.x, -3], [T + 1.5, D1.x, -3], [T + 1.86, u.x, 0, 'walk']], fl: [[0, 1], [on, 0], [T + 0.52, 1]], hid: [[0.98, on], [T + 1.0, T + 1.3]], home: { at: 9, dur: 0.1 } },
    [[0.26, 'dorPull', 0.24], [0.42, 'dorPull', 0], [0.56, 'dorIn', 0.14], [on, 'dorOut', 0.2], [T - 0.13, 'kyBack', 0.26], [T - 0.075, 'kyBackB', 0], [T, 'kyHit', 0.075, 'in'], [T + 0.14, 'kyThru', 0.13, 'out']],
    [twnB(a, T, g, Object.assign({ nk: 'down', far: true }, NCK_HV))]);
}
function nckRingPlan(F, a) {
  const [T0, gap] = jgBeat(F, a, NCK_BT.nckRing), H = twnAll(F, a); let L = []; for (const h of H) for (let i = nckKeysOn(h); i > 0; i--) L.push(h); L = L.slice(0, 6 - H.length); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } L = H.concat(L);
  let t = T0; const B = L.map((h, i) => { if (i) t += gap + (F.rng() < 0.35 ? 0.24 : 0); return twnB(a, t, h, Object.assign({ nk: 'door', far: true }, i === L.length - 1 ? NCK_HV : NCK_MD, { str: i === L.length - 1 ? 0.95 : 0.7 })); }), u = a.actor, e = t;
  a.nckP = { T0, L, H, end: e }; const K = [[0.26, 'blTake', 0.26], [0.62, 'blUp', 0.3], [0.86, 'blUpB', 0.12], [0.93, 'blHit', 0.07, 'in'], [1.12, 'blHitF', 0.16, 'out'], [T0 - 0.14, 'blWait', 0.24]];
  L.forEach((h, i) => K.push([B[i].L - a.t0 - 0.02, i % 2 ? 'blNodB' : 'blNod', 0.14, 'in'], [B[i].L - a.t0 + 0.2, 'blWait', 0.16])); twnSet(F, a, { P: [[0, u.x, 0]], home: { at: 0.3, dur: 0.2 } }, K, B);
}
const NCK_FEE = [['smash'], ['jab', 'smash'], ['jab', 'kick', 'smash'], ['jab', 'slap', 'kick', 'smash']];
function nckFeePlan(F, a) {
  const u = a.actor, g = twnOnly(a), n = Math.min(NCK_MAX, nckKeysOn(g)) + 1, S = NCK_FEE[n - 1], [gap, hold] = jgBeat(F, a, NCK_BT.nckFee), y = twnGy(a, g), X = g.x + 34, c0 = 0.95, T = [];
  let t = c0 + n * 0.2 + 0.42; S.forEach((k, i) => { if (i) t += k === 'smash' ? hold : gap; T.push(t); }); const z = T[n - 1], K = [[0.18, 'feIdle', 0.18], [0.76, 'feLook', 0.3]], P = [[0.12, u.x, 0], [0.78, X + 14, y, 'walk'], [T[0] - 0.12, X + 14, y]];
  for (let i = 0; i < n; i++) K.push([c0 + i * 0.2, 'feC' + (i + 1), 0.06, 'out'], [c0 + i * 0.2 + 0.1, 'feC' + (i + 1) + 'b', 0.08]);
  S.forEach((k, i) => { const w = i ? Math.min(0.24, T[i] - T[i - 1] - 0.18) : 0.24; K.push([T[i] - 0.09, k + 'A', w], [T[i], k + 'C', 0.075, 'in'], [T[i] + 0.12, k + 'F', 0.11, 'out']); P.push([T[i], X + (k === 'kick' ? 4 : k === 'smash' ? 18 : 0), y, 'in']); if (i < n - 1) P.push([T[i + 1] - 0.13, X + 10, y]); });
  a.nckP = { c0, n, T, S, g }; twnSet(F, a, { P, home: { at: 0.6, dur: 0.8, face: 0 } }, K, S.map((k, i) => twnB(a, T[i], g, Object.assign({ nk: k }, k === 'smash' ? NCK_HV : NCK_LT, k === 'smash' ? { str: 1.0 } : { str: 0.6 }))));
}
const NCK_RUN = 540;          // (how fast a wave goes along the carpet, pixels a second)
function nckHallPlan(F, a) {
  const T0 = jgBeat(F, a, NCK_BT.nckHall), H = twnNear(F), u = a.actor, gap = 0.62, X0 = u.x - 22, W = H.map((h, i) => ({ h, T: T0 + i * gap, go: T0 + i * gap - (X0 - h.x) / NCK_RUN })), L = W.map((w, i) => twnB(a, w.T, w.h, Object.assign({ nk: 'rug', far: true }, NCK_MD, { str: 0.85, big: i === H.length - 1 })));
  const P = [[0.1, u.x, 0], [0.34, u.x + 8, 2], [0.5, u.x - 6, 2, 'in'], [W[0].go - 0.3, u.x - 8, 2]], K = [[0.3, 'haWind', 0.28], [0.46, 'haKick', 0.1, 'in'], [0.66, 'haKickF', 0.16, 'out'], [W[0].go - 0.42, 'haLook', 0.2]];
  W.forEach((w, i) => { const q = i ? 0.17 : 0.24; K.push([w.go - 0.13, 'haBend', q], [w.go - 0.08, 'haBendB', 0], [w.go, 'haYank', 0.08, 'in'], [w.go + 0.15, 'haYankF', 0.14, 'out']); P.push([w.go - 0.08, u.x - 10, 2], [w.go, u.x + 4, 2, 'in']); });
  a.nckP = { T0, H, W, X0, end: T0 + (H.length - 1) * gap }; twnSet(F, a, { P, home: { at: 0.5, dur: 0.4 } }, K, L);
}
function nckOutPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, NCK_BT.nckOut); a.nckP = { T, g, key: 0.72, open: 1.02, drop: 1.12, top: T - 0.42 };
  twnSet(F, a, { P: [[0, u.x, 0]], home: { at: 0.3, dur: 0.2 } }, [[0.24, 'ouPick', 0.24], [0.46, 'ouBack', 0.2], [0.56, 'ouToss', 0.09, 'in'], [0.86, 'ouTurn', 0.2], [1.0, 'ouTurnB', 0.1, 'in'], [1.3, 'ouBow', 0.24], [T - 0.5, 'ouLook', 0.22], [T, 'ouLook', 0], [T + 0.2, 'ouBowB', 0.18]],
    [twnB(a, T, g, Object.assign({ nk: 'fall', far: true }, NCK_HV, { wt: 13, str: 1.9 }))]);
}
// EVERY DOOR AT ONCE. Runs out of these doors, then one tall one for each of you. The kinds: 'run' out of the back wall and across you; 'low' out of a near door,
// sliding; 'up' out of the floor; 'down' head first out of the ceiling; 'leap' out of a door high up the wall; 'leaf' the door itself
const NCK_WAYS = ['run', 'up', 'low', 'down', 'leap', 'leaf'], NCK_T0 = 2.25, NCK_WALL = FIGHT_Y - 78, NCK_BACK = [44, 128, 212, 296, 380, 464, 548];
function nckDoorsPlan(F, a) {
  const u = a.actor, H = twnAll(F, a), m = H.length, n = 7 - m, R = jgBeat(F, a, NCK_BT.nckDoors), W = foeWild(H, n, F.rng), P = [[0, u.x, 0], [1.02, u.x, 0], [1.36, u.x + 4, -40, 'walk'], [1.6, u.x + 6, NCK_WALL - u.y + 2, 'in']], fl = [[0, 1], [1.02, 0]], hid = [], K = [[0.24, 'blTake', 0.24], [0.5, 'blUp', 0.24], [0.58, 'blUpB', 0.06], [0.64, 'blHit', 0.06, 'in'], [0.84, 'blHitF', 0.18, 'out'], [1.02, 'dorPull', 0.16], [1.14, 'dorRun', 0.12]], D = [], B = [];
  const near = (x, not) => NCK_BACK.map((q, i) => i).filter(i => i !== not).sort((p, q) => Math.abs(NCK_BACK[p] - x) - Math.abs(NCK_BACK[q] - x)); let was = near(u.x + 6)[0], from = 1.58; D.push({ i: was, open: 1.24, shut: 1.66, y: 'wall', first: true });
  P[2][1] = P[3][1] = NCK_BACK[was];
  for (let i = 0; i < n; i++) {
    const g = W[i], T = NCK_T0 + R[i], y = twnGy(a, g), k = NCK_WAYS[i], wy = NCK_WALL - u.y, out = T - 0.3; let q = near(g.x + (i % 2 ? -70 : 74), was)[0]; hid.push([from, k === 'leaf' ? T + 9 : out - 0.02]);
    if (k === 'run' || k === 'leap') { const d = NCK_BACK[q] < g.x ? 1 : -1, hi = k === 'leap' ? 74 : 0, S = -d; fl.push([out - 0.05, d > 0 ? 0 : 1]); P.push([out - 0.05, NCK_BACK[q], wy, 'lin', hi], [T, g.x - d * (hi ? 22 : 40), y, hi ? 'in' : 'in', 0, hi ? 10 : 0], [T + 0.12, g.x + d * (hi ? 4 : 10), y + (hi ? 0 : 3), 'out']); D.push({ i: q, open: out - 0.16, shut: T + 0.02, lit: T - 0.72, hi, y: 'wall' }); let q2 = near(g.x + d * 90, q)[0]; P.push([T + 0.36, NCK_BACK[q2], wy, 'in']); fl.push([T + 0.14, NCK_BACK[q2] > g.x + d * 10 ? 0 : 1]); D.push({ i: q2, open: T + 0.14, shut: T + 0.4, y: 'wall' }); from = T + 0.38; was = q2; K.push([out - 0.05, hi ? 'fnLeapA' : 'dorRun', 0.02], [T - 0.075, hi ? 'fnLeapA' : 'fnRunA', 0.12], [T, hi ? 'fnLeap' : 'fnRun', 0.07, 'in'], [T + 0.12, hi ? 'fnLeapF' : 'fnRunF', 0.11, 'out'], [T + 0.22, 'dorRun', 0.1]); }
    if (k === 'up') { P.push([out, g.x + 34, y + 6, 'lin', -96], [T, g.x + 32, y + 6, 'out', 16], [T + 0.16, g.x + 32, y + 6, 'out', 26], [T + 0.42, g.x + 34, y + 6, 'in', -96]); fl.push([out - 0.02, 1]); (a.nckClip = a.nckClip || []).push([out - 0.03, T + 0.5, g.y + 9]); D.push({ hatch: 1, x: g.x + 34, y: g.y + 8, open: out - 0.14, shut: T + 0.44, lit: T - 0.72 }); from = T + 0.42; K.push([out, 'fnUpA', 0.02], [T - 0.07, 'fnUpA', 0], [T, 'fnUp', 0.07, 'in'], [T + 0.14, 'fnUpF', 0.13, 'out']); }
    if (k === 'down') { P.push([out, g.x + 26, y + 3, 'lin', 290], [T, g.x + 26, y + 3, 'in', 50], [T + 0.16, g.x + 26, y + 3, 'out', 42], [T + 0.42, g.x + 26, y + 3, 'in', 290]); fl.push([out - 0.02, 1]); D.push({ hatch: -1, x: g.x + 26, y: 16, fy: g.y + 5, open: out - 0.16, shut: T + 0.42, lit: T - 0.72 }); from = T + 0.42; K.push([out, 'fnHangA', 0.02], [T - 0.075, 'fnHangA', 0], [T, 'fnHang', 0.075, 'in'], [T + 0.16, 'fnHangF', 0.14, 'out']); (a.nckRoll = a.nckRoll || []).push([out - 0.03, T + 0.46]); }
    if (k === 'low') { const x0 = Math.min(...H.map(h => h.x)) - 78, y0 = g.y + 10; P.push([out - 0.04, x0, y0 - u.y, 'lin'], [T, g.x - 30, y + 4, 'in'], [T + 0.16, g.x + 26, y + 6, 'out'], [T + 0.4, g.x + 108, y + 2, 'in']); fl.push([out - 0.05, 0]); D.push({ near: 1, x: x0, y: y0, open: out - 0.16, shut: T + 0.04, lit: T - 0.72, h: -1 }, { near: 1, x: g.x + 112, y: g.y + 5, open: T + 0.12, shut: T + 0.44 }); from = T + 0.42; K.push([out - 0.04, 'dorRun', 0.02], [T - 0.08, 'fnLowA', 0.12], [T, 'fnLow', 0.075, 'in'], [T + 0.16, 'fnLowF', 0.14, 'out']); }
    if (k === 'leaf') { D.push({ near: 1, leaf: true, x: g.x + 34, y: g.y + 3, open: T, shut: T + 0.5, lit: T - 0.72, h: 1 }); hid[hid.length - 1][1] = T + 0.24; P.push([T + 0.2, g.x + 34, y - 1, 'lin'], [T + 0.56, g.x + 34, y - 1]); fl.push([T + 0.1, 1]); from = T + 0.56; K.push([T + 0.2, 'fnPeek', 0.01], [T + 0.32, 'fnPeekB', 0.1]); }
    B.push(twnB(a, T, g, Object.assign({ nk: k, far: true }, i === n - 1 ? NCK_MD : NCK_LT, { str: 0.62 })));
  }
  // and the tall ones, one behind each of you, going over one after another
  const last = NCK_T0 + R[n - 1], F0 = last + 1.3, G = H.slice().sort((p, q) => q.y - p.y), E = F0 + (m - 1) * 0.5 + (m > 1 ? 0.12 : 0); hid.push([from, last + 0.86]); const hx = Math.min(566, Math.max(u.x, Math.max(...H.map(h => h.x)) + 150)); P.push([last + 0.86, hx, -14], [last + 1.1, hx, 0, 'walk'], [E, hx, 0]); fl.push([last + 0.8, 1]); K.push([last + 0.86, 'dorOut', 0.02], [last + 1.12, 'fnPush', 0.2], [F0 - 0.26, 'fnPushB', 0.08, 'in'], [E - 0.1, 'fnPushB', 0], [E + 0.3, 'fnBow', 0.3]);
  D.push({ near: 1, x: hx, y: u.y - 16, open: last + 0.72, shut: last + 1.24, own: true });
  a.nckP = { D, H, G, F0, E, n, last, tall: G.map((h, i) => ({ h, T: i === m - 1 ? E : F0 + i * 0.5 })) }; G.forEach((h, i) => B.push(twnB(a, i === m - 1 ? E : F0 + i * 0.5, h, Object.assign({ nk: 'tall', far: true }, NCK_HV, i === m - 1 ? { wt: 14, str: 1.45 } : { str: 0.85, big: true }))));
  twnSet(F, a, { P, fl, hid, home: { at: 1.0, dur: 0.6 } }, K, B);
}
const nckTail = (n, t = 0.42) => [[t, n, 0], [t + 0.24, 'glas', 0.22], [t + 0.5, 'glas', 0], [t + 0.74, 'homeW', 0.2], [t + 1.1, 'homeW', 0], [t + 1.36, 'idle', 0.26]], NCK_ONE = [Object.assign({ at: 1.5, input: 'guard', keys: [] }, NCK_HV)], nckBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? NCK_HV : NCK_MD));
Object.assign(MOVES, {
  nckKey: { name: 'Your Key', who: 'nightclerk', ranged: true, delay: 1.1, prep: nckKeyPlan, lead: [], blows: nckBare(2), tail: nckTail('kyRiseF', 0.3), end: 1.7, camTall: 96 },
  nckSign: { name: 'Sign Here', who: 'nightclerk', ranged: true, delay: 1.05, prep: nckSignPlan, lead: [], blows: nckBare(3), tail: [[0.5, 'sgTearF', 0], [0.8, 'sgDust', 0.26], [1.1, 'idle', 0.3]], end: 1.14, camTall: 96 },
  nckFloor: { name: 'Which Floor?', who: 'nightclerk', ranged: true, delay: 1.15, prep: nckFloorPlan, lead: [], blows: NCK_ONE, tail: [[0.4, 'kyThru', 0], [0.56, 'dorIn', 0.16], [1.14, 'dorIn', 0], [1.5, 'dorOut', 0.3], [1.96, 'idle', 0.3]], end: 2.0, camTall: 100 },
  nckRing: { name: 'Ring for Service', who: 'nightclerk', ranged: true, spread: 'row', mix: true, delay: 1.15, prep: nckRingPlan, lead: [], blows: nckBare(3), tail: [[0.4, 'blWait', 0], [0.8, 'idle', 0.36]], end: 0.95, camTall: 100 },
  nckFee: { name: 'Late Fee', who: 'nightclerk', ranged: true, delay: 1.1, prep: nckFeePlan, lead: [], blows: nckBare(2), tail: nckTail('smashF', 0.34), end: 1.7, camTall: 100 },
  nckHall: { name: 'No Running in the Halls', who: 'nightclerk', ranged: true, spread: 'row', pass: true, delay: 1.2, prep: nckHallPlan, lead: [], blows: nckBare(3), tail: [[0.4, 'haYankF', 0], [0.7, 'haFold', 0.24], [1.05, 'idle', 0.3]], end: 1.08, camTall: 92 },
  nckOut: { name: 'Your Room Is Ready', who: 'nightclerk', ranged: true, delay: 1.2, prep: nckOutPlan, lead: [], blows: NCK_ONE, tail: [[0.5, 'ouBowB', 0], [0.9, 'idle', 0.36]], end: 1.0, camTall: 120 },
  nckDoors: { name: 'EVERY DOOR AT ONCE', who: 'nightclerk', ranged: true, spread: 'row', banner: true, delay: 1.6, prep: nckDoorsPlan, lead: [], blows: nckBare(7), tail: [[0.9, 'fnBow', 0], [1.2, 'glas', 0.26], [1.5, 'homeW', 0.24], [1.9, 'idle', 0.3]], end: 1.95 },
});
KITS.nightclerk = { name: 'The Night Clerk', art: 'nightclerk', elite: true, hp: 2600, stats: { str: 68, mag: 40, def: 20, res: 22, spd: 31 }, stagger: 56, weak: ['fire'], resist: ['frost'],
  moves: ['nckKey', 'nckSign', 'nckFloor', 'nckRing', 'nckFee', 'nckHall', 'nckOut', 'nckDoors'],
  ai: (F, u) => {
    const H = F.living('hero'), row = H.length > 1, most = Math.max(0, ...H.map(nckKeysOn)), all = H.reduce((s, h) => s + nckKeysOn(h), 0);
    if (!u.nckDone && u.hp <= u.hpMax * NCK_LOW) return twnDid(u, 'nckDoors'); if (most >= NCK_MAX) return twnDid(u, 'nckOut'); if (!u.mem.twLast) return twnDid(u, 'nckKey');
    return twnPick(F, u, [['nckKey', 1.1], ['nckSign', 1], ['nckFloor', 1], ['nckRing', row ? 0.8 + 0.2 * all : 0.4], ['nckFee', 0.5 + 0.5 * most], ['nckHall', row ? 0.8 : 0.35]]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.nightclerk = { name: 'The Night Clerk', field: 'harbourtown', heroes: H(), enemies: [{ kind: 'nightclerk', x: 462, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.nightclerkAct = withParty(FIGHTS.nightclerk, two, []); FIGHTS.nightclerkLow = Object.assign({}, FIGHTS.nightclerkAct, { nckLow: true }); FIGHTS.nightclerkKeys = Object.assign({}, FIGHTS.nightclerkAct, { nckGot: [3, 1, 2] }); }          // (Keys: for filming, some of them checked in already)
}
function nckGive(F, h, n, why) { const was = nckKeysOn(h), now = clamp(was + n, 0, NCK_MAX); if (now === was) return; h.nckN = now; fightEmit(F, 'nckKeys', { unit: h, n: now, was, why }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(nckIs); if (u) { if (def.nckLow) u.hp = Math.round(u.hpMax * (NCK_LOW + 0.02)); if (def.nckGot) F.living('hero').forEach((h, i) => { h.nckN = def.nckGot[i] || 0; }); } else for (const q of F.units.concat(F.bench || [])) if (q.nckN) q.nckN = 0; return F; };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) {
    if (nckIs(actor)) {
      if (moveId === 'nckOut') { const L = F.living('hero').slice().sort((p, q) => nckKeysOn(q) - nckKeysOn(p)); if (nckKeysOn(L[0]) > 0) target = L[0]; else if (!F.filming && typeof App === 'undefined') moveId = 'nckKey'; }
      if (moveId === 'nckFee' && target) { const L = F.living('hero').slice().sort((p, q) => nckKeysOn(q) - nckKeysOn(p)); if (nckKeysOn(L[0]) > nckKeysOn(target)) target = L[0]; }
      if (moveId === 'nckDoors') actor.nckDone = true;
    } return fs0(F, actor, moveId, target);
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.nckSeen, r = fr0(F, a, b); b.nckSeen = !!b.grade; if (seen || !b.grade || !nckIs(a.actor)) return r; const h = b.struckU || b.tgt || a.target; if (!h || h.side !== 'hero') return r;
    if (a.id === 'nckOut') { if (nckKeysOn(h)) nckGive(F, h, -NCK_MAX, 'out'); return r; } if (h.down) { if (h.nckN) nckGive(F, h, -NCK_MAX, 'down'); return r; }
    if (b.grade === 'clean' && b.key !== 'dodge') nckGive(F, h, -1, 'back'); else if (b.grade !== 'good' && b.grade !== 'clean' && a.id !== 'nckDoors') nckGive(F, h, 1, 'hung'); return r;
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const n = nckKeysOn(out), r = sw0(F, out, inn); if (n && F.units.includes(inn) && !F.units.includes(out)) { out.nckN = 0; inn.nckN = Math.max(nckKeysOn(inn), n); } return r; };          // (the room is booked: whoever comes in has the keys)
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'nckIn', name: 'Checked In', icon: 'nckIn', short: 'Every hit of his you don\'t block hangs a room key on you. At three, he drops you through the floor.', full: 'The Night Clerk hangs a room key on a fighter each time one of his hits gets past their block. Block one of his hits CLEAN and that fighter hands a key back. At three keys their room is ready: on his next turn he drops them through the floor for heavy damage, and the keys are gone. Late Fee and Ring for Service hit more times the more keys you have.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function nckStatuses(F, u, add) { if (u.side === 'hero' && !u.down && u.nckN) add('nckIn', u.nckN); }

// (2026-12-24) EVERY DOOR AT ONCE gathers. He rings for them, and they come: a door in the street for every ring, quicker and quicker, and none of them will keep still
const NCK_RINGS = [-1.78, -1.38, -1.03, -0.73, -0.46, -0.25, -0.08], NCK_CAME = [5, 1, 3, 6, 0, 4, 2];
GATHER.nckDoors = { B: 2.3, tint: '#0a0818', dark: 0.36, cam: { z: 1.14, up: 104, in: 1.06, lean: 0 }, K: [[-2.12, 'blTake', 0.16]].concat(...NCK_RINGS.map((s, i) => { const g = i ? s - NCK_RINGS[i - 1] : 0.34, e = i < 6 ? NCK_RINGS[i + 1] - s : 0.2; return [[s - Math.min(0.07, g * 0.4), 'blUp', Math.min(0.2, g * 0.5)], [s, 'blHit', 0.05, 'in']].concat(e > 0.24 ? [[s + Math.min(0.14, e * 0.4), 'blHitF', Math.min(0.12, e * 0.34), 'out']] : []); })) };
