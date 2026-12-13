'use strict';
// THE CAIRN's body (moves: cairn-moves.js; effects: cairn-fx.js). Plan 46, section 6.1; look A, the Stack, picked 2026-12-13
// (tools/stormridge-concept.js, docs/look/foes/common46/stormridge-looks.png).
//
// It has no joints: it's a list of stones and where each one is this frame (cnrPlace). A pose says how the pile as a whole stands;
// the big moves send the stones off on roads of their own and bring them back. Each stone is painted once (cnrBake) and then only
// turned and set down, so nine of them cost nothing.
//
// Pose channels (x+ toward the party, y down):
//   gp   the gaps: 0 as they are, -5 shut, + wider (px each)       ln  the whole pile leaning, degrees at the top     tw  an S through it, degrees
//   by bx  the pile up off the ground, off to one side             wh  how far up the gaps have gone white, 0..1      gl  the light in the gaps
//   bo   bowed over: 1 the top stone is down on whoever it's after (worked out for any height)
//   ob   the small things lifted off and going round it            ey  its eyes lit      st  stirring, when it's in pieces     fa  seconds into its fall

const CNR = { ramps: { moss: ['#121c12', '#28402a', '#4c7244', '#9cc078'], red: ['#3a0c10', '#86202a', '#cc3c40', '#f49080'], boot: ['#1a0f0a', '#3e2616', '#6e482a', '#a8784a'], gold: ['#5a3408', '#b87a18', '#ffc94a', '#fff6cc'] }, pal: { k: '#08090d' } };
const CNR_T = ['#07080d', '#10131b', '#1b202b', '#2b3340', '#414c5c', '#667487', '#a3b4c6', '#e2f0fa'].map(PK), CNR_A = ['#14386e', '#2e78d8', '#86c8ff', '#f2fbff'].map(PK);
// the stones: half width, half height, seed, its own small tilt, where it sits off the middle. eyes: the two hollows
const CNR_S = {
  base: { w: 41, h: 13, s: 3, a: 0, x: 0 }, rib: { w: 33, h: 11, s: 12, a: -3, x: 5 }, face: { w: 35, h: 12.5, s: 25, a: 4, x: -2, top: 0.26, eyes: [[7, 2, 5, 2.4, 0.22], [23, 2.6, 3.6, 2.1, -0.28]] }, top: { w: 25, h: 10, s: 31, a: -6, x: 4 },
  e1: { w: 31, h: 7.5, s: 44, a: 4, x: -4 }, e2: { w: 26, h: 8.5, s: 52, a: -5, x: 4 }, e3: { w: 22, h: 7.5, s: 61, a: 6, x: 3 }, e4: { w: 29, h: 8, s: 73, a: -3, x: -3 },
};
const CNR_ADD = ['rib', 'e1', 'e2', 'e3', 'e4'], CNR_GAP = 5;          // (the order they come up in)
const cnrNz = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); };
function cnrCell(x, y, w, s) {
  const i = Math.floor(x / w), j = Math.floor(y / w); let a = 1e9, b = 1e9, id = 0;
  for (let J = j - 1; J <= j + 1; J++) for (let I = i - 1; I <= i + 1; I++) { const d = Math.hypot((I + 0.15 + 0.7 * hash2(I, J, s)) * w - x, (J + 0.15 + 0.7 * hash2(I, J, s + 1)) * w - y); if (d < a) { b = a; a = d; id = hash2(I, J, s + 2); } else if (d < b) b = d; }
  return { e: b - a, id };
}
// one stone, painted once: c the tone (1..8, 0 nothing), l how much of the light from under it falls there (0..200)
function cnrBake(k) {
  const o = CNR_S[k]; if (o.B) return o.B;
  const { w, h, s } = o, top = o.top == null ? 0.34 : o.top, W = Math.ceil(w * 1.2) * 2 + 1, H = Math.ceil(h * 1.3) * 2 + 1, X0 = (W - 1) / 2, Y0 = (H - 1) / 2, c = new Uint8Array(W * H), l = new Uint8Array(W * H), n = 3.2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const lx = i - X0, ly = j - Y0, u = lx / w, v = ly / h, th = Math.atan2(v, u), r = Math.pow(Math.abs(u) ** n + Math.abs(v) ** n, 1 / n) + (cnrNz(Math.cos(th) * 2.4 + 9, Math.sin(th) * 2.4 + 9, s) - 0.5) * 0.26 + (cnrNz(Math.cos(th) * 6 + 9, Math.sin(th) * 6 + 9, s + 3) - 0.5) * 0.1;
    if (r > 1) continue;
    const lip = -0.98 + top * 2 * Math.sqrt(Math.max(0, 1 - u * u * 0.86)) * (0.72 + 0.5 * cnrNz(lx / 9 + 40, 1, s + 5)), wb = (cnrNz(lx / 8 + 50, ly / 5 + 50, s + 8) - 0.5) * 5, f = cnrCell(lx * 0.62 + 200 + wb, ly * 1.35 + 200 + wb, 17, s);
    const g = cnrNz(lx / 15 + 50, (ly + wb * 0.4) / 1.7 + 50, s + 1), m = cnrNz(lx / 2.6 + 50, ly / 1.4 + 50, s + 2), ck = cnrNz(lx / 9 + 57, ly / 7 + 50, s + 6) > 0.56; let b;
    if (v < lip) { b = 4.5 + (g - 0.5) * 1.6 + (m > 0.68 ? 0.8 : 0) - (u > 0 ? u * 1.4 : 0); if (v > lip - 2 / h) b = m > 0.3 ? 6.3 : 5; if (r > 0.94) b -= 0.6; }          // the flat top, wet, its front edge shining
    else { b = 3.2 - (v - lip) * 1.2 - u * 0.95 + (f.id - 0.5) * 2.6 + (g - 0.5) * 1.7; if (f.e < 1 && ck) b -= 1.7; else if (f.e < 2 && ck && m > 0.4) b += 0.9; if (m > 0.84) b += 0.8; if (v - lip < 2.2 / h) b -= 0.4; if (r > 0.93 && u < 0) b += 0.9; }
    if (o.eyes) for (const e of o.eyes) { const ex = lx - e[0], ey = ly - e[1] - ex * e[4], q = Math.hypot(ex / e[2], ey / e[3]) + (cnrNz(lx / 2.2 + 50, ly / 2.2 + 50, s + 4) - 0.5) * 0.5; if (q < 1) b = 0; else if (q < 1.35) b = ey > 0 ? b + 1.1 : Math.min(b, 1); if (ey < -e[3] * 0.7 && ey > -e[3] * 0.7 - 2.4 && Math.abs(ex) < e[2] * 1.2) b = 3.9; }
    const z = j * W + i; c[z] = clamp(Math.round(b), 0, 7) + 1; l[z] = 160 * clamp((v - 0.5) / 0.45, 0, 1) * clamp(1.15 - u * u * 1.9, 0, 1) * (0.5 + m * 0.75);
  }
  return (o.B = { W, H, X0, Y0, c, l });
}
const cnrLoc = (S, o) => { const C = Math.cos(S.a * D2R), s = Math.sin(S.a * D2R); return (u, v) => ({ x: S.x + u * o.w * C - v * o.h * s, y: S.y + u * o.w * s + v * o.h * C }); };
// set down: turned by a, with the light on its underside; gy: nothing of it is drawn under the ground there
function cnrStamp(S, lit = 0, gy = null) {
  const o = CNR_S[S.k], B = cnrBake(S.k), a = Math.round(S.a / 1.5) * 1.5 * D2R, C = Math.cos(a), s = Math.sin(a), rx = Math.abs(B.X0 * C) + Math.abs(B.Y0 * s) + 1, ry = Math.abs(B.X0 * s) + Math.abs(B.Y0 * C) + 1, cx = Math.round(S.x), cy = Math.round(S.y), [x0, y0, x1, y1] = prBox(cx - rx, cy - ry, cx + rx, cy + ry);
  prPart();
  for (let y = y0; y <= y1; y++) {
    const Y = y + PR.oy - cy; if (gy != null && y + PR.oy > gy) break;
    for (let x = x0; x <= x1; x++) {
      const X = x + PR.ox - cx, i = Math.round(X * C + Y * s + B.X0), j = Math.round(Y * C - X * s + B.Y0); if (i < 0 || j < 0 || i >= B.W || j >= B.H) continue;
      const z = j * B.W + i, t = B.c[z]; if (!t) continue; const l = B.l[z] / 160 * lit, q = y * PR.SW + x; PR.col[q] = l > 0.74 ? CNR_A[2] : l > 0.5 ? CNR_A[1] : l > 0.22 ? CNR_A[0] : CNR_T[t - 1]; PR.id[q] = PR.cur;
    }
  }
  return cnrLoc(S, o);
}
// a pixel of light: no outline round it. over: on top of the stones too
function cnrPx(x, y, c, r = 0, over = true) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (r && dx && dy) continue; const X = Math.floor(x - PR.ox) + dx, Y = Math.floor(y - PR.oy) + dy; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) continue; const i = Y * PR.SW + X; if (PR.col[i] && !over) continue; PR.col[i] = c; PR.id[i] = SMEAR; }
}
// one thread of static from p to q: it kinks, it branches, and it's never the same twice (s: which one)
function cnrArc(p, q, s, o = {}) {
  const L = Math.hypot(q.x - p.x, q.y - p.y); if (L < 2) return;
  const N = Math.max(3, Math.round(L / (o.seg || 4))), P = [], nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L, amp = o.amp || 3, few = o.few || 0.7, put = o.put || cnrPx;
  for (let i = 0; i <= N; i++) { const k = i / N, j = (hash2(i, s, 7) - 0.5) * 2 * amp * Math.sin(Math.PI * Math.min(1, k * 1.2 + 0.06)) + (o.bow || 0) * 4 * k * (1 - k); P.push({ x: lerp(p.x, q.x, k) + nx * j, y: lerp(p.y, q.y, k) + ny * j }); }
  const line = (a, b, w, c) => { const n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))) + 1; for (let i = 0; i <= n; i++) put(lerp(a.x, b.x, i / n), lerp(a.y, b.y, i / n), c, w); };
  if (o.w !== 0) for (let i = 0; i < N; i++) line(P[i], P[i + 1], 1, CNR_A[1]);
  for (let i = 1; i < N; i++) if (hash2(i, s, 11) > few) { const d = hash2(i, s, 12) > 0.5 ? 1 : -1, l = 3 + 5 * hash2(i, s, 13); line(P[i], { x: P[i].x + (nx * d + (q.x - p.x) / L * 0.6) * l, y: P[i].y + (ny * d + (q.y - p.y) / L * 0.6) * l }, 0, CNR_A[2]); }
  for (let i = 0; i < N; i++) line(P[i], P[i + 1], 0, CNR_A[3]);
}
// the light standing in the gap between two stones, from the one's top to the other's underside, whichever way round they are
function cnrGap(A, B, s, gl, wh) {
  if (gl < 0.06) return;
  const oa = CNR_S[A.k], ob = CNR_S[B.k], a = cnrLoc(A, oa)(0, -0.6), b = cnrLoc(B, ob)(0, 0.84), L = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(an), ny = Math.cos(an), w = Math.min(oa.w, ob.w) * 0.8 * clamp(1.25 - L / 110, 0.35, 1), n = L + 5; if (L > 160 || L < 0.5) return;
  for (let x = -w * 1.15; x <= w * 1.15; x++) for (let y = -2; y <= n - 2; y++) {
    const k = x / w / 1.15, d = (1 - k * k - Math.abs(y / n - 0.4) * 0.7 + (cnrNz(x / 5 + 60, y / 3 + 9, s) - 0.5) * 0.7) * Math.min(1.15, gl) * clamp(1.3 - L / 70, 0.45, 1), al = d > 0.8 ? 150 : d > 0.5 ? 100 : d > 0.25 ? 52 : 0; if (!al) continue;
    const X = lerp(a.x, b.x, y / L) + nx * x, Y = lerp(a.y, b.y, y / L) + ny * x; cnrPx(X, Y, wh > 0.5 ? packRGB(150, 214, 255, Math.min(255, Math.round(al * 1.5))) : packRGB(46, 120, 216, al), 0, false);
  }
  const T = Math.round((L > 20 ? 4 : 3) * clamp(gl, 0.4, 1.4)) + (wh > 0.5 ? 2 : 0);
  for (let i = 0; i < T; i++) {
    const u = (i + 0.5) / T * 2 - 1 + (hash2(i, s, 3) - 0.5) * 0.5, v = u * 0.8 + (hash2(i, s, 4) - 0.5) * 0.7; if (gl < 0.9 && hash2(i, s, 8) > gl) continue;
    cnrArc({ x: a.x + nx * u * w * 0.9, y: a.y + ny * u * w * 0.9 }, { x: b.x + nx * v * w * 0.9, y: b.y + ny * v * w * 0.9 }, (s * 9 + i) & 1023, { amp: 3.2 + L * 0.04, w: i % 2 && wh < 0.5 ? 0 : 1, few: 0.74, seg: L > 24 ? 6 : 4 });
  }
}
// moss hanging like hair, whichever way up the stone is: [u, v, length, width]
function cnrMoss(loc, Ls, R, sw, s) {
  const M = [R.moss.d, R.moss.m, R.moss.m, R.moss.l, R.moss.h];
  for (const [u, v, l, k] of Ls) {
    const p = loc(u, v), z = Math.round(u * 40) + 60; prPart();
    for (let j = 0; j < 7; j++) { const jx = (j - 3) * k * 0.42, n = l * (0.45 + 0.6 * hash2(j, z, 2)) * (1 - Math.abs(j - 3) * 0.1); for (let y = 0; y < n; y++) { const t = y / l; if (p.y + y > -1) break; prDot({ x: p.x + jx * (1 - t * 0.55) + sw * t * t * l * 0.5 + Math.sin(t * 5 + u * 9 + s) * 1.1 * t, y: p.y + y }, M[clamp(Math.floor(hash2(j, z, 5) * 3.2 + 1.5 - t * 1.6 - (j > 4 ? 0.8 : 0) + (hash2(j, Math.floor(y / 3), z) - 0.5) * 1.4), 0, 4)]); } }
  }
}
const cnrTuft = (loc, u, v, w, R, s) => { prPart(); const P = []; for (let i = 0; i <= 8; i++) { const q = loc(u + (i / 8 - 0.5) * w, v); P.push({ x: q.x, y: Math.min(-1, q.y + (hash2(i, s, 2) - 0.5) * 2) }); } prChain(P, P.map((_, i) => 1.4 + 1.5 * hash2(i, s, 5)), R.moss); prStrokes(R.moss, Math.PI / 2, { len: 4, wid: 1, seed: s, clump: 0.3 }); };
// what travellers left: a ribbon tied round, a coin with a square hole, a child's boot
const cnrStrip = (P, W) => { const a = [], b = []; P.forEach((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], o = P[Math.max(0, i - 1)], l = Math.hypot(q.x - o.x, q.y - o.y) || 1, nx = -(q.y - o.y) / l, ny = (q.x - o.x) / l; a.push({ x: p.x + nx * W[i], y: p.y + ny * W[i] }); b.unshift({ x: p.x - nx * W[i], y: p.y - ny * W[i] }); }); return [a, b]; };
const cnrRun = (P, c) => { for (let i = 0; i < P.length - 1; i++) prLine(P[i], P[i + 1], c, true); };
function cnrTail(k, dir, l, R, ph, w) {
  const P = ntCurve(k, dir, 9, l / 8, 0.28, 0.62, ph), [a, b] = cnrStrip(P, P.map((_, i) => w * (i ? 0.75 + 0.35 * Math.abs(Math.cos(ph + i * 0.8)) : 0.5))); prPart(); prPoly([...a, P[7], ...b], R.red, 0); cnrRun(a, R.red.l); cnrRun(b, R.red.d);
  for (const i of [2, 5]) prLine(ntOff(a[i], 1, 0), ntOff(ntMix(a[i + 1], b[7 - i], 0.6), 1, 0), R.red.h, true);
}
function cnrRibbon(loc, u, R, lift, q) {
  const k = loc(u + 0.07, 0.12); cnrTail(k, 156 + 26 * lift, 25, R, 1.2 + q * 2.1, 2.5); cnrTail(k, 118 + 44 * lift, 18, R, 3.4 + q * 2.1, 2.3);
  const [a, b] = cnrStrip([loc(u, -0.94), loc(u + 0.05, -0.4), loc(u + 0.07, 0.1), loc(u + 0.05, 0.6), loc(u + 0.02, 0.96)], [2.6, 2.9, 2.2, 2.7, 2.4]); prPart(); prPoly([...a, ...b], R.red, 0); cnrRun(a, R.red.l); cnrRun(b, R.red.d);
  cnrKnot(k, R);
}
const cnrKnot = (k, R) => { prPart(); prEll(k, 3, 2.7, R.red); prDot(ntOff(k, -1, -2), R.red.h); prDot(ntOff(k, 0, -2), R.red.h); prDot(ntOff(k, 1, 1), R.red.d); prDot(k, R.red.d); };
const CNR_COIN = ['.lhhl.', 'lhllmd', 'hlddlm', 'hlddmm', 'llllmd', 'dmmmmd', '.dddd.'];
function cnrCoin(p, R, f = 1) { prPart(); CNR_COIN.forEach((r, y) => { for (let x = 0; x < 6; x++) if (r[x] !== '.') prDot({ x: p.x + (x - 2.5) * Math.max(0.2, Math.abs(f)), y: p.y - 3 + y }, R.gold[r[x]]); }); }
function cnrBoot(p, R, a = 0) { const u = castAt(p, a), P = [[-3, -9], [3, -9], [3, -3], [8, -1], [9, 3], [-3.5, 3]].map(([x, y]) => u(x, y)); prPart(); prPoly(P, R.boot, 0.8); prLine(u(-3, 2), u(8, 2), R.boot.d, true); prLine(u(-2, -8), u(2, -8), R.boot.h, true); prDot(u(2, -5), R.gold.l); }

