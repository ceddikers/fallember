'use strict';
// THE HUSH OWL'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: hushowl-moves.js; body: hushowl.js).
//
// Its signature is silence, feathers and amber light. The light of its eyes lies across the stage on whoever it is watching.
// Feathers come off it when it's struck, when it strikes and when it's gone: each one a whole small feather that rocks as it
// falls. Its blows are soft things that hit hard: a clap of air, a three-toed foot, and one long drop out of a quiet sky.

const HO_AMB = ['#fff6c8', '#ffd048', '#f08a14', '#8a3804'], HO_FT = [['#0b0807', '#1e1511', '#37281f', '#b08c60'], ['#100b09', '#2b1e17', '#4a3628', '#d6c6a2'], ['#030204', '#08060a', '#14101a', '#5d4938']];
const HO_AIR = ['#f4ecd8', '#c2b296', '#7a6850'];

// feathers shaken loose: thrown out, then rocking down to the floor, where they lie a moment. ring: thrown out all round, flat
function hoFluff(o) { return Fx.kind('hoFluff', Object.assign({ n: 5, sp: 70, dir: 1, life: 2.1, seed: Math.floor((o.t0 * 53 + o.x) % 97), black: 0 }, o)); }
FX_KINDS.hoFluff = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = k => hash2(i, k, e.seed), a = e.ring ? (i + h(1) * 0.7) / e.n * TAU : -Math.PI / 2 + (h(1) - 0.5) * 2.4 + e.dir * 0.5, v = e.sp * (0.45 + 0.75 * h(2)), d = 1 - Math.exp(-dt * 4.2), T = Math.max(0, dt - 0.1);
    const fall = (9 + 7 * h(3)) * T + 10 * T * T, ro = Math.sin(dt * (3 + 2 * h(4)) + h(5) * 6), x = e.x + Math.cos(a) * v * d * 0.42 + ro * 5 * Math.min(1, dt * 1.6), y0 = e.y + Math.sin(a) * v * d * (e.ring ? 0.16 : 0.36) + fall, fy = (e.fy || e.y + 30) + (h(6) - 0.5) * 12, down = y0 >= fy, y = Math.min(y0, fy);
    const al = u > 0.82 ? (1 - u) / 0.18 : 1, ang = down ? (h(7) < 0.5 ? 8 : 172) : 90 + ro * 62 + (1 - d) * 200 * (h(8) - 0.5), L = 5 + 4 * h(9);
    A1FX.shard(q, x - Math.cos(ang * D2R) * L / 2, y - Math.sin(ang * D2R) * L / 2, ang, L, 3.2, HO_FT[e.black && h(10) < e.black ? 2 : h(11) < 0.5 ? 0 : 1], al);
  }
};
// the light of its eyes: rays through the mist to whoever it is watching, and a pool of it round their feet
const hoPool = (q, x, y, r, k, t) => { for (let j = -5; j <= 5; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = Math.hypot(i / r, j / 5.4); if (d > 1) continue; const X = Math.round(x) + i, Y = Math.round(y) + j, rim = d > 0.86; if (!rim && ((X + Y * 2) & 3) / 4 + 0.15 > (1 - d * 0.75) * k) continue; A1FX.px(q, X, Y, rim ? HO_AMB[2] : HO_AMB[1], rim ? 0.55 * k : 0.3 * k + 0.1); } };
FX_KINDS.hoBeam = (q, e, u, dt, t) => {
  const v = e.v, F = View.F, U = v.u; if (!F || !v.p || View.vis.indexOf(v) < 0) return;
  const w = !U.down && U.watch && !U.watch.down && !U.hoDazed ? View.of(U.watch) : null, st = clamp(t - (e.lt == null ? t : e.lt), 0, 0.1); e.lt = t;
  if (w) { const X = w.x, Y = w.y; if (e.tx == null) { e.tx = X; e.ty = Y; } const k = 1 - Math.exp(-st * 9); e.tx += (X - e.tx) * k; e.ty += (Y - e.ty) * k; }
  const turning = t - (v.hoTurn || -9), see = Math.cos(v.p.hy * D2R) > 0.1 ? 1 : 0, want = w && see && !(turning >= 0 && turning < 0.75) ? clamp(v.p.glow * 1.3 + 0.35, 0, 1.6) * (1 - v.p.lid) : 0; e.k = (e.k || 0) + (want - (e.k || 0)) * (1 - Math.exp(-st * (want > e.k ? 7 : 16))); if (e.k < 0.08 || e.tx == null) return;
  const G = hoRig(v.p), s = v.flip ? -1 : 1, x0 = v.x + s * G.eyes.x, y0 = v.y + v.lift + G.eyes.y, x1 = e.tx, y1 = e.ty - 16, k = clamp(e.k, 0, 1.4);
  // (light stays smooth, as the stage's own lights are: one soft cone, a brighter one inside it, a slow mist drifting through)
  for (const [w, al, c] of [[25, 0.1, '255,160,60'], [15, 0.1, '255,200,110']]) {
    const g = q.createLinearGradient(x0, 0, x1, 0), m = i => al * k * (0.7 + 0.3 * Math.sin(t * 1.1 + i * 2.1 + w)); g.addColorStop(0, `rgba(${c},${(al * 1.5 * k).toFixed(3)})`); for (const i of [1, 2, 3, 4]) g.addColorStop(i / 5, `rgba(${c},${m(i).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(al * 0.55 * k).toFixed(3)})`);
    q.globalAlpha = 1; q.fillStyle = g; q.beginPath(); q.moveTo(x0, y0 - 3); q.lineTo(x1, y1 - w); q.ellipse(x1, y1, w * 0.5, w, 0, -Math.PI / 2, Math.PI / 2, x1 < x0); q.lineTo(x0, y0 + 3); q.fill();
  }
  hoPool(q, e.tx, e.ty + 1, 15 + 1.5 * Math.sin(t * 2.2), clamp(0.45 * k, 0, 0.8), t);
};
// where its foot went: a tapering sweep through the points P [x, y], oldest first
FX_KINDS.hoTrail = (q, e, u) => {
  const n = e.P.length, from = Math.floor(n * clamp(u * 1.3 - 0.25, 0, 1)); if (n - from < 2) return;
  const A = [], B = [], C = []; for (let i = from; i < n; i++) { const p = e.P[i], o = e.P[Math.min(n - 1, i + 1)], l = e.P[Math.max(0, i - 1)], dx = o[0] - l[0], dy = o[1] - l[1], L = Math.hypot(dx, dy) || 1, w = e.w * (i - from) / (n - from) * (1 - 0.5 * u); A.push([p[0] - dy / L * w, p[1] + dx / L * w]); B.unshift([p[0] + dy / L * w, p[1] - dx / L * w]); C.push([p[0] - dy / L * w * 0.3, p[1] + dx / L * w * 0.3]); }
  const a = 1 - u; A1FX.poly(q, A.concat(B), HO_AIR[2], 0.25 + 0.35 * a); A1FX.poly(q, C.concat(B), HO_AIR[1], 0.75 * a); for (let i = 1; i < C.length; i++) A1FX.ln(q, B[B.length - i][0], B[B.length - i][1], B[B.length - i - 1][0], B[B.length - i - 1][1], HO_AIR[0], a);
};
// a three-toed foot, printed on whoever it landed on: the toes strike outward one after the other
FX_KINDS.hoPrint = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.09, 0, 1)), a = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55, S = e.size || 1;
  for (const [i, d, L] of [[0, -48, 15], [1, 0, 19], [2, 48, 15], [3, 180, 9]]) { const an = e.an + d, r0 = 3 * S + 10 * S * u; A1FX.shard(q, e.x + Math.cos(an * D2R) * r0, e.y + Math.sin(an * D2R) * r0, an, L * S * go * (1 - 0.4 * u), 5.5 * S * (1 - u * 0.6), ['#1a120c', HO_AIR[2], HO_AIR[1], HO_AIR[0]], a * (0.8 + 0.2 * (i & 1))); }
};
// three claws drawn across them in one kick
FX_KINDS.hoRake = (q, e, u, dt) => {
  for (let i = 0; i < 3; i++) {
    const k = clamp((dt - i * 0.018) / 0.1, 0, 1), eat = clamp((dt - 0.12 - i * 0.02) / (e.life - 0.16), 0, 1); if (k <= 0 || eat >= 1) continue;
    const N = 12, P = [], Q = [], at = f => { const b = (f - 0.5) * 1.5; return [e.x + e.dir * (f * 44 - 24) + (i - 1) * 2, e.y + (i - 1) * 8 + 11 * b - e.dir * 0 - 9 * Math.cos(b * 1.6)]; };
    for (let j = 0; j <= N; j++) { const f = lerp(eat * k, k, j / N), [x, y] = at(f), w = 2.4 * Math.sin(Math.PI * clamp(j / N, 0.03, 0.97)) * (1 - eat * 0.6); P.push([x, y - w]); Q.unshift([x, y + w * 0.7]); }
    A1FX.poly(q, P.map(([x, y]) => [x, y - 1]).concat(Q.map(([x, y]) => [x, y + 1])), '#2a1408', 0.8); A1FX.poly(q, P.concat(Q), '#fff6e0'); A1FX.poly(q, P.slice(4).concat(Q.slice(0, 5)), '#ffe2a0');
  }
};
// the clap: the air it shuts out, in a flat ring of soft torn arcs, with a black heart that closes to nothing
FX_KINDS.hoClap = (q, e, u, dt) => {
  const r = lerp(10, e.r, easeOut(u)), T = [HO_AIR[0], HO_AIR[1], HO_AIR[2]];
  for (let i = 0; i < 5; i++) { const a0 = i * 72 + e.seed * 9, w = 7 * (1 - u); A1FX.band(q, e.x, e.y, r * (0.85 + 0.2 * hash2(i, 1, e.seed)), Math.max(1.2, w), a0, a0 + 56 - 16 * u, 0.5, 1, T, u * 0.8, e.seed + i, 1 - u * 0.6); }
  const k = 1 - clamp(dt / 0.16, 0, 1); if (k > 0) for (let i = 0; i < 14; i++) { const a = i / 14 * 360; A1FX.shard(q, e.x + Math.cos(a * D2R) * 34 * k, e.y + Math.sin(a * D2R) * 24 * k, a + 180, 20 * k + 4, 7, HO_FT[2], 1); }
};
// the sound going out of everything: the light with it, one thin ring running out along the floor, and feathers that have
// stopped in the air. All of it lets go at T1
FX_KINDS.hoHush = (q, e, u, dt, t) => {
  const k = smooth(clamp(dt / 0.6, 0, 1)) * (1 - smooth(clamp((t - e.T1) / 0.18, 0, 1))); if (k <= 0.01) return;
  q.globalAlpha = 0.42 * k; q.fillStyle = '#070512'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1;
  const g = dt / 0.7; if (g < 1) { const r = 12 + 330 * easeOut(g); for (let i = 0; i < 150; i++) { const a = i / 150 * TAU; if (hash2(i >> 2, 1, 9) < g * 0.8) continue; A1FX.px(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.24, HO_AIR[1], 1 - g * 0.6); } }
};
FX_KINDS.hoHung = (q, e, u, dt, t) => {          // (the feathers: drifting, stopped, and then they all drop at once)
  for (let i = 0; i < 16; i++) {
    const h = j => hash2(i, j, e.seed), stop = Math.min(dt, 0.5), go = Math.max(0, t - e.T1), x = e.x + (h(1) - 0.5) * 330 + Math.sin(stop * 5 + h(2) * 6) * 6, y = e.y - 18 - h(3) * 112 + stop * 14 + 260 * go * go, fy = e.y + (h(4) - 0.5) * 34, a = smooth(clamp((dt - h(5) * 0.4) / 0.3, 0, 1)) * (1 - clamp((go - 0.75) / 0.5, 0, 1)), ang = 90 + Math.sin(h(6) * 6 + stop * 4 + Math.min(go, 0.4) * 9) * 70;
    if (a > 0) A1FX.shard(q, x, Math.min(y, fy), y >= fy ? 6 : ang, 6 + 3 * h(7), 3.2, HO_FT[i % 2], a);
  }
};
// the drop: long lines of air standing straight up over where it fell
FX_KINDS.hoPlunge = (q, e, u) => {
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), x = e.x + (i - 4) * 5.2 + (h(1) - 0.5) * 3, top = e.y - 150 * (0.55 + 0.45 * h(2)), y0 = lerp(top, e.y - 8, clamp(u * 1.5 - 0.15 - 0.2 * h(3), 0, 1)), w = Math.abs(i - 4) < 2 ? 2 : 1; if (y0 < e.y - 10) { A1FX.ln(q, x, y0, x, e.y - 6, HO_AIR[Math.abs(i - 4) < 2 ? 0 : 1], 1 - u, w); A1FX.ln(q, x + w, y0 + 14, x + w, e.y - 6, HO_AIR[2], (1 - u) * 0.8); } }
};
// and what it does to the floor: two feet's worth of broken stone and one low wave of dust and feathers
FX_KINDS.hoLanded = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.14, 0, 1)), a = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
  for (const s of [-1, 1]) for (const d of [-42, 0, 42, 180]) {
    let x = e.x + s * 11, y = e.y; const an = (s > 0 ? d : 180 - d) * D2R, L = (d === 180 ? 9 : d ? 20 : 27) * k;
    for (let j = 0; j < L; j++) { const w = j < L * 0.4 ? 2 : 1; x += Math.cos(an) + (hash2(j, d, 3 + s) - 0.5) * 0.9; y += Math.sin(an) * 0.4 + (hash2(j, d, 8 + s) - 0.5) * 0.7; A1FX.px(q, x, y, '#08060a', a); if (w > 1) A1FX.px(q, x, y + 1, '#08060a', a); A1FX.px(q, x, y - 1, '#b8a8c0', a * 0.6); }
  }
};
// its shadow on the floor, sliding out to whoever it is over: small and faint while it's high, dark just before it falls
FX_KINDS.hoShade = (q, e, u, dt, t) => {
  const v = e.v; if (!v.lift || v.lift > -14) return; const near = smooth(clamp((t - e.T1 + 0.5) / 0.8, 0, 1)), rx = 15 + 13 * near, ry = 4 + 3 * near, a = 0.4 + 0.4 * near;
  for (let y = -Math.ceil(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry)))); if (w > 0) { q.globalAlpha = a; q.fillStyle = '#05030c'; q.fillRect(Math.round(v.x) - w, Math.round(v.y) + y, w * 2, 1); } } q.globalAlpha = 1;
};
for (const k of ['hoBeam', 'hoHush', 'hoLanded', 'hoShade']) FX_FLOOR.add(k);

