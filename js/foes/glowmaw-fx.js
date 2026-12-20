'use strict';
// THE GLOWMAW'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: glowmaw-moves.js; body: glowmaw.js).
//
// What is its own: its bite, two rows of teeth that shut on somebody; the three bars its burning ribs leave on whoever it throws its
// side into; and the fire that comes out of it, one long rope with a swell running down it for every rib that burns out.

const GLWF_B = ['#fff6e0', '#cfc0a8', '#8c7a6c'], GLWF_F = ['#fff2b8', '#ffc450', '#f07818', '#a83408'];
const glwMouthOf = v => v.glwMouth || { x: v.x, y: v.y - 40 };
// the bite: two curved rows of teeth come together, and break up
FX_KINDS.glwBite = (q, e, u) => {
  const c = easeIn(clamp(u / 0.28, 0, 1)), f = clamp((u - 0.45) / 0.55, 0, 1), R = e.r, n = 7;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    if (hash2(i, s + 2, 4) < f) continue; const k = (i / (n - 1) - 0.5) * 2, x = e.x + k * R, l = (10 - 4 * Math.abs(k)) * R / 18, g = (R * 0.95 * (1 - c) - 1) * Math.sqrt(1 - k * k * 0.75), hot = e.hot && f < 0.5;
    for (let j = 0; j < l; j++) { const w = Math.max(1, Math.round(j / l * 3.2)); q.fillStyle = hot && j < 3 ? GLWF_F[1] : j < l * 0.35 ? GLWF_B[0] : GLWF_B[j > l * 0.75 ? 2 : 1]; q.fillRect(Math.round(x - w / 2), Math.round(e.y + s * (g + j)), w, 1); }
  }
};
// the bars its ribs leave, burnt on
FX_KINDS.glwBars = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.06, 0, 1)), T = u < 0.22 ? '#ffffff' : GLWF_F[Math.min(3, Math.floor((u - 0.22) / 0.2))]; for (let i = 0; i < 3; i++) for (let j = -13; j <= 13; j++) { const b = Math.abs(j) / 13; if (b > k || hash2(i, j + 20, 6) < u * 1.5 - 0.6) continue; q.fillStyle = T; q.fillRect(Math.round(e.x + e.dir * ((i - 1) * 8 + 3.5 * (1 - b * b)) - 1), Math.round(e.y + j), b > 0.75 ? 2 : 3, 1); } };
// heat pushed out by the slam: a short wall of fire on the far side of them
FX_KINDS.glwGust = (q, e, u, dt, t) => { const S = []; for (let i = 0; i < 7; i++) { const k = i / 6; S.push([e.x + e.dir * (6 + 34 * easeOut(u) * (0.5 + 0.5 * Math.sin(k * 3.1))), e.y - 14 + 30 * (k - 0.5), 9 * (1 - 0.6 * u), 1.05 - 0.6 * u]); } bzBlaze(q, S, { t, lick: 8, seed: e.seed, wind: e.dir * 0.9, cut: smooth(clamp(u * 1.6 - 0.6, 0, 1)) }); };
// FLARE: a rope of fire from its mouth to whoever it's looking at. e.a the move, e.v whose; a swell runs down it to arrive with each blow
FX_KINDS.glwRope = (q, e, u, dt, t) => {
  const a = e.a, B = a.blows, A = glwMouthOf(e.v), to = glwAimAt(a, t), Z = B[B.length - 1].L; if (!to) return;
  const grow = easeOut(clamp((t - e.t0) / (B[0].L - e.t0), 0, 1)), shut = smooth(clamp((t - Z - 0.14) / 0.26, 0, 1)), n = Math.max(8, Math.ceil(Math.hypot(to.x - A.x, to.y - A.y) / 7)), S = [], dir = e.dir;
  for (let i = 0; i <= n; i++) {
    const k = i / n; if (k > grow || k < shut) continue; let sw = 0; for (const b of B) { const c = 1 - (b.L - t) / 0.2, z = (k - c) / 0.13; if (c > -0.2 && c < 1.25) sw += Math.exp(-z * z); }
    S.push([lerp(A.x, to.x, k), lerp(A.y, to.y, k) - 7 * Math.sin(Math.PI * k) + 2.6 * Math.sin(k * 12 - t * 24) * k, lerp(4.5, 12.5, Math.pow(k, 0.65)) + 1.6 * Math.sin(k * 15 - t * 30) + 8 * sw * (0.4 + 0.6 * k), 0.72 + 0.12 * Math.sin(k * 23 - t * 31) - 0.06 * k + 0.34 * sw - 0.2 * shut]);
  }
  if (grow > 0.92) for (let i = 0; i < 4; i++) { const z = (t * 3.1 + i / 4) % 1; S.push([to.x + dir * 22 * z, to.y - 18 * z + 10 * (i % 2), 10 * (1 - z * 0.6), (0.85 - 0.5 * z) * (1 - shut)]); }
  bzBlaze(q, S, { t, lick: 10, seed: 5, wind: -dir * 0.4, cut: shut * 0.7, big: true });
};
// one splash of it, as it lands: up and over them in two horns
FX_KINDS.glwHorns = (q, e, u, dt, t) => { const S = [], k = easeOut(u); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = i / 5; S.push([e.x + s * (6 + 24 * k * z), e.y + 6 - e.r * 1.9 * k * z * (1.25 - 0.55 * z) + 10 * u * u, e.r * 0.5 * (1 - 0.7 * z) * (1 - 0.4 * u), 1.1 - 0.6 * u]); } bzBlaze(q, S, { t, lick: 9, seed: e.seed, cut: smooth(clamp(u * 1.5 - 0.5, 0, 1)) }); };
// a rib catching: a ring of light out of its side
FX_KINDS.glwPing = (q, e, u) => { const p = e.v.glwSide; if (!p) return; const r = lerp(6, 24 + 5 * e.i, easeOut(u)), w = 4 * (1 - u); for (let i = 0; i < 26; i++) { if ((i * 7 + e.i) % 13 < u * 13) continue; const a = i / 26 * TAU, c = Math.cos(a), s = Math.sin(a) * 0.8; A1FX.ln(q, p.x + c * r, p.y + s * r, p.x + c * (r + w), p.y + s * (r + w), GLWF_F[u < 0.3 ? 0 : u < 0.65 ? 1 : 2]); } };
// hot drops off its jaw
FX_KINDS.glwDrops = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 70 + e.dir * 50, 20 + 60 * H(2), 420, dt, e.fy); if (f.landed && H(3) < u) continue; A1FX.px(q, f.x, f.y, GLWF_F[u < 0.4 ? 1 : 2]); } };

