'use strict';
// First looks for the three new common enemies of area 2, act 3 (docs/plan/46-twelve-common-enemies.md, section 7). Not
// loaded by the game: tools/emberhills.html. Built on tools/roadboss-kit.js, like Hollowdeep's (tools/hollowdeep-concept.js).
//  ctA · THE COAL TOAD: a wide low toad of cracked black crust, with a throat thin enough to see through.
//  skA · THE STILT WALKER: one of the ash people, small, at the top of two stilts taller than the hero.
//  hmA · THE HOLLOW MAIL: a burnt knight's plate with nothing in it but smoke.
// k is at rest, k + 's' is in the middle of a move.

const ehLine = (P, c, only) => { for (let i = 0; i < P.length - 1; i++) prLine(P[i], P[i + 1], c, only); };
const ehP = L => L.map(([x, y]) => ({ x, y }));
// smooth noise, 0 .. 1
function ehNz(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); }
// the nearest cell of a cracked crust: how far (x, y) is from the crack round it, and which cell
function ehCell(x, y, w, s) {
  const i = Math.floor(x / w), j = Math.floor(y / w); let a = 1e9, b = 1e9, id = 0;
  for (let J = j - 1; J <= j + 1; J++) for (let I = i - 1; I <= i + 1; I++) { const d = Math.hypot((I + 0.15 + 0.7 * hash2(I, J, s)) * w - x, (J + 0.15 + 0.7 * hash2(I, J, s + 1)) * w - y); if (d < a) { b = a; a = d; id = hash2(I, J, s + 2); } else if (d < b) b = d; }
  return { e: b - a, id };
}
// one solid body out of round lumps that run into each other, lit from above. B: [x, y, rx, ry, z, turn]; paint(x, y, light 0..1,
// edge 0..1) gives a colour, or 0 for nothing
function ehMass(B, paint) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, rx, ry] of B) { const r = Math.max(rx, ry) + 2; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  const [a0, b0, a1, b1] = prBox(x0, y0, x1, y1), W = a1 - a0 + 3, H = new Float32Array(W * (b1 - b0 + 3)), K = 0.45;
  for (let y = b0 - 1; y <= b1 + 1; y++) for (let x = a0 - 1; x <= a1 + 1; x++) {
    let s = 0, n = 0; const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy;
    for (const [bx, by, rx, ry, z, turn] of B) { let dx = X - bx, dy = Y - by; if (turn) { const c = Math.cos(turn * D2R), S = Math.sin(turn * D2R); [dx, dy] = [dx * c + dy * S, dy * c - dx * S]; } const r = (dx / rx) ** 2 + (dy / ry) ** 2; if (r >= 1) continue; s += Math.exp(K * (z || Math.min(rx, ry)) * Math.sqrt(1 - r)); n++; }
    H[(y - b0 + 1) * W + x - a0 + 1] = n ? Math.log(s) / K + 0.01 : 0;
  }
  prPart();
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
    const i = (y - b0 + 1) * W + x - a0 + 1, h = H[i]; if (!h) continue; const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + W] - H[i - W]) / 2, l = 1 / Math.hypot(gx, gy, 1);
    const c = paint(x + PR.ox, y + PR.oy, clamp((-gx * -0.28 - gy * -0.78 + 0.5) * l * 0.82 + 0.06, 0, 1), clamp(h / 6, 0, 1)), o = y * PR.SW + x; if (c) { PR.col[o] = c; PR.id[o] = PR.cur; }
  }
}
// a fat limb of smoke along each line of points: [points, radii]. One body with a torn edge, lit along its top
const EH_SMOKE = ['#17131d', '#2a2432', '#463d50', '#6c6178', '#a094a8'].map(PK);
function ehSmoke(S, o = {}) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [P, r] of S) P.forEach((p, i) => { x0 = Math.min(x0, p.x - r[i]); x1 = Math.max(x1, p.x + r[i]); y0 = Math.min(y0, p.y - r[i]); y1 = Math.max(y1, p.y + r[i]); });
  const [a0, b0, a1, b1] = prBox(x0 - 2, y0 - 2, x1 + 2, y1 + 2), s = o.seed || 1, T = o.T || EH_SMOKE;
  const depth = (x, y) => { let m = -9; for (const [P, r] of S) for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.max(m, 1 - Math.hypot(x - a.x - dx * t, y - a.y - dy * t) / Math.max(0.5, lerp(r[i], r[i + 1], t))); } return m; };
  prPart(); prNoRim();
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, d = depth(X, Y); if (d < -0.05) continue;
    const n = ehNz(X / 6 + s, Y / 5, s), f = ehNz(X / 2.6, Y / 2.6, s + 3); if (d < 0.5 * n + 0.3 * f - 0.12) continue;
    const up = depth(X - 0.5, Y - 2.2) < d ? 0.2 : -0.1, v = 0.2 + d * 0.22 + up + (n - 0.5) * 0.85 + (f - 0.5) * 0.28 + (o.lit || 0), i = y * PR.SW + x; PR.col[i] = T[v > 0.78 ? 4 : v > 0.54 ? 3 : v > 0.3 ? 2 : v > 0.1 ? 1 : 0]; PR.id[i] = SMEAR;
  }
}
// one body of fire standing on p: w half as wide at the foot, h high
const EH_FIRE = ['#8a1c06', '#d8480c', '#ff8420', '#ffc04a', '#fff0b0'].map(PK);
function ehFire(p, w, h, s = 1, lean = 0) {
  for (let y = -2; y < h * 1.2; y++) { const u = Math.max(0, y / h), half = w * (u < 0.2 ? 0.85 + u * 0.75 : Math.pow(Math.max(0, 1.12 - u), 0.9) * 1.06), m = lean * u * u + Math.sin(y * 0.25 + s) * 1.4 * u;
    for (let x = -w * 1.3 - 3; x <= w * 1.3 + 3; x++) { const t = 1.12 - Math.abs(x - m) / Math.max(1, half) * 0.9 - u * 0.6 + (ehNz(x / 4 + s * 7, y / 6, s) - 0.5) * (0.35 + u); if (t < 0.24) continue; rbSpeck(rbOff(p, x, -y), EH_FIRE[t > 0.95 ? 4 : t > 0.75 ? 3 : t > 0.54 ? 2 : t > 0.36 ? 1 : 0], 0, true); } }
}

