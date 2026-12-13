'use strict';
// THE SWARM: effects, sounds, how it comes and goes (plan 46 section 4.3; rules in swarm-moves.js, the bats in swarm.js).
// Wind off every shape, the marks its blows leave, the dark with nothing in it but eyes, and squeaks that climb as it tightens.

const FLKF_W = ['#ffffff', '#d8c4f4', '#9a7cc4', '#4a3866'], FLKF_D = ['#8a7a9c', '#584a6c', '#2c2440'];
// a gust: thin curved strokes running out from a point along a heading (deg, 0 to the right), thick in the middle of each
FX_KINDS.flkGust = (q, e, u) => {
  const n = e.n || 7, k = easeOut(u), side = hash2(1, 9, e.seed || 1) < 0.5 ? -1 : 1; for (let i = 0; i < n; i++) {
    const h = v => hash2(i, v, e.seed || 1), a = (e.ang + (i / (n - 1 || 1) - 0.5) * (e.fan || 60)) * D2R, d0 = e.r * (0.25 + 0.35 * h(2)) + e.r * k * (0.8 + 0.4 * h(3)), L = e.r * (0.45 + 0.6 * h(4)) * Math.pow(1 - u, 0.7) * Math.min(1, u * 7), bend = side * (0.25 + 0.3 * h(5));
    for (let j = 0; j < L; j++) { const f = j / L, b = a + bend * f * f, x = e.x + Math.cos(b) * (d0 + j), y = e.y + Math.sin(b) * (d0 + j) * (e.flat || 1), w = Math.sin(Math.PI * Math.pow(f, 1.6)); if (w < 0.12) continue; q.fillStyle = FLKF_W[w > 0.85 && u < 0.22 ? 0 : w > 0.6 && u < 0.6 ? 1 : w > 0.3 ? 2 : 3]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  }
};
// where something flat came down: the air pushed out along the floor, a low wall of dust running out and breaking up
FX_KINDS.flkSlap = (q, e, u) => {
  const R = e.r * (0.3 + 0.9 * easeOut(u)); for (let i = 0; i < 150; i++) {
    const a = i / 150 * TAU, h = hash2(i >> 2, 1, e.seed || 1); if (h < u * 1.15 - 0.1) continue; const x = e.x + Math.cos(a) * R * (0.94 + 0.1 * h), y = e.y + Math.sin(a) * R * 0.32, H = (1 + 3.4 * h) * (1 - u) * (u < 0.1 ? u * 10 : 1);
    q.fillStyle = FLKF_D[h > 0.7 ? 0 : h > 0.35 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(y - H), 1, Math.ceil(H) + 1); if (u < 0.35 && h > 0.5) { q.fillStyle = FLKF_W[u < 0.15 ? 0 : 1]; q.fillRect(Math.round(x), Math.round(y - H), 1, 1); }
  }
};
// teeth shutting on somebody: two rows of pale wedges that meet (one: which row, 0 the top, 1 both)
FX_KINDS.flkTeeth = (q, e, u) => {
  const shut = 1 - easeOut(clamp(u / 0.3, 0, 1)), go = clamp((u - 0.4) / 0.6, 0, 1);
  for (const s of e.both ? [-1, 1] : [-1]) for (let i = 0; i < 5; i++) {
    const x = e.x + (i - 2) * 8 + (s > 0 ? 4 : 0), L = (12 - Math.abs(i - 2) * 1.8) * (1 - go), y0 = e.y + s * (13 + 16 * shut); for (let j = 0; j < L; j++) { const w = Math.max(1, Math.round((1 - j / L) * 5)); q.fillStyle = j > L * 0.6 ? '#ffffff' : j > L * 0.25 ? FLKF_W[1] : FLKF_W[2]; q.fillRect(Math.round(x - w / 2), Math.round(y0 - s * j), w, 1); }
  }
};
// where it goes through the party: the floor torn along the line of it
FX_KINDS.flkTrack = (q, e, u) => {
  const x0 = e.x0, x1 = lerp(e.x0, e.x1, clamp(u * e.life / e.run, 0, 1)), n = Math.abs(x1 - x0); for (let i = 0; i < n; i++) { const x = x0 + Math.sign(x1 - x0) * i, f = (u * e.life - i / Math.abs(e.x1 - x0) * e.run) / 0.5; if (f < 0 || f > 1) continue; const h = hash2(i, 1, 4), n = i / 14, m = Math.floor(n), b = lerp(hash2(m, 5, 4), hash2(m + 1, 5, 4), smooth(n - m)), H = 13 * Math.sin(Math.PI * Math.sqrt(f)) * b * (0.8 + 0.2 * h); if (hash2(i, 2, 4) < f * 0.9) continue; q.fillStyle = FLKF_D[h > 0.66 ? 0 : h > 0.3 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(e.y - H), 1, Math.max(1, Math.round(H * (1 - f)))); }
};
// lights out: the stage goes dark, all but the rim of the lamp behind the wings and every eye it has
FX_KINDS.flkNight = (q, e, u, dt, t) => {
  const s = dt, k = smooth(clamp(s / 0.35, 0, 1)) * (e.off != null ? 1 - smooth(clamp((s - (e.off - e.t0)) / 0.45, 0, 1)) : 1); if (k <= 0.01) return;
  q.globalAlpha = 0.7 * k; q.fillStyle = '#05040c'; q.fillRect(-300, -300, AW + 600, AH + 600); q.globalAlpha = 1;
  const V = View, v = V.of(e.u); if (!v || !v.flkEyes || k < 0.4) return; const dir = V.dirOf(e.u), T = e.t0 + dt, E = v.flkEyes, blink = Math.floor(T * 9);
  for (let i = 0; i < E.length; i += 2) { if (hash2(i, blink >> 2, 8) < 0.05) continue; const x = Math.round(v.u.x + dir * E[i]), y = Math.round(v.y + E[i + 1]); q.fillStyle = '#ff2a1c'; q.fillRect(x - 1, y, 1, 1); q.fillRect(x + 1, y, 1, 1); if (i % 4 === 0) { q.fillStyle = '#ffb08a'; q.fillRect(x - 1, y, 1, 1); q.fillRect(x + 1, y, 1, 1); } }
};

// the roof, before it lets go: eyes opening all along it, a clump at a time
FX_KINDS.flkWatch = (q, e, u, dt) => {
  for (let i = 0; i < FLK_N; i++) { if (i % 3 === 2) continue; const s = dt - 0.06 - 0.07 * (i % 5) - 0.12 * hash2(i, 17, 46), end = 0.6 + flkGo(i); if (s < 0 || dt > end) continue; const [x, y] = flkRoof(i, e.u, v => v), n = Math.floor(s * 20), X = Math.round(x), Y = Math.round(e.u.y + y); if (n % 34 === 30) continue; q.fillStyle = n < 1 ? '#7a1810' : n < 3 ? '#ffd0b0' : '#ff3a24'; q.fillRect(X - 1, Y, 1, 1); q.fillRect(X + 1, Y, 1, 1); if (n >= 2 && i % 2) { q.fillStyle = '#ffb08a'; q.fillRect(X + 1, Y, 1, 1); } }
};
// and the lamp's own light goes with it, all but what gets out between the wings
function flkNightK() { const V = View, N = V.flkNight || V.flkNightWas; if (!N || !V.F || N.F !== V.F) return 0; const s = V.F.t - N.t0; return s < 0 ? 0 : smooth(clamp(s / 0.35, 0, 1)) * (N.off != null ? 1 - smooth(clamp((V.F.t - N.off) / 0.45, 0, 1)) : 1); }
{
  const b0 = Light.build, g0 = Light.glow;
  Light.build = function (t, extra) { const r = b0.call(this, t, extra), k = flkNightK(); if (k > 0) for (let i = 0; i < Stage.lanterns.length * 2 && i < this.list.length; i++) this.list[i].a *= 1 - 0.8 * k; return r; };
  Light.glow = function (g, extra) { if (flkNightK() < 0.5) return g0.call(this, g, extra); const L = Stage.lanterns; Stage.lanterns = []; try { return g0.call(this, g, extra); } finally { Stage.lanterns = L; } };
}

// ---------------------------------------------------------------- what each move looks and sounds like
ART.swarm.actFx = function (V, a, t, due, dir) {
  const u = a.actor, av = V.of(u); if (!av) return; const id = a.id, T0 = a.t0, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, live = i => !(a.done && i >= a.bi), tv = b => V.of(b.tgt || a.target), hx = b => { const h = tv(b); return h ? h.u : a.target; };
  const took = b => b.grade && b.grade !== 'clean' && !(b.key === 'dodge' && b.grade !== 'miss');
  if (due('ga', T0 + 0.12)) { play('flkWings', T0 + 0.12, { d: 0.6 }); play('flkSqueak', T0 + 0.2, { up: 1 }); }
  if (id === 'flkHand') {
    if (due('po', T0 + 0.3)) { play('flkRush', T0 + 0.3, { d: 0.9 }); Fx.kind('flkGust', { x: u.x, y: u.y - 46, ang: 205, r: 60, fan: 50, n: 9, t0: T0 + 0.34, life: 0.5, seed: 3 }); }
    a.blows.forEach((b, i) => {
      if (live(i) && due('up' + i, b.L - 0.5)) play('flkSqueak', b.L - 0.5, { up: 1, i: i + 1 });
      if (live(i) && due('dn' + i, b.L - 0.14)) play('flkSwipe', b.L - 0.14, { i });
      if (b.grade && due('h' + i, b.L)) { const h = hx(b), y = h.y; play('flkSlap', b.L, { i }); Fx.kind('flkSlap', { x: h.x, y: y + 1, r: i === 2 ? 46 : 36, t0: b.L, life: 0.5, floor: true, seed: i + 2 }); for (const s of [0, 180]) Fx.kind('flkGust', { x: h.x, y: y - 6, ang: s, r: 30, fan: 34, n: 5, flat: 0.6, t0: b.L, life: 0.32, seed: 5 + i + s }); if (took(b)) Fx.star({ x: h.x - dir * 4, y: y - 20, t0: b.L, size: 9 }); shake(b.L, i === 2 ? 4 : 2.6); }
    });
    const E = a.blows[2].L + 0.55; if (!a.cut && a.blows[2].grade && due('fi', E)) { play('flkRush', E, { d: 0.5 }); play('flkGrip', E + 0.4); }
  }
  if (id === 'flkJaw') {
    if (due('gr', T0 + 0.45)) play('flkRush', T0 + 0.45, { d: 0.7 }); const A = a.blows[0], B = a.blows[1];
    if (due('op', A.L - 0.46)) { play('flkSqueak', A.L - 0.46, { up: 1, i: 2 }); play('flkGape', A.L - 0.44); }
    [A, B].forEach((b, i) => { if (b.grade && due('b' + i, b.L)) { const h = hx(b), y = h.y - 22; play('flkBite', b.L, { i }); Fx.kind('flkTeeth', { x: h.x, y, both: i, t0: b.L - 0.06, life: 0.36 }); for (const s of i ? [205, -25] : [160, 20]) Fx.kind('flkGust', { x: h.x, y, ang: s, r: 26 + 8 * i, fan: 50, n: 5, t0: b.L, life: 0.3, seed: 7 + i + s }); if (took(b)) Fx.star({ x: h.x, y, t0: b.L, size: 8 + 3 * i }); shake(b.L, 2.4 + 2 * i); } });
  }
  if (id === 'flkWheel') {
    const A = a.blows[0], B = a.blows[1], h = hx(A), G = A.L - 0.36; if (due('ti', T0 + 0.5)) play('flkSpin', T0 + 0.5, { d: G - T0 - 0.5 });
    for (let i = 0; i < 4; i++) { const T = T0 + 0.6 + i * 0.16; if (due('wi' + i, T)) Fx.kind('flkGust', { x: u.x, y: u.y - 38, ang: 70 + i * 100, r: 34, fan: 120, n: 5, t0: T, life: 0.28, seed: 11 + i }); }
    const sp = (u.x - h.x) / 0.36, W = A.L + Math.abs(h.x - 26) / Math.max(1, sp);
    if (due('go', G)) { play('flkRoll', G, { d: W - G }); Fx.kind('flkTrack', { x0: u.x, x1: 30, y: h.y + 1, run: W - G, t0: G, life: W - G + 0.6, floor: true }); Fx.kind('flkGust', { x: u.x, y: u.y - 14, ang: 0, r: 46, fan: 40, n: 8, t0: G, life: 0.4, seed: 2 }); }
    if (A.grade && due('h0', A.L)) { play('flkSlap', A.L, { i: 2 }); if (took(A)) Fx.star({ x: h.x, y: h.y - 20, t0: A.L, size: 12 }); Fx.kind('flkSlap', { x: h.x, y: h.y + 1, r: 40, t0: A.L, life: 0.45, floor: true, seed: 8 }); Fx.kind('flkGust', { x: h.x, y: h.y - 18, ang: 180, r: 44, fan: 70, n: 9, t0: A.L, life: 0.36, seed: 9 }); shake(A.L, 4.5, 0.2); }
    if (live(1) && due('wa', W)) { play('flkSplat', W); Fx.kind('flkGust', { x: 24, y: h.y - 20, ang: -60, r: 60, fan: 110, n: 10, t0: W, life: 0.45, seed: 6 }); shake(W, 3); }
    if (live(1) && due('bk', B.L - 0.42)) { play('flkSqueak', B.L - 0.42, { up: 1, i: 3 }); play('flkWings', B.L - 0.4, { d: 0.7 }); }
    if (B.grade && due('h1', B.L)) { const g = hx(B); play('flkSwipe', B.L, { i: 2 }); for (let i = 0; i < 3; i++) Fx.kind('flkGust', { x: g.x - 14, y: g.y - 12 - 13 * i, ang: 0, r: 30, fan: 22, n: 4, t0: B.L - 0.04 + 0.04 * i, life: 0.3, seed: 21 + i }); if (took(B)) Fx.star({ x: g.x - 8, y: g.y - 24, t0: B.L, size: 6 }); shake(B.L, 1.6); }
  }
  if (id === 'flkDark') { if (due('gl', T0 + 0.45)) play('flkRush', T0 + 0.45, { d: 0.6 }); if (due('on', T0 + 0.95)) play('flkLand', T0 + 0.95); }
  if (id === 'flkRound' && due('rr', T0 + 0.6)) play('flkRush', T0 + 0.6, { d: 0.9 });
};

// ---------------------------------------------------------------- what happens outside its own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u ? this.of(u) : null, T = e.t;
    if (e.type === 'flkThrough' && v) { v.flkHole = { t0: T, x: 4, y: -42, r: 27 }; Sfx.play('flkWhiff', 0); this.num(u, null, 0, 'WENT THROUGH', 'weak', T + 0.05); Fx.kind('flkGust', { x: v.x + 10, y: u.y - 42, ang: 0, r: 34, fan: 26, n: 6, t0: T, life: 0.35, seed: 13 }); }
    if (e.type === 'flkCloud' && v) { Sfx.play('flkWings', 0, { d: 0.4 }); if (v.flkM) for (const [i, b] of v.flkM.entries()) if (!b.dead) { const a = Math.atan2(b.y + 46, b.x - 4); b.vx += Math.cos(a) * 120 * hash2(i, 1, 2); b.vy += Math.sin(a) * 120 * hash2(i, 2, 2); } }
    if (e.type === 'flkBurst' && v) {
      Sfx.play('flkBurst', 0); this.num(u, null, 0, 'SCATTERED', 'weak', T + 0.3); const f = (v.x - u.x) * this.dirOf(u), A = v.flkM || []; let cx = 0, cy = 0, n = 0; for (const b of A) if (!b.dead) { cx += b.x; cy += b.y; n++; } cx = n ? cx / n : f; cy = n ? cy / n : -44;
      A.forEach((b, i) => { if (b.dead) return; const a = Math.atan2(b.y - cy, b.x - cx) + (hash2(i, 1, 6) - 0.5) * 0.7, s = 200 + 260 * hash2(i, 2, 6); b.vx += Math.cos(a) * s; b.vy += Math.sin(a) * s * 0.8 - 40; });
      const x = u.x + this.dirOf(u) * cx; for (const a of [0, 90, 180, 270]) Fx.kind('flkGust', { x, y: u.y + cy, ang: a + 20, r: 62, fan: 90, n: 8, t0: T, life: 0.5, seed: 31 + a }); this.shake = { t0: T, amp: 4, dir: 0, len: 0.3 };
    }
    if (e.type === 'flkDark' && v) { Sfx.play('flkOut', 0); if (!this.flkNight || this.flkNight.F !== this.F) { this.flkNight = Fx.kind('flkNight', { u, t0: T, life: 1e6 }); this.flkNight.F = this.F; } this.num(u, null, 0, 'LIGHTS OUT', 'weak', T + 0.1); }
    if (e.type === 'flkLight') { const N = this.flkNight; if (N) { N.off = T; N.life = T - N.t0 + 0.5; this.flkNightWas = N; this.flkNight = null; } if (v) v.flkLampT = null; Sfx.play('flkOn', 0); }
    if (e.type === 'flkRing' && v) { this.num(e.moth, null, 0, 'RING OF BATS', 'weak', T + 0.3); Sfx.play('flkWings', 0, { d: 0.9 }); }
    if (e.type === 'flkRingOff' && v) Sfx.play('flkSqueak', 0, { i: 1 });
    if (e.type === 'flkRingHit' && v) this.num(u, null, 0, 'THE BATS TAKE IT', 'weak', T + 0.1);
    // somebody it knocked down: it stands there like the hero for a moment
    if (e.type === 'actEnd' && e.act && flkIs(e.act.actor) && !e.act.actor.down) { const w = this.of(e.act.actor); if (w && !e.act.actor.flkHold && e.act.blows.some(b => { const h = b.tgt || e.act.target; return h && h.down; })) w.flkCheer = this.F.t; }
    return r;
  };
}

