'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85). Two ages in one body while she changes, how she stands for the big moves, and how she comes in and goes. Names of its own start with chm.

{
  const W = chmPose;
  // who's this, then. Sixty: it goes up on her shoulder, and she works the other one round. Thirty-five: one breath. Nineteen: a look at her own hand, and a knee that bends
  W('roA', { hx: 0, hy: -43, cx: 1, cy: -62, cl: 1, ff: 13, fb: -12, rx: 14, ry: -58, er: 1, lx: -10, ly: -44, el: -1, s2: 0, sa: 212, tip: 0, ey: 0 }); W('roB', { hx: -1, cx: -2, cy: -64, cl: -9, lx: 5, ly: -72, el: 1, tip: 14, ey: 3 }, 'roA'); W('roC', { hx: 1, cx: 4, cy: -61, cl: 7, lx: 5, ly: -70, el: 1, tip: -8, ey: 0 }, 'roA');
  W('brA', { hx: 0, hy: -43, cx: 1, cy: -62, cl: 1, ff: 11, fb: -11, rx: 16, ry: -43, er: 1, lx: -9, ly: -42, el: -1, s2: 0, sa: 62, tip: 2, ey: 3 }); W('brB', { cy: -65, cl: -8, cx: -1, rx: 15, ry: -47, lx: -12, ly: -46, tip: -10, ey: 3 }, 'brA');
  W('lkA', { hx: 0, hy: -46, cx: 2, cy: -65, cl: 5, ff: 9, fb: -10, rx: 14, ry: -61, er: 1, lx: 18, ly: -67, el: 1, s2: 0, ol: 1, la: -74, sa: 212, tip: 14, ey: 1 }); W('lkB', { hy: -48, cy: -67, cl: 9, ff: 4, fbu: 20, fb: -8, lx: 20, ly: -62, la: -60, tip: 18, ey: 4 }, 'lkA'); W('lkC', { cx: 1, cl: 0, rx: 24, ry: -56, op: 1, ra: -60, lx: -11, ly: -44, el: -1, ol: 0, la: 200, tip: -6, ey: 5 }, 'lkA');
  // up it goes: the dip, the throw, and a look at you
  W('tsA', { hx: -1, hy: -39, cx: 1, cy: -57, cl: 9, ff: 13, fb: -13, rx: 15, ry: -45, er: 1, lx: -12, ly: -43, el: -1, s2: 0, sa: 226, tip: 6, ey: 2 }); W('tsB', { hy: -48, cx: -2, cy: -68, cl: -7, rx: 12, ry: -103, er: 1, op: 1, ra: -86, tip: -12, ey: 1 }, 'tsA'); W('tsC', { hx: -4, hy: -45, cx: -3, cy: -64, cl: -6, ff: 12, fb: -9, rx: 26, ry: -67, er: 1, op: 2, ra: -8, lx: -14, ly: -44, el: -1, s2: 0, sa: 226, tip: -4, ey: 5 });
  // and there's nothing in her hands
  W('ohA', { hx: 0, hy: -47, cx: -2, cy: -67, cl: -9, ff: 11, fb: -11, rx: 10, ry: -102, er: 1, lx: -1, ly: -100, el: -1, s2: 0, op: 1, ol: 1, ra: -84, la: -96, sa: 242, tip: -16, ey: 1 }); W('ohB', { hx: -1, hy: -43, cx: 1, cy: -61, cl: 9, rx: 22, ry: -57, er: 1, lx: 16, ly: -54, el: 1, op: 1, ol: 1, ra: -30, la: -24, tip: 16, ey: 1 }, 'ohA');
  // getting her breath back, hanging on to it
  W('op', { hx: -6, hy: -35, cx: 4, cy: -51, cl: 34, ff: 10, fb: -16, rx: 22, ry: -66, er: 1, lx: 12, ly: -28, el: 1, s2: 0, op: 0, ol: 0, ra: 90, sa: 96, tip: 24, ey: 3 });
  // there's nobody there, and it takes her with it
  W('miA', { hx: 6, hy: -42, cx: 15, cy: -58, cl: 38, ff: 15, fb: -8, fbu: 24, rx: 30, ry: -74, er: 1, s2: 1, sa: 300, tip: 6, ey: 1 }); W('miB', { hx: -7, hy: -38, cx: -15, cy: -55, cl: -30, ff: 14, ffu: 20, fb: -14, rx: -14, ry: -66, er: -1, lx: 9, ly: -84, el: 1, s2: 0, ol: 1, la: -60, sa: 232, tip: -14, ey: 1 }); W('miC', { hx: 0, hy: -9, cx: -9, cy: -27, cl: -20, ff: 36, ffu: 2, fb: 29, rx: -14, ry: -16, er: -1, lx: -20, ly: -5, el: -1, s2: 0, ol: 1, la: 100, sa: 172, tip: -8, ey: 1 }); W('miD', { hx: -2, hy: -27, cx: 7, cy: -43, cl: 32, ff: 15, fb: -13, rx: 22, ry: -46, er: 1, s2: 1, sa: 96, tip: 12, ey: 0 });
  // NINETY-ONE. Her feet a long way apart, and one breath
  W('qA', { hx: -4, hy: -33, cx: -6, cy: -51, cl: -2, ff: 30, fb: -28, rx: -20, ry: -41, er: -1, el: 1, s2: 1, sa: 188, tip: 8, ey: 3 }); W('qB', { hy: -34, cx: -7, cy: -55, cl: -8, ry: -44, tip: -6 }, 'qA'); W('qC', { hx: -5, hy: -26, cx: -1, cy: -42, cl: 18, ff: 32, fb: -32, rx: -24, ry: -35, sa: 200, tip: -8, ey: 2, bt: 40 }, 'qA');
  // the last of it. She just puts the point on him
  W('tpA', { hx: 0, hy: -43, cx: 1, cy: -62, cl: 1, ff: 13, fb: -9, rx: 16, ry: -52, er: 1, lx: 3, ly: -44, el: 1, s2: 0, ol: 0.4, la: 60, sa: 20, tip: 6, ey: 0 }); W('tpB', { hx: 2, cx: 5, cy: -61, cl: 7, ff: 18, rx: 37, ry: -51, sa: 20, tip: 7 }, 'tpA');
  // the chair, up on the end of it
  W('cuA', { hx: 1, hy: -40, cx: 7, cy: -56, cl: 18, ff: 14, fb: -11, rx: 26, ry: -42, er: 1, lx: -6, ly: -42, el: -1, s2: 0, sa: 10, tip: 12, ey: 0 }); W('cuB', { hy: -43, cx: 0, cy: -62, cl: -5, rx: 19, ry: -64, sa: -34, tip: -4 }, 'cuA');
  // asleep on it, more or less
  const sit = { sit: 1, hx: -3, hy: -22.5, ff: 15, fb: 9, s2: 0, sa: 8 }; W('slA', {}, null, { 0: Object.assign({}, sit, { cx: -3, cy: -38, cl: 7, rx: 9, ry: -25, er: -1, lx: 11, ly: -25, el: 1, tip: 24, ey: 3 }) }); W('slB', {}, null, { 0: Object.assign({}, sit, { cx: -4, cy: -38.5, cl: 1, rx: 9, ry: -25, er: -1, lx: 11, ly: -25, el: 1, tip: 2, ey: 0 }) }); W('slC', {}, null, { 0: Object.assign({}, sit, { cx: -2, cy: -38.5, cl: 7, rx: 9, ry: -26, er: -1, lx: 23, ly: -48, el: 1, ol: 2, la: -24, tip: 2, ey: 0 }) });
  // flat on her back with her arms out (drawn standing up, and laid down: p.roll)
  W('ly', { hx: 0, hy: -43, cx: 0, cy: -62, cl: 0, ff: 7, fb: -6, rx: -15, ry: -64, er: -1, lx: 17, ly: -74, el: 1, s2: 0, op: 1, ol: 1, ra: 170, la: -30, tip: -4, ey: 4 }); W('lz', { rx: 7, ry: -52, er: 1, op: 0.6, ra: 200, tip: 2, ey: 4 }, 'ly');
}
// the nine she is in NINETY-ONE, out of the four she's drawn at. CHM['dA_0' .. 'dA_8']
{ const mix = (n, g) => { const i = clamp(Math.floor(g), 0, 2), k = g - i, A = CHM[n + i], B = CHM[n + (i + 1)], o = Object.assign({}, k < 0.5 ? A : B); for (const f in A) if (typeof A[f] === 'number' && typeof B[f] === 'number' && !['er', 'el', 'ey', 's2', 'sit'].includes(f)) o[f] = lerp(A[f], B[f], k); o.age = g; return o; }; for (const n of ['dA', 'dB', 'dC', 'dD', 'eA', 'eC', 'eD', 'go']) CHM_G.forEach((g, i) => { CHM[n + '_' + i] = mix(n, g); }); }

