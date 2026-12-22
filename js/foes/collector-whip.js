'use strict';
// THE COLLECTOR WITH THE CHAIN WHIP (plan 45, 3.8; step 24): poses, how its moves look, effects, sounds, words. Their timings and
// the rule: collector2-moves.js. The tools: collector-kit.js.
// The chain is drawn in the world as a line of places, handle to tip. A move gives it shapes to go through (whShape), and it
// goes from one to the next hand end first, so every flick of his wrist runs down it and gets to the tip last.
{
  const S = { w: 9, wh: 0, gp: 4, ws: 1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  A('whLet', { ff: 12, fb: -10, drop: 2, lean: 2, tip: 10, rHx: 16, rHy: -36, wa: 46, lHx: 4, lHy: -30, face: 4 });
  A('whBack', { ff: 15, fb: -14, drop: 5, lean: -5, tip: 2, rHx: -20, rHy: -38, wa: 160, lHx: 18, lHy: -40, face: 4, tw: -0.8 });
  A('whUp', { ff: 17, fb: -14, drop: 3, lean: -8, tip: -4, rHx: -14, rHy: -64, wa: -136, lHx: 20, lHy: -42, face: 4, tw: -0.8, sho: 4 });
  A('whOver', { ff: 24, fb: -15, drop: 9, lean: 13, tip: 6, rHx: 18, rHy: -54, wa: -8, lHx: -5, lHy: -36, face: 1, tw: 1, sho: 2, cfl: 0.8 });
  A('whOverF', { ff: 24, fb: -15, drop: 11, lean: 15, tip: 8, rHx: 21, rHy: -40, wa: 30, lHx: -6, lHy: -34, face: 1, tw: 1, cfl: 0.6 });
  A('whLow', { ff: 22, fb: -15, drop: 13, lean: 9, tip: 12, rHx: 8, rHy: -24, wa: 62, lHx: 12, lHy: -38, face: 4, tw: 0.2 });
  A('whUnder', { ff: 23, fb: -15, drop: 8, lean: 4, tip: 0, rHx: 21, rHy: -42, wa: -24, lHx: -2, lHy: -36, face: 1, tw: 0.8, cfl: 0.5 });
  A('whUnderF', { ff: 22, fb: -14, drop: 4, lean: -3, tip: -6, rHx: 17, rHy: -60, wa: -62, lHx: -2, lHy: -32, face: 1, tw: 0.7, sho: 3 });
  A('whSide', { ff: 20, fb: -15, drop: 6, lean: -6, tip: 0, rHx: 2, rHy: -66, wa: -112, lHx: 19, lHy: -40, face: 4, tw: -0.3, sho: 4 });
  A('whAcross', { ff: 26, fb: -16, drop: 11, lean: 15, tip: 6, rHx: 19, rHy: -46, wa: 4, lHx: -8, lHy: -40, face: 1, tw: 1, cfl: 1 });
  A('whAcrossF', { ff: 26, fb: -16, drop: 12, lean: 14, tip: 8, rHx: 14, rHy: -34, wa: 64, lHx: -9, lHy: -42, face: 0, tw: 1, cfl: 0.7 });
  A('whDraw', { ff: 13, fb: -15, drop: 6, lean: -6, tip: 4, rHx: -14, rHy: -40, wa: 14, lHx: 20, lHy: -36, lfg: 0, face: 0, tw: -0.5 });
  A('whCoil', { ff: 11, fb: -10, drop: 1, lean: 1, tip: 12, rHx: 9, rHy: -36, wa: 20, lHx: 17, lHy: -32, face: 0 });
  // ---- Skipping Rope
  A('whLay', { ff: 18, fb: -13, drop: 9, lean: 9, tip: 12, rHx: 18, rHy: -28, wa: 36, lHx: 2, lHy: -32, face: 4 });
  A('whTurnU', { ff: 17, fb: -14, drop: 4, lean: -1, tip: 2, rHx: 18, rHy: -56, wa: -48, lHx: 4, lHy: -34, face: 4, sho: 2 });
  A('whTurnD', { ff: 20, fb: -14, drop: 12, lean: 12, tip: 10, rHx: 21, rHy: -26, wa: 40, lHx: -2, lHy: -34, face: 1, cfl: 0.4 });
  // ---- The Long Way
  A('whFeel', { ff: 15, fb: -12, drop: 4, lean: 3, tip: 16, rHx: 18, rHy: -35, wa: 22, lHx: 8, lHy: -32, face: 5 });
  A('whGrip', { ff: 22, fb: -14, drop: 8, lean: 7, tip: 6, rHx: 20, rHy: -40, wa: 4, lHx: 23, lHy: -39, lfg: 0, face: 4 });
  A('whGrip2', { ff: 24, fb: -12, drop: 11, lean: 1, tip: 6, rHx: 17, rHy: -40, wa: 2, lHx: 21, lHy: -39, lfg: 0, face: 1, sho: 3 });
  A('whHaul', { ff: 27, fb: -7, drop: 15, lean: -17, tip: 2, rHx: -8, rHy: -42, wa: 6, lHx: 8, lHy: -42, lfg: 0, face: 1, tw: -0.4, sho: 4, cfl: -0.4 });
  A('whHaulF', { ff: 26, fb: -9, drop: 12, lean: -15, tip: -4, rHx: -15, rHy: -50, wa: -22, lHx: 12, lHy: -34, face: 0, tw: -0.7, sho: 2 });
  // ---- Coil
  A('whWalk', { ff: 15, fb: -12, drop: 4, lean: -2, tip: 4, rHx: 19, rHy: -48, wa: -4, lHx: 7, lHy: -30, face: 4 });
  A('whWalkA', { ff: 20, fb: -10, drop: 8, lean: -10, tip: 4, rHx: 7, rHy: -48, wa: -2, lHx: 17, lHy: -44, lfg: 0, face: 1, sho: 2 });
  A('whWalkB', { ff: 20, fb: -10, drop: 8, lean: -10, tip: 4, rHx: 9, rHy: -38, wa: 4, lHx: 19, lHy: -38, lfg: 0, face: 1, sho: 2 });
}

// ---------------------------------------------------------------- the chain
const WH_N = 40, whHand = W => W.out(castAt(W.G.H, W.G.wa)(8));
// a smooth line of n + 1 places through C
function whSpl(C, n = WH_N) { const m = C.length - 1, P = []; for (let i = 0; i <= n; i++) { const g = i / n * m, j = Math.min(m - 1, Math.floor(g)), f = g - j, a = C[Math.max(0, j - 1)], b = C[j], c = C[j + 1], d = C[Math.min(m, j + 2)], h = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); P.push({ x: h('x'), y: h('y') }); } return P; }
// K: [{ t, d, w, f }]: from time t it goes into the shape f(C) (C: hand h, feet S, dir d, T), each part of it taking d seconds, the
// tip w seconds after the handle
function whShape(a, K, T) {
  const W = cqWhere(a, T), C = { h: whHand(W), S: W.S, d: View.dirOf(a.actor), T }, at = k => whSpl([C.h].concat(K[k].f(C))); let i = 0; while (i < K.length - 1 && T >= K[i + 1].t) i++;
  let B = at(i); if (!i || T >= K[i].t + K[i].d + K[i].w) return B; const A = at(i - 1), k = K[i]; return B.map((b, n) => { const u = smooth(clamp((T - k.t - k.w * n / WH_N) / k.d, 0, 1)), p = A[n]; return { x: lerp(p.x, b.x, u), y: lerp(p.y, b.y, u) }; });
}
// links along it: a ring seen flat, then one seen on its edge; the dart at the end of it. only(p): which of it to draw
function whChain(q, P, only, dart = true) {
  const I = CQ_R.steel, D = CQ_R.iron, st = 4; let s = 0, n = 0, nx = 0; for (let i = 0; i < P.length - 1; i++) {
    const A = P[i], B = P[i + 1], L = Math.hypot(B.x - A.x, B.y - A.y); if (L < 0.01) continue; const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L;
    while (nx <= s + L) { const f = (nx - s) / L, x = lerp(A.x, B.x, f), y = lerp(A.y, B.y, f); if (!only || only({ x, y, i: i + f })) { if (n % 2) { for (let k = -2; k <= 2; k++) { chPut(q, x + ux * k, y + uy * k + 1, D[0], 1, 1); chPut(q, x + ux * k, y + uy * k, I[1]); } chPut(q, x, y - (Math.abs(ux) > 0.5 ? 1 : 0), I[2]); } else { for (let k = -2; k <= 2; k++) for (const w of [-1.2, 1.2]) chPut(q, x + ux * k - uy * w, y + uy * k + ux * w, w * ux > 0 ? D[1] : I[Math.abs(k) < 2 ? 3 : 2]); chPut(q, x - ux * 2, y - uy * 2, I[2]); chPut(q, x + ux * 2, y + uy * 2, I[2]); } } n++; nx += st; }
    s += L;
  }
  const e = P[P.length - 1], b = P[P.length - 3]; if (dart && (!only || only(Object.assign({ i: P.length - 1 }, e)))) { const L = Math.hypot(e.x - b.x, e.y - b.y) || 1, ux = (e.x - b.x) / L, uy = (e.y - b.y) / L; for (let k = -1; k < 9; k += 0.7) { const w = k < 2 ? 1.4 + k * 0.5 : 2.4 * (1 - (k - 2) / 7); for (let m = -w; m <= w; m += 0.7) chPut(q, e.x + ux * k - uy * m, e.y + uy * k + ux * m, Math.abs(m) > w - 0.8 ? I[1] : m * ux < 0 ? I[3] : I[2]); } }
}
const whTip = (a, T) => { const M = CQ_MV[a.id], P = M.chain(a, T); return P ? P[P.length - 1] : cqWhere(a, T).S; };
const whMix = (A, B, f, dy = 0) => ({ x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f) + dy });
const WH = {
  pile: C => [{ x: C.S.x + C.d * 16, y: C.S.y - 8 }, { x: C.S.x + C.d * 32, y: C.S.y }, { x: C.S.x + C.d * 50, y: C.S.y + 5 }, { x: C.S.x + C.d * 34, y: C.S.y + 8 }, { x: C.S.x + C.d * 56, y: C.S.y + 9 }],
  back: C => [{ x: C.S.x - C.d * 18, y: C.S.y - 14 }, { x: C.S.x - C.d * 46, y: C.S.y - 1 }, { x: C.S.x - C.d * 84, y: C.S.y + 3 }, { x: C.S.x - C.d * 122, y: C.S.y - 1 }],
  up: C => [{ x: C.h.x - C.d * 24, y: C.h.y - 28 }, { x: C.h.x - C.d * 66, y: C.h.y - 32 }, { x: C.h.x - C.d * 112, y: C.h.y - 4 }, { x: C.h.x - C.d * 138, y: C.h.y + 30 }],
  hand: C => [0.4, 1.7, 3, 4.2, 5.4, 6.7, 8].map((g, i) => ({ x: C.h.x + 5 * Math.sin(g), y: C.h.y + 7 - 7 * Math.cos(g) })),
  low: u => C => [{ x: C.S.x + C.d * 22, y: C.S.y - 6 }, whMix(C.S, u, 0.34, 2), whMix(C.S, u, 0.6, 5), { x: u.x - C.d * 30, y: u.y + 3 }],
};
// home again: along the road to his feet, then up into his hand
const whHome = (E, t = 0.24) => [{ t: E + t, d: 0.24, w: 0.1, f: WH.pile }, { t: E + t + 0.36, d: 0.22, w: 0.06, f: WH.hand }];
const whGone = (a, T, E, t = 0.94) => T < a.t0 + 0.14 || T > E.L + t;

