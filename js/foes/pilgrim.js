'use strict';
// THE ASH PILGRIM, drawn: look A, "the Pilgrim" (the user's pick, 2026-12-10, docs/look/foes/greatsword-looks.png; first
// drawn in tools/knight-concept.js). One of the ash people grown huge: burnt wraps to the knees, a deep hood, the lower
// face wrapped, two ember eyes; a broad notched slab of black iron with a glowing crack down it, carried across the back of
// the neck with both wrists hooked over it like a yoke. A cloud of ash hangs round him. Dark body, one accent: the crack.
// Moves and rules: pilgrim-moves.js. Effects, sounds, entrance and fall: pilgrim-fx.js.
//
// Pose channels over cast.js's (x+ is toward the party):
//   pa     the sword's angle from the near hand (0 at the party, 90 down, 180 behind); goes the short way round
//   psi    the sword's heading, swung flat round him: at pa 181, 0 is behind, -90 toward us, -180 in front, -270 far side
//   turn   the whole of him turned: 0 facing the party, 90 facing us, 180 away, 270 his back to us
//   two    the far hand on the grip too    held  the sword in his hands (0: it is in the ground, or in the air)
//   emb    how deep the tip may go into the ground     hot  how far the blade's end glows (Ember Grind)
//   kn     down on one knee     go gait  walking     cl  his cloth thrown back (+) or forward
//   T chg  the time, and the storm in the sword, from the fight (ART.pilgrim.state)

const PG_R = {
  pgWrap: ['#0d0a09', '#221b17', '#3b3029', '#62523f'],
  pgWrapF: ['#080606', '#151110', '#261f1b', '#3c322a'],
  pgBand: ['#17110c', '#33281e', '#584734', '#8a7253'],
  pgCoat: ['#080707', '#15110f', '#25201c', '#403730'],
  pgIron: ['#050506', '#101014', '#1f1f27', '#4a4a56'],
  pgRope: ['#1e150d', '#4a3722', '#806240', '#b8945e'],
};
const PG_PAL = { h: '#080606', H: '#1b1613', J: '#33291f', K: '#57483a', s: '#120d0b', S: '#2a1f1a', E: '#ff8a24', e: '#ffe08a', w: '#1a1613', W: '#3a3128', V: '#5c4f40' };
const PGK = { ramps: PG_R, pal: PG_PAL, hip: 32, sh: 19, headUp: 38, thigh: 16, shin: 16 };
PGK.side = [
  '................',
  '....hhhhhhh.....',
  '..hhHJKKJJJhh...',
  '..hHJJKJJJJJJh..',
  '.hHHJJJJJKKKJJh.',
  '.hHHJHHHJJJJJJh.',
  '.hHHHJHhhhhhhhh.',
  '.hHHJHHhssssssh.',
  '.hHHHJHhsEesEes.',
  '.hHHHHHhssssssh.',
  '.hHHJHHhwWVWWVw.',
  '.hHHHJHhwWWVWWw.',
  '..hHHHHhwVWWWw..',
  '..hhHHHhwwWWw...',
  '...hhhhhhhhh....',
  '................',
];
PGK.front = [
  '................',
  '.....hhhhhh.....',
  '...hhHJKKJJhh...',
  '..hHJJJKKJJJJh..',
  '..hHJHJJJJHJJh..',
  '.hHJHhhhhhhHJJh.',
  '.hHJHhssssshJJh.',
  '.hHHhssssssshJh.',
  '.hHJhsEessEeshh.',
  '.hHJhssssssshJh.',
  '.hHHhwWVWWVwhJh.',
  '.hHJhwWWVWWwhJh.',
  '..hHHhwVWWwhJh..',
  '..hhHHhwwwhHhh..',
  '....hhhhhhhh....',
  '................',
];
PGK.back = [
  '................',
  '.....hhhhhh.....',
  '...hhHJKKJJhh...',
  '..hHJJKKJJJJJh..',
  '..hHJHJKJJHJJh..',
  '.hHJHHJJJJJHJJh.',
  '.hHHJHJHJJHJHJh.',
  '.hHJHHJJHJJHJHh.',
  '.hHHHJHHJHJHJHh.',
  '.hHJHHHJHJHHJHh.',
  '.hHHHJHHHJHJHHh.',
  '.hHHHHHJHHHHJHh.',
  '..hHHJHHHJHHHh..',
  '..hhHHHHHHHHhh..',
  '....hhhhhhhh....',
  '................',
];
PGK.away = PGK.side.map(r => r.split('').reverse().join(''));
const PG_ARM = 15, PG_BLADE = 76, PG_GRIP = 11;

