'use strict';
// THE RING DANCER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with rgd.
//
// Two hoops of blade, both taller than she is, and she's never quite holding either of them.
//
// HER RULE: THE PATTERN. It's cut into the hill, all round everybody, in four parts (u.rgP: 0 not there, 1 there with a gap in it, 2 done).
//  - she's done two or three of them before you got here. After every move of hers a hoop goes and does the next one;
//  - block the last hit of a move clean and the hoop jumps: that part's got a gap, it doesn't count, and she has to go over it again;
//  - all four, and it joins up. That's her next move, and then she starts again from nothing.
//
//   rgdRoll    Rolling           through you in the hoop, round in a curve, and through you again. The bigger the curve the longer it is       2
//   rgdBoth    Both              off they go by themselves, right out of sight. And both of them come back                                   3, wild
//   rgdCoin    Like a Coin       a hoop spins on its edge and comes to rest. Its foot comes round to you every time, lower and quicker        5, light, each sooner than the last
//   rgdIn      Inside            both of them whirling round her, up, and down on somebody                                                    1 heavy
//   rgdBig     JOINED UP         (all four parts) round the rim both ways till it meets. Lines of it stand up. Then the middle does           4, wild, and 1 on everybody
const rgdIs = u => !!u && u.kind === 'ringdancer', rgdIt = F => F && F.units.find(rgdIs);
// how big a hoop is, how far off the middle of it its edge gets to you when it's rolling, and how much a step up the stage counts for on the ground
const RGD_RAD = 68, RGD_EDGE = 53, RGD_DEEP = 2.6;
// the pattern: its middle (on the stage), how wide, how deep. The parts of it, in the order she does them: right, far, near, left. Degrees round its rim, 90 nearest you
const RGD_PT = { x: 336, y: 288, ax: 258, ay: 64 }, RGD_PART = [[-50, 50], [-130, -50], [50, 130], [130, 230]], rgdRim = (a, r = 1) => [RGD_PT.x + RGD_PT.ax * r * Math.cos(a * D2R), RGD_PT.y + RGD_PT.ay * r * Math.sin(a * D2R)];
const rgdN = u => (u && u.rgP ? u.rgP.filter(k => k === 2).length : 0), rgdNext = u => { const i = u.rgP ? u.rgP.findIndex(k => k !== 2) : 0; return i < 0 ? 3 : i; };
const RGD_BT = {
  // before she goes, and how long she's away
  rgdRoll: [[0.06, 1.0], [0.36, 1.34], [0.14, 1.66]],
  // before they go, from the first to the second, and till they're back
  rgdBoth: [[0.08, 0.42, 1.5], [0.34, 0.84, 1.42], [0.16, 0.6, 1.72]],
  // before she kicks it, and from each hit to the next
  rgdCoin: [[0.06, 0.66, 0.52, 0.4, 0.3], [0.34, 0.8, 0.56, 0.38, 0.26], [0.18, 0.54, 0.46, 0.38, 0.3]],
  // how long she's up there
  rgdIn: [0.24, 0.62, 1.02],
  // before the first line, between them, and how long it runs in
  rgdBig: [[0.1, 0.52, 0.52, 0.86, 0.1], [0.36, 0.86, 0.46, 0.46, 0.44], [0.2, 0.46, 0.8, 0.46, 0.74]],
};

