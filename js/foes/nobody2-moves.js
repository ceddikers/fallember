'use strict';
// THE SECRET BOSS, FORM 2: ONE HAND (plan 51, section 5): the rules and the blows, data only (tools/check.js loads this in Node). Loads after
// nobody-moves.js. How it looks: js/foes/nobody2.js.
//
// "YOU." He points at one of you. u.mem.you on him: that one does half as much again to him and is who he goes for next; everyone else does half.
// He points again after each of his own turns. Swap the one he picked out, and an eye shuts and whoever came in is it.
//   nobFlick     a finger on your forehead, for as long as he likes. Then you're gone, off the side of the road
//   nobBorrow    your weapon out of your hand with two fingers. A look at it, two little ones with it, and one real one; and you get it back, handle first
//   nobRoad      Down the Road: by the collar, and he runs: through whatever is in the way, up a cliff, off the top of it, and down
//   nobKnock     Knock Knock: past all of you, knuckles on foreheads, in some rhythm or other. Then he turns his back, and it comes back: the last one first
//   nobBat       Borrow You: by the ankle, and he hits your friends with you | the road, with you | round and round, and at all of them
//   nobRug       Pull the Rug: the edge of the road in his hand. Shaken once, along the row; again, harder | and out from under everybody
//   nobHandful   by the collar: elbow, knuckles, elbow | thrown up | he comes after you | walks up you, and over the top | a palm, all the way down
const NOB_YOU = 1.5, NOB_LESS = 0.5;
const nobYou = (F, u) => { const y = u && u.mem && u.mem.you; return y && !y.down && !y.off && F.units.includes(y) ? y : null; };
function nobPick(F, u, to) {
  const H = F.living('hero').filter(h => !h.off), L = H.length > 1 ? H.filter(h => h !== u.mem.you) : H; if (!H.length || u.down) return;
  u.mem.you = to || L[Math.floor(nobRoll(F, 51) * L.length)]; u.mem.youT = F.t; fightEmit(F, 'nobYou', { unit: u, to: u.mem.you, swap: !!to });
}
{
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) {
    if (to && to.side === 'enemy' && KITS[to.kind] && KITS[to.kind].form === 2 && to.mem && to.mem.you && from && from.side === 'hero') mul *= from === to.mem.you ? NOB_YOU : m && m.pair ? 1 : NOB_LESS; return fd0(from, to, d, m, mul, K);
  };
  const f2 = nobForm2; nobForm2 = function (F, n = 2) { f2(F, n); if (n === 2) nobPick(F, nobOf(F)); };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = fe0(F), u = a && a.actor; if (F.over) return r; const B = nobOf(F); if (!B || KITS[B.kind].form !== 2 || B.down || F.nobGrab) return r;
    if (u === B && a.id !== 'nobMine' && a.id !== 'nobTake' || !nobYou(F, B)) nobPick(F, B); return r;
  };
  const fs0 = fightSwap; fightSwap = function (F, out, inn) { const B = nobOf(F), was = B && KITS[B.kind].form === 2 && B.mem.you === out, r = fs0(F, out, inn); if (r && was) { nobMood(F, -1, 'left'); nobPick(F, B, inn); } return r; };
}
const nobAimYou = (F, u) => nobYou(F, u);
for (const k of ['nobStroll', 'nobBluff']) MOVES[k].aimAt = nobAimYou;

