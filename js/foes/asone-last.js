'use strict';
// THE TWO AS ONE (plan 50): THE LONGEST NIGHT, everything it has (when each blow lands: ASL in asone-moves.js; what it shares with the other
// moves: asone-acts.js, asone-acts2.js). Its own effects are asl..; its places: aslPair (the two of them, apart), aslRoad (as one), aslFly (the party).
//
// apart, eight cuts in turn, each from a different way in .. together under everybody, and up: the stage falls away .. four through them as one, and each
// leaves a line that stays .. three as two, through each other .. the moon, as big as the sky, in its two halves; the lines go into a sword, five pieces
// of it his and five hers .. it carries everybody back down, through the clouds .. and the last one cuts the picture itself in two.

const aslMid = a => clamp(asoMidX(a), 190, 300);
// where each of them hangs, up there: a place each, in the order they stand in
const ASL_AIR = [{ x: 128, y: 226 }, { x: 214, y: 206 }, { x: 300, y: 236 }];
function aslSlots(a) { if (a.aslSl) return a.aslSl; const L = [...new Set(a.blows.map(b => b.tgt).concat(asoFolk()).filter(Boolean))].sort((p, q) => p.x - q.x), m = new Map(); L.forEach((u, i) => m.set(u, L.length === 1 ? { x: 214, y: 216 } : L.length === 2 ? ASL_AIR[i * 2] : ASL_AIR[i % 3])); return (a.aslSl = m); }
const aslOut = a => (asoRun(a) ? asoLast(a) + 0.45 : 1e9);          // (stopped partway: when everything starts to go home)
const aslUpEnd = a => (asoRun(a) ? aslOut(a) + 0.95 : a.t0 + ASL.land);
function aslFly(a, u, T) {          // { x, y (of the feet, on the screen), r how far they are tipped, k 1 in the air }
  const t = a.t0, U = t + ASL.up, z = aslUpEnd(a); if (T <= U || T > z + 0.25) return null; if (asoRun(a) && asoLast(a) < U - 0.01) return null; const P = aslSlots(a).get(u); if (!P) return null; const i = P.x < 170 ? 0 : P.x < 260 ? 1 : 2, s = T - U, up = easeOut(saiU(s, 0, 0.6)), bob = saiS(s, 0.5, 1.2);
  let x = lerp(u.x, P.x, up), y = lerp(u.y, P.y, up) - 46 * Math.sin(saiU(s, 0, 1.2) * Math.PI) + 4 * Math.sin(T * 1.9 + i * 2) * bob, r = (i - 1 || 0.6) * -16 * Math.sin(saiU(s, 0, 1.1) * Math.PI) + 7 * Math.sin(T * 1.3 + i * 2.3) * bob;
  // (each blow throws them, and they come back to it)
  for (const b of a.blows) { const g = T - b.L; if (b.L <= U + 0.01 || g < 0 || g > 0.9 || (asoRun(a) && b.i >= a.bi)) continue; const e = Math.exp(-g * 5.5) * Math.min(1, g / 0.03); if (b.def.air != null) { if (b.tgt === u) { const d = aslDash(a)[b.def.air]; x += d.ux * 20 * e; y += d.uy * 16 * e; r += d.ux * 22 * e; } } else if (b.tgt === u) { const n = b.def.grp; if (n <= 4) { x += (n % 2 ? 9 : -9) * e; y += (n === 4 ? -22 : 5) * e; r += (n % 2 ? 14 : -14) * e; } else if (n < 9) { y += (n === 5 ? 30 : 17) * e; r += (i - 1) * 8 * e; } } }
  const A = asoRun(a) ? aslOut(a) : t + ASL.by[2] + 0.2, k = saiS(T, A, z), b = saiU(T, z, z + 0.25); x = lerp(x, u.x, k); y = lerp(y, u.y, asoRun(a) ? k : Math.pow(saiU(T, A, z), 1.5)) - 5 * Math.sin(b * Math.PI); r *= 1 - k; return { x, y, r, k: 1 };
}

// ---------------------------------------------------------------- the two of them, apart: each one's road [time, x, y, up, how], and when they cut
// W the ways in: 0 low and straight; 1 down from above, across; 2 up from below; 3 straight down on top of them
const ASL_WAY = [0, 1, 2, 0, 1, 3, 0, 2];
function aslPair(a) {
  if (a.aslPr) return a.aslPr; const u = a.actor, t = a.t0, B = a.blows.filter(b => b.def.one != null), X = aslMid(a), T0 = t + ASL.part, J = t + ASL.join, cl = x => clamp(x, 18, 620), R = [[[T0, u.x - 6, u.y, 16]], [[T0, u.x + 6, u.y, 16]]], cuts = [[], []], sd = [1, 1];
  R[0].push([T0 + 0.26, u.x - 34, u.y, 30, 'out']); R[1].push([T0 + 0.5, u.x + 22, u.y, 34, 'out']);
  B.forEach((b, i) => {
    const k = i % 2, K = R[k], w = b.tgt, W = ASL_WAY[i % 8], s = sd[k], x = w.x, y = w.y, L = b.L, q = { 0: [[x + s * 116, y, 0], [x + s * 20, y, 0], [x - s * 100, y, 0]], 1: [[x + s * 92, y - 4, 112], [x + s * 14, y, 18], [x - s * 84, y, 0]], 2: [[x + s * 84, y, 0], [x + s * 16, y, 8], [x - s * 70, y - 4, 112]], 3: [[x + s * 10, y - 2, 168], [x + s * 6, y, 14], [x - s * 52, y, 0]] }[W], lead = i > 4 ? 0.3 : 0.36;
    K.push([L - lead, cl(q[0][0]), q[0][1], q[0][2], 'io'], [L - 0.17, cl(q[0][0] + s * 4), q[0][1], q[0][2] + (q[0][2] ? 6 : 0), 'out'], [L, q[1][0], q[1][1], q[1][2], 'in'], [L + 0.13, cl(q[2][0]), q[2][1], q[2][2], 'out']); cuts[k].push({ L, W, d: -s, b }); sd[k] = -s;
  });
  R[0].push([J, X - 2, u.y - 36, 22, 'in']); R[1].push([J, X + 2, u.y - 36, 22, 'in']);
  // (and the second time, up there: out of one, three times through all of you, and up to the moon)
  const G = ASL.x.map(s => t + s), D = aslRoad(a).split, M = t + ASL.moon, Z = [[], []], px = (K, L, A, C, z) => K.push([L - 0.34, A[0], A[1], A[2], 'io'], [L - 0.19, A[0], A[1], A[2], 'lin'], [L, 214, 250, 62, 'in'], [L + 0.15, C[0], C[1], C[2], 'out']);
  for (const k of [0, 1]) Z[k].push([G[0] - 0.62, D.x, D.y, D.up]);
  px(Z[0], G[0], [430, 250, 178], [14, 250, -46]); px(Z[1], G[0], [4, 250, 8], [420, 250, 120]); px(Z[0], G[1], [26, 250, 180], [404, 250, -40]); px(Z[1], G[1], [412, 250, 178], [14, 250, -34]); px(Z[0], G[2], [246, 250, 250], [200, 250, -66]); px(Z[1], G[2], [178, 250, -70], [232, 250, 250]);
  Z[0].push([M - 0.5, 494, 250, 60, 'io'], [M, 405, 250, 34, 'in']); Z[1].push([M - 0.46, 316, 250, 150, 'io'], [M, 403, 250, 34, 'in']);
  const C = k => cuts[k].concat(G.map((L, i) => ({ L, W: 1, x: true, d: (i + k) % 2 ? 1 : -1 }))); return (a.aslPr = { R, Z, C: [C(0), C(1)], T0, J, S0: G[0] - 0.62, M });
}
const aslTwoOn = (P, T) => (T >= P.T0 && T < P.J ? 1 : T >= P.S0 && T < P.M ? 2 : 0);
function aslPairAt(a, his, T) { const P = aslPair(a), k = his ? 0 : 1, w = T < P.J ? P.R[k] : P.Z[k], l = asoLast(a), c = l + 0.06; if (!asoRun(a) || T < c) return asoRoad(w, T); const o = asoRoad(w, c), m = asoRoad(aslRoad(a).K, l + 0.4), f = saiS(T, c, l + 0.4); return { x: lerp(o.x, m.x, f), y: lerp(o.y, m.y, f), up: lerp(o.up, m.up, f), vx: 0 }; }
const ASL_P = { he: Object.assign({}, SHR_POSES.twDG, { lean: -10, tip: -6 }), she: null };
const aslPairDraw = his => (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), P = aslPair(a), on = aslTwoOn(P, T), run = asoRun(a); if (on !== e.n || (run && T > asoLast(a) + 0.4)) return; const S = his ? ASO_HIM : ASO_HER, kind = his ? 'shroud' : 'saint', at = z => aslPairAt(a, his, z), o = at(T), O = at(T - 0.02), vx = (o.x - O.x) / 0.02, vy = (o.y - o.up - O.y + O.up) / 0.02, v = Math.hypot(vx, vy), mix = (A, Z, k) => asoMixP(A, Z, clamp(k, 0, 1));
  const c = P.C[his ? 0 : 1].find(z => T < z.L + 0.3 && T > z.L - 0.5), s = c ? T - c.L : 9; let p = o.up > 30 ? mix(S.st, S.run, v / 260) : mix(S.st, S.run, v / 130); if (c) p = s < -0.17 ? mix(p, S.g, (s + 0.5) / 0.3) : s < -0.06 ? S.g : s < 0.02 ? mix(S.g, S.k, (s + 0.06) / 0.05) : s < 0.13 ? mix(S.k, S.f, (s - 0.02) / 0.08) : mix(S.f, S.run, (s - 0.15) / 0.14); p = Object.assign({}, p, { adv: 0, bk: 0 });
  const left = c && s < 0.02 && !c.x ? (c.b.tgt.x < o.x) : Math.abs(vx) > 60 ? vx < 0 : e.left; e.left = left;
  // (what it leaves behind it: a ribbon of threads, the way it came)
  const t1 = on === 1 ? P.T0 : P.S0; let g = o; for (let j = 1; j < 30; j++) { const z = T - j * 0.011; if (z < t1) break; const G = at(z), n = Math.ceil(Math.hypot(G.x - g.x, G.y - G.up - g.y + g.up)); if (n > 1 && n < 120) for (let m = 0; m < 7; m++) for (let i = 0; i < n; i++) { if (hash2(i + j * 30, m, 3) < j / 31) continue; const f = i / n, w = Math.sin(z * 22 + m * 1.7) * 3; saiPx(q, lerp(g.x, G.x, f), lerp(g.y - g.up, G.y - G.up, f) - 8 - m * 8 + w, asoHot(0.5 + j * 0.13 + m * 0.12, his), 1, j < 10 && m % 2 ? 3 : 1); } g = G; }
  if (v > 300) for (const m of [3, 2, 1]) { const G = at(T - m * 0.028); sprDrawGhost(q, e.E, kind, { x: G.x, y: G.y - G.up }, left, 0.16 * (4 - m), his); }
  asoPup(q, e.E, kind, p, Math.round(o.x), Math.round(o.y), left, t, { up: o.up });
};
FX_KINDS.aslHim = aslPairDraw(true); FX_KINDS.aslHer = aslPairDraw(false); FX_FLOOR.add('aslHim'); FX_FLOOR.add('aslHer');