// ================================================================ THE COAL TOAD
const CT = { hip: 16, sh: 12, pal: {}, ramps: { gold: ['#6c3404', '#c87c10', '#ffc83c', '#fff4b0'] } };
const CT_T = ['#070506', '#130e10', '#241b1d', '#3d2f2f', '#63504b', '#9a7f70'].map(PK), CT_G = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8'].map(PK);
// its hide: plates of crust with the heat showing between them. heat(x, y) 0..1
const ctHide = (heat, w = 8.5, s = 4) => (x, y, l, e) => {
  const c = ehCell(x + 300, y * 1.15 + 300, w, s), H = heat(x, y), th = 0.75 + H * 1.1; if (c.e < th) return H > 0.16 && e > 0.3 ? CT_G[H > 0.75 ? 3 : H > 0.5 ? 2 : H > 0.3 ? 1 : 0] : CT_T[0];
  const v = l * 5 + (c.id - 0.5) * 1.5 + (c.e < th + 1.3 ? -0.8 : 0.2) + (hash2(x, y, 3) - 0.5) * 0.5; return CT_T[clamp(Math.round(v), 0, 5)];
};
function ctWart(x, y, r, k) {          // a round wart with a live coal in it
  prPart(); prNoRim(); for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) { const d = Math.hypot(dx, dy * 1.1); if (d > r + 0.6) continue; prDot({ x: x + dx, y: y + dy }, d > r - 0.5 ? CT_T[dy < 0 ? 5 : 1] : CT_G[clamp(Math.round((1 - d / r) * 2.4 + k * 2), 1, 4)]); }
}
// the throat: skin stretched thin over whatever is in there. L: how bright, 0..1; inside(x, y) true where something dark is
function ctThroat(c, rx, ry, L, inside) {
  prPart(); const [x0, y0, x1, y1] = prBox(c.x - rx, c.y - ry, c.x + rx, c.y + ry);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, dx = (X - c.x) / rx, dy = (Y - c.y) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const i = y * PR.SW + x;
    // (folds of skin hang in it like a curtain, and gather at the lip)
    const a = Math.atan2(dy + 1.4, dx), fold = Math.sin(a * 23 + ehNz(X / 5, Y / 5, 2) * 2), q = Math.hypot(dx - 0.1, dy - 0.05), v = L * (1.35 - q * 1.35) * 4.1 + (fold > 0.86 ? -0.7 : 0) + (ehNz(X / 3.5, Y / 3.5, 6) - 0.5) * 0.8;
    PR.col[i] = inside && inside(X, Y) ? CT_T[r > 0.75 ? 1 : 0] : r > 0.93 ? (dy < -0.2 ? CT_T[4] : PK('#5c1e0c')) : v < 0.35 ? PK('#3a120a') : CT_G[clamp(Math.floor(v), 0, 4)]; PR.id[i] = PR.cur;
  }
}
const CT_WHELP = [
  '..........................#.......', '.........................##..#....', '.......................#########..', '......................####o######.', '......................###########.', '......................#######.....', '.#...................######..#....',
  '##........#####....#######...#....', '##......##################........', '.##....##################.........', '..##.####################.........', '...######################.........', '....#######...######.#####........', '......#####..........##.###.......', '.....##.##............##..##......', '....##...##............#...##.....', '....#.....##..........##....#.....', '...##......#.........##....###....', '..###....###........###...........'];
