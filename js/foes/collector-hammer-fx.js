'use strict';
// THE COLLECTOR WITH THE METEOR HAMMER: effects, camera, sounds, words (plan 45, 3.2; step 17). His moves and the rule:
// collector-moves.js. Where the weight is, the rope, who gets dragged: collector-hammer.js.
//
// Its colour is the blue of its tassel. Iron going home throws open a flower of blue silk round a disc of air it pushed through
// (chBloom); the weight smears the air behind it (chWake); rope snapping tight shakes its dust off (chShake). In Every Knot the
// silk stays: each shot leaves a loop of ribbon hanging round the party (chLoop), and the pull draws all of them shut and tears
// them up (chTear).
const chPut = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// a band of silk through points { x, y }, w wide, turning over as it goes: tw(i, n) how far, 1 its face .. -1 its back
function chSilk(q, P, w, R, tw, gone = 0, seed = 1) {
  const n = P.length; for (let i = 0; i < n - 1; i++) {
    const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 0.01) continue; const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, T = tw(i, n), h = w * (a.w == null ? 1 : a.w) * (0.2 + 0.8 * Math.abs(T)) / 2, st = Math.ceil(d * 1.4);
    for (let k = 0; k < st; k++) for (let m = -h; m <= h; m += 0.7) { const x = Math.round(lerp(a.x, b.x, k / st) + nx * m), y = Math.round(lerp(a.y, b.y, k / st) + ny * m), g = m / Math.max(0.6, h) * Math.sign(T || 1); if (gone > 0 && hash2(x, y, seed) < gone) continue; q.fillStyle = R[T > 0 ? (g < -0.6 ? 3 : g < 0.4 ? 2 : 1) : (g < 0.4 ? 1 : 0)]; q.fillRect(x, y, 1, 1); }
  }
}
// iron into somebody: a disc of air punched out the far side, and silk petals thrown open round it
FX_KINDS.chBloom = (q, e, u) => {
  const go = easeOut(clamp(u / 0.4, 0, 1)), die = clamp((u - 0.4) / 0.6, 0, 1), R = CQ_R.blue, n = e.n || 7;
  if (u < 0.55) { const k = u / 0.55, rx = e.r * 0.3 * (0.4 + 0.9 * k), ry = e.r * (0.35 + 0.9 * easeOut(k)), x0 = e.x + e.dir * e.r * 0.5 * k, th = e.r * 0.28 * (1 - k); for (let a = 0; a < TAU; a += 0.9 / ry) for (let m = 0; m < Math.max(0.8, th); m += 0.8) chPut(q, x0 + Math.cos(a) * (rx - m * 0.5), e.y + Math.sin(a) * (ry - m), m < th * 0.4 ? CQ_STEEL[0] : CQ_STEEL[1 + (k > 0.5 ? 1 : 0)]); }
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), an = (i + 0.5 * z(1)) / n * TAU + 0.3, L = e.r * (0.9 + 0.7 * z(2)) * go, cu = (z(3) < 0.5 ? -1 : 1) * (1.1 + 1.2 * die), P = [], d = e.r * 0.2 + e.r * 0.75 * go * die;
    for (let j = 0; j <= 12; j++) { const g = j / 12, a = an + cu * g * g, r = d + L * g; P.push({ x: e.x + e.dir * 3 * go + Math.cos(a) * r * 0.82, y: e.y + Math.sin(a) * r + 22 * die * die * (0.5 + g), w: Math.sin((0.12 + 0.88 * g) * Math.PI) }); }
    chSilk(q, P, e.r * 0.3 * (1 - 0.5 * die), R, (j, m) => Math.cos(j / m * 3.4 + i + u * 3), Math.max(0, die * 1.5 - 0.5), e.seed + i);
  }
};
// the air behind the weight as it goes: e.at(T) where it is. Only where it is moving fast; e.near which half of its way to draw
FX_KINDS.chWake = (q, e, u, dt) => {
  const now = e.t0 + dt, tail = e.tail || 0.1, n = 24; let A = e.at(Math.min(now, e.T1)), s = 0;
  for (let k = 1; k <= n; k++) {
    const T = now - tail * k / n; if (T < e.t0) break; if (T > e.T1) continue; const B = e.at(T), d = Math.hypot(A.x - B.x, A.y - B.y);
    if (d > 0.8 && !A.lie) {
      const m = Math.ceil(d), nx = -(A.y - B.y) / d, ny = (A.x - B.x) / d; for (let j = 0; j < m; j++, s += d / m) {
        const f = (k - 1 + j / m) / n; if (s < 5 || !!B.f !== !!e.near) continue; const h = 6 * Math.pow(1 - f, 0.7), x = lerp(A.x, B.x, j / m), y = lerp(A.y, B.y, j / m), edge = f < 0.3 ? CQ_STEEL[1] : f < 0.6 ? CQ_R.blue[3] : CQ_R.blue[2];
        for (let w = -h; w <= h; w += 0.8) { const g = w / Math.max(0.6, h), X = Math.round(x + nx * w), Y = Math.round(y + ny * w); if (g < -0.62) { chPut(q, X, Y, edge); continue; } if (g > 0.5 * (1 - f) || hash2(X >> 2, Y, e.seed) < f * 0.9) continue; chPut(q, X, Y, g < -0.2 ? CQ_R.blue[f < 0.5 ? 2 : 1] : CQ_STEEL[f < 0.4 ? 4 : 5]); }
      }
    }
    A = B;
  }
};
FX_KINDS.chWakeB = FX_KINDS.chWake; FX_FLOOR.add('chWakeB');
// the rope pulled tight all at once: dust jumps off it the whole way along, and a bright tremble runs down it
FX_KINDS.chShake = (q, e, u) => {
  const P = e.v.chS && e.v.chS.P2; if (!e.P && P) e.P = P.map(p => ({ x: p.x, y: p.y })); const L = e.P; if (!L) return; const n = L.length - 1;
  if (u < 0.5) for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const g = (i + j / 6) / n, w = Math.sin(g * Math.PI * 6 - u * 40) * 3.4 * (1 - u * 2) * Math.sin(g * Math.PI); if (Math.abs(g - u * 2) < 0.22) chPut(q, lerp(L[i].x, L[i + 1].x, j / 6), lerp(L[i].y, L[i + 1].y, j / 6) + w, CQ_STEEL[Math.abs(g - u * 2) < 0.1 ? 0 : 1]); }
  for (let i = 0; i < 46; i++) { const z = j => hash2(i, j, e.seed), g = z(1), k = g * n, a = L[Math.floor(k)], b = L[Math.min(n, Math.floor(k) + 1)], s = z(2) < 0.5 ? -1 : 1, x = lerp(a.x, b.x, k % 1) + (z(3) - 0.5) * 10 * u, y = lerp(a.y, b.y, k % 1) + s * (3 + 9 * z(4)) * easeOut(u) + 16 * u * u, r = (1 + 2.2 * z(5)) * (1 - u); if (u > 0.5 + 0.5 * z(6)) continue; chPut(q, x - r / 2, y - r / 2, CQ_AIR[z(7) < 0.4 ? 0 : 1 + (u > 0.4 ? 1 : 0)], Math.max(1, Math.round(r)), Math.max(1, Math.round(r))); }
};
// a hoop of ribbon left hanging round them: e.at(g) its way round (0..1), unrolled behind the weight over e.run seconds. e.k(T):
// how far the knot has been pulled shut, e.c: round what. With no knot to come (e.gone) it drops to the ground
FX_KINDS.chLoop = (q, e, u, dt) => {
  const T = e.t0 + dt, k = e.k(T), C = e.c, N = 84, go = easeOut(clamp(dt / e.run, 0, 1)) * 1.06, drop = e.gone ? clamp((dt - 0.5) / 0.7, 0, 1) : 0, out = [];
  for (let i = 0; i <= N; i++) {
    const g = i / N * 1.06; if (g > go) break; const p = e.at(g), age = Math.min(1, dt - e.run * g), b = (1.2 + 1.8 * age) * Math.sin(i * 0.32 - T * 4.2 + e.seed) * (1 - k), x = p.x, y = p.y + b + 4 * age + 30 * drop * drop;
    const tight = { x: C.x + (x - C.x) * 0.36, y: C.y + (y - C.y) * 0.46 }; out.push({ x: lerp(x, tight.x, k), y: lerp(y, tight.y, k), f: p.f, w: Math.min(1, i / 4 + 0.2) * (g > go - 0.1 && go < 1.05 ? 0.6 : 1) });
  }
  let i = 0; while (i < out.length - 1) { let j = i; while (j < out.length - 1 && out[j].f === out[i].f) j++; const A = i; if (!!out[i].f === !!e.near) chSilk(q, out.slice(i, j + 1), 6 * (1 - 0.25 * k), CQ_R.blue, m => Math.sin((A + m) * 0.16 + e.seed * 2 + T * 1.1) + 0.25, drop * 1.2 - 0.2, 5); i = Math.max(j, i + 1); }
};
FX_KINDS.chLoopB = FX_KINDS.chLoop; FX_FLOOR.add('chLoopB');
// the end of it in his hands: hanging slack across to them, lifting as he takes hold, dead straight when he pulls
FX_KINDS.chLead = (q, e, u, dt) => {
  const T = e.t0 + dt, A = e.a(T), k = e.k(T), g = easeOut(clamp(dt / 0.4, 0, 1)), B = { x: lerp(e.c.x - e.dir * e.w, e.c.x - e.dir * e.w * 0.4, k), y: e.c.y + 5 }, sag = 52 * (1 - smooth(clamp((T - e.L + 0.95) / 0.55, 0, 1))) + 3 * (1 - k), P = [], n = 40;
  for (let i = 0; i <= n * g; i++) { const f = i / n, y = lerp(B.y, A.y, f) + 4 * sag * f * (1 - f) + 2 * (1 - k) * Math.sin(i * 0.5 - T * 5) * Math.sin(f * Math.PI) + (k > 0 ? 2.4 * Math.sin(f * 19 - T * 90) * Math.sin(f * Math.PI) * (1 - k) : 0); P.push({ x: lerp(B.x, A.x, f), y: Math.min(y, e.gy + 3), w: 1 }); }
  if (P.length > 1) chSilk(q, P, 5 - 1.5 * k, CQ_R.blue, m => Math.sin(m * 0.42 + T * (1 - k)) + 0.2);
  if (k > 0.1) for (let i = 0; i < P.length - 1; i++) if (Math.abs(i / n - (1 - k)) < 0.2) chPut(q, P[i].x, P[i].y, CQ_STEEL[0], 4, 1);
};
// the knot pulled tight and torn: every loop of it flung open like a bow coming undone, then rags of silk coming down
FX_KINDS.chTear = (q, e, u, dt) => {
  const R = CQ_R.blue, go = easeOut(clamp(dt / 0.26, 0, 1)), die = clamp((dt - 0.2) / 0.34, 0, 1);
  if (dt < 0.2) { const k = dt / 0.2; for (let i = 0; i < 18; i++) { const a = (i + 0.4 * hash2(i, 1, e.seed)) / 18 * TAU, l = 30 + 74 * hash2(i, 2, e.seed); for (let j = 14 + 50 * k; j < 14 + 50 * k + l * (1 - k); j++) chPut(q, e.x + Math.cos(a) * j, e.y + Math.sin(a) * j * 0.7, CQ_STEEL[0], 1, i % 3 ? 1 : 2); } }
  if (die < 1) for (let i = 0; i < 9; i++) {          // (its loops: out, round and back to the middle)
    const z = j => hash2(i, j, e.seed), an = (i + 0.5 * z(3)) / 9 * TAU, L = (54 + 46 * z(4)) * go, w = 0.34 + 0.2 * z(5), P = []; for (let j = 0; j <= 22; j++) { const g = j / 22, s = Math.sin(g * Math.PI), a = an + (g - 0.5) * 2 * w * (1 + 0.8 * die); P.push({ x: e.x + Math.cos(a) * L * Math.pow(s, 0.7), y: e.y + Math.sin(a) * L * 0.72 * Math.pow(s, 0.7) + 14 * die * s }); }
    chSilk(q, P, 8 * (1 - 0.5 * die), R, (j, m) => Math.cos(j / m * 5 + i + dt * 4), Math.max(0, die * 1.3 - 0.3), e.seed + i);
  }
  for (let i = 0; i < 34; i++) {          // (the rags)
    const z = j => hash2(i, j, e.seed + 9), s = dt - 0.14; if (s < 0 || s > 1.5 + 0.7 * z(1)) continue; const a = z(2) * TAU, v = 70 + 120 * z(3), f = (1 - Math.exp(-3.2 * s)) / 3.2, x = e.x + Math.cos(a) * v * f + 7 * Math.sin(s * 4 + i), y = Math.min(e.fy + 6 * (z(4) - 0.3), e.y + Math.sin(a) * v * 0.7 * f - 22 * f + 34 * s * s), L = 5 + 7 * z(5), an = s * (3 + 4 * z(6)) * (i % 2 ? 1 : -1) + i, P = []; for (let j = 0; j <= 4; j++) P.push({ x: x + Math.cos(an) * L * (j / 4 - 0.5), y: y + Math.sin(an) * L * 0.5 * (j / 4 - 0.5) + 1.6 * Math.sin(j * 1.6 + s * 8) });
    chSilk(q, P, 3 + 2 * z(7), R, () => Math.cos(s * 6 + i), clamp((s - 1.1 - 0.5 * z(1)) / 0.4, 0, 1), i);
  }
};