// ---------------------------------------------------------------- poses
const CNR_BASE = { adv: 0, fl: 1, gp: 0, ln: 0, tw: 0, by: 0, bx: 0, wh: 0, gl: 0.8, bo: 0, ob: 0, ey: 1, st: 0, fa: 0, q: 0, sw: 0 };
const cnrO = (o, from = CNR_BASE) => Object.assign({}, from, o);
const CNR_POSES = (function () {
  const P = { idle: cnrO({}) }; P.home = P.idle;
  // ---- Skim: down it sinks, shaking, and out goes the bottom one
  P.cnSink = cnrO({ gp: -3.4, tw: 5, ln: 2, gl: 1 });
  P.cnSinkB = cnrO({ gp: -4.4, tw: -7, ln: -3, gl: 1.15 }, P.cnSink);
  P.cnSinkC = cnrO({ gp: -4.8, tw: 3, ln: -9, bx: -5, gl: 1.3 }, P.cnSinkB);
  P.cnKickOut = cnrO({ gp: 3, tw: 2, ln: 9, bx: 3, by: 4, gl: 1.4 });
  P.cnDrop = cnrO({ gp: -2, tw: -6, ln: 3 });
  P.cnDropB = cnrO({ gp: 0, tw: 2, ln: 1 });
  // ---- Bow: two hops closer, up as tall as it goes, and over
  P.cnCrouch = cnrO({ gp: -4, ln: 5 });
  P.cnHop1 = cnrO({ adv: 0.5, gp: -2.5 });
  P.cnHop2 = cnrO({ adv: 1, gp: -2.5 });
  P.cnRear = cnrO({ adv: 1, gp: 4, ln: -8, gl: 1 });
  P.cnLean = cnrO({ adv: 1, gp: 3, ln: 20, tw: 4, gl: 1.1, bo: 0.14 });
  P.cnLeanB = cnrO({ ln: 28, tw: -3, bo: 0.3, gp: 4, gl: 1.2 }, P.cnLean);
  P.cnFall = cnrO({ ln: 8, tw: 0, bo: 0.8, gl: 1.4 }, P.cnLeanB);
  P.cnBowed = cnrO({ ln: 0, bo: 1 }, P.cnFall);
  P.cnBowedB = cnrO({ bo: 1.02, gl: 1 }, P.cnBowed);
  P.cnSwing = cnrO({ adv: 1, ln: -17, tw: -6, bo: 0, gp: 3, gl: 1.2 });
  P.cnSwingB = cnrO({ adv: 1, ln: 8, tw: 5, gp: -1 });
  P.cnHome1 = cnrO({ adv: 0.5, gp: -2.5 });
  P.cnHome0 = cnrO({ adv: 0, gp: -2.5, ln: -3 });
  // ---- Scatter: white from the bottom up, drawn in tight, and gone
  P.cnWhite0 = cnrO({ gp: 2, wh: 0.01, gl: 1 });
  P.cnWhite = cnrO({ gp: 6, wh: 1, gl: 1.4, tw: 4 });
  P.cnTight = cnrO({ gp: -4.8, wh: 1, gl: 1.6 });
  P.cnOut = cnrO({ gp: 0, wh: 0, gl: 1.2 });
  // ---- Offering
  P.cnCall = cnrO({ gp: 3, by: 3, gl: 1.15, ob: 1, ln: -3 });
  P.cnCallB = cnrO({ gp: 5, by: 7, gl: 1.35, ob: 1, tw: 4 });
  P.cnStir = cnrO({ st: 1 });
  P.daze = cnrO({ gp: -5, gl: 0.16, ey: 0.3, tw: 13, ln: 6 });
  // ---- coming in, and beaten. fa runs on with the clock (cnrPlace)
  P.enStill = cnrO({ gp: -5, gl: 0, ey: 0 });
  P.enCrack = cnrO({ gp: -3.6, gl: 0.6, ey: 0, tw: -3 });
  P.enOpen = cnrO({ gp: 6, by: 2, gl: 1.5, ey: 1, tw: 6 });
  P.enSettle = cnrO({ gp: -2, gl: 1, ln: 3, tw: -3 });
  P.flHit = cnrO({ ln: -9, tw: 9, gl: 1.4 });
  P.flGo = cnrO({ fa: 0.01, gl: 0.6 }, P.flHit);
  P.flEnd = cnrO({ fa: 2.2, gl: 0, ey: 0 }, P.flHit);
  return P;
})();

