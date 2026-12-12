'use strict';
// THE COLLECTOR WITH THE HOOKED BLADES (plan 45, 3.4; step 22): poses, how their moves look, effects, sounds, words. Their
// timings and the rule: collector2-moves.js. The tools: collector-kit.js.
// Always two of everything: two blades, two ribbons, two crescents that cross (cqPair).
{
  const S = { w: 5, wh: 0, gp: 0, ws: 1, o2: 1, ws2: 1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  // ---- Cast: the second hung on the end of the first
  A('okLink', { ff: 13, fb: -12, drop: 5, lean: 2, tip: 12, rHx: 8, rHy: -38, wa: 40, o2: 0, lk: 1, wa2: 100, lHx: 20, lHy: -34, face: 4, tw: 0.3 });
  A('okSwing', { ff: 14, fb: -13, drop: 5, lean: -3, tip: 2, rHx: -10, rHy: -44, wa: 150, o2: 0, lk: 1, wa2: 176, lHx: 22, lHy: -42, face: 4, tw: -0.6 });
  A('okSwing2', { ff: 17, fb: -15, drop: 8, lean: -9, tip: 0, rHx: -16, rHy: -55, wa: -156, o2: 0, lk: 1, wa2: -196, lHx: 24, lHy: -44, face: 1, tw: -1, sho: 2 });
  A('okThrow', { ff: 23, fb: -14, drop: 7, lean: 12, tip: 4, rHx: 13, rHy: -50, wa: -14, o2: 0, lHx: -4, lHy: -36, face: 1, tw: 1, cfl: 0.7 });
  A('okThrowF', { ff: 23, fb: -14, drop: 8, lean: 13, tip: 4, rHx: 18, rHy: -42, wa: 2, o2: 0, lHx: 4, lHy: -34, face: 4, tw: 1 });
  A('okTaut', { ff: 24, fb: -13, drop: 10, lean: -2, tip: 2, rHx: 14, rHy: -38, wa: 2, o2: 0, lHx: 22, lHy: -38, lfg: 0, face: 4, tw: 0.6, sho: 2 });
  A('okHaul', { ff: 27, fb: -5, drop: 13, lean: -14, tip: 2, rHx: -2, rHy: -36, wa: 0, o2: 0, lHx: 12, lHy: -37, face: 1, tw: 0.2, sho: 4 });
  A('okSlide', { ff: 29, fb: -4, ffy: 1, drop: 17, lean: -15, tip: 6, rHx: -14, rHy: -46, wa: -130, o2: 0, lHx: 20, lHy: -40, face: 1, tw: -0.6, cfl: -0.4 });
  A('okSlash', { ff: 26, fb: -16, drop: 11, lean: 14, tip: 10, rHx: 19, rHy: -34, wa: 34, o2: 0, lHx: -4, lHy: -38, face: 1, tw: 1, cfl: 0.9 });
  A('okSlashF', { ff: 25, fb: -15, drop: 9, lean: 9, tip: 4, rHx: 12, rHy: -26, wa: 96, o2: 1, lHx: 22, lHy: -48, wa2: -70, lfg: 0.4, face: 0, tw: 0.9 });
  A('okRun', { ff: 15, fb: -13, drop: 6, lean: 8, tip: 4, rHx: -15, rHy: -32, wa: 152, lHx: 22, lHy: -32, wa2: 18, face: 4, cfl: 0.5 });
  // ---- Shears
  A('okWide', { ff: 18, fb: -15, drop: 8, lean: -2, tip: 4, rHx: -14, rHy: -52, wa: -124, lHx: 15, lHy: -22, wa2: 112, ws2: -1, face: 4, sho: 2 });
  A('okLow', { ff: 24, fb: -16, drop: 15, lean: 15, tip: 14, rHx: 19, rHy: -30, wa: 34, lHx: 23, lHy: -25, wa2: -8, ws2: -1, face: 1, tw: 0.4 });
  A('okWideUp', { ff: 18, fb: -14, drop: 6, lean: 1, tip: -2, rHx: -12, rHy: -60, wa: -104, lHx: 13, lHy: -38, wa2: 132, ws2: -1, face: 4, sho: 3 });
  A('okHigh', { ff: 23, fb: -15, drop: 7, lean: 13, tip: 2, rHx: 18, rHy: -49, wa: 22, lHx: 23, lHy: -43, wa2: -24, ws2: -1, face: 1, tw: 0.4, sho: 2 });
  A('okCross', { ff: 17, fb: -15, drop: 7, lean: -2, tip: 6, rHx: 15, rHy: -44, wa: -58, lHx: -1, lHy: -42, wa2: -128, ws: -1, ws2: 1, face: 4, tw: 0.2, sho: 2 });
  A('okCross2', { ff: 19, fb: -16, drop: 11, lean: -6, tip: 8, rHx: 14, rHy: -41, wa: -74, lHx: -5, lHy: -39, wa2: -146, ws: -1, ws2: 1, face: 4, tw: 0, sho: 4 });
  A('okOpen', { ff: 25, fb: -16, drop: 8, lean: 14, tip: 2, rHx: 13, rHy: -27, wa: 50, lHx: 21, lHy: -52, wa2: -42, ws: 1, ws2: -1, face: 1, tw: 0.5, cfl: 1 });
  A('okOpenF', { ff: 24, fb: -15, drop: 6, lean: 8, tip: -4, rHx: -4, rHy: -24, wa: 128, lHx: 19, lHy: -60, wa2: -98, ws: 1, ws2: -1, face: 0, tw: 0.5, cfl: 0.5 });
  // ---- Threshing
  A('okSpin', { ff: 14, fb: -12, drop: 5, lean: 5, tip: 4, rHx: -6, rHy: -38, wa: -40, lHx: 23, lHy: -38, wa2: -40, face: 4, cfl: 0.5 });
  A('okFanL', { ff: 18, fb: -14, drop: 5, lean: -3, tip: 2, rHx: -10, rHy: -36, wa: -40, lHx: 18, lHy: -60, wa2: -96, ws2: -1, face: 4, sho: 3 });
  A('okCutL', { ff: 23, fb: -16, drop: 12, lean: 13, tip: 12, rHx: -12, rHy: -40, wa: -40, lHx: 29, lHy: -30, wa2: 46, ws2: -1, face: 1, tw: -0.3, cfl: 0.8 });
  A('okFanR', { ff: 18, fb: -14, drop: 5, lean: -3, tip: 2, rHx: -2, rHy: -62, wa: -104, ws: -1, lHx: 22, lHy: -34, wa2: -40, face: 4, sho: 3 });
  A('okCutR', { ff: 23, fb: -16, drop: 12, lean: 13, tip: 12, rHx: 20, rHy: -32, wa: 44, ws: -1, lHx: 10, lHy: -36, wa2: -40, face: 1, tw: 1, cfl: 0.8 });
  // ---- Slingshot
  A('okTossL', { ff: 22, fb: -14, drop: 7, lean: 10, tip: 2, rHx: -12, rHy: -38, wa: 150, o2: 0, lHx: 29, lHy: -54, lfg: 0.6, face: 1, tw: -0.2 });
  A('okTossR', { ff: 23, fb: -14, drop: 9, lean: 13, tip: 6, rHx: 19, rHy: -44, wa: 6, o2: 0, lHx: 16, lHy: -44, face: 1, tw: 1 });
  A('okTake', { ff: 15, fb: -12, drop: 5, lean: 3, tip: 4, rHx: 10, rHy: -40, o2: 0, lHx: 22, lHy: -40, face: 4, sho: 1 });
  A('okPull', { ff: 22, fb: -12, drop: 9, lean: -9, tip: 4, rHx: 4, rHy: -40, o2: 0, lHx: 14, lHy: -41, face: 4, sho: 2 });
  A('okPull2', { ff: 26, fb: -10, drop: 13, lean: -16, tip: 4, rHx: 4, rHy: -38, o2: 0, lHx: 12, lHy: -38, face: 1, sho: 4 });
  A('okPull3', { ff: 28, fb: -9, drop: 17, lean: -20, tip: 6, rHx: 5, rHy: -35, o2: 0, lHx: 12, lHy: -35, face: 2, sho: 5 });
  A('okFly', { ff: -6, fb: -13, ffy: -1, fby: 4, drop: -3, lean: 4, tip: -34, rHx: -15, rHy: -32, o2: 0, lHx: -8, lHy: -26, eR: 1, face: 1, cfl: 1, sho: 1 });
  A('okFlyB', { ff: -3, fb: -14, ffy: 1, fby: 5, drop: -3, lean: 4, tip: -34, rHx: -14, rHy: -30, o2: 0, lHx: -9, lHy: -28, eR: 1, face: 1, cfl: 1, sho: 1 });
  A('okTurnA', { ff: 12, fb: -4, ffy: 12, fby: 14, drop: 2, lean: 0, tip: 4, rHx: -4, rHy: -60, o2: 0, lHx: 20, lHy: -58, rgr: 1, lfg: 1, face: 0, cfl: 0.6, sho: 4 });
  A('okCatch', { ff: 13, fb: -11, ffy: 4, fby: 6, drop: 3, lean: 1, tip: 0, rHx: 0, rHy: -60, wa: -100, lHx: 18, lHy: -58, wa2: -70, face: 1, sho: 5, cfl: 0.5 });
}

// ---------------------------------------------------------------- effects
// two crescents through one place, one each way, each opening along its own cut; then threads of green silk off their ends
FX_KINDS.cqPair = (q, e, u, dt) => {
  const G = CQ_R.green; for (const s of [1, -1]) {
    const T = dt - (s < 0 ? e.gap || 0 : 0); if (T < 0) continue; const k = T / e.life, go = easeOut(clamp(T / 0.09, 0, 1)), die = clamp((k - 0.2) / 0.6, 0, 1), c = Math.cos(s * e.an), n = Math.sin(s * e.an), R = e.r * (1 + 0.16 * k), span = 1.25; if (die >= 1) continue;
    for (let a = -span; a <= lerp(-span, span, go); a += 0.7 / R) { const f = a / span, th = e.r * 0.32 * Math.pow(Math.max(0, 1 - f * f), 0.9) * (1 - die); for (let m = 0; m < th; m += 0.8) { if (die > 0.15 && hash2(Math.round(a * 40), Math.round(m), e.seed + s) < die) continue; const z = m / Math.max(1, th), x = Math.cos(a) * (R - m) - R * 0.62, y = Math.sin(a) * (R - m) * 1.1; chPut(q, e.x + e.dir * (x * c - y * n), e.y + x * n + y * c, z < 0.34 ? '#ffffff' : z < 0.62 ? G[3] : z < 0.84 ? G[2] : G[1]); } }
    if (T > 0.05) for (let i = 0; i < (e.n || 5); i++) { const z = j => hash2(i, j, e.seed + s * 3), f = easeOut(clamp((T - 0.05) / (e.life - 0.05), 0, 1)), a = s * e.an + (z(1) - 0.5) * 1.3, o = e.r * (0.5 + 1.3 * z(2)) * f, L = (6 + 10 * z(3)) * (1 - f); for (let j = 0; j < L; j++) { const w = Math.sin(j * 0.6 + T * 14 + i) * 1.8; chPut(q, e.x + e.dir * (Math.cos(a) * (o - j) - Math.sin(a) * w), e.y + Math.sin(a) * (o - j) + Math.cos(a) * w + 20 * f * f, G[j < L * 0.3 ? 3 : 2]); } }
  }
};
// a green line pulled straight through somebody: it stays in the air (Slingshot has six), and at e.T1 all of them flash and go
// to threads
FX_KINDS.cqLine = (q, e, u, dt) => {
  const G = CQ_R.green, T = e.t0 + dt, k = clamp(dt / e.D, 0, 1), end = T - e.T1(), L = Math.hypot(e.x1 - e.x, e.y1 - e.y) || 1, nx = -(e.y1 - e.y) / L, ny = (e.x1 - e.x) / L; if (end > 0.5) return; const hum = end < 0 ? 1.6 * Math.exp(-Math.max(0, dt - e.D) * 4) : 0, W = end >= 0 ? 3.2 * (1 - end / 0.5) : dt < e.D + 0.1 ? 2.2 : 0.9;
  for (let i = 0; i < L * k; i += 0.8) { const f = i / L, b = hum * Math.sin(f * 24 + T * 70) * Math.sin(f * Math.PI), fall = end > 0 ? 30 * end * end * hash2(Math.round(i / 6), 1, e.seed) : 0; if (end > 0.12 && hash2(Math.round(i / 3), 2, e.seed) < end * 2) continue; for (let m = -W; m <= W; m += 0.8) chPut(q, lerp(e.x, e.x1, f) + nx * (b + m), lerp(e.y, e.y1, f) + ny * (b + m) + fall, Math.abs(m) < W * 0.45 && (dt < e.D + 0.08 || end >= 0 && end < 0.2) ? '#ffffff' : Math.abs(m) < W * 0.8 ? G[3] : G[2]); }
};
// Slingshot's end: both ribbons thrown out from the cut, up and round, two great green wings that fold over and come down
FX_KINDS.cqWings = (q, e, u, dt) => {
  const G = CQ_R.green, die = clamp((dt - 0.55) / (e.life - 0.55), 0, 1); for (const s of [1, -1]) {
    const n = 150, go = easeOut(clamp(dt / 0.34, 0, 1)), P = []; for (let i = 0; i <= n * go; i++) { const f = i / n, a = -Math.PI / 2 + s * (0.25 + 2.5 * f) + 0.22 * Math.sin(f * 7 - dt * 5), r = e.r * (0.18 + 1.05 * Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.55)) * (1 + 0.22 * u); P.push({ x: e.x + s * 6 + Math.cos(a) * r * 1.35, y: e.y - 14 + Math.sin(a) * r * 0.86 + 46 * u * u * f }); }
    for (let i = 0; i < P.length - 1; i++) { const f = i / n, a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, tw = Math.sin(f * 11 + dt * 4 + s), w = 10 * Math.sin(Math.min(1, f * 1.1 + 0.08) * Math.PI) * (0.25 + 0.75 * Math.abs(tw)) * (1 - die * 0.6), st = Math.ceil(d * 1.2); for (let j = 0; j < st; j++) for (let m = -w; m <= w; m += 0.8) { const x = lerp(a.x, b.x, j / st) + nx * m, y = lerp(a.y, b.y, j / st) + ny * m; if (die > 0 && hash2(Math.round(x) >> 1, Math.round(y) >> 1, e.seed) < die * 1.15) continue; const g = m / w * (tw > 0 ? 1 : -1); chPut(q, x, y, dt < 0.1 ? '#ffffff' : tw > 0 ? (g < -0.6 ? '#ffffff' : g < 0.2 ? G[3] : G[2]) : g < 0.4 ? G[1] : G[0]); } }
  }
};
// a line of ribbon between two places, with some give in it: sag px
function okBand(q, A, B, w, sag, T, hum = 0) { const G = CQ_R.green, L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L; for (let i = 0; i <= L; i += 0.9) { const f = i / L, b = hum * Math.sin(f * Math.PI) * Math.sin(T * 62) + 0.5 * Math.sin(f * 9 + T * 5), y0 = 4 * sag * f * (1 - f), tw = Math.sin(i * 0.16 + T * 2), W = w * (0.45 + 0.55 * Math.abs(tw)); for (let m = -W / 2; m <= W / 2; m += 0.8) chPut(q, lerp(A.x, B.x, f) + nx * (b + m), lerp(A.y, B.y, f) + ny * (b + m) + y0, tw > 0 ? (m < 0 ? G[3] : G[2]) : G[1]); } }
const okTip2 = (a, T, k = 24) => { const W = cqWhere(a, T); return W.out(castAt(W.G.handL, W.p.wa2)(k)); };