function nobFlickPlan(F, a) {
  const L = 3.5 + 1.4 * nobRoll(F, 61), D = a.move.blows[0], z = a.target; a.fk = { L: a.t0 + L, R: [z] };
  nobSet(a, [nobMk(a, D, L, z)], [[0.2, 'walk', 0.2], [1.75, 'walkT', 1.55, 'lin'], [1.98, 'stopT', 0.23], [2.4, 'fkBend', 0.34], [2.62, 'fkBend', 0], [2.95, 'fkOut', 0.3], [L - 0.5, 'fkHold', 0.5], [L - 0.36, 'fkSee', 0.1], [L - 0.05, 'fkSee', 0], [L, 'fkGo', 0.04, 'in'], [L + 0.3, 'fkGo', 0]]); nobOnly(a);
}
// (times from the start of the move)
const HF = { grab: 2.2, b: [2.85, 3.3, 3.75, 4.6, 5.75, 6.5, 6.92, 7.34, 7.76, 8.75, 9.95] };
// (one fighter's and nobody else's: if it knocks them out, it ends there)
const nobOnly = a => { for (const b of a.blows) b.tgt = undefined; a.move = Object.assign({}, a.move, { plan: null }); };
function nobHandfulPlan(F, a) {
  const D = a.move.blows, K = ['el', 'bk', 'el', 'up', 'air', 'step', 'step', 'step', 'step', 'over', 'palm'], B = HF.b, z = a.target, M = B.map((t, i) => nobMk(a, D[K[i] === 'el' || K[i] === 'bk' ? 0 : K[i] === 'up' ? 1 : K[i] === 'air' ? 2 : K[i] === 'step' ? 3 : K[i] === 'over' ? 4 : 5], t, z)); M.forEach((b, i) => { b.def.k = K[i]; });
  a.hf = { R: [z] };
  nobSet(a, M, [[0.2, 'slWalk', 0.2], [1.85, 'slWalk', 0], [2.02, 'hfOut', 0.17], [2.2, 'hfGrab', 0.14, 'in'], [2.46, 'hfGrab', 0], [2.62, 'hfYank', 0.14], [2.76, 'hfElW', 0.12], [2.85, 'hfEl', 0.08, 'in'], [2.97, 'hfEl', 0], [3.18, 'hfBkW', 0.18], [3.3, 'hfBk', 0.08, 'in'], [3.42, 'hfBk', 0], [3.64, 'hfElW', 0.18], [3.75, 'hfEl', 0.08, 'in'], [3.88, 'hfEl', 0],
    [4.08, 'hfSee', 0.14], [4.4, 'hfUpW', 0.26], [4.52, 'hfUpW', 0], [4.6, 'hfUp', 0.08, 'in'], [4.84, 'hfUp', 0], [5.1, 'hfCr', 0.2], [5.24, 'hfJump', 0.12, 'out'], [5.56, 'hfKkW', 0.22], [5.75, 'hfKk', 0.09, 'in'], [5.9, 'hfKk', 0], [6.2, 'slHop', 0.22],
    [6.5, 'slStep', 0.12, 'in'], [6.6, 'slStep', 0], [6.74, 'slHop', 0.12], [6.92, 'slStepB', 0.12, 'in'], [7.02, 'slStepB', 0], [7.16, 'slHop', 0.12], [7.34, 'slStep', 0.12, 'in'], [7.44, 'slStep', 0], [7.58, 'slHop', 0.12], [7.76, 'slStepB', 0.12, 'in'], [7.9, 'slStepB', 0],
    [8.1, 'hfTuck', 0.16, 'out'], [8.5, 'hfTuck', 0], [8.66, 'hfAxW', 0.14], [8.75, 'hfAx', 0.08, 'in'], [8.92, 'hfAx', 0], [9.2, 'hfPalmW', 0.24], [9.5, 'hfPalm', 0.2], [9.95, 'hfPalm', 0], [10.1, 'hfPalmD', 0.06, 'in']]); nobOnly(a);
}
// BORROW THIS. Each of you has a different thing, so each of you gets something different (seconds from the start; E the real one, x how long he waits with it)
//   hero      flipped over and caught by the handle. Down across you, back up, all one line. Then one cut, and for a moment nothing has happened
//   duelist   two strokes of a letter in the air, and the last one takes you up with it
//   archer    twirled round his finger, and each end of it comes up under your chin. He hops back, puts it on his boot, and draws it with the one hand
//   mage      it lands open in his palm. Forehand, backhand, with the book shut. He reads a page, and shuts it in your face
//   healer    he blows the lantern out, takes your feet from under you, brings it back across you, and then there is the golf
const BW_TAKE = 2.56, BW_ID = ['', 'hero', 'duelist', 'archer', 'mage', 'healer'], BW_FLIP = [[2.94, 'bwTs', 0.14], [3.16, 'bwTt', 0.2, 'out'], [3.4, 'bwTc', 0.24, 'in']], BW = {
  hero: { b: [4.35, 4.95, 6.35], give: 1.75, K: x => [...BW_FLIP, [3.66, 'bwHs', 0.24], [3.84, 'bwHs', 0], [4.14, 'bwH1w', 0.28], [4.24, 'bwH1w', 0], [4.35, 'bwH1', 0.11, 'in'], [4.48, 'bwH1f', 0.13, 'out'], [4.78, 'bwH2w', 0.28], [4.84, 'bwH2w', 0], [4.95, 'bwH2', 0.11, 'in'], [5.09, 'bwH2f', 0.14, 'out'], [5.2, 'bwH2f', 0], [5.64, 'bwHw', 0.42], [x - 0.5, 'bwHw', 0], [x - 0.36, 'bwHe', 0.1], [x - 0.09, 'bwHe', 0], [x, 'bwHc', 0.08, 'in'], [x + 0.08, 'bwHf', 0.08, 'out']], T: [[0.32, 'bwHf', 0], [0.62, 'bwHr', 0.28], [1.4, 'bwHr', 0]] },
  duelist: { b: [4.2, 4.75, 6.0], give: 1.75, K: x => [...BW_FLIP, [3.6, 'bwDs', 0.18], [3.76, 'bwDs', 0], [4.0, 'bwD1w', 0.22], [4.09, 'bwD1w', 0], [4.2, 'bwD1', 0.11, 'in'], [4.32, 'bwD1f', 0.12, 'out'], [4.56, 'bwD2w', 0.2], [4.64, 'bwD2w', 0], [4.75, 'bwD2', 0.11, 'in'], [4.88, 'bwD2f', 0.13, 'out'], [5.25, 'bwDw', 0.3], [x - 0.5, 'bwDw', 0], [x - 0.36, 'bwDe', 0.1], [x - 0.09, 'bwDe', 0], [x, 'bwDc', 0.08, 'in'], [x + 0.08, 'bwDf', 0.08, 'out']], T: [[0.36, 'bwDf', 0], [0.68, 'bwHr', 0.3], [1.4, 'bwHr', 0]] },
  archer: { b: [4.1, 4.7, 7.0], give: 2.3, gv: 'bwGvA', K: x => [[3.4, 'bwAs', 0.6], [3.56, 'bwAs', 0], [3.88, 'bwA1w', 0.28], [3.98, 'bwA1w', 0], [4.1, 'bwA1', 0.12, 'in'], [4.24, 'bwA1f', 0.14, 'out'], [4.5, 'bwA2w', 0.24], [4.58, 'bwA2w', 0], [4.7, 'bwA2', 0.12, 'in'], [4.84, 'bwA2f', 0.14, 'out'], [5.0, 'bwAc', 0.16], [5.34, 'bwAh', 0.34, 'lin'], [5.46, 'bwAl', 0.1], [5.8, 'bwAf', 0.3], [6.3, 'bwAd', 0.45], [x - 0.5, 'bwAd', 0], [x - 0.36, 'bwAe', 0.1], [x - 0.11, 'bwAe', 0], [x - 0.07, 'bwAg', 0.04, 'out'], [x + 0.1, 'bwAg', 0]], T: [[0.5, 'bwAg', 0], [0.85, 'bwAr', 0.32], [1.3, 'bwAr', 0], [1.5, 'bwAh', 0.2], [1.72, 'bwAn', 0.2]], off: [[0.12, 'bwAo', 0.1, 'out'], [0.5, 'bwAo', 0], [0.9, 'bwAod', 0.3], [1.3, 'mnOut', 0.4], [1.6, 'idle', 0.3]] },
  mage: { b: [4.35, 4.95, 7.1], give: 1.75, K: x => [[2.94, 'bwTs', 0.14], [3.16, 'bwTt', 0.2, 'out'], [3.4, 'bwMo', 0.24, 'in'], [3.74, 'bwMp', 0.26], [3.9, 'bwMs', 0.1, 'in'], [4.16, 'bwM1w', 0.24], [4.24, 'bwM1w', 0], [4.35, 'bwM1', 0.11, 'in'], [4.48, 'bwM1f', 0.13, 'out'], [4.76, 'bwM2w', 0.24], [4.84, 'bwM2w', 0], [4.95, 'bwM2', 0.11, 'in'], [5.09, 'bwM2f', 0.14, 'out'], [5.5, 'bwMr', 0.38], [6.0, 'bwMr', 0], [6.4, 'bwMq', 0.4], [x - 0.5, 'bwMq', 0], [x - 0.36, 'bwMe', 0.1], [x - 0.07, 'bwMe', 0], [x, 'bwMc', 0.06, 'in'], [x + 0.14, 'bwMc', 0]], T: [[0.4, 'bwMc', 0], [0.72, 'bwMh', 0.3], [1.4, 'bwMh', 0]] },
  healer: { b: [4.95, 5.5, 7.2], give: 3.1, K: x => [[3.24, 'bwLt', 0.44], [3.5, 'bwLb', 0.26], [3.62, 'bwLb', 0], [3.74, 'bwLp', 0.12], [3.95, 'bwLp', 0], [4.6, 'bwL1w', 0.5], [4.8, 'bwL1w', 0], [4.95, 'bwL1', 0.15, 'in'], [5.08, 'bwL1f', 0.13, 'out'], [5.28, 'bwL2w', 0.18], [5.37, 'bwL2w', 0], [5.5, 'bwL2', 0.13, 'in'], [5.64, 'bwL2f', 0.14, 'out'], [5.9, 'bwLk', 0.24], [6.1, 'bwLk', 0], [6.55, 'bwLw', 0.43], [x - 0.5, 'bwLw', 0], [x - 0.36, 'bwLe', 0.1], [x - 0.11, 'bwLe', 0], [x, 'bwLc', 0.11, 'in'], [x + 0.12, 'bwLf', 0.12, 'out']], T: [[0.6, 'bwLf', 0], [0.9, 'bwLs', 0.3], [1.9, 'bwLs', 0], [2.1, 'bwLd', 0.2], [2.7, 'bwLd', 0]] },
};
// who has it: 'him', 'fly' on its way home (he was stopped), or nobody but its owner
function nobLoan(a, T) { if (!a || !a.bt || T < a.t0 + BW_TAKE) return null; if (a.nobBrk) { const s = T - a.nobBrk.nobT; return s < 0 ? 'him' : s < 0.15 ? 'fly' : null; } return !a.done || T < a.lastL + a.bt.W.give + 0.2 ? 'him' : null; }
function nobBorrowPlan(F, a) {
  const z = a.target, k = BW[z.kind] ? z.kind : 'hero', W = BW[k], D = a.move.blows, x = W.b[2] + 0.7 * nobRoll(F, 71), G = W.give; a.bt = { k, W, R: [z], E: x };
  nobSet(a, [W.b[0], W.b[1], x].map((t, i) => nobMk(a, D[i], t, z)), [[0.2, 'walk', 0.2], [1.75, 'walkT', 1.55, 'lin'], [1.98, 'stopT', 0.23], [2.3, 'bwOut', 0.28], [2.44, 'bwPin', 0.12], [BW_TAKE, 'bwPin', 0], [2.8, k === 'archer' ? 'bwHvA' : 'bwHv', 0.22, 'out'], ...W.K(x)]); nobOnly(a);
  a.move = Object.assign({}, a.move, { tail: [...W.T, [G, W.gv || 'bwGv', 0.3], [G + 0.4, W.gv || 'bwGv', 0], [G + 0.66, 'stopT', 0.24], [G + 0.88, 'turnT', 0.22], [G + 0.9, 'turnB', 0.02], [G + 1.16, 'backT', 0.26], [G + 2.96, 'back', 1.8, 'lin'], [G + 3.16, 'turnH0', 0.2], [G + 3.18, 'turnH', 0.02], [G + 3.5, 'idle', 0.32]], end: G + 3.55, stopTail: W.off || MOVES.nobStroll.stopTail, stopEnd: 1.65 });
}
// DOWN THE ROAD. b: the four things in the road and the foot of the cliff; two ledges and the top of it; and the road again
const DR = { hook: 2.2, go: 2.62, b: [3.95, 4.4, 4.85, 5.3, 6.2, 7.05, 7.5, 8.45, 11.1], thr: 10.25, pick: 1.42, sling: 2.15, home: 2.95 };          // (the last three: from the moment the last blow lands)
function nobRoadPlan(F, a) {
  const D = a.move.blows, B = DR.b, z = a.target, K = ['post', 'post', 'post', 'post', 'wall', 'ledge', 'ledge', 'lip', 'down']; a.dr = { R: [z] };
  const M = B.map((t, i) => nobMk(a, D[i < 4 ? 0 : i === 4 ? 1 : i < 7 ? 2 : i === 7 ? 3 : 4], t, z)); M.forEach((b, i) => { b.def.k = K[i]; });
  const hop = (L, R, H) => L.flatMap(t => [[t - 0.1, R, 0], [t, H, 0.1], [t + 0.12, R, 0.12]]), J = hop(B.slice(0, 4), 'drRun', 'drHop'), U = hop(B.slice(5, 7), 'drUp', 'drUpH');
  nobSet(a, M, [[0.2, 'slWalk', 0.2], [2.0, 'slWalk', 0], [2.2, 'drHook', 0.18], [2.62, 'drHook', 0], [3.1, 'drRun', 0.45], ...J, [5.8, 'drRun', 0], [5.94, 'drSwW', 0.14], [6.07, 'drSwM', 0.13, 'in'], [6.2, 'drSw', 0.13, 'lin'], [6.32, 'drSw', 0], [6.58, 'drUp', 0.24], ...U, [8.2, 'drUp', 0], [8.45, 'drUpH', 0.2, 'in'], [8.6, 'drUpH', 0], [9.0, 'drAir', 0.36], [9.3, 'drView', 0.3], [9.78, 'drView', 0], [9.94, 'drSee', 0.14], [10.1, 'drThW', 0.16], [10.25, 'drTh', 0.12, 'in'], [10.5, 'drTh', 0], [10.9, 'drPk', 0.36]]); nobOnly(a);
}
// KNOCK KNOCK. a.nb: { R the row from the front, K: [when, who], T0 he has gone past, L: when each comes back }
const nobFront = (F, a) => F.living('hero').filter(h => !h.off).sort((p, q) => Math.abs(p.x - a.actor.x) - Math.abs(q.x - a.actor.x));
function nobKnockPlan(F, a) {
  const D = a.move.blows, R = nobFront(F, a), n = R.length, G = n === 1 ? [4] : n === 2 ? [[2, 3], [3, 2]][Math.floor(nobRoll(F, 81) * 2)] : [[2, 1, 2], [1, 2, 2], [2, 2, 1], [1, 3, 1]][Math.floor(nobRoll(F, 81) * 4)], K = [], P = [[0.2, 'slWalk', 0.2]]; let t = 1.8;
  R.forEach((h, i) => { for (let j = 0; j < G[i]; j++) { if (j) t += nobRoll(F, 83 + K.length * 3) < 0.5 ? 0.44 : 0.66; K.push([t, h]); const l = h.kind === 'hero' ? 'l' : ''; P.push([t - (j ? 0.12 : 0.16), 'knW' + l, j ? 0.14 : 0.24], [t, 'knT' + l, 0.08, 'in'], [t + 0.08, 'knT' + l, 0]); } if (i < n - 1) { P.push([t + 0.3, 'slWalk', 0.18], [t + 0.56, 'slWalk', 0]); t += 0.92; } });
  const e = t, N = K.length, S = e + 1.5, B = K.map((k, i) => { const q = K[N - 1 - i], L = S + (e - q[0]); return nobMk(a, D[i === N - 1 ? 1 : 0], L + (i === N - 1 ? 0.3 : 0), q[1]); }); P.push([e + 0.3, 'slWalk', 0.18], [e + 0.95, 'slWalk', 0], [e + 1.15, 'knBk', 0.2]);
  B.forEach((b, i) => { const L = b.L - a.t0; if (i < N - 1) P.push([L - 0.1, 'knAw', 0.12], [L, 'knA', 0.07, 'in'], [L + 0.16, 'knBk', 0.14]); else P.push([L - 0.54, 'knSee', 0.12], [L - 0.2, 'knSnW', 0.2], [L - 0.07, 'knSnW', 0], [L, 'knSn', 0.05, 'in'], [L + 0.2, 'knSn', 0]); });
  a.nb = { id: 'knock', R, K, e }; nobSet(a, B, P);
}
// BORROW YOU. a.nb: { you, A: who is hit with you, first and then, T }
const NBY = { trip: 2.14, grab: 2.62, b: [3.6, 4.5, 5.6, 7.42], go: 7.1 };
function nobBatPlan(F, a) {
  const D = a.move.blows, y = nobYou(F, a.actor) || a.target, O = nobFront(F, a).filter(h => h !== y), A = [O[0] || y, O[O.length - 1] || y], T = NBY.b, B = [nobMk(a, D[0], T[0], A[0]), nobMk(a, D[0], T[1], A[1]), nobMk(a, D[1], T[2], y), ...(O.length ? O : [y]).map((h, i) => nobMk(a, D[2], T[3] + 0.001 * i, h))]; B[1].def.k = 'bat2';
  a.nb = { id: 'bat', R: nobFront(F, a), you: y, A, alone: !O.length }; nobSet(a, B, [[0.2, 'slWalk', 0.2], [1.8, 'slWalk', 0], [2.0, 'byHkW', 0.2], [NBY.trip, 'byHk', 0.1, 'in'], [2.26, 'byHk', 0], [2.5, 'byDn', 0.24], [NBY.grab, 'byDn', 0], [2.95, 'byUp', 0.3], [3.3, 'byBk', 0.3], [3.4, 'byBk', 0], [3.6, 'byA', 0.16, 'in'], [3.72, 'byA', 0], [4.0, 'byUp', 0.26], [4.22, 'byBk2', 0.22], [4.3, 'byBk2', 0], [4.5, 'byB', 0.16, 'in'], [4.64, 'byBf', 0.12, 'out'],
    [5.1, 'byOv', 0.4], [5.42, 'byOv', 0], [5.6, 'byS', 0.16, 'in'], [6.0, 'byS', 0], [6.3, 'byW1', 0.28], [6.7, 'byW2', 0.36], [6.96, 'byW1', 0.24], [NBY.go, 'byGo', 0.12, 'in'], [7.3, 'byGo', 0], [7.6, 'byDust', 0.28]]);
}
// PULL THE RUG. a.nb: { R, w: the two shakes (when he does it, when it gets to each of you), y: the pull, L: and the road again }
function nobRugPlan(F, a) {
  const D = a.move.blows, R = nobFront(F, a), n = R.length, A = [], g = [0.48, 0.44], w = []; let t = 2.95; for (let j = 0; j < 2; j++) { const at = R.map((h, i) => t + g[j] * i); w.push({ t0: t - 0.42, at }); R.forEach((h, i) => A.push(nobMk(a, D[j], at[i], h))); t = at[n - 1] + (j ? 1.5 : 1.15); }
  const y = t, L = y + 0.74; R.forEach((h, i) => A.push(nobMk(a, D[2], L + 0.001 * i, h))); a.nb = { id: 'rug', R, w, y, L, wait: 1.35 }; const s = w.map(q => q.t0);
  nobSet(a, A, [[0.2, 'slWalk', 0.2], [1.5, 'slWalk', 0], [1.72, 'rgDn', 0.22], [2.0, 'rgDn', 0], [2.2, 'rgLift', 0.2], [s[0] - 0.1, 'rgUp', 0.18], [s[0], 'rgWh', 0.1, 'in'], [s[0] + 0.2, 'rgWh', 0], [s[0] + 0.5, 'rgLift', 0.3], [s[1] - 0.32, 'rgLift', 0], [s[1] - 0.1, 'rgUp2', 0.22], [s[1], 'rgWh2', 0.1, 'in'], [s[1] + 0.25, 'rgWh2', 0], [s[1] + 0.6, 'rgLift', 0.35],
    [y - 0.5, 'rgSee', 0.16], [y - 0.1, 'rgYw', 0.3], [y, 'rgY', 0.1, 'in'], [y + 0.36, 'rgYf', 0.26, 'out'], [y + 1.0, 'rgYf', 0]]);
}
Object.assign(MOVES, {
  nobKnock: Object.assign({ name: 'Knock Knock', who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', plan: (F, a) => nobKnockPlan(F, a), lead: [],
    blows: [{ at: 5, input: 'guard', k: 'knock', keys: [[0, 'knA', 0.1]], wt: 6, str: 0.24 }, { at: 8, input: 'guard', end: true, k: 'who', keys: [[0, 'knSn', 0.1]], wt: 13, str: 0.46, big: true }] }, NOB_OFF, { tail: [[0.6, 'knSn', 0], [0.84, 'slStand', 0.24], [0.9, 'slBack', 0.06], [2.9, 'slBack', 0], [3.1, 'turnH0', 0.2], [3.12, 'turnH', 0.02], [3.45, 'idle', 0.33]] }),
  nobBat: Object.assign({ name: 'Borrow You', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', aimAt: nobAimYou, plan: (F, a) => nobBatPlan(F, a), lead: [],
    blows: [{ at: 3.6, input: 'guard', k: 'bat', keys: [[0, 'byA', 0.1]], wt: 8, str: 0.3, body: true }, { at: 5.6, input: 'guard', end: true, k: 'slab', keys: [[0, 'byS', 0.1]], wt: 13, str: 0.42, body: true, big: true }, { at: 7.42, input: 'guard', end: true, crash: 1, k: 'heap', keys: [[0, 'byGo', 0.1]], wt: 12, str: 0.38, body: true, big: true }] }, NOB_OFF, { tail: [[0.5, 'byDust', 0.2], [0.82, 'slStand', 0.24], [0.9, 'slBack', 0.08], [2.9, 'slBack', 0], [3.1, 'turnH0', 0.2], [3.12, 'turnH', 0.02], [3.45, 'idle', 0.33]] }),
  // (and then he shakes it out and lays it flat again, and puts a boot on the corner)
  nobRug: Object.assign({ name: 'Pull the Rug', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', plan: (F, a) => nobRugPlan(F, a), lead: [],
    blows: [{ at: 2.95, input: 'guard', k: 'wave', keys: [[0, 'rgWh', 0.1]], wt: 5, str: 0.2 }, { at: 5, input: 'guard', k: 'wave2', keys: [[0, 'rgWh2', 0.1]], wt: 6, str: 0.24 }, { at: 7, input: 'guard', end: true, crash: 1, k: 'rug', keys: [[0, 'rgYf', 0.1]], wt: 14, str: 0.5, big: true }] }, NOB_OFF, { tail: [[0.2, 'rgYf', 0], [0.42, 'rgFlU', 0.22], [0.62, 'rgFl', 0.12, 'in'], [0.95, 'rgFl', 0], [1.2, 'rgPat', 0.2], [1.34, 'rgPatD', 0.1, 'in'], [1.5, 'rgPatD', 0], [1.75, 'slStand', 0.25], [2.2, 'slStand', 0], [2.3, 'slBack', 0.1], [4.25, 'slBack', 0], [4.45, 'turnH0', 0.2], [4.47, 'turnH', 0.02], [4.8, 'idle', 0.33]], end: 4.85 }),
});
Object.assign(MOVES, {
  nobBorrow: { name: 'Borrow This', who: 'nobody', reach: 27, delay: 1.15, links: true, aimAt: nobAimYou, plan: (F, a) => nobBorrowPlan(F, a), lead: [],
    blows: [{ at: 4.3, input: 'guard', k: 'bw1', keys: [[0, 'bwH1', 0.1]], wt: 3, str: 0.14, body: true }, { at: 4.9, input: 'guard', k: 'bw2', keys: [[0, 'bwH2', 0.1]], wt: 3, str: 0.14, body: true }, { at: 6.4, input: 'guard', k: 'bwE', end: true, keys: [[0, 'bwHc', 0.1]], wt: 15, str: 0.52, body: true, big: true }],
    tail: [], end: 5, stopTail: [], stopEnd: 1.65 },
  nobRoad: { name: 'Down the Road', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, aimAt: nobAimYou, plan: (F, a) => nobRoadPlan(F, a), lead: [],
    blows: [{ at: 3.95, input: 'guard', keys: [[0, 'drRun', 0.1]], wt: 4, str: 0.1, body: true }, { at: 6.2, input: 'guard', end: true, keys: [[0, 'drSw', 0.1]], wt: 12, str: 0.3, body: true }, { at: 7, input: 'guard', keys: [[0, 'drRun', 0.1]], wt: 5, str: 0.12, body: true }, { at: 8.45, input: 'guard', end: true, keys: [[0, 'drHop', 0.1]], wt: 12, str: 0.3, body: true }, { at: 11.1, input: 'guard', end: true, keys: [[0, 'drPk', 0.1]], wt: 18, str: 0.7, body: true, big: true }],
    // (he comes down a moment after you, has you up out of the hole by the collar, and slings you back to where you were standing. And he is home before you've stopped)
    tail: [[0.5, 'drPk', 0], [0.86, 'slLand', 0.1, 'in'], [1.1, 'slStand', 0.24], [1.2, 'slStand', 0], [DR.pick, 'drPick', 0.22], [1.5, 'drPick', 0], [1.76, 'drLift', 0.26, 'out'], [1.88, 'drLift', 0], [1.9, 'drWb', 0.02], [2.03, 'drWb2', 0.13], [DR.sling, 'drFl', 0.12, 'in'], [2.27, 'drFl', 0], [2.42, 'drJp', 0.15, 'out'], [2.92, 'drJp', 0], [3.06, 'drLnd', 0.1, 'in'], [3.2, 'drLnd', 0], [3.48, 'turnH0', 0.28], [3.6, 'turnH0', 0], [3.62, 'turnH', 0.02], [3.95, 'idle', 0.32]], end: 4,
    stopTail: [[0.14, 'slOff', 0.12, 'out'], [0.6, 'slOff', 0], [0.95, 'slOffD', 0.3], [1.35, 'idle', 0.36]], stopEnd: 1.65 },
  nobFlick: {
    name: 'Flick', who: 'nobody', reach: 28, delay: 1.15, links: true, aimAt: nobAimYou, plan: (F, a) => nobFlickPlan(F, a), lead: [],
    blows: [{ at: 4, input: 'guard', end: true, keys: [[0, 'fkGo', 0.05]], wt: 16, str: 0.5, k: 'flick', big: true, body: true }],
    tail: [[0.62, 'fkLook', 0.3], [1.5, 'fkLook', 0], [1.8, 'stopT', 0.3], [2.02, 'turnT', 0.22], [2.04, 'turnB', 0.02], [2.3, 'backT', 0.26], [4.1, 'back', 1.8, 'lin'], [4.3, 'turnH0', 0.2], [4.32, 'turnH', 0.02], [4.65, 'idle', 0.33]], end: 4.7,
    stopTail: [[0.3, 'fkGo', 0], [0.62, 'fkLook', 0.3], [1.3, 'fkLook', 0], [1.66, 'mnOut', 0.36], [1.96, 'idle', 0.3]], stopEnd: 2,
  },
  nobHandful: Object.assign({
    name: 'Handful', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, aimAt: nobAimYou, plan: (F, a) => nobHandfulPlan(F, a), lead: [],
    blows: [{ at: 2.85, input: 'guard', keys: [[0, 'hfEl', 0.1]], wt: 5, str: 0.12, body: true }, { at: 4.6, input: 'guard', end: true, keys: [[0, 'hfUp', 0.1]], wt: 10, str: 0.3, body: true }, { at: 5.75, input: 'guard', end: true, keys: [[0, 'hfKk', 0.1]], wt: 9, str: 0.3, body: true },
      { at: 6.5, input: 'guard', keys: [[0, 'slStep', 0.1]], wt: 3, str: 0.08, body: true }, { at: 8.75, input: 'guard', end: true, keys: [[0, 'hfAx', 0.1]], wt: 10, str: 0.3, body: true }, { at: 9.95, input: 'guard', end: true, keys: [[0, 'hfPalm', 0.1]], wt: 15, str: 0.55, body: true, big: true }],
  }, NOB_OFF, { tail: [[0.2, 'hfPalmD', 0], [0.7, 'hfPalmD', 0], ...NOB_OFF.tail.map(k => [k[0] + 0.8, k[1], k[2], k[3]])], end: NOB_OFF.end + 0.8 }),
});
KITS.nobody2.moves = ['nobFlick', 'nobHandful', 'nobBorrow', 'nobRoad', 'nobKnock', 'nobBat', 'nobRug', 'nobBluff', 'nobMine', 'nobTake'];
// each of them once first (Flick, then your own weapon), and then anything but the last one
KITS.nobody2.ai = (F, u) => {
  const m = u.mem; if (!nobYou(F, u)) nobPick(F, u); if (m.mine) return nobCanTake(m.mine) ? 'nobTake' : 'nobMine'; m.turns = (m.turns || 0) + 1; const Q = ['nobFlick', 'nobBorrow', 'nobKnock', 'nobHandful', 'nobRug', 'nobRoad', 'nobBat'], n = m.n = m.n == null ? 0 : m.n;
  if (n && m.prev !== 'nobBluff' && m.turns > 3 && nobRoll(F, 5) < 0.2) return m.prev = 'nobBluff'; const L = Q.filter(k => k !== m.last); m.n = n + 1; return m.prev = m.last = n < Q.length ? Q[n] : L[Math.floor(nobRoll(F, 9) * L.length)];
};
// ---------------------------------------------------------------- THE SECOND HEAL (plan 51, section 5)
// The blow that would finish him doesn't: he has it between two fingers. F.nobGrab: { t, a (the move it came from), hp (what he had left), b } until he is
// done with you. One fighter's ordinary move stops right there, with them still holding the other end of it; an ultimate or a pair move plays out first, and
// when the smoke is gone he is holding the last of it. Then F.nobFake: { t0, two, a, by, show } (js/foes/nobody2-both.js shows it), and nobForm3.
// Only a hit does it: burning and bleeding leave him on his last bit of health. Fewer than NOB_NEED2 eyes, and he has had enough: he goes down, and walks off.
const NOB_NEED2 = 4, nobLong = m => !!(m.ult || m.pair || m.scene);
function nobForm3(F) { F.nobGrab = null; nobForm2(F, 3); }
// whoever he was holding: their move is over
function nobLetGo(F) { const a = F.nobFake && F.nobFake.a; if (!a || F.act !== a) return; a.nobMine = null; fightEndAction(F); }
{
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    if (u.side !== 'enemy' || !(dmg > 0) || u.down || KITS[u.kind].form !== 2 || KITS[u.kind].art !== 'nobody' || u.hp - dmg > 0) return fh0(F, u, dmg);
    const a = F.act; if (F.nobGrab) { u.hp = 1; return; } if (nobMind(F).v + (a && a.actor.side === 'hero' && nobLong(a.move) ? 1 : 0) < NOB_NEED2) return fh0(F, u, dmg);
    if (!F.nobTick) F.nobGrab = { t: F.t, a, hp: u.hp }; u.hp = 1;
  };
  const fn0 = fightNextTurn; fightNextTurn = function (F) { F.nobTick = true; try { return fn0(F); } finally { F.nobTick = false; } };
  const tf0 = fightTurnFx; fightTurnFx = function (F) { F.nobTick = true; try { return tf0(F); } finally { F.nobTick = false; } };
  const mineOf = G => G.a && G.a.actor.side === 'hero' && !nobLong(G.a.move);
  const em0 = fightEmit; fightEmit = function (F, type, data) { const G = F.nobGrab; if (type === 'land' && G && G.t === F.t && data.act === G.a && mineOf(G)) { data.nobCaught = true; data.dmg = 0; data.finale = data.broke = false; } return em0(F, type, data); };
  const fu1 = fightUpdate; fightUpdate = function (F) {
    const r = fu1(F), G = F.nobGrab; if (!G || F.nobFake || F.over) return r; const a = F.act, one = a && a === G.a && mineOf(G); if (a && !one) return r;
    if (one) { const b = G.b = a.blows[Math.max(0, a.bi - 1)]; if (!a.done) { a.cut = a.done = true; a.endT = b.L + (a.move.cutEnd || a.move.end); a.blows = a.blows.slice(0, a.bi); } }
    F.nobFake = { t0: F.t, go: F.t, two: true, a: one ? a : null, b: G.b, hp: G.hp, by: G.a ? (G.a.actor.side === 'hero' ? G.a.actor : G.a.target) : F.living('hero')[0], show: typeof NobBoth !== 'undefined' ? NobBoth.step : null };
    if (!F.nobFake.show) nobLetGo(F); return r;
  };
}
// FORM 3, for now: both hands out, everything he did with one, and nobody picked out any more. What is on his back comes next (plan 51, section 6)
KITS.nobody3 = Object.assign({}, KITS.nobody2, { form: 3, ai: (F, u) => { const H = F.living('hero').filter(h => !h.off); if (H.length) u.mem.you = H[Math.floor(nobRoll(F, 51) * H.length)]; return KITS.nobody2.ai(F, u); } });
FIGHTS.nobody3 = { name: '???', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'nobody3', x: 440, y: FIGHT_Y }] };
