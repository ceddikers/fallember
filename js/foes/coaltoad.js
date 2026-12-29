'use strict';
// THE COAL TOAD's body (moves: coaltoad-moves.js; effects: coaltoad-fx.js). Plan 46, section 7.3; the look approved 2026-12-13
// (tools/emberhills-concept.js, docs/look/foes/common46/emberhills-looks.png), taken apart here so it can move.
//
// A heap of cracked black crust with the heat showing between the plates, a mouth from ear to ear, two gold eyes on top, and a
// throat thin enough to see what's in it.
//
// Pose channels (x+ toward the party; the body turns about its back foot):
//   bx air   the whole of it shifted, and off the floor      pit  nose up (minus) or down, degrees      sq  squashed flat (plus) or drawn up (minus)
//   hd jaw   the head's own angle; the mouth open 0..1        bag  the throat blown up 0..1              hot  how hard the cracks burn
//   lid lidB the near and the far eye shut 0..1               look the pupils up (minus) or down
//   fx fy    the near hand, from where it stands at rest      gx gy  the far hand                       leg  the hind legs kicked out 0..1
//   ovr      turned over on its back, degrees                 lick  its tongue hanging out 0..1          bur  buried in its heap of coals 0..1
//   wh       what's in its mouth: 0 nothing, 1 fire, 2 a rock, 3 ash, 4 a whelp, 5 a jackal      dead  how far the light in it has gone out

const TOADK = { pal: {}, ramps: { gold: ['#6c3404', '#c87c10', '#ffc83c', '#fff4b0'], hide: ['#080607', '#1a1315', '#332729', '#6c5850'], tongue: ['#4a0f12', '#8e2a26', '#cc5440', '#ffa88a'] } };
const TOAD_T = ['#070506', '#130e10', '#241b1d', '#3d2f2f', '#63504b', '#9a7f70'].map(PK), TOAD_G = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8'].map(PK), TOAD_A = ['#2a2224', '#4c4244', '#786c6c', '#a89c98', '#d8d0ca'].map(PK), TOAD_LIP = PK('#5c1e0c'), TOAD_IN = PK('#3a120a');
const toadNz = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); };
// the crust, worked out once: for each point of the hide how far it is from the crack round its plate, which plate, and how hot
// the ground of it runs. (w: how big the plates are.) 300 x 180 points round the body's own middle
const TOAD_HIDES = {};
function toadHide(w, s) {
  const key = w + '/' + s; if (TOAD_HIDES[key]) return TOAD_HIDES[key];
  const W = 300, H = 180, e = new Float32Array(W * H), id = new Float32Array(W * H), ht = new Float32Array(W * H), C = new Map();
  const at = (I, J) => { const k = I * 1000 + J; let c = C.get(k); if (!c) C.set(k, c = [(I + 0.15 + 0.7 * hash2(I, J, s)) * w, (J + 0.15 + 0.7 * hash2(I, J, s + 1)) * w, hash2(I, J, s + 2)]); return c; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 150, Y = (y + 130) * 1.15, i = Math.floor(X / w), j = Math.floor(Y / w); let a = 1e9, b = 1e9, n = 0;
    for (let J = j - 1; J <= j + 1; J++) for (let I = i - 1; I <= i + 1; I++) { const c = at(I, J), d = Math.hypot(c[0] - X, c[1] - Y); if (d < a) { b = a; a = d; n = c[2]; } else if (d < b) b = d; }
    const o = y * W + x; e[o] = b - a; id[o] = n; ht[o] = toadNz((x - 150) / 11, (y - 130) / 9, 12) - 0.5;
  }
  return (TOAD_HIDES[key] = { e, id, ht });
}
// a frame the parts hang from: its place, its turn (degrees, plus is nose down) and how it's squashed
const toadFrame = (o, a, sx = 1, sy = 1) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), f = (x, y) => { const X = x * sx, Y = y * sy; return { x: o.x + X * c - Y * s, y: o.y + X * s + Y * c }; }; f.o = o; f.a = a; f.sx = sx; f.sy = sy; f.c = c; f.s = s; return f; };
// one solid lump of hide out of round ones that run into each other, lit from above. B: [x, y, rx, ry, z, turn] in frame f
const TOAD_BUF = { H: new Float32Array(1) };
function toadMass(f, B, hide, heat) {
  const L = B.map(([x, y, rx, ry, z, turn = 0]) => { const p = f(x, y), a = (turn + f.a) * D2R; return [p.x, p.y, rx * f.sx, ry * f.sy, (z || Math.min(rx, ry)) * Math.sqrt(f.sy), Math.cos(a), Math.sin(a)]; });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, rx, ry, , c, s] of L) { const hx = Math.hypot(rx * c, ry * s) + 1, hy = Math.hypot(rx * s, ry * c) + 1; x0 = Math.min(x0, x - hx); x1 = Math.max(x1, x + hx); y0 = Math.min(y0, y - hy); y1 = Math.max(y1, y + hy); }
  const [a0, b0, a1, b1] = prBox(x0, y0, x1, y1), W = a1 - a0 + 3, N = W * (b1 - b0 + 3), K = 0.45; if (a1 < a0 || b1 < b0) return; if (TOAD_BUF.H.length < N) TOAD_BUF.H = new Float32Array(N); const H = TOAD_BUF.H; H.fill(0, 0, N);
  // (how high it stands at each point: the lumps added up, so they melt together)
  for (const [bx, by, rx, ry, z, c, s] of L) {
    const hx = Math.hypot(rx * c, ry * s), hy = Math.hypot(rx * s, ry * c), xa = Math.max(a0 - 1, Math.floor(bx - hx - PR.ox)), xb = Math.min(a1 + 1, Math.ceil(bx + hx - PR.ox)), ya = Math.max(b0 - 1, Math.floor(by - hy - PR.oy)), yb = Math.min(b1 + 1, Math.ceil(by + hy - PR.oy));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const dx = x + 0.5 + PR.ox - bx, dy = y + 0.5 + PR.oy - by, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, r = u * u + v * v; if (r < 1) H[(y - b0 + 1) * W + x - a0 + 1] += Math.exp(K * z * Math.sqrt(1 - r)); }
  }
  for (let i = 0; i < N; i++) if (H[i]) H[i] = Math.log(H[i]) / K + 0.01;
  prPart(); const T = TOAD_T, G = TOAD_G;
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
    const i = (y - b0 + 1) * W + x - a0 + 1, h = H[i]; if (!h) continue; const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + W] - H[i - W]) / 2, l = clamp((gx * 0.28 + gy * 0.78 + 0.5) / Math.hypot(gx, gy, 1) * 0.82 + 0.06, 0, 1);
    // (where on the hide this is, whatever way the body has turned)
    const X = x + 0.5 + PR.ox - f.o.x, Y = y + 0.5 + PR.oy - f.o.y, lx = (X * f.c + Y * f.s) / f.sx, ly = (Y * f.c - X * f.s) / f.sy, q = clamp(Math.round(ly + 130), 0, 179) * 300 + clamp(Math.round(lx + 150), 0, 299);
    const e = hide.e[q], Q = clamp(heat(lx, ly) + hide.ht[q] * 0.85, 0, 1), th = 0.75 + Q * 1.1; let c;
    if (e < th) c = Q > 0.16 && h > 1.8 ? G[Q > 0.75 ? 3 : Q > 0.5 ? 2 : Q > 0.3 ? 1 : 0] : T[0];
    else c = T[clamp(Math.round(l * 5 + (hide.id[q] - 0.5) * 1.5 + (e < th + 1.3 ? -0.8 : 0.2) + (hash2(Math.round(lx), Math.round(ly), 3) - 0.5) * 0.5), 0, 5)];
    const o = y * PR.SW + x; PR.col[o] = c; PR.id[o] = PR.cur;
  }
}
// a wart with a live coal in it. k: how bright just now
function toadWart(p, r, k) {
  prPart(); prNoRim(); const n = Math.ceil(r + 1); for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const d = Math.hypot(dx, dy * 1.1); if (d > r + 0.6) continue; prDot({ x: p.x + dx, y: p.y + dy }, d > r - 0.5 ? TOAD_T[dy < 0 ? 5 : 1] : k < 0.05 ? TOAD_T[0] : TOAD_G[clamp(Math.round((1 - d / r) * 2.4 + k * 2), 0, 4)]); }
}
// what it looks like in there. The whelp by hand; the jackal cut out of its own picture
const TOAD_WHELP = [
  '..........................#.......', '.........................##..#....', '.......................#########..', '......................####o######.', '......................###########.', '......................#######.....', '.#...................######..#....',
  '##........#####....#######...#....', '##......##################........', '.##....##################.........', '..##.####################.........', '...######################.........', '....#######...######.#####........', '......#####..........##.###.......', '.....##.##............##..##......',
  '....##...##............#...##.....', '....#.....##..........##....#.....', '...##......#.........##....###....', '..###....###........###...........'];
