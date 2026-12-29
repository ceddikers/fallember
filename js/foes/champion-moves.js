'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85; 2026-12-26). Her rule, her five cuts and her mind. Data and engine only: this runs in Node (tools/check.js). The change from one age
// to the next and NINETY-ONE are in champion2-moves.js, her body and the sword in champion.js, what you see round them in champion-fx.js. Names of its own start with chm.
//
// The best sword that ever lived. She won four hundred fights, was promised a good one to finish on, and died in bed.
//
// THE RULE: YOUNGER. F.chm = { age: 0..3, ... }. Every quarter of her health takes thirty years off her, and she fights like whoever she is:
//   0  ninety-one    gets up off her chair, makes one cut, and goes and sits down again. A hit of yours that isn't clean she turns aside with two fingers: it does half
//   1  sixty         two cuts, both hands, heavy. She tells you what you're doing wrong (CHM_SAYS, from when you really pressed)
//   2  thirty-five   three cuts, each one starting out of the end of the last
//   3  nineteen      three and more, twice as fast, and showing off. Sometimes she misses, or throws it up and doesn't catch it: then she's wide open (F.chm.open) until her next turn
//  The change waits for her next turn (chmYounger). At 15% she's every age there is, once (chmNinety), and she can't fall before that. After it she's ninety-one again.
//
// THE FIVE CUTS, the same five all the way through. CHM_CUT.id(c, T, w, g, s) writes one of them into a plan so that it lands at T, w after it starts:
//   door    shutting the barn door on a windy night: side on, flat, and it's the hips that do it
//   hay     low and wide, out and back
//   well    up, and up, and let it down
//   needle  the point, in the only gap there is
//   home    she's walking away. She isn't: back over her shoulder
//  c is the plan being written: K poses, P where she goes, fl which way she faces, th and sa what the sword does (lists of tracks, flat and upright), L the blows. c.at and c.ang: where the sword was left.
const CHM_YEARS = [91, 60, 35, 19], CHM_AT = [0.75, 0.5, 0.25], CHM_R = { low: 0.15, half: 0.5, open: 1.5, miss: 0.3 }, CHM_FIVE = ['door', 'hay', 'well', 'needle', 'home'], CHM_NAME = { door: 'Door', hay: 'Hay', well: 'Well', needle: 'Needle', home: 'Home' };
const chmIs = u => !!u && u.kind === 'champion', chmOf = F => F.units.find(chmIs) || null, chmAgeOf = F => (F.chm ? F.chm.age : 0), chmWant = u => { const k = u.hp / u.hpMax; return k > CHM_AT[0] ? 0 : k > CHM_AT[1] ? 1 : k > CHM_AT[2] ? 2 : 3; };
// how long each of them takes her, at each age. LEAD: from standing there, NEXT: out of the end of the one before. HAY: out, and back. SW: the swing itself. FAR: how far in front of them she stands
const CHM_LEAD = { door: [1.6, 1.2, 0.9, 0.65], hay: [1.4, 1.2, 0.8, 0.6], well: [2.0, 1.7, 1.3, 1.1], needle: [1.0, 0.9, 0.6, 0.5], home: [1.8, 1.4, 1.1, 0.8] }, CHM_NEXT = { door: [1.3, 0.9, 0.62, 0.5], hay: [1.2, 0.9, 0.62, 0.5], well: [1.7, 1.25, 0.95, 0.84], needle: [0.9, 0.8, 0.58, 0.5], home: [1.6, 1.2, 0.84, 0.7] };
const CHM_HAY = [0.9, 0.7, 0.5, 0.38], CHM_SW = [0.15, 0.12, 0.085, 0.075], CHM_FAR = { door: [72, 92, 93, 96], hay: [74, 94, 95, 98], well: [72, 93, 94, 97], needle: [86, 106, 107, 110], home: [64, 78, 79, 82] };
const CHM_STR = { door: [1.3, 0.92, 0.64, 0.54], hay: [0.66, 0.48, 0.34, 0.28], well: [1.7, 1.2, 0.84, 0.7], needle: [1.15, 0.82, 0.58, 0.24], home: [1.4, 1.0, 0.7, 0.58] }, CHM_V = [205, 225, 540, 500], CHM_ST = [24, 44, 58, 60], CHM_IDA = [8, 87, 34, 212], CHM_GOA = [16, 212, 170, 206];

