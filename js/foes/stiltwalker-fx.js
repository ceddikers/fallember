'use strict';
// THE STILT WALKER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: stiltwalker-moves.js; body: stiltwalker.js).
//
// What's theirs: hot iron and wet cloth. Every shoe that comes down hisses and leaves its own print burnt into the ground; the wraps
// steam the whole time; and the swing of a shoe is one long band of melted light behind it.

const STF_HOT = ['#fff0b0', '#ffa030', '#e0500c', '#8a1c06'], STF_STEAM = ['#f4e8e0', '#ccb2a8', '#94766e'], STF_PUFF = ['#a8948c', '#7c6862', '#544644'], STF_WOOD = ['#100a07', '#553a24', '#a87c4c', '#f8dca8'], STF_SMOKE = ['#5c4644', '#3c2c2e', '#22181c'], STF_WIND = ['#fff0e0', '#d8a890', '#80504a'];

// ---------------------------------------------------------------- where they are
const stwAt = (v, q) => ({ x: v.x + View.dirOf(v.u) * ((v.stwP ? v.stwP.fl : 1) > 0.5 ? 1 : -1) * q.x, y: v.y + (v.lift || 0) + q.y });
const stwPt = (v, pick) => (v.stwG ? stwAt(v, pick(v.stwG)) : { x: v.x, y: v.y - 40 });