let TOAD_JACKAL = null;
function toadJackal() {          // the jackal's own outline, at just under half its size
  if (TOAD_JACKAL) return TOAD_JACKAL; const s = toadPalArt('jackal', 'ajNipF', 180); if (!s) return (TOAD_JACKAL = TOAD_WHELP);
  const g = s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data, k = Math.max(s.w / 36, s.h / 22), W = Math.floor(s.w / k), H = Math.floor(s.h / k), out = [];
  for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) { let n = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (g[(Math.min(s.h - 1, Math.floor((y + (j + 0.5) / 3) * k)) * s.w + Math.min(s.w - 1, Math.floor((x + (i + 0.5) / 3) * k))) * 4 + 3] > 90) n++; r += n > 3 ? '#' : '.'; } out.push(r); }
  return (TOAD_JACKAL = out);
}
// a friend's own picture in one of their poses, for when the toad has hold of them: drawn once and kept
const TOAD_PALS = {};
function toadPalArt(kind, pose, key) {
  const k = kind + pose + key; if (TOAD_PALS[k]) return TOAD_PALS[k]; const A = ART[KITS[kind].art], P = A.poses[pose] || A.poses[A.rest], st = {};
  A.draw(Object.assign({}, A.poses[A.rest], P, { adv: 0, bx: 0, rise: 0, q: 0, breath: 0 }), st, {}); return (TOAD_PALS[k] = st);
}
// the throat: skin stretched thin over whatever is in there
// (nothing of it shows above the lower lip. J: the jaw it hangs from)
const TOAD_LOW = [[0, 0], [10, -0.6], [26, -1.5], [41, -3.5], [51, -6.6], [54.5, -9.4]];
function toadThroat(c, rx, ry, p, t, J) {
  prPart(); const [x0, y0, x1, y1] = prBox(c.x - rx, c.y - ry, c.x + rx, c.y + ry), wh = Math.round(p.wh), dead = clamp(p.dead || 0, 0, 1), P = wh === 3 ? TOAD_A : TOAD_G;
  const beat = 0.5 + 0.5 * Math.sin(t * 2.1), L = (wh === 1 ? 1.12 + 0.12 * beat : wh === 2 ? 0.86 : wh === 3 ? 0.95 : wh > 3 ? 1.2 : 0.6 + 0.1 * beat + 0.3 * p.hot) * (1 - dead), two = wh === 1 && p.wn > 1.5, S = wh === 4 ? TOAD_WHELP : wh === 5 ? toadJackal() : null;
  const a = (62 + Math.sin(t * 9) * 10 + Math.sin(t * 5.3) * 7) * D2R, ca = Math.cos(a), sa = Math.sin(a), by = Math.sin(t * 7) * 1.2, k = 31 / Math.max(22, rx) / 1.22;
  const ry2 = c.y + ry * 0.3;          // (a rock sits at the bottom of it)
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, dx = (X - c.x) / rx, dy = (Y - c.y) / ry, r = Math.hypot(dx, dy); if (r > 1) continue;
    const lx = (X - J.o.x) * J.c + (Y - J.o.y) * J.s, ly = (Y - J.o.y) * J.c - (X - J.o.x) * J.s; let m = 0; while (m < 4 && lx > TOAD_LOW[m + 1][0]) m++; if (ly < lerp(TOAD_LOW[m][1], TOAD_LOW[m + 1][1], clamp((lx - TOAD_LOW[m][0]) / (TOAD_LOW[m + 1][0] - TOAD_LOW[m][0]), -3, 1))) continue;
    const i = y * PR.SW + x; PR.id[i] = PR.cur;
    if (r > 0.93) { PR.col[i] = dy < -0.2 ? TOAD_T[4] : TOAD_LIP; continue; }
    if (S) { const ux = (X - c.x - 1) * k, uy = (Y - c.y + 1 - by) * k, gx = Math.floor(ux * ca + uy * sa + S[0].length / 2), gy = Math.floor(uy * ca - ux * sa + S.length / 2); if (S[gy] && S[gy][gx] === '#') { PR.col[i] = TOAD_T[r > 0.75 ? 1 : 0]; continue; } }
    if (wh === 2) { const ux = (X - c.x) / (rx * 0.56), uy = (Y - ry2) / (ry * 0.6), an = Math.atan2(uy, ux), e = Math.hypot(ux, uy) / (0.86 + 0.24 * hash2(Math.floor((an + 3.2) * 1.5), 2, 7)); if (e < 1) { PR.col[i] = TOAD_T[e > 0.86 ? 0 : uy < -0.35 + ux * 0.3 ? 3 : uy < 0.2 ? 2 : 1]; continue; } }
    // (folds of skin hang in it like a curtain, and gather at the lip)
    const an = Math.atan2(dy + 1.4, dx), fold = Math.sin(an * 23 + toadNz(X / 5, Y / 5, 2) * 2), sx = wh === 3 ? Math.sin(dy * 4 + t * 1.6) * 0.3 : 0, q = two ? Math.min(Math.hypot(dx - 0.42, dy - 0.05), Math.hypot(dx + 0.4, dy - 0.12)) + 0.12 : Math.hypot(dx - 0.1 + sx, dy - 0.05);
    const n = wh === 3 ? (toadNz(X / 4 + t * 2.2, Y / 3 - t * 1.4, 8) - 0.5) * 3 : wh === 1 ? (toadNz(X / 4, Y / 5 + t * 5, 6) - 0.5) * 1.4 : (toadNz(X / 3.5, Y / 3.5, 6) - 0.5) * 0.8, v = L * (1.35 - q * 1.35) * 4.1 + (fold > 0.86 ? -0.7 : 0) + n;
    PR.col[i] = v < 0.35 ? (dead > 0.6 ? TOAD_T[1] : TOAD_IN) : P[clamp(Math.floor(v), 0, 4)];
  }
}
// a hand or a foot: n long toes out of one wrist. a: the way they point
function toadFoot(p, n, l, s, a = 0) { const u = castAt(p, a); for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 4.2; prPart(); prChain([u(-3, -3), u(l * 0.5 + d * 0.4, -1.5 + Math.abs(d) * 0.1), u(l + d * 0.5, 0.4 + i * 0.5)], [3 * s, 2.2 * s, 2.4 * s], TOADK.R.hide); prDot(u(l + d * 0.5 + 1, i * 0.5 - 1), TOADK.R.hide.h); } }
// an eye: a bulge of crust, the gold of it, a pupil lying flat, and a lid that comes down over it
function toadEye(f, x, y, r, lid, look, dead) {
  toadMass(f, [[x - 1, y, r + 3.2, r + 2.6]], toadHide(6, 8), () => 0); const c = f(x + 0.5, y + 0.5), R = TOADK.R.gold, T = TOAD_T;
  if (lid < 0.9) { prPart(); prEll(c, r, r * 0.95, R); prPart(); prNoRim(); const yy = look * r * 0.45 + 0.4; prLine({ x: c.x - r * 0.6, y: c.y + yy }, { x: c.x + r * 0.65, y: c.y + yy }, T[0]); if (r > 4) prLine({ x: c.x - 1, y: c.y + yy + 0.9 }, { x: c.x + r * 0.35, y: c.y + yy + 0.9 }, T[0]); if (!(dead > 0.5)) prDot({ x: c.x - 1.5, y: c.y - r * 0.5 - 0.5 }, PK('#ffffff')); }
  if (lid > 0.04) { prPart(); prNoRim(); const n = Math.ceil(r + 1), lim = lerp(-r - 0.5, r + 1.5, clamp(lid, 0, 1)); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (j <= lim && i * i + j * j <= (r + 0.8) ** 2) prDot({ x: c.x + i, y: c.y + j }, T[j > lim - 1.2 ? 1 : j < -r * 0.5 ? 4 : 3]); }
}