// ---------------------------------------------------------------- the moves
function cqHammerFx(V, a, t, due, dir, v) {
  const Y = a.cqYank, T0 = a.t0, S0 = Y ? Y.t0 : T0; if (a.cqPick && t < a.cqPick.t0 + CQ_PICK - 0.02) return;
  const B = chBlows(a), R = a.done && a.bi < a.blows.length ? B.filter(b => b.i < a.bi) : B, E = R[R.length - 1] || B[0], gy = a.actor.y, sd = k => Math.floor(T0 * 37 + k * 17) & 127, live = b => !(a.done && b.i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), ball = T => chBall(a, cqClock(a, T)), tg = b => b.tgt || a.target;
  const light = (x, y, r, t0, life, al = 0.35) => V.lights.push({ x, y, r, col: [214, 226, 255], a: al, t0, life }), shake = (t0, amp, len = 0.14, down) => { V.shake = { t0, amp, dir, len, down }; };
  const hit = (u, up = 27, T = null) => { const w = V.of(u); if (w && T != null && a.id === 'cqWrap') { const D = chDrag(a, T); return { x: D.x, y: D.y - D.up - up, fy: D.y }; }          // (T: where they will be as it lands, not a frame before)
    const o = chHeroAt(w, View.F.t); return o ? { x: o.x, y: o.y - o.up - up, fy: o.y } : { x: w.x, y: u.y - up, fy: u.y }; };
  const wake = (k, t0, T1, tail) => { if (due('wk' + k, t0)) for (const near of [false, true]) Fx.kind(near ? 'chWake' : 'chWakeB', { at: ball, t0, T1, tail, near, life: T1 - t0 + (tail || 0.1) + 0.02, seed: sd(k.length) }); };
  const bloom = (c, L, r, n) => Fx.kind('chBloom', { x: c.x, y: c.y, r, n, dir, t0: L, life: 0.5, seed: sd(L * 10) }), sparks = (c, L, n, dy = -0.4, dx = dir) => Fx.sparks({ x: c.x, y: c.y, dx, dy, n, speed: 170, t0: L, tones: ['#ffffff', '#cfe0ff', '#4a86e0'] });
  const ring = (x, y, r, t0) => Fx.kind('cqRing', { x, y, r, t0, life: 0.6, seed: sd(r) }), rocks = (x, y, n, sp, t0, d = 0) => Fx.kind('pgRocks', { x, y, n, sp, dir: d, t0, life: 1.3, seed: sd(n + sp) }), taut = (k, T) => { if (due('tt' + k, T)) { Fx.kind('chShake', { v, t0: T, life: 0.5, seed: sd(4) }); play('chTaut', T); } };
  // (the near half of it, over everybody, for as long as it is out)
  if (due('front', S0)) Fx.kind('chFront', { v, t0: S0, life: (T0 - S0) + (B[B.length - 1].L - T0) + a.move.end + 1.2 });
  const laps = (n, pw, t0, t1, k = 1) => { for (let i = 1; i <= n; i++) { const T = t0 + (t1 - t0) * Math.pow(i / n, 1 / pw) - 0.1; if (T > T0 && due('lp' + i, T)) play('chWhirl', T, { n: i * k }); } };
  const bury = (k, u, T) => { if (due('by' + k, T)) { const G = chGround(u, dir); play('chBury', T); rocks(G.x, G.y, 13, 120, T); ring(G.x, G.y, 46, T); Fx.kind('pgCrack', { x: G.x - 6, y: G.y + 1, dir, len: 36, dy: 2, w: 3, n: 3, t0: T, life: 1.7, seed: sd(7), vio: 0 }); shake(T, 3.4, 0.2, true); } };

  if (Y) {
    const L = Y.L, G = chGround(Y, dir); if (due('yr', S0 + 0.24)) play('cqRope', S0 + 0.24); taut('y', L - 0.46); if (due('yh', L - 0.42)) play('chHaul', L - 0.42);
    if (due('yo', L - 0.13)) { play('cqPull', L - 0.2); rocks(G.x, G.y, 11, 110, L - 0.13, -dir); ring(G.x, G.y, 34, L - 0.13); shake(L - 0.13, 2.2, 0.14, true); } wake('yank', L - 0.13, L + 0.34);
    if (Y.tgt && due('yi', L)) { const c = hit(Y.tgt); if (c) { play('chIron', L, { n: 1 }); Fx.kind('chBloom', { x: c.x, y: c.y, r: 25, n: 8, dir: -dir, t0: L, life: 0.5, seed: sd(1) }); sparks(c, L, 11, -0.6, -dir); shake(L, 3, 0.18); light(c.x, c.y, 90, L, 0.25, 0.4); } }
    if (due('yc', L + 0.36)) play('chCatch', L + 0.36);
  }
  if (a.id === 'cqLong') {
    const b = B[0], L = b.L, u = tg(b); laps(4, 1.55, T0 + 0.22, L - 0.27); wake('a', T0 + 0.5, L + 0.13, 0.12);
    if (due('go', L - 0.27)) play('chLet', L - 0.27); if (t > T0 && t < L - 0.27 && due('du' + Math.floor((t - T0) / 0.16), t) && t > T0 + 0.7) { const g = (t - T0) * 9; Fx.dust({ x: v.x + Math.cos(g) * 34, y: gy + 4 * Math.sin(g), dir: Math.cos(g) > 0 ? 1 : -1, n: 2, t0: t }); }
    if (live(b) && due('h', L)) { const c = hit(u); if (c) { play('chIron', L, { n: 2 }); bloom(c, L, 33, 10); sparks(c, L, 16); shake(L, 4.4, 0.24); light(c.x, c.y, 110, L, 0.3, 0.5); } }
    bury('a', u, L + 0.13); taut('a', L + 0.16);
  }
  if (a.id === 'cqWrap') {
    const [A, M] = B, cut = a.done && a.bi < a.blows.length, u = tg(A); laps(2, 1.4, T0 + 0.2, T0 + 1); wake('a', T0 + 0.35, T0 + 1.56, 0.1);
    if (due('go', T0 + 1)) play('chLet', T0 + 1, { n: 1 }); for (let i = 0; i < 3; i++) if (due('wr' + i, T0 + 1.24 + 0.11 * i)) play('chWind', T0 + 1.24 + 0.11 * i, { n: i }); taut('a', T0 + 1.56);
    if (due('ha', A.L - 0.28)) { play('chHaul', A.L - 0.28); Fx.dust({ x: V.of(u).x, y: u.y, dir: -dir, n: 7, t0: A.L - 0.28 }); }
    if (live(A) && due('h0', A.L)) { const c = hit(u, 28, A.L); if (c) { play('cqBoot', A.L, { n: 1 }); Fx.star({ x: c.x - dir * 8, y: c.y, t0: A.L, size: 14, life: 0.15 }); Fx.kind('cqRing', { x: c.x - dir * 4, y: c.y, r: 36, tall: true, t0: A.L, life: 0.42, seed: sd(2) }); sparks({ x: c.x - dir * 6, y: c.y }, A.L, 9); shake(A.L, 3, 0.18); light(c.x, c.y, 80, A.L, 0.22, 0.35); } }
    if (cut) { if (due('rt', A.L + 0.42)) play('chCatch', A.L + 0.42); return; }
    taut('b', M.L - 0.24); if (due('yk', M.L - 0.22)) { play('chHaul', M.L - 0.22, { n: 1 }); play('chUnwind', M.L - 0.24); } wake('b', M.L - 0.24, M.L + 0.4, 0.1);
    if (live(M) && due('h1', M.L)) { const c = hit(u, 27, M.L); if (c) { play('chIron', M.L, { n: 1 }); bloom(c, M.L, 27, 9); sparks(c, M.L, 12, -0.7); shake(M.L, 3.6, 0.2); light(c.x, c.y, 95, M.L, 0.25, 0.42); } }
    if (due('sl', M.L + 0.42)) Fx.dust({ x: V.of(u).x, y: u.y, dir, n: 6, t0: M.L + 0.42 }); if (due('ct', M.L + 0.42)) play('chCatch', M.L + 0.42);
  }
  if (a.id === 'cqSkip') {
    laps(3, 1.5, T0 + 0.2, B[0].L - 0.3); wake('a', T0 + 0.4, E.L + 0.42, 0.1);
    B.forEach((b, i) => {
      if (!live(b) && a.bi <= b.i && a.done) return; const L = b.L, u = tg(b), x = u.x - dir * 24, y = u.y + 1;
      if (due('sw' + i, L - 0.28)) play('cqHeave', L - 0.28, { n: i });
      if (due('g' + i, L - 0.13)) { play('chSkip', L - 0.13, { n: i }); rocks(x, y, 7 + i, 85, L - 0.13, dir); ring(x, y, 28 + 4 * i, L - 0.13); Fx.kind('pgCrack', { x: x - dir * 6, y: y + 1, dir, len: 24, dy: 2, w: 3, n: 2, t0: L - 0.13, life: 1.5, seed: sd(30 + i), vio: 0 }); shake(L - 0.13, 2 + 0.4 * i, 0.12, true); }
      if (due('h' + i, L)) { const c = hit(u, 34); if (c) { play('chIron', L, { n: i }); bloom(c, L, 22 + 2 * i, 7); sparks(c, L, 9, -1.6); shake(L, 2.4 + 0.5 * i, 0.16); light(c.x, c.y, 80, L, 0.22, 0.36); } }
    });
    bury('s', tg(E), E.L + 0.42);
  }
  if (a.id === 'cqKnots') {
    const S = B.filter(b => b.def.part), K = chTight(a), P = chParty(a), C = { x: P.x, y: P.y - 24 }, pull = T => (K && !(a.done && a.bi < a.blows.length) ? Math.pow(clamp((T - K.L + 0.3) / 0.3, 0, 1), 2) : 0); laps(4, 1.2, T0 + 0.2, S[0].L - 0.6, 0.6);
    const cut = a.done && a.bi < a.blows.length, n = cut ? Math.max(1, S.filter(live).length) : S.length;
    S.slice(0, n).forEach((b, i) => {
      const L = b.L, u = tg(b); if (due('wd' + i, L - 0.54)) play('chWind', L - 0.54, { n: i }); if (due('wd2' + i, L - 0.34)) play('chWind', L - 0.34, { n: i + 1 }); wake('s' + i, L - 0.5, L + 0.2, 0.09); if (due('sh' + i, L - 0.17)) play('chLet', L - 0.17, { n: 1 + i });
      if (live(b) && due('h' + i, L)) { const c = hit(u); if (c) { play('chIron', L, { n: i % 3 }); bloom(c, L, 23 + 1.5 * i, 7); sparks(c, L, 9); shake(L, 2.3 + 0.3 * i, 0.15); light(c.x, c.y, 85, L, 0.22, 0.38); } }
      if (due('lo' + i, L)) { play('chSilk', L + 0.04, { n: i }); const gone = !K || cut; for (const near of [false, true]) Fx.kind(near ? 'chLoop' : 'chLoopB', { at: chHoop(a, i, u), t0: L, run: 0.34, near, seed: i * 1.7, c: C, gone, k: pull, life: gone ? 1.3 : K.L - L + 0.02 }); }
    });
    if (cut && !S.every(b => b.grade) || !K) { if (due('ct0', E.L + 0.4)) play('chCatch', E.L + 0.4); return; }
    const last = S[S.length - 1].L, L = K.L; if (due('ld', last + 0.3)) Fx.kind('chLead', { a: T => { const W = cqWhere(a, T); return W.out(W.G.H); }, c: C, w: P.w / 2 + 30, dir, L, gy, k: pull, t0: last + 0.3, life: L - last - 0.28 }); if (due('ct', last + 0.42)) play('chCatch', last + 0.42); if (due('gr', L - 0.6)) play('cqRope', L - 0.6); if (due('gr2', L - 0.36)) play('cqRope', L - 0.36);
    if (due('ci', L - 0.32)) { play('chCinch', L - 0.32); for (const u of View.F.units) if (u.side === 'hero' && !u.down && !u.off) Fx.dust({ x: u.x, y: u.y, dir: Math.sign(P.x - u.x) || 1, n: 6, t0: L - 0.28 }); }
    if (due('te', L)) { play('chTear', L); Fx.kind('chTear', { x: C.x, y: C.y, fy: P.y + 6, t0: L, life: 2.4, seed: sd(40) }); ring(P.x, P.y, 96, L); sparks(C, L, 24, -0.7); shake(L, 7, 0.4); light(C.x, C.y, 150, L, 0.35, 0.3); }
    if (due('dn', L + 0.6)) { for (const u of View.F.units) if (u.side === 'hero' && !u.off) Fx.dust({ x: u.x, y: u.y, dir: Math.sign(u.x - P.x) || dir, n: 5, t0: L + 0.6 }); play('cqLand', L + 0.6); }
  }
}
// the camera of Every Knot: in on him while he winds it round himself, back for the shots, in again as he takes hold
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), c0 = ART.collector.cineCam, d0 = ART.collector.cineDark, r0 = View.rate0;
  const at = a => { if (!a || a.id !== 'cqKnots' || !a.blows.length) return null; const S = a.blows.filter(b => b.def.part), K = chTight(a); return S.length ? { A: S[0].L, Z: S[S.length - 1].L, K: K && K.L } : null; };
  ART.collector.cineCam = function (V, a, t, c) {
    if (c0) { const r = c0.call(this, V, a, t, c); if (r) c = r; } const M = at(a); if (!M || Settings.motion === 'reduced') return c;
    const go = (k, x, y, z) => { if (k > 0) c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }; }, P = chParty(a), h = a.actor, d = View.dirOf(h), mx = (P.x + h.x) / 2; if (a.done && a.bi < a.blows.length) return c;
    go(win(t, a.t0 + 0.3, M.A - 0.24, 0.9, 0.2), h.x + d * 34, h.y - 62, 1.42); go(win(t, M.A - 0.2, M.Z + 0.2, 0.3, 0.4), mx, h.y - 50, 1.12);
    if (M.K) { go(win(t, M.Z + 0.5, M.K - 0.34, 0.45, 0.24), h.x + d * 66, h.y - 52, 1.28); go(win(t, M.K - 0.3, M.K + 0.5, 0.26, 0.8), P.x - d * 66, P.y - 40, 1.26); } return c;
  };
  ART.collector.cineDark = function (V, a, t) { const k = d0 ? d0.call(this, V, a, t) || 0 : 0, M = at(a); return M ? Math.max(k, 0.22 * win(t, a.t0 + 0.4, (M.K || M.Z) + 0.3, 1, 0.6)) : k; };
  View.rate0 = function (t) { const r = r0.call(this, t), M = at(this.F && this.F.act); return !M || !M.K || Settings.motion === 'reduced' ? r : r * (1 - 0.5 * win(t, M.K + 0.02, M.K + 0.16, 0.03, 0.14)); };          // (a breath while the knot bursts)
}