function ctFoot(x, y, n, l, s = 1) { for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 4.2; prPart(); prChain([{ x: x - 3, y: y - 3 }, { x: x + l * 0.5 + d * 0.4, y: y - 1.5 + Math.abs(d) * 0.1 }, { x: x + l + d * 0.5, y: y + 0.4 + i * 0.5 }], [3 * s, 2.2 * s, 2.4 * s], CT.R.hide); prDot({ x: x + l + d * 0.5 + 1, y: y + i * 0.5 - 1 }, CT.R.hide.h); } }
CT.ramps.hide = ['#080607', '#1a1315', '#332729', '#6c5850'];
function ctEye(x, y, r, half) {          // a bulge, a lid of crust, and a gold eye with its pupil lying flat
  ehMass([[x - 1, y, r + 3.2, r + 2.6]], ctHide(() => 0, 6, 8)); const R = CT.R.gold; prPart(); prEll({ x: x + 0.5, y: y + 0.5 }, r, r * 0.95, R);
  prPart(); prNoRim(); prLine({ x: x - r * 0.4, y: y + 0.7 }, { x: x + r * 0.85, y: y + 0.7 }, CT_T[0]); if (r > 4) prLine({ x: x, y: y + 1.6 }, { x: x + r * 0.5, y: y + 1.6 }, CT_T[0]); prDot({ x: x - 1, y: y - r * 0.5 }, PK('#ffffff'));
  if (half) for (let i = -r; i <= r; i++) for (let j = -r - 1; j < -r * 0.35; j++) if (i * i + j * j <= (r + 0.8) ** 2) prDot({ x: x + 0.5 + i, y: y + 0.5 + j }, CT_T[j < -r * 0.7 ? 4 : 2]);
}
rbLook('ctA', 'The Coal Toad', CT, { idle: {}, act: { pull: 1 } }, { tall: 62, hitY: 24, face: { x: 30, y: -34 }, rim: '#ffb888' }, (p, R) => {
  const act = p.pull > 0.5, up = act ? 15 : 0, T = act ? { x: 37, y: -24, rx: 31, ry: 23 } : { x: 30, y: -14.5, rx: 27, ry: 13.5 };
  const heat = (x, y) => clamp((act ? 0.62 : 0.34) + (y + 34) * 0.009 - Math.hypot((x - T.x) / (act ? 88 : 80), (y - T.y) / 60) * 0.5 + (ehNz(x / 11, y / 9, 12) - 0.5) * 0.85, 0, 1);
  // the far legs
  ehMass([[50, -13 - up * 0.2, 7, 12, 6, -12]], ctHide(() => 0, 7, 5)); ctFoot(52, -5, 3, 8, 0.85);
  // the body: a heap, the haunch folded up behind it, the head wider than the rest
  ehMass([[-12, -27 - up * 0.2, 40, 25, 20, act ? -16 : -5], [-36, -18, 20, 18, 17], [10, -32 - up * 0.6, 34, 21, 17, act ? -18 : 0]], ctHide(heat));
  ehMass([[30, -33 - up * 1.15, 30, 14.5, 14, act ? -15 : -2], [14, -31 - up, 24, 16, 13]], ctHide((x, y) => heat(x, y) * 0.8, 8, 9));
  // the throat, then the jaw over the top of it
  ctThroat(T, T.rx, T.ry, act ? 1.2 : 0.74, act ? (X, Y) => {          // a whelp, head down in there, all its legs going
    const a = 62 * D2R, dx = (X - T.x - 1) / 1.22, dy = (Y - T.y + 1) / 1.22, i = Math.floor(dx * Math.cos(a) + dy * Math.sin(a) + 17), j = Math.floor(dy * Math.cos(a) - dx * Math.sin(a) + CT_WHELP.length / 2), c = CT_WHELP[j] && CT_WHELP[j][i]; return c === '#';
  } : null);
  // the mouth: one long line from ear to ear, a thread of light in it
  const M = act ? ehP([[5, -40], [14, -42], [28, -46], [42, -51], [54, -56], [60, -58]]) : ehP([[2, -22], [12, -23.5], [28, -24.5], [44, -26.5], [55, -30], [59, -33]]);
  prPart(); prNoRim(); prChain(M.map(q => rbOff(q, 0, 2.6)), [1.6, 2.2, 2.4, 2.4, 2, 1.2], R.hide); ehLine(M.map(q => rbOff(q, 0, 1.4)), R.hide.h, true);
  ehLine(M, CT_T[0]); ehLine(M.map(q => rbOff(q, 0, 0.8)), CT_T[0]); for (let i = 1; i < 5; i++) prLine(M[i], rbMix(M[i], M[i + 1], act ? 1 : 0.6), CT_G[act ? 3 : 2]);
  prDot(rbOff(M[4], -1, -6), CT_T[0]); prDot(rbOff(M[4], -2, -6), CT_T[0]);          // (a nostril)
  if (act) { ctEye(30, -69, 5, 0); ctEye(51, -70, 3.8, 0); } else { ctEye(27, -48, 5, 1); ctEye(50, -46, 3.8, 1); }
  // warts down its back, each with a coal in it
  for (const [x, y, r, k] of act ? [[-8, -54, 3, 1], [-22, -50, 3.5, 0.8], [6, -56, 2.6, 1], [-36, -38, 3.2, 0.7], [-48, -24, 2.6, 0.4], [-18, -38, 2.4, 0.6], [2, -44, 2.2, 0.8], [-34, -22, 2.4, 0.3]] : [[-8, -49, 3, 0.7], [-22, -47, 3.5, 0.5], [6, -48, 2.6, 0.7], [-36, -36, 3.2, 0.5], [-48, -24, 2.6, 0.2], [-18, -36, 2.4, 0.4], [0, -38, 2.2, 0.5], [-34, -22, 2.4, 0.1]]) ctWart(x, y, r, k);
  // the near legs: a folded thigh with its long foot under it, and a short bowed arm
  ehMass([[-33, -14, 18, 13.5, 13, -14], [-24, -6, 15, 5, 5, 4]], ctHide((x, y) => heat(x, y) * 0.7, 7.5, 14)); ctFoot(-16, -4, 4, 13);
  ehMass([[6, -17 - up * 0.5, 7.5, 12 + up * 0.5, 7, 18], [4, -7, 6, 7, 6, -10]], ctHide((x, y) => heat(x, y) * 0.5, 7, 21)); ctFoot(5, -3, 4, 10);
});

