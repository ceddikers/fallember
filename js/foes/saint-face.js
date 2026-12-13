'use strict';
// THE SAINT'S FACE, close to (plan 49): the one picture of her that fills the screen, for the moment the band comes off her eyes (saint-eyes.js).
// 640 x 360 art pixels. The skin and the hair that keeps still are painted once (saiJobs, a few rows a frame, from the start of the fight); her
// eyes, the loose strands and the band are drawn every frame. Her irises are moons.

// ---------------------------------------------------------------- painting a big picture a little at a time, so nothing stops for it
const saiJobs = { Q: [], add(gen) { this.Q.push(gen); }, run(ms) { const t = performance.now(); while (this.Q.length && performance.now() - t < ms) if (this.Q[0].next().done) this.Q.shift(); } };
function* saiPaintRows(c, w, h, fn) { const q = c.getContext('2d'), n = 12; for (let y0 = 0; y0 < h; y0 += n) { const H = Math.min(n, h - y0), I = q.createImageData(w, H); for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const C = fn(x, y + y0); if (!C) continue; const o = (y * w + x) * 4; I.data[o] = C[0]; I.data[o + 1] = C[1]; I.data[o + 2] = C[2]; I.data[o + 3] = C[3] == null ? 255 : C[3]; } q.putImageData(I, 0, y0); yield; } }
const saiCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const SFC = { skin: ['#0f0b15', '#1d1526', '#372a40', '#58455a', '#7c6674', '#988088', '#b09a9a'], hair: ['#1e1824', '#3a3040', '#5c505e', '#82767e', '#a69a9a', '#cfc2ba'], dark: ['#0c0a16', '#191424', '#2c2336', '#4a3c4c', '#6a5a6c', '#8b7a88'], wine: '#8e2f4c',
  L: { x: 214, y: 189, w: 46, h: 25, s: -1 }, R: { x: 366, y: 187, w: 60, h: 28, s: 1 } };
