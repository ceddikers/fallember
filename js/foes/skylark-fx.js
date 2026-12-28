'use strict';
// THE SKYLARK (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What everything she does looks like, her camera and her sounds. Names of its own start with lrk.
const LRK_TN = ['#34549c', '#e4a844', '#ffe894', '#fffbe0', '#ffffff'], LRK_GS = ['#14343c', '#2f6458', '#6c9468', '#d8d480', '#fff8c0'], LRK_GSP = LRK_GS.map(PK), lrkS = (a, b, t) => smooth(clamp((t - a) / (b - a), 0, 1)), lrkT = (a, t) => t - a.t0;

// ================================================================ THE SONG, WHERE YOU CAN SEE IT
// one arc of it, r away from x y and w wide either side of an. k: how far gone. th: how thick in the middle, fy: lying on the ground
function lrkArc(q, x, y, an, r, w, k, sd = 3, o = {}) {
  if (r < 2 || k >= 1) return; const th = o.th || 2, fy = o.fy || 1, n = Math.ceil(r * w * 2 * 1.2);
  for (let j = 0; j <= n; j++) {
    const z = j / n, a = an - w + 2 * w * z, e = Math.abs(z - 0.5) * 2, c = Math.cos(a), s = Math.sin(a) * fy, X = x + c * r, Y = y + s * r; if (hash2(j >> 3, sd, 77) < 0.8 * k * k + 0.12 * e * e || bayer(X | 0, Y | 0) < e * 0.9 - 0.52 + k * 0.62) continue; const m = Math.max(1, Math.round(th * (1 - e * e) * (1 - 0.55 * k)));
    for (let i = 0; i < m; i++) fxPx(q, Math.round(X - c * i), Math.round(Y - s * i), i === 0 || i < m * 0.5 ? '#ffffff' : '#fffbe0'); if (e < 0.86) fxPx(q, Math.round(X - c * m), Math.round(Y - s * m), k < 0.5 ? LRK_TN[2] : '#b4d4ec'); if (th > 2 && e < 0.6 && hash2(j >> 2, sd, 78) > 0.3 + k) fxPx(q, Math.round(X - c * (m + 1)), Math.round(Y - s * (m + 1)), k < 0.4 ? LRK_TN[1] : '#8cb0dc');
  } }
// some of them, one after another, going away from there. an in degrees. y: the floor line they're on
function lrkSing(T, x, y, an, o = {}) { const n = o.n || 3, L = o.life || 0.42, gap = o.gap == null ? 0.05 : o.gap, r0 = o.r0 || 6, r1 = o.r1 || 44, sd = o.seed || 5, A = an * D2R; sfkStand(T, L + gap * n, o.y == null ? 4.9e5 : o.y, (q, s) => { for (let i = 0; i < n; i++) { const u = (s - i * gap) / L; if (u < 0 || u >= 1) continue; lrkArc(q, x, y, A, lerp(r0, r1 * (1 - 0.18 * i), 1 - Math.pow(1 - u, 2.4)), (o.w || 0.62) * (1 - 0.1 * i), Math.pow(u, 1.4), sd + i, { th: Math.max(1, (o.th || 2) - (i ? 1 : 0)), fy: o.fy }); } }); }
// the grass, where she's been through the tops of it: it's cut, and what's cut slides off and goes
function lrkMow(T, x0, x1, y, dur, sd = 1) {
  const n = Math.round(Math.abs(x1 - x0) * 0.62), d = Math.sign(x1 - x0) || -1; sfkStand(T, dur + 1.1, y + 6, (q, s) => {
    const f = clamp(s / dur, 0, 1), hx = lerp(x0, x1, f), g = clamp((s - dur) / 0.2, 0, 1); if (g < 1) for (let x = Math.round(Math.min(x0, hx)); x <= Math.max(x0, hx); x++) { const k = Math.abs(hx - x) / Math.max(1, Math.abs(x1 - x0)); if (hash2(x >> 2, 3, sd) < g + k * 0.7 - 0.1) continue; const Y = Math.round(y - 11 + 2 * Math.sin(x * 0.05 + sd)); fxPx(q, x, Y, '#ffffff'); if (k < 0.4) fxPx(q, x, Y + 1, LRK_TN[2]); }
    a6Dots(q, dot => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd + 330), z = h(1), u = s - dur * z; if (u < 0 || u > 0.6 + 0.5 * h(2)) continue; const vx = d * (50 + 150 * h(3) * h(3)), X = lerp(x0, x1, z) + vx * u * (1 - 0.3 * u), Y = y + (h(4) - 0.5) * 14 - 9 - (34 + 60 * h(5)) * u + 170 * u * u, l = 4 + 5 * h(6), a = -1.5 + d * (0.2 + u * (2 + 5 * h(7))) * (h(8) > 0.3 ? 1 : -1), c = Math.cos(a), e = Math.sin(a); if (Y > y + 8) continue; for (let j = 0; j < l; j++) dot(X + c * j, Y + e * j, LRK_GSP[clamp(1 + Math.floor(j / l * 3.4 + 0.4 * h(9)), 0, 4)]); } });
  }); }
const lrkBits = (x, y, t, n, o) => a6Toss(x, y, t, n, LRK_GS, Object.assign({ fan: 130, sp: 170, w: 24, h: 6, g: 330, life: 0.95, len: 6, hot: 4.9 }, o));
// a real one. It's about as big as your hand
function lrkBird(q, x, y, t) { x = Math.round(x); y = Math.round(y); const f = Math.floor(t * 17) % 3, R = (c, a, b, w, h = 1) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); }, w = [-1, 1, 0][f]; R('#2c1c10', -4, -1, 10, 4); R('#fff0cc', -3, 1, 6, 1); R('#b48c58', -3, 0, 7, 1); R('#7c5830', 3, 1, 2, 1); R('#e8c890', -5, 0, 2, 1); R('#2c1c10', -6, 0, 1, 1); for (let i = 0; i < 5; i++) { R('#2c1c10', -2 + (i >> 1), w < 0 ? -2 - i : w > 0 ? 2 + i : 0, 4, 1); if (i < 4) R(i > 1 ? '#fff0cc' : '#b48c58', -1 + (i >> 1), w < 0 ? -1 - i : w > 0 ? 1 + i : 0, 2, 1); } }
function lrkGoUp(T, x, y, L = 4, o = {}) { sfkStand(T, L, o.y || 3e5, (q, s, t) => { const Y = y - 10 * s - (o.v || 17) * s * s; if (Y > -6) lrkBird(q, x + 16 * Math.sin(s * 1.7) - 6 * s, Y, t); }); }

// what it leaves where it's gone in: straight and thin, right through and out the other side. And the wind of her when she's down
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  lrkPoint(q, e, u, dt) { const o = bxPop(dt, 0.045), f = bxFade(u, 0.36); if (o <= 0) return; const R = e.R, c = Math.cos(e.a), s = Math.sin(e.a), L = (a, b, w, off, k) => { const P = []; for (let i = 0; i <= 12; i++) { const z = i / 12, d = lerp(a, a + (b - a) * o, z) * R; P.push([e.x + c * d - s * off, e.y + s * d + c * off, w * Math.pow(Math.sin(Math.PI * clamp(Math.pow(z, k) * 0.94 + 0.03, 0, 1)), 0.7)]); } return P; }; hrStroke(q, L(-1.15, 1.25, R * 0.105, 0, 0.7), LRK_TN, f, e.seed); hrStroke(q, L(-0.5, 0.9, R * 0.03, R * 0.2, 1), LRK_TN, f, e.seed + 1); hrStroke(q, L(-0.7, 0.55, R * 0.03, -R * 0.2, 1), LRK_TN, f, e.seed + 2); },
  lrkGust(q, e, u, dt) { const o = bxPop(dt, 0.06), f = bxFade(u, 0.34), R = e.R; if (o <= 0) return; for (const [r, w, d] of [[1, 0.13, 0], [0.7, 0.05, 0.1]]) { const P = []; for (let i = 0; i <= 14; i++) { const z = (i / 14 - 0.5) * 1.9 * o, x = Math.cos(z) * R * r * 1.5 - R * (1.1 + d), y = Math.sin(z) * R * r * 0.9; P.push([e.x + Math.cos(e.a) * x - Math.sin(e.a) * y, e.y + 12 + (Math.sin(e.a) * x + Math.cos(e.a) * y) * 0.55, R * w * Math.pow(Math.cos(z / 1.9 * Math.PI / Math.max(0.3, o)), 0.6) || 0]); } hrStroke(q, P, LRK_TN, f, e.seed + r * 9 | 0); } },
});

