'use strict';
// THE LAMP CRAB (area 4 act 1, plan 75), drawn. Its moves: lampcrab-moves.js. Names start with lcb.
//
// Crabs go sideways, so this one faces us. That's the whole joke, and it's also why it reads: a wide red front with two eyes on stalks, one huge claw on the side it's
// going, one small one behind, and on its back, taller than it is, a brass ship's lantern with a real flame in it. Three things to look at: hard red shell with cream
// tips, dented yellow brass, and warm light through old glass (the only warm light down here that moves).
const LCB_SK = ['#180810', '#38101c', '#641c28', '#982c2c', '#cc4c34', '#ee8450', '#ffc890', '#fff4dc'].map(PK), LCB_UN = ['#4c2c30', '#8c5c50', '#c89c80', '#ecd0a8', '#fff4d8'].map(PK);
const LCB_R = { sh: WNDR(['#38101c', '#982c2c', '#e0603c', '#ffb880']), shF: WNDR(['#200a14', '#5c1c28', '#943430', '#c86448']), br: WNDR(['#3c2410', '#8c5c20', '#d8a03c', '#ffe898']), brF: WNDR(['#241808', '#543814', '#8c6424', '#c49c48']), tip: WNDR(['#6c5848', '#c8b090', '#f4e8c8', '#ffffff']), claw: WNDR(['#0c0a10', '#241c24', '#483c40', '#8c7c70']), ant: WNDR(['#5c2410', '#b85c20', '#f49c40', '#ffd888']), eye: WNDR(['#0a0a10', '#14141c', '#2c2c3c', '#e8f4ff']), weed: WNDR(['#0c2418', '#1c4c30', '#3c8050', '#7cb870']) };
const LCB_FL = ['#3c1c10', '#7c3c14', '#c87420', '#f4a834', '#ffdc70', '#fff8c8', '#ffffff'].map(PK), LCB_DK = ['#081214', '#0e2022', '#183634', '#285450', '#5c9c90', '#c4f0e0'].map(PK), LCB_C = { w: PK('#ffffff'), k: PK('#08080c'), cr: PK('#fff0d0'), g: PK('#4c8c5c') };
// bx h ln: its middle, across, off the sand, tipped; la: the lantern, tipped (+ towards the side it attacks); lx ly: slid; lg: how bright (0 out); gb: glass broken; ls: legs, how far out;
// cx cy ca co: the big claw, where, which way it points (0 ahead, -90 up), how open; sx sy sa so: the small one; el ea: its eye stalks, how long, how far apart; lid
const LCB_B = Object.assign({}, EDG_STAND, { bx: 0, h: 17, ln: 0, la: -5, lx: 0, ly: 0, lg: 1, gb: 0, ls: 1, cx: 36, cy: -24, ca: -44, co: 16, sx: -30, sy: -17, sa: 212, so: 14, el: 1, ea: 0, lid: 0, lk: 0, sq: 1, shk: 0, gt: 0, lean: 0, tip: 0, drop: 0 });
const LCB_POSES = (() => {
  const P = {}, W = (n, o, from) => { P[n] = Object.assign({}, from ? P[from] : LCB_B, o); };
  W('idle', {}); W('guard', { h: 12, cx: 27, cy: -27, ca: -86, co: 4, sx: -22, sy: -14, sa: 250, el: 0.6, la: -10 }); W('hurt', { h: 13, bx: -7, ln: -9, la: -20, el: 0.4, ea: 5, lid: 1, cx: 30, cy: -34, ca: -80, co: 40, sx: -34, sy: -26, sa: 230, so: 30 }); W('daze', { h: 10, ln: 5, la: 8, el: 0.7, ea: 8, cx: 38, cy: -6, ca: 30, co: 20, sx: -32, sy: -5, sa: 160 });
  // shut up inside: the lantern's on the sand and there's a claw across the door
  W('hi', { h: 3, ls: 0.34, la: 0, el: 0, cx: 12, cy: -6, ca: 172, co: 2, sx: -12, sy: -4, sa: 20, so: 2 }); W('pk', { h: 6, ls: 0.6, la: 3, el: 0.9, cx: 20, cy: -10, ca: 150, co: 6, sx: -16, sy: -6, sa: 30, so: 4 }, 'hi');
  // Point It Out: up on its toes, a look along the row, and there: that one
  W('poA', { h: 22, la: -12, el: 1.35, ea: 2, cx: 34, cy: -44, ca: -70, co: 34, sx: -32, sy: -40, sa: 252, so: 34 }); W('poB', { h: 19, ln: 4, la: 9, el: 1.2, cx: 50, cy: -29, ca: 4, co: 1, sx: -26, sy: -30, sa: 240, so: 20 }); W('poC', { ln: 6, la: 13, cx: 55, h: 17 }, 'poB');
  // Big Claw: the claw goes round and the crab goes with it
  W('wiA', { h: 15, ln: -10, bx: -6, la: -14, cx: 2, cy: -52, ca: -120, co: 8, sx: -34, sy: -8, sa: 170, el: 0.9 }); W('wiB', { h: 12, ln: 8, bx: 2, la: 6 }, 'wiA'); W('snA', { h: 15, ln: -6, bx: -8, la: -16, cx: 20, cy: -30, ca: -16, co: 74, sx: -36, sy: -20, sa: 200, so: 30, el: 1.2, shk: 1 }); W('snR', { h: 13, ln: 8, bx: 4, la: 10, cx: 47, cy: -27, ca: -2, co: 66 }, 'snA');
  W('snB', { h: 12, ln: 10, bx: 7, la: 16, cx: 52, cy: -26, ca: 2, co: -5, sx: -34, sy: -30, sa: 236, so: 40, el: 0.7, lid: 1 }); W('snC', { h: 14, ln: 5, bx: 3, la: 4, cx: 46, cy: -23, ca: 8, co: 4, lid: 0, el: 1 }, 'snB');
  // Sidestep: low, and quick on its feet
  W('sdA', { h: 12, ln: 7, la: -20, cx: 38, cy: -20, ca: -12, co: 30, sx: -32, sy: -16, sa: 190, so: 26, el: 0.8 }); W('sdW', { bx: -3, cx: 26, cy: -26, ca: -30, co: 60, ln: -4, la: -6 }, 'sdA'); W('sdB', { bx: 5, cx: 48, cy: -21, ca: -2, co: -4, la: 6, ln: 9 }, 'sdA'); W('sqW', { bx: 3, sx: -24, sy: -28, sa: 216, so: 64, ln: 4, la: 6 }, 'sdA'); W('sqB', { bx: -6, sx: -46, sy: -20, sa: 182, so: -4, ln: -8, la: -12 }, 'sdA'); W('sdC', { h: 15, ln: -8, la: 14, cx: 34, cy: -34, ca: -60, co: 30, el: 1.2 }, 'sdA');
  // Hot Glass: both claws down like a gun carriage, and the whole shell over
  W('hgA', { h: 13, ln: -5, bx: -5, la: -26, cx: 33, cy: -5, ca: 44, co: 24, sx: -34, sy: -4, sa: 140, so: 24, el: 0.9 }); W('hgB', { h: 9, ln: 9, bx: 0, la: 22, lx: -2, ly: 1, cx: 36, cy: -3, ca: 52, co: 26, el: 0.5, ea: -3 }, 'hgA'); W('hgC', { shk: 1.2, la: 25, h: 8 }, 'hgB'); W('hgD', { bx: -9, ln: -6, la: 6, h: 11, shk: 0, lid: 1 }, 'hgB');
  // and a match for it
  W('wkA', { h: 13, la: 10, sx: -14, sy: -14, sa: -40, so: 6, cx: 24, cy: -10, ca: 172, co: 20, el: 1.1 }); W('wkB', { sx: 4, sy: -36, sa: -70, so: 4, la: 16, h: 12, el: 1.3 }, 'wkA'); W('wkC', { h: 20, la: -8, sx: -28, sy: -34, sa: 240, so: 34, cx: 32, cy: -40, ca: -66, co: 34, el: 1.3 }, 'wkA');
  // it comes in as a lamp somebody left, and goes out as one
  W('ar0', { lg: 0 }, 'hi'); W('ar1', { lg: 0.6 }, 'hi'); W('fa1', { h: 24, ln: -20, bx: -8, la: -34, el: 1.2, ea: 6, lid: 1, cx: 30, cy: -56, ca: -100, co: 60, sx: -36, sy: -44, sa: 250, so: 50, ls: 1.2 }); W('fa2', { h: 17, ln: -30, bx: -12, la: -60, ly: 0, el: 0.8, ea: 6, lid: 1, cx: 24, cy: -34, ca: -70, co: 40, sx: -30, sy: -8, sa: 180, ls: 0.8, lg: 0.6 }); W('fa3', { h: 14, ln: -30, la: -77, ly: 2, cx: 32, cy: -10, ca: 20, co: 20, el: 0.4, lg: 0.35, ls: 0.6 }, 'fa2'); W('fa4', { cx: 34, cy: -5, ca: 34, co: 6, el: 0.2, lg: 0, ls: 0.5 }, 'fa3');
  return P;
})();
const LCB_LH = 50;
const lcbFrame = p => { const sh = p.shk ? (hash2(p.tm, 7, 3) - 0.5) * 2.4 * p.shk : 0, c = { x: p.bx + sh, y: -p.h * (p.sq || 1) + p.drop }, U = castAt(c, p.ln + p.lean * 0.3), b = U(-1 + p.lx, -5 + p.ly), L = castAt(b, p.la + p.ln * 0.5 - 90 + p.lean * 0.3 + p.sw * 0.4); return { c, U, L }; };
// the middle of the lens and which way it looks (as drawn)
const lcbLens = p => { const { L } = lcbFrame(p), a = L(20, 0), b = L(20, 15); return { x: b.x, y: b.y, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
function lcbLamp(p) {
  const { L } = lcbFrame(p), R = LCB_R, B = R.br, on = p.lg, put = (k, s, c) => { const q = L(k, s), x = Math.floor(q.x - PR.ox), y = Math.floor(q.y - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return; const i = y * PR.SW + x; PR.col[i] = c; PR.id[i] = PR.cur; };
  // the ring it was carried by
  { const h = L(LCB_LH + 6, 0), f = castAt(h, p.sw * 2 + p.la * 0.3), Q = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; Q.push(f(Math.cos(a) * 6, Math.sin(a) * 6.6)); } prPart(); prChain(Q, Q.map(() => 1.3), B); }
  // glass, and what's in it
  prPart(); const fl = 2.4 * Math.sin(p.tm * 0.9) + p.sw * 0.5, hh = 13 + 2 * Math.sin(p.tm * 1.7), N = LCB_FL.length;
  for (let k = 3; k < 35; k += 0.6) for (let s = -11.5; s <= 11.5; s += 0.6) {
    const gx = Math.round(s), gy = Math.round(k); let c; if (on > 0.04) {
      const z = (k - 15) / (hh * (0.6 + 0.4 * on)), w = z < 0 || z > 1 ? 0 : (5.4 * Math.pow(Math.sin(Math.PI * Math.pow(z, 0.6)), 0.8) + 0.4) * (0.5 + 0.5 * on), d = Math.abs(s - fl * z); if (w && d < w * 0.5) c = LCB_FL[6]; else if (w && d < w) c = LCB_FL[5]; else { const r = Math.hypot(s - fl * 0.4, (k - 21) * 0.75) / 19, t = (0.98 - r * 0.66) * on + (hash2(gx, gy, 3) - 0.5) * 0.1; c = LCB_FL[clamp(Math.floor(t * N), 0, 4)]; } if (k < 15 && Math.abs(s) < 2.4) c = LCB_FL[k > 11 ? 5 : 3]; if (k < 11 && Math.abs(s) < 5) c = LCB_FL[1];
    } else { const t = 0.26 + 0.05 * (k / 34) + ((s * 0.6 + k) % 15 < 3 ? 0.24 : 0) + (hash2(gx, gy, 3) > 0.93 ? 0.14 : 0); c = LCB_DK[clamp(Math.floor(t * 6), 0, 5)]; if (k < 15 && Math.abs(s) < 1.4) c = LCB_C.k; if (k > 14 && k < 17 && Math.abs(s) < 1.2 && p.gt > 0) c = PK('#ff7c30'); }
    if (p.gb > 0.5 && s > 3.6 && s < 11.5) { const e = 5 + 4 * Math.abs(((k * 0.32) % 2) - 1), q = Math.min(s - 3.6, 11.5 - s); if (q > e * 0.28 && k > 7 && k < 31) c = on > 0.04 ? (hash2(gx, gy, 5) > 0.7 ? LCB_FL[2] : LCB_FL[1]) : LCB_C.k; else if (q > e * 0.18) c = LCB_DK[5]; }
    if (s > -9.6 && s < -8 && k > 8 && k < 29) c = on > 0.04 ? LCB_FL[5] : LCB_DK[5]; put(k, s, c);
  }
  // the cage round it: dish, bars, a band, the lens
  prPart(); prPoly([L(-1, -10), L(1, -14.6), L(5, -14), L(5, 14), L(1, 14.6), L(-1, 10)], B, 0.9); prLine(L(3.6, -13), L(3.6, 13), B.h, true); prLine(L(1.4, -13), L(1.4, 13), B.d, true);
  for (const s of [-11.6, 11.6]) { prPart(); prCap(L(4, s), L(34, s), 1.25, 1.25, B); } for (const s of [-6.4, 6.4]) prLine(L(4, s), L(34, s), B.d, true); prPart(); for (const s of [-11.6, 11.6]) clbSpeck(L(20, s), B.h, 0, true); prLine(L(30, -11), L(30, 11), B.d, true); prLine(L(31, -11), L(31, 11), B.l, true);
  // the lens on the side it looks out of
  { const c = L(20, 13), f = castAt(c, p.la + p.ln * 0.5 - 90 + p.lean * 0.3 + p.sw * 0.4), Q = [], G = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; Q.push(f(Math.cos(a) * 8, Math.sin(a) * 3.4)); G.push(f(Math.cos(a) * 5.8, Math.sin(a) * 2.2 + 0.4)); } prPart(); prPoly(Q, B, 0.9); prPart(); prNoRim(); prPoly(G, on > 0.04 ? WNDR(['#f4a834', '#ffdc70', '#fff8c8', '#ffffff']) : WNDR(['#081214', '#183634', '#285450', '#c4f0e0']), 0.6); }
  // the hat: a cone with slots in it, soot on top
  prPart(); prPoly([L(33.4, -14), L(36.4, -15.4), L(38, -14), L(38, 14), L(36.4, 15.4), L(33.4, 14)], B, 0.9); prLine(L(36.6, -13), L(36.6, 13), B.h, true); prPart(); prPoly([L(37.6, -13), L(43, -9.5), L(45.6, -6), L(45.6, 6), L(43, 9.5), L(37.6, 13)], B, 0.8); for (const s of [-7, -2.4, 2.4, 7]) prLine(L(40, s), L(43, s * 0.86), on > 0.04 ? LCB_FL[4] : B.d, true); prPart(); prPoly([L(45, -4.6), L(50, -5.4), L(51.4, -3), L(51.4, 3), L(50, 5.4), L(45, 4.6)], R.brF, 0.8);
  // what's grown on it
  for (const [k, s, r] of [[1, -9, 2.4], [2.6, -5, 1.8], [35, 9, 2], [36.6, 5.4, 1.5], [1, 8, 1.8]]) { const c = L(k, s); prPart(); prEll(c, r, r, R.tip); clbSpeck(c, R.tip.d, 0, true); } for (const [k, s, n] of [[36, -11, 9], [34, -8, 6], [1, 11.4, 6]]) { const a = L(k, s), e = clbHang(a, clbOff(a, -1 - p.sw * 0.3, n), 0, 4); prPart(); prChain(e, e.map((_, i) => 1.5 - i * 0.3), R.weed); }
  { const a = L(41, 8), d = L(38.6, 10); prLine(a, d, B.d, true); prLine(L(3, -3), L(1, -1), B.d, true); prLine(L(42, -6), L(39, -9), B.h, true); }
}
// a claw: h where its palm is, a which way, o how open, k how big, far
function lcbClaw(h, a, o, k, up, mk) {
  const u = castAt(h, a), f = (x, y) => u(x * k, y * k * up), m = (A, B, r, q, z) => [A.x, A.y, B.x, B.y, r * k, q * k, z || 0], pv = f(4, -5), q0 = castAt(pv, a - (o - 4) * up), q = (x, y) => q0(x * k, y * k * up), t1 = f(24, 1), t2 = q(19, 3.4);
  wndSculpt([{ m: [m(f(-6, 0), f(0, 0), 5, 8.6), m(f(0, 0), f(6, 2.6), 8.6, 7.4, 1), m(f(6, 3.6), f(15, 6), 6.6, 4.6, 1), m(f(15, 6), f(22, 2.6), 4.6, 1.9)], k: 0.42, fur: 0, len: 0 }], LCB_SK, { step: 60, mark: mk });
  wndSculpt([{ m: [m(q(-2, 0), q(8, -2.6), 5, 4.6), m(q(8, -2.6), q(17, 1.4), 4.4, 1.7)], k: 0.42, fur: 0, len: 0 }], LCB_SK, { step: 60, mark: mk });
  // the biting edges, the pale tips, and lumps on the knuckle
  for (const [x, y] of [[8, 0], [11.4, 1.2], [15, 1.8], [18.6, 1.2]]) { clbSpeck(f(x, y), LCB_C.cr, 0, true); if (k > 0.8) clbSpeck(clbOff(f(x, y), 1, 0), LCB_UN[2], 0, true); } for (const [x, y] of [[6, 1.4], [9.6, 1], [13, 1.4]]) clbSpeck(q(x, y), LCB_C.cr, 0, true);
  prPart(); prNoRim(); prCap(f(19.6, 4.2), f(23.4, 1.8), 2 * k, 1 * k, LCB_R.tip); prPart(); prNoRim(); prCap(q(14, 0.4), q(18, 2.4), 1.9 * k, 0.9 * k, LCB_R.tip); for (const [x, y] of [[-3, -5.4], [1, -7], [3, 6], [-2, 4.6]]) { const c = f(x, y); clbSpeck(c, LCB_SK[6], 0, true); clbSpeck(clbOff(c, 0, 1), LCB_SK[2], 0, true); } void t1; void t2;
}
function lcbDraw(p, st) {
  const R = LCB_R, F = lcbFrame(p), { c, U } = F; prBegin(-96, -128, 96, 26); const m = (A, B, r, q, z) => [A.x, A.y, B.x, B.y, r, q, z || 0], on = p.lg, mk = (x, y, id, up) => { const n = hash2(Math.floor((x - c.x) / 3), Math.floor((y - c.y) / 3), 4); return (n > 0.8 ? 0.14 : n < 0.14 ? -0.12 : 0) + (up > 0.7 ? 0.1 + 0.08 * on : 0); };
  // legs: three a side, over like brackets, each on its own beat
  const leg = (s, i, far) => { const hip = U(s * (6 + 3.4 * i), 4), ph = p.wk * (s > 0 ? 1 : 1) + i * 0.33 + (s > 0 ? 0 : 0.5), g = clbStep(ph, 13, 6), w = p.wg, x = p.bx * 0.35 + s * (17 + 10 * i) * p.ls + g[0] * w + (p.ls < 0.5 ? 0 : 0), y = -g[1] * w + (far ? -3 : 1 + i * 0.6) + p.drop, ft = { x, y }, k = clbBend(hip, ft, 13 + i * 1.6, 16 + i * 2.4, s > 0 ? -1 : 1), X = far ? R.shF : R.sh; prPart(); prCap(hip, k, 3, 2.6, X); prPart(); prCap(k, clbMix(k, ft, 0.7), 2.5, 1.5, X); prPart(); prCap(clbMix(k, ft, 0.62), ft, 1.6, 0.6, R.claw); clbSpeck(clbOff(k, 0, -1), X.h, 0, true); if (!far) clbSpeck(clbMix(k, ft, 0.55), R.tip.l, 0, true); };
  for (const s of [-1, 1]) leg(s, 1.5, true); lcbLamp(p); for (const s of [-1, 1]) for (const i of [2, 1, 0]) leg(s, i, false);
  // the small claw's arm goes behind the front of it, the big one's in front
  const arm = (S, h, a, k, side, r) => { const w = castAt(h, a)(-7 * k), e = clbBend(S, w, 13, 13, side); prPart(); prCap(S, e, r, r * 0.84, R.sh); prPart(); prCap(e, w, r * 0.9, r * 1.05, R.sh); clbSpeck(clbOff(e, 0, -r + 1), R.sh.h, 0, true); clbSpeck(clbOff(e, 1, -r + 1), R.tip.l, 0, true); };
  const sm = { x: p.sx, y: p.sy }, bg = { x: p.cx, y: p.cy }; arm(U(-13, -1), sm, p.sa, 0.62, 1, 3); lcbClaw(sm, p.sa, p.so, 0.62, Math.cos(p.sa * D2R) < 0 ? -1 : 1, mk);
  // the front of it
  wndSculpt([{ m: [m(U(-9, 3), U(9, 3), 8, 8)], k: 0.5, fur: 0, len: 0 }], LCB_UN, { step: 60, mark: (x, y) => ((Math.floor(y - c.y) & 3) === 0 ? -0.14 : 0) }); wndSculpt([{ m: [m(U(-12, -2), U(12, -2), 8.4, 8.4), m(U(-6, -5), U(6, -5), 8, 8, 2), m(U(-15, 0), U(-9, -1), 6, 7), m(U(15, 0), U(9, -1), 6, 7)], k: 0.4, fur: 0, len: 0 }], LCB_SK, { step: 60, mark: mk });
  for (const [x, y] of [[-11, -7], [-5, -10], [2, -9], [8, -8], [13, -4], [-14, -2]]) { clbSpeck(U(x, y), LCB_SK[7], 0, true); clbSpeck(clbOff(U(x, y), 0, 1), LCB_SK[2], 0, true); } for (const i of [-2, -1, 0, 1, 2]) prLine(U(i * 4 - 1, 5.6), U(i * 4 + 1, 5.6), LCB_UN[1], true);
  // feelers, and eyes on stalks
  const e = p.el; for (const s of [-1, 1]) { const a = U(s * 3, -6), t = p.tm * 0.4 + s, b = { x: a.x + s * (13 + 4 * e) - p.sw * 0.6, y: a.y - 13 - 8 * e + 2 * Math.sin(t) }, k = clbHang(a, b, -7, 6); prPart(); prNoRim(); prChain(k, k.map((_, i) => 1 - i * 0.12), R.ant); }
  for (const s of [-1, 1]) { const a = U(s * 5.4, -7), b = { x: a.x + s * (1.5 + p.ea) - p.sw * 0.2, y: a.y - 2 - 7.4 * e }; if (e < 0.08) continue; prPart(); prCap(a, b, 2, 1.5, R.sh); prPart(); prEll(b, 3.5, p.lid > 0.5 ? 2 : 3.7, p.lid > 0.5 ? R.sh : R.eye); if (p.lid > 0.5) prLine(clbOff(b, -3, 0), clbOff(b, 2.6, 0), LCB_C.k, true); else { clbSpeck(clbOff(b, -1 + p.lk * 0.6, -2), LCB_C.w, 0, true); clbSpeck(clbOff(b, p.lk * 0.6, -2), LCB_C.w, 0, true); clbSpeck(clbOff(b, 1 + p.lk * 0.6, 1), on > 0.1 ? LCB_FL[4] : LCB_DK[4], 0, true); } }
  arm(U(13, -1), bg, p.ca, 1.12, Math.cos(p.ca * D2R) < -0.4 ? 1 : -1, 4); lcbClaw(bg, p.ca, p.co, 1.12, Math.cos(p.ca * D2R) < -0.2 ? -1 : 1, mk); a4Lit('shore');
}
sfkArt('lampcrab', LCB_POSES, lcbDraw, { rim: '#ffe8c0', piv: 14, hitY: 22, stride: 22, smooth: { hold: { ln: 0.5, la: 0.5 } }, wants: v => v.u.lcbHid, wantPose: () => 'hi',
  live(p, q, k, v, t, M) {
    // it can't keep still: a bit to the left, a bit to the right, a snap at nothing, an eye each way
    p.h += 1.3 * Math.sin(q * 2.3) * k; p.ln += 1.4 * Math.sin(q * 0.9) * k; p.la += 1.8 * Math.sin(q * 0.9 - 0.7) * k; p.lk = Math.round(1.6 * Math.sin(q * 0.7)); p.ea += 1.6 * Math.sin(q * 1.9) * k; const c = q % 5.6; if (c > 3 && c < 3.5) { const z = c - 3; p.co += (z < 0.18 ? 40 * z / 0.18 : z < 0.24 ? lerp(40, -20, (z - 0.18) / 0.06) : lerp(-20, 0, (z - 0.24) / 0.26)) * k; } if (c > 3.6 && c < 3.9) p.so += 30 * Math.sin((c - 3.6) / 0.3 * Math.PI) * k; p.cy += 2 * Math.sin(q * 1.4) * k; p.sy += 2 * Math.sin(q * 1.6 + 1) * k; if (q % 3.7 < 0.13) p.lid = 1; if (v) v.lcbQ = c; void t; void M;
  },
  state(v, p, t, a) {
    const u = v.u, S = a && a.sf, s = a ? t - a.t0 : 0; const lit = u.lcbLit === false || t < (u.lcbAt || 0) ? 0 : 1, F = View.F; if (v.lcbL == null) v.lcbL = lit; const dt = clamp(t - (v.lcbT || t), 0, 0.1); v.lcbT = t; v.lcbL += clamp(lit - v.lcbL, -dt * 5, dt * 2.4); if (!u.down && F) { p.lg = p.lg * v.lcbL; if (v.lcbHot) p.lg = Math.min(1.25, p.lg * 1.25); } p.gb = u.lcbGone ? 1 : 0; p.gt = u.lcbGone && !lit && t - (v.lcbOutT || -9) < 1.6 ? 1 : 0;
    // the windmill: round the shoulder, and it pulls the rest of it about
    if (S && S.mill && s > S.mill[0] && s < S.mill[1] && !a.done) { const [m0, m1, n] = S.mill, k = (s - m0) / (m1 - m0), g = -112 * D2R - (Math.pow(k, 1.35) * n) * TAU, r = 32, cx = 13 + p.bx, cy = -p.h - 3; const w = Math.min(1, k * 8, (1 - k) * 9); p.cx = lerp(p.cx, cx + Math.cos(g) * r, w); p.cy = Math.min(-9, lerp(p.cy, cy + Math.sin(g) * r, w)); p.ca = lerp(p.ca, g / D2R + 360 * Math.round((p.ca - g / D2R) / 360), w); p.ln += 7 * Math.cos(g) * w; p.la -= 9 * Math.cos(g - 0.6) * w; p.h += 4 * Math.max(0, -Math.sin(g)) * w; v.lcbG = g; }
    void F;
  },
  art: { tall: 74, wide: 84, front: 34, mass: 1.1, face: { x: 0, y: -26 }, hitX: 6, hurt: (h, p) => ({ ln: p.ln - 7, bx: p.bx - 5, la: p.la - 12, el: 0.4, lid: 1, ea: p.ea + 4, co: p.co + 24, so: p.so + 20, h: p.h - 3 }) } });