// ---------------------------------------------------------------- the moves
// the far one of Cast: { x, y, an } in the world
function okLine(a, T) {
  const L = a.blows[0].L, M = a.blows[1], u = cqTg(a, a.blows[0]), d = View.dirOf(a.actor), r0 = L - 0.36, real = cqReal(a), K = M && real.includes(M) ? M.L : L + 0.5, z = { x: u.x - d * 3, y: u.y - 30 }; if (T < L) { const A = cqWhere(a, r0).at(38), k = (T - r0) / 0.36; return { x: lerp(A.x, z.x, k), y: lerp(A.y, z.y, k) - 4 * 26 * k * (1 - k), an: lerp(-30, 24, k) }; } if (T < K) return { x: z.x, y: z.y, an: 24 + (T < L + 0.2 ? 14 * Math.sin((T - L) * 40) * Math.exp(-(T - L) * 14) : 0) };
  const W = cqWhere(a, K + 0.16), h = W.out(castAt(W.G.handL, W.p.wa2)(10)), k = clamp((T - K) / 0.16, 0, 1); return { x: lerp(z.x, h.x, k), y: lerp(z.y, h.y, k) - 4 * 10 * k * (1 - k), an: lerp(24, -70 - 360, k), end: K + 0.16 };
}
cqMove('cqCast', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), M = a.blows[1], s = cqBy(a, u, 42); if (!B.includes(M)) return cqStand(a, H); return [[B[0].L + 0.24, H], [M.L - 0.02, s], [E + 0.5, s], [E + 1.35, H]]; },
  body(a, T, p) { const L = a.blows[0].L, M = a.blows[1], e = okLine(a, 1e9).end; if (T >= L - 0.36 && T < e) { p.o2 = 0; p.lk = 0; } else if (T >= e) p.o2 = 1; return { still: M && T > L + 0.2 && T < M.L + 0.1 }; },
  world(q, D, near) { const { a, T, S, dir } = D; if (!near) return; const L = a.blows[0].L, e = okLine(a, 1e9).end; if (T < L - 0.36 || T >= e) return; const Z = okLine(a, T), W = cqWhere(a, T), A = W.at(34), an = Z.an * D2R, b = { x: Z.x - dir * Math.cos(an) * 20, y: Z.y - Math.sin(an) * 20 }, K = a.blows[1] && cqReal(a).includes(a.blows[1]) ? a.blows[1].L : L + 0.5; okBand(q, A, b, 4, T < L ? 16 : T < K ? 10 * Math.exp(-(T - L) * 9) : 14, T, T > L && T < K ? 2 : 0); cqLoose1(q, S, 5, Z.x, Z.y, Z.an, dir, 22); },
  fx(X) {
    const { a, dir } = X, [A, M] = a.blows, L = A.L, c = X.hit(A, 30); X.say('ln', X.T0 + 0.2, 'cqLinkS'); X.say('s1', X.T0 + 0.55, 'cqSwing'); X.say('s2', L - 0.52, 'cqHeavy', { n: 2 }); X.say('rl', L - 0.34, 'cqReel'); X.silk('a', X.T0 + 0.4, L - 0.34, { w: 6, tail: 0.5 });
    if (c && X.live(A) && X.due('h0', L)) { X.play('cqSnag', L); X.kind('cqPair', { x: c.x, y: c.y, r: 13, an: 0.5, t0: L, life: 0.4 }); X.star(c, L, 10); X.shake(L, 2.2); X.light(c.x, c.y, 64, L, 0.2, 0.34, [190, 255, 200]); }
    if (!M || X.cut) return; const K = M.L, e = X.hit(M, 26); X.say('hl', L + 0.26, 'chHaul'); X.say('sl', L + 0.3, 'cqSkid'); if (X.due('sk', L + 0.28)) { const at = T => { const s = cqPathAt(a, T); return { x: s.x + dir * 24, y: s.y, d: dir, k: 0.7 }; }; X.kind('cqSpray', { at, t0: L + 0.28, T1: K + 0.04, life: K - L + 0.6 }); X.kind('cqRim', { at, d: dir, t0: L + 0.28, T1: K, life: K - L + 0.3 }); }
    X.edge('b', K - 0.13, K + 0.08, { k0: 12, k1: 38 }); X.silk('b', K - 0.14, K + 0.3, { w: 8 }); X.say('sw', K - 0.14, 'cqHeavy', { n: 3 });
    if (e && X.live(M) && X.due('h1', K)) { X.play('cqShearS', K, { n: 2 }); X.kind('cqPair', { x: e.x, y: e.y, r: 26, an: 0.7, gap: 0.04, t0: K, life: 0.55, n: 8 }); X.star(e, K, 14); X.sparks(e, K, 12); X.dust(X.at(K).x + dir * 24, X.gy, K, 6, dir); X.shake(K, 4, 0.2); X.light(e.x, e.y, 90, K, 0.24, 0.4, [190, 255, 200]); }
  },
});
// ---- Shears
cqMove('cqShear', {
  path(a, H, B, E) { const s = cqBy(a, cqTg(a, B[0]), 37); return [[a.t0 + 0.1, H], [B[0].L - 0.34, s], [E + 0.5, s], [E + 1.35, H]]; },
  fx(X) {
    const { a, dir } = X; X.B.forEach((b, i) => {
      const L = b.L, big = i === 2, c = X.hit(b, [14, 38, 26][i]); X.say('w' + i, L - (big ? 0.12 : 0.13), big ? 'cqHeavy' : 'cqSwing', { n: 3 }); X.edge('e' + i, L - 0.12, L + 0.02, { k0: 12, k1: 38, tail: 0.12 }); X.silk('a' + i, L - 0.13, L + (big ? 0.3 : 0.08), { w: big ? 9 : 5 });
      if (X.due('f' + i, L - 0.13)) X.kind('cqSilk', { at: T => okTip2(a, T, -8), t0: L - 0.13, T1: L + (big ? 0.3 : 0.08), w: big ? 9 : 5, tail: big ? 0.5 : 0.34, fall: 14, life: 1 });
      if (c && X.live(b) && X.due('h' + i, L)) { X.play(big ? 'cqShearO' : 'cqShearS', L, { n: i }); X.kind('cqPair', { x: c.x, y: c.y, r: big ? 36 : 18, an: big ? 0.85 : 0.35, t0: L, life: big ? 0.62 : 0.36, n: big ? 11 : 4 }); X.star(c, L, big ? 17 : 10); X.sparks(c, L, big ? 18 : 8, i === 1 ? -1 : -0.2); if (big) { X.ring(c.x, c.fy, 46, L); X.dust(c.x, c.fy, L, 6); } X.shake(L, big ? 4.8 : 2.2, big ? 0.24 : 0.12); X.light(c.x, c.y, big ? 110 : 64, L, 0.24, 0.4, [190, 255, 200]); }
    });
    if (X.B[2]) X.say('cr', X.B[2].L - 0.42, 'cqScrape', { n: 4 });
  },
});
// ---- Threshing: they go round his wrists, whole turns from one blow to the next
const okTurns = (a, T) => { const B = cqReal(a); let n = 0, t0 = a.t0 + 0.2; for (const b of B.concat([{ L: B[B.length - 1].L + 1.2 }])) { const k = clamp((T - t0) / (b.L - 0.17 - t0), 0, 1); n += (b === B[0] ? 3 : 2) * (k < 1 ? k * k * (1.6 - 0.6 * k) : 1); if (T < b.L) break; t0 = b.L + 0.1; } return n * 360; };
cqMove('cqThresh', {
  path(a, H, B, E) { const K = [[a.t0 + 0.2, H.x, H.y]]; B.forEach(b => { const s = cqBy(a, cqTg(a, b), 39); K.push([b.L, s.x, s.y]); }); const e = K[K.length - 1], s = { x: e[1], y: e[2] }; return cqWay(K).concat([[E + 0.35, s], [E + 1.2, H]]); },
  body(a, T, p) { const n = okTurns(a, T); p.wa += n; p.wa2 += n + 0.0001; return {}; },
  fx(X) {
    const { a, dir } = X, B = X.B; for (let i = 0; i < 16; i++) { const T = X.T0 + 0.3 + i * 0.14; if (T < X.E.L) X.say('wh' + i, T, 'cqWhir', { n: i }); }
    if (X.due('spin', X.T0 + 0.2)) for (const h of [0, 1]) X.kind('cqWheelA', { at: T => { const W = cqWhere(a, T), c = W.out(h ? W.G.handL : W.G.H); return { x: c.x, y: c.y, an: (h ? W.p.wa2 : W.p.wa) + okTurns(a, T) }; }, v: T => (okTurns(a, T) - okTurns(a, T - 0.03)) / 60, t0: X.T0 + 0.2, life: X.E.L - X.T0 + 0.9, seed: h });
    B.forEach((b, i) => { const L = b.L, c = X.hit(b, 26), far = b.def.keys[0][1] === 'okFanL'; if (X.due('s' + i, L - 0.15)) X.kind('cqSilk', { at: far ? T => okTip2(a, T, -6) : T => cqWhere(a, T).at(2), t0: L - 0.15, T1: L + 0.22, w: 8, tail: 0.5, fall: 18, life: 1.2, seed: X.sd(i) }); X.say('w' + i, L - 0.13, 'cqHeavy', { n: 3 });
      if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqShearS', L, { n: i }); X.kind('cqPair', { x: c.x, y: c.y, r: 22 + 4 * i, an: 0.6, gap: 0.07, t0: L, life: 0.5, n: 6 }); X.star(c, L, 12 + i); X.sparks(c, L, 10, 0.3); X.dust(c.x, c.fy, L, 4, dir); X.shake(L, 2.8 + 0.5 * i, 0.16); X.light(c.x, c.y, 80, L, 0.22, 0.38, [190, 255, 200]); } });
  },
});
// a blade going round a wrist so fast it is a disc: arcs of steel and one of green, longer the faster
FX_KINDS.cqWheelA = (q, e, u, dt) => { const T = e.t0 + dt, v = clamp(e.v(T) * 0.5, 0, 1); if (v < 0.12) return; const c = e.at(T), G = CQ_R.green; for (const [r, th, col, len, off] of [[27, 1.6, '#ffffff', 1.1, 0], [25, 2, CQ_STEEL[1], 2.0, 0], [22, 1.6, CQ_STEEL[3], 2.8, 0], [13, 2.4, G[2], 2.6, Math.PI], [14, 1, G[3], 1.4, Math.PI]]) { const a1 = c.an * D2R + off; for (let a = 0; a < len * v; a += 0.8 / r) { const A = a1 - a; if (hash2(Math.round(a * 14), Math.floor(T * 30), e.seed) < a / len * 0.7) continue; for (let m = 0; m < th * (1 - a / len / 1.2); m += 0.9) chPut(q, c.x + e.dir * Math.cos(A) * (r - m), c.y + Math.sin(A) * (r - m), col); } } };

// ---- Slingshot
function okRun(a) {
  const R = cqReal(a), sig = R.map(b => (b.tgt ? b.tgt.id : 0) + b.L.toFixed(2)).join(); if (a.okR && a.okR.sig === sig) return a.okR; const d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, P = R.filter(b => b.def.cq !== 'both'), Z = a.blows.find(b => b.def.cq === 'both'), all = [...new Set(a.blows.map(b => cqTg(a, b)))], m = all.reduce((q, u) => ({ x: q.x + u.x / all.length, y: q.y + u.y / all.length }), { x: 0, y: 0 });
  const A = [{ x: H.x + d * 66, y: H.y - 40 }, { x: H.x + d * 54, y: H.y + 34 }], bk = { x: H.x - d * 62, y: H.y }, far = m.x + d * 128, nr = H.x + d * 6, t0 = P[0].L - 0.18, K = [[t0, bk.x, bk.y, 0]]; let side = -1;          // (side: which end he is at, -1 his own)
  P.forEach((b, i) => { const u = cqTg(a, b), N = P[i + 1], y = u.y + 2; K.push([b.L, u.x, y, 16]); side = -side; const ex = side > 0 ? far : nr, g = N ? N.L - b.L : 0.6, ey = N ? (y + cqTg(a, N).y + 2) / 2 : y; if (g < 0.6) K.push([b.L + g / 2, ex, ey, 20]); else { K.push([b.L + 0.26, ex, y, 22]); if (N) K.push([N.L - 0.22, ex + (side > 0 ? d : -d) * 8, ey, 20]); } });
  const real = R.includes(Z), z = Z ? cqTg(a, Z) : m, e = K[K.length - 1], s = cqBy(a, z, 37), E = R[R.length - 1].L; if (real) K.push([Z.L - 0.4, lerp(e[1], s.x, 0.66), lerp(e[2], s.y, 0.66), side > 0 ? 92 : 54], [Z.L - 0.02, s.x, s.y, 0]); else K.push([E + 0.75, s.x, s.y, 0]);
  return (a.okR = { sig, d, H, A, bk, K, P, Z: real ? Z : null, z, s, t0, te: P[P.length - 1].L + 0.26, land: real ? Z.L - 0.02 : E + 0.75, side, E, ti: [a.t0 + 0.5, a.t0 + 1.0] });
}
// the two blades in the world: i 0 the one thrown up the road, 1 the one down it
function okStuck(a, i, T) {
  const R = okRun(a), A = R.A[i], t0 = R.ti[i], rip = R.te + 0.1 + 0.08 * i, back = R.land - 0.46; if (T < t0) return null; if (T < t0 + 0.17) { const W = cqWhere(a, t0), p = W.out(i ? W.G.hand : W.G.handL), k = (T - t0) / 0.17; return { x: lerp(p.x, A.x, k), y: lerp(p.y, A.y - 7, k) - 4 * 16 * k * (1 - k), an: lerp(-30, 62, k), st: 0 }; }
  if (T < rip) return { x: A.x, y: A.y - 7, an: 62 + 10 * Math.sin((T - t0 - 0.17) * 40) * Math.exp(-(T - t0 - 0.17) * 7), st: 1 }; if (T >= back) return null; const W = cqWhere(a, back), h = W.out(i ? W.G.hand : W.G.handL), k = clamp((T - rip) / (back - rip), 0, 1); return { x: lerp(A.x, h.x, k), y: lerp(A.y - 7, h.y, k) - 4 * 58 * k * (1 - k), an: lerp(62, (i ? -100 : -70) - 720, k), st: 2 };
}
cqMove('cqSling', {
  path(a, H, B, E) { const R = okRun(a), P = [[a.t0 + 1.3, H], [a.t0 + 2.1, { x: H.x - R.d * 22, y: H.y }], [a.t0 + 3.1, { x: H.x - R.d * 48, y: H.y }], [R.t0 - 0.2, R.bk]]; for (let T = R.t0; T < R.land; T += 0.015) P.push([T, cqSpl(R.K, T)]); return P.concat([[R.land, R.s], [E + 1.0 + (R.Z ? 0 : 0.6), R.s], [E + 2.05, H]]); },
  air(a, T) { const R = okRun(a); if (T < R.t0 || T >= R.land) return null; const p = cqSpl(R.K, T), q = cqSpl(R.K, T - 0.02), n = cqSpl(R.K, T + 0.02), v = clamp(Math.hypot(n.x - q.x, n.y - q.y) / 0.04 / 420, 0, 1), k = smooth(clamp((T - R.t0) / 0.07, 0, 1)) * (1 - smooth(clamp((T - R.te) / 0.22, 0, 1))); return { up: Math.max(0, p.up), roll: 64 * k * (0.55 + 0.45 * v), piv: 36 }; },
  flip(a, T) { const R = okRun(a); if (T < R.t0 || T > R.te + 0.1) return false; const i = R.P.filter(b => T > b.L + (R.P[R.P.indexOf(b) + 1] ? Math.min(0.5, (R.P[R.P.indexOf(b) + 1].L - b.L) / 2) : 0.2)).length; return i % 2 === 1; },
  body(a, T, p) { const R = okRun(a); if (T >= R.ti[0] && T < R.land - 0.46) p.o2 = 0; return { out: T >= R.ti[1] && T < R.land - 0.46, still: T >= R.t0 }; },
  world(q, D, near) {
    const { a, T, S, dir } = D, R = okRun(a); for (const i of [0, 1]) { if (near !== (i === 1)) continue; const Z = okStuck(a, i, T); if (!Z) continue; const an = Z.an * D2R, b = { x: Z.x - dir * Math.cos(an) * 20, y: Z.y - Math.sin(an) * 20 }, W = cqWhere(a, T), h = W.out(i ? W.G.hand : W.G.handL), L = Math.hypot(h.x - b.x, h.y - b.y); okBand(q, b, h, clamp(7 - L * 0.018, 2.2, 6), Z.st === 1 ? (T < a.t0 + 1.5 ? 12 : 0) : 14, T, Z.st === 1 && T > R.t0 - 1.4 && T < R.te ? clamp((L - 60) / 60, 0, 1) * 1.8 : 0); cqLoose1(q, S, 5, Z.x, Z.y, Z.an, dir, 22, i ? -1 : 1); }
  },
  fx(X) {
    const { a, dir, T0 } = X, R = okRun(a), E = () => (R.Z ? okRun(a).Z ? okRun(a).Z.L : okRun(a).E + 0.4 : R.E + 0.4);
    for (const i of [0, 1]) { const t = R.ti[i]; X.say('t' + i, t - 0.06, 'cqHeavy', { n: 3 }); X.say('s' + i, t + 0.17, 'cqBiteS', { n: 0 }); if (X.due('d' + i, t + 0.17)) { const p = R.A[i]; X.kind('cqChips', { x: p.x, y: p.y - 3, dx: 0, dy: -1, gy: p.y, n: 12, sp: 130, wide: 2.4, t0: t + 0.17, life: 1 }); X.ring(p.x, p.y, 20, t + 0.17); X.shake(t + 0.17, 1.8, 0.12, true); } }
    for (let i = 0; i < 4; i++) X.say('cr' + i, T0 + 1.75 + 0.52 * i, 'cqCreak', { n: i }); for (let i = 0; i < 9; i++) { const t = T0 + 2.3 + 0.19 * i; if (t < R.t0 - 0.05 && X.due('j' + i, t)) { const s = X.at(t); X.rocks(s.x + (hash2(i, 1, 3) - 0.5) * 90, s.y + (hash2(i, 2, 3) - 0.5) * 26, 2, 24 + 5 * i, t); X.shake(t, 0.5 + 0.12 * i, 0.12); } }
    if (X.due('go', R.t0)) { X.play('cqTwang', R.t0); X.ring(R.bk.x, R.bk.y, 60, R.t0); X.dust(R.bk.x, R.bk.y, R.t0, 10); X.rocks(R.bk.x, R.bk.y, 10, 120, R.t0); X.shake(R.t0, 4, 0.2); }
    R.P.forEach((b, i) => { const L = b.L, c = X.hit(b, 26), p0 = cqSpl(R.K, L - 0.15), p1 = cqSpl(R.K, L + 0.15), D = Math.sign(p1.x - p0.x) || dir; if (i) X.say('v' + i, L - 0.2, 'cqTwang', { n: 1 + i }); if (X.due('ln' + i, L - 0.1)) X.kind('cqLine', { x: p0.x, y: p0.y - 46, x1: p1.x, y1: p1.y - 46, D: 0.22, T1: E, t0: L - 0.1, life: 12 }); if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqShearS', L, { n: i % 3 }); X.kind('cqPair', { x: c.x, y: c.y, r: 20, an: 0.5, dir: D, t0: L, life: 0.4, n: 5 }); X.star(c, L, 12); X.sparks(c, L, 12, -0.3, { dx: D }); X.dust(c.x, c.fy, L, 5, D); X.shake(L, 3.2, 0.14); X.light(c.x, c.y, 80, L, 0.2, 0.36, [190, 255, 200]); } });
    X.say('hold', R.P.length > 1 ? R.P[Math.ceil(R.P.length / 2) - 1].L + 0.3 : 1e9, 'cqCreak', { n: 3 }); X.say('rip', R.te + 0.1, 'cqRipS'); if (X.due('ripd', R.te + 0.1)) for (const p of R.A) X.kind('cqChips', { x: p.x, y: p.y - 3, dx: 0, dy: -1, gy: p.y, n: 22, sp: 190, wide: 2.2, t0: R.te + 0.1, life: 1.2, seed: X.sd(Math.round(p.y)) }); X.say('ct', R.land - 0.46, 'cqLinkS');
    if (!R.Z) return; const L = R.Z.L, c = X.hit(R.Z, 26); X.say('sw', L - 0.14, 'cqHeavy', { n: 0 }); X.edge('z', L - 0.12, L + 0.04, { k0: 10, k1: 40 }); if (c && X.due('hz', L)) { X.play('cqShearO', L, { n: 1 }); X.kind('cqPair', { x: c.x, y: c.y, r: 60, an: 0.85, gap: 0.03, t0: L, life: 0.8, n: 18 }); X.kind('cqWings', { x: c.x, y: c.y, r: 92, t0: L, life: 1.7 }); X.star(c, L, 22, 0.22); X.ring(c.x, c.fy, 96, L); X.crack(c.x - dir * 10, c.fy + 2, 70, L, { n: 5 }); X.crack(c.x + dir * 4, c.fy + 2, -60, L, { n: 4 }); X.sparks(c, L, 26, -0.8); X.dust(c.x, c.fy, L, 9); X.shake(L, 7.6, 0.42); X.light(c.x, c.y, 180, L, 0.45, 0.6, [180, 255, 196]); }
  },
  cam(a, t, go) { const R = okRun(a), d = R.d, s = t - a.t0, T = cqClock(a, t), p = cqPathAt(a, T); go(cqWin(t, a.t0 + 1.5, R.t0 + 0.02, 1.4, 0.14), p.x + d * 70, p.y - 40, 1.34); go(cqWin(t, R.t0, R.te + 0.3, 0.16, 0.4), (R.A[0].x + R.P.reduce((m, b) => m + cqTg(a, b).x, 0) / R.P.length) / 2, R.H.y - 60, 1.06); if (R.Z) go(cqWin(t, R.Z.L - 0.4, R.Z.L + 0.8, 0.34, 0.8), R.z.x - d * 14, R.z.y - 48, 1.32); },
  dark(a, t) { const R = okRun(a); return 0.22 * cqWin(t, a.t0 + 1.5, R.E + 0.5, 1.2, 0.6); },
  slow(a, t) { const R = okRun(a); return R.Z ? 1 - 0.5 * cqWin(t, R.Z.L - 0.46, R.Z.L - 0.16, 0.12, 0.08) : 1; },
});

// ---------------------------------------------------------------- taking what they have on them, and giving it back
// a little light on a hook: from one of them to him, or home again
FX_KINDS.cqTaken = (q, e, u) => { const G = CQ_R.green, k = smooth(clamp(u / 0.85, 0, 1)), Z = e.him(), A = e.took ? e : Z, B = e.took ? Z : e, at = s => ({ x: lerp(A.x, B.x, s), y: lerp(A.y, B.y, s) - 4 * 30 * s * (1 - s) }); for (let i = 0; i < 26; i++) { const s = k - i * 0.013; if (s < 0) break; const p = at(s), w = 2.6 * (1 - i / 26); for (let m = -w; m <= w; m++) chPut(q, p.x, p.y + m + Math.sin(i * 0.5 + u * 20), i < 4 ? '#ffffff' : G[i < 14 ? 3 : 2]); } const p = at(k), r = 3 + 1.2 * Math.sin(u * 30); if (u < 0.9) for (let a = 0; a < 8; a++) for (let j = 0; j < r * (a % 2 ? 1 : 1.8); j++) chPut(q, p.x + Math.cos(a * 0.785) * j, p.y + Math.sin(a * 0.785) * j, j < r * 0.7 ? '#ffffff' : G[3]); };
{ const on0 = View.on; View.on = function (e) {
  const r = on0.apply(this, arguments); if (e.type !== 'cqTook' && e.type !== 'cqBack') return r; const t = this.F.t, c = this.vis.find(v => v.u.kind === 'collector'), h = this.of(e.unit); if (!c || !h) return r; const A = { x: h.u.x, y: h.u.y - 30 }, B = () => { const w = this.F, a = w.act, p = a && a.actor === c.u && a.blows && a.blows.length ? cqPathAt(a, w.t) : c.u; return { x: p.x, y: p.y - 46 }; }, took = e.type === 'cqTook', n = e.id && GLOSS[e.id] ? GLOSS[e.id].name.toUpperCase() : 'FOCUS';
  Fx.kind('cqTaken', Object.assign({ t0: t + (took ? 0.05 : 0.2), life: 0.6, seed: 3, x: A.x, y: A.y, took, him: B })); Sfx.play(took ? 'cqTakenS' : 'cqGiven', took ? 0.05 : 0.2); this.num(e.unit, null, 0, took ? (e.id ? n + ' TAKEN' : '-' + e.focus + ' FOCUS') : n + ' BACK', took ? 'slow' : 'heal', t + (took ? 0.12 : 0.75)); return r; }; }

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqHooks', 'Hooked Blades', "A hit you don't guard takes one of your good statuses, and he gets it.",
  "When the Collector hits a fighter with his hooked blades and they don't guard in time, he takes one good status from them, like Haste or Regen, and has it himself. If they have none, he takes 2 of their Focus. Break his guard to knock the blades away, and everyone gets back what he took.",
  { pal: { a: '#ffffff', b: '#c8ccd8', c: '#7c8294', d: '#e4b468', e: '#3cb45c' }, rows: ['bb...bb', 'b.b.b.b', '..b.b..', '..bab..', '..b.b..', '.dd.dd.', '.e...e.'] });
Object.assign(SOUNDS, {
  cqLinkS(S, t) { cqClink(S, t, 1240, 0.1); cqClink(S, t + 0.07, 1560, 0.08); },
  cqReel(S, t) { S.swish(t, { dur: 0.36, f0: 600, fp: 2200, f1: 1200, q: 0.8, gain: 0.2, peak: 0.5, pan: -0.2 }); },
  cqSnag(S, t) { cqClink(S, t, 980, 0.16); S.thump(t, { f0: 190, f1: 70, dur: 0.12, gain: 0.34 }); S.tone(t, 0.4, { type: 'sawtooth', f0: 150, f1: 210, gain: 0.04, attack: 0.02 }); },
  cqSkid(S, t) { S.scrape(t, { dur: 0.42, f0: 190, f1: 420, q: 1.5, gain: 0.34, flutter: 36, peak: 0.6 }); },
  cqShearS(S, t, o = {}) { const n = (o && o.n) || 0; for (const d of [0, 0.028]) { S.swish(t + d, { dur: 0.11, f0: 2400 + 300 * n, fp: 5200, f1: 2600, q: 1.1, gain: 0.26, peak: 0.25, pan: d ? 0.2 : -0.2 }); S.burst(t + d, { dur: 0.025, f: 3600 + 400 * n, q: 2, gain: 0.22 }); } cqClink(S, t + 0.03, 1700 + 160 * n, 0.1); S.thump(t, { f0: 180, f1: 60, dur: 0.12, gain: 0.34 }); },
  cqShearO(S, t) { for (const d of [0, 0.035]) { S.swish(t + d, { dur: 0.3, f0: 1400, fp: 5600, f1: 1100, q: 0.8, gain: 0.34, peak: 0.2, pan: d ? 0.4 : -0.4 }); cqClink(S, t + d, d ? 1480 : 1110, 0.16); } S.thump(t, { f0: 200, f1: 36, dur: 0.4, gain: 0.7 }); S.burst(t, { dur: 0.2, f: 2200, f1: 300, type: 'lowpass', gain: 0.4 }); for (const f of [554, 831, 1108]) S.tone(t, 0.8, { type: 'triangle', f0: f, f1: f * 0.99, gain: 0.06, attack: 0.001 }); },
  cqWhir(S, t, o = {}) { const n = Math.min(12, (o && o.n) || 0); S.swish(t, { dur: 0.13, f0: 700 + 50 * n, fp: 1700 + 70 * n, f1: 800, q: 1.2, gain: 0.1, peak: 0.5, pan: n % 2 ? 0.3 : -0.3 }); },
  cqCreak(S, t, o = {}) { const n = (o && o.n) || 0; S.tone(t, 0.46, { type: 'sawtooth', f0: 88 + 26 * n, f1: 118 + 34 * n, gain: 0.035 + 0.008 * n, attack: 0.08 }); S.scrape(t, { dur: 0.48, f0: 300 + 70 * n, f1: 460 + 90 * n, q: 8, gain: 0.12 + 0.03 * n, flutter: 13, peak: 0.6 }); },
  cqTwang(S, t, o = {}) { const n = (o && o.n) || 0; S.tone(t, 0.5, { type: 'sawtooth', f0: 220 + 20 * n, f1: 92, gain: 0.1, attack: 0.001 }); S.tone(t, 0.6, { type: 'triangle', f0: 440 + 40 * n, f1: 180, gain: 0.12, attack: 0.001 }); S.swish(t, { dur: 0.3, f0: 800, fp: 3000, f1: 900, q: 0.7, gain: 0.26, peak: 0.3, pan: n % 2 ? 0.4 : -0.4 }); if (!n) S.thump(t, { f0: 150, f1: 40, dur: 0.3, gain: 0.5 }); },
  cqTakenS(S, t) { S.tone(t, 0.14, { type: 'triangle', f0: 1180, f1: 880, gain: 0.1, attack: 0.002 }); S.tone(t + 0.11, 0.26, { type: 'triangle', f0: 740, f1: 520, gain: 0.1, attack: 0.002 }); },
  cqGiven(S, t) { S.tone(t, 0.16, { type: 'triangle', f0: 660, f1: 660, gain: 0.09, attack: 0.002 }); S.tone(t + 0.12, 0.34, { type: 'triangle', f0: 988, f1: 988, gain: 0.1, attack: 0.002 }); },
});
