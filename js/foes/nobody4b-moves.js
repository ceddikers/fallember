'use strict';
// THE SECRET BOSS, FORM 4, FIVE MORE (the user, 2026-12-14: "i want like 5 more moves before the rally"): the rules and the blows, data only. Loads after nobody4-moves.js.
//   nobBack      Not Looking      he yawns and turns his back on you, hands in his pockets, and the wing does it by itself: a slap each, and one more | the whole
//                                 row, swept off the road | then he does turn round, and it comes down on everybody at once
//   nobSeat      Take a Seat      the three swords put themselves together into a chair. He sits in it and boots each of you without getting up; three more for the last |
//                                 round and round, with the blades out, through all of you | then he gets up, and hits everybody with the chair
//   nobWhich     Which One?       the cup game: the three swords, stood up in the road. He goes behind one, they change places, and he comes out from behind one of them knee
//                                 first, once for each of you (the one with feathers sticking out of it) | he pushes the last one, and they go over like dominoes |
//                                 and he jumps on them
//   nobEdge      Over the Edge    he boots each of you off the side of the road, has a look, and steps off after you | a boot each on the way down, and a whole turn of it
//                                 for everybody | under the rock: he is standing on it, upside down, and kicks off it straight through you | up the other side, and
//                                 down on to the road
//   nobAll       All of It        every move he has taken from you in this fight, one after another, each on the fighter it came from (six at most, the newest). None: he
//                                 claps, and that was his turn
const N4_BACK = { yawn: 0.34, turn: 0.98, first: 2.3, gap: 0.96, more: 0.46, sweep: 1.62, look: 1.0, last: 2.3 };
function nobBackPlan(F, a) {
  const D = a.move.blows, G = N4_BACK, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, P = M.map((h, i) => G.first + G.gap * i), e = P[n - 1] + G.more, B2 = e + G.sweep, Z = B2 + G.last, B = M.map((h, i) => nobMk(a, D[0], P[i], h)); B.push(nobMk(a, D[1], e, M[n - 1])); a.nb = { id: 'back', own: true, R, M, P, e, B2, Z };
  R.forEach((h, i) => B.push(nobMk(a, D[2], B2 + 0.001 * i, h))); R.forEach((h, i) => B.push(nobMk(a, D[3], Z + 0.001 * i, h)));
  const K = [[0.3, 'nlkYawn', 0.26], [0.74, 'nlkYawn', 0], [0.9, 'nlkAway', 0.16], [1.3, 'nlkAway', 0], [1.6, 'nlkUp', 0.3]], slap = (t, up) => K.push([t - 0.22, 'nlkIdle' + (up ? 2 : ''), 0.2], [t - 0.08, up ? 'nlkDip' : 'nlkRise', 0.14], [t, up ? 'nlkRise' : 'nlkDip', 0.07, 'in'], [t + 0.2, up ? 'nlkRise' : 'nlkDip', 0]);
  P.forEach((t, i) => slap(t, i % 2)); slap(e, n % 2); K.push([e + 0.6, 'nlkNail', 0.3], [B2 - 0.56, 'nlkNail', 0], [B2 - 0.3, 'nlkRise', 0.24], [B2, 'nlkDip', 0.2], [B2 + 0.3, 'nlkDip', 0], [B2 + 0.62, 'nlkIdle', 0.3], [B2 + G.look, 'nlkIdle', 0], [B2 + G.look + 0.2, 'nlkTurn', 0.18], [Z - 0.6, 'nlkTall', 0.4], [Z - 0.2, 'nlkTall', 0], [Z - 0.1, 'nlkOver', 0.1, 'lin'], [Z, 'nlkDown', 0.08, 'lin']); nobSet(a, B, K);
}
const N4_SEAT = { sit: 1.2, first: 2.5, gap: 1.02, tap: 0.4, late: 0.78, spin: 2.15, step: 0.46, last: 2.75, home: 1.2, sc: 1.2 };
function nobSeatPlan(F, a) {
  const D = a.move.blows, G = N4_SEAT, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, l = M[n - 1], P = M.map((h, i) => G.first + G.gap * i), q = P[n - 1], Q = [q + G.tap, q + G.tap * 2], e = Q[1] + G.late, O = R.slice().sort((x, y) => (nobRoll(F, 83) < 0.5 ? 1 : -1) * (x.y - y.y)), W = O.map((h, i) => e + G.spin + G.step * i), wl = W[W.length - 1], Z = wl + G.last, B = [], bt = [0, 1, 2].sort((x, y) => nobRoll(F, 84 + x) - nobRoll(F, 84 + y));
  const K = [[0.3, 'tksLook', 0.2], [G.sit - 0.32, 'tksLook', 0], [G.sit - 0.14, 'tksHop', 0.16], [G.sit + 0.06, 'tksSit', 0.16], [1.7, 'tksSit2', 0.3]], NM = ['tksToe', 'tksSole', 'tksHeel'], kick = (t, j, w) => K.push([t - (w || 0.16), NM[j] + 'W', w ? 0.3 : 0.14], [t - 0.07, NM[j] + 'W', 0], [t, NM[j], 0.07, 'in'], [t + 0.1, NM[j], 0]);
  M.forEach((h, i) => { const b = nobMk(a, D[0], P[i], h); b.bt = bt[i % 3]; B.push(b); kick(P[i], b.bt); if (i < n - 1) K.push([P[i] + 0.42, 'tksSit', 0.28], [P[i] + 0.6, 'tksSit2', 0.16]); }); Q.forEach((t, i) => { const b = nobMk(a, D[0], t, l); b.bt = 3; B.push(b); kick(t, i ? 1 : 0); }); B.push(nobMk(a, D[1], e, l)); K.push([Q[1] + 0.3, 'tksSitE', 0.18]); kick(e, 2, 0.2);
  K.push([e + 0.5, 'tksSit', 0.34], [W[0] - 1.1, 'tksLean', 0.3], [W[0] - 0.7, 'tksLean', 0], [W[0] - 0.45, 'tksSpin', 0.24], [wl + 0.6, 'tksSpin', 0], [wl + 0.92, 'tksSit2', 0.26], [wl + 1.05, 'tksSit', 0.1], [wl + 1.25, 'tksUp', 0.18], [wl + 1.5, 'tksGrab', 0.22], [Z - 0.95, 'tksGrab', 0], [Z - 0.55, 'tksHigh', 0.34], [Z - 0.16, 'tksHigh', 0], [Z - 0.08, 'tksOver', 0.08, 'lin'], [Z, 'tksDown', 0.07, 'lin']);
  O.forEach((h, i) => B.push(nobMk(a, D[i === O.length - 1 ? 3 : 2], W[i], h))); R.forEach((h, i) => B.push(nobMk(a, D[4], Z + 0.001 * i, h))); a.nb = { id: 'seat', own: true, R, M, P, Q, O, W, e, Z }; nobSet(a, B, K);
}
const N4_WHICH = { fly: 0.95, hide: 1.75, first: 3.35, gap: 1.62, swap: 0.25, out: 0.17, back: 0.52, dom: 2.0, fall: 0.27, last: 1.75, jump: 0.85, home: 1.15 };
// J: { t, len, at: which sword is at 0 (nearest you), 1, 2 } from t on; B: which sword he is behind before each of his hits, and at the end; H: [from, to, sword, his hit] while he is
function nobWhichPlan(F, a) {
  const D = a.move.blows, G = N4_WHICH, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, W = M.map((h, i) => G.first + G.gap * i), J = [{ t: 0, len: 0, at: [0, 1, 2] }], B = [2], H = [], r = k => nobRoll(F, 90 + k);
  const sw = (t, k) => { const p = J[J.length - 1].at, o = [[0, 1], [1, 2], [0, 2]][Math.floor(r(k) * 3)], q = p.slice(); q[o[0]] = p[o[1]]; q[o[1]] = p[o[0]]; J.push({ t, len: G.swap, at: q }); };
  W.forEach((L, i) => { const t0 = i ? W[i - 1] + G.back : G.hide; for (let k = 0; k < 2 + (i ? 0 : 1); k++) sw(t0 + 0.06 + k * (G.swap + 0.02), i * 4 + k); H.push([t0, L - G.out, B[i], L]); if (i < n - 1) B.push([0, 1, 2].filter(z => z !== B[i])[Math.floor(r(40 + i) * 2)]); });
  const l = W[n - 1], far = J[J.length - 1].at[2], Dm = l + G.dom, Z = Dm + G.last; B.push(far); H.push([l + G.back, Dm - G.fall * 2.4 - 0.75, far, 0]);
  const K = [[0.3, 'wcSee', 0.2], [G.hide - 0.6, 'wcSee', 0], [G.hide - 0.4, 'wcHop', 0.16], [G.hide, 'wcHide', 0.14]]; W.forEach((L, i) => K.push([L - G.out - 0.2, 'wcHide', 0], [L - G.out, 'wcCoil', 0.16], [L, 'wcKnee', 0.1, 'in'], [L + 0.1, 'wcKnee', 0], [L + 0.22, 'wcTuck', 0.12], [L + G.back, 'wcHide', 0.14]));
  const p = Dm - G.fall * 2.4; K.push([p - 0.72, 'wcPeek', 0.14], [p - 0.42, 'wcPeek', 0], [p - 0.14, 'wcLoad', 0.2], [p, 'wcPush', 0.08, 'in'], [p + 0.3, 'wcPush', 0], [Dm + 0.12, 'wcYawn', 0.24], [Z - G.jump - 0.12, 'wcYawn', 0], [Z - G.jump, 'wcCoil', 0.1], [Z - G.jump + 0.14, 'wcRise', 0.12], [Z - 0.36, 'wcHang', 0.2], [Z - 0.1, 'wcHang', 0], [Z, 'wcStamp', 0.08, 'in']);
  const L = M.map((h, i) => nobMk(a, D[0], W[i], h)); R.forEach((h, i) => L.push(nobMk(a, D[1], Dm + 0.001 * i, h))); R.forEach((h, i) => L.push(nobMk(a, D[2], Z + 0.001 * i, h))); a.nb = { id: 'which', own: true, R, M, W, J, B, H, D: Dm, Z }; nobSet(a, L, K);
}
const N4_EDGE = { first: 1.6, gap: 0.7, over: 1.35, air: 1.5, step: 0.56, whirl: 0.95, shot: 1.95, last: 2.0, fall: 0.34, home: 1.5 };
function nobEdgePlan(F, a) {
  const D = a.move.blows, G = N4_EDGE, R = nobFront(F, a), M = nobRow(F, a, true), O = nobRow(F, a, true), n = M.length, P = M.map((h, i) => G.first + G.gap * i), T1 = P[n - 1] + G.over, S = O.map((h, i) => T1 + G.air + G.step * i), Wh = S[n - 1] + G.whirl, Q = Wh + G.shot, Z = Q + G.last, B = [];
  const K = [[0.3, 'ovPeer', 0.2], [P[0] - 0.64, 'ovPeer', 0], [P[0] - 0.44, 'ovGo', 0.14]], hit = (L, w, p, f) => K.push([L - 0.16, w, 0.16], [L - 0.07, w, 0], [L, p, 0.07, 'in'], [L + 0.13, p, 0], [L + 0.3, f, 0.14]);
  P.forEach((L, i) => { hit(L, 'ovBootW', i % 2 ? 'ovLow' : 'ovBoot', 'ovGo'); B.push(nobMk(a, D[i === n - 1 ? 1 : 0], L, M[i])); }); K.push([T1 - 0.7, 'ovPeer', 0.18], [T1 - 0.3, 'ovPeer', 0], [T1 - 0.02, 'ovStep', 0.2], [T1 + 0.2, 'ovStep', 0], [T1 + 0.4, 'ovDive', 0.18], [S[0] - 0.4, 'ovDive', 0]);
  S.forEach((L, i) => { hit(L, 'ovBootW', ['ovSide', 'ovHeel', 'ovBoth'][i % 3], 'ovFloat'); B.push(nobMk(a, D[2], L, O[i])); }); K.push([Wh - 0.4, 'ovWind', 0.2], [Wh - 0.18, 'ovWind', 0], [Wh - 0.08, 'ovWhirl', 0.08], [Wh + 0.22, 'ovWhirl', 0], [Wh + 0.42, 'ovFloat', 0.16], [Wh + 0.9, 'ovUnder', 0.2], [Q - 0.8, 'ovUnder', 0], [Q - 0.6, 'ovUnder2', 0.16], [Q - 0.4, 'ovUnder2', 0], [Q - 0.18, 'ovSquat', 0.2], [Q - 0.1, 'ovSquat', 0], [Q - 0.03, 'ovShot', 0.06], [Q + 0.3, 'ovShot', 0], [Q + 0.6, 'ovRise', 0.2], [Q + 1.2, 'ovRise', 0], [Z - 0.5, 'ovAxeW', 0.26], [Z - 0.1, 'ovAxeW', 0], [Z, 'ovAxe', 0.08, 'in'], [Z + 0.2, 'ovAxe', 0], [Z + G.fall, 'ovLand', 0.1]);
  R.forEach((h, i) => B.push(nobMk(a, D[3], Wh + 0.001 * i, h))); R.forEach((h, i) => B.push(nobMk(a, D[4], Q + 0.001 * i, h))); R.forEach((h, i) => B.push(nobMk(a, D[5], Z + 0.001 * i, h))); a.nb = { id: 'edge', own: true, R, M, O, P, S, T1, Wh, Q, Z }; nobSet(a, B, K);
}
Object.assign(MOVES, {
  nobBack: Object.assign({ name: 'Not Looking', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobBackPlan(F, a), lead: [],
    blows: [{ at: 2.3, input: 'guard', k: 'slap', keys: [[0, 'nlkDip', 0.1]], wt: 8, str: 0.26 }, { at: 4.7, input: 'guard', end: true, k: 'slap2', keys: [[0, 'nlkDip', 0.1]], wt: 10, str: 0.3, big: true }, { at: 6.3, input: 'guard', end: true, crash: 1, k: 'broom', keys: [[0, 'nlkDip', 0.1]], wt: 13, str: 0.34, big: true }, { at: 8.6, input: 'guard', end: true, crash: 1, last: 1, k: 'wing', keys: [[0, 'nlkDown', 0.1]], wt: 19, str: 0.58, big: true }],
    tail: [[0.5, 'nlkDown', 0], [0.8, 'nlkIdle', 0.26], [1.2, 'nlkIdle', 0], [1.34, 'n4Fly', 0.16], [1.95, 'n4Fly', 0], [2.15, 'n3Land', 0.12], [2.45, 'idle', 0.28]], end: 2.5 }, N4_OFF),
  nobSeat: Object.assign({ name: 'Take a Seat', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobSeatPlan(F, a), lead: [],
    blows: [{ at: 2.5, input: 'guard', k: 'boot', keys: [[0, 'tksToe', 0.1]], wt: 6, str: 0.14, body: true }, { at: 6, input: 'guard', end: true, k: 'heel2', keys: [[0, 'tksHeel', 0.1]], wt: 10, str: 0.28, big: true, body: true }, { at: 8, input: 'guard', k: 'round', keys: [[0, 'tksSpin', 0.1]], wt: 8, str: 0.24 }, { at: 9, input: 'guard', end: true, k: 'round2', keys: [[0, 'tksSpin', 0.1]], wt: 10, str: 0.3, big: true }, { at: 11, input: 'guard', end: true, crash: 1, last: 1, k: 'chair', keys: [[0, 'tksDown', 0.1]], wt: 18, str: 0.56, big: true }],
    tail: [[0.46, 'tksDown', 0], [0.8, 'tksUp', 0.28], [1.14, 'tksUp', 0], [1.28, 'n4Fly', 0.14], [1.95, 'n4Fly', 0], [2.12, 'n3Land', 0.12], [2.42, 'idle', 0.28]], end: 2.5 }, N4_OFF),
  nobWhich: Object.assign({ name: 'Which One?', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobWhichPlan(F, a), lead: [],
    blows: [{ at: 3.35, input: 'guard', k: 'pop', keys: [[0, 'wcKnee', 0.1]], wt: 9, str: 0.28, body: true }, { at: 8, input: 'guard', end: true, crash: 1, k: 'dom', keys: [[0, 'wcPush', 0.1]], wt: 13, str: 0.34, big: true }, { at: 10, input: 'guard', end: true, crash: 1, last: 1, k: 'stamp', keys: [[0, 'wcStamp', 0.1]], wt: 17, str: 0.5, big: true, body: true }],
    tail: [[0.6, 'wcStamp', 0], [0.9, 'wcSee', 0.26], [1.12, 'wcSee', 0], [1.26, 'n4Fly', 0.14], [1.8, 'n4Fly', 0], [1.96, 'n3Land', 0.12], [2.26, 'idle', 0.28]], end: 2.35 }, N4_OFF),
  nobEdge: Object.assign({ name: 'Over the Edge', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobEdgePlan(F, a), lead: [],
    blows: [{ at: 1.6, input: 'guard', k: 'off', keys: [[0, 'ovBoot', 0.1]], wt: 7, str: 0.2, body: true }, { at: 2.9, input: 'guard', end: true, k: 'off2', keys: [[0, 'ovBoot', 0.1]], wt: 9, str: 0.24, big: true, body: true }, { at: 5, input: 'guard', k: 'air', keys: [[0, 'ovSide', 0.1]], wt: 7, str: 0.2, body: true }, { at: 7, input: 'guard', end: true, crash: 1, k: 'whirl', keys: [[0, 'ovWhirl', 0.1]], wt: 10, str: 0.26, big: true, body: true }, { at: 9, input: 'guard', end: true, crash: 1, k: 'shot', keys: [[0, 'ovShot', 0.1]], wt: 12, str: 0.3, big: true, body: true }, { at: 11, input: 'guard', end: true, crash: 1, last: 1, k: 'down', keys: [[0, 'ovAxe', 0.1]], wt: 18, str: 0.52, big: true, body: true }],
    tail: [[0.2, 'ovAxe', 0], [0.34, 'ovLand', 0.1], [0.95, 'ovLand', 0], [1.25, 'nlkIdle', 0.26], [1.48, 'nlkIdle', 0], [1.62, 'n4Fly', 0.14], [2.15, 'n4Fly', 0], [2.3, 'n3Land', 0.12], [2.6, 'idle', 0.28]], end: 2.65 }, N4_OFF),
});
// ALL OF IT. F.nobGot: what he has taken so far, a move once each, the newest last. u.mem.all: what he still has to do. Each is a nobTake of its own (so block every hit of one
// perfectly and you get that one back, as ever), straight after the one before, at N4_ALL.str of its strength.
const N4_ALL = { most: 6, str: 0.6, clap: [0.72, 1.12, 1.52], end: 2.75 };
const n4Can = (F, m) => m.to && !m.to.down && F.units.includes(m.to);
Object.assign(MOVES, {
  nobAll: { name: 'All of It', banner: true, bare: true, who: 'nobody', reach: 25, delay: 0, ranged: true, blows: [], tail: [], end: N4_ALL.end,
    lead: [[0.3, 'alLook', 0.2], [2.75, 'idle', 0.3]],
    prep: (F, a) => { const L = (F.nobGot || []).filter(m => n4Can(F, m)).slice(-N4_ALL.most), k = L.length ? [[0.3, 'alLook', 0.2], [0.52, 'alLow', 0.2], [0.66, 'alLow', 0], [1.02, 'alLift', 0.3], [1.36, 'alLift', 0], [1.6, 'alNeck', 0.2], [1.74, 'alNeck', 0], [1.94, 'alNeck2', 0.14], [2.1, 'alNeck2', 0], [2.36, 'alSee', 0.2], [2.6, 'alSee', 0], [2.75, 'idle', 0.14]] : [[0.3, 'alLook', 0.2], [0.56, 'alOpen', 0.2], ...N4_ALL.clap.flatMap(t => [[t - 0.1, 'alOpen', 0.16], [t, 'alClap', 0.08, 'in'], [t + 0.08, 'alClap', 0]]), [1.86, 'alOpen', 0.2], [2.2, 'alLook', 0.24], [2.45, 'alLook', 0], [2.75, 'idle', 0.28]]; a.all = { L }; a.move = Object.assign({}, a.move, { lead: k }); } },
});
{
  const tp = MOVES.nobTake.plan; MOVES.nobTake.plan = (F, a) => { const r = tp(F, a), m = a.actor.mem; if (m.all && a.take) { for (const b of a.blows) b.def.str *= N4_ALL.str; if (m.all.some(z => n4Can(F, z))) { a.n4More = true; a.move.end = 0.75; } } return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F), B = nobOf(F); if (!B || F.over || !u) return r; const M = B.mem.mine;
    if (u.side === 'hero' && M && nobCanTake(M)) { const G = F.nobGot = (F.nobGot || []).filter(z => z.move !== M.move); G.push(M); if (G.length > N4_ALL.most) G.shift(); }
    if (u !== B || a.id !== 'nobAll' && !(a.id === 'nobTake' && B.mem.all) || B.down) return r;
    const m = B.mem, L = (a.id === 'nobAll' ? a.all.L.slice() : m.all).filter(z => n4Can(F, z)); if (a.id === 'nobAll') m.n4Clap = !L.length; if (!L.length) { m.all = null; return r; }
    m.mine = L.shift(); m.all = L; m.mineNext = B.next; B.next = F.now; return r;
  };
}
for (const k of ['nobBack', 'nobSeat', 'nobWhich', 'nobEdge', 'nobAll']) { N4_MOVE.push(k); KITS.nobody4.moves.push(k); }
