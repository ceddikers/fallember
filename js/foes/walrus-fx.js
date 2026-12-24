'use strict';
// THE WALRUS (area 5 act 1, plan 77), his effects and sounds. First one more thing the act's five share: somebody in the party being moved by what's happening to the deck.

// f(v, t) gives { x, y, up } for a fighter who isn't standing where they stand just now, or null. The last word on where they're drawn (js/view.js posHook, as js/giveway.js has it)
const SE5_POS = [];
{
  const hook = () => { const h0 = View.posHook; if (h0 && h0.se5) return; const h = function (v, t) { const o = h0 ? h0.call(this, v, t) : null; if (v.u.side !== 'hero' || v.u.down) return o; for (const f of SE5_POS) { const m = f(v, t, o); if (m) return Object.assign({ x: v.x, y: v.y, up: 0, flip: null, roll: 0 }, o || {}, m); } return o; }; if (h0) for (const k in h0) h[k] = h0[k]; h.se5 = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 10));
}
// something heavy came down at (x) at second t0: everybody on the deck leaves it for a moment, the near ones first. SE5_JUMP: { F, t0, x, h, no: whoever was under it }
let SE5_JUMP = null;
const se5Jolt = (V, x, t0, h, no) => { SE5_JUMP = { F: V.F, t0, x, h, no: no || null }; };
SE5_POS.push((v, t, o) => { const J = SE5_JUMP; if (!J || J.F !== View.F || J.no === v.u) return null; const s = t - J.t0 - Math.abs(v.x - J.x) / 900 - 0.02, D = 0.15 + J.h * 0.012; if (s <= 0 || s >= D || Settings.motion === 'reduced') return null; const k = s / D; return { x: o && o.x != null ? o.x : v.x, y: o && o.y != null ? o.y : v.y, up: ((o && o.up) || 0) + J.h * 4 * k * (1 - k) }; });

