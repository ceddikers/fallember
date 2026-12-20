'use strict';
// THE LAMP-TAIL'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: lamptail-moves.js; body: lamptail.js).
//
// What is its own: the lamp draws a ribbon of light through the air wherever it goes fast (so a true dive draws a line at you and a fake draws nothing),
// and where its glass body hits, the sound of it stands in the air: thin broken rings of pale blue. The lamp itself is one round fire.

const LMTF_L = ['#fffce8', '#ffe890', '#ffc04c', '#e08020', '#8a3c10'], LMTF_G = ['#ffffff', '#dcfcf8', '#7cc8c8', '#408890', '#1c3c50'];
// the ribbon behind the lamp, as long as it's been lit and moving
FX_KINDS.lmtRibbon = (q, e, u, dt, t) => {
  const L = e.v.lmtTr; if (!L) return; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], age = (t - b.t) / 0.42; if (age > 1 || b.t < e.t0 || b.lit < 0.5) continue; const D = Math.hypot(b.p.x - a.p.x, b.p.y - a.p.y); if (D < 1.2) continue; const w = age < 0.25 ? 4 : age < 0.5 ? 3 : age < 0.75 ? 2 : 1, n = Math.ceil(D / 3); for (let j = 0; j < n; j++) { const p = clbMix(a.p, b.p, j / n), z = clbMix(a.p, b.p, (j + 1) / n); if (age > 0.5 && hash2(i + j, Math.floor(a.t * 60), 4) < (age - 0.5) * 1.7) continue; const f = Math.sin(a.t * 30 + j) * 2 * age; A1FX.ln(q, p.x, p.y + f, z.x, z.y + f, LMTF_L[Math.min(4, Math.floor(age * 4.2))], 1, w); } }
};
// glass rung: rings of it, broken, one outside the next
FX_KINDS.lmtRing = (q, e, u) => { const n = e.n || 3; for (let r = 0; r < n; r++) { const s = clamp(u * 1.5 - r * 0.16, 0, 1); if (s <= 0 || s >= 1) continue; const R = e.r * (0.35 + r * 0.32) * (0.5 + 0.5 * easeOut(s)), m = 20 + r * 8; for (let i = 0; i < m; i++) { if (hash2(i, r, e.seed) < 0.35 + s * 0.7) continue; const a = i / m * TAU + e.seed, a2 = a + TAU / m * 0.9; A1FX.ln(q, e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.86, e.x + Math.cos(a2) * R, e.y + Math.sin(a2) * R * 0.86, LMTF_G[s < 0.3 ? 0 : s < 0.6 ? 1 : 2], 1, s < 0.3 ? 2 : 1); } } };
// splinters of glass off it, turning over as they fall
FX_KINDS.lmtGlass = (q, e, u, dt) => { for (let i = 0; i < (e.n || 12); i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, (e.dir * 60 + (H(1) - 0.5) * 220), 40 + 130 * H(2), 400, dt, e.fy); if (H(3) < u * 1.5 - 0.6) continue; const a = f.landed ? 0 : dt * (9 + 9 * H(4)) + i, l = 2 + 3 * H(5); A1FX.ln(q, f.x - Math.cos(a) * l, f.y - Math.sin(a) * l, f.x + Math.cos(a) * l, f.y + Math.sin(a) * l, LMTF_G[Math.sin(a * 2) > 0.6 ? 0 : Math.sin(a * 2) > -0.2 ? 1 : 2]); } };
// air cut by a wing: long thin lines along its way, bent by it
FX_KINDS.lmtWind = (q, e, u) => { for (let i = 0; i < 7; i++) { const y = e.y + (i - 3) * 5 + 3 * hash2(i, 1, e.seed), x0 = e.x - e.dir * (60 + 40 * hash2(i, 2, e.seed)) + e.dir * 150 * easeOut(u), L = (26 + 24 * hash2(i, 3, e.seed)) * Math.sin(Math.PI * Math.min(1, u * 1.1)); for (let k = 0; k < L; k += 2) A1FX.px(q, x0 - e.dir * k, y + Math.sin(k * 0.08 + i) * 2, LMTF_G[k < L * 0.3 ? 1 : k < L * 0.7 ? 2 : 3]); } };
// the lamp broken open: one ball of fire that rolls up on itself, and its oil burning on the floor
FX_KINDS.lmtBurst = (q, e, u, dt, t) => { const S = [], g = easeOut(Math.min(1, u * 2.2)), c = clamp((u - 0.35) / 0.65, 0, 1); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + i, d = (10 + 13 * hash2(i, 2, 5)) * g; S.push([e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.7 - 22 * c * hash2(i, 3, 5), (7 + 5 * hash2(i, 4, 5)) * g * (1 - 0.5 * c), 1 - 0.25 * c]); } S.push([e.x, e.y, 14 * g * (1 - c), 1.15]); bzBlaze(q, S, { t, lick: 12, seed: 4, wind: 0, cut: c * 0.8 }); };
FX_KINDS.lmtOil = (q, e, u, dt, t) => { const S = [], k = Math.min(1, u * 5) * (1 - smooth(clamp((u - 0.6) / 0.4, 0, 1))); for (let i = -4; i <= 4; i++) S.push([e.x + i * 6 * Math.min(1, u * 5), e.y - 1, (4.4 - Math.abs(i) * 0.6) * k, 0.85]); bzBlaze(q, S, { t, lick: 8, seed: 7, wind: 0, cut: 0.2 + 0.5 * u }); };
// the warm air it lies on: a few motes going up past it
ART.lamptail.drawBack = function (q, v, t) { if (v.u.down || !(v.alpha > 0)) return; for (let i = 0; i < 7; i++) { const s = (t * (0.32 + 0.1 * hash2(i, 1, 3)) + i / 7) % 1, x = v.x + (hash2(i, 2, 3) - 0.5) * 70 + Math.sin(t * 1.6 + i) * 4, y = v.u.y - 4 - s * (v.lmtP ? v.lmtP.hov + 50 : 80), a = Math.sin(Math.PI * s); if (a > 0.35) { A1FX.px(q, x, y, '#ffc88a', a * 0.75); A1FX.px(q, x, y + 1, '#c87850', a * 0.5); } } };