// ---------------------------------------------------------------- how it comes in, how it goes
// The roof is covered in them. The eyes open, and the roof lets go.
ARRIVE.swarm = {
  len: 2.3, keys: [[0, 'idle', 0], [2.3, 'idle', 0]], at: () => ({ dx: 0, dy: 0, alpha: 1 }),
  cues: [[0, (V, v, t) => { v.flkArr = t; v.flkM = null; Fx.kind('flkWatch', { u: v.u, t0: t, life: 1.2 }); Sfx.play('flkSqueak', 0.2, { i: 1 }); Sfx.play('flkSqueak', 0.42, { i: 2 }); }], [0.6, () => Sfx.play('flkRush', 0, { d: 1.3 })], [0.8, () => Sfx.play('flkWings', 0, { d: 1.2 })], [1.1, (V, v, t) => { for (const s of [0, 180]) Fx.kind('flkGust', { x: v.u.x, y: v.u.y - 20, ang: s, r: 60, fan: 40, n: 8, t0: t, life: 0.5, seed: 41 + s }); }]],
};
// One last try at being a person. It nearly has it. Then it can't hold on, and the few that are left go out by the roof.
FALL.swarm = {
  len: 3.6, lie: 0, keys: [[0, 'idle', 0], [3.6, 'idle', 0]],
  cues: [[0, (V, v, t) => { v.flkFall = t; v.u.flkHold = null; for (const [i, b] of (v.flkM || []).entries()) { b.fell = 0; b.dead = FLK_B[i].last > 0.75 ? t : 0; } Sfx.play('flkRush', 0, { d: 0.6 }); }], [0.5, () => Sfx.play('flkSqueak', 0, { up: 1, i: 1 })], [1.15, () => Sfx.play('flkBurst')], [1.5, () => Sfx.play('flkRain')], [2.1, () => Sfx.play('flkWings', 0, { d: 0.9, soft: 1 })], [2.5, () => Sfx.play('flkSqueak', 0, { i: 3, soft: 1 })]],
};