// ================================================================ while she's there
const lrkV = () => View.vis && View.vis.find(v => v && v.u && lrkIs(v.u));
// she comes down to meet a blade, and some of the way for anything else, and she's gone up again before it's all the way round. How much of the way down she is, 0 to 1
function lrkMelee(F, u) { const a = F && F.act; if (!a || !a.actor || a.actor.side !== 'hero' || a.target !== u || !a.blows || !(u.lkUp > 0)) return null; if (a.lkMe != null) return a.lkMe; let L0 = 1e9, L1 = -1e9; for (const b of a.blows) { const d = b.def; if (!(d.str > 0 || d.mag > 0)) continue; L0 = Math.min(L0, b.L); L1 = Math.max(L1, b.L); } return (a.lkMe = L1 > 0 ? { L0, L1, h: a.move.ranged ? 22 : 9 } : 0); }
const lrkDip = (F, u, t) => { const m = lrkMelee(F, u); if (!m) return 0; return Math.max(0, 1 - m.h / LRK_H[u.lkUp]) * lrkS(m.L0 - 0.42, m.L0 - 0.1, t) * (1 - lrkS(m.L1 + 0.24, m.L1 + 0.62, t)); };
// the line the point of it leaves: hot at her end, gold along the edges, and it comes apart from the old end
function lrkTrail(q, H, t, len, W) {
  const n = H.length - 1; let D = 0; for (let i = 0; i < n; i++) {
    const b = H[i], c = H[i + 1], a = H[i - 1] || { x: 2 * b.x - c.x, y: 2 * b.y - c.y }, d = H[i + 2] || { x: 2 * c.x - b.x, y: 2 * c.y - b.y }, G = Math.hypot(c.x - b.x, c.y - b.y); if (G < 0.3) continue; const m = Math.ceil(G * 1.1), at = (z, k) => 0.5 * (2 * b[z] + (c[z] - a[z]) * k + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * k * k + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * k * k * k); let px = at('x', 0), py = at('y', 0);
    for (let j = 1; j <= m; j++) { const k = j / m, x = at('x', k), y = at('y', k), g = Math.hypot(x - px, y - py) || 1, nx = -(y - py) / g, ny = (x - px) / g, u = clamp((t - lerp(b.t, c.t, k)) / len, 0, 1), r = W * Math.pow(1 - u, 0.8), e = D + G * k; px = x; py = y; if (u > 0.55 && hash2(e / 7 | 0, 4, 91) < (u - 0.55) * 2.3) continue; const R = Math.max(1, Math.ceil(r * 2)); for (let i1 = 0; i1 < R; i1++) { const o = R < 2 ? 0 : (i1 / (R - 1) - 0.5) * 2, h = Math.abs(o); fxPx(q, Math.round(x + nx * o * r), Math.round(y + ny * o * r), h > 0.72 && R > 2 ? (u > 0.4 ? '#b0842c' : LRK_TN[1]) : u < 0.5 && h < 0.5 ? '#ffffff' : u < 0.75 ? LRK_TN[3] : LRK_TN[2]); } } D += G; } }
function lrkEach(v, p, F, t, a, S) {
  const u = v.u; if (S.land === t) { Sfx.play('lrkLand', 0, { g: 1 }); lrkBits(v.x, v.y, t, 18, { sp: 130 }); if (typeof odwRing === 'function') odwRing(t, v.x, v.y, 300, 0.9); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 5, t0: t }); }
  // where the point of it's been
  const H = S.tips || (S.tips = []), Q = a && a.actor === u && a.sf; if (H.length && (t < H[H.length - 1].t || Math.hypot(v.lkTip.x - H[H.length - 1].x, v.lkTip.y - H[H.length - 1].y) > 150)) H.length = 0; if (Q && p.hid < 0.5 && S.sp > 150) H.push({ t, x: v.lkTip.x, y: v.lkTip.y }); S.tl = Q && Q.m === 'low' ? 0.5 : Q && Q.m === 'stoop' ? 0.26 : 0.17; while (H.length && t - H[0].t > S.tl) H.shift();
  sfkProp(v, 'lrkWake', () => v.y + 0.5, (q, T) => { const L = v.lkS; if (!L || !L.tips || L.tips.length < 2) return; lrkTrail(q, L.tips, T, L.tl, L.tl > 0.4 ? 2.6 : 2.3); });
  // the song, while she's only hanging there: as many at a time as she's steps up
  sfkProp(v, 'lrkSong', () => v.y + 0.6, (q, T) => { const L = v.lkS, n = u.broken || u.down ? 0 : u.lkUp || 0; if (!L || !n || v.alpha < 0.5 || !v.lkTip || (View.F.act && View.F.act.actor === u)) return; const z = T % 1.9, an = v.lkAn * D2R; for (let i = 0; i < n; i++) { const s = (z - 0.1 - i * 0.17) / 0.95; if (s <= 0 || s >= 1) continue; lrkArc(q, v.lkNk.x, v.lkNk.y, an, 18 + 34 * s, 0.6, 0.15 + 0.85 * Math.pow(s, 1.5), 11 + i, { th: 2 }); } });
  lrkSkySome(F, 5);
}
{ const e0 = fightEmit; fightEmit = function (F, type, o) {
  const r = e0.apply(this, arguments); if (View.F !== F) return r;
  if (type === 'lrkStep' && o.n > 0) { const v = View.of(o.unit); if (v) { View.num(o.unit, v.x, v.y + (v.lift || 0) - 118, `ALL HITS +${o.n}0%`, 'haste', F.t); Sfx.play('lrkUp', 0.02, { n: o.n }); if (v.lkNk) for (let i = 0; i < o.n; i++) lrkSing(F.t + 0.1 * i, v.lkNk.x, v.lkNk.y, v.lkAn, { n: 1, r0: 12, r1: 62 + 10 * i, w: 0.66, life: 0.6, th: 3, seed: 21 + i }); } }
  if (type === 'lrkDrop') Sfx.play('lrkDrop', 0.02, { n: o.from });
  return r; }; }

