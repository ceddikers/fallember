'use strict';
// THE DOORMAN's body (moves: doorman-moves.js; effects: doorman-fx.js). Plan 46, section 5.2; the look approved 2026-12-13
// (tools/ashflats-concept.js, docs/look/foes/common46/ashflats-looks.png), taken to pieces here so it can move.
//
// A big stooped man wrapped in grey cloth, and the front door of his house in its frame. The frame is a flat thing standing in a
// real space: it can be turned (yw), tipped forward (la) and rolled (ro), and the door in it swings on its own hinges (op).
//
// Pose channels (x+ toward the party, y down):
//   bx by tor   his body off to one side, up (+), and leaning forward, degrees      Ax Ay Ar Bx By Br   near foot, far foot      go  walking
//   hx hy ha    the head off the neck, its tip        sw  the skirts of the coat swung, degrees        tl  the loose end of his scarf lifted
//   ns          1 the near hand on the frame's post, else it's at rHx rHy from its shoulder
//   lt lk ln    the far hand on the beam / on the edge of the door / on the knocker, else at lHx lHy from its shoulder
//   dx dy       the frame off where it stands       yw la ro   turned toward the party, tipped forward, rolled
//   op          the door: 0 shut, + open toward the party, - open toward him        us   1: as open as the fight has it (state())
//   fz          1 the frame's in front of him, 0 behind      th  1 he's inside the doorway (and only shows through it)
//   gl gw       the light round the edges of the door, and how near white it is      es  his eyes in the letter slot      kn  the knocker swung

const DMN = { pal: { k: '#0c0a0c', d: '#1c191c', D: '#343034', g: '#575156', G: '#857d80', L: '#b8aeac', e: '#060406', i: '#ffd27a', I: '#fff6d8' }, ramps: {
  cloth: ['#131114', '#2c282c', '#504a4e', '#8b8284'], clothF: ['#0c0b0d', '#1c191c', '#343034', '#565052'], wrap: ['#1d1a1d', '#484246', '#7c7476', '#b8aeac'], under: ['#0b090a', '#191516', '#2c2526', '#473d3c'],
  oak: ['#120a07', '#2d1a10', '#54341f', '#8a5c38'], oakB: ['#0c0706', '#1c110c', '#352116', '#573a26'], iron: ['#08080b', '#1b1b21', '#383941', '#74757f'], brass: ['#5a3408', '#b87a18', '#ffc94a', '#fff6cc'], boot: ['#0a0707', '#1c1412', '#352721', '#5c463a'], hot: ['#7a1a04', '#d8480c', '#ff9430', '#ffe49a'],
} };
const DMN_HEAD = ['................', '.....DDDDDd.....', '...DGGLLLGGDd...', '..DGLLLLGGGGDd..', '..gGGLGGGGDDDDd.', '.dDDgGGGgDDgGGd.', '.dGGDDDDDgGLLGD.', '.dgGGGgDgGGGGDk.', '.dDDggDkeeeeeek.', '.dgDDDkeeiIeeIk.', '.dGGgDDkeeeeeek.', '.dDgGGGDkDDDDkD.', '..dDDgGLGGDGGLG.', '..dgGDDDgGGGGDd.', '...dDGGgDDDgDd..', '....dddDGGgdd...'];
const DMN_W = 41, DMN_H = 81;          // the frame: how wide, how high
const DMN_FIRE = ['#6e1404', '#b83608', '#e0640e', '#f49a30', '#ffd488'].map(PK);
const dmnP = L => L.map(([x, y]) => ({ x, y }));