// ---------------------------------------------------------------- its words
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.cqHammer) {
  const g = { id: 'cqHammer', name: 'Meteor Hammer', icon: 'cqHammer', short: 'The iron ball stays where it lands. Next turn he pulls it back, and it hits whoever is standing there.',
    full: "After Long Reach and Skipping Stone, the iron ball stays on the ground behind the fighter it hit. At the start of the Collector's next turn he pulls it back, and it hits whoever is standing in that spot. You can swap that fighter out first, and the one who comes in takes the hit. Breaking him makes him drop it." };
  GLOSSARY.push(g); GLOSS[g.id] = g;
}
function chIcons() { if (typeof STATUS_ART === 'undefined' || STATUS_ART.cqHammer) return; STATUS_ART.cqHammer = { pal: { a: '#ffffff', b: '#8e9aac', c: '#48525f', d: '#4a86e0', e: '#c4ae80' }, rows: ['.....ee', '....e..', '.d.e...', '.bbbd..', 'babbc..', 'bbbcc..', '.bcc...'] }; }
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', chIcons);
// knocked out of his hand
{
  const on0 = View.on; View.on = function (e) {
    if (e.type !== 'cqLost' || e.unit.kind !== 'collector' || e.w !== 2) return on0.apply(this, arguments);
    const v = this.of(e.unit), d = this.dirOf(e.unit), q = cqAt(v, { x: 21, y: -38 }), x1 = e.unit.x + d * 34, y1 = e.unit.y;
    const S = v.chS, out = S && S.lx != null && v.chN, b = out ? { x: v.chN.B.x, y: v.chN.B.y } : { x: q.x, y: q.y + CH_HANG };
    const T = Math.abs(b.x - x1) > 60 ? 0.85 : 0.34; v.cqGone = { t0: e.t, x0: q.x, y0: q.y, bx: b.x, by: b.y, x1, y1, d, w: 2, T, act: this.F.act };
    if (T > 0.5) for (let i = 1; i < 3; i++) { const g = i / 3, x = lerp(b.x, x1, g), y = lerp(b.y, y1, g); Sfx.play('chSkip', T * g, { n: 2 - i }); Fx.kind('cqRing', { x, y, r: 20, t0: e.t + T * g, life: 0.45, seed: i }); }
    Sfx.play('cqRope'); Sfx.play('chBury', T); Fx.sparks({ x: q.x, y: q.y, dx: -d, dy: -0.8, n: 14, speed: 170, t0: e.t, tones: ['#ffffff', '#cfe0ff', '#4a86e0'] }); Fx.kind('cqRing', { x: v.cqGone.x1, y: v.cqGone.y1, r: 26, t0: e.t + T, life: 0.5, seed: 3 });
  };
}

