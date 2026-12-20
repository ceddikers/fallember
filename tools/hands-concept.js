'use strict';
// THE GIANT'S HANDS: three looks (plan 54, section 2; drawn 2026-12-19). Not part of the game. Page: tools/hands.html
//  A · THE CARVED HANDS: black stone, a song cut into every finger, pale light in the letters and the cracks.
//  B · THE HANDS OF THE TAKEN: built out of the arms and armour of everyone the wound kept. Helmets for knuckles, swords for claws.
//  C · THE GOLDEN HANDS: black lacquer, broken once and mended with gold. Rings, long gold claws, silk sleeves, thread between the fingers.
// Every finger is a row of solid pieces (hdPart) with a depth of its own, so fingers pass in front of each other properly.
// Each look only says what colour a point on a piece is: u px along it, v round it (0 = the back of the finger), n the way it faces.

const HD = { W: 640, H: 360 };
const hdHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hdRamp = a => a.map(hdHex);
const hdN3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const hdDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hdX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hdMix = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k);
function hdH(a, b, s) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function hdNoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hdH(xi, yi, s), b = hdH(xi + 1, yi, s), c = hdH(xi, yi + 1, s), d = hdH(xi + 1, yi + 1, s); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }
// the distance to the nearest crack, where cells of broken stone meet
function hdCrack(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const d = Math.hypot(xi + i + hdH(xi + i, yi + j, s) - x, yi + j + hdH(xi + i, yi + j, s + 7) - y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return d2 - d1;
}
const HD_KEY = hdN3([-0.62, -0.66, 0.42]), HD_RIM = hdN3([-0.5, -0.86, 0]);

// ---------------------------------------------------------------- the picture: colour and depth for every pixel
function hdBuf() { const N = HD.W * HD.H; return { z: new Float32Array(N).fill(-1e6), id: new Int16Array(N).fill(-1), c: new Uint8Array(N * 3), g: new Uint8Array(N) }; }          // (g: it gives off light)
function hdPut(B, x, y, z, c, id, g) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= HD.W || y >= HD.H) return; const i = y * HD.W + x; if (z < B.z[i]) return; B.z[i] = z; B.id[i] = id; B.c[i * 3] = c[0]; B.c[i * 3 + 1] = c[1]; B.c[i * 3 + 2] = c[2]; B.g[i] = g ? 1 : 0; }
// one solid piece: a to b, ra to rb thick, `bulge` thicker in the middle (minus: waisted)
function hdPart(B, p, shade) {
  const [a, b] = [p.a, p.b], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, ax = hdN3([dx, dy, b[2] - a[2]]), len = Math.hypot(dx, dy, b[2] - a[2]);
  let D = p.d || [0, -1, 0]; const q = hdDot(D, ax); D = hdN3([D[0] - ax[0] * q, D[1] - ax[1] * q, D[2] - ax[2] * q]); const S = hdX(ax, D), R = Math.max(p.ra, p.rb) + Math.max(0, p.bulge || 0) + 2;
  const vf = Math.atan2(S[2], D[2]);          // (where round the piece the part nearest to us is)
  for (let y = Math.floor(Math.min(a[1], b[1]) - R); y <= Math.max(a[1], b[1]) + R; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
    if (x < 0 || y < 0 || x >= HD.W || y >= HD.H) continue;
    const k0 = ((x - a[0]) * dx + (y - a[1]) * dy) / L2, k = k0 < 0 ? 0 : k0 > 1 ? 1 : k0; if (p.flat && k0 > 1) continue;
    const r = p.ra + (p.rb - p.ra) * k + (p.bulge || 0) * 4 * k * (1 - k), ex = x - a[0] - dx * k, ey = y - a[1] - dy * k, d2 = ex * ex + ey * ey; if (d2 > r * r) continue;
    const h = Math.sqrt(r * r - d2), z = a[2] + (b[2] - a[2]) * k + h, i = y * HD.W + x; if (z < B.z[i]) continue;
    const n = [ex / r, ey / r, h / r], v = Math.atan2(hdDot(n, S), hdDot(n, D)); let w = v - vf; if (w > Math.PI) w -= 6.2832; if (w < -Math.PI) w += 6.2832;
    const c = shade({ p, k, k0, u: k0 * len, len, v, w, r, n, x, y, edge: 1 - Math.sqrt(d2) / r }); if (!c) continue;
    hdPut(B, x, y, z, c, p.id, c.glow);
  }
}
// a flat blade or spike standing on the picture: from (x, y), along an angle, with a lit edge
function hdBlade(B, x, y, z, an, len, w, R, id, o = {}) {
  const c = Math.cos(an), s = Math.sin(an), up = c * HD_RIM[1] - s * HD_RIM[0] > 0 ? 1 : -1;
  for (let u = 0; u <= len; u += 0.5) { const tp = o.point || 0.8, ww = w * (u > len * tp ? (len - u) / (len * (1 - tp)) : 1) * (o.curve ? 1 - 0.3 * u / len : 1), bend = (o.bend || 0) * (u / len) * (u / len);
    for (let v = -ww; v <= ww + 0.01; v += 0.5) { const e = v * up, nick = o.nick && hdH(Math.floor(u / 3), 1, id + 5) < 0.14 && e > ww - 1.2; if (nick) continue; const t = e > ww - 0.8 ? 4 : e > 0.3 ? 3 : Math.abs(v) < 0.6 ? 1 : 2; hdPut(B, x + c * u - s * (v + bend), y + s * u + c * (v + bend), z, R[Math.min(t, R.length - 1)], id); } }
  if (o.hilt) { for (let v = -w * 2.6; v <= w * 2.6; v += 0.5) for (let u = -1; u <= 1; u += 0.5) hdPut(B, x + c * u - s * v, y + s * u + c * v, z + 1, o.hilt[v * up > 0 ? 2 : 1], id); for (let u = -w * 4; u < 0; u += 0.5) for (let v = -0.7; v <= 0.7; v += 0.5) hdPut(B, x + c * u - s * v, y + s * u + c * v, z + 1, o.hilt[0], id); }
}
function hdLine(B, P, z, c, id, g, w = 0.5) { for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1; for (let j = 0; j <= n; j++) for (let v = 0; v < w * 2; v++) hdPut(B, x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n + v, z, c, id, g); } }
const hdSag = (a, b, s, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + s * 4 * k * (1 - k)]; });

