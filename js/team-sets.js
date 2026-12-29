'use strict';
// THE TEAM MOVE'S PLACES AND PICTURES (2026-12-27, docs/plan/89-pair-moves-storm.md, "All of Us"). The user: "design a full-on TEAM move that is super
// awesome". A bare hilltop at night with their campfire on it; the wall of flame they stand up in front of; what each of them does to the enemies (a
// frozen wave, arrows that trail feathers, a ball of water, a lantern as big as a cart, a sword that has been in the fire); and the places the knight is
// seen in. The knight itself is js/team-knight.js, the film is js/team.js. Everything is drawn from its time T: whole pixels, short ramps, a dark edge.

const OFU_R = {
  hero: ['#16040a', '#420a14', '#861420', '#c82a24', '#f45a30', '#ffa05c', '#ffe8c8'],
  mage: ['#040c20', '#0a1e48', '#143a80', '#2664c0', '#4c9cec', '#98d4ff', '#ecfaff'],
  duelist: ['#0e0620', '#241048', '#46208a', '#6c3ac8', '#9a6cf0', '#cdb0ff', '#f4ecff'],
  archer: ['#04140a', '#0a3016', '#145a24', '#2a8c34', '#58c048', '#a8ec78', '#ecffd0'],
  healer: ['#1c0e04', '#4a2808', '#8a5210', '#cc8a1c', '#f4bc3c', '#ffe28a', '#fff8dc'],
  fire: ['#1e060a', '#521010', '#9a2414', '#dc4e1a', '#ff8a2c', '#ffc056', '#fff0c0'],
};
const OFU_SKY = ['#04050e', '#080a1a', '#0d1128', '#141a3a', '#1d2650', '#2b3768', '#3e4c80'], OFU_MILK = ['#080818', '#121030', '#1f1844', '#32245c', '#4a3674', '#6a4e90', '#9a7cb0'];
const OFU_GRASS = ['#060a12', '#0a121a', '#101c24', '#182a30', '#243a3c', '#36524e', '#547468'], OFU_EARTH = ['#0e0a10', '#181116', '#251a1c', '#362724', '#4c382e', '#6a5040'];
const OFU_ROCK = ['#0c0a14', '#1a1622', '#2e2834', '#4a424c', '#7a6c70'], OFU_CLOD = ['#0a0808', '#1a1214', '#2c1e1c', '#463028', '#6e4c38'];
const OFU_SMOKE = ['#080614', '#120c22', '#221632', '#3a2040', '#5e2c44', '#94402e', '#d8702c'];

// a picture painted once, W x H, its (0, 0) at the stage's (-8, -8)
const ofuKept = {};
function ofuStill(name, fn, W = AW + 16, H = AH + 16) {
  let c = ofuKept[name]; if (c) return c; c = ofuKept[name] = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.translate(8, 8);
  const sn = Duo.seen; Duo.seen = () => [-8, -8, AW + 8, AH + 8]; try { fn(g); } finally { Duo.seen = sn; } return c;
}
const ofuPut = (q, c, dx = 0, dy = 0) => q.drawImage(c, Math.round(dx) - 8, Math.round(dy) - 8);
const ofuK = (T, a, b) => clamp((T - a) / (b - a), 0, 1), ofuS = (T, a, b) => smooth(ofuK(T, a, b));