// ---------------------------------------------------------------- the sword, one drawing for his hands and for the effects
// the colour of the sword k along it and s across it (0 nothing). hot: how far the end glows; chg: the storm in it; T the time
const PG_STEEL = ['#050506', '#121217', '#22222b', '#4d4d5a', '#8a8794'].map(PK), PG_WRAPC = ['#1a120c', '#4a3722', '#7a5c3a'].map(PK);
const PG_GLOW = ['#5a1404', '#c8400c', '#ff8a24', '#ffd070', '#fff6d8'].map(PK), PG_STORM = ['#2a1650', '#6a44b8', '#ab88f4', '#e6dcff', '#ffffff'].map(PK);
function pgSwordPx(k, s, hot, chg, T) {
  if (k < -PG_GRIP - 3.9 || k > PG_BLADE || Math.abs(s) > 7.5) return 0;
  if (k < -PG_GRIP) { const d = Math.hypot(k + PG_GRIP + 1.4, s); return d > 2.4 ? 0 : d < 0.9 ? PG_STEEL[0] : PG_STEEL[s < 0 ? 3 : 2]; }          // (a ring)
  if (k < 0) return Math.abs(s) > 1.3 ? 0 : PG_WRAPC[((Math.floor(k + s) % 3) + 3) % 3 === 0 ? 0 : s < 0 ? 2 : 1];
  if (k < 2.6) return Math.abs(s) > 6.8 ? 0 : PG_STEEL[s < -1 ? 3 : 1];          // (the guard: one flat bar)
  // the blade: a slab, its edges chipped, its end broken off slantwise
  const cell = Math.floor(k / 4), chipT = hash2(cell, 1, 5) < 0.26 ? 1.4 * hash2(cell, 3, 5) + 0.6 : 0, chipB = hash2(cell, 2, 5) < 0.34 ? 1.7 * hash2(cell, 4, 5) + 0.7 : 0;
  const w = 5.6 + 0.6 * Math.min(1, k / 60); if (s < -w + chipT || s > w - chipB || k > PG_BLADE - 1 - (s + w) * 0.42) return 0;
  const seam = Math.sin(k * 0.33) * 0.9 + (hash2(Math.floor(k / 5), 9, 7) - 0.5) * 1.8 + 0.3, d = Math.abs(s - seam);
  if (hot > 0.01) {          // the heat, climbing back up it from the end
    const h = hot * 1.5 - (PG_BLADE - k) / 34 + (hash2(Math.floor(k / 2), Math.floor(s), 3) - 0.5) * 0.16 - Math.abs(s) * 0.02;
    if (h > 0.12) return PG_GLOW[h > 1.3 && Math.abs(s) < 1.6 ? 4 : h > 1.05 && Math.abs(s) < 3.4 ? 3 : h > 0.62 ? 2 : h > 0.3 ? 1 : 0];          // (2026-12-29: red hot with a bright middle; it burned out to a white block)
  }
  if (k > 7 && k < PG_BLADE - 9) {          // the crack, alight
    const G = chg > 0.5 ? PG_STORM : PG_GLOW, p = 0.5 + 0.5 * Math.sin(T * (chg > 0.5 ? 9 : 2.6) - k * 0.14) + (hash2(Math.floor(k / 3), Math.floor(T * 5), 3) - 0.5) * 0.5;
    if (d < 0.62) return G[p > 0.82 ? 4 : p > 0.4 ? 3 : 2];
    if (d < 1.4 && hash2(Math.floor(k), 8, 3) < 0.75) return G[chg > 0.5 && p > 0.6 ? 1 : 0];
  }
  if (s < -w + chipT + 1) return PG_STEEL[hash2(cell, 6, 5) < 0.3 ? 4 : 3];
  if (s > w - chipB - 1) return PG_STEEL[0];
  return PG_STEEL[s < -1.5 && hash2(Math.floor(k / 3), Math.floor(s), 11) < 0.7 ? 2 : s > 2.6 ? 0 : 1];
}
// stamps it into the sprite for the frame's sword D (pgRig's G.sw); nothing of it below the line floor
function pgSword(D, p, floor) {
  prPart();
  const L = D.L, x1 = D.x + D.ux * L * PG_BLADE, y1 = D.y + D.uy * L * PG_BLADE, x0 = D.x - D.ux * L * 15, y0 = D.y - D.uy * L * 15;
  for (let y = Math.floor(Math.min(y0, y1) - 8); y <= Math.min(floor, Math.max(y0, y1) + 8); y++) {
    const Y = y - PR.oy; if (Y < 0 || Y >= PR.h) continue;
    for (let x = Math.floor(Math.min(x0, x1) - 8); x <= Math.max(x0, x1) + 8; x++) {
      const X = x - PR.ox; if (X < 0 || X >= PR.w) continue;
      const dx = x + 0.5 - D.x, dy = y + 0.5 - D.y, c = pgSwordPx((dx * D.ux + dy * D.uy) / L, (dy * D.ux - dx * D.uy) / D.W * (D.ux < 0 ? -1 : 1), p.hot, p.chg, p.T);
      if (c) { const i = Y * PR.SW + X; PR.col[i] = c; PR.id[i] = PR.cur; }
    }
  }
}

