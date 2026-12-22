'use strict';
// THE SWEEPER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: sweeper-moves.js; body: sweeper.js).
//
// What is hers: dust. Grey ash off the stair, rolled in front of the broom, thrown, and shaken out; broken twigs where the broom lands; and once the
// heap is full, one wall of fire with the coals still tumbling in it.

const SWPF_S = ['#b89868', '#8c7050', '#66503e', '#463a3c'], SWPF_A = ['#b8aeb0', '#7a727c', '#463f4a'], SWPF_H = ['#ffc450', '#a86048', '#4e3038'], SWPF_T = ['#ffe8a8', '#d0a458', '#946830', '#4a3010'], SWPF_W = ['#e8fcff', '#a8dcec', '#4c8cac', '#28485c'];
FX_KINDS.swpPuff = (q, e, u, dt) => krCloud(q, e.x + (e.dx || 0) * easeOut(u), e.y - e.r * 0.5 - (e.up || 5) * u, e.r * (0.6 + 0.7 * easeOut(u)), smooth(u) * 0.95, e.hot ? SWPF_H : SWPF_A, e.seed || 1, dt);
// a front of ash rolling along the boards from x0 to x1: high and round at its head, thin behind
FX_KINDS.swpRoll = (q, e, u, dt) => { const k = clamp(u / 0.55, 0, 1), m = 1 - (1 - k) * (1 - k), off = clamp((u - 0.5) / 0.5, 0, 1); for (let i = 6; i >= 0; i--) { const z = m - i * 0.12; if (z < 0) continue; const x = lerp(e.x0, e.x1, z), y = lerp(e.y0, e.y1, z), r = (e.r || 13) * (1 - i * 0.1) * Math.min(1, 0.4 + k); krCloud(q, x, y - r * 0.55 - 3 * hash2(i, 3, 5), r, off + i * 0.06, i < 2 && e.hot ? SWPF_H : SWPF_A, (e.seed || 1) + i, dt + i); } for (let i = 0; i < 14; i++) { const z = m - hash2(i, 1, 6) * 0.4; if (z < 0 || hash2(i, 2, 6) < off) continue; A1FX.px(q, lerp(e.x0, e.x1, z), lerp(e.y0, e.y1, z) - 2 - 18 * hash2(i, 3, 6) * Math.abs(Math.sin(dt * 9 + i)), e.hot ? CLBF_E[i % 3] : SWPF_T[i % 4]); } };
const CLBF_E = ['#fff2b8', '#ffc450', '#f07818'];
// twigs broken off where it lands, and a flat burst of dust
FX_KINDS.swpTwigs = (q, e, u, dt) => { for (let i = 0; i < (e.n || 12); i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, e.dir * 70 + (H(1) - 0.5) * 240, 50 + 120 * H(2), 420, dt, e.fy); if (H(3) < u * 1.5 - 0.6) continue; const a = f.landed ? 0.1 * i : dt * (8 + 8 * H(4)) + i, l = 2 + 2.4 * H(5); A1FX.ln(q, f.x - Math.cos(a) * l, f.y - Math.sin(a) * l, f.x + Math.cos(a) * l, f.y + Math.sin(a) * l, SWPF_T[i % 3]); } if (u < 0.35) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + e.seed, r0 = 5 + 24 * easeOut(u / 0.35), l = 7 * (1 - u / 0.35); A1FX.ln(q, e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0 * 0.8, e.x + Math.cos(a) * (r0 + l), e.y + Math.sin(a) * (r0 + l) * 0.8, SWPF_T[u < 0.12 ? 0 : 1], 1, 2); } };
// an ember on its way to the heap, over her shoulder
FX_KINDS.swpInto = (q, e, u, dt, t) => { const P = s => { const k = clamp((s - e.t0) / e.life, 0, 1); return { x: lerp(e.A.x, e.B.x, k), y: lerp(e.A.y, e.B.y, k) - e.h * 4 * k * (1 - k) }; }; const p = P(t); emfTail(q, P, t, 8, 0.02); emfCoal(q, p.x, p.y, 2.8, 0.9, t * 9); };
// a panful of ash in the face
FX_KINDS.swpAsh = (q, e, u, dt) => { const k = clamp(dt / e.go, 0, 1), o = clamp((dt - e.go) / (e.life - e.go), 0, 1); for (let i = 0; i < 6; i++) { const z = clamp(k - i * 0.07, 0, 1), s = hash2(i, 2, 4) - 0.5, x = lerp(e.A.x, e.B.x, z) + s * 26 * k, y = lerp(e.A.y, e.B.y, z) - 12 * Math.sin(Math.PI * z) + (hash2(i, 3, 4) - 0.5) * 26 * k + 10 * o; krCloud(q, x, y, (5 + 8 * k) * (1 + 0.3 * o), o * 1.05, i < 1 ? SWPF_H : SWPF_A, 3 + i, dt); } for (let i = 0; i < 12; i++) { if (hash2(i, 5, 4) < o * 1.2) continue; const z = clamp(k - hash2(i, 4, 4) * 0.25, 0, 1); A1FX.px(q, lerp(e.A.x, e.B.x, z) + (hash2(i, 6, 4) - 0.5) * 40 * k, lerp(e.A.y, e.B.y, z) + (hash2(i, 7, 4) - 0.5) * 34 * k + 22 * o, CLBF_E[i % 3]); } };
// dirty water thrown along the floor: a low sheet with a ragged lip, and the wet it leaves
FX_KINDS.swpWet = (q, e, u, dt, t) => { const k = easeOut(clamp(u / 0.4, 0, 1)), o = 1 - clamp((u - 0.4) / 0.6, 0, 1), d = e.x1 > e.x0 ? 1 : -1, x = lerp(e.x0, e.x1, k); edgSurge(q, x - d * 6, lerp(e.y0, e.y1, k), d, 24 * Math.min(1, u * 9) * (0.4 + 0.6 * o), Math.min(64, Math.abs(x - e.x0)), t, o, { C: ['#1c3444', '#28485c', '#4c8cac', '#a8dcec', '#e8fcff'], seed: 5 }); };
FX_KINDS.swpPool = (q, e, u) => { const a = u < 0.7 ? 0.5 : 0.25; for (let j = -3; j <= 3; j++) { const w = 22 * Math.sqrt(1 - j * j / 11) * Math.min(1, u * 6); A1FX.ln(q, e.x - w, e.y + j, e.x + w, e.y + j, '#28485c', a); if (j === -2) A1FX.ln(q, e.x - w * 0.5, e.y + j, e.x + w * 0.1, e.y + j, SWPF_W[1], a); } };
// Spring Clean: the dust and everything else lifted round her as she goes round
FX_KINDS.swpWhirl = (q, e, u, dt, t) => { const v = e.v, on = Math.min(1, dt / 0.3) * (1 - smooth(clamp((u - 0.82) / 0.18, 0, 1))), x = v.x, y = v.u.y; for (let r = 0; r < 4; r++) { const R = (22 + r * 9) * on, Y = y - 5 - r * 11, n = 26; for (let i = 0; i < n; i++) { const a = i / n * 2.6 + t * (13 - r) + r * 1.7, f = i / n; if (hash2(i, r, 5) > 0.35 + f * 0.6) continue; A1FX.ln(q, x + Math.cos(a) * R, Y + Math.sin(a) * R * 0.3, x + Math.cos(a + 0.09) * R, Y + Math.sin(a + 0.09) * R * 0.3, SWPF_A[f > 0.75 ? 0 : 1], 1, f > 0.6 ? 2 : 1); } } for (let i = 0; i < 16; i++) { const a = t * (10 + 3 * hash2(i, 1, 7)) + i, R = (26 + 22 * hash2(i, 2, 7)) * on, Y = y - 4 - ((t * 60 + i * 13) % 50), l = 2.5; A1FX.ln(q, x + Math.cos(a) * R, Y + Math.sin(a) * R * 0.3, x + Math.cos(a) * R + Math.cos(a * 3) * l, Y + Math.sin(a) * R * 0.3 + Math.sin(a * 3) * l, SWPF_T[i % 3]); } };
// her broom alight
FX_KINDS.swpTorch = (q, e, u, dt, t) => { const v = e.v, p = v.swpP; if (!p || p.bf < 0.12 || !v.swpTr) return; const a = v.swpTr[v.swpTr.length - 1]; if (!a) return; const S = [], k = p.bf; for (let i = 0; i < 6; i++) { const z = clbMix(a.a, a.b, i / 5); S.push([z.x, z.y, (4 + i * 1.1) * k, 1]); } const L = v.swpTr; for (let i = Math.max(0, L.length - 7); i < L.length - 1; i++) { const d = (L.length - 1 - i) / 7; S.push([L[i].b.x, L[i].b.y, 8 * k * (1 - d), 0.95 - d * 0.5]); } bzBlaze(q, S, { t, lick: 14 * k, seed: 3, wind: 0, cut: 0.1 }); };
// the wall of it, from the heap to all of you: e.H the ones it reaches and when. One body of fire that comes over, low and fast, and stands up as it hits each
FX_KINDS.swpWall = (q, e, u, dt, t) => {
  const S = [], k = clamp(dt / e.go, 0, 1), m = k * k * 0.35 + k * 0.65, out = smooth(clamp((u - 0.62) / 0.38, 0, 1)), x = lerp(e.x0, e.x1, m), d = e.x1 > e.x0 ? 1 : -1; if (out >= 1) return;
  for (let i = 0; i < 20; i++) { const z = i / 19, X = x - d * z * 84 * Math.min(1, k * 3), y = lerp(e.y0, e.y1, hash2(i, 3, 5)); if ((X - e.x0) * d < -6) continue; const r = (z < 0.2 ? 13 + 30 * z : 19 * (1 - z) + 3) * (1 - out) * Math.min(1, 0.5 + k); S.push([X, y - r * 0.75 - 5 * Math.sin(t * 14 + i), r, 1.06 - z * 0.45]); }
  // (a tongue of it leaps out at each of them, on them as their own hit lands)
  for (const h of e.hits || []) { const z = clamp((t - h.L + 0.2) / 0.2, 0, 1), o = 1 - clamp((t - h.L) / 0.3, 0, 1); if (z <= 0 || o <= 0) continue; for (let i = 0; i < 6; i++) { const w = z * z * (1 - i * 0.14); S.push([lerp(x, h.x, w), lerp(clamp(h.y, e.y0, e.y1), h.y, w) - 12 - 16 * Math.sin(Math.PI * w), (17 - i * 1.8) * o, 1.1 - i * 0.07]); } }
  bzBlaze(q, S, { t, lick: 24, seed: 6, wind: -d * 0.6, cut: out * 0.8, big: true });
  for (let i = 0; i < 5; i++) { const X = x - d * (8 + i * 9), y = lerp(e.y0, e.y1, (i + 0.5) / 5) - 6 - Math.abs(Math.sin(t * 11 + i * 1.4)) * 18; if (out < 0.5 && (X - e.x0) * d > 0) emfCoal(q, X, y, 3.4, 1, t * 12 + i); }
};
FX_KINDS.swpFlare = (q, e, u, dt, t) => { const S = [], g = Math.sin(Math.PI * Math.min(1, u * 1.15)); for (let i = 0; i < 9; i++) S.push([e.x + (i - 4) * 4 * (1 - 0.1 * i), e.y - 6 - i * 5.4 * g, (11 - i) * g, 1 - i * 0.05]); bzBlaze(q, S, { t, lick: 20, seed: e.seed || 4, wind: 0, cut: u * 0.5 }); };
// the heap hit: ash jumps off it
FX_KINDS.swpKnock = (q, e, u, dt) => { krCloud(q, e.x, e.y - 8 - 8 * u, 9 + 9 * easeOut(u), smooth(u), SWPF_A, 6, dt); for (let i = 0; i < 9; i++) { const H = j => hash2(i, j, 4), f = A1FX.fly(e.x, e.y - 8, (H(1) - 0.5) * 130, 60 + 80 * H(2), 420, dt, e.y + 2); if (H(3) > u) A1FX.px(q, f.x, f.y, CLBF_E[i % 3]); } };