// ---------------------------------------------------------------- effects
// the air cracked where the tip snapped: hairlines running out of one place, each with a kink or two, white then teal
FX_KINDS.cqSnap = (q, e, u, dt) => { const G = CQ_R.teal; for (let i = 0; i < (e.n || 9); i++) { const z = j => hash2(i, j, e.seed); let a = i / (e.n || 9) * TAU + z(1) * 0.7, x = e.x, y = e.y; const L = e.r * (0.5 + 0.8 * z(2)), go = L * easeOut(clamp(dt / 0.07, 0, 1)), cut = L * clamp((dt - 0.1) / (e.life - 0.1), 0, 1); for (let s = 0, k = 0; s < go; s += 0.9) { if (s > (k + 1) * L * 0.3) { k++; a += (z(3 + k) - 0.5) * 1.8; } x += Math.cos(a) * 0.9; y += Math.sin(a) * 0.9; if (s < cut) continue; chPut(q, x, y, dt < 0.07 ? '#ffffff' : G[s < L * 0.4 ? 3 : 2]); if (s < L * 0.25 && dt < 0.12) chPut(q, x, y + 1, '#ffffff'); } } if (dt < 0.1) for (let m = -4; m <= 4; m++) for (let k = -4; k <= 4; k++) if (Math.abs(m) + Math.abs(k) < 5) chPut(q, e.x + m, e.y + k, '#ffffff'); };
// Coil let go: the whole of it goes out at once. Teal rings lying round them open up, turning, and break into hairlines as they go
FX_KINDS.cqUncoil = (q, e, u, dt) => {
  const G = CQ_R.teal; for (let j = 0; j < 5; j++) { const s = dt - 0.03 * j; if (s < 0) continue; const k = clamp(s / (e.life * 0.75), 0, 1), R = (20 + (e.r - 14 * j) * easeOut(k)), y0 = e.y - 10 - 9 * j - 22 * k * j * 0.4, w = (5.5 - 0.6 * j) * (1 - k), tw = s * 13 + j * 1.3; if (w < 0.4) continue; for (let a = 0; a < TAU; a += 0.7 / R) { const g = ((a - tw) % TAU + TAU) % TAU / TAU; if (g > 0.86 - 0.5 * k) continue; const W = w * (0.3 + 0.7 * Math.pow(1 - g, 0.6)), x = e.x + Math.cos(a) * R, y = y0 + Math.sin(a) * R * 0.34; if (k > 0.5 && hash2(Math.round(a * 30), j, e.seed) < (k - 0.5) * 2) continue; for (let m = 0; m < W; m += 0.8) chPut(q, x, y - m, m < W * 0.35 && k < 0.5 ? '#ffffff' : Math.sin(a) < 0 ? G[1] : G[m < W * 0.7 ? 3 : 2]); } }
  if (dt < 0.5) for (let i = 0; i < 18; i++) { const z = j => hash2(i, j, e.seed + 4), a = i / 18 * TAU + z(1) * 0.3, s = easeOut(clamp(dt / 0.3, 0, 1)), L = (18 + 34 * z(2)) * (1 - dt / 0.5), r = 18 + (e.r + 30) * s * (0.5 + 0.6 * z(3)); for (let k = 0; k < L; k++) chPut(q, e.x + Math.cos(a) * (r - k), e.y - 20 + Math.sin(a) * (r - k) * 0.42, k < L * 0.35 ? '#ffffff' : G[k < L * 0.7 ? 3 : 2]); }
};
function whHit(X, b, i, big, c = X.hit(b, 28), o = {}) { const L = b.L; if (!c || !X.live(b) || !X.due('h' + i, L)) return; X.play('cqCrackS', L, { n: i, big }); X.kind('cqSnap', { x: c.x, y: c.y, r: big ? 46 : 30, n: big ? 12 : 8, t0: L, life: big ? 0.5 : 0.36 }); X.sparks(c, L, big ? 14 : 8, o.dy == null ? -0.2 : o.dy); if (big) X.dust(c.x, c.fy, L, 5, X.dir); X.shake(L, big ? 4 : 2.4, big ? 0.2 : 0.12); X.light(c.x, c.y, big ? 100 : 70, L, 0.2, 0.42, [200, 255, 246]); }
// the silk off the end of it
const whSilk = (X, k, t0, T1, o) => { if (X.due('ws' + k, t0)) X.kind('cqSilk', Object.assign({ at: T => whTip(X.a, T), t0, T1, w: 6, tail: 0.3, fall: 12, life: T1 - t0 + 0.8, seed: X.sd(k + 5) }, o)); };
// a chain lying on the road sends up grit where it drags: every so often, at its tip
const whGrit = (X, k, t0, T1) => { for (let T = t0, i = 0; T < T1; T += 0.09, i++) if (X.due('wg' + k + i, T)) { const p = whTip(X.a, T); if (p.y > X.gy - 60) X.rocks(p.x, Math.max(p.y, 0), 1, 34, T); } };
const whWorld = (M, q, D, near) => { if (near !== true) return; const P = M.chain(D.a, D.T); if (P) whChain(q, P); };