// ================================================================ THE STILT WALKER
const SK = { hip: 80, sh: 17, thigh: 12, shin: 12, headUp: 33, pal: { h: '#0d0a0c', H: '#201a1e', J: '#3a3036', K: '#75645f', m: '#4a3428', M: '#8a6248', N: '#c8a080', W: '#f0d8b8', x: '#6a4a36', e: '#050304', i: '#ff8a24' },
ramps: {
  coat: ['#0b090b', '#1c171a', '#322a2d', '#5e5050'], coatF: ['#070607', '#120f11', '#201a1c', '#3a3132'], wrap: ['#2c221c', '#5c4a3c', '#9c8468', '#dcc8a4'], wrapF: ['#1e1713', '#3c3028', '#665441', '#947c60'],
  wood: ['#100a07', '#2c1d13', '#553a24', '#95704a'], woodF: ['#0a0705', '#1c130d', '#372618', '#5c4430'], iron: ['#0b0b0e', '#24242b', '#474852', '#9496a2'], hot: ['#8a1c06', '#e0500c', '#ffa030', '#fff0b0'],
} };
// (the same hood of dragon scales and the same clay mask as the rest of them, the hood drawn out to a point behind)
SK.head = rbPad(['................', '......hhhhh.....', '....hhJHKJHhh...', '...hJHKJHHJHHh..', '..hKHHJHHhhhhhh.', '.hJHKJHhMNNNWWm.', 'hKJHHJhMNNNNNNWm', 'hHJKHJhMNNNNNNNm', 'hJHHKHheeeeNeeem', '.hKJHJhMNNNNNNNm', '.hHJHhMNNxxNNNm.', '.hKJHhMMNNNNNMm.', '..hJHhhMMNNNMm..', '..hhKJHhmmMmm...', '...hhhhhhhhh....', '................']);
// a stilt from its iron shoe f up to t: wood, wet cloth wound up most of it, the shoe red hot
function skStilt(f, t, R, far, hot = 1) {
  const a = Math.atan2(t.y - f.y, t.x - f.x) / D2R, L = Math.hypot(t.x - f.x, t.y - f.y), u = castAt(f, a), W = far ? R.woodF : R.wood, C = far ? R.wrapF : R.wrap;
  prPart(); prCap(u(0), u(L), 2, 1.8, W); prLine(u(6, -1), u(L - 2, -0.9), W.h, true);
  prPart(); prChain([u(12), u(L * 0.35), u(L * 0.62), u(L * 0.7)], [2.8, 3.2, 3, 2.2], C); for (let k = 12; k < L * 0.7; k += 3.6) prLine(u(k, -3.4), u(k + 2.6, 3.4), C.d, true); for (let k = 14; k < L * 0.68; k += 7.2) prLine(u(k, -2.4), u(k + 1.2, -0.4), C.h, true);
  { const q = rbCurve(u(L * 0.68, 1), 100, 5, 3, 0.8, 0.3, f.x); prPart(); prChain(q, [1.2, 1.1, 1, 0.8, 0.5], C); }          // (the loose end of it)
  prPart(); prPoly([u(12, -2.6), u(12, 2.6), u(6, 3.4), u(0, 6.6), u(-3.4, 7), u(-1.6, 2.6), u(-3.4, 0), u(-1.6, -2.6), u(-3.4, -7), u(0, -6.6), u(6, -3.4)], R.iron, 0.7); for (let k = -4; k < 6; k += 0.5) for (let j = -7; j <= 7; j += 0.5) if (k < 2.6 + Math.sin(j * 1.1 + f.x) * 1.2) prLine(u(k, j), u(k, j), R.hot[k < -1 ? 'h' : k < 0.8 ? 'l' : 'm'], true); prLine(u(12, -2.4), u(12, 2.4), R.iron.h, true);
  return u;
}
// a tail of the coat: long, torn, hung from a. P: its line; w: its widths; holes burnt through near the end
function skTail(P, w, W, s) {
  const n = P.length, A = [], B = []; for (let i = 0; i < n; i++) { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], l = Math.hypot(r.x - q.x, r.y - q.y) || 1, nx = -(r.y - q.y) / l, ny = (r.x - q.x) / l, t = i / (n - 1), j = t > 0.35 ? (hash2(i, s, 3) - 0.5) * 3.4 * t : 0; A.push({ x: P[i].x + nx * (w[i] + j), y: P[i].y + ny * (w[i] + j) }); B.unshift({ x: P[i].x - nx * (w[i] - j), y: P[i].y - ny * (w[i] - j) }); }
  const e = P[n - 1]; prPart(); prPoly([...A, rbOff(e, 2.5, 4), rbOff(e, 0.5, -2), rbOff(e, -2, 5), rbOff(e, -3.5, 0), ...B], W, 0.9); prStrokes(W, (x, y) => Math.PI / 2 - 0.1 * Math.sin(y * 0.06 + s), { len: 15, wid: 1, seed: s, clump: 0.2 });
  for (const q of [rbOff(e, 2.4, 3), rbOff(e, -2, 4)]) prDot(q, PK('#ff8a24'));
}
function skArm(s, e, h, R, far) {
  const W = far ? R.coatF : R.coat, C = far ? R.wrapF : R.wrap; prPart(); prCap(s, e, 3, 2.4, W); prPart(); prCap(e, h, 2.2, 1.8, C); for (const k of [0.2, 0.45, 0.7, 0.92]) { const q = rbMix(e, h, k); prLine(rbOff(q, -2, -1.6), rbOff(q, 1.6, 1.8), C.d, true); } prPart(); prEll(h, 2.4, 2.2, C); prDot(rbOff(h, -0.6, -1), C.h);
}
// the coal rake: a short handle, a hook of three teeth, hot at the points
function skRake(h, ang, R) {
  const u = castAt(h, ang); prPart(); prCap(u(-8), u(22), 1.2, 1.1, R.wood); prLine(u(-6, -0.7), u(20, -0.7), R.wood.h, true); prPart(); prCap(u(22, -5.5), u(22, 5.5), 1.4, 1.4, R.iron); prLine(u(21.4, -5), u(21.4, 5), R.iron.h, true);
  for (const k of [-5.4, 0, 5.4]) { prPart(); prChain([u(22, k), u(25.5, k + 1), u(27, k + 4.5)], [1.1, 1, 0.7], R.iron); prDot(u(27, k + 4.5), R.hot.l); prDot(u(26.6, k + 3.4), R.hot.m); }
}
// steam: a few soft curls off the wet cloth
function skSteam(L) { const C = ['#f0e0d8', '#c4a8a0', '#8c6c66'].map(PK); for (const [x, y, n, s] of L) for (let i = 0; i < n; i++) { const k = i / n, a = 0.5 + 4.5 * k; for (const j of k < 0.55 ? [0, 1] : [0]) if (k < 0.5 || (i + s) % 3) rbSpeck({ x: x + Math.sin(i * 0.2 + s) * a - k * 7 + j, y: y - i }, C[k < 0.22 ? 1 : k < 0.5 ? 0 : k < 0.75 ? 1 : 2]); } }
rbLook('skA', 'The Stilt Walker', SK, {
  idle: { lean: 5, tip: 12, rEx: -12, rEy: -87, rHx: -12, rHy: -76, lEx: 15, lEy: -90, lHx: 24, lHy: -95 },
  act: { lean: -6, tip: 6, rEx: -24, rEy: -104, rHx: -36, rHy: -110, lEx: 15, lEy: -102, lHx: 27, lHy: -110 },
}, { tall: 120, hitY: 40, face: { x: 8, y: -104 }, rim: '#ffc098' }, (p, R, G, ch) => {
  const act = p.lean < 0, L = G.lean, y = G.hipY, S = G.sR.y;
  // where the two stilts stand, and where each foot is strapped on
  const ft = act ? { x: 70, y: -23 } : { x: 27, y: -3 }, bk = act ? { x: -10, y: -3 } : { x: -27, y: -3 }, tp = (f, h, k) => rbMix(f, h, k);
  const hF = act ? { x: 18, y: -73 } : { x: 10, y: -64 }, hB = act ? { x: -7, y: -62 } : { x: -13, y: -64 }, kF = act ? { x: 12, y: -86 } : { x: 13, y: -78 }, kB = act ? { x: -8, y: -76 } : { x: -7, y: -78 };
  if (!act) skSteam([[-28, -30, 34, 1], [-25, -44, 26, 4], [26, -34, 36, 3], [20, -50, 22, 6]]); else skSteam([[-14, -32, 26, 1], [62, -40, 34, 2], [46, -56, 34, 4], [32, -66, 24, 6]]);
  // the far tail of the coat, then the far leg on its stilt
  skTail(act ? ehP([[L + 2, y - 4], [-2, -62], [-16, -46], [-34, -36], [-50, -33]]) : ehP([[L, y - 4], [3, -64], [6, -48], [3, -33], [8, -20]]), [6, 7, 6, 4.5, 2.5], R.coatF, 7);
  const leg = (k, h, f, far) => { const W = far ? R.wrapF : R.wrap, top = castAt(f, Math.atan2(h.y - f.y, h.x - f.x) / D2R)(Math.hypot(h.x - f.x, h.y - f.y) + 17); skStilt(f, top, R, far); prPart(); prCap({ x: L * 0.3 + (far ? -2 : 2), y: y + 1 }, k, 3.6, 3, far ? R.coatF : R.coat); prPart(); prCap(k, h, 2.8, 2.2, W); for (const q of [0.15, 0.4, 0.65, 0.9]) { const c = rbMix(k, h, q); prLine(rbOff(c, -3.4, -1), rbOff(c, 3.4, 1.4), W.d, true); } prPart(); prCap(rbOff(h, -2, 0.6), rbOff(h, 4.4, 1), 1.9, 1.5, W); prPart(); prCap(rbOff(h, -4, 3), rbOff(h, 5, 3), 1.2, 1.2, far ? R.woodF : R.wood); };
  leg(kB, hB, bk, true);
  if (!act) skArm(G.sL, G.elL, G.handL, R, true); else skArm(rbOff(G.sL, 0, 0), G.elL, G.handL, R, true);
  leg(kF, hF, ft, false);
  // the body: folded small, a hunch of burnt coat and scales with a rope round it
  prPart(); prPoly([{ x: L - 9, y: S + 1 }, { x: L - 6, y: S - 4 }, { x: L + 4, y: S - 5 }, { x: L + 9, y: S + 1 }, { x: L * 0.6 + 9, y: y - 4 }, { x: L * 0.4 + 9, y: y + 7 }, { x: L * 0.4 + 3, y: y + 4 }, { x: L * 0.4 - 2, y: y + 10 }, { x: L * 0.4 - 9, y: y + 5 }, { x: L * 0.6 - 10, y: y - 5 }], R.coat, 0.9); prStrokes(R.coat, 1.7, { len: 8, wid: 1, seed: 3, clump: 0.2 });
  skTail(act ? ehP([[L - 5, y - 6], [-18, -70], [-34, -60], [-52, -56], [-68, -60]]) : ehP([[L - 8, y - 6], [-7, -66], [-8, -48], [-4, -32], [-7, -15]]), [5, 6.5, 5.5, 4.5, 2.5], R.coat, 2);
  prPart(); prNoRim(); prChain([{ x: L * 0.6 - 9, y: y - 3 }, { x: L * 0.6, y: y - 1 }, { x: L * 0.6 + 8, y: y - 3.5 }], [1.3, 1.5, 1.3], R.wrap); for (let i = -8; i < 8; i += 3) prLine({ x: L * 0.6 + i, y: y - 4 }, { x: L * 0.6 + i + 1.5, y: y + 0.5 }, R.wrap.d, true);
  prPart(); prPoly([{ x: L - 12, y: S + 5 }, { x: L - 10, y: S - 2 }, { x: L - 2, y: S - 6 }, { x: L + 7, y: S - 4 }, { x: L + 11, y: S + 3 }, { x: L + 6, y: S + 6 }, { x: L + 1, y: S + 4 }, { x: L - 4, y: S + 9 }, { x: L - 8, y: S + 5 }], R.coat, 0.8); ehScales(R.coat);
  rbHead(G, SK.head, ch, p.tip);
  if (act) { skRake(G.hand, 205, R); } else skRake(G.hand, 140, R);
  skArm(rbOff(G.sR, -1, 2), G.elR, G.hand, R, false);
  // the black prints the shoes leave, still smoking; and in the air, the path of the foot coming down
  if (act) {
    const C = ['#fff0b0', '#ffa030', '#e0500c', '#8a1c06'].map(PK); for (let i = 0; i < 40; i++) { const k = i / 40, a = lerp(-62, 22, 1 - k) * D2R, r = 92, c = { x: 0, y: -62 }; const q = { x: c.x + Math.cos(a) * r * 0.82, y: c.y + Math.sin(a) * r * 0.82 + 2 }, w = 3.2 * (1 - k); for (let j = -w; j <= w; j++) rbSpeck(rbOff(q, j * 0.8, j * 0.3), C[clamp(Math.floor(k * 4 + Math.abs(j) / 3), 0, 3)]); }
  }
});
// small scales over the part just drawn
function ehScales(R) { for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const row = Math.floor((y + 400) / 3), X = x + 400 + (row & 1 ? 2 : 0), fx = X % 4, fy = (y + 400) % 3, b = [R.d, R.m, R.l, R.h].indexOf(PR.col[i]); if (b < 0) continue; PR.col[i] = [R.d, R.m, R.l, R.h][fy === 2 || fx === 0 ? 0 : clamp(b + (fy === 0 && fx === 2 ? 1 : 0), 1, 3)]; } }

