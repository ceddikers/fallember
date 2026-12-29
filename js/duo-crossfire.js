'use strict';
// CROSSFIRE (2026-12-26, docs/plan/89-pair-moves-storm.md): Ash and Simon. They cut from both sides at once until the lake is burning in an X. Built on
// js/pairkit.js. The keys at the start, the place (js/pairfields.js, glasslake), the lines and the damage are as they were.
//
// The film, by its own clock T: they walk past each other in front of the moon, the wrong way round, their swords touch once and the moon is cut in two;
// the enemies are a ball the two of them play across the lake, faster and faster; Ash throws his sword through all of them, Simon catches it, comes back
// through with both and throws it back; each runs from a far corner to a near one with his point in the water, and a wall of fire stands up behind him,
// Ash's in orange tongues, Simon's in violet blades; they stop; the X closes on the middle; from a hill, the lake with the X on it; rain.
const XF = {
  walk: 1.5, touch: 3.04, pass: 3.45, fight: 4.15,
  a: [4.42, 5.14, 5.30, 5.46, 5.96, 6.33, 6.59], s: [4.78, 5.72, 6.16, 6.47, 6.69], both: 6.84,
  skid: 7.12, bare: 7.36, toss: 7.74, thru: [7.82, 7.88, 7.94], take: 8.14, spin: [8.46, 8.53, 8.6], down: 8.78, back: 9.04, grab: 9.32,
  run: 9.48, skate: 10.32, wide: 11.12, cross: 11.62, stop: 11.98, quiet: 12.1, mask: 12.9, close: 13.14, hit: 13.4,
  far: 13.98, part: 14.42, fall: 15.9, crash: 16.2, after: 17.75, tap: 18.6, end: 19.46, finish: 19.9,
};
const XF_FIRE = ['#1e060e', '#4c0c14', '#94201a', '#d8461a', '#ff8426', '#ffc058', '#fff0bc'], XF_VIO = ['#0a0420', '#1c0a4a', '#3a1a86', '#6236c4', '#8f62f0', '#c3a2ff', '#f4ecff'];
// the same two in the water: darker, bluer
const XF_FIREM = ['#0e0820', '#220c26', '#4a1428', '#862a26', '#c25428', '#e89048', '#ffd08a'], XF_VIOM = ['#080620', '#120a3a', '#241466', '#40289a', '#6444c4', '#8e70e0', '#c0acff'];
const XF_WAT = ['#0b0c26', '#171c4c', '#2a3684', '#4c63bc', '#8ea6e8', '#e4ecff'], XF_ICE = ['#080a1e', '#0e1130', '#171c48', '#242c66', '#384488', '#5a6cb0'];
const XF_MID = 252 / 422;          // how far along each of the two lines the other one crosses it
const xfSc = y => (y - 196) / 94;          // how big a thing standing on the lake at y is

// ---------------------------------------------------------------- a sheet of pixels to paint on by hand
const XFP = {
  W: AW + 16, H: AH + 16, D: null, x0: 0, y0: 0, x1: 0, y1: 0,
  open(x0, y0, x1, y1) {
    if (!this.D) { this.c = document.createElement('canvas'); this.c.width = this.W; this.c.height = this.H; this.g = this.c.getContext('2d', { willReadFrequently: true }); this.im = this.g.createImageData(this.W, this.H); this.D = new Uint32Array(this.im.data.buffer); }
    this.x0 = clamp(Math.floor(x0) + 8, 0, this.W); this.y0 = clamp(Math.floor(y0) + 8, 0, this.H); this.x1 = clamp(Math.ceil(x1) + 8, 0, this.W); this.y1 = clamp(Math.ceil(y1) + 8, 0, this.H); for (let y = this.y0; y < this.y1; y++) this.D.fill(0, y * this.W + this.x0, y * this.W + this.x1);
  },
  put(x, y, c) { x += 8; y += 8; if (x >= this.x0 && x < this.x1 && y >= this.y0 && y < this.y1) this.D[y * this.W + x] = c; },
  close(q) { const w = this.x1 - this.x0, h = this.y1 - this.y0; if (w <= 0 || h <= 0) return; this.g.putImageData(this.im, 0, 0, this.x0, this.y0, w, h); q.drawImage(this.c, this.x0, this.y0, w, h, this.x0 - 8, this.y0 - 8, w, h); },
};
// where the water breaks a picture up: true where row y of it is missing at x
const xfGap = (x, y, t) => Duo.nz(x * 0.045 + y * 3.1, y * 0.37 + t * 1.6) < 0.36;

// ---------------------------------------------------------------- the two fires
// A wall stands on the line from (x0, y0) to (x1, y1): W: { x0, y0, x1, y1, H: how tall where the scale is 1, sc(y): the scale there, seed, f: how fine,
// slide: how far the line has moved under it }. o: { h(k): how much of its height it has at k along it, from, to (0 .. 1), mir: in the water }
// Ash's: one body of fire, its tips torn off and licking
function xfFire(W, t, o) {
  const P = XFP, C = Duo.ramp(o.mir ? XF_FIREM : XF_FIRE), nz = (a, b) => Duo.nz(a, b), n = Math.abs(W.x1 - W.x0), dir = W.x1 > W.x0 ? 1 : -1, f = W.f || 1, from = o.from || 0, to = o.to == null ? 1 : o.to, up = o.mir ? 1 : -1, sl = W.slide || 0, dim = o.dim || 0;
  for (let i = Math.ceil(from * n); i <= to * n; i++) {
    const x = Math.round(W.x0 + dir * i); if (x < P.x0 - 8 || x >= P.x1 - 8) continue; const k = i / n, yb = Math.round(lerp(W.y0, W.y1, k)), sc = W.sc(yb), hh = o.h(k); if (hh <= 0.02) continue;
    const s = ((x - 320) + sl) / sc * f + W.seed * 37, top = W.H * hh * sc * (0.62 + 0.75 * nz(s * 0.021 + W.seed, t * 0.9)) * (o.mir ? 0.62 : 1), N = Math.ceil(top * 1.2), hot = o.mir ? 0 : clamp((hh - 0.72) * 2, 0, 1); if (top < 2) continue;          // hot: shooting up, it's all flame, tongues with air between them
    for (let v = 0; v <= N; v++) {
      const y = yb + up * v + (o.mir ? 1 : 0), u = v / top, w = v / sc * f / (o.mir ? 0.62 : 1); if (o.mir && xfGap(x, y, t)) continue;
      const wob = (nz(s * 0.017 + 9, w * 0.02 - t * 1.6) - 0.5) * 46 * Math.min(1, u * 1.6), a = nz((s + wob) * 0.05, w * 0.017 - t * 2.5), b = nz((s + wob * 1.5) * 0.125 + 31, w * 0.045 - t * 4.6);
      const z = a * 1.15 + b * 0.55 - 0.34 + 0.5 * (1 - u) - 0.42 * u * u, cut = 0.36 + hot * Math.min(1, u * 3) * 0.24; if (z < cut) continue;
      let q = (z - 0.36 + hot * 0.12) * 6.2 + (bayer(x & 3, y & 3) - 0.5) * 0.5 - dim; if (v < 3 * sc) q += 0.8; P.put(x, y, C[q < 0 ? 0 : q > 6 ? 6 : q | 0]);
    }
  }
}
// one tongue of Simon's: a broad blade that leans and ends in a point, with a light face, a dark face and an edge
function xfTongue(C, x, y, h, w, lean, t, ph, o) {
  const P = XFP, up = o.mir ? 1 : -1, n = Math.round(h), y0 = Math.round(y) + (o.mir ? 1 : 0), dim = o.dim || 0; if (n < 2) return;
  for (let j = 0; j <= n; j++) {
    const u = j / n, Y = y0 + up * j, W = w * (u < 0.3 ? 0.86 + 0.5 * u : 1.01 * Math.pow((1 - u) / 0.7, 0.72)), c = x + lean * h * u ** 1.8 + Math.sin(u * 4.2 - t * 8 + ph) * (w * 0.5 + h * 0.035) * u, a = Math.round(c - W), b = Math.round(c + W), r = c - W * (0.06 + 0.3 * u);
    for (let X = a; X <= b; X++) {
      if (o.mir && xfGap(X, Y, t)) continue; let k; if (b - a < 2) k = u > 0.6 ? 5 : 4; else if (X === a || (w > 7 && X === a + 1 && u > 0.3)) k = o.soft ? (u > 0.5 ? 4 : 3) : u > 0.8 ? 6 : u > 0.4 ? 5 : 3; else if (X === b) k = u > 0.5 ? 3 : 2; else if (X < r) k = u < 0.16 ? 2 : u < 0.8 ? 3 : 4; else if (w > 5 && X < r + 1.3) k = u > 0.2 ? 4 : 2; else k = u < 0.5 ? 1 : (X - r) / Math.max(1, b - r) > 0.55 ? 1 : 2; P.put(X, Y, C[Math.max(0, k - dim)]);
    }
  }
}
// Simon's: a dark sheet that breaks into them, a row behind and a row before
function xfEdge(W, t, o) {
  const P = XFP, C = Duo.ramp(o.mir ? XF_VIOM : XF_VIO), n = Math.abs(W.x1 - W.x0), dir = W.x1 > W.x0 ? 1 : -1, f = W.f || 1, from = o.from || 0, to = o.to == null ? 1 : o.to, up = o.mir ? 1 : -1, sl = W.slide || 0, sq = o.mir ? 0.62 : 1;
  const s0 = W.sc(W.y0), s1 = W.sc(W.y1), flat = Math.abs(s1 - s0) < 0.01, L = Math.hypot((W.x1 - 320) / s1 - (W.x0 - 320) / s0, flat ? 0 : 150 / s1 - 150 / s0) * f, gap = 11, N = Math.ceil(L / gap), i0 = flat ? Math.floor(((dir > 0 ? W.x0 : W.x1) - 320 + sl) / s0 * f / gap) - 1 : 0, back = W.lean == null ? 0 : W.lean;
  for (let l = 0; l < 3; l++) { if (l === 1) {          // the sheet itself, between the two rows
      for (let i = Math.ceil(from * n); i <= to * n; i++) { const x = Math.round(W.x0 + dir * i); if (x < P.x0 - 8 || x >= P.x1 - 8) continue; const k = i / n, yb = Math.round(lerp(W.y0, W.y1, k)), sc = W.sc(yb), hh = o.h(k); if (hh <= 0.02) continue; const s = ((x - 320) + sl) / sc * f + W.seed * 37, top = W.H * hh * sc * sq * (0.1 + 0.46 * Duo.nz(s * 0.06, t * 1.4) ** 1.5);
        for (let v = 0; v <= top; v++) { const y = yb + up * v + (o.mir ? 1 : 0); if (o.mir && xfGap(x, y, t)) continue; const w = v / sc * f, m = Duo.nz(s * 0.07, w * 0.03 - t * 2.4); P.put(x, y, C[v > top - 1.5 ? 3 : v < 1.5 ? 3 : m > 0.62 ? 2 : m > 0.34 ? 1 : 0]); } } continue; }
    for (let j = 0; j <= N + 2; j++) {
      const i = i0 + (dir > 0 || !flat ? j : N + 2 - j), h1 = clamp(hash2(i, l, W.seed + 5) * 0.62 + 0.75 * (Duo.nz(i * 0.42 + W.seed * 3, l) - 0.28), 0, 1), h2 = hash2(i, l, W.seed + 6), h3 = hash2(i, l, W.seed + 7); let x, y, sc, k;
      if (flat) { sc = s0; x = (i + h2 * 0.7) * gap * sc / f + 320 - sl; k = (x - W.x0) / (W.x1 - W.x0); y = W.y0; } else { const q = (j + h2 * 0.7) / N; if (q > 1) continue; sc = 1 / lerp(1 / s0, 1 / s1, q); k = (sc - s0) / (s1 - s0); x = lerp(W.x0, W.x1, k); y = lerp(W.y0, W.y1, k); }
      if (k < from || k > to) continue; const hh = o.h(k); if (hh <= 0.02) continue; const h = W.H * hh * sc * sq * (l ? 0.22 + 0.44 * h1 : 0.46 + 0.8 * h1 * h1) * (0.8 + 0.42 * Duo.nz(i * 5.3 + l * 9, t * 3)); if (h < 3) continue;
      const tw = Math.max(1.2, (l ? 4 + 3.6 * h3 : 6 + 5 * h3) * sc / Math.sqrt(f) * clamp(hh * 2.4, 0.4, 1)), ln = back + (h3 - 0.5) * 0.46 + 0.1 * Math.sin(t * 4 + i); xfTongue(C, x, y, h, tw, ln, t, i * 2.3, { mir: o.mir, dim: 0, soft: l || h < 16 });
      if (!l && !o.mir && h > 13) { const c = (t * 1.9 + h2 * 7 + i * 0.37) % 1, u = 1.02 + c * 0.5; xfTongue(C, x + ln * h * u ** 1.8 + Math.sin(u * 4.2 - t * 8 + i * 2.3) * (tw * 0.5 + h * 0.035) * u, y - h * u + 2, h * 0.24 * (1 - c), tw * 0.42 * (1 - 0.5 * c), ln * 1.4, t, i, { soft: true }); }          // a lick of it torn off the top, going out as it rises
    }
  }
}

// ---------------------------------------------------------------- water
// something heavy going into it at (x, y) d seconds ago: a crown of it, back and front, and what flies off
function xfCrown(x, y, d, size, seed, part, hi = 1) {
  const life = 0.4 + size * 0.0052, k = d / life; if (d < 0 || d > life + 0.5) return; const C = Duo.ramp(XF_WAT), G = { x, y, rx: size, ry: size * 0.32, spike: size > 60 ? 0 : Math.PI / (12 + size * 0.2), round: 1, lean: size > 60 ? 0.42 : 0.6 }, r = 0.45 + 0.75 * (1 - Math.exp(-d * 7)), H = size * 1.05 * hi * 4 * k * (1 - k); if (k < 1 && part !== 1) xfSheet(-Math.PI, 0, r, H * 0.9, d * 3, seed, null, null, G); if (k < 1 && part !== -1) xfSheet(0, Math.PI, r, H, d * 3, seed + 4, null, null, G); if (part === -1) return;
  for (let i = 0; i < size * 0.7; i++) { const a = hash2(i, seed, 5) * TAU, v = size * (1.8 + 3 * hash2(i, seed, 6)), u = d * v - 230 * d * d; if (u < 0) continue; const X = Math.round(x + Math.cos(a) * size * (0.5 + d * 2.4)), Y = Math.round(y + Math.sin(a) * size * 0.4 * d - u), s = hash2(i, seed, 7) > 0.66 ? 2 : 1; for (let b = 0; b <= s; b++) for (let c = 0; c < s; c++) P_(X + c, Y + b, C[b ? 3 : 5]); }
}
const P_ = (x, y, c) => XFP.put(x, y, c);
// where a skid throws some up ahead of it: [when, who, which way, how big]
const XF_SKIDS = [[XF.skid, 'actor', -1, 21], [XF.skid, 'partner', 1, 21], [XF.down, 'partner', -1, 22], [8.88, 'actor', 1, 20], [XF.stop - 0.14, 'actor', -1, 20], [XF.stop - 0.14, 'partner', 1, 20]];
// drops hanging in the air: lit by his fire on one side and by the other's on the other
function xfDrop(x, y, r, side) {
  const V = Duo.ramp(XF_VIO), F = Duo.ramp(XF_FIRE), W = Duo.ramp(XF_WAT); x = Math.round(x); y = Math.round(y); if (r < 1.2) { P_(x, y, (side < 0 ? F : V)[5]); if (r > 0.8) P_(x, y + 1, W[3]); return; }
  const n = Math.ceil(r * 1.3); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j * (j < 0 ? 0.72 : 1)) / r; if (d > 1) continue; const l = (i * -0.5 - j * 0.7) / r; P_(x + i, y + j, d > 0.7 && r > 1.6 ? (side < 0 ? F : V)[l > 0.1 ? 4 : 2] : W[l > 0.25 ? 3 : l > -0.3 ? 2 : 1]); }
  P_(x - Math.round(r * 0.4), y - Math.round(r * 0.45), W[5]); if (r > 2.4) P_(x - Math.round(r * 0.4) + 1, y - Math.round(r * 0.45), W[5]);
}
// a first go at the big ones where nobody sees it, so the first frame of a shot isn't slow
function xfWarm(k) { const W = { x0: 600, y0: 268, x1: 40, y1: 268, H: 120, sc: () => 1.15, seed: 3 }; XFP.open(-8, 60, AW + 8, 340); if (k) xfCrown(320, 280, 0.2, 60, 1); else { xfFire(W, 1, { h: () => 0.8 }); xfEdge(W, 1, { h: () => 0.8 }); } }
// one of the two upside down in the lake under his feet
function xfMirror(q, T, S, who, col, o = {}) {
  const v = View.of(S.a[who]); if (!v || !v.st || !v.st.w || v.alpha === 0) return; const p = Duo.at(S, who, T); if (!p) return; const st = v.st, c = Duo.tinted(st, col), k = st.sc || 1, y0 = Math.round(p.y + 1 + (p.up || 0) * 0.62), f = Math.floor(T * 12);
  q.save(); q.imageSmoothingEnabled = false; const h = Math.round(st.h * k * 0.72); for (let j = 0; j < h; j++) { const y = y0 + j, src = Math.floor(st.h - 1 - j / 0.72 / k); if (src < 0) break; if ((y + f) % 5 === 0) continue; const dx = Math.round(Math.sin(y * 0.8 + T * 7) * (0.6 + j * 0.03)); q.save(); q.translate(Math.round(p.x) + dx, y); if (p.flip) q.scale(-1, 1); q.drawImage(c, 0, src, st.w, 1, st.ox, 0, st.w * k, 1); q.restore(); } q.restore();
}

