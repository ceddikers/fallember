'use strict';
// THE BRAZIER BEARER, drawn: look B "the Hearth" (the user's pick, 2026-12-12; first drawn in tools/brazier-concept.js).
// The biggest of the ash people: a hood sewn from shed dragon scales over the Herders' clay mask, a mantle of scales over
// huge shoulders, a burnt coat, and a round iron firepot hugged against its belly; it leans back from the weight. A coal
// shovel slung across its back. Dark body, one accent: the fire, the colour of the hero's ember.
// Moves and rules: js/foes/brazier-moves.js. A pixel-letter head, the rest in code, facing +x (toward the party).
//
// Pose channels over cast.js's:
//   hug   1 the pot in its arms (at the near hand, off by px py) .. 0 standing on the ground at gx gy
//   bt    the pot's tip in degrees (+ toward the party)      fire  how high it burns       spill  coals running out of it
//   shv   the shovel: 0 slung on its back .. 1 in both hands, at ra from the near hand       load  coals on its blade
//   coal  a coal in the far hand      fa  the far arm drawn in front      chest  the coal it ate, glowing through its coat
//   kn    down on one knee            sil  a dark shape against its own fire     burn  the fire it walks through, round it
//   go gait  walking (heavy: wide short steps)

const BZ_R = {
  bzCoat: ['#0c0a0b', '#1c181a', '#2f282a', '#4a4040'],
  bzCoatF: ['#080607', '#131012', '#201b1d', '#342c2d'],
  scale: ['#0b0a0f', '#1d1a24', '#35303e', '#6a6070'],
  bzIron: ['#08080a', '#17171c', '#2c2c34', '#54545f'],
  bzWrap: ['#1a130f', '#33261d', '#52402f', '#766049'],
  bzWood: ['#0e0a08', '#241810', '#3e2b1a', '#5e452c'],
  coals: ['#5a1404', '#c23a08', '#ff8a24', '#ffe08a'],
};
const BZ_FIRE = ['#8a1c06', '#d8480c', '#ff8420', '#ffc04a', '#fff0b0'].map(PK);
const BZ_PAL = { h: '#0b0a0f', H: '#1d1a24', J: '#35303e', K: '#6a6070', m: '#4a3428', M: '#8a6248', N: '#c09674', W: '#e6c8a4', x: '#6a4a36', e: '#050304', i: '#ff8a24' };
const BZK = { ramps: BZ_R, pal: BZ_PAL, hip: 22, sh: 20, headUp: 37, thigh: 11.4, shin: 11.4 };
BZK.head = [
  '................',
  '................',
  '.....hhhhhhh....',
  '...hhJHKJHKJhh..',
  '..hKJHHJHHJHHKh.',
  '..hHHKJHhhhhhhh.',
  '.hJHKJHhMNNNNWWm',
  '.hKJHHJhMNNNNNNm',
  '.hHHJHHheeeeeiee',
  '.hJHKJHhMNxNNNNm',
  '.hKJHHJhMxNNNNMm',
  '.hHHKJHhmMNNNNm.',
  '..hJHHJhhmMMMm..',
  '..hhHKJHhhhhh...',
  '....hhhhhh......',
  '................',
];
const BZ_ARM = 14;