// ================================================================ what happens when
const lrkDir = b => Math.atan2(Math.sin(b), Math.cos(b)) / D2R;
function lrkPlayFx(V, a, t, due, dir) {
  const S = a.sf; if (!S || !S.m || !S.T) return; const X = clbDo(V, a, t, due, dir), T0 = a.t0, m = S.m, Y = FIGHT_Y, sd = X.sd(1), v = X.av, W = s => sfkWhere(v, a, s, -1), tip = () => v.lkTip || { x: v.x, y: v.y - 60 }, an = () => v.lkAn || 180;
  if (S.fin) return lrkSunFx(V, a, t, X);
  if (m === 'trill') {
    X.at('d', T0 + 0.05, T => X.play('lrkBreath', T, {})); X.at('g', T0 + S.s0, T => X.play('lrkWing', T, { g: 0.9 }));
    S.T.forEach((q, i) => { X.pre(i, 0.085, 'n', (b, T) => X.play('lrkNote', T, { i: i + (i === 4 ? 2 : 0), g: i === 4 ? 1.25 : 0.9, L: i === 4 ? 0.5 : 0.24 })); X.hit(i, (b, x, y, o) => { const p = tip(); X.play('lrkPrick', b.L, { g: o ? 0.4 : i === 4 ? 1.1 : 0.7, k: 1 + 0.05 * i }); lrkSing(b.L, p.x - Math.cos(an() * D2R) * 16, p.y - Math.sin(an() * D2R) * 16, an(), i === 4 ? { n: 3, r0: 14, r1: 84, w: 0.74, th: 4, life: 0.5, gap: 0.06, seed: sd + i } : { n: 2, r0: 12, r1: 50, w: 0.62, th: 3, life: 0.36, seed: sd + i }); X.shake(b.L, o ? 1.4 : i === 4 ? 4.5 : 2, 0.12); }); });
  }
  if (m === 'stoop') {
    X.at('u', T0 + 0.08, T => X.play('lrkWing', T, { g: 1 })); X.at('h', T0 + S.hg - 0.2, T => X.play('lrkHold', T, { L: S.dr - S.hg + 0.24 }));
    // the note gets there before she does. You can see it in the grass
    const g = S.W[0], n = Math.max(3, Math.round((S.dr - S.hg) / 0.15) + 2); for (let i = 0; i < n; i++) { const q = lerp(S.hg - 0.06, S.dr, i / (n - 1)); X.at('a' + i, T0 + q, T => { const p = tip(), A = S.an * D2R, D = Math.hypot(g.x - p.x, g.y - 20 - p.y), L = 0.46; sfkStand(T, L, 4.8e5, (c, s) => { const u = s / L; lrkArc(c, p.x + (Math.PI - A > 0 ? -1 : 1) * Math.cos(A) * D * u * 0.86, p.y + Math.sin(A) * D * u * 0.86, Math.PI - A, 14 + 34 * u, 0.72, 0.5 * u * u, sd + i, { th: 3 }); }); if (typeof odwRing === 'function') odwRing(T + L * 0.9, g.x, g.y, 220, 0.7 + 0.5 * i / n); X.play('lrkPulse', T, { k: 1 + 0.05 * i, g: 0.5 + 0.5 * i / n }); }); }
    X.at('dv', T0 + S.dr - 0.01, T => X.play('lrkDive', T, { L: S.T[0] - S.dr + 0.05 }));
    X.hit(0, (b, x, y, o) => { X.play('lrkStab', b.L, { g: o ? 0.6 : 1 }); X.shake(b.L, o ? 4 : 8, 0.26); const A = 180 - S.an; lrkSing(b.L, x + 26, y - 26, A, { n: 3, r0: 20, r1: 108, w: 0.92, th: 6, life: 0.56, gap: 0.05, seed: sd }); const q = g; if (typeof odwLane === 'function') odwLane(b.L, b.L + 0.18, q.x + 22, q.y, q.x - 96, q.y - 3, 24, 2.4, 0.8); lrkBits(q.x - 6, q.y - 2, b.L, 34, { a: 205, fan: 90, sp: 240, seed: sd + 3, floor: q.y + 6 }); });
    X.at('aw', T0 + S.T[0] + 0.2, T => X.play('lrkPass', T, { g: 0.7, k: 1.2 })); X.at('st', T0 + S.T[0] + 1.1, T => X.play('lrkWing', T, { g: 0.8 }));
  }
  if (m === 'low') {
    X.at('b', T0 + 0.05, T => X.play('lrkBreath', T, {})); S.T.forEach((q, i) => {
      const g = S.W[i]; X.at('w' + i, T0 + q - 0.24, T => { if (X.live(i)) X.play('lrkPass', T, { g: 1, k: 1 + 0.08 * i }); }); X.at('m' + i, T0 + q - 0.2, T => { if (!X.live(i)) return; const G = (S.W[i] || g), y = G.y + 1, x0 = G.x + 150, x1 = i < 2 ? G.x - 66 : -14, d = (x0 - x1) / LRK_V; lrkMow(T, x0, x1, y, d, sd + i * 7); if (typeof odwLane === 'function') odwLane(T, T + d, x0 + 30, y, x1, y, 30, 1.7, 0.3); X.play('lrkMow', T, { L: d + 0.1 }); });
      X.hit(i, (b, x, y, o) => { const p = tip(); X.play('lrkPrick', b.L, { g: o ? 0.6 : 1.2, k: 0.86 }); X.shake(b.L, o ? 2 : i === 2 ? 6 : 4.4, 0.16); lrkSing(b.L, p.x + 24, p.y, 180, { n: 2, r0: 20, r1: 80, w: 0.7, th: 5, life: 0.44, gap: 0.06, seed: sd + i }); }); });
    S.L.forEach((q, i) => X.at('l' + i, T0 + q.t0 + 0.1, T => X.play('lrkRound', T, { L: q.t1 - q.t0, k: 1 + 0.1 * i }))); X.at('st', T0 + S.T[2] + 1.24, T => X.play('lrkWing', T, { g: 0.8 }));
  }
  if (m === 'again') {
    X.at('r', T0 + S.s0, T => X.play('lrkBreath', T, { g: 0.7 })); for (let i = 0; i < 4; i++) X.at('f' + i, T0 + lerp(S.s0, S.pl, (i + 0.7) / 4), T => { X.play('lrkStep', T, {}); const w = W(T - T0); lrkBits(w.x + 6, Y + w.gy, T, 5, { sp: 80, seed: sd + i }); });
    X.at('p', T0 + S.pl + 0.03, T => { X.play('lrkPlant', T, {}); lrkBits(S.W[0].x + 45, Y + S.gy, T, 9, { sp: 110, seed: sd + 5 }); });
    X.hit(0, (b, x, y, o) => { X.play('lrkKick', b.L, { g: o ? 0.6 : 1 }); X.shake(b.L, o ? 2 : 5, 0.18); lrkSing(b.L, x + 22, y - 6, 180, { n: 2, r0: 12, r1: 58, w: 0.9, th: 4, life: 0.36, seed: sd }); });
    X.at('o', T0 + S.T[0] + 0.1, T => X.play('lrkPass', T, { g: 0.6, k: 1.3 })); X.pre(1, 0.09, 'n', (b, T) => X.play('lrkNote', T, { i: 4, g: 1.1, L: 0.4 })); X.hit(1, (b, x, y, o) => { const p = tip(); X.play('lrkPrick', b.L, { g: o ? 0.6 : 1.2 }); X.shake(b.L, o ? 2 : 5.5, 0.18); lrkSing(b.L, p.x - 20, p.y - 14, 34, { n: 3, r0: 16, r1: 86, w: 0.78, th: 5, life: 0.46, gap: 0.05, seed: sd + 2 }); });
    X.at('u', T0 + S.T[1] + 0.2, T => { X.play('lrkPass', T, { g: 0.8, k: 1.1 }); X.play('lrkWing', T, { g: 1 }); lrkBits(v.x, Y + S.gy, T, 10, { sp: 120, seed: sd + 8 }); });
  }
}
if (typeof ART !== 'undefined' && ART.skylark) ART.skylark.actFx = lrkPlayFx;