// ---------------------------------------------------------------- the opening: the moon, and then the moon in two
const XFM = { y: 178, r: 78, hz: 238, a: -1.02 };
const XF_SKY = ['#05040f', '#090818', '#0f0c26', '#181338', '#241c50', '#352a6c'];
const XF_MO = ['#2c2258', '#43387e', '#5f519e', '#7f70bc', '#a99cd8', '#d6cef0'], XF_MR = ['#3a1020', '#6e1c22', '#a63420', '#d85c24', '#f79240', '#ffd38c'], XF_MV = ['#1c0a4a', '#38188a', '#5a30b8', '#7e52dc', '#a880f6', '#dac8ff'];
function xfNight() {
  return Duo.still('xfNight', AW + 16, AH + 16, (put, D, W, H) => { const R = Duo.ramp(XF_SKY); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, Duo.tone(R, clamp((y - 20) / 236, 0, 0.99) ** 1.5, x, y, 0.9)); for (let i = 0; i < 170; i++) { const b = hash2(i, 4, 71); put(hash2(i, 5, 71) * W, hash2(i, 6, 71) * 226, Duo.hex(b > 0.8 ? '#cfc8ff' : b > 0.4 ? '#7a72b4' : '#4a4480')); } });
}
// the far shore in front of the moon: hills, pines, what's left of the hall
function xfShore() {
  return Duo.still('xfShore', AW + 16, 70, (put, D, W, H) => { const M = Duo.ramp(['#0b0820', '#120e2e', '#1b1546', '#291f60', '#3a2c80']), c = Duo.hex('#0b0820'), r = Duo.hex('#4a3a98'); for (let x = 0; x < W; x++) { let h = 7 + 9 * Duo.fbm(x * 0.012, 5); for (let i = -2; i <= 2; i++) { const cell = Math.floor(x / 9) + i, px = cell * 9 + 9 * hash2(cell, 1, 72), ph = 8 + 22 * hash2(cell, 2, 72) ** 1.4, pw = 2.5 + ph * 0.2, d = Math.abs(x - px); if (d < pw) h = Math.max(h, 9 + ph * (1 - d / pw) - (Math.floor(d * 1.4) % 2) * 1.5); } for (let y = Math.round(H - 1 - h); y < H; y++) put(x, y, y > H - 3 ? r : Duo.tone(M, clamp((y - H + 34) / 34, 0, 0.99) ** 1.5, x, y, 0.8)); }
    for (const [px, h] of [[150, 46], [172, 58], [194, 40], [470, 52], [493, 34]]) for (let y = H - h; y < H; y++) for (let x = -4; x <= 4; x++) { if (y < H - h + 4 ? hash2(x, y, 73) < 0.3 : Math.abs(x) > (y > H - h + 7 ? 3 : 4)) continue; put(px + x, y, x === (px < 320 ? 3 : -3) ? Duo.hex('#4a3c80') : c); } });
}
let xfFaceMap = null;
function xfFace() {
  if (xfFaceMap) return xfFaceMap; const R0 = XFM.r + 2, W = R0 * 2 + 1, A = new Float32Array(W * W); for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) { const r = Math.hypot(x, y); if (r > XFM.r) { A[(y + R0) * W + x + R0] = -1; continue; }
    let v = 0.72 + (Duo.fbm(x * 0.026 + 4, y * 0.026 + 9) - 0.5) * 1.15 - 0.34 * (r / XFM.r) ** 5 - x * 0.0011; for (let i = 0; i < 7; i++) { const a = hash2(i, 1, 74) * TAU, k = XFM.r * 0.82 * Math.sqrt(hash2(i, 2, 74)), R = 5 + 11 * hash2(i, 3, 74), c = Math.hypot(x - Math.cos(a) * k, y - Math.sin(a) * k) / R; if (c < 1) v += c > 0.78 ? (x - Math.cos(a) * k + y - Math.sin(a) * k > 0 ? 0.16 : -0.1) : -0.13; } A[(y + R0) * W + x + R0] = clamp(v, 0, 0.99) * 0.88; }
  return xfFaceMap = { A, W, R0 };
}
function xfMoon(q, T, S) {
  const cx = S.mem.sx, M = XFM, d = T - XF.touch, ca = Math.cos(M.a), sa = Math.sin(M.a), sl = d > 0 ? 8 * (1 - Math.exp(-d * 5)) + d * 1.4 : 0, g = d > 0 ? 2.5 + 3 * (1 - Math.exp(-d * 6)) : 0, wash = d > 0 ? d * 420 : -1, F = xfFace(), A = Duo.ramp(XF_MO), B = Duo.ramp(XF_MR), V = Duo.ramp(XF_MV), py = 228;
  // where on the moon (or off it) a point is: 0 for none, else its colour
  const at = (X, Y) => { const e = (X - cx) * -sa + (Y - py) * ca, s = e > 0 ? 1 : -1; if (Math.abs(e) < g) return 0; const x = X - s * (ca * sl - sa * g) - cx, y = Y - s * (sa * sl + ca * g) - M.y, xi = Math.round(x) + F.R0, yi = Math.round(y) + F.R0; if (xi < 0 || yi < 0 || xi >= F.W || yi >= F.W) return 0; const v = F.A[yi * F.W + xi]; if (v < 0) return 0;
    return Duo.tone(Math.abs(e) < wash ? (s > 0 ? B : V) : A, v, X, Y, 0.3); };
  q.drawImage(xfNight(), -8, -8); const still = d > 1.2 || d < 0;
  Duo.cel(q, 'xfMoon', still ? (d < 0 ? 0 : 1) : 2 + T, 24, cx - 110, 76, 220, M.hz - 74, (X, Y) => at(X, Y));
  q.drawImage(xfShore(), -8, M.hz - 69);
  // the lake: the shore and the moon again, broken up
  const R = Duo.ramp(XF_ICE); Duo.cel(q, 'xfLake0', T, 12, -8, M.hz, AW + 16, 122, (X, Y, t) => { const e = Y - M.hz, wv = Math.round((Duo.nz(X * 0.02 + 5, Y * 0.5 + t * 1.3) - 0.5) * (4 + e * 0.34)), y = M.hz - e * 1.5; if (e < 1) return R[4]; if (!xfGap(X, Y, t * 0.7)) { const c = at(X + wv, y); if (c && e > 5) return c; } const n = Duo.nz(X * 0.012, Y * 0.42 + t * 0.4); return R[clamp(Math.floor(3.3 - e * 0.04 + (n - 0.5) * 3.4), 0, 5)]; });
  if (d > 0 && d < 0.12) { const w = d < 0.05 ? 4.6 : 2.4, L = 190, e = (k, j) => [cx + ca * k - sa * j, py + sa * k + ca * j]; Duo.poly(q, [e(-40, 0), e(40, -w * 0.7), e(L * 0.6, -w), e(L, 0), e(L * 0.6, w), e(40, w * 0.7)], '#fff0bc'); Duo.poly(q, [e(-20, 0), e(L * 0.55, -w * 0.4), e(L * 0.94, 0), e(L * 0.55, w * 0.4)], '#ffffff'); }
}

// ---------------------------------------------------------------- the two runs across the lake
function xfChase(q, T, S, who) {
  const or = who === 'actor', dir = or ? -1 : 1, T0 = or ? XF.run : XF.skate, cam = dir * 560 * (T - T0), hz = 196;
  { const bw = Stage.bg.width, x0 = Math.round(10 - dir * 150 * (T - T0)) - Stage.M; for (let k = -2; k <= 2; k++) { const x = x0 + k * bw; if (x > AW + 8 || x + bw < -8) continue; q.save(); if (k & 1) { q.translate(2 * x + bw, 0); q.scale(-1, 1); } q.drawImage(Stage.bg, 0, Stage.M - 8, bw, 206, x, -8, bw, 206); q.restore(); } }          // (the shore again, the other way round, where it ends: it goes past fast)
  const R = Duo.ramp(XF_ICE), L = Duo.ramp(or ? XF_FIREM : XF_VIOM), b = Duo.blade(S, who, T), y0 = 268, tip = b ? b[1][0] : 320;
  Duo.cel(q, 'xfWater', T, 24, -8, hz, AW + 16, 164, null, { ph: 0.25, paint: (g, t) => { XFP.open(-8, hz, AW + 8, hz + 164); const sl = dir * 560 * (t - T0);          // two pixels at a time, it's all long streaks
    for (let Y = hz; Y < 352; Y++) { const sc = (Y - hz + 8) / 80, ly = Math.max(0, 1 - Math.abs(Y - y0) / 64), top = Y < hz + 4 ? 2 : 0; for (let X = -8; X < AW + 8; X += 2) { const w = (X - 320 + sl) / sc, n = Duo.nz(w * 0.011, Y * 0.61) * 0.7 + Duo.nz(w * 0.03, Y * 0.33 + 20) * 0.3, e = (tip - X) * dir, lit = e > -40 ? ly * Math.min(1, (e + 40) / 90) : 0, c = lit > 0.16 && n + lit * 0.34 > 0.72 ? L[clamp(Math.floor(1 + lit * 3.4 + (n - 0.5) * 2), 1, 4)] : R[clamp(Math.floor(1.4 + (n - 0.5) * 5.2 + top), 0, 5)]; P_(X, Y, c); P_(X + 1, Y, c); } } XFP.close(g); } });
  const W = { x0: tip - dir * 6, y0, x1: tip - dir * 560, y1: y0, H: or ? 122 : 128, sc: () => 1.15, seed: or ? 3 : 8, slide: cam, lean: or ? 0 : -0.16 }, h = k => { const d = k * 554; return Math.min(1, d / 26) * (0.16 + 0.84 * (1 - Math.exp(-d / 78))) * (1 + 0.12 * Math.sin(k * 21)); }, f = or ? xfFire : xfEdge;
  if (T > T0 + 0.012) Duo.cel(q, 'xfWall' + who, T, 24, -8, 60, AW + 16, 290, null, { paint: (g, t) => { const c = dir * 560 * (t - T0); XFP.open(-8, 60, AW + 8, 340); f(Object.assign({}, W, { slide: c }), t, { h, mir: true, dim: 1 }); XFP.close(g); XFP.open(-8, 60, AW + 8, 340); f(Object.assign({}, W, { slide: c }), t, { h }); XFP.close(g); } });
}
// what his point throws up out of the water, in front of the wall
function xfWake(q, T, S, who) {
  const or = who === 'actor', dir = or ? -1 : 1, b = Duo.blade(S, who, T); if (!b) return; const tip = b[1][0], y = 272, C = Duo.ramp(XF_WAT);
  Duo.cel(q, 'xfWake' + who, T, 30, tip - 260, 190, 520, 140, null, { ph: 0.5, paint: g => {
  XFP.open(tip - 260, 190, tip + 260, 330);
  // one sheet of it, cut up at the point and falling back the way he came: what's gone by is further through its fall
  const T0 = or ? XF.run : XF.skate, L = Math.min(236, 60 + 560 * (T - T0)), B = Duo.ramp(or ? XF_FIREM : XF_VIOM); for (const [l, dy, hi] of [[0, -3, 1], [1, 3, 0.72]]) for (let i = 0; i < L; i++) { const w = i - 560 * (T - T0) + 4000, lf = 150 + 130 * Duo.nz(w * 0.013 + l * 40, 5), u = i / lf; if (u >= 1) continue; const h = hi * (7 + 24 * Duo.nz(w * 0.05 + l * 31, 2) ** 1.4 + 34 * Duo.nz(w * 0.21, 8 + l) ** 2.2) * 4 * (u * 0.94 + 0.04) * (1 - u) * Math.min(1, (L - i) / 26), N = Math.round(h); if (N < 1) continue; const fm = 2 + 9 * Duo.nz(w * 0.19 + 7, 4 + l) ** 1.5 * Math.min(1, h / 14);
    for (let v = 0; v <= N; v++) { const k = v / h, st = Duo.nz(w * 0.27 + k * 1.2 + l * 9, v * 0.045 - T * 2.5), X = Math.round(tip - dir * (i + 6 - h * 0.34 * k * k)), Y = y + dy - v; if (Duo.nz(w * 0.24 + 60, v * 0.11 + 3) < (0.1 + u) * (0.28 + 0.7 * k) - 0.06) continue; const c = N - v < fm ? C[N - v < 2 ? 5 : 4] : st > 0.63 && k < 0.7 ? B[clamp(Math.floor(2 + (st - 0.5) * 7), 2, 5)] : C[clamp(Math.floor(1.7 + (st - 0.5) * 5 + k * 1.6), 1, 4)]; P_(X, Y, c); P_(X - dir, Y, c); } }
  for (let i = 0; i < 40; i++) { const u = (i / 40 + T * 2.3) % 1, sd = i * 3 + Math.floor(i / 40 + T * 2.3) * 17, x = tip - dir * (u * 190 * (0.6 + hash2(sd, 1, 76))), Y = y + 4 - (46 * (0.4 + hash2(sd, 2, 76)) * 4 * u * (1 - u)) + u * 12; P_(Math.round(x), Math.round(Y), C[5]); P_(Math.round(x), Math.round(Y) + 1, C[4]); if (sd % 3 === 0) { P_(Math.round(x) + 1, Math.round(Y), C[4]); P_(Math.round(x) + 1, Math.round(Y) + 1, C[3]); } }
  for (let i = 0; i < 220; i++) { const x = Math.round(tip - dir * i), n = Duo.nz((x + dir * 560 * T) * 0.09, 3); if (n > 0.34) { P_(x, y + 1, C[i < 90 ? 5 : 4]); if (n > 0.5) P_(x, y + 2, C[4]); if (n > 0.6) P_(x, y + 3, C[3]); } }
  XFP.close(g); } });
}

