'use strict';
// THE SWORDFISH (area 5 act 1, plan 77), its effects and sounds. First what the act's five common enemies share (se5): sea water, broken boards, a hole in the deck.

const SE5_FOAM = ['#ffffff', '#c8f0ec', '#78b8c4', '#2c6c88'], SE5_WAT = ['#0c2c48', '#1c5878', '#3c94ac', '#a0dcdc', '#ffffff'], SE5_WD = ['#1c0c08', '#54301c', '#94602f', '#d49c58', '#ffe0ac'];
// a camera for a planned move that holds from x0 to x1 and never loses the feet of anybody in the party off the bottom
function se5Frame(V, a, t, c, x0, x1, o) { const r = sfkFrame(V, a, t, c, x0, x1, o); if (!r) return r; const H = V.F.living('hero'), lo = Math.max(FIGHT_Y, ...H.map(h => h.y)) + 15; r.y = Math.min(AH - AH / 2 / r.z, Math.max(r.y, lo - AH / 2 / r.z)); return r; }
// the same for a move that hits nobody (the clock is done with those at once, and sfkFrame lets go): T, how long it holds
function se5Bare(V, a, t, c, x0, x1, T, o = {}) { if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const s = t - a.t0, k = smooth(clamp(s / 0.45, 0, 1)) * (1 - smooth(clamp((s - T) / 0.6, 0, 1))); if (k <= 0) return null; const z = clamp(AW / (x1 - x0), 1, o.z || 1.3), y = Math.min(AH - AH / 2 / z, Math.max((o.y || FIGHT_Y) - (o.up || 56), Math.max(FIGHT_Y, ...V.F.living('hero').map(h => h.y)) + 15 - AH / 2 / z)); return { z: lerp(c.z, z, k), x: lerp(c.x, (x0 + x1) / 2, k), y: lerp(c.y, y, k) }; }
const se5Px = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// sea water thrown up at (x, y); s how much. floor: it lands on the deck and runs
const se5Splash = (x, y, t0, s = 1, o = {}) => { Fx.kind('a4Splash', { x, y, w: 42 * s, h: 46 * s, n: Math.round(14 * s) + 4, dir: o.dir || 0, seed: o.seed || 5 + Math.round(t0 * 9) % 7, T: SE5_FOAM, t0: t0 - 0.03, life: 0.66 }); if (o.floor) Fx.kind('a4Ripple', { floor: true, x, y: y + 1, r: 34 * s, seed: 3, T: SE5_FOAM, t0, life: 0.7 }); };
// a hole somebody's nose made: it's there for the rest of the fight (the last four of them)
function se5Hole(V, x, y, t0, big) {
  const F = V.F, L = F.se5Ho || (F.se5Ho = []), H = { x: Math.round(x), y: Math.round(y), t0, big }; L.push(H); if (L.length > 4) L.shift().t1 = t0 + 0.5; (V.props = V.props || []).push({ F, t0, t1: 1e9, y: () => -3e5, draw: (q, t) => {
    if (H.t1 && t > H.t1) return; const W = big ? 13 : 8, Hh = big ? 3 : 2; for (let j = -Hh; j <= Hh; j++) { const w = Math.round(W * Math.sqrt(1 - j * j / (Hh * Hh + 2)) + 2 * hash2(j, H.x, 4)); se5Px(q, H.x - w, H.y + j, j < -Hh + 1 ? '#080610' : '#0c1a2c', w * 2, 1); } for (let i = 0; i < 4; i++) if (hash2(i, Math.floor(t * 3), 7) < 0.5) se5Px(q, H.x - W * 0.6 + i * W * 0.4, H.y + (i & 1), '#4c94ac', 2, 1);
    for (let i = 0; i < (big ? 9 : 6); i++) { const h = k => hash2(i, k, H.x), z = i / (big ? 8 : 5) * 2 - 1, l = 3 + (big ? 7 : 4) * h(1), up = i % 3 ? -1 : -0.3, X = H.x + z * W; for (let k = 0; k < l; k++) se5Px(q, X + z * k * 0.7, H.y + (i & 1 ? 1 : -1) + up * k, k > l - 2 ? '#f0c484' : k ? '#9c6030' : '#40200f', 2, 1); } } });
}
Object.assign(SOUNDS, {
  se5Splash(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.noise(t, 0.16, { filter: 'lowpass', f0: 3600 * k, f1: 900, q: 0.6, gain: 0.34 * g, attack: 0.003 }); S.noise(t + 0.05, 0.7, { filter: 'bandpass', f0: 2400 * k, f1: 700, q: 0.7, gain: 0.16 * g, attack: 0.05 }); S.thump(t, { f0: 130 * k, f1: 42, dur: 0.24, gain: 0.34 * g }); for (let i = 0; i < 5; i++) S.pluck(t + 0.16 + 0.07 * i + 0.02 * (i % 2), { f: (700 + 170 * ((i * 3) % 5)) * k, gain: 0.02 * g, dur: 0.05 }); },
  se5Plank(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; for (const [d, f] of [[0, 1], [0.012, 1.5], [0.03, 0.72]]) S.burst(t + d, { dur: 0.03, f: 620 * f * k, q: 1.4, gain: 0.44 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 2200 * k, f1: 600, q: 0.8, gain: 0.3 * g, attack: 0.001 }); S.thump(t, { f0: 170 * k, f1: 60, dur: 0.16, gain: 0.5 * g }); for (let i = 0; i < 4; i++) S.burst(t + 0.12 + 0.06 * i, { dur: 0.016, f: (900 + 260 * (i * 2 % 3)) * k, q: 3, gain: 0.08 * g }); },
  se5Creak(S, t, o = {}) { const L = o.L || 0.5, g = o.g || 1, n = Math.max(4, Math.round(L * 13)); for (let i = 0; i < n; i++) S.noise(t + L * i / n, 0.07, { filter: 'bandpass', f0: (260 + 90 * (i / n) + 40 * (i % 3)) * (o.k || 1), f1: 300, q: 9, gain: 1.5 * g, attack: 0.012 }); },
  swfHiss(S, t, o = {}) { const L = o.L || 0.5; S.noise(t, L, { filter: 'bandpass', f0: 1300, f1: 3800, q: 1.6, gain: 0.13 * (o.g || 1), attack: L * 0.7 }); S.noise(t, L, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.1, attack: L * 0.6 }); },
  swfLeap(S, t) { S.noise(t, 0.3, { filter: 'highpass', f0: 1500, f1: 3400, gain: 0.2, attack: 0.004 }); S.swish(t + 0.03, { dur: 0.4, f0: 500, fp: 2600, f1: 1200, q: 1.6, gain: 0.3, peak: 0.7 }); S.thump(t, { f0: 150, f1: 60, dur: 0.18, gain: 0.3 }); },
  swfPoint(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.1, f0: 2400 * k, fp: 8200 * k, f1: 3600, q: 2.2, gain: 0.3 * (o.g || 1), peak: 0.7 }); S.ring(t + 0.06, { f: 2350 * k, dur: 0.22, gain: 0.03, parts: [1, 1.9] }); },
  swfSlap(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.016, f: 1100 * k, q: 0.8, gain: 0.36 }); S.noise(t, 0.08, { filter: 'bandpass', f0: 1500 * k, f1: 500, q: 0.9, gain: 0.24, attack: 0.001 }); S.thump(t, { f0: 170 * k, f1: 80, dur: 0.08, gain: 0.24 }); },
  // a ruler on the edge of a desk
  swfTwang(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 15; i++) S.pluck(t + i * (0.036 - i * 0.0009), { f: 176 - i * 3, gain: 0.17 * g * Math.pow(0.84, i), dur: 0.06 }); S.tone(t, 0.55, { type: 'triangle', f0: 178, f1: 132, gain: 0.1 * g, attack: 0.002 }); },
  swfPop(S, t) { S.tone(t, 0.09, { type: 'sine', f0: 190, f1: 620, gain: 0.26, attack: 0.004 }); S.burst(t + 0.05, { dur: 0.02, f: 800, q: 1.2, gain: 0.3 }); S.noise(t + 0.04, 0.12, { filter: 'bandpass', f0: 1800, f1: 700, q: 1, gain: 0.16, attack: 0.002 }); },
});

