'use strict';
// THE STILT WALKER's body (moves: stiltwalker-moves.js; effects: stiltwalker-fx.js). Plan 46, section 7.1; the look approved
// 2026-12-13 (tools/emberhills-concept.js, docs/look/foes/common46/emberhills-looks.png), taken apart here so they can walk.
//
// One of the ash people: the clay mask, the hood and shoulders of dragon scale, a burnt coat whose two tails hang nearly to the
// floor. Two stilts wrapped in wet cloth, an iron shoe on each, red hot. The same small person is under the coat all along: when
// the stilts are gone that is all that's left, with far too much coat.
//
// Pose channels (x+ toward the party, y up from the floor for the feet, down for the hands):
//   n        how many stilts (2, 1, 0). The near one, A, breaks first; B is the one that's left
//   hip bx   the hips' height, and how far they're off to one side      air   all of it off the floor
//   tor tip  the back from upright, forward, degrees; the head on top of that
//   Ax Ay Bx By   each stilt's shoe, or that bare foot once its stilt is gone
//   rHx rHy lHx lHy   the near and the far hand, from the shoulders     wa  which way the near hand's tool points (0 the party, 90 down)
//   rk sp    the coal rake, or the broken half of a stilt, in the near hand      pc  a piece of stilt in each hand
//   ro rx ry wh wt   the shoe on its own cloth: out, where it is, whirled overhead, the turn it's at
//   tk ox up  A's shoe (or the shoe on the cloth) put to where it's going (state() says where), off it by this much
//   fg sw fe  hung off the stilt by the hands like a flag: how far, the turn round it (0 toward the party, 90 to us), the feet's droop
//   go       walking, hopping or running, whichever they have the legs for      ck  how far gone the stilt is that's next to break

const STW_LEN = 61, STW_TOP = 17, STW_ARM = 23.5;          // a stilt from the floor to the strap, and past it; an arm
const STWK = { hip: 80, sh: 17, pal: { h: '#0d0a0c', H: '#201a1e', J: '#3a3036', K: '#75645f', m: '#4a3428', M: '#8a6248', N: '#c8a080', W: '#f0d8b8', x: '#6a4a36', e: '#050304' },
  ramps: {
    coat: ['#0b090b', '#1c171a', '#322a2d', '#5e5050'], coatF: ['#070607', '#120f11', '#201a1c', '#3a3132'], wrap: ['#2c221c', '#5c4a3c', '#9c8468', '#dcc8a4'], wrapF: ['#1e1713', '#3c3028', '#665441', '#947c60'],
    wood: ['#100a07', '#2c1d13', '#553a24', '#95704a'], woodF: ['#0a0705', '#1c130d', '#372618', '#5c4430'], split: ['#6a4a2c', '#a87c4c', '#d8b078', '#f8dca8'], iron: ['#0b0b0e', '#24242b', '#474852', '#9496a2'], hot: ['#8a1c06', '#e0500c', '#ffa030', '#fff0b0'],
    skin: ['#20100e', '#4a2c24', '#7c5040', '#b08468'],
  } };
const STW_HEAD = ['................', '......hhhhh.....', '....hhJHKJHhh...', '...hJHKJHHJHHh..', '..hKHHJHHhhhhhh.', '.hJHKJHhMNNNWWm.', 'hKJHHJhMNNNNNNWm', 'hHJKHJhMNNNNNNNm', 'hJHHKHheeeeNeeem', '.hKJHJhMNNNNNNNm', '.hHJHhMNNxxNNNm.', '.hKJHhMMNNNNNMm.', '..hJHhhMMNNNMm..', '..hhKJHhmmMmm...', '...hhhhhhhhh....', '................'];
// shouting: the mouth a black hole in the clay
const STW_SHOUT = STW_HEAD.map((r, i) => (i === 10 ? '.hHJHhMNeeeNNm..' : i === 11 ? '.hKJHhMMeeeNMm..' : i === 9 ? '.hKJHJhMNeeNNNNm' : r));

