'use strict';
// HESTER (area 6 act 1's boss, docs/plan/83, section 5; 2026-12-25): what an open hand does. First half. hester2-fx.js has the light, and the drawing.
//
//   hesPalm   five fingers of air, going out the other side of you        hesShadow   yours. It gets up
//   hesHandAt a big flat black hand, out of a shadow
const HES_AIR = ['#28305c', '#7c8cc4', '#d4e0fc', '#ffffff'], HES_DAY = ['#6c3440', '#f0a860', '#fff0c0', '#ffffff'], HES_DK = ['#04040e', '#0c0c24', '#1c1c44', '#5c5c9c'], HES_LT = [255, 226, 200], HES_SP = [-0.98, -0.42, -0.08, 0.26, 0.62], HES_LN = [0.66, 1, 1.12, 1.02, 0.8], HES_WD = [1.1, 1, 1.06, 1, 0.8];
Object.assign(SOUNDS, {
  // a palm on a coat. Not loud. And then all the air goes
  hesPat(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.014, f: 720 * k, q: 0.8, gain: 0.5 * g }); S.thump(t, { f0: 128 * k, f1: 34, dur: 0.36, gain: 0.9 * g }); S.noise(t + 0.01, 0.44, { filter: 'lowpass', f0: 1900 * k, f1: 140, q: 0.5, gain: 0.44 * g, attack: 0.004, air: 0.5 }); },
  hesTap(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.01, f: 1300 * k, q: 1.4, gain: 0.4 * g }); S.thump(t, { f0: 210 * k, f1: 80, dur: 0.1, gain: 0.5 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1800 * k, f1: 700, q: 0.9, gain: 0.2 * g, attack: 0.002 }); },
  hesHush(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.6, f0: 300, fp: 900, f1: 260, q: 0.7, gain: 0.2 * g, peak: 0.5 }); S.ring(t + 0.1, { f: 196, dur: 1.6, gain: 0.07 * g, parts: [1, 2.01, 3.02], attack: 0.1, air: 1, vary: 0 }); },
  hesSand(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.26, { filter: 'bandpass', f0: 1500, f1: 600, q: 0.6, gain: 0.3 * g, attack: 0.01 }); S.thump(t, { f0: 90, f1: 44, dur: 0.16, gain: 0.4 * g }); },
  hesStep(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.11, { filter: 'bandpass', f0: 1100, f1: 500, q: 0.8, gain: 0.16 * g, attack: 0.012 }); S.burst(t + 0.02, { dur: 0.01, f: 420, q: 1.5, gain: 0.08 * g }); },
  // a shadow, coming off the floor
  hesRise(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.5; S.tone(t, L, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.16 * g, attack: L * 0.7 }); S.noise(t, L, { filter: 'bandpass', f0: 200, f1: 1500, q: 2.2, gain: 0.34 * g, attack: L * 0.8 }); },
  hesGone(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.16, f0: 900, fp: 5200, f1: 1600, q: 1.1, gain: 0.34 * g, peak: 0.4 }); S.ring(t, { f: 1568, dur: 0.3, gain: 0.04 * g, parts: [1, 2.7], air: 0.8, vary: 0 }); },
});
if (typeof A4_ARC !== 'undefined') A4_ARC.add('hester');
// ---------------------------------------------------------------- one shape a hit: her hand, gone right through. a: which way it went
// it's as big as they are, made of air: dark in the middle, with the morning on its edges, and it goes on out the other side and comes apart
const HES_A5 = ['#080a22', '#1a2258', '#465aa8', '#ffc8a0', '#fff4e4'], HES_D5 = ['#2c1434', '#8c3c58', '#f09058', '#ffe0a0', '#ffffff'];
const HES_HN = [[0.16, 0, 0.42, 0, 0.24, 0.28], [0.14, -0.14, 0.4, -0.74, 0.13, 0.02], [0.5, -0.2, 1.16, -0.62, 0.11, 0.018], [0.56, -0.07, 1.46, -0.2, 0.115, 0.018], [0.55, 0.08, 1.4, 0.2, 0.108, 0.018], [0.46, 0.2, 1.08, 0.54, 0.092, 0.016]];
// its shape, worked out once: how far in from the edge (d), from the next finger's edge (e), and which way the edge faces (x y). 64 to the length of 1
const HES_HG = (() => { let G = null; return () => { if (G) return G; const W = 106, H = 98, d = new Float32Array(W * H).fill(9), e = new Float32Array(W * H).fill(9), X = new Float32Array(W * H), Y = new Float32Array(W * H), C = HES_HN.map(([a0, b0, a1, b1, r0, r1]) => { const x = a1 - a0, y = b1 - b0; return [a0, b0, x, y, 1 / (x * x + y * y), r0, r1 - r0]; }); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const lx = i / 64 - 0.12, ly = j / 64 - 0.84, n = j * W + i; for (const [a0, b0, x, y, L, r0, dr] of C) { const k = clamp(((lx - a0) * x + (ly - b0) * y) * L, 0, 1), vx = lx - a0 - x * k, vy = ly - b0 - y * k, v = Math.hypot(vx, vy), z = v - r0 - dr * k; if (z < d[n]) { e[n] = d[n]; d[n] = z; X[n] = vx / (v || 1); Y[n] = vy / (v || 1); } else if (z < e[n]) e[n] = z; } } return (G = { W, H, d, e, X, Y }); }; })();
// a picture built point by point and put down in one go: w by h with its corner at x y. put(x, y, color, how solid 0-255)
function hesBuf(q, x, y, w, h, fn) { x = Math.floor(x); y = Math.floor(y); w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h)); const B = hesBuf, c = B.c || (B.c = document.createElement('canvas')); if (!B.g) B.g = c.getContext('2d'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const im = new ImageData(w, h), D = new Uint32Array(im.data.buffer); fn((X, Y, k, al = 255) => { X -= x; Y -= y; if (X >= 0 && Y >= 0 && X < w && Y < h) D[Y * w + X] = al === 255 ? k : (k & 0xffffff | al << 24) >>> 0; }); B.g.putImageData(im, 0, 0); const s0 = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, w, h, x, y, w, h); q.imageSmoothingEnabled = s0; }
FX_KINDS.hesPalm = (q, e, u, dt) => {
  const a = e.a == null ? Math.PI : e.a, T0 = e.T || HES_A5, T = (T0 === HES_AIR ? HES_A5 : T0 === HES_DAY ? HES_D5 : T0.length < 5 ? [T0[0], T0[0], T0[1], T0[2], T0[3]] : T0).map(PK), o = bxPop(dt, 0.05), m = e.flip ? -1 : 1, f = bxFade(u, 0.34), g = 1 - Math.exp(-dt * 6), sd = Math.round(e.x) & 31, RR = Math.max(e.R, 52), S = RR * lerp(0.86, 1.14, g) * o, off = RR * (0.02 + 0.5 * g), ca = Math.cos(a), sa = Math.sin(a), ox = e.x + ca * off, oy = e.y + sa * off; if (S < 6) return;
  const G = HES_HG(), X0 = -0.62 - 0.4 * g, B = [[X0, -0.42], [1.52, -0.8], [1.52, 0.6], [X0, 0.42]].map(([x, y]) => [ox + (x * ca - y * m * sa) * S, oy + (x * sa + y * m * ca) * S]), x0 = Math.floor(Math.min(...B.map(p => p[0]))), x1 = Math.ceil(Math.max(...B.map(p => p[0]))), y0 = Math.floor(Math.min(...B.map(p => p[1]))), y1 = Math.ceil(Math.max(...B.map(p => p[1]))), e1 = 1.5 / S, N = []; for (let r = -Math.ceil(S / 2) - 40; r < Math.ceil(S / 2) + 80; r++) N[r + 400] = hash2(r, 3, sd);
  hesBuf(q, x0, y0, x1 - x0 + 1, y1 - y0 + 1, put => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = (x - ox) / S, py = (y - oy) / S, lx = px * ca + py * sa, ly = (py * ca - px * sa) * m; if (lx < X0) continue; const gi = Math.round((lx + 0.12) * 64), gj = Math.round((ly + 0.84) * 64), at = gi >= 0 && gj >= 0 && gi < G.W && gj < G.H ? gj * G.W + gi : -1, d = at < 0 ? 9 : G.d[at], b = (0.2 - lx) / (0.2 - X0); if (d > 0 && (b < 0 || Math.abs(ly) > 0.32)) continue;
    const row = Math.floor(ly * S / 2 + 40), n = N[row + 400] ?? hash2(row, 3, sd), st = hash2(Math.floor(lx * S / (9 + 12 * n) + 9 * n - dt * 26), row, sd + 1);
    if (d > 0) { if (Math.abs(ly) > 0.27 + 0.05 * b || 0.35 * n + 0.65 * st < 0.3 + 0.62 * b + 0.7 * f) continue; put(x, y, T[b < 0.3 && st > 0.7 ? 2 : b < 0.66 ? 1 : 0]); continue; } // what it pulls along behind it
    const tip = clamp((Math.hypot(lx, ly * 1.2) - 0.62) / 0.8, 0, 1); if (hash2(Math.floor(lx * S / (4 + 7 * n) + 3 * n), row, sd + 2) * 0.65 + 0.35 * st < f * 1.2 + 0.5 * tip * tip + (d > -2 * e1 ? 0.16 : 0)) continue; // it comes apart from the ends of the fingers
    const nx = G.X[at], ny = G.Y[at], d2 = G.e[at], lit = (nx * ca - ny * m * sa) * 0.3 - (nx * sa + ny * m * ca) * 0.9; let l = 0.2 + 1.5 * st * st + 0.7 * tip; if (d2 - d < 0.035 && d2 < 0) l = 0; if (lit > 0.3 && d > -e1 * (1 + 1.2 * st)) l = d > -0.6 * e1 && st > 0.45 ? 4 : 3; else if (d > -e1) l = 0; else if (lit > 0.2 && d > -5 * e1) l += 0.9; put(x, y, T[clamp(Math.round(l - 0.6 * f), 0, 4)]);
  } });
};
// wet sand, off the floor. Same as Nell's bits, in this floor's colors
const HES_WET = ['#0e1030', '#2c2850', '#6c4c74', '#b87c88', '#ffd4b8'], hesWet = (x, y, a, sp, n, v, t0, o = {}) => nllBits(x, y, a, sp, n, v, t0, Object.assign({ T: HES_WET, z: 0.7 }, o)), hesPuff = (x, y, R, n, r, t0, o = {}) => nllPuff(x, y, R, n, r, t0, Object.assign({ T: ['#241f46', '#584670', '#a87c90'] }, o));
// where somebody was pushed along wet sand: two lines, with the sky in them
function hesSlide(g, dx, t, L = 1.6) { const F = View.F; sfkStand(t, L, -6e4, (c, s) => { if (View.F !== F) return; const n = Math.abs(dx) * easeOut(clamp(s / 0.36, 0, 1)), sd = Math.sign(dx); c.globalAlpha *= clamp((L - s) / 0.7, 0, 1); for (let i = 0; i < n; i++) for (const j of [-1, 3]) { const m = hash2(i, j + 4, 861); if (m < 0.12) continue; c.fillStyle = m > 0.6 ? HES_WET[3] : HES_WET[2]; c.fillRect(Math.round(g.x + sd * (6 + i)), Math.round(g.y + j), 1, 1); c.fillStyle = HES_WET[0]; c.fillRect(Math.round(g.x + sd * (6 + i)), Math.round(g.y + j + 1), 1, 1); } }); }
// ---------------------------------------------------------------- a shadow that gets up. k: how far up, 0 to 1. dx: how far behind them. It's them, all in black, and it's got pale eyes
const HES_SH = {};
function hesShadow(q, v, k, dx, lean = 0) {
  const st = v && v.st; if (!st || !st.w || k <= 0) return; const X = Math.round(v.u.x + dx), Y = Math.round(v.u.y), H = Math.max(2, Math.round(st.h * k)), n = Math.ceil(st.h / 2), w = st.w;
  q.save(); q.imageSmoothingEnabled = false; const flat = clamp(1 - k * 2, 0, 1); for (let i = 0; i < n; i++) { const z = 1 - i / n, y = Y - Math.round(z * H), sl = Math.round(lean * z * z * 14 - flat * 20 * z), hh = Math.max(1, Math.ceil(H / n) + 1); q.drawImage(st.c, w, i * 2, w, 2, X + st.ox + sl, y, w, hh); }
  if (k > 0.8) { const ey = Y - Math.round(H * 0.8), ex = X + Math.round(lean * 9); q.fillStyle = '#ffe4d0'; q.fillRect(ex + 2, ey, 2, 1); q.fillRect(ex + 7, ey, 2, 1); } q.restore();
}
// a hand, flat and black and much too big. x, y: the middle of its palm. a: where the fingers point
function hesHandAt(q, x, y, R, a, k = 1, T = HES_DK) {
  const cap = (x0, y0, x1, y1, r0, r1, c, g) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1; for (let i = 0; i <= n; i += 1) { const z = i / n; nllDisc(q, lerp(x0, x1, z), lerp(y0, y1, z), lerp(r0, r1, z) + g, c); } }, C = (A, r) => [x + Math.cos(A) * r, y + Math.sin(A) * r];
  for (const [g, c] of [[1.6, T[3]], [0, T[1]]]) { cap(...C(a + Math.PI, R * 0.24), ...C(a, R * 0.12), R * 0.3, R * 0.36, c, g); for (let i = 0; i < 5; i++) { const A = a + [-1.06, -0.36, -0.1, 0.16, 0.44][i] * (0.55 + 0.45 * k), L = R * [0.72, 1.02, 1.12, 1.04, 0.86][i] * (0.4 + 0.6 * k); cap(...C(A, R * 0.24), ...C(A, L), R * 0.115, R * 0.085, c, g); } }
}
// ---------------------------------------------------------------- the first half
function hesPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, F = V.F, J = S && S.kd, B = a.blows; if (!J) return; V.hesNow = t;
  // you can hear her walking. She doesn't hurry
  if (J.m !== 'other' && J.m !== 'know') at('go', T0 + 0.12, () => { for (let i = 0; i < 4; i++) play('hesStep', T0 + 0.26 + 0.27 * i); });
  if (typeof hes2Play === 'function') hes2Play(V, a, t, due, dir, X);
  // the light that's left hits you. All of it's in hester2-fx.js. What's here is only the hand
  const hand = (i, fn) => X.hit(i, (b, x, y, out, v) => { if (!b.def.hesLt) fn(b, x, y, out, v); });
  if (J.m === 'there') {
    X.pre(0, 0.4, 'in', b => { sfkHush(F, b.L - 0.36, b.L + (J.two ? 0.1 : 0.5), 0.06); if (hesTwo(F)) return; play('hesHush', b.L - 0.4, { g: 0.8 }); });
    hand(0, (b, x, y, out) => { play('hesPat', t, { g: 1.2 }); shake(t, out ? 4 : 11, 0.36); light(x, y, 100, t, 0.36, 0.3, HES_LT); if (out) return; const f = b.grade === 'clean' ? 0.14 : 1, dx = -Math.min(J.two ? 20 : 132, b.tgt.x - 24) * f; hesSlide(b.tgt, dx, t); if (f === 1) { hesWet(x, b.tgt.y - 2, Math.PI * 0.86, 0.9, 16, 230, t, { fy: b.tgt.y + 3 }); hesPuff(b.tgt.x - 4, b.tgt.y + 2, 26, 6, 6, t + 0.02, { dir: -1 }); V.punch = { t0: t, amp: 0.045, x, y }; } });
  } else if (J.m === 'sit') {
    for (let i = 0; i < 3; i++) hand(i, (b, x, y, out) => { play(i === 2 ? 'hesPat' : 'hesTap', t, { g: i === 2 ? 0.9 : 1, k: [1.2, 1, 1.1][i] }); shake(t, [3, 4, 9][i], 0.2); if (out) return; if (i === 2) { play('hesSand', t + 0.03); hesWet(b.tgt.x, b.tgt.y - 1, 1.57, 2.6, 18, 170, t, { fy: b.tgt.y + 4, w: 22 }); hesPuff(b.tgt.x, b.tgt.y + 2, 34, 8, 6, t); light(x, y, 80, t, 0.3, 0.26, HES_LT); } });
  } else if (J.m === 'back') {
    const DX = -27, T1 = J.T[1] + 0.5; at('dn', T0 + J.dn, () => { play('hesSand', T0 + J.dn); play('hesHush', T0 + J.dn, { g: 0.7 }); hesPuff(av.x - 26, u.y + 2, 14, 4, 4, T0 + J.dn);
      // her hand's on the sand, and it goes dark from there to all of you
      sfkStand(T0 + J.dn, T1 - J.dn, -6.6e4, (q, s) => { if (F.act !== a) return; const k = smooth(clamp(s / 0.5, 0, 1)) * (1 - smooth(clamp((s - (T1 - J.dn - 0.3)) / 0.3, 0, 1))), x0 = J.X - 28; for (const h of new Set(J.W)) { const n = Math.abs(x0 - h.x) * k; for (let i = 0; i < n; i++) { const z = i / Math.max(1, x0 - h.x), x = x0 - i, y = lerp(u.y + 1, h.y + 1, z), w = 2 + 3.4 * Math.sin(Math.PI * z) + 1.4 * Math.sin(i * 0.12 + s * 4); q.globalAlpha = 0.62; q.fillStyle = '#06061a'; q.fillRect(Math.round(x), Math.round(y - w / 2), 1, Math.max(1, Math.round(w))); } if (k > 0.96) stvShade(q, h.x + DX * 0.5, h.y + 1, 22, 0.5); } q.globalAlpha = 1; }); });
    B.forEach((b, i) => { if (b.shUp) return; b.shUp = 1; const h = J.W[i], L0 = J.T[i] - 0.72, up = 0.44; at('up' + i, T0 + L0, () => {}); sfkStand(T0 + L0, 1.3, () => h.y - 0.8, (q, s) => { if (F.act !== a) return; const v = V.of(h), T = B[i].L - T0 - L0, k = s < up ? easeOut(s / up) : s > T + 0.24 ? 1 - smooth(clamp((s - T - 0.24) / 0.24, 0, 1)) : 1, wd = clamp((s - up) / Math.max(0.05, T - up - 0.06), 0, 1), go = clamp((s - T + 0.07) / 0.07, 0, 1), aft = clamp((s - T) / 0.2, 0, 1); hesShadow(q, v, k, DX, s < T - 0.07 ? -0.6 * wd : -0.6 + 1.7 * go - 0.7 * aft); if (s > up * 0.7 && s < T + 0.26) { const z = go > 0 ? go : 0, hx = h.x + DX + lerp(-12 * wd - 3, 16, z * z), hy = h.y - 28 - 2 * wd; hesHandAt(q, hx, hy, 15 + 5 * wd, 0, 0.5 + 0.5 * z - 0.5 * aft); } }); });
    for (let i = 0; i < 2; i++) { X.pre(i, 0.72, 'rs', b => play('hesRise', b.L - 0.72, { L: 0.5, g: 1.1 })); hand(i, (b, x, y, out) => { play('hesPat', t, { k: 0.8, g: 1.1 }); shake(t, 8, 0.24); if (!out) { light(b.tgt.x, y, 60, t, 0.3, 0.22, [150, 140, 255]); hesWet(b.tgt.x + 4, b.tgt.y - 1, 0.5, 1, 10, 170, t, { fy: b.tgt.y + 3 }); } }); }
  } else if (J.m === 'turn') {
    for (let i = 0; i < 2; i++) hand(i, (b, x, y, out) => { play('hesTap', t, { g: 1.2, k: 0.9 + 0.2 * i }); play('hesHush', t, { g: 0.4 }); shake(t, 5, 0.18); void x; void y; void out; });
    hand(2, (b, x, y, out) => { play('hesPat', t, { g: 1.1, k: 0.94 }); shake(t, 9, 0.28); if (out) return; hesSlide(b.tgt, b.grade === 'clean' ? 8 : 58, t); light(b.tgt.x, y, 80, t, 0.32, 0.26, HES_LT); hesWet(b.tgt.x + 4, b.tgt.y - 1, 0.5, 1, 12, 190, t, { fy: b.tgt.y + 3 }); });
  } else if (J.m === 'way') {
    hand(0, (b, x, y, out) => { play('hesTap', t, { k: 1.3 }); shake(t, 3, 0.14); if (!out) { play('hesGone', t + 0.1, { g: 0.6 }); for (let i = 0; i < 3; i++) play('hesStep', t + 0.12 + 0.12 * i, { g: 1.4 }); } });
    X.pre(1, 0.3, 'in', b => { sfkHush(F, b.L - 0.28, b.L + 0.2, 0.1); play('hesHush', b.L - 0.32, { g: 0.7 }); }); hand(1, (b, x, y, out) => { play('hesPat', t, { g: 1.25, k: 0.9 }); shake(t, 11, 0.32); if (out) return; hesWet(b.tgt.x + 6, b.tgt.y - 1, 0.4, 1, 14, 210, t, { fy: b.tgt.y + 3 }); light(b.tgt.x + 10, y, 90, t, 0.36, 0.28, HES_LT); });
  } else if (J.m === 'know') {
    at('kn', T0 + 0.1, () => play('hesGone', T0 + 0.12)); at('ka', T0 + J.at - 0.04, () => { hesPuff(J.X + 4, J.g.y + 2, 16, 4, 4, T0 + J.at); play('hesStep', T0 + J.at, { g: 1.6 }); }); hand(0, (b, x, y, out) => { play('hesTap', t, { g: 1.4, k: 1.5 }); play('hesPat', t, { g: 0.6, k: 1.3 }); shake(t, 7, 0.22); if (!out) light(x, y - 12, 60, t, 0.3, 0.3, HES_LT); });
  }
}
ART.hester.actFx = hesPlay;
ART.hester.carryOf = function (v, t, a) { const c = a && a.sf && a.sf.carry; if (!c || v.u.side !== 'hero') return null; const r = c(v.u, t - a.t0, a.lastL != null ? t - a.lastL : -1, a); return r ? { x: r.dx, y: -r.up } : null; };
ART.hester.cineCam = (V, a, t, c) => {
  const S = a.sf, J = S && S.kd; if (!J) return null; const R = sfkRow(V.F); if (typeof hes2Cam === 'function') { const r = hes2Cam(V, a, t, c, R); if (r !== undefined) return r; }
  const g = J.g || (J.W && J.W[0]), o = { there: [J.g && J.g.x - 150, J.g && J.g.x + 110, 1.34, 46], sit: [J.g && J.g.x - 110, J.g && J.g.x + 110, 1.5, 44], back: [R.x0 - 80, J.X + 60, 1.16, 56], turn: [R.x0 - 80, R.x1 + 130, 1.24, 54], way: [J.g && J.g.x - 120, J.g && J.g.x + 130, 1.4, 48], know: [J.g && J.g.x - 100, J.g && J.g.x + 130, 1.4, 48] }[J.m]; if (!o || !g) return null;
  return sfkFrame(V, a, t, c, Math.max(0, o[0]), Math.min(AW, o[1]), { z: hesSee(a, o[2]), up: Math.max(o[3], 58), ease: 4, min: 1, stay: 0.5 });
};
// no nearer than keeps her head clear of the move's name, whoever she's walked up to
const hesSee = (a, z) => (typeof mntSee === 'function' ? mntSee(null, z, 116, Math.min(a.actor.y, ...a.blows.map(b => (b.tgt || a.target || a.actor).y))) : Math.min(z, 1.2));
// ---------------------------------------------------------------- what she's seen: a small gold mark for each, round her head, like the hours on a clock. And a word when you do it again
{
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e), u = e.unit, v = u && this.of(u), t = e.t; if (!v) return r; if (e.type === 'hesSeen') { this.num(u, null, 0, 'SEEN IT', 'bad', t); Sfx.play('hesGone', 0); v.hesDg = t; } else if (e.type === 'hesColor' && typeof hesColorBack === 'function') hesColorBack(this, u, v, t); return r; };
}
function hesEach(v, F, t) {
  if (typeof hes2Each === 'function') hes2Each(v, F, t);
  const L = F.hesL || []; if (v.hesN !== L.length + ':' + (L[L.length - 1] || '')) { v.hesN = L.length + ':' + (L[L.length - 1] || ''); v.hesNt = t; }
  sfkProp(v, 'hesSeen', () => v.u.y - 3, (q, tt) => { const L = F.hesL || [], n = L.length; if (!n || v.u.down || v.alpha < 0.5 || (F.act && F.act.id === 'hesSaw')) return; const hd = rfePin(v, (v.hesP || HES_B).cx, (v.hesP || HES_B).cy - 20); L.forEach((k, i) => { const A = (-150 + 30 * (i + (5 - n) / 2) ) * D2R, p = i === n - 1 ? bxPop(tt - (v.hesNt || 0), 0.1) : 1, r = 25 * (i === n - 1 ? 1 : 1), x = hd.x + Math.cos(A) * r * 1.02, y = hd.y + Math.sin(A) * r + 0.8 * Math.sin(tt * 1.6 + i), l = 3 * p; for (let j = -l; j <= l; j++) { const X = Math.round(x + Math.cos(A) * j), Y = Math.round(y + Math.sin(A) * j); q.fillStyle = '#3c2008'; q.fillRect(X - 1, Y - 1, 3, 3); } for (let j = -l; j <= l; j++) { q.fillStyle = j > 0 ? '#ffe89c' : '#dca83c'; q.fillRect(Math.round(x + Math.cos(A) * j), Math.round(y + Math.sin(A) * j), 1, 1); } }); });
}
clbIcons(A => { A.hesSeen = { pal: { a: '#5c3810', b: '#dca83c', c: '#fff0b0', d: '#ffffff' }, rows: ['..bbb..', '.b.c.b.', 'b..c..b', 'b..ccab', 'b.....b', '.b...b.', '..bbb..'] }; });
