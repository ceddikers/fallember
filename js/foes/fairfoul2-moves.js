'use strict';
// FAIR AND FOUL, the second half (area 5 act 1's optional boss, plan 77): what they do, and when (data and engine only). The first half: fairfoul-moves.js. Bodies: fairfoul.js, fairfoul2.js. Effects: fairfoul2-fx.js.
//
// CHANGEABLE (F.ffHalf). It starts when the two of them have half their health left between them, or either has a fifth. The dial goes over by itself at the end of every turn of theirs. Whoever has 15% left or less is let off until they have had a rest indoors. Two times in three
// they go over in the middle of the move instead, and whoever comes out finishes what the other one started. Neither of them has noticed.
//   Fair starts, Foul finishes:
//     ffrKick    Keep It Up        he hits the ball, she kicks it twice (3)
//     ffrTrick   Hat Trick         he throws the hat, she fences (2), the hat comes back (3)
//     ffrSteam   Steam             the white dot, Burn (1), and it runs on into her puddle, and she jumps in it: all of you (2)
//   Foul starts, Fair finishes:
//     ffrCatch   Lost Umbrella     she lets go of it up there and he comes down with it: both shoes, a swing, and open (3)
//     ffrMix     Wintry Mix        two of hail, and the next two land in his cones (4), Slow
//     ffrClap    Clap of Thunder   two with the umbrella, two with the deckchair (4)
// SUN AND RAIN (ffrDance), when both have 15% left or less: the beam breaks and they are both out. Then nothing stops either of them falling, and when one goes down the other goes and sits with them.
//
// A move they share: a.sf and a.actor are whoever is doing it now, a.ff2 is the other one (fairfoul-moves.js, ffrSides). They're turned round at S.at + FF2_TURN: whoever came out is the one you hit back, and whose turn it was.

const FF2_TURN = 0.52, FF2_OUT = 0.26, FF2_HALF = 0.5, FF2_ONE = 0.2;
const FF2_BT = {
  ffrKick: [[0, 0.5], [0.26, 0.76], [0.12, 0.38]], ffrTrick: [[0, 0.36, 0.92], [0.24, 0.8, 0.62], [0.1, 0.52, 1.24]], ffrSteam: [[0, 0.52], [0.3, 0.86], [0.14, 0.66]],
  ffrCatch: [[0, 0.62, 0.88], [0.24, 0.46, 1.16], [0.1, 0.92, 0.5]], ffrMix: [[0, 0], [0.24, 1], [0.1, 2]], ffrClap: [[0, 0.36, 0.92], [0.24, 0.62, 0.56], [0.12, 0.3, 1.2]],
};
// out of the door and along the beam to the end of it. leave: when their feet are off it
const ffrFrom = (u, t0) => { const e = FFR_END[u.kind], d = FFR_DOOR[u.kind], y = FFR_BY - u.y; return { P: [[t0, d, y], [t0 + 0.2, e, y, 'out'], [t0 + 0.34, e, y, 'lin']], K: [[t0, 'hurt', 0], [t0 + 0.1, 'idle', 0], [t0 + 0.3, 'hpA', 0.12], [t0 + 0.42, u.kind === 'fair' ? 'hpB' : 'fly', 0.1, 'out']], vis: [t0, t0 + 0.08, 1], leave: t0 + 0.34, x: e, gy: y }; };
// M: at when the one who's doing it is pulled in; A and B what each of them does ({K, P, x, gy, z}: x, gy and z where the first one is then); L the blows; o what the picture needs to know; tail, home and end the second one's
function ffrPair(F, a, M) {
  const u = a.actor, q = ffrOther(F, u), I = ffrInPath(u, M.at, M.A.x, M.A.gy || 0, M.A.z || 0), yk = M.A.yk, S = Object.assign({ pair: true, at: M.at }, M.o); for (const b of M.L) b.def.ffW = b.L - a.t0 > M.at ? q.kind : u.kind; if (M.late) M.late.def.ffW = u.kind;
  sfkSet(F, a, M.A.K.concat(yk ? I.K.map(k => [k[0], yk, ...k.slice(2)]) : I.K), M.L, Object.assign({}, S, { P: M.A.P.concat(I.P), fl: [[0, 1]], vis: I.vis, home: { at: 0, dur: 0.01 }, past: true }));
  a.ff2 = { u: q, sf: Object.assign({}, S, { P: M.B.P, fl: M.B.fl || [[0, 1]], vis: M.B.vis, home: M.home || { at: 0.6, dur: 0.6, steps: 4 }, K: M.B.K, past: M.past }), lead: M.B.K.slice().sort((x, y) => x[0] - y[0]), tail: M.tail || [], end: M.end || 1.4 };
  a.move = Object.assign({}, a.move, { end: M.end || 1.4 }); a.ffTurned = true; a.ffIn = s => (s < M.at + FF2_OUT + 0.06 ? q.kind : s > M.at + 0.74 ? u.kind : ''); se5Due(F, a.t0 + M.at + FF2_TURN, () => ffrHand(F, a));
}
// and that's the other one's turn now
function ffrHand(F, a) {
  const m = a.ff2; if (!m || a.ffHanded || (F.act !== a && F.lastAct !== a) || m.u.down) return; a.ffHanded = true; const A = a.actor, was = F.ffDial, mv = a.move; if (F.act !== a) return;
  a.ff2 = { u: A, sf: a.sf, lead: mv.lead, tail: [] }; a.actor = m.u; a.sf = m.sf; a.move = Object.assign({}, mv, { lead: m.lead, tail: m.tail, end: m.end }); ffrTurnOver(F, m.u, A); F.ffDial = m.u.kind === 'fair' ? 1 : -1; fightEmit(F, 'ffrDial', { unit: m.u, was, to: F.ffDial, by: 'self' });
}
const ffrL = (a, u, t, tgt, wt, str, o) => sfkB(a, t, tgt, Object.assign({}, wt, { str }, o));

