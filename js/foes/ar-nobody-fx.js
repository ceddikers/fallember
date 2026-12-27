'use strict';
// SUPER ???: his second form, with the knight's sword, and his third, with nothing. Where he is, where the sword is, what it does to you and to the place, and the sounds. Loads after ar-nobody.js. Blows: ar-nobody-moves.js.
//   ANB.sweep(q, a, t, o)   the air the big sword has just been through   ·   ANB.past(a, u, e, o)   a blow you blocked goes on without you, and something a long way behind you comes apart
{
  const { E, U, key, L, HOME, SW, inHand, stand, dir } = ANB, HX = HOME.x, HY = HOME.y, KZ = AKN_KZ, KY = AKN_KY, WIDE = N3.WIDE, NEAR = { x: 286, y: 211, z: 1.27 };          // (NEAR: for his hands. Everybody in it, and what's on the horizon behind them)
  const C = ['#ffffff', '#f4ecdc', '#cfc8bc', '#8b909e', '#565c6c', '#30343f'].map(N3.hex), W3 = ['#ffffff', '#fff3da', '#ecd2a8', '#c89c72', '#8c6452'].map(N3.hex);
  // ---- the air behind a swing: one shape, white where the edge was last
  ANB.sweep = (q, a, t, o = {}) => {
    const P = [], n = 16, r1 = L, r0 = o.r0 ?? 40; for (let i = 0; i <= n; i++) { const p = SW[a.id](a, t - (o.span ?? 0.11) * i / n); if (!p || p.still || p.fly) break; const z = dir(p.phi, p.e, p.f || -1); P.push({ x: p.x, y: p.y, a: z.a * D2R, s: z.s }); } if (P.length < 3) return;
    for (let i = 1; i < P.length; i++) { while (P[i].a - P[i - 1].a > Math.PI) P[i].a -= TAU; while (P[i].a - P[i - 1].a < -Math.PI) P[i].a += TAU; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x, p.x + Math.cos(p.a) * r1 * p.s); x1 = Math.max(x1, p.x, p.x + Math.cos(p.a) * r1 * p.s); y0 = Math.min(y0, p.y, p.y + Math.sin(p.a) * r1 * p.s); y1 = Math.max(y1, p.y, p.y + Math.sin(p.a) * r1 * p.s); } x0 = Math.max(-20, x0 - 30); y0 = Math.max(-20, y0 - 30); x1 = Math.min(AW + 20, x1 + 30); y1 = Math.min(o.floor != null ? o.floor : AH + 20, y1 + 30); if (x1 - x0 < 4 || y1 - y0 < 4) return;
    N3.paint(q, x0, y0, x1 - x0, y1 - y0, put => {
      for (let i = P.length - 2; i >= 0; i--) { const A = P[i], B = P[i + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(A.a - B.a) * r1 * Math.max(A.s, B.s), Math.hypot(A.x - B.x, A.y - B.y)) / 0.9)); if (m > 400) continue; for (let j = 0; j < m; j++) { const w = j / m, u = (i + w) / n, an = lerp(A.a, B.a, w), sc = lerp(A.s, B.s, w), c = Math.cos(an), s = Math.sin(an), x = lerp(A.x, B.x, w), y = lerp(A.y, B.y, w), R = r1 * sc, r9 = lerp(r0, r1 * 0.94, Math.pow(u, 0.75)) * sc; for (let r = R; r > r9; r -= 0.9) { const z = (R - r) / Math.max(1, R - r9), X = Math.floor(x + c * r), Y = Math.floor(y + s * r), k = z * 0.75 + u * 0.7; if (k > 0.5 && ((X + Y) & 1) && k > 0.5 + 0.3 * hash2(X >> 2, Y >> 2, 5)) continue; if (k > 0.95 && hash2(X >> 1, Y >> 1, 7) < k - 0.5) continue; put(X, Y, C[z < 0.05 || k < 0.1 ? 0 : k < 0.22 ? 1 : k < 0.42 ? 2 : k < 0.7 ? 3 : k < 0.95 ? 4 : 5]); } } }
    });
  };
  // ---- how you take it. how: 2 you blocked it clean (or weren't there), 1 you nearly did, 0 you didn't
  const how = b => (nobSafe(b) ? 2 : b.grade === 'good' ? 1 : 0), gap = (a, u, b) => { const n = a.blows.find(q => q.tgt === u && q.L > b.L + 0.01); return n ? n.L - b.L : 9; };
  const bump = (s, dx, h, D = 0.46) => { if (s > D) return null; const k = s / D, z = Math.min(1, k / 0.6); return { x: dx * (k < 0.3 ? E.out(k / 0.3) : 1 - smooth((k - 0.3) / 0.7)), up: h * 4 * z * (1 - z), roll: 0, pose: k < 0.62 ? 'hurt' : null }; };
  const push = (s, dx, D = 0.72) => (s > D ? null : { x: dx * (s < 0.12 ? E.out(s / 0.12) : 1 - smooth((s - 0.12) / (D - 0.12))), up: 0, roll: 0, pose: 'guard', w: 1 - smooth(U(s, 0.3, D)) });
  const toss = (a, T, u, fly, p = 9) => { const b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, d = View.dirOf(a.actor), dead = N4.out(a, u, T), h = how(b), g = gap(a, u, b); if (h && !dead) return push(s, d * (h > 1 ? p : p * 2), Math.min(0.72, g)); if (dead) return N4.fly(s, { D: 0.62, x: 0.01, h: 44, r: d, dead }); if (g < 1.3) return bump(s, d * 20, 14, Math.min(0.46, g - 0.02)); return N4.fly(s, fly(b, d)); };
  // (a hill that's about to go: it's worth looking at)
  const look = a => { const g = a.nb.gone; if (!g) return []; const z = { x: clamp(g.x, 150, 490), y: Math.max(116, g.y + 8), z: 1.62 }; return [[g.s - 0.52, g.s - 0.18, z], [g.s + 0.85, g.s + 1.25, WIDE]]; };
  const done = (a, K, c, far, seen) => { const e = a.lastL - a.t0; if (a.done && N3.how(a) !== 'end') return K.filter(z => z[0] < e).concat(far ? [[e + 0.1, e + 0.5, WIDE], ...(seen || []), ...(seen && seen.length ? [[e + 2.1, e + 2.5, c]] : [[e + 1.6, e + 2.1, c]])] : [[e + 0.7, e + 1.4, c]]); return K; };
  const once = (N, k) => { if (N[k]) return false; N[k] = 1; return true; };
  // (pulled back, and it shakes)
  const shiver = (p, s, T, t) => { for (const L of T) if (s > L - 0.24 && s < L - 0.055) p.hx += N3.sh(t, 0.7); };
  const arcs = (a, T, o) => T.forEach(L => Fx.kind('anbArc', Object.assign({ a, L, t0: a.t0 + L - 0.16, life: 0.5 }, o)));

  // ================================================================ the second form. Every one of the four starts the same way: he jumps up to the handle and comes down with it
  const take = (a, s) => { const H = a.actor; return { x: key([[0.2, HX - 13, 0.2, 'out'], [0.46, H.x, 0.24]], s, H.x), y: H.y, up: s < 0.2 ? 95 * (1 - (1 - s / 0.2) ** 2) : 95 * Math.max(0, 1 - ((s - 0.2) / 0.26) ** 2) }; };
  const low = (a, s, o) => { const q = inHand(a, s, 180, 0, o); q.e = -Math.asin(clamp((a.actor.y + 1 - q.y) / (L * KY), 0, 1)) / D2R; return q; };
  ANB.take = take; ANB.takeAt = s => (s < 0.2 ? stand() : null);
  const takeS = (a, s) => { if (s < 0.2) return stand(); const q = low(a, s); q.e = lerp(-90, q.e, U(s, 0.2, 0.34)); if (s < 0.34) q.floor = HY + 1; return q; };
  // and ends the same way: back over there in one jump, the point goes in, and he lets himself down
  const stow = (z, k, P, H) => {
    if (z < k + 1.06) { const w = U(z, k + 0.06, k + 1.06); return { x: lerp(P.x, HX + 5, smooth(w) * 0.5 + w * 0.5), y: lerp(P.y, H.y, w), up: (P.up || 0) * (1 - w) + 110 * smooth(w) + 40 * Math.sin(Math.PI * w) }; }
    const f = U(z, k + 1.32, k + 1.48); return { x: z < k + 1.32 ? HX + 5 : key([[k + 1.48, HX - 24, 0.16], [k + 1.74, H.x, 0.24]], z, HX + 5), y: H.y, up: z < k + 1.18 ? lerp(110, 99, U(z, k + 1.06, k + 1.18)) : 99 * (1 - f * f) };
  };
  const stowS = (a, s, z, k, e0) => { if (z >= k + 1.18) return stand({ hit: z - k - 1.18 }); return inHand(a, s, 0, lerp(e0, -90, smooth(U(z, k + 0.08, k + 0.96))), z > k + 0.98 ? { floor: HY + 1 } : {}); };
  const landS = (Sp, L, k) => { Sp('anbYank', L + k + 0.1); Sp('anbStuck', L + k + 1.18); };
  const at1 = (u, r = 132) => ({ x: u.x + r, y: u.y + 1 });
  // a cut in the ground as long as the sword, and what comes up out of it
  const split = (x, y, d, e, o = {}) => { Fx.kind('anbSplit', { floor: true, x, y, d, n: o.n || 1, t0: e.t, life: 4.6, sd: Math.round(x + y) }); Fx.kind('anbRocks', { x: x + d * 70, y: y + 3, n: o.rocks || 9, v: 170, w: 120, sd: 31 + (e.blow ? e.blow.i : 0), big: 1, t0: e.t + 0.02, life: 1.4 }); for (let i = 0; i < 5; i++) N3.dust(x + d * 28 * i, y + 3, 7, 0.02 * i); };

  // ---- MIND IF I? He tries the weight of it, and the tops come off two hills behind him. Then on you, near to far
  N4.add('anbMind', {
    way(a, t) {
      const N = a.nb, H = a.actor, [p, q, r] = N.T, [A, B, D] = N.W, P = at1(A), Q = at1(B), R = at1(D, 124), z = t - r; if (t < 0.46) return take(a, t); if (z > 0.48) return stow(z, 0.42, R, H);
      const f = N.f || (N.f = N4.path([[0.46, H.x, H.y, 0], [0.8, H.x + 6, H.y, 0], [p - 0.36, P.x + 44, P.y, 0], [p - 0.1, P.x + 40, P.y, 0], [p, P.x, P.y, 0], [p + 0.16, P.x - 12, P.y, 0], [q - 0.1, Q.x + 30, Q.y, 4], [q, Q.x, Q.y, 0], [q + 0.14, Q.x + 6, Q.y, 4], [r - 0.26, R.x + 44, R.y, 36], [r - 0.1, R.x + 30, R.y, 54], [r, R.x, R.y, 0], [r + 0.5, R.x, R.y, 0]])), o = f(t); return { x: o[0], y: o[1], up: Math.max(0, o[2]) };
    },
    toss: (a, T, u) => toss(a, T, u, (b, d) => (b.def.k === 'm3' ? { D: 0.5, x: d * 26, h: 24, r: d, lie: 0.5 } : { D: 0.62, x: d * 48, h: 38, r: d, lie: 0.2 }), 10),
    cam(a, s, c) { const [p, q, r] = a.nb.T, H = a.actor; return done(a, [[0.1, 0.5, { x: 478, y: 214, z: 1.55 }], [p - 0.74, p - 0.44, WIDE], [r + 0.02, r + 0.1, { x: 330, y: 188, z: 1.07 }], [r + 0.9, r + 1.5, c]], c); },
    act(a, d, Sp) {
      const N = a.nb, [p, q, r] = N.T, F = View.F; Sp('anbOut', 0.17); Sp('anbHeft', 0.52); Sp('anbWh', p - 0.14); Sp('anbWh', q - 0.14); Sp('anbWh', r - 0.16); landS(Sp, r, 0.42); arcs(a, [p, q, r]); Fx.kind('anbArc', { a, L: 0.62, t0: a.t0 + 0.46, life: 0.5, span: 0.1 });
      [[13, 0.6], [8, 0.68]].forEach(([i, at]) => { const P = ANF.all()[i]; if (!P || !ANF.up(F, i)) return; Fx.kind('anbSlit', { x: P.cx, y: P.y + P.h * 0.42, w: P.w * 0.62, t0: a.t0 + at, life: 0.4 }); ANF.hit(F, i, { t: a.t0 + at + 0.3, dir: 1, cut: { y: 0.4, sl: -0.3 } }); Sp('anbSlice', at); Sp('anbSlideS', at + 0.42); });
    },
    stop(a, d, Sp) { Sp('anbStuck', 0.7); },
    land(a, u, k, hit, d, Sp, e) { const P = N4.at(a, a.nb.T[k === 'm1' ? 0 : k === 'm2' ? 1 : 2]); N3.shake(k === 'm3' ? 13 : 7, k === 'm3' ? 0 : d, k === 'm3' ? 0.45 : 0.25); if (k === 'm3') { Sp('anbCut'); split(P.x + d * 16, P.y, d, e); } else for (let i = 0; i < 3; i++) Fx.dust({ x: u.x + d * 14 * i, y: u.y, dir: k === 'm1' ? d : -d, n: 6, t0: e.t + 0.02 * i }); },
    state(v, p, s, a, t) { shiver(p, s, a.nb.T, t); },
  });
  SW.anbMind = (a, s) => {
    if (s < 0.46) return takeS(a, s); const [p, q, r] = a.nb.T, z = s - r; if (z > 0.42) return stowS(a, s, z, 0.42, -11);
    const phi = key([[0.5, 180], [p - 0.3, 180, 0.2], [p - 0.1, 192, 0.2], [p, 0, 0.1, 'in'], [p + 0.14, -52, 0.14, 'out'], [q - 0.24, -66, 0.2], [q - 0.1, -76, 0.14], [q, 0, 0.1, 'in'], [q + 0.14, 58, 0.14, 'out'], [r - 0.28, 0, 0.2]], s, 180), e = key([[0.64, 66, 0.18, 'out'], [0.74, 50, 0.1], [0.9, 58, 0.14], [p - 0.5, 50, 0.3], [p - 0.28, 14, 0.2], [p - 0.1, 18, 0.16], [p, 1, 0.1, 'in'], [p + 0.14, -4, 0.14], [q - 0.1, -6, 0.2], [q, 1, 0.1], [q + 0.14, 8, 0.14], [r - 0.28, 84, 0.2], [r - 0.1, 116, 0.18], [r, -3, 0.1, 'in'], [r + 0.05, -11, 0.05, 'out']], s, -7);
    return inHand(a, s, phi, e);
  };

  // ---- BEHIND HIM. The point of it drags along behind. He gets there first, and it's still coming
  N4.add('anbBehind', {
    way(a, t) {
      const N = a.nb, H = a.actor, z = N.W[0], [p, q] = N.T, w = t - q, R = { x: z.x + 74, y: z.y + 1 }; if (t < 0.46) return take(a, t); if (w > 0.52) return stow(w, 0.46, R, H);
      const f = N.f || (N.f = N4.path([[0.46, H.x, H.y, 0], [0.6, H.x - 4, H.y, 0], [p - 0.3, z.x + 104, z.y + 1, 0], [p - 0.07, z.x + 100, z.y + 1, 0], [p, z.x + 16, z.y + 1, 5], [p + 0.12, z.x + 20, z.y + 1, 9], [p + 0.34, z.x + 60, z.y + 1, 0], [q - 0.1, z.x + 84, z.y + 1, 0], [q, R.x, R.y, 0], [q + 0.6, R.x, R.y, 0]])), o = f(t); return { x: o[0], y: o[1], up: Math.max(0, o[2]) };
    },
    toss: (a, T, u) => toss(a, T, u, (b, d) => (b.def.k === 'knee' ? { D: 0.4, x: d * 16, h: 18, r: d, lie: 0 } : { D: 0.5, x: d * 30, h: 22, r: d, lie: 0.5 }), 12),
    cam(a, s, c) { const N = a.nb, [p, q] = N.T, z = N.W[0]; return done(a, [[0.14, 0.7, { x: 440, y: 222, z: 1.5 }], [p - 0.72, p - 0.42, WIDE], ...(q - p > 1 ? [[p + 0.05, p + 0.3, { x: z.x + 60, y: z.y - 58, z: 1.4 }], [q - 0.62, q - 0.36, WIDE]] : []), [q + 0.95, q + 1.55, c]], c); },
    act(a, d, Sp) { const N = a.nb, [p, q] = N.T; Sp('anbOut', 0.17); Sp('anbDragS', 0.5, { d: p - 0.55 }); Sp('nobCloth', p - 0.12); Sp('anbHeft', q - 0.5); Sp('anbWh', q - 0.14); landS(Sp, q, 0.46); arcs(a, [q], { r0: 30 }); Fx.kind('anbGroove', { floor: true, a, z0: 0.44, z1: p - 0.02, t0: a.t0 + 0.44, life: p + 2.6 }); Fx.kind('anbSparks', { a, z0: 0.46, z1: p, t0: a.t0 + 0.46, life: p - 0.4 }); },
    land(a, u, k, hit, d, Sp, e) { if (k === 'knee') { Sp('anbKnee'); N3.shake(6, d, 0.2); Fx.kind('anbPunch', { x: u.x, y: u.y - 26, d, a: -0.5, R: 30, t0: e.t, life: 0.26 }); return; } Sp('anbCut'); N3.shake(15, 0, 0.5); const P = N4.at(a, a.nb.T[1]); split(P.x + d * 14, P.y, d, e, { rocks: 13 }); },
    state(v, p, s, a, t) { shiver(p, s, a.nb.T, t); },
  });
  SW.anbBehind = (a, s) => {
    if (s < 0.34) return takeS(a, s); const [p, q] = a.nb.T, z = s - q; if (z > 0.46) return stowS(a, s, z, 0.46, -11); if (s < p + 0.12) return low(a, s);
    return inHand(a, s, 180, key([[p + 0.4, 14, 0.24], [q - 0.12, 58, Math.max(0.2, q - p - 0.56)], [q, 182, 0.12, 'in'], [q + 0.05, 191, 0.05, 'out']], s, -8));
  };

  // ---- ON TOP. Up it goes, out of sight. He runs up it as it comes down, and rides it into the ground
  const topM = N => { const R = N.R, x = R.reduce((s, h) => s + h.x, 0) / R.length, y = R.reduce((s, h) => s + h.y, 0) / R.length; return { x, y: y + 1 }; };
  const topS = (N, s) => { const M = N.M || (N.M = topM(N)), t = N.T[0], f = N.g || (N.g = N4.path([[t - 1.0, M.x + 226, -190], [t - 0.7, M.x + 190, -34], [t - 0.42, M.x + 146, 78], [t - 0.18, M.x + 108, 176], [t, M.x + 74, M.y - 25], [t + 0.12, M.x + 62, M.y - 22], [t + 0.9, M.x + 60, M.y - 22]])), o = f(s); return { x: o[0], y: o[1], phi: 0, e: key([[t - 0.55, -58, 0.45, 'lin'], [t - 0.1, -26, 0.45, 'lin'], [t, -9, 0.1, 'in'], [t + 0.1, -11, 0.1]], s, -78), f: -1 }; };
  N4.add('anbTop', {
    way(a, t) {
      const N = a.nb, H = a.actor, T = N.T[0], M = N.M || (N.M = topM(N)), z = t - T; if (t < 0.46) return take(a, t); const on = (s, r) => { const p = topS(N, s), v = dir(p.phi, p.e, -1); return { x: p.x + v.x * r, y: p.y + v.y * r - 9 }; };
      const P = on(T + 0.7, 40), Q = { x: P.x, y: M.y, up: M.y - P.y }; if (z > 0.78) return stow(z, 0.72, Q, H); if (t < T - 1.06) return { x: lerp(H.x, H.x - 6, U(t, 0.6, 1)), y: H.y };
      if (t < T - 0.72) { const o = on(T - 0.72, 138), k = U(t, T - 1.06, T - 0.72), j = U(k, 0.55, 1); return { x: lerp(H.x - 6, o.x, k * k * 0.4 + 0.6 * k), y: lerp(H.y, M.y, k), up: (M.y - o.y) * (1 - (1 - j) ** 2) }; }
      const r = key([[T - 0.4, 40, 0.32, 'out']], t, 138), o = on(t, r), b = z > 0 ? 9 * Math.max(0, Math.sin(U(z, 0.02, 0.24) * Math.PI)) : 0; return { x: o.x, y: M.y, up: Math.max(0, M.y - o.y + b) };
    },
    toss: (a, T, u) => toss(a, T, u, (b, d) => { const i = a.nb.R.indexOf(u); return { D: 0.8 + 0.05 * i, x: d * (24 + 10 * i), h: 70 + 10 * i, r: d * 2, lie: 0.36 }; }, 14),
    cam(a, s, c) { const T = a.nb.T[0]; return done(a, [[0.14, 0.44, { x: 452, y: 226, z: 1.5 }], [0.5, 0.74, { x: 440, y: 150, z: 1.2 }], [Math.min(T - 1.0, 1.2), T - 0.62, WIDE], [T, T + 0.06, { x: 268, y: 208, z: 1.1 }], [T + 0.4, T + 0.7, WIDE], [T + 1.2, T + 1.8, c]], c); },
    act(a, d, Sp) { const N = a.nb, T = N.T[0]; Sp('anbOut', 0.17); Sp('anbTossS', 0.52); Sp('anbFallS', T - 1.0); for (let i = 0; i < 4; i++) Sp('anbStepS', T - 0.68 + 0.075 * i); landS(Sp, T, 0.72); Fx.kind('anbFall', { a, t0: a.t0 + T - 0.6, life: 0.62 }); },
    land(a, u, k, hit, d, Sp, e) { if (!once(a.nb, 'l1')) return; const M = a.nb.M || topM(a.nb); Sp('anbRideS'); N3.shake(18, 0, 0.6); split(M.x + 74, M.y, d, e, { rocks: 16, n: 2 }); Fx.kind('anbRing', { floor: true, x: M.x, y: M.y, R: 120, t0: e.t, life: 0.5 }); },
  });
  SW.anbTop = (a, s) => {
    const N = a.nb, T = N.T[0], z = s - T; if (s < 0.46) return takeS(a, s); if (z > 0.72) return stowS(a, s, z, 0.72, -11);
    if (s < 0.6) { const q = low(a, s); q.e = lerp(q.e, 84, E.in(U(s, 0.5, 0.6))); return q; } if (s < 1.05) { const o = N.o || (N.o = N4.hands(a, 0.6).h[0]), w = s - 0.6; return { x: o.x - 10 * w, y: o.y - 1180 * w, phi: 180, e: 84 + 560 * w, f: -1 }; } return s > T - 1 ? topS(N, s) : null;
  };

  // ---- SWUNG ROUND. He holds on, and it swings him
  const rnd = a => { const N = a.nb; if (N.q) return N.q; const T = N.T, X = 294, Y = Math.max(...N.R.map(h => h.y)) * 0.5 + Math.min(...N.R.map(h => h.y)) * 0.5, hand = { x: X - 12, y: Y - 28 }, A = T.slice(0, 4).map((t, i) => Math.atan2((N.W[i].y - 23 - hand.y) / KZ, hand.x - N.W[i].x) / D2R + 360 * (i + 1)); return (N.q = { X, Y, A, Z: at1(N.W[4], 122) }); };
  const rndPhi = (a, s) => { const { A } = rnd(a), T = a.nb.T; if (s < T[0]) { const k = U(s, 0.5, T[0]); return lerp(180, A[0], k * k * 0.55 + k * 0.45); } for (let i = 0; i < 3; i++) if (s < T[i + 1]) return lerp(A[i], A[i + 1], (s - T[i]) / (T[i + 1] - T[i])); return lerp(A[3], 1800, smooth(U(s, T[3], T[4] - 0.3))); };
  N4.add('anbRound', {
    way(a, t) {
      const N = a.nb, H = a.actor, T = N.T, q = rnd(a), z = t - T[4]; if (t < 0.46) return take(a, t); if (z > 0.5) return stow(z, 0.44, q.Z, H);
      const f = N.f || (N.f = N4.path([[0.46, H.x, H.y, 0], [T[0] - 0.12, q.X + 6, q.Y, 5], [T[1], q.X - 3, q.Y + 3, 8], [T[2], q.X + 3, q.Y - 3, 8], [T[3], q.X, q.Y, 8], [T[4] - 0.3, q.Z.x + 34, q.Z.y, 40], [T[4] - 0.1, q.Z.x + 24, q.Z.y, 62], [T[4], q.Z.x, q.Z.y, 0], [T[4] + 0.6, q.Z.x, q.Z.y, 0]])), o = f(t), g = rndPhi(a, t) * D2R, w = smooth(U(t, 0.6, T[0])) * (1 - U(t, T[3] + 0.1, T[4] - 0.3));
      return { x: o[0] + 11 * w * Math.cos(g), y: o[1] - 5 * w * Math.sin(g), up: Math.max(0, o[2]), face: t > 0.62 && t < T[4] - 0.36 && Math.cos(g) < 0 ? -1 : 1 };
    },
    toss: (a, T, u) => toss(a, T, u, (b, d) => (b.def.k === 'rz' ? { D: 0.5, x: d * 28, h: 24, r: d, lie: 0.5 } : { D: 0.66, x: d * 34, h: 34, r: d, lie: 0.1 }), 10),
    cam(a, s, c) { const T = a.nb.T; return done(a, [[0.14, 0.46, { x: 440, y: 224, z: 1.45 }], [T[0] - 0.62, T[0] - 0.3, WIDE], [T[4] + 0.02, T[4] + 0.1, { x: 320, y: 190, z: 1.07 }], [T[4] + 0.92, T[4] + 1.5, c]], c); },
    act(a, d, Sp) { const T = a.nb.T; Sp('anbOut', 0.17); T.forEach((t, i) => Sp(i < 4 ? 'anbSpin' : 'anbWh', t - (i < 4 ? 0.24 : 0.15), { i })); landS(Sp, T[4], 0.44); Fx.kind('anbWhirl', { a, z0: 0.62, z1: T[4] - 0.36, t0: a.t0 + 0.6, life: T[4] }); arcs(a, [T[4]]); },
    land(a, u, k, hit, d, Sp, e) { if (k === 'rz') { Sp('anbCut'); N3.shake(14, 0, 0.5); const P = N4.at(a, a.nb.T[4]); split(P.x + d * 16, P.y, d, e, { rocks: 12 }); return; } N3.shake(6, d, 0.2); for (let i = 0; i < 2; i++) Fx.dust({ x: u.x + d * 12 * i, y: u.y, dir: d, n: 6, t0: e.t + 0.02 * i }); },
    state(v, p, s, a, t) { shiver(p, s, [a.nb.T[4]], t); },
  });
  SW.anbRound = (a, s) => {
    if (s < 0.46) return takeS(a, s); const T = a.nb.T, z = s - T[4]; if (z > 0.44) return stowS(a, s, z, 0.44, -11); const e = key([[T[0] - 0.24, 1, T[0] - 0.8], [T[4] - 0.32, 74, 0.28], [T[4] - 0.1, 118, 0.2], [T[4], -3, 0.1, 'in'], [T[4] + 0.05, -11, 0.05, 'out']], s, -8); const q = inHand(a, s, s > T[4] - 0.3 ? 0 : rndPhi(a, s), e); q.f = -1; return q;
  };

  // ================================================================ the third form. Nothing in his hands
  // a blow you block goes on without you: wind you can see, nothing at all, and then something a long way off comes apart. The big ones go for a hill
  ANB.past = (a, u, e, o = {}) => {
    const F = View.F, d = View.dirOf(a.actor), all = ANF.all(), left = all.reduce((n, P, i) => n + (ANF.up(F, i) ? 1 : 0), 0), H = N4.at(a, N3.now(a)), y = u.y - 28; let i = o.none || (left <= 6 && !u0(a).anbDone) ? -1 : ANF.pick(F, { x0: H.x, y0: H.y - 28, x: u.x, y, big: o.big, n: e.blow ? e.blow.i : 0 }); const P = i >= 0 ? all[i] : { cx: clamp(u.x + d * 150, 12, 628), cy: 178, w: 20 };
    Fx.kind('anbWind', { x0: u.x + d * 6, y0: y, x1: P.cx, y1: P.cy, t0: e.t + 0.03, life: 0.34, big: o.big }); Sfx.play('anbAir', 0.02, { g: o.big ? 1 : 0.7 }); if (i < 0) { Sfx.play('anbFar', 0.62, { g: 0.5 }); Fx.kind('anbPuff', { x: P.cx, y: P.cy, t0: e.t + 0.6, life: 1.2 }); return; }
    const w = e.blow && e.blow.def.last && nobSafe(e.blow) ? 1.15 : 0.6; ANF.hit(F, i, { t: e.t + w, dir: d, big: o.big }); if (o.big) { a.nb.gone = { x: P.cx, y: P.cy, s: N3.now(a) + w }; Sfx.play('anbThru', w - 0.56); } Sfx.play(o.big ? 'anbHill' : 'anbFar', w + (o.big ? 0.06 : 0.04)); View.nmShake = (View.nmShake || []).filter(q => q.t > F.t - 0.5).concat([{ t: e.t + w + 0.08, amp: o.big ? 7 : 2.5 }]);
  };
  const u0 = a => a.actor.mem;
  const step = (z, k, P, H) => { const w = U(z, k + 0.05, k + 0.56); return { x: lerp(P.x, H.x, 1 - (1 - w) ** 2.2), y: lerp(P.y, H.y, smooth(w)), up: 12 * Math.sin(Math.PI * w) }; };
  const fist = (a, u, e, hit, d, Sp, o) => { Sp(o.big ? 'anbFistB' : 'anbFist', 0, { i: e.blow.i }); N3.shake(o.big ? 15 : 6 + (o.s || 0), d, o.big ? 0.5 : 0.2); Fx.kind('anbPunch', { x: u.x, y: u.y - (o.h || 28), d: o.d || d, a: o.a || 0, R: o.R || 34, t0: e.t, life: o.big ? 0.42 : 0.28, big: o.big }); if (!hit || e.blow.grade === 'good') ANB.past(a, u, e, o); if (o.big || o.s) for (let i = 0; i < 3; i++) Fx.dust({ x: u.x + d * 10 * i, y: u.y + 1, dir: d, n: 7, t0: e.t + 0.03 * i }); };

  // ---- ONE. He walks up to you. He puts one hand out to see how far you are. Then the other one
  N4.add('anbOne', {
    way(a, t) { const N = a.nb, H = a.actor, z = N.W[0], T = N.T[0], w = t - T, R = { x: z.x + 28, y: z.y + 1 }; if (w > 0.64) return step(w, 0.6, R, H); const f = N.f || (N.f = N4.path([[0.1, H.x, H.y], [0.3, H.x - 12, H.y], [1.04, z.x + 54, z.y + 1], [1.22, z.x + 50, z.y + 1], [T - 0.3, z.x + 53, z.y + 1], [T - 0.07, z.x + 58, z.y + 1], [T, z.x + 30, z.y + 1], [T + 0.14, R.x, R.y], [T + 0.7, R.x, R.y]])), o = f(t); return { x: o[0], y: o[1] }; },
    toss(a, T, u) { const b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, d = View.dirOf(a.actor), dead = N4.out(a, u, T), h = how(b); if (h && !dead) return push(s, d * (h > 1 ? 30 : 46), 1.25); return N4.fly(s, dead ? { D: 0.86, x: 0.01, h: 78, r: d * 2, dead } : { D: 0.86, x: d * Math.min(118, u.x - 56), h: 50, r: d * 2, lie: 0.5 }); },
    cam(a, s, c) { const N = a.nb, T = N.T[0], z = N.W[0]; return done(a, [[0.16, 0.8, { x: z.x + 92, y: z.y - 66, z: 1.5 }], [T - 0.82, T - 0.5, NEAR], [T, T + 0.05, { x: z.x + 40, y: 214, z: 1.4 }], [T + 0.22, T + 0.5, WIDE], ...look(a, T), [T + 1.6, T + 2.05, c]], c, true, look(a, T)); },
    act(a, d, Sp) { const N = a.nb, T = N.T[0]; for (let i = 0; i < 4; i++) Sp('anbStepS', 0.32 + 0.22 * i, { g: 0.7 }); Sp('anbPull', T - 0.52, { far: N.far }); Sp('anbJabS', T - 0.08, { g: 1.4 }); Fx.kind('anbLean', { floor: true, a, z0: T - 0.4, z1: T, t0: a.t0 + T - 0.4, life: 0.42 }); },
    land(a, u, k, hit, d, Sp, e) { fist(a, u, e, hit, d, Sp, { big: true, R: 62, h: 29 }); },
    state(v, p, s, a, t) { const T = a.nb.T[0]; if (s > T - 0.42 && s < T - 0.05) p.hx += N3.sh(t, a.nb.far ? 1 : 0.7); },
  });

  // ---- LEFT, RIGHT. Every one of them moves you, and he's still in front of you
  const slid = (a, t) => a.nb.T.reduce((x, L) => x + 10 * E.out(U(t, L, L + 0.13)), 0);
  N4.add('anbLR', {
    way(a, t) { const N = a.nb, H = a.actor, z = N.W[0], [p, q, r, s] = N.T, w = t - s; if (w > 0.48) return step(w, 0.44, { x: z.x + 28 - 40, y: z.y + 1 }, H); const f = N.f || (N.f = N4.path([[0.2, H.x, H.y], [0.36, H.x + 5, H.y], [p - 0.14, z.x + 50, z.y + 1], [p, z.x + 30, z.y + 1], [q - 0.12, z.x + 38, z.y + 1], [q, z.x + 26, z.y + 1], [r - 0.24, z.x + 38, z.y + 7], [r, z.x + 21, z.y + 1], [s - 0.1, z.x + 52, z.y + 1], [s, z.x + 31, z.y + 1], [s + 0.12, z.x + 28, z.y + 1], [s + 0.6, z.x + 28, z.y + 1]])), o = f(t); return { x: o[0] - slid(a, t), y: o[1] }; },
    toss(a, T, u) {
      const b = nmLast(a, u, T); if (!b) return null; const N = a.nb, s = T - b.nobT, d = View.dirOf(a.actor), dead = N4.out(a, u, T), h = how(b), X = d * slid(a, b.nobT - a.t0 + s), last = b.def.last; if (dead) return N4.fly(s, { D: 0.66, x: 0.01, h: 46, r: d, dead, from: { x: X, up: 0, r: 0 } }); if (last && !h) return N4.fly(s, { D: 0.7, x: X + d * 54, h: 40, r: d, lie: 0.36, from: { x: X, up: 0, r: 0 } });
      const back = a.done ? 1 - smooth(U(T - a.lastL, 0.4, 0.95)) : 1; if (back <= 0) return null; return { x: X * back, up: h ? 0 : 10 * Math.sin(Math.PI * Math.min(1, s / 0.24)), roll: 0, pose: s < 0.3 ? (h ? 'guard' : 'hurt') : null, w: h ? 1 - smooth(U(s, 0.22, 0.3)) : undefined };
    },
    cam(a, s, c) { const N = a.nb, T = N.T; return done(a, [[0.1, 0.4, { x: 400, y: 214, z: 1.5 }], [T[0] - 0.6, T[0] - 0.38, NEAR], [T[3] + 0.15, T[3] + 0.5, WIDE], [T[3] + 1.0, T[3] + 1.45, c]], c, true); },
    act(a, d, Sp) { const T = a.nb.T; Sp('nobCloth', 0.3); Sp('anbDashS', 0.36); T.forEach((t, i) => Sp('anbJabS', t - 0.08, { i, g: 0.8 })); Fx.dust({ x: a.actor.x + 8, y: a.actor.y, dir: -d, n: 9, t0: a.t0 + 0.36 }); },
    land(a, u, k, hit, d, Sp, e) { const i = e.blow.i, q = [{ R: 28, h: 30, none: true }, { R: 38, h: 33, a: 0.2, s: 1 }, { R: 36, h: 34, a: -1.25, none: true }, { R: 48, h: 29, s: 3 }][i] || {}; const o = Object.assign({}, q), X = d * slid(a, a.nb.T[i] || 0); fist(a, { x: u.x + X, y: u.y }, e, hit, d, Sp, o); },
    state(v, p, s, a, t) { shiver(p, s, a.nb.T, t); },
  });

  // ---- ALL OF YOU. Straight through the three of you, and he never goes any faster
  const OFF = [18, 27, 29, 29, 18, 31], ALLO = [{ R: 32, h: 34 }, { R: 32, h: 34 }, { R: 36, h: 27, s: 1 }, { R: 30, h: 30 }, { R: 34, h: 34 }, { R: 52, h: 29, s: 4 }];
  const allK = a => { const N = a.nb; if (N.K) return N.K; const H = a.actor; let x = H.x, y = H.y, px = -1; const S = [], K = [[0.12, x, y]]; N.T.forEach((t, i) => { const u = N.W[i]; let sd = x >= u.x ? 1 : -1; if (u === N.W[i - 1]) sd = -S[i - 1]; S.push(sd); x = u.x + sd * OFF[i]; y = u.y + 1; K.push([t, x, y]); px = x; }); K.push([N.T[5] + 0.14, x - S[5] * 3, y], [N.T[5] + 0.6, x - S[5] * 3, y]); return (N.K = { S, f: N4.path(K), P: { x: x - S[5] * 3, y } }); };
  N4.add('anbAll', {
    way(a, t) { const N = a.nb, T = N.T, Q = allK(a), w = t - T[5]; let i = 0; while (i < 5 && t > (T[i] + T[i + 1]) / 2 + 0.03) i++; if (w > 0.48) return Object.assign(step(w, 0.44, Q.P, a.actor), { face: w > 0.62 ? 1 : Q.S[5] }); const o = Q.f(t); return { x: o[0], y: o[1], up: 0, face: Q.S[i] }; },
    toss(a, T, u) { const b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, sd = allK(a).S[b.i ?? a.blows.indexOf(b)] || 1, d = -sd, dead = N4.out(a, u, T), h = how(b), g = gap(a, u, b); if (h && !dead) return push(s, d * (h > 1 ? 10 : 20), Math.min(0.7, g)); if (dead) return N4.fly(s, { D: 0.62, x: 0.01, h: 44, r: d, dead }); if (g < 1.3) return bump(s, d * 18, 14, Math.min(0.46, g - 0.02)); return N4.fly(s, b.def.last ? { D: 0.72, x: d * 62, h: 40, r: d, lie: 0.4 } : { D: 0.6, x: d * 26, h: 30, r: d, lie: 0.1 }); },
    cam(a, s, c) { const T = a.nb.T; return done(a, [[0.14, 0.44, { x: 392, y: 214, z: 1.5 }], [T[0] - 0.62, T[0] - 0.38, NEAR], [T[5] + 0.15, T[5] + 0.5, WIDE], [T[5] + 1.1, T[5] + 1.55, c]], c, true); },
    act(a, d, Sp) { const T = a.nb.T; for (let s = 0.3; s < T[5]; s += 0.27) Sp('anbStepS', s, { g: 0.55 }); T.forEach((t, i) => Sp('anbJabS', t - 0.07, { i, g: 0.7 })); },
    land(a, u, k, hit, d, Sp, e) { const i = Math.min(5, e.blow.i), sd = allK(a).S[i], o = Object.assign({ d: -sd, none: i % 2 === 0 && i < 5 }, ALLO[i]); fist(a, u, e, hit, -sd, Sp, o); },
    state(v, p, s, a, t) { shiver(p, s, [a.nb.T[5]], t); },
  });

  // ---- POCKET. One of them goes back in, and it's the leg on that side
  N4.add('anbPock', {
    way(a, t) { const N = a.nb, H = a.actor, z = N.W[0], [p, q] = N.T, w = t - q, R = { x: z.x + 32, y: z.y + 1 }; if (w > 0.38) return step(w, 0.36, R, H); const f = N.f || (N.f = N4.path([[0.44, H.x, H.y, 0], [p - 0.3, z.x + 74, z.y + 1, 0], [p - 0.09, z.x + 54, z.y + 1, 0], [p, z.x + 31, z.y + 1, 0], [p + 0.16, z.x + 32, z.y + 1, 0], [p + 0.34, z.x + 62, z.y + 5, 9], [q - 0.3, z.x + 70, z.y + 5, 0], [q - 0.09, z.x + 52, z.y + 1, 0], [q, z.x + 31, z.y + 1, 0], [q + 0.4, R.x, R.y, 0]])), o = f(t); return { x: o[0], y: o[1], up: Math.max(0, o[2]) }; },
    toss: (a, T, u) => toss(a, T, u, (b, d) => (b.def.k === 'pz' ? { D: 0.74, x: d * 72, h: 42, r: d * 2, lie: 0.34 } : { D: 0.5, x: d * 24, h: 26, r: d, lie: 0 }), 18),
    cam(a, s, c) { const [p, q] = a.nb.T; return done(a, [[0.1, 0.44, { x: 420, y: 214, z: 1.5 }], [p - 0.64, p - 0.4, NEAR], [q + 0.15, q + 0.45, WIDE], [q + 0.95, q + 1.45, c]], c, true); },
    act(a, d, Sp) { const [p, q] = a.nb.T; Sp('nobCloth', 0.1); Sp('anbDashS', 0.46); Sp('anbKickS', p - 0.12); Sp('nobCloth', p + 0.24); Sp('anbKickS', q - 0.12); for (let i = 0; i < 4; i++) Fx.dust({ x: a.actor.x - 26 * i, y: a.actor.y + 1, dir: -d, n: 5, t0: a.t0 + 0.5 + 0.06 * i }); },
    land(a, u, k, hit, d, Sp, e) { fist(a, u, e, hit, d, Sp, k === 'pz' ? { R: 50, h: 28, s: 5, big: false } : { R: 40, h: 24, s: 2 }); },
    state(v, p, s, a, t) { shiver(p, s, a.nb.T, t); },
  });

  // ================================================================ JUST THE ONCE: the first thing of yours he catches, he does to the ground next to you
  { const Z = a => a.nb.you || a.target || View.F.living('hero')[0]; NOB_WAY.anbShow = (a, T) => { const H = a.actor, z = Z(a), s = T - a.t0, X = z.x + 52, w = U(s, 1.1, 1.86); return { x: s < 1.1 ? key([[0.62, X + 16, 0.28], [0.86, X, 0.14, 'in']], s, H.x) : lerp(X, H.x, smooth(w)), y: s < 1.1 ? lerp(H.y, z.y + 2, smooth(U(s, 0.34, 0.62))) : lerp(z.y + 2, H.y, w), up: s > 0.6 && s < 0.86 ? 10 * Math.sin(Math.PI * U(s, 0.6, 0.86)) : 0, flip: View.dirOf(H) < 0 }; };
    N3.move('anbShow', { cam(a, s, c) { const z = Z(a); return [[0.2, 0.6, { x: z.x + 60, y: z.y - 50, z: 1.35 }], [1.2, 1.8, c]]; }, act(a, d, Sp) { const z = Z(a), t = a.t0 + ANB_ONCE.hit; Sp('nobCloth', 0.34); Sp('anbKickS', ANB_ONCE.hit - 0.14); Sp('anbCut', ANB_ONCE.hit); se5Due(View.F, t, () => { const F = View.F, e = { t: F.t }; N3.shake(12, 0, 0.4); Fx.kind('anbSplit', { floor: true, x: z.x + 34, y: z.y + 3, d: -1, n: 3, t0: F.t, life: 4, sd: 7, short: true }); Fx.kind('anbRocks', { x: z.x + 34, y: z.y + 4, n: 9, v: 150, w: 26, sd: 5, t0: F.t, life: 1.2 }); N3.dust(z.x + 34, z.y + 3, 10); void e; }); } }); }

  // ================================================================ the pictures
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
  Object.assign(FX_KINDS, {
    anbArc(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const h = N3.how(a), t = N3.now(a), z = e.L; if (h && h !== 'end' && t > a.lastL - a.t0 + 0.06 || t < z - 0.13 || t > z + 0.2) return; const f = 1 - smooth(U(t, z + 0.05, z + 0.2)); ANB.sweep(q, a, Math.min(t, z + 0.13), { r0: e.r0, span: (e.span || 0.1) * f + 0.004 }); },
    anbWhirl(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const h = N3.how(a), t = N3.now(a); if (h && h !== 'end' || t < e.z0 || t > e.z1 + 0.1) return; ANB.sweep(q, a, Math.min(t, e.z1), { r0: 54, span: 0.13 * U(t, e.z0, e.z0 + 0.4) * (1 - U(t, e.z1, e.z1 + 0.1)) + 0.004 }); },
    // where the point has been: a line in the ground, and what flies up off it
    anbGroove(q, e, u, dt) { const a = e.a, F = View.F, P = e.P || (e.P = []); if (F.act === a && !a.done) { const t = Math.min(N3.now(a), e.z1); while ((e.z ?? e.z0) < t) { e.z = (e.z ?? e.z0) + 0.02; const p = SW[a.id](a, e.z); if (!p) break; const v = dir(p.phi, p.e, p.f || -1); P.push([p.x + v.x * L, p.y + v.y * L]); } } const f = 1 - U(dt, e.life - 0.7, e.life); P.forEach(([x, y], i) => { if (hash2(i, 3, 1) > f * 1.1) return; const n = i && Math.abs(P[i - 1][0] - x) + 2; px(q, x - 1, y, n || 3, 2, '#5c3a34'); px(q, x - 1, y - 1, n || 3, 1, i % 3 ? '#f0cfa4' : '#c08c68'); }); },
    anbSparks(q, e) { const a = e.a; if (View.F.act !== a || a.done) { e.life = 0; return; } const t = N3.now(a); if (t < e.z0 || t > e.z1) return; const p = SW[a.id](a, t), v = dir(p.phi, p.e, p.f || -1), x = p.x + v.x * L, y = p.y + v.y * L; for (let i = 0; i < 9; i++) { const k = (t * 5 + i / 9) % 1, h = hash2(i, Math.floor(t * 5 + i / 9), 4), X = x + 8 + 46 * k * (0.5 + h), Y = y - (26 * h + 6) * k + 34 * k * k; px(q, X, Y, k < 0.4 ? 3 : 2, 1, k < 0.3 ? '#ffffff' : k < 0.6 ? '#ffe08a' : '#ff9a4a'); } },
    // coming down: the air it pushes ahead of it, up both sides
    anbFall(q, e) { const a = e.a; if (View.F.act !== a || a.done) { e.life = 0; return; } const t = N3.now(a), T = a.nb.T[0], p = SW[a.id](a, t); if (!p || t > T) return; const v = dir(p.phi, p.e, -1), X = p.x + v.x * L, Y = p.y + v.y * L, k = U(t, T - 0.6, T); for (let j = 0; j < 7; j++) { const o = (j - 3) * 6, l = (26 + 30 * hash2(j, Math.floor(t * 30), 2)) * k, n = Math.floor(l / 2); for (let i = 0; i < n; i++) { if (i > n * 0.5 && i & 1) continue; const r = 8 + i * 2 + Math.abs(o) * 1.2; px(q, X - v.x * r + v.y * o * 0.8 + 4, Y - v.y * r - v.x * o * 0.8, 2, 1, i < 3 ? '#ffffff' : i < n * 0.6 ? '#f4e6cc' : '#c9a684'); } } },
    // a cut in the ground, as long as what made it. n: how many. short: a kick's
    anbSplit(q, e, u, dt) { const f = 1 - U(dt, e.life - 1.2, e.life), g = E.out(U(dt, 0, 0.1)), n = e.n || 1, len = e.short ? 26 : 150; for (let j = 0; j < (e.short ? 5 : n); j++) { const sg = e.short ? [0.1, 0.9, 2.1, 3.3, 5][j] : 0, m = Math.round(len * g * (j && !e.short ? 0.7 : 1)); let y = e.y + (e.short ? 0 : j * 9); for (let i = 0; i < m; i++) { const h = hash2(i >> 2, j, e.sd), x = e.short ? e.x + Math.cos(sg) * i : e.x + e.d * i; if (e.short) y = e.y + Math.sin(sg) * i * 0.4 + (h > 0.6 ? 1 : 0); else if (i % 7 === 0) y += h > 0.62 ? 1 : h < 0.3 ? -1 : 0; if (hash2(i, j, 9) > f * 1.2) continue; const w = e.short ? 2 : 2 + Math.round(3 * Math.sin(Math.PI * Math.min(1, i / len + 0.12)) * (0.6 + 0.4 * h)); px(q, x, y, 1, w, i % 5 ? '#4a2e30' : '#2c1a22'); px(q, x, y - 1, 1, 1, '#f6d9ae'); px(q, x, y + w, 1, 1, '#a9785c'); } } },
    anbRing(q, e, u, dt) { const k = E.out(U(dt, 0, e.life)), R = e.R * k; for (let j = 0; j < 2; j++) { const r = R - j * 9; if (r < 6) continue; const n = Math.ceil(r * 4); for (let i = 0; i < n; i++) { const g = i / n * TAU, w = 3 * (1 - k); if (hash2(i >> 2, j, 6) < k * 1.1 - 0.25) continue; px(q, e.x + Math.cos(g) * r, e.y + Math.sin(g) * r * 0.36, 2, Math.max(1, Math.round(w)), j ? '#e0bd92' : '#fff6e2'); } } },
    anbSlit(q, e, u, dt) { const k = U(dt, 0, 0.12), f = 1 - U(dt, 0.16, e.life), w = e.w * k; for (let i = 0; i < w; i++) { if (f < 1 && hash2(i >> 1, 2, 2) > f) continue; px(q, e.x + e.w / 2 - i, e.y + (i - e.w / 2) * 0.3, 1, i % 9 < 7 ? 1 : 2, '#ffffff'); } },
    // a fist: the air in front of it, pressed flat, and gone through you
    anbPunch(q, e, u, dt) {
      const k = U(dt, 0, e.life), R = e.R, x0 = e.x - R * 2.4, y0 = e.y - R * 1.7, cs = Math.cos(e.a), sn = Math.sin(e.a); N3.paint(q, x0, y0, R * 4.8, R * 3.4, put => {
        for (let j = 0; j < (e.big ? 3 : 2); j++) { const z = clamp(k * 1.35 - j * 0.13, 0, 1); if (z <= 0 || z >= 1) continue; const r = R * (0.42 + 0.62 * E.out(z)), o = R * (-0.25 + 1.25 * E.out(z)) + j * -6, th = R * (e.big ? 0.3 : 0.24) * (1 - z) + 1.2, n = Math.ceil(r * 3.2); for (let i = -n; i <= n; i++) { const g = i / n * 1.25, t2 = th * Math.cos(g * 1.18); for (let w = 0; w < t2; w += 0.8) { const rr = r - w, ax = o + Math.cos(g) * rr * 0.62, ay = Math.sin(g) * rr, X = e.x + e.d * (ax * cs - ay * sn * 0), Y = e.y + ay * cs + ax * sn; const v = w / Math.max(1, t2); if (z > 0.45 && ((Math.floor(X) + Math.floor(Y)) & 1) && v > 0.3) continue; put(X, Y, W3[j === 0 && v < 0.35 ? 0 : v < 0.45 ? 1 : v < 0.75 ? 2 : 3]); } } }
        if (k < 0.5) for (let i = 0; i < 9; i++) { const g = (i / 8 - 0.5) * 2.1, r0 = R * (0.3 + 1.5 * k), r1 = r0 + R * 0.5 * (1 - k * 2) * (0.6 + 0.6 * hash2(i, 1, 8)); for (let r = r0; r < r1; r++) put(e.x + e.d * Math.cos(g) * r, e.y + Math.sin(g) * r + sn * r * 0.8, W3[1]); }
      });
    },
    // going away: rings of it, smaller and smaller, all the way to the horizon
    anbWind(q, e, u, dt) {
      const T = 0.27, k0 = dt / T, b = e.big ? 1.7 : 1, at = k => { const z = 1 - Math.pow(1 - clamp(k, 0, 1), 1.7); return { x: lerp(e.x0, e.x1, z), y: lerp(e.y0, e.y1, z) - 16 * Math.sin(Math.PI * z), r: lerp(19 * b, 2, Math.pow(z, 0.8)) }; }, A = Math.atan2(e.y1 - e.y0, e.x1 - e.x0); N3.paint(q, Math.min(e.x0, e.x1) - 40, Math.min(e.y0, e.y1) - 56, Math.abs(e.x1 - e.x0) + 80, Math.abs(e.y1 - e.y0) + 100, put => {
        for (let j = 0; j < 5; j++) { const k = k0 - j * 0.13; if (k < 0 || k > 1) continue; const p = at(k), n = Math.ceil(p.r * 7), c = W3[j < 1 ? 0 : j < 3 ? 1 : 2]; for (let i = 0; i < n; i++) { const g = i / n * TAU, a = Math.cos(g) * p.r * 0.36, s = Math.sin(g) * p.r; if (j > 1 && i % 3 === 0) continue; const X = p.x + a * Math.cos(A) - s * Math.sin(A), Y = p.y + a * Math.sin(A) + s * Math.cos(A); put(X, Y, c); if (p.r > 7) put(X + 1, Y, c); } }
        for (let l = 0; l < 6; l++) { const o = (l - 2.5) / 2.5; for (let i = 0; i < 26; i++) { const k = k0 - i * 0.022 - 0.02 * l; if (k < 0 || k > 1) continue; const p = at(k); if (i > 14 && i & 1) continue; put(p.x - Math.sin(A) * p.r * o * 0.9, p.y + Math.cos(A) * p.r * o * 0.9, W3[i < 6 ? 0 : i < 15 ? 1 : 2]); } }
      });
    },
    anbPuff(q, e, u, dt) { const k = U(dt, 0, e.life); for (let i = 0; i < 26; i++) { const h = j => hash2(i, 3, j), g = h(1) * TAU, r = 14 * E.out(k) * (0.4 + 0.6 * h(2)); if (h(4) < k * 1.1 - 0.1) continue; px(q, e.x + Math.cos(g) * r, e.y - 4 - 10 * k * h(3) + Math.sin(g) * r * 0.4, 3, 2, h(5) > 0.5 ? '#f0d9b8' : '#cfa988'); } },
    // the ground under his front foot, just before One
    anbLean(q, e, u, dt) { const a = e.a; if (View.F.act !== a || a.done) { e.life = 0; return; } const H = N4.at(a, N3.now(a)), k = U(dt, 0, 0.36); for (let i = 0; i < 22 * k; i++) { const g = i * 2.4, r = 8 + 16 * k * hash2(i, 1, 1); px(q, H.x + Math.cos(g) * r, H.y + Math.sin(g) * r * 0.38, 2, 1, i & 1 ? '#5c3a34' : '#f6d9ae'); } },
  });

  // ================================================================ the sounds
  Object.assign(SOUNDS, {
    anbOut(S, t) { S.scrape(t, { dur: 0.22, f0: 520, f1: 1500, q: 2.2, gain: 0.1, flutter: 22 }); S.ring(t + 0.1, { f: 330, dur: 0.9, gain: 0.02 }); S.debris(t + 0.05, 6, 0.3, 500, 2000, 0.03); },
    anbHeft(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 160, f1: 620, gain: 0.48 }); S.tone(t, 0.3, { type: 'sine', f0: 70, f1: 120, gain: 0.112 }); },
    anbWh(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 240, f1: 1300, gain: 0.5 }); S.swish(t + 0.03, { dur: 0.2, f0: 300, fp: 1500, f1: 420, q: 0.9, gain: 0.12 }); },
    anbSpin(S, t, o = {}) { S.noise(t, 0.34, { filter: 'bandpass', f0: 200 + 20 * (o.i || 0), f1: 900 + 60 * (o.i || 0), gain: 0.4 }); S.noise(t + 0.3, 0.16, { filter: 'bandpass', f0: 700, f1: 240, gain: 0.18 }); },
    anbSlice(S, t) { S.burst(t, { dur: 0.05, f: 4200, q: 1.2, gain: 0.15 }); S.ring(t, { f: 1240, dur: 0.6, gain: 0.042 }); },
    anbSlideS(S, t) { S.scrape(t, { dur: 0.7, f0: 260, f1: 120, q: 1.1, gain: 0.05, flutter: 26 }); S.thump(t + 0.5, { f0: 74, f1: 30, dur: 0.5, gain: 0.14 }); S.debris(t + 0.45, 10, 0.7, 260, 1100, 0.02); },
    anbCut(S, t) { S.thump(t, { f0: 120, f1: 30, dur: 0.6, gain: 0.46 }); S.burst(t, { dur: 0.05, f: 1300, q: 0.7, gain: 0.16 }); S.ring(t, { f: 262, dur: 0.7, gain: 0.024 }); S.debris(t + 0.05, 14, 0.7, 320, 1900, 0.05); S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 160, gain: 0.26 }); },
    anbYank(S, t) { S.scrape(t, { dur: 0.16, f0: 700, f1: 1300, q: 2, gain: 0.14, flutter: 16 }); S.noise(t + 0.1, 0.5, { filter: 'bandpass', f0: 220, f1: 620, gain: 0.4 }); },
    anbStuck(S, t) { S.thump(t, { f0: 150, f1: 44, dur: 0.3, gain: 0.34 }); S.ring(t, { f: 220, dur: 1.1, gain: 0.026 }); S.ring(t + 0.02, { f: 331, dur: 0.8, gain: 0.014 }); S.debris(t + 0.03, 6, 0.3, 500, 1800, 0.035); },
    anbDragS(S, t, o = {}) { const d = Math.max(0.3, o.d || 0.8); S.scrape(t, { dur: d, f0: 420, f1: 640, q: 1.4, gain: 0.136, flutter: 30 }); S.noise(t, d, { filter: 'lowpass', f0: 260, f1: 420, gain: 0.288 }); for (let i = 0; i < 4; i++) S.burst(t + d * (0.1 + 0.24 * i), { dur: 0.03, f: 2600, q: 2, gain: 0.064 }); },
    anbKnee(S, t) { S.thump(t, { f0: 180, f1: 52, dur: 0.22, gain: 0.44 }); S.burst(t, { dur: 0.04, f: 900, q: 0.8, gain: 0.15 }); },
    anbTossS(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 260, f1: 2400, gain: 0.34 }); S.thump(t, { f0: 90, f1: 44, dur: 0.22, gain: 0.26 }); S.ring(t + 0.06, { f: 392, dur: 0.6, gain: 0.014 }); },
    anbFallS(S, t) { S.noise(t, 1, { filter: 'bandpass', f0: 1700, f1: 300, gain: 0.26 }); S.tone(t, 0.98, { type: 'sine', f0: 420, f1: 96, gain: 0.05 }); },
    anbRideS(S, t) { S.thump(t, { f0: 104, f1: 24, dur: 0.95, gain: 0.52 }); S.thump(t + 0.03, { f0: 170, f1: 44, dur: 0.4, gain: 0.28 }); S.burst(t, { dur: 0.07, f: 1000, q: 0.6, gain: 0.16 }); S.ring(t, { f: 196, dur: 1.1, gain: 0.03 }); S.debris(t + 0.06, 20, 0.9, 300, 2000, 0.055); },
    anbStepS(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.03, f: 640, q: 1, gain: 0.144 * g }); S.thump(t, { f0: 130, f1: 70, dur: 0.07, gain: 0.208 * g }); },
    // his hands. Deeper than anything the swords did
    anbPull(S, t, o = {}) { S.noise(t, 0.44, { filter: 'lowpass', f0: 120, f1: o.far ? 520 : 340, gain: 0.4 }); S.tone(t, 0.45, { type: 'sine', f0: 60, f1: o.far ? 108 : 86, gain: 0.1 }); if (o.far) S.scrape(t + 0.05, { dur: 0.3, f0: 180, f1: 320, q: 1.4, gain: 0.05, flutter: 24 }); },
    anbJabS(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.1, { filter: 'bandpass', f0: 500 + 60 * (o.i || 0), f1: 1500, gain: 0.75 * g }); },
    anbKickS(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 320, f1: 1500, gain: 1.008 }); },
    anbDashS(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 380, f1: 1100, gain: 0.6 }); S.scrape(t, { dur: 0.14, f0: 300, f1: 200, q: 1.2, gain: 0.1, flutter: 20 }); },
    anbFist(S, t, o = {}) { const i = o.i || 0; S.thump(t, { f0: 150 - 6 * i, f1: 36, dur: 0.3, gain: 0.5 }); S.thump(t + 0.012, { f0: 260, f1: 80, dur: 0.1, gain: 0.26 }); S.burst(t, { dur: 0.035, f: 720 + 60 * (i % 3), q: 0.8, gain: 0.19 }); S.noise(t + 0.02, 0.2, { filter: 'lowpass', f0: 700, f1: 160, gain: 0.2 }); },
    anbFistB(S, t) { S.thump(t, { f0: 120, f1: 20, dur: 1.1, gain: 0.6 }); S.thump(t + 0.01, { f0: 250, f1: 50, dur: 0.24, gain: 0.36 }); S.burst(t, { dur: 0.06, f: 620, q: 0.6, gain: 0.22 }); S.noise(t + 0.02, 0.6, { filter: 'lowpass', f0: 1100, f1: 120, gain: 0.32 }); S.debris(t + 0.1, 8, 0.5, 300, 1300, 0.035); },
    anbAir(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.34, { filter: 'bandpass', f0: 1500, f1: 260, gain: 0.34 * g }); S.noise(t, 0.3, { filter: 'highpass', f0: 5200, f1: 2600, gain: 0.03 * g }); },
    // (a long way off: no top on it, and it goes on)
    anbFar(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 76, f1: 34, dur: 0.6, gain: 0.3 * g }); S.noise(t, 0.9, { filter: 'lowpass', f0: 300, f1: 90, gain: 0.26 * g }); S.debris(t + 0.12, 8, 0.8, 220, 700, 0.02 * g); },
    anbThru(S, t) { S.burst(t, { dur: 0.05, f: 420, q: 0.7, gain: 0.208 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 240, gain: 0.256 }); },
    anbHill(S, t) { S.thump(t, { f0: 70, f1: 22, dur: 1.2, gain: 0.5 }); S.thump(t + 0.16, { f0: 58, f1: 24, dur: 0.9, gain: 0.3 }); S.noise(t, 1.7, { filter: 'lowpass', f0: 380, f1: 70, gain: 0.42 }); S.debris(t + 0.2, 18, 1.5, 180, 800, 0.034); },
  });
}
