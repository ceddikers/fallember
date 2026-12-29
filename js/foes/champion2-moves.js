'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85): the change from one age to the next, nineteen showing off, and NINETY-ONE. Data and engine only: this runs in Node (tools/check.js).
//
//   chmYounger   a quarter of her health's gone. She starts a cut the way she's been doing them, and it lands thirty years quicker. (Two quarters at once: she does it twice.) Then she finds out who she is now, and cuts again
//   chmShow      nineteen. Two cuts, and then she's home again and it's up in the air. If she catches it, she comes in over the top of you with it. Block everything clean up to then and she's too busy looking at you
//                to catch it. And now and again she just misses. Either way she's open until her next turn (F.chm.open), leaning on it to get her breath back
//   chmNinety    at 15%. A whole life, and it's one cut: Door, nine times, one for every nine years, and she's older every time it lands. The place goes from the dark before morning to the dark after sunset with her

// ---------------------------------------------------------------- younger, in the middle of a swing. Which cut it is, by how old she was
const CHM_TURN = ['door', 'well', 'home'], CHM_THEN = [null, ['well'], ['hay', 'door'], ['needle']], CHM_TSW = 0.3, CHM_FIND = [0, 1.45, 1.15, 1.35], CHM_WORD = ['Ninety-One', 'Sixty', 'Thirty-Five', 'Nineteen'], CHM_YB = [0, 0.3, 0.62];
function chmYoungerPlan(F, a) {
  const u = a.actor, A0 = chmAgeOf(F), A1 = Math.max(A0 + 1, Math.min(3, chmWant(u))), n = A1 - A0, c = chmCtx(F, a, A0), then = CHM_THEN[A1], W = foeWild(F.living('hero'), n + then.length, F.rng), k = jgBeat(F, a, CHM_YB), ag = [[0, A0]], mg = [], turn = [];
  c.mul = 0.9; for (let i = 0; i < n; i++) {
    const A = A0 + i, id = CHM_TURN[A], g = W[i], s = id === 'home' ? -1 : 1, w = CHM_LEAD[id][A] + (i ? 0 : k * [1, 0.8, 0.5, 0][A]); if (!i) chmCome(c, g.x + (id === 'home' ? 58 : CHM_FAR[id][A] + 10), g.y + 2 - u.y); c.to = A + 1; c.slow = CHM_TSW; const T = c.s + w; CHM_CUT[id](c, T, w, g, s);
    ag.push([T - 0.13, A + 1]); mg.push([T - 0.25, T - 0.015, A, A + 1]); turn.push({ T, from: A, to: A + 1, id }); c.to = null; c.slow = null; c.age = A + 1; c.at = 'n'; c.tb = 0;
    // who's this, then
    const N = A + 1, f = c.s + 0.1; if (c.f !== 1) chmFace(c, f + 0.14, 1);
    if (N === 1) { c.K.push([f + 0.3, 'roA1', 0.3], [f + 0.6, 'roB1', 0.26], [f + 0.84, 'roC1', 0.22], [f + 1.05, 'roA1', 0.2]); chmAim(c, f, f + 0.34, 212); c.x += 6; c.P.push([f + 0.34, c.x, c.gy, 'step']); }
    else if (N === 2) { c.K.push([f + 0.22, 'brA2', 0.22], [f + 0.6, 'brB2', 0.34], [f + 0.95, 'brA2', 0.32]); chmAim(c, f, f + 0.24, 62); c.x += 6; c.P.push([f + 0.3, c.x, c.gy, 'step']); }
    else { c.K.push([f + 0.18, 'lkA3', 0.18], [f + 0.44, 'lkB3', 0.14], [f + 0.66, 'lkA3', 0.12], [f + 0.8, 'lkC3', 0.12], [f + 1.1, 'idle3', 0.22]); chmAim(c, f, f + 0.16, 212); c.sw.push([f + 0.8, 'f', { to: f + 1.2, a: 212, n: -2, h: 26 }], [f + 1.2, 'h']); }
    c.s = f + CHM_FIND[N]; c.ang = N === 2 ? 62 : 212;
  }
  c.mul = 0.7; then.forEach((id, i) => { const w = (i ? CHM_NEXT : CHM_LEAD)[id][A1] * (i ? 1 : 0.94), T = c.s + w; CHM_CUT[id](c, T, w, W[n + i], id === 'home' ? undefined : 1); });
  c.name = CHM_WORD[A1]; const end = chmBack(c); chmSet(c, end, { ag, mg }); a.sf.kd.turn = turn; a.sf.age = A1; a.sf.age0 = A0;
}

