'use strict';
// THE ARENA, STONE, ROUND 3: A LIFT IN A MINE SHAFT (docs/plan/87, 1.3). A small iron lift on one cable, halfway up a shaft with no bottom. Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arshaft      the lift, going up. The wall behind it and the two at the sides are long pictures that go round (ARS.H px), so they scroll for as long as anybody likes. You can see down through the floor
//   FIELDS.arshaftlow   the bottom of it, in red light, with what's left of the lift
//   ARS: where things are, in stage px. Four rows of lamps (lane, and none: the row over the empty end of the floor). A lamp is level with your head when it gets to the striped rail (rail)
// Everything here only draws. What moves it: js/foes/ar-shaft.js (shSee), which says how far the lift has come (off) and how fast it's going (spd, + the wall comes down past you)
const ARS = { lane: [226, 278, 330], none: 166, rail: 246, back: 262, front: 318, eye: 200, x0: 84, x1: 556, H: 720, ring: [334, 36], L0: 138, L1: 530, F0: 112, F1: 556 };
const arsX = (x, y) => 334 + (x - 334) * lerp(1, 444 / 392, (y - 262) / 56);          // (a place on the back edge of the floor, x, further to the front, y)
{
  const ROCK = arRamp(['#07080d', '#0c0e15', '#131620', '#1c202c', '#272d3b', '#363e4e', '#4a5464', '#66717f', '#8b96a0']), WOOD = arRamp(['#0b0809', '#150f0f', '#211817', '#30231f', '#43312a', '#5a4335', '#745845', '#93745b', '#b49878']), IRON = arRamp(['#08090d', '#10131a', '#1a1f29', '#272e3a', '#39424f', '#515c6a', '#6f7b88', '#97a2ac', '#c8d0d6']), RUST = arRamp(['#140b0a', '#24120e', '#3a1c13', '#552a19', '#753d22', '#985631', '#ba7848']), WET = arRamp(['#1c2836', '#2c3e50', '#466078', '#7090a8', '#a8c4d4']);
  const LR = 1120, FR = [0, 180, 360, 540];          // (the wall's picture is drawn a bit past where it starts over, so it never has to be cut in two)
  // a baulk of timber from (x0, y) to (x1, y), h high: grain along it, a lit top edge and a dark one, bolts
  const beam = (c, x0, x1, y, h, sd, v = 0) => { for (let j = 0; j < h; j++) for (let x = x0; x < x1; x++) { const g = arN(x / 26, (y + j) / 1.7, sd) - 0.5, k = arN(x / 60, 3, sd + 1); c.put(x, y + j, arPick(WOOD, 3.4 + v + 2.4 * g + 1.2 * (k - 0.5) + (j < 2 ? 2 : j > h - 3 ? -2.2 : 0) - (hash2(Math.floor(x / 3), j, sd) > 0.985 ? 2 : 0), x, y + j)); } };
  const post = (c, x, y0, y1, w, sd, v = 0) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const g = arN(i / 1.7 + 40, y / 24, sd) - 0.5; c.put(x + i, y, arPick(WOOD, 3 + v + 2.4 * g + (i < 2 ? 1.8 : i > w - 4 ? -2 : 0), x + i, y)); } };
  const bolt = (c, x, y) => { c.put(x, y, IRON[6]); c.put(x + 1, y, IRON[4]); c.put(x, y + 1, IRON[3]); c.put(x + 1, y + 1, IRON[1]); };
  const strap = (c, x, y, h, w = 7) => { for (let j = -1; j <= h; j++) for (let i = 0; i < w; i++) c.put(x + i, y + j, arPick(IRON, 3.2 + (i === 0 ? 2 : i === w - 1 ? -2 : 0) + (j < 0 ? 1.4 : 0) + 1.4 * (arN(i / 2, j / 3, 7) - 0.5), x + i, y + j)); bolt(c, x + 2, y + 2); bolt(c, x + 2, y + h - 4); };
  const lit = (x, y, L) => { let k = 0; for (const [a, b, r, p] of L) { const d = Math.hypot((x - a) / r, (y - b) / (r * (p || 1))); if (d < 1) k = Math.max(k, (1 - d) * (1 - d)); } return k; };
  // ---------------------------------------------------------------- the wall behind, 0 to 472 across
  function wall() {
    const c = arPaint(472, LR), W = 472, H = ARS.H, drift = [[352, 208, 74, 112], [18, 566, 60, 104]];
    arRock(c, 0, 0, W, H, () => true, ROCK, { w: 44, h: 25, seed: 401, lo: 1.1, hi: 6.2, crack: 0.8, cap: 1, tone: (x, y) => 1.6 * (arN2(x / 90, y / 70, 402) - 0.5) - 1.2 * Math.pow(Math.abs(x - 236) / 236, 3) });
    // cut by hand: rows of short strokes, all leaning one way
    for (let i = 0; i < 900; i++) { const x = 472 * hash2(i, 1, 403), y = H * hash2(i, 2, 403), n = 4 + 7 * hash2(i, 3, 403), lt = hash2(i, 4, 403) > 0.45; for (let j = 0; j < n; j++) { const X = Math.round(x + j * 0.6), Y = Math.round(y + j); if (Y < H) c.put(X, Y, ROCK[lt ? 6 : 1]); } }
    // water running down it
    for (let i = 0; i < 26; i++) { let x = 472 * hash2(i, 1, 404); const y0 = 180 * Math.floor(4 * hash2(i, 2, 404)) + 12, n = 40 + 120 * hash2(i, 3, 404); for (let j = 0; j < n; j++) { x += 0.7 * (hash2(i, j, 405) - 0.5); const e = 1 - j / n; if (bayer(Math.round(x), j) < e * 0.9) c.put(x, y0 + j, WET[hash2(i, j >> 2, 406) > 0.7 ? 2 : 1]); if (hash2(i, 5, 404) > 0.5 && bayer(Math.round(x) + 1, j) < e * 0.5) c.put(x + 1, y0 + j, WET[0]); } }
    // old tunnels going off it, dark, propped up, with a bit of track hanging out
    for (const [x0, y0, w, h] of drift) {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const u = (x - x0) / w - 0.5, d = Math.min(x - x0, x0 + w - x, (y - y0) * 1.3) / 26, k = clamp(d, 0, 1); c.put(x, y, arPick(ROCK, 2.6 * Math.pow(1 - k, 1.6) + 0.5 * (arN(x / 9, y / 7, 407) - 0.4) + (y > y0 + h - 12 ? 1.2 * (1 - Math.abs(u) * 1.6) : 0), x, y)); }
      { const m = x0 + w / 2, y = y0 + h; for (let k = 0; k < 9; k++) { const q = k / 8, hw = lerp(4, 16, q), yy = Math.round(lerp(y - 26, y + 2, q)); for (let i = -Math.round(hw) - 3; i <= hw + 3; i++) c.put(m + i, yy, WOOD[k > 4 ? 4 : 2]); } for (const s of [-1, 1]) for (let j = 0; j < 40; j++) { const q = j / 39, X = m + s * lerp(4, 16, q), Y = lerp(y - 28, y + 9, q); c.put(X, Y, IRON[q > 0.5 ? 6 : 3]); c.put(X + 1, Y, IRON[2]); } }
      post(c, x0 - 9, y0 - 4, y0 + h, 11, 408, 0.6); post(c, x0 + w - 2, y0 - 4, y0 + h, 11, 409, -0.4); beam(c, x0 - 16, x0 + w + 16, y0 - 14, 13, 410, 0.8); bolt(c, x0 - 5, y0 - 9); bolt(c, x0 + w + 2, y0 - 9);
    }
    // a ladder that's lost some of its rungs, and a pipe
    for (const x of [20, 34]) for (let y = 0; y < H; y++) { c.put(x, y, IRON[5]); c.put(x + 1, y, IRON[2]); } for (let y = 6; y < H; y += 12) { if (hash2(y, 3, 411) < 0.16 || (y > 550 && y < 680)) continue; for (let x = 22; x < 34; x++) { c.put(x, y, IRON[5]); c.put(x, y + 1, IRON[2]); } } for (let y = 552; y < 672; y++) for (const x of [20, 21, 34, 35]) c.put(x, y, 0xff0d0907 | 0);
    for (let y = 0; y < H; y++) for (let i = 0; i < 8; i++) c.put(444 + i, y, arPick(RUST, 2.4 + 2.2 * Math.sin((i + 0.6) / 8 * Math.PI) - (i > 5 ? 1.6 : 0) + 1.6 * (arN(i / 3, y / 13, 412) - 0.5), 444 + i, y)); for (let y = 60; y < H; y += 120) for (let j = 0; j < 9; j++) for (let i = -2; i < 10; i++) c.put(444 + i, y + j, arPick(IRON, 3 + (j < 2 ? 2.4 : j > 6 ? -1.6 : 0) + (i < 0 ? 1 : i > 8 ? -1 : 0), i, j));
    // the timber sets, every 180 px: a baulk right across, legs down the two corners
    for (const y of FR) { for (const x of [-4, 458]) post(c, x, y + 12, y + 180, 18, 413 + y, x < 0 ? 0.3 : -0.8); if (y) beam(c, 0, W, y - 11, 23, 414 + y); for (const x of [8, 112, 220, 330, 452]) if (y) strap(c, x, y - 11, 23); for (let x = 0; x < W; x++) for (let j = 0; j < 9; j++) if (y && bayer(x, j) < 0.7 - j * 0.07) { const q = c.get(x, y + 12 + j); if (q) c.put(x, y + 12 + j, ROCK[1]); } }
    beam(c, 0, W, 0, 12, 414, 0); beam(c, 0, W, H - 11, 11, 414, 0.4); for (const x of [8, 112, 220, 330, 452]) { strap(c, x, 0, 11); strap(c, x, H - 11, 11); }
    // four flat irons from top to bottom with a hook every so often. The lamps hang on these
    for (const X of [ARS.none].concat(ARS.lane)) { const x = X - ARS.x0 - 2; for (let y = 0; y < H; y++) { for (let i = 0; i < 5; i++) c.put(x + i, y, arPick(IRON, [5.4, 4.2, 3.6, 3, 0.8][i] + 1.4 * (arN(i, y / 9, 415) - 0.5) + (arN(1, y / 5, X) > 0.8 ? -1.2 : 0), x + i, y)); } for (let y = 22; y < H; y += 45) { bolt(c, x + 1, y); c.put(x + 1, y + 2, RUST[3]); c.put(x + 1, y + 4, RUST[2]); } }
    for (let y = H; y < LR; y++) for (let x = 0; x < W; x++) c.P[y * W + x] = c.P[(y - H) * W + x];
    return c;
  }
  // the same wall going past so fast that all of it runs together (n px of it at a time)
  function rush(c, n, sd) {
    const W = c.w, H = ARS.H, o = arPaint(W, LR), S = new Float64Array(3), col = y => c.P[(((y % H) + H) % H) * W]; void col; for (let x = 0; x < W; x++) {
      S.fill(0); const g = y => c.P[(((y % H) + H) % H) * W + x]; for (let y = 0; y < n; y++) { const p = g(y); S[0] += p & 255; S[1] += (p >> 8) & 255; S[2] += (p >> 16) & 255; }
      const k = 0.82 + 0.5 * hash2(x, 3, sd) * hash2(x >> 2, 5, sd); for (let y = 0; y < H; y++) { const b = (bayer(x, y) - 0.5) * 9, q = i => clamp(Math.round((S[i] / n * k + b) / 7) * 7, 0, 255); o.P[y * W + x] = packRGB(q(0), q(1), q(2)); const a = g(y), e = g(y + n); S[0] += (e & 255) - (a & 255); S[1] += ((e >> 8) & 255) - ((a >> 8) & 255); S[2] += ((e >> 16) & 255) - ((a >> 16) & 255); }
      if (hash2(x, 7, sd) > 0.86) { const y0 = Math.floor(H * hash2(x, 8, sd)), m = 60 + 150 * hash2(x, 9, sd); for (let j = 0; j < m; j++) if (bayer(x, y0 + j) < 0.75) o.P[((y0 + j) % H) * W + x] = hash2(x, 10, sd) > 0.6 ? WET[1] : ROCK[5]; } }
    for (let y = H; y < LR; y++) for (let x = 0; x < W; x++) o.P[y * W + x] = o.P[(y - H) * W + x]; return o;
  }
  // a side wall, seen along it: 0 is the far corner, 132 as near as you can see
  function side(m) {
    const c = arPaint(132, LR), W = 132, H = ARS.H; arRock(c, 0, 0, W, H, () => true, ROCK, { w: 30, h: 24, seed: 421 + m, lo: 0.4, hi: m ? 3.6 : 4.8, crack: 0.8, tone: x => -1.6 * x / 132 });
    for (const y of FR) { if (y) beam(c, 0, W, y - 11, 23, 422 + y + m, m ? -1.6 : -0.8); for (const x of [0, 74]) post(c, x, y + 12, y + 180, 15, 423 + y + m, m ? -1.8 : -0.9); if (y) for (const x of [16, 92]) strap(c, x, y - 11, 23, 6); }
    beam(c, 0, W, 0, 12, 422 + m, m ? -1.6 : -0.8); beam(c, 0, W, H - 11, 11, 422 + m, m ? -1.4 : -0.6); for (let y = H; y < LR; y++) for (let x = 0; x < W; x++) c.P[y * W + x] = c.P[(y - H) * W + x]; return c;
  }
  // ---------------------------------------------------------------- the lift. (0, 0) of the picture is (96, 190) on the stage
  const AX = 96, AY = 190; ARS.at = [AX, AY];
  const inFloor = (x, y) => { if (y < ARS.back || y >= ARS.front) return false; const u = 334 + (x - 334) / lerp(1, 444 / 392, (y - 262) / 56); return u >= ARS.L0 && u < ARS.L1 ? u : false; };
  function cage() {
    const c = arPaint(480, 170, -AX, -AY); let u;
    // bars from the back to the front with the dark showing between them, on four flat irons
    for (let y = ARS.back; y < ARS.front; y++) for (let x = 100; x < 570; x++) {
      if ((u = inFloor(x, y)) === false) continue; const k = (u - ARS.L0) / 11.2, f = k - Math.floor(k), b = f < 0.6, X = [262, 278, 296, 314].some(q => y >= q && y < q + 3), e = Math.min(u - ARS.L0, ARS.L1 - u) < 6, w = hash2(Math.floor(k), 3, 431);
      const near = clamp((y - 262) / 56, 0, 1); let v = null; if (e) v = 4.4 - 1.2 * (u > 334); else if (b) v = (f < 0.1 ? 5 : f > 0.5 ? 1.6 : 3.1) + 0.7 * near + 1.6 * (arN(k * 3, y / 7, 432) - 0.5) - (w > 0.82 ? 0.8 : 0); else if (X) v = y % 2 ? 2.2 : 1.4; if (v == null) continue;
      const rust = arN2(x / 17, y / 9, 433) > 0.66; c.put(x, y, arPick(rust ? RUST : IRON, rust ? v * 0.72 : v, x, y));
    }
    // its front edge: a girder with rivets, a kick of yellow and black at both ends, and the dark underneath
    for (let y = 318; y < 333; y++) for (let x = ARS.F0 - 4; x < ARS.F1 + 4; x++) { const j = y - 318, z = arN2(x / 21, j / 4, 434), hz = (x < ARS.F0 + 44 || x > ARS.F1 - 44) && j > 2 && j < 12; let col = arPick(z > 0.62 ? RUST : IRON, (j < 2 ? 6.6 : j < 3 ? 3.4 : j > 12 ? 1 : 3 - j * 0.1) + 1.5 * (z - 0.5), x, y); if (hz && z < 0.72) col = (Math.floor((x + j) / 7) & 1) ? arPick(IRON, 1.2, x, y) : PK(z > 0.52 ? '#8a6a20' : '#c0962c'); c.put(x, y, col); }
    for (let x = ARS.F0 + 52; x < ARS.F1 - 48; x += 22) { bolt(c, x, 322); bolt(c, x, 328); } for (let y = 333; y < 341; y++) for (let x = ARS.F0 + 6; x < ARS.F1 - 6; x++) if (bayer(x, y) < 0.95 - (y - 333) * 0.13) c.put(x, y, ROCK[0]);
    // the rail along the back, at the height of your head. The stripes have worn off in places
    for (let x = ARS.L0 - 2; x < ARS.L1 + 2; x++) { for (let j = 0; j < 5; j++) { const s = Math.floor((x + j) / 8) & 1, z = arN2(x / 9, j / 3, 435); c.put(x, 244 + j, j === 4 ? IRON[1] : z > 0.74 ? arPick(IRON, 3.4 - j * 0.5, x, j) : s ? PK(j ? '#241c16' : '#3e332a') : PK(j === 0 ? '#ffd668' : j < 3 ? '#d9a430' : '#9a7020')); } if ((x - ARS.L0) % 56 < 4) for (let y = 249; y < 264; y++) c.put(x, y, IRON[[6, 4, 3, 1][(x - ARS.L0) % 56]]); }
    // the posts at the back corners, with a hook on the top of each for the chain
    for (const x of [ARS.L0 - 4, ARS.L1 - 3]) for (let y = 198; y < 266; y++) for (let i = 0; i < 7; i++) c.put(x + i, y, arPick(IRON, [4.6, 5.8, 4.2, 3.4, 2.8, 2, 1][i] + 1.4 * (arN(i, y / 6, 436) - 0.5) + (y < 201 ? 1.6 : 0) - (y % 22 === 0 ? 2 : 0), x + i, y));
    for (const [x0, x1] of [[ARS.L0 - 2, ARS.F0], [ARS.L1 + 1, ARS.F1 - 1]]) for (let y = 246; y < 302; y++) { const X = Math.round(lerp(x0, x1, (y - 246) / 55)); for (let j = 0; j < 4; j++) c.put(X, y + j, IRON[[6, 4, 3, 1][j]]); }
    return c.done();
  }
  // the two posts at the front, drawn over everybody. (0, 0) is their middle at the floor
  function fpost() { const c = arPaint(14, 104, 7, 98); for (let y = -96; y < 4; y++) for (let i = -5; i < 6; i++) c.put(i, y, arPick(arN2(i / 4, y / 11, 437) > 0.68 ? RUST : IRON, (i < -3 ? 4.4 : i < -1 ? 5.6 : 4 - (i + 1) * 0.55) + (y < -93 ? 1.6 : 0) - (y % 24 === 0 ? 2.2 : 0) + 1.2 * (arN(i, y / 7, 438) - 0.5), i, y)); return c.done(); }
  // the dark up there and down there, over the walls
  function dark() { const c = arPaint(AW + 16, AH + 16, 8, 8), K = PK('#030408'); for (let y = -8; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) { const k = Math.max(clamp((70 - y) / 120, 0, 0.62), clamp((y - 262) / 90, 0, 0.96), clamp((Math.abs(x - 320) - 246) / 130, 0, 0.6)); if (k > 0 && bayer(x, y) < k) c.put(x, y, K); } return c.done(); }
  // an oil lamp in a wire cage: (0, 0) is the middle of its glass. What's lit in it is drawn live
  function lamp() {
    const c = arPaint(24, 44, 12, 25), B = arRamp(['#1a0f08', '#3a2410', '#6e4818', '#a87428', '#dca848', '#ffe08c']); for (let y = 0; y < 5; y++) { const w = [2, 3, 5, 6, 6][y]; for (let x = -w; x <= w; x++) c.put(x, -12 + y, arPick(B, 3.4 - x * 0.34 - (y === 4 ? 1.6 : 0), x, y)); } for (let y = 0; y < 5; y++) { const w = [6, 6, 5, 6, 7][y]; for (let x = -w; x <= w; x++) c.put(x, 7 + y, arPick(B, 3.2 - x * 0.32 - (y > 2 ? 1 : 0) + (y === 0 ? 1.4 : 0), x, y)); }
    for (let y = -8; y < 8; y++) for (const x of [-6, 6]) c.put(x, y, B[x < 0 ? 4 : 1]); for (let a = 0; a < 24; a++) { const q = Math.PI * (1 + a / 23); c.put(5 * Math.cos(q), -13 + 7 * Math.sin(q), B[a < 10 ? 4 : 2]); } for (let y = -24; y < -19; y++) { c.put(0, y, IRON[6]); c.put(1, y, IRON[2]); } return c.done();
  }
  // the light a lamp throws on the wall behind it
  function pool(cols, R = 74) { const c = arPaint(R * 2, R * 2, R, R), C = cols.map(PK); for (let y = -R; y < R; y++) for (let x = -R; x < R; x++) { const d = Math.hypot(x, y * 0.92) / R; if (d >= 1) continue; const v = Math.pow(1 - d, 1.7) * C.length + (bayer(x, y) - 0.5) * 0.9; if (v >= 1) c.put(x, y, C[Math.min(C.length - 1, Math.floor(v) - 1)]); } return c.done(); }
  FIELDS.arshaft = {
    name: 'The Shaft', sun: { x: -400, y: -400 }, sunCol: [90, 100, 140], amb: [0.6, 0.62, 0.78], lights: [{ x: 334, y: 250, r: 250, col: [150, 160, 200], a: 0.3 }],
    paint(ST) {
      const S = fieldCanvas(), Z = fieldCanvas(); for (let y = -8; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) S.put(x, y, ROCK[0]); ST.bg = S.done(); ST.front = Z.done();
      const w = wall(), l = side(0), r = side(1); this.parts = { wall: w.done(), left: l.done(), right: r.done(), wallF: rush(w, 110, 441).done(), leftF: rush(l, 110, 442).done(), rightF: rush(r, 110, 443).done(), cage: cage(), post: fpost(), dark: dark(), lamp: lamp(), pool: pool(['#1a0e06', '#2c1809', '#43260d', '#5e3711', '#7e4c18', '#a0651f', '#c4832b']), violet: pool(['#0c0414', '#180826', '#280e3e', '#3c165a', '#54207c'], 60) };
    },
  };
  // ================================================================ the bottom
  const HEAT = arRamp(['#160405', '#2c0806', '#4c0e08', '#76180a', '#a82a0e', '#dc4a16', '#ff7e2c', '#ffb85c', '#ffe6a4']), STONE = arRamp(['#050407', '#0b080d', '#140e14', '#20151b', '#301e23', '#46292a', '#633836', '#864c42', '#b06a54']);
  const glow = (x, y) => Math.exp(-Math.pow((x - 470) / 190, 2) - Math.pow((y - 196) / 90, 2)) + 0.4 * Math.exp(-Math.pow((x - 96) / 90, 2) - Math.pow((y - 210) / 60, 2));
  FIELDS.arshaftlow = {
    name: 'The Bottom of the Shaft', sun: { x: 470, y: 190 }, sunCol: [255, 92, 40], amb: [0.62, 0.44, 0.5], lights: [{ x: 470, y: 214, r: 330, col: [255, 84, 36], a: 0.62 }, { x: 96, y: 230, r: 180, col: [255, 90, 40], a: 0.34 }, { x: 262, y: 270, r: 190, col: [255, 190, 150], a: 0.34 }],
    paint(ST) {
      const S = fieldCanvas(), Z = fieldCanvas();
      // the far wall, and the heat coming off the pool under it
      arRock(S, -8, -8, AW + 8, 206, () => true, STONE, { w: 58, h: 34, seed: 454, lo: 0.4, hi: 4.4, crack: 0.9, cap: 0.7, tone: (x, y) => 3.6 * glow(x, y + 10) - 1.6 * clamp((90 - y) / 100, 0, 1) });
      for (let y = 120; y < 206; y++) for (let x = -8; x < AW + 8; x++) { const g = glow(x, y) * clamp((y - 116) / 74, 0, 1) * (0.7 + 0.6 * arN2(x / 26, y / 40, 455)); if (g > 0.35 && bayer(x, y) < (g - 0.35) * 0.9) S.put(x, y, HEAT[g > 0.95 ? 3 : 2]); }
      // where the shaft comes in, straight up over everybody
      for (let y = -8; y < 60; y++) for (let x = 120; x < 520; x++) { const e = Math.min(x - 120, 520 - x) / 24 - (y + 8) / 50; if (e > 0 && (e > 1 || bayer(x, y) < e)) S.put(x, y, STONE[0]); }
      // the pool: hot rock, still moving a bit, black skin on it
      for (let y = 186; y < 208; y++) for (let x = 306; x < AW + 8; x++) { const e = 0.2 + 1.5 * Math.min((x - 306) / 80, 1) * (1 - Math.abs(y - 198) / 12) + 0.7 * (arN(x / 18, y / 3, 456) - 0.5); if (e < 0.5) continue; const q = arN2(x / 22, y / 2.6, 457), z = Math.abs(q - 0.5) * 9; S.put(x, y, arPick(HEAT, z < 1.6 ? 7 - z * 2 : 1.2 + 1.4 * q, x, y)); }
      // the floor: black plates with the heat showing between them, bigger the nearer they are
      const row = new Float32Array(AH + 20); for (let y = 198, Y = 0; y < AH + 10; y++) { row[y - 190] = Y; Y += 2.5 / lerp(0.8, 1.55, (y - 198) / 162); }
      for (let y = 200; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) {
        const e = 201 + 4 * arN(x / 40, 3, 458) + (x > 300 ? 5 * smooth(clamp((x - 300) / 60, 0, 1)) : 0); if (y < e) continue; const k = lerp(0.8, 1.55, (y - 198) / 162), X = (x - 320) / k + 7 * arN(x / 15, y / 6, 450), Y = row[y - 190] + 7 * arN(x / 17 + 9, y / 7, 451), gx = Math.floor(X / 48), gy = Math.floor(Y / 44); let d1 = 9, d2 = 9, id = 0, sx = 0, sy = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const px = (gx + i + 0.5 + 0.86 * (hash2(gx + i, gy + j, 452) - 0.5)) * 48, py = (gy + j + 0.5 + 0.86 * (hash2(gx + i, gy + j, 453) - 0.5)) * 44, d = Math.hypot(X - px, Y - py) / 46; if (d < d1) { d2 = d1; d1 = d; id = hash2(gx + i, gy + j, 455); sx = (X - px) / 46; sy = (Y - py) / 46; } else if (d < d2) d2 = d; }
        const q = d2 - d1, near = Math.exp(-Math.pow((x - 262) / 100, 2) - Math.pow((y - 288) / 15, 2)), hot = clamp(arN2(x / 70, y / 26, 456) * 1.7 - 0.42 + 0.5 * glow(x, y - 24) - 0.5 * near, 0, 1), w = 0.035 + 0.075 * hot, g = glow(x, y - 22);
        if (q < w) S.put(x, y, hot > 0.24 ? arPick(HEAT, 1.4 + 5.6 * hot * (1 - q / w * 0.75), x, y) : STONE[0]); else S.put(x, y, arPick(STONE, 1.5 + 2 * (id - 0.35) + 2.1 * g - 1.3 * sy - 0.5 * sx + 1.5 * (arN2(x / 12, y / 5, 462) - 0.5) + (q < w + 0.08 ? 1.6 * hot + (sy < 0 ? 0.9 : -0.7) : 0) + (y - e < 2 ? 1.4 : 0), x, y));
      }
      // what's come down it before: cables, wheels, the sides of other lifts, as black shapes against the light
      const bar = (x0, y0, x1, y1, w, v, R = IRON) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); for (let j = -w; j <= w; j++) { const nx = -(y1 - y0) / n, ny = (x1 - x0) / n; S.put(x + nx * j, y + ny * j, arPick(R, v + (ny * j < 0 || nx * j < 0 ? 1.2 : -0.8) + (j === -w ? 0.8 : 0), x, y)); } } };
      for (const [x, y, s, a] of [[560, 204, 1, 0.5], [622, 200, 1.1, -0.4], [20, 202, 0.8, 0.3]]) { for (let i = 0; i < 5; i++) { const q = (i - 2) * 13 * s; bar(x + q, y, x + q * 0.8 + a * 60 * s, y - 62 * s, 1, 1.2); } bar(x - 32 * s, y - 20 * s, x + 32 * s, y - 34 * s, 1.5, 1.4); bar(x - 30 * s + a * 50 * s, y - 56 * s, x + 26 * s + a * 60 * s, y - 64 * s, 2, 1.6); }
      { const wx = 392, wy = 188; for (let a = 0; a < 200; a++) { const q = a / 200 * Math.PI * 2; for (let r = 19; r < 23; r++) S.put(wx + Math.cos(q) * r, wy + Math.sin(q) * r * 0.86, arPick(IRON, r > 21 ? 3 - 1.6 * Math.cos(q) : 1, a, r)); } for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3 + 0.3; bar(wx, wy, wx + Math.cos(q) * 19, wy + Math.sin(q) * 16, 1, 1.6); } }
      // yours, on its side, with the stripes still on the rail
      const T = (u, v) => [58 + u * 0.93 + v * 0.34, 214 - v * 0.94 + u * -0.1]; for (let i = 0; i < 15; i++) { const [a, b] = T(i * 11, 0), [d, e] = T(i * 11 + (i % 4 === 1 ? 5 : 0), 54); bar(a, b, d, e, 1.5, 2.6 + (i % 3) * 0.5, i % 5 === 2 ? RUST : IRON); } for (const v of [2, 28, 52]) { const [a, b] = T(-6, v), [d, e] = T(164, v); bar(a, b, d, e, v === 28 ? 1.5 : 3, 3.4); }
      for (let i = 0; i < 150; i++) { const [x, y] = T(i, 60 + 6 * Math.sin(i / 34)); for (let j = 0; j < 5; j++) S.put(x, y + j, Math.floor((i + j) / 8) & 1 ? PK('#2a1c18') : PK(j ? '#c88a28' : '#ffcc5c')); }
      // loose stone along the foot of the wall
      for (let i = 0; i < 70; i++) { const x = AW * hash2(i, 1, 463), y = 203 + 9 * hash2(i, 2, 463), g = glow(x, y); arStone(S, x, y, 2 + 6 * Math.pow(hash2(i, 3, 463), 2), STONE, { seed: 500 + i, v: 1.4 + 2.6 * g }); }
      ST.bg = S.done(); ST.front = Z.done();
    },
  };
}
// ---------------------------------------------------------------- putting it on the stage
// how far up the picture of the wall the top of the screen is, for a lift that's come off px
const arsAt = off => { const y = -8 - off; return ((y % ARS.H) + ARS.H) % ARS.H; };
// the three walls. fast 0..1: how much of them has run together. red 0..1: the light coming up from below
function arsWalls(q, off, fast) {
  const K = FIELDS.arshaft.parts; if (!K) return; const draw = (W, L, R) => {
    const y = Math.round(arsAt(off)); q.drawImage(W, 0, y, 472, 376, ARS.x0, -8, 472, 376);
    // the ones at the sides run past you, so they go by faster the nearer they are
    for (const [img, s] of [[L, -1], [R, 1]]) for (let i = 0; i < 94; i += 2) { const k = (237 + i) / 236, u = Math.min(130, 460 * (1 - 1 / k)), top = (-8 - ARS.eye) / k + ARS.eye + 8 + arsAt(off), h = 376 / k, x = s < 0 ? ARS.x0 - 2 - i : ARS.x1 + i; let y0 = Math.round(top); if (y0 >= ARS.H) y0 -= ARS.H; q.drawImage(img, Math.floor(u), y0, 1, Math.round(h), x, -8, 2, 376); }
  };
  if (fast < 1) draw(K.wall, K.left, K.right); if (fast > 0) { q.globalAlpha = Math.min(1, Math.ceil(fast * 5) / 5); draw(K.wallF, K.leftF, K.rightF); q.globalAlpha = 1; }
}
// the shaft going down, through the gaps in the floor: the timbers one inside another, and (red 0..1) what's at the bottom of it
function arsDown(q, off, red, dy = 0) {
  q.save(); q.beginPath(); q.moveTo(ARS.L0, ARS.back + dy); q.lineTo(ARS.L1, ARS.back + dy); q.lineTo(ARS.F1, ARS.front + dy); q.lineTo(ARS.F0, ARS.front + dy); q.closePath(); q.clip(); q.fillStyle = '#04050a'; q.fillRect(ARS.F0, ARS.back + dy, 444, 56); const cx = 334, cy = 292 + dy;
  for (let i = 9; i >= 0; i--) { const z = i + 1 - (((off / 180) % 1) + 1) % 1, k = 1 / (0.35 + z * 0.62); if (k < 0.12) continue; const w = 250 * k, h = 40 * k, c = red > 0 ? mixRGB([30, 34, 46], [150, 34, 16], clamp(red * 1.3 - 0.1 * (8 - i), 0, 1)) : [30, 34, 46], b = clamp(k * 0.9, 0.2, 1); q.fillStyle = `rgb(${c.map(v => Math.round(v * b)).join()})`; const t = Math.max(1, Math.round(5 * k)); q.fillRect(Math.round(cx - w), Math.round(cy - h), Math.round(2 * w), t); q.fillRect(Math.round(cx - w), Math.round(cy + h) - t, Math.round(2 * w), t); q.fillRect(Math.round(cx - w), Math.round(cy - h), t, Math.round(2 * h)); q.fillRect(Math.round(cx + w) - t, Math.round(cy - h), t, Math.round(2 * h)); }
  if (red > 0) { const R = Math.min(1, red * 12) * 11 + 232 * Math.pow(red, 2.4), C = ['#4c0e08', '#a82a0e', '#ff7e2c', '#ffe6a4']; C.forEach((c, i) => { const w = R * (1 - i * 0.2), h = Math.max(1, w * 0.2); q.fillStyle = c; for (let j = -Math.ceil(h); j <= h; j++) { const e = Math.round(w * Math.sqrt(Math.max(0, 1 - (j * j) / (h * h + 0.01)))); q.fillRect(Math.round(cx - e), Math.round(cy + j), e * 2, 1); } }); }
  q.restore();
}
// the lift itself. dy: down by, tip: how much lower its right end is (px a px along)
function arsCage(q, dy = 0, tip = 0) { const K = FIELDS.arshaft.parts; if (!K) return; const [x, y] = ARS.at; if (Math.abs(tip) < 0.002) { q.drawImage(K.cage, x, y + Math.round(dy)); return; } const n = 12, w = K.cage.width; for (let i = 0; i < w; i += n) q.drawImage(K.cage, i, 0, Math.min(n, w - i), K.cage.height, x + i, y + Math.round(dy + (x + i + n / 2 - 334) * tip), Math.min(n, w - i), K.cage.height); }
function arsPosts(q, dy = 0, tip = 0) { const K = FIELDS.arshaft.parts; if (!K) return; for (const x of [ARS.F0 - 2, ARS.F1 + 1]) q.drawImage(K.post, x - 7, 326 - 98 + Math.round(dy + (x - 334) * tip)); }