// ---------------------------------------------------------------- as one: its road, and the four straight lines through you up there
function aslDash(a) {
  if (a.aslDs) return a.aslDs; const S = aslSlots(a), D = []; let o = { x: 452, y: 70 }; a.blows.filter(b => b.def.air != null).forEach((b, i) => { const w = S.get(b.tgt) || { x: 214, y: 216 }, h = { x: w.x, y: w.y - 28 }, dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; let m = 130; while (m > 40 && (h.x + ux * m < 34 || h.x + ux * m > 560 || h.y + uy * m < 54 || h.y + uy * m > 312)) m -= 4; let e = { x: h.x + ux * m, y: h.y + uy * m }; D.push({ A: o, B: e, h, ux, uy, L: b.L }); o = { x: e.x, y: e.y }; }); return (a.aslDs = D);
}
function aslRoad(a) {          // (up there it is given by where its feet are on the screen: S)
  if (a.aslK) return a.aslK; const t = a.t0, u = a.actor, X = aslMid(a), D = aslDash(a), J = t + ASL.join, U = t + ASL.up, M = t + ASL.moon, H = t + ASL.hit, N = t + ASL.end, B = ASL.by.map(s => t + s), f = 250, S = (T, x, y, e) => [T, x, 400, 400 - y, e], K = [[t + 0.5, u.x, u.y, 0], [t + ASL.part, u.x, u.y, 12, 'io'], [J - 0.4, X, u.y - 36, 10, 'io'], [U - 0.16, X, u.y - 36, 0, 'lin'], [U, X + 6, u.y - 36, 46, 'in'], S(U + 0.42, X + 30, -80, 'out'), S(D[0] ? D[0].L - 0.7 : U + 1, 520, -80, 'lin')];
  // (its middle is fifty up from where it stands: that is what goes along the line)
  D.forEach((d, i) => { K.push(S(d.L - (i ? 0.2 : 0.22), d.A.x, d.A.y + 50, i ? 'lin' : 'out'), S(d.L, d.h.x, d.h.y + 50, 'in'), S(d.L + 0.11, d.B.x, d.B.y + 50, 'out')); }); const e = D[D.length - 1], sp = e ? { x: e.B.x, y: 400, up: 350 - e.B.y } : { x: 300, y: 400, up: 210 };
  K.push([t + ASL.x[0] - 0.5, sp.x, sp.y, sp.up, 'lin'], S(M - 0.3, 405, 250, 'lin'), S(M + 0.1, 405, 250, 'lin'), S(M + 0.9, 412, 342, 'io'), S(H - 0.62, 412, 338, 'lin'), S(H - 0.2, 436, 236, 'out'), S(H, 418, 244, 'in'), S(B[2] + 0.2, 418, 242, 'lin'), S(B[2] + 0.62, 418, -100, 'in'), [B[2] + 0.64, X + 2, f, 480, 'lin'], [N - 0.66, X + 2, f, 440, 'lin'], [N - 0.44, X + 2, f, 342, 'out'], [N - 0.14, X + 2, f, 352, 'lin'], [N, X + 2, f, 128, 'in'], [N + 1.6, X + 2, f, 132, 'lin'], [N + 2.8, u.x, u.y, 0, 'io']); return (a.aslK = { K, split: sp, X });
}
// the lines it left: they stay there till the moon is full, and then they go into the sword
FX_KINDS.aslLines = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), D = aslDash(a), G = ASL.x.map(s => a.t0 + s), M = a.t0 + ASL.moon, out = asoRun(a) ? saiU(T, aslOut(a) - 0.2, aslOut(a) + 0.4) : 0; if (out >= 1) return; const L = D.map((d, i) => ({ A: d.A, B: d.B, t0: d.L - 0.12, t1: d.L + 0.1, his: i % 2 === 0, n: d.L }));
  const P = aslPair(a); G.forEach((g, j) => { for (const k of [0, 1]) { const o = asoRoad(P.Z[k], g - 0.19), z = asoRoad(P.Z[k], g + 0.15), c = asoRoad(P.Z[k], g), p = w => ({ x: w.x, y: w.y - w.up - 36 }); L.push({ A: p(o), B: p(c), t0: g - 0.15, t1: g, his: !k, n: g }, { A: p(c), B: p(z), t0: g, t1: g + 0.13, his: !k, n: g }); } });
  const H = aslHilt(a, T); L.forEach((l, i) => { if (T < l.t0 || (asoRun(a) && l.n > asoLast(a) + 0.05)) return; const X = l.B.x - l.A.x, Y = l.B.y - l.A.y, n = Math.ceil(Math.hypot(X, Y)), g = saiU(T, l.t0, l.t1), age = T - l.n, hot = Math.max(0, 1 - age / 0.35), z0 = M + 0.15 + i * 0.07;
    for (let j = 0; j < n * g; j++) { const f = j / n, r = hash2(j, i, 5); if (r < out) continue; let x = l.A.x + X * f, y = l.A.y + Y * f, w = hot > 0 ? Math.max(1, Math.round(5 * hot * Math.sin(Math.PI * f))) : 1, c = hot > 0 ? (1 - hot) * 2 : 1.2 + 1.3 * Math.abs(Math.sin(f * 9 - T * 5 + i)); if (hot <= 0 && r < 0.22) continue;
      const s = saiU(T, z0 + r * 0.8, z0 + r * 0.8 + 0.42); if (s >= 1) continue; if (s > 0) { const E = s * s, hx = H.x + (r - 0.5) * 8, hy = H.y - 220 * hash2(j, i, 8); x = lerp(x, hx, E) + 26 * Math.sin(s * Math.PI) * (l.his ? 1 : -1); y = lerp(y, hy, E); c = 0.4 + 2 * (1 - s); } saiPx(q, x, y - (w >> 1), asoHot(c, l.his), s > 0 ? 2 : 1, w); } });
}; FX_FLOOR.add('aslLines');

