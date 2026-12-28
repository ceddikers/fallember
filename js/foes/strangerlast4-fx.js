'use strict';
// THE STRANGER, THE LAST TIME, part four (docs/plan/81 section 6): nobody left to ask, so he goes himself. The rules are at the foot of strangerlast2-moves.js. Names start with slz4 or sz4.
//
//   0 to 6.4    he puts the sword down, takes the lamp in both arms, shuts his eyes and hums. It goes past morning (FIELDS.dunenoon). All the grass lies down, away from it, and everybody has a shadow a mile long
//   SZ4.sw      it's so bright there's nothing but the shadows, and when it eases off he's at the bottom of the hill and they're all standing on it
//   then        he runs, and each of them's in the way: Simon, Sophie, Tess, Celestia, and Ash at the edge. Where he is comes from sz4Keys, and his legs and every shadow go by that
//   S.hit       the lamp's out of his arms: up, over and over, and over the top. The light goes with it. Then a hand
const SZ4 = { sw: 4.32, X: SLZ_X4, Y: [298, 287, 273, 257, 233, 203], ix: { duelist: 1, mage: 2, archer: 3, healer: 4, hero: 5 }, stride: 25, sis: [612, 258], riv: [444, 288], ridge: 2.86, hand: [614, 112], up: 4.7 };
const sz4Is = a => !!(a && (a.id === 'slzTop' || a.id === 'slzOver' || a.move.slzHold)), sz4A = F => (!F ? null : sz4Is(F.act) ? F.act : sz4Is(F.lastAct) ? F.lastAct : null);
const sz4On = (F, t) => { const a = F && F.slz4 && sz4A(F); return !!a && (a.id !== 'slzTop' || t - a.t0 >= SZ4.sw); };
const sz4Y = x => { const X = SZ4.X, Y = SZ4.Y; let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; return lerp(Y[i], Y[i + 1], (x - X[i]) / (X[i + 1] - X[i])); };
// ---------------------------------------------------------------- where he is: [seconds, how far up the hill, how far off the line of it]
const SZ4_K = {
  slzTop: [[0, 140, 0], [5.55, 140, 0], [6.4, 162, 0]],
  duelist: [[0, 162, 0], [1.05, 184, 0], [1.15, 185, 0], [1.23, 177, 0], [1.42, 185, -9], [1.53, 178, -9], [1.65, 185, 9], [1.78, 178, 9], [2.1, 186, 15], [2.7, 216, 17], [3.05, 234, 14]],
  mage: [[0, 234, 14], [0.4, 246, 6], [0.95, 256, 1], [1.15, 258, 0], [1.38, 241, 0], [1.75, 239, 1], [2.45, 250, 2], [2.75, 270, 14], [3.35, 312, 14]],
  archer: [[0, 312, 14], [0.7, 378, 14], [0.95, 394, 8], [1.15, 402, 4], [1.24, 404, 3], [1.5, 401, 3], [2.0, 404, 2], [2.55, 409, 2], [2.64, 411, 2], [2.85, 419, 1], [3.2, 421, 1]],
  healer: [[0, 421, 1], [0.6, 425, 0], [2.55, 425, 0], [3.3, 452, 16], [4.0, 494, 8]],
};
function sz4Keys(a) {
  if (a.id === 'slzTop') return SZ4_K.slzTop; if (a.id === 'slzOver') return [[0, 528, 1]]; const k = a.move.slzHold; if (k !== 'hero') return SZ4_K[k];
  const b = a.blows[0], L = b.at != null ? b.at : b.L - a.t0, T = b.L - a.t0, n = a.move.slzTry || 0, K = n ? [[0, 511, 3], [0.75, 511, 2], [T - 0.7, 521, 1], [T, 534, 0]] : [[0, 494, 8], [0.5, 503, 5], [1.3, 517, 2], [T, 534, 0]]; void L;
  if (b.grade === 'miss') K.push([T + 0.12, 527, 1], [T + 0.42, 511, 3]); else if (b.grade) K.push([T + 0.1, 531, 1], [T + 0.4, 528, 1]); return K;
}
const sz4Raw = (K, s) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; if (!b || s <= a[0]) return [a[1], a[2]]; const u = (s - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
// (its corners rounded off: he's got some weight)
const sz4P = (a, s) => { const K = sz4Keys(a); let x = 0, o = 0; for (let i = -2; i < 3; i++) { const p = sz4Raw(K, s + i * 0.03); x += p[0] / 5; o += p[1] / 5; } return { x, y: sz4Y(x) + o }; };
const sz4Now = (F, t) => { const a = sz4A(F); return a ? sz4P(a, F.act === a ? t - a.t0 : Math.max(t - a.t0, 0)) : null; };
// and how he's holding himself
const SZ4_PO = {
  slzTop: [[0, 'tpB', 0], [5.2, 'tpB', 0], [5.55, 'tpR', 0.3]],
  duelist: [[0, 'tpR', 0], [1.16, 'tpS', 0.07], [1.32, 'tpR', 0.12], [1.46, 'tpS', 0.07], [1.58, 'tpR', 0.1], [1.69, 'tpS', 0.07], [1.96, 'tpR', 0.3]],
  mage: [[0, 'tpR', 0], [1.16, 'tpS', 0.08], [1.4, 'tpW', 0.22], [2.5, 'tpR', 0.3]], archer: [[0, 'tpR', 0], [1.23, 'tpS', 0.06], [1.5, 'tpW', 0.26], [2.66, 'tpR', 0.1], [2.95, 'tpS', 0.3]],
  healer: [[0, 'tpS', 0], [0.2, 'tpR', 0.2], [0.75, 'tpS', 0.3], [1.3, 'tpL', 0.4], [2.5, 'tpL', 0], [2.7, 'tpB', 0.4], [3.6, 'tpR', 0.5]],
};
function sz4Pose(F, v, t) {
  const a = sz4A(F), S = F.slz4; if (!a || !S) return null; const s = t - a.t0; if (a.id === 'slzTop' && s < SZ4.sw) return null; let K = SZ4_PO[a.id] || SZ4_PO[a.move.slzHold];
  if (S.hit != null) { const u = t - S.hit; K = [[0, 'tpU', 0], [3.3, 'tpU', 0], [3.75, 'fa1', 0.5], [4.2, 'fa2', 0.42], [4.7, 'fa3', 0.5], [6.2, 'fa3', 0], [6.6, 'fa2', 0.6]]; const p = slzPMix(SLZ_POSES, K, u); if (u < 0.09) { const q = slzPMix(SLZ_POSES, [[0, 'tpW', 0], [0, 'tpU', 0.09]], u); Object.assign(p, q); } p.fl = 0; p.wg = 0; return p; }
  if (a.move.slzHold === 'hero') { const T = a.blows[0].L - a.t0, m = a.blows[0].grade === 'miss'; K = [[0, 'tpR', 0], [0.5, 'tpW', 0.4]]; if (a.move.slzTry) K = [[0, 'tpS', 0], [0.8, 'tpW', 0.4]]; if (m) K.push([T + 0.01, 'tpS', 0.08], [T + 0.5, 'tpS', 0]); }
  const p = slzPMix(SLZ_POSES, K, s), P0 = sz4P(a, s - 0.05), P1 = sz4P(a, s + 0.05), v0 = (P1.x - P0.x) / 0.1, P = sz4P(a, s); p.wg = smooth(clamp((Math.abs(v0) + Math.abs(P1.y - P0.y) * 4) / 34, 0, 1)); p.wS = SZ4.stride; p.wU = 7; p.wk = (P.x + (P.y - sz4Y(P.x)) * 0.4) / (2 * SZ4.stride); p.fl = 0; p.cl = (p.cl || 0) + 2.4 * p.wg * Math.sin(p.wk * TAU * 2); return p;
}
// ---------------------------------------------------------------- the lamp: where it is, how bright, and the ground it's over
const SZ4_BR = [[2.3, 0], [2.75, 0.34], [3.15, 0.44], [3.75, 0.8], [4.2, 1.3], [4.5, 1.3], [5.3, 1]];
function sz4Fly(S, u) { const x = S.hx + 24.4 * u, y = S.hy - 150 * u + 52 * u * u + 0.9 * Math.pow(Math.max(0, u - 2.6), 2) * 60; return { x: Math.min(x, 628), y, a: 380 * u * (1 - 0.06 * u) }; }
function sz4Lamp(F, t) {
  const a = sz4A(F), S = F && F.slz4; if (!a || !S) return null; const s = t - a.t0, v = View.of(slzHim(F)); if (!v || !v.slzP) return null;
  if (S.hit != null) { const u = t - S.hit, p = sz4Fly(S, u); if (u > SZ4.ridge + 0.6) { const h = sz4Hand(u); return { x: SZ4.hand[0], y: h.y, gy: 196, k: 0.42 * h.k, hand: true }; } return { x: p.x, y: p.y, gy: sz4Y(p.x), k: u < SZ4.ridge - 0.1 ? 1 : clamp(1 - (u - SZ4.ridge + 0.1) / 0.5, 0, 1), fly: u, a: p.a }; }
  const o = SLZ.lpAt, h = o ? rfePin(v, o.x, o.y) : slzHand(v, true); let k = 1; if (a.id === 'slzTop') { k = 0; if (s > 2.3) { let i = 0; while (i < SZ4_BR.length - 1 && s >= SZ4_BR[i + 1][0]) i++; const A = SZ4_BR[i], B = SZ4_BR[i + 1]; k = B ? lerp(A[1], B[1], smooth((s - A[0]) / (B[0] - A[0]))) : A[1]; } } return { x: h.x, y: h.y, gy: v.y, k };
}
const sz4Hand = u => { const q = (u - SZ4.up) / 1.15, k = q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.pow(1 - q, 3); return { k, y: lerp(224, SZ4.hand[1], k) + (q > 1 ? 1.2 * Math.sin((q - 1) * 1.9) : 0) }; };
// ---------------------------------------------------------------- the grass. It isn't lying the way the wind blows any more. It's lying the way the light does
const SZ4G = { x0: -8, y0: 146, w: 656, h: 222 }, sz4Cv = (k, w, h) => { let c = SZ4G[k]; if (!c) { c = SZ4G[k] = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; } return c; };
function sz4Lean(L, x, y, t, k) { const dx = x - L.x, dz = (y - L.gy) / 0.42, D = Math.hypot(dx, dz) + 0.01, p = clamp(1.16 - D * 0.0012, 0.3, 1.1) * Math.min(1, k * 1.2); return { ux: dx / D, uz: dz / D, D, p }; }
function sz4Grass(F, L, t) {
  const G = SZ4G, c = sz4Cv('g', G.w, G.h), q = c.getContext('2d'); if (!G.im) { G.im = q.createImageData(G.w, G.h); G.P = new Uint32Array(G.im.data.buffer); G.C = DUNE.blades.map(r => r.map(PK)); G.B = []; for (let i = 0; i < 4600; i++) { const h = n => hash2(i, n, 9761), v = Math.pow(h(2), 0.7), x = -14 + 668 * h(1), y0 = duneHill(x) + 1; G.B.push([x, y0 + v * (AH + 14 - y0), (4.6 + 10.5 * v) * (0.6 + 0.7 * h(3)), h(4), h(5)]); } G.B.sort((a, b) => a[1] - b[1]); }
  const P = G.P, W = G.w, H = G.h, k = L.k, W2 = F.slz4 && F.slz4.wind; P.fill(0); const wk = W2 ? clamp((t - W2.t0) / 0.08, 0, 1) * clamp((W2.t1 - t) / 0.5, 0, 1) : 0;
  for (const b of G.B) {
    const x = b[0], y = b[1], l = b[2], dx = x - L.x, dz = (y - L.gy) / 0.42, D = Math.sqrt(dx * dx + dz * dz) + 0.01, ux = dx / D, uz = dz / D, wv = Math.sin(D * 0.052 - t * 10 + b[3] * 1.6); let p = clamp(1.14 - D * 0.0012, 0.25, 1.06) * Math.min(1, k * 1.15) * (0.9 + 0.12 * wv), tx = ux * l * p * 1.25 - l * 0.4 * Math.max(0, 1 - p), ty = -l * (1 - 0.74 * Math.min(1, p)) + uz * 0.42 * l * p;
    if (wk > 0 && x < W2.x && x > W2.x - 260 && Math.abs(y - W2.y) < 30) { const e = wk * (1 - Math.abs(y - W2.y) / 30) * (0.8 + 0.3 * Math.sin(x * 0.09 + t * 34)); tx = lerp(tx, -l * 1.5, e); ty = lerp(ty, -l * 0.16, e); }
    const z = b[4] + 0.5 * clamp(1.2 - D / 330, 0, 1) * Math.min(1, k) + 0.16 * wv - 0.1, C = G.C[z > 1.0 ? 2 : z > 0.5 ? 1 : 0], n = Math.max(2, Math.ceil(Math.max(Math.abs(tx), Math.abs(ty))));
    for (let j = 0; j < n; j++) { const u = j / n, X = Math.round(x + tx * u * (0.55 + 0.45 * u)) - G.x0, Y = Math.round(y + ty * u * (1.5 - 0.5 * u)) - G.y0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; P[Y * W + X] = C[u < 0.36 ? 0 : u < 0.76 ? 1 : 2]; }
  }
  q.putImageData(G.im, 0, 0); return c;
}
// ---------------------------------------------------------------- a mile long, and every one of them's somebody
function sz4Body(q, st, x, y, flip, L, lift) {
  if (!st || !st.c || !st.w) return; const dx = x - L.x, dz = (y - L.gy) / 0.42, D = Math.hypot(dx, dz) + 0.01, ux = dx / D, uz = dz / D, H = Math.max(10, L.gy - L.y), f = clamp(D / Math.max(9, H - 40), 0.5, 6), c = -ux * f, d = -uz * f * 0.42; let a = -uz, b = ux * 0.42; if (a < 0) { a = -a; b = -b; } const m = Math.hypot(a, b); if (m < 0.42) { a *= 0.42 / m; b *= 0.42 / m; } a *= 1.05;
  const sc = st.sc || 1; q.setTransform(a, b, c, d, x + 8 + -c * 0 + ux * (lift || 0) * f, y + 8 - (lift || 0) * 0); if (flip) q.scale(-1, 1); q.drawImage(st.c, st.w, 0, st.w, st.h, st.ox, st.oy, st.w * sc, st.h * sc);
}
function sz4Shadows(C, F, L, t) {
  const k = clamp(L.k, 0, 1); if (k <= 0.02) return; const c = sz4Cv('s', 656, 376), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 656, 376); q.imageSmoothingEnabled = false;
  for (const v of View.vis) { if (!v.st || !v.st.w || v.alpha < 0.3 || v.runner) continue; sz4Body(q, v.st, v.x, v.y, v.flip, L, Math.max(0, -(v.lift || 0))); }
  { const on = sz4On(F, t); for (const [st, p] of [[typeof kprSis === 'function' && kprSis.S && kprSis.S.st, on ? SZ4.sis : SLZ_SIS], [slzRivAt.S && slzRivAt.S.st, on ? SZ4.riv : SLZ_RIV]]) sz4Body(q, st, p[0], p[1], on && p === SZ4.sis, L, 0); }
  // the swords he gave them back, standing in the grass
  for (const n of SLZ_SIX) { const p = slzSw(F).P[n]; if (!p || !p.stk) continue; const dx = p.x - L.x, dz = (SLZ_SPOT[n][1] - L.gy) / 0.42, D = Math.hypot(dx, dz) + 0.01, ln = SLZ_SWL[n] * clamp(D / 40, 1, 6); q.setTransform(1, 0, 0, 1, 8, 8); q.fillStyle = '#000'; const X1 = p.x + dx / D * ln, Y1 = SLZ_SPOT[n][1] + dz / D * ln * 0.42, m = Math.max(Math.abs(X1 - p.x), Math.abs(Y1 - SLZ_SPOT[n][1])); for (let j = 0; j < m; j++) q.fillRect(Math.round(lerp(p.x, X1, j / m)), Math.round(lerp(SLZ_SPOT[n][1], Y1, j / m)), 2, 2); }
  // (only on the hill: they stop where it does)
  q.setTransform(1, 0, 0, 1, 8, 8); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.moveTo(-10, -10); for (let x = -10; x <= 650; x += 4) q.lineTo(x, duneHill(x) + 1); q.lineTo(650, -10); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1c3c6c'; q.fillRect(-8, -8, 656, 376); q.globalCompositeOperation = 'source-over';
  const g = C.g; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.86 * k; g.drawImage(c, -8, -8); g.restore();
  // and every boat
  g.save(); g.globalAlpha = 0.75 * k; g.fillStyle = '#28648c'; for (const b of slzBoats()) { const w = b.big ? 4 + 9 * b.u : 1.5, n = (12 + 46 * b.u) * (0.7 + 0.5 * b.s), y = Math.round(b.y) + 1, dy = (b.y - 160) / 640; for (let j = 0; j < n; j++) { const e = 1 - j / n, X = Math.round(b.x - w * 0.6 - j), Y = Math.round(y + j * dy); if (Y > duneHill(X) - 2) break; g.fillRect(X, Y, 1, Math.max(1, Math.round((b.big ? 1 + 2.2 * b.u : 1) * (0.5 + 0.5 * e)))); } } g.restore();
}
// ---------------------------------------------------------------- one place, turning into the other, from there outward. cov(x, y): how much of it's come
function sz4Over(C, id, cov, grass) {
  const D = Stage.cache[id]; if (!D) return; const o = sz4Cv('o', 656, 376), q = o.getContext('2d'), m = sz4Cv('m', 328, 188), n = m.getContext('2d'); if (!SZ4G.mi) { SZ4G.mi = n.createImageData(328, 188); SZ4G.mp = new Uint32Array(SZ4G.mi.data.buffer); } const P = SZ4G.mp;
  for (let y = 0, i = 0; y < 188; y++) for (let x = 0; x < 328; x++, i++) { const hill = y * 2 - 8 > duneHill(x * 2 - 8), n = hill ? hash2(x + (y >> 2), Math.floor(y / 3 + 5 * hash2(x, 3, 9769)), 9769) : hash2(Math.floor(x / 9 + 7 * hash2(y, 3, 9769)), y, 9770); P[i] = cov(x * 2 - 8, y * 2 - 8) > 0.12 + 0.86 * n ? 0xff000000 : 0; } n.putImageData(SZ4G.mi, 0, 0);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.imageSmoothingEnabled = false; q.drawImage(D.bg, 8 - Stage.M, 8 - Stage.M); q.globalCompositeOperation = 'source-over'; if (grass) q.drawImage(grass, SZ4G.x0 + 8, SZ4G.y0 + 8); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0, 656, 376); q.globalCompositeOperation = 'source-over'; C.g.drawImage(o, -8, -8);
}
// everything that's under everybody's feet
function sz4Under(C, s0, t) {
  const F = View.F, a = sz4A(F), S = F && F.slz4; if (!F || F.slzP !== 4 || !a || !S) return; const L = sz4Lamp(F, t); if (!L) return; const g = C.g, s = t - a.t0; SZ4G.L = L; SZ4G.t = t;
  if (S.hit == null || t - S.hit < SZ4.ridge + 0.5) {
    if (Stage.field !== 'dunenoon' && (a.id !== 'slzTop' || s > 3.8)) { Stage.use('dunenoon'); const D = Stage.cache.dunenoon; if (D) g.drawImage(D.bg, -Stage.M, -Stage.M); }
    if (Stage.field !== 'dunenoon') { if (s > 2.45) { const u = (s - 2.45) / 1.3, R = 40 + 820 * u * u; sz4Over(C, 'dunenoon', (x, y) => (R - Math.hypot(x - L.x, (y - L.y) * 1.25)) / 90 + 0.5 * (flbNoise(x / 26, y / 15, 9763) - 0.5) + 0.2, sz4Grass(F, L, t)); } }
    else { g.drawImage(sz4Grass(F, L, t), SZ4G.x0, SZ4G.y0); if (S.hit != null) { const u = (t - S.hit - SZ4.ridge + 0.12) / 0.5; if (u > 0) sz4Dusk(C, L, u); } }
  } else if (Stage.field === 'dunenoon') { Stage.use('dunelast'); sz4Dusk(C, L, 1); }
  // so bright there's hardly a hill
  if (a.id === 'slzTop') { const c = s < SZ4.sw ? Math.pow(clamp((s - 3.75) / (SZ4.sw - 3.79), 0, 1), 1.6) : 1 - smooth(clamp((s - SZ4.sw - 0.06) / 0.7, 0, 1)); if (c > 0) a6Tone(C, '#fff2cc', 0.95 * c); }
}
// it goes down with the lamp: the dark comes from the edge, and it's quick
const sz4Dusk = (C, L, u) => sz4Over(C, 'dunelast', (x, y) => { const e = (640 - x) * 0.9 + Math.max(0, y - duneHill(x)) * 0.5; return (u * 980 - e) / 120; }, null);
function sz4Shade(C, s0, t) { const F = View.F; if (!F || F.slzP !== 4 || SZ4G.t !== t || !SZ4G.L) return; const L = SZ4G.L, S = F.slz4; if (S.hit != null && t - S.hit > SZ4.ridge + 0.5 && !L.hand) return; if (L.hand && L.k > 0) return sz4Shadows(C, F, Object.assign({}, L, { gy: 200, k: L.k * 0.8 }), t); sz4Shadows(C, F, L, t); }
// and over everybody: when it's at its brightest you only see what's standing in it. And once it's gone, it's gone
function sz4Top(C, s0, t) { const F = View.F, S = F && F.slz4; if (!F || F.slzP !== 4 || !S) return; if (S.hit != null) { const u = t - S.hit - SZ4.ridge + 0.1, d = clamp(u / 0.5, 0, 1) * (1 - 0.45 * smooth(clamp((t - S.hit - SZ4.up) / 1, 0, 1))); if (d > 0) a6Tone(C, '#5c74b0', 0.62 * d, 'multiply'); }
  // (where it's cut from one side of the hill to the other, there's nothing to see but the light)
  { const a = sz4A(F); if (a && a.id === 'slzTop') { const w = smooth(clamp(1.25 - Math.abs(t - a.t0 - SZ4.sw) / 0.16, 0, 1)); if (w > 0) a6Tone(C, '#fffaea', w); } } }
