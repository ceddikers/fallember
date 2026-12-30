'use strict';
// CLOAKS LINED WITH NIGHT SKY (plan 72, section 4.8; 2026-12-24). The Tailor's present, one for each of them, given the first time the Tailor is beaten
// (js/loosethread.js). Looks only. Worn from the Gate's Outfit tab beside the ??? outfits (js/outfits.js): a fighter wears one or the other, never both.
//   Ash       a long road cloak down to his boots, the red scarf over it
//   Sophie    a short round one tied at the neck with a big white bow
//   Simon     half a cloak, off one shoulder on a silver cord, thrown back so the lining shows
//   Tess      a short one with the hood up; the sky is inside the hood too
//   Celestia  a heavy one to the floor over both shoulders, held shut with a gold pin
// Dark wool outside, a night sky inside. THE STARS STAY WHERE THEY ARE ON THE SCREEN and the cloth moves over them: the lining is kept as a mask (st.night), and
// the sky goes in through it each time the sprite is put on the screen (sprDraw). A copy of the sprite made any other way has a still sky painted in.
// Bank.story.cloaks = { own: { kind: true }, on: { kind: true } }
const Cloaks = {
  NAME: { hero: 'The Long Cloak', mage: 'The Cloak With a Bow', duelist: 'The Half Cloak', archer: 'The Cloak With a Hood', healer: 'The Cloak to the Floor' },
  data() { if (typeof Bank === 'undefined' || !Bank.story) return { own: {}, on: {} }; const D = Bank.story.cloaks || (Bank.story.cloaks = { own: {}, on: {} }); D.own = D.own || {}; D.on = D.on || {}; return D; },
  owns(k) { return !!this.data().own[k]; },
  worn(k) { const f = Fits.force; if (f && k in f) return f[k] === 'night'; const D = this.data(); return !!(D.own[k] && D.on[k]); },
  any() { return Object.keys(this.data().own).length > 0; },
  // all five of them, put on at once; false if they have them already
  give() { const D = this.data(); if (Object.keys(this.NAME).every(k => D.own[k])) return false; for (const k in this.NAME) if (!D.own[k]) { D.own[k] = true; Fits.wear(k, 'night', true); } return true; },
};
// the two sets as one list: false their usual clothes, true the ??? outfit, 'night' the cloak
{
  const w0 = Fits.worn, o0 = Fits.owns, we0 = Fits.wear, li0 = Fits.list, la0 = Fits.label;
  Fits.worn = function (k) { return this.force && k in this.force ? this.force[k] === true : w0.call(this, k) && !Cloaks.worn(k); };
  Fits.now = function (k) { return Cloaks.worn(k) ? 'night' : this.worn(k); };
  Fits.owns = function (k) { return o0.call(this, k) || Cloaks.owns(k); };
  Fits.list = function (k) { return [false].concat(o0.call(this, k) ? [true] : [], Cloaks.owns(k) ? ['night'] : []); };
  Fits.label = function (k, on) { return on === 'night' ? Cloaks.NAME[k] : la0.call(this, k, on); };
  Fits.wear = function (k, on, quiet) {
    const D = this.data(), C = Cloaks.data(); if (on === 'night') { if (!C.own[k]) return false; C.on[k] = true; if (D.on) D.on[k] = false; if (!quiet) Bank.save(); return true; }
    if (on && !D.own[k]) return false;
    C.on[k] = false; if (D.own[k]) return we0.call(this, k, on, quiet); if (!quiet) Bank.save(); return true;
  };
  if (typeof Looks !== 'undefined') { const k0 = Looks.key; Looks.key = function (k) { return k0.call(this, k) + (Cloaks.worn(k) ? '*' : ''); }; }
}

// ---------------------------------------------------------------- the sky: painted once, 256 across, and it repeats
const NC_SKY = [[18, 22, 80], [26, 33, 110], [38, 46, 142], [60, 60, 174], [94, 82, 204]], NC_N = 256;
let ncSkyC = null, ncSkyD = null;
function ncSky() {
  if (ncSkyC) return ncSkyC; const N = NC_N, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), I = g.createImageData(N, N), D = new Uint32Array(I.data.buffer), R = NC_SKY.map(a => packRGB(...a));
  const n1 = (x, y, m, s) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(x - i), h = smooth(y - j), H = (a, b) => hash2(((a % m) + m) % m, ((b % m) + m) % m, s); return lerp(lerp(H(i, j), H(i + 1, j), f), lerp(H(i, j + 1), H(i + 1, j + 1), f), h); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = n1(x / 32, y / 32, 8, 3) * 0.6 + n1(x / 16, y / 16, 16, 4) * 0.4, l = clamp((k - 0.24) * 5.6, 0, 4.4), q = Math.floor(l) + (l % 1 > 0.8 + 0.2 * ((x + y) % 2) ? 1 : 0); D[y * N + x] = R[clamp(q, 0, 4)]; }
  const W1 = packRGB(255, 255, 255), W2 = packRGB(166, 180, 255), W3 = packRGB(255, 226, 180), put = (x, y, v) => { D[((y % N) + N) % N * N + ((x % N) + N) % N] = v; };
  // one small star to each 4 by 4 square or so; then the bigger ones, one to each 13 by 13
  for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) { const h = k => hash2(i, j, 30 + k); if (h(1) < 0.2) continue; put(Math.floor(i * 4.27 + h(2) * 3), Math.floor(j * 4.27 + h(3) * 3), h(4) < 0.6 ? W1 : h(4) < 0.86 ? W2 : W3); }
  for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const h = k => hash2(i, j, 50 + k), x = Math.floor(i * 12.8 + 1 + h(1) * 10), y = Math.floor(j * 12.8 + 1 + h(2) * 10), n = h(3) < 0.14 ? 2 : 1, v = h(4) < 0.3 ? W3 : W2; for (let k = 1; k <= n; k++) for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + a, y + b, k === 1 && n === 2 ? W1 : v); put(x, y, W1); }
  g.putImageData(I, 0, 0); ncSkyD = D; return (ncSkyC = c);
}