// ---------------------------------------------------------------- what every blow leaves
// A cut goes through whoever's hit, on Ash's slant or on Simon's, and on into the lake, where it stays burning. By the end of the rally the lake is full
// of them; as each of the two runs his line, the ones of his that he passes swing round and go into the wall behind him
// m.cuts: [when, 0 Ash's | 1 Simon's, x, y of the blow, slant, half its length, its line on the water: x, y, dx, dy, when it goes into the wall, where along it]
function xfCuts(S, J) {
  const m = S.mem, L = [], add = (t, who, k, big) => { const i = L.length, b = J.body(k, t + 0.01), an = (who ? 0.52 : -0.52) + (hash2(i, 1, 57) - 0.5) * 0.5, y = 226 + ((i * 47) % 78), sc = xfSc(y), x = clamp(b[0] + (hash2(i, 2, 57) - 0.5) * 70, 90, AW - 90), hl = (52 + 26 * hash2(i, 3, 57)) * sc * (big ? 1.3 : 1), sl = (who ? 1 : -1) * (0.12 + 0.3 * hash2(i, 4, 57)); L.push({ t, who, f: k, big, x: b[0], y: b[1], an, hl: big ? 128 : 84, X: x, Y: y, dx: hl, dy: hl * sl, i }); };
  // (each one goes through whoever that blow is for, see blows)
  XF.a.forEach((t, i) => add(t, 0, [0, 0, 1, 2, 1, 2, 0][i], false)); XF.s.forEach((t, i) => add(t, 1, [0, 0, 0, 1, 2][i], false)); add(XF.both, 0, 0, true); add(XF.both + 0.02, 1, 0, true); XF.thru.forEach((t, i) => i !== 1 && add(t, 0, i)); XF.spin.forEach((t, i) => i !== 1 && add(t, 1, 2 - i));
  const W = xfWalls(S); for (const c of L) { const w = c.who ? W.v : W.o, k = c.k = clamp((c.X - w.x0) / (w.x1 - w.x0), 0.06, 0.95); let t = XF.wide; while (t < XF.stop && xfAlong(t) < k + 0.02) t += 0.01; c.eat = t; } return L;
}
// one line on the water, seen as it is at time t: how far it's grown, how high it burns, where it's got to on its way into the wall
function xfLineAt(c, W, t) {
  const d = t - c.t - 0.05, u = t > c.eat ? Math.min(1, (t - c.eat) / 0.26) : 0; if (d < 0 || u >= 1) return null; const e = u * u, w = c.who ? W.v : W.o, k0 = clamp(c.k - 0.07, 0, 1), k1 = clamp(c.k + 0.07, 0, 1), on = k => [lerp(w.x0, w.x1, k), lerp(w.y0, w.y1, k)], a = on(k0), b = on(k1), s = w.x1 > w.x0 ? 1 : -1, P0 = [c.X - s * c.dx, c.Y - s * c.dy], P1 = [c.X + s * c.dx, c.Y + s * c.dy];
  return { W: { x0: lerp(P0[0], a[0], e), y0: lerp(P0[1], a[1], e), x1: lerp(P1[0], b[0], e), y1: lerp(P1[1], b[1], e), H: c.who ? 25 : 22, sc: xfSc, seed: 11 + c.i, f: 1.5, lean: -0.1 }, g: 1 - Math.exp(-d * 16), hi: (0.62 + 1.5 * Math.exp(-d * 6)) * (1 + 1.6 * e) };
}
function xfLines(q, T, S) {
  const L = S.mem.cuts, W = xfWalls(S); if (!L || T < L[0].t || T > XF.stop + 0.3) return; Duo.cel(q, 'xfLines', T, 15, 0, 190, AW, 140, null, { ph: 0.3, paint: (g, t) => { const V = L.map(c => [c, xfLineAt(c, W, t)]).filter(v => v[1]).sort((a, b) => a[0].Y - b[0].Y); for (const mir of [true, false]) { XFP.open(0, 190, AW, 330); for (const [c, l] of V) { const h = k => { const m = Math.abs(k - 0.5) * 2; return m > l.g ? 0 : l.hi * Math.min(1, (l.g + 0.02 - m) * 5) * (0.55 + 0.45 * (1 - m)); }; (c.who ? xfEdge : xfFire)(l.W, t + c.i, { h, mir, dim: mir ? 1 : 0 }); } XFP.close(g); } } });
}
// the lift the wall gets where one has just gone into it
const xfFed = (S, who, t, k) => { let h = 0; for (const c of S.mem.cuts || []) if (c.who === who) { const d = t - c.eat - 0.22; if (d > 0 && d < 0.8) h += 0.8 * Math.exp(-(((k - c.k) / 0.07) ** 2)) * Math.exp(-d * 5) * Math.min(1, d * 20); } return Math.min(1, h); };
// the cut in the air: Ash's a torn slab of fire, Simon's blades along one line. It opens from the middle out and is gone the same way
function xfGash(q, T, c, S) {
  const d = T - c.t; if (d < 0 || d > 0.36) return; if (!c.big) { const b = S.J.body(c.f, c.t + 0.01), e = S.J.body(c.f, Math.min(T, c.t + 0.14)); c = Object.assign({}, c, { x: c.x + (e[0] - b[0]) * 0.8, y: c.y + (e[1] - b[1]) * 0.8 }); }          // (it's in the one who was cut, so it goes along with them to begin with)
  const F = Duo.ramp(XF_FIRE), ex = Math.cos(c.an), ey = Math.sin(c.an), g = 1 - Math.exp(-d * 34), o = clamp((d - 0.1) / 0.26, 0, 1), L = c.hl * g, hole = c.hl * 0.95 * o * o, r = c.hl + 12;
  if (c.who) return Duo.cel(q, 'xfGash1' + c.i % 2, T, 24, c.x - r, c.y - r, r * 2, r * 2, null, { ph: 0.5, paint: G => { const k = c.hl / 84, at = (s, w) => [c.x + ex * s - ey * w, c.y + ey * s + ex * w]; for (const sg of [-1, 1]) { for (let i = 3; i >= 0; i--) for (const sd of [-1, 1]) { const j = hash2(i, sd + 2, 78 + c.i), s0 = (3 + i * 17) * g * k + hole, len = (46 - i * 7) * (0.7 + 0.6 * j) * g * k * (1 - 0.5 * o), off = len * (0.2 + 0.22 * j) * sd, w = (4.6 - i * 0.6) * (1 - 0.6 * o) * k; if (len < 5) continue; const a = at(sg * s0, 0), tip = at(sg * (s0 + len), off), b0 = at(sg * (s0 + len * 0.3), off * 0.3 + w), b1 = at(sg * (s0 + len * 0.3), off * 0.3 - w), hi = b0[1] < b1[1] ? b0 : b1, lo = hi === b0 ? b1 : b0; Duo.poly(G, [a, hi, tip, lo], XF_VIO[2]); Duo.poly(G, [a, hi, tip, at(sg * (s0 + len * 0.3), off * 0.3)], XF_VIO[4]); Duo.poly(G, [a, hi, tip, [hi[0], hi[1] + 1.8]], XF_VIO[6]); } const w = 5 * k * (1 - 0.6 * o), a = at(sg * hole, 0), z = at(sg * Math.max(L, hole + 6), 0); Duo.poly(G, [a, at(sg * lerp(hole, L, 0.3), w), z, at(sg * lerp(hole, L, 0.3), -w)], XF_VIO[5]); Duo.poly(G, [a, at(sg * lerp(hole, L, 0.3), w * 0.45), z, at(sg * lerp(hole, L, 0.3), -w * 0.45)], XF_VIO[6]); } } });
  Duo.cel(q, 'xfGash0' + c.i % 2, T, 24, c.x - r, c.y - r, r * 2, r * 2, (X, Y, t) => { const x = X + 0.5 - c.x, y = Y + 0.5 - c.y, s = x * ex + y * ey, a = Math.abs(s); if (a > L || a < hole) return 0; const v = -x * ey + y * ex, w = (3 + 11 * (1 - a / c.hl) + 5 * Math.exp(-a / 14)) * (1 - o * 0.5) * Math.min(1, (L - a) / 22 + 0.06) * (o ? clamp((a - hole) / 14, 0, 1) : 1) * (c.hl / 84) ** 0.6; if (Math.abs(v) > w * 1.5) return 0; const sd = s > 0 ? 1 : -1, n = Duo.nz(a * 0.07 - t * 9, v * 0.16 + sd * 9), z = 1.05 - (Math.abs(v) / w) ** 1.5 + (n - 0.5) * 1.3 - o * 0.3; return z > 0.1 ? F[clamp(Math.floor(z * 5.8), 0, 6)] : 0; });
}

// ---------------------------------------------------------------- the X on the lake, from where the fight is
const xfWalls = S => { const c = S.mem.cx, w = Math.min(170, AW - 26 - c); return S.mem.walls || (S.mem.walls = { o: { x0: c + 252, y0: 230, x1: c - 170, y1: 304, H: 96, sc: xfSc, seed: 3 }, v: { x0: c - 252, y0: 230, x1: c + w, y1: 230 + 74 * (252 + w) / 422, H: 108, sc: xfSc, seed: 8, f: 0.72, lean: -0.12 }, mid: XF_MID }); };
// how far along his line each of them is
const xfAlong = T => T < XF.cross ? lerp(0.02, XF_MID, (T - XF.wide) / (XF.cross - XF.wide)) : lerp(XF_MID, 1, easeOut(clamp((T - XF.cross) / (XF.stop - XF.cross), 0, 1)));
// how tall it is at k: it stands up behind him, settles while they wait, runs into the middle when it closes
function xfTall(T, k) {
  const e = xfAlong(T) - k; if (e < 0) return 0; const at = XF.wide + (k < XF_MID ? k / XF_MID * (XF.cross - XF.wide) : XF.cross - XF.wide + (k - XF_MID) * 0.3), d = T - at; let h = Math.min(1, d / 0.14) * (0.62 + 0.75 * Math.exp(-Math.max(0, d - 0.12) * 3.4)), m = Math.abs(k - XF_MID) / (k < XF_MID ? XF_MID : 1 - XF_MID); h *= Math.min(1, k * 8 + 0.05, (1 - k) * 9 + 0.12);
  if (T > XF.quiet) h *= 1 - 0.12 * smooth(clamp((T - XF.quiet) / 0.5, 0, 1)); if (T > XF.close) { const u = clamp((T - XF.close) / (XF.hit - XF.close), 0, 1), edge = 0.98 * (1 - u ** 1.5) + 0.05, wave = 0.9 * Math.min(1, u * 5) * Math.exp(-(((m - edge) / 0.13) ** 2)); h = h * (m > edge ? Math.max(0.2 * (1 - 0.7 * u), 1 - (m - edge) * 7) : 1 + 1.2 * u * Math.exp(-m * 3)) + h * wave; } return h;          // (each arm runs in along itself, high at the front, and burns on low where it's been)
}
const xfBurn = (T, k) => Math.max(0, Duo.nz(k * 13 + 4, 2 + T * 0.12) - 0.4) * 1.15 * (1 - 0.35 * (T - XF.after) / 2.2) * Math.min(1, k * 8, (1 - k) * 8);
function xfX(q, T, S, part, tall) {          // part: 'mir' in the water, 'far' behind them, 'near' in front
  const W = xfWalls(S), c = S.mem.cx, m = W.mid; Duo.cel(q, 'xfX' + part, T, 20, c - 290, part === 'mir' ? 226 : 40, 580, part === 'mir' ? 126 : 300, null, { ph: part === 'far' ? 0.5 : 0, paint: (g, t) => {
    const run = (f, w, o) => { const who = w === W.o ? 0 : 1; f(w, t, Object.assign({ h: k => { const h = tall(t, k); return h > 0 ? h + xfFed(S, who, t, k) * Math.min(1, h * 3) : 0; } }, o)); }; XFP.open(c - 290, part === 'mir' ? 226 : 40, c + 290, 356);
    if (part === 'mir') { run(xfFire, W.o, { mir: true, dim: 1 }); run(xfEdge, W.v, { mir: true }); } else if (part === 'far') { run(xfFire, W.o, { to: m }); run(xfEdge, W.v, { to: m }); } else { run(xfFire, W.o, { from: m }); run(xfEdge, W.v, { from: m }); }
    XFP.close(g); } });
}
// where they cross it burns white
function xfHeart(q, T, x, y, h, w, name = 'xfHeart') {
  if (h < 4) return; const F = Duo.ramp(XF_FIRE), V = Duo.ramp(XF_VIO); Duo.cel(q, name, T, 24, x - w * 2, y - h * 1.3, w * 4, h * 1.3 + 6, (X, Y, t) => { const v = y - Y; if (v < 0) return Math.hypot((X - x) / w, (Y - y) / 5) < 1 ? F[6] : 0; const u = v / h, c = x + Math.sin(v * 0.07 - t * 11) * w * 0.25 * u, W = w * (0.9 - 0.62 * u) * (0.72 + 0.6 * Duo.nz(v * 0.07 + (X > c ? 40 : 0), t * 7 + v * 0.02)), e = Math.abs(X + 0.5 - c) / W; if (e > 1 || u > 0.7 + 0.5 * Duo.nz(X * 0.12, t * 5 + v * 0.03)) return 0; const R = X < c ? F : V; return e < 0.46 - u * 0.3 ? F[6] : R[e < 0.66 - u * 0.22 ? 5 : e < 0.84 ? 4 : 2]; });
}

// ---------------------------------------------------------------- swords
// Ash's, turning end over end with his fire round it
function xfFlying(q, T, x, y, an, flip) {
  const F = Duo.ramp(XF_FIRE), r = 34, s1 = flip ? -1 : 1; Duo.cel(q, 'xfFly', T, 30, x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8, (X, Y, t) => { const dx = X + 0.5 - x, dy = Y + 0.5 - y, p = Math.hypot(dx, dy); if (p > r + 2 || p < 5) return 0; let a = (an - Math.atan2(dy, dx) * 1) * s1; a = ((a % TAU) + TAU) % TAU; const b = a / 4.4; if (b > 1) return 0; const z = 1 - b - (p < r * 0.6 ? (0.6 - p / r) * 1.1 : 0) + (Duo.nz(a * 2.2 + 5, p * 0.16 - t * 5) - 0.5) * 0.7 - (p > r - 3 ? 0.2 : 0); return z < 0.12 ? 0 : F[clamp(Math.floor(z * 6.4), 0, 6)]; });
  xfSteel(q, x, y, an, 27);
}
function xfSteel(q, x, y, an, L) {
  const c = Math.cos(an), s = Math.sin(an), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v]; Duo.poly(q, [pt(-L * 0.34, -3.4), pt(L * 0.72, -3.2), pt(L * 0.96, 0), pt(L * 0.72, 3.4), pt(-L * 0.34, 3.4)], '#1a0c18'); Duo.poly(q, [pt(-L * 0.62, -1.5), pt(-L * 0.3, -1.5), pt(-L * 0.3, 1.5), pt(-L * 0.62, 1.5)], '#4a2a1c');
  Duo.poly(q, [pt(-L * 0.26, -2.3), pt(L * 0.7, -2.1), pt(L * 0.9, 0), pt(-L * 0.26, 0)], '#ffffff'); Duo.poly(q, [pt(-L * 0.26, 0), pt(L * 0.9, 0), pt(L * 0.7, 2.3), pt(-L * 0.26, 2.3)], '#a8a4c4'); Duo.poly(q, [pt(-L * 0.32, -5.5), pt(-L * 0.22, -5.5), pt(-L * 0.22, 5.5), pt(-L * 0.32, 5.5)], '#e0a23a');
}
// Simon with one in each hand: a wheel, half of it Ash's fire and half his own
// len: how much of the way round behind them the two of them reach. He stays in sight in the middle of it
function xfWheel(q, T, x, y, r, dir, len = 1) {
  const F = Duo.ramp(XF_FIRE), V = Duo.ramp(XF_VIO); Duo.cel(q, 'xfWheel', T, 30, x - r - 8, y - r - 8, r * 2 + 16, r * 2 + 16, (X, Y, t) => {
    const dx = X + 0.5 - x, dy = (Y + 0.5 - y) * 1.08, p = Math.hypot(dx, dy); if (p > r + 7 || p < 9) return 0; let a = Math.atan2(dy, dx) * dir - t * 23 - p * 0.026; a = ((-a % TAU) + TAU) % TAU; const arm = a < Math.PI ? 0 : 1, b = (a % Math.PI) / Math.PI / len; if (b > 1) return 0; const ed = r * (1 + 0.16 * (Duo.nz(a * 2.6, t * 6) - 0.5)) - b * r * 0.2; if (p > ed) return 0;
    const n = arm ? (Duo.nz(p * 0.46 + 40 - b * 2, a * 0.9) - 0.5) * 1.7 : Duo.nz(a * 2.4 + 3, p * 0.13 - t * 3) - 0.5, z = 1 - b * 1.05 - (p < r * 0.6 ? (0.6 - p / r) * 2.6 : 0) + n * 0.6; if (z < 0.14) return 0; if (arm) { const e = ed - p; return V[b < 0.05 && z > 0.5 ? 6 : e < 1.6 && b < 0.7 ? 5 : clamp(Math.floor(z * 5.6), 1, 5)]; } return F[clamp(Math.floor(z * 6.8), 0, 6)]; });
}

// ---------------------------------------------------------------- the blow
// the X it leaves in the air: Ash's arm a torn slab of fire, Simon's a burst of blades along one line
function xfBig(q, T, cx, cy, d) {
  const F = Duo.ramp(XF_FIRE), g = 1 - Math.exp(-d * 26), out = clamp((d - 0.24) / 0.34, 0, 1), ex = 0.9, ey = 0.436, V = XF_VIO;
  Duo.cel(q, 'xfBigV', T, 24, -8, 34, AW + 16, 292, null, { ph: 0.5, paint: (G, t) => {
    const at = (s, w) => [cx + ex * s - ey * w, cy + ey * s + ex * w], f = Math.floor(t * 24), blade = (sg, sd, s0, len, off, w) => { const up = sg * sd > 0 ? 1 : -1, a = at(sg * s0, 0), tip = at(sg * (s0 + len), sd * off), b0 = at(sg * (s0 + len * 0.3), sd * (off * 0.3 + w)), b1 = at(sg * (s0 + len * 0.3), sd * (off * 0.3 - w)), m = at(sg * (s0 + len * 0.24), sd * off * 0.24), hi = b0[1] < b1[1] ? b0 : b1, lo = hi === b0 ? b1 : b0; Duo.poly(G, [a, hi, tip, m], V[4]); Duo.poly(G, [a, m, tip, lo], V[up > 0 ? 1 : 2]); const e = p => [p[0], p[1] + 2.6]; Duo.poly(G, [a, hi, tip, e(hi)], V[6]); };
    for (const sg of [-1, 1]) { for (let i = 7; i >= 0; i--) for (const sd of [-1, 1]) { const j = hash2(i, sd + 2, 78), s0 = (8 + i * 44 + 16 * j) * g + out * out * 330, len = (150 - i * 9) * (0.7 + 0.5 * j) * (0.94 + 0.12 * hash2(f, i, 79)) * g; blade(sg, sd, s0, len, len * (0.16 + 0.2 * j), (13 - i * 0.9) * (1 - 0.5 * out)); } blade(sg, sg, out * out * 330, 400 * g, 0, 22 * (1 - 0.5 * out)); }
  } });
  Duo.cel(q, 'xfBig', T, 24, -8, 34, AW + 16, 292, null, { paint: (G, t) => {
    XFP.open(-8, 34, AW + 8, 326); const L = 430 * g, hole = out * out * 300;
    for (let X = -8; X < AW + 8; X++) { const x = X - cx, ym = -x * ey / ex; for (let y = Math.round(ym - 62); y <= ym + 62; y++) {
      const s1 = x * ex - y * ey, d1 = x * ey + y * ex, a1 = Math.abs(s1); if (a1 >= L || a1 < hole) continue; const w = (6 + 30 * (1 - a1 / 430) + 16 * Math.exp(-a1 / 50)) * (1 - out * 0.5) * Math.min(1, (L - a1) / 90 + 0.05) * (out ? clamp((a1 - hole) / 50, 0, 1) : 1); if (Math.abs(d1) > w * 1.5) continue;
      const sd = s1 > 0 ? 1 : -1, n = Duo.nz(a1 * 0.028 - t * 9, d1 * 0.07 + sd * 9) * 0.65 + Duo.nz(a1 * 0.075 - t * 15, d1 * 0.17 + 40) * 0.35, z = 1.02 - (Math.abs(d1) / w) ** 1.5 + (n - 0.5) * 1.5 - out * 0.35; if (z > 0.1) XFP.put(X, cy + y, F[clamp(Math.floor(z * 5.6), 0, 6)]);
    } }
    if (out < 0.3) { const R = 40 * (1 - out * 1.6) + 1; for (let y = -40; y <= 40; y++) for (let x = -58; x <= 58; x++) { const m = Math.hypot(x, y * 1.5) / R + 0.9 * (Duo.nz((cx + x) * 0.08, (cy + y) * 0.08 + t * 6) - 0.5); if (m < 1) XFP.put(cx + x, cy + y, F[m < 0.5 ? 6 : m < 0.8 ? 5 : 4]); } }
    XFP.close(G);
  } });
}