// ================================================================ OUT OF THE SUN
// The sky she goes up into. It's painted a few lines at a time while nothing much is happening. thr: when each dot of it changes over, counting out from the sun
const LRK_SK = { W: AW + 16, H: 176, y: 0, F: null }, LRK_SKC = ['#2c4c9c', '#3f63b0', '#5c84c4', '#84a8d0', '#b4c8d0', '#e8dcb4', '#ffe894', '#fff4b8', '#fffde4', '#ffffff'].map(PK);
function lrkSkySome(F, n) {
  const K = LRK_SK; if (K.y >= K.H) { if (!K.sil) lrkSils(); return; } if (!K.px) { K.px = new Uint32Array(K.W * K.H); K.thr = new Uint8Array(K.W * K.H); K.c = document.createElement('canvas'); K.c.width = K.W; K.c.height = K.H; K.g = K.c.getContext('2d'); K.im = K.g.createImageData(K.W, K.H); K.u = new Uint32Array(K.im.data.buffer); K.k = -1; } const [SX, SY] = LRK_SUN;
  for (let j = 0; j < n && K.y < K.H; j++, K.y++) { const y = K.y - 8; for (let X = 0; X < K.W; X++) { const x = X - 8, dx = x - SX, dy = y - SY, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), i = K.y * K.W + X; if (d < 44) { K.px[i] = d < 40 ? LRK_SKC[9] : LRK_SKC[8]; K.thr[i] = 3 + d * 1.1 + 8 * bayer(X, K.y); continue; } const ray = flbNoise(a * 7 + 20, 2, 1301) * 0.6 + flbNoise(a * 23 + 9, 5, 1302) * 0.4, c = flbNoise(x / 80 + 2, y / 9, 1303) * 0.6 + flbNoise(x / 26, y / 5, 1304) * 0.4, v = 0.5 + 2.1 * (y / 166) + 7.8 * Math.exp(-(d - 44) / 62) + 3 * (ray - 0.42) * Math.exp(-d / 260) + (c > 0.55 ? (c - 0.55) * 11 : 0); K.px[i] = LRK_SKC[clamp(Math.floor(v + bayer(X, K.y) * 0.98 - 0.3), 0, 9)]; K.thr[i] = clamp(38 + d * 0.3 + 46 * bayer(X, K.y) + 14 * ray, 4, 250); } }
}
// what you see of her up there, smaller and smaller: { c, x, y } each, x y where her chest is
function lrkSils() {
  const K = LRK_SK; K.sil = []; const one = (P, k, m) => { const st = {}; lrkPaint(P, st); a6Light(3, { dim: 0.05, wash: 0.3 }); sprKeep(st, true, null, '#fff4c8'); const w = Math.max(3, Math.ceil(st.w * k)), h = Math.max(3, Math.ceil(st.h * k)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(w, 0); g.scale(-1, 1); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, w, h); const D = g.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 92) { d[i + 3] = 0; continue; } d[i + 3] = 255; d[i] = lerp(d[i], 20, m); d[i + 1] = lerp(d[i + 1], 22, m); d[i + 2] = lerp(d[i + 2], 66, m); } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(D, 0, 0); const o = lrkAt(P, 0, -26); return { c, x: w - (o.x - st.ox) * k, y: (o.y - st.oy) * k }; };
  const D = LRK_PO.dvS; for (let i = 0; i < 13; i++) { const u = i / 12; K.sil.push(one(Object.assign({}, D, { hy: -52, wo: lerp(0.1, 1.06, clamp(i / 3, 0, 1)), wa: lerp(-50, 12, clamp(i / 3, 0, 1)), wb: 0 }), 0.1 * Math.pow(6.4, u), 0.96 - 0.5 * u)); }
}
function lrkSkyShow(C, k) {
  const K = LRK_SK; if (k <= 0 || !K.px) return; const T = Math.round(k * 255); if (K.k !== T) { K.k = T; const { px, thr, u } = K; for (let i = 0; i < u.length; i++) u[i] = thr[i] < T ? px[i] : 0; K.g.putImageData(K.im, 0, 0); } C.g.drawImage(K.c, -8, -8);
  // the light of it on the hill and on the water
  const P = [[-10, AH + 10], [-10, DUNE.hz]]; for (let x = -10; x <= AW + 10; x += 10) P.push([x, Math.max(DUNE.hz, duneHill(x) - 5)]); P.push([AW + 10, AH + 10]); a6In(C, P, g => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.24 * k; g.fillStyle = '#ffe08c'; g.fillRect(-10, 160, AW + 20, 210); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.3 * k; g.fillStyle = '#fff4c0'; g.fillRect(-10, 160, AW + 20, 210); g.restore(); });
}
// one of her notes, from up there to the grass: x0 y0 to x y. It sticks in it, and it goes on ringing till e
function lrkNeedle(T, x, y, e, sd) {
  const [SX, SY] = LRK_SUN, D = Math.hypot(x - SX, y - SY), c = (x - SX) / D, s = (y - SY) / D, L = 0.24, nx = -s, ny = c, line = (q, d0, d1, w, k) => { for (let d = d0; d < d1; d++) { const z = (d - d0) / (d1 - d0), X = SX + c * d, Y = SY + s * d; if (hash2(d >> 2, 1, sd) < k * (1.2 - z)) continue; const m = Math.max(1, Math.round(w * Math.sin(Math.PI * Math.min(1, z * 0.8 + 0.14)))); for (let j = 0; j < m; j++) fxPx(q, Math.round(X + nx * (j - m / 2 + 0.5)), Math.round(Y + ny * (j - m / 2 + 0.5)), z > 0.3 ? '#ffffff' : LRK_TN[2]); fxPx(q, Math.round(X + nx * (m / 2 + 1)), Math.round(Y + ny * (m / 2 + 1)), z > 0.66 ? LRK_TN[2] : z > 0.3 ? LRK_TN[1] : '#8cb0dc'); } };
  sfkStand(T - L, L + 0.2, 4.7e5, (q, t) => { const k = clamp(t / L, 0, 1), h = D * Math.pow(k, 1.5); line(q, Math.max(0, h - 60 - 150 * k), h, 3, t > L ? (t - L) / 0.2 : 0); });
  sfkStand(T, e - T + 0.34, y + 1.5, (q, t, now) => { const o = t - (e - T), z = Math.exp(-t * 2.4), l = 44, up = o > 0 ? o : 0; if (o > 0 && o > 0.34) return; const b = 2.6 * z * Math.sin(t * 74); for (let d = -4; d < l; d++) { const w = d / l, X = x - c * d + nx * b * w * w, Y = y - s * d + ny * b * w * w; if (up > 0 && hash2(d >> 1, 3, sd) < up * 3.4) continue; const Z = up * 90 * (0.4 + hash2(d, 5, sd)); if (d < 0) continue; fxPx(q, Math.round(X), Math.round(Y - Z), '#ffffff'); if (d > 5 && d < l - 6) fxPx(q, Math.round(X + 1), Math.round(Y - Z), hash2(Math.floor(now * 14), d >> 2, sd) > 0.4 ? LRK_TN[2] : LRK_TN[1]); } const m = t % 0.62 / 0.62; if (t > 0.1 && o < 0) lrkArc(q, x - c * 30, y - s * 30, -Math.PI / 2, 8 + 20 * m, 1.1, 0.2 + 0.8 * m, sd, { th: 1 }); });
}
// one instant of it: how much of that sky there is
const lrkLight = (S, s) => (s < S.TF + 0.5 ? lrkS(S.dt - 0.35, S.br, s) : 1 - lrkS(S.TF + 0.9, S.lk + 0.5, s));
function lrkSunFx(V, a, t, X) {
  const S = a.sf, T0 = a.t0, F = V.F, Y = FIGHT_Y, v = X.av, cx = S.cx, cy = Y + S.cy;
  X.at('sky', T0 + 0.05, T => { lrkSkySome(F, 999); if (!LRK_SK.sil) lrkSils(); lrkFlowerPic(cx, cy); a6Pic(T0 + S.dt - 0.4, S.lk + 1 - S.dt, 'back', (C, q, now) => { const s = now - T0; lrkSkyShow(C, lrkLight(S, s)); if (s > S.sp - 0.1 && s < S.dv + 0.04) lrkSpeck(C.g, S, s, now); }); });
  X.at('d', T0 + 0.05, T => X.play('lrkBreath', T, { g: 1.1 })); X.at('go', T0 + S.go, T => { X.play('lrkPass', T, { g: 1.1, k: 1.2 }); X.play('lrkAway', T, { L: S.br - S.go + 0.5 }); X.shake(T, 3, 0.2); lrkSing(T + 0.02, v.x - 4, v.y + (v.lift || 0) - 20, 90, { n: 3, r0: 10, r1: 70, w: 0.9, th: 3, life: 0.5, gap: 0.08, seed: 3 }); if (typeof odwRing === 'function') odwRing(T + 0.1, v.x, v.y, 380, 1.3); lrkBits(v.x, v.y, T + 0.08, 16, { sp: 130, seed: 5 }); });
  // what comes down of it. First you see who it's for
  S.T.slice(0, 4).forEach((q, i) => {
    X.at('c' + i, T0 + q - 0.5, T => { if (!X.live(i)) return; const g = S.W[i], [SX, SY] = LRK_SUN, A = Math.atan2(g.y - 30 - SY, g.x - SX), D = Math.hypot(g.x - SX, g.y - 30 - SY); sfkStand(T, 0.46, 4.6e5, (c, s) => { for (let j = 0; j < 3; j++) { const u = (s - j * 0.05) / 0.36; if (u <= 0 || u >= 1) continue; lrkArc(c, SX + Math.cos(A) * D * u * 0.86, SY + Math.sin(A) * D * u * 0.86, A, 10 + 26 * u, 0.55, 0.12 + 0.5 * (1 - u), 40 + i * 3 + j, { th: 2 }); } }); X.play('lrkFar', T, { i }); });
    X.pre(i, 0.26, 'n', (b, T) => { const g = (b.tgt || S.W[i]); lrkNeedle(b.L, g.x + [-9, 11, -13, 7][i], g.y + 3 + (i & 1), T0 + S.TF, 50 + i); X.play('lrkNeedle', T, { i }); });
    X.hit(i, (b, x, y, o, w) => { X.play('lrkStick', b.L, { i, g: o ? 0.6 : 1 }); X.shake(b.L, o ? 1.6 : 3.4, 0.14); lrkSing(b.L, w.u.x + 12, w.u.y - 34, 135, { n: 2, r0: 12, r1: 58, w: 0.86, th: 4, life: 0.42, gap: 0.06, seed: 60 + i }); if (typeof odwRing === 'function') odwRing(b.L, w.u.x, w.u.y, 260, 0.8); });
  });
  // there's something in the sun
  X.at('sp', T0 + S.sp - 0.16, T => X.play('lrkHush', T, { L: S.dv - S.sp + 0.2 })); X.at('wi', T0 + S.wi, T => X.play('lrkOpen', T, {}));
  for (let i = 0; i < 6; i++) { const q = lerp(S.wi - 0.2, S.dv - 0.02, Math.pow(i / 5, 0.8)); X.at('p' + i, T0 + q, T => { X.play('lrkPulse', T, { k: 0.8 + 0.09 * i, g: 0.6 + 0.12 * i }); if (typeof odwRing === 'function') odwRing(T, cx, cy, 300 + 30 * i, 0.9 + 0.26 * i, 0.1); sfkStand(T, 0.5, -5.8e4, (c, s) => { const u = s / 0.5; for (const A of [0.5, 2.4, 4.3]) lrkArc(c, cx, cy, A + i, 16 + (60 + 16 * i) * u, 0.7, 0.2 + 0.8 * u * u, i + 5, { th: 2, fy: 0.4 }); }); }); }
  X.at('dv', T0 + S.dv, T => X.play('lrkDown', T, { L: S.TF - S.dv + 0.02 }));
  X.hit(4, (b, x, y, o) => {
    const T = b.L; X.play('lrkGround', T, {}); X.shake(T, 13, 0.42); lrkBits(cx + 6, cy, T, 60, { fan: 170, sp: 330, w: 40, seed: 77, life: 1.3 }); if (typeof odwRing === 'function') { odwG({ T, T1: T, x0: cx, y0: cy, sp: 900, A: 3.4, st: S.lk - S.TF }); } lrkFlower(T, cx, cy, S.lk - S.TF);
    // the line she came down, and all of it going out along the ground
    const A = S.an * D2R; sfkStand(T, 0.34, 4.5e5, (c, s) => { const k = s / 0.34; for (let d = 0; d < 420; d++) { const w = Math.max(0, 9 * (1 - k) * (1 - d / 460)); if (hash2(d >> 3, 1, 81) < k * 1.1) continue; const X1 = cx + 8 + Math.cos(A) * d, Y1 = cy - Math.sin(A) * d; if (Y1 < -8) break; for (let j = -w; j <= w; j++) if (hash2(d >> 4, j | 0, 82) > k * 0.8) fxPx(c, Math.round(X1 + j), Math.round(Y1), Math.abs(j) < w * 0.5 ? '#ffffff' : LRK_TN[2]); } });
    sfkStand(T, 0.95, -5.7e4, (c, s) => { for (let i = 0; i < 4; i++) { const u = (s - i * 0.075) / 0.72; if (u <= 0 || u >= 1) continue; const r = 24 + (430 - 60 * i) * (1 - Math.pow(1 - u, 1.8)); for (let j = 0; j < 5; j++) lrkArc(c, cx, cy, j * 1.256 + i * 0.5, r, 0.52, u * u, 90 + i * 5 + j, { th: 6 - i, fy: 0.4 }); } });
  });
  X.at('lk', T0 + S.lk, T => { X.play('lrkLark', T, { L: 2.6, g: 1 }); lrkGoUp(T, cx + 96, cy - 20, 5); }); X.at('un', T0 + S.up + 0.9, T => { X.play('lrkPlant', T, { g: 0.6 }); lrkBits(cx + 34, cy, T, 9, { sp: 110, seed: 6 }); }); X.at('bk', T0 + S.up + 1.6, T => { X.play('lrkLand', T, { g: 0.6 }); lrkBits(S.end, Y, T, 8, { sp: 90, seed: 8 }); });
}
// a hill's worth of grass, all of it lying away from there. One half of every petal of it catches the light and the other half doesn't. st: how long it stays down
const LRK_FL = { px: null }, LRK_FLC = ['#1c4c48', '#3c7050', '#78a060', '#c8d078', '#fffbd0'].map(PK);
function lrkFlowerPic(cx, cy) {
  const K = LRK_FL, W = AW, H = AH - 150; if (!K.px) { K.px = new Uint32Array(W * H); K.th = new Uint16Array(W * H); K.up = new Uint8Array(W * H); K.c = document.createElement('canvas'); K.c.width = W; K.c.height = H; K.g = K.c.getContext('2d'); K.im = K.g.createImageData(W, H); K.u = new Uint32Array(K.im.data.buffer); } K.px.fill(0); K.x = cx; K.y = cy;
  // from the far side to the near one, so they lie over each other the right way
  const L = []; for (let i = 0; i < 4600; i++) { const h = k => hash2(i, k, 9771), a = h(1) * TAU, r = 16 + 470 * Math.pow(h(2), 0.62), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.42; if (x < -16 || x > W + 16 || y < duneHill(clamp(x, 0, W)) + 3 || y > AH + 6) continue; L.push([x, y, a, r, h(3), h(4), h(5)]); } L.sort((p, q) => p[1] - q[1]);
  for (const [x, y, a, r, h1, h2, h3] of L) { const n = 9, z = a / TAU * n, s = (z - Math.floor(z)) * 2 - 1, lie = a + 0.62 * s * Math.min(1, r / 70) + (h1 - 0.5) * 0.3, c = Math.cos(lie), e = Math.sin(lie) * 0.42, l = (8 + 12 * h2) * clamp(0.55 + (y - 210) / 150, 0.5, 1.3), li = (s > 0 ? 0.9 : -0.8) * Math.min(1, Math.abs(s) * 3) * (0.75 + 0.25 * Math.min(1, r / 60)) + 0.7 * (h3 - 0.5), b = 1.5 + 1.5 * li; for (let j = 0; j < l; j++) { const X = Math.round(x + c * j), Y = Math.round(y + e * j) - 150; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const i = Y * W + X; K.px[i] = LRK_FLC[clamp(Math.round(b + (j / l > 0.55 ? 0.8 : j / l < 0.2 ? -0.7 : 0)), 0, 4)]; K.th[i] = r + j; K.up[i] = h3 * 160 + 90 * Math.min(1, r / 460); } }
}
function lrkFlower(T, cx, cy, st) {
  const K = LRK_FL; if (!K.px || K.x !== cx || K.y !== cy) lrkFlowerPic(cx, cy); K.f = -1; sfkStand(T, st + 1.3, -5.92e4, (q, s) => { const R = Math.round(s * 1050), U = s < st + 0.1 ? 0 : Math.round((s - st - 0.1) / 1.1 * 255), f = Math.min(R, 520) * 256 + U; if (f !== K.f) { K.f = f; const { px, th, up, u } = K; for (let i = 0; i < u.length; i++) u[i] = th[i] < R && up[i] >= U ? px[i] : 0; K.g.putImageData(K.im, 0, 0); } q.drawImage(K.c, 0, 150); });
}
// a dot in the sun, and then it's got wings
function lrkSpeck(g, S, s, t) {
  const [SX, SY] = LRK_SUN, L = LRK_SK.sil, u = clamp((s - S.wi) / (S.dv - S.wi), 0, 1), k = Math.pow(u, 1.5), x = lerp(SX, 432, k), y = lerp(SY + 1, 56, k); if (s < S.sp) return; if (s < S.wi || !L) { const r = s < S.sp + 0.35 ? 1 : 2; g.fillStyle = '#14163c'; g.fillRect(Math.round(x + Math.sin(t * 9) * 0.6), Math.round(y), r + 1, r); return; }
  const q = L[Math.min(L.length - 1, Math.round(k * (L.length - 1)))]; g.drawImage(q.c, Math.round(x - q.x), Math.round(y - q.y));
}