// ---------------------------------------------------------------- the pieces
// a band of melted light behind something swung. e.P(t): where it is now, or null; e.w how thick; e.hold how long a bit of it lasts
FX_KINDS.stwTrail = (q, e, u, dt, t) => {
  const H = e.h || (e.h = []), p = e.P(t), K = e.hold || 0.22; if (p && (!H.length || H[H.length - 1].t < t)) H.push({ x: p.x, y: p.y, t }); while (H.length && t - H[0].t > K) H.shift(); if (H.length < 2) return;
  const T = e.T || STF_HOT, pts = []; for (let i = 1; i < H.length; i++) { const a = H[i - 1], b = H[i], z = H[i - 2] || a, c = H[i + 1] || b, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5)); if (Math.hypot(b.x - a.x, b.y - a.y) > 120) { pts.length = 0; continue; } for (let j = 0; j < n; j++) { const k = j / n, k2 = k * k, k3 = k2 * k, f = (A, B, C, D) => 0.5 * (2 * B + (C - A) * k + (2 * A - 5 * B + 4 * C - D) * k2 + (3 * B - A - 3 * C + D) * k3); pts.push([f(z.x, a.x, b.x, c.x), f(z.y, a.y, b.y, c.y), lerp(a.t, b.t, k)]); } }
  for (const [g, C] of [[1, T[3] || T[2]], [0.72, T[2]], [0.46, T[1]], [0.2, T[0]]]) { q.fillStyle = C; for (const [x, y, s] of pts) { const k = 1 - clamp((t - s) / K, 0, 1), r = e.w * Math.pow(k, 0.8) * g; if (r < 0.45) continue; q.fillRect(Math.round(x - r), Math.round(y - r), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 2))); } }
};
// a shoe's print, burnt black into the ground, its rim glowing until it cools
FX_KINDS.stwPrint = (q, e, u, dt) => {
  const hot = 1 - clamp(dt / (1.5 * (e.k || 1)), 0, 1), end = clamp(u * 4 - 3, 0, 1), W = 8 * (e.k || 1), H = 2.6 * (e.k || 1);
  for (let y = -Math.ceil(H); y <= H; y++) for (let x = -Math.ceil(W); x <= W; x++) { const d = Math.hypot(x / W, y / H), n = hash2(x + 20, y + 9, e.seed); if (d > 1 - 0.18 * n || n < end || (Math.abs(x) < 1.2 && y > 0)) continue; A1FX.px(q, e.x + x, e.y + y, d > 0.62 ? (hot > 0.7 ? '#fff0b0' : hot > 0.4 ? '#ffa030' : hot > 0.1 ? '#a83408' : '#120c0c') : hot > 0.8 ? '#ffa030' : '#0a0708'); }
};
// steam: one soft curl going up off the cloth, thinning as it goes
FX_KINDS.stwCurl = (q, e, u, dt) => {
  const n = e.n, head = Math.min(n, dt * 46), tail = Math.max(0, (u - 0.45) / 0.55) * n; for (let i = Math.floor(tail); i < head; i++) { const k = i / n, a = 0.5 + 5 * k, x = e.x + Math.sin(i * 0.19 + e.seed + dt * 2.4) * a + e.dx * k + (i - head) * 0.05, y = e.y - i, w = k < 0.5 ? 2 : 1; if (k > 0.6 && (i + e.seed) % 3 === 0) continue; q.globalAlpha = (1 - u * 0.6) * (k < 0.15 ? 0.5 : k < 0.6 ? 0.75 : 0.5); q.fillStyle = STF_STEAM[k < 0.2 ? 1 : k < 0.5 ? 0 : k < 0.78 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(y), w, 1); } q.globalAlpha = 1;
};
// a burst of it, where something hot meets something wet
FX_KINDS.stwPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + (e.dx || 0) * k, e.y + (e.dy || -16) * k, e.r * (0.6 + 0.7 * k), smooth(clamp(u * 1.25 - 0.25, 0, 1)) * 0.98, e.T || STF_PUFF, e.seed, dt); };
// the glow of the shoes on the ground under them
FX_KINDS.stwGlow = (q, e, u, dt, t) => {
  const v = e.v, G = v.stwG; if (!G || v.alpha <= 0.2 || !v.p) return; const L = []; if (G.n > 1) L.push(G.A.F); if (G.n > 0) L.push(G.B.F); if (G.iron) L.push(G.iron);
  for (const f of L) { const c = stwAt(v, f), h = Math.max(0, v.y - c.y - 3), k = clamp(1 - h / 46, 0, 1) * (v.alpha == null ? 1 : v.alpha) * (0.9 + 0.1 * Math.sin(t * 7 + f.x)); if (k < 0.1) continue; const W = 17 + h * 0.2, H = 5 + h * 0.06; for (let y = -Math.ceil(H); y <= H; y++) for (let x = -Math.ceil(W); x <= W; x++) { const d = Math.hypot(x / W, y / H), X = Math.round(c.x) + x, Y = Math.round(v.u.y + (v.y - v.u.y)) + 1 + y; if (d > 1 || (d > 0.6 && (X + Y) & 1)) continue; q.globalAlpha = (d < 0.4 ? 0.34 : d < 0.7 ? 0.22 : 0.14) * k; q.fillStyle = d < 0.4 ? '#ffb040' : '#e0500c'; q.fillRect(X, Y, 1, 1); } } q.globalAlpha = 1;
};
// the shadow of whatever is about to come down
FX_KINDS.stwShade = (q, e, u, dt, t) => { const p = e.P(t); if (!p || p.k <= 0) return; const W = p.w, H = Math.max(2, W * 0.24); for (let y = -Math.ceil(H); y <= H; y++) { const hw = W * Math.sqrt(Math.max(0, 1 - (y / H) ** 2)); for (let x = -Math.round(hw); x <= hw; x++) { const X = Math.round(p.x + x), Y = Math.round(p.y + y), d = Math.hypot(x / W, y / H); if (d > p.k && (X + Y) & 1) continue; q.globalAlpha = 0.5 + 0.4 * p.k; q.fillStyle = '#050307'; q.fillRect(X, Y, 1, 1); } } q.globalAlpha = 1; };
// the rake's furrows: three lines dragged open in the ground, the coals under it showing
FX_KINDS.stwFurrow = (q, e, u, dt) => { const k = smooth(clamp(dt / e.D, 0, 1)), cool = clamp((dt - 1.1) / 1.6, 0, 1), end = clamp(u * 4 - 3, 0, 1); for (const [j, o] of [[-3, 3], [0, 0], [3, 4]]) { const x0 = e.x0 + o, L = (e.x1 - e.x0) * k; for (let i = 0; i < Math.abs(L); i++) { const s = Math.sign(L), n = hash2(i, j + 7, e.seed), X = x0 + s * i, Y = e.y + j * 0.9 + Math.sin(i * 0.4 + j) * 0.6; if (n < end) continue; const h = 1 - cool - n * 0.3; A1FX.px(q, X, Y, h > 0.6 ? '#fff0b0' : h > 0.35 ? '#ffa030' : h > 0.05 ? '#c84008' : '#140c0c'); A1FX.px(q, X, Y + 1, h > 0.5 ? '#e0500c' : '#0a0708'); } } };
// the ground opening in a line from the rake to somebody: it glows before it goes up
FX_KINDS.stwSeam = (q, e, u, dt) => {
  if (!e.S) { e.S = []; const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), n = Math.max(4, Math.round(L / 7)); for (let i = 0; i <= n; i++) { const k = i / n, w = i && i < n ? 1 : 0; e.S.push([lerp(e.x0, e.x1, k) + w * (hash2(i, 1, e.seed) - 0.5) * 5, lerp(e.y0, e.y1, k) + w * (hash2(i, 2, e.seed) - 0.5) * 7]); } }
  const f = smooth(clamp(dt / e.D, 0, 1)), n = e.S.length - 1, cool = clamp((dt - e.D) / 1.5, 0, 1), end = clamp(u * 3 - 2, 0, 1); for (let i = 0; i < n; i++) { const k = i / n; if (k > f) break; const [a, b] = [e.S[i], e.S[i + 1]], m = Math.min(1, (f - k) * n), h = 1 - cool - (1 - k) * 0.25, hw = k > f - 0.2 ? 1 : 0; if (hash2(i, 5, e.seed) < end) continue; const X = lerp(a[0], b[0], m), Y = lerp(a[1], b[1], m); A1FX.ln(q, a[0], a[1] + 1, X, Y + 1, '#0a0708', 1, 3); A1FX.ln(q, a[0], a[1], X, Y, h > 0.45 ? '#e0500c' : h > 0.1 ? '#8a1c06' : '#140c0c', 1, h > 0.3 ? 2 : 1); if (h > 0.5 || hw) A1FX.ln(q, a[0], a[1], X, Y, hw ? '#fff0b0' : '#ffa030', 1, 1); }
};
// and goes up: a low wide sheet of coals' heat out of the ground, one body, and gone
FX_KINDS.stwSheet = (q, e, u, dt, t) => {
  const up = easeOut(clamp(dt / 0.13, 0, 1)), dn = smooth(clamp((dt - 0.3) / (e.life - 0.3), 0, 1)), S = [], n = 7; for (let i = 0; i < n; i++) { const z = (i / (n - 1) - 0.5) * 2, w = Math.sqrt(1 - z * z * 0.82), H = e.h * w * up * (1 - 0.45 * dn) * (0.86 + 0.14 * Math.sin(i * 2.1 + t * 19)); for (let j = 0; j < 5; j++) { const k = j / 4; S.push([e.x + z * e.w * (1 + 0.12 * k) + Math.sin(k * 4 + i + t * 12) * 1.6, e.y - 3 - H * k, (8.4 - 4 * k) * (1 - 0.4 * dn), 1.28 - 0.5 * k - 0.5 * dn]); } }
  bzBlaze(q, S, { t, lick: 15, seed: e.seed, cut: smooth(clamp((dt - 0.28) / (e.life - 0.28), 0, 1)) * 0.92, big: true });
};
// a lump of hot iron coming down on somebody: its rim thrown out flat, a ring of bright teeth, the light going up through it
FX_KINDS.stwStamp = (q, e, u, dt, t) => {
  const k = easeOut(u), a = 1 - clamp(u * 1.7 - 0.7, 0, 1), R = e.r; A1FX.band(q, e.x, e.y, R * (0.35 + 1.1 * k), Math.max(1.5, R * 0.34 * (1 - u)), 0, 360, 0.34, a, ['#ffffff', '#fff0b0', '#ffa030'], clamp(u * 1.8 - 0.8, 0, 1), e.seed);
  for (let i = 0; i < 13; i++) { const an = (i + 0.5 * hash2(i, 2, e.seed)) / 13 * 360, c = Math.cos(an * D2R), s = Math.sin(an * D2R) * 0.5, r0 = R * (0.3 + 1.05 * k), L = R * (0.35 + 0.65 * hash2(i, 1, e.seed)) * (1 - u); if (L < 2) continue; A1FX.shard(q, e.x + c * r0, e.y + s * r0 - 5 * k, Math.atan2(s, c) / D2R, L, 2.6 * (1 - u), ['#ffffff', '#ffd060', '#e0500c'], a); }
};
// three hot scratches where the rake's teeth went through
FX_KINDS.stwClaw = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.07, 0, 1)), b = smooth(clamp((u - 0.35) / 0.65, 0, 1)); for (let i = -1; i <= 1; i++) { const c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R), x = e.x - s * i * 6, y = e.y + c * i * 6, L = e.L * (1 - 0.14 * Math.abs(i)); for (let j = 0; j < L; j++) { const k = j / L; if (k > g || k < b) continue; const w = 2.4 * Math.sin(Math.PI * Math.min(1, k + 0.08)) * (1 - 0.5 * b), bend = Math.sin(k * Math.PI) * 4, X = x + c * (j - L / 2) - s * bend, Y = y + s * (j - L / 2) + c * bend; q.fillStyle = k > g - 0.2 ? '#ffffff' : b > 0.3 ? '#e0500c' : w > 1.4 ? '#fff0b0' : '#ffa030'; q.fillRect(Math.round(X - w / 2), Math.round(Y - w / 2), Math.max(1, Math.round(w)), Math.max(1, Math.round(w))); } } };
// wind off somebody going round a stilt: long flat strokes on the same ring as they are. e.P(t): the turn they're at, degrees, or null
FX_KINDS.stwWhirl = (q, e, u, dt, t) => {
  const p = e.P(t); if (!p || p.k < 0.1) return; for (const [r0, L, y0, w0] of [[e.r, 150, 0, 3.4], [e.r * 0.8, 95, 12, 1.8]]) for (let j = 0; j < L; j++) {
    const k = j / L, a = (p.an - 8 - j) * D2R, d = Math.sin(a); if ((d >= 0) !== e.front) continue; const w = w0 * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1)); if (w < 0.5) continue;
    A1FX.al(q, 0.75 * (1 - k * 0.7) * p.k); q.fillStyle = STF_WIND[k < 0.12 ? 0 : k < 0.5 ? 1 : 2]; q.fillRect(Math.round(e.x + e.dir * Math.cos(a) * r0), Math.round(e.y + d * r0 * 0.36 + y0 + Math.cos(a) * 8 - w / 2), 2, Math.max(1, Math.round(w))); }
  q.globalAlpha = 1;
};
// the stab: a long pale splinter of light straight through
FX_KINDS.stwJab = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.06, 0, 1)), b = smooth(u), c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R); for (let j = 0; j < e.L; j++) { const k = j / e.L; if (k > g || k < b * 0.95) continue; const w = 4.5 * Math.pow(Math.sin(Math.PI * k), 0.7) * (1 - b) + 0.6; for (let i = -Math.round(w); i <= w; i++) { q.fillStyle = Math.abs(i) < w * 0.35 ? '#ffffff' : Math.abs(i) < w * 0.7 ? '#f8dca8' : '#a87c4c'; q.fillRect(Math.round(e.x + c * j - s * i), Math.round(e.y + s * j + c * i), 1, 1); } } };
// the shoe's mark, left on whoever it hit for a moment: red, then out
FX_KINDS.stwBrand = (q, e, u, dt) => { const a = 1 - clamp(u * 1.6 - 0.6, 0, 1), C = u < 0.15 ? '#ffffff' : u < 0.35 ? '#fff0b0' : u < 0.65 ? '#ffa030' : '#e0500c'; A1FX.al(q, a); q.fillStyle = C; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y * 1.05); if (d > 8 || d < 4.2 || (y > 2 && Math.abs(x) < 3.4)) continue; if (d > 5.6 && d < 6.6 && (Math.round(Math.atan2(y, x) * 4)) % 2 === 0) continue; q.fillRect(Math.round(e.x + x), Math.round(e.y + y - 3 * u), 1, 1); } q.globalAlpha = 1; };

