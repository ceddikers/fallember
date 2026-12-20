'use strict';
// THE BEAD COUNTER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: beadcounter-moves.js; body: beadcounter.js).
//
// What is hers: wooden beads that click, and the light in the ones she has counted. Everything she throws is a bead or a ring of them; the light is
// the same candle yellow every time, so the count can be seen going out of the string and into you.

const BDCF = ['#fffce8', '#ffe890', '#ffb840', '#e08020', '#7a3410'], BDCF_W = ['#e8a878', '#9c5030', '#5c2818', '#240e0a'];
const BDC_BR = { bead: clbRamp(['#240e0a', '#5c2818', '#9c5030', '#e8a878']), lit: clbRamp(['#e08020', '#ffb840', '#ffe890', '#fffce8']) };
// one bead on the stage, wood or lit, r its size
function bdcDot(q, x, y, r, lit) { x = Math.round(x); y = Math.round(y); const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; const v = d > r - 0.7 ? 3 : i + j < -r * 0.6 ? 0 : i + j < r * 0.5 ? 1 : 2; q.fillStyle = lit ? BDCF[Math.min(3, v)] : BDCF_W[v]; q.fillRect(x + i, y + j, 1, 1); } }
// the string across the stage during Tell the Beads: { P: its points, run: where lights are on it }
function bdcLine(v, t, a) {
  const A = v.bdcHand; if (!a || a.id !== 'bdcTell' || !A) return null; const s = t - a.t0, B = a.blows, last = B[B.length - 1].L, h = a.target, dir = View.dirOf(v.u), out = smooth(clamp((s - 0.42) / 0.36, 0, 1)), back = smooth(clamp((t - last - 0.2) / 0.36, 0, 1)), k = out * (1 - back); if (k <= 0.02) return null;
  const E = { x: h.x - dir * 4, y: h.y - 22 }, n = 40, P = [], shk = B.reduce((m, b) => (t >= b.L && t < b.L + 0.3 ? Math.max(m, 1 - (t - b.L) / 0.3) : m), 0), sag = 12 + 60 * (1 - out) + 40 * back;
  for (let i = 0; i <= n; i++) { const c = i / n, z = c * k; P.push({ x: lerp(A.x, E.x, z), y: Math.min(lerp(v.u.y, h.y, z) - 2, lerp(A.y, E.y, z) + sag * 4 * c * (1 - c) * k + Math.sin(c * 20 - t * 60) * 2.6 * shk * Math.sin(Math.PI * c)) }); }
  const run = []; B.forEach((b, i) => { const go = [0.5, 0.38, 0.2][i] || 0.3, z = (t - (b.L - go)) / go; if (z > 0 && z < 1) run.push({ k: z, big: i === 2 }); }); return { P, run };
}
ART.beadcounter.drawOver = function (q, v, t) {
  const C = v.bdcL; if (!C || !(v.alpha > 0)) return; const Q = clbAlong(C.P, 6);
  clbLine(q, v.bdcS1 || (v.bdcS1 = {}), C.P, P => { for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], BDC_BR.bead.d); clbAlong(P, 6).forEach(p => clbBeadDot(p, 2.5, false, BDC_BR)); }, '#ffe0b0');
  for (const r of C.run) { const m = r.k * (Q.length - 1); for (let i = 0; i < Q.length; i++) { const d = m - i; if (d < -0.6 || d > 5) continue; const f = d < 0.8 ? 1 : 1 - d / 5; bdcDot(q, Q[i].x, Q[i].y, 2.4 + (r.big ? 2.4 : 1.4) * f, true); if (d < 0.8) for (let j = 0; j < (r.big ? 8 : 5); j++) { const an = j / (r.big ? 8 : 5) * TAU + t * 9, l = r.big ? 9 : 6; A1FX.ln(q, Q[i].x + Math.cos(an) * l * 0.7, Q[i].y + Math.sin(an) * l * 0.7, Q[i].x + Math.cos(an) * l * 1.3, Q[i].y + Math.sin(an) * l * 1.3, BDCF[1]); } } }
};
// a bead let go: straight, with the string's twang behind it
FX_KINDS.bdcShot = (q, e, u, dt) => { const A = e.A, B = e.B, at = k => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - 5 * Math.sin(Math.PI * k) }); for (let i = 9; i >= 1; i--) { const a = at(Math.max(0, u - i * 0.055)), b = at(Math.max(0, u - (i - 1) * 0.055)); A1FX.ln(q, a.x, a.y, b.x, b.y, BDCF[i < 3 ? 1 : i < 6 ? 2 : 3], 1 - i * 0.07, i < 4 ? 3 : i < 7 ? 2 : 1); } const p = at(u); bdcDot(q, p.x, p.y, 3.6, true); };
// where one lands: it breaks, and the pieces ring out round the place in a small circle of smaller beads
FX_KINDS.bdcPop = (q, e, u, dt) => { const n = e.n || 9, k = easeOut(u); for (let i = 0; i < n; i++) { if (hash2(i, 1, e.seed) < u * 1.5 - 0.6) continue; const a = i / n * TAU + (e.seed % 7), r = e.r * k, f = 10 * u * u; bdcDot(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.85 + f, 1.7 * (1 - u) + 0.6, u < 0.55); } if (u < 0.4) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, r = e.r * (0.3 + 0.8 * k); A1FX.ln(q, e.x + Math.cos(a) * r * 0.6, e.y + Math.sin(a) * r * 0.5, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.85, BDCF[u < 0.15 ? 0 : 1]); } };
// a hoop of beads lying on the floor, running out from under her palms to one of you; it stands up as it gets there and shuts over them
FX_KINDS.bdcHoop = (q, e, u, dt) => {
  const k = clamp(u / 0.74, 0, 1), m = k * k * 0.3 + k * 0.7, c = clamp((u - 0.74) / 0.26, 0, 1), x = lerp(e.x0, e.x1, m), y = lerp(e.y0, e.y1, m) - 20 * easeOut(c), rx = 15 + 10 * Math.sin(Math.PI * Math.min(1, k)) - 13 * c * c, ry = 4.5 + 14 * easeOut(c) - 12 * c * c * c, n = 16;
  if (c <= 0) for (let i = 1; i < 14; i++) { const z = Math.max(0, m - i * 0.035), X = lerp(e.x0, e.x1, z), Y = lerp(e.y0, e.y1, z); if (hash2(i, Math.floor(dt * 30), 3) < 0.35) continue; A1FX.px(q, X + (hash2(i, 2, 3) - 0.5) * 24, Y - 2 - 6 * hash2(i, 5, Math.floor(dt * 20)), BDCF[i < 5 ? 1 : 2]); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU + dt * 7; bdcDot(q, x + Math.cos(a) * rx, y + Math.sin(a) * ry - Math.abs(Math.sin(a * 2 + dt * 14)) * 2.5 * (1 - c), 2.5, i % 2 === 0 || c > 0); }
};
// the palms on the boards
FX_KINDS.bdcPalm = (q, e, u) => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 8 + 20 * easeOut(u); if (hash2(i, 1, e.seed || 2) < u * 1.2 - 0.1) continue; A1FX.ln(q, e.x + Math.cos(a) * r * 0.8, e.y + Math.sin(a) * r * 0.26, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.32, BDCF[u < 0.3 ? 1 : 3]); } };
// the reckoning: the ring goes across, spinning, with all the light of the counted beads in the middle of it. n how many
FX_KINDS.bdcBig = (q, e, u, dt) => {
  const k = u, z = e.n / BDC_MAX, at = s => ({ x: lerp(e.A.x, e.B.x, s), y: lerp(e.A.y, e.B.y, s) }), R = 12 + 15 * z, p = at(k);
  for (let i = 1; i < 22; i++) { const s = Math.max(0, k - i * 0.03), c = at(s), w = R * (1 - i / 22); for (const g of [-1, 1]) A1FX.ln(q, c.x, c.y + g * w * 0.9, c.x + e.dir * -4, c.y + g * w * 0.86, BDCF[i < 5 ? 1 : i < 12 ? 2 : 3], 1 - i / 24, i < 8 ? 2 : 1); if (hash2(i, Math.floor(dt * 40), 4) < 0.5 + 0.4 * z) A1FX.px(q, c.x, c.y + (hash2(i, 3, Math.floor(dt * 40)) - 0.5) * 2 * w, BDCF[1]); }
  for (let y = -Math.ceil(R); y <= R; y++) { const w = Math.sqrt(Math.max(0, 1 - y * y / R / R)) * R * 0.5; for (const [f, c] of [[1, 3], [0.8, 2], [0.55, 1], [0.3, 0]]) { const r = (Math.abs(y) / R < f ? 1 : 0) * w * f * (0.9 + 0.2 * hash2(y, Math.floor(dt * 30), c)); if (r >= 0.5) A1FX.ln(q, p.x - r, p.y + y, p.x + r, p.y + y, BDCF[c]); } }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + dt * 12; bdcDot(q, p.x + Math.cos(a) * R * 0.62, p.y + Math.sin(a) * R * 1.15, 3, i < Math.round(16 * z)); }
};
// where it lands: rings of light one inside the other, one for every two beads, and every bead of it goes flying
FX_KINDS.bdcSum = (q, e, u, dt) => {
  const n = Math.max(1, Math.ceil(e.n / 2)); for (let r = 0; r < n; r++) { const s = clamp((u - r * 0.07) / 0.6, 0, 1); if (s <= 0 || s >= 1) continue; const R = (16 + 13 * r) * easeOut(s) + 5, m = 24 + r * 8; for (let i = 0; i < m; i++) { if (hash2(i, r, 6) < s * 1.3 - 0.35) continue; const a = i / m * TAU + r, a2 = a + TAU / m * 0.8; A1FX.ln(q, e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.8, e.x + Math.cos(a2) * R, e.y + Math.sin(a2) * R * 0.8, BDCF[s < 0.3 ? 0 : s < 0.6 ? 1 : 2], 1, s < 0.4 ? 3 : 2); } }
  for (let i = 0; i < 8 + 2 * e.n; i++) { const H = j => hash2(i, j, 9), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 330, 70 + 160 * H(2), 430, dt, e.fy); if (H(3) < u * 1.4 - 0.5) continue; bdcDot(q, f.x, f.y - 2, 2.2, i < e.n && u < 0.7); }
};
// three beads going out: thin smoke off each
FX_KINDS.bdcOut = (q, e, u) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const s = u * 1.3 - j * 0.06; if (s < 0 || s > 1) continue; A1FX.px(q, e.x + (i - 1) * 15 + Math.sin(s * 6 + i + j * 0.4) * 3, e.y - 24 * s, j < 2 ? '#c8c0d4' : '#7c748c', 1 - s * 0.6); } };
// her string broken: every bead of it on the floor, bouncing
FX_KINDS.bdcSpill = (q, e, u, dt) => { for (let i = 0; i < 24; i++) { const H = j => hash2(i, j, 12), a = i / 24 * TAU; let t = dt, vy = 60 + 90 * H(2), y = e.y - 24 + Math.sin(a) * 8, g = 420, x = e.x + Math.cos(a) * 30 + (H(1) - 0.5) * 110 * Math.min(1.1, dt), fy = e.y + (H(5) - 0.4) * 12; for (let b = 0; b < 4; b++) { const T = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (fy - y)))) / g; if (t < T || b === 3) { y = b === 3 ? fy : y - vy * t + g * t * t / 2; break; } t -= T; y = fy; vy *= 0.5 * (b ? 0.7 : 1); vy = Math.max(vy, 24); } if (u > 0.75 && H(6) < (u - 0.75) * 4) continue; bdcDot(q, x, y - 2, 2.4, false); } };