ART.glowmaw.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, light = (x, y, r, T, A, life) => V.lights.push({ x, y, r, col: [255, 160, 70], a: A, t0: T, life }), sd = i => (Math.floor(T0 * 17) + i) & 63, tv = b => V.of(b.tgt || a.target), out = b => b.key === 'dodge' && b.grade && b.grade !== 'miss', hot = (a.glwLit || 0) > 0;
  const bite = (b, i, r) => {
    if (!b || !live(i)) return; const v = tv(b); if (!v) return; const x = v.u.x - dir * 6, y = v.u.y - 24;
    if (due('sn' + i, b.L - 0.2)) play('glwGrowl', b.L - 0.2, { i });
    if (due('b' + i, b.L - 0.07)) { Fx.kind('glwBite', { x: out(b) ? x - dir * 16 : x, y, r, dir, hot, t0: b.L - 0.07, life: 0.3 }); play('glwSnap', b.L, { r }); }
    if (b.grade && due('h' + i, b.L)) { const p = glwMouthOf(av); Fx.kind('glwDrops', { x: p.x, y: p.y, fy: v.u.y, n: 8, dir, t0: b.L, life: 0.6, seed: sd(i) }); if (!out(b)) { Fx.star({ x, y, t0: b.L, size: r * 0.36 }); if (hot) Fx.sparks({ x, y, dx: dir, dy: -0.5, n: 10, speed: 150, t0: b.L, tones: GLWF_F }); shake(b.L, r * 0.15); } }
  };
  if (id !== 'glwFlare' && due('run', T0 + 0.14)) { play('glwGrowl', T0 + 0.05, { i: 2 }); Fx.dust({ x: u.x - dir * 22, y: u.y, dir: -dir, n: 8, t0: T0 + 0.14 }); }
  if (id === 'glwSnap') {
    const b = a.blows[0]; bite(b, 0, 15); bite(a.blows[1], 1, 20);
    if (live(1) && b.grade && !out(b)) for (const [s, i] of [[0.16, 0], [0.32, 1]]) if (due('sh' + i, b.L + s)) { play('glwShake', b.L + s, { i }); shake(b.L + s, 1.6, 0.1); }
  }
  if (id === 'glwGulp') {
    if (a.emf && due('eat', T0 + 0.8)) { play('glwGulp', T0 + 0.8); Fx.sparks({ x: a.emf.x, y: a.emf.y - 4, dx: -dir, dy: -0.8, n: 10, speed: 110, t0: T0 + 0.8, tones: GLWF_F }); Fx.dust({ x: a.emf.x, y: a.emf.y, dir, n: 5, t0: T0 + 0.8 }); }
    bite(a.blows[0], 0, 20);
  }
  if (id === 'glwBarge' && live(0)) {
    const b = a.blows[0]; if (due('up', T0 + 1.0)) { play('glwRear', T0 + 1.0); const p = av.glwSide; if (p) light(p.x, p.y, 90, T0 + 1.05, 0.4, 0.6); } if (due('fa', b.L - 0.16)) play('glwHeave', b.L - 0.16);
    if (b.grade && due('h0', b.L)) {
      const v = tv(b), o = out(b), x = v.u.x - (o ? dir * 14 : 0), y = v.u.y - 24; play('glwSlam', b.L); if (!o) Fx.kind('glwBars', { x, y, dir, t0: b.L, life: 0.75 }); Fx.kind('glwGust', { x, y, dir, t0: b.L, life: 0.5, seed: sd(2) });
      Fx.kind('krFloorRing', { x: x - dir * 6, y: v.u.y + 1, r: 26, t0: b.L, life: 0.36, floor: true, seed: 3 }); for (const s of [1, -1]) Fx.dust({ x: x + s * 12, y: v.u.y, dir: s, n: 7, t0: b.L }); light(x, y, 120, b.L, 0.5, 0.45); shake(b.L, 5, 0.24);
    }
  }
  if (id === 'glwFlare') {
    const S = T0 + 2.12, B = a.blows, Z = B[B.length - 1].L;
    [0.5, 0.9, 1.3].forEach((s, i) => { if (due('p' + i, T0 + s)) { play('glwPing', T0 + s, { i }); Fx.kind('glwPing', { v: av, i, t0: T0 + s, life: 0.4 }); const p = av.glwSide; if (p) light(p.x, p.y, 80 + 25 * i, T0 + s, 0.4, 0.4); shake(T0 + s, 0.8 + 0.5 * i, 0.1); } });
    if (due('in', T0 + 1.5)) play('glwDraw', T0 + 1.5);
    if (live(0) && due('out', S)) { Fx.kind('glwRope', { a, v: av, dir, t0: S, life: Z + 0.42 - S }); play('glwBreath', S, { d: Z - S + 0.2 }); light(u.x + dir * 110, u.y - 26, 210, S, 0.16, Z - S + 0.4); for (const s of [-24, 18]) Fx.dust({ x: u.x + dir * s, y: u.y, dir: -dir, n: 6, t0: S }); }
    B.forEach((b, i) => { if (b.grade && live(i) && due('h' + i, b.L)) { const v = tv(b); if (!v) return; Fx.kind('glwHorns', { x: v.u.x, y: v.u.y - 18, r: b.grade === 'clean' || out(b) ? 13 : 19, t0: b.L, life: 0.5, seed: sd(i) }); play('glwLand', b.L, { i }); shake(b.L, 3.2, 0.24); } });
    if (due('sm', Z + 0.5)) { const p = glwMouthOf(av); play('glwPant', Z + 0.5); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: p.x, y: p.y, r: 5, t0: Z + 0.5 + 0.14 * i, life: 0.8, seed: i }); }
  }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this;
    if (e.type === 'glwAte') { const v = V.of(e.unit); if (v) { v.glwAteT = e.t; Sfx.play('glwPing', 0.5, { i: e.n - 1 }); Fx.kind('glwPing', { v, i: e.n - 1, t0: e.t + 0.52, life: 0.45 }); } }
    if (e.type === 'glwCough') { const v = V.of(e.unit); if (v) { v.glwCoughT = e.t; Sfx.play('glwCough'); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: e.unit.x - 52 + 5 * i, y: e.unit.y - 40, r: 4, t0: e.t + 0.04 * i, life: 0.7, seed: i }); } }
    return r;
  };
}