Object.assign(SOUNDS, {
  // a ton and a half, put down
  wlrThud(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 96 * k, f1: 30, dur: 0.42, gain: 0.8 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 700 * k, f1: 160, gain: 0.34 * g, attack: 0.002 }); for (const [d, f] of [[0.004, 1], [0.03, 1.4], [0.07, 0.8]]) S.burst(t + d, { dur: 0.04, f: 420 * f * k, q: 1.2, gain: 0.26 * g }); for (let i = 0; i < 3; i++) S.noise(t + 0.1 + i * 0.075, 0.06, { filter: 'lowpass', f0: 360 - 60 * i, f1: 180, gain: 0.16 * g / (i + 1), attack: 0.02 }); },
  wlrPad(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 120, f1: 52, dur: 0.13, gain: 0.34 * g }); S.noise(t, 0.09, { filter: 'bandpass', f0: 900, f1: 340, q: 0.8, gain: 0.16 * g, attack: 0.004 }); },
  // two wet flippers, flat
  wlrSlap(S, t, o = {}) { const g = o.g || 1; for (const d of [0, 0.016]) { S.burst(t + d, { dur: 0.022, f: 1250, q: 0.6, gain: 0.5 * g }); S.noise(t + d, 0.1, { filter: 'bandpass', f0: 1900, f1: 520, q: 0.7, gain: 0.4 * g, attack: 0.001 }); } S.thump(t, { f0: 150, f1: 44, dur: 0.3, gain: 0.7 * g }); },
  wlrTusk(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; for (const [d, f, a] of [[0, 1180, 0.4], [0.009, 1720, 0.3], [0.05, 940, 0.12]]) { S.burst(t + d, { dur: 0.018, f: f * k, q: 4, gain: a * g }); S.pluck(t + d, { f: f * 0.5 * k, gain: 0.1 * g, dur: 0.07 }); } S.thump(t, { f0: 190 * k, f1: 70, dur: 0.12, gain: 0.44 * g }); },
  wlrSlide(S, t, o = {}) { const L = o.L || 0.6, g = o.g || 1; S.noise(t, L, { filter: 'bandpass', f0: 380, f1: 1100, q: 0.9, gain: 0.26 * g, attack: L * 0.3 }); S.noise(t, L, { filter: 'lowpass', f0: 260, f1: 180, gain: 0.3 * g, attack: 0.05 }); for (let i = 0; i < L * 16; i++) S.burst(t + i / 16, { dur: 0.018, f: 260 + 60 * (i % 3), q: 2, gain: 0.12 * g }); },
  // what he says about it
  wlrGrunt(S, t, o = {}) { const k = o.k || 1, L = o.L || 0.34, g = o.g || 1; S.tone(t, L, { type: 'sawtooth', f0: 92 * k, f1: 66 * k, gain: 0.12 * g, attack: 0.03 }); S.tone(t, L, { type: 'square', f0: 61 * k, f1: 46 * k, gain: 0.06 * g, attack: 0.04 }); S.noise(t, L, { filter: 'bandpass', f0: 420 * k, f1: 260 * k, q: 3, gain: 0.24 * g, attack: 0.04 }); },
  wlrSnore(S, t, o = {}) { const L = o.L || 0.8, g = o.g || 1; for (let i = 0; i < L * 24; i++) S.noise(t + i / 24, 0.034, { filter: 'bandpass', f0: 240 + 130 * Math.sin(i / (L * 24) * Math.PI), f1: 200, q: 3, gain: 0.85 * g * Math.sin(Math.PI * (i + 0.5) / (L * 24)), attack: 0.01 }); },
  wlrFuff(S, t, o = {}) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 600, q: 0.9, gain: 0.2 * (o.g || 1), attack: 0.02 }); },
  // it's on its way up
  wlrGurgle(S, t, o = {}) { const L = o.L || 0.7, n = Math.round(L * 15); for (let i = 0; i < n; i++) { const d = L * i / n, f = 110 + 150 * (i / n) + 40 * ((i * 5) % 3); S.tone(t + d, 0.06, { type: 'sine', f0: f, f1: f * 1.7, gain: 0.16, attack: 0.008 }); if (i % 3 === 0) S.noise(t + d, 0.05, { filter: 'lowpass', f0: 500, f1: 300, gain: 0.12, attack: 0.01 }); } },
  wlrBelch(S, t, o = {}) { const L = o.L || 0.62; for (let i = 0; i < L * 38; i++) { const q = i / (L * 38), f = 112 * (1 - 0.35 * q) * (1 + 0.1 * ((i * 7) % 3 - 1)); S.tone(t + i / 38, 0.034, { type: 'sawtooth', f0: f, f1: f * 0.8, gain: 0.2 * (1 - q * 0.7), attack: 0.003 }); } S.noise(t, L, { filter: 'bandpass', f0: 620, f1: 260, q: 1.6, gain: 0.34, attack: 0.01 }); S.noise(t, L + 0.4, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.16, attack: 0.1 }); },
  wlrBone(S, t) { for (const [d, f] of [[0, 1500], [0.11, 1900], [0.2, 1650], [0.26, 2100]]) { S.pluck(t + d, { f, gain: 0.08, dur: 0.04 }); S.burst(t + d, { dur: 0.012, f, q: 5, gain: 0.14 }); } },
});