// ---------------------------------------------------------------- the sky, going by. sk: where the sheet of it is (0 over everything, above: gone). It comes down
// over the stage as they go up, the moon comes into it, and on the way back down it is the clouds that come up
function aslSkyAt(a, T) {
  const t = a.t0, U = t + ASL.up, H = t + ASL.hit, B = ASL.by.map(s => t + s), run = asoRun(a), z = aslOut(a), up = saiU(T, U, U + 1.0), dn = run ? saiU(T, z, z + 0.85) : saiU(T, B[2] + 0.12, t + ASL.land - 0.1), fall = run && asoLast(a) < H ? 0 : Math.max(0, Math.min(T, B[2] + 1) - H), rise2 = saiS(T, t + ASL.x[2] - 0.05, t + ASL.moon);
  return { sk: -640 * (1 - easeOut(up)) - 760 * Math.pow(dn, 1.4), cl: 250 * rise2, v: T < U ? 0 : Math.max(Math.exp(-(T - U) * 2.2), T > t + ASL.x[2] && T < t + ASL.moon ? 0.5 * Math.sin(saiU(T, t + ASL.x[2], t + ASL.moon) * Math.PI) : 0, 0.06), fall, dn, mx: 408, my: lerp(-230, 142, rise2) + 10 * Math.sin(T * 0.5) * rise2 - 520 * fall * fall, rise2, end: run ? z + 0.85 : t + ASL.land - 0.1, B };
}
FX_KINDS.aslSky = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), M = aslSkyAt(a, T), o = Math.round(M.sk), X = M.mx; if (T > M.end + 0.05 || o <= -630) return; if (Math.abs(o) < 60) Stage.shrOff = true; q.save(); q.translate(0, o); q.fillStyle = '#06050e'; q.fillRect(-130, -130, 900, 590); q.save(); q.beginPath(); q.rect(-130, -130, 900, 590); q.clip(); shrStars(q, t, 0, 0);
  // (stars, drawn out long while it is going up or down)
  const v = M.fall > 0 ? -Math.min(1, M.fall * 3) : M.v; if (Math.abs(v) > 0.08) for (let i = 0; i < 130; i++) { const z = j => hash2(i, j, 71), l = 130 * Math.abs(v) * (0.3 + z(1)), y = ((z(2) * 520 + T * 1100 * v * (0.5 + z(3))) % 520 + 520) % 520 - 90, x = -40 + 720 * z(4); for (let j = 0; j < l; j += 2) saiPx(q, x, y + j, asoHot(1.5 + 3 * Math.abs(j / l - 0.5) * 2, z(5) > 0.5), 1, 2); }
  // the moon, in its two halves; they shut as the sword is made
  if (M.rise2 > 0 && M.my > -260) { const g = 20 * (1 - saiS(T, a.t0 + ASL.moon + 0.3, a.t0 + ASL.full)), b = Math.max(0, 1 - Math.abs(T - a.t0 - ASL.full) / 0.5) * (T > a.t0 + ASL.full ? 1 : 0); asoCorona(q, X, M.my, 138 + g, 0.75 + b * 1.2, t, { long: 1 + b }); asoHalves(q, X, M.my, 138, g, 8, t, { R: 200, sh: 0.9, dim: 0.2, sl: g * 0.7 }); }
  // the clouds under it
  for (let L = 0; L < 4; L++) { const b = 262 + L * 30 + M.cl * (1 + L * 0.2), w = 14 + L * 34; if (b > 480) continue; const C = ['#191735', '#141230', '#0f0d26', '#0a0819'][L]; for (let x = -60; x < 700; x += 2) { const h = b - 46 * asoPuff(x, 92 - L * 8, T * w, L * 13 + 3), n = 46 * asoPuff(x + 2, 92 - L * 8, T * w, L * 13 + 3), y = Math.round(h); q.fillStyle = C; q.fillRect(x, y, 2, 470 - y); const lit = n > b - h ? 1 : 0, f = clamp(1 - Math.abs(x - X) / 340, 0.1, 1); q.fillStyle = x < X ? (f > 0.6 ? '#c9a27e' : f > 0.3 ? '#7a5f66' : '#3a3458') : f > 0.6 ? '#b0506e' : f > 0.3 ? '#6a3558' : '#3a2a50'; if (lit || f > 0.55) q.fillRect(x, y, 2, lit ? 2 : 1); } }
  q.restore(); if (o < -4) for (let x = -60; x < 700; x += 2) { const h = 60 * asoPuff(x, 70, T * 40, 51); q.fillStyle = '#0a0819'; q.fillRect(x, 454, 2, 20 + h); q.fillStyle = '#2c2748'; q.fillRect(x, 472 + h, 2, 2); } q.restore();
}; FX_FLOOR.add('aslSky');
// a bank of cloud they go down through: it comes up from under them, and breaks open as they hit it. n: which (0 to 2)
FX_KINDS.aslBank = (q, e, u, dt) => {
  const T = saiDT(e, dt), s = T - e.L, y0 = s < 0 ? 270 + 1150 * -s : 270 - 900 * s; if (y0 > 440 || y0 < -300) return; const op = Math.max(0, s), O = op > 0 ? 24 + 700 * op : 0, C = ['#2f2a58', '#1d1a3c', '#110f28'];
  for (let x = -60; x < 700; x += 2) { const D = x - 214, d = Math.abs(D); if (d < O) continue; const X = x - Math.sign(D) * O, n = asoPuff(X, 60, e.seed * 37, e.seed) * 54, curl = op > 0 ? Math.exp(-(d - O) / 26) : 0, f = clamp(1 - d / 380, 0, 1), c0 = x < 230 ? (f > 0.5 ? '#ffe9c8' : '#a07c74') : f > 0.5 ? '#f58aa0' : '#7a3a60', a = Math.round(y0 - n - 34 * curl), b = Math.round(y0 + 70 + asoPuff(X, 40, e.seed * 11, e.seed + 4) * 50 - 46 * curl); if (b - a < 4) continue; q.fillStyle = C[1]; q.fillRect(x, a, 2, b - a); q.fillStyle = C[0]; q.fillRect(x, a, 2, Math.min(12, b - a)); q.fillStyle = C[2]; q.fillRect(x, Math.max(a + 3, b - 18), 2, b - Math.max(a + 3, b - 18)); q.fillStyle = c0; q.fillRect(x, a, 2, f > 0.5 ? 3 : 2); }
  if (op > 0) for (let i = 0; i < 110; i++) { const z = j => hash2(i, j, e.seed), d = z(1) < 0.5 ? -1 : 1, g = 1 - Math.exp(-op * 6), x = 214 + d * (20 + 330 * z(2) * g), y = 250 - 1000 * op * (0.35 + 0.8 * z(3)) + 40 * z(4), l = 8 + 26 * z(5); for (let j = 0; j < l; j += 2) saiPx(q, x, y + j, asoHot(1 + j / l * 4, d > 0), z(6) > 0.6 ? 2 : 1, 2); }
}; FX_FLOOR.add('aslBank');

