'use strict';
// AREAS 1 TO 3, AGAIN: the Sawyers (docs/plan/90-areas-1-to-3-again.md). Loaded last; their rules are in js/foes/sawyers-moves.js, their drawings in js/foes/sawyers.js.
// Two sisters and one saw. You only ever pull: whoever pulls lies back with all of her weight, the other lets go with her arms and comes along with her body. They do this every day, and they treat you like a trunk.
// Everything they leave behind is wood: pale sawdust, bark, boughs, needles, moss out of the joints.
//   new channels:  b_ro t_ro  how far her trunk is laid over from the hips (degrees, forward is plus)      b_hf t_hf  -1: her head is turned the other way      ed  the teeth shine (the saw is sharp)
//   worked out while it's drawn (state, below):  t_rl  head over heels in the air      fi  who has the file, and how far along the stroke is (1 to 2 the big one, 3 to 4 the thin one)

// ---------------------------------------------------------------- their faces: no mouths
SYB.head[10] = '..aSSSSSSSSs....'; SYB.head[11] = '..1asSSSSSsa....'; SYB.head[12] = '...aassSSssa....'; SYT.head[11] = '....aSSSSSSa....'; SY_TURNED.delete(SYB.head); SY_TURNED.delete(SYT.head);
{ const N = { b_ro: 0, t_ro: 0, b_hf: 1, t_hf: 1, ed: 0, t_rl: 0, fi: 0 }; for (const k in SY_POSES) for (const c in N) if (SY_POSES[k][c] === undefined) SY_POSES[k][c] = N[c]; for (const c in N) if (SY_POSE0[c] === undefined) SY_POSE0[c] = N[c]; }
{ const S = SY_POSES._sm; if (S) { S.hold.b_ro = S.hold.t_ro = 0.4; if (S.stage && typeof smStage === 'function') smStage(ART.sawyers, { chest: ['b_ro', 't_ro'] }); } }

// ---------------------------------------------------------------- the two of them: a trunk that turns at the hips, heels that come up, a whole body that can go over
const reSyRot = (o, c, s, x, y) => ({ x: x + (o.x - x) * c - (o.y - y) * s, y: y + (o.x - x) * s + (o.y - y) * c });
// (an elbow on its way from one side to the other swings round underneath, behind her. It used to go straight through the line from shoulder to hand: the arm shrank to a stump and the fist slid over her chin)
const reSyElb = (s, h, e, L, d) => { const w = 1 - Math.abs(e); if (w < 0.02) return syElbow(s, h, e, L); const dx = h.x - s.x, dy = h.y - s.y, D = clamp(Math.hypot(dx, dy), 0.5, L * 2 - 0.05), o = Math.sqrt(Math.max(0, L * L - D * D / 4)), x = -dy / D * e - 0.4 * d * w, y = dx / D * e + 0.92 * w, m = Math.hypot(x, y) || 1; return { x: (s.x + h.x) / 2 + x / m * o, y: (s.y + h.y) / 2 + y / m * o }; };
syRig = function (C, p) {
  const g = k => p[C.k + k] || 0, go = clamp(g('go'), 0, 1), q = { ff: g('ff'), fb: g('fb'), ffy: g('ffy'), fby: g('fby'), drop: g('drop'), lean: g('lean'), rEx: 0, rEy: 0, lEx: 0, lEy: 0, rHx: g('rx'), rHy: g('ry'), lHx: g('lx'), lHy: g('ly') }, up = g('y');
  let tip = g('tip'), rr = 0;
  if (go > 0.02) {          // (walking: the standing foot goes back under her, the other one swings through with its heel up; her hips dip as they pass each other)
    const ph = g('g') * Math.PI, s = Math.sin(ph), c = Math.cos(ph), A = C.step * 0.42;
    q.ff = lerp(q.ff, 1 + A * s, go); q.fb = lerp(q.fb, 1 - A * s, go); q.ffy = lerp(q.ffy, Math.max(0, c) * 5, go); q.fby = lerp(q.fby, Math.max(0, -c) * 5, go);
    q.drop += go * (2 * Math.abs(s) - 0.5); q.lean += go * 1.5; tip += go * 2 * Math.abs(s); rr = go;
  }
  const f0 = g('f') * 2.2, f = Math.abs(f0) < 0.4 ? (f0 < 0 ? -0.4 : 0.4) : clamp(f0, -1, 1), X = g('x'), sd = f < 0 ? -1 : 1, G = castRig(C, q), ro = Math.round(g('ro') / 4) * 4, cr = Math.cos(ro * D2R), sr = Math.sin(ro * D2R), U = o => (ro ? reSyRot(o, cr, sr, 0, G.hipY) : o);
  const rl = g('rl') * sd, cl = Math.cos(rl * D2R), sl = Math.sin(rl * D2R), px = X + f * (3 + G.lean * 0.4), py = G.hipY - up - 4, M = o => { const z = { x: X + f * o.x, y: o.y - up }; return rl ? reSyRot(z, cl, sl, px, py) : z; };
  const T = { M, f, X, up, tip, lean: G.lean, hipY: G.hipY, headY: G.headY, s: sd, ro, rl, hf: (g('hf') || 1) < 0 ? -1 : 1, nk: U({ x: G.lean, y: G.headY + 16 }) }; T.neck = M(T.nk); T.hip = M({ x: 0, y: G.hipY });
  for (const [k, fy] of [['front', q.ffy], ['back', q.fby]]) { const F = G[k].F, z = up > 5 ? 0.75 : clamp(fy / 4, 0, 1) * (rr ? 0.8 : 1); T[k] = { H: M(G[k].H), K: M(G[k].K), F: M(F), A: M({ x: F.x - 1, y: F.y + 0.8 - z }), O: M({ x: F.x + C.leg + 1.4 - z, y: F.y + 1 + z * 3 }) }; }
  T.sR = M(U(G.sR)); T.sL = M(U(G.sL)); T.hand = M(G.hand); T.handL = M(G.handL);
  if (g('two') > 0) T.handL = ntMix(T.handL, { x: T.hand.x + T.s * 1.5, y: T.hand.y - 5 }, smooth(clamp(g('two'), 0, 1)));
  const fit = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y), m = C.L * 2 - 0.3; return d > m ? ntMix(s, h, m / d) : h; };
  T.hand = fit(T.sR, T.hand); T.handL = fit(T.sL, T.handL);
  T.elR = reSyElb(T.sR, T.hand, g('re') * T.s, C.L, T.s); T.elL = reSyElb(T.sL, T.handL, g('le') * T.s, C.L, T.s);
  return T;
};
// a letter map turned by any angle about a point, each row slid along first (a body that leans and is laid over)
function reSyStamp(rows, pal, x, y, ang, pvx, pvy, slide) {
  let A = ((ang % 360) + 540) % 360 - 180; const half = Math.abs(A) > 90; if (half) A -= Math.sign(A) * 180;
  const a = A * D2R, t = -Math.tan(a / 2), s = Math.sin(a), X = Math.round(x), Y = Math.round(y), PX = Math.round(pvx), PY = Math.round(pvy);
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j], sh = slide ? Math.round(slide(j)) : 0;
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i]]; if (c === undefined) continue; let dx = X + i + sh - PX, dy = Y + j - PY; if (half) { dx = -dx; dy = -dy; }
      const x1 = dx + Math.round(t * dy), y1 = dy + Math.round(s * x1), x2 = x1 + Math.round(t * y1), qx = PX + x2 - PR.ox, qy = PY + y1 - PR.oy; if (qx < 0 || qy < 0 || qx >= PR.w || qy >= PR.h) continue;
      PR.col[qy * PR.SW + qx] = c; PR.id[qy * PR.SW + qx] = PR.cur;
    }
  }
}
syTorso = function (C, G, ch) { const m = syTurn(C.torso, G.f, C.tw), n = C.torso.length; prPart(); reSyStamp(m.rows, ch, G.hip.x + m.x, Math.round(G.hip.y) - (n - 2), G.s * G.ro + G.rl, G.hip.x, G.hip.y, j => G.f * G.lean * (1 - j / (n - 2))); };
syLegs = function (C, G, R) {
  const r = C.leg;
  for (const [L, W] of [[G.back, R.woolF], [G.front, R.wool]]) {
    const m = ntMix(L.K, L.F, 0.45), dx = L.F.x - L.K.x, dy = L.F.y - L.K.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    prPart(); prCap(L.H, L.K, r, r * 0.9, W); prPart(); prCap(L.K, m, r * 0.9, r * 0.85, W); prPart(); prCap(m, L.F, r * 0.78, r * 0.74, R.boot);
    prPart(); prCap(ntOff(m, -nx * r * 0.5, -ny * r * 0.5), ntOff(m, nx * r * 0.5, ny * r * 0.5), 1, 1, R.boot); prLine(ntOff(m, -nx * r * 0.6, -ny * r * 0.6 - 0.5), ntOff(m, nx * r * 0.6, ny * r * 0.6 - 0.5), R.boot.h, true);
    prPart(); prCap(L.A, L.O, 1.6, 1.4, R.boot); prDot(ntOff(ntMix(L.A, L.O, 0.7), 0, -0.9), R.boot.h);
  }
};
syHeadAt = function (G, x, y) { const a = Math.round(G.tip / 6) * 6 * D2R, dx = (x - 8) * G.hf, dy = y - 16; return G.M({ x: G.nk.x + dx * Math.cos(a) - dy * Math.sin(a), y: G.nk.y + dx * Math.sin(a) + dy * Math.cos(a) }); };
syHead = function (C, G, R, ch, p) {
  const s = G.s * G.hf, sp = G.rl ? Math.min(1, Math.abs(G.rl) / 40) : 0, kt = p[C.k + 'kt'], dir = d => (s < 0 ? 180 - d : d) + G.rl - G.s * 55 * sp, m = syTurn(C.head, G.f * G.hf, 8), hy = Math.round(G.neck.y), hx = Math.round(G.neck.x);
  if (C === SYT) { prPart(); prChain(ntCurve(syHeadAt(G, 2, 8), dir(lerp(118, kt, 0.7)), 8, 3, 0.75 * (1 - sp)), [1.5, 1.8, 1.8, 1.7, 1.6, 1.4, 1.5, 0.7], R.hair); }
  for (const d of [kt, kt + 26]) { prPart(); prNoRim(); prChain(ntCurve(syHeadAt(G, 1, 5), dir(d), 4, 2.2, 0.4 * (1 - sp)), [1.3, 1.2, 0.9, 0.5], R.red); }
  prPart(); reSyStamp(m.rows, ch, hx + m.x, hy - 16, Math.round(G.tip / 6) * 6 * G.s + G.rl, hx, hy);
};
// the saw: as it was, and when it has been sharpened its teeth stand out white along the whole blade (ed: how far along they're done)
const reSySaw0 = sySaw, reSyW = PK('#ffffff'), reSyWl = PK('#c4e4ee');
sySaw = function (P, R, glint, te, ed = 0, back = 0) {
  reSySaw0(P, R, glint, te); if (ed < 0.02) return; const n = P.length, w = Math.abs(te) < 0.15 ? 0.15 : te;
  for (let i = 0; i < n - 1; i++) { if ((back ? 1 - (i + 1) / (n - 1) : i / (n - 1)) > ed) continue; const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, k = (2 + 2.2 * Math.sin(i / (n - 1) * Math.PI)) * w, m = Math.max(1, Math.round(Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y) / 3));
    for (let j = 0; j < m; j++) { const o = ntMix(P[i], P[i + 1], (j + 0.4) / m), t = ntOff(o, nx * (k + 2.6 * w), ny * (k + 2.6 * w)), g = ntOff(o, nx * (k + 1.2 * w), ny * (k + 1.2 * w)); prDot(t, reSyW); prDot(g, reSyW); prDot(ntOff(g, 1, 0), reSyWl); } }
};
ART.sawyers.draw = function (p, st, o = {}) {
  const ch = castRamps(SY_ALL), R = SY_ALL.R, { B, T, S } = syAll(p); prBegin(-125, -165, 185, 22);
  if (p.lg > 0.5) syLog(p.lgx, p.lgy, R);
  syArm(T.sL, T.elL, T.handL, R, SYT.arm, true); syLegs(SYT, T, R); syTorso(SYT, T, ch); syArm(B.sL, B.elL, B.handL, R, SYB.arm, true); syLegs(SYB, B, R); syTorso(SYB, B, ch);
  sySaw(S, R, p.gl, p.te, p.ed, p.edr || 0); syHead(SYT, T, R, ch, p); syHead(SYB, B, R, ch, p);
  if (p.fi > 0.5) { const G = p.fi > 2.5 ? T : B, h = G.hand; prPart(); const w = p.fi > 2.5 ? 1 : 0; prCap(ntOff(h, -G.s * (4 - w), -1.5 + 2.5 * w), ntOff(h, -G.s * 0.5, 0.5 * w), 1.4, 1.2, R.wood); prPart(); prCap(h, ntOff(h, G.s * 11, 3 - 2 * w), 1.3, 0.9, R.steel); prLine(ntOff(h, 0, -0.8), ntOff(h, G.s * 10, 2 - 2 * w), R.steel.h, true); }
  syArm(T.sR, T.elR, T.hand, R, SYT.arm, false); syArm(B.sR, B.elR, B.hand, R, SYB.arm, false); sprKeep(st, true, o.tint, '#e6ecf4');
};