// ---------------------------------------------------------------- from the hill above the lake
const XFL = { x: 326, y: 206, rx: 252, ry: 88 }, xfLsc = y => 0.36 + (y - 118) * 0.0032;
function xfPine(put, x, y, h, C, side) {
  const n = Math.round(h); for (let j = 0; j <= n; j++) { const u = j / n, st = Math.max(3, n * 0.17), tier = (j % st) / st, w = h * 0.31 * (0.08 + u * 0.92) * (0.66 + 0.42 * tier) + 0.4; for (let i = -Math.ceil(w); i <= w; i++) { const e = i * side / w; put(Math.round(x + i), Math.round(y - n + j), C[e > 1 - 1.6 / Math.max(2, w) && tier < 0.8 ? 3 : e > 0.05 && tier < 0.72 ? 2 : tier > 0.8 || e < -0.55 ? 0 : 1]); } }
  for (let j = 0; j < h * 0.09; j++) put(Math.round(x), Math.round(y + 1 + j), C[0]);
}
const xfBank = (a, k = 1) => { const n = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7 + 2) + 0.03 * Math.sin(a * 13); return [XFL.x + Math.cos(a) * XFL.rx * n * k, XFL.y + Math.sin(a) * XFL.ry * n * k]; };
const xfIn = (x, y) => { const a = Math.atan2((y - XFL.y) / XFL.ry, (x - XFL.x) / XFL.rx), n = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7 + 2) + 0.03 * Math.sin(a * 13); return Math.hypot((x - XFL.x) / XFL.rx, (y - XFL.y) / XFL.ry) / n; };
let xfInMap = null;
const xfInAt = (x, y) => { if (!xfInMap) { xfInMap = new Float32Array(660 * 240); for (let j = 0; j < 240; j++) for (let i = 0; i < 660; i++) xfInMap[j * 660 + i] = xfIn(i - 8, j + 94); } const i = x + 8, j = y - 94; return i < 0 || j < 0 || i >= 660 || j >= 240 ? 9 : xfInMap[j * 660 + i]; };
// lit: with the light of the fire on the trees
const XF_HILL = {};
function xfHill(lit, step) {          // step: just the next bit of it, ahead of time
  const o = XF_HILL[lit] || (XF_HILL[lit] = (() => { const c = document.createElement('canvas'), W = c.width = AW + 16, H = c.height = AH + 16, g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer); return { c, g, im, it: xfHillPaint(lit, (x, y, k) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) D[y * W + x] = k; }) }; })());
  while (o.it) { if (o.it.next().done) { o.g.putImageData(o.im, 0, 0); o.it = o.im = null; } else if (step) return; } return o.c;
}
function* xfHillPaint(lit, put0) {
  const put = (x, y, c) => put0(x + 8, y + 8, c), SK = Duo.ramp(['#04030e', '#080718', '#0f0c28', '#1a153e', '#2a2258']), I = Duo.ramp(lit ? ['#0a0a24', '#121238', '#1c1a50', '#2c2466', '#483280'] : ['#070a1c', '#0b1028', '#10173a', '#182250', '#26346c']);
  for (let y = -8; y < 100; y++) for (let x = -8; x < AW + 8; x++) put(x, y, Duo.tone(SK, clamp((y - 20) / 80, 0, 0.99), x + 8, y + 8, 0.9)); yield;
  for (let i = 0; i < 90; i++) put(Math.round(hash2(i, 1, 81) * 650 - 6), Math.round(40 + hash2(i, 2, 81) * 40), Duo.hex(hash2(i, 3, 81) > 0.7 ? '#cfc8ff' : '#6a62a4'));
  // two rows of mountains, snow on the side the moon is
  for (let l = 0; l < 2; l++) for (let x = -8; x < AW + 8; x++) { const f = v => (l ? 88 : 80) - (l ? 13 : 26) * (0.35 + Math.abs(((v * (l ? 0.0113 : 0.0071) + l * 0.4) % 1) * 2 - 1)) - 8 * Duo.fbm(v * 0.05, l + 3), h = f(x), sl = f(x + 3) - h; for (let y = Math.round(h); y < 110; y++) put(x, y, Duo.hex(l ? (y - h < 2 ? '#2a2456' : '#121030') : y - h < 5 + 6 * Duo.nz(x * 0.2, 4) && sl > -0.4 ? '#6a62a4' : sl > 0 ? '#2a2456' : '#1c1842')); }
  // the ground and the lake
  yield; for (let y = 98; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) { if (x === -8 && y % 50 === 0) yield; const e = xfInAt(x, y); if (e < 1) { const n = Duo.nz(x * 0.02, y * 0.36 + 3); put(x, y, I[clamp(Math.floor(1.2 + (n - 0.5) * 3 + (1 - e) * (lit ? 1.4 : 0.4) + (e > 0.965 ? 2.4 : 0)), 0, 4)]); } else put(x, y, Duo.hex(e < 1.03 && Duo.nz(x * 0.09, y * 0.2) > 0.42 ? (lit ? '#5a4478' : '#2a2c58') : '#06060f')); }
  // the trees, back to front
  const L = []; for (let i = 0; i < 1150; i++) { const u = hash2(i, 1, 82), y = 100 + 250 * u ** 1.25, x = hash2(i, 2, 82) * 672 - 16; if (xfIn(x, y - 2) < 1.05 + 0.02 * u) continue; const near = Math.min(1, (y - 100) / 200); L.push([x, y, (11 + 34 * near ** 1.35) * (0.75 + 0.5 * hash2(i, 3, 82)), i]); } L.sort((a, b) => a[1] - b[1]);
  const cold = Duo.ramp(['#05060f', '#0c0f28', '#151a3e', '#222a5a']), warm = [['#07040c', '#1c0e1c', '#4e1e26', '#d86c2e'], ['#06040c', '#140c20', '#2c1628', '#6a2e30']].map(r => Duo.ramp(r)), vio = [['#06040f', '#150c36', '#2e1a6e', '#8258e0'], ['#05040d', '#100b28', '#1e1450', '#40268c']].map(r => Duo.ramp(r));
  yield; let n = 0; for (const [x, y, h] of L) { if (++n % 110 === 0) yield; const dx = x - XFL.x, e = xfIn(x, y); let C = cold; const g = e + 0.3 * (hash2(L.length, x | 0, 86) - 0.5); if (lit && g < 1.7) C = (dx * (y - XFL.y) < 0 ? warm : vio)[g < 1.22 ? 0 : 1]; xfPine(put, x, y, h, C, dx > 0 ? -1 : 1); }
  yield;
  // the ruin on the far shore, a few small columns
  for (let i = 0; i < 5; i++) { const x = 486 + i * 11, h = 14 + 9 * hash2(i, 1, 83); for (let y = 0; y < h; y++) for (let k = -1; k <= 1; k++) put(x + k, 146 + i * 3 - y, Duo.hex(k < 0 ? (lit ? '#ffb070' : '#a09cd0') : k ? '#24204a' : '#5a5490')); }
  // the edge of the hill they're seen from, and its own trees
  for (let x = -8; x < AW + 8; x++) { const h = 288 + 34 * Math.sin((x - 20) * 0.0052) - 8 * Duo.fbm(x * 0.03, 60); for (let y = Math.round(h); y < AH + 8; y++) put(x, y, Duo.hex(y < h + 2 ? (lit ? (x < XFL.x ? '#6a2a2a' : '#46299a') : '#1a1c40') : '#030209')); }
  for (const [x, y, h] of [[70, 318, 78], [22, 326, 132], [104, 326, 50], [-6, 340, 190], [48, 340, 96], [578, 320, 84], [622, 328, 140], [542, 326, 46], [650, 340, 196], [600, 342, 92]]) xfPine(put, x, y, h, Duo.ramp(lit ? (x < 320 ? ['#030209', '#08040e', '#1c0c18', '#c85a2c'] : ['#030209', '#07040f', '#160c34', '#7a50d8']) : ['#030209', '#05040e', '#0a0a1c', '#1c2048']), x < 320 ? 1 : -1);
}
const XF_ARM = 0.93;          // how far out on the lake the arms reach
const xfArms = () => { const e = (a) => xfBank(a, XF_ARM), O = [e(-0.86), e(Math.PI - 0.86)], V = [e(-Math.PI + 0.86), e(0.86)]; return { o: O, v: V }; };
// a wall of water thrown up between two arms: from angle a0 to a1 round the middle, r out (0 .. 1), H high. la, lb: whose light is on each end
function xfSheet(a0, a1, r, H, t, seed, la, lb, G = XFL) {
  const W = Duo.ramp(XF_WAT), n0 = Math.abs(a1 - a0) * r * G.rx * 1.3, n = Math.ceil(n0 * (1 + (G.lean || 0.5) * H / G.rx)), S = [], sp = G.spike || 0; if (n < 4 || H < 3) return; for (let i = 0; i <= n; i++) { const f = i / n, a = lerp(a0, a1, f); S.push([G.x + Math.cos(a) * G.rx * r, G.y + Math.sin(a) * G.ry * r, f, a]); } S.sort((p, q) => p[1] - q[1]);
  for (const [bx, by, f, a] of S) {
    const sc = G === XFL ? xfLsc(by) / 0.64 : 1, hump = G.round ? 1 : Math.pow(Math.max(0, Math.sin(f * Math.PI)), 0.55), fr = f * n0, h = H * sc * hump * (sp ? 0.2 + 1.5 * Duo.nz(fr * sp * 0.62 + seed * 7, 1 + t * 0.5) ** 1.7 + 0.4 * Duo.nz(fr * sp * 2.1 + seed * 3, t * 1.4) : 0.62 + 0.5 * Duo.nz(f * 9 + seed, 3) + 0.3 * Duo.nz(f * 34 + seed, t * 2)); if (h < 2) continue; const N = Math.round(h), sa = Math.abs(Math.sin(a)), lean = Math.cos(a) * (G.lean || 0.5), in1 = Math.sin(a) < 0, L = la && f < 0.36 ? la : lb && f > 0.64 ? lb : null, lk = f < 0.5 ? 1 - f / 0.36 : 1 - (1 - f) / 0.36;
    for (let j = 0; j <= N; j++) { const u = j / N, x = Math.round(bx + lean * h * u * u), y = Math.round(by - j), st = Duo.nz(fr * (0.05 + 0.13 * sa) + seed * 3 + u * 0.8, u * (1.6 + 3 * (1 - sa)) - t * 1.8), foam = N - j < 1.5 + 6 * Duo.nz(fr * 0.09, seed + t * 2) * Math.min(1, h / 20); let k; if (foam) k = N - j < 3 ? 5 : 4; else k = clamp(Math.floor((in1 ? 1.7 : 0.9) + (st - 0.5) * 3.4 + u * 1.2), 0, 4); if (L && lk > 0.12 && (st + lk * 0.5 > 0.66 || foam)) { const R = Duo.ramp(L); P_(x, y, R[clamp(foam ? 5 : Math.floor(1.4 + lk * 2.2 + (st - 0.5) * 2.4), 1, 5)]); P_(x + 1, y, R[clamp(foam ? 4 : Math.floor(1 + lk * 2 + (st - 0.5) * 2), 1, 5)]); } else { P_(x, y, W[k]); P_(x + 1, y, W[Math.max(0, k - 1)]); } }
    if (hash2(Math.floor(f * 60), seed, 84) > 0.55) { const o = 4 + 16 * hash2(Math.floor(f * 60), seed + 1, 84); P_(Math.round(bx + lean * (h + o)), Math.round(by - h - o * 0.7), W[5]); P_(Math.round(bx + lean * (h + o)), Math.round(by - h - o * 0.7) + 1, W[3]); }
  }
}
// ---------------------------------------------------------------- the lake cut in four
// A real surface: how high the water stands at every point of the lake, drawn from the back to the front, so what's nearer hides what's behind it.
// XFQ, once for each pixel of it: e how far out (0 .. 1), q which quarter (1 far, 2 right, 3 near, 4 left), s how far from the nearer of the two cuts,
// c whose cut that is (0 Ash's, 1 Simon's), m how much of the height it gets
const XFQ = { x0: 60, y0: 104, W: 536, H: 206, at: 0 }, XF_SEA = ['#080a20', '#111a46', '#1e2f78', '#3a57ac', '#7c9ee4', '#e6eeff'], XF_SEAF = ['#140a20', '#3a1226', '#7e2a26', '#cc5a2a', '#f79a48', '#ffe2a4'], XF_SEAV = ['#0e0a2c', '#241560', '#42289e', '#6c48d2', '#a583f6', '#efe4ff'];
function xfQuarters(rows = 999) {          // rows: just the next few, ahead of time
  const Q = XFQ, n = Q.W * Q.H; if (Q.at >= Q.H) return Q; if (!Q.e) { Q.e = new Float32Array(n); Q.s = new Float32Array(n); Q.m = new Float32Array(n); Q.q = new Uint8Array(n); Q.c = new Uint8Array(n); Q.a = new Float32Array(n); Q.b = new Float32Array(n); }
  for (const end = Math.min(Q.H, Q.at + rows); Q.at < end; Q.at++) for (let i = 0; i < Q.W; i++) {
    const x = Q.x0 + i, y = Q.y0 + Q.at, k = Q.at * Q.W + i, e = xfInAt(x, y); if (e >= 0.985) continue; const a = Math.atan2((y - XFL.y) / XFL.ry, (x - XFL.x) / XFL.rx), up = a < 0, right = Math.abs(a) < Math.PI / 2, b = right ? Math.abs(a) : Math.PI - Math.abs(a);
    Q.e[k] = e; Q.q[k] = b < 0.86 ? (right ? 2 : 4) : up ? 1 : 3; Q.s[k] = e * Math.sin(Math.abs(b - 0.86)); Q.c[k] = right === up ? 0 : 1; Q.a[k] = 0.94 + 0.12 * Duo.nz(x * 0.045 + 7, y * 0.12); Q.b[k] = 0.62 + 0.76 * Duo.nz(x * 0.05, y * 0.12 + 3); Q.m[k] = (0.24 + 0.76 * Math.exp(-((e / 0.42) ** 2))) * (1 - e ** 5);
  } return Q;
}
const XF_QH = [0, 1, 0.74, 0.3, 0.74];          // how high each quarter goes: the near one low, or it'd hide the rest
// quarters: which ones, as bits. o: { H how high they stand, gap how wide the cuts are, lean how far they've tipped back in, rr, rh, rw a ring of it running out, sw what's left of the swell }
function xfWaters(quarters, t, o) {
  const Q = XFQ, P = XFP, D = P.D, PW = P.W, W = Duo.ramp(XF_SEA), L = [Duo.ramp(XF_SEAF), Duo.ramp(XF_SEAV)], B = [Duo.ramp(XF_FIRE), Duo.ramp(XF_VIO)], nz = (a, b) => Duo.nz(a, b), gap = o.gap || 0, H = o.H || 0, rh = o.rh || 0, hot = o.hot == null ? 1 : o.hot;
  const put = (x, y, c) => { y += 8; if (y >= P.y0 && y < P.y1) D[y * PW + x + 8] = c; };
  // a crest that jumps from one column to the next: the foam runs down between the two, so the line never breaks up
  let old = [], now = [], cut = 0; const link = (X, y, h) => { now.push(y); if (h < 5) return 0; let b = 99; for (const o of old) if (Math.abs(o - y) < Math.abs(b)) b = o - y; if (Math.abs(b) > 20) return 0; if (b < 0) for (let v = y + b + 1; v < y; v++) put(X, v, W[4]); return Math.max(0, b); };
  // one run of it down the screen, y a to y b (what goes up away from us is hidden, and isn't drawn). cy, ch: the last crest above it, where and how high;
  // st: how steep (1 is flat). Foam breaks along a crest, a steep face has streaks running down it, and the light of the cut comes up from underneath
  const run = (X, a, b, Y, c, near, cy, ch, st) => { const steep = Math.min(1, (st - 1) / 2.2), tall = Math.min(1, ch / 26), fm = ch > 7 ? (0.8 + 5.4 * nz(X * 0.11, t * 2.2) ** 1.5) * Math.min(1, ch / 40) : 0, fl = Math.max(fm, cut); for (let y = a; y < b; y++) { const d = y - cy; if (d < fl) { put(X, y, near > 0.55 && d > 1 ? L[c][5] : W[d < fm * 0.55 ? 5 : 4]); continue; }
    const n = steep > 0.4 ? nz(X * 0.13 + d * 0.006, y * 0.036 - t * 2.4) : nz(X * 0.03, Y * 0.46 + t * 1.4), up = near * (steep > 0.4 || ch > 8 ? 0.06 + 1.1 * Math.exp(-Math.max(0, Y - y) / (5 + ch * 0.34)) : 0.7) * hot * (o.glow && steep > 0.3 ? 0.3 : 1); if (up + (n - 0.5) * 0.75 > 0.36) put(X, y, L[c][clamp(Math.floor(0.7 + up * 4.2 + (n - 0.5) * 3.2 + tall * Math.exp(-d * 0.2)), 0, 5)]); else put(X, y, W[clamp(Math.floor(1.45 + (n - 0.5) * 4.2 - 0.8 * steep * Math.min(1, d / 30) + 2 * tall * Math.exp(-d * 0.13)), 0, 4)]); } };
  for (let i = 0; i < Q.W; i++) {
    const X = Q.x0 + i; let py = 0, on = false, qn = 0, was = 0, lc = 0, ln = 0, cy = 0, ch = 0, hid = true; old = now; now = [];          // hid: what came just before is out of sight behind the crest
    const drop = (to, near) => { const A = Math.round(py), B = Math.round(to); if (B - A > 2) { if (hid) { cy = A; ch = was; cut = link(X, cy, was); } run(X, A, B, to, lc, near, cy, ch, 9); } };          // where it ends: a cliff down to the bottom of the cut, or to the shore
    for (let j = 0; j < Q.H; j++) {
      const k = j * Q.W + i, q = Q.q[k], Y = Q.y0 + j, e = Q.e[k]; if (!q || !(quarters >> q & 1)) { if (on) drop(Y + (q && gap > 0.004 ? 3 : 0), ln); on = false; continue; }
      const c = Q.c[k], g = gap * (1 - 0.66 * e * e), x = Q.s[k] - g;
      if (gap > 0.004 && x < 0) { if (on) drop(Y + 2, 1); on = false; const v = 1 + x / g, z = 1 - v, n = nz(X * 0.07 + t * 2, Y * 0.3 - t * 3); if (e < 0.95) put(X, Y, B[c][clamp(Math.floor(1 + 4.6 * (1 - z * z) * hot * (1 - 0.35 * e) + (n - 0.5) * 3), 0, 6)]); continue; }
      let h = 0; if (H > 0) { const lip = Math.min(1, (x + 0.004) / 0.055); h = H * XF_QH[q] * Q.m[k] * Math.exp(-Math.max(0, x) * (o.st || 6)) * Math.sqrt(lip * (2 - lip)) * (0.78 + 0.44 * nz(e * 9 + q * 11 + (c ? 5 : 0), t * 1.3)); }
      if (rh > 0) { const r = (e - o.rr * Q.a[k]) / (r2(e, o.rr) * o.rw); if (r > -2.6 && r < 2.6) h += rh * Math.exp(-r * r) * Q.b[k]; } if (o.sw) h += o.sw * Math.sin(e * 26 - t * 9) * (1 - e);
      const y1 = Y - h, near = H > 0 || gap ? Math.exp(-Math.max(0, x) * 6) * hot : o.glow > 0.05 ? Math.exp(-e * 3) * o.glow : 0;
      if (!on || q !== qn) { on = true; qn = q; hid = true; } else { const A = Math.round(py), B = Math.round(y1); if (B > A) { if (hid) { cy = A; ch = was; hid = false; cut = link(X, cy, was); } if (o.all || h > 0.5 || was > 0.5) run(X, A, B, Y, c, near, cy, ch, y1 - py); } else if (y1 < py - 0.4) hid = true; }
      py = y1; was = h; lc = c; ln = near;
    }
    if (on && was > 2) drop(Q.y0 + Q.H, 0);
  }
}
const r2 = (e, rr) => (e < rr ? 1.7 : 1);          // steep in front, long behind
// what's thrown straight up where the four of them meet: water, with his fire and Simon's wound round it
function xfPlait(q, T, d) {
  if (d < 0 || d > 1.05) return; const u0 = clamp(d / 0.26, 0, 1), top = 150 * (1 - (1 - u0) ** 2.2) * (1 - clamp((d - 0.3) / 0.72, 0, 1) ** 2), cx = XFL.x, cy = XFL.y + 3, W = Duo.ramp(XF_SEA), F = Duo.ramp(XF_FIRE), V = Duo.ramp(XF_VIO), gone = clamp((d - 0.42) / 0.55, 0, 1); if (top < 4) return;
  Duo.cel(q, 'xfPlait', T, 24, cx - 70, 26, 140, 190, null, { paint: (G, t) => { XFP.open(cx - 70, 26, cx + 70, cy + 6); const wd = u => (7 + 26 * (1 - u) ** 2.6 + 9 * Math.exp(-(((u - 0.9) / 0.07) ** 2))) * (1 - 0.35 * gone) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (u - 0.88) / 0.12) ** 2)), sway = u => Math.sin(u * 5 - t * 3) * 7 * u, N = Math.ceil(top);
    const band = (R, ph, front) => { for (let v = 0; v <= N; v++) { const u = v / top, a = u * 8.5 - t * 13 + ph, z = Math.cos(a); if ((z > 0) !== front) continue; const w = wd(u), x = cx + sway(u) + Math.sin(a) * w * 1.25, b = (3.4 + 6 * (1 - u)) * (0.45 + 0.55 * Math.abs(z)) * (1 - gone); if (b < 0.7) continue; for (let i = -Math.ceil(b); i <= b; i++) { const e = Math.abs(i) / b; if (e > 1) continue; put(x + i, cy - v, R[front ? (e < 0.4 ? 6 : e < 0.72 ? 5 : 3) : e < 0.5 ? 3 : 2]); } } }, put = (x, y, c) => P_(Math.round(x), Math.round(y), c);
    band(F, 0, false); band(V, Math.PI, false);
    for (let v = 0; v <= N; v++) { const u = v / top, w = wd(u) * (0.8 + 0.4 * Duo.nz(v * 0.06, t * 5)), c = cx + sway(u); for (let i = -Math.round(w); i <= w; i++) { const e = i / w, n = Duo.nz((c + i) * 0.12, v * 0.035 + t * 4); if (gone > 0.1 && Duo.nz((cx + i) * 0.16, v * 0.09 + t * 2) < gone * 0.9) continue; put(c + i, cy - v, W[Math.abs(e) > 0.86 ? 4 : u > 0.95 ? 5 : clamp(Math.floor(2.4 - e * 1.4 + (n - 0.5) * 4), 1, 5)]); } }
    band(F, 0, true); band(V, Math.PI, true); XFP.close(G); } });
}
// what flies off it: heavy drops in the light of both, each with a tail
function xfThrown(q, d, n, v0, sd, rx = 1, up0 = 0) {
  const W = Duo.ramp(XF_SEA), F = Duo.ramp(XF_FIRE), V = Duo.ramp(XF_VIO); XFP.open(-8, 34, AW + 8, 334); for (let i = 0; i < n; i++) { const a = hash2(i, sd, 5) * TAU, up = v0 * (0.45 + 0.75 * hash2(i, sd, 6)), u = up0 + up * d - 210 * d * d, R = (60 + 230 * hash2(i, sd, 7)) * rx, x = XFL.x + Math.cos(a) * R * d, y = XFL.y + Math.sin(a) * R * 0.35 * d - u; if (u < 0 || y < 34) continue; const s = hash2(i, sd, 8), C = s > 0.55 ? W : Math.cos(a) * Math.sin(a) < 0 ? F : V, vy = up - 420 * d, r = s > 0.86 ? 3 : s > 0.4 ? 2 : 1; for (let k = 0; k < 4 + r * 2; k++) for (let b = 0; b < Math.max(1, r - (k >> 1)); b++) P_(Math.round(x - Math.cos(a) * k * 0.5) + b, Math.round(y + k * Math.sign(vy)), C[k < 1 ? 5 : k < 3 ? 4 : 3]); } XFP.close(q);
}
function xfFar(q, T, S) {
  const d = T - XF.far, st = d < 0.07 ? Math.min(3, Math.floor(d * 60)) : -1, on = n => st < 0 || st === n,          // the first four frames are flat: the rest is got ready under them, a piece each
    A = xfArms(), c = T - XF.crash, k = 1 - Math.exp(-d * 8), lk = c < 0 ? 1 : c < 0.12 ? 1 : 1 - 0.9 * smooth(clamp((c - 0.12) / 0.8, 0, 1)), up = clamp((T - XF.part) / 0.8, 0, 1), dn = clamp((T - XF.fall) / (XF.crash - XF.fall), 0, 1);
  // how far it's open and how high it stands: up with a heave and a little over, a held breath, and down all at once
  const heave = up <= 0 ? 0 : 1 - Math.exp(-up * 4.2) * Math.cos(up * 6.4), H = 142 * heave * (1 - 0.4 * dn ** 2) + 5 * Math.sin(T * 5) * (up >= 1 && dn < 1 ? 1 - dn : 0), gap = 0.15 * Math.min(1, heave) * (1 - dn ** 1.5),          // (the walls come together as walls: they're still high when they meet)
    sunk = smooth(clamp((T - XF.part + 0.06) / 0.4, 0, 1));
  if (on(0)) { q.drawImage(xfHill(0), -8, -8); q.save(); q.globalAlpha = Math.round(lk * 6) / 6 * (0.92 + 0.08 * hash2(Math.floor(T * 12), 1, 85)); q.drawImage(xfHill(1), -8, -8); q.restore(); }
  // its light on the water
  if (on(1) && lk > 0.12) Duo.cel(q, 'xfPool', T, 12, XFL.x - XFL.rx - 30, XFL.y - XFL.ry - 12, XFL.rx * 2 + 60, XFL.ry * 2 + 24, (X, Y, t) => { if (xfInAt(X, Y) > 0.99) return 0; const x = (X - XFL.x) / XFL.rx, y = (Y - XFL.y) / XFL.ry, s = 0.76, near = (a, b) => Math.abs(x * a + y * b), o = near(s, 0.65), v = near(s, -0.65), e = Math.min(o, v), n = Duo.nz(X * 0.03, Y * 0.5 + t * 1.5), z = (0.42 - e) * 1.9 * lk + (n - 0.5) * 0.9 + 0.3 * (1 - Math.hypot(x, y)) - (1 - lk) * 0.5; if (z < 0.2) return 0; return (o < v ? Duo.ramp(XF_FIREM) : Duo.ramp(XF_VIOM))[clamp(Math.floor(z * 5), 1, 4)]; });
  const W = (P0, P1, seed) => ({ x0: P0[0], y0: P0[1], x1: P1[0], y1: P1[1], H: 150, sc: xfLsc, seed, f: 0.56, lean: -0.1 }), hh = t => { const e = t - XF.far, g = 1 - Math.exp(-e * 9), low = 1 - 0.72 * smooth(clamp((t - XF.part + 0.06) / 0.4, 0, 1)); return u => { const m = Math.abs(u - 0.5) * 2; if (m > g * 1.02) return 0; const wave = Math.exp(-(((m - g * 0.9) / 0.2) ** 2)) * Math.exp(-e * 2.4) * 0.8; return low * (0.4 + 0.5 * Math.exp(-m * 2.4) * Math.exp(-e * 0.8) + 0.14 * Math.exp(-e) + wave) * Math.min(1, (1.03 - m) * 9) * clamp((g * 1.02 - m) * 6, 0, 1); }; };
  if (c < 0) {
    const wat = { H, gap }, half = (name, ph, fn) => Duo.cel(q, name, T, 20, -8, 34, AW + 16, 300, null, { ph, paint: (g, t) => { XFP.open(-8, 34, AW + 8, 334); fn(t, hh(t), W(A.o[0], A.o[1], 3), W(A.v[0], A.v[1], 8), g); XFP.close(g); } });
    if (on(2)) half('xfFar', 0, (t, h, o, v, g) => { if (sunk < 1) { xfFire(o, t, { h, mir: true }); xfEdge(v, t, { h, mir: true }); XFP.close(g); XFP.open(-8, 34, AW + 8, 334); } if (gap > 0) xfWaters(2, t, wat); xfFire(o, t, { h, to: 0.5 }); xfEdge(v, t, { h, to: 0.5 }); });
    if (st < 0 && sunk < 1) xfHeart(q, T, XFL.x, XFL.y + 2, 104 * (1 - sunk) * k, 17, 'xfHeart2');
    if (gap > 0) half('xfFarS', 0.33, t => xfWaters(20, t, wat)); if (st < 0) xfFew(q, T, S, 0); if (on(3)) half('xfFarN', 0.66, (t, h, o, v) => { xfFire(o, t, { h, from: 0.5 }); xfEdge(v, t, { h, from: 0.5 }); if (gap > 0) xfWaters(8, t, wat); });
    if (up > 0) xfThrown(q, T - XF.part, 70, 190, 21, 0.7);
  } else {
    // the four of them meet: a crown that runs out to the banks, and what's left in the middle goes straight up
    const rr = 1.12 * (1 - Math.exp(-c * 2.5)), ridge = 85 * Math.exp(-c * 8.5), o = { rr, rh: 104 * Math.exp(-c * 2.4) * Math.min(1, 0.3 + c * 6), H: ridge > 3 ? ridge : 0, hot: Math.exp(-c * 5), rw: 0.07 + 0.06 * c, glow: Math.exp(-c * 7) * 1.5, sw: 1.5 * Math.min(1, c * 3) * Math.exp(-c * 0.9), all: c > 0.35 }, ring = (name, ph, qs, y0, y1) => Duo.cel(q, name, T, 20, -8, y0, AW + 16, y1 - y0, null, { ph, paint: (g, t) => { XFP.open(-8, y0, AW + 8, y1); xfWaters(qs, t, o); XFP.close(g); } });
    // (all four quarters at once would cost too much on one frame: the far one, the two at the sides, the near one)
    ring('xfFar', 0, 2, 34, 334); if (c < 0.2) xfHeart(q, T, XFL.x, XFL.y + 4, 150 * (1 - c * 3), 40 * (1 - c * 3), 'xfHeart2'); xfPlait(q, T, c - 0.04); ring('xfFarS', 0.33, 20, 34, 334); ring('xfFarN', 0.66, 8, 34, 334); if (c > 0.04) xfThrown(q, c - 0.04, 130, 250, 33, 1, 72); xfFew(q, T, S, 1);
    if (c > 0.55) xfMoonIn(q, T, clamp((c - 0.55) / 0.8, 0, 1));
  }
  // the two of them, where their lines end
  Duo.figure(q, View.of(S.a.actor), 'brStand', A.o[1][0] - 12, A.o[1][1] + 6, 0.34, '#05030c', '#ffb060', true); Duo.figure(q, View.of(S.a.partner), 'idle', A.v[1][0] + 13, A.v[1][1] + 6, 0.34, '#05030c', '#c3a2ff', false, -1);
  if (c > 0.3) xfRain(q, T, clamp((c - 0.3) / 0.6, 0, 1) * 80, 0.7);
  if (d < 0.07) { const [a, b] = A.o, [e, f] = A.v, X = XFL.x, Y = XFL.y; Duo.rect(q, -8, -8, AW + 16, AH + 16, '#0c0624'); Duo.poly(q, Array.from({ length: 48 }, (_, i) => xfBank(i / 48 * TAU)), '#24105c'); for (const [p, w, col, sd] of [[e, 15, '#8f62f0', 3], [f, 19, '#8f62f0', 4], [a, 15, '#ff8426', 5], [b, 21, '#ff8426', 6], [a, 6, '#fff0bc', 7], [b, 8, '#fff0bc', 8]]) Duo.brush(q, X, Y, p[0], p[1], w, col, sd); }
}
// The enemies, from up there: still in the air where the X threw them, down into the cut before it shuts, and thrown out again when it does.
// part 0: before the near quarter is drawn (it hides whoever has gone in), 1: after
function xfFew(q, T, S, part) {
  const J = S.J, man = (st, x, y, o, rim) => { for (const [a, b] of [[x < XFL.x ? 1 : -1, 0], [0, 1]]) Duo.blit(q, st, x + a, y + b, Object.assign({}, o, { col: rim })); Duo.blit(q, typeof DuoFoe !== 'undefined' ? DuoFoe.wash(st, '#0c0720', 0.55) : st, x, y, o); };
  J.each((i, L) => {
    const st = L.v.st; if (!st || !st.w) return; const s = J.n === 1 ? 0 : i - (J.n - 1) / 2, sc = (0.36 + 0.06 * hash2(i, 3, 61)) * Math.min(1, 74 / Math.max(40, L.tall)), stiff = L.w < 0.7, t1 = XF.part + 0.86 + [0, 0.22, 0.42, 0.1][i % 4], gx = XFL.x + s * 30 + 4, gy = XFL.y + 8 + (i % 2) * 7, rim = i % 2 ? '#c3a2ff' : '#ffb060';
    if (T < t1 + 0.2) { if (part) return; const u = (T - XF.far) / (t1 - XF.far), x = gx + s * 26 * (1 - u) + (i % 2 ? -10 : 8) * (1 - u), up = 64 * (1 - u) + 4 * (84 - 16 * (i % 3)) * u * (1 - u) - (u > 1 ? 130 * (u - 1) : 0); man(st, x, gy - up, { sc, roll: stiff ? 0.2 * Math.sin(u * 5) : (i % 2 ? -1 : 1) * (u * 7.5 + i), piv: L.piv }, rim); if (u > 0.94) { const d = T - t1 + 0.06; XFP.open(x - 40, gy - 60, x + 40, gy + 12); xfCrown(x, gy, d * 1.6, 11, i * 5 + 2); XFP.close(q); } return; }
    const d = T - XF.crash - 0.05; if (d < 0 || !part) return; const way = s < 0 || (s === 0 && i % 2 === 0) ? -1 : 1, x1 = XFL.x + way * (74 + 46 * Math.abs(s) + 10 * (i % 3)), y1 = XFL.y + 26 + ((i * 2) % 3) * 13, tf = 0.86 + 0.13 * (i % 3), u = d / tf, D = typeof ftLain === 'function' ? ftLain(L.v) : null;
    if (u < 1) { const x = lerp(XFL.x + s * 12, x1, u), y = lerp(XFL.y, y1, u) - 4 * (118 - 20 * (i % 3)) * u * (1 - u); man(st, x, y, { sc: sc * (0.9 + 0.2 * u), roll: stiff ? 0.25 * Math.sin(u * 4) : way * (u * 9 + i), piv: L.piv }, rim); return; }
    const e = d - tf, z = Math.sin(T * 2.6 + i) * 0.8, st1 = D ? D.st : st, h = Math.round(st1.h * sc); q.save(); q.beginPath(); q.rect(x1 - 80, y1 - 90, 160, 90 + 1); q.clip(); man(st1, x1 + way * 7 * (1 - Math.exp(-e * 4)), y1 + 3 + h * 0.16 * Math.min(1, e * 5) + z, { sc, roll: D ? D.roll * D2R : 0, piv: L.piv }, rim); q.restore();
    const w = 15 + 9 * Math.min(1, e * 2), W = Duo.ramp(XF_WAT); XFP.open(x1 - 60, y1 - 50, x1 + 60, y1 + 12); for (let X = -w; X <= w; X++) if (Duo.nz(X * 0.2 + i * 9, T * 1.6) > 0.4) P_(Math.round(x1 + way * 7 * (1 - Math.exp(-e * 4)) + X), Math.round(y1 + 1 + z), W[4]); xfCrown(x1, y1, e * 1.4, 14, i * 7 + 3); XFP.close(q);
  });
}
// the moon back in the water, in pieces that find each other
function xfMoonIn(q, T, k) { const M = ['#3a57ac', '#7c9ee4', '#cfdcff', '#ffffff'].map(c => Duo.hex(c)); Duo.cel(q, 'xfMoonIn', T, 12, 270, 158, 116, 44, (X, Y, t) => { const y = (Y - 180) / 15, w = Math.sqrt(Math.max(0, 1 - y * y)) * 38, off = Math.sin(Y * 1.7 + t * 5) * (4 + 26 * (1 - k)) + (Duo.nz(Y * 0.7, t * 1.5) - 0.5) * 30 * (1 - k), x = Math.abs(X - 328 - off); if (x > w * (0.4 + 0.6 * k) || Duo.nz(X * 0.05 + 5, Y * 0.9 + t * 1.6) > 0.35 + 0.42 * k) return 0; return M[clamp(Math.floor((1 - x / (w + 1)) * 2.2 + k * 1.3), 0, 3)]; }); }
function xfRain(q, T, n, k = 1) { for (let i = 0; i < n; i++) { const sp = (440 + 180 * hash2(i, 3, 91)) * k, y = ((hash2(i, 1, 91) * 380 + T * sp) % 380) - 12, x = ((hash2(i, 2, 91) * 700 - y * 0.12) % 660); Duo.rect(q, x, y, 1, 4 + (i % 3) * 2 * k, i % 7 === 0 ? '#ff9a50' : i % 5 === 0 ? '#a880f6' : i % 2 ? '#4c5a9c' : '#8ea6e8'); } }
// the lake closing over whoever is lying in it
function xfSunk(q, T, S) {
  const J = S.J, C = Duo.ramp(XF_ICE), W = Duo.ramp(XF_WAT); XFP.open(-8, 240, AW + 8, 330); J.each((i, L) => { if (!L.broad || L.w < 0.7 || (L.v.fallT != null && S.t0 + T > L.v.fallT + 0.2)) return; const o = J.at(i, T), w = L.v.st.w * 0.5 + 10, y0 = Math.round(o.y - 3 + Math.sin(T * 2.4 + i)), N = Math.round(o.up > -2 ? 0 : Math.max(19, 9 - o.up * 1.25)); for (let y = 0; y < N; y++) { const hw = w * Math.sqrt(1 - (y / (N + 2)) ** 2) * (0.86 + 0.2 * Duo.nz(y * 0.7, T * 1.2 + i)); for (let x = -Math.round(hw); x <= hw; x++) { const X = Math.round(o.x + x), n = Duo.nz(X * 0.05, y * 0.9 + T * 1.1); if (y > N - 6 && n < 0.45) continue; const edge = y < 2 && Duo.nz(X * 0.13, T * 1.5 + i * 7) > 0.42; P_(X, y0 + y, edge ? W[y ? 3 : 4] : n > 0.66 ? C[4] : n > 0.5 ? C[2] : C[1]); } } }); XFP.close(q);
}
const XF_PREP = [() => Duo.mkNoise(), () => xfWarm(0), () => xfWarm(1), () => xfNight(), () => xfShore(), () => xfFace(), () => xfInAt(0, 100), ...Array.from({ length: 12 }, () => () => xfQuarters(18)), ...[[2, { H: 90, gap: 0.1 }], [20, { H: 90, gap: 0.1 }], [2, { rr: 0.4, rh: 60, rw: 0.1, glow: 0.4, all: true }]].map(([b, o]) => () => { XFP.open(-8, 34, AW + 8, 334); xfWaters(b, 1, o); }), ...Array.from({ length: 36 }, (_, i) => () => xfHill(i < 18 ? 0 : 1, true))];