// ---------------------------------------------------------------- where every stone is
// the pile as the pose has it. L: [{ k: which, p: how much of its place it has, 0..1 }], bottom first. bow: { D, Y }, where the top one comes down
function cnrPile(L, p, t, bow, wob) {
  const n = L.length, out = [], B = clamp(p.bo, 0, 1.1), GP = lerp(CNR_GAP, 2.8, clamp((L.reduce((s, e) => s + e.p, 0) - 4) / 3, 0, 1));          // (the taller, the closer they sit)
  let y = -p.by, x = p.bx, len = 0;
  L.forEach((e, i) => {
    const o = CNR_S[e.k], k = e.p, u = n > 1 ? i / (n - 1) : 0, an = p.ln * Math.pow((i + 0.4) / n, 1.2) * 1.2 + p.tw * Math.sin(i * 1.9 + 0.7), g = i ? Math.max(0.2, GP + p.gp) : 0, S = Math.sin(an * D2R), C = Math.cos(an * D2R), w = wob ? wob(i, u) : 0;
    x += S * (g + o.h) * k; y -= C * (g + o.h) * k; len += (g + o.h) * k; out.push({ k: e.k, p: k, x: x + o.x * (1 - 0.6 * B) + w, y, a: o.a + an * 0.55 + w * 0.9, e, s: len }); x += S * o.h * k; y -= C * o.h * k; len += o.h * k;
  });
  if (B > 0.001 && bow && n > 1) {          // over it goes: most of the turn is low down, and the gaps open as it's flung out
    const b0 = out[0], turn = 162 * B, M = 24, top = out[n - 1].s - b0.s || 1, want = bow.D / 0.62, st = lerp(1, Math.max(1, want / top), smooth(clamp(B * 1.15, 0, 1))), R = []; let px = b0.x, py = b0.y;
    for (let i = 0; i <= M; i++) { const a = turn * D2R * Math.pow(i / M, 0.8), d = top * st / M; R.push({ x: px, y: py, a: a / D2R }); px += Math.sin(a) * d; py -= Math.cos(a) * d; }
    const T = R[M], z = smooth(clamp((B - 0.4) / 0.6, 0, 1)), fx = lerp(1, (bow.D - b0.x) / (T.x - b0.x || 1), z), dy = (bow.Y - T.y) * z, m = smooth(clamp(B * 5, 0, 1));
    out.forEach((q, i) => { if (!i) { q.a += 9 * B; return; } const f = clamp((q.s - b0.s) / top, 0, 1) * M, j = Math.min(M - 1, Math.floor(f)), r = R[j], e = R[j + 1], k = f - j; q.x = lerp(q.x, b0.x + (lerp(r.x, e.x, k) - b0.x) * fx, m); q.y = lerp(q.y, lerp(r.y, e.y, k) + dy * (f / M), m); q.a = lerp(q.a, lerp(r.a, e.a, k) * 0.9 + CNR_S[q.k].a * 0.5, m); });
  }
  return out;
}
// where each one lies when it's in pieces: x, y, turn. And when it's beaten, slid off one another like cards
const CNR_HEAP = { base: [0, -13, 0], rib: [-38, -12, -20], face: [24, -34, 16], top: [64, -11, 12], e1: [-10, -35, -9], e2: [-70, -10, 7], e3: [84, -8, -14], e4: [-32, -34, 28] };
const CNR_LIE = { base: [-34, -13, 0], rib: [-13, -22, 24], e4: [-2, -21, 30], e1: [3, -19, 27], e2: [18, -17, 33], face: [24, -18, 21], e3: [45, -15, 38], top: [68, -11, -4] };
// falling from where it stood to where it lies: s seconds in
function cnrTumble(P, TO, s, gap, fast) {
  const n = P.length;
  P.forEach((q, i) => {
    const T = TO[q.k], d = (n - 1 - i) * 0.012 + i * gap, D = (0.3 + 0.055 * i) * fast, u = clamp((s - d) / D, 0, 1), l = s - d - D, a0 = q.a; if (s < d) return;
    q.x = lerp(q.x, T[0], lerp(u, easeOut(u), 0.4)); q.y = Math.min(lerp(q.y, T[1], u * u) - 5 * Math.sin(Math.PI * u), T[1]); q.a = lerp(a0, T[2], u);
    if (l > 0) { const hop = Math.max(0, 0.22 - l); q.y -= 110 * hop * Math.min(l, 0.22) * (i ? 1 : 0.3); q.a += (i ? 9 : 2) * Math.exp(-5.5 * l) * Math.sin(15 * l); }
  });
  return P;
}
const CNR_COME = 0.6, CNR_RISE = 1.6;
// one stone's way up out of the ground and into its place, u 0..1. side: which side of the pile
function cnrCome(q, u, side) {
  const o = CNR_S[q.k], X = side * (o.w + 48), r = clamp(u / 0.34, 0, 1), m = smooth(clamp((u - 0.3) / 0.7, 0, 1));
  q.y = lerp(lerp(o.h + 4, -o.h - 6, easeOut(r)), q.y, m) - 26 * Math.sin(Math.PI * m); q.x = lerp(X, q.x, m); q.a += (1 - m) * side * 24; q.clip = u < 0.34; q.come = u < 1;
}