// ---------------------------------------------------------------- drawing one: which pixels are lining
const NC = { S1: packRGB(3, 1, 251), S2: packRGB(5, 1, 249), on: null, ramps: {
  hero: ['#090a12', '#171a28', '#2a3044', '#56607e'], mage: ['#130b1e', '#241738', '#3e2a58', '#7a62a0'], duelist: ['#0a0812', '#1a1626', '#302a42', '#6a5f88'], archer: ['#080f0e', '#142220', '#263a35', '#557268'], healer: ['#0a0e1c', '#16203a', '#2a3a5e', '#6078a4'],
}, R: {} };
const ncR = k => NC.R[k] || (NC.R[k] = (([d, m, l, h]) => ({ d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }))(NC.ramps[k]));
const ncFlat = c => ({ d: c, m: c, l: c, h: c, sep: PK('#06070f'), rgb: [10, 12, 40] }), NC_IN = ncFlat(NC.S1), NC_FOLD = ncFlat(NC.S2);
// what has been drawn so far, lifted off, so that something can go in behind it; ncOver puts it back with a dark line round it where it crosses the cloth
function ncLift() { const n = PR.SW * PR.h; if (!NC.c || NC.c.length < n) { NC.c = new Uint32Array(PR.SW * PR.SH); NC.i = new Uint8Array(PR.SW * PR.SH); } NC.c.set(PR.col.subarray(0, n)); NC.i.set(PR.id.subarray(0, n)); PR.col.fill(0, 0, n); PR.id.fill(0, 0, n); }
function ncOver() {
  const { SW, w, h, col, id } = PR, C = NC.c, I = NC.i, sep = PK('#05060e'), solid = i => C[i] && I[i] !== SMEAR;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * SW + x; if (C[i]) { if (I[i] === SMEAR && col[i]) continue; col[i] = C[i]; id[i] = I[i]; } else if (col[i] && ((x > 0 && solid(i - 1)) || (x < w - 1 && solid(i + 1)) || (y > 0 && solid(i - SW)) || (y < h - 1 && solid(i + SW)))) col[i] = sep; }
}
// the lining's pixels taken down as a mask as the sprite is kept: whole sky, and sky in the shade of a fold. A still sky is left in their place
function ncKeep(st, a) {
  const { SW, w, h, col } = PR, L = []; ncSky(); const D = ncSkyD, dk = v => packRGB((v & 255) * 0.5, ((v >> 8) & 255) * 0.5, ((v >> 16) & 255) * 0.62);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * SW + x, c = col[i]; if (c !== NC.S1 && c !== NC.S2) continue; L.push(x, y, c === NC.S2 ? 1 : 0); const v = D[((y + 40) % NC_N) * NC_N + (x + 60) % NC_N]; col[i] = c === NC.S2 ? dk(v) : v; }
  st.ncL = L.length && a > 0.4 ? L : null; st.ncA = a;
}
function ncMask(st) {
  const L = st.ncL; if (!L) { st.night = null; return; } const { w, h } = st, N = st.night = st.night0 = st.night0 || { c: document.createElement('canvas') }; if (N.c.width < w * 2 || N.c.height < h) { N.c.width = w * 2 + 20; N.c.height = h + 10; N.g = null; } N.g = N.g || N.c.getContext('2d');
  const I = N.g.createImageData(w * 2, h), D = new Uint32Array(I.data.buffer), ox = st.ox - PR.ox, oy = st.oy - PR.oy, W = packRGB(255, 255, 255), S = packRGB(4, 3, 16, 132); for (let i = 0; i < L.length; i += 3) { const x = L[i] - ox, y = L[i + 1] - oy; if (x < 0 || y < 0 || x >= w || y >= h) continue; D[y * w * 2 + x] = W; if (L[i + 2]) D[y * w * 2 + w + x] = S; } N.g.clearRect(0, 0, N.c.width, N.c.height); N.g.putImageData(I, 0, 0); N.a = st.ncA; st.ncL = null;
}