// ---------------------------------------------------------------- how they work
// one of them by where things are on the floor: x her hips, h her hands' end of the saw and how high, wf wb the front and the back foot, ro how far she's laid over. d: moved along by this much, lo: lower down
const reSyBig = (x, h, hy, wf, wb, ro, o = {}, d = 0, lo = 0) => { const l = Math.round(o.lean || 0), dr = Math.round(o.drop || 0); return Object.assign({ f: -1, x: x + d, rx: x - h - 0.6 * l, ry: hy - dr + lo, ff: x - wf, fb: x - wb, ro, two: 1, re: 1, le: 1 }, o); };
const reSyThin = (x, h, hy, wf, wb, ro, o = {}, d = 0, lo = 0) => { const l = Math.round(o.lean || 0), dr = Math.round(o.drop || 0); return Object.assign({ f: 1, x: x + d, rx: h - x - 0.6 * l, ry: hy - dr + lo, ff: wf - x, fb: wb - x, ro, two: 1, re: 1, le: 1 }, o); };
{
  const L = {}, H = { sh: 0, h0: 1, h1: 1 };
  const strokes = (n, d, lo, s) => {
    const o = Object.assign({}, H, s), P = (k, B, T, q) => { L[n + k] = syP(reSyBig(...B, d, lo), reSyThin(...T, d, lo * 1.2), Object.assign({}, o, q)); };
    // (taking hold: both of them square to it, knees bent)
    P('Set', [54, 40, -17, 46, 62, 10, { drop: 4, lean: 1, tip: 6 }], [-56, -38, -21, -46, -64, 10, { drop: 4, lean: 1, tip: 8 }]);
    // the thin one sits back with it, the big one goes along: out over her front foot, up on her toes
    P('ToT', [47, 23, -19, 48, 59, 44, { drop: 4, lean: 2, tip: -4, fby: 3 }], [-67, -54, -17, -48, -62, -34, { drop: 9, lean: -2, tip: -4 }], { cy: 2 });
    // and the big one pulls: hips first, arms straight. Halfway, the blade at its fastest
    P('PullB', [56, 46, -14, 48, 61, -14, { drop: 7, lean: -1, tip: 2 }], [-55, -32, -19, -47, -63, 24, { drop: 5, lean: 2, tip: 12 }]);
    P('FarB', [65, 55, -11, 51, 61, -46, { drop: 9.4, lean: -2, tip: -8 }], [-50, -21, -20, -47, -66, 50, { drop: 5, lean: 4, tip: 14, fby: 4 }]);
    P('FarB2', [66, 56, -11, 52, 61, -50, { drop: 10, lean: -2, tip: -4 }], [-51, -21, -19, -47, -66, 52, { drop: 7, lean: 4, tip: 20, fby: 4 }], { cy: 1 });
    // the mirror of it
    P('PullT', [54, 33, -17, 48, 60, 20, { drop: 5, lean: 1, tip: 8 }], [-60, -46, -15, -47, -62, -18, { drop: 8, lean: -1, tip: 0 }]);
    P('FarT', [46, 20, -20, 48, 59, 50, { drop: 4, lean: 4, tip: -8, fby: 4 }], [-70, -56, -13, -49, -63, -48, { drop: 12.6, lean: -3, tip: -10 }]);
    P('FarT2', [45, 18, -20, 48, 59, 54, { drop: 5, lean: 5, tip: -4, fby: 4 }], [-72, -58, -13, -50, -63, -52, { drop: 13.6, lean: -3, tip: -6 }], { cy: 1 });
  };
  strokes('reSyC', 0, 3, { adv: 1, dz: -10 }); strokes('reSyT', SY_TREE, 4, { dz: SY_UP });
  const at1 = Object.assign({ adv: 1, dz: -10 }, H), P1 = (k, B, T, q) => { L[k] = syP(reSyBig(...B, 0, 3), reSyThin(...T, 0, 4), Object.assign({}, at1, q)); };
  // between the bites the saw hangs slack, down in front of their feet. It goes tight, jumps up, and is in them
  P1('reSyCSet', [54, 40, -9, 46, 62, 16, { drop: 6, lean: 1, tip: 10 }], [-56, -38, -11, -46, -64, 18, { drop: 7, lean: 1, tip: 14 }], { cy: 7 });
  P1('reSyCToT', [47, 23, -8, 48, 59, 50, { drop: 5, lean: 2, tip: 0, fby: 3 }], [-67, -54, -8, -48, -62, -30, { drop: 10, lean: -2, tip: 4 }], { cy: 9 });
  P1('reSyCPullB', [56, 46, -19, 48, 61, -14, { drop: 7, lean: -1, tip: 2 }], [-55, -32, -24, -47, -63, 24, { drop: 5, lean: 2, tip: 12 }]);
  P1('reSyCFarB', [65, 55, -15, 51, 61, -46, { drop: 9.4, lean: -2, tip: -8 }], [-50, -21, -23, -47, -66, 50, { drop: 5, lean: 4, tip: 14, fby: 4 }]);
  P1('reSyCFarB2', [64, 54, -8, 52, 61, -42, { drop: 10, lean: -2, tip: 0 }], [-52, -24, -8, -47, -66, 54, { drop: 8, lean: 4, tip: 22, fby: 4 }], { cy: 8 });
  P1('reSyCPullT', [54, 33, -20, 48, 60, 20, { drop: 5, lean: 1, tip: 8 }], [-60, -46, -21, -47, -62, -18, { drop: 8, lean: -1, tip: 0 }]);
  P1('reSyCFarT', [46, 20, -23, 48, 59, 50, { drop: 4, lean: 4, tip: -8, fby: 4 }], [-70, -56, -18, -49, -63, -48, { drop: 12.6, lean: -3, tip: -10 }]);
  P1('reSyCFarT2', [46, 22, -7, 48, 59, 54, { drop: 6, lean: 4, tip: 0, fby: 4 }], [-70, -57, -7, -50, -63, -44, { drop: 13.6, lean: -3, tip: -2 }], { cy: 9 });
  // (they throw themselves back first, with the saw still low; then it's up and in)
  P1('reSyCGoB', [51, 34, -9, 48, 60, 20, { drop: 6, lean: 1, tip: 2, fby: 1 }], [-61, -43, -10, -47, -62, 0, { drop: 7.5, lean: 0, tip: 8 }], { cy: 4 });
  P1('reSyCGoT', [59, 44, -9, 50, 60, -12, { drop: 7.5, lean: -1, tip: 4 }], [-56, -34, -10, -47, -64, 20, { drop: 8, lean: 2, tip: 12, fby: 2 }], { cy: 4 });
  P1('reSyCGoH', [51, 35, -9, 48, 60, 18, { drop: 7, lean: 1, tip: 0, fby: 2 }], [-61, -44, -10, -48, -64, -6, { drop: 10, lean: 0, tip: 4 }], { cy: 4 });
  // the third: the big one goes all the way down, and the thin one is pulled off her heels
  P1('reSyHeave', [56, 48, -21, 48, 61, -20, { drop: 8, lean: -2, tip: -2 }], [-52, -30, -27, -47, -66, 40, { drop: 4, lean: 4, tip: 8, fby: 4 }]);
  P1('reSyHeaveF', [75, 62, -16, 61, 66, -62, { drop: 11, lean: -3, tip: -16 }], [-46, -14, -26, -50, -62, 66, { y: 6, drop: 2, lean: 5, tip: -20, ffy: 7, fby: 11 }], { sw: 1.4 });
  P1('reSyHeaveL', [75, 63, -9, 61, 66, -54, { drop: 11, lean: -2, tip: -4 }], [-38, -14, -9, -24, -56, 40, { drop: 11, lean: 4, tip: 14, fby: 3 }], { cy: 5 });
  P1('reSyRest', [73, 62, -8, 60, 66, -16, { drop: 10.6, lean: 0, tip: 10 }], [-39, -18, -9, -26, -50, 26, { drop: 9, lean: 2, tip: 16 }], { cy: 7 });
  P1('reSyRise', [64, 50, -11, 56, 70, 22, { drop: 4, lean: 2, tip: 12 }], [-40, -30, -13, -32, -50, 12, { drop: 3, lean: 1, tip: 8 }], { cy: 6 });
  Object.assign(L, {
    // in: the big one goes past them with her end and the thin one stays on this side, the saw hanging between
    reSyRun: syP({ x: 38, rx: -10, ry: -19, lx: 10, ly: -18, ro: 10, lean: 3, tip: 4, drop: 2 }, { x: -26, rx: 12, ry: -22, lx: 4, ly: -24, ro: 8, lean: 3, tip: 4, drop: 2 }, Object.assign({}, H, { adv: 0.3, dz: -6, cy: 9 })),
    reSyPass: syP({ x: 58, rx: -10, ry: -18, lx: 12, ly: -19, ro: 14, lean: 4, tip: 6, drop: 3 }, { x: -52, rx: 14, ry: -22, lx: 8, ly: -24, ro: 2, lean: 2, tip: 6, drop: 3 }, Object.assign({}, H, { adv: 1, dz: -10, cy: 3 })),
    reSyLift: syP({ x: 50, f: -1, two: 1, rx: 11, ry: -14, re: 1, drop: 2, lean: 2, ro: 8, tip: 6 }, { x: -44, f: -1, two: 1, rx: -9, ry: -15, re: 1, le: 1, drop: 1, lean: 2, ro: 8, tip: 4 }, Object.assign({}, H, { adv: 1, dz: -10, cy: 6 })),
    reSyCarry: syP({ x: 45, f: -1, two: 1, rx: 11, ry: -14, re: 1, drop: 1, lean: 3, ro: 8, tip: 4 }, { x: -40, f: -1, two: 1, rx: -9, ry: -16, re: 1, le: 1, drop: 1, lean: 3, ro: 8, tip: 2 }, Object.assign({}, H, { adv: 0.5, dz: -6, cy: 5 })),
    reSyHome: syP({ x: 17, f: -1, lean: 3, ro: 6, drop: 1 }, { x: -15, f: -1, lean: 2, ro: 5, drop: 1 }),
  });

  // ---- Timber. Out from under it before it has begun to go; the saw goes up on their shoulders; they stand with their backs to it
  const D = SY_TREE, up = { dz: SY_UP };
  Object.assign(L, {
    reTiRun: syP({ x: 40, ro: 10, lean: 3, tip: 4, drop: 1 }, { x: 4, ro: 8, lean: 3, tip: 4, drop: 1 }, { dz: 12 }),
    reTiAt: syP({ x: D + 42, rx: -9, ry: -16, lx: 10, ly: -18, ro: 8, lean: 3, drop: 3 }, { x: D - 46, rx: 12, ry: -18, lx: 8, ly: -22, ro: 6, lean: 2, drop: 3 }, Object.assign({ cy: 6 }, up, H)),
    // the saw comes out of the cut; the big one looks at the trunk, once, and that's all
    reTiOut: syP(reSyBig(52, 38, -20, 50, 62, 4, { drop: 2, tip: 0 }, D), reSyThin(-60, -42, -24, -50, -66, 0, { drop: 2, tip: 4 }, D), Object.assign({ cy: 4 }, up, H)),
    reTiGo: syP({ x: D + 8, f: -1, ro: 6, lean: 2, drop: 2, tip: 8, rx: 11, ry: -20, lx: 3, ly: -13 }, { x: D - 48, f: -1, ro: 4, lean: 2, drop: 1, tip: 8, rx: -4, ry: -22, lx: -9, ly: -24 }, Object.assign({}, H, up, { cy: 9 })),
    reTiShld: syP({ x: D - 26, f: -1, drop: 1, tip: 6 }, { x: D - 60, f: -1, drop: 1, tip: 8 }, up),
    reTiShldF: syP({ x: D - 26, f: -1, drop: 2, tip: 10, lean: 1 }, { x: D - 60, f: -1, drop: 2, tip: 12, lean: 1 }, up),
    reTiJolt: syP({ x: D - 26, f: -1, drop: 5, tip: 14, lean: 2 }, { x: D - 60, f: -1, drop: 6, tip: 16, lean: 2 }, Object.assign({ sw: 1.4 }, up)),
    // the thin one draws her sleeve along the teeth. The big one waits
    reTiWipe: syP({ x: D - 26, f: -1, drop: 1.5, tip: 4 }, { x: D - 60, f: -1, drop: 2, tip: 20, lean: 1, rx: -4, ry: -23, lx: 13, ly: -25 }, up), reTiWipe2: syP({}, { rx: -10, ry: -24, tip: 24 }, {}, null || undefined),
    reTiHome: syP({ x: 17, f: -1, lean: 3, ro: 6, drop: 1 }, { x: -15, f: -1, lean: 2, ro: 5, drop: 1 }),
  });
  L.reTiWipe2 = syP({ tip: 2 }, { lx: 4, ly: -27, tip: 22 }, {}, L.reTiWipe);

  // ---- Springboard. The big one turns round and takes her end; the thin one jumps on the other; it goes right down, and the big one hangs in it with all her weight
  const own = (o, h, y) => Object.assign({ two: 1, rx: h, ry: y, re: 1, le: 1, f: -1, x: 16 }, o), free = (x, y, cx, cy, o) => Object.assign({ adv: 1, sh: 0, h0: 1, h1: 0, s1x: x, s1y: y, cx, cy }, o);
  Object.assign(L, {
    reSpRun: syP({ x: 18, ro: 10, lean: 3, tip: 4, drop: 1 }, { x: -16, ro: 8, lean: 3, tip: 4, drop: 1 }, { adv: 1 }),
    reSpSet: syP(own({ ff: 10, fb: -9, drop: 4, ro: 8, lean: 1, tip: 6 }, 13, -19), { x: -66, ff: 7, fb: -9, ro: 4, drop: 2, lx: 8, ly: -24, rx: -6, ry: -20 }, free(-52, -26, 0, 10)),
    reSpCrouch: syP(own({ ff: 11, fb: -10, drop: 5, ro: 4, lean: 1, tip: 8 }, 13, -20), { x: -76, ff: 11, fb: -12, ro: 34, lean: 2, tip: 4, drop: 10, rx: -16, ry: -14, lx: -12, ly: -13 }, free(-52, -25, 0, 10)),
    reSpHop: syP(own({ ff: 12, fb: -7, drop: 5, ro: -6, tip: 2 }, 12, -21), { x: -62, y: 32, ff: 9, fb: 3, ffy: 9, fby: 13, ro: 10, lean: 2, tip: 14, rx: 5, ry: -42, lx: 13, ly: -40, re: -1 }, free(-51, -25, 0, 10)),
    reSpOn: syP(own({ ff: 13, fb: -2, x: 18, drop: 5.6, ro: -20, lean: -1, tip: 0 }, 12, -23), { x: -50, y: 19, ff: 5, fb: -5, ro: 24, lean: 1, drop: 8, tip: 10, rx: -8, ry: -26, lx: 12, ly: -28 }, free(-49, -17, -2, 12)),
    // (held: the blade a bow under her boots, the big one hanging back from it)
    reSpBend: syP(own({ ff: 13.5, fb: 4, x: 21, drop: 6, ro: -36, lean: -2, tip: 0 }, 14, -25), { x: -42, y: 13, ff: 5, fb: -5, ro: 46, lean: 1, drop: 12, tip: -14, rx: -14, ry: -14, lx: -11, ly: -12 }, free(-43, -13, -3, 21)),
    reSpBend2: syP(own({ ff: 14, fb: 4.5, x: 23, drop: 6.8, ro: -44, lean: -3, tip: -6 }, 15, -26), { x: -38, y: 10, ff: 5, fb: -5, ro: 54, lean: 1, drop: 13.6, tip: -20, rx: -18, ry: -15, lx: -15, ly: -13 }, free(-39, -10, -4, 21, { sw: 0.7 })),
    reSpThrow: syP(own({ ff: 14, fb: 1, x: 20, drop: 7, ro: -34, lean: -2, tip: -14 }, 13, -25), { x: -24, y: 46, ff: -3, fb: -8, ffy: 0, fby: 2, ro: 8, lean: 2, drop: -1, tip: -14, rx: 4, ry: -50, lx: 10, ly: -52, re: -1 }, free(-30, -50, -10, 2, { sw: 1 })),
    // over: knees up to her chin, arms round them
    reSpTuck: syP(own({ ff: 12, fb: -7, drop: 5, ro: -16, tip: -18 }, 12, -21), { x: 22, y: 88, ff: 9, fb: 6, ffy: 17, fby: 14, ro: 40, lean: 2, drop: 0, tip: 26, rx: 12, ry: -16, lx: 14, ly: -18, re: 1 }, free(-43, -38, 0, 6, { sw: 3 })),
    // and out of it, long and straight, boots together
    reSpOpen: syP(own({ ff: 11, fb: -9, drop: 4, ro: -8, tip: -14 }, 12, -20), { x: 72, y: 84, ff: 10, fb: 7, ffy: 6, fby: 8, ro: -14, lean: -1, tip: 6, rx: -20, ry: -44, lx: -12, ly: -49, re: -1 }, free(-46, -34, 0, 7, { sw: 3 })),
    // (falling: her arms stream up behind her. At the blow they've come down as far as her shoulders, and they snap past her hips)
    reSpFall: syP(own({ ff: 11, fb: -9, drop: 4, ro: -2, tip: -11 }, 12, -20), { x: 88, y: 31, ff: 13, fb: 10, ffy: 5, fby: 7, ro: -32, lean: -2, tip: 10, rx: -25, ry: -41, lx: -19, ly: -47, re: -1 }, free(-49, -29, 0, 7, { sw: 2 })),
    reSpStomp: syP(own({ ff: 11, fb: -9, drop: 4, ro: 0, tip: -10 }, 12, -20), { x: 92, y: 14, ff: 14, fb: 11, ffy: 6, fby: 7, ro: -34, lean: -2, tip: 12, rx: -28, ry: -28, lx: -25, ly: -34, re: -1 }, free(-50, -27, 0, 7, { sw: 2 })),
    reSpFold: syP({ tip: -8 }, { x: 101, y: 19, ff: 8, fb: 5, ffy: 9, fby: 9, drop: 5, ro: 26, lean: 1, tip: 16, rx: -11, ry: -22, lx: 13, ly: -24, re: 1 }, { sw: 2 }), reSpOff: null, reSpLand: null, reSpLandF: null,
    reSpHome: syP({ x: 17, f: -1, lean: 3, ro: 6, drop: 1 }, { x: -15, f: -1, lean: 2, ro: 5, drop: 1 }),
  });
  L.reSpFold = syP({ tip: -8 }, { x: 95, y: 13, ff: 9, fb: 6, ffy: 6, fby: 6, drop: 6, ro: 30, lean: 1, tip: 14, rx: -17, ry: -14, lx: -13, ly: -17, re: 1 }, { sw: 2 }, L.reSpStomp);
  // off them again with both legs, over backward above her sister's head, and down where the other end of the saw is waiting for her hand (where she is in the air: state)
  L.reSpOff = syP({ tip: -14, ro: -4 }, { x: 60, y: 52, ff: 12, fb: 9, ffy: 2, fby: 4, ro: -22, lean: -2, tip: -8, drop: 0, rx: -9, ry: -47, lx: 3, ly: -51, re: -1 }, { sw: 1.5 }, L.reSpStomp);
  L.reSpOver = syP({ tip: -20, ro: -6 }, { x: 10, y: 66, ff: 9, fb: 6, ffy: 16, fby: 13, ro: 34, lean: 2, tip: 18, drop: 0, rx: 12, ry: -17, lx: 14, ly: -19, re: 1 }, { sw: 1.2 }, L.reSpStomp);
  L.reSpLand = syP({ tip: 2, ro: 6 }, { x: -62, y: 0, ff: 11, fb: -11, ffy: 0, fby: 0, ro: 34, lean: 2, drop: 11, tip: 4, rx: 12, ry: -33, lx: -14, ly: -28, re: 1 }, { sw: 1.4 }, L.reSpStomp);
  L.reSpLandF = syP({ ro: 10, tip: 4 }, { ro: 16, drop: 6, tip: 6, rx: 13, ry: -29, two: 1, fb: -9 }, { sw: 0.7, h1: 1 }, L.reSpLand);

  // ---- Whet. Round to face each other, down on the log, two heads over one line, the teeth up
  const file = { sh: 0, h0: 0, h1: 0, s0x: 43, s0y: -13, s1x: -43, s1y: -14, cy: 0, te: -1 };
  Object.assign(L, {
    reWhTurn: syP({ x: 20, f: -1, drop: 2, rx: 8, ry: -20, lx: -11, ly: -22, re: 1, tip: 6 }, { x: -20, f: 1, drop: 2, rx: 9, ry: -24, lx: -12, ly: -25, re: 1, tip: 6 }, Object.assign({}, file, { s0y: -24, s1y: -26, te: 0.1, cy: 2 })),
    reWhDown: syP({ x: 25, f: -1, drop: 9, ff: 12, fb: 7, ro: 6, lean: 0, tip: 10, rx: 12, ry: -23, lx: -13, ly: -23, re: 1 }, { x: -25, f: 1, drop: 14.5, ff: 14, fb: 8, ro: 8, lean: 0, tip: 10, rx: 12, ry: -29, lx: -13, ly: -29, re: 1 }, Object.assign({}, file)),
    syWhet: syP({ x: 25, f: -1, drop: 7, ff: 12, fb: 7, ro: 8, lean: 1, tip: 14, rx: 12, ry: -21, lx: -13, ly: -21, re: 1 }, { x: -25, f: 1, drop: 11.5, ff: 14, fb: 8, ro: 10, lean: 1, tip: 16, rx: 12, ry: -27, lx: -13, ly: -26, re: 1 }, Object.assign({}, file)),
  });

  // ---- struck. Whoever it is goes with it; the other one's eyes go to her, and her hand to the blade
  Object.assign(L, {
    reSyHitB: syP({ x: 25, ro: -26, lean: -4, tip: -16, drop: 4, fb: -14, ff: 12, ffy: 5, lx: -17, ly: -19, le: 1, rx: 7, ry: -13, re: 1 }, { x: -17, ro: 12, lean: 2, tip: 16, drop: 3, ff: 9, fb: -10, lx: 11, ly: -34, rx: 17, ry: -30, re: 1 }, { tl: -6, sw: 2.6 }),
    reSyHitT: syP({ x: 17, ro: -10, lean: -2, tip: -8, drop: 5, hf: -1, ff: 11, fb: -8, rx: -13, ry: -13, re: 1, lx: 9, ly: -22 }, { x: -22, ro: -28, lean: -4, tip: -18, drop: 5, fb: -15, ff: 12, ffy: 7, lx: -18, ly: -27, le: 1, rx: 7, ry: -20, re: 1 }, { tl: 6, sw: 2.6 }),
  });
  // the last blow: the big one goes back with it, arms flung, and the thin one folds up over it. The saw drops between them
  L.flHit = syP({ x: 21, ro: -24, lean: -3, tip: -10, drop: 4, ff: 12, ffy: 4, fb: -14, rx: 14, ry: -20, re: 1, lx: -17, ly: -22, le: 1 }, { x: -19, ro: 24, lean: 3, tip: 16, drop: 9, ff: 8, fb: -11, rx: 9, ry: -21, re: 1, lx: 13, ly: -19 }, { sh: 0, s0x: 41, s0y: -15, s1x: -42, s1y: -21, cy: 5, sw: 3 });
  // on the floor: a hand to her head from the far side, the other one propping her up
  L.sySpill = syP({ rx: -12, ry: -13, re: 1, lx: 10, ly: -34, le: 1, tip: 14 }, {}, {}, SY_POSES.sySpill);
  // losing their grip. Whoever is hit is flung open: one arm back over her shoulder after the saw, the other one out in front, both of them clear of her face; her feet shoot out from under her and she sits down on the stones. The saw springs back and takes her sister's legs away
  const P0 = SY_POSES;
  L.slB1 = syP({ x: 18, ro: -16, lean: -2, tip: -12, drop: 2, ff: 12, ffy: 3, fb: -8, fby: 0, rx: -17, ry: -34, re: -1, lx: 14, ly: -33 }, { lean: -2, ro: -8, tip: -8 }, {}, P0.slB1);
  L.slB2 = syP({ x: 21, ro: -38, lean: -2, tip: 6, drop: 6, ff: 16, ffy: 12, fb: 5, fby: 3, rx: -20, ry: -15, re: -1, lx: 14, ly: -34 }, { x: -22, y: 5, ro: -28, lean: -2, tip: 8, drop: 1, ff: 15, ffy: 13, fb: 9, fby: 8, rx: -27, ry: -36, lx: 13, ly: -42 }, {}, P0.slB2);
  L.slB3 = syP({ ro: -14, lean: -2, tip: 16, drop: 11, ff: 17, ffy: 6, fb: 12, fby: 3, rx: -15, ry: -13, re: 1, lx: 13, ly: -27 }, { ro: -16, lean: -2, tip: 15, ff: 18, ffy: 8, fb: 13, fby: 4, rx: -16, ry: -20, lx: 10, ly: -31 }, {}, P0.slB3);
  L.slT1 = syP({ lean: -2, ro: -4 }, { ro: -16, lean: -2, tip: -12, ff: 10, ffy: 5, fb: -9, rx: -21, ry: -40, re: -1, lx: 15, ly: -44 }, {}, P0.slT1);
  L.slT2 = syP({ y: 4, ro: -26, lean: -2, tip: 4, drop: 4, ff: 13, ffy: 10, fb: 7, fby: 8, rx: -18, ry: -30, re: -1, lx: 15, ly: -32 }, { ro: -40, lean: -2, tip: 4, drop: 8, ff: 17, ffy: 13, fb: 6, fby: 3, rx: -23, ry: -23, re: -1, lx: 13, ly: -42 }, {}, P0.slT2);
  L.slT3 = syP({ ro: -14, lean: -2, tip: 15, ff: 16, ffy: 6, fb: 11, fby: 3, rx: -14, ry: -13, lx: 13, ly: -27 }, { ro: -16, lean: -2, tip: 15, ff: 17, ffy: 7, fb: 12, fby: 3, rx: -15, ry: -20, re: -1, lx: 11, ly: -30 }, {}, P0.slT3);
  // (and there she sits, a hand to the back of her head)
  L.slTd = syP({}, { tip: 15, lean: 2, rx: -8, ry: -43, re: -1, lx: 12, ly: -20 }, {}, P0.slTd);
  const N = { b_ro: 0, t_ro: 0, b_hf: 1, t_hf: 1, ed: 0, t_rl: 0, fi: 0 }; for (const k in L) { if (!L[k]) continue; if (L[k].t_f < 0 && L[k].sh > 0.5 && L[k].t_lx === 6 && L[k].t_ly === -37) { L[k].t_lx = 9; L[k].t_ly = -31; }          // (walking home: her hand on the blade at her shoulder, not in front of her face)
    for (const c in N) if (L[k][c] === undefined) L[k][c] = N[c]; SY_POSES[k] = L[k]; }
}