// ---------------------------------------------------------------- sounds: leather wings, wind, and squeaks
Object.assign(SOUNDS, {
  flkWings(S, t, o = {}) { const d = o.d || 0.6, g = o.soft ? 0.5 : 1; for (let i = 0; i < d * 34; i++) S.noise(t + i / 34 + Math.random() * 0.02, 0.035, { filter: 'bandpass', f0: 700 + 900 * Math.random(), f1: 300, q: 1.2, gain: 0.07 * g * Math.sin(Math.PI * Math.min(1, (i + 2) / (d * 34))), attack: 0.004 }); },
  flkSqueak(S, t, o = {}) { const n = 6, g = o.soft ? 0.4 : 1; for (let i = 0; i < n; i++) { const f = 2900 + 260 * (o.i || 0) + (o.up ? 210 * i : 300 * Math.random()), s = t + i * 0.05 + Math.random() * 0.02; S.tone(s, 0.045, { type: 'sine', f0: f, f1: f * (o.up ? 1.16 : 0.86), gain: 0.028 * g, attack: 0.005 }); } },
  flkRush(S, t, o = {}) { const d = o.d || 0.7; S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 900, q: 0.8, gain: 0.17, attack: d * 0.4 }); this.flkWings(S, t, { d }); },
  flkSwipe(S, t, o = {}) { S.swish(t, { dur: 0.2, f0: 900, fp: 1700 + 150 * (o.i || 0), f1: 300, q: 0.9, gain: 0.24, peak: 0.6 }); },
  flkSlap(S, t, o = {}) { const k = o.i === 2 ? 1.25 : 1; S.thump(t, { f0: 170 / k, f1: 38, dur: 0.22 * k, gain: 0.42 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 2100, f1: 300, gain: 0.26, attack: 0.002 }); this.flkWings(S, t + 0.04, { d: 0.25 }); },
  flkGrip(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.14, gain: 0.2 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 500, f1: 220, q: 1.4, gain: 0.12, attack: 0.02 }); },
  flkGape(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 220, f1: 700, q: 1.6, gain: 0.16, attack: 0.2 }); S.tone(t, 0.38, { type: 'sawtooth', f0: 70, f1: 120, gain: 0.035, attack: 0.15 }); },
  flkBite(S, t, o = {}) { const k = o.i ? 1.2 : 1; for (let i = 0; i < 4; i++) S.burst(t + i * 0.012, { dur: 0.03, f: 1900 - 260 * i, q: 2, gain: 0.16 * k }); S.thump(t, { f0: 220, f1: 50, dur: 0.16 * k, gain: 0.36 * k }); },
  flkSpin(S, t, o = {}) { const d = o.d || 0.9; let s = 0, g = 0.13; while (s < d) { S.swish(t + s, { dur: g * 1.1, f0: 300 + 500 * s / d, fp: 700 + 1100 * s / d, f1: 350, q: 1.2, gain: 0.09 + 0.08 * s / d, peak: 0.5 }); s += g; g = Math.max(0.055, g * 0.9); } for (let i = 0; i < 9; i++) S.tone(t + d * i / 9, 0.04, { type: 'sine', f0: 2600 + 190 * i, f1: 2900 + 190 * i, gain: 0.018, attack: 0.005 }); },
  flkRoll(S, t, o = {}) { const d = o.d || 0.6; S.noise(t, d, { filter: 'lowpass', f0: 500, f1: 900, gain: 0.26, attack: 0.04 }); for (let i = 0; i < d * 18; i++) S.thump(t + i / 18, { f0: 120, f1: 60, dur: 0.05, gain: 0.12 }); },
  flkSplat(S, t) { S.thump(t, { f0: 180, f1: 40, dur: 0.2, gain: 0.36 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 1600, f1: 400, q: 0.7, gain: 0.2, attack: 0.003 }); this.flkSqueak(S, t + 0.05); },
  flkWhiff(S, t) { S.swish(t, { dur: 0.26, f0: 500, fp: 1300, f1: 2200, q: 0.8, gain: 0.16, peak: 0.4 }); this.flkWings(S, t + 0.03, { d: 0.2 }); },
  flkBurst(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 1700, f1: 500, q: 0.6, gain: 0.26, attack: 0.004 }); this.flkWings(S, t, { d: 0.8 }); for (let i = 0; i < 12; i++) { const f = 2700 + 1300 * Math.random(); S.tone(t + i * 0.035, 0.05, { type: 'sine', f0: f, f1: f * 0.8, gain: 0.024, attack: 0.004 }); } },
  flkLand(S, t) { for (let i = 0; i < 12; i++) S.burst(t + i * 0.03, { dur: 0.02, f: 500 + 700 * Math.random(), q: 2, gain: 0.08 }); S.ring(t + 0.1, { f: 340, dur: 0.5, gain: 0.05, parts: [1, 2.4, 3.8] }); },
  flkOut(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 190, f1: 46, gain: 0.16, attack: 0.01 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.14, attack: 0.02 }); },
  flkOn(S, t) { S.tone(t, 0.4, { type: 'triangle', f0: 120, f1: 260, gain: 0.07, attack: 0.12 }); this.flkWings(S, t, { d: 0.5 }); },
  flkRain(S, t) { for (let i = 0; i < 18; i++) S.thump(t + 0.04 * i + 0.04 * Math.random(), { f0: 180 + 80 * Math.random(), f1: 80, dur: 0.05, gain: 0.06 }); },
});