// ================================================================ he starts it
// S.leg: [from second, x, y, to second, x or who it's for, y, how high it goes in between]
function ffrKickPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), W = jgWho(F, a, 3), [w, r] = jgBeat(F, a, FF2_BT.ffrKick), H1 = 1.22 + w, T1 = H1 + 0.28, at = T1 + 0.3, B = ffrFrom(q, at + FF2_OUT), KT = B.leave + 0.44, T2 = KT + 0.2, K2 = T2 + Math.max(r, W[1] === W[2] ? 0.3 : 0.34), T3 = K2 + 0.22, kx = 366, ky = FIGHT_Y - 82;
  const A = { x: u.x - 12, P: [[0.7, u.x, 0], [H1 - 0.2, u.x + 6, 0], [H1 - 0.04, u.x + 2, 0, 'out', 20], [H1 + 0.12, u.x - 12, 0, 'in', 0]], K: [[0.2, 'blA', 0.16], [0.34, 'blA2', 0.12], [0.5, 'blA', 0.12], [0.64, 'blA2', 0.12], [0.76, 'bnA', 0.1], [0.86, 'bnB', 0.08, 'in'], [H1 - 0.2, 'blP', 0.14, 'out'], [H1 - 0.05, 'blP2', 0.12, 'lin'], [H1, 'blS', 0.05, 'in'], [H1 + 0.1, 'blS2', 0.1, 'out'], [at, 'bnB', 0.18]] };
  B.P.push([KT, kx + 36, 0, 'inOut', 48, 26], [KT + 0.3, kx + 14, 0, 'in', 0], [K2, kx + 6, 0]); B.K = B.K.slice(0, 3).concat([[B.leave + 0.1, 'fly', 0.1, 'out'], [KT - 0.16, 'kkA', 0.12], [KT, 'kkC', 0.07, 'in'], [KT + 0.16, 'kkC', 0], [KT + 0.32, 'kkP', 0.1], [K2 - 0.12, 'kkA', 0.14], [K2, 'kkB', 0.06, 'in'], [K2 + 0.12, 'kkB2', 0.1, 'out'], [K2 + 0.3, 'kkB2', 0]]);
  ffrPair(F, a, { at, A, B, L: [ffrL(a, u, T1, W[0], FFR_MD, 0.68, { ranged: true, ffB: 0 }), ffrL(a, q, T2, W[1], FFR_MD, 0.82, { ranged: true, ffB: 1 }), ffrL(a, q, T3, W[2], FFR_HV, 1.0, { ranged: true, ffB: 2 })], o: { T: [T1, T2, T3], H: [H1, KT, K2], up: 0.86, leg: [[0.86, u.x - 26, u.y - 64, H1, u.x - 34, u.y - 88, 40], [H1, 0, 0, T1, W[0].id, 0, 6], [T1, 0, 0, KT, kx, ky, 74], [KT, 0, 0, T2, W[1].id, 0, 0], [T2, 0, 0, K2, kx - 36, FIGHT_Y - 40, 52], [K2, 0, 0, T3, W[2].id, 0, 4], [T3, 0, 0, T3 + 0.95, -70, 60, 80]] }, tail: [[0.1, 'kkB2', 0], [0.34, 'gdE', 0.16], [0.6, 'gdE', 0], [0.74, 'walk', 0.12], [1.2, 'walk', 0], [1.44, 'idle', 0.22]], home: { at: 0.64, dur: 0.6, steps: 4 }, end: 1.46 });
}
// S.R: away it goes. S.C: she catches it on the end of the umbrella, and doesn't know whose it is
function ffrTrickPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), W = jgWho(F, a, 2), g = W[0], [w, r1, r2] = jgBeat(F, a, FF2_BT.ffrTrick), R = 0.86 + w, at = R + 0.42, B = ffrFrom(q, at + FF2_OUT), gy = g.y - q.y + 2, X = g.x + FLL_IN.ln, ld = B.leave + 0.5, T1 = ld + 0.16, T2 = T1 + r1, T3 = T2 + Math.max(0.5, r2), C = T3 + 0.36;
  const A = { x: u.x - 14, yk: 'ykH', P: [[0.4, u.x, 0], [0.62, u.x + 10, 0, 'step'], [R - 0.08, u.x + 13, 0], [R, u.x - 14, 0, 'in']], K: [[0.22, 'boA', 0.18, 'out'], [0.36, 'boA', 0], [0.6, 'boB', 0.2, 'out'], [R - 0.08, 'boB2', Math.max(0.08, R - 0.72), 'lin'], [R, 'boC', 0.07, 'in'], [R + 0.16, 'boC2', 0.12, 'out'], [at, 'boS', 0.16]] };
  B.P.push([ld, X + 22, gy, 'inOut', 0, 52], [T1 - 0.05, X + 24, gy], [T1, X, gy, 'in'], [T1 + 0.12, X + 9, gy, 'out'], [T2 - 0.05, X + 14, gy], [T2, X - 12, gy, 'in'], [T2 + 0.12, X + 6, gy, 'out'], [T2 + 0.4, X + 34, gy, 'step'], [C, X + 34, gy]);
  B.K = B.K.concat([[ld - 0.03, 'fly', 0], [ld + 0.05, 'gdP', 0.07, 'in'], [T1 - 0.05, 'gdP2', 0.06, 'lin'], [T1, 'gdL', 0.05, 'in'], [T1 + 0.09, 'gdL2', 0.08, 'out'], [T2 - Math.min(0.14, r1 * 0.36), 'gdK', 0.1, 'out'], [T2 - 0.045, 'gdK', 0], [T2, 'gdH', 0.045, 'in'], [T2 + 0.1, 'gdK', 0.1, 'out'], [T2 + 0.4, 'gdG', 0.16], [C - 0.12, 'gdG', 0], [C, 'htA', 0.1, 'in']]);
  const L3 = ffrL(a, u, T3, W[1], FFR_HV, 1.1, { ranged: true, ffH: true });
  ffrPair(F, a, { at, A, B, late: L3, L: [ffrL(a, q, T1, g, FFR_LT, 0.6, { ffN: 0 }), ffrL(a, q, T2, g, FFR_MD, 0.68, { ffN: 1 }), L3], o: { T: [T1, T2, T3], R, C }, tail: [[0.36, 'htA', 0], [0.5, 'htB', 0.14], [0.86, 'htB', 0], [1.0, 'htC', 0.08, 'in'], [1.24, 'htC', 0], [1.4, 'walk', 0.14], [1.9, 'walk', 0], [2.1, 'idle', 0.2]], home: { at: 1.36, dur: 0.6, steps: 4 }, end: 2.12 });
}
// S.dot: as in Glorious, and then on into the water. S.J: both boots
function ffrSteamPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), R = sfkRow(F), g = sfkOne(a), [w, r] = jgBeat(F, a, FF2_BT.ffrSteam), lit = 0.82, T1 = 1.62 + w, gy = sfkGy(a, g, 3), D = Math.abs(u.x - 40 - g.x), px = Math.max(FFR_PUD, R.x1 + 96), py = R.cy - u.y + 4, on = T1 + 0.62, at = on - 0.1, B = ffrFrom(q, at + FF2_OUT), J = B.leave + 0.72, T2 = J + r, by = R.cy - q.y + 4;
  const dot = [[lit, u.x - 54, 5], [lit + 0.18, u.x - 62, 6], [lerp(lit, T1, 0.6), g.x + D * 0.46, gy * 0.7 + 8], [T1 - 0.14, g.x + D * 0.18, gy], [T1, g.x + 4, gy], [T1 + 0.16, g.x + 10, gy + 2], [on, px, py], [J, px, py]];
  const A = { x: u.x, P: [[0.4, u.x, 0], [0.64, u.x + 6, 0, 'step'], [T1 - 0.16, u.x + 4, 0], [T1, u.x - 6, 0, 'in'], [on, u.x, 0]], K: [[0.22, 'glA', 0.18], [0.38, 'glA', 0], [0.6, 'glB', 0.16, 'out'], [lit, 'glB', 0], [lit + 0.1, 'glorious', 0.1], [T1 - 0.28, 'glorious', 0], [T1 - 0.16, 'glB', 0.12], [T1, 'glC', 0.12, 'in'], [T1 + 0.2, 'glC', 0], [on - 0.1, 'glorious', 0.24]] };
  B.P.push([lerp(B.leave, J, 0.58), px + 34, by, 'out', 126], [J, px, by, 'in', 0]); B.K = B.K.slice(0, 3).concat([[B.leave + 0.12, 'pdA', 0.12, 'out'], [J - 0.18, 'pdA', 0], [J - 0.03, 'pdB', 0.12], [J + 0.06, 'pdC', 0.08, 'in'], [J + 0.4, 'pdC', 0], [Math.max(T2, J + 0.56), 'pdD', 0.16]]);
  const row = F.living('hero').slice().sort((p, s) => !!fxHelpless(p) - !!fxHelpless(s)).map(h => ffrL(a, q, T2, h, FFR_HV, 1.24, { ranged: true, crash: true, ffP: true, el: 'fire' }));
  ffrPair(F, a, { at, A, B, L: [ffrL(a, u, T1, g, FFR_MD, 0.95, { ranged: true, ffG: true, el: 'light', inflict: { id: 'burn', n: 2 } })].concat(row), o: { T: [T1, T2], lit, dot, off: J, J, px, py: q.y + by, on }, tail: [[0.6, 'pdD', 0], [0.74, 'walk', 0.14], [1.3, 'walk', 0], [1.54, 'idle', 0.22]], home: { at: 0.64, dur: 0.7, steps: 4 }, end: 1.56 });
}