// ---------------------------------------------------------------- pieces of a stilt, lying about for the rest of the fight
const STW_BITS = {};
function stwBit(kind) {
  if (STW_BITS[kind]) return STW_BITS[kind]; const st = STW_BITS[kind] = {}; castRamps(STWK); const R = STWK.R, u = castAt({ x: 0, y: 0 }, 0); prBegin(-24, -22, 62, 26);
  if (kind === 'top') stwSpear({ x: 0, y: 0 }, 0, R);
  else { prPart(); prCap(u(0), u(32), 2, 1.9, R.wood); prLine(u(6, -1), u(31, -0.9), R.wood.h, true); prPart(); prNoRim(); for (const [j, k] of [[-1.6, 5], [-0.4, 2.4], [0.7, 6.5], [1.7, 1.5]]) prLine(u(31, j), u(32 + k, j * 0.8), R.split[j > 0 ? 'h' : 'l']); prPart(); prChain([u(13), u(18), u(25)], [2.8, 3.2, 2.4], R.wrap); for (let k = 13; k < 25; k += 3.6) prLine(u(k, -3.4), u(k + 2.6, 3.4), R.wrap.d, true); const q = ntCurve(u(24, 2), 70, 5, 3, 0.8, 0.3, 1); prPart(); prChain(q, [1.2, 1.1, 1, 0.8, 0.5], R.wrap); stwShoe(u, R, 1); }
  sprKeep(st, true, null, '#ffc098'); return st;
}
// one of them: thrown from A to B (the floor, or a hand), turning, and left there. o.hide(): not now
function stwPiece(V, v, kind, A, B, o) {
  const P = { F: V.F, t0: o.t0, t1: o.t1 || 1e9, kind, y: () => B.y + (o.dy || 0), draw(q, t) {
    const al = v.u.down ? (v.alpha == null ? 1 : v.alpha) : 1; if (al <= 0.02 || (o.hide && o.hide())) return; const st = stwBit(kind), k = clamp((t - o.t0) / o.D, 0, 1), x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k) - (o.up || 0) * 4 * k * (1 - k), an = lerp(o.a0, o.a1, o.ease ? o.ease(k) : k);
    q.save(); q.globalAlpha = al; q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); q.scale(V.dirOf(v.u), 1); q.rotate(an * D2R); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
  } }; (V.props || (V.props = [])).push(P); return P;
}