// ---------------------------------------------------------------- the moves
const whCoilOn = (a, T) => { const B = cqReal(a); return { coil: whGone(a, T, B[B.length - 1]) }; };
cqMove('cqCracks', {
  chain(a, T) {
    const B = cqReal(a), E = B[B.length - 1], u = cqTg(a, B[0]), c = { x: u.x, y: u.y - 28 }, d = View.dirOf(a.actor), t0 = a.t0; if (whGone(a, T, E)) return null;
    const K = [{ t: t0, d: 0.01, w: 0, f: WH.hand }, { t: t0 + 0.14, d: 0.2, w: 0.06, f: WH.pile }, { t: t0 + 0.42, d: 0.2, w: 0.08, f: WH.back }, { t: t0 + 0.74, d: 0.16, w: 0.14, f: WH.up }], L = B[0].L;
    K.push({ t: L - 0.24, d: 0.12, w: 0.12, f: C => [whMix(C.h, c, 0.3, -46), whMix(C.h, c, 0.7, -34), c] }, { t: L + 0.03, d: 0.11, w: 0.05, f: C => [whMix(C.h, c, 0.3, -4), whMix(C.h, c, 0.56, -54), whMix(C.h, c, 0.74, -44)] }, { t: L + 0.2, d: 0.14, w: 0.04, f: WH.low(u) });
    if (B[1]) { const M = B[1].L; K.push({ t: M - 0.21, d: 0.1, w: 0.11, f: C => [whMix(C.S, u, 0.36, 2), whMix(C.S, u, 0.78, 3), { x: c.x - d * 7, y: c.y + 10 }, { x: c.x - d * 1, y: c.y - 12 }] }, { t: M + 0.03, d: 0.1, w: 0.05, f: C => [whMix(C.h, c, 0.3, -38), whMix(C.h, c, 0.5, -84), whMix(C.h, c, 0.62, -58)] }); }
    if (B[2]) { const M = B[2].L; K.push({ t: M - 0.22, d: 0.11, w: 0.11, f: C => [whMix(C.h, c, 0.34, -44), whMix(C.h, c, 0.84, -50), { x: c.x + d * 26, y: c.y - 30 }, { x: c.x + d * 20, y: c.y - 4 }, c] }, { t: M + 0.04, d: 0.13, w: 0.05, f: C => [whMix(C.h, c, 0.3, 14), whMix(C.h, c, 0.62, 40), { x: c.x - d * 16, y: u.y + 8 }] }); }
    return whShape(a, K.concat(whHome(E.L)), T);
  },
  body: whCoilOn, world(q, D, near) { whWorld(this, q, D, near); },
  fx(X) { const { B } = X, t = X.T0; X.say('p', t + 0.26, 'cqPour'); X.say('b', t + 0.46, 'cqRattle', { n: 1 }); X.say('u', t + 0.76, 'cqRattle', { n: 2 }); B.forEach((b, i) => { X.say('w' + i, b.L - 0.22, 'cqLash', { n: i }); whSilk(X, i, b.L - 0.2, b.L + 0.12); if (i === 1) { const L = b.L - 0.16; for (let k = 0; k < 5; k++) if (X.due('gr' + k, L + 0.025 * k)) { const u = X.tg(b), s = X.at(L), p = whMix(s, u, 0.25 + 0.14 * k); X.dust(p.x, p.y + 2, L + 0.025 * k, 2); X.rocks(p.x, p.y + 2, 1, 50, L + 0.025 * k); } } whHit(X, b, i, i === 2); }); X.say('h', X.E.L + 0.26, 'cqRattle', { n: 0 }); X.say('h2', X.E.L + 0.62, 'cqPour', { n: 1 }); },
});
// ---- Skipping Rope
cqMove('cqJump', {
  chain(a, T) {
    const B = cqReal(a), E = B[B.length - 1], d = View.dirOf(a.actor), t0 = a.t0; if (whGone(a, T, E)) return null; const L0 = B[0].L, lay = u => C => [{ x: C.S.x + d * 30, y: C.S.y - 3 }, whMix(C.S, u, 0.34, 5), whMix(C.S, u, 0.64, -2), whMix(C.S, u, 0.9, 3), { x: u.x + d * 34, y: u.y + 1 }], u0 = cqTg(a, B[0]);
    const K = [{ t: t0, d: 0.01, w: 0, f: WH.hand }, { t: t0 + 0.14, d: 0.2, w: 0.06, f: WH.pile }, { t: t0 + 0.38, d: 0.16, w: 0.06, f: WH.back }, { t: t0 + 0.62, d: 0.14, w: 0.14, f: lay(u0) }]; B.forEach((b, i) => { if (i) K.push({ t: B[i - 1].L + 0.06, d: 0.1, w: 0.1, f: lay(cqTg(a, b)) }); });
    const P = whShape(a, K.concat(whHome(E.L)), T); for (const b of B) { const s = (T - b.L + 0.25) / 0.25; if (s < 0 || s > 1.5) continue; const u = cqTg(a, b), n = P.length, g = s * 0.86, h = 46 * (0.55 + 0.45 * Math.min(1, s)) * (s > 1 ? 1 - (s - 1) / 0.5 : 1); P.forEach((p, i) => { const f = i / (n - 1), k = Math.exp(-Math.pow((f - g) / 0.1, 2)); p.y -= h * k; }); } return P;
  },
  body: whCoilOn, world(q, D, near) { whWorld(this, q, D, near); },
  // in time: up and over it. Too late: their feet go from under them
  drag(a, T, u) { for (const b of cqReal(a)) { if (cqTg(a, b) !== u || T < b.L || T > b.L + 0.44 || !b.grade) continue; const k = (T - b.L) / 0.44; return cqGood(b) ? { x: u.x, y: u.y, up: 30 * 4 * k * (1 - k) } : { x: u.x, y: u.y, up: 17 * 4 * k * (1 - k), roll: -26 * Math.sin(k * Math.PI), pose: 'hurt' }; } return null; },
  fx(X) { const { B, a } = X, t = X.T0; X.say('p', t + 0.26, 'cqPour'); X.say('b', t + 0.46, 'cqRattle', { n: 1 }); X.say('l', t + 0.84, 'cqSlapD'); if (X.due('ld', t + 0.84)) { const u = X.tg(B[0]), s = X.at(t + 0.8); for (let k = 1; k < 7; k++) { const p = whMix(s, u, k / 6); X.dust(p.x, p.y + 2, t + 0.8 + 0.015 * k, 3); } X.shake(t + 0.84, 2, 0.12, true); } B.forEach((b, i) => { const L = b.L, u = X.tg(b); X.say('w' + i, L - 0.26, 'cqWaveS', { n: i }); for (let k = 0; k < 6; k++) { const T = L - 0.2 + 0.035 * k; if (X.due('wv' + i + k, T)) { const p = whMix(X.at(T), u, 0.22 + 0.15 * k); X.dust(p.x, p.y + 2, T, 3); X.rocks(p.x, p.y + 2, 2, 66, T); } } const c = X.hit(b, 8); whHit(X, b, i, b === B[B.length - 1], c, { dy: -0.9 }); if (c && X.due('rg' + i, L)) X.ring(c.x, c.fy, 30, L); }); X.say('h', X.E.L + 0.26, 'cqRattle', { n: 0 }); X.say('h2', X.E.L + 0.62, 'cqPour', { n: 1 }); },
});
// ---- The Long Way
cqMove('cqWay', {
  chain(a, T) {
    const B = cqReal(a), E = B[B.length - 1], d = View.dirOf(a.actor), t0 = a.t0; if (whGone(a, T, E)) return null; const u = cqTg(a, B[0]), c = { x: u.x, y: u.y - 30 }, fx = u.x + d * 66, L = B[0].L, side = u.y > 300 ? -1 : 1, road = C => [{ x: C.S.x + d * 28, y: C.S.y - 2 }, whMix(C.S, u, 0.55, 12 * side), { x: u.x - d * 14, y: u.y + 19 * side }, { x: u.x + d * 30, y: u.y + 16 * side }];
    const K = [{ t: t0, d: 0.01, w: 0, f: WH.hand }, { t: t0 + 0.14, d: 0.2, w: 0.06, f: WH.pile }, { t: t0 + 0.38, d: 0.14, w: 0.06, f: WH.back }, { t: t0 + 0.6, d: 0.16, w: 0.16, f: C => [whMix(C.h, { x: fx, y: u.y - 40 }, 0.35, -54), whMix(C.h, { x: fx, y: u.y - 40 }, 0.75, -44), { x: fx, y: u.y - 34 }] }, { t: t0 + 0.94, d: 0.2, w: 0.1, f: C => road(C).concat([{ x: u.x + d * 62, y: u.y + 10 * side }, { x: fx + d * 12, y: u.y + 3 }]) }, { t: t0 + 1.3, d: 0.36, w: 0.04, f: C => road(C).concat([{ x: u.x + d * 56, y: u.y + 6 * side }, { x: u.x + d * 38, y: u.y - 2 }]) }];
    K.push({ t: L - 0.24, d: 0.12, w: 0.12, f: C => road(C).concat([{ x: u.x + d * 50, y: u.y - 8 }, { x: u.x + d * 34, y: u.y - 54 }, { x: c.x + d * 10, y: c.y - 20 }, c]) });
    if (B[1]) { const M = B[1].L; K.push({ t: L + 0.05, d: 0.14, w: 0.06, f: C => road(C).concat([{ x: u.x + d * 52, y: u.y - 6 }, { x: u.x + d * 44, y: u.y - 46 }, { x: u.x + d * 26, y: u.y - 54 }]) }, { t: M - 0.36, d: 0.16, w: 0.04, f: C => [whMix(C.h, u, 0.3, -2), whMix(C.h, u, 0.62, 4), { x: u.x - d * 4, y: u.y - 6 + 8 * side }, { x: u.x + d * 34, y: u.y - 14 }, { x: u.x + d * 46, y: u.y - 34 }] }, { t: M - 0.12, d: 0.1, w: 0.02, f: C => [whMix(C.h, c, 0.35, 0), whMix(C.h, c, 0.7, 1), c] }, { t: M + 0.02, d: 0.12, w: 0.03, f: C => [whMix(C.h, c, 0.16, 12), whMix(C.h, c, 0.34, -16), whMix(C.h, c, 0.42, -50)] }); }
    return whShape(a, K.concat(whHome(E.L)), T);
  },
  body: whCoilOn, world(q, D, near) { const P = near === false ? null : this.chain(D.a, D.T); if (near === true && P) whChain(q, P); },
  drag(a, T, u) { const M = cqReal(a)[1]; if (!M || cqTg(a, M) !== u || T < M.L || T > M.L + 0.7) return null; const s = T - M.L, k = cqGood(M) ? 7 : 17; return { x: u.x - View.dirOf(a.actor) * k * (s < 0.14 ? easeOut(s / 0.14) : 1 - smooth(clamp((s - 0.3) / 0.4, 0, 1))), y: u.y }; },
  fx(X) { const { B, a } = X, t = X.T0, L = B[0].L; X.say('p', t + 0.26, 'cqPour'); X.say('b', t + 0.42, 'cqRattle', { n: 1 }); X.say('o', t + 0.62, 'cqLash', { n: 0 }); whSilk(X, 1, t + 0.62, t + 0.96); X.say('ld', t + 1.16, 'cqSlapD', { n: 1 }); if (X.due('ldd', t + 1.16)) { const p = whTip(a, t + 1.2); X.dust(p.x, p.y, t + 1.16, 5); X.rocks(p.x, p.y, 4, 60, t + 1.16); } for (let i = 0; i < 4; i++) X.say('sc' + i, t + 1.3 + 0.16 * i, 'cqDragS', { n: i }); whGrit(X, 1, t + 1.3, L - 0.25); X.say('w0', L - 0.22, 'cqLash', { n: 1 }); whSilk(X, 2, L - 0.2, L + 0.12); whHit(X, B[0], 0, false, X.hit(B[0], 36)); if (!B[1]) return; const M = B[1].L; X.say('tt', M - 0.3, 'cqCreak', { n: 3 }); X.say('w1', M - 0.14, 'cqLash', { n: 2 }); whSilk(X, 3, M - 0.14, M + 0.2, { w: 8 }); whHit(X, B[1], 1, true); X.say('h', M + 0.26, 'cqRattle', { n: 0 }); X.say('h2', M + 0.62, 'cqPour', { n: 1 }); },
});
// ---- Coil: round all of them. Everything about it goes by one number, how far round it is (turns)
function coilRun(a) {
  const R = cqReal(a), d = View.dirOf(a.actor), P = R.filter(b => b.def.cq === 'lap'), Z = a.blows.filter(b => b.def.cq === 'undone'), all = Z.length ? Z.map(b => cqTg(a, b)) : [cqTg(a, a.blows[0])], H = { x: a.actor.x, y: a.actor.y }, m = all.reduce((s, u) => ({ x: s.x + u.x / all.length, y: s.y + u.y / all.length }), { x: 0, y: 0 }); m.x += d * -10; m.y = clamp(m.y, 276, 300);
  const t0 = a.t0 + 0.94, e = P[P.length - 1].L, L = Z.length && R.includes(Z[0]) ? Z[0].L : 0, w0 = a.t0 + 1.5, w1 = e + 0.2; return { R, d, P, Z, all, m, H, t0, e, L, end: L || e + 0.5, w0, w1 };
}
const coilWalk = (V, T) => { const k = clamp((T - V.w0) / (V.w1 - V.w0), 0, 1), an = TAU * smooth(k) * 0.4 + TAU * k * 0.6; return { x: V.m.x - V.d * Math.cos(an) * 124, y: V.m.y - Math.sin(an) * 40, an }; };
const coilR = (V, T) => lerp(112, 27, smooth(clamp((T - V.w0 - 0.1) / (V.e - V.w0 - 0.1), 0, 1)));
cqMove('cqCoil', {
  path(a, H) { const V = coilRun(a), s = coilWalk(V, 0), K = [[a.t0 + 0.2, H], [V.w0 - 0.3, s]]; for (let T = V.w0; T <= V.w1; T += 0.03) { const p = coilWalk(V, T); K.push([T, { x: p.x, y: p.y }]); } K.push([V.w1, s]); if (V.L) { const b = { x: s.x - V.d * 20, y: s.y }; K.push([V.L - 0.62, s], [V.L - 0.3, b], [V.L + 0.9, b], [V.L + 1.8, H]); } else K.push([V.end + 0.6, s], [V.end + 1.5, H]); return K; },
  flip(a, T) { const V = coilRun(a), p = coilWalk(V, T); return T > V.w0 && T < V.w1 && (p.x - V.m.x) * V.d > 0; },
  body(a, T) { const V = coilRun(a); return { coil: whGone(a, T, { L: V.end }, 1.3) }; },
  chain(a, T) {
    const V = coilRun(a), d = V.d; if (whGone(a, T, { L: V.end }, 1.3)) return null; const K = [{ t: a.t0, d: 0.01, w: 0, f: WH.hand }, { t: a.t0 + 0.14, d: 0.2, w: 0.06, f: WH.pile }, { t: a.t0 + 0.38, d: 0.16, w: 0.06, f: WH.back }, { t: a.t0 + 0.66, d: 0.14, w: 0.12, f: WH.up }]; if (T < V.t0) return whShape(a, K, T); if (T > V.end + 0.12) return whShape(a, [{ t: 0, d: 0.01, w: 0, f: C => [{ x: C.h.x + d * 40, y: C.h.y - 46 }, { x: C.h.x + d * 10, y: C.h.y - 78 }, { x: C.h.x - d * 60, y: C.h.y - 66 }, { x: C.h.x - d * 118, y: C.h.y - 30 }] }, { t: V.end + 0.34, d: 0.26, w: 0.12, f: WH.back }, { t: V.end + 0.74, d: 0.2, w: 0.1, f: WH.pile }, { t: V.end + 1.06, d: 0.2, w: 0.04, f: WH.hand }], T);
    const C = whHand(cqWhere(a, T)), n = T < V.w0 ? 1.12 * smooth(clamp((T - V.t0) / 0.46, 0, 1)) : lerp(1.12, 4.6, clamp((T - V.w0) / (V.e - V.w0), 0, 1)), off = T > V.end ? (T - V.end) / 0.12 : 0, N = n * (1 - off), r = coilR(V, T) + 130 * off, an0 = Math.atan2((C.y + 40 - V.m.y) / 0.34, C.x - V.m.x), P = [C], st = Math.max(10, Math.ceil(N * 34)), tl = clamp((T - V.w0) / (V.e - V.w0), 0, 1);
    for (let i = 0; i <= st; i++) { const f = i / st, g = f * N, an = an0 - d * 0.5 - d * g * TAU * -1, R = r * (1 + 0.16 * Math.max(0, 1 - g * 3)), hgt = 34 - 22 * (N > 0.1 ? g / Math.max(1, N) : 0) + 3 * Math.sin(g * 9) + (T < V.w0 + 0.2 ? 18 * Math.sin(Math.min(1, f) * Math.PI) : 0); P.push({ x: V.m.x + Math.cos(an) * R, y: V.m.y + Math.sin(an) * R * 0.34 - hgt, b: Math.sin(an) < 0 }); }
    return P;
  },
  // behind them and before them
  floor(q, D) { const P = this.chain(D.a, D.T); if (P && P.some(p => p.b != null)) whChain(q, P, p => { const k = P[Math.round(p.i)]; return k && k.b; }, false); },
  world(q, D, near) { if (near !== true) return; const P = this.chain(D.a, D.T); if (!P) return; if (P.some(p => p.b != null)) whChain(q, P, p => { const k = P[Math.round(p.i)]; return !(k && k.b); }, false); else whChain(q, P); },
  drag(a, T, u) {
    const V = coilRun(a), i = V.all.indexOf(u); if (i < 0 || T < V.w0) return null; const n = V.all.length, an = [0, 2.3, 4.3, 3.4][i] || 0, o = n > 1 ? { x: V.m.x - V.d * Math.cos(an) * 12, y: V.m.y + Math.sin(an) * 5 } : V.m, k = smooth(clamp((T - V.w0 - 0.2) / (V.P[Math.min(2, V.P.length - 1)].L - V.w0 - 0.2), 0, 1)); let sh = 0; for (const b of V.P) if (cqTg(a, b) === u && T >= b.L && T < b.L + 0.2) sh = 3 * Math.sin((T - b.L) * 60) * (1 - (T - b.L) / 0.2);
    const A = { x: lerp(u.x, o.x, k) + sh, y: lerp(u.y, o.y, k), up: 0, pose: k > 0.1 && k < 1 ? 'braced' : null }; if (T < V.end) return A; const b = V.Z.find(b => cqTg(a, b) === u), s = (T - V.end) / 0.56; if (s >= 1) return null; return Object.assign(cqThrown(A, { x: u.x, y: u.y, up: 0, roll: V.L ? (Math.cos(an) > 0 ? 360 : -360) : 0 }, V.end, V.end + 0.56, T, V.L ? 46 : 10), { pose: V.L && !(b && cqGood(b)) ? 'hurt' : null });
  },
  fx(X) {
    const { a, d, T0 } = X, V = coilRun(a), m = V.m; X.say('p', T0 + 0.26, 'cqPour'); X.say('b', T0 + 0.42, 'cqRattle', { n: 1 }); X.say('o', V.t0, 'cqLash', { n: 0 }); X.say('o2', V.t0 + 0.2, 'cqLash', { n: 3 }); X.say('ld', V.w0 - 0.06, 'cqSlapD'); if (X.due('ldd', V.w0 - 0.06)) for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; X.dust(m.x + Math.cos(an) * 112, m.y + Math.sin(an) * 38, V.w0 - 0.06, 2); }
    for (let i = 0, T = V.w0; T < V.end - 0.2; i++, T += 0.2) { X.say('rn' + i, T, 'cqRun', { n: i }); if (X.due('gr' + i, T)) { const r = coilR(V, T), an = i * 2.1; X.rocks(m.x + Math.cos(an) * r, m.y + Math.sin(an) * r * 0.34, 2, 40, T); X.dust(m.x + Math.cos(an) * r, m.y + Math.sin(an) * r * 0.34, T, 2); } }
    V.P.forEach((b, i) => { const L = b.L, c = X.hit(b, 26); if (!c || !X.live(b) || !X.due('h' + i, L)) return; X.play('cqGrindS', L, { n: i }); for (const k of [0, 0.05, 0.1]) X.sparks({ x: c.x - X.dir * (6 - 70 * k), y: c.y + (i % 2 ? 6 : -4) }, L + k, 8, -0.5, { dx: i % 2 ? -1 : 1, speed: 210 }); X.kind('cqSnap', { x: c.x - X.dir * 5, y: c.y, r: 18, n: 5, t0: L, life: 0.26 }); X.shake(L, 2.4, 0.16); X.light(c.x, c.y, 80, L, 0.24, 0.4, [200, 255, 246]); });
    if (!V.L) return; const L = V.L; X.say('st', L - 0.6, 'cqCreak', { n: 2 }); X.say('st2', L - 0.34, 'cqCreak', { n: 4 }); X.say('wh', L - 0.12, 'cqLash', { n: 2 });
    if (X.due('un', L)) { X.play('cqUncoilS', L); X.kind('cqUncoil', { x: m.x, y: m.y, r: 150, t0: L, life: 0.95 }); X.kind('cqSnap', { x: m.x, y: m.y - 28, r: 92, n: 18, t0: L, life: 0.6 }); X.ring(m.x, m.y, 130, L); X.rocks(m.x, m.y, 18, 150, L); X.crack(m.x - X.dir * 6, m.y + 2, 60, L, { n: 5 }); X.crack(m.x + X.dir * 6, m.y + 2, -60, L, { n: 5 }); X.sparks({ x: m.x, y: m.y - 26 }, L, 30, -0.5); X.dust(m.x, m.y, L, 9); X.shake(L, 8, 0.42); X.light(m.x, m.y - 26, 210, L, 0.42, 0.6, [196, 255, 244]); }
    V.all.forEach((u, i) => { const T = L + 0.56; if (X.due('dn' + i, T)) { X.dust(u.x, u.y, T, 5); X.play('cqCloth', T); } }); whSilk(X, 4, L + 0.13, L + 0.5, { w: 9, tail: 0.5 }); X.say('h', L + 0.5, 'cqRattle', { n: 0 }); X.say('h2', L + 1.0, 'cqPour', { n: 1 });
  },
  cam(a, t, go) { const V = coilRun(a), k = clamp((t - V.w0) / (V.e - V.w0), 0, 1); go(cqWin(t, V.t0 - 0.2, V.end - 0.05, 0.6, 0.1), V.m.x - V.d * lerp(34, 12, k), V.m.y - 44, lerp(1.1, 1.46, smooth(k))); go(cqWin(t, V.end - 0.06, V.end + 0.9, 0.06, 0.8), V.m.x - V.d * 24, V.m.y - 52, 1.1); },
  dark(a, t) { const V = coilRun(a); return 0.24 * cqWin(t, V.w0 - 0.2, V.end + 0.4, 0.8, 0.6); },
  slow(a, t) { const V = coilRun(a); return V.L ? 1 - 0.5 * cqWin(t, V.L - 0.34, V.L - 0.1, 0.12, 0.06) : 1; },
});

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqWhip', 'Chain Whip', 'He goes for whoever moved last.',
  "With the chain whip, the Collector always goes for the fighter who took the last turn. When he hits the whole party, that fighter is the first one he hits. Let someone who can take it act right before his turn. Fill his stagger bar to knock the whip away.",
  { pal: { a: '#ffffff', b: '#c8ccd8', c: '#7c8294', d: '#8a5428', e: '#2caca0' }, rows: ['.bcb...', 'c...c..', 'b.bc.b.', 'c.c..c.', '.b..b..', '...c...', 'dd..bca'] });
