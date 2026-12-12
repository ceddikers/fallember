'use strict';
// THE COLLECTOR WITH THE HALBERD: effects, camera, sounds, words (plan 45, 3.1; step 16). His moves and the rule:
// collector-moves.js. His poses and where he goes: collector-halberd.js.
//
// The tassel is his effect. Every swing pulls a band of red silk after it (cqSilk) that folds over as it goes, hangs in the air and
// sinks; the more the blade has built up, the wider and longer it runs, and a perfect guard makes it go slack. With it, the steel:
// the path of the edge, and where it goes home a thin white moon that opens and flies to red threads (cqMoon). Everything else is
// weight: dust, stones, split ground.
const CQ_STEEL = ['#ffffff', '#e6eef8', '#b4c2d4', '#7c8ca2', '#4a5668', '#2a323e'], CQ_AIR = ['#e8e4dc', '#b8b0a4', '#7c746a', '#4c4640'];

// his poses in a move, as the stage plays them
const cqKeys = a => (ART.collector.keysOf ? ART.collector.keysOf(a, actionKeys(a)) : actionKeys(a));
// where the halberd in his hands is at fight time T: at(k) a point of it on the stage
function cqWhere(a, T0) {
  const T = cqClock(a, T0), M = typeof CQ_MV !== 'undefined' && CQ_MV[a.id] || {}, hd = M.held ? M.held(a, T) || 1 : a.actor.wpn || 1, p0 = poseAt(cqKeys(a), CQ_POSES, 'idle', T), p = M.held ? Object.assign({}, p0, { w: hd }) : p0, G = cqRig(p), S = cqPathAt(a, T), w = cqAir(a, T), sc = M.sc ? M.sc(a, T) : 1, d = View.dirOf(a.actor) * (M.flip && M.flip(a, T) ? -1 : 1), at = cqHold(G, hd), r = w ? w.roll * D2R : 0, c = Math.cos(r), s = Math.sin(r), up = w ? w.up : 0;
  const out = q => { if (w) q = { x: q.x * c - (q.y + 44) * s, y: q.x * s + (q.y + 44) * c - 44 }; return { x: S.x + d * q.x * sc, y: S.y + q.y * sc - up }; };
  return { p, G, S, d, at: (k, m = 0) => out(at(k, m)), out };
}
// a band of silk along the way a point goes. e.at(T) the point; until e.T1 it is being pulled; e.w how wide, e.tail how long (s)
// each part of it lasts; e.fall how fast it sinks; e.R its four tones
FX_KINDS.cqSilk = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = e.P || (e.P = []); for (let k = e.k || 0; e.t0 + k * 0.008 <= Math.min(T, e.T1); k++) { P.push(Object.assign(e.at(e.t0 + k * 0.008), { t: e.t0 + k * 0.008 })); e.k = k + 1; }
  if (P.length < 2) return; const R = e.R || CQ_R.red, mul = e.mul ? e.mul() : 1, tail = e.tail * mul, W = e.w * (0.8 + 0.2 * mul);
  // its middle line as it hangs now, a step to a pixel; then the cloth across it, turning over: its bright face, its edge, its dark back
  const L = []; let s = 0;
  for (let i = P.length - 1; i > 0; i--) {
    const A = P[i], B = P[i - 1], d = Math.hypot(A.x - B.x, A.y - B.y); if (T - B.t > tail) break; if (d < 0.01) continue; const n = Math.ceil(d), ux = (A.x - B.x) / d, uy = (A.y - B.y) / d; let out = false;
    for (let j = 0; j < n; j++, s++) {
      const f = j / n, age = (T - lerp(A.t, B.t, f)) / tail; if (age > 1) { out = true; break; }
      const fl = (1.2 + 7 * age) * Math.sin(s * 0.06 - T * 6 + e.seed); L.push({ x: lerp(A.x, B.x, f) - uy * fl, y: lerp(A.y, B.y, f) + ux * fl + e.fall * age * age, s, age });
    }
    if (out) break;
  }
  for (let i = 0; i < L.length - 1; i++) {
    const a = L[i], b = L[Math.min(L.length - 1, i + 3)], c = L[i + 1], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, nx = -(a.y - b.y) / d, ny = (a.x - b.x) / d, st = Math.max(1, Math.ceil(Math.hypot(a.x - c.x, a.y - c.y) * 1.5)), tw = Math.sin(a.s * 0.042 + T * 2.6 + e.seed * 2 + 0.6 * Math.sin(a.s * 0.013 + e.seed)), h = W * (0.16 + 0.84 * Math.abs(tw)) * Math.min(1, a.s / 10 + 0.3) * (1 - a.age * a.age) / 2;
    for (let k = 0; k < st; k++) {
      const x = lerp(a.x, c.x, k / st), y = lerp(a.y, c.y, k / st);
      for (let m = -h; m <= h; m += 0.7) {
        const g = m / Math.max(0.6, h) * (tw > 0 ? 1 : -1), X = Math.round(x + nx * m), Y = Math.round(y + ny * m); if (a.age > 0.78 && hash2(X, Y, e.seed) < (a.age - 0.78) * 4.6) continue;
        q.fillStyle = R[tw > 0 ? (g < -0.72 && tw > 0.55 ? 3 : g < 0.35 ? 2 : 1) : (g < 0.5 ? 1 : 0)]; q.fillRect(X, Y, 1, 1);
      }
    }
  }
};
FX_KINDS.cqSilkB = FX_KINDS.cqSilk; FX_FLOOR.add('cqSilkB');          // (the long ones of Mountain Wheel: behind everybody)
// where the blade goes home: a moon, opening along the way it cut, gone to threads of silk
FX_KINDS.cqMoon = (q, e, u) => {
  const go = easeOut(clamp(u / 0.22, 0, 1)), die = clamp((u - 0.22) / 0.5, 0, 1), c = Math.cos(e.an), s = Math.sin(e.an), R = e.r * (0.7 + 0.3 * go + 0.12 * u), span = 1.35 * go, put = (x, y, col) => { q.fillStyle = col; q.fillRect(Math.round(e.x + e.dir * (x * c - y * s)), Math.round(e.y + x * s + y * c), 1, 1); };
  if (die < 1) for (let a = -span; a <= span; a += 0.8 / R) {
    const k = a / 1.35, th = e.r * 0.3 * Math.pow(Math.max(0, 1 - k * k), 0.8) * (1 - die); for (let m = 0; m < th; m += 0.8) { const z = m / Math.max(1, th); if (die > 0.2 && hash2(Math.round(a * 30), Math.round(m), e.seed) < die * 0.8) continue; put(Math.cos(a) * (R - m) - R * 0.62, Math.sin(a) * (R - m) * 1.05, z < 0.35 ? CQ_STEEL[0] : z < 0.7 ? CQ_STEEL[1] : die > 0.1 ? CQ_R.red[3] : CQ_STEEL[2]); }
  }
  for (let i = 0; i < (e.n || 9); i++) {
    const z = j => hash2(i, j, e.seed), a0 = (z(1) - 0.5) * 2.3, v = e.r * (1 + 1.7 * z(2)), L = 7 + 10 * z(3), f = easeOut(u), x0 = Math.cos(a0) * (e.r * 0.4 + v * f), y0 = Math.sin(a0) * (e.r * 0.5 + v * f); if (u > 0.55 + 0.45 * z(4)) continue;
    for (let j = 0; j < L; j++) { const g = j / L, w = Math.sin(g * 5 + u * 9 + i) * 2.4; put(x0 - Math.cos(a0) * j - Math.sin(a0) * w, y0 - Math.sin(a0) * j + Math.cos(a0) * w + 16 * u * u, CQ_R.red[g < 0.25 ? 3 : g < 0.6 ? 2 : 1]); }
  }
};
// shoved by a bar as long as a man: a standing flash that jumps forward, and the air it pushed torn off in streaks
FX_KINDS.cqBar = (q, e, u) => {
  const go = easeOut(u), x = e.x + e.dir * 16 * go; for (let i = -e.h; i <= e.h; i++) { const f = i / e.h, w = Math.max(0, (1 - f * f) * 5 * (1 - u * 1.3)); if (w > 0.4) { q.fillStyle = w > 2.6 ? CQ_STEEL[0] : CQ_STEEL[1]; q.fillRect(Math.round(x + e.dir * (f * e.sl - 5 * f * f)), Math.round(e.y + i), Math.round(w), 1); } }
  for (let i = 0; i < 11; i++) { const z = j => hash2(i, j, e.seed), y = e.y + (z(1) - 0.5) * 2 * e.h, l = (12 + 26 * z(2)) * (1 - u), s = 8 + 46 * go * (0.4 + 0.6 * z(3)); if (l < 2) continue; q.fillStyle = z(4) < 0.4 ? CQ_R.red[2] : CQ_AIR[1]; q.fillRect(Math.round(e.dir > 0 ? e.x + s - l : e.x - s), Math.round(y), Math.round(l), 1); }
};
// the air going up after him: thin streaks, each racing off the ground and thinning out
FX_KINDS.cqRush = (q, e, u) => { for (let i = 0; i < 22; i++) { const z = j => hash2(i, j, e.seed), s = clamp((u - 0.35 * z(1)) / 0.6, 0, 1); if (s <= 0 || s >= 1) continue; const x = e.x + (z(2) - 0.5) * 74 * (1 - 0.4 * s), y = e.y - 150 * easeOut(s) * (0.5 + 0.7 * z(3)), l = (14 + 34 * z(4)) * Math.sin(s * Math.PI); for (let m = 0; m < l; m++) { q.fillStyle = z(5) < 0.25 ? CQ_R.red[m < l * 0.3 ? 3 : 2] : CQ_AIR[m < l * 0.3 ? 0 : m < l * 0.7 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(y + m), 1, 1); } } };
// the ground rolling away from him in a low ring of dust
FX_KINDS.cqRing = (q, e, u) => {
  const R = e.r * easeOut(u), T = ['#a8886c', '#7c604c', '#584236', '#382a24'], n = Math.round(40 + e.r * 1.3);
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), a = i / n * TAU + z(1) * 0.3, out = 0.72 + 0.34 * z(3), r = (1.2 + 3.4 * z(2) * (0.6 + e.r / 110)) * Math.pow(1 - u, 0.7), x = e.x + Math.cos(a) * R * out * (e.tall ? 0.3 : 1), y = e.y + Math.sin(a) * R * (e.tall ? 1 : 0.26) * out - (3 + 9 * z(4)) * u; if (u > 0.45 + 0.55 * z(5)) continue;
    for (let m = -Math.ceil(r); m <= r; m++) { const w = Math.sqrt(Math.max(0, r * r - m * m)) * 1.6; for (let o = -Math.round(w); o <= w; o++) { if (hash2(Math.round(x + o), Math.round(y + m), e.seed) < u * 0.95 - 0.1) continue; const g = m / Math.max(1, r) + 0.3 * o / Math.max(1, w); q.fillStyle = T[g < -0.45 ? 0 : g < 0.2 ? 1 : g < 0.75 ? 2 : 3]; q.fillRect(Math.round(x + o), Math.round(y + m), 1, 1); } }
  }
};
// the road split open from one side of them to the other, light coming up out of it and going out
FX_KINDS.cqSplit = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.16, 0, 1)), die = clamp((u - 0.7) / 0.3, 0, 1), hot = clamp(1 - dt / 0.5, 0, 1);
  for (let i = -e.len * go; i <= e.len * go; i++) {
    const f = i / e.len, w = e.w * Math.pow(1 - Math.abs(f), 0.7) * (0.7 + 0.5 * hash2(Math.floor(i / 5), 1, e.seed)) * (1 - die), x = Math.round(e.x + i), y = Math.round(e.y + 4 * Math.sin(i * 0.09 + e.seed) + 3 * (hash2(Math.floor(i / 7), 2, e.seed) - 0.5)); if (w < 0.6) continue;
    q.fillStyle = '#0a0706'; q.fillRect(x, Math.round(y - w / 2), 1, Math.round(w)); q.fillStyle = '#b08a68'; q.fillRect(x, Math.round(y - w / 2) - 1, 1, 1); q.fillStyle = '#4a382c'; q.fillRect(x, Math.round(y + w / 2), 1, 1);
    if (hot > 0.05) { const h = e.up * hot * Math.pow(1 - Math.abs(f), 1.4) * (0.5 + 0.7 * hash2(x >> 1, Math.floor(dt * 24), e.seed)); q.globalAlpha = 0.75 * hot; q.fillStyle = CQ_STEEL[1]; q.fillRect(x, Math.round(y - h), 1, Math.round(h)); q.fillStyle = CQ_STEEL[0]; q.fillRect(x, Math.round(y - h * 0.4), 1, Math.round(h * 0.4)); q.globalAlpha = 1; }
  }
};
FX_FLOOR.add('cqSplit');