// ---------------------------------------------------------------- drawing helpers
// a pixel on the sprite that takes no outline (fire, coals)
function bzFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
const bzRot = (o, a, x, y) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
// smooth noise, 0 .. 1
function bzNoise(x, y, s) {
  const X = Math.floor(x), Y = Math.floor(y), u = smooth(x - X), v = smooth(y - Y);
  return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v);
}
// the fire: one body of heat standing on (cx, cy), half as wide as w at its foot, about h high; hot at the heart, wisps only
// at the top, drifting back
function bzFire(cx, cy, w, h, t, seed, wind = -0.12) {
  if (h < 2) return;
  for (let y = -2; y < h * 1.25; y++) {
    const u = Math.max(0, y / h), half = w * (u < 0.22 ? 0.86 + u * 0.64 : Math.pow(Math.max(0, 1.12 - u), 0.85) * 1.1);
    const mid = wind * y + Math.sin(t * 5 + y * 0.22 + seed) * 1.6 * u;
    for (let x = -w * 1.4 - 4; x <= w * 1.4 + 4; x++) {
      const d = Math.abs(x - mid) / Math.max(1.2, half), n = bzNoise(x / 4.2 + seed * 7, (y - t * 26) / 6.5, seed), n2 = bzNoise(x / 2.1, (y - t * 38) / 3.4, seed + 5);
      const heat = 1.15 - d * 0.9 - u * 0.62 + (n - 0.5) * (0.35 + 1.1 * u) + (n2 - 0.5) * 0.3;
      if (heat < 0.22) continue;
      bzFree(cx + x, cy - y, BZ_FIRE[heat > 0.98 ? 4 : heat > 0.78 ? 3 : heat > 0.55 ? 2 : heat > 0.36 ? 1 : 0], true);
    }
  }
}
// overlapping scales over the part just drawn: each one a little shield, dark under its edge, a lit top
function bzScales(R, w = 5, hh = 4, seed = 1) {
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) {
    const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue;
    const Y = y + PR.oy + 400, row = Math.floor(Y / hh), X = x + PR.ox + 400 + (row & 1 ? w / 2 : 0), c = Math.floor(X / w), fx = X / w - c, fy = Y / hh - row;
    const edge = fy > 0.55 + 0.45 * (1 - Math.abs(fx - 0.5) * 2) || fx < 0.08, b = [R.d, R.m, R.l, R.h].indexOf(PR.col[i]);
    if (b < 0) continue;
    const k = edge ? 0 : clamp(b + (fy < 0.3 && Math.abs(fx - 0.45) < 0.3 ? 1 : 0) - (hash2(c, row, seed) < 0.25 ? 1 : 0), 1, 3);
    PR.col[i] = [R.d, R.m, R.l, R.h][k];
  }
}
// a coal shovel along at(): handle from a to b, its blade past b
function bzShovel(at, a, b, R, w = 5) {
  prPart(); prCap(at(a), at(b), 1.1, 1.1, R.bzWood);
  prPart(); prCap(at(a, -2.4), at(a, 2.4), 1, 1, R.bzWood);
  prPart(); prPoly([at(b - 1, -w * 0.75), at(b + 1.5, -w), at(b + 11, -w * 0.95), at(b + 14, -w * 0.35), at(b + 14, w * 0.35), at(b + 11, w * 0.95), at(b + 1.5, w), at(b - 1, w * 0.75)], R.bzIron, 0.7);
  prLine(at(b + 1, 0), at(b + 10, 0), R.bzIron.d, true); prLine(at(b + 3, -w + 1), at(b + 11, -w + 1.2), R.bzIron.h, true);
}
// a rope round the waist, sagging at the front, its twist showing
function bzBelt(x, y, b, R) {
  const q = [{ x: x - b + 1, y: y - 1.5 }, { x: x - b * 0.4, y: y + 0.6 }, { x: x + b * 0.4, y: y + 1 }, { x: x + b - 1.5, y: y - 1 }];
  prPart(); prNoRim(); prChain(q, [1.1, 1.4, 1.4, 1.1], R.bzWrap);
  for (let i = 0; i < 9; i++) { const X = x - b + 2 + i * (2 * b - 4) / 8; prLine({ x: X, y: y - 2 }, { x: X + 1.5, y: y + 3 }, R.bzWrap.d, true); }
}
function bzArm(s, e, h, R, r = 3.3) {
  prPart(); prCap(s, e, r + 0.5, r - 0.2, R.bzCoat);
  prPart(); prCap(e, h, r - 0.1, r - 0.5, R.bzWrap);
  for (const k of [0.3, 0.6, 0.85]) { const q = { x: lerp(e.x, h.x, k), y: lerp(e.y, h.y, k) }, L = Math.hypot(h.x - e.x, h.y - e.y) || 1, n = { x: -(h.y - e.y) / L * 3, y: (h.x - e.x) / L * 3 }; prLine({ x: q.x - n.x, y: q.y - n.y }, { x: q.x + n.x, y: q.y + n.y }, R.bzWrap.d, true); }
  prPart(); prEll(h, 2.8, 2.6, R.bzWrap); prDot({ x: h.x - 1, y: h.y - 1.4 }, R.bzWrap.h);
}
function bzMantle(G, R, o) {
  const ux = G.lean, y = G.sR.y, w = o.w, d = o.d;
  prPart(); prPoly([{ x: ux - w, y: y + d * 0.55 }, { x: ux - w + 2, y: y - 1 }, { x: ux - 5, y: y - 5 }, { x: ux + 6, y: y - 5 }, { x: ux + w - 1, y: y }, { x: ux + w + 1, y: y + d * 0.5 }, { x: ux + w * 0.6, y: y + d * 0.8 }, { x: ux + w * 0.3, y: y + d * 0.65 }, { x: ux, y: y + d }, { x: ux - w * 0.4, y: y + d * 0.7 }, { x: ux - w * 0.7, y: y + d * 0.95 }], R.scale, 0.7);
  bzScales(R.scale, o.sw || 5, o.sh || 4, 3);
}