ART.beadcounter.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, Y = [255, 205, 110];
  if (id === 'bdcCount') {
    B.forEach((b, i) => {
      X.pre(i, i ? 0.5 : 0.8, 'pk', (q, T) => play('bdcClick', T, { i })); X.pre(i, i ? 0.4 : 0.55, 'dr', (q, T) => play('bdcDraw', T));
      X.pre(i, 0.16, 'go', (q, T, v) => { const A = av.bdcHand, o = X.out(b); if (A && v) Fx.kind('bdcShot', { A: { x: A.x + dir * 6, y: A.y }, B: { x: v.u.x - dir * 4, y: v.u.y - 24 }, t0: T, life: 0.16 }); play('bdcTwang', T); });
      X.hit(i, (q, x, y, o) => { if (o) return; Fx.kind('bdcPop', { x, y, r: 17, seed: X.sd(i), t0: b.L, life: 0.36 }); play('bdcKnock', b.L); light(x, y, 60, b.L, 0.3, 0.2, Y); shake(b.L, 1.8); });
    });
  }
  if (id === 'bdcKneel') {
    at('up', T0 + 0.1, T => play('bdcRattle', T));
    B.forEach((b, i) => {
      X.pre(i, 0.3, 'sl', (q, T, v) => { const x0 = u.x + dir * 26; Fx.kind('bdcPalm', { x: x0, y: u.y + 1, t0: T, life: 0.3, floor: true, seed: i + 2 }); Fx.dust({ x: x0, y: u.y, dir, n: 4, t0: T }); play('bdcSlap', T); shake(T, 1.6); if (v) { Fx.kind('bdcHoop', { x0, y0: u.y, x1: v.u.x, y1: v.u.y, t0: T, life: 0.4 }); play('bdcRoll', T); } });
      X.hit(i, (q, x, y, o, v) => { if (o) return; Fx.kind('bdcPop', { x: v.u.x, y: v.u.y - 20, r: 24, n: 14, seed: X.sd(i), t0: b.L + 0.04, life: 0.42 }); play('bdcShut', b.L); light(v.u.x, v.u.y - 16, 80, b.L, 0.35, 0.25, Y); shake(b.L, 2.4); });
    });
  }
  if (id === 'bdcTell') {
    at('g', T0 + 0.1, T => play('bdcRattle', T)); at('c', T0 + 0.44, T => play('bdcCast', T));
    B.forEach((b, i) => { const go = [0.5, 0.38, 0.2][i]; X.pre(i, go, 'r', (q, T) => play('bdcRun', T, { go, i })); X.hit(i, (q, x, y, o) => { if (o) return; Fx.kind('bdcPop', { x, y, r: i === 2 ? 28 : 18, n: i === 2 ? 14 : 9, seed: X.sd(i), t0: b.L, life: 0.4 }); play('bdcKnock', b.L, { k: i === 2 ? 1.4 : 1 }); light(x, y, i === 2 ? 110 : 70, b.L, 0.35, 0.25, Y); shake(b.L, i === 2 ? 3.4 : 1.8); }); });
  }
  if (id === 'bdcReckon') {
    const n = a.bdcN || 0, b = B[0]; at('up', T0 + 0.5, T => play('bdcRise', T)); for (let i = 0; i < n; i++) at('n' + i, T0 + 0.95 + i * 1.05 / Math.max(1, n), T => { play('bdcCountUp', T, { i }); const r = av.bdcRing; if (r) Fx.star({ x: r.x + Math.cos(i * 2.4) * 14, y: r.y + Math.sin(i * 2.4) * 24, t0: T, size: 5 }); });
    X.pre(0, 0.5, 'dr', (q, T) => play('bdcPull', T));
    X.pre(0, 0.2, 'go', (q, T, v) => { const A = av.bdcRing; if (A && v) Fx.kind('bdcBig', { A: { x: A.x, y: A.y }, B: { x: v.u.x - dir * 6, y: v.u.y - 26 }, n, dir, t0: T, life: 0.2 }); play('bdcLoose', T, { n }); });
    X.hit(0, (q, x, y, o, v) => { if (o) { Fx.kind('bdcSum', { x: x - dir * 10, y, fy: v.u.y, n: Math.ceil(n / 3), t0: b.L, life: 0.7 }); return; } Fx.kind('bdcSum', { x, y, fy: v.u.y, n, t0: b.L, life: 0.95 }); Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y + 1, r: 18 + 2.4 * n, t0: b.L, life: 0.4, floor: true, seed: 3 }); play('bdcToll', b.L, { n }); light(x, y, 90 + 16 * n, b.L, 0.3 + 0.04 * n, 0.5, Y); shake(b.L, 2.5 + 0.5 * n, 0.34); });
  }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this;
    if (e.type === 'bdcBead') { const v = V.of(e.unit), R = v && v.bdcRing; if (R) { if (e.d > 0) { const b = v.bdcP ? bdcBead(v.bdcP, Math.max(0, e.n - 1)).p : { x: 0, y: -27 }, w = clbWorld(v)(b); Fx.star({ x: w.x, y: w.y, t0: e.t, size: 6, life: 0.2 }); Sfx.play('bdcClick', 0, { i: e.n }); } else { Fx.kind('bdcOut', { x: R.x, y: R.y - 4, t0: e.t, life: 0.8 }); Sfx.play('bdcPuff'); } } }
    return r;
  };
}
// ---------------------------------------------------------------- up the stair on her knees: bow, draw herself up to her hands, bow again, three times, the ring turning over her back. And
// down: the string breaks and the beads go everywhere, and she bows and stays there
ARRIVE.beadcounter = {
  len: 3.0, keys: [[0, 'arBow', 0], [0.4, 'arUp', 0.36], [0.78, 'arBow', 0.34, 'in'], [1.2, 'arUp', 0.38], [1.58, 'arBow', 0.34, 'in'], [2.0, 'arUp', 0.38], [2.2, 'arUp', 0], [2.75, 'idle', 0.46]],
  at(v, s) { const k = [0, 0.8, 1.6].reduce((m, b) => m + smooth(clamp((s - b) / 0.42, 0, 1)), 0) / 3; return { dx: LIFE.edge(v, 60) * (1 - k), dy: 0 }; },
  cues: [0.05, 0.78, 1.58].map(s => [s, (V, v, t) => { Sfx.play('bdcSlap', 0, { k: 0.6 }); Fx.dust({ x: v.x + View.dirOf(v.u) * 24, y: v.u.y, dir: View.dirOf(v.u), n: 3, t0: t }); }]).concat([[2.1, () => Sfx.play('bdcRattle')]]),
};
FALL.beadcounter = {
  len: 2.4, lie: 0.3, keys: [[0, 'flHit', 0.1, 'out'], [0.26, 'flHit', 0], [0.75, 'flSag', 0.4], [1.0, 'flSag', 0], [1.6, 'flDown', 0.5], [2.4, 'flDown', 0]],
  cues: [[0.06, (V, v, t) => { Fx.kind('bdcSpill', { x: v.x, y: v.u.y, t0: t, life: 2.4 }); Sfx.play('bdcSpill'); }], [1.58, () => Sfx.play('bdcSlap', 0, { k: 0.5 })]],
};
const bdcTick = (S, t, f = 1500, g = 0.14) => { S.burst(t, { dur: 0.016, f, q: 3, gain: g }); S.ring(t, { f: f * 0.62, dur: 0.05, gain: g * 0.35, parts: [1, 2.4] }); };
Object.assign(SOUNDS, {
  bdcClick(S, t, o = {}) { const i = o.i || 0; bdcTick(S, t, 1200 + 70 * i, 0.16); S.ring(t + 0.01, { f: 660 * Math.pow(2, i / 12), dur: 0.35, gain: 0.04, parts: [1, 2.76] }); },
  bdcDraw(S, t) { for (let i = 0; i < 5; i++) bdcTick(S, t + i * 0.07, 900 + 60 * i, 0.04); S.noise(t, 0.36, { filter: 'bandpass', f0: 500, f1: 1100, q: 3, gain: 0.05, attack: 0.2 }); },
  bdcTwang(S, t) { S.pluck(t, { f: 196, dur: 0.3, gain: 0.16 }); S.swish(t, { dur: 0.17, f0: 900, fp: 2600, f1: 1400, q: 1.2, gain: 0.16, peak: 0.6 }); },
  bdcKnock(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.03, f: 1100, q: 1.2, gain: 0.3 * k }); S.thump(t, { f0: 300, f1: 110, dur: 0.1, gain: 0.26 * k }); for (let i = 0; i < 5; i++) bdcTick(S, t + 0.03 + i * 0.03 + Math.random() * 0.02, 1400 + 500 * Math.random(), 0.06); },
  bdcRattle(S, t) { for (let i = 0; i < 9; i++) bdcTick(S, t + i * 0.038 + Math.random() * 0.015, 1100 + 600 * Math.random(), 0.05); },
  bdcSlap(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.03, f: 1500, q: 0.7, gain: 0.26 * k }); S.thump(t, { f0: 170, f1: 70, dur: 0.12, gain: 0.3 * k }); },
  bdcRoll(S, t) { for (let i = 0; i < 12; i++) bdcTick(S, t + i * 0.024, 700 + 50 * i, 0.05); S.noise(t, 0.3, { filter: 'bandpass', f0: 300, f1: 900, q: 1, gain: 0.08, attack: 0.05 }); },
  bdcShut(S, t) { for (let i = 0; i < 4; i++) bdcTick(S, t + i * 0.008, 1300 + 200 * i, 0.16); S.ring(t + 0.02, { f: 587, dur: 0.6, gain: 0.08, parts: [1, 2.76, 5.4] }); },
  bdcCast(S, t) { S.swish(t, { dur: 0.3, f0: 400, fp: 1600, f1: 900, q: 1, gain: 0.18, peak: 0.6 }); for (let i = 0; i < 14; i++) bdcTick(S, t + i * 0.022, 1000 + 40 * i, 0.05); },
  bdcRun(S, t, o = {}) { const go = o.go || 0.4, n = 8; for (let i = 0; i < n; i++) S.ring(t + i / n * go, { f: 523 * Math.pow(2, (i * 2 + (o.i || 0) * 2) / 12), dur: 0.14, gain: 0.04, parts: [1, 2] }); },
  bdcRise(S, t) { S.swell(t, 1.2, { f0: 200, f1: 420, gain: 0.08 }); SOUNDS.bdcRattle(S, t + 0.1); },
  bdcCountUp(S, t, o = {}) { const i = o.i || 0; bdcTick(S, t, 1300 + 90 * i, 0.14); S.ring(t, { f: 440 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] / 12), dur: 0.7, gain: 0.07, parts: [1, 2, 2.76] }); },
  bdcPull(S, t) { S.swish(t, { dur: 0.3, f0: 900, fp: 300, f1: 200, q: 0.8, gain: 0.2, peak: 0.5 }); },
  bdcLoose(S, t, o = {}) { S.swish(t, { dur: 0.24, f0: 300, fp: 1500, f1: 900, q: 0.7, gain: 0.24 + 0.01 * (o.n || 0), peak: 0.75 }); },
  bdcToll(S, t, o = {}) { const k = 0.5 + 0.06 * (o.n || 0); S.thump(t, { f0: 130, f1: 36, dur: 0.34, gain: 0.5 * k }); S.ring(t, { f: 220, dur: 2.2 * k, gain: 0.2 * k, parts: [1, 2, 2.4, 3.6, 5.2] }); S.ring(t + 0.01, { f: 440, dur: 1.2, gain: 0.1 * k, parts: [1, 2.76] }); S.burst(t, { dur: 0.05, f: 900, q: 0.6, gain: 0.26 * k }); for (let i = 0; i < 10; i++) bdcTick(S, t + 0.1 + i * 0.06 + Math.random() * 0.03, 1100 + 700 * Math.random(), 0.06); },
  bdcPuff(S, t) { S.noise(t, 0.3, { filter: 'highpass', f0: 3800, f1: 2000, gain: 0.07, attack: 0.01 }); bdcTick(S, t, 700, 0.08); },
  bdcSpill(S, t) { S.pluck(t, { f: 330, dur: 0.2, gain: 0.14 }); for (let i = 0; i < 34; i++) bdcTick(S, t + 0.12 + Math.pow(i / 34, 1.4) * 1.5 + Math.random() * 0.03, 1000 + 900 * Math.random(), 0.1 * (1 - i / 44)); },
});
clbIcons(A => { A.bdcBeads = { pal: { a: '#fffce8', b: '#ffb840', c: '#e08020', d: '#9c5030', e: '#5c2818' }, rows: ['..bab..', '.d...b.', 'd.....a', 'e.....b', 'd.....c', '.e...d.', '..ded..'] }; });