Object.assign(SOUNDS, {
  cqPour(S, t, o = {}) { const up = o && o.n; for (let i = 0; i < 9; i++) cqClink(S, t + 0.028 * i + 0.012 * Math.random(), (up ? 1100 + 90 * i : 1900 - 90 * i) + 300 * Math.random(), 0.045); },
  cqRattle(S, t, o = {}) { const n = (o && o.n) || 0; for (let i = 0; i < 7; i++) cqClink(S, t + 0.034 * i, 1400 + 200 * n + 500 * Math.random(), 0.04); S.scrape(t, { dur: 0.24, f0: 1400, f1: 2200, q: 3, gain: 0.06, flutter: 40, peak: 0.5 }); },
  cqLash(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.24, f0: 500 + 90 * n, fp: 3600 + 300 * n, f1: 2000, q: 0.8, gain: 0.26, peak: 0.85, pan: -0.3 }); for (let i = 0; i < 5; i++) cqClink(S, t + 0.03 * i, 1500 + 160 * i + 300 * Math.random(), 0.04); },
  cqCrackS(S, t, o = {}) { const big = o && o.big, n = (o && o.n) || 0; S.burst(t, { dur: 0.012, f: 5200, q: 0.7, gain: big ? 0.7 : 0.54 }); S.burst(t + 0.008, { dur: 0.05, f: 2600 + 300 * n, f1: 700, q: 0.9, gain: big ? 0.44 : 0.32 }); S.thump(t, { f0: big ? 240 : 280, f1: 60, dur: big ? 0.2 : 0.1, gain: big ? 0.5 : 0.3 }); S.burst(t + 0.11, { dur: 0.14, f: 1500, f1: 400, type: 'lowpass', gain: 0.07 }); cqClink(S, t + 0.02, 2100 + 200 * n, 0.06); },
  cqSlapD(S, t, o = {}) { S.thump(t, { f0: 150, f1: 50, dur: 0.16, gain: 0.34 }); S.burst(t, { dur: 0.09, f: 1200, f1: 300, type: 'lowpass', gain: 0.28 }); for (let i = 0; i < 6; i++) cqClink(S, t + 0.012 * i, 1100 + 700 * Math.random(), 0.04); },
  cqWaveS(S, t, o = {}) { const n = (o && o.n) || 0; for (let i = 0; i < 8; i++) { cqClink(S, t + 0.03 * i, 900 + 130 * i + 60 * n, 0.03 + 0.006 * i); } S.scrape(t, { dur: 0.26, f0: 240, f1: 900, q: 1.4, gain: 0.2, flutter: 30, peak: 0.8 }); },
  cqDragS(S, t, o = {}) { S.scrape(t, { dur: 0.17, f0: 700 + 60 * ((o && o.n) || 0), f1: 900, q: 2, gain: 0.07, flutter: 46, peak: 0.5 }); cqClink(S, t + 0.05, 1300 + 400 * Math.random(), 0.025); },
  cqRun(S, t, o = {}) { const n = (o && o.n) || 0; for (let i = 0; i < 4; i++) cqClink(S, t + 0.048 * i, 1000 + 45 * n + 260 * Math.random(), 0.028 + 0.0012 * n); S.swish(t, { dur: 0.22, f0: 400 + 24 * n, fp: 900 + 60 * n, f1: 460, q: 1, gain: 0.07, peak: 0.5, pan: Math.sin(n) * 0.4 }); },
  cqGrindS(S, t, o = {}) { const n = (o && o.n) || 0; S.scrape(t, { dur: 0.2, f0: 1500 + 160 * n, f1: 2800 + 160 * n, q: 3, gain: 0.24, flutter: 52, peak: 0.3 }); S.thump(t, { f0: 220, f1: 90, dur: 0.1, gain: 0.28 }); for (let i = 0; i < 4; i++) cqClink(S, t + 0.03 * i, 1800 + 160 * n + 400 * Math.random(), 0.06); },
  cqUncoilS(S, t) { S.burst(t, { dur: 0.016, f: 5600, q: 0.6, gain: 0.8 }); S.burst(t + 0.01, { dur: 0.3, f: 3000, f1: 240, type: 'lowpass', gain: 0.6 }); S.thump(t, { f0: 250, f1: 26, dur: 0.7, gain: 0.9 }); S.swish(t, { dur: 0.6, f0: 3200, fp: 2000, f1: 300, q: 0.6, gain: 0.34, peak: 0.1 }); for (let i = 0; i < 16; i++) cqClink(S, t + 0.02 * i + 0.01 * Math.random(), 2400 - 80 * i + 400 * Math.random(), 0.07 * (1 - i / 20)); },
});
