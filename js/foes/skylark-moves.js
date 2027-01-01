'use strict';
// THE SKYLARK (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with lrk.
//
// A lancer with wings on her helmet. There's a slot in the head of her spear, and when it goes through the air it sings.
//
// HER RULE: SHE GOES UP, AND SO DOES THE SONG. u.lkUp: how high she is, 0 to 3.
//  - after every move she's one step higher. A tenth more for every step, on every hit in the fight: hers, and yours as well;
//  - the higher she is the less a blade gets to her (LRK_AL). Arrows and spells don't mind;
//  - from the top she comes down, and then she's on the ground with no song and has to start again;
//  - break her and she drops.
//
//   lrkTrill   Trill             all round one of you, like a hummingbird, in the rhythm of the song                              5, light
//   lrkStoop   Stoop             she stops up there and picks somebody. The higher she is the longer she waits                     1 heavy
//   lrkLow     Low Pass          along the tops of the grass, and round in a loop, and again. The bigger the loop the later it is  3, wild
//   lrkSun     OUT OF THE SUN    (from the top) till you can't see her. First her notes come down. Then she does                   4, wild, and 1 on everybody
//   lrkAgain   Up Again          (from the ground) over the top of you on the spear, and up off the other side                     2
const lrkIs = u => !!u && u.kind === 'skylark', lrkIt = F => F && F.units.find(lrkIs), LRK_LOW = 0.6;
// how high her feet are at each step, how much nearer she is to you, and how much of a blade gets to her
const LRK_H = [0, 20, 40, 60], LRK_IN = [0, 10, 40, 100], LRK_AL = [0, 0.95, 0.85, 0.7];
const LRK_BT = {
  // before the first, and from each to the next: five notes
  lrkTrill: [[0.04, 0.34, 0.34, 0.34, 0.62], [0.3, 0.54, 0.28, 0.28, 0.54], [0.12, 0.28, 0.6, 0.28, 0.54]],
  // how long she hangs there
  lrkStoop: [0.3, 0.72, 1.2],
  // before the first, and how long each loop takes
  lrkLow: [[0.05, 0.74, 1.12], [0.3, 1.12, 0.74], [0.1, 0.94, 0.94]],
  // before the first of her notes, between them, and how long there's nothing after them
  lrkSun: [[0, 0.5, 0.5, 0.86, 0.1], [0.3, 0.86, 0.44, 0.44, 0.5], [0.1, 0.44, 0.8, 0.44, 0.9]],
  // before she runs, and how long she's over you
  lrkAgain: [[0.1, 0.62], [0.42, 0.52], [0, 0.84]],
};