// ---------------------------------------------------------------- the body for a pose
function pgRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1), kn = clamp(p.kn || 0, 0, 1), tc = Math.cos(p.turn * D2R), ts = Math.sin(p.turn * D2R);
  if (go > 0) {          // a slow heavy walk: the body comes down onto each foot and rolls over it
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 2 + 14 * s, go); q.fb = lerp(p.fb, 1 - 14 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 4; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 4;
    q.drop = p.drop + go * 2.6 * Math.abs(s); q.lean = p.lean + go * 2 * s; q.tip = p.tip + go * 3 * Math.abs(s); q.pa = p.pa + go * 2.4 * c;
  }
  q.lean *= tc; q.ff *= lerp(1, tc, 0.8); q.fb *= lerp(1, tc, 0.8);
  if (Math.abs(ts) > 0.3) { q.ff += 5 * Math.abs(ts); q.fb -= 5 * Math.abs(ts); }
  const G = castRig(PGK, q); G.p = q; G.tc = tc; G.ts = ts;
  if (kn > 0) {
    const mix = (L, H, K, F) => { for (const [k, v] of [['H', H], ['K', K], ['F', F]]) L[k] = { x: lerp(L[k].x, v.x, kn), y: lerp(L[k].y, v.y, kn) }; };
    mix(G.back, { x: -2, y: G.hipY + 1 }, { x: -7, y: -3 }, { x: -22, y: -2 }); mix(G.front, { x: 2, y: G.hipY + 1 }, { x: 15, y: G.hipY - 1 }, { x: 15, y: -2 });
  }
  // points on him given facing forward, carried round as he turns
  const cx = G.lean * 0.6, rnd = (x, y) => ({ x: cx + x * tc, y: y + q.drop + x * ts * 0.3 });
  G.sR = { x: G.lean * 0.8 - 3 * tc - 8 * ts, y: G.sR.y }; G.sL = { x: G.lean * 0.8 + 3 * tc + 8 * ts, y: G.sL.y };
  G.hand = rnd(p.rHx, p.rHy); G.handL = rnd(p.lHx, p.lHy);
  // the sword: its way in the round, then seen from the side; the tip stops at the ground
  const b = p.psi * D2R, ra = q.pa * D2R, X = Math.cos(ra) * Math.cos(b), Z = Math.cos(ra) * Math.sin(b), wx = X * tc - Z * ts, wz = X * ts + Z * tc;
  let ux = wx, uy = Math.sin(ra) + wz * 0.3;
  if (p.held > 0.5 && uy > 0 && G.hand.y + uy * PG_BLADE > p.emb && Math.abs(ux) > 0.12) { const u1 = Math.max(0, (p.emb - G.hand.y) / PG_BLADE), h = Math.hypot(ux, uy); uy = Math.min(uy, u1); ux = Math.sign(ux) * Math.sqrt(Math.max(0.01, h * h - uy * uy)); }
  const L = Math.max(0.2, Math.hypot(ux, uy));
  G.sw = { x: G.hand.x, y: G.hand.y, ux: ux / L, uy: uy / L, L, W: lerp(1, 0.5, clamp(Math.abs(wz) * 1.15, 0, 1)), z: wz };
  G.at = (k, s = 0) => ({ x: G.sw.x + G.sw.ux * k * L - G.sw.uy * s, y: G.sw.y + G.sw.uy * k * L + G.sw.ux * s });
  G.tip = G.at(PG_BLADE - 3);
  if (p.two > 0) { const h = G.at(-PG_GRIP + 2), k = smooth(clamp(p.two, 0, 1)); G.handL = { x: lerp(G.handL.x, h.x, k), y: lerp(G.handL.y, h.y, k) }; }
  const bias = tc >= 0 ? 1 : -1; G.elR = bwElbow(G.sR, G.hand, PG_ARM, PG_ARM, bias); G.elL = bwElbow(G.sL, G.handL, PG_ARM, PG_ARM, bias);
  return G;
}
// an arm wrapped in bands to the knuckles
function pgArm(s, e, h, R, far) {
  prPart(); prCap(s, e, 4, 3.2, far ? R.pgWrapF : R.pgWrap);
  prPart(); prCap(e, h, 3.1, 2.5, far ? R.pgWrap : R.pgBand);
  const L = Math.hypot(h.x - e.x, h.y - e.y) || 1, nx = -(h.y - e.y) / L * 3, ny = (h.x - e.x) / L * 3;
  for (const k of [0.25, 0.5, 0.75]) { const x = lerp(e.x, h.x, k), y = lerp(e.y, h.y, k); prLine({ x: x - nx - ny * 0.3, y: y - ny }, { x: x + nx + ny * 0.3, y: y + ny }, (far ? R.pgWrap : R.pgBand).d, true); }
  prPart(); prEll(h, 2.9, 2.7, R.pgBand); prDot({ x: h.x - 1, y: h.y - 1.5 }, R.pgBand.h);
}
// a long burnt strip of cloth from a, hanging and blown back by w, its end torn
function pgStrip(a, len, w, T, R, seed, th) {
  const P = [a]; let x = a.x, y = a.y;
  for (let i = 1; i <= 5; i++) { const k = i / 5; x += (w * (0.4 + k) + Math.sin(T * 2.6 + seed - k * 4) * 5 * k) * 0.42; y += len / 5 * (1 - Math.min(0.75, Math.abs(w) * 0.035 * (1 + k))); P.push({ x, y: Math.min(-1, y) }); }
  prPart(); prChain(P, [th, th, th * 0.9, th * 0.8, th * 0.6, 0.6], R);
  prLine(P[1], P[4], R.d, true);
}
function pgBody(G, R, p) {
  const ux = G.lean, y = G.hipY, sh = G.sR.y, kn = clamp(p.kn, 0, 1), hf = G.front.K, hb = G.back.K, c = G.tc, cl = p.cl, B = 13, lo = Math.max(hf.y, hb.y);
  for (const L of [G.back, G.front]) {
    castLeg(L, R.pgWrapF, R.pgWrap, { r: 4, boot: 0.2 });
    prPart(); prCap(L.K, L.F, 3.8, 2.7, L === G.front ? R.pgWrap : R.pgWrapF); prPart(); prCap({ x: L.F.x - 1.5, y: L.F.y + 0.6 }, { x: L.F.x + 4.5 * (G.tc < -0.3 ? -1 : 1), y: L.F.y + 1 }, 2, 1.3, L === G.front ? R.pgWrap : R.pgWrapF);
    for (const k of [0.3, 0.52, 0.74]) prLine({ x: lerp(L.K.x, L.F.x, k) - 3, y: lerp(L.K.y, L.F.y, k) + 1 }, { x: lerp(L.K.x, L.F.x, k) + 3, y: lerp(L.K.y, L.F.y, k) - 1 }, R.pgBand.l, true);
  }
  // the skirt of burnt wraps to the knees, split in hanging tongues, singed at the hem
  const l = Math.min(hf.x, hb.x) - 5 - cl * 0.8, r = Math.max(hf.x, hb.x) + 5 - cl * 0.5, N = 7, A = [{ x: ux * 0.6 - B + 1, y: y - 3 }, { x: ux * 0.6 + B - 1, y: y - 3 }];
  for (let i = 0; i <= N * 2; i++) { const k = i / (N * 2), up = i % 2; A.push({ x: lerp(r, l, k) + (up ? 0 : -cl * 0.35), y: Math.min(-1, lerp(lo + 7, y + 12, kn) - (up ? 4 + 2 * hash2(i, 1, 4) : 2.5 * hash2(i, 2, 4)) - Math.abs(k - 0.5) * 5 * (1 - kn)) }); }
  prPart(); prPoly(A, R.pgCoat, 0.8); prStrokes(R.pgCoat, Math.PI / 2 + 0.1 + cl * 0.03, { len: 13, wid: 1, seed: 21, clump: 0.2 });
  for (let i = 2; i < A.length; i += 2) if (hash2(i, 5, 2) < 0.8) prDot({ x: A[i].x, y: A[i].y - 1 }, PG_GLOW[hash2(i, Math.floor(p.T * 3), 2) < 0.5 ? 1 : 0]);          // (the hem still smoulders)
  if (kn > 0.5) { const L = G.front; prPart(); prCap(L.H, L.K, 5, 4.2, R.pgCoat); prPart(); prCap(L.K, L.F, 3.8, 2.8, R.pgWrap); prPart(); prCap({ x: L.F.x - 1, y: -1 }, { x: L.F.x + 5, y: -0.8 }, 1.7, 1.2, R.pgWrap); }
  // the chest, bound round and round
  prPart(); prPoly([{ x: ux - 12, y: sh }, { x: ux + 12, y: sh }, { x: ux * 0.85 + 13.5, y: sh + 8 }, { x: ux * 0.6 + B - 2, y: y }, { x: ux * 0.6 - B + 2, y: y }, { x: ux * 0.85 - 14, y: sh + 8 }], R.pgWrap, 0.9);
  for (let k = 0; k < 5; k++) { const yy = lerp(sh + 6, y - 2, k / 4), x = lerp(ux, ux * 0.6, k / 4), d = k & 1 ? 1.5 : -1.5; prLine({ x: x - 13, y: yy + d }, { x: x + 13, y: yy - d }, R.pgWrap.d, true); }
  // the rope: one strap across, twice round the waist; a knot for every day he has walked, hanging at his hip
  prLine({ x: ux - 10 * c, y: sh + 2 }, { x: ux * 0.6 + 11 * c, y: y - 3 }, R.pgRope.m, true); prLine({ x: ux - 10 * c, y: sh + 3 }, { x: ux * 0.6 + 11 * c, y: y - 2 }, R.pgRope.d, true);
  for (const d of [0, 2.4]) {
    const q = x => ({ x: ux * 0.6 + x, y: y - 2 + d + 2.4 * (1 - (x * x) / (B * B)) });
    for (let x = -B + 1; x < B - 1; x++) { const a = q(x); prDot(a, (x + Math.round(d)) % 3 ? R.pgRope.m : R.pgRope.l); prDot({ x: a.x, y: a.y + 1 }, R.pgRope.d); }
  }
  const kx = ux * 0.6 + 7 * c, sw = Math.sin(p.T * 2.1) * 1.2 - cl * 0.5;
  for (let j = 0; j < 2; j++) {
    prPart(); prNoRim(); prChain([{ x: kx + j * 3, y: y + 2 }, { x: kx + j * 3 + sw * 0.4, y: y + 9 }, { x: kx + j * 3 + sw, y: y + 16 - j * 4 }], [0.8, 0.7, 0.6], R.pgRope);
    for (let i = 1; i < 5 - j; i++) prDot({ x: kx + j * 3 + sw * i / 5, y: y + 2 + i * 3.2 }, R.pgRope.h);
  }
}
// the hood's mantle: heavy, ragged, down over the shoulders
function pgMantle(G, R, p) {
  const ux = G.lean, y = G.sR.y, b = 18;
  prPart(); prPoly([{ x: ux - b - 1 - p.cl * 0.4, y: y + 10 }, { x: ux - b + 1, y: y + 1 }, { x: ux - 8, y: y - 5 }, { x: ux + 8, y: y - 5 }, { x: ux + b - 1, y: y + 1 }, { x: ux + b + 1, y: y + 9 }, { x: ux + 11, y: y + 7 }, { x: ux + 8, y: y + 12 }, { x: ux + 3, y: y + 8 },
    { x: ux - 2, y: y + 13 }, { x: ux - 6, y: y + 8 }, { x: ux - 11, y: y + 12 }], R.pgWrap, 0.7);
  prStrokes(R.pgWrap, Math.PI / 2 + 0.2, { len: 8, wid: 1, seed: 23, clump: 0.2 });
}

