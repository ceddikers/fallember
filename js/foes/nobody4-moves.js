'use strict';
// THE SECRET BOSS, FORM 4: EVERYTHING (plan 51, section 7): the rules and the blows, data only (tools/check.js loads this in Node). Loads after
// nobody3-moves.js. How it looks: js/foes/nobody4-kit.js, and a file for each combo.
//
// Three black swords go round him. Each combo starts with one of them leaving the ring, so the ring says what is coming, and it goes back to its place after.
//   nobRide      Coming Through   the long one. He stands on it, hands in his pockets, and rides it: through one of you, round, through the next | and over
//                                 the top, upside down, and down along the whole row
//   nobHalf      Half Each        the split one. It comes apart in his hands. Two cuts for each of you, and on the last of you the second one is late | a boot
//                                 under the chin, four more on the way up, and the two halves shut on you
//   nobDrop      Heads Up         the heavy one. He boots it up out of the picture. It comes down on your end of the road, much bigger, and the road tips |
//                                 he jumps on his own end, and all of you go up in the air, and so does the sword. He catches the sword | and then you
// u.mem.n4: which one is next. Never one of his last four. Stop one of his combos and the next one is a sword. The rest of them: nobody4b-moves.js.
const N4_MOVE = ['nobRide', 'nobHalf', 'nobDrop'], N4_SWORD = ['nobRide', 'nobHalf', 'nobDrop'], N4_OFF = { stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 };
// first: the first of you; gap: from one of you to the next; loop: from the last of those to all of you
const RIDE = { on: 0.95, first: 2.5, gap: 1.2, loop: 1.95, skid: 0.62, kick: 1.1, home: 1.3 };
function nobRidePlan(F, a) {
  const D = a.move.blows, G = RIDE, R = nobFront(F, a), M0 = nobRow(F, a, true), M = M0.length > 1 ? M0 : [M0[0], M0[0]], n = M.length, e = G.first + G.gap * (n - 1), Z = e + G.loop, B = M.map((h, i) => nobMk(a, D[i === n - 1 ? 1 : 0], G.first + G.gap * i, h)); R.forEach((h, i) => B.push(nobMk(a, D[2], Z + 0.001 * i, h)));
  const K = [[0.26, 'rdLook', 0.22], [0.5, 'rdLook', 0], [0.72, 'rdSet', 0.2], [0.84, 'rdSet', 0], [G.on, 'rdHop', 0.11, 'out'], [1.16, 'rdOn', 0.16], [1.62, 'rdBack', 0.4], [G.first - 0.5, 'rdBack', 0], [G.first - 0.3, 'rdLow', 0.2, 'in']]; a.nb = { id: 'ride', own: true, R, M, e, Z };
  M.forEach((h, i) => { const t = G.first + G.gap * i, l = i === n - 1; K.push([t - 0.06, 'rdLow', 0], [t, 'rdCut', 0.06, 'in'], [t + 0.16, 'rdCut', 0]); if (!l) { const s = i === n - 2 ? 'S' : ''; K.push([t + 0.5, 'rdTurn' + s, 0.3], [t + 0.76, 'rdTurn' + s, 0], [t + G.gap - 0.22, 'rdLow' + s, 0.2]); } });
  if (n > 1) K.push([e - 0.2, 'rdLowS', 0.02]); K.push([e + 0.5, 'rdOn', 0.3], [e + 0.9, 'rdTuck', 0.34], [Z - 0.66, 'rdTuck', 0], [Z - 0.54, 'rdTuckS', 0.1], [Z - 0.26, 'rdTuckS', 0], [Z - 0.08, 'rdLowS', 0.16], [Z, 'rdAll', 0.07, 'in']); nobSet(a, B, K);
}
// take: his hands on it; pull: it is two; first, pair and next: the two cuts, and on to the next of you; late: how long he holds back the last one
const HALF = { take: 0.62, pull: 1.16, first: 2.2, pair: 0.36, next: 1.26, late: 0.74, kick: 0.96, air: [0.5, 0.86, 1.22, 1.58], shut: 2.56 };
function nobHalfPlan(F, a) {
  const D = a.move.blows, G = HALF, M = nobRow(F, a, true), n = M.length, B = [], z = M[n - 1], P = M.map((h, i) => G.first + G.next * i), e = P[n - 1] + G.late, L = e + G.kick, S = L + G.shut; a.nb = { id: 'half', own: true, R: nobFront(F, a), M, P, z, e, L, S };
  const K = [[0.3, 'hf4See', 0.2], [G.take, 'hfTake', 0.18], [0.8, 'hfTake', 0], [0.98, 'hfHold', 0.16], [1.08, 'hfHold', 0], [G.pull + 0.06, 'hfPull', 0.1, 'out'], [1.5, 'hfPull', 0], [1.72, 'hfGo', 0.18]];
  const one = (t, l) => K.push([t - 0.15, 'hfAw', 0.16], [t - 0.1, 'hfAw', 0], [t - 0.05, 'hfAm', 0.05, 'lin'], [t, 'hfA', 0.05, 'lin'], [t + 0.09, 'hfAf', 0.09, 'out']), two = (t, s) => K.push([t - 0.12, 'hfBw' + s, 0.13], [t - 0.1, 'hfBw' + s, 0], [t - 0.05, 'hfBm' + s, 0.05, 'lin'], [t, 'hfB' + s, 0.05, 'lin'], [t + 0.1, 'hfBf', 0.1, 'out']);
  M.forEach((h, i) => { const t = P[i], l = i === n - 1; B.push(nobMk(a, D[0], t, h), nobMk(a, D[l ? 1 : 0], t + (l ? G.late : G.pair), h)); one(t); if (l) K.push([t + 0.2, 'hfBwS', 0.1], [t + G.late - 0.13, 'hfBwS', 0]); two(t + (l ? G.late : G.pair), l ? 'S' : ''); if (!l) { const q = t + G.pair; K.push([q + 0.34, 'hfFlip', 0.18], [q + 0.56, 'hfFlip', 0]); } });
  B.push(nobMk(a, D[2], L, z)); K.push([L - 0.4, 'hfKw', 0.24], [L - 0.08, 'hfKw', 0], [L, 'hfK', 0.08, 'in'], [L + 0.12, 'hfK', 0]); G.air.forEach((g, i) => { B.push(nobMk(a, D[3], L + g, z)); if (i % 2) two(L + g, ''); else one(L + g); });
  K.push([L + 1.86, 'hfWide', 0.18], [S - 0.2, 'hfWide', 0], [S - 0.12, 'hfWideB', 0.08], [S - 0.05, 'hfShm', 0.06, 'lin'], [S, 'hfSh', 0.05, 'lin']); B.push(nobMk(a, D[4], S, z)); nobSet(a, B, K);
}
// up: his toe under it; land: it is back; stamp: him, on the other end; grab: he has it out of the air; then you, one every gap; last: all of you
const DROP = { up: 0.78, land: 2.9, jump: 0.86, stamp: 1.9, grab: 0.74, hit: 1.3, gap: 0.62, last: 1.8 };
function nobDropPlan(F, a) {
  const D = a.move.blows, G = DROP, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, L = G.land, S = L + G.stamp, A = M.map((h, i) => S + G.hit + G.gap * i), e = A[n - 1], Z = e + G.last, B = R.map((h, i) => nobMk(a, D[0], L + 0.001 * i, h)); a.nb = { id: 'drop', own: true, R, M, L, S, blow: A, e, Z };
  M.forEach((h, i) => B.push(nobMk(a, D[i === n - 1 ? 2 : 1], A[i], h))); R.forEach((h, i) => B.push(nobMk(a, D[3], Z + 0.001 * i, h)));
  const K = [[0.28, 'hdLook', 0.22], [0.52, 'hdToeW', 0.2], [0.7, 'hdToeW', 0], [G.up, 'hdToe', 0.08, 'in'], [0.96, 'hdToe', 0], [1.25, 'hdUp', 0.26], [L - 0.62, 'hdUp', 0], [L - 0.52, 'hdSee', 0.1], [L + 0.1, 'hdSee', 0], [L + 0.3, 'hdRock', 0.18], [S - G.jump - 0.26, 'hdRock', 0], [S - G.jump, 'hdSq', 0.2], [S - G.jump + 0.14, 'hdJump', 0.12, 'out'], [S - 0.4, 'hdTuck', 0.22], [S - 0.1, 'hdTuck', 0], [S, 'hdStamp', 0.08, 'in'], [S + 0.22, 'hdStamp', 0], [S + G.grab - 0.16, 'hdReach', 0.24], [S + G.grab, 'hdGrab', 0.08, 'in'], [S + G.grab + 0.14, 'hdGrab', 0]];
  A.forEach((t, i) => { const q = i % 2 ? 'hdD' : 'hdU', s = i === n - 1 ? 'S' : ''; K.push([t - 0.2, q + 'w' + s, i ? 0.24 : 0.28], [t - 0.13, q + 'w' + s, 0], [t - 0.06, q + 'm', 0.07, 'lin'], [t, q, 0.06, 'lin'], [t + 0.12, q + 'f', 0.12, 'out']); });
  K.push([e + 0.36, q4Low(n), 0.2], [e + 0.6, 'hdLoad', 0.2], [e + 0.74, 'hdLoad', 0], [e + 0.96, 'hdHigh', 0.2, 'out'], [Z - 0.5, 'hdHighS', 0.3], [Z - 0.22, 'hdHighS', 0], [Z - 0.1, 'hdOver', 0.1, 'lin'], [Z, 'hdDown', 0.09, 'lin']); nobSet(a, B, K);
}
const q4Low = n => (n % 2 ? 'hdUf' : 'hdDf');
Object.assign(MOVES, {
  nobRide: Object.assign({ name: 'Coming Through', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobRidePlan(F, a), lead: [],
    blows: [{ at: 2.5, input: 'guard', k: 'pass', keys: [[0, 'rdCut', 0.1]], wt: 8, str: 0.28 }, { at: 4.9, input: 'guard', end: true, k: 'pass2', keys: [[0, 'rdCut', 0.1]], wt: 11, str: 0.36, big: true }, { at: 6.8, input: 'guard', end: true, crash: 1, last: 1, k: 'row', keys: [[0, 'rdAll', 0.1]], wt: 18, str: 0.56, big: true }],
    // (along the road on the edge of it till it stops; a boot on the end of it, and it goes up and back to its place. He gets a lift home off the wing)
    tail: [[0.16, 'rdAll', 0], [0.44, 'rdStop', 0.2], [0.94, 'rdStop', 0], [1.02, 'rdKw', 0.08], [1.1, 'rdK', 0.06, 'in'], [1.26, 'rdK', 0], [1.46, 'n4Fly', 0.2], [2.1, 'n4Fly', 0], [2.3, 'n3Land', 0.12], [2.6, 'idle', 0.28]], end: 2.65 }, N4_OFF),
  nobHalf: Object.assign({ name: 'Half Each', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobHalfPlan(F, a), lead: [],
    blows: [{ at: 2.2, input: 'guard', k: 'cut', keys: [[0, 'hfA', 0.1]], wt: 6, str: 0.15 }, { at: 5.4, input: 'guard', end: true, k: 'late', keys: [[0, 'hfB', 0.1]], wt: 10, str: 0.28, big: true }, { at: 6.4, input: 'guard', k: 'chin', keys: [[0, 'hfK', 0.1]], wt: 7, str: 0.14, body: true },
      { at: 6.9, input: 'guard', k: 'air', keys: [[0, 'hfA', 0.1]], wt: 5, str: 0.1 }, { at: 8.9, input: 'guard', end: true, crash: 1, last: 1, k: 'shut', keys: [[0, 'hfSh', 0.1]], wt: 18, str: 0.62, big: true }],
    tail: [[0.34, 'hfSh', 0], [0.5, 'hfOpen', 0.12, 'out'], [0.9, 'hfOpen', 0], [1.04, 'n3Land', 0.12], [1.24, 'hfOne', 0.18], [1.34, 'hfOne', 0], [1.44, 'hfLet', 0.1, 'out'], [1.7, 'hfLet', 0], [1.9, 'n4Fly', 0.18], [2.5, 'n4Fly', 0], [2.7, 'n3Land', 0.12], [3.0, 'idle', 0.28]], end: 3.05 }, N4_OFF),
  nobDrop: Object.assign({ name: 'Heads Up', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobDropPlan(F, a), lead: [],
    blows: [{ at: 2.9, input: 'guard', end: true, crash: 1, k: 'fall', keys: [[0, 'hdSee', 0.1]], wt: 14, str: 0.34, big: true }, { at: 6.1, input: 'guard', k: 'swat', keys: [[0, 'hdU', 0.1]], wt: 9, str: 0.26 }, { at: 7.2, input: 'guard', end: true, k: 'swat2', keys: [[0, 'hdU', 0.1]], wt: 12, str: 0.34, big: true }, { at: 9, input: 'guard', end: true, crash: 1, last: 1, k: 'flat', keys: [[0, 'hdDown', 0.1]], wt: 20, str: 0.6, big: true }],
    tail: [[0.5, 'hdDown', 0], [0.74, 'hdRise', 0.22], [0.92, 'hdToeW', 0.16], [1.0, 'hdToeW', 0], [1.08, 'hdToe', 0.07, 'in'], [1.3, 'hdToe', 0], [1.5, 'n4Fly', 0.2], [2.1, 'n4Fly', 0], [2.3, 'n3Land', 0.12], [2.6, 'idle', 0.28]], end: 2.65 }, N4_OFF),
});
// He opens with the long one
{
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = fe0(F), u = a && a.actor; if (u && N4_MOVE.includes(a.id)) { const m = u.mem, L = m.n4u = [...(m.n4u || []), a.id].slice(-Math.min(4, N4_MOVE.length - 1)), P = N4_MOVE.filter(k => !L.includes(k) && (k !== 'nobAll' || (F.nobGot ? F.nobGot.length > 1 : !m.n4Clap))), Q = a.nobBrk ? P.filter(k => N4_SWORD.includes(k)) : P; m.n4 = (Q.length ? Q : P)[Math.floor(nobRoll(F, 71) * (Q.length ? Q : P).length)]; } return r; };
}
KITS.nobody4 = Object.assign({}, KITS.nobody3, { four: true, moves: [...N4_MOVE, 'nobMine', 'nobTake'], ai: (F, u) => {
  const m = u.mem; if (m.mine) return nobCanTake(m.mine) ? 'nobTake' : 'nobMine'; return m.prev = m.n4 || N4_MOVE[0];
} });
