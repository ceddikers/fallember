'use strict';
// GAMBIT, THREE MOVES AHEAD (Light, round 4): moves, rule and mind (data and engine only). Body: ar-gambit.js, the board and the big pieces: ar-gambit-fx.js, the half and the big move: ar-gambit-up.js, tells, shapes and sounds: ar-gambit-hooks.js, pictures: ar-gambit-art.js. The place: js/fields-arena-board.js. Names start with gmb.
//
// THE RULE: EVERY PIECE HITS THE WAY IT MOVES IN CHESS, AND ONE SQUARE ALWAYS TAKES THE SAME TIME (GMB_SQ). Each of you stands on a square of the board.
//  - She moves the little one with two fingers. The big one comes up out of the board, and the squares it's going over light up one after another, all the way to yours. Then it goes, a square every 0.15 s, and it hits when it's on yours. Count the squares, or follow it.
//  - A rook comes straight, a bishop comes at a slant. A knight jumps: two squares on and one to the side, and every jump takes as long as three squares. The queen goes any way she likes and turns corners.
//  - In the second half there's another board overhead. What goes along that one lets go when it's over you, and it's four squares down.
//  - A whole attack clean and that piece is yours (u.gmP, icon gmbPc). With three of hers taken she's in check, and open.
//
//   gmbRook     Rook                       one, straight at you
//   gmbBishops  Three Bishops              one for each of you, from both sides
//   gmbKnight   Two On and One Across      it lands on one of you and jumps to another
//   gmbPair     Rook and Bishop            one of each
//   gmbQueen    The Queen                  round two corners, and at all three of you
//   gmbHalf     A SECOND BOARD             the half
//   gmbFour     Four Moves                 rook, bishop, knight, rook
//   gmbHands    Both Hands                 one on this board, one on the other, one on this
//   gmbDrop     From the Other Board       a rook, along the one overhead and then down
//   gmbQueens   The Queen, Twice           all three of you, and again
//   gmbLast     CHECK IN THREE             the big move: two rooks, two bishops, a knight twice, and then both boards
//
// a.sf.st: { id, S: [{ k: r b n q, P: [[column, row], ...] every square it stops on or goes over, n: how many squares' time that is, go: when it starts, T: when it hits, up: it's on the board overhead, L: { how many of the first squares are only on the way, for a knight that's already hit somebody } }], H, who, g }
// Columns: 0, 1, 2 are where you stand (210, 262, 314), rows: 0 is yours, 1 the one behind it, and so on away from you
// u.axP: 0 one board, 1 two, 2 there's only a bit of it left
const GMB_X = 470, GMB_SQ = 0.15, GMB_UP = 4, gmbCol = u => Math.round(((u && u.x != null ? u.x : 262) - 210) / 52);
// ---------------------------------------------------------------- the ways they go. Every one gives the squares from where it starts to where it hits
const gmbRookP = (c, n, side) => Array.from({ length: n + 1 }, (_, i) => (side ? [c - (n - i), 0] : [c, n - i]));
const gmbBishP = (c, n, s) => Array.from({ length: n + 1 }, (_, i) => [c + s * (n - i), n - i]);
// jumps, back from where it's going to land. h: how many
function gmbKnigP(c, h, s) { const L = [[c, 0]]; for (let i = 0; i < h; i++) { const [a, b] = L[0], q = i % 2 ? -s : s; L.unshift(i % 3 === 2 ? [a + 2 * q, b + 1] : [a + q, b + 2]); } return L; }
// from somebody's square to somebody else's: one apart takes three jumps, two apart takes two
const gmbKnigTo = (a, b) => { const d = Math.sign(b - a) || 1; return Math.abs(b - a) === 2 ? [[a, 0], [a + d, 2], [b, 0]] : a === b ? [[a, 0], [a + 1, 2], [a, 0]] : [[a, 0], [b, 2], [a - d, 1], [b, 0]]; };
// the queen: corners [[c, r], ...], filled in
function gmbLine(K) { const L = [K[0]]; for (let i = 1; i < K.length; i++) { const [a, b] = K[i - 1], [c, d] = K[i], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let j = 1; j <= n; j++) L.push([a + (c - a) * j / n, b + (d - b) * j / n]); } return L; }
const gmbN = (k, P) => (k === 'n' ? 3 : 1) * (P.length - 1);
const GMB_QW = [[[6, 5], [4, 3], [1, 3], [1, 0]], [[-3, 4], [0, 4], [1, 3], [1, 0]], [[1, 7], [1, 4], [3, 2], [1, 0]], [[5, 6], [1, 6], [1, 0]]];
// ---------------------------------------------------------------- how far off they start, and how many squares' time apart they hit
const GMB_BT = {
  gmbRook: [[6], [8], [4], [7]], gmbBishops: [[[5, 1], [4, -1, 4], [6, 1, 5]], [[7, -1], [5, 1, 5], [3, -1, 3]], [[4, 1], [7, -1, 6], [5, 1, 4]]], gmbKnight: [[2], [3], [1]], gmbPair: [['r', 5, 'b', 6, 4], ['b', 7, 'r', 4, 3], ['r', 8, 'b', 4, 6]], gmbQueen: [[0], [1], [2], [3]],
  gmbFour: [[['r', 5], ['b', 4, 4], ['n', 1, 5], ['r', 6, 3]], [['b', 6], ['r', 4, 3], ['r', 7, 4], ['n', 2, 6]], [['n', 2], ['b', 5, 4], ['r', 4, 3], ['b', 7, 5]]], gmbHands: [[['r', 6], ['b', 3, 5, 1], ['n', 2, 6]], [['b', 3, 0, 1], ['n', 1, 4], ['r', 2, 6, 1]], [['n', 2], ['r', 3, 5, 1], ['b', 5, 4]]], gmbDrop: [[3], [5], [2]], gmbQueens: [[0, 3], [3, 2], [1, 3]],
};
const GMB_HALF = { up: 0.8, snap: 1.5, light: 1.55, on: 2.0, end: 4.6 };
// CHECK IN THREE. show: she puts the three of them up in the air, path: and all their squares light up, T: when they hit, up: she's on the other board, dark: the squares start going out from the edges, one round of them every beat, last: and the boards meet
const GMB_ULT = { show: 0.8, path: 1.3, rise: 3.7, T: [5.2, 5.7, 6.8, 7.3, 8.4, 9.3], up: 10.1, dark: 11.0, beat: 0.425, last: 14.4, end: 5.6 };
const gmbIs = u => !!u && u.kind === 'arGambit', gmbOf = F => F && F.units.find(gmbIs);
// one piece: which, its squares, when it hits. up: along the other board, and then down
const gmbPc = (k, P, T, o = {}) => { const n = gmbN(k, P) + (o.up ? GMB_UP : 0); return Object.assign({ k, P, n, T, go: T - n * GMB_SQ }, o); };
const gmbWayTo = (k, n, c, i, up) => (k === 'r' ? (up ? gmbRookP(c, n) : gmbRookP(c, n, c === 0 && n < 5 && i % 2 === 0)) : k === 'b' ? gmbBishP(c, n, i % 2 ? -1 : 1) : gmbKnigP(c, n, c > 1 ? -1 : i % 2 ? -1 : 1));
// ---------------------------------------------------------------- the plans. There's always 1.25 s before anything moves, and nothing hits before 2.0
const gmbWay = (F, u, k) => axmWay(F, u, k, GMB_BT[k]), gmbFirst = n => Math.max(2.0, 1.25 + n * GMB_SQ);
function gmbSet(F, a, id, S, W, o) { axmSet(F, a, S.map((s, i) => axmB(a, s.T, W[i], i, Object.assign({ gmK: s.k, gmU: !!s.up }, typeof o === 'function' ? o(i) : o))), { id, S, H: S.map(s => s.T), g: W[0] }); }
// a row of them: [which, how far, how many squares after the one before, overhead]
function gmbRow(F, a, id, L, W, o) { const N = L.map(([k, n, , up], i) => { const P = gmbWayTo(k, n, gmbCol(W[i]), i, up); return { P, n: gmbN(k, P) + (up ? GMB_UP : 0) }; }), off = [0]; for (let i = 1; i < L.length; i++) off.push(off[i - 1] + (L[i][2] || 3) * GMB_SQ); const T0 = Math.max(2.0, ...N.map((q, i) => 1.25 + q.n * GMB_SQ - off[i])); gmbSet(F, a, id, L.map(([k, , , up], i) => gmbPc(k, N[i].P, T0 + off[i], { up: !!up })), W, o); }
const gmbRookPlan = (F, a, u) => gmbRow(F, a, 'rook', [['r', gmbWay(F, u, 'gmbRook')[0]]], [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const gmbBishopsPlan = (F, a, u) => { const L = gmbWay(F, u, 'gmbBishops'), W = axmEach(F, 3), off = [0]; for (let i = 1; i < 3; i++) off.push(off[i - 1] + L[i][2] * GMB_SQ); const T0 = Math.max(2.0, ...L.map(([n], i) => 1.25 + n * GMB_SQ - off[i])); gmbSet(F, a, 'bishops', L.map(([n, s], i) => gmbPc('b', gmbBishP(gmbCol(W[i]), n, s), T0 + off[i])), W, i => ({ big: i === 2 })); };
function gmbKnightPlan(F, a, u) { const [h] = gmbWay(F, u, 'gmbKnight'), W = axmWho(F, a, 2), c = gmbCol(W[0]), d = gmbCol(W[1]), P = gmbKnigP(c, h, c > 1 ? -1 : 1), Q = gmbKnigTo(c, d), T = gmbFirst(3 * h); gmbSet(F, a, 'knight', [gmbPc('n', P, T, { on: 1 }), gmbPc('n', Q, T + 3 * (Q.length - 1) * GMB_SQ, { from: 1 })], W, i => ({ big: i === 1 })); }
const gmbPairPlan = (F, a, u) => { const [k, n, k2, n2, o] = gmbWay(F, u, 'gmbPair'); gmbRow(F, a, 'pair', [[k, n], [k2, n2, o]], axmWho(F, a, 2), i => ({ big: i === 1 })); };
function gmbAll(F, a, id, S, str) { axmSet(F, a, [].concat(...S.map((s, i) => rfeAll(F, a, s.T, { wt: 18, str, ranged: true, big: i === S.length - 1, gmK: s.k }))), { id, S, H: S.map(s => s.T) }); }
const gmbQueenPlan = (F, a, u) => { const P = gmbLine(GMB_QW[gmbWay(F, u, 'gmbQueen')[0]]); gmbAll(F, a, 'queen', [gmbPc('q', P, gmbFirst(P.length - 1))], AXM_STR.one * 0.97); };
const gmbQueensPlan = (F, a, u) => { const [w, r] = gmbWay(F, u, 'gmbQueens'), P = gmbLine(GMB_QW[w]), Q = gmbLine(r > 2 ? [[1, 0], [4, 3], [1, 3], [1, 0]] : [[1, 0], [3, 2], [1, 2], [1, 0]]), T = gmbFirst(P.length - 1); gmbAll(F, a, 'queens', [gmbPc('q', P, T, { on: 1 }), gmbPc('q', Q, T + (Q.length - 1) * GMB_SQ, { from: 1 })], AXM_STR.few); };
const gmbFourPlan = (F, a, u) => gmbRow(F, a, 'four', gmbWay(F, u, 'gmbFour'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const gmbHandsPlan = (F, a, u) => gmbRow(F, a, 'hands', gmbWay(F, u, 'gmbHands'), axmEach(F, 3), i => ({ big: i === 2 }));
const gmbDropPlan = (F, a, u) => gmbRow(F, a, 'drop', [['r', gmbWay(F, u, 'gmbDrop')[0], 0, 1]], [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
// the big move: rook, rook, bishop, bishop, and one knight on somebody at the edge and then on whoever's at the other edge
function gmbLastPlan(F, a) {
  const U = GMB_ULT, H = F.living('hero').slice().sort((p, q) => gmbCol(p) - gmbCol(q)), W = axmWho(F, a, 4), A = H[0], B = H[H.length - 1], K = F.rng() < 0.5 ? [A, B] : [B, A], C = W.map(gmbCol), k0 = gmbCol(K[0]), k1 = gmbCol(K[1]), two = Math.abs(k1 - k0) === 1 ? [[k0, 0], [k1 + Math.sign(k1 - k0), 2], [k1, 0]] : gmbKnigTo(k0, k1);
  const S = [gmbPc('r', gmbRookP(C[0], 7), U.T[0]), gmbPc('r', gmbRookP(C[1], 7), U.T[1]), gmbPc('b', gmbBishP(C[2], 6, 1), U.T[2]), gmbPc('b', gmbBishP(C[3], 6, -1), U.T[3]), gmbPc('n', gmbKnigP(k0, 3, k0 > 1 ? -1 : 1), U.T[4], { on: 1 }), gmbPc('n', two, U.T[5], { from: 1 })];
  axmSet(F, a, S.map((s, i) => axmB(a, s.T, i < 4 ? W[i] : K[i - 4], i, { wt: 12, str: AXM_STR.up, gmK: s.k })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, gmZ: true })), { id: 'last', S, H: U.T });
}
// ---------------------------------------------------------------- the mind
function gmbNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.gmU = (m.gmU || 0) + 1; id = m.gmU === 1 ? 'gmbDrop' : m.gmU === 2 ? 'gmbFour' : m.gmU === 3 ? 'gmbQueens' : sfkPick(F, u, [['gmbFour', 2.7], ['gmbHands', 2.6], ['gmbDrop', 2.2], ['gmbQueens', 2.2], ['gmbKnight', 1.6], ['gmbBishops', 1.4]]); }
  else { m.gmN = (m.gmN || 0) + 1; id = m.gmN === 1 ? 'gmbRook' : m.gmN === 2 ? 'gmbBishops' : m.gmN === 3 ? 'gmbKnight' : sfkPick(F, u, [['gmbRook', 1.8], ['gmbBishops', 2.4], ['gmbKnight', 2.5], ['gmbPair', 2.3], ['gmbQueen', 2.2]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arGambit', {
    gmbRook: ['Rook', gmbRookPlan, { end: 1.9 }], gmbBishops: ['Three Bishops', gmbBishopsPlan, { row: true, end: 1.8 }], gmbKnight: ['Two On and One Across', gmbKnightPlan, { end: 1.9 }], gmbPair: ['Rook and Bishop', gmbPairPlan, { end: 1.8 }], gmbQueen: ['The Queen', gmbQueenPlan, { end: 2.0 }],
    gmbFour: ['Four Moves', gmbFourPlan, { row: true, end: 1.8 }], gmbHands: ['Both Hands', gmbHandsPlan, { row: true, end: 1.8 }], gmbDrop: ['From the Other Board', gmbDropPlan, { end: 2.0 }], gmbQueens: ['The Queen, Twice', gmbQueensPlan, { end: 2.0 }], gmbLast: ['CHECK IN THREE', gmbLastPlan, { row: true, delay: 1.2, end: GMB_ULT.end }],
  });
  MOVES.gmbHalf = axmBare('arGambit', 'A SECOND BOARD', GMB_HALF.end, 'half');
  arEnemy('arGambit', {
    name: 'Gambit, Three Moves Ahead', hp: 92000, str: 114, spd: 47, def: 26, res: 30, stagger: 98, weak: ['storm'], resist: ['fire'], x: GMB_X, row: true, half: 'gmbHalf', big: 'gmbLast', bigAt: 0.22, late: ['gmbFour', 'gmbHands', 'gmbDrop', 'gmbQueens', 'gmbLast'],
    moves: ALL, drill: ALL, say: 'She moves a little chess piece, and the one as big as a house does the same. The squares it\'s going over light up first. A rook comes straight, a bishop comes at a slant, and a knight jumps two squares on and one across. Every square takes the same time, and a jump takes as long as three. It hits when it\'s on your square. Every whole attack you get through clean takes a piece off her. With three gone she\'s in check, and open.',
    ai: gmbNext, set: (F, u) => { u.mem.gmN = 3; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'gmbLast') axmLost(F, a, b, 'gmZ', GMB_ULT.T.map(t => t + 0.4)); if (b.def.gmZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^gmb/.test(a.id)) return; if (a.id === 'gmbHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) { const S = a.sf && a.sf.st && a.sf.st.S; u.gmL = S ? S[S.length - 1].k : 'p'; axmCount(F, u, 'gmP', 3, 'gmbTake', 'check'); } },
    shut: (F, u) => { u.gmP = 0; },
    stat: (F, u, add) => add('gmbPc', u.gmP || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.gmP || 0) === 2 ? -6 : 0),
    kit: { pickY: 58, bossy: true, arLateM: ['gmbFour', 'gmbHands', 'gmbDrop', 'gmbQueens', 'gmbLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = gmbOf(F); if (u) { u.axP = 0; u.gmP = 0; } return F; };
  KITS.arGambit.arCard = 'low'; KITS.arGambit.arDef = def => { def.arRow = true; };
  arFights('arGambit', 'arboard');
  sfkGloss([{ id: 'gmbPc', name: 'Pieces Taken', icon: 'gmbPc', short: 'Get through a whole attack clean and you take the piece she used.', full: 'Block or dodge every hit of an attack clean and you take the piece Gambit used for it. When you\'ve taken three she\'s in check, and she\'s open until her next turn.' }]);
});