// ---------------------------------------------------------------- when
reKeys('syCross', {
  lead: [[0.4, 'reSyRun', 0.4, 'in'], [0.95, 'reSyPass', 0.55, 'lin'], [1.22, 'reSyCSet', 0.26, 'out'], [1.74, 'reSyCToT', 0.5]],
  blows: [[[-0.08, 'reSyCGoB', 0.14, 'in'], [0, 'reSyCPullB', 0.08, 'lin'], [0.17, 'reSyCFarB', 0.17, 'out'], [0.38, 'reSyCFarB2', 0.21]], [[-0.08, 'reSyCGoT', 0.12, 'in'], [0, 'reSyCPullT', 0.08, 'lin'], [0.17, 'reSyCFarT', 0.17, 'out'], [0.56, 'reSyCFarT2', 0.39]], [[-0.08, 'reSyCGoH', 0.17, 'in'], [0, 'reSyHeave', 0.08, 'lin'], [0.2, 'reSyHeaveF', 0.2, 'out']]],
  tail: [[0.44, 'reSyHeaveL', 0.2, 'in'], [0.66, 'reSyRest', 0.22], [0.86, 'reSyRise', 0.2], [1.02, 'reSyLift', 0.16], [1.3, 'reSyCarry', 0.28, 'lin'], [1.58, 'reSyHome', 0.28, 'lin'], [1.8, 'idle', 0.22, 'out']],
});
reKeys('syTimber', {
  lead: [[0.35, 'reTiRun', 0.35], [0.85, 'reTiAt', 0.5, 'lin'], [1.02, 'reSyTSet', 0.17, 'out'], [1.2, 'reSyTPullB', 0.17, 'in'], [1.32, 'reSyTFarB', 0.12, 'out'], [1.5, 'reSyTPullT', 0.17, 'in'], [1.64, 'reSyTFarT', 0.14, 'out'], [1.84, 'reTiOut', 0.2], [2.18, 'reTiGo', 0.34], [2.46, 'reTiShld', 0.28], [2.64, 'reTiShldF', 0.18]],
  blows: [[[0, 'reTiShldF', 0.1], [0.09, 'reTiJolt', 0.09, 'out'], [0.34, 'reTiShld', 0.25]], [[0, 'reTiShld', 0.1], [0.24, 'reTiWipe', 0.22]], [[0, 'reTiWipe', 0.1], [0.24, 'reTiWipe2', 0.24]], [[0, 'reTiWipe2', 0.1], [0.24, 'reTiWipe', 0.24]]],
  tail: [[0.4, 'reTiShld', 0.2], [1.05, 'reTiHome', 0.65, 'lin'], [1.36, 'idle', 0.3, 'out']],
});
reKeys('sySpring', {
  lead: [[0.5, 'reSpRun', 0.5, 'lin'], [0.82, 'reSpSet', 0.3], [1.0, 'reSpCrouch', 0.17], [1.18, 'reSpHop', 0.18, 'out'], [1.36, 'reSpOn', 0.17, 'in'], [1.53, 'reSpBend', 0.17, 'out'], [1.73, 'reSpBend2', 0.2], [1.8, 'reSpThrow', 0.07, 'in'], [1.96, 'reSpTuck', 0.15, 'out'], [2.12, 'reSpOpen', 0.16]],
  blows: [[[-0.05, 'reSpFall', 0.13, 'in'], [0, 'reSpStomp', 0.05, 'lin'], [0.09, 'reSpFold', 0.09, 'out']]],
  tail: [[0.3, 'reSpOff', 0.18, 'out'], [0.48, 'reSpOver', 0.18], [0.7, 'reSpLand', 0.2], [0.9, 'reSpLandF', 0.2, 'out'], [1.5, 'reSpHome', 0.6, 'lin'], [1.8, 'idle', 0.3, 'out']],
});
reKeys('syWhet', { lead: [[0.4, 'reWhTurn', 0.38], [0.68, 'reWhDown', 0.28, 'in'], [0.86, 'syWhet', 0.18, 'out'], [2.2, 'syWhet', 0]] });
MOVES.syTimber.carryAll = true;          // (whoever the trunk goes under is lifted by it: carryOf, below. Only seen)

// ---------------------------------------------------------------- how they move by themselves
// the file: three strokes the length of the blade. She sits right back with it, and then lies down over the teeth behind it with all of her weight; and every stroke is quicker than the one before
const RESY_FT = [0.86, 1.4, 1.78, 2.04], RESY_PU = 0.68, reSyFileAt = s => { for (let i = 0; i < 3; i++) if (s < RESY_FT[i + 1]) { const k = clamp((s - RESY_FT[i]) / (RESY_FT[i + 1] - RESY_FT[i]), 0, 1); return { i, k, push: k < RESY_PU, e: k < RESY_PU ? lerp(smooth(k / RESY_PU), Math.pow(k / RESY_PU, 2), i / 2) : 1 - smooth((k - RESY_PU) / (1 - RESY_PU)) * (i === 2 ? 0.7 : 1), up: k < RESY_PU ? 0 : Math.sin(Math.PI * (k - RESY_PU) / (1 - RESY_PU)) }; } return { i: 3, k: 0, push: false, e: 0.3, up: 0 }; };
// whoever has no file feeds the saw through between two strokes, a hand's width at a time (reSyFeed: how far it still lies over to the other side), and leans against the push
const reSyFeed = s => { let d = 12; for (let i = 0; i < 2; i++) { const D = RESY_FT[i + 1] - RESY_FT[i]; d -= 6 * smooth(clamp((s - RESY_FT[i] - D * RESY_PU) / (D * (1 - RESY_PU)), 0, 1)); } return d * (1 - smooth(clamp((s - 1.96) / 0.14, 0, 1))); };
// one of them filing: e how far the stroke is (0 sat back, 1 stretched out over the teeth), up: the file lifted off on its way back, am: how much of herself she puts into it
const reSyRub = (p, side, e, up, w, am = 1) => {
  const th = side === 't', k = th ? 't_' : 'b_', o = th ? 'b_' : 't_', to = (c, v, u = w) => { p[c] = lerp(p[c], v, u); }, E = 0.5 + (e - 0.5) * am;
  to(k + 'ro', lerp(th ? -15 : -13, th ? 42 : 36, E)); to(k + 'lean', lerp(-1.4, 3, E)); to(k + 'tip', lerp(6, 14, E)); to(k + 'rx', lerp(th ? 9 : 8, th ? 30 : 23, E)); to(k + 'ry', (th ? -31 : -27) - 7 * up * am); p.fi = th ? 3 : 1;
  p[o + 'ro'] += (12 * E - 4) * w * am; p[o + 'rx'] += 3 * w; p[o + 'tip'] += (4 * E - 2) * w; const d = (th ? 1 : -1) * 2.4 * E * w * am; p.s0x += d; p.s1x += d;
};
syFiling = function (p, side, t, w) { const q = (t * 0.62) % 1; reSyRub(p, side, q < 0.6 ? smooth(q / 0.6) : 1 - smooth((q - 0.6) / 0.4), q < 0.6 ? 0 : Math.sin(Math.PI * (q - 0.6) / 0.4), w, 0.5); };
// done: the big one brings her end up and out, so that the blade points at whoever it's for, and the light runs down it to them
const reSyTip = (p, k) => { if (k <= 0) return; p.s0x += 5 * k; p.s0y -= 12 * k; p.s1x += 2 * k; p.s1y += 1.5 * k; p.te = lerp(p.te, -0.8, k); p.b_ro += 5 * k; p.b_ly -= 9 * k; p.b_lx -= 3 * k; p.b_ry -= 3 * k; };
// where they look: up from the saw at the end of it, and now and then after that, never both at once
const reSyLook = (p, k) => { if (k <= 0) return; p.b_hf = k > 0.5 ? -1 : 1; p.b_tip = lerp(p.b_tip, -2, k); p.t_tip = lerp(p.t_tip, -4, k); p.t_ro -= 6 * k; };
ART.sawyers.state = function (v, p, t, a) {
  const s = v.flip ? -1 : 1, Q = v.syQ || (v.syQ = {}), dt = clamp(t - (Q.t == null ? t : Q.t), 0, 0.1), S = syOf(v.u), id = a ? a.id : '', T = a ? t - a.t0 : 0; p.fi = p.fi || 0; p.file = 0;
  if (id === 'syWhet' && T > 0.66) { const z = reSyFileAt(T), d = (a.syFile === 't' ? -1 : 1) * -reSyFeed(T); p.s0x += d; p.s1x += d; reSyRub(p, a.syFile, z.e, z.up, smooth((T - 0.66) / 0.2)); const k = smooth(clamp((T - 1.98) / 0.16, 0, 1)); reSyTip(p, k); reSyLook(p, smooth(clamp((T - 2.05) / 0.12, 0, 1))); v.reSyWt = t; }
  else if (!a && v.u.stance === 'syWhet') { const q = t - (v.reSyWt || -9); if (q < 1.1) { reSyLook(p, 1 - smooth(clamp((q - 0.75) / 0.3, 0, 1))); reSyTip(p, 1 - smooth(clamp((q - 0.7) / 0.4, 0, 1))); } else { const z = (q - 1.1) % 6.4; if (z > 3 && z < 4.1) { p.b_hf = -1; p.b_tip -= 12; } if (z > 5 && z < 6) p.t_tip -= 16 * castBump(z, 5, 6, 0.2, 0.25); } }
  // the saw's teeth: brighter behind the file, stroke by stroke; then sharp till it's been used
  p.edr = (a ? a.syFile : S.file) === 't' ? 1 : 0; p.ed = S.edge || (a && a.sySharp) ? 1 : id === 'syWhet' && T > RESY_FT[0] ? clamp((reSyFileAt(T).i + (reSyFileAt(T).push ? reSyFileAt(T).e : 1)) / 3, 0, 1) : 0;
  let gl = -1; const wq = id === 'syWhet' ? T - 2.0 : !a && v.reSyWt != null && t - v.reSyWt < 0.5 ? 0.2 + t - v.reSyWt : 9; if (id === 'syWhet' || wq < 0.7) gl = wq > 0 && wq < 0.27 ? wq / 0.27 : -1;          // (handle to handle, slowly enough to be followed)

  else if (id === 'syCross') a.blows.forEach((b, i) => { const q = (t - b.L + 0.2) / 0.4; if (q >= 0 && q <= 1) gl = i === 1 ? 1 - q : q; });
  else if (id === 'syTimber') for (const [L, w] of [[1.2, 0], [1.5, 1]]) { const q = (T - L + 0.17) / 0.32; if (q >= 0 && q <= 1) gl = w ? 1 - q : q; }
  else { const g = (t * 0.55 + v.u.id * 0.3) % 3.2; if (g < 1) gl = g; } p.gl = gl > 1 ? -1 : gl;
  // (Timber: as she turns away from the tree with her end of the saw, her elbow goes round underneath, not up past her face)
  if (id === 'syTimber' && T > 1.86 && T < 2.52) { const k = castBump(T, 1.86, 2.52, 0.16, 0.14); p.b_re = lerp(p.b_re, 0, k); p.b_le = lerp(p.b_le, 0, k); }
  // the floor jumps under them each time the trunk lands
  if (id === 'syTimber') a.blows.forEach((b, i) => { if (i) for (const [k, d] of [['b_', 0.02], ['t_', 0.05]]) { const q = (t - b.L - d) / 0.22; if (q > 0 && q < 1) { p[k + 'drop'] += 2.6 * Math.sin(Math.PI * q); p[k + 'tip'] += 4 * Math.sin(Math.PI * q); } } });
  p.t_rl = 0; if (id === 'sySpring') {
    p.t_rl = 360 * clamp((T - 1.84) / 0.28, 0, 1); if (p.t_rl >= 360) p.t_rl = 0;          // (over she goes, once)
    const bk = a.blows[0], bz = bk && a.done ? (View.dispTime(a, t) - bk.L - (a.tailLate || 0) - 0.12) / 0.58 : -1; if (bz > 0 && bz < 1) { p.t_x = lerp(95, -62, bz); p.t_y = 13 * (1 - bz) + 4 * 62 * bz * (1 - bz); p.t_rl = -360 * smooth(clamp((bz - 0.14) / 0.74, 0, 1)); }          // (and home the way a stone flies, over backward)
    if (bk && a.target.kind === 'hero' && p.t_y > 0) p.t_y = Math.max(0, p.t_y - 10 * smooth(clamp((t - bk.L + 0.24) / 0.2, 0, 1)) * (1 - clamp(bz / 0.5, 0, 1)));          // (he stands low: she comes in lower and from further out, at the shoulder and not down over his face)
    if (bk && a.target.kind === 'hero') p.t_x -= 13 * smooth(clamp((t - bk.L + 0.26) / 0.14, 0, 1)) * (1 - smooth(clamp((t - bk.L + 0.04) / 0.04, 0, 1)));
    const q = T - 1.8; if (q > 0 && p.h1 < 0.5) { const A = 11 * Math.exp(-q * 2.1) * Math.cos(q * 34); p.s1y += A; p.cy -= A * 0.5; p.b_ry += A * 0.08; p.b_tip += A * 0.3; }          // (the end she left it by goes on humming)
  }
  // turning round: from one picture to the next, with her head down and her knees soft while she does it. (She used to go through a sliver of herself, as thin as a candle)
  for (const k of ['b_', 't_']) { const w = 1 - Math.abs(p[k + 'f']); if (w > 0.001) { p[k + 'f'] = p[k + 'f'] < 0 ? -1 : 1; p[k + 'tip'] += 14 * w; p[k + 'drop'] += 2 * w; } }
  for (const C of [SYB, SYT]) {
    const k = C.k, X = v.x + s * p[k + 'x'], Y = p[k + 'y'], q = Q[k] || (Q[k] = { X, Y, g: 0, go: 0, kt: 158, vx: 0, T: 0 }), f = p[k + 'f'] < 0 ? -1 : 1, stuck = p.h0 > 0.5 && p.h1 > 0.5 && p.sh < 0.5 && p[k + 'two'] > 0.5 || (id === 'sySpring' && T > 0.8 && a.blows[0] && t < a.blows[0].L + (a.tailLate || 0) + 0.86);          // (stuck: pulling. Her feet stay where they are)
    if (dt > 0) {
      const d = X - q.X, far = Math.abs(d) > 60; q.vx += ((far ? 0 : d / dt) - q.vx) * (1 - Math.exp(-dt * 22)); const fw = q.vx * s * f, air = Y > 5;
      if (!far && !air) q.g += d * s * f / C.step; const on = air || stuck ? 0 : clamp((Math.abs(q.vx) - 26) / 60, 0, 1); q.go += (on - q.go) * (1 - Math.exp(-dt * 18));
      const want = clamp(158 + fw * 0.2 - (Y - q.Y) / dt * 0.16, 100, 250); q.kt += (want - q.kt) * (1 - Math.exp(-dt * 11));
      const n = Math.floor(q.g + 0.5); if (q.n != null && n !== q.n && q.go > 0.5 && t - q.T > 0.07 && v.alpha > 0.3) { q.T = t; Sfx.play('syStep', 0, { big: C === SYB }); reSyPuff(X, v.y, C === SYB ? 10 : 7, t, { r: C === SYB ? 2 : 1.5, L: 0.4, way: -Math.sign(q.vx) || 1 }); } q.n = n;
      q.X = X; q.Y = Y;
    }
    p[k + 'g'] = q.g; p[k + 'go'] = q.go; p[k + 'kt'] = q.kt + 5 * Math.sin(t * 3 + (C === SYB ? 0 : 1.5));
  }
  if (id === 'syCross' && T > 0.9) reSyLower(v, p, t, a, s);
  Q.t = t; p.wt = p.sw > 0.05 ? t * 44 : 0;
};
// the back of the blade never comes higher than the belt of whoever's in it (Ash crouches: it stays at his knees till the first bite has pulled him up), whatever way it's tilted: both of them hold it that much lower
const reSyLower = (v, p, t, a, s) => {
  const g = a.target, tv = View.of(g), b = a.blows; if (!tv || !b.length) return; const k = clamp((t - b[0].L - 0.2) / 0.3, 0, 1), C = g.kind === 'hero' ? lerp(8, 9.5, smooth(k)) : 18, S = syAll(p).S, x = (g.x - v.x) * s; let y = 0;
  for (const o of S) if (Math.abs(o.x - x) < 11 && o.y < y) y = o.y; const d = g.y - v.y - C + 4 - y; if (d > 0 && y < 0) { const m = Math.min(d, 16); p.b_ry += m; p.t_ry += m; }
};
{
  const id0 = ART.sawyers.idle;
  ART.sawyers.idle = function (p, t, id, c) {
    const v = c && c.syV, S = v && syOf(v.u), sl = v ? t - (v.sySlap || -9) : 9, busy = c.stance === 'sySpill' || c.stance === 'syWhet' || (v && (v.dazeT != null || v.rise));
    if (c.stance === 'syWhet' && v) { const q = t - (v.reSyWt || -9); if (S && S.file) { const z = Math.max(0, q - 1.1) * 0.62 % 1; reSyRub(p, S.file, q < 1.1 ? 0.3 * (1 - smooth(q / 1.1)) + 0.25 * smooth(q / 1.1) : z < 0.6 ? lerp(0.25 * (1 - z), 1, smooth(z / 0.6)) : 1 - smooth((z - 0.6) / 0.4) * 0.75, z < 0.6 ? 0 : Math.sin(Math.PI * (z - 0.6) / 0.4), 1, 0.55 + 0.45 * (1 - smooth(clamp(q / 0.5, 0, 1)))); } return; }
    if (busy) { id0.call(this, p, t, id, c); if (c.stance === 'sySpill' && v && v.syFallT != null && S.spill !== 't') { const k = smooth(clamp((t - v.syFallT - 0.7) / 0.4, 0, 1)); p.b_rx -= 1.5 * Math.sin(t * 7) * k; p.b_ly += 0.8 * Math.sin(t * 5) * k; } return; }
    const s0 = v && v.sySlap; if (v) v.sySlap = -9; const c1 = c.aimed ? Object.assign({}, c, { aimed: false }) : c, q0 = c.aimed ? Object.assign({}, p) : null; id0.call(this, p, t, id, c1); if (v) v.sySlap = s0;
    if (c.aimed) {          // (somebody means them: they go still. The thin one doesn't take her eyes off whoever that is, the big one looks round at her once; both have a hand on the saw)
      for (const k in q0) if (typeof q0[k] === 'number') p[k] = q0[k]; const br = 0.5 + 0.5 * Math.sin(t * 2.2), z = (t * 0.45) % 1; p.b_drop += 2.5 + 0.7 * br; p.t_drop += 2.2 + 0.7 * (1 - br); p.b_ro += 5; p.t_ro += 3; p.b_tip -= 5; p.t_tip += 4; p.b_ff += 2; p.b_fb -= 2; p.t_ff += 2; p.t_fb -= 2; p.b_hf = z > 0.66 && z < 0.86 ? -1 : 1; p.t_rx = 6; p.t_ry = -29; return;
    }
    const T = (t + id * 2.7) % 11, a = castBump(T, 3, 4.5, 0.35, 0.3), b = castBump(T, 4.7, 6.2, 0.35, 0.35); { const w = Math.sin(t * 0.85 + id), w2 = Math.sin(t * 0.85 + id + 1.9); p.b_ro += 7 * a - 6 * b + 3 * w; p.t_ro += -7 * a + 5 * b + 3.4 * w2; p.tl += 1.3 * w; p.b_tip -= 2 * w; p.t_tip -= 3 * w2; }
    if (T > 7.4 && T < 8.7) { p.b_hf = -1; p.b_tip += 5; } if (T > 7.9 && T < 9.2) p.t_tip += 12 * castBump(T, 7.9, 9.2, 0.25, 0.3);          // (the big one looks round at her; she's looking back already)
    if (sl > 0 && sl < 0.95) { const k = castBump(sl, 0.03, 0.92, 0.16, 0.24), g = smooth(clamp((sl - 0.2) / 0.5, 0, 1)); p.t_lx = lerp(p.t_lx, lerp(14, 2, g), k); p.t_ly = lerp(p.t_ly, -25 - 2 * g, k); p.t_tip += 16 * k; p.t_ro += 6 * k; p.b_hf = sl > 0.3 && sl < 0.8 ? -1 : 1; p.b_tip += 6 * k; }          // (it hurt somebody: she draws her sleeve along the teeth. The other one looks if it's done)
  };
  ART.sawyers.hurt = function (h, p) { const P = SY_POSES[sySide1 === 't' ? 'reSyHitT' : 'reSyHitB'], I = SY_POSES.idle, o = {}; for (const c in P) { if (typeof P[c] !== 'number' || c === 'adv' || c === 'h0' || c === 'h1' || c === 'sh' || c === 'lg') continue; const d = P[c] - (I[c] || 0); if (d && typeof p[c] === 'number') o[c] = p[c] + d; } return o; };
}
ART.sawyers.wide = 48;
// the depth blur goes once, before she's thrown, and comes back once, when she's down again (it used to follow how high she was, and came and went round the hit)
{ const k0 = ART.sawyers.blurK; ART.sawyers.blurK = function (v, t) { const a = View.F && View.F.act, b = a && a.actor === v.u && a.id === 'sySpring' && a.blows[0]; if (!b) return k0.apply(this, arguments); return 1 - 0.9 * smooth(clamp((t - a.t0 - 0.95) / 0.5, 0, 1)) * (1 - smooth(clamp((t - b.L - 0.8) / 0.6, 0, 1))); }; }
// a fighter in the cut goes with the saw; a fighter the trunk goes under comes up with it
ART.sawyers.carryOf = function (v, t, a) {
  if (a.id === 'syTimber') { for (const b of a.blows) { if ((b.tgt || a.target) !== v.u || !b.grade || v.u.down) continue; const one = b === a.blows[0], q = (t - b.L) / 0.26, s = (t - b.L - (one ? RESY_LIE - 0.02 : 0.02)) / 0.32; if (one && q > 0 && q < 1) return { x: Math.round(View.dirOf(a.actor) * 5 * (q < 0.2 ? q / 0.2 : 1 - smooth((q - 0.2) / 0.8))), y: 0 }; if (s > 0 && s < 1) return { x: 0, y: -Math.round(reSyHoist(a, b, t)) }; } return null; }
  if (a.id !== 'syCross') return null; let r = null;
  a.blows.forEach((b, i) => { const s = t - b.L; if (s < 0 || s > 0.5 || !b.grade || b.grade === 'clean') return; const way = b.def.pull === 1 ? -1 : 1; r = { x: Math.round(View.dirOf(a.actor) * way * (b.grade === 'good' ? 4 : 8 + 2 * i) * (s < 0.14 ? easeOut(s / 0.14) : 1 - smooth((s - 0.14) / 0.36))), y: 0 }; }); return r;
};

