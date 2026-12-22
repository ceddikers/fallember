'use strict';
// THE TWO AS ONE (plan 50): the attacks of its second form, as they are drawn (when they land: asone-moves.js; what they share with the first
// form's: asone-acts.js). It is off the floor in all of them, and goes where it likes: a.asoK its road, [time, x, y, up, how it gets there].

const asoFolk = () => View.F.living('hero').filter(h => !h.off), asoMidX = a => a.asoPx || (a.asoPx = (() => { const L = asoFolk(); return L.length ? L.reduce((n, h) => n + h.x, 0) / L.length : 210; })());
const asoAt2 = (b, up = 26) => { const v = b && b.tgt && View.of(b.tgt); return v ? { x: v.x, y: v.y + (v.lift || 0) - up, fy: v.y, v } : null; };          // (where they are now: some of these carry them off)
const asoRoad = (K, T) => { if (T <= K[0][0]) return { x: K[0][1], y: K[0][2], up: K[0][3], vx: 0 }; let i = 1; while (i < K.length - 1 && T > K[i][0]) i++; const A = K[i - 1], B = K[i], k = saiU(T, A[0], B[0]), e = B[4] === 'in' ? k * k : B[4] === 'out' ? easeOut(k) : B[4] === 'lin' ? k : smooth(k); return { x: lerp(A[1], B[1], e), y: lerp(A[2], B[2], e), up: lerp(A[3], B[3], e), vx: T < B[0] ? B[1] - A[1] : 0 }; };
// (stopped partway: it goes home from wherever it is)
const asoGo = (a, K, T) => { if (!asoRun(a)) return asoRoad(K, T); const z = asoLast(a) + 0.35; if (T <= z) return asoRoad(K, T); const o = asoRoad(K, z), k = saiS(T, z, z + 0.9), u = a.actor; return { x: lerp(o.x, u.x, k), y: lerp(o.y, u.y, k), up: o.up * (1 - k), vx: 0 }; };
const asoMe = (a, K, v, T, flip = null) => { const P = asoGo(a, K, T); return { x: Math.round(P.x), y: Math.round(P.y), up: Math.round(P.up), flip: typeof flip === 'function' ? flip(P) : flip }; };
// five thin cuts side by side: her wing (or his) going through somebody. an which way, R how long
FX_KINDS.asoCut5 = (q, e, u, dt) => {
  const a = e.an * D2R, c = Math.cos(a), s = Math.sin(a), d = e.d || 1; for (let i = 0; i < 5; i++) {
    const z = dt - i * 0.018, k = clamp(z / 0.08, 0, 1), o = clamp((z - 0.09) / 0.36, 0, 1); if (z < 0 || o >= 1) continue; const R = e.R * (1 - 0.1 * Math.abs(i - 2)), off = (i - 2) * 9; let n = 0;
    for (let j = -R; j < -R + 2 * R * k; j++) { const f = j / R, b = off + 12 * d * (1 - f * f), w = 3.4 * (1 - f * f) * (1 - o); if (f < -1 + 2 * o * 0.9 || (o > 0.3 && hash2(j | 0, i, e.seed) < o)) continue; const x = e.x + c * j - s * b, y = e.y + s * j + c * b; for (let m = -w; m <= w; m++) saiPx(q, x - s * m, y + c * m, asoHot(Math.abs(m) / (w + 0.4) * 1.5 + o * 3 + (1 - k) * 0.5, e.his), 1, 1); if (++n % 9 === 0 && o > 0) saiPx(q, x + c * o * 40 * hash2(j | 0, i, 5), y + s * o * 40 + 20 * o * o, asoHot(2 + o * 2, e.his)); }
  }
}; FX_FLOOR.add('asoCut5');

// ================================================================ ORBIT: five pieces of a sword going round it
const asoOrbK = a => a.asoK || (a.asoK = (() => { const t = a.t0, u = a.actor, x = clamp(asoMidX(a) + 22, 170, 330), L = a.blows.map(b => b.L), N = L[L.length - 1]; return [[t + 0.55, u.x, u.y, 0], [t + 1.5, x, u.y - 42, 62, 'io'], [N - 0.9, x, u.y - 42, 66, 'lin'], [N - 0.2, x + 34, u.y - 42, 84], [N, x + 34, u.y - 42, 66, 'in'], [N + 0.5, x + 34, u.y - 42, 66, 'lin'], [N + 1.6, u.x, u.y, 0, 'io']]; })());
function asoOrbAt(a, i, T) {          // piece i: { x, y, an, k how far round it has got its full speed, front }
  const v = View.of(a.actor), L = a.blows.map(b => b.L), t0 = a.t0 + 0.6, N = a.t0 + ASM_ORB[4], cut = asoRun(a), G = asoGo(a, asoOrbK(a), T), C = { x: G.x, y: G.y - G.up - 108 }, back = cut ? asoLast(a) + 0.45 : N + 0.55;
  const ring = z => { const s = Math.max(0, z - t0), w = i / 5 * TAU + 1.2 * s + 1.05 * s * s * (s < 3 ? 1 : 0) + (s >= 3 ? 9.45 + 7.5 * (s - 3) : 0), k = saiS(z, t0, t0 + 1), q = 1 - saiS(z, back, back + 0.6), X = lerp(24, 168, k * q), Y = lerp(24, 42, k * q), h = lerp(0, 46, k * q); return { x: C.x + Math.cos(w) * X, y: C.y + h + Math.sin(w) * Y, an: Math.atan2(Math.cos(w) * Y, -Math.sin(w) * X) / D2R, front: Math.sin(w) > 0 }; };
  const O = ring(T); if (i < 4 && L[i] && !(cut && i >= a.bi)) { const l = L[i], B = asoHit(a.blows[i]); if (B && T > l - 0.26 && T < l + 0.6) { const A = ring(l - 0.26), d = Math.atan2(B.y - A.y, B.x - A.x), P = { x: B.x + Math.cos(d) * 74, y: Math.min(B.y + Math.sin(d) * 60, B.fy + 8) }, an = d / D2R; if (T < l) { const k = Math.pow(saiU(T, l - 0.26, l), 1.8); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), an, front: false, hot: 1 }; } const k = easeOut(saiU(T, l, l + 0.14)), r = saiS(T, l + 0.14, l + 0.6), X = lerp(B.x, P.x, k), Y = lerp(B.y, P.y, k); return { x: lerp(X, O.x, r), y: lerp(Y, O.y, r), an: an + 360 * r, front: false, hot: 1 - r }; } }
  const E = a.blows[4], B = !cut && E && asoHit(E); if (B && T > N - 1.15) { const j = T - (N - 1.15) - i * 0.06, k = saiS(j, 0, 0.5), up = 26, dn = B.fy - 12 - 4 * SHR_STEP, f = Math.pow(saiU(T, N - 0.15, N), 1.7), q = T > N + 0.5 ? saiS(T, N + 0.5 + i * 0.05, N + 1.1 + i * 0.05) : 0, S = { x: B.x, y: lerp(up, dn, f) + i * SHR_STEP }; let da = ((90 - O.an) % 360 + 540) % 360 - 180; return { x: lerp(lerp(O.x, S.x, k), O.x, q), y: lerp(lerp(O.y, S.y, k), O.y, q), an: lerp(O.an + da * k, O.an, q), front: k < 0.5 && O.front, hot: k * (1 - q), sword: k > 0.95 && q === 0 }; }
  return O;
}
const asoOrbDraw = front => (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), end = (asoRun(a) ? asoLast(a) + 1.05 : a.t0 + ASM_ORB[4] + 1.35); if (T >= end) return; const al = saiU(T, a.t0 + 0.6, a.t0 + 0.75);
  for (let i = 0; i < 5; i++) { const P = asoOrbAt(a, i, T); if (!!P.front !== front) continue; let o = P; for (let j = 1; j < 16; j++) { const O = asoOrbAt(a, i, T - j * 0.011), m = Math.hypot(O.x - o.x, O.y - o.y), n = Math.ceil(m); if (m > 90) break; for (let k = 0; k < n; k += 1) { if (hash2(j * 40 + k, i, 5) < j / 19) continue; const w = P.hot ? Math.max(1, 4 - (j >> 2)) : j < 5 ? 2 : 1; saiPx(q, lerp(o.x, O.x, k / n), lerp(o.y, O.y, k / n) - (w >> 1), asoHot((P.hot ? 0.2 : 1.4) + j * 0.24, true), 1, w); } o = O; } shrLoose(q, P.x, P.y, P.an, i === 4, al); }
};
FX_KINDS.asoOrbB = asoOrbDraw(false); FX_FLOOR.add('asoOrbB'); FX_KINDS.asoOrbF = asoOrbDraw(true);
ASO_ACTS.asoOrbit = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, N = at(ASM_ORB[4]);
    if (due('o', at(0.6))) { const T = at(0.6); for (const k of ['asoOrbB', 'asoOrbF']) Fx.kind(k, { a, t0: T, life: 99 }); play('shrOpenW', T - 0.05); play('shrRush', T); Fx.kind('asoGale', { x: u.x, y: u.y - 60, seed: sd(1), t0: T, life: 0.9 }); for (let i = 0; i < 5; i++) play('shrClack', T + i * 0.07, { i }); play('asoDown', at(0.9), { dur: 1.6 }); }
    B.forEach((b, i) => {
      const L = b.L, h = asoHit(b); if (!live(i) || !h) return; if (i < 4) {
        if (due('r' + i, L - 0.24)) play('shrRush', L - 0.24, { soft: true });
        if (due('h' + i, L)) { const P = asoOrbAt(a, i, L - 0.02), an = P.an; Fx.kind('asoTearHit', { x: h.x, y: h.y, an, R: 58, his: true, n: 28, t0: L, life: 0.46, seed: sd(i) }); Fx.kind('asoTearHit', { x: h.x, y: h.y, an: an + 90, R: 24, his: true, n: 0, t0: L + 0.02, life: 0.3, seed: sd(i + 7) }); light(h.x, h.y, 110, L, 0.24, 0.6, true); shake(L, 3 + i * 0.5, 0.18); play('shrCut', L, { i }); }
      } else {
        if (due('up', N - 1.1)) { for (let j = 0; j < 5; j++) play('shrClack', N - 0.7 + j * 0.06, { i: j }); play('saiHush', N - 0.6, { dur: 0.4 }); play('asoRise', N - 1.05, { dur: 0.8, low: true }); }
        if (due('h4', L)) { Fx.kind('asoSlitB', { a, x: h.x, y: h.fy - 66, h: 96, w: 13, an: 90, t0: L, T0: L, T1: L + 0.5, hot: T => 1 - saiU(T, L, L + 0.5), life: 1.2 }); Fx.kind('asoTearHit', { x: h.x, y: h.fy - 40, an: 90, R: 150, his: true, n: 60, t0: L, life: 0.6, seed: sd(20) }); Fx.kind('asoSpill', { x: h.x, y: h.fy + 2, t0: L, life: 1.1 }); light(h.x, h.y, 210, L, 0.4, 0.4, true); shake(L, 9, 0.5); play('asoLand', L); play('shrCut', L, { big: true }); for (const d of [-1, 1]) for (let j = 0; j < 6; j++) Fx.dust({ x: h.x + d * j * 13, y: h.fy, dir: d, n: 5, t0: L + j * 0.025 }); }
      }
    });
  },
  at(v, T, a) { return v.u === a.actor ? asoMe(a, asoOrbK(a), v, T) : null; },
  cam(s, f, c) { return f(c.win(s, 0.5, c.E + 0.7, 0.8, 0.8), lerp(320, asoMidX(c.a) + 60, 0.6), 178, 1.08); }, dark: (s, c) => 0.45 * c.win(s, 0.4, c.E + 0.4, 0.6, 0.6),
};