// ================================================================ HOW SHE HOLDS HERSELF
// All of it's counted from her hips, as if she were standing up: x the way she's facing, y down. Then all of it's turned by ro: 0 upright, 90 flat out, 135 on her way down. fo 1: she lies along the way she's going instead
//   hx hy hips, off her own place on the ground. cx cy cl chest and its lean. tw: which shoulder's in front (-1 the far one, 1 the near one)
//   ax ay the far ankle, bx by the near one, ta tb which way those feet point (90 straight down the shin)
//   rx ry the near hand, sa which way the spear points from it, gr how much of it's in front of that hand. two: the far hand's on it as well, lo that far along. Or it's at lx ly
//   tip how her head's turned. eye: 0 calm 1 hard 2 shut 3 wide. wo how far open her wings are, wa which way they are (degrees, off where they sit), be how much air's under her coat
const LRK_L = { ua: 17.2, fa: 17, th: 24.4, ca: 24.4, all: 152, head: 48 }, LRK_PO = {};
{
  const B = { fl: 1, lean: 0, drop: 0, jy: 0, hid: 0, roll: 0, piv: 50, hx: 0, hy: -51, ro: 0, fo: 0, cx: 1, cy: -24.5, cl: 2, tw: -1, ax: 8, ay: 47, bx: -8, by: 47, ta: 0, tb: 0, rx: 15, ry: -20, sa: -82, gr: 88, two: 0, lo: -20, lx: 4, ly: -6, er: 1, el: 1, tip: 0, eye: 0, wo: 1, wa: 0, be: 0.3 };
  const W = (n, o, b) => (LRK_PO[n] = Object.assign({}, b ? LRK_PO[b] : B, o));
  // ---- up there: hanging off her own wings, and the spear singing
  W('idle', { hx: -2, hy: -52, ro: 5, cl: -4, ax: 5, ay: 45, bx: -8, by: 41, ta: 58, tb: 70, rx: 16, ry: -22, sa: -80, two: 0, lx: -13, ly: -9, el: -1, tip: -6 });
  W('idl2', { ro: 8, ax: 9, ay: 42, bx: -5, by: 45, ta: 48, tb: 62, ry: -25, sa: -76, lx: -14, ly: -13, tip: -10 }, 'idle');
  W('guard', { ro: -8, cl: 4, ax: 11, ay: 37, bx: -4, by: 43, ta: 40, tb: 60, tw: 1, rx: 17, ry: -23, sa: -34, gr: 62, two: 1, lo: -24, tip: 4, eye: 1, wa: 16 }, 'idle');
  W('hurt', { ro: -26, cl: -14, ax: 14, ay: 38, bx: 4, by: 44, ta: 30, tb: 40, rx: 12, ry: -10, sa: -20, lx: -16, ly: -22, tip: 12, eye: 2, wo: 0.7, wa: -34, be: 0.8 }, 'idle');
  // ---- on the ground
  W('gnd', { hx: -1, hy: -50.5, ro: 0, cx: 0, cy: -24.5, cl: -1, ax: 10, ay: 46.5, bx: -8, by: 46.5, rx: 17, ry: -16, sa: -90, gr: 87, lx: -9, ly: -4, el: -1, tip: -2, eye: 1, wo: 0.12, wa: -30, be: 0.15 });
  W('gn2', { hx: -3, cl: -3, rx: 15, ry: -14, sa: -87, tip: -14 }, 'gnd'); W('gGd', { hx: -5, hy: -44, cx: 0, cl: 12, ax: 19, ay: 40, bx: -15, by: 40, tw: 1, rx: 13, ry: -24, sa: 8, gr: 74, two: 1, lo: -30, tip: -6, wo: 0.3 }, 'gnd');
  W('gHu', { hx: -7, hy: -48, cl: -20, cx: -4, ax: 18, ay: 44, bx: -11, by: 44, rx: 12, ry: -10, sa: -58, gr: 92, lx: 12, ly: -14, el: 1, tip: 14, eye: 2, wo: 0.4, wa: -50 }, 'gnd');
  // she's down: on one knee, holding on to it
  W('daze', { hx: -7, hy: -25, cx: 5, cy: -20, cl: 34, ax: 24, ay: 21, bx: -16, by: 21, tb: 66, rx: 22, ry: -24, sa: -88, gr: 104, two: 1, lo: -15, tip: 26, eye: 2, wo: 0.16, wa: -70, be: 0.05 }, 'gnd');
  // ---- in the air. fwd: along the way she's going. bk: away from you, still looking. up: straight up. sp: both wings out, stopping
  W('fly', { hy: -52, ro: 84, fo: 1, cx: 3, cy: -25, cl: 4, tw: 1, ax: -2, ay: 47, bx: 5, by: 33, ta: 82, tb: 80, rx: 11, ry: -57, sa: -90, gr: 91, two: 1, lo: -19, eye: 1, wo: 0.86, wa: -6, be: 1 });
  W('dive', { ro: 135, fo: 0, ax: -2, ay: 48, bx: -5, by: 25, tb: 92, wo: 0.9, wa: 0 }, 'fly'); W('fold', { wo: 0.6, wa: -26 }, 'dive');
  W('bk', { ro: -22, cl: 8, tw: 1, ax: 17, ay: 38, bx: 5, by: 44, ta: 34, tb: 44, rx: 17, ry: -28, sa: -20, gr: 70, two: 1, lo: -22, tip: 4, eye: 1, wo: 1, wa: 26, be: 0.8 }, 'idle');
  W('up', { ro: 8, fo: 0, cx: 1, cl: 0, ax: 1, ay: 48, bx: -5, by: 44, ta: 82, tb: 86, rx: 12, ry: -52, sa: -92, gr: 91, two: 1, lo: -20, tw: 1, tip: -14, wo: 0.9, wa: -14, be: 0.9 }, 'fly');
  W('sp', { ro: 16, cl: -6, ax: 8, ay: 40, bx: -10, by: 38, ta: 40, tb: 66, rx: 18, ry: -30, sa: -66, two: 0, lx: -18, ly: -28, tip: -8, eye: 0, wo: 1, wa: 24, be: 0.7 }, 'idle');
  W('dip', { ro: 22, cl: 14, ax: 14, ay: 30, bx: 0, by: 33, ta: 40, tb: 60, rx: 14, ry: -14, sa: -70, two: 1, lo: -20, tip: 2, eye: 2, wo: 0.8, wa: -44, be: 0.2 }, 'idle');
  // ---- with the point. ro which way she's lying, th which way it goes (degrees, down's more), k: 0 drawn back, 1 all the way out
  const RD = Math.PI / 180, L = (n, ro, th, o) => { for (const [s, k] of [['a', 0.1], ['b', 1]]) { const sa = th - ro, c = Math.cos(sa * RD), z = Math.sin(sa * RD), d = 8 + 23 * k, sx = 8, sy = -31; W(n + s, Object.assign({ hy: -52, ro, cx: 2, cl: 4 + 8 * k, tw: 1, ax: k ? -3 : 7, ay: k ? 46 : 38, bx: k ? 3 : 12, by: k ? 38 : 24, ta: 74, tb: 80, rx: sx + c * d, ry: sy + z * d, sa, gr: 62, two: 1, lo: -24, tip: th - ro > -40 ? 6 : 0, eye: 1, wo: k ? 0.94 : 1, wa: k ? -20 : 18, be: 0.7 }, o)); } };
  L('t0', 58, 16); L('t1', 104, 56); L('t2', 40, -14, { ax: 4, ay: 40, bx: 12, by: 30 }); L('t3', 74, 34); L('t4', 98, 46, { gr: 74 });
  // ---- low over the grass
  W('low', { ro: 98, fo: 0, cl: 6, ax: -4, ay: 48, bx: 3, by: 44, ta: 84, tb: 86, wo: 0.7, wa: -20 }, 'fly');
  // ---- over the top of you on the spear. The end of it's in the ground in front of her
  W('rA', { hx: 2, hy: -46, ro: 0, cx: 7, cy: -23, cl: 20, tw: 1, ax: 22, ay: 36, bx: -20, by: 34, ta: -10, tb: 60, rx: 13, ry: -26, sa: 176, gr: 74, two: 1, lo: 26, el: 1, tip: -8, eye: 1, wo: 0.14, wa: -40, be: 0.9 }, 'gnd'); W('rB', { hy: -48, ax: -10, ay: 42, bx: 14, by: 30, ta: 40, tb: 20 }, 'rA');
  W('v0', { hx: -2, hy: -44, ro: -6, cl: 4, ax: 16, ay: 40, bx: -16, by: 40, tb: 40, rx: 20, ry: -28, sa: -128, gr: 60, lo: -22 }, 'rA'); W('v1', { hx: 0, hy: -40, ro: -58, cl: 22, cx: 5, ax: 14, ay: 38, bx: 22, by: 30, ta: 6, tb: 6, rx: 24, ry: -22, sa: -36, gr: 73, two: 1, lo: -22, tip: 10, wo: 0.5, wa: 10 }, 'rA');
  W('v2', { hy: -52, ro: 26, cx: 4, cl: 20, ax: 6, ay: 40, bx: 14, by: 24, ta: 60, tb: 70, rx: 16, ry: -44, sa: -140, gr: 58, wo: 0.9, wa: 20 }, 'v1');
  // ---- all of her, and the spear in the hill
  W('slam', { hx: 3, hy: -23, ro: 0, cx: 8, cy: -20, cl: 32, tw: 1, ax: 26, ay: 19, bx: -20, by: 19, tb: 70, rx: 30, ry: -22, sa: 118, gr: 96, two: 1, lo: -30, er: 1, el: 1, tip: 14, eye: 2, wo: 1, wa: 26, be: 1 }, 'gnd');
  W('kne', { hx: 3, hy: -25, ro: 0, cx: 6, cy: -21, cl: 22, ax: 26, ay: 21, bx: -16, by: 21, tb: 68, rx: 27, ry: -26, sa: 100, gr: 97, two: 1, lo: -22, tip: 24, eye: 2, wo: 0.3, wa: -50, be: 0.05 }, 'gnd');
  W('lis', { hx: 0, hy: -48, ro: 0, cx: 2, cl: 2, ax: 14, ay: 44, bx: -9, by: 44, rx: 26, ry: -12, sa: 98, gr: 105, two: 0, lx: -7, ly: -3, el: -1, tip: -20, eye: 0, wo: 0.16, wa: -30, be: 0.15 }, 'gnd');
  W('ju', { hx: 0, hy: -50, ro: 6, cl: 6, ax: 8, ay: 34, bx: -8, by: 38, ta: 40, tb: 60, rx: 17, ry: -22, sa: -76, two: 0, lx: -12, ly: -12, tip: 2, eye: 1, wo: 0.7, wa: 10, be: 0.7 }, 'gnd');
  // ---- on the way in: she's in the grass, with her knees up, and then she isn't. On the way out: sitting
  W('nest', { hx: 0, hy: -20, ro: 10, cx: 4, cy: -21, cl: 26, ax: 16, ay: 14, bx: 6, by: 15, rx: 17, ry: -12, sa: -84, gr: 96, two: 1, lo: -14, tip: 22, eye: 2, wo: 0.1, wa: -60, be: 0 }, 'gnd');
  W('sit', { hx: -4, hy: -11, ro: -6, cx: 0, cy: -23, cl: 4, ax: 25, ay: 6, bx: 23, by: 6, ta: -24, tb: -20, rx: 19, ry: -7, er: -1, sa: -99, gr: 124, two: 0, lx: 14, ly: -4, el: 1, tip: -16, eye: 0, wo: 0.08, wa: -46, be: 0.05 }, 'gnd');
}
// a point of her, and the end of the spear: from her own place on the ground, facing right
const lrkAt = (p, x, y, ro = p.ro) => { const a = ro * D2R, c = Math.cos(a), s = Math.sin(a); return { x: p.hx + x * c - y * s, y: p.hy + x * s + y * c }; };
const lrkTip = (p, ro = p.ro, back = 0) => { const h = lrkAt(p, p.rx, p.ry, ro), a = (p.sa + ro) * D2R; return { x: h.x + Math.cos(a) * (p.gr - back), y: h.y + Math.sin(a) * (p.gr - back), a: p.sa + ro }; };
// where she has to be for the point to be in g: [x, down the stage, how high]. f: 1 facing left. in: how far past the middle of them it goes. at: how high up them
function lrkOn(a, g, n, f = 1, o = {}) { const P = LRK_PO[n], ro = o.ro == null ? P.ro : o.ro, t = lrkTip(P, ro), d = o.in == null ? 7 : o.in, c = Math.cos(t.a * D2R), s = Math.sin(t.a * D2R), gy = g.y - a.actor.y + (o.gy == null ? 4 : o.gy), fl = f ? -1 : 1; return [g.x + fl * (c * d - t.x), gy, t.y - s * d + (o.at || 26) + (o.gy == null ? 4 : o.gy)]; }