// ---------------------------------------------------------------- its own shapes. T: five tones, dark to light
// the water it brought with it, opened down the middle by its nose: two long curling banks of it, and nothing between them
FX_KINDS.swfBow = (q, e, u, dt) => {
  const T = e.T || SE5_WAT, o = bxPop(dt, 0.05), f = bxFade(u, 0.42), R = e.R, a = e.a || 0, ca = Math.cos(a) * e.dir, sa = Math.sin(a), g = easeOut(clamp(dt / 0.3, 0, 1)), P = (k, s) => [e.x + ca * k - sa * s, e.y + sa * k + Math.abs(ca) * s];
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const pts = [], k0 = 0.75 * smooth((u - 0.4) / 0.6); for (let i = 0; i <= 16; i++) { const z = i / 16; if (z < k0 - 0.02) continue; const k = R * (1.02 - 2.3 * z * o) - j * R * 0.2, w = Math.pow(z, 0.62) * R * (0.5 + 0.26 * g - j * 0.24) * o, c = R * 0.24 * Math.max(0, z - 0.66) * 3 * g; pts.push([...P(k + c * 0.6, s * (w - c * 0.5)), Math.max(0.5, R * (j ? 0.05 : 0.12) * Math.sin(Math.PI * clamp(z * 0.86 + 0.08, 0, 1)) * (1 - 0.4 * u))]); } if (pts.length > 1) bxStroke(q, pts, j ? [T[1], T[2], T[2], T[3], T[3]] : T, f, e.seed + j + s, 0.9); }
  for (let i = 0; i < 18; i++) { const h = j => hash2(i, j, e.seed), s = i & 1 ? 1 : -1, k = R * (0.4 - 1.5 * h(1)), w = R * (0.5 + 0.5 * h(2)) * g + 60 * dt * h(5), [x, y] = P(k, s * w), r = h(3) > 0.6 ? 2 : 1; if (h(4) < u * 1.2 - 0.1) continue; fxPx(q, Math.round(x), Math.round(y + 90 * dt * dt), T[4]); if (r > 1) fxPx(q, Math.round(x) + 1, Math.round(y + 90 * dt * dt), T[3]); }
};
// the deck, coming up: boards on end all round, leaning out, nails still in them, and the sea behind them
FX_KINDS.swfDeck = (q, e, u, dt) => {
  const R = e.R, T = e.T || SE5_WD, f = bxFade(u, 0.62), go = Math.max(0, dt - 0.02), n = 8, L = []; for (let i = 0; i < n; i++) { const z = i / (n - 1) * 2 - 1; L.push([z, i]); } L.sort((p, o) => Math.abs(p[0]) - Math.abs(o[0]));
  for (const [z, i] of L) {
    const h = k => hash2(i, k, e.seed), sp = 1 - Math.exp(-go * 9), up = R * (0.3 + 0.55 * (1 - z * z) + 0.3 * h(1)) * sp * 1.5 - 210 * go * go * (0.6 + 0.6 * h(5)), X = e.x + z * R * (0.35 + 0.66 * sp), Y = e.fy - 4 - up, a = -Math.PI / 2 + z * (0.5 + 1.2 * sp) + (h(2) - 0.5) * 4.4 * go, l = R * (0.42 + 0.3 * h(3)), w = R * (0.085 + 0.03 * h(4)), c = Math.cos(a), s = Math.sin(a), lit = c > 0 ? 1 : -1;
    for (let j = -w; j <= w; j += 0.6) { const c0 = 4 * hash2(Math.floor((j + w) / 1.6), i, 3), c1 = 8 * hash2(Math.floor((j + w) / 1.6), i, 8); for (let r = -l + c0; r <= l - c1; r += 0.7) { const x = Math.round(X + c * r - s * j), y = Math.round(Y + s * r + c * j); if (!bxKeep(x, y, f, e.seed)) continue; const k = j / w * lit; fxPx(q, x, y, r > l - c1 - 1.6 || r < -l + c0 + 1 ? T[4] : k < -0.55 ? T[3] : k > 0.5 ? T[0] : hash2(Math.floor(r / 6), i * 5 + Math.floor(j), e.seed) < 0.24 ? T[1] : T[2]); } } const nx = Math.round(X + c * l * 0.5), ny = Math.round(Y + s * l * 0.5); if (f < 0.3) { fxPx(q, nx, ny, '#a4ccd8'); fxPx(q, nx + 1, ny, '#2c4458'); }
  }
  for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, e.seed + 9), vx = (h(1) - 0.5) * 150, vy = 130 + 190 * h(2), y = e.fy - vy * go + 420 * go * go; if (y > e.fy + 2 || go <= 0) continue; const x = e.x + vx * go + (h(3) - 0.5) * 14; fxPx(q, Math.round(x), Math.round(y), SE5_FOAM[i % 3]); fxPx(q, Math.round(x), Math.round(y) + 1, SE5_FOAM[2]); }
};
// a point, exactly: one long line through them and four short ones round where it went in
FX_KINDS.swfTouch = (q, e, u, dt) => {
  const T = e.T || SWF_ST, o = bxPop(dt, 0.045), f = bxFade(u, 0.45), R = e.R, a = e.a || 0, ca = Math.cos(a) * e.dir, sa = Math.sin(a), g = 1 - Math.exp(-dt * 12); bxStroke(q, [[e.x - ca * R * 1.1 * o, e.y - sa * R * 1.1 * o, 0.4], [e.x + ca * R * 0.2, e.y + sa * R * 0.2, 2.6 * (1 - u)], [e.x + ca * R * 1.5 * o, e.y + sa * R * 1.5 * o, 0.3]], T, f, e.seed, 1);
  for (let i = 0; i < 4; i++) { const b = a + Math.PI / 4 + i * Math.PI / 2 + 0.12, c = Math.cos(b) * e.dir, s = Math.sin(b), r0 = R * (0.3 + 0.26 * g), r1 = R * (0.62 + 0.34 * g) * o; if (r1 > r0) bxStroke(q, [[e.x + c * r0, e.y + s * r0, 0.6], [e.x + c * lerp(r0, r1, 0.4), e.y + s * lerp(r0, r1, 0.4), R * 0.075 * (1 - 0.5 * u)], [e.x + c * r1, e.y + s * r1, 0.3]], T, f, e.seed + i, 1); }
};
const SWF_ST = ['#1c2c50', '#3464c0', '#7cb0ec', '#d0ecff', '#ffffff'];
if (typeof EnPaint !== 'undefined') for (const k of ['swfBow', 'swfDeck', 'swfTouch']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);