// ---------------------------------------------------------------- writing a plan
// (c.to: she's this old by the time it lands. c.slow: how long the swing itself takes, if it isn't what her age says)
const chmCtx = (F, a, age) => { const u = a.actor, left = F.chmLeft; F.chmLeft = null; return { F, a, u, age, P: [[0, u.x, 0]], K: [], fl: [[0, 1]], th: [], sa: [], rl: [], sw: left ? [[0, 'd', ...left], [0.16, 'h']] : [[0, 'h']], L: [], cuts: [], x: u.x, gy: 0, s: 0, f: 1, at: 'n', ang: CHM_IDA[age], Z: 0, tb: 0 }; };
// from the way the sword's pointing to another, over the top and never through the ground
const chmUp = d => (((d - 90) % 360) + 360) % 360 + 90, chmAim = (c, t0, t1, deg, e) => { if (t1 > t0 + 0.02) c.sa.push([[t0, chmUp(c.ang)], [t1, chmUp(deg), e || null]]); c.ang = deg; };
const chmSteps = (P, t0, t1, x0, g0, x1, g1, st) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, (g1 - g0) * 1.4) / st)); P.push([t0, x0, g0]); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
const chmFace = (c, t, f) => { if (c.f !== f) { c.fl.push([t, f]); c.f = f; } };
// up, and over there. X, gy: where she'll stand
function chmCome(c, X, gy) {
  const A = c.age, t0 = c.s + [0.42, 0.16, 0.08, 0.08][A], d = Math.hypot(X - c.x, (gy - c.gy) * 1.4), t1 = t0 + clamp(d / CHM_V[A], 0.24, 1.25); if (A === 0) c.K.push([c.s + 0.12, 'idle0', 0], [c.s + 0.4, 'st0', 0.28]); c.K.push([t0 + (A ? 0.08 : 0.16), 'go' + A, A ? 0.1 : 0.18], [t1 - 0.02, 'go' + A, 0]);
  chmAim(c, c.s + 0.1, t0 + 0.12, CHM_GOA[A]); chmSteps(c.P, t0, t1, c.x, c.gy, X, gy, CHM_ST[A]); c.x = X; c.gy = gy; c.s = t1; c.in = [t0, t1];
}
const chmHit = (c, T, g, id, s, o) => { const A = c.age, i = c.L.length, heavy = id === 'well'; c.L.push(sfkB(c.a, T, g, Object.assign({ wt: heavy ? 15 : id === 'needle' ? 9 : 12, big: true, str: CHM_STR[id][A] * (c.mul || 1), chA: c.to == null ? A : c.to, chTo: c.to, chC: c.cuts.length, chI: i, back: s < 0, sfS: s < 0 ? 1 : 0 }, o))); c.Z = T; };
// to where she'll cut from, while she's winding up. Gives back when she's there. (X: where she is as it lands)
function chmTo(c, T, w, X, gy, s, pre) {
  const A = c.age, sw = c.slow || CHM_SW[A], far = Math.hypot(X + s * 9 - c.x, (gy - c.gy) * 1.4), t0 = Math.max(c.s + 0.01, T - w), ar = Math.max(t0 + 0.04, Math.min(T - sw - 0.13, t0 + Math.max(w * 0.42, Math.min(far / 620, w - sw - 0.17)))); if (far > 7) chmSteps(c.P, t0, ar, c.x, c.gy, X + s * 9, gy, Math.max(30, CHM_ST[A])); else c.P.push([t0, c.x, c.gy], [ar, X + s * 9, gy]);
  c.P.push([T - sw, X + s * (pre || 13), gy, 'out'], [T, X, gy, 'in'], [T + 0.1, X - s * 4, gy, 'out']); chmFace(c, lerp(t0, ar, 0.5), s > 0 ? 1 : 0); c.x = X - s * 4; c.gy = gy; return ar;
}
// it goes round her flat. low: by the ankles. dir: 1 from behind her, past you and away; -1 back the way it came
function chmSwing(c, T, w, g, s, low, dir, id, o = {}) {
  const A = c.age, N = c.to == null ? A : c.to, sw = c.slow || CHM_SW[A], X = g.x + s * CHM_FAR[id][N], ar = o.stay ? T - Math.max(sw + 0.1, w * 0.5) : chmTo(c, T, w, X, g.y + 2 - c.u.y, s), t0 = Math.max(c.s, T - w), Q = low ? (dir > 0 ? ['hA', 'hB', 'hC', 'hD'] : ['hE', 'hE', 'hF', 'hG']) : dir > 0 ? ['dA', 'dB', 'dC', 'dD'] : ['eA', 'eA', 'eC', 'eD'];
  if (o.stay) { c.P.push([T - sw, c.x + s * 4, c.gy, 'out'], [T, c.x, c.gy, 'in']); } const z0 = dir > 0 ? 192 : -126, z1 = dir > 0 ? 216 : -134; let from = null; if (c.at === 'f') { from = -64 + c.tb; if (dir > 0) c.tb -= 360; } else if (c.at === 'b') { from = 142 + c.tb; if (dir < 0) c.tb += 360; }
  if (from == null) chmAim(c, t0, ar, dir > 0 ? 197 : 220); const b = c.tb, hi = [[T - sw, z1 + b, 'out'], [T, (dir > 0 ? 5 : 12) + b, 'in'], [T + 0.07, (dir > 0 ? -44 : 84) + b, 'out'], [T + 0.2, (dir > 0 ? -64 : 142) + b, 'out']]; c.th.push((from != null ? [[t0, from], [ar, z0 + b]] : [[ar, z0 + b]]).concat(T - sw - ar > 0.24 ? [[T - sw - 0.17, z0 + b]] : [], hi));
  c.K.push([ar, Q[0] + A, Math.min(ar - t0, 0.5)]); if (T - sw - ar > 0.24) c.K.push([T - sw - 0.17, Q[0] + A, 0]); c.K.push([T - sw, Q[1] + A, 0.15, 'out'], [T, Q[2] + N, sw, 'in'], [T + 0.08, Q[3] + N, 0.08, 'out']); c.at = dir > 0 ? 'f' : 'b'; c.ang = dir > 0 ? 329 : 175; c.s = T + 0.16; chmHit(c, T, g, id, s, Object.assign({ chD: dir, chL: low ? 1 : 0 }, o.def)); if (!o.more) c.cuts.push({ id, T, g, s, X, dir, low, sw });
}
const CHM_NDA = [9, 13, 15, 15];          // the needle: how far down she points it, so that it's you it goes into and not the air over you
const CHM_CUT = {
  door(c, T, w, g, s = 1, o = {}) { chmSwing(c, T, w, g, s, false, o.dir || (c.at === 'f' ? -1 : 1), 'door', o); },
  hay(c, T, w, g, s = 1, o = {}) { const d = c.at === 'f' ? -1 : 1, n = CHM_HAY[c.age]; chmSwing(c, T, w, g, s, true, d, 'hay', { more: true }); chmSwing(c, T + n, n, g, s, true, -d, 'hay', { stay: true, more: true }); c.cuts.push({ id: 'hay', T, T2: T + n, g, s, X: c.x, dir: d, low: true }); },
  well(c, T, w, g, s = 1) {
    const A = c.age, N = c.to == null ? A : c.to, sw = (c.slow || CHM_SW[A]) + 0.02, X = g.x + s * CHM_FAR.well[N], gy = g.y + 2 - c.u.y, t0 = Math.max(c.s, T - w), from = c.at, ar = chmTo(c, T, w, X, gy, s, 9), up = T - sw - Math.min(0.42, w * 0.3), hop = A === 3; let t1 = t0;
    if (from === 'n') { t1 = t0 + (ar - t0) * 0.55; c.K.push([t1, 'wA' + A, Math.min(0.4, t1 - t0)]); chmAim(c, t0, t1, 52); } const m = lerp(t1, up, 0.5); c.K.push([m, 'wB' + A, Math.min(0.26, m - t1), 'out'], [up, 'wB' + A, 0], [up + Math.min(0.2, (T - sw - up) * 0.7), 'wC' + A, Math.min(0.18, (T - sw - up) * 0.6), 'out'], [T - sw, 'wC' + A, 0], [T, 'wD' + N, sw, 'in'], [T + 0.07, 'wE' + N, 0.07, 'out']);
    chmAim(c, t1, m, 282); chmAim(c, up, up + Math.min(0.2, (T - sw - up) * 0.7), 242); c.sa.push([[T - sw, 242], [T, 372, 'in'], [T + 0.07, 384, 'out']]); if (hop) { for (const p of c.P) if (Math.abs(p[0] - (T - sw)) < 1e-6) { p[4] = 34; p[1] = X + s * 12; } c.P.splice(c.P.length - 3, 0, [up + 0.02, X + s * 12, gy, null, 0]); c.rl.push([up + 0.04, T - 0.01, 1]); }
    c.at = 'l'; c.ang = 24; c.s = T + 0.2; chmHit(c, T, g, 'well', s, { chW: 1 }); c.cuts.push({ id: 'well', T, g, s, X, sw });
  },
  needle(c, T, w, g, s = 1) {
    const A = c.age, sw = CHM_SW[A] * 0.9, X = g.x + s * CHM_FAR.needle[A], t0 = Math.max(c.s, T - w), ar = chmTo(c, T, w, X, g.y + 2 - c.u.y, s, 30), n = A === 3 ? 3 : 1, gap = 0.3; chmAim(c, t0, ar, CHM_NDA[A]); c.K.push([ar, 'nA' + A, Math.min(ar - t0, 0.4)]); if (T - sw - ar > 0.22) c.K.push([T - sw - 0.16, 'nA' + A, 0]); c.K.push([T - sw, 'nB' + A, 0.14, 'out'], [T, 'nC' + A, sw, 'in'], [T + 0.05, 'nC' + A, 0]);
    chmHit(c, T, g, 'needle', s, { chN: 0 }); for (let i = 1; i < n; i++) { const Q = T + i * gap; c.K.push([Q - 0.075, 'nB' + A, 0.09, 'out'], [Q, 'nC' + A, 0.07, 'in'], [Q + 0.05, 'nC' + A, 0]); c.P.push([Q - 0.075, X + s * 20, c.gy, 'out'], [Q, X, c.gy, 'in']); chmHit(c, Q, g, 'needle', s, { chN: i, wt: 6 }); } const Z = T + (n - 1) * gap; c.K.push([Z + 0.22, 'nD' + A, 0.16, 'out']); c.P.push([Z + 0.22, X + s * 6, c.gy, 'out']); c.x = X + s * 6; c.at = 'l'; c.ang = CHM_NDA[A]; c.s = Z + 0.22; c.cuts.push({ id: 'needle', T, n, gap, g, s, X });
  },
  // s: which side of them she ends up. 1: she comes right up, turns her back and walks off the way she came; -1: she goes straight past, and never looks round
  home(c, T, w, g, s = c.age > 1 ? -1 : 1) {
    const A = c.age, N = c.to == null ? A : c.to, sw = (c.slow || CHM_SW[A]) + 0.03, X = g.x + s * CHM_FAR.home[N], gy = g.y + 3 - c.u.y, t0 = Math.max(c.s, T - w), lift = T - sw - 0.05; let on = t0 + 0.12;
    if (s > 0) { const near = g.x + 34, t1 = t0 + Math.min(0.5, w * 0.26), tt = t1 + 0.12; if (Math.hypot(near - c.x, gy - c.gy) > 5) chmSteps(c.P, t0, t1, c.x, c.gy, near, gy, CHM_ST[A]); c.K.push([t1, 'mL' + A, Math.min(0.24, t1 - t0)], [tt, 'mT' + A, 0.11], [tt + 0.12, 'mA' + A, 0.12]); chmFace(c, tt, 0); on = tt + 0.12; chmAim(c, t0, t1, 270); c.ang = 270; chmAim(c, tt, on, 211); chmSteps(c.P, tt + 0.06, T + 0.06, near, gy, X + 5, gy, CHM_ST[A] * 0.86); c.x = X + 5; }
    else { on = t0 + Math.min(0.16, w * 0.3); c.K.push([on, 'mA' + A, on - t0]); chmFace(c, t0 + 0.02, 1); chmAim(c, t0, on, 211); chmSteps(c.P, t0, T, c.x, c.gy + 0, X, gy, CHM_ST[A] * 0.9); const m = c.P.length; for (let i = m - 3; i < m - 1; i++) if (c.P[i] && Math.abs(c.P[i][1] - g.x) < 40) c.P[i][2] += (g.y - c.u.y - c.P[i][2] > 0 ? -12 : 12); c.x = X; }
    c.K.push([lift - 0.14, 'mA' + A, 0], [lift, 'mB' + A, 0.13, 'out'], [T, 'mC' + N, sw + 0.05, 'in'], [T + 0.1, 'mD' + N, 0.1, 'out'], [T + 0.36, 'mA' + N, 0.24]); c.sa.push([[lift - 0.14, 211], [lift, 288, 'out'], [T, 142, 'in'], [T + 0.09, 84, 'out'], [T + 0.36, -149, 'soft']]); c.gy = gy; c.at = 'n'; c.ang = 211; c.s = T + 0.36; chmHit(c, T, g, 'home', s > 0 ? 1 : -1, { chO: 1, ranged: false }); c.cuts.push({ id: 'home', T, g, s, X, sw });
  },
};
// and back to where she lives. T: the last blow. Gives back how long after it she's done
function chmBack(c, o = {}) {
  const A = c.age, u = c.u, T = c.Z, last = c.cuts.length ? c.cuts[c.cuts.length - 1].id : '', at = Math.max(c.s, T + [0.66, 0.56, 0.4, 0.36][A] + (o.wait || 0)), d = Math.hypot(u.x - c.x, c.gy * 1.4), L = c.K; c.P.push([at, c.x, c.gy]);
  if (A === 3 && !o.walk) { const t1 = at + clamp(d / 400, 0.42, 0.72); c.P.push([t1, u.x, 0, 'lin', 0, 58]); chmFace(c, at + 0.02, 1); L.push([at, 'fA3', 0.12], [at + 0.12, 'fl3', 0.1], [t1 - 0.06, 'fl3', 0], [t1 + 0.04, 'fD3', 0.07, 'out'], [t1 + 0.3, 'idle3', 0.24]); chmAim(c, at - 0.1, at + 0.1, 200); chmAim(c, t1, t1 + 0.24, 212); c.rl.push([at + 0.04, t1, -1]); return t1 + 0.34 - T; }
  const v = [150, 190, 480, 300][A], t1 = at + clamp(d / v, 0.3, 1.5), sit = A === 0 && !o.stand; if (last !== 'home' || c.f) { chmFace(c, at + 0.06, 0); } L.push([at + 0.14, 'go' + A, 0.16], [t1 - 0.02, 'go' + A, 0]); chmAim(c, at - 0.06, at + 0.14, CHM_GOA[A]); if (A === 2) { c.P.push([t1, u.x, 0, 'step', 0, 0, c.x < 260 ? -52 : 0]); } else chmSteps(c.P, at, t1, c.x, c.gy, u.x, 0, CHM_ST[A]);
  chmFace(c, t1 + 0.04, 1); if (sit) { L.push([t1 + 0.16, 'st0', 0.14], [t1 + 0.56, 'idle0', 0.34]); chmAim(c, t1, t1 + 0.16, 80); chmAim(c, t1 + 0.16, t1 + 0.5, 8); return t1 + 0.62 - T; } L.push([t1 + 0.24, 'idle' + A, 0.22]); chmAim(c, t1, t1 + 0.22, CHM_IDA[A]); return t1 + 0.3 - T;
}
// the whole of it. end: how long after the last blow she's done
function chmSet(c, end, o = {}) {
  const { F, a } = c, Z = c.Z, K = c.K.slice().sort((p, q) => p[0] - q[0]), lead = K.filter(k => k[0] <= Z + 1e-6), tail = K.filter(k => k[0] > Z + 1e-6).map(k => [k[0] - Z].concat(k.slice(1))), sf = Object.assign({ P: c.P, fl: c.fl, past: true, home: { at: end - 0.02, dur: 0.02 }, th: c.th, sa: c.sa, rl: c.rl, sw: c.sw, age: c.age, kd: Object.assign({ m: 'cuts', cuts: c.cuts, come: c.in }, c.kd) }, o);
  if (c.L.length) sfkSet(F, a, lead, c.L, sf); else { a.sf = sf; sf.K = lead; jgLead(a, lead); } a.move = Object.assign({}, a.move, { tail, end }, c.name ? { name: c.name } : {});
}