// ================================================================ WHAT SHE DOES
const lrkB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
const lrkNext = u => (u.hp < u.hpMax * LRK_LOW ? (u.lkUp ? 3 : 2) : Math.min(3, (u.lkUp || 0) + 1));
const lrkX = (u, k) => u.lkX0 - LRK_IN[k];
// po: a pose, by then, and how long it takes. go: she's there by then (x, down the stage, how high). face: 1 the way of the party
function lrkBegin(F, a, m) {
  const u = a.actor; if (u.lkX0 == null) u.lkX0 = u.x; if (u.lkUp == null) u.lkUp = 1; const k = u.lkUp, n = m === 'sun' ? 0 : lrkNext(u), S = { m, k, n, H0: LRK_H[k], H1: LRK_H[n], end: lrkX(u, n), P: [[0, u.x, 0, 'lin', LRK_H[k]]], K: [[0.01, k ? 'idle' : 'gnd', 0]], fl: [[0, 1]] };
  S.po = (t, n1, d = 0, e) => { S.K.push(e ? [t, n1, d, e] : [t, n1, d]); return S; }; S.go = (t, x, gy, up, e = 'io', hop = 0, bow = 0) => { S.P.push([t, x, gy, e, up, hop, bow]); return S; }; S.stay = t => { const p = S.P[S.P.length - 1]; S.P.push([t, p[1], p[2], 'lin', p[4] || 0]); return S; }; S.face = (t, d) => { S.fl.push([t, d]); return S; };
  // (that last place goes with whoever hit i's for: tgrAim in tiger-moves.js is the same)
  S.by = (i, fx = 1, fy = 1) => { const p = S.P[S.P.length - 1]; p[7] = i; p[8] = fx; p[9] = fy; return S; };
  return S;
}
function lrkAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
function lrkSet(F, a, S, blows, o) { const T = blows.map(b => b.L - a.t0); sfkSet(F, a, S.K, blows, Object.assign({ m: S.m, k: S.k, n: S.n, H0: S.H0, H1: S.H1, P: S.P, fl: S.fl, past: true, W: S.W, g: S.W && S.W[0], T, end: S.end, home: { at: 99, dur: 0.1 } }, S.x, o)); }
// back up, one step higher, from wherever she is at t. She's looking at you all the way
function lrkRise(S, t, d = 0.8) { const p = S.P[S.P.length - 1]; S.po(t + 0.16, 'bk', 0.15).po(t + d * 0.72, 'bk').po(t + d, 'sp', 0.22).po(t + d + 0.34, 'idle', 0.3); S.go(t + d, S.end, 0, S.H1, 'out', 10, p[2] ? -6 : 0); return t + d + 0.34; }
// somebody's gone down before their turn came: whoever gets it now, that's where she goes
function lrkAim(a) { const S = a.sf; if (!S || !S.W) return; for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i], g = S.W[i]; if (!b || !b.tgt || !g || b.tgt === g) continue; const dx = b.tgt.x - g.x, dy = b.tgt.y - g.y; for (const p of S.P) if (p[7] === i) { p[1] += dx * p[8]; p[2] += dy * p[9]; } S.W = S.W.slice(); S.W[i] = b.tgt; } }

