'use strict';
// THE CHAIN WARDEN'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: chainwarden-moves.js; body: chainwarden.js).
//
// What is his: the chain across the stage, a real one that hangs, drags on the boards, ripples and goes tight with his hands; the lock on the end of
// it; and what a lock does when it shuts: two halves of a ring of light that meet. The light comes out of the keyhole.

const CWDF_G = ['#fffbe0', '#ffe69c', '#dca83c', '#a0701c', '#4e3208'], CWDF_I = ['#ffffff', '#d8dcec', '#787c90', '#3a3c4a'];
// where the chain and the lock are, when the lock isn't in his hand: { P: points from his hand, L: the lock, turn, open }
function cwdLine(v, t, a) {
  const u = v.u, A = v.cwdHand, F = View.F; if (!F || !A) return null; const dir = View.dirOf(u); let E = null, turn = 0, open = 0, sag = v.cwdSl, fy = u.y, wav = null;
  const at = h => { const q = View.of(h); return q ? { x: (q.x || h.x) - dir * 9, y: h.y - 9 } : { x: h.x - dir * 9, y: h.y - 9 }; };
  if (a && a.id === 'cwdLock') {
    const b = a.blows[0], S = b.L - 0.29, h = b.tgt || a.target; if (t < S) { v.cwdOut = null; return null; }
    const o = v.cwdOut || (v.cwdOut = { x: A.x + dir * 4, y: A.y }), to = { x: h.x - dir * 8, y: h.y - 24 }, k = clamp((t - S) / (b.L - S), 0, 1);
    if (k < 1 || !b.grade) { E = { x: lerp(o.x, to.x, k), y: lerp(o.y, to.y, k) - 14 * 4 * k * (1 - k) }; turn = -90 * dir * (1 - k) - 360 * k * dir; sag = 0.1 + 0.15 * k; fy = lerp(u.y, h.y, k); open = 1; }
  }
  const h = u.cwdOn;
  if (!E && h && !u.down) { E = at(h); const s = v.cwdShutT != null ? clamp((t - v.cwdShutT) / 0.22, 0, 1) : 1; E.y = lerp(h.y - 24, h.y - 9, easeIn(s)); turn = 10 * Math.sin(t * 2.1) * (0.3 + sag); fy = h.y; v.cwdBack = null; }
  if (!E) {          // knocked away, or sprung: it drops on the boards and he drags it home
    const B = v.cwdBack; if (!B || t > B.t0 + 1.15 || t < B.t0 - 0.2) return null; const s = Math.max(0, t - B.t0), f = clamp(s / 0.32, 0, 1), d = smooth(clamp((s - 0.36) / 0.72, 0, 1)), g = { x: B.x - dir * 16 * f, y: lerp(B.y - 16, B.fy - 4, f * f) - 16 * 4 * f * (1 - f) };
    E = { x: lerp(g.x, A.x, d), y: lerp(g.y, A.y + 20, d * d) }; turn = dir * 200 * f * (1 - d); open = 1 - d; sag = lerp(0.7, 0.2, d); fy = lerp(B.fy, u.y, d);
  }
  // what is running down it
  if (a && a.id === 'cwdSlack') wav = [[a.blows[0].L - 0.34, a.blows[0].L, 15, 0.13], [a.blows[1].L - 0.17, a.blows[1].L, 30, 0.1]];
  const n = 34, P = [], shk = a && (a.id === 'cwdYank' || a.id === 'cwdSlack') ? a.blows.reduce((m, b) => (t >= b.L && t < b.L + 0.4 ? Math.max(m, 1 - (t - b.L) / 0.4) : m), 0) : 0;
  for (let i = 0; i <= n; i++) {
    const k = i / n; let x = lerp(A.x, E.x, k), y = lerp(A.y, E.y, k) + sag * 46 * 4 * k * (1 - k);
    if (v.cwdLp > 0) { const c = clamp(v.cwdLk, 0.1, 0.96), m = k < c ? Math.sin(Math.PI / 2 * k / c) : Math.cos(Math.PI / 2 * (k - c) / (1 - c)); y = lerp(y, lerp(A.y, E.y, k) - 92 * m, clamp(v.cwdLp, 0, 1)); }
    if (wav) for (const [s, e, h1, w] of wav) if (t > s && t < e + 0.03) { const z = (k - (t - s) / (e - s)) / w; y -= h1 * Math.exp(-z * z) * (1 - 0.35 * k); }
    if (shk > 0) y += Math.sin(k * 26 + t * 90) * 2.4 * shk * Math.sin(Math.PI * k);
    P.push({ x, y: Math.min(y, lerp(u.y, fy, k) + 1 - (i === n ? 4 : 0)) });
  }
  return { P, L: E, turn, open };
}
ART.chainwarden.drawOver = function (q, v, t) {
  const C = v.cwdL; if (!C || !(v.alpha > 0)) return; clbLine(q, v.cwdS || (v.cwdS = {}), C.P, P => clbChain(P, CLB_CHAIN, 1.05), '#b8a8ff');
  const tn = Math.round(C.turn / 12) * 12, op = Math.round(C.open * 4) / 4; clbStamp(q, v.cwdS2 || (v.cwdS2 = {}), tn + '|' + op, [-26, -26, 26, 26], () => clbLock({ x: 0, y: -2 }, 1.5, CLB_CHAIN, tn, CLB_GOLD, op), C.L.x, C.L.y, { rim: '#ffe69c' });
};
// shut: two halves of a ring come together round them, and the keyhole lights up in the middle
FX_KINDS.cwdShut = (q, e, u, dt) => {
  const c = easeIn(clamp(u / 0.3, 0, 1)), f = clamp((u - 0.4) / 0.6, 0, 1), R = 25, g = 26 * (1 - c);
  for (const s of [-1, 1]) for (let i = 0; i <= 26; i++) { if (hash2(i, s + 3, 4) < f * 1.2 - 0.1) continue; const a = (i / 26 - 0.5) * Math.PI, x = e.x + s * (g + Math.cos(a) * R), y = e.y + Math.sin(a) * R * 0.9; A1FX.ln(q, x, y, x + s * 2.4, y, CWDF_G[f > 0 ? 2 : c < 1 ? 1 : 0], 1, 2); if (i % 4 === 0) A1FX.ln(q, x + s * 3, y, x + s * (6 + 4 * c), y, CWDF_G[2], 1 - f); }
  if (c >= 1 && f < 0.75) { const k = 1 - f; for (let y = -6; y <= 9; y++) { const w = y < 1 ? Math.sqrt(Math.max(0, 14 - (y + 2) * (y + 2))) : 1.5 + y * 0.28; A1FX.ln(q, e.x - w * k, e.y + y * k, e.x + w * k, e.y + y * k, CWDF_G[f < 0.2 ? 0 : 1]); } }
};
// sprung: the same ring thrown open in two, links flying
FX_KINDS.cwdOpen = (q, e, u, dt) => {
  const k = easeOut(u); for (const s of [-1, 1]) for (let i = 0; i <= 22; i++) { if (hash2(i, s + 5, 4) < u * 1.3 - 0.2) continue; const a = (i / 22 - 0.5) * Math.PI * 0.9 + s * k * 0.7, x = e.x + s * (30 * k + Math.cos(a) * 18), y = e.y - 10 * k + Math.sin(a) * 18; A1FX.ln(q, x, y, x + s * 2, y, CWDF_G[u < 0.25 ? 0 : u < 0.6 ? 1 : 2], 1, 2); }
  for (let i = 0; i < 9; i++) { const H = j => hash2(i, j, 8), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 190, 70 + 90 * H(2), 430, dt, e.fy); if (H(3) < u * 1.2 - 0.3) continue; A1FX.ln(q, f.x - 2, f.y, f.x + 2, f.y, CWDF_I[2], 1, 3); A1FX.px(q, f.x, f.y, '#101018'); A1FX.px(q, f.x - 2, f.y - 1, '#ffffff'); }
};
// the chain goes tight: light runs its whole length, from his hands to them
FX_KINDS.cwdTaut = (q, e, u) => { const C = e.v.cwdL; if (!C) return; const P = C.P, n = P.length - 1; for (let i = 1; i <= n; i++) { const k = i / n, z = Math.abs(k - u * 1.5); if (z > 0.3 || hash2(i, 2, 9) < u * 0.7) continue; A1FX.ln(q, P[i - 1].x, P[i - 1].y - 1, P[i].x, P[i].y - 1, z < 0.12 ? '#ffffff' : CWDF_G[1], 1, e.big ? 3 : 2); if (i % 3 === 0) { const l = (e.big ? 9 : 5) * (1 - z * 3); A1FX.ln(q, P[i].x, P[i].y - 2, P[i].x + e.dir * l * 0.5, P[i].y - 2 - l, CWDF_G[2], 1 - u); } } };
// the crack of it: a white jag either side of where it lands, gone at once
FX_KINDS.cwdCrack = (q, e, u) => { if (u > 0.85) return; for (let s = 0; s < 5; s++) { let x = e.x, y = e.y; const a = (s * 72 + 20 + 30 * hash2(s, 1, e.seed)) * D2R; for (let i = 0; i < 5; i++) { const l = (e.r / 5) * easeOut(Math.min(1, u * 3)) * (0.7 + 0.6 * hash2(s, i, e.seed)), b = a + (i % 2 ? 0.75 : -0.75), X = x + Math.cos(b) * l, Y = y + Math.sin(b) * l * 0.85; if (hash2(s, i + 9, e.seed) > u * 1.2 - 0.15) A1FX.ln(q, x, y, X, Y, u < 0.3 ? '#ffffff' : i < 2 ? CWDF_G[1] : CWDF_I[2], 1, i < 2 && u < 0.4 ? 2 : 1); x = X; y = Y; } } };
// boards jumping where the chain comes down on them, all along it
FX_KINDS.cwdBoards = (q, e, u, dt) => { for (let i = 0; i < 26; i++) { const k = i / 25, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), s = dt - 0.1 * (1 - k); if (s < 0) continue; const h = Math.max(0, 70 * (0.5 + 0.7 * k) * s - 260 * s * s), w = 2 + Math.round(3 * hash2(i, 1, 5)); if (hash2(i, 4, 5) < u * 1.4 - 0.5) continue; A1FX.ln(q, x, y - h, x + w, y - h - 2 * hash2(i, 2, 5), h > 1 ? '#8a6248' : '#4a3028', 1, 2); if (k > 0.6 && h > 3) A1FX.px(q, x + 1, y - h - 2, '#e0b890'); } };