// ---------------------------------------------------------------- the sword the two of them make: ten pieces, five his (dark, the night in them) and five hers
// (the moon's). Painted once, lying along x: a piece is ASL_PW long, and its half of the blade ASL_PH deep
const ASL_PW = 46, ASL_PH = 24;
// how deep each half is, f of the way to the point: his straight, hers one long curve, fullest past the middle
const aslDeep = (f, his) => (f >= 1 ? 0 : his ? (f < 0.74 ? 10 + 3 * f : 12.2 * Math.pow((1 - f) / 0.26, 0.6)) : 8 + 15 * Math.pow(Math.sin(Math.PI * Math.min(1, f * 0.82)), 1.5) - (f > 0.6 ? 14.6 * Math.pow((f - 0.6) / 0.4, 2.1) : 0));
function aslPieceImg(i, his) {
  const C = aslPieceImg.C || (aslPieceImg.C = {}), k = i * 2 + (his ? 1 : 0); if (C[k]) return C[k]; const w = ASL_PW + 50, c = document.createElement('canvas'); c.width = w; c.height = ASL_PH + 6; const g = c.getContext('2d'), P = (x, y, z) => { g.fillStyle = z; g.fillRect(x, y, 1, 1); }, LEN = 5 * ASL_PW + 34;
  // (each piece's end slants, and at the edge it runs on into a barb that lies over the next. His: a bright line along the edge, dark steel, stars in the flat
  // of it. Hers: lit along its back, a groove, and dark towards the spine)
  for (let x = 0; x < w; x++) for (let m = 0; m < ASL_PH + 2; m++) {
    const a = m * 0.55, barb = i < 4 ? Math.max(0, 1 - Math.abs(aslDeep((i + 1) * ASL_PW / LEN, his) - m - 1) / 3.2) * 9 : 0, x0 = a, x1 = i < 4 ? ASL_PW - 1 + a + barb : w; if (x < x0 || x >= x1) continue; const f = (i * ASL_PW + x) / LEN, W = aslDeep(f, his) + (i < 4 && x > ASL_PW - 2 + a ? 2.4 * (x - ASL_PW - a + 2) / 9 : 0); if (f >= 1 || m >= W) continue; const d = W - m; let z;
    if (his) { z = d <= 1 ? '#ffe4ea' : d <= 2 ? '#f58aa0' : d <= 3 ? '#8e2a4c' : d <= 4.2 ? '#5a6494' : d <= 6 ? '#343c68' : d <= 8.5 ? '#1d2242' : '#0e1024'; if (d > 4 && hash2(x + i * 60, m, 17) > 0.955) z = hash2(x, m, 3) > 0.5 ? '#ffd6e0' : '#8a7ec0'; }
    else { const t = W; z = d <= 1 ? '#ffffff' : d <= 2.2 ? '#ffe6c0' : d < t * 0.3 ? '#d4ae8e' : d < t * 0.46 ? '#9c7a74' : d < t * 0.54 ? '#f0cfa4' : d < t * 0.6 ? '#4a3648' : d < t * 0.8 ? '#6c5060' : '#3a2a40'; if (d > 3 && d < t * 0.44 && hash2((x + i * 60) >> 2, m >> 1, 19) > 0.84) z = '#b8927e'; }
    if (x < x0 + 1.2 && d > 2) z = his ? '#7a86b8' : '#ffe6c0'; if (i < 4 && x >= ASL_PW - 2.4 + a && d > 3.4) z = '#07060f'; P(x, his ? ASL_PH + 3 - m : m, z); }
  return (C[k] = c);
}
// where it is held: { x y the grip, an which way it points, gap between its pieces, k(i, his) how far a piece has got home }
function aslHilt(a, T) {
  const v = View.of(a.actor), t = a.t0, H = t + ASL.hit, N = t + ASL.end, B = ASL.by.map(s => t + s), R = asoMe(a, aslRoad(a).K, v, T); let an = -84 - 4 * saiS(T, H - 0.6, H - 0.2), x = R.x - 9, y = R.y - R.up - 104, gap = 0;
  if (T > H - 0.6) { const w = saiS(T, H - 0.6, H - 0.18), s = saiU(T, H - 0.15, H), k = Math.pow(s, 1.6); an = lerp(-84 + 30 * w, -186, k); x = lerp(lerp(R.x - 9, R.x + 4, w), R.x - 38, k); y = R.y - R.up + lerp(-104, -70, k); gap = 13 * k; if (T > H) an = -186 + 3 * Math.exp(-(T - H) * 8) * Math.sin((T - H) * 40); B.forEach(b => { if (T > b - 0.22 && T < b + 0.3) an += T < b ? 13 * Math.sin(saiU(T, b - 0.22, b) * Math.PI) : 2 * Math.sin((T - b) * 50) * Math.exp(-(T - b) * 10); }); }
  if (T > B[2] + 0.2) { const k = saiU(T, B[2] + 0.2, N - 0.5); an = lerp(-186, -630, smooth(k)); x = lerp(x, R.x, saiS(k, 0, 0.4)); gap = 13 * (1 - saiS(k, 0, 0.4)); y = R.y - R.up + lerp(-70, -46, k); }
  return { x, y, an, gap };
}
const aslHome = (a, i, his) => a.t0 + ASL.moon + 0.5 + i * 0.22 + (his ? 0.11 : 0);          // (when each piece gets there: his and hers in turn, from the hilt out)
const aslGone = a => a.t0 + ASL.end + 1.75;
FX_KINDS.aslSword = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), run = asoRun(a); if (run && T > aslOut(a) + 0.5) return; const N = a.t0 + ASL.end, P = aslHilt(a, T), c = Math.cos(P.an * D2R), s = Math.sin(P.an * D2R), z = aslGone(a), hot = Math.max(0, 1 - Math.abs(T - a.t0 - ASL.full) / 0.4), stuck = T > N - 0.02, al = run ? 1 - saiU(T, aslOut(a), aslOut(a) + 0.5) : 1; if (al <= 0) return;
  q.save(); if (stuck) { q.beginPath(); q.rect(-130, -300, 900, 300 + 306); q.clip(); } q.globalAlpha = al; q.imageSmoothingEnabled = false;
  for (let i = 0; i < 5; i++) for (const his of [true, false]) {
    const L = aslHome(a, i, his), k = saiU(T, L - 0.5, L); if (k <= 0) continue; const im = aslPieceImg(i, his), r = i * (ASL_PW + P.gap); let x = P.x + c * r, y = P.y + s * r, an = P.an, d = his ? 1 : -1; if (k < 1) { const E = k * k * (3 - 2 * k), F = E * E, R = 1 - F; x += d * 230 * R + 50 * Math.sin(k * Math.PI) * c; y += -90 * R + (i - 2) * 46 * R; an += d * 400 * (1 - k) * (1 - k); }
    let X = x, Y = y, A = an; if (T > z) { const g = saiU(T, z + i * 0.05, z + i * 0.05 + 0.7), v = View.of(a.actor), hx = v.x + d * 20, hy = v.y + (v.lift || 0) - 88; if (g >= 1) continue; const E = g * g; X = lerp(x, hx, E) + d * 90 * Math.sin(g * Math.PI); Y = lerp(y, hy, E); A = an + d * 300 * g; q.globalAlpha = al * (1 - saiU(g, 0.75, 1)); }
    q.save(); q.translate(Math.round(X * 2) / 2, Math.round(Y * 2) / 2); q.rotate(A * D2R); q.drawImage(im, 0, his ? -ASL_PH - 4 : 0); q.restore(); q.globalAlpha = al; const on = T - L; if (on >= 0 && on < 0.22) for (let j = 0; j < 26; j++) { const b = hash2(j, i, 5) * TAU, m = 6 + 40 * easeOut(on / 0.22) * hash2(j, i, 6); saiPx(q, x + c * 23 + Math.cos(b) * m, y + s * 23 + Math.sin(b) * m, asoHot(on * 14, his), 2, 1); }
  }
  // the light down the middle of it, and between its pieces
  const len = 5 * ASL_PW + 4 * P.gap, full = saiU(T, aslHome(a, 4, true), aslHome(a, 4, true) + 0.2); if (full > 0 && T < z) for (let j = 0; j < len * full; j++) { const g = P.gap > 1 && j % (ASL_PW + P.gap) >= ASL_PW, w = (g ? 2 : 1) + 3 * hot; if (g && hash2(j, Math.floor(t * 24), 4) < 0.25) continue; saiPx(q, P.x + c * j - w / 2, P.y + s * j - w / 2, g ? (j % 2 ? '#fff6e2' : '#f58aa0') : hot > 0.1 ? '#ffffff' : '#ffe4d8', w, w); } q.restore();
}; FX_FLOOR.add('aslSword');
// the way it has just come, swung: thin curves from the hilt out to the point, the outside one brightest
FX_KINDS.aslArc = (q, e, u, dt) => {
  const a = e.a, T = saiDT(e, dt), P = aslHilt(a, T), L = 5 * ASL_PW + 30 + 4 * P.gap, B = 17; q.save(); for (let b = 0; b < B; b++) { const f = b / (B - 1), z = Math.max(e.S + 0.05 * f, T - (e.tail || 0.16) * (1 - 0.62 * f)); if (z >= Math.min(T, e.Z + 0.14)) continue; const A0 = aslHilt(a, z).an * D2R, A1 = aslHilt(a, Math.min(T, e.Z)).an * D2R; if (Math.abs(A1 - A0) < 0.02) continue; const die = T > e.Z ? saiU(T, e.Z, e.Z + 0.14) : 0; q.globalAlpha = 1 - die * 0.6; q.lineWidth = b < 9 ? 7 : 6 - 5 * (f - 0.5) * 2; q.strokeStyle = asoHot(0.7 + f * 4.2 + die * 2, b % 2 === 1); q.beginPath(); q.arc(P.x, P.y, L - b * 6, A0 + (A1 - A0) * die * 0.6, A1, A1 < A0); q.stroke(); } q.restore();
}; FX_FLOOR.add('aslArc');