// ---------------------------------------------------------------- the night
// one pixel of the sky: h, 0 at the top to 1 at the land. The river of stars runs up from the left to the right
function ofuSkyPx(x, y, h, S, M) {
  const yb = 214 - 0.42 * x + 16 * (Duo.nz(x * 0.012, 4) - 0.5), g = Math.exp(-(((y - yb) / 44) ** 2)), n = Duo.fbm((x + y * 0.4) * 0.022, (y - x * 0.4) * 0.034), rift = Math.exp(-(((y - yb - 7 + 26 * (Duo.nz(x * 0.021, 9) - 0.5)) / 9) ** 2)) * g;
  const z = hash2(x, y, 3301), p = 0.0024 + 0.014 * g * (1 - rift); if (z < p * (1 - 0.7 * h)) { const b = hash2(x, y, 3303); return Duo.hex(b > 0.93 ? '#ffffff' : b > 0.7 ? '#ffe9c4' : b > 0.36 ? '#a4aad8' : '#5c659c'); }
  const v = 0.5 + 3.5 * h ** 1.7 + g * (3.4 * n - 0.5) - rift * 2.1 + (bayer(x, y) - 0.5) * 0.85, k = clamp(Math.floor(v), 0, 6); return (g * n > 0.3 + 0.12 * bayer(x, y) ? M : S)[k];
}
const OFUH = { fx: 250, fy: 291 };
const ofuCrest = x => 231 + 30 * ((x - 292) / 340) ** 2 + 2.2 * Math.sin(x * 0.031 + 1) + 1.1 * Math.sin(x * 0.083);
const ofuSkyPic = () => ofuStill('sky', g => { const S = Duo.ramp(OFU_SKY), M = Duo.ramp(OFU_MILK); Duo.raster(g, -8, -8, AW + 16, AH + 16, (x, y) => ofuSkyPx(x, y, clamp(y / 262, 0, 1), S, M)); });
// the hill, on its own: whatever stands behind it is drawn between it and the sky
const ofuHillPic = () => ofuStill('hill', g => {
  const G = Duo.ramp(OFU_GRASS), E = Duo.ramp(OFU_EARTH), far = Duo.hex('#111736'), farL = Duo.hex('#2a3464'), near = Duo.hex('#0b1024'), nearL = Duo.hex('#1c2546');
  Duo.raster(g, -8, -8, AW + 16, AH + 16, (x, y) => {
    const c = ofuCrest(x); if (y < c) { const a = 226 + 13 * Math.sin(x * 0.0125 + 2.2) + 20 * (Duo.nz(x * 0.024, 7) - 0.5) + 5 * (Duo.nz(x * 0.09, 2) - 0.5), b = 243 + 10 * Math.sin(x * 0.017 + 0.4) + 15 * (Duo.nz(x * 0.031, 31) - 0.5); return y >= b ? (y < b + 1.4 ? nearL : near) : y >= a ? (y < a + 1.2 ? farL : far) : 0; }
    const d = y - c, k = d / 90, e = Math.hypot((x - OFUH.fx) / 96, (y - OFUH.fy) / 25) + 0.55 * (Duo.fbm(x * 0.07, y * 0.16) - 0.5), blades = Duo.nz(x * 0.55 + y * 0.12, y * 0.17), tuft = Duo.nz(x * 0.085, y * 0.21);
    if (e < 1) { const v = 1.2 + 2.2 * Duo.fbm(x * 0.1 + 9, y * 0.28) + 1.1 * (1 - e) + (bayer(x, y) - 0.5) * 0.7 - (e > 0.86 ? 0.9 : 0) + (hash2(x >> 1, y, 3311) > 0.985 ? 1.6 : 0); return E[clamp(Math.floor(v), 0, 5)]; }
    if (d < 1.5) return G[6]; if (d < 3) return G[5];
    const v = 3.3 - 2.1 * Math.min(1, k) + 2.5 * (tuft - 0.5) + 1.7 * (blades - 0.5) + (bayer(x, y) - 0.5) * 0.5 + (hash2(x, y >> 1, 3313) > 0.982 ? 1.4 : 0) - 0.4 * Math.abs(x - 290) / 340; return G[clamp(Math.floor(v), 0, 6)];
  });
  // tall grass along the top, bent the same way, and a few flowers shut for the night
  for (let i = 0; i < 210; i++) { const x = -8 + hash2(i, 1, 3321) * (AW + 16), y = ofuCrest(x) + 1, h = 2 + 6 * hash2(i, 2, 3321) ** 2; for (let j = 0; j < h; j++) Duo.rect(g, x + j * 0.45, y - j, 1, 1, j > h - 2 ? OFU_GRASS[6] : OFU_GRASS[4]); }
  for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 3323) * AW, y = 246 + hash2(i, 2, 3323) * 70; if (Math.hypot((x - OFUH.fx) / 100, (y - OFUH.fy) / 27) < 1) continue; const h = 3 + 4 * hash2(i, 3, 3323); for (let j = 0; j < h; j++) { Duo.rect(g, x + j * 0.4, y - j, 1, 1, j > h - 2 ? OFU_GRASS[5] : OFU_GRASS[3]); Duo.rect(g, x + 2 - j * 0.3, y - j * 0.8, 1, 1, OFU_GRASS[3]); } if (i % 7 === 0) Duo.rect(g, x + h * 0.4, y - h, 2, 1, '#8a80b0'); }
});
function ofuTwinkle(q, T, y1) { for (let i = 0; i < 46; i++) { const x = hash2(i, 1, 3331) * AW, y = hash2(i, 2, 3331) ** 1.3 * y1, tw = Math.sin(T * (1.1 + 1.9 * hash2(i, 3, 3331)) + i * 2.3); if (tw < 0.2) continue; Duo.rect(q, x, y, 1, 1, tw > 0.7 ? '#ffffff' : '#c0c4e8'); if (tw > 0.75 && i % 5 === 0) { Duo.rect(q, x - 1, y, 3, 1, '#a0a8dc'); Duo.rect(q, x, y - 1, 1, 3, '#a0a8dc'); Duo.rect(q, x, y, 1, 1, '#ffffff'); } } }