ART.chainwarden.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, G = CWDF_G;
  const clank = (b, x, y, o, k) => { if (o) return; Fx.star({ x, y, t0: b.L, size: 7 * k }); Fx.sparks({ x, y, dx: dir, dy: -0.5, n: Math.round(8 * k), speed: 170, t0: b.L, tones: [G[0], G[1], G[2]] }); play('cwdClank', b.L, { k }); shake(b.L, 2.4 * k, 0.18); };
  if (id === 'cwdLock') {
    for (const [i, s] of [0.42, 0.66, 0.88, 1.08].entries()) at('wh' + i, T0 + s, T => play('cwdWhirl', T, { i }));
    at('st', T0 + 0.4, T => Fx.kind('clbStreak', { v: av, T: G, t0: T, life: 0.95, hold: 0.16, wide: 0.5 })); at('thr', B[0].L - 0.3, T => { play('cwdRun', T); Fx.dust({ x: u.x + dir * 14, y: u.y, dir: -dir, n: 5, t0: T }); });
    X.hit(0, (b, x, y, o, v) => { clank(b, x, y, o, 1.1); if (o) play('cwdDrop', b.L + 0.05); if (b.grade === 'clean') Fx.kind('cwdOpen', { x, y, fy: v.u.y, t0: b.L, life: 0.5 }); });
  }
  if (id === 'cwdYank') {
    for (const s of [0.16, 0.4]) at('h' + s, T0 + s, T => play('cwdRattle', T));
    B.forEach((b, i) => {
      X.pre(i, 0.02, 'ta', (q, T) => { Fx.kind('cwdTaut', { v: av, big: i > 0, dir: -dir, t0: T, life: i ? 0.34 : 0.24 }); play('cwdTight', T, { k: i ? 1.2 : 0.8 }); });
      X.hit(i, (b, x, y, o, v) => { clank(b, v.u.x - dir * 8, v.u.y - 12, o, i ? 1.2 : 0.7); for (let j = 0; j < (i ? 3 : 1); j++) Fx.dust({ x: v.u.x + dir * 6 * j, y: v.u.y, dir: dir, n: 5, t0: b.L + 0.03 * j }); if (i) { Fx.dust({ x: u.x + dir * 18, y: u.y, dir, n: 7, t0: b.L }); light(v.u.x, v.u.y - 14, 90, b.L, 0.35, 0.35, [255, 220, 140]); } });
    });
    X.pre(1, 0.44, 're', (b, T) => play('cwdRattle', T));
  }
  if (id === 'cwdSlack') {
    at('lo', T0 + 0.2, T => play('cwdDrop', T)); X.pre(0, 0.36, 'rp', (b, T) => play('cwdRun', T, { k: 0.8 }));
    X.hit(0, (b, x, y, o, v) => { clank(b, x, v.u.y - 14, o, 0.8); Fx.dust({ x: v.u.x, y: v.u.y, dir, n: 6, t0: b.L }); });
    X.pre(1, 0.55, 'lo2', (b, T) => play('cwdDrop', T)); X.pre(1, 0.18, 'cr', (b, T) => { play('cwdRun', T, { k: 1.3 }); });
    X.hit(1, (b, x, y, o, v) => { Fx.kind('cwdTaut', { v: av, big: true, dir: -dir, t0: b.L - 0.02, life: 0.3 }); Fx.kind('cwdCrack', { x, y, r: o ? 24 : 40, seed: X.sd(1), t0: b.L, life: 0.28 }); play('cwdWhip', b.L); clank(b, x, y, o, 1); light(x, y, 110, b.L, 0.5, 0.25, [240, 240, 255]); });
  }
  if (id === 'cwdRail') {
    at('wr', T0 + 0.1, T => play('cwdRattle', T)); at('up', T0 + 0.7, T => play('cwdLift', T)); X.pre(0, 0.24, 'dn', (b, T) => play('cwdHeave', T));
    X.hit(0, (b, x, y, o, v) => { play('cwdSlam', b.L); Fx.kind('cwdBoards', { x0: u.x + dir * 30, y0: u.y + 2, x1: v.u.x, y1: v.u.y + 2, t0: b.L - 0.06, life: 0.7, floor: true }); Fx.kind('krFloorRing', { x: v.u.x - dir * 4, y: v.u.y + 1, r: 28, t0: b.L, life: 0.36, floor: true, seed: 2 }); for (let i = 0; i < 4; i++) Fx.dust({ x: lerp(v.u.x, u.x, i * 0.2), y: lerp(v.u.y, u.y, i * 0.2), dir: i % 2 ? 1 : -1, n: 6, t0: b.L + 0.02 * i }); clank(b, x, y, o, 1.4); shake(b.L, 5.5, 0.28); light(x, y, 110, b.L, 0.4, 0.4, [255, 220, 140]); }, 18);
  }
  if (id === 'cwdDrop') {
    X.run(); X.pre(0, 0.2, 'w', (b, T) => { Fx.kind('clbStreak', { v: av, T: G, t0: T, life: 0.5, wide: 0.5 }); play('cwdWhirl', T, { i: 1 }); }); X.hit(0, (b, x, y, o, v) => clank(b, x, v.u.y - 14, o, 0.9));
    X.pre(1, 0.4, 'w2', (b, T) => play('cwdWhirl', T, { i: 0 })); X.pre(1, 0.18, 'w3', (b, T) => { Fx.kind('clbStreak', { v: av, T: G, t0: T, life: 0.42, wide: 0.55 }); play('cwdWhirl', T, { i: 3 }); });
    X.hit(1, (b, x, y, o, v) => { clank(b, x, y, o, 1.4); play('cwdSlam', b.L); Fx.kind('krFloorRing', { x, y: v.u.y + 1, r: 22, t0: b.L, life: 0.34, floor: true, seed: 4 }); for (const s of [1, -1]) Fx.dust({ x: x + s * 8, y: v.u.y, dir: s, n: 6, t0: b.L }); shake(b.L, 4, 0.22); });
  }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this;
    if (e.type === 'cwdShut') { const v = V.of(e.unit), h = e.hero; if (v) { v.cwdShutT = e.t; Fx.kind('cwdShut', { x: h.x, y: h.y - 22, t0: e.t, life: 0.55 }); Sfx.play('cwdShut'); V.lights.push({ x: h.x, y: h.y - 20, r: 90, col: [255, 220, 120], a: 0.5, t0: e.t + 0.14, life: 0.4 }); } }
    if (e.type === 'cwdFree') { const v = V.of(e.unit), h = e.hero; if (v) { v.cwdBack = { t0: e.t, x: h.x - V.dirOf(e.unit) * 9, y: h.y - 4, fy: h.y }; if (e.why !== 'fell') { Fx.kind('cwdOpen', { x: h.x, y: h.y - 16, fy: h.y, t0: e.t, life: 0.55 }); Sfx.play('cwdSpring'); } else Sfx.play('cwdDrop'); } }
    if (e.type === 'cwdNo') { const v = V.of(e.unit); if (v) { Sfx.play('cwdRattle'); V.num(e.unit, null, 0, 'LOCKED', 'slow', e.t); } }
    if (e.type === 'act' && e.act.id === 'cwdLock') { const v = V.of(e.act.actor), b = e.act.blows[0]; if (v) { const h = b.tgt || e.act.target; v.cwdOut = null; v.cwdBack = { t0: b.L, x: h.x - V.dirOf(e.act.actor) * 8, y: h.y - 8, fy: h.y }; } }
    return r;
  };
}
// ---------------------------------------------------------------- in at a slow walk, the lock dragging behind him over the boards; he stops, swings it round in front of him and
// holds it up. And down: onto one knee, the lock goes down first, and his hood comes down over it
ARRIVE.chainwarden = {
  len: 2.7, keys: [[0, 'arWalk', 0], [1.6, 'arWalk', 0], [1.84, 'arStop', 0.24], [2.14, 'arLift', 0.3], [2.4, 'arLift', 0], [2.68, 'idle', 0.28]],
  at(v, s) { return { dx: LIFE.edge(v, 60) * (1 - clamp(s / 1.66, 0, 1)), dy: 0 }; },
  cues: [[0.2, () => Sfx.play('cwdDrag')], [0.9, () => Sfx.play('cwdDrag')], [1.75, () => Sfx.play('cwdRattle')], [2.12, (V, v, t) => { Sfx.play('cwdClank', 0, { k: 0.7 }); const p = v.cwdHand; if (p) Fx.star({ x: p.x, y: p.y + 20, t0: t, size: 6 }); }]],
};
FALL.chainwarden = {
  len: 2.5, lie: 0.3, keys: [[0, 'flHit', 0.1, 'out'], [0.22, 'flHit', 0], [0.6, 'flKnee', 0.32, 'in'], [1.1, 'flKnee', 0], [1.6, 'flBow', 0.5], [2.5, 'flBow', 0]],
  cues: [[0, () => Sfx.play('cwdRattle')], [0.58, (V, v, t) => { Sfx.play('cwdSlam', 0, { k: 0.7 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 6, t0: t }); V.shake = { t0: t, amp: 2, dir: 0, len: 0.14 }; }], [1.5, () => Sfx.play('cwdDrop')]],
};
const cwdLink = (S, t, g = 0.06) => { const f = 1500 + 900 * Math.random(); S.ring(t, { f, dur: 0.09, gain: g, parts: [1, 2.6] }); S.burst(t, { dur: 0.012, f: 3200, q: 2, gain: g * 0.8 }); };
Object.assign(SOUNDS, {
  cwdStep(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.07, gain: 0.12 }); cwdLink(S, t + 0.03, 0.02); },
  cwdRattle(S, t) { for (let i = 0; i < 6; i++) cwdLink(S, t + i * 0.045 + Math.random() * 0.02, 0.045); },
  cwdDrag(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 900, f1: 700, q: 1, gain: 0.06, attack: 0.1 }); for (let i = 0; i < 9; i++) cwdLink(S, t + i * 0.066, 0.018); },
  cwdWhirl(S, t, o = {}) { S.swish(t, { dur: 0.26, f0: 220, fp: 620 + 90 * (o.i || 0), f1: 260, q: 1, gain: 0.2, peak: 0.5 }); for (let i = 0; i < 3; i++) cwdLink(S, t + i * 0.06, 0.02); },
  cwdRun(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 11; i++) cwdLink(S, t + i * 0.026 / k, 0.05); S.swish(t, { dur: 0.3 / k, f0: 400, fp: 1300, f1: 600, q: 0.9, gain: 0.14, peak: 0.7 }); },
  cwdClank(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 190, f1: 55, dur: 0.14, gain: 0.3 * k }); S.ring(t, { f: 410, dur: 0.5 * k, gain: 0.12 * k, parts: [1, 2.31, 3.87, 5.2] }); S.burst(t, { dur: 0.03, f: 1900, q: 0.9, gain: 0.2 }); },
  cwdTight(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 130, dur: 0.4, gain: 0.16 * k, parts: [1, 2.02, 3.1, 5.4] }); for (let i = 0; i < 4; i++) cwdLink(S, t + i * 0.014, 0.07 * k); },
  cwdWhip(S, t) { S.burst(t, { dur: 0.022, f: 4200, q: 0.7, gain: 0.4 }); S.burst(t + 0.03, { dur: 0.03, f: 2300, q: 1, gain: 0.16 }); },
  cwdDrop(S, t) { for (let i = 0; i < 8; i++) cwdLink(S, t + i * 0.035 + Math.random() * 0.02, 0.05 * (1 - i / 10)); S.thump(t + 0.04, { f0: 140, f1: 60, dur: 0.1, gain: 0.14 }); },
  cwdLift(S, t) { for (let i = 0; i < 12; i++) cwdLink(S, t + i * 0.04, 0.02 + 0.004 * i); S.swish(t, { dur: 0.5, f0: 180, fp: 700, f1: 500, q: 0.8, gain: 0.18, peak: 0.8 }); },
  cwdHeave(S, t) { S.swish(t, { dur: 0.26, f0: 260, fp: 900, f1: 220, q: 0.8, gain: 0.28, peak: 0.75 }); },
  cwdSlam(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 120, f1: 34, dur: 0.28, gain: 0.46 * k }); S.burst(t, { dur: 0.05, f: 800, q: 0.7, gain: 0.24 * k }); for (let i = 0; i < 7; i++) cwdLink(S, t + 0.02 + i * 0.03, 0.06 * k); },
  cwdShut(S, t) { S.burst(t + 0.14, { dur: 0.03, f: 1300, q: 1, gain: 0.34 }); S.thump(t + 0.14, { f0: 260, f1: 90, dur: 0.1, gain: 0.34 }); S.ring(t + 0.15, { f: 620, dur: 0.6, gain: 0.1, parts: [1, 2.76, 4.1] }); },
  cwdSpring(S, t) { S.burst(t, { dur: 0.02, f: 2600, q: 1.5, gain: 0.26 }); for (const [i, f] of [784, 1175, 1568].entries()) S.ring(t + 0.03 + i * 0.05, { f, dur: 0.6, gain: 0.07, parts: [1, 2.76] }); SOUNDS.cwdDrop(S, t + 0.25); },
});
clbIcons(A => { const pal = { a: '#ffe69c', b: '#dca83c', c: '#a0701c', d: '#d8dcec', e: '#787c90', k: '#0c0a10' }; A.cwdKey = { pal, rows: ['.bbb...', 'b...b..', 'b...b..', '.bbb...', '..b....', '..bbb..', '..bb...'] }; A.cwdLocked = { pal, rows: ['..ddd..', '.d...e.', '.d...e.', 'abbbbbc', 'abbkbbc', 'abbkbbc', '.ccccc.'] }; });