// ---------------------------------------------------------------- his own shapes
// two flippers, flat: the deck goes down in the middle and up in a lip all round it, and you can see the hands in it
FX_KINDS.wlrSlap = (q, e, u, dt) => {
  const T = e.T, o = bxPop(dt, 0.05), f = bxFade(u, 0.42), R = e.R, g = 1 - Math.exp(-dt * 8), Y = e.fy != null ? e.fy : e.y + 20;
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) { const z = i / 14, a = Math.PI * (0.04 + 0.4 * z), r = R * (0.78 + 0.5 * g) * o; pts.push([e.x + s * Math.cos(a) * r * 1.12, Y - 2 - Math.sin(a) * r * 0.5 - 3 * Math.sin(z * 9), Math.max(0.4, R * 0.15 * Math.pow(1 - z, 0.7) * (1 - 0.5 * u))]); } bxStroke(q, pts, T, f, e.seed + s, 1); }
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const a = (s < 0 ? Math.PI : 0) + s * (-0.12 - j * 0.24), r0 = R * (0.34 + 0.2 * g), r1 = r0 + R * (0.42 - 0.06 * j) * o; bxStroke(q, [[e.x + Math.cos(a) * r0, Y - 5 + Math.sin(a) * r0 * 0.7, 0.6], [e.x + Math.cos(a) * lerp(r0, r1, 0.55), Y - 5 + Math.sin(a) * lerp(r0, r1, 0.55) * 0.7, 3 * (1 - u)], [e.x + Math.cos(a) * r1, Y - 5 + Math.sin(a) * r1 * 0.7, 0.4]], T, f, e.seed + j * 3, 1); }
};
// a pair of tusks went by here
FX_KINDS.wlrBite = (q, e, u, dt) => {
  const T = ['#6c4c34', '#b89464', '#e8d09c', '#fff4d4', '#ffffff'], o = bxPop(dt, 0.045), f = bxFade(u, 0.4), R = e.R, a = e.a || 1.4, d = e.dir, k1 = clamp(dt / 0.05, 0, 1), k0 = 0.8 * smooth((u - 0.35) / 0.6);
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const z = i / 12; if (z > k1 || z < k0) continue; const l = R * (z * 2 - 1.15), b = s * (R * 0.34 + R * 0.1 * Math.cos(z * 3)) + R * 0.2 * (z - 0.5) ** 2; pts.push([e.x + d * (Math.cos(a) * l - Math.sin(a) * b), e.y + Math.sin(a) * l + Math.cos(a) * b * 0.4, Math.max(0.4, R * 0.14 * Math.pow(Math.sin(Math.PI * clamp(z * 0.8 + 0.06, 0, 1)), 0.8) * o * (1 - 0.4 * u))]); } if (pts.length > 1) bxStroke(q, pts, T, f, e.seed + s, 1); }
  for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, e.seed), x = e.x + (h(1) - 0.5) * R * 0.9 + (h(1) - 0.5) * 90 * dt, y = (e.fy != null ? e.fy : e.y + 18) - 130 * h(2) * dt + 330 * dt * dt; if (h(3) < u || y > (e.fy || e.y + 18) + 3) continue; fxPx(q, Math.round(x), Math.round(y), i & 1 ? '#d49c58' : '#ffe0ac'); fxPx(q, Math.round(x) + 1, Math.round(y), '#94602f'); }
};
// it goes round you, and hangs about
const WLR_FUG = ['#3c3420', '#746430', '#a89448', '#d8c880', '#f8f0c8'];
FX_KINDS.wlrPuff = (q, e, u, dt) => {
  const T = WLR_FUG, f = bxFade(u, 0.5), R = e.R, g = 1 - Math.exp(-dt * 5); for (let j = 0; j < 4; j++) { const s = j & 1 ? 1 : -1, w = R * (0.24 + 0.05 * (j > 1 ? 1 : 0)), cx = e.x + s * R * (0.42 + 0.34 * g) + (j > 1 ? R * 0.1 * s : 0), cy = e.y + (j > 1 ? R * 0.36 : -R * 0.3) - 10 * dt, pts = []; for (let i = 0; i <= 14; i++) { const z = i / 14, a = (s > 0 ? Math.PI : 0) + s * (-0.5 + 5 * z) + dt * 1.6 * s, r = w * (1.15 - 0.66 * z); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(0.5, R * 0.1 * Math.sin(Math.PI * clamp(0.12 + z * 0.8, 0, 1)))]); } bxStroke(q, pts, T, f, e.seed + j, 0.8); }
};
// a forehead
FX_KINDS.wlrShove = (q, e, u, dt) => {
  const T = ['#3c2018', '#8c5040', '#d89c6c', '#ffdcb4', '#ffffff'], f = bxFade(u, 0.4), R = e.R, d = e.dir; for (let j = 0; j < 3; j++) { const s = dt - j * 0.028, o = bxPop(s, 0.05), g = 1 - Math.exp(-Math.max(0, s) * 9); if (s <= 0) continue; const x = e.x + d * (R * (0.1 - 0.36 * j) + 26 * g), r = R * (0.92 - 0.22 * j) * o, pts = []; for (let i = 0; i <= 12; i++) { const a = (i / 12 - 0.5) * 2.1; pts.push([x + d * (Math.cos(a) - 0.7) * r * 0.62, e.y + Math.sin(a) * r * 0.86, Math.max(0.4, R * (0.14 - 0.03 * j) * Math.cos(a * 1.1) * (1 - 0.4 * u))]); } bxStroke(q, pts, T, f, e.seed + j, 1); }
};
if (typeof EnPaint !== 'undefined') for (const k of ['wlrSlap', 'wlrBite', 'wlrPuff', 'wlrShove']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);