const SFC_E = [SFC.L, SFC.R];
// how light the skin is at (x, y): lit from the left and above, her nose and brow throwing small shadows
function saiSkinAt(x, y) {
  const k = clamp((y - 205) / 185, 0, 1), tp = Math.pow(clamp((128 - y) / 128, 0, 1), 1.6), xl = lerp(168 + 5 * Math.sin(y / 34), 250, Math.pow(k, 1.7)) + 70 * tp, xr = lerp(462, 318, Math.pow(k, 1.35)) - 80 * tp, g = (dx, dy, a, b) => Math.exp(-(dx * dx) / (a * a) - (dy * dy) / (b * b));
  if (x < xl || x > xr) { if (y > 285 && x > 236 && x < 404) return 0.7 - 0.5 * (x - 250) / 150 + 0.4 * g(x - 262, y - 350, 30, 60); return -1; }
  let v = 4.5 - 3.1 * smooth(clamp((x - 290) / 160, 0, 1)) - 0.5 * smooth(clamp((y - 230) / 110, 0, 1)) - 0.7 * smooth(clamp((xl + 26 - x) / 26, 0, 1)) - 0.8 * smooth(clamp((y - 322) / 60, 0, 1)) - 1.5 * smooth(clamp((118 - y) / 70, 0, 1));
  for (const E of SFC_E) v -= 1.0 * g(x - E.x + E.s * 2, y - E.y + 17, E.w * 1.05, 15) + 0.5 * g(x - E.x, y - E.y - 18, E.w, 9);
  const nx = 270 - (y - 160) * 0.1; if (y > 150 && y < 276) { const q = smooth(clamp((y - 150) / 40, 0, 1)); v -= 1.25 * q * g(x - nx - 15, 0, 9, 1) * (0.55 + 0.45 * smooth(clamp((y - 220) / 40, 0, 1))); v += 0.7 * q * g(x - nx - 1, 0, 4.5, 1); }
  v += 0.9 * g(x - 258, y - 262, 8, 8); v -= 1.7 * g(x - 270, y - 277, 17, 4.5); v -= 1.3 * g(x - 282, y - 268, 5, 5); v -= 0.8 * g(x - 262, y - 338, 24, 6); v += 0.5 * g(x - 200, y - 246, 34, 26); v += 0.4 * g(x - 256, y - 352, 16, 8);
  return v;
}
const saiPal = (P, v, x, y) => P[clamp(Math.floor(v + SAI_BAY[(y & 3) * 4 + (x & 3)] / 16), 0, P.length - 1)];
// a lock of hair from (x0, y0) down to (x1, y1), drawn row by row: dark on the far side, one long light on the near one
function saiBigLock(q, L, sw = 0) {
  const [x0, y0, x1, y1, w0, bend, P = SFC.hair, b = 0] = L, n = y1 - y0; for (let i = 0; i <= n; i++) {
    const k = i / n, y = y0 + i; if (y < -30 || y > 390) continue; const x = lerp(x0, x1, Math.pow(k, 1.15)) + bend * Math.sin(Math.PI * k) + sw * k * k, w = w0 * Math.min(1, 0.45 + k * 2.4) * Math.pow(Math.max(0, 1 - Math.pow(k, 2.6)), 0.8); if (w < 0.6) { saiPx(q, x, y, P[3 - (b > 0 ? 1 : 0)]); continue; }
    const X = Math.round(x - w), W = Math.round(2 * w), at = (f, c, ww) => saiPx(q, X + W * f, y, P[clamp(c - b, 0, 5)], Math.max(1, Math.round(ww)), 1); saiPx(q, X - 1, y, P[0], W + 2, 1); at(0, 3, W); at(0.6, 2, W * 0.4); at(0.86, 1, W * 0.14);
    if (W > 7) { at(0.16 + 0.04 * Math.sin(k * 5), 4, W * 0.2); if (k > 0.1 && k < 0.82) at(0.2 + 0.04 * Math.sin(k * 5), 5, Math.max(1, W * 0.07)); at(0.46 + 0.05 * Math.sin(k * 7 + x0), 2, 1); } if (W > 18) { at(0.72 + 0.04 * Math.sin(k * 6), 1, 1); at(0.34, 2, 1); }
  }
}
const SFC_BACK = [[140, -20, 96, 400, 60, -20, SFC.dark, 1], [90, -20, 20, 400, 60, -10, SFC.dark, 1], [470, -20, 500, 400, 66, 22, SFC.dark, 1], [560, -20, 600, 400, 66, 10, SFC.dark, 1], [190, -20, 150, 380, 34, -26, SFC.dark], [450, -20, 478, 390, 40, 26, SFC.dark], [520, -20, 548, 390, 30, 20, SFC.dark]];
const SFC_FRONT = [[300, -30, 112, 400, 31, -62, SFC.hair, 1], [322, -30, 478, 395, 36, 64, SFC.hair, 1], [296, -30, 140, 262, 22, -52], [326, -30, 468, 236, 26, 50], [304, -30, 176, 138, 18, -30], [320, -30, 420, 134, 18, 26], [306, -30, 238, 116, 13, -10], [314, -30, 362, 108, 12, 14], [310, -30, 291, 158, 8, -14]];
const SFC_LOOSE = [[318, -30, 520, 330, 5, 60, 1.1, 26], [300, -30, 118, 340, 4.5, -60, 0.9, 20], [330, -30, 560, 250, 3.5, 40, 1.4, 34], [308, -30, 256, 226, 2.6, -8, 1.7, 14], [324, -30, 446, 300, 3, 60, 1.2, 22]];
let SFC_PIC = null;
function saiFacePic() {
  if (SFC_PIC) return SFC_PIC; const P = SFC_PIC = { back: saiCanvas(640, 400), hair: saiCanvas(640, 400), ready: false }, S = SFC.skin.map(hexRGB); for (const L of SFC_BACK) saiBigLock(P.back.getContext('2d'), L); for (const L of SFC_FRONT) saiBigLock(P.hair.getContext('2d'), L);
  // (the hair's own shadow on her skin: its picture, a little down and to the right)
  const sk = saiCanvas(640, 400), q = sk.getContext('2d'), gen = function* () { yield* saiPaintRows(sk, 640, 400, (x, y) => { const v = saiSkinAt(x, y); return v < 0 ? null : saiPal(S, v, x, y); }); const m = saiCanvas(640, 400), mq = m.getContext('2d'); mq.drawImage(P.hair, 9, 12); mq.globalCompositeOperation = 'source-in'; mq.fillStyle = '#1d1526'; mq.fillRect(0, 0, 640, 400); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.5; q.drawImage(m, 0, 0); q.globalAlpha = 1;
    // brows; her mouth
    for (const E of SFC_E) for (let i = -E.w - 6; i <= E.w + 4; i++) { const u = i / E.w, y = E.y - 41 - E.s * u * 13 + 8 * u * u, h = 4.4 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 0.9 + E.s * -0.12), 2.5)), 0.7); if (h > 0.5) { saiPx(q, E.x + i, y, '#2c2336', 1, Math.round(h)); saiPx(q, E.x + i, y, i % 3 ? '#5c505e' : '#4a3c4c', 1, 1); } }
    for (let i = -25; i <= 29; i++) { const u = i / 28, x = 262 + i, top = 316 - 4.4 * Math.pow(Math.max(0, 1 - u * u), 0.6) + (Math.abs(i + 2) < 6 ? 1.6 - Math.abs(i + 2) * 0.27 : 0), mid = 317 + 2 * u * u * (u > 0 ? -1 : -0.6), bot = 317 + 9 * Math.pow(Math.max(0, 1 - u * u * 1.15), 0.7); saiPx(q, x, top, i > 10 ? '#34101f' : '#4e172a', 1, Math.max(1, mid - top)); saiPx(q, x, mid, '#2a0d1c', 1, 1); if (bot > mid + 1) { saiPx(q, x, mid + 1, i > 12 ? '#4e172a' : '#6e2c3e', 1, bot - mid - 1); if (i > -16 && i < 2) saiPx(q, x, mid + 3, '#9c5c64', 1, 2); } } P.ready = true; };
  P.skin = sk; saiJobs.add(gen()); return P;
}
// one eye. o: 0 shut .. 1 open; ph: how full its moon is; gx gy: where it looks
function saiBigEye(q, E, o, ph, gx, gy, lit) {
  const { x, y, w, h, s } = E, yc = u => h * 0.36 * (1 - u * u) - s * u * 9, up = u => -h * 0.92 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.5)), 0.72) - s * u * 9 - 2 * s * u * (1 - u * u), lo = u => h * 0.5 * Math.pow(Math.max(0, 1 - u * u), 0.85) - s * u * 9, U = u => lerp(yc(u), up(u), o), D = u => lerp(yc(u), lo(u), Math.min(1, o * 1.4)), r = h * 0.86, ix = gx, iy = gy - h * 0.12;
  // the lid: wine toward the corner, and its fold
  for (let i = -w; i <= w; i++) { const u = i / w, a = U(u), f = up(u) - 9 - 3 * (1 - u * u); for (let j = Math.round(f); j < a; j++) { const c = clamp((j - f) / Math.max(1, a - f), 0, 1), z = (0.35 + 0.65 * smooth(clamp(u * s * 0.8 + 0.5, 0, 1))) * c; if (z * 16 > SAI_BAY[((y + j) & 3) * 4 + ((x + i) & 3)] + 3) saiPx(q, x + i, y + j, z > 0.8 ? '#3c1226' : '#5c2038'); } saiPx(q, x + i, y + f, '#372a40', 1, 2); }
  if (o > 0.03) for (let i = -w; i <= w; i++) {
    const u = i / w, a = Math.round(U(u)), b = Math.round(D(u)); for (let j = a; j < b; j++) {
      const X = i - ix, Y = j - iy, d = Math.hypot(X, Y) / r, dt = SAI_BAY[((y + j) & 3) * 4 + ((x + i) & 3)] / 16, sh = j - a < 5 ? 1 : 0; let c;
      if (d < 1) {          // (the iris: a dark sky with a ring round it, and a moon in the middle of it)
        const mr = 0.7; if (d < mr) { const yy = Y / r / mr, xx = X / r / mr, ww = Math.sqrt(Math.max(0, 1 - yy * yy)); if (ph > 0.01 && xx < ww * (2 * ph - 1) + (dt - 0.5) * 0.08) { const n = saiNoise(xx * 2.3 + 11.4, yy * 2.3 + 6.2, 3); c = d > mr * 0.93 ? '#f0cc94' : n > 0.55 ? (dt > 0.5 ? '#7a4c30' : '#94643c') : sh ? '#94643c' : dt > 0.6 ? '#b08050' : '#c89a64'; } else c = d > mr * 0.92 ? '#a8683c' : '#0a0612'; }
        else if (d > 0.93) c = '#0a0612'; else { const sp = Math.sin(Math.atan2(Y, X) * 26) * 0.5 + 0.5; c = [['#4a1230', '#8e4a34', '#d08a44', '#ffce80'], ['#2a0a20', '#4a1230', '#8e4a34', '#d08a44']][sh][clamp(Math.floor((1 - (d - mr) / 0.23) * 1.6 + sp * 1.1 + lit * 0.8 + dt * 0.6 - 0.4), 0, 3)]; }
      } else c = sh ? '#2c2033' : j - a < 9 && dt > 0.4 ? '#57415a' : Math.abs(u) > 0.8 ? '#57415a' : j > b - 4 ? '#7c6674' : '#9a8a90'; saiPx(q, x + i, y + j, c);
    }
    if (o > 0.4) saiPx(q, x + i, y + b, u * s > -0.5 ? '#57415a' : '#8e7084', 1, u * s > 0.4 ? 2 : 1);
  }
  if (o > 0.5) { saiPx(q, x + ix - r * 0.5, y + iy - r * 0.48, '#ffffff', 5, 4); saiPx(q, x + ix - r * 0.42, y + iy - r * 0.26, '#ffffff', 2, 2); }
  // the lash line, thick at the outer corner, and past it; pale lashes off it
  for (let i = -w - 2; i <= w + 2; i++) { const u = clamp(i / w, -1, 1), e = u * s, t = 2.2 + 3.4 * smooth(clamp(e * 0.6 + 0.5, 0, 1)); saiPx(q, x + i, y + U(u) - t + 1, '#0c0610', 1, Math.round(t)); }
  const ex = x + s * (w + 1), ey = y + U(s); for (let i = 0; i < 17; i++) saiPx(q, ex + s * i, ey - 2 - i * 0.5 * (o > 0.2 ? 1 : 0.3) - i * i * 0.012, '#0c0610', 1, Math.max(1, Math.round(4.5 - i * 0.27)));
  for (let m = 0; m < 9; m++) { const u = s * (0.1 + m * 0.1), bx = x + u * w, by = y + U(u) - 2, l = 8 + m * 1.1, a = o > 0.35 ? -Math.PI / 2 + s * (0.25 + m * 0.11) : Math.PI / 2 - s * (0.25 + m * 0.07); for (let i = 0; i < l; i++) { const z = a + (o > 0.35 ? s : -s) * i * 0.035; saiPx(q, bx + Math.cos(z) * i, by + Math.sin(z) * i, i < 2 ? '#0c0610' : i < l * 0.7 ? '#82767e' : '#cfc2ba'); } }
}
// the band, as wide as her eyes: black silk, gold at both edges, wine on the back of it. x0: where its near end is; amp: how much it blows about
function saiBigBand(q, x0, amp, t, al = 1, y0 = 184, H = 37) {
  const X1 = 700; for (let x = Math.max(-60, Math.round(x0)); x < X1; x++) {
    const s = x - x0, f = Math.min(1, Math.max(0, s) / 200), w = amp * (Math.sin(s * 0.013 - t * 7) * 30 + Math.sin(s * 0.031 - t * 11) * 9) * (0.35 + 0.65 * (1 - f * 0.4)), tw = Math.cos(s * 0.009 - t * 5.2 + 0.4) * amp + (1 - amp), h = Math.max(1.5, H * Math.abs(tw) * Math.min(1, 0.2 + s / 46)), y = y0 + w - amp * 22 * Math.min(1, s / 260), in_ = tw < 0, a = Math.round(y - h), b = Math.round(y + h);
    const z = Math.sin(s * 0.013 - t * 7 + 1.2) * amp; saiPx(q, x, a, in_ ? '#4a1230' : '#0d0c16', 1, b - a); for (const [v, c, th] of [[0.3, '#1e1d2c', 0.16], [0.52, '#2c2b40', 0.05], [0.7, '#191a28', 0.12]]) if (!in_) saiPx(q, x, a + (b - a) * (v + 0.05 * Math.sin(s * 0.02 + v * 9)), c, 1, Math.max(1, (b - a) * th)); else saiPx(q, x, a + (b - a) * v, v < 0.5 ? '#8e2f4c' : '#6a1f3c', 1, Math.max(1, (b - a) * th * 1.4));
    if (z > 0.45 && !in_) saiPx(q, x, a + h * 0.5, '#4c4a68', 1, 2); if (h > 5) { saiPx(q, x, a + 1, '#e0b46c', 1, 2); saiPx(q, x, a + 3, '#96683e', 1, 1); saiPx(q, x, b - 4, '#e0b46c', 1, 2); saiPx(q, x, b - 2, '#4a3028', 1, 1); if ((x + (a & 1)) % 9 === 0) saiPx(q, x, a + 1, '#fff0c0', 2, 1); } else saiPx(q, x, a, '#e0b46c', 1, 1);
  }
  // (gold thread at its end)
  if (x0 > -60) for (let i = 0; i < 9; i++) { const y = y0 + amp * Math.sin(-t * 7) * 10 + (i - 4) * 1.8; for (let j = 0; j < 15 + 5 * (i % 3); j++) saiPx(q, x0 - j, y + (i - 4) * j * 0.09 + Math.sin(j * 0.3 - t * 9 + i) * amp * 2, j < 9 ? '#e0b46c' : '#96683e'); }
}
// all of it. s: { o, ph, gx, gy, band: x of its end, amp, lit 0 .. 1 }
function saiFaceDraw(q, S, t) {
  const P = saiFacePic(); if (!P.ready) while (saiJobs.Q.length && !P.ready) if (saiJobs.Q[0].next().done) saiJobs.Q.shift();
  q.fillStyle = '#080612'; q.fillRect(-60, -40, 760, 440); q.drawImage(P.back, 3 * Math.sin(t * 1.1), 0); q.drawImage(P.skin, 0, 0); for (const E of SFC_E) saiBigEye(q, E, S.o, S.ph, S.gx * E.w / 50, S.gy, S.lit);
  if (S.lit > 0.02) { q.globalCompositeOperation = 'lighter'; for (const E of SFC_E) for (let i = 3; i >= 1; i--) { q.globalAlpha = 0.04 * S.lit; q.fillStyle = '#ffb860'; q.beginPath(); q.ellipse(E.x + S.gx, E.y - 3, E.h * (0.7 + i * 0.3), E.h * (0.7 + i * 0.3), 0, 0, TAU); q.fill(); } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
  q.drawImage(P.hair, Math.round(1.5 * Math.sin(t * 1.3)), 0); for (const [x0, y0, x1, y1, w, b, f, A] of SFC_LOOSE) saiBigLock(q, [x0, y0, x1, y1, w, b], A * (1 + (S.amp || 0)) * Math.sin(t * f * 2 + x1) + 20 * (S.amp || 0)); if (S.band < 660) saiBigBand(q, S.band, S.amp, t);
}