// ---------------------------------------------------------------- their moves
ART.stilt2.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return;
  const id = a.id, T0 = a.t0, u = a.actor, q = t - T0, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life, col = [255, 150, 70]) => V.lights.push({ x, y, r, col, a: A, t0: T, life });
  const tv = b => V.of(b.tgt || a.target), sd = i => (Math.floor(T0 * 17) + i) & 63, steam = (x, y, T, n, r) => { for (let i = 0; i < n; i++) Fx.kind('stwPuff', { x: x + (hash2(i, 1, sd(2)) - 0.5) * r, y: y - 4 * hash2(i, 2, sd(2)), dx: (i - (n - 1) / 2) * r * 0.5, dy: -16 - 22 * hash2(i, 3, sd(2)), r: r * (0.42 + 0.2 * hash2(i, 4, sd(2))), t0: T + 0.02 * i, life: 0.8 + 0.4 * hash2(i, 5, sd(2)), seed: sd(i + 5) }); };
  const trail = (pick, t0, t1, w, o = {}) => Fx.kind('stwTrail', Object.assign({ P: s => (s >= t0 && s <= t1 && v.stwG ? (g => g && stwAt(v, g))(pick(v.stwG)) : null), t0, life: t1 - t0 + 0.4, w }, o));

  if (id === 'stiltStride' && a.blows[0]) {
    const b = a.blows[0], L = b.L, h = tv(b);
    [0.3, 0.8, 1.26, 1.66, 2].forEach((x, i) => { if (due('cr' + i, T0 + x)) play('stwCreak', T0 + x, { i: [2, 1, 2, 0, 1][i] }); });
    if (h && due('sh', T0 + 1.64)) Fx.kind('stwShade', { P: s => ({ x: h.u.x, y: h.u.y + 2, w: 8 + 11 * smooth(clamp((s - T0 - 1.64) / 0.5, 0, 1)), k: clamp((s - T0 - 1.64) / (L - T0 - 1.64), 0, 1) * clamp((L + 0.5 - s) / 0.2, 0, 1) }), t0: T0 + 1.64, life: L - T0 - 1.14, floor: true });
    if (due('tr', L - 0.22)) { trail(G => G.A.F, L - 0.22, L + 0.02, 6.5, { hold: 0.26 }); play('stwSwing', L - 0.2, { big: 1 }); }
    if (h && live(0) && due('h0', L)) {
      const p = stwPt(v, G => G.A.F), y = h.u.y; play('stwStamp', L); Fx.kind('stwStamp', { x: h.u.x, y: y - 32, r: 27, t0: L, life: 0.36, seed: sd(1) }); Fx.star({ x: h.u.x, y: y - 32, t0: L, size: 13 }); Fx.kind('stwPrint', { x: h.u.x, y: y + 3, k: 1.9, t0: L, life: 7, floor: true, seed: sd(3) }); Fx.kind('krFloorRing', { x: h.u.x, y: y + 2, r: 27, t0: L, life: 0.4, floor: true, seed: 5 });
      Fx.sparks({ x: h.u.x, y: y - 30, dx: dir, dy: -0.7, n: 18, speed: 210, t0: L, tones: STF_HOT }); steam(h.u.x, y - 26, L + 0.03, 6, 17); light(h.u.x, y - 24, 130, L, 0.5, 0.45); shake(L, 5, 0.3, dir);
    }
    if (live(0) && due('gr', L + 0.16)) { play('stwHiss', L + 0.16, { long: 1 }); }
  }
  if (id === 'stiltRake') {
    const fx = u.x + dir * 42, y = u.y + 3; if (due('cr', T0 + 0.12)) play('stwCreak', T0 + 0.12, { i: 2 });
    if (due('fu', T0 + 0.93)) { play('stwDrag', T0 + 0.93); Fx.kind('stwFurrow', { x0: fx + dir * 14, x1: u.x - dir * 2, y, D: 0.37, t0: T0 + 0.93, life: 7, floor: true, seed: sd(1) }); light(fx, y, 80, T0 + 0.95, 0.35, 0.7); Fx.kind('syChips', { x: fx + dir * 4, y: y - 3, fy: y, n: 9, sp: 90, up: 70, dir: -dir, T: STF_HOT.slice(0, 3), t0: T0 + 1.0, life: 1, big: 0.8, seed: sd(4) }); }
    if (due('fl', T0 + 1.32)) { play('stwSwing', T0 + 1.34); trail(G => G.tip, T0 + 1.32, T0 + 1.5, 4.5, { hold: 0.2 }); Fx.sparks({ x: fx, y: y - 8, dx: dir, dy: -0.8, n: 10, speed: 150, t0: T0 + 1.36, tones: STF_HOT }); }
    a.blows.forEach((b, i) => {
      const h = tv(b); if (!h) return; const L = b.L, X = h.u.x, Y = h.u.y, S0 = Math.max(T0 + 1.34, L - 0.52), D = L - 0.14 - S0;
      if (due('se' + i, S0)) { Fx.kind('stwSeam', { x0: i ? fx - dir * 6 : fx, y0: y - 2 + 2 * i, x1: X, y1: Y + 2, D, t0: S0, life: 4.5, floor: true, seed: sd(i + 1) }); play('stwSeam', S0, { d: D }); }
      if (live(i) && due('h' + i, L)) { Fx.kind('stwSheet', { x: X, y: Y + 4, w: 24 + 3 * i, h: 44 + 8 * i, t0: L - 0.03, life: 0.72, seed: sd(i + 2) }); Fx.kind('krFloorRing', { x: X, y: Y + 2, r: 24, t0: L, life: 0.34, floor: true, seed: i + 3 }); Fx.sparks({ x: X, y: Y - 14, dx: 0, dy: -1, n: 14, speed: 190, t0: L, tones: STF_HOT }); play('stwSheet', L - 0.02, { i }); light(X, Y - 24, 120, L, 0.5, 0.5); shake(L, 2.8 + i, 0.2); }
    });
  }
  if (id === 'stiltPole') {
    const S = V.strikeAt(a), bx = S.x + dir * 13, [b, c] = a.blows; if (due('pl', T0 + 1.42)) { play('stwPlant', T0 + 1.42); Fx.kind('stwPrint', { x: bx, y: S.y + 2, k: 1.3, t0: T0 + 1.42, life: 6, floor: true, seed: sd(1) }); steam(bx, S.y - 2, T0 + 1.44, 3, 12); shake(T0 + 1.42, 1.8); }
    if (b && due('wh', T0 + 1.46)) { const P = s => { const p = v.stwP; return p && p.fg > 0.2 ? { an: p.sw, k: p.fg } : null; }; play('stwWhirl', T0 + 1.48); for (const front of [false, true]) Fx.kind('stwWhirl', { x: bx, y: S.y - 62, r: 63, P, dir, front, t0: T0 + 1.46, life: b.L - T0 - 1.16, seed: 1 }); }
    if (b && due('kt', b.L - 0.12)) trail(G => (G.fg > 0.3 ? G.A.foot : null), b.L - 0.12, b.L + 0.1, 4.5, { hold: 0.16, T: ['#ffffff', '#fff0e0', '#d8a890', '#80504a'] });
    if (b && live(0) && due('h0', b.L)) { const h = tv(b), x = h.u.x - dir * 4, y = h.u.y - 32; play('stwKick', b.L); Fx.star({ x, y, t0: b.L, size: 10 }); Fx.kind('krRing', { x, y, r: 19, t0: b.L, life: 0.24, seed: 4 }); Fx.sparks({ x, y, dx: dir, dy: -0.3, n: 12, speed: 180, t0: b.L, tones: STF_WIND }); for (const s of [0, 1]) Fx.dust({ x: h.u.x + dir * 6 * s, y: h.u.y + 2, dir, n: 4, t0: b.L + 0.04 }); shake(b.L, 3.4, 0.2, dir); }
    if (c && due('dr', c.L - 0.4)) play('stwCreak', c.L - 0.4, { i: 3 });
    if (c && due('jt', c.L - 0.03)) { const p = stwPt(v, G => G.tip); Fx.kind('stwJab', { x: lerp(S.x + dir * 26, p.x, 0.2), y: S.y - 76, an: dir > 0 ? 46 : 134, L: 66, t0: c.L - 0.03, life: 0.3 }); play('stwJab', c.L - 0.02); }
    if (c && live(1) && due('h1', c.L)) { const h = tv(c), x = h.u.x - dir * 5, y = h.u.y - 32; Fx.star({ x, y, t0: c.L, size: 11 }); Fx.kind('syChips', { x, y, fy: h.u.y, n: 12, sp: 140, up: 130, dir: -dir, T: STF_WOOD, t0: c.L, life: 1.2, seed: sd(2) }); Fx.sparks({ x, y, dx: dir, dy: 0.2, n: 10, speed: 170, t0: c.L, tones: ['#ffffff', '#f8dca8', '#a87c4c'] }); shake(c.L, 3.6, 0.2, dir); }
  }
  if (id === 'stiltPogo') {
    if (due('up', T0 + 0.32)) { play('stwSpring', T0 + 0.32); Fx.kind('stwPrint', { x: u.x + dir * 3, y: u.y + 2, k: 1.4, t0: T0 + 0.32, life: 6, floor: true, seed: sd(1) }); steam(u.x, u.y - 3, T0 + 0.34, 4, 14); for (const s of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: s, n: 5, t0: T0 + 0.33 }); }
    if (a.blows.length && due('sd', T0 + 0.34)) { const E = a.blows[a.blows.length - 1].L + 0.74; Fx.kind('stwShade', { P: s => { const p = v.stwP; if (!p || p.air < 2) return null; return { x: v.x, y: v.y + 2, w: 12 - p.air * 0.05, k: clamp(1 - p.air / 90, 0.15, 0.9) }; }, t0: T0 + 0.34, life: E - T0 - 0.34, floor: true }); }
    a.blows.forEach((b, i) => {
      const h = tv(b); if (!h) return; if (due('tr' + i, b.L - 0.18)) { trail(G => G.B.F, b.L - 0.18, b.L + 0.01, 5.5, { hold: 0.2 }); play('stwDown', b.L - 0.18, { i }); }
      if (live(i) && due('h' + i, b.L)) { const x = h.u.x, y = h.u.y - 42; play('stwBoing', b.L, { i }); Fx.kind('stwStamp', { x, y: y + 3, r: 18 + 3 * i, t0: b.L, life: 0.3, seed: sd(i) }); Fx.star({ x, y, t0: b.L, size: 9 + i }); Fx.sparks({ x, y, dx: 0, dy: 0.6, n: 12, speed: 170, t0: b.L, tones: STF_HOT }); steam(x, y - 2, b.L + 0.02, 3, 12); light(x, y, 80, b.L, 0.4, 0.3); shake(b.L, 2.6 + 0.8 * i, 0.18); }
    });
  }
  if (id === 'stiltFeet') {
    if (due('yl', T0 + 0.04)) play('stwYell', T0 + 0.04);
    a.blows.forEach((b, i) => {
      const h = tv(b); if (!h) return; if (due('tr' + i, b.L - 0.11)) { trail(G => G.tip, b.L - 0.11, b.L + 0.02, 3.4, { hold: 0.13 }); play('stwSwing', b.L - 0.1, { hi: 1 }); }
      if (live(i) && due('h' + i, b.L)) { const x = h.u.x - dir * 4, y = h.u.y - 27; play('stwClang', b.L, { i }); Fx.kind('stwClaw', { x, y, an: dir > 0 ? 62 - 20 * i : 118 + 20 * i, L: 26 + 5 * i, t0: b.L - 0.02, life: 0.34 }); Fx.star({ x, y, t0: b.L, size: 7 + 2 * i }); Fx.sparks({ x, y, dx: dir, dy: -0.4, n: 8 + 4 * i, speed: 150 + 25 * i, t0: b.L, tones: STF_HOT }); if (i === 2) Fx.kind('krFloorRing', { x: h.u.x, y: h.u.y + 2, r: 20, t0: b.L, life: 0.3, floor: true, seed: 2 }); shake(b.L, 2 + 1.1 * i, 0.15, dir); }
    });
    if (a.done && due('yw', a.lastL + 0.3)) play('stwYow', a.lastL + 0.3);
  }
  if (id === 'stiltShoe' && a.blows[0]) {
    const b = a.blows[0], L = b.L, h = tv(b); if (due('gr', T0 + 0.28)) { play('stwChain', T0 + 0.28); } if (due('tr', T0 + 0.5)) { trail(G => G.iron, T0 + 0.5, T0 + 1.66, 4.6, { hold: 0.19 }); for (let i = 0; i < 4; i++) play('stwWhup', T0 + 0.7 + [0, 0.36, 0.63, 0.86][i], { i }); }
    if (due('t2', L - 0.18)) { trail(G => G.iron, L - 0.18, L + 0.02, 7, { hold: 0.24 }); play('stwSwing', L - 0.17, { big: 1 }); }
    if (h && live(0) && due('h0', L)) { const x = h.u.x - dir * 2, y = h.u.y - 26; play('stwStamp', L, { hi: 1 }); Fx.kind('stwStamp', { x, y, r: 22, t0: L, life: 0.34, seed: sd(1) }); Fx.star({ x, y, t0: L, size: 12 }); Fx.kind('stwBrand', { x, y, t0: L + 0.04, life: 0.7 }); Fx.sparks({ x, y, dx: dir, dy: -0.5, n: 16, speed: 200, t0: L, tones: STF_HOT }); steam(x, y, L + 0.03, 5, 14); light(x, y, 120, L, 0.5, 0.4); shake(L, 4.6, 0.26, dir); }
    if (due('dg', L + 0.5)) play('stwChain', L + 0.55);
  }
};