// ---------------------------------------------------------------- the rest of it
// boards going up and down in a line, away from where he landed
function wlrBoards(x, y, t0, s = 1) { sfkStand(t0, 0.6, () => y - 40, (q, z) => { for (let i = -7; i <= 7; i++) { const d = Math.abs(i), k = z - d * 0.022; if (k <= 0 || k > 0.3) continue; const h = Math.round(9 * s * (1 - d / 9) * Math.sin(Math.PI * k / 0.3)), X = Math.round(x + i * 17 - 8), Y = Math.round(y + 3 + (i & 1) * 3); if (h < 1) continue; se5Px(q, X, Y - h, '#ffe0ac', 16, 1); se5Px(q, X, Y - h + 1, '#c08044', 16, 2); se5Px(q, X, Y - h + 3, '#1c0c08', 16, h); } }); }
// lumps of cloud, or of smoke. L: [x, y, how big, how far gone (0 to 1), its own number, light?]. T: five tones, dark first
function se5Lobes(q, L, T) {
  for (let pass = 0; pass < 3; pass++) for (const [x, y, r, gone, i, lt] of L) {
    if (gone >= 1 || r < 0.6) continue; const rr = r - pass * r * 0.3, ox = -pass * r * 0.16, oy = -pass * r * 0.24, c = T[pass + (lt ? 1 : 0)]; for (let yy = -Math.ceil(rr); yy <= rr; yy++) {
      const w0 = Math.sqrt(Math.max(0, rr * rr - yy * yy)), lw = w0 * (0.92 + 0.24 * Math.sin(yy * 0.8 + i * 1.7)), w = Math.max(lw, w0 * (0.92 + 0.24 * Math.sin(yy * 0.7 + i * 2.9))); let x0 = null; for (let xx = -Math.ceil(w); xx <= w + 1; xx++) {
        const e2 = Math.hypot(xx, yy) > rr - 1.4, X1 = Math.round(x + xx), Y1 = Math.round(y + yy), on = (xx < 0 ? -xx <= lw : xx <= w) && hash2(X1 >> 1, Y1, i) > gone * 1.5 - 0.35 * (1 - Math.hypot(xx, yy) / rr) && (pass === 2 ? yy < rr * 0.2 : pass === 1 ? !e2 || (X1 + Y1) & 1 : e2 ? hash2(X1, Y1, i) > 0.35 : (X1 & 1) === (Y1 & 1) || i % 3 === 0); if (on && x0 == null) x0 = xx; else if (!on && x0 != null) { se5Px(q, x + ox + x0, y + oy + yy, c, xx - x0, 1); x0 = null; } } }
  }
}
// the cloud. It leaves him all at once and gets there in its own time
function wlrCloud(V, a, X, bl) {
  const { av } = X, b = a.blows[0], M = av.wlrM || { x: av.x - 50, y: av.y - 34 }, g = X.tv(b), N = 20, x1 = g.x + 2, y1 = g.y - 24, L = b.L - bl; sfkStand(bl, L + 1.5, () => g.y + 6, (q, s) => {
    const k = clamp(s / L, 0, 1), gone = clamp((s - L - 0.12) / 0.95, 0, 1), Q = []; for (let i = 0; i < N; i++) { const h = j => hash2(i, j, 5); if (s < 0.02 + 0.09 * h(4)) continue; const k2 = clamp(k * (0.72 + 0.5 * h(1)) - 0.12 * h(4), 0, 1.06), m = 1 - Math.pow(1 - Math.min(1, k2), 1.7), sp = 6 + 26 * m + 16 * gone; Q.push([lerp(M.x, x1, m) + (h(2) - 0.5) * sp * 1.7 - 14 * gone, lerp(M.y, y1, m) + (h(3) - 0.5) * sp * 1.2 - 12 * gone - 5 * Math.sin(s * 3 + i), (3.5 + 8.5 * m) * (0.7 + 0.6 * h(5)) * (1 + 0.35 * gone), gone, i, h(7) > 0.6]); } se5Lobes(q, Q, WLR_FUG);
  });
  // and somebody he had earlier
  sfkStand(bl + 0.02, 6, () => av.y + 7, (q, s) => { const T = 0.62, x = M.x - 74 * Math.min(1, s / T) - (s > T ? 9 * (1 - Math.exp(-(s - T) * 6)) : 0), k = Math.min(1, s / T), z = s < T ? lerp(M.y, av.y + 6, k) - 34 * 4 * k * (1 - k) * 0.6 : av.y + 6 - Math.max(0, 7 * Math.sin(Math.min(1, (s - T) / 0.2) * Math.PI)), a = s < T + 0.2 ? s * 15 : (T + 0.2) * 15 - ((T + 0.2) * 15 % Math.PI), c = Math.cos(a), d = Math.sin(a), P = (i, j, col) => se5Px(q, x + i * c - j * d, z + (i * d + j * c), col); if (s > 5.4 && hash2(Math.floor(s * 20), 1, 1) < (s - 5.4) / 0.6) return; for (let i = -6; i <= 5; i++) P(i, 0, '#fffcec'); for (const i of [-3, -1, 1, 3]) for (let j = 1; j <= 3 - Math.abs(i) * 0.3; j++) { P(i, -j, '#f4e4bc'); P(i, j, '#ccb48c'); } for (let j = -2; j <= 2; j++) { P(6, j, '#fffcec'); if (Math.abs(j) < 2) P(7, j, '#fffcec'); P(-7, j, Math.abs(j) > 0 ? '#f4e4bc' : '#ccb48c'); } P(6, -1, '#30202c'); });
}
// wet, all the way along
function wlrWet(V, av, t0, t1) { const L = []; sfkStand(t0, t1 - t0 + 1.4, () => -2e5, (q, s, t) => { const f = av.p && av.p.fl > 0.5 ? 1 : -1; if (t < t1 && (!L.length || Math.abs(av.x - L[L.length - 1].x) > 3)) L.push({ x: av.x, y: av.y, t }); for (const p of L) { const z = (t - p.t) / 1.4; if (z > 1) continue; for (let j = 0; j < 4; j++) { const h = hash2(p.x, j, 3); if (h < z) continue; se5Px(q, p.x - f * 20 + (h - 0.5) * 6, p.y - 3 + j * 2, z < 0.12 ? '#ffffff' : z < 0.4 ? '#a0dcdc' : '#5c8c98', 5 + 5 * h, 1); } } }); sfkStand(t0, t1 - t0 + 0.4, () => av.y + 3, (q, s, t) => { const f = av.p && av.p.fl > 0.5 ? -1 : 1; for (let i = 0; i < 16; i++) { const c = (s * 3.4 + i * 0.37) % 1, h = j => hash2(i, j + Math.floor(s * 3.4 + i * 0.37), 7); if (t - c * 0.3 > t1) continue; se5Px(q, av.x + f * (44 - 26 * c - 20 * h(1)), av.y - 2 - 22 * h(2) * c * 2 + 34 * c * c, c < 0.3 ? '#ffffff' : '#a0dcdc', h(3) > 0.6 ? 2 : 1, 1); } }); }
ART.walrus.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return; at('up', T0 + 0.08, q => play('wlrGrunt', q, { k: 1.15, L: 0.26 }));
  if (id === 'wlrFlop') {
    at('re', T0 + S.up - 0.24, q => play('wlrGrunt', q, { L: 0.6, k: 0.9 })); at('hu', T0 + S.up + 0.02, q => play('wlrFuff', q)); X.pre(0, 0.1, 'w', (b, q) => play('swfSlap', q, { k: 0.7 }));
    X.hit(0, (b, x, y, o) => { play('wlrSlap', b.L); play('wlrThud', b.L + 0.03); shake(t, 11, 0.36); V.punch = { t0: t, amp: 0.06, x, y }; const X1 = av.x - 50; wlrBoards(X1, av.y, b.L + 0.01, 1.2); se5Jolt(V, X1, b.L, 13, X.tv(b).u); Fx.dust({ x: X1 - 20, y: av.y + 2, dir: -1, n: 8, t0: b.L }); Fx.dust({ x: X1 + 26, y: av.y + 2, dir: 1, n: 8, t0: b.L }); if (!o) light(x, y, 60, t, 0.22, 0.24, [255, 210, 150]); });
  }
  if (id === 'wlrTusks') {
    B.forEach((b, i) => { X.pre(i, 0.42, 'r', (q, z) => play('wlrGrunt', z, { k: 1 - 0.12 * i, L: 0.4 })); X.pre(i, 0.1, 's', (q, z) => play('swfPoint', z, { k: 0.5, g: 0.7 })); X.hit(i, (q, x, y) => { play('wlrTusk', q.L + 0.02, { k: i ? 0.86 : 1 }); play('wlrThud', q.L + 0.04, { g: 0.55, k: 1.2 }); shake(t, i ? 8 : 6, 0.24); se5Jolt(V, av.x - 44, q.L, i ? 7 : 5, X.tv(q).u); const p = av.wlrT || { x, y: u.y }; Fx.kind('a4Splint', { x: p.x, y: X.tv(q).y + 2, R: 22 + 8 * i, n: 6, seed: 3 + i, T: SE5_WD, t0: q.L + 0.02, life: 0.5, dir }); }); });
    if (S.one && B[0].grade) at('ya', B[0].L + 0.56, q => { play('wlrFuff', q); play('wlrSnore', q + 0.12, { L: 0.5, g: 0.8 }); });
  }
  if (id === 'wlrBelch') {
    const bl = T0 + S.bl; at('gu', T0 + S.go + 0.34, q => play('wlrGurgle', q, { L: S.bl - S.go - 0.44 })); at('sn', bl - 0.16, q => play('wlrFuff', q, { g: 1.2 })); at('be', bl, q => { play('wlrBelch', q); play('wlrBone', q + 0.62); shake(q, 5, 0.4); wlrCloud(V, a, X, bl); { const m = av.wlrM; if (m) for (let i = 0; i < 5; i++) Fx.dust({ x: m.x - 4 - i * 7, y: m.y + 6, dir: -1, n: 2, t0: q + 0.04 + i * 0.06 }); } }); X.hit(0, (b, x, y) => { V.punch = { t0: t, amp: 0.03, x, y }; });
  }
  if (id === 'wlrBudge') {
    const go = T0 + S.go, b = B[0]; at('ga', go - 0.34, q => play('wlrGrunt', q, { L: 0.36, k: 0.8 })); at('go', go + 0.02, q => { play('wlrThud', q, { g: 0.7, k: 1.1 }); play('wlrSlide', q, { L: S.T - S.go + 0.36 }); shake(q, 6, 0.2); wlrBoards(u.x, u.y, q, 0.6); wlrWet(V, av, q, b.L + 0.36); });
    X.hit(0, (q, x, y) => { play('wlrThud', q.L, { k: 1.3 }); shake(t, 10, 0.34); V.punch = { t0: t, amp: 0.06, x, y }; Fx.dust({ x, y: u.y + 2, dir: -1, n: 8, t0: q.L }); }); if (!b.grade) return;
    if (a.wlrStop) { at('no', b.L + 0.2, q => { play('wlrGrunt', q, { k: 1.7, L: 0.2 }); V.num(u, null, 0, 'BLOCKED HIM', 'slow', q); }); at('bk', b.L + 0.48, q => { play('wlrSlide', q, { L: 0.66, g: 0.8 }); wlrWet(V, av, q, b.L + 1.14); }); at('en', b.L + 1.16, q => { play('wlrThud', q, { g: 0.8 }); shake(q, 6, 0.24); wlrBoards(u.x, u.y, q, 0.7); se5Jolt(V, u.x, q, 5); }); }
    else at('ly', b.L + 1.56, q => { play('wlrThud', q); play('wlrGrunt', q + 0.16, { k: 0.8, L: 0.5 }); shake(q, 8, 0.3); wlrBoards(u.x, u.y, q, 0.9); se5Jolt(V, u.x, q, 8); });
  }
  if (id === 'wlrBack') { at('ya', T0 + 0.4, q => { play('wlrFuff', q); play('wlrSnore', q + 0.08, { L: 0.36 }); }); at('ly', T0 + S.back, q => { play('wlrThud', q); play('wlrGrunt', q + 0.16, { k: 0.8, L: 0.5 }); shake(q, 8, 0.3); wlrBoards(av.x, av.y, q, 0.9); se5Jolt(V, av.x, q, 6); }); }
};
ART.walrus.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor), b = a.blows[0]; if (!S || !v) return null; if (a.id === 'wlrBudge') { const g = b.tgt || a.target, x1 = Math.max(v.x + 76, t < b.L ? a.actor.x + 40 : 0); return se5Frame(V, a, t, c, Math.min(g.x, v.x - 70) - 84, Math.max(x1, g.x + 190), { z: 1.42, up: 56, y: g.y, ease: 5, stay: 1.1 }); }
  if (!b) return se5Bare(V, a, t, c, 150, 560, (S.back || 2) + 0.5); const g = b.tgt || a.target; return se5Frame(V, a, t, c, (a.id === 'wlrBelch' ? g.x : Math.min(g.x, v.x)) - 80, v.x + 84, { z: 1.5, up: a.id === 'wlrFlop' ? 58 : 50, y: g.y, ease: 5 });
};
// whoever he's pushing: they go where his forehead goes, and hop home when he has gone back for his lie down
SE5_POS.push((v, t) => {
  const F = View.F, a = F && (F.act || View.shownLast(t)), K = a && a.wlrTake; if (!K || K.id !== v.u.id || t < K.t0 || a.actor.down && t < K.t0) return null; const w = View.of(a.actor), x0 = v.u.x; if (!w) return null; if (t < K.up) { const x = Math.max(K.x1, Math.min(x0, w.x - 70)); K.x = K.x == null ? x : Math.min(K.x, x); return { x: K.x, y: v.u.y, up: 0 }; }
  const k = clamp((t - K.up) / 0.36, 0, 1); if (k >= 1) return null; return { x: Math.round(lerp(K.x ?? K.x1, x0, lerp(k, smooth(k), 0.6))), y: v.u.y, up: 15 * Math.sin(Math.PI * k) };
});
{
  const s0 = ART.walrus.state; ART.walrus.state = function (v, p, t, a) {
    const r = s0.call(this, v, p, t, a); if ((p.wg || 0) > 0.4) { const n = Math.floor((p.wk || 0) + 0.28); if (v.wlrN != null && n !== v.wlrN && Math.abs(n - v.wlrN) === 1 && t - (v.wlrNt || -9) > 0.08) { v.wlrNt = t; Sfx.play('wlrPad', 0); View.shake = { t0: t, amp: 2, dir: 0, len: 0.1 }; Fx.dust({ x: v.x - (p.fl > 0.5 ? 1 : -1) * 22, y: v.y + 1, dir: 1, n: 2, t0: t }); } v.wlrN = n; } else v.wlrN = null;
    if (!a && !v.u.down && v.wlrDz > 0.9 && t - (v.wlrSn || -9) > 2.6 && View.F.phase === 'menu') { v.wlrSn = t; Sfx.play('wlrSnore', 0, { g: 0.4, L: 0.7 }); }
    const s = v.wlrArT, F = View.F, in0 = F.arrive && F.arrive[v.u.id]; if (in0 != null && t < in0 + 1.72 && s != null) { v.clipY = (typeof osRail === 'function' ? osRail(clamp(v.x, 0, 640)) : 191) + (s < 1.3 ? 3 : 26 * (s - 1.3) / 0.3 + 3); v.shK = 0; v.stir = null; if (s > 1.62) v.clipY = null; } return r;
  };
}
if (typeof clbIcons === 'function') clbIcons(A => { A.wlrLow = { pal: { a: '#e4ac84', b: '#8c5040', c: '#442224', d: '#fffcec', e: '#7cb0ec' }, rows: ['.......', '...aab.', '..aabbb', '.adabbc', '.d.dbcc', '......e', 'eeeeeee'] }; });