// ---------------------------------------------------------------- what they leave: sawdust, chips, bark, boughs
const RESY_DUST = ['#2e221a', '#5c4632', '#8c7050', '#b89870', '#dcc49c'], RESY_BARK = ['#140c0a', '#33221a', '#5c402c', '#8a6444', '#b89068'], RESY_RAW = ['#5e4028', '#a47a4c', '#d0a874', '#eed4a6'], RESY_FIR = ['#081210', '#12282a', '#1e423c', '#357060', '#6aa488', '#b4dcb4'], RESY_MOSS = ['#14201a', '#2c4430', '#4c6c3c', '#7c9c4c', '#b4c870'];
const reSyV = (x, y, s) => A2FX.vn(x + 60, y + 60, s);
// flat chips, turning over as they fly, lying where they come down      { x, y: where from, fy: the floor, dir (0: both ways), sp, up, n, w, big, T, bark: how many of them have bark on }
FX_KINDS.reSyChips = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || RESY_RAW, gone = bxFade(u, 0.8), G = 420; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed || 3), s = dt - 0.05 * h(0); if (s <= 0 || h(9) < gone) continue; const vz = e.up * (0.35 + 0.75 * h(1)), side = e.dir || (h(2) < 0.5 ? -1 : 1), vx = side * e.sp * (0.25 + 0.95 * h(3)), fy = e.fy + (h(4) - 0.35) * 12, z0 = Math.max(0, fy - e.y) + 6 * h(5), D = (vz + Math.sqrt(vz * vz + 2 * G * z0)) / G, k = Math.min(s, D), sl = s > D ? 1 - Math.exp(-(s - D) * 9) : 0, x = e.x + (h(6) - 0.5) * (e.w || 6) + vx * k + vx * 0.07 * sl, y = fy - Math.max(0, z0 + vz * k - 0.5 * G * k * k);
    const L = (3.4 + 3.6 * h(7)) * (e.big || 1), W = 1.5 + 1.5 * h(8), an = s < D ? h(10) * 6.3 + s * side * (9 + 8 * h(11)) : (h(12) - 0.5) * 0.7, fl = s < D ? Math.sin(s * 17 + i * 2) : 0.62, wd = W * Math.max(0.35, Math.abs(fl)), c = Math.cos(an), sn = Math.sin(an) * (s < D ? 1 : 0.5), P = [[-L, -wd], [L, -wd * 0.7], [L * 0.86, wd], [-L * 0.9, wd * 0.8]].map(([a, b]) => [x + (a * c - b * sn) / 2 + 0, y - 1 + (a * sn + b * c) / 2]), bk = h(13) < (e.bark || 0) ? RESY_BARK : T;
    rePoly(q, P.map(([a, b]) => [a, b + 1]), T === RESY_RAW ? RESY_BARK[1] : T[0]); rePoly(q, P, fl > 0 ? bk[2] : bk[1]); q.fillStyle = bk[3]; q.fillRect(Math.round(P[0][0] * 0.6 + P[1][0] * 0.4), Math.round(P[0][1] * 0.6 + P[1][1] * 0.4), 2, 1);
  }
});
// what the teeth drag out of the cut: one heavy tongue of sawdust, thrown the way they pull. It leaves the cut low, opens out, tears at its far end, and sinks where it is      { x, fy, R: how far, up: how high the cut is, dir }
FX_KINDS.reSyTongue = EnPaint.wrap((q, e, u, dt) => {
  const T = RESY_DUST, sd = (e.seed || 1) + 500, R = e.R, d = e.dir || 1, go = 1 - Math.exp(-dt * 15), sag = smooth(clamp((dt - 0.13) / 0.42, 0, 1)), off = smooth(clamp((dt - 0.09) / 0.34, 0, 1)), f1 = R * (0.2 + 0.86 * go), f0 = R * 0.36 * off, gone = 0, H = R * (e.tall || 0.2), run = dt * 60 * Math.exp(-dt * 3);
  for (let i = Math.floor(f0); i <= f1 + 4; i++) {
    const f = i / R, g = clamp((i - f0) / Math.max(1, f1 - f0), 0, 1), open = 0.34 + 0.66 * Math.pow(g, 0.6), mid = lerp(lerp(e.up, H * 0.8, Math.pow(f, 0.8)) + H * 0.22 * Math.sin(Math.PI * Math.min(1, f)), H * 0.24, sag), th = H * 0.8 * open * (1 - 0.62 * sag) * (0.86 + 0.28 * reSyV(i * 0.15 - run * 0.1, 3, sd)), hi = mid + th * (1 + 0.14 * Math.sin(i * 0.7 + sd)), lo = Math.max(-2, mid - th), n = Math.round(hi - lo);
    for (let j = 0; j <= n; j++) {
      const z = hi - j, k = j / Math.max(1, n), row = Math.round(z), end = f1 * (0.7 + 0.42 * reSyV(row * 0.3, 9, sd) + 0.05 * hash2(row, 2, sd)); if (i > end) continue; const x = Math.round(e.x + d * i), y = Math.round(e.fy - z + 0.1 * i * 0), hh = hash2(x, y, sd); if (hh < gone * 1.2 - (z < 3 ? 0.35 : 0)) continue;
      // (long streaks in it, along the way it's going; pale on top, dark underneath)
      const st = reSyV((i - run) * 0.07 + (z - mid) * 0.05, (z - mid) / Math.max(3, th) * 3.2 + 8, sd + 3), l = 2.95 - k * 2.7 + (st - 0.5) * 3 + (((x + y) & 1) - 0.5) * 0.3 + (end - i < 3 ? -0.5 : 0); if (st > 0.72 && k > 0.35 && g > 0.62) continue; fxPx(q, x, y, T[clamp(Math.round(l), 0, 4)]);
    }
  }
  // loose bits ahead of it
  for (let i = 0; i < 14; i++) { const h = j => hash2(i, j, sd), s = dt - 0.02 * h(1), k = 1 - Math.exp(-s * (9 + 5 * h(2))), x = e.x + d * R * (0.5 + 0.8 * h(3)) * k, z = Math.max(0, e.up * (0.5 + h(4)) + 26 * h(5) * k - 130 * s * s * (0.6 + h(6))); if (s <= 0 || h(7) < gone * 1.4 || (z <= 0 && h(8) < 0.3)) continue; q.fillStyle = T[z > 0 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(e.fy + 3 * h(9) - z), 2, 1); q.fillStyle = T[1]; q.fillRect(Math.round(x), Math.round(e.fy + 3 * h(9) - z) + 1, 2, 1); }
});
// and what is left of it on the floor      { x, y, R, dir: 0 for a heap both ways }
FX_KINDS.reSyLitter = (q, e, u, dt) => {
  const T = RESY_DUST, sd = (e.seed || 1) + 520, R = e.R, gone = 0, on = smooth(clamp((dt - 0.12) / 0.4, 0, 1)); if (on <= 0) return; for (let j = -5; j <= 6; j++) { const w = Math.sqrt(1 - (j * j) / 40), a = e.dir ? 0.12 : -w, b = w; for (let i = Math.floor(R * a); i < R * b; i++) { const X = e.dir ? e.dir * i : i, g = e.dir ? i / R : Math.abs(i) / R, n = reSyV(X * 0.13, j * 0.5 + 9, sd), m = hash2(i, j, sd); if (n * 0.75 + m * 0.3 < 0.42 + 0.3 * Math.abs(g - 0.45) + 0.7 * (1 - on) + gone * 0.7) continue; const x = Math.round(e.x + X), y = Math.round(e.y + j * 0.9 + 1); if (e.cy && Math.abs(y - e.cy + X * 0.13 * e.cd) < 2.6 && Math.abs(X) < 60) continue; q.fillStyle = n > 0.7 ? T[3] : m > 0.5 ? T[2] : T[1]; q.fillRect(x, y, 1, 1); if (n < 0.52) { q.fillStyle = '#1a1210'; q.fillRect(x, y + 1, 1, 1); } } }
};
// the cut itself, across the flag she stands on: longer and deeper with every pull, and at the last one the stone parts      { x, y, P: [[time, how long, how wide]...], dir }
FX_KINDS.reSyCut = (q, e, u, dt, t) => {
  const G = e.T || (e.T = RE_G()), gone = bxFade(u, 0.86); let L = 0, W = 0, n = 0; for (const [t0, l, w] of e.P) { if (t < t0) break; const k = easeOut(clamp((t - t0) / 0.14, 0, 1)); L = lerp(L, l, k); W = lerp(W, w, k); n++; } if (!n) return; W *= 1 - gone;
  for (let i = -Math.round(L / 2); i <= L / 2; i++) { const f = 2 * i / L, w = W * Math.pow(Math.max(0, 1 - Math.abs(f)), 0.8) * (0.7 + 0.6 * hash2(i >> 2, 1, 5)), x = Math.round(e.x + i), y = e.y - i * 0.13 * e.dir + (hash2(i >> 3, 2, 5) - 0.5) * 1.6; if (w < 0.35) continue; const a = Math.round(y - w / 2), h = Math.max(1, Math.round(w)); q.fillStyle = '#0a0708'; q.fillRect(x, a, 1, h); if (h > 2) { q.fillStyle = G[1]; q.fillRect(x, a, 1, 1); } q.fillStyle = G[hash2(i >> 1, 3, 5) > 0.4 ? 3 : 2]; q.fillRect(x, a + h, 1, 1); if (h > 3 && hash2(i >> 1, 6, 5) > 0.4) { q.fillStyle = G[4]; q.fillRect(x, a + h, 1, 1); } if (hash2(i, 4, 5) > 0.84) { q.fillStyle = RESY_DUST[2]; q.fillRect(x, a + h + 2, 2, 1); } }
};

// ---- a flagstone, snapped in two under her boots. It's a solid thing: a flag of this floor with its corners, as thick as her fist is wide, and its two halves are tipped up out of their bed by her weight in the middle
// half 0 is the one behind them, half 1 the longer one. Corners [how far from the break, how far back], the break first
const RESY_HALF = [[[0, -11], [31, -13], [39, 5], [12, 14], [4, 12], [-1.5, 7], [4, 1], [-2, -5]], [[0, -11], [40, -9], [48, 4], [29, 14], [-4, 12], [1.5, 7], [-4, 1], [2, -5]]], RESY_CRACK = [[[17, -13], [13, -4], [19, 4], [16, 14]], [[19, -11], [25, -3], [22, 5], [28, 14]]], RESY_THICK = 9;
const reSyNear = (P, x, z) => { let d = 9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], k = clamp(((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2), 0, 1); d = Math.min(d, Math.hypot(x - a - (c - a) * k, z - b - (e - b) * k)); } return d; };
const reSyMix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
const reSyIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// one half lying at an angle (n: in steps of 3 degrees), worked out once for each: which pixels are its worn top and where on the flag they are, which are its broken side and how light. Only what's above the floor: the rest of it is still in its bed
const RESY_HM = {}, RESY_SK = 3;
const reSyHalf = (w, n, sz) => {
  const key = w * 1e4 + n * 100 + sz; if (RESY_HM[key]) return RESY_HM[key];
  const a = n * 3 * D2R, c = Math.cos(a), sn = Math.sin(a), k = sz / 40, P = RESY_HALF[w].map(([x, z]) => [x * k, z * k]), d = w ? 1 : -1, X0 = 60, Y0 = 66, th = RESY_THICK, L = (w ? 48 : 39) * k, sd = 7 + w * 20, top = [], side = [], S = new Set();
  const x1 = Math.ceil(L * c + th * sn + 4), y0 = Math.max(0, Math.floor(Y0 - L * sn - 15 * k)), y1 = Math.min(89, Math.ceil(Y0 + 14 * k + 6));
  for (let Y = y0; Y <= y1; Y++) for (let dx = -6; dx <= x1; dx++) {
    const X = X0 + dx * d; for (let s = 0; s <= th; s++) {
      const x = (dx - s * sn) / c, z = Y0 + RESY_SK - x * sn + s * c - Y; if (s && x * sn - s * c - RESY_SK < 0.5) continue; const rough = s ? 2.4 * (hash2(Math.floor(x / 5), s > 5 ? 1 : 0, sd) - 0.5) : 0; if (!reSyIn(P, x + rough, z - rough * 0.6)) continue;
      if (!s) { top.push([X, Y, x, z, reSyNear(RESY_CRACK[w], x / k, z / k) < 0.7 ? 0 : -1]); S.add(Y * 200 + X); }
      else {          // (its broken side toward us, dark, in two layers with straight splits; its far end is turned up and catches more)
        const end = x > L * (0.8 - 0.02 * s) && x + z * 0.4 > L * 0.72, q = x / 5 + (s > 4 ? 0.4 : 0) + (end ? z * 0.17 : 0), cell = Math.floor(q), r = hash2(cell, s > 4 ? 1 : 0, sd + 5); side.push([X, Y, s === 5 || s >= th - 1 || q - cell < 0.16 ? 0 : end && s < 6 ? (r > 0.45 ? 2 : 1.5) + (w ? -0.5 : 0) : s < 5 ? (r > 0.68 ? 1.6 : r > 0.3 ? 1 : 0.6) : r > 0.6 ? 1 : 0.45]);
      } break;
    }
  }
  // light on the top edge only, where it has come up highest; everywhere else the dark joint it sat in. Moss, dark, on the far corner
  for (const o of top) { const [X, Y, x] = o, f = x / L, hi = f * Math.min(1, a * 3), up = !S.has((Y - 1) * 200 + X), out = !S.has(Y * 200 + X + d); if (up || out) o[4] = hi > 0.5 + 0.25 * hash2(X >> 1, Y >> 1, sd) ? 4 : hi > 0.3 ? 3 : 0; else if (!S.has((Y + 1) * 200 + X)) o[4] = f > 0.72 && a > 0.2 ? 3 : 0; if (f > 0.86 && reSyV(X * 0.35, Y * 0.35, sd + 9) > 0.58) o[4] = hash2(X, Y, 5) > 0.6 ? 6 : 5; }
  return (RESY_HM[key] = { top, side, a, w, d });
};
// the floor as it's painted where they stand: the stone is a piece of that, and its broken side has its colors
function reSyBed(e) {
  const W = 128, H = 48, B = { W, H, D: null, T: RE_G(), x: e.x, fy: e.fy }; try { B.D = Stage.bg.getContext('2d').getImageData(Math.round(e.x) - 64 + Stage.M, Math.round(e.fy) + 2 - 24 + Stage.M, W, H).data; } catch (er) { /* the floor's five tones then */ }
  if (B.D) { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < B.D.length; i += 4) if (B.D[i + 3] > 200) { r += B.D[i]; g += B.D[i + 1]; b += B.D[i + 2]; n++; } if (n > 2000) { const t = (k, w) => '#' + [r, g, b].map(v => Math.round(clamp(lerp(v / n * k, 235, w), 0, 255)).toString(16).padStart(2, '0')).join(''); B.T = [t(0.2, 0), t(0.48, 0), t(0.82, 0), t(1.3, 0.03), t(1.55, 0.3)]; } else B.D = null; }
  B.C = B.T.concat([RESY_MOSS[0], RESY_MOSS[1]]).map(c => { const [r, g, b] = hexRGB(c); return (0xff000000 | b << 16 | g << 8 | r) >>> 0; }); return B;
}
let reSyHC = null;
const reSyLay = (q, B, H, X, Y) => {          // (one half, put together from the floor's own pixels)
  if (!reSyHC) { const c = document.createElement('canvas'); c.width = 120; c.height = 90; const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(120, 90); reSyHC = { c, g, im, b: new Uint32Array(im.data.buffer) }; } const { c, g, im, b } = reSyHC; b.fill(0);
  const up = Math.min(1, H.a * 2), m = H.w ? 1 + 0.2 * up : 1 - 0.3 * up, C = B.C, lo = [C[0], C[1], C[2]]; for (const [x, y, l] of H.side) b[y * 120 + x] = l >= 1.55 ? lo[2] : l > 0.8 ? lo[1] : l > 0.5 ? (x + y & 1 ? lo[1] : lo[0]) : lo[0];
  for (const [x, y, u, v, e] of H.top) { if (e >= 0) { b[y * 120 + x] = C[e]; continue; } const i = B.D ? (clamp(24 - Math.round(v), 0, B.H - 1) * B.W + clamp(64 + H.d * Math.round(u), 0, B.W - 1)) * 4 : -1; b[y * 120 + x] = i < 0 || B.D[i + 3] < 200 ? C[(x + y & 1) && v > 0 ? 2 : 3] : (0xff000000 | Math.min(255, B.D[i + 2] * m) << 16 | Math.min(255, B.D[i + 1] * m) << 8 | Math.min(255, B.D[i] * m)) >>> 0; }
  g.putImageData(im, 0, 0); q.drawImage(c, X - 60, Y - 66);
};
const reSyStone = (q, x, y, dt, R, B) => {
  // up in five hundredths of a second, a shiver, and down again: they fall back crooked and stay like that
  const sz = R > 37 ? 42 : 34, up = dt < 0.05 ? easeOut(dt / 0.05) : dt < 0.3 ? 1 + 0.06 * Math.sin((dt - 0.05) * 44) * Math.exp(-(dt - 0.05) * 11) : 0, fall = (T, d) => 1 - clamp((dt - T) / d, 0, 1) ** 2, bump = dt > 0.47 && dt < 0.6 ? Math.sin((dt - 0.47) / 0.13 * Math.PI) : 0, G = B.T;
  const n = [lerp(3, 55, dt < 0.3 ? up : fall(0.3, 0.17)) + 3.5 * bump, lerp(6, 22, dt < 0.3 ? up : fall(0.33, 0.14)) + 3 * bump].map(v => Math.max(1, Math.round(v / 3)));
  // the bed they came out of: earth, dark, its far side in what light there is
  const k = sz / 40, X = Math.round(x) - 4, Y = Math.round(y); for (const [w, d] of [[0, -1], [1, 1]]) { const P = RESY_HALF[w]; for (let z = -13; z <= 14; z++) { let lo = 1e9, hi = -1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xa, za] = P[i], [xb, zb] = P[j]; if ((za > z) !== (zb > z)) { const u = xa + (xb - xa) * (z - za) / (zb - za); lo = Math.min(lo, u); hi = Math.max(hi, u); } } if (hi < lo) continue; const a = Math.round((lo - 1) * k), b = Math.round((hi + 1) * k), yy = Y - Math.round(z * k); q.fillStyle = z > 9 ? G[1] : z > 7 ? reSyMix(G[1], G[0], 0.6) : G[0]; q.fillRect(d > 0 ? X + a : X - b, yy, b - a + 1, 1); if (z < 8) for (let j = a; j < b; j++) if (hash2(j, z, 77 + w) > 0.88) { q.fillStyle = hash2(j, z, 78) > 0.6 ? RESY_BARK[1] : G[1]; q.fillRect(X + d * j, yy, hash2(j, z, 79) > 0.5 ? 2 : 1, 1); } } }
  const H = [reSyHalf(0, n[0], sz), reSyHalf(1, n[1], sz)]; for (const h of H) reSyLay(q, B, h, X, Y);
  // roots, hanging off the ends that came up; they swing, and they're in the joint again when it's down
  if (dt < 0.47) for (const w of [0, 1]) { const a = H[w].a, d = w ? 1 : -1, L = (w ? 46 : 38) * k; for (let i = 0; i < 6; i++) { const f = 0.7 + 0.3 * hash2(i, w, 71), gx = L * f, x0 = X + d * (gx * Math.cos(a) + RESY_THICK * Math.sin(a) * 0.9), y0 = Y + RESY_SK - gx * Math.sin(a) + RESY_THICK * Math.cos(a) + 7 * k * hash2(i, w, 72), l = (5 + 7 * hash2(i, w, 73)) * Math.min(1, a * 2.4); if (y0 > Y + 8) continue; for (let j = 0; j < l; j++) { const xx = Math.round(x0 + Math.sin(dt * 26 + i) * 0.18 * j - d * j * 0.12), yy = Math.round(y0 + j); if (yy > Y + 11) break; q.fillStyle = j < 2 ? RESY_MOSS[1] : hash2(i, 4, 74) > 0.5 ? RESY_BARK[1] : RESY_MOSS[0]; q.fillRect(xx, yy, j < l * 0.5 ? 2 : 1, 1); } } }
};
FX_KINDS.reSyFlag = (q, e, u, dt) => { q.imageSmoothingEnabled = false; reSyStone(q, e.x, e.fy + 2, dt, e.R, e.bed || (e.bed = reSyBed(e))); };
// ... and it's the same stone that stays lying there, on the floor now, under everybody
FX_KINDS.reSyBroken = (q, e, u, dt) => { const a0 = q.globalAlpha, g = bxFade(u, 0.9); if (g > 0) q.globalAlpha = a0 * (0.9 - Math.min(3, Math.floor(g * 4)) * 0.25); q.imageSmoothingEnabled = false; reSyStone(q, e.x, e.fy + 2, dt + e.since, e.R, e.bed || (e.bed = (e.of && e.of.bed) || reSyBed(e))); q.globalAlpha = a0; };

