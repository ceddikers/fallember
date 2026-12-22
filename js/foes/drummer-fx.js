'use strict';
// THE STORM DRUMMER (plan 66): his effects, sounds, how he is found and how he falls. Body: drummer.js. Rule: drummer-moves.js.
// One glow, the gold-white of lightning. Every bolt comes down from the sky to the one it is for, the beat before it is
// the drum being hit: the drum flashes, a spark jumps off it upward, then the bolt.

const THF = ['#ffffff', '#fff4b0', '#ffd040', '#c8801c'], thfH = (i, j, s) => hash2(i, j, s || 7), thfPx = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };

// a bolt from high above to (x, y): a broken line with two forks, white inside gold. It is there at once, flickers, and goes
function thfPath(e) {
  if (e.P) return e.P; const P = [], top = e.y - (e.h || 330), n = 11; let x = e.x + (thfH(1, 2, e.seed) - 0.5) * 90;
  for (let i = 0; i <= n; i++) { const k = i / n; P.push({ x: lerp(x, e.x, k * k) + (i && i < n ? (thfH(i, 3, e.seed) - 0.5) * 34 * (1 - k * 0.5) : 0), y: lerp(top, e.y, k) }); }
  e.B = [3, 6].map((i0, b) => { const Q = [P[i0]]; for (let j = 1; j < 4; j++) { const q = Q[j - 1]; Q.push({ x: q.x + (b ? 1 : -1) * (8 + 12 * thfH(j, b, e.seed + 2)), y: q.y + 12 + 10 * thfH(j, b + 5, e.seed) }); } return Q; });
  return (e.P = P);
}
function thfLine(q, a, b, w, c) { const n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))); for (let i = 0; i <= n; i++) thfPx(q, lerp(a.x, b.x, i / n) - w / 2, lerp(a.y, b.y, i / n), w, 1, c); }
FX_KINDS.thdBolt = (q, e, u, dt) => {
  const P = thfPath(e), big = e.big ? 1 : 0, on = dt < 0.05 || (dt > 0.08 && dt < 0.14), fade = clamp(1 - (dt - 0.14) / (e.life - 0.14), 0, 1);
  if (dt < 0.14 && !on) return;
  q.globalAlpha = dt < 0.14 ? 1 : fade * 0.8;
  for (let i = 1; i < P.length; i++) { if (dt >= 0.14 && thfH(i, Math.floor(dt * 30), e.seed) < 1 - fade) continue; thfLine(q, P[i - 1], P[i], (dt < 0.14 ? 5 : 3) + big * 2, THF[2]); }
  for (let i = 1; i < P.length; i++) { if (dt >= 0.14 && thfH(i, Math.floor(dt * 30), e.seed + 1) < 1 - fade) continue; thfLine(q, P[i - 1], P[i], dt < 0.14 ? 2 + big : 1, THF[0]); }
  if (dt < 0.2) for (const B of e.B) for (let i = 1; i < B.length; i++) thfLine(q, B[i - 1], B[i], 1, i > 1 ? THF[2] : THF[1]);
  // where it meets the ground: a hard star, then scorch
  if (dt < 0.1) { const r = (16 + big * 10) * (1 - dt / 0.1 * 0.4); for (let a = 0; a < 8; a++) { const A = a * Math.PI / 4, L = a & 1 ? r * 0.55 : r; for (let k = 0; k < L; k++) thfPx(q, e.x + Math.cos(A) * k, e.y - 2 + Math.sin(A) * k * 0.6, k < L * 0.4 ? 2 : 1, k < L * 0.4 ? 2 : 1, k < L * 0.5 ? THF[0] : THF[1]); } }
  q.globalAlpha = 1;
};
// sparks thrown off the place a bolt lands (or off a drum): short gold streaks that fall and die
FX_KINDS.thdSparks = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => thfH(i, j, e.seed), a = (e.an + (H(1) - 0.5) * (e.sp || 170)) * D2R, v = e.v * (0.35 + 0.9 * H(2)), life = 0.2 + 0.45 * H(3); if (dt > life) continue;
    const x = e.x + Math.cos(a) * v * dt, y = Math.min(e.fy == null ? 1e9 : e.fy, e.y + Math.sin(a) * v * dt + 380 * dt * dt), k = dt / life;
    thfPx(q, x, y, 1, 1, THF[Math.min(3, Math.floor(k * 4))]); if (k < 0.5) thfPx(q, x - Math.cos(a) * 2, y - Math.sin(a) * 2, 1, 1, THF[2]);
  }
};
// a drum struck: a thin crooked thread of light from the drum straight up and out of sight
FX_KINDS.thdThread = (q, e, u, dt) => {
  const top = e.y - 300, g = clamp(dt / 0.09, 0, 1), al = 1 - smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)); q.globalAlpha = al; let x = e.x;
  for (let y = e.y - 6; y > lerp(e.y, top, g); y -= 3) { x += (thfH(Math.round(y), 1, e.seed) - 0.5) * 5; thfPx(q, x, y, 1, 3, thfH(Math.round(y), 2, e.seed) < 0.3 ? THF[0] : THF[1]); }
  q.globalAlpha = 1;
};
// the scorch a bolt leaves, and the smoke off it
FX_KINDS.thdScorch = (q, e, u, dt) => {
  const al = 1 - smooth(clamp((u - 0.6) / 0.4, 0, 1)); q.globalAlpha = al * 0.8;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = e.r * (0.5 + 0.6 * thfH(i, 1, e.seed)); thfPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3, 2, 1, '#0c0810'); } thfPx(q, e.x - e.r * 0.5, e.y, e.r, 1, '#0c0810');
  for (let i = 0; i < 5; i++) { const s = (dt * 0.6 + thfH(i, 2, e.seed)) % 1; thfPx(q, e.x + (i - 2) * 3 + Math.sin(s * 6 + i) * 2, e.y - 3 - s * 22, 1, 2, s < 0.3 ? '#8a8296' : '#5c5468'); }
  q.globalAlpha = 1;
};
// the sky going dark for Five Thunders, and each bolt lighting it
FX_KINDS.thdDark = (q, e, u, dt) => { const a = smooth(clamp(dt / 0.8, 0, 1)) * (1 - smooth(clamp((dt - e.life + 0.7) / 0.7, 0, 1))); q.globalAlpha = a * 0.5; thfPx(q, -400, -400, 1800, 1200, '#05040c'); q.globalAlpha = 1; };
FX_KINDS.thdFlash = (q, e, u, dt) => { q.globalAlpha = (1 - u) * (e.a || 0.3); thfPx(q, -400, -400, 1800, 1200, '#fff4c8'); q.globalAlpha = 1; };
// wind off a spin: flat streaks running out toward them
FX_KINDS.thdWind = (q, e, u, dt) => {
  for (let i = 0; i < 16; i++) { const H = j => thfH(i, j, e.seed), s = dt - H(1) * 0.25; if (s < 0) continue; const k = s / 0.5; if (k > 1) continue; const x = e.x + e.d * (20 + 260 * easeOut(k)), y = e.y - 4 - 50 * H(2), L = 10 + 22 * H(3); q.globalAlpha = (1 - k) * 0.8; thfPx(q, x - (e.d > 0 ? L : 0), y, L, 1, H(4) < 0.3 ? THF[1] : '#d8d4e4'); }
  q.globalAlpha = 1;
};
// one gust of it at somebody: it is on them at e.L, and goes by
FX_KINDS.thdGust = (q, e, u, dt) => {
  const X = e.x1 - e.x0, Y = e.y1 - e.y0, sg = X > 0 ? 1 : -1;
  // (2026-12-23) its front: three bows of pressed air, one behind the other, opening as they go. It was only loose dashes
  for (let m = 0; m < 3; m++) {
    const k = dt / e.go - 0.12 * m; if (k <= 0 || k > 1.3) continue; const R = Math.round((8 + 20 * Math.min(1, k)) * (1 - 0.14 * m)), x = e.x0 + X * k, y = e.y0 + Y * Math.min(1, k); q.globalAlpha = Math.min(1, 5 * k) * clamp((1.3 - k) / 0.3, 0, 1) * (1 - 0.22 * m);
    for (let j = -R; j <= R; j++) { const z = j / R, w = Math.round((m ? 2 : 5) * Math.sqrt(1 - z * z)) + 1; if (m && thfH(j >> 1, m, e.seed) < 0.3) continue; thfPx(q, x - sg * z * z * R * 0.95 - (sg > 0 ? w : 0), y + j, w, 1, m === 0 ? (Math.abs(z) < 0.7 ? '#ffffff' : THF[1]) : m === 1 ? THF[1] : '#d8d4e4'); }
  }
  for (let i = 0; i < 34; i++) { const H = j => thfH(i, j, e.seed), k = (dt - H(1) * 0.09) / e.go; if (k <= 0 || k >= 1.35) continue; const w = (H(2) - 0.5) * (14 + 26 * Math.min(1, k)), x = e.x0 + X * k, y = e.y0 + Y * Math.min(1, k) + w, L = 12 + 22 * H(3); q.globalAlpha = Math.min(1, 4 * k) * clamp((1.35 - k) / 0.35, 0, 1) * 0.95; thfPx(q, x - (X > 0 ? L : 0), y, L, H(4) < 0.35 ? 2 : 1, H(5) < 0.4 ? THF[1] : H(5) < 0.7 ? '#ffffff' : '#d8d4e4'); }
  q.globalAlpha = 1;
};
// dust kicked out along the ground
FX_KINDS.thdDust = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) { const H = j => thfH(i, j, e.seed), w = e.n > 1 ? i / (e.n - 1) * 2 - 1 : 0, k = easeOut(u), x = e.x + w * e.r * (0.3 + 1.5 * k), y = e.y - 3 - e.r * (0.3 + 0.8 * H(1)) * k, R = e.r * (0.3 + 0.4 * H(2)) * (1 - u * 0.5), al = 1 - smooth(clamp(u * 1.6 - 0.6, 0, 1)); if (R < 1) continue; q.globalAlpha = al * 0.85;
    for (let yy = -R; yy <= R; yy++) { const hw = Math.sqrt(R * R - yy * yy); thfPx(q, x - hw, y + yy, Math.max(1, Math.round(hw * 2)), 1, yy < -R * 0.3 ? '#8a8296' : yy < R * 0.3 ? '#5c5468' : '#3a3444'); } }
  q.globalAlpha = 1;
};
FX_FLOOR.add('thdScorch');