// ================================================================ the camera
// (it never comes in so close that her head's behind your own plates up there, and how high she is changes)
if (typeof ART !== 'undefined' && ART.skylark) { const f = k => () => { const v = typeof View !== 'undefined' && View.F && lrkV(), S = v && v.lkS; return k(105 + (S ? Math.max(0, S.z * (1 - (S.dip || 0))) : 60)); }; Object.defineProperty(ART.skylark, 'camTall', { get: f(h => 1.68 * h), configurable: true, enumerable: true }); Object.defineProperty(ART.skylark, 'camSpot', { get: f(h => clamp(164 / h, 1, 1.7)), configurable: true, enumerable: true }); }
if (typeof ART !== 'undefined' && ART.skylark) ART.skylark.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || !S.m || !S.T) return null; const s = lrkT(a, t), v = V.of(a.actor), n = a.blows.length, i = a.done ? n - 1 : Math.min(a.bi, n - 1), g = (a.blows[i] && a.blows[i].tgt) || a.target; if (!v || !g) return null; const calm = Settings.motion === 'reduced';
  if (S.fin) return a6Keys(calm ? [[0, null], [0.7, [1, 320, 180]], [S.up + 1.4, [1, 320, 180]], [S.up + 2, null]] : [[0, null], [S.go, [1.04, 330, 174]], [S.dt, [1, 320, 180]], [S.dv, [1, 320, 180]], [S.TF - 0.02, [1.12, S.cx + 20, 200]], [S.TF + 0.2, [1.16, S.cx + 10, 206]], [S.lk, [1.34, S.cx + 12, 226]], [S.up + 0.9, [1.3, S.cx + 20, 222]], [S.up + 1.7, null]], s, c);
  if (S.m === 'trill') return s > S.T[4] + 0.24 ? sfkFrame(V, a, t, c, g.x - 220, g.x + 320, { z: 1.03, up: 110, ease: 6, stay: 0.7 }) : s < S.s0 + 0.1 ? sfkFrame(V, a, t, c, g.x - 100, v.x + 80, { z: 1.2, up: 86, ease: 5 }) : sfkFrame(V, a, t, c, g.x - 200, g.x + 200, { z: 1.34, up: 80, ease: 6, stay: 0.3 });
  if (S.m === 'stoop') return s < S.T[0] ? sfkFrame(V, a, t, c, g.x - 200, g.x + 440, s < S.dr ? { z: 1, up: 108, ease: 5 } : { z: 1.12, up: 100, ease: 8 }) : sfkFrame(V, a, t, c, g.x - 230, g.x + 250, { z: s < S.T[0] + 0.36 ? 1.24 : 1.04, up: s < S.T[0] + 0.36 ? 84 : 112, ease: s < S.T[0] + 0.36 ? 11 : 6, stay: 1 });
  if (S.m === 'low') return sfkFrame(V, a, t, c, 10, 570, { z: 1.1, up: 106, ease: 4, stay: 0.9 });
  if (S.m === 'again') return s < S.T[1] + 0.12 ? sfkFrame(V, a, t, c, g.x - 150, Math.max(g.x + 170, v.x + 60), { z: 1.36, up: 74, ease: 6 }) : sfkFrame(V, a, t, c, g.x - 150, 540, { z: 1, up: 108, ease: 7, stay: 1.1 });
  return null;
};