// ================================================================ THE PENDULUM: how high it swings, when it is over each of them
const ASO_PY = -130;
function asoPend(a) {
  if (a.asoPe) return a.asoPe; const L = a.blows.map(b => b.L), X = asoMidX(a), A = 44, n = Math.min(4, L.length), E = [L[0] - 0.5]; for (let i = 0; i < n - 1; i++) E.push((L[i] + L[i + 1]) / 2); E.push(L[n - 1] + 0.42);
  const S = a.blows.slice(0, n).map((b, i) => { const w = b.tgt, d = i % 2 ? 1 : -1, dx = w.x - X, dy = w.y - 34 - ASO_PY, th = Math.atan2(dx, dy) / D2R; return { d, len: Math.hypot(dx, dy), ph: Math.acos(clamp(-th * d / A, -0.96, 0.96)), L: L[i] }; }); return (a.asoPe = { X, A, E, S, n, N: L[4], Z: a.blows[4] && a.blows[4].tgt, t0: a.t0 + 0.85 });
}
function asoPendAt(a, T) {          // { x y of the middle of it, r, open, th, px py where it hangs from }
  const P = asoPend(a), { E, S, n, A } = P; let th, len, px = P.X; if (T <= E[0]) { th = -S[0].d * A; len = S[0].len - 330 * (1 - easeOut(saiU(T, P.t0, E[0]))); th *= 0.75 + 0.25 * saiS(T, P.t0, E[0]); }
  else if (T >= E[n]) { const k = saiS(T, E[n], E[n] + 0.75), e = S[n - 1].d; th = e * A * Math.cos(Math.min(1, (T - E[n]) / 0.75) * Math.PI / 2) * (1 - 0.3 * k); len = lerp(S[n - 1].len, 220, k); if (P.Z) px = lerp(P.X, P.Z.x, k); if (T > E[n] + 0.75) th = 2.4 * Math.sin((T - E[n] - 0.75) * 7) * Math.exp(-(T - E[n] - 0.75) * 3); }
  else { let i = 0; while (i < n - 1 && T > E[i + 1]) i++; const s = S[i], ph = T < s.L ? s.ph * saiU(T, E[i], s.L) : s.ph + (Math.PI - s.ph) * saiU(T, s.L, E[i + 1]); th = -s.d * A * Math.cos(ph); const p = T < s.L ? S[i - 1] : S[i + 1], m = p ? lerp(s.len, p.len, T < s.L ? 0.5 - 0.5 * Math.min(1, saiU(T, E[i], s.L) * 1.6) : Math.max(0, saiU(T, s.L, E[i + 1]) * 1.6 - 0.6) * 0.5) : s.len; len = m; }
  const c = Math.cos(th * D2R), s = Math.sin(th * D2R); let x = px + s * len, y = ASO_PY + c * len; const fell = P.N && !asoRun(a) ? T - (P.N - 0.17) : -1; if (fell > 0 && P.Z) { const k = Math.pow(saiU(fell, 0, 0.17), 1.8); y = lerp(y, P.Z.y - 30, k); x = P.Z.x; }
  return { x, y, r: 76, open: -90 - th, mt: 0.3, mq: 0.94, sx: 1, sy: 1, th, px, py: ASO_PY, fell };
}
FX_KINDS.asoThread = (q, e, u, dt, t) => {          // the thread it hangs on
  const a = e.a, T = saiDT(e, dt), M = asoPendAt(a, T), cut = asoRun(a), out = cut ? saiU(T, asoLast(a) + 0.2, asoLast(a) + 0.8) : 0; if (out >= 1 || M.fell > 0.5) return; const w = M.open * D2R, X = M.x - Math.cos(w) * 30, Y = M.y - Math.sin(w) * 30, dx = M.px - X, dy = M.py - Y, n = Math.ceil(Math.hypot(dx, dy)), sn = M.fell > 0 ? M.fell : 0;
  for (let i = 0; i < n; i++) { const f = i / n; if (hash2(i, 4, 7) < out) continue; let x = X + dx * f, y = Y + dy * f; if (sn) { y = y * (1 - sn * 1.6) - 260 * sn; x += 11 * Math.sin(i * 0.11 + sn * 40) * (1 - f) * Math.min(1, sn * 8); if (hash2(i, 2, 3) < sn * 2.4) continue; } const g = ((i * 0.02 - T * 1.6) % 1 + 1) % 1; saiPx(q, x, y, g < 0.08 ? '#ffffff' : asoHot(0.6 + (i % 5 === 0 ? 1.4 : 0) + out * 2, false), g < 0.08 ? 2 : 1, 1); if (i % 3 === 0) saiPx(q, x + 1, y, '#a87848', 1, 1); }
}; FX_FLOOR.add('asoThread');
// the wind off it: long thin curves, left where its edge went
FX_KINDS.asoWake = (q, e, u, dt) => { const a = e.a, T = saiDT(e, dt); for (let m = 0; m < 5; m++) for (let j = 0; j < 46; j++) { const Z = T - j * 0.007 - 0.01; if (Z < e.t0 || hash2(j, m, Math.floor(T * 30)) < j / 46) continue; const M = asoPendAt(a, Z); if (M.fell > 0) continue; const s = Math.sin(M.open * D2R), c = Math.cos(M.open * D2R), r = M.r * (0.5 + 0.12 * m); saiPx(q, M.x - c * r, M.y - s * r, asoHot(1 + j * 0.08 + m * 0.2, false), m > 2 && j < 12 ? 2 : 1, 1); } }; FX_FLOOR.add('asoWake');
ASO_ACTS.asoSwing = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, P = asoPend(a), N = P.N, T0 = P.t0;
    if (due('o', T0)) { Fx.kind('asoThread', { a, t0: T0, life: 99 }); Fx.kind('asoWake', { a, t0: T0, life: (N || asoLast(a)) - T0 }); Fx.kind('saiBladeB', { a, at: T => asoPendAt(a, T), al: T => (asoRun(a) ? 1 - saiU(T, asoLast(a) + 0.2, asoLast(a) + 0.7) : 1), n: 8, t0: T0, T1: N && B[4] ? N + 0.62 : 1e9, life: 99 }); play('saiMoonUp', T0); play('asoNear', T0, { dur: 1.3 }); }
    if (due('h', at(0.4))) play('saiTurn', at(0.5)); P.S.forEach((s, i) => { if (live(i) && due('w' + i, P.E[i] + 0.1)) play('saiWhoom', s.L - 0.24, { i }); });
    B.forEach((b, i) => {
      const L = b.L, h = asoHit(b); if (!live(i) || !h) return; if (i < 4) { if (due('h' + i, L)) { const d = P.S[i].d; Fx.kind('saiCut', { x: h.x - d * 6, y: h.y - 2, R: 68, w: 0.24, open: -90, an: d > 0 ? 0.2 : Math.PI - 0.2, n: 34, t0: L, life: 0.5, seed: sd(i) }); Fx.kind('asoTearHit', { x: h.x, y: h.y + 4, an: d > 0 ? 8 : 172, R: 76, n: 30, t0: L, life: 0.46, seed: sd(i + 5) }); light(h.x, h.y, 140, L, 0.26, 0.6); shake(L, 5 + i * 0.4, 0.26); play('saiCutS', L, { i }); for (let j = 0; j < 5; j++) Fx.dust({ x: h.x + d * j * 18, y: h.fy, dir: d, n: 4, t0: L + j * 0.02 }); } return; }
      if (due('hu', L - 1)) play('saiHush', L - 0.8, { dur: 0.6 }); if (due('sn', L - 0.18)) { play('saiBell', L - 0.18, { i: 5 }); Fx.kind('saiGlint', { x: h.x, y: 60, r: 18, t0: L - 0.2, life: 0.25 }); }
      if (due('h4', L)) { Fx.kind('asoTearHit', { x: h.x, y: h.fy - 6, an: 0, R: 190, n: 40, t0: L, life: 0.6, seed: sd(20) }); Fx.kind('asoTearHit', { x: h.x, y: h.y - 30, an: 90, R: 110, n: 30, t0: L + 0.02, life: 0.5, seed: sd(21) }); Fx.kind('asoCrack', { x: h.x, y: h.fy + 3, seed: sd(22), t0: L, life: 2 }); light(h.x, h.y, 230, L, 0.45, 0.4); shake(L, 11, 0.6); play('asoLand', L); play('saiCutS', L, { big: true }); for (const d of [-1, 1]) for (let j = 0; j < 7; j++) Fx.dust({ x: h.x + d * j * 16, y: h.fy, dir: d, n: 5, t0: L + j * 0.025 }); }
      if (due('br', L + 0.6)) { const T = L + 0.6; Fx.kind('asoShards', { x: h.x, y: h.y + 6, R: 70, n: 80, t0: T, life: 1.2, seed: sd(23) }); for (let k = 0; k < 5; k++) play('saiBell', T + k * 0.06, { i: 4 - k, soft: true }); play('saiShutS', T); }
    });
  },
  cam(s, f, c) { return f(c.win(s, 0.7, c.E + 0.5, 0.8, 0.8), 300, 180, 1); }, dark: (s, c) => 0.42 * c.win(s, 0.4, c.E + 0.3, 0.6, 0.6),
};
// the floor opening out from a place: long thin cracks with light in them, going out
FX_KINDS.asoCrack = (q, e, u, dt) => { for (let i = 0; i < 11; i++) { let a = i / 11 * TAU + hash2(i, 1, e.seed) * 0.5, x = e.x, y = e.y; const n = 8 + 9 * hash2(i, 2, e.seed), g = n * easeOut(clamp(dt / 0.16, 0, 1)); for (let j = 0; j < g; j++) { const X = x + Math.cos(a) * 9, Y = y + Math.sin(a) * 3.2; for (let m = 0; m < 9; m++) { if (hash2(i * 99 + j * 9 + m, 6, e.seed) < u * 1.3 - 0.3) continue; const px = lerp(x, X, m / 9), py = lerp(y, Y, m / 9), w = Math.max(1, Math.round((1 - j / n) * 3)); saiPx(q, px, py, u < 0.5 ? asoHot(0.4 + u * 6 + j * 0.15, Math.cos(a) > 0) : '#0a0814', 2, w); } x = X; y = Y; a += (hash2(i, j + 5, e.seed) - 0.5) * 1.1; } } }; FX_FLOOR.add('asoCrack');