// TRILL. Five notes, all round somebody. She only goes over to their other side where the song waits for her. For each rhythm: the pose, and which side of them she's on (1 hers)
const LRK_TR = [[[['t0', 1], ['t4', 1], ['t1', 1], ['t3', 1], ['t4', 0]], [['t2', 1], ['t0', 1], ['t3', 1], ['t1', 1], ['t0', 0]]], [[['t0', 1], ['t3', 0], ['t1', 0], ['t4', 0], ['t4', 1]], [['t1', 1], ['t2', 0], ['t0', 0], ['t3', 0], ['t1', 1]]], [[['t2', 1], ['t0', 1], ['t4', 0], ['t1', 0], ['t3', 1]], [['t1', 1], ['t3', 1], ['t2', 0], ['t0', 0], ['t4', 1]]]];
function lrkTrillPlan(F, a) {
  const S = lrkBegin(F, a, 'trill'), u = a.actor, g = sfkOne(a), B = jgBeat(F, a, LRK_BT.lrkTrill), O = LRK_TR[Math.max(0, LRK_BT.lrkTrill.indexOf(B))][F.rng() < 0.5 ? 0 : 1], s0 = 0.34 + B[0], T = [s0 + 0.46]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  S.po(0.26, 'dip', 0.22).po(s0, 'dip').po(s0 + 0.14, 'fly', 0.13); S.go(0.26, u.x + 6, 0, S.H0 - 5).stay(s0); const at = [];
  O.forEach(([n, f], i) => {
    const X = lrkOn(a, g, n + 'b', f), c = Math.cos(lrkTip(LRK_PO[n + 'b']).a * D2R) * (f ? 1 : -1), z = Math.sin(lrkTip(LRK_PO[n + 'b']).a * D2R), t = T[i], pf = i ? O[i - 1][1] : 1, t1 = t - 0.1, t0 = i ? T[i - 1] + 0.07 : s0, over = f !== pf;
    if (over) S.face((t0 + t1) / 2, f); S.po(t1, n + 'a', Math.min(0.16, t1 - t0)).po(t - 0.065, n + 'a').po(t, n + 'b', 0.06, 'in').po(t + 0.05, n + 'b'); S.go(t1, X[0] + c * 20, X[1], X[2] - z * -20, i ? 'io' : 'out', over ? 34 : i ? 7 : 12, 0).go(t - 0.05, X[0] + c * 22, X[1], X[2] + z * 22, 'lin').go(t, X[0], X[1], X[2], 'in').go(t + 0.07, X[0] + c * 3, X[1], X[2] + z * 3, 'lin'); at.push([n, f]);
  });
  S.W = T.map(() => g); S.x = { at, s0 }; const z = lrkRise(S, T[4] + 0.12, 0.84); lrkSet(F, a, S, T.map((t, i) => lrkB(a, t, g, { str: [0.3, 0.3, 0.3, 0.3, 0.46][i], wt: [5, 5, 5, 5, 9][i], big: i === 4, lkM: 'trill', lkI: i }))); lrkAfter(a, z - T[4] + 0.1);
}
// STOOP. hg: she's up there with the point on somebody. dr: she drops. an: how steeply
function lrkStoopPlan(F, a) {
  const S = lrkBegin(F, a, 'stoop'), u = a.actor, g = sfkOne(a), hi = Math.max(0, S.k - 1), an = 43 + 5 * hi, ro = an + 90, w = jgBeat(F, a, LRK_BT.lrkStoop) + 0.26 * hi, X = lrkOn(a, g, 'fold', 1, { ro, in: 9 }), D = 98 + 9 * hi, c = Math.cos(an * D2R), z = Math.sin(an * D2R), hx = X[0] + c * D, hu = X[2] + z * D, hg = 0.72, dr = hg + w, T = dr + 0.24, P = 'st' + hi;
  S.po(0.3, 'up', 0.26).po(0.42, 'up').po(hg, P + 'a', 0.26).po(dr - 0.02, P + 'a').po(dr + 0.1, P + 'b', 0.1).po(T - 0.03, P + 'b').po(T + 0.08, P + 'b'); S.go(0.44, lerp(u.x, hx, 0.6), X[1] * 0.5, hu - 42, 'io').go(hg, hx, X[1], hu, 'io').go(dr, hx + c * 5, X[1], hu + z * 5, 'io').by(0).go(T, X[0], X[1], X[2], 'in').by(0).go(T + 0.09, X[0] - c * 5, X[1], X[2] - z * 5, 'out').by(0);
  // through it, low, up on the other side, and back over your heads
  S.po(T + 0.24, 'fly', 0.15).po(T + 0.86, 'fly').po(T + 1.12, 'sp', 0.24).po(T + 1.5, 'idle', 0.34); S.go(T + 0.26, g.x + 26, X[1] + 2, 16, 'in').go(T + 0.44, g.x - 62, X[1] * 0.8, 40, 'lin').go(T + 0.6, g.x - 92, X[1] * 0.5, 96, 'lin').go(T + 0.72, g.x - 66, 0, 138, 'lin').face(T + 0.66, 0).go(T + 1.1, S.end - 16, 0, S.H1 + 26, 'out').face(T + 1.12, 1).go(T + 1.42, S.end, 0, S.H1, 'io');
  S.W = [g]; S.x = { hg, dr, an }; lrkSet(F, a, S, [lrkB(a, T, g, { str: 1.72, wt: 19, lkM: 'stoop', lkI: 0, lkA: an })]); lrkAfter(a, 1.6);
}
for (let i = 0; i < 3; i++) { const ro = 133 + 5 * i; LRK_PO['st' + i + 'a'] = Object.assign({}, LRK_PO.dive, { ro, wo: 1, wa: 10, bx: 2, by: 30, be: 0.6 }); LRK_PO['st' + i + 'b'] = Object.assign({}, LRK_PO.fold, { ro }); }
// LOW PASS. L: each loop: { t0, t1, x, up, r }, r how big. After the last one she goes through and out the other side
const LRK_V = 580;
function lrkLowPlan(F, a) {
  const S = lrkBegin(F, a, 'low'), u = a.actor, B = jgBeat(F, a, LRK_BT.lrkLow), W = jgWho(F, a, 3), s0 = 0.4 + B[0], X = W.map(g => lrkOn(a, g, 'low', 1, { at: 25 })), T = [s0 + 0.62]; for (let i = 1; i < 3; i++) T.push(T[i - 1] + B[i]);
  S.po(0.34, 'sp', 0.3).po(s0, 'sp').po(s0 + 0.2, 'fly', 0.18).po(T[0] - 0.14, 'low', 0.16); S.go(0.36, u.x + 34, 0, S.H0 + 26).stay(s0).go(T[0] - 0.16, X[0][0] + LRK_V * 0.16, X[0][1], X[0][2] + 3, 'in', -14).by(0).go(T[0], X[0][0], X[0][1], X[0][2], 'lin').by(0); const L = [];
  for (let i = 1; i < 3; i++) {
    // up, over on her back, and down again behind where she started
    const t0 = T[i - 1] + 0.07, t1 = T[i] - 0.13, d = t1 - t0, r = clamp((d * LRK_V * 1.12 - 40) / TAU, 34, 84), A = X[i - 1], Z = X[i], x0 = A[0] - 0.07 * LRK_V, x1 = Z[0] + 0.13 * LRK_V, n = 14; S.go(t0, x0, A[1], A[2] + 2, 'lin').by(i - 1); S.po(T[i - 1] + 0.05, 'low').po(t0 + 0.08, 'fly', 0.08);
    for (let j = 1; j <= n; j++) { const e = j / n, q = e * TAU, k = smooth(e); S.go(t0 + d * e, lerp(x0, x1, k) - Math.sin(q) * r, lerp(A[1], Z[1], k), lerp(A[2], Z[2], k) + 2 + (1 - Math.cos(q)) * r, 'lin').by(i, k, k); }
    S.po(t1 - 0.06, 'fly').po(t1 + 0.06, 'low', 0.12).go(T[i], Z[0], Z[1], Z[2], 'lin').by(i); L.push({ t0, t1, r, x: (x0 + x1) / 2 });
  }
  const z = T[2], G = X[2]; S.po(z + 0.24, 'low').po(z + 0.4, 'fly', 0.14).po(z + 1.0, 'fly').po(z + 1.26, 'sp', 0.24).po(z + 1.62, 'idle', 0.34); S.go(z + 0.3, G[0] - LRK_V * 0.3, G[1], G[2] + 2, 'lin').by(2).go(z + 0.44, 76, G[1] * 0.6, 24, 'lin').go(z + 0.6, 26, 0, 84, 'lin').go(z + 0.74, 48, 0, 134, 'lin').face(z + 0.68, 0).go(z + 1.22, S.end - 18, 0, S.H1 + 28, 'out').face(z + 1.24, 1).go(z + 1.54, S.end, 0, S.H1, 'io');
  S.W = W; S.x = { s0, L }; lrkSet(F, a, S, T.map((t, i) => lrkB(a, t, W[i], { str: [0.6, 0.6, 0.74][i], wt: [9, 9, 12][i], lkM: 'low', lkI: i }))); lrkAfter(a, 1.72);
}
// UP AGAIN. pl: the end of the spear goes in the ground. T[0]: both feet. ov: she's over your head. T[1]: from behind, and it starts to sing
function lrkAgainPlan(F, a) {
  const S = lrkBegin(F, a, 'again'), u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, 4), B = jgBeat(F, a, LRK_BT.lrkAgain), s0 = 0.24 + B[0], px = g.x + 122, n = 4, run = Math.max(0.42, (u.x - px) / 430), pl = s0 + run, T0 = pl + 0.3, T1 = T0 + B[1], Q = lrkOn(a, g, 't3b', 0), c = Math.cos(34 * D2R), z = Math.sin(34 * D2R);
  S.po(0.2, 'gGd', 0.18).po(s0, 'gGd'); for (let i = 1; i <= n; i++) S.po(s0 + run * i / n - 0.02, i & 1 ? 'rA' : 'rB', run / n * 0.94); S.po(pl + 0.05, 'v0', 0.07).po(T0, 'v1', 0.2, 'in').po(T0 + 0.05, 'v1').po(T0 + 0.24, 'v2', 0.18).po(T1 - 0.1, 't3a', Math.min(0.22, T1 - T0 - 0.36)).po(T1 - 0.06, 't3a').po(T1, 't3b', 0.06, 'in').po(T1 + 0.07, 't3b');
  S.stay(s0).go(pl, px, gy, 0, 'lin').go(T0, g.x + 41, gy, 7, 'lin', 6).go(T0 + 0.05, g.x + 40, gy, 8, 'lin').go(T0 + 0.22, g.x + 4, gy, 70, 'out').face(T0 + 0.24, 0).go(T1 - 0.1, Q[0] - c * 20, gy, Q[2] + z * 20, 'io', 14).go(T1 - 0.05, Q[0] - c * 22, gy, Q[2] + z * 22, 'lin').go(T1, Q[0], gy, Q[2], 'in').go(T1 + 0.09, Q[0] - c * 3, gy, Q[2] + z * 3, 'lin');
  // and straight up, over the top of everybody
  S.po(T1 + 0.24, 'up', 0.15).po(T1 + 0.62, 'up').po(T1 + 0.76, 'fly', 0.12).po(T1 + 1.0, 'fly').po(T1 + 1.2, 'sp', 0.2).po(T1 + 1.54, 'idle', 0.32); S.go(T1 + 0.62, Q[0] + 14, gy * 0.4, S.H1 + 84, 'io').go(T1 + 1.14, S.end - 12, 0, S.H1 + 18, 'io', 6).face(T1 + 1.16, 1).go(T1 + 1.44, S.end, 0, S.H1, 'io');
  S.W = [g, g]; S.x = { s0, pl, px, gy, ov: [T0 + 0.08, T1 - 0.1] }; lrkSet(F, a, S, [lrkB(a, T0, g, { str: 0.74, wt: 12, lkM: 'again', lkI: 0 }), lrkB(a, T1, g, { str: 0.96, wt: 13, lkM: 'again', lkI: 1 })]); lrkAfter(a, 1.62);
}
// OUT OF THE SUN. All in seconds from the start of it:
//   go: she's off. dt: a dot, and then not even that. br: as bright as it gets. T[0..3]: her notes. sp: a speck. wi: it's got wings. dv: straight down. TF: there. qu: how long there's nothing at all. lk: a real one
//   cx cy: the place she's coming to, up: when she gets off her knee
const LRK_SUN = [470, 34];
function lrkSunPlan(F, a) {
  const S = lrkBegin(F, a, 'sun'), u = a.actor, B = jgBeat(F, a, LRK_BT.lrkSun), W = jgWho(F, a, 4), R = sfkRow(F), go = 0.62, dt = 1.5, br = 2.7, T = [3.36 + B[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + B[i]);
  const sp = T[3] + 0.5 + B[4], wi = sp + 0.7, dv = wi + 1.16, TF = dv + 0.3, cx = R.x1 + 34, cy = R.cy - u.y + 4, X = cx + 34, qu = TF + 1.36, lk = TF + 1.7, up = TF + 2.1;
  S.po(0.3, 'dip', 0.26).po(go, 'dip').po(go + 0.12, 'up', 0.1).po(dt, 'up').po(dt + 0.02, 'hid', 0).po(dv + 0.02, 'hid').po(dv + 0.03, 'dvS', 0).po(TF - 0.05, 'dvS').po(TF, 'slam', 0.05, 'in').po(TF + 0.4, 'slam').po(TF + 0.86, 'kne', 0.4).po(lk + 0.2, 'kne').po(up + 0.2, 'lis', 0.42).po(up + 0.86, 'lis').po(up + 1.02, 'gGd', 0.14).po(up + 1.14, 'ju', 0.1).po(up + 1.5, 'ju').po(up + 1.62, 'gGd', 0.1).po(up + 1.98, 'gnd', 0.32);
  S.go(0.34, u.x, 0, S.H0 - 9).stay(go).go(dt, u.x + 18, 0, 420, 'in').stay(dt + 0.02).go(dt + 0.05, X, cy, 420, 'lin').stay(dv + 0.02);
  // (the last of it's drawn by its effects until dv. Then it's her)
  const P = LRK_PO.dvS, t = lrkTip(P), an = P.ro - 90, c = Math.cos(an * D2R), z = Math.sin(an * D2R), x1 = cx + t.x - 6, u1 = t.y + 2; S.go(dv + 0.03, x1 + c * 250, cy, u1 + z * 250, 'lin').go(TF - 0.05, x1, cy, u1, 'in').go(TF, X, cy, 0, 'in').stay(up + 1.02).go(up + 1.58, S.end, 0, 0, 'io', 46).stay(up + 2);
  S.W = W; S.x = { fin: true, go, dt, br, sp, wi, dv, TF, qu, lk, up, cx, cy, X, an, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, x1, u1 };
  lrkSet(F, a, S, T.map((q, i) => lrkB(a, q, W[i], { str: 0.4, wt: 8, lkM: 'sun', lkI: i })).concat(rfeAll(F, a, TF, { str: 1.0, wt: 22, lkM: 'sun', lkI: 4 })), { T: T.concat([TF]) }); lrkAfter(a, up - TF + 2.1);
}
LRK_PO.hid = Object.assign({}, LRK_PO.up, { hid: 1 }); LRK_PO.dvS = Object.assign({}, LRK_PO.dive, { ro: 144, wo: 0.8, wa: -14 });

const lrkM = (name, plan, o) => Object.assign({ name, who: 'skylark', ranged: true, delay: 1, camTall: 112, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), LRK_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  lrkTrill: lrkM('Trill', lrkTrillPlan), lrkStoop: lrkM('Stoop', lrkStoopPlan), lrkLow: lrkM('Low Pass', lrkLowPlan, LRK_ROW), lrkAgain: lrkM('Up Again', lrkAgainPlan),
  lrkSun: lrkM('OUT OF THE SUN', lrkSunPlan, Object.assign({ delay: 1.2 }, LRK_ROW)),
});
// (whose fight it is now: what a blade does to her goes by how high she is)
let lrkF = null; const lrkSong = F => { const u = lrkIt(F); return u && !u.down && !u.broken ? u.lkUp || 0 : 0; };
KITS.skylark = { name: 'The Skylark', art: 'skylark', hp: 1700, stats: { str: 74, mag: 30, def: 14, res: 16, spd: 48, eva: 4 }, stagger: 48, weak: ['storm'], resist: ['wind'], pickY: 78, aloftStag: true, get aloft() { const u = lrkF && lrkIt(lrkF); return u && !u.down ? LRK_AL[u.lkUp || 0] : 0; },
  moves: ['lrkTrill', 'lrkStoop', 'lrkLow', 'lrkSun', 'lrkAgain'],
  ai: (F, u) => { const n = F.living('hero').length; if (u.lkUp >= 3) return sfkSay(u, 'lrkSun'); if (!u.lkUp) return sfkSay(u, 'lrkAgain'); return sfkPick(F, u, [['lrkTrill', 1], ['lrkStoop', 1], ['lrkLow', n > 1 ? 1.15 : 0.75]]); } };