// ================================================================ how she comes, and how she goes
// She's sitting in the grass listening to one. Then she gets up
const LRK_CM = { hd: 0.95, off: 1.5, top: 2.2, len: 3.0 }, LRK_FA = { kn: 0.5, sit: 1.5, len: 4.2 };
if (typeof ARRIVE !== 'undefined') ARRIVE.skylark = { len: LRK_CM.len, there: true, shot: [[0, [1.46, 470, 226]], [LRK_CM.hd, [1.4, 468, 222]], [LRK_CM.off, [1.24, 462, 206]], [LRK_CM.top + 0.2, [1.06, 420, 186]], [LRK_CM.len - 0.1, [1.04, 410, 184]], [LRK_CM.len + 0.4, null]],
  keys: [[0, 'sit', 0], [LRK_CM.hd, 'sit', 0], [LRK_CM.hd + 0.26, 'nest', 0.22], [LRK_CM.off - 0.02, 'nest', 0], [LRK_CM.off + 0.12, 'up', 0.1], [LRK_CM.top - 0.2, 'up', 0], [LRK_CM.top + 0.06, 'sp', 0.2], [LRK_CM.top + 0.3, 'sp', 0], [LRK_CM.len - 0.06, 'idle', 0.36], [LRK_CM.len, 'idle', 0]],
  at: (v, s) => { const H = LRK_H[v.u.lkUp || 0], x0 = v.u.lkX0 == null ? 0 : v.u.lkX0 - v.u.x, k = clamp((s - LRK_CM.off) / (LRK_CM.top - LRK_CM.off), 0, 1), e = 1 - Math.pow(1 - k, 2.2), d = clamp((s - LRK_CM.top) / 0.6, 0, 1); return { dx: Math.round(x0 * (1 - e)), dy: Math.round(H * (1 - e) - 20 * e * (1 - smooth(d))), alpha: 1 }; },
  cues: [[0.03, (V, v, t) => { Sfx.play('lrkLark', 0, { L: 1.6, g: 0.7 }); lrkGoUp(t, (v.u.lkX0 || v.x) - 62, FIGHT_Y - 26, 3, { v: 26 }); }], [LRK_CM.hd, () => Sfx.play('lrkBreath', 0, {})], [LRK_CM.off, (V, v, t) => { const x = v.u.lkX0 || v.x; Sfx.play('lrkPass', 0, { g: 1, k: 1.15 }); Sfx.play('lrkWing', 0, { g: 1 }); lrkBits(x, FIGHT_Y, t, 20, { sp: 150 }); if (typeof odwRing === 'function') odwRing(t, x, FIGHT_Y, 340, 1.3); }], [LRK_CM.top - 0.1, (V, v) => Sfx.play('lrkUp', 0, { n: v.u.lkUp || 1 })]] };