// ---------------------------------------------------------------- a few poses of their own: a walk each, a run with the point in the water
if (typeof GCH !== 'undefined' && typeof ART !== 'undefined' && ART.duelist) (function () {
  const P = GCH.poses, D = ART.duelist.poses, ash = (n, ...m) => { P[n] = gcFlat(ashPose(...m), { adv: 1, bk: 0, dz: 0 }); }, st = [[9, -9, 0, 2], [1, -1, 0, 5], [-9, 9, 2, 0], [-1, 1, 5, 0]], hy = [15.4, 16.2, 15.4, 16.2];
  st.forEach((f, i) => { ash('xfWalk' + i, [0, hy[i], 0.5], f, [7, 9, 54], [-0.3, -0.72], 0.06, [2 - (i === 0 ? 4 : i === 2 ? -4 : 0), -8, 53]); ash('xfTouch' + i, [1, hy[i], 0.5], f, [17, 6, 74], [0, 1.0], -0.05, [1, -8, 54]); });
  [[[3, 12, 7], [16, -13, 0, 7]], [[2, 10.5, 7], [3, -6, 0, 11]], [[3, 12, 7], [-13, 16, 7, 0]], [[2, 10.5, 7], [-6, 3, 11, 0]]].forEach(([b, f], i) => ash('xfRun' + i, b, f, [-10, 9, 50], [-2.95, -0.42], 0.5, [18, -8, 80 - (i % 2) * 5]));
  const sim = (n, o) => { D[n] = Object.assign({}, D.idle, { wk: 0 }, o); }, wk = [[6, -3, 0, 0], [1.5, -1.5, 2.6, 0], [-3, 6, 0, 0], [-1.5, 1.5, 0, 2.6]];
  wk.forEach(([ff, fb, ffy, fby], i) => { const b = { ff, fb, ffy, fby, drop: i % 2 ? 0 : 1, lean: 0.6 }; sim('xfWalk' + i, Object.assign({ rEx: -4, rEy: -18, rHx: 1, rHy: -13, wa: 38, lEx: 4, lEy: -18, lHx: i === 0 ? 0 : i === 2 ? 7 : 4, lHy: -12, wb: 90 }, b)); sim('xfTouch' + i, Object.assign({ rEx: 3, rEy: -18, rHx: 9, rHy: -21, wa: -58, lEx: 3, lEy: -18, lHx: -3, lHy: -13, wb: 110 }, b)); });
  sim('xfSkate0', { ff: 9, fb: -17, fby: 5, drop: 7, lean: 6, tip: 10, rEx: -7, rEy: -17, rHx: -13, rHy: -11, wa: 158, lEx: 7, lEy: -20, lHx: 14, lHy: -20, wb: -10 });
  sim('xfSkate1', { ff: 12, fb: -7, fby: 2, drop: 8, lean: 6, tip: 10, rEx: -7, rEy: -17, rHx: -12, rHy: -10, wa: 156, lEx: 5, lEy: -18, lHx: 9, lHy: -13, wb: 20 });
  sim('xfSkate2', { ff: -16, ffy: 5, fb: 9, drop: 7, lean: 6, tip: 10, rEx: -7, rEy: -17, rHx: -13, rHy: -11, wa: 160, lEx: -3, lEy: -18, lHx: -6, lHy: -23, wb: 200 });
})();