ART.drummer.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v || !v.thdK) return; const id = a.move.thd, T0 = a.t0, B = a.blows, tv = b => V.of(b.tgt || a.target), live = i => !(a.done && i >= a.bi), play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o);
  const shake = (t0, amp, len = 0.16) => { V.shake = { t0, amp, dir: 0, len }; }, light = (x, y, r, T, A, life) => V.lights.push({ x, y, r, col: [255, 216, 96], a: A, t0: T, life });
  // a drum hit at T: the drum jumps, a thread of light goes up from it
  const beat = (key, T, i, big) => { if (!due(key, T)) return; const d = (v.thdD || [])[i] || { x: v.x, y: v.y - 60 }; v.thdK.hit[i] = T; play(big ? 'thdBoom' : 'thdTap', T, { i }); Fx.kind('thdThread', { x: d.x, y: d.y, seed: i + 3, t0: T, life: 0.3 }); Fx.kind('thdSparks', { x: d.x, y: d.y, n: big ? 10 : 6, an: -90, v: 110, sp: 300, t0: T, life: 0.6, seed: i + 1 }); light(d.x, d.y, big ? 70 : 44, T, 0.35, 0.2); };
  // the bolt it calls, on the one it is for
  const bolt = (b, i, big) => { const h = tv(b), L = b.L; if (!h || !live(i) || !due('b' + i, L)) return; const x = h.u.x, y = h.u.y; play('thdBolt', L, { big });
    Fx.kind('thdBolt', { x, y, big, seed: 5 + i * 3 + Math.round(T0 * 7) % 17, t0: L, life: 0.42 }); Fx.kind('thdSparks', { x, y: y - 6, fy: y, n: big ? 20 : 12, an: -90, v: 200, t0: L, life: 0.7, seed: 9 + i }); Fx.kind('thdScorch', { x, y: y + 1, r: big ? 16 : 11, seed: i, t0: L + 0.1, life: 2.2 });
    Fx.kind('thdFlash', { a: big ? 0.15 : 0.08, t0: L, life: 0.16 }); light(x, y - 30, big ? 150 : 100, L, big ? 0.32 : 0.26, 0.25);          // (2026-12-23: the whole picture went flat yellow at each bolt and nobody could be seen being hit)
     shake(L, big ? 8 : 4, big ? 0.24 : 0.14); };
  const hands = (i) => (i & 1 ? [1, 3] : [3, 1])[0];
  if (id === 'tap') { if (due('tw', T0 + 0.1)) play('thdTwirl', T0 + 0.1); B.forEach((b, i) => { beat('d' + i, b.L - 0.2, i ? 1 : 3); bolt(b, i, false); }); }
  if (id === 'clap' && B[0]) { const L = B[0].L; if (due('br', T0 + 0.5)) play('thdBreath', T0 + 0.5); if (due('hm', T0 + 1.0)) play('thdHum', T0 + 1.0, { d: 0.5 }); beat('d0', L - 0.26, 2, true); beat('d1', L - 0.26, 3, true); bolt(B[0], 0, true); }
  if (id === 'roll') { if (due('tw', T0 + 0.1)) play('thdTwirl', T0 + 0.1); for (let k = 0; k < 6; k++) if (due('r' + k, T0 + 0.55 + k * 0.07)) play('thdTick', T0 + 0.55 + k * 0.07, { i: k }); B.forEach((b, i) => { beat('d' + i, b.L - 0.24, [4, 2, 0][i % 3]); bolt(b, i, false); }); }
  if (id === 'dive' && B[0]) {
    const L = B[0].L, h = tv(B[0]); if (due('cr', T0 + 0.3)) play('thdBreath', T0 + 0.3); if (due('jp', T0 + 0.62)) { play('thdJump', T0 + 0.62); Fx.kind('thdDust', { x: v.x, y: v.u.y, n: 6, r: 10, seed: 3, t0: T0 + 0.62, life: 0.6 }); }
    if (due('fl', L - 0.3)) play('thdWhoosh', L - 0.3);
    if (h && live(0) && due('ld', L)) { const x = h.u.x, y = h.u.y; play('thdLand', L); play('thdBolt', L + 0.02, { big: 1 }); Fx.kind('thdBolt', { x: x + dir * 4, y, big: 1, seed: 21, t0: L, life: 0.42 }); Fx.kind('thdDust', { x, y, n: 9, r: 16, seed: 5, t0: L, life: 0.8 }); Fx.kind('thdSparks', { x, y: y - 8, fy: y, n: 22, an: -90, v: 220, t0: L, life: 0.7, seed: 4 }); Fx.kind('thdScorch', { x, y: y + 1, r: 16, seed: 2, t0: L + 0.1, life: 2.2 }); Fx.kind('thdFlash', { a: 0.13, t0: L, life: 0.16 }); light(x, y - 20, 150, L, 0.32, 0.25); shake(L, 8, 0.24); }
  }
  if (id === 'front' && B[0]) {
    const S = T0 + 1.2; if (due('wd', T0 + 0.3)) play('thdBreath', T0 + 0.3); if (due('sp', T0 + 1.0)) play('thdWhoosh', T0 + 1.0, { big: 1 });
    if (due('ou', S)) { beat('d0', S, 1); beat('d1', S, 3); Fx.kind('thdWind', { x: v.x, y: v.u.y - 10, d: dir, seed: 4, t0: S, life: 1.4 }); Fx.kind('thdDust', { x: v.x + dir * 20, y: v.u.y, n: 8, r: 13, seed: 6, t0: S, life: 0.8 }); }
    B.forEach((b, i) => { const h = tv(b); if (h && live(i) && due('gu' + i, b.L - 0.2)) { Fx.kind('thdGust', { x0: v.x + dir * 14, y0: v.u.y - 28, x1: h.u.x, y1: h.u.y - 22, go: 0.2, seed: i * 5 + 2, t0: b.L - 0.2, life: 0.38 }); if (i) play('thdWhoosh', b.L - 0.2); } if (!h || !live(i) || !due('h' + i, b.L)) return; play('thdZap', b.L, { i }); Fx.kind('thdSparks', { x: h.u.x, y: h.u.y - 22, fy: h.u.y, n: 12, an: dir > 0 ? 0 : 180, v: 150, sp: 120, t0: b.L, life: 0.6, seed: i + 3 }); light(h.u.x, h.u.y - 22, 60, b.L, 0.35, 0.2); shake(b.L, 3, 0.12); });
  }
  if (id === 'ult' && B[0]) {
    const end = B[B.length - 1].L;
    if (due('dk', T0 + 0.6)) { Fx.kind('thdDark', { t0: T0 + 0.6, life: end - T0 + 0.6 }); play('thdRumble', T0 + 0.6, { d: 2.0 }); }
    if (due('ri', T0 + 0.7)) play('thdHum', T0 + 0.7, { d: 1.4, up: 1 }); if (due('op', T0 + 1.5)) { play('thdOpen', T0 + 1.5); shake(T0 + 1.5, 3, 0.5); }
    B.forEach((b, i) => { const big = i === B.length - 1; if (big) { for (let k = 0; k < 5; k++) beat('e' + k, b.L - 0.26, k, true); if (due('ru', b.L - 0.6)) play('thdHum', b.L - 0.6, { d: 0.4, up: 1 }); } else beat('d' + i, b.L - 0.22, [0, 4, 1, 3][i]); bolt(b, i, big); });
    const last = B[B.length - 1], h = tv(last); if (h && live(B.length - 1) && due('x2', last.L)) { for (const dx of [-70, 60]) Fx.kind('thdBolt', { x: h.u.x + dx, y: h.u.y + (dx > 0 ? 6 : -4), seed: 31 + dx, t0: last.L + 0.06, life: 0.4 }); play('thdRumble', last.L + 0.1, { d: 1.6 }); }
  }
};

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (!String(e.type).startsWith('thd')) return r; const u = e.unit, v = u && this.of(u), T = e.t; if (!v) return r;
    const D = v.thdD || [];
    if (e.type === 'thdLit') for (let i = e.was; i < e.n; i++) { const d = D[i]; if (!d) continue; Sfx.play('thdLight', (i - e.was) * 0.08, { i }); Fx.kind('thdSparks', { x: d.x, y: d.y, n: 8, an: -90, v: 90, sp: 360, t0: T, life: 0.5, seed: i }); this.lights.push({ x: d.x, y: d.y, r: 50, col: [255, 216, 96], a: 0.4, t0: T, life: 0.3 }); }
    if (e.type === 'thdOut') { Sfx.play(e.how === 'broke' ? 'thdOutAll' : 'thdOut', 0); for (let i = e.n; i < e.was; i++) { const d = D[i]; if (d) Fx.kind('thdScorch', { x: d.x, y: d.y, r: 3, seed: i, t0: T, life: 0.9 }); } }
    if (e.type === 'thdFull') { Sfx.play('thdHum', 0.1, { d: 0.9, up: 1 }); this.lights.push({ x: v.x, y: v.y - 50, r: 120, col: [255, 216, 96], a: 0.35, t0: T, life: 0.6 }); }
    return r;
  };
}

