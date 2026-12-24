'use strict';
// THE WHALE (area 5 act 1, plan 77 section 2): the biggest thing there is to draw. It's painted once, straight, from the side (880 across, the nose at the left), a few columns
// a frame while the fight gets going so nobody waits for it. Then it is laid along any line at all, a slice at a time, so all of it bends. Every name starts with whe.
//   wheWarm(all)            paints the next piece (all: whatever is left of it, now). True when it's done
//   wheDraw(q, at, o)       at(s) gives { x, y } on the stage for s from 0 (nose) to 1 (where the tail forks). o: s0 s1 only this much of it, fluke {op, turn}, fin (degrees), wet (t), clip (floor line)
//   wheTail(q, x, y, o)     the tail by itself, standing up out of something at (x, y): o.h how high, o.turn, o.op how open, o.bend
//   wheTop(s) wheBot(s)     how far it is from the middle of it to its back and its belly
// It has seen the harpoon coming three thousand times. It's always brought it back.
const WHE = { L: 880, H: 262, cy: 164, i: 0, skin: null }, WHE_R = ['#030914', '#071424', '#0c2234', '#12344a', '#1a4c60', '#2a6c7c', '#4c98a0', '#8cccc8', '#d8f8f0'].map(PK), WHE_B = ['#0e1c28', '#22404c', '#446c74', '#7499a0', '#a8c4bc', '#dce4d0', '#fff8e4'].map(PK);
const wheCurve = L => s => { let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = smooth(clamp((s - a[0]) / (b[0] - a[0]), 0, 1)); return lerp(a[1], b[1], k * 0.6 + 0.4 * clamp((s - a[0]) / (b[0] - a[0]), 0, 1)); };
const wheTop = wheCurve([[0, 3], [0.012, 22], [0.05, 46], [0.13, 66], [0.26, 80], [0.4, 84], [0.55, 74], [0.7, 54], [0.84, 32], [0.94, 17], [1, 14]]), wheBot = wheCurve([[0, 6], [0.015, 28], [0.06, 58], [0.16, 82], [0.3, 92], [0.44, 86], [0.58, 66], [0.72, 45], [0.85, 28], [0.94, 16], [1, 13]]);
const wheFinH = s => 17 * Math.pow(clamp(1 - Math.abs(s - 0.655) / 0.05, 0, 1), 0.8) * (s > 0.655 ? 0.8 : 1), wheJaw = s => lerp(5, 40, smooth(clamp(s / 0.25, 0, 1))) + 3 * Math.sin(s * 40) * clamp(0.25 - s, 0, 1), whePick = (R, v, x, y) => R[clamp(Math.floor(v + bayer(x, y)), 0, R.length - 1)];
// one column of it
function wheCol(P, i) {
  const { L, H, cy } = WHE, s = i / L, T = wheTop(s) + wheFinH(s), B = wheBot(s), jw = wheJaw(s), ple = smooth(clamp((0.68 - s) / 0.3, 0, 1)), pl = s < 0.25 ? jw + 4 : lerp(jw + 4, B + 1, Math.pow(clamp((s - 0.25) / 0.4, 0, 1), 1.25));
  for (let y = Math.floor(-T); y <= B; y++) {
    const d = y + T, j = y + cy, e = B - y, n1 = flbNoise(i / 46, y / 17, 7101), n2 = flbNoise(i / 9, y / 5, 7103), n3 = flbNoise(i / 120, y / 6, 7105); let v, R = WHE_R;
    if (y > pl && ple > 0.02) {          // the underneath: pale, in long folds, and the boat's lamp on the bottom of it
      R = WHE_B; const k = (y - pl) / Math.max(1, B - pl), g = Math.abs((((B - y) / (6.4 + 1.6 * s)) % 1) - 0.5) * 2; v = 1.1 + 3.1 * Math.pow(k, 0.8) + 1.4 * (n1 - 0.5) + 1.2 * (n2 - 0.5) + (g > 0.74 ? -2.2 * ple : g < 0.3 ? 0.7 : 0) - (1 - ple) * 2.4; if (e < 2) v -= 1.6; if (y - pl < 2.5) v -= 2; if (n3 > 0.66) v -= 1.4;
    } else {
      v = 5.6 - 4.6 * Math.pow(clamp(d / (0.92 * (T + B)), 0, 1), 0.62) + 1.8 * (n1 - 0.5) + 1.3 * (n2 - 0.5) + 1.2 * (n3 - 0.5); if (d < 1.6) v += 3; else if (d < 3.4) v += 1.2; if (e < 2) v -= 1; if (s > 0.62) v += 0.3 * Math.sin((s - 0.62) * 260 + y * 0.12);          // (the knuckles down to its tail)
    }
    if (s < 0.262 && Math.abs(y - jw) < 1.5) v = -1; else if (s < 0.262 && y - jw > -4 && y - jw < 0) v += 1.4;          // the line of its jaw
    P[j * L + i] = whePick(R, v, i, y);
  }
}
const whePut = (P, x, y, c) => { x = Math.round(x); y = Math.round(y) + WHE.cy; if (x >= 0 && y >= 0 && x < WHE.L && y < WHE.H) P[y * WHE.L + x] = c; };
function wheMarks(P) {
  const on = (x, y) => { x = Math.round(x); y = Math.round(y) + WHE.cy; return x >= 0 && y >= 0 && x < WHE.L && y < WHE.H && P[y * WHE.L + x]; }, tint = (x, y, k) => { x = Math.round(x); y = Math.round(y) + WHE.cy; const i = y * WHE.L + x; if (x < 0 || y < 0 || x >= WHE.L || y >= WHE.H || !P[i]) return; let q = WHE_R.indexOf(P[i]), R = WHE_R; if (q < 0) { R = WHE_B; q = R.indexOf(P[i]); } if (q >= 0) P[i] = R[clamp(q + k, 0, R.length - 1)]; };
  // knobs along its lip and its brow, each with a hair in it
  for (let i = 0; i < 26; i++) { const s = 0.018 + 0.2 * (i / 26), up = i % 2, x = s * WHE.L, y = up ? -wheTop(s) * (0.34 + 0.3 * hash2(i, 1, 7111)) : wheJaw(s) - 8 - 4 * hash2(i, 2, 7111), r = 2 + 1.6 * hash2(i, 3, 7111); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r) tint(x + a, y + b, b < -r * 0.2 ? 2 : b > r * 0.4 ? -2 : 1); }
  // where it's been: long scars, some of them crossed
  for (const [x0, y0, x1, y1, w] of [[250, -40, 356, -18, 2], [286, -52, 318, -4, 1.4], [420, -30, 545, -46, 2.2], [470, -58, 498, -14, 1.3], [590, -20, 700, -6, 1.8], [120, -34, 178, -48, 1.4], [640, 6, 668, -30, 1.2], [340, 10, 470, 24, 1.6], [744, -8, 800, -4, 1.3]]) { const n = Math.hypot(x1 - x0, y1 - y0) * 1.5; for (let i = 0; i < n; i++) { const k = i / n, ww = w * Math.sin(Math.PI * clamp(k + 0.02, 0, 1)), x = lerp(x0, x1, k), y = lerp(y0, y1, k) + 5 * Math.sin(k * Math.PI); for (let j = -ww; j <= ww; j++) tint(x, y + j, 2); tint(x, y + ww + 1, -2); } }
  // barnacles, in families
  const BN = ['#4c5458', '#8c948c', '#d0d0bc', '#fffbe8'].map(PK); for (const [X, Y, n, r] of [[36, 22, 9, 12], [66, -40, 12, 16], [150, 58, 14, 20], [206, -62, 9, 13], [330, -70, 10, 14], [388, 66, 9, 14], [560, -52, 9, 13], [724, -22, 10, 15], [806, 0, 7, 10]]) for (let i = 0; i < n; i++) { const a = hash2(i, X, 7113) * TAU, q = Math.sqrt(hash2(i, Y + 90, 7113)) * r, x = X + Math.cos(a) * q, y = Y + Math.sin(a) * q * 0.7, R = 1.3 + 1.5 * hash2(i, X + Y, 7115); for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) if (j * j + k * k <= R * R + 0.6 && on(x + k, y + j)) whePut(P, x + k, y + j, BN[j < -R * 0.3 ? 3 : j < R * 0.4 ? 2 : 1]); if (on(x, y)) whePut(P, x, y, BN[0]); }
  // its eye, just over the corner of its jaw, and the green light in it
  { const x = 214, y = 14, G = ['#30a080', '#58cca0', '#c8ffe0'].map(PK); for (let j = -9; j <= 9; j++) for (let k = -14; k <= 14; k++) { const d = Math.hypot(k / 14, j / 9); if (d > 1) continue; if (d > 0.72) { if (bayer(k + 20, j + 20) < 0.7) tint(x + k, y + j, -3); } else whePut(P, x + k, y + j, G[d > 0.5 ? 0 : 1]); } for (let j = -4; j <= 4; j++) for (let k = -3; k <= 3; k++) if (Math.hypot(k / 3.4, j / 4.6) < 1) whePut(P, x + k - 1, y + j, PK('#04201f')); for (let j = -3; j < 0; j++) for (let k = -2; k < 0; k++) whePut(P, x + k - 1, y + j, PK('#ffffff')); for (let k = -15; k <= 15; k++) for (let j = 0; j < 3; j++) whePut(P, x + k, y - 11 + j + k * k * 0.016, WHE_R[j === 0 ? 7 : j === 1 ? 5 : 1]); for (let k = -11; k <= 12; k++) whePut(P, x + k, y + 11 - k * k * 0.014, WHE_R[6]); }
  // the harpoons nobody took out again
  const ribs = [['#e84a50', '#8c1f34'], ['#f0c45c', '#a06a24'], ['#e8ecf6', '#8a94b4'], ['#5cc0c8', '#246a7c']].map(L => L.map(PK)); for (const [s, l, a, c] of [[0.2, 38, 0.3, 1], [0.31, 52, -0.22, 0], [0.375, 40, 0.34, 2], [0.47, 55, 0.12, 3], [0.565, 44, -0.36, 1], [0.6, 34, 0.42, 0], [0.735, 40, 0.18, 2], [0.8, 30, -0.3, 3]]) { const x = s * WHE.L, y = -wheTop(s) + 5, ux = Math.sin(a), uy = -Math.cos(a); for (let i = 0; i < l; i += 0.5) { whePut(P, x + ux * i, y + uy * i, PK(i < 13 ? '#a8785c' : '#8c6038')); whePut(P, x + ux * i + 1, y + uy * i, PK(i < 13 ? '#5c2c20' : '#4c301c')); } for (let i = 0; i < 17; i++) for (let j = 0; j < 2; j++) whePut(P, x + ux * 13 + 2 + i, y + uy * 13 + j + 0.24 * i + 1.8 * Math.sin(i * 0.5 + x), ribs[c][j]); }
}
// the tail, flat and from behind: 230 across, its root at (115, 58)
function wheFlukePaint() {
  const W = 236, H = 116, P = new Uint32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - W / 2, Y = y - 44, u = X / 112, a = Math.abs(u), top = -8 - 15 * Math.sin(Math.PI * Math.min(1, a * 0.9)) + 17 * Math.exp(-Math.pow(u / 0.08, 2)) + 36 * a * a * a + 1.7 * Math.sin(X * 0.4) * a, bot = 42 * Math.pow(Math.max(0, 1 - a), 1.2) + 28 * a * a * a; if (a >= 1 || Y < top || Y > bot) continue; const e = Y - top, f = bot - Y;
    P[y * W + x] = whePick(WHE_R, 3.7 - e * 0.045 + 1.5 * (flbNoise(X / 9, Y / 14, 7121) - 0.5) + 0.9 * Math.sin(X * 0.5 + Y * 0.12) * 0.4 + (e < 1.6 ? 3.4 : e < 3.4 ? 1.3 : 0) - (f < 1.6 ? 1.6 : 0) - 1.6 * Math.exp(-Math.pow(u / 0.05, 2)) + (a > 0.55 && flbNoise(X / 5, Y / 4, 7123) > 0.72 ? 2.4 : 0), x, y); } return wheCv(P, W, H);
}
// its fin, as long as the boat is wide: the root at (12, 20), knobs all down the front edge, white underneath
function wheFinPaint() { const W = 216, H = 62, P = new Uint32Array(W * H); for (let x = 0; x < W; x++) { const u = x / W, w = 15 * Math.pow(Math.sin(Math.PI * clamp(0.16 + u * 0.82, 0, 1)), 0.7), mid = 24 + 22 * u * u, y0 = mid - w - 2 * Math.abs(Math.sin(u * 24)), y1 = mid + w * 0.8; for (let y = Math.floor(y0); y <= y1; y++) { const e = y - y0, f = y1 - y; P[y * W + x] = whePick(e / (y1 - y0) < 0.34 ? WHE_R : WHE_B, (e / (y1 - y0) < 0.34 ? 4.4 - e * 0.2 + (e < 1.6 ? 3 : 0) : 2.2 + 2 * u + (f < 2 ? -1.6 : 0) - (Math.abs((((y - mid) / 5) % 1)) < 0.2 ? 0.8 : 0)) + 1.5 * (flbNoise(x / 10, y / 5, 7125) - 0.5), x, y); } } return wheCv(P, W, H); }
const wheCv = (P, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); new Uint32Array(im.data.buffer).set(P); g.putImageData(im, 0, 0); return c; };
function wheWarm(all) {
  if (WHE.skin) return true; const P = WHE.P || (WHE.P = new Uint32Array(WHE.L * WHE.H)); do { for (let k = 0; k < 16 && WHE.i < WHE.L; k++) wheCol(P, WHE.i++); } while (all && WHE.i < WHE.L); if (WHE.i < WHE.L) return false; if (!WHE.fl) { WHE.fl = wheFlukePaint(); if (!all) return false; } if (!WHE.fin) { WHE.fin = wheFinPaint(); if (!all) return false; } wheMarks(P); WHE.skin = wheCv(P, WHE.L, WHE.H); WHE.P = null; return true;
}
const wheAng = (at, s) => { const a = at(Math.max(0, s - 0.008)), b = at(Math.min(1.02, s + 0.008)); return Math.atan2(b.y - a.y, b.x - a.x); };
function wheDraw(q, at, o = {}) {
  wheWarm(true); const cv = WHE.buf || (WHE.buf = Object.assign(document.createElement('canvas'), { width: 760, height: 480 })), g = cv.getContext('2d'), z = o.z || 1, L = WHE.L, n = Math.ceil(L * z / 3), M = 60; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 760, 480); g.imageSmoothingEnabled = false; let any = false;
  const put = (x, y, a, fn) => { g.setTransform(Math.cos(a) * z, Math.sin(a) * z, -Math.sin(a) * z, Math.cos(a) * z, Math.round(x) + M, Math.round(y) + M); fn(); any = true; }, s0 = o.s0 || 0, s1 = o.s1 ?? 1;
  if (o.fluke && s1 >= 1) { const e = at(1), a = wheAng(at, 0.985), F = o.fluke; put(e.x, e.y, a, () => { g.rotate(Math.PI / 2 + (F.turn || 0)); g.scale(F.w || 1, F.op ?? 0.5); g.drawImage(WHE.fl, -118, -50 - 34); }); }
  for (let i = 0; i <= n; i++) { const s = i / n; if (s < s0 || s > s1) continue; const p = at(s); if (p.x < -130 || p.x > 770 || p.y < -190 || p.y > 540) continue; const sx = Math.min(L - 4, Math.floor(s * L)); put(p.x, p.y, wheAng(at, s), () => g.drawImage(WHE.skin, sx, 0, 4, WHE.H, -2 / z, -WHE.cy, 4.6 / Math.min(1, z), WHE.H)); }
  if (o.fin != null && s0 < 0.33 && s1 > 0.33) { const e = at(0.33), a = wheAng(at, 0.33); put(e.x - Math.sin(a) * 46, e.y + Math.cos(a) * 46, a, () => { g.rotate(o.fin * D2R); g.drawImage(WHE.fin, -12, -22); }); }
  g.setTransform(1, 0, 0, 1, 0, 0); if (!any) return; if (o.dark) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = o.dark; g.fillStyle = o.tone || '#050d1c'; g.fillRect(0, 0, 760, 480); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (o.clip != null) q.drawImage(cv, 0, 0, 760, Math.round(o.clip) + M, -M, -M, 760, Math.round(o.clip) + M); else q.drawImage(cv, -M, -M);
}
// the tail standing up out of the water (or going back into it): o.h from the water to the fork, o.op how flat to us it's turned, o.bend how far over it leans at the top, o.w how wide
function wheTail(q, x, y, o = {}) {
  const h = o.h ?? 90, b = o.bend || 0, z = o.z || 1, len = 0.3, at = s => { const k = (1 - s) / len * 264 * z; return { x: x + b * Math.pow(clamp((h - k) / Math.max(30, h), -1, 1), 2) * Math.sign(h - k), y: y - h + k }; };
  wheDraw(q, at, { s0: 1 - len, z, fluke: { op: o.op ?? 0.9, turn: o.turn || 0, w: o.w || 1 }, clip: y, dark: o.dark });
}