// ---------------------------------------------------------------- nose to the boards, in along a trail of them; its head comes up; it sees you. And down: the back legs go
// first, it tries the front ones, and it lies down with the light going out of it
ARRIVE.glowmaw = {
  len: 2.75, keys: [[0, 'arWalk', 0], [1.3, 'arWalk', 0], [1.46, 'arSniff', 0.16], [1.62, 'arSniff', 0], [1.82, 'arUp', 0.2], [2.02, 'arUp', 0], [2.2, 'arGrowl', 0.18], [2.46, 'arGrowl', 0], [2.74, 'idle', 0.28]],
  at(v, s) { return { dx: LIFE.edge(v, 70) * (1 - easeOut(clamp(s / 1.45, 0, 1)) * 0.5 - 0.5 * clamp(s / 1.45, 0, 1)), dy: 0 }; },
  cues: [[0.3, () => Sfx.play('glwSniff')], [0.9, () => Sfx.play('glwSniff', 0, { i: 1 })], [1.5, () => Sfx.play('glwSniff', 0, { i: 2 })], [2.12, (V, v, t) => { Sfx.play('glwGrowl', 0, { i: 0, d: 0.6 }); Fx.kind('glwPing', { v, i: 1, t0: t, life: 0.5 }); }]],
};
FALL.glowmaw = {
  len: 2.7, lie: 0.25, keys: [[0, 'flHit', 0.1, 'out'], [0.2, 'flHit', 0], [0.48, 'flHind', 0.26, 'in'], [0.8, 'flHind', 0], [1.06, 'flTry', 0.24], [1.2, 'flTry', 0], [1.5, 'flDown', 0.28, 'in'], [2.1, 'flStill', 0.5], [2.7, 'flStill', 0]],
  cues: [[0, () => Sfx.play('glwYelp')], [0.48, (V, v, t) => { Sfx.play('glwThud', 0, { k: 0.7 }); Fx.dust({ x: v.u.x - V.dirOf(v.u) * 22, y: v.u.y, dir: 1, n: 6, t0: t }); }], [1.5, (V, v, t) => { Sfx.play('glwThud'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 20, y: v.u.y, dir: s, n: 7, t0: t }); V.shake = { t0: t, amp: 2, dir: 0, len: 0.14 }; }],
    [1.9, (V, v, t) => { Sfx.play('glwPant'); const d = V.dirOf(v.u); for (let i = 0; i < 4; i++) Fx.kind('krSmoke', { x: v.u.x + d * (40 - 12 * i), y: v.u.y - 12, r: 5, t0: t + 0.1 * i, life: 1, seed: i }); }]],
};
Object.assign(SOUNDS, {
  glwStep(S, t) { S.thump(t, { f0: 120, f1: 55, dur: 0.07, gain: 0.12 }); for (let i = 0; i < 3; i++) S.burst(t + i * 0.012, { dur: 0.012, f: 2400 + 300 * i, q: 4, gain: 0.04 }); },
  glwGrowl(S, t, o = {}) { const d = o.d || 0.34, f = 78 - 8 * (o.i || 0); for (let i = 0; i < d * 34; i++) S.thump(t + i / 34, { f0: f * (1.4 + 0.25 * Math.sin(i * 1.7)), f1: f, dur: 0.035, gain: 0.02 + 0.1 * Math.sin(Math.PI * (i + 1) / (d * 34 + 1)) }); S.noise(t, d, { filter: 'bandpass', f0: 420, f1: 260, q: 2, gain: 0.07, attack: d * 0.3 }); },
  glwSnap(S, t, o = {}) { const k = (o.r || 18) / 18; S.burst(t, { dur: 0.03, f: 1400 / k, q: 1.2, gain: 0.34 }); S.burst(t + 0.012, { dur: 0.025, f: 2600, q: 2, gain: 0.16 }); S.thump(t, { f0: 190, f1: 62, dur: 0.12, gain: 0.28 * k }); },
  glwShake(S, t) { S.swish(t, { dur: 0.15, f0: 300, fp: 800, f1: 350, q: 1, gain: 0.14, peak: 0.5 }); S.thump(t, { f0: 110, f1: 70, dur: 0.08, gain: 0.14 }); },
  glwGulp(S, t) { S.burst(t, { dur: 0.03, f: 1300, q: 1.2, gain: 0.24 }); S.noise(t, 0.2, { filter: 'highpass', f0: 4600, f1: 2400, gain: 0.09, attack: 0.004 }); for (const [T, f] of [[0.14, 240], [0.26, 180], [0.38, 130]]) S.thump(t + T, { f0: f, f1: f * 1.7, dur: 0.08, gain: 0.2 }); },
  glwPing(S, t, o = {}) { const f = [196, 262, 330][o.i || 0] || 330; S.ring(t, { f, dur: 0.9, gain: 0.12, parts: [1, 2, 3.01, 5.1] }); S.noise(t, 0.28, { filter: 'bandpass', f0: 600, f1: 1400, q: 1, gain: 0.09, attack: 0.02 }); S.thump(t, { f0: 130, f1: 60, dur: 0.12, gain: 0.2 }); },
  glwRear(S, t) { SOUNDS.glwGrowl(S, t, { d: 0.42, i: -2 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 1600, q: 0.9, gain: 0.08, attack: 0.35 }); },
  glwHeave(S, t) { S.swish(t, { dur: 0.22, f0: 180, fp: 620, f1: 240, q: 0.8, gain: 0.26, peak: 0.7 }); },
  glwSlam(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.3, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 700, q: 0.8, gain: 0.26 }); S.noise(t, 0.6, { filter: 'highpass', f0: 5200, f1: 2000, gain: 0.14, attack: 0.004 }); },
  glwDraw(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 300, f1: 1900, q: 1.3, gain: 0.13, attack: 0.5 }); },
  glwBreath(S, t, o = {}) { const d = o.d || 1.4; S.noise(t, d, { filter: 'lowpass', f0: 1500, f1: 900, gain: 0.24, attack: 0.07 }); S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 180, q: 1.2, gain: 0.26, attack: 0.06 }); for (let i = 0; i < d * 18; i++) S.thump(t + i / 18, { f0: 95, f1: 52, dur: 0.06, gain: 0.07 }); },
  glwLand(S, t, o = {}) { S.thump(t, { f0: 150 - 12 * (o.i || 0), f1: 40, dur: 0.2, gain: 0.36 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.7, gain: 0.18, attack: 0.004 }); },
  glwPant(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.24, 0.18, { filter: 'bandpass', f0: 700, f1: 480, q: 1.4, gain: 0.07 - 0.015 * i, attack: 0.06 }); },
  glwSniff(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.13, 0.08, { filter: 'bandpass', f0: 1100 + 140 * i, f1: 1700, q: 2, gain: 0.06, attack: 0.03 }); },
  glwCough(S, t) { for (const T of [0, 0.13]) { S.thump(t + T, { f0: 170, f1: 80, dur: 0.1, gain: 0.26 }); S.noise(t + T, 0.12, { filter: 'bandpass', f0: 900, f1: 400, q: 1, gain: 0.15, attack: 0.005 }); } },
  glwYelp(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 420, q: 5, gain: 0.2, attack: 0.01 }); SOUNDS.glwGrowl(S, t + 0.1, { d: 0.3, i: -3 }); },
  glwThud(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 110, f1: 36, dur: 0.22, gain: 0.36 * k }); S.noise(t, 0.16, { filter: 'lowpass', f0: 800, f1: 260, gain: 0.12 * k, attack: 0.004 }); },
});
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof STATUS_ART === 'undefined') return;
  STATUS_ART.glwRibs = { pal: { a: '#fff2b8', b: '#ffb040', c: '#d84a18', d: '#6c6072' }, rows: ['.ddddd.', 'da.b.cd', 'da.b.cd', 'da.b.cd', 'da.b.cd', '.a.b.c.', '..ddd..'] };
  STATUS_ART.embers = STATUS_ART.embers || { pal: { a: '#fff2b8', b: '#ffb040', c: '#d84a18', d: '#5c1a08' }, rows: ['...b...', '..bb...', '..bab..', '.cbabc.', '.caaac.', '.dcbcd.', '..ddd..'] }; });