// ================================================================ HOW SHE HOLDS HERSELF
// All of it's counted from her hips, as if she were standing up: x the way she's facing, y down. Then all of it's turned by ro
//   hx hy hips, off her own place on the ground. cx cy cl chest and its lean. tw: which shoulder's in front (-1 the far one, 1 the near one)
//   ax ay the far ankle, bx by the near one, ta tb which way those feet point (90 straight down the shin)
//   rx ry the near hand, lx ly the far one, er el their elbows. tip how her head's turned. eye: 0 calm 1 hard 2 shut
//   wh 1: she's in the hoop, hands and feet on it, and goes round with it. sp: how fast she's turning on her toe (0 to 1)
const RGD_L = { ua: 18.4, fa: 18, th: 26, ca: 26 }, RGD_PO = {};
{
  const B = { fl: 1, lean: 0, drop: 0, jy: 0, hid: 0, roll: 0, piv: 50, hx: 0, hy: -53, ro: 0, wh: 0, sp: 0, cx: 2, cy: -24, cl: 4, tw: 1, ax: 10, ay: 48, bx: -8, by: 48, ta: 0, tb: 0, rx: 20, ry: -20, lx: -14, ly: -14, er: 1, el: -1, tip: 0, eye: 0, fe: -1, ne: -1 };
  const W = (n, o, b) => (RGD_PO[n] = Object.assign({}, b ? RGD_PO[b] : B, o));
  // ---- in the middle of it, on one foot, and one hand up where it goes by
  W('idle', { hx: -2, hy: -57, cx: 2, cy: -24, cl: 3, ax: 21, ay: 47, ta: 50, bx: 0, by: 55, tb: 4, rx: 22, ry: -66, lx: -34, ly: -20, tip: -6, el: -1 });
  W('idl2', { hx: 1, hy: -57, cx: -2, cl: -7, ax: 4, ay: 55, ta: 4, bx: -24, by: 45, tb: 60, rx: 35, ry: -22, lx: -15, ly: -67, el: 1, tip: 8 }, 'idle');
  W('toe', { hx: 1, hy: -61, cx: 0, cl: 0, ax: 13, ay: 28, ta: 76, bx: 0, by: 55, tb: 74, rx: 9, ry: -72, lx: -7, ly: -71, er: 1, el: -1, tip: -12 });
  W('guard', { hx: -7, hy: -43, cx: 5, cl: 16, ax: 21, ay: 38, bx: -19, by: 38, tb: 20, rx: 30, ry: -36, lx: 27, ly: -8, er: 1, el: -1, tip: 2, eye: 1 }, 'idle');
  W('hurt', { hx: -8, hy: -47, ro: -8, cx: -4, cl: -20, ax: 20, ay: 42, ta: -14, bx: -9, by: 46, rx: 18, ry: -44, lx: -30, ly: -40, tip: 16, eye: 2 }, 'idle');
  // she's down: on one knee in the middle of it, one hand on the ground
  W('daze', { hx: -6, hy: -26, cx: 9, cy: -20, cl: 42, ax: 25, ay: 22, bx: -19, by: 22, tb: 66, rx: 30, ry: 19, lx: 20, ly: 0, er: 1, el: -1, tip: 26, eye: 2 }, 'idle');
  // ---- in the hoop: an X, hands and feet on it
  W('in', { hx: -3, hy: -54, wh: 1, cx: 6, cy: -23, cl: 14, ax: 39, ay: 42, ta: 24, bx: -36, by: 41, tb: -22, rx: -30, ry: -63, lx: 42, ly: -60, er: 1, el: -1, tw: -1, tip: -4, eye: 1 });
  W('inL', { cl: 22, cx: 9, tip: 4 }, 'in');
  // stepping into it, and out
  W('hop', { hx: 0, hy: -54, wh: 0, cx: 4, cl: 8, ax: 24, ay: 30, ta: 40, bx: -16, by: 38, tb: 56, rx: -6, ry: -66, lx: 34, ly: -52, er: 1, el: -1, tw: -1, tip: -4, eye: 1 });
  W('land', { hx: -2, hy: -40, cx: 6, cl: 20, ax: 20, ay: 36, bx: -18, by: 35, tb: 34, rx: 32, ry: -30, lx: -32, ly: -30, tip: -4, eye: 1 }, 'idle');
  // ---- both of them away. pu: wound right up. sn: round on her toe. th: and off they go. wt: they're gone, and she's counting. cl: here they come
  W('pu', { hx: -5, hy: -46, cx: -4, cl: -10, ax: 18, ay: 41, bx: -12, by: 41, rx: -8, ry: -40, lx: -36, ly: -26, er: 1, el: -1, tip: 4, eye: 1 }, 'idle');
  W('sn', { hy: -60, cx: 1, cl: 2, ax: 14, ay: 26, ta: 70, bx: 0, by: 54, tb: 72, rx: 17, ry: -34, lx: -14, ly: -36, er: 1, el: 1, tip: -4, eye: 1, sp: 1 }, 'toe');
  W('th', { hx: 6, hy: -45, cx: 9, cl: 26, ax: 28, ay: 37, bx: -30, by: 33, tb: 58, rx: 45, ry: -40, lx: -24, ly: -48, er: 1, el: 1, tip: -8, eye: 1, sp: 0 }, 'idle');
  W('wt', { hx: 0, hy: -57, cx: 0, cl: -4, ax: 18, ay: 49, ta: 40, bx: -2, by: 55, tb: 4, rx: 34, ry: -38, lx: -36, ly: -40, er: 1, el: -1, tip: -10, eye: 2 }, 'idle');
  W('cal', { hx: -5, hy: -54, cx: -6, cl: -16, ax: 24, ay: 48, ta: 20, bx: -10, by: 51, tb: 8, rx: 9, ry: -65, lx: -26, ly: -64, er: 1, el: 1, tip: 2, eye: 1 }, 'idle');
  // ---- the kick, and her hand going round with it
  W('k0', { hx: 0, hy: -51, cx: 5, cl: 14, ax: 8, ay: 47, bx: -27, by: 28, tb: 70, rx: 30, ry: -48, lx: -30, ly: -38, er: 1, el: 1, tip: 0, eye: 1 }, 'idle');
  W('k1', { hx: 4, hy: -58, ro: -8, cx: -5, cl: -20, ax: -4, ay: 55, ta: 40, bx: 50, by: -14, tb: 78, rx: 10, ry: -52, lx: -34, ly: -34, er: 1, el: -1, tip: 12, eye: 1, ne: 1 }, 'idle');
  W('kw', { hx: 0, hy: -54, cx: 4, cl: 10, ax: 19, ay: 47, bx: -7, by: 51, rx: 38, ry: -28, lx: -28, ly: -20, er: 1, el: -1, tip: 2, eye: 1 }, 'idle'); W('kx', { rx: 34, ry: -42, cl: 5, tip: -3, hx: -2, lx: -32, ly: -30 }, 'kw');
  W('kd', { hx: 2, hy: -36, cx: 8, cl: 30, ax: 24, ay: 32, bx: -20, by: 31, tb: 40, rx: 40, ry: -2, lx: -30, ly: -34, el: 1, tip: 6 }, 'kw'); W('ku', { hx: -4, hy: -59, cx: -4, cl: -16, ax: 12, ay: 54, ta: 46, bx: -6, by: 55, tb: 44, rx: 22, ry: -68, lx: -30, ly: -14, el: -1, tip: -4 }, 'kw');
  // ---- in the middle of both of them, turning. And down
  W('sq', { hx: 0, hy: -33, cx: 5, cl: 26, ax: 18, ay: 29, bx: -16, by: 28, tb: 36, rx: 16, ry: -4, lx: -20, ly: -6, er: 1, el: -1, tip: 8, eye: 1 }, 'idle');
  W('gy', { hx: 0, hy: -60, cx: 0, cl: 0, ax: 3, ay: 46, ta: 80, bx: 5, by: 34, tb: 82, rx: 8, ry: -24, lx: -7, ly: -26, er: 1, el: 1, tip: 0, eye: 1, sp: 1 }, 'toe'); W('gyU', { rx: 8, ry: -72, lx: -7, ly: -71, el: -1, tip: -10, bx: 2, by: 47 }, 'gy');
  W('dn', { hx: 0, hy: -56, ro: -14, cx: 2, cl: 12, ax: 20, ay: 40, ta: 50, bx: -4, by: 24, tb: 60, rx: 6, ry: -64, lx: -24, ly: -58, er: 1, el: 1, tip: 20, eye: 1, sp: 0, tw: -1 }, 'gy');
  W('sl', { hx: 0, hy: -24, cx: 7, cy: -21, cl: 30, ax: 32, ay: 20, bx: -30, by: 20, ta: 0, tb: 60, rx: 26, ry: 17, lx: -36, ly: -42, er: 1, el: 1, tip: 14, eye: 2 }, 'idle');
  W('ris', { hx: -1, hy: -46, cx: 3, cl: 10, ax: 17, ay: 40, bx: -13, by: 40, tb: 20, rx: 26, ry: -24, lx: -30, ly: -30, tip: 2, eye: 1 }, 'idle');
  // ---- over the grass, all the way open
  W('spl', { hx: 0, hy: -56, ro: 4, cx: 2, cl: 2, ax: 44, ay: 22, ta: 70, bx: -42, by: 26, tb: 74, rx: 36, ry: -42, lx: -36, ly: -40, er: 1, el: -1, tip: -8, eye: 0 }, 'idle');
  W('tuk', { hx: 0, hy: -50, ro: 10, cx: 6, cl: 34, ax: 16, ay: 14, ta: 60, bx: 6, by: 18, tb: 60, rx: 20, ry: -2, lx: 14, ly: -4, tip: 20, eye: 1 }, 'idle');
  // ---- on the way out: she's sitting in the middle of it
  W('sit', { hx: -4, hy: -11, ro: 0, cx: 4, cy: -23, cl: 14, ax: 21, ay: 7, ta: -8, bx: 17, by: 8, tb: -4, rx: 23, ry: -13, lx: 21, ly: -9, er: 1, el: -1, tip: 8, eye: 0 }, 'idle');
  W('si2', { cl: 24, cx: 7, tip: 24, eye: 2 }, 'sit');
}