// ---------------------------------------------------------------- the last of it. For a moment the picture is only ink: on her side the night drawn on the moon,
// on his the moon drawn on the night. Then the two sides of the picture come apart along the cut; and shut
const ASL_INK = 0.3, ASL_SHUT = 1.5, ASL_LEAN = 0;
const aslGapAt = (a, T) => { const s = T - a.t0 - ASL.end; if (s < ASL_INK * 0.4) return 0; return 22 * easeOut(saiU(s, ASL_INK * 0.4, 0.62)) * (1 - Math.pow(saiU(s, ASL_SHUT - 0.34, ASL_SHUT), 2.4)); };
const aslSheet = (n, q) => { const C = aslSheet.C || (aslSheet.C = {}), w = q.canvas.width, h = q.canvas.height; let g = C[n]; if (!g || g.canvas.width !== w || g.canvas.height !== h) { const c = document.createElement('canvas'); c.width = w; c.height = h; g = C[n] = c.getContext('2d'); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g; };
// (one side of the picture, its edge along the cut. s -1 hers, 1 his)
const aslSide = (q, X, s) => { const l = Math.tan(ASL_LEAN * D2R); q.beginPath(); q.moveTo(X + 480 * l, -300); q.lineTo(X - 420 * l, 600); q.lineTo(s * 1400 + X, 600); q.lineTo(s * 1400 + X, -300); q.closePath(); };
const aslCutX = (X, y) => X - (y - 180) * Math.tan(ASL_LEAN * D2R);
FX_KINDS.aslCut = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), s = T - a.t0 - ASL.end, X = e.x, red = Settings.motion === 'reduced'; if (s < 0 || s > ASL_SHUT + 0.4) return;
  if (s < ASL_INK && !red) {
    const g = aslSheet('A', q); g.setTransform(q.getTransform()); const V = View, L = V.vis.slice().sort((p, r) => p.y - r.y), one = (m, me, ox = 0, oy = 0) => { for (const v of L) if (v.st && v.st.w && v.alpha > 0.1 && (v.u.side === 'hero') !== me) sprDraw(m, v.st, v.x + ox, v.y + (v.lift || 0) + oy, { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv }); };
    FX_KINDS.aslSword(g, { a, t0: e.t0 }, 0, dt, t); one(g, true);
    for (const d of [-1, 1]) { const ink = d < 0 ? '#0a0714' : '#ffe6d6', bg = d < 0 ? '#a88a72' : '#07050f', m = aslSheet('B', q); m.drawImage(g.canvas, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = ink; m.fillRect(0, 0, m.canvas.width, m.canvas.height); q.save(); aslSide(q, X, d); q.clip(); q.fillStyle = bg; q.fillRect(-130, -130, 900, 620);
      // (the light of it: long wedges out from the point)
      for (let i = 0; i < 26; i++) { const b = hash2(i, 3, 61) * TAU, w = 0.008 + 0.03 * hash2(i, 4, 61), r0 = 70 + 120 * hash2(i, 5, 61) + 160 * s; q.fillStyle = d < 0 ? (i % 3 ? '#d8b48e' : '#0a0714') : i % 3 ? '#8e2a4c' : '#ffd6e0'; q.beginPath(); q.moveTo(X - 10 + Math.cos(b) * r0, 296 + Math.sin(b) * r0); q.lineTo(X - 10 + Math.cos(b - w) * 900, 296 + Math.sin(b - w) * 900); q.lineTo(X - 10 + Math.cos(b + w) * 900, 296 + Math.sin(b + w) * 900); q.closePath(); q.fill(); }
      q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(m.canvas, 0, 0); q.globalAlpha = d < 0 ? 0.3 : 0.5; q.globalCompositeOperation = d < 0 ? 'source-over' : 'multiply'; q.drawImage(g.canvas, 0, 0); q.restore();
      const h = aslSheet('C', q); h.setTransform(q.getTransform()); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) one(h, false, x, y); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = ink; h.fillRect(0, 0, h.canvas.width, h.canvas.height); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(h.canvas, 0, 0); q.restore(); one(q, false); q.restore(); }
    for (let y = -120; y < 480; y++) saiPx(q, aslCutX(X, y) - 1, y, '#ffffff', 3, 1);
  }
};
// (the stage comes apart behind whoever is on it: they are never cut, and the light is at their backs)
FX_KINDS.aslPart = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), s = T - a.t0 - ASL.end, X = e.x, red = Settings.motion === 'reduced'; if (s < 0 || s > ASL_SHUT + 0.4 || q.canvas !== Lens.low) return;
  const G = aslGapAt(a, T); if (G > 0.3 && !red) {
    const W = Lens.g, g = aslSheet('D', W); g.drawImage(Lens.c, 0, 0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(q.canvas, 0, 0, g.canvas.width, g.canvas.height); g.restore(); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, q.canvas.width, q.canvas.height); q.restore(); q.save(); for (let y = -60; y < 420; y++) { const x = aslCutX(X, y), w = G * (0.96 + 0.1 * Math.sin(y * 0.09 + t * 20)), n = hash2(y, Math.floor(t * 24), 7) * 5; saiPx(q, x - w - 2, y, '#8e5a3c', w, 1); saiPx(q, x, y, '#8e2a4c', w + 2, 1); saiPx(q, x - w * 0.7 - n, y, '#ffd9a0', w * 0.7 + n, 1); saiPx(q, x, y, '#f58aa0', w * 0.7 + n, 1); saiPx(q, x - w * 0.42, y, '#ffffff', w * 0.84, 1); }
    for (const d of [-1, 1]) { const ox = d * G, oy = d * G * 0.7; W.save(); W.setTransform(APX, 0, 0, APX, LPAD, LPAD); W.translate(ox, oy); aslSide(W, X, d); W.clip(); W.setTransform(1, 0, 0, 1, Math.round(ox * APX), Math.round(oy * APX)); W.drawImage(g.canvas, 0, 0); W.restore(); for (let y = -60; y < 420; y++) saiPx(q, aslCutX(X, y) + ox, y + oy, d < 0 ? '#fff6e2' : '#ffb8c8', 1, 1); } q.restore();
  } else { const k = s < 1 ? 1 - saiU(s, 0, 0.5) : 1 - saiU(s, ASL_SHUT, ASL_SHUT + 0.35); if (k > 0) for (let y = -60; y < 420; y++) if (hash2(y, 3, 9) < k * 1.4) saiPx(q, aslCutX(X, y) - 2 * k, y, '#ffffff', 1 + 4 * k, 1); }
}; FX_FLOOR.add('aslPart');