// ================================================================ THE BOAT
const ASO_UP = 24;
function asoBoatM(a, T) {          // { k how far up they are, x y of the hull, rot, sk where the sky is (0 there), cutT since it was cut }
  const t = a.t0, N = t + ASM_BOAT[4], cut = asoRun(a), x = asoMidX(a), k = saiS(T, t + 0.75, t + 2.2), z = cut ? asoLast(a) + 0.35 : N + 0.42, dn = saiU(T, z, z + 0.8); let rot = 1.6 * Math.sin(T * 1.1) * k; a.blows.slice(0, 4).forEach((b, i) => { const s = T - b.L; if (s > 0 && b.grade !== undefined && b.grade !== null) rot += (b.tgt && b.tgt.x < x ? -1 : 1) * 7 * Math.exp(-s * 2.6) * Math.sin(Math.min(s * 9, Math.PI / 2 + s * 4)); });
  return { k, x, y: 160 + 190 * (1 - saiS(T, t + 0.6, t + 1.35)) - ASO_UP * k + 2 * Math.sin(T * 1.4) * k, rot, sk: -500 * (1 - easeOut(saiU(T, t + 0.95, t + 2.15))) - 620 * Math.pow(dn, 1.5), dn, z, cutT: cut ? -1 : T - N, end: z + 0.8 };
}
// where each of them is on it
const asoAfloat = (a, u, T) => { const M = asoBoatM(a, T); if (M.k <= 0 || T > M.end + 0.2) return null; const r = M.rot * D2R, dx = u.x - M.x, up = ASO_UP * M.k - 2 * Math.sin(T * 1.4) * M.k, f = saiU(T, M.z, M.end), l = saiU(T, M.end, M.end + 0.2); return { x: u.x, y: Math.round(u.y - (up - dx * Math.sin(r)) * (1 - smooth(f))), up: Math.round(46 * Math.sin(f * Math.PI) + 4 * Math.sin(l * Math.PI)), flip: null, r: 0 }; };
const asoPuff = (x, w, s, seed) => bzNoise((x + s) / w, seed, 4) * 0.62 + bzNoise((x + s) / (w * 0.34), seed + 9, 6) * 0.38;
FX_KINDS.asoAbove = (q, e, u, dt, t) => {          // the sky up there, over a floor of cloud
  const T = saiDT(e, dt), M = asoBoatM(e.a, T), o = Math.round(M.sk); if (T > M.end + 0.1 || o <= -600) return; if (Math.abs(o) < 60) Stage.shrOff = true; q.save(); q.translate(0, o); q.fillStyle = '#07060f'; q.fillRect(-130, -130, 900, 560); q.save(); q.beginPath(); q.rect(-130, -130, 900, 560); q.clip(); shrStars(q, t); q.restore();
  const X = ASO_SKY.x - 10, Y = 112; asoCorona(q, X, Y, ASO_SKY.r + 8, 0.8, t); asoHalves(q, X, Y, ASO_SKY.r, 14, 8, t, { dim: 0.2, sl: 10 });
  for (let L = 0; L < 4; L++) { const b = 214 + L * 34, v = 14 + L * 34, C = ['#191735', '#141230', '#0f0d26', '#0a0819'][L]; for (let x = -60; x < 700; x += 2) { const h = b - 46 * asoPuff(x, 92 - L * 8, T * v, L * 13 + 3), n = 46 * asoPuff(x + 2, 92 - L * 8, T * v, L * 13 + 3), y = Math.round(h); q.fillStyle = C; q.fillRect(x, y, 2, 440 - y + 40 * asoPuff(x, 40, 0, 77)); const lit = n > b - h ? 1 : 0, f = clamp(1 - Math.abs(x - X) / 340, 0.1, 1); q.fillStyle = x < X ? (f > 0.6 ? '#c9a27e' : f > 0.3 ? '#7a5f66' : '#3a3458') : f > 0.6 ? '#b0506e' : f > 0.3 ? '#6a3558' : '#3a2a50'; if (lit || f > 0.55) q.fillRect(x, y, 2, lit ? 2 : 1); if (f > 0.5 && (x + y) % 4 === 0) q.fillRect(x, y + 4 + (x % 3), 2, 1); } }
  // (its underside, going by)
  if (o < -4 || M.dn > 0) for (let x = -60; x < 700; x += 2) { const h = 60 * asoPuff(x, 70, T * 40, 51); q.fillStyle = '#0a0819'; q.fillRect(x, 424, 2, 20 + h); q.fillStyle = '#2c2748'; q.fillRect(x, 442 + h, 2, 2); } q.restore();
}; FX_FLOOR.add('asoAbove');
function asoHullImg() {          // (painted once)
  if (asoHullImg.c) return asoHullImg.c; const c = document.createElement('canvas'), R = 180; c.width = 2 * R + 4; c.height = 2 * R + 4; const g = c.getContext('2d'), im = saiMoonImg(160, 1, 0.9); g.translate(R + 2, R + 2); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, -78, 150, 0, TAU, true); g.clip('evenodd'); g.beginPath(); g.rect(-R, -58 - 46, 2 * R, 2 * R); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(im, -R, -R, 2 * R, 2 * R); g.globalAlpha = 0.34; g.fillStyle = '#140c24'; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); return (asoHullImg.c = c);
}
FX_KINDS.asoHull = (q, e, u, dt, t) => {
  const T = saiDT(e, dt), M = asoBoatM(e.a, T); if (T > M.end + 0.5) return; const im = asoHullImg(), R = 180, al = saiS(T, e.t0, e.t0 + 0.3), p = M.cutT > 0 ? M.cutT : 0, gone = M.cutT < 0 && M.dn > 0 ? M.dn : 0;
  for (const s of p > 0 ? [-1, 1] : [0]) {
    q.save(); q.globalAlpha = al * (1 - gone); q.translate(Math.round(M.x + s * (6 + 70 * p + 60 * p * p)), Math.round(M.y + 420 * p * p * (s ? 1 : 0) + gone * 60)); q.rotate((M.rot + s * 34 * p * (0.4 + p)) * D2R); if (s) { q.beginPath(); q.rect(s < 0 ? -R - 4 : 0, -R - 4, R + 4, 2 * R + 8); q.clip(); } q.imageSmoothingEnabled = false; q.drawImage(im, -R - 2, -R - 2);
    q.lineWidth = 2; q.strokeStyle = '#fff3dc'; q.beginPath(); q.arc(0, 0, R - 1, -0.57 + 0.24, Math.PI + 0.57 - 0.24); q.stroke(); q.lineWidth = 1; q.strokeStyle = '#ffd9a8'; q.beginPath(); q.arc(0, -78, 150, 0.16, Math.PI - 0.16); q.stroke(); if (s) { q.fillStyle = s < 0 ? '#fff6dc' : '#f58aa0'; q.fillRect(s < 0 ? -2 : 0, 70, 2, R - 70); } q.restore();
  }
  // (light coming off the bottom of it: that is what is lifting them)
  if (!p && !gone) for (let i = 0; i < 80; i++) { const z = j => hash2(i, j, 41), f = (T * (0.5 + z(1)) + z(2)) % 1, a = (0.16 + 0.68 * z(3)) * Math.PI + M.rot * D2R, r = R + 2 + 70 * f; saiPx(q, M.x + Math.cos(a) * r, M.y + Math.sin(a) * r, asoHot(1 + f * 4, z(4) > 0.6), f < 0.3 ? 2 : 1, f < 0.3 ? 3 : 2); }
}; FX_FLOOR.add('asoHull');
// its road round them: in from one side, through whoever is there, and out on the other. The first from its own side; a wing to each
function asoBoatK(a) {
  if (a.asoK) return a.asoK; const t = a.t0, u = a.actor, L = a.blows.map(b => b.L), N = t + ASM_BOAT[4], X = asoMidX(a), K = [[t + 0.6, u.x, u.y, 0], [t + 2.3, u.x + 10, u.y - 30, 86, 'io']]; let d = -1;
  a.blows.slice(0, 4).forEach((b, i) => { if (b.def.grp || !b.tgt) return; const w = b.tgt, y = w.y - 4, l = L[i], out = d < 0 ? -110 : 700; if (i) K.push([l - 0.34, d < 0 ? 700 : -110, y, 96, 'lin']); else K.push([l - 0.4, u.x + 30, y, 96, 'io']); K.push([l - 0.06, w.x - d * 74, y, 44, 'lin'], [l + 0.06, w.x + d * 60, y, 44, 'lin'], [l + 0.3, out, y, 128, 'lin']); d = -d; });
            // (2026-12-23: down behind them, not on top of Sophie, who was gone from sight as she was hit)
  const yb = asoFolk().reduce((m, h) => Math.min(m, h.y), u.y) - 6, yo = yb - (u.y - 20); K.push([N - 1.15, d < 0 ? 700 : -110, u.y, 150, 'lin'], [N - 1.1, X + 1, yb, 420 + yo, 'lin'], [N - 0.62, X, yb, 158 + yo, 'out'], [N - 0.14, X, yb, 166 + yo, 'lin'], [N, X, yb, 10 + yo, 'in'], [N + 0.16, X, yb, -230 + yo, 'lin'], [N + 0.17, 1400, yb, -230 + yo, 'lin'], [N + 0.7, 1400, u.y, 330, 'lin'], [N + 0.71, u.x, u.y, 330, 'lin'], [N + 1.5, u.x, u.y, 14, 'out'], [N + 2, u.x, u.y, 0, 'io']); return (a.asoK = K);
}
// a light from each wing, left behind it on the way
FX_KINDS.asoWingTrail = (q, e, u, dt) => { const a = e.a, T = saiDT(e, dt), K = asoBoatK(a); if (asoRun(a) && T > asoLast(a) + 0.4) return; for (let m = 0; m < 7; m++) { let o = asoRoad(K, T); for (let j = 1; j < 26; j++) { const p = asoRoad(K, T - j * 0.011), D = Math.hypot(p.x - o.x, p.y - p.up - o.y + o.up); if (D > 110) break; const n = Math.ceil(D); if (n > 2) for (let i = 0; i < n; i++) { if (hash2(i + j * 50, m, 3) < j / 27) continue; const f = i / n, h = 40 + m * 14 + 4 * Math.sin(j * 0.5 + m); saiPx(q, lerp(o.x, p.x, f), lerp(o.y - o.up, p.y - p.up, f) - h, asoHot(0.8 + j * 0.14, m % 2 === 1), 1, j < 8 && m % 3 === 0 ? 3 : 1); } o = p; } } }; FX_FLOOR.add('asoWingTrail');
// (drawn before the party while it drops through them: they float higher than the row they stand on, so their own rows can't say it)
{ const d0 = View.draw; View.draw = function (q, t) { for (const v of this.vis || []) if (v && v.asoUnder && this.F && this.F.act && this.F.act.id === 'asoBoat') v.ord = { t, y: 0 }; return d0.apply(this, arguments); }; }
ASO_ACTS.asoBoat = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, N = at(ASM_BOAT[4]), G = B.findIndex(b => b.def.grp), X = asoMidX(a);
    if (due('o', at(0.6))) { const T = at(0.6); asoHullImg(); Fx.kind('asoAbove', { a, t0: T, life: 99 }); Fx.kind('asoHull', { a, t0: T, life: 99 }); Fx.kind('asoWingTrail', { a, t0: T, life: N + 0.4 - T }); Fx.kind('asoSpill', { x: X, y: 300, t0: T, life: 1 }); play('saiMoonUp', T); play('asoRise', T + 0.1, { dur: 1.6 }); shake(T, 5, 0.9); light(X, 280, 220, T, 1, 0.5); for (let i = 0; i < 9; i++) Fx.dust({ x: X + (i - 4) * 30, y: 312, dir: i < 4 ? -1 : 1, n: 6, t0: T + 0.05 * Math.abs(i - 4) }); } if (due('wd', at(1.3))) play('saiGust', at(1.3)); if (due('st', at(2.1))) play('saiStill', at(2.1), { dur: 1 });
    B.forEach((b, i) => {
      if (b.def.grp || !live(i)) return; const L = b.L, his = i % 2 === 1; if (due('w' + i, L - 0.34)) play('shrRush', L - 0.3, {}); const h = asoAt2(b);
      if (h && due('h' + i, L)) { const d = i % 2 ? 1 : -1; Fx.kind('asoCut5', { x: h.x, y: h.y, an: d > 0 ? 14 : 166, d, R: 74, his, t0: L, life: 0.7, seed: sd(i) }); Fx.kind('asoTearHit', { x: h.x, y: h.y, an: d > 0 ? 14 : 166, R: 60, his, n: 34, t0: L, life: 0.46, seed: sd(i + 6) }); light(h.x, h.y, 130, L, 0.26, 0.5, his); shake(L, 5, 0.26); play(his ? 'shrCut' : 'saiCutS', L, { i }); }
    });
    if (G >= 0 && live(G)) {
      if (due('up', N - 1.1)) { play('asoHeart', N - 0.9, { big: true }); play('saiHush', N - 0.7, { dur: 0.5 }); Fx.kind('asoBurst', { x: X, y: 96, R: 150, t0: N - 0.6, life: 0.6, seed: sd(20), thin: true }); } if (due('fa', N - 0.16)) play('shrRush', N - 0.16);
      if (due('hN', N)) { Fx.kind('asoFall', { x: X, t0: N - 0.04, life: 0.8, seed: sd(21) }); B.slice(G).forEach((b, i) => { const h = asoAt2(b); if (h) { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 90 + (h.x < X ? 24 : -24), R: 84, his: h.x > X, n: 34, t0: N + 0.02 * i, life: 0.55, seed: sd(22 + i) }); light(h.x, h.y, 120, N, 0.3, 0.4, h.x > X); } }); Fx.kind('asoShards', { x: X, y: 300, R: 70, n: 70, t0: N, life: 1.2, seed: sd(26) }); shake(N, 12, 0.7); play('asoSlam', N); play('saiShutS', N); play('shrCut', N, { big: true }); play('saiCutS', N, { big: true }); play('asoDown', N + 0.4, { dur: 0.8 }); }
    }
    if (a.done && due('ld', asoBoatM(a, 1e9).end)) { const T = asoBoatM(a, 1e9).end; asoFolk().forEach(h => { for (const d of [-1, 1]) Fx.dust({ x: h.x, y: h.y, dir: d, n: 5, t0: T }); }); play('saiStep', T); shake(T, 3, 0.2); }
  },
  at(v, T, a) { if (v.u === a.actor) { const K = asoBoatK(a), n = a.t0 + ASM_BOAT[4]; if (T > n - 1.1 && T < n + 0.4) v.asoUnder = true; else v.asoUnder = false; return asoMe(a, K, v, T, P => (Math.abs(P.vx) > 60 && T < n - 0.5 ? P.vx < 0 : null)); } return v.u.side === 'hero' ? asoAfloat(a, v.u, T) : null; },
  cam(s, f, c) { return f(c.win(s, 0.4, c.E + 0.5, 0.9, 0.8), 300, 182, 1 + 0.06 * saiS(s, c.E - 0.6, c.E)); },
};
// a line from the top of the sky to the bottom, his and hers side by side, gone thread by thread
FX_KINDS.asoFall = (q, e, u, dt) => { const w = 15 * Math.pow(1 - u, 2) * Math.min(1, dt / 0.04 + 0.3); for (let y = -40; y < 400; y += 2) { if (hash2(y, 3, e.seed) < u * 1.2 - 0.3) continue; const z = w * (0.8 + 0.4 * hash2(y >> 3, 5, e.seed)); for (let j = 0; j < z; j++) { saiPx(q, e.x - 1 - j, y, asoHot(j / z * 3 + u * 3, false), 1, 2); saiPx(q, e.x + j, y, asoHot(0.4 + j / z * 3 + u * 3, true), 1, 2); } } for (let i = 0; i < 90; i++) { const z = k => hash2(i, k, e.seed), s = z(1) < 0.5 ? -1 : 1, v = (60 + 300 * z(2)) * (1 - Math.exp(-dt * 4)) / 4, y = z(3) * 400 - 20 - 60 * dt, l = (1 - u) * 12 * z(4); for (let j = 0; j < l; j++) saiPx(q, e.x + s * (v + j), y, asoHot(u * 3 + j * 0.2, s > 0), 1, 1); } }; FX_FLOOR.add('asoFall');