// ---------------------------------------------------------------- one cut. She gets up, she makes it, she goes and sits down
const CHM_BT = { chmDoor: [0, 0.3, 0.75], chmHay: [0, 0.35], chmWell: [0, 0.5], chmNeedle: [0, 0.35, 0.8], chmHome: [0, 0.45] }, CHM_ONE = { chmDoor: 'door', chmHay: 'hay', chmWell: 'well', chmNeedle: 'needle', chmHome: 'home' };
function chmOnePlan(F, a) {
  const id = CHM_ONE[a.id], age = chmAgeOf(F), c = chmCtx(F, a, age), g = sfkOne(a), w = CHM_LEAD[id][age] + jgBeat(F, a, CHM_BT[a.id]) * [1, 0.7, 0.5, 0.4][age], far = CHM_FAR[id][age]; chmCome(c, g.x + (id === 'home' ? 58 : far + 10), g.y + 2 - a.actor.y); CHM_CUT[id](c, c.s + w, w, g); chmSet(c, chmBack(c));
}
// ---------------------------------------------------------------- one after another. from sixty on. CHM_FORCE: which ones, for the films and the tests
let CHM_FORCE = typeof location !== 'undefined' && /[?&]cuts=([a-z,]+)/.test(location.search) ? RegExp.$1.split(',') : null; const chmForce = L => { CHM_FORCE = L; };          // (?cuts=door,well on tools/playroad.html and film.html)
// n of them, never the same one twice, and home last or not at all (she ends up behind you)
function chmPick(F, u, n) { if (CHM_FORCE) return CHM_FORCE.slice(); const M = u.mem, L = CHM_FIVE.filter(q => q !== M.chLast), O = []; while (O.length < n) { const Q = L.filter(q => !O.includes(q) && (q !== 'home' || O.length === n - 1)), q = Q[Math.floor(F.rng() * Q.length)]; O.push(q); } M.chLast = O[0]; return O; }
const CHM_PACE = [[1, 1, 1, 1], [1, 1.32, 0.92, 1], [1.18, 0.94, 1.3, 1], [0.94, 1.12, 1, 1.24]];
function chmStringPlan(F, a) {
  const age = chmAgeOf(F), u = a.actor, c = chmCtx(F, a, age), n = age < 2 ? 2 : 3, ids = chmPick(F, u, n), W = foeWild(F.living('hero'), ids.length, F.rng), k = jgBeat(F, a, CHM_PACE); c.name = ids.map(q => CHM_NAME[q]).join(', '); const g0 = W[0], first = ids[0];
  chmCome(c, g0.x + (first === 'home' && age < 2 ? 58 : CHM_FAR[first][age] + 12), g0.y + 2 - u.y); let T = c.s; ids.forEach((id, i) => { const w = (i ? CHM_NEXT : CHM_LEAD)[id][age] * k[i % 4]; T = c.s + w; const g = W[i], s = id === 'home' ? undefined : 1; CHM_CUT[id](c, T, w, g, s); });
  chmSet(c, chmBack(c));
}