// a point on it at fight time T of its move: pick(G)
function hoAt(a, T, pick) {
  const p = poseAt(actionKeys(a), HO_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T), P = pick(hoRig(p)), S = View.strikeAt(a), d = View.dirOf(a.actor), fy = lerp(a.actor.y, S.y, p.adv || 0);
  return { x: lerp(a.actor.x, S.x, p.adv || 0) + d * (P.x + (p.px || 0)), y: fy + P.y - (p.jy || 0), fy };
}
ART.hushowl.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 63, play = (n, T, o) => Sfx.play(n, T - t, o);
  const shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; }, light = (x, y, r, t0, life, al = 0.4) => V.lights.push({ x, y, r, col: [255, 190, 90], a: al, t0, life });
  const hit = (b, up = 22) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const trail = (key, T1, len, pick, w = 5) => { if (due(key, T1 - len * 0.35)) { const P = []; for (let i = 0; i <= 12; i++) { const p = hoAt(a, T1 - len + len * i / 12, pick); P.push([p.x, p.y]); } Fx.kind('hoTrail', { P, w, t0: T1 - 0.03, life: 0.26 }); } };
  const pads = (T, x) => { for (const d of [-1, 1]) Fx.dust({ x: x + d * 7, y: av.u.y, dir: d, n: 3, t0: T }); };

  if (id === 'hoCloak' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b);
    if (due('he', T0 + 1.14)) play('hoRustle', T0 + 1.14);
    if (due('op', T0 + 1.36)) { const p = hoAt(a, T0 + 1.5, G => G.chest); play('hoOpen', T0 + 1.36); hoFluff({ x: p.x, y: p.y - 14, fy: p.fy, n: 5, sp: 80, t0: T0 + 1.48, dir: 0 }); light(p.x, p.y - 26, 70, T0 + 1.5, 0.5, 0.3); }
    if (due('sw', L - 0.14)) play('hoSweep', L - 0.14);
    if (c && live(0) && due('sh', L)) { play('hoClap', L); Fx.kind('hoClap', { x: c.x, y: c.y, r: 46, t0: L, life: 0.5, seed: sd(1) }); shake(L, 2.4, 0.18); for (const d of [-1, 1]) Fx.dust({ x: c.x + d * 12, y: c.fy, dir: d, n: 6, t0: L }); }
    if (c && live(0) && due('le', L + 0.44)) { play('hoRustle', L + 0.44); hoFluff({ x: c.x, y: c.y - 2, fy: c.fy + 3, n: 14, sp: 120, black: 0.7, dir, t0: L + 0.44, life: 2.3 }); }
  }
  if (id === 'hoStep') {
    const [b0, b1] = a.blows, c = b0 && hit(b0);
    if (due('le', T0 + 1.04)) play('hoCreak', T0 + 1.04);
    if (b0) { trail('t0', b0.L, 0.16, G => G.A, 5); if (due('s0', b0.L - 0.1)) play('hoSweep', b0.L - 0.1); if (c && live(0) && due('h0', b0.L)) { const p = hoAt(a, b0.L, G => G.A); play('hoFoot', b0.L); Fx.kind('hoPrint', { x: p.x, y: p.y, an: dir > 0 ? 0 : 180, t0: b0.L, life: 0.38 }); shake(b0.L, 1.6); } }
    if (b1) { const c1 = hit(b1, 34); trail('t1', b1.L, 0.15, G => G.B, 6); if (due('s1', b1.L - 0.12)) play('hoSweep', b1.L - 0.12); if (c1 && live(1) && due('h1', b1.L)) { play('hoFoot', b1.L, { i: 1 }); Fx.kind('hoPrint', { x: c1.x, y: c1.y, an: 90, size: 1.15, t0: b1.L, life: 0.42 }); for (const d of [-1, 1]) Fx.dust({ x: c1.x + d * 6, y: c1.fy, dir: d, n: 6, t0: b1.L }); hoFluff({ x: c1.x, y: c1.y - 16, fy: c1.fy, n: 5, sp: 70, t0: b1.L }); shake(b1.L, 2.2, 0.16); } }
    const E = a.blows[a.blows.length - 1].L; if (due('ho', E + 0.8)) play('hoGlide', E + 0.8); if (due('la', E + 1.6)) { play('hoPad', E + 1.6); pads(E + 1.6, av.u.x); }
  }
  if (id === 'hoNotYou' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b);
    if (due('st', T0 + 1.18)) { const w = a.actor.watch && V.of(a.actor.watch); play('hoHoot', T0 + 1.18); if (w && a.actor.watch !== a.target) V.lights.push({ follow: w, r: 46, col: [255, 180, 70], a: 0.4, t0: T0 + 1.2, life: 0.9 }); }
    if (due('tu', T0 + 1.48)) play('hoRustle', T0 + 1.48);
    trail('tk', L, 0.16, G => G.B, 6); if (due('sw', L - 0.12)) play('hoSweep', L - 0.12);
    if (c && live(0) && due('ki', L)) { play('hoFoot', L, { i: 1 }); play('hoRake', L); Fx.kind('hoRake', { x: c.x, y: c.y - 2, dir, t0: L, life: 0.34 }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 8, speed: 150, t0: L, tones: ['#fff6e0', '#ffd27a', '#a8641c'] }); hoFluff({ x: c.x, y: c.y - 6, fy: c.fy, dir, n: 4, sp: 90, t0: L }); shake(L, 2.2, 0.15); }
  }
  if (id === 'hoStop' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b), H0 = T0 + HO_HUSH[0], H1 = L - 0.3;
    if (due('co', T0 + 0.1)) play('hoRustle', T0 + 0.1);
    if (due('hu', H0)) { play('hoOut', H0); Fx.kind('hoHush', { x: av.u.x, y: av.u.y, T1: H1, t0: H0, life: H1 - H0 + 0.3 }); Fx.kind('hoShade', { v: av, T1: H1, t0: H0, life: L - H0 }); Fx.kind('hoHung', { x: lerp(av.u.x, c ? c.x : av.u.x, 0.6), y: av.u.y, T1: H1, t0: H0, life: H1 - H0 + 1.3, seed: 7 }); pads(T0 + 0.48, av.u.x); }
    if (due('ba', H1)) play('hoBack', H1);
    if (c && live(0) && due('la', L)) {
      play('hoLand', L); Fx.kind('hoPlunge', { x: c.x, y: c.fy - 4, t0: L - 0.05, life: 0.34, seed: sd(1) }); Fx.kind('hoLanded', { x: c.x, y: c.fy + 2, t0: L, life: 1.5 }); Fx.kind('hoClap', { x: c.x, y: c.fy - 2, r: 74, t0: L + 0.02, life: 0.6, seed: sd(2) });
      Fx.kind('hoPrint', { x: c.x, y: c.fy - 34, an: 90, size: 1.5, t0: L, life: 0.4 }); hoFluff({ x: c.x, y: c.fy - 22, fy: c.fy + 4, ring: true, n: 18, sp: 190, t0: L, life: 2.4 }); for (const d of [-1, 1]) { Fx.dust({ x: c.x + d * 14, y: c.fy, dir: d, n: 9, t0: L }); Fx.dust({ x: c.x + d * 4, y: c.fy + 3, dir: d, n: 6, t0: L + 0.05 }); }
      light(c.x, c.fy - 20, 100, L, 0.3, 0.45); shake(L, 4.4, 0.34);
    }
    if (b.grade === 'clean' && due('dz', L + 0.06)) { const p = hoAt(a, L + 0.1, G => G.eyes); play('hoDazzle', L + 0.06); Fx.star({ x: p.x, y: p.y, t0: L + 0.06, size: 9, life: 0.3 }); Fx.kind('flare', { x: p.x, y: p.y, r: 26, ang: 20, t0: L + 0.06, life: 0.35 }); }
    if (due('ho', L + 0.9)) play('hoGlide', L + 0.9); if (due('dn', L + 1.72)) { play('hoPad', L + 1.72); pads(L + 1.72, av.u.x); }
  }
};
// no sound at all while it hangs there
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act; return a && a.id === 'hoStop' && F.t > a.t0 + HO_HUSH[0] - 0.1 && F.t < a.blows[0].L - 0.3 ? 0 : d0.call(this); }; }