// ================================================================ she starts it
// S.go up, S.off lets go, S.C he's got it
const FRR_IN = { br: 80, bo: 92, sh: 48 };
function ffrCatchPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), g = sfkOne(a), [w, r1, r2] = jgBeat(F, a, FF2_BT.ffrCatch), go = 0.6 + w, hi = go + 0.56, off = hi + 0.1, at = hi + 0.34, B = ffrFrom(q, at + FF2_OUT), C = B.leave + 0.36, T1 = C + 0.34, T2 = T1 + r1, T3 = T2 + r2, gy = g.y - q.y + 2, cx = g.x + 128, top = 116;
  const A = { x: cx + 8, gy: gy * 0.5, z: top - 8, yk: 'ykN', P: [[0.4, u.x, 0], [go, u.x - 6, 0], [hi, cx, gy * 0.5, 'out', top], [at, cx + 8, gy * 0.5, null, top - 8]], K: [[0.22, 'upP', 0.18], [0.44, 'upR', 0.14], [go - 0.02, 'upR', 0], [go + 0.12, 'upF', 0.12, 'out'], [off - 0.02, 'upF', 0], [off + 0.12, 'lgA', 0.12, 'out'], [at, 'lgA', 0]] };
  B.P.push([C, cx + 4, gy * 0.6, 'out', 60, 12], [T1, g.x + FRR_IN.sh, gy + 8, 'in', 0], [T1 + 0.12, g.x + FRR_IN.sh + 10, gy + 4, 'out', 6], [T1 + 0.28, g.x + 74, gy, 'in', 0], [T2 - 0.05, g.x + FRR_IN.br + 14, gy], [T2, g.x + FRR_IN.br, gy, 'in'], [T2 + 0.12, g.x + FRR_IN.br + 8, gy, 'out'], [T3 - 0.06, g.x + FRR_IN.bo + 18, gy], [T3, g.x + FRR_IN.bo, gy, 'in'], [T3 + 0.16, g.x + FRR_IN.bo + 14, gy, 'out']);
  B.K = B.K.concat([[C - 0.1, 'hpB', 0], [C, 'brA', 0.08, 'in'], [C + 0.1, 'brA', 0], [T1 - 0.1, 'brB', 0.14], [T1 + 0.08, 'brB', 0], [T1 + 0.3, 'brC', 0.12], [T2 - Math.min(0.26, r1 * 0.4), 'brP', 0.14, 'out'], [T2 - 0.05, 'brP', 0], [T2, 'brS', 0.05, 'in'], [T2 + 0.12, 'brS', 0], [T3 - Math.min(0.3, r2 * 0.45), 'brQ', 0.16, 'out'], [T3 - 0.05, 'brQ2', 0.14, 'lin'], [T3, 'brO', 0.05, 'in'], [T3 + 0.14, 'brO', 0]]);
  ffrPair(F, a, { at, A, B, L: [ffrL(a, q, T1, g, FFR_MD, 0.84, { ffK: true }), ffrL(a, q, T2, g, FFR_MD, 0.8, { ffN: 1 }), ffrL(a, q, T3, g, FFR_HV, 1.05, { ffU: 0, el: 'wind' })], o: { T: [T1, T2, T3], go, hi, off, C }, tail: [[0.2, 'brO', 0], [0.46, 'brD', 0.2], [0.9, 'brD', 0], [1.04, 'brT', 0.1, 'in'], [1.24, 'stroll', 0.16], [1.7, 'stroll', 0], [1.92, 'idle', 0.22]], home: { at: 1.14, dur: 0.64, steps: 4 }, end: 1.94 });
}
// S.bat: when she hits each; S.fell: the two that go in his cones; S.lob: his
function ffrMixPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), W = jgWho(F, a, 4), [w, o] = jgBeat(F, a, FF2_BT.ffrMix), G = ffrGaps(F, W, [0.4, 0.52, 0.7], [0.5, 0.62, 0.76]), T0 = 1.3 + w, T1 = T0 + G[0], bat = [T0 - 0.26, T1 - 0.26], at = T1 + 0.2, B = ffrFrom(q, at + FF2_OUT), ld = B.leave + 0.42, fell = [ld + 0.26, ld + 0.42], R1 = ld + 0.7, T2 = R1 + 0.46, T3 = T2 + Math.max(G[2], [0.5, 0.72, 0.9][o]), R2 = Math.max(R1 + 0.26, T3 - 0.46), x = FFR_HOME;
  const A = { x: u.x - 12, P: [[0.3, u.x, 0], [0.5, u.x + 8, 0, 'step'], [bat[0] - 0.05, u.x + 9, 0], [bat[0], u.x - 6, 0, 'in'], [bat[1], u.x - 12, 0, 'in']], K: [[0.2, 'ctA', 0.16], [0.32, 'ctA2', 0.06, 'in'], [0.54, 'hlA', 0.18], [bat[0] - 0.05, 'hlA', 0], [bat[0], 'hlB', 0.06, 'in'], [bat[0] + 0.08, 'hlC', 0.08, 'out'], [bat[1] - Math.min(0.2, G[0] * 0.42), 'hlD', 0.12, 'out'], [bat[1] - 0.045, 'hlD', 0], [bat[1], 'hlE', 0.05, 'in'], [bat[1] + 0.08, 'hlF', 0.08, 'out']] };
  B.P.push([ld, x, 0, 'in', 0, 54], [R1 - 0.1, x + 6, 0], [R1, x - 10, 0, 'in'], [R2 - 0.08, x - 6, 0], [R2, x - 16, 0, 'in']); B.K = B.K.concat([[ld - 0.03, 'hpB', 0], [ld + 0.05, 'hpC', 0.07, 'in'], [ld + 0.2, 'cnA', 0.14], [fell[0], 'cnB', 0.05, 'in'], [fell[0] + 0.1, 'cnA', 0.08], [fell[1], 'cnB', 0.05, 'in'], [fell[1] + 0.12, 'icP', 0.14, 'out'], [R1 - 0.05, 'icP', 0], [R1, 'icT', 0.07, 'in'], [R1 + 0.1, 'icT', 0], [R2 - 0.07, 'icQ', R2 - R1 > 0.4 ? 0.18 : 0.1], [R2, 'icS', 0.07, 'in'], [T3, 'icS', 0]]);
  ffrPair(F, a, { at, A, B, L: [ffrL(a, u, T0, W[0], FFR_LT, 0.62, { ranged: true, ffL: 0, el: 'frost' }), ffrL(a, u, T1, W[1], FFR_LT, 0.62, { ranged: true, ffL: 1, el: 'frost' }), ffrL(a, q, T2, W[2], FFR_MD, 0.78, { ranged: true, ffI: 0, el: 'frost', slow: 2 }), ffrL(a, q, T3, W[3], FFR_MD, 0.88, { ranged: true, ffI: 1, el: 'frost', slow: 2 })], o: { T: [T0, T1, T2, T3], bat, fell, x, lob: [[R1, T2, W[2].id, 0], [R2, T3, W[3].id, 1]] }, tail: [[0.3, 'icS', 0], [0.56, 'icB', 0.2], [0.9, 'icB', 0], [1.3, 'idle', 0.26]], home: { at: 0.6, dur: 0.5, steps: 2 }, end: 1.34 });
}
function ffrClapPlan(F, a) {
  const u = a.actor, q = ffrOther(F, u), g = sfkOne(a), [w, r1, r2] = jgBeat(F, a, FF2_BT.ffrClap), T1 = 1.22 + w, T2 = T1 + r1, at = T2 + 0.2, B = ffrFrom(q, at + FF2_OUT), ld = B.leave + 0.44, T3 = ld + 0.24, T4 = T3 + r2, gy = sfkGy(a, g), by = g.y - q.y + 2, X = g.x + FLL_IN.ln, Y = g.x + FFR_DECK_R, P = [[0.14, u.x, 0]];
  ffrGo(P, 0.16, T1 - 0.24, u.x, 0, X + 26, gy, 34); P.push([T1 - 0.05, X + 24, gy], [T1, X, gy, 'in'], [T1 + 0.12, X + 9, gy, 'out'], [T2 - 0.05, X + 14, gy], [T2, X - 12, gy, 'in'], [T2 + 0.12, X + 6, gy, 'out']);
  const A = { x: X + 8, gy, P, K: [[0.16, 'gdS2', 0.14, 'in'], [0.3, 'run', 0.12], [T1 - 0.3, 'run', 0], [T1 - 0.14, 'gdP', 0.12, 'out'], [T1 - 0.05, 'gdP2', 0.05, 'lin'], [T1, 'gdL', 0.05, 'in'], [T1 + 0.09, 'gdL2', 0.08, 'out'], [T2 - Math.min(0.13, r1 * 0.34), 'gdK', 0.1, 'out'], [T2 - 0.045, 'gdK', 0], [T2, 'gdH', 0.045, 'in'], [T2 + 0.1, 'gdK', 0.09, 'out']] };
  B.P.push([ld, Y + 30, by, 'in', 0, 50], [T3 - 0.06, Y + 20, by], [T3, Y - 3, by, 'in'], [T3 + 0.12, Y + 5, by], [T4 - 0.06, Y + 12, by], [T4, Y - 6, by, 'in'], [T4 + 0.14, Y + 5, by]);
  B.K = B.K.concat([[ld - 0.04, 'dcP', 0.12], [T3 - 0.06, 'dcP2', 0.12, 'lin'], [T3, 'dcO', 0.06, 'in'], [T3 + 0.12, 'dcR', 0.1, 'out'], [T4 - Math.min(0.34, r2 * 0.5), 'dcT', 0.14, 'out'], [T4 - 0.06, 'dcT2', 0.16, 'lin'], [T4, 'dcS', 0.06, 'in'], [T4 + 0.12, 'dcS2', 0.1, 'out']]);
  ffrPair(F, a, { at, A, B, L: [ffrL(a, u, T1, g, FFR_LT, 0.5, { ffN: 0 }), ffrL(a, u, T2, g, FFR_LT, 0.54, { ffN: 1 }), ffrL(a, q, T3, g, FFR_MD, 0.78, { ffD: 0 }), ffrL(a, q, T4, g, FFR_HV, 1.05, { ffD: 1, el: 'storm' })], o: { T: [T1, T2, T3, T4] }, tail: [[0.4, 'dcS2', 0], [0.64, 'dcU', 0.2], [0.84, 'stroll', 0.18], [1.4, 'stroll', 0], [1.62, 'idle', 0.2]], home: { at: 0.72, dur: 0.72, steps: 4 }, end: 1.64 });
}

