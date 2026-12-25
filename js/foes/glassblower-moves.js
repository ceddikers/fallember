'use strict';
// THE GLASSBLOWER (elite, area 5 act 3, plan 77 item 24): her moves, her rule, her mind (data and engine only). Drawn in glassblower.js, effects in glassblower-fx.js. Names start with gbl.
//
// She made the lens. She's still making it.
//
// HER RULE: ORANGE BENDS, GREEN BREAKS. Glass comes off nearly everything she does and stays on the floor next to somebody:
//  - it's orange first. You can't break it, and a miss next to it burns you;
//  - at the start of her next turn it goes green. Block clean next to green glass and it breaks and goes back at her. Miss, and it cuts you;
//  - frost and water turn it green now, before her turn. Fire keeps it orange for another one;
//  - in the light she leaves twice as much;
//  - and she can tap it, and then all the green glass on the floor goes.
//
//   gblGather  Gather         round and round, dripping
//   gblBlow    Blow           a bubble big enough to stand up in, over one of you. You can't tell how many breaths
//   gblPull    Pull           orange, it's a whip, three times. Green, it's a sword, once
//   gblHorse   Little Horses  three of them, off the pipe with the shears. They run
//   gblTap     Tap            one fingernail. Everything green goes
//   gblWave    ONE PIECE OF GLASS   once, at 30%
const gblIs = u => !!u && u.kind === 'glassblower', GBL_LOW = 0.3, GBL_MAX = 2, GBL_BACK = 0.014, GBL_CUT = 0.045;
const GBL_BT = { gblGather: [[0, 0.62], [0.3, 0.98], [0.12, 1.3]], gblBlow: [2, 3, 4], gblPull: [[0, 0.4, 0.82], [0.24, 0.78, 0.4], [0.1, 0.5, 0.5]], gblSword: [0, 0.34, 0.7], gblHorse: [[0, 0.5, 0.86], [0.22, 0.86, 0.42], [0.1, 0.42, 0.98]], gblTap: [[0, 0.46, 0.4, 0.62], [0.34, 0.6, 0.42, 0.4], [0.16, 0.4, 0.66, 0.42]], gblWave: [[0, 0, 0.2, 0], [0.24, 0.14, 0, 0.3], [0.1, 0.22, 0.1, 0.14]] };
const gblFree = F => { const L = F.living('hero').filter(h => !h.gblIn); return L.length ? L : F.living('hero'); }, gblOne = (F, a) => { const g = sfkOne(a), L = gblFree(F); return L.includes(g) ? g : L[Math.floor(F.rng() * L.length)]; }, gblWho = (F, a, n) => { const g = gblOne(F, a), L = gblFree(F); return foeWild([g].concat(L.filter(h => h !== g)), n, F.rng); };
const gblCold = F => F.living('hero').reduce((n, h) => n + (h.gblC || 0), 0), gblHot = F => F.living('hero').reduce((n, h) => n + (h.gblH || 0), 0);
// some of it stays next to them. cold: it's gone green already
function gblLeave(F, h, n, cold) { if (!h || h.down) return; const k = Math.min(n, GBL_MAX - (h.gblC || 0) - (h.gblH || 0)); if (k <= 0) return; if (cold) h.gblC = (h.gblC || 0) + k; else h.gblH = (h.gblH || 0) + k; h.gblAt = F.t; fightEmit(F, 'gblLeft', { unit: h, n: k, cold: !!cold }); }
function gblSet(F, u, why) { let n = 0; for (const h of F.units) if (h.side === 'hero' && h.gblH) { h.gblC = Math.min(GBL_MAX, (h.gblC || 0) + h.gblH); h.gblH = 0; n++; } if (n) fightEmit(F, 'gblSet', { unit: u, why }); return n; }
function gblOut(F, h, by) { h.gblIn = false; if (by !== h && h.fx && h.fx.stun) delete h.fx.stun; fightEmit(F, 'gblOut', { unit: h, by }); }
const gblStart = (F, a) => ({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], big: bmLit(F, a.actor), home: { at: 99, dur: 1 } }), gblEnd = (F, a, S, K, L) => { const q = L.slice().sort((x, y) => x.L - y.L); sfkSet(F, a, K.sort((x, y) => x[0] - y[0]), q, S); };
// ---------------------------------------------------------------- the moves
// R: how far round she is, in turns. 0 is the glass right out in front
function gblGatherPlan(F, a) {
  const u = a.actor, S = gblStart(F, a), G = jgBeat(F, a, GBL_BT.gblGather), W = gblWho(F, a, 2), t = 1.72 + G[0], T = [t, t + G[1]], X = W.map(g => Math.min(590, g.x + 93)), Y = W.map(g => sfkGy(a, g, 1)), more = G[1] > 1.1 ? 2 : 1, z = T[1];
  S.R = [[0.42, -2.1], [t, 0, 'in'], [z, more], [z + 0.7, more + 1.1, 'out'], [z + 0.95, more + 1, 's']]; S.P = [[0, u.x, 0], [0.5, u.x, 0], [t, X[0], Y[0], 'in'], [z, X[1], Y[1]], [z + 0.62, X[1] + 26, Y[1], 'out']]; S.home = { at: 0.92, dur: 0.78, steps: 5 };
  const K = [[0.22, 'spW', 0.2], [0.42, 'spW', 0], [0.6, 'spA', 0.16], [t - 0.3, 'spB', 0.3], [t, 'spC', 0.1], [t + 0.18, 'spA', 0.14], [z - 0.12, 'spB', 0.14], [z, 'spC', 0.1], [z + 0.3, 'spA', 0.16], [z + 0.7, 'spW', 0.2], [z + 0.92, 'spW', 0]];
  gblEnd(F, a, S, K, T.map((x, i) => sfkB(a, x, W[i], { wt: 9, str: 0.95, big: true, ranged: true, gblG: i })));
}
// Q: her breaths. Then over you with it
function gblBlowPlan(F, a) {
  const u = a.actor, S = gblStart(F, a), n = jgBeat(F, a, GBL_BT.gblBlow), g = gblOne(F, a), gy = sfkGy(a, g, 1), Q = Array.from({ length: n }, (_, i) => 0.62 + 0.46 * i), e = Q[n - 1], T = e + 0.98, x = Math.min(590, g.x + 101), K = [[0.26, 'blA', 0.2]];
  for (const q of Q) K.push([q - 0.04, 'blI', 0.13], [q + 0.16, 'blO', 0.12], [q + 0.3, 'blO', 0]); K.push([e + 0.56, 'blU', 0.18], [T - 0.1, 'blU', 0], [T, 'blD', 0.09, 'in'], [T + 0.4, 'blD', 0]);
  Object.assign(S, { Q, T, id: g.id, P: [[0, u.x, 0], [0.4, u.x, 0], [e + 0.5, x + 10, gy, 'walk'], [T - 0.1, x + 8, gy], [T, x, gy, 'in']], home: { at: 0.72, dur: 0.78, steps: 5 } }); gblEnd(F, a, S, K, [sfkB(a, T, g, { wt: 12, str: 1.0, big: true, ranged: true, gblB: true })]);
}
function gblPullPlan(F, a) {
  const u = a.actor, S = gblStart(F, a), cold = u.mem.gblEl === 'cold' || (u.mem.gblEl !== 'hot' && F.rng() < 0.45), K = [[0.24, 'puA', 0.2], [0.42, 'puA', 0], [0.74, 'puB', 0.3, 'out'], [0.9, 'puB', 0]]; u.mem.gblEl = null; S.cold = cold;
  if (cold) { const g = gblOne(F, a), gy = sfkGy(a, g, 1), T = 2.35 + jgBeat(F, a, GBL_BT.gblSword), x = Math.min(600, g.x + 176); K.push([1.16, 'swB', 0.2], [1.5, 'swB', 0], [1.82, 'swU', 0.26, 'out'], [T - 0.12, 'swT', T - 1.94], [T, 'swD', 0.07, 'in'], [T + 0.44, 'swD', 0]); Object.assign(S, { T: [T], W: [g], P: [[0, u.x, 0], [1.1, u.x, 0], [1.8, x + 16, gy, 'walk'], [T - 0.1, x + 12, gy], [T, x, gy, 'in']], home: { at: 0.8, dur: 0.72, steps: 5 } }); return gblEnd(F, a, S, K, [sfkB(a, T, g, { wt: 15, str: 1.75, big: true, ranged: true, gblS: true })]); }
  const G = jgBeat(F, a, GBL_BT.gblPull), W = gblWho(F, a, 3), t = 1.72 + G[0], T = [t, t + G[1], t + G[1] + G[2]]; K.push([1.1, 'whB', 0.18], [t - 0.12, 'whA', 0.24]); T.forEach((x, i) => { K.push([x, 'whC', 0.08, 'in'], [x + 0.12, 'whC', 0]); if (T[i + 1]) K.push([T[i + 1] - 0.12, 'whA', Math.max(0.12, T[i + 1] - x - 0.26)]); });
  Object.assign(S, { T, W, P: [[0, u.x, 0], [1.0, u.x, 0], [1.5, u.x - 34, 0, 'walk']], home: { at: 0.74, dur: 0.44, steps: 2 } }); gblEnd(F, a, S, K, T.map((x, i) => sfkB(a, x, W[i], { wt: 7, str: 0.68, big: i === 2, ranged: true, gblP: i })));
}
// N: snips. It isn't always the first one off that gets there first
function gblHorsePlan(F, a) {
  const S = gblStart(F, a), G = jgBeat(F, a, GBL_BT.gblHorse), W = gblWho(F, a, 3), N = [0.62, 0.98, 1.34], t = 2.2 + G[0], T = [t, t + G[1], t + G[1] + G[2]], O = F.rng() < 0.5 ? [0, 1, 2] : [1, 0, 2], K = [[0.26, 'hoA', 0.22]]; for (const n of N) K.push([n - 0.08, 'hoA', 0.1], [n, 'hoB', 0.06, 'in'], [n + 0.12, 'hoB', 0]); K.push([1.62, 'hoC', 0.2], [T[2], 'hoC', 0]);
  Object.assign(S, { N, T, W, O }); gblEnd(F, a, S, K, T.map((x, i) => sfkB(a, x, W[i], { wt: 7, str: 0.68, ranged: true, gblH: i })));
}
// ting
function gblTapPlan(F, a) {
  const u = a.actor, S = gblStart(F, a), G = jgBeat(F, a, GBL_BT.gblTap), L = F.living('hero').filter(h => h.gblC); let Z = []; for (const h of L) for (let i = 0; i < h.gblC; i++) Z.push(h); if (!Z.length) Z = [gblOne(F, a)]; for (let i = Z.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [Z[i], Z[j]] = [Z[j], Z[i]]; }
  // (she goes to the nearest)
  const g = L.length ? L.slice().sort((p, q) => q.x - p.x)[0] : Z[0], gy = sfkGy(a, g, -1), x = g.x + 74, A = 1.34; let t = A + 0.86 + G[0]; const T = [], P = [[0, u.x, 0], [0.24, u.x, 0], [0.96, x, gy, 'walk'], [A + 0.14, x, gy], [A + 0.6, x + 46, gy - 2, 'walk']];
  Z = Z.slice(0, 4); Z.forEach((h, i) => { T.push(t); t += G[(i + 1) % 4] || 0.44; }); const K = [[0.98, 'tpA', 0.24], [A - 0.08, 'tpA', 0], [A, 'tpB', 0.06, 'in'], [A + 0.12, 'tpA', 0.08], [A + 0.24, 'wlk', 0.12], [A + 0.72, 'tpC', 0.18], [T[T.length - 1] + 0.2, 'tpC', 0]];
  Object.assign(S, { A, T, Z, g: g.id, P, fl: [[0, 1], [A + 0.22, 0]], home: { at: 0.5, dur: 0.6, steps: 4 } }); gblEnd(F, a, S, K, T.map((x, i) => sfkB(a, x, Z[i], { wt: 7, str: i === T.length - 1 && T.length > 1 ? 0.95 : 0.8, big: true, ranged: true, gblT: i })));
}
// ONE PIECE OF GLASS. The shape of the wave: along the top of it, and along the underneath (the drawing's in glassblower-fx.js). i: 0 where it comes up off the floor by her, 160 the far tip of it
const GBL_OUT = [[462, 308], [436, 262], [406, 218], [368, 174], [322, 136], [270, 113], [212, 103], [154, 107], [102, 126], [58, 156], [26, 194]], GBL_INN = [[372, 324], [364, 282], [346, 240], [316, 202], [278, 172], [232, 155], [182, 151], [134, 161], [92, 177], [58, 192], [28, 204]];
function gblCrv(L, i) { const N = L.length, q = clamp(i / 16, 0, N - 1 - 1e-6), k = Math.floor(q), t = q - k, g = j => L[clamp(j, 0, N - 1)], a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2), t2 = t * t, t3 = t2 * t; return [0, 1].map(n => (2 * t3 - 3 * t2 + 1) * b[n] + (t3 - 2 * t2 + t) * (c[n] - a[n]) / 2 + (3 * t2 - 2 * t3) * c[n] + (t3 - t2) * (d[n] - b[n]) / 2); }
// where her boots go on it, and which way it slopes there (degrees: + when it's lower on the right)
const gblFoot = i => { const o = gblCrv(GBL_OUT, i), n = gblCrv(GBL_INN, i); return [lerp(o[0], n[0], 0.2), lerp(o[1], n[1], 0.2)]; }, gblSlope = i => { const a = gblFoot(Math.max(0, i - 3)), b = gblFoot(Math.min(160, i + 3)); return Math.atan2(a[1] - b[1], a[0] - b[0]) / D2R; };
const gblOver = x => { let b = 90, d = 1e9; for (let i = 60; i <= 136; i++) { const e = Math.abs(gblFoot(i)[0] - x); if (e < d) { d = e; b = i; } } return b; };
// how far along it she is at s seconds. S.I: [seconds, i, ease, hop]
function gblAlong(I, s) { let k = 1; while (k < I.length - 1 && s > I[k][0]) k++; const a = I[k - 1], b = I[k], z = clamp((s - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1), e = b[2], m = e === 'in' ? Math.pow(z, 1.9) : e === 'out' ? 1 - Math.pow(1 - z, 2.1) : e === 'lin' ? z : smooth(z); return { i: lerp(a[1], b[1], m), up: (b[3] || 0) * 4 * z * (1 - z) }; }
// L: the light comes round to her; O: she swings it round; B: it goes over them and she goes up it after it; D: her boots coming down on it over somebody; T: what that knocks out of it, landing; E: she sticks the pipe in it and it starts to set;
// K: she knocks a piece off the edge on her way back; Y: off the bottom of it; A: one fingernail; C: it starts to crack; Z: one piece, a bigger piece, all of it from the far end to her
function gblWavePlan(F, a) {
  const u = a.actor, S = gblStart(F, a), G = jgBeat(F, a, GBL_BT.gblWave), R = sfkRow(F), W = foeWild(F.living('hero'), 5, F.rng), L = 0.72, O = 1.36, B = 2.3, t = 4.46 + G[0], T = [t, t + 0.56 + G[1], t + 1.12 + G[1] + G[2]], D = T.map(q => q - 0.42), E = T[2] + 0.56, K1 = E + 0.98, Z0 = K1 + 0.46 + G[3] * 0.5, Y = K1 + 1.86, A = K1 + 2.92, C = A + 0.62, Z1 = A + 1.2 + G[1], Z2 = Z1 + 1.12 + G[2], x = u.x - 56, D0 = u.x - 474;
  const V = W.map(g => gblOver(g.x - D0)), I = [[B + 0.92, 25], [B + 0.98, 26], [B + 1.24, 48, 'lin', 15], [B + 1.32, 50]];
  // along the top of it, and up, and down with both feet
  D.forEach((d, i) => { const j = I[I.length - 1][1], far = V[i] - j; I.push([d - 0.24, V[i] - Math.sign(far || 1) * Math.min(Math.abs(far), 9), i ? 'both' : 'out'], [d, V[i], 'in', i ? 9 : 11], [d + 0.09, V[i]]); }); I.push([D[2] + 0.62, 125, 'both'], [E + 0.3, 126]);
  const iK = gblOver(W[3].x - D0) - 5; I.push([K1 - 0.16, iK, 'lin'], [K1 + 0.3, iK], [K1 + 1.06, 60, 'lin'], [K1 + 1.26, 57], [Y - 0.12, 7, 'in']);
  const P = [[0, u.x, 0], [O - 0.1, u.x + 9, 0], [B - 0.16, u.x + 12, 0], [B, u.x - 24, 1, 'snap'], [B + 0.6, u.x - 26, 0]], at = i => { const q = gblFoot(i); return [q[0] + D0, u.y - q[1]]; }, q0 = at(25); P.push([B + 0.92, q0[0], 0, 'lin', q0[1], 30]);
  for (let s = B + 0.945; s < Y - 0.12; s += 0.025) { const m = gblAlong(I, s), q = at(m.i); P.push([s, q[0], 0, 'lin', q[1] + m.up]); }
  P.push([Y, u.x + 2, 0, 'lin', 0], [Y + 0.42, u.x + 30, 0, 'out'], [Y + 0.62, u.x + 30, 0], [A - 0.3, x + 34, -6, 'walk'], [A + 0.3, x + 34, -6], [A + 1.0, u.x + 16, 0, 'walk'], [Z2 + 2.5, u.x + 16, 0], [Z2 + 3.0, u.x, 0, 'walk']);
  const K = [[0.34, 'fnA', 0.26], [L + 0.4, 'fnA', 0], [O, 'fnS', 0.2], [B - 0.16, 'fnS', 0], [B, 'fnT', 0.1, 'in'], [B + 0.22, 'fnT', 0], [B + 0.44, 'rdC', 0.18], [B + 0.6, 'rdC', 0], [B + 0.68, 'rdL', 0.08, 'out'], [B + 0.86, 'rdL', 0], [B + 0.93, 'rdP', 0.07, 'in'], [B + 1.0, 'rdP', 0], [B + 1.08, 'rdL', 0.08, 'out'], [B + 1.2, 'rdL', 0], [B + 1.27, 'rdP', 0.07, 'in'], [B + 1.44, 'rdS', 0.16]];
  D.forEach((d, i) => { K.push([d - 0.26, 'rdS', 0], [d - 0.12, 'rdU', 0.12, 'out'], [d - 0.05, 'rdU', 0], [d, 'rdD', 0.05, 'in'], [d + 0.1, 'rdD', 0], [d + (i < 2 ? 0.26 : 0.24), 'rdS', 0.14]); });
  K.push([D[2] + 0.5, 'rdS', 0], [E - 0.14, 'rdV', 0.2, 'out'], [E - 0.06, 'rdV', 0], [E, 'rdW', 0.06, 'in'], [E + 0.2, 'rdW', 0], [E + 0.4, 'rwA', 0.18], [K1 - 0.3, 'rwA', 0], [K1 - 0.1, 'rwK', 0.18, 'out'], [K1 - 0.05, 'rwK', 0], [K1, 'rwT', 0.05, 'in'], [K1 + 0.16, 'rwT', 0], [K1 + 0.36, 'rwA', 0.18], [K1 + 1.0, 'rwA', 0], [K1 + 1.24, 'slA', 0.22], [Y - 0.16, 'slA', 0], [Y, 'slB', 0.1, 'in'], [Y + 0.36, 'slB', 0], [Y + 0.6, 'fnW', 0.22], [A - 0.56, 'fnW', 0], [A - 0.3, 'fnK', 0.22], [A - 0.08, 'fnK', 0], [A, 'fnN', 0.06, 'in'], [A + 0.14, 'fnN', 0], [A + 0.34, 'fnK', 0.14], [A + 0.5, 'fnW', 0.16], [A + 0.94, 'fnW', 0], [A + 1.14, 'tpC', 0.2], [Z2 + 0.2, 'tpC', 0]);
  const Q = T.map((q, i) => sfkB(a, q, W[i], { wt: 7, str: 0.55, big: true, ranged: true, gblW: i })); Q.push(sfkB(a, Z0, W[3], { wt: 6, str: 0.5, ranged: true, gblZ: 0 }), sfkB(a, Z1, W[4], { wt: 8, str: 0.75, big: true, ranged: true, gblZ: 1 })); for (const h of F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q))) Q.push(sfkB(a, Z2, h, { wt: 15, str: 1.35, big: true, crash: true, ranged: true, gblM: true }));
  Object.assign(S, { low: true, L, O, B, T, D, E, K1, Y, A, C, Z: [Z0, Z1, Z2], W, RW: R, tx: x, I, V, up0: B + 0.92, up1: Y - 0.12, R: [[O - 0.1, -1], [B, 1, 'lin']], P, past: true, fl: [[0, 1], [E + 0.24, 0], [Y + 0.6, 1], [A + 0.42, 0], [A + 1.04, 1], [Z2 + 2.5, 0], [Z2 + 3.0, 1]], home: { at: 99, dur: 1 },
    carry: (h, s) => { const k = smooth(clamp((s - B - (u.x - h.x) / 620) / 0.4, 0, 1)) * (1 - smooth(clamp((s - Z2 - 0.1) / 0.24, 0, 1))); return k > 0 ? { dx: 0, up: 7 * k + (s < E ? 2 * Math.sin(s * 4 + h.x) * k : 0), dy: 0, roll: 0 } : null; } }); gblEnd(F, a, S, K, Q); stvStay(a);
}
const GBL_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], gblBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, GBL_B1[0], { at: 1 + i * 0.4 })), gblMv = (name, prep, n, more) => Object.assign({ name, who: 'glassblower', ranged: true, delay: 1, prep, lead: [], blows: gblBare(n), tail: [[0.16, 'idle', 0.24]], end: 0.8, camTall: 132, mix: true, spread: 'row' }, more || {});
Object.assign(MOVES, {
  gblGather: gblMv('Gather', gblGatherPlan, 2, { delay: 1.05, wild: true, tail: [[0.92, 'spW', 0], [1.6, 'idle', 0.26]], end: 1.72 }), gblBlow: gblMv('Blow', gblBlowPlan, 1, { delay: 1.05, tail: [[0.44, 'blD', 0], [0.7, 'idle', 0.24]], end: 1.54 }), gblPull: gblMv('Pull', gblPullPlan, 3, { wild: true, tail: [[0.4, 'whC', 0], [0.74, 'idle', 0.3]], end: 1.56 }),
  gblHorse: gblMv('Little Horses', gblHorsePlan, 3, { wild: true, tail: [[0.2, 'hoC', 0], [0.5, 'idle', 0.24]], end: 0.95 }), gblTap: gblMv('Tap', gblTapPlan, 2, { wild: true, tail: [[0.24, 'tpC', 0], [0.5, 'idle', 0.24]], end: 1.14 }),
  gblWave: gblMv('ONE PIECE OF GLASS', gblWavePlan, 8, { noCounter: true, delay: 1.5, wild: true, tail: [[0.56, 'tpC', 0], [0.86, 'fnC', 0.24, 'out'], [1.2, 'fnC', 0], [1.34, 'fnG', 0.12], [2.0, 'fnG', 0], [2.08, 'fnF', 0.07, 'in'], [2.3, 'fnF', 0], [2.56, 'fnB', 0.22], [3.1, 'fnB', 0], [3.5, 'idle', 0.3]], end: 3.7, camTall: 210 }),
});
KITS.glassblower = { name: 'The Glassblower', art: 'glassblower', elite: true, hp: 3100, stats: { str: 82, mag: 46, def: 26, res: 22, spd: 26, eva: 0 }, stagger: 62, weak: ['frost'], resist: ['fire'], pickY: 54, hvNo: true,
  moves: ['gblGather', 'gblBlow', 'gblPull', 'gblHorse', 'gblTap', 'gblWave'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * GBL_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'gblWave'); } if (!u.mem.n) return sfkSay(u, ['gblGather', 'gblHorse'][Math.floor(F.rng() * 2)]); const c = gblCold(F), many = F.living('hero').length > 1;
    return sfkPick(F, u, [['gblGather', c > 2 ? 0.5 : 1.1], ['gblBlow', many && !F.living('hero').some(h => h.gblIn) && sfkAgo(u, 'gblBlow') > 2 ? 1.1 : 0], ['gblPull', 1], ['gblHorse', c > 2 ? 0.5 : 1], ['gblTap', c > 1 ? 2.4 : c && !many ? 0.8 : 0]]);
  } };