// ---------------------------------------------------------------- the blow from under them all: five pieces of the sword and five moons, opening upwards like a hand
FX_KINDS.aslRise = (q, e, u, dt) => {
  for (let i = 0; i < 10; i++) { const his = i % 2 === 1, s = dt - Math.abs(i - 4.5) * 0.012; if (s < 0) continue; const k = easeOut(clamp(s / 0.16, 0, 1)), o = clamp((s - 0.12) / 0.5, 0, 1), f0 = (i - 4.5) / 4.5, R = 290 * (1 - 0.18 * f0 * f0), n = 150; for (let j = 0; j < n * k; j++) { const f = j / n; if (f < o * 1.1 - 0.05 || (o > 0.2 && hash2(j, i, e.seed) < o * 0.8)) continue; const a = (-90 + f0 * 22 + f0 * 46 * f * f) * D2R, x = e.x + f0 * 26 + Math.cos(a) * R * f, y = e.y + Math.sin(a) * R * f, w = 1 + 7 * Math.sin(Math.PI * Math.pow(f, 0.7)) * (1 - o); for (let m = 0; m < w; m++) saiPx(q, x + (f0 < 0 ? m : -m), y, asoHot(m * 0.7 + o * 3 + (1 - f) * 0.8, his), 1, 2); } }
}; FX_FLOOR.add('aslRise');