// ================================================================ CHANGEABLE: it can't make up its mind. In, out, in, out, quicker and quicker, and whoever was in is out
// S.flip: when it goes over each time. S.up: the one who's out in the end is Foul
const FF2_FLIP = [0.5, 1.12, 1.62, 2.02, 2.34];
function ffrChangePlan(F, a) {
  const u = a.actor, o = ffrOther(F, u), N = FF2_FLIP.length, end = FF2_FLIP[N - 1] + 0.44, side = (k, inn, out) => FF2_FLIP.map((t, i) => [t, i % 2 ? out : inn]); F.ffHalf = true; u.ffHalf = o.ffHalf = true;
  // the one who was out: up on to the beam, and then it's in and out with them. The other one is the opposite of that
  const run = (v, first) => { const e = FFR_END[v.kind], d = FFR_DOOR[v.kind], y = FFR_BY - v.y, P = [], K = []; let inn = !first; FF2_FLIP.forEach((t, i) => { const T = t + (first && i === 0 ? 0.1 : 0), to = inn ? e : d, k = Math.min(0.24, (FF2_FLIP[i + 1] || end) - t - 0.06); if (!(first && i === 0)) P.push([T, inn ? d : e, y]); P.push([T + (first && i === 0 ? 0.36 : k), to, y, first && i === 0 ? null : 'out', 0, first && i === 0 ? 44 : 0]); K.push([T + 0.06, inn ? 'hurt' : 'yk', 0.06, 'out']); if (inn) K.push([T + k + 0.06, 'idle', 0.08]); inn = !inn; }); return { P, K }; };
  const A = run(u, true), B = run(o, false), O = ffrOutPath(o, FF2_FLIP[N - 1]); A.P.unshift([0.3, u.x, 0], [FF2_FLIP[0] + 0.1, u.x, 0]); A.K.unshift([0.3, 'idle', 0]); B.P = B.P.filter(q => q[0] < FF2_FLIP[N - 1] - 0.001).concat(O.P); B.K = B.K.filter(q => q[0] < FF2_FLIP[N - 1] - 0.001).concat(O.K); void side; void end;
  ffrSides(F, a, { P: B.P, K: B.K, fl: [[0, 1]] }, { u, P: A.P, K: A.K, fl: [[0, 1]] }, { change: true, flip: FF2_FLIP, land: O.land, end: O.land + 1.1, first: u.kind }); a.sf.visAt = s => ffrInOut(s, false); a.ff2.sf.visAt = s => ffrInOut(s, true); a.actor = o; a.ffIn = s => { let k = o.kind; for (const t of FF2_FLIP) if (s > t + 0.16) k = k === o.kind ? u.kind : o.kind; return k; };
  ffrTurnOver(F, o, u); F.ffDial = o.kind === 'fair' ? 1 : -1; fightEmit(F, 'ffrChange', { unit: o });
}
// how much of one of them there is to see, s seconds in (out: whether they were out to begin with)
function ffrInOut(s, out) { let on = out, t0 = -9; FF2_FLIP.forEach((t, i) => { if (s >= t + (out && i === 0 ? 0.42 : 0.1)) { on = !on; t0 = t + (out && i === 0 ? 0.42 : 0.1); } }); const k = clamp((s - t0) / 0.07, 0, 1); return on ? k : 1 - k; }