// ---------------------------------------------------------------- her moves
const CHM_1 = [{ at: 2, input: 'guard', wt: 12, str: 1, big: true, keys: [] }], chmBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, CHM_1[0], { at: 1.4 + i * 0.4 })), CHM_ROW = { spread: 'row', mix: true, wild: true };
const chmMv = (name, prep, n, o) => Object.assign({ name, who: 'champion', ranged: true, delay: 1.05, camTall: 130, prep, lead: [], blows: n > 1 ? chmBare(n) : CHM_1, tail: [], end: 1.6 }, o);
Object.assign(MOVES, {
  chmDoor: chmMv('Door', chmOnePlan, 1, { delay: 0.9 }), chmHay: chmMv('Hay', chmOnePlan, 2), chmWell: chmMv('Well', chmOnePlan, 1, { delay: 1.15, camTall: 170 }), chmNeedle: chmMv('Needle', chmOnePlan, 1), chmHome: chmMv('Home', chmOnePlan, 1),
  chmTwo: chmMv('Two Cuts', chmStringPlan, 2, Object.assign({ camTall: 170 }, CHM_ROW)), chmThree: chmMv('Three Cuts', chmStringPlan, 3, Object.assign({ camTall: 170 }, CHM_ROW)),
});

// ---------------------------------------------------------------- her mind
// (S.own: she's had a turn of her own at this age. However hard you hit her, nobody misses an age)
function chmAi(F, u) {
  const S = F.chm; if (!S) return sfkSay(u, 'chmDoor'); if (!S.ninety && S.own && chmWant(u) > S.age && MOVES.chmYounger) return sfkSay(u, 'chmYounger'); if (!S.ninety && S.own && S.age === 3 && u.hp / u.hpMax <= CHM_R.low && MOVES.chmNinety) return sfkSay(u, 'chmNinety'); if (S.age === 0) { if (!u.mem.n) return sfkSay(u, 'chmDoor'); return sfkPick(F, u, [['chmDoor', 1], ['chmHay', 1], ['chmWell', 0.9], ['chmNeedle', 1], ['chmHome', 1.1]]); }
  return sfkSay(u, S.age === 1 ? 'chmTwo' : S.age === 2 || !MOVES.chmShow ? 'chmThree' : 'chmShow');
}
KITS.champion = { name: 'The Champion', art: 'champion', boss: true, hp: 62000, halfBar: 4, stats: { str: 116, mag: 60, def: 34, res: 34, spd: 32, eva: 0 }, stagger: 150, weak: [], resist: [], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], pickY: 56, hvNo: true, sfkNo: true, pulNo: true, trNo: true, trFav: 'turn', moves: ['chmDoor', 'chmHay', 'chmWell', 'chmNeedle', 'chmHome', 'chmTwo', 'chmThree', 'chmShow', 'chmYounger', 'chmNinety'], ai: chmAi };