// ---------------------------------------------------------------- putting it on the screen
let ncT = null;
function ncShow(g, st, x, y, o) {
  const N = st.night, al = (o.alpha === undefined ? 1 : o.alpha) * N.a; if (al <= 0 || !st.w) return; const M = g.getTransform(), k = M.a, kp = k * (st.sc || 1), { w, h } = st, X0 = M.e + Math.round(x) * k, Y0 = M.f + Math.round(y) * k, s1 = o.flip ? -1 : 1;
  // the same way round as sprDraw puts the sprite: T takes its pixels to the canvas's own
  let T = [s1 * kp, 0, 0, kp, X0 + s1 * st.ox * k, Y0 + st.oy * k]; if (o.roll) { const pv = o.piv || 20, c = Math.cos(o.roll), s = Math.sin(o.roll), a = st.ox * k, b = (st.oy + pv) * k; T = [s1 * c * kp, s * kp, -s1 * s * kp, c * kp, s1 * c * a - s1 * s * b + X0, s * a + c * b + Y0 - pv * k]; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [a, b] of [[0, 0], [w, 0], [0, h], [w, h]]) { const X = T[0] * a + T[2] * b + T[4], Y = T[1] * a + T[3] * b + T[5]; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  x0 = Math.floor(Math.max(x0, 0)); y0 = Math.floor(Math.max(y0, 0)); const W = Math.ceil(Math.min(x1, g.canvas.width)) - x0, H = Math.ceil(Math.min(y1, g.canvas.height)) - y0; if (W <= 0 || H <= 0) return;
  const c = ncT || (ncT = document.createElement('canvas')); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W + 32); c.height = Math.max(c.height, H + 32); } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, W + 1, H + 1); q.imageSmoothingEnabled = false;
  q.setTransform(T[0], T[1], T[2], T[3], T[4] - x0, T[5] - y0); q.drawImage(N.c, 0, 0, w, h, 0, 0, w, h);
  // the sky, from the middle of the canvas out, however the sprite lies
  const cx = Math.round(g.canvas.width / 2), cy = Math.round(g.canvas.height / 2); q.globalCompositeOperation = 'source-in'; q.setTransform(k, 0, 0, k, cx - x0, cy - y0); q.fillStyle = NC.pat || (NC.pat = q.createPattern(ncSky(), 'repeat')); q.fillRect((x0 - cx) / k - 1, (y0 - cy) / k - 1, W / k + 2, H / k + 2);
  q.globalCompositeOperation = 'source-atop'; q.setTransform(T[0], T[1], T[2], T[3], T[4] - x0, T[5] - y0); q.drawImage(N.c, w, 0, w, h, 0, 0, w, h); q.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = al; g.drawImage(c, 0, 0, W, H, x0, y0, W, H); g.restore();
}
{
  const sd0 = sprDraw; sprDraw = function (g, st, x, y, o = {}) { const r = sd0.apply(this, arguments); if (st.night) ncShow(g, st, x, y, o); return r; };
  const sk0 = sprKeep; sprKeep = function (st, line, tint, rim) { if (!NC.on) { st.night = null; return sk0.apply(this, arguments); } const d = NC.on; NC.on = null; d(st); ncKeep(st, 1 - (tint && tint.a > 0 ? tint.a : 0)); const r = sk0.apply(this, arguments); ncMask(st); return r; };
  if (typeof sprFlip === 'function') { const sf0 = sprFlip; sprFlip = function (st, out) { const r = sf0.apply(this, arguments); out.night = null; if (st.night) { const { w, h } = st, N = out.night = out.night0 = out.night0 || { c: document.createElement('canvas') }; N.c.width = w * 2; N.c.height = h; const q = N.c.getContext('2d'); for (const f of [0, 1]) { q.setTransform(-1, 0, 0, 1, f * w + w, 0); q.drawImage(st.night.c, f * w, 0, w, h, 0, 0, w, h); } N.a = st.night.a; } return r; }; }
  if (typeof campSprite === 'function') { const cs0 = campSprite; campSprite = function (g, st, x, y, I) { const r = cs0.apply(this, arguments); if (st.night) ncShow(g, st, x, y, { alpha: 0.86 * g.globalAlpha }); return r; }; }
}

// ---------------------------------------------------------------- the cloth itself
const ncMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), ncOff = (p, x, y) => ({ x: p.x + x, y: p.y + y });
// a point k of the way along a chain
const ncAt = (P, k) => { const z = clamp(k, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)); return ncMix(P[i], P[i + 1], z - i); };
// how far it is blown out behind them, 0 hanging to 1 straight out
const ncBlow = B => { const a = B[0], b = B[B.length - 1]; let L = 0; for (let i = 1; i < B.length; i++) L += Math.hypot(B[i].x - B[i - 1].x, B[i].y - B[i - 1].y); return clamp((Math.abs(a.x - b.x) / (L || 1) - 0.25) * 1.5, 0, 1); };
// the back of it, seen from inside: B its edge behind them, F its edge on the far side, W the wool. flap(k): how much of the way across the edge behind them is
// turned over, so the wool shows; trim: the seam between the two
function ncBack(B, F, W, trim, flap, o = {}) {
  const n = 12, P = [], Q = [], M = [], sag = o.sag == null ? 1.6 : o.sag; for (let i = 0; i <= n; i++) { const k = i / n; for (const [T, C] of [[P, B], [Q, F]]) { const q = ncAt(C, k); q.y = Math.min(q.y, 0.6); T.push(q); } }          // (never into the floor)
  const hem = []; for (let i = 1; i < 6; i++) { const k = i / 6, a = ncMix(P[n], Q[n], k); hem.push(ncOff(a, 0, sag * Math.sin(k * Math.PI) + (i % 2 ? 0.7 : -0.5))); }
  prPart(); prPoly([...P, ...hem, ...Q.slice().reverse()], NC_IN, 0);
  // folds: in the shade, from the neck down, wider as they go
  for (const [f, w, z0] of o.folds || [[0.42, 1.1, 0.16], [0.74, 0.9, 0.3]]) for (let i = 0; i < n; i++) { const k = i / n; if (k < z0) continue; const a = ncMix(P[i], Q[i], f + 0.05 * Math.sin(i * 0.8)), b = ncMix(P[i + 1], Q[i + 1], f + 0.05 * Math.sin((i + 1) * 0.8)); for (let j = 0; j < w * (0.4 + k); j++) prLine(ncOff(a, j, 0), ncOff(b, j, 0), NC.S2, true); }
  for (let i = 0; i < n * 0.22; i++) prLine(P[i], Q[i], NC.S2, true);
  // the hem and the far edge: the wool, turned in
  const H = [P[n], ...hem, Q[n]]; prPart(); for (let i = 0; i < H.length - 1; i++) { prLine(H[i], H[i + 1], W.m); prLine(ncOff(H[i], 0, -1), ncOff(H[i + 1], 0, -1), trim); } for (let i = 0; i < n; i++) { prLine(Q[i], Q[i + 1], W.l); }
  // the edge turned over
  for (let i = 0; i <= n; i++) M.push(ncMix(P[i], Q[i], flap(i / n))); prPart(); prPoly([...P, ncOff(ncMix(P[n], M[n], 0.5), 0, 0.8), ...M.slice().reverse()], W, 0.8);
  for (let i = 1; i < n; i++) { if (i > 2) prLine(ncMix(P[i], M[i], 0.55), ncMix(P[i + 1], M[i + 1], 0.55), W.d, true); prLine(ncOff(P[i], 1, 0), ncOff(P[i + 1], 1, 0), W.l, true); } prPart(); for (let i = 0; i < n; i++) prLine(M[i], M[i + 1], trim);
}