// ---------------------------------------------------------------- fire
// One body of it standing on (x, y), w half as wide as it is and h tall, torn into tongues toward the top. R: its ramp, dark to pale. mix: other ramps it has
// round the outside of it, from its left side to its right (the heart of it stays R). rag: how torn its foot and its sides are, in pixels
function ofuFlame(q, name, T, x, y, w, h, R, o = {}) {
  if (h < 3 || w < 2) return; const C = Duo.ramp(R), X = (o.mix || []).map(r => Duo.ramp(r)), W = w * 1.6, sd = o.seed || 0, lean = o.lean || 0, sp = o.speed || 1, nm = X.length, cap = o.cap == null ? 6 : o.cap, rag = o.rag || 0, fx = 1.5 / Math.max(w, 7), fy = 2.1 / Math.max(h, 24);
  Duo.cel(q, name, T, o.hz || 20, x - W - Math.max(0, -lean * w), y - h, W * 2 + Math.abs(lean * w), h + 3 + rag * 2, (px, py, t) => {
    const v = (y + (rag ? rag * (0.7 - 1.5 * Math.min(1.6, ((px - x) / w) ** 2) + 2 * (Duo.nz((px - x) * 0.24 + 40, t * 5) - 0.5)) : 0) - py) / h; if (v < (rag ? 0 : -0.06) || v > 1) return 0; const vv = Math.max(0, v), sw = (Duo.nz(vv * 1.7 - t * 1.5 * sp + sd, 3 + sd) - 0.5) * w * 1.3 * vv + lean * vv * vv * w, pr = (vv < 0.14 ? 0.74 + vv * 1.9 : 1 - ((vv - 0.14) / 0.86) ** 1.25 * 0.8) * (rag ? 0.74 + 0.6 * Duo.nz(py * 0.075 + t * 7 * sp, px < x ? 3 : 8) : 1);
    const u = (px + 0.5 - x - sw) / (w * pr), a = u < 0 ? -u : u; if (a > 1.4) return 0;
    const n = Duo.nz((px - x) * fx + sd * 3, py * fy + t * 2.3 * sp) * 0.64 + Duo.nz((px - x) * fx * 2.3 + 9, py * fy * 2.2 + t * 4.1 * sp) * 0.36, z = 1.04 - a * a * 0.72 - vv * 0.74 + (n - 0.5) * (0.46 + 1.3 * vv); if (z < 0.15) return 0;
    const k = clamp(Math.floor((z - 0.15) * 7.6 + (bayer(px, py) - 0.5) * 0.25), 0, cap); if (!nm || k > 1) return C[nm ? Math.min(cap, k + 1) : k]; const lick = Duo.nz((px - x) * fx * 0.8 + 31 + (u < 0 ? 5 : 0), py * fy * 0.55 + t * 1.9 * sp) * nm * 2.2 + (u < 0 ? 0 : 2.4), li = Math.floor(lick), lf = lick - li; if (lf < 0.24) return C[k + 2]; return X[li % nm][k + 3];
  }, { ph: o.ph });
}
// a line of flame running along the ground from (x0, y0) to (x1, y1): lit from u0 to u1 of the way, highest where it's just got to
function ofuFuse(q, name, T, x0, y0, x1, y1, u0, u1, R, seed) {
  const C = Duo.ramp(R), a = Math.min(x0, x1), b = Math.max(x0, x1), ya = Math.min(y0, y1); if (b - a < 6) return; Duo.cel(q, name, T, 24, a - 3, ya - 30, b - a + 6, Math.abs(y1 - y0) + 36, (X, Y, t) => {
    const u = (X + 0.5 - x0) / (x1 - x0); if (u < u0 || u > u1) return 0; const base = lerp(y0, y1, u) + 1.6 * Math.sin(u * 6 + seed), hd = Math.exp(-(u1 - u) * 7), n = Duo.nz(X * 0.17 + seed, t * 5.4) * 0.6 + Duo.nz(X * 0.4 + seed, t * 9) * 0.4, h = (5 + 15 * n) * (0.7 + 0.9 * hd) * clamp((u - u0) * 14 + 0.3, 0.3, 1), v = (base - Y) / h;
    if (v < 0) { const e = Y - base; return e < 2 ? C[e < 1 ? 5 : 3] : e < 5 && bayer(X, Y) > e / 5 ? C[2] : 0; } if (v > 1) return 0; return C[clamp(Math.floor((1 - v) * 5.4 + (n - 0.5) * 2 + hd * 1.2), 1, 6)];
  });
}
// the campfire: a ring of stones, crossed logs, embers, and the fire. k: how big it is (1 as it always is), R: its colour now
function ofuCamp(q, T, k, o = {}) {
  const x = o.x || OFUH.fx, y = o.y || OFUH.fy, st = o.stones !== false, S = [[-19, -1, 4], [-14, -5, 3.4], [-6, -7, 3.2], [3, -7, 3.4], [11, -6, 3.2], [18, -2, 4], [15, 3, 4.2], [6, 5, 4.4], [-4, 5.5, 4], [-13, 4, 4.4]], lit = clamp(o.lit == null ? k : o.lit, 0.1, 1.4), F = o.R || OFU_R.fire;
  const stone = (s, i) => { const [a, b, r] = s, c = b < 0 ? 1 : -1; Duo.poly(q, [[x + a - r, y + b], [x + a - r * 0.7, y + b - r * 0.9], [x + a + r * 0.4, y + b - r], [x + a + r, y + b - r * 0.2], [x + a + r * 0.8, y + b + r * 0.5], [x + a - r * 0.8, y + b + r * 0.5]], '#0e0a12'); Duo.poly(q, [[x + a - r + 1, y + b], [x + a - r * 0.6, y + b - r * 0.7], [x + a + r * 0.4, y + b - r * 0.8], [x + a + r - 1, y + b - r * 0.1], [x + a + r * 0.5, y + b + r * 0.3]], '#3a3038'); const g = a < 0 ? 1 : -1; Duo.rect(q, x + a - r * 0.4 + g, y + b - r * 0.8, r * 0.9, 1, lit > 0.3 ? (c > 0 ? '#c8683a' : '#f0a060') : '#5a4c54'); Duo.rect(q, x + a + g * r * 0.4, y + b - r * 0.4, 1, r * 0.5, lit > 0.3 ? '#8a4430' : '#443840'); void i; };
  if (st) S.forEach((s, i) => { if (s[1] < 0) stone(s, i); });
  const f = Math.floor(T * 5), E = (a, b, c, d, s) => { const n = 24; for (let i = 0; i <= n; i++) { const X = Math.round(lerp(a, c, i / n)), Y = Math.round(lerp(b, d, i / n)), h = hash2(i, f >> 2, 3341 + s); Duo.rect(q, x + X, y + Y - 2, 1, 4, '#150a0c'); Duo.rect(q, x + X, y + Y - 1, 1, 2, h < 0.34 * lit ? F[5] : h < 0.6 * lit ? F[4] : '#3a1c18'); Duo.rect(q, x + X, y + Y - 2, 1, 1, '#54322a'); } };
  for (let i = -11; i <= 11; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) < 12 - Math.abs(j) * 3) { const h = hash2(i, j + f * 3, 3343); Duo.rect(q, x + i, y + j, 1, 1, h < 0.22 * lit ? F[5] : h < 0.55 * lit ? F[3] : F[1]); }
  E(-13, 2, 9, -3, 1); E(-9, -3, 13, 2, 2); if (k > 0.05) ofuFlame(q, 'ofuCF' + (o.name || ''), T, x, y - 1, 9 + 4 * k, 36 * k, F, { mix: o.mix, hz: 20, seed: 2, cap: 6, rag: clamp((k - 1.6) * 5, 0, 9) });
  if (st) S.forEach((s, i) => { if (s[1] >= 0) stone(s, i); });
}
// its light on the ground
const ofuGlow = (q, k, R) => { if (k > 0.03) Duo.pool(q, OFUH.fx, OFUH.fy + 1, 60 + 74 * Math.sqrt(k), R ? [R[1], R[2], R[3], R[4]] : ['#3a1418', '#742a1c', '#b85424', '#f8a048'], Math.min(1.15, 0.55 + 0.4 * k), 0.29); };
// the shadow someone throws, away from the fire
function ofuShade(q, x, y, up = 0, k = 1) {
  const dx = x - OFUH.fx, s = dx < 0 ? -1 : 1, L = (16 + Math.min(40, Math.abs(dx) * 0.3)) * k, c = Duo.hex('#05060c', up > 60 ? 70 : 132), r = up > 40 ? 9 : 13;
  Duo.raster(q, x - L - r, y - 7, (L + r) * 2, 14, (X, Y) => { const a = (X - x) / r, b = (Y - y) / 4.2; if (a * a + b * b < 1) return c; if (up > 3) return 0; const d = (X - x) * s; if (d <= 0 || d > L) return 0; return Math.abs(Y - y + d * 0.02) < 4 * (1 - d / L * 0.7) && bayer(X, Y) > d / L * 0.8 ? c : 0; });
}
// the wall of flame behind them as they stand there. k: how high it has got, 0 .. 1
function ofuWall(q, T, k, base) {
  const F = Duo.ramp(OFU_R.fire), H = 262 * k + 1, blk = Duo.hex('#0a0308');
  Duo.cel(q, 'ofuWall', T, 16, -8, -8, AW + 16, base + 8, (x, y, t) => {
    const v = (base - y) / H, big = 0.58 + 0.62 * Duo.nz(x * 0.014 + 5 + Math.sin(t * 0.9) * 0.2, 3 + t * 0.7), w = v / big; if (w > 1.5) return blk;
    const wob = Duo.nz(y * 0.013 + t * 1.1, x * 0.004 + 9) * 1.5, n = Duo.nz(x * 0.024 + wob, y * 0.0115 + t * 2.4) * 0.62 + Duo.nz(x * 0.061 + wob * 2, y * 0.03 + t * 5) * 0.38, z = 1.16 - w * 0.98 + (n - 0.5) * (0.75 + 1.05 * w); if (z < 0.12) return blk;
    return F[clamp(Math.floor((z - 0.12) * 5.6 + (bayer(x, y) - 0.5) * 0.3), 0, 5)];
  });
}