// ---------------------------------------------------------------- the rule, wired in
// the younger she is, the sooner it's her turn again (a share of what she's got, so whatever else slows her down stays on her)
const CHM_SPD = [32, 37, 42, 46], chmPace = (u, was, is) => { u.spd = Math.round(u.spd * CHM_SPD[is] / CHM_SPD[was] * 100) / 100; };
// did they get it clean? (a spell that's charged up with keys and lands by itself: most of the keys)
const chmClean = (a, b) => { if (!b) return true; if (b.input !== 'auto') return b.grade === 'clean'; const P = fightPresses(a).filter(q => q.grade); return !P.length || P.filter(q => q.grade === 'clean').length * 2 >= P.length; };
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), u = chmOf(F); if (!u) return F; F.chm = { age: def.chmAge || 0, ninety: !!def.chmOver, open: false, chair: def.chmAge ? 1 : 0, first: true, own: !!def.chmAge }; if (def.chmAge) chmPace(u, 0, def.chmAge); if (def.chmHp) u.hp = Math.max(1, Math.round(u.hpMax * def.chmHp)); return F;
  };
  // whose blow it is, while it's being worked out
  const re0 = fightResolve; fightResolve = function (F, a, b) { if (!F.chm) return re0.apply(this, arguments); const was = F.chmB; F.chmB = a.actor.side === 'hero' ? { a, b } : null; const r = re0.apply(this, arguments); F.chmB = was; return r; };
  // she can't fall before she's shown you all of it
  const fh0 = fightHurt; fightHurt = function (F, u) { if (F.chm && chmIs(u)) u.minHp = F.chm.ninety || !MOVES.chmNinety ? 0 : 1; return fh0.apply(this, arguments); };
  // open until her next turn
  const fs0 = fightStart; fightStart = function (F, actor) { if (F.chm && chmIs(actor)) F.chm.open = false; return fs0.apply(this, arguments); };
}
// (the tools read these files in the order of the alphabet, and what this needs comes later)
(f => { if (typeof sfkFights === 'function') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); })(() => {
  RFE_KINDS.add('champion');
  SFK_DMG.push((F, u) => { if (!F.chm || !chmIs(u) || u.broken) return 1; if (F.chm.open) return CHM_R.open; const Q = F.chmB; if (F.chm.age === 0 && Q && !chmClean(Q.a, Q.b)) { if (F.chm.tT !== F.t) { F.chm.tT = F.t; fightEmit(F, 'chmTurn', { unit: u, from: Q.a.actor }); } return CHM_R.half; } return 1; });
  SFK_STAT.push((F, u, add) => { if (!F.chm || !chmIs(u) || u.down) return; add('chm' + CHM_YEARS[F.chm.age]); if (F.chm.open) add('chmOpen'); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!F.chm || !chmIs(t) || !m) return 0; const c = m.cost || 0; return F.chm.open ? 5 + 5 * c + (m.ult ? 24 : 0) : 0; });
  sfkGloss([
    { id: 'chm91', name: 'Ninety-One', icon: 'chm91', short: "A hit that isn't clean does half damage. She turns it aside.", full: "She's ninety-one, and she turns aside any hit of yours that isn't clean, so it does half damage. Every quarter of her health takes thirty years off her." },
    { id: 'chm60', name: 'Sixty', icon: 'chm60', short: 'She cuts twice, and hard.', full: "She's sixty. She cuts twice, with both hands, and hits hard. Every quarter of her health takes thirty years off her." },
    { id: 'chm35', name: 'Thirty-Five', icon: 'chm35', short: 'She cuts three times, one straight after another.', full: "She's thirty-five, and the best there's ever been. She cuts three times, one straight after another." },
    { id: 'chm19', name: 'Nineteen', icon: 'chm19', short: 'Fast, and showing off. When she slips, hit her.', full: "She's nineteen, twice as fast, and showing off. Block all of her cuts clean, or wait for her to miss, and she's open until her next turn." },
    { id: 'chmOpen', name: 'Wide Open', icon: 'chmOpen', short: 'She slipped. She takes half as much again.', full: 'She was showing off and it went wrong. She takes 50% more damage until her next turn.' },
  ]);
});

// ---------------------------------------------------------------- fights to look at her in
{
  const E = () => [{ kind: 'champion', x: 498, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }], base = { name: 'The Champion', field: 'lastbeach', act: 2, area: 6, prints: true, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }] }, put = (n, o) => { FIGHTS[n + 'One'] = Object.assign({}, base, { enemies: E() }, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + 'One'], two, []) : FIGHTS[n + 'One']; FIGHTS[n + 'Act'] = FIGHTS[n]; };
  put('champion', {}); put('championSixty', { chmAge: 1, chmHp: 0.74 }); put('championBest', { chmAge: 2, chmHp: 0.49 }); put('championYoung', { chmAge: 3, chmHp: 0.24 }); put('championLow', { chmAge: 3, chmHp: 0.14 }); put('championOver', { chmAge: 0, chmHp: 0.14, chmOver: true });
}