// ---------------------------------------------------------------- the pieces
// a stilt from its shoe f to its top t. o.ck: how worn through it is
function stwStilt(f, t, R, far, o = {}) {
  const a = Math.atan2(t.y - f.y, t.x - f.x) / D2R, L = Math.hypot(t.x - f.x, t.y - f.y), u = castAt(f, a), W = far ? R.woodF : R.wood, C = far ? R.wrapF : R.wrap, m = Math.min(L * 0.7, 55);
  prPart(); prCap(u(0), u(L), 2, 1.8, W); prLine(u(6, -1), u(L - 2, -0.9), W.h, true);
  if (m > 16) {
    prPart(); prChain([u(12), u(lerp(12, m, 0.4)), u(lerp(12, m, 0.8)), u(m)], [2.8, 3.2, 3, 2.2], C);
    for (let k = 12; k < m; k += 3.6) prLine(u(k, -3.4), u(k + 2.6, 3.4), C.d, true); for (let k = 14; k < m; k += 7.2) prLine(u(k, -2.4), u(k + 1.2, -0.4), C.h, true);
    const q = ntCurve(u(m - 1, 1), 100, 5, 3, 0.8, 0.3, o.wav || 0); prPart(); prChain(q, [1.2, 1.1, 1, 0.8, 0.5], C);          // (the loose end of it)
  }
  // (worn through: the cloth cut open, the wood showing pale and splitting)
  if (o.ck > 0.02) {
    const K = m * 0.62, n = Math.ceil(o.ck * 7), w = 2 + 2.6 * o.ck;
    for (let i = 0; i < n; i++) { const k = K + [0, -3, 4, -7, 8, 2, -11][i], s = i % 2 ? 1 : -1; for (let j = -w; j <= w; j += 0.5) prLine(u(k + j * 0.5 * s, j), u(k + j * 0.5 * s + (Math.abs(j) < w * 0.6 ? 1.4 : 0.4), j), Math.abs(j) < w * 0.5 ? R.split.l : R.split.d, true); prLine(u(k + s, -w * 0.4), u(k - s, w * 0.5), R.wood.d, true); }
    if (o.ck > 0.5) { prPart(); prNoRim(); const q = ntCurve(u(K, 2), 95, 5, 3.4, 0.8, 0.4, 2 + (o.wav || 0)); prChain(q, [1.3, 1.2, 1, 0.8, 0.5], C); for (const s of [-1, 1]) prLine(u(K + 2 * s, 2.4 * s), u(K + 5 * s, 5 * s), R.split.h); }
  }
  stwShoe(u, R, o.seed || 0);
  return u;
}
// the iron shoe, its sole red hot. u: along the stilt it's on
function stwShoe(u, R, s = 0) {
  prPart(); prPoly([u(12, -2.6), u(12, 2.6), u(6, 3.4), u(0, 6.6), u(-3.4, 7), u(-1.6, 2.6), u(-3.4, 0), u(-1.6, -2.6), u(-3.4, -7), u(0, -6.6), u(6, -3.4)], R.iron, 0.7);
  for (let k = -4; k < 6; k += 0.5) for (let j = -7; j <= 7; j += 0.5) if (k < 2.6 + Math.sin(j * 1.1 + s) * 1.2) prLine(u(k, j), u(k, j), R.hot[k < -1 ? 'h' : k < 0.8 ? 'l' : 'm'], true); prLine(u(12, -2.4), u(12, 2.4), R.iron.h, true);
}
// a tail of the coat: long, torn, along P; w: its widths; its end still alight in two places
function stwTail(P, w, W, s, hot) {
  const n = P.length, A = [], B = [];
  for (let i = 0; i < n; i++) { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], l = Math.hypot(r.x - q.x, r.y - q.y) || 1, nx = -(r.y - q.y) / l, ny = (r.x - q.x) / l, t = i / (n - 1), j = t > 0.35 ? (hash2(i, s, 3) - 0.5) * 3.4 * t : 0; A.push({ x: P[i].x + nx * (w[i] + j), y: P[i].y + ny * (w[i] + j) }); B.unshift({ x: P[i].x - nx * (w[i] - j), y: P[i].y - ny * (w[i] - j) }); }
  const e = P[n - 1], d = P[n - 2], l = Math.hypot(e.x - d.x, e.y - d.y) || 1, ux = (e.x - d.x) / l, uy = (e.y - d.y) / l, at = (k, j) => ({ x: e.x + ux * k - uy * j, y: e.y + uy * k + ux * j }), an = Math.atan2(P[3].y - P[0].y, P[3].x - P[0].x);
  prPart(); prPoly([...A, at(4, 2.5), at(-2, 0.5), at(5, -2), at(0, -3.5), ...B], W, 0.9); prStrokes(W, (x, y) => an - 0.1 * Math.sin(y * 0.06 + s), { len: 15, wid: 1, seed: s, clump: 0.2 });
  for (const q of [at(3, 2.4), at(4, -2)]) { prDot(q, hot.l); prDot(ntOff(q, 0, -1), hot.m); }
}
function stwScales(R) { for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const X0 = x + PR.ox + 400, Y0 = y + PR.oy + 400, row = Math.floor(Y0 / 3), X = X0 + (row & 1 ? 2 : 0), fx = X % 4, fy = Y0 % 3, b = [R.d, R.m, R.l, R.h].indexOf(PR.col[i]); if (b < 0) continue; PR.col[i] = [R.d, R.m, R.l, R.h][fy === 2 || fx === 0 ? 0 : clamp(b + (fy === 0 && fx === 2 ? 1 : 0), 1, 3)]; } }
function stwArm(s, e, h, R, far) {
  const W = far ? R.coatF : R.coat, C = far ? R.wrapF : R.wrap;
  prPart(); prCap(s, e, 3, 2.4, W); prPart(); prCap(e, h, 2.2, 1.8, C); for (const k of [0.2, 0.45, 0.7, 0.92]) { const q = ntMix(e, h, k); prLine(ntOff(q, -2, -1.6), ntOff(q, 1.6, 1.8), C.d, true); }
  prPart(); prEll(h, 2.4, 2.2, C); prDot(ntOff(h, -0.6, -1), C.h);
}
// the coal rake: a short handle, a hook of three teeth, hot at the points
const STW_RAKE = 27;
function stwRake(h, ang, R) {
  const u = castAt(h, ang); prPart(); prCap(u(-8), u(22), 1.2, 1.1, R.wood); prLine(u(-6, -0.7), u(20, -0.7), R.wood.h, true); prPart(); prCap(u(22, -5.5), u(22, 5.5), 1.4, 1.4, R.iron); prLine(u(21.4, -5), u(21.4, 5), R.iron.h, true);
  for (const k of [-5.4, 0, 5.4]) { prPart(); prChain([u(22, k), u(25.5, k + 1), u(27, k + 4.5)], [1.1, 1, 0.7], R.iron); prDot(u(27, k + 4.5), R.hot.l); prDot(u(26.6, k + 3.4), R.hot.m); }
}
// the top half of a broken stilt, split to a point: from the butt behind the hand to the point in front of it
const STW_SPEAR = 34;
function stwSpear(h, ang, R) {
  const u = castAt(h, ang), N = STW_SPEAR; prPart(); prCap(u(-16), u(N - 12), 1.9, 1.8, R.wood); prLine(u(-14, -1), u(N - 13, -0.9), R.wood.h, true);
  prPart(); prPoly([u(N - 13, -2.2), u(N - 3, -0.8), u(N, 0.2), u(N - 6, 0.6), u(N - 3.5, 2.4), u(N - 13, 2.2)], R.split, 0.6); prLine(u(N - 12, -1), u(N - 2, -0.4), R.split.h, true);
  prPart(); prChain([u(7), u(12), u(17)], [2.6, 3, 2.3], R.wrap); for (let k = 7; k < 17; k += 3.4) prLine(u(k, -3), u(k + 2.4, 3), R.wrap.d, true);
  const q = ntCurve(u(8, 2), 96, 5, 3, 0.8, 0.3, ang * 0.1); prPart(); prChain(q, [1.2, 1.1, 1, 0.8, 0.5], R.wrap);
}

// ---------------------------------------------------------------- poses
const STW_BASE = { adv: 0, bk: 0, fl: 1, n: 2, hip: 80, bx: 0, air: 0, tor: 12, tip: 2, Ax: 27, Ay: 0, Bx: -27, By: 0, rHx: -17, rHy: 19, lHx: 18, lHy: 4, wa: 140, rk: 1, sp: 0, pc: 0, ro: 0, rx: 20, ry: -2, wh: 0, wt: 0, tk: 0, ox: 0, up: 0, fg: 0, sw: -540, fe: 12,
  go: 0, ck: 0, sho: 0, wav: 0, clk: 0 };
