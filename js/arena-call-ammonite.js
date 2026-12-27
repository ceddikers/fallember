'use strict';
// TESS CALLS THE LAST AMMONITE (docs/plan/86-arena.md 7.1). The move: js/arena-calls.js. What plays it: js/arena-call-kit.js. The shell, the animal in it, its rays and its sounds: js/foes/ar-ammonite.js and the files after it.
// One idea: it's a second bow. It lies along the floor next to her, and while she draws, the lights in its shell go on one by one. What she lets go of is as big as the number of lights: three, five, and then all fourteen.
//
//   caxKeys(S)      what it does, as keys for arPose: [when it's there, { numbers }, how long that takes, how]. Seconds into the move
//   caxNow(S, T)    all of it at T. It's worked out and painted looking left, as in its own fight, and put down the other way round: what's painted at x is seen at 640 - x
//   caxOn(S, T)     how bright each of its fourteen rooms is (0 next to the animal)
//   caxRays(S, T)   the rays there are right now
//   caxWall         the water that has drawn back from the floor and stands up behind them, and falls in at the end
//   caxPlan(S)      what the enemies go through, worked out again after every hit
const CAX_A = { x: 204, y: 308 }, CAX_ASIDE = [{ x: 64, y: 298 }, { x: 122, y: 314 }], CAX_G = 296, CAX_K = 0.88, CAX_W = 640, CAX_FT = 214, CAX_LIT = [[3, 0.3], [5, 0.24], null, [14, 0.2]], CAX_CO = [120, 255, 200];
let CAX_KIT = null; const caxKit = () => { if (!CAX_KIT) { const S = ammBuf(), H = ammBuf(); H.U = S; CAX_KIT = { S, H, P: ammLine0() }; } return CAX_KIT; };
const caxG = (S, i) => { const h = S.mem.hit[i]; return h == null ? 1 : h; }, caxA = (c, a) => ((c & 0xffffff) | (a << 24)) >>> 0, CAX_PIC = {}, caxPic = (k, f) => CAX_PIC[k] || (CAX_PIC[k] = f());
let CAX_R = null; const caxR = () => CAX_R || (CAX_R = { sea: arRamp(['#020609', '#040c11', '#07161c', '#0b242a', '#12393c', '#1f5a56', '#3b8a7a', '#7cc4a6', '#c8f2d6', '#f8fff6']), lit: arRamp(['#04120f', '#07251f', '#0c3f35', '#125f4e', '#1d8a6c', '#36b48c', '#6edcb0', '#b4f7d4', '#ecfff2', '#ffffff']), glass: arRamp(['#03070a', '#081319', '#0f252c', '#1a3f45', '#33706b', '#74b8a2', '#c8f0d8', '#ffffff']) });
// ================================================================ what it does
const caxRest = t => ({ cx: 0, cy: 0, th: 97, ox: 0, oy: 0, psi: 0, lyaw: 0, su: -60, crack: 40, jx: 0, open: 0.06 + 0.03 * Math.sin(t * 1.7), thr: 0, eye: 1, inn: 1, dig: 0, aa: 0, rec: 0, back: 0 });
const CAX_T = { roll: 1.4, stop: 2.84, crack: 2.98, go: 3.56, lock: 3.98 };
function caxKeys(S) {
  const p = S.mem.p, O = S.mem.o, J = CAX_T, RR = 96 * CAX_K, L = [], rem = s => { const u = clamp((s - J.roll) / (J.stop - J.roll), 0, 1), z = s - J.stop; return 470 * Math.pow(1 - u, 1.55) - (z > 0 ? 9 * Math.exp(-4.6 * z) * Math.sin(13 * z) : 0); }, th = s => 97 + rem(s) / RR / D2R;
  // in like a wheel, and still
  L.push([0, { cx: s => O.cx + rem(s), th, cy: s => CAX_G - ammLow(th(s)) * CAX_K }, 0.01]);
  // it splits from the middle out, and there's light in it. Then it's straight
  L.push([J.crack, { crack: s => ammRibF(Math.floor(ammRib(16.5 * Math.pow(1 - clamp((s - J.crack) / 0.5, 0, 1), 1.35)))), jx: s => 0.4 + 2.2 * clamp((s - J.crack) / 0.5, 0, 1) }, 0.01], [J.go, { crack: 0, jx: 0, ox: O.hx, oy: O.hy, psi: ammPsi0(97), lyaw: 0, su: -59 }, 0.01], [J.lock, { su: AMM_LEN + 60, ox: O.x, oy: O.y, psi: 0, lyaw: O.yaw }, J.lock - J.go - 0.01, 'in2']);
  L.push([J.lock + 0.01, { su: 2000, oy: s => O.y - 8 * Math.exp(-8 * (s - J.lock)) * Math.abs(Math.sin(15 * (s - J.lock))), crack: s => 14 * clamp((s - J.lock) / 0.6, 0, 1) }, 0.01], [J.lock + 0.62, { crack: 40 }, 0.01], [J.lock + 0.1, { inn: 1, eye: 0 }, 0.02], [J.lock + 0.34, { inn: 0, eye: 1.25, open: 0.4 }, 0.24, 'out'], [J.lock + 0.42, { dig: 1 }, 0.16, 'in2'], [J.lock + 0.66, { open: 0.12, eye: 1 }, 0.2]);
  // three
  const kick = (T, r) => L.push([T + 0.03, { rec: r }, 0.04, 'in'], [T + 0.36, { rec: 0 }, 0.3]); L.push([p[0] - 0.14, { open: 0.45, thr: 0.5 }, 0.5], [p[0], { open: 0.95, thr: 1 }, 0.1]); kick(p[0], 7); L.push([p[0] + 0.5, { thr: 0, open: 0.12 }, 0.2]);
  // five, low
  L.push([p[1] - 0.8, { aa: -12 }, 0.4], [p[1] - 0.14, { open: 0.45, thr: 0.6 }, 0.6], [p[1], { open: 0.95, thr: 1 }, 0.1]); kick(p[1], 6); L.push([p[1] + 0.52, { thr: 0, open: 0.12 }, 0.12], [p[1] + 1.1, { aa: 0 }, 0.4]);
  // all fourteen
  const E = p[3]; L.push([E - 2.7, { open: 0.12, thr: 0, jx: 0 }, 0.01], [E - 0.7, { open: 0.7, thr: 0.8, jx: 1.4 }, 1.9], [E - 0.04, { open: 1.06, thr: 1.1, jx: 2.2, eye: 1.4 }, 0.5], [E + 0.03, { rec: 17 }, 0.04, 'in'], [E + 1.02, { rec: 11 }, 0.9], [E + 1.2, { rec: 0, jx: 0, thr: 0.4 }, 0.18], [E + 1.7, { open: 0.24, thr: 0, eye: 0.45 }, 0.5]);
  L.push([S.len - 0.94, { back: 0, dig: 1 }, 0.01], [S.len - 0.8, { dig: 0 }, 0.14], [S.len - 0.2, { back: 1, eye: 0 }, 0.7, 'in']); return L.sort((a, b) => a[0] - b[0]);
}
function caxOn(S, T) {
  const p = S.mem.p, on = new Array(14).fill(0), fk = Math.sin(Math.floor(T * 15) * 2.4), J = CAX_T; if (T > J.crack && T < J.lock + 0.5) { const z = T - J.lock; if (z > 0) for (let i = 0; i < 14; i++) on[i] = 2 * Math.exp(-z * 7); return on; }
  [0, 1, 3].forEach(q => { const [n, d] = CAX_LIT[q], r = S.mem.ray[q], end = r ? r.t : p[q] + 0.2; for (let i = 0; i < n; i++) { const z = T - (p[q] - (n - 1 - i) * d), j = n - 1 - i; if (z < 0) continue; let g = z < 0.07 ? z / 0.07 * 1.7 : 1 + 0.7 * Math.exp(-(z - 0.07) * 7); if (q === 3) g *= 0.86 + 0.02 * i; const o = T - end; if (o > 0) { if (q === 3 && r && r.g) { const e = o - 1.12; g = e < 0 ? 2.1 + 0.3 * fk : 0.72 * (T < p[4] + 0.42 + 0.085 * j ? 1 : 0); } else g = Math.max(0, 2.2 - o * 13); } on[j] = Math.max(on[j], g); } }); return on;
}
function caxNow(S, T) {
  const M = S.mem, Z = M.z; if (Z.t === T) return Z; Z.t = T; const P = Z.P = arPose(Z.L, T, caxRest, M.keys, { in: 0.01, out: 0.01, s: T }), f = Math.floor(T * 40), jx = P.jx ? Math.round(P.jx * (hash2(f, 1, 5) - 0.5) * 2) : 0, jy = P.jx ? Math.round(P.jx * (hash2(f, 2, 5) - 0.5) * 1.4) : 0, k = CAX_K; Z.long = T >= CAX_T.go;
  if (!Z.long) { Z.S = ammWound(P.cx + jx, P.cy + jy, P.th * D2R, k, {}); Z.H = ammOpen(P.cx + jx, P.cy + jy, P.th, k); }
  else { const y = P.lyaw * D2R, d = P.rec + 90 * P.back, x = P.ox + jx + d * Math.cos(y), dep = d * Math.sin(y) + 60 * P.back; Z.S = { x, y: P.oy + jy, psi: P.psi * D2R, su: P.su, sd: 90, yaw: y, dep, k, D: 620 }; const q = 620 / (620 + dep); Z.H = { x: 320 + (x - 320) * q, y: 150 + (P.oy + jy - 150) * q, a: P.aa * D2R, k: k * q }; }
  Z.on = caxOn(S, T); Z.runs = []; const r = M.ray[3]; if (r && r.g && T > r.t && T < r.t + 1.16) for (let i = 0; i < 2; i++) { const u = ((T - r.t) * 3.4 + i * 0.5) % 1; Z.runs.push([lerp(AMM_ROOM + 7, -0.2, u), 1.5]); } for (const q of [0, 1]) { const e = M.ray[q], z = e ? T - e.t : -1; if (z >= 0 && z < 0.14) Z.runs.push([lerp(AMM_ROOM + 1.6 + q, -0.2, z / 0.14), 1.4]); }
  const c = Math.cos(Z.H.a), d = Math.sin(Z.H.a); Z.mo = { x: CAX_W - (Z.H.x + (-20 * c - 8 * d) * Z.H.k), y: Z.H.y + (-20 * d + 8 * c) * Z.H.k }; return Z;
}
const caxAlpha = (S, T) => (T < CAX_T.roll ? 0 : 1 - smooth(clamp((T - S.len + 0.72) / 0.44, 0, 1)));
// a place on the straight shell, f round from the opening, as it's seen
const caxAt = (Z, f) => { const S = Z.S, p = ammSOf(f) * S.k, z = S.dep + p * Math.sin(S.yaw), q = 620 / (620 + z); return { x: CAX_W - (320 + (S.x + p * Math.cos(S.yaw) - 320) * q), y: 150 + (S.y - 150) * q, q, g: 150 + (CAX_G - 150) * q, a: AMM_HH * AMM_R * (1 - ammSOf(f) / AMM_LEN) * S.k * q }; };
function caxShell(q, T, S) {
  const a = caxAlpha(S, T); if (a <= 0) return; const Z = caxNow(S, T), K = caxKit(), P = Z.P, B = K.S, roll = T < CAX_T.stop + 0.1, s = Z.S, H = Z.H, th = P.thr, lamp = Z.long && th > 0.03 ? [{ x: H.x - 14 * H.k, y: H.y + 4, z: 46, r: 132 * H.k, k: 1.15 * th }] : [];
  if (!(roll && B.pt != null && T > B.pt && T - B.pt < 0.03)) {
    const X = [Z.long ? 900 : 0, s.x, s.y, s.psi * 118, Z.long ? Math.min(P.su, 1100) * 0.7 : 0, Z.long ? P.lyaw * 2 : 0, (s.dep || 0) * 0.3, Math.min(24, P.crack) * 24, P.inn > 0.9 ? 9 : 0, lamp.length ? lamp[0].k * 9 : 0]; for (const g of Z.on) X.push(Math.round(g * 7)); for (let i = 0; i < 2; i++) X.push(Z.runs[i] ? Z.runs[i][0] * 7 : 0);
    if (!B.sig || !ammSame(B.sig, X)) { B.sig = X; ammClear(B); ammShape(K.P, s); ammLay(B, K.P); const o = { on: Z.on, runs: Z.runs, lamp, amb: 1.9, crack: P.crack < 24 ? P.crack : undefined, key: AMM_KEYB }; ammLight(B, K.P, o); ammGrown(B, K.P, o); const i = AMM_T.i0; ammRim(B, K.P.x[i], K.P.y[i], 62 * K.P.a[i] / 35.9); ammPut(B); B.x0 = s.x; B.y0 = s.y; K.H.sig = null; } B.pt = T;
  }
  const dx = roll ? Math.round(s.x - B.x0) : 0, dy = roll ? Math.round(s.y - B.y0) : 0; q.save(); q.globalAlpha *= a; q.translate(CAX_W, 0); q.scale(-1, 1); ammShow(q, B, dx, dy);
  if (Z.long && P.inn < 0.9) {
    const A = [], t = Math.floor(T * 14) / 14, k = H.k, e = 1 - 0.7 * P.dig, c = Math.cos(H.a * 0.6), d = Math.sin(H.a * 0.6); for (let i = 0; i < 4; i++) { const u = AMM_ARMS.rest[i], w = AMM_ARMS.dig[i], m = j => lerp(u[j], w[j], P.dig), r = AMM_ROOTS[i], X = lerp(m(0) + e * 4 * Math.sin(t * 1.3 + i * 1.7), r[0] + 60, P.inn), Y = lerp(m(1) + e * 4 * Math.cos(t * 1.1 + i * 2.1), r[1] - 10, P.inn); A.push([H.x + (X * c - Y * d) * k, H.y + (X * d + Y * c) * k, m(2) < 0 ? -1 : 1, m(3) + 0.2 * Math.sin(t * 0.9 + i), m(4) * k * (1 - 0.8 * P.inn), m(5), m(6) < 0 ? -1 : 1]); }
    const h = K.H, X = [H.x, H.y, H.a * 50, P.open * 20, th * 8, P.inn * 60, P.eye * 5, th > 0.1 ? Math.floor(T * 14) * 2 : 0]; for (const u of A) X.push(u[0], u[1], u[3] * 14); if (!h.sig || !ammSame(h.sig, X)) { h.sig = X; ammClear(h); ammAnimal(h, H, { arms: A, open: P.open, thr: th, eye: P.eye, inn: P.inn, lamp, hot: th, t: T }); ammPut(h); } ammShow(q, h);
  }
  q.restore();
}
// ================================================================ the rays
function caxRays(S, T) {
  const M = S.mem, J = S.J, out = [], Z = caxNow(S, T), m = Z.mo, r0 = M.ray[0], r1 = M.ray[1], r3 = M.ray[3], at = (i, w) => { const o = J.at(i, w); return [o.x, o.cy]; };
  if (r0) { const z = T - r0.t, off = clamp((z - 0.28) / 0.16, 0, 1); if (off < 1) for (let i = 0; i < (r0.g ? 3 : 1); i++) { const n = Math.max(1, J.n), e = J.n ? M.aim[i % n] : [452, 262], d = n === 1 ? (i - 1) * (M.own ? 24 : 13) : n === 2 && i === 2 ? 12 : 0, x = e[0], y = e[1] + (r0.g ? d : 0), L = Math.hypot(x - m.x, y - m.y) || 1, f = 460 / L; out.push({ x0: m.x, y0: m.y, x1: m.x + (x - m.x) * f, y1: m.y + (y - m.y) * f, w: r0.g ? 9 : 2.6, w0: 5, wid: 40, to: 480 * Math.min(1, z / 0.06), k: 1 - 0.6 * off, gone: off }); } }
  if (r1) { const z = T - r1.t, off = clamp((z - 0.34) / 0.14, 0, 1); if (off < 1) out.push({ x0: m.x, y0: m.y, x1: 690, y1: M.g.y + 9, w: r1.g ? 13 : 2.6, w0: 7, wid: 60, to: 440 * Math.min(1, z / 0.08), k: 1 - 0.6 * off, gone: off, low: true }); }
  if (r3) { const z = T - r3.t, on = r3.g ? 1.08 : 0.3, off = clamp((z - on) / 0.2, 0, 1); if (off < 1) out.push({ x0: m.x, y0: m.y, x1: 700, y1: M.g.y - (M.own ? 40 : 25), w: r3.g ? 56 + 3 * Math.sin(T * 60) : 4, w0: r3.g ? 15 : 3, wid: 190, to: 460 * Math.min(1, z / 0.07), k: 1 - 0.75 * off, gone: off, huge: !!r3.g, z }); } return out;
}
function caxBeams(q, L, T, n, cut) { if (!L.length) return; const B = ammFx(n); ammFxClear(B); for (const r of L) ammBeamPx(B, r.x0, r.y0, r.x1, r.y1, { w: r.w, w0: r.w0, wid: r.wid, to: cut ? Math.min(cut, r.to) : r.to, k: r.k, gone: r.gone, t: T }); ammPut(B); ammShow(q, B); }
// ================================================================ the water. A thin sheet of it over the floor, and then a wall
const caxSheet = () => caxPic('sheet', () => { const W = 672, H = 168, c = arPaint(W, H), R = caxR().sea; for (let y = 0; y < H; y++) { const d = y / H, l = 9 + 50 * d; for (let x = 0; x < W; x++) { const n = arN(x / l, y / (1.1 + 3 * d), 921), m = arN(x / (l * 2.8) + 9, y / (4 + 8 * d), 922); let v = 0.5 + 1.3 * m; if (n > 0.68) v += (n - 0.68) * 15; c.put(x, y, caxA(arPick(R, v, x, y), v > 2 ? 238 : 206)); } } return c.done(); });
const caxWallPic = k => caxPic('wall' + k, () => {
  const W = 672, H = 116, c = arPaint(W, H), R = k === 1 ? caxR().lit : caxR().sea, hole = k > 1 ? [0, 0, 0.36, 0.56, 0.74][k] : 0; for (let x = 0; x < W; x++) { const top = 4 + 15 * arN(x / 34, 3, 931) + 7 * arN(x / 9, 5, 932), cr = 6 + 8 * arN(x / 13, 8, 933); for (let y = Math.floor(top); y < H; y++) {
    const u = (y - top) / (H - top), s = arN(x / 3.4 + 2.4 * Math.sin(y / 21), y / 40, 934), b = arN(x / 27, y / 60 + 4, 935), t = arN(x / 1.8, y / 15, 936); if (hole && arN(x / 9, y / 13, 937) < hole) continue; let v = 0.7 + 2.5 * s + 1.7 * b - 0.7 * u + (t > 0.74 ? 1.3 : 0); const f = (y - top) / cr; if (f < 1) v = Math.max(v, 7.6 - 4.6 * f - 2.6 * t + (y - top < 1.2 ? 1.6 : 0)); if (u > 0.94) v += 4 * (u - 0.94) / 0.06 * t; if (k === 1) v += 1.2 + 1.4 * Math.sin(Math.PI * clamp(u * 1.1, 0, 1)); c.put(x, y, arPick(R, v, x, y));
  } } return c.done();
});
// how much of it stands: h px up from its foot, u how far it has come over (0..1), d how long it's been down
function caxSea(S, T) { const p = S.mem.p, on = smooth(clamp((T - 0.92) / 0.95, 0, 1)), E = p[3], W = p[4], g = caxG(S, 3), h = 58 * smooth(clamp((T - p[2] - 0.78) / 1.0, 0, 1)) + (g ? 38 : 0) * smooth(clamp((T - E + 2.4) / 2, 0, 1)), part = smooth(clamp((T - p[2] - 0.66) / 1.15, 0, 1)), u = clamp((T - W + 0.42) / 0.42, 0, 1), d = T - W, end = 1 - smooth(clamp((T - S.len + 0.95) / 0.6, 0, 1)); return { on, h, part, u, d, end }; }
function caxFoam(q, y, T, sd, a = 1, x0 = -8, x1 = 648) { for (let i = 0; i < 70; i++) { const h = k => hash2(i, k, sd), x = x0 + ((h(1) * 660 + (h(2) - 0.5) * 26 * T) % 660 + 660) % 660, w = 3 + Math.round(15 * h(3) * h(3)), Y = Math.round(y + (h(4) - 0.5) * 5 + 1.4 * Math.sin(T * 5 + i)); if (x > x1 || h(5) > a) continue; q.fillStyle = h(6) > 0.72 ? '#c8f2d6' : h(6) > 0.36 ? '#7cc4a6' : '#3b8a7a'; q.fillRect(Math.round(x), Y, w, 1); if (h(6) > 0.86) q.fillRect(Math.round(x + 2), Y - 1, w >> 1, 1); } }
function caxFloor(q, T, S) {
  const M = S.mem, tn = M.tiny; if (tn && tn.length) { const c = tn.shift(); q.save(); q.globalAlpha = 0.01; q.drawImage(c, 0, 220, 3, 3); q.restore(); } if (T < 0.9) return; const C = caxSea(S, T), p = M.p, im = caxSheet(), y0 = 196, sx = Math.round(5 * Math.sin(T * 0.6)); if (C.end <= 0) return; q.save(); q.globalAlpha *= C.end;
  // it runs in from the left, and at the end it's gone again
  if (C.on < 1) { const X = -60 + 780 * C.on; for (let y = 0; y < 168; y += 3) { const w = Math.round(X - 0.0042 * (y - 100) * (y - 100) + 16 * arN(y / 14, 2, 941) + 7 * Math.sin(y * 0.4 + T * 9)); if (w < 1) continue; q.drawImage(im, 8, y, Math.min(w, 660), 3, 0, y0 + y, Math.min(w, 660), 3); q.fillStyle = y % 2 ? '#c8f2d6' : '#7cc4a6'; q.fillRect(w - 3 - Math.round(8 * hash2(y, 3, 942)), y0 + y, 4 + Math.round(7 * hash2(y, 4, 942)), y % 4 ? 1 : 2); } }
  else if (C.part <= 0 || C.d > 0) q.drawImage(im, sx - 16, y0);
  else { const a = Math.round(lerp(286, CAX_FT, C.part)), b = Math.round(lerp(290, 336, C.part)); q.drawImage(im, 0, 0, 672, a - y0, sx - 16, y0, 672, a - y0); if (b < 360) { q.drawImage(im, 0, b - y0, 672, 364 - b, sx - 16, b, 672, 364 - b); caxFoam(q, b, T, 951); } caxFoam(q, a, T, 952); if (C.part < 1) { caxFoam(q, a + 3, T, 953, 0.6); caxFoam(q, b - 2, T, 954, 0.6); } }
  q.restore();
  // under the shell: its shadow, and each light in the black water
  const Z = T >= CAX_T.roll ? caxNow(S, T) : null, al = caxAlpha(S, T); if (Z && al > 0) {
    if (!Z.long) mmShade(q, CAX_W - Z.P.cx, CAX_G + 2, 76, 8, 0.62); else { const up = [], lo = [], P = Z.P, e = clamp((P.su + 40) / 500, 0.12, 1); for (let i = 0; i <= 9; i++) { const o = caxAt(Z, ammFOf(AMM_LEN * 0.9 * e * i / 9)), w = 3 + 0.24 * o.a; up.push([o.x, o.g - w]); lo.unshift([o.x, o.g + w]); } q.save(); q.globalAlpha *= 0.62 * al; q.fillStyle = '#010304'; ammPath(q, up.concat(lo)); q.fill(); q.restore(); }
    if (Z.long && T > CAX_T.lock + 0.4) for (let j = 0; j < 14; j++) { const g = Math.min(1.7, Z.on[j]); if (g < 0.15) continue; const A = caxAt(Z, AMM_ROOM + AMM_CH * (j + 0.12)), B = caxAt(Z, AMM_ROOM + AMM_CH * (j + 0.88)), x0 = Math.round(B.x), x1 = Math.round(A.x), Y = Math.round((A.g + B.g) / 2 + 3), H = Math.round(26 * A.q); for (let k = 0; k < H; k += 2) for (let x = x0; x <= x1; x += 2) { const h = hash2(x >> 1, k + 40 * j + Math.floor(T * 7) * 3, 409); if (h > g * 0.6 * (1 - k / H)) continue; q.fillStyle = h < 0.14 * g && k < H * 0.4 ? '#74e6b6' : k < H * 0.5 ? '#2fb78c' : '#178066'; q.fillRect(x + (k & 2 ? 1 : 0), Y + k, 2, 1); } }
  }
  // what the second one draws along the floor, and what the last one leaves of it
  const r1 = M.ray[1], r3 = M.ray[3]; if (r1 && r1.g) { const z = T - r1.t, x1 = 320 + 380 * clamp(z / 0.1, 0, 1); if (z < 0.62) for (let i = 0; i < 4; i++) { const y = M.g.y + 5 + [-2, 0, 1, 3][i]; if (z > [0.5, 0.62, 0.56, 0.42][i]) continue; q.fillStyle = z < 0.3 && (i === 1 || i === 2) ? '#f6fff2' : i % 3 ? '#74e6b6' : '#2fb78c'; for (let x = 318; x < x1; x += 24) q.fillRect(x + Math.round(5 * hash2(x, i, 961)), y + Math.round(1.4 * Math.sin(x * 0.09)), 22, 1); } }
  if (r3 && r3.g) { const z = T - r3.t, a = 1 - smooth(clamp((T - S.len + 0.95) / 0.5, 0, 1)), w = Math.round(400 * clamp(z / 0.08, 0, 1)), hot = 1 - clamp((z - 1.1) / 1.5, 0, 1); if (a > 0) { q.save(); q.globalAlpha *= a; q.drawImage(caxLane(0), 0, 0, w, 44, 286, M.g.y - 14, w, 44); if (hot > 0) { q.globalAlpha *= Math.ceil(hot * 5) / 5; q.drawImage(caxLane(1), 0, 0, w, 44, 286, M.g.y - 14, w, 44); } q.restore(); } }
}
// the floor where the last ray went over it: glass, and for a while its edges glow
const caxLane = k => caxPic('lane' + k, () => { const W = 400, H = 44, c = arPaint(W, H), R = k ? AMM_C.glow : caxR().glass; for (let x = 0; x < W; x++) { const u = x / W, h = 4 + 12 * Math.sqrt(u) + 3.4 * (arN(x / 13, 2, 971) - 0.5) + 2 * (arN(x / 4, 3, 972) - 0.5); for (let y = 0; y < H; y++) { const d = y - 20, e = d / h * (d > 0 ? 0.92 : 1); if (Math.abs(e) > 1) continue; const ed = (1 - Math.abs(e)) * h, f = arN(x / 15 + d * 0.16, d / 5, 973), g = Math.floor(f * 7) / 7; if (k) { const v = ed < 1.6 ? 7.6 : ed < 3.6 ? 5.4 : 5.2 - 4.4 * Math.abs(e) + 1.2 * (g - 0.5); if (v > 1.4) c.put(x, y, arPick(R, v, x, y)); } else c.put(x, y, arPick(R, ed < 1.3 ? (d < 0 ? 5.4 : 4) : 0.6 + 2.6 * g + (Math.abs(f * 7 - Math.round(f * 7)) < 0.07 ? 1.8 : 0), x, y)); } } return c.done(); });
function caxWall(q, T, S) {
  const C = caxSea(S, T), h = Math.round(C.h); if (h < 2 || C.part <= 0) return; const g = caxG(S, 3), W = 672, fall = C.u * C.u, k = C.d < 0 ? 0 : C.d < 0.09 ? 2 : C.d < 0.19 ? 3 : C.d < 0.3 ? 4 : -1; if (k < 0) return; const im = caxWallPic(k), r3 = S.mem.ray[3], lit = r3 && r3.g && T > r3.t && T < r3.t + 1.3 ? clamp((r3.t + 1.3 - T) / 0.2, 0, 1) : 0, top0 = CAX_FT - h, hit = C.d >= 0, y0 = hit ? lerp(232, 300, clamp(C.d / 0.3, 0, 1)) : lerp(top0, 232, fall), y1 = hit ? 338 : lerp(CAX_FT, 338, fall); void g;
  for (let i = 0; i < W; i += 16) { const b = C.u > 0 ? 7 * Math.sin(i * 0.043 + 1) * fall + 4 * Math.sin(i * 0.11) * fall : 1.6 * Math.sin(T * 2.6 + i * 0.05) + 1.2 * Math.sin(T * 4.1 + i * 0.13), y = Math.round(y0 + b), Y = Math.round(y1 + (C.u > 0 ? 5 * Math.sin(i * 0.07 + 2) * fall : 0)); if (Y <= y) continue; const sh = C.u > 0 ? 116 : Math.min(116, Y - y); q.drawImage(im, i, 0, 16, sh, i - 16, y, 16, Y - y); if (lit > 0) { q.save(); q.globalAlpha *= lit * (0.72 + 0.12 * Math.sin(T * 50)); q.drawImage(caxWallPic(1), i, 0, 16, sh, i - 16, y, 16, Y - y); q.restore(); } }
  if (C.u <= 0) caxFoam(q, CAX_FT, T, 955);
}
// where it comes down: the water goes up again behind them, in one ragged row, and falls back. k: 0 whole, 1 and 2 with more and more holes in it
const caxPlume = k => caxPic('plume' + k, () => {
  const W = 400, H = 124, c = arPaint(W, H), R = caxR().sea, hole = [0, 0.42, 0.62][k]; for (let x = 0; x < W; x++) {
    const e = Math.min(1, x / 26, (W - x) / 26), b = arN(x / 26, 3, 941), m = arN(x / 7, 5, 942), h = e * (22 + 92 * Math.pow(b, 1.5) + 22 * (m - 0.4) + 5 * hash2(x, 3, 943)), top = H - h; for (let y = Math.max(0, Math.floor(top) - 9); y < H; y++) {
      if (y < top) { if (hash2(x, y, 944) > 0.94 - 0.05 * k) c.put(x, y, R[hash2(x, y, 945) > 0.5 ? 8 : 7]); continue; } const u = (y - top) / Math.max(1, h), s = arN(x / 3 + 1.6 * Math.sin(y / 11), y / 26, 946), t = arN(x / 1.7, y / 11, 947); if (hole && arN(x / 6, y / 9, 948) < hole + 0.16 * (1 - u) - 0.1) continue; let v = 0.8 + 3.2 * s + (t > 0.7 ? 1.5 : 0) - 0.5 * u; const f = (y - top) / (5 + 8 * m); if (f < 1) v = Math.max(v, 8.2 - 4.4 * f - 2.4 * t); if (k) v += 0.7; c.put(x, y, arPick(R, v, x, y));
    } } return c.done();
});
function caxSplash(q, s, y, g, sd) { const k = s < 0.2 ? 0 : s < 0.36 ? 1 : 2, im = caxPlume(k), W = 400; for (let i = 0; i < W; i += 8) { const d = 0.05 * hash2(i, 1, sd), z = s - d; if (z <= 0) continue; const h = (z < 0.1 ? AR_EASE.out(z / 0.1) : 1 - Math.pow((z - 0.1) / 0.5, 2)) * g; if (h <= 0.04) continue; const n = Math.round(124 * h); q.drawImage(im, (i + sd * 56) % W, 0, 8, 124, 268 + i, Math.round(y) - n, 8, n); } }
// ================================================================ what comes up out of the line: five blades of black glass, one after the other
const CAX_BL = [[-62, 72, 9, 12], [-32, 98, 11, 16], [2, 122, 13, 20], [36, 92, 11, 21], [64, 64, 8, 17]], caxBlade = (i, hot) => caxPic('bl' + i + hot, () => {
  const [, H, w, ln] = CAX_BL[i], c = arPaint(70, 136, 26, 130), R = hot ? AMM_C.glow : caxR().glass, N = 6 + i % 2; for (let j = 0; j <= H; j++) { const u = j / H, half = w * Math.pow(1 - u, 0.72) * Math.min(1, 0.72 + u * 3), cx = ln * Math.pow(u, 1.25), e0 = -0.1 + 0.34 * Math.sin(u * 3.4 + i); for (let x = Math.floor(-half); x <= Math.ceil(half); x++) { const e = x / (half + 0.4); if (Math.abs(e) > 1) continue; const L = e < e0, f = hash2(Math.floor(u * N + e * 0.9 + (L ? 0.4 : 0)), L ? 1 : 2, 981 + i); let v = hot ? (L ? 6.2 : 4.4) + 1.4 * f - 1.2 * u : (L ? 3.1 : 1.1) + 1.7 * f + 1.1 * (1 - u); if (half - Math.abs(x) < 1) v = hot ? 8.4 : L ? 6.6 : 4.4; else if (Math.abs(e - e0) * half < 0.7) v = hot ? 8 : 5.6; if (!hot && u < 0.2) v += 5 * (0.2 - u); c.put(cx + x, -j, arPick(R, v, x + 40, j)); } } return c.done(); });