// ================================================================ NEW MOON, FULL MOON: the line between the two halves of the world
// asoLine(a, T) { x where it is, an how it leans, l r what is on each side of it (1 the moon, 0 the night), d which way it is going, big the disc's size, tilt }
function asoLineK(a) {
  if (a.asoLn) return a.asoLn; const t = a.t0, X = asoMidX(a), G = ASM_NEW.slice(0, 5).map(s => t + s), N = t + ASM_NEW[5], K = [[t + 1.5, 320, 'lin'], [t + 1.9, 320, 'lin'], [G[0] - 0.46, 604, 'io']]; let d = -1; G.forEach((L, i) => { const A = d < 0 ? 604 : 34, B = d < 0 ? 34 : 604, v = X; K.push([L - 0.24, A, 'lin'], [L, v, 'in'], [L + (d < 0 ? 0.12 : 0.24), B, 'out']); d = -d; }); K.push([N - 1.75, 34, 'lin'], [N - 1.05, 320, 'io']); return (a.asoLn = { K, G, N });
}
function asoLine(a, T) {
  const { K, G, N } = asoLineK(a), X = z => { if (z <= K[0][0]) return K[0][1]; let i = 1; while (i < K.length - 1 && z > K[i][0]) i++; const A = K[i - 1], B = K[i], k = saiU(z, A[0], B[0]); return lerp(A[1], B[1], B[2] === 'in' ? Math.pow(k, 1.8) : B[2] === 'out' ? easeOut(k) : B[2] === 'io' ? smooth(k) : k); }, x = X(T), v = (x - X(T - 0.02)) / 0.02;
  // (to the left of it the moon, to the right the night. Pushed all the way right, it is all moon; all the way left, all night)
  return { x, v, an: clamp(v * 0.012, -17, 17), N };
}
const asoEnd = a => (asoRun(a) ? asoLast(a) + 0.4 : a.t0 + ASM_NEW[5] + 0.75);
FX_KINDS.asoWorld = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), s = T - a.t0, { N } = asoLineK(a), cut = asoRun(a), z = asoEnd(a), home = saiS(T, z, z + 0.95), grow = Math.pow(saiU(s, 0.95, 1.75), 1.6), S = ASO_SKY, BIG = 470; if (home >= 1) return; const turn = T > N - 0.6 && !cut ? 180 * Math.pow(saiU(T, N - 0.6, N), 2.2) : 0;
  if (grow >= 1 && home <= 0) Stage.shrOff = true; q.save(); if (grow < 1 || T > N - 1.04 || home > 0) {          // (a disc: it comes out of the sky, turns over, and goes back to it)
    const w = Math.min(grow, 1 - home), r = lerp(S.r, BIG, w), x = lerp(S.x, 320, Math.min(1, w * 1.3)), y = lerp(S.y, 180, Math.min(1, w * 1.3)), g = lerp(14, 0, w), tl = turn + (cut ? 0 : 180 * home) + 8 * (1 - w); if (w < 1) asoCorona(q, x, y, r + 4, 0.8 + 0.8 * w * (1 - w) * 4, t);
    const c0 = cut && home > 0 ? asoLine(a, z).x : null; if (c0 != null && home < 0.2) { asoWorldDraw(q, a, z, t, e); q.globalAlpha = home / 0.2; } asoHalves(q, x, y, r, g, tl, t, { R: 200, sh: 0.9, dim: 0.16 }); if (T > N - 1.04 && !home && !cut) { const b = saiU(T, N - 0.6, N), an = (tl + 90) * D2R; for (let i = -BIG; i < BIG; i += 1) { const k = 2 + 3 * b + (T > N ? 8 * Math.max(0, 1 - (T - N) / 0.25) : 0); saiPx(q, x + Math.cos(an) * i - k / 2, y + Math.sin(an) * i - k / 2, i % 7 ? '#fffbea' : '#ffd6e0', k, k); } }
  } else asoWorldDraw(q, a, T, t, e);
  q.restore();
}; FX_FLOOR.add('asoWorld');
function asoWorldDraw(q, a, T, t, e) {
  const M = asoLine(a, T), tn = Math.tan(M.an * D2R), xa = y => M.x - (y - 180) * tn, im = saiMoonImg(200, 1, 0.9); asoNight(q, t, 320, 180, 470); const A = -90, B = 450; q.save(); q.beginPath(); q.moveTo(-150, A); q.lineTo(xa(A), A); q.lineTo(xa(B), B); q.lineTo(-150, B); q.closePath(); q.clip(); q.imageSmoothingEnabled = false; q.drawImage(im, -150, -290, 940, 940); q.globalAlpha *= 0.16; q.fillStyle = '#0a0612'; q.fillRect(-150, A, 940, B - A); q.restore();
  // the line: the edge of his sword, as tall as the sky
  const f = Math.min(1, Math.abs(M.v) / 900), d = Math.sign(M.v) || 1; for (let y = A; y < B; y++) { const x = xa(y), w = 2 + 5 * f; saiPx(q, x - w / 2, y, '#ffffff', w, 1); saiPx(q, x + w / 2, y, '#f58aa0', 1 + 2 * f, 1); saiPx(q, x - w / 2 - 1 - 2 * f, y, '#ffd9a0', 1 + 2 * f, 1); if (f > 0.2 && hash2(y, Math.floor(T * 30), 3) < 0.5) { const l = f * 90 * hash2(y, Math.floor(T * 30), 4); for (let j = 4; j < l; j += 1) if (hash2(j, y, 5) > j / l) saiPx(q, x - d * j, y, asoHot(j / l * 4, d < 0), 1, 1); } }
}
const asoNewAt = (a, v, T) => { const u = a.actor, s = T - a.t0, { N } = asoLineK(a), z = asoEnd(a), k = saiS(s, 0.9, 1.9), h = saiS(T, z + 0.2, z + 1.3), M = asoLine(a, Math.min(T, z)), x = lerp(lerp(u.x, M.x, k), u.x, h), mid = saiS(T, N - 1.6, N - 1), up = lerp(30 * k, 74, mid) * (1 - h), m = T < N - 1.7 && s > 1.95; return { x: Math.round(x), y: Math.round(lerp(u.y, u.y - 14, k * (1 - h))), up: Math.round(up), flip: m && Math.abs(M.v) > 40 ? M.v < 0 : m ? (v.asoFl != null ? v.asoFl : null) : null }; };
ASO_ACTS.asoNew = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, { G, N } = asoLineK(a), E = B.filter(b => b.def.grp === 6);
    if (due('o', at(0.9))) { const T = at(0.9); Fx.kind('asoWorld', { a, t0: T, life: 99 }); play('asoHeart', at(0.2), { big: true }); play('asoHeart', at(0.65), { big: true, i: 1 }); play('asoRise', T, { dur: 0.9 }); play('asoDark', at(1.7)); shake(at(1), 5, 0.8); }
    if (due('w', at(1.95))) play('saiWhoom', at(2), { i: 0 });
    G.forEach((L, g) => { const H = B.filter(b => b.def.grp === g + 1), i0 = H.length ? H[0].i : -1; if (i0 < 0 || !live(i0)) return; const d = g % 2 ? 1 : -1; if (due('r' + g, L - 0.24)) { play('shrRush', L - 0.2); play('saiWhoom', L - 0.2, { i: g }); }
      if (due('h' + g, L)) { H.forEach((b, i) => { const h = asoAt2(b); if (!h) return; Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 90 + d * 14, R: 74, his: d < 0, n: 32, t0: L + i * 0.02, life: 0.46, seed: sd(g * 4 + i) }); Fx.kind('asoTearHit', { x: h.x, y: h.y, an: d > 0 ? 0 : 180, R: 46, his: d < 0, n: 14, t0: L + i * 0.02, life: 0.36, seed: sd(g * 4 + i + 30) }); }); light(asoMidX(a), 250, 180, L, 0.26, 0.4, d < 0); shake(L, 5 + g * 0.6, 0.26); play(d < 0 ? 'shrCut' : 'saiCutS', L, { i: g }); } });
    if (E.length && live(E[0].i)) {
      if (due('tn', N - 0.62)) { play('asoDown', N - 1.2, { dur: 0.6 }); play('saiHush', N - 0.9, { dur: 0.3 }); play('asoNear', N - 0.6, { dur: 0.6 }); }
      if (due('hN', N)) { E.forEach((b, i) => { const h = asoAt2(b); if (!h) return; for (const s of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: s ? 58 : 122, R: 118, his: !!s, n: 40, t0: N + s * 0.03 + i * 0.01, life: 0.65, seed: sd(50 + i * 2 + s) }); light(h.x, h.y, 150, N, 0.36, 0.35, i % 2 === 0); }); Fx.kind('asoShards', { x: 320, y: 180, R: 320, n: 150, t0: N, life: 1.5, seed: sd(60) }); Fx.kind('asoRipWorld', { t0: N, life: 0.7, seed: sd(61) }); shake(N, 14, 0.9); play('asoSlam', N); play('asoLand', N); play('shrCut', N, { big: true }); play('saiCutS', N, { big: true }); play('saiShutS', N); for (let k = 0; k < 6; k++) play('saiBell', N + 0.1 + k * 0.08, { i: 5 - k, soft: true }); }
    }
    if (a.done && due('hm', asoEnd(a) + 0.95)) { const T = asoEnd(a) + 0.95; play('asoDark', T); shake(T, 4, 0.3); }
  },
  at(v, T, a) { if (v.u !== a.actor) return null; const P = asoNewAt(a, v, T); v.asoFl = P.flip; return P; },
  cam(s, f, c) { return f(c.win(s, 0.7, c.E + 0.9, 0.7, 0.8), 320, 180, 1); },
};
// the whole picture split, for a moment, along the line it turned on: rays from the middle to the edges, hers and his
FX_KINDS.asoRipWorld = (q, e, u, dt) => { for (let i = 0; i < 150; i++) { const z = k => hash2(i, k, e.seed), a = z(1) * TAU, r0 = 90 + 60 * z(2) + 420 * easeOut(clamp(dt / 0.35, 0, 1)) * (0.4 + z(3)), l = 70 * (1 - u) * z(4); for (let j = 0; j < l; j++) { const r = r0 - j; saiPx(q, 320 + Math.cos(a) * r, 180 + Math.sin(a) * r, asoHot(u * 3 + j / l * 2, Math.cos(a) < 0), z(5) > 0.7 ? 2 : 1, 1); } } }; FX_FLOOR.add('asoRipWorld');
// (what it does, it does up there: no far-off blur over the top of the picture while it does)
{ const k0 = ART.asone.blurK; ART.asone.blurK = function (v, t) { const a = View.F && View.F.act; if (a && a.actor === v.u && ['asoOrbit', 'asoSwing', 'asoBoat', 'asoNew', 'asoSplit', 'asoHalf', 'asoAll'].includes(a.id)) { const T = View.dispTime(a, t), z = a.done ? asoLast(a) + 1.1 : 1e9; return 1 - 0.92 * saiS(T, a.t0 + 0.2, a.t0 + 0.8) * (1 - saiS(T, z, z + 0.6)); } return k0.apply(this, arguments); }; }
{ const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); if (this.F && this.F.units.some(asoIs)) saiMoonSoon(200, 1, 0.9); return r; }; }