// ---------------------------------------------------------------- the body for a pose
function bzRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1), kn = clamp(p.kn || 0, 0, 1);
  if (go > 0) {          // a heavy trudge: wide, the feet barely lifted, the body dropping onto each one and rolling over it
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 2 + 11 * s, go); q.fb = lerp(p.fb, 1 - 11 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 3; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 3;
    q.drop = p.drop + go * 2.4 * Math.abs(s); q.lean = p.lean + go * 1.5 * s; q.tip = p.tip + go * 2 * Math.abs(s);
  }
  const G = castRig(BZK, q); G.p = q;
  if (kn > 0) {          // one knee on the ground behind, the other foot planted out in front
    const mix = (L, H, K, F) => { for (const [k, v] of [['H', H], ['K', K], ['F', F]]) L[k] = { x: lerp(L[k].x, v.x, kn), y: lerp(L[k].y, v.y, kn) }; };
    mix(G.back, { x: -2, y: G.hipY + 1 }, { x: -5, y: -3 }, { x: -18, y: -2 }); mix(G.front, { x: 2, y: G.hipY + 1 }, { x: 11, y: G.hipY - 1 }, { x: 12, y: -2 });
  }
  // the shovel: on its back, or in both hands (the far one further down the handle)
  const sv = clamp(p.shv || 0, 0, 1), bo = { x: G.lean - 8, y: G.hipY - 10 };
  G.sv = castAt({ x: lerp(bo.x, G.hand.x, sv), y: lerp(bo.y, G.hand.y, sv) }, lerp(-124, p.ra, sv));
  if (sv > 0) { const h = G.sv(-13), k = smooth(clamp((sv - 0.4) / 0.6, 0, 1)); G.handL = { x: lerp(G.handL.x, h.x, k), y: lerp(G.handL.y, h.y, k) }; }
  G.blade = G.sv(33);
  G.elR = bwElbow(G.sR, G.hand, BZ_ARM, BZ_ARM); G.elL = bwElbow(G.sL, G.handL, BZ_ARM, BZ_ARM);
  const hug = clamp(p.hug, 0, 1);
  G.pot = { x: lerp(p.gx, G.hand.x + p.px, hug), y: lerp(p.gy, G.hand.y + p.py, hug) };
  G.mouth = bzRot(G.pot, p.bt, 0, -9);
  G.lips = { x: G.headX + 8 + 5 * Math.cos(q.tip * D2R) + 5 * Math.sin(-q.tip * D2R), y: G.headY + 12 + 5 * Math.sin(q.tip * D2R) };
  G.chest = { x: G.lean * 0.9 + 1, y: G.sR.y + 9 };
  return G;
}
// the body: thick wrapped legs, the burnt coat to the knees, ragged at the hem, a rope belt; kneeling, the near thigh comes
// out over it and the coat falls back along the ground
function bzBody(G, R, p) {
  const ux = G.lean, y = G.hipY, b = 14, sh = G.sR.y - y, kn = clamp(p.kn || 0, 0, 1), hf = G.front.K, hb = G.back.K, hy = Math.max(hf.y, hb.y);
  for (const L of kn > 0.5 ? [G.back] : [G.back, G.front]) { castLeg(L, R.bzCoatF, R.bzWrap, { r: 3.6, boot: 0.25 }); for (const k of [0.45, 0.75]) prLine({ x: lerp(L.K.x, L.F.x, k) - 2, y: lerp(L.K.y, L.F.y, k) }, { x: lerp(L.K.x, L.F.x, k) + 2, y: lerp(L.K.y, L.F.y, k) + 1 }, R.bzWrap.d, true); }
  const m = lerp(ux, 0, 0.5), A = [[ux - b + 1, y + sh], [ux + b - 1, y + sh], [ux + b + 1, y - 6], [m + b, y + 2], [hf.x + 6, hf.y + 2], [hf.x + 2, hy + 5], [hf.x - 2, hy + 1], [(hf.x + hb.x) / 2, hy + 5], [hb.x + 1, hy + 1], [hb.x - 3, hy + 5], [hb.x - 7, hb.y + 1], [m - b - 1, y + 1], [ux - b - 1, y - 7]],
    B = [[ux - b + 1, y + sh], [ux + b - 1, y + sh], [ux + b, y - 5], [b - 1, y + 2], [6, y + 5], [5, -3], [1, -6], [-2, -1], [-8, -3], [-13, 0], [-21, -1], [-b - 4, y + 1], [ux - b - 1, y - 7]];
  prPart(); prPoly(A.map((q, i) => ({ x: lerp(q[0], B[i][0], kn), y: Math.min(0, lerp(q[1], B[i][1], kn)) })), R.bzCoat, 0.75);
  prStrokes(R.bzCoat, Math.PI / 2 + 0.12 + 0.23 * kn, { len: 13, wid: 1, seed: 21, clump: 0.2 });
  if (kn < 0.5) for (let i = 0; i < 5; i++) prDot({ x: lerp(hb.x - 5, hf.x + 4, i / 4), y: hy + 2 + (i & 1) * 2 }, R.coals.d);          // (its hem still smoulders)
  if (kn > 0.5) { const L = G.front; prPart(); prCap(L.H, L.K, 4.4, 3.8, R.bzCoat); prPart(); prCap(L.K, L.F, 3.6, 2.8, R.bzWrap); prPart(); prCap({ x: L.F.x - 1, y: -1 }, { x: L.F.x + 4, y: -0.8 }, 1.6, 1.2, R.bzWrap); }
  bzBelt(lerp(ux, 0, 0.4), y - kn, b, R);
  prPart(); prCap({ x: ux + 4, y: y + 1 }, { x: ux + 5, y: y + 9 }, 0.9, 0.7, R.bzWrap);
}
// the firepot: a round iron belly, slots the coals show through, a thick lip. fire: how lit it is (0: dead iron)
function bzPot(G, p, R, t) {
  const c = G.pot, r = (x, y) => bzRot(c, p.bt, x, y), lit = p.fire > 0.12, tipped = Math.abs(((p.bt + 180) % 360 + 360) % 360 - 180) > 30, m = G.mouth;
  if (lit && tipped) bzFire(m.x + 3, m.y - 2, 7, 18 * p.fire, t, 4);
  const k = clamp(Math.abs(Math.sin(p.bt * D2R)), 0, 1);
  prPart(); prEll(c, 13 - 2 * k, 10.5 + 1.5 * k, R.bzIron);
  const H = lit ? R.coals : R.bzCoatF;
  for (let i = -2; i <= 2; i++) { prPart(); prNoRim(); prCap(r(i * 4.2, -1.5), r(i * 4, 4 - Math.abs(i) * 0.7), 0.9, 0.9, H); }
  prPart(); prCap(r(-10, 7.5), r(10, 7.5), 0.8, 0.8, R.bzIron);
  if (lit) for (let i = 0; i < 8; i++) { const q = (i / 7 * 2 - 1) * 0.85; prPart(); prNoRim(); prEll(r(10 * q, -9.5 + Math.abs(q) * 1.5), 2.2, 1.8, R.coals); }
  prPart(); prCap(r(-11.5, -7.5), r(11.5, -7.5), 1.8, 1.8, R.bzIron); if (lit) prLine(r(-10, -8.6), r(10, -8.6), R.coals.l, true); else prLine(r(-10, -8.6), r(10, -8.6), R.bzIron.h, true);
  if (p.spill > 0.05) {          // the coals falling off the lip (the river along the ground is an effect of its own)
    const a = r(9, -9), fall = Math.max(2, -a.y - 1);
    for (let i = 0; i < 70; i++) {
      const q = ((i + hash2(i, 1, 7)) / 70 + t * 2.2) % 1; if (hash2(i, 9, 7) > p.spill) continue;
      const w = (hash2(i, 2, 7) - 0.5) * (4 + 5 * q), x = a.x + 12 * q + w, y = a.y + fall * Math.pow(q, 1.7), C = [R.coals.h, R.coals.l, R.coals.l, R.coals.m][Math.floor(q * 2.4 + hash2(i, 5, 7) * 1.5)];
      bzFree(x, y, C, true); bzFree(x + 1, y, C, true); bzFree(x, y + 1, R.coals.m, true); bzFree(x + 1, y + 1, R.coals.d, true);
    }
  }
  if (lit && !tipped) bzFire(m.x, m.y + 1, 10, 18 * p.fire, t, 4);
}
function bzLump(c, r, R, t) { prPart(); prNoRim(); prEll(c, r, r * 0.9, R.coals, 0.5); prDot({ x: c.x, y: c.y - r * 0.4 }, R.coals.h); if (hash2(Math.floor(t * 7), 1, 3) < 0.6) prDot({ x: c.x - 1, y: c.y }, R.coals.h); }