// dust kicked up low: small, a few, gone soon
const reSyPuff = (x, y, R, t0, o = {}) => { const P = [], n = Math.round(4 + R / 7), sd = (Math.round(t0 * 60) % 50) + 3; for (let i = 0; i < n; i++) { const d = o.way || (i % 2 ? 1 : -1), h = j => hash2(i, j, sd); P.push([t0 + 0.05 * h(1), x + d * R * (0.1 + 0.4 * h(2)), y + 1 - 3 * h(3), (o.r || 3) + 2.6 * h(4) * Math.min(1.8, R / 26), d * R * (0.2 + 0.6 * h(5))]); } Fx.kind('reSyPuffs', { x, y, P, L: o.L || 0.6, flat: o.flat || 1.12, t0, life: (o.L || 0.6) * 1.3, seed: sd, hitBehind: o.behind }); };
// ---- the pine
// its boughs one by one, just as they sit on the pine that falls (syPineArt, js/foes/sawyers-fx.js), so that each can go its own way once it's down. h: how far up the trunk, d: which side, L: how long
const reSyBoughs = i => { const O = []; for (let j = 0; j < 15; j++) { const k = j / 14; for (const d of [-1, 1]) O.push({ j, d, h: lerp(44, SY_PLEN - 9, Math.pow(k, 0.94)) - 3 * hash2(j, d + 2, i + 3), L: lerp(33, 4, Math.pow(k, 0.85)) * (0.78 + 0.4 * hash2(j, d + 5, i + 3)) }); } return O; };
const reSyBoughArt = (i, j, d, L) => syCanvas('reSyBough' + [i, j, d].join('_'), 60, 44, g => {
  const X = d > 0 ? 6 : 53, Y = 9, px = (x, y, c, w = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, 1); };
  for (const grow of [true, false]) for (let s = 0; s <= L; s++) { const k = s / L, by = Y + k * k * L * 0.34 - k * 3, hang = (1 - k) * 9 + 3 + 3 * hash2(s, j, d + 9); for (let m = 0; m < hang; m++) { const n = hash2(s, m, j * 2 + d + 20), c = grow ? SYF_PINE[0] : SYF_PINE[m < 1.5 ? (d < 0 ? 4 : 3) : m < hang * 0.45 ? (n < 0.4 && d < 0 ? 3 : 2) : n < 0.7 ? 1 : 0]; if (!grow && m > hang * 0.6 && n < 0.3) continue; if (!grow && m < 1.5 && n < 0.45) continue; const x = X + d * (s + m * 0.35), yy = by + m; if (grow) px(x - 1, yy, c, 3); px(x, yy, c); } }
});
// the big ones, from under it: a bent stem, and twigs that hang off it, long ones and short ones with air between them, short on the side it leans away from. In two pieces, because the tip of it hangs and swings, and two of them have snapped where the pieces meet
// [how far along from whoever's under it, toward where its top lies; how far it leans that way (degrees); how long; where the tip starts; how far the tip hangs; snapped]
const RESY_LIMB = [[27, 43, 74, 0.6, 18], [-14, -9, 47, 0.6, 26], [-34, -38, 52, 0.55, 78, 1], [47, 63, 52, 0.6, 20], [12, 17, 33, 0.7, 20], [-54, -60, 32, 0.7, 22], [68, 80, 40, 0.55, 58, 1], [-25, -20, 26, 0.7, 26]];
const reSyLimbArt = m => { const n = m >> 1, tip = m & 1; return syCanvas('reSyLimb' + m, 104, 76, g => {
  const [, an0, L, cut, , snap] = RESY_LIMB[n], X = tip ? 26 : 8, Y = 38, sd = 90 + n * 7, lean = Math.abs(an0) * D2R, gx = -Math.cos(lean), gy = Math.sin(lean), px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, at = s => { const k = s / L; return [s, L * (-0.13 * Math.sin(k * 2.5) + 0.1 * k * k * k)]; }, O = tip ? at(cut * L) : [0, 0], tw = [];
  // (gx, gy: which way is down once it stands the way it'll stand)
  for (let s = 4, i = 0; s < L; s += 2.4 + 2.6 * hash2(i, 1, sd), i++) { const k = s / L, e = i % 2 ? 1 : -1, r = hash2(i, 2, sd); if (snap && Math.abs(s - cut * L) < 4 || (s >= cut * L) !== !!tip) continue; tw.push({ s, e, i, l: (4 + 0.4 * L * Math.pow(1 - k, 0.8) * Math.min(1, 0.5 + k * 3)) * (r > 0.72 ? 1.2 : r > 0.3 ? 0.82 : 0.55) * (e < 0 ? 1 - 0.62 * Math.sin(lean) : 1), an: (46 + 22 * hash2(i, 3, sd)) * D2R, w: 2.4 + 1.3 * hash2(i, 4, sd) }); }
  if (tip) tw.push({ s: L - 1, e: 1, i: 40, l: 8, an: 0.15, w: 1.7 });
  const dot = (T, j) => { const f = j / T.l, [x, y] = at(T.s), b = 0.5 * j * f; return [X + x - O[0] + Math.cos(T.an) * j + gx * b, Y + y - O[1] + T.e * Math.sin(T.an) * j + gy * b]; };
  // (the shade between the twigs: one dark body, two thirds as deep as they're long)
  tw.sort((a, b) => (b.s - a.s) || a.e - b.e); for (const T of tw) for (let j = 0; j <= T.l * 0.66; j += 0.7) { const [x, y] = dot(T, j), w = 3.6 * (1 - 0.5 * j / T.l); for (let q = -Math.round(w); q <= Math.round(w); q++) px(x - 1, y + q, SYF_PINE[hash2(Math.round(x), Math.round(y) + q, sd + 3) > 0.62 ? 1 : 0], 3); }
  for (const T of tw) for (const grow of [true, false]) for (let j = 0; j <= T.l; j += 0.6) { const [x, y] = dot(T, j), f = j / T.l, tooth = Math.round(j + T.i) % 3 === 0 ? 1.2 : 0, w = T.w * (1 - 0.55 * f * f) + tooth;
    if (grow) { px(x - 1, y - w - 0.5, SYF_PINE[0], 3, Math.round(2 * w + 2)); continue; } for (let q = -Math.round(w); q <= Math.round(w); q++) { const r = hash2(Math.round(x), Math.round(y) + q, sd + 2); if (Math.abs(q) > T.w && r < 0.3) continue; px(x, y + q, SYF_PINE[q < -w * 0.45 ? (f > 0.55 && r > 0.5 ? 4 : r > 0.3 ? 3 : 2) : q < w * 0.35 ? (r > 0.8 ? 3 : 2) : r > 0.35 ? 1 : 0]); } }
  for (let s = tip ? cut * L : 0; s <= (tip ? L - 4 : cut * L); s += 0.7) { const [x, y] = at(s), k = s / L; if (k > 0.45 && hash2(Math.floor(s / 4), 7, sd) < 0.4) continue; px(X + x - O[0], Y + y - O[1], RESY_BARK[k < 0.3 ? 3 : 2], 1, k < 0.3 ? 2 : 1); if (k < 0.5) px(X + x - O[0], Y + y - O[1] + (k < 0.3 ? 2 : 1), RESY_BARK[0]); }
  // (where it has snapped: a few long splinters along the grain, the raw wood inside)
  if (snap) { const [ex, ey] = tip ? [0, 0] : at(cut * L), d = tip ? -1 : 1; for (let j = -1; j <= 1; j++) { const l = tip ? [2, 1, 3][j + 1] : [4, 7, 3][j + 1]; for (let i = -5; i < l; i++) px(X + ex + d * i, Y + ey + j, i < -3 ? RESY_BARK[2] : RESY_RAW[j > 0 ? 0 : i > l - 3 ? 1 : 2]); } for (let i = -5; i < 4; i++) { px(X + ex + d * i, Y + ey + 2, RESY_BARK[0]); px(X + ex + d * i, Y + ey - 2, RESY_BARK[0]); } }
}); };
const reSyLimbEnd = n => { const [, , L, k] = RESY_LIMB[n]; return [k * L, L * (-0.13 * Math.sin(k * 2.5) + 0.1 * k * k * k)]; };
// the crown where it has come down round whoever's under it. For a moment it's the pine as it fell; then every bough goes its own way: pressed flat by the fall and up again, all of it leaning the way the tree went, tips a beat behind. The trunk lies in the middle of it the whole time: these boughs stand up behind it, those on our side lie over it, till it rolls away on top of them; then they go over and lie there in a heap till it's all done
//   { x: them, fy: their floor, X: its foot, dir, y: the middle of the trunk, i: which pine }      reSyCrownAt(q, e, dt, front): what's behind them (false), what's between the trunk and us (true)
const reSyCrownOf = e => { const O = [], D = e.dir;
  for (const b of reSyBoughs(e.i)) { const x = e.X + D * b.h, o = x - e.x, up = b.d * D < 0, h = j => hash2(b.j, b.d + j, 41), sg = Math.abs(o) < 3 ? (b.j % 2 ? 1 : -1) : Math.sign(o); O.push({ art: reSyBoughArt(e.i, b.j, b.d, b.L), ox: b.d > 0 ? 6 : 53, oy: 9, x, up, d: b.d, sg, near: Math.max(0, 1 - Math.abs(o) / 34), h, z: up ? 1 : 3, under: up || Math.abs(o) < 12 ? 0 : RESY_LIE + 0.02 + 0.14 * h(9) }); }
  RESY_LIMB.forEach(([o, an, , , hang, snap], n) => { const h = i => hash2(n, i, 43); O.push({ art: reSyLimbArt(n * 2), tip: reSyLimbArt(n * 2 + 1), end: reSyLimbEnd(n), x: e.x + D * o, limb: true, up: true, sg: an < 0 ? -D : D, h, z: n > 3 ? 2 : 0, to: Math.abs(an), hang, snap, under: 0 }); });
  return O.sort((a, b) => a.z - b.z); };
const reSyCrownAt = (q, e, dt, front) => {
  const D = e.dir, a0 = q.globalAlpha, sm = q.imageSmoothingEnabled, B = e.B || (e.B = reSyCrownOf(e));
  q.imageSmoothingEnabled = false; for (const b of B) {
    if ((dt < b.under) !== front) continue; const h = b.h, down = 0.34 + 0.14 * h(1), s = dt - 0.06, go = s < 0 ? 0 : 1 - Math.exp(-s * 24), swing = s < 0 ? 0 : Math.exp(-s * 6.5) * Math.sin(s * 27 + 0.4), f = smooth(clamp((dt - down) / (0.26 + 0.16 * h(2)), 0, 1)), lie = (64 + 30 * h(3)) * b.sg, tf = 1.75 + 1.05 * h(4) + (e.late || 0); if (dt > tf + 0.32) continue; let r, k = 1, y = e.y;
    if (b.limb) { r = lerp(lerp(86 * b.sg, b.to * b.sg, go) + 15 * swing * -b.sg, (82 + 14 * h(3)) * b.sg, f); k = 0.76 + 0.24 * go; }
    else if (b.up) { const to = b.sg * (12 + 26 * h(5) + 26 * b.near) + 15 * D; r = lerp(s < 0 ? -D * 30 * easeOut(dt / 0.06) : lerp(-D * 30, to, go) + 17 * swing * -b.sg, lie, f); k = s < 0 ? 1 - 0.3 * dt / 0.06 : 0.7 + 0.3 * go; }
    else { const to = -b.sg * (12 + 60 * h(5) + 16 * b.near); r = s < 0 ? 0 : lerp(0, to, go) - 6 * swing * b.sg; r = lerp(r, -b.sg * (58 + 28 * h(6)), f); k = s < 0 ? 1 - 0.5 * easeOut(dt / 0.06) : lerp(0.5, 0.6 + 0.3 * h(10), go); }
    y += (e.fy + 6 - 12 * h(7) - e.y) * f; const flat = 1 - (b.limb ? 0.58 : 0.3) * f, g = clamp(Math.ceil((dt - tf) / 0.08), 0, 4); q.globalAlpha = a0 * (1 - 0.22 * g);
    q.save(); q.translate(Math.round(b.x + b.sg * (2 + 13 * h(8)) * f), Math.round(y)); q.scale(1, flat);
    if (b.limb) { q.rotate((r - 90) * D2R); if (b.sg < 0) q.scale(1, -1); q.scale(k, 0.3 + 0.7 * go); q.drawImage(b.art, -8, -38);
      const late = s < 0 ? 0 : Math.exp(-s * 4.6) * Math.sin(s * 24 - 1.1), ha = b.hang * (s < 0 ? 0 : 1 - Math.exp(-s * 14)) * (1 - 0.75 * f) + (b.snap ? 34 : 22) * late; q.translate(b.end[0], b.end[1]); q.rotate(ha * D2R); q.drawImage(b.tip, -26, -38); }
    else { q.rotate((D * 90 + r) * D2R); q.scale(k, dt > 0.07 && b.up === (b.sg === D) ? -1 : 1); q.drawImage(b.art, -b.ox, -b.oy); } q.restore();
  }
  q.globalAlpha = a0; q.imageSmoothingEnabled = sm;
};
// its needles, coming down for a while after      { x, w, y0, fy, n }
FX_KINDS.reSyNeedles = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed || 4), s = dt - (e.lag || 0.7) * h(1); if (s <= 0) continue; const v = 34 + 30 * h(2), y1 = e.fy + (h(3) - 0.5) * (e.deep || 40), y0 = e.y0 + (e.h || 40) * h(4) - (e.up || 0) * (1 - Math.exp(-s * 5)) * (0.4 + h(8)), y = Math.min(y1, y0 + v * s + (e.up ? 30 * s * s : 0)), x = e.x + (h(5) - 0.5) * e.w + 5 * Math.sin(s * (2 + 2 * h(6)) + i) * (y < y1 ? 1 : 0) + (y < y1 ? 0 : 5 * Math.sin((y1 - y0) / v * (2 + 2 * h(6)) + i)); if (y >= y1 && h(7) < bxFade(u, 0.5)) continue; const flat = y >= y1 || Math.sin(s * 5 + i) > 0.3; q.fillStyle = RESY_FIR[2 + Math.floor(h(9) * 3)]; q.fillRect(Math.round(x), Math.round(y), flat ? 3 : 1, flat ? 1 : 3); } };
// a plate of bark as long as she is, torn off the trunk as it goes under her: it stands up behind her, shivers, and falls flat      { x, fy, R: how long, i: which, dir }
const reSyPlate = (q, x, y, L, W, a, cu, sd, gone) => { const c = Math.cos(a), s = Math.sin(a), N = Math.ceil(W); for (let g = 0; g <= L; g += 0.7) for (let w = -N; w <= N; w += 0.7) {
  const f = w / W, col = Math.round(w * 0.55), end = L * (1 - 0.1 * hash2(col, 1, sd) - 0.16 * reSyV(w * 0.22, 5, sd + 1) - 0.1 * f * f), foot = L * 0.14 * hash2(col, 2, sd); if (Math.abs(f) > 0.9 + 0.1 * reSyV(g * 0.2, 3, sd) || g > end || g < foot) continue; const X = Math.round(x + g * s + w * c), Y = Math.round(y - g * c + w * s * 0.5); if (hash2(X, Y, sd) < gone) continue;
  const crack = reSyV(w * 0.5 + 1.6 * Math.sin(g * 0.09 + sd) + 30, g * 0.045 + 3, sd + 2), bar = hash2(Math.floor(g / 7 + col * 0.37), col, sd + 6) > 0.72 && Math.floor(g) % 7 === 0, t = f > 0.84 ? RESY_RAW[g % 5 < 1 ? 0 : 1] : end - g < 3 ? RESY_RAW[end - g < 1.4 ? 2 : 0] : RESY_BARK[bar || crack < 0.27 ? 0 : crack < 0.4 ? 1 : f < -0.72 ? 4 : crack > 0.64 ? 3 : 2]; fxPx(q, X, Y, t); } };