const stwP = (o, from = STW_BASE) => Object.assign({}, from, o);
const STW_POSES = (function () {
  const P = { idle: stwP({}) }; P.home = P.idle;
  // ---- Stride. Leans into it, two steps you could drive a cart under, and the third leg goes right up
  P.stLean = stwP({ go: 1, tor: 20, tip: -4, lHx: 20, lHy: -6, rHx: -19, rHy: 10, wa: 170 });
  P.stWalk = stwP({ adv: 1, go: 1, tor: 15, tip: -2, lHx: 20, lHy: -4, rHx: -20, rHy: 6, wa: 180 });
  P.stW1 = stwP({ adv: 4 / 15 }, P.stWalk); P.stW2 = stwP({ adv: 8 / 15 }, P.stWalk); P.stW3 = stwP({ adv: 0.8 }, P.stWalk);
  P.stLift = stwP({ adv: 1, bx: -6, hip: 79, tor: -6, tip: 6, Ax: 44, Ay: 40, Bx: -14, rHx: -20, rHy: -6, wa: 196, lHx: 21, lHy: -6 });
  P.stHigh = stwP({ bx: -9, hip: 80, tor: -22, tip: 22, Ax: 64, Ay: 102, rHx: -20, rHy: -13, wa: 214, lHx: 12, lHy: -20 }, P.stLift);
  P.stStamp = stwP({ bx: 9, hip: 73, tor: 24, tip: 14, tk: 1, Ax: 66, Ay: 24, rHx: -21, rHy: -10, wa: 205, lHx: -8, lHy: -21 }, P.stLift);
  P.stStampF = stwP({ up: -5, ox: 2, hip: 71, bx: 11, tor: 30, tip: 18, rHy: -5, lHx: -14, lHy: -17 }, P.stStamp);
  P.stOff = stwP({ adv: 1, bx: -4, hip: 79, tor: 2, tip: 10, Ax: 46, Ay: 34, Bx: -18, lHx: 20, lHy: -8, rHx: -20, rHy: 4, wa: 170 });
  P.stBack = stwP({ adv: 1, go: 1, tor: 8 });
  P.stHome = stwP({ adv: 0, go: 1, tor: 2, tip: 8, lHx: 20, lHy: 0, rHx: -19, rHy: 8, wa: 172 });
  P.stH1 = stwP({ adv: 0.75 }, P.stHome); P.stH2 = stwP({ adv: 0.5 }, P.stHome); P.stH3 = stwP({ adv: 0.25 }, P.stHome);
  // ---- Rake Coals. The stilts slide out, and down they come from the waist till the mask is at your height
  P.stSplay = stwP({ Ax: 40, Bx: -42, hip: 71, tor: 34, tip: 10, rHx: 6, rHy: 22, wa: 100, lHx: 4, lHy: 22 });
  P.stBend = stwP({ Ax: 52, Bx: -54, hip: 55, bx: 2, tor: 116, tip: -58, rHx: 8, rHy: 19, wa: 62, lHx: 22, lHy: 2 });
  P.stReach = stwP({ bx: 8, tor: 110, tip: -50, rHx: 19, rHy: 13, wa: 44, lHx: 18, lHy: 12 }, P.stBend);
  P.stDraw = stwP({ bx: -10, tor: 122, tip: -50, rHx: -8, rHy: 21, wa: 78, lHx: 20, lHy: 8 }, P.stBend);
  P.stFling = stwP({ bx: 6, hip: 60, tor: 72, tip: -34, rHx: 23, rHy: -4, wa: -24, lHx: -14, lHy: 18 }, P.stBend);
  P.stWatch = stwP({ Ax: 34, Bx: -36, hip: 75, tor: 22, tip: 8, rHx: 12, rHy: 16, wa: 120, lHx: 10, lHy: 18 });
  // ---- on the one that's left
  P.soIdle = stwP({ n: 1, hip: 78, Bx: 3, Ax: 12, Ay: 57, tor: 10, tip: 2, rHx: 12, rHy: 14, wa: 24, rk: 0, sp: 1, lHx: -20, lHy: -4 });
  P.soCrouch = stwP({ hip: 71, tor: 28, tip: -6, rHx: 4, rHy: 18, wa: 30, lHx: -19, lHy: 6, Ax: 8, Ay: 52 }, P.soIdle);
  P.soHop = stwP({ adv: 1, go: 1, tor: 20, tip: -4, rHx: 12, rHy: 12, wa: 10, lHx: -18, lHy: -10 }, P.soIdle);
  P.soPlant = stwP({ adv: 1, Bx: 13, bx: -4, hip: 74, tor: 24, tip: -4, rHx: 15, rHy: 0, lHx: 16, lHy: 6, sw: -540, fe: 8 }, P.soIdle);
  P.soSwA = stwP({ fg: 1, sw: -360, fe: 4 }, P.soPlant); P.soSwB = stwP({ fg: 1, sw: -180, fe: 4 }, P.soPlant);
  P.soKick = stwP({ fg: 1, sw: 0, fe: 34 }, P.soPlant); P.soSwC = stwP({ fg: 1, sw: 150, fe: 14 }, P.soPlant);
  P.soDraw = stwP({ adv: 1, fg: 0, sw: 180, Bx: 8, bx: -7, hip: 76, tor: -12, tip: 16, rHx: -19, rHy: 2, wa: 34, lHx: 19, lHy: 4, Ax: 2, Ay: 60 }, P.soIdle);
  P.soStab = stwP({ Bx: 10, bx: 20, hip: 71, tor: 40, tip: -8, rHx: 20, rHy: 12, wa: 38, lHx: -20, lHy: -10, Ax: -4, Ay: 66 }, P.soDraw);
  P.soPull = stwP({ adv: 1, tor: 4, tip: 4, bx: 2, rHx: 2, rHy: 18 }, P.soIdle);
  P.soBack = stwP({ adv: 0, go: 1, tor: 2, tip: 6, lHx: -18, lHy: -8 }, P.soIdle);
  P.soSquat = stwP({ hip: 67, bx: 4, tor: 34, tip: -10, rHx: -12, rHy: 18, wa: 60, lHx: -19, lHy: 10, Ax: 10, Ay: 46 }, P.soIdle);
  P.soUp = stwP({ adv: 0.16, air: 22, hip: 82, tor: -4, tip: -12, rHx: 6, rHy: -22, wa: -50, lHx: -10, lHy: -21, Ax: 4, Ay: 58 }, P.soIdle);
  P.soTop = stwP({ adv: 0.62, air: 84, hip: 74, tor: 20, tip: 22, rHx: 10, rHy: -20, wa: -30, lHx: -18, lHy: -14, Ax: 12, Ay: 54, Bx: 0 }, P.soIdle);
  P.soDown = stwP({ adv: 1, air: 40, hip: 80, tor: 4, tip: 18, rHx: 14, rHy: -18, wa: -20, lHx: -16, lHy: -17, Ax: 6, Ay: 60, Bx: 0 }, P.soIdle);
  P.soDownS = stwP({ air: 34, hip: 67, tor: 18, rHy: -10, lHy: -8 }, P.soDown);
  P.soTopB = stwP({ adv: 0.55, air: 70, tor: 6, tip: 8 }, P.soTop);
  P.soLandB = stwP({ hip: 67, tor: 30, tip: -4, lHx: -20, lHy: 2, rHx: 8, rHy: 16, wa: 30 }, P.soIdle);
  // ---- no stilts
  P.sgIdle = stwP({ n: 0, hip: 22, Ax: 6, Bx: -6, tor: 14, tip: 0, rHx: 8, rHy: 14, wa: -30, lHx: 12, lHy: 10 });
  P.sgShout = stwP({ hip: 23, tor: -16, tip: -10, rHx: -12, rHy: -19, wa: -120, lHx: 16, lHy: -14, sho: 1 }, P.sgIdle);
  P.sgRun = stwP({ adv: 1, go: 1, tor: 22, tip: -8, rHx: -8, rHy: -21, wa: -125, lHx: 18, lHy: 0, sho: 1 }, P.sgIdle);
  P.sgUpA = stwP({ adv: 1, hip: 24, tor: -14, tip: 8, Ax: 9, Ay: 11, Bx: -2, rHx: -10, rHy: -21, wa: -118, lHx: 14, lHy: -12, sho: 1 }, P.sgIdle);
  P.sgHitA = stwP({ hip: 18, tor: 40, tip: -6, Ax: 10, Ay: 0, Bx: -6, By: 9, rHx: 19, rHy: 11, wa: 34, lHx: -16, lHy: -8 }, P.sgUpA);
  P.sgUpB = stwP({ hip: 24, Ax: 2, Ay: 0, Bx: 4, By: 12, rHx: -6, rHy: -22, wa: -105 }, P.sgUpA);
  P.sgHitB = stwP({ Ax: -4, Ay: 9, Bx: 9, By: 0, rHx: 20, rHy: 8, wa: 28 }, P.sgHitA);
  P.sgUpC = stwP({ air: 17, hip: 23, tor: -20, tip: 12, Ax: 6, Ay: 7, Bx: -3, By: 9, rHx: -4, rHy: -22, wa: -128, lHx: -1, lHy: -22 }, P.sgUpA);
  P.sgHitC = stwP({ hip: 14, tor: 54, tip: -14, Ax: 12, Ay: 0, Bx: -10, By: 0, rHx: 18, rHy: 13, wa: 42, lHx: 15, lHy: 15 }, P.sgHitA);
  P.sgYow = stwP({ adv: 1, hip: 22, tor: 30, tip: -6, Ax: 12, Ay: 13, Bx: -1, rHx: -10, rHy: 8, wa: 150, lHx: 12, lHy: 19, sho: 1 }, P.sgIdle);
  P.sgFlee = stwP({ adv: 0, go: 1, fl: 0, tor: 20, tip: -6, rHx: 12, rHy: 6, wa: 20, lHx: -14, lHy: 4, sho: 1 }, P.sgIdle);
  const ro = { rk: 0, ro: 1 };
  P.sgGrab = stwP(Object.assign({ hip: 15, tor: 72, tip: -24, Ax: 10, Bx: -10, rHx: 13, rHy: 12, lHx: 12, lHy: 13, rx: 24, ry: -3 }, ro), P.sgIdle);
  P.sgWhirl = stwP(Object.assign({ hip: 22, tor: -6, tip: 6, Ax: 9, Bx: -9, rHx: 5, rHy: -22, lHx: 17, lHy: 4, rx: 30, ry: -46, wh: 1 }, ro), P.sgIdle);
  P.sgWhirlF = stwP({ adv: 1, tor: 4 }, P.sgWhirl);
  P.sgHaul = stwP({ adv: 1, wh: 0, hip: 20, tor: -26, tip: 18, Ax: 13, Ay: 8, Bx: -9, rHx: -17, rHy: -14, lHx: -8, lHy: -20, rx: -46, ry: -66 }, P.sgWhirl);
  P.sgSling = stwP({ tk: 1, hip: 16, tor: 46, tip: -10, Ax: 18, Ay: 0, Bx: -14, rHx: 21, rHy: 4, lHx: 19, lHy: 8, rx: 88, ry: -22 }, P.sgHaul);
  P.sgSlingF = stwP({ up: -6, ox: 1, tor: 52, hip: 15 }, P.sgSling);
  P.sgReel = stwP({ adv: 1, tk: 0, wh: 0, hip: 20, tor: 0, tip: 4, Ax: 8, Bx: -8, rHx: -6, rHy: 12, lHx: 14, lHy: 8, rx: 40, ry: -4 }, P.sgWhirl);
  P.sgFleeB = stwP({ ro: 1, rk: 0, rx: -30, ry: -4, rHx: -14, rHy: 10, lHx: 14, lHy: 2 }, P.sgFlee);
  // ---- a stilt goes
  P.bkSnap = stwP({ tor: 26, tip: -18, bx: 6, hip: 76, rHx: -18, rHy: -12, wa: 220, lHx: 20, lHy: -12 });
  P.bkTip = stwP({ rk: 0, sp: 0, hip: 74, bx: 20, tor: 44, tip: -26, Bx: -16, Ax: 34, Ay: 44, rHx: 14, rHy: -18, lHx: 18, lHy: -14 }, P.soIdle);
  P.bkHop = stwP({ rk: 0, sp: 0, air: 16, hip: 80, bx: 2, tor: -12, tip: 8, Bx: 14, Ax: 10, Ay: 60, rHx: -14, rHy: -19, lHx: 19, lHy: -13 }, P.soIdle);
  P.bkLand = stwP({ rk: 0, sp: 0, hip: 70, bx: -6, tor: -20, tip: 18, Bx: 10, rHx: 10, rHy: -22, lHx: -19, lHy: -12 }, P.soIdle);
  P.bkCatch = stwP({ hip: 75, bx: 2, tor: 6, tip: -14, rHx: 12, rHy: -20, wa: -40 }, P.soIdle);
  P.bkFall = stwP({ air: 52, hip: 24, tor: -14, tip: -8, Ax: 12, Ay: 4, Bx: 2, By: 8, rHx: -12, rHy: -20, wa: -140, lHx: 14, lHy: -19, sho: 1 }, P.sgIdle);
  P.bkSit = stwP({ hip: 6, tor: -24, tip: 14, Ax: 24, Ay: 7, Bx: 20, By: 12, rHx: -14, rHy: 16, wa: 170, lHx: -10, lHy: 18, sho: 1 }, P.sgIdle);
  P.bkUp = stwP({ air: 16, hip: 24, tor: 4, tip: -14, Ax: 6, Ay: 8, Bx: -4, By: 4, rHx: 2, rHy: -22, wa: -70, lHx: 12, lHy: -20, sho: 1 }, P.sgIdle);
  // ---- dazed: hung over from the waist on two; held up by the broken half on one; sat on the hot ground on none
  P.stDaze = stwP({ Ax: 34, Bx: -34, hip: 72, bx: 2, tor: 128, tip: 10, rHx: 2, rHy: 22, wa: 96, lHx: 8, lHy: 22 });
  P.soDaze = stwP({ hip: 72, bx: 2, Bx: -14, tor: 44, tip: 26, rHx: 14, rHy: 16, wa: 84, lHx: 12, lHy: 12, Ax: 4, Ay: 50 }, P.soIdle);
  P.sgDaze = stwP({ hip: 7, tor: 18, tip: 26, Ax: 24, Bx: 18, rHx: 2, rHy: 17, wa: 160, lHx: -8, lHy: 16 }, P.sgIdle);
  // ---- beaten: two pieces of a stilt that don't go together any more
  P.flHit = stwP({ hip: 20, tor: -20, tip: -14, rHx: -16, rHy: -10, lHx: 16, lHy: -12, rk: 0, sho: 1 }, P.sgIdle);
  P.flKneel = stwP({ hip: 10, tor: 16, tip: 20, Ax: 9, Bx: -13, rHx: 12, rHy: 15, lHx: 12, lHy: 15, rk: 0 }, P.sgIdle);
  P.flPick = stwP({ pc: 1, hip: 10, tor: 12, tip: 10, rHx: 18, rHy: 8, lHx: 10, lHy: -6, wa: 0 }, P.flKneel);
  P.flTry = stwP({ rHx: 16, rHy: 1, lHx: 15, lHy: -5, tip: -4, tor: 6 }, P.flPick);
  P.flApart = stwP({ rHx: 19, rHy: 9, lHx: 8, lHy: -12, tip: 8, tor: 12 }, P.flPick);
  P.flDrop = stwP({ pc: 0, hip: 7, tor: 18, tip: 22, Ax: 16, Bx: 10, rHx: 6, rHy: 17, lHx: 8, lHy: 17 }, P.flKneel);
  P.flSit = stwP({ hip: 6, tor: 30, tip: 34, Ax: 18, Bx: 12, rHx: 12, rHy: 12, lHx: 13, lHy: 11 }, P.flDrop);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
// p.T: where the shoe is wanted, { x, y }
const stwTo = (a, b, m) => { const D = Math.hypot(b.x - a.x, b.y - a.y); return D > m ? ntMix(a, b, m / D) : b; };
function stwRig(p) {
  const n = p.n > 1.5 ? 2 : p.n > 0.5 ? 1 : 0, air = p.air || 0, G = { p, n, air }, H = { x: p.bx, y: -p.hip - air }, a = p.tor * D2R, sa = Math.sin(a), ca = Math.cos(a);
  let S = { x: H.x + 17 * sa, y: H.y - 17 * ca }, C = { x: S.x + 9.5 * sa + 1.5, y: S.y - 9.5 * ca };
  const A = { x: p.Ax, y: -3 - p.Ay - air }, B = { x: p.Bx, y: -3 - p.By - air };
  if (p.tk > 0 && p.T && n) { const k = smooth(clamp(p.tk, 0, 1)); A.x = lerp(A.x, p.T.x + p.ox, k); A.y = lerp(A.y, p.T.y - p.up, k); }
  const leg = (f, on, o) => {          // a leg, on its stilt or bare
    const h0 = { x: H.x + o, y: H.y + 1 }; let F = f, foot, top = null;
    if (on) {
      F = stwTo({ x: H.x + o * 1.5, y: H.y }, F, 84); const l = Math.hypot(h0.x + o - F.x, h0.y - F.y) || 1, u = { x: (h0.x + o - F.x) / l, y: (h0.y - F.y) / l };
      foot = stwTo(h0, { x: F.x + u.x * STW_LEN, y: F.y + u.y * STW_LEN }, 23.6); top = { x: F.x + u.x * (STW_LEN + STW_TOP), y: F.y + u.y * (STW_LEN + STW_TOP) };
    } else foot = stwTo(h0, F, 23.6);
    return { h: h0, F, foot, top, K: ntElbow(h0, foot, -1, 12) };
  };
  G.A = leg(A, n > 1, 2); G.B = leg(B, n > 0, -2);
  // hung off the stilt by the hands, the whole body out from it, turning round it
  const k = smooth(clamp(p.fg, 0, 1)); let handR = { x: S.x + p.rHx, y: S.y + p.rHy }, handL = { x: S.x + p.lHx, y: S.y + p.lHy }; G.fg = k; G.back = false;
  if (k > 0 && G.B.top) {
    const px = G.B.F.x, y0 = G.B.F.y - 70, c = Math.cos(p.sw * D2R), d = Math.sin(p.sw * D2R), dr = Math.sin(p.fe * D2R), cr = Math.cos(p.fe * D2R), at = (r, o = 0) => ({ x: px + r * c * cr, y: y0 + r * dr + r * d * 0.34 + o }), M = (u, v) => ntMix(u, v, k);
    G.back = d < 0 && k > 0.4; S = M(S, at(11)); const h2 = at(27); H.x = lerp(H.x, h2.x, k); H.y = lerp(H.y, h2.y, k); C = M(C, { x: px + 7 * c, y: y0 - 11 + 3 * d });
    for (const [L, o] of [[G.A, 2.4], [G.B, -1.4]]) { L.h = M(L.h, at(28, o)); L.K = M(L.K, at(39, o - 1.5)); L.foot = M(L.foot, at(50 - Math.abs(o), o)); }
    G.B.top = M(G.B.top, { x: px + 1, y: G.B.F.y - 78 }); handR = M(handR, { x: px + 1, y: y0 + 2 }); handL = M(handL, { x: px, y: y0 - 6 });
  }
  G.H = H; G.S = S; G.C = C; G.sR = { x: S.x - 4, y: S.y + 3 }; G.sL = { x: S.x + 4, y: S.y + 2 };
  G.hand = stwTo(G.sR, handR, STW_ARM); G.handL = stwTo(G.sL, handL, STW_ARM); G.elR = ntElbow(G.sR, G.hand, 1, 12); G.elL = ntElbow(G.sL, G.handL, 1, 12);
  // the shoe on its cloth
  if (p.ro > 0.5) {
    const w = smooth(clamp(p.wh, 0, 1)), t = p.wt * D2R, W = { x: G.hand.x + 40 * Math.cos(t), y: G.hand.y - 8 + 11 * Math.sin(t) }; let q = ntMix({ x: p.rx, y: p.ry - air }, W, w);
    if (p.tk > 0 && p.T) q = ntMix(q, { x: p.T.x + p.ox, y: p.T.y - p.up }, smooth(clamp(p.tk, 0, 1))); if (p.tk > 0 && p.tk < 1 && p.T) q = { x: q.x, y: q.y - 26 * Math.sin(Math.PI * smooth(p.tk)) }; G.iron = q; G.ironB = w > 0.5 && Math.sin(t) < 0;
  }
  G.tip = castAt(G.hand, p.wa)(p.sp > 0.5 ? STW_SPEAR : STW_RAKE);          // the point of whatever the near hand has
  G.t1 = { x: lerp(H.x, S.x, 0.35) - 6, y: lerp(H.y, S.y, 0.35) }; G.t2 = { x: H.x + 1, y: H.y - 4 }; return G;
}
const stwDir = G => Math.atan2(G.S.x - G.H.x, G.H.y - G.S.y);

// ---------------------------------------------------------------- how they walk, wait, flinch
const stwStance = n => (n > 1 ? 'idle' : n ? 'soIdle' : 'sgIdle');
// A stilt goes: what they do about it. [time, pose, in, ease], from the snap
const STW_BREAK = {
  1: { len: 1.75, keys: [[0, 'bkSnap', 0], [0.16, 'bkTip', 0.16, 'out'], [0.4, 'bkHop', 0.22, 'out'], [0.54, 'bkLand', 0.14, 'in'], [0.74, 'bkCatch', 0.18, 'out'], [0.9, 'bkCatch', 0], [1.04, 'soSquat', 0.14, 'in'], [1.4, 'soIdle', 0.3, 'out'], [1.75, 'soIdle', 0]] },
  0: { len: 1.85, keys: [[0, 'bkTip', 0], [0.12, 'bkFall', 0.12, 'out'], [0.42, 'bkSit', 0.28, 'in'], [0.72, 'bkSit', 0], [0.92, 'bkUp', 0.16, 'out'], [1.1, 'sgYow', 0.14, 'in'], [1.55, 'sgYow', 0], [1.85, 'sgIdle', 0.26]] },
};
const STW_DROP = { 2: { keys: [[0, 'bkSnap', 0], [0.16, 'bkFall', 0.12, 'out'], [0.46, 'bkSit', 0.3, 'in'], [0.95, 'bkSit', 0]] }, 1: { keys: [[0, 'bkTip', 0], [0.16, 'bkFall', 0.12, 'out'], [0.46, 'bkSit', 0.3, 'in'], [0.95, 'bkSit', 0]] } };          // felled while still up there
let stwLive = 2;          // how tall the one in this fight stands now (the marks over their head, where a blow lands)
// is the blow coming at them one that reaches the body? (an arrow or a spell)
const stwAbove = () => { const a = View.F && View.F.act; return !!a && a.actor.side === 'hero' && !(a.move.blows || []).some(b => stiltHand(b, a.move)); };
ART.stilt2 = {
  rest: 'idle', mirror: true, poses: STW_POSES, mass: 1, noSwing: true, stride: 60, wide: 44,
  get tall() { return [50, 118, 120][stwLive]; }, get hitY() { return stwLive && View.F && stwAbove() ? 84 : [22, 38, 40][stwLive]; }, get hitX() { return stwLive > 1 ? 20 : 5; }, get front() { return stwLive > 1 ? 24 : 6; }, get face() { return { x: 8, y: [-38, -104, -106][stwLive] }; },
  shoulder: p => ({ x: p.bx, y: -p.hip - 12 }),
  // struck: the stilts sway and the arms go out
  hurt: (h, p) => ({ tor: p.tor - 24, tip: p.tip - 12, bx: p.bx - (p.n > 0.5 ? 9 : 4), rHx: -18, rHy: -12, lHx: 19, lHy: -14, sho: 1 }),
  // On two: the weight goes from one stilt to the other, the light one lifted off the heat and put down again. On one: never still,
  // a hop and a hop to stay up. On the ground: foot to foot, as fast as they can. Aimed at: a foot comes up
  idle(p, t, id, c) {
    const v = c && c.stiltV, n = v ? stiltOf(v.u).n : 2, q = t + id * 1.7, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.4) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
    let aim = c && c.aimed ? 1 : 0; if (v) { const A = v.stwAim || (v.stwAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt : -dt) / 0.24, 0, 1); aim = smooth(A.k); }
    const calm = 1 - dz, br = Math.sin(q * 1.6);
    if (n === 2) {
      const T = q % 4.4, o = calm * (1 - aim), l = castBump(T, 0.5, 1.5, 0.3, 0.24) * o, r = castBump(T, 2.7, 3.7, 0.3, 0.24) * o, s = (castBump(T, 0.1, 2.2, 0.45, 0.5) - castBump(T, 2.3, 4.4, 0.45, 0.5)) * o;
      p.bx -= 7 * s; p.Ay += 8 * l; p.Ax += 2 * l; p.By += 8 * r; p.Bx -= 2 * r; p.hip += 0.8 * br; p.tor += 1.5 * br + 3 * s; p.rHy += 1.2 * br; p.lHy -= 4 * l; p.lHx += 2 * l; p.tip += 6 * (l + r);
      if (aim > 0) { p.bx -= 9 * aim; p.Ay += 20 * aim; p.Ax -= 4 * aim; p.tor -= 8 * aim; p.tip += 10 * aim; p.lHy -= 10 * aim; }
    } else if (n === 1) {
      const k = q * 1.75, f = k % 1, i = Math.floor(k), x = j => (hash2(j, id, 5) - 0.5) * 12, a = clamp((f - 0.42) / 0.58, 0, 1), m = calm * (1 - 0.5 * aim), h = Math.sin(Math.PI * a) * m, sq = castBump(f, 0, 0.42, 0.14, 0.2) * m, X = lerp(x(i), x(i + 1), smooth(a)) * m;
      p.Bx += X; p.bx += lerp(x(i), x(i + 1), smooth(f)) * m; p.air += 7 * h; p.hip -= 5 * sq; p.tor += 6 * sq - 4 * h + (x(i + 1) - x(i)) * 0.5 * Math.sin(Math.PI * f) * m; p.lHy -= 9 * h; p.lHx -= 1.5 * sq; p.rHy -= 4 * h; p.Ay += 3 * h; p.wa -= 8 * h;
      if (aim > 0) { p.tor -= 12 * aim; p.wa += 4 * aim; p.rHx -= 8 * aim; p.tip += 8 * aim; }
    } else {
      const k = q * 2.6, f = k % 1, e = Math.floor(k) % 2, h = Math.sin(Math.PI * f) * calm, y = 8 * h; if (e) { p.Ay += y; p.Ax += 3 * h; } else { p.By += y; p.Bx -= 2 * h; }
      p.bx += (e ? -1.6 : 1.6) * h; p.air += 2.2 * h; p.tor += 3 * h; p.rHy -= 5 * h; p.lHy -= e ? 7 * h : 2 * h; p.wa -= 12 * h;
      if (aim > 0) { p.tor -= 14 * aim; p.rHx -= 12 * aim; p.rHy -= 22 * aim; p.wa -= 60 * aim; p.sho = aim; }
    }
    if (dz > 0) { const D = STW_POSES[['sgDaze', 'soDaze', 'stDaze'][n]], s = Math.sin(t * 1.9); for (const k in D) if (k !== 'adv' && k !== 'fl' && k !== 'clk') p[k] = lerp(p[k], D[k], dz); p.bx += 4 * s * dz; p.tor += 3 * Math.sin(t * 1.9 - 0.5) * dz; p.rHx += 4 * Math.sin(t * 1.9 - 1) * dz; p.lHx += 5 * Math.sin(t * 1.9 - 1.2) * dz; p.tip += 5 * Math.sin(t * 1.9 - 1.4) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, S = stiltOf(u), mine = a && a.actor === u, dir = View.dirOf(u), q = mine ? t - a.t0 : 0; p.T = null;
    // a stilt going, or all of it: played over whatever the rest of the view has them doing
    const play = (K, s, len) => { const P = poseAt(K._K || (K._K = K.keys.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] }))), STW_POSES, 'idle', s), e = Math.min(smooth(clamp((len - s) / 0.25, 0, 1)), smooth(clamp((s + 0.02) / 0.12, 0, 1))); for (const k in P) if (k !== 'clk' && k !== 'adv') p[k] = e < 1 && k !== 'n' ? lerp(p[k], P[k], e) : P[k]; };
    const B = v.stwBrk; if (B && !mine && !u.down) { const K = STW_BREAK[B.n], s = t - B.t0; if (s >= 0 && s < K.len) play(K, s, K.len); }
    if (u.down && v.fallT !== null && t >= v.fallT) { const s = t - Math.max(v.fallT, v.fallShownT || 0); if (v.stwFell == null) v.stwFell = S.n; if (v.stwFell > 0 && s < 0.95) play(STW_DROP[v.stwFell], s, 0.95); stwLive = 0; } else stwLive = S.n;
    const n = p.n > 1.5 ? 2 : p.n > 0.5 ? 1 : 0;
    // their feet, by the ground covered
    const st = mine ? View.strikeAt(a) : u, go = clamp(p.go || 0, 0, 1), D = mine ? Math.abs(st.x - u.x) : 0, d = Math.abs(v.x - u.x);
    if (mine && n === 2 && a.id === 'stiltStride' || go > 0 && n === 2) {
      // Walking on two. One stilt stands where it was put; they tip onto it and go up and over it, the other heaved round stiff past
      // it and set down, clunk; the whole of them dips, rocks, and gets its balance before the next. The rake is out behind like a
      // tightrope walker's pole. Three steps over (the stamp is the fourth), four back
      const T1 = mine && a.blows[0] && a.lastL != null ? a.blows[0].L + 0.72 : 9e9, back = mine ? clamp((t - T1) / 0.28, 0, 1) : 0, out = mine && back <= 0, s = (v.x - u.x) * dir, L = D ? (out ? D * 4 / 15 : D / 4) : 60, g = s / L, i = Math.floor(g + 1e-4), f = clamp(g - i, 0, 1), e = ((i % 2) + 2) % 2, k = mine && !out ? 1 - f : f;
      const DN = 0.84, kk = clamp(k / DN, 0, 1), sx = (k < DN ? lerp(-0.5, 1.5 - DN, smooth(clamp((kk - 0.07) / 0.93, 0, 1))) : 1.5 - k) * (mine && !out ? -1 : 1), sy = 25 * Math.sin(Math.PI * Math.pow(kk, 1.2)), W = on => (on ? { x: sx, y: sy } : { x: 0.5 - f, y: 0 }), A0 = W(e), B0 = W(!e);
      const m = Math.sin(Math.PI * k), r = Math.sin(2 * Math.PI * k), c = 1 - Math.cos(2 * Math.PI * k), sw = (out ? 2.5 : 9) * 4 * go * (1 - go) * (out && s > 3 * L ? 0 : 1);
      const j = mine && !out ? Math.ceil(g - (1 - DN)) : Math.floor(g + 1 - DN); if (v.stwI !== j) { if (v.stwI != null && go > 0.5 && Math.abs(j - v.stwI) === 1) v.stwPT = t; v.stwI = j; }
      const q2 = t - (v.stwPT == null ? -9 : v.stwPT), dip = q2 < 0.26 ? Math.sin(Math.PI * q2 / 0.26) : 0, wob = q2 < 1 ? Math.exp(-5 * q2) * Math.sin(15 * q2) : 0;
      p.Ax = lerp(p.Ax, A0.x * L, go); p.Ay += A0.y * go + sw; p.Bx = lerp(p.Bx, B0.x * L, go); p.By += B0.y * go;
      p.hip = lerp(p.hip, 73 + 8.5 * m, go) - 4.5 * dip * go; p.bx += (2 - 5 * r) * go; p.tor += (4 - 6 * c + 9 * wob) * go; p.tip += (4 * c - 7 * wob) * go;
      p.lHx += (4 * r - 3 * m) * go; p.lHy -= (12 * m + 8 * wob) * go; p.rHy += (5 * m + 5 * wob) * go; p.wa += (15 * (e ? r : -r) + 12 * wob) * go;
      if (out && D && (s > 3 * L - 0.5 || q > 1.62)) { p.Bx = clamp(3.5 * L - s, -36, 36); p.By = 0; }          // (stood on it for all of the stamp)
      else if (back > 0 && back < 1 && D) { const z = clamp(3.5 * D * 4 / 15 - s, -36, 36); p.Bx = lerp(z, p.Bx, smooth(back)); p.By += 9 * Math.sin(Math.PI * back); }
    } else if (go > 0 && n === 1) {
      const N = D ? Math.max(2, Math.round(D / 47)) : 3, L = D ? D / N : 47, f = (d / L) % 1, c = 0.36, a1 = clamp((f - c) / (1 - c), 0, 1), h = Math.sin(Math.PI * a1), sq = f < c ? Math.sin(Math.PI * f / c) : 0;
      p.Bx = lerp(p.Bx, (f < c ? c * 0.5 - f : lerp(-c * 0.5, c * 0.5, smooth(a1))) * L + 2, go); p.air += 15 * h * go; p.hip -= 7 * sq * go; p.tor += (7 * sq - 5 * h) * go; p.lHy -= 9 * h * go; p.Ay += 4 * h * go; p.Ax -= 5 * h * go; p.wa -= 8 * h * go;
    } else if (go > 0) {
      const g = d / 19 * Math.PI, s = Math.sin(g) * (p.fl < 0.5 ? -1 : 1), c = Math.cos(g); p.Ax = lerp(p.Ax, 13 * s, go); p.Ay += 9 * Math.max(0, c) * go; p.Bx = lerp(p.Bx, -13 * s, go); p.By += 9 * Math.max(0, -c) * go; p.air += 3.5 * Math.abs(c) * go; p.lHx -= 7 * s * go; p.rHy += 2 * Math.abs(s) * go;
    }
    if (mine) {
      const h = View.of((a.blows[0] && a.blows[0].tgt) || a.target), loc = y => ({ x: (h.x - v.x) * dir, y: h.y + (h.lift || 0) - v.y + y });
      if (h && a.id === 'stiltStride') p.T = loc(-34); if (h && a.id === 'stiltShoe') p.T = loc(-26);
      if (a.id === 'stiltShoe') p.wt = 150 + 1260 * Math.pow(clamp((q - 0.5) / 1.12, 0, 1), 1.35);
    }
    p.ck = S.n ? clamp(S.wood / stiltMax(u), 0, 1) : 0; p.wav = Math.floor(t * 6) % 12 * 0.52; p.clk = Math.floor(t * 24);
    v.stwP = p; v.stwG = stwRig(p);
  },
  cloth(p) {
    const G = stwRig(p), b = stwDir(G) / D2R, k = p.fg || 0, dir = lerp(96 + clamp(b, 0, 60) * 0.3, Math.cos(p.sw * D2R) > 0 ? 20 : 160, k > 0.3 ? k : 0);
    return { t1: { at: G.t1, dir: dir + 4, n: 7, seg: 11.6, droop: 0.75, K: 8, Z: 0.34, wave: 3, wf: 1.3, bend: 44, front: 60 }, t2: { at: G.t2, dir: dir - 5, n: 7, seg: 10.4, droop: 0.75, K: 9, Z: 0.34, wave: 3, wf: 1.6, bend: 44, front: 60 } };
  },
  draw(p, st, o = {}) {
    const ch = castRamps(STWK), R = STWK.R, G = stwRig(p), CL = o.cloth || clothRest(ART.stilt2.cloth(p, 0)), { H, S, C, n } = G, hot = R.hot;
    const E = [G.A.F, G.B.F, G.A.foot, G.B.foot, G.A.top, G.B.top, H, S, C, G.hand, G.handL, G.tip, G.iron, ...CL.t1, ...CL.t2].filter(Boolean); prBegin(Math.min(...E.map(e => e.x)) - 22, Math.min(...E.map(e => e.y)) - 24, Math.max(...E.map(e => e.x)) + 22, Math.max(8, ...E.map(e => e.y + 10)));
    const limb = (L, far, on, s, c) => {
      const W = far ? R.wrapF : R.wrap, K = far ? R.coatF : R.coat, f = L.foot;
      if (on && G.fg < 0.3) stwStilt(L.F, L.top, R, far, { wav: p.wav + s, seed: s, ck: c });
      prPart(); prCap(L.h, L.K, 3.6, 3, K); prPart(); prCap(L.K, f, 2.8, 2.2, W); for (const q of [0.15, 0.4, 0.65, 0.9]) { const m = ntMix(L.K, f, q); prLine(ntOff(m, -3.4, -1), ntOff(m, 3.4, 1.4), W.d, true); }
      // the foot: strapped on its step, or bare, the toes curled up off the heat
      if (on && G.fg < 0.3) { prPart(); prCap(ntOff(f, -2, 0.6), ntOff(f, 4.4, 1), 1.9, 1.5, W); prPart(); prCap(ntOff(f, -4, 3), ntOff(f, 5, 3), 1.2, 1.2, far ? R.woodF : R.wood); }
      else { const d = G.fg > 0.3 ? { x: Math.cos(p.sw * D2R), y: 0.3 } : { x: 1, y: f.y < -6 - G.air ? 0.35 : 0 }; prPart(); prCap(ntOff(f, -d.x, 0.2), { x: f.x + d.x * 4.6, y: f.y + 1 + d.y * 4 }, 1.9, 1.4, R.skin); prDot({ x: f.x + d.x * 5.6, y: f.y - 0.2 + d.y * 4 }, R.skin.h); }
    };
    const pole = () => stwStilt(G.B.F, G.B.top, R, false, { wav: p.wav, seed: 2, ck: p.ck });
    const iron = () => {
      const q = G.iron, h = G.hand, D = Math.hypot(q.x - h.x, q.y - h.y) || 1, sag = p.wh > 0.5 || p.tk > 0.3 ? 2 : clamp(60 - D, 0, 26) * 0.5, P = []; for (let i = 0; i <= 12; i++) { const k = i / 12; P.push({ x: lerp(h.x, q.x, k), y: Math.min(-1, lerp(h.y, q.y, k) + Math.sin(Math.PI * k) * sag + Math.sin(k * 9 + p.wav * 3) * 0.8) }); }
      prPart(); prChain(P, P.map((_, i) => 1.5 - 0.3 * Math.sin(i * 1.9)), R.wrap); for (let i = 1; i < 12; i += 2) prLine(ntOff(P[i], -1, -1.5), ntOff(P[i], 1, 1.5), R.wrap.d, true);
      stwShoe(castAt(q, Math.atan2(h.y - q.y, h.x - q.x) / D2R), R, 1);
    };
    if (G.iron && G.ironB) iron();
    if (G.fg >= 0.3 && !G.back) pole();
    stwTail(CL.t2, [5, 6.6, 6.6, 6, 5, 3.8, 2.4], R.coatF, 7, hot); const tail = () => stwTail(CL.t1, [4.5, 6.5, 6.6, 6, 5.2, 4.2, 2.6], R.coat, 2, hot); if (G.fg >= 0.3) tail();          // (swinging round, the legs are out in front of the coat)
    if (n === 1 && p.rk < 0.5) stwRake(ntOff(H, -7, -2), 236 + p.tor * 0.6, R);          // (the rake goes through the rope at the back while the hands are full of stilt)
    limb(G.B, n > 1, n > 0, 2, n === 1 ? p.ck : 0);
    if (G.fg < 0.3) { if (p.pc > 0.5) stwSpear(G.handL, -4, R); stwArm(G.sL, G.elL, G.handL, R, true); }
    limb(G.A, false, n > 1, 0, n === 2 ? p.ck : 0);
    // the body: folded small, a hunch of burnt coat and scales with a rope round it
    const a = stwDir(G), c = Math.cos(a), s = Math.sin(a), f = (x, y) => ({ x: H.x + x * c + y * s, y: H.y + x * s - y * c }), g = (x, y) => ({ x: S.x + x * c + y * s, y: S.y + x * s - y * c });
    prPart(); prPoly([f(-9, 16), f(-6, 21), f(4, 22), f(9, 16), f(9, 4), f(9, -6), f(3, -4), f(-2, -9), f(-9, -5), f(-10, 5)], R.coat, 0.9); prStrokes(R.coat, 1.7 + a * 0.8, { len: 8, wid: 1, seed: 3, clump: 0.2 });
    if (G.fg < 0.3) tail();
    prPart(); prNoRim(); prChain([f(-9, 3), f(0, 1), f(8, 3.5)], [1.3, 1.5, 1.3], R.wrap); for (let i = -8; i < 8; i += 3) prLine(f(i, 4), f(i + 1.5, -0.5), R.wrap.d, true);
    prPart(); prPoly([g(-12, -5), g(-10, 2), g(-2, 6), g(7, 4), g(11, -3), g(6, -6), g(1, -4), g(-4, -9), g(-8, -5)], R.coat, 0.8); stwScales(R.coat);
    prPart(); prArtRot(p.sho > 0.5 ? STW_SHOUT : STW_HEAD, ch, Math.round(C.x - 8), Math.round(C.y - 8), Math.round((a / D2R * 0.5 + p.tip * 0.8) / 8) * 8, C.x, C.y + 4);
    if (G.fg >= 0.3) { if (G.back) pole(); stwArm(G.sL, G.elL, G.handL, R, true); }
    if (G.iron && !G.ironB) iron();
    if (p.rk > 0.5 && p.ro <= 0.5) stwRake(G.hand, p.wa, R);
    if (p.sp > 0.5) stwSpear(G.hand, G.fg >= 0.3 ? 70 + 40 * Math.sin(p.sw * D2R) : p.wa, R); else if (p.pc > 0.5) stwSpear(G.hand, 176, R);
    stwArm(G.sR, G.elR, G.hand, R, false);
    sprKeep(st, true, o.tint, '#ffc098');
  },
};
smoothArt(ART.stilt2, { lag: {}, hold: { tor: 1.5, hip: 0.6, bx: 0.6, tip: 2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.stiltwalker = { slant: 0, line: '#0c0808', drop: '#4a1c08', fill: ['#fff0d0', '#f0d8b8', '#e8a060', '#b85c24', '#5c2810'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'stiltwalker') { c.stiltV = v; if (c.stance === 'idle') c.stance = stwStance(stiltOf(v.u).n); } return c; };
  // Pogo: off one head and down on the next, one long curve from each to each (not a quick slide and a straight drop)
  const sa0 = View.strikeAt;
  View.strikeAt = function (a) {
    if (a.id !== 'stiltPogo' || !a.blows.length || !this.F) return sa0.call(this, a);
    const t = this.F.t, B = a.blows, dir = this.dirOf(a.actor), at = b => { const u = b.tgt || a.target; return { x: u.x - dir * a.move.reach, y: u.y }; }; let i = 0; while (i < B.length - 1 && t >= B[i].L) i++;
    if (!i || t >= B[i].L) return at(B[i]); const k = clamp((t - B[i - 1].L - 0.09) / (B[i].L - B[i - 1].L - 0.09), 0, 1), P = at(B[i - 1]), Q = at(B[i]); return { x: lerp(P.x, Q.x, k), y: lerp(P.y, Q.y, k) };
  };
}