// ---------------------------------------------------------------- poses (fl 1: x+ toward the party)
const BZ_BASE = Object.assign({}, CAST_BASE, { fl: 1, lean: -4, tip: -2, drop: 2, ff: 10, fb: -9, rHx: 17, rHy: -22, lHx: 20, lHy: -28, hug: 1, px: 1, py: -6, gx: 26, gy: -10, bt: 0, fire: 0.85, spill: 0,
  shv: 0, ra: -70, load: 0, coal: 0, fa: 0, chest: 0, kn: 0, sil: 0, burn: 0, go: 0, gait: 0, run: 0 });
const bzP = (o, from = BZ_BASE) => Object.assign({}, from, o);
const BZ_POSES = (function () {
  const P = { idle: bzP({}) };
  P.home = P.idle;

  // ---- the pot set down in front of it, and its hands let go
  P.setDown = bzP({ lean: 18, tip: 16, drop: 12, ff: 13, fb: -11, rHx: 14, rHy: -21, lHx: 17, lHy: -23, py: -1 });
  const dn = o => bzP(Object.assign({ hug: 0, py: -1, fire: 0.8 }, o));
  P.setGo = dn({ lean: 10, tip: 8, drop: 7, ff: 12, fb: -11, rHx: 12, rHy: -30, lHx: 14, lHy: -32 });

  // ---- Pour: the weight heaved up to the chest, leaning right back under it; then the whole body goes over with it; a
  // shake for the last of them, and it rights the pot
  P.poLift = bzP({ lean: -7, tip: -6, drop: 5, rHx: 15, rHy: -34, lHx: 19, lHy: -38 });
  P.poHigh = bzP({ lean: -10, tip: -12, drop: 0, ff: 12, fb: -10, rHx: 13, rHy: -42, lHx: 18, lHy: -46, bt: -14, fire: 1.15 });
  P.poTip = bzP({ lean: 11, tip: 14, drop: 7, ff: 16, fb: -12, rHx: 23, rHy: -39, lHx: 28, lHy: -45, py: -4, bt: 72, fire: 0.7, spill: 1 });
  P.poTipF = bzP({ lean: 14, tip: 18, drop: 8, ff: 16, fb: -12, rHx: 22, rHy: -38, lHx: 27, lHy: -44, py: -4, bt: 88, fire: 0.5, spill: 0.8 });
  P.poShake = bzP({ lean: 9, tip: 10, drop: 4, ff: 16, fb: -12, rHx: 23, rHy: -43, lHx: 28, lHy: -49, py: -4, bt: 66, fire: 0.55, spill: 1 });
  P.poRight = bzP({ lean: -1, tip: 4, drop: 5, ff: 12, fb: -10, rHx: 18, rHy: -28, lHx: 21, lHy: -33, bt: 6, fire: 0.35 });

  // ---- Coal Shovel: it takes the handle at its hip and swings the shovel off its back; digs; heaves; the load is gone off the top
  P.svDraw = dn({ lean: -3, tip: -6, drop: 4, shv: 0.3, rHx: 5, rHy: -27, lHx: 14, lHy: -34, ra: -104 });
  P.svWind = dn({ lean: -2, tip: 2, drop: 4, shv: 1, rHx: 6, rHy: -40, ra: -42, ff: 13, fb: -11 });
  P.svDig = dn({ lean: 13, tip: 16, drop: 8, shv: 1, rHx: -4, rHy: -45, ra: 46, ff: 15, fb: -11, fire: 1.1 });
  P.svHeave = dn({ lean: 4, tip: 4, drop: 5, shv: 1, rHx: 11, rHy: -40, ra: -30, load: 1, ff: 14, fb: -12 });
  P.svTop = dn({ lean: -8, tip: -12, drop: 0, shv: 1, rHx: 14, rHy: -44, ra: -101, ff: 13, fb: -11, fby: 2 });
  P.svWatch = dn({ lean: 3, tip: 2, drop: 5, shv: 1, rHx: 8, rHy: -38, ra: -38, ff: 14, fb: -11 });
  P.svBack = dn({ lean: -3, tip: -4, drop: 2, shv: 0.25, rHx: 5, rHy: -27, lHx: 14, lHy: -34, ra: -104 });

  // ---- Feed: the pot on one arm, the far hand in the coals; it holds one up to look at it; a long underhand lob
  P.fdReach = bzP({ lean: 1, tip: 12, drop: 3, rHx: 15, rHy: -20, lHx: 18, lHy: -37, fa: 1 });
  P.fdPick = bzP({ lean: 3, tip: 16, drop: 4, rHx: 15, rHy: -20, lHx: 16, lHy: -32, fa: 1, coal: 0, fire: 1.2 });
  P.fdHold = bzP({ lean: -3, tip: -8, drop: 1, rHx: 15, rHy: -20, lHx: 23, lHy: -51, fa: 1, coal: 1, fire: 0.8 });
  P.fdCock = bzP({ lean: 6, tip: 2, drop: 6, ff: 12, fb: -11, rHx: 14, rHy: -20, lHx: 2, lHy: -26, fa: 1, coal: 1, fire: 0.8 });
  P.fdToss = bzP({ lean: -6, tip: -16, drop: 0, ff: 12, fb: -10, rHx: 15, rHy: -20, lHx: 14, lHy: -66, fa: 1, coal: 0, fire: 0.8 });
  P.fdTossF = bzP({ lean: -8, tip: -18, drop: 1, ff: 12, fb: -10, rHx: 15, rHy: -20, lHx: 8, lHy: -68, fa: 1, fire: 0.8 });
  P.fdWatch = bzP({ lean: -2, tip: 4, drop: 2, rHx: 16, rHy: -21, lHx: 19, lHy: -38, fa: 1 });

  // ---- Hot Coal: the coal under the mask, a gulp, and it glows through the coat; it walks up, swells, coughs it over them,
  // twice; then a fist on its own chest
  P.ctEat = bzP({ lean: -6, tip: -16, drop: 1, rHx: 15, rHy: -20, lHx: 9, lHy: -47, fa: 1, coal: 1 });
  P.ctGulp = bzP({ lean: -1, tip: 14, drop: 5, rHx: 15, rHy: -20, lHx: 10, lHy: -42, fa: 1, coal: 0, chest: 0.6 });
  P.ctWalk = bzP({ adv: 1, go: 1, run: 1, lean: 2, tip: 4, drop: 2, chest: 1 });
  P.ctSwell = bzP({ adv: 1, lean: -8, tip: -14, drop: 1, ff: 12, fb: -10, chest: 1.1 });
  P.ctFull = bzP({ adv: 1, lean: -14, tip: -24, drop: 3, ff: 13, fb: -10, chest: 1.5, rHx: 15, rHy: -20 });
  P.ctCough = bzP({ adv: 1, lean: 14, tip: 12, drop: 7, ff: 16, fb: -12, chest: 0.5, rHx: 11, rHy: -18, lHx: 14, lHy: -23 });
  P.ctCoughF = bzP({ adv: 1, lean: 10, tip: 6, drop: 5, ff: 16, fb: -12, chest: 0.35, rHx: 12, rHy: -18, lHx: 15, lHy: -23 });
  P.ctHack = bzP({ adv: 1, lean: 15, tip: 20, drop: 9, ff: 16, fb: -12, chest: 0.2, rHx: 11, rHy: -18, lHx: 14, lHy: -23 });
  P.ctSmoke = bzP({ adv: 1, lean: -2, tip: -4, drop: 2, rHx: 15, rHy: -20, lHx: 8, lHy: -37, fa: 1 });
  P.ctHome = bzP({ adv: 0, go: 1, run: 1, lean: -2 });

  // ---- Fire Walk: up to them most of the way; the pot down, tipped out along the ground; the empty pot taken up by its rim;
  // three slow steps through the fire, a dark shape; it comes out burning and brings the pot down
  P.wkGo = bzP({ adv: 0.6, go: 1, run: 1, lean: 1, drop: 2 });
  P.wkSet = bzP({ adv: 0.6, lean: 18, tip: 16, drop: 12, ff: 13, fb: -11, rHx: 14, rHy: -21, lHx: 17, lHy: -23, py: -1 });
  P.wkTip = bzP({ adv: 0.6, hug: 0, gx: 29, gy: -11, bt: 84, spill: 0.9, fire: 0.7, lean: 15, tip: 10, drop: 8, ff: 15, fb: -12, rHx: 15, rHy: -30, lHx: 19, lHy: -32 });
  const car = { fire: 0, px: 3, py: 5, bt: 64, rHx: 15, rHy: -27, lHx: 22, lHy: -30 };
  P.wkTake = bzP(Object.assign({}, car, { adv: 0.6, lean: 5, drop: 4, tip: 4, sil: 0.5 }));
  P.wk1 = bzP(Object.assign({}, car, { adv: 0.74, go: 1, run: 1, lean: 4, drop: 2, sil: 1, burn: 0.5 }));
  P.wk2 = bzP(Object.assign({}, car, { adv: 0.87, go: 1, run: 1, lean: 5, drop: 2, sil: 1, burn: 0.8 }));
  P.wk3 = bzP(Object.assign({}, car, { adv: 1, go: 1, run: 1, lean: 5, drop: 3, sil: 0.9, burn: 1, rHy: -32, lHy: -35 }));
  P.wkRaise = bzP({ adv: 1, fire: 0, lean: -8, tip: -10, drop: 2, ff: 13, fb: -11, rHx: -5, rHy: -66, lHx: 13, lHy: -67, px: 9, py: -7, bt: 120, sil: 0.6, burn: 1 });
  P.wkRaise2 = bzP({ adv: 1, fire: 0, lean: -13, tip: -14, drop: 0, ff: 14, fb: -11, ffy: 2, rHx: -9, rHy: -66, lHx: 8, lHy: -68, px: 8, py: -7, bt: 105, sil: 0.45, burn: 1.1 });
  P.wkSlam = bzP({ adv: 1, fire: 0, lean: 17, tip: 16, drop: 9, ff: 17, fb: -13, rHx: 14, rHy: -40, lHx: 20, lHy: -44, px: 7, py: 2, bt: 186, sil: 0.3, burn: 0.9 });
  P.wkSlamB = bzP({ adv: 1, fire: 0, lean: 9, tip: 4, drop: 5, ff: 17, fb: -13, rHx: 16, rHy: -50, lHx: 22, lHy: -54, px: 6, py: -2, bt: 168, sil: 0.2, burn: 0.7 });
  P.wkSlamF = bzP({ adv: 1, fire: 0, lean: 13, tip: 14, drop: 8, ff: 17, fb: -13, rHx: 14, rHy: -34, lHx: 19, lHy: -38, px: 5, py: 0, bt: 150, sil: 0.1, burn: 0.4 });
  P.wkLift = bzP({ adv: 1, fire: 0, lean: 0, tip: 4, drop: 4, bt: 20, burn: 0.15 });
  P.wkHome = bzP({ adv: 0, go: 1, run: 1, lean: -1, fire: 0.14 });

  // ---- Offering: down on one knee, head bowed over it; up in both hands; it gives the fire away
  const kn = o => bzP(Object.assign({ kn: 1, drop: 12, ff: 13, fb: -13 }, o));
  P.ofKneel = kn({ lean: 1, tip: 4, rHx: 14, rHy: -31, lHx: 18, lHy: -36 });
  P.ofBow = kn({ lean: 7, tip: 24, rHx: 12, rHy: -31, lHx: 16, lHy: -36, fire: 0.6 });
  const up = { rHx: -11, rHy: -70, lHx: 14, lHy: -70, px: 12.5, py: -8 };
  P.ofLift = kn(Object.assign({}, up, { lean: 1, tip: -14, fire: 1.3 }));
  P.ofHold = kn(Object.assign({}, up, { lean: 0, tip: -20, drop: 11, rHy: -72, lHy: -72, fire: 1.9 }));
  P.ofGive = kn(Object.assign({}, up, { lean: -3, tip: -22, drop: 10, rHy: -73, lHy: -73, fire: 0.9 }));
  P.ofGive2 = kn(Object.assign({}, up, { lean: 3, tip: -14, drop: 13, rHy: -70, lHy: -70, fire: 0.6 }));
  P.ofLow = kn({ lean: 3, tip: 12, rHx: 14, rHy: -31, lHx: 18, lHy: -36, fire: 0.3 });

  // ---- arriving, and falling
  P.arWalk = bzP({ go: 1, run: 1, lean: -5, drop: 3, tip: 6, fire: 0.9 });
  P.arPlant = bzP({ lean: 4, drop: 7, tip: 8, ff: 14, fb: -11, rHx: 18, rHy: -18, lHx: 21, lHy: -24, bt: 12, fire: 1.35 });
  P.arSteady = bzP({ lean: -9, drop: 3, tip: -8, ff: 12, fb: -10, rHx: 15, rHy: -27, lHx: 19, lHy: -32, bt: -8, fire: 1 });
  P.flJolt = bzP({ lean: -11, drop: 4, tip: -18, ff: 12, fb: -12, bt: -10, fire: 1.2 });
  P.flKnee = kn({ lean: 7, drop: 13, tip: 10, rHx: 15, rHy: -27, lHx: 19, lHy: -30, py: -3 });
  P.flSet = kn({ lean: 17, drop: 14, tip: 20, hug: 0, gx: 28, rHx: 14, rHy: -24, lHx: 18, lHy: -26 });
  P.flPat = kn({ lean: 12, drop: 14, tip: 16, hug: 0, gx: 28, rHx: 18, rHy: -37, lHx: 6, lHy: -24, fire: 1.05 });
  P.flBow = kn({ lean: 17, drop: 17, tip: 40, hug: 0, gx: 28, rHx: 11, rHy: -24, lHx: 4, lHy: -22, fire: 0.75 });
  P.flOut = kn({ lean: 18, drop: 18, tip: 44, hug: 0, gx: 28, rHx: 11, rHy: -24, lHx: 4, lHy: -22, fire: 0.75 });
  return P;
})();

