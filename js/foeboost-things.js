'use strict';
// (2026-12-23) What hit you, in its own shape. Twenty enemy moves shared the same needle and three hoops (js/foeboost.js's enPierce), or the
// same slab of floor, whatever they were done with: a toad's tongue, a broom handle, prayer beads, a rabbit's foot. Each of these is
// the thing itself, left on the air for half a second. Same rules as the others: whole pixels, five tones, small, open, behind whoever it hit.
Object.assign(EN_LIFE, { enTongue: 0.72, enBeads: 0.85, enBristle: 0.66, enKnock: 0.6, enPeg: 0.72, enMeasure: 0.68, enPaw: 0.66, enTongs: 0.66, enHook: 0.66 });
EN_FLOOR.add('enPeg');
const EN_TONGUE = ['#2c0818', '#7a2040', '#c04a6c', '#f08aa0', '#ffe4e4'], EN_WOOD = ['#1c1008', '#4a2e18', '#86582e', '#c08c50', '#f4d8a0'], EN_STRAW = ['#241808', '#5c4418', '#94702c', '#c09a48', '#ecd490'], EN_CHALK = ['#30343c', '#7c848c', '#b8c0c4', '#e4eaea', '#ffffff'], EN_HOT = ['#3c0c06', '#a02c0c', '#f0701c', '#ffb850', '#fff4d0'];
const enBall = (q, x, y, r, T, fade, seed, hole) => { x = Math.round(x); y = Math.round(y); const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > r + 0.3 || !bxKeep(x + i, y + j, fade, seed)) continue; const l = (i + j) / r; fxPx(q, x + i, y + j, hole && d < r * 0.3 ? T[0] : d > r - 0.9 ? (l < -0.3 ? T[3] : T[0]) : l < -0.7 ? T[4] : l < 0.15 ? T[3] : l < 0.8 ? T[2] : T[1]); } };
const enThings = {
  // A tongue: a fat wet slap. Drool stands out from it on strings, and the strings let go
  enTongue(q, e, u, dt) {
    const T = EN_TONGUE, g = easeOut(clamp(dt / 0.09, 0, 1)), fade = bxFade(u, 0.62), n = 9, R = e.R;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + 0.35 * (hash2(i, e.seed, 1) - 0.5), L = R * (0.72 + 0.5 * hash2(i, e.seed, 2)) * g, c = Math.cos(a), s = Math.sin(a) * 0.86, sag = 60 * dt * dt * (0.5 + hash2(i, e.seed, 3)), x = e.x + c * L, y = e.y + s * L + sag, r = (2.6 + 2.6 * hash2(i, e.seed, 4)) * (1 - 0.25 * u), off = smooth((u - 0.18 - 0.2 * hash2(i, e.seed, 5)) / 0.3);
      if (off < 1) bxStroke(q, [[e.x + c * L * (0.3 + 0.6 * off), e.y + s * L * (0.3 + 0.6 * off) + sag * 0.3, 2.6 * (1 - off)], [e.x + c * L * (0.66 + 0.26 * off), e.y + s * L * (0.66 + 0.26 * off) + sag * 0.7 + 2, 0.7], [x, y, 1.4]], T, fade, e.seed + i, 1);
      enBall(q, x, y, r, T, fade, e.seed + i);
    }
    const k = clamp(dt / 0.34, 0, 1), wob = th => R * (0.36 + 0.1 * Math.sin(th * 5 + e.seed) + 0.05 * Math.sin(th * 3 - dt * 20)) * (0.5 + 0.5 * g), eat = smooth((k - 0.25) / 0.75);          // (the slap itself, a wet ring that opens)
    enFill(q, e.x, e.y, R * 0.6, R * 0.55, 0, (x, y, X, Y) => { const r = Math.hypot(x, y * 1.12), w = wob(Math.atan2(y, x)); if (r > w || r < w * eat || !bxKeep(X, Y, fade, e.seed)) return null; return r > w - 1.4 ? (y < 0 ? T[4] : T[2]) : x + y * 1.4 < -w * 0.5 ? T[3] : r > w * 0.8 ? T[3] : T[2]; });
  },
  // A string of beads: it hits, the cord goes, and they fly, bounce and roll
  enBeads(q, e, u, dt) {
    const T = e.T, n = e.n || 12, fade = bxFade(u, 0.72), g = easeOut(clamp(dt / 0.1, 0, 1)), P = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + e.seed, v = e.R * (1.7 + 1.5 * hash2(i, e.seed, 2)), go = Math.max(0, dt - 0.07), x0 = e.x + Math.cos(a) * e.R * 0.62 * g, y0 = e.y + Math.sin(a) * e.R * 0.5 * g, r = 3.8 + 2 * hash2(i, e.seed, 3); let x = x0 + (Math.cos(a) * v + e.dir * e.R * 0.6) * go * (1 - 0.5 * go), y = y0 + (Math.sin(a) * v * 0.7 - e.R * 1.4) * go + 330 * go * go; const f = e.fy - r + 2;
      if (y > f) y = f - Math.abs(Math.sin((y - f) * 0.09)) * 9 * (1 - u); P.push([x, y, r]);
    }
    if (dt < 0.13) for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n]; bxStroke(q, [[A[0], A[1], 0.9], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 1, 0.8], [B[0], B[1], 0.9]], T, 0, e.seed, 0.6); }
    P.forEach(([x, y, r], i) => enBall(q, x, y, r, i % 4 ? T : EN.bone, fade, e.seed + i, true));
    bxChips(q, e.x, e.y, 0, 6.28, 10, 6, e.R, dt - 0.02, 0.32, T, e.seed + 3);
  },
  // A broom: the fan of straw it leaves as it goes through, bound at the root, coming loose
  enBristle(q, e, u, dt) {
    const T = EN_STRAW, n = 19, g = easeOut(clamp(dt / 0.09, 0, 1)), fade = bxFade(u, 0.55), a0 = e.dir > 0 ? 0 : Math.PI, up = (e.a || 0) * (e.flip ? -1 : 1), rx = e.x - e.dir * e.R * 0.7, ry = e.y + e.R * 0.1;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1) * 2 - 1, h = hash2(i, e.seed, 1), a = a0 + e.dir * (up + k * 0.78 * g), L = e.R * (1.45 + 0.4 * h) * (0.4 + 0.6 * g), loose = Math.max(0, dt - 0.14 - 0.1 * h), sx = rx + Math.cos(a) * loose * 90 * (0.4 + h), sy = ry + Math.sin(a) * loose * 70 + 120 * loose * loose, b = a + 0.22 * k * e.dir + loose * (h - 0.5) * 5;
      bxStroke(q, [[sx + Math.cos(a) * e.R * 0.2, sy + Math.sin(a) * e.R * 0.2, 0.8], [sx + Math.cos(a) * L * 0.62, sy + Math.sin(a) * L * 0.62, 1.5], [sx + Math.cos(a) * L * 0.62 + Math.cos(b) * L * 0.38, sy + Math.sin(a) * L * 0.62 + Math.sin(b) * L * 0.38, 0.4]], h < 0.3 ? [T[0], T[0], T[1], T[2], T[3]] : T, fade, e.seed + i, 1);
    }
    if (u < 0.5) for (let s = 0; s < 2; s++) { const d = e.R * (0.3 + 0.13 * s), w = 0.7 * g; bxStroke(q, [-1, 0, 1].map(k => [rx + Math.cos(a0 + e.dir * (up + k * w)) * d, ry + Math.sin(a0 + e.dir * (up + k * w)) * d, 1.5]), EN.blood, bxFade(u, 0.2), e.seed, 1); }
    bxChips(q, e.x, e.y, a0, 1.3, 14, 8, e.R * 1.3, dt - 0.03, 0.44, T, e.seed + 2, 60);
  },
  // The butt of a pole: the sawn end of it, rings and all, and the splinters it threw
  enKnock(q, e, u, dt) {
    const T = EN_WOOD, g = bxPop(dt, 0.06), fade = bxFade(u, 0.5), n = 10, R = e.R;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3 * hash2(i, e.seed, 1), k = 1 - Math.exp(-dt * 11), d = R * (0.36 + 0.42 * k); bxShard(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.9, a, R * (i % 2 ? 0.42 : 0.72) * g * (1 - 0.5 * u), R * 0.07, T, fade, e.seed + i); }
    const r0 = R * 0.4 * g, eat = smooth((u - 0.2) / 0.55);
    enFill(q, e.x, e.y, r0 * 1.05, r0 * 1.05, 0, (x, y, X, Y) => { const d = Math.hypot(x, y); if (d > r0 || !bxKeep(X, Y, Math.max(fade, eat), e.seed)) return null; if (d > r0 - 2) return x + y < 0 ? T[4] : T[1]; const w = d + 1.2 * Math.sin(Math.atan2(y, x) * 3 + e.seed), ring = (w / 3.6) % 1; return Math.abs(Math.atan2(y, x) - 0.7) < 0.09 && d > 4 ? T[0] : ring < 0.3 ? T[1] : x + y < -r0 * 0.3 ? T[3] : T[2]; });
  },
  // A climbing peg: down through the air and into the floor to the eye, and the floor splits both ways
  enPeg(q, e, u, dt) {
    const T = EN.iron, G = e.T, k = clamp(dt / 0.05, 0, 1), fade = bxFade(u, 0.62), R = e.R, H = R * 1.5, W = R * 0.17, tip = e.fy + 3 - R * 0.9 * (1 - k * k), sh = Math.round(1.6 * Math.exp(-dt * 12) * Math.sin(dt * 90)), x0 = Math.round(e.x + e.dir * R * 0.3) + sh;
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { let x = x0, y = e.fy + 2 + i * 3; const L = R * (0.62 + 0.3 * hash2(i, e.seed, s + 2)) * easeOut(clamp((dt - 0.04) / 0.12, 0, 1)); if (L < 2) continue; const P = [[x, y, 2.4]]; for (let j = 1; j <= 4; j++) P.push([x + s * L * j / 4, y + (hash2(i, j, e.seed) - 0.5) * 7, 2.2 * (1 - j / 4.4)]); bxStroke(q, P, [G[0], G[0], G[1], G[0], G[1]], fade, e.seed, 1); }
    for (let j = 0; j <= H; j++) { const y = Math.round(tip - j), w = j < H * 0.2 ? W * (j / (H * 0.2)) : W * (1 + 0.12 * j / H); if (y > e.fy + 3) continue; for (let i = -Math.ceil(w); i <= w; i++) if (bxKeep(x0 + i, y, fade, e.seed)) fxPx(q, x0 + i, y, i < -w + 1.4 ? T[4] : i < -w * 0.1 ? T[3] : i < w * 0.55 ? T[2] : T[1]); }
    enFill(q, x0, tip - H - R * 0.12, R * 0.26, R * 0.26, 0, (x, y, X, Y) => { const d = Math.hypot(x, y), o = R * 0.26; return d > o || d < o * 0.52 || !bxKeep(X, Y, fade, e.seed) ? null : d > o - 1.2 && x + y < 0 ? T[4] : x + y < 0 ? T[3] : T[2]; });
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, d = Math.max(0, dt - 0.04), vx = s * (30 + 90 * hash2(i, e.seed, 5)), y = e.fy - (110 + 90 * hash2(i, e.seed, 6)) * d + 420 * d * d; if (d && y < e.fy + 2) enRock(q, x0 + s * 5 + vx * d, y, 1.6 + 2.8 * hash2(i, e.seed, 7), dt * 9 + i, G, fade, i); }
  },
  // A surveyor's line, snapped in chalk with its measure marked off: across them, or across and down. It breaks in the middle
  enMeasure(q, e, u, dt) {
    const T = EN_CHALK, g = easeOut(clamp(dt / 0.07, 0, 1)), fade = bxFade(u, 0.5), go = Math.max(0, dt - 0.16), sp = 16 * (1 - Math.exp(-go * 6)), L = Math.round(e.R * 1.35 * g), jig = Math.exp(-dt * 16) * 3;
    for (const a of e.x2 ? [e.a || 0.72, (e.a || 0.72) + Math.PI / 2] : [e.a || 0]) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let d = -L; d <= L; d++) { const h = d < 0 ? -1 : 1, D = d + h * sp, b = Math.sin(d * 0.5 + dt * 70) * jig * (1 - Math.abs(d) / (L + 1)), tick = Math.abs(d) % 6 === 0 ? (Math.abs(d) % 30 === 0 ? 9 : Math.abs(d) % 12 === 0 ? 5 : 3) : 0; for (let k = -1 - tick; k <= 1; k++) { const X = Math.round(e.x + c * D - s * (k + b)), Y = Math.round(e.y + s * D + c * (k + b)); if (bxKeep(X, Y, Math.max(fade, 0.12), e.seed)) fxPx(q, X, Y, k === 0 || (tick && k < -1) ? T[4] : k > 0 ? T[1] : T[3]); } }
      for (const h of [-1, 1]) bxShard(q, e.x + c * h * (L + sp - 4), e.y + s * h * (L + sp - 4), a + (h < 0 ? Math.PI : 0), 10 * g, 3.4, T, fade, e.seed + h);
    }
    for (let i = 0; i < 16; i++) { const a = hash2(i, e.seed, 1) * TAU, d = e.R * (0.2 + 0.75 * hash2(i, e.seed, 2)) * (1 - Math.exp(-dt * 7)), r = 1 + 2.4 * hash2(i, e.seed, 3) * (1 - u); enBall(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.7 - 8 * dt, r, [T[1], T[1], T[2], T[2], T[3]], bxFade(u, 0.3), i); }
  },
  // The foot that came down: a rabbit's long hind one with its toes, or the sole of a boot (boot: true). two: both feet
  enPaw(q, e, u, dt) {
    const T = e.T, g = bxPop(dt, 0.06), R = e.R * (e.two ? 0.82 : 1) * g, fade = bxFade(u, 0.5), turn = (e.a == null ? 0.16 : e.a) * e.dir, go = 1 - Math.exp(-Math.max(0, dt - 0.1) * 5);
    const O = e.boot ? null : [[0, 0.3, 0.27, 0.66], [-0.28, -0.46, 0.11, 0.22], [-0.09, -0.62, 0.11, 0.24], [0.11, -0.62, 0.11, 0.24], [0.3, -0.46, 0.11, 0.22]];
    for (const s of e.two ? [-1, 1] : [0]) enFill(q, e.x + s * R * 0.62, e.y, R * 0.7, R * 1.08, turn + s * 0.14, (x, y, X, Y) => {
      const lx = x / R, ly = y / R; let d = 9; if (!bxKeep(X, Y, fade, e.seed)) return null;
      if (O) { for (const [a, b, w, h] of O) { const v = Math.hypot((lx - a) / w, (ly - b) / h) - 1; if (v < 0) d = Math.min(d, v * w); } }
      else { const w = ly < 0.3 ? 0.36 - 0.1 * smooth((ly + 0.1) / 0.4) - (ly < -0.6 ? 0.36 * ((-0.6 - ly) / 0.36) ** 2 : 0) : 0.3; if (Math.abs(lx) < w && ly > -0.95 && ly < 0.92 && !(ly > 0.3 && ly < 0.4)) d = Math.abs(lx) - w; if (d < -0.07 && Math.floor((ly + 2) * 7 + (ly < 0.35 ? Math.abs(lx) * 1.6 : 0)) % 2 === 0) return null; }
      if (d > 0) return null; const m = -d * R; return m < 1.5 ? (lx + ly * 0.6 < 0 ? T[4] : T[3]) : go > 0.4 && m > 4 && hash2(X >> 1, Y >> 1, e.seed) < go * 0.5 ? null : m < 3.5 ? T[3] : hash2(X >> 1, Y >> 1, e.seed + 1) < 0.16 ? T[3] : T[2]; });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + e.seed, d = e.R * (0.72 + 0.5 * (1 - Math.exp(-dt * 7)) * hash2(i, e.seed, 2)), r = 3.6 * hash2(i, e.seed, 3) * (1 - u); if (r > 0.7) enBall(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, r, [T[1], T[1], T[2], T[2], T[3]], bxFade(u, 0.3), i); }
  },
  // Tongs: two hot jaws snap shut on them, and the ends glow
  enTongs(q, e, u, dt) {
    const T = EN.iron, k = clamp(dt / 0.07, 0, 1), shut = k * k, back = 0.22 * Math.sin(clamp((dt - 0.07) / 0.12, 0, 1) * Math.PI), open = 1 - shut + back + 0.5 * smooth((u - 0.5) / 0.5), fade = bxFade(u, 0.55), R = e.R, hx = e.x - e.dir * R * 1.1, H = EN_HOT, glow = clamp(1.25 - u * 1.4, 0, 1);
    for (const s of [-1, 1]) { const P = [[0, 0.02], [0.36, 0.3], [0.8, 0.52], [1.2, 0.44], [1.5, 0.1]].map(([a, b], i) => [hx + e.dir * R * a, e.y + s * R * (b * (0.72 + 0.6 * open) + 0.05), i === 4 ? R * 0.05 : R * (0.05 + 0.022 * i)]); bxStroke(q, P, T, fade, e.seed + s, 0.6); bxStroke(q, P.slice(2).map(p => [p[0], p[1] - s, p[2] * 0.62]), glow > 0.5 ? H : [H[0], H[0], H[1], H[2], H[2]], fade, e.seed, 1); }
    enBall(q, hx, e.y, R * 0.1, T, fade, e.seed, true);
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.42; bxShard(q, e.x + e.dir * R * 0.4 + Math.cos(a) * R * 0.3, e.y + Math.sin(a) * R * 0.3, a, R * 0.5 * easeOut(clamp((dt - 0.05) / 0.08, 0, 1)) * (1 - u), 2, H, fade, i); }
    bxChips(q, e.x + e.dir * R * 0.35, e.y, -Math.PI / 2, 4.6, 16, 5, R * 1.1, dt - 0.05, 0.5, H, e.seed + 2, 80);
  },
  // A hook on a pole: the great bend of it swung through them and hauled back, the point last
  enHook(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.08, 0, 1)), fade = bxFade(u, 0.52), R = e.R, tug = e.dir * -14 * smooth((dt - 0.1) / 0.16), n = 16, P = [];
    for (let i = 0; i <= n; i++) { const k = i / n; if (k > g + 0.02) break; const a = -2.5 + 3.9 * k, r = R * (0.72 - 0.1 * k); P.push([e.x + tug + e.dir * (Math.cos(a) * r + R * 0.12), e.y + Math.sin(a) * r, R * (0.05 + 0.085 * Math.sin(Math.PI * Math.min(1, k * 1.05)))]); }
    if (P.length > 1) { bxStroke(q, [[P[0][0] - e.dir * R * 0.8, P[0][1] + R * 0.06, 1], [P[0][0] - e.dir * R * 0.3, P[0][1] - 1, 2.4], P[0]], T, fade, e.seed, 0.7); bxStroke(q, P, T, fade, e.seed, 0.8); }
    if (g >= 1) { const Z = P[P.length - 1], w = Math.atan2(P[P.length - 1][1] - P[P.length - 3][1], P[P.length - 1][0] - P[P.length - 3][0]); bxShard(q, Z[0], Z[1], w, R * 0.34, R * 0.1, T, fade, e.seed + 1); bxShard(q, Z[0], Z[1], w + 2.5 * e.dir, R * 0.24, R * 0.07, T, fade, e.seed + 2); }
    bxChips(q, e.x + tug, e.y, e.dir > 0 ? Math.PI : 0, 1.4, 12, 6, R * 1.2, dt - 0.08, 0.4, T, e.seed + 4);
  },
};
for (const k in enThings) FX_KINDS[k] = EnPaint.wrap(enThings[k]);
{
  const FUR = ['#221812', '#54402e', '#826a4e', '#b09470', '#dcc8a0'];          // (paler, and the whole print burned out white)
  Object.assign(FOE_SHAPES, {
    toadTongue: [['enTongue', { R: 58 }], ['enSlab', { R: 50, half: true }]], bdcCount: ['enBeads', { R: 44, n: 10, T: EN.rust }], bdcKneel: ['enBeads', { R: 50, n: 15, T: EN.rust }],
    swpSwat: ['enBristle', { R: 46, a: 0.1 }], swpSpring: ['enBristle', { R: 46, a: -0.25 }], swpHandle: ['enKnock', { R: 46 }], wickRules: ['enKnock', { R: 46 }],
    rmpPeg: ['enPeg', { R: 46, T: EN.stone }], rmpHook: ['enHook', { R: 50, T: EN.frost }], skfAboard: ['enHook', { R: 50, T: EN.bronze }], tmGoad: ['enHook', { R: 52, T: EN_HOT }],
    svyMark: ['enMeasure', { R: 44, x2: true }], svyLevel: ['enMeasure', { R: 50 }], svyDown: ['enPaw', { R: 40, boot: true, T: EN.bone, a: 0.5 }],
    slpFoot: ['enPaw', { R: 46, T: FUR }], slpWide: ['enPaw', { R: 48, T: FUR, two: true }], slpDrum: ['enPaw', { R: 40, T: FUR }], slpBoth: ['enPaw', { R: 54, T: FUR, two: true, a: 0 }],
    glPick: ['enFire', { R: 38, n: 4 }], glJab: ['enTongs', { R: 46 }], esTongs: ['enTongs', { R: 50 }], snfReach: ['enHand', { R: 42, T: EN.lamp }], hkCall: ['enCut', { R: 48, T: BX_STEEL, a: 0.05, w: 0.24 }],
  });
}