// ---------------------------------------------------------------- what the glass does
{
  const tf0 = turnFxTime; turnFxTime = function (type, d) { return type === 'gblSet' && d.why === 'turn' ? 0.7 : type === 'gblOut' && d.by !== d.unit ? 0.6 : tf0.apply(this, arguments); };
  TURN_STEPS.push((F, u, S) => { if (S.fr) return; if (gblIs(u)) { if (u.mem.gblWarm > 0) { u.mem.gblWarm--; if (gblHot(F)) fightEmit(F, 'gblSoft', { unit: u }); } else gblSet(F, u, 'turn'); } else if (u.side === 'hero') { const h = F.units.find(q => q.side === 'hero' && q !== u && q.gblIn && !q.down); if (h && !u.skip) gblOut(F, h, u); } });
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = ea0.apply(this, arguments); if (a && gblIs(a.actor)) for (const h of F.units) if (h.gblIn && !(h.fx && h.fx.stun)) h.gblIn = false; return r; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) { for (const h of F.units) if (h.gblIn && (h.down || !(h.fx && h.fx.stun))) { if (h.down) h.gblIn = false; else gblOut(F, h, h); } return nt0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), u = a.actor, d = b.def; if (!d || !b.grade || b.gblSeen) return r;
    if (u.side === 'hero') {          // frost on it, or fire
      if (b.grade !== 'clean' && b.grade !== 'good') return r; const el = (b.d && b.d.el) || d.el || a.move.el; if (el !== 'frost' && el !== 'water' && el !== 'fire') return r; const e = F.units.find(q => gblIs(q) && !q.down); if (!e || !(a.target === e || a.move.all || a.move.row)) return r; b.gblSeen = true;
      if (el === 'fire') { if (e.mem.gblEl !== 'hot' || !e.mem.gblWarm) { e.mem.gblEl = 'hot'; if (gblHot(F)) e.mem.gblWarm = 1; fightEmit(F, 'gblEl', { unit: e, el: 'hot' }); } } else { const n = gblSet(F, e, 'cold'); if (n || e.mem.gblEl !== 'cold') fightEmit(F, 'gblEl', { unit: e, el: 'cold', n }); e.mem.gblEl = 'cold'; e.mem.gblWarm = 0; } return r;
    }
    if (!gblIs(u)) return r; b.gblSeen = true; const h = b.tgt || a.target, big = bmLit(F, u) ? 2 : 1; if (!h) return r;
    if (d.gblT != null) { if (h.gblC) { h.gblC--; fightEmit(F, 'gblWent', { unit: h }); } } else if (d.gblW == null && d.gblZ == null && !d.gblM && !h.down) {
      if (h.gblC && b.grade === 'clean') { const c = h.gblC, n = Math.max(1, Math.round(u.hpMax * GBL_BACK * c)); h.gblC = 0; fightEmit(F, 'gblBack', { unit: h, by: u, n: c, at: F.t }); se5Due(F, b.L + 0.3, () => { if (u.down || F.over) return; const k = Math.min(n, u.hp - 1); if (k > 0) { fightHurt(F, u, k); F.stats.dealt += k; fightEmit(F, 'gblCutHer', { unit: u, n: k }); } }); }
      else if (h.gblC && b.grade === 'miss') { const n = Math.min(h.hp - 1, Math.round(h.hpMax * GBL_CUT * h.gblC)); h.gblC = 0; if (n > 0) fightHurt(F, h, n); fightEmit(F, 'gblCut', { unit: h, n: Math.max(0, n) }); }
      if (h.gblH && b.grade === 'miss') fightAfflict(F, h, 'burn', { n: 2, by: u });
    }
    if (h.down) return r; if (d.gblG != null) gblLeave(F, h, big); if (d.gblH != null) gblLeave(F, h, big, true); if (d.gblS) gblLeave(F, h, big, true);
    if (d.gblB) { if (b.grade === 'clean') fightEmit(F, 'gblPop', { unit: h }); else if (F.living('hero').length > 1 && fightAfflict(F, h, 'stun', { n: 1, by: u })) { h.gblIn = true; h.gblInT = F.t; fightEmit(F, 'gblIn', { unit: h }); } else { gblLeave(F, h, 2); fightEmit(F, 'gblPop', { unit: h }); } } return r;
  };
  // (for the films: def.gblEl 'cold' or 'hot', def.gblPc how many green ones each of you starts with)
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (def.gblEl) for (const u of F.units) if (gblIs(u)) u.mem.gblEl = def.gblEl; if (def.gblPc) F.units.filter(u => u.side === 'hero').forEach((h, i) => { h.gblC = def.gblPc[i] || 0; }); return F; };
  sfkFights('glassblower', 'The Glassblower', { low: 0.29, x: 474 }); for (const k of ['glassblower', 'glassblowerAct', 'glassblowerLow', 'glassblowerOne']) if (FIGHTS[k]) FIGHTS[k].field = 'towerstair'; if (FIGHTS.glassblowerAct) Object.assign(FIGHTS, { glassblowerLit: Object.assign({}, FIGHTS.glassblowerAct, { bmAt: 1 }), glassblowerCold: Object.assign({}, FIGHTS.glassblowerAct, { gblEl: 'cold' }), glassblowerSet: Object.assign({}, FIGHTS.glassblowerAct, { gblPc: [2, 1, 1] }) });
  SFK_STAT.push((F, u, add) => { if (u.side === 'hero') { if (u.gblH) add('gblH', u.gblH); if (u.gblC) add('gblC', u.gblC); if (u.gblIn) add('gblIn'); } else if (gblIs(u) && !u.down) { if (u.mem.gblEl === 'cold') add('gblElC'); else if (u.mem.gblEl === 'hot') add('gblElH'); } });
  sfkGloss([
    { id: 'gblH', name: 'Hot Glass', icon: 'gblH', short: 'It can\'t be broken yet. A miss next to it burns.', full: 'Glass the Glassblower left next to this fighter. While it\'s orange, a missed block sets them on fire. At the start of her next turn it goes green. Frost or water turns it green right away, and fire keeps it orange for one more turn.' },
    { id: 'gblC', name: 'Cold Glass', icon: 'gblC', short: 'Block clean next to it and it breaks and goes back at her. Miss, and it cuts.', full: 'Glass the Glassblower left next to this fighter, gone green. The next time she attacks them, a clean block breaks it and sends it back at her. A miss breaks it on them instead. Her Tap sets off every piece of it at once.' },
    { id: 'gblIn', name: 'In the Bubble', icon: 'gblIn', short: 'They can\'t act. The next friend to take a turn breaks them out.', full: 'The Glassblower has put a bubble over this fighter. They lose their next turn, unless a friend\'s turn comes first and breaks it. She won\'t attack somebody who is in a bubble while there is anybody else.' },
    { id: 'gblElC', name: 'Cold Pipe', icon: 'gblElC', short: 'The next time she uses Pull, it will be the sword.', full: 'Frost or water has cooled the glass on her pipe. The next time the Glassblower uses Pull it will be cold: one very heavy hit.' },
    { id: 'gblElH', name: 'Hot Pipe', icon: 'gblElH', short: 'The next time she uses Pull, it will be the whip.', full: 'Fire has heated the glass on her pipe. The next time the Glassblower uses Pull it will be hot: three quicker hits.' },
  ]);
}

// (2026-12-24) ONE PIECE OF GLASS gathers. Three breaths down the pipe, each quicker than the last, and every flame in the room goes into it. Then one with everything she's got
const GBL_PUFF = [-1.92, -1.34, -0.86, -0.04];
GATHER.gblWave = { B: 2.4, tint: '#0c0710', dark: 0.5, key: 0.8, cam: { z: 1.36, up: 88, in: 1.06, lean: 0 }, K: [[-2.14, 'blI', 0.2], [-1.92, 'blO', 0.12, 'in'], [-1.76, 'blO', 0], [-1.54, 'blI', 0.18], [-1.34, 'blO', 0.1, 'in'], [-1.22, 'blO', 0], [-1.04, 'blI', 0.14], [-0.86, 'blO', 0.09, 'in'], [-0.76, 'blO', 0], [-0.44, 'gtI', 0.28], [-0.12, 'gtI', 0], [-0.04, 'gtO', 0.07, 'in'], [0.08, 'gtO', 0]] };