// ---------------------------------------------------------------- what it does between its moves
{
  const on0 = View.on;
  View.on = function (e) {
    const dodge = e.type === 'land' && e.evaded && e.act && e.act.target && e.act.target.kind === 'hushowl' && e.act.actor.side === 'hero', r = on0.call(this, e), v = e.unit && e.unit.kind === 'hushowl' ? this.of(e.unit) : null;
    if (dodge) {          // (it saw that coming: a step to the side under a level head)
      const d = this.of(e.act.target); if (d) { if (e.t - (d.hoDodge || -9) > 0.35) { d.hoDodge = e.t - 0.04; Sfx.play('hoSweep'); hoFluff({ x: d.x - 8, y: d.y - 34, fy: d.u.y, dir: -1, n: 2, sp: 40, t0: e.t }); } d.hit = { t0: -9, amp: 0, dir: 1, fl: 0 }; }
    }
    if (!v) return r;
    if (e.type === 'hoWatch') { if (e.moved) { v.hoHuff = undefined; v.hoTurn = e.t + 0.25; v.hoFrom = v.hoYaw == null ? 38 : v.hoYaw; Sfx.play('hoTurn', 0.25); Sfx.play('hoHoot', 0.95); } }
    if (e.type === 'hoLost') this.num(e.unit, null, 0, e.why === 'dazzled' ? 'DAZZLED' : 'LOST YOU', 'weak', e.t + 0.1);
    if (e.type === 'hoLook') { const w = this.of(e.who); Sfx.play('hoHoot', 0); v.hoDodge = undefined; if (w) this.lights.push({ follow: w, r: 48, col: [255, 180, 70], a: 0.45, t0: e.t, life: 0.8 }); }
    return r;
  };
  // (every blow of its move turned away: it looks off to one side, as if it hadn't been trying)
  const ae0 = View.on;
  View.on = function (e) {
    const r = ae0.call(this, e), a = e.type === 'actEnd' && e.act;
    if (a && a.actor.kind === 'hushowl' && !a.actor.down && a.id !== 'hoStop' && a.blows.length && a.blows.every(b => b.grade === 'clean')) { const v = this.of(a.actor); if (v) v.hoHuff = this.F.t; }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t);
    for (const v of this.vis) if (v && v.u.kind === 'hushowl' && !v.hoBeam) { hoWatch(this.F, v.u); v.hoBeam = Fx.kind('hoBeam', { v, t0: t, life: 1e6 }); }
    return r;
  };
}