// ---------------------------------------------------------------- what each of them does
// Simon's: the ice behind his blade stands up as one wave, higher and higher, and freezes as it breaks. It runs from x0 to x1 along the floor at y; head: how
// far it has got; H: how high it is at its end; melt 0 .. 1: it goes to water from the top down
const ofuWaveH = (W, x) => W.H * clamp((x - W.x0) / (W.x1 - W.x0), 0, 1) ** 1.55;
function ofuWave(q, T, W, head, melt = 0) {
  if (head <= W.x0 + 4 || melt >= 1) return; const I = Duo.ramp(['#160a34', '#2c1866', '#4c30a4', '#7a5cd8', '#a994f4', '#d4ccff', '#f6f4ff']), y0 = W.y, lip = 44, top = y0 - W.H - 22, done = clamp((head - W.x1 + 30) / 46, 0, 1);
  Duo.cel(q, 'ofuWv' + (W.name || ''), T, melt > 0 ? 20 : head < W.x1 + 16 ? 60 : 8, W.x0 - 6, top, W.x1 - W.x0 + lip + 14, W.H + 32, (x, y) => {
    if (x > head + 4) return 0; const grow = clamp((head - x) / 34, 0, 1) ** 0.6, hx = ofuWaveH(W, Math.min(x, W.x1)), h = hx * grow * (1 - melt * 1.02), v = y0 - y; let e, over = false;
    if (x <= W.x1) { const face = W.x1 - 26 * done * Math.sin(Math.PI * clamp(v / W.H, 0, 1)) + 4; if (v > h || v < -5 * Math.min(1, hx / 12) || (x > face && v < W.H - 20)) return 0; e = h - v; if (x > face - 2.2 && v < W.H - 16) return I[0]; }
    else { if (melt > 0.02) return 0; const u = (x - W.x1) / lip; if (u > done) return 0; const ty = W.H + 15 * Math.sin(u * 2.0) - 20 * u * u, th = 25 * (1 - u) ** 0.75 + 1; if (v > ty || v < ty - th) return 0; e = ty - v; over = th - e < 2.2; }
    if (over) return I[1]; if (e < 1.6) return I[6]; if (e < 3.6) return I[5];
    // big flat faces, all cut the same way the wave is going, each with one bright side
    const a = (x * 0.82 + v * 0.6) / 25, b = (v * 0.92 - x * 0.34) / 33, r = Math.floor(b), fa = a + hash2(r, 5, 3351) * 0.8, c = Math.floor(fa), f = fa - c, s = hash2(c, r, 3353); if (f < 0.05) return I[5]; if (f > 0.95) return I[1];
    let k = 1.35 + 2.7 * s + (1 - f) * 0.9 - 0.012 * e + (v < 7 ? -1 : 0); if (melt > 0) k += (Duo.nz(x * 0.1, y * 0.1 + T * 3) - 0.5) * 2; return I[clamp(Math.floor(k), 1, 5)];
  });
}
// the strip he leaves along the grass
function ofuStrip(q, x0, x1, y, a = 1) { const I = Duo.ramp(['#2c1866', '#4c30a4', '#8a70e4', '#c4b8ff', '#f6f4ff']); if (x1 - x0 < 4 || a <= 0) return; Duo.raster(q, x0, y - 6, x1 - x0, 13, (x, Y) => { const u = (x - x0) / (x1 - x0), w = 5.6 * Math.min(1, u * 6, (1 - u) * 12) * (0.75 + 0.5 * Duo.nz(x * 0.06, 5)), d = Math.abs(Y - y) / w; if (d > 1 || (a < 1 && Duo.nz(x * 0.13, Y * 0.2) > a)) return 0; return I[d > 0.78 ? 0 : (((x + Y * 2) / 17) | 0) % 5 === 0 ? 4 : Duo.nz(x * 0.05, Y * 0.3) > 0.55 ? 3 : 2]; }); }