// ---------------------------------------------------------------- drawing
// a sheet of something hung from B: A across, T up its height, both any way round in the picture. k: how much shorter its far edge
// is. fn(u across 0..1, v down 0..1) gives a packed colour, or 0 for nothing
function dmnSheet(B, A, T, k, fn) {
  const C = [B, { x: B.x + A.x, y: B.y + A.y }, { x: B.x + T.x, y: B.y + T.y }, { x: B.x + A.x + T.x, y: B.y + A.y + T.y }], [x0, y0, x1, y1] = prBox(Math.min(...C.map(c => c.x)) - 1, Math.min(...C.map(c => c.y)) - 1, Math.max(...C.map(c => c.x)) + 1, Math.max(...C.map(c => c.y)) + 1), D = A.x * T.y - A.y * T.x; prPart(); if (Math.abs(D) < 60) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5 + PR.ox - B.x, Y = y + 0.5 + PR.oy - B.y, u = (X * T.y - Y * T.x) / D; if (u < 0 || u > 1) continue; const w = (A.x * Y - A.y * X) / D / (1 - k * u); if (w < 0 || w > 1) continue; const c = fn(u, 1 - w), i = y * PR.SW + x; if (c) { PR.col[i] = c; PR.id[i] = PR.cur; } }
}
const dmnQ = (B, A, T, k) => (u, v) => { const w = (1 - v) * (1 - k * u); return { x: B.x + A.x * u + T.x * w, y: B.y + A.y * u + T.y * w }; };
// the door's own planks, worked out once: 80 by 160 cells of [tone 0..3 | 4.. hot | -1 burnt away], outside and inside
let DMN_OAK = null;
function dmnOak() {
  if (DMN_OAK) return DMN_OAK; const W = 80, H = 160, N = 5, T = hmlTile(), nz = (x, y, s) => T[0][((Math.floor(y * 6) + s * 13) % 96 + 96) % 96 * 96 + ((Math.floor(x * 6) + s * 29) % 96 + 96) % 96], O = [new Int8Array(W * H), new Int8Array(W * H)];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i + 0.5) / W, v = (j + 0.5) / H, x = u * 38, y = v * 78, o = j * W + i, r = Math.hypot((1 - u) * 1.15, v * 2.3) - 0.2 - nz(u * 7, v * 12, 5) * 0.12; if (r < 0) { O[0][o] = O[1][o] = -1; continue; } if (r < 0.03) { O[0][o] = O[1][o] = r < 0.014 ? 6 : 5; continue; }
    const k = u * N, p = Math.floor(k), f = (k - p) * 7.6; if (f < 1 && p > 0) { O[0][o] = O[1][o] = 0; continue; }
    const g = nz(x * 0.9 + p * 9, y / 9 + p * 5, 21), fine = hash2(Math.floor(x), Math.floor(y / 5) + p * 7, 3); let b = 1 + (hash2(p, 4, 9) > 0.5 ? 1 : 0) + (g > 0.66 ? 1 : g < 0.33 ? -1 : 0); if (fine > 0.86) b--; if (f < 2.1) b++; const ch = r < 0.34 + nz(x / 5, y / 5, 8) * 0.3; if (ch) b -= 1.4; if (v > 0.9) b -= 0.8; if (v < 0.025 || v > 0.985) b = 0;
    O[0][o] = O[1][o] = clamp(Math.round(b), 0, 3); if (ch && r < 0.2 && hash2(Math.floor(x / 2), Math.floor(y / 2), 6) > 0.86) O[0][o] = 4;
  }
  return (DMN_OAK = O);
}
// the door: hinged at B, A across to its free edge, T up. back: we see the inside of it. lit: firelight on it; kn: the knocker's swing
function dmnDoor(B, A, T, k, R, o = {}) {
  const X = dmnOak()[o.back ? 1 : 0], O = o.back ? R.oakB : R.oak, C = [O.d, O.m, O.l, O.h, R.hot.d, R.hot.m, R.hot.l], L = [R.oakB.l, R.oak.l, R.oak.h, R.hot.l, R.hot.m, R.hot.l, R.hot.h], lit = o.lit || 0, q = dmnQ(B, A, T, k);
  // (its edge: it's as thick as a thumb)
  const e = { x: o.n.x * 3, y: o.n.y * 3 }; prPart(); prPoly([q(1, 0.1), q(1, 1), ntOff(q(1, 1), e.x, e.y), ntOff(q(1, 0.1), e.x, e.y)], R.oakB, 0.2);
  dmnSheet(B, A, T, k, (u, v) => { const c = X[Math.min(159, Math.floor(v * 160)) * 80 + Math.min(79, Math.floor(u * 80))]; if (c < 0) return 0; if (lit > 0 && c < 4) { const g = lit * (0.4 + 0.6 * u) + c * 0.12; return g > 0.85 ? L[c] : g > 0.6 ? O.h : C[Math.min(3, c + (g > 0.35 ? 1 : 0))]; } return C[c]; });
  const wide = Math.hypot(A.x, A.y); if (wide < 7) return q;
  if (o.back) { for (const v of [0.22, 0.52, 0.84]) { const r = v < 0.3 ? 0.66 : 0.96; prPart(); prPoly([q(0.04, v - 0.045), q(r, v - 0.045), q(r, v + 0.045), q(0.04, v + 0.045)], R.oakB, 0.4); prLine(q(0.06, v - 0.035), q(r - 0.02, v - 0.035), lit > 0.5 ? R.hot.m : R.oakB.h, true); } return q; }
  for (const v of [0.25, 0.84]) {          // two long iron straps, split at the end, and their nails
    const z = v < 0.5 ? 0.66 : 0.78; prPart(); prPoly([q(0, v - 0.026), q(z, v - 0.016), q(z, v + 0.016), q(0, v + 0.026)], R.iron, 0.5); prLine(q(0.02, v - 0.018), q(z, v - 0.01), R.iron.h, true);
    for (const s of [-1, 1]) { prPart(); prChain([q(z, v), q(z + 0.1, v + 0.03 * s), q(z + 0.13, v + 0.055 * s)], [1.1, 1, 0.7], R.iron); } for (const c of [0.12, 0.34, 0.54]) prDot(q(c, v), R.iron.h);
  }
  prPart(); prPoly([q(0.25, 0.6), q(0.73, 0.6), q(0.73, 0.665), q(0.25, 0.665)], R.brass, 0.3); prLine(q(0.26, 0.605), q(0.72, 0.605), R.brass.h, true); const es = o.es || 0; for (const c of es > 0.3 ? [0.618, 0.628, 0.638, 0.648] : [0.625, 0.638]) prLine(q(0.31, c), q(0.67, c), R.iron.d, true);
  if (es > 0.5) for (const c of [0.4, 0.55]) { const z = q(c + (o.ex || 0), 0.633); prDot(z, PK('#fff6d8')); prDot(ntOff(z, 1, 0), PK('#ffd27a')); }
  const c = q(0.49, 0.385), f = wide / 38, kn = o.kn || 0; prPart(); prEll(ntOff(c, 0, -2.4), Math.max(1, 3.1 * f), 2.7, R.brass); prDot(ntOff(c, -1, -3.4), R.brass.h);
  prPart(); const P = []; for (let i = 0; i <= 14; i++) { const a = (-90 + i * 360 / 14) * D2R; P.push({ x: c.x + Math.cos(a) * 4.4 * f + kn * 3 * (1 + Math.sin(a)), y: c.y + 4 + Math.sin(a) * 5.2 - kn * 2.4 * (1 + Math.sin(a)) }); } prChain(P, P.map(() => 1.25), R.brass); prPart(); prEll({ x: c.x + kn * 6, y: c.y + 9 - kn * 4.6 }, 2, 1.7, R.brass); prDot({ x: c.x + kn * 6 - 1, y: c.y + 8 - kn * 4.6 }, R.brass.h); for (const [x, y] of [[-4, 1], [-5, 3], [-5, 4]]) prDot(ntOff(c, x * f, y), R.brass.h);
  return q;
}
// a post of the frame: from its foot a, up T
function dmnPost(a, T, w, W, s, lit = 0) { const l = Math.hypot(T.x, T.y) || 1, n = { x: -T.y / l * w, y: T.x / l * w }, X = hmlTile()[0], C = [W.d, W.m, W.l, W.h]; dmnSheet({ x: a.x - n.x, y: a.y - n.y }, { x: n.x * 2, y: n.y * 2 }, T, 0, (u, v) => { const g = X[(Math.floor(v * 60) + s * 17) % 96 * 96 + (Math.floor(u * 12) + s * 31) % 96]; return C[clamp(Math.round(1.6 - u * 1.2 + (g > 0.62 ? 1 : g < 0.32 ? -1 : 0) - (v > 0.93 ? 1 : 0) + lit * u * 2.4), 0, 3)]; }); }
// the beam over them, out past both posts, splintered at its ends
function dmnBeam(a, b, up, R) {
  const A = { x: b.x - a.x, y: b.y - a.y }, l = Math.hypot(A.x, A.y) || 1, d = { x: A.x / l, y: A.y / l }, ul = Math.hypot(up.x, up.y) || 1, U = { x: up.x / ul, y: up.y / ul }, u = (p, x, y) => ({ x: p.x + d.x * x - U.x * y, y: p.y + d.y * x - U.y * y });
  prPart(); prPoly([u(a, -7, 1), u(a, -4, -6), u(a, 4, -7), u(b, 2, -6), u(b, 9, -4), u(b, 6, -2), u(b, 12, -1), u(b, 5, 0), u(b, 0, 2), u(a, 0, 2), u(a, -11, 3)], R.oak, 0.6); prStrokes(R.oak, Math.atan2(A.y, A.x), { len: 11, wid: 1, seed: 6, clump: 0.3 }); prLine(u(a, -3, -5), u(b, 2, -5), R.oak.h, true); prDot(u(b, 11, -1), R.hot.l); prDot(u(b, 10, -1), R.hot.m); prDot(u(b, 8, -4), R.hot.l);
}
// fire along limbs of points: one body, hottest in the middle of it, its edge torn and climbing. k: how much of it there is
function dmnFire(S, q, k = 1, seed = 1) {
  if (k <= 0.04) return; const [A, B] = hmlTile(), N = 96, z = Math.floor(q * 60); for (const [P, r] of S) for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], ra = r[i] * k, rb = r[i + 1] * k, m = Math.max(ra, rb) * 1.5 + 2, dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, [x0, y0, x1, y1] = prBox(Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m * 1.5, Math.max(a.x, b.x) + m, Math.max(a.y, b.y) + m); prPart(); prNoRim();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5 + PR.ox - a.x, Y = y + 0.5 + PR.oy - a.y, t = clamp((X * dx + Y * dy) / L, 0, 1), ey = Y - dy * t, R = lerp(ra, rb, t) * (ey < 0 ? 1.5 : 0.8), d = 1 - Math.hypot((X - dx * t) * (ey < 0 ? 1 + 0.5 * clamp(-ey / R, 0, 1) : 1), ey) / R; if (d < -0.1) continue; const n = A[((y + PR.oy + 960 + z) % N) * N + (x + PR.ox + 960 + seed * 17) % N], g = B[((y + PR.oy + 960 + (z >> 1) * 3) % N) * N + (x + PR.ox + 960) % N], h = d + (n - 0.5) * 0.75 + (g - 0.5) * 0.2; if (h < 0.14) continue; const j = y * PR.SW + x, c = h > 0.92 ? 4 : h > 0.66 ? 3 : h > 0.42 ? 2 : h > 0.25 ? 1 : 0; PR.col[j] = DMN_FIRE[c]; PR.id[j] = SMEAR; }
  }
}
// a hand wound in cloth, shut on something
function dmnHand(h, R, W = null) { const C = W || R.wrap; prPart(); prEll(h, 4.4, 3.9, C); for (const k of [-2.6, -0.4, 1.8]) prLine(ntOff(h, 0.6, k), ntOff(h, 4, k + 0.3), C.d, true); prLine(ntOff(h, -3, -2), ntOff(h, 1, -3), C.h, true); }
function dmnArm(s, e, h, R, far) {          // a heavy sleeve, then a forearm wound in strips
  const W = far ? R.clothF : R.cloth, C = far ? R.clothF : R.wrap; prPart(); prCap(s, e, 8.2, 6.4, W); prStrokes(W, Math.atan2(e.y - s.y, e.x - s.x), { len: 9, wid: 1, seed: 5, clump: 0.2 }); prPart(); prCap(e, h, 5.6, 4.2, C); const u = castAt(e, Math.atan2(h.y - e.y, h.x - e.x) / D2R), L = Math.hypot(h.x - e.x, h.y - e.y); for (let k = 0; k < L; k += 3.6) { prLine(u(k, -5.6), u(k + 2.4, 5.6), C.d, true); prLine(u(k + 1, -4), u(k + 1.8, -1), C.h, true); }
}
function dmnMute(W, s) { const X = hmlTile()[0]; for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] === PR.cur && PR.col[i] === W.h && X[((y * 2 + s * 9) % 96) * 96 + (x * 3 + s * 5) % 96] < 0.6) PR.col[i] = W.l; } }