// ================================================================ WHERE THE HOOPS GO
// a way through some places: [when, x, down the stage] each. It comes back as many small steps: [when, x, down, which way it's headed (degrees, 0 right, 90 at you), how far it's gone]
function rgdWay(W, yaw = 180, d = 0.04) {
  const n = W.length, M = W.map((q, i) => { const a = W[Math.max(0, i - 1)], b = W[Math.min(n - 1, i + 1)], h = Math.max(1e-4, b[0] - a[0]); return q[3] === 0 ? [0, 0] : [(b[1] - a[1]) / h, (b[2] - a[2]) / h]; }), R = []; let last = yaw, D = 0, px = W[0][1], py = W[0][2];
  for (let i = 0; i < n - 1; i++) {
    const A = W[i], B = W[i + 1], h = B[0] - A[0], m = Math.max(1, Math.round(h / d)); for (let j = i ? 1 : 0; j <= m; j++) {
      const k = j / m, k2 = k * k, k3 = k2 * k, a = 2 * k3 - 3 * k2 + 1, b = k3 - 2 * k2 + k, c = -2 * k3 + 3 * k2, e = k3 - k2, x = a * A[1] + b * h * M[i][0] + c * B[1] + e * h * M[i + 1][0], y = a * A[2] + b * h * M[i][1] + c * B[2] + e * h * M[i + 1][1], dx = x - px, dy = (y - py) * RGD_DEEP, s = Math.hypot(dx, dy); if (s > 0.8) { const w = Math.atan2(dy, dx) / D2R; last += ((w - last + 180) % 360 + 360) % 360 - 180; } D += s; R.push([A[0] + h * k, x, y, last, D]); px = x; py = y; } }
  return R;
}