// ---------------------------------------------------------------- how high she is. u.x is where she hangs, so whoever goes for her goes there
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (lrkIs(u)) { lrkF = F; u.lkX0 = u.x; u.lkUp = F.rng() < 0.5 ? 1 : 2; u.x = lrkX(u, u.lkUp); u.lkT = -99; } return F; };
  // she's not up there any more
  const drop = (F, u) => { if (!u.lkUp) return; const k = u.lkUp; u.lkUp = 0; u.lkT = F.t; fightEmit(F, 'lrkDrop', { unit: u, from: k }); };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments), u = lrkIt(F); if (!u) return r; lrkF = F;
    if (type === 'actEnd' && o && o.act && o.act.actor === u && o.act.sf && o.act.sf.n != null && !u.down) { const S = o.act.sf, was = u.lkUp; u.lkUp = u.broken ? 0 : S.n; u.x = u.broken ? u.x : S.end; if (u.lkUp !== was) fightEmit(F, 'lrkStep', { unit: u, n: u.lkUp, was }); }
    else if (u.broken && u.lkUp && !(F.act && F.act.actor === u && !F.act.done)) drop(F, u);
    return r;
  };
  // the song. It's in the damage itself, so what the menu says and what comes up over somebody are both right
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { const k = lrkF && from && to && from.side !== to.side && (lrkF.units.includes(from) || lrkF.units.includes(to)) ? 1 + 0.1 * lrkSong(lrkF) : 1; return fd0(from, to, d, m, mul * k, K); };
  const fr0 = fightResolve; fightResolve = function (F, a) { const r = fr0.apply(this, arguments); if (a && lrkIs(a.actor) && a.sf && a.sf.T && !a.done) lrkAim(a); return r; };
}
{ const load = () => {
  RFE_KINDS.add('skylark'); sfkFights('skylark', 'The Skylark', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['skylark' + e]) FIGHTS['skylark' + e] = Object.assign({}, FIGHTS['skylark' + e], { field: 'dunes' });
  SFK_STAT.push((F, u, add) => { const n = lrkSong(F); if (lrkIs(u) && n) add('lrkSong', n); });
  SFK_AUTO.push((F, u, id, m, t) => (lrkIs(t) && !t.lkUp ? 3 : 0));
  sfkGloss([{ id: 'lrkSong', name: 'Her Song', icon: 'lrkSong', short: 'Every hit in the fight does more, on both sides.', full: 'While she sings, every hit in the fight does 10% more for each step she has climbed, on both sides. After each move she goes one step higher, or two below 60% HP, up to 3, and swords reach her less. From the top she comes down. Filling her stagger bar makes her fall.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