// ---------------------------------------------------------------- ASH: to his boots, the scarf over it
const NC_ASH = { pal: null, get() { return this.pal || (this.pal = Object.assign({}, GCH.pal, { night: true, chars: undefined, R: undefined })); } };
if (typeof Looks !== 'undefined') { const hp = Looks.heroPal; Looks.heroPal = function (base) { return hp.call(this, base === GCH.pal && Cloaks.worn('hero') ? NC_ASH.get() : base); }; }
{
  const h0 = GC.hunterFrame;
  GC.hunterFrame = function (st, J, P, f, opts) {
    const camp = typeof CAMP !== 'undefined' && P === CAMP.heroPal; if (!(P.night || camp) || !Cloaks.worn('hero') || opts.geom || f.dead || !J.tailL) return h0.call(this, st, J, P, f, opts);
    const S = GC.ART_S, a = f.dB * GC.DIR_ANG, c = Math.cos(a), n = Math.sin(a), s = c < -0.3 ? 1 : c > 0.3 ? -1 : -1, away = n < -0.3, W = ncR('hero'), trim = PK('#8a94c8'), low = clamp((GC.BODY.hipH - (J.pel.u - (J.z || 0))) / 12, 0, 1);
    // its two edges, from the shoulders: hanging when he stands, carried out behind him when he is low or on the move (as far as his coat's tails say)
    const edges = () => {
      const at = st.at, hip = { x: at.cx, y: at.cy }, Q = q => { const e = q[q.length - 1], o = q[0]; return { x: (e.x - o.x) * S, y: (e.y - o.y) * S * GC.TILT - (e.u - o.u) * S }; }, tl = Q(J.tailL), tr = Q(J.tailR), dir = c < 0 ? -1 : 1, bl = clamp((-tl.x * dir - 4) / 13, 0, 1), br = clamp((-tr.x * dir - 4) / 13, 0, 1), up = clamp((9 - tl.y) / 14, -0.2, 0.8);
      const run = (x0, y0, L, a0, a1, m, bow, ph) => { const P = []; let x = hip.x + x0, y = hip.y + y0; const N = 9; for (let i = 0; i <= N; i++) { const k = i / N; P.push({ x, y: Math.min(1, y) }); const A = (lerp(a0, a1, m) + bow * (0.5 - k) * (0.4 + 0.6 * m) + (3 + 7 * m) * Math.sin(f.tick * 0.62 - k * 3.4 + ph) * k) * D2R; x += (s < 0 ? 1 : -1) * Math.cos(A) * L / N; y += Math.sin(A) * L / N; } return P; };
      if (away) return [run(-4.4, -6.4, 23, 98, 112, bl, 0, 0), run(4.4, -6.4, 23, 82, 96, br, 0, 1)];
      const mB = clamp(low * 0.9 + bl * 0.5 + up * 0.2, 0, 1), mF = clamp(low * 0.62 + br * 0.5, 0, 1); return [run(s * 3.2, -7.6, 25 + 6 * mB, 108, 186, mB, 40, 0), run(-s * 3.4, -7, 22 + 3 * mF, 80, 136, mF, -14, 1.2)];
    };
    const pa0 = prArt; let rows = 0, done = false;
    prArt = function (R, ...z) {
      if (R.length === 1) rows++; else if (rows > 6 && !done && R.length > 8) {          // (his head is next: the shoulders of it go on first)
        done = true; const at = st.at, x = at.cx, y = at.cy - 6;
        if (away) { const [B, F] = edges(), w = 12, E = []; prPart(); const L = [], G = []; for (let i = 0; i <= w; i++) { L.push(ncAt(B, i / w)); G.push(ncAt(F, i / w)); } prPoly([...L, ...G.reverse()], W, 0.8); G.reverse(); for (const k of [0.3, 0.62]) for (let i = 3; i < w; i++) prLine(ncMix(L[i], G[i], k), ncMix(L[i + 1], G[i + 1], k), W.d, true); void E; }
        else {
          prPart(); prPoly([{ x: x + s * 1, y: y - 3.4 }, { x: x + s * 5.4, y: y - 2.6 }, { x: x + s * 7.2, y: y + 1.6 }, { x: x + s * 7.4, y: y + 5.4 }, { x: x + s * 4.6, y: y + 4.2 }, { x: x + s * 2, y: y + 0.6 }], W, 0.9); prLine({ x: x + s * 7, y: y + 5 }, { x: x + s * 4.4, y: y + 3.8 }, trim, true); prLine({ x: x + s * 4.2, y: y + 3.4 }, { x: x + s * 1.8, y: y + 0.2 }, trim, true);
          prPart(); prPoly([{ x: x - s * 1, y: y - 3 }, { x: x - s * 5, y: y - 2.4 }, { x: x - s * 5.8, y: y + 2.4 }, { x: x - s * 3.4, y: y + 1.2 }], W, 0.9);
        }
      }
      return pa0(R, ...z);
    };
    NC.on = away ? () => { } : () => { const [B, F] = edges(), u = ncBlow(B); ncLift(); ncBack(B, F, W, trim, k => lerp(0.42, 0.16, u) * (0.75 + 0.25 * Math.sin(k * 5 + 0.6)) + 0.12 * (1 - k)); ncOver(); };
    try { return h0.call(this, st, J, P, f, opts); } finally { prArt = pa0; NC.on = null; }
  };
}