// ================================================================ WHAT SHE DOES
const rgdB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
// po: a pose, by then, and how long it takes. go: she's there by then (x, down the stage, how high). hp[0]: the hoop she's in, hp[1] the other one: [when, x, down, how high the middle of it is, yaw, tilt (0 up, 90 flat on the ground), how far round it's gone]
function rgdBegin(F, a, m) {
  const u = a.actor, S = { m, q: rgdNext(u), x0: u.x, P: [[0, u.x, 0, 'lin', 0]], K: [[0.01, 'idle', 0]], fl: [[0, 1]], hp: [[[0, u.x - 2, 0, RGD_RAD, 180, 0]], [[0, u.x + 26, -7, RGD_RAD, 180, 0]]] };
  S.po = (t, n1, d = 0, e) => { S.K.push(e ? [t, n1, d, e] : [t, n1, d]); return S; }; S.go = (t, x, gy, up = 0, e = 'io', hop = 0) => { S.P.push([t, x, gy, e, up, hop, 0]); return S; }; S.stay = t => { const p = S.P[S.P.length - 1]; S.P.push([t, p[1], p[2], 'lin', p[4] || 0]); return S; }; S.face = (t, d) => { S.fl.push([t, d]); return S; };
  S.hoop = (i, t, x, gy, h = RGD_RAD, yw = 180, tl = 0) => { S.hp[i].push([t, x, gy, h, yw, tl]); return S; }; S.still = (i, t) => { const q = S.hp[i][S.hp[i].length - 1]; S.hp[i].push([t, ...q.slice(1)]); return S; };
  // it rolls that way. she: she's in it, and comes round to standing up again at the end of it
  S.roll = (i, W, o = {}) => {
    const L = S.hp[i], z = L[L.length - 1], R = rgdWay(W, o.yaw == null ? z[4] : o.yaw), len = R[R.length - 1][4], turn = o.she ? Math.max(1, Math.round(len / (TAU * RGD_RAD))) * 360 : null; let pw = R[0][3], pt = R[0][0] - 0.04;
    R.forEach((q, j) => { const rate = (q[3] - pw) / Math.max(0.01, q[0] - pt), ln = -clamp(rate * 0.055, -26, 26); pw = q[3]; pt = q[0]; const u1 = R.length < 2 ? 1 : j / (R.length - 1), e = Math.min(1, u1 * 6, (1 - u1) * 6); L.push([q[0], q[1], q[2], RGD_RAD * Math.cos(ln * e * D2R), q[3], ln * e, o.she ? turn * q[4] / len : null]); if (o.she) { S.P.push([q[0], q[1], q[2], 'lin', 0, 0, 0]); const f = Math.cos(q[3] * D2R) < 0 ? 1 : 0; if (f !== S.fl[S.fl.length - 1][1]) S.fl.push([q[0], f]); } });
    if (o.she) S.ride = { t0: R[0][0], t1: R[R.length - 1][0], turn }; return R[R.length - 1];
  };
  // (that place goes with whoever hit i's for)
  return S;
}
function rgdAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
function rgdSet(F, a, S, blows, o) { const T = blows.map(b => b.L - a.t0); sfkSet(F, a, S.K, blows, Object.assign({ m: S.m, q: S.q, x0: S.x0, P: S.P, fl: S.fl, hp: S.hp, ride: S.ride, cut: S.cut, past: true, W: S.W, g: S.W && S.W[0], T, home: { at: 99, dur: 0.1 } }, S.x, o)); }
// the next part of it. Hoop i's at x gy at t, going dir (1 right, -1 left). It comes back by itself. When it's done
function rgdMow(S, i, t, x, gy, dir = 0, y0 = 288) {
  const [a0, a1] = RGD_PART[S.q], E = [a0, a1].map(q => { const p = rgdRim(q); return [p[0], p[1] - y0]; }), far = E.map(p => Math.hypot(p[0] - x, (p[1] - gy) * RGD_DEEP) + (dir && Math.sign(p[0] - x) !== dir ? 190 : 0)), k = far[0] <= far[1] ? 0 : 1, A = k ? a1 : a0, B = k ? a0 : a1, sg = Math.sign(B - A), W = [[t, x, gy]]; let T = t;
  if (dir && Math.sign(E[k][0] - x) !== dir) { T += 0.26; W.push([T, x + dir * 74, lerp(gy, E[k][1], 0.45)]); } { const p = W[W.length - 1], d = Math.hypot(E[k][0] - p[1], (E[k][1] - p[2]) * RGD_DEEP); T += Math.max(0.2, d / 620); W.push([T, ...E[k]]); }
  const t0 = T, n = 6, v = 560; for (let j = 1; j <= n; j++) { const p = rgdRim(A + (B - A) * j / n), q = W[W.length - 1]; T += Math.hypot(p[0] - q[1], (p[1] - y0 - q[2]) * RGD_DEEP) / v; W.push([T, p[0], p[1] - y0]); }
  S.cut = { q: S.q, h: i, t0, t1: T, a0: A, a1: B, sg }; { const q = W[W.length - 1], hx = S.x0 + 40, d = Math.abs(hx - q[1]); W.push([T + 0.12 + d / 620, lerp(q[1], hx, 0.86), q[2] * 0.3 - 3]); W.push([T + 0.34 + d / 620, hx, -5]); } S.roll(i, W); return T;
}