// ---------------------------------------------------------------- nineteen
const CHM_HOWF = typeof location !== 'undefined' && /[?&]how=(toss|miss)/.test(location.search) ? RegExp.$1 : null;          // (?how=toss or miss, for the films and the tests)
const CHM_SB = [[1, 1, 0.92], [1, 1.3, 0.8], [1.2, 0.94, 1.04]];
const chmCopy = c => Object.assign({}, c, { P: JSON.parse(JSON.stringify(c.P)), K: JSON.parse(JSON.stringify(c.K)), fl: c.fl.slice(), th: JSON.parse(JSON.stringify(c.th)), sa: JSON.parse(JSON.stringify(c.sa)), rl: c.rl.slice(), sw: c.sw.slice(), L: c.L.slice(), cuts: c.cuts.slice() });
// home again, over the top
function chmFlip(c) { const u = c.u, at = c.s + 0.1, t1 = at + clamp(Math.hypot(u.x - c.x, c.gy * 1.4) / 420, 0.4, 0.66); c.P.push([at, c.x, c.gy], [t1, u.x, 0, 'lin', 0, 58]); chmFace(c, at + 0.02, 1); c.K.push([at, 'fA3', 0.1], [at + 0.12, 'fl3', 0.1], [t1 - 0.06, 'fl3', 0], [t1 + 0.04, 'fD3', 0.07, 'out']); chmAim(c, at - 0.08, at + 0.1, 200); c.rl.push([at + 0.04, t1, -1]); c.x = u.x; c.gy = 0; c.s = t1 + 0.06; c.at = 'n'; c.ang = 200; c.tb = 0; return t1; }
function chmShowPlan(F, a) {
  const u = a.actor, M = u.mem, c = chmCtx(F, a, 3), B = jgBeat(F, a, CHM_SB), H = F.living('hero'), n0 = M.chNo || 0; let how = F.chmHow || CHM_HOWF || (F.rng() < [0.2, 0.42, 0.8][Math.min(2, n0)] && M.chHow !== 'miss' ? 'miss' : 'toss'); M.chHow = how; M.chNo = how === 'miss' ? 0 : n0 + 1;
  let ids = CHM_FORCE ? CHM_FORCE.slice(0, 2) : chmPick(F, u, 3).filter(q => q !== 'home' && q !== 'well').slice(0, 2); if (ids.length < 2) ids = ids.concat(['door', 'hay', 'needle'].filter(q => !ids.includes(q))).slice(0, 2); const W = foeWild(H, 4, F.rng), g0 = W[0];
  chmCome(c, g0.x + CHM_FAR[ids[0]][3] + 12, g0.y + 2 - u.y); ids.forEach((id, i) => { const w = (i ? CHM_NEXT : CHM_LEAD)[id][3] * B[i], T = c.s + w; CHM_CUT[id](c, T, w, W[i], 1); }); c.name = ids.map(q => CHM_NAME[q]).join(', ');
  if (how === 'miss') { chmMissAt(c, W[2]); chmSet(c, chmBreathe(c)); a.sf.kd.miss = c.miss; a.sf.chOpen = true; return; }
  // home, up it goes, and a look at you while it's up there
  c.name += ', Well'; const Zt = c.Z, d = chmCopy(c); c.L[c.L.length - 1].def.chTs = true; chmFlip(c); const t0 = c.s + 0.16, t1 = t0 + 0.92; c.K.push([t0 - 0.02, 'tsA3', 0.16], [t0 + 0.06, 'tsB3', 0.07, 'out'], [t0 + 0.34, 'tsC3', 0.22], [t1 - 0.24, 'tsC3', 0], [t1, 'wC3', 0.2]); chmAim(c, c.s - 0.02, t0 - 0.02, 226); c.sw.push([t0, 'f', { to: t1, a: 242, n: -3, h: 118 }], [t1, 'h']); c.ang = 242; c.s = t1; c.at = 'u';
  { const g = W[2], w = 0.62 * B[2] + 0.06, T = t1 + w; chmLeap(c, T, w, g); } const end = chmBack(c); chmSet(c, end);
  // and if she isn't looking: it comes down beside her
  { d.L = d.L.slice(); chmFlip(d); d.K.push([t0 - 0.02, 'tsA3', 0.16], [t0 + 0.06, 'tsB3', 0.07, 'out'], [t0 + 0.34, 'tsC3', 0.22], [t1 - 0.16, 'tsC3', 0], [t1 + 0.06, 'ohA3', 0.16, 'out'], [t1 + 0.36, 'ohA3', 0], [t1 + 0.62, 'ohB3', 0.2], [t1 + 1.1, 'ohB3', 0], [t1 + 1.5, 'op3', 0.34]); chmAim(d, d.s - 0.02, t0 - 0.02, 226); const L = chmLeft(u); d.sw.push([t0, 'f', { to: t1 + 0.16, a: 96, n: -3, h: 118, at: L }], [t1 + 0.16, 'd', ...L]); d.Z = Zt; const q = {}, T = d.Z, K = d.K.filter(k => k[0] > T + 1e-6).sort((x, y) => x[0] - y[0]).map(k => [k[0] - T].concat(k.slice(1))); q.tail = K; q.end = t1 + 1.6 - T; q.sf = { P: d.P, fl: d.fl, th: d.th, sa: d.sa, rl: d.rl, sw: d.sw, chOpen: true, home: { at: q.end - 0.02, dur: 0.02 } }; q.drop = t1 + 0.16; a.sf.alt = q; }
}
const chmLeft = u => [u.x - 21, u.y + 4, 96];
// from where she lives, right over the top of you. The hop's in the path
function chmLeap(c, T, w, g) {
  const sw = CHM_SW[3] + 0.02, X = g.x + CHM_FAR.well[3], gy = g.y + 2 - c.u.y, t0 = c.s + 0.04, up = Math.max(t0 + 0.08, T - sw - 0.34); chmSteps(c.P, t0, up, c.x, c.gy, X + 74, lerp(c.gy, gy, 0.7), 60); c.P.push([T - sw, X + 12, gy, 'lin', 34], [T, X, gy, 'in'], [T + 0.1, X - 4, gy, 'out']); c.K.push([up, 'wC3', 0.06], [T - sw, 'wC3', 0], [T, 'wD3', sw, 'in'], [T + 0.07, 'wE3', 0.07, 'out']); c.sa.push([[T - sw, 242], [T, 372, 'in'], [T + 0.07, 384, 'out']]); c.rl.push([up + 0.02, T - 0.01, 1]); c.x = X - 4; c.gy = gy; c.at = 'l'; c.ang = 24; c.s = T + 0.2; chmHit(c, T, g, 'well', 1, { chW: 1 }); c.cuts.push({ id: 'well', T, g, s: 1, X, sw });
}
// round twice with it, and there's nobody there. It takes her with it
function chmMissAt(c, g) {
  const X = g.x + 104, gy = g.y + 2 - c.u.y, t0 = c.s + 0.02, T = t0 + 0.86; chmSteps(c.P, t0, t0 + 0.3, c.x, c.gy, X + 8, gy, 50); const b = c.tb, from = c.at === 'f' ? -64 + b : c.at === 'b' ? 142 + b : 192; c.th.push([[t0, from], [t0 + 0.3, 200 + (c.at === 'f' ? -360 + b : b)], [T - 0.09, -150 + (c.at === 'f' ? -360 + b : b), 'spin'], [T, -355 + (c.at === 'f' ? -360 + b : b), 'in'], [T + 0.3, -560 + (c.at === 'f' ? -360 + b : b), 'out']]);
  c.K.push([t0 + 0.3, 'dA3', 0.24], [t0 + 0.5, 'dB3', 0.18], [T, 'dC3', 0.1, 'in'], [T + 0.13, 'miA3', 0.13], [T + 0.36, 'miB3', 0.2], [T + 0.52, 'miC3', 0.12, 'in'], [T + 1.0, 'miC3', 0], [T + 1.4, 'miD3', 0.32]); c.P.push([T, X - 4, gy, 'in'], [T + 0.16, X - 22, gy + 2, 'out'], [T + 0.4, X + 16, gy + 4], [T + 0.52, X + 24, gy + 4], [T + 1.0, X + 24, gy + 4]); c.x = X + 24; c.gy = gy + 4; c.s = T + 1.4; c.at = 'n'; c.ang = 118; c.tb = 0; c.Z = c.L[c.L.length - 1].L - c.a.t0; c.miss = { T, x: g.x, y: g.y, X, g, sit: T + 0.52 };
}
// back home the quick way, stick it in the sand, and hang on to it
function chmBreathe(c) { const u = c.u; chmFlip(c); const t = c.s, L = chmLeft(u); c.K.push([t + 0.16, 'op3', 0.2]); chmAim(c, t - 0.02, t + 0.1, 96); c.sw.push([t + 0.12, 'd', ...L]); return t + 0.5 - c.Z; }

