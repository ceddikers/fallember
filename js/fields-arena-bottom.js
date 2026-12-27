'use strict';
// THE ARENA: THE BOTTOM OF THE EMPTY SEA (docs/plan/88-arena-salt-glass-last.md 4.5, The Last Ammonite, 2026-12-26). Painting tools: js/fields-arena-kit.js. What's alive in it: js/foes/ar-ammonite-fx.js.
//
// arbottom: a bowl of wet sand between dead ships at night. No moon, four white lines a long way off. arbottomlate: the same bowl after the shell has come undone, all of it black glass.
// Parts of both: glass (the floor as it is once the ray has been over it; shown in the shape of a road while the rest is still sand), bowtop and bowlow (the ship on the left in two pieces: the first ray cuts it), bowcut (what the cut looks like).
const ABM_HZ = 152, ABM_CUT = [186, 0.05];          // where the horizon is, and the line the first ray cuts the bow along: y at x 0, and how much it drops per px
const ABM_C = {
  sky: arRamp(['#04050a', '#060910', '#090e18', '#0d1521', '#121e2c', '#182938', '#203646', '#2b4756', '#3b5c67', '#54787c', '#74989a', '#a2bfb9']),
  sand: arRamp(['#070a0e', '#0c1116', '#131a20', '#1b242a', '#253036', '#303c42', '#3d4a4e', '#4e5b5d', '#667271', '#87928b']),
  wood: arRamp(['#040407', '#0a0a0e', '#121214', '#1b1a1b', '#262424', '#33302e', '#45413c', '#5e584e', '#847b69', '#b8ad92']),
  far: arRamp(['#080c14', '#0b111a', '#101923', '#17232e', '#22333e', '#36505a']),
  glass: arRamp(['#020305', '#030609', '#050a0e', '#081015', '#0c181d', '#122429', '#1b3539', '#2b5251', '#4d8279', '#8fc4b0', '#d8f6e4']),
};
const abmMix = (x, y, a, b, k) => (bayer(x, y) < k ? b : a);
// a filled shape: f(x, y, how far along it from left to right 0..1, how far down 0..1) gives a color or null
function abmFill(c, L, f) { let y0 = 1e9, y1 = -1e9; for (const p of L) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const X = []; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[j], b = L[i]; if ((a[1] > y) !== (b[1] > y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.ceil(X[k]); x <= X[k + 1]; x++) { const q = f(x, y, (x - X[k]) / (X[k + 1] - X[k] + 1e-6), (y - y0) / (y1 - y0 + 1e-6), Math.min(x - X[k], X[k + 1] - x)); if (q != null) c.put(x, y, q); } } }
const abmLine = (c, x0, y0, x1, y1, w0, w1, f) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6), l = Math.hypot(x1 - x0, y1 - y0) || 1, px = -(y1 - y0) / l, py = (x1 - x0) / l; for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k), m = Math.max(0, Math.round(w)); for (let j = -m; j <= m; j++) { const e = m ? j / m : 0, q = f(k, e); if (q != null) c.put(x0 + (x1 - x0) * k + px * w * e, y0 + (y1 - y0) * k + py * w * e, q); } } };
// ---------------------------------------------------------------- the sky: long flat clouds, and a little light over the four lines
function abmSkyV(x, y) { const k = clamp(y / ABM_HZ, 0, 1), dx = (x - 200) / 330, g = Math.max(0, 1 - dx * dx); let v = 0.7 + 6 * Math.pow(k, 1.75) + (1.2 + 2.6 * g) * Math.pow(k, 6); const n = arN2(x / 150 + 3, y / 13 + 0.02 * x / 13, 811), m = arN2(x / 210 + 9, y / 20 - 0.01 * x / 20, 812); if (n > 0.56) v -= 0.75 * Math.min(1, (n - 0.56) / 0.05) * (0.4 + k); if (n > 0.545 && n < 0.56 && k > 0.45) v += 0.7 * g * k; if (m > 0.6) v += 0.5 * (1 - k); return v; }
function abmSky(c) { const S = ABM_C.sky, W = PK('#c8dcd8'); for (let y = -8; y < ABM_HZ + 2; y++) for (let x = -8; x < AW + 8; x++) c.put(x, y, arPick(S, abmSkyV(x, y), x, y)); for (let i = 0; i < 46; i++) { const x = hash2(i, 1, 821) * AW, y = Math.pow(hash2(i, 2, 821), 1.5) * 96; if (abmSkyV(x, y) < 2.3) c.put(x, y, hash2(i, 3, 821) < 0.24 ? W : S[6]); } }
// ---------------------------------------------------------------- a dead ship a long way off: a hull that's half in the sand, its ribs where the planks are gone, what's left of its masts. k how big, d -1 lies with its bow to the left. cut: the ray has been through it (y it was cut at): the top has slid off
function abmWreck(c, x, y, k, d, lean, seed, o = {}) {
  const F = ABM_C.far, base = o.v ?? 1, H = 34 * k, W = 74 * k, cs = Math.cos(lean), sn = Math.sin(lean), at = (p, q) => { let X = p * W * d, Y = q * H; if (o.cut && q < o.cut - 0.09 * p) { X += 11 * k * d; Y += 9 * k; } return [x + X * cs - Y * sn, y + X * sn + Y * cs]; }, rim = o.rim ?? 4;
  const sheer = p => -0.62 - 0.36 * p * p - 0.1 * p, tone = (X, Y, v) => arPick(F, v, X, Y);
  // masts first, they stand behind the hull
  for (const [p, h, tl, br] of o.masts || [[-0.3, 1.9, 0.08, 0.5], [0.24, 2.5, -0.1, 0]]) { const a = at(p, sheer(p) + 0.1), b = at(p + tl, sheer(p) - h); abmLine(c, a[0], a[1], b[0], b[1], 1.5 * k, 0.7 * k, (q, e) => tone(a[0], a[1] - q * 40, base + (e > 0.4 ? 1.8 : 0))); for (const [q, w, t] of [[0.55, 0.34, 0.05], [0.82, 0.24, -0.04]]) { if (br && q > br + 0.2) continue; const m = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], g = w * W; abmLine(c, m[0] - g * 0.9, m[1] + g * (0.1 + t + lean), m[0] + g * 0.8, m[1] - g * (0.06 + t - lean), 0.7 * k, 0.4 * k, () => tone(m[0], m[1], base + 0.4)); for (let i = 0; i < 4; i++) { const r = -0.8 + 0.5 * i, X = m[0] + g * r, Y = m[1] - g * r * 0.1; if (hash2(i, seed, 5) < 0.7) abmLine(c, X, Y, X + (hash2(i, seed, 6) - 0.5) * 5 * k, Y + (5 + 16 * hash2(i, seed, 7)) * k, 0, 0, () => tone(X, Y, base)); } } }
  // the hull
  const L = [], n = 16; for (let i = 0; i <= n; i++) { const p = -1 + 2 * i / n; L.push(at(p, sheer(p))); } L.push(at(1.08, -1.02), at(0.86, -0.3), at(0.62, 0.2), at(-0.86, 0.2), at(-1, -0.3)); abmFill(c, L, (X, Y, u, w, e) => { const dx = X - x, dy = Y - y, p = (dx * cs + dy * sn) / W * d, q = (-dx * sn + dy * cs) / H, t = q - sheer(p); let v = base + 0.5 + 1.1 * (1 - clamp(t * 2.2, 0, 1)); const pl = (t * H) / (3.1 * k); if (pl - Math.floor(pl) < 0.34) v -= 0.8; if (t < 0.07) v = base + rim * 0.62; if (p < -0.32 && hash2(Math.floor(p * 13), 3, seed) < 0.75 && t > 0.1 && t < 0.85) { const f = p * 13 - Math.floor(p * 13); v = f < 0.38 ? base + 1.5 : 0; } if (e < 1 && u > 0.5) v = base + rim * 0.6; return tone(X, Y, v); });
  // (bare ribs sticking up at the broken end)
  for (let i = 0; i < 6; i++) { const p = -0.98 + i * 0.12, h = 0.2 + 0.5 * hash2(i, 8, seed), a = at(p, sheer(p) + 0.2), b = at(p - 0.05, sheer(p) - h); abmLine(c, a[0], a[1], b[0], b[1], 1.1 * k, 0.5 * k, (q, e) => tone(a[0], a[1], base + (e > 0 ? 2.2 : 0.4))); }
  if (o.bow !== 0) { const a = at(1, -0.95), b = at(1.5, -1.5); abmLine(c, a[0], a[1], b[0], b[1], 1.2 * k, 0.5 * k, (q, e) => tone(a[0], a[1], base + (e < 0 ? 1.6 : 0.2))); }
}
// ---------------------------------------------------------------- the sand. The water that's left lies in it in long flat pools and has the sky in it
function abmGround(c) {
  const G = ABM_C.sand, S = ABM_C.sky, HZ = ABM_HZ; for (let y = HZ; y < AH + 8; y++) { const d = y - HZ, z = 210 / (d + 6), n = clamp(d / 208, 0, 1); for (let x = -8; x < AW + 8; x++) {
    const X = (x - 320) * z / 60, Z = z * 2.1, p = arN2(X * 0.36 + 0.2 * Z, Z * 0.9 + 4, 841), q = p + 0.12 * arN(X * 1.5, Z * 3.4, 842) - 0.06, w = 0.575 + 0.05 * n; let v = 6.6 - 3.7 * Math.pow(n, 0.55) + 1.2 * (arN2(X * 0.8, Z * 1.6, 843) - 0.5);
    // (ripples: long, thin, only in places)
    { const r = Z * 7 + 1.6 * arN(X * 0.7, Z * 1.2, 844) + X * 0.24, f = r - Math.floor(r), k = clamp((arN(X * 0.5, Z * 0.6, 845) - 0.42) * 6, 0, 1); if (d > 14) v += (f < 0.3 ? 0.62 : f > 0.72 ? -0.6 : 0) * k; }
    if (q > w) { const m = clamp(HZ - d * 0.86 - 2, 0, HZ), e = q - w, u = abmSkyV(x + 3 * Math.sin(y * 1.9), m); if (e < 0.012 && d > 3) c.put(x, y, arPick(G, v + 1.7, x, y)); else c.put(x, y, arPick(S, u * 0.95 + 0.4 - 0.6 * n - (e < 0.03 ? 1 : 0), x, y)); continue; } if (q > w - 0.022) v -= 1.1;
    c.put(x, y, arPick(G, v, x, y));
  } }
}
// ---------------------------------------------------------------- the floor when it's glass: black, with everything over it upside down in it, in big flat pieces with a hard edge
const abmPieces = (X, Z) => { let a = 9, b = 9, id = 0; const i0 = Math.floor(X), j0 = Math.floor(Z); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const I = i0 + i, J = j0 + j, dx = I + 0.15 + 0.7 * hash2(I, J, 851) - X, dy = J + 0.15 + 0.7 * hash2(I, J, 852) - Z, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; id = hash2(I, J, 853); } else if (d < b) b = d; } return [id, Math.sqrt(b) - Math.sqrt(a)]; };
function abmGlass(c, over) {
  const G = ABM_C.glass, HZ = ABM_HZ; for (let y = HZ; y < AH + 8; y++) { const d = y - HZ, z = 210 / (d + 6), n = clamp(d / 208, 0, 1); for (let x = -8; x < AW + 8; x++) {
    const X = (x - 320) * z / 60, Z = z * 2.1, [id, e] = abmPieces(X * 0.27 + 0.34 * Z, Z * 0.4 + 0.13 * X + 3), m = clamp(HZ - d * 0.92 - 1 - 5 * (id - 0.5), 0, HZ), mx = x + 7 * (id - 0.5) + Math.sin(y * 0.8) * (1 + n); let v = 0.5 + 0.8 * abmSkyV(mx, m) * (1 - 0.25 * n) + 1.2 * (id - 0.5);
    // (the dark ships in it, and the four lines, broken up by the pieces)
    if (over) { const o = over(Math.round(mx), Math.round(m)); if (o === 1) v = 0.3 + 0.9 * id; else if (o === 2) v = 8.4 - 2 * n; } const th = e * 60 / z; if (th < 0.4 + 0.3 * n && d > 12) v += id > 0.55 ? 3 : -1.4; { const g = (x * 0.5 + y * 1.7 + 90 * id) / 130, f = g - Math.floor(g); if (f < 0.09) v += 0.9; if (f > 0.86 && f < 0.875) v += 1; } c.put(x, y, arPick(G, v, x, y));
  } }
}
// ---------------------------------------------------------------- the ship on the left, near enough to touch: only its bow is on the picture. half 1: over the cut, -1: under it, 0 all of it
const abmStem = y => 124 - 46 * Math.pow(clamp((y - 118) / 122, 0, 1), 1.5), abmSheer = x => 144 - 24 * Math.pow(clamp((x + 10) / 134, 0, 1), 1.7), abmCutY = x => ABM_CUT[0] + ABM_CUT[1] * x + 1.6 * Math.sin(x * 0.4) + 1.2 * Math.sin(x * 1.1);
function abmBow(c, half = 0) {
  const R = ABM_C.wood, ok = (x, y) => half === 0 || (half > 0 ? y < abmCutY(x) : y >= abmCutY(x)), put = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (ok(x, y)) c.put(x, y, arPick(R, v, x, y)); };
  // the bowsprit, with a stump of rope
  for (let i = 0; i <= 120; i++) { const k = i / 120, x = lerp(96, 184, k), y = lerp(128, 84, k), w = lerp(4.6, 2.4, k); for (let j = -w; j <= w; j += 0.5) put(x + j * 0.4, y + j * 0.9, 3.4 - 2.6 * (j / w) + (i % 24 < 3 ? 1.4 : 0) - (j > w * 0.7 ? 1.5 : 0)); }
  for (const [x0, y0, l, sw] of [[170, 93, 40, 5], [146, 104, 58, -4], [120, 118, 34, 3]]) for (let i = 0; i < l; i++) { const k = i / l; put(x0 + sw * Math.sin(k * 2.4), y0 + i, 2.6 + (i % 5 < 2 ? 0.9 : 0)); }
  for (let y = 112; y < 250; y++) for (let x = -10; x <= 128; x++) {
    const xs = abmStem(y), yt = abmSheer(x); if (x > xs || y < yt - 9) continue; const t = (y - yt) / (246 - yt); if (y < yt) { if (x < 104 && (x + 400) % 17 < 4) put(x, y, 2.4 + ((x + 400) % 17 === 3 ? 1.6 : 0)); if (y < yt - 6.5 && x < 112) put(x, y, y < yt - 8 ? 5 : 2.4); continue; }
    // planks that follow the hull down to the stem, longer ones over shorter ones
    const pl = t * 13.5 + 0.9 * Math.pow(clamp((x + 10) / 130, 0, 1), 3), n = Math.floor(pl), f = pl - n, sec = Math.floor((x + 90 * hash2(n, 1, 861)) / 104), h = hash2(n, sec, 862), near = clamp((xs - x) / 46, 0, 1); let v = 2.5 + 2 * near * (1 - t * 0.7) + 1.1 * (h - 0.5) + 0.9 * (arN(x / 13, y * 0.9, 863) - 0.5); if (f < 0.12) v = 0.7; else if (f < 0.26) v += 1.2; else if (f > 0.86) v -= 0.8; { const j = ((x + 90 * hash2(n, 1, 861)) % 104 + 104) % 104; if (j < 1.2) v = 0.8; else if (((j > 3 && j < 4.6) || (j > 100 && j < 101.6)) && ((f > 0.3 && f < 0.42) || (f > 0.62 && f < 0.74))) v = 0.9; }
    const gone = (n === 4 || n === 5) && x < 52 && x > 14 + 6 * hash2(n, 2, 864) || (n === 8 && x > 40 && x < 74) || (n === 9 && x < 26); if (gone) { const r = (x + 300) % 19; v = r < 6 ? 2.6 + (r > 4 ? 1.2 : 0) - f * 0.6 : 0.2; if (f < 0.2 && (n === 4 || n === 8 || n === 9)) v = 0.3; } if (t > 0.2 && t < 0.262) { v = 4.2 - (t - 0.2) * 34; } if (t > 0.02 && t < 0.05) v = 4.8; if (t > 0.72) v -= (t - 0.72) * 5;
    // the stem: one thick beam, light along its front
    const s = xs - x; if (s < 9) v = s < 1.6 ? 6.6 - 3 * t : s < 7.4 ? 3.9 - 1.6 * t + 0.6 * (arN(x / 3, y / 9, 865) - 0.5) : 0.7; put(x, y, v);
  }
  // the hole for the anchor chain, and the chain down into the sand
  for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x / 1.15, y); if (d < 6) put(88 + x, 160 + y, d < 3.6 ? 0 : y < 0 ? 5.4 : 2.4); } for (let i = 0; i < 15; i++) { const x = 90 + 0.14 * i * i * 0.6, y = 163 + i * 5.4, fl = i % 2; for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const e = Math.hypot(p / (fl ? 2.6 : 1.2), q / 3.4); if (e > 1 || (fl && e < 0.42)) continue; put(x + p, y + q, 2.6 + (p < 0 ? 2.2 : 0) - (q > 1 ? 1 : 0)); } }
  // weed, long and wet
  for (let i = 0; i < 22; i++) { const x = 4 + hash2(i, 1, 871) * 100, y0 = lerp(abmSheer(x) + 12, 214, hash2(i, 2, 871)), l = 9 + 26 * hash2(i, 3, 871); for (let j = 0; j < l; j++) { const X = x + 1.6 * Math.sin(j * 0.22 + i), w = 1.4 * (1 - j / l); if (X < abmStem(y0 + j) - 2) for (let q = -w; q <= w; q++) put(X + q, y0 + j, 1.1 + (q < 0 ? 1.3 : 0)); } }
}
// what the ray leaves along a cut: glass, a hand thick, that has run down a little and set
function abmBowCut(c, half) { const G = ABM_C.glass; for (let x = -10; x < 126; x++) { const y0 = abmCutY(x); if (x > abmStem(y0) + 1) continue; const l = half > 0 ? 3 + 4 * Math.pow(arN(x / 5, 3, 881), 2) : 4 + 15 * Math.pow(arN(x / 4.2, 7, 882), 2.4); for (let j = 0; j < l; j++) c.put(x, half > 0 ? y0 - 1 - j : y0 + j, j < 1 ? G[10] : j < 2 ? G[8] : arPick(G, 5.4 - 4 * j / l + (x % 7 === 0 ? 1.5 : 0), x, y0 + j)); } }
// a slab of black glass standing in the floor, a long way behind you. top: how it's broken
function abmSlab(c, x, y, w, h, lean, seed) { const G = ABM_C.glass, T = u => h * (1 - 0.5 * Math.pow(arN(u * 3, seed, 891), 1.5) - (u > 0.55 ? 0.3 * hash2(seed, 2, 892) : 0)); for (let i = 0; i < w; i++) { const u = i / w, t = T(u); for (let j = 0; j < t; j++) { const X = x + i + lean * j, Y = y - j + i * 0.12, e = Math.min(i, w - 1 - i, t - j); c.put(X, Y, e < 1 ? G[j > t - 2 ? 9 : 7] : arPick(G, 1.6 + 1.9 * j / h + ((i + j * 0.6) % 23 < 4 ? 1.4 : 0), X, Y)); } for (let j = 1; j < t * 0.7; j++) if (bayer(x + i, y + j) < 0.6 - 0.6 * j / t) c.put(x + i + lean * j, y + j + i * 0.12, G[i < 1 ? 5 : 2]); } }
// ---------------------------------------------------------------- the two pictures
function abmFar(c, late) {
  // the edge of the bowl, then the ships, the farther ones first
  const F = ABM_C.far; for (let x = -8; x < AW + 8; x++) { const h = 3 + 9 * Math.pow(Math.abs(x - 210) / 430, 1.4) + 5 * arN(x / 40, 1, 831) + 2 * arN(x / 11, 2, 832); if (x > 66 && x < 336) continue; for (let j = 0; j < h; j++) c.put(x, ABM_HZ + 1 - j, arPick(F, j > h - 1.4 ? 3 : 0.8, x, j)); }
  arHorizon(c, 70, 346, ABM_HZ - 2, 4, { soft: '#7fb0b0' }); abmWreck(c, 334, 159, 0.62, -1, 0.1, 3, { v: 1.2, rim: 5, cut: late ? -0.42 : 0, masts: [[-0.2, 1.7, 0.1, 0]] }); abmWreck(c, 222, 160, 0.78, 1, -0.12, 11, { v: 0.9, rim: 5, cut: late ? -0.5 : 0 }); abmWreck(c, 604, 166, 1.25, -1, 0.09, 23, { v: 0.6, rim: 4, cut: late ? -0.55 : 0, masts: [[-0.35, 2.1, 0.1, 0], [0.2, 2.6, 0.05, 0.4]] });
}
FIELDS.arbottom = {
  name: 'The Bottom of the Sea', sun: { x: 200, y: 150 }, sunCol: [150, 190, 200], amb: [1, 1, 1], lit: false, keep: true,
  paint(ST) {
    const c = fieldCanvas(); abmSky(c); abmGround(c); abmFar(c, false); ST.bg = c.done(); ST.front = fieldCanvas().done(); const cut = (f, w, h, ox, oy) => { const q = arPaint(w, h, ox, oy); f(q); return q.done(); };
    FIELDS.arbottom.parts = { glass: cut(q => abmGlass(q, (x, y) => (Math.abs(y - (ABM_HZ - 2)) < 1 || Math.abs(y - (ABM_HZ - 6)) < 1 || Math.abs(y - (ABM_HZ - 10)) < 1) && x > 84 && x < 330 ? 2 : 0), AW + 16, AH + 16, 8, 8), bowtop: cut(q => abmBow(q, 1), 210, 180, 12, -76), bowlow: cut(q => abmBow(q, -1), 210, 180, 12, -76), cuttop: cut(q => abmBowCut(q, 1), 210, 180, 12, -76), cutlow: cut(q => abmBowCut(q, -1), 210, 180, 12, -76) };
  },
};
FIELDS.arbottomlate = {
  name: 'The Bottom of the Sea', sun: { x: 200, y: 150 }, sunCol: [150, 190, 200], amb: [1, 1, 1], lit: false, keep: true,
  paint(ST) {
    // (what's upside down in the floor: the same ships, painted once more into a picture of their own to look them up in)
    const m = arPaint(AW + 16, AH + 16, 8, 8); abmFar(m, true); abmBow(m, -1); const at = (x, y) => { const v = m.get(x, y); return !(v >>> 24) ? 0 : (v & 255) > 170 ? 2 : 1; }, c = fieldCanvas(); abmSky(c); abmGlass(c, at); abmFar(c, true);
    for (const [x, y, w, h, l, s] of [[266, 173, 30, 37, 0.1, 9], [308, 178, 11, 17, 0.16, 1], [184, 186, 17, 30, -0.12, 2], [404, 180, 12, 17, 0.2, 3], [560, 190, 20, 36, 0.06, 4], [136, 176, 9, 15, 0.16, 6]]) abmSlab(c, x, y, w, h, l, s);
    ST.bg = c.done(); ST.front = fieldCanvas().done();
  },
};
