'use strict';
// THE GOLEM, AWAKE: the body (docs/plan/87-arena-stone-fire-sky.md 1.1). Moves: ar-golem-moves.js. The stones themselves and the numbers of a pose: js/fields-arena-quarry.js (GMA_P0, gmARig). What its hits do: ar-golem-fx.js.
//
// It's twenty stones that don't touch, with light between them. Its pose is a set of numbers (gmARest), and each attack moves them with keys (GMA_KEYS). What's on it is painted as a sprite, like everybody else's body.
// A stone that's left it (a fist on its rope, the boulders, what's dropped off) isn't in that sprite. It's in one of four layers that go between the fighters (GMA_LY), so it passes behind some of them and in front of others:
//   gmAWorld(v, t)            everything that's loose right now, once a frame: { L: four lists, sh: shadows }
//     add.stone({ B, X, Y, d, M, k, v })   a stone at X Y on the stage. d: the floor line it's over (that's what says who it's in front of)
//     add.rope([X, Y], [X, Y], d, o)       a rope of light (o.w how thick, o.p how strong)
//     add.pic(img, x, y, d)                something painted ahead of time
//   GMA_LOOSE[id](p, v, s, add)            what one of its attacks has in the air. p: that part of the attack (ar-golem-moves.js), s: seconds into the attack
const GMA_LY = [247, 287.4, 329.4, 470], GMA_B = [], gmALay = d => (d <= 247 ? 0 : d <= 288 ? 1 : d <= 329.5 ? 2 : 3), GMA_ZK = 4.13, gmAZ = d => (d - GMA_Y) * GMA_ZK, GMA_Y = 288;
const gmAV = () => { const F = typeof View !== 'undefined' && View.F, u = F && gmAOf(F); return u ? View.of(u) : null; }, gmAGm = (v, F = View.F) => { const a = F && F.act; return a && a.actor === v.u && a.sf && a.sf.gm ? a : null; };
// ---------------------------------------------------------------- odds and ends
const gmAOrt = M => { let X = [M[0], M[3], M[6]], Y = [M[1], M[4], M[7]]; X = gmUn(X); Y = gmUn(gmAdd(Y, X, -gmDot(X, Y))); const Z = gmX(X, Y); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; }, gmAMixM = (A, B, k) => (k <= 0 ? A : k >= 1 ? B : gmAOrt(A.map((q, i) => q + (B[i] - q) * k + (i % 4 ? 0 : 1e-4))));
const gmARoll = (M, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * M[0] - s * M[3], c * M[1] - s * M[4], c * M[2] - s * M[5], s * M[0] + c * M[3], s * M[1] + c * M[4], s * M[2] + c * M[5], M[6], M[7], M[8]]; };
// where a hand has to be, in the rig's own numbers, to be seen at (X, Y) on the stage. n: 'n' or 'f'. z: how near
const gmAHand = (n, X, Y, z = 20, v) => ({ [n + 'x']: X - (v ? v.u.x : 452), [n + 'y']: (Y - (v ? v.u.y : 288) - z * GMA_SP) / GMA_CP, [n + 'z']: z });
// how far a thrown thing has got: up at vy, down again, and it stays where it comes down (with a small second hop)
const gmAFly = (h0, vy, s, g = 620) => { const T = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g; if (s < T) return { h: h0 + vy * s - g * s * s / 2, k: s / T, T, on: false }; const v2 = 0.26 * (g * T - vy), T2 = 2 * v2 / g, z = s - T; return z < T2 ? { h: v2 * z - g * z * z / 2, k: 1 + z / T2, T, on: false } : { h: 0, k: 2, T, on: true, S: T + T2 }; };
// ---------------------------------------------------------------- when nothing's going on
const gmAWh = (v, t) => { const u = v.u, a = gmAGm(v); if (a && a.sf.gm.id === 'half') return smooth(clamp((arS(v, a, t) - 0.25) / 0.65, 0, 1)); return u.arHalf ? 1 : 0; };
// which way it has to look (yaw, and how far the lens itself turns) for somebody at (x, y)
const gmALookAt = (v, g) => { const dx = (g.x - v.u.x) / 200, dy = (g.y - v.u.y) / 42; return { yw: clamp(54 - 15 * dy, 30, 72), lx: clamp(-0.5 - 0.2 * dx, -1, 1), ly: clamp(0.15 + 0.3 * dy, -1, 1) }; };
const GMA_LEAN = { yw: -58, ln: 24, tw: -8, hx: 15, hy: -3, hw: 0, hp: 10, hr: 0, nx: 54, ny: -84, nz: -4, nr: 0, np: 60, nb: 0, fx: 61, fy: -52, fz: 34, fr: 0, fp: 74, ax: 8, ay: 0, az: -10, bx: 22, by: 0, bz: 16, lx: 0.5, ly: 0.4, gl: 0.75, rl: 3 };
const GMA_DIG = { yw: 40, ln: 40, tw: -4, hx: 6, hy: -13, hw: 0, hp: 8, nx: 8, ny: -6, nz: 58, np: 20, fx: -40, fy: -4, fz: 34, fp: 20, ax: -4, ay: 0, az: 36, bx: 20, by: 0, bz: -26, lx: 0, ly: 0.9, gl: 0.7 };
const GMA_IN = { yw: 6, tw: 0, ln: 4, hw: 0, hp: 4, nx: 44, ny: -24, nz: 8, np: 0, fx: -44, fy: -24, fz: 8, fp: 0, ax: 15, ay: 0, az: 2, bx: -15, by: 0, bz: 2, gp: 0.5, bob: 0, lz: 0, gl: 0, rn: 0 };          // (as it fits the hole in the wall)
function gmARest(t, v) {
  const u = v.u, F = View.F, P = Object.assign({}, GMA_P0), br = Math.sin(t * 1.1), o = smooth(arOpenK(v, t)), dz = v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
  Object.assign(P, { wh: gmAWh(v, t), hx: 1.8 * Math.sin(t * 0.43), hy: 1.6 * br, ln: 12 + 1.4 * br, tw: -4 + 3.5 * Math.sin(t * 0.37), rl: 1.2 * Math.sin(t * 0.43 + 0.5), nx: 38 + 2 * Math.sin(t * 0.61), ny: -22 - 2.6 * Math.sin(t * 1.1 - 0.6), nz: 30, fx: -43 + 2 * Math.sin(t * 0.61 + 1), fy: -26 - 2.6 * Math.sin(t * 1.1 - 0.9), fz: -6, gl: 1 + 0.1 * Math.sin(t * 2.3) + (u.arHalf ? 0.25 : 0) });
  // the lens goes from one of you to the next. It snaps round, and then it stays there
  const row = F ? arLine(F) : []; if (row.length) { const T = 2.3, n = Math.floor(t / T), g0 = row[Math.floor(hash2(n - 1, 3, 7) * row.length)], g1 = row[Math.floor(hash2(n, 3, 7) * row.length)], a = gmALookAt(v, g0), b = gmALookAt(v, g1), k = AR_EASE.out(clamp((t - n * T) / 0.16, 0, 1)), h = smooth(clamp((t - n * T - 0.05) / 0.34, 0, 1)); P.hw = lerp(a.yw, b.yw, h) - P.yw - P.tw - 6; P.lx = lerp(a.lx, b.lx, k); P.ly = lerp(a.ly, b.ly, k); const w = t % 6.1; P.lz = w < 0.14 ? 0.15 : 1; }
  if (o > 0) { const D = u.gmALate ? GMA_DIG : GMA_LEAN, q = t * (u.gmALate ? 5.2 : 3.6), Q = Object.assign({}, D); if (u.gmALate) { Q.ny += 7 * Math.max(0, Math.sin(q)); Q.nz += 5 * Math.cos(q); Q.fy += 7 * Math.max(0, -Math.sin(q)); Q.fz -= 5 * Math.cos(q); Q.hy += Math.sin(q * 2) * 0.8; } else { const y = Math.max(0, Math.sin(q)); Q.fx -= 5 * y; Q.hx -= 2.4 * y; Q.sk = 0.5 * y; Q.hy += 1.4 * Math.sin(t * 1.9); } for (const c in Q) P[c] = lerp(P[c], Q[c], o); P.ay += -5 * bump(o, 0.15, 0.5); P.by += -5 * bump(o, 0.5, 0.45); }
  if (dz > 0) for (const [c, q] of [['ln', 34], ['hp', 26], ['ny', -8], ['fy', -10], ['hy', -8], ['gl', 0.45], ['lz', 0.3]]) P[c] = lerp(P[c], q + (c === 'ln' ? 3 * Math.sin(t * 1.7) : 0), dz);
  return P;
}
// ---------------------------------------------------------------- the attacks. [seconds, numbers, how long, ease], from the start of that part of it (T: when its hits are)
const GMA_KEYS = {
  punch(p, a, v) {
    const T = p.T[0] - p.t0, g = p.who[0], X = g.x + 17, Y = g.y - 21, z = gmAZ(g.y), b = gmABlow(a, p, 0), H = (x, y) => gmAHand('n', x, y, z, v), hit = H(X, Y), stick = b ? arLands(b, hit, H(X - 20, Y + 12), H(X + 26, Y - 16), 0.12) : H(X - 4, Y + 2);
    return [[0.38, { tw: -22, hx: 3, hy: -9, ln: 22, rl: 3, nx: 62, ny: -20, nz: 22, np: 16, fx: -52, fy: -40, fz: 22, hp: 2, gl: 1.2 }, 0.38], [T - 0.42, { tw: -38, hx: 15, hy: 5, ln: -6, rl: 5, nx: 76, ny: -94, nz: 0, np: -34, fx: -52, fy: -74, fz: 20, hp: 8, gl: 1.6, nd: 288.8 }, Math.max(0.14, T - 0.84)], [T - 0.4, { sk: 0.6 }, 0.1], [T - 0.2, { tw: -44, hx: 19, nx: 82, ny: -96, sk: 1.5, bx: -30, by: -13, gl: 1.9 }, 0.2, 'lin'], [T - 0.12, { nd: g.y + 1.4 }, 0],
      [T - 0.1, { tw: 10, hx: -6, ln: 18, rl: -2, by: 0, sk: 0 }, 0.1, 'in2'], [T - 0.13, { nx: 74, ny: -88, nz: 10 }, 0.02], [T, Object.assign({ tw: 48, hx: -22, ln: 30, hy: -5, bx: -34, fx: -16, fy: -52, fz: -34, np: 10 }, hit), 0.13, 'in2'], [T + 0.012, stick, 0.01], [T + 0.16, { tw: 56, hx: -26 }, 0.16, 'out'], [T + 0.3, Object.assign({ gl: 1.8 }, {}), 0.1], [T + 0.34, { tw: 44, hx: -16 }, 0.14], [T + 0.62, { nx: 28, ny: -60, nz: 40, tw: -8, hx: 5, ln: 6 }, 0.24, 'in2'], [T + 0.62, { nd: 288.8 }, 0], [T + 0.7, { hx: 12, nx: 46, ny: -54, tw: -20, sk: 0.8 }, 0.08, 'out'], [T + 1.25, GMA_NUL, 0.5]];
  },
  over(p, a, v) {
    const [A, B, C, D] = p.T.map(q => q - p.t0), up = Math.min(0.72, A - 0.5), rear = { tw: 20, ln: -10, rl: -3, hx: 9, hy: 5, hp: -10, nx: 50, ny: -44, nz: 34 }, hv = (T, k) => [[T - 0.24, { tw: 22 + 4 * k, ln: -14 - 5 * k, hx: 11 + 4 * k, hy: 6 + 2 * k, sk: 0.7 }, 0.2], [T, { tw: -16 - 6 * k, ln: 24 + 9 * k, hx: -8 - 6 * k, hy: -4 - 4 * k, sk: 0, ny: -58, nz: 20 }, 0.2, 'in2']], back = (T, d) => [T + d, rear, d - 0.03];
    return [[up, Object.assign({ gl: 1.3 }, rear), up], [A - 0.26, { tw: 24, ln: -16, hx: 12, sk: 0.6 }, Math.max(0.1, A - 0.26 - up), 'lin'], ...hv(A, 0).slice(1), back(A, 0.24), ...hv(B, 0), back(B, 0.24), ...hv(C, 0), back(C, 0.34), [D - 0.24, { tw: 30, ln: -22, hx: 16, hy: 9, sk: 1.4, ax: 26, ay: -12, gl: 1.9 }, Math.max(0.1, D - 0.24 - C - 0.36), 'lin'], [D, { tw: -34, ln: 44, hx: -20, hy: -12, sk: 0, ax: 10, ay: 0, nx: 60, ny: -60, nz: -6, hp: 6 }, 0.22, 'in2'], [D + 0.12, { hy: -14 }, 0.1, 'out'], [D + 0.5, { ln: 30, hx: -8 }, 0.3], [D + 0.8, { ln: -4, hx: 10, tw: 12, hy: 4 }, 0.26], [D + 1.3, GMA_NUL, 0.46]];
  },
  eye(p, a, v) {
    const K = [[0.4, { nx: 40, ny: -9, nz: 40, fx: -42, fy: -9, fz: 8, ln: 26, hy: -8, hx: 4, hp: -10, gl: 1.2 }, 0.38]]; p.who.forEach((g, i) => {
      const T = p.T[i] - p.t0, L = gmALookAt(v, g), t0 = i ? p.T[i - 1] - p.t0 + 0.16 : 0.1, hw = L.yw - 38 + 2 - 6; K.push([Math.min(T - 0.4, t0 + 0.3), { hw, lx: L.lx, ly: L.ly, lz: 0.55, tw: -2 + 0.3 * (L.yw - 54) }, Math.min(T - 0.4 - t0, 0.28), 'out'], [T - 0.07, { lz: 1.4, hx: 8, ln: 21, qz: -2.4, sk: 0.7, gl: 1.7 }, Math.min(0.34, T - 0.1 - t0)], [T - 0.02, { hx: -1, ln: 30, qz: 4, sk: 0 }, 0.05, 'in2'], [T + 0.09, { hx: 8, ln: 16, qz: -5, qy: -2, hp: -17 }, 0.09, 'out'], [T + 0.16, { lz: 0.2 }, 0.05], [T + 0.32, { hx: 4, ln: 25, qz: 0, qy: 0, hp: -10, gl: 1.2 }, 0.22]);
    }); const E = p.T[p.T.length - 1] - p.t0; K.push([E + 1.05, GMA_NUL, 0.6]); return K;
  },
  pound(p, a, v) {
    const T = p.T[0] - p.t0, D = T - 0.5, E = p.T[1] - p.t0, sink = (n, k) => (n === 'n' ? { nx: 20, ny: 17 + k, nz: 46 } : { fx: -44, fy: 17 + k, fz: 18 });
    return [[Math.min(0.5, D - 0.3), { nx: 30, ny: -122, nz: 12, np: -20, fx: -36, fy: -124, fz: -4, fp: -20, ln: -8, hy: 7, hp: -8, tw: 4, gl: 1.3 }, 0.44], [D - 0.14, { nx: 34, ny: -132, fy: -134, ln: -16, hx: 8, hy: 9, sk: 1.2, ay: -8, gl: 1.7 }, Math.max(0.1, D - 0.66)], [D, Object.assign({ ln: 44, hx: -9, hy: -17, tw: -2, hp: 12, sk: 0, ay: 0, np: 0, fp: 0 }, sink('n', 0), sink('f', 0)), 0.14, 'in2'], [D + 0.14, Object.assign({ hy: -14 }, {}), 0.12, 'out'],
      [T - 0.1, Object.assign({ rl: -4, tw: 6 }, sink('n', -7)), 0.2], [T, Object.assign({ rl: 9, tw: -12, hy: -19 }, sink('n', 12)), 0.09, 'in2'], [E - 0.12, Object.assign({ rl: 4, tw: -8, hy: -14 }, sink('f', -7), sink('n', 4)), Math.min(0.4, E - T - 0.16)], [E, Object.assign({ rl: -9, tw: 12, hy: -19 }, sink('f', 12)), 0.09, 'in2'], [E + 0.34, { rl: 0, sk: 0.9, hy: -20, ln: 46 }, 0.2], [E + 0.62, { nx: 42, ny: -52, nz: 34, fx: -50, fy: -54, fz: 4, ln: -6, hx: 9, hy: 5, sk: 0, tw: 0, hp: -4 }, 0.24, 'in2'], [E + 1.2, GMA_NUL, 0.5]];
  },
  rune(p, a, v) {
    const T = p.T[0] - p.t0; return [[0.46, { nx: -30, ny: -70, nz: 40, nr: -30, np: 30, nb: 0.5, fx: 6, fy: -63, fz: 48, fr: 30, fp: 30, fb: 0.5, ln: 20, hy: -5, hp: 20, tw: 2, hx: 3, gl: 1.2, rn: 1.2 }, 0.44], [T - 0.34, { ln: 30, hy: -13, hx: 7, hp: 26, gl: 1.8, rn: 1.5, sk: 0.8 }, Math.max(0.1, T - 0.82)], [T - 0.13, { ln: 34, hy: -15, sk: 1.9, gl: 2.2 }, 0.2, 'lin'], [T - 0.04, { nx: 70, ny: -92, nz: 24, nr: 0, np: -30, nb: 0, fx: -84, fy: -94, fz: 6, fr: 0, fp: -30, fb: 0, ln: -16, hy: 6, hx: 4, hp: -14, sk: 0 }, 0.09, 'in2'], [T + 0.06, { hx: 15, ln: -22, ax: 24 }, 0.1, 'out'], [T + 0.42, { nx: 74, ny: -84, fy: -84, hx: 11, ln: -14, gl: 1, rn: 1 }, 0.34], [T + 1.05, GMA_NUL, 0.56]];
  },
  slide() { return []; },
  half(a) { const H = a.sf.gm.half; return [[0.4, { ln: 26, hy: -9, hp: 18, nx: 26, ny: -34, fx: -34, fy: -36, sk: 0.8, gl: 1.6 }, 0.4], [H.white - 0.08, { ln: 32, hy: -13, sk: 1.8, gl: 2.2 }, 0.3, 'lin'], [H.white + 0.06, { ln: -18, hy: 9, hp: -20, nx: 66, ny: -70, nz: 16, fx: -76, fy: -74, fz: 0, sk: 0, rn: 1.5 }, 0.12, 'in2'], [H.snap + 0.1, { ln: -14 }, 0.2], [H.go, GMA_NUL, 0.36]]; },
};
const GMA_NUL = {}; for (const c of Object.keys(GMA_P0)) if (!['wh', 'gp', 'bob', 'nd', 'fd'].includes(c)) GMA_NUL[c] = null;
// the blow of a part's i-th hit (a demo has none)
const gmABlow = (a, p, i) => (p.demo ? null : a.blows.find(b => b.def.gmP === p.n && b.def.gmH === (p.H ? p.H[i] : i)));
// the keys of one part after another, or one into the other: what the first one had left to do is done by the time the next one needs that number
function gmAMerge(L) {
  let K = []; for (const { t0, K: N } of L) { const M = N.map(k => [k[0] + t0, k[1], k[2] ?? 0.2, k[3]]).sort((p, q) => p[0] - q[0]), first = {}; for (const [T, P, d] of M) for (const c in P) if (!(c in first)) first[c] = T - d; const O = []; for (const [T, P, d, e] of K) { const keep = {}, cut = new Map(); for (const c in P) { if (!(c in first) || T <= first[c]) keep[c] = P[c]; else if (T - d < first[c]) { const m = first[c]; if (!cut.has(m)) cut.set(m, {}); cut.get(m)[c] = P[c]; } } if (Object.keys(keep).length) O.push([T, keep, d, e]); for (const [m, Q] of cut) O.push([m, Q, Math.max(0.01, m - T + d), e]); } K = O.concat(M).sort((p, q) => p[0] - q[0]); } return K;
}
function gmAKeys(a, v) { const G = a.sf.gm; if (G.id === 'ult') return typeof gmAUltKeys === 'function' ? gmAUltKeys(a, v) : []; const L = G.parts.map(p => ({ t0: p.t0, K: GMA_KEYS[p.id](p, a, v) })); if (G.id === 'half') L.unshift({ t0: 0, K: GMA_KEYS.half(a) }); return gmAMerge(L); }
// ---------------------------------------------------------------- where it is right now: v.gmR { P the numbers, R the rig, off: stones that aren't on it, dx dy: where that is from where it stands, dark }
const GMA_MORE = [];          // (entrances, falls, the big move: ar-golem-fx.js changes the pose here. f(v, P, t, a, S))
const gmARest0 = (t, v) => Object.assign(gmARest(t, v), { nd: 288.8, fd: 287.6 });
function gmANow(v, t) {
  if (v.gmR && v.gmR.t === t && v.gmR.u === v.u) return v.gmR; const a = gmAGm(v); if (a && !a.sf.ar) a.sf.ar = gmAKeys(a, v);
  const P = Object.assign({}, arPose(v, t, gmARest0, a ? a.sf.ar : null, { in: 0.12, out: 0.4 })), S = { t, u: v.u, P, off: {}, gone: {}, dx: 0, dy: 0, dark: 0, hide: false, s: a ? arS(v, a, t) : 0, a };
  // it's been hit: a jolt back, and all of it rattles
  if (v.hit && !a && t >= v.hit.t0) { const k = Math.max(0, 1 - (t - v.hit.t0) / 0.3); if (k > 0) { P.hx += 6 * k * k; P.ln -= 7 * k * k; P.hr += 5 * k * k; P.sk += 1.6 * k; } }
  // the party's counter lands: it goes back on its heels, and all its stones jump apart and get pulled in again
  const cg = v.stagger, cq = cg ? t - cg.t0 - cg.hitAt : -1; if (cq >= 0 && cq < 0.8) { const k = AR_EASE.out(clamp(cq / 0.05, 0, 1)) * (cq < 0.17 ? 1 : 1 - smooth((cq - 0.17) / 0.6)); P.hx += 17 * k; P.hy += 3 * k; P.ln -= 26 * k; P.hp -= 16 * k; P.tw -= 10 * k; P.nx += 10 * k; P.ny -= 22 * k; P.fx -= 8 * k; P.fy -= 26 * k; P.by -= 11 * k; P.bx -= 5 * k; P.gp += 0.6 * k; P.gl += 0.7 * k; P.sk += 2.6 * k * (1 - cq / 0.8); }
  for (const q of v.u.gmAOff || []) S.off[q.id] = 1; for (const f of GMA_MORE) f(v, P, t, a, S); S.R = gmARig(P, t); v.gmR = S; return S;
}
// ---------------------------------------------------------------- everything that isn't on it
// (what an arm hits with: its fist, or the next stone up if the fist's been knocked off)
const GMA_ARM = { n: ['fin', 'fon', 'upn', 'shn', 'fif', 'fof'], f: ['fif', 'fof', 'upf', 'shf', 'fin', 'fon'] }, gmAGrip = (S, k) => GMA_ARM[k].find(q => !S.off[q]);
const GMA_FACE = { x: 64, y: 62, size: 60 };          // where the lens is in its portrait (gmAFace), and how much of it the turn order shows
const GMA_LOOSE = {}, GMA_WORLD = [];
function gmAWorld(v, t) {
  if (v.gmW && v.gmW.t === t && v.gmW.u === v.u) return v.gmW; const S = gmANow(v, t), W = { t, u: v.u, S, L: [[], [], [], []], sh: [], fl: [], wh: S.P.wh }, ux = v.u.x + S.dx, uy = v.u.y + S.dy;
  const add = { W, S, stone: o => { W.L[gmALay(o.d)].push(o); if (o.sh !== 0) W.sh.push([o.X, o.d, (o.r || 11) * (o.k || 1), o.d - o.Y]); return o; }, rope: (p, q, d, o = {}) => W.L[gmALay(d)].push({ rope: [p, q], d, w: o.w || 5, p: o.p ?? 1, n: o.n || 1 }), pic: (img, x, y, d) => W.L[gmALay(d)].push({ img, x, y, d }), fn: (d, f) => W.L[gmALay(d)].push({ fn: f, d }), floor: f => W.fl.push(f), ux, uy };
  if (S.a) for (const p of S.a.sf.gm.parts) if (GMA_LOOSE[p.id] && S.s >= p.t0 - 0.02) GMA_LOOSE[p.id](p, v, S.s, add, S.a); for (const f of GMA_WORLD) f(v, t, add);
  // a fist that's gone further than its arm: it's on a rope, over whoever's there
  S.far = {}; if (!S.hide) for (const [k, fi] of [['n', 'fin'], ['f', 'fif']]) {
    const id = gmAGrip(S, k), own = id === fi; if (!id || S.gone[id] || (!own && S.P[k + 'y'] > 4)) continue; const f = S.R.I[fi], w = own ? S.R.wr[k] : id.startsWith('fo') ? S.R.el[k] : S.R.sh[k], D = Math.hypot(f.x - S.R.wr[k][0], f.y - S.R.wr[k][1]); if (D < (own ? 15 : 30)) continue;
    const d = S.P[k + 'd'], q = S.R.I[id]; S.far[id] = 1; add.stone({ id, B: q.B, X: ux + f.x, Y: uy + f.y, d, M: own ? f.M : gmARoll(f.M, S.t * 9), k: own ? 1 : 1.2, r: 13, v: S.dark }); add.rope([ux + w[0], uy + w[1]], [ux + f.x, uy + f.y], d, { w: 5.4, p: S.P.gl, n: k === 'n' ? 3 : 5 });
  }
  // whatever was somewhere else a moment ago and has nothing more to do there goes home, quickly. It never just turns up where it belongs
  const now = {}, H = v.gmHm || (v.gmHm = {}); for (const Q of W.L) for (const o of Q) if (o.id && !o.free) now[o.id] = o; const U0 = v.gmWasU || [ux, uy]; v.gmWasU = [ux, uy]; if (v.gmWas && !S.hide) for (const id in v.gmWas) { const o = v.gmWas[id], to = S.R.I[id]; if (o.id && (U0[0] !== ux || U0[1] !== uy)) { o.X += ux - U0[0]; o.Y += uy - U0[1]; } if (now[id] || S.off[id] || S.gone[id] || !to) continue; const D = Math.hypot(o.X - ux - to.x, o.Y - uy - to.y); if (D > 22) H[id] = { t0: t, o, d: clamp(D / 620, 0.16, 0.42) }; }
  for (const id in H) { const h = H[id], k = (t - h.t0) / h.d; if (now[id] || S.off[id] || k >= 1 || k < 0) { delete H[id]; continue; } const to = S.R.I[id], e = k * k * (3 - 2 * k), X = lerp(h.o.X, ux + to.x, e), Y = lerp(h.o.Y, uy + to.y, e) - 26 * Math.sin(Math.PI * k) * Math.min(1, h.d * 3); S.gone[id] = 1; add.stone({ id, free: 1, B: to.B, X, Y, d: lerp(h.o.d, 288.8, k), M: gmAMixM(h.o.M, to.M, e), k: lerp(h.o.k || 1, 1, e), v: S.dark }); add.rope([ux + S.R.I.che.x, uy + S.R.I.che.y], [X, Y], 287, { w: 2.6, p: 0.8 }); }
  v.gmWas = now; v.gmW = W; return W;
}
function gmALayer(q, i, v, t) {
  if (v.alpha === 0 && !v.gmKeep) return; const W = gmAWorld(v, t), L = W.L[i]; let B = GMA_B[i]; if (!L.length) { if (B && B.x1 > B.x0) { B.begin(-40, -60); B.end(null); } return; } if (!B) B = GMA_B[i] = arBuf(720, 440); L.sort((p, r) => p.d - r.d); for (const o of L) if (o.img) q.drawImage(o.img, Math.round(o.x), Math.round(o.y));
  B.begin(-40, -60); const T = gmATo(B); T.out = true; for (const o of L) { if (o.fn) { o.fn(T, q); continue; } if (o.rope) { const z = gmAZ(o.d) - 3; gmALight(T, [o.rope[0][0], o.rope[0][1], z], [o.rope[1][0], o.rope[1][1], z], o.w, o.p, W.wh, t, o.n); continue; } if (o.B) gmAStoneAt(T, o, W.wh); } B.end(q);
}
// one loose stone (all its blocks). o.k how big, o.v lighter or darker, o.fl a flash, o.cut: nothing of it below this line on the screen, o.L lights beside it
function gmAStoneAt(T, o, wh) {
  const M = o.M, k = o.k || 1, z0 = gmAZ(o.d) + (o.z || 0), W = o.B.length > 1 ? o.B.map(b => ({ b, z: M[6] * b.o[0] + M[7] * b.o[1] + M[8] * b.o[2] })).sort((p, q) => p.z - q.z) : [{ b: o.B[0], z: 0 }], own = o.dk ?? (o.id && GMA_S[o.id] ? 1 : 0), hole = o.cut != null ? (x, y, z, X, Y) => (Y > o.cut + 2 * hash2(X >> 1, 3, 7) ? 0 : null) : null;
  for (const { b, z } of W) { const c = b.o; gmAPut(T, b.S, o.X + (M[0] * c[0] + M[1] * c[1] + M[2] * c[2]) * k, o.Y + (M[3] * c[0] + M[4] * c[1] + M[5] * c[2]) * k, z0 + z * k, b.M ? gmAMul(M, b.M) : M, { s: k, dk: own, v: o.v || 0, fl: o.fl, L: o.L, wh, hole: hole || (o.id === 'che' ? gmAHole(M, b.S, wh, 1) : null), cy: o.cut }); }
  if (o.id === 'hea' && o.cut == null) gmALens(T, { x: 0, y: 0, z: z0, M }, o.X, o.Y, { wh, lz: 0.9, lx: 0, ly: 0 }, { k, hot: 0.8 });
}
// a heap of stones that's lying still: painted once, and kept. L as for add.stone
function gmABake(L, wh = 0) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const o of L) { const r = 24 * (o.k || 1); x0 = Math.min(x0, o.X - r); x1 = Math.max(x1, o.X + r); y0 = Math.min(y0, o.Y - r); y1 = Math.max(y1, o.Y + r); } x0 = Math.floor(x0); y0 = Math.floor(y0); const B = arBuf(Math.ceil(x1 - x0), Math.ceil(y1 - y0)); B.begin(x0, y0); const T = gmATo(B); T.out = true; for (const o of L.slice().sort((p, q) => p.d - q.d)) gmAStoneAt(T, o, wh); B.end(null); return { c: B.c, x: x0, y: y0 }; }
// ---------------------------------------------------------------- painting what's on it
function gmABody(T, S, X, Y, o = {}) {
  const { P, R } = S, off = Object.assign({}, S.off, S.far, S.gone); const up = id => !R.I[id] || S.cut[id] == null || R.I[id].y < S.cut[id] - 5; gmAShow(T, R.L, { x: X, y: Y, J: S.cut ? R.J.filter(q => up(q.a) && up(q.b)) : R.J, t: S.t, gl: P.gl, wh: P.wh, rn: P.rn, off, fl: o.fl, v: S.dark ? Object.fromEntries(R.L.map(q => [q.id, S.dark])) : null, cut: S.cut });
  // where one's come off, a bit of light still looks for it
  for (const id in S.off) { const j = R.J.find(q => q.b === id || q.a === id); if (!j) continue; const n = j.a === id ? j.b : j.a, p = R.I[n], q = R.I[id]; if (!p || off[n]) continue; const k = 0.62 + 0.14 * Math.sin(S.t * 9 + q.x); gmALight(T, [X + p.x, Y + p.y, p.z], [X + lerp(p.x, q.x, k), Y + lerp(p.y, q.y, k), q.z], 2.6, 0.7 * P.gl, P.wh, S.t, 9); }
  if (S.bands !== 0) for (const k of ['n', 'f']) { const c = R.wr[k], fo = 'fo' + k; if (off[fo]) continue; gmABand(T, [X + c[0], Y + c[1], c[2]], R.wf[k], 10.5, S.sw ? S.sw[k] : 0, 1, k === 'n' ? 1 : 2); }
  if (!off.hea) { const L = gmALens(T, R.I.hea, X, Y, P, { hot: S.hot ?? 1 }); S.lens = L; }
}
function gmAPaint(p, st) {
  const v = st.a5V, S = v && v.gmR; if (!S || S.hide) { prBegin(-1, -1, 1, 1); if (v) v.gmLens = null; return; } let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of S.R.L) { if (S.off[s.id] || S.far[s.id] || (S.gone && S.gone[s.id])) continue; const r = s.B.length > 1 ? 21 : s.B[0].S.R + 2; x0 = Math.min(x0, s.x - r); x1 = Math.max(x1, s.x + r); y0 = Math.min(y0, s.y - r); y1 = Math.max(y1, s.y + r); }
  const ox = Math.round(S.dx), oy = Math.round(S.dy), X0 = clamp(x0 - 5 + ox, -218, 218), Y0 = clamp(y0 - 5 + oy, -230, 200), X1 = clamp(x1 + 5 + ox, -218, 218), Y1 = clamp(y1 + 9 + oy, -230, 200); if (x1 < x0 || X1 - X0 < 2 || Y1 - Y0 < 2) { prBegin(-1, -1, 1, 1); return; } prBegin(X0, Y0, X1, Y1); gmABody(gmATo(), S, ox, oy); if (S.lens) v.gmLens = { x: S.lens.x - S.dx, y: S.lens.y - S.dy, on: S.lens.on, t: S.t };          // (S.dx S.dy: when it's somewhere else, it's painted there)
}
{
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0, gk: 0 }, EDG_STAND, { fl: 0 }), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({}), daze: P({}) };
  const A = a5Art('arGolem', POSES, gmAPaint, { dark: true, rim: '#ffe8b8', hitY: 66, hitX: 0, smooth: { hold: {} },
    state: (v, p, t) => {
      const S = gmANow(v, t); gmAWorld(v, t); p.gk = Math.floor(t * 60); p.lean = p.tip = p.drop = p.bob = 0; v.shK = 0;
      // the bands swing after the wrists they're on
      const B = v.gmSw || (v.gmSw = { t, n: [0, 0, 0], f: [0, 0, 0] }), dt = clamp(t - B.t, 0, 0.05); B.t = t; S.sw = {}; for (const k of ['n', 'f']) { const c = S.R.wr[k], b = B[k], vx = dt > 0 ? (c[0] - b[2]) / dt : 0; b[2] = c[0]; b[1] += (-90 * b[0] - 7 * b[1] - 0.16 * clamp(vx, -400, 400)) * dt; b[0] = clamp(b[0] + b[1] * dt, -1.1, 1.1); S.sw[k] = b[0]; } if (v.u.arHalf && !(S.a && S.a.sf.gm.id === 'half' && S.s < GMA_HALF.snap)) S.bands = 0;
      // where every stone is on the stage: that's where it drops from
      const A = v.gmAt || (v.gmAt = {}), ux = v.u.x + S.dx, uy = v.u.y + S.dy; if (!S.hide) for (const s of S.R.L) if (!S.off[s.id]) A[s.id] = { X: ux + s.x, Y: uy + s.y, d: v.u.y + 1, M: s.M, B: s.B, t }; for (const L of v.gmW.L) for (const o of L) if (o.id) A[o.id] = { X: o.X, Y: o.Y, d: o.d, M: o.M, B: o.B, t };
    }, art: { tall: 112, wide: 62, front: 40, mass: 4, camTall: 280, planted: true, blurK: () => 0, face: GMA_FACE, hurt: () => ({}) } });
  const lf0 = A.liftOf; A.liftOf = function (p) { const r = lf0.apply(this, arguments); p.fl = 0; return r; };          // (it's never shown the other way round: the light would be on the wrong side)
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), u = this.F && gmAOf(this.F); if (u) { if (typeof gmAAhead === 'function') gmAAhead(); const v = this.of(u); for (let i = 0; i < 4; i++) sfkProp(v, '!gmL' + i, () => GMA_LY[i], (q, t) => gmALayer(q, i, v, t)); } return r; };
}
// its portrait, for the turn order and the Arena's screens: the lens, its shoulders over it and the hole in its chest, from the same stones. Painted the first time somebody asks for it
function gmAFace() {
  const B = arBuf(140, 144); B.begin(-GMA_FACE.x, -GMA_FACE.y); const T = gmATo(B), P = Object.assign({}, GMA_P0, { hw: -10, hp: 0, lx: -0.3, ly: 0.1, bob: 0 }), R = gmARig(P, 0), h = R.I.hea, k = 2.2, X = -h.x * k + 4, Y = -h.y * k + 1; T.out = true;
  const L = R.L.filter(q => ['hea', 'hu1', 'hu2', 'che', 'shf', 'shn', 'upf', 'upn', 'bel', 'pel', 'fon', 'fof'].includes(q.id)).map(q => Object.assign({}, q, { x: q.x * k, y: q.y * k, z: q.z * k })); gmAShow(T, L, { x: X, y: Y, k, J: [], gl: 1, rn: 1 }); gmALens(T, L.find(q => q.id === 'hea'), X, Y, P, { k }); B.end(null); return { c: B.c, w: 140, h: 144, ox: 0, oy: 0 };
}
if (typeof Portraits !== 'undefined') { let f = null; Object.defineProperty(Portraits.cache, 'arGolem', { configurable: true, enumerable: true, get: () => f || (f = gmAFace()), set: v => { f = v; } }); }