// ---------------------------------------------------------------- how he comes, and how he goes
// one flipper over the rail. Then the other. He has a look at who's in, and comes aboard all at once
ARRIVE.walrus = { len: 2.7, there: false, keys: [[0, 'clA', 0], [0.86, 'clA', 0], [1.1, 'yawn2', 0.2], [1.3, 'clB', 0.22, 'in'], [1.58, 'clC', 0.2, 'out'], [1.9, 'lay', 0.1, 'in'], [2.3, 'low', 0.3], [2.7, 'idle', 0.3]],
  at: (v, s) => { v.wlrArT = s; const rl = (typeof osRail === 'function' ? osRail(clamp(v.u.x + 20, 0, 640)) : 191) + 21 - v.u.y; if (s < 1.34) { const k = 1 - Math.pow(1 - clamp(s / 0.7, 0, 1), 2), b = s > 0.36 && s < 0.6 ? 7 * Math.sin(Math.PI * (s - 0.36) / 0.24) : 0; return { dx: 20, dy: rl + 74 * (1 - k) + b }; } const k = clamp((s - 1.34) / 0.52, 0, 1); return { dx: lerp(20, 0, k), dy: lerp(rl, 0, k * k) - 30 * 4 * k * (1 - k) }; },
  cues: [[0.1, () => { Sfx.play('se5Splash', 0, { g: 0.4, k: 0.8 }); }], [0.3, (V, v, t) => { Sfx.play('swfSlap', 0, { k: 0.6 }); V.shake = { t0: t, amp: 3, dir: 0, len: 0.16 }; }], [0.62, (V, v, t) => { Sfx.play('swfSlap', 0, { k: 0.5 }); Sfx.play('wlrGrunt', 0.1, { L: 0.3 }); V.shake = { t0: t, amp: 4, dir: 0, len: 0.16 }; }], [1.2, () => Sfx.play('wlrGrunt', 0, { L: 0.5, k: 0.8 })], [1.86, (V, v, t) => { Sfx.play('wlrThud', 0, { g: 1.1 }); V.shake = { t0: t, amp: 11, dir: 0, len: 0.4 }; wlrBoards(v.u.x, v.u.y, t, 1.3); se5Jolt(V, v.u.x, t, 13); se5Splash(v.u.x + 10, v.u.y + 2, t, 0.9, { floor: true }); for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 34, y: v.u.y + 2, dir: d, n: 8, t0: t }); }], [2.3, () => Sfx.play('wlrFuff', 0)]] };