// ---------------------------------------------------------------- its sounds: rope, and a lump of iron on the end of it
Object.assign(SOUNDS, {
  chWhirl(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.3 - 0.03 * n, f0: 150 + 20 * n, fp: 420 + 130 * n, f1: 170, q: 1.1, gain: 0.14 + 0.05 * n, peak: 0.5, pan: 0.3 }); S.tone(t, 0.2, { type: 'sine', f0: 90 + 14 * n, f1: 120 + 20 * n, gain: 0.08, attack: 0.06 }); },
  chLet(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.3, f0: 400, fp: 1500 + 120 * n, f1: 300, q: 1, gain: 0.34, peak: 0.35, pan: -0.1 }); S.scrape(t, { dur: 0.22, f0: 900, f1: 2200, q: 3, gain: 0.1, flutter: 90, peak: 0.6 }); },
  chIron(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 190 - 22 * n, f1: 40, dur: 0.26, gain: 0.58 }); S.burst(t, { dur: 0.04, f: 1500, q: 1.4, gain: 0.34 }); for (const [f, g] of [[380, 0.16], [612, 0.1], [1010, 0.05]]) S.tone(t, 0.34, { type: 'triangle', f0: f - 20 * n, f1: (f - 20 * n) * 0.97, gain: g, attack: 0.001 }); },
  chBury(S, t) { S.thump(t, { f0: 130, f1: 30, dur: 0.42, gain: 0.7 }); S.burst(t, { dur: 0.2, f: 900, f1: 130, type: 'lowpass', gain: 0.5 }); for (let i = 0; i < 7; i++) S.burst(t + 0.1 + 0.05 * i + Math.random() * 0.02, { dur: 0.02, f: 800 + 600 * Math.random(), q: 4, gain: 0.07 }); },
  chSkip(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 170 + 14 * n, f1: 60, dur: 0.14, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1400, f1: 400, type: 'lowpass', gain: 0.36 }); S.tone(t, 0.16, { type: 'triangle', f0: 470 + 40 * n, f1: 455 + 40 * n, gain: 0.12, attack: 0.001 }); },
  chTaut(S, t) { for (let i = 0; i < 6; i++) S.tone(t + 0.03 * i, 0.08, { type: 'triangle', f0: 210 + 18 * (i % 2), f1: 190 + 18 * (i % 2), gain: 0.16 * Math.pow(0.72, i), attack: 0.002 }); S.burst(t, { dur: 0.04, f: 1900, q: 2, gain: 0.22 }); S.scrape(t + 0.04, { dur: 0.3, f0: 240, f1: 420, q: 8, gain: 0.12, flutter: 30, peak: 0.5 }); },
  chHaul(S, t, o = {}) { const n = (o && o.n) || 0; S.scrape(t, { dur: 0.26, f0: 260 + 40 * n, f1: 760, q: 3, gain: 0.2, flutter: 70, peak: 0.8 }); S.swish(t, { dur: 0.3, f0: 180, fp: 700, f1: 260, q: 0.9, gain: 0.24, peak: 0.8, pan: 0 }); },
  chWind(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.15, f0: 500 + 90 * n, fp: 1300 + 200 * n, f1: 500, q: 1.6, gain: 0.16, peak: 0.5, pan: 0.2 }); S.burst(t + 0.07, { dur: 0.03, f: 700 + 80 * n, q: 3, gain: 0.16 }); },
  chUnwind(S, t) { for (let i = 0; i < 4; i++) S.swish(t + 0.055 * i, { dur: 0.1, f0: 600 + 140 * i, fp: 1500 + 260 * i, f1: 700, q: 1.6, gain: 0.13, peak: 0.5, pan: -0.1 }); },
  chCatch(S, t) { S.burst(t, { dur: 0.04, f: 640, q: 1.6, gain: 0.26 }); S.tone(t + 0.01, 0.2, { type: 'triangle', f0: 360, f1: 352, gain: 0.08, attack: 0.002 }); S.scrape(t + 0.05, { dur: 0.16, f0: 300, f1: 220, q: 5, gain: 0.08, flutter: 24, peak: 0.3 }); },
  chSilk(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.42, f0: 1400, fp: 2600 + 240 * n, f1: 1500, q: 1.8, gain: 0.09, peak: 0.5, pan: -0.3 }); },
  chCinch(S, t) { S.scrape(t, { dur: 0.34, f0: 300, f1: 1500, q: 4, gain: 0.26, flutter: 60, peak: 0.95 }); S.swish(t, { dur: 0.34, f0: 500, fp: 2400, f1: 2000, q: 1, gain: 0.26, peak: 0.95, pan: -0.2 }); },
  chTear(S, t) { S.thump(t, { f0: 170, f1: 26, dur: 0.7, gain: 0.85 }); S.burst(t, { dur: 0.06, f: 3000, q: 1.1, gain: 0.44 }); S.scrape(t, { dur: 0.34, f0: 1500, f1: 3400, q: 1.6, gain: 0.3, flutter: 130, peak: 0.15 }); for (const [f, g] of [[300, 0.16], [470, 0.1]]) S.tone(t, 0.7, { type: 'triangle', f0: f, f1: f * 0.96, gain: g, attack: 0.001 }); for (let i = 0; i < 6; i++) S.swish(t + 0.16 + 0.11 * i, { dur: 0.2, f0: 1500, fp: 2600 - 200 * i, f1: 1300, q: 2, gain: 0.07, peak: 0.4, pan: -0.5 + 0.2 * i }); },
});