// The song runs down. Somebody else has got one
if (typeof FALL !== 'undefined') FALL.skylark = { len: LRK_FA.len, lie: 0, shot: [[0.2, null], [1.0, [1.3, 452, 214]], [2.2, [1.42, 460, 222]], [LRK_FA.len, [1.34, 456, 206]]], at: () => ({ dx: 0, dy: 0, alpha: 1 }),
  keys: [[0, 'hurt', 0.05, 'out'], [0.4, 'hurt', 0], [LRK_FA.kn + 0.14, 'daze', 0.22], [LRK_FA.sit - 0.1, 'daze', 0], [LRK_FA.sit + 0.5, 'sit', 0.52], [LRK_FA.len, 'sit', 0]],
  cues: [[0.02, (V, v) => Sfx.play('lrkDrop', 0, { n: Math.max(1, v.u.lkUp || 1), L: 0.8 })], [LRK_FA.sit + 0.1, (V, v, t) => { Sfx.play('lrkLark', 0, { L: 2.4, g: 0.9 }); lrkGoUp(t, v.x - 56, v.y - 22, 4, { v: 12 }); }], [LRK_FA.sit + 0.4, () => Sfx.play('lrkLand', 0, { g: 0.4 })]] };

// ================================================================ what it sounds like
const LRK_SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], lrkHz = (i, k = 1) => 988 * k * Math.pow(2, LRK_SC[clamp(Math.round(i), 0, 10)] / 12);
// one note of the spear: air through a slot
const lrkBlow = (S, t, f, L, g, o = {}) => { S.tone(t, L, { type: 'sine', f0: f * (o.from || 0.94), f1: f * (o.to || 1), gain: 0.17 * g, attack: Math.min(0.03, L * 0.2), air: 0.5 }); S.tone(t, L * 0.9, { type: 'triangle', f0: f * 2 * (o.from || 0.94), f1: f * 2 * (o.to || 1), gain: 0.035 * g, attack: 0.012, air: 0.5 }); S.noise(t, L, { filter: 'bandpass', f0: f * 1.5, f1: f * 2.1, q: 5, gain: 0.12 * g, attack: L * 0.25 }); };
Object.assign(SOUNDS, {
  lrkNote(S, t, o = {}) { const f = lrkHz(o.i || 0), g = o.g || 1, L = o.L || 0.24; S.swish(t, { dur: 0.16, f0: 1500, fp: 5200, f1: 2400, q: 1.4, gain: 0.14 * g, peak: 0.55 }); lrkBlow(S, t + 0.03, f, L, g); },
  lrkUp(S, t, o = {}) { const n = o.n || 1; for (let i = 0; i < 3 + n; i++) lrkBlow(S, t + i * 0.075, lrkHz(i + (n - 1) * 2), i === 2 + n ? 0.62 : 0.1, i === 2 + n ? 0.9 : 0.7); },
  lrkDrop(S, t, o = {}) { const n = o.n || 1; for (let i = 0; i < 5 + n; i++) lrkBlow(S, t + i * (0.055 + 0.01 * i), lrkHz(6 + n - i), 0.13, 0.75 - 0.06 * i, { from: 1.05, to: 0.94 }); S.tone(t + 0.3, 0.5, { type: 'sine', f0: 620, f1: 240, gain: 0.07, attack: 0.05 }); },
  lrkBreath(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.3, { filter: 'bandpass', f0: 900, f1: 2200, q: 0.8, gain: 0.12 * g, attack: 0.16 }); S.noise(t + 0.05, 0.22, { filter: 'lowpass', f0: 420, f1: 260, gain: 0.16 * g, attack: 0.05 }); },
  lrkWing(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 3; i++) { S.noise(t + i * 0.105, 0.11, { filter: 'lowpass', f0: 760 - 90 * i, f1: 220, q: 0.8, gain: (0.32 - 0.07 * i) * g, attack: 0.035 }); S.noise(t + i * 0.105 + 0.02, 0.08, { filter: 'bandpass', f0: 2600, f1: 1700, q: 0.8, gain: 0.06 * g, attack: 0.03 }); } },
  lrkPrick(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.014, f: 3400 * k, q: 1.2, gain: 0.36 * g }); S.ring(t, { f: 2093 * k, dur: 0.4, gain: 0.06 * g, parts: [1, 2.76, 5.4], vary: 0.01 }); S.thump(t, { f0: 210 * k, f1: 76, dur: 0.11, gain: 0.38 * g }); S.noise(t, 0.09, { filter: 'bandpass', f0: 3800 * k, f1: 1500, q: 0.9, gain: 0.24 * g, attack: 0.001 }); },
  lrkHold(S, t, o = {}) { const L = o.L || 0.9, f = 1480; S.tone(t, L, { type: 'sine', f0: f * 0.86, f1: f * 1.13, gain: 0.12, attack: L * 0.4, air: 0.6 }); S.tone(t, L, { type: 'sine', f0: f * 0.868, f1: f * 1.145, gain: 0.08, attack: L * 0.4, air: 0.6 }); S.noise(t, L, { filter: 'bandpass', f0: 2300, f1: 3600, q: 4, gain: 0.09, attack: L * 0.5 }); },
  lrkPulse(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; lrkBlow(S, t, 1318 * k, 0.12, 0.42 * g); S.noise(t + 0.3, 0.26, { filter: 'bandpass', f0: 1900 * k, f1: 3400, q: 0.7, gain: 0.07 * g, attack: 0.06 }); },
  lrkDive(S, t, o = {}) { const L = o.L || 0.28; S.tone(t, L, { type: 'sine', f0: 2400, f1: 980, gain: 0.17, attack: 0.01 }); S.swish(t, { dur: L + 0.05, f0: 900, fp: 4200, f1: 1400, q: 0.9, gain: 0.44, peak: 0.86 }); },
  lrkStab(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 130, f1: 34, dur: 0.34, gain: 0.72 * g }); S.burst(t, { dur: 0.022, f: 1900, q: 0.8, gain: 0.46 * g }); S.noise(t, 0.24, { filter: 'lowpass', f0: 3600, f1: 260, q: 0.8, gain: 0.38 * g, attack: 0.002 }); S.ring(t + 0.004, { f: 1568, dur: 0.7, gain: 0.08 * g, parts: [1, 1.5, 2.76, 5.4], vary: 0.006 }); S.noise(t + 0.03, 0.34, { filter: 'bandpass', f0: 2600, f1: 4200, q: 0.7, gain: 0.14 * g, attack: 0.03 }); },
  lrkPass(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.46, f0: 420 * k, fp: 2300 * k, f1: 560 * k, q: 0.9, gain: 0.4 * g, peak: 0.5 }); S.tone(t + 0.04, 0.36, { type: 'sine', f0: 1660 * k, f1: 1180 * k, gain: 0.08 * g, attack: 0.12, air: 0.5 }); },
  lrkMow(S, t, o = {}) { const L = o.L || 0.36; S.noise(t, L, { filter: 'highpass', f0: 3400, f1: 6200, gain: 0.2, attack: L * 0.4 }); S.scrape(t, { dur: L, f0: 2600, f1: 4600, q: 1.6, gain: 0.26, flutter: 88, peak: 0.5 }); S.debris(t, 14, L, 2600, 7200, 0.1); },
  lrkRound(S, t, o = {}) { const L = o.L || 0.6, k = o.k || 1; S.tone(t, L * 0.52, { type: 'sine', f0: 1175 * k, f1: 1975 * k, gain: 0.11, attack: L * 0.2, air: 0.5 }); S.tone(t + L * 0.5, L * 0.5, { type: 'sine', f0: 1975 * k, f1: 1318 * k, gain: 0.11, attack: 0.02, air: 0.5 }); S.noise(t, L, { filter: 'bandpass', f0: 1200, f1: 2200, q: 0.8, gain: 0.1, attack: L * 0.5 }); },
  lrkStep(S, t) { S.thump(t, { f0: 120, f1: 58, dur: 0.08, gain: 0.2 }); S.noise(t, 0.08, { filter: 'bandpass', f0: 2600, f1: 3800, q: 0.7, gain: 0.09, attack: 0.01 }); },
  lrkPlant(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 176, f1: 66, dur: 0.14, gain: 0.5 * g }); S.burst(t, { dur: 0.02, f: 620, q: 1.6, gain: 0.4 * g }); S.scrape(t + 0.02, { dur: 0.22, f0: 420, f1: 760, q: 5, gain: 0.16 * g, flutter: 44 }); },
  lrkKick(S, t, o = {}) { const g = o.g || 1; for (const d of [0, 0.022]) { S.thump(t + d, { f0: 168, f1: 52, dur: 0.18, gain: 0.52 * g }); S.burst(t + d, { dur: 0.018, f: 1100, q: 0.9, gain: 0.32 * g }); } S.noise(t, 0.12, { filter: 'lowpass', f0: 2200, f1: 400, gain: 0.26 * g, attack: 0.002 }); },
  lrkLand(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 112, f1: 44, dur: 0.2, gain: 0.46 * g }); S.noise(t, 0.3, { filter: 'bandpass', f0: 2400, f1: 4400, q: 0.7, gain: 0.17 * g, attack: 0.01 }); S.debris(t, 9, 0.24, 2200, 6400, 0.09 * g); },
  // the big one. Up out of hearing
  lrkAway(S, t, o = {}) { const L = o.L || 2.4, n = Math.round(L / 0.1); for (let i = 0; i < n; i++) { const u = i / n; lrkBlow(S, t + L * u, lrkHz(2 + (i % 3) * 2 + 4 * u, 1 + 0.9 * u), 0.09, 0.9 * Math.pow(1 - u, 1.5) + 0.05); } S.noise(t + L * 0.3, L * 0.8, { filter: 'highpass', f0: 5200, f1: 8200, gain: 0.05, attack: L * 0.4 }); },
  lrkFar(S, t, o = {}) { const f = lrkHz(8 - (o.i || 0), 1.5); for (let i = 0; i < 3; i++) lrkBlow(S, t + i * 0.09, f * (1 - 0.06 * i), 0.09, 0.26 + 0.1 * i); },
  lrkNeedle(S, t, o = {}) { const f = lrkHz(9 - (o.i || 0), 1.5); S.tone(t, 0.27, { type: 'sine', f0: f * 1.5, f1: f, gain: 0.13, attack: 0.02 }); S.swish(t, { dur: 0.28, f0: 3200, fp: 7000, f1: 4200, q: 1.8, gain: 0.2, peak: 0.9 }); },
  lrkStick(S, t, o = {}) { const g = o.g || 1, f = lrkHz(5 - (o.i || 0)); S.burst(t, { dur: 0.012, f: 4200, q: 1, gain: 0.36 * g }); S.thump(t, { f0: 190, f1: 70, dur: 0.1, gain: 0.34 * g }); S.ring(t, { f, dur: 2, gain: 0.075 * g, parts: [1, 2.01, 3.02, 5.1], vary: 0.002, attack: 0.004 }); S.ring(t, { f: f * 1.006, dur: 1.7, gain: 0.04 * g, parts: [1, 2], vary: 0.002 }); },
  lrkHush(S, t, o = {}) { const L = o.L || 1.8; S.tone(t, L, { type: 'sine', f0: 52, f1: 92, gain: 0.32, attack: L * 0.6 }); S.noise(t, L, { filter: 'bandpass', f0: 380, f1: 1900, q: 0.7, gain: 0.2, attack: L * 0.8 }); S.tone(t + L * 0.3, L * 0.7, { type: 'sine', f0: 2960, f1: 2480, gain: 0.05, attack: L * 0.4 }); },
  lrkOpen(S, t) { S.noise(t, 0.24, { filter: 'lowpass', f0: 1100, f1: 300, gain: 0.34, attack: 0.03 }); S.ring(t, { f: 1318, dur: 1.4, gain: 0.05, parts: [1, 1.5, 2.01], attack: 0.05 }); },
  lrkDown(S, t, o = {}) { const L = o.L || 0.32; S.tone(t, L, { type: 'sine', f0: 3300, f1: 720, gain: 0.24, attack: 0.01 }); S.tone(t, L, { type: 'sawtooth', f0: 420, f1: 120, gain: 0.1, attack: 0.02 }); S.noise(t, L, { filter: 'bandpass', f0: 1400, f1: 3800, q: 0.6, gain: 0.5, attack: L * 0.7 }); },
  lrkGround(S, t) { S.thump(t, { f0: 96, f1: 24, dur: 0.6, gain: 0.95 }); S.thump(t, { f0: 190, f1: 48, dur: 0.24, gain: 0.6 }); S.burst(t, { dur: 0.03, f: 1500, q: 0.7, gain: 0.55 }); S.noise(t, 0.42, { filter: 'lowpass', f0: 5200, f1: 160, q: 0.7, gain: 0.56, attack: 0.001 }); S.ring(t, { f: 740, dur: 0.5, gain: 0.09, parts: [1, 2.76, 5.4] }); S.noise(t + 0.04, 0.46, { filter: 'bandpass', f0: 3600, f1: 1800, q: 0.6, gain: 0.26, attack: 0.05 }); },
  // a real one. They never do the same thing twice
  lrkLark(S, t, o = {}) { const L = o.L || 2, g = o.g || 1; let z = 0, i = 0; while (z < L) { const f = 2300 + 2500 * Math.random(), m = 2 + Math.floor(Math.random() * 4), d = 0.034 + 0.03 * Math.random(), e = g * 0.085 * Math.min(1, z / (L * 0.2) + 0.4) * Math.min(1, (L - z) / (L * 0.3)); for (let j = 0; j < m; j++) S.tone(t + z + j * d, d * 0.9, { type: 'sine', f0: f * (j & 1 ? 1.16 : 0.9), f1: f * (j & 1 ? 0.92 : 1.2), gain: e, attack: 0.006, air: 0.7, pan: 0.2 }); z += m * d + 0.012 + 0.05 * Math.random(); if (++i > 60) break; } },
});
// the music goes down while she's up there, and when she's down there's nothing at all
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments), S = a && a.actor && lrkIs(a.actor) && a.sf && a.sf.fin ? a.sf : null; if (!S) return k; const s = F.t - a.t0; return k * (s < S.dt ? 1 - 0.5 * lrkS(S.go, S.dt, s) : s < S.TF ? 0.5 - 0.2 * lrkS(S.sp, S.dv, s) : s < S.lk ? 0.3 * (1 - lrkS(S.TF, S.TF + 0.12, s)) : 0.8 * lrkS(S.lk + 0.8, S.up + 2, s)); }; }
if (typeof ART !== 'undefined' && ART.skylark) ART.skylark.stepSfx = 'lrkStep';