WLR_POSES.yawn2 = Object.assign({}, WLR_POSES.clA, { na: -84, ht: -10, ey: 1, cy: -17 });
// he was mostly asleep already. The deck runs down to his end, and so does he
FALL.walrus = { len: 3, lie: 0, at: (v, s) => { const k = clamp((s - 1.5) / 1.5, 0, 1); v.wlrOff = k; return { dx: (700 - v.u.x) * k * k, dy: 0 }; }, keys: [[0, 'hurt', 0.06, 'out'], [0.3, 'up', 0.18], [0.62, 'yawn', 0.26], [1.02, 'slp', 0.34, 'in'], [3, 'slp', 0]],
  cues: [[0.02, () => Sfx.play('wlrGrunt', 0, { k: 1.3, L: 0.2 })], [0.44, () => Sfx.play('wlrFuff', 0)], [1.0, (V, v, t) => { Sfx.play('wlrThud', 0, { g: 0.7 }); V.shake = { t0: t, amp: 6, dir: 0, len: 0.24 }; wlrBoards(v.u.x - 20, v.u.y, t, 0.6); }], [1.16, () => Sfx.play('wlrSnore', 0, { L: 0.7 })], [1.6, (V, v, t) => { Sfx.play('wlrSlide', 0, { L: 1.3, g: 0.7 }); wlrWet(V, v, t, t + 1.3); }], [2.0, () => Sfx.play('wlrSnore', 0, { L: 0.7, g: 0.8 })], [2.95, () => Sfx.play('se5Splash', 0, { g: 0.7, k: 0.7 })]] };