ASO_ACTS.asoAll = {
  fx(c) {
    const { a, due, play, live, light, shake, sd, B, at, u } = c, X = aslMid(a), J = at(ASL.join), U = at(ASL.up), M = at(ASL.moon), H = at(ASL.hit), N = at(ASL.end), grp = g => B.filter(b => b.def.grp === g), on = g => { const G = grp(g); return G.length && live(G[0].i) ? G : null; }, hits = (G, f) => G.forEach((b, i) => { const h = asoAt2(b); if (h) f(h, i, b); });
    // (no dust off a floor that isn't there)
    if (c.t > U + 0.1 && c.t < N) Fx.list = Fx.list.filter(e => e.type !== 'dust' || e.t0 < U + 0.08 || e.t0 > at(ASL.land) - 0.06);
    // .. it comes apart
    if (due('in', at(0.1))) { play('asoHeart', at(0.2), { big: true }); play('asoHeart', at(0.8), { big: true, i: 1 }); play('asoNear', at(0.4), { dur: 1.1 }); Fx.kind('saiDim', { k: 0.5, in: 0.8, out: U + 0.3, off: 0.6, t0: at(0.3), life: ASL.up + 1.2 }); }
    if (due('pt', at(ASL.part) - 0.02)) { const T = at(ASL.part) - 0.02; a.asoE = {}; for (const k of ['aslHer', 'aslHim']) Fx.kind(k, { a, E: a.asoE, n: 1, t0: T, life: 6, left: true }); Fx.kind('asoBurst', { x: u.x, y: u.y - 70, R: 150, t0: T, life: 0.5, seed: sd(1), thin: true }); Fx.kind('asoTearHit', { x: u.x, y: u.y - 70, an: 90, R: 130, n: 30, t0: T, life: 0.5, seed: sd(2) }); light(u.x, u.y - 60, 180, T, 0.5, 0.5); shake(T, 5, 0.3); play('asoTouch', T); play('shrCut', T, { big: true }); play('saiTurn', T); }
    // .. eight, in turn
    B.forEach((b, i) => {
      const n = b.def.one; if (n == null || !live(i)) return; const L = b.L, his = n % 2 === 0, h = asoAt2(b), W = ASL_WAY[n]; if (due('w' + n, L - 0.2)) play(his ? 'shrRush' : 'saiWhoom', L - 0.2, { i: n >> 1, soft: n > 4 }); if (!h || !due('h' + n, L)) return;
      const K = aslPair(a).C[his ? 0 : 1].find(z => z.L === L), d = K ? K.d : 1, an = W === 3 ? 90 : d > 0 ? [6, 48, -52][W] : [174, 132, 232][W];
      if (his) Fx.kind('asoTearHit', { x: h.x, y: h.y, an, R: 66 + n * 2, his: true, n: 30, t0: L, life: 0.46, seed: sd(n) }); else Fx.kind('saiCut', { x: h.x - d * 4, y: h.y - 2, R: 48 + n, w: 0.3, open: an + 180, an: an * D2R, n: 26, t0: L, life: 0.46, seed: sd(n) });
      light(h.x, h.y, 120, L, 0.24, 0.6, his); shake(L, 3 + n * 0.35, 0.18); play(his ? 'shrCut' : 'saiCutS', L, { i: n >> 1 }); for (let j = 0; j < 4; j++) Fx.dust({ x: h.x + d * j * 16, y: h.fy, dir: W === 3 ? (j % 2 ? 1 : -1) : -d, n: 3, t0: L + j * 0.02 });
    });
    // .. one again, under them, and up
    const up = on(1); if (up) {
      if (due('j', J)) { Fx.kind('asoJoin', { x: X, y: u.y - 84, R: 110, t0: J, life: 0.8, in: 0.02 }); play('saiShutS', J); play('shrBeat', J, {}); light(X, u.y - 60, 150, J, 0.5, 0.5); shake(J, 4, 0.2); play('asoRise', J, { dur: U - J, low: true }); }
      if (due('u', U)) { Fx.kind('aslSky', { a, t0: U, life: 99 }); Fx.kind('aslLines', { a, t0: U + 0.01, life: 99 }); Fx.kind('aslRise', { x: X, y: u.y + 6, t0: U, life: 0.8, seed: sd(20) }); hits(up, (h, i) => { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: -84 + i * 5, R: 96, his: i % 2 === 0, n: 40, t0: U + i * 0.02, life: 0.55, seed: sd(21 + i) }); for (const d of [-1, 1]) Fx.dust({ x: h.x, y: h.fy, dir: d, n: 6, t0: U }); }); light(X, u.y - 60, 220, U, 0.4, 0.5); shake(U, 9, 0.6); play('asoSlam', U); play('shrCut', U, { big: true }); play('saiCutS', U, { big: true }); play('saiGust', U + 0.05); play('saiMoonUp', U + 0.2); }
    }
    // .. four through them, as one
    B.forEach((b, i) => { const n = b.def.air; if (n == null || !live(i)) return; const L = b.L, D = aslDash(a)[n], his = n % 2 === 0, h = asoAt2(b); if (due('aw' + n, L - 0.2)) { play('shrRush', L - 0.2, {}); play('saiWhoom', L - 0.18, { i: n, soft: true }); } if (D && h && due('ah' + n, L)) { const an = Math.atan2(D.uy, D.ux) / D2R; Fx.kind('asoCut5', { x: h.x, y: h.y, an, d: his ? 1 : -1, R: 82, his, t0: L, life: 0.7, seed: sd(n + 30) }); Fx.kind('asoTearHit', { x: h.x, y: h.y, an: an + 90, R: 44, his: !his, n: 26, t0: L, life: 0.42, seed: sd(n + 36) }); light(h.x, h.y, 130, L, 0.26, 0.6, his); shake(L, 5 + n * 0.5, 0.22); play(his ? 'shrCut' : 'saiCutS', L, { i: n }); } });
    // .. three, through each other
    ASL.x.forEach((s, j) => {
      const G = on(j + 2), L = at(s); if (!G) return; if (!j && due('sp', L - 0.62)) { const o = aslRoad(a).split; a.asoE = a.asoE || {}; for (const k of ['aslHer', 'aslHim']) Fx.kind(k, { a, E: a.asoE, n: 2, t0: L - 0.62, life: 6, left: true }); Fx.kind('asoBurst', { x: o.x, y: o.y - o.up - 50, R: 120, t0: L - 0.62, life: 0.45, seed: sd(40), thin: true }); play('asoTouch', L - 0.62); light(o.x, o.y - o.up - 50, 130, L - 0.62, 0.3, 0.5); } if (due('xw' + j, L - 0.2)) { play('shrRush', L - 0.2); play('saiWhoom', L - 0.2, { i: j + 1 }); }
      if (due('xh' + j, L)) { const an = [[160, 22], [42, 140], [92, 88]][j]; hits(G, (h, i) => { for (const k of [0, 1]) Fx.kind('asoTearHit', { x: h.x + (j === 2 ? (k ? 7 : -7) : 0), y: h.y, an: an[k], R: 84, his: !k, n: 26, t0: L + i * 0.02 + k * 0.02, life: 0.5, seed: sd(41 + j * 7 + i * 2 + k) }); }); light(214, 190, 200, L, 0.28, 0.5, j % 2 === 0); shake(L, 6 + j, 0.28); play('shrCut', L, { big: true }); play('saiCutS', L, { i: j, big: j === 2 }); if (j === 2) { play('saiGust', L); play('asoRise', L + 0.1, { dur: 1 }); } }
    });
    // .. the moon, and the sword
    const sw = on(5); if (sw) {
      if (due('mj', M)) { Fx.kind('asoJoin', { x: 405, y: 170, R: 150, t0: M, life: 0.9, in: 0.02 }); light(405, 170, 200, M, 0.6, 0.5); play('saiShutS', M); play('asoHeart', M + 0.1, { big: true }); Fx.kind('aslSword', { a, t0: M, life: 99 }); }
      for (let i = 0; i < 5; i++) for (const his of [false, true]) { const L = aslHome(a, i, his); if (due('pc' + i + his, L)) { play(his ? 'shrClack' : 'saiBell', L, { i }); light(402, 170 - i * 44, 70, L, 0.2, 0.5, his); shake(L, 1.6 + i * 0.4, 0.1); } }
      if (due('fl', at(ASL.full))) { const T = at(ASL.full); Fx.kind('asoBurst', { x: 402, y: 60, R: 260, t0: T, life: 0.7, seed: sd(60), thin: true }); light(402, 100, 300, T, 0.6, 0.6); shake(T, 5, 0.4); play('asoTouch', T); play('saiShutS', T); play('saiHush', T + 0.1, { dur: 0.5 }); } if (due('sg', H - 0.17)) { Fx.kind('aslArc', { a, S: H - 0.16, Z: H + 0.02, t0: H - 0.17, life: 0.5 }); play('shrRush', H - 0.17); play('saiWhoom', H - 0.2, { i: 3 }); }
      if (due('hh', H)) { hits(sw, (h, i) => { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 174, R: 100, his: i % 2 === 0, n: 40, t0: H + i * 0.02, life: 0.6, seed: sd(61 + i) }); Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 90, R: 64, his: i % 2 === 1, n: 30, t0: H + i * 0.02, life: 0.5, seed: sd(65 + i) }); light(h.x, h.y, 120, H, 0.3, 0.4, i % 2 === 0); }); shake(H, 11, 0.5); play('asoSlam', H); play('shrCut', H, { big: true }); play('saiCutS', H, { big: true }); play('asoDown', H, { dur: 2.4 }); }
    }
    ASL.by.forEach((s, j) => { const G = on(j + 6), L = at(s); if (!G) return; if (due('bk' + j, L - 0.3)) Fx.kind('aslBank', { a, L, seed: 5 + j * 3, t0: L - 0.3, life: 0.9 }); if (due('bh' + j, L)) { hits(G, (h, i) => { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: 90 + (i - 1) * 14, R: 80, his: (i + j) % 2 === 0, n: 34, t0: L + i * 0.02, life: 0.48, seed: sd(70 + j * 4 + i) }); }); light(214, 200, 200, L, 0.26, 0.45, j % 2 === 0); shake(L, 7 + j, 0.3); play('asoLand', L); play(j % 2 ? 'saiCutS' : 'shrCut', L, { big: true }); play('saiGust', L); } });
    // .. and the last
    const end = on(9); if (end) {
      if (due('wh', at(ASL.by[2] + 0.3))) { const T = at(ASL.by[2] + 0.25); Fx.kind('aslArc', { a, S: T, Z: N - 0.75, tail: 0.1, t0: T, life: N - T }); play('saiTurn', T); play('shrRush', T + 0.1); }
      if (due('ld', at(ASL.land))) { const T = at(ASL.land); asoFolk().forEach(h => { for (const d of [-1, 1]) for (let j = 0; j < 3; j++) Fx.dust({ x: h.x + d * j * 8, y: h.y, dir: d, n: 5, t0: T }); }); play('asoLand', T); shake(T, 6, 0.3); play('saiHush', T, { dur: 0.7 }); }
      if (due('dv', N - 0.16)) play('shrRush', N - 0.15);
      if (due('hN', N)) { const x = aslRoad(a).X + 2; Fx.kind('aslPart', { a, x, t0: N, life: ASL_SHUT + 1.2 }); Fx.kind('aslCut', { a, x, t0: N, life: 0.6 }); hits(end, (h, i) => { for (const k of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: k ? 62 : 118, R: 110, his: !!k, n: 44, t0: N + 0.02 + k * 0.02, life: 1, seed: sd(90 + i * 2 + k) }); }); Fx.kind('asoCrack', { x, y: 300, seed: sd(96), t0: N, life: 2.4 }); Fx.kind('asoShards', { x, y: 270, R: 90, n: 110, t0: N + 0.28, life: 1.5, seed: sd(97) }); Fx.kind('asoSpill', { x, y: 300, t0: N + 0.1, life: 1.3 }); for (const d of [-1, 1]) for (let j = 0; j < 9; j++) Fx.dust({ x: x + d * j * 20, y: 306, dir: d, n: 6, t0: N + 0.3 + j * 0.02 }); light(x, 260, 240, N + 0.26, 0.6, 0.3); shake(N, 15, 1.1); play('asoSlam', N); play('asoLand', N); play('shrCut', N, { big: true }); play('saiCutS', N, { big: true }); play('asoDark', N + 0.1); play('asoRise', N + 0.5, { dur: 0.8, low: true }); }
      if (due('sh', N + ASL_SHUT)) { const T = N + ASL_SHUT; play('saiShutS', T); play('shrClack', T, { i: 4 }); play('asoLand', T); shake(T, 7, 0.4); } if (due('gn', aslGone(a))) { const T = aslGone(a); for (let i = 0; i < 5; i++) { play('saiBell', T + 0.3 + i * 0.07, { i: 4 - i, soft: true }); play('shrClack', T + 0.3 + i * 0.07, { i, soft: true }); } }
    }
    if (asoRun(a)) { const l = asoLast(a), s = l - a.t0; if (((s > ASL.part && s < ASL.join) || (s > ASL.air[3] + 0.3 && s < ASL.moon)) && due('rj', l + 0.4)) { const P = asoRoad(aslRoad(a).K, l + 0.4); Fx.kind('asoJoin', { x: P.x, y: P.y - P.up - 70, R: 120, t0: l + 0.4, life: 0.9, in: 0.02 }); play('saiShutS', l + 0.4); light(P.x, P.y - P.up - 60, 150, l + 0.4, 0.4, 0.5); } }
  },
  at(v, T, a) {
    if (v.u === a.actor) { const k = aslRoad(a).K, s = T - a.t0, P = asoMe(a, k, v, T, p => (s > ASL.up && s < ASL.air[3] + 0.4 && Math.abs(p.vx) > 40 ? p.vx < 0 : null)); if (P.flip != null) v.aslFl = P.flip; else if (s > ASL.air[0] - 0.3 && s < ASL.x[0]) P.flip = v.aslFl == null ? null : v.aslFl; return P; }
    if (v.u.side !== 'hero') return null; const P = aslFly(a, v.u, T); if (!P) return null; const g = 440; if (T > aslUpEnd(a) - 0.05) return { x: Math.round(P.x), y: v.u.y, up: Math.round(v.u.y - P.y), flip: null, roll: P.r }; return { x: Math.round(P.x), y: g, up: Math.round(g - P.y), flip: null, roll: P.r };
  },
  cam(s, f, c) {
    const a = c.a, X = aslMid(a), L = (p, q, i, o) => saiS(s, p, p + i) * (1 - saiS(s, q, q + o)), g = L(1.7, ASL.up - 0.1, 0.8, 0.3), m = L(ASL.moon, ASL.hit - 0.25, 0.9, 0.25), n = L(ASL.end - 0.02, ASL.end + 1.5, 0.06, 0.7), k = c.win(s, 0.3, ASL.end + 2, 0.7, 0.9);
    return f(k, 300 + (X + 20 - 300) * g * 0.8 + 70 * m + (X - 300) * n * 0.4, 180 + 26 * g - 10 * m + 10 * n, 1 + 0.2 * g + 0.12 * m + 0.1 * n);
  },
};
// (the pieces of it painted before they are wanted)
{ const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); if (this.F && this.F.units.some(asoIs)) for (let i = 0; i < 5; i++) { aslPieceImg(i, true); aslPieceImg(i, false); } return r; }; }