function caxBlades(q, T, S) {
  const M = S.mem, s = T - M.p[2]; if (s < -0.02 || s > 0.62 || caxG(S, 2) === 0) return; const g = 0.74 + 0.26 * caxG(S, 2); CAX_BL.forEach(([dx, H], i) => { const z = s - 0.03 * i, off = 0.42 + 0.022 * i; if (z < 0 || z > off) return; const h = Math.round((H + 6) * g * bxPop(z, 0.07)), x = Math.round(M.g.x + dx), y = Math.round(M.g.y + 6 + [-2, 1, 0, 2, -1][i]), im = caxBlade(i, z < 0.13 ? 1 : 0), n = Math.min(130, h); q.drawImage(im, 0, 130 - Math.min(130, H + 6), 70, n, x - 26, y - n, 70, n); });
}
// ================================================================ what the enemies go through
function caxPlan(S) {
  const J = S.J, M = S.mem, p = M.p, G = i => caxG(S, i), n = J.n; J.each((i, L) => {
    const d = 0.012 * i, sd = i % 2 ? -1 : 1, c = i - (n - 1) / 2;
    J.go(i, p[0] + d, { x: L.x + 10 + 44 * G(0), up: 4 + 20 * G(0), t: 0.18, spin: 60 * G(0) }); J.home(i, p[0] + 1.3, 0.5);
    J.go(i, p[1] + d, { x: L.x + 3, up: 2 + 8 * G(1), t: 0.09, spin: -18 * G(1) }); J.up(i, p[2] + 0.02 + d, { t: 0.54, h: 40 + 104 * G(2) + 14 * (i % 3), dx: 12 * c + 6, spin: 300 * sd * (0.3 + 0.7 * G(2)) }); J.home(i, p[3] - 2.1, 0.5);
    const far = 14 + 118 * G(3); J.carry(i, p[3] + 0.01, T => { const z = T - p[3], k = 1 - Math.exp(-z * 2.9); return { x: L.x + far * k * (1 - 0.09 * c), y: L.y, up: (5 + 25 * G(3)) * Math.min(1, z / 0.1) + 2.4 * Math.sin(z * 34 + i * 2), roll: -58 * sd * G(3) * k + 5 * Math.sin(z * 21 + i), air: true, hurt: 1 }; });
    J.go(i, p[4] - 0.02, { x: L.x + 24 + 30 * G(4), up: 0, t: 0.1, ease: 'in', then: 'bounce', spin: 60 * sd }); J.home(i, p[4] + 1.14, 0.5);
  });
}
function caxHit(S, k, g) {
  const M = S.mem, t = View.F.t, J = S.J, m = J.mid(S.L[k]), x = m[0], y = m[1]; if (!g) return;
  if (k === 0) J.each((i, L) => a6Toss(J.at(i, S.L[0]).x, L.y - 20, t, 7, AMF_G5, { a: -20, fan: 80, sp: 260, g: 460, w: 10, floor: L.y + 4, life: 0.6, seed: 21 + i }));
  else if (k === 2) { Fx.kind('gaSkirt', { x: M.g.x, y: M.g.y + 10, R: 112 * g, seed: 5, T: ['#03070a', '#0a181d', '#16323a', '#2f6a66', '#7cc4a6'], dir: 0, t0: t, life: 0.8 }); }
  else if (k === 3) { a6Toss(x, y - 18, t, 18, AMF_G5, { a: -8, fan: 60, sp: 420, g: 300, w: 60, floor: y + 10, life: 0.8, seed: 41 }); }
  else if (k === 4) { a6Toss(x, y + 8, t, 40, ['#0b242a', '#3b8a7a', '#7cc4a6', '#c8f2d6', '#f8fff6'], { a: -90, fan: 100, sp: 330 * g, g: 640, w: 420, floor: y + 16, life: 1.1, seed: 51 }); }
}
// where they broke: a few hard points of light on each of them, and along the last ray for as long as it's there
function caxFront(q, T, S) {
  const M = S.mem, J = S.J, p = M.p; [0, 1, 3].forEach(k => { const z = T - (M.at[k] == null ? 99 : M.at[k]); if (z < 0 || z > 0.3 || !M.hit[k]) return; J.each((i, L) => { const o = J.at(i, T); ammBurst(q, o.x - 10, k === 1 ? L.y + 2 : o.cy, k === 3 ? 92 : 62, z, 31 + k * 7 + i, 7, AMF_W5, k === 1 ? -0.5 : 0, k === 1 ? 1.7 : 1.5); }); });
  const r = M.ray[3], z = r ? T - r.t : -1; if (r && r.g && z > 0.02 && z < 1.1) { const f = Math.floor(T * 30), y0 = M.g.y - 74, gone = z > 1.06; J.each((i, L) => { const o = J.at(i, T), w = (T * 7 + i * 0.37) % 1; ammBurst(q, o.x - 12, o.cy + 4 * Math.sin(f + i), 34, 0.03 + 0.2 * w, 71 + i + Math.floor(T * 7), 6, AMF_W5, Math.PI, 2.2); }); for (let i = 0; i < 30; i++) { const h = k => hash2(i, k, f), y = y0 + 104 * h(1), x = 296 + 380 * h(2), l = 40 + 120 * h(3); if (gone && h(4) < 0.6) continue; fxLine(q, Math.round(x), Math.round(y), Math.round(x + l), Math.round(y), h(5) > 0.5 ? '#c4ffde' : '#74e6b6'); if (h(6) > 0.6) fxLine(q, Math.round(x), Math.round(y) + 1, Math.round(x + l * 0.8), Math.round(y) + 1, '#2fb78c'); } }
  // and in front of them, low, what's left of the wave
  const s = T - p[4]; if (s > 0 && s < 0.62 && caxG(S, 4)) caxSplash(q, s, 338, 0.34, 7);
}
ArCallKit.add('callAmmonite', {
  who: 'archer', need: [], exit: 2.0, bars: 0.66, count: 'DRAW', lamps: [0.3, 0.6],
  start(S) {
    const M = S.mem, p = M.p = S.L.slice(0, 5), J = S.J, m = J.mid(0), o = J.L[0]; M.own = !!(o && o.own); M.hit = []; M.at = []; M.ray = []; M.tiny = []; M.z = { L: {}, t: null }; M.g = { x: clamp(m[0], 420, 520), y: Math.round(clamp(m[1], 272, 302)) }; M.y0 = Math.min(290, ...J.L.map(L => L.y)) - 1;
    const x = CAX_W - 256, y = CAX_G - AMM_HH * AMM_R * CAX_K, r = AMM_RC * AMM_R * CAX_K, cx = x - r * Math.cos(97 * D2R), H = ammOpen(cx, CAX_G - ammLow(97) * CAX_K, 97, CAX_K); M.o = { x, y, yaw: 42, cx, hx: H.x, hy: H.y };
    M.home = {}; for (const u of S.F.living('hero')) M.home[u.kind] = { x: u.x, y: u.y }; M.aside = S.F.living('hero').filter(u => u.kind !== 'archer').sort((a, b) => a.y - b.y).map(u => u.kind); M.keys = caxKeys(S);
    const W = M.warm = []; if (!AMM_X0 || AMM_X0.at < AMM_T.n) for (let i = 0; i < 14; i++) W.push(() => { ammTex(0.075); }); W.push(() => { caxKit(); }, caxSheet, () => { ammHelm(); ammChin(); }, () => { ammFace(); ammAnchor(); }); for (const k of [0, 1, 2, 3, 4]) W.push(() => caxWallPic(k)); for (const k of [0, 1]) W.push(() => caxLane(k)); for (const k of [0, 1, 2]) W.push(() => caxPlume(k)); for (let i = 0; i < 5; i++) for (const h of [0, 1]) W.push(() => caxBlade(i, h));
    // (and its head and the rays once, small and unseen: the first time anything's drawn costs the most)
    W.push(() => { const H = caxKit().H; ammClear(H); ammAnimal(H, { x: 300, y: 220, a: 0, k: CAX_K }, { arms: AMM_ARMS.rest.map(u => [300 + u[0] * CAX_K, 220 + u[1] * CAX_K, u[2] < 0 ? -1 : 1, u[3], u[4] * CAX_K, u[5], u[6] < 0 ? -1 : 1]), open: 0.6, thr: 0.8, eye: 1, inn: 0, lamp: [], hot: 0.8, t: 0 }); ammPut(H); H.sig = null; }, () => { const B = ammFx('caxm'); ammFxClear(B); ammBeamPx(B, 60, 200, 600, 210, { w: 12, w0: 7, wid: 60, to: 440, k: 1, gone: 0, t: 0 }); ammPut(B); }, () => { const B = ammFx('cax'); ammFxClear(B); ammBeamPx(B, 60, 200, 690, 210, { w: 58, w0: 15, wid: 190, to: 460, k: 1, gone: 0, t: 0 }); ammPut(B); });
    if (CAX_KIT) { CAX_KIT.S.sig = CAX_KIT.H.sig = null; CAX_KIT.S.pt = null; }
  },
  foes(S) { caxPlan(S); const J = S.J, M = S.mem; M.aim = []; J.each(i => { const o = J.at(i, M.p[0]); M.aim.push([o.x, o.cy]); }); },
  tick(S, T) {
    const M = S.mem, w = M.warm, p = M.p; if (w.length && T > 0.06) { const c = w.shift()(); if (c && c.getContext) M.tiny.push(c); } if (T > CAX_T.roll) caxNow(S, T);
    // she lets go: it leaves at once. Never let go, or far too soon: a thin one, that only grazes them
    for (const k of [0, 1, 3]) { if (M.ray[k]) continue; const b = S.a.blows[k], g = b.grade; if (!g && b.pressT == null) continue; const ok = b.pressT != null && (g === 'clean' || g === 'good'), at = ok ? Math.max(b.pressT - S.t0, p[k] - 0.06) : b.pressT != null && !g ? 1e9 : Math.max(T, p[k] - 0.06); if (T < at) continue; M.ray[k] = { t: Math.min(T, Math.max(at, T - 0.05)), g: ok ? (g === 'clean' ? 1 : 0.8) : 0 }; if (!ok) { Sfx.play('ammThinS', 0, { k: 0.8 }); continue; } if (k === 3) { Sfx.play('ammLastS', 0, { L: 1.15 }); Sfx.play('ammRayS', 0, { g: 1.2, k: 0.7, L: 1.1 }); } else Sfx.play('ammRayS', 0, { g: 1, k: k ? 0.86 : 1.1 }); if (k === 1) Sfx.play('ammDragS', 0.05, { L: 0.36 }); }
    const s = T - p[2]; if (s > 0.42 && !S.done.has('shat')) { S.done.add('shat'); if (s < 0.7 && caxG(S, 2)) { Sfx.play('ammTookS', 0); CAX_BL.forEach(([dx, H], i) => a6Toss(M.g.x + dx + 8, M.g.y - H * 0.4, View.F.t, 6, AMF_K5, { a: -80, fan: 170, sp: 150, g: 560, w: 12, h: H * 0.6, floor: M.g.y + 10, life: 0.8, seed: 61 + i })); } }
  },
  land(S, e) { const M = S.mem, k = e.blow.i; if (k > 4 || M.hit[k] != null) return; M.hit[k] = e.grade === 'clean' ? 1 : e.grade === 'good' ? 0.8 : 0; M.at[k] = View.F.t - S.t0; caxPlan(S); caxHit(S, k, M.hit[k]); if (k !== 2 && k !== 4 && M.hit[k]) Sfx.play('ammHitS', 0, { g: k === 3 ? 1.1 : 0.8 }); },
  // she's right next to it, in front. The others go round to where the end of it doesn't come down on them
  pos(v, T, S) {
    const M = S.mem, u = v.u, h = M.home[u.kind]; if (!h) return null; const go = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), end = smooth(clamp((T - S.len + 0.55) / 0.42, 0, 1)), hop = Math.sin(Math.PI * end);
    if (u.kind === 'archer') { const k = clamp((T - 0.42) / 0.34, 0, 1), o = go(go(h, CAX_A, smooth(k)), h, end), kick = (i, a, f) => { const r = M.ray[i], z = r ? T - r.t : -1; return z > 0 && r.g ? -a * Math.min(1, z / 0.05) * Math.exp(-Math.max(0, z - f) * 5) : 0; }; return { x: Math.round(o.x + kick(0, 5, 0) + kick(1, 5, 0) + kick(3, 13, 1.1)), y: Math.round(o.y), up: Math.round(12 * Math.sin(Math.PI * k) + 10 * hop), flip: null }; }
    const A = CAX_ASIDE[M.aside.indexOf(u.kind) ? 1 : 0], k = clamp((T - 0.62) / 0.44, 0, 1), o = go(go(h, A, smooth(k)), h, end); return T < 0.62 ? null : { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(14 * Math.sin(Math.PI * k) + 12 * hop), flip: null };
  },
  cam(S) { const h = S.hero, p = S.mem.p, E = p[3], g = S.mem.g; return [[0, 320, 180, 1], [0.4, h.x + 20, h.y - 34, 1.8], [0.86, 210, 280, 1.66], [1.5, 206, 274, 1.56], [2.3, 224, 206, 1.12], [2.96, 244, 194, 1.12], [3.5, 246, 204, 1.2], [3.96, 214, 192, 1.06], [4.36, 250, 214, 1.26], [4.8, 262, 212, 1.2], [p[0] - 0.12, 316, 182, 1.02], [p[0] + 0.04, 344, 192, 1.09], [p[0] + 0.7, 326, 182, 1.02], [p[1] - 1.0, 238, 220, 1.32], [p[1] - 0.4, 272, 210, 1.2], [p[1] - 0.1, 318, 184, 1.02], [p[1] + 0.1, 340, 196, 1.1], [p[2] + 0.04, g.x - 92, 172, 1.14], [p[2] + 0.7, 330, 178, 1.02], [p[2] + 1.0, 320, 180, 1], [E - 2.9, 320, 180, 1], [E - 2.5, 116, 226, 1.72], [E - 1.2, 176, 240, 1.56], [E - 0.62, 300, 194, 1.08], [E - 0.42, 320, 180, 1], [E, 320, 180, 1], [E + 0.06, 330, 184, 1.05], [E + 1.0, 324, 180, 1], [p[4] - 0.08, 326, 180, 1], [p[4] + 0.04, 346, 190, 1.09], [p[4] + 0.6, 326, 182, 1.02], [p[4] + 1.1, 200, 214, 1.36], [S.len - 0.6, 196, 216, 1.34], [S.len, 320, 180, 1]]; },
  dark(S) { const p = S.mem.p, E = p[3]; return [[0, 0], [0.5, 0.3], [1.3, 0.62], [E - 2.6, 0.64], [E - 0.5, 0.9], [E - 0.02, 0.92], [E + 0.04, 0.62], [E + 1.3, 0.66], [S.len - 0.8, 0.62], [S.len - 0.2, 0]]; },
  lit(T, x, S) { const E = S.mem.p[3], on = smooth(clamp((T - 0.6) / 1, 0, 1)) * (1 - smooth(clamp((T - S.len + 0.7) / 0.5, 0, 1))), r = S.mem.ray[3], b = r && r.g && T > r.t && T < r.t + 1.2 ? 1 : 0; void E; return on > 0 ? { shade: (0.32 - 0.2 * b) * on, rimL: (0.34 + 0.4 * b) * on, rimR: 0.14 * on } : null; },
  floor: caxFloor, front: caxFront,
  mid: [
    { y(T, S) { const C = caxSea(S, T); return C.d >= 0 ? 337 : lerp(CAX_FT - 1, 337, C.u * C.u); }, draw: caxWall },
    { y: (T, S) => S.mem.y0 - 0.4, draw(q, T, S) { caxBlades(q, T, S); const s = T - S.mem.p[4]; if (s > 0 && s < 0.64 && caxG(S, 4)) caxSplash(q, s, S.mem.g.y + 8, 0.7 + 0.3 * caxG(S, 4), 0); } },
    { y: (T, S) => S.mem.y0 - 0.2, draw(q, T, S) { caxBeams(q, caxRays(S, T), T, 'cax'); } },
    { y: () => CAX_G, draw: caxShell },
    { y: () => CAX_G + 0.5, draw(q, T, S) { const L = caxRays(S, T); caxBeams(q, L, T, 'caxm', 46); if (L.length) { const r = L[0], f = Math.floor(T * 22), n = r.huge ? 7 : 4, a = Math.atan2(r.y1 - r.y0, r.x1 - r.x0); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, f); bxShard(q, r.x0 - 3, r.y0, a + ((i + h(1)) / n - 0.5) * (r.huge ? 1.7 : 1.2), (18 + (r.huge ? 62 : 26) * h(2)) * r.k, r.huge ? 6 : 3, AMF_W5, r.gone * 0.8, f + i); } } } },
  ],
  snd(S) {
    const p = S.mem.p, J = CAX_T, E = p[3], L = [[0.42, 'whoosh'], [0.76, 'ammStabS', { g: 0.3 }], [0.96, 'ammWaterS', { L: 1.5 }], [1.12, 'ammCallS'], [J.roll, 'ammRollS', { L: 1.4 }], [J.stop - 0.04, 'ammThudS', { g: 0.9 }], [J.go - 0.12, 'ammUnrollS', { L: 0.52 }], [J.lock, 'ammLockS'], [J.lock + 0.2, 'ammEyeS'], [J.lock + 0.4, 'ammStabS', { g: 0.8 }]];
    for (let i = 0; i < 7; i++) L.push([J.crack + 0.07 * i, 'ammCrackS', { g: 0.44 + 0.07 * i, k: 1 + 0.05 * i }]); [0, 1].forEach(k => { const [n, d] = CAX_LIT[k]; for (let i = 0; i < n; i++) L.push([p[k] - (n - 1 - i) * d, 'ammLightS', { n: i }]); }); L.push([p[1] - 1.1, 'ammGrindS', { L: 0.4, g: 0.5 }]);
    L.push([p[2] - 0.02, 'ammBurstS'], [p[2], 'ammGlassS', { L: 0.5 }], [p[2], 'ammThudS', { g: 1 }], [p[2] + 0.7, 'ammWaterS', { L: 1.7 }], [p[2] + 0.9, 'ammRiseS'], [E - 2.7, 'ammHumS', { L: 2.6 }]); for (let i = 0; i < 14; i++) L.push([E - (13 - i) * 0.2, 'ammLightS', { n: -i, g: 1.15 }]); L.push([E - 0.6, () => { if (typeof sfkHush === 'function') sfkHush(S.F, S.t0 + E - 0.6, S.t0 + E - 0.04, 0.2); }]);
    L.push([p[4] - 0.4, 'ammFallS', { L: 0.38 }], [p[4], 'ammSlamS', { g: 1 }], [p[4] + 0.04, 'ammPourS', { L: 1.4 }]); for (let j = 0; j < 14; j += 2) L.push([p[4] + 0.42 + 0.085 * j, 'ammDarkS', { n: j }]); L.push([S.len - 0.84, 'ammOffS', { g: 0.5 }]); return L;
  },
  shakes(S) { const p = S.mem.p, J = CAX_T, E = p[3]; return [[J.stop, 4, 0.26], [J.crack, 1.6, 0.5], [J.lock, 9, 0.4], [J.lock + 0.4, 3, 0.18], [p[0], 6, 0.3], [p[1], 4, 0.3], [p[2], 9.5, 0.45], [E - 0.7, 1.6, 0.6], [E, 13, 1.15], [p[4], 11, 0.6]]; },
  lights(S) { const p = S.mem.p, g = S.mem.g, J = CAX_T; return [[J.lock, 170, 244, 220, CAX_CO, 0.34, 0.5], [p[0], g.x, g.y - 24, 130, CAX_CO, 0.4, 0.3], [p[1], 330, g.y, 120, CAX_CO, 0.3, 0.4], [p[2], g.x, g.y - 30, 170, CAX_CO, 0.42, 0.4], [p[3], g.x - 40, g.y - 24, 330, CAX_CO, 0.5, 1.2]]; },
  stops(S) { const p = S.mem.p; return [[p[0], 0.05], [p[1], 0.03], [p[2], 0.07], [p[3] + 0.03, 0.13], [p[4], 0.06]]; },
  neg(S) { return [[S.mem.p[3], 0.04]]; },
});