// ROLLING. s0: she's off. T[0]: through them. T[1]: from the other side
function rgdRollPlan(F, a) {
  const S = rgdBegin(F, a, 'roll'), u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, 4), B = jgBeat(F, a, RGD_BT.rgdRoll), s0 = 0.4 + B[0], x0 = u.x, hx = g.x + RGD_EDGE, T0 = s0 + 0.26 + (x0 - hx) / 640, T1 = T0 + B[1], sd = g.y > 300 ? -1 : 1, bow = 17 + 9 * (B[1] - 1), far = g.x - 92 - 44 * (B[1] - 1), mid = (T0 + T1) / 2;
  S.po(0.14, 'hop', 0.13).po(0.34, 'in', 0.2).po(s0, 'in').po(s0 + 0.2, 'inL', 0.18); S.hoop(0, 0.3, x0, 0).still(0, 0.36);
  // back a bit, and then all of it
  S.go(0.36, x0, 0); const z = S.roll(0, [[0.36, x0, 0, 0], [s0 - 0.02, x0 + 19, 0, 0], [s0 + 0.16, x0 - 6, gy * 0.1], [T0, hx, gy], [T0 + 0.05, hx - 14, gy], [T0 + 0.3, g.x - 62, gy + sd * bow * 0.45], [mid + 0.06, far, gy + sd * bow], [T1 - 0.26, g.x - RGD_EDGE - 78, gy + sd * bow * 0.35], [T1, g.x - RGD_EDGE, gy], [T1 + 0.05, g.x - RGD_EDGE + 14, gy], [T1 + 0.3, g.x + 66, gy * 0.8], [T1 + 0.3 + (x0 - g.x - 66) / 520, x0 - 8, 0], [T1 + 0.52 + (x0 - g.x - 66) / 520, x0, 0, 0]], { she: true, yaw: 180 });
  const e = z[0]; S.po(e - 0.24, 'inL').po(e - 0.04, 'in', 0.18).po(e + 0.02, 'in').po(e + 0.2, 'hop', 0.16).po(e + 0.36, 'land', 0.13).po(e + 0.76, 'idle', 0.38); S.stay(e + 0.05).go(e + 0.34, x0, 0, 0, 'io', 12).stay(e + 0.8); if (S.fl[S.fl.length - 1][1] !== 1) S.face(e + 0.1, 1);
  S.hoop(1, 0.5, x0 + 34, -7, RGD_RAD, 200).still(1, T1 - 0.1); const c = rgdMow(S, 1, T1 + 0.16, x0 + 34, -7, 0, u.y);
  S.W = [g, g]; S.x = { s0, e }; rgdSet(F, a, S, [rgdB(a, T0, g, { str: 0.76, wt: 12, rgM: 'roll', rgI: 0 }), rgdB(a, T1, g, { str: 0.9, wt: 14, rgM: 'roll', rgI: 1 })]); rgdAfter(a, Math.max(e + 0.8, c + 0.1) - T1);
}
// BOTH. s0: she's wound up. of: they're off. After the second they're both out of the picture on the left
function rgdBothPlan(F, a) {
  const S = rgdBegin(F, a, 'both'), u = a.actor, B = jgBeat(F, a, RGD_BT.rgdBoth), W = jgWho(F, a, 3), Y = W.map(g => sfkGy(a, g, 4)), s0 = 0.32 + B[0], x0 = u.x, of = s0 + 0.26, T0 = of + (x0 - W[0].x - RGD_EDGE) / 520 + 0.1, T1 = T0 + B[1], T2 = T1 + B[2];
  S.po(0.26, 'pu', 0.24).po(s0, 'pu').po(s0 + 0.12, 'sn', 0.1).po(of - 0.02, 'sn').po(of + 0.1, 'th', 0.1).po(of + 0.34, 'th').po(of + 0.62, 'wt', 0.26).po(T2 - 0.5, 'wt').po(T2 - 0.26, 'cal', 0.22).po(T2 + 0.1, 'cal').po(T2 + 0.34, 'cal');
  S.hoop(0, 0.24, x0 - 8, 3).still(0, s0).hoop(1, 0.24, x0 + 16, -9).still(1, s0); const o1 = Math.max(of, T1 - (x0 - W[1].x - RGD_EDGE) / 520 - 0.1), out = (i, t, x, W0, y, T) => S.roll(i, [[t - 0.02, x, i ? -9 : 3, 0], [t + 0.12, x - 30, y * 0.2], [T, W0.x + RGD_EDGE, y], [T + 0.05, W0.x + RGD_EDGE - 15, y], [T + 0.32, W0.x - 88, y * 0.96], [T + 0.32 + (W0.x - 88 + 100) / 680, -100, y * 0.8]]);
  // the first one goes back far side, the second near side. They cross where somebody's standing
  const a0 = out(0, of, x0 - 8, W[0], Y[0], T0), a1 = out(1, o1, x0 + 16, W[1], Y[1], T1), g = W[2], back = (i, z, sy) => { const y = Y[2] + sy, w = Math.max(z[0] + 0.05, T2 - 0.6); S.hoop(i, w - 0.02, -100, y, RGD_RAD, 360); return S.roll(i, [[w, -100, y], [T2 - 0.2, g.x - RGD_EDGE - 84, y * 0.55 + Y[2] * 0.45], [T2, g.x - RGD_EDGE + (i ? 4 : 0), Y[2] + (i ? 2 : -2)], [T2 + 0.05, g.x - RGD_EDGE + 14, Y[2]], [T2 + 0.2, g.x + 24, Y[2] - sy * 0.4]], { yaw: 360 }); };
  const b0 = back(0, a0, Y[2] > 20 ? -34 : -22), b1 = back(1, a1, Y[2] > 20 ? 8 : 26); S.roll(0, [[b0[0], b0[1], b0[2]], [b0[0] + 0.24, lerp(b0[1], x0, 0.42), b0[2] * 0.7], [b0[0] + 0.62, x0 - 6, 0], [b0[0] + 0.8, x0, 0, 0]], { yaw: 360 });
  const c = rgdMow(S, 1, b1[0], b1[1], b1[2], 1, u.y), h = b0[0] + 0.6; S.po(h - 0.04, 'cal').po(h + 0.12, 'toe', 0.14).po(h + 0.3, 'toe').po(h + 0.66, 'idle', 0.34);
  S.W = W; S.x = { s0, of, o1, h, out: [a0[0], a1[0]] }; rgdSet(F, a, S, [T0, T1, T2].map((t, i) => rgdB(a, t, W[i], { str: [0.6, 0.6, 0.86][i], wt: [10, 10, 14][i], rgM: 'both', rgI: i }))); rgdAfter(a, Math.max(h + 0.7, c + 0.1) - T2);
}
// LIKE A COIN. ki: she kicks it. on: it's down, on its edge. It goes round once from each hit to the next. fl: flat. up: and up again. All of where it is comes from yw (which way its foot is) and tl
const RGD_YH = 53, rgdFoot = (g, y, yw, tl) => { const r = RGD_RAD * Math.sin(tl * D2R), k = 1 / RGD_DEEP; return [g + r * 0.8 , y - r * 0.6 * k]; };
function rgdCoinPlan(F, a) {
  const S = rgdBegin(F, a, 'coin'), u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, 3), B = jgBeat(F, a, RGD_BT.rgdCoin), x0 = u.x, ki = 0.42 + B[0], on = ki + 0.5, T = [on + 0.42]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  const TL = [17, 29, 43, 58, 77], L = S.hp[1]; S.po(ki - 0.1, 'k0', 0.26).po(ki, 'k1', 0.09, 'in').po(ki + 0.16, 'k1'); S.hoop(1, ki - 0.08, x0 - 40, 2, RGD_RAD, 180).hoop(1, ki, x0 - 42, 2, RGD_RAD, 180);
  // yw: a whole turn between every two hits, and before the first at the same speed. It's never still
  const yw = s => { if (s >= T[4]) return RGD_YH + 1440 + (s - T[4]) * 360 / 0.24; if (s < T[0]) { const v = 360 / B[1]; return RGD_YH - (T[0] - s) * v; } let i = 0; while (i < 3 && s >= T[i + 1]) i++; return RGD_YH + 360 * (i + (s - T[i]) / (T[i + 1] - T[i])); }, tl = s => { if (s < T[0]) return lerp(8, TL[0], clamp((s - on) / (T[0] - on), 0, 1)); if (s >= T[4]) return lerp(TL[4], 90, clamp((s - T[4]) / 0.12, 0, 1)); let i = 0; while (i < 3 && s >= T[i + 1]) i++; return lerp(TL[i], TL[i + 1], (s - T[i]) / (T[i + 1] - T[i])); };
  { const y1 = yw(on), t1 = tl(on), [cx, cy] = rgdFoot(g.x, gy, y1, t1), n = 12; for (let j = 1; j <= n; j++) { const k = j / n; L.push([ki + (on - ki) * k, lerp(x0 - 42, cx, k), lerp(2, cy, k), RGD_RAD * Math.cos(t1 * k * D2R) + 4 * 46 * k * (1 - k), y1 - 200 * (1 - k), t1 * k]); } }
  const fl = T[4] + 0.12; for (let s = on + 0.03; s < fl; s += 0.03) { const t = tl(s), [cx, cy] = rgdFoot(g.x, gy, 0, t); L.push([s, cx, cy, RGD_RAD * Math.cos(t * D2R) + 2, yw(s), t]); } const z = rgdFoot(g.x, gy, 0, 90), yf = yw(fl); L.push([fl, z[0], z[1], 3, yf, 90]);
  // her hand goes round with it
  { let s = ki + 0.2; S.po(s + 0.2, 'kw', 0.18); s += 0.2; T.forEach((q, i) => { if (q - 0.12 > s + 0.16) { const m = (s + q) / 2 - 0.03; S.po(m, 'kx', Math.min(0.2, m - s)); S.po(q, 'kw', q - m - 0.01); s = q; } }); } const up = T[4] + 0.56; S.po(T[4] + 0.1, 'kw').po(up - 0.1, 'kd', 0.26).po(up + 0.06, 'ku', 0.13).po(up + 0.36, 'ku').po(up + 0.72, 'idle', 0.34);
  S.still(1, up).hoop(1, up + 0.12, z[0], z[1] - 1, 74, Math.round(yf / 180) * 180 + 60, 26).hoop(1, up + 0.3, z[0] - 4, z[1] - 2, 92, Math.round(yf / 180) * 180 + 150, 6).hoop(1, up + 0.46, z[0] - 6, z[1] - 3, RGD_RAD, Math.round(yf / 180) * 180 + 180, 0);
  const c = rgdMow(S, 1, up + 0.48, z[0] - 6, z[1] - 3, 0, u.y); S.hoop(0, 0.4, x0 - 2, 0); S.W = T.map(() => g); S.x = { ki, on, flat: fl, up, gy, z, TL };
  rgdSet(F, a, S, T.map((t, i) => rgdB(a, t, g, { str: [0.3, 0.3, 0.32, 0.34, 0.5][i], wt: [6, 6, 6, 7, 11][i], big: i === 4, rgM: 'coin', rgI: i }))); rgdAfter(a, Math.max(up + 0.8, c + 0.1) - T[4]);
}
// INSIDE. up: she's off the ground. go: over. T: there. bk: and home
function rgdInPlan(F, a) {
  const S = rgdBegin(F, a, 'in'), u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, 5), w = jgBeat(F, a, RGD_BT.rgdIn), x0 = u.x, up = 0.5, go = up + 0.34 + w, T = go + 0.52, X = g.x + 34, bk = T + 0.62, hm = bk + 0.5;
  S.po(0.3, 'sq', 0.28).po(up - 0.02, 'sq').po(up + 0.14, 'gyU', 0.14).po(up + 0.4, 'gyU').po(up + 0.6, 'gy', 0.18).po(T - 0.24, 'gy').po(T - 0.1, 'dn', 0.12).po(T, 'sl', 0.08, 'in').po(T + 0.36, 'sl').po(bk - 0.02, 'ris', 0.22).po(bk + 0.14, 'spl', 0.14).po(hm - 0.12, 'spl').po(hm + 0.02, 'land', 0.13).po(hm + 0.44, 'idle', 0.38);
  const H = 44; S.stay(up).go(go - 0.04, x0 - 6, 0, H, 'out').go(T - 0.08, lerp(x0, X, 0.9), gy * 0.92, 34, 'io', 36).go(T, X, gy, 0, 'in').stay(bk).go(hm, x0, 0, 0, 'io', 44).stay(hm + 0.5);
  // they've got the same middle as she has. How fast they're going round
  const at = s => { let i = 0; const P = S.P; while (i < P.length - 1 && P[i + 1][0] <= s) i++; const A = P[i], B = P[Math.min(P.length - 1, i + 1)], k = A === B ? 0 : clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), m = B[3] === 'in' ? Math.pow(k, 2.1) : B[3] === 'out' ? 1 - Math.pow(1 - k, 2.4) : B[3] === 'lin' ? k : smooth(k); return [lerp(A[1], B[1], m), lerp(A[2], B[2], m), lerp(A[4] || 0, B[4] || 0, m) + (B[5] || 0) * 4 * k * (1 - k)]; };
  let y = 180; for (let s = 0.2; s < T; s += 0.03) { const [x, q, h] = at(s), v = lerp(160, 1080, smooth(clamp((s - 0.2) / (go - 0.1), 0, 1))), k = smooth(clamp((s - 0.2) / 0.5, 0, 1)); y += v * 0.03; S.hp[0].push([s, x, q, RGD_RAD + h, y, 16 * k * Math.sin(s * 7)]); S.hp[1].push([s, lerp(x + 26, x, k), lerp(q - 7, q, k), RGD_RAD + h, 180 + (y - 180) * 0.86 + 90 * k, 34 * k * Math.sin(s * 5.2 + 1)]); }
  // and then they lie down round her, one in the other
  const yf = Math.round(y / 180) * 180; S.hoop(0, T, X, gy, RGD_RAD, yf, 6).hoop(1, T, X, gy, RGD_RAD, yf + 90, -8).hoop(0, T + 0.15, X, gy, 4, yf + 40, 89).hoop(1, T + 0.2, X, gy, 7, yf + 130, 87).still(0, bk + 0.02).still(1, bk - 0.06).hoop(0, bk + 0.2, lerp(X, x0, 0.36), 0, RGD_RAD + 46, yf + 180, 20).hoop(0, hm, x0, 0, RGD_RAD, yf + 180, 0).hoop(1, bk + 0.14, X - 6, gy - 2, RGD_RAD + 22, yf + 180, 10).hoop(1, bk + 0.3, X - 8, gy - 2, RGD_RAD, yf + 180, 0);
  const c = rgdMow(S, 1, bk + 0.32, X - 8, gy - 2, 0, u.y); S.W = [g]; S.x = { up, go, X, gy, bk, hm }; rgdSet(F, a, S, [rgdB(a, T, g, { str: 1.72, wt: 19, rgM: 'in', rgI: 0 })]); rgdAfter(a, Math.max(hm + 0.5, c + 0.1) - T);
}
// JOINED UP. All in seconds from the start of it:
//   go: they're off, one each way. jn: they meet, and it's joined. T[0..3]: a line of it stands up. rn: it all runs in to the middle, and so do they. ju: out of the hoop. TF: down, in the middle. st: she gets up. hm: home
function rgdBigPlan(F, a) {
  const S = rgdBegin(F, a, 'big'), u = a.actor, B = jgBeat(F, a, RGD_BT.rgdBig), W = jgWho(F, a, 4), R = sfkRow(F), x0 = u.x, go = 0.6, jn = 2.5, T = [jn + 0.86 + B[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + B[i]);
  const rn = T[3] + 0.44, ju = rn + 0.62 + B[4], TF = ju + 0.6, st = TF + 1.5, bk = st + 0.42, hm = bk + 0.56, cx = RGD_PT.x, cy = RGD_PT.y - u.y, rim = (q, r = 1) => { const p = rgdRim(q, r); return [p[0], p[1] - u.y]; };
  S.po(0.14, 'hop', 0.13).po(0.34, 'in', 0.2).po(go, 'in').po(go + 0.2, 'inL', 0.18); S.hoop(0, 0.3, x0, 0).still(0, go - 0.1).hoop(1, 0.4, x0 + 8, -8).still(1, go - 0.1); S.go(go - 0.1, x0, 0);
  // round the rim: she goes by the near side, the other one by the far side. When they've met they go on, each where the other one was
  const A0 = 34, om = 132, ang = s => s < jn ? lerp(A0, 180, clamp((s - go - 0.3) / (jn - go - 0.3), 0, 1)) : 180 + om * (s - jn), WA = [[go - 0.1, x0, 0, 0]], WB = [[go - 0.1, x0 + 8, -8, 0]]; for (let s = go + 0.3; s < rn; s += 0.13) { WA.push([s, ...rim(ang(s))]); WB.push([s, ...rim(-ang(s))]); }
  // and in
  const a1 = ang(rn), n = 5, wl = ju - rn; for (let j = 0; j <= n; j++) { const k = j / n, r = lerp(1, 0.3, Math.pow(k, 1.15)); WA.push([rn + wl * k, ...rim(a1 + 108 * k, r)]); WB.push([rn + wl * k, ...rim(-a1 - 108 * k, r)]); } const zA = S.roll(0, WA, { she: true, yaw: 180 }), zB = S.roll(1, WB, { yaw: 180 });
  S.po(ju - 0.1, 'inL').po(ju, 'hop', 0.09).po(ju + 0.16, 'tuk', 0.14).po(ju + 0.34, 'spl', 0.16).po(TF - 0.14, 'dn', 0.12).po(TF - 0.02, 'sl', 0.1, 'in').po(TF + 0.9, 'sl').po(st - 0.1, 'sl').po(st + 0.32, 'ris', 0.38).po(bk, 'land', 0.08).po(bk + 0.14, 'spl', 0.13).po(hm - 0.12, 'spl').po(hm + 0.02, 'land', 0.13).po(hm + 0.46, 'idle', 0.4);
  S.go(ju + 0.3, lerp(zA[1], cx, 0.6), lerp(zA[2], cy, 0.6), 92, 'out').go(TF - 0.02, cx, cy, 0, 'in').stay(bk).go(hm, x0, 0, 0, 'io', 52).stay(hm + 0.5); S.face(ju + 0.05, 1);
  // the hoops come up with her, over on their sides, and they're down a moment before she is
  const lay = (i, z, d, h) => { const y = Math.round(z[3] / 180) * 180; S.hoop(i, ju + 0.26, lerp(z[1], cx, 0.6), lerp(z[2], cy, 0.6), 104 + d, y + 140, 44).hoop(i, TF - 0.03, cx, cy, h, y + 300, 89 - i * 2).still(i, bk + 0.02 - 0.05 * i); return y + 300; }, yA = lay(0, zA, 0, 4), yB = lay(1, zB, 16, 8), up = y => Math.round(y / 180) * 180 + 180;
  S.hoop(0, bk + 0.24, lerp(cx, x0, 0.4), 0, RGD_RAD + 50, up(yA), 22).hoop(0, hm, x0, 0, RGD_RAD, up(yA), 0).hoop(1, bk + 0.2, lerp(cx, x0, 0.3), -8, RGD_RAD + 60, up(yB), 24).hoop(1, hm + 0.1, x0 + 30, -8, RGD_RAD, up(yB), 0);
  // whose hoop each line comes off, and where on the rim that is
  const arm = T.map((q, i) => { const s = q - 0.4, g = W[i], P = [rim(ang(s)), rim(-ang(s))], d = P.map(p => Math.hypot(p[0] - g.x, (p[1] + u.y - g.y) * RGD_DEEP)), h = d[i & 1] > 120 ? i & 1 : d[0] > d[1] ? 0 : 1; return { h, t0: s, x: P[h][0], y: P[h][1] + u.y, a: h ? -ang(s) : ang(s) }; });
  S.W = W; S.x = { fin: true, go, jn, rn, ju, TF, st, bk, hm, cx, cy, A0, om, arm, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }; rgdSet(F, a, S, T.map((q, i) => rgdB(a, q, W[i], { str: 0.4, wt: 9, rgM: 'big', rgI: i })).concat(rfeAll(F, a, TF, { str: 1.0, wt: 22, rgM: 'big', rgI: 4 })), { T: T.concat([TF]) }); rgdAfter(a, hm - TF + 0.5);
}
// somebody went down partway, or somebody else came in: the hoops go to whoever it's for now
function rgdAim(a) {
  const S = a.sf; if (!S || !S.W || S.fin || S.m === 'coin' || S.m === 'in') return; for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i], g = S.W[i]; if (!b || !b.tgt || !g || b.tgt === g) continue; const dx = b.tgt.x - g.x, dy = b.tgt.y - g.y, T = S.T[i], w = q => smooth(clamp((q - T + 0.5) / 0.42, 0, 1)) * (1 - smooth(clamp((q - T - 0.06) / 0.4, 0, 1))), H = S.m === 'both' ? (i === 2 ? [0, 1] : [i]) : [0]; for (const h of H) for (const p of S.hp[h]) { const k = w(p[0]); if (k > 0) { p[1] += dx * k; p[2] += dy * k; } } if (S.m === 'roll') for (const p of S.P) { const k = w(p[0]); p[1] += dx * k; p[2] += dy * k; } S.W[i] = b.tgt; }
}
// how high over it you are. (1 would be straight up. Any higher than this and the far side of it, with a hoop on it, goes off the top)
const RGD_HI = 0.7, rgdTilt = (S, s) => RGD_HI * smooth(clamp((s - S.go + 0.1) / 1.2, 0, 1)) * (1 - smooth(clamp((s - S.TF - 1.1) / 1.0, 0, 1)));