// ================================================================ LET GO (asked for 2026-12-13: "a move or two where they split mid move and
// reform"; the first form's is Half Moon). It comes at somebody as one, and what goes past them is two. Each cuts one of you on the way round;
// they run into each other in the air and it is one again, coming down. It splits on the next one too, and they go round whoever is last, closer
// and quicker, till there is no room between them but for that one
function asoApart(a) {
  if (a.asoAp) return a.asoAp; const u = a.actor, t = a.t0, L = ASM_APART.map(s => t + s), W = a.blows.map(b => b.tgt), X = asoMidX(a), w = i => W[i] || W[0], cl = x => clamp(x, 14, 626), J = L[3] - 0.62, jy = u.y - 74;
  const A = w(0), B = w(1), C = w(2), D = w(3), Z = w(4), K = [[t + 0.45, u.x, u.y, 0], [t + 0.95, u.x + 30, u.y - 12, 74, 'out'], [L[0] - 0.4, u.x + 36, u.y - 12, 80, 'lin'], [L[0], A.x + 10, A.y - 5, 8, 'in'], [L[0] + 0.1, A.x - 6, A.y - 5, 8, 'lin'], [J - 0.02, X, u.y - 20, 54, 'lin'], [J + 0.26, X + 8, u.y - 20, 92, 'out'], [L[3], D.x + 10, D.y - 5, 10, 'in'], [L[3] + 0.1, D.x, D.y - 5, 10, 'lin'], [L[4] - 0.02, Z.x + 6, Z.y - 8, 8, 'lin'], [L[4] + 0.6, Z.x + 10, Z.y - 8, 26, 'out'], [L[4] + 1.7, u.x, u.y, 0, 'io']];
  // (from where it was: he goes on past them, she the other way; then through one each, and up into each other)
  const him = [[L[0], A.x - 8, A.y], [L[0] + 0.2, cl(A.x - 96), A.y - 10, 'out'], [L[1] - 0.2, cl(B.x - 104), B.y, 'io'], [L[1], B.x - 16, B.y, 'in'], [L[1] + 0.16, cl(B.x + 104), B.y, 'out'], [J - 0.36, cl(B.x + 118), B.y, 'lin'], [J, X + 6, jy, 'in']], her = [[L[0], A.x + 10, A.y], [L[0] + 0.24, cl(A.x + 112), A.y - 6, 'out'], [L[2] - 0.22, cl(C.x + 108), C.y, 'io'], [L[2], C.x + 16, C.y, 'in'], [L[2] + 0.16, cl(C.x - 100), C.y, 'out'], [J - 0.16, cl(C.x - 108), C.y, 'lin'], [J, X - 6, jy, 'in']];
  const q0 = L[3] + 0.42, round = (s, T) => { const k = saiU(T, q0, L[4]), R = lerp(158, 10, Math.pow(k, 1.35)), g = s + TAU * (0.5 * k + 2.3 * k * k); return { x: Z.x + Math.cos(g) * R, y: Z.y - 2 + Math.sin(g) * R * 0.3 - 10 * Math.sin(k * Math.PI) }; };
  const pos = (his, T) => { if (T < J + 0.01) return asoRoadAt(his ? him : her, T); const s = his ? Math.PI : 0, o = { x: D.x + (his ? -10 : 10), y: D.y }, z = round(s, q0); if (T < q0) { const k = easeOut(saiU(T, L[3], q0)); return { x: lerp(o.x, z.x, k), y: lerp(o.y, z.y, k) - 46 * Math.sin(k * Math.PI) }; } return round(s, T); };
  return (a.asoAp = { K, pos, win: [[L[0], J], [L[3], L[4]]], cut: [L[1], L[2]], L, J, Z, q0 });
}
const asoApartDraw = his => (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), R = asoApart(a), run = asoRun(a); if (run && T > asoLast(a) + 0.02) return; if (!R.win.some(([s, z]) => T >= s && T < z)) return; const S = his ? ASO_HIM : ASO_HER, P = R.pos(his, T), O = R.pos(his, T - 0.02), vx = (P.x - O.x) / 0.02, s = T - R.cut[his ? 0 : 1], mix = (A, Z, k) => asoMixP(A, Z, clamp(k, 0, 1)), last = T > R.L[3], k = his ? 'shroud' : 'saint';
  let p = S.run; if (!last && s > -0.36 && s < 0.5) p = s < -0.18 ? mix(S.run, S.g, (s + 0.36) / 0.18) : s < -0.05 ? S.g : s < 0.03 ? mix(S.g, S.k, (s + 0.05) / 0.05) : s < 0.16 ? mix(S.k, S.f, (s - 0.03) / 0.08) : mix(S.f, S.run, (s - 0.2) / 0.24); if (last && T > R.L[4] - 0.3) p = mix(S.run, S.g, (T - R.L[4] + 0.3) / 0.2); p = Object.assign({}, p, { adv: 0, bk: 0 });
  const left = Math.abs(vx) > 30 ? vx < 0 : e.left; e.left = left; if (last) { let o = P; for (let j = 1; j < 34; j++) { const G = R.pos(his, T - j * 0.011); if (T - j * 0.011 < R.L[3]) break; const n = Math.ceil(Math.hypot(G.x - o.x, G.y - o.y)); for (let m = 0; m < 6; m++) for (let i = 0; i < n; i++) { if (hash2(i + j * 30, m, 3) < j / 35) continue; saiPx(q, lerp(o.x, G.x, i / n), lerp(o.y, G.y, i / n) - 8 - m * 10, asoHot(0.8 + j * 0.1 + m * 0.1, his), 1, j < 9 && m % 2 ? 2 : 1); } o = G; } }
  else if (Math.abs(vx) > 160) for (let i = 0; i < 9; i++) { const h = 8 + i * 7.5, w = Math.min(120, Math.abs(vx) * 0.13) * (0.5 + 0.5 * hash2(i, Math.floor(T * 24), his ? 1 : 2)); for (let j = 4; j < w; j++) if (hash2(i, j, 3) >= j / w * 0.6) saiPx(q, P.x - Math.sign(vx) * j, P.y - h, asoHot(1 + j / w * 4, his)); }
  if (Math.abs(vx) > 260) for (const m of [2, 1]) sprDrawGhost(q, e.E, k, R.pos(his, T - m * 0.045), left, 0.2 * (3 - m), his); asoPup(q, e.E, k, p, Math.round(P.x), Math.round(P.y), left, t, {});
};
FX_KINDS.asoApHim = asoApartDraw(true); FX_KINDS.asoApHer = asoApartDraw(false); FX_FLOOR.add('asoApHim'); FX_FLOOR.add('asoApHer');
// the two of them going back into one: two ribbons, hers and his, wound in from far out to the one place, and then out again as its two wings
FX_KINDS.asoJoin = (q, e, u, dt) => { const IN = e.in || 0.3, k = clamp(dt / IN, 0, 1), o = clamp((dt - IN) / (e.life - IN), 0, 1); for (const s of [0, 1]) for (let m = 0; m < 7; m++) { const n = 110; for (let i = 0; i < n; i++) { const f = i / n; let x, y; if (k < 1) { const R = e.R * Math.pow(1 - k * f, 1.5) * (1 - k * 0.8) * (0.5 + 0.5 * f), g = s * Math.PI + f * 3.2 + k * 5; x = Math.cos(g) * (R + m * 2); y = Math.sin(g) * (R * 0.5 + m * 2); if (hash2(i, m, 3) > 0.3 + 0.3 * k) continue; } else { const a = (s ? -1 : 1) * (0.16 + m * 0.2) - (s ? 0 : Math.PI), R = e.R * 1.15 * easeOut(Math.min(1, o * 2.4)) * f * (1 - m * 0.05), b = (s ? -1 : 1) * 0.5 * Math.sin(f * 2.6); x = Math.cos(a + b) * R; y = Math.sin(a + b) * R * 0.86; if (hash2(i, m + 9, 4) < o * 1.4 - 0.15 + 0.3 * (1 - f) * o) continue; } saiPx(q, e.x + x, e.y + y, asoHot((k < 1 ? 1.5 : 0.5) + m * 0.2 + o * 3 + (1 - f) * 0.8, s === 1), o < 0.4 && m < 4 ? 2 : 1, o < 0.4 && m < 4 ? 2 : 1); } } }; FX_FLOOR.add('asoJoin');
ASO_ACTS.asoSplit = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, R = asoApart(a), L = R.L;
    if (due('in', at(0.45))) { a.asoE = {}; play('asoNear', at(0.45), { dur: 0.9 }); play('shrOpenW', at(0.9)); } if (due('d0', L[0] - 0.36)) { play('shrRush', L[0] - 0.3); play('saiWhoom', L[0] - 0.3, { i: 1 }); for (const k of ['asoApHer', 'asoApHim']) Fx.kind(k, { a, E: a.asoE, t0: L[0] - 0.36, life: 99 }); }
    if (due('d3', L[3] - 0.34)) { play('shrRush', L[3] - 0.28); play('saiWhoom', L[3] - 0.28, { i: 2 }); }
    for (const [n, i] of [[0, 0], [3, 1]]) { const h = live(n) && asoHit(B[n]); if (h && due('sp' + n, L[n])) { const T = L[n]; for (const s of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: s ? 18 : 162, R: 88, his: !!s, n: 34, t0: T + s * 0.02, life: 0.55, seed: sd(n * 3 + s) }); Fx.kind('asoTearHit', { x: h.x + 8, y: h.y - 24, an: 90, R: 120, n: 26, t0: T + 0.03, life: 0.5, seed: sd(n + 8) }); light(h.x, h.y, 160, T, 0.34, 0.4); shake(T, 6 + i, 0.34); play('asoTouch', T); play('shrCut', T, { big: true }); play('saiCutS', T, { i: 1 }); for (const d of [-1, 1]) for (let j = 0; j < 4; j++) Fx.dust({ x: h.x + d * j * 18, y: h.fy, dir: d, n: 4, t0: T + j * 0.02 }); } }
    { const h = live(1) && asoHit(B[1]); if (h && due('h1', L[1])) { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 28, R: 66, his: true, n: 30, t0: L[1], life: 0.48, seed: sd(21) }); light(h.x, h.y, 120, L[1], 0.26, 0.6, true); shake(L[1], 4, 0.2); play('shrCut', L[1], { i: 1 }); } }
    { const h = live(2) && asoHit(B[2]); if (h && due('h2', L[2])) { Fx.kind('saiCut', { x: h.x + 8, y: h.y - 2, R: 52, w: 0.3, open: 10, an: Math.PI - 0.1, n: 28, t0: L[2], life: 0.48, seed: sd(22) }); light(h.x, h.y, 120, L[2], 0.26, 0.6); shake(L[2], 4, 0.2); play('saiCutS', L[2], { i: 1 }); } }
    if (live(3) && due('j', R.J - 0.3)) { Fx.kind('asoJoin', { x: asoMidX(a) + 4, y: u.y - 140, R: 120, t0: R.J, life: 0.9, in: 0.02 }); play('saiShutS', R.J); play('shrBeat', R.J, {}); light(asoMidX(a), u.y - 130, 170, R.J, 0.4, 0.5); shake(R.J, 4, 0.24); }
    if (live(4)) { const h = asoHit(B[4]); if (due('r', R.q0)) { play('asoRise', R.q0, { dur: L[4] - R.q0 }); for (let i = 0; i < 6; i++) play(i % 2 ? 'saiBell' : 'shrClack', R.q0 + (L[4] - R.q0) * Math.sqrt((i + 1) / 7), { i, soft: true }); play('saiHush', L[4] - 0.35, { dur: 0.25 }); }
      for (let i = 0; i < 12; i++) { const T = lerp(R.q0, L[4], Math.sqrt(i / 12)); if (due('du' + i, T)) for (const s of [true, false]) { const P = R.pos(s, T); Fx.dust({ x: P.x, y: P.y, dir: s ? 1 : -1, n: 3, t0: T }); } }
      if (h && due('h4', L[4])) { const T = L[4]; Fx.kind('asoJoin', { x: h.x + 2, y: h.y - 20, R: 190, t0: T - 0.12, life: 1, in: 0.12 }); for (const s of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: s ? 62 : 118, R: 110, his: !!s, n: 46, t0: T + s * 0.02, life: 0.65, seed: sd(30 + s) }); Fx.kind('asoCrack', { x: h.x, y: h.fy + 3, seed: sd(33), t0: T, life: 1.8 }); light(h.x, h.y, 210, T, 0.42, 0.34); shake(T, 11, 0.6); play('asoSlam', T); play('saiShutS', T); play('shrCut', T, { big: true }); play('saiCutS', T, { big: true }); for (const d of [-1, 1]) for (let j = 0; j < 6; j++) Fx.dust({ x: h.x + d * j * 16, y: h.fy, dir: d, n: 5, t0: T + j * 0.03 }); } }
  },
  at(v, T, a) { if (v.u !== a.actor) return null; return asoMe(a, asoApart(a).K, v, T); },
  cam(s, f, c) { const Z = c.a.blows[4] && c.a.blows[4].tgt, z = saiS(s, c.E - 1.1, c.E - 0.1) * (1 - saiS(s, c.E + 0.4, c.E + 1)); return f(c.win(s, 0.3, c.E + 0.7, 0.7, 0.8), lerp(310, Z ? Z.x : 310, z * 0.75), lerp(182, Z ? Z.y - 60 : 182, z * 0.8), 1 + 0.4 * z); }, dark: (s, c) => 0.26 * c.win(s, 0.3, c.E + 0.3, 0.5, 0.5),
};