// Tess's: one arrow, and the long green feather of wind it pulls after it. (x0, y0) .. (x1, y1), its head at the end; fade 0 .. 1
function ofuFeather(q, x0, y0, x1, y1, W, fade, seed) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 6 || fade >= 1) return; const G = OFU_R.archer, c = (x1 - x0) / L, s = (y1 - y0) / L, P = (a, b) => [x0 + c * a - s * b, y0 + s * a + c * b], n = Math.max(5, Math.round(L / 11));
  for (let j = 0; j < n; j++) for (const d of [-1, 1]) {
    const u = (j + 0.5) / n, w = W * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.92)) ** 0.7 * (0.82 + 0.36 * hash2(j, seed + d, 3361)) * (1 - fade * 0.7); if (w < 1.5 || u < fade * 1.1 || hash2(j, seed + d, 3363) < fade * 0.8) continue;
    const a = u * L, bk = w * 0.95, wd = L / n * 0.92; Duo.poly(q, [P(a + wd * 0.7, 0), P(a - bk * 0.55 + wd * 0.75, d * w * 0.72), P(a - bk, d * w), P(a - bk * 0.75 - wd * 0.2, d * w * 0.66), P(a - wd * 0.45, 0)], G[1]);
    Duo.poly(q, [P(a + wd * 0.5, 0), P(a - bk * 0.55 + wd * 0.5, d * w * 0.66), P(a - bk * 0.92, d * w * 0.9), P(a - wd * 0.3, 0)], G[d < 0 ? 4 : 2]); if (d < 0) Duo.poly(q, [P(a + wd * 0.5, 0), P(a - bk * 0.55 + wd * 0.5, d * w * 0.66), P(a - bk * 0.4, d * w * 0.5)], G[5]);
  }
  const a = P(L * fade, 0), b = P(L - 5, 0); fxLine(q, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), '#e0b870'); fxLine(q, Math.round(a[0]), Math.round(a[1]) + 1, Math.round(b[0]), Math.round(b[1]) + 1, '#6c4426');
  Duo.poly(q, [P(L + 8, 0), P(L - 7, -5.5), P(L - 4, 0), P(L - 7, 5.5)], '#141a2c'); Duo.poly(q, [P(L + 6, 0), P(L - 5, -4), P(L - 3, 0)], '#f0fff4'); Duo.poly(q, [P(L + 6, 0), P(L - 3, 0), P(L - 5, 4)], '#88a0ac');
}

// water in a rope along the points P, w half as thick as it is
function ofuRope(q, P, w, R, T, seed = 0) {
  if (P.length < 3) return; const n = P.length - 1, S = (k, d) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / n, W = w * k * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.8))) * (0.78 + 0.5 * Duo.nz(u * 5 - T * 5, seed + 3)); A.push([P[i][0] + nx * (W + d), P[i][1] + ny * (W + d)]); B.push([P[i][0] - nx * (W - d), P[i][1] - ny * (W - d)]); } return A.concat(B.reverse()); };
  Duo.poly(q, S(1.3, 0), R[1]); Duo.poly(q, S(1, 0), R[3]); Duo.poly(q, S(0.6, -w * 0.22), R[4]); Duo.poly(q, S(0.22, -w * 0.5), R[6]);
}
// Sophie's: a ball of water that goes round and round. side: -1 the far half (behind whoever is in it), 1 the near half. zap 0 .. 1: lightning in it
function ofuBall(q, T, x, y, r, side, zap = 0) {
  if (r < 3) return; const B = Duo.ramp(['#04081c', '#0a1a44', '#12367a', '#2060bc', '#4896e8', '#92d0ff', '#f0fcff']), Z = Duo.ramp(['#1a4ea0', '#4c9cec', '#a4dcff', '#dcf6ff', '#ffffff', '#ffffff', '#ffffff']), R = r * 1.1;
  Duo.cel(q, 'ofuBl' + side, T, 24, x - R, y - R, R * 2, R * 2, (X, Y, t) => {
    const dx = X + 0.5 - x, dy = Y + 0.5 - y, an = Math.atan2(dy, dx), rr = r * (1 + 0.05 * Math.sin(an * 3 + t * 7) + 0.035 * Math.sin(an * 5 - t * 9)), d = Math.hypot(dx, dy) / rr; if (d >= 1) return 0;
    const lat = dy / rr, c = Math.sqrt(Math.max(0.001, 1 - lat * lat)), ln = Duo.asin(clamp(dx / rr / c, -1, 1)) * side + t * 5.4, n = Duo.nz(ln * 1.25 + lat * 1.7 + 20, lat * 3.1 + 7 + Math.sin(ln) * 0.3) * 0.68 + Duo.nz(ln * 3.1 + 5, lat * 7) * 0.32, K = zap > 0.5 ? Z : B;
    if (d > 0.955) return K[side > 0 ? (dx * -0.6 - dy * 0.8 > r * 0.2 ? 6 : 1) : 1]; if (side < 0) return K[clamp(Math.floor(0.6 + n * 3.2), 0, 3)];
    if (d > 0.88) return K[dx * -0.6 - dy * 0.8 > 0 ? 5 : 3]; const hl = Math.hypot(dx + r * 0.42, dy + r * 0.5) / r; if (hl < 0.17 && dx * 0.3 - dy * 0.8 > -r) return K[6];
    if (n > 0.63) return K[n > 0.76 ? 6 : 5]; if (n > 0.55) return K[4]; if (n < 0.33 && d > 0.45) return K[2]; return 0;
  }, { ph: side > 0 ? 0.5 : 0 });
}
// the ball broken: one crown of water thrown out from (x, y), d seconds ago, going down on its own weight
function ofuSplash(q, T, x, y, r, d, floor) {
  if (d < 0 || d > 0.75) return; const R = ['#0a1a44', '#12367a', '#2060bc', '#4896e8', '#92d0ff', '#f0fcff']; const n = 13; for (let i = 0; i < n; i++) {
    const a = i / n * TAU + 0.25 * hash2(i, 1, 3371), sp = r * (3.2 + 2.6 * hash2(i, 2, 3371)), L = [], cx = Math.cos(a), sy = Math.sin(a) * 0.86; for (let k = 0; k <= 5; k++) { const t = Math.max(0, d - k * 0.026), e = 1 - Math.exp(-t * 5); L.push([x + cx * (r * 0.7 + sp * e * 0.24 * 1.6), y + sy * (r * 0.7 + sp * e * 0.24 * 1.6) + 330 * t * t]); } if (L[0][1] > floor + 8) continue; const w = (9 - 8 * d) * (0.6 + 0.7 * hash2(i, 3, 3371)); if (w < 1) continue;
    const H = L[0], Z = L[5], dx = H[0] - Z[0], dy = H[1] - Z[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, D = (m, o) => { const A = [[Z[0] - uy * 0.6, Z[1] + ux * 0.6]]; for (let j = 0; j <= 6; j++) { const b = Math.PI / 2 - Math.PI * j / 6; A.push([H[0] + o - uy * Math.sin(b) * m + ux * Math.cos(b) * m, H[1] + o + ux * Math.sin(b) * m + uy * Math.cos(b) * m]); } A.push([Z[0] + uy * 0.6, Z[1] - ux * 0.6]); return A; }; Duo.poly(q, D(w + 1.4, 0), R[0]); Duo.poly(q, D(w, 0), R[3]); Duo.poly(q, D(w * 0.6, -w * 0.25), R[4]); Duo.rect(q, H[0] - w * 0.55, H[1] - w * 0.55, Math.max(1, w * 0.5), Math.max(1, w * 0.4), R[5]);
  }
}

// Celestia's: her lantern, as big as a cart. s: how big (1: about 74 px tall), a: how far it's tipped (radians; 0 hangs straight down from its ring)
function ofuLamp(q, x, y, s, a, T) {
  const c = Math.cos(a), n = Math.sin(a), P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s], pl = (L, col) => Duo.poly(q, L.map(p => P(p[0], p[1])), col), G = OFU_R.healer, K = ['#1a0e08', '#3e2410', '#7a4c18', '#b8802a', '#ecbc50', '#ffe9a0'], f = Math.floor(T * 14) % 3;
  pl([[-5, -42], [5, -42], [8, -35], [5, -29], [-5, -29], [-8, -35]], K[0]); pl([[-3, -40], [3, -40], [5, -35], [3, -31], [-3, -31], [-5, -35]], K[3]); pl([[-1.5, -38], [1.5, -38], [2.5, -35], [1.5, -33], [-1.5, -33], [-2.5, -35]], K[0]);
  pl([[-28, -13], [-13, -30], [13, -30], [28, -13], [24, -9], [-24, -9]], K[0]); pl([[-25, -13], [-12, -28], [0, -28], [0, -12]], K[4]); pl([[0, -28], [12, -28], [25, -13], [0, -12]], K[2]); pl([[-25, -13], [-12, -28], [-8, -28], [-17, -13]], K[5]);
  pl([[-22, -10], [22, -10], [19, 26], [-19, 26]], K[0]); pl([[-19, -9], [19, -9], [16.5, 24], [-16.5, 24]], G[4]); pl([[-15, -7], [15, -7], [12, 23], [-12, 23]], G[5]); pl([[-7 - f, 18], [-8, 4], [-1 + f, -6], [7, 5], [6 + f, 18]], G[6]);
  for (const u of [-18, -6.5, 4, 15.5]) pl([[u, -10], [u + 2.6, -10], [u * 0.88 + 2.4, 25], [u * 0.88, 25]], u < 0 ? K[3] : K[1]); pl([[-20, 7], [20, 7], [19.6, 9.6], [-19.6, 9.6]], K[2]);
  pl([[-25, 24], [25, 24], [21, 36], [-21, 36]], K[0]); pl([[-22, 25.5], [0, 25.5], [0, 33.5], [-19, 33.5]], K[4]); pl([[0, 25.5], [22, 25.5], [19, 33.5], [0, 33.5]], K[2]);
}
function ofuChain(q, x0, y0, x1, y1, big) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (big ? 8 : 5))), c = (x1 - x0) / (L || 1), s = (y1 - y0) / (L || 1); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), l = big ? 5.4 : 3.4, w = i % 2 ? (big ? 1.4 : 0.9) : big ? 3 : 1.8, P = (a, b) => [x + c * a - s * b, y + s * a + c * b]; Duo.poly(q, [P(-l, -w - 1), P(l, -w - 1), P(l, w + 1), P(-l, w + 1)], '#1a0e08'); Duo.poly(q, [P(-l + 1, -w), P(l - 1, -w), P(l - 1, w), P(-l + 1, w)], i % 2 ? '#8a5c20' : '#d89c3c'); if (!(i % 2) && big) Duo.poly(q, [P(-l + 2.4, -w + 1.6), P(l - 2.4, -w + 1.6), P(l - 2.4, w - 1.4), P(-l + 2.4, w - 1.4)], '#1a0e08'); } }