const rgdM = (name, plan, o) => Object.assign({ name, who: 'ringdancer', ranged: true, delay: 1, camTall: 138, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), RGD_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  rgdRoll: rgdM('Rolling', rgdRollPlan), rgdBoth: rgdM('Both', rgdBothPlan, RGD_ROW), rgdCoin: rgdM('Like a Coin', rgdCoinPlan), rgdIn: rgdM('Inside', rgdInPlan),
  rgdBig: rgdM('JOINED UP', rgdBigPlan, Object.assign({ delay: 1.2 }, RGD_ROW)),
});
KITS.ringdancer = { name: 'The Ring Dancer', art: 'ringdancer', hp: 1750, stats: { str: 74, mag: 30, def: 15, res: 14, spd: 47, eva: 4 }, stagger: 50, weak: ['frost'], resist: ['storm'], pickY: 78,
  moves: ['rgdRoll', 'rgdBoth', 'rgdCoin', 'rgdIn', 'rgdBig'],
  ai: (F, u) => { const n = F.living('hero').length; if (rgdN(u) >= 4) return sfkSay(u, 'rgdBig'); return sfkPick(F, u, [['rgdRoll', 1], ['rgdBoth', n > 1 ? 1.15 : 0.7], ['rgdCoin', 1], ['rgdIn', 0.95]]); } };