// keep the drawn pile in step with the fight's count, whatever told it to change. v.cnL: bottom first
const cnrStart = n => { const L = ['base', 'face', 'top'].map(k => ({ k, t0: -9 })); for (let i = 0; i < n - 3; i++) L.splice(cnrSlot(CNR_ADD[i], L.length), 0, { k: CNR_ADD[i], t0: -9 }); return L; };
const cnrSlot = (k, n) => (k === 'rib' || k === 'e4' ? 1 : k === 'e3' ? n - 1 : Math.max(1, n - 2));
function cnrSync(v, t) {
  const u = v.u, L = v.cnL || (v.cnL = cnrStart(u.cnN || CNR_START)); if (u.cnDown || u.down) return L; const n = u.cnN || CNR_START, W = L.filter(e => !e.gone);
  for (let c = W.length; c < n; c++) { const k = CNR_ADD.find(q => !L.some(e => e.k === q && !e.gone)); if (!k) break; for (let i = L.length - 1; i >= 0; i--) if (L[i].k === k) L.splice(i, 1); L.splice(cnrSlot(k, L.length), 0, { k, t0: t + (c - W.length) * 0.22, side: c & 1 ? -1 : 1 }); }
  for (let c = W.length; c > n; c--) { const k = CNR_ADD.slice().reverse().find(q => L.some(e => e.k === q && !e.gone)); if (!k) break; const e = L.find(q => q.k === k && !q.gone); e.gone = t; }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].gone && t - L[i].gone > 0.3) L.splice(i, 1);
  return L;
}
// how much of its place each stone has: a new one opens its slot, one knocked out lets the rest drop on it
const cnrShare = (L, t) => L.map(e => Object.assign(e, { p: e.gone ? 1 - clamp((t - e.gone) / 0.2, 0, 1) ** 2 : smooth(clamp((t - e.t0 - 0.05) / 0.28, 0, 1)) }));

