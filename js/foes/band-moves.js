'use strict';
// THE HOUSE BAND (elite, three of them: area 4 act 2, plan 75 section 4): their moves, kits, their rule, their minds and test fights (data and engine only).
// Drawn in js/foes/band.js, effects in band-fx.js. Every name of theirs starts with bnd. How a move is laid out: js/foes/porter-moves.js (twn).
//
// Three thin old men in black suits gone green at the elbows. The fiddle can't keep still. The cello hasn't got off his chair in years; the chair does the
// walking. The drum has everything strapped on.
//
// THEIR RULE: IN TIME.
//  - every hit lands on the beat of their song (BND_B: 132 beats a minute, in threes; F.bnd.g0 is where the beat falls, and band-fx.js keeps it on the music's);
//  - while all three are playing, everyone on their side is faster (BND_FAST);
//  - one of them stops playing when he's down, when he's Dazed, or when you block a whole move of his CLEAN (u.bndOff, until his next turn). Then nobody's
//    faster, and his instrument drops out of the real music: bndPlaying(F) says who is still playing.
//
//   bndBow     Bow Work           the fiddle hops in and saws at you (4, the last with a spin)
//   bndPluck   Pizzicato          a string pulled back like a bowstring, and let go: one at each of you (3)
//   bndSolo    Solo               on his knees, past you, and back past you, and up (3)
//   bndLow     Low Note           one long pull of the bow, and the floor comes up under you (3, anyone)
//   bndWalk    Walking Bass       the chair walks up and kicks you. He doesn't notice (3 kicks, and all four legs)
//   bndSpike   Spike              he gets UP (1, heavy)
//   bndRoll    Drum Roll          on you. It gets faster (6)
//   bndRim     Rimshot            ba-dum (his own drum), tss (you) (1)
//   bndBass    Bass Drum          he rides it over you, and back, and then kicks it (3)
//   bndLast    LAST DANCE         when only one of them is left: all three instruments, the whole song, and a waltz (8)
const BND_B = 60 / 132, BND_FAST = 1.25, BND_IN = { bandfiddle: 'fiddle', bandcello: 'cello', banddrum: 'drum' }, BND_KINDS = Object.keys(BND_IN);
const bndIs = u => !!u && u.kind in BND_IN, bndOn = u => bndIs(u) && !u.down && !u.broken && !u.bndOff;
// which instruments can be heard now: null when it isn't their fight. In LAST DANCE it goes quiet, and then all of it comes back, for good
function bndPlaying(F) { if (!F || !F.bnd) return null; const L = F.units.filter(u => bndIs(u) && !u.down); if (!L.length) return []; if (F.bnd.back != null) return F.t >= F.bnd.back ? BND_KINDS.map(k => BND_IN[k]) : F.t >= F.bnd.hush ? [] : L.map(u => BND_IN[u.kind]); return L.filter(bndOn).map(u => BND_IN[u.kind]); }
const bndPos = (F, t) => (t - ((F && F.bnd && F.bnd.g0) || 0)) / BND_B;          // (beats since the song began; the one of each bar is where it divides by three)
// beats, as seconds from the start of the move, with the first of them moved onto the song's next beat
const bndT = (F, a, L) => { const g = (F.bnd && F.bnd.g0) || 0, t = a.t0 + L[0] * BND_B, q = g + Math.ceil((t - g) / BND_B - 1e-6) * BND_B; return L.map(b => q - a.t0 + (b - L[0]) * BND_B); };
const BND_BT = {
  bndBow: [[3, 3.5, 4, 5], [3, 4, 4.5, 5], [3, 3.5, 4.5, 6]], bndPluck: [[3, 4, 5], [3, 4, 6], [3, 5, 6]], bndSolo: [[3.5, 5, 7], [3.5, 5.5, 7], [3.5, 5, 8]],
  bndLow: [[3, 4, 5], [3, 4, 6], [3, 5, 6]], bndWalk: [[4, 5, 6, 8], [4, 5, 5.5, 7], [4, 5.5, 6.5, 8]], bndSpike: [[4], [5], [6]],
  bndRoll: [[3, 4, 4.75, 5.25, 5.75, 7], [3, 4, 4.5, 5, 5.5, 6.5], [3, 4.5, 5.25, 5.75, 6.25, 7]], bndRim: [[5, 1], [5, 1.5], [6, 2]], bndBass: [[5, 7, 9], [5, 6.5, 8.5], [5, 7, 8.5]],
  bndLast: [[0, 1, 3, 4, 6, 7, 9, 12], [0, 2, 3, 5, 6, 8, 9, 12], [0, 1, 3, 5, 6, 7, 9, 12]],
};
const BND_LT = { wt: 4, str: 0.28 }, BND_MD = { wt: 8, str: 0.62 }, BND_HV = { wt: 13, str: 1.0, big: true };