// ---------------------------------------------------------------- where it cuts the water, all fight long
function swfWorld(v) {
  sfkProp(v, 'wake', () => -3.6e5, (q, t) => {
    if (v.swfM !== 1 || v.u.down && v.fallT != null) return; const p = v.edgP; if (!p) return; const L = v.swfWk || (v.swfWk = []); if (!L.length || t - L[L.length - 1].t > 0.03) L.push({ t, x: v.x, k: p.y < 0 && !(p.hid > 0.5) ? 1 : 0, d: p.fl > 0.5 ? -1 : 1 }); if (t < L[L.length - 1].t) L.length = 0; while (L.length && t - L[0].t > 1.1) L.shift();
    for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], g = (t - B.t) / 1.1; if (!A.k || !B.k || Math.abs(A.x - B.x) > 40) continue; const y = swfRail(B.x) - 1 - Math.round(7 * g), n = Math.abs(B.x - A.x) + 1; for (let k = 0; k < n; k++) { const X = Math.round(lerp(A.x, B.x, k / n)); if (hash2(X, 3, 5) < g * 1.1) continue; se5Px(q, X, y, g < 0.25 ? '#ffffff' : g < 0.55 ? '#a0dcdc' : '#3c94ac', 2, 1); if (g < 0.4) se5Px(q, X, y + 2, '#3c94ac', 2, 1); } }
    if (p.y < 0 && !(p.hid > 0.5) && p.cu < 0.5) { const y = swfRail(v.x) - 1, d = p.fl > 0.5 ? -1 : 1; for (let i = -24; i < 26; i++) { const z = Math.sin(i * 0.5 + t * 9); if (z > -0.3) se5Px(q, v.x + d * i, y - (z > 0.6 ? 1 : 0), z > 0.4 ? '#ffffff' : '#a0dcdc', 1, 1); } }
  });
}
// water running off it as it goes
function swfDrip(v, t0, t1) { sfkStand(t0, t1 - t0 + 0.5, () => v.y + 1, (q, s, t) => { const L = v.swfDr || (v.swfDr = []); if (L.a !== t0) { L.length = 0; L.a = t0; } if (t < t1 && v.swfMd && (!L.length || t - L[L.length - 1].t > 0.012)) { const n = L.length, a = v.swfMd, b = v.swfTl || a, k = hash2(n, 1, 6); L.push({ t, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + 5, vx: (hash2(n, 2, 6) - 0.3) * 60, vy: -20 - 50 * hash2(n, 3, 6), r: hash2(n, 4, 6) > 0.7 ? 2 : 1 }); } for (const d of L) { const z = t - d.t; if (z < 0 || z > 0.5) continue; const y = d.y + d.vy * z + 300 * z * z; se5Px(q, d.x + d.vx * z, y, z < 0.12 ? '#ffffff' : z < 0.3 ? '#a0dcdc' : '#3c94ac', d.r, d.r + (z > 0.15 ? 1 : 0)); } }); }
// the line its sword leaves: straight, thin, white at the front
function swfTrail(q, v, t) { const L = v.swfTk; if (!L || L.length < 2) return; if (BOOST) { a5Wake(q, L, t, { w: 5, len: 0.15, T: A5_TR.sea }); return; } for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], g = clamp((t - B.t) / 0.15, 0, 1), n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); if (n > 90 || g >= 1) continue; const w = 2.6 * (1 - g); for (let k = 0; k <= n; k++) { const x = lerp(A.x, B.x, k / n), y = lerp(A.y, B.y, k / n); for (let j = -w; j <= w; j++) { if (hash2(Math.round(x) >> 1, Math.round(y + j), 4) < g * 0.9) continue; se5Px(q, x, y + j, Math.abs(j) < 0.6 ? '#ffffff' : Math.abs(j) < 1.6 ? '#a8d8ff' : '#3464c0'); } } } }