// ---------------------------------------------------------------- poses
Object.assign(ASO_POSES, (() => {
  const B = (...o) => Object.assign({}, ASO_TWO, ...o), P = {}, W = { ps: 0, wg: 1, bg: 1, hr: 30, gw: 2 };
  // everything folded in, and its head down; and let go
  P.xlA = B({ jy: 10, ps: 0, lean: 3, tip: 24, rHx: 11, rHy: -64, ra: 40, rf: 0.6, lHx: 15, lHy: -60, fa: 140, fg: 4, wg: 0.15, bg: 0.12, wf: -0.7, bf: -0.4, hr: 12, ht: 150, cl: -3, gw: 0.3 }); P.xlB = B(W, { jy: 18, lean: -6, tip: -14, rHx: -28, rHy: -86, ra: 190, rs: -1, lHx: 38, lHy: -88, fa: -20, fg: 0, wf: 0.6, bf: 0.6, hr: 42, cl: 4 });
  // low, both hands back; and up, arms after it
  P.xlL = B(W, { jy: 2, ps: 0, drop: 14, lean: 16, tip: 14, ff: 16, fb: -14, rHx: -18, rHy: -36, ra: 150, lHx: 4, lHy: -34, fa: 120, fg: 3, wg: 0.8, bg: 0.7, wf: -1, bf: -0.8, cl: 4, hr: 22, ht: 60 }); P.xlR = B(W, { jy: 16, lean: -6, tip: -18, ff: 1, fb: -1, rHx: 4, rHy: -114, ra: -86, rf: 0.6, lHx: 20, lHy: -112, fa: -80, fg: 0, wf: 1.2, bf: 1, cl: -12, hr: 38, ht: 200 });
  // four straight lines: drawn back, and through. One hand, and then the other
  P.xlD = B(W, { jy: 12, lean: -8, tip: 2, rHx: -18, rHy: -70, ra: 160, lHx: -2, lHy: -74, fa: -30, fg: 3, wf: 0.7, bf: 0.5, cl: -4 }); P.xlF = B(W, { jy: 12, lean: 30, tip: 6, rHx: -20, rHy: -74, ra: 190, rs: -1, lHx: 44, lHy: -62, fa: 10, fg: 0, wg: 0.8, bg: 0.6, wf: -1, bf: 0.2, cl: 22, hr: 26, ht: 80, ff: -2, fb: -10 });
  P.xlC = B(W, { jy: 12, lean: -8, tip: 0, rHx: -4, rHy: -90, ra: -120, lHx: 12, lHy: -56, fa: 70, fg: 3, wf: 0.4, bf: 0.8, cl: -4 }); P.xlG = B(W, { jy: 12, lean: 30, tip: 8, rHx: 36, rHy: -76, ra: 10, rf: 0, lHx: -4, lHy: -52, fa: 130, fg: 4, wg: 0.6, bg: 0.8, wf: 0.2, bf: -1, cl: 22, hr: 26, ht: 160, ff: -2, fb: -10 });
  // the sword: held straight up in both hands; back; down across all of them; pressed
  P.xlH = B(W, { jy: 10, lean: -3, tip: -14, rHx: 4, rHy: -104, ra: -80, rf: 1, lHx: 13, lHy: -108, fa: -86, fg: 5, wf: 0.5, bf: 0.4, cl: 5, hn: 0 }); P.xlW = B(P.xlH, { lean: -12, tip: -8, rHx: -10, rHy: -104, ra: -100, lHx: -1, lHy: -108, fa: -66, wf: 0.9, bf: 0.8, cl: -3 }); P.xlS = B(P.xlH, { jy: 8, lean: 22, tip: 14, rHx: 30, rHy: -64, ra: 0, lHx: 40, lHy: -62, fa: 6, wf: -0.7, bf: -0.5, cl: 14, ff: 14, fb: -12 }); P.xlQ = B(P.xlS, { jy: 12, lean: 12, tip: 8, rHx: 26, rHy: -76, lHx: 36, lHy: -76, fa: -8, wf: 0.4, bf: 0.4, cl: 8 });
  // point down, and driven in; and one hand taken off it
  P.xlN = B(P.xlH, { jy: 16, lean: 2, tip: 20, rHx: 2, rHy: -72, ra: 80, lHx: 12, lHy: -68, fa: 88, wf: 1.1, bf: 1, cl: -8, ff: 2, fb: -2 }); P.xlV = B(P.xlN, { jy: 10, lean: 5, tip: 26, rHx: 2, rHy: -50, lHx: 12, lHy: -46, wf: 1.3, bf: 1.2, cl: -2 }); P.xlE = B(W, { jy: 12, lean: -3, tip: 2, rHx: -14, rHy: -54, ra: 110, rs: -1, lHx: 24, lHy: -52, fa: 70, fg: 2, wf: 0.2, bf: 0.2, wg: 0.8, bg: 0.8, gw: 1.6 }); return P;
})());