// ---------------------------------------------------------------- what happens outside their own moves
// a stilt gone in the middle: chips, splinters, a burst of steam; the shoe half topples and stays where it falls; the top half goes
// up in the air and (the first time) comes down in their hand
function stwSnapFx(V, v, left, T, falls) {
  const d = V.dirOf(v.u), G = v.stwG || stwRig(STW_POSES.idle), L = left === 1 ? G.A : G.B, S = stwAt(v, L.F), M = stwAt(v, ntMix(L.F, L.foot, 0.62)), gy = v.u.y, N = v.stwBits || (v.stwBits = []);
  Sfx.play('stwSnap', 0, { last: left === 0 ? 1 : 0 }); Fx.star({ x: M.x, y: M.y, t0: T, size: 12 }); for (const [i, w] of [[0, 10], [1, 4]]) Fx.kind('syChips', { x: M.x, y: M.y, fy: gy, n: 15 - 5 * i, sp: 170 - 40 * i, up: 150 + 60 * i, w, T: STF_WOOD, t0: T, life: 1.6, big: 1.6 - 0.5 * i, seed: 5 + i + left });
  for (let i = 0; i < 5; i++) Fx.kind('stwPuff', { x: M.x, y: M.y, dx: (i - 2) * 11, dy: -14 - 9 * hash2(i, 2, 3), r: 8, t0: T + 0.02 * i, life: 0.9, seed: i + 11 }); V.shake = { t0: T, amp: 4.5, dir: 0, len: 0.28 };
  const an = v.stwP && v.stwP.n > 1.5 && left === 1 ? -112 : -90, hidden = () => v.stwP && v.stwP.ro > 0.5, pc = () => v.stwP && v.stwP.pc > 0.5;
  N.push(stwPiece(V, v, 'low', { x: S.x, y: S.y + 2 }, { x: v.u.x + d * (left === 1 ? 27 : -20), y: gy - (left === 1 ? 2 : 7) }, { t0: T, D: 0.5, a0: an, a1: left === 1 ? -4 : -184, ease: k => k * k, dy: left === 1 ? 6 : -4, hide: left === 1 ? hidden : null }));
  if (left === 1 && !falls) stwPiece(V, v, 'top', M, { x: v.u.x + d * 18, y: gy - 116 }, { t0: T, t1: T + 0.68, D: 0.68, up: 42, a0: -90, a1: 680, dy: 60 });
  else N.push(stwPiece(V, v, 'top', M, { x: v.u.x + d * (left === 1 ? 44 : 34), y: gy - 1 }, { t0: T, D: 0.62, up: 20, a0: -90, a1: left === 1 ? 356 : 545, dy: 4, hide: pc }));
  if (left === 0) { const H = stwAt(v, G.hand); if (!falls) N.push(stwPiece(V, v, 'top', H, { x: v.u.x - d * 66, y: gy + 3 }, { t0: T, D: 0.66, up: 26, a0: 20, a1: 372, dy: 8, hide: pc })); }
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u && stiltIs(u) ? this.of(u) : null, T = e.t; if (!v) return r;
    if (e.type === 'stiltCrack') { const G = v.stwG; if (G) { const L = G.n > 1 ? G.A : G.B, M = stwAt(v, ntMix(L.F, L.foot, 0.6)); Sfx.play('stwCreak', 0.1, { crack: 1 }); Fx.kind('syChips', { x: M.x, y: M.y, fy: u.y, n: 7, sp: 100, up: 90, T: STF_WOOD, t0: T + 0.05, life: 1.2, seed: 9 }); } }
    if (e.type === 'stiltBreak') { v.stwBrk = { t0: T, n: e.left }; stwSnapFx(this, v, e.left, T); this.num(u, null, 0, e.left ? 'STILT BROKEN' : 'BROUGHT DOWN', 'weak', T + 0.1); if (e.dmg) this.num(u, null, 0, e.dmg, 'counter', T + 0.44); v.stwLand = e.left ? T + 0.54 : T + 0.42; v.stwLandN = e.left; }
    if (e.type === 'stiltHot') { Sfx.play('stwHiss', 0, {}); if (e.dmg) this.num(u, null, 0, e.dmg, 'counter', T + 0.05); for (const s of [1, -1]) Fx.kind('stwPuff', { x: u.x + s * 8, y: u.y - 3, dx: s * 8, dy: -18, r: 6, t0: T, life: 0.7, seed: s + 4 }); }
    if (e.type === 'stiltWade') { Sfx.play('stwCreak', 0, { i: 1 }); }
    return r;
  };
  // all the time: steam off the cloth, a hiss and a print under every shoe that comes down, a small sizzle under a bare foot
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (!this.F) return r;
    for (const u of this.F.units) if (u.kind === 'stiltwalker') {
      const v = this.of(u); if (!v || !v.p || !v.stwG) continue; if (!v.stwGlow || !Fx.list.includes(v.stwGlow)) v.stwGlow = Fx.kind('stwGlow', { v, t0: t, life: 1e6, floor: true });
      if (v.stwLand && t >= v.stwLand) { const n = v.stwLandN; v.stwLand = 0; Sfx.play(n ? 'stwPlant' : 'stwThud', 0); for (const s of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: s, n: n ? 4 : 8, t0: t }); if (!n) { Fx.kind('krFloorRing', { x: u.x, y: u.y + 1, r: 20, t0: t, life: 0.32, floor: true, seed: 3 }); this.shake = { t0: t, amp: 3.2, dir: 0, len: 0.2 }; for (let i = 0; i < 4; i++) Fx.kind('stwPuff', { x: u.x, y: u.y - 4, dx: (i - 1.5) * 16, dy: -14, r: 8, t0: t + 0.25 + 0.03 * i, life: 0.8, seed: i + 2 }); } }
      if (u.down) continue; const G = v.stwG, H = v.stwH || (v.stwH = { A: 0, B: 0, pA: 0, pB: 0, n: G.n });
      for (const k of ['A', 'B']) {
        const on = G.n > (k === 'A' ? 1 : 0), f = on ? G[k].F : G[k].foot, h = -f.y - 3; if (H.n === G.n && H['p' + k] > 3.2 && h <= 1.6 && h > -4 && G.fg < 0.1 && (on || G.n === 0)) {
          const p = stwAt(v, f), big = v.stwP.go > 0.5 || H['p' + k] > 24; H['p' + k] = 0; if (on) { Sfx.play('stwStep', 0, { soft: big ? 0 : 1 }); Fx.kind('stwPrint', { x: p.x, y: v.y + 2, t0: t, life: big ? 6 : 3.5, floor: true, seed: Math.floor(t * 9) & 63 }); Fx.kind('stwPuff', { x: p.x, y: v.y - 3, dx: 5, dy: -15, r: big ? 7 : 4.5, t0: t, life: 0.7, seed: Math.floor(t * 7) & 63 }); if (big) { Fx.kind('stwPuff', { x: p.x, y: v.y - 3, dx: -8, dy: -11, r: 6, t0: t + 0.03, life: 0.65, seed: Math.floor(t * 5) & 63 }); this.shake = { t0: t, amp: 1.6, dir: 0, len: 0.12 }; } }
          else { Sfx.play('stwPat', 0, { soft: big ? 0 : 1 }); if (big || Math.floor(t * 3) % 3 === 0) Fx.kind('stwPuff', { x: p.x, y: v.y - 1, dx: 2, dy: -9, r: 3.4, t0: t, life: 0.5, seed: Math.floor(t * 7) & 63 }); }
        } H[k] = h; H['p' + k] = Math.max(H['p' + k], h);
      } H.n = G.n;
      if (t > (v.stwSteam || 0) && v.alpha > 0.6) { v.stwSteam = t + (G.n > 1 ? 0.2 : 0.34); const n = (v.stwSN = (v.stwSN || 0) + 1), L = G.n > 1 && n & 1 ? G.A : G.B; if (G.n && G.fg < 0.3) { const p = stwAt(v, ntMix(L.F, L.foot, 0.3 + 0.6 * hash2(n, 1, 3))); Fx.kind('stwCurl', { x: p.x + (hash2(n, 2, 3) - 0.5) * 5, y: p.y, dx: 8 * (hash2(n, 3, 3) - 0.3), n: 20 + Math.round(16 * hash2(n, 4, 3)), t0: t, life: 1.3, seed: n % 40 }); } }
    } return r;
  };
}