ART.lamptail.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, Y = [255, 205, 120], C = [170, 240, 240];
  const glass = (b, i, x, y, o, v, k) => { Fx.kind('lmtRing', { x, y, r: 30 * k, n: k > 1 ? 4 : 3, seed: X.sd(i), t0: b.L, life: 0.42 }); if (o) return; Fx.kind('lmtGlass', { x, y, dir, fy: v.u.y, n: Math.round(12 * k), seed: X.sd(i), t0: b.L, life: 0.9 }); play('lmtGlass', b.L, { k }); light(x, y, 70 * k, b.L, 0.3, 0.2, C); shake(b.L, 2.2 * k, 0.18); };
  if (id === 'lmtDive' || id === 'lmtPull') {
    const real = id === 'lmtDive'; at('up', T0 + 0.08, T => play('lmtBeat', T)); if (real) { at('run', T0 + 0.42, T => play('lmtRun', T)); at('on', T0 + 0.95, T => { const p = av.lmtLamp; if (p) { Fx.star({ x: p.x, y: p.y, t0: T, size: 9 }); light(p.x, p.y, 90, T, 0.4, 0.3, Y); } play('lmtOn', T); }); at('rib', T0 + 0.98, T => Fx.kind('lmtRibbon', { v: av, t0: T, life: 0.9 })); }
    else at('off', T0 + 0.42, T => { const p = av.lmtLamp; if (p) Fx.kind('bdcOut', { x: p.x, y: p.y, t0: T, life: 0.7 }); play('lmtOff', T); });
    at('go', T0 + 1.1, T => play('lmtStoop', T, { k: real ? 1 : 0.7 }));
    if (real) X.hit(0, (b, x, y, o, v) => { glass(b, 0, x, y, o, v, 1.5); if (!o) { Fx.star({ x, y, t0: b.L, size: 10 }); Fx.dust({ x: v.u.x, y: v.u.y, dir, n: 8, t0: b.L }); shake(b.L, 4, 0.22); } });
    else { at('st', T0 + 1.34, T => { play('lmtStop', T); Fx.kind('lmtWind', { x: av.x + dir * 20, y: u.y - 40, dir, seed: 3, t0: T, life: 0.3 }); for (const s of [-1, 1]) Fx.dust({ x: av.x + dir * 24, y: a.target.y, dir: s, n: 5, t0: T }); }); X.pre(0, 0.2, 'jw', (b, T) => play('lmtHiss', T)); X.hit(0, (b, x, y, o, v) => { if (!o) play('lmtSnap', b.L); glass(b, 0, x, y, o, v, 1); }); }
  }
  if (id === 'lmtClip') {
    at('b', T0 + 0.08, T => play('lmtBeat', T)); at('rib', T0 + 0.55, T => Fx.kind('lmtRibbon', { v: av, t0: T, life: 1.9 }));
    B.forEach((b, i) => { const d = i ? -dir : dir; X.pre(i, 0.22, 'w', (q, T, v) => { play('lmtStoop', T, { k: 0.8 }); Fx.kind('clbStreak', { v: av, T: ['#7cc8c8', '#408890', '#1c3c50'], t0: T, life: 0.42, wide: 0.25 }); if (v) Fx.kind('lmtWind', { x: v.u.x, y: v.u.y - 22, dir: d, seed: i + 2, t0: T + 0.06, life: 0.4 }); }); X.hit(i, (q, x, y, o, v) => { glass(b, i, v.u.x - d * 4, y, o, v, 1); if (!o) for (let j = 0; j < 2; j++) Fx.dust({ x: v.u.x + d * 10 * j, y: v.u.y, dir: d, n: 5, t0: b.L }); }); });
  }
  if (id === 'lmtCircle') {
    at('b', T0 + 0.1, T => play('lmtBeat', T)); at('b2', T0 + 0.5, T => play('lmtBeat', T)); at('rib', T0 + 0.5, T => Fx.kind('lmtRibbon', { v: av, t0: T, life: B[B.length - 1].L - T + 0.7 }));
    B.forEach((b, i) => { X.pre(i, 0.2, 'd', (q, T) => play('lmtWhip', T)); X.hit(i, (q, x, y, o, v) => { glass(b, i, x, y, o, v, 1.1); if (!o) Fx.star({ x, y, t0: b.L, size: 7 }); }); });
  }
  if (id === 'lmtOut') {
    at('b', T0 + 0.1, T => play('lmtBeat', T)); at('off', T0 + 0.8, T => { play('lmtOff', T); const p = av.lmtLamp; if (p) Fx.kind('bdcOut', { x: p.x, y: p.y, t0: T, life: 0.6 }); }); at('cr', T0 + 1.12, T => play('lmtHiss', T));
    X.pre(0, 0.2, 'w', (b, T) => { play('lmtWhip', T, { k: 1.4 }); Fx.kind('lmtRibbon', { v: av, t0: T, life: 0.6 }); });
    X.hit(0, (b, x, y, o, v) => { Fx.kind('lmtBurst', { x, y, t0: b.L, life: 0.75 }); Fx.kind('lmtOil', { x: v.u.x - dir * 4, y: v.u.y + 2, t0: b.L + 0.05, life: 1.1, floor: true }); play('lmtBreak', b.L); light(x, y, 150, b.L, 0.6, 0.5, [255, 160, 70]); if (!o) shake(b.L, 4.5, 0.28); Fx.kind('lmtGlass', { x, y, dir, fy: v.u.y, n: 14, seed: 9, t0: b.L, life: 1 }); });
  }
};
{
  const on0 = View.on;
  View.on = function (e) { const r = on0.call(this, e); if (e.type === 'lmtWary') { const v = this.of(e.unit); if (v && v.lmtLamp) { Fx.kind('lmtRing', { x: v.lmtLamp.x, y: v.lmtLamp.y, r: 20, n: 2, seed: 5, t0: e.t + 0.2, life: 0.5 }); Sfx.play('lmtHiss', 0.2); } } return r; };
}
// ---------------------------------------------------------------- down out of the sky in one long swoop, up short, and it opens its wings and its jaw at you. And down: the light
// goes out, and it comes off the air
ARRIVE.lamptail = {
  len: 2.5, keys: [[0, 'arFly', 0], [0.7, 'arSwoop', 0.6, 'in'], [1.15, 'arSwoop', 0], [1.6, 'arRear', 0.42, 'out'], [1.95, 'arRear', 0], [2.45, 'idle', 0.46]],
  at(v, s) { return { dx: LIFE.edge(v, 80) * (1 - easeOut(clamp(s / 1.4, 0, 1))), dy: 0 }; },
  cues: [[0.1, (V, v, t) => { Fx.kind('lmtRibbon', { v, t0: t, life: 1.8 }); Sfx.play('lmtStoop'); }], [1.3, () => Sfx.play('lmtBeat')], [1.6, () => Sfx.play('lmtCry')]],
};
FALL.lamptail = {
  len: 2.3, lie: 0.3, keys: [[0, 'flHit', 0.12, 'out'], [0.3, 'flHit', 0], [0.75, 'flDrop', 0.4, 'in'], [0.92, 'flLie', 0.16, 'out'], [2.3, 'flLie', 0]],
  cues: [[0, () => Sfx.play('lmtCry', 0, { k: 0.8 })], [0.36, () => Sfx.play('lmtOff')], [0.84, (V, v, t) => { Sfx.play('lmtGlass', 0, { k: 1.3 }); Fx.kind('lmtGlass', { x: v.x, y: v.u.y - 8, dir: 0, fy: v.u.y, n: 18, seed: 6, t0: t, life: 1.2 }); for (const s of [1, -1]) Fx.dust({ x: v.x + s * 14, y: v.u.y, dir: s, n: 5, t0: t }); V.shake = { t0: t, amp: 1.8, dir: 0, len: 0.12 }; }]],
};
const lmtBell = (S, t, f, d, g) => S.ring(t, { f, dur: d, gain: g, parts: [1, 2.32, 4.25, 6.6] });
Object.assign(SOUNDS, {
  lmtBeat(S, t) { for (let i = 0; i < 2; i++) S.swish(t + i * 0.17, { dur: 0.2, f0: 260, fp: 760, f1: 300, q: 0.8, gain: 0.14, peak: 0.4 }); },
  lmtRun(S, t) { for (let i = 0; i < 9; i++) lmtBell(S, t + i * 0.058, 784 * Math.pow(2, i / 12), 0.22, 0.032); },
  lmtOn(S, t) { lmtBell(S, t, 1568, 0.7, 0.08); S.swish(t, { dur: 0.2, f0: 800, fp: 2400, f1: 1400, q: 1, gain: 0.07, peak: 0.3 }); },
  lmtOff(S, t) { for (let i = 0; i < 4; i++) lmtBell(S, t + i * 0.06, 784 * Math.pow(2, -i * 3 / 12), 0.16, 0.035); S.noise(t + 0.16, 0.3, { filter: 'highpass', f0: 4200, f1: 1800, gain: 0.07, attack: 0.01 }); },
  lmtStoop(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.32, f0: 300, fp: 1700, f1: 700, q: 0.9, gain: 0.26 * k, peak: 0.85 }); S.tone(t, 0.3, { type: 'sine', f0: 1400, f1: 700, gain: 0.03 * k, attack: 0.1 }); },
  lmtStop(S, t) { S.swish(t, { dur: 0.22, f0: 900, fp: 600, f1: 160, q: 0.6, gain: 0.3, peak: 0.15 }); S.thump(t, { f0: 130, f1: 60, dur: 0.12, gain: 0.16 }); },
  lmtHiss(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 3400, f1: 5200, q: 1.4, gain: 0.09, attack: 0.04 }); lmtBell(S, t + 0.05, 2093, 0.14, 0.02); },
  lmtSnap(S, t) { S.burst(t, { dur: 0.018, f: 2500, q: 1, gain: 0.34 }); S.burst(t + 0.015, { dur: 0.02, f: 1300, q: 1.2, gain: 0.2 }); },
  lmtWhip(S, t, o = {}) { S.swish(t, { dur: 0.22, f0: 420, fp: 1900, f1: 600, q: 1, gain: 0.2 * (o.k || 1), peak: 0.75 }); },
  lmtGlass(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 210, f1: 70, dur: 0.12, gain: 0.3 * k }); S.burst(t, { dur: 0.03, f: 3000, q: 0.8, gain: 0.22 * k }); for (const [i, f] of [1318, 1760, 2217, 2794].entries()) lmtBell(S, t + i * 0.018, f * (0.98 + 0.04 * Math.random()), 0.5 * k, 0.05); for (let i = 0; i < 6; i++) S.burst(t + 0.08 + Math.random() * 0.4, { dur: 0.012, f: 4200 + 2600 * Math.random(), q: 4, gain: 0.05 }); },
  lmtBreak(S, t) { SOUNDS.lmtGlass(S, t, { k: 0.9 }); S.fire(t, { dur: 0.8, f0: 260, fp: 1500, f1: 200, gain: 0.34, attack: 0.02, hold: 0.1 }); S.thump(t, { f0: 110, f1: 36, dur: 0.3, gain: 0.44 }); },
  lmtCry(S, t, o = {}) { const k = o.k || 1; for (const [i, f] of [880, 1109].entries()) S.tone(t + i * 0.03, 0.55, { type: 'sine', f0: f * 1.2 * k, f1: f * 0.8 * k, gain: 0.07, attack: 0.04, air: 0.7 }); lmtBell(S, t, 1760 * k, 0.8, 0.05); },
});
clbIcons(A => { A.lmtWary = { pal: { a: '#ffffff', b: '#dcfcf8', c: '#7cc8c8', d: '#408890', e: '#5c4430', f: '#a08060' }, rows: ['bb.....', 'bac....', '.ccc...', '...cd..', '...ddd.', '..fe...', '..ee...'] }; });
