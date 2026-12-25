'use strict';
// THE SMALL HOURS, what the six of them share: how they turn up, the mark, how they fall asleep (docs/plan/82, section 1; 2026-12-25)
//
//   hrsIn(V, v, t)      the first cue of ARRIVE.kind (at 0). 3.2 s: every lamp goes out; a clock face as big as the sky comes up behind them, and its one
//                       hand goes round to their hour, a chime for each. The last one lights the whole face, and them.
//   hrsMark(p, ang, s)  in a paint(): the thin gold clock hand each of them wears, at the point p, pointing along ang (degrees). About 9 px long at s = 1
//   hrsSleep(V, v, t)   a late cue of FALL.kind, when they're down. They don't die. The hand goes slack, drops to six, and they're asleep
//   HRS_AT[kind] = [dx, dy, R]   (optional) where the middle of the face is from their feet, and how big it is
const HRS_G = ['#2c1c0c', '#6c4418', '#b07c2c', '#e8b858', '#ffe8a8', '#fffcec'], HRS_AT = {}, HRS_IN = 3.2;
Object.assign(SOUNDS, {
  // the hour, struck: big, a long way off, and all round you
  hrsBell(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.ring(t, { f: 98 * k, dur: 3.6, gain: 0.3 * g, parts: [1, 2, 2.4, 3, 4.1, 5.4], bend: 0.999, attack: 0.004, air: 1, vary: 0 }); S.ring(t, { f: 196 * k, dur: 1.8, gain: 0.12 * g, parts: [1, 1.5, 2.67], air: 1, vary: 0 }); S.thump(t, { f0: 130 * k, f1: 50, dur: 0.2, gain: 0.34 * g }); S.burst(t, { dur: 0.02, f: 2400, q: 1.4, gain: 0.12 * g }); },
  // every lamp in the place, one after another, quickly
  hrsOut(S, t) { for (let i = 0; i < 9; i++) { const d = t + 0.02 + i * 0.034 + Math.random() * 0.012; S.noise(d, 0.08, { filter: 'bandpass', f0: 1500 - i * 90, f1: 300, q: 1, gain: 0.12, attack: 0.004, pan: (i % 3 - 1) * 0.5 }); S.tone(d, 0.1, { type: 'sine', f0: 420 - i * 24, f1: 130, gain: 0.05 }); } S.noise(t + 0.1, 1.1, { filter: 'lowpass', f0: 700, f1: 90, q: 0.6, gain: 0.24, attack: 0.12, air: 0.8 }); S.tone(t + 0.3, 2.6, { type: 'sine', f0: 55, f1: 49, gain: 0.16, attack: 0.5, air: 0.6 }); },
  hrsTick(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.012, f: 3400, q: 4, gain: 0.3 * g }); S.ring(t, { f: 1240, dur: 0.18, gain: 0.05 * g, parts: [1, 2.7] }); S.thump(t + 0.01, { f0: 240, f1: 120, dur: 0.05, gain: 0.2 * g }); },
  hrsDown(S, t) { S.tone(t, 1.3, { type: 'sine', f0: 392, f1: 196, gain: 0.05, attack: 0.08, air: 0.8 }); S.ring(t + 0.9, { f: 196, dur: 2.6, gain: 0.1, parts: [1, 2, 3], air: 1, vary: 0 }); S.noise(t, 1.6, { filter: 'lowpass', f0: 500, f1: 120, gain: 0.06, attack: 0.5 }); },
});
// ---------------------------------------------------------------- the face: painted once, thin gold lines and Roman numbers, and nothing in between
const HRS_NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const hrsAng = h => (-90 + 30 * h) * D2R;
// a tapering line, whole pixels: w0 and w1 how thick at each end
function hrsBar(q, x0, y0, x1, y1, w0, w1, c) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.ceil(L * 1.4); q.fillStyle = c; for (let i = 0; i <= n; i++) { const k = i / n, w = (w0 + (w1 - w0) * k) / 2; for (let j = -w; j <= w; j += 0.6) q.fillRect(Math.round(x0 + (x1 - x0) * k + nx * j), Math.round(y0 + (y1 - y0) * k + ny * j), 1, 1); } }
// one number, standing with its feet to the middle
function hrsNum(q, s, cx, cy, r, h, c, k = 1) {
  const a = hrsAng(h), u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x }, at = (x, y) => [cx + u.x * (r - y) + n.x * x, cy + u.y * (r - y) + n.y * x], W = { I: 5, V: 12, X: 12 }, H = 17 * k; let w = 0; for (const ch of s) w += W[ch] * k; let x = -w / 2;
  const ln = (a0, a1, b0, b1, t) => { const p = at(a0, a1), z = at(b0, b1); hrsBar(q, p[0], p[1], z[0], z[1], t, t, c); };
  for (const ch of s) { const m = W[ch] * k, z = x + m / 2; if (ch === 'I') { ln(z, 0, z, H, 2 * k); ln(z - 2 * k, 0, z + 2 * k, 0, 1); ln(z - 2 * k, H, z + 2 * k, H, 1); } else if (ch === 'V') { ln(z - 4.4 * k, 0, z, H, 2.2 * k); ln(z + 4.4 * k, 0, z, H, 1); ln(z - 6 * k, 0, z - 2.6 * k, 0, 1); ln(z + 2.8 * k, 0, z + 6 * k, 0, 1); } else { ln(z - 4.4 * k, 0, z + 4.4 * k, H, 2.2 * k); ln(z + 4.4 * k, 0, z - 4.4 * k, H, 1); } x += m; }
}
const HRS_FC = {};
function hrsFace(R) {
  if (HRS_FC[R]) return HRS_FC[R]; const c = document.createElement('canvas'), S = R + 6; c.width = c.height = S * 2; const q = c.getContext('2d');
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R) continue; const e = d / R, col = d > R - 1.2 ? HRS_G[3] : d > R - 5 && d < R - 4 ? HRS_G[2] : Math.abs(d - R * 0.66) < 0.55 ? HRS_G[2] : Math.abs(d - R * 0.2) < 0.55 ? HRS_G[2] : null; if (col) { q.fillStyle = col; q.fillRect(S + x, S + y, 1, 1); } else if (bayer(x + 400, y + 400) < 0.1 + 0.34 * e * e) { q.fillStyle = e > 0.66 ? 'rgba(96,70,40,0.34)' : 'rgba(60,60,110,0.26)'; q.fillRect(S + x, S + y, 1, 1); } }
  for (let i = 0; i < 60; i++) { const a = i * 6 * D2R, b = i % 5 === 0; hrsBar(q, S + Math.cos(a) * (R - 6), S + Math.sin(a) * (R - 6), S + Math.cos(a) * (R - (b ? 13 : 9)), S + Math.sin(a) * (R - (b ? 13 : 9)), b ? 2.4 : 0.6, 0.6, HRS_G[b ? 3 : 2]); }
  // a flower of thin arcs in the middle, as on a good watch
  for (let i = 0; i < 12; i++) { const a = i * 30 * D2R; for (let k = 0; k <= 1; k += 0.012) { const r = R * (0.2 + 0.46 * k), b = a + 0.5 * Math.sin(k * Math.PI) * (i & 1 ? 1 : -1); q.fillStyle = k > 0.9 || k < 0.1 ? HRS_G[2] : HRS_G[1]; q.fillRect(Math.round(S + Math.cos(b) * r), Math.round(S + Math.sin(b) * r), 1, 1); } }
  for (let h = 0; h < 12; h++) hrsNum(q, HRS_NUM[h], S, S, R - 15, h, HRS_G[3], R / 124); return (HRS_FC[R] = { c, S });
}
// the hand: long, thin, with an open eye two thirds of the way out, and a round tail
function hrsHand(q, x, y, a, R, T = HRS_G) { const u = k => [x + Math.cos(a) * k, y + Math.sin(a) * k], b = (k0, k1, w0, w1, c) => { const p = u(k0), z = u(k1); hrsBar(q, p[0], p[1], z[0], z[1], w0, w1, c); }, e = u(R * 0.6), z = u(-R * 0.2); b(-R * 0.16, R * 0.53, 5, 3, T[1]); b(-R * 0.16, R * 0.53, 3, 1.4, T[4]); b(R * 0.67, R * 0.94, 5.4, 0.8, T[1]); b(R * 0.67, R * 0.93, 3.4, 0.6, T[4]); for (const [c, r0, r1] of [[e, R * 0.045, R * 0.085], [z, 0, R * 0.045]]) for (let j = -Math.ceil(r1); j <= r1; j++) for (let i = -Math.ceil(r1); i <= r1; i++) { const d = Math.hypot(i, j); if (d > r1 || d < r0) continue; q.fillStyle = d > r1 - 1 ? T[1] : i + j < 0 ? T[5] : T[3]; q.fillRect(Math.round(c[0] + i), Math.round(c[1] + j), 1, 1); } for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d > 5) continue; q.fillStyle = d > 4 ? T[1] : d < 1.6 ? T[1] : i + j < 0 ? T[5] : T[3]; q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); } }
// where the hand is: it goes an hour at a time, too far and back, and stays
const hrsTimes = h => { const gap = Math.min(0.56, 1.5 / Math.max(1, h - 1)), last = 2.0; return Array.from({ length: h }, (_, i) => last - (h - 1 - i) * gap); };
const hrsWhere = (T, s) => { let a = 0; for (const L of T) { const k = clamp((s - L + 0.05) / 0.09, 0, 1), o = s - L - 0.04; a += k >= 1 ? 1 + 0.12 * Math.exp(-o * 16) * Math.cos(o * 46) : k * k * 1.12; } return a; };
function hrsIn(V, v, t) {
  if (!v || !v.u) return; const u = v.u, F = V.F, h = hrsHour(u.kind) || 2, [dx, dy, R] = HRS_AT[u.kind] || [-24, -92, 116], T = hrsTimes(h), x = Math.round(u.x + dx), y = Math.round(u.y + dy), end = HRS_IN;
  Sfx.play('hrsOut', 0); if (typeof sfkHush === 'function') sfkHush(F, t, t + end - 0.2, 0.06); T.forEach((L, i) => { Sfx.play('hrsTick', Math.max(0, L - 0.04)); Sfx.play('hrsBell', Math.max(0, L), { g: i === h - 1 ? 1.25 : 0.8 }); });
  sfkDark(t, end, 0.8, { in: 0.24, out: 0.7, c: '#03040c' }); const fc = hrsFace(R);
  sfkStand(t, end, -9e4, (q, s) => {
    if (V.F !== F) return; const on = clamp((s - 0.3) / 0.6, 0, 1), off = clamp((end - s) / 0.55, 0, 1), k = on * off, L = T[h - 1], w = hrsWhere(T, s), lit = s >= L ? Math.exp(-(s - L) * 2.2) : 0, g0 = q.globalAlpha;
    if (k <= 0) return; q.globalAlpha = g0 * (0.34 + 0.4 * k) * k; q.drawImage(fc.c, x - fc.S, y - fc.S); if (lit > 0.02) { q.globalAlpha = g0 * Math.min(1, lit * 1.2) * off; q.drawImage(fc.c, x - fc.S, y - fc.S); }
    // the hours it has been through, filled in behind it
    q.globalAlpha = g0 * off * (0.4 + 0.5 * lit); if (w > 0.02) { const a1 = hrsAng(w), a0 = hrsAng(0), r1 = R * 0.66; for (let r = R * 0.2; r < r1; r += 1) { const n = Math.ceil((a1 - a0) * r); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r); if (((X + Y) & 3) !== 0 || (X & 1)) continue; q.fillStyle = i > n * 0.8 ? HRS_G[3] : HRS_G[2]; q.fillRect(X, Y, 1, 1); } } }
    q.globalAlpha = g0 * k; T.forEach((M, i) => { const e = s - M; if (e < 0) return; const H = i + 1, mine = H === h, c = e < 0.12 ? HRS_G[5] : mine ? HRS_G[4] : HRS_G[3]; hrsNum(q, HRS_NUM[H % 12], x, y, R - 15 + (mine ? 3 : 0), H, c, R / 124 * (mine ? 1.34 : 1)); });
    hrsHand(q, x, y, hrsAng(w), R - 2, lit > 0.6 ? ['#6c4418', '#b07c2c', '#e8b858', '#ffe8a8', '#ffffff', '#ffffff'] : HRS_G); q.globalAlpha = g0;
    // on the last one a ray goes out from every hour
    if (lit > 0.05) for (let i = 0; i < 24; i++) { const a = i * 15 * D2R, r0 = R + 5 + 70 * (1 - lit), r1 = r0 + (i & 1 ? 9 : 22) * lit; for (let r = r0; r < r1; r++) { if (bayer(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)) > lit * 1.5) continue; q.fillStyle = HRS_G[i & 1 ? 2 : 4]; q.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); } }
  });
  // dust off the works, coming down slowly in front of them
  sfkStand(t + T[0], end - T[0], 5e5, (q, s) => { const f = clamp((end - T[0] - s) / 0.6, 0, 1); for (let i = 0; i < 26; i++) { const H = j => hash2(i, j, 911 + h), life = 1.4 + H(1), e = s - H(2) * 0.9; if (e < 0 || e > life) continue; const X = x + (H(3) - 0.5) * R * 2 + 6 * Math.sin(e * 2 + i), Y = y - R * 0.6 + H(4) * R * 1.2 + 26 * e; if (hash2(i, Math.floor(s * 9), 3) > 0.8 * f) continue; q.fillStyle = HRS_G[3 + (i & 1)]; q.fillRect(Math.round(X), Math.round(Y), 1, 1); } });
  const at = t + T[h - 1]; V.shake = { t0: at, amp: 7, dir: 0, len: 0.4 }; V.lights.push({ x: u.x, y: u.y - 50, r: 150, col: [255, 214, 130], a: 0.5, t0: at, life: 0.7 });
}
// ---------------------------------------------------------------- the mark
const HRS_MK = typeof a5R === 'function' ? a5R(['#4c2c08', '#a86c18', '#f0bc4c', '#ffeca0', '#ffffff']) : null;
function hrsMark(p, ang = -60, s = 1) { const u = castAt(p, ang), T = HRS_MK.t; prPart(); prNoRim(); for (let k = -2.4 * s; k <= 7.6 * s; k += 0.5) prDot(u(k), T[k > 5 * s ? 4 : 3]); for (let k = 1.5 * s; k <= 5 * s; k += 0.5) for (const e of [-1, 1]) prDot(u(k, e * 0.9 * s * Math.sin(Math.PI * (k - 1.5 * s) / (3.5 * s))), T[2]); prEll(u(-2.6 * s), 1.4 * s, 1.4 * s, HRS_MK); }
// ---------------------------------------------------------------- asleep, for the first time in nine years
function hrsSleep(V, v, t) {
  if (!v || !v.u) return; const u = v.u, F = V.F, h = hrsHour(u.kind) || 2, [dx, dy, R] = HRS_AT[u.kind] || [-24, -92, 116], x = Math.round(u.x + dx), y = Math.round(u.y + dy), fc = hrsFace(R); Sfx.play('hrsDown', 0); if (typeof sfkHush === 'function') sfkHush(F, t, t + 2, 0.3);
  sfkStand(t, 2.6, -9e4, (q, s) => { if (V.F !== F) return; const k = clamp(s / 0.4, 0, 1) * clamp((2.6 - s) / 0.9, 0, 1), g0 = q.globalAlpha, fall = clamp((s - 0.3) / 0.62, 0, 1), o = s - 0.92, a = h >= 6 ? 6 : lerp(h, 6, fall * fall) + (o > 0 ? 0.5 * Math.exp(-o * 3) * Math.sin(o * 9) : 0); q.globalAlpha = g0 * 0.42 * k; q.drawImage(fc.c, x - fc.S, y - fc.S); q.globalAlpha = g0 * 0.8 * k; hrsHand(q, x, y, hrsAng(a), R - 2); q.globalAlpha = g0; });
  sfkStand(t + 0.4, 3.2, 5e5, (q, s) => { for (let i = 0; i < 14; i++) { const H = j => hash2(i, j, 933), e = s - H(1) * 1.3, L = 1.7; if (e < 0 || e > L) continue; const X = u.x - 30 + 60 * H(2) + 5 * Math.sin(e * 2.4 + i * 2), Y = u.y - 8 - 34 * e * (0.6 + 0.5 * H(3)); if (hash2(i, Math.floor(s * 10), 5) < e / L * 0.8) continue; q.fillStyle = i % 3 ? HRS_G[4] : '#ffffff'; q.fillRect(Math.round(X), Math.round(Y), 1, 1); } });
  V.lights.push({ x: u.x, y: u.y - 20, r: 80, col: [255, 214, 150], a: 0.3, t0: t, life: 2.4 });
}
