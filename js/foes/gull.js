'use strict';
// THE GULL (area 4 act 1, plan 75), drawn. Its moves: gull-moves.js.
//
// Dirty white, slate wings with black ends and white spots, pink feet as wide as its opinion of itself, and a bill with a red spot on it. Its good eye is yellow. The other
// one went milky years ago, and there's a scar right through it. Everything it couldn't eat is on a bit of tarred string round its neck: a key, a teaspoon, a ring.
const GUL_R = {
  up: WNDR(['#243040', '#566676', '#90a2b2', '#d0dfe8']), cov: WNDR(['#33404e', '#6a7c8c', '#a6b8c6', '#e8f4fa']), un: WNDR(['#54565c', '#98968e', '#d8d2c0', '#fffcee']), unC: WNDR(['#6c6c6c', '#b0aca0', '#e8e2d0', '#ffffff']),
  upF: WNDR(['#141a24', '#303a46', '#56626e', '#8896a2']), covF: WNDR(['#1c242e', '#3c4854', '#66747f', '#9caab4']), unF: WNDR(['#3a3e46', '#6c6e70', '#a4a094', '#d0cabc']), unCF: WNDR(['#464a50', '#7c7c78', '#b4ae9e', '#dcd6c6']),
  blk: WNDR(['#06070c', '#11141c', '#262c38', '#5a6674']), wh: WNDR(['#7c7870', '#bcb6a8', '#f0eadc', '#ffffff']), pale: WNDR(['#686660', '#a8a294', '#e4decc', '#ffffff']),
  leg: WNDR(['#4a1a28', '#a84a58', '#ee9098', '#ffd4cc']), legF: WNDR(['#301420', '#6c303e', '#a86068', '#d09494']), bill: WNDR(['#5c3004', '#c07c10', '#f8c838', '#fff4a8']), red: WNDR(['#5c0c10', '#b02020', '#f05038', '#ffb090']),
  gold: WNDR(['#4a2c08', '#a8741c', '#f0c040', '#fff4b0']), sil: WNDR(['#26303c', '#66788a', '#b4c8d4', '#ffffff']), cork: WNDR(['#3c2410', '#8c5c2c', '#c89858', '#f0d09c']), str: PK('#2c1c14'), strL: PK('#7c5434'),
};
const GUL_T = ['#54524f', '#837f76', '#aea797', '#d0c8b4', '#e8e0cc', '#f6f0e0', '#fffaee', '#ffffff'].map(PK), GUL_NT = ['#8a857a', '#b4ac9a', '#d8d0bc', '#eee6d4', '#fdf8ea', '#ffffff'].map(PK), GUL_GR = ['#8c7450', '#6c5a40', '#a88c60'].map(PK);
const GUL_E = { k: PK('#2c2622'), y: PK('#ffd83c'), Y: PK('#fff6b8'), r: PK('#d83020'), b: PK('#08070c'), m: PK('#c4d8dc'), M: PK('#f4fcfc'), d: PK('#84989c'), s: PK('#b8605c'), brow: PK('#4a4842') };
// bottles, by what's in them: the five things it can have hold of
const GUL_BT = [null, ...GUL_TAKES.map(id => { const T = POUCH[id].tones; return WNDR([clbMixHex(T[2], '#100814', 0.55), T[2], T[1], T[0]]); }), WNDR(['#5c3404', '#c8861c', '#ffd860', '#ffffff'])];
function clbMixHex(a, b, k) { const A = hexRGB(a), B = hexRGB(b), f = i => Math.round(lerp(A[i], B[i], k)).toString(16).padStart(2, '0'); return '#' + f(0) + f(1) + f(2); }