// ---------------------------------------------------------------- the move
(function () {
  const was = MOVES.crossfire, P0 = was.pair, hit = (at, o) => Object.assign({ at, input: 'press', keys: [] }, o), his = (at, o) => hit(at, Object.assign({ input: 'auto', partner: true }, o)), A_ = XF.a, S_ = XF.s;
  const art = (S, w) => View.of(S.a[w]).art;
  // where to stand so that this pose's blade is in the body at p: [x, how high]
  const aim = (S, w, pose, p, flip, y, k = 0.62) => { const A = art(S, w), e = A.edge(A.poses[pose]), a = e[0], b = e[e.length - 1], f = flip ? -1 : 1; return [p[0] - f * lerp(a.x, b.x, k), Math.max(0, y + lerp(a.y, b.y, k) - p[1])]; };
  const sword = (S, w, T) => { if (w === 'actor') return Duo.blade(S, w, T); const A = art(S, w), p = Duo.pose(S, w, T, A), o = Duo.at(S, w, T), e = A.edgeL(p, p.wb), a = e[0], b = e[e.length - 1], f = o.flip ? -1 : 1; return [a, b].map(c => [o.x + f * c.x, o.y - o.up + c.y]); };
  const cyc = (names, T0, T1, dt, ease = 'lin') => { const L = []; for (let i = 0, t = T0; t < T1; i++, t += dt) L.push([t, names[i % names.length], Math.min(dt, 0.2), ease]); return L; };
  const setup = (S, A, J) => {
    J.each((i, L) => { const s = L.v.st; if (s && s.w > s.h * 0.95) { L.lie = 0; L.broad = true; } }); const m = S.mem, n = J.n, B0 = J.of(0), one = n === 1, y = 290; m.sx = 300; const cx = m.cx = Math.round(lerp(B0.x, 334, B0.w < 0.7 ? 0.24 : 1));
    // the ball
    const go = (k, t, x, up, t1, o) => J.to(k, t, Object.assign({ x, up, t: t1 - t, ease: 'lin', then: 'hang' }, o));
    go(0, A_[0], 205, 74, S_[0], { arc: 24, spin: -300 }); go(0, S_[0], 452, 96, A_[1], { arc: 16, spin: 330 });
    if (one) { go(0, A_[1], 470, 0, A_[2] - 0.03, { ease: 'in', spin: -120 }); go(0, A_[2], 444, 44, A_[3], { spin: -90 }); go(0, A_[3], 214, 62, S_[1], { arc: 14, spin: -300 }); }
    else if (n === 2) { go(0, A_[1], 500, 34, A_[3], { arc: 40, spin: 200 }); go(1, A_[2], 440, 92, A_[2] + 0.5, { ease: 'out', spin: -240 }); go(0, A_[3], 214, 62, S_[1], { arc: 14, spin: -300 }); }
    else { go(0, A_[1], 214, 62, S_[1], { arc: 20, spin: -420 }); go(1, A_[2], 436, 88, A_[2] + 0.5, { ease: 'out', spin: -240 }); go(2, A_[3], 474, 122, A_[3] + 0.45, { ease: 'out', spin: 260 }); }
    go(0, S_[1], 398, 80, A_[4], { arc: 8, spin: 300 });
    // all of them in one, back and forth, shorter and shorter
    const C0 = J.at(1, A_[4]), C = [[A_[4], C0.x, C0.up], [S_[2], 252, 84], [A_[5], 378, 92], [S_[3], 290, 94], [A_[6], 356, 96], [S_[4], 314, 98], [XF.both, cx, 100], [XF.both + 9, cx, 100]], mid = T => { let i = 0; while (i < C.length - 2 && C[i + 1][0] <= T) i++; const a = C[i], b = C[i + 1], u = clamp((T - a[0]) / (b[0] - a[0]), 0, 1), e = 1 - (1 - u) ** 1.5; return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; };
    J.each((i, L) => { const at = J.at(i, A_[4]), r = one ? 0 : 23; J.carry(i, A_[4], T => { const d = T - A_[4], k = smooth(clamp(d / 0.16, 0, 1)), c = mid(T), a = i / n * TAU + d * 8, x = lerp(L.x, c[0], L.w < 0.7 ? L.w : 1) + Math.cos(a) * r, up = c[1] * (L.w < 0.7 ? L.w : 1) + Math.sin(a) * r * 0.8; return { x: lerp(at.x, x, k), up: lerp(at.up, up, k), y: lerp(L.y, 288, k), roll: at.roll + d * (L.w < 0.7 ? 40 : 560) * (i % 2 ? -1 : 1) }; }); });
    // up in a row; the sword through them; him through them, each one down into the lake
    J.each(i => go(i, XF.both, cx + (i - (n - 1) / 2) * 82, 112 + [0, 20, -10][i % 3], XF.both + 0.34, { ease: 'out', spin: i % 2 ? 260 : -230 }));
    XF.thru.forEach((t, k) => { const o = J.at(k, t); go(k, t, o.x + 10, (one ? 112 : o.up + 9), t + 0.14, { ease: 'out', spin: 130 }); });
    XF.spin.forEach((t, k) => { const i = 2 - k; if (one && k < 2) { const o = J.at(0, t); go(0, t, o.x - 8, 118, t + 0.07, { spin: -40 }); return; } const L = J.at(i, t); J.to(i, t, { x: L.x - 26, y: 288 + (i % 3) * 3, up: 0, t: 0.13, ease: 'in', spin: -130 }); });
    m.fell = J.L.map((L, i) => { const s = [...L.seg].reverse().find(g => g.k === 'go'); return [s.x1, L.y, s.t1]; });
    const sunk = (i, L, t0, x1) => { const at = J.at(i, t0), r1 = Math.round(at.roll / 360) * 360 + (i % 2 ? 5 : -4); J.carry(i, t0, T => { const e = T - t0, k = smooth(clamp(e / 0.5, 0, 1)); return { x: lerp(at.x, x1, k), y: 284 + (i % 2) * 8, up: -11 * (1 - Math.exp(-e * 9)) - 24 * Math.sin(Math.min(Math.PI, e * 6)) * Math.exp(-e * 1.4), roll: lerp(at.roll, r1, k), air: false, hurt: 0.12 }; }); };
    J.each((i, L) => { if (L.broad && L.w >= 0.7) sunk(i, L, m.fell[i][2] + 0.01, m.fell[i][0] - 10); });
    // on their feet again, between the two lines; up on the crossing; held there; down where it closes; and away
    J.each(i => { J.stand(i, 10.5, 0.4); const x = cx + (i - (n - 1) / 2) * 62; J.to(i, 11.02, { x, up: 0, t: 0.03, then: 'rest', hit: false }); const L = J.of(i), s = i - (n - 1) / 2, tc = XF.cross + s * 0.05, at = J.at(i, tc), [top, ph, om, dr] = [[92, 0.2, -88, -13], [124, 1.5, 62, 9], [104, 3.1, 118, 16], [74, 4.4, -70, -8]][i % 4], w = L.w < 0.7 ? L.w : 1;
      // up off the crossing, each to a height of its own, and turning over slowly up there; then in to the middle with the two arms
      J.carry(i, tc, T => { const d = T - tc, e = 1 - Math.exp(-d * 6.5), u = clamp((T - XF.close) / (XF.hit - XF.close), 0, 1) ** 2, k = 1 - u; return { x: lerp(at.x, lerp(L.x, cx + s * 92 + dr * (0.6 + d), w), e) * k + lerp(L.x, cx + s * 26, w) * u, up: (lerp(at.up, top, e) + 13 * Math.sin(d * 2.3 + ph) * e) * w * k + (56 + (i % 3) * 14) * w * u, y: L.y, roll: at.roll + om * (1.7 * e + d * 0.95) + Math.sign(om) * 170 * u }; }); J.pop(i, XF.hit + 0.02, { top: 176 - i * 16, t: 0.4, dx: s * 60, spin: 380 }); });
    J.each((i, L) => { const x = cx + (i - (n - 1) / 2) * 76 + 8, r = J.lieTo(L, J.at(i, XF.far + 1).roll); J.carry(i, XF.after - 0.1, () => ({ x, y: 284 + (i % 2) * 8, up: L.broad ? -11 : 0, roll: L.w < 0.7 ? 0 : L.broad ? (i % 2 ? 5 : -4) : r, air: false, hurt: L.broad ? 0.12 : 1 })); });

    // Ash: past them, over them, and he keeps the right-hand side
    const a = [], p = [], put = (L, t, x, up, e, f, yy) => L.push([t, x, yy || y, e || 'lin', up || 0, f]);
    const wx = T => (T - XF.pass) * 32; put(a, XF.walk, m.sx + wx(XF.walk), 0, 'cut', false, 262); put(a, XF.fight - 0.001, m.sx + wx(XF.fight), 0, 'lin', false, 262); put(p, XF.walk, m.sx - wx(XF.walk), 0, 'cut', true, 263); put(p, XF.fight - 0.001, m.sx - wx(XF.fight), 0, 'lin', true, 263);
    let h = aim(S, 'actor', 'reRise', J.body(0, A_[0]), false, y); put(a, XF.fight, h[0] - 128, 0, 'cut', false); put(a, A_[0] - 0.07, h[0] - 30, 0, 'in', false); put(a, A_[0], h[0], h[1], 'lin', false); put(a, A_[0] + 0.1, h[0] + 18, 46, 'out', false);
    let b = J.body(0, A_[1]); put(a, A_[1] - 0.2, b[0] + 44, y - b[1] + 14, 'out', true); put(a, A_[1], b[0] + 23, Math.max(0, y - 19 - b[1]), 'in', true); m.boot = [b[0], b[1]];
    h = aim(S, 'actor', 'cutC', J.body(1, A_[2]), true, y); put(a, A_[2] - 0.02, h[0] + 3, h[1] + 4, 'in', true); put(a, A_[2], h[0], h[1], 'lin', true); const fl = n < 3; h = aim(S, 'actor', 'reRise', J.body(2, A_[3]), fl, y); put(a, A_[2] + 0.04, h[0] + (fl ? 8 : -8), 0, 'out', fl); put(a, A_[3], h[0], h[1], 'in', fl); put(a, A_[3] + 0.1, h[0] + (fl ? -4 : 6), 30, 'out', fl);
    [['ps1C', 1], ['ps3C', 2], ['ps5C', 0]].forEach(([po, k], i) => { const t = A_[4 + i], g = [0.2, 0.13, 0.09][i]; b = J.body(k, t); h = aim(S, 'actor', po, b, true, y); put(a, t - g, h[0] + 46 - i * 10, h[1] + (i % 2 ? -26 : 22), 'out', true); put(a, t, h[0], h[1], 'in', true); });
    put(a, XF.both - 0.08, cx + 62, 86, 'out', true); put(a, XF.both, cx + 6, 78, 'in', true); put(a, XF.both + 0.1, cx - 92, 44, 'lin', true); const lx = Math.max(96, cx - 178); put(a, XF.skid, lx + 22, 0, 'lin', true); put(a, XF.skid + 0.3, lx, 0, 'out', true); put(a, XF.skid + 0.32, lx, 0, 'cut', false);
    put(a, XF.toss, lx + 6, 0, 'cut', false); put(a, XF.toss + 0.4, lx + 14, 0, 'out', false); const rx = Math.min(AW - 70, cx + 150); put(a, 8.28, lx + 14, 0, 'cut', false); put(a, 8.86, rx + 8, 0, 'io', false); put(a, 9.02, rx + 26, 0, 'out', true); put(a, XF.grab, rx - 4, 46, 'rise', true); put(a, XF.run - 0.01, rx - 26, 40, 'lin', true);
    // Simon: the left-hand side
    b = J.body(0, S_[0]); h = aim(S, 'partner', 'ri', b, false, y); put(p, XF.fight, 96, 0, 'cut', false); put(p, S_[0] - 0.2, h[0] - 40, 0, 'lin', false); put(p, S_[0], h[0], h[1], 'rise', false); put(p, S_[0] + 0.2, h[0] - 18, h[1] + 22, 'out', false); put(p, 5.3, h[0] - 52, 0, 'fall', false);
    [['axL', 0, 0.2], ['spCut', 0, 0.12], ['gl', 1, 0.09], ['fl', 2, 0.07]].forEach(([po, k, g], i) => { const t = S_[1 + i]; b = J.body(k, t); h = aim(S, 'partner', po, b, false, y); put(p, t - g, h[0] - 44 + i * 9, h[1] + (i % 2 ? 20 : i ? -22 : 26), 'out', false); put(p, t, h[0], h[1], 'in', false); });
    put(p, XF.both - 0.08, cx - 62, 92, 'out', false); put(p, XF.both, cx - 6, 84, 'in', false); put(p, XF.both + 0.1, cx + 92, 44, 'lin', false); const qx = Math.min(AW - 58, cx + 182); put(p, XF.skid, qx - 22, 0, 'lin', false); put(p, XF.skid + 0.16, qx, 0, 'out', true);
    const yF = Math.max(296, ...J.L.map(L => L.y + 2)); put(p, 7.88, qx, 0, 'cut', true); put(p, XF.take, qx - 6, 84 + yF - y, 'rise', true, yF); put(p, XF.spin[0] - 0.16, qx - 8, 112 + yF - y, 'out', true, yF); XF.spin.forEach((t, k) => { b = J.body(2 - k, t); put(p, t, b[0] + (one ? 26 - k * 26 : 0), Math.max(8, yF - 25 - b[1]), k ? 'lin' : 'in', true, yF); });
    const dx = Math.max(110, cx - 150); put(p, XF.down, dx + 20, 0, 'lin', true); put(p, XF.down + 0.16, dx, 0, 'out', true); put(p, XF.down + 0.17, dx, 0, 'cut', false); put(p, XF.run, dx, 0, 'cut', false);
    // the two runs, each in a picture of its own; then across the lake for real
    for (let i = 0; i <= 16; i++) { const t = lerp(XF.run, XF.skate - 0.01, i / 16); put(a, t, lerp(240, 196, i / 16) + 3 * Math.sin(i * 0.9), 2.4 * Math.abs(Math.sin((t - XF.run) / 0.21 * Math.PI)), i ? 'lin' : 'cut', true, 270); } for (let i = 0; i <= 10; i++) { const t = lerp(XF.skate, XF.wide - 0.01, i / 10); put(p, t, lerp(392, 446, i / 10) + 4 * Math.sin((t - XF.skate) / 0.4 * TAU), 0, i ? 'lin' : 'cut', false, 270); }          // (each push takes him a little ahead)
    const W = xfWalls(S); for (let i = 0; i <= 14; i++) { const t = lerp(XF.wide, XF.stop, i / 14), k = xfAlong(t), l = (w, L, f, d) => L.push([t + d, lerp(w.x0, w.x1, k), lerp(w.y0, w.y1, k) + 1, i ? 'lin' : 'cut', 0, f]); l(W.o, a, true, 0); l(W.v, p, false, 0.012); }
    // and at the end they walk past each other again, on our side of what still burns
    const ex = cx - 6, w2 = T => (T < XF.tap ? (T - XF.tap) * 36 - 23 : T < XF.tap + 0.16 ? (T - XF.tap) * 12 - 23 : (T - XF.tap - 0.16) * 88 - 21); for (const t of [XF.after, XF.tap, XF.tap + 0.16, XF.end]) { put(a, t, ex + w2(t), 0, t === XF.after ? 'cut' : 'lin', false, 307); put(p, t, ex - w2(t), 0, t === XF.after ? 'cut' : 'lin', true, 317); }
    m.cuts = xfCuts(S, J); S.a.partner.maskAt = S.t0 + XF.mask; S.path = { actor: a, partner: p }; return S.path;
  };
  // the sword on its way: from his hand, through all of them, into the other's; and back over them
  const fly = (S, T) => {
    const m = S.mem, J = S.J; if (T < XF.toss || (T >= XF.take && T < XF.back) || T >= XF.grab) return null; const bk = T >= XF.back;
    if (!m.f0) { const s = sword(S, 'actor', XF.toss), e = sword(S, 'partner', XF.take); m.f0 = [[XF.toss, s[1][0], s[1][1]], ...XF.thru.map((t, k) => { const b = J.body(k, t); return [t, b[0] + (J.n === 1 ? (k - 1) * 24 : 0), b[1]]; }).sort((a, b) => a[1] - b[1]).map((v, k) => [XF.thru[k], v[1], v[2]]), [XF.take, e[0][0], e[0][1]]]; }
    if (!bk) { const L = m.f0; let i = 0; while (i < L.length - 2 && L[i + 1][0] <= T) i++; const u = (T - L[i][0]) / (L[i + 1][0] - L[i][0]); return { x: lerp(L[i][1], L[i + 1][1], u), y: lerp(L[i][2], L[i + 1][2], u), an: -0.6 + (T - XF.toss) * 34, flip: false }; }
    if (!m.f1) m.f1 = [sword(S, 'partner', XF.back)[1], sword(S, 'actor', XF.grab)[0]]; const u = (T - XF.back) / (XF.grab - XF.back), [s, e] = m.f1; return { x: lerp(s[0], e[0], u), y: lerp(s[1], e[1], u) - 4 * 44 * u * (1 - u), an: -1.2 + (T - XF.back) * 30, flip: false };
  };
  const RAG = [XF.touch + 0.0, 0.219], walkA = pre => { const L = []; for (let i = 0; i < 14; i++) { const t = XF.walk + i * RAG[1]; if (t > XF.fight) break; L.push([t, (i === 7 || i === 8 ? 'xfTouch' : pre) + (i % 4), i === 7 ? 0.14 : RAG[1], 'lin']); } return L; }, walkB = () => { const L = [], n = Math.round((XF.tap - XF.after) / 0.206), dt = (XF.tap - XF.after) / n; for (let i = 0; i <= n; i++) L.push([XF.after + i * dt, (i === n ? 'xfTouch' : 'xfWalk') + (i % 4), i === n ? 0.14 : dt, 'lin']); for (let i = 1, t = XF.tap + 0.2; t < XF.end - 0.04; i++, t += 0.15) L.push([t, (i < 2 ? 'xfTouch' : 'xfWalk') + ((n + i) % 4), 0.15, 'lin']); return L; };
  const inSet = T => (T >= XF.walk && T < XF.fight) || (T >= XF.run && T < XF.wide) || (T >= XF.far && T < XF.after), spinning = T => T > XF.spin[0] - 0.13 && T < XF.down + 0.05;
  Duo.move('crossfire', {
    noCut: true, dashAt: null,
    lead: [[0.14, 'ulCall', 0.12], [1.3, 'xfWalk0', 0.01]], tail: [[0.3, 'vic', 0.2], [0.8, 'settle', 0.2], [1.1, 'idle', 0.25]], end: 0.9,
    blows: [
      hit(A_[0], { hop: 0, wt: 6, str: 0.6, mag: 0.2 }), his(S_[0], { hop: 0, wt: 5, str: 0.9 }), hit(A_[1], { hop: 0, wt: 6, str: 0.4, mag: 0.15 }), hit(A_[2], { hop: 1, wt: 5, str: 0.35, mag: 0.1 }), hit(A_[3], { hop: 2, wt: 5, str: 0.35, mag: 0.1 }), his(S_[1], { hop: 0, wt: 6, str: 0.7 }),
      hit(A_[4], { hop: 1, wt: 5, str: 0.3, mag: 0.1 }), his(S_[2], { hop: 0, wt: 5, str: 0.6 }), hit(A_[5], { hop: 2, wt: 4, str: 0.2, mag: 0.08 }), his(S_[3], { hop: 1, wt: 4, str: 0.45 }), hit(A_[6], { hop: 0, wt: 4, str: 0.2, mag: 0.07 }), his(S_[4], { hop: 2, wt: 4, str: 0.45 }),
      hit(XF.both, { hop: 0, all: true, wt: 8, str: 0.4, mag: 0.1 }), his(XF.both + 0.02, { hop: 0, all: true, wt: 6, str: 0.4, quiet: true }),
      hit(XF.thru[0], { hop: 0, wt: 5, str: 0.46, mag: 0.14 }), hit(XF.thru[1], { hop: 1, wt: 5, str: 0.47, mag: 0.13 }), hit(XF.thru[2], { hop: 2, wt: 5, str: 0.47, mag: 0.13 }),
      his(XF.spin[0], { hop: 2, wt: 6, str: 0.51, el: 'fire' }), his(XF.spin[1], { hop: 1, wt: 6, str: 0.51, el: 'fire' }), his(XF.spin[2], { hop: 0, wt: 6, str: 0.52, el: 'fire' }),
      hit(XF.cross, { hop: 0, all: true, wt: 8, str: 0.4, mag: 0.1 }), his(XF.cross + 0.05, { hop: 0, all: true, wt: 6, str: 0.4 }),
      hit(XF.hit, { hop: 0, all: true, wt: 18, str: 2.8, mag: 0.7, push: { clean: 0.3, good: 0.15 } }), his(XF.crash, { hop: 0, all: true, wt: 14, str: 2.2, quiet: true }),
    ],
    pair: Object.assign({}, P0, {
      finish: XF.finish, path: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null, land: null, fx: null, partnerBlend: null,
      bareAt: XF.bare, bladeOff: [[XF.toss, XF.grab]], heldSword: (q, p) => (q >= XF.take && q < XF.back ? { ang: p.wb } : null),
      lines: [[2.12, 'duelist', 'Mind if I borrow it?', 0.72], [3.3, 'hero', 'Bring it back.', 0.6]],
      title: [XF.touch + 0.12, [['CROSS', 'duelist'], ['FIRE', 'hero']], 0.9],
      keys: [[0, 'idle', 0.01]],
      slow: [[A_[1] - 0.02, 0.16, 0.5], [XF.take - 0.03, 0.2, 0.35], [XF.hit - 0.14, 0.1, 0.5]],
      shots: [
        [1.2, () => [300, 190], 1.28, 0, 0.05], [XF.touch - 0.02, () => [300, 192], 1.5, 0.05, 0.02], [XF.touch + 0.3, () => [300, 190], 1.36, 0.5, 0.01],
        [XF.fight, A => [A.J.of(0).x - 50, 236], 1.7, 0, 0.05], [A_[0] + 0.03, A => [lerp(A.J.at(0, S_[0]).x, A.J.of(0).x, 0.45), 212], 1.38, 0.16], [S_[0] + 0.05, A => [lerp(A.J.at(0, A_[1]).x, 300, 0.3), 188], 1.26, 0.24], [A_[1] - 0.04, A => [A.J.at(1, A_[2]).x - 40, 208], 1.4, 0.12], [A_[3] + 0.06, A => [A.S.mem.cx - 6, 190], 1.34, 0.2],
        [A_[4] - 0.1, A => [A.S.mem.cx + 6, 180], 1.62, 0.26], [S_[2] + 0.08, A => [A.S.mem.cx, 176], 1.8, 0.42], [XF.both + 0.04, A => [A.S.mem.cx, 196], 1.22, 0.1],
        [XF.skid + 0.02, (A, T) => { const o = Duo.at(A.S, 'partner', T); return [o.x + 10, 263]; }, 3.1, 0, 0.3], [XF.bare + 0.2, (A, T) => { const o = Duo.at(A.S, 'actor', T); return [o.x + 14, 258]; }, 2.7, 0, 0.3],
        [XF.toss + 0.02, A => [A.S.mem.cx, 196], 1.3, 0.1], [XF.thru[1], (A, T) => { const o = Duo.at(A.S, 'partner', Math.max(T, XF.take - 0.06)); return [o.x - 38, o.y - o.up - 30]; }, 1.85, 0.15, 0.05], [XF.spin[0] - 0.14, A => [A.S.mem.cx + 10, 188], 1.3, 0.14], [XF.spin[2], A => [A.S.mem.cx - 24, 204], 1.26, 0.18], [XF.down + 0.1, A => [A.S.mem.cx - 20, 214], 1.24, 0.2], [XF.back + 0.05, A => [A.S.mem.cx + 60, 218], 1.4, 0.26],
        [XF.run, () => [300, 222], 1.42, 0, 0.05], [XF.skate, () => [340, 222], 1.42, 0, 0.05],
        [XF.wide, A => [A.S.mem.cx, 186], 1.04, 0, 0.02], [XF.quiet - 0.1, A => [A.S.mem.cx, 200], 1.22, 0.9, 0.015], [XF.close, A => [A.S.mem.cx, 208], 1.34, 0.24], [XF.hit + 0.05, A => [A.S.mem.cx, 196], 1.06, 0.04],
        [XF.far, () => [322, 184], 1.2, 0, -0.05], [XF.part, () => [324, 172], 1.08, 0.7, 0.03], [XF.crash - 0.02, () => [324, 176], 1.14, 0.06, -0.05], [XF.after, A => [A.S.mem.cx - 4, 243], 1.5, 0, 0.03], [XF.tap - 0.05, A => [A.S.mem.cx - 4, 254], 1.78, 0.1, 0.02],
      ],
      kit: {
        setup, prep: XF_PREP,
        poses: {
          actor: [[0, 'xfWalk0', 0.01], ...walkA('xfWalk'), [XF.fight, 'brDart', 0.01], [A_[0] - 0.09, 'reLow', 0.08], [A_[0], 'reRise', 0.06, 'in'], [A_[0] + 0.12, 'reUp', 0.08, 'out'], [A_[1] - 0.2, 'psCoil', 0.14], [A_[1], 'ps3X', 0.06, 'in'], [A_[1] + 0.07, 'coilC', 0.06], [A_[2], 'cutC', 0.06, 'in'], [A_[2] + 0.07, 'reLow', 0.06], [A_[3], 'reRise', 0.06, 'in'], [A_[3] + 0.12, 'reUp', 0.1, 'out'],
            [A_[4] - 0.13, 'coilC', 0.14], [A_[4], 'ps1C', 0.06, 'in'], [A_[5] - 0.1, 'ps2G', 0.14], [A_[5], 'ps3C', 0.06, 'in'], [A_[6] - 0.08, 'ps4G', 0.12], [A_[6], 'ps5C', 0.05, 'in'], [XF.both - 0.07, 'psCoil', 0.1], [XF.both, 'brPassA', 0.05, 'in'], [XF.skid, 'brSkidA', 0.1], [XF.skid + 0.2, 'brSkidB', 0.14], [XF.toss - 0.14, 'cfPassLoad', 0.22], [XF.toss, 'cfPass', 0.1, 'in'], [XF.toss + 0.14, 'cfRelease', 0.12, 'out'], [XF.toss + 0.46, 'cfWatch', 0.2],
            [8.26, 'cfSpring', 0.1], ...cyc(['cfSprint', 'dash'], 8.36, 8.8, 0.11), [8.9, 'brSkidB', 0.1], [9.04, 'cfSpring', 0.12], [9.18, 'cfReach', 0.12], [XF.grab, 'cfGrab', 0.08], [XF.run - 0.01, 'cfCrown', 0.14], ...cyc(['xfRun0', 'xfRun1', 'xfRun2', 'xfRun3'], XF.run, XF.skate, 0.105), ...cyc(['xfRun0', 'xfRun1', 'xfRun2', 'xfRun3'], XF.wide, XF.cross - 0.06, 0.105),
            [XF.cross, 'brPassA', 0.06, 'in'], [XF.stop - 0.1, 'brSkidA', 0.12], [XF.stop + 0.1, 'brSkidB', 0.2], [XF.quiet + 0.5, 'brStand', 0.4], [XF.close - 0.05, 'brStand', 0.1], [XF.close + 0.12, 'cfRelease', 0.1, 'in'], [XF.hit + 0.3, 'cfWatch', 0.2], ...walkB(), [XF.end, 'brStand', 0.24]],
          partner: [[0, 'xfWalk0', 0.01], ...walkA('xfWalk'), [XF.fight, 'fcDrive', 0.01], [S_[0] - 0.12, 'riG', 0.12], [S_[0], 'ri', 0.06, 'in'], [S_[0] + 0.1, 'riF', 0.08, 'out'], [S_[0] + 0.26, 'axA', 0.1], [5.3, 'siA', 0.12], [5.5, 'fcGlide', 0.14], [S_[1] - 0.14, 'lpG', 0.12], [S_[1], 'axL', 0.06, 'in'], [S_[1] + 0.12, 'axF', 0.1], [S_[2] - 0.1, 'spG', 0.12], [S_[2], 'spCut', 0.06, 'in'], [S_[3] - 0.08, 'glG', 0.1], [S_[3], 'gl', 0.05, 'in'], [S_[4] - 0.06, 'flG', 0.08], [S_[4], 'fl', 0.05, 'in'], [XF.both - 0.06, 'cfFold', 0.06], [XF.both, 'cfDouble', 0.05, 'in'],
            [XF.skid, 'cfSkid', 0.1], [XF.bare - 0.12, 'mkFace', 0.14], [XF.bare, 'mkPull', 0.1, 'in'], [XF.bare + 0.16, 'mkSwing', 0.14, 'out'], [7.86, 'cfWait', 0.2], [XF.take - 0.09, 'cfTake', 0.085, 'out'], [XF.take + 0.05, 'cfShow', 0.09], [XF.spin[0] - 0.24, 'cfOpen', 0.13, 'out'], [XF.spin[0] - 0.04, 'cfDouble', 0.06, 'in'], [XF.spin[2], 'cfSweep', 0.08], [XF.down, 'cfSkid', 0.1], [XF.back - 0.12, 'cfUnder', 0.14], [XF.back, 'cfSend', 0.09, 'in'], [XF.back + 0.14, 'cfHigh', 0.12, 'out'],
            ...cyc(['xfSkate0', 'xfSkate1', 'xfSkate2', 'xfSkate1'], XF.skate, XF.wide, 0.2, 'io'), ...cyc(['xfSkate0', 'xfSkate1', 'xfSkate2'], XF.wide, XF.cross - 0.06, 0.2, 'io'), [XF.cross + 0.05, 'cfDouble', 0.06, 'in'], [XF.stop, 'cfSkid', 0.14], [XF.quiet + 0.26, 'mkSwing', 0.24], [XF.mask - 0.24, 'mkHold', 0.2], [XF.mask - 0.1, 'mkPull', 0.12], [XF.mask, 'mkFace', 0.1], [XF.close, 'idle', 0.14], [XF.close + 0.12, 'cfSnap', 0.09, 'in'], [XF.hit + 0.3, 'cfEnd', 0.16], ...walkB(), [XF.end, 'salute', 0.22]],
        },
        turns: {
          actor: [[A_[0] + 0.1, A_[1] - 0.06, 0, -360, 26], [A_[3] + 0.08, A_[4] - 0.12, 0, 360, 26], [A_[4] + 0.03, A_[5] - 0.09, 0, 360, 25], [A_[5] + 0.02, A_[6] - 0.05, 0, 360, 25], [9.06, XF.grab - 0.03, 0, -360, 26]],
          partner: [[S_[0] + 0.12, 5.26, 0, -360, 26], [S_[1] + 0.05, S_[2] - 0.08, 0, 360, 25], [S_[2] + 0.02, S_[3] - 0.05, 0, 360, 25], [7.9, XF.take - 0.06, 0, 360, 26], [XF.spin[0] - 0.24, XF.spin[0] - 0.1, 0, -46, 25, 'out'], [XF.spin[0] - 0.1, XF.down - 0.04, -46, 1080, 25]],
        },
        ghosts: [[XF.fight, A_[0], 'actor'], [A_[4] - 0.2, XF.skid, 'actor', 0.035], [XF.fight, S_[0], 'partner'], [S_[1] - 0.2, XF.skid, 'partner', 0.035], [8.3, 8.9, 'actor'], [XF.wide, XF.stop, 'actor', 0.05], [XF.wide, XF.stop, 'partner', 0.05]],
        trails: [...[A_[0], A_[2], A_[3], A_[4], A_[5], A_[6]].map(t => [t - 0.09, t + 0.08, 'actor', BX_FIRE, 0.1]), ...S_.map(t => [t - 0.09, t + 0.08, 'partner', BX_VIO, 0.1]), [XF.both - 0.06, XF.both + 0.16, 'actor', BX_FIRE, 0.1], [XF.both - 0.06, XF.both + 0.16, 'partner', BX_VIO, 0.1]],
        sets: [[XF.walk, XF.fight], [XF.run, XF.wide], [XF.far, XF.after]],
        sil: [[XF.walk, XF.fight, 'actor', '#07040f', '#ffa040', -1], [XF.walk, XF.fight, 'partner', '#07040f', '#a88cff', 1]],
        hides: (w, T) => { const foe = typeof w === 'number'; if (T >= XF.far && T < XF.after) return true; if (T >= XF.walk && T < XF.fight) return foe; if (T >= XF.run && T < XF.skate) return w !== 'actor'; if (T >= XF.skate && T < XF.wide) return w !== 'partner'; return false; },
        stops: [[A_[0], 0.06], [S_[0], 0.06], [A_[1], 0.09], [A_[2], 0.04], [A_[3], 0.05], [S_[1], 0.07], [A_[4], 0.04], [S_[2], 0.035], [A_[5], 0.03], [XF.both, 0.12], [XF.thru[1], 0.04], [XF.spin[1], 0.05], [XF.cross, 0.05], [XF.hit, 0.05]],
        ink: [[XF.hit + STEP, { tones: ['#7a48e4', '#0a0416', '#ff7a1c'], n: 7, at: S => [S.mem.cx, 236], art: (q, k, S, ac) => { const x = S.mem.cx, y = 212, c = k === 2 ? '#7a48e4' : ac, f = k === 1 ? '#7a48e4' : '#0a0416'; for (const s of [-1, 1]) for (const e of [-1, 1]) { Duo.brush(q, x - e * 6, y - e * s * 3, x + e * 380, y + e * s * 176, s > 0 ? 22 : 30, c, 40 + s * 3 + e + k * 9); } Duo.figure(q, View.of(S.a.actor), 'xfTouch0', x - 178, 324, 3, f, null, false); Duo.figure(q, View.of(S.a.partner), 'xfTouch0', x + 178, 324, 3, f, null, true); } }]],
        shakes: [[A_[0], 4, 0.2], [S_[0], 4, 0.2, 1], [A_[1], 5, 0.22, -1], [A_[2], 4, 0.15], [A_[3], 4, 0.18], [S_[1], 5, 0.2, 1], [A_[4], 4, 0.14, -1], [S_[2], 4, 0.12, 1], [A_[5], 4, 0.12, -1], [S_[3], 3, 0.1, 1], [A_[6], 3, 0.1, -1], [XF.both, 7, 0.35], [XF.thru[1], 4, 0.2, 1], [XF.spin[1], 6, 0.3, -1], [XF.spin[2] + 0.13, 6, 0.35], [XF.run, 2, 0.8], [XF.skate, 2, 0.8], [XF.cross, 7, 0.4], [XF.close, 3, 0.26], [XF.hit + STEP * 4, 12, 0.6], [XF.far + 0.04, 5, 0.5], [XF.part, 4, 0.7], [XF.crash, 13, 0.8], [XF.crash + 0.6, 4, 0.8]],
        punch: [[A_[0], 0.08, 0.2], [S_[0], 0.08, 0.2], [A_[1], 0.12, 0.25], [S_[1], 0.1, 0.2], [XF.both, 0.16, 0.3], [XF.take, 0.1, 0.3], [XF.spin[1], 0.1, 0.25], [XF.cross, 0.1, 0.3], [XF.hit + STEP * 4, 0.18, 0.4]],
        glow: (T, S) => { const L = [], cx = S.mem.cx, f = 0.86 + 0.14 * hash2(Math.floor(T * 14), 1, 2); if (T > XF.cross - 0.2 && T < XF.hit) { L.push([cx + 130, 236, 130, [255, 120, 40], 0.17 * f], [cx - 120, 296, 140, [255, 120, 40], 0.2 * f], [cx - 130, 236, 130, [90, 50, 220], 0.12 * f], [cx + 120, 296, 140, [90, 50, 220], 0.12 * f]); } if (T > XF.hit && T < XF.far) L.push([cx, 240, 240, [255, 150, 100], 0.3 * clamp(1.5 - (T - XF.hit) * 4, 0.12, 1)]); if (T > XF.after) L.push([cx, 286, 110, [255, 120, 60], 0.08]); if (T > XF.fight && T < XF.run) for (const c of S.mem.cuts) if (T > c.t) { const a = 0.1 + 0.26 * Math.exp(-(T - c.t) * 5); L.push([c.X, c.Y - 14, 74, c.who ? [110, 70, 240] : [255, 120, 44], a * f]); } const s = fly(S, T); if (s) L.push([s.x, s.y, 80, [255, 140, 60], 0.3]); if (spinning(T)) { const o = Duo.at(S, 'partner', T); L.push([o.x, o.y - o.up - 25, 110, [230, 130, 160], 0.3]); } return L; },
        lit: (T, x) => (T >= XF.run && T < XF.skate ? { shade: 0.3, rimR: 1, rimL: 0.1 } : T >= XF.skate && T < XF.wide ? { shade: 0.3, rimL: 1, rimR: 0.1 } : T > XF.cross && T < XF.far && Duo.live() && Math.abs(x - Duo.live().mem.cx) > 126 ? (x < Duo.live().mem.cx ? { shade: 0.06, rimR: 1, rimL: 0.25 } : { shade: 0.06, rimL: 1, rimR: 0.25 }) : null),          // (by the wall each of them has left)
        snd: [[XF.walk + 0.6, 'step'], [XF.walk + 1.05, 'step'], [XF.touch, 'clash'], [XF.touch + 0.05, 'rvGlint'], [XF.touch + 0.1, 'gWhoosh'], [XF.fight, 'brBlink'], [A_[0], 'flare'], [XF.fight + 0.1, 'skate'], [S_[0], 'csLock'], [A_[1] - 0.2, 'whoosh'], [A_[1], 'gPound'], [A_[2], 'heavy'], [A_[3], 'flare'], [S_[1], 'csLock'], [A_[4], 'windA'], [S_[2], 'csLock'], [A_[5], 'windB'], [S_[3], 'csLock'], [A_[6], 'windC'], [S_[4], 'csLock'], [XF.both, 'flBurst'], [XF.skid, 'brSkid'], [XF.bare, 'ting'], [XF.toss, 'windC'], [XF.toss + 0.03, 'itemToss'], [XF.thru[0], 'flare'], [XF.thru[2], 'heavy'], [XF.take, 'flCatch'], [XF.take + 0.1, 'ignite'], [XF.spin[0] - 0.12, 'gWhoosh'], [XF.spin[0], 'csLock'], [XF.spin[2], 'heavy'], [XF.spin[2] + 0.13, 'splash'], [XF.back, 'itemToss'], [XF.grab, 'flCatch'],
          [XF.run, 'splash'], [XF.run + 0.05, 'cxSwellFire'], [XF.skate, 'skate'], [XF.skate + 0.05, 'storm'], [XF.wide, 'gWhoosh'], [XF.cross, 'flBurst'], [XF.cross + 0.04, 'csBolt'], [XF.stop, 'brSkid'], [XF.mask, 'dClose'], [XF.close, 'gWind'], [XF.hit, 'ultBoom'], [XF.hit + 0.05, 'flBurst'], [XF.far, 'gRumble'], [XF.part - 0.06, 'wave'], [XF.part + 0.1, 'gRumble'], [XF.fall, 'gWind'], [XF.crash, 'ultBoom'], [XF.crash + 0.04, 'wave'], [XF.crash + 0.1, 'splash'], [XF.crash + 0.6, 'mgRain'], [XF.after, 'mgRain'], [XF.after + 0.3, 'sbHiss'], [XF.tap, 'ting']],
        back(q, T, S) { if (T >= XF.walk && T < XF.fight) return xfMoon(q, T, S); if (T >= XF.run && T < XF.skate) return xfChase(q, T, S, 'actor'); if (T >= XF.skate && T < XF.wide) return xfChase(q, T, S, 'partner'); if (T >= XF.far && T < XF.after) return xfFar(q, T, S); },
        floor(q, T, S) {
          if (T >= XF.far && T < XF.after) return; const set = inSet(T); if (!set) xfLines(q, T, S);
          if (T >= XF.wide && T < XF.far) xfX(q, T, S, 'mir', xfTall); if (T >= XF.after) xfX(q, T, S, 'mir', xfBurn);
          if (T >= XF.walk && !(T >= XF.skate && T < XF.wide)) xfMirror(q, T, S, 'actor', set && T < XF.fight ? '#05030c' : '#2a1024'); if (T >= XF.walk && !(T >= XF.run && T < XF.skate)) xfMirror(q, T, S, 'partner', set && T < XF.fight ? '#05030c' : '#140c3a');
        },
        mid: [
          { y: () => 199, draw(q, T, S) { if (T >= XF.wide && T < XF.far) xfX(q, T, S, 'far', xfTall); else if (T >= XF.after) xfX(q, T, S, 'far', xfBurn); } },
          { y: () => 299, draw(q, T, S) { if (T >= XF.wide && T < XF.far) { if (T > XF.cross) { const u = clamp((T - XF.close) / (XF.hit - XF.close), 0, 1); xfHeart(q, T, S.mem.cx, 278, (50 + 62 * u) * Math.min(1, (T - XF.cross) * 9), 13 + 24 * u); } xfX(q, T, S, 'near', xfTall); } else if (T >= XF.after) xfX(q, T, S, 'near', xfBurn); } },
          { y: () => 291, draw(q, T, S) { const d = T - XF.both - 0.02; if (d < 0 || T > XF.skid) return; const c = S.mem.cuts.find(c => c.t === XF.both); XFP.open(-8, 120, AW + 8, 332); xfCrown(c.x, 291, d, 92, 5); XFP.close(q); } },
          { y: () => 292, draw(q, T, S) { const m = S.mem; if (T < XF.spin[0] || T > XF.run) return; XFP.open(m.cx - 300, 120, m.cx + 300, 330); let any = false; for (const [x, y, t] of m.fell) if (T > t && T < t + 1.2) { xfCrown(x, y + 2, T - t, 38, Math.round(x)); any = true; } if (any) XFP.close(q); } },
          { y: () => 286, draw(q, T, S) { for (const [t, w, dir, size] of XF_SKIDS) { if (T < t || T > t + 0.5) continue; const o = Duo.at(S, w, t + 0.12), d = T - t; XFP.open(o.x - 110, o.y - 110, o.x + 110, o.y + 24); xfCrown(o.x + dir * (size * 0.8 + 50 * d), o.y - 2, d * 1.7, size, Math.round(t * 50)); XFP.close(q); } } },
          { y: () => 296, draw(q, T, S) { if (T >= XF.after || (T > XF.spin[0] && T < XF.run)) xfSunk(q, T, S); } },
        ],
        front(q, T, S) {
          const m = S.mem, cx = m.cx;
          // the touch: two blades, a few hot bits off them
          for (const t of [XF.touch, XF.tap]) { const d = T - t; if (d >= 0 && d < 0.4) { const b = Duo.blade(S, 'actor', t), x = b[1][0] - 1, y = b[1][1] + 6; for (let i = 0; i < 16; i++) { const a = -Math.PI * hash2(i, 1, 95), v = 40 + 90 * hash2(i, 2, 95), k = 1 - Math.exp(-d * 6); if (d > 0.18 + 0.22 * hash2(i, 3, 95)) continue; Duo.rect(q, x + Math.cos(a) * v * k * 0.6, y + Math.sin(a) * v * k * 0.5 + 90 * d * d, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? (d < 0.1 ? '#fff0bc' : '#ff8426') : d < 0.1 ? '#f4ecff' : '#a678ee'); } } }
          if (T > XF.run + 0.03 && T < XF.skate) xfWake(q, T, S, 'actor'); if (T > XF.skate + 0.03 && T < XF.wide) xfWake(q, T, S, 'partner');          // (water, wall, wake: one new thing a frame)
          if (T < XF.run && T > XF.fight) for (const c of m.cuts) xfGash(q, T, c, S);
          const s = fly(S, T); if (s) xfFlying(q, T, s.x, s.y, s.an, s.flip);
          if (spinning(T)) { const o = Duo.at(S, 'partner', T), g = smooth(clamp((T - XF.spin[0] + 0.13) / 0.15, 0, 1)), out = clamp((XF.down + 0.05 - T) / 0.12, 0, 1); xfWheel(q, T, o.x, o.y - o.up - 25, 38 + 14 * g, -1, Math.max(0.05, 0.12 + 0.88 * g) * Math.max(0.08, out)); }          // (the two trails get longer as he gets round faster)
          // the drops, hanging
          if (T > XF.cross && T < XF.hit) { const d = T - XF.cross, k = 1 - Math.exp(-d * 5), fall = Math.max(0, T - XF.close) ** 2 * 260; XFP.open(-8, 34, AW + 8, 330); for (let i = 0; i < 120; i++) { const r = hash2(i, 4, 96) ** 6 * 2.6 + 0.7, a = hash2(i, 1, 96) * TAU, R = 30 + 300 * hash2(i, 2, 96), x = cx + Math.cos(a) * R * k + (hash2(i, 5, 96) - 0.5) * 60, y = 286 - (30 + 190 * hash2(i, 3, 96)) * k + 5 * d * hash2(i, 6, 96) * 3 + fall; if (y > 300) continue; xfDrop(x, y, r, x - cx); } XFP.close(q); }
          const d = T - XF.hit - STEP * 4; if (d > 0 && T < XF.far) { Duo.cel(q, 'xfSplash', T, 20, -8, 34, AW + 16, 296, null, { ph: 0.3, paint: g => { XFP.open(-8, 34, AW + 8, 330); xfCrown(cx, 288, d, 118, 5); XFP.close(g); } }); xfBig(q, T, cx, 232, d); }
          if (T >= XF.after) xfRain(q, T, 95);
        },
        tick() {},
      },
    }),
  });
})();