// ---------------------------------------------------------------- poses
const PG_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 8, fb: -8, lean: 1, tip: 6, drop: 2, rHx: 11, rHy: -50, lHx: -12, lHy: -51, pa: 181, psi: 0, turn: 0, two: 0, held: 1, emb: 1, hot: 0, kn: 0, go: 0, gait: 0, run: 0, cl: 0, T: 0, chg: 0 });
const pgP = (o, from = PG_BASE) => Object.assign({}, from, o);
const PG_POSES = (function () {
  const P = { idle: pgP({}) };
  P.home = P.idle;
  const A = o => pgP(Object.assign({ adv: 1 }, o));
  // the walk up and back, the sword across his shoulders
  P.pgWalk = A({ go: 1, run: 1, lean: 5, tip: 8, drop: 3, cl: 5 });
  P.pgWalkB = pgP({ go: 1, run: 1, lean: -3, tip: 4, drop: 3, cl: -4 });
  // the sword off his shoulders: the hilt hauled down, the blade going up over his head. (Upright, its heading doesn't
  // matter, so a flat swing can start and end here.) pgCatch: it comes down across his neck and his knees give. The H
  // ones are at home, the others where he strikes from
  const up = { lean: -2, tip: -4, drop: 1, ff: 9, fb: -9, rHx: 12, rHy: -60, two: 1, pa: 270, cl: -2 }, cat = { lean: 4, tip: 14, drop: 7, ff: 10, fb: -9, pa: 179, cl: 4 }, hv = { lean: 2, tip: 4, drop: 6, ff: 14, fb: -10, rHx: 15, rHy: -46, two: 1, pa: 336 };
  P.pgUp = A(up); P.pgUpH = pgP(up); P.pgCatch = A(cat); P.pgCatchH = pgP(cat); P.pgHeave = A(hv); P.pgHeaveH = pgP(hv);

  // ---- Shoulder Drop: his head goes down and the hilt with it; the blade rolls up over him, hangs, and falls
  P.pgTip = A({ lean: 7, tip: 18, drop: 8, ff: 11, fb: -9, rHx: 15, rHy: -44, lHx: -8, lHy: -52, pa: 196, cl: 3 });
  P.pgRoll = A({ lean: 1, tip: 8, drop: 5, ff: 12, fb: -9, rHx: 17, rHy: -52, two: 1, pa: 240 });
  P.pgOver = A({ lean: -4, tip: -8, drop: -1, ff: 13, fb: -9, fby: 2, rHx: 13, rHy: -72, two: 1, pa: 287, cl: -3 });
  P.pgDropHit = A({ lean: 16, tip: 20, drop: 13, ff: 18, fb: -13, rHx: 17, rHy: -41, two: 1, pa: 24, emb: 5, cl: -9 });
  P.pgDropF = A({ lean: 18, tip: 26, drop: 15, ff: 18, fb: -13, rHx: 16, rHy: -40, two: 1, pa: 22, emb: 6, cl: 3 });

  // ---- Millwheel: wound low behind; out flat, back flat, then all the way round after it
  const M = o => A(Object.assign({ two: 1, drop: 7, ff: 14, fb: -12, pa: 178 }, o));
  P.pgMillWind = M({ lean: -9, tip: 4, drop: 9, rHx: -14, rHy: -38, psi: 14, pa: 184, cl: -3 });
  P.pgMillGo = M({ lean: 2, tip: 8, drop: 10, rHx: 10, rHy: -33, psi: -86, cl: 8 });
  P.pgMill1 = M({ lean: 10, tip: 12, drop: 11, pa: 175, rHx: 19, rHy: -34, psi: -176, cl: 6 });
  P.pgMill1F = M({ lean: 10, tip: 4, drop: 8, ff: 17, rHx: 17, rHy: -44, psi: -236, pa: 184, cl: -3 });
  P.pgMill2 = M({ lean: 10, tip: 12, drop: 11, pa: 175, rHx: 19, rHy: -35, psi: -182, cl: -8 });
  P.pgMill2F = M({ lean: 4, tip: 6, rHx: 15, rHy: -38, psi: -120, turn: 34, cl: -7 });
  P.pgMillT1 = M({ lean: 5, tip: 6, drop: 8, rHx: 18, rHy: -37, psi: -140, turn: 140, cl: -6 });
  P.pgMillT2 = M({ lean: 5, tip: 6, drop: 8, rHx: 19, rHy: -37, psi: -160, turn: 262, cl: -6 });
  P.pgMill3 = M({ lean: 14, tip: 14, drop: 13, pa: 174, ff: 18, fb: -14, rHx: 20, rHy: -35, psi: -176, turn: 0, cl: -10 });
  P.pgMill3F = M({ lean: 15, tip: 14, drop: 14, ff: 18, fb: -14, rHx: 16, rHy: -34, psi: -122, turn: 12, cl: 3 });
  P.pgMillLift = M({ lean: 0, tip: 0, drop: 3, rHx: 13, rHy: -56, psi: -150, pa: 262 });

  // ---- Yoke Spin: hooked over it, he leans out and goes round; the long end comes past them each time
  const Y = o => A(Object.assign({ lean: 2, tip: 10, drop: 5, ff: 7, fb: -7, cl: -7 }, o));
  P.pgYokeSet = Y({ turn: -38, lean: -3, drop: 8, cl: 3 });
  P.pgYokeQ = Y({ turn: 100, drop: 8, pa: 168 }); P.pgYokeH = Y({ turn: 186, drop: 9, pa: 154, tip: 2 }); P.pgYoke0 = Y({ turn: 330, drop: 5, pa: 192 }); P.pgYokeR = Y({ turn: 300, drop: 7, pa: 188 });
  P.pgYokeStop = Y({ turn: 0, lean: 7, tip: 16, drop: 9, ff: 13, fb: -10, cl: 9 });
  P.pgDizzy = A({ lean: -4, tip: -2, drop: 4, pa: 187, ff: 11, fb: -8, cl: -3 });
  P.pgDizzy2 = A({ lean: 3, tip: 10, drop: 3, pa: 178, cl: 2 });

  // ---- Grave Marker: coiled right back, thrown off one foot; empty-handed he walks up, takes the grip, and hauls
  const E = { held: 0, pa: 88 };
  P.pgThrowWind = pgP({ lean: -13, tip: -6, drop: 6, ff: 14, fb: -12, ffy: 2, rHx: -6, rHy: -66, two: 1, pa: 214, cl: -4 });
  P.pgThrow = pgP({ lean: 13, tip: 8, drop: 3, ff: 17, fb: -12, fby: 5, rHx: 20, rHy: -62, two: 1, pa: 318, cl: -10 });
  P.pgThrown = pgP(Object.assign({ lean: 14, tip: 10, drop: 4, ff: 17, fb: -12, fby: 6, rHx: 22, rHy: -60, lHx: 16, lHy: -58, cl: -10 }, E));
  P.pgThrownF = pgP(Object.assign({ lean: 17, tip: 14, drop: 9, ff: 18, fb: -10, fby: 1, rHx: 20, rHy: -36, lHx: 18, lHy: -34, cl: 4 }, E));
  P.pgEmpty = pgP(Object.assign({ lean: 3, tip: 6, drop: 4, ff: 12, fb: -8, rHx: 6, rHy: -27, lHx: 9, lHy: -29 }, E));
  P.pgStride = A(Object.assign({ go: 1, run: 1, lean: 6, tip: 8, drop: 3, rHx: 2, rHy: -25, lHx: 8, lHy: -27, cl: 6 }, E));
  const grip = { lean: 8, tip: 12, drop: 4, ff: 15, fb: -10, rHx: 23, rHy: -62, emb: 15, pa: 88, two: 1 };
  P.pgReach = A(Object.assign({}, grip, { held: 0 }));
  P.pgGrip = A(grip);
  P.pgHaul = A({ lean: 13, tip: 20, drop: 14, ff: 17, fb: -13, rHx: 21, rHy: -68, two: 1, pa: 84, emb: 16, cl: 3 });
  P.pgRip = A({ lean: -2, tip: -4, drop: 2, ff: 18, fb: -11, rHx: 22, rHy: -56, two: 1, pa: 8, cl: -8 });
  P.pgRipF = A({ lean: -10, tip: -16, drop: -1, ff: 17, fb: -11, fby: 1, rHx: 10, rHy: -76, two: 1, pa: 268, cl: -11 });

  // ---- Ember Grind: the sword let down behind him, the tip on the ground; he leans into it and drags; up through them
  const D = { rHx: -9, rHy: -35, pa: 150, two: 1, emb: 1 };
  P.pgLower = pgP(Object.assign({ lean: 2, tip: 8, drop: 6, ff: 12, fb: -9 }, D));
  P.pgDrag = A(Object.assign({ go: 1, run: 1, lean: 12, tip: 14, drop: 6, cl: 8, hot: 0.55 }, D));
  P.pgDragHot = A(Object.assign({}, D, { lean: 15, tip: 18, drop: 12, ff: 18, fb: -13, cl: 3, hot: 1, rHx: -13 }));
  P.pgUpcut = A({ lean: 6, tip: 0, drop: 6, ff: 19, fb: -12, rHx: 21, rHy: -45, two: 1, pa: 12, hot: 1, cl: -11 });
  P.pgUpcutF = A({ lean: -9, tip: -14, drop: -1, ff: 18, fb: -11, fby: 2, rHx: 11, rHy: -76, two: 1, pa: 282, hot: 0.4, cl: -8 });

  // ---- Shake Off: the point driven in, his weight on it, and the shake goes through all of him
  const K = { rHx: 18, rHy: -63, pa: 92, two: 1, emb: 13, ff: 11, fb: -13 };
  P.pgPlant = pgP(Object.assign({ lean: 6, tip: 8, drop: 4 }, K));
  P.pgLean = pgP(Object.assign({ lean: 11, tip: 24, drop: 9 }, K));
  P.pgShakeA = pgP(Object.assign({ lean: 7, tip: -6, drop: 6, turn: 24, cl: 10 }, K));
  P.pgShakeB = pgP(Object.assign({ lean: 13, tip: 26, drop: 9, turn: -24, cl: -10 }, K));

  // ---- Dirty Thunder: straight up into the cloud; it is struck; down in front of him, and the ground takes it
  P.pgHigh = pgP({ lean: -3, tip: -18, drop: -2, ff: 11, fb: -11, rHx: 4, rHy: -78, two: 1, pa: 272 });
  P.pgHighHold = pgP({ lean: -5, tip: -24, drop: 1, ff: 12, fb: -12, rHx: 3, rHy: -79, two: 1, pa: 270 });
  P.pgStruck = pgP({ lean: -7, tip: -28, drop: 5, ff: 13, fb: -12, rHx: 3, rHy: -78, two: 1, pa: 266, cl: 6 });
  const ST = { ff: 18, fb: -13, rHx: 17, rHy: -42, two: 1, pa: 24, emb: 6 };
  P.pgStrike = pgP(Object.assign({ lean: 15, tip: 18, drop: 13, cl: -10 }, ST));
  P.pgStrikeF = pgP(Object.assign({ lean: 16, tip: 10, drop: 13, cl: 2 }, ST));
  P.pgStrikeP = pgP(Object.assign({ lean: 19, tip: 24, drop: 17, cl: 7 }, ST));          // (leans on it again for each bolt)

  // ---- The Long Road: held up before his face in both hands; then the row, falling, rising, falling
  P.pgSalute = pgP({ lean: 0, tip: 4, drop: 1, ff: 8, fb: -8, rHx: 17, rHy: -48, two: 1, pa: 274 });
  P.pgSaluteH = pgP({ lean: 3, tip: 20, drop: 4, ff: 8, fb: -8, rHx: 16, rHy: -46, two: 1, pa: 272, chg: 1 });
  const RD = o => A(Object.assign({ two: 1, chg: 1 }, o));
  P.pgRoadGo = RD({ go: 1, run: 1, lean: 8, tip: 8, drop: 3, rHx: 8, rHy: -56, pa: 232, cl: 9 });
  P.pgRoadHigh = RD({ lean: -9, tip: -8, drop: -1, ff: 15, fb: -11, rHx: 0, rHy: -76, pa: 236, cl: 3 });
  P.pgRoadCut = RD({ lean: 14, tip: 16, drop: 11, ff: 19, fb: -13, rHx: 19, rHy: -42, pa: 20, emb: 2, cl: -11 });
  P.pgRoadCutF = RD({ lean: 17, tip: 18, drop: 13, ff: 19, fb: -13, rHx: 10, rHy: -34, pa: 50, emb: 1, cl: 2 });
  P.pgRoadDrag = RD({ go: 1, run: 1, lean: 10, tip: 12, drop: 8, rHx: -4, rHy: -34, pa: 130, emb: 1, cl: 9 });
  P.pgRoadLow = RD({ lean: 12, tip: 18, drop: 14, ff: 18, fb: -13, rHx: -12, rHy: -34, pa: 152, emb: 1, cl: 4 });
  P.pgRoadRise = RD({ lean: 3, tip: -2, drop: 5, ff: 19, fb: -12, rHx: 22, rHy: -48, pa: 358, cl: -11 });
  P.pgRoadRiseF = RD({ lean: -9, tip: -14, drop: -1, ff: 17, fb: -10, fby: 2, rHx: 10, rHy: -75, pa: 292, cl: -5 });
  P.pgRoadStep = RD({ go: 1, run: 1, lean: 4, tip: 2, drop: 2, rHx: 8, rHy: -74, pa: 262, cl: 8 });
  P.pgRoadTop = RD({ lean: -13, tip: -14, drop: -3, ff: 15, fb: -12, ffy: 5, rHx: -3, rHy: -78, pa: 224, cl: 4 });
  P.pgRoadEnd = RD({ lean: 18, tip: 22, drop: 16, ff: 21, fb: -15, rHx: 18, rHy: -42, pa: 26, emb: 9, cl: -13 });
  P.pgRoadEndF = RD({ lean: 19, tip: 32, drop: 18, ff: 21, fb: -15, rHx: 17, rHy: -42, pa: 26, emb: 9, cl: 3 });

  // ---- arriving, and falling
  P.pgArWalk = pgP({ go: 1, run: 1, lean: 6, tip: 22, drop: 4, cl: 6 });
  P.pgArStop = pgP({ lean: 5, tip: 24, drop: 6, ff: 12, fb: -8, pa: 178, cl: -6 });
  P.pgArLook = pgP({ lean: -2, tip: -4, drop: 1, pa: 184 });
  P.pgFlJolt = pgP({ lean: -12, tip: -20, drop: 6, ff: 12, fb: -12, rHx: 12, rHy: -56, pa: 196, cl: -6 });
  P.pgFlUp = pgP({ lean: 2, tip: 0, drop: 6, ff: 12, fb: -10, rHx: 16, rHy: -56, two: 1, pa: 276 });
  const KN = { kn: 1, drop: 17, ff: 15, fb: -15, rHx: 19, rHy: -76, two: 1, pa: 90, emb: 15 };
  P.pgFlPlant = pgP(Object.assign({}, KN, { lean: 8, tip: 10 }));
  P.pgFlHold = pgP(Object.assign({}, KN, { lean: 10, tip: -10 }));
  P.pgFlBow = pgP(Object.assign({}, KN, { lean: 13, tip: 36, drop: 19, rHy: -78 }));
  return P;
})();

