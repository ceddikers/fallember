'use strict';
// THE LAST AMMONITE (docs/plan/88-arena-salt-glass-last.md 4.5), its body. Rules: ar-ammonite-moves.js. How it moves: ar-ammonite-up.js. Effects: ar-ammonite-fx.js.
//
// The shell isn't a picture. It's a line (AMM_T: a point every half pixel, from the opening back to the tip) with a thickness, and what's on it is worked out from how far along (s) and how far across (v, -1 at the inside of the coil, 1 at the outside) a pixel is.
// So the same shell can be wound up, rolled, turned away from us, half unrolled or dead straight and going off into the distance, and the ribs, the seams between its rooms and everything grown onto it stay where they are.
//
//   ammShape(P, o)     where the line runs. o from ammWound (a coil round a middle) or by hand: x, y (the opening), psi (which way it goes from there), su (this much of it straight, px), yaw (turned away from us), k (size)
//   ammLay(B, P)       the line onto the picture: which point of it each pixel belongs to
//   ammLight(B, P, o)  and the light. o.on [14]: how bright each of its rooms is (0: next to the animal), o.lamp: green light from outside, o.crack: split open from this rib inward, o.flash
//   ammGrown(B, P, o)  thorns, barnacles, the anchor, the chains
//   ammAnimal(B, A, o) what lives in it
const AMM_TAU = Math.PI * 2, AMM_R = 134, AMM_GROW = 1.9, AMM_B = Math.log(AMM_GROW) / AMM_TAU, AMM_RC = 0.742, AMM_HH = 0.268, AMM_LEN = AMM_RC * AMM_R / AMM_B, AMM_S0 = -17, AMM_NRIB = 40;
// its rooms: the animal's in the first AMM_ROOM radians of it, and behind that there are fourteen, AMM_CH radians each
const AMM_ROOM = 1.95, AMM_CH = 0.62, AMM_NCH = 14;
const ammRib = f => AMM_NRIB / AMM_TAU * (f - f * f / (AMM_TAU * 11)), ammFOf = s => -Math.log(1 - s / AMM_LEN) / AMM_B, ammSOf = f => AMM_LEN * (1 - Math.exp(-AMM_B * f)), ammRibF = n => { const M = AMM_TAU * 11; return (M - Math.sqrt(M * M - 4 * M * n * AMM_TAU / AMM_NRIB)) / 2; };
const AMM_C = {
  shell: arRamp(['#030509', '#060a10', '#0a1018', '#101923', '#182430', '#23333f', '#324750', '#48605f', '#6d8580', '#9fb3a6', '#d3dfca', '#f6faea']),
  glow: arRamp(['#020c0b', '#04191a', '#08302c', '#0d5246', '#178066', '#2fb78c', '#74e6b6', '#c4ffde', '#f6fff2']),
  flesh: arRamp(['#030407', '#06080e', '#0b0f17', '#111823', '#182331', '#233444', '#36505f', '#5b7c86', '#a0c0c0', '#e4f8ee']),
  helm: arRamp(['#030408', '#060910', '#0b111b', '#121c28', '#1b2a38', '#293e4c', '#3f5a66', '#648289', '#9dbbb6', '#d6ebdc', '#f8fff4']),
  green: arRamp(['#02090a', '#04120f', '#07201b', '#0c342b', '#125041', '#1d745c', '#36a07c', '#67caa0', '#aef0c8', '#ecffe8']),
  bone: arRamp(['#0b0d10', '#191c1e', '#2f3231', '#4c4e49', '#706f64', '#9a9684', '#c4bfa6', '#e8e4cc', '#fbfaec']),
  rust: arRamp(['#07070a', '#0e0d10', '#191718', '#2a2422', '#40342e', '#5c483c', '#7f6652', '#ad957a', '#e2d3b4']),
};
const AMM_KEY = (() => { const v = [-0.5, -0.66, 0.56], l = Math.hypot(...v); return v.map(q => q / l); })();
// ---------------------------------------------------------------- the same for every shape it's in: how far along each point is (s), how far round (f), which rib (p), how many px from one to the next (r), how thick (u: 1 at the opening)
const AMM_T = (() => { const n = Math.floor((AMM_LEN * (1 - 5 / AMM_R) - AMM_S0) / 0.5), T = { n, i0: Math.round(-AMM_S0 / 0.5), s: new Float32Array(n), f: new Float32Array(n), u: new Float32Array(n), p: new Float32Array(n), r: new Float32Array(n) }; for (let i = 0; i < n; i++) { const s = AMM_S0 + i * 0.5, u = 1 - s / AMM_LEN, f = -Math.log(u) / AMM_B; T.s[i] = s; T.u[i] = u; T.f[i] = f; T.p[i] = ammRib(f); T.r[i] = AMM_TAU * AMM_RC * AMM_R * u / (AMM_NRIB * (1 - f / (AMM_TAU * 5.5))); } return T; })();
// ---------------------------------------------------------------- and across it: how round, how the ribs run (in ribs, + toward the tip), where they fork, how the seams between the rooms wander, where the opening ends (with a piece broken out of it)
const AMM_NV = 97, AMM_HV = (AMM_NV - 1) / 2, AMM_PZ = new Float32Array(AMM_NV), AMM_PN = new Float32Array(AMM_NV), AMM_PF = new Float32Array(AMM_NV), AMM_OFF = new Float32Array(AMM_NV), AMM_FK = new Float32Array(AMM_NV), AMM_SUT = new Float32Array(AMM_NV), AMM_LIP = new Float32Array(AMM_NV);
{
  const tri = x => 1 - 4 * Math.abs(x - Math.floor(x + 0.5));
  for (let i = 0; i < AMM_NV; i++) {
    const v = i / AMM_HV - 1, w = Math.min(0.999, Math.abs(v)), p = 2.5, z = Math.pow(1 - Math.pow(w, p), 1 / p), q = (v + 1) / 2, dz = -Math.pow(w, p - 1) * Math.pow(Math.max(1e-4, 1 - Math.pow(w, p)), 1 / p - 1) * Math.sign(v), l = Math.hypot(dz, 1); AMM_PZ[i] = z; AMM_PN[i] = -dz / l; AMM_PF[i] = 1 / l;
    AMM_OFF[i] = 0.42 * Math.sin((q - 0.12) * 5.2) * (1 - 0.4 * q) - 0.95 * Math.pow(q, 3.2) + 0.2 * (1 - q); AMM_FK[i] = 0.25 * smooth(clamp((q - 0.5) / 0.2, 0, 1)); AMM_SUT[i] = 0.17 * tri(q * 2.1 + 0.1) + 0.085 * tri(q * 6.3 + 0.3) + 0.045 * tri(q * 17 + 0.2);
    const b = q > 0.6 && q < 0.9 ? Math.min((q - 0.6) / 0.05, (0.9 - q) / 0.09, 1) : 0; AMM_LIP[i] = -0.12 + b * (0.85 + 0.3 * tri(q * 9)) + 0.07 * tri(q * 11);
  }
}
// ---------------------------------------------------------------- everything about a spot on the shell that doesn't change when it moves, worked out once (AMM_NV across for every point along). E how far from the nearest rib (in ribs), RB on a rib, SL which way it slopes there, AD steps lighter or darker, CR how worn the top of the rib is, LT LM how bright when its room is lit, SP how much green seeps out when it isn't, K which room, SD how far to its seam
let AMM_X0 = null;
function ammTex(part = 1) {
  const T = AMM_T, n = T.n, N = n * AMM_NV; if (!AMM_X0) AMM_X0 = { at: 0, E: new Float32Array(N), RB: new Uint8Array(N), SL: new Float32Array(N), AD: new Float32Array(N), CR: new Float32Array(N), LT: new Float32Array(N), LM: new Float32Array(N), SP: new Float32Array(N), K: new Int8Array(N), SD: new Float32Array(N) };
  const X = AMM_X0, to = Math.min(n, X.at + Math.ceil(n * part)); for (let i = X.at; i < to; i++) {
    const f = T.f[i], wob = 0.1 * Math.sin(f * 9.1) + 0.06 * Math.sin(f * 23.7), p = T.p[i], r = T.r[i]; for (let j = 0; j < AMM_NV; j++) {
      const c = i * AMM_NV + j, v = j / AMM_HV - 1, ph = p - AMM_OFF[j] + wob, m = Math.floor(ph + 0.5), d = ph - m, w = AMM_FK[j], ad = Math.abs(d), e = (ad - w) * (d < 0 ? -1 : 1), half = w > 0.12 ? 0.17 : 0.23, h = Math.abs(e) / half, rib = h < 1, g = p - AMM_OFF[j] - AMM_LIP[j]; X.E[c] = Math.abs(e); X.RB[c] = rib ? 1 : 0;
      X.SL[c] = 0.8 * (rib ? (e < 0 ? -1 : 1) * Math.min(1, h * 1.5) * 1.05 : (e < 0 ? 0.35 : -0.35) * Math.min(1, (h - 1) * 0.8)); X.CR[c] = rib ? 1.1 + 2.8 * (hash2(m, 3, 17) * 0.6 + 0.4 * arN(ph * 0.7, v * 3.1 + 7, 23)) : 0; let a = 0.6 * (arN(ph * 2.3, v * 9, 29) - 0.5) + (rib ? -0.5 : -2.1 - 0.5 * Math.min(1, h - 1)); if (v < -0.62) a -= 3 * (-0.62 - v) / 0.38;
      // (the lip of the opening: thick, rolled over, a dark line behind it)
      if (g < 0.3) { X.RB[c] = 1; X.E[c] = Math.abs(g - 0.1); X.SL[c] = 0.8 * (g - 0.12) / 0.18; X.CR[c] = 3; a = 0.9; } else if (g < 0.46) a = -3;
      const q = (f - AMM_ROOM) / AMM_CH + AMM_SUT[j]; let k = -1, sd = 9, cf = 0; if (q >= 0 && q < AMM_NCH) { k = q | 0; const z = q - k, y = 2 * z - 1; cf = 1 - y * y; sd = (z < 0.5 ? z : 1 - z) * AMM_CH; } else if (q >= AMM_NCH) k = 100; X.K[c] = k; X.SD[c] = sd;
      if (k < 0) cf = 1; const lm = 1 - Math.pow(Math.abs(v + 0.08), 2.2); X.LM[c] = lm * (0.42 + 0.58 * cf); X.LT[c] = (rib ? (h > 0.62 ? 3.6 * lm : 0) : 2 + 6 * lm * Math.min(1, (h - 1) * 1.1 + 0.35)) * (0.42 + 0.58 * cf); X.SP[c] = rib || k < 0 ? -9 : 2.4 * (1 - Math.min(1, Math.abs(v) * 1.1)) + 0.9 * (arN(f * 5, v * 4, 31) - 0.4); void r; X.AD[c] = a;
    }
  } X.at = to; return X.at >= n;
}
// ---------------------------------------------------------------- a picture as big as the screen. I: which point of the line a pixel belongs to (+1; 65000 and up: something else), V: how far across (0 to AMM_NV - 1), Z: how near
function ammBuf(W = 700, H = 392) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), n = W * H; return { c, g, im, W, H, P: new Uint32Array(im.data.buffer), I: new Uint16Array(n), V: new Uint8Array(n), Z: new Float32Array(n), ox: -30, oy: -16, b: [W, H, 0, 0], was: null, U: null, sx: 0, sy: 0 }; }
function ammClear(B) { const [x0, y0, x1, y1] = B.b; for (let y = y0; y < y1; y++) { const j = y * B.W; B.P.fill(0, j + x0, j + x1); B.I.fill(0, j + x0, j + x1); } if (x1 > x0) B.was = B.was ? [Math.min(x0, B.was[0]), Math.min(y0, B.was[1]), Math.max(x1, B.was[2]), Math.max(y1, B.was[3])] : B.b; B.b = [B.W, B.H, 0, 0]; }
function ammPut(B) { let [x0, y0, x1, y1] = B.b; if (B.was) { x0 = Math.min(x0, B.was[0]); y0 = Math.min(y0, B.was[1]); x1 = Math.max(x1, B.was[2]); y1 = Math.max(y1, B.was[3]); } B.was = null; if (x1 > x0) B.g.putImageData(B.im, 0, 0, x0, y0, x1 - x0, y1 - y0); }
const ammShow = (q, B, dx = 0, dy = 0) => { const [x0, y0, x1, y1] = B.b; if (x1 > x0) q.drawImage(B.c, x0, y0, x1 - x0, y1 - y0, B.ox + x0 + dx, B.oy + y0 + dy, x1 - x0, y1 - y0); };
// ---------------------------------------------------------------- where the line runs. x, y, hx, hy which way it goes there (toward the tip), a half as high as it is there, z how near, tz how much it comes toward us there (-1 to 1), r px from rib to rib, cv how much it bends
const ammLine0 = () => { const P = { n: AMM_T.n }; for (const k of ['x', 'y', 'hx', 'hy', 'a', 'z', 'tz', 'r', 'cv', 'X', 'Y', 'C']) P[k] = new Float32Array(AMM_T.n); return P; };
// a coil round (cx, cy) with its opening at the angle th (90 degrees: straight down under it, facing left), k times as big, turned by yaw round its own middle
const ammWound = (cx, cy, th, k = 1, o = {}) => { const c = Math.cos(th), d = Math.sin(th), r = AMM_RC * AMM_R * k; return Object.assign({ x: cx + r * c, y: cy + r * d, psi: Math.atan2(-c - AMM_B * d, d - AMM_B * c), pv: -r * c, k }, o); };
function ammShape(P, o) {
  const T = AMM_T, n = T.n, i0 = T.i0, k = o.k || 1, yaw = o.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw), D = o.D || 620, vx = o.vx ?? 320, vy = o.vy ?? 150, su = o.su || 0, sd = o.sd || 70, pv = o.pv || 0, dep = o.dep || 0, { X, Y, C } = P;
  for (let g = 0; g < 2; g++) { let x = 0, y = 0, a = o.psi || 0; for (let i = i0; g ? i >= 0 : i < n; g ? i-- : i++) { const w = su > -sd / 2 ? clamp((su - T.s[i]) / sd + 0.5, 0, 1) : 0, b = 1 - w * w * (3 - 2 * w), c = Math.cos(a); X[i] = x; Y[i] = y; C[i] = c; P.cv[i] = AMM_HH / AMM_RC * b; const h = g ? -0.5 : 0.5; x += c * h; y += Math.sin(a) * h; a -= b * h / (AMM_RC * AMM_R * T.u[i]); } }
  for (let i = 0; i < n; i++) { const p = X[i] * k - pv, de = p * sy + dep, q = D / (D + de), x = o.x + pv + p * cy, y = o.y + Y[i] * k, tz = -C[i] * sy; P.x[i] = vx + (x - vx) * q; P.y[i] = vy + (y - vy) * q; P.a[i] = AMM_HH * AMM_R * T.u[i] * k * q; P.z[i] = -de * q + 0.1 * AMM_R * T.u[i] * k; P.tz[i] = tz; P.r[i] = T.r[i] * k * q * Math.sqrt(1 - tz * tz * 0.98); }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), x = P.x[b] - P.x[a], y = P.y[b] - P.y[a], l = Math.sqrt(x * x + y * y); if (l > 0.02) { P.hx[i] = x / l; P.hy[i] = y / l; } else if (i) { P.hx[i] = P.hx[i - 1]; P.hy[i] = P.hy[i - 1]; } } P.o = o; return P;
}
// ---------------------------------------------------------------- the line onto the picture
function ammLay(B, P, from = 0, to = 1e9) {
  const { W, H, I, V, Z, ox, oy } = B, T = AMM_T, n = Math.min(P.n, to), E = AMM_OFF[AMM_NV - 1]; let [bx0, by0, bx1, by1] = B.b;
  for (let i = from; i < n; i++) {
    const a = P.a[i], X = P.x[i] - ox, Y = P.y[i] - oy; if (X < -a - 40 || X > W + a + 40 || Y < -a - 40 || Y > H + a + 40) continue; const hx = P.hx[i], hy = P.hy[i], nx = -hy, ny = hx, p = T.p[i], z0 = P.z[i], sh = -a * P.tz[i], e = p * 2 + 0.5 - 2 * E, f = Math.abs(e - Math.floor(e + 0.5)) * 2, top = Math.max(0, 0.05 * (1 - f * 1.7)), m = Math.max(3, Math.ceil(a * (2 + top) / 0.62)), dv = (2 + top) / m, lip = p < 2.6; let v = -1;
    // (the ribs stick out past the edge on the outside of the coil)
    for (let j = 0; j <= m; j++, v += dv) { const t = v > 1 ? AMM_NV - 1 : (v + 1) * AMM_HV | 0; if (lip && p - AMM_OFF[t] < AMM_LIP[t]) continue; const pz = v > 1 ? 0 : AMM_PZ[t], b = sh * pz, x = Math.round(X + nx * a * v + hx * b), y = Math.round(Y + ny * a * v + hy * b); if (x < 1 || y < 4 || x >= W - 1 || y >= H - 4) continue; const c = y * W + x, z = z0 + a * 0.85 * pz; if (I[c] !== 0 && Z[c] >= z) continue; I[c] = i + 1; V[c] = t; Z[c] = z; if (x < bx0) bx0 = x; if (y < by0) by0 = y; if (x >= bx1) bx1 = x + 1; if (y >= by1) by1 = y + 1; }
  }
  B.b = [bx0, by0, bx1, by1];
}
// ---------------------------------------------------------------- and the light. o.lamp [{ x, y, z, r, k }]: green light from outside (its own throat, a ray going by)
function ammLight(B, P, o = {}) {
  if (!AMM_X0 || AMM_X0.at < AMM_T.n) ammTex(1); const { W, P: Q, I, V, Z, ox, oy } = B, [x0, y0, x1, y1] = B.b, T = AMM_T, X = AMM_X0, on = o.on || [], C = AMM_C.shell, G = AMM_C.glow, N = AMM_C.green, [K0, K1, K2] = o.key || AMM_KEY, seep = o.seep ?? 0.5, amb = (o.amb ?? 1.1) + 9 * (o.flash || 0), lamp = o.lamp || [], nl = lamp.length, NV = AMM_NV, crack = o.crack ?? 99, runs = o.runs || [], nr = runs.length;
  for (let y = y0; y < y1; y++) for (let x = x0, c = y * W + x0; x < x1; x++, c++) {
    const id = I[c]; if (id === 0 || id >= 65000) continue; const i = id - 1, j = V[c], u = i * NV + j, hx = P.hx[i], hy = P.hy[i], tz = P.tz[i], tp = Math.sqrt(1 - tz * tz), ro = P.r[i] * (1 + P.cv[i] * (j / AMM_HV - 1)), k = X.K[u], rib = X.RB[u] === 1, pn = AMM_PN[j], pf = AMM_PF[j], sl = X.SL[u];
    const bx = -hy * pn - tz * hx * pf, by0 = hx * pn - tz * hy * pf, bz = tp * pf; let nx = bx + hx * tp * sl, ny = by0 + hy * tp * sl, nz = bz + tz * sl; { const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l; }
    const big = bx * K0 + by0 * K1 + bz * K2, L = nx * K0 + ny * K1 + nz * K2, de = X.E[u] * ro; let s = amb + X.AD[u] + (big > 0 ? 3.3 * big : -0.6); if (rib) { if (L > 0) s += 3.8 * L; if (de < 0.62 && ro > 3.4) s += X.CR[u]; }
    // what's nearer throws its shadow on what's behind it
    const z = Z[c]; { let g = 0, q; if (I[c + 3] && (q = Z[c + 3] - z) > g) g = q; if (I[c - 3] && (q = Z[c - 3] - z) > g) g = q; if (I[c + 3 * W] && (q = Z[c + 3 * W] - z) > g) g = q; if (I[c - 3 * W] && (q = Z[c - 3 * W] - z) > g) g = q; if (g > 2) s -= Math.min(3.4, 0.24 * g); }
    const by = AR_BY[(y & 7) * 8 + (x & 7)] * 0.55 + 0.2; let line = false; if (k !== 100) { const a = I[c - 1], b = I[c - W]; line = (a !== 0 && a < 65000 && X.K[(a - 1) * NV + V[c - 1]] !== k && a - id < 60 && id - a < 60) || (b !== 0 && b < 65000 && X.K[(b - 1) * NV + V[c - W]] !== k && b - id < 60 && id - b < 60); }
    const sd = X.SD[u] * ro * 6.37, f0 = T.f[i]; let lit = k >= 0 && k < 14 ? on[k] || 0 : 0, col; for (let m = 0; m < nr; m++) { const q = Math.abs(f0 - runs[m][0]) / 0.62; if (q < 1) { const g = 1.5 * runs[m][1] * (1 - q * q); if (g > lit) lit = g; } } if (line) { s = s * 0.4 - 0.8; } else if (sd < 2.2 && k >= 0 && k < 14) s += 0.9;
    // a room that's lit: the light's inside, brightest in the middle between two ribs, and it doesn't reach the seams or the edges
    if (T.f[i] >= crack && de > ro * 0.5 - 0.7) { const q = 8.4 - (T.f[i] - crack) * 1.1 + by; col = G[q >= 8 ? 8 : q < 4.6 ? 4 : q | 0]; }
    else if (lit > 0.03 && !line && ro < 15) { const e = j / AMM_HV - 1, t = sd < 1.1 ? 0 : (lit < 1 ? lit : 1 + 0.12 * (lit - 1)) * (8.8 - 5.4 * e * e) - (rib && ro > 9 ? 1.2 : 0); if (t > 1) { const q = t + by; col = G[q >= 8 ? 8 : q | 0]; } }
    else if (lit > 0.03 && !line) { const g = sd < 2.2 ? 0 : sd > 8 ? 1 : 0.3 + 0.7 * (sd - 2.2) / 5.8, t = g * (X.LT[u] * (lit < 1 ? lit : 1) + (lit > 1 ? 2.4 * (lit - 1) * X.LM[u] : 0)); if (t > (rib ? 1.6 : 1)) { const q = t + by; col = G[q >= 8 ? 8 : q | 0]; } else s += lit * (rib ? 0.8 : 0.4); }
    else if (seep > 0 && X.SP[u] > 0 && !line) { const q = seep * X.SP[u] + by - 0.3; if (q > 1) col = G[q >= 3 ? 3 : q | 0]; }
    if (col === undefined) {
      let gr = 0; for (let m = 0; m < nl; m++) { const q = lamp[m], dx = q.x - x - ox, dy = q.y - y - oy, dz = q.z - z, d2 = dx * dx + dy * dy + dz * dz, R = q.r; if (d2 > R * R) continue; const D = Math.sqrt(d2) + 1e-3, f = 0.22 + (nx * dx + ny * dy + nz * dz) / D; if (f > 0) { const E = 1 - D / R; gr += q.k * f * E * E; } } if (gr > 1.2) gr = 1.2;
      // where it ends: a thin light edge
      if (I[c - 1] === 0 || I[c + 1] === 0 || I[c - W] === 0 || I[c + W] === 0) s = Math.max(s, (nx < 0 || ny < 0 ? 5.4 : 3.2) + (rib ? 2 : 0)); s += by; const g2 = gr > 0 ? 8 * gr * (rib ? 1 : 0.55) + (rib && de < 0.8 ? 1.4 * gr : 0) + by : 0; col = g2 > s ? N[g2 >= 9 ? 9 : g2 | 0] : C[s <= 0 ? 0 : s >= 11 ? 11 : s | 0];
    }
    Q[c] = col;
  }
}
// ---------------------------------------------------------------- where a point on it has got to: f how far round, v across
function ammAt(P, f, v) { const i = clamp(Math.round((ammSOf(f) - AMM_S0) / 0.5), 0, P.n - 1), a = P.a[i], pz = Math.abs(v) < 1 ? AMM_PZ[(v + 1) * AMM_HV | 0] : 0, b = -a * P.tz[i] * pz, hx = P.hx[i], hy = P.hy[i]; return { x: P.x[i] - hy * a * v + hx * b, y: P.y[i] + hx * a * v + hy * b, nx: -hy, ny: hx, tx: hx, ty: hy, a, i, z: P.z[i] + a * 0.85 * pz, tp: Math.sqrt(1 - P.tz[i] * P.tz[i]) }; }
const ammUnder = (B, x, y, z) => { if (B.mx != null) x = Math.round(2 * B.mx) - x - 2 * B.ox; const U = B.U, X = x + B.ox - U.sx - U.ox, Y = y + B.oy - U.sy - U.oy; if (X < 0 || Y < 0 || X >= U.W || Y >= U.H) return false; const c = Y * U.W + X; return U.I[c] !== 0 && U.Z[c] > z; };
function ammDot(B, x, y, col, z) { x = Math.round(x) - B.ox; y = Math.round(y) - B.oy; const { W, b } = B; if (x < 1 || y < 4 || x >= W - 1 || y >= B.H - 4) return; const c = y * W + x; if (B.I[c] !== 0 && B.Z[c] > z) return; if (B.U !== null && ammUnder(B, x, y, z)) return; B.I[c] = 65000; B.Z[c] = z; B.P[c] = col; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1; }
// green light on something at (x, y) that faces (nx, ny, nz)
function ammGlowOn(lamp, x, y, nx, ny, nz) { let g = 0; for (const q of lamp) { const lx = q.x - x, ly = q.y - y, lz = (q.z || 0) * 0.4 + 12, D = Math.sqrt(lx * lx + ly * ly + lz * lz); if (D > q.r) continue; const f = 0.2 + (nx * lx + ny * ly + nz * lz) / D, e = 1 - D / q.r; if (f > 0) g += q.k * f * e * e; } return g > 1.15 ? 1.15 : g; }
// a thorn: from (x, y) to its tip (tx, ty), r thick at the bottom, bent by bd px. Lit like everything else
function ammThorn(B, x, y, tx, ty, r, R, o = {}) {
  const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l, n = Math.max(2, Math.ceil(l / 0.6)), bd = o.bend || 0, z = o.z ?? 1e6, v0 = (o.v || 0) + 9 * (o.flash || 0), K = AMM_KEY, stub = o.stub || 0, lamp = o.lamp || [];
  for (let i = 0; i <= n; i++) { const q = i / n; if (q > 1 - stub) break; const w = Math.max(0.45, r * Math.pow(1 - q, 0.8)), cx = x + dx * q + px * bd * Math.sin(q * Math.PI) * 0.6, cy = y + dy * q + py * bd * Math.sin(q * Math.PI) * 0.6, m = Math.max(1, Math.ceil(w / 0.55)); for (let j = -m; j <= m; j++) { const e = j / m, nz = Math.sqrt(Math.max(0, 1 - e * e)), L = (px * e) * K[0] + (py * e) * K[1] + nz * K[2], X = cx + px * w * e, Y = cy + py * w * e, by = AR_BY[((Math.round(Y) & 7) << 3) + (Math.round(X) & 7)] * 0.5; let s = v0 + 1 + 6.5 * (L > 0 ? L : 0) + 2 * q + by; if (o.ring) s -= 1.4 * ((i * 0.6 / 3) % 1 < 0.35 ? 1 : 0); if (Math.abs(e) > 0.86 && L < 0.1) s = 0.4; const g = lamp.length ? 8 * ammGlowOn(lamp, X, Y, px * e, py * e, nz) : 0; ammDot(B, X, Y, g > s ? AMM_C.green[g | 0] : R[s <= 0 ? 0 : s >= R.length - 1 ? R.length - 1 : s | 0], z + w * nz); } }
}
// ---------------------------------------------------------------- pieces carved once and drawn turned, with the light staying put. f(x, y) gives [height, steps lighter or darker] or null
const AMM_CUT = new Map();
function ammCarve(key, w, h, ox, oy, f) {
  let M = AMM_CUT.get(key); if (M) return M; const n = w * h, z = new Float32Array(n).fill(-1e3), m = new Uint8Array(n), s = new Float32Array(n), N = new Float32Array(n * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x - ox + 0.5, y - oy + 0.5); if (q) { const c = y * w + x; z[c] = q[0]; m[c] = 1; s[c] = q[1] || 0; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = y * w + x; if (!m[c]) continue; const g = (a, b) => { const A = m[a] ? z[a] : z[c] - 1.6, D = m[b] ? z[b] : z[c] - 1.6; return (A - D) / 2; }, dx = x > 0 && x < w - 1 ? g(c - 1, c + 1) : 0, dy = y > 0 && y < h - 1 ? g(c - w, c + w) : 0, l = Math.hypot(dx, dy, 1); N[c * 3] = dx / l; N[c * 3 + 1] = dy / l; N[c * 3 + 2] = 1 / l; }
  M = { w, h, ox, oy, z, m, s, N }; AMM_CUT.set(key, M); return M;
}
// at (x, y), turned by a radians, k times as big. o.z how near, o.v steps lighter, o.lamp green lights, o.sunk: the ribs of the shell have grown over it, o.dark: only its shadow
function ammPiece(B, M, x, y, a, C, o = {}) {
  const c = Math.cos(a), d = Math.sin(a), k = o.k || 1, K = AMM_KEY, z0 = o.z ?? 1e5, v0 = (o.v || 0) + 9 * (o.flash || 0), lamp = o.lamp || [], G = AMM_C.green, X = [], Y = []; for (const [p, q] of [[-M.ox, -M.oy], [M.w - M.ox, -M.oy], [-M.ox, M.h - M.oy], [M.w - M.ox, M.h - M.oy]]) { X.push(x + (p * c - q * d) * k); Y.push(y + (p * d + q * c) * k); }
  const { W, H, b, ox, oy } = B, x0 = Math.max(Math.floor(Math.min(...X)), ox + 1), x1 = Math.min(Math.ceil(Math.max(...X)), ox + W - 2), y0 = Math.max(Math.floor(Math.min(...Y)), oy + 4), y1 = Math.min(Math.ceil(Math.max(...Y)), oy + H - 5), T = AMM_X0;
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
    const dx = (px - x) / k, dy = (py - y) / k, mx = Math.floor(dx * c + dy * d + M.ox), my = Math.floor(-dx * d + dy * c + M.oy); if (mx < 0 || my < 0 || mx >= M.w || my >= M.h) continue; const i = my * M.w + mx; if (!M.m[i]) continue; const j = (py - oy) * W + px - ox, z = z0 + M.z[i] * k, id = B.I[j]; if ((id !== 0 && B.Z[j] > z) || (B.U !== null && ammUnder(B, px - ox, py - oy, z))) continue;
    if (o.sunk && id > 0 && id < 65000 && T.RB[(id - 1) * AMM_NV + B.V[j]] && hash2((AMM_T.p[id - 1] * 1.02) | 0, 7, 5) < o.sunk) continue; if (o.dark) { if (id !== 0 && id < 65000) B.P[j] = AMM_C.shell[1]; continue; }
    const n0 = M.N[i * 3], n1 = M.N[i * 3 + 1], nz = M.N[i * 3 + 2], nx = n0 * c - n1 * d, ny = n0 * d + n1 * c, L = nx * K[0] + ny * K[1] + nz * K[2], by = AR_BY[((py - oy) & 7) * 8 + ((px - ox) & 7)] * 0.55, sp = (nx * K[0] + ny * K[1] + nz * (K[2] + 1)) / 1.77; let s = v0 + 1.2 + 5 * (L > 0 ? L : 0) + M.s[i] + (sp > 0.94 ? (sp - 0.94) * 50 : 0) + by; const E = mx < 1 || my < 1 || mx >= M.w - 1 || my >= M.h - 1 || !M.m[i - 1] || !M.m[i + 1] || !M.m[i - M.w] || !M.m[i + M.w]; if (E) s = nx + ny < 0.2 ? Math.max(s, 5.4) : Math.min(s, 1);
    const g = lamp.length ? 8 * ammGlowOn(lamp, px, py, nx, ny, nz) + by : 0; B.I[j] = 65001; B.Z[j] = z; B.P[j] = g > s && g > 1 ? G[g >= 9 ? 9 : g | 0] : C[s <= 0 ? 0 : s >= C.length - 1 ? C.length - 1 : s | 0]; if (px - ox < b[0]) b[0] = px - ox; if (py - oy < b[1]) b[1] = py - oy; if (px - ox >= b[2]) b[2] = px - ox + 1; if (py - oy >= b[3]) b[3] = py - oy + 1;
  }
}
const ammSeg = (x, y, ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); return [Math.hypot(x - ax - ex * t, y - ay - ey * t), t]; };
// a smooth line through points that go from right to left, as y by x
const ammLine1 = L => { const A = new Float32Array(180); for (let x = -120; x < 60; x++) { let i = 1; while (i < L.length - 1 && x < L[i][0]) i++; const p = L[i - 1], q = L[i], a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 1)], t = clamp((p[0] - x) / (p[0] - q[0]), 0, 1), h = p[0] - q[0], m0 = (q[1] - a[1]) / ((a[0] - q[0]) || h) * h, m1 = (b[1] - p[1]) / ((p[0] - b[0]) || h) * h, t2 = t * t, t3 = t2 * t; A[x + 120] = (2 * t3 - 3 * t2 + 1) * p[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * q[1] + (t3 - t2) * m1; } return x => A[clamp(Math.floor(x + 120), 0, 179)]; };
// ---------------------------------------------------------------- the helmet it lives under. Its point is on the left (away from the shell), (0, 0) is the middle of the opening. Plates one over the other, fluted, a rolled edge over the eye, blades down the back
const AMM_HTOP = ammLine1([[34, -31], [12, -42], [-6, -46], [-24, -44], [-42, -35], [-56, -21], [-68, -4], [-80, 17]]), AMM_HLOW = ammLine1([[34, 16], [12, 6], [-8, -3], [-26, -6], [-42, -3], [-57, 4], [-69, 10], [-80, 17]]);
const ammHelm = () => ammCarve('helm', 122, 84, 84, 62, (x, y) => {
  for (const [ax, ay, bx, by, r] of [[8, -40, 27, -58, 4], [-13, -43, 7, -60, 4], [-33, -38, -15, -56, 3.7], [-50, -26, -37, -44, 3.1], [-64, -8, -55, -24, 2.4]]) { const [d, t] = ammSeg(x, y, ax, ay, bx, by), w = r * Math.pow(1 - t, 0.8) + 0.5; if (d < w && t > 0.03) return [15 + Math.sqrt(w * w - d * d) * 1.3, 0.8 + t]; }
  const yt = AMM_HTOP(x), yb = AMM_HLOW(x); if (x < -80 || x > 34 || y < yt || y > yb + 0.4) return null; const t = clamp((y - yt) / Math.max(1, yb - yt), 0, 1), fr = clamp((x + 82) / 34, 0.2, 1); let z = 3 + 22 * Math.sin(Math.PI * 0.56 * Math.pow(t, 0.8)) * fr, s = -1; const bl = 7 * Math.sin(Math.PI * Math.min(1, t * 1.02)) - 9 * t, seam = X0 => X0 - bl;
  let last = -99; for (const X0 of [-52, -33, -13, 8]) { const D = x - seam(X0); if (D >= 0) { last = D; z += 1.6; if (D < 13) z += 3.6 * (1 - D / 13); } if (D >= 0 && D < 1.2) s += 2; if (D < 0 && D > -2.2) s -= 1.6; }
  // (flutes: thin grooves that fan out from the edge over the eye)
  { const g = (last > -50 ? last : x + 80) / 4.4, f = g - Math.floor(g); z += 0.75 * Math.sin(f * AMM_TAU); if (f > 0.84 && g > 0.5) s -= 0.8; } { const e = Math.abs(t - 0.36) * (yb - yt); if (e < 3) z += 1.5 * (1 - e / 3); }
  const e = yb - y; if (e < 4.6) { z += 3.2 * Math.sin(Math.PI * clamp(e / 4.6, 0, 1)); s += 0.9; } else if (e < 5.9) s -= 1.9; return [z, s];
});
// the plate under the eye, and what's between the two: dark
const AMM_CTOP = ammLine1([[34, 26], [14, 17], [-6, 9], [-24, 6], [-42, 9], [-57, 14], [-70, 18]]), AMM_CLOW = ammLine1([[34, 27], [18, 31], [2, 34], [-14, 35], [-34, 32], [-50, 26], [-62, 20], [-70, 18]]);
const ammChin = () => ammCarve('chin', 108, 54, 72, 6, (x, y) => { const yt = AMM_CTOP(x), yb = AMM_CLOW(x); if (x < -70 || x > 34 || y < yt || y > yb) return null; const t = clamp((y - yt) / Math.max(1, yb - yt), 0, 1), fr = clamp((x + 74) / 26, 0.25, 1); let z = 4 + 13 * Math.sin(Math.PI * (0.38 + 0.55 * t)) * fr, s = -1.4; for (const X0 of [-44, -22, 2, 24]) { const D = x - X0 + 7 * t + 2 * Math.sin(t * 3); if (D >= 0) { z += 1.2; if (D < 11) z += 2.8 * (1 - D / 11); } if (D >= 0 && D < 1.1) s += 1.7; if (D < 0 && D > -2) s -= 1.4; } const e = y - yt; if (e < 3.4) { z += 2 * Math.sin(Math.PI * e / 3.4); s += 1.1; } else if (e < 4.6) s -= 1.6; { const g = (x + y * 0.4) / 4.6, f = g - Math.floor(g); z += 0.6 * Math.sin(f * AMM_TAU); } return [z, s]; });
const ammFace = () => ammCarve('face', 100, 60, 64, 14, (x, y) => { const yt = AMM_HLOW(x) - 5, yb = AMM_CLOW(x) - 1; if (x < -62 || x > 34 || y < yt || y > yb) return null; const g = (x * 0.5 + y) / 4.4, f = g - Math.floor(g); return [6 * Math.sin(Math.PI * clamp((y - yt) / (yb - yt), 0, 1)) + 1.2 * Math.sin(f * Math.PI), -2.4 - (f < 0.2 ? 0.8 : 0)]; });
// an anchor. (0, 0) is where the shank meets the arms, the ring's up at the other end
const ammAnchor = () => ammCarve('anchor', 82, 100, 41, 82, (x, y) => {
  const ax = Math.abs(x), wear = 1.5 * (arN(x / 3, y / 3, 61) - 0.5), rod = (d, r, s) => (d < r ? [Math.sqrt(r * r - d * d) * 1.2, s + wear] : null); let best = null; const add = q => { if (q && (!best || q[0] > best[0])) best = q; };
  { const [d, t] = ammSeg(x, y, 0, 6, 0, -62); add(rod(d, 4.8 - 1.2 * t, 0)); } { const [d] = ammSeg(x, y, -27, -53, 27, -53); add(rod(d, 3.1, 0.2)); for (const q of [-27, 27]) add(rod(Math.hypot(x - q, y + 53), 4.6, 0.6)); } { const d = Math.abs(Math.hypot(x, y + 70) - 7); add(rod(d, 2.1, 0.4)); }
  { const R = 40, d = Math.abs(Math.hypot(x, y + 30) - R), an = Math.atan2(y + 30, ax); if (an > 0.12) add(rod(d, 4.9 - 1.7 * (1 - an / 1.57), 0)); const [e, t] = ammSeg(ax, y, 36, -9, 31, -34); if (e < 8.5 * (1 - t) + 0.6 && y < -8) add([3 + (ax < 35 ? 2 : 0) - 0.2 * e, ax < 35 ? 0.7 : -0.8]); } return best;
});
// ---------------------------------------------------------------- a chain through these points [[x, y], ...]: one link flat, the next on its edge
function ammChain(B, S, z, o = {}) {
  const C = AMM_C.rust, K = AMM_KEY, k = o.k || 1, lk = 5.4 * k, v0 = (o.v || 0) + 9 * (o.flash || 0); let s = 0, at = 0, n = 0; const L = []; for (let i = 0; i < S.length - 1; i++) { const [x0, y0] = S[i], [x1, y1] = S[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1e-3; while (at <= s + l) { const q = (at - s) / l; L.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, (x1 - x0) / l, (y1 - y0) / l, n++]); at += lk; } s += l; }
  for (const [x, y, ux, uy, i] of L) { const face = i % 2 === 0, ra = 4.1 * k, rb = (face ? 3 : 1.4) * k; for (let p = -6; p <= 6; p++) for (let q = -5; q <= 5; q++) { const e = Math.hypot(p / ra, q / rb); if (e > 1.5) continue; if (e > 1.06 || (face && e < 0.44 && k > 0.7)) { if (e > 1.06 || k > 1) ammDot(B, x + ux * p - uy * q, y + uy * p + ux * q, C[0], z - 1); continue; } const X = x + ux * p - uy * q, Y = y + uy * p + ux * q, L2 = (-uy * q + ux * p * 0.5) / rb * K[0] + (ux * q + uy * p * 0.5) / rb * K[1], by = AR_BY[((Math.round(Y) & 7) << 3) + (Math.round(X) & 7)] * 0.4; let v = v0 + 3 + 3.6 * L2 + (hash2(i, p + 9, 3) - 0.5) + by; if (e > 0.86 && L2 < 0) v = 0.5; ammDot(B, X, Y, C[v <= 0 ? 0 : v >= 8 ? 8 : v | 0], z + (face ? 0 : 1)); } }
}
// barnacles: [f, v, how big]. A little cone with a hole in it
const AMM_BARN = (() => { const L = [], put = (p, v, n, sp, sv, seed) => { for (let i = 0; i < n; i++) L.push([p + (hash2(i, 1, seed) - 0.5) * sp, v + (hash2(i, 2, seed) - 0.5) * sv, 2.6 + 3.6 * Math.pow(hash2(i, 3, seed), 1.5)]); }; put(0.52, 0.5, 12, 0.3, 0.6, 5); put(0.72, 0.84, 6, 0.2, 0.26, 15); put(1.86, 0.84, 7, 0.16, 0.26, 6); put(2.9, 0.86, 5, 0.22, 0.24, 7); put(4.75, 0.6, 8, 0.3, 0.5, 8); put(6.7, 0.2, 5, 0.3, 0.6, 9); return L.sort((a, b) => a[2] - b[2]); })();
// ---------------------------------------------------------------- everything that's grown onto it. o.sw: how far what hangs off it swings (radians), o.kink: 0 no thorns yet
function ammGrown(B, P, o = {}) {
  const C = AMM_C.shell, lamp = o.lamp || [], flash = o.flash || 0, sw = o.sw || 0;
  for (let n = -1; n < 74; n++) {
    const f = ammRibF(n); if (!(f < 9.5)) break; const h = hash2(n + 3, 5, 41), A = ammAt(P, f, 0.93); if (A.a < 6) break; const g = n % 4 === 0;
    if (n % 2 === 0 && A.a > 9) { const l = A.a * (g ? 0.5 + 0.16 * h : 0.26 + 0.06 * h), st = g && h < 0.2 ? 0.5 : 0, tw = 0.72 * A.tp; ammThorn(B, A.x - A.nx * 5, A.y - A.ny * 5, A.x + A.nx * l * 0.86 + A.tx * l * tw, A.y + A.ny * l * 0.86 + A.ty * l * tw, A.a * (g ? 0.145 : 0.1), C, { z: A.z + 2, bend: 3, stub: st, v: 0.3, ring: g, lamp, flash }); }
    if (n >= 0) { const F = ammAt(P, f + 0.02, 0.08); if (F.a > 12) ammThorn(B, F.x, F.y, F.x + F.nx * F.a * 0.13 + F.tx * F.a * 0.05, F.y + F.ny * F.a * 0.13 + F.ty * F.a * 0.05, F.a * 0.075, C, { z: F.z + 4, v: 1.6, lamp, flash }); }
  }
  // the anchor, in the turn the animal lives in, with a few ribs grown over it, and its chain
  { const A = ammAt(P, 1.3, -0.12), a = Math.atan2(A.nx, -A.ny) - 0.42, k = 0.86 * A.a / 32, m = ammAnchor(); ammPiece(B, m, A.x + 2.5, A.y + 3, a, null, { k, z: A.z + 9, dark: true }); ammPiece(B, m, A.x, A.y, a, AMM_C.rust, { k, z: A.z + 4, sunk: 0.6, lamp, flash, v: 0.2 }); } for (const [f, v, r0] of AMM_BARN) ammBarn(B, P, f, v, r0, lamp, flash);
  { const [f, v0] = AMM_WIND, S = [], A = ammAt(P, f, 1); for (let v = v0; v <= 1.001; v += 0.08) { const q = ammAt(P, f + 0.05 * Math.sin(v * 4), v); S.push([q.x, q.y]); } ammChain(B, S, A.z + A.a + 3, { flash, k: 1.35 * Math.min(1, A.a / 26), v: 0.3 }); }
}
const AMM_WIND = [3.78, -0.95];
// what hangs off it: the anchor's own chain, and the end of the one that's wound round it. o.sw: how far they swing (radians)
function ammHang(B, P, o = {}) {
  const flash = o.flash || 0, sw = o.sw || 0; { const A = ammAt(P, 1.3, -0.12), a = Math.atan2(A.nx, -A.ny) - 0.42, k = 0.86 * A.a / 32, r = 72 * k, X = A.x + Math.sin(a) * r, Y = A.y - Math.cos(a) * r, S = [], e = Math.min(1, A.a / 24), d = 6.4 * e; for (let i = 0; i < 12; i++) { const q = i / 11, b = Math.PI / 2 - sw * (0.5 + q) - 0.1 * Math.sin(q * 3 + (o.t || 0) * 1.3); S.push(i ? [S[i - 1][0] + Math.cos(b) * d, S[i - 1][1] + Math.sin(b) * d] : [X, Y]); } ammChain(B, S, A.z + 12, { flash, k: 1.2 * e }); }
  { const f = AMM_WIND[0], n = 8, A = ammAt(P, f, 1), S2 = [[A.x, A.y]], e = Math.min(1, A.a / 14), d = 6.4 * e; for (let i = 1; i < n; i++) { const b = Math.PI / 2 - sw * (0.5 + i / n) - 0.12 * Math.sin(i * 0.4 + (o.t || 0) * 1.6 + f); S2.push([S2[i - 1][0] + Math.cos(b) * d, S2[i - 1][1] + Math.sin(b) * d]); } ammChain(B, S2, A.z + 2, { flash, k: 1.2 * e }); }
}
function ammBarn(B, P, f, v, r0, lamp, flash) { const A = ammAt(P, f, v), r = r0 * Math.min(1, A.a / 30); if (r < 1.2) return; const z = A.z + 3, m = Math.ceil(r + 1); for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; const an = Math.atan2(y, x), nx = x / (d + 0.01), ny = y / (d + 0.01), hole = d < r * 0.36, L = nx * AMM_KEY[0] + ny * AMM_KEY[1] + 0.35; let s = hole ? 0.4 : 1.2 + 3.2 * Math.max(0, L) + 1.4 * hash2(r0 * 100 | 0, 3, 9) - (Math.abs(((an / 1.05) % 1 + 1) % 1 - 0.5) > 0.4 ? 1.3 : 0); if (d > r - 0.7 && !hole) s = 0.8 + 1.6 * Math.max(0, L); if (!hole && d < r * 0.36 + 1) s += 1.4; s += 8 * flash; const g = lamp.length ? 7 * ammGlowOn(lamp, A.x + x, A.y + y, nx * 0.7, ny * 0.7, 0.7) : 0; ammDot(B, A.x + x, A.y + y, g > s ? AMM_C.green[g | 0] : AMM_C.bone[s >= 8 ? 8 : s | 0], z + 2 - d * 0.3); } }
// ---------------------------------------------------------------- its arms, ribbed like a hose. S from arReach (the first point is where it comes out), w0 to w1 how thick, a hook of bone at the end
function ammArm(B, S, w0, w1, o = {}) {
  const C = AMM_C.flesh, N = AMM_C.green, K = AMM_KEY, n = S.length, z0 = o.z ?? 1e5, lamp = o.lamp || [], v0 = (o.v || 0) + 9 * (o.flash || 0); let s = 0;
  for (let i = 0; i < n - 1; i++) {
    const p = S[i], q = S[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1e-3, ux = dx / l, uy = dy / l, m = Math.max(1, Math.ceil(l / 0.55)); for (let j = 0; j < m; j++) {
      const f = (i + j / m) / (n - 1), X = p[0] + dx * j / m, Y = p[1] + dy * j / m, at = s + l * j / m, pw = 5.6 - 1.9 * f, g = at / pw - Math.floor(at / pw), gap = g < 0.24, w = lerp(w0, w1, Math.pow(f, 0.85)) * (gap ? 0.86 : 1 + 0.1 * Math.sin((g - 0.24) / 0.76 * Math.PI)), h = Math.max(1, Math.ceil(w / 0.6));
      for (let k = -h; k <= h; k++) { const e = k / h, nz = Math.sqrt(1 - e * e * 0.99), tl = (0.56 - g) * 1.25, nx = -uy * e - ux * tl * nz, ny = ux * e - uy * tl * nz, x = X - uy * w * e + ux * 1.6 * nz, y = Y + ux * w * e + uy * 1.6 * nz, L = nx * K[0] + ny * K[1] + nz * K[2], by = AR_BY[((Math.round(y) & 7) << 3) + (Math.round(x) & 7)] * 0.5; let v = v0 + 0.9 + 5 * (L > 0 ? L : 0) + (L > 0.98 ? 2.4 : 0) + by; if (gap) v = v0 * 0.5 + 0.7 + by; if (e > 0.78 && L < 0.2) v = 0.6; const gr = lamp.length ? ammGlowOn(lamp, x, y, nx, ny, nz) * (gap ? 0.45 : 1) * 8 + by : 0; ammDot(B, x, y, gr > v && gr > 1 ? N[gr >= 9 ? 9 : gr | 0] : C[v <= 0 ? 0 : v >= 9 ? 9 : v | 0], z0 + w * nz + 6 * f); }
    } s += l;
  }
  if (o.hook !== 0) { const e = S[n - 1], b = S[n - 2], d = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, ux = (e[0] - b[0]) / d, uy = (e[1] - b[1]) / d, sd = o.side || 1, k = o.hook || 1, H = 17 * k, M = 26; let X = e[0] - ux * 2, Y = e[1] - uy * 2, a = Math.atan2(uy, ux); for (let i = 0; i < M; i++) { const f = i / M, w = w1 * 1.1 * Math.pow(1 - f, 0.7) + 0.4; a += sd * 0.085; X += Math.cos(a) * H / M; Y += Math.sin(a) * H / M; const px = -Math.sin(a), py = Math.cos(a), h = Math.max(1, Math.ceil(w / 0.55)); for (let j = -h; j <= h; j++) { const t = j / h, L = px * t * K[0] + py * t * K[1] + Math.sqrt(1 - t * t * 0.99) * K[2]; let v = 1.2 + 5 * (L > 0 ? L : 0) + 1.4 * f; if (Math.abs(t) > 0.84 && L < 0.2) v = 0.7; const g = lamp.length ? 7 * ammGlowOn(lamp, X, Y, px * t, py * t, 0.6) : 0; ammDot(B, X + px * w * t, Y + py * w * t, g > v ? N[g | 0] : AMM_C.bone[v + 8 * (o.flash || 0) >= 8 ? 8 : (v + 8 * (o.flash || 0)) | 0], z0 + 12 + 6 * f); } } }
}
// ---------------------------------------------------------------- the animal. A: where the opening is and how it's turned { x, y, a, k } (a 0: it looks left)
// o.open 0..1: the helmet up and the plate under it down, the throat of the shell in between. o.eye how far open, o.thr how bright its throat is, o.arms [[x, y, bend, curl, length, thick, side], ...]: where the end of each arm is on the picture, and how it gets there
const AMM_ROOTS = [[-50, 25], [-36, 31], [-20, 35], [-60, 19]];
function ammAnimal(B, A, o = {}) {
  const k = A.k || 1, inn = o.inn || 0, up = (o.open || 0) * (1 - inn), z = o.z ?? 200, lamp = o.lamp || [], flash = o.flash || 0, turn = a => { const c = Math.cos(a), d = Math.sin(a); return (x, y) => [A.x + ((x + 66 * inn) * c - y * d) * k, A.y + ((x + 66 * inn) * d + y * c) * k]; }, a1 = A.a + 0.42 * up, a2 = A.a - 0.3 * up, at1 = turn(a1), at2 = turn(a2), at = turn(A.a);
  const arm = i => { if (inn > 0.75 || !o.arms || !o.arms[i]) return; const [X, Y, bend, curl, L, w, side] = o.arms[i], p = at2(...AMM_ROOTS[i]); ammArm(B, [p].concat(arReach(p[0], p[1], X, Y, L || 92 * k, 26, bend, curl)), (w || 7.4) * k, 3.4 * k, { z: z + (i === 0 ? 14 : i === 3 ? 34 : -30), lamp, hook: o.arms[i][7] ? 0 : undefined, side: side || 1, v: i === 1 || i === 2 ? -0.5 : 0, flash }); };
  arm(2); arm(1); ammPiece(B, ammFace(), ...at(0, 0), A.a, AMM_C.flesh, { k, z: z - 6, lamp, flash });
  // its throat: the light in there, hard bands from white to dark, and it flickers along the edge
  if (o.thr > 0.02) { const G = AMM_C.glow, R = 25 * k, [X, Y] = at(-16, 7), c = Math.cos(A.a), d = Math.sin(A.a), T0 = Math.floor((o.t || 0) * 14); for (let y = -R; y <= R; y++) for (let x = -R * 0.72; x <= R * 0.72; x++) { const e = Math.hypot(x / 0.72, y) / R, an = Math.floor(Math.atan2(y, x) * 5); if (e > 1 - 0.09 * hash2(an, T0, 7)) continue; const q = o.thr * 9.4 * (1 - e * e * 0.72); if (q >= 1) ammDot(B, X + x * c - y * d, Y + x * d + y * c, G[Math.min(8, q | 0)], z + 8); } }
  arm(0); ammPiece(B, ammChin(), ...at2(0, 0), a2, AMM_C.helm, { k, z: z + 16, lamp, flash });
  // the eye: one long slit under the edge of the helmet
  { const e = o.eye ?? 1, G = AMM_C.glow, n = Math.round(40 * k); for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(-60, -22, f), y = lerp(10.5, 0.5, Math.pow(f, 0.8)), h = (0.4 + 3 * Math.pow(Math.sin(Math.PI * Math.pow(f, 0.75)), 0.8)) * e, hot = clamp(1 - Math.abs(f - 0.34) * 2.2, 0, 1); for (let j = -8; j <= 8; j += 0.7) { const g = Math.abs(j) / (h + 0.01), p = at1(x, y + j); if (g <= 1) ammDot(B, p[0], p[1], G[clamp(Math.round((g < 0.5 ? 6.2 : 4.6) + 2 * hot + (o.hot || 0) - (o.dim || 0) * 4), 1, 8)], z + 15); else if (Math.abs(j) < h + 4.5 && e > 0.2) { const q = (1 - (Math.abs(j) - h) / 4.5) * (0.5 + 0.5 * hot) * 3.4 * e; if (q > 0.8) ammDot(B, p[0], p[1], G[Math.min(3, q | 0)], z + 14); } } } }
  ammPiece(B, ammHelm(), ...at1(0, 0), a1, AMM_C.helm, { k, z: z + 24, lamp, flash }); arm(3);
}
// the rim of the shell is nearer than anything that lives in it
function ammRim(B, x, y, r) { const { W } = B, [x0, y0, x1, y1] = B.b; for (let j = Math.max(y0, Math.floor(y - r - B.oy)); j < Math.min(y1, y + r - B.oy); j++) for (let i = Math.max(x0, Math.floor(x - r - B.ox)); i < Math.min(x1, x + r - B.ox); i++) { const c = j * W + i; if (B.I[c] > 0 && B.I[c] < 150) B.Z[c] = 1e6; } }
// the helmet shut like a lid over the opening, for when it's turned toward us: the same plates, seen from in front
function ammLid(B, P, o = {}) {
  let i = AMM_T.i0 - 8; const a = P.a[i] * 1.02, tz = -P.tz[i], X = P.x[i], Y = P.y[i], hx = P.hx[i], hy = P.hy[i], C = AMM_C.helm; if (tz < 0.1) return; const b = a * Math.abs(tz), n = Math.ceil(a / 0.6), m = Math.ceil(b / 0.6), z = P.z[i] + a, K = AMM_KEY;
  for (let j = -n; j <= n; j++) for (let k = -m; k <= m; k++) { const v = j / n, w = k / m, r = v * v + w * w; if (r > 1) continue; const nz = Math.sqrt(1 - r * 0.8), nx = -hy * v * 0.8 + hx * w * 0.8 * (tz < 0 ? 1 : -1), ny = hx * v * 0.8 + hy * w * 0.8, L = nx * K[0] + ny * K[1] + nz * K[2], g = (v + 1.2) * 2.3 + 0.5 * w * w, f = g - Math.floor(g); let s = 0.6 + 5 * (L > 0 ? L : 0) + (f < 0.09 ? 2.2 : f > 0.86 ? -1.8 : 0) + (Math.abs((w * 7) % 1) < 0.2 ? -0.7 : 0) + 9 * (o.flash || 0) + AR_BY[((k & 7) << 3) + (j & 7)] * 0.5; if (r > 0.88) s = 6.4 - 4 * (nx + ny > 0 ? 1 : 0); const e = Math.abs(v - 0.16 - 0.12 * w); let col = C[s <= 0 ? 0 : s >= 10 ? 10 : s | 0]; if (e < 0.05 && Math.abs(w) < 0.72) col = AMM_C.glow[e < 0.025 ? 5 : 3]; ammDot(B, X - hy * a * v + hx * b * w, Y + hx * a * v + hy * b * w, col, z); }
}