// ---------------------------------------------------------------- poses
const DMN_BASE = { adv: 0, fl: 1, bx: 0, by: 0, tor: 0, go: 0, Ax: -25, Ay: 0, Ar: 0, Bx: -3, By: 0, Br: 0, rHx: 24, rHy: 28, lHx: 8, lHy: 30, hx: 0, hy: 0, ha: 8, sw: 0, tl: 0, ns: 1, lt: 1, lk: 0, ln: 0, dx: 0, dy: 0, yw: 22, la: 0, ro: 0, op: 0, us: 1, fz: 1, th: 0, gl: 0, gw: 0, es: 0, kn: 0, q: 0, lit: 0, sh: 0 };
const dmnO = (o, from = DMN_BASE) => Object.assign({}, from, o);
const DMN_POSES = (function () {
  const P = { idle: dmnO({}) }; P.home = P.idle;
  // ---- carrying it: up off the ground, and off he goes
  P.dmHoist = dmnO({ tor: -7, bx: -2, by: 1, dy: -8, ro: -3, ha: 2, sw: -3 });
  P.dmWalk = dmnO({ adv: 1, go: 1, tor: 7, by: 0, dy: -7, ro: 2, ha: 10 }, P.dmHoist);
  P.dmBack = dmnO({ adv: 0, go: 1, tor: 0, dy: -7, ha: 6 });
  P.dmUp = dmnO({ adv: 1, tor: -5, dy: -8, ro: -3, ha: 4 });
  // ---- Slam. Set down in front of them, opened, after you
  P.dmPlant = dmnO({ adv: 1, go: 0, tor: 8, by: -4, dy: 0, ro: 0, yw: 34, us: 0, ha: 18, Ax: -28, Bx: 1, sw: 6 });
  P.dmOpen = dmnO({ tor: -6, by: -1, bx: -4, op: -98, lt: 0, lk: 1, ha: -2, sw: -4 }, P.dmPlant);
  P.dmAfter = dmnO({ tor: 25, by: -6, bx: -3, op: -104, lk: 0, lHx: 34, lHy: 10, hy: 3, ha: 26, sw: 5 }, P.dmOpen);
  P.dmHaul = dmnO({ tor: -17, bx: -8, by: -3, op: -116, lk: 0.7, lHx: 8, lHy: -4, ha: -10, Ax: -32, sw: -9 }, P.dmAfter);
  P.dmSlam = dmnO({ tor: 22, bx: 5, by: -4, op: 26, lk: 1, ha: 18, Bx: 6, sw: 12 }, P.dmHaul);
  P.dmSlamF = dmnO({ tor: 26, bx: 7, op: 6, by: -7, lk: 0.8, ha: 24 }, P.dmSlam);
  // ---- Knock Knock. Leant on them, his own knocker
  P.dmLean = dmnO({ adv: 1, us: 0, yw: 50, la: 19, dy: 0, tor: 24, bx: 2, by: -5, lt: 0, ln: 1, ha: 20, Ax: -32, Bx: 2, sw: 5 });
  P.dmRapU = dmnO({ kn: 1, tor: 19, ha: 8, bx: 0 }, P.dmLean);
  P.dmRap = dmnO({ kn: 0, tor: 28, bx: 4, ha: 26 }, P.dmLean);
  P.dmRapB = dmnO({ kn: 0.12, tor: 25 }, P.dmLean);
  P.dmListen = dmnO({ ln: 0, lt: 1, tor: 21, hx: -2, hy: 1, ha: 46, by: -7, bx: -1 }, P.dmLean);
  P.dmCoil = dmnO({ tor: -14, bx: -9, by: 2, la: 5, Ax: -4, Ay: 24, Ar: -10, Bx: -8, ha: -4, lt: 1, ln: 0, hx: 0, hy: 0, sw: -8 }, P.dmLean);
  P.dmKick = dmnO({ tor: -20, bx: -2, la: 8, Ax: 31, Ay: 25, Ar: -58, op: 46, ha: -8, sw: 10 }, P.dmCoil);
  P.dmKickF = dmnO({ tor: -8, bx: 3, by: -3, la: 0, Ax: 24, Ay: 5, Ar: -8, op: 118, ha: 12 }, P.dmKick);
  // ---- Backdraft. In behind it, and it gets hot in there
  P.dmIn = dmnO({ us: 0, op: 0, tor: 15, by: -9, bx: 1, hy: 12, hx: 2, ha: 14, gl: 0.2, lt: 1, Ax: -27, sw: 4 });
  P.dmHot = dmnO({ gl: 0.75, gw: 0.35, hy: 15, by: -11 }, P.dmIn);
  P.dmHotB = dmnO({ gl: 1, gw: 0.8, hy: 16, tor: 17 }, P.dmHot);
  P.dmBrace = dmnO({ gl: 1.2, gw: 1, tor: -9, by: -6, bx: -6, hy: 4, ha: -6, Ax: -38, Bx: 4, sw: -6 }, P.dmHotB);
  P.dmThrow = dmnO({ op: 62, tor: 4, bx: -1, lt: 0, lHx: 22, lHy: 4, ha: 6 }, P.dmBrace);
  P.dmBlast = dmnO({ op: 128, tor: -19, bx: -11, by: -5, dx: -4, ro: -4, lt: 1, ha: -14, sw: -22, tl: 1 }, P.dmThrow);
  P.dmBlastB = dmnO({ op: 120, tor: -14, bx: -9, dx: -2, ro: -2, gl: 0.5 }, P.dmBlast);
  P.dmShutB = dmnO({ op: 88, tor: -6, bx: -5, dx: 0, ro: 0, gl: 0.2, gw: 0, lk: 1, lt: 0, ha: 0, sw: -6, tl: 0 }, P.dmBlastB);
  P.dmShut = dmnO({ op: 0, tor: 15, bx: 2, by: -5, gl: 0, lk: 0, lt: 1, ha: 16, sw: 6 }, P.dmShutB);
  // ---- Doorstep. Down flat, a look at the slope, and on
  P.rdTilt = dmnO({ us: 0, yw: 44, la: 24, tor: 10, dy: 0, ha: 14, by: -3 });
  P.rdFlat = dmnO({ yw: 90, la: 90, dy: 2, dx: 4, tor: 30, by: -11, ns: 0, lt: 0, rHx: 22, rHy: 22, lHx: 24, lHy: 24, fz: 0, ha: 26, sw: 8 }, P.rdTilt);
  P.rdLook = dmnO({ tor: -3, by: 1, rHx: -4, rHy: 30, lHx: 13, lHy: -13, ha: 4, sw: 0 }, P.rdFlat);
  P.rdCr = dmnO({ tor: 30, by: -14, bx: -5, rHx: -22, rHy: 16, lHx: -14, lHy: 20, ha: -8, sw: -6 }, P.rdLook);
  P.rdHop = dmnO({ bx: 24, by: 24, tor: 10, Ax: 4, Ay: 27, Ar: 12, Bx: 28, By: 30, Br: -14, rHx: -18, rHy: -18, lHx: 22, lHy: -22, ha: 12, sw: -16, tl: 0.5 }, P.rdCr);
  P.rdOn = dmnO({ bx: 50, by: -7, tor: 24, Ax: 20, Ay: 7, Ar: 0, Bx: 60, By: 9, Br: 0, rHx: -20, rHy: 6, lHx: 24, lHy: 2, ha: 10, sw: -12, tl: 0.8 }, P.rdHop);
  P.rdOnB = dmnO({ by: -1, tor: 16, rHx: -24, rHy: -4, lHx: 26, lHy: -8, ha: 6, tl: 1 }, P.rdOn);
  P.rdBump = dmnO({ by: 5, tor: 7, Ay: 10, By: 13, dy: -3, rHx: -18, rHy: -18, lHx: 22, lHy: -20, ro: -3, ha: 0 }, P.rdOnB);
  P.rdCarve = dmnO({ by: -9, tor: -15, bx: 44, rHx: -15, rHy: 30, lHx: 28, lHy: -18, ha: -2, ro: -4, sw: 8 }, P.rdOnB);
  P.rdGlide = dmnO({ by: 1, tor: 4, bx: 48, rHx: -20, rHy: 12, lHx: 22, lHy: 8, ha: 2, sw: 12, tl: -0.6 }, P.rdOnB);
  P.rdCr2 = dmnO({ by: -8, tor: 18, sw: 0, tl: 0, rHx: -14, rHy: 18, lHx: 16, lHy: 16 }, P.rdGlide);
  P.rdOff = dmnO({ bx: 18, by: 19, tor: 2, Ax: -2, Ay: 22, Ar: -10, Bx: 18, By: 25, Br: 6, rHx: -14, rHy: -14, lHx: 20, lHy: -18, sw: 14 }, P.rdCr2);
  P.rdDown = dmnO({ bx: -2, by: -12, tor: 22, Ax: -25, Ay: 0, Ar: 0, Bx: -3, By: 0, Br: 0, rHx: 22, rHy: 18, lHx: 24, lHy: 22, ha: 20, sw: -4 }, P.rdOff);
  P.rdUp = dmnO({ us: 0, yw: 30, la: 8, dx: 0, tor: -10, bx: -4, by: -2, fz: 1, ha: 0, sw: -4 });
  // ---- Let Them In
  P.dmIn2 = dmnO({ us: 0, op: 0, tor: 12, by: -4, lk: 1, lt: 0, ha: 12 });
  P.dmLetO = dmnO({ op: 126, tor: -12, bx: -7, lt: 0, lk: 0, lHx: 27, lHy: -12, ha: -4, gl: 0.45, gw: 0.2, sw: -6 }, P.dmIn2);
  // ---- out of it: sat down behind it, the door hanging
  P.dmDaze = dmnO({ us: 0, op: -66, by: -25, tor: 27, bx: -4, Ax: -8, Bx: 14, lt: 0, lHx: 8, lHy: 34, hy: 8, hx: 4, ha: 40, ro: 3, sw: 0 });
  // ---- beaten. He goes round behind it and gets down, the light comes and goes, and it falls over: nobody's there
  P.dmStruck = dmnO({ us: 0, op: -112, tor: -24, bx: -10, by: 2, hx: -3, hy: -3, ha: -26, lt: 0, lHx: 18, lHy: -16, dx: 3, ro: 5, sw: -14 });
  P.dmLook = dmnO({ us: 0, op: 0, tor: 12, by: -6, ha: 28, hy: 3, lt: 1 });
  P.bhGo = dmnO({ us: 0, ns: 0, rHx: -2, rHy: 30, bx: 18, by: 5, Ax: -18, Ay: 5, Bx: 24, By: 14, Br: -6, tor: 7, ha: 10, sw: -8 });          // (bh: behind it, where he shows over the top and nowhere else)
  P.bhUp = dmnO({ bx: 33, by: 7, Ax: 9, Ay: 11, Bx: 31, By: 13, Br: 0, tor: 3, ha: 4, sw: 0, rHx: 6, rHy: 26 }, P.bhGo);
  P.bhLow = dmnO({ by: -24, tor: 13, hy: 10, ha: 12, th: 1, lt: 0, lHx: 4, lHy: 28 }, P.bhUp);
  P.bhHot = dmnO({ gl: 1.25, gw: 0.9 }, P.bhLow);
  P.bhGone = dmnO({ gl: 0, gw: 0 }, P.bhLow);
  P.dmTip = dmnO({ la: -5, ro: -1 }, P.bhGone);
  P.dmLies = dmnO({ la: 90, dy: 1, ro: 0 }, P.bhGone);
  // ---- coming in. A door with nobody near it. It opens, and he's in there, looking out; he shuts it, stands up behind it and comes round
  P.enShut = dmnO({ gl: 0.1 }, P.bhLow);
  P.enHot = dmnO({ gl: 0.75, gw: 0.25 }, P.enShut);
  P.enOpen = dmnO({ op: 122, gl: 0.8, gw: 0.4, by: -27, ha: 30, hy: 12 }, P.enShut);
  P.enPeer = dmnO({ by: -21, tor: 9, hy: 9, hx: 0, ha: 4 }, P.enOpen);
  P.enPeerB = dmnO({ hx: -5, ha: -12, tor: 4 }, P.enPeer);
  P.enIn = dmnO({ op: 0, gl: 0.25, gw: 0, by: -26, tor: 15, hx: 0, ha: 16 }, P.enPeer);
  P.enUp = dmnO({ th: 0, ha: -4, lt: 1 }, P.bhUp);
  P.enRound = dmnO({ bx: 18, Bx: 2, By: 3, Br: 0, Ax: 2, Ay: 15, Ar: 8, tor: -4, sw: 9, ha: 2 }, P.bhGo);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
const DMN_COAT = [[-28, -40], [-33, -56], [-34, -74], [-27, -89], [-13, -96], [2, -90], [10, -76], [9, -56], [4, -40], [6, -20], [0, -24], [-5, -14], [-11, -21], [-18, -11], [-23, -19], [-31, -13], [-31, -26]];
const DMN_FOLDS = [[[-21, -82], [-27, -62], [-24, -38], [-27, -18]], [[-11, -80], [-15, -60], [-12, -38], [-12, -22]], [[0, -74], [-2, -56], [0, -38], [0, -24]]];
function dmnRig(p) {
  const G = { p }, rot = (a, x, y) => { const c = Math.cos(a), s = Math.sin(a), X = x + 13, Y = y + 38; return { x: -13 + p.bx + X * c - Y * s, y: -38 - p.by + X * s + Y * c }; }, a = p.tor * D2R, lie = clamp((p.tor - 45) / 35, 0, 1), h = (p.tor * lerp(0.22, 0.97, lie) + p.sw) * D2R;
  const f = G.f = (x, y) => { const k = smooth(clamp((-34 - y) / 14, 0, 1)), A = rot(a, x, y); if (k >= 1) return A; const B = rot(h, x, y); return { x: lerp(B.x, A.x, k), y: Math.min(-2, lerp(B.y, A.y, k)) }; };
  // the frame, stood in its own little space and looked at from a bit above
  const y = p.yw * D2R, l = p.la * D2R, cy = Math.cos(y), sy = Math.sin(y), cl = Math.cos(l), sl = Math.sin(l), r = p.ro * D2R, R = v => ({ x: v.x * Math.cos(r) - v.y * Math.sin(r), y: v.x * Math.sin(r) + v.y * Math.cos(r) });
  const B = G.B = { x: 9 + p.dx, y: -3 + p.dy }, U3 = [cy, 0, -sy], N3 = [sy * cl, -sl, cy * cl], T3 = [sy * sl, cl, cy * sl], S = (v, k) => R({ x: v[0] * k, y: (v[2] * 0.4 - v[1]) * k }); G.U = S(U3, DMN_W); G.N = S(N3, DMN_W); G.T = S(T3, DMN_H); G.tk = 0.12 * cl * cy;
  G.at = dmnQ(B, G.U, G.T, G.tk); const o = p.op * D2R, co = Math.cos(o), so = Math.sin(o), A3 = U3.map((v, i) => v * co + N3[i] * so), M3 = N3.map((v, i) => v * co - U3[i] * so); G.A = S(A3, DMN_W * 0.93); G.M = S(M3, 1); G.ak = 0.13 * A3[2] * -2.6 * cl + (Math.abs(p.op) < 1 ? 0 : 0); G.back = M3[2] * 0.92 + M3[1] * 0.4 < 0; G.Bl = { x: B.x + G.U.x * 0.04 + G.T.x * 0.01, y: B.y + G.U.y * 0.04 + G.T.y * 0.01 }; G.Tl = { x: G.T.x * 0.95, y: G.T.y * 0.95 }; G.leaf = dmnQ(G.Bl, G.A, G.Tl, G.ak); G.mid = G.at(0.5, 0.5); G.edge = G.leaf(1, 0.45);
  // arms: the near one strapped to the post, the far one wherever it's wanted
  G.S = f(-21, -74); G.SL = f(4, -72); const fr = { x: G.S.x + p.rHx, y: G.S.y + p.rHy }; G.hand = ntMix(fr, ntOff(G.at(0, 0.34), 1, 0), clamp(p.ns, 0, 1)); G.el = ntElbow(G.S, G.hand, 1, 19);
  let hl = { x: G.SL.x + p.lHx, y: G.SL.y + p.lHy }; if (p.lt > 0) hl = ntMix(hl, ntOff(G.at(0.44, 0), 0, -4), clamp(p.lt, 0, 1)); if (p.lk > 0) hl = ntMix(hl, G.leaf(p.op > 20 ? 0.5 : p.op < -20 ? lerp(0.85, 1, clamp((-p.op - 20) / 40, 0, 1)) : 0.85, 0.3), clamp(p.lk, 0, 1)); if (p.ln > 0) { const k = G.leaf(0.49, 0.5); hl = ntMix(hl, { x: k.x + p.kn * 5, y: k.y - p.kn * 5 }, clamp(p.ln, 0, 1)); } G.handL = hl; G.elL = ntElbow(G.SL, hl, Math.hypot(hl.x - G.SL.x, hl.y - G.SL.y) > 30 || p.ln > 0.5 ? -1 : 1, 18);
  // legs
  const leg = (x, fx, fy, fr) => { const hp = rot(lie ? a * lie : 0, x, -35), F = { x: fx, y: -fy }, an = ntOff(F, -1 - 5 * Math.sin(fr * D2R) * 0.6, -8); return { hp, k: ntElbow(hp, an, -1, 15.5), an, F, r: fr }; }; G.n = leg(-19, p.Ax, p.Ay, p.Ar); G.b = leg(-8, p.Bx, p.By, p.Br);
  G.C = f(-3, -89); G.C.x += p.hx * 0.5; G.C.y += p.hy * 0.5; G.H = { x: G.C.x + 4 + p.hx * 0.5, y: G.C.y - 2 + p.hy * 0.5 }; G.ha = p.ha + p.tor * 0.35 + lie * 50; G.head = castAt(G.H, G.ha - 90)(9); G.chest = f(-8, -62); G.belt = f(-11, -40); return G;
}

// ---------------------------------------------------------------- the whole of him
let dmnLow = 0;
ART.doorman = {
  rest: 'idle', mirror: true, poses: DMN_POSES, mass: 1.4, noSwing: true, hz: 60, stride: 54, wide: 46, hitX: 10, front: 12, stepShake: 0,
  get tall() { return dmnLow ? 40 : 110; }, get hitY() { return dmnLow ? 14 : 48; }, get face() { return dmnLow ? { x: 10, y: -14 } : { x: 2, y: -98 }; }, shoulder: p => ({ x: p.bx - 12, y: -72 - p.by }),
  hurt: (h, p) => ({ tor: p.tor - (h.down ? -10 : 13), bx: p.bx - 6, by: p.by - (h.down ? 6 : 1), hx: p.hx - 2, ha: p.ha - 18, sw: p.sw - 9 }),
  // He leans on it. Every so often he reaches over the top, breathes on the knocker and gives it a rub with his sleeve. Aimed at:
  // down he goes, and the letter slot opens
  idle(p, t, id, c) {
    const v = c && c.dmnV, q = t + id * 2.3, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.4) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0; let aim = c && c.aimed ? 1 : 0;
    if (v) { const A = v.dmnAim || (v.dmnAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt / 0.22 : -dt / 0.34), 0, 1); aim = smooth(A.k); }
    const calm = (1 - dz) * (1 - aim), br = Math.sin(q * 1.35), C = q % 8.2, rub = castBump(C, 4.0, 6.9, 0.5, 0.5) * calm * (v && (v.u.dmLit || v.u.dmN) ? 0 : 1), z = rub * Math.sin(q * 13);
    p.by += 1.3 * br; p.tor += 1.1 * Math.sin(q * 1.35 - 0.6); p.sw += 1.4 * Math.sin(q * 1.35 - 1.5); p.ha += 1.6 * Math.sin(q * 1.35 - 1.1); p.tl += 0.12 * Math.sin(q * 0.9);
    const look = castBump(C, 1.2, 2.7, 0.35, 0.4) * calm; p.ha -= 12 * look; p.hx -= 2 * look; p.bx -= 2 * look; p.tor -= 4 * look;          // (a look back the way he came)
    if (rub > 0) { p.lt = 1 - rub; p.ln = rub; p.kn = 0.12 * rub + 0.1 * z; p.tor += 13 * rub; p.by -= 3 * rub; p.hx += 4 * rub; p.ha += 15 * rub; p.bx += 2 * rub + 0.5 * z; }
    if (aim > 0) { p.hy += 20 * aim; p.by -= 13 * aim; p.tor += 11 * aim; p.es = Math.max(p.es, clamp(aim * 2 - 1, 0, 1)); p.bx += 2 * aim; }
    if (dz > 0) { const E = DMN_POSES.dmDaze, s = Math.sin(t * 1.8); for (const k in E) if (k !== 'adv' && k !== 'q') p[k] = lerp(p[k], E[k], dz); p.ha += 8 * s * dz; p.hx += 3 * s * dz; p.tor += 3 * Math.sin(t * 1.8 - 0.8) * dz; p.op += 6 * Math.sin(t * 1.3) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u), dt = clamp(t - (v.dmnT == null ? t : v.dmnT), 0, 0.1), st = mine ? View.strikeAt(a) : u, D = mine ? Math.abs(st.x - u.x) : 0, d = Math.abs(v.x - u.x); v.dmnT = t;
    // how far open the fight has it: it swings there on its hinges and rocks a little before it stops
    const W = v.dmnD || (v.dmnD = { x: 0, v: 0 }), goal = u.down || p.us < 0.5 ? 0 : [0, -24, -74][v.dmnShow == null ? u.dmN || 0 : v.dmnShow]; for (let i = 0; i < 4; i++) { const h = dt / 4; W.v += ((goal - W.x) * 150 - W.v * 13) * h; W.x += W.v * h; if (W.x > 0) { W.x = 0; W.v *= -0.2; } } if (p.us < 0.5) { W.x = 0; W.v = 0; }
    p.op += W.x * p.us;
    // something hit the door: it jumps in its frame, and it shoves him
    const K = v.dmnKnock; if (K && t >= K.t && t - K.t < 0.5) { const s = t - K.t, e = Math.exp(-s * 9), w = e * Math.sin(s * 38) * K.k; p.dx -= 3.2 * Math.abs(w); p.ro -= 2.2 * w; p.bx -= 2.5 * e * K.k; p.ha += 10 * e * Math.min(1, s * 12) * K.k; p.kn += 0.35 * Math.abs(w); }
    // the one that got in: the door flung right back, and him with it
    const O = v.dmnIn; if (O && t >= O && t - O < 0.75 && !mine) { const s = t - O, e = s < 0.08 ? s / 0.08 : 1 - smooth(clamp((s - 0.3) / 0.45, 0, 1)); p.op = lerp(p.op, -118, e); p.tor -= 12 * e; p.bx -= 7 * e; p.lt *= 1 - e; p.lHx = lerp(p.lHx, 16, e); p.lHy = lerp(p.lHy, -18, e); }
    const go = clamp(p.go || 0, 0, 1); if (go > 0) {          // (a heavy walk with something heavy: it swings a little behind each step)
      const N = Math.max(2, Math.round(D / 40)), Z = D ? D / N : 40, g = d / Z, f = ((g % 2) + 2) % 2, ft = h => { const z = (f + h) % 2; return z < 1 ? { x: (0.5 - z) * Z, y: 0, r: 0 } : { x: lerp(-0.5, 0.5, smooth(z - 1)) * Z, y: 8 * Math.sin(Math.PI * (z - 1)), r: lerp(24, -18, smooth(z - 1)) * Math.sin(Math.PI * (z - 1)) }; }, A = ft(0.5), B = ft(1.5), b = 0.5 - 0.5 * Math.cos(2 * Math.PI * g);
      p.Ax = lerp(p.Ax, A.x - 15, go); p.Ay += A.y * go; p.Ar += A.r * go; p.Bx = lerp(p.Bx, B.x - 12, go); p.By += B.y * go; p.Br += B.r * go; p.by += (3.6 * b - 2) * go; p.dy -= (3 * (0.5 - 0.5 * Math.cos(2 * Math.PI * g - 0.7)) - 1) * go; p.ro += 2 * Math.sin(Math.PI * g - 0.5) * go; p.tor += 1.8 * Math.sin(Math.PI * g) * go; p.sw += 6 * Math.sin(Math.PI * g - 0.8) * go;
    }
    if (mine) {
      const F = a.dmFace; if (F != null && t >= F) {          // (Slam, blocked: it comes back round and gets him in the face)
        const s = t - F, B = s < 0.17 ? lerp(26, -108, easeOut(s / 0.17)) : lerp(-108, -74, smooth(clamp((s - 0.17) / 0.4, 0, 1))), k = 1 - smooth(clamp((s - 0.95) / 0.4, 0, 1)), h = s < 0.02 ? 0 : s < 0.13 ? easeOut((s - 0.02) / 0.11) : 1 - 0.28 * smooth(clamp((s - 0.4) / 0.4, 0, 1)); p.op = lerp(p.op, B, s < 1.35 ? 1 : 0); p.lk *= 1 - k; p.lt *= 1 - k; p.tor -= 40 * h * k; p.bx -= 14 * h * k; p.hx -= 4 * h * k; p.ha -= 30 * h * k; p.sw -= 12 * h * k; const g = smooth(clamp((s - 0.4) / 0.25, 0, 1)) * k; p.lHx = lerp(p.lHx, lerp(6, -3, g), k); p.lHy = lerp(p.lHy, lerp(-20, -13, g), k);          // (and a hand up to his nose)
      }
      if (a.move.ride && a.blows.length) { const R = dmnRide(v, a); if (t > R.t0) { v.ord = { t, y: R.hi - 4 }; const c = dmnRideAt(R, holdClock(a, t)); v.x = c.x; v.y = c.y; v.lift = (v.lift || 0) - (c.up || 0); p.ro += clamp(c.vx * 0.012, -5, 5) * (dir < 0 ? -1 : 1); } }
    }
    p.lit = lerp(v.dmnLit || 0, u.dmLit && !u.down ? 1 : 0, clamp(dt * 5, 0, 1)); v.dmnLit = p.lit; p.q = Math.floor(t * 30) / 30; dmnLow = p.tor > 60 ? 1 : 0; v.dmnP = p; v.dmnG = dmnRig(p);
  },
  draw(p, st, o = {}) {
    castRamps(DMN); st.shFlip = true; const R = DMN.R, ch = DMN.ch, G = dmnRig(p), f = G.f, q = p.q || 0, off = ntOff, pts = [G.at(0, 0), G.at(1, 0), G.at(0, 1), G.at(1, 1), G.leaf(1, 0), G.leaf(1, 1), G.head, G.hand, G.handL, G.el, G.elL, G.C, G.n.F, G.b.F, f(-34, -74), f(-13, -96), f(-31, -13), f(6, -20)];
    prBegin(Math.min(...pts.map(e => e.x)) - 42, Math.min(...pts.map(e => e.y)) - 34, Math.max(...pts.map(e => e.x)) + 24, Math.max(9, ...pts.map(e => e.y + 7)));
    const gl = clamp(p.gl, 0, 1.3), gw = clamp(p.gw, 0, 1), HOT = [R.hot.m, R.hot.l, R.hot.h, PK('#fff8dc')], flat = p.la > 60, inn = p.op < -40;
    // what's through the door when it's open and there's light in there
    const inside = () => { if (gl < 0.04 && p.th < 0.5) return; if (Math.abs(p.op) < 4) return; const X = hmlTile()[0], D = PK('#100907'), z = Math.floor(q * 24); dmnSheet(G.B, G.U, G.T, G.tk, (u, v) => { const n = X[((Math.floor(v * 40) + z) % 96) * 96 + Math.floor(u * 26)], h = gl * (0.5 + 0.75 * v + 0.35 * gw) + (n - 0.5) * 0.5 - Math.abs(u - 0.5) * 0.35; return h > 1.12 ? DMN_FIRE[4] : h > 0.86 ? DMN_FIRE[3] : h > 0.64 ? DMN_FIRE[2] : h > 0.46 ? DMN_FIRE[1] : h > 0.32 ? DMN_FIRE[0] : D; }); };
    const leaf = () => {
      if (gl > 0.04 && Math.abs(p.op) < 12) {          // (shut, with the light coming out all round it)
        const L = [[0.01, 0.02, 0.01, 1], [0.99, 0.12, 0.99, 1], [0.01, 0.995, 0.99, 0.995]], w = 0.5 + 1.1 * gl; prPart(); prNoRim(); for (const [a, b, c, d] of L) prChain([G.at(a, b), G.at(c, d)], [w, w], { d: HOT[clamp(Math.floor(gw * 2.4), 0, 3)], m: HOT[clamp(Math.floor(gw * 2.4 + 0.4), 0, 3)], l: HOT[clamp(Math.floor(gw * 2.4 + 0.8), 0, 3)], h: HOT[clamp(Math.floor(gw * 2.4 + 1.2), 0, 3)], sep: HOT[0] }, 0); }
      dmnDoor(G.Bl, G.A, G.Tl, G.ak, R, { back: G.back, n: G.M, lit: G.back ? gl : 0, es: p.es, kn: p.kn, ex: 0.05 * Math.sin(q * 2.1) });
      if (gl > 0.3 && !G.back && Math.abs(p.op) < 12) { const Q = G.leaf; prPart(); prNoRim(); prLine(Q(0.31, 0.63), Q(0.67, 0.63), HOT[gw > 0.6 ? 3 : 1]); for (const [a, b, c] of [[0.2, 0.3, 0.8], [0.4, 0.1, 0.55], [0.6, 0.3, 0.9], [0.8, 0.2, 0.7]]) { const k = clamp((gl - 0.4) * 1.6, 0, 1); if (k > 0) prLine(Q(a, lerp((b + c) / 2, b, k)), Q(a, lerp((b + c) / 2, c, k)), HOT[gw > 0.8 ? 2 : gw > 0.4 ? 1 : 0]); } }
    };
    const frame = part => {
      if (part !== 'front') { inside(); dmnPost(G.at(1, 1), { x: G.T.x * (1 - G.tk), y: G.T.y * (1 - G.tk) }, 2.6, R.oakB, 3, gl * 0.3); }
      if (part !== 'back') { if (p.op <= 4 && !inn) leaf(); dmnBeam(G.at(0, 0), G.at(1, 0), G.T, R); dmnPost(off(G.B, 0, flat ? 0 : 3), { x: G.T.x, y: G.T.y - (flat ? 0 : 3) }, 3.4, R.oak, 2); if (p.op > 4) leaf(); }
      if (p.lit > 0.04 && part !== 'back') { const L = G.leaf, k = p.lit, S = [[[L(0.12, 0.02), L(0.5, 0.05), L(0.86, 0.2)], [9, 12, 10]], [[L(0.95, 0.24), L(0.98, 0.5), L(0.96, 0.78)], [10, 8, 5]]]; dmnFire(S, q, k, 3); dmnFire([[[G.at(0.3, -0.06), G.at(0.75, -0.06)], [8, 11]]], q, k, 7); }
    };
    const foot = (L, far) => { const W = R.under, B = R.boot, u0 = castAt(off(L.F, 0, -4), L.r), u = (x, y) => u0(x, y + 4); prPart(); prCap(L.hp, L.k, 8, 6, W); prPart(); prCap(L.k, L.an, 5.6, 4.6, W); prPart(); prPoly([u(-6, -13), u(5, -13), u(6, -6), u(14, -3.6), u(15, 0), u(-7, 0), u(-6.5, -6)], B, 0.9); prLine(u(-5, -12), u(4, -12), B.h, true); prLine(u(6, -5), u(12, -3), B.h, true); prLine(u(-7, -1), u(15, -1), B.d, true); };
    const man = () => {
      foot(G.b, true); if (!(p.ln > 0.4)) dmnArm(G.SL, G.elL, G.handL, R, true); foot(G.n, false);
      // the greatcoat: one heavy body of cloth, with folds that hang from the hump
      prPart(); prPoly(DMN_COAT.map(([x, y]) => f(x, y)), R.cloth, 1); prStrokes(R.cloth, (x, y) => Math.PI / 2 + p.tor * D2R * 0.8, { len: 13, wid: 1, seed: 4, clump: 0.16 }); dmnMute(R.cloth, 4); for (const F of DMN_FOLDS) { const L = F.map(([x, y]) => f(x, y)); ntLine(L, R.cloth.d, true); ntLine(L.map(q => off(q, 1, 0)), R.cloth.d, true); ntLine(L.map(q => off(q, 2, 0)), R.cloth.h, true); }
      // a rope belt, with the keys of a house that isn't there
      const b = [f(-29, -42), f(-13, -37), f(5, -42)]; prPart(); prChain(b, [2, 2.4, 2], R.wrap); for (let i = 0; i < 9; i++) { const q = ntMix(i < 5 ? b[0] : b[1], i < 5 ? b[1] : b[2], (i % 5) / 4.5); prLine(off(q, -1, -2.4), off(q, 1, 2.4), R.wrap.d, true); } const k = off(b[1], -2, 2), sw = Math.sin(p.sw * 0.12) * 3; prPart(); const K = []; for (let i = 0; i <= 8; i++) K.push({ x: k.x + Math.cos(i * 45 * D2R) * 2.8, y: k.y + 3 + Math.sin(i * 45 * D2R) * 2.8 }); prChain(K, K.map(() => 0.8), R.iron); for (const [x, l, B] of [[-2.4, 7, 0], [0.4, 8.5, 1], [3, 6.5, 0]]) { const C = B ? R.brass : R.iron, e = off(k, x * 1.3 - sw, 5 + l); prPart(); prCap(off(k, x, 5), e, 0.7, 0.6, C); for (const j of [-4, -2]) prLine(off(e, 0, j), off(e, 2, j), B ? C.l : C.h); }
      // the collar: cloth wound round his neck and hump, and his head sunk down into it
      const ca = (p.tor * 0.8) * D2R, cc = Math.cos(ca), cs = Math.sin(ca), c = (x, y) => ({ x: G.C.x + x * cc - y * cs, y: G.C.y + x * cs + y * cc }); prPart(); prPoly([c(-17, 8), c(-13, -5), c(0, -8), c(12, -1), c(14, 9), c(4, 15), c(-9, 15)], R.wrap, 1); for (const k of [-3, 1.5, 6, 10.5]) { ntLine([c(-17, k + 2), c(-2, k + 5.5), c(14, k)], R.wrap.d, true); ntLine([c(-13, k + 4), c(-2, k + 6.5), c(8, k + 4)], R.wrap.h, true); }
      prPart(); prArtRot(DMN_HEAD, ch, G.H.x - 8, G.H.y - 16, Math.round(G.ha / 4) * 4, G.H.x, G.H.y);
      { const t = clamp(p.tl, -1, 1.2), w = (i, a) => a * Math.sin(q * 5 + i * 1.5) * Math.abs(t), T = [c(-4, -6), off(c(-15, -5), -t * 2, -t * 5 + w(1, 1.5)), off(c(-23, 2), -t * 4, -t * 13 + w(2, 2.5)), off(c(-34, 1), -t * 6, -t * 15 + w(3, 4))]; prPart(); prChain(T, [2.6, 2.8, 2.3, 0.7], R.wrap); prStrokes(R.wrap, 0, { len: 8, wid: 1, seed: 9 }); }
    };
    const near = () => { dmnArm(G.S, G.el, G.hand, R, false); dmnHand(G.hand, R); if (p.ns > 0.8) for (const v of [0.22, 0.48]) { const b = G.at(0, v); prPart(); prChain([off(b, -4, 0), off(b, 0, 1.5), off(b, 4.5, 0)], [1.9, 2.2, 1.9], R.boot); prLine(off(b, -3, -1), off(b, 3, -0.5), R.boot.h, true); prDot(off(b, 1, 1), R.brass.l); } };
    const over = () => { if (p.ln > 0.4) { dmnArm(G.SL, G.elL, G.handL, R, true); dmnHand(G.handL, R); } else if (p.lt > 0.6 || p.lk > 0.6 || p.fz < 0.5) dmnHand(G.handL, R); };
    if (p.th > 0.02) {          // (he's in there: only what shows through the doorway)
      const Q = [G.at(0, 0), G.at(1, 0), G.at(1, 1), G.at(0, 1)], gr = (1 - clamp(p.th, 0, 1)) * 60, c0 = PR.col.slice(0, PR.SW * PR.h), i0 = PR.id.slice(0, PR.SW * PR.h); frame('back'); const c1 = PR.col.slice(0, PR.SW * PR.h), i1 = PR.id.slice(0, PR.SW * PR.h); if (Math.abs(p.la) < 1.5) { man(); near(); }
      for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy; let inq = true; for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; if (((b.x - a.x) * (Y - a.y) - (b.y - a.y) * (X - a.x)) / l < -gr) { inq = false; break; } } if (!inq) { const i = y * PR.SW + x; PR.col[i] = c1[i]; PR.id[i] = i1[i]; } }
      frame('front');
    } else if (p.fz < 0.5) { frame(); man(); near(); over(); }
    else { const beh = p.ns < 0.5 || p.op < -50; man(); if (beh) near(); if (inn && p.op <= 4) leaf(); frame('back'); frame('front'); if (!beh) near(); over(); if (p.op > 60) leaf(); }          // (beh: not holding the frame, or the door's swung in between him and us: that arm's behind it with the rest of him)
    sprKeep(st, true, o.tint, '#ffc8a0');
  },
};
// what hangs off him comes after him: the coat's skirts, the scarf, the head; the frame a moment behind his arm
smoothArt(ART.doorman, { lag: { sw: 0.09, tl: 0.12, ha: 0.06, hy: 0.05, hx: 0.05, lHx: 0.05, lHy: 0.06, rHx: 0.05, rHy: 0.05, ro: 0.05 }, hold: { tor: 1.5, by: -0.8, bx: 0.8, ha: 1.5 } });
MOVES.dmanKnock.lagOff = ['ro']; MOVES.dmanSlam.lagOff = ['ro'];
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.doorman = { slant: 0, line: '#0c0808', drop: '#2a180c', fill: ['#fff6cc', '#ffc94a', '#b87a18', '#7a4a1c', '#3a2010'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'doorman') c.dmnV = v; return c; };
}