// ---------------------------------------------------------------- the pattern
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (rgdIs(u)) u.rgP = F.rng() < 0.5 ? [2, 2, 2, 0] : [2, 2, 0, 0]; return F; };
  const fr0 = fightResolve; fightResolve = function (F, a) { const i = a && a.bi, b = a && a.blows && a.blows[i], r = fr0.apply(this, arguments); if (b && rgdIs(a.actor) && a.sf && a.sf.T && !a.sf.fin && i === a.sf.T.length - 1 && b.grade === 'clean' && b.key !== 'dodge') a.sf.gap = true; return r; };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (type !== 'actEnd' || !o || !o.act || !rgdIs(o.act.actor)) return r; const u = o.act.actor, S = o.act.sf; if (!S || !S.m || u.down || !u.rgP) return r;
    if (S.fin) { u.rgP = [0, 0, 0, 0]; fightEmit(F, 'rgdPart', { unit: u, n: 0, fin: true }); } else if (S.cut && !u.broken) { u.rgP = u.rgP.slice(); u.rgP[S.q] = S.gap ? 1 : 2; fightEmit(F, 'rgdPart', { unit: u, n: rgdN(u), gap: !!S.gap }); }
    return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('ringdancer'); sfkFights('ringdancer', 'The Ring Dancer', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['ringdancer' + e]) FIGHTS['ringdancer' + e] = Object.assign({}, FIGHTS['ringdancer' + e], { field: 'dunes' });
  SFK_STAT.push((F, u, add) => { const n = rgdN(u); if (rgdIs(u) && n) add('rgdMown', n); });
  sfkGloss([{ id: 'rgdMown', name: 'The Pattern', icon: 'rgdMown', short: 'Parts of it she has cut. At four, it goes off.', full: 'After each attack she cuts another part of a pattern into the hill. When all four parts are there, her next attack is JOINED UP, and it hits the whole party. Blocking the last hit of an attack CLEAN leaves a gap in that part: it does not count, and she has to cut it again.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