// ---------------------------------------------------------------- their entrance and their fall
// Smoke off the hill. Two thin lines in it, going up further than they should. Then a step, and a step, and there's somebody on top.
ARRIVE.stiltwalker = {
  len: 3.5, keys: [[0, 'stWalk', 0], [2.35, 'stWalk', 0], [2.7, 'stBack', 0.35], [2.95, 'stLean', 0.2], [3.2, 'stLean', 0], [3.45, 'idle', 0.25]],
  at(v, s, p) { p.adv = 0; const k = 0.5 * smooth(clamp(s / 1.2, 0, 1)) + 0.5 * smooth(clamp((s - 1.28) / 1.12, 0, 1)), d = -View.dirOf(v.u); return { dx: d * 120 * (1 - k), dy: 0, alpha: smooth(clamp((s - 0.1) / 0.5, 0, 1)) }; },
  cues: [
    [0.0, (V, v, t) => {
      Sfx.play('stwSmoke'); const d = -V.dirOf(v.u); for (let i = 0; i < 40; i++) { const H = j => hash2(i, j, 8), k = i / 39; Fx.kind('stwBank', { x: v.u.x + d * (30 + 230 * k), y: v.u.y - 70 - 56 * H(2) * smooth(clamp(k * 3, 0.25, 1)), dx: -d * (14 + 26 * H(3)), dy: -9 * H(4), r: 15 + 12 * smooth(clamp(k * 3, 0, 1)) * (0.6 + 0.4 * H(5)), t0: t - 0.25, life: 2.3 + 0.9 * H(6), seed: i + 2 }); }
    }],
    [0.9, () => Sfx.play('stwCreak')], [2.1, () => Sfx.play('stwCreak', 0, { i: 1 })], [2.95, () => Sfx.play('stwHm')]],
};
FX_KINDS.stwBank = (q, e, u, dt) => { const k = u; krCloud(q, e.x + e.dx * k, e.y + e.dy * k, e.r * (0.5 + 0.5 * smooth(clamp(u * 4, 0, 1)) + 0.15 * k), clamp(u * 1.7 - 0.7, 0, 1), STF_SMOKE, e.seed, dt); };
// Sat on the hot ground they pick up two pieces of a stilt and hold them together. They look at it. They let go of one, and it
// falls off. They put both down, and sit there.
FALL.stiltwalker = {
  len: 4.3, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.6, 'flKneel', 0.3, 'in'], [1.1, 'flKneel', 0], [1.4, 'flPick', 0.26], [1.6, 'flPick', 0], [1.82, 'flTry', 0.22], [2.4, 'flTry', 0], [2.56, 'flApart', 0.14, 'in'], [2.95, 'flApart', 0], [3.25, 'flDrop', 0.28, 'in'], [3.45, 'flDrop', 0], [3.95, 'flSit', 0.5], [4.3, 'flSit', 0]],
  cues: [[0.0, (V, v, t) => { const n = v.stwFell == null ? stiltOf(v.u).n : v.stwFell; v.stwFellT = t; if (n > 0) { stwSnapFx(V, v, n > 1 ? 1 : 0, t, true); if (n > 1) stwSnapFx(V, v, 0, t + 0.04, true); v.stwLand = t + 0.46; v.stwLandN = 0; } else Sfx.play('stwYell', 0, { hurt: 1 }); }],
    [0.6, (V, v, t) => { Sfx.play('stwPat'); }], [1.3, () => Sfx.play('stwClack', 0, { soft: 1 })], [1.82, () => Sfx.play('stwClack')], [2.5, () => Sfx.play('stwClack', 0, { i: 1 })], [3.2, (V, v, t) => { Sfx.play('stwClack', 0, { i: 2 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + V.dirOf(v.u) * 16, y: v.u.y, dir: s, n: 3, t0: t }); }], [3.55, () => Sfx.play('stwHiss', 0, {})]],
};