// ---------------------------------------------------------------- Doorstep's road: out through each of them, a turn at the far end, and back
// Laid down once, as he pushes off: [when, where]. Between them, one smooth line
function dmnRide(v, a) {
  if (a.dmRide) return a.dmRide; const u = a.actor, dir = View.dirOf(u), B = a.blows, P = [{ t: a.t0 + 1.5, x: u.x, y: u.y, vx: 0, vy: 0 }]; let hi = 1e9;
  for (const b of B) { const h = b.tgt || a.target, p = P[P.length - 1]; let x = h.x - dir * 92; if ((x - p.x) * dir < 26) x = p.x + dir * 26; P.push({ t: b.L, x, y: h.y - 3 }); hi = Math.min(hi, h.y); }
  const E = P[P.length - 1]; P.push({ t: E.t + 0.3, x: E.x + dir * 44, y: E.y - 5 }, { t: E.t + 0.58, x: E.x + dir * 40, y: hi - 13 }, { t: E.t + 1.0, x: lerp(E.x, u.x, 0.5), y: hi - 11 }, { t: E.t + 1.55, x: u.x, y: u.y, vx: 0, vy: 0 });
  for (let i = 1; i < P.length - 1; i++) { const p = P[i - 1], q = P[i + 1], w = q.t - p.t; P[i].vx = (q.x - p.x) / w; P[i].vy = (q.y - p.y) / w; } return (a.dmRide = { hi, t0: P[0].t, P, end: P[P.length - 1].t });
}
function dmnRideAt(R, t) {
  const P = R.P; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (t > b.t) continue; const h = b.t - a.t, u = clamp((t - a.t) / h, 0, 1), u2 = u * u, u3 = u2 * u, H = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2], D = [6 * u2 - 6 * u, 3 * u2 - 4 * u + 1, -6 * u2 + 6 * u, 3 * u2 - 2 * u]; return { x: H[0] * a.x + H[1] * h * a.vx + H[2] * b.x + H[3] * h * b.vx, y: H[0] * a.y + H[1] * h * a.vy + H[2] * b.y + H[3] * h * b.vy, vx: (D[0] * a.x + D[2] * b.x) / h + D[1] * a.vx + D[3] * b.vx }; }
  const E = P[P.length - 1]; return { x: E.x, y: E.y, vx: 0 };
}