// ---------------------------------------------------------------- the other four: each has the edges of the cloth (made to swing with the rest of it) and what goes on over them
const NC_WEAR = {};
const ncChain = (at, dir, n, seg, o = {}) => Object.assign({ at, dir, n, seg, droop: 0.35, K: 8, Z: 0.36, wave: 2, wf: 2.4 }, o);
for (const k of ['mage', 'duelist', 'archer', 'healer']) {
  const A = ART[k], d0 = A.draw, c0 = A.cloth;
  A.cloth = function (p, t) { const c = c0.call(this, p, t), N = NC_WEAR[k]; if (!N || !Cloaks.worn(k)) return c; return Object.assign(c, N.cloth(N.rig(p), clamp(p.lean / 5, 0, 1), clamp((p.drop || 0) / 5, 0, 1), p)); };
  A.draw = function (p, st, o = {}) {
    const N = NC_WEAR[k]; if (!N || !Cloaks.worn(k)) return d0.call(this, p, st, o); const G = N.rig(p), CL = Object.assign({}, fitCloth(this, p, o)), W = ncR(k); if (N.pre) N.pre(CL, G, p);
    const ch0 = castHead, ar0 = prArtRot, el0 = prEll;
    if (k === 'mage') { prArtRot = function (...z) { if (z[0].length > 12) N.under(G, W, CL, p); return ar0(...z); }; prEll = function (c, rx, ry, R, ...z) { if (R !== MAGE.R.sash) el0(c, rx, ry, R, ...z); }; } else castHead = function (...z) { N.under(G, W, CL, p); const r = ch0(...z); if (N.over) N.over(G, W, CL, p); return r; };
    NC.on = () => { if (N.front) N.front(G, W, CL, p); ncLift(); N.back(G, W, CL, p); ncOver(); };
    try { return d0.call(this, p, st, Object.assign({}, o, { cloth: CL })); } finally { castHead = ch0; prArtRot = ar0; prEll = el0; NC.on = null; }
  };
}

// ---------------------------------------------------------------- SOPHIE: short and round, tied with a bow
NC_WEAR.mage = {
  rig: p => mageRig(p), pre(CL) { for (const c of ['sash', 'sash2']) CL[c] = CL[c].map(q => ({ x: 0, y: q.y * 0 - 8 })); },          // (the bow of her dress is under it)
  cloth: (G, f, d) => ({ ncB: ncChain({ x: G.sR.x - 1.5, y: G.sR.y - 1.5 }, 134 + 30 * f + 6 * d, 8, 3.1, { droop: 0.5, wave: 2 + 5 * f, wf: 2.2 + 2 * f, front: 0 }), ncF: ncChain({ x: G.sL.x + 1, y: G.sL.y }, 38 + 50 * f, 8, 2.75, { droop: 0.72, wave: 1.5 + 4 * f, wf: 2.7 + 2 * f, front: 14 }) }),
  back(G, W, CL) { const u = ncBlow(CL.ncB); ncBack(CL.ncB, CL.ncF, W, PK('#c8a8e0'), k => lerp(0.17, 0.1, u) * (0.8 + 0.2 * Math.sin(k * 6)), { sag: 3.4, folds: [[0.27, 0.9, 0.3], [0.84, 0.9, 0.3]] }); },
  // the collar, and the bow under her chin
  under(G, W) {
    const s = G.sR, l = G.sL, w = PK('#c8a8e0'), R = MAGE.R.ribbon; prPart(); prPoly([{ x: s.x + 1, y: s.y - 2.6 }, { x: s.x - 2.6, y: s.y - 1 }, { x: s.x - 4, y: s.y + 4 }, { x: s.x - 1, y: s.y + 5 }, { x: s.x + 3.4, y: s.y + 1.4 }], W, 0.9); prLine({ x: s.x - 4, y: s.y + 4 }, { x: s.x - 1, y: s.y + 5 }, w, true); prLine({ x: s.x - 1, y: s.y + 5 }, { x: s.x + 3, y: s.y + 1.4 }, w, true);
    prPart(); prPoly([{ x: l.x - 1.6, y: l.y - 1 }, { x: l.x + 2, y: l.y + 0.4 }, { x: l.x + 3.4, y: l.y + 5.4 }, { x: l.x + 0.6, y: l.y + 3.6 }], W, 0.9); prLine({ x: l.x - 1.4, y: l.y + 0.2 }, { x: l.x + 0.8, y: l.y + 3.8 }, w, true);
  },
  front(G) {
    const s = G.sR, l = G.sL, R = MAGE.R.ribbon, b = { x: (s.x + l.x) / 2 + 1, y: s.y - 1.4 }; prPart(); prLine(b, { x: b.x - 2, y: b.y + 4 }, R.l); prLine({ x: b.x + 0.6, y: b.y }, { x: b.x + 2.6, y: b.y + 3.6 }, R.l); prPart(); prEll({ x: b.x - 2.4, y: b.y - 0.2 }, 1.9, 1.4, R); prPart(); prEll({ x: b.x + 2.4, y: b.y - 0.1 }, 1.8, 1.4, R); prPart(); prEll(b, 0.8, 0.9, MAGE.R.rose);
  },
};

// ---------------------------------------------------------------- SIMON: half a cloak, off the shoulder nearest you, thrown back
NC_WEAR.duelist = {
  rig: p => duelRig(p), pre(CL) { CL.tail2 = CL.tail2.map(q => ({ x: 0, y: -12 })); },          // (the far tail of his coat would only cross it)
  cloth: (G, f, d) => ({ ncB: ncChain({ x: G.sR.x - 1.5, y: G.sR.y - 1.6 }, 150 + 22 * f + 10 * d, 9, 3.3, { droop: 0.56, wave: 4 + 6 * f, wf: 2.1 + 2 * f }), ncF: ncChain({ x: G.sR.x + 4, y: G.sR.y + 1 }, 100 + 30 * f + 16 * d, 9, 2.8, { droop: 0.3, wave: 3 + 5 * f, wf: 2.6 + 2 * f, front: 6 }) }),
  back(G, W, CL) { ncBack(CL.ncB, CL.ncF, W, PK('#8e94b8'), k => 0.13 + 0.05 * Math.sin(k * 6), { sag: 2.4, folds: [[0.36, 1, 0.3], [0.7, 0.8, 0.44]] }); },
  // the cord across his chest
  under(G) { const S = DUEL.R.silver, a = { x: G.sR.x + 1, y: G.sR.y - 1.6 }, b = { x: G.sL.x + 1.6, y: G.sR.y + 6.4 }, m = { x: (a.x + b.x) / 2 - 0.4, y: (a.y + b.y) / 2 + 1.4 }; prPart(); prLine(a, m, S.l); prLine(m, b, S.l); prLine(ncOff(a, 0, 1), ncOff(m, 0, 1), S.d); prLine(ncOff(m, 0, 1), ncOff(b, 0, 1), S.d); },
  // the roll of it over his shoulder, and the clasp
  front(G, W) { const s = G.sR, S = DUEL.R.silver, t = PK('#8e94b8'); prPart(); prPoly([{ x: s.x + 2.6, y: s.y - 2.6 }, { x: s.x - 1.6, y: s.y - 3 }, { x: s.x - 4.4, y: s.y - 0.4 }, { x: s.x - 5, y: s.y + 4 }, { x: s.x - 2, y: s.y + 3.4 }, { x: s.x + 1.6, y: s.y + 0.8 }], W, 0.9); prLine({ x: s.x - 5, y: s.y + 3.6 }, { x: s.x - 2, y: s.y + 3 }, t, true); prLine({ x: s.x - 1.6, y: s.y + 2.8 }, { x: s.x + 1.6, y: s.y + 0.4 }, t, true); prPart(); prEll({ x: s.x + 2.2, y: s.y - 1.4 }, 1.2, 1.2, S); prDot({ x: s.x + 2, y: s.y - 1.8 }, S.h); },
};