// The outline: the last pixel of every piece goes dark where a nearer piece ends, and the light behind catches the top edges
function hdFinish(B, g, L, o = {}) {
  const W = HD.W, H = HD.H, im = g.createImageData(W, H), D = im.data, ink = hdHex(L.ink), rim = hdHex(L.rim), far = o.far ? hdHex('#8a5a80') : null;
  const zt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1e6 : B.z[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, z = B.z[i], j = i * 4;
    if (z < -1e5) { if (zt(x - 1, y) > -1e5 || zt(x + 1, y) > -1e5 || zt(x, y - 1) > -1e5 || zt(x, y + 1) > -1e5) { D[j] = ink[0]; D[j + 1] = ink[1]; D[j + 2] = ink[2]; D[j + 3] = 255; } continue; }
    let c = [B.c[i * 3], B.c[i * 3 + 1], B.c[i * 3 + 2]];
    if (!B.g[i]) {
      let occ = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = zt(x + a, y + b); if (q - z > 5) occ = 2; }
      if (!occ) for (const [a, b, s] of [[-3, -3, 0.75], [-5, -4, 0.8], [3, -3, 0.85], [0, -5, 0.8]]) { const q = zt(x + a, y + b); if (q - z > 7) { c = c.map(v => v * s); } }          // (the piece above throws its shade on this one)
      if (occ) c = ink.map((q, m) => q * 0.8 + c[m] * 0.1);
      else if (zt(x, y - 1) < -1e5 || (zt(x - 1, y) < -1e5 && zt(x - 1, y - 1) < -1e5)) c = hdMix(c, rim, (zt(x, y - 1) < -1e5 ? 0.85 : 0.5) * (L.rimK || 1));          // (the wound's light on every top edge)
    }
    if (far) c = hdMix(c, far, 0.16);
    D[j] = c[0]; D[j + 1] = c[1]; D[j + 2] = c[2]; D[j + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
// soft light round everything that glows
function hdGlow(B, g, col, r, a) {
  const c = document.createElement('canvas'); c.width = HD.W; c.height = HD.H; const q = c.getContext('2d'), im = q.createImageData(HD.W, HD.H); for (let i = 0; i < B.g.length; i++) if (B.g[i]) { im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${r}px)`; g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore();
}

// ---------------------------------------------------------------- the two hands' bones. A finger is [knuckle, joint, joint, tip]
// The hand on the floor, at rest: up on its fingertips like an animal about to move
const HD_FLOOR = {
  rest: { wrist: [652, 146, -6], mid: [572, 158, 4], f: [
    [[496, 186, 34], [436, 160, 46], [398, 212, 48], [388, 296, 46]],
    [[500, 164, 12], [424, 122, 18], [366, 176, 16], [348, 264, 14]],
    [[512, 152, -12], [446, 108, -12], [396, 156, -14], [384, 238, -16]],
    [[532, 148, -34], [474, 116, -38], [436, 160, -40], [428, 224, -42]]],
    thumb: [[590, 186, 30], [548, 226, 56], [508, 264, 68], [474, 322, 70]], d: [-0.35, -0.94, 0] },
  // reared up over the party, about to come down
  slam: { wrist: [640, 255, -10], mid: [596, 188.4, 0], f: [
    [[536, 145.2, 34], [466, 105.6, 52], [408, 114.6, 60], [372, 161.4, 62]],
    [[546, 116.4, 12], [474, 62.4, 26], [404, 60.6, 32], [354, 107.4, 34]],
    [[566, 100.2, -12], [508, 42.6, -8], [440, 31.8, -4], [390, 66, -4]],
    [[592, 96.6, -34], [552, 46.2, -38], [496, 28.2, -38], [452, 48, -38]]],
    thumb: [[604, 213.6, 30], [552, 229.8, 56], [498, 224.4, 74], [452, 251.4, 78]], d: [0.1, -1, 0] },
};
// The hand in the sky: one finger out, writing; the others folded. Its little finger is the stump
const HD_SKY = {
  rest: { wrist: [470, -34, -120], mid: [424, 14, -120], f: [
    [[376, 40, -140], [318, 48, -140], [282, 62, -138], [252, 88, -136]],
    [[380, 50, -118], [334, 70, -108], [346, 100, -106], [374, 104, -110]],
    [[394, 58, -98], [352, 82, -86], [364, 112, -84], [392, 114, -90]],
    [[412, 62, -78], [384, 84, -70]]],
    thumb: [[404, 32, -150], [356, 62, -150], [326, 86, -148], [306, 98, -146]], d: [-0.3, -0.95, 0] },
  slam: { wrist: [300, -44, -120], mid: [268, 2, -120], f: [
    [[232, 34, -140], [196, 62, -140], [182, 96, -138], [180, 136, -136]],
    [[242, 46, -118], [206, 74, -108], [222, 102, -106], [248, 98, -110]],
    [[258, 52, -98], [226, 82, -86], [244, 110, -84], [268, 102, -90]],
    [[278, 52, -78], [258, 78, -70]]],
    thumb: [[250, 24, -150], [204, 58, -150], [192, 84, -148], [186, 104, -146]], d: [-0.5, -0.86, 0] },
};
// the pieces of a hand: L.r thickness, L.waist how far the middles of the bones draw in
function hdHand(K, L, o = {}) {
  const P = [], z = o.r || 1; let id = o.id || 0; const add = (a, b, ra, rb, kind, m = {}) => { P.push(Object.assign({ a, b, ra: ra * z, rb: rb * z, bulge: (m.bulge || 0) * z, kind, id: id++, d: K.d, seed: 11 + id * 7, hand: o.name }, m, { bulge: (m.bulge || 0) * z })); };
  const W = L.r, w = L.waist;
  add(K.wrist, K.mid, 31 * L.palm, 33 * L.palm, 'wrist');
  add(hdMix(K.mid, K.wrist, 0.1).map((q, m) => q + [0, 8, -12][m]), hdMix(hdMix(K.f[0][0], K.f[2][0], 0.45), K.mid, 0.16).map((q, m) => q + [0, 7, -14][m]), 30 * L.palm, 25 * L.palm, 'palm');
  add(hdMix(K.thumb[0], K.mid, 0.3), hdMix(K.f[0][0], K.thumb[1], 0.42).map((q, m) => q + [6, -2, -8][m]), 23 * L.palm, 12 * L.palm, 'palm');
  K.f.forEach((f, i) => add(hdMix(K.mid, K.wrist, 0.25).map((q, m) => m === 2 ? lerp(q, f[0][2], 0.8) : m === 1 ? q + (i - 1.5) * -3 : q), f[0], 22 * L.palm, 17.5 * W, 'back', { i, bulge: -1 }));
  K.f.forEach((f, i) => {
    const s = W * [1, 1.06, 1, 0.86][i];
    if (f.length === 2) { add(f[0], f[1], 15 * s, 13 * s, 'stump', { i, flat: true }); return; }
    add(f[0], f[1], 15.5 * s, 13.5 * s, 'seg1', { i, bulge: -2.2 * w }); add(f[1], f[2], 13.5 * s, 11.5 * s, 'seg2', { i, bulge: -1.8 * w }); add(f[2], f[3], 11.5 * s, L.tip * s, 'seg3', { i, bulge: L.tipB || 0, d: hdN3([(f[1][0] - f[2][0]) * -0.2 - 0.8, -0.4, 0]) });
    add(f[0], f[0], (17 + (L.helm || 0)) * s, (17 + (L.helm || 0)) * s, 'knuck', { i, j: 0 }); add(f[1], f[1], (14.6 + (L.helm || 0)) * s, (14.6 + (L.helm || 0)) * s, 'knuck', { i, j: 1 }); add(f[2], f[2], 12.4 * s, 12.4 * s, 'knuck', { i, j: 2 });
  });
  const t = K.thumb; add(t[0], t[1], 23 * W, 16.5 * W, 'seg0', { i: 4, bulge: 1.5 }); add(t[1], t[2], 16 * W, 13.5 * W, 'seg2', { i: 4, bulge: -1.5 * w }); add(t[2], t[3], 13.5 * W, L.tip * 1.15 * W, 'seg3', { i: 4, bulge: L.tipB || 0, d: [-0.7, -0.7, 0] }); add(t[1], t[1], 16.4 * W, 16.4 * W, 'knuck', { i: 4, j: 1 }); add(t[2], t[2], 14 * W, 14 * W, 'knuck', { i: 4, j: 2 });
  return P;
}
const hdLit = n => Math.max(0, hdDot(n, HD_KEY)) * 0.86 + Math.max(0, -n[1]) * 0.1 + 0.05;
const hdTone = (R, v) => R[clamp(Math.round(v), 0, R.length - 1)];
const hdShine = c => { const q = c.slice(); q.glow = true; return q; };

// ---------------------------------------------------------------- A · carved stone
const HA = { R: hdRamp(['#08070e', '#100e19', '#191626', '#252036', '#352e4a', '#4c4364', '#6f6284', '#a291a8']), G: hdRamp(['#2c4a6a', '#5f9cc4', '#b4e4f4', '#ffffff']), M: hdRamp(['#0a100e', '#121c16', '#1e2c20', '#34462c']) };
// the letters of the song, five by six
const HA_RUNE = ['10001 10001 11111 00100 00100 00100', '00100 01110 10101 00100 01010 10001', '11111 00001 00110 01000 10000 11111', '10100 10100 11111 00101 00101 00001', '01110 10001 00100 00100 10001 01110', '11001 10010 10100 11000 10100 10011', '00100 01010 10001 01010 00100 11111', '10001 11011 10101 10001 00000 11111'].map(s => s.split(' '));
function haShade(q) {
  const { p, n, r, u, w, k, x, y } = q, s = p.seed, a = w * r, big = p.kind === 'back' || p.kind === 'wrist' || p.kind === 'seg0' || p.kind === 'palm';
  // broken off at the tips
  if (p.kind === 'seg3' && q.k0 > 0.8 && hdNoise(a / 4, 3, s) < (q.k0 - 0.78) * 2.6) return null;
  // flat chisel cuts: each has its own slant, with a lit lip or a dark one
  const fu = big ? 12 : 8, cu = Math.floor((u + hdH(Math.floor(a / 7), 1, s) * 8) / fu), cv = Math.floor(a / 7), f1 = hdH(cu, cv, s) - 0.5, f2 = hdH(cu, cv, s + 3) - 0.5, m = hdN3([n[0] + f1 * 0.55, n[1] + f2 * 0.55, n[2]]);
  let v = Math.pow(hdLit(m), 1.5) * 7.6; const lu = (u + hdH(Math.floor(a / 7), 1, s) * 8) / fu - cu, lv = a / 7 - cv;
  if (lu < 0.13 || lv < 0.13) v += f1 > 0 ? 1 : -1.2;
  v += (hdNoise(x / 2.2, y / 1.3, s) - 0.5) * 1.1;
  if (p.kind === 'knuck') v += Math.abs(Math.sin(u + hdNoise(a / 5, 1, s) * 3 + (n[0] * 0.7 - n[1]) * r * 0.62)) < 0.2 ? -1.6 : 0.4;          // (the folds over a joint)
  if (p.kind === 'stump' && q.k0 > 0.72) { const c = hdCrack(a / 6, u / 6, s); return c < 0.16 ? hdShine(HA.G[3]) : hdShine(hdTone(HA.G, 2.4 - (1 - q.k0) * 6 + hdH(x, y, 1) * 0.6)); }          // (the break still shines)
  // the song, cut along each finger and the back of the hand
  if (p.kind === 'seg1' || p.kind === 'back' || p.kind === 'seg2') {
    const z = p.kind === 'back' ? 2 : 1.5, rows = p.kind === 'back' ? 1 : 1, W = 7, gu = (u - (p.kind === 'back' ? 34 : 16)) / z, ga = a / z + 3; if (gu > 0 && u < q.len - 13 && ga >= 0 && ga < 6 * rows) {
      const gi = Math.floor(gu / W), gx = Math.floor(gu - gi * W), gl = HA_RUNE[Math.floor(hdH(gi, 5, s) * HA_RUNE.length)]; if (gx < 5 && gl[Math.floor(ga)][gx] === '1') return hdShine(hdTone(HA.G, 0.5 + n[2] * 1.1 + hdH(gi, 1, s) * 1.3 - (hdH(gi, 2, s) < 0.25 ? 1.2 : 0) + (p.hand === 'sky' ? 0.5 : 0)));
      if (gx < 5 && Math.floor(ga) > 0 && gl[Math.floor(ga) - 1][gx] === '1') return HA.R[0];
    }
  }
  // cracks: dark over the hand, lit from inside toward the fingertips
  const ck = hdCrack(u / 17 + s, a / 13, s), tip = p.kind === 'seg3' ? 0.25 + q.k0 : p.kind === 'seg2' ? 0.2 : 0.05, on = hdNoise(u / 20, a / 20, s + 4);
  if (ck < 0.07) { if (on < tip) return hdShine(hdTone(HA.G, ck < 0.035 ? 2.2 : 0.8)); if (on < 0.62) return HA.R[0]; } else if (ck < 0.13 && on < 0.62) v += 1.1;
  // moss and old snow on top of the wrist
  if (big && n[1] < -0.5 && hdNoise(x / 6, y / 5, 8) > 0.56) return hdTone(HA.M, 3.4 * hdLit(n) + hdH(x, y, 2));
  return hdTone(HA.R, v);
}
function haExtra(B, K, name, o) {
  // pieces of the broken tips hang round them and drift up
  K.f.concat([K.thumb]).forEach((f, i) => { if (f.length < 3) return; const t = f[3]; for (let j = 0; j < 7; j++) { const a = hdH(i, j, 21), b = hdH(i, j, 22), x = t[0] - 18 + a * 34, y = t[1] - 4 - b * 40 + (name === 'floor' && !o.slam ? 2 : 14), r = 1 + hdH(i, j, 23) * 2.4; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (Math.abs(xx) + Math.abs(yy) * 1.2 <= r + 0.4) hdPut(B, x + xx, y + yy, t[2] + (a > 0.5 ? 14 : -20), yy < -r * 0.3 ? HA.R[7] : xx > 0 ? HA.R[1] : HA.R[4], 900 + i * 8 + j); } });
  // the chain it broke: links round the wrist, the end hanging
  const w = K.wrist, m = K.mid, c = hdMix(w, m, 0.55), dx = m[0] - w[0], dy = m[1] - w[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, link = (x, y, z, an, j) => { const ca = Math.cos(an), sa = Math.sin(an); for (let t = 0; t < 6.28; t += 0.08) for (const e of [0, 1]) { const px = Math.cos(t) * (5.2 - e), py = Math.sin(t) * (3.2 - e) * (j % 2 ? 0.45 : 1); hdPut(B, x + px * ca - py * sa, y + px * sa + py * ca, z, py < 0 ? HA.R[7] : HA.R[3], 800 + j); } };
  for (const off of [0, 12]) for (let i = 0; i <= 9; i++) { const q = (i / 9 - 0.5) * 2, R = 33; link(c[0] + nx * q * R + dx / l * (off + (1 - q * q) * 9), c[1] + ny * q * R + dy / l * (off + (1 - q * q) * 9), c[2] + 48 * Math.sqrt(1 - q * q * 0.96) + 6, Math.atan2(ny, nx) + q * 0.5, i); }
  const s0 = ny > 0 ? 1 : -1; for (let i = 0; i < (name === 'floor' ? 9 : 6); i++) link(c[0] + nx * 33 * s0 + i * 0.6, c[1] + ny * 33 * s0 + 6 + i * 8, c[2] + 20, Math.PI / 2 + 0.12 * (i % 2), i);
}

// ---------------------------------------------------------------- B · armour of the taken
const HB = { iron: hdRamp(['#07070b', '#101118', '#1b1d28', '#2b2e3c', '#434859', '#6a7184', '#a3abb8', '#e6ecf0']), rust: hdRamp(['#0c0707', '#1a0f0d', '#2d1914', '#48281c', '#6a3c26', '#935a38', '#c08a5c', '#ecc898']), brz: hdRamp(['#0b0907', '#19140d', '#2c2314', '#483a1e', '#6b572c', '#957c42', '#c6ac68', '#f4e2a8']), red: hdRamp(['#0c0508', '#1c090f', '#330e18', '#541622', '#7c2430', '#a84044', '#d07870', '#f4c0ac']), blue: hdRamp(['#06080e', '#0c111d', '#151e32', '#22304c', '#34496c', '#50698e', '#8098b4', '#c8d8e4']), F: hdRamp(['#7a2408', '#d05a14', '#ffae40', '#fff2c0']), cl: hdRamp(['#10060a', '#240a12', '#3e101c', '#5e1a28', '#8a2c36']) };
const HB_SET = ['iron', 'iron', 'iron', 'iron', 'rust', 'iron', 'iron', 'brz', 'iron', 'blue', 'iron', 'iron', 'red', 'iron', 'rust', 'iron'];
function hbShade(q) {
  const { p, n, r, u, w, x, y } = q, s = p.seed, a = w * r;
  if (p.kind === 'knuck' || p.kind === 'stump') return hbHelm(q);
  const big = p.kind === 'back' || p.kind === 'wrist' || p.kind === 'seg0' || p.kind === 'palm', col = Math.floor(a / (big ? 15 : 12) + 0.5 + s * 0.37), fa = a / (big ? 15 : 12) + 0.5 + s * 0.37 - col, Lp = (big ? 17 : 13) + hdH(col, 6, s) * 5, uu = u + hdH(col, 3, s) * 13 + (fa - 0.5) * (fa - 0.5) * 11 + 40, i = Math.floor(uu / Lp), f = uu - i * Lp, half = col;
  // overlapping plates, each from a different suit
  const R = HB[HB_SET[Math.floor(hdH(i, half, s) * HB_SET.length)]], th = (hdH(i, col, s + 2) - 0.5) * 0.7, ti = (hdH(i, col, s + 4) - 0.5) * 0.5, m = hdN3([n[0] - th, n[1] + ti, n[2]]); let v = Math.pow(hdLit(m), 1.9) * 6.8;
  if (f < 1.1) v += 2.2; else if (f > Lp - 1.6) v = Math.min(v - 2.4, 1); else if (f > Lp - 3) v -= 0.7;
  if (fa < 0.07) v = 0; else if (fa < 0.16) v += 1.1;
  if (f > 2.4 && f < 3.6 && (Math.abs(fa - 0.28) < 0.055 || Math.abs(fa - 0.8) < 0.055)) v += 2;          // (rivets)
  const sc = hdNoise((x + y) / 1.6, (x - y) / 9, s + 2); if (sc > 0.8) v += 1; else if (sc < 0.2) v -= 0.9;
  if (hdH(i, half, s + 9) < 0.16 && f > 2 && hdNoise(x / 3, y / 3, s) > 0.55) v -= 2;          // (dents)
  if (f > Lp - 1.4 && hdNoise(u / 9, a / 7, s + 5) < 0.27) return hdShine(hdTone(HB.F, 0.5 + 2.6 * hdNoise(x / 2, y / 2, 3)));          // (their embers, still lit between the plates)
  return hdTone(R, v);
}
// a helmet: p.j and p.i choose which of three; it looks out at the party
function hbHelm(q) {
  const { p, n, x, y, r } = q, s = p.seed, st = p.kind === 'stump', kind = (p.i * 2 + p.j) % 3, R = HB[['iron', 'brz', 'iron', 'rust', 'blue'][(p.i + p.j * 2) % 5]], fx = -0.42, hx = n[0] - fx, hy = n[1]; let v = Math.pow(hdLit(n), 1.5) * 7.8;
  if (st) { const e = hdNoise(x / 4, y / 4, 5) + (q.k0 - 0.8) * 2.2; return q.k0 > 0.6 ? e > 0.45 ? hdShine(hdTone(HB.F, e * 3.2)) : HB.iron[0] : hbShade(Object.assign({}, q, { p: Object.assign({}, p, { kind: 'seg1' }) })); }
  if (n[2] < 0.12) return hdTone(R, v);
  const eye = Math.abs(hy - (-0.02 + Math.abs(hx) * (kind === 1 ? -0.3 : 0.12)));
  if (kind === 2 ? (hy > -0.12 && hy < 0.7 && Math.abs(hx) < 0.46 - hy * 0.12) : eye < 0.15 && Math.abs(hx) < 0.62) {          // (a slit, or an open face with nothing in it)
    const ey = kind === 2 ? Math.abs(hy - 0.1) : eye; for (const e of [-0.24, 0.24]) if (Math.abs(hx - e) < 0.1 && ey < 0.085) return hdShine(HB.F[3]); for (const e of [-0.24, 0.24]) if (Math.abs(hx - e) < 0.18 && ey < 0.14) return hdShine(HB.F[1]); return HB.iron[0];
  }
  if (Math.abs(hx) < 0.07 && hy < -0.1) v += 2.4; else if (Math.abs(hx - 0.1) < 0.07 && hy < -0.1) v -= 1.6;          // (the ridge)
  if (kind !== 2 && hy > 0.2 && hy < 0.72 && Math.abs(hx) < 0.46 && Math.floor(x) % 3 === 0 && Math.floor(y) % 2 === 0) return R[0];          // (breathing holes)
  if (eye < 0.23 && kind !== 2) v += 1.5; if (Math.abs(hy - 0.82) < 0.08) v += 1.5;
  if (hdNoise((x + y) / 1.5, (x - y) / 8, s) > 0.8) v += 1;
  return hdTone(R, v);
}
function hbExtra(B, K, name, o) {
  let id = 700; const S = HB.iron.slice(2), H = [HB.rust[2], HB.brz[4], HB.brz[6]], S2 = [HB.iron[1], HB.iron[3], HB.iron[4], HB.iron[6], HB.iron[7]];
  K.f.concat([K.thumb]).forEach((f, i) => {
    if (f.length < 3) return; const a = f[2], t = f[3], an = Math.atan2(t[1] - a[1], t[0] - a[0]), ll = Math.hypot(t[0] - a[0], t[1] - a[1]);
    // claws: swords, gripped together, points down
    for (const [da, off, l] of [[0.1, 5, 0.86], [-0.09, -4.5, 0.92], [0, 0, 1]]) hdBlade(B, a[0] + Math.cos(an) * ll * 0.36 - Math.sin(an) * off, a[1] + Math.sin(an) * ll * 0.36 + Math.cos(an) * off, t[2] + 16 + (off ? 0 : 3), an + da * 0.6, ll * 0.66 * l, off ? 3 : 3.8, S2, id++, { point: 0.72, nick: true, hilt: H });
    // and more, stuck in the backs of the fingers
    const n = i === 4 ? 1 : 2; for (let j = 0; j < n; j++) { const q = hdMix(f[0], f[1], 0.3 + 0.36 * j + 0.1 * hdH(i, j, 3)), bx = -1.75 + hdH(i, j, 4) * 0.75 + (o.slam ? 0.2 : 0); hdBlade(B, q[0] - Math.cos(bx) * 4, q[1] + 2, q[2] - 4, bx + Math.PI * 0, 26 + hdH(i, j, 5) * 22, 1.9, j % 2 ? S2 : [HB.rust[1], HB.rust[3], HB.rust[4], HB.rust[5], HB.rust[7]], id++, { point: 1, nick: true }); const ex = q[0] + Math.cos(bx) * (24 + hdH(i, j, 5) * 22), ey = q[1] + Math.sin(bx) * (26 + hdH(i, j, 5) * 22); hdBlade(B, ex, ey, q[2] - 3, bx, 0.5, 2, S2, id++, { hilt: H }); for (let m = 0; m < 9; m++) hdPut(B, ex + Math.cos(bx) * m, ey + Math.sin(bx) * m, q[2] - 3, m > 7 ? H[2] : H[0], id); }
  });
  K.f.concat([K.thumb]).forEach((f, i) => { if (f.length < 3) return; for (let j = i === 4 ? 1 : 0; j < 2; j++) { const q = f[j], rr = (j ? 15 : 17) * (o.r || 1), t = (i + j) % 3;
    if (t === 0) for (const sd of [-1, 1]) hdBlade(B, q[0] + sd * rr * 0.6 - 3, q[1] - rr * 0.7, q[2] + 9 - (sd > 0 ? 6 : 0), -Math.PI / 2 + sd * 0.75, 15, 2.2, HB.rust.slice(2, 8).filter((c, m) => m !== 1), id++, { point: 0.3, bend: -sd * 5 });          // (horns)
    if (t === 1) for (let m = 0; m < 26; m++) { const k = m / 25, px = q[0] - 4 + k * 22, py = q[1] - rr - 5 * Math.sin(k * 2.6) + k * k * 12; for (let v = 0; v < 5.5 - k * 3 + hdH(m, 1, i) * 2; v++) hdPut(B, px, py + v, q[2] + 8, hdTone(HB.red, 5 - v * 0.8 + hdH(m, 2, i)), id); } } });          // (a plume)
  // two torn banners tied round the wrist
  const w = hdMix(K.wrist, K.mid, 0.42); for (const [dx, wd, ln, z] of [[-2, 17, name === 'floor' ? 92 : 58, 40], [20, 13, name === 'floor' ? 70 : 44, 34]]) for (let y = 0; y < ln; y++) for (let x = 0; x < wd; x++) { const e = ln - y - hdNoise(x / 2.4, 1, 60 + dx) * 26; if (e < 0 || hdNoise(x / 3, y / 5, 61) > 0.82) continue; const sw = Math.sin(y / 15 + dx) * 4 * (y / ln), fold = Math.sin((x + sw) * 0.8 + y * 0.03); const cr = Math.hypot(x - wd / 2, (y - 24)) , em = cr < 5 && cr > 3 || (Math.abs(x - wd / 2) < 0.8 && y > 15 && y < 34); hdPut(B, w[0] + dx + x + sw, w[1] + 6 + y, w[2] + z, em ? HB.brz[5] : hdTone(HB.cl, 2 + fold * 1.5 - (x > wd - 2 ? 1 : 0)), 690 + dx); }
}

// ---------------------------------------------------------------- C · lacquer and gold
const HC = { R: hdRamp(['#05040a', '#0a0812', '#100d1c', '#18142a', '#231d3c', '#343058', '#5a5c8c', '#a8b4dc']), G: hdRamp(['#2a1608', '#5c3610', '#9a6420', '#d49a38', '#f8d470', '#fff8d0']), red: hdRamp(['#3a0614', '#8a1024', '#e03a40', '#ffc0a8']), S: hdRamp(['#0c0718', '#170c2a', '#26123e', '#3a1c56', '#562c72', '#7e4a94']), L: hdRamp(['#3a0c18', '#6a1626', '#9a2a38', '#c8504c']) };
const hcGold = (n, add = 0) => { const l = hdLit(n), sp = Math.pow(Math.max(0, hdDot(n, hdN3([-0.4, -0.55, 0.75]))), 14); return hdTone(HC.G, l * 4.2 + sp * 2.4 + add); };
function hcShade(q) {
  const { p, n, r, u, w, v: va, k0, x, y, len } = q, s = p.seed, a = w * r;
  if (p.kind === 'wrist') return hcSleeve(q);
  if (p.kind === 'seg3' && k0 > 0.2) {          // (a gold claw over the fingertip, cut with a pattern)
    const m = k0 - 0.2; if (m * len < 2.2) return hcGold(n, 1.2); const e = Math.abs(((a * 0.9 + Math.sin(u * 0.33) * 3) % 8 + 8) % 8 - 4); return hcGold(n, e < 0.6 && k0 < 0.72 ? -2 : m * len < 4.4 ? -1.6 : 0);
  }
  if (p.kind === 'stump' && k0 > 0.5) { if (k0 < 0.62) return hcGold(n, k0 < 0.53 ? 1 : -0.4); const c = hdCrack(a / 5, u / 5, s); return k0 > 0.86 ? hdShine(hdTone(HC.red, 1.2 + (1 - Math.abs(w)) * 1.8)) : c < 0.2 ? HC.G[0] : hcGold(n); }          // (a gold cap where the finger was, one red stone in it)
  if (p.kind === 'seg1' && p.i !== 1 || p.kind === 'seg0') {          // (rings)
    const c0 = p.kind === 'seg0' ? 0.72 : [0.5, 0.5, 0.42, 0.55][p.i], dd = (k0 - c0) * len; if (Math.abs(dd) < 4.4) { if (Math.hypot(dd, a + 2) < 4.2) return Math.hypot(dd + 1.2, a + 3.4) < 1.3 ? hdShine(HC.red[3]) : hdShine(hdTone(HC.red, 1 + hdLit(n) * 1.5)); return hcGold(n, Math.abs(dd) > 3.3 ? 1 : Math.abs(dd) < 0.6 ? -1.6 : 0); }
  }
  // mended cracks: gold run into every break
  const ck = hdCrack(u / 27 + s * 3, a / 19, s), on = hdNoise(u / 30, a / 30, s + 4); if (p.kind !== 'knuck') { if (on < 0.56 && ck < 0.05) return hcGold(n, 1.1); if (on < 0.56 && ck < 0.085) return HC.R[0]; }
  // deep black that takes a hard shine: one long white streak, a soft violet one under it
  const H1 = hdDot(n, hdN3([-0.5, -0.72, 0.48])), H2 = hdDot(n, hdN3([0.62, 0.5, 0.45])); let v = Math.pow(hdLit(n), 2) * 4.4 + 0.6;
  if (H1 > 0.975) v = 7; else if (H1 > 0.95) v = 6; else if (H1 > 0.9) v = Math.max(v, 4.6); if (H2 > 0.93) v = Math.max(v, 4.4); else if (H2 > 0.86) v = Math.max(v, 3);
  if (p.kind === 'back') { const t = Math.abs(a); if (t < 2 && u > 20) v += 1.4; }
  return hdTone(HC.R, v);
}
function hcSleeve(q) {
  const { n, w, r, u, k0, len, x, y } = q, a = w * r, e = (1 - k0) * len, hem = e + Math.sin(a * 0.21) * 2.4; if (hem < -2) return null; if (hem < 2.4) return hcGold(n, 1); if (hem < 4) return HC.S[0]; if (hem < 6) return hcGold(n, -0.6);
  const f = Math.sin(a * 0.34 + Math.sin(u * 0.05) * 1.6) + 0.5 * Math.sin(a * 0.8 + u * 0.06), v = hdLit(n) * 3.4 + f * 1.1 + 0.6, gx = Math.floor((u + a * 0.5) / 13), gy = Math.floor((a - u * 0.2) / 13), cx = (u + a * 0.5) / 13 - gx - 0.5, cy = (a - u * 0.2) / 13 - gy - 0.5;
  if (hdH(gx, gy, 3) < 0.6 && Math.abs(cx) + Math.abs(cy) < 0.17) return hcGold(n, f * 0.6 - 0.6); return hdTone(HC.S, v);
}
function hcExtra(B, K, name, o) {
  const tips = K.f.filter(f => f.length > 2).map(f => f[3]), thr = hdHex('#ffe9b0'), dim = hdHex('#c89858');
  // the long claws: gold, curved, as long again as the fingertip
  K.f.concat([K.thumb]).forEach((f, i) => { if (f.length < 3) return; const a = f[2], t = f[3], an = Math.atan2(t[1] - a[1], t[0] - a[0]); });
  // the wide mouth of the sleeve, lined in red, hanging from the wrist
  const w = hdMix(K.wrist, K.mid, 0.62); if (name === 'sky') w[0] -= 14; const ln = name === 'floor' ? (o.slam ? 70 : 104) : 62; for (let y = 0; y < ln; y++) { const k = y / ln, x0 = -24 + 16 * k + Math.sin(k * 3) * 5, x1 = 44 + 30 * k; for (let x = x0; x < x1; x++) { const low = ln - y - (x - x0) * 0.16 - Math.sin(x * 0.2) * 2.5; if (low < 0) continue; const fo = Math.sin(x * 0.26 - k * 1.8) + 0.5 * Math.sin(x * 0.6 + 1), inn = x - x0 < 9 - k * 3; const nn = hdN3([fo * 0.5 - 0.2, -0.4, 0.8]), g = low < 2.2 || Math.abs(x - x0 - (9 - k * 3)) < 1.1; hdPut(B, w[0] + x, w[1] + 4 + y, w[2] + 26 - Math.abs(x) * 0.1, g ? hcGold(nn, 0.8) : inn ? hdTone(HC.L, 1.6 + fo * 1.2) : hdTone(HC.S, 2.3 + fo * 1.7), 640); if (!g && !inn && hdH(Math.floor(x / 14), Math.floor(y / 14), 9) < 0.55 && Math.abs(((x % 14) + 14) % 14 - 7) + Math.abs(y % 14 - 7) < 2.6) hdPut(B, w[0] + x, w[1] + 4 + y, w[2] + 27, HC.G[3], 640); } }
  // thread from finger to finger
  if (!o.slam || name === 'floor') for (let i = 1; i < tips.length; i++) hdLine(B, hdSag(tips[i - 1], tips[i], 12 + i * 4), Math.min(tips[i][2], tips[i - 1][2]) + 18, i % 2 ? thr : dim, 660 + i, true);
}

const HANDS = {
  A: { name: 'The Carved Hands', r: 1.06, palm: 1.05, waist: 0.5, tip: 8.5, tipB: 0, ink: '#040308', rim: '#ffdcb0', glow: [130, 210, 255], gk: 0.75, sign: ['#5f9cc4', '#d8f6ff', '#ffffff'], shade: haShade, extra: haExtra },
  B: { name: 'The Hands of the Taken', r: 0.98, palm: 1, waist: 0.7, helm: 3, tip: 4, tipB: 0, ink: '#040306', rim: '#ffe0b4', glow: [255, 130, 40], gk: 0.8, sign: ['#d05a14', '#ffae40', '#fff2c0'], shade: hbShade, extra: hbExtra },
  C: { name: 'The Golden Hands', r: 0.8, palm: 0.86, waist: 1.5, tip: 1.2, tipB: 1.5, ink: '#030206', rim: '#ffe6c0', glow: [255, 200, 100], gk: 0.45, sign: ['#d49a38', '#f8d470', '#fff8d0'], shade: hcShade, extra: hcExtra },
};
// what the finger in the sky has just written: a big letter hanging by its tip
function hdSign(g, L, x, y, seed) {
  const R = hdRampHexes(L.sign), P = [[-22, -10], [-6, -24], [10, -8], [-8, 6], [12, 18], [-16, 22], [-24, 8], [-4, -4]], q = document.createElement('canvas'); q.width = HD.W; q.height = HD.H; const c = q.getContext('2d');
  P.slice(1).forEach((b, i) => { const a = P[i], n = 60; for (let j = 0; j <= n; j++) { const k = j / n, w = 1.2 + 1.6 * Math.sin(Math.PI * k) * (0.6 + 0.4 * hdH(i, 0, seed)); for (let v = -w; v <= w; v += 0.5) { c.fillStyle = Math.abs(v) < w * 0.45 ? R[2] : R[1]; c.fillRect(Math.round(x + a[0] + (b[0] - a[0]) * k + v * 0.6), Math.round(y + a[1] + (b[1] - a[1]) * k + v), 1, 1); } } });
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.globalAlpha = 0.9; g.drawImage(q, 0, 0); g.restore(); g.drawImage(q, 0, 0);
}
const hdRampHexes = a => a;

// both hands onto the stage (g: the game's canvas, two screen pixels to a game pixel)
function hdDraw(g, id, pose) {
  const L = HANDS[id], slam = pose === 'slam'; g.save(); g.imageSmoothingEnabled = false;
  // shade on the floor
  const F = HD_FLOOR[pose], sh = document.createElement('canvas'); sh.width = HD.W; sh.height = HD.H; const s = sh.getContext('2d'), blob = (x, y, rx, ry, a) => { s.fillStyle = '#0a0414'; for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) { const d = Math.hypot(xx / rx, yy / ry); if (d < 1 && (d < a || (x + xx + y + yy) % 2 === 0)) s.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1); } };
  if (slam) blob(290, 300, 150, 30, 0.8); else { F.f.concat([F.thumb]).forEach(f => blob(f[3][0] + 6, f[3][1] + 2, 24, 7, 0.7)); blob(560, 300, 110, 34, 0.8); }
  g.globalAlpha = 0.55; g.drawImage(sh, 0, 0, HD.W * 2, HD.H * 2); g.globalAlpha = 1;
  for (const [K, name, r] of [[HD_SKY[pose], 'sky', 0.82], [F, 'floor', 1]]) {
    const B = hdBuf(), c = document.createElement('canvas'); c.width = HD.W; c.height = HD.H; const q = c.getContext('2d');
    for (const p of hdHand(K, L, { r, name, id: name === 'sky' ? 100 : 0 })) hdPart(B, p, L.shade);
    L.extra(B, K, name, { slam, r: r * L.r }); hdFinish(B, q, L, { far: name === 'sky' }); hdGlow(B, q, L.glow, 4, L.gk);
    if (name === 'sky') { const t = K.f[0][3]; hdSign(q, L, t[0] - 34, t[1] + 6, 3); }
    g.drawImage(c, 0, 0, HD.W * 2, HD.H * 2);
  }
  g.restore();
}