// (Scatter) who goes to whom: a stone for each blow, set off so that it's coming round to that side as it's needed. The rest keep going round
function cnrOrbit(a, P, S) {
  const B = a.blows, sp = -5.2, L = P.map((q, i) => ({ k: q.k, hits: [], s: i % 2 ? -1 : 1, f: 0 })), go = L.filter(o => o.k !== 'base'); B.forEach((b, j) => go[j % go.length].hits.push(j));
  const free = L.filter(o => !o.hits.length); for (const o of L) o.f = o.hits.length ? 0.15 - (B[o.hits[0]].L - 0.34 - S) * sp : Math.PI * (0.5 + 2 * (free.indexOf(o) + 0.5) / free.length); L.sp = sp; return L;
}
// the order they stack up in afterwards: the bottom one stays at the bottom, and no one else is where it was
function cnrShuffle(v) { const L = v.cnL.filter(e => !e.gone), r = L.slice(1), k = 1 + (v.cnK = (v.cnK || 0) + 1) % Math.max(1, r.length - 1); v.cnL = [L[0], ...r.slice(k), ...r.slice(0, k)]; }

function cnrPlace(v, p, t, a) {
  const u = v.u, dir = View.dirOf(u), m = a && a.move, td = a ? View.dispTime(a, t) : t, b = a && a.blows[0], W = v.cnW || [];
  const wob = (i, k) => { let s = 0; for (const w of W) { const d = t - w.t; if (d >= 0 && d < 1.4) s += w.amp * k * Math.exp(-4.2 * d) * Math.sin(d * 17 - i * 0.7); } return s; };
  const SC = m && m.scatter && b ? { S: b.L - 0.96, E: a.blows[a.blows.length - 1].L + 0.34 } : null;
  if (SC && td > SC.S) { if (!a.cnOrb) a.cnOrb = cnrOrbit(a, cnrSync(v, t), SC.S); if (!a.cnMixed && td > SC.E - 0.2) { a.cnMixed = true; cnrShuffle(v); } }
  const L = cnrShare(cnrSync(v, t), t);
  let bow = null; if (m && m.bow && b) { const T = b.tgt || a.target; bow = { D: Math.abs(T.x - v.x) - 6, Y: T.y - v.y - 34 }; }
  // (Skim) the bottom one is out from under it: the rest sit on the ground till it's back
  let skim = null; if (m && m.skim && b) { const S = b.L - 0.42, H = b.L + 0.42, E = H + 0.62; if (td > S && td < E + 0.1) { skim = { S, H, E }; L[0].p = Math.max(1 - clamp((td - S) / 0.11, 0, 1) ** 2, smooth(clamp((td - E + 0.16) / 0.18, 0, 1))); } }
  let P = cnrPile(L, p, t, bow, wob); const home = P[P.length - 1];
  if (skim) {
    const q = P[0], T = b.tgt || a.target, X = (T.x - v.x) * dir - 32, Y = T.y - v.y, k = (td - skim.S) / (b.L - skim.S), hy = -CNR_S.base.h; q.free = true;
    if (k <= 1) { const z = easeOut(clamp(k, 0, 1)) * 0.35 + clamp(k, 0, 1) * 0.65, h = k < 0.4 ? 15 * Math.sin(Math.PI * k / 0.4) : k < 0.74 ? 12 * Math.sin(Math.PI * (k - 0.4) / 0.34) : 13 * Math.sin(Math.PI / 2 * (k - 0.74) / 0.26); q.x = X * z; q.y = Y * z + hy * 0.75 - h; q.a = -9 + 14 * Math.sin(k * 9); }
    else if (td < skim.H) { const g = (td - b.L) / 0.42; q.x = X - 34 * easeOut(g); q.y = Y * (1 - 0.1 * g) + hy * 0.75 - 13 * (1 - g) - 26 * Math.sin(Math.PI * g) * (1 - g * 0.3); q.a = -8 * (1 - g) + 50 * Math.sin(Math.PI * g) * (1 - g); }
    else { const g = smooth(clamp((td - skim.H) / 0.6, 0, 1)); q.x = (X - 34) * (1 - g); q.y = lerp(Y * 0.9, 0, g) + lerp(hy * 0.75, hy, g); q.a = 3 * Math.sin(g * 20) * (1 - g); }
  }
  // (Scatter) round the light, and one at a time out to whoever it's for and back
  let scat = null; if (SC && td > SC.S) {
    const { S, E } = SC, C = { x: 4, y: -54 }, A = a.cnOrb; scat = { C, on: smooth(clamp((td - S) / 0.2, 0, 1)) * (1 - smooth(clamp((td - E) / 0.3, 0, 1))) };
    P.forEach((q, i) => {
      const o = A.find(z => z.k === q.k); if (!o) return; const r = easeOut(clamp((td - S) / 0.26, 0, 1)), f = o.f + (td - S) * A.sp, g = smooth(clamp((td - E - i * 0.085) / 0.36, 0, 1)), O = { x: C.x + Math.cos(f) * 84, y: C.y + Math.sin(f) * 32, a: CNR_S[q.k].a + (td - S) * 210 * o.s, e: 0 };
      for (const h of o.hits) { const B = a.blows[h]; if (!B) continue; const T = B.tgt || a.target, X = (T.x - v.x) * dir, Y = T.y - v.y - 27, up = td < B.L, z = up ? clamp((td - B.L + 0.4) / 0.4, 0, 1) : 1 - clamp((td - B.L) / 0.46, 0, 1), e = up ? z * z * (1.6 - 0.6 * z) : smooth(z); O.x = lerp(O.x, X, e); O.y = lerp(O.y, Y, e) + (up ? -44 : 15) * Math.sin(Math.PI * z); O.e = Math.max(O.e, e); }
      const tn = Math.round(O.a / 360) * 360, rest = q.a; q.x = lerp(lerp(q.x, O.x, r), q.x, g); q.y = lerp(lerp(q.y, O.y, r), q.y, g) - 16 * Math.sin(Math.PI * g); q.a = g >= 1 ? rest : lerp(lerp(rest, O.a, r), rest + tn, g); q.far = Math.sin(f) < 0 && O.e < 0.3 && g < 0.5; q.free = g < 0.9; q.out = (1 - g) * r;
    });
  }
  // new ones on their way in
  P.forEach(q => { const d = t - q.e.t0; if (!q.e.gone && d < CNR_COME) cnrCome(q, clamp(d / CNR_COME, 0, 1), q.e.side || 1); }); P = P.filter(q => !q.e.gone);
  // in pieces, and getting up again
  if (v.cnFell != null) { cnrTumble(P, CNR_HEAP, t - v.cnFell, 0, 1); for (const q of P) { q.free = true; if (p.st) { const z = Math.sin(t * 31 + CNR_S[q.k].s); q.y -= p.st * Math.max(0, z) * 2.6; q.a += p.st * z * 2.4; } } }
  else if (v.cnRose != null && t - v.cnRose < CNR_RISE) { const s = t - v.cnRose; P.forEach((q, i) => { const T = CNR_HEAP[q.k], g = smooth(clamp((s - i * 0.24) / 0.46, 0, 1)); q.y = lerp(T[1], q.y, g) - 24 * Math.sin(Math.PI * g) * (i ? 1 : 0.2); q.x = lerp(T[0], q.x, g); q.a = lerp(T[2], q.a, g); q.free = g < 0.95; }); }
  // beaten: off each other they slide, and the top one goes last and rocks
  else if (p.fa > 0) { cnrTumble(P, CNR_LIE, p.fa, 0.1, 1.25); for (const q of P) q.free = p.fa > 0.1; }
  return { P, home, scat, skim };
}