// ---------------------------------------------------------------- sounds: old wood, wet cloth on iron, iron on rock
Object.assign(SOUNDS, {
  stwStep(S, t, o = {}) { const g = o.soft ? 0.4 : 1; S.thump(t, { f0: 130, f1: 46, dur: 0.12, gain: 0.3 * g }); S.tone(t, 0.14, { type: 'triangle', f0: 920, f1: 860, gain: 0.04 * g, attack: 0.002 }); S.burst(t, { dur: 0.03, f: 1500, q: 1.4, gain: 0.12 * g }); S.noise(t + 0.02, 0.34, { filter: 'highpass', f0: 4200, f1: 6400, gain: 0.075 * g, attack: 0.01 }); },
  stwPat(S, t, o = {}) { const g = o.soft ? 0.4 : 1; S.burst(t, { dur: 0.025, f: 700, q: 1.2, gain: 0.12 * g }); S.noise(t + 0.01, 0.1, { filter: 'highpass', f0: 5000, f1: 6500, gain: 0.03 * g, attack: 0.005 }); },
  stwCreak(S, t, o = {}) { const k = [1, 0.84, 0.72, 1.2][o.i || 0]; for (let i = 0; i < 5; i++) S.tone(t + i * 0.045 + 0.012 * Math.random(), 0.05, { type: 'sawtooth', f0: (230 + 26 * i) * k, f1: (210 + 30 * i) * k, gain: 0.05, attack: 0.004 }); S.noise(t, 0.28, { filter: 'bandpass', f0: 620 * k, f1: 900 * k, q: 6, gain: 0.14, attack: 0.04 }); if (o.crack) { S.burst(t, { dur: 0.03, f: 1500, q: 0.8, gain: 0.28 }); S.burst(t + 0.05, { dur: 0.03, f: 900, q: 0.8, gain: 0.2 }); } },
  stwSwing(S, t, o = {}) { const k = o.hi ? 1.5 : o.big ? 0.75 : 1; S.swish(t, { dur: o.big ? 0.28 : 0.17, f0: 300 * k, fp: 1500 * k, f1: 380 * k, q: 1.1, gain: o.big ? 0.28 : 0.17, peak: 0.65 }); },
  stwStamp(S, t, o = {}) { const k = o.hi ? 1.3 : 1; S.thump(t, { f0: 190 * k, f1: 28, dur: 0.42, gain: 0.66 }); S.burst(t, { dur: 0.05, f: 800 * k, q: 0.6, gain: 0.36 }); for (const [f, g] of [[412, 0.1], [1010, 0.07], [1660, 0.05]]) S.tone(t, 0.5, { type: 'triangle', f0: f * k, f1: f * k * 0.985, gain: g, attack: 0.002 }); S.noise(t + 0.03, 0.7, { filter: 'highpass', f0: 3000, f1: 6200, gain: 0.17, attack: 0.01 }); S.debris(t + 0.06, 9, 0.4, 500, 1700, 0.05); },
  stwHiss(S, t, o = {}) { S.noise(t, o.long ? 0.6 : 0.3, { filter: 'highpass', f0: 3600, f1: 6800, gain: 0.1, attack: 0.02 }); },
  stwDrag(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 380, q: 1.6, gain: 0.28, attack: 0.04 }); for (let i = 0; i < 9; i++) S.burst(t + i * 0.042, { dur: 0.03, f: 900 + 900 * Math.random(), q: 2.4, gain: 0.1 }); S.noise(t + 0.06, 0.6, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.14, attack: 0.2 }); },
  stwSeam(S, t, o = {}) { const d = o.d || 0.3; S.noise(t, d + 0.08, { filter: 'bandpass', f0: 260, f1: 1300, q: 1.2, gain: 0.16, attack: d * 0.8 }); for (let i = 0; i < 6; i++) S.burst(t + d * i / 6, { dur: 0.02, f: 700 + 160 * i, q: 2, gain: 0.07 }); },
  stwSheet(S, t, o = {}) { const k = 1 - 0.06 * (o.i || 0); S.thump(t, { f0: 150 * k, f1: 34, dur: 0.3, gain: 0.46 }); S.noise(t, 0.62, { filter: 'lowpass', f0: 2600 * k, f1: 240, gain: 0.34, attack: 0.012 }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 800, f1: 420, q: 0.8, gain: 0.16, attack: 0.02 }); },
  stwPlant(S, t) { S.thump(t, { f0: 170, f1: 44, dur: 0.18, gain: 0.44 }); S.tone(t, 0.3, { type: 'triangle', f0: 700, f1: 690, gain: 0.06, attack: 0.002 }); S.burst(t, { dur: 0.03, f: 1300, q: 1, gain: 0.2 }); S.noise(t + 0.02, 0.36, { filter: 'highpass', f0: 4000, f1: 6400, gain: 0.08, attack: 0.01 }); },
  stwWhirl(S, t) { for (let i = 0; i < 3; i++) S.swish(t + [0, 0.15, 0.29][i], { dur: 0.17, f0: 260 + 70 * i, fp: 800 + 260 * i, f1: 300, q: 1.2, gain: 0.13 + 0.04 * i, peak: 0.5 }); },
  stwKick(S, t) { S.thump(t, { f0: 220, f1: 50, dur: 0.2, gain: 0.54 }); S.burst(t, { dur: 0.04, f: 1100, q: 0.8, gain: 0.3 }); },
  stwJab(S, t) { S.swish(t - 0.02, { dur: 0.1, f0: 900, fp: 2800, f1: 1400, q: 1.4, gain: 0.18, peak: 0.6 }); S.burst(t + 0.02, { dur: 0.03, f: 2100, q: 1, gain: 0.3 }); S.thump(t + 0.02, { f0: 200, f1: 60, dur: 0.14, gain: 0.36 }); S.debris(t + 0.04, 7, 0.2, 1200, 2800, 0.05); },
  stwSpring(S, t) { S.tone(t, 0.26, { type: 'triangle', f0: 130, f1: 420, gain: 0.14, attack: 0.004 }); S.thump(t, { f0: 150, f1: 50, dur: 0.16, gain: 0.34 }); S.swish(t + 0.03, { dur: 0.4, f0: 300, fp: 900, f1: 1300, q: 1.2, gain: 0.12, peak: 0.4 }); },
  stwDown(S, t, o = {}) { S.swish(t, { dur: 0.18, f0: 1500, fp: 1000, f1: 260, q: 1.2, gain: 0.17 + 0.02 * (o.i || 0), peak: 0.75 }); },
  stwBoing(S, t, o = {}) { const k = 1 + 0.12 * (o.i || 0); S.thump(t, { f0: 210 * k, f1: 46, dur: 0.2, gain: 0.5 }); S.tone(t, 0.26, { type: 'triangle', f0: 620 * k, f1: 600 * k, gain: 0.08, attack: 0.002 }); S.tone(t + 0.03, 0.24, { type: 'triangle', f0: 150 * k, f1: 400 * k, gain: 0.1, attack: 0.01 }); S.noise(t + 0.02, 0.26, { filter: 'highpass', f0: 4000, f1: 6000, gain: 0.08, attack: 0.01 }); },
  stwYell(S, t, o = {}) { const k = o.hurt ? 0.9 : 1; for (const [f, g] of [[290, 0.09], [440, 0.05]]) { S.tone(t, 0.34, { type: 'sawtooth', f0: f * k, f1: f * k * (o.hurt ? 0.6 : 1.35), gain: g, attack: 0.02 }); } S.noise(t, 0.3, { filter: 'bandpass', f0: 1200, f1: 1600, q: 2, gain: 0.1, attack: 0.03 }); },
  stwYow(S, t) { S.tone(t, 0.12, { type: 'sawtooth', f0: 380, f1: 620, gain: 0.08, attack: 0.01 }); S.tone(t + 0.12, 0.2, { type: 'sawtooth', f0: 620, f1: 330, gain: 0.08, attack: 0.01 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 1500, f1: 900, q: 2, gain: 0.06, attack: 0.02 }); },
  stwClang(S, t, o = {}) { const k = 1 + 0.1 * (o.i || 0); S.burst(t, { dur: 0.035, f: 1700 * k, q: 1, gain: 0.28 }); for (const f of [830, 1310, 2130]) S.tone(t, 0.2, { type: 'triangle', f0: f * k, f1: f * k * 0.98, gain: 0.045, attack: 0.001 }); S.thump(t, { f0: 210, f1: 70, dur: 0.12, gain: 0.34 + 0.06 * (o.i || 0) }); },
  stwChain(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 500, q: 1, gain: 0.14, attack: 0.03 }); S.tone(t + 0.04, 0.18, { type: 'triangle', f0: 640, f1: 620, gain: 0.06, attack: 0.002 }); },
  stwWhup(S, t, o = {}) { const k = 1 + 0.14 * (o.i || 0); S.swish(t, { dur: 0.22, f0: 180 * k, fp: 620 * k, f1: 200 * k, q: 1.3, gain: 0.15 + 0.03 * (o.i || 0), peak: 0.5 }); },
  stwSnap(S, t, o = {}) { S.burst(t, { dur: 0.05, f: 1900, q: 0.6, gain: 0.46 }); S.burst(t + 0.03, { dur: 0.06, f: 900, q: 0.7, gain: 0.36 }); S.thump(t, { f0: 260, f1: 60, dur: 0.2, gain: 0.46 }); for (let i = 0; i < 6; i++) S.burst(t + 0.05 + i * 0.03, { dur: 0.02, f: 1200 + 1200 * Math.random(), q: 2, gain: 0.12 }); S.debris(t + 0.3, 8, 0.5, 600, 1700, 0.07); if (o.last) S.tone(t + 0.1, 0.34, { type: 'sawtooth', f0: 520, f1: 220, gain: 0.06, attack: 0.03 }); },
  stwThud(S, t) { S.thump(t, { f0: 170, f1: 36, dur: 0.3, gain: 0.54 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.2, attack: 0.004 }); S.noise(t + 0.22, 0.6, { filter: 'highpass', f0: 3600, f1: 6400, gain: 0.12, attack: 0.02 }); S.tone(t + 0.46, 0.2, { type: 'sawtooth', f0: 420, f1: 640, gain: 0.07, attack: 0.01 }); },
  stwClack(S, t, o = {}) { const k = [1, 0.85, 0.7][o.i || 0], g = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.025, f: 1300 * k, q: 2.4, gain: 0.2 * g }); S.tone(t, 0.06, { type: 'triangle', f0: 520 * k, f1: 440 * k, gain: 0.08 * g, attack: 0.001 }); if (o.i) S.burst(t + 0.09, { dur: 0.025, f: 1000 * k, q: 2.4, gain: 0.13 }); },
  stwSmoke(S, t) { S.noise(t, 2.2, { filter: 'lowpass', f0: 240, f1: 620, gain: 0.12, attack: 0.7 }); },
  stwHm(S, t) { S.tone(t, 0.16, { type: 'triangle', f0: 210, f1: 180, gain: 0.07, attack: 0.02 }); },
});