// ---------------------------------------------------------------- its entrance and its fall
// Two amber lights open in the mist; then there is an owl round them.
ARRIVE.hushowl = {
  len: 2.1, keys: [[0, 'arHid', 0], [0.35, 'arHid', 0], [0.5, 'arEyes', 0.14, 'out'], [1.3, 'arEyes', 0], [2.1, 'idle', 0.6]],
  at(v, s) { return { dx: 0, dy: 0, alpha: s < 0.8 ? 0 : smooth((s - 0.8) / 0.9) }; },
  cues: [[0.02, (V, v, t) => { const G = hoRig(HO_POSES.arEyes); Fx.kind('hoEyes', { x: v.u.x - G.head.x, y: v.u.y + G.head.y + 2, t0: t, life: 1.55 }); }], [0.36, () => Sfx.play('hoHoot', 0, { low: true })], [0.8, (V, v, t) => { Sfx.play('hoRustle'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 12, y: v.u.y, dir: d, n: 5, t0: t }); }]],
};
FX_KINDS.hoEyes = (q, e, u, dt) => {
  const o = smooth(clamp((dt - 0.35) / 0.16, 0, 1)) * (dt > 0.78 && dt < 0.88 ? 0.1 : 1), a = 1 - smooth(clamp((dt - 1.1) / 0.45, 0, 1)); if (o <= 0.02 || a <= 0) return;
  for (const [dx, w] of [[-1.8, 4.6], [-11, 2.8]]) for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const r = Math.hypot(x / w * 4.2, y / Math.max(0.35, o)); if (r < 4.3) A1FX.px(q, e.x + dx + x, e.y + y, r < 1.7 ? '#0a0504' : r > 3.2 ? HO_AMB[2] : HO_AMB[1], a); }
};
// It folds down inside its own cloak until there is only the cloak, and the wind takes the feathers.
FALL.hushowl = {
  len: 2.5, lie: 0.1, keys: [[0, 'flStop', 0.1, 'out'], [0.28, 'flStop', 0], [0.65, 'flShut', 0.34], [1.2, 'flFold', 0.5, 'in'], [1.6, 'flHeap', 0.38, 'out'], [2.5, 'flHeap', 0]],
  at(v, s) { return { dx: 0, dy: 0, alpha: 1 - smooth(clamp((s - 1.7) / 0.6, 0, 1)) }; },
  cues: [[0.05, (V, v, t) => { Sfx.play('hoHoot', 0, { low: true }); hoFluff({ x: v.u.x, y: v.u.y - 44, fy: v.u.y, n: 8, sp: 90, dir: 0, t0: t }); }], [0.75, () => Sfx.play('hoRustle')], [1.45, (V, v, t) => { Sfx.play('hoPad'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 8, y: v.u.y, dir: d, n: 5, t0: t }); }],
    [1.66, (V, v, t) => { Sfx.play('hoGone'); Fx.kind('hoGone', { x: v.u.x, y: v.u.y, t0: t, life: 2.6, seed: 5 }); }]],
};
FX_KINDS.hoGone = (q, e, u, dt) => {
  for (let i = 0; i < 34; i++) {
    const h = j => hash2(i, j, e.seed), s = dt - h(1) * 0.75; if (s < 0) continue; const x = e.x + (h(2) - 0.5) * 34 + 20 * s + 62 * s * s * (0.6 + 0.6 * h(3)), y = e.y - 3 - h(4) * 15 - (14 + 34 * h(5)) * s * s + Math.sin(s * 5 + h(6) * 6) * 5 * Math.min(1, s * 2), a = 1 - clamp((s - 1) / 0.8, 0, 1);
    if (a > 0) A1FX.shard(q, x, y, 20 + Math.sin(s * 6 + h(7) * 6) * 75, 6 + 4 * h(8), 3.3, HO_FT[i % 2], a);
  }
};

