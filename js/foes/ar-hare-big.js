'use strict';
// THE WHITE HARE, what flies and what shakes while it's up: its four moves, how it wakes up by itself, the big jump, how the fight starts and how it ends (docs/plan/88-arena-salt-glass-last.md 4.2). Its body in all of them: ar-hare-up.js. The salt itself: ar-hare-fx.js. Sounds: ar-hare-hooks.js. Loads after those first two.
//
// where one of its feet is on the flat ('c' is the one it drums with), and its eye
const harFootAt = v => { const S = harNow(v, View.F.t), l = S.R.leg.c.F; return [l[0], S.P.y + l[2] * LMN_KZ]; };
function harEyeAt(S) { const { R, P } = S, k = P.sc; let b = null; for (const s of [-1, 1]) { const z = harAx(lmnN(lmnP([0, 0, 0], R.Mh, 0.22, 0.1, s)))[2], p = lmnXY(lmnP(R.hd, R.Mh, 15 * k, 8.5 * k, 20.5 * k * s), P.y); if (!b || z > b[2]) b = [p.x, p.y, z]; } return b; }
// both ways along the flat: clouds that lean away from x, y. n how many, r how far out the first ones are
function harWall(x, y, t0, n, o = {}) { const sd = o.seed || 7; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd + 4900), s = i & 1 ? 1 : -1, a = (h(1) - 0.5) * 2, r = (o.r || 30) * (0.7 + 0.7 * h(2)), Y = y + a * (o.deep || 16); harPuff(x + s * r, Y, t0 + 0.05 * h(3), { n: clamp(Math.round((o.n ?? 3) + 2 * h(4) - 1), 0, 5), vx: s * (o.vx || 60) * (0.6 + 0.8 * h(5)), vy: -(o.up || 24) * (0.5 + h(6)), life: (o.life || 0.85) * (0.8 + 0.4 * h(7)), flip: s > 0 }); } }
// plates of the salt that slide off its back between t0 and t1 seconds into it
function harShed(X, key, t0, t1, n, sd, o = {}) {
  for (let i = 0; i < n; i++) X.at(key + i, X.T0 + lerp(t0, t1, (i + 0.5) / n), Q => {
    const v = harV(); if (!v) return; const S = harNow(v, View.F.t), h = j => hash2(i, j, sd), u = lerp(-1.1, 1, h(1)), a = lerp(-0.8, 1.35, h(2)), p = harOn(S.R, u, a, 8), y = S.P.y + p[2] * LMN_KZ + 4, z = Math.max(6, p[1] * LMN_KY), vx = (h(3) - 0.62) * (o.vx || 56), vz = (o.vz || 24) * h(4), vy = 8 + 16 * Math.sin(a), T = (vz + Math.sqrt(vz * vz + 1040 * z)) / 520;
    harChunk(p[0], y, Q, { z, vx, vz, vy, g: 520, k: (o.k || 1) + Math.floor((6.9 - (o.k || 1)) * h(5)), seed: sd + i, sp: 3 + 5 * h(6) }); if (i % 2 === 0) harPuff(p[0] + vx * T, Math.min(344, y + vy * T + 2), Q + T, { n: Math.floor(2.4 * h(7)), vx: 30 * (h(8) - 0.6), vy: -10, life: 0.55 }); if (i % 3 === 0) harGrit(p[0], y, Q, 5, { y: y - z, a: 90, fan: 60, sp: 40, w: 20, seed: sd + i });
  });
}
// a stroke with that foot at each of T: what comes up beside it, and under whoever it's for
function harDrumFx(P, M, X, n, sd) {
  for (let i = 0; i < n; i++) { const e = M.T[i], big = e - (M.T[i - 1] ?? e - 0.6) > 0.72; P('harFootS', e, { g: big ? 1.15 : 0.85, k: big ? 0.86 : 1 + 0.05 * i }, i); X.at('ft' + i, X.T0 + e, Q => { const v = harV(); if (!v) return; const [fx, fy] = harFootAt(v); X.shake(Q, big ? 6.5 : 4, 0.26); harWall(fx, fy + 4, Q, big ? 6 : 4, { r: 24, n: big ? 3 : 2, vx: 56, seed: sd + i, deep: 5, life: 0.65 }); harGrit(fx, fy + 3, Q, big ? 16 : 9, { w: 44, sp: big ? 200 : 150, seed: sd + 20 + i }); });
    X.hit(i, (b, x, y, o) => { const g = b.tgt; if (!g) return; harBurst(x, g.y, b.L, big ? 9 : 6, { up: big ? 230 : 185, sp: big ? 74 : 54, r: 18, k: big ? 6 : 4, seed: sd + 40 + i }); harWall(x, g.y + 1, b.L + 0.02, big ? 4 : 2, { r: 18, n: big ? 3 : 2, vx: 44, up: 34, seed: sd + 60 + i, deep: 4, life: 0.7 }); void o; }); }
}
// one lump: out from between its hind legs, over the flat, turning, with a trail of grains behind it
function harLumpProp(M, i, T0) {
  const n = [2, 1, 2, 1, 2][i % 5], T = M.T[i], sd = i * 3; View.props.push({ F: View.F, t0: T0 + T - HAR_BALL, t1: T0 + T + 0.03, y: t => { const b = harLumpAt(M, i, t - T0); return b ? b.y - 0.5 : 0; }, draw: (q, t) => {
    const b = harLumpAt(M, i, t - T0), p = harParts(); if (!b || !p) return; const m = b.k < 0.4 ? 0 : b.k < 0.8 ? Math.min(1, n) : n, f = ((Math.floor(-(t - T0) * 13) + sd) % 8 + 8) % 8, c = p.rock[m][f], w = c.width, h = c.height, sw = Math.round(w * 0.42 * (1 - 0.35 * clamp(b.z / 110, 0, 1)));
    q.fillStyle = 'rgba(5,8,24,0.5)'; for (let j = -3; j <= 3; j++) { const e = Math.sqrt(1 - j * j / 12.5), m = Math.round(sw * e); q.fillRect(Math.round(b.x) - m, Math.round(b.y) + j, m * 2, 1); }
    q.drawImage(c, Math.round(b.x - w / 2), Math.round(b.y - b.z - h / 2));
  } });
}
Object.assign(HAR_FX, {
  harJump(P, M, X) {
    const T = M.T[0], go = 0.94, hm = T + 1.38, g = harWho(M, 0), at = [g.x + 34, g.y + 1]; P('harCrouchS', 0.28, { L: go - 0.3 }); X.at('cr', X.T0 + 0.6, Q => harGrit(480, 308, Q, 10, { w: 90, sp: 70, seed: 4820 }));
    P('harGoS', go - 0.03); X.at('go', X.T0 + go, Q => { X.shake(Q, 9, 0.42); harWall(484, 306, Q, 9, { r: 56, n: 4, vx: 90, up: 40, seed: 11, deep: 12, life: 1 }); harBurst(484, 306, Q, 11, { r: 54, up: 230, sp: 110, k: 7, seed: 61 }); });
    P('harWhistleS', T - HAR_SPOT, { L: HAR_SPOT - 0.02 }); P('harLandS', T);
    X.hit(0, (b, x, y, o) => { X.shake(b.L, o ? 9 : 14, 0.55); harBurst(at[0], at[1], b.L, 16, { r: 62, up: 260, sp: 120, k: 8, seed: 62 }); harWall(at[0], at[1] + 3, b.L, 10, { r: 66, n: 4, vx: 110, up: 44, seed: 12, deep: 15, life: 1 }); harGrit(at[0], at[1], b.L, 26, { w: 90, sp: 260, seed: 4822 }); });
    P('harThumpS', hm, { g: 0.7 }, 1); X.at('hm', X.T0 + hm, Q => { X.shake(Q, 4, 0.24); harWall(486, 308, Q, 5, { r: 50, n: 2, vx: 60, seed: 13, deep: 10 }); });
  },
  harBox(P, M, X) {
    const T = M.T, g = harWho(M, 0); P('harCrouchS', 0.02, { L: 0.12 }); P('harThumpS', 0.51, { g: 0.6 }); X.at('up', X.T0 + 0.51, Q => { X.shake(Q, 4, 0.22); harWall(g.x + 118, g.y + 8, Q, 5, { r: 46, n: 2, vx: 60, seed: 14, deep: 8 }); });
    for (let i = 0; i < 3; i++) { P('harSwingS', T[i] - 0.13, { k: 1 + 0.07 * i }, i); P('harPawS', T[i], { k: 1 - 0.04 * i }, i); X.hit(i, (b, x, y, o) => { X.shake(b.L, o ? 2.4 : 5, 0.22); harGrit(x + 6, g.y - 18, b.L, 12, { a: 200, fan: 90, sp: 180, y: g.y - 20, seed: 4830 + i }); harPuff(x - 12, g.y + 2, b.L, { n: 1, vx: -50, vy: -14, life: 0.5 }); }); }
    P('harHeaveS', T[3] - 0.42, { L: 0.4 }); P('harSwingS', T[3] - 0.15, { k: 0.66 }, 3); P('harLandS', T[3], { g: 0.86 }); X.hit(3, (b, x, y, o) => { X.shake(b.L, o ? 7 : 11, 0.42); harBurst(x + 16, g.y + 1, b.L, 12, { r: 44, up: 230, sp: 96, k: 7, seed: 63 }); harWall(x + 14, g.y + 3, b.L, 7, { r: 48, n: 3, vx: 90, up: 36, seed: 15, deep: 11 }); });
    P('harThumpS', T[3] + 1.16, { g: 0.6 }, 1); X.at('hm', X.T0 + T[3] + 1.16, Q => { X.shake(Q, 3, 0.2); harWall(486, 308, Q, 4, { r: 50, n: 2, vx: 60, seed: 16, deep: 10 }); });
  },
  harDrum(P, M, X) { P('harThumpS', 0.36, { g: 0.4 }, 9); harDrumFx(P, M, X, M.T.length, 100); },
  harDig(P, M, X) {
    const T = M.T, st = (M.K && M.K.st) || []; P('harThumpS', 0.66, { g: 0.5 }); X.at('tn', X.T0 + 0.66, Q => { X.shake(Q, 3, 0.2); harWall(440, 304, Q, 4, { r: 50, n: 2, vx: 50, seed: 17, deep: 10 }); });
    st.forEach(([e, big], n) => { P('harDigS', e - 0.05, { g: big ? 1 : 0.6, k: 1 + 0.05 * (n % 3) }, n); X.at('dg' + n, X.T0 + e, Q => { harGrit(HAR_DUG[0] - 8, HAR_DUG[1] + 4, Q, big ? 16 : 7, { a: 208, fan: 50, sp: big ? 280 : 180, w: 24, y: HAR_DUG[1] - 10, seed: 4840 + n }); harPuff(HAR_DUG[0] - 16, HAR_DUG[1] + 11, Q, { n: big ? 3 : 1, vx: -90, vy: -22, life: 0.62, row: HAR_DUG[1] + 14 }); if (big) for (let j = 0; j < 3; j++) harChunk(HAR_DUG[0] - 6, HAR_DUG[1] + 3 * j, Q, { z: 16, vx: -110 - 70 * j, vz: 150 + 40 * j, k: 1 + j, seed: n * 5 + j }); }); });
    T.forEach((e, i) => { P('harHeaveS', e - HAR_BALL, { L: HAR_BALL - 0.02 }, i); X.at('lp' + i, X.T0 + e - HAR_BALL, () => { X.shake(X.T0 + e - HAR_BALL, 2.6, 0.18); harLumpProp(M, i, X.T0); }); for (let j = 1; j < 5; j++) X.at('tr' + i + '_' + j, X.T0 + e - HAR_BALL + 0.13 * j, Q => { const b = harLumpAt(M, i, Q - X.T0); if (b) harGrit(b.x + 16, b.y, Q, 9, { a: 40, fan: 90, sp: 70, y: b.y - b.z, w: 22, seed: 4850 + i * 7 + j }); }); P('harCrashS', e, { g: 1.05, k: 0.82 + 0.04 * i }, i);
      X.hit(i, (b, x, y, o) => { X.shake(b.L, o ? 3 : 7, 0.28); const h = b.tgt; if (!h) return; for (let j = 0; j < 8; j++) { const q = k => hash2(i * 9 + j, k, 4861), a = Math.PI * (1.02 + 0.5 * q(1)) - (j > 5 ? 0.9 : 0), s = 90 + 170 * q(2); harChunk(x + 6 + 8 * (q(3) - 0.5), h.y, b.L, { z: 22, vx: Math.cos(a) * s, vz: -Math.sin(a) * s * 0.9 + 60, k: 2 + Math.floor(4.5 * q(4)), seed: j + 9 * i, sp: 7 + 6 * q(5) }); } harPuff(x - 14, h.y + 1, b.L, { n: 3, vx: -70, vy: -26, life: 0.7 }); harGrit(x, h.y, b.L, 14, { a: 190, fan: 120, sp: 220, y: h.y - 20, seed: 4870 + i }); }); });
  },
  // the ear, the eye, and then the hill gets up and what was lying on it slides off
  harHalf(P, M, X) {
    const H = HAR_HALF; P('harEarUpS', H.ear, { n: 2, m: 2 }); if (!M.up) P('harEyeS', H.eye + 0.1, { g: 0.8 }); X.at('hs', X.T0, () => { if (typeof sfkHush === 'function') sfkHush(View.F, X.T0 + 0.1, X.T0 + H.rise, 0.16); });
    P('harRiseS', H.rise, { L: H.stand - H.rise }); P('harShedS', H.rise + 0.1, { L: 1.7 }); X.at('ri', X.T0 + H.rise, Q => X.shake(Q, 2.4, H.stand - H.rise)); harShed(X, 'sh', H.rise + 0.06, H.stand + 0.5, 34, 4880); P('harThumpS', H.stand, { g: 1.05 }); X.at('st', X.T0 + H.stand, Q => { X.shake(Q, 9, 0.45); harWall(470, 306, Q, 9, { r: 74, n: 4, vx: 90, up: 34, seed: 18, deep: 14, life: 1.05 }); });
    P('harShakeS', H.shake, { L: 1 }); for (let i = 0; i < 4; i++) harShed(X, 'sk' + i + '_', H.shake + 0.16 + 0.2 * i, H.shake + 0.2 + 0.2 * i, 5, 4890 + 9 * i, { vx: 420, vz: 150 });
  },
});
// ================================================================ BEHIND THE MOON
// salt that's been kicked up and hangs in the air until t1. From x0, y0
function harHang(x0, y0, t0, t1) {
  const G = Array.from({ length: 104 }, (_, i) => { const h = k => hash2(i, k, 4910), a = -Math.PI * (0.04 + 0.92 * h(1)), s = 260 + 560 * Math.pow(h(2), 0.8), big = i % 7 === 0; return { x: x0 + 70 * (h(3) - 0.5), vx: Math.cos(a) * s * 0.9 - 40, vz: -Math.sin(a) * s, n: big ? 1 + Math.floor(4.6 * h(4)) : -1, w: h(5) > 0.6 ? 2 : 1, c: 7 + Math.floor(3.9 * h(6)), row: Math.floor(3 * h(7)), y: 236 + 104 * h(8), p: 6.28 * h(9), sp: 0.8 + 1.6 * h(10), d: 0.12 * h(11) }; }).filter(g => { const X = g.x + g.vx / 2.5 + 8, Y = g.y - 6 - g.vz / 2.5 + 10; return Math.hypot(X - SAL_MOON[0], Y - SAL_MOON[1]) > (g.n < 0 ? 50 : 84) && !(g.n >= 0 && Math.abs(Y - 170) < 46 && X > 236 && X < 480); });
  [246.4, 291.4, 333.4].forEach((row, r) => View.props.push({ F: View.F, t0, t1: t1 + 0.7, y: () => row, draw: (q, t) => { const s = t - t0, e = (1 - Math.exp(-s * 2.5)) / 2.5, f = Math.max(0, t - t1); for (const g of G) { if (g.row !== r) continue; const z = 6 + g.vz * e + 3 * Math.sin(s * 0.8 + g.p) - 5 * s - 700 * Math.max(0, f - g.d) ** 2; if (z < 0) continue; const x = g.x + g.vx * e + 4 * s, y = g.y - z; if (g.n < 0) { q.fillStyle = HAR_HEX[clamp(g.c + Math.round(1.4 * Math.sin(s * 2.6 + g.p * 3)), 6, 10)]; q.fillRect(Math.round(x), Math.round(y), g.w, 1); continue; } const c = harParts() && harParts().slab[g.n]; if (c) { const h = Math.max(2, Math.round(c.height * (0.24 + 0.76 * Math.abs(Math.cos(s * g.sp + g.p))))); q.drawImage(c, Math.round(x - c.width / 2), Math.round(y - h / 2), c.width, h); } } } }));
}
// the hare in front of the moon: small, black, stretched out, and light along its back
let HAR_BLK = null; function harBlack() {
  if (HAR_BLK) return HAR_BLK; HAR_BLK = [[-0.1, 46], [0.02, 56], [0.12, 50]].map(([k, r]) => { const N = harSmallMake(Object.assign(harSmallPose(k), { r }), { ear: 30, slim: 0.84, n: 1 }), s = N.F[0], W = s.width, H = s.height, a = s.getContext('2d').getImageData(0, 0, W, H).data, c = document.createElement('canvas'), g = (c.width = W, c.height = H, c.getContext('2d')), im = g.createImageData(W, H), O = new Uint32Array(im.data.buffer), on = i => a[i * 4 + 3] > 100, D = PK('#070b1c'), R1 = PK('#fff6dc'), R2 = PK('#8fa6d0'); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!on(i)) continue; O[i] = !on(i - W) ? R1 : !on(i - 1) || !on(i + 1) ? R2 : D; } g.putImageData(im, 0, 0); return { c, up: N.up }; }); return HAR_BLK;
}
function harOverMoon(q, z) {
  const [m0, len] = HAR_ULT.moon, u = (z - m0) / len, at = k => [lerp(476, 236, k), 206 - 92 * Math.sin(Math.PI * clamp(k, -0.1, 1.1))]; if (u < -0.02 || u > 1.25) return; const L = harBlack(); if (!L) return;
  // (what trails behind it: grains with the moon on them, coming down slowly)
  for (let i = 0; i < 46; i++) { const h = k => hash2(i, k, 4921), k0 = i / 46, s = u - k0; if (s < 0 || s > 0.5) continue; const [x, y] = at(k0), X = Math.round(x + 14 + 22 * (h(1) - 0.5) + 10 * s), Y = Math.round(y - 4 + 16 * (h(2) - 0.5) + 70 * s * s * (0.6 + h(3))), d = Math.hypot(X - SAL_MOON[0], Y - SAL_MOON[1]); if (h(4) < s * 1.7) continue; q.fillStyle = d < SAL_MOON[2] - 2 ? '#1a2238' : HAR_HEX[8 + (i & 1)]; q.fillRect(X, Y, h(5) > 0.7 ? 2 : 1, 1); }
  if (u < 0 || u > 1) return; const [x, y] = at(u), n = u < 0.24 ? 0 : u < 0.8 ? 1 : 2; q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(0.62 * Math.cos(Math.PI * u)); q.drawImage(L[n].c, -56, -36 - L[n].up); q.restore();
}
// where it's going to come down: its shadow on the flat, with the ears, wider and darker the nearer it is
function harDrop(q, o) {
  const k = clamp(o.k, 0, 1), e = Math.pow(k, 0.8), R = o.r * (0.3 + 0.7 * e), row = [], el = (x, y, rx, ry, a = 0) => { const c = Math.cos(a), s = Math.sin(a), m = Math.hypot(rx * s, ry * c); for (let j = -Math.ceil(m); j <= m; j++) { const A = c * c / (rx * rx) + s * s / (ry * ry), B = 2 * j * c * s * (1 / (rx * rx) - 1 / (ry * ry)), C = j * j * (s * s / (rx * rx) + c * c / (ry * ry)) - 1, D = B * B - 4 * A * C; if (D <= 0) continue; const r = Math.sqrt(D), Y = Math.round((o.y + (y + j) * 0.36) / 2) * 2; (row[Y] || (row[Y] = [])).push([o.x + x + (-B - r) / (2 * A), o.x + x + (-B + r) / (2 * A)]); } };
  el(0.12 * R, 0, R * 0.92, R * 0.66); el(-0.74 * R, 0, R * 0.42, R * 0.36); el(-1.34 * R, -0.24 * R, R * 0.52, R * 0.13, 0.22); el(-1.34 * R, 0.24 * R, R * 0.52, R * 0.13, -0.22);
  const a = 0.2 + 0.62 * e; for (const y in row) { const Lx = row[y].sort((p, r) => p[0] - r[0]), S = [Lx[0].slice()]; for (const p of Lx) { const b = S[S.length - 1]; if (p[0] <= b[1] + 1) b[1] = Math.max(b[1], p[1]); else S.push(p.slice()); } for (const [x0, x1] of S) { const m = Math.min((x1 - x0) / 2, lerp(16, 5, e)); q.fillStyle = `rgba(3,5,16,${a.toFixed(3)})`; q.fillRect(Math.round(x0 + m), +y, Math.max(1, Math.round(x1 - x0 - 2 * m)), 2); for (let i = 0; i < m; i += 2) for (const X of [Math.round((x0 + i) / 2) * 2, Math.round((x1 - i) / 2) * 2 - 2]) if (bayer((X >> 1) & 7, (y >> 1) & 7) < i / m) q.fillRect(X, +y, 2, 2); } }
}
// what's drawn on the flat before the plates: the hare over the moon, the splits, and that shadow
function harBack(q, v, S, t) {
  if (S.id === 'harMoon') harOverMoon(q, S.s); const p = harParts();
  if (v.hrSplit != null && v.hrSplitF === View.F && p && p.crack && t >= v.hrSplit) { const s = t - v.hrSplit, r = 30 + 1150 * s; q.save(); if (s < 0.75) { q.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * 6.283, k = r * (0.7 + 0.6 * hash2(i % 44, 3, 4931)), x = SAL_HIT[0] + Math.cos(a) * k, y = SAL_HIT[1] + Math.sin(a) * k * 0.36; if (i) q.lineTo(x, y); else q.moveTo(x, y); } q.closePath(); q.clip(); } q.drawImage(p.crack, -8, SAL_HZ); q.restore(); }
  if (S.spot) harDrop(q, S.spot);
}
HAR_FX.harMoon = (P, M, X) => {
  const U = HAR_ULT, T = M.T, g = harWho(M, 4), last = T[5], v = harV(), hush = (k, a, b, d) => X.at('hs' + k, X.T0 + a, () => { if (typeof sfkHush === 'function') sfkHush(View.F, X.T0 + a, X.T0 + b, d); });
  // it opens its eye, and salt runs off it until it's sitting
  hush(0, 0.1, U.rise, 0.14); if (!M.was) P('harEyeS', U.eye, { g: 1 }); P('harRiseS', U.rise, { L: 1.5 }); P('harShedS', U.rise, { L: U.sit - U.rise + 0.3 }); X.at('ri', X.T0 + U.rise, Q => X.shake(Q, 2.2, 1.6)); harShed(X, 'sh', U.rise, U.sit + 0.2, 46, 4940); P('harThumpS', U.rise + 1.7, { g: 0.7 }, 1); X.at('s1', X.T0 + U.rise + 1.7, Q => { X.shake(Q, 5, 0.3); harWall(470, 306, Q, 6, { r: 70, n: 3, vx: 70, seed: 19, deep: 12 }); });
  P('harThumpS', U.sit, { g: 1 }, 2); X.at('s2', X.T0 + U.sit, Q => { X.shake(Q, 7, 0.36); harWall(HAR_SIT.x, HAR_SIT.y + 16, Q, 7, { r: 70, n: 3, vx: 80, seed: 20, deep: 10 }); }); hush(1, U.sit + 0.2, T[0] - 0.2, 0.2); P('harListenS', U.sit + 0.5, { k: 1 }, 1); P('harListenS', U.sit + 0.86, { k: 1.12 }, 2);
  harDrumFx(P, M, X, 4, 200);
  // its back to one of you, and off
  P('harThumpS', U.turn + 0.36, { g: 0.55 }, 3); X.at('tn', X.T0 + U.turn + 0.4, Q => { X.shake(Q, 4, 0.2); harWall(g.x + 118, g.y + 12, Q, 4, { r: 54, n: 2, vx: 60, seed: 21, deep: 9 }); }); P('harCrouchS', U.turn + 0.44, { L: U.go - U.turn - 0.46 }); P('harGoS', U.go - 0.02, { g: 1.15 });
  X.at('go', X.T0 + T[4], Q => { X.shake(Q, 13, 0.55); harBurst(g.x + 30, g.y + 2, Q, 16, { r: 50, up: 260, sp: 130, k: 8, seed: 64 }); harWall(g.x + 26, g.y + 5, Q, 10, { r: 60, n: 4, vx: 120, up: 50, seed: 22, deep: 14, life: 1.1 }); harHang(g.x + 40, 292, Q, X.T0 + last - 0.05); });
  // nothing but wind. It goes over the moon
  hush(2, T[4] + 0.4, last - 0.02, 0.1); P('harHighS', T[4] + 0.35, { L: last - T[4] - 0.7 }); P('harMoonS', U.moon[0] + U.moon[1] * 0.42); P('harWhistleS', U.spot, { L: last - U.spot - 0.02, k: 0.8 });
  P('harBigS', last); X.at('bg', X.T0 + last, Q => { v.hrSplit = Q; v.hrSplitF = View.F; X.shake(Q, 20, 1.05); X.light(262, 270, 330, Q, 0.13, 0.4, [190, 210, 255]); harBurst(262, 292, Q, 26, { r: 92, up: 330, sp: 190, k: 8, seed: 65 }); for (let i = 0; i < 18; i++) { const h = k => hash2(i, k, 4951), s = i % 3 === 2 ? 1 : -1; harPuff(s < 0 ? 250 - 150 * h(1) : 330 + 210 * h(1), s < 0 ? 240 + 96 * h(2) : 312 + 24 * h(2), Q + 0.09 * h(3), { n: 2 + Math.floor(3.9 * h(4)), vx: s * (110 + 90 * h(5)), vy: -30 - 40 * h(6), life: 0.9 + 0.4 * h(7), flip: s > 0 }); } harGrit(262, 292, Q, 40, { w: 180, sp: 330, life: 1, seed: 4950 }); });
  P('harSplitS', last + 0.08, { L: 1.3 }); for (let i = 0; i < 9; i++) X.at('fr' + i, X.T0 + last + 0.12 + 0.05 * i, Q => { const a = -0.25 - 0.32 * i, r = 120 + 34 * i; harPuff(262 + Math.cos(a) * r, clamp(292 + Math.sin(a) * r * 0.3, 214, 340), Q, { n: 1 + (i & 1), vx: Math.cos(a) * 60, vy: -14, life: 0.9, flip: Math.cos(a) > 0 }); });
  P('harThumpS', U.down + 0.5, { g: 0.7 }, 4); X.at('dn', X.T0 + U.down + 0.5, Q => { X.shake(Q, 5, 0.3); harWall(486, 308, Q, 6, { r: 70, n: 3, vx: 66, seed: 24, deep: 12 }); }); P('harLieS', U.down + 0.9);
};
// ================================================================ how it starts: the hill is asleep, and somebody treads on the salt
const HAR_IN = { wake: 0.45, out: 1.2, step: 2.05, ear: 2.22, down: 3.3, len: 4.35 }, HAR_OUT_T = { lie: 1.95, eye: 2.55, sigh: 3.3, snow: 2.4, len: 5.7 };
const harComeT = v => { const T = View.F && View.F.arrive ? View.F.arrive[v.u.id] : null; return T; }, harComeS = (v, t) => { const T = harComeT(v); return T == null || t - T > HAR_IN.len ? null : Math.max(0, t - T); }, harFallS = (v, t) => (v.fallT == null || v.fallShownT == null || v.fallFromT !== v.fallT ? -1 : t - Math.max(v.fallT, v.fallShownT));
HAR_SCENE = (v, t) => { const f = harFallS(v, t); if (f >= 0) return { id: 'fall', s: f }; const s = harComeS(v, t); return s == null ? null : { id: 'arrive', s }; };
HAR_KEYS.arrive = () => {
  const I = HAR_IN; return { K: [[0, { salt: 1, ea: 0, eb: 0, hh: 51 }, 0], [I.out - 0.06, { br: 2.8, hh: 66, ph: 0.04, hp: 0.36, np: 0.02 }, 0.72], [I.out + 0.5, { br: -0.6, hh: 50, ph: -0.05, hp: 0.6, np: -0.14 }, 0.5, 'in2'], [I.ear - 0.02, { ea: 0, br: 0.2, hh: 53, hp: 0.5, np: -0.1 }, 0.36], [I.ear + 0.12, { ea: 0.37, eb: 0.1 }, 0.13, 'over'], [I.ear + 0.3, { ea: s => 0.35 + 0.03 * Math.sin((s - I.ear) * 7), eb: s => 0.1 * bump((s - I.ear) % 0.62, 0.2, 0.12) }, 0.1], [I.down, { ea: 0.35, eb: 0 }, 0], [I.down + 0.42, { ea: 0, br: 1.9, hh: 60 }, 0.42, 'in2'], [I.len - 0.1, { br: 0, hh: 54, salt: 1 }, 0.5]], in: 0.001, end: 0.4,
    live: (P, s, S) => { S.ear = P.ea; S.ev = 0; S.salt = P.salt; }, hv: (x, y, z) => (x > 330 || y < 250 ? 0 : 5 * harJolt(z, I.out + 0.3 + (320 - x) / 260, 0.4) * clamp((330 - x) / 40, 0, 1)) };
};
// how it ends: it lies down, if it's up, puts its ears back and shuts its eye, and the salt comes down on it again
HAR_KEYS.fall = (hr, v) => {
  const O = HAR_OUT_T, S = v.hrS, up = S && S.k > 0.5, s0 = S && S.salt != null ? S.salt : 0.5, big = v.hrSplitF === View.F; void big;
  const K = up ? [[0.02, { ey: 1 }, 0], [0.07, { bx: 14, ro: 0.08, hp: -0.3, np: 0.8, hh: 98, ea: 0.6, eb: 0.44 }, 0.06, 'out'], [0.5, { bx: 8, ro: -0.05, hh: 88, hp: -0.6, np: 0.66, ey: 0.8 }, 0.34], [1.0, { bx: -6, ro: 0.05, hh: 84, ea: 0.66, eb: 0.5, ey: 0.6 }, 0.42], [1.26, { ro: 0 }, 0.2], [O.lie, Object.assign({}, harTo(HAR_LIE), { ey: 0.55, eb: 0.4 }), 0.72, 'in2'], [O.lie + 0.11, { hh: 45 }, 0.1], [O.lie + 0.34, { hh: 54 }, 0.2]]
    : [[0.05, { ro: 0.09, bx: 9, hh: 62 }, 0.05, 'out'], [0.34, { ea: 0.86, eb: 0.55, ro: 0, bx: 0 }, 0.16, 'over'], [0.62, { ey: 0.42, hp: 0.4 }, 0.2], [1.7, { ey: 0.42, ea: 0.8, eb: 0.5, hh: 54 }, 0.4]];
  K.push([O.eye - 0.2, { ea: 0.34 }, 0.4], [O.eye + 0.2, { eb: 0 }, 0.44, 'in2'], [O.eye + 0.44, { ea: 0 }, 0.42, 'in2'], [O.sigh - 0.1, { ey: 0, hp: 0.5 }, 0.62], [O.sigh + 0.72, { br: 2.8, hh: 65, ph: 0.03 }, 0.72], [O.sigh + 1.5, { br: -0.5, hh: 51, ph: -0.04, hp: 0.58 }, 0.76, 'in2'], [O.len, { br: 0.2, hh: 54, hp: 0.5, ph: -0.02 }, 0.5], [O.snow, { salt: s0 }, 0], [O.len, { salt: 1 }, O.len - O.snow - 0.2]); return { K, in: 0.2, end: 0.2, live: (P, s, Q) => { Q.ear = P.ea; Q.ev = 0; Q.salt = P.salt; } };
};
// (the salt that comes down on it at the end, like the first snow)
function harOver(q, v, S, t) {
  if (S.id !== 'fall' || S.s < HAR_OUT_T.snow) return; const s = S.s - HAR_OUT_T.snow, n = Math.round(150 * smooth(clamp(s / 1.6, 0, 1))); for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 4960), x = 316 + 322 * h(1) + 9 * Math.sin(t * (0.6 + h(2)) + i), sp = 24 + 26 * h(3), T = 150 * h(4), top = 296 - 108 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 494) / 178, 2))) + 26 * h(5), y = 96 + ((T + sp * s) % 190); if (y > top || y < 100 + 20 * h(6) || (T + sp * s < 190 && y < 110)) continue; q.fillStyle = HAR_HEX[7 + Math.floor(3.9 * h(7))]; q.fillRect(Math.round(x), Math.round(y), h(8) > 0.72 ? 2 : 1, 1); }
}
if (typeof View !== 'undefined' && typeof ART !== 'undefined' && ART.arHare) {
  // its eye gives a little light
  ART.arHare.glowOf = (v, t, out) => { const S = v.hrS; if (!S || !S.P || S.P.gone > 0.5 || !(S.P.ey > 0.15)) return; const e = harEyeAt(S); if (e[2] > 0.1) out.push({ x: e[0], y: e[1], r: 30, col: [255, 150, 60], a: 0.16 * clamp(S.P.ey, 0, 1) }); };
  // the camera: on its eye as it opens, and on the moon while it's going over it
  const CAM = (M, E) => (M.id === 'harMoon' ? (M.was ? [] : [[0.05], [0.6, 2.4, E[0] + 14, E[1] - 12], [1.55, 2.4, E[0] + 14, E[1] - 12], [2.3]]).concat([[9.45], [10.15, 1.85, 378, 142], [11.2, 1.85, 350, 142], [11.85]]) : M.id === 'harHalf' && !M.up ? [[0.3], [0.85, 2, E[0] + 14, E[1] - 14], [1.45, 2, E[0] + 14, E[1] - 14], [2.05]] : null);
  ART.arHare.cineCam = (V, a, t, c) => { const M = a.sf && a.sf.hr; if (!M || Settings.motion === 'reduced') return c; const v = V.of(a.actor), S = v && v.hrS; if (!M.cam) { if (!S || !S.P) return c; M.cam = CAM(M, harEyeAt(S)) || []; } const K = M.cam; if (!K.length) return c; const s = t - a.t0, at = k => (k.length > 1 ? { z: k[1], x: k[2], y: k[3] } : c); let i = 0; while (i < K.length && K[i][0] <= s) i++; if (!i) return c; if (i === K.length) return at(K[i - 1]); const p = at(K[i - 1]), q = at(K[i]), k = smooth((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return { z: lerp(p.z, q.z, k), x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) }; };
  // what lands on somebody goes up with them when the flat lifts them
  const on1 = View.on; View.on = function (e) {
    const a = this.F && this.F.act, mine = e.type === 'land' && a && a.actor.kind === 'arHare' && a.sf && a.sf.hr, was = mine ? new Set(Fx.list) : null, r = on1.apply(this, arguments);
    if (was) { const u = (e.blow && (e.blow.struckU || e.blow.tgt)) || a.target, w = u && u.side === 'hero' ? this.of(u) : null; if (w) for (const q of Fx.list) if (!was.has(q) && typeof q.y === 'number' && Math.abs((q.x ?? u.x) - u.x) < 70) { const y0 = q.y; Object.defineProperty(q, 'y', { get: () => y0 + Math.min(0, w.lift || 0), set: () => {}, configurable: true, enumerable: true }); } } return r;
  };
}
if (typeof ARRIVE !== 'undefined') {
  const play = (n, o) => () => { if (SOUNDS[n]) Sfx.play(n, 0, o); }, sk = (amp, len) => (V, v, T) => { V.shake = { t0: T, amp, dir: 0, len }; }, I = HAR_IN, O = HAR_OUT_T;
  ARRIVE.arHare = { len: I.len, there: true, own: true, keys: [], at: () => ({}), cues: [[I.wake, play('harInS', { L: 0.75 })], [I.out + 0.1, play('harOutS', { L: 0.9, g: 0.8 })], [I.out + 0.2, (V, v, T) => { for (let i = 0; i < 9; i++) { const h = k => hash2(i, k, 4970); harPuff(318 - 22 * i - 10 * h(1), 292 + 34 * h(2), T + 0.07 * i, { n: 1 + Math.floor(2.4 * h(3)), vx: -70, vy: -10, life: 0.8 }); } }],
    [I.step, (V, v, T) => { const h = V.F.living('hero').slice().sort((a, b) => b.x - a.x)[0]; if (SOUNDS.harCrunchS) Sfx.play('harCrunchS', 0); if (h) { harNoise(v, h, T); harGrit(h.x + 6, h.y + 1, T, 7, { sp: 100, w: 12, seed: 4975 }); } }], [I.ear, play('harEarUpS', { n: 1, m: 3 })], [I.down + 0.05, play('harEarDnS', { n: 0, m: 3 })], [I.down + 0.4, play('harOutS', { L: 0.7, g: 0.5 })]].sort((a, b) => a[0] - b[0]) };
  FALL.arHare = { len: O.len, lie: 0.1, keys: [], at: () => ({}), cues: [[0.02, (V, v, T) => { if (SOUNDS.harHuffS) Sfx.play('harHuffS', 0); V.shake = { t0: T, amp: 6, dir: 0, len: 0.5 }; }], [O.lie, (V, v, T) => { const S = harNow(v, V.F.t); if (S.k < 0.5) return; if (SOUNDS.harThumpS) Sfx.play('harThumpS', 0, { g: 1 }); V.shake = { t0: T, amp: 7, dir: 0, len: 0.42 }; harWall(470, 308, T, 9, { r: 80, n: 3, vx: 74, seed: 25, deep: 13 }); }], [O.eye, play('harLieS')], [O.sigh, play('harInS', { L: 0.8 })], [O.sigh + 0.84, play('harOutS', { L: 1, g: 0.7 })], [O.snow, play('harSnowS', { L: 3 })]].sort((a, b) => a[0] - b[0]) };
  void sk;
}