// ---------------------------------------------------------------- poses
const TOAD_BASE = { fl: 1, adv: 0, bx: 0, air: 0, pit: 0, sq: 0, hd: 0, jaw: 0, bag: 0, hot: 0.34, lid: 0.45, lidB: 0.45, look: 0, fx: 0, fy: 0, gx: 0, gy: 0, leg: 0, ovr: 0, lick: 0, bur: 0, wh: 0, wn: 1, dead: 0 };
const toadP = (o, from = TOAD_BASE) => Object.assign({}, from, o);
const TOAD_POSES = (function () {
  const P = { idle: toadP({}) }; P.home = P.idle;
  P.tdFull = toadP({ pit: -9, hd: -7, bag: 1, hot: 0.6, lid: 0.06, lidB: 0.06, sq: -0.04 });
  // ---- eating
  P.tdPeer = toadP({ pit: -2, hd: -5, lid: 0, lidB: 0, sq: -0.05, bx: 4 });
  P.tdSide = toadP({ pit: -1, hd: 5, lid: 0, lidB: 0.3, look: 0.6, bx: -1 });
  P.tdShut = toadP({ pit: -4, hd: -2, lid: 1, lidB: 1, sq: 0.06, bx: -5, bag: 0.2 });
  P.tdOut = toadP({ pit: 1, hd: -4, jaw: 0.62, lid: 1, lidB: 1, sq: -0.03, bx: 8 });
  P.tdLap = toadP({ hd: -1, jaw: 0.5, bx: 6 }, P.tdOut); P.tdIn = toadP({ pit: -3, hd: -6, jaw: 0.75, bx: 0, lid: 0.5, lidB: 0.5 }, P.tdOut);
  P.tdWide = toadP({ pit: -4, hd: -8, jaw: 1.15, bx: 2, lid: 0.3, lidB: 0.3 }, P.tdOut);
  P.tdGulp = toadP({ pit: -2, hd: 3, bag: 0.55, lid: 1, lidB: 1, sq: 0.1, hot: 0.5 });
  P.tdGulpB = toadP({ pit: -14, hd: -12, bag: 0.75, lid: 0.8, lidB: 0.8, sq: -0.08, hot: 0.6 });
  P.tdDown = toadP({ pit: 2, hd: 11, lid: 0.1, lidB: 0.1, look: 1, bx: 2 });
  P.tdGape = toadP({ pit: -10, hd: -10, jaw: 1, lid: 0, lidB: 0, sq: -0.07, bx: -3 });
  P.tdChomp = toadP({ pit: 6, hd: 15, jaw: 0.3, lid: 1, lidB: 1, sq: 0.1, bx: 10 });
  P.tdTug = toadP({ pit: 3, hd: 13, jaw: 0.28, bx: 1, sq: 0.02, fx: 6 }, P.tdChomp); P.tdTugB = toadP({ bx: 5, pit: 5 }, P.tdTug);
  P.tdTear = toadP({ pit: -11, hd: -6, jaw: 0.4, lid: 0.4, lidB: 0.4, bx: -8, sq: -0.06 });
  P.tdToss = toadP({ pit: -17, hd: -24, jaw: 0.8, lid: 0, lidB: 0, look: -1, bx: -6, sq: -0.08 });
  P.tdBlow = toadP({ pit: 3, hd: 8, sq: 0.14, jaw: 0.1, lid: 0.7, lidB: 0.7 });
  P.tdDraw = toadP({ pit: -8, hd: -8, jaw: 1.1, lid: 0.15, lidB: 0.15, sq: -0.08, bag: 0.1 }); P.tdDrawB = toadP({ pit: -12, hd: -13, bag: 0.7, sq: -0.12 }, P.tdDraw);
  // ---- Belch, Cannon, Express: up, hold, and out with the whole body behind it
  P.tdSwell = toadP({ pit: -15, hd: -10, sq: -0.08, hot: 0.8, bx: -6 }, P.tdFull); P.tdSwellB = toadP({ pit: -20, hd: -16, sq: -0.12, hot: 1, bx: -12, lid: 0.5, lidB: 0.5 }, P.tdFull);
  P.tdSpew = toadP({ pit: 3, hd: 3, jaw: 1.2, bag: 0.6, hot: 1, lid: 1, lidB: 1, bx: 12, sq: 0.05, leg: 0.15 }); P.tdSpewB = toadP({ pit: 1, hd: 0, bag: 0.12, bx: 7, sq: 0.1, jaw: 1.05 }, P.tdSpew); P.tdShutUp = toadP({ pit: 2, hd: 4, sq: 0.1, bx: 2, hot: 0.4, lid: 0.6, lidB: 0.6 });
  P.tdBurp = toadP({ pit: -6, hd: -12, jaw: 0.3, lid: 0.7, lidB: 0.7, hot: 0.4 });
  P.tdFoot = toadP({ pit: -4, hd: -2, sq: 0.06, bx: -3, fx: 7, gx: 5, lid: 0.3, lidB: 0.3 }, P.tdFull); P.tdLevel = toadP({ pit: -2, hd: 1, sq: 0.14, bx: -8, fx: 14, gx: 11, lid: 0.6, lidB: 0.1 }, P.tdFull); P.tdSqueeze = toadP({ bx: -14, sq: 0.2, bag: 0.86, lid: 0.75, lidB: 0.2, hot: 0.9 }, P.tdLevel);
  P.tdFire = toadP({ pit: 2, hd: -3, jaw: 0.95, bag: 0.2, sq: 0, bx: 13, lid: 1, lidB: 1, hot: 0.9, fx: -6, gx: -6, leg: 0.3 }); P.tdKick = toadP({ pit: -7, hd: -9, jaw: 0.5, bag: 0, sq: 0.06, bx: -20, lid: 0, lidB: 0, fx: 16, gx: 14, hot: 0.5 });
  // ---- Smokestack: sat back on its haunches with its face to the sky
  P.tdSky = toadP({ pit: -29, hd: -44, jaw: 0.2, bag: 0.9, sq: -0.04, bx: -6, lid: 0.2, lidB: 0.2, look: -1, fx: 5, fy: 7, gx: 2, gy: 11 }); P.tdSkyS = toadP({ pit: -24, hd: -38, sq: 0.1, jaw: 0, lid: 0.9, lidB: 0.9 }, P.tdSky); P.tdSkyC = toadP({ pit: -33, hd: -50, sq: -0.14, jaw: 0.75, bag: 0.5, lid: 1, lidB: 1, fy: 12, gy: 16 }, P.tdSky);
  P.tdSkyF = toadP({ bag: 0.15, jaw: 0.25, pit: -24, hd: -34, look: 0 }, P.tdSky); P.tdCough = toadP({ pit: -4, hd: 2, sq: 0.04, jaw: 0.1, lid: 0.8, lidB: 0.8 }); P.tdCoughB = toadP({ pit: 3, hd: 8, jaw: 0.55, sq: 0.1, lid: 1, lidB: 1 });
  // ---- Tongue: over on it
  P.tdTaut = toadP({ pit: 2, hd: -1, jaw: 0.5, lid: 0, lidB: 0, sq: 0.08, bx: -5, fx: 8, gx: 6 }); P.tdTautB = toadP({ bx: -14, sq: 0.2, pit: 0, fx: 14, gx: 12 }, P.tdTaut);
  const fly = o => toadP(Object.assign({ leg: 1, jaw: 0.55, lid: 0, lidB: 0, fx: 9, fy: 8, gx: 9, gy: 12, hot: 0.6 }, o));
  P.tdGo = fly({ adv: 0.16, air: 12, pit: -18, sq: -0.12, hd: 6 }); P.tdFly = fly({ adv: 0.66, air: 32, pit: -4, hd: 4, sq: -0.1 });
  P.tdLand = toadP({ adv: 1, pit: 7, hd: 5, sq: 0.2, jaw: 0.25, lid: 1, lidB: 1, hot: 0.8 }); P.tdLandF = toadP({ adv: 1, pit: 2, hd: 2, sq: 0.3, lid: 0.8, lidB: 0.8, bag: 0.35, hot: 0.6 }); P.tdSit = toadP({ adv: 1, sq: -0.04, hd: -4, lid: 0.2, lidB: 0.2 });
  // ---- Belly Flop: down, down, up, gone; and back
  P.tdSquat = toadP({ sq: 0.16, pit: -3, hd: -6, lid: 0.2, lidB: 0.2, look: -1 }); P.tdSquatB = toadP({ sq: 0.34, pit: -7, hd: -12, lid: 0, lidB: 0, look: -1, bag: 0.3 });
  P.tdLeap = toadP({ air: 26, sq: -0.24, pit: -34, hd: -8, leg: 1, fx: -6, fy: 10, gx: -6, gy: 12, lid: 0.3, lidB: 0.3 }); P.tdAway = toadP({ adv: 0.04, air: 330 }, P.tdLeap);
  P.tdSeek = toadP({ adv: 1.3, air: 330, pit: 4, leg: 0.6, fx: 6, fy: 4, gx: 8, gy: 4, sq: -0.1, look: 1, lid: 0, lidB: 0 }); P.tdSeekB = toadP({ adv: 0.72 }, P.tdSeek); P.tdSeekC = toadP({ adv: 1 }, P.tdSeek);
  P.tdFlop = toadP({ adv: 1, air: 0, pit: 6, hd: 3, sq: 0.1, leg: 0.8, fx: 14, gx: 12, lid: 1, lidB: 1, hot: 0.9 }); P.tdFlopS = toadP({ adv: 1, sq: 0.46, hd: 6, leg: 0.8, fx: 18, gx: 14, lid: 1, lidB: 1, bag: 0.4, hot: 0.9 }); P.tdFlopW = toadP({ adv: 1, sq: -0.02, bag: 0.5, leg: 0.3, lid: 0.6, lidB: 0.6, hot: 0.6 }); P.tdFlopV = toadP({ adv: 1, sq: 0.16, bag: 0.25, lid: 0.4, lidB: 0.4 });
  // (home again backward, in two hops)
  P.tdHopA = toadP({ adv: 0.76, air: 13, pit: 5, sq: -0.08, leg: 0.5, fy: 4, gy: 4, lid: 0.2, lidB: 0.2 }); P.tdHopB = toadP({ adv: 0.5, sq: 0.18, lid: 0.5, lidB: 0.5 }); P.tdHopC = toadP({ adv: 0.25 }, P.tdHopA); P.tdHopD = toadP({ adv: 0 }, P.tdHopB);
  // ---- dazed, arriving, falling
  P.toadDaze = toadP({ sq: 0.24, pit: 3, hd: 9, jaw: 0.4, lick: 1, lid: 0.55, lidB: 0.25, look: -0.6, hot: 0.2 });
  P.arHeap = toadP({ bur: 1, sq: 0.26, lid: 1, lidB: 1 }); P.arBlink = toadP({ lid: 0, lidB: 0 }, P.arHeap); P.arBlinkB = toadP({ lid: 1, lidB: 0 }, P.arHeap); P.arDown = toadP({ sq: 0.36 }, P.arBlink); P.arUp = toadP({ bur: 0, air: 12, sq: -0.14, pit: -10, hd: -6, lid: 0, lidB: 0, leg: 0.4, fy: 6, gy: 6 }); P.arSit = toadP({ sq: 0.24, lid: 0.6, lidB: 0.6, hd: 4, bag: 0.4 });
  P.flHit = toadP({ pit: -24, hd: -16, jaw: 0.7, lid: 0, lidB: 0, sq: -0.06, fy: 12, gy: 14, bx: -6 }); P.flOver = toadP({ ovr: -100, air: 14, hd: -10, jaw: 0.4, lid: 0.4, lidB: 0.4, leg: 0.5, bx: -10 }); P.flBack = toadP({ ovr: -180, hd: -4, jaw: 0.3, lid: 0.7, lidB: 0.7, lick: 0.6, leg: 0.3, sq: 0.04, bx: -18, bag: 0.3 }); P.flBackB = toadP({ sq: 0.14 }, P.flBack); P.flStill = toadP({ lid: 1, lidB: 1, hot: 0, sq: 0.1, leg: 0.1, bag: 0 }, P.flBack);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function toadRig(p) {
  const sy = 1 - p.sq, sx = 1 + p.sq * 0.42, air = p.air, over = p.ovr || 0, up = Math.sin(Math.min(1, Math.abs(over) / 180) * Math.PI);
  // (turned about its back foot; rolled over about its middle)
  const b0 = toadFrame({ x: 0, y: 0 }, 0, sx, sy), piv = b0(-34, -8), r = toadFrame({ x: 0, y: 0 }, p.pit), o1 = r(-piv.x, -piv.y); let O = { x: piv.x + o1.x, y: piv.y + o1.y };
  if (over) { const m = { x: -4, y: -26 * sy }, d = { x: O.x - m.x, y: O.y - m.y }, c = Math.cos(over * D2R), s = Math.sin(over * D2R); O = { x: m.x + d.x * c - d.y * s, y: m.y + d.x * s + d.y * c }; }
  O.x += p.bx; O.y -= air + 8 * up; const a = p.pit + over, B = toadFrame(O, a, sx, sy), G = { p, B, air, over, sy };
  const H = B(2, -22); G.U = toadFrame(H, a + p.hd - p.jaw * 25, 1, Math.sqrt(sy)); G.J = toadFrame(H, a + p.hd + p.jaw * 9, 1, 1);
  G.top = [[0, 0], [10, -1.5], [26, -2.5], [42, -4.5], [53, -8], [57, -11]].map(q => G.U(q[0], q[1])); G.low = TOAD_LOW.map(q => G.J(q[0], q[1]));
  G.lips = ntMix(G.top[4], G.low[4], 0.5); G.gullet = ntMix(G.top[2], G.low[2], 0.6);
  // the throat hangs from the lower jaw, and lies on the floor when there's a floor
  const j = G.J(29, 0), d = lerp(13.5, 23, p.bag) * lerp(1, sy, 0.6), floor = -1 - air; G.tr = { rx: lerp(27, 31, p.bag) * lerp(1, sx, 0.5), ry: d }; G.T = { x: j.x + 1, y: Math.min(j.y + d - 3, floor - d) }; if (over) { G.T = G.J(29, d * 0.7); G.tr.ry = d * 0.8; }
  // its hands and feet: on the floor where they stand, or hung from it in the air
  G.on = air < 3 && !over; const reach = (x, y) => over ? B(x, y) : { x: x + p.bx * 0.35, y: y - air };
  G.sh = B(6, -26); G.hand = reach(5 + p.fx, -4 - p.fy); G.hs = B(46, -22); G.handB = reach(52 + p.gx, -5 - p.gy);
  G.hip = B(-34, -15); const f1 = over ? B(-16, -4) : { x: -16 + p.bx * 0.2, y: -4 - air }, f2 = B(-70, 12); G.foot = { x: lerp(f1.x, f2.x, p.leg), y: G.on ? -4 : Math.min(over ? 99 : -3, lerp(f1.y, f2.y, p.leg)) };
  G.eyeN = G.U(25, -26); return G;
}
// the coals it was sleeping under. k: how much of the heap is left
function toadHeap(k, t) {
  const f = toadFrame({ x: 0, y: 0 }, 0), h = 46 * k; if (k < 0.06) return;
  toadMass(f, [[0, -8 * k, 66, h * 0.62, h * 0.7], [-28, -6 * k, 34, h * 0.5, h * 0.55], [30, -6 * k, 36, h * 0.5, h * 0.55]], toadHide(9, 31), (x, y) => 0.16 + 0.14 * Math.sin(t * 1.7 + x * 0.07) + (y + 20) * 0.012);
  for (let i = 0; i < 9; i++) toadWart({ x: -52 + i * 13 + hash2(i, 1, 4) * 6, y: -3 - 7 * hash2(i, 2, 4) }, 2.4, 0.35 + 0.5 * Math.max(0, Math.sin(t * 1.9 + i * 2)));
}

// ---------------------------------------------------------------- how it sits, breathes, flinches
const TOAD_WARTS = [[-8, -49, 3], [-22, -47, 3.5], [6, -48, 2.6], [-36, -36, 3.2], [-48, -24, 2.6], [-18, -36, 2.4], [0, -38, 2.2], [-34, -22, 2.4]];
const TOAD_WHAT = { fire: 1, rock: 2, ash: 3 };
ART.coaltoad = {
  rest: 'idle', facing: 'left', poses: TOAD_POSES, mass: 2.2, stride: 24, stepSfx: 'toadStep', noSwing: true, hitY: 26, hitX: 26, front: 34, wide: 120, tall: 62, face: { x: 30, y: -34 },
  shoulder: () => ({ x: 20, y: -30 }),
  hurt: (h, p) => ({ pit: p.pit - 9, hd: p.hd - 9, sq: p.sq + 0.08, jaw: Math.max(p.jaw, 0.35), bag: Math.max(p.bag, 0.35), lid: 1, lidB: 1, bx: p.bx - 5 }),
  // Sitting there: it breathes and the coals in its warts breathe with it, its eyes go shut one at a time. Every so often it burps
  // a smoke ring (coaltoad-fx.js), watches it go, and eats it. Aimed at: it shuts one eye. With its mouth full: sat up, bulging
  idle(p, t, id, c) {
    const v = c && c.toadV, g = v && v.u.gob, q = t + id * 2.1, full = v ? toadHeld(v, t) : 0, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.3) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.35) : 0;
    if (full > 0) { const P = TOAD_POSES.tdFull; for (const k of ['pit', 'hd', 'bag', 'hot', 'lid', 'lidB', 'sq']) p[k] = lerp(p[k], P[k], full); }
    const br = Math.sin(q * 1.7); p.sq -= 0.022 * br; p.bag += 0.05 * br + (g && g.what === 'friend' ? 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 5.3) : 0) * full; p.hot += 0.09 * br; p.hd += 0.8 * Math.sin(q * 0.8);
    const T = q % 9, R = (1 - full) * (1 - dz); if (R > 0.02) {
      const bu = castBump(T, 4.2, 4.9, 0.3, 0.2) * R, wa = castBump(T, 4.8, 6.35, 0.3, 0.15) * R, sn = castBump(T, 6.2, 6.62, 0.12, 0.18) * R; p.hd += -7 * bu - 8 * wa + 6 * sn; p.pit += -3 * bu - 5 * wa; p.jaw += 0.22 * bu + 0.55 * castBump(T, 6.12, 6.4, 0.12, 0.08) * R; p.lid = lerp(p.lid, 0, wa); p.lidB = lerp(p.lidB, 0, wa); p.look -= wa; p.bag += 0.4 * castBump(T, 3.8, 4.4, 0.35, 0.15) * R + 0.2 * sn;
    }
    const bl = (o, P) => castBump((q + o) % P, 0, 0.26, 0.09, 0.1); p.lid = Math.max(p.lid, bl(0, 4.3)); p.lidB = Math.max(p.lidB, bl(0.17, 4.3));
    let aim = c && c.aimed ? 1 : 0; if (v) { const A = v.toadAim || (v.toadAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt : -dt) / 0.2, 0, 1); aim = smooth(A.k); }
    if (aim > 0) { p.lid = lerp(p.lid, 1, aim); p.lidB = lerp(p.lidB, 0, aim); p.sq += 0.08 * aim; p.hd += 3 * aim; }
    if (g && g.early && full > 0) { const u = (t * 1.5) % 1, h = u < 0.34 ? Math.sin(u / 0.34 * Math.PI) : 0; p.sq -= 0.09 * h; p.hd -= 6 * h; p.bag += 0.14 * h; }
    if (dz > 0) { const D = TOAD_POSES.toadDaze; for (const k in D) if (k !== 'adv' && k !== 'wh' && k !== 'wn') p[k] = lerp(p[k], D[k], dz); p.hd += 2.4 * Math.sin(t * 1.9) * dz; p.look += 0.5 * Math.sin(t * 2.6) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, g = u.gob, mine = a && a.actor === u, G = mine && a.toadG; let w = g || null;
    if (mine && G && a.blows[0]) w = t < a.blows[0].L - 0.2 || (G.n > 1 && a.blows[1] && t < a.blows[1].L - 0.1) || (G.what === 'ash' && t < a.blows[0].L + 0.45) ? G : null;
    if (mine && a.id === 'toadAsh' && !g && t > a.t0 + 1.0) w = { what: 'ash', n: 1 };
    p.wh = !w ? 0 : w.what === 'friend' ? (v.toadPalKind === 'jackal' ? 5 : 4) : TOAD_WHAT[w.what]; p.wn = w ? (mine && G && a.blows[0] && t > a.blows[0].L - 0.1 ? 1 : w.n) : 1;
    if (v.toadGone != null) p.dead = Math.max(p.dead, smooth(clamp((t - v.toadGone) / 1.3, 0, 1)));
    // (the Brazier Bearer has thrown it a coal: up, mouth open, and snap)
    const bz = View.F && View.F.act; if (bz && bz.id === 'bzFeed' && bz.feedTo === u && !u.down) { const k = castBump(t - bz.t0, BZ_CATCH - 0.44, BZ_CATCH + 0.07, 0.24, 0.07); p.jaw += 0.8 * k; p.hd -= 13 * k; p.pit -= 5 * k; p.lid = lerp(p.lid, 0, k); p.lidB = lerp(p.lidB, 0, k); }
    v.toadP = p;
  },
  draw(p, st, o = {}) {
    if (Math.round(p.wh) === 5) toadJackal();          // (cut out before this sheet is begun: it needs one of its own)
    castRamps(TOADK); const R = TOADK.R, G = toadRig(p), B = G.B, t = st.t || 0, dead = clamp(p.dead, 0, 1), hot = p.hot * (1 - dead), T = G.T, H = toadHide;
    prBegin(-112, -134 - p.air, 112, 24 - p.air);
    const bl = { x: (T.x - B.o.x) * B.c + (T.y - B.o.y) * B.s, y: (T.y - B.o.y) * B.c - (T.x - B.o.x) * B.s }, heat = (x, y) => hot + (y + 34) * 0.009 - Math.hypot((x - bl.x) / 82, (y - bl.y) / 60) * 0.5;
    const limb = (s, h, r0, r1, hide, ht) => { const X = h.x - s.x, Y = h.y - s.y, a = Math.atan2(Y, X) / D2R, L = Math.hypot(X, Y); toadMass(toadFrame(s, 0), [[X * 0.3 - 1, Y * 0.3, Math.max(r0, L * 0.5), r0, r0, a], [X * 0.78, Y * 0.78, Math.max(r1, L * 0.34), r1, r1, a]], hide, ht); };
    // the far hand; the body, a heap; then the head, wider than the rest of it
    if (!G.over) { limb(G.hs, G.handB, 6.5, 5.5, H(7, 5), () => 0); toadFoot(G.handB, 3, 8, 0.85, G.on ? 0 : 35); }
    toadMass(B, [[-12, -27, 40, 25, 20, -5], [-36, -18, 20, 18, 17], [10, -31, 34, 21, 17, 0]], H(8.5, 4), heat);
    if (Math.abs(G.over) > 80) toadBelly(B(2, -16), 40, 13 * G.sy, p, t);
    if (p.jaw > 0.04) {          // the inside of its mouth, lit by whatever is down there
      prPart(); prNoRim(); const hotIn = p.wh === 1 || p.wh === 4 ? 1 : 0, dk = TOAD_MAW; prPoly([...G.top, ...G.low.slice().reverse()], dk, 0.2);
      const c = G.gullet, r = 7 * Math.min(1, p.jaw * 1.4); if (r > 1.5 && dead < 0.5) { prPart(); prNoRim(); for (let y = -r; y <= r; y++) for (let x = -r * 1.9; x <= r * 1.9; x++) { const q = Math.hypot(x / 1.9, y) / r; if (q < 1 && (q < 0.7 || (Math.round(x) + Math.round(y)) & 1)) prDot({ x: c.x - 6 + x, y: c.y + y }, TOAD_G[clamp(Math.round((1 - q) * 2.2 + hotIn * 1.6 - 0.4), 0, 4)], true); } }
      const l = G.low; if (p.lick < 0.05) { prPart(); prNoRim(); prChain([ntOff(l[1], 2, -1), ntOff(l[2], 0, -1.4), ntOff(l[3], -2, -1.2)], [2, 2.6, 1.8], R.tongue); }          // (the tongue lying in it)
    }
    toadMass(G.U, [[28, -11, 30, 14.5, 14, -2], [12, -9, 24, 16, 13]], H(8, 9), (x, y) => heat(x + 2, y - 22) * 0.8);
    toadThroat(T, G.tr.rx, G.tr.ry, p, t, G.J);
    // the mouth: one long line from ear to ear; the upper lip is the edge of the head, the lower one lies over the throat
    const lit = dead > 0.5 ? TOAD_T[1] : TOAD_G[p.wh ? 3 : 2], lip = (M, k) => { prPart(); prNoRim(); prChain(M.map(q => ntOff(q, 0, k)), [1.6, 2.2, 2.4, 2.4, 2, 1.2], R.hide); for (let i = 0; i < 5; i++) prLine(ntOff(M[i], 0, k - 1.2), ntOff(M[i + 1], 0, k - 1.2), R.hide.h, true); };
    lip(G.low, 2.4); if (p.jaw > 0.04) lip(G.top, -0.6); const M = G.low; for (let i = 0; i < 5; i++) { prLine(M[i], M[i + 1], TOAD_T[0]); if (i) prLine(M[i], ntMix(M[i], M[i + 1], p.wh ? 1 : 0.6), lit); }
    if (p.lick > 0.05) { const a = ntMix(G.low[3], G.low[4], 0.5), k = p.lick, fl = q => ({ x: q.x, y: Math.min(q.y, -3) }); prPart(); prChain([ntOff(G.low[3], -4, -1), ntOff(a, 3, 1), fl(ntOff(a, 6 + 2 * Math.sin(t * 2), 9 * k)), fl(ntOff(a, 10 + 4 * Math.sin(t * 2 - 0.5), 17 * k))], [2.4, 2.8, 3, 2.2], R.tongue); }
    const n = G.U(53, -14); prDot(n, TOAD_T[0]); prDot(ntOff(n, -1, 0), TOAD_T[0]);
    const eyes = () => { const sk = p.sink || 0; toadEye(G.U, 48, -24 + 5.5 * sk, 3.8 - 0.8 * sk, p.lidB, p.look, dead); toadEye(G.U, 25, -26 + 6.5 * sk, 5 - sk, p.lid, p.look, dead); }; eyes();
    for (let i = 0; i < TOAD_WARTS.length; i++) { const [x, y, r] = TOAD_WARTS[i]; toadWart(B(x, y), r, clamp(0.2 + hot * 0.75 + 0.28 * Math.sin(t * 1.7 - i * 0.55), 0, 1) * (1 - dead)); }
    // the near legs: a folded thigh with its long foot under it (kicked out behind when it jumps), and a short bowed arm
    const k = clamp(p.leg, 0, 1), F = G.foot; if (k < 0.98) toadMass(B, [[-33, -14, lerp(18, 14, k), lerp(13.5, 10, k), 13, -14]], H(7.5, 14), (x, y) => heat(x, y) * 0.7);
    if (k > 0.05) { const kn = ntOff(ntMix(G.hip, F, 0.5), 5 * k, -5 * k); limb(G.hip, kn, 8, 6, H(7.5, 14), () => 0.2); limb(kn, F, 5.5, 4.5, H(7, 21), () => 0.1); } else toadMass(toadFrame(F, G.over), [[-8, -2, 15, 5, 5, 4]], H(7.5, 14), () => 0.15);
    toadFoot(F, 4, 13, 1, G.over ? G.over + 20 : G.on ? 0 : lerp(0, 115, k));
    limb(G.sh, G.hand, 7.2, 5.6, H(7, 21), () => hot * 0.4); toadFoot(G.hand, 4, 10, 1, G.over ? G.over * 0.75 : G.on || p.fy < 1 ? 0 : 35);
    if (p.bur > 0.06) { toadHeap(p.bur, t); if (p.bur > 0.5) eyes(); }
    sprKeep(st, true, o.tint, '#ffb888');
  },
};
const TOAD_MAW = { d: PK('#12060a'), m: PK('#2c0c0c'), l: PK('#54160e'), h: PK('#8a2a12'), sep: PK('#12060a') };
// its belly, turned up: everything it ever ate, showing through
function toadBelly(c, rx, ry, p, t) {
  prPart(); const [x0, y0, x1, y1] = prBox(c.x - rx, c.y - ry, c.x + rx, c.y + ry), L = 1.1 * (1 - clamp(p.dead, 0, 1));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, dx = (X - c.x) / rx, dy = (Y - c.y) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const i = y * PR.SW + x; PR.id[i] = PR.cur;
    // (bones, a ring, a stone, a key: one every fifteen points, bobbing)
    const u = Math.floor((X - c.x) / 15 + 9), q = (X - c.x) - (u - 9) * 15 - 7.5, w = (Y - c.y) + 1 + Math.sin(t * 1.1 + u * 2) * 2, k = u % 4, D = Math.hypot(q, w), shape = k === 0 ? D < 4.4 && D > 2 : k === 1 ? (Math.abs(q) < 1.6 && Math.abs(w) < 6) || Math.hypot(q, w + 5) < 2.8 || Math.hypot(q, w - 5) < 2.8 : k === 2 ? Math.abs(q) + Math.abs(w) < 5 : (Math.abs(w) < 1.6 && Math.abs(q) < 6) || Math.hypot(q - 5, w) < 2.8;
    const v = L * (1.3 - r * 1.1) * 4 + (toadNz(X / 4, Y / 4 + t, 6) - 0.5) * 0.9; PR.col[i] = r > 0.94 ? TOAD_T[3] : shape && L > 0.06 && r < 0.86 ? TOAD_T[0] : v < 0.35 ? TOAD_T[1] : TOAD_G[clamp(Math.floor(v), 0, 4)];
  }
}
// how full its mouth is just now, 0..1, eased in as it goes down and out as it's spat
function toadHeld(v, t) { const A = v.toadH || (v.toadH = { k: v.u.gob ? 1 : 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (v.u.gob && !v.u.broken ? dt : -dt) / 0.28, 0, 1); return smooth(A.k); }
smoothArt(ART.coaltoad, { lag: { bag: 0.07, sq: 0.04 }, hold: { pit: 0.8, hd: 1, bag: 0.04 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.coaltoad = { slant: 0, line: '#130e10', drop: '#4c1206', fill: ['#fff2b8', '#ffc450', '#f07818', '#a83408', '#4c1206'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'coaltoad') c.toadV = v; return c; };
}