// ---------------------------------------------------------------- the moves
ART.collector.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor), B = a.blows.length ? cqReal(a) : a.blows; if (!v || !CQ_PATH[a.id] || !B.length) return;
  if (a.actor.wpn === 2) return cqHammerFx(V, a, t, due, dir, v); if (a.actor.wpn > 2 || a.id === 'cqNine') return cqKitFx(V, a, t, due, dir, v);
  if (a.cqPick && t < a.cqPick.t0 + CQ_PICK - 0.05) return;
  const T0 = a.t0, E = B[B.length - 1], gy = cqPathAt(a, t).y, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o);
  const light = (x, y, r, t0, life, al = 0.35) => V.lights.push({ x, y, r, col: [255, 236, 214], a: al, t0, life }), shake = (t0, amp, len = 0.14, down) => { V.shake = { t0, amp, dir, len, down }; };
  const hit = (b, up = 26) => { const u = b.tgt || a.target, w = V.of(u); return w ? { x: w.x, y: u.y - up, fy: u.y } : null; };
  const mul = () => 1 + 0.34 * Math.min(3, a.cqMom || 0), tie = T => cqWhere(a, T).at(42);
  const silk = (k, t0, T1, o = {}) => { if (due('sk' + k, t0)) Fx.kind('cqSilk', Object.assign({ at: tie, t0, T1, w: 7, tail: 0.42, fall: 16, life: T1 - t0 + 1.1 * (o.tail || 0.42) + 0.3, seed: sd(k), mul }, o)); };
  const edge = (k, t0, T1, o = {}) => { if (due('ed' + k, t0)) Fx.kind('pgTrail', Object.assign({ at: T => { const W = cqWhere(a, T); return [W.at(34), W.at(52, -6), W.out(W.G.H)]; }, t0, T1, tail: 0.15, life: T1 - t0 + 0.16, seed: sd(k), tones: CQ_STEEL, slow: 3 }, o)); };
  const moon = (c, an, L, r = 24, o) => Fx.kind('cqMoon', Object.assign({ x: c.x, y: c.y, an: an * D2R, dir, r, t0: L, life: 0.42, seed: sd(L * 10) }, o)), sparks = (c, L, n, dy = -0.4) => Fx.sparks({ x: c.x, y: c.y, dx: dir, dy, n, speed: 170, t0: L, tones: ['#ffffff', '#ffd8c8', '#e84034'] });
  const ring = (x, y, r, t0) => Fx.kind('cqRing', { x, y, r, t0, life: 0.6, seed: sd(r) }), rocks = (x, y, n, sp, t0, d = 0) => Fx.kind('pgRocks', { x, y, n, sp, dir: d, t0, life: 1.3, seed: sd(n + sp) }), dust = (x, y, t0, n = 4) => { for (const d of [-1, 1]) Fx.dust({ x, y, dir: d, n, t0 }); };
  if (due('take', T0 + 0.1)) play('cqCloth', T0 + 0.1);
  const home = E.L + (a.move.tail.length ? a.move.end - 0.3 : 1.7); if (due('pl', home)) { play('cqPlant', home); const q = cqAt(v, { x: 28, y: 0 }); dust(q.x, gy, home, 3); shake(home, 0.8); }

  if (a.id === 'cqReap') {
    const L = B[0].L, M = B[1] && B[1].L, c = hit(B[0]);
    if (due('dr', T0 + 0.3)) play('cqSwing', T0 + 0.3);
    silk(0, L - 0.14, L + 0.2); edge(0, L - 0.12, L + 0.14); if (due('w0', L - 0.14)) play('cqHeavy', L - 0.14);
    if (c && live(0) && due('h0', L)) { play('cqCut', L); moon(c, -58, L, 25); sparks(c, L, 9, -1); shake(L, 2); light(c.x, c.y, 80, L, 0.25); }
    if (M) {
      const d = hit(B[1], 30); silk(1, L + 0.2, M + 0.12, { tail: 0.6, w: 8 }); edge(1, M - 0.13, M + 0.03);
      if (due('sp', L + 0.26)) { play('cqCloth', L + 0.26); play('cqRattle', L + 0.4); } if (due('w1', M - 0.16)) play('cqHeavy', M - 0.16, { n: 1 });
      if (due('g1', M)) { const x = cqWhere(a, M).at(56).x; play('cqChop', M); Fx.kind('pgCrack', { x: x - dir * 16, y: gy + 2, dir, len: 62, dy: 3, w: 4, n: 4, t0: M, life: 1.8, seed: sd(3), vio: 0 }); rocks(x, gy + 1, 8, 85, M); ring(x, gy, 42, M); shake(M, 3.6, 0.24, true); }
      if (d && live(1) && due('h1', M)) { moon(d, 66, M, 32, { n: 13 }); sparks(d, M, 13, -0.8); light(d.x, d.y, 100, M, 0.3, 0.45); }
    }
  }
  if (a.id === 'cqGate') {
    if (due('bar', T0 + 0.4)) play('cqSwing', T0 + 0.4);
    B.forEach((b, i) => {
      const L = b.L, c = hit(b, 30), end = b.def.cq === 'butt';
      if (due('w' + i, L - 0.13)) play(end ? 'cqHeavy' : 'cqHeave', L - 0.13, { n: i });
      if (!end) { silk('g' + i, L - 0.14, L + 0.16, { w: 6 }); if (c && live(i) && due('h' + i, L)) { play('cqBarHit', L, { n: i }); Fx.kind('cqBar', { x: c.x - dir * 4, y: c.y, h: 30, sl: [4, -6, 9][i % 3], dir, t0: L, life: 0.3, seed: sd(i) }); Fx.dust({ x: c.x, y: c.fy, dir, n: 7, t0: L }); dust(v.x, gy, L, 3); shake(L, 1.8 + 0.5 * i); light(c.x, c.y, 70, L, 0.2, 0.3); } return; }
      if (due('butt', L - 0.12)) Fx.kind('pgTrail', { at: T => { const W = cqWhere(a, T); return [W.at(4), W.at(-18), W.out(W.G.H)]; }, t0: L - 0.12, T1: L + 0.12, tail: 0.16, life: 0.4, seed: sd(8), tones: CQ_STEEL, slow: 3 });
      silk('b', L - 0.3, L + 0.2, { tail: 0.5, w: 8 });
      if (c && live(i) && due('h' + i, L)) { play('cqCrack', L); Fx.star({ x: c.x - dir * 4, y: c.y - 8, t0: L, size: 13, life: 0.16 }); moon({ x: c.x, y: c.y - 6 }, -76, L, 26, { n: 12 }); sparks(c, L, 10, -1.4); shake(L, 3, 0.2); light(c.x, c.y, 90, L, 0.25, 0.4); }
    });
  }
  if (a.id === 'cqPost') {
    const P = cqPostOf(a); if (P) {
      if (due('tw', T0 + 0.3)) play('cqSwing', T0 + 0.3); silk('tw', T0 + 0.3, P.t0 - 0.04, { tail: 0.35, w: 5 });
      if (due('stab', P.t0)) { play('cqStuck', P.t0); rocks(P.x, P.y + 1, 7, 70, P.t0); ring(P.x, P.y, 26, P.t0); shake(P.t0, 2.2, 0.16, true); Fx.kind('cqFront', { v, t0: P.t0, life: P.t1 - P.t0 }); }
      // the air off his boots as he comes round
      const boots = T0 => { const T = cqClock(a, T0), p = poseAt(actionKeys(a), CQ_POSES, 'idle', T), W = cqSwingBody(a, T, p), th = W ? W.S.th * D2R : 0, f = 64 * (W ? W.S.out : 0) * D2R; return { x: P.x - P.d * Math.cos(th) * Math.sin(f) * 66, y: P.y - CQ_POST.grip + Math.cos(f) * 62 - Math.sin(th) * 9 }; };
      if (due('air', P.g + 0.12)) Fx.kind('cqSilk', { at: boots, t0: P.g + 0.12, T1: a.blows[2].L - 0.62, w: 3, tail: 0.2, fall: 0, life: a.blows[2].L - P.g, seed: sd(5), R: CQ_AIR });
      [0, 1].forEach(i => { if (!B[i]) return; const L = B[i].L, c = hit(B[i], 30); if (due('w' + i, L - 0.2)) { play('cqRound', L - 0.2, { n: i }); play('cqCreak', L - 0.1, { n: i }); } if (c && live(i) && due('h' + i, L)) { play('cqBoot', L, { n: i }); Fx.star({ x: c.x - dir * 3, y: c.y, t0: L, size: 10 + 4 * i, life: 0.14 }); Fx.kind('cqRing', { x: c.x, y: c.y, r: 30 + 8 * i, tall: true, t0: L, life: 0.42, seed: sd(40 + i) }); Fx.dust({ x: c.x, y: c.fy, dir, n: 7, t0: L }); shake(L, 2.4 + i, 0.18); light(c.x, c.y, 76, L, 0.2, 0.3); } });
      if (!B[2]) { const L = E.L; if (due('ld', L + 0.5)) { play('cqLand', L + 0.5); dust(v.x, gy, L + 0.5, 5); shake(L + 0.5, 1.8, 0.14, true); } if (due('pu', L + 0.76)) { play('cqPull', L + 0.76); rocks(P.x, P.y + 1, 7, 70, L + 0.76); } return; }
      const M = B[2].L, d = hit(B[2], 28); if (due('ld', M - 0.56)) { play('cqLand', M - 0.56); dust(v.x, gy, M - 0.56, 5); shake(M - 0.56, 1.8, 0.14, true); }
      if (due('rp', M - 0.12)) { play('cqPull', M - 0.14); play('cqHeavy', M - 0.1, { n: 2 }); rocks(P.x, P.y + 1, 14, 125, M - 0.1, dir); Fx.kind('pgCrack', { x: P.x - dir * 6, y: P.y + 2, dir, len: 46, dy: -2, w: 5, n: 3, t0: M - 0.1, life: 1.7, seed: sd(6) }); }
      silk('r', M - 0.12, M + 0.22, { tail: 0.55, w: 9 }); edge('r', M - 0.11, M + 0.16);
      if (d && live(2) && due('h2', M)) { play('cqCut', M, { n: 1 }); moon(d, -72, M, 33, { n: 14 }); sparks(d, M, 14, -1.3); shake(M, 3.4, 0.22); light(d.x, d.y, 100, M, 0.3, 0.45); }
    }
  }
  if (a.id === 'cqWheel') {
    const U = T0 + CQ_FLY.up, n = B.length;
    if (due('st', T0 + 0.6)) { const q = cqAt(v, { x: 33, y: 0 }); play('cqStuck', T0 + 0.6); Fx.kind('cqFront', { v, t0: T0 + 0.6, life: CQ_FLY.up - 0.6 }); rocks(q.x, gy, 5, 55, T0 + 0.6); ring(q.x, gy, 24, T0 + 0.6); shake(T0 + 0.6, 1.8, 0.14, true); }
    for (let i = 0; i < 4; i++) if (due('cr' + i, T0 + [0.95, 1.25, 1.55, 1.85][i])) play('cqCreak', T0 + [0.95, 1.25, 1.55, 1.85][i], { n: i + 1 });
    if (due('go', U)) { play('cqTwang', U); ring(v.x, gy, 70, U); rocks(v.x + dir * 18, gy, 12, 130, U); shake(U, 4.4, 0.3, true); Fx.kind('cqRush', { x: v.x, y: gy, t0: U, life: 0.5, seed: sd(7) }); }
    // enough light on him to see him by, all the way up and down
    if (t > T0 + 0.8 && t < E.L + 0.4 && a.cqLit !== t) { a.cqLit = t; const W = cqAir(a, cqClock(a, t)); V.lights.push({ x: v.x - dir * 8, y: v.y - 44 - (W ? W.up : 0), r: 105, col: [255, 214, 190], a: 0.06, t0: t - 0.02, life: 0.07 }); }
    // the silk he draws up into the sky, and leaves there
    if (due('sky', U + 0.05)) Fx.kind('cqSilkB', { at: tie, t0: U + 0.05, T1: B[0].L - 0.5, w: 11, tail: 2.6, fall: 120, life: 4.2, seed: sd(11) });
    if (due('fall', B[0].L - 0.75)) play('cqFall', B[0].L - 0.75);
    if (due('wh', B[0].L - 0.5)) Fx.kind('cqSilkB', { at: tie, t0: B[0].L - 0.5, T1: E.L + 0.05, w: 10, tail: 0.6, fall: 24, life: E.L - B[0].L + 1.8, seed: sd(12), mul });
    if (due('wd', B[0].L - 0.5)) Fx.kind('pgTrail', { at: T => { const W = cqWhere(a, T); return [W.at(26), W.at(56, -5), W.out({ x: 0, y: -44 })]; }, t0: B[0].L - 0.5, T1: E.L + 0.02, tail: 0.17, life: E.L - B[0].L + 0.8, seed: sd(13), tones: CQ_STEEL, slow: 2.5 });
    B.forEach((b, i) => {
      const L = b.L, c = hit(b, 28), end = i === n - 1; if (due('w' + i, L - 0.2)) play('cqHeavy', L - 0.2, { n: i });
      if (!end) {
        if (due('g' + i, L)) { const x = cqWhere(a, L).at(54).x, y = (b.tgt || a.target).y; play('cqChop', L, { n: i }); Fx.kind('pgCrack', { x: x - dir * 12, y: y + 2, dir, len: 50 + 8 * i, dy: 3, w: 4, n: 4, t0: L, life: 2, seed: sd(20 + i) }); rocks(x, y + 1, 8 + 2 * i, 95 + 10 * i, L); ring(x, y, 40 + 6 * i, L); shake(L, 3 + 0.7 * i, 0.2, true); }
        if (c && live(i) && due('h' + i, L)) { moon(c, 62, L, 28 + 3 * i, { n: 12 }); sparks(c, L, 11, -0.9); light(c.x, c.y, 90, L, 0.25, 0.4); }
      } else {
        if (due('bk', L - 1.2)) play('cqRound', L - 1.2, { n: 1 }); if (due('hush', L - 0.5)) play('cqFall', L - 0.5, { n: 1 });
        if (due('split', L)) { const x = cqWhere(a, L).at(52).x, y = (b.tgt || a.target).y; play('cqSplit', L); Fx.kind('cqSplit', { x, y: y + 3, len: 190, w: 9, up: 66, t0: L, life: 2.8, seed: sd(30) }); rocks(x, y + 1, 26, 165, L); rocks(x, y + 2, 14, 100, L + 0.03); ring(x, y, 120, L); ring(x, y, 70, L + 0.06); shake(L, 8, 0.5, true); light(x, y - 20, 180, L, 0.4, 0.6); }
        if (c && live(i) && due('h' + i, L)) { moon(c, 78, L, 48, { n: 22, life: 0.6 }); sparks(c, L, 20, -1); }
      }
    });
  }
};
// the camera and the dark of Mountain Wheel
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  const c0 = ART.collector.cineCam, d0 = ART.collector.cineDark;
  ART.collector.cineCam = function (V, a, t, c) {
    if (c0) { const r = c0.call(this, V, a, t, c); if (r) c = r; }
    if (a.id !== 'cqWheel' || Settings.motion === 'reduced' || !a.blows.length) return c;
    const B = a.blows, E = B[B.length - 1].L, U = a.t0 + CQ_FLY.up, v = V.of(a.actor), go = (k, x, y, z) => { if (k > 0) c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }; }, W = cqAir(a, t), P = cqPathAt(a, t), up = W ? W.up : 0;
    const s = t - a.t0; go(win(s, 0.5, CQ_FLY.up + 0.04, 0.9, 0.16), a.actor.x + 6, 250, 1.5 + 0.25 * smooth(clamp((s - 0.8) / 1.3, 0, 1)));          // in on the bend of it
    go(win(t, U + 0.02, B[0].L - 0.42, 0.22, 0.4), P.x, P.y - up - 44, 1.42);          // up with him
    go(win(t, B[0].L - 0.34, E - 1.0, 0.4, 0.4), P.x - 14 * View.dirOf(a.actor), 214, 1.22);          // along the row
    go(win(t, E - 1.15, E - 0.12, 0.35, 0.12), P.x, P.y - up * 0.72 - 40, 1.36); go(win(t, E - 0.12, E + 0.7, 0.06, 0.7), P.x + 20 * View.dirOf(a.actor), 226, 1.3);
    return c;
  };
  ART.collector.cineDark = function (V, a, t) { const k = d0 ? d0.call(this, V, a, t) || 0 : 0; if (a.id !== 'cqWheel' || !a.blows.length) return k; const E = a.blows[a.blows.length - 1].L; return Math.max(k, 0.24 * win(t, a.t0 + 0.8, E + 0.5, 1.2, 0.6)); };
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act; if (!a || a.id !== 'cqWheel' || Settings.motion === 'reduced' || !a.blows.length) return r;
    const U = a.t0 + CQ_FLY.up, E = a.blows[a.blows.length - 1].L; return r * (1 - 0.45 * win(t, U + 0.62, U + 1.02, 0.16, 0.16)) * (1 - 0.35 * win(t, E - 0.82, E - 0.5, 0.12, 0.14));          // (a breath at the top, both times)
  };
}