// ---------------------------------------------------------------- the moves
function swfPlank(V, a, S, dead) {
  const Q = S.plank, T0 = a.t0, t0 = T0 + Q.t0, L = Q.T - Q.t0; sfkStand(t0, L, () => Q.y - 6, (q, s, t) => {
    // it lifts a little, and drops, and there's a light under it; just before, it jumps
    const last = L - s, k = last < 0.2 ? 1 : 0.34 + 0.24 * Math.sin(s * 9) * Math.sin(s * 3.1), h = Math.round(lerp(0, 9, clamp(s / 0.2, 0, 1)) * k + (last < 0.2 ? 5 * Math.sin(Math.PI * (0.2 - last) / 0.2) : 0)), w = 25; for (let i = -w; i <= w; i++) { const y = Q.y - Math.round(h * (0.5 + 0.5 * i / w)), X = Q.x + i; if (Q.y > y) se5Px(q, X, y + 5, '#04060c', 1, Q.y - y); if (h > 1 && hash2(X >> 1, Math.floor(t * 12), 3) < 0.5) se5Px(q, X, Q.y + 4, '#58c4d4'); se5Px(q, X, y, '#f0c484'); se5Px(q, X, y + 1, '#9c6030', 1, 3); se5Px(q, X, y + 4, '#40200f'); } se5Px(q, Q.x + w - 5, Q.y - h + 2, '#c8d8dc', 2, 2); se5Px(q, Q.x - w + 4, Q.y - Math.round(h * 0.1) + 2, '#c8d8dc', 2, 2);
    for (let i = 0; i < 10; i++) { const c = (t * 1.8 + i * 0.31) % 1, H = j => hash2(i, j + Math.floor(t * 1.8 + i * 0.31), 9); if (c > 0.6 || H(1) > 0.35 + k * 0.5) continue; se5Px(q, Q.x + (H(2) - 0.2) * w * 1.6, Q.y - 4 - 30 * c * (0.5 + k) + 60 * c * c, c < 0.2 ? '#ffffff' : '#a0dcdc', H(3) > 0.6 ? 2 : 1, 2); }
  }); void dead;
}
ART.swordfish.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return; const D = S.D || 0;
  if (D > 0.5) { at('w1', T0 + 0.05, q => play('se5Creak', q, { L: 0.5, k: 1.3 })); at('pop', T0 + 0.56, q => { play('swfPop', q); shake(q, 4, 0.16); const [, x, gy] = S.P[0]; Fx.kind('a4Splint', { x: x - 10, y: u.y + gy, R: 18, n: 5, seed: 4, T: SE5_WD, t0: q, life: 0.5, dir }); }); at('home', T0 + 1.0, q => { play('se5Splash', q, { g: 0.7, k: 1.2 }); se5Splash(u.x, swfRail(u.x), q, 0.8); }); }
  at('un', T0 + D + 0.12, q => play('se5Splash', q, { g: 0.35, k: 1.5 }));
  const stuck = i => { const b = B[i]; if (S.stick == null || !b || !b.grade) return; const q = T0 + S.stick; at('air', b.L + 0.1, z => { play('swfHiss', z, { L: 0.3, g: 0.8 }); swfDrip(av, z, q); }); at('stk', q, z => { play('se5Plank', z, { g: 0.9, k: 1.2 }); play('swfTwang', z + 0.03); shake(z, 7, 0.26); se5Hole(V, u.x - 14, u.y + 1, z + 0.02); Fx.kind('a4Splint', { x: u.x - 14, y: u.y, R: 26, n: 7, seed: 7, T: SE5_WD, t0: z, life: 0.55, dir }); se5Splash(u.x - 12, u.y + 1, z, 0.6, { floor: true }); V.num(u, null, 0, 'STUCK', 'slow', z + 0.25); }); };
  if (id === 'swfOver' || id === 'swfJelly') {
    const go = T0 + S.go, x = S.P.find(p => p[0] >= S.go - 0.03)[1]; at('hs', T0 + D + 0.46, q => play('swfHiss', q, { L: S.go - D - 0.46 })); at('go', go, q => { play('swfLeap', q); play('se5Splash', q, { g: 0.9 }); se5Splash(x, swfRail(x), q, 1.5, { dir: dir * 0.9 }); se5Splash(x + 16, swfRail(x), q + 0.04, 0.9); shake(q, 3, 0.16); swfDrip(av, q, B[0].L + 0.3); });
    X.pre(0, 0.14, 'c', (b, q) => play('swfPoint', q, { k: 0.8 })); X.hit(0, (b, X0, y, o) => { shake(t, 8, 0.24); V.punch = { t0: t, amp: 0.05, x: X0, y }; if (!o) light(X0, y, 60, t, 0.2, 0.2, [200, 230, 255]); if (S.stick == null) a.swfOff = b.L + 0.3; }); if (a.swfOff) at('off', a.swfOff, q => { play('se5Splash', q, { g: 0.6, k: 0.8 }); se5Splash(-14, 318, q, 1.7, { dir: 0.8 }); }); stuck(0);
  }
  if (id === 'swfThrough') {
    const T = T0 + S.T, Q = S.plank; at('pl', T0 + Q.t0 - 0.05, q => { swfPlank(V, a, S); play('se5Creak', q, { L: S.T - Q.t0, k: 0.9 }); }); at('kn', T - 0.2, q => { play('se5Plank', q, { g: 0.3, k: 1.5 }); shake(q, 3, 0.14); }); at('br', T - 0.03, q => { play('se5Plank', q, { k: 0.8 }); play('se5Splash', q + 0.02, { g: 0.7 }); se5Hole(V, Q.x, Q.y, q, true); shake(q, 9, 0.3); swfDrip(av, q, q + 0.5); }); X.pre(0, 0.05, 'c', (b, q) => play('swfPoint', q));
    X.hit(0, (b, x, y) => { V.punch = { t0: t, amp: 0.06, x, y }; if (S.stick == null) a.swfDn = T + 0.52; }); if (a.swfDn) at('dn', a.swfDn, q => { play('se5Splash', q, { g: 0.7, k: 0.8 }); se5Splash(Q.x + 14, Q.y + 2, q, 0.9); }); stuck(0);
  }
  if (id === 'swfFence') {
    const L = T0 + S.land; at('go', L - 0.42, q => { play('swfLeap', q); se5Splash(u.x, swfRail(u.x), q, 1.1, { dir: dir * 0.5 }); swfDrip(av, q, q + 0.7); }); for (const [k, z, p] of [['l0', 0, 0.8], ['l1', 0.3, 1.3], ['l2', 0.42, 1.5]]) at(k, L + z, q => { play('swfSlap', q, { k: p }); se5Splash(av.x + 6, av.y + 1, q, k === 'l0' ? 0.6 : 0.3, { floor: true }); if (k === 'l0') shake(q, 3, 0.14); });
    B.forEach((b, i) => { X.pre(i, 0.1, 'c', (q, z) => play('swfPoint', z, { k: i === 2 ? 0.62 : 1 + 0.12 * i })); X.pre(i, i === 2 ? 0.24 : 0.12, 's', (q, z) => play('swfSlap', z, { k: 1.3 + 0.1 * i })); X.hit(i, (q, x, y) => { shake(t, i === 2 ? 7 : 3, 0.18); if (i === 2) V.punch = { t0: t, amp: 0.04, x, y }; }); }); stuck(2); if (S.stick == null && a.done) at('hm', a.lastL + 0.9, q => { play('se5Splash', q, { g: 0.7 }); se5Splash(u.x, swfRail(u.x), q, 1); });
  }
};
ART.swordfish.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor); if (!S || !v) return null; const b = a.blows[a.done ? a.blows.length - 1 : Math.min(a.bi, a.blows.length - 1)], g = b.tgt || a.target, u = a.actor, s = t - a.t0; if (a.id === 'swfThrough') return se5Frame(V, a, t, c, g.x - 120, Math.max(g.x + 150, S.stick ? u.x + 70 : 0), { z: 1.5, up: 66, y: g.y, ease: 4 });
  if (a.id === 'swfFence') return sfkCam(V, a, t, c, { z: 1.55, up: 44 }); return se5Frame(V, a, t, c, g.x - 74, s < S.go ? S.P.reduce((m, p) => Math.max(m, p[0] < S.go ? p[1] : 0), 0) + 40 : Math.max(g.x + 150, Math.min(v.x + 70, 600)), { z: 1.42, up: 74, y: g.y - 10, ease: s < S.go ? 4 : 7 });
};
{
  const s0 = ART.swordfish.state; ART.swordfish.state = function (v, p, t, a) {
    const r = s0.call(this, v, p, t, a); swfWorld(v); const L = v.swfTk || (v.swfTk = []); if (L.length && t < L[L.length - 1].t) L.length = 0; if (a && v.swfTp && v.swfM !== 1 && !(p.sp > 0.5) && (a.id === 'swfThrough' ? Math.abs(t - a.t0 - a.sf.T) < 0.16 : a.id !== 'swfFence' || a.blows.some(b => t > b.L - 0.1 && t < b.L + 0.05)) && !(a.sf.stick && a.done)) L.push({ t, x: v.swfTp.x, y: v.swfTp.y }); while (L.length && (t - L[0].t > 0.15 || L.length > 30)) L.shift(); sfkProp(v, 'trail', () => v.y - 0.5, (q, tt) => swfTrail(q, v, tt)); return r;
  };
}
if (typeof clbIcons === 'function') clbIcons(A => { A.swfIn = { pal: { a: '#7460cc', b: '#3464c0', c: '#a0dcff', d: '#cc9050', e: '#6c3c1c' }, rows: ['a...a..', '.a.a...', '..b....', '..bc...', '...bc..', 'ddd.cdd', 'eeeeeee'] }; });