// ---------------------------------------------------------------- TESS: short, with the hood up
const ncHead = (G, p) => { const a = Math.round((p.tip || 0) / 8) * 8 * D2R, c = Math.cos(a), n = Math.sin(a); return (x, y) => ({ x: G.headX + 8 + (x - 8) * c - (y - 16) * n, y: G.headY + 16 + (x - 8) * n + (y - 16) * c }); };
NC_WEAR.archer = {
  rig: p => archRig(p), pre(CL, G) { CL.tail = CL.tail.map(() => ({ x: G.headX + 8, y: G.headY + 9 })); CL.cape = CL.cape.map(q => ({ x: 0, y: -14 })); },          // (her hair is inside it, and it goes on instead of the mantle's back)
  cloth: (G, f, d) => ({ ncB: ncChain({ x: G.sR.x - 1.4, y: G.sR.y - 1 }, 134 + 30 * f + 14 * d, 8, 3.0, { droop: 0.5, K: 9, wave: 2.5 + 6 * f, wf: 2.4 + 2 * f }), ncF: ncChain({ x: G.sL.x + 0.5, y: G.sL.y }, 52 + 50 * f + 10 * d, 8, 2.6, { droop: 0.62, K: 9, wave: 2 + 5 * f, wf: 2.9 + 2 * f, front: 12 }) }),
  back(G, W, CL) { const u = ncBlow(CL.ncB); ncBack(CL.ncB, CL.ncF, W, PK('#7e9c86'), k => lerp(0.24, 0.13, u) * (0.8 + 0.2 * Math.sin(k * 5 + 1)), { sag: 1.4, folds: [[0.4, 1, 0.24], [0.76, 0.8, 0.36]] }); },
  under(G, W, CL, p) {
    const h = ncHead(G, p), s = G.sR, l = G.sL, t = PK('#7e9c86');
    // round her shoulders; then the back of the hood, with the sky in it
    prPart(); prPoly([{ x: s.x + 2, y: s.y - 2.6 }, { x: s.x - 3, y: s.y - 1.4 }, { x: s.x - 4.4, y: s.y + 4.6 }, { x: s.x - 0.6, y: s.y + 4.4 }, { x: s.x + 3.6, y: s.y + 0.6 }], W, 0.9); prLine({ x: s.x - 4.4, y: s.y + 4.4 }, { x: s.x - 0.8, y: s.y + 4.2 }, t, true); prPart(); prPoly([{ x: l.x - 1.6, y: l.y - 1.4 }, { x: l.x + 2.2, y: l.y }, { x: l.x + 3, y: l.y + 4.6 }, { x: l.x, y: l.y + 3 }], W, 0.9);
    prPart(); prPoly([h(-1.6, 17), h(-3, 11), h(-3.4, 5.4), h(-1.4, 1.4), h(4, -1.4), h(9, -2), h(14, 0.2), h(16.8, 5), h(17, 10), h(15, 15), h(9, 18)], W, 0.9); prPart(); prPoly([h(0.4, 15.4), h(0, 8), h(3, 2), h(9, 0), h(13.6, 1.6), h(15.8, 5.4), h(16, 10), h(14, 14.6), h(9, 16.4)], NC_IN, 0);
  },
  // the front edge of the hood, over the top of her hair
  over(G, W, CL, p) {
    const h = ncHead(G, p), t = PK('#7e9c86'), O = [h(0.4, 17), h(-1.8, 16), h(-3, 11), h(-3.4, 5.4), h(-1.4, 1.4), h(4, -1.4), h(9, -2), h(14, 0), h(16.4, 3.6)], I = [h(14, 3.2), h(10.4, 1.4), h(6, 1.6), h(2.6, 4.2), h(1, 9), h(1.4, 14)]; prPart(); prPoly([...O, ...I], W, 0.9); prLine(h(-1.6, 6), h(0.6, 1.8), W.d, true); prLine(h(-1.4, 11), h(-1.8, 7), W.d, true); prLine(h(1.4, 0.8), h(5, -0.6), W.h, true); prPart(); for (let i = 0; i < I.length - 1; i++) prLine(I[i], I[i + 1], t); prPart(); for (let i = 0; i < I.length - 2; i++) for (const q of [1, 2]) prLine(ncOff(I[i], i > 1 ? q : 0, i > 1 ? 0 : q), ncOff(I[i + 1], i > 0 ? q : 0, i > 0 ? 0 : q), NC.S1);
  },
};

