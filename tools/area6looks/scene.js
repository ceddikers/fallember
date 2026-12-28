'use strict';
// AREA 6, FIRST LOOKS (2026-12-25, docs/plan/84-area-6-designs.md). Not part of the game and nothing here is loaded by it. One picture for each enemy, in its big moment, close up:
// 400 by 225 art pixels, shown three times that size, on a rough of the place it's met in.
//
//   A6.id = { act, tier: 'common' | 'elite' | 'boss' | 'secret', name, draw(S) }      one file a look: tools/area6looks/ID.js
//   See them: tools/area6looks.html?ids=horizon,wake     as pictures: python tools/mka6looks.py OUTDIR horizon wake      (&plain=1: the figure alone on a flat ground)
//
// S: g (the canvas), W, H, and what is below. A figure is painted looking RIGHT and turned round when it's put down, as in the game. The sun's always on the right of the picture, behind the enemy.
window.onerror = (m, f, l) => { const e = document.createElement('pre'); e.className = 'err'; e.textContent = m + ' @' + String(f).split('/').pop() + ':' + l; document.body.appendChild(e); };
if (typeof boot !== 'undefined') window.removeEventListener('load', boot);
const A6 = {}, A6W = 400, A6H = 225;
const a6Cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; };
const a6R = L => L.map(PK), a6Pick = (R, v, x, y) => R[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, R.length - 1)], a6Mix = (c, d, k) => packRGB(...[0, 8, 16].map(s => Math.round(((c >> s) & 255) * (1 - k) + ((d >> s) & 255) * k)));
// a picture from a function of x and y, giving back a packed colour (PK), or 0 for nothing
const a6Img = (f, W = A6W, H = A6H) => { const [c, g] = a6Cv(W, H), I = new ImageData(W, H), D = new Uint32Array(I.data.buffer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = f(x, y) >>> 0; g.putImageData(I, 0, 0); return c; };
const a6Px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
// light: a soft glow added on top (keep it small: the shapes do the work)
const a6Glow = (g, x, y, r, col, a) => { const G = g.createRadialGradient(x, y, 0, x, y, r), [R, Q, B] = hexRGB(col); G.addColorStop(0, `rgba(${R},${Q},${B},${a})`); G.addColorStop(0.45, `rgba(${R},${Q},${B},${a * 0.32})`); G.addColorStop(1, `rgba(${R},${Q},${B},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };

// ---------------------------------------------------------------- the light on a body, last of all. The sun's behind the enemy: a gold edge down its back, cool on the front, and the rest of it dark. front: true turns that round, for when the light's in its hands
const A6_LIT = { 1: { sun: '#ffc488', cool: '#7c98e8', dim: 0.2, to: '#0c1236' }, 2: { sun: '#ffdcae', cool: '#a48cdc', dim: 0.14, to: '#2a1c48' }, 3: { sun: '#fff0a8', cool: '#6c88d8', dim: 0.16, to: '#1c2450' } };
function a6Light(act = 1, o = {}) {
  const { SW, col, id, w, h, nr } = PR, L = Object.assign({}, A6_LIT[act], o), N = SW * h, src = new Uint32Array(N), on = new Uint8Array(N), S = hexRGB(L.sun), C = hexRGB(L.cool), T = hexRGB(L.to), k = o.k ?? 1; let top = h, bot = 0;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) { src[i] = col[i]; if (col[i] && id[i] !== SMEAR) { on[i] = 1; if (y < top) top = y; if (y > bot) bot = y; } } const H = bot - top || 1, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[y * SW + x];
  for (let y = top; y <= bot; y++) for (let x = 0, i = y * SW; x < w; x++, i++) {
    if (!on[i] || nr[id[i]]) continue; let r = src[i] & 255, q = (src[i] >> 8) & 255, b = (src[i] >> 16) & 255; const ws = L.wash ?? 0.2; let near = 99; if (ws) for (let j = 1; j <= 11; j++) if (!at(L.front ? x + j : x - j, y)) { near = j; break; } const deep = (y - top) / H, lum = (r * 0.3 + q * 0.59 + b * 0.11) / 255, mix = (A, z) => { r += (A[0] - r) * z; q += (A[1] - q) * z; b += (A[2] - b) * z; };
    mix(T, (L.dim + 0.12 * deep) * k); const v = L.front ? -1 : 1, e1 = !at(x - v, y), e2 = !at(x - 2 * v, y), e3 = !at(x - 3 * v, y), f1 = !at(x + v, y), f2 = !at(x + 2 * v, y), u1 = !at(x, y - 1), n = hash2((x + y) / 5 | 0, (y - x) / 7 | 0, 9);
    if (e1 && n > 0.1) mix(S, (0.72 + 0.24 * lum) * k); else if ((e2 || (u1 && !f1)) && n > 0.22) mix(S, (0.46 + 0.2 * lum) * k); else if (e3 && n > 0.5) mix(S, 0.24 * k); else if (f1 && n > 0.24) mix(C, (0.34 + 0.18 * lum) * k); else if (f2 && n > 0.55) mix(C, 0.16 * k); if (near < 12) mix(S, ws * (0.35 + lum) * (1 - near / 12) * k);
    col[i] = packRGB(clamp(Math.round(r), 0, 255), clamp(Math.round(q), 0, 255), clamp(Math.round(b), 0, 255));
  }
}
// a figure: box [x0, y0, x1, y1] round its feet (0, 0), paint() draws it with the a5 brush. o: act, light (false: none), lit: options for a6Light, rim
function a6Fig(box, paint, o = {}) { prBegin(...box); paint(); if (o.light !== false) a6Light(o.act || 1, o.lit || {}); const st = {}; sprKeep(st, o.line !== false, null, o.rim || '#ffe8c0'); const [c, g] = a6Cv(st.w, st.h); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); return { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy }; }
// put it down with its feet at x, y, looking left (o.right: looking right). o: a, z (how big), rot (degrees), sil: one flat colour
function a6Put(g, st, x, y, o = {}) {
  let c = st.c; if (o.sil) { const [d, q] = a6Cv(st.w, st.h); q.drawImage(st.c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.silA ?? 1; q.fillStyle = o.sil; q.fillRect(0, 0, st.w, st.h); c = d; }
  g.save(); g.globalAlpha = o.a ?? 1; g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot * D2R); if (!o.right) g.scale(-1, 1); if (o.z) g.scale(o.z, o.z); g.imageSmoothingEnabled = false; g.drawImage(c, st.ox, st.oy); g.restore();
}
// its long shadow, running to the left along the floor from its feet. len: how long for how tall it is, a: how dark
function a6Shadow(g, st, x, y, o = {}) { const len = o.len ?? 1.5, col = o.col || '#1a1c4c', [d, q] = a6Cv(st.w, st.h); q.drawImage(st.c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, st.w, st.h); const T = a6Cv(A6W, A6H), t = T[1]; t.translate(Math.round(x), Math.round(y)); t.transform(o.right ? 1 : -1, 0, len, o.flat ?? 0.16, 0, 0); t.imageSmoothingEnabled = false; t.drawImage(d, st.ox, st.oy); t.setTransform(1, 0, 0, 1, 0, 0); if (o.on) { t.globalCompositeOperation = 'destination-in'; t.drawImage(a6Img((a, b) => (o.on(a, b) ? 0xffffffff | 0 : 0)), 0, 0); } g.save(); g.globalAlpha = o.a ?? 0.5; g.drawImage(T[0], 0, 0); g.restore(); }
// upside down in the wet, broken into lines
function a6Mirror(g, st, x, y, o = {}) { const len = Math.min(st.h, Math.round(st.h * (o.len ?? 0.6))), base = Math.round(-st.oy) - 1; for (let j = 0; j < len; j++) { const sy = base - j; if (sy < 0) break; if (hash2(j, 3, 7) > 0.86) continue; g.save(); g.globalAlpha = (o.a ?? 0.32) * (1 - j / len); g.translate(Math.round(x + Math.sin(j * 0.7) * (0.4 + j / len * 2)), Math.round(y + 1 + j)); if (!o.right) g.scale(-1, 1); g.drawImage(st.c, 0, sy, st.w, 1, st.ox, 0, st.w, 1); g.restore(); } }
// one of the party, for size. k: 'heroGC' (Ash), 'mage', 'duelist', 'archer', 'healer'
const A6_WHO = {};
function a6Hero(k = 'heroGC', pose, act = 1) { const id = k + ':' + pose + ':' + act; if (A6_WHO[id]) return A6_WHO[id]; const A = ART[k], st = {}, P = A.poses[pose] || A.poses[A.rest || 'idle'] || A.poses.idle; A.draw(Object.assign({}, typeof CAST_BASE !== 'undefined' ? CAST_BASE : {}, A.poses[A.rest || 'idle'] || {}, P), st, {}); const [c, g] = a6Cv(st.w, st.h); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); return (A6_WHO[id] = { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy }); }

// light along one side of anybody already drawn (Ash, mostly). dx, dy: which way the light is, w: how deep the edge, dim: how dark the rest goes
function a6Rim(st, col, dx, dy, o = {}) { const [c, g] = a6Cv(st.w, st.h); g.drawImage(st.c, 0, 0); const I = g.getImageData(0, 0, st.w, st.h), D = I.data, on = new Uint8Array(st.w * st.h), C = hexRGB(col), T = hexRGB(o.to || '#080c24'), dim = o.dim ?? 0.35, w = o.w ?? 2, a = o.a ?? 0.85; for (let i = 0; i < on.length; i++) on[i] = D[i * 4 + 3] > 0 ? 1 : 0; const at = (x, y) => x >= 0 && y >= 0 && x < st.w && y < st.h && on[y * st.w + x]; for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) { const i = (y * st.w + x) * 4; if (!D[i + 3]) continue; let k = 0; for (let j = 1; j <= w; j++) if (!at(Math.round(x + dx * j), Math.round(y + dy * j))) { k = a * (1 - (j - 1) / w * 0.7); break; } for (let z = 0; z < 3; z++) { let v = D[i + z] + (T[z] - D[i + z]) * dim; D[i + z] = v + (C[z] - v) * k; } } g.putImageData(I, 0, 0); return { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy }; }
// water, sparks, sand, thrown about: n bits from x, y. f(i, h): { x, y, c, w, h } or nothing
const a6Bits = (g, n, f, seed = 1) => { for (let i = 0; i < n; i++) { const b = f(i, k => hash2(i, k, seed + 9400)); if (b) { g.globalAlpha = b.a ?? 1; a6Px(g, b.x, b.y, b.c, b.w || 1, b.h || 1); } } g.globalAlpha = 1; };
// any outline [[x, y], ...], every pixel its own colour: f(x, y, u, v) with u and v 0 to 1 across and down it (a css colour, or nothing)
function a6Poly(g, L, f) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let y = Math.floor(y0); y <= y1; y++) { const X = []; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > y + 0.5) !== (L[j][1] > y + 0.5)) X.push((L[j][0] - L[i][0]) * (y + 0.5 - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x < Math.max(Math.round(X[i]) + 1, Math.round(X[i + 1])); x++) { const c = f(x, y, (x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1)); if (c) a6Px(g, x, y, c); } } }
const a6Ln = (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) a6Px(g, lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, w, w); };
// a ship seen from the side. x its middle, y the water, s how big (1: 90 long, 95 tall). o: sail and hull, dark to light (4 colours each); rim; right: its bow's on the right
function a6Ship(g, x, y, s = 1, o = {}) {
  const SL = o.sail || ['#060919', '#0a1026', '#101838', '#1c284c'], HL = o.hull || ['#04060f', '#070a1a', '#0c1126', '#161d38'], E = o.rim || '#2c3868', d = o.right ? 1 : -1, P = (u, v) => [x + d * u * s, y + v * s], ln = (a, b, c, w = 1) => a6Ln(g, ...P(...a), ...P(...b), c, w), M = [[-24, 62], [2, 88], [26, 72]];
  for (const [m, H] of M) { for (const e of [-40, 44]) ln([m, -H * 0.96], [lerp(m, e, 0.55), -13], HL[1]); } ln([26, -70], [63, -27], HL[1]); ln([26, -48], [58, -25], HL[1]);
  for (const [m, H] of M) { ln([m, -11], [m - 1, -H], HL[2], Math.max(1, Math.round(1.6 * s))); if (o.sails !== 0) for (let i = 2; i >= 0; i--) { const v0 = -H * (0.95 - i * 0.29), v1 = -H * (0.69 - i * 0.27), w = 9 + 5 * i; a6Poly(g, a5Sp([[...P(m - w * 0.82, v0), 1], [...P(m + w * 0.82, v0), 1], P(m + w + 3.4, lerp(v0, v1, 0.55)), [...P(m + w * 0.98, v1), 1], [...P(m, v1 - 2.4), 0], [...P(m - w * 0.9, v1), 1], P(m - w + 2.6, lerp(v0, v1, 0.55))], 6).map(q => [q.x, q.y]), (X, Y, u, v) => { const z = d > 0 ? u : 1 - u, sm = Math.abs(((u * w * 2 * s) % (5 * s)) - 0.5) < 0.6, n = hash2(X >> 1, Y >> 2, m + 60 + i); return SL[clamp(Math.floor(0.5 + 2.1 * z + 1.1 * Math.sin(v * 2.6) + (n - 0.5) * 0.9 - (v < 0.08 ? 1.4 : 0) - (sm ? 0.8 : 0)), 0, 3)]; }); ln([m - w * 0.86, v0], [m + w * 0.86, v0], E); } }
  a6Poly(g, [[-44, -15], [-30, -11], [10, -10], [34, -13], [47, -18], [43, -6], [36, 1], [-34, 1], [-41, -5]].map(q => P(...q)), (X, Y, u, v) => HL[clamp(Math.floor(2.7 - 2.6 * v + (hash2(X >> 3, Y, 5) - 0.5) * 1.2 + (Math.round(v * 9) % 3 ? 0 : 0.7)), 0, 3)]); ln([-43, -15], [-30, -11.5], E); ln([-30, -11.5], [34, -13.5], E); ln([34, -13.5], [47, -18.5], E); ln([44, -17], [64, -27], HL[2], Math.max(1, Math.round(s)));
  if (o.lamps !== 0) for (const [u, v] of [[-42, -17], [-14, -14], [16, -13], [44, -20], [-30, -6], [-6, -5], [18, -5.5]]) { const [X, Y] = P(u, v); a6Px(g, X, Y - 1, '#ffc468', 2, 2); a6Px(g, X, Y - 1, '#fff0c0'); }
}

// ---------------------------------------------------------------- the three places, roughs
// ACT 1, the fleet: just before it's light. o: hz the far line, light 0-1 (how much of the first light there is), rough 0-1, boats, dark 0-1
function a6Sea(g, o = {}) {
  const hz = o.hz ?? 88, li = o.light ?? 1, rough = o.rough ?? 0.5, SK = a6R(['#060a1c', '#0a1130', '#101a42', '#192654', '#283266', '#423c74', '#694a7c', '#9c607c', '#d48674', '#f8b670', '#ffe2a4', '#fff4d0']), WT = a6R(['#050a1c', '#081230', '#0e1c44', '#182c58', '#28406c', '#40587f', '#6c7c98', '#b4a4a4', '#f8cc98', '#fff0c8']), sx = o.sx ?? 372;
  const near = x => Math.exp(-Math.pow((x - sx) / 150, 2)), cl = (x, y) => flbNoise(x / 62 + 3, y / (3.2 + 5 * (1 - clamp(y / hz, 0, 1))), 9001) * 0.64 + flbNoise(x / 21, y / 2.8, 9003) * 0.3;
  const sky = (x, y) => { const k = clamp((y + 10) / (hz + 10), 0, 1), n = near(x), c = cl(x, y), dn = cl(x, y + 2); let v = 0.3 + 3.4 * Math.pow(k, 1.7) + li * (6.6 * n * Math.pow(k, 3.2) + 1.6 * Math.pow(k, 9)); if (c > 0.54) { const t = clamp((c - 0.54) * 8, 0, 1); v = lerp(v, 0.8 + 2.4 * k + 1.4 * li * n * k, 0.8 * t) + (dn < c - 0.012 ? li * (0.7 + 3.6 * n) * k * k : 0); } const s = hash2(x, y, 9005); if (c < 0.5 && k < 0.7 && s < 0.004 * (1 - k) * (1 - 0.8 * n * li)) return PK(s < 0.0012 ? '#ffffff' : '#90a8e0'); return a6Pick(SK, v, x, y); };
  const im = a6Img((x, y) => {
    if (y <= hz) return sky(x, y); const d = y - hz, z = 46 / (d + 3), v = Math.log(d + 3) * 15, wx = (x - 200) * z / 14 + 40, sw = Math.sin(v * 1.35 + 2.8 * flbNoise(wx * 0.5, v * 0.3, 9011) + x * 0.006), n = flbNoise(wx * 1.6, v * 1.6, 9013), gl = near(x) * li * Math.exp(-d / 105); let q = 1.5 + 1.1 * n + rough * 1.7 * Math.max(0, sw) + 4 * gl * (0.35 + n * 0.9) - d * 0.006; if (sw > 0.86 - 0.12 * rough && n > 0.42) q += 1.4 + 1.8 * gl; if (sw < -0.72) q -= 0.9; return a6Pick(WT, q, x, y);
  });
  g.drawImage(im, 0, 0);
  if (o.boats !== 0) for (let i = 0; i < (o.boats ?? 46); i++) { const h = k => hash2(i, k, 9021), far = h(1), x = -6 + 330 * h(2), y = hz + 1 + 15 * Math.pow(far, 3), s = 0.6 + 1.5 * Math.pow(far, 2), w = (3 + 5 * h(3)) * s, C = far > 0.7 ? '#070b20' : '#0c1330'; for (let j = -w; j <= w; j++) { const c = Math.abs(j / w); a6Px(g, x + j, y - (c > 0.8 ? 1 : 0), C, 1, 1 + Math.round(1.6 * s * (1 - c * c))); } const H = (4 + 8 * h(4)) * s; for (let j = 0; j < H; j++) a6Px(g, x, y - j, C); if (h(5) > 0.45) for (let j = 1; j < H - 1; j++) a6Px(g, x + 1, y - H + j, h(6) > 0.5 ? '#1a2046' : C, Math.max(1, Math.round(j * 0.55)), 1); const L = o.lamps ?? 1; if (L > 0 && h(7) < L) { a6Px(g, x + (h(8) > 0.5 ? 2 : -2), y - 2 * s, '#ffc468'); a6Px(g, x + (h(8) > 0.5 ? 2 : -2), y - 2 * s - 1, '#ffecb0'); for (let j = 1; j < 8 * s; j += 2) if (h(9 + j) > 0.3) a6Px(g, x + (h(8) > 0.5 ? 2 : -2) + (h(20 + j) - 0.5) * 2, y + 1 + j * 1.3, j < 4 ? '#c8803c' : '#6c4838'); } }
  if (o.dark) { g.globalAlpha = o.dark; g.fillStyle = '#03050f'; g.fillRect(0, 0, A6W, A6H); g.globalAlpha = 1; }
  return { hz };
}
// the front of their own boat, bottom left: boards, a rail, a lamp. o: x how far it comes, y where its edge is
function a6Deck(g, o = {}) {
  const X = o.x ?? 168, Y = o.y ?? 176, WD = a6R(['#0c0c1c', '#1a1828', '#2c2836', '#443a42', '#64524c', '#8c7058']), edge = y => X - (y - Y) * 0.5 + 6 * Math.sin((y - Y) * 0.05); const im = a6Img((x, y) => { if (y < Y || x > edge(y)) return 0; const v = (y - Y) / (A6H - Y), row = Math.floor(Math.pow(v, 0.8) * 7), pl = Math.floor((x + row * 57) / 64), n = flbNoise(x / 13, y / 1.4 + row * 9, 9101), seam = Math.pow(v, 0.8) * 7 - row < 0.13 || Math.abs((x + row * 57) % 64) < 1; let q = 1.5 + 1.6 * n + (hash2(pl, row, 3) - 0.5) * 0.9 + (x > edge(y) - 3 ? 1.6 : 0) + (o.lamp === 0 ? 0 : 1.5 * Math.exp(-Math.pow((x - 60) / 80, 2))) - (seam ? 1.9 : 0); if (y < Y + 2) q += 1.2; return a6Pick(WD, q, x, y); }); g.drawImage(im, 0, 0);
}
// ACT 2, the beach: the tide's out, pink and cream, a gate with nothing either side of it. o: hz, sea (where the water's edge is), gate, light, dunes
const A6_GATE = [306, 24];
function a6Beach(g, o = {}) {
  const hz = o.hz ?? 84, li = o.light ?? 1, SK = a6R(['#1c1c4c', '#2c2a64', '#443c7c', '#644e8c', '#8c6494', '#b87c98', '#dc989a', '#f4b89c', '#fcd8b0', '#fff0d0', '#fffbec']), SD = a6R(['#2c2448', '#4c3a5c', '#74566c', '#a07878', '#c89c84', '#e8c09c', '#f8dcb8', '#fff4dc']), sx = 330, near = x => Math.exp(-Math.pow((x - sx) / 170, 2)), top = x => { const u = clamp((x - 196) / 210, 0, 1); return u <= 0 ? 0 : 34 * Math.pow(u, 0.85) * (o.dunes ?? 1) + 5 * Math.sin(x * 0.034 + 1) * u + 3 * Math.sin(x * 0.09) * u; };
  const sky = (x, y) => { const k = clamp((y + 6) / (hz + 6), 0, 1), n = near(x), c = flbNoise(x / 58 + 8, y / 5, 9201) * 0.6 + flbNoise(x / 19, y / 3, 9203) * 0.34; let v = 0.5 + 4.6 * Math.pow(k, 1.3) + li * 4.6 * n * Math.pow(k, 1.9); if (c > 0.55) v += (c - 0.55) * 7 * (0.4 + 0.9 * n * k) * (flbNoise(x / 58 + 8, (y + 2) / 5, 9201) < flbNoise(x / 58 + 8, y / 5, 9201) ? 1 : -0.4); if (k < 0.45 && hash2(x, y, 9205) < 0.0016 * (1 - k / 0.45) && x < 260) return PK('#d8d4ff'); return a6Pick(SK, v, x, y); };
  const back = (x, y) => { const h = top(x), yy = hz + 2 - y; if (yy < h && yy > -2) { const e = h - yy, sl = top(x - 3) - top(x + 3), n = flbNoise(x / 7, y / 3, 9211) - 0.5; return a6Pick(SD, (e < 1.6 ? 5.6 : 2.2 + 0.05 * e) + n * 1.6 + (sl > 0 ? 0.4 : -0.7) + 1.3 * near(x) * li * Math.exp(-e / 9), x, y); } return sky(x, y); };
  const im = a6Img((x, y) => {
    if (y <= hz) return back(x, y); const d = y - hz, z = 46 / (d + 4), v = Math.log(d + 4) * 15, wx = (x - 200) * z / 14 + 20, sea = hz + (o.sea ?? 17) + 5 * Math.sin(x * 0.02 + 1) + 2 * Math.sin(x * 0.06) - clamp((x - 180) / 60, 0, 1) * 30;
    if (y < sea) { const n = flbNoise(wx * 1.5, v * 1.8, 9221), e = sea - y; return a6Pick(e < 1.6 ? a6R(['#ffffff']) : a6R(['#3c4484', '#5c5c9c', '#8c78ac', '#c49cb4', '#f4c8bc', '#fff0e0']), e < 1.6 ? 0 : 0.8 + 2.2 * n + 1.6 * near(x) + (e < 4 && n > 0.5 ? 1.6 : 0), x, y); }
    const n = flbNoise(wx * 0.34 + 11, v * 0.24, 9225) * 0.76 + flbNoise(wx * 1.4, v * 0.7, 9227) * 0.24, dry = clamp((n - (o.wet ?? 0.6) + 0.12 * clamp((x - 230) / 120, 0, 1)) * 14, 0, 1), rp = Math.sin(v * 2.2 + 3 * flbNoise(wx * 0.5, v * 0.3, 9229));
    if (dry > bayer(x, y)) return a6Pick(SD, 2.4 + 2.2 * near(x) * li * (1 - d / 220) + (rp > 0.6 ? 0.8 : rp < -0.6 ? -0.7 : 0) + (flbNoise(x / 3, y / 2, 9231) - 0.5) * 1.1 - d * 0.004, x, y);
    return a6Mix(back(clamp(Math.round(x + (rp > 0.7 ? 1 : 0)), 0, A6W - 1), clamp(Math.round(hz - (d - 5) * 0.62), 0, hz)), PK('#2a2050'), 0.26 + 0.24 * clamp(d / 140, 0, 1));
  }); g.drawImage(im, 0, 0);
  for (let i = 0; i < 150; i++) { const h = k => hash2(i, k, 9241), x = 214 + 190 * Math.pow(h(1), 0.85), y = hz + 2 - top(x) * (1 - 0.3 * h(2)), L = 2 + 5 * h(3); for (let j = 0; j < L; j++) a6Px(g, x - j * j * 0.07, y - j, h(4) > 0.6 ? '#7c6478' : '#4c3c5c'); }
  if (o.gate !== 0) { const [GX, GY] = A6_GATE, P = (x0, x1, y0, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const e = x1 - x, n = hash2(x >> 1, y >> 2, 9251); a6Px(g, x, y, e < 2 ? '#ffe4b8' : e < 3 ? '#c48c80' : n > 0.7 ? '#54406c' : n > 0.3 ? '#44345c' : '#382a50'); } }, fy = hz - 14; P(GX - 26, GX - 18, GY, fy, 0); P(GX + 18, GX + 26, GY, fy - 3, 0); P(GX - 33, GX + 33, GY - 6, GY + 1, 0); P(GX - 24, GX + 24, GY + 8, GY + 12, 0); a6Px(g, GX - 33, GY - 7, '#ffe4b8', 66, 1); }
  return { hz, top };
}
// ACT 3, the dunes: long blue grass up a hill, the light coming over the top of it, and the sea a long way down behind. o: hill(x) its line, light, grass (how much), wind
const a6Hill = x => 150 - 74 * Math.pow(clamp(x / 400, 0, 1), 1.25) + 5 * Math.sin(x * 0.021 + 0.6);
function a6Dune(g, o = {}) {
  const li = o.light ?? 1, hill = o.hill || a6Hill, sx = o.sx ?? 372, sy = o.sy ?? hill(o.sx ?? 372) + 4, SK = a6R(['#3454a4', '#4c70b8', '#6c90c8', '#94b0d4', '#c0ccd4', '#e8dcc0', '#fce8a8', '#fff4c0', '#fffce8', '#ffffff']), hz = o.hz ?? 118;
  const im = a6Img((x, y) => {
    const h = hill(x); if (y < h) { const d = Math.hypot((x - sx) * 0.8, (y - sy) * 1.1), c = flbNoise(x / 50 + 2, y / 7, 9301) * 0.6 + flbNoise(x / 17, y / 4, 9303) * 0.36; let v = 0.5 + 2.4 * (y / 130) + li * 7.2 * Math.exp(-d / 78); if (c > 0.56) v += (c - 0.56) * 9; if (y > hz && x < 170) { const n = flbNoise(x / 9, (y - hz) * 0.9, 9311), gl = Math.exp(-Math.pow((x - 92) / 16, 2)); return a6Pick(a6R(['#28488c', '#3c60a4', '#5c84bc', '#94b4d0', '#fff0c0', '#ffffff']), 0.7 + 1.8 * n + 3.4 * gl * n, x, y); } return a6Pick(SK, v, x, y); }
    const e = y - h, n = flbNoise(x / 6, y / 5, 9321), w = Math.sin((x * 0.03 - y * 0.075) + 2 * flbNoise(x / 40, y / 24, 9323)); return a6Pick(a6R(['#0c1c34', '#142c48', '#1c4054', '#2c5c5c', '#4c7c60', '#84a068', '#c8c474', '#fcec9c']), 1.5 + 1.5 * n + 1.2 * w + li * 2.6 * Math.exp(-e / 14) * Math.exp(-Math.pow((x - sx) / 200, 2)) - e * 0.008, x, y);
  }); g.drawImage(im, 0, 0);
  if (o.boats !== 0) for (let i = 0; i < 40; i++) { const h = k => hash2(i, k, 9331), x = 4 + 130 * h(1), y = hz + 2 + 24 * h(2) * h(2); if (y < hill(x) - 1) { a6Px(g, x, y, '#1c3468', 2, 1); a6Px(g, x, y - 1, '#e8f0ff'); } }
  const wind = o.wind ?? 1; for (let i = 0; i < 2600 * (o.grass ?? 1); i++) { const h = k => hash2(i, k, 9341), v = Math.pow(h(2), 0.75), x = -10 + 420 * h(1), y0 = hill(x), y = y0 + v * (A6H + 10 - y0), L = (4 + 10 * v) * (0.6 + 0.7 * h(3)), w = Math.sin((x * 0.03 - y * 0.075) + 2 * flbNoise(x / 40, y / 24, 9323)), ln = -(0.25 + 0.5 * h(4) + 0.5 * Math.max(0, w)) * wind, lit = li * Math.exp(-(y - y0) / 26) * Math.exp(-Math.pow((x - sx) / 210, 2)), T = h(5) + 0.25 * w + lit; const C = T > 1.15 ? ['#4c7c60', '#a8b868', '#fff0a0'] : T > 0.72 ? ['#1c4454', '#3c7064', '#84a46c'] : ['#0e2238', '#1a3c50', '#34645c']; for (let j = 0; j < L; j++) { const u = j / L; a6Px(g, x + ln * j * u * 1.5, y - j, C[u < 0.4 ? 0 : u < 0.78 ? 1 : 2]); } }
  return { hz, hill };
}
// grass in front of somebody's feet, so they stand in it. x0..x1 along y
function a6Tuft(g, x0, x1, y, o = {}) { for (let i = 0; i < (x1 - x0) * 1.5; i++) { const h = k => hash2(i, k, (o.seed || 1) + 9361), x = lerp(x0, x1, h(1)), L = (o.h || 12) * (0.5 + 0.7 * h(2)), ln = -(0.3 + 0.6 * h(3)), C = h(4) > 0.75 ? ['#2c5c5c', '#6c9468', '#e8dc8c'] : ['#0e2238', '#1c4050', '#3c6c60']; for (let j = 0; j < L; j++) { const u = j / L; a6Px(g, x + ln * j * u * 1.4, y + 2 * h(5) - j, C[u < 0.4 ? 0 : u < 0.8 ? 1 : 2]); } } }

// ---------------------------------------------------------------- last of all: what the game's own camera does. Bright things glow a little, the corners go dark
function a6Finish(g, o = {}) {
  const W = A6W, H = A6H, I = g.getImageData(0, 0, W, H), D = I.data, [b, q] = a6Cv(W, H), J = q.createImageData(W, H), E = J.data, th = o.th ?? 190; for (let i = 0; i < D.length; i += 4) { const l = Math.max(D[i], D[i + 1], D[i + 2]), k = clamp((l - th) / (255 - th), 0, 1); E[i] = D[i] * k; E[i + 1] = D[i + 1] * k; E[i + 2] = D[i + 2] * k; E[i + 3] = 255; } q.putImageData(J, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (const [r, a] of [[2, 0.26], [7, 0.24]]) { g.filter = `blur(${r}px)`; g.globalAlpha = a * (o.bloom ?? 1); g.drawImage(b, 0, 0); } g.restore();
  const V = g.createRadialGradient(W * 0.5, H * 0.48, H * 0.5, W * 0.5, H * 0.5, W * 0.62); V.addColorStop(0, 'rgba(4,4,20,0)'); V.addColorStop(1, `rgba(4,4,20,${o.vig ?? 0.5})`); g.fillStyle = V; g.fillRect(0, 0, W, H);
}
// ---------------------------------------------------------------- the page
window.addEventListener('load', () => {
  const Q = new URLSearchParams(location.search), z = +(Q.get('z') || 3), ids = (Q.get('ids') || Object.keys(A6).join()).split(',').filter(Boolean);
  for (const id of ids) {
    const L = A6[id]; if (!L) { const e = document.createElement('pre'); e.className = 'err'; e.textContent = 'no look called ' + id; document.body.appendChild(e); continue; }
    const [c, g] = a6Cv(A6W, A6H), S = { g, W: A6W, H: A6H, act: L.act }; try { if (Q.get('plain') && L.fig) { g.fillStyle = Q.get('bg') || '#3a4668'; g.fillRect(0, 0, A6W, A6H); const F = [].concat(L.fig()); F.forEach((f, i) => a6Put(g, f, A6W * (i + 0.5) / F.length, 206)); } else { L.draw(S); if (L.finish !== false) a6Finish(g, Object.assign(L.act === 3 ? { vig: 0.3, bloom: 0.6 } : {}, L.finish || {})); } } catch (e) { const p = document.createElement('pre'); p.className = 'err'; p.textContent = id + ': ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 4).map(s => s.trim().split('/').pop()).join(' < '); document.body.appendChild(p); }
    const [d, q] = a6Cv(A6W * z, A6H * z); q.drawImage(c, 0, 0, d.width, d.height); d.title = L.name; document.body.appendChild(d); const p = document.createElement('pre'); p.className = 'shot'; p.id = 'shot-' + id; p.style.display = 'none'; p.textContent = d.toDataURL('image/png'); document.body.appendChild(p);
  }
});