// ================================================================ TWO AGES IN ONE BODY
// the blade's gone past this much of her, and that much is thirty years younger. p.mgk how far, p.mgA and p.mgB from and to
let CHM_OLD = null, CHM_OLI = null;
function chmBoth(paint, p) {
  const n = PR.SW * PR.SH; if (!CHM_OLD) { CHM_OLD = new Uint32Array(n); CHM_OLI = new Uint8Array(n); } paint(Object.assign({}, p, { age: p.mgA })); const { SW, w, h, ox, oy } = PR; for (let y = 0; y < h; y++) { const o = y * SW; CHM_OLD.set(PR.col.subarray(o, o + w), o); CHM_OLI.set(PR.id.subarray(o, o + w), o); }
  const G = paint(Object.assign({}, p, { age: p.mgB })), x0 = lerp(-46, 58, p.mgk) + (p.cx || 0) * 0.6, wt = PK('#ffffff'), rm = PK(CHM_TT[clamp(Math.round(p.mgB), 0, 3)][2]);
  for (let y = 0; y < h; y++) { const f = x0 - (y + oy + 45) * 0.4; for (let x = Math.max(0, Math.floor(f - ox - 3)), i = y * SW + x; x < w; x++, i++) { const d = x + ox - f; if (d > 0) { PR.col[i] = CHM_OLD[i]; PR.id[i] = CHM_OLI[i]; } if (d > -1.6 && d <= 0.8 && (PR.col[i] || CHM_OLD[i])) { if (!PR.col[i]) { PR.id[i] = CHM_OLI[i]; } PR.col[i] = d > -0.9 ? wt : rm; } } } return G;
}
// what a move says about her on top of its poses: who she is just now, and her hair
function chmEach(v, p, t, a, s) {
  const F = View.F, S = a && a.sf, M = S && S.mg && S.mg.find(m => s >= m[0] && s < m[1]); p.mgk = 0; if (M) { p.mgk = clamp((s - M[0]) / (M[1] - M[0]), 0.02, 0.98); p.mgA = M[2]; p.mgB = M[3]; }
  const lf = chmFlat90(v, p); if (lf) { p.sw = lerp(p.sw, -5, lf); p.cu = lerp(p.cu, 0, lf); p.fx = (p.fx || 0) - 8 * lf; }          // (flat out: the plait's along the sand under her, and the gown's down with her)
  let un = F.chmUn || 0; if (S && S.un) { const [[t0, k0], [t1, k1]] = S.un; un = Math.max(un, lerp(k0, k1, smooth(clamp((s - t0) / (t1 - t0), 0, 1)))); const k = un * (1 - smooth(clamp((s - t1) / 0.6, 0, 1))); p.fy = (p.fy || 0) - 7 * k; } p.un = un;
}