// ---------------------------------------------------------------- how it comes, and how it goes over
// the fin, from a long way off; it goes by once, comes back, and has a good look at them
ARRIVE.swordfish = { len: 2.8, there: false, keys: [[0, 'race', 0], [1.36, 'race', 0], [1.46, 'dip', 0.1, 'in'], [1.56, 'leap', 0.1, 'out'], [1.88, 'arc', 0.24], [2.1, 'dive', 0.2], [2.2, 'un', 0.06], [2.36, 'un', 0], [2.6, 'guard', 0.2], [2.8, 'idle', 0.2]],
  at: (v, s) => { v.swfAr = s; const x = v.u.x, L = x - 160; if (s < 0.92) return { dx: lerp(690, -70, s / 0.92) - x, dy: 0 }; if (s < 1.46) return { dx: lerp(-70, L, (s - 0.92) / 0.54) - x, dy: 0 }; if (s < 2.24) { const k = clamp((s - 1.46) / 0.74, 0, 1); return { dx: lerp(-160, 30, k), dy: -62 * 4 * k * (1 - k) }; } return { dx: lerp(30, 0, smooth((s - 2.24) / 0.4)), dy: 0 }; },
  cues: [[0.05, () => Sfx.play('swfHiss', 0, { L: 1.1 })], [1.48, (V, v, t) => { Sfx.play('swfLeap', 0); Sfx.play('se5Splash', 0, { g: 0.8 }); se5Splash(v.u.x - 160, swfRail(v.u.x - 160), t, 1.4, { dir: 0.6 }); swfDrip(v, t, t + 0.7); }], [2.18, (V, v, t) => { Sfx.play('se5Splash', 0, { g: 0.8, k: 0.9 }); se5Splash(v.u.x + 26, swfRail(v.u.x + 26), t, 1.3); }], [2.52, (V, v, t) => { Sfx.play('se5Splash', 0, { g: 0.3, k: 1.6 }); se5Splash(v.u.x - 6, swfRail(v.u.x), t, 0.5); }]] };