FX_KINDS.reSyBark = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 70, up = dt < 0.08 ? 1.08 * easeOut(dt / 0.08) : 1, qv = 0.09 * Math.sin((dt - 0.08) * 34) * Math.exp(-Math.max(0, dt - 0.08) * 8), gone = 0, fall = clamp((dt - 0.34) / 0.26, 0, 1), F = fall * fall, y = e.fy + 1, d = e.dir || 1, R = e.R;
  const P = e.i === 1 ? [[-2, 1, 14, -0.2]] : e.i === 2 ? [[30, 1.22, 12, -0.72]] : [[16, 0.62, 11, 0.85], [-1, 1.04, 16, -0.1], [-19, 0.5, 9, -0.9]];
  for (const [x, l, w, a] of P) { const dir = a < 0 ? -1 : 1, A = dir * lerp(Math.abs(a) + qv, 1.52, F); reSyPlate(q, e.x + d * x, y, R * l * up, w * (1 - 0.1 * F), d * A, 1, sd + w, gone); }
});
// where it has come down on the road: the flags along it pressed in, their near edges broken      { x0, x1, y }
FX_KINDS.reSyDent = (q, e, u, dt) => { const G = e.T || (e.T = RE_G()), a = Math.min(e.x0, e.x1), b = Math.max(e.x0, e.x1), gone = 0; for (let x = Math.round(a); x <= b; x++) { const f = (x - a) / (b - a), n = reSyV(x * 0.05, 3, 31), h = Math.round((2 + 3.4 * n) * Math.pow(Math.sin(Math.PI * clamp(f * 0.96 + 0.02, 0, 1)), 0.4)), y = Math.round(e.y + 3 * (reSyV((x >> 4) * 1.7, 5, 33) - 0.5)); if (n < 0.3 || h < 2 || hash2(x >> 1, 4, 31) < gone) continue; q.fillStyle = G[0]; q.fillRect(x, y - h, 1, 1); q.fillStyle = G[1]; q.fillRect(x, y - h + 1, 1, h - 1); q.fillStyle = hash2(x >> 2, 6, 31) > 0.45 ? G[3] : G[2]; q.fillRect(x, y, 1, 1); if (hash2(x, 7, 31) > 0.9) { q.fillStyle = G[3]; q.fillRect(x, y + 2, 2, 1); q.fillStyle = G[0]; q.fillRect(x, y + 3, 2, 1); } } };
// the block they knock out of the cut before it goes: pale wood, bark on one side      { x, y: the cut, fy, dir }
FX_KINDS.reSyWedge = (q, e, u, dt) => { const D = 0.24, s = Math.min(dt, D), z = Math.max(0, (e.fy - e.y) * (1 - (s / D) ** 2)), r = dt > D ? 1 - Math.exp(-(dt - D) * 6) : 0, x = e.x + e.dir * (6 + 20 * s + 9 * r), y = e.fy + 3 - z, a = e.dir * (dt < D ? dt * 5 : 1.2 + 1.86 * r), c = Math.cos(a), n = Math.sin(a), P = [[-6, -3.4], [5, -4.2], [5.6, 3.6], [-3, 1.2]].map(([A, B]) => [x + A * c - B * n, y - 4 + (A * n + B * c)]); if (hash2(1, 1, 1) < 0 || bxFade(u, 0.94) > 0.5) return; if (dt > D * 0.6) { q.fillStyle = '#120d10'; q.fillRect(Math.round(x - 6), Math.round(e.fy + 3), 13, 2); } for (const [A, B] of [[-1, 0], [1, 0], [0, -1], [0, 3]]) rePoly(q, P.map(([X, Y]) => [X + A, Y + B]), '#1c1210'); rePoly(q, P.map(([A, B]) => [A, B + 2]), RESY_RAW[0]); rePoly(q, P, RESY_RAW[1]); rePoly(q, [P[0], P[1], [lerp(P[1][0], P[2][0], 0.34), lerp(P[1][1], P[2][1], 0.34)], [lerp(P[0][0], P[3][0], 0.34), lerp(P[0][1], P[3][1], 0.34)]], RESY_RAW[2]); const m = 8; for (const w of [0.3, 0.62]) for (let i = 1; i < m; i++) { q.fillStyle = RESY_RAW[0]; if (i % 3) q.fillRect(Math.round(lerp(lerp(P[0][0], P[1][0], w), lerp(P[3][0], P[2][0], w), i / m)), Math.round(lerp(lerp(P[0][1], P[1][1], w), lerp(P[3][1], P[2][1], w), i / m)), 1, 1); } for (let i = 0; i <= m; i++) { const X = Math.round(lerp(P[1][0], P[2][0], i / m)), Y = Math.round(lerp(P[1][1], P[2][1], i / m)); q.fillStyle = RESY_BARK[0]; q.fillRect(X - 1, Y, 4, 2); q.fillStyle = RESY_BARK[i % 3 ? 2 : 1]; q.fillRect(X, Y, 2, 1); } };
// its shadow, coming over the party before it does      { X: where it stands, dir, y0, y1, T1: when it lands }
FX_KINDS.reSyShadow = (q, e, u, dt, t) => { const k = clamp(dt / (e.T1 - e.t0), 0, 1), L = 178 * (0.2 + 0.8 * Math.pow(k, 0.8)), a0 = q.globalAlpha; q.fillStyle = '#0a0810'; q.globalAlpha = a0 * (0.16 + 0.36 * k); const y = lerp(e.y0, e.y1, Math.pow(k, 1.5)), X = lerp(e.X, e.x1, Math.pow(k, 4)); for (let i = 0; i < L; i++) { const f = i / L, w = f < 0.2 ? 2 : (2 + 12 * (1 - f) * (0.62 + 0.38 * Math.abs(((i % 13) - 6) / 6))) * (0.6 + 0.4 * k), x = Math.round(X + e.dir * i); q.fillRect(x, Math.round(y - w * 0.5), 1, Math.max(1, Math.round(w))); } q.globalAlpha = a0; };
// what was asleep in the other one      { x, y, dir, n }
FX_KINDS.reSyBirds = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, 17), s = dt - 0.32 * h(1); if (s <= 0) continue; const v = 90 + 60 * h(2), x = e.x + (h(3) - 0.5) * 26 + e.dir * v * s * (0.4 + 0.6 * Math.min(1, s)), y = e.y + (h(4) - 0.5) * 50 - (34 + 46 * h(5)) * s - 12 * s * s, w = Math.sin(s * (24 + 6 * h(6)) + i * 2), X = Math.round(x), Y = Math.round(y), c = '#0c0c14', c2 = '#2c2e3c'; q.fillStyle = c; q.fillRect(X - 1, Y, 3, 1); q.fillRect(X + e.dir * 2, Y, 1, 1); for (const d of [-1, 1]) { const up = w > 0.3 ? 1 : w < -0.3 ? -1 : 0; q.fillStyle = d < 0 ? c2 : c; q.fillRect(X + d * 2, Y - up, 1, 1); q.fillRect(X + d * 3, Y - up * 2, 1, 1); if (h(7) > 0.4) q.fillRect(X + d * 4, Y - up * 2, 1, 1); } } };
// what comes off the teeth under the file: thin, white, straight off the steel      { x, y, dir, n }
FX_KINDS.reSyFlick = (q, e, u, dt) => { const K = e.k || 1; for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed || 2), s = dt - 0.012 * i; if (s <= 0 || s > 0.13 + 0.1 * h(1)) continue; const v = (30 + 60 * h(2)) * K, w = (6 + 34 * h(3)) * K, P = z => [e.x + e.dir * v * z, e.y - w * z + 330 * z * z], [x, y] = P(s), [x1, y1] = P(Math.max(0, s - 0.04)), m = Math.max(1, Math.round(Math.hypot(x - x1, y - y1))); for (let j = 0; j <= m; j++) { q.fillStyle = s < 0.07 ? (j < m * 0.6 ? '#ffffff' : '#b8d0dc') : s < 0.17 ? (j < m * 0.4 ? '#d8e8ee' : '#8098a8') : '#5c7080'; q.fillRect(Math.round(lerp(x, x1, j / m)), Math.round(lerp(y, y1, j / m)), 1, 1); } } };

// and when it's done, what the blade throws back: a long patch of cold light with the saw's own teeth along its edge. It starts on the stones under them, goes the way the light goes along the steel, and slides off over the floor to whoever the saw is for      { x, y, x1, y1: where to, dir }
FX_KINDS.reSyGlare = (q, e, u, dt) => {
  const k = clamp(dt / 0.62, 0, 1), m = 0.35 * k + 0.65 * k * k, L = lerp(44, 112, Math.pow(k, 0.7)), cx = Math.round(lerp(e.x, e.x1, m)), cy = Math.round(lerp(e.y, e.y1, m)), a0 = q.globalAlpha, a = Math.min(1, k / 0.16) * (1 - smooth(clamp((k - 0.74) / 0.26, 0, 1))); if (a <= 0.02) return;
  // (rows of it, back to front: the straight back of the blade, its broad side, the teeth. The floor's effects are painted on a layer of their own, so it is pale and see-through, not added to what's under it)
  const N = Math.round(L / 2); for (let i = -N; i <= N; i++) { const f = Math.abs(i) / N, g = Math.round(6 * Math.min(1, (1 - f) * 3.2)) / 6, b = 6 + Math.round(3 * (1 - f * f)), t = Math.abs(((i % 8) + 8) % 8 - 4), x = cx + i, put = (y0, h, c, al) => { if (h > 0 && g > 0) { q.globalAlpha = a0 * a * g * al; q.fillStyle = c; q.fillRect(x, cy + y0, 1, h); } }; put(-5, 1, '#a8bce8', 0.4); put(-4, 1, '#eef4ff', 0.9); put(-3, 1, '#c8d6f4', 0.6); put(-2, b - 1, '#a8bce8', 0.3); put(b - 3, 1 + Math.max(0, 4 - t), '#d4e0fa', 0.55); } q.globalAlpha = a0;
};

// ---- the pine that falls: painted once, drawn in slices from the foot up, so that its top comes after the rest
function reSyPine(q, i, x, y, deg, dir, bend) {
  const A = syPineArt(i), H = 10, N = 19; let px = x, py = y; q.imageSmoothingEnabled = false; q.globalAlpha = 1;
  for (let j = 0; j < N; j++) { const th = (deg - bend * Math.pow((j + 1) / N, 1.5)) * D2R; q.save(); q.translate(Math.round(px), Math.round(py)); q.rotate(dir * th); const sy = 186 - (j + 1) * H, hh = Math.min(H + 3, 190 - sy); q.drawImage(A, 0, Math.max(0, sy), 92, hh, -46, -H + Math.max(0, -sy), 92, hh); q.restore(); px += dir * Math.sin(th) * H; py -= Math.cos(th) * H; }
}
const reSyGust = { t: -9, dir: 1 };
// how far whoever it goes under is lifted by it, and the row it's drawn on: it stays behind them till their feet are over the top of it, and only then does it go by in front. So it never jumps from one side of them to the other
const reSyHoist = (a, b, t) => { if (b.reSyJ == null) b.reSyJ = t; const s = (t - b.L - (b === a.blows[0] ? RESY_LIE - 0.02 : 0.02)) / 0.32; return s > 0 && s < 1 ? 16 * Math.pow(Math.sin(Math.PI * s), 0.8) * smooth(clamp((t - b.reSyJ) / 0.1 + 0.12, 0, 1)) : 0; };          // (reSyJ: when the blow was judged, a little after it lands. The lift starts from there, not halfway up)
const reSyRow = (a, t) => { const o = syRollAt(a, t), B = a.blows; let i = 0; while (i < B.length - 1 && t >= B[i + 1].L) i++; const b = B[i], g = b.tgt || a.target; if (o.y <= g.y || g.down) return o.y; if (!b.grade) return t < b.L ? o.y : t < b.L + 0.2 ? g.y - 0.8 : o.y; const over = reSyHoist(a, b, t) >= 15 + o.up - (o.y - g.y) || t > b.L + (i ? 0.2 : RESY_LIE + 0.16); return over ? o.y : g.y - 0.8; };
syPineAt = function (q, i, x, y, deg, dir) {
  const F = View.F, a = F && F.act, t = F ? F.t : 0, mine = a && a.id === 'syTimber' && (a.syPine || 0) === i && t < a.t0 + SY_CRACK, g = t - reSyGust.t, b = !mine && g > 0 && g < 2.6 ? 15 * Math.sin(g * 7.5) * Math.exp(-g * 1.7) * smooth(g / 0.1) : 0;
  if (Math.abs(b) > 0.7) reSyPine(q, i, x, y, 0, reSyGust.dir, -b); else if (mine && t > a.t0 + 1.66) reSyPine(q, i, x, y, 2.4 * smooth((t - a.t0 - 1.66) / 0.24), View.dirOf(a.actor), 0); else syPut(q, syPineArt(i), x - 46, y - 186);
  if (mine && t > a.t0 + 1.2) { const d = View.dirOf(a.actor), k = t > a.t0 + 1.5 ? 1 : 0.55; for (let j = 0; j < 5; j++) { const w = Math.round((5 - Math.abs(j - 2) * 1.6) * 2 * k + 1); q.fillStyle = j < 1 ? RESY_BARK[0] : j < 3 ? RESY_RAW[1] : RESY_RAW[3]; q.fillRect(d < 0 ? Math.round(x - 8) : Math.round(x + 8 - w), Math.round(y - 1 - 4 + j), w, 1); } }          // (the cut: pale, and as deep as they've got)
};
// what's left of it, rolling: painted once for each sixteenth of a turn
const reSyTrunkArt = n => syCanvas('reSyTrunk' + n, 176, 42, g => {
  const X0 = 8, L = 160, Y = 21, ph = n / 16 * TAU, px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, R = x => lerp(8.2, 4.6, (x - X0) / L), stubs = []; for (let i = 0; i < 8; i++) stubs.push([X0 + 14 + (i + hash2(i, 1, 3) * 0.6) * 18, hash2(i, 2, 3) * TAU, 4 + 5 * hash2(i, 3, 3)]);
  const stub = front => { for (const [x, an, l] of stubs) { const z = Math.cos(an + ph), s = Math.sin(an + ph); if ((z > 0) !== front) continue; const y0 = Y + s * R(x) * 0.8, n2 = Math.ceil(Math.abs(s) * l + 2); for (let j = 0; j <= n2; j++) { const y = y0 + Math.sign(s || 1) * j, xx = x + j * 0.35; px(xx - 1, y, RESY_BARK[0], 5); px(xx, y, RESY_BARK[front ? 3 : 1], 2); px(xx + 2, y, RESY_BARK[1]); } px(x + n2 * 0.35, y0 + Math.sign(s || 1) * n2, RESY_RAW[2], 2); if (l > 6) for (let j = -3; j < 4; j++) for (let m = 0; m < 3; m++) px(x + n2 * 0.35 + j, y0 + Math.sign(s || 1) * n2 + 1 + m + Math.abs(j) * 0.5, RESY_FIR[m < 1 ? 4 : m < 2 ? 3 : 2]); } };
  stub(false);
  for (let x = X0; x <= X0 + L; x++) { const r = R(x) + 0.7 * (reSyV(x * 0.11, 2, 41) - 0.5), n2 = Math.round(r); px(x, Y - n2 - 1, RESY_BARK[0], 1, n2 * 2 + 3); for (let j = -n2; j <= n2; j++) { const s = clamp(j / (r + 0.4), -1, 1), v = (Math.asin(s) + ph) / TAU * 15 + 0.9 * (reSyV(x * 0.07, 3, 45) - 0.5), row = ((Math.floor(v) % 15) + 15) % 15, len = 15 + 11 * hash2(row, 2, 43), xx = x + 30 * hash2(row, 1, 43), cell = Math.floor(xx / len), fx = xx - cell * len, fv = v - Math.floor(v), gap = fv < 0.3 && hash2(x >> 1, row, 46) > 0.25 || fx < 1 && fv < 0.8, m = hash2(cell, row, 44), l = s < -0.62 ? 3.4 : s < -0.1 ? 2.7 : s < 0.45 ? 2 : 1.1; px(x, Y + j, reSyV(x * 0.09, row * 0.8 + 5, 47) > 0.8 && s < 0.5 && m > 0.3 ? RESY_MOSS[Math.max(1, Math.round(l) - (gap ? 2 : 1))] : RESY_BARK[clamp(Math.round(l + (gap ? -1.6 : 0) + (m - 0.5) * 0.9 + (fv > 0.3 && fv < 0.55 ? 0.35 : 0)), 0, 4)]); } }
  stub(true);
  for (let j = -8; j <= 8; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i / 3.6, j / 8.6); if (d > 1.04) continue; const w = Math.sin(d * 11 + Math.atan2(j, i * 2) * 0.6); px(X0 + i, Y + j, d > 0.9 ? RESY_BARK[1] : d < 0.16 ? RESY_RAW[0] : w > 0.55 ? RESY_RAW[1] : j < -2 ? RESY_RAW[3] : RESY_RAW[2]); }
  for (let j = 1; j < 8; j++) px(X0 + Math.cos(ph) * j * 0.4, Y + Math.sin(ph) * j, RESY_RAW[0]);
});
const RESY_LIE = 0.27;          // how long it lies there before it does
syRollAt = function (a, t) {
  const B = a.blows, n = B.length, y = i => (i < n ? (B[i].tgt || a.target).y - 1 : (B[n - 1].tgt || a.target).y + 118), L = i => (i < n ? B[i].L : B[n - 1].L + 0.95); let i = 0; while (i < n - 1 && t >= B[i + 1].L) i++; const D = L(i + 1) - L(i), s = clamp(t - L(i), 0, D);
  if (!i) { const z = clamp((s - RESY_LIE) / (D - RESY_LIE), 0, 1), b = clamp(s / 0.2, 0, 1); return { y: lerp(y(0), y(1), n > 1 ? 0.55 * z + 0.45 * z * z : z * z * 0.5 + z * 0.5), up: 4 * 3.4 * b * (1 - b), ph: (lerp(y(0), y(1), n > 1 ? 0.55 * z + 0.45 * z * z : z * z * 0.5 + z * 0.5) - y(0)) / 8 }; }          // (down it comes, and jumps once. Then it starts to roll)
  const h = clamp((s - 0.12) / 0.2, 0, 1), z = clamp((s - 0.07) / (D - 0.07), 0, 1), Y = lerp(y(i), y(i + 1), i < n - 1 ? 0.34 * z + 0.66 * z * z : z * z * 0.5 + z * 0.5); return { y: Y, up: 2 + 7 * 4 * h * (1 - h) * 0.7, ph: (Y - y(0)) / 8 };
};