// ---------------------------------------------------------------- CELESTIA: heavy, to the floor, over both shoulders
NC_WEAR.healer = {
  rig: p => healRig(p),
  cloth: (G, f, d) => ({ ncB: ncChain({ x: G.sR.x - 2, y: G.sR.y - 1 }, 132 + 20 * f + 8 * d, 9, 3.4, { droop: 0.66, K: 10, Z: 0.44, wave: 1.2 + 4 * f, wf: 1.8 + 1.5 * f }), ncF: ncChain({ x: G.sL.x + 1, y: G.sL.y }, 42 + 40 * f, 9, 3.2, { droop: 0.78, K: 10, Z: 0.44, wave: 1 + 3 * f, wf: 2.1 + 1.5 * f, front: 18 }) }),
  back(G, W, CL) { const u = ncBlow(CL.ncB); ncBack(CL.ncB, CL.ncF, W, HEAL.R.gold.m, k => lerp(0.15, 0.1, u) * (0.8 + 0.2 * Math.sin(k * 4)), { sag: 1.2, folds: [[0.27, 0.8, 0.4], [0.86, 0.8, 0.4]] }); },
  under(G, W) {
    const s = G.sR, l = G.sL, g = HEAL.R.gold; prPart(); prPoly([{ x: s.x + 1.6, y: s.y - 2.8 }, { x: s.x - 2.8, y: s.y - 1.6 }, { x: s.x - 5, y: s.y + 5.6 }, { x: s.x - 1.4, y: s.y + 6.6 }, { x: s.x + 2.8, y: s.y + 1.4 }], W, 0.9); prLine({ x: s.x - 1.4, y: s.y + 6.2 }, { x: s.x + 2.6, y: s.y + 1.2 }, g.m, true);
    prPart(); prPoly([{ x: l.x - 2, y: l.y - 1.6 }, { x: l.x + 2.4, y: l.y - 0.2 }, { x: l.x + 4.4, y: l.y + 6.4 }, { x: l.x + 1, y: l.y + 5.4 }, { x: l.x - 1, y: l.y + 1.6 }], W, 0.9); prLine({ x: l.x - 1, y: l.y + 1.4 }, { x: l.x + 1, y: l.y + 5.2 }, g.m, true);
    const b = { x: (s.x + l.x) / 2 + 0.6, y: s.y + 0.8 }; prPart(); prLine({ x: s.x + 2.6, y: s.y + 0.6 }, b, g.l); prLine(b, { x: l.x - 1, y: l.y + 1.6 }, g.l); prPart(); prEll(b, 1.5, 1.5, g); prDot({ x: b.x - 0.4, y: b.y - 0.6 }, g.h);
  },
  // over the top of the near sleeve
  front(G, W) { const s = G.sR, g = HEAL.R.gold; prPart(); prPoly([{ x: s.x + 1.4, y: s.y - 1.6 }, { x: s.x - 2.6, y: s.y - 1.4 }, { x: s.x - 4.8, y: s.y + 4.6 }, { x: s.x - 2.2, y: s.y + 5 }, { x: s.x + 1.2, y: s.y + 2 }], W, 0.9); prLine({ x: s.x - 4.8, y: s.y + 4.4 }, { x: s.x - 2.2, y: s.y + 4.8 }, g.m, true); prLine({ x: s.x - 2.2, y: s.y + 4.8 }, { x: s.x + 1, y: s.y + 1.8 }, g.m, true); },
};