// ================================================================ SUN AND RAIN
// S.BR the beam breaks, S.look [from, to] they look at each other, S.hat, S.brolly, S.hand, S.take; S.lift the rainbow has them; S.T the eleven; S.k who does each and with what; S.side which side of them they're on; S.mast [from, to] twice round it; S.dip; S.way the way they go, [second, x, y on the deck, how high]
const FF2_STEP = [['foul', 'boot', 41], ['foul', 'point', 82], ['fair', 'boot', 43], ['fair', 'hat', 50], ['foul', 'point', 82], ['foul', 'boot', 41], ['fair', 'hat', 50], ['fair', 'boot', 43], ['foul', 'boot', 41], ['foul', 'point', 82]], FF2_STR = { boot: 0.44, point: 0.5, hat: 0.46 };
const FF2_BAR = 0.36, FF2_WZ = [0, 3, 5, 6], FF2_WZ2 = [0, 2, 3.45, 5.1, 6, 7.6], FF2_MASTX = 398, FF2_AR = { x: 246, rx: 204, ry: 154 };          // (FF2_AR: the last one, over the party: its middle, and how far out and up its top edge is)
function ffrDancePlan(F, a) {
  const u = a.actor, o = ffrOther(F, u), M = u.kind === 'fair' ? u : o, W = u.kind === 'foul' ? u : o, x0 = u.x, y0 = u.y; M.x = 438; M.y = FIGHT_Y + 12; W.x = 520; W.y = FIGHT_Y - 12; M.minHp = W.minHp = 0;
  const BR = 0.55, land = 1.3, look = [1.35, 2.6], hat = 2.62, brolly = 2.84, hand = 3.1, take = 3.4, lift = 3.6, D = 5.3, T = FF2_WZ.map(b => D + b * FF2_BAR), m0 = T[3] + 0.3, m1 = m0 + 1.62, D2 = m1 + 0.42; T.push(...FF2_WZ2.map(b => D2 + b * FF2_BAR)); const dip = T[9] + 0.62, up2 = dip + 0.34, top = up2 + 1.0, st = top + 0.86, fall = st + 0.24; T.push(fall);
  const who = jgWho(F, a, 10); who[3] = who[2]; who[8] = who[7]; const rx = u === M ? 1 : -1, H = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q));
  // where the middle of the two of them is, and what each does on the way. K, P and fl for both, stage lines; turned into their own at the end
  const R = { fair: { K: [], P: [], fl: [[0, 1]] }, foul: { K: [], P: [], fl: [[0, 1]] } }, way = [], face = (t, f, m) => { R.fair.fl.push([t, f]); R.foul.fl.push([t, m]); }, both = (t, x, y, z, sep, e, tilt = 0) => { R.fair.P.push([t, x + sep, y + 1 + tilt, e, z]); R.foul.P.push([t, x - sep, y - 1 - tilt, e, z]); way.push([t, x, y, z]); }, pose = (t, n1, n2, i, e) => { R.fair.K.push([t, n1, i, e]); R.foul.K.push([t, n2, i, e]); };
  // ---- the beam goes. Whoever's out jumps clear of what's coming down; whoever's in is out
  const mx = 432, wx = 506, meet = v => (v === M ? mx : wx), inn = o, out = u; { const k = out.kind; R[k].K.push([0.3, 'idle', 0], [BR - 0.02, 'idle', 0], [BR + 0.1, 'hpA', 0.1, 'in'], [BR + 0.3, 'hpC', 0.12], [BR + 0.52, 'mtA', 0.2]); R[k].P.push([BR, x0, y0, null, 0], [BR + 0.36, lerp(x0, meet(out), 0.7), FIGHT_Y, 'out', 0, 14], [land + 0.2, meet(out), FIGHT_Y, 'step', 0]); }
  { const k = inn.kind, d = FFR_DOOR[k]; R[k].K.push([BR + 0.1, 'hurt', 0], [BR + 0.3, 'hpA', 0.1], [BR + 0.42, k === 'fair' ? 'hpB' : 'fly', 0.1, 'out'], [land - 0.03, k === 'fair' ? 'hpB' : 'fly', 0], [land + 0.05, 'hpC', 0.07, 'in'], [land + 0.16, 'hpC', 0], [look[0] + 0.1, 'mtA', 0.2]); R[k].P.push([BR + 0.1, d, FFR_BY, null, 0], [BR + 0.34, d, FFR_BY, 'lin', 0], [land, meet(inn), FIGHT_Y, 'in', 0, 40]); }
  R.fair.fl.push([BR + 0.56, 0]); R.foul.fl.push([BR + 0.5, 1]);
  // ---- they look. A hat, an umbrella, a hand
  R.fair.K.push([hat, 'mtA', 0], [hat + 0.24, 'mtB', 0.2], [hand, 'mtB', 0], [hand + 0.2, 'mtC', 0.18]); R.foul.K.push([brolly, 'mtA', 0], [brolly + 0.2, 'mtB', 0.16], [take - 0.1, 'mtB', 0], [take + 0.1, 'mtC', 0.18]); R.fair.P.push([hand, mx, FIGHT_Y, null, 0], [take + 0.1, 448, FIGHT_Y, 'step', 0]); R.foul.P.push([take - 0.16, wx, FIGHT_Y, null, 0], [take + 0.16, 488, FIGHT_Y, 'step', 0]); way.push([lift, 468, FIGHT_Y, 0]);
  // ---- up it goes with them on it, over the sea, and down the long side of it
  pose(lift + 0.12, 'dnT', 'dnA', 0.12); both(lift + 0.1, 468, FIGHT_Y, 0, -20); both(lift + 0.5, 520, 262, 52, -20, 'in'); pose(lift + 0.5, 'dnA', 'dnB', 0.24); both(lift + 0.86, 554, 236, 96, -20, 'lin'); both(lift + 1.16, 520, 232, 120, 20, 'lin'); face(lift + 0.92, 1, 0); pose(lift + 0.92, 'dnB', 'dnC', 0.2); face(lift + 1.08, 0, 1); pose(lift + 1.2, 'dnT', 'dnA', 0.16); both(lift + 1.44, 440, 240, 106, 20, 'lin');
  // ---- in among the party. side 1: they're to the right of whoever it is
  let was = null; T.slice(0, 10).forEach((t, i) => {
    const [k, w, r] = FF2_STEP[i], g = who[i], s = i === 0 ? 1 : i === 3 || i === 8 ? was : i === 4 ? 1 : F.rng() < 0.62 ? -was : was, x = g.x + s * r, y = g.y + (w === 'boot' ? 9 : 4), f = s > 0 ? 1 : 0, o2 = k === 'fair' ? 'foul' : 'fair', gap = t - (i === 4 ? m1 : i ? T[i - 1] : lift + 1.44), pre = Math.min(0.2, gap * 0.4), P1 = R[k].P, P2 = R[o2].P; was = s; const p = R[k].K, p2 = R[o2].K, hit = { boot: 'dnK', point: 'dnS', hat: 'dnH' }[w], wind = { boot: 'dnW', point: 'dnQ', hat: 'dnG' }[w];
    // round they go on the way there
    if (gap > 0.5) { const n = way[way.length - 1], c = t - pre - 0.12, x1 = lerp(n[1], x, 0.55), y1 = lerp(n[2], y, 0.5) - 6, z1 = 20 + 26 * Math.min(1, gap); both(c, x1 + (s > 0 ? 8 : -8), y1, z1, i & 1 ? 16 : -16, 'lin'); face(c - 0.12, i & 1 ? 1 : 0, i & 1 ? 0 : 1); face(c + 0.04, i & 1 ? 0 : 1, i & 1 ? 1 : 0); pose(c, i % 3 === 1 ? 'dnT' : 'dnB', i & 1 ? 'dnC' : 'dnB', 0.16); }
    p.push([t - 0.05, wind, Math.min(0.12, pre), 'out'], [t, hit, 0.05, 'in'], [t + 0.14, hit, 0], [t + 0.3, 'dnA', 0.14]); p2.push([t, i % 3 ? 'dnA' : 'dnC', 0.14], [t + 0.2, 'dnA', 0.1]); R.fair.fl.push([t - pre, f]); R.foul.fl.push([t - pre, f]);
    P1.push([t - 0.05, x + s * 12, y, null, 3], [t, x, y, 'in', 0], [t + 0.12, x + s * 7, y, 'out', 2]); P2.push([t - 0.05, x + s * 50, y - 5, null, 5], [t, x + s * 40, y - 5, null, 2], [t + 0.12, x + s * 44, y - 5, null, 4]); way.push([t, x + s * 20, y - 2, 0]);
    // twice round the mast
    if (i === 3) { const N = 16; for (let j = 0; j <= N; j++) { const v = j / N, th = Math.PI + v * TAU * 2 * 1, X = FF2_MASTX + 60 * Math.cos(th), Y = 246 + 10 * Math.sin(th + Math.PI), z = 20 + 82 * Math.sin(Math.PI * v), tt = lerp(m0, m1, v), sp = -Math.sin(th) * 17; both(tt, X, Y, z, sp, j ? 'lin' : null, Math.cos(th) * 3); if (j % 4 === 2) face(tt, Math.floor(j / 4) & 1 ? 0 : 1, Math.floor(j / 4) & 1 ? 1 : 0); if (j % 3 === 0) pose(tt, ['dnB', 'dnT', 'dnA', 'dnC'][(j / 3) & 3], ['dnB', 'dnC', 'dnA', 'dnB'][(j / 3) & 3], 0.09); } }
  });
  // ---- he dips her. Then there's one more of them, a whole one, over everybody's heads, and they're on the front of it as it goes; round and round along the top; up off it, and down on it with both feet, and it can't take that. They come out of it hand in hand, over the lot of you, and he dips her again
  { const c = 404, B = FF2_AR, on = (th, h = 0) => [B.x + B.rx * Math.cos(th), h + B.ry * Math.sin(th)]; both(dip - 0.3, c + 3, FIGHT_Y, 23, 19); both(dip, c - 5, FIGHT_Y, 0, 21, 'in', 1); both(dip + 0.26, c - 5, FIGHT_Y, 0, 21, null, 1); face(dip - 0.34, 1, 0); pose(dip - 0.3, 'dnB', 'dnB', 0.12); pose(dip - 0.06, 'dnA', 'dnA', 0.12); pose(dip + 0.1, 'dip', 'dip', 0.14, 'out'); pose(dip + 0.22, 'dip', 'dip', 0); pose(up2, 'dnA', 'dnA', 0.1);
    both(up2, on(0.1)[0], FIGHT_Y, on(0.1)[1], 17, 'out'); const N = 12; for (let j = 1; j <= N; j++) { const v = j / N, th = 0.1 + (Math.PI / 2 - 0.1) * v, [x, z] = on(th, 5 * Math.abs(Math.sin(v * Math.PI * 3))); both(lerp(up2, top, Math.pow(v, 0.84)), x, FIGHT_Y, z, (j >> 2) & 1 ? -17 : 17, 'lin'); if (j % 3 === 0) pose(lerp(up2, top, Math.pow(v, 0.84)), ['dnB', 'dnT', 'dnC', 'dnA'][(j / 3) & 3], ['dnC', 'dnA', 'dnB', 'dnC'][(j / 3) & 3], 0.12); if (j % 4 === 2) face(lerp(up2, top, Math.pow(v, 0.84)), (j >> 2) & 1 ? 1 : 0, (j >> 2) & 1 ? 0 : 1); }
    // along the top, twice round each other, and up
    for (let j = 1; j <= 8; j++) { const v = j / 8, th = Math.PI / 2 + 0.24 * Math.sin(v * Math.PI), [x, z] = on(th); both(lerp(top, st - 0.36, v), x, FIGHT_Y, z + 3, 19 * Math.cos(v * TAU * 1.5) + 2, 'lin', 0); if (j % 2) face(lerp(top, st - 0.36, v), (j >> 1) & 1 ? 0 : 1, (j >> 1) & 1 ? 1 : 0); if (j % 3 === 0) pose(lerp(top, st - 0.36, v), 'dnT', 'dnC', 0.1); }
    face(st - 0.4, 0, 0); pose(st - 0.36, 'dnA', 'dnA', 0.1); pose(st - 0.14, 'dnW', 'dnW', 0.2, 'out'); pose(st - 0.04, 'dnW', 'dnW', 0); pose(st, 'dnK', 'dnK', 0.05, 'in'); pose(fall, 'dnK', 'dnK', 0); both(st - 0.13, B.x, FIGHT_Y, B.ry + 26, 21, 'out'); both(st, B.x, FIGHT_Y, B.ry, 20, 'in'); both(fall, B.x + 4, FIGHT_Y, 52, 20, 'in');
    both(fall + 0.07, B.x + 8, FIGHT_Y, 56, 20, 'out'); both(fall + 0.34, B.x + 84, FIGHT_Y, 112, 20, 'out'); both(fall + 0.62, c - 5, FIGHT_Y, 0, 21, 'in', 1); face(fall + 0.36, 1, 0); }
  const mine = v => { const r = R[v.kind], y = r.P.sort((p, q) => p[0] - q[0]).map(q => [q[0], q[1], q[2] - v.y, q[3], q[4] || 0, q[5] || 0]); return { P: y, K: r.K.sort((p, q) => p[0] - q[0]), fl: r.fl.sort((p, q) => p[0] - q[0]), home: { at: 1.86, dur: 0.62, steps: 3 }, vis: v === inn ? [BR + 0.08, BR + 0.14, 1] : null }; }, A = mine(u), B = mine(o), S = { dance: true, BR, land, look, hat, brolly, hand, take, lift, T, k: FF2_STEP.map(q => [q[0], q[1]]), W: who.map(h => h.id), mast: [m0, m1], dip, up2, top, st, fall, past: true, way: way.sort((p, q) => p[0] - q[0]) }; void rx;
  const tail = [[0.07, 'dnK', 0], [0.22, 'dnB', 0.12], [0.44, 'dnT', 0.14], [0.6, 'dnA', 0.1], [0.72, 'dip', 0.12, 'out'], [1.5, 'dip', 0], [1.74, 'dnA', 0.2], [1.96, 'stroll', 0.14], [2.46, 'stroll', 0], [2.72, 'idle', 0.22]], tailW = [[0.07, 'dnK', 0], [0.22, 'dnB', 0.12], [0.44, 'dnC', 0.14], [0.6, 'dnA', 0.1], [0.72, 'dip', 0.12, 'out'], [1.5, 'dip', 0], [1.74, 'dnA', 0.2], [1.96, 'walk', 0.14], [2.46, 'walk', 0], [2.72, 'idle', 0.22]];
  sfkSet(F, a, A.K, T.slice(0, 10).map((t, i) => sfkB(a, t, who[i], Object.assign({ ffW: FF2_STEP[i][0], ffStep: i, ranged: true }, FFR_MD, { str: FF2_STR[FF2_STEP[i][1]] * (H.length < 2 ? 0.6 : H.length < 3 ? 0.82 : 1) }))).concat(H.map(h => sfkB(a, fall, h, Object.assign({ ffFall: true, crash: true, ranged: true, el: 'light' }, FFR_HV, { wt: 14, str: 1.3 })))), Object.assign({}, S, { P: A.P, fl: A.fl, home: A.home, vis: A.vis }));
  a.ff2 = { u: o, sf: Object.assign({}, S, { P: B.P, fl: B.fl, home: B.home, vis: B.vis, K: B.K }), lead: B.K, tail: o === M ? tail : tailW }; a.move = Object.assign({}, a.move, { tail: u === M ? tail : tailW, end: 2.76 }); a.ffIn = s => (s < BR + 0.1 ? o.kind : ''); a.ffTurned = true;
  F.ffDanced = true; o.off = o.ffIn = o.passive = false; o.next = 1e5; fightEmit(F, 'ffrDance', { unit: u });
}
// both of them out, for good: they stand where the dance left them
function ffrFree(F) {
  const M = F.units.find(u => u.kind === 'fair'), W = F.units.find(u => u.kind === 'foul'); F.ffFree = F.ffHalf = F.ffDanced = true; F.ffDial = 0; let n = 0;
  for (const u of [M, W]) { if (!u) continue; u.ffHalf = true; u.off = u.ffIn = u.passive = false; u.minHp = 0; u.spd = Math.round(KITS[u.kind].stats.spd * 0.62); u.next = F.now + 100 / u.spd * (0.7 + 0.5 * n++); } if (M) { M.x = 438; M.y = FIGHT_Y + 12; } if (W) { W.x = 520; W.y = FIGHT_Y - 12; }
}