// ================================================================ HOW SHE COMES IN
// She's asleep on a kitchen chair, with the sword stood in the sand. One eye. Two fingers, and it comes over into her lap
const CHM_INT = { fl: 2.16, to: 2.5, len: 3.7 }, CHM_FLT = { up: 0.2, st: 1.14, dn: 0.98, len: 3.9 };
ARRIVE.champion = { len: CHM_INT.len, there: true, cam: { z: 0.96, dx: -40, dy: -50 }, keys: [[0, 'slA0', 0], [1.16, 'slA0', 0], [1.46, 'slB0', 0.26], [1.86, 'slB0', 0], [2.1, 'slC0', 0.2], [2.24, 'slC0', 0], [CHM_INT.to, 'idle0', 0.24], [CHM_INT.len, 'idle0', 0]],
  at: (v, s, p) => { if (p.ey === 3 && s < 1.4) { const b = Math.sin(s * 2.6 + 0.6); p.tip += 3 * b; p.cy += 0.5 * b; } return { dx: 0, dy: 0 }; }, cues: [[1.2, (V, v, t) => Sfx.play('chmSit', 0, { g: 0.6 })], [CHM_INT.fl, (V, v, t) => { Sfx.play('chmTing', 0, { g: 0.7 }); Sfx.play('chmPull', 0.02, { g: 0.5 }); }], [CHM_INT.to, (V, v, t) => Sfx.play('chmCatch', 0, { g: 0.8 })], [2.75, (V, v, t) => { if (typeof rv2Say === 'function') rv2Say(V, v.u, "Don't go easy on me. I'm already dead.", t, 1.9, { color: '#ffe8b0' }); }]] };