// ================================================================ THE HOLLOW MAIL
const HM = { hip: 34, sh: 22, pal: {}, ramps: {
  plate: ['#0d0b0e', '#262329', '#4a4750', '#a09ca4'], plateF: ['#080709', '#171519', '#2c2a30', '#56525a'], edge: ['#1a120c', '#4c3620', '#8c6a3c', '#e0bc7c'], steel: ['#15161b', '#454a55', '#8a92a0', '#eef2f8'], hot: ['#5a1404', '#c23a08', '#ff8a24', '#ffe08a'], strap: ['#0d0807', '#26190f', '#46301c', '#745434'],
} };
// burnt metal over the plate just drawn: soot in patches, scratches, and a line of heat along some of its cracks
function hmBurn(R, s, hot = 0.5) { for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const X = x + PR.ox, Y = y + PR.oy, T = [R.d, R.m, R.l, R.h], b = T.indexOf(PR.col[i]); if (b < 0) continue; const n = ehNz(X / 4.5, Y / 4.5, s), f = hash2(X, Y, s); PR.col[i] = T[clamp(b - (n > 0.62 ? 1 : 0) + (n < 0.2 && f > 0.4 ? 1 : 0), 0, 3)]; const c = ehCell(X + 200, Y + 200, 11, s); if (c.e < 0.75 && c.id > 1 - hot) PR.col[i] = HM.R.hot[c.id > 0.9 ? 'l' : 'm']; } }
const hmPlate = (P, W, s, hot, bulge = 0.95) => { prPart(); prPoly(ehP(P), W, bulge); hmBurn(W, s, hot); };
// a gauntlet closed round something at h, its cuff toward a
function hmFist(h, ang, R, W) { const u = castAt(h, ang); prPart(); prPoly([u(-9, -4.2), u(-3, -2.6), u(-3, 2.6), u(-9, 4.2)], W, 0.9); prLine(u(-9, -4), u(-9, 4), R.edge.l, true); prPart(); prEll(h, 3.6, 3.3, W); for (const k of [-1.6, 0.2, 2]) prDot(u(1.6, k), W.d); prDot(rbOff(h, -1, -2), W.h); }
// the sword: long once, broken off halfway
function hmSword(h, ang, R, len = 40) {
  const u = castAt(h, ang); prPart(); prCap(u(-10), u(2), 1.4, 1.4, R.strap); for (const k of [-8, -5, -2]) prLine(u(k, -1.4), u(k + 1, 1.4), R.strap.h, true); prPart(); prEll(u(-12), 2.2, 2.2, R.edge);
  prPart(); prChain([u(3, -9), u(4, -4), u(4, 4), u(3, 9)], [1.6, 1.4, 1.4, 1.6], R.edge);
  prPart(); prPoly([u(5, -4), u(len - 8, -3.6), u(len - 3, -4), u(len - 5, -1), u(len + 2, 0.5), u(len - 3, 1.6), u(len - 1, 3.6), u(len - 7, 3.4), u(5, 4)], R.steel, 0.5); ehLine([u(6, 0.4), u(len - 8, 0.4)], R.steel.d, true); ehLine([u(6, -0.8), u(len - 9, -0.8)], R.steel.h, true); ehLine([u(6, -3.4), u(len - 6, -3)], R.steel.h, true);
  for (const [k, j] of [[18, 3.4], [27, -3.4], [12, 3.6]]) { prDot(u(k, j), R.steel.d); prDot(u(k + 1, j), R.steel.d); } prLine(u(len - 4, -3.4), u(len + 1, 0.5), R.hot.m, true); prLine(u(len - 3, 2), u(len - 1, 3.4), R.hot.m, true);
}
function hmHelm(c, ang, R) {          // a closed helm: a long snout of a visor, a black slit, breath holes, one side of it melted
  const u0 = castAt(c, ang), u = (x, y) => u0(x, y);
  prPart(); prPoly([u(-8, -4), u(-6, -10), u(-1, -13), u(5, -11.5), u(8, -7), u(8, 1), u(4, 8), u(-4, 9), u(-9, 5)], R.plate, 1); hmBurn(R.plate, 5, 0.12);
  prPart(); prChain([u(-8, -5), u(-5, -11), u(0, -14), u(6, -12)], [1, 1.3, 1.3, 1], R.edge);
  prPart(); prPoly([u(0, -6), u(8, -7), u(15, 0), u(9, 6), u(3, 9), u(-1, 5)], R.plate, 0.8); prLine(u(1, -5), u(13, -0.4), R.plate.h, true); prLine(u(1, -6), u(8, -7), R.plate.h, true);
  for (let i = 0; i <= 10; i++) { prDot(u(1.5 + i, -3.4 + i * 0.22), EH_SMOKE[0]); prDot(u(1.5 + i, -2.4 + i * 0.22), EH_SMOKE[0]); } for (const k of [6.4, 7.4]) prDot(u(k, -1.6), R.hot.l); for (const [x, y] of [[4, 2], [6.5, 2.4], [9, 2.4], [5, 4.6], [7.4, 4.6]]) prDot(u(x, y), R.plate.d);
  prPart(); prEll(u(-1, -2), 1.9, 1.9, R.edge); prPart(); prNoRim(); prChain([u(-6, 7), u(-6.5, 11), u(-6, 13)], [1.6, 1.2, 0.9], R.plate); prDot(u(-6, 13), R.hot.l);
}
rbLook('hmA', 'The Hollow Mail', HM, { idle: {}, act: { pull: 1 } }, { tall: 88, hitY: 36, face: { x: 6, y: -78 }, rim: '#ffc8a0' }, (p, R) => {
  const act = p.pull > 0.5, o = (x, y) => ({ x, y }), dx = act ? 4 : 0, dy = act ? 1 : -2, Q = (x, y) => [x + dx, y + dy];
  const fA = act ? 22 : 11, fB = act ? -20 : -13, sh = o(-22 + dx, -60 + dy);          // the greaves; the near shoulder, where the arm comes off
  const H = act ? o(78, -46) : o(24, -38), hA = act ? 24 : 78;
  // the smoke that stands where he did: up out of the neck, down through the legs, out at every gap
  ehSmoke([[[o(dx - 1, -62 + dy), o(dx, -44 + dy), o(dx, -30 + dy)], [15, 13, 13]], [[o(-5 + dx, -30 + dy), o((fB - 5) / 2, -22), o(fB, -10)], [9, 8.5, 7]], [[o(5 + dx, -30 + dy), o((fA + 7) / 2 + 1, -22), o(fA, -10)], [9, 8.5, 7]],
    [[o(dx, -64 + dy), o(dx + 2, -78 + dy), o(dx - 2, -92 + dy), o(dx - 12, -106 + dy), o(dx - 26, -114 + dy), o(dx - 44, -114 + dy)], [10, 10, 11, 11, 9, 3]], [[o(dx - 6, -88 + dy), o(dx - 22, -95 + dy), o(dx - 38, -92 + dy), o(dx - 52, -98 + dy)], [8, 7.5, 5.5, 1.5]], [[o(dx - 10, -46 + dy), o(dx - 24, -42 + dy), o(dx - 40, -48 + dy)], [8, 7, 1.5]], [[o(dx + 6, -30 + dy), o(dx + 18, -26 + dy), o(dx + 24, -31 + dy)], [6, 4, 1]]], { seed: 3 });
  // the far arm: up to a helmet that has drifted, or out for balance
  const E = act ? o(28, -66) : o(26, -64), F = act ? o(39, -80) : o(22, -82);
  ehSmoke([[[o(10 + dx, -60 + dy), E, F], [6, 6, 4.6]]], { seed: 8 });
  hmPlate([[E.x - 4, E.y + 4], [E.x - 3, E.y - 4], [E.x + 3, E.y - 5], [E.x + 5, E.y + 2], [E.x + 1, E.y + 5]], R.plateF, 4, 0.2);
  // the greaves, standing on their own
  for (const [x, W, s] of [[fB, R.plateF, 11], [fA, R.plate, 12]]) {
    hmPlate([[x - 5, -14], [x - 1, -18], [x + 5, -14], [x + 4.4, -9], [x + 3.4, -5], [x - 3.4, -5], [x - 5, -9]], W, s, 0.35); prLine(o(x + 1.6, -15), o(x + 1.2, -6), W.h, true); prPart(); prChain(ehP([[x - 5, -13], [x, -11.5], [x + 5, -13]]), [1.1, 1.2, 1.1], R.edge);
    hmPlate([[x - 5, -5], [x + 4, -5.5], [x + 9, -2.5], [x + 13, -0.4], [x + 12, 0.8], [x - 5, 0.8]], W, s + 3, 0.1); for (const k of [2, 5.5, 8.5]) prLine(o(x + k, -5), o(x + k + 1, 0), W.d, true);
  }
  // the plates of the thighs, hung from the belt
  for (const [x, W, s, t] of [[-9 + dx, R.plateF, 21, act ? -7 : -3], [9 + dx, R.plate, 22, act ? 6 : 2]]) hmPlate([[x - 5.5, -34 + dy], [x + 5.5, -34 + dy], [x + 5 + t, -27 + dy], [x + 1 + t, -24 + dy], [x - 4 + t, -27 + dy]], W, s, 0.3);
  // the breastplate: deep, a ridge down it, and a hole burnt through where the heart was
  hmPlate([Q(-14, -62), Q(-8, -67), Q(7, -67), Q(13, -62), Q(14.5, -52), Q(10, -42), Q(8, -38), Q(-8, -38), Q(-11, -43), Q(-15, -53)], R.plate, 31, 0.28, 1);
  ehLine(ehP([Q(5, -65), Q(7, -54), Q(4, -39)]), R.plate.h, true); ehLine(ehP([Q(4, -65), Q(6, -54), Q(3, -39)]), R.plate.d, true); prPart(); prChain(ehP([Q(-12, -63), Q(-5, -66), Q(5, -66), Q(12, -62)]), [1.2, 1.4, 1.4, 1.2], R.edge);
  prPart(); prChain(ehP([Q(-9, -38), Q(0, -36.5), Q(9, -38.5)]), [1.6, 1.9, 1.6], R.strap); prPart(); prEll(o(3 + dx, -36.5 + dy), 2, 2, R.edge);
  { const c = o(-1 + dx, -54 + dy); prPart(); prNoRim(); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const r = Math.hypot(x, y * 1.05) + (ehNz(x / 2 + 9, y / 2 + 9, 4) - 0.5) * 3.2; if (r > 6.6) continue; prDot(rbOff(c, x, y), r > 5.6 ? R.hot.l : r > 4.6 ? R.hot.d : EH_SMOKE[0]); } const k = act ? 1.25 : 1; prPart(); prNoRim(); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.hypot(x, y) / k; if (r < 3.1) prDot(rbOff(c, x, y + 0.5), r < 1.2 ? R.hot.h : r < 2.2 ? R.hot.l : R.hot.m); }
    prPart(); prNoRim(); for (const [x, y0, l] of [[-5, 6, 4], [1, 7, 6], [4, 5, 3]]) prLine(rbOff(c, x, y0), rbOff(c, x, y0 + l), R.plate.h); }          // (where it ran and set again)
  // the far shoulder, then the helm, sitting a hand's width over the neck
  hmPlate([Q(8, -64), Q(13, -69), Q(19, -65), Q(19, -58), Q(13, -56)], R.plateF, 41, 0.2);
  hmHelm(act ? o(13, -88) : o(4, -91), act ? 6 : 16, R);
  if (!act) { hmFist(o(19, -85), -112, R, R.plateF); }
  else hmFist(F, -50, R, R.plateF);
  // the near arm. At rest it's a shoulder, an elbow and a glove with smoke between; in Long Arm it has come right off
  if (act) {
    const A = [sh, o(-8, -40), o(22, -27), o(48, -31), o(68, -43)]; ehSmoke([[A, [9, 9, 8, 7, 5.5]], [[o(2, -32), o(6, -16), o(-6, -8)], [6, 4.5, 1]], [[o(36, -30), o(38, -14), o(26, -8)], [5.5, 4, 1]]], { seed: 14, lit: 0.1 });
    hmPlate([[10, -35], [17, -38], [25, -34], [25, -25], [17, -21], [10, -26]], R.plate, 51, 0.4);
    hmPlate([[43, -42], [56, -46], [61, -44], [62, -37], [56, -33], [44, -31], [41, -36]], R.plate, 52, 0.35);
    const c = o(22, -52), T = ['#ffffff', '#d8d4dc', '#8c8494', '#4c4454'].map(PK); rbArc(c, 72, 102, 10, -78, (r, k) => { const i0 = 0.45 + 0.5 * Math.pow(k, 0.7); return r < i0 || r > 1 - 0.06 * k ? 0 : T[clamp(Math.floor(k * 3.2 + (r < i0 + 0.1 ? 1 : 0)), 0, 3)]; });
    hmSword(H, hA, R, 44); hmFist(H, 14, R, R.plate);
    hmPlate([[-36, -62], [-33, -71], [-25, -74], [-18, -69], [-17, -61], [-25, -56], [-33, -56]], R.plate, 53, 0.3, 1); prLine(o(-33, -70), o(-20, -69), R.plate.h, true);          // (the shoulder, lifted off)
  } else {
    const e = o(3, -42); ehSmoke([[[sh, o(-20, -44), o(-2, -34), H], [8, 7.5, 6.5, 5]]], { seed: 14 });
    hmPlate([[-27, -48], [-20, -50], [-14, -44], [-16, -38], [-24, -39]], R.plate, 51, 0.35); hmPlate([[-3, -38], [9, -41], [13, -38], [12, -33], [0, -29], [-5, -32]], R.plate, 52, 0.3);
    hmSword(H, hA, R, 38); hmFist(H, 6, R, R.plate);
    hmPlate([[-32, -62], [-30, -70], [-23, -73.5], [-16, -69], [-15, -61], [-21, -56], [-29, -56]], R.plate, 53, 0.3, 1); prLine(o(-30, -69), o(-18, -69), R.plate.h, true); prPart(); prChain(ehP([[-31, -57], [-22, -56.5], [-15, -61]]), [1.1, 1.3, 1.1], R.edge);
  }
});