// ================================================================ what they'd like to do
const FF2_OWN = { fair: [['ffrKick', 1], ['ffrTrick', 1], ['ffrSteam', 0.9]], foul: [['ffrCatch', 1], ['ffrMix', 1], ['ffrClap', 1]] };
function ffr2Ai(F, u) {
  const o = ffrOther(F, u); if (F.ffFree || !o || o.down || !o.ffIn) return sfkPick(F, u, FFR_OWN[u.kind]); const m = u.mem, alone = m.ffAl || 0;
  const rest = ffrFrac(o) <= FFR_LAST; if (alone < (rest ? 2 : 1) && m.ff2n && F.rng() < (rest ? 0.66 : 0.46)) { m.ffAl = alone + 1; return sfkPick(F, u, FFR_OWN[u.kind]); } m.ffAl = 0; m.ff2n = 1; return sfkPick(F, u, FF2_OWN[u.kind]);
}
// something they have to do before anything else (fairfoul-moves.js asks before every turn)
function ffrScene(F, o, q) {
  if (!q || q.down || F.ffFree) return null; const a = ffrFrac(o), b = ffrFrac(q); if (!F.ffHalf && ((a + b) / 2 <= FF2_HALF || Math.min(a, b) <= FF2_ONE)) return 'ffrChange'; if (F.ffHalf && !F.ffDanced && Math.max(a, b) <= FFR_LAST) return 'ffrDance'; return null;
}
// the dial, when it goes over by itself. Whoever's nearly done is let off until they've had a rest: it's the other one's turn again
function ffrAfter(F, a) { if (!F.ffHalf || F.ffFree) return; const o = ffrOut(F), q = ffrIn(F); if (!q || !o) return; const done = u => ffrFrac(u) <= FFR_LAST, go = done(o) !== done(q) ? done(o) : !a.ffHanded; if (!go) return; const was = F.ffDial; F.ffDial = o.kind === 'fair' ? -1 : 1; if (F.ffDial !== was) fightEmit(F, 'ffrDial', { unit: o, was, to: F.ffDial, by: 'self' }); }