// ---------------------------------------------------------------- sounds: feathers, long scaled feet, two low notes, and nothing
Object.assign(SOUNDS, {
  hoPad(S, t) { S.thump(t, { f0: 110, f1: 52, dur: 0.1, gain: 0.09 }); S.noise(t, 0.07, { filter: 'lowpass', f0: 1100, f1: 400, gain: 0.03, attack: 0.005 }); },
  hoRustle(S, t) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.055, 0.11, { filter: 'bandpass', f0: 2600 + 500 * (i & 1), f1: 1500, gain: 0.045, attack: 0.02 }); },
  hoOpen(S, t) { S.swish(t, { dur: 0.4, f0: 190, fp: 900, f1: 260, q: 0.7, gain: 0.2, peak: 0.6 }); for (let i = 0; i < 6; i++) S.burst(t + 0.08 + i * 0.035, { dur: 0.03, f: 1400 + i * 160, q: 1.4, gain: 0.035 }); },
  hoSweep(S, t) { S.swish(t, { dur: 0.2, f0: 260, fp: 1100, f1: 320, q: 0.8, gain: 0.15, peak: 0.65 }); },
  hoClap(S, t) { S.thump(t, { f0: 150, f1: 40, dur: 0.3, gain: 0.42 }); S.noise(t, 0.18, { filter: 'lowpass', f0: 1800, f1: 260, gain: 0.26, attack: 0.002 }); S.noise(t + 0.08, 0.5, { filter: 'lowpass', f0: 500, f1: 160, gain: 0.07, attack: 0.05 }); },
  hoCreak(S, t) { S.scrape(t, { dur: 0.3, f0: 420, f1: 260, q: 6, gain: 0.05, flutter: 26 }); S.noise(t + 0.1, 0.2, { filter: 'bandpass', f0: 2200, f1: 1300, gain: 0.035, attack: 0.05 }); },
  hoFoot(S, t, o = {}) { S.thump(t, { f0: 170 - 20 * (o.i || 0), f1: 50, dur: 0.2, gain: 0.34 }); S.burst(t, { dur: 0.04, f: 1500, q: 1, gain: 0.16 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 1400, f1: 300, gain: 0.1, attack: 0.002 }); },
  hoRake(S, t) { for (let i = 0; i < 3; i++) S.scrape(t + i * 0.022, { dur: 0.12, f0: 3800 - 300 * i, f1: 1500, q: 3, gain: 0.06, flutter: 60 }); },
  // two low notes, the second longer: far off and right behind you
  hoHoot(S, t, o = {}) { const k = o.low ? 0.8 : 1; for (const [d, f, l] of [[0, 330, 0.16], [0.26, 294, 0.46]]) { S.tone(t + d, l, { type: 'sine', f0: f * k * 0.94, f1: f * k, gain: 0.1, attack: 0.05 }); S.tone(t + d, l, { type: 'triangle', f0: f * k, f1: f * k * 0.97, gain: 0.025, attack: 0.06 }); S.noise(t + d, l, { filter: 'bandpass', f0: 620, f1: 480, gain: 0.02, attack: 0.05 }); } },
  hoTurn(S, t) { for (let i = 0; i < 7; i++) S.burst(t + i * 0.085, { dur: 0.018, f: 900 + 60 * i, q: 5, gain: 0.05 }); },
  hoOut(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 150, f1: 48, gain: 0.12, attack: 0.02 }); },
  hoBack(S, t) { S.swell(t, 0.29, { f0: 160, f1: 2400, gain: 0.2 }); S.tone(t, 0.3, { type: 'sine', f0: 620, f1: 150, gain: 0.06, attack: 0.05 }); },
  hoLand(S, t) { S.thump(t, { f0: 160, f1: 30, dur: 0.5, gain: 0.62 }); S.burst(t, { dur: 0.06, f: 900, q: 0.8, gain: 0.3 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2400, f1: 200, gain: 0.26, attack: 0.002 }); S.debris(t + 0.05, 16, 0.5, 600, 2200, 0.06); S.noise(t + 0.15, 0.8, { filter: 'lowpass', f0: 420, f1: 140, gain: 0.07, attack: 0.1 }); },
  hoDazzle(S, t) { S.ring(t, { f: 1760, dur: 0.8, gain: 0.09, parts: [1, 2.01, 3.02] }); S.tone(t + 0.1, 0.3, { type: 'triangle', f0: 620, f1: 320, gain: 0.07, attack: 0.02 }); },
  hoGlide(S, t) { S.swish(t, { dur: 0.6, f0: 180, fp: 520, f1: 200, q: 0.7, gain: 0.1, peak: 0.35 }); },
  hoGone(S, t) { S.swish(t, { dur: 1.6, f0: 260, fp: 900, f1: 420, q: 0.8, gain: 0.09, peak: 0.5 }); for (let i = 0; i < 9; i++) S.noise(t + i * 0.12, 0.12, { filter: 'bandpass', f0: 2400, f1: 1600, gain: 0.02, attack: 0.03 }); },
});