const sz4Dark = (F, t) => { const a = sz4A(F); if (!a || a.id !== 'slzTop') return 0; const s = t - a.t0; return s < SZ4.sw ? Math.pow(clamp((s - 3.5) / (SZ4.sw - 3.6), 0, 1), 1.4) : 1 - smooth(clamp((s - SZ4.sw - 0.1) / 0.75, 0, 1)); };
function sz4Sil(q, t) {
  const F = View.F, k = sz4Dark(F, t); if (k <= 0.02) return; q.globalAlpha = 0.93 * k; const put = (st, x, y, fl) => { if (!st || !st.w) return; const sc = st.sc || 1; q.save(); q.translate(Math.round(x), Math.round(y)); if (fl) q.scale(-1, 1); q.drawImage(st.c, st.w, 0, st.w, st.h, st.ox, st.oy, st.w * sc, st.h * sc); q.restore(); };
  for (const v of View.vis) if (v.alpha > 0.3 && !v.runner) put(v.st, v.x, v.y + (v.lift || 0), v.flip); const on = sz4On(F, t); put(typeof kprSis === 'function' && kprSis.S && kprSis.S.st, ...(on ? SZ4.sis : SLZ_SIS), on); put(slzRivAt.S && slzRivAt.S.st, ...(on ? SZ4.riv : SLZ_RIV)); q.globalAlpha = 1;
}
// ---------------------------------------------------------------- the lamp itself: thin, sharp, and never quite still
function sz4Star(q, x, y, k, t) {
  if (k <= 0.02) return; const r = 2.6 + 3.4 * k; for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const e = Math.hypot(i, j) / r; if (e > 1 || (e > 0.62 && bayer(Math.round(x + i), Math.round(y + j)) < (e - 0.62) * 2.6)) continue; q.fillStyle = e < 0.62 ? '#ffffff' : '#fff6cc'; q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); }
  for (let i = 0; i < 9; i++) { const h = n => hash2(i, n, 9767), A = i / 9 * TAU + 0.6 * h(1) + t * (i % 2 ? 0.16 : -0.11), l = (11 + 26 * k * k * k) * (0.5 + 0.9 * h(2)) * (0.8 + 0.2 * Math.sin(t * (5 + 4 * h(3)) + i * 2)); for (let d = r * 0.7; d < l + r; d += 0.8) { const u = (d - r * 0.7) / (l + r * 0.3), w = i % 3 ? 0.8 : 1.5 * (1 - u); if (u > 0.5 && Math.round(d) % 2) continue; q.fillStyle = u < 0.4 ? '#ffffff' : u < 0.75 ? '#fff6cc' : '#ffe08c'; q.fillRect(Math.round(x + Math.cos(A) * d), Math.round(y + Math.sin(A) * d), w > 1 ? 2 : 1, 1); } }
}
const sz4Lantern = () => { if (SZ4G.lt) return SZ4G.lt; const c = SZ4G.lt = document.createElement('canvas'); c.width = 48; c.height = 56; const q = c.getContext('2d'); q.translate(24, 51); slzLampAt(q, 0, 0, 0); q.clearRect(-24, -9, 48, 20); return c; };
function sz4LampDraw(q, t) {
  const F = View.F, S = F.slz4, L = sz4Lamp(F, t); if (!L) return; if (!L.fly && !L.hand) return sz4Star(q, L.x, L.y, L.k, t);
  // (nothing of it shows below the edge of the hill)
  q.save(); q.beginPath(); q.moveTo(-10, -400); for (let x = -10; x <= 650; x += 4) q.lineTo(x, duneHill(x) + 2); q.lineTo(650, -400); q.closePath(); if (L.hand || L.x > 604) q.clip();
  if (L.hand) { const u = t - S.hit; if (u > SZ4.up - 0.05) { const st = sz4Arm(), n = q.globalAlpha; void n; faBlob(q, SZ4.hand[0], L.y, 46, [255, 206, 120], 0.4 * L.k / 0.42); q.globalAlpha = 1; q.save(); q.translate(SZ4.hand[0], Math.round(L.y)); q.rotate(0.05 * Math.sin(t * 1.7)); q.drawImage(sz4Lantern(), -24, -27); q.restore(); q.drawImage(st.c, 0, 0, st.w, st.h, SZ4.hand[0] + st.ox, Math.round(L.y) + st.oy, st.w, st.h); } q.restore(); return; }
  // where it's been
  const T = SZ4G.trT = SZ4G.trT || ['#8c4c14', '#e0982c', '#ffd468', '#fff2b8', '#ffffff'], tr = []; for (let i = 0; i < 16; i++) { const u = L.fly - i * 0.024; if (u < 0) break; const p = sz4Fly(S, u); tr.push([p.x, p.y, 7 * Math.pow(1 - i / 16, 1.4)]); } if (tr.length > 2) hrStroke(q, tr.reverse(), T, 0.12, 3, 1);
  q.save(); q.translate(Math.round(L.x), Math.round(L.y)); q.rotate(L.a * D2R); q.drawImage(sz4Lantern(), -24, -27); q.fillStyle = '#c82c34'; q.fillRect(-1, 13, 2, 5); q.fillRect(-2, 17, 4, 5); q.restore(); sz4Star(q, L.x, L.y, L.k * 0.8, t); q.restore();
}
// a long blue sleeve, with a button missing at the cuff
function sz4Arm() {
  return admPic('slzArm', [-34, 0, 46, 122], () => {
    const B = a5R(['#0e1838', '#1a2c60', '#2c4c94', '#5078c0', '#94b8e8']), B2 = a5R(['#0a1028', '#121e48', '#1e346c', '#345494', '#5c80b8']), K = a5R(['#5c3030', '#a06850', '#e0a884', '#f8d4b0', '#fff0dc']), P = (x, y) => ({ x, y });
    // (the part that hangs down inside, then her wrist, then the sleeve)
    a5Mass([['c', P(4, 38), P(16, 60), 5.4, 3]], B2, { grain: 0.1, amb: 0.1 }); a5Mass([['c', P(6, 42), P(3, 28), 3.3, 2.7], ['c', P(3, 28), P(1.4, 19), 2.7, 2.9]], K, { dir: -1.4, len: 6, grain: 0.1, amb: 0.24 });
    a5Mass([['c', P(5, 39), P(10, 58), 6.4, 7.4], ['c', P(10, 58), P(22, 122), 7.4, 10.6], ['c', P(10, 43), P(19, 62), 4.4, 2.2]], B, { dir: 1.35, len: 9, wid: 1.8, grain: 0.2, amb: 0.12, at: P(4, 38), folds: [{ p: [P(0, 50), P(15, 55)], w: 2.6, d: 0.3, sp: false }, { p: [P(3, 66), P(19, 69)], w: 3, d: 0.28, sp: false }, { p: [P(6, 84), P(24, 90)], w: 3, d: 0.26, sp: false }] });
    a5Mass([['c', P(-0.6, 40), P(11.4, 36.6), 1.7, 1.7]], a5R(['#16244c', '#2a4688', '#4a74bc', '#8cb4e8', '#d0e4fc']), { grain: 0.1, amb: 0.3 });
    a5Hand(P(1, 18), -92, K, 1.12, [[-26, 6.6], [-9, 7.8], [8, 7.8], [24, 6.4], [-66, 5.4]]);
    // three, and the thread where the other one was
    const D = (x, y, c) => prDot(P(x, y), PK(c)), b = (x, y) => { for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) D(x + u, y + v, u + v < 1 ? '#fffbe0' : u + v > 3 ? '#7c4c14' : u + v > 2 ? '#c08828' : '#f0c454'); }; b(0, 43); b(3, 55); b(5, 61); D(2, 49, '#fff0d8'); D(3, 50, '#fff0d8'); D(2, 51, '#d8c0a0'); D(1, 52, '#fff0d8'); D(4, 49, '#fff0d8');
  }, { lamp: { k: 0 } });
}
// ---------------------------------------------------------------- who's where
function slz4Pos(F, v, t) {
  if (F.slzP !== 4 || !sz4On(F, t)) return null; const S = F.slz4, P = sz4Now(F, t); if (!P) return null; if (slzIs(v.u)) return { x: Math.round(P.x), y: Math.round(P.y), up: 0, flip: false };
  if (v.u.side !== 'hero' || !(v.u.kind in SZ4.ix) || v.runner) return null; const k = v.u.kind, i = SZ4.ix[k], a = sz4A(F), s = t - a.t0; if (v.sz4F !== F) { v.sz4F = F; v.ns = null; v.run = null; } let x = SZ4.X[i], y = SZ4.Y[i], fl = P.x < x + 5;
  // he goes one way, and then the other, and so does Simon
  if (k === 'duelist') { if (a.move.slzHold === k) y += -9 * smooth(clamp((s - 1.32) / 0.13, 0, 1)) + 18 * smooth(clamp((s - 1.54) / 0.13, 0, 1)) - 9 * smooth(clamp((s - 2.2) / 0.5, 0, 1)); }
  // she's got hold of him, and he's still going
  if (k === 'archer') { const u = a.move.slzHold === k ? s : S.by && S.by.archer ? 9 : 0; x += 13 * smooth(clamp((u - 1.7) / 0.9, 0, 1)); y = sz4Y(x); if (a.move.slzHold === k && s > 0.62) fl = false; }
  if (k === 'hero') { if (S.hit != null) { x -= 12; y += 1; } else if (a.move.slzHold === k) { const T = a.blows[0].L - a.t0; x -= 12 * smooth(clamp((s - T + 0.4) / 0.36, 0, 1)); if (S.mt != null) { const d = t - S.mt; if (d < 1.4) x = lerp(x, SZ4.X[i] - 12 + 22 * easeOut(clamp(d / 0.3, 0, 1)), 1) - 10 * smooth(clamp((d - 0.9) / 0.5, 0, 1)); } } fl = true; }
  return { x: Math.round(x), y: Math.round(y), up: 0, flip: fl };
}
const slz4Sis = (F, t) => { if (F.slzP !== 4 || !sz4On(F, t)) return null; const a = sz4A(F), s = t - a.t0; return { x: SZ4.sis[0], y: SZ4.sis[1], s, flip: true, K: a.move.slzHold === 'hero' ? [[0, 'idle', 0], [0.34, 'hPt', 0.16], [1.7, 'hPt', 0], [2.6, 'idle', 0.4]] : [[0, 'idle', 0]] }; };
const slz4Riv = (F, t) => { if (F.slzP !== 4 || !sz4On(F, t)) return null; return { x: SZ4.riv[0], y: SZ4.riv[1], s: 0, K: [[0, 'r3Idle', 0]] }; };
// all five of them, whoever was on and whoever wasn't
function sz4Five(V, F, t) {
  if (!sz4On(F, t)) return; V.vis = V.vis.filter(v => !v.runner && !(v.guest && v.sz4G && F.units.includes(v.u))); for (const h of slzAll(F)) if (h.side === 'hero' && h.kind in SZ4.ix && !V.vis.some(v => v.u === h)) { const v = V.mkVis(h); v.guest = true; v.sz4G = true; V.vis.push(v); }
}
{
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const r = po0.apply(this, arguments), F = this.F; if (!F || F.slzP !== 4 || !r || !r.p) return r; if (slzIs(v.u)) { const p = sz4Pose(F, v, t); return p ? { p, dx: 0, dy: 0, dz: 0, smear: null } : r; }
    if (v.u.side !== 'hero' || !v.art || !v.art.poses) return r; const a = sz4A(F), S = F.slz4; if (!a || !S) return r; const Q = v.art.poses, s = t - a.t0, own = F.act && F.act.actor === v.u;
    if (v.u.kind === 'hero' && S.mt != null && S.hit == null && t - S.mt < 1.5 && Q.kneel) { const p = slzPMix(Q, [[0, 'fl5', 0], [0.01, 'hurt', 0.07], [0.2, 'kneel', 0.16], [0.85, 'kneel', 0], [1.0, 'ready', 0.4]], t - S.mt); return { p: Object.assign({}, r.p, p), dx: 0, dy: 0, dz: 0, smear: null }; }
    if (v.u.kind === 'hero' && S.hit != null) { const u = t - S.hit; if (u > 0.5 && Q.sbWatch) { r.p = Object.assign({}, r.p, slzPMix(Q, [[0, 'fl5', 0], [0.5, 'settle', 0.3], [1.0, 'sbWatch', 0.5]], u)); } return r; }
    if (own && v.u.kind !== 'healer') return r; let w = 0; if (a.id === 'slzTop') w = smooth(clamp((s - 2.7) / 1, 0, 1)); else if (S.hit == null) { const P = sz4Now(F, t); w = P && v.u.kind !== 'healer' ? smooth(clamp((v.x - P.x + 4) / 40, 0, 1)) : 0; if (v.u.kind === 'healer' && a.move.slzHold !== 'healer' && P) w = smooth(clamp((v.x - P.x - 60) / 60, 0, 1)); }
    if (w > 0.01 && Q.hvBrace) { const m = poseMix(r.p, Q.hvBrace, 0.8 * w); delete m.fl; delete m.adv; r.p = Object.assign({}, r.p, m); } return r;
  }; for (const k in po0) View.poseOf[k] = po0[k];
  // somebody's turn to stand there: they're standing there already
  const sr0 = View.swapRun; View.swapRun = function (e) { const F = this.F; if (!F || F.slzP !== 4 || !sz4On(F, F.t)) return sr0.apply(this, arguments); const old = this.vis[e.slot], g = this.vis.find(v => v.u === e.inn && v !== old); this.vis = this.vis.filter(v => v !== g); const n = g || this.mkVis(e.inn); n.guest = false; n.sz4G = false; this.vis[e.slot] = n; old.guest = true; old.sz4G = true; old.run = null; this.vis.push(old); };
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); this.sz4C = null; SZ4G.L = null; if (F && F.units && F.units.some(slzIs)) { DUNE.lean = (x, y) => { const L = SZ4G.L; return L ? sz4Lean(L, x, y, 0, L.k).ux * 1.2 * sz4Lean(L, x, y, 0, L.k).p : -0.4; }; a6Pic(-1e9, 2e9, 'back', sz4Under, { z: -10 }); a6Pic(-1e9, 2e9, 'back', sz4Shade, { z: -4 }); a6Pic(-1e9, 2e9, 'all', sz4Top, { z: -4 }); } return r; }; for (const k in rs0) View.reset[k] = rs0[k];
  a6Need('strangerlast', ['dunenoon']);
}
// ---------------------------------------------------------------- the camera goes up the hill with him
function slz4Cam(V, F, t) {
  const a = sz4A(F), S = F.slz4; if (!a || !S || F.slzP !== 4) return null; const s = t - a.t0, u = slzHim(F); if (a.id === 'slzTop' && s < SZ4.sw) return slzKeyCam([[0, u.x - 60, u.y - 44, 1.5], [1.0, u.x - 24, u.y - 34, 2.1], [2.2, u.x - 10, u.y - 54, 2.5], [2.9, u.x - 14, u.y - 56, 2.4], [4.15, 330, 192, 1]], s);
  const P = sz4Now(F, t), k = a.move.slzHold; let G = [P.x + 46, P.y - 40, 1.6]; if (a.id === 'slzTop') G = s < 5.3 ? [320, 180, 1] : [P.x + 60, P.y - 44, 1.45];
  if (k === 'duelist' && s > 0.7 && s < 2.2) G = [P.x + 26, P.y - 40, 1.95]; if (k === 'mage' && s > 0.7 && s < 2.4) G = [P.x + 28, P.y - 44, 1.8]; if (k === 'archer' && s > 0.8 && s < 2.7) G = [P.x - 6, P.y - 40, 1.9]; if (k === 'healer') G = s < 3.0 ? [450, 190, 2.2] : [P.x + 36, P.y - 40, 1.8]; if (k === 'hero') G = [554, 178, 1.9];
  if (S.hit != null) { const h = t - S.hit, L = sz4Fly(S, Math.min(h, SZ4.ridge)); G = h < SZ4.ridge ? [lerp(552, L.x, 0.35), clamp(lerp(164, L.y, 0.62), 96, 176), h < 1.4 ? 1.55 : 1.5] : h < SZ4.up - 0.3 ? [566, 170, 1.6] : [584, 150, 2.05]; }
  const C = V.sz4C, jump = !C || C.F !== F || t < C.t || t - C.t > 0.3 || (a.id === 'slzTop' && C.a0 !== a && s >= SZ4.sw); if (jump) { V.sz4C = { F, t, x: G[0], y: G[1], z: G[2], a0: a }; return { x: G[0], y: G[1], z: G[2] }; }
  const d = clamp(t - C.t, 0, 0.1), q = 1 - Math.exp(-d * (S.hit != null ? 3.6 : 5)), z = 1 - Math.exp(-d * 3.4); C.t = t; C.x += (G[0] - C.x) * q; C.y += (G[1] - C.y) * q; C.z += (G[2] - C.z) * z; return { x: C.x, y: C.y, z: C.z };
}
// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // the lamp, humming. L: how long, u: how far up it's got
  sz4Hum(S, t, o = {}) { const g = o.g || 1, L = o.L || 2, u = o.u || 0; [[196, 0.05], [392, 0.075], [587.3, 0.05 + 0.03 * u], [784, 0.03 * u], [1174.7, 0.022 * u]].forEach(([f, q]) => { if (q > 0) S.tone(t, L, { type: 'sine', f0: f, f1: f * (1 + 0.002 * u), gain: q * g, attack: Math.min(L * 0.4, o.in || 0.5) }); }); S.noise(t, L, { filter: 'highpass', f0: 5600, f1: 7600, gain: 0.03 * g * (0.4 + u), attack: L * 0.4 }); },
  sz4Bright(S, t, o = {}) { const L = o.L || 1.9; S.tone(t, L, { type: 'sawtooth', f0: 98, f1: 196, gain: 0.07, attack: L * 0.85 }); S.tone(t, L, { type: 'triangle', f0: 392, f1: 784, gain: 0.12, attack: L * 0.85 }); S.noise(t, L, { filter: 'bandpass', f0: 500, f1: 5200, q: 0.6, gain: 0.3, attack: L * 0.9 }); },
  sz4Out(S, t) { S.thump(t, { f0: 90, f1: 34, dur: 0.6, gain: 0.5 }); S.noise(t, 1.2, { filter: 'highpass', f0: 7000, f1: 2400, gain: 0.12, attack: 0.02 }); },
  sz4Gale(S, t, o = {}) { const L = o.L || 1.3; S.noise(t, L, { filter: 'bandpass', f0: 420, f1: 1300, q: 0.7, gain: 0.55, attack: 0.05 }); S.noise(t, L * 0.9, { filter: 'highpass', f0: 3600, f1: 2200, gain: 0.16, attack: 0.08 }); },
  sz4Rope(S, t, o = {}) { const L = o.L || 1.2; for (let i = 0; i < 5; i++) { const T = t + L * (i + 0.3 * (i % 2)) / 5; S.tone(T, 0.16, { type: 'sawtooth', f0: 86 + 9 * i, f1: 120 + 12 * i, gain: 0.05, attack: 0.05 }); S.burst(T + 0.05, { dur: 0.02, f: 900 + 130 * i, q: 6, gain: 0.12 }); } S.noise(t, L, { filter: 'bandpass', f0: 700, f1: 480, q: 0.7, gain: 0.2, attack: 0.2 }); },
  sz4Snap(S, t) { S.burst(t, { dur: 0.014, f: 2400, q: 2, gain: 0.6 }); S.swish(t, { dur: 0.22, f0: 1400, fp: 2600, f1: 500, q: 0.9, gain: 0.3, peak: 0.2 }); },
  sz4Knock(S, t) { S.burst(t, { dur: 0.02, f: 820, q: 2.4, gain: 0.8 }); S.thump(t, { f0: 190, f1: 60, dur: 0.2, gain: 0.8 }); S.ring(t, { f: 784, dur: 2.2, gain: 0.16, parts: [1, 2.01, 3.02], attack: 0.004, air: 0.8, vary: 0 }); S.ring(t + 0.03, { f: 1174.7, dur: 1.8, gain: 0.08, parts: [1, 2.01], attack: 0.004, air: 0.8, vary: 0 }); },
  sz4Turn(S, t) { S.swish(t, { dur: 0.17, f0: 420, fp: 1200, f1: 500, q: 1, gain: 0.13, peak: 0.5 }); },
});
// ---------------------------------------------------------------- what each of them does about it
const SZ4_VI = ['#2c1458', '#6c34b8', '#a878f0', '#dcc4ff', '#ffffff'], SZ4_WI = ['#1c4c84', '#4c94cc', '#94d0f0', '#d4f4ff', '#ffffff'], SZ4_RO = ['#4c2c18', '#94683c', '#d8b078', '#fff0c8'], SZ4_EM = ['#6c1c10', '#d85020', '#ff9c3c', '#ffe08c', '#ffffff'], SZ4_GR = ['#2c7450', '#5c9c54', '#a4cc60', '#e4ec84', '#fffcd0'];
const SZ4_SHOUT = ['Ash! The spinny one!', "Again! Don't stop halfway round!", 'All the way round! Go!'];
function sz4Say(V, text, T, L) { slzTalk(V, slzGuest(V, 'c', SZ4.sis[0] - 53, SZ4.sis[1] + 50, L + 0.6), text, T, L); }
const sz4Foot = (V, a, t, play) => { const F = V.F; if (!sz4On(F, t)) return; const P = sz4P(a, t - a.t0), n = Math.floor(P.x / SZ4.stride); if (V.sz4N != null && n !== V.sz4N) { play('step', t, { g: 0.7 }); a6Toss(P.x - 8, P.y + 1, t, 4, SZ4_GR, { a: 190, fan: 60, sp: 46, g: 220, life: 0.45, w: 10, seed: n, len: 4, y: P.y + 2 }); } V.sz4N = n; };
function slz4His(V, a, t, X) {
  const { av, u, T0, play, shake, at } = X, F = V.F, S = F.slz4; if (!S) return true; sz4Foot(V, a, t, play);
  slzOnce(a, 'pr', () => { sfkProp(av, '!sz4Si', () => 9e4, (q, tt) => { if ((View.F.slzP || 1) === 4) sz4Sil(q, tt); }); sfkProp(av, '!sz4Lt', () => { const F2 = View.F, S2 = F2 && F2.slz4; return S2 && S2.hit != null && F2.t - S2.hit > 2.2 ? -2.9e4 : 8e4; }, (q, tt) => { const F2 = View.F; if ((F2.slzP || 1) === 4 && F2.slz4) sz4LampDraw(q, tt); }); });
  if (a.id === 'slzTop') {
    sfkHush(F, T0 + 1.6, T0 + 1e4, 0.0001); at('g~k', T0 + 1.02, () => { play('slzKnock', T0 + 1.02, { g: 0.5 }); play('slzSand', T0 + 1.04, { L: 0.3, g: 0.5 }); }); at('g~n', T0 + 1.62, () => play('slzTap', T0 + 1.62, { gap: 0.46, g: 1.2 })); at('g~h', T0 + 2.4, () => play('sz4Hum', T0 + 2.4, { L: 2.4, u: 0.4, in: 0.5 })); at('g~b', T0 + 2.5, () => play('sz4Bright', T0 + 2.5, { L: SZ4.sw - 2.5 })); at('g~r', T0 + 2.8, () => shake(T0 + 2.8, 2, 1.5)); at('g~h2', T0 + SZ4.sw, () => play('sz4Hum', T0 + SZ4.sw, { L: 2.6, u: 1, in: 0.1 }));
    return true;
  }
  at('g~t', T0 + 5.05, () => play('slzTap', T0 + 5.05, { gap: 0.62, g: 1.7 })); return true;
}
function slz4Party(V, a, t, X) {
  const F = V.F, S = F.slz4, { T0, play, shake, light, at } = X, h = a.actor, k = a.move.slzHold; if (!S) return; sz4Foot(V, a, t, play); (S.by || (S.by = {}))[k] = 1; at('g~hm', T0 + 0.02, () => { if (S.hit == null) play('sz4Hum', T0 + 0.02, { L: k === 'healer' ? 4.4 : 3.7, u: 1, in: 0.2, g: 0.8 }); });
  const x = SZ4.X[SZ4.ix[k]], y = SZ4.Y[SZ4.ix[k]];
  if (k === 'archer') { const b = a.blows[0], L = b.L, ok = b.grade && b.grade !== 'miss'; if (ok) { at('g~dr', L + 0.3, () => play('sz4Rope', L + 0.3, { L: 1.15 })); at('g~sn', T0 + 2.64, () => { play('sz4Snap', T0 + 2.64); shake(T0 + 2.64, 3, 0.12); }); for (let i = 0; i < 8; i++) at('g~f' + i, L + 0.45 + i * 0.13, () => { const p = V.of(h); a6Toss(p.x + 8, y + 2, L + 0.45 + i * 0.13, 7, SZ4_GR, { a: -50, fan: 60, sp: 80, g: 260, life: 0.5, w: 12, seed: i, len: 5, y: y + 3 }); }); } }
  if (k === 'healer') { at('g~so', T0 + 1.75, () => slzTalk(V, slzHim(F), 'Sorry.', T0 + 1.75, 1.3)); }
  if (k === 'hero') { const n = Math.min(2, a.move.slzTry || 0), b = a.blows[0]; at('g~sh', T0 + 0.3, () => sz4Say(V, SZ4_SHOUT[n], T0 + 0.3, 1.5)); X.pre(0, 0.3, 'sp', q => { play('slzSwing', q.L - 0.3, { L: 0.3, k: 1.1, g: 1.1 }); const p = V.of(h); Fx.kind('slzSweep', { x: p.x, y: y - 24, rx: 42, ry: 16, a0: -10, a1: 236, w: 11, side: 1, D: 0.26, t0: q.L - 0.3, life: 0.5, seed: 5, T5: SZ4_EM }); }); void b; void light; void x; }
}
function slz4Beat(V, e, ok, last) {
  const a = e.act, b = e.blow, F = V.F, S = F.slz4, h = a.actor, k = a.move.slzHold, i = b.i == null ? a.blows.indexOf(b) : b.i, t = e.t, x = SZ4.X[SZ4.ix[k]], y = SZ4.Y[SZ4.ix[k]], P = sz4Now(F, t); V.readout.push({ i, d: e.d, grade: e.grade, what: 'press' }); if (V.readout.length > 3) V.readout.shift(); if (!S) return;
  if (!ok) { Sfx.play('hitMiss', 0); if (k === 'hero') { S.mt = t; S.hit = null; Sfx.play('slzWhack', 0.02, { g: 0.7 }); V.shake = { t0: t, amp: 6, dir: 1, len: 0.2 }; a6Toss(P.x + 26, y, t, 20, SZ4_GR, { a: -90, fan: 150, sp: 120, g: 320, life: 0.6, w: 26, seed: 4, len: 5, y: y + 4 }); } return; }
  const X0 = P.x + 26, Y0 = P.y - 40; if (k !== 'hero') V.shake = { t0: t, amp: 4, dir: -1, len: 0.12 };
  // Simon: three thin ones, straight up and down, wherever he's going
  if (k === 'duelist') { const dy = [0, -9, 9][i] || 0, X1 = X0 + 13, y1 = y + dy + 4; Sfx.play('slzClang', 0, { g: 0.6, k: 1.2 + 0.1 * i }); V.lights.push({ x: X1, y: Y0, r: 44, col: [190, 150, 255], a: 0.3, t0: t, life: 0.2 }); sfkStand(t - 0.03, 0.95, y1 + 1, (q, s) => { const p = bxPop(s, 0.05), f = clamp((s - 0.5) / 0.45, 0, 1); hrStroke(q, [[X1 + 2, y1 + 1, 0.6], [X1, y1 - 34 * p, 3.6 * (1 - 0.7 * f)], [X1 - 1, y1 - 74 * p, 2.6 * (1 - 0.7 * f)], [X1 - 3, y1 - 108 * p, 0.3]], SZ4_VI, f, i + 3, 1); }); a6Toss(X1, y1, t, 9, SZ4_GR, { a: -90, fan: 120, sp: 110, g: 340, life: 0.5, w: 6, seed: i, len: 5, y: y1 + 2 }); }
  // Sophie: all the wind there is
  if (k === 'mage') { S.wind = { t0: t, t1: t + 1.45, x: x - 8, y }; Sfx.play('sz4Gale', 0, { L: 1.5 }); Sfx.play('runeHit', 0, 1); V.shake = { t0: t, amp: 5, dir: -1, len: 0.3 }; const hx = x - 15, hy = y - 30; // (five broad ones that come apart into strands, and a lot of thin quick ones in between)
    for (let n = 0; n < 24; n++) { const z = m => hash2(n, m, 9771), big = n % 5 === 0, T = t - 0.02 + (big ? 0.24 * n / 5 : 0.055 * n * (0.7 + 0.5 * z(1))), oy = (big ? [2, -22, 18, -34, 30][n / 5] : (z(2) - 0.5) * 84), L0 = big ? 0.66 : 0.36 + 0.2 * z(6), len = big ? 210 : 50 + 60 * z(7), reach = 250 + 110 * z(8); sfkStand(T, L0, n % 3 === 1 ? y - 12 : y + 26, (q, s) => { const u = s / L0, A = -20 + (reach + len) * (1 - Math.pow(1 - u, 1.7)), B = Math.max(0, A - len), E = Math.min(A, reach), L = []; if (E - B < 8) return; for (let j = 0; j <= 13; j++) { const d = lerp(B, E, j / 13), w = Math.min(1, d / 80), m = Math.sin(Math.PI * clamp(j / 13, 0.03, 0.98)); L.push([hx - d, hy + 6 + oy * w + (big ? 9 : 4) * Math.sin(d * 0.028 + z(4) * 6 - s * 8) * w, (big ? 6.6 * m * m : 1.1 + 0.8 * m) * (0.7 + 0.5 * z(5))]); } hrStroke(q, L, SZ4_WI, clamp((big ? 0.14 : 0) + (u - 0.5) / 0.5, 0, 1), n + 3, 1); }); } for (let n = 0; n < 6; n++) a6Toss(x - 40 - 30 * n, y + 6, t + 0.06 * n, 9, SZ4_GR, { a: 186, fan: 26, sp: 260, g: 60, life: 0.8, w: 40, seed: n, len: 8, y: y + 8 }); }
  // Tess: round him, and her heels go in
  if (k === 'archer') { Sfx.play('slzWhack', 0.03, { g: 0.5, k: 1.3 }); const L = t, T1 = a.t0 + 2.64; sfkStand(L - 0.02, T1 - L + 0.5, y + 7, (q, s, tt) => {
    const v = V.of(h), q0 = sz4Now(F, tt); if (!v || !q0) return; const g = tt > T1 ? (tt - T1) / 0.46 : 0, ax = v.x + 13, ay = v.y - 25, bx = q0.x - 9, by = q0.y - 40, w = clamp((tt - L) / 0.07, 0, 1), px = (X2, Y2, c) => { q.fillStyle = c; q.fillRect(Math.round(X2), Math.round(Y2), 1, 1); };
    const ex = g > 0 ? lerp(bx, ax + 16, easeOut(g)) : lerp(ax, bx, w), ey = g > 0 ? lerp(by, ay + 16, g) : lerp(ay, by, w), n = Math.ceil(Math.hypot(ex - ax, ey - ay)) + 1, sag = g > 0 ? 24 * Math.sin(Math.PI * Math.min(1, g * 1.2)) : 5 * Math.exp(-(tt - L) * 7) * Math.sin((tt - L) * 60) + 0.8 * Math.sin(tt * 47); if (g >= 1) return;
    for (let j = 0; j <= n; j++) { const u = j / n, X2 = lerp(ax, ex, u), Y2 = lerp(ay, ey, u) + sag * Math.sin(Math.PI * u) + (g > 0 ? 7 * Math.sin(u * 13 + g * 9) * (1 - g) : 0), c = (j + 1000) % 4; px(X2, Y2 - 1, SZ4_RO[c < 2 ? 3 : 2]); px(X2, Y2, SZ4_RO[c < 2 ? 2 : 1]); px(X2, Y2 + 1, SZ4_RO[0]); }
    // three times round
    if (w >= 1 && g <= 0) for (let r = 0; r < 3; r++) for (let d = -14; d <= 13; d++) { const e = Math.sqrt(1 - Math.pow(d / 14.2, 2)), Y2 = by + 1 + r * 4 + 3.4 * e + 0.12 * d; px(q0.x + 1 + d, Y2 - 1, SZ4_RO[(d + r + 40) % 4 < 2 ? 3 : 2]); px(q0.x + 1 + d, Y2, SZ4_RO[(d + r + 40) % 4 < 2 ? 2 : 1]); px(q0.x + 1 + d, Y2 + 1, SZ4_RO[0]); } }); }
  // Ash: it doesn't cut anything
  if (k === 'hero' && last) {
    const v = V.of(slzHim(F)), o = SLZ.lpAt, p = o ? rfePin(v, o.x, o.y) : slzHand(v, true); S.hit = t; S.hx = p.x; S.hy = p.y; S.mt = null; Sfx.play('sz4Knock', 0); V.shake = { t0: t, amp: 9, dir: -1, len: 0.3 }; V.punch = { t0: t, amp: 0.12, x: p.x, y: p.y }; slzClash(p.x + 6, p.y - 4, t - 0.01, SZ4_EM, 46, { a: -70, sd: 3, y: y + 30 }); a6Toss(p.x, p.y, t, 26, SZ4_EM, { a: -80, fan: 130, sp: 210, g: 300, life: 0.9, w: 8, seed: 6, y: y + 40 });
    for (let n = 0; n < 7; n++) Sfx.play('sz4Turn', 0.18 + 0.36 * n * (1 + 0.03 * n)); Sfx.play('sz4Out', SZ4.ridge + 0.05); V.sz4H = t;
  }
}
// (every picture, from his state())
function slz4Each(v, F, t) { if (F.slzP !== 4) return; sz4Five(View, F, t); { const L = SZ4G.L, k = L && !L.hand ? clamp(1 - 1.4 * L.k, 0, 1) : 1; for (const w of View.vis) w.shK = k > 0.99 ? null : k; } sfkProp(v, '!sz4Sw', () => -2.05e4, (q) => { const F2 = View.F, a = sz4A(F2); if (!a || F2.slzP !== 4 || (a.id === 'slzTop' && F2.t - a.t0 < 1.06)) return; const u = slzHim(F2), X = u.x - 66, Y = u.y + 6; for (let i = 0; i < 62; i++) { const y = Math.round(Y - i * 0.06), X2 = Math.round(X + i); if (i > 47) { q.fillStyle = i % 3 ? '#54301c' : '#a87848'; q.fillRect(X2, y, 1, 2); if (i > 59) { q.fillStyle = '#e0b860'; q.fillRect(X2, y - 1, 1, 3); } continue; } if (i > 44) { q.fillStyle = '#e0b860'; q.fillRect(X2, y - 3, 1, 8); continue; } const w = i < 5 ? 1 + (i >> 1) : 3; q.fillStyle = 'rgba(8,24,40,0.4)'; q.fillRect(X2, y + w - 1, 1, 2); q.fillStyle = '#ffffff'; q.fillRect(X2, y - 1, 1, 1); q.fillStyle = '#a8b8cc'; q.fillRect(X2, y, 1, Math.max(1, w - 1)); if (hash2(i, 3, 5) > 0.8) { q.fillStyle = '#5c6c84'; q.fillRect(X2, y + 1, 1, 1); } } }); }
// the ring closes on the lamp in his hands, wherever he's got to. And once it's up in the air there's nothing on the screen but the hill
{
  const c0 = View.contactAt; View.contactAt = function (a) { const F = this.F; if (F && F.slzP === 2 && a && /^slzGet/.test(a.id) && F.act === a) return { x: a.actor.x + 10, y: a.actor.y - 30 };          // (a sword that's coming for you: on you)
    if (F && F.slzP === 4 && a && a.move.slzHold && F.act === a) { const L = SZ4G.L, P = sz4P(a, F.t - a.t0); if (P) return { x: P.x + 24, y: L && !L.fly && Math.abs(L.x - P.x) < 60 ? L.y : P.y - 42 }; } return c0.apply(this, arguments); }; for (const k in c0) View.contactAt[k] = c0[k];
  const h0 = View.sceneHide; View.sceneHide = function (F, t) { const r = h0 ? h0.apply(this, arguments) : 0; if (!F || F.slzP !== 4) return r; const S = F.slz4, a = sz4A(F); if (S && S.hit != null) return Math.max(r, clamp((t - S.hit - 0.05) / 0.3, 0, 1)); if (a && a.id === 'slzTop') { const s = t - a.t0; return Math.max(r, Math.min(clamp((s - 2.5) / 0.4, 0, 1), clamp((SLZ_TOP.end - s) / 0.35, 0, 1))); } return r; };
  // nobody's getting hurt now, and whose turn it is isn't up to anybody: only what to press stays up
  rfeReady(() => { const on = () => View.F && View.F.slzP === 4 && sz4A(View.F), six = () => View.F && View.F.slzP === 2; if (typeof plateFade === 'function') { const p0 = plateFade; plateFade = function () { return on() ? 0.001 : p0.apply(this, arguments); }; } if (typeof drawStrip === 'function') { const d0 = drawStrip; drawStrip = function () { if (!on() && !six()) return d0.apply(this, arguments); }; } });
}