// What something heavy leaves behind it as it goes round (cx, cy): one crescent, R out, th of that thick at its head, from a0 (its tail) to a1 (its head), in
// degrees, 0 along the ground to the right and 90 straight up. eat 0 .. 1: torn away from the tail. ryx: how much flatter than round
function ofuSwath(q, name, T, cx, cy, R, th, a0, a1, ramp, o = {}) {
  const sp = a1 - a0; if (Math.abs(sp) < 4) return; const C = Duo.ramp(ramp), eat = o.eat || 0, sq = o.sq || 1, sd = Math.floor(T * 20) * 0.37, E = Duo.seen(), x0 = Math.max(E[0], Math.floor(cx - R)), x1 = Math.min(E[2], cx + R + 1), y0 = Math.max(E[1], Math.floor(cy - R * sq)), y1 = Math.min(E[3], o.clip || 999, cy + R * sq + 1); if (x1 <= x0 || y1 <= y0) return; const r0 = (1 - th * 1.3) * R, top = o.cap == null ? 6 : o.cap;
  Duo.cel(q, name, T, o.hz || 60, x0, y0, x1 - x0, y1 - y0, (X, Y) => {
    const dx = X + 0.5 - cx, dy = (cy - Y - 0.5) / sq, r2 = dx * dx + dy * dy; if (r2 > R * R || r2 < r0 * r0) return 0; let u = -1; const a = Math.atan2(dy, dx) / D2R; for (const k of [-360, 0, 360]) { const w = (a + k - a1) / (a0 - a1); if (w >= 0 && w <= 1) { u = w; break; } } if (u < 0) return 0;
    const v = 1 - Math.sqrt(r2) / R, w = th * (1 - u) ** 0.66 * (0.8 + 0.55 * u) * (1 - eat * 0.5) * Math.min(1, 0.22 + u * 11); if (v > w * 1.2) return 0; const st = Duo.nz(v * 30, u * 2.4 + sd) * 0.6 + Duo.nz(v * 80 + 9, u * 4 - sd) * 0.4, e = v / w; if (e > 0.66 + st * 0.55 || st * 0.75 + (1 - u) * 0.5 < eat * 1.3 - 0.02) return 0; if (v < 0.014 && u < 0.8) return C[u < 0.4 ? top : top - 1];
    return C[clamp(Math.floor((1 - e * 0.55 - u * 0.45 + (st - 0.5) * 0.9 - eat * 0.4) * 6 + (bayer(X, Y) - 0.5) * 0.4), 0, u < 0.14 ? top - 1 : top - 2)];
  });
}