const ff2Mv = (who, name, prep, n, o) => ffrMv(who, name, prep, n, Object.assign({ camTall: 190, end: 1.5 }, o));
Object.assign(MOVES, {
  ffrKick: ff2Mv('fair', 'Keep It Up', ffrKickPlan, 3, FFR_ROW), ffrTrick: ff2Mv('fair', 'Hat Trick', ffrTrickPlan, 3, FFR_ROW), ffrSteam: ff2Mv('fair', 'Steam', ffrSteamPlan, 2, { spread: 'row', carryAll: true }),
  ffrCatch: ff2Mv('foul', 'Lost Umbrella', ffrCatchPlan, 3, { camTall: 220 }), ffrMix: ff2Mv('foul', 'Wintry Mix', ffrMixPlan, 4, FFR_ROW), ffrClap: ff2Mv('foul', 'Clap of Thunder', ffrClapPlan, 4, { delay: 0.95 }),
  ffrChange: { name: 'Changeable', who: 'fair', ranged: true, bare: true, hint: 'The dial can\'t make up its mind', delay: 0.6, noCounter: true, prep: ffrChangePlan, lead: [], blows: [], tail: [], end: 4.6 },
  ffrDance: ff2Mv('fair', 'Sun and Rain', ffrDancePlan, 11, Object.assign({}, FFR_ROW, { ult: true, delay: 1.2, camTall: 260, carryAll: true, noCounter: true })),
});
KITS.fair.moves.push('ffrKick', 'ffrTrick', 'ffrSteam', 'ffrChange', 'ffrDance'); KITS.foul.moves.push('ffrCatch', 'ffrMix', 'ffrClap');
{
  // the end of the dance; and when one of them goes down, the other goes and sits with them
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, d = F.ffOn && a && a.id === 'ffrDance'; if (d) ffrFree(F); return fe0.apply(this, arguments); };
  const fh0 = fightHurt; fightHurt = function (F, u) { const r = fh0.apply(this, arguments); if (F.ffOn && F.ffFree && ffrIs(u) && u.down && !F.ffFell) { F.ffFell = u.kind; const o = ffrOther(F, u); if (o && !o.down) { o.minHp = 0; fh0.call(this, F, o, o.hp + 1); } } return r; };
}