// bx by: the middle of its body, across and above whatever it's standing on; ba: which way the body points (+ nose down); hx hy: from the front of the body to its head; ha: which way the bill
// points; be: how far its head is turned to look at you with the bad eye; bo: bill open. w1 w2 w3 wp ws: the wing (arm, forearm, hand, last quill, first quill), from the way the body points,
// 90 down 180 back 270 up; wl how long; fm 1: the far wing's on the other side of the body; fd 1: shut. wf wr: flapping, how much and how many a second. nx ny fx fy: its feet when they're
// on something, tk 1: when they're not (ax ay cx cy, from the body). ruf: feathers up; tf: tail fanned; up: how high its post is; bt: a bottle in 1 its feet 2 its bill; bq: what's in it
const GUL_B = Object.assign({}, EDG_STAND, { bx: 0, by: 21, ba: -14, hx: 5, hy: -14, ha: 7, be: 0, bo: 0, w1: 170, w2: 175, w3: 180, wp: 182, ws: 176, wl: 1, fm: 0, fd: 1, wf: 0, wr: 3.2, nx: -3, ny: 0, fx: 4, fy: 0, tk: 0, ax: -14, ay: 7, cx: -10, cy: 9, ruf: 0, tf: 0, up: GUL_UP, bt: 0, bi: 1, ba2: 0, gp: 0, lsx: 0, lsy: 0, drop: 0, lean: 0, tip: 0 });
const GUL_POSES = {};
{
  const P = GUL_POSES, W = (n, o, m) => { P[n] = Object.assign({}, GUL_B, m && P[m], o); };
  // on its post
  W('idle', {}); W('guard', { by: 17, ba: -6, hx: 9, hy: -8, ha: 4, ruf: 0.5 }); W('look', { hx: 7, hy: -15, ha: 4, be: 1 }); W('ruf', { by: 20, ba: -20, hx: 3, hy: -13, ha: -4, ruf: 1, be: 0.8, tf: 14 });
  W('hurt', { by: 18, bx: -5, ba: -40, hx: -3, hy: -12, ha: -34, bo: 16, fd: 0, w1: 250, w2: 226, w3: 212, wp: 200, ws: 188, wl: 0.86, ruf: 0.7, tf: 20 }); W('daze', { up: 0, bx: 26, by: 9, ba: 2, hx: 6, hy: -5, ha: 46, fd: 0, w1: 128, w2: 158, w3: 172, wp: 176, ws: 172, wl: 0.86, nx: 24, fx: 34, ruf: 0.3 });
  // off it, in the air
  W('tkA', { by: 13, ba: -4, hx: 11, hy: -7, ha: 0, fd: 0, w1: 262, w2: 250, w3: 232, wp: 218, ws: 196 }); W('tkB', { by: 27, ba: -40, hx: 8, hy: -12, ha: -26, fd: 0, w1: 118, w2: 126, w3: 142, wp: 156, ws: 176, tf: 10, tk: 0.25, ax: -14, ay: 14 , cx: -10, cy: 15 });
  W('fy', { by: 21, ba: -10, hx: 9, hy: -5, ha: 8, fd: 0, tk: 1, wf: 1, w1: 250, w2: 230, w3: 215, wp: 200, ws: 184 }); W('gl', { ba: -4, wf: 0, w1: 256, w2: 226, w3: 204, wp: 192, ws: 182, tf: 4 }, 'fy'); W('bnk', { ba: 0, hx: 10, hy: -1, ha: 2, wf: 0, fm: 1, w1: 96, w2: 86, w3: 102, wp: 118, ws: 166, tf: 16 }, 'fy');
  // the stoop, feet first
  W('stA', { ba: 32, hx: 11, hy: 6, ha: 32, wf: 0, w1: 236, w2: 204, w3: 190, wp: 184, ws: 180, fm: 0, tf: 0 }, 'fy'); W('stB', { ba: -4, hx: 11, hy: 0, ha: 24, ax: 6, ay: 17, cx: 2, cy: 18, w1: 254, w2: 234, w3: 216, wp: 204, ws: 188, tf: 10 }, 'stA'); W('stC', { ba: -28, hx: 11, hy: -1, ha: 30, ax: 16, ay: 18, cx: 11, cy: 21, w1: 266, w2: 252, w3: 236, wp: 224, ws: 196, tf: 24 }, 'stA'); W('stD', { ba: 6, hx: 12, hy: -2, ha: -6, ax: 0, ay: 15, cx: 4, cy: 14, w1: 112, w2: 122, w3: 138, wp: 150, ws: 174, tf: 6 }, 'stA');
  // straight down, and what comes of it
  W('dvA', { ba: 24, by: 12, hx: 12, hy: 4, ha: 60, wf: 0, w1: 262, w2: 226, w3: 200, wp: 190, ws: 182 }, 'fy'); W('dvB', { ba: 88, by: 2, hx: 1, hy: 14, ha: 88, fm: 1, w1: 222, w2: 192, w3: 183, wp: 181, ws: 180, wl: 0.92, ax: -16, ay: 3, cx: -16, cy: -3 }, 'dvA');
  W('dvS', { ba: 86, by: 0, w1: 238, w2: 214, w3: 200, wp: 194, ws: 184, ax: -17, ay: 7, cx: -17, cy: -7, ruf: 0.8 }, 'dvB'); W('dvK', { ba: 78, bx: -3, hx: 3, w1: 262, w2: 238, w3: 216, wp: 204, ws: 188, ax: -20, ay: 11, cx: -13, cy: 2, ruf: 0.5 }, 'dvS'); W('dvL', { ba: 98, bx: 5, hx: -2, w1: 246, w2: 214, w3: 196, wp: 190, ws: 182, ax: -12, ay: 0, cx: -20, cy: -11 }, 'dvK');
  W('dvP', { ba: 60, bx: -7, by: 0, hx: 3, hy: 12, ha: 82, tk: 0, nx: -18, fx: -9, ny: -GUL_UP, fy: -GUL_UP, fm: 0, w1: 256, w2: 240, w3: 222, wp: 210, ws: 190, wl: 0.9, ruf: 0.4 }, 'dvS'); W('dvQ', { ba: 44, bx: -14, by: 4, hx: 8, hy: 15, ha: 74, w1: 236, w2: 206, w3: 192, ruf: 0.7 }, 'dvP'); W('dvO', { ba: -52, bx: -14, by: 13, hx: 3, hy: -13, ha: -42, bo: 0, w1: 272, w2: 256, w3: 236, wp: 222, ws: 196, wl: 1, ruf: 0 }, 'dvP');
  // on the sand: walking, and pecking
  W('wd', { by: 20, ba: -10, hx: 7, hy: -13, ha: 4 }); W('pkA', { by: 21, ba: -6, hx: 5, hy: -15, ha: 6, ruf: 0.3 }); W('pkB', { by: 19, ba: 20, hx: 18, hy: -5, ha: 14, tf: 10 }); W('pkC', { by: 21, ba: 0, hx: 7, hy: -11, ha: -4, ruf: 0.3 }); W('pkD', { by: 19, ba: 26, hx: 16, hy: 1, ha: 30, tf: 10 });
  W('gp', { hx: 4, hy: -17, ha: -48, gp: 0.6 }); W('lb', { by: 19, hx: 4, hy: -15, ha: -2, be: 1, ruf: 0.4 }); W('pkW', { by: 24, ba: -34, hx: -2, hy: -14, ha: -18, fd: 0, w1: 268, w2: 252, w3: 236, wp: 222, ws: 194, ruf: 0.4, tf: 16 }); W('pkW2', { by: 26, ba: -42, hx: -5, hy: -13, ha: -24, w1: 274, w2: 262, w3: 246, wp: 232, ws: 198 }, 'pkW'); W('pkX', { by: 19, bx: 5, ba: 32, hx: 21, hy: 1, ha: 20, nx: -6, fx: 6, fd: 0, w1: 150, w2: 160, w3: 170, wp: 176, ws: 178, tf: 22 }); W('pkY', { by: 17, bx: 6, ba: 40, hx: 16, hy: 7, ha: 38, w1: 196, w2: 180, w3: 176 }, 'pkX');
  // on your head
  W('mnA', { by: 27, ba: -36, hx: 8, hy: -5, ha: 40, fd: 0, tk: 1, ax: 12, ay: 21, cx: 7, cy: 23, w1: 270, w2: 258, w3: 240, wp: 226, ws: 196, tf: 24 }); W('mnB', { by: 13, ba: -4, hx: 9, hy: -4, ha: 56, fd: 0, nx: -3, fx: 5, w1: 104, w2: 112, w3: 130, wp: 144, ws: 172, tf: 16 }); W('mnF', { by: 17, ba: 4, hx: 11, hy: -1, ha: 74, fd: 0, nx: -4, fx: 5, wf: 0.9, wr: 5.2, tf: 14, w1: 240, w2: 220, w3: 205, wp: 196, ws: 184 }); W('mnU', { by: 27, ba: -26, hx: 6, hy: -14, ha: -16, fd: 0, nx: -4, fx: 5, w1: 274, w2: 264, w3: 252, wp: 240, ws: 200, tf: 20 }); W('mnD', { by: 13, ba: 14, hx: 13, hy: 1, ha: 70, fd: 0, nx: -4, fx: 5, w1: 84, w2: 74, w3: 82, wp: 94, ws: 150, tf: 28 }); W('mnE', { by: 20, ba: -12, hx: 6, hy: -14, ha: 0, be: 0.9, nx: -4, fx: 5, ruf: 0.7 });
  // down again
  W('laA', { by: 24, ba: -42, hx: 9, hy: -6, ha: 20, fd: 0, tk: 1, ax: 14, ay: 18, cx: 8, cy: 20, w1: 268, w2: 252, w3: 234, wp: 220, ws: 196, tf: 26 }); W('laB', { by: 13, ba: 2, hx: 10, hy: -8, ha: 14, fd: 0, w1: 226, w2: 206, w3: 192, wp: 186, ws: 180, wl: 0.9 });
  // all the noise it can make
  W('scA', { by: 17, ba: 28, hx: 9, hy: 12, ha: 78, ruf: 0.2 }); W('scA2', { by: 15, ba: 34, hx: 5, hy: 15, ha: 92, ruf: 0.5, tf: 10 }); W('scB', { by: 22, ba: -26, hx: 5, hy: -17, ha: -62, bo: 38, fd: 0, w1: 236, w2: 208, w3: 190, wp: 186, ws: 180, wl: 0.8, ruf: 0.5, tf: 18 }); W('scC', { by: 21, ba: -22, hx: 7, hy: -16, ha: -50, bo: 24, w1: 226, w2: 200, w3: 186 }, 'scB');
  // with something of yours, and what it does with it
  W('have', { by: 27, ba: -14, hx: 8, hy: -8, ha: 24, wr: 2.7, ax: -1, ay: 18, cx: 3, cy: 18, bt: 1 }, 'fy'); W('usA', { by: 18, ba: 30, hx: 8, hy: 13, ha: 82, bt: 2, ba2: 0 }); W('usB', { by: 24, ba: -30, hx: 5, hy: -17, ha: -58, bo: 20, fd: 0, w1: 214, w2: 196, w3: 188, wp: 184, ws: 180, wl: 0.8 }); W('usB2', { by: 22, ba: -24, hx: 4, hy: -17, ha: -80, bo: 26, wl: 0.8 }, 'usB'); W('usC', { by: 20, ba: -26, hx: 3, hy: -16, ha: -84, bt: 2, ba2: 1 }); W('usC2', { by: 22, ba: -30, hx: 2, hy: -17, ha: -92, bt: 2, ba2: 1, gp: 1 }); W('usD', { by: 19, ba: -6, hx: 8, hy: -9, ha: 20, ruf: 0.4 });
  // the end of it
  W('fa1', { bx: -4, by: 30, ba: -84, hx: -10, hy: -8, ha: -96, fd: 0, tk: 1, ax: 4, ay: 20, cx: -5, cy: 20, bo: 20, w1: 226, w2: 250, w3: 262, wp: 246, ws: 200, fm: 1, ruf: 1, tf: 30 }); W('fa2', { bx: 6, by: 24, ba: -150, hx: -11, hy: 5, ha: -160, ax: -4, ay: 18, cx: 8, cy: 20, w1: 250, w2: 268, w3: 276, wp: 262, ws: 210 }, 'fa1');
  W('fa3', { up: 0, bx: 30, by: 8, ba: -182, hx: -8, hy: 3, ha: -176, ax: 2, ay: 19, cx: -5, cy: 20, bo: 0, fm: 0, w1: 232, w2: 214, w3: 202, wp: 194, ws: 186, wl: 0.9, ruf: 0.4 }, 'fa2'); W('fa4', { ax: 8, ay: 17, cx: -11, cy: 17, ha: -170 }, 'fa3'); W('fa5', { ax: 13, ay: 7, cx: -15, cy: 6, ha: -192, by: 7, ruf: 0, w1: 214, w2: 196, w3: 188, wp: 186 }, 'fa3');
}
const gulBody = p => { const c = { x: p.bx + p.lean * 0.5, y: -p.by - p.up + p.drop }, u = castAt(c, p.ba + p.tip * 0.4); return { c, u, neck: u(11, -3), sh: u(6, -5), hip: u(-3, 5) }; };
const gulHeadAt = (p, G) => ({ x: G.neck.x + p.hx + p.lean * 0.4, y: G.neck.y + p.hy - p.tip * 0.15 }), gulTip = p => castAt(gulHeadAt(p, gulBody(p)), p.ha + p.tip)(19 * lerp(1, 0.5, p.be));
function gulFeet(p) {
  const { u } = gulBody(p), k = p.wg * (1 - p.tk), f = ph => { const z = ((ph % 1) + 1) % 1; return z < 0.6 ? { x: lerp(8, -8, z / 0.6), y: 0 } : { x: lerp(-8, 8, smooth((z - 0.6) / 0.4)), y: -6 * Math.sin(Math.PI * (z - 0.6) / 0.4) }; }, a = f(p.wk), b = f(p.wk + 0.5);
  return { n: clbMix({ x: lerp(p.nx, a.x + 2, k), y: lerp(-p.ny, a.y, k) - p.up }, u(p.ax, p.ay), p.tk), f: clbMix({ x: lerp(p.fx, b.x + 3, k), y: lerp(-p.fy, b.y, k) - p.up }, u(p.cx, p.cy), p.tk) };
}
function gulLeg(hip, f, R, p, far) {          // (a feathery thigh, a thin pink shank, and a foot like a bit of wet paper: three toes with skin between)
  const air = p.tk > 0.5, D0 = Math.hypot(f.x - hip.x, f.y - hip.y), A = clbBend(hip, f, air ? 9 : 6, air ? 14 : Math.max(11, D0 - 5.4), 1); prPart(); prCap(clbMix(hip, A, -0.1), clbMix(hip, A, 0.9), 4.8, 2.4, far ? GUL_R.unCF : GUL_R.pale); prPart(); prCap(clbMix(hip, A, 0.7), A, 1.5, 1.4, R); prCap(A, f, 1.4, 1.2, R); prPart(); prEll(A, 1.9, 1.8, R);
  const grip = clamp((p.tk - 0.5) * 2, 0, 1), an = air ? Math.atan2(f.y - A.y, f.x - A.x) / D2R - (p.bt === 1 ? -20 : 42) : 4, h = castAt(f, an), L = far ? 7.4 : 8.6, sp = lerp(1.7, 4.6, grip), T = [h(L, -sp), h(L + 1.4, 0), h(L, sp)]; prPart(); prPoly([h(-1.4, -1), T[0], h(L - 1.6, -sp * 0.5), T[1], h(L - 1.6, sp * 0.5), T[2], h(-1.4, 1)], R, 0.5); for (const e of T) { prLine(f, e, R.d, true); prDot(e, R.h); }
}
// a wing: the arm out to E, W, H, and the quills off it. v: five offsets (arm, forearm, hand, last quill, first quill). under: we're looking at the underneath of it
function gulWing(S, v, under, far, ruf) {
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y }), E = add(S, v[0]), W = add(E, v[1]), H = add(W, v[2]), R = GUL_R, F = far ? 'F' : '', up = under ? R['un' + F] : R['up' + F], cv = under ? R['unC' + F] : R['cov' + F], an = q => Math.atan2(q.y, q.x) / D2R, ln = q => Math.hypot(q.x, q.y), aP = an(v[3]), LP = ln(v[3]), aS = an(v[4]), LS = ln(v[4]), d = ((aP - aS) % 360 + 540) % 360 - 180, dir = k => aS + d * k;
  for (let i = 7; i >= 0; i--) {          // (the long ones, black from half way, a white spot near the end of the first few)
    const k = i / 7, at = clbMix(W, H, 0.08 + 0.92 * k), g = dir(0.42 + 0.58 * k) + (hash2(i, 3, 7) - 0.5) * 14 * ruf, L = LP * (0.62 + 0.38 * Math.sin(Math.PI * (0.16 + 0.42 * k))), u = castAt(at, g); sfkFeather(at, g, L, 2.7, up, 0, 0.4); prPart(); prNoRim(); const b0 = lerp(0.78, 0.4, k); prPoly([u(L * b0, -2.4), u(L * 0.86, -2.2), u(L * 1.02, 0), u(L * 0.86, 2.2), u(L * b0 + 2, 2.4)], far ? R.blk : R.blk, 0.6); if (i > 3) { prDot(u(L * 0.88, -0.6), GUL_E.M); prDot(u(L * 0.88 - 1, -0.6), GUL_E.M); if (!far) prDot(u(L * 0.88, 0.4), GUL_E.m); }
  }
  for (let i = 8; i >= 0; i--) { const k = i / 8, q = k < 0.3 ? clbMix(S, E, 0.2 + k * 2.6) : clbMix(E, W, (k - 0.3) / 0.7), g = dir(0.42 * k) + (hash2(i, 5, 7) - 0.5) * 12 * ruf, L = LS * (0.9 + 0.14 * k); sfkFeather(q, g, L, 2.9, up, 0, 0.9); const u = castAt(q, g); prPart(); prNoRim(); prCap(u(L * 0.86, -1.6), u(L * 0.92, 1.6), 1.7, 1.5, far ? R.unCF : R.wh); }
  for (let i = 12; i >= 0; i--) { const k = i / 12, q = k < 0.25 ? clbMix(S, E, k * 4) : k < 0.65 ? clbMix(E, W, (k - 0.25) / 0.4) : clbMix(W, H, (k - 0.65) / 0.35); sfkFeather(q, dir(k * 0.9), LS * 0.56 * (1 - 0.3 * k), 2.7, cv, 0, 0.9); }
  prPart(); prChain([S, E, W, H], [4, 3.4, 2.7, 1.3], cv); wndStrokes(cv, dir(0.4) * D2R, { len: 4, wid: 1, seed: 6 });
}
// the angles of a pose and the beat of a flap, put together: five offsets
function gulVec(p, t, far) {
  const a = p.ba + p.tip * 0.4, L = [12, 18, 13, 27, 13].map((n, i) => n * (i === 4 ? 1 : p.wl)), A = [p.w1, p.w2, p.w3, p.wp, p.ws], m = far && p.fm > 0.5, out = [], ph = t * p.wr * TAU + (far ? 0.12 : 0), V = [0, -0.35, -0.8, -1.25].map(s => Math.sin(ph + s)), B = [[-2, 12, V[0]], [-3, 17, V[1]], [-7, 11, V[2]], [-17, 21, V[3]], [-13, 2, V[0] * 0.8 - 0.4]], u0 = castAt({ x: 0, y: 0 }, a);
  for (let i = 0; i < 5; i++) { const g = m ? 360 - A[i] : A[i] + (far ? 7 : 0), q = castAt({ x: 0, y: 0 }, a + g)(L[i]), b = u0(B[i][0], -B[i][1] * B[i][2]); out.push(clbMix(q, b, p.wf)); } return out;
}
// what's on the string: each hangs from a place round the front of its neck and swings by itself
const GUL_LOOT = [[0.12, 3, 'key'], [0.5, 4, 'spoon'], [0.9, 2, 'ring']];
function gulLoot2(p, G) {
  const N = clbMix(G.neck, gulHeadAt(p, G), 0.22), dx = p.hx, dy = p.hy, D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D, A = { x: N.x - nx * 8, y: N.y - ny * 8 }, B = { x: N.x + nx * 8.4, y: N.y + ny * 8.4 }, S = clbHang(A, B, 4, 12).map((q, i) => ({ x: q.x + p.lsx * 0.25 * Math.sin(Math.PI * i / 12), y: q.y + p.lsy * 0.25 * Math.sin(Math.PI * i / 12) })); for (let i = 1; i < S.length; i++) { prLine(S[i - 1], S[i], GUL_R.str, true); if (i % 3 === 0) prDot(S[i], GUL_R.strL); }
  for (const [k, L, w] of GUL_LOOT) {
    const s = S[Math.round(k * 12)], lx = p.lsx * (0.7 + 0.5 * k), ly = 8 + p.lsy, m = Math.hypot(lx, ly) || 1, an = Math.atan2(ly, lx) / D2R, u = castAt(s, an); void m; prLine(s, u(L), GUL_R.strL, true); prPart(); const R = GUL_R;
    if (w === 'key') { prEll(u(L + 2), 2.3, 2.3, R.gold); prDot(u(L + 2), R.str); prCap(u(L + 4), u(L + 10), 0.9, 0.9, R.gold); prCap(u(L + 9, 0), u(L + 9, 2.4), 0.8, 0.8, R.gold); prCap(u(L + 7, 0), u(L + 7, 1.8), 0.7, 0.7, R.gold); }
    if (w === 'spoon') { prCap(u(L), u(L + 8), 0.9, 0.8, R.sil); prPart(); prPoly([u(L + 7, -1), u(L + 9, -2.7), u(L + 12, -2.9), u(L + 14.4, -1.2), u(L + 14.4, 1.2), u(L + 12, 2.9), u(L + 9, 2.7), u(L + 7, 1)], R.sil, 0.8); prLine(u(L + 9.4, -1), u(L + 12.4, -1.2), R.sil.h, true); prDot(u(L + 11.6, 1.2), R.sil.d); }
    if (w === 'ring') { prEll(u(L + 2.4), 2.6, 2.6, R.gold); prDot(u(L + 2.4), GUL_NT[1]); prDot(u(L + 3), GUL_NT[1]); prPart(); prEll(u(L + 5.4), 1.4, 1.4, R.red); }
  }
}
// a bottle, its neck at c, hanging along ang. full: how much is left in it
function gulBottle(c, ang, bi, full = 1) {
  const R = GUL_BT[bi] || GUL_BT[1], u = castAt(c, ang), G = GUL_R; if (bi === 5) { const m = u(6); prPart(); prEll(m, 5, 5, R); for (let i = 0; i < 4; i++) { const g = i * 90 + 20, s = castAt(m, g); prPart(); prNoRim(); prPoly([s(4, -1.4), s(8.5, 0), s(4, 1.4)], R, 0.4); } prDot(clbOff(m, -1.6, -1.8), GUL_E.M); prDot(clbOff(m, -0.6, -1.8), GUL_E.M); return; }
  prPart(); prCap(u(-1.4), u(1), 1.5, 1.5, G.cork); prPart(); prCap(u(1.4), u(5), 1.8, 1.8, G.sil); prPart(); prPoly([u(4, -2), u(6.4, -4.8), u(13, -5), u(14.2, -3.6), u(14.2, 3.6), u(13, 5), u(6.4, 4.8), u(4, 2)], R, 1); if (full < 0.95) { prPart(); prNoRim(); prPoly([u(4.4, -1.8), u(6.6, -4), u(lerp(6.6, 13.4, 1 - full), -4), u(lerp(6.6, 13.4, 1 - full), 4), u(6.6, 4), u(4.4, 1.8)], G.sil, 0.6); } prLine(u(7, -3), u(11.4, -3.2), R.h, true); prDot(u(12, 2.4), R.l); prPart(); prNoRim(); prCap(u(2, -1.9), u(2, 1.9), 0.8, 0.8, G.cork);
}
function gulHeadDraw(p, H) {
  const R = GUL_R, h = castAt(H, p.ha + p.tip), y = p.be * 78 * D2R, s = Math.sin(y), c = Math.cos(y), bx = 5.6 * c, by = 2 * s, L = 14 * lerp(1, 0.44, p.be), o = p.bo * D2R;
  if (p.ruf > 0.25) for (const [a, l] of [[-150, 6], [-128, 7], [-106, 6]]) { prPart(); prNoRim(); const e = castAt(h(-2, -3), p.ha + a)(l * p.ruf + 1); prCap(h(-2, -3), e, 1.6, 0.5, R.pale); }
  clbLimb([h(-3, 0.2), h(0.2, -0.6), h(3.4 * c, 0.2)], [7, 7, 5.6], (x, z, l) => GUL_NT[clamp(Math.round(l * 5.2 + (hash2(Math.floor(x / 2), Math.floor(z / 2), 8) - 0.5) * 0.7), 1, 5)]);
  // the bill: heavy, a hook on it, a red spot underneath. Shut it's one shape; open, two
  const top = castAt(h(bx, by - 0.6), p.ha + p.tip - (o / D2R) * 0.35 + p.be * 34), bot = castAt(h(bx, by + 0.9), p.ha + p.tip + (o / D2R) * 0.65 + p.be * 34);
  prPart(); prPoly([bot(-1, -0.8), bot(L * 0.86, -0.6), bot(L * 0.92, 0.8), bot(L * 0.7, 2.2), bot(L * 0.3, 1.9), bot(-1, 1.9)], R.bill, 0.6); prDot(bot(L * 0.72, 1.1), R.red.m); prDot(bot(L * 0.72 - 1, 1.1), R.red.l); prDot(bot(L * 0.72 - 1, 1.9), R.red.m);
  prPart(); prPoly([top(-1.4, -2.4), top(L * 0.5, -2.7), top(L * 0.86, -2.2), top(L + 0.6, 0), top(L * 0.98, 2), top(L * 0.86, 0.9), top(-1, 1)], R.bill, 0.7); prLine(top(0, -1.6), top(L * 0.7, -1.8), R.bill.h, true); prDot(top(L * 0.34, -0.7), R.bill.d); prDot(top(L * 0.34 + 1, -0.7), R.bill.d); if (o < 0.05) prLine(top(0, 0.8), top(L * 0.82, 0.8), R.bill.d, true);
  // the good eye: yellow, a red rim, and a brow like a shelf. It goes round the back as the head turns
  const E = h(1.6 - 6.4 * s, -1.8), px = (c0, G) => G.forEach((r, z) => [...r].forEach((k, x) => { if (GUL_E[k]) prDot(clbOff(c0, x - 2, z - 2), GUL_E[k]); })); if (p.be < 0.8) { px(E, ['.rrr.', 'ryyyr', 'rybYr', '.ryr.']); const b = castAt(E, p.ha + p.tip + 16); prLine(b(-3.6, -2.4), b(4.4, -1.4), GUL_E.k, true); prLine(b(-3.6, -3.4), b(3.4, -2.4), GUL_E.brow, true); prLine(b(-3, -4.4), b(3.4, -3.4), GUL_NT[2], true); }
  // the bad one: no black in it at all, and the scar goes from the top of its head to its cheek
  if (p.be > 0.3) { const k = clamp((p.be - 0.3) / 0.5, 0, 1), B = h(1.4 + 3.6 * s - 1, -1.6); if (k > 0.4) px(B, ['.ddd.', 'dMMmd', 'dMmmd', '.dmd.']); else px(B, ['.dd..', '.Mm..', '.mm..']); prLine(clbOff(B, -2, -6), clbOff(B, 2, 5), GUL_E.s, true); const b = castAt(B, p.ha + p.tip - 14); prLine(b(-3, -3), b(3, -3), GUL_E.brow, true); }
}
function gulDraw(p, st) {
  const G = gulBody(p), { u } = G, H = gulHeadAt(p, G), F = gulFeet(p), K = GUL_R, t = p.gt || 0, shut = p.fd > 0.5, vN = shut ? null : gulVec(p, t, false), vF = shut ? null : gulVec(p, t, true), hi = v => v[0].y + v[1].y + v[2].y < 0; prBegin(-130, -170, 130, 60);
  if (!shut) gulWing(clbOff(G.sh, 3, -1), vF, !hi(vF) || p.fm > 0.5, true, p.ruf);
  gulLeg(clbOff(G.hip, 3, 0), F.f, K.legF, p, true);
  // the tail: a short white fan
  for (let i = 5; i >= 0; i--) sfkFeather(u(-14, 0 + i * 0.4), p.ba + 180 + (i - 2.5) * (3 + p.tf * 0.5), 15, 2.6, i % 2 ? K.pale : K.wh, 0, 0.9);
  const m = (a, b, c, d, r, q, z) => { const A = u(a, b), B = u(c, d); return [A.x, A.y, B.x, B.y, r, q, z]; }; wndSculpt([{ m: [m(-13, 0, 0, 1, 5, 9.6, 0), m(-1, 1, 9, 0, 10, 8.4, 0.6), m(8, -1, 12, -3, 7.6, 6.6, 0.8)], k: 0.5, fur: (p.ba + 178) * D2R, len: 5, tuft: 1 + Math.round(p.ruf * 5) }], GUL_T, { ax: G.c.x, ay: G.c.y, step: 2.6 });
  // what it's been sitting in
  for (let i = 0; i < 26; i++) { const a = hash2(i, 1, 9) * 24 - 12, b = 3 + hash2(i, 2, 9) * 6.4 - Math.abs(a) * 0.12, q = u(a, b); if (i < 9) prDot(q, GUL_GR[i % 3]); else if (i < 16) prDot(q, GUL_T[3]); }
  // neck
  const nk = [G.neck, clbMix(G.neck, H, 0.5), H]; clbLimb([u(7, -1), nk[0], { x: nk[1].x - (p.hy < 0 ? 1.5 : 0), y: nk[1].y }, H], [8, 7.4 + p.ruf, 6 + p.ruf * 1.6 + p.gp * 1.8, 5.4], (x, y, l) => GUL_NT[clamp(Math.round(l * 5.4 + (hash2(Math.floor(x / 2), Math.floor(y / 3), 6) - 0.5) * 0.9), 0, 5)]);
  if (p.ruf > 0.3) for (let i = 0; i < 6; i++) { const q = clbMix(u(6, -7), H, i / 7), an = p.ba - 128 + i * 6; prPart(); prNoRim(); prCap(q, castAt(q, an)(3 + 6 * p.ruf), 1.5, 0.5, K.pale); }
  gulLeg(G.hip, F.n, K.leg, p, false);
  if (p.bt === 1 && p.bi) { const c = clbMix(F.n, F.f, 0.5); gulBottle(clbOff(c, 1, 0), 90 - p.lsx * 5, p.bi, 1); }
  if (shut) { // the wing shut: a slate back, a white crescent, and black ends crossed over its tail
    const far = [u(-4, -7), u(-24, -5.6), u(-33, -4.6), u(-24, -2.4), u(-8, -1)]; prPart(); prPoly(far, K.blk, 0.7); prPart(); prPoly([u(-6, -4), u(-22, -2), u(-31.5, 0.4), u(-22, 2.2), u(-8, 3)], K.blk, 0.7); for (const k of [0, 1, 2]) { prPart(); prNoRim(); prCap(u(-19 - k * 4, 0.4 - k * 0.1), u(-20.6 - k * 4, 0.7), 0.9, 0.7, K.wh); }
    prPart(); prPoly([u(9, -6.4), u(3, -10.4), u(-7, -9.6), u(-15, -6), u(-20, -1.4), u(-13, 2.6), u(-3, 4.2), u(5, 2.6), u(9.6, -1)], K.cov, 1.6); wndStrokes(K.cov, (p.ba + 172) * D2R, { len: 7, wid: 1.1, seed: 5 }); for (let i = 0; i < 5; i++) sfkFeather(u(-3 - i * 2.4, -5 + i * 1.3), p.ba + 166 - i * 3, 12 - i * 0.6, 2.4, K.up, 0, 0.9); for (let i = 0; i < 4; i++) { const q = u(-13.4 - i * 1.6, -3.6 + i * 1.9); prPart(); prNoRim(); prCap(q, castAt(q, p.ba + 150)(2.6), 1.3, 0.9, K.wh); }
    for (let i = 0; i < 3; i++) sfkFeather(u(5 - i * 4, 1.4 + i * 0.3), p.ba + 172, 9, 2, K.cov, 0, 0.9);
  }
  gulLoot2(p, G); if (p.bt === 2 && p.bi && p.ba2 > 0.5) { const q = castAt(H, p.ha + p.tip)(15); gulBottle(q, p.ha + p.tip - 4, p.bi, 1 - 0.95 * p.gp); } gulHeadDraw(p, H); if (p.bt === 2 && p.bi && p.ba2 <= 0.5) { const q = castAt(H, p.ha + p.tip)(15, 1); gulBottle(q, 96 - p.lsx * 4, p.bi, 1); }
  if (!shut) gulWing(G.sh, vN, hi(vN) && p.fm <= 0.5, false, p.ruf); a4Lit('shore');
}
sfkArt('gull', GUL_POSES, gulDraw, { rim: '#fff4d8', piv: 20 + GUL_UP, hitY: 24 + GUL_UP, stride: 24, smooth: { hold: { ha: 0.5, hy: 0.6 } },
  wants: v => v.u.gulHas, wantPose: () => 'have',
  live(p, q, k, v, t, M) {
    // it shuffles; it looks you over with one eye and then with the other; now and then it shakes itself out from the head down
    p.by += 0.5 * Math.sin(q * 1.5); const c = q % 11, z = (a, b, e = 0.16) => smooth(clamp((c - a) / e, 0, 1)) * (1 - smooth(clamp((c - b) / e, 0, 1))) * k; void M;
    const L = z(2.2, 5.0); p.be += 0.95 * L; p.hx += 2.5 * L; p.ha -= 3 * L; const B = z(5.6, 6.3, 0.1); p.ha -= 14 * B; p.hy -= 2.5 * B; const S = z(8.2, 9.1, 0.12); p.ruf = Math.max(p.ruf, S); p.ba += S * 7 * Math.sin(c * 42); p.ha += S * 16 * Math.sin(c * 42 - 1); p.tf += 14 * S; const N = z(7.0, 7.6, 0.08); p.nx += 3 * N; p.by -= 0; if (c > 10 && c < 10.7) { const s = Math.sin((c - 10) / 0.7 * Math.PI); p.ny += 5 * s * k; p.lean += 2 * s * k; }
  },
  state(v, p, t, a) {
    p.gt = t; const W = View.F, mine = a && a.actor === v.u, L = v.u.gulHas || (mine && a.id === 'gulUse' ? a.gulL : null); if (L) p.bi = L.id ? GUL_TAKES.indexOf(L.id) + 1 : 5; else p.bi = 0; if (mine && a.id === 'gulSnatch' && v.u.gulHas && t > a.lastL) p.bt = 1; else if (mine && a.id === 'gulUse') { const s = t - a.t0; p.bt = s < 0.5 ? 1 : s < 0.8 ? 2 : s < 1.26 ? 0 : s < 1.98 ? 2 : 0; } if (p.bt !== 1 && p.bt !== 2) p.bt = p.bt > 1.5 ? 2 : p.bt > 0.6 && L ? 1 : 0; void W;
    if (p.wf > 0.05) { const b = Math.sin(t * p.wr * TAU + 1.9) * p.wf; p.by += 3.2 * b; p.hy -= 1.6 * b; } if (p.wg > 0) { const s = Math.sin(p.wk * TAU) * p.wg * (1 - p.tk); p.ba += 5 * s; p.hx += 3 * Math.abs(s) - 1; p.lean += 2 * s; }
    if (L && !mine) { p.bx += 9 * Math.sin(t * 1.3) * (1 - p.fd); p.by += 6 * Math.sin(t * 2.6) * (1 - p.fd); }
    // the string and what's on it, on a spring
    const S = v.gulS || (v.gulS = { x: 0, y: 0, vx: 0, vy: 0, t, px: v.x, py: v.lift || 0 }), dt = clamp(t - S.t, 0, 0.05), n = Math.max(1, Math.round(dt * 120)), G = gulBody(p), X = v.x + (p.fl > 0.5 ? -1 : 1) * G.neck.x, Y = (v.lift || 0) + G.neck.y, m = p.fl > 0.5 ? 1 : -1, ax = clamp((X - S.px) * m, -14, 14), ay = clamp(Y - S.py, -14, 14); S.t = t; S.px = X; S.py = Y; for (let i = 0; i < n && dt > 0; i++) { S.vx += (ax / n) * 26 - S.x * 1.9 - S.vx * 0.085; S.vy += -(ay / n) * 20 - S.y * 2.2 - S.vy * 0.1; S.x += S.vx / 120; S.y += S.vy / 120; } S.x = clamp(S.x, -14, 14); S.y = clamp(S.y, -15, 6); p.lsx = S.x; p.lsy = S.y;
    v.gulTp = jgWorld(v, p, gulTip(p)); v.gulHd = jgWorld(v, p, gulHeadAt(p, G)); const f = gulFeet(p); v.gulFt = jgWorld(v, p, clbMix(f.n, f.f, 0.5)); const vN = gulVec(p, t, false), E = vN.slice(0, 4).reduce((q, b) => ({ x: q.x + b.x, y: q.y + b.y }), G.sh); v.gulWt = jgWorld(v, p, E); v.gulSh = jgWorld(v, p, G.sh);
  },
  art: { tall: 44 + GUL_UP, wide: 48, front: 18, mass: 0.7, face: { x: 16, y: -36 - GUL_UP }, hitX: 2, hurt: (h, p) => ({ ba: p.ba - 26, bx: p.bx - 6, hx: p.hx - 7, hy: p.hy, ha: p.ha - 34, ruf: 1 }) } });
// lower than its post it's the body that comes down, so what's on the floor under it is under it
{ const l0 = ART.gull.liftOf; ART.gull.liftOf = function (p, v, t, a) { const L = l0.call(this, p, v, t, a); if (!L) return L; const H = GUL_UP - L.y; if (H < GUL_UP) { p.up = Math.max(0, H); L.y = -Math.min(0, H); } return L; }; }