// ---------------------------------------------------------------- where the knight is seen
// the hill from down below it, for the hand and the climb: the ground alone, over whatever comes up out of it
const ofuLowY = x => 287 + 40 * ((x - 320) / 330) ** 2 + 2 * Math.sin(x * 0.04) + 5 * (Duo.nz(x * 0.05, 3) - 0.5);
const ofuLowPic = () => ofuStill('low', g => { const G = Duo.ramp(['#04050c', '#080c14', '#0e161c', '#17242a', '#243638', '#3a524c']); Duo.raster(g, -8, 270, AW + 16, AH - 262, (x, y) => { const d = y - ofuLowY(x); if (d < 0) return 0; if (d < 1.4) return G[5]; const v = 2.9 - d * 0.055 + 2 * (Duo.nz(x * 0.09, y * 0.22) - 0.5) + 1.6 * (Duo.nz(x * 0.5, y * 0.2) - 0.5) + (bayer(x, y) - 0.5) * 0.5; return G[clamp(Math.floor(v), 0, 4)]; }); for (let i = 0; i < 230; i++) { const x = -8 + hash2(i, 1, 3381) * (AW + 16), y = ofuLowY(x) + 1, h = 2 + 7 * hash2(i, 2, 3381) ** 2; for (let j = 0; j < h; j++) Duo.rect(g, x + j * 0.4, y - j, 1, 1, j > h - 2 ? '#3a524c' : '#17242a'); } });
// light along the top of that ground, from something burning at x0: k how strong
function ofuLowGlow(q, T, x0, w, k) { if (k <= 0) return; const F = Duo.ramp(['#4a1618', '#8a2c1a', '#d8581e', '#ff9c3c', '#ffd88c']); Duo.cel(q, 'ofuLG', T, 15, x0 - w, 272, w * 2, 74, (x, y, t) => { const d = y - ofuLowY(x); if (d < 0 || d > 40) return 0; const v = k * (1 - Math.abs(x - x0) / w) - d * 0.03 + 0.3 * (Duo.nz(x * 0.12, y * 0.3 + t * 2) - 0.5) + (d < 2 ? 0.25 : 0), i = Math.floor(v * 5 + (bayer(x, y) - 0.5)); return i < 0 ? 0 : F[Math.min(4, i)]; }); }
// smoke standing up behind it, lit from inside. A bank of it, painted once: [left heap, right heap] and what's between them open to the sky
const ofuBankPic = () => ofuStill('bank', g => {
  g.drawImage(ofuSkyPic(), -8, -8); const B = []; for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, k = hash2(i, 1, 3391), y = 376 - 330 * hash2(i, 2, 3391) ** 0.9, r = 24 + 40 * hash2(i, 3, 3391); B.push([320 + s * (150 + 60 * (1 - (360 - y) / 330) * -1 + 210 * k ** 0.8 + (360 - y) * 0.18), y, r, 30 * hash2(i, 4, 3391) - Math.abs(k) * 20]); }
  Duo.billow(g, B, OFU_SMOKE, { light: [0, 0.75, 0.32], rough: 0.24, seed: 5, lift: -0.16 });
});
const ofuBank = (q, T, dx = 0, dy = 0, dark = 0) => { q.drawImage(ofuBankPic(), Math.round(-8 + dx), Math.round(-8 + dy)); if (dark > 0) { q.globalAlpha = dark; Duo.rect(q, -9, -9, AW + 18, AH + 18, '#05050f'); q.globalAlpha = 1; } };
// sparks going up past it all
function ofuSparks(q, T, n, seed, o = {}) { const v0 = o.speed || 60; for (let i = 0; i < n; i++) { const sp = v0 * (0.6 + 0.9 * hash2(i, 3, seed)), P = o.h || 390, y = ((hash2(i, 1, seed) * P - T * sp) % P + P) % P - 12, x = ((hash2(i, 2, seed) * 680 + Math.sin(T * 1.9 + i * 2.1) * 10 + T * (o.wind || 6)) % 680 + 680) % 680 - 20, c = Math.floor(T * 7 + i * 3) % 6, R = o.R ? o.R[i % o.R.length] : OFU_R.fire; const z = i % 5 ? 1 : 2; Duo.rect(q, x, y, z, z, c === 0 ? R[3] : c < 3 ? R[5] : R[4]); } }

// the sky all the way up, for the look up at it standing: the same one at its foot, and more stars over that
const ofuTallSky = () => ofuStill('tallsky', g => { const S = Duo.ramp(OFU_SKY), M = Duo.ramp(OFU_MILK), im = g.createImageData(AW + 16, 640), D = new Uint32Array(im.data.buffer); for (let y = 0; y < 640; y++) for (let x = 0; x < AW + 16; x++) D[y * (AW + 16) + x] = ofuSkyPx(x - 8, y - 272, clamp((y - 272) / 262, 0, 1), S, M); g.putImageData(im, 0, 0); }, AW + 16, 640);
// a thin bank of cloud, seen from the side: it goes past while the view climbs. Two of them, lit underneath
const ofuBelt = (n = 0) => ofuStill('belt' + n, g => { const B = [], H = u => 0.35 + 0.65 * Math.abs(Math.sin(u * 5.3 + n * 1.9)) ** 1.4; for (let i = 0; i < 46; i++) { const u = i / 45; if (n > 1) { const lo = Duo.nz(u * 9 + n * 5, 3), r = 11 + 15 * Duo.nz(u * 17 + n * 3, 8); B.push([lerp(-30, 670, u), 74 + 34 * lo + 5 * hash2(i, n, 3601) - r * 0.2, r, 0]); continue; } B.push([lerp(-30, 670, u), 92 + 6 * hash2(i, n, 3601), 22 + 8 * hash2(i, n, 3603), 0]); }          // (2 and 3 are seen side on for longer: they hang down in places, where the others are level underneath)
  for (let i = 0; i < 64; i++) { const u = hash2(i, n, 3605), k = hash2(i, n, 3607), h = H(u); B.push([lerp(-30, 670, u), 88 - 46 * h * k, (12 + 17 * hash2(i, n, 3609)) * (1.15 - 0.6 * k) * (0.6 + 0.5 * h), 14 * (1 - k)]); } Duo.billow(g, B, ['#0b0f22', '#141b38', '#222b52', '#364270', '#5a5a80', '#a06a58', '#e09a5c'], { light: [0, 0.85, 0.34], rough: 0.3, seed: 9 + n, lift: -0.2 }); }, AW + 16, n > 1 ? 172 : 134);