// ---------------------------------------------------------------- the fiddle
function bndBowPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = bndT(F, a, jgBeat(F, a, BND_BT.bndBow)), y = twnGy(a, g, 3), X = g.x + 25, z = T[3], P = [[0.2, u.x, 0], [T[0] - 0.56, (u.x + X) / 2 + 24, y * 0.5, 'lin', 0, 22], [T[0] - 0.2, X + 12, y, 'lin', 0, 18], [T[0] - 0.1, X + 12, y]], K = [[0.18, 'fHopA', 0.14], [0.34, 'fHop', 0.1, 'out'], [T[0] - 0.56, 'fHopA', 0.1], [T[0] - 0.42, 'fHop', 0.08, 'out'], [T[0] - 0.2, 'fHopA', 0.08]]; a.bnP = { T, g };
  T.slice(0, 3).forEach((t, i) => { const e = i % 2 ? 2 : 1; P.push([t, X - i * 1.5, y, 'in'], [t + 0.1, X + 4, y, 'out']); K.push([t - 0.07, 'boA' + e, i ? Math.min(0.16, T[i] - T[i - 1] - 0.13) : 0.12], [t, 'bo' + e, 0.06, 'in'], [t + 0.09, 'bo' + e + 'F', 0.08, 'out']); });
  P.push([z - 0.3, X + 16, y, 'out'], [z - 0.02, X + 1, y, 'in', 5, 26], [z, X, y, 'in', 5], [z + 0.14, X + 3, y, 'in', 0]); K.push([z - 0.3, 'fHopA', 0.1], [z - 0.24, 'fSpin', 0.06, 'out'], [z - 0.09, 'boAZ', 0.08], [z, 'boZ', 0.065, 'in'], [z + 0.14, 'boZF', 0.12, 'out']);
  twnSet(F, a, { P, home: { at: 0.72, dur: 0.6, face: 1, hop: 30 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ bn: i === 3 ? 'saw3' : i % 2 ? 'saw2' : 'saw1' }, i === 3 ? BND_HV : BND_LT))));
}
function bndPluckPlan(F, a) {
  const u = a.actor, T = bndT(F, a, jgBeat(F, a, BND_BT.bndPluck)), W = jgWho(F, a, 3), K = [[0.2, 'pkTurn', 0.2]], P = [[0.1, u.x, 0], [0.34, u.x - 14, 2, 'out', 0, 12]]; a.bnP = { T, W, go: 0.1 };
  T.forEach((t, i) => { const r = t - 0.1, e = i === 2 ? 3 : i + 1; K.push([r - 0.34, 'pkSet', i ? 0.14 : 0.3], [r - 0.05, 'pkA' + e, 0.26, 'out'], [r, 'pk' + e, 0.05, 'in'], [r + 0.14, 'pk' + e + 'F', 0.12, 'out']); P.push([r - 0.06, u.x - 12 + i * 3, 2], [r, u.x - 18 + i * 3, 2, 'in']); });
  twnSet(F, a, { P, home: { at: 0.44, dur: 0.34, hop: 10 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ bn: 'pluck', far: true }, i === 2 ? BND_HV : BND_MD, { str: [0.5, 0.5, 0.72][i] }))));
}
function bndSoloPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = bndT(F, a, jgBeat(F, a, BND_BT.bndSolo)), y = twnGy(a, g, 5), [A, B, C] = T, gx = g.x; a.bnP = { T, g };
  twnSet(F, a, { P: [[0.5, u.x, 0], [A - 0.42, gx + 104, y, 'walk'], [A, gx + 15, y, 'lin'], [A + 0.34, gx - 46, y, 'out'], [B - 0.36, gx - 50, y], [B, gx - 14, y, 'in'], [B + 0.42, gx + 52, y, 'out'], [C - 0.3, gx + 42, y], [C, gx + 24, y, 'in', 20], [C + 0.12, gx + 25, y, 'out', 27], [C + 0.34, gx + 27, y, 'in', 0]], fl: [[0, 1], [A + 0.4, 0], [B + 0.46, 1]], home: { at: 1.12, dur: 0.82, face: 0 } },
    [[0.2, 'soLook', 0.2], [0.5, 'soNote', 0.24], [0.62, 'soRun', 0.1], [A - 0.42, 'soRun', 0], [A - 0.3, 'soDrop', 0.11, 'in'], [A - 0.08, 'soSlA', 0.18], [A, 'soSl', 0.06, 'in'], [A + 0.34, 'soSlF', 0.2, 'out'], [B - 0.34, 'soTrem', 0.12], [B - 0.08, 'soSlA', 0.16], [B, 'soSl', 0.06, 'in'], [B + 0.4, 'soSlF', 0.22, 'out'], [C - 0.32, 'soTrem', 0.14], [C - 0.1, 'soUpA', 0.18], [C, 'soUp', 0.07, 'in'], [C + 0.14, 'soUpF', 0.12, 'out'], [C + 0.36, 'soOwA', 0.12, 'in']],
    [twnB(a, A, g, Object.assign({ bn: 'slide' }, BND_MD)), twnB(a, B, g, Object.assign({ bn: 'slide' }, BND_MD)), twnB(a, C, g, Object.assign({ bn: 'high' }, BND_HV, { str: 0.94 }))]);
}
// ---------------------------------------------------------------- the cello
const BND_WAVE = 0.34;          // (how long a low note takes to come up under you, wherever you are)
function bndLowPlan(F, a) {
  const u = a.actor, T = bndT(F, a, jgBeat(F, a, BND_BT.bndLow)), H = twnAll(F, a), W = jgWho(F, a, 3), K = [[0.3, 'loSet', 0.3]]; a.bnP = { T, W };
  T.forEach((t, i) => { const r = t - BND_WAVE, up = i % 2; K.push([r - 0.06, up ? 'loB' : 'loA', i ? Math.min(0.42, T[i] - T[i - 1] - 0.3) : 0.34], [r + 0.05, up ? 'loA2' : 'loB2', 0.11, 'in'], [r + 0.24, up ? 'loA' : 'loB', 0.18, 'out']); });
  twnSet(F, a, { P: [[0, u.x, 0]], home: { at: 0.3, dur: 0.2 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ bn: 'low', far: true }, i === 2 ? BND_HV : BND_MD, { str: [0.54, 0.54, 0.8][i], el: 'earth' }))));
}
function bndWalkPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = bndT(F, a, jgBeat(F, a, BND_BT.bndWalk)), y = twnGy(a, g, 3), X = g.x + 34, z = T[3], P = [[0.3, u.x, 0], [T[0] - 0.24, X + 4, y, 'walk'], [T[0] - 0.1, X + 7, y]], K = [[0.24, 'wkSet', 0.2], [0.34, 'wkGo', 0.1], [T[0] - 0.24, 'wkGo', 0]]; a.bnP = { T, g };
  T.slice(0, 3).forEach((t, i) => { P.push([t, X - 1, y, 'in'], [t + 0.12, X + 5, y, 'out']); K.push([t - 0.08, 'wkA' + (i % 2 ? 2 : 1), i ? Math.min(0.2, T[i] - T[i - 1] - 0.14) : 0.14], [t, 'wk' + (i % 2 ? 2 : 1), 0.06, 'in'], [t + 0.1, 'wk' + (i % 2 ? 2 : 1) + 'F', 0.09, 'out']); });
  P.push([z - 0.44, X + 16, y, 'out'], [z - 0.14, g.x + 15, y, 'out', 36], [z, g.x + 13, y, 'in', 9], [z + 0.12, g.x + 21, y, 'out', 0]); K.push([z - 0.44, 'wkCr', 0.16], [z - 0.34, 'wkJ', 0.08, 'out'], [z - 0.12, 'wkJA', 0.12], [z, 'wkJD', 0.07, 'in'], [z + 0.14, 'wkJF', 0.12, 'out']);
  twnSet(F, a, { P, home: { at: 0.66, dur: 0.86, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ bn: i === 3 ? 'legs' : 'leg' }, i === 3 ? BND_HV : BND_LT, i < 3 ? { str: 0.32 } : {}))));
}
function bndSpikePlan(F, a) {
  const u = a.actor, g = twnOnly(a), [T] = bndT(F, a, jgBeat(F, a, BND_BT.bndSpike)), y = twnGy(a, g, 3), X = g.x + 44; a.bnP = { T, g, up: 0.42, sit: 1.62 };
  twnSet(F, a, { P: [[0.72, u.x, 0], [T - 0.5, X + 34, y, 'walk'], [T - 0.14, X + 40, y, 'out'], [T, X, y, 'in'], [T + 0.16, X - 5, y, 'out'], [T + 0.5, X + 4, y]], home: { at: 0.8, dur: 0.72, face: 0 } },
    [[0.22, 'spLean', 0.22], [0.46, 'spRise', 0.16, 'in'], [0.72, 'spUp', 0.18], [0.84, 'spW', 0.12], [T - 0.5, 'spW', 0], [T - 0.3, 'spA', 0.18], [T - 0.1, 'spAA', 0.18], [T, 'spH', 0.075, 'in'], [T + 0.15, 'spHF', 0.13, 'out'], [T + 0.5, 'spOut', 0.18]],
    [twnB(a, T, g, Object.assign({ bn: 'spike' }, BND_HV, { wt: 15, str: 1.34 }))]);
}
// ---------------------------------------------------------------- the drum
function bndRollPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = bndT(F, a, jgBeat(F, a, BND_BT.bndRoll)), y = twnGy(a, g, 3), X = g.x + 27, z = T[5], P = [[0.18, u.x, 0], [T[0] - 0.2, X + 6, y, 'walk'], [T[0] - 0.08, X + 8, y]], K = [[0.16, 'drMar', 0.14], [T[0] - 0.2, 'drMar', 0]]; a.bnP = { T, g };
  T.slice(0, 5).forEach((t, i) => { const e = i % 2 ? 'L' : 'R', w = i ? T[i] - T[i - 1] : 0.4; P.push([t, X - i * 0.8, y, 'in'], [t + 0.07, X + 2 - i * 0.8, y, 'out']); K.push([t - 0.055, 'rl' + e + 'A', Math.min(0.15, Math.max(0.05, w - 0.12))], [t, 'rl' + e, 0.05, 'in']); if (!T[i + 1] || T[i + 1] - t > 0.3) K.push([t + 0.1, 'rl' + e + 'F', 0.09, 'out']); });
  P.push([z - 0.16, X + 10, y, 'out'], [z, X - 4, y, 'in', 6], [z + 0.12, X, y, 'in', 0]); K.push([z - 0.09, 'rlBA', Math.min(0.24, z - T[4] - 0.14)], [z, 'rlB', 0.065, 'in'], [z + 0.14, 'rlBF', 0.12, 'out']);
  twnSet(F, a, { P, home: { at: 0.62, dur: 0.72, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ bn: i === 5 ? 'rolled' : 'tick' }, i === 5 ? BND_HV : BND_LT, i < 5 ? { str: 0.17 } : { str: 0.86 }))));
}
function bndRimPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [n, gap] = jgBeat(F, a, BND_BT.bndRim), [T] = bndT(F, a, [n]), y = twnGy(a, g, 3), X = g.x + 24, d = T - gap * BND_B, b = d - BND_B * 0.5; a.bnP = { T, g, ba: b, dum: d };
  twnSet(F, a, { P: [[0.2, u.x, 0], [b - 0.3, X + 26, y, 'walk'], [d + 0.06, X + 28, y], [T - 0.1, X + 18, y], [T, X, y, 'in'], [T + 0.14, X + 3, y, 'out']], home: { at: 0.96, dur: 0.72, face: 0 } },
    [[0.18, 'drMar', 0.14], [b - 0.3, 'drMar', 0], [b - 0.07, 'rmBaA', 0.14], [b, 'rmBa', 0.05, 'in'], [d - 0.07, 'rmDumA', 0.1], [d, 'rmDum', 0.05, 'in'], [d + 0.12, 'rmTake', 0.1], [T - 0.1, 'rmOpen', Math.max(0.12, T - d - 0.26)], [T, 'rmClap', 0.065, 'in'], [T + 0.14, 'rmClapF', 0.12, 'out'], [T + 0.5, 'rmBow', 0.2]],
    [twnB(a, T, g, Object.assign({ bn: 'clash' }, BND_HV, { str: 1.16 }))]);
}
function bndBassPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = bndT(F, a, jgBeat(F, a, BND_BT.bndBass)), y = twnGy(a, g, 4), gx = g.x, [A, B, C] = T, R = 34; a.bnP = { T, g, off: 0.62, on: 0.98, D: [[0.62, u.x - 4, 2], [0.98, u.x - 14, 3], [A, gx, y, 'walk'], [A + 0.36, gx - 54, y, 'out'], [B - 0.52, gx - 54, y], [B, gx, y, 'in'], [B + 0.42, gx + 40, y, 'out'], [C - 0.02, gx + 40, y], [C, gx + 40, y]] };
  twnSet(F, a, { P: [[0.62, u.x, 0], [0.98, u.x - 14, 3, 'lin', R, 26], [A, gx, y, 'walk', R], [A + 0.36, gx - 54, y, 'out', R], [B - 0.52, gx - 54, y, 'lin', R], [B, gx, y, 'in', R], [B + 0.42, gx + 40, y, 'out', R], [B + 0.62, gx + 84, y, 'lin', 0, 22], [C - 0.34, gx + 92, y, 'out'], [C - 0.02, gx + 62, y, 'lin', 13, 16], [C, gx + 61, y, 'lin', 13], [C + 0.2, gx + 72, y, 'in', 0]], fl: [[0, 1], [A + 0.42, 0], [B + 0.44, 1]], home: { at: 0.96, dur: 0.6, face: 0 } },
    [[0.24, 'bsUn', 0.22], [0.46, 'bsUnB', 0.16], [0.62, 'bsPut', 0.12, 'in'], [0.76, 'bsHop', 0.1, 'out'], [0.98, 'bsRide', 0.12], [A - 0.1, 'bsRide', 0], [A, 'bsBump', 0.07, 'in'], [A + 0.2, 'bsWob', 0.16, 'out'], [B - 0.36, 'bsWobB', 0.24], [B - 0.24, 'bsRide', 0.12], [B, 'bsBump', 0.07, 'in'], [B + 0.2, 'bsWob', 0.16, 'out'], [B + 0.44, 'bsHop', 0.12, 'out'], [C - 0.4, 'bsLand', 0.12], [C - 0.32, 'bsLand', 0], [C - 0.1, 'bsKA', 0.2], [C, 'bsK', 0.07, 'in'], [C + 0.2, 'bsKF', 0.14, 'out'], [C + 0.5, 'bsUp', 0.2]],
    [twnB(a, A, g, Object.assign({ bn: 'over' }, BND_MD)), twnB(a, B, g, Object.assign({ bn: 'over' }, BND_MD)), twnB(a, C, g, Object.assign({ bn: 'boom', far: true }, BND_HV, { str: 0.98 }))]);
}
// ---------------------------------------------------------------- LAST DANCE. One of them, all three instruments, the whole song.
// He walks to where each of the others went down and picks up what they left; the cello is who he dances with. Eight hits: the bow, the cello swung out, the
// big drum on his back; the bow, the cello low, the drum again; a dip; and all of it at once
const BND_STEP = ['lbow', 'lcel', 'ldrum', 'lbow2', 'lcel2', 'ldrum', 'ldip', 'lend'];
function bndLastPlan(F, a) {
  const u = a.actor, H = twnAll(F, a), m = H.length, Q = (F.bnd ? F.bnd.left : []).slice(0, 2), own = BND_IN[u.kind][0], BT = jgBeat(F, a, BND_BT.bndLast), W = [], K = [[0.3, 'ldStop', 0.3]], P = [[0.62, u.x, 0]], fl = [[0, 1]], take = [];
  while (W.length < 8) { const R = H.slice(); for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; } if (m > 1 && W.length && R[0] === W[W.length - 1]) R.push(R.shift()); W.push(...R); } W.length = 8;
  let t = 0.62, x = u.x, has = own; K.push([0.62, 'ldW_' + has, 0.16]);
  for (const q of Q) { const X = q.x + (x < q.x ? -13 : 13), d = 0.24 + Math.min(0.4, Math.abs(X - x) / 260 + Math.abs(q.y - u.y) / 400); P.push([t + d, X, q.y - u.y + 2, 'walk']); fl.push([t, X < x ? 1 : 0], [t + d, q.x < X ? 1 : 0]); K.push([t + d, 'ldW_' + has, 0], [t + d + 0.14, 'ldTk_' + has, 0.13]); has = (has + BND_IN[q.kind][0]).split('').sort().join(''); take.push({ kind: q.kind, t: t + d + 0.15 }); K.push([t + d + 0.3, 'ldW_' + has, 0.13]); P.push([t + d + 0.3, X, q.y - u.y + 2]); t += d + 0.3; x = X; }
  // where he starts: a bow to his partner, and one, two, three
  const mid = H.reduce((s, h) => s + h.y, 0) / m - u.y; P.push([t + 0.4, 372, mid, 'walk']); fl.push([t, x > 372 ? 1 : 0], [t + 0.4, 1]); K.push([t + 0.4, 'ldW_cdf', 0], [t + 0.62, 'ldBowT', 0.2], [t + 0.94, 'ldHold', 0.18]); const [T0] = bndT(F, a, [(t + 1.36 + 1.95) / BND_B]), T = BT.map(b => T0 + b * BND_B); P.push([T0 - 0.55, 372, mid]);
  // (2026-12-24) and he brings them all in: a beat with his foot, and another, closer and closer together, and a light comes on for every one of them
  const G = Array.from({ length: 7 }, (_, i) => t + 1.1 + (T0 - 0.8 - t - 1.1) * (1 - Math.pow(1 - i / 6, 1.55))); G.forEach((g, i) => { const e = i ? g - G[i - 1] : 0.3; K.push([g - Math.min(0.06, e * 0.3), 'ldTuA', Math.min(0.2, e * 0.55)], [g, 'ldTuB', 0.05, 'in']); }); K.push([T0 - 0.62, 'ldTuL', 0.13]);
  if (F.bnd) { F.bnd.hush = a.t0 + 0.34; F.bnd.back = T0 - 0.12 + a.t0; F.bnd.danced = 1; }
  let from = T0 - 0.55, fx = 372, fy = mid; T.forEach((z, i) => {
    const g = W[i], k = BND_STEP[i], s = i === 7 ? 1 : i % 2 ? -1 : 1, y = twnGy(a, g, i % 3 === 2 ? 5 : 3), r = k === 'ldrum' ? 27 : k === 'ldip' ? 46 : k === 'lend' ? 34 : k[1] === 'c' ? 42 : 27, X = g.x + s * r, gap = z - from, wide = gap > 0.6;
    if (wide) { P.push([from + gap * 0.42, i === 7 ? 380 : fx + (fx > g.x ? 74 : -56) * 0.5 + (i % 2 ? 0 : 64), lerp(fy, y, 0.5) + (i % 2 ? 26 : -22), 'lin']); }
    P.push([z - 0.12, X + s * (k === 'lend' ? 18 : 9), y, wide ? 'lin' : 'smooth', k === 'lend' ? 46 : k === 'ldrum' ? 10 : 0], [z, X, y, 'in', 0], [z + 0.11, X + s * 3, y, 'out']); const face = k === 'ldrum' ? (s > 0 ? 0 : 1) : s > 0 ? 1 : 0; fl.push([z - 0.15, face]);
    if (gap > 0.32) K.push([from + 0.05, 'ldSp', 0.08], [z - 0.17, 'ldSp', 0]); K.push([z - 0.085, k + 'A', k === 'lend' ? 0.16 : 0.09], [z, k, 0.065, 'in'], [z + 0.12, k + 'F', 0.11, 'out']); from = z + 0.14; fx = X; fy = y;
  });
  const E = T[7]; K.push([E + 0.5, 'lendF', 0], [E + 0.8, 'ldRest', 0.3]); P.push([E + 0.6, fx, fy]); a.bnP = { T, W, take, G, T0, E, D0: t + 0.4, x0: 372 }; if (F.bnd) F.bnd.put = a.t0 + E + 2.42;
  twnSet(F, a, { P, fl, home: { at: 1.24, dur: 0.76, face: 0 } }, K, T.map((z, i) => twnB(a, z, W[i], Object.assign({ bn: BND_STEP[i] }, i === 7 ? BND_HV : BND_MD, i === 7 ? { wt: 16, str: 1.5 } : { str: 0.5 + (i > 5 ? 0.16 : 0) }))));
}
const bndBare = (n, D) => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.4 + i * 0.45, input: 'guard', keys: [] }, i === n - 1 ? BND_HV : BND_LT, D)), bndTail = (p, t, d, w = 'homeW', e = null) => [[t, p, 0], [t + 0.12, w, 0.12], [t + d, w, 0]].concat(e ? [[t + d + 0.18, e, 0.16]] : [], [[t + d + (e ? 0.44 : 0.2), 'idle', 0.2]]);
Object.assign(MOVES, {
  bndBow: { name: 'Bow Work', who: 'bandfiddle', ranged: true, delay: 1.0, prep: bndBowPlan, lead: [], blows: bndBare(4), tail: [[0.6, 'boZF', 0], [0.72, 'fHopA', 0.12], [0.84, 'fHop', 0.1, 'out'], [1.26, 'fHop', 0], [1.36, 'fHopA', 0.08, 'in'], [1.56, 'idle', 0.18]], end: 1.72 },
  bndPluck: { name: 'Pizzicato', who: 'bandfiddle', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.0, prep: bndPluckPlan, lead: [], blows: bndBare(3), tail: [[0.32, 'pk3F', 0], [0.5, 'pkTurn', 0.16], [0.84, 'idle', 0.2]], end: 1.1 },
  bndSolo: { name: 'Solo', who: 'bandfiddle', ranged: true, delay: 1.05, prep: bndSoloPlan, lead: [], blows: bndBare(3), tail: [[0.36, 'soOwA', 0], [0.62, 'soOw', 0.16, 'in'], [1.0, 'soOw', 0], [1.12, 'soOwW', 0.12], [1.94, 'soOwW', 0], [2.14, 'idle', 0.2]], end: 2.3, camTall: 110 },
  bndLow: { name: 'Low Note', who: 'bandcello', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.0, prep: bndLowPlan, lead: [], blows: bndBare(3, { el: 'earth' }), tail: [[0.2, 'loB', 0], [0.6, 'idle', 0.3]], end: 0.95 },
  bndWalk: { name: 'Walking Bass', who: 'bandcello', ranged: true, delay: 1.05, prep: bndWalkPlan, lead: [], blows: bndBare(4), tail: bndTail('wkJF', 0.56, 0.98), end: 2.0, camTall: 112 },
  bndSpike: { name: 'Spike', who: 'bandcello', ranged: true, delay: 1.05, prep: bndSpikePlan, lead: [], blows: bndBare(1), tail: [[0.7, 'spOut', 0], [0.82, 'spW', 0.12], [1.52, 'spW', 0], [1.68, 'spRise', 0.14], [1.84, 'spLean', 0.1, 'in'], [2.1, 'idle', 0.24]], end: 2.25, camTall: 96 },
  bndRoll: { name: 'Drum Roll', who: 'banddrum', ranged: true, delay: 1.0, prep: bndRollPlan, lead: [], blows: bndBare(6), tail: bndTail('rlBF', 0.5, 0.84), end: 1.75 },
  bndRim: { name: 'Rimshot', who: 'banddrum', ranged: true, delay: 1.05, prep: bndRimPlan, lead: [], blows: bndBare(1), tail: bndTail('rmBow', 0.84, 0.84), end: 2.1 },
  bndBass: { name: 'Bass Drum', who: 'banddrum', ranged: true, delay: 1.05, prep: bndBassPlan, lead: [], blows: bndBare(3), tail: bndTail('bsUp', 0.84, 0.74), end: 2.0, camTall: 124 },
  bndLast: { name: 'LAST DANCE', who: 'bandfiddle', ranged: true, spread: 'row', mix: true, wild: true, banner: true, delay: 1.2, prep: bndLastPlan, lead: [], blows: bndBare(8), tail: [[0.8, 'ldRest', 0], [1.12, 'ldBowT', 0.26], [1.26, 'ldW_cdf', 0.12], [2.0, 'ldW_cdf', 0], [2.2, 'ldPut', 0.18], [2.6, 'idle', 0.26]], end: 2.8 },
});
const bndMind = L => (F, u) => (u.bndLone && F.bnd && !F.bnd.danced ? twnDid(u, 'bndLast') : twnPick(F, u, L(F.living('hero').length)));
Object.assign(KITS, {
  bandfiddle: { name: 'The Fiddle', art: 'bandfiddle', elite: true, hp: 760, stats: { str: 46, mag: 42, def: 16, res: 20, spd: 35 }, stagger: 40, weak: ['fire'], resist: ['wind'], ofrFav: 'song', moves: ['bndBow', 'bndPluck', 'bndSolo', 'bndLast'], ai: bndMind(n => [['bndBow', 1.2], ['bndPluck', n > 1 ? 1.3 : 0.7], ['bndSolo', 1.1]]) },
  bandcello: { name: 'The Cello', art: 'bandcello', elite: true, hp: 860, stats: { str: 47, mag: 42, def: 22, res: 22, spd: 26 }, stagger: 48, weak: ['water'], resist: ['earth'], ofrFav: 'song', moves: ['bndLow', 'bndWalk', 'bndSpike', 'bndLast'], ai: bndMind(n => [['bndLow', n > 1 ? 1.3 : 0.7], ['bndWalk', 1.2], ['bndSpike', 1]]) },
  banddrum: { name: 'The Drum', art: 'banddrum', elite: true, hp: 800, stats: { str: 46, mag: 40, def: 20, res: 18, spd: 30 }, stagger: 44, weak: ['storm'], resist: ['earth'], ofrFav: 'song', moves: ['bndRoll', 'bndRim', 'bndBass', 'bndLast'], ai: bndMind(() => [['bndRoll', 1.2], ['bndRim', 1], ['bndBass', 1.2]]) },
});
{
  const E3 = [{ kind: 'bandfiddle', x: 440, y: 322 }, { kind: 'bandcello', x: 486, y: 286 }, { kind: 'banddrum', x: 446, y: 250 }], ash = [{ kind: 'hero', x: 232, y: FIGHT_Y }], full = f => (typeof withParty === 'function' ? withParty(f, [{ kind: 'mage' }, { kind: 'duelist' }], []) : f);
  FIGHTS.band = { name: 'The House Band', field: 'harbourtown', heroes: ash, enemies: E3 }; FIGHTS.bandAct = full(FIGHTS.band);
  for (const e of E3) { const n = KITS[e.kind].name; FIGHTS[e.kind] = { name: n, field: 'harbourtown', heroes: ash, enemies: [{ kind: e.kind, x: 460, y: FIGHT_Y }] }; FIGHTS[e.kind + 'Act'] = full(FIGHTS[e.kind]); const s = e.kind.slice(4), low = 'band' + s[0].toUpperCase() + s.slice(1) + 'Low'; FIGHTS[low] = Object.assign({}, FIGHTS.bandAct, { enemies: [e].concat(E3.filter(q => q !== e)), bndLow: 1 }); }          // (bandFiddleLow, bandCelloLow, bandDrumLow: the last one standing)
  FIGHTS.bandLow = FIGHTS.bandDrumLow;
  const blocked = b => b.grade === 'clean' || (b.key === 'dodge' && b.grade !== 'miss'), left = F => F.units.filter(u => bndIs(u) && !u.down);
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), L = F.units.filter(bndIs); F.bnd = L.length ? { g0: 0, left: [], n: L.length, fast: false, danced: 0 } : null; for (const u of L) { u.bndOff = 0; u.bndLone = 0; u.bndWas = true; } if (!F.bnd) return F;
    if (def.bndLow) { F.bnd.left = L.slice(1).map(u => ({ kind: u.kind, x: u.x, y: u.y })); F.units = F.units.filter(u => !L.slice(1).includes(u)); L[0].bndLone = 1; L[0].next = 0.01; } return F;
  };
  // his turn: he's got the beat back
  const fs0 = fightStart; fightStart = function (F, actor) { if (F.bnd && bndIs(actor) && actor.bndOff) { actor.bndOff = 0; } return fs0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.bnSeen, r = fr0(F, a, b); b.bnSeen = !!b.grade; if (!F.bnd || seen || !b.grade || !bndIs(a.actor) || a.id === 'bndLast') return r; if (!blocked(b)) a.bnMiss = 1;
    if (b === a.blows[a.blows.length - 1] && !a.bnMiss && !a.actor.down) { a.actor.bndOff = 1; fightEmit(F, 'bndLost', { unit: a.actor }); } return r;
  };
  const fn0 = fightNextTurn; fightNextTurn = function (F) { if (F.bnd && F.bnd.n > 1 && !F.bnd.danced) { const L = left(F); if (L.length === 1 && !L[0].broken && !L[0].skip && F.living('hero').length) { L[0].bndLone = 1; L[0].next = Math.min(L[0].next, (F.now || 0) + 1e-6); } } return fn0.apply(this, arguments); };
  // who has stopped, who has started again, and whether everyone's still quick
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments), B = F.bnd; if (!B) return r;
    for (const u of F.units) if (bndIs(u)) { const on = bndOn(u); if (on === u.bndWas) continue; u.bndWas = on; if (u.down) { if (!B.left.some(q => q.kind === u.kind)) B.left.push({ kind: u.kind, x: u.x, y: u.y, t: F.t }); } fightEmit(F, on ? 'bndStart' : 'bndStop', { unit: u, down: !!u.down }); }
    const all = B.n > 2 && F.units.filter(bndOn).length > 2; if (all !== B.fast) { B.fast = all; for (const e of F.units) if (e.side === 'enemy' && !e.passive) { if (all && !e.bndQ) { e.bndQ = 1; e.spd *= BND_FAST; } else if (!all && e.bndQ) { e.bndQ = 0; e.spd /= BND_FAST; } } } return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'bndTime', name: 'In Time', icon: 'bndTime', short: 'All three are playing, so their whole side is faster. Stop one of them.', full: "While the fiddle, the cello and the drum are all playing, everyone on their side takes turns faster. A player stops when he's down, when he's Dazed, or when you block every hit of one of his moves clean." },
  { id: 'bndOff', name: 'Lost the Beat', icon: 'bndOff', short: "He's stopped playing until his next turn.", full: "You blocked every hit of his move clean, so he's lost his place. He isn't playing again until his next turn, and until then nobody on their side is any faster." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function bndStatuses(F, u, add) { if (!F.bnd || u.down || u.side !== 'enemy') return; if (F.bnd.fast) add('bndTime', 1); if (bndIs(u) && u.bndOff) add('bndOff', 1); }