// ---------------------------------------------------------------- the five of them in their cloaks, over the talk while the Tailor hands them out (js/loosethread.js: the lines with cloaks: 1)
Cloaks.show = function (dt) {
  const g = UI.g, X = 190, Y = 92, W = AW - 16 - X, H = 146, S = this.S = this.S || {}, k0 = smooth(clamp(dt / 0.3, 0, 1)), t = App.wall, fy = Y + H - 20; if (k0 <= 0) return;
  g.save(); g.globalAlpha = k0; r2Panel(g, X, Y, W, H, { lean: 12 });
  const rg = g.createRadialGradient(X + W / 2, fy - 34, 8, X + W / 2, fy - 34, 230); rg.addColorStop(0, 'rgba(108,132,240,0.26)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.beginPath(); g.rect(X + 8, Y + 3, W - 16, H - 6); g.clip(); g.fillStyle = rg; g.fillRect(X, Y, W, H); g.restore(); g.restore();
  ['healer', 'archer', 'duelist', 'mage', 'hero'].forEach((who, i) => {
    const u = dt - 0.22 - i * 0.13; if (u <= 0) return; const A = who === 'hero' ? ART.heroGC : ART[who], v = S[who] = S[who] || { x: 0, y: 0, lift: 0, art: A, st: {}, u: { id: 0, kind: who } }, p = vicPose(who, u + 1.2), f0 = Fits.force, wp = Bank.piece(Bank.wornOf(who).weapon); if (wp && WEAPON_LOOKS[wp.id]) Looks.over[who] = wp.id; if (dt < v.was || v.was == null) v.t0 = t; v.was = dt;
    Fits.force = { [who]: 'night' }; try { const live = A.live ? A.live(v, p, u + 1.2, true) : null, cloth = live ? null : View.clothOf.call(View, v, p, u + 1.2); if (live) GC.hunterFrame(v.st, live.J, heroSwordPal(), live.f, { rim: '#ffd6a8' }); else A.draw(p, v.st, { cloth }); } finally { Fits.force = f0; delete Looks.over[who]; }
    const a = smooth(clamp(u / 0.22, 0, 1)), x = X + 50 + i * 84, y = fy; g.save(); g.globalAlpha = a; uiBox(x - 24, y - 1, 48, 2, '#05030a'); g.scale(2, 2); sprDraw(g, v.st, Math.round(x / 2 - (1 - a) * 6), Math.round(y / 2), { alpha: a }); g.restore();
  });
};
if (typeof RoadEv !== 'undefined') { const d0 = RoadEv.draw; RoadEv.draw = function (open) { const L = this.phase === 'talk' && this.lines[this.i]; if (!L || !L.cloaks) { this.ncT = null; return d0.call(this, open); } if (this.ncT == null) this.ncT = App.wall; const r = d0.call(this, open); Cloaks.show(App.wall - this.ncT); return r; }; }

// ---------------------------------------------------------------- THE NEEDLE, still threaded (plan 72, 4.8): once the Tailor has been beaten it stands in a pin cushion on a small shelf by the Gate.
// The thread is the colour of first light. It does nothing. The cursor on it, or Ash next to it, says what it is.
const GateNeedle = {
  X: 1476, Y: 169, k: 0,          // (the middle of the shelf, on the right-hand tower; its top)
  on() { const P = typeof Bank !== 'undefined' && Bank.story && Bank.story.tailor; return !!(P && P.won > 0); },
  draw(g, t, cam) {
    const x = this.X - cam, y = this.Y; if (x < -40 || x > AW + 40) return; const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    g.save(); R(-13, 4, 26, 4, 'rgba(24,14,34,0.4)'); R(-8, 3, 3, 6, '#2a1a28'); R(6, 3, 3, 6, '#2a1a28'); R(-8, 3, 1, 5, '#7a4e44'); R(6, 3, 1, 5, '#7a4e44'); R(-13, -1, 26, 5, '#1c121e'); R(-12, 0, 24, 3, '#7c5040'); R(-12, 0, 24, 1, '#e0a478'); R(-12, 2, 24, 1, '#523238');
    // the cushion, round, with two pins left in it
    [[-4, 9], [-6, 13], [-7, 15], [-8, 17], [-8, 17], [-8, 17], [-7, 15]].forEach(([a, w], k) => { R(a, k - 8, w, 1, '#2a0a18'); if (k) R(a + 1, k - 8, w - 2, 1, ['', '#f4887c', '#d8505a', '#bc3a4c', '#a02c40', '#84203a', '#6c1a30'][k]); }); R(-5, -6, 4, 1, '#ffb0a0'); R(-3, -4, 1, 3, '#8c2438'); R(4, -4, 1, 3, '#6c1a30');
    R(-5, -11, 1, 5, '#b8c0d0'); R(-6, -13, 2, 2, '#ffd860'); R(6, -10, 1, 4, '#98a0b4'); R(6, -12, 2, 2, '#f4f0ff');
    // the needle, leaning a little, its eye at the top
    const nx = b => Math.round(-1 + (-b - 7) / 18 * 4); for (let b = -25; b <= -7; b++) { const a = nx(b), eye = b < -20; R(a - (eye ? 1 : 0), b, eye ? 4 : 2, 1, '#1c1626'); if (eye) { R(a, b, 1, 1, '#ffffff'); R(a + 2, b, 1, 1, '#a8b4cc'); if (b === -25 || b === -21) R(a, b, 3, 1, '#f0f4ff'); } else R(a, b, 1, 1, b > -12 ? '#a8b4cc' : '#f4f8ff'); }
    // the thread: through the eye, down over the end of the shelf, and hanging
    const n = 44, C = ['#fff4d0', '#ffe0a4', '#ffc490', '#ffa890', '#ff9ca4'], P = i => { const u = i / (n - 1), a = clamp(u / 0.42, 0, 1), b = clamp((u - 0.42) / 0.58, 0, 1); return [lerp(4, 16, a) + 2.4 * Math.sin(b * 5 + t * 1.3) * b * (0.6 + 0.4 * Math.sin(t * 0.7)), -23 + 22 * a * a - 3 * Math.sin(a * Math.PI) + 21 * b]; };
    for (let i = 0; i < n; i++) { const [a, b] = P(i); R(a, b + 1, 1, 1, 'rgba(40,16,40,0.55)'); } for (let i = 0; i < n; i++) { const [a, b] = P(i); R(a, b, 1, 1, C[Math.min(4, Math.floor(i / n * 5))]); } R(0, -23, 4, 1, C[0]); R(-1, -22, 1, 4, C[1]);
    // (a little light of its own, and a glint that runs down it)
    const u = (t * 0.22) % 1; if (u < 0.5) { const [a, b] = P(Math.floor(u * 2 * (n - 1))); R(a, b, 1, 1, '#ffffff'); R(a - 1, b, 3, 1, 'rgba(255,250,230,0.5)'); }
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; const G = Light.grad([255, 196, 140]); g.globalAlpha = 0.2 + 0.03 * Math.sin(t * 2); g.drawImage(G, x - 34, y - 38, 52, 60); g.restore();
  },
  // what it is: over the street with the rest of the names
  hud() {
    const cam = Math.round(Street.cam), M = App.mouse, x = this.X - cam, y = this.Y + STREET.DY, near = Math.abs(Walker.x - this.X) < 20 || !!(M && Math.abs(M[0] - x) < 18 && M[1] > y - 30 && M[1] < y + 26);
    this.k += ((near ? 1 : 0) - this.k) * 0.2; if (this.k < 0.03) return; const s = "The Tailor's needle, still threaded.", g = UI.g, w = uiTextW(s) + 22, X = clamp(Math.round(x - w / 2), 8, AW - w - 8), Y = Math.round(y - 52 + 5 * (1 - this.k));
    g.save(); g.globalAlpha = Math.min(1, this.k * 1.1); if (typeof slab === 'function') { slab(g, X + 3, Y + 3, w, 18, 6, '#05040a'); slab(g, X, Y, w, 18, 6, '#191213'); } else uiBox(X, Y, w, 18, '#191213'); uiText(s, X + 12, Y + 13, { color: HY.cream }); g.restore();
  },
};
if (typeof Street !== 'undefined' && Street.drawCoals) {
  const dc = Street.drawCoals; Street.drawCoals = function (g, t, cam) { dc.apply(this, arguments); if (GateNeedle.on()) GateNeedle.draw(g, t, cam); };
  const dh = Street.drawHud; Street.drawHud = function () { const r = dh.apply(this, arguments); if (GateNeedle.on()) GateNeedle.hud(); return r; };
}