ART.brazier = {
  rest: 'idle', facing: 'left', poses: BZ_POSES, mass: 2, stride: 21, stepSfx: 'bzStep', stepShake: 0.5, noSwing: true, hitY: 34, hitX: 9, front: 14, tall: 78, face: { x: 5, y: -50 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  // hit: rocked back, the pot hugged in, the fire jumping (hitFx slops coals out of it)
  hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 12, drop: p.drop + 2, fire: p.fire > 0.12 ? p.fire + 0.5 : p.fire, bt: p.bt - 8 }),
  // Standing by, leaning back from the weight. Now and then it bends its mask to the coals and blows, gently, and the fire
  // comes up and lights it; and it hitches the pot up higher in its arms. Aimed at: it turns its shoulder over the fire.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 2.9) % 11, down = castBump(T, 2, 5.6, 0.7, 0.6), blow = castBump(T, 2.9, 4.1, 0.25, 0.5), h = castBump(T, 8, 8.7, 0.16, 0.4);
    p.lean += 5 * down; p.tip += 16 * down; p.drop += 2 * down; p.fire += 0.45 * castBump(T, 3.1, 5, 0.5, 0.9) - 0.12 * down + 0.04 * Math.sin(t * 7);
    p.tip -= 3 * blow;
    p.rHy -= 5 * h; p.lHy -= 5 * h; p.lean -= 3 * h; p.drop += 2 * castBump(T, 7.8, 8.15, 0.15, 0.15); p.bt -= 5 * h;
    if (ctx && ctx.aimed) { p.lean -= 4; p.tip -= 5; p.rHx -= 2; p.lHx -= 2; }
  },
  carryOf(v, t, a) {          // (Fire Walk) whoever takes the bell is driven down where they stand
    if (a.id !== 'bzWalk' || !a.blows.length) return null;
    const b = a.blows[0], s = t - b.L; if (s < 0 || s > 0.5 || b.grade === 'clean') return null;
    return { x: 0, y: Math.round((b.grade === 'good' ? 2 : 5) * (s < 0.06 ? s / 0.06 : 1 - smooth((s - 0.06) / 0.44))) };
  },
  hitFx(v, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 5, speed: 60, t0: t, tones: ['#6a6070', '#35303e', '#1d1a24'] });
    if (t - (v.bzSlop || -9) > 0.7 && v.p && v.p.fire > 0.12) {
      v.bzSlop = t; const G = bzRig(v.p), s = v.flip ? -1 : 1;
      Fx.kind('bzScatter', { x: v.x + s * G.mouth.x, y: v.y + G.mouth.y, fy: v.y, dir: -dir, n: 4, sp: 34, t0: t, life: 1.5, seed: Math.floor(t * 31) & 255 });
      Sfx.play('bzSlop', 0);
    }
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p) return; const G = bzRig(p), s = v.flip ? -1 : 1, f = clamp(p.fire, 0, 2);
    if (f > 0.12) out.push({ x: v.x + s * G.mouth.x, y: v.y + G.mouth.y - 5, r: (44 + 26 * f) * (0.96 + 0.04 * Math.sin(t * 11)), col: [255, 140, 60], a: 0.1 + 0.14 * f });
    if (p.chest > 0.1) out.push({ x: v.x + s * G.chest.x, y: v.y + G.chest.y, r: 16 + 14 * p.chest, col: [255, 120, 40], a: 0.22 * p.chest });
    if (p.coal > 0.5) out.push({ x: v.x + s * G.handL.x, y: v.y + G.handL.y - 3, r: 22, col: [255, 170, 80], a: 0.3 });
    if (p.burn > 0.1) out.push({ x: v.x + s * G.lean, y: v.y - 40, r: 50 * Math.min(1, p.burn) + 10, col: [255, 120, 40], a: 0.22 * p.burn });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(BZK), R = BZK.R, G = bzRig(p), t = st.t || 0, sv = p.shv || 0;
    prBegin(-120, -170, 120, 16);
    // walking through its fire: one fire round the whole of it, the dark body standing in the middle
    if (p.burn > 0.1) { const b = Math.min(1.1, p.burn); bzFire(G.lean - 5, -2, 19 + 9 * b, 98 * b, t, 21, -0.08); }
    if (sv < 0.5) bzShovel(G.sv, -22, 26, R, 6);
    const farArm = () => { bzArm(G.sL, G.elL, G.handL, R, 3.4); if (p.coal > 0.5) bzLump({ x: G.handL.x + 1, y: G.handL.y - 3 }, 2.8, R, t); };
    const front = p.fa > 0.5 || sv > 0.5; if (!front) farArm();
    bzBody(G, R, p);
    bzMantle(G, R, { w: 18, d: 15, sw: 6, sh: 5 });
    // the coal it ate, glowing through the cloth: hot at the middle, breaking up outward along the threads
    if (p.chest > 0.05) { const r = 5 + 8 * p.chest, c = G.chest; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y * 1.15) / r, X = Math.floor(c.x + x - PR.ox), Y = Math.floor(c.y + y - PR.oy); if (d > 1 || X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) continue;
      const i = Y * PR.SW + X, h = (1 - d) * (0.6 + 0.5 * p.chest) + (bzNoise(x / 2.2, (y - t * 5) / 3, 9) - 0.5) * 0.5; if (PR.col[i] && h > 0.28) PR.col[i] = BZ_FIRE[h > 0.95 ? 4 : h > 0.75 ? 3 : h > 0.55 ? 2 : h > 0.4 ? 1 : 0]; } }
    castHead(BZK, G, BZK.head, ch, p.tip);
    if (front && sv <= 0.5) farArm();
    if (sv >= 0.5) {
      bzShovel(G.sv, -20, 24, R, 6);
      if (p.load > 0.4) for (const [k, s, r] of [[29, -5, 2.6], [33, -5.5, 2.8], [36.5, -4.5, 2.3], [31, -8, 2.2], [34.5, -8.5, 2]]) bzLump(G.sv(k, s), r, R, t + k);
    }
    const pot = () => bzPot(G, p, R, t);
    // against its own fire: a dark shape, its edges lit
    const dark = () => { if (p.sil > 0.05) { const D = [PK('#0c0405'), PK('#180807'), PK('#2a0e08')]; for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x, c = PR.col[i]; if (!c || PR.id[i] === SMEAR) continue;
      if (((x + y) % 4) / 4 >= p.sil && p.sil < 0.95) continue; const l = (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255); PR.col[i] = D[l > 330 ? 2 : l > 120 ? 1 : 0]; } } };
    if (p.shv >= 0.5 && front) { const h = G.handL; bzArm(G.sL, G.elL, h, R, 3.4); }
    const over = G.hand.y < G.sR.y - 10 && p.hug > 0.5;          // (overhead: the pot over both arms)
    if (!over) pot();
    bzArm(G.sR, G.elR, G.hand, R, 4);
    if (over) pot();
    dark();
    sprKeep(st, true, o.tint, p.sil > 0.4 ? '#ffb050' : '#ffc890');
  },
};
smoothArt(ART.brazier, { lag: {}, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.brazier = { slant: 0, line: '#180602', drop: '#5a1a06', fill: ['#fff0c8', '#ffb85a', '#f07a20', '#b8400c', '#4a1404'] };