// his sword, stood in the ground by where he sits
function ofuStuck(q, x, y) { const r = (a, b, w, h, c) => Duo.rect(q, x + a, y + b, w, h, c); r(-2, 0, 6, 2, '#1c1418'); r(-3, 1, 9, 1, '#3a2a28'); r(-1, -18, 4, 19, '#12101c'); r(0, -18, 1, 18, '#c8d0e8'); r(1, -18, 1, 18, '#7c86ac'); r(0, -12, 1, 7, '#ffd8a0'); r(-4, -20, 10, 3, '#12101c'); r(-3, -19, 8, 1, '#c8963c'); r(-1, -26, 4, 7, '#12101c'); r(0, -25, 2, 5, '#7a3428'); r(-1, -28, 4, 3, '#12101c'); r(0, -27, 2, 1, '#e8b858'); }
// embers off a fire, each on its own way up. k: how hard they are thrown; W: the ones whose colours they carry
function ofuEmbers(q, T, x, y, n, k, W) { for (let i = 0; i < n; i++) { const life = 0.8 + 0.9 * hash2(i, 1, 3611), u = ((T * (0.7 + 0.5 * hash2(i, 2, 3611)) + hash2(i, 3, 3611) * life) % life) / life, s = Math.floor((T + hash2(i, 3, 3611)) * 1.3), a = (hash2(i, s, 3613) - 0.5) * 26, X = x + a * (1 + u * k) + 6 * Math.sin(u * 5 + i), Y = y - 10 - u * (46 + 40 * hash2(i, 4, 3611)) * (0.6 + 0.5 * k), R = W ? OFU_R[W[i % W.length]] : OFU_R.fire, z = i % 4 ? 1 : 2; if (u > 0.75 && (i + Math.floor(T * 12)) % 2) continue; Duo.rect(q, X, Y, z, z, R[u < 0.25 ? 6 : u < 0.6 ? 5 : 4]); } }
// the water that holds her up: a flat turning ring of it, and what falls off it
function ofuPuff(q, x, y, T) { const R = OFU_R.mage; for (let p = 0; p < 2; p++) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, f = Math.sin(a) > 0; if (f !== !!p) continue; const w = 2.4 + 1.7 * Math.sin(a * 3 + T * 11), X = x + Math.cos(a) * 21, Y = y + Math.sin(a) * 6; Duo.rect(q, X - 1, Y - w / 2 - 1, 3, w + 2, R[1]); Duo.rect(q, X - 1, Y - w / 2, 3, w, R[f ? 4 : 2]); if (Math.sin(a * 3 + T * 11) > 0.4) Duo.rect(q, X - 1, Y - w / 2, 3, 1, R[f ? 6 : 4]); } for (let i = 0; i < 12; i++) { const u = (T * 1.7 + hash2(i, 1, 3615)) % 1; Duo.rect(q, x + (hash2(i, 2, 3615) - 0.5) * 40, y + 5 + 44 * u * u, 1, u > 0.5 ? 3 : 2, R[u < 0.4 ? 5 : 3]); } }
// light thrown out of the lantern the moment it takes: broad blades of it, no two alike, eaten from the middle out as it goes
function ofuRays(q, x, y, r, k, gone, R, T) { const C = q && Duo.ramp(R), W = AW + 16, H = 292, M = ofuRays; if (M.k !== x + ',' + y) { M.k = x + ',' + y; M.d = new Float32Array(W * H); M.a = new Float32Array(W * H); for (let j = 0, i = 0; j < H; j++) for (let l = 0; l < W; l++, i++) { const dx = l - 8 - x, dy = j + 34 - y; M.d[i] = Math.hypot(dx, dy); M.a[i] = Math.atan2(dy, dx) / TAU * 11 + 20; } } if (!q) return; Duo.cel(q, 'ofuRay', T, 24, -8, 34, W, H, (X, Y) => { const i = (Y - 34) * W + X + 8, d = M.d[i]; if (!(d >= 30 && d <= r)) return 0; const a = M.a[i], c = Math.floor(a), f = Math.abs(a - c - 0.5) * 2, w = 0.34 + 0.4 * hash2(c, 1, 3617), L = 0.55 + 0.45 * hash2(c, 2, 3617); if (f > w * (1 - 0.35 * d / r) || d > r * L) return 0; const v = 1 - d / (r * L); if (v < 1 && d < 30 + (r - 30) * gone * 1.1 + 14 * bayer(X, Y)) return 0; const b = 1 - f / w; if (v < 0.3 && bayer(X, Y) > v * 3.2) return 0; return C[clamp(Math.floor(1.5 + 1.6 * v + 2.4 * b * v), 1, 5)]; }); void k; }
// the light running off the end of the blade
function ofuGlint(q, x, y, r) { if (r < 2) return; const s = (L, w, c, a) => { for (let i = -L; i <= L; i++) { const t = w * (1 - Math.abs(i) / L) ** 1.6; if (t < 0.4) continue; const X = x + Math.cos(a) * i, Y = y + Math.sin(a) * i, h = Math.max(1, Math.round(t)); if (Math.abs(Math.cos(a)) > 0.7) Duo.rect(q, X, Y - h / 2, 1, h, c); else Duo.rect(q, X - h / 2, Y, h, 1, c); } }; const L = Math.round(r); s(Math.round(L * 1.5), 5, '#ff9c3c', 0); s(L, 5, '#ff9c3c', Math.PI / 2); s(Math.round(L * 1.2), 3, '#fff0c0', 0); s(Math.round(L * 0.8), 3, '#fff0c0', Math.PI / 2); s(Math.round(L * 0.5), 2, '#ffffff', 0); }