// HOW HE IS FOUND (3.2 s; he is there already): his back to the road, tapping one drum, slowly. He hears them, looks
// round, turns, and the stick goes up on his shoulder.
ARRIVE.drummer = {
  len: 3.2, there: true, keys: [[0, 'eBack', 0], [0.5, 'eTap', 0.12, 'in'], [0.8, 'eBack', 0.3], [1.3, 'eTap', 0.12, 'in'], [1.7, 'eBack', 0.3], [2.3, 'eLook', 0.4], [2.6, 'eLook', 0], [3.2, 'idle', 0.5]],
  cues: [[0.5, (V, v, t) => { Sfx.play('thdTap', 0, { i: 3, soft: 1 }); if (v.thdK) v.thdK.hit[3] = t; }], [1.3, (V, v, t) => { Sfx.play('thdTap', 0, { i: 3, soft: 1 }); if (v.thdK) v.thdK.hit[3] = t; }], [2.1, () => Sfx.play('thdTwirl', 0)],
    [2.9, (V, v, t) => { Sfx.play('thdRumble', 0, { d: 1.0 }); V.lights.push({ x: v.x, y: v.y - 60, r: 140, col: [255, 216, 96], a: 0.25, t0: t, life: 0.5 }); }]],
};
// HOW HE FALLS (3.0 s): thrown back, down on a knee, then he sits in the dust with his legs out. The ring sinks and goes dark.
FALL.drummer = {
  len: 3.0, lie: 1.2, keys: [[0, 'fHit', 0.12, 'out'], [0.6, 'fHit', 0], [1.4, 'fKnee', 0.7, 'in'], [1.9, 'fKnee', 0], [2.5, 'down', 0.6, 'in'], [3.0, 'down', 0]],
  cues: [[0.02, () => Sfx.play('thdOutAll', 0)], [1.35, (V, v, t) => { Sfx.play('thdLand', 0, { soft: 1 }); Fx.kind('thdDust', { x: v.x, y: v.y, n: 5, r: 9, seed: 2, t0: t, life: 0.6 }); }],
    [2.45, (V, v, t) => { Sfx.play('thdLand', 0); Sfx.play('thdTap', 0.25, { i: 0, soft: 1 }); Fx.kind('thdDust', { x: v.x, y: v.y, n: 8, r: 13, seed: 4, t0: t, life: 0.8 }); V.shake = { t0: t, amp: 3, len: 0.16 }; }]],
};