// he is as tall as the stage is deep: while he is out among them the lens leaves the top of the picture sharp (js/lens.js)
function cqClearK() {
  const F = View.F, a = F && F.act; if (!a || !a.actor || a.actor.kind !== 'collector' || !CQ_PATH[a.id] || !a.blows.length) return 0;
  const t = F.t, E = a.blows[a.blows.length - 1].L; return 0.9 * smooth(clamp((t - a.t0 - 0.3) / 0.6, 0, 1)) * (1 - smooth(clamp((t - E - Math.max(1.1, a.move.end - 0.6)) / 0.6, 0, 1)));
}

// ---------------------------------------------------------------- knocked out of his hands, and stopped dead
{
  const on0 = View.on;
  View.on = function (e) {
    if (e.type === 'cqLost' && e.unit.kind === 'collector') {
      const v = this.of(e.unit), d = this.dirOf(e.unit), q = cqAt(v, { x: 22, y: -44 });
      v.cqGone = { t0: e.t, x0: q.x, y0: q.y, a0: -80, x1: e.unit.x + d * 26, y1: e.unit.y, w: e.w, act: this.F.act };
      Sfx.play('cqLost'); Fx.sparks({ x: q.x, y: q.y, dx: -d, dy: -0.8, n: 16, speed: 190, t0: e.t, tones: ['#ffffff', '#ffd8c8', '#e84034'] });
      Sfx.play('cqStuck', 0.62); Fx.kind('cqRing', { x: v.cqGone.x1, y: e.unit.y, r: 28, t0: e.t + 0.62, life: 0.5, seed: 3 }); Fx.kind('pgRocks', { x: v.cqGone.x1, y: e.unit.y, n: 6, sp: 60, dir: 0, t0: e.t + 0.62, life: 1, seed: 5 });
      return;
    }
    if (e.type === 'cqStop') { const u = e.blow.struckU || e.blow.tgt, v = u && this.of(u); if (v) { Sfx.play('cqClang'); Fx.ring({ x: v.x, y: u.y - 30, t0: e.t, r0: 5, r1: 30, life: 0.26, tones: ['#ffffff', '#ffd8c8', '#e84034'] }); } return; }
    return on0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- its words
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.cqHalberd) {
  const g = { id: 'cqHalberd', name: 'Halberd', icon: 'cqHalberd', short: 'Each hit in a move is 15% stronger than the last. A perfect guard stops the blade.',
    full: "The Collector's halberd is heavy, and it gets harder to stop as it swings. Each hit in one of his moves is 15% stronger than the one before it. If anyone guards a hit perfectly, the blade stops and the next hit is back to normal." };
  GLOSSARY.push(g); GLOSS[g.id] = g;
}
const CQ_RULE = { 3: 'cqShield', 5: 'cqHooks', 6: 'cqFork', 7: 'cqStaff', 8: 'cqAxe', 9: 'cqWhip' };          // (the icon of each weapon's rule)
function cqIcons() { if (typeof STATUS_ART === 'undefined' || STATUS_ART.cqHalberd) return; STATUS_ART.cqHalberd = { pal: { a: '#ffffff', b: '#9aa6b6', c: '#744a34', d: '#e84034' }, rows: ['.ab..a.', 'ab..ab.', 'ab.bb..', 'abbcb..', '.abcd..', '..c.d..', '.c...d.'] }; }
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', cqIcons);
// (main.js unitStatuses asks) by his name, what he is holding; by a fighter's, his iron ball lying behind them (collector-hammer-fx.js)
function cqStatuses(F, u, add) {
  if (u.down) return; cqIcons(); if (typeof chIcons === 'function') chIcons();
  if (u.kind === 'collector') { if (u.wpn == null || u.wpn === 1) add('cqHalberd'); else if (u.wpn === 2) add('cqHammer'); else if (CQ_RULE[u.wpn]) add(CQ_RULE[u.wpn]); }
  else if (u.side === 'hero' && !u.off && F.units.some(x => x.kind === 'collector' && !x.down && !x.broken && ((x.wpn === 3 && x.mem.cqFace === u.id) || (x.wpn === 9 && x.mem.cqLastBy === u.id)))) add(F.units.find(x => x.kind === 'collector').wpn === 3 ? 'cqShield' : 'cqWhip');
  else if (u.side === 'hero' && !u.off && F.units.some(x => x.kind === 'collector' && !x.down && !x.broken && x.mem.cqBall && x.mem.cqBall.id === u.id)) add('cqHammer');
}

// ---------------------------------------------------------------- its sounds: a lot of iron moving a lot of air
Object.assign(SOUNDS, {
  cqHeavy(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.32, f0: 130, fp: 560 + 60 * n, f1: 150, q: 0.8, gain: 0.34, peak: 0.5, pan: 0.2 }); S.swish(t + 0.03, { dur: 0.2, f0: 900, fp: 2600, f1: 900, q: 1.4, gain: 0.08, peak: 0.5, pan: 0.2 }); },
  cqHeave(S, t) { S.swish(t, { dur: 0.2, f0: 160, fp: 420, f1: 160, q: 0.8, gain: 0.22, peak: 0.6, pan: 0.2 }); S.burst(t, { dur: 0.05, f: 300, q: 1.4, gain: 0.08 }); },
  cqCut(S, t, o = {}) { const n = (o && o.n) || 0; S.burst(t, { dur: 0.03, f: 3800, q: 1.6, gain: 0.3 }); S.swish(t, { dur: 0.16, f0: 3200, fp: 5200, f1: 1200, q: 1.6, gain: 0.18, peak: 0.2, pan: 0.1 }); S.thump(t, { f0: 190, f1: 60, dur: 0.18, gain: 0.4 }); cqClink(S, t, 1500 - 160 * n, 0.07); },
  cqChop(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 130 - 8 * n, f1: 36, dur: 0.34, gain: 0.62 }); S.burst(t, { dur: 0.12, f: 900, f1: 160, type: 'lowpass', gain: 0.42 }); S.burst(t, { dur: 0.03, f: 3200, q: 1.6, gain: 0.24 }); cqClink(S, t + 0.01, 760, 0.08); for (let i = 0; i < 5; i++) S.burst(t + 0.08 + 0.05 * i + Math.random() * 0.02, { dur: 0.02, f: 900 + 500 * Math.random(), q: 4, gain: 0.07 }); },
  cqBarHit(S, t, o = {}) { const n = (o && o.n) || 0; S.burst(t, { dur: 0.05, f: 520 + 60 * n, q: 2.4, gain: 0.4 }); S.thump(t, { f0: 150 + 12 * n, f1: 52, dur: 0.2, gain: 0.46 }); S.tone(t, 0.09, { type: 'triangle', f0: 320 + 40 * n, f1: 290 + 40 * n, gain: 0.12, attack: 0.002 }); },
  cqCrack(S, t) { S.burst(t, { dur: 0.025, f: 2200, q: 2, gain: 0.46 }); S.burst(t + 0.01, { dur: 0.07, f: 620, q: 2.6, gain: 0.4 }); S.thump(t, { f0: 210, f1: 60, dur: 0.2, gain: 0.44 }); cqClink(S, t + 0.01, 1180, 0.07); },
  cqStuck(S, t) { S.thump(t, { f0: 160, f1: 52, dur: 0.18, gain: 0.4 }); S.burst(t, { dur: 0.05, f: 1100, f1: 300, type: 'lowpass', gain: 0.3 }); for (let i = 0; i < 6; i++) S.tone(t + 0.045 * i, 0.06, { type: 'triangle', f0: 240, f1: 230, gain: 0.07 * Math.pow(0.7, i), attack: 0.002 }); cqClink(S, t, 900, 0.05); },
  cqCreak(S, t, o = {}) { const n = (o && o.n) || 0; S.scrape(t, { dur: 0.34, f0: 170 + 26 * n, f1: 260 + 60 * n, q: 9, gain: 0.16 + 0.03 * n, flutter: 22 + 5 * n, peak: 0.6 }); },
  cqRound(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.36, f0: 200, fp: 640 + 120 * n, f1: 200, q: 0.8, gain: 0.26, peak: 0.55, pan: 0.5 }); },
  cqBoot(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 170 - 20 * n, f1: 42, dur: 0.24, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 700, q: 1.2, gain: 0.4 }); cqLoose(5, 0.3, 0.03)(S, t + 0.03); },
  cqLand(S, t) { S.thump(t, { f0: 120, f1: 42, dur: 0.24, gain: 0.44 }); cqLoose(9, 0.5, 0.04)(S, t + 0.02); },
  cqPull(S, t) { S.scrape(t, { dur: 0.2, f0: 220, f1: 620, q: 3, gain: 0.18, flutter: 60, peak: 0.8 }); S.burst(t + 0.14, { dur: 0.1, f: 800, f1: 200, type: 'lowpass', gain: 0.24 }); },
  cqTwang(S, t) { S.thump(t, { f0: 180, f1: 34, dur: 0.5, gain: 0.7 }); for (let i = 0; i < 9; i++) S.tone(t + 0.035 * i, 0.09, { type: 'triangle', f0: 150 + 26 * (i % 2), f1: 132 + 26 * (i % 2), gain: 0.2 * Math.pow(0.78, i), attack: 0.002 }); S.swish(t, { dur: 0.7, f0: 260, fp: 1500, f1: 420, q: 0.8, gain: 0.3, peak: 0.3, pan: 0 }); cqLoose(8, 0.5, 0.04)(S, t); },
  cqFall(S, t, o = {}) { const s = o && o.n ? 0.5 : 0.75; S.tone(t, s, { type: 'sine', f0: 720, f1: 210, gain: 0.09, attack: 0.1 }); S.swish(t, { dur: s, f0: 300, fp: 900, f1: 1500, q: 0.9, gain: 0.2, peak: 0.95, pan: 0 }); },
  cqSplit(S, t) { S.thump(t, { f0: 150, f1: 24, dur: 0.9, gain: 0.95 }); S.burst(t, { dur: 0.4, f: 1800, f1: 120, type: 'lowpass', gain: 0.7 }); S.burst(t, { dur: 0.04, f: 4200, q: 1.2, gain: 0.4 }); cqClink(S, t, 620, 0.12); cqClink(S, t + 0.02, 930, 0.08); S.scrape(t + 0.08, { dur: 0.7, f0: 160, f1: 70, q: 2, gain: 0.3, flutter: 18, peak: 0.2 }); for (let i = 0; i < 14; i++) S.burst(t + 0.2 + 0.07 * i + Math.random() * 0.04, { dur: 0.03, f: 500 + 900 * Math.random(), q: 4, gain: 0.12 * (1 - i / 16) }); },
  cqLost(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 1.6, gain: 0.34 }); for (const [f, g] of [[820, 0.14], [1240, 0.1], [2060, 0.06]]) S.tone(t, 0.6, { type: 'triangle', f0: f, f1: f * 0.98, gain: g, attack: 0.001 }); S.swish(t + 0.04, { dur: 0.5, f0: 500, fp: 1300, f1: 500, q: 1, gain: 0.14, peak: 0.5, pan: 0.2 }); },
  cqClang(S, t) { for (const [f, g] of [[660, 0.16], [1010, 0.1], [1730, 0.07]]) S.tone(t, 0.7, { type: 'triangle', f0: f, f1: f * 0.985, gain: g, attack: 0.001 }); S.thump(t, { f0: 120, f1: 60, dur: 0.14, gain: 0.3 }); },
});