// ---------------------------------------------------------------- NINETY-ONE. Years, and the same counted on the dial (0 to 3)
const CHM_NY = [19, 28, 37, 46, 55, 64, 73, 82, 91], CHM_G = CHM_NY.map(y => (y >= 60 ? (91 - y) / 31 : y >= 35 ? 1 + (60 - y) / 25 : 2 + (35 - y) / 16));
const CHM_NT = [[5.2, 5.86, 6.5, 7.22, 8.3, 9.45, 10.65, 11.95, 13.9], [5.2, 5.94, 6.68, 7.32, 8.46, 9.5, 10.9, 12.0, 14.0], [5.3, 5.96, 6.6, 7.42, 8.42, 9.72, 10.72, 12.2, 13.9]], CHM_NS = [1, -1, 1, -1, 1, 1, 1, 1, 1], CHM_NSTR = [0.34, 0.34, 0.36, 0.42, 0.66, 0.5, 0.56, 0.62, 2.1], CHM_ALL = 0.46;
function chmNinetyPlan(F, a) {
  const u = a.actor, H = F.living('hero'), W = foeWild(H, 8, F.rng), Tt = jgBeat(F, a, CHM_NT), c = chmCtx(F, a, 3), R = sfkRow(F), far = Math.min(548, u.x + 50), last = H.find(h => h.kind === 'hero') || H[0], ag = [[0, 3]], mg = [];
  // a long way off, with her back to you. Then round, and down, and one breath
  c.K.push([0.3, 'mA3', 0.26], [1.3, 'mA3', 0], [1.72, 'qA3', 0.34], [2.0, 'qA3', 0], [2.7, 'qB3', 0.6], [3.7, 'qA3', 0.8], [4.5, 'qA3', 0], [4.74, 'qC3', 0.2]); chmFace(c, 0.12, 0); chmAim(c, 0.02, 0.3, 211); chmSteps(c.P, 0.22, 1.3, u.x, 0, far, 6, 27); c.x = far; c.gy = 6; chmFace(c, 1.46, 1); c.ang = 211; chmAim(c, 1.42, 1.72, 188); chmAim(c, 4.5, 4.74, 200); c.s = 4.76; c.at = 'n';
  let dir = 1; for (let i = 0; i < 8; i++) {
    const T = Tt[i], s = CHM_NS[i], all = i === 4, g = all ? null : W[i], P = c.P, sw = [0.09, 0.09, 0.09, 0.1, 0.13, 0.12, 0.13, 0.15][i], o = '_' + Math.max(0, i - 1), n = '_' + i, fr = lerp(98, 74, Math.max(0, i - 2) / 6), X = all ? R.x1 + 104 : g.x + s * fr, gy = all ? R.cy - u.y + 4 : g.y + 2 - u.y, t0 = c.s, ar = Math.max(t0 + 0.05, T - sw - (all ? 0.52 : [0.14, 0.15, 0.15, 0.16, 0, 0.3, 0.34, 0.4][i])), near = Math.abs(X - c.x) > 130;
    // (when she's going past them she goes round them, not through)
    { const x0 = c.x, g0 = c.gy, x1 = X + s * 9, m = Math.max(1, Math.round(Math.hypot(x1 - x0, (gy - g0) * 1.4) / [60, 60, 58, 54, 44, 34, 28, 24][i])), by = near && !all && s < 0 | near && i === 4 ? 16 : 0; P.push([t0, x0, g0]); for (let j = 1; j <= m; j++) { const k = j / m; P.push([lerp(t0, ar, k), lerp(x0, x1, k), lerp(g0, gy, k) + by * Math.sin(Math.PI * k), 'step']); } }
    P.push([T - sw, X + s * 13, gy, 'out'], [T, X, gy, 'in'], [T + 0.1, X - s * 4, gy, 'out']); chmFace(c, lerp(t0, ar, 0.5), s > 0 ? 1 : 0); c.x = X - s * 4; c.gy = gy;
    const Q = dir > 0 ? ['dA', 'dB', 'dC', 'dD'] : ['eA', 'eA', 'eC', 'eD'], z0 = dir > 0 ? 192 : -126, z1 = dir > 0 ? 216 : -134; let from = null; if (c.at === 'f') { from = -64 + c.tb; if (dir > 0) c.tb -= 360; } else if (c.at === 'b') { from = 142 + c.tb; if (dir < 0) c.tb += 360; } const b = c.tb; if (from == null) chmAim(c, t0, ar, 197);
    c.th.push((from != null ? [[t0, from], [ar, z0 + b]] : [[ar, z0 + b]]).concat([[T - sw, z1 + b, 'out'], [T, (dir > 0 ? 5 : 12) + b, 'in'], [T + 0.07, (dir > 0 ? -44 : 84) + b, 'out'], [T + 0.2, (dir > 0 ? -64 : 142) + b, 'out']]));
    if (!i) c.K.push([t0 + 0.08, 'go3', 0.08], [ar - 0.1, 'go3', 0]); else if (i > 4) c.K.push([lerp(t0, ar, 0.3), 'go' + o, 0.2], [lerp(t0, ar, 0.62), 'go' + o, 0]); c.K.push([ar, Q[0] + o, Math.min(0.3, (ar - t0) * 0.5)]); if (T - sw - ar > 0.24) c.K.push([T - sw - 0.17, Q[0] + o, 0]); c.K.push([T - sw, Q[1] + o, 0.14, 'out'], [T, Q[2] + n, sw, 'in'], [T + 0.08, Q[3] + n, 0.08, 'out']); c.at = dir > 0 ? 'f' : 'b'; c.ang = dir > 0 ? 329 : 175; c.s = T + 0.17;
    const df = { wt: all ? 18 : 12, big: true, str: CHM_NSTR[i] * CHM_ALL * (all ? 1.5 : 1), chA: CHM_G[i], chC: i, chI: i, back: s < 0, sfS: s < 0 ? 1 : 0, chD: dir, chL: 0, ch9: i + 1 }; if (all) c.L.push(...rfeAll(F, a, T, df)); else c.L.push(sfkB(a, T, g, df)); c.Z = T; c.cuts.push({ id: 'door', T, g: g || last, s, X, dir, all, sw }); if (i) { ag.push([T - sw * 0.5, CHM_G[i]]); mg.push([T - sw * 1.1, T - 0.01, CHM_G[i - 1], CHM_G[i]]); } dir = -dir;
  }
  // and she's ninety-one, and she walks up to him, and puts the point on him
  { const T = Tt[8], g = last, X = g.x + 92, gy = g.y + 2 - u.y, t0 = c.s + 0.06, t1 = T - 0.86; ag.push([t0 + 0.22, 0]); mg.push([t0 + 0.02, t0 + 0.42, CHM_G[7], 0]); chmSteps(c.P, t0 + 0.2, t1, c.x, c.gy, X + 12, gy, 20); c.P.push([T - 0.62, X + 12, gy], [T, X, gy, 'lin']); c.K.push([t0 + 0.3, 'go_7', 0.24], [t0 + 0.6, 'go0', 0.26], [t1 - 0.04, 'go0', 0], [t1 + 0.24, 'tpA0', 0.28], [T, 'tpB0', 0.6, 'lin'], [T + 1.1, 'tpB0', 0], [T + 1.7, 'st0', 0.5]); c.tb = 0; c.ang = 16; chmAim(c, t0, t0 + 0.3, 16); chmAim(c, t1, t1 + 0.24, 20); chmAim(c, T + 1.1, T + 1.6, 80); c.at = 'n'; c.x = X; c.gy = gy; c.L.push(sfkB(a, T, g, { wt: 20, big: true, str: CHM_NSTR[8] * CHM_ALL, chA: 0, chTo: 0, chC: 8, chI: 8, ch9: 9 })); c.Z = T; c.s = T + 1.7; c.cuts.push({ id: 'last', T, g, s: 1, X }); }
  // the chair's lying up the beach. She gets the point under it, over it comes, and she sits
  { const L = c.K, x1 = u.x + 8, y1 = -54, t0 = c.s, t1 = t0 + clamp(Math.hypot(x1 - c.x, (c.gy - y1) * 1.4) / 190, 0.4, 1.3), tu = t1 + 0.34; chmFace(c, t0 + 0.08, 0); L.push([t0 + 0.14, 'go0', 0.16], [t1 - 0.02, 'go0', 0], [t1 + 0.24, 'cuA0', 0.2], [tu, 'cuA0', 0], [tu + 0.12, 'cuB0', 0.12, 'out'], [tu + 0.44, 'cuB0', 0], [tu + 0.62, 'go0', 0.16], [tu + 1.06, 'st0', 0.2], [tu + 1.46, 'idle0', 0.34]); chmAim(c, t0, t0 + 0.14, 16); chmAim(c, t1, t1 + 0.24, 10); chmAim(c, tu, tu + 0.12, -34); chmAim(c, tu + 0.46, tu + 0.72, 62); chmAim(c, tu + 1.06, tu + 1.4, 8); chmSteps(c.P, t0, t1, c.x, c.gy, x1, y1, 24); chmSteps(c.P, tu + 0.5, tu + 1.06, x1, y1, u.x, 0, 24); chmFace(c, tu + 0.54, 1); c.kd = { m: 'ninety', far, chairUp: tu + 0.04, Tt, last }; chmSet(c, tu + 1.54 - c.Z, { ag, mg, un: [[3.0, 0], [4.4, 1]] }); a.sf.kd.come = null; }
  a.sf.age = 0;
}