Object.assign(SOUNDS, {
  // a small drum: the stick's click, the skin, the shell's note (each drum its own)
  thdTap(S, t, o = {}) { const f = [150, 176, 200, 226, 262][o.i || 0], g = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.012, f: 2600, q: 2, gain: 0.3 * g }); S.thump(t, { f0: f * 1.6, f1: f, dur: 0.2, gain: 0.7 * g }); S.tone(t, 0.22, { type: 'triangle', f0: f * 2, f1: f * 1.9, gain: 0.08 * g, attack: 0.002 }); },
  thdBoom(S, t, o = {}) { const f = [150, 176, 200, 226, 262][o.i || 0] * 0.6; S.burst(t, { dur: 0.016, f: 2200, q: 1.6, gain: 0.4 }); S.thump(t, { f0: f * 2, f1: f * 0.7, dur: 0.45, gain: 0.95 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.2, attack: 0.002 }); },
  thdTick(S, t, o = {}) { S.burst(t, { dur: 0.01, f: 2400 + 120 * (o.i || 0), q: 4, gain: 0.16 }); S.thump(t, { f0: 300, f1: 200, dur: 0.05, gain: 0.2 }); },
  thdTwirl(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.09, 0.08, { filter: 'bandpass', f0: 900 + 300 * i, f1: 1800, q: 2, gain: 0.1, attack: 0.03 }); },
  // lightning: the crack right on the hit, then the roll after it
  thdBolt(S, t, o = {}) { const g = o.big ? 1.2 : 0.9; S.burst(t, { dur: 0.02, f: 5200, q: 0.8, gain: 0.6 * g }); S.noise(t, 0.16, { filter: 'highpass', f0: 2400, f1: 900, gain: 0.45 * g, attack: 0.001 }); S.thump(t, { f0: 170, f1: 34, dur: 0.5, gain: 0.85 * g }); S.noise(t + 0.05, 0.7, { filter: 'lowpass', f0: 500, f1: 90, gain: 0.3 * g, attack: 0.03 }); for (let i = 0; i < 4; i++) S.thump(t + 0.14 + i * 0.11, { f0: 80, f1: 36, dur: 0.14, gain: 0.2 * g }); },
  thdZap(S, t, o = {}) { S.noise(t, 0.12, { filter: 'bandpass', f0: 3600, f1: 1800, q: 2, gain: 0.3, attack: 0.002 }); S.tone(t, 0.1, { type: 'sawtooth', f0: 900 + 80 * (o.i || 0), f1: 300, gain: 0.06, attack: 0.002 }); S.thump(t, { f0: 130, f1: 60, dur: 0.12, gain: 0.3 }); },
  thdRumble(S, t, o = {}) { const d = o.d || 1; S.noise(t, d, { filter: 'lowpass', f0: 110, f1: 200, gain: 0.3, attack: d * 0.3 }); for (let i = 0; i < d * 7; i++) S.thump(t + i / 7 + 0.04 * ((i * 3) % 4), { f0: 66 + 9 * (i % 3), f1: 32, dur: 0.14, gain: 0.14 }); },
  thdHum(S, t, o = {}) { const d = o.d || 0.6; for (const m of [1, 1.5, 2]) S.tone(t, d, { type: 'sine', f0: (o.up ? 220 : 330) * m, f1: (o.up ? 440 : 330) * m, gain: 0.05 / m, attack: d * 0.5 }); },
  thdOpen(S, t) { for (let i = 0; i < 5; i++) SOUNDS.thdTap(S, t + i * 0.07, { i, soft: 1 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 2200, q: 1, gain: 0.14, attack: 0.2 }); },
  thdBreath(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 400, f1: 900, q: 0.9, gain: 0.1, attack: 0.25 }); },
  thdJump(S, t) { S.thump(t, { f0: 140, f1: 60, dur: 0.12, gain: 0.4 }); S.noise(t, 0.25, { filter: 'bandpass', f0: 500, f1: 1600, q: 1, gain: 0.16, attack: 0.05 }); },
  thdWhoosh(S, t, o = {}) { S.noise(t, 0.26, { filter: 'bandpass', f0: 300, f1: 1900, q: 0.9, gain: o.big ? 0.34 : 0.26, attack: 0.12 }); },
  thdLand(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.thump(t, { f0: 130, f1: 30, dur: 0.3, gain: 0.8 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1200, f1: 200, gain: 0.25 * g, attack: 0.003 }); },
  thdLight(S, t, o = {}) { const f = [660, 742, 880, 990, 1174][o.i || 0]; S.tone(t, 0.4, { type: 'sine', f0: f, f1: f, gain: 0.09, attack: 0.004 }); S.tone(t, 0.3, { type: 'triangle', f0: f * 2, f1: f * 2, gain: 0.03, attack: 0.004 }); S.burst(t, { dur: 0.01, f: 4000, q: 3, gain: 0.1 }); },
  thdOut(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 700, f1: 260, gain: 0.09, attack: 0.004 }); S.noise(t, 0.2, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.08, attack: 0.01 }); },
  thdOutAll(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.06, 0.35, { type: 'sine', f0: 1100 - 130 * i, f1: 300, gain: 0.07, attack: 0.004 }); S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.5 }); },
});
if (typeof thdIcons === 'function') thdIcons();