// ---------------------------------------------------------------- what each move does
Object.assign(FOE_SHAPES, {
  syCross: (V, o) => { const i = o.a.blows.indexOf(o.b), D = V.dirOf(o.a.actor), way = i === 1 ? -D : D; if (i === 2) o.put('reSyTongue', { R: 62, up: 12, tall: 0.2, y: 'floor', dir: -way, life: 0.95, seed: 41 }); o.put('reSyTongue', { R: [100, 112, 92][i] || 90, up: 10, tall: [0.22, 0.22, 0.21][i], y: 'floor', dir: way, life: 1.0, seed: 31 + i }); },
  // (the first of them is the crown itself, and that comes down whoever's hit or not: actFx)
  syTimber: (V, o) => { const i = o.a.blows.indexOf(o.b); if (i) o.put('reSyBark', { R: [0, 70, 78, 84][i] || 80, i, y: 'floor', life: 1.9, dir: V.dirOf(o.a.actor) }); },
  sySpring: (V, o) => { const e = o.put('reSyFlag', { R: 40, y: 'floor', life: 1 }); e.life = 0.5; const b = o.a.reSyBd; if (b && Math.abs(b.x - e.x) < 1 && Math.abs(b.fy - e.fy) < 1) e.bed = b; Fx.kind('reSyBroken', { x: e.x, y: e.y, fy: e.fy, R: e.R, of: e, since: 0.5, t0: e.t0 + 0.5, life: 6, floor: true }); },
});
reQuietSnd('syCross', 'syTimber', 'sySpring');
const reSyLand = a => a.blows.reduce((s, b) => s + (b.tgt || a.target).x, 0) / a.blows.length;
// one pine, from when it cracks till what's left of it has rolled out of the picture
function reSyFelled(V, v, a, X, dir) {
  const i = a.syPine || 0, T0 = a.t0 + SY_CRACK, y0 = v.u.y - SY_UP, B = a.blows, land = reSyLand(a) - dir * 82, K = t => clamp((t - T0) / (B[0].L - T0), 0, 1), Y0 = (B[0].tgt || a.target).y - 1;
  return { F: V.F, t0: T0, t1: B[B.length - 1].L + 1.2, y: t => (t < B[0].L ? lerp(y0 - 1, Y0, Math.pow(K(t), 3)) : reSyRow(a, t)), draw(q, t) {
    const k = K(t); if (k < 1) { const f = 0.06 * smooth(clamp(k / 0.34, 0, 1)) + 0.94 * Math.pow(clamp((k - 0.14) / 0.86, 0, 1), 2.6); reSyPine(q, i, lerp(X, land, Math.pow(k, 4)), lerp(y0 - SY_STUMP, Y0 - 7, Math.pow(k, 3)), 90 * f, dir, 34 * Math.sin(Math.PI * Math.pow(k, 2.1))); return; }
    const o = syRollAt(a, t), n = ((Math.round(o.ph / TAU * 16) % 16) + 16) % 16; syShade(q, land, land + dir * 158, o.y + 1, o.up > 5 ? 0.3 : 0.5, 3); q.save(); q.translate(Math.round(land), Math.round(o.y - 8 - o.up)); q.scale(dir, 1); q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.drawImage(reSyTrunkArt(n), -8, -21); q.restore();
  } };
}
{
  const act0 = ART.sawyers.actFx;
  ART.sawyers.actFx = function (V, a, t, due, dir) {
    if (!/^sy(Cross|Timber|Spring|Whet)$/.test(a.id)) return act0.apply(this, arguments);
    const K = reDo(V, a, t, due, dir), { av, u, T0 } = K, B = a.blows || []; if (!av) return; const S = V.strikeAt(a), tg = a.target, sx = x => S.x + dir * x, snd = (key, T, n, o) => K.once(key, T, () => K.play(n, T, o)), low = (key, T, x, y, R, r, o) => K.once('lo' + key, T, () => reSyPuff(x, y, R, T, Object.assign({ r: r * 0.42 }, o))), sd = T => Math.round(T * 61) % 97;
    if (a.id === 'syCross') {
      snd('in', T0 + 0.42, 'reSyFlexS'); snd('br', T0 + 1.0, 'reSyDigS'); low('br', T0 + 1.0, sx(56), S.y + 10, 18, 7, { way: dir }); K.furrow('bf', T0 + 0.98, reTrack(T0 + 0.98, T0 + 1.16, sx(48), sx(60), S.y + 11, 2.6, 5)); snd('se', T0 + 1.2, 'reSyTakeS');
      B.forEach((b, i) => {
        const way = i === 1 ? -dir : dir, big = i === 2, heel = sx(i === 1 ? -50 : i === 2 ? 63 : 52); if (!K.live(i)) return; snd('ra' + i, b.L - 0.2, 'reSyRaspS', { i }); snd('st' + i, b.L - (big ? 0.34 : 0.3), 'reSyDigS', { g: 0.6 });
        // whoever pulls digs her heels in
        K.once('hl' + i, b.L - 0.04, T => { if (big) Fx.kind('reFurrow', { x: heel, y: S.y + 11, P: reTrack(T, T + 0.2, heel - way * 14, heel + way * 5, S.y + 12, 4, 6), t0: T, life: 5, floor: true, seed: 5 }); else Fx.kind('rePrints', { x: heel, y: S.y + 5, P: [[T, heel, S.y + 11, 4], [T + 0.03, heel + way * 9, S.y + 12, 3]], t0: T, life: 4.5, floor: true, seed: 3 + i }); }); low('hl' + i, b.L + 0.06, heel, S.y + 11, big ? 26 : 15, big ? 10 : 6, { way });
        K.hit(i, (h, x, y, out, v) => {
          K.play('reSyBiteS', h.L, { i, k: out ? 0.55 : 1, sharp: a.sySharp ? 1 : 0 }); if (out) return; const X = v.u.x, Y = v.u.y; K.jolt('j' + i, h.L, big ? 5.4 : 2.4 + 0.5 * i, { dir: way, len: big ? 0.28 : 0.16 });
          const C = a.reSyCut || (a.reSyCut = Fx.kind('reSyCut', { x: X, y: Y + 6, P: [], dir, t0: h.L, life: 7.5, floor: true })); C.P.push([h.L, [40, 70, 118][i], [2, 2.7, 3.6][i]]);
          for (const [w, k] of big ? [[way, 1], [-way, 0.7]] : [[way, 1]]) { Fx.kind('reSyLitter', { x: X, y: Y + 3, R: (big ? 74 : 66 + 6 * i) * k, dir: w, cy: Y + 6, cd: dir, t0: h.L, life: 6, floor: true, seed: sd(h.L) + w }); Fx.kind('reSyChips', { x: X + w * 6, y: Y - 16, fy: Y + 3, dir: w, sp: (big ? 190 : 140) * k, up: big ? 170 : 110, n: Math.round((big ? 12 : 7 + i) * k), big: big ? 1.25 : 1, t0: h.L, life: 3.4, seed: sd(h.L) + 3 * w + 9, hitBehind: v.u }); }
        });
      });
      const L3 = B[2] && B[2].L; if (L3) { snd('ld', L3 + 0.42, 'reSyFootS', { g: 1.2 }); low('ld', L3 + 0.42, sx(-38), S.y + 11, 16, 6); snd('up', L3 + 0.74, 'reSyFlexS', { g: 0.6 }); }
    }
    if (a.id === 'syTimber') {
      const X = syPineX(av, a.syPine || 0), y0 = u.y - SY_UP, yc = y0 - SY_STUMP, L1 = B[0].L, tv = V.of(B[0].tgt || tg), other = syOf(u).pines > 0, OX = syPineX(av, 1), hx = reSyLand(a), land = hx - dir * 82, tip = land + dir * 158, last = B[B.length - 1];
      { const n = a.reSyTr || 0; if (n < 46 + 2 * RESY_LIMB.length && t > T0 + 0.1) { if (n < 16) reSyTrunkArt(n); else if (n < 46) { const i = a.syPine || 0, b = reSyBoughs(i)[n - 16]; reSyBoughArt(i, b.j, b.d, b.L); } else reSyLimbArt(n - 46); a.reSyTr = n + 1; } }          // (its sixteen turns and its boughs, one painted each frame, long before they're needed)
      snd('se', T0 + 0.98, 'reSyTakeS');
      [[1.2, 1], [1.5, -1]].forEach(([T, w], i) => { snd('w' + i, T0 + T - 0.17, 'reSyWoodS', { i }); K.once('c' + i, T0 + T, Q => { av.syShk = Q; const x = X + dir * w * 7; Fx.kind('reSyTongue', { x, y: y0 + 1, fy: y0 + 1, R: 40, up: 12, dir: dir * w, t0: Q, life: 1.1, seed: 61 + i }); Fx.kind('reSyLitter', { x: X, y: y0 + 2, R: 36, dir: dir * w, t0: Q, life: 12, floor: true, seed: 63 + i }); Fx.kind('reSyChips', { x, y: yc, fy: y0 + 3, dir: dir * w, sp: 90, up: 130, n: 9, t0: Q, life: 5, seed: 65 + i }); Fx.kind('reSyNeedles', { x: X, y: y0, w: 60, y0: y0 - 130, h: 80, fy: y0 + 6, deep: 16, n: 18, lag: 0.5, t0: Q, life: 3.6, seed: 67 + i }); }); K.jolt('cj' + i, T0 + T, 1.3); });
      K.once('wd', T0 + 1.66, Q => { Fx.kind('reSyWedge', { x: X, y: yc, fy: y0 + 4, dir, t0: Q, life: 9 }); K.play('reSyKnockS', Q + 0.22); });
      K.once('cr', T0 + SY_CRACK, Q => { K.play('reSyCrackS', Q); (V.props || (V.props = [])).push(reSyFelled(V, av, a, X, dir)); Fx.kind('reSyChips', { x: X + dir * 7, y: yc, fy: y0 + 3, dir, sp: 95, up: 130, n: 8, w: 3, big: 1.4, t0: Q, life: 4, seed: 71, hitBehind: u }); Fx.kind('reSyShadow', { x: X, y: y0, X: X, x1: land, dir, y0: y0 + 1, y1: tv.u.y + 1, T1: L1, t0: Q, life: L1 - Q, floor: true }); K.jolt('kj', Q, 1.8); if (typeof sfkHush === 'function') sfkHush(V.F, Q + 0.1, L1 - 0.02, 0.18); });
      K.once('bi', T0 + 2.0, Q => { Fx.kind('reSyBirds', { x: other ? OX : X, y: y0 - 118, dir: other ? -dir : dir, n: other ? 7 : 5, t0: Q, life: 1.9, floor: false }); K.play('reSyWingsS', Q); }); snd('go', L1 - 0.52, 'reSyGoS'); snd('lg', T0 + 2.44, 'reSyFlexS', { g: 0.5 });
      K.once('gu', L1 - 0.16, Q => { reSyGust.t = Q; reSyGust.dir = dir; if (other) Fx.kind('reSyNeedles', { x: OX, y: y0, w: 60, y0: y0 - 130, h: 90, fy: y0 + 6, deep: 16, n: 26, lag: 0.7, t0: Q, life: 3.8, seed: 75 }); });
      B.forEach((b, i) => {
        const g = b.tgt || tg, y = g.y, lo = Math.min(land, tip), hi = Math.max(land, tip); K.once('hh' + i, b.L, Q => {
          if (!i) { { const e = { x: g.x, y: y - 9, fy: y, X: land, dir, i: a.syPine || 0, late: Math.max(0, last.L - Q - 1.65) }, P = V.props || (V.props = []); P.unshift({ F: V.F, t0: Q, t1: Q + 4.8, y: () => y - 1.2, draw: (q, T) => reSyCrownAt(q, e, T - Q, false) }); P.push({ F: V.F, t0: Q, t1: Q + 0.6, y: T => Math.max(y + 0.5, reSyRow(a, T) + 0.1), draw: (q, T) => reSyCrownAt(q, e, T - Q, true) }); } K.play('reSyCrashS', Q); K.jolt('bj', Q, 8, { len: 0.46 }); [[-58, 27, 2], [2, 36, 3], [60, 24, 0]].forEach(([o, R, h], j) => Fx.kind('reBreak', { x: hx + dir * o, y: y + h, R, ry: 0.3, n: 9 + j, t0: Q, life: 7, floor: true, seed: 12 + j * 5 })); reSyPuff(hx, y + 2, 170, Q, { r: 4.2, L: 0.8, behind: g, flat: 1.9 }); Fx.kind('reSyNeedles', { x: hx, y, w: 200, y0: y - 14, h: 26, up: 88, fy: y + 6, deep: 70, n: 70, lag: 0.12, t0: Q, life: 4.6, seed: 77, hitBehind: g }); Fx.kind('reSyNeedles', { x: hx, y, w: 230, y0: 60, h: 130, fy: y + 10, deep: 90, n: 44, lag: 1.1, t0: Q + 0.1, life: 5, seed: 79, hitBehind: g }); }
          else { K.play('reSyThudS', Q, { i }); K.jolt('tj' + i, Q, 3 + i, { len: 0.2 }); reSyPuff(hx, y + 1, 110, Q, { r: 3.4, behind: g }); }
        });
        K.hit(i, (h, x, Y, out) => { if (out) return; Fx.kind('reSyChips', { x: g.x, y: y - 14, fy: y + 3, dir: 0, sp: 110, up: 170, n: i ? 8 : 10, w: 30, big: 1.3, bark: 0.65, t0: h.L, life: 4, seed: 81 + i, hitBehind: g }); });
        snd('hp' + i, b.L + (i ? 0.32 : RESY_LIE + 0.3), 'reSyThudS', { g: 0.4, i });
      });
      snd('ro', last.L + 0.42, 'reSyRollS'); snd('wi', (B[1] ? B[1].L : L1) + 0.2, 'sySlap', { g: 0.6 });
    }
    if (a.id === 'sySpring') {
      { const n = a.reSyHn || 0; if (n < 62 && t > T0 + 0.1) { const m = n % 31, z = n < 31 ? 42 : 34; if (m < 21) reSyHalf(0, m + 1, z); else reSyHalf(1, m - 20, z); a.reSyHn = n + 1; } }          // (the stone at every angle it'll lie at, one worked out each frame)
      if (!a.reSyBd && t > T0 + 0.5) a.reSyBd = reSyBed({ x: tg.x, fy: tg.y + 1 });          // (and the floor she stands on, read once, long before it breaks)
      const b = B[0], L = b && b.L, Z = L + (a.tailLate || 0); snd('se', T0 + 0.78, 'reSyFlexS', { g: 0.8 }); snd('hp', T0 + 1.0, 'reSyHopS'); low('hp', T0 + 1.0, sx(-76), S.y + 1, 12, 5); snd('on', T0 + 1.36, 'reSyBendS'); K.furrow('sl', T0 + 1.38, reTrack(T0 + 1.38, T0 + 1.76, sx(26), sx(34), S.y + 1, 3, 5)); K.jolt('oj', T0 + 1.37, 1.4);
      K.once('th', T0 + 1.8, Q => { K.play('reSyThrowS', Q); K.jolt('tj', Q, 2.6); low('th', Q, sx(24), S.y + 1, 20, 7); }); if (L) snd('dv', L - 0.24, 'reSyDropS');
      if (a.reSyOv == null && t > T0 + 0.5) a.reSyOv = V.vis.reduce((m, w) => (w && w !== av && w.u.side === 'enemy' && !w.u.down && Math.abs(w.x - S.x) < 150 && w.y > m ? w.y : m), 0);
      { let y = a.reSyOv && t < Z + 1.44 ? a.reSyOv + 1 : 0; if (L && t > L - 0.16 && t < L + 0.34) y = Math.max(y, tg.y + 1); if (y > av.y) av.ord = { t, y }; }          // (they're drawn in front of a boar that stands between them and us, all through the move; and her boots are on this side of whoever she lands on: their face is over them)
      K.hit(0, (h, x, y, out) => { K.play('reSyStompS', h.L, { k: out ? 0.6 : 1 }); if (out) return; K.jolt('sj', h.L, 7, { len: 0.36 }); const Y = tg.y; for (const w of [-1, 1]) reSyPuff(tg.x + w * 46, Y + 3, 34, h.L, { r: 3.4, L: 0.6, way: w, behind: tg }); Fx.kind('reSyChips', { x: tg.x, y: Y - 6, fy: Y + 4, dir: 0, sp: 120, up: 190, n: 11, w: 60, big: 1.1, T: RE_G(), t0: h.L, life: 3.6, seed: 91, hitBehind: tg }); });
      if (b && b.grade && K.live(0) && !K.out(b)) K.once('fl', L + 0.46, Q => { const Y = tg.y; K.play('reSyFlagS', Q); K.jolt('fj', Q, 1.6); for (const w of [-1, 1]) reSyPuff(tg.x + w * 44, Y + 5, 26, Q, { r: 2, way: w, behind: tg }); });
      if (L) { const td = V.dispTime(a, t), on = s => (a.done && td >= Z + s ? t : null); snd('of', on(0.12), 'reSyHopS', { g: 0.8 }); snd('ln', on(0.7), 'reSyFootS', { g: 1.4 }); snd('tk', on(0.8), 'reSyTakeS'); low('ln', on(0.7), sx(-62), S.y + 2, 20, 7); K.once('lp', on(0.7), Q => Fx.kind('rePrints', { x: sx(-62), y: S.y + 2, P: [[Q, sx(-73), S.y + 2, 4], [Q, sx(-51), S.y + 3, 4]], t0: Q, life: 4.5, floor: true, seed: 7 })); }
    }
    if (a.id === 'syWhet') {
      snd('tn', T0 + 0.1, 'reSyFlexS', { g: 0.7 }); snd('si', T0 + 0.68, 'reSySitS'); low('si', T0 + 0.68, u.x, u.y + 1, 26, 6);
      for (let i = 0; i < 3; i++) K.once('fi' + i, T0 + RESY_FT[i], Q => { K.play('reSyFileS', Q, { i, d: (RESY_FT[i + 1] - RESY_FT[i]) * RESY_PU }); a.reSyFk = 0; }); const z = reSyFileAt(t - T0); if (z.i < 3 && z.push && t > T0 + RESY_FT[0] && av.p && (a.reSyFk || 0) < 5 + z.i && z.e > 0.12 + 0.8 * (a.reSyFk || 0) / (5 + z.i)) { a.reSyFk = (a.reSyFk || 0) + 1; reSyFlickAt(av, a.syFile, t, 2 + z.i, 1 + 0.2 * z.i); }
      K.once('gl', T0 + 2.0, Q => { const H = V.F.units.filter(h => h.side === 'hero' && !h.down), n = H.length || 1, hx = H.reduce((m, h) => m + h.x, 0) / n, hy = H.reduce((m, h) => m + h.y, 0) / n; Fx.kind('reSyGlare', { x: u.x - dir * 22, y: u.y + 13, x1: hx - dir * 6, y1: hy + 5, dir, t0: Q, life: 0.64, floor: true }); }); snd('no', T0 + 2.0, 'reSyNoteS'); snd('ti', T0 + 2.0, 'reSyFlexS', { g: 0.6 });
    }
  };
}
const reSyFlickAt = (v, side, t, n, k = 1) => { const A = syAll(v.p), G = side === 't' ? A.T : A.B, s = v.flip ? -1 : 1, d = s * G.s; Fx.kind('reSyFlick', { x: v.x + s * G.hand.x + d * 9, y: v.y + G.hand.y + 2, dir: d, n, k, t0: t, life: 0.5, seed: Math.round(t * 60) % 90 }); };
{          // (between turns: one slow stroke after another)
  const st0 = ART.sawyers.state; ART.sawyers.state = function (v, p, t, a) { const r = st0.apply(this, arguments); if (!a && v.u.stance === 'syWhet' && syOf(v.u).file && !v.u.down) { const q = (t - (v.reSyWt || -9) - 1.1) * 0.62, n = Math.floor(q);          // (the same clock as her arm: idle, above)
      if (n !== v.reSyFn) { v.reSyFn = n; if (!(View.F && View.F.act) && q > 0) Sfx.play('reSyFileS', 0, { i: 0, d: 0.9, g: 0.4 }); } const k = q > 0 ? q % 1 : 0; if (k > 0.2 && k < 0.5 && v.p && t - (v.reSyFl || 0) > 0.16) { v.reSyFl = t; reSyFlickAt(v, syOf(v.u).file, t, 2); } } return r; };
}
// Timber: near them while they saw; then right back, so that all of it is there while it comes; then in along the trunk as it lands
ART.sawyers.cineCam = function (V, a, t, c) {
  const s = t - a.t0, av = V.of(a.actor), g = a.target; if (a.id === 'syWhet') { if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const k = smooth(clamp((s - 0.35) / 0.6, 0, 1)) * (1 - smooth(clamp((s - 2.0) / 0.5, 0, 1))); return k > 0 ? { z: lerp(c.z, 2.3, k), x: lerp(c.x, av.u.x + V.dirOf(av.u) * 12, k), y: lerp(c.y, av.u.y - 34, k) } : null; }
  if (a.id === 'syTimber') {
    const H = a.blows.map(b => (b.tgt || g).x), X = syPineX(av, a.syPine || 0), lo = Math.min(...H, X), hi = Math.max(...H, X), L1 = a.blows[0].L, y0 = a.actor.y - SY_UP; if (t < a.t0 + 1.86) return sfkFrame(V, a, t, c, lo - 26, hi + 74, { from: 0.3, z: 1.7, up: 44, y: y0 + 26, ease: 4, min: 1.1, stay: 0.6 });
    if (t < L1 - 0.03) return sfkFrame(V, a, t, c, lo - 80, hi + 90, { from: 0.3, z: 1.12, up: 34, y: 180 + 34, ease: 5, min: 1, stay: 0.6 });
    const b = a.blows[Math.min(a.done ? a.blows.length - 1 : Math.max(0, a.bi), a.blows.length - 1)], y = (b.tgt || g).y; return sfkFrame(V, a, t, c, reSyLand(a) - 116, reSyLand(a) + 116, { from: 0.3, z: 1.9, up: 34, y: Math.min(y, a.blows[0].L + 0.4 > t ? (a.blows[0].tgt || g).y + 10 : y), ease: t < L1 + 0.3 ? 11 : 4, min: 1, stay: 0.6 });
  }
  const S = V.strikeAt(a), d = V.dirOf(a.actor); if (a.id === 'syCross') return sfkFrame(V, a, t, c, g.x - 108, g.x + 108, { from: 0.8, z: a.blows[2] && t > a.blows[2].L - 0.3 ? 2.2 : 1.95, up: 30, y: g.y, ease: 4, min: 1.1, stay: 0.5 });
  if (a.id === 'sySpring') { const b = a.blows[0]; if (!b) return null; const far = [g.x, S.x - d * 84]; return t < b.L - 0.1 ? sfkFrame(V, a, t, c, Math.min(...far) - 34, Math.max(...far) + 20, { from: 0.7, z: 1.7, up: s > 1.7 ? 72 : 50, y: g.y, ease: 5, min: 1.1, stay: 0.5 }) : sfkFrame(V, a, t, c, Math.min(g.x, S.x) - 62, Math.max(g.x, S.x) + (t > b.L + 0.16 ? 84 : 44), { from: 0.7, z: 1.95, up: t > b.L + 0.1 && t < b.L + 0.7 ? 52 : 40, y: g.y, ease: 9, min: 1.1, stay: 0.5 }); }
  return null;
};
{          // (the log comes down: chips off it, and dust that stays on the floor)
  const c = ARRIVE.sawyers.cues.find(q => q[0] > 2.7 && q[0] < 2.8); if (c) c[1] = (V, v, t) => { Sfx.play('syLogDown'); reSyPuff(v.u.x, v.u.y + 1, 62, t, { r: 3 }); Fx.kind('reSyChips', { x: v.u.x, y: v.u.y - 6, fy: v.u.y + 3, w: 50, dir: 0, n: 8, sp: 70, up: 100, bark: 0.6, t0: t, life: 3, seed: 3 }); V.shake = { t0: t, amp: 2.6, len: 0.18 }; };
}
Object.assign(SOUNDS, {
  reSyFlexS(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.3, f0: 420, fp: 1700, f1: 600, q: 1.3, gain: 0.09 * g, peak: 0.5 }); for (let i = 0; i < 3; i++) S.tone(t + 0.05 + i * 0.1, 0.16, { type: 'sine', f0: 430 * (i % 2 ? 1.05 : 1), f1: 430 * (i % 2 ? 1 : 1.05), gain: 0.05 * g * (1 - i * 0.25), attack: 0.02 }); },
  reSyDigS(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 130, f1: 52, dur: 0.12, gain: 0.2 * g }); S.scrape(t, { dur: 0.16, f0: 620, f1: 360, q: 1.1, gain: 0.1 * g, flutter: 36, peak: 0.3 }); },
  reSyTakeS(S, t) { S.burst(t, { dur: 0.03, f: 900, q: 1.6, gain: 0.14 }); S.thump(t, { f0: 210, f1: 120, dur: 0.06, gain: 0.12 }); S.tone(t + 0.02, 0.3, { type: 'sine', f0: 392, f1: 400, gain: 0.045, attack: 0.01 }); },
  reSyRaspS(S, t, o = {}) { const k = [1, 1.16, 0.84][(o.i || 0) % 3], L = o.i === 2 ? 0.42 : 0.34; S.scrape(t, { dur: L, f0: 900 * k, f1: 2100 * k, q: 2.2, gain: 0.2, flutter: 44, peak: 0.55 }); S.noise(t, L, { filter: 'bandpass', f0: 1700 * k, f1: 3300 * k, q: 1, gain: 0.1, attack: 0.08 }); },
  reSyBiteS(S, t, o = {}) { const g = (o.k || 1) * (o.i === 2 ? 1.3 : 1); S.thump(t, { f0: 170 - 22 * (o.i || 0), f1: o.i === 2 ? 34 : 48, dur: o.i === 2 ? 0.34 : 0.18, gain: 0.36 * g }); S.burst(t, { dur: 0.05, f: 1500, q: 0.9, gain: 0.26 * g }); S.scrape(t + 0.02, { dur: 0.2 + 0.06 * (o.i || 0), f0: 1900, f1: 900, q: 1.4, gain: 0.16 * g, flutter: 50, peak: 0.2 }); S.debris(t + 0.05, 8 + 4 * (o.i || 0), 0.4, 900, 2600, 0.045 * g); if (o.sharp) S.ring(t, { f: 1240, dur: 0.4, gain: 0.07, parts: [1, 2.41, 3.9] }); if (o.i === 2) S.burst(t + 0.05, { dur: 0.16, f: 620, f1: 140, type: 'lowpass', gain: 0.26 * g }); },
  reSyFootS(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 140, f1: 50, dur: 0.12, gain: 0.2 * g }); S.noise(t, 0.08, { filter: 'bandpass', f0: 800, f1: 420, q: 1, gain: 0.08 * g, attack: 0.002 }); },
  reSyWoodS(S, t, o = {}) { const k = o.i ? 0.84 : 1; S.scrape(t, { dur: 0.32, f0: 480 * k, f1: 980 * k, q: 2, gain: 0.26, flutter: 38, peak: 0.55 }); S.noise(t, 0.32, { filter: 'bandpass', f0: 900 * k, f1: 1900 * k, q: 0.9, gain: 0.16, attack: 0.05 }); S.thump(t + 0.17, { f0: 150 * k, f1: 60, dur: 0.12, gain: 0.2 }); },
  reSyKnockS(S, t) { S.thump(t, { f0: 330, f1: 210, dur: 0.07, gain: 0.2 }); S.burst(t, { dur: 0.025, f: 1100, q: 2.4, gain: 0.16 }); S.thump(t + 0.13, { f0: 300, f1: 200, dur: 0.05, gain: 0.09 }); },
  reSyCrackS(S, t) { for (const [d, g] of [[0, 0.42], [0.06, 0.18], [0.15, 0.3], [0.31, 0.14]]) { S.burst(t + d, { dur: 0.035, f: 1500 - d * 2200, q: 0.9, gain: g }); S.thump(t + d, { f0: 250, f1: 76, dur: 0.09, gain: g * 0.7 }); } S.scrape(t + 0.16, { dur: 0.62, f0: 170, f1: 330, q: 7, gain: 0.17, flutter: 13, peak: 0.6 }); },
  reSyWingsS(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.055 + (i % 3) * 0.012, { dur: 0.045, f: 1300 + 240 * (i % 4), q: 1, gain: 0.17 * (1 - i * 0.08) }); },
  reSyGoS(S, t) { S.noise(t, 0.56, { filter: 'bandpass', f0: 240, f1: 1900, q: 0.7, gain: 0.3, attack: 0.44 }); S.swish(t + 0.1, { dur: 0.44, f0: 200, fp: 1500, f1: 900, q: 0.8, gain: 0.2, peak: 0.9 }); S.scrape(t, { dur: 0.4, f0: 230, f1: 420, q: 6, gain: 0.1, flutter: 16, peak: 0.7 }); },
  reSyCrashS(S, t) { S.thump(t, { f0: 130, f1: 24, dur: 0.7, gain: 0.7 }); S.burst(t, { dur: 0.05, f: 1700, q: 0.9, gain: 0.34 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 3000, f1: 200, gain: 0.36, attack: 0.002 }); for (let i = 0; i < 7; i++) S.burst(t + 0.03 + i * 0.032, { dur: 0.024, f: 1900 - 150 * i, q: 2.4, gain: 0.17 * (1 - i * 0.1) }); S.noise(t + 0.06, 1.5, { filter: 'bandpass', f0: 3600, f1: 1300, q: 0.6, gain: 0.12, attack: 0.05 }); S.debris(t + 0.1, 20, 0.8, 600, 2800, 0.07); S.thump(t + 0.2, { f0: 100, f1: 34, dur: 0.3, gain: 0.26 }); },
  reSyThudS(S, t, o = {}) { const g = o.g || 1, k = 1 - 0.07 * (o.i || 0); S.thump(t, { f0: 160 * k, f1: 40, dur: 0.24, gain: 0.44 * g }); S.burst(t, { dur: 0.05, f: 560 * k, q: 1.4, gain: 0.26 * g }); S.ring(t, { f: 196 * k, dur: 0.18, gain: 0.08 * g, parts: [1, 2.2] }); if (g > 0.5) { S.scrape(t + 0.02, { dur: 0.16, f0: 800, f1: 460, q: 1.4, gain: 0.14, flutter: 40, peak: 0.2 }); S.debris(t + 0.05, 7, 0.35, 700, 2200, 0.04); } },
  reSyRollS(S, t) { for (let i = 0; i < 9; i++) S.thump(t + i * 0.085, { f0: 105, f1: 48, dur: 0.08, gain: 0.15 * (1 - i * 0.09) }); S.noise(t, 0.8, { filter: 'lowpass', f0: 420, f1: 180, gain: 0.1, attack: 0.1 }); },
  reSyHopS(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 150, f1: 66, dur: 0.08, gain: 0.16 * g }); S.swish(t, { dur: 0.22, f0: 380, fp: 1200, f1: 480, q: 1, gain: 0.12 * g, peak: 0.4 }); },
  reSyBendS(S, t) { S.thump(t, { f0: 130, f1: 56, dur: 0.13, gain: 0.26 }); S.burst(t, { dur: 0.04, f: 1500, q: 1.4, gain: 0.14 }); S.tone(t + 0.01, 0.42, { type: 'sine', f0: 560, f1: 220, gain: 0.13, attack: 0.02 }); S.scrape(t + 0.06, { dur: 0.36, f0: 420, f1: 230, q: 7, gain: 0.12, flutter: 20, peak: 0.6 }); },
  reSyThrowS(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 1.8, gain: 0.2 }); S.swish(t, { dur: 0.24, f0: 500, fp: 3000, f1: 800, q: 1, gain: 0.28, peak: 0.25 }); S.thump(t, { f0: 240, f1: 80, dur: 0.12, gain: 0.26 }); for (let i = 0; i < 9; i++) S.tone(t + 0.03 + i * 0.092, 0.11, { type: 'sine', f0: 196 * (i % 2 ? 1.12 : 1), f1: 196 * (i % 2 ? 1 : 1.12), gain: 0.13 * Math.pow(0.8, i), attack: 0.012 }); },
  reSyDropS(S, t) { S.swish(t, { dur: 0.25, f0: 1300, fp: 1100, f1: 360, q: 1.1, gain: 0.17, peak: 0.8 }); },
  reSyStompS(S, t, o = {}) { const g = o.k || 1; S.thump(t, { f0: 180, f1: 30, dur: 0.42, gain: 0.56 * g }); S.burst(t, { dur: 0.04, f: 1300, q: 0.9, gain: 0.32 * g }); S.burst(t + 0.02, { dur: 0.2, f: 700, f1: 150, type: 'lowpass', gain: 0.28 * g }); if (g > 0.7) { S.burst(t + 0.035, { dur: 0.03, f: 2300, q: 2.2, gain: 0.24 }); S.scrape(t + 0.04, { dur: 0.16, f0: 420, f1: 760, q: 1.2, gain: 0.2, flutter: 50, peak: 0.5 }); S.debris(t + 0.1, 10, 0.5, 500, 2000, 0.05); } },
  reSyFlagS(S, t) { S.thump(t, { f0: 110, f1: 44, dur: 0.24, gain: 0.32 }); S.burst(t, { dur: 0.04, f: 720, q: 1.4, gain: 0.18 }); S.thump(t + 0.13, { f0: 150, f1: 70, dur: 0.1, gain: 0.14 }); S.debris(t + 0.04, 6, 0.3, 600, 1800, 0.035); },
  reSySitS(S, t) { S.thump(t, { f0: 130, f1: 46, dur: 0.18, gain: 0.3 }); S.burst(t, { dur: 0.04, f: 480, q: 1.6, gain: 0.14 }); S.thump(t + 0.07, { f0: 120, f1: 50, dur: 0.12, gain: 0.18 }); },
  reSyFileS(S, t, o = {}) { const g = o.g || 1, k = 1 + 0.1 * (o.i || 0), d = o.d || 0.4; S.scrape(t, { dur: d, f0: 1700 * k, f1: 3000 * k, q: 4, gain: 0.13 * g, flutter: 70, peak: 0.6 }); S.noise(t, d, { filter: 'bandpass', f0: 3600 * k, f1: 5200 * k, q: 2, gain: 0.07 * g, attack: d * 0.3 }); },
  reSyNoteS(S, t) { S.burst(t, { dur: 0.012, f: 3400, q: 2, gain: 0.1 }); for (let i = 0; i < 5; i++) S.tone(t + i * 0.13, 0.18, { type: 'sine', f0: 880 * (i % 2 ? 1.02 : 1), f1: 880 * (i % 2 ? 1 : 1.02), gain: 0.08 * (1 - i * 0.18), attack: i ? 0.02 : 0.005 }); },
  // (soft: a hand held out and taken. Otherwise: a sleeve along the teeth)
  sySlap(S, t, o = {}) { const g = o.g || 1; if (o.soft) { S.burst(t, { dur: 0.04, f: 620, q: 0.9, gain: 0.13 }); S.noise(t, 0.09, { filter: 'lowpass', f0: 900, f1: 400, gain: 0.08, attack: 0.004 }); return; } S.noise(t + 0.06, 0.42, { filter: 'bandpass', f0: 1100, f1: 2300, q: 1.1, gain: 0.11 * g, attack: 0.14 }); S.scrape(t + 0.08, { dur: 0.4, f0: 1500, f1: 2300, q: 3, gain: 0.05 * g, flutter: 56, peak: 0.5 }); },
});
// their dust: low, rolling, lit from above. It wears away from outside in ragged pieces, not grain by grain
FX_KINDS.reSyPuffs = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 120, L0 = e.L || 1; e.P.forEach(([t0, X, Y, R, drift = 0], i) => {
    const k = (t - t0) / (L0 * (0.8 + 0.4 * hash2(i, 1, sd))); if (k <= 0 || k >= 1) return; const ease = 1 - (1 - k) ** 2.4, r = R * (0.42 + 0.72 * ease), cx = X + drift * ease, cy = Y - R * 0.55 * ease, gone = clamp((k - 0.35) / 0.65, 0, 1), n = Math.ceil(r * 1.12), spin = k * 1.6 * (drift < 0 ? -1 : 1) + i;
    for (let j = -n; j <= n * 0.72; j++) for (let c = -n; c <= n; c++) { const a = Math.atan2(j, c), d = Math.hypot(c, j * (e.flat || 1.12)) / (r * (0.88 + 0.1 * Math.sin(a * 3 + spin * 2) + 0.06 * Math.sin(a * 7 - spin))); if (d > 1 - 0.75 * gone + 0.7 * gone * (reSyV(c * 0.34 + 40, j * 0.5 + i * 7, sd) - 0.5)) continue; const l = (-j * 0.9 + c * 0.35) / r + 0.28 * Math.sin(Math.hypot(c + r * 0.3, j - r * 0.2) / r * 6 - spin * 3); fxPx(q, Math.round(cx + c), Math.round(cy + j), T[l > 0.8 && d > 0.74 ? 3 : l > -0.12 ? 2 : 1]); }
  });
});
// what lies about goes in five even steps, all of it at once
const reSyFade = (f, from) => function (q, e, u, dt, t) { const a0 = q.globalAlpha, g = bxFade(u, from); if (g > 0) q.globalAlpha = a0 * (1 - Math.min(5, Math.floor(g * 5) + 1) / 6); f.call(this, q, e, Math.min(u, from), dt, t); q.globalAlpha = a0; };
// (sawdust that has settled is painted once and kept)
{ const f0 = FX_KINDS.reSyLitter, w0 = EnPaint.wrap(f0); FX_KINDS.reSyLitter = reSyFade(function (q, e, u, dt, t) { if (dt < 0.55) return w0.call(this, q, e, u, dt, t); const R = Math.ceil(e.R) + 6, X = Math.round(e.x) - R, Y = Math.round(e.y) - 12; if (!e.im) { e.im = document.createElement('canvas'); e.im.width = 2 * R; e.im.height = 26; const g = e.im.getContext('2d'); g.translate(-X, -Y); f0.call(this, g, e, u, dt, t); } q.imageSmoothingEnabled = false; q.drawImage(e.im, X, Y); }, 0.78); }
for (const [k, from] of [['reSyTongue', 0.62], ['reSyBark', 0.8], ['reSyDent', 0.78]]) FX_KINDS[k] = reSyFade(EnPaint.wrap(FX_KINDS[k]), from);
const reSyLow = { on: false };
// the game's own pale puff under whoever is hit: with these two it's the floor's dust, low down and behind them (it lay on the blade like a snowball). And none at the place they've left: their own boots kick up their own
{ const d0 = Fx.dust; Fx.dust = function (o) { const F = View.F, a = F && F.act; if (reSyLow.on) { reSyPuff(o.x, o.y + 1, 15, o.t0, { r: 2, L: 0.5, way: o.dir || 1 }); return null; } if (a && a.actor.kind === 'sawyers' && a.id.startsWith('sy') && o.y === a.actor.y && !F.units.some(h => h.side === 'hero' && h.y === o.y && Math.abs(h.x - o.x) < 30)) return null; if (a && a.actor.kind === 'sawyers' && /^sy(Cross|Timber|Spring)$/.test(a.id) && a.blows.length && o.t0 >= a.blows[0].L - 0.05) { const g = F.units.find(h => h.side === 'hero' && !h.down && Math.abs(h.x - o.x) < 12 && Math.abs(h.y - o.y) < 6); if (g) { reSyPuff(o.x, o.y, 16, o.t0, { r: 1.8, L: 0.45, behind: g }); return null; } } return d0.apply(this, arguments); }; }
// (knocked over, and sitting down at the end: the same. And what the saw strikes off the stones is steel, not gold)
{ const on0 = View.on; View.on = function (e) { const low = e.type === 'sySpill' && e.unit && e.unit.kind === 'sawyers'; reSyLow.on = low; try { return on0.apply(this, arguments); } finally { reSyLow.on = false; } };
  const s0 = Fx.sparks; Fx.sparks = function (o) { return s0.call(this, reSyLow.on ? Object.assign({}, o, { tones: ['#ffffff', '#c8dce4', '#6f8794'], n: 6 }) : o); };
  const c = FALL.sawyers.cues.find(q => Math.abs(q[0] - 0.64) < 0.01), f0 = c && c[1]; if (c) c[1] = function () { reSyLow.on = true; try { return f0.apply(this, arguments); } finally { reSyLow.on = false; } }; }