ART.pilgrim = {
  rest: 'idle', facing: 'left', poses: PG_POSES, mass: 2.2, stride: 27, stepSfx: 'pgStep', stepShake: 0.5, noSwing: true, hitY: 44, hitX: 8, front: 8, tall: 92, face: { x: 5, y: -62 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  edge(p) { const G = pgRig(p); return [G.at(6), G.tip]; },
  hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 14, drop: p.drop + 2, pa: p.pa + 5, cl: p.cl - 6 }),
  // Standing by under the weight of it. Now and then he shifts it from one shoulder to the other: his knees give, the long
  // end dips, and he shrugs it back up; and he lifts his head to look down the road ahead. Aimed at: he braces under it.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 2.3) % 10.5, dip = castBump(T, 2, 3, 0.45, 0.3), hitch = castBump(T, 2.9, 3.5, 0.16, 0.36), look = castBump(T, 6, 8.6, 0.6, 0.7);
    p.pa += 1.4 * Math.sin(t * 1.15 + id) - 6 * dip + 5 * hitch; p.lean += 4 * dip - 3 * hitch; p.drop += 4 * dip - 2 * hitch; p.tip += 10 * dip - 4 * hitch - 16 * look; p.cl += 3 * dip - 4 * hitch; p.rHy -= 3 * hitch; p.lHy -= 3 * hitch;
    if (ctx && ctx.aimed) { p.lean -= 3; p.drop += 3; p.tip += 6; }
  },
  state(v, p, t) {
    p.T = Math.floor(t * 12) / 12; if (v.u.pgRoad) p.chg = 1;
    const want = v.u.down ? 0 : v.u.ash || 0, dt = clamp(t - (v.pgT == null ? t : v.pgT), 0, 0.1); v.pgT = t; v.pgA = v.pgA == null ? want : v.pgA + (want - v.pgA) * (1 - Math.exp(-dt * 5));          // (his cloud thickens and thins, never pops)
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p || p.held < 0.5) return; const G = pgRig(p), s = v.flip ? -1 : 1, m = G.at(38), e = G.at(66), vi = p.chg > 0.5;
    out.push({ x: v.x + s * m.x, y: v.y + m.y, r: 34, col: vi ? [170, 140, 255] : [255, 130, 50], a: (0.16 + 0.03 * Math.sin(t * 3)) * (v.alpha == null ? 1 : v.alpha) });
    if (p.hot > 0.05) out.push({ x: v.x + s * e.x, y: v.y + e.y, r: 24 + 24 * p.hot, col: [255, 140, 60], a: 0.26 * p.hot });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(PGK), R = PGK.R, G = pgRig(p), w = p.held > 0.5, z = G.sw.z, cp = Math.cos(p.pa * D2R), away = G.tc < -0.3 || G.ts < -0.6;
    prBegin(-150, -180, 150, 18);
    // where the sword goes: between his neck and his hood as a yoke (or held back over the shoulder), else before or behind him
    const sword = () => pgSword(G.sw, p, 1), lay = !w ? '' : z > 0.2 ? 'front' : z < -0.2 ? 'back' : G.sw.ux < -0.35 && G.tc > 0 ? 'mid' : G.tc < -0.3 && p.two < 0.5 ? 'mid' : 'front';
    const nearArm = () => pgArm(G.sR, G.elR, G.hand, R, false), farArm = () => pgArm(G.sL, G.elL, G.handL, R, true);
    const front = p.two > 0.5 && !away;          // (both hands before him: the far arm comes across in front of his chest)
    for (const [dx, len, sd, th] of [[-11, 36, 1, 3], [-5, 27, 3, 2.5]]) pgStrip({ x: G.lean + dx * G.tc, y: G.sR.y + 5 }, len, -2.4 - p.cl, p.T, R.pgWrapF, sd, th);
    if (lay === 'back') sword();
    if (away) nearArm();
    if (!front) farArm();
    pgBody(G, R, p);
    pgMantle(G, R, p);
    if (lay === 'mid') sword();
    castHead(PGK, G, G.tc > 0.5 ? PGK.side : G.tc < -0.5 ? PGK.away : G.ts > 0 ? PGK.front : PGK.back, ch, G.tc < -0.5 ? -p.tip : Math.abs(G.tc) < 0.5 ? 0 : p.tip);
    if (front) farArm();
    if (lay === 'front') sword();
    if (!away) nearArm();
    sprKeep(st, true, o.tint, p.chg > 0.5 ? '#c8b0ff' : '#ffb878');
  },
};
smoothArt(ART.pilgrim, { lag: { cl: 0.12 }, hold: { lean: 0.6, drop: 0.5, tip: 1.6 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.pilgrim = { slant: 0, line: '#140a06', drop: '#3a2a22', fill: ['#fff0d8', '#d8c4b0', '#a08c7c', '#e0701c', '#5a2408'] };