// what the sword's doing while it isn't anybody's turn: coming in, and going
function chmInNow(F, t) {
  const u = chmOf(F), v = u && View.of(u); if (!v) return null; const t0 = F.arrive && F.arrive[u.id];
  if (v.fallT != null && t >= v.fallT) { const f0 = Math.max(v.fallT, v.fallShownT ?? v.fallT); if (!v.chFs || v.chFs.t !== v.fallT) v.chFs = { t: v.fallT, L: [[0, 'h'], [CHM_FLT.up, 'f', { to: CHM_FLT.st, a: 96, n: 2, h: 96, at: [u.x - 58, u.y + 6, 98] }], [CHM_FLT.st, 'd', u.x - 58, u.y + 6, 98]] }; return { L: v.chFs.L, s: Math.max(0, t - f0) }; }
  if (t0 != null && t < t0 + CHM_INT.to && (!F.chm || !F.chm.age)) { if (!v.chIs) v.chIs = [[0, 'd', u.x - 27, u.y + 3, 93], [CHM_INT.fl, 'f', { to: CHM_INT.to, a: 8, n: 0, h: 10 }], [CHM_INT.to, 'h']]; return { L: v.chIs, s: Math.max(0, t - t0) }; } return null;
}
const chmInHeld = (F, t) => { const Q = chmInNow(F, t); return !Q || ygtSeg(Q.L, Q.s)[1] === 'h'; };
function chmInSword(F, t) { const Q = chmInNow(F, t); if (!Q) return null; const e = ygtSeg(Q.L, Q.s), d = Q.s - e[0]; if (e[1] === 'd') return chmStuck(e[2], e[3], e[4] + (e[0] > 0 ? 8 * Math.exp(-5 * d) * Math.sin(44 * d) : 0)); if (e[1] === 'f') return chmFlying(F, e[2], e[0], e[2].to, Q.s); return null; }

// ================================================================ HOW SHE GOES
// It goes up out of her hands and comes down in the sand. And she goes over backward, flat out, and she's laughing
FALL.champion = { len: CHM_FLT.len, lie: 1e6, keys: [[0, 'hurt0', 0.05, 'out'], [0.3, 'hurt0', 0], [0.52, 'miB0', 0.2], [0.66, 'ly0', 0.14], [2.3, 'ly0', 0], [2.6, 'lz0', 0.26], [CHM_FLT.len, 'lz0', 0]],
  at: (v, s, p) => { const k = clamp((s - 0.5) / (CHM_FLT.dn - 0.5), 0, 1), q = Math.pow(k, 1.9), bn = s > CHM_FLT.dn ? 3.4 * Math.abs(Math.sin((s - CHM_FLT.dn) * 15)) * Math.exp(-(s - CHM_FLT.dn) * 9) : 0; p.sit = 0; if (chmStill()) { if (s > 0.6) { p.roll = -90; p.piv = 34; } } else { p.roll = -90 * q; p.piv = 34; } if (s > 1.36) { const l = s - 1.36, n = Math.sin(l * 27) * Math.max(0, Math.sin(l * 2.1 + 0.3)); p.cy += 1.5 * n; p.hy += 0.4 * n; p.tip += 3 * n; } return { dx: 9 * easeOut(clamp(s / 0.3, 0, 1)) + 14 * q, dy: 30 * q - bn }; },
  cues: [[0.02, (V, v, t) => { Sfx.play('chmToss', CHM_FLT.up); const C = V.F.chmCh; if (C && !C.off && (C.t0 == null || (C.up != null && t > C.up))) { C.t0 = t - CHM_CB.tip * 0.5; C.up = null; Sfx.play('chmWhir', 0.16, { L: 0.5, n: 2, g: 0.5 }); Sfx.play('chmChairDown', 0.8, { g: 0.7 }); } }], [CHM_FLT.dn, (V, v, t) => { Sfx.play('chmThud', 0, { g: 0.7 }); Sfx.play('chmSand', 0, { g: 0.7, L: 0.6 }); V.shake = { t0: t, amp: 6, dir: 0, len: 0.24 }; chmWall(v.x - 34, v.x + 56, v.u.y + 3, v.u.y + 3, t, 16, chmDayAt(V.F), { seed: 4, run: 0.03, w: 0.9 }); }], [CHM_FLT.st, (V, v, t) => { Sfx.play('chmStick', 0); ygtCrown(v.u.x - 58, v.u.y + 6, t, 0.5, { seed: 3, T: CHM_WET[chmDayAt(V.F)] }); }], [1.55, (V, v, t) => { if (typeof rv2Say === 'function') rv2Say(V, v.u, "There! That's how you do it!", t, 2.2, { color: '#ffe8b0' }); }]] };