// one last try at jumping it. It goes over the side with a very small splash
FALL.swordfish = { len: 2.6, lie: 0.1, at: (v, s) => { const h = v.u.swfHome || v.u, dx = h.x + 30 - v.u.x, dy = h.y - v.u.y, k = clamp((s - 0.34) / 0.86, 0, 1), k2 = clamp((s - 1.2) / 0.3, 0, 1); v.swfFl = s; return { dx: dx * smooth(k), dy: dy * smooth(k) - 78 * 4 * k * (1 - k) + 46 * k2 * k2 }; }, keys: [[0, 'hurt', 0.05, 'out'], [0.14, 'fa', 0.12, 'out'], [0.34, 'dip', 0.16], [0.46, 'leap', 0.1, 'out'], [0.86, 'arc', 0.3], [1.16, 'dive', 0.24], [2.6, 'dive', 0]],
  cues: [[0.02, () => Sfx.play('swfSlap', 0, { k: 0.8 })], [0.36, () => Sfx.play('swfSlap', 0, { k: 1.2 })], [1.24, (V, v, t) => { const h = v.u.swfHome || v.u; Sfx.play('se5Splash', 0, { g: 0.22, k: 1.9 }); se5Splash(h.x + 26, swfRail(h.x + 26), t, 0.34); }]] };
{
  // (over the side for good: behind the rail once it's past the top of it)
  const s1 = ART.swordfish.state; ART.swordfish.state = function (v, p, t, a) { const r = s1.call(this, v, p, t, a), F = View.F; if (v.u.down && v.fallT != null && v.swfFl != null && !a) { if (v.swfFl > 0.95) v.clipY = swfRail(v.x); v.shK = v.swfFl > 0.6 ? 0 : 1; } void F; return r; };
}