// the log they brought and sit on, with a sawn end to it: raw wood, its years, a crack
const reSyEnd = { d: PK('#3a2418'), m: PK('#8a6444'), l: PK('#b48a5c'), h: PK('#d8b484'), sep: PK('#170e0a'), rgb: hexRGB('#8a6444') };
syLog = function (x, y, R, w = 27, r = 5.2) {
  const B = { d: R.wood.d, m: R.wood.d, l: R.wood.m, h: R.wood.l, sep: R.wood.d, rgb: R.wood.rgb };
  prPart(); prCap({ x: x - w, y }, { x: x + w, y }, r, r, B);
  for (let i = 0; i < 30; i++) { const a = hash2(i, 1, 4) * 2 - 1, b = hash2(i, 2, 4) * 1.8 - 0.95, l = 3 + 8 * hash2(i, 3, 4), X = x + a * (w - 3); prLine({ x: X, y: y + b * r * 0.8 }, { x: Math.min(x + w - 2, X + l), y: y + b * r * 0.8 }, b < -0.35 ? R.wood.l : b < 0.2 ? R.wood.m : reSyEnd.sep, true); }
  prPart(); prCap({ x: x - w * 0.4, y: y - r }, { x: x - w * 0.46, y: y - r - 3 }, 1.5, 1.1, B);
  prPart(); prEll({ x: x + w, y }, 2.7, r, reSyEnd); for (const [i, j] of [[0, -2], [1, -1], [1, 0], [1, 1], [0, 2], [-1, 2]]) prDot({ x: x + w + i, y: y + j }, reSyEnd.m); prDot({ x: x + w, y: y + 0.2 }, reSyEnd.d); prDot({ x: x + w - 1, y: y - 1 }, reSyEnd.d); prDot({ x: x + w - 1, y: y - 2 }, reSyEnd.m);
};