ART.sweeper.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, G = [255, 160, 80];
  const streak = (T, L, w) => Fx.kind('clbStreak', { v: av, T: SWPF_S, t0: T, life: L, wide: w || 0.5, hold: 0.12 });
  const whack = (b, i, x, y, o, v, k) => { if (o) return; Fx.kind('swpTwigs', { x, y, dir, fy: v.u.y, n: Math.round(11 * k), seed: X.sd(i), t0: b.L, life: 0.8 }); Fx.kind('swpPuff', { x, y: y + 6, r: 12 * k, t0: b.L, life: 0.45, seed: X.sd(i), dx: dir * 10 }); play('swpWhack', b.L, { k }); shake(b.L, 2.2 * k, 0.16); };
  if (id !== 'swpMop' && id !== 'swpPan' && id !== 'swpFire' && id !== 'swpSpring') X.run(4, 0.12);
  if (id === 'swpTidy') {
    X.pre(0, 0.3, 's', (b, T, v) => { streak(T, 0.5); play('swpSweep', T); if (v) Fx.kind('swpRoll', { x0: v.u.x - dir * 74, y0: u.y, x1: v.u.x + dir * 12, y1: v.u.y, hot: 1, r: 14, t0: T + 0.16, life: 0.62, seed: 2 }); });
    X.hit(0, (b, x, y, o, v) => { if (!o) { Fx.sparks({ x, y: v.u.y - 10, dx: dir, dy: -0.8, n: 10, speed: 140, t0: b.L, tones: CLBF_E }); play('swpAshHit', b.L); shake(b.L, 2, 0.16); } });
    at('pull', B[0].L + 0.5, T => { streak(T, 0.4); play('swpSweep', T, { k: 1.2 }); Fx.kind('swpPuff', { x: av.x, y: u.y, r: 12, dx: -dir * 34, t0: T + 0.1, life: 0.5, seed: 5 }); });
  }
  if (id === 'swpSwat') { X.pre(0, 0.2, 's', (b, T) => { streak(T, 0.36); play('swpSwish', T); }); X.pre(1, 0.2, 's', (b, T) => { streak(T, 0.36); play('swpSwish', T, { k: 1.1 }); }); X.hit(0, (b, x, y, o, v) => { whack(b, 0, x, v.u.y - 36, o, v, 1.1); if (!o) for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 6, y: v.u.y, dir: s, n: 4, t0: b.L }); }); X.hit(1, (b, x, y, o, v) => whack(b, 1, x, v.u.y - 28, o, v, 1.1)); }
  if (id === 'swpFeet') B.forEach((b, i) => { X.pre(i, 0.2, 's', (q, T, v) => { streak(T, 0.34); play('swpSweep', T, { k: 0.8 }); if (v) Fx.kind('swpPuff', { x: v.u.x - dir * 18, y: v.u.y, r: 10, dx: dir * (i % 2 ? -20 : 26), t0: T + 0.12, life: 0.5, seed: i + 3 }); }); X.hit(i, (q, x, y, o, v) => whack(b, i, x, v.u.y - 7, o, v, 0.85)); });
  if (id === 'swpPan') {
    at('sc', T0 + 0.56, T => { play('swpScoop', T); const h = swpHeap(V.F, u); Fx.kind('swpPuff', { x: u.x - dir * 30, y: u.y, r: 9, t0: T, life: 0.5, seed: 4, hot: h && !h.down }); });
    X.pre(0, 0.2, 'f', (b, T, v) => { const A = av.swpPanAt; play('swpFling', T); if (A && v) Fx.kind('swpAsh', { A: { x: A.x + dir * 10, y: A.y }, B: { x: v.u.x, y: v.u.y - 28 }, go: 0.2, t0: T, life: 1.1 }); }); X.hit(0, (b, x, y, o) => { if (!o) { play('swpAshHit', b.L); shake(b.L, 1.6, 0.14); } });
  }
  if (id === 'swpShove') {
    at('dig', T0 + 0.5, T => play('swpStepHard', T)); for (let i = 0; i < 4; i++) at('r' + i, T0 + 0.74 + i * 0.1, T => { Fx.dust({ x: av.x - dir * 8, y: u.y, dir: -dir, n: 4, t0: T }); play('swpStepHard', T); });
    X.hit(0, (b, x, y, o, v) => { whack(b, 0, x, y, o, v, 1.5); play('swpThud', b.L); shake(b.L, 4.5, 0.24); if (!o) for (let i = 0; i < 5; i++) Fx.dust({ x: v.u.x + dir * (4 + i * 4), y: v.u.y, dir: i % 2 ? dir : -dir, n: 4, t0: b.L + 0.05 * i }); });
  }
  if (id === 'swpHandle') B.forEach((b, i) => { X.pre(i, i === 2 ? 0.16 : 0.1, 's', (q, T) => play('swpSwish', T, { k: 1.4 })); X.hit(i, (q, x, y, o, v) => { if (o) return; const Y = v.u.y - [22, 11, 42][i]; Fx.star({ x, y: Y, t0: b.L, size: i === 2 ? 11 : 7 }); Fx.spray({ x, y: Y, ang: dir > 0 ? 200 : -20, n: i === 2 ? 12 : 6, speed: 170, t0: b.L, tones: SWPF_T }); play(i === 2 ? 'swpBonk' : 'swpPoke', b.L); shake(b.L, i === 2 ? 3.6 : 1.6); }); });
  if (id === 'swpMop') {
    at('in', T0 + 0.46, T => { play('swpDunk', T); const p = av.swpTip; Fx.kind('krSmoke', { x: p ? p.x : u.x, y: u.y, r: 9, t0: T, life: 0.9, seed: 3 }); }); X.pre(0, 0.26, 's', (b, T, v) => { play('swpSlosh', T); Fx.kind('clbStreak', { v: av, T: SWPF_W.slice(1).concat('#1c3444'), t0: T, life: 0.45, wide: 0.5 }); if (v) Fx.kind('swpWet', { x0: u.x + dir * 34, y0: u.y, x1: v.u.x + dir * 26, y1: v.u.y, t0: T + 0.08, life: 0.75, hitBehind: v.u }); });
    X.hit(0, (b, x, y, o, v) => { Fx.kind('swpPool', { x: v.u.x, y: v.u.y + 2, t0: b.L, life: 1.5, floor: true }); if (!o) { for (const s of [1, -1]) Fx.sparks({ x, y: v.u.y - 12, dx: s * 0.6, dy: -1, n: 8, speed: 150, t0: b.L, tones: SWPF_W.slice(0, 3) }); play('swpSplash', b.L); shake(b.L, 2.2, 0.16); } });
  }
  if (id === 'swpSpring') {
    at('wh', T0 + 0.45, T => { Fx.kind('swpWhirl', { v: av, t0: T, life: B[B.length - 1].L - T + 0.5 }); streak(T, B[B.length - 1].L - T + 0.3, 0.7); }); for (let s = T0 + 0.5, i = 0; s < B[B.length - 1].L; s += 0.275, i++) at('sw' + i, s, T => play('swpSwish', T, { k: 0.9 }));
    B.forEach((b, i) => X.hit(i, (q, x, y, o, v) => { whack(b, i, x, y, o, v, 1.4); shake(b.L, 3.6, 0.2); })); at('hf', B[B.length - 1].L + 0.6, T => play('swpPant', T));
  }
  if (id === 'swpFire') {
    const h = swpHeap(V.F, u), hx = h ? h.x : u.x - dir * 56, hy = h ? h.y : u.y + 7, L0 = T0 + 2.3, H = B.map(b => X.tv(b)).filter(Boolean);
    at('pk', T0 + 0.62, T => { play('swpScoop', T); Fx.kind('swpKnock', { x: hx, y: hy, t0: T, life: 0.5 }); }); at('ct', T0 + 0.95, T => { play('swpCatch', T); Fx.kind('swpFlare', { x: hx, y: hy, t0: T, life: 0.7 }); Fx.kind('swpTorch', { v: av, t0: T, life: B[B.length - 1].L - T + 0.8 }); light(hx, hy - 20, 160, T, 0.5, 0.6, G); });
    at('hl', T0 + 1.3, T => { play('swpRoar', T); light(u.x, u.y - 60, 260, T, 0.45, 1, G); }); at('sw', L0 - 0.2, T => play('swpSwish', T, { k: 1.5 }));
    at('go', L0 - 0.02, T => { play('swpWhoomp', T); Fx.kind('krFloorRing', { x: hx, y: hy, r: 30, t0: T, life: 0.4, floor: true, seed: 4 }); shake(T, 5.5, 0.4); light(hx, hy - 10, 220, T, 0.7, 0.5, G); if (H.length) { const ys = H.map(v => v.u.y), xs = H.map(v => v.u.x); Fx.kind('swpWall', { x0: hx, y0: Math.min(...ys) - 4, hits: B.map(b => { const v = X.tv(b); return v && { x: v.u.x, y: v.u.y, L: b.L }; }).filter(Boolean), x1: dir > 0 ? Math.min(...xs) - 26 : Math.max(...xs) + 26, y1: Math.max(...ys) + 4, go: B[0].L - T, t0: T, life: B[B.length - 1].L - T + 0.55 }); } });
    B.forEach((b, i) => X.hit(i, (q, x, y, o, v) => { Fx.kind('swpFlare', { x: v.u.x, y: v.u.y, t0: b.L, life: 0.6, seed: i + 5 }); play('swpBurn', b.L); light(v.u.x, v.u.y - 20, 190, b.L, 0.55, 0.4, G); if (!o) { shake(b.L, 4.4, 0.26); Fx.sparks({ x, y, dx: dir, dy: -0.7, n: 12, speed: 190, t0: b.L, tones: CLBF_E }); } }));
    at('pf', B[B.length - 1].L + 0.42, T => { play('swpPuffOut', T); const p = av.swpTip; if (p) Fx.kind('krSmoke', { x: p.x, y: p.y, r: 9, t0: T, life: 1, seed: 8 }); });
  }
  av.swpTr = av.clbTr;
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this;
    if (e.type === 'swpPut') { const B = { x: e.unit.x, y: e.unit.y - 8 }; e.from.forEach((p, i) => Fx.kind('swpInto', { A: { x: p.x, y: p.y - 4 }, B, h: 34 + 9 * i, t0: e.t + i * 0.05, life: 0.4 + 0.03 * i })); Sfx.play('swpToss'); Sfx.play('swpLand', 0.4); if (e.n >= SWP_FULL) { Fx.kind('swpFlare', { x: e.unit.x, y: e.unit.y, t0: e.t + 0.45, life: 0.8 }); Sfx.play('swpCatch', 0.45); V.lights.push({ x: e.unit.x, y: e.unit.y - 12, r: 120, col: [255, 150, 70], a: 0.5, t0: e.t + 0.45, life: 0.6 }); } }
    if (e.type === 'swpHit') { const v = V.of(e.unit); if (v) v.swpHitT = e.t; Fx.kind('swpKnock', { x: e.unit.x, y: e.unit.y, t0: e.t, life: 0.5 }); Sfx.play('swpAshHit'); }
    if (e.type === 'swpGone' && e.how === 'fell') { Fx.kind('swpPuff', { x: e.unit.x, y: e.unit.y, r: 16, t0: e.t, life: 0.9, seed: 3 }); Sfx.play('swpAshHit'); }
    return r;
  };
}
// ---------------------------------------------------------------- she's already sweeping: on backward, her back to you, brushing the stair a step at a time; she feels you there, turns round, and
// shakes the broom at you. And down: she leans on it, then sits on the step with it across her knees
ARRIVE.sweeper = {
  len: 3.1, keys: [[0, 'arSweep', 0], [0.32, 'arSweepB', 0.3], [0.64, 'arSweep', 0.3], [0.96, 'arSweepB', 0.3], [1.28, 'arSweep', 0.3], [1.62, 'arSee', 0.28], [1.86, 'arSee', 0], [2.08, 'arShake', 0.2, 'out'], [2.22, 'arSee', 0.14], [2.38, 'arShake', 0.16, 'out'], [2.6, 'arShake', 0], [3.05, 'idle', 0.4]],
  at(v, s) { return { dx: LIFE.edge(v, 50) * (1 - clamp(s / 1.34, 0, 1)), dy: 0 }; },
  cues: [0.1, 0.42, 0.74, 1.06].map((s, i) => [s, (V, v, t) => { Sfx.play('swpBrush'); if (v.swpTip) Fx.kind('swpPuff', { x: v.swpTip.x, y: v.u.y, r: 8, t0: t, life: 0.5, seed: i }); }]).concat([[2.02, () => Sfx.play('swpSwish')], [2.34, () => Sfx.play('swpSwish')]]),
};
FALL.sweeper = {
  len: 2.6, lie: 0.4, keys: [[0, 'flHit', 0.12, 'out'], [0.26, 'flHit', 0], [0.7, 'flLean', 0.38], [1.15, 'flLean', 0], [1.5, 'flSit', 0.34, 'in'], [2.6, 'flSit', 0]],
  cues: [[0.66, () => Sfx.play('swpPoke', 0, { k: 0.5 })], [1.46, (V, v, t) => { Sfx.play('swpThud', 0, { k: 0.5 }); Fx.kind('swpPuff', { x: v.x, y: v.u.y, r: 13, t0: t, life: 0.7, seed: 2 }); }]],
};
Object.assign(SOUNDS, {
  swpStep(S, t) { S.burst(t, { dur: 0.018, f: 700, q: 1, gain: 0.09 }); },
  swpStepHard(S, t) { S.burst(t, { dur: 0.022, f: 620, q: 0.9, gain: 0.16 }); S.thump(t, { f0: 160, f1: 80, dur: 0.06, gain: 0.12 }); },
  swpBrush(S, t, o = {}) { S.noise(t, 0.24, { filter: 'bandpass', f0: 2200, f1: 3600, q: 0.9, gain: 0.1 * (o.k || 1), attack: 0.06 }); },
  swpSweep(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.34, { filter: 'bandpass', f0: 1700, f1: 4200, q: 0.8, gain: 0.2 * k, attack: 0.12 }); S.swish(t, { dur: 0.3, f0: 260, fp: 800, f1: 300, q: 0.8, gain: 0.16 * k, peak: 0.6 }); },
  swpSwish(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.2, f0: 420, fp: 1250 * k, f1: 520, q: 0.8, gain: 0.2, peak: 0.7 }); S.noise(t + 0.05, 0.14, { filter: 'highpass', f0: 3000, f1: 4200, gain: 0.05, attack: 0.05 }); },
  swpWhack(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 200, f1: 70, dur: 0.12, gain: 0.32 * k }); S.noise(t, 0.12, { filter: 'bandpass', f0: 2400, f1: 1200, q: 0.6, gain: 0.26 * k, attack: 0.002 }); for (let i = 0; i < 6; i++) S.burst(t + Math.random() * 0.06, { dur: 0.012, f: 1800 + 1800 * Math.random(), q: 2, gain: 0.07 }); },
  swpThud(S, t, o = {}) { S.thump(t, { f0: 130, f1: 40, dur: 0.22, gain: 0.44 * (o.k || 1) }); },
  swpPoke(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.026, f: 820, q: 2.4, gain: 0.34 * k }); S.thump(t, { f0: 240, f1: 110, dur: 0.07, gain: 0.22 * k }); },
  swpBonk(S, t) { S.burst(t, { dur: 0.04, f: 560, q: 3.4, gain: 0.5 }); S.ring(t, { f: 430, dur: 0.22, gain: 0.12, parts: [1, 2.7] }); S.thump(t, { f0: 180, f1: 60, dur: 0.14, gain: 0.36 }); },
  swpScoop(S, t) { S.scrape ? S.noise(t, 0.26, { filter: 'bandpass', f0: 1300, f1: 2600, q: 1.6, gain: 0.15, attack: 0.03 }) : 0; S.ring(t + 0.2, { f: 900, dur: 0.2, gain: 0.05, parts: [1, 2.3] }); },
  swpFling(S, t) { S.swish(t, { dur: 0.22, f0: 400, fp: 1500, f1: 800, q: 0.8, gain: 0.2, peak: 0.6 }); S.noise(t + 0.04, 0.3, { filter: 'highpass', f0: 2600, f1: 3800, gain: 0.1, attack: 0.06 }); },
  swpAshHit(S, t) { S.noise(t, 0.22, { filter: 'lowpass', f0: 2400, f1: 500, q: 0.6, gain: 0.26, attack: 0.004 }); S.thump(t, { f0: 150, f1: 70, dur: 0.1, gain: 0.2 }); },
  swpToss(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.05, { dur: 0.2, f0: 500, fp: 1500, f1: 900, q: 1, gain: 0.08, peak: 0.4 }); },
  swpLand(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.05, { dur: 0.02, f: 1300 + 300 * Math.random(), q: 1.6, gain: 0.12 }); S.noise(t, 0.3, { filter: 'highpass', f0: 3400, f1: 2400, gain: 0.05, attack: 0.01 }); },
  swpDunk(S, t) { S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.26 }); S.noise(t, 0.36, { filter: 'lowpass', f0: 900, f1: 300, q: 1, gain: 0.22, attack: 0.01 }); for (let i = 0; i < 5; i++) S.drop(t + 0.14 + i * 0.07, 500 + 300 * Math.random(), 0.06); },
  swpSlosh(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 500, f1: 1500, q: 0.7, gain: 0.28, attack: 0.12 }); },
  swpSplash(S, t) { S.noise(t, 0.36, { filter: 'lowpass', f0: 3200, f1: 600, q: 0.6, gain: 0.32, attack: 0.004 }); S.thump(t, { f0: 170, f1: 70, dur: 0.12, gain: 0.24 }); for (let i = 0; i < 6; i++) S.drop(t + 0.1 + i * 0.06, 700 + 500 * Math.random(), 0.05); },
  swpPant(S, t) { for (let i = 0; i < 2; i++) S.noise(t + i * 0.34, 0.2, { filter: 'bandpass', f0: 900, f1: 600, q: 1.5, gain: 0.07, attack: 0.07 }); },
  swpCatch(S, t) { S.fire(t, { dur: 0.7, f0: 200, fp: 1200, f1: 300, gain: 0.26, attack: 0.05, hold: 0.1 }); },
  swpRoar(S, t) { S.fire(t, { dur: 1.2, f0: 240, fp: 1500, f1: 600, gain: 0.3, attack: 0.2, hold: 0.5 }); },
  swpWhoomp(S, t) { S.thump(t, { f0: 120, f1: 30, dur: 0.4, gain: 0.6 }); S.burst(t, { dur: 0.05, f: 620, q: 0.7, gain: 0.34 }); S.fire(t, { dur: 1.7, f0: 220, fp: 2200, f1: 200, gain: 0.46, attack: 0.06, hold: 0.7 }); },
  swpBurn(S, t) { S.fire(t, { dur: 0.6, f0: 400, fp: 2000, f1: 260, gain: 0.34, attack: 0.01, hold: 0.08 }); S.thump(t, { f0: 130, f1: 44, dur: 0.2, gain: 0.36 }); },
  swpPuffOut(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1600, f1: 900, q: 1, gain: 0.14, attack: 0.02 }); S.noise(t + 0.14, 0.4, { filter: 'highpass', f0: 4200, f1: 2200, gain: 0.07, attack: 0.01 }); },
});
clbIcons(A => { A.swpHeap = { pal: { a: '#fff2b8', b: '#ffc450', c: '#f07818', d: '#7a727c', e: '#463f4a' }, rows: ['...b...', '..bac..', '...c...', '..dbd..', '.dbddc.', '.ddcdde', 'ebdebde'] }; });