// ================================================================ poses: the second form
Object.assign(ASO_POSES, (() => {
  const B = (...o) => Object.assign({}, ASO_TWO, ...o), P = {}, W = { ps: 0, wg: 1, bg: 1, hr: 30 };
  // Through the Cut: the five pieces come down off its head into his hand's line, and go in with it. Then one of the moonblades
  P.wctG = B(W, { bg: 0.2, jy: 14, lean: -6, tip: -8, lHx: 2, lHy: -100, fa: -110, rHx: -16, rHy: -66, ra: 120, hr: 34, ht: 40, cl: -3 }); P.wctC = B(W, { bg: 0.2, jy: 9, lean: 12, tip: 10, lHx: 36, lHy: -56, fa: 40, rHx: -22, rHy: -64, ra: 160, wf: -0.5, cl: 8, hr: 30, ht: -20 }); P.wctR = B(W, { bg: 0.2, jy: 13, lean: -8, tip: 4, lHx: -2, lHy: -72, fa: 0, fg: 3.5, rHx: 14, rHy: -78, ra: 0, cl: -3, hr: 26, ht: 70 }); P.wctT = B(W, { bg: 0.2, jy: 9, lean: 17, tip: 4, lHx: 42, lHy: -72, fa: 0, fg: 0, rHx: -22, rHy: -68, ra: 180, cl: 11, wf: -0.4, hn: 0, gw: 2 });
  P.wctM = B(W, { wg: 0.4, jy: 12, lean: -6, tip: 8, rHx: 8, rHy: -90, ra: -60, lHx: 14, lHy: -58, bg: 0.6, bf: 0.5, gw: 1.6 }); P.wctP = B(W, { wg: 0.4, jy: 9, lean: 14, tip: 4, rHx: 34, rHy: -80, ra: 0, lHx: 6, lHy: -56, bn: 4, bf: -0.3, cl: 10, gw: 2 });
  // Drop by Drop
  P.wdrU = B(W, { wg: 0.3, bg: 0.5, jy: 14, tip: -6, rHx: 8, rHy: -106, ra: -84, rf: 0.8, lHx: 20, lHy: -56, fa: 60 }); P.wdrF = B(W, { wg: 0.3, bg: 0.6, jy: 12, lean: 4, tip: 2, rHx: 28, rHy: -96, ra: -8, rf: 0.8, lHx: 18, lHy: -56, fa: 60, gw: 1.8 }); P.wdrH = B(W, { wg: 0.8, bg: 1, bf: 0.4, wf: 0.3, jy: 20, lean: -6, tip: -6, rHx: -12, rHy: -106, ra: -100, rf: 0, rs: -1, lHx: 24, lHy: -60, gw: 2 }); P.wdrC = B(W, { jy: 10, bf: -0.5, wf: -0.4, lean: 10, tip: 12, rHx: 32, rHy: -74, ra: 20, rf: 1, lHx: 12, lHy: -56, cl: 10, gw: 2 });
  // Not Yet
  P.wbkA = B({ jy: 3, lean: 6, tip: 22, rHx: 10, rHy: -66, ra: 20, rf: 0.6, ps: 0, lHx: 18, lHy: -64, fa: 160, fg: 3, hr: 14, gw: 0.4 }); P.wbkB = B({ jy: 8, lean: 2, tip: 14, rHx: 14, rHy: -76, ra: 10, ps: 0, lHx: 22, lHy: -76, fa: 170, hr: 22, gw: 1 }); P.wbkC = B(W, { jy: 20, lean: -5, tip: -10, rHx: -24, rHy: -90, ra: 190, rs: -1, lHx: 36, lHy: -92, fa: -20, fg: 0, wf: 0.4, bf: 0.4, hr: 34, cl: 8, gw: 2 });
  // Orbit: everything in to the middle; thrown open; and then only his hand moves. Up, and shut
  const O = { ps: 0, wg: 1, bg: 0.25, hn: 0, gw: 1.6 }; P.orA = B({ jy: 5, lean: 6, tip: 18, ps: 0, rHx: 8, rHy: -66, ra: 30, rf: 0.6, lHx: 16, lHy: -68, fa: 150, fg: 3, wg: 0.2, wf: -0.6, hr: 14, ht: 60, cl: -4 }); P.orB = B(O, { jy: 20, lean: -6, tip: -12, rHx: -24, rHy: -84, ra: 190, rs: -1, lHx: 36, lHy: -88, fa: -30, fg: 0, wf: 0.6, cl: 4 });
  P.orH = B(O, { jy: 26, lean: 0, tip: 6, rHx: -20, rHy: -62, ra: 120, rs: -1, lHx: 30, lHy: -74, fa: 0, fg: 1, wf: 0.1 }); P.orN = B(O, { jy: 27, lean: -4, tip: 2, rHx: -20, rHy: -62, ra: 120, rs: -1, lHx: 10, lHy: -94, fa: -70, fg: 2, wf: 0.3 }); P.orL = B(O, { jy: 23, lean: 8, tip: 14, rHx: -22, rHy: -66, ra: 140, rs: -1, lHx: 34, lHy: -56, fa: 40, fg: 0, wf: -0.3, cl: 5, gw: 2 }); P.orR = B(O, { jy: 24, lean: -5, tip: 16, rHx: -20, rHy: -60, ra: 120, rs: -1, lHx: 6, lHy: -52, fa: 130, fg: 0, wf: -0.2, cl: -3, gw: 2 });
  P.orU = B(O, { jy: 30, lean: -7, tip: -12, rHx: -20, rHy: -60, ra: 120, rs: -1, lHx: 16, lHy: -110, fa: -86, fg: 1, wf: 0.8, cl: -2, gw: 2 }); P.orD = B(O, { jy: 18, lean: 13, tip: 18, rHx: -24, rHy: -72, ra: 170, rs: -1, lHx: 30, lHy: -46, fa: 76, fg: 5, wf: -0.9, cl: 9, gw: 2 });
  // The Pendulum: she draws it down out of the dark by its thread; follows it, side to side; and shuts two fingers
  const S = { ps: 0, wg: 0.25, bg: 1, gw: 1.6 }; P.swA = B({ jy: 4, lean: 4, tip: 16, rHx: 10, rHy: -60, ra: 60, ps: 0, lHx: 18, lHy: -54, fa: 80, bg: 0.1 }); P.swU = B(S, { jy: 20, lean: -5, tip: -14, rHx: 4, rHy: -110, ra: -90, rf: 0.5, lHx: 26, lHy: -58, fa: 40, bf: 0.3 }); P.swL = B(S, { jy: 17, lean: 8, tip: 2, rHx: 28, rHy: -98, ra: -30, rf: 0.5, lHx: 12, lHy: -54, fa: 90, bf: 0.35, cl: 5 }); P.swR = B(S, { jy: 19, lean: -8, tip: 0, rHx: -22, rHy: -98, ra: 220, rf: 0.5, rs: -1, lHx: 26, lHy: -62, fa: 30, bf: -0.2, cl: -3 }); P.swC = B(S, { jy: 13, lean: 5, tip: 14, rHx: 20, rHy: -84, ra: -20, rf: 1, lHx: 14, lHy: -54, fa: 80, bf: -0.6, cl: 6, gw: 2 });
  // Let Go: up and back, everything folded; down, hands first; nobody there; and one again
  P.spA = B(W, { jy: 16, lean: -12, tip: 6, rHx: -6, rHy: -70, ra: 60, rf: 0.4, lHx: 8, lHy: -72, fa: 40, fg: 3, wf: 0.8, bf: 0.7, cl: -5, gw: 1.8 }); P.spD = B(W, { jy: 10, lean: 28, tip: 10, rHx: 30, rHy: -66, ra: 10, lHx: 42, lHy: -62, fa: 10, fg: 0, wf: -0.2, bf: 0.1, wg: 0.7, bg: 0.6, cl: 20, ht: 40, gw: 2 }); P.spO = B({ bo: 0, wg: -1, bg: 0, bn: 0, hn: 0, ps: 0 }); P.spJ = B({ jy: 10, lean: 5, tip: 18, ps: 0, rHx: 8, rHy: -70, ra: 20, rf: 0.5, lHx: 16, lHy: -70, fa: 150, fg: 2, wg: 0.5, bg: 0.4, wf: -0.6, bf: -0.5, hr: 14, ht: 120, cl: -3 }); P.spB = B(W, { jy: 24, lean: -5, tip: -12, rHx: -26, rHy: -90, ra: 200, rs: -1, lHx: 38, lHy: -92, fa: -20, fg: 0, wf: 0.5, bf: 0.5, hr: 40, gw: 2 });
  // The Boat: both hands under it, lifted; flying; a wing through them; up, arms over its head; straight down
  P.boA = B({ jy: 3, ps: 0, lean: 8, tip: 16, rHx: 16, rHy: -48, ra: -10, rf: 0.2, lHx: 28, lHy: -46, fa: -10, fg: 1, wg: 0.4, bg: 0.4, wf: -0.4, bf: -0.4 }); P.boB = B(W, { jy: 22, lean: -5, tip: -12, rHx: 4, rHy: -104, ra: -80, lHx: 22, lHy: -104, fa: -80, fg: 0.5, wf: 0.5, bf: 0.5, gw: 1.8 });
  P.boF = B(W, { jy: 14, lean: 20, tip: 6, rHx: -14, rHy: -62, ra: 190, lHx: 20, lHy: -56, fa: 60, fg: 3, cl: 18, wf: 0.35, bf: 0.35, wg: 0.8, bg: 0.8, ht: 30, gw: 1.8 }); P.boM = B(W, { jy: 12, lean: 24, tip: 10, rHx: -20, rHy: -70, ra: 190, lHx: 36, lHy: -60, fa: 10, fg: 0, cl: 20, wf: -1.1, bf: 0.2, bg: 0.4, ht: 60, gw: 2 }); P.boN = B(W, { jy: 12, lean: 24, tip: 10, rHx: 34, rHy: -70, ra: 0, lHx: 0, lHy: -56, fa: 120, fg: 3, cl: 20, bf: -1, wf: 0.3, wg: 0.4, ht: 60, gw: 2 });
  P.boU = B(W, { jy: 24, lean: -2, tip: -14, rHx: 2, rHy: -112, ra: -90, lHx: 14, lHy: -112, fa: -90, fg: 2, wf: 1, bf: 0.8, hr: 34, gw: 2 }); P.boD = B(W, { jy: 12, lean: 6, tip: 24, rHx: 6, rHy: -50, ra: 80, rf: 0.2, lHx: 18, lHy: -46, fa: 88, fg: 2, wf: 1.3, bf: 1.1, wg: 0.6, bg: 0.7, cl: 2, ff: 1, fb: -1, gw: 2 });
  // New Moon, Full Moon: shut; open, as wide as it goes; the line dragged by his hand, and thrown; the world taken by both its edges, and turned over
  P.nwA = B({ jy: 8, lean: 2, tip: 20, hr: 12, ht: 90, gw: 0.2, wg: 0.1, bg: 0.1, wf: -0.3 }); P.nwB = B(W, { jy: 26, lean: -4, tip: -14, rHx: -26, rHy: -88, ra: 190, rs: -1, lHx: 38, lHy: -90, fa: -20, fg: 0, wf: 0.5, bf: 0.5, hr: 40, gw: 2 }); P.nwR = B(W, { jy: 14, lean: -9, tip: 4, rHx: -16, rHy: -60, ra: 140, lHx: 0, lHy: -84, fa: -60, fg: 4, wf: 0.3, bf: 0.3, hr: 32, gw: 2 }); P.nwK = B(W, { jy: 12, lean: 20, tip: 8, rHx: -22, rHy: -76, ra: 190, lHx: 40, lHy: -66, fa: 10, fg: 2, cl: 18, wf: -0.6, bf: 0.5, wg: 0.8, bg: 0.7, hr: 28, ht: 50, gw: 2 });
  P.nwT = B(W, { jy: 24, lean: -5, tip: -8, rHx: -20, rHy: -104, ra: 230, rs: -1, lHx: 34, lHy: -54, fa: 40, fg: 1, wf: 0.6, bf: -0.5, hr: 36, gw: 2 }); P.nwE = B(W, { jy: 20, lean: 6, tip: 12, rHx: -20, rHy: -52, ra: 130, rs: -1, lHx: 30, lHy: -106, fa: -60, fg: 5, wf: -0.6, bf: 0.7, hr: 30, ht: 180, gw: 2 }); return P;
})());