Object.assign(MOVES, {
  chmYounger: chmMv('Younger', chmYoungerPlan, 3, Object.assign({ delay: 0.95, camTall: 170 }, CHM_ROW)),
  chmShow: chmMv('Three Cuts', chmShowPlan, 3, Object.assign({ camTall: 170 }, CHM_ROW)),
  chmNinety: chmMv('Ninety-One', chmNinetyPlan, 9, Object.assign({ ult: true, noCounter: true, delay: 1.5, camTall: 170 }, CHM_ROW)),
});

// ---------------------------------------------------------------- what happens as they land
{
  const older = (F, a, g) => { const S = F.chm; if (S.age === g) return; chmPace(a.actor, S.age, g); S.age = g; S.own = false; fightEmit(F, 'chmAge', { unit: a.actor, age: g }); };
  const re0 = fightResolve; fightResolve = function (F, a, b) {
    const his = F.chm && chmIs(a.actor) && b.grade && a.sf; if (his && b.def.chTs && a.sf.alt && !a.done && a.blows.every((q, i) => i > b.i || q.grade === 'clean')) { const Q = a.sf.alt; a.sf.alt = null; sfkCut(a, b, Q.tail, Q.end, Q.sf); a.sf.kd.cuts = a.sf.kd.cuts.slice(0, (b.def.chC || 0) + 1); a.sf.kd.drop = Q.drop; }          // (before the engine settles it: it counts what's left)
    const r = re0.apply(this, arguments); if (his && b.def.chTo != null) { older(F, a, b.def.chTo); if (b.def.ch9 === 9) F.chm.ninety = true; } return r;
  };
  // (whatever happened to the rest of it, she's who she was going to be)
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act; if (F.chm && a && a.sf && chmIs(a.actor)) { if (a.id !== 'chmYounger' && a.id !== 'chmNinety') F.chm.own = true; if (a.sf.ag) older(F, a, a.sf.ag[a.sf.ag.length - 1][1] | 0); if (a.id === 'chmNinety') F.chm.ninety = true; if (a.sf.chOpen && !a.actor.down) { F.chm.open = true; F.chmLeft = chmLeft(a.actor); fightEmit(F, 'chmOpen', { unit: a.actor }); } } return ea0.apply(this, arguments); };
}
