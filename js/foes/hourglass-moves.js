'use strict';
// THE HOURGLASS (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with hgl.
//
// A Minute with a glass where its body should be, and black sand running through the neck of it.
//
// ITS RULE: IT ALL COMES BACK
//  - when it's done something to you it turns itself over, onto its hands (u.hglInv), and on its next turn it does the same thing again backward: the last hit first, the same waits the other way round, on the same
//    people, everything from the other side. Then it's back on its feet, and it does something new
//  - break it while it's on its hands and it forgets what it was going to do
// So each move is worked out once, as something that can be asked where all of it is at any second (hglAt). The second time it's asked from the other end: S.D - s. The body (hourglass.js) and everything it throws
// (hourglass-fx.js) ask the same thing, so what comes back is what you saw, the wrong way round, and not something that looks like it.
//
//   hglRun     Run Through         head over heels along the row, and a hand or a foot comes down on somebody every time round. Out and back      hglRunR    Back Through
//   hglGrain   Grain               a fan of sand as thin as a knife, down through all of you and up again                                          hglGrainR  Against the Grain
//   hglNeck    Neck                a rope of sand, and one of you goes through the middle of it and comes out over its head                        hglNeckR   Out the Way It Came
//   hglOver    Turned Over         every fifth turn. It gets hold of the bottom of the picture
const HGL_HH = 90, HGL_HI = 71, HGL_RD = Math.PI / 180, HGL_N = [45, 135, 225, 315], HGL_EVERY = 4, hglIs = u => !!u && u.kind === 'hourglass';
// ---------------------------------------------------------------- where it is
// Everything here is measured from the floor under it. x: more is toward you. y: less is up. Its middle's (cx, cy), A is which way up it is (0 on its feet, 180 on its hands).
// t: where its four ends are, near hand, near foot, far foot, far hand. b: which way each of them bends, and how much
const hglSh = (u, k) => 0.5 + 0.5 * Math.sinh(k * (2 * u - 1)) / Math.sinh(k), hglSwap = L => [L[2], L[3], L[0], L[1]];
const HGL_EZ = { io: smooth, out: easeOut, in: k => k * k, lin: k => k, snap: k => Math.pow(k, 2.6), fall: k => Math.pow(k, 1.9) };
// how it stands with nothing to do. h: how high its middle is, ln how far it leans, g1 g2: what it's standing on (x, how far up), f1 f2: the ends that are free (from its middle, along it and across it; fw 1: from the floor), k e: bends
const HGL_ID = { x: 0, gy: 0, h: HGL_HH, up: 0, cx: 0, ln: 0, g1x: 9, g1u: 0, g2x: -11, g2u: 0, f1a: 31, f1b: 57, f2a: -45, f2b: 3, fw: 0, k1: 0.5, k2: 0.5, e1: -0.8, e2: 0.8, ht: 6 };
const hglMk = (L, B) => { let q = Object.assign({}, HGL_ID, B); const K = [{ t: 0, d: 0, e: 'lin', q }]; for (const [t, d, e, o, hop] of L) { q = Object.assign({}, q, o); K.push({ t, d, e, q, hop: hop || 0 }); } return K; };
function hglTr(K, t) { let i = K.length - 1; while (i > 0 && t < K[i].t - K[i].d) i--; const k = K[i]; if (!i || t >= k.t) return k.q; const z = clamp((t - k.t + k.d) / k.d, 0, 1), e = HGL_EZ[k.e](z), p = K[i - 1].q, o = {}; for (const n in k.q) o[n] = p[n] + (k.q[n] - p[n]) * e; if (k.hop) o.up += k.hop * 4 * z * (1 - z); return o; }
// standing on something. inv: on its hands, and what its hands were doing its feet do
function hglSil(q, inv) {
  const s = inv ? HGL_HI / HGL_HH : 1, m = inv ? 1.14 : 1, x = q.cx, y = -(q.h * s + q.up), c = Math.cos(q.ln * HGL_RD), n = Math.sin(q.ln * HGL_RD), P = (a, b) => [lerp(x + (a * c + b * n) * m, a, q.fw), lerp(y + (a * n - b * c) * m, -b, q.fw)], T = [P(q.f1a, q.f1b), [q.g1x, -q.g1u], [q.g2x, -q.g2u], P(q.f2a, q.f2b)], B = [q.e1, q.k1, q.k2, q.e2];
  return { x: q.x, gy: q.gy, cx: x, cy: y, A: q.ln + (inv ? 180 : 0), t: inv ? hglSwap(T) : T, b: inv ? hglSwap(B) : B, ht: q.ht };
}
// in the air, all four of its ends out. rad: how far out, off: how far round from where it'd be
const hglStar = (x, y, A, rad, off, bd, inv) => { const T = HGL_N.map((n, i) => { const a = (A + n + (off ? off[i] : 0)) * HGL_RD, r = rad[i]; return [x + Math.sin(a) * r, y - Math.cos(a) * r]; }); return { cx: x, cy: y, A: A + (inv ? 180 : 0), t: inv ? hglSwap(T) : T, b: inv ? hglSwap(bd) : bd, ht: 0 }; };
const hglMix = (P, Q, k) => ({ x: lerp(P.x, Q.x, k), gy: lerp(P.gy, Q.gy, k), cx: lerp(P.cx, Q.cx, k), cy: lerp(P.cy, Q.cy, k), A: lerp(P.A, Q.A, k), t: P.t.map((q, i) => [lerp(q[0], Q.t[i][0], k), lerp(q[1], Q.t[i][1], k)]), b: P.b.map((q, i) => lerp(q, Q.b[i], k)), ht: lerp(P.ht, Q.ht, k), k: lerp(P.k || 1, Q.k || 1, k) });
// ---------------------------------------------------------------- it turns itself over: down, up, round, and it's on its other end. from: 0 off its feet, 1 off its hands
const HGL_FL = 0.84, HGL_FK = [hglMk([[0.2, 0.2, 'io', { h: 58, ln: -9, f1a: 40, f1b: -14, f2a: -44, f2b: -22, ht: 16 }], [0.28, 0.08, 'in', { h: 84, ln: 4, f1a: 24, f1b: 58, f2a: -26, f2b: 60 }]]), hglMk([[0, 0, 'lin', { h: 64, f1a: 40, f1b: 38, f2a: -40, f2b: 40 }], [0.1, 0.1, 'out', { h: 54, f1a: 48, f1b: 26, f2a: -52, f2b: 22, ln: 4 }], [0.32, 0.22, 'io', HGL_ID]])];
function hglFlipAt(s, from) {
  const a = 0.28, b = 0.52, i0 = !!from; if (s <= a) return hglSil(hglTr(HGL_FK[0], s), i0); if (s >= b) return hglSil(hglTr(HGL_FK[1], s - b), !i0);
  const u = (s - a) / (b - a), P = hglSil(HGL_FK[0][2].q, i0), Q = hglSil(HGL_FK[1][1].q, !i0), A = lerp(P.A, Q.A + (Q.A < P.A ? 360 : 0), lerp(u, smooth(u), 0.4)), y = lerp(P.cy, Q.cy, u) - 30 * 4 * u * (1 - u), r = lerp(66, 46, Math.sin(Math.PI * u)), W = hglStar(0, y, A - (i0 ? 180 : 0), [r, r, r, r], null, [-0.4, 0.4, 0.4, -0.4], i0), k0 = 1 - smooth(clamp(u / 0.34, 0, 1)), k1 = smooth(clamp((u - 0.66) / 0.34, 0, 1));
  W.x = 0; W.gy = 0; W.t = W.t.map((q, i) => { const e = P.t[i], f = Q.t[i]; return [q[0] + (e[0] - q[0]) * k0 + (f[0] - q[0]) * k1, q[1] + (e[1] - q[1]) * k0 + (f[1] - q[1]) * k1]; }); W.b = W.b.map((q, i) => q + (P.b[i] - q) * k0 + (Q.b[i] - q) * k1); return W;
}
// ---------------------------------------------------------------- RUN THROUGH
// T: when it touches somebody, W: whom. It never puts anything on the floor in between: it goes over you on you. Out, it comes from its own side, and back, from the other one
const HGL_RA = [278, 548, 82, -188], HGL_RL = [2, 3, 1, 0], HGL_CH = 27;          // (which way up it is each time, which end of it, and how high up you it lands)
function hglRunS(u, W, G, tail) {
  const T = [0.98]; G.forEach(g => T.push(T[T.length - 1] + g)); const off = 0.42, land = T[3] + 0.54, N = [{ t: off, x: u.x - 34, gy: 0, h: 86, A: 24 }];
  W.forEach((g, i) => { const s = i < 2 ? 1 : -1, d = W[i ? i - 1 : 0] === g && i % 2 ? 43 : 39; N.push({ t: T[i], x: g.x + s * d, gy: g.y - u.y + 2, h: 81, A: HGL_RA[i], s, g }); }); N.push({ t: land, x: u.x, gy: 0, h: 70, A: -360 });
  N.forEach((n, i) => { const m = N[i + 1]; if (!m) return; const d = m.t - n.t, top = u.y + Math.min(n.gy, m.gy) - Math.max(n.h, m.h) - 84; n.rise = clamp(700 * d * d / 8, 16, Math.max(18, top)); if (i === 4) n.rise = Math.min(52, Math.max(18, top)); });
  return { k: 'run', T, D: land + tail, run: { N, off, land, K0: hglMk([[0.24, 0.24, 'io', { h: 64, ln: -20, g1x: 20, g2x: -13, f1a: -22, f1b: 44, f2a: -56, f2b: 10, ht: -8 }], [0.42, 0.17, 'in', { x: 34, h: 86, ln: 24, g1x: 2, g2x: -26, g2u: 3, f1a: 42, f1b: 56, f2a: 8, f2b: 70, ht: 10 }]]), K1: hglMk([[0, 0, 'lin', { h: 68, ln: 0, f1a: 30, f1b: 62, f2a: -34, f2b: 60 }], [0.12, 0.12, 'out', { h: 52, ln: 12, f1a: 44, f1b: 20, f2a: -52, f2b: 14, ht: 14 }], [0.42, 0.28, 'io', { h: HGL_HH, ln: 0, f1a: 22, f1b: 64, f2a: -40, f2b: 34, ht: -4 }], [0.72, 0.3, 'io', HGL_ID]]) },
    at(z, inv) {
      const R = this.run, N = R.N, u0 = u.x; if (z >= R.land) return hglSil(hglTr(R.K1, z - R.land), inv); if (z <= R.off) return hglSil(hglTr(R.K0, z), inv);
      let i = 0; while (i < N.length - 2 && z >= N[i + 1].t) i++; const n = N[i], m = N[i + 1], k = (z - n.t) / (m.t - n.t), A = lerp(n.A, m.A, hglSh(k, i === 0 || i === 4 ? 0.7 : 1.1)), y = -(lerp(n.h, m.h, k) + n.rise * 4 * k * (1 - k)), tk = Math.pow(Math.sin(Math.PI * k), 2), r0 = lerp(73, i === 2 ? 48 : i === 4 ? 78 : 58, tk), rad = [r0, r0, r0, r0], of = [0, 0, 0, 0]; if (i === 4) { of[0] = 26 * tk; of[1] = -32 * tk; of[2] = 32 * tk; of[3] = -26 * tk; }
      const X = lerp(n.x, m.x, k), gy = lerp(n.gy, m.gy, smooth(k)), lock = [0, 0, 0, 0], P = [];
      // the end that's going to land on somebody hangs back, and then it's there all at once. And off again
      for (let j = 0; j < 4; j++) { const q = N[j + 1], ds = Math.abs(z - T[j]), l = HGL_RL[j]; if (ds > 0.34) continue; const b = ds < 0.022 ? 1 : Math.pow(clamp(1 - (ds - 0.022) / 0.1, 0, 1), 1.7), f = smooth(clamp((0.34 - ds) / 0.16, 0, 1)); of[l] += (j < 2 ? -58 : 58) * f * (1 - b); rad[l] = lerp(rad[l], 80, f * (1 - b)); lock[l] = b; P[l] = [X - q.g.x, q.g.y - HGL_CH - u.y - gy]; }
      const O = hglStar(0, y, A, rad, of, [-0.5, 0.5, 0.5, -0.5], false); O.x = u0 - X; O.gy = gy; for (let l = 0; l < 4; l++) if (lock[l] > 0) O.t[l] = [lerp(O.t[l][0], P[l][0], lock[l]), lerp(O.t[l][1], P[l][1], lock[l])];
      let E = O; if (i === 0 && k < 0.24) { const B = hglSil(hglTr(R.K0, R.off), false); B.x = O.x; E = hglMix(Object.assign(B, { cy: O.cy, A: O.A }), O, smooth(k / 0.24)); } if (i === 4 && k > 0.72) { const B = hglSil(R.K1[1].q, false); E = hglMix(O, Object.assign(B, { x: O.x, gy: O.gy, cy: O.cy, A: O.A }), smooth((k - 0.72) / 0.28)); }
      if (inv) { E.t = hglSwap(E.t); E.b = hglSwap(E.b); E.A += 180; } return E;
    } };
}
// ---------------------------------------------------------------- GRAIN. fan: which way the edge of it's pointing (degrees, more is down), len: how long it is, 0 to 1
function hglGrainS(u, G, tail) {
  const T = [0.96, 0.96 + G], S = { k: 'gr', T, D: T[1] + 0.86 + tail, U0: 0.36, U1: 0.68, C1: T[1] + 0.2, C0: T[1] + 0.52 }, lo = { ln: 26, h: 60, f1a: 44, f1b: -34, f2a: -62, f2b: 34, g1x: 44, g2x: -30, x: 20, k1: 0.8, ht: 14 };
  const K = hglMk([[0.36, 0.36, 'io', { h: 82, ln: -4, f1a: 19, f1b: 4, f2a: 6, f2b: -13, e1: -1, e2: 1, ht: 22 }], [0.66, 0.28, 'out', { h: 89, ln: -10, f1a: 40, f1b: 62, f2a: -46, f2b: -12, g1x: 22, g2x: -20, e1: -0.3, ht: -2 }], [T[0] - 0.1, 0.18, 'io', { h: 80, ln: -20, f1a: 26, f1b: 68, f2a: -30, f2b: -30, g1x: 26, g1u: 8, ht: 4 }], [T[0] + 0.02, 0.12, 'snap', { h: 70, ln: 12, x: 16, f1a: 63, f1b: 6, f2a: -54, f2b: 20, g1x: 44, g1u: 0, g2x: -30, ht: 8 }], [T[0] + 0.13, 0.11, 'out', lo], [T[1] - 0.14, G - 0.3 > 0.08 ? 0.16 : 0.08, 'io', { ln: 31, h: 55, f1a: 34, f1b: -42, f2a: -66, f2b: 24 }], [T[1] + 0.02, 0.14, 'snap', { ln: 4, h: 76, f1a: 64, f1b: 12, f2a: -50, f2b: 0, g1x: 40 }], [T[1] + 0.14, 0.12, 'out', { ln: -12, h: 88, x: 8, f1a: 38, f1b: 64, f2a: -44, f2b: -16, g1x: 26, ht: -4 }], [T[1] + 0.52, 0.34, 'io', { ln: -3, h: 84, x: 0, f1a: 19, f1b: 4, f2a: 6, f2b: -13, e1: -1, e2: 1, g1x: 10, g2x: -12, ht: 22 }], [T[1] + 0.84, 0.3, 'io', HGL_ID]]);
  return Object.assign(S, { K, at: (z, inv) => hglSil(hglTr(K, z), inv) });
}
const HGL_FU = -31, HGL_FD = 33;
function hglFan(S, z) {
  const T = S.T, one = (t, a, b) => { const e = (z - t) / 0.1; return e <= -1 ? a : e >= 1 ? b : lerp(a, b, 0.5 + 0.5 * Math.sin(e * Math.PI / 2)); }, a = z < (T[0] + T[1]) / 2 ? one(T[0], HGL_FU, HGL_FD) : one(T[1], HGL_FD, HGL_FU), w0 = clamp((z - S.U0) / (S.U1 - S.U0), 0, 1), w1 = clamp((S.C0 - z) / (S.C0 - S.C1), 0, 1), len = easeOut(w0) * easeOut(w1); return { a: a + (1 - len) * 24, len, w: clamp(1 - Math.min(Math.abs(z - T[0]), Math.abs(z - T[1])) / 0.1, 0, 1), dn: z < (T[0] + T[1]) / 2 ? 1 : -1 };
}
// ---------------------------------------------------------------- NECK. go: the rope's on its way, has: it's got you, off: your feet leave the floor, T[0]: you're in the middle of it, out: you're out the back, T[1]: down
function hglNeckS(u, g, d, tail) {
  const T0 = 1.18, T = [T0, T0 + d], S = { k: 'nk', T, D: T[1] + 0.86 + tail, go: 0.4, has: 0.6, off: 0.8, out: T0 + 0.17, g, gx: g.x, gy: g.y };
  const K = hglMk([[0.28, 0.28, 'io', { h: 82, ln: -10, f1a: 54, f1b: 30, f2a: -56, f2b: 26, g1x: 18, g2x: -18, e1: -0.3, e2: 0.3, ht: -14 }], [0.42, 0.12, 'in', { h: 74, ln: -20, cx: 8, x: 8, f1a: 50, f1b: -8, f2a: -52, f2b: -6, g1x: 24, ht: 14 }], [0.6, 0.14, 'out', { ln: -22, cx: 12 }], [0.8, 0.18, 'io', { h: 68, ln: -31, cx: -10, x: 0, f1a: 44, f1b: 44, f2a: -40, f2b: 52, g1x: 28, g1u: 0, g2x: -22, ht: 4 }], [T0 - 0.04, 0.3, 'io', { h: 84, ln: 6, cx: 0, f1a: 34, f1b: 40, f2a: -36, f2b: 42, g1x: 16, g2x: -16, e1: -1, e2: 1, ht: 12 }], [T0 + 0.05, 0.08, 'out', { h: 76, ln: 0, f1a: 52, f1b: 6, f2a: -54, f2b: 8, ht: 26 }], [T0 + d * 0.46, d * 0.34, 'io', { h: 88, ln: -24, f1a: -6, f1b: 72, f2a: -46, f2b: 58, g1x: 14, g2x: -26, ht: -18 }], [T[1] - 0.02, 0.2, 'fall', { h: 56, ln: 34, cx: 10, x: 14, f1a: 64, f1b: 4, f2a: 40, f2b: 44, g1x: 42, g2x: -28, k1: 0.9, ht: 14 }], [T[1] + 0.2, 0.16, 'out', { h: 54, ln: 37, f1a: 58, f1b: -8, f2a: 46, f2b: 30 }], [T[1] + 0.78, 0.44, 'io', HGL_ID]]);
  return Object.assign(S, { K, at: (z, inv) => hglSil(hglTr(K, z), inv) });
}
// ---------------------------------------------------------------- TURNED OVER
// It goes and stands at the very front of the picture (HGL_FX, HGL_FY), where it's half as big again (HGL_K1), gets its hands under the bottom edge, and over it goes. th: how far over (degrees), about the line HGL_AX
const HGL_AX = 180, HGL_FC = 700, HGL_FX = 384, HGL_FY = 354, HGL_K1 = 1.5, hglBig = (W, k) => { W.cx *= k; W.cy *= k; W.t = W.t.map(q => [q[0] * k, q[1] * k]); W.k = k; return W; };
// where the bottom of the picture is on the screen when it's gone that far
const hglEdge = th => HGL_AX + 180 * Math.cos(th * HGL_RD) * HGL_FC / (HGL_FC - 180 * Math.sin(th * HGL_RD));
function hglTh(S, z) {
  const O = S.ov; if (z < O.h1) return 0; if (z < O.h2) { const k = (z - O.h1) / (O.h2 - O.h1); return 17 * (k < 0.56 ? easeOut(k / 0.56) : 1 - Math.pow((k - 0.56) / 0.44, 2)); } if (z < O.o0) return 0;
  if (z < O.o1) { const k = (z - O.o0) / (O.o1 - O.o0), a = 0.6; if (k < a) return 90 * lerp(k / a, Math.pow(k / a, 1.8), 0.6); const q = (k - a) / (1 - a); return 90 + 90 * (0.7 * q + 0.3 * q * q); }
  if (z < O.d0) return 180; if (z < O.d1) return 180 * (1 - Math.pow((z - O.d0) / (O.d1 - O.d0), 1.9)); return 0;
}
// upside down, the sea and the deck settle up against the top of the picture (sq: how much), so there's more sky under them than there was sea. y: a line of the place, how it was. Back: where that is now
const hglSq = (S, z) => { const O = S.ov, a = clamp((z - O.o1) / 0.5, 0, 1), b = clamp((z - O.sag) / (O.ct - O.sag), 0, 1), k = a >= 1 ? 1 : 1 - Math.pow(1 - a, 3) * Math.cos(a * 5); return k * (1 - smooth(b)); };
const hglMap = (S, z, y) => { const k = hglSq(S, z), c = 1 - 0.4 * k, o = 32 * k; return y >= 150 ? o + (AH - y) * c : o + 210 * c + 150 - y; };
function hglOverS(u, W, B) {
  const [g1, g2, hg] = B, T = [3.78, 3.78 + g1, 3.78 + g1 + g2], dry = T[2] + 0.46, jp = dry + 0.6, ct = jp + 0.3, d0 = ct + hg, d1 = d0 + 0.42, O = { h1: 0.98, h2: 1.44, o0: 1.62, o1: 2.34, pl: 2.7, dry, sag: dry + 0.28, jp, ct, d0, d1 }, S = { k: 'ov', T, D: d1 + 1.24, ov: O, W, sd: [1, -1, 1] }, X = u.x - HGL_FX, Y = HGL_FY - u.y, dn = { x: X, gy: Y, h: 34, ln: 56, cx: -14, g1x: 24, g2x: -26, fw: 0, f1a: 24, f1b: 22, f2a: 14, f2b: 20, k1: 0.95, k2: 0.6, e1: -0.6, e2: -0.4, ht: 4 }, st = { h: 87, ln: 0, cx: 0, g1x: 13, g2x: -14, up: 0, k1: 0.5, k2: 0.5, e1: -0.8, e2: 0.8 };
  const L = [[0.2, 0.2, 'io', { h: 62, ln: -14, f1a: -16, f1b: 34, f2a: -52, f2b: 2, g1x: 16, g2x: -14 }], [0.56, 0.34, 'lin', { x: X, gy: Y, h: 70, ln: 14, f1a: 48, f1b: 22, f2a: -40, f2b: 44, g1x: 22, g2x: -24 }, 26], [0.86, 0.24, 'io', dn], [0.98, 0.1, 'io', { h: 32 }], [1.24, 0.26, 'out', { h: 36, ln: 44, ht: -30 }], [1.44, 0.18, 'in', { h: 31, ln: 58, ht: 8 }], [1.62, 0.14, 'io', { h: 30, ln: 60 }], [1.84, 0.2, 'io', { h: 36, ln: 48, ht: -26 }], [2.08, 0.24, 'io', { h: 87, ln: -4, cx: 0, g1x: 20, g2x: -20, f1a: 20, f1b: 64, f2a: -8, f2b: 66, e1: -0.3, e2: -0.3, ht: -20 }], [2.32, 0.24, 'io', Object.assign({}, st, { f1a: 44, f1b: 38, f2a: -44, f2b: 38, ht: -12 })], [O.pl, 0.34, 'io', { f1a: 29, f1b: 60, f2a: -34, f2b: -16, ht: -4 }]];
  T.forEach((q, i) => { const s = S.sd[i] > 0, n = s ? 'f1' : 'f2', o = s ? 'f2' : 'f1', v = s ? 1 : -1, g = q - (i ? T[i - 1] : O.pl); L.push([q - 0.12, Math.min(0.3, g - 0.3), 'io', { [n + 'a']: v * 24, [n + 'b']: 20, [o + 'a']: -v * 42, [o + 'b']: 26, ln: -10 * v, h: 78, ht: 8 * v }], [q, 0.1, 'snap', { [n + 'a']: v * 39, [n + 'b']: 50, [o + 'a']: -v * 36, [o + 'b']: -12, ln: 7 * v, h: 87, ht: -6 * v }], [q + 0.16, 0.14, 'out', { [n + 'a']: v * 46, [n + 'b']: 38, ln: 12 * v }]); });
  L.push([dry + 0.1, 0.26, 'io', { f1a: 34, f1b: -14, f2a: -35, f2b: -12, ln: 0, h: 87, ht: -26 }], [jp - 0.04, 0.26, 'io', { h: 54, ln: 8, f1a: 30, f1b: -10, f2a: -34, f2b: -12, ht: -24 }], [jp, 0.04, 'in', { h: 87, ln: 0, f1a: 20, f1b: 66, f2a: -20, f2b: 66, ht: -20 }]);
  const K = hglMk(L), K2 = hglMk([[0, 0, 'lin', Object.assign({}, dn, { h: 33 })], [0.12, 0.12, 'out', { h: 28, ln: 62 }], [0.42, 0.18, 'io', { h: 52, ln: 0, cx: 0, f1a: 20, f1b: 0, f2a: -44, f2b: -6, e1: -0.8, e2: 0.8 }], [0.84, 0.42, 'lin', { x: 0, gy: 0, h: 66, ln: 0, g1x: 14, g2x: -16, f1a: 34, f1b: 52, f2a: -40, f2b: 44, ht: 0 }, 44], [1.16, 0.32, 'io', HGL_ID]]), sz = z => 1 + (HGL_K1 - 1) * smooth(clamp((z - 0.24) / 0.3, 0, 1)) * (1 - smooth(clamp((z - O.d1 - 0.44) / 0.38, 0, 1)));
  const wsh = (P, i, x, y, k) => { P.t[i] = [lerp(P.t[i][0], x, k), lerp(P.t[i][1], y, k)]; };
  return Object.assign(S, { K, K2, at(z) {
    const k = sz(z); if (z >= O.d1) { const P = hglBig(hglSil(hglTr(K2, z - O.d1), false), k), w = 1 - smooth(clamp((z - O.d1 - 0.1) / 0.16, 0, 1)); wsh(P, 0, 46, AH - 3 - HGL_FY, w); wsh(P, 3, 16, AH - 3 - HGL_FY, w); return P; }
    // up it goes, it gets hold of the edge that's at the top now, and down it all comes with it hanging on
    if (z >= O.jp) {
      const j = clamp((z - O.jp) / (O.ct - O.jp), 0, 1), e = z < O.d0 ? 0 : hglEdge(hglTh(S, z)), q = clamp((z - O.d0) / (O.d1 - O.d0), 0, 1), sw = z < O.ct ? 0 : 5 * Math.sin((z - O.ct) * 8) * Math.exp(-(z - O.ct) * 1.4) * (1 - q), P = hglBig(hglSil(hglTr(K, O.jp), false), k), y0 = HGL_FY + P.cy, l = smooth(clamp((q - 0.62) / 0.38, 0, 1)), yw = lerp(y0, Math.min(e + 103, HGL_FY - lerp(78, 49, l)), z < O.ct ? easeOut(j) : 1), cx = lerp(P.cx, sw, j) - 21 * l;
      P.cx = cx; P.cy = yw - HGL_FY; P.A = sw * 0.8 + 56 * l; P.ht = lerp(-24, 6, l); const g = smooth(j), F = [[lerp(cx + 20, 46, l), e - 3 * l + 2], [lerp(cx + 10, 36, l), Math.min(HGL_FY, yw + 120)], [lerp(cx - 12, -39, l), Math.min(HGL_FY, yw + 112)], [lerp(cx - 20, 16, l), e - 3 * l + 2]]; F.forEach((f, i) => wsh(P, i, f[0], f[1] - HGL_FY, i === 1 || i === 2 ? j : g)); P.b = [lerp(0.4, -0.6, l), 0.7, 0.55, lerp(-0.4, -0.5, l)]; return P;
    }
    const P = hglBig(hglSil(hglTr(K, z), false), k), th = hglTh(S, z);
    // its hands are on the edge as long as it can reach
    const on = z < 0.8 || z > O.o1 ? 0 : z < 0.92 ? smooth((z - 0.8) / 0.12) : 1 - smooth(clamp((th - 84) / 26, 0, 1)); if (on > 0) { const e = Math.max(HGL_FY - 236, th > 0 ? hglEdge(th) : AH) - HGL_FY - 3, w = smooth(clamp(th / 80, 0, 1)); wsh(P, 0, lerp(46, 27, w), e, on); wsh(P, 3, lerp(16, -21, w), e, on); } return P;
  } });
}
// upside down, where somebody is (their feet, and how far round, 180 is hanging there). They come loose when it's their turn, go round the hole, and into its hand. on: 1 while they're loose, fr: they're in front of it all
function hglDrag(S, u, g, z) {
  const O = S.ov, bx = g.x, by = hglMap(S, z, g.y), hit = i => { const W = S.H || (S.H = S.T.map(T => S.at(T))), w = W[i], q = w.t[S.sd[i] > 0 ? 0 : 3]; return [u.x - w.x - q[0] - S.sd[i] * 5, u.y + w.gy + q[1] - 6]; }, mine = S.T.map((T, i) => i).filter(i => S.W[i] === g); let A = null, i = mine.find(j => S.T[j] >= z), p = mine.filter(j => S.T[j] < z).pop();
  const T0 = i != null ? S.T[i] : 0, gap = i != null && p != null ? T0 - S.T[p] : 9, ap = Math.min(0.78, gap), chain = gap < 1.3;
  if (i != null && z > T0 - (chain ? gap : ap)) {          // on its way in
    const Q = hit(i), sd = S.sd[i], k = (z - T0 + (chain ? gap : ap)) / (chain ? gap : ap); if (chain) { const P = hit(p), a0 = S.sd[p] > 0 ? 180 : 0, a1 = a0 + (S.sd[p] === sd ? 360 : 180), a = lerp(a0, a1, lerp(k, smooth(k), 0.5)) * HGL_RD, r = Math.sin(Math.PI * k), X = HGL_FX, R = lerp(Math.abs(P[0] - X), Math.abs(Q[0] - X), k) + 46 * r; A = { x: X + Math.cos(a) * R, y: lerp(P[1], Q[1], k) - 26 * r + 16 * Math.sin(a) * r, r: 180 + (S.sd[p] === sd ? 720 : 360) * k, fr: Math.sin(a) >= 0 ? 1 : 0 }; }
    else { const e = k * k * (1.9 - 0.9 * k), P1 = [lerp(bx, HGL_FX, 0.42), by + 5], P2 = sd > 0 ? [HGL_FX - 120, Q[1] - 26] : [HGL_FX + 118, Q[1] - 40], f = 1 - e, w = [f * f * f, 3 * f * f * e, 3 * f * e * e, e * e * e]; A = { x: w[0] * bx + w[1] * P1[0] + w[2] * P2[0] + w[3] * Q[0], y: w[0] * by + w[1] * P1[1] + w[2] * P2[1] + w[3] * Q[1], r: 180 + 360 * Math.pow(clamp((k - 0.3) / 0.7, 0, 1), 1.5), fr: sd > 0 || k > 0.8 ? 1 : 0 }; }
    // (that was where the middle of them goes. Their feet are over that, or under it, or beside it)
    const m = clamp(chain ? 1 : (k - 0.1) / 0.5, 0, 1), a = A.r * HGL_RD; A.x += Math.sin(-a) * 24 * m; A.y += Math.cos(a) * 24 * m; A.on = 1; return A;
  }
  if (p != null && z - S.T[p] < 0.62) { const k = (z - S.T[p]) / 0.62, Q = hit(p), e = easeOut(k), y1 = Q[1] - 24; return { x: lerp(Q[0], bx, e), y: lerp(y1, by, e) + 34 * Math.sin(Math.PI * k) * (1 - 0.4 * k), r: 180 - 360 * (1 - Math.pow(1 - k, 2)) * (S.sd[p] > 0 ? 1 : -1) * 1, on: 1, fr: 1 }; }
  // hanging there. It swings a bit when it's all just gone over, and it's pulled at
  const s = z - O.o1, w = clamp((z - 3) / 0.8, 0, 1) * (1 - clamp((z - O.dry) / 0.3, 0, 1)); return { x: bx + 2 * w * Math.sin(z * 9 + g.y), y: by, r: 180 + 15 * Math.sin(s * 7 + g.x) * Math.exp(-Math.max(0, s) * 2.2) - 9 * w - 2.4 * Math.sin(z * 2.2 + g.y) * smooth(clamp(s, 0, 1)), on: 0, fr: 0 };
}
// ---------------------------------------------------------------- where it is s seconds in. Backward, it's asked from the other end
function hglAt(S, s) { const z = clamp(S.rev ? S.D - s : s, 0, S.D), W = S.at(z, !!S.rev); W.z = z; return W; }
// ---------------------------------------------------------------- the moves
const HGL_BT = { hglRun: [[0.46, 0.92, 0.66], [0.7, 1.12, 0.46], [0.56, 0.84, 0.86]], hglGrain: [0.62, 0.38, 0.86], hglNeck: [0.86, 1.12, 0.72], hglOver: [[0.6, 0.86, 0.34], [0.92, 0.58, 0.62], [0.54, 0.74, 0.16]] };
function hglSet(F, a, S, L, rev) {
  const u = a.actor; S.rev = !!rev; S.B = L; let Q = L.map(q => Object.assign({}, q, rev ? { T: S.D - q.T } : {})); Q = Q.map((q, i) => [q, i]).sort((p, q) => p[0].T - q[0].T || p[1] - q[1]).map(q => q[0]); const T = Q[Q.length - 1].T, h = Math.max(0.5, S.D - T + 0.06);
  sfkSet(F, a, [[0.1, 'on', 0.1]], Q.map(q => sfkB(a, q.T, q.g, Object.assign({}, q.d, { hglZ: rev ? S.D - q.T : q.T, hglR: !!rev }))), Object.assign(S, { P: [[0, u.x, 0]], fl: [[0, 1]], past: true, home: { at: 99, dur: 1 } })); mntEnd(a, [[0.05, 'on', 0], [h - 0.1, 'on', 0], [h + 0.1, 'idle', 0.2]], h + 0.12);
}
// the ones it did it to last time. Whoever's down since, it's for the one who's nearest to where they were
const hglWho = (F, L) => L.map(e => { const g = e.g; if (!g.down && !g.off) return g; const H = F.living('hero'); return H.slice().sort((p, q) => Math.hypot(p.x - e.x, p.y - e.y) - Math.hypot(q.x - e.x, q.y - e.y))[0] || g; }), hglNote = W => W.map(g => ({ g, x: g.x, y: g.y })), hglTail = F => [0, 0.14, 0.3][Math.floor(F.rng() * 3)];
function hglRunPlan(F, a, R) { const W = R ? hglWho(F, R.W) : jgWho(F, a, 4), G = R ? R.G : jgBeat(F, a, HGL_BT.hglRun), q = R ? R.q : hglTail(F), S = hglRunS(a.actor, W, G, 0.72 + q); S.rec = { id: 'hglRun', W: hglNote(W), G, q }; hglSet(F, a, S, W.map((g, i) => ({ T: S.T[i], g, d: { wt: i === 3 ? 10 : 8, str: i === 3 ? 0.6 : 0.42, big: true, hglK: i } })), !!R); }
function hglGrainPlan(F, a, R) { const G = R ? R.G : jgBeat(F, a, HGL_BT.hglGrain), q = R ? R.q : hglTail(F), S = hglGrainS(a.actor, G, q); S.rec = { id: 'hglGrain', W: [], G, q }; const H = F.living('hero'); hglSet(F, a, S, [0, 1].flatMap(i => H.map(g => ({ T: S.T[i], g, d: { wt: i ? 12 : 10, str: H.length > 1 ? 0.62 : 0.86, crash: true, big: true, ranged: true, hglK: i } }))), !!R); }
function hglNeckPlan(F, a, R) { const g = R ? hglWho(F, R.W)[0] : sfkOne(a), G = R ? R.G : jgBeat(F, a, HGL_BT.hglNeck), q = R ? R.q : hglTail(F), S = hglNeckS(a.actor, g, G, q); S.rec = { id: 'hglNeck', W: hglNote([g]), G, q }; hglSet(F, a, S, [0, 1].map(i => ({ T: S.T[i], g, d: { wt: i ? 14 : 10, str: i ? 1.0 : 0.78, big: true, hglK: i } })), !!R); }
function hglOverPlan(F, a) { const W = jgWho(F, a, 3), S = hglOverS(a.actor, W, jgBeat(F, a, HGL_BT.hglOver)); hglSet(F, a, S, W.map((g, i) => ({ T: S.T[i], g, d: { wt: 9, str: 0.5, big: true, hglK: i } })).concat(F.living('hero').map(g => ({ T: S.ov.d1, g, d: { wt: 18, str: 1.15, crash: true, big: true, ranged: true, hglF: true } }))), false); }
// and again, backward. (With nothing to go by, it works out what it would have done)
const HGL_PL = { hglRun: hglRunPlan, hglGrain: hglGrainPlan, hglNeck: hglNeckPlan }, hglBack = id => (F, a) => {
  const u = a.actor; let R = u.hglLast && u.hglLast.id === id && u.hglLast.W ? u.hglLast : null; if (!R) { const q = Object.assign({}, a, { id }); HGL_PL[id](F, q, null); R = q.sf.rec; } u.hglInv = true; HGL_PL[id](F, a, R);
};
const hglM = (name, prep, o) => Object.assign({ name, who: 'hourglass', ranged: true, delay: 1, camTall: 190, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o), HGL_ALL = { spread: 'row' };
Object.assign(MOVES, {
  hglRun: hglM('Run Through', (F, a) => hglRunPlan(F, a), RFE_ROW), hglGrain: hglM('Grain', (F, a) => hglGrainPlan(F, a), HGL_ALL), hglNeck: hglM('Neck', (F, a) => hglNeckPlan(F, a)), hglOver: hglM('Turned Over', hglOverPlan, Object.assign({ delay: 1.15 }, RFE_ROW)),
  hglRunR: hglM('Back Through', hglBack('hglRun'), RFE_ROW), hglGrainR: hglM('Against the Grain', hglBack('hglGrain'), HGL_ALL), hglNeckR: hglM('Out the Way It Came', hglBack('hglNeck')),
});
KITS.hourglass = { name: 'The Hourglass', art: 'hourglass', hp: 1640, stats: { str: 74, mag: 34, def: 17, res: 22, spd: 35, eva: 0 }, stagger: 40, weak: ['water'], resist: ['earth'], pickY: 96, moves: ['hglRun', 'hglGrain', 'hglNeck', 'hglOver', 'hglRunR', 'hglGrainR', 'hglNeckR'],
  ai: (F, u) => { if (u.hglInv && u.hglLast) return u.hglLast.id + 'R'; if ((u.hglN || 0) >= HGL_EVERY) return sfkSay(u, 'hglOver'); if (!u.mem.n) return sfkSay(u, 'hglRun'); return sfkPick(F, u, [['hglRun', 1.1], ['hglGrain', 1], ['hglNeck', 1]]); } };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (hglIs(u)) { u.hglN = def && def.hglN != null ? def.hglN : 0; u.hglInv = !!(def && def.hglLast); u.hglLast = def && def.hglLast ? { id: def.hglLast } : null; } return F; };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = en0.apply(this, arguments); if (a && hglIs(a.actor) && !a.actor.down) {
      const u = a.actor, back = /R$/.test(a.id); if (a.id === 'hglOver') { u.hglN = 0; u.hglInv = false; u.hglLast = null; } else if (back) { u.hglN = (u.hglN || 0) + 1; u.hglInv = false; u.hglLast = null; fightEmit(F, 'hglTurn', { unit: u, up: true }); } else if (a.sf && a.sf.rec && !u.broken) { u.hglN = (u.hglN || 0) + 1; u.hglInv = true; u.hglLast = a.sf.rec; fightEmit(F, 'hglTurn', { unit: u, up: false }); }
    }
    // broken on its hands: it comes down off them, and it's forgotten
    for (const u of F.units) if (hglIs(u) && u.broken && u.hglInv && !u.down) { u.hglInv = false; u.hglLast = null; fightEmit(F, 'hglLost', { unit: u }); }
    return r;
  };
}
{ const load = () => {
  sfkFights('hourglass', 'The Hourglass', { x: 500 }); for (const e of ['', 'Act']) if (FIGHTS['hourglass' + e]) FIGHTS['hourglass' + e] = Object.assign({}, FIGHTS['hourglass' + e], { field: 'fleet', act: 1, area: 6 }); if (FIGHTS.hourglassAct) { FIGHTS.hourglassBig = Object.assign({}, FIGHTS.hourglassAct, { hglN: HGL_EVERY }); FIGHTS.hourglassBack = Object.assign({}, FIGHTS.hourglassAct, { hglLast: 'hglRun', hglN: 1 }); }
  // broken on its hands is worth going for
  SFK_STAT.push((F, u, add) => { if (!hglIs(u) || u.down) return; if (u.hglInv) add('hglUp'); else add('hglDn'); }); SFK_AUTO.push((F, u, id, m, t) => (hglIs(t) && t.hglInv && !t.broken && t.stagMax && t.stag > t.stagMax * 0.5 ? 5 : 0));
  sfkGloss([
    { id: 'hglDn', name: 'On its feet', icon: 'hglDn', short: 'It does something new on its next turn, and then does it again backward.', full: 'The Hourglass does each of its moves twice. After the first time it turns over onto its hands, and on its next turn it does the same move backward: the last hit comes first, on the same people. Every fifth turn it does something bigger, and that one only happens once.' },
    { id: 'hglUp', name: 'On its hands', icon: 'hglUp', short: 'Its last move comes back on its next turn, last hit first, on the same people. Break it now to stop this.', full: 'The Hourglass has turned over. On its next turn it does its last move again backward: the last hit comes first, with the same waits in between, on the same people. Breaking it while it is on its hands makes it forget the move.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