// ---------------------------------------------------------------- the whole of it
let cnrHigh = 104;
const cnrKick = (v, amp, t) => { (v.cnW || (v.cnW = [])).push({ t, amp }); if (v.cnW.length > 5) v.cnW.shift(); };
ART.cairn = {
  rest: 'idle', mirror: true, poses: CNR_POSES, mass: 2, noSwing: true, hz: 60, stride: 0, wide: 46, hitX: 8, front: 24,
  tagFoot: true, noTag: v => { const a = View.F && View.F.act; return !!(a && a.actor === v.u && a.move.bow && v.cnP && v.cnP.adv > 0.02); }, get camTall() { return 215 + 55 * clamp((cnrHigh - 100) / 25, 0, 1); }, get camSpot() { return cnrHigh > 115 ? 1.3 : 9; }, get tall() { return cnrHigh; }, get tagDown() { return 96 - Math.min(cnrHigh, 78); }, get hitY() { return cnrHigh < 60 ? 22 : 46; }, face: { x: 13, y: -66, size: 40 }, shoulder: () => ({ x: 0, y: -70 }),
  hurt: (h, p) => ({ tw: p.tw + (h.down ? 4 : 10), ln: p.ln - (h.down ? 2 : 8), gp: p.gp - 2, gl: p.gl + 0.5 }),
  // It leans, and puts itself right, all the time. Aimed at, it leans away. The taller it is, the more it has to do to stay up
  idle(p, t, id, c) {
    const v = c && c.cnrV, u = v && v.u, n = (u && u.cnN) || CNR_START, q = t + id * 1.7, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.45) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.45) : 0, hi = clamp((n - 5) / 2, 0, 1);
    if (v) { const d = clamp(t - (v.cnAt == null ? t : v.cnAt), 0, 0.1), k = v.cnAim || 0; v.cnAt = t; v.cnAim = c.aimed ? Math.min(1, k + d / 0.3) : Math.max(0, k - d / 0.3); }
    const am = v ? smooth(v.cnAim || 0) * (1 - dz) : 0, s = Math.sin(q * 1.1) * 0.6 + Math.sin(q * 0.47 + 1) * 0.4;
    p.ln += (3 + 6 * hi) * s * (1 - dz) - 8 * am; p.tw += ((1.6 + 3.6 * hi) * Math.sin(q * 1.7) + hi * 1.5 * Math.sin(q * 5.1)) * (1 - dz); p.gp += (0.7 * Math.sin(q * 1.3) + 1.2 * am) * (1 - dz); p.gl += 0.14 * Math.sin(q * 2.3) + 0.2 * hi;
    if (dz > 0) for (const k in CNR_POSES.daze) if (k !== 'adv') p[k] = lerp(p[k], CNR_POSES.daze[k], dz);
  },
  state(v, p, t, a) {
    const u = v.u, dir = View.dirOf(u), dt = clamp(t - (v.cnT == null ? t : v.cnT), 0, 0.1); v.cnrV = v; a = a && a.actor === u ? a : null;
    // two hops there and two hops back; the taller it is, the farther off it can stop
    if (p.adv > 0 && a && a.move.bow) { v.x -= dir * p.adv * 13 * Math.max(0, (u.cnN || 4) - 4); const h = p.adv * 2 % 1, hop = h > 0.02 && h < 0.98 ? Math.sin(Math.PI * h) : 0; p.by += 15 * hop; p.gp += 3 * hop; }
    if (u.cnDown) { if (v.cnFell == null) { v.cnFell = t; v.cnRose = null; } } else if (v.cnFell != null && !u.down) { v.cnFell = null; v.cnRose = t; v.cnL = cnrStart(u.cnN); }
    const Q = cnrPlace(v, p, t, a), P = Q.P;
    // whatever changes hands (a move cut short, a fall, a crash), each stone goes on from where it was last seen
    const md = v.cnFell != null ? 'down' : p.fa > 0 || u.down ? 'fall' : a ? a.id + a.t0 : v.cnRose != null && t - v.cnRose < CNR_RISE ? 'rise' : ''; if (md !== v.cnMd) { v.cnMd = md; v.cnBl = v.cnWas && t - v.cnWas.t < 0.2 ? { t, x: v.x, y: v.y, P: v.cnWas.P } : null; }
    const bl = v.cnBl, bk = bl ? 1 - smooth((t - bl.t) / 0.26) : 0; if (bk > 0) for (const q of P) { const w = bl.P[q.k]; if (!w || q.come) continue; q.x += (w.x - (w.x0 == null ? w.x0 = q.x : w.x0)) * bk; q.y += (w.y - (w.y0 == null ? w.y0 = q.y : w.y0)) * bk; let d = w.a0 == null ? w.a0 = ((w.a - q.a) % 360 + 540) % 360 - 180 : w.a0; q.a += d * bk; }
    v.cnWas = { t, P: Object.fromEntries(P.map(q => [q.k, { x: q.x, y: q.y, a: q.a }])) };
    cnrHigh = v.cnFell != null || p.fa > 0 ? 46 : Math.round(clamp(10 - (Q.home ? Q.home.y : -90), 80, 190));
    if (a && (a.move.bow || a.move.scatter || a.move.skim) && a.blows.length) { const td = View.dispTime(a, t); if (a.blows.some(b => td > b.L - 0.3 && td < b.L + 0.34)) v.ord = { t, y: Math.min(v.y, ...a.blows.map(b => (b.tgt || a.target).y)) - 1 }; }          // (past behind whoever it hits, so they're seen taking it)
    // the moss and the ribbon are dragged by how fast the stone they're on is going
    const T = P.find(q => q.k === 'top'), tx = T ? T.x + v.x * dir : 0; if (v.cnTx != null && dt > 0) v.cnSw = lerp(v.cnSw || 0, clamp((v.cnTx - tx) / dt / 90, -1.5, 1.5), Math.min(1, dt * 9)); v.cnTx = tx; v.cnT = t; p.sw = (v.cnSw || 0) - 0.12;
    const og = v.cnOb || 0, to = v.cnFell != null || u.down ? 0 : Math.max(u.cnWard ? 1 : 0, p.ob); v.cnOb = to > og ? Math.min(to, og + dt / 0.5) : Math.max(to, og - dt / 0.5); p.ob = smooth(v.cnOb);
    if (v.cnFell != null) { p.gl = Math.max(p.st * 0.5, 0.5 * (1 - clamp((t - v.cnFell) / 0.5, 0, 1))); p.ey = u.down ? p.ey : p.st ? 0.6 : 0.25; }
    p.S = P; p.Sx = Q.scat; p.dn = v.cnFell != null ? 1 : 0; p.tt = Math.floor(t * 20) / 20; p.tk = Math.floor(t * 11); p.q = P.reduce((s, q) => s + Math.round(q.x) * 3 + Math.round(q.y) * 7 + Math.round(q.a) * 2, 0); v.cnG = Q; v.cnP = p;
  },
  draw(p, st, o = {}) {
    castRamps(CNR); const R = CNR.R, S = p.S || cnrPile(cnrShare(cnrStart(CNR_START), 9), p, 0, null, null), n = S.length, t = p.tt || 0, tk = (p.tk || 0) & 255, sc = p.Sx;
    let x0 = -80, x1 = 80, y0 = -60; for (const q of S) { x0 = Math.min(x0, q.x - 52); x1 = Math.max(x1, q.x + 52); y0 = Math.min(y0, q.y - 46); } if (sc) y0 = Math.min(y0, -128); prBegin(x0, y0, Math.min(x1, x0 + 438), Math.max(30, ...S.map(q => q.y + 40)));
    const at = k => S.find(q => q.k === k), ob = p.ob || 0, gl = p.gl * (1 + 0.3 * (p.wh || 0)), white = i => ((p.wh || 0) * n > i + 0.4 ? 1 : 0);
    // the small things: on their stones, or going round it
    const ring = (i, e) => { const f = t * 2.1 + i * 2.09; return { x: lerp(e.x, Math.cos(f) * 58, ob), y: lerp(e.y, -58 - 8 * i + Math.sin(f) * 15, ob), far: ob > 0.4 && Math.sin(f) < 0, f }; }, A = [], bs = at('base'), fc = at('face'), rb = at('rib') || bs;
    if (fc) A.push(Object.assign(ring(0, cnrLoc(fc, CNR_S.face)(-0.62, 0.15)), { on: 'face', go: q => cnrCoin(q, R, ob > 0.3 ? Math.cos(q.f * 2.3) : 1) }));
    if (bs) A.push(Object.assign(ring(1, cnrLoc(bs, CNR_S.base)(0.62, -0.86)), { on: 'base', go: q => cnrBoot(q, R, bs.a * (1 - ob) + 24 * Math.sin(q.f * 1.3) * ob) }));
    if (ob > 0.25 && rb) A.push(Object.assign(ring(2, rb), { go: q => { for (const [d, l, h] of [[0, 25, 1.2], [180, 23, 3.4]]) cnrTail(q, d + (d ? -1 : 1) * 24 + 22 * Math.sin(q.f * 2 + d), (l - 5) * ob, R, h + t * 5, 2.5); cnrKnot(q, R); } }));
    for (const z of A) if (z.far) z.go(z);
    const dress = (q, loc) => {
      const sw = p.sw || 0;
      if (q.k === 'top') { const up = Math.cos(q.a * D2R) > 0.2; cnrTuft(loc, -0.1, -0.62, 1.5, R, 4); cnrMoss(loc, [[-0.86, 15, 2.6], [-0.62, 21, 3], [-0.36, 13, 2.6], [-0.1, 17, 3], [0.2, 9, 2.6], [0.48, 12, 2.6], [0.76, 7, 2.6]].map(([u, l, k]) => [u, up ? -0.1 : 0.3, l, k]), R, sw, t * 1.4); cnrTuft(loc, -0.15, -0.24, 1.5, R, 9); }
      if (q.k === 'rib' && ob <= 0.25) cnrRibbon(loc, -0.48, R, p.dn || p.fa > 0 ? 1.4 : clamp(Math.abs(sw), 0, 1), p.dn || p.fa > 0 ? 0 : t);
      if (q.k === 'face') { cnrMoss(loc, [[-0.8, 0.85, 6, 1.6], [-0.3, 0.85, 5, 1.6]], R, sw, t); if (p.ey > 0.1) for (const e of CNR_S.face.eyes) { const z = loc((e[0] + 0.5) / 35, (e[1] + 0.6) / 12.5); prPart(); prDot(z, CNR_A[p.ey > 0.5 ? 3 : 1]); if (p.ey > 0.5) { prDot(ntOff(z, 1, 0), CNR_A[2]); prDot(ntOff(z, -1, 0), CNR_A[1]); prDot(ntOff(z, 0, 1), CNR_A[1]); } } }
      if (q.k === 'base') { cnrTuft(loc, -0.62, 0.7, 0.5, R, 14); cnrTuft(loc, 0.5, 0.84, 0.6, R, 17); }
      if (ob < 0.4) for (const z of A) if (z.on === q.k && !z.done) { z.done = true; z.go(z); }
    };
    const put = (q, i) => dress(q, cnrStamp(q, q.out ? 0.8 * q.out : q.free ? 0 : clamp((i ? 0.66 : 0) * gl * (white(i - 1) ? 1.35 : 1), 0, 1.25), q.clip ? 1 : null));
    if (sc && sc.on > 0.02) {          // flung out: the far ones, the light they were stacked on, the near ones, each on its thread
      const C = sc.C, th = (q, i) => { if (q.out > 0.1) for (let j = 0; j < 2; j++) cnrArc({ x: C.x + (j - 0.5) * 8, y: C.y + (j - 0.5) * 18 }, q, (tk * 7 + i * 5 + j) & 1023, { amp: 6, bow: (j ? -10 : 12) * Math.sin(tk + i), few: 0.62, seg: 8 }); };
      S.forEach((q, i) => { if (q.far) { th(q, i); put(q, i + 1); } });
      for (const [dx, k, w] of [[0, 1, 1], [-8, 0.7, 0], [8, 0.56, 0]]) cnrArc({ x: C.x + dx, y: -1 }, { x: C.x + dx * 0.6 + 2, y: C.y * (1 + 1.1 * k) * sc.on }, (tk * 3 + dx + 40) & 1023, { amp: 9, seg: 9, w, few: 0.5 });
      S.forEach((q, i) => { if (!q.far) { th(q, i); put(q, i + 1); } });
    } else {
      S.forEach((q, i) => { const z = S[i + 1]; if (!z) return; if (!z.free && !q.free && !z.come && !q.come) cnrGap(q, z, (tk + i * 37) & 1023, gl * clamp(1 + p.gp * 0.06, 0.3, 1.6), white(i)); else if (z.come && !z.clip) cnrArc(q, z, (tk * 5 + i) & 1023, { amp: 4, few: 0.6 }); });
      S.forEach((q, i) => { const z = S[1]; if (q.free && !i && z && !p.dn && !(p.fa > 0) && gl > 0.5) cnrArc({ x: z.x, y: Math.min(-4, z.y + 8) }, q, (tk * 5 + i) & 1023, { amp: 4, few: 0.8, seg: 9, w: 0 }); put(q, i); });
    }
    for (const z of A) if (!z.far && !z.done) z.go(z);
    sprKeep(st, true, o.tint, '#9fc4ea');
  },
};
