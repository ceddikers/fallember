'use strict';
// SIMON CALLS THE LION AND THE MAN (docs/plan/86-arena.md 7.1). The move: js/arena-calls.js. What plays it: js/arena-call-kit.js. The lion's bones, its braid and its sounds: js/foes/ar-lion.js and the files after it.
// One idea: how much of the braid he lets out. Short, short, long. Short, short, all of it. Then he lets go, and its mane is a mane of fire. He does with his sword what it does with its paws.
//
//   clnKeys(S)       what the lion does, as keys for arPose: [when it's there, { numbers }, how long that takes, how]. Seconds into the move
//   clnNow(S, T)     all of it at T: bones, feet, tail, and how the braid lies. Worked out once a picture
//   clnWire          the braid while it runs round them: along the way it ran, and tight round them when he pulls
//   clnMane          its mane, open: locks with fire in them, painted in between its bones
//   clnSunPic        where it lands the mane goes out like a sun
//   clnPlan(S)       what the enemies go through, worked out again after every hit
const CLN_A = { x: 204, y: 306 }, CLN_B = { x: 262, y: 306 };
const clnG = (S, i) => { const h = S.mem.hit[i]; return h == null ? 1 : h; }, clnFwd = (o, th, d) => ({ x: o.x + Math.cos(th) * d, y: o.y + Math.sin(th) * d * LMN_KZ });
let CLN_KIT = null; const clnKit = () => CLN_KIT || (CLN_KIT = { mane: arRamp(['#0b0708', '#1c1011', '#2e1a16', '#4c2114', '#7e2f10', '#bb5218', '#ec842a', '#ffb858', '#ffe4a0', '#fffbe8']), sun: arRamp(['#140706', '#2a0e0a', '#4a170c', '#7c2a0e', '#b84a16', '#ea7c26', '#ffb450', '#ffdf9a', '#fff8e0']) });
// where the hand is that he holds the braid in
function clnHand(S) { const v = S.hero, G = duelRig(v.p).handL, y = v.y; return [v.x + (v.flip ? -G.x : G.x), Math.max(1, -(v.lift + G.y) / LMN_KY), y]; }
// ================================================================ what the lion does
function clnRest(t) { const P = Object.assign({}, LMN_LNUM, { x: 128, y: 240, th: 0.08, hh: 98, np: 0.42, hp: -0.5, tu: -0.5 }), br = Math.sin(t * 1.3); P.br = 1.6 * br; P.np += 0.03 * Math.sin(t * 1.3 - 0.7); P.tu += 0.08 * Math.sin(t * 0.8); P.td += 0.3 * Math.sin(t * 0.95); if (t % 4.3 < 0.12) P.ey = 0.1; return P; }
// a leap onto somebody, both front paws first
function clnPounce(L, T, g, th, fly, hi, o = {}) {
  const X = clnFwd(g, th, -112), f = clnFwd({ x: 0, y: 0 }, th, 1), at = (n, a, s, z, e) => lmnAt(n, g.x + f.x * a, g.y + s, z, 0, e); lmnBound(L, T - fly, T, hi, { x: X.x, y: X.y, th }, { low: o.low ?? 56, wind: o.wind ?? 0.2, dive: -0.42, sink: 62, down: 0.4 });
  L.push([T - 0.18, { np: 0.36, hp: -0.36, er: 1 }, 0.2], [T - 0.02, Object.assign({}, at('A', -1, -3, 26, 1), at('B', 4, 4, 22, 1)), 0.13, 'in'], [T + 0.02, { np: -0.16, hp: -0.3 }, 0.12, 'in'], [T + 0.09, Object.assign({}, at('A', -8, -4, 2, 0.6), at('B', -3, 5, 0, 0.6)), 0.09, 'in2'], [T + 0.46, { hh: 84, ph: -0.1, np: 0.02 }, 0.3], [T + 0.58, { Aw: 0, Bw: 0 }, 0.08]); return X;
}
function clnKeys(S) {
  const M = S.mem, p = M.p, L = [], gx = M.g.x, gy = M.g.y;
  // out of the dark: its eyes first. Two steps, and it lets them hear it
  L.push([0, { ey: 0, dim: 1, hh: 92, np: 0.2, hp: -0.5 }, 0.01], [1.95, { ey: 0 }, 0.01], [2.12, { ey: 1, sq: 1.8 }, 0.12], [2.7, { dim: 0.9 }, 0.01], [3.3, { x: 168, dim: 0, hh: 98, np: 0.42, sq: 1 }, 0.86], [3.52, { np: 0.1, hp: -0.3, ny: 0, er: 0.7 }, 0.2], [3.78, { np: 0.7, hp: -0.12, ny: 0.55, hy: 0.4, er: 1, hh: 101, ph: 0.06 }, 0.2, 'out'], [4.12, { np: 0.66, ny: 0.62 }, 0.3], [4.32, { np: 0.2, hp: -0.4, ny: 0, hy: 0, hh: 82, ph: -0.04 }, 0.18]);
  // short, short
  const g0 = { x: gx, y: gy }, g1 = { x: gx + 18, y: gy }; lmnSwat(L, p[0], g0, 'A', gx - 152, gy - 2, 0.1, { d: 0.4, wind: 0.42 }); lmnSwat(L, p[1], g1, 'B', gx - 138, gy - 2, 0.06, { d: 0.32, wind: 0.36 });
  // long: back, down low, and onto them
  lmnBound(L, p[1] + 0.3, p[1] + 0.62, 24, { x: gx - 236, y: 268, th: 0.1 }, { wind: 0.12, low: 80, dive: 0.08, sink: 62, down: 0.2 }); L.push([p[2] - 0.62, { hh: 58, ph: -0.05, np: -0.26, hp: 0.04, er: 0.9, ro: 0.05, td: 0.5 }, 0.12], [p[2] - 0.52, { ro: -0.05, td: -0.5 }, 0.1], [p[2] - 0.44, { ro: 0, td: 0 }, 0.08]); const X2 = clnPounce(L, p[2], { x: gx + 4, y: gy }, 0.08, 0.42, 84, { wind: 0.1 });
  // short: its chest stays, and its back half comes round into them. Short: all the way round, and a paw from under them
  const th0 = 0.08, th1 = 1.92, th2 = Math.PI * 2 + 0.1, t2 = p[3] - 0.62, C0 = clnFwd(X2, th0, 62), C1 = clnFwd({ x: gx + 10, y: gy }, th1, 122), C2 = { x: gx - 58, y: gy + 2 }, u3 = s => clamp((s - t2) / (p[3] - t2), 0, 1), u4 = s => clamp((s - p[3]) / (p[4] - p[3]), 0, 1), th = s => (s < p[3] ? lerp(th0, th1, 0.28 * u3(s) + 0.72 * Math.pow(u3(s), 3)) : lerp(th1, th2, 1 - Math.pow(1 - u4(s), 1.35))), c = (s, q) => (s < p[3] ? lerp(C0[q], C1[q], smooth(u3(s))) : lerp(C1[q], C2[q], smooth(u4(s))));
  L.push([t2, { x: s => c(s, 'x') - Math.cos(th(s)) * 62, y: s => c(s, 'y') - Math.sin(th(s)) * 62 * LMN_KZ, th }, 0.06], [t2 + 0.14, Object.assign({ ph: -0.13, hh: 82, be: 0.42, td: -0.7 }, lmnRel('C', -34, -44, 14, 0.3, 0.8), lmnRel('D', -30, -40, 14, 0.3, 0.8)), 0.16], [p[3], { ro: -0.16, be: -0.16, hh: 80, np: 0.1, hp: -0.4 }, 0.22, 'in2'], [p[3] + 0.14, { Cq: 0, Dq: 0 }, 0.1], [p[3] + 0.3, { ro: 0, be: 0, hh: 88 }, 0.16]);
  { const g = { x: gx + 20, y: gy }, F = [Math.cos(th2), Math.sin(th2)], W = [Math.sin(th2), -Math.cos(th2)], at = (f, s, z, u, e) => lmnAt('A', g.x + F[0] * f + W[0] * s, g.y + (F[1] * f + W[1] * s) * LMN_KZ, z, u, e); L.push([p[4] - 0.24, at(-40, 34, 12, 0.5, 0.3), 0.18], [p[4] - 0.1, { ph: -0.12, hh: 80, np: 0.1 }, 0.16], [p[4], at(-4, 4, 62, 0, 1), 0.13, 'in'], [p[4] + 0.05, { ph: 0.4, hh: 104, np: 0.24, hp: -0.3 }, 0.15, 'out'], [p[4] + 0.12, at(-6, -16, 116, 0.1, 0.9), 0.12, 'out'], [p[4] + 0.36, { Aw: 0, ph: 0, hh: 94 }, 0.2]); }
  // all of it: round them, and home behind everybody
  const X4 = clnFwd(C2, th2, -62), r0 = M.run0 = p[4] + 0.4, W = [[r0, X4.x, X4.y], [r0 + 0.22, gx - 44, 320], [r0 + 0.42, gx + 50, 338], [r0 + 0.62, gx + 104, 314], [r0 + 0.8, gx + 112, 266], [r0 + 1.0, gx + 64, 234], [r0 + 1.2, gx - 56, 227], [p[5] + 0.1, gx - 196, 230], [p[5] + 0.44, 128, 234], [p[5] + 0.76, 46, 242], [p[5] + 1.02, 20, 252], [p[5] + 1.26, 48, 262], [p[5] + 1.56, 126, 252]], K = M.track = lmnTrack(W, th2, null, 0.2);
  L.push([r0 + 0.01, { x: K.x, y: K.y, th: K.th, gal: 1 }, 0.02], [r0 + 0.22, { np: -0.12, hp: -0.1, ny: 0, hy: 0, hh: 88, ph: 0, tu: 0.25, stiff: 0.7 }, 0.22], [p[5] + 0.5, { gal: 0 }, 0.3], [p[5] + 1.1, { np: 0.1, hp: -0.3, hh: 92, tu: -0.3, stiff: 0 }, 0.5], [p[5] + 0.7, { dim: 0.55 }, 0.6]);
  // he's in front of it with his back to it. It gets low, its haunches go from side to side, and it comes over his shoulder
  const E = p[6], e = K.th(p[5] + 1.56), t4 = Math.round(e / (Math.PI * 2)) * Math.PI * 2 + 0.06; L.push([p[5] + 1.58, { x: 126, y: 252, th: t4 }, 0.02], [E - 0.96, { hh: 58, ph: -0.05, np: -0.28, hp: 0.05, er: 0.9, tu: 0.1, sq: 1.8 }, 0.5]); for (let i = 0; i < 4; i++) L.push([E - 1.18 + i * 0.13, { ro: i & 1 ? 0.05 : -0.05, be: i & 1 ? 0.07 : -0.07, td: i & 1 ? 0.6 : -0.6 }, 0.12]); L.push([E - 0.72, { ro: 0, be: 0, td: 0 }, 0.08], [E - 0.5, { dim: 0 }, 0.24]); const X6 = clnPounce(L, E, { x: gx + 6, y: gy }, t4, 0.62, 68, { low: 52, wind: 0.1 });
  L.push([E + 0.62, { hh: 97, ph: 0.02, np: 0.6, hp: -0.5, er: 0.3 }, 0.36], [E + 0.98, { np: 0.56 }, 0.2]); for (let i = 0; i < 6; i++) L.push([E + 1.08 + i * 0.075, { ro: i & 1 ? 0.12 : -0.12, hr: i & 1 ? 0.3 : -0.3, np: 0.2 }, 0.07]); L.push([E + 1.6, { ro: 0, hr: 0, np: 0.4 }, 0.12]);
  lmnBound(L, E + 1.62, E + 2.08, 72, { x: 118, y: 246, th: t4 }, { wind: 0.12, low: 76, dive: 0.06, sink: 80, down: 0.2 }); L.push([E + 2.36, { dim: 1, np: 0.42, hp: -0.5 }, 0.36]); void X6; return lmnSorted({ L }).L;
}
// how far its mane is open, and how much fire is in it
const clnOpen = (S, T) => { const E = S.mem.p[6]; return T < E - 1.4 || T > E + 1.62 ? 0 : T < E ? 0.3 * smooth(clamp((T - E + 1.4) / 0.6, 0, 1)) + 0.7 * smooth(clamp((T - E + 0.62) / 0.4, 0, 1)) : 1 - smooth(clamp((T - E - 1.08) / 0.5, 0, 1)); }, clnBurn = (S, T) => { const E = S.mem.p[6]; return smooth(clamp((T - E + 0.72) / 0.36, 0, 1)) * (1 - 0.92 * smooth(clamp((T - E - 0.86) / 0.6, 0, 1))); };
function clnLock(B, y0, pts, w, heat, v, near) {
  const S = pts.map(p => lmnXY(p, y0)), n = S.length - 1, R = clnKit().mane, N = R.length - 1; let D = 0; const l = []; for (let i = 0; i < n; i++) { l.push(Math.hypot(S[i + 1].x - S[i].x, S[i + 1].y - S[i].y)); D += l[i]; } if (D < 2) return; let run = 0;
  for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1], m = Math.max(1, Math.ceil(l[i] * 1.25)), nx = -(b.y - a.y) / (l[i] || 1), ny = (b.x - a.x) / (l[i] || 1); for (let k = 0; k < m; k++) { const f = k / m, u = (run + l[i] * f) / D, h = w * Math.min(1, 0.55 + 1.3 * u) * Math.pow(1 - u, 0.72) + 0.3, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f, H = Math.ceil(h - 0.5); for (let j = -H; j <= H; j++) { const e = H ? j / H : 0, up = ny * e < 0 ? 1 : 0, q = v + heat * (0.8 + 5.4 * u) + (H ? (up ? 1.5 + 1.6 * heat : -1.1) * e * e : 0.4) + (Math.abs(e) < 0.25 && H > 1 ? -0.7 : 0); lmnDot(B, x + nx * j, y + ny * j, z + (H ? 1 - Math.abs(e) : 1), R[q <= 0 ? 0 : q >= N ? N : Math.round(q)], near); } } run += l[i]; }
}
function clnMane(B, S, Z, T, open, heat) {
  const { R, P } = Z, Mn = R.Mn, vx = clamp((Z.vx || 0) * 0.055, -34, 34), vz = clamp((Z.vz || 0) * 0.05, -26, 26), y0 = P.y, n = 17; for (let r = 0; r < 4; r++) for (let j = 0; j < n; j++) {
    const i = r * n + j, h = hash2(i, 1, 906), a = (j + 0.5 * (r & 1) + 0.5 * (h - 0.5)) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), under = c < -0.4 ? 0.62 : 1, len = open * (30 + 13 * r + 20 * hash2(i, 2, 906)) * under * (1 + 0.32 * heat), O = lmnP(R.nk, Mn, 34 - 15 * r, c * (15 + r) + 1, s * (14 + r)), d = lmnN([0, 1, 2].map(k => Mn.U[k] * c + Mn.L[k] * s - Mn.F[k] * (0.5 + 0.16 * r) + (k === 1 ? 0.34 + 0.4 * heat : 0))), pts = []; for (let k = 0; k <= 5; k++) { const w = k / 5, w2 = w * w, sw = Math.sin(T * (8 + 3 * h) - w * 4.6 + i * 1.7) * (3 + 6 * heat) * w; pts.push([O[0] + d[0] * len * w - vx * w2 + sw * 0.6, Math.max(1, O[1] + d[1] * len * w - vz * w2 + sw * 0.5 + 9 * heat * w2), O[2] + d[2] * len * w + sw * 0.4]); } clnLock(B, y0, pts, 3.1 + 1.3 * h, heat, 1.3 + 1.1 * h, 7); }
}
// ================================================================ the braid
function clnWire(S, T, Z) {
  const M = S.mem, K = M.track, P = Z.P, N = Z.nape, H = Z.hand, p5 = M.p[5], t0 = M.run0, t1 = Math.min(T, p5), c = clamp((T - p5 + 0.02) / 0.11, 0, 1), q = c * c, g = M.tie, pts = [], row = [], shk = T > p5 ? 2.4 * Math.exp(-(T - p5) * 3) : 0.8, put = (x, h, y, b) => { pts.push([x, Math.max(1.6, h), (y - P.y) / LMN_KZ, 0]); row.push(b); };
  put(N[0], N[1], P.y + N[2] * LMN_KZ, 1); const loop = []; for (let s = t1 - 0.05; s > t0; s -= 0.045) { const th = K.th(s), k = smooth(clamp((T - s) / 0.34, 0, 1)), a = Math.PI - (s - t0) / (p5 - t0) * 3.8 * Math.PI, f = (s - t0) / (p5 - t0), x = lerp(K.x(s) + Math.cos(th) * 58, g.x + Math.cos(a) * g.rx, q), y = lerp(K.y(s) + Math.sin(th) * 58 * LMN_KZ, g.y + Math.sin(a) * g.ry, q), h = lerp(lerp(N[1], 25, k), g.h + 13 * (f - 0.5), q); loop.push([x, h, y, q > 0.5 ? (Math.sin(a) < 0 ? 2 : 3) : y < g.y ? 2 : 3]); }
  if (loop.length && T > p5 - 0.05) { const a = loop[0], b = [N[0], N[1], P.y + N[2] * LMN_KZ]; for (let i = 1; i < 6; i++) { const u = i / 6; put(lerp(b[0], a[0], u), lerp(b[1], a[1], u) - 4 * u * (1 - u) * 10 + shk * Math.sin(T * 46 + u * 14), lerp(b[2], a[2], u), 1); } } for (const o of loop) put(...o); const e = loop.length ? loop[loop.length - 1] : [N[0], N[1], P.y + N[2] * LMN_KZ]; for (let i = 1; i <= 6; i++) { const u = i / 6; put(lerp(e[0], H[0], u), lerp(e[1], H[1], u) - 4 * u * (1 - u) * (T < p5 ? 7 : 2) + shk * Math.sin(T * 52 + u * 16) * (1 - u), lerp(e[2], H[2], u), 1); }
  for (let k = 0; k < 6; k++) for (let i = 1; i < pts.length - 1; i++) for (let c = 0; c < 3; c++) pts[i][c] = (pts[i - 1][c] + 2 * pts[i][c] + pts[i + 1][c]) / 4;          // (no corners in it)
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; b[3] = a[3] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } Z.rows = row; return pts;
}
// which bits of it go where: -1 in among the lion, 1 behind him, 2 behind the enemies, 3 in front of them
function clnRuns(Z) { const { P, pts, rows } = Z, out = []; let cur = null; for (let i = 0; i < pts.length; i++) { const p = pts[i], y = P.y + p[2] * LMN_KZ, b = p[3] < 130 && Math.abs(p[0] - P.x) < 150 && y < P.y + 18 && y > P.y - 70 ? -1 : rows ? rows[i] : 1; if (!cur || cur.b !== b) { if (cur) cur.to = p[3]; cur = { b, from: p[3], to: p[3] }; out.push(cur); } else cur.to = p[3]; } return out; }
function clnNow(S, T) {
  const M = S.mem, Z = M.z; if (Z.t === T) return Z; let dt = Z.t == null ? 0 : T - Z.t; if (dt < 0 || dt > 0.3) { Z.lx = Z.ft = Z.rp = Z.ta = null; Z.L.arS = null; dt = 0; } Z.t = T; const p = M.p, E = p[6], P = Z.P = arPose(Z.L, T, clnRest, M.keys, { in: 0.01, out: 0.01, s: T }), f = 1 - Math.exp(-dt * 14); Z.vz = lerp(Z.vz || 0, dt > 0 ? (P.z - (Z.pz || 0)) / dt : 0, f); Z.pz = P.z;
  Z.R = lmnBones(P, lmnFeet(Z, P, dt)); Z.R.tail = lmnTailNow(Z, Z.R, P, dt, T); Z.nape = Z.R.nape; Z.hand = clnHand(S); const free = T >= M.let && T < M.back, wire = T >= M.run0 && T < M.let + 0.26; Z.to = 1e9; Z.rows = null; Z.hide = clnOpen(S, T) > 0.62;
  if (wire) { Z.pts = clnWire(S, T, Z); Z.rp = null; if (T > M.let) { const e = Z.pts[Z.pts.length - 1][3], k = clamp((T - M.let) / 0.26, 0, 1); Z.to = lerp(e, 110, k * k); } }
  else { const n = Z.nape, h = free ? [n[0] + 46, 1.6, P.y + 14] : Z.hand, d = Math.hypot(n[0] - h[0], n[1] - h[1], (P.y - h[2]) / LMN_KZ + n[2]); Z.out = free ? 118 : clamp(d * 1.03 + (T < 3.2 ? 2 : T < p[1] + 0.4 ? 26 : T < p[4] ? 44 : 20), LMN_NEAR, LMN_LONG); lmnRope(Z, { nape: n, hand: h, R: Z.R, free: Z.R.P.ro > 0.7 }, dt); if (!dt) for (let i = 0; i < 24; i++) lmnRope(Z, { nape: n, hand: h, R: Z.R }, 1 / 60); Z.pts = lmnRopePts(Z.rp, h, P.y, Z.out); }
  Z.runs = clnRuns(Z); const off = i => (T < E - 1.42 + 0.1 * (4 - i) || T > E + 1.4 + 0.05 * i ? 1 : 0); Z.rings = [0, 1, 2, 3, 4].map(off); Z.loose = clamp((T - E + 1.4) / 0.4, 0, 1) * (T > E ? 1 - smooth(clamp((T - E - 1.3) / 0.3, 0, 1)) : 1); Z.thk = s => Math.max(lmnThick(s), wire ? 2.3 : 1.5) / lmnThick(s); return Z;
}
const CLN_RB = {}, clnBand = (q, S, T, b) => { if (T < 1.0) return; const Z = clnNow(S, T); if (Z.hide || !Z.runs.some(r => r.b === b)) return; const B = CLN_RB.b || (CLN_RB.b = lmnBuf(660, 420)), was = B.b.slice(); lmnClear(B); B.b = [B.W, B.H, 0, 0]; B.ox = -10; B.oy = -30; for (const r of Z.runs) if (r.b === b) lmnBraid(B, Z.P.y, Z.pts, { from: r.from, to: Math.min(r.to + 0.01, Z.to), near: 4, rings: Z.rings, loose: Z.loose, v: 0.9, thk: Z.thk }); if (B.b[2] <= B.b[0]) B.b = [0, 0, 0, 0]; lmnDown(B, was); q.save(); if (T > S.mem.p[6]) q.globalAlpha *= clnAlpha(S, T); lmnShow(q, B); q.restore(); };
const clnAlpha = (S, T) => smooth(clamp((T - 1.3) / 0.6, 0, 1)) * (1 - smooth(clamp((T - S.mem.p[6] - 2.12) / 0.34, 0, 1)));
function clnLion(q, T, S) {
  const a = clnAlpha(S, T); if (a <= 0) return; const Z = clnNow(S, T), P = Z.P, op = clnOpen(S, T), hot = clnBurn(S, T), B = CLN_RB.l || (CLN_RB.l = lmnBuf(480, 372));
  if (Z.pt !== T) { Z.pt = T; const n = Z.R.nk, gl = hot > 0.05 ? [{ x: P.x + (Z.R.hd[0] - P.x), y: P.y - Z.R.hd[1] * LMN_KY + Z.R.hd[2] * LMN_KZ - 6, z: 40, r: 96, k: 0.5 * hot }] : null; void n; lmnLion(B, Z.R, { t: T, v: -4.4 * P.dim, dim: P.dim, rim: 1 - 0.86 * P.dim, glow: gl, also: b => { if (!Z.hide) for (const r of Z.runs) if (r.b < 0) lmnBraid(b, P.y, Z.pts, { from: r.from, to: Math.min(r.to + 0.01, Z.to), near: 5, rings: Z.rings, loose: Z.loose, v: 0.5 - 3 * P.dim, thk: Z.thk }); if (op > 0.03) clnMane(b, S, Z, T, op, hot); } }); }
  q.save(); q.globalAlpha *= a; lmnShow(q, B, P.x, P.y, 1); q.restore();
}
// ================================================================ the mane goes out like a sun
const CLN_DST = ['#140b0c', '#2a1713', '#46261a', '#6e3a20', '#a05a2a'], CLN_SUN = [], CLN_SR = [96, 146, 164, 163, 160, 156, 150, 143, 136], CLN_S0 = [10, 30, 50, 64, 76, 86, 95, 102, 108], CLN_SD = [0, 0, 0, 0.1, 0.24, 0.38, 0.54, 0.7, 0.86], CLN_SH = [2.2, 1.5, 0.9, 0.5, 0.2, -0.1, -0.5, -0.9, -1.4];
function clnSunPic(k) {
  if (CLN_SUN[k]) return CLN_SUN[k]; const W = 430, H = 330, X = 215, Y = 190, c = arPaint(W, H, 0, 0), n = 21, R = CLN_SR[k], r0 = CLN_S0[k], TAU2 = Math.PI * 2, A = []; for (let j = 0; j < n; j++) { const h = i => hash2(j, i, 907), a = (j + 0.5 + 0.56 * (h(1) - 0.5)) / n * TAU2, up = -Math.sin(a); A.push({ a, w: (0.62 + 0.42 * h(2)) / n * TAU2, t: Math.max(r0 + 14, R * (0.62 + 0.4 * h(3)) * (up > 0 ? 1 + 0.14 * up : 1 + 0.42 * up)), z: h(4) }); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - X, dy = (y + 0.5 - Y) * 1.06, r = Math.hypot(dx, dy); if (r < r0 || r > R * 1.24) continue; const tw = 0.74 * Math.pow(r / R, 1.35) + k * 0.03; let a = Math.atan2(dy, dx) - tw; a = ((a % TAU2) + TAU2) % TAU2; const j0 = Math.floor(a / TAU2 * n); let best = null, be = 0, bu = 0; for (let d = -2; d <= 2; d++) { const L = A[((j0 + d) % n + n) % n]; if (best && best.z > L.z) continue; const u = (r - r0) / (L.t - r0); if (u < 0 || u > 1) continue; let da = a - L.a; if (da > Math.PI) da -= TAU2; else if (da < -Math.PI) da += TAU2; const w = L.w * (0.7 + 0.5 * Math.min(1, u * 3)) * Math.pow(1 - u, 0.64) * (0.86 + 0.14 * Math.sin(r / 7 + L.z * 9)), e = da / w; if (e > -1 && e < 1) { best = L; be = e; bu = u; } }
    if (!best) continue; if (CLN_SD[k] > 0 && arN(x / 6, y / 6, 908) < CLN_SD[k] * (1.25 - 0.6 * bu)) continue; const ae = Math.abs(be), st = arN(be * 5 + best.z * 40, r / 17, 909) - 0.5, edge = be < 0 ? clamp((ae - 0.62) / 0.38, 0, 1) : clamp((ae - 0.8) / 0.2, 0, 1) * 0.6; c.put(x, y, arPick(clnKit().sun, 1 + CLN_SH[k] + 1.5 * bu * bu + 1.7 * st + 4.6 * edge * (1 - 0.3 * bu) + 1.6 * clamp((bu - 0.8) / 0.2, 0, 1), x, y));
  }
  return (CLN_SUN[k] = c.done());
}
function clnSun(q, T, S) { const s = T - S.mem.p[6]; const off = clnG(S, 6) === 0 ? T - S.mem.missed : -1; if (s < 0 || s > 0.78 || off > 0.23) return; const k = Math.min(8, off >= 0 ? 5 + Math.floor(off / 0.06) : s < 0.1 ? Math.floor(s / 0.034) : 2 + Math.floor((s - 0.1) / 0.11)), c = clnSunPic(k), m = S.mem.sun; q.drawImage(c, m.x - 215, m.y - 190); }
// ================================================================ what the enemies go through
function clnPlan(S) {
  const J = S.J, M = S.mem, p = M.p, G = i => clnG(S, i), n = J.n; J.each((i, L) => {
    const d = 0.016 * i, sd = i % 2 ? 1 : -1, X = M.tie.x + (i - (n - 1) / 2) * 15, Y = lerp(L.y, M.tie.y, 0.75);
    J.go(i, p[0] + d, { x: L.x + 12 + 18 * G(0), up: 6 + 18 * G(0), t: 0.14, spin: 34 * G(0) }); J.go(i, p[1] + d, { x: L.x + 4, up: 12 + 26 * G(1), t: 0.16, spin: -50 * G(1) }); J.go(i, p[2], { x: L.x + 8, y: L.y, up: 0, t: 0.07, ease: 'in', then: 'bounce', spin: 70 * sd });
    J.up(i, p[3] + d, { t: 0.46, h: 48 + 50 * G(3) + 8 * (i % 3), dx: 22, spin: 230 }); J.up(i, p[4] + d, { t: 0.84, h: 84 + 46 * G(4) + 12 * (i % 3), dx: -16, spin: 330 });
    J.go(i, p[5], { x: X, y: Y, up: 34, t: 0.1, ease: 'in', spin: 40 * sd, then: 'hang' }); const r = Math.round(J.at(i, p[5] + 0.15).roll / 360) * 360; J.go(i, p[5] + 0.17, { x: X, y: Y, up: 0, t: 0.1, ease: 'in', then: 'rest', spin: r - J.at(i, p[5] + 0.17).roll }); J.carry(i, p[5] + 0.3, T => ({ x: X + 1.4 * Math.sin(T * 9 + i * 2), y: Y, up: 0, roll: 5 * Math.sin(T * 5 + i * 1.7), air: false, hurt: 1 }));
    J.up(i, p[6] + 0.01, { t: 0.52, h: 70 + 60 * G(6), dx: 20 + 18 * (i - (n - 1) / 2) + 16 * G(6), spin: 420 }); J.home(i, p[6] + 1.86, 0.5);
  });
}
function clnHit(S, k, g) {
  const M = S.mem, t = View.F.t, m = k === 6 ? [M.tie.x, M.tie.y] : S.J.mid(S.L[k]), x = m[0], y = m[1], own = S.J.L[0] && S.J.L[0].own, cy = own ? S.J.at(0, 0).cy : y - 26, hi = own ? cy : y - 78; if (!g) { lmnPuff(x - 20, y + 4, t, 20); return; }
  if (k === 0) Fx.kind('lmnClawK', { x: x + 2, y: cy, R: 62 * g, way: 1, ang: 32, life: 0.44, t0: t }); else if (k === 1) Fx.kind('lmnClawK', { x, y: cy - 4, R: 66 * g, way: -1, ang: 30, life: 0.44, t0: t });
  else if (k === 2) { lmnCrack(x, y + 4, t, 84 * g, 1.9); Fx.kind('gaSkirt', { x, y: y + 9, R: 92 * g, seed: 5, T: CLN_DST, dir: 0, t0: t, life: 0.9 }); a6Toss(x, y + 4, t, 12, LMN_ASH, { a: -90, fan: 100, sp: 250, g: 620, w: 60, floor: y + 10, life: 0.8, hot: 3.4, seed: 21 }); }
  else if (k === 3) { Fx.kind('lmnSweepK', { x: x - 14, y: y - 6, R: 62, way: 1, seed: 7, life: 0.8, t0: t }); } else if (k === 4) Fx.kind('lmnClawK', { x: x + 4, y: hi + 6, R: 72 * g, way: 1, ang: -66, life: 0.46, t0: t });
  else if (k === 5) Fx.kind('lmnWireK', { x: M.tie.x, y: M.tie.y - M.tie.h, R: M.tie.rx + 34, ang: -5, seed: 3, life: 0.6, t0: t });
  else { lmnCrack(x, y + 4, t, 124, 2.4); Fx.kind('gaSkirt', { x, y: y + 11, R: 134, seed: 9, T: CLN_DST, dir: 0, t0: t + 0.05, life: 1 }); a6Toss(x, y - 10, t, 26, LMN_EMB, { a: -90, fan: 170, sp: 330, g: 420, w: 90, floor: y + 12, life: 1.3, hot: 4.4, seed: 31 }); }
}
// ================================================================ the fires in the ground. All of them lean to where he is
const CLN_FIRES = [[24, 262, 14], [58, 230, 11], [300, 214, 9], [398, 209, 8], [500, 212, 10], [598, 232, 14], [616, 286, 20], [560, 342, 25], [36, 340, 24], [386, 350, 24]];
function clnFires(q, T, S) {
  const E = S.mem.p[6], P5 = S.mem.p[5], hx = S.hero.x, end = 1 - smooth(clamp((T - S.len + 0.9) / 0.5, 0, 1)), low = smooth(clamp((T - P5 - 0.4) / 0.7, 0, 1)) * (T < E ? 1 : 0), big = T > E ? 0.7 * Math.exp(-(T - E) * 2.2) : 0; if (T < 0.9 || end <= 0) return; CLN_FIRES.forEach(([x, y, w], i) => {
    const k = smooth(clamp((T - 1.0 - Math.abs(x - 204) / 420) / 0.5, 0, 1)) * end * (1 - 0.62 * low); if (k < 0.06) return; const away = T > E && T < E + 0.7 ? 1 - (T - E) / 0.7 : 0, l = lerp(clamp((hx - x) / 110, -1, 1) * 0.36, clamp((x - S.mem.tie.x) / 80, -1, 1) * 0.8, away), e = LMNF.low(60 + i, x, y, Math.round(w * (1 + big * 0.5)), l, 0, Math.min(1.25, k * (1 + big)), T); q.drawImage(e.c, Math.round(x - e.x), Math.round(y - e.y)); });
}
// Simon's own poses for these: a walk, and the braid in his free hand, riding out to the side on it, holding it, pulling. (Copies: the pair moves had some like it, and those change)
if (typeof ART !== 'undefined' && ART.duelist && ART.duelist.poses) (D => {
  const sim = (n, o) => { D[n] = Object.assign({}, D.idle, { wk: 0 }, o); }; [[6, -3, 0, 0], [1.5, -1.5, 2.6, 0], [-3, 6, 0, 0], [-1.5, 1.5, 0, 2.6]].forEach(([ff, fb, ffy, fby], i) => sim('clnWalk' + i, { rEx: -4, rEy: -18, rHx: 1, rHy: -13, wa: 38, lEx: 4, lEy: -18, lHx: i === 0 ? 0 : i === 2 ? 7 : 4, lHy: -12, wb: 90, ff, fb, ffy, fby, drop: i % 2 ? 0 : 1, lean: 0.6 }));
  sim('clnRide', { adv: 1, air: 0, ff: 8, fb: -7, drop: 6, lean: -3, tip: -2, rEx: -6, rEy: -18, rHx: -13, rHy: -17, lEx: 6, lEy: -20, lHx: 13, lHy: -22, wa: 172, bk: 1.1 }); sim('clnHand', { adv: 0, air: 0, ff: 5, fb: -4, drop: 1, lean: 4, tip: 5, rEx: -6, rEy: -17, rHx: -9, rHy: -11, lEx: 8, lEy: -20, lHx: 16, lHy: -21, wa: 118 }); sim('clnPull', { adv: 1, air: 0, ff: 5, fb: -6, drop: 2, lean: -2, tip: 2, rEx: -6, rEy: -17, rHx: -10, rHy: -12, lEx: 6, lEy: -20, lHx: 11, lHy: -21, wa: 122 });
})(ART.duelist.poses);
ArCallKit.add('callLion', {
  who: 'duelist', need: [], exit: 2.0, bars: 0.66, count: 'KEY', lamps: [0.3, 0.6],
  start(S) {
    const M = S.mem, p = M.p = S.L.slice(0, 7), m = S.J.mid(0), o = S.J.L[0], own = o && o.own, n = S.J.n; M.hit = []; M.g = { x: clamp(m[0], 436, 486), y: clamp(m[1], 276, 296) }; M.tie = { x: M.g.x + 6, y: M.g.y + 2, rx: own ? 58 : 20 + 8 * n, ry: own ? 15 : 9, h: own ? clamp(o.y - S.J.at(0, 0).cy, 26, 78) : 27 }; M.sun = { x: Math.round(M.g.x - 30), y: Math.round(M.g.y - 74) }; M.let = p[6] - 1.5; M.back = p[6] + 1.86;
    M.home = {}; for (const u of S.F.living('hero')) M.home[u.kind] = { x: u.x, y: u.y }; M.aside = S.F.living('hero').filter(u => u.kind !== 'duelist').sort((a, b) => a.y - b.y).map(u => u.kind); M.z = { L: {}, t: null }; M.keys = clnKeys(S); M.warm = CLN_SR.map((_, k) => () => clnSunPic(k));
  },
  foes(S) { clnPlan(S); },
  tick(S, T) { const M = S.mem, w = M.warm; if (w.length && T > 0.1) w.shift()(); if (T > 1.0) clnNow(S, T); const Z = M.z; if (Z.R && Z.nape && T > M.p[6] - 1.45) for (let i = 0; i < 5; i++) { const at = M.p[6] - 1.42 + 0.1 * (4 - i); if (T >= at && !S.done.has('r' + i)) { S.done.add('r' + i); if (T < at + 0.3) { Sfx.play('lmnRingOff', 0, { i }); lmnPop({ pts: Z.pts, P: Z.P }, i, View.F.t, { vx: 30 + 26 * (i - 2), vh: 120 }); } } } },
  land(S, e) { const M = S.mem, k = e.blow.i; if (k > 6 || M.hit[k] != null) return; const g = e.grade === 'clean' ? 1 : e.grade === 'good' ? 0.8 : 0; M.hit[k] = g; if (k === 6 && !g) M.missed = View.F.t - S.t0; clnPlan(S); clnHit(S, k, g); },
  // he goes to the front, the others get out of its way. Then he walks at them with his back to it
  pos(v, T, S) {
    const M = S.mem, E = M.p[6], u = v.u, h = M.home[u.kind]; if (!h) return null; const go = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), end = smooth(clamp((T - S.len + 0.55) / 0.42, 0, 1)); if (u.kind === 'duelist') { let o = go(h, CLN_A, smooth(clamp((T - 0.82) / 0.5, 0, 1))); const w = clamp((T - M.p[5] - 0.45) / (M.let - M.p[5] - 0.5), 0, 1); o = go(o, CLN_B, w); o = go(o, h, end); return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(10 * Math.sin(Math.PI * end)), flip: null }; }
    const A = M.aside.indexOf(u.kind) ? { x: 92, y: 302 } : { x: 140, y: 264 }, k = clamp((T - 0.7) / 0.42, 0, 1), o = go(go(h, A, smooth(k)), h, end), up = Math.round(13 * Math.sin(Math.PI * k) + 12 * Math.sin(Math.PI * end)); return T < 0.7 ? null : { x: Math.round(o.x), y: Math.round(o.y), up, flip: null };
  },
  cam(S) { const h = S.hero, p = S.mem.p, E = p[6], g = S.mem.g; return [[0, 320, 180, 1], [0.46, h.x + 22, h.y - 36, 1.85], [0.86, h.x + 14, h.y - 34, 1.7], [1.42, 206, 272, 1.6], [1.9, 200, 266, 1.52], [2.5, 184, 214, 1.4], [3.2, 188, 208, 1.28], [3.66, 202, 196, 1.16], [4.1, 214, 192, 1.14], [p[0] - 0.12, 320, 180, 1], [p[0], 334, 186, 1.06], [p[1], 340, 184, 1.09], [p[1] + 0.6, 320, 180, 1], [p[2] - 0.2, 326, 176, 1], [p[2] + 0.02, 362, 200, 1.16], [p[2] + 0.5, 340, 188, 1.06], [p[3] - 0.1, 348, 188, 1.08], [p[4], 352, 172, 1.14], [p[4] + 0.44, 326, 180, 1], [p[5] - 0.2, 326, 182, 1], [p[5] + 0.03, 372, 198, 1.2], [p[5] + 0.5, 320, 186, 1.06], [p[5] + 1.0, 226, 214, 1.36], [E - 0.72, 214, 212, 1.44], [E - 0.46, 262, 188, 1.12], [E - 0.2, 320, 180, 1], [E + 0.02, 346, 186, 1.1], [E + 0.4, 340, 182, 1.03], [E + 1.05, 350, 190, 1.14], [E + 1.6, 322, 182, 1.03], [E + 2.1, 232, 200, 1.28], [S.len - 0.6, 236, 198, 1.24], [S.len, 320, 180, 1]]; void g; },
  dark(S) { const p = S.mem.p, E = p[6]; return [[0, 0], [0.5, 0.3], [1.7, 0.66], [p[5] + 0.3, 0.66], [p[5] + 1.1, 0.8], [E - 0.3, 0.82], [E, 0.5], [E + 0.7, 0.66], [S.len - 0.8, 0.62], [S.len - 0.2, 0]]; },
  lit(T, x, S) { const on = smooth(clamp((T - 0.6) / 1, 0, 1)) * (1 - smooth(clamp((T - S.len + 0.7) / 0.5, 0, 1))); return on > 0 ? { shade: 0.3 * on, rimL: 0.14 * on, rimR: 0.42 * on } : null; },
  floor(q, T, S) { clnFires(q, T, S); const a = clnAlpha(S, T); if (a <= 0.05) return; const Z = clnNow(S, T), P = Z.P, k = 1 / (1 + Math.max(0, P.z) * 0.012), R = Z.R; if (typeof mmShade !== 'function') return; mmShade(q, P.x + 2, P.y + 2, 92 * k, 13 * k, 0.55 * a * k); for (const n of 'abcd') { const f = R.leg[n].F; if (f[1] < 12) mmShade(q, f[0], P.y + f[2] * LMN_KZ + 1, 14, 4, 0.5 * a); } },
  mid: [
    { y: (T, S) => { const Z = clnNow(S, T); return Z.P.y + (Z.P.y > 296 ? 2 : -0.6); }, draw: clnLion },
    { y: () => CLN_A.y - 0.6, draw(q, T, S) { clnBand(q, S, T, 1); } },
    { y: (T, S) => S.mem.tie.y - 34, draw(q, T, S) { if (T >= S.mem.run0) clnBand(q, S, T, 2); } },
    { y: (T, S) => S.mem.tie.y + 14, draw(q, T, S) { if (T >= S.mem.run0) clnBand(q, S, T, 3); } },
    { y: (T, S) => S.mem.g.y - 40, draw: clnSun },
  ],
  snd(S) {
    const p = S.mem.p, E = p[6], L = [[0.3, 'whoosh'], [1.0, 'lmnTight', { L: 0.5 }], [1.4, 'lmnSlack'], [2.05, 'lmnEyeS'], [2.7, 'lmnPad', { g: 1.2, k: 0.85 }], [3.05, 'lmnPad', { g: 1.2, k: 0.8 }], [3.3, 'lmnPad', { g: 1, k: 0.85 }], [3.74, 'lmnRoar', { L: 0.7, g: 1.15 }], [4.28, 'lmnSpring', { g: 0.6 }]];
    L.push([p[0] - 0.3, 'lmnSlack'], [p[0] - 0.16, 'lmnSwatS', { k: 1 }], [p[1] - 0.24, 'lmnSlack'], [p[1] - 0.16, 'lmnSwatS', { k: 1.18 }], [p[1] + 0.34, 'lmnCoilS'], [p[2] - 0.44, 'lmnSpring', { g: 1.1 }], [p[2], 'lmnLand', { g: 1 }], [p[3] - 0.5, 'lmnRound'], [p[3], 'lmnPad', { g: 1.9, k: 0.8 }], [p[4] - 0.16, 'lmnSwatS', { k: 0.86 }], [p[4] + 0.44, 'lmnAllS']);
    for (let k = 0; k < 8; k++) L.push([p[4] + 0.5 + k * 0.2, 'lmnPad', { g: 0.8, k: 1.1 }]); L.push([p[5] - 0.5, 'lmnTight', { L: 0.48 }], [p[5], 'lmnWireS', { i: 0 }], [p[5] + 0.1, 'lmnTrip'], [p[5] + 1.3, 'lmnGrowl', { L: 0.9, k: 0.8, g: 0.8 }], [E - 1.5, 'lmnCordS'], [E - 0.96, 'lmnGrowl', { L: 0.4, k: 1.2 }], [E - 0.64, 'lmnSpring', { g: 1.2 }], [E - 0.6, 'lmnCatchS'], [E - 0.4, 'lmnWallS'], [E, 'lmnLand', { g: 1.25, k: 0.9 }], [E + 0.5, 'lmnRoar', { L: 0.6, g: 0.5, k: 0.8 }], [E + 1.06, 'lmnShakeS'], [E + 1.42, 'lmnRingOn'], [E + 1.62, 'lmnSpring'], [E + 1.86, 'lmnKnotS'], [E + 2.08, 'lmnLand', { g: 0.4 }], [E + 2.2, 'lmnGrowl', { L: 0.6, k: 0.8, g: 0.4 }]); return L;
  },
  shakes(S) { const p = S.mem.p, E = p[6]; return [[3.78, 2.6, 0.5], [p[0], 4.2, 0.2], [p[1], 4.6, 0.2], [p[2], 9, 0.4], [p[3], 6.4, 0.28], [p[4], 5.6, 0.26], [p[5], 6, 0.3], [p[5] + 0.27, 5, 0.24], [E, 16, 0.85]]; },
  lights(S) { const p = S.mem.p, E = p[6], t = S.mem.tie; return [[p[2], t.x, t.y, 120, [255, 150, 70], 0.4, 0.3], [E, t.x, t.y - 40, 270, [255, 196, 110], 0.6, 0.6]]; },
  stops(S) { const p = S.mem.p; return [[p[0], 0.04], [p[1], 0.04], [p[2], 0.08], [p[3], 0.05], [p[4], 0.06], [p[5], 0.08], [p[6], 0.15]]; },
  neg(S) { const p = S.mem.p; return [[p[2], 0.03], [p[6], 0.04]]; },
});
