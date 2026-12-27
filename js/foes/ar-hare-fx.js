'use strict';
// THE WHITE HARE: the flat that jumps, the salt in the air, and what it does in its sleep (docs/plan/88-arena-salt-glass-last.md 4.2). Moves: ar-hare-moves.js. Its body: ar-hare.js. What it does awake and the big scenes: ar-hare-up.js. Loads after those two and fields-arena-salt.js.
//
//   the flat     every plate of it can be lifted (FIELDS.arsalt.parts.plate). HAR_KEYS[id].hv(x, y, z) says how high the plate at x, y is, z seconds into the attack; harHeave(t0, len, f) does the same by itself, from t0 on
//   salt         harPuff blown salt · harChunk pieces of it that fly and break · harNoise a crack that runs from whoever made a noise to its ear
//   small hares  the ones it dreams, made of salt: harSmall()
const HAR_GR = arRamp(['#080d20', '#0e1630', '#162244', '#20305a', '#2d4170', '#3e5588', '#546ea2', '#7690bf', '#a2b8da', '#d2e0f2', '#f6fbff']);
const harHop = u => (u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u)), harJolt = (z, T, d = 0.44) => { const u = (z - T) / d; return u <= 0 ? 0 : u < 1 ? harHop(Math.pow(u, 0.72)) : u < 1.5 ? 0.16 * harHop((u - 1) / 0.5) : 0; }, harGk = y => clamp((y - 196) / 94, 0.3, 1.5), harParts = () => typeof FIELDS !== 'undefined' && FIELDS.arsalt.parts;
// ================================================================ the flat
//   HAR_FLT { n, H how high every plate is now (px), Q how flat it lies, k how near it is, bands: which plates belong together from back to front, on: any of them up }
let HAR_FLT = null; const harFlt = () => {
  const p = harParts(); if (!p || !p.plate) return null; if (HAR_FLT && HAR_FLT.p === p.plate) return HAR_FLT; const A = p.plate.at, n = A.length, key = A.map(a => a[3] + 0.3 * a[5]), o = A.map((a, i) => i).sort((a, b) => key[a] - key[b]), bands = []; for (const i of o) { let b = bands[bands.length - 1]; if (!b || key[i] - b.y0 > 7) bands.push(b = { y0: key[i], y: key[i], L: [] }); b.y = key[i]; b.L.push(i); }
  return HAR_FLT = { p: p.plate, A, n, H: new Float32Array(n), Q: new Float32Array(n).fill(1), k: Float32Array.from(A, a => harGk(a[1])), bands, on: 0, L: [] };
};
// the plate that's under x, y. (They're cut so that every place belongs to the nearest middle, on the flat, not in the picture)
const harFlat = (x, y) => { const z = 164 / Math.max(0.7, y - 196); return [(x - 366) * z / 84, z * 3]; }, harPlateAt = (x, y) => { const G = harFlt(); if (!G) return -1; if (!G.F) G.F = G.A.map(a => harFlat(a[0], a[1])); const [X, Y] = harFlat(x, y); let b = -1, d = 1.2; for (let i = 0; i < G.n; i++) { const e = Math.hypot(G.F[i][0] - X, (G.F[i][1] - Y) * 1.14); if (e < d) { d = e; b = i; } } return b; };
const harHeave = (t0, len, f) => { const v = harV(); if (v) (v.hrHv = (v.hrHv || []).filter(h => h.F === View.F && View.F.t < h.t0 + h.len)).push({ F: View.F, t0, len, f }); };
// how high the flat is at x, y (before how near it is)
function harLiftAt(v, S, x, y, t) { let h = 0; const K = S.K; if (K && K.hv && S.z != null) h = K.hv(x, y, S.z); if (v.hrHv) for (const w of v.hrHv) if (w.F === View.F && t >= w.t0 && t < w.t0 + w.len) h = Math.max(h, w.f(x, y, t - w.t0)); return h; }
function harEach(v, S, t) {
  harSmallDue(); const a = S.a; S.z = a ? (a.done && a.lastL ? Math.max(S.s, t - a.t0) : S.s) : S.id ? S.s : null; const G = harFlt(); if (!G) return; const any = (S.K && S.K.hv && S.z != null) || (v.hrHv && v.hrHv.some(w => w.F === View.F && t >= w.t0 && t < w.t0 + w.len)); if (!any) { if (G.on) G.H.fill(0); G.on = 0; return; }
  let on = 0; for (let i = 0; i < G.n; i++) { const c = G.A[i], h = harLiftAt(v, S, c[0], c[1], t) * G.k[i]; G.H[i] = h; if (h > 0.6) { on++; G.Q[i] = 1 + 0.42 * Math.sin(h * 0.11 / G.k[i] + i * 1.7) * Math.min(1, h / 9); } }
  // (whoever's on a plate goes up with it, and nothing in front of them comes up so high that it hides them)
  if (on) for (const h of View.F.living('hero')) { const j = harPlateAt(h.x, h.y); if (j < 0) continue; const up = G.H[j], w = View.of(h), x = w ? w.u.x : h.x; for (let i = 0; i < G.n; i++) { const c = G.A[i]; if (i === j || G.H[i] < 1 || c[1] < h.y - 2 || c[2] > x + 15 || c[2] + c[4] < x - 15) continue; const top = c[3] - (h.y - up); if (G.H[i] > top + 9) G.H[i] = Math.max(0, top + 9); } }
  if (on && S.P.row && S.P.gone < 0.5 && S.P.z < 60) { const x0 = Math.min(S.nose[0], S.head[0]) - 16, y1 = S.P.y + 12; for (let i = 0; i < G.n; i++) { const c = G.A[i]; if (c[1] > S.P.row - 2 && c[0] > x0 && c[0] < S.P.x + 190) G.H[i] = Math.min(G.H[i], c[1] < y1 ? 7 : Math.max(7, c[3] - S.P.y + 14)); } }
  G.on = on;
}
function harBand(q, b) {
  const G = HAR_FLT, p = G.p; for (const i of b.L) { const h = G.H[i]; if (h < 1) continue; const c = G.A[i], up = Math.round(h), th = Math.max(1, Math.round(4.4 * G.k[i])), H = Math.max(2, Math.round(c[5] * G.Q[i])), Y = c[3] - up + ((c[5] - H) >> 1); for (let j = th; j > 0; j--) q.drawImage(p.side, c[6], c[7], c[4], c[5], c[2], Y + j, c[4], H); q.drawImage(G.Q[i] > 1.16 ? p.lit : p.top, c[6], c[7], c[4], c[5], c[2], Y, c[4], H); }
}
// what's under them while they're up, and the cracks somebody made
function harGround(q, v, S, t) {
  if (typeof harBack === 'function') harBack(q, v, S, t);
  const G = HAR_FLT; if (G && G.on) for (let i = 0; i < G.n; i++) if (G.H[i] >= 1) { const c = G.A[i]; q.drawImage(G.p.hole, c[6], c[7], c[4], c[5], c[2], c[3], c[4], c[5]); }
  if (v.hrCr) for (const c of v.hrCr) { const s = t - c.t0; if (c.F !== View.F || s < 0 || s > c.life) continue; const n = Math.max(1, Math.ceil(c.P.length * clamp(s / c.run, 0, 1))), f = clamp((c.life - s) / 1.1, 0, 1); for (let i = 1; i < n; i++) { const [x0, y0] = c.P[i - 1], [x1, y1] = c.P[i], m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let j = 0; j < m; j++) { const x = Math.round(lerp(x0, x1, j / m)), y = Math.round(lerp(y0, y1, j / m)), w = harGk(y) > 0.8 ? 2 : 1; if (f < 1 && bayer(x & 7, y & 7) > f) continue; fxPx(q, x, y + w, HAR_HEX[9]); q.fillStyle = HAR_HEX[0]; q.fillRect(x, y, 1, w); } } if (s < c.run + 0.12) { const [x, y] = c.P[n - 1]; q.fillStyle = HAR_HEX[10]; q.fillRect(Math.round(x) - 2, Math.round(y) - 1, 4, 2); } }
}
const HAR_HEX = ['#080d20', '#0e1630', '#162244', '#20305a', '#2d4170', '#3e5588', '#546ea2', '#7690bf', '#a2b8da', '#d2e0f2', '#f6fbff'];
if (typeof View !== 'undefined') {
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), u = this.F && harOf(this.F); if (!u) return r; const v = this.of(u); for (let b = 0; b < 26; b++) sfkProp(v, '!harP' + b, () => (HAR_FLT && HAR_FLT.bands[b] ? HAR_FLT.bands[b].y : 1e4 + b), q => { if (HAR_FLT && HAR_FLT.on && HAR_FLT.bands[b] && Stage.field === 'arsalt') harBand(q, HAR_FLT.bands[b]); }); return r; };
  if (typeof AR_RIDE !== 'undefined') AR_RIDE.push((v, t) => { const h = harV(); if (!h || !HAR_FLT || !HAR_FLT.on) return 0; harNow(h, t); const j = harPlateAt(v.u.x, v.u.y); return j < 0 ? 0 : HAR_FLT.H[j]; });
}
// ================================================================ salt in the air
// a cloud of it. n which one (small to big), vx vy how it drifts, life
function harPuff(x, y, t0, o = {}) { const n = o.n ?? 2, L = o.life || 0.9, vx = o.vx ?? -40, vy = o.vy ?? -14, fl = o.flip; sfkStand(t0, L, o.row ?? y + 1, (q, s) => { const p = harParts(); if (!p) return; const u = s / L, k = Math.min(4, Math.floor(Math.max(0, u * 6 - 1))), c = p.puff[clamp(n, 0, 5)][k], e = 1 - Math.exp(-s * 3.2), g = Math.min(1, s / 0.09), X = Math.round(x + vx * e / 3.2 * 2), Y = Math.round(y + Math.min(0, vy * e / 3.2)), w = c.width, h = Math.round(c.height * (0.3 + 0.7 * Math.sin(g * Math.PI / 2))) , top = Y - h + 5; if (fl) { q.save(); q.translate(X, 0); q.scale(-1, 1); q.drawImage(c, -(w >> 1), top, w, h); q.restore(); } else q.drawImage(c, X - (w >> 1), top, w, h); }); }
// a piece of it that flies: from x, y (z px over the flat), and it breaks where it comes down. k which one, big: a lump, otherwise a plate
function harChunk(x, y, t0, o = {}) {
  const vx = o.vx || 0, vz = o.vz || 150, vy = o.vy || 0, g = o.g || 420, z0 = o.z || 0, k = o.k ?? 3, sp = o.sp ?? 9, sd = o.seed || 0, T = (vz + Math.sqrt(vz * vz + 2 * g * z0)) / g, L = Math.min(o.life || 9, T + 0.3); sfkStand(t0, L, () => 0, () => {}); View.props.pop();
  View.props.push({ F: View.F, t0, t1: t0 + L, y: t => y + vy * Math.min(T, Math.max(0, t - t0)), draw: (q, t) => { const p = harParts(); if (!p) return; let s = t - t0; const dn = s > T; if (dn && !o.stay) s = T; s = Math.min(s, T); const X = x + vx * s, Y = y + vy * s, z = z0 + vz * s - g * s * s / 2, c = (o.big ? p.lump : p.slab)[clamp(k, 0, o.big ? 5 : 7)], u = dn ? (t - t0 - T) / 0.3 : 0; if (u > 0 && hash2(sd, Math.floor(u * 6), 5) < u) return; const a = Math.cos(s * sp + sd), h = Math.max(3, Math.round(c.height * (dn ? 0.5 : 0.36 + 0.64 * Math.abs(a)))), w = c.width; q.drawImage(c, Math.round(X - w / 2), Math.round(Y - z - h * (dn ? 0.7 : 0.5)), w, h); } });
}
// little grains, thrown up
const harGrit = (x, y, t0, n, o = {}) => a6Toss(x, y, t0, n, ['#3e5588', '#7690bf', '#a2b8da', '#d2e0f2', '#f6fbff'], Object.assign({ a: -90, fan: 130, sp: 150, g: 430, w: 26, h: 6, life: 0.7, hot: 3.4, seed: 4410 }, o));
// plates thrown up round a place
// (nothing that comes up in front of one of you: it goes behind them)
const harBehind = (x, y) => { const L = typeof View !== 'undefined' && View.F ? View.F.units.filter(u => u.side !== 'foe' && u.hp > 0).sort((a, b) => b.y - a.y) : []; for (const u of L) if (Math.abs(x - u.x) < 24 && y > u.y - 2 && y < u.y + 48) y = u.y - 4; return y; };
function harBurst(x, y, t0, n, o = {}) { const sd = o.seed || 1, k = harGk(y); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, sd + 4500), a = (i + 0.5 * h(1)) / n * 6.283, r = (o.r || 24) * k * (0.6 + 0.5 * h(2)); harChunk(x + Math.cos(a) * r, harBehind(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.36), t0 + 0.03 * h(3), { vx: (Math.cos(a) * (o.sp || 70) + (o.vx || 0)) * (0.6 + 0.7 * h(4)), vy: Math.sin(a) * 16, vz: (o.up || 170) * (0.6 + 0.6 * h(5)), k: Math.floor((o.k ?? 5) * k * h(6)), seed: sd * 9 + i, sp: 6 + 7 * h(7) }); } }
// somebody made a noise: the salt cracks from their feet to its ear
function harNoise(v, u, t0) {
  const S = harNow(v, View.F.t), w = View.of(u), x0 = w ? w.x : u.x, y0 = u.y + 1, x1 = clamp(S.head[0] - 26, 250, 520), y1 = clamp(S.P.y + 14, 262, 334), P = [], n = 11, sd = Math.floor(t0 * 100) & 1023; for (let i = 0; i <= n; i++) { const k = i / n, m = Math.sin(Math.PI * k); P.push([lerp(x0, x1, k) + 9 * m * (hash2(i, 1, sd) - 0.5), lerp(y0, y1, k) + 13 * m * (hash2(i, 2, sd) - 0.5) + (i & 1 ? 2.4 : -2.4) * m]); }
  (v.hrCr = (v.hrCr || []).filter(c => c.F === View.F && View.F.t - c.t0 < c.life)).push({ F: View.F, t0, run: 0.2, life: 3.4, P }); for (let i = 1; i < 4; i++) { const [x, y] = P[Math.round(n * i / 4)]; harGrit(x, y, t0 + 0.05 * i, 5, { sp: 90, w: 10, seed: sd + i }); }
}
// ================================================================ the ones it dreams: eight pictures of one that's running, each whole and coming apart (5)
// Side view, going left. x: how far back, y: how high, px. A stride has four poses: stretched out in the air, down on its front feet, gathered up with the hind feet in front of them, pushing off
//   up it's off the ground · S shoulders, H hips, m the middle of its back, h its head · a b front feet, c d hind toes, e where the heel is from the toes · r how its ears lie (degrees over straight back)
const HAR_RUNS = [
  { up: 9, S: [-13, 24], H: [13, 24], m: [0, 25], h: [-25, 28], a: [-33, 13], b: [-28, 9], c: [35, 18], d: [31, 13], e: [-7, 3], r: 16 },
  { up: 0, S: [-12, 19], H: [12, 28], m: [1, 26], h: [-24, 21], a: [-20, 0], b: [-12, 0], c: [17, 11], d: [9, 13], e: [4, 6], r: 34 },
  { up: 0, S: [-10, 22], H: [9, 22], m: [0, 31], h: [-21, 27], a: [-3, 7], b: [2, 9], c: [-14, 0], d: [-7, 0], e: [7, 2.4], r: 52 },
  { up: 2, S: [-13, 28], H: [9, 19], m: [-3, 25], h: [-25, 35], a: [-23, 16], b: [-18, 14], c: [15, 0], d: [21, 0], e: [2, 7.4], r: 30 },
];
let HAR_SM = null; const HAR_SMN = 8, harSmall = () => HAR_SM || (HAR_SM = { at: 0, f: [] });
const harSmallPose = u => { const n = HAR_RUNS.length, x = ((u % 1) + 1) % 1 * n, i = Math.floor(x), k = x - i, g = j => HAR_RUNS[(i + j + n) % n], cr = (a, b, c, d) => b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))), P = {}; for (const c in HAR_RUNS[0]) { const L = [g(-1)[c], g(0)[c], g(1)[c], g(2)[c]]; P[c] = Array.isArray(L[0]) ? L[0].map((q, j) => cr(L[0][j], L[1][j], L[2][j], L[3][j])) : cr(...L); } P.up = Math.max(0, P.up); return P; };
const harKnee = (a, c, l1, l2, s) => { let dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * 0.985; if (d > m) { c = [a[0] + dx * m / d, a[1] + dy * m / d]; dx = c[0] - a[0]; dy = c[1] - a[1]; d = m; } const q = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * s; return [[a[0] + dx / d * q - dy / d * h, a[1] + dy / d * q + dx / d * h], c]; };
// one picture of it, painted when there's time (one a frame)
function harSmallDue() { const M = harSmall(); if (M.at >= HAR_SMN) return; M.f.push(harSmallMake(harSmallPose(M.at / HAR_SMN), { ear: 28, slim: 0.86 })); M.at++; }
// o.ear how long its ears are, o.slim thinner, o.n how many pictures of it coming apart
function harSmallMake(P, o = {}) {
  const EL = o.ear || 21, sl = o.slim || 1, W = 112, H = 72, ox = 56, oy = 60, L = [], c9 = (a, b, r0, r1, z = 0, v = 0) => L.push([a[0], a[1], r0 * sl, b[0], b[1], r1 * sl, z, v]), ad = (p, x, y) => [p[0] + x, p[1] + y];
  // legs: the far ones first, darker
  for (const [n, z, v] of [['d', -7, -2.2], ['b', -7, -2.2], ['c', 5, 0.2], ['a', 5, 0.2]]) if (n === 'a' || n === 'b') { const s = ad(P.S, -2, -4), [k, w] = harKnee(s, P[n], 9, 11.5, 1); c9(s, k, 4, 2.3, z, v); c9(k, w, 2.2, 1.5, z, v); c9(w, ad(w, -3.4, -0.2), 1.7, 1.3, z, v + 0.6); }
  else { const hp = ad(P.H, 0, -2), hk = ad(P[n], P.e[0], P.e[1]), [k, w] = harKnee(hp, hk, 11, 12, -1); c9(hp, k, 7.2, 3.6, z, v); c9(k, w, 3.2, 1.9, z, v); c9(w, P[n], 1.9, 1.7, z, v + 0.5); }
  // body, neck, head, tail
  for (let i = 0; i < 6; i++) { const at = u => { const m = 1 - u, cx = 2 * P.m[0] - (P.S[0] + P.H[0]) / 2, cy = 2 * P.m[1] - (P.S[1] + P.H[1]) / 2; return [m * m * P.S[0] + 2 * m * u * cx + u * u * P.H[0], m * m * P.S[1] + 2 * m * u * cy + u * u * P.H[1]]; }, r = u => 7.6 - 2.1 * Math.sin(Math.PI * Math.min(1, u * 1.3)) + 1.8 * u; c9(at(i / 6), at((i + 1) / 6), r(i / 6), r((i + 1) / 6), 0, 0); }
  const h = P.h, nk = ad(h, 3, -1), tl = ad(P.H, 9.5, 3.5); c9(ad(P.S, -1, 2), nk, 6, 4.2); c9(h, ad(h, 2.5, 0.2), 4.7, 4.4, 1, 0.3); c9(ad(h, -1.5, -0.6), ad(h, -7.4, -2.4), 3.9, 2.4, 1, 0.4); c9(tl, ad(tl, 2.6, 2.4), 3, 1.8, 0, 1.4);
  const V = new Float32Array(W * H).fill(-1), Z = new Float32Array(W * H).fill(-1e9); for (const [x0, y0, r0, x1, y1, r1, z, v] of L) {
    const X0 = x0 + ox, Y0 = oy - y0, X1 = x1 + ox, Y1 = oy - y1, dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1e-6, m = Math.max(r0, r1) + 1; for (let j = Math.max(1, Math.floor(Math.min(Y0, Y1) - m)); j <= Math.min(H - 2, Math.max(Y0, Y1) + m); j++) for (let i = Math.max(1, Math.floor(Math.min(X0, X1) - m)); i <= Math.min(W - 2, Math.max(X0, X1) + m); i++) { const u = clamp(((i - X0) * dx + (j - Y0) * dy) / l2, 0, 1), r = r0 + (r1 - r0) * u, ex = i - X0 - dx * u, ey = j - Y0 - dy * u, q = r * r - ex * ex - ey * ey; if (q < 0) continue; const w = Math.sqrt(q), n = j * W + i; if (w + z <= Z[n]) continue; Z[n] = w + z; V[n] = 5.3 + 3.7 * Math.max(-0.7, (-0.5 * ex - 0.86 * ey) / r) + 0.7 * w / r + v; } }
  // its ears, over everything: long, and black at the ends
  for (const [k, sp] of [[0, 8], [1, -5]]) { const a = (P.r + sp) * D2R, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i <= 40; i++) { const u = i / 40, l = EL * u, bx = h[0] + 1.6 + c * l, by = h[1] + 3.4 + s * l + 1.6 * Math.sin(Math.PI * u), r = 2.7 * Math.sin(Math.PI * Math.pow(u, 0.62) * 0.97) + 0.3; for (let g = -r; g <= r; g += 0.5) { const X = Math.round(bx - s * g + ox), Y = Math.round(oy - by - c * g); if (X > 0 && Y > 0 && X < W - 1 && Y < H - 1) V[Y * W + X] = u > 0.76 ? 1.6 : g < -r * 0.2 ? 8.6 - k : 5 - k; } } }
  { const X = Math.round(h[0] - 1.6 + ox), Y = Math.round(oy - h[1] - 1.2); V[Y * W + X] = V[Y * W + X + 1] = 0.6; }          // (a hole where an eye would be)
  const F = []; for (let n = 0; n < (o.n || 5); n++) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), O = new Uint32Array(im.data.buffer), on = (i, j) => { const m = j * W + i; if (V[m] < 0) return false; if (!n) return true; const e = arN(i / 5, j / 1.6, 4471) * 0.62 + arN(i / 9, j / 5, 4472) * 0.38; return e > 0.13 * n + 0.2 * clamp((i - ox) / 40, -0.3, 1) + 0.05; };
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const m = j * W + i; if (!on(i, j)) { if (n < 2 && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) O[m] = HAR_GR[1]; continue; } const ed = V[m - W] < 0 || V[m - 1] < 0; O[m] = HAR_GR[clamp(Math.round(V[m] + (ed && V[m] > 3 ? 1.3 : 0) + 1.1 * (hash2(i, j, 4473) - 0.5)), 1, 10)]; }
    // (salt trails off it)
    for (let i = 0; i < 26 + 16 * n; i++) { const q = k => hash2(i, k, 4474 + n), X = Math.round(ox + 4 + (30 + 6 * n) * q(1)), Y = Math.round(oy - P.H[1] - 7 + 20 * q(2)); if (X < W - 1 && Y > 0 && Y < H && V[Y * W + X] < 0) O[Y * W + X] = HAR_GR[6 + Math.floor(4 * q(3))]; } g.putImageData(im, 0, 0); F.push(c); } P.F = F; return P;
}
// one of them at x, y: u where in its stride, n how far it's come apart
const harSmallAt = (q, x, y, u, n = 0, up = 0) => { const M = harSmall(), P = M.f[Math.floor(((u % 1) + 1) % 1 * HAR_SMN)]; if (!P) return; q.drawImage(P.F[clamp(Math.floor(n), 0, 4)], Math.round(x - 56), Math.round(y - 60 - P.up - up)); };
// ================================================================ in its sleep
const harWho = (hr, i) => { const h = hr.who[i], w = h && View.of(h); return { x: w ? w.u.x : 240, y: h ? h.y : 289, u: h }; };
// BREATHES OUT. The salt in front of its nose lifts and rolls over one of you after the other
HAR_KEYS.harBreath = (hr, v, a) => {
  const T = hr.T, W = T.map((e, i) => harWho(hr, i)), n = T.length, z0 = T[0] - 0.5, e = T[n - 1]; void v; void a;
  const at = (x, y) => { let s = 0, w = 0; for (let i = 0; i < n; i++) { const k = 1 / (Math.pow((y - W[i].y) / 13, 4) + Math.pow((x - W[i].x) / 150, 2) + 0.02); s += k * (T[i] - 0.05 + (W[i].x - x) / 250); w += k; } return s / w; };
  const K = [[z0, { br: 2.7, hh: 64, ph: 0.05, hp: 0.36, np: 0.0 }, z0 - 0.1], [z0 + 0.16, { br: 0.4, hh: 52, ph: -0.05, hp: 0.62, np: -0.17, bx: -7 }, 0.15, 'in2'], [e + 0.1, { br: -1.9, hh: 47, ph: -0.05, hp: 0.56, np: -0.17, bx: -5 }, e - z0 - 0.1, 'lin']]; W.forEach((w, i) => K.push([T[i] - 0.2, { hy: 0.12 + clamp((w.y - 289) / 41, -1, 1) * 0.16, ny: 0.05 + clamp((w.y - 289) / 41, -1, 1) * 0.08 }, i ? Math.min(0.34, T[i] - T[i - 1] - 0.1) : 0.4]));
  return { K, end: 0.9, at, hv: (x, y, z) => (x > 330 && y > 262 ? 0 : 23 * harJolt(z, at(x, y), 0.4) * clamp((336 - x) / 40, 0, 1)) };
};
// DREAM KICK. The foot jerks, a hump comes up beside it for every kick there's going to be, and each one runs off under the salt
const HAR_FOOT = [462, 340], harKickAt = i => 0.42 + 0.4 * i;
const harHump = (hr, i, z) => { const T = hr.T[i], k0 = harKickAt(i), g = harWho(hr, i), go = T - HAR_RUN, sx = HAR_FOOT[0] + 74 * i, sy = HAR_FOOT[1] - 2 * i; if (z < k0 || z > T + 0.02) return null; const u = Math.pow(clamp((z - go) / HAR_RUN, 0, 1), 1.45), m = 1 - u, cx = lerp(sx, g.x, 0.52), cy = Math.max(sy, g.y) + 6; return { x: m * m * sx + 2 * m * u * cx + u * u * g.x, y: m * m * sy + 2 * m * u * cy + u * u * g.y, h: (17 + 5 * u) * smooth(clamp((z - k0) / 0.14, 0, 1)) + (u <= 0 ? 1.4 * Math.sin(z * 46 + i) : 0), u }; };
HAR_KEYS.harKick = (hr, v, a) => {
  const T = hr.T, n = T.length, K = []; void v; void a; for (let i = 0; i < n; i++) { const k = harKickAt(i); K.push([k - 0.12, { Ch: 46, Cf: 34, Cu: 0.3, ro: -0.07, hh: 58, bx: 3 }, i ? 0.2 : 0.26, 'out'], [k, { Ch: 0, Cf: -26, Cu: 0, ro: 0.05, hh: 52, bx: -4 }, 0.09, 'in'], [k + 0.2, { Cf: 6, ro: 0, bx: 0, hh: 54 }, 0.18]); K.push([k + 0.04, { eb: 0.12 }, 0.08], [k + 0.4, { eb: 0 }, 0.3]); }
  T.forEach(e => K.push([e - HAR_RUN - 0.1, { Ch: 16, Cf: 14 }, 0.12], [e - HAR_RUN, { Ch: 0, Cf: 0 }, 0.07, 'in']));
  return { K, end: 0.6, hv: (x, y, z) => { let h = 0; for (let i = 0; i < n; i++) { const b = harHump(hr, i, z); if (b) { const d = Math.hypot(x - b.x, (y - b.y) / 0.36) / (30 * harGk(b.y)); if (d < 1.7) h = Math.max(h, b.h * Math.exp(-d * d)); } if (z > T[i]) { const g = harWho(hr, i), d = Math.hypot(x - g.x, (y - g.y) / 0.36) / 46; if (d < 1.6) h = Math.max(h, 46 * Math.exp(-d * d * 1.2) * harJolt(z, T[i] + 0.03 * d, 0.5)); } } return h; } };
};
// EAR. The other ear stands up, falls flat on one of you, lies there, and gets pulled up again with a jerk
HAR_KEYS.harFlop = (hr, v, a) => {
  const [T0, T1] = hr.T, g = harWho(hr, 0), far = Math.hypot(318 - g.x, (g.y - 292) / 0.36), bx = -clamp(far - 128, 0, 42), aim = (h, y = 0) => ({ eX: g.x - 8, eY: g.y + 1 + y, eH: h }); void v; void a;
  const K = [[0.02, Object.assign({ eW: 0 }, aim(170)), 0], [T0 - 0.62, { eb: 1, ebs: 0.06, br: 0.5, bx: 4 }, T0 - 0.72, 'over'], [T0 - 0.44, { eb: 1.02, bx: 2 }, 0.16], [T0 - 0.3, { eW: 1, eb: 1 }, 0.16, 'in2'], [T0, Object.assign(aim(3), { bx, hp: 0.58, np: -0.14 }), 0.24, 'in2'], [T0 + 0.1, { eH: 13 }, 0.08], [T0 + 0.2, { eH: 3 }, 0.08], [T1 - 0.16, { ebc: -0.2, eH: 3, hp: 0.6 }, 0.2], [T1, { eH: 10, ebc: -0.34, bx: bx * 0.7, np: 0.06, hp: 0.34 }, 0.14, 'in'], [T1 + 0.15, { eH: 190, ebc: -0.5, bx: 8, np: 0.2, hp: 0.2 }, 0.14, 'out'], [T1 + 0.34, { ebc: 0.12, eW: 0 }, 0.18], [T1 + 0.62, { eb: 0.86 }, 0.2], [T1 + 1.0, { eb: 0, bx: 0 }, 0.36, 'in2']];
  const live = (P, s, S) => { S.eRow = s > T0 - 0.34 && s < T1 + 0.3 ? g.y - 0.8 : null; };
  const line = (x, y) => { const x0 = 316 + bx, y0 = 292, x1 = g.x - (x0 - g.x) * 0.22, y1 = g.y + (g.y - y0) * 0.22, dx = x1 - x0, dy = (y1 - y0) / 0.36, L = dx * dx + dy * dy, px = x - x0, py = (y - y0) / 0.36, u = clamp((px * dx + py * dy) / L, 0, 1); return Math.hypot(px - dx * u, py - dy * u); };
  return { K, live, end: 0.5, hv: (x, y, z) => { const d = line(x, y); return Math.max(d > 74 ? 0 : 30 * Math.exp(-Math.pow((d - 14) / 26, 2)) * harJolt(z, T0 + 0.0012 * d, 0.46), 30 * Math.exp(-Math.pow(Math.hypot(x - g.x, (y - g.y) / 0.36) / 40, 2)) * harJolt(z, T1, 0.42)); } };
};
// DREAM HARES. They jump out of the fur of its shoulder and run through whoever they're for
const HAR_OUT = [352, 292, 58];
HAR_KEYS.harDream = (hr, v, a) => { const T = hr.T, n = T.length, K = [[0.5, { br: 1.4, hh: 58 }, 0.4]]; void v; void a; T.forEach((e, i) => K.push([e - HAR_DASH - 0.1, { ro: i & 1 ? -0.07 : -0.1, hh: 59, br: 1.6, Ch: 14 * (i & 1), Dh: 14 * (1 - (i & 1)) }, 0.14], [e - HAR_DASH + 0.02, { ro: 0.03, hh: 52, br: 0.3, Ch: 0, Dh: 0 }, 0.1, 'in'])); K.push([T[n - 1], { br: 0, ro: 0, hh: 54 }, 0.3]); return { K, end: 0.6 }; };
// where the i-th of them is: { x, y, up, u its stride, n how far it's come apart }, or null
function harRunAt(hr, i, z) { const T = hr.T[i], s = z - T, k = 1 + s / HAR_DASH; if (k < 0 || s > 0.62) return null; const g = harWho(hr, i), [x0, y0, h0] = HAR_OUT, y1 = Math.min(g.y - 1, g.y - 1), e = Math.min(1, k), x = lerp(x0, g.x + 2, k), y = k < 1 ? lerp(y0, y1, smooth(Math.min(1, k * 1.25))) : y1, q = Math.min(1, k / 0.42), up = h0 * (1 - q * q) + 16 * harHop(q) * (1 - q); void e; return { x, y, up, u: k < 0.3 ? 0.98 : 0.98 + (k - 0.3) * 1.75, n: s < 0.02 ? 0 : 1 + s / 0.62 * 4, g }; }
// TURNS OVER. The hill leans back, comes over, and where it comes down it pushes the whole flat in front of it over you
HAR_KEYS.harRoll = (hr, v, a) => {
  const T = hr.T[0], W = hr.who.map((h, i) => harWho(hr, i)); void v; void a; const at = (x, y) => { let s = 0, w = 0; for (const g of W) { const k = 1 / (Math.pow((y - g.y) / 14, 4) + 0.02); s += k * (T - 0.06 + (g.x - x) / 560); w += k; } return s / w; };
  const up = (n, f, h, s) => harRel(n, f, h, s, 0.8, 1), K = [[T - 0.62, { ro: -0.42, hh: 70, br: 2, bx: 14, hy: 0.0, Ch: 10 }, T - 0.72], [T - 0.36, { ro: -0.46, hh: 72, bx: 16 }, 0.24], [T - 0.12, Object.assign({ ro: 0.98, hh: 58, br: -0.4, bx: -26, hp: 0.4, tl: 0.6, eb: 0.06 }, up('A', 66, -50, 30), up('B', 62, -40, -12), up('C', 42, -62, 32), up('D', 38, -62, -18)), 0.24, 'in'], [T, { ro: 1.12, hh: 47, bx: -34, eb: 0.16 }, 0.12, 'out'], [T + 0.24, { ro: 0.98, hh: 54, eb: 0.04 }, 0.2], [T + 0.42, { hh: 51 }, 0.18], [T + 1.0, { ro: 0.95, hh: 52, bx: -28, eb: 0, br: 1 }, 0.5]];
  return { K, end: 1.0, at, hv: (x, y, z) => (x > 352 ? 0 : 42 * harJolt(z, at(x, y), 0.56) * clamp((366 - x) / 60, 0, 1) * (0.86 + 0.28 * hash2(Math.round(x), Math.round(y), 31))) };
};
// ================================================================ when: what flies, what shakes. The sounds of each are in ar-hare-hooks.js
//   HAR_FX[id](P, M, X, V, a): P(sound, seconds, o, k) · M a.sf.hr · X clbDo · times from X.T0
const HAR_FX = {
  harBreath(P, M, X) {
    const T = M.T, z0 = T[0] - 0.5; P('harInS', 0.12, { L: z0 - 0.2 }); P('harOutS', z0 + 0.04, { L: T[T.length - 1] - z0 + 0.3 });
    // the salt runs toward its nose while it breathes in
    for (let i = 0; i < 9; i++) X.at('in' + i, X.T0 + 0.2 + (z0 - 0.45) * i / 9, Q => { const h = k => hash2(i, k, 4601), y = 262 + 76 * h(1), x = 200 + 70 * h(2); a5Streak(Q, Q + 0.42 + 0.1 * h(3), t => { const u = Math.pow(clamp((t - Q) / (0.42 + 0.1 * h(3)), 0, 1), 1.7); return [lerp(x, 284, u), lerp(y, 318, u) - 8 * Math.sin(Math.PI * u)]; }, { len: 0.13, w: 1.4, T: ['#3e5588', '#7690bf', '#d2e0f2'], y: 318, seed: 4610 + i }); });
    const K = M.K, at = K && K.at; if (at) for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = 306 - 44 * i + 9 * hash2(i, j, 4602), y = 246 + 15 * j + 6 * hash2(i, j, 4603); X.at('pf' + j + '_' + i, X.T0 + at(x, y) + 0.05, Q => { if (hash2(i, j, 4605) > 0.25) harPuff(x, y, Q, { n: Math.floor(3.6 * harGk(y) * hash2(i, j, 4604)), vx: -92, vy: -13 * harGk(y), life: 0.72 }); }); }
    T.forEach((e, i) => X.hit(i, (b, x, y, o) => { X.shake(b.L, o ? 1.4 : 3, 0.2); harGrit(x + 10, b.tgt ? b.tgt.y : 289, b.L, 12, { vx: -110, seed: 4620 + i }); P('harCrashS', e, { g: 0.62, k: 1.1 - 0.05 * i }, i); }));
  },
  harKick(P, M, X) {
    M.T.forEach((e, i) => {
      const k = harKickAt(i), go = e - HAR_RUN; P('harThumpS', k - 0.02, { g: 0.7 }, i); X.at('tw' + i, X.T0 + k, Q => { X.shake(Q, 3.4, 0.22); harPuff(HAR_FOOT[0] + 40, 328, Q, { n: 3, vx: -40, life: 0.8 }); harGrit(HAR_FOOT[0] + 74 * i, HAR_FOOT[1] - 2, Q, 14, { w: 50, seed: 4630 + i }); });
      P('harRunS', go, { L: HAR_RUN }, i); for (let j = 1; j < 7; j++) X.at('rn' + i + '_' + j, X.T0 + go + HAR_RUN * j / 7, Q => { const b = harHump(M, i, go + HAR_RUN * j / 7); if (b) { harPuff(b.x + 14, b.y + 2, Q, { n: 1 + (j & 1), vx: 40, vy: -10, life: 0.5, flip: true }); harGrit(b.x, b.y, Q, 6, { w: 30, sp: 90, seed: 4640 + i * 9 + j }); } });
      X.hit(i, (b, x, y, o) => { const g = b.tgt; X.shake(b.L, o ? 3 : 7, 0.28); if (g) { harBurst(x, g.y, b.L, 7, { up: 200, sp: 78, k: 6, seed: 50 + i }); harPuff(x - 16, g.y + 2, b.L + 0.02, { n: 4, vx: -60, vy: -30 }); harPuff(x + 20, g.y - 3, b.L + 0.03, { n: 3, vx: 50, vy: -26, flip: true }); } P('harCrashS', e, { g: 1 }, i); });
    });
  },
  harFlop(P, M, X) {
    const [T0, T1] = M.T; P('harEarS', 0.12, { L: T0 - 0.7 }); P('harFallS', T0 - 0.3, { L: 0.28 }); X.hit(0, (b, x, y, o) => { X.shake(b.L, o ? 3 : 6.5, 0.26); const g = b.tgt; if (g) for (let i = 0; i < 6; i++) { const u = i / 5, px = lerp(306, g.x - 24, u), py = lerp(292, g.y, u); if (i < 2) harPuff(px + 5, py + 8, b.L + 0.02 * i, { n: 0, vx: 16, vy: -12, life: 0.6, row: py - 8 }); harPuff(px - 5, py - 7, b.L + 0.02 * i, { n: i > 4 ? 0 : 1 + (i & 1), vx: -34, vy: -22, life: 0.7, flip: true, row: py - 14 }); harGrit(px, py, b.L, 4, { w: 22, seed: 4660 + i }); } P('harSlapS', T0, {}); });
    P('harPullS', T1 - 0.1, {}); X.hit(1, (b, x, y, o) => { X.shake(b.L, o ? 2 : 4, 0.2); const g = b.tgt; if (g) { harPuff(x - 6, g.y + 1, b.L, { n: 3, vx: 30, vy: -46, life: 0.7 }); harGrit(x, g.y, b.L, 14, { sp: 220, fan: 70, seed: 4670 }); } });
  },
  harDream(P, M, X, V) {
    const v = V.of(X.av && X.av.u ? X.av.u : M.u) || harV(); void v; M.T.forEach((e, i) => {
      const go = e - HAR_DASH; P('harLeapS', go - 0.02, { k: 1 + 0.06 * (i % 3) }, i); X.at('go' + i, X.T0 + go, Q => { harPuff(HAR_OUT[0] - 6, HAR_OUT[1] - HAR_OUT[2] + 16, Q, { n: 2, vx: -50, vy: -6, life: 0.55, row: HAR_OUT[1] + 14 }); harRunProp(M, i, Q - go); }); P('harPatS', go + 0.24, { L: 0.36 }, i);
      for (let j = 0; j < 3; j++) X.at('st' + i + '_' + j, X.T0 + go + 0.26 + 0.16 * j, Q => { const r = harRunAt(M, i, go + 0.26 + 0.16 * j); if (r && r.n < 2) harPuff(r.x + 16, r.y + 1, Q, { n: 0, vx: 26, vy: -8, life: 0.42, flip: true }); });
      X.hit(i, (b, x, y, o) => { X.shake(b.L, o ? 1.2 : 3, 0.18); harGrit(x - 6, b.tgt ? b.tgt.y - 12 : 280, b.L, 16, { a: 180, fan: 80, sp: 190, g: 260, seed: 4680 + i }); P('harBreakS', e, {}, i); });
    });
  },
  harRoll(P, M, X) {
    const T = M.T[0], at = M.K && M.K.at; P('harLeanS', 0.2, { L: T - 0.6 }); P('harOverS', T - 0.34, { L: 0.3 }); X.at('dn', X.T0 + T - 0.1, Q => { X.shake(Q, 10, 0.55); for (let i = 0; i < 9; i++) harPuff(322 + 33 * i + 9 * hash2(i, 1, 4711), 316 + 9 * hash2(i, 2, 4711), Q + 0.05 * hash2(i, 3, 4711), { n: [2, 4, 3, 5, 3, 4, 2, 5, 3][i], vx: -60 + 14 * i, vy: -20, life: 0.8 + 0.35 * hash2(i, 4, 4711), flip: i > 5 }); }); P('harSlamS', T - 0.1, {});
    if (at) for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const x = 336 - 46 * i + 9 * hash2(i, j, 4702), y = 240 + 16 * j + 6 * hash2(i, j, 4703); X.at('pf' + j + '_' + i, X.T0 + at(x, y) + 0.03, Q => { if (hash2(i, j, 4708) > 0.3) harPuff(x, y, Q, { n: 1 + Math.floor(4 * harGk(y) * hash2(i, j, 4704)), vx: -120, vy: -26 * harGk(y), life: 0.7 + 0.3 * hash2(i, j, 4709) }); if ((i * 3 + j) % 4 === 0) harChunk(x, y, Q, { vx: -90 - 60 * hash2(i, j, 4705), vz: 160 + 90 * hash2(i, j, 4706), k: Math.floor(7 * harGk(y) * hash2(i, j, 4707)), seed: i * 9 + j }); }); }
    X.hit(0, b => { X.shake(b.L, 6, 0.4); });
  },
};
// one dream hare: a small shadow, and it
function harRunProp(M, i, T0) { const g = harWho(M, i); View.props.push({ F: View.F, t0: T0 + M.T[i] - HAR_DASH, t1: T0 + M.T[i] + 0.64, y: () => Math.min(g.y - 0.6, 400), draw: (q, t) => { const r = harRunAt(M, i, t - T0); if (!r) return; if (r.n < 2) { q.fillStyle = 'rgba(6,10,28,0.5)'; const w = Math.round(17 - r.up * 0.16); q.fillRect(Math.round(r.x - w), Math.round(r.y) - 1, w * 2, 3); q.fillRect(Math.round(r.x - w + 3), Math.round(r.y) + 2, w * 2 - 6, 1); } harSmallAt(q, r.x, r.y, r.u, r.n, r.up); } }); }
if (typeof ART !== 'undefined' && ART.arHare) ART.arHare.actFx = function (V, a, t, due, dir) { const M = a.sf && a.sf.hr; if (!M || !HAR_FX[M.id]) return; const X = clbDo(V, a, t, due, dir), P = (n, s, o, k = 0) => X.at(n + k, X.T0 + s, () => { if (typeof SOUNDS !== 'undefined' && SOUNDS[n]) Sfx.play(n, 0, o); }); harNow(V.of(a.actor), t); HAR_FX[M.id](P, M, X, V, a); };
// its ear: what's made it move (js/foes/ar-hare.js moves it)
function harHear(v, e) {
  if (e.type === 'hrEar') { const up = e.n > e.was; if (up && e.who) harNoise(v, e.who, e.t); if (SOUNDS.harEarUpS) Sfx.play(up ? 'harEarUpS' : 'harEarDnS', up ? 0.16 : 0.05, { n: e.n, m: harMax(v.u) }); }
  if (e.type === 'hrWake' && SOUNDS.harWakeS) Sfx.play('harWakeS', 0.02, {}); if (e.type === 'hrSleep' && SOUNDS.harSleepS) Sfx.play('harSleepS', 0.05, {});
}
