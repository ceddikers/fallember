'use strict';
// Three looks for the Brazier Bearer (plan 25's act 3 common, 2026-12-12): one of the ash people, who feeds the dragon.
// Not loaded by the game: tools/brazier.html stands them beside the hero. Needs tools/storm-concept.js loaded first
// (stRig, stP, stFree, stRamps, ST_R).
//
// All three: heavy and broad, a hood stitched with shed dragon scales over the Herders' clay mask, a burnt coat.
// Dark body, one accent: the brazier's fire, the same colour as the hero's ember.
//  A · THE YOKE: a carrying pole over the shoulder. The brazier hangs off the front end on chains, low, and lights the
//      mask from below; a bucket of coal balances it behind, the shovel standing in it.
//  B · THE HEARTH: the biggest. Carries a round iron firepot in its arms against its belly, leaning back against the
//      weight, the shovel slung across its back. A mantle of scales over huge shoulders.
//  C · THE LONG SHOVEL: the tallest, in a long coat. One tool: an iron cage of fire on one end of a pole, its bars bent
//      in like claws, and a coal shovel on the other.
// Each has three poses: idle, pour (the fire tipped out at someone), offer (on one knee, the fire lifted overhead).
//
// Pose channels over cast.js's: ra the pole's angle from the hand (A: from the shoulder), bt the brazier's tip in
// degrees (+ toward the party), fire how high it burns, spill 0..1 coals running out of it.

Object.assign(ST_R, {
  bzCoat: ['#0c0a0b', '#1c181a', '#2f282a', '#4a4040'],
  bzCoatF: ['#080607', '#131012', '#201b1d', '#342c2d'],
  scale: ['#0b0a0f', '#1d1a24', '#35303e', '#6a6070'],
  bzIron: ['#08080a', '#17171c', '#2c2c34', '#54545f'],
  bzWrap: ['#1a130f', '#33261d', '#52402f', '#766049'],
  bzWood: ['#0e0a08', '#241810', '#3e2b1a', '#5e452c'],
  coals: ['#5a1404', '#c23a08', '#ff8a24', '#ffe08a'],
});
const BZ_FIRE = ['#8a1c06', '#d8480c', '#ff8420', '#ffc04a', '#fff0b0'].map(PK);
const bzPal = { h: '#0b0a0f', H: '#1d1a24', J: '#35303e', K: '#6a6070', m: '#4a3428', M: '#8a6248', N: '#c09674', W: '#e6c8a4', x: '#6a4a36', e: '#050304', i: '#ff8a24', c: '#0c0a0b', C: '#1c181a' };
const bzKit = o => stRamps(bzPal, o);

// ---------------------------------------------------------------- heads (facing +x): scale hood, clay mask, one slit
const BZA = bzKit({ hip: 21, sh: 17, headUp: 35, thigh: 10.8, shin: 10.8, arm: [13.5, 13.5] });
BZA.head = [
  '................',
  '....hhhhhh......',
  '...hJHJHJHhh....',
  '..hHKJHKJHKJh...',
  '.hJHHJHHJHHHJh..',
  '.hKJHKJHhhhhhh..',
  '.hHHJHHhmMNNNWm.',
  '.hJHKJHhMNNNNNWm',
  '.hKJHHJhMNxNNNNm',
  '.hHHKJHheeeeeiee',
  '.hJHHJHhMNNNxNNm',
  '.hKJHKJhMNNNxNNm',
  '..hHJHHhmMNNNNm.',
  '..hhKJHhhmMMMm..',
  '...hhhHhhhmmm...',
  '.....hhhhh......',
];
const BZB = bzKit({ hip: 22, sh: 20, headUp: 37, thigh: 11.4, shin: 11.4, arm: [14, 14] });
BZB.head = [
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
const BZC = bzKit({ hip: 27, sh: 18, headUp: 37, thigh: 13.8, shin: 13.8, arm: [12.5, 12.5] });
BZC.head = [
  '..hh............',
  '..hKhh..........',
  '...hJKhhhh......',
  '...hHJHKJHhh....',
  '..hJHKJHHJHKh...',
  '..hHHJHHhhhhhh..',
  '..hKJHJhMNNNWm..',
  '..hHHKJhMNNNNWm.',
  '..hJHHHhMNNNNNm.',
  '..hKJHKheeeeiee.',
  '..hHHJHhMNxNNNm.',
  '..hJHHJhmNxNNNm.',
  '...hKJHhmMNNNm..',
  '...hHHJhhmMMm...',
  '....hhHhhhhh....',
  '......hhhh......',
];

// ---------------------------------------------------------------- parts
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
      stFree(cx + x, cy - y, BZ_FIRE[heat > 0.98 ? 4 : heat > 0.78 ? 3 : heat > 0.55 ? 2 : heat > 0.36 ? 1 : 0], true);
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
// a basket of iron bars heaped with coals; c its middle, a its tip in degrees. Returns its mouth.
function bzBasket(c, a, w, h, R, t, seed, o = {}) {
  const r = (x, y) => bzRot(c, a, x, y);
  prPart(); prPoly([r(-w, -h), r(w, -h), r(w * 0.72, h * 0.5), r(w * 0.3, h), r(-w * 0.3, h), r(-w * 0.72, h * 0.5)], R.coals, 0.7);
  for (let i = 0; i < 26; i++) { const x = (hash2(i, 1, seed) - 0.5) * w * 1.7, y = (hash2(i, 2, seed) - 0.6) * h * 1.5, g = hash2(i, Math.floor(t * 5 + hash2(i, 4, seed) * 5), seed + 3); if (PR.id.length) prLine(r(x, y), r(x + 1, y), g < 0.4 ? R.coals.d : g < 0.8 ? R.coals.l : R.coals.h, true); }
  const bars = o.bars || 4;
  for (let i = 0; i <= bars; i++) { const k = i / bars * 2 - 1; prPart(); prNoRim(); prCap(r(w * k, -h), r(w * 0.78 * k, h * 0.45), 0.8, 0.8, R.bzIron); prCap(r(w * 0.78 * k, h * 0.45), r(w * 0.3 * k, h), 0.8, 0.8, R.bzIron); }
  prPart(); prCap(r(-w * 0.8, h * 0.3), r(w * 0.8, h * 0.3), 0.9, 0.9, R.bzIron);
  prPart(); prCap(r(-w * 0.35, h), r(w * 0.35, h), 1.3, 1.3, R.bzIron);
  for (let i = 0; i < 7; i++) { const k = (i / 6 * 2 - 1) * 0.85; prPart(); prNoRim(); prEll(r(w * k, -h - 1.6 + Math.abs(k) * 1.4), 2, 1.6, R.coals); }
  prPart(); prCap(r(-w - 0.5, -h), r(w + 0.5, -h), 1.4, 1.4, R.bzIron);
  prLine(r(-w, -h - 0.8), r(w, -h - 0.8), R.coals.l, true);
  return r(0, -h - 1);
}
function bzChain(a, b, R) {
  const L = Math.hypot(b.x - a.x, b.y - a.y); prPart(); prNoRim();
  for (let s = 0; s <= L; s++) { const k = s / L, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; prDot(q, Math.floor(s) % 3 === 0 ? R.bzIron.d : Math.floor(s) % 3 === 1 ? R.bzIron.h : R.bzIron.l); if (Math.floor(s) % 3) prDot({ x: q.x + 1, y: q.y }, R.bzIron.m); }
}
// a coal shovel along at(): handle from a to b, its blade past b
function bzShovel(at, a, b, R, w = 5) {
  prPart(); prCap(at(a), at(b), 1.1, 1.1, R.bzWood);
  prPart(); prCap(at(a, -2.4), at(a, 2.4), 1, 1, R.bzWood);
  prPart(); prPoly([at(b - 1, -w * 0.75), at(b + 1.5, -w), at(b + 11, -w * 0.95), at(b + 14, -w * 0.35), at(b + 14, w * 0.35), at(b + 11, w * 0.95), at(b + 1.5, w), at(b - 1, w * 0.75)], R.bzIron, 0.7);
  prLine(at(b + 1, 0), at(b + 10, 0), R.bzIron.d, true); prLine(at(b + 3, -w + 1), at(b + 11, -w + 1.2), R.bzIron.h, true);
}
// coals running out of the mouth m down to the ground at the party's side, and along it
function bzSpill(m, k, R, t, seed) {
  if (k <= 0.05) return;
  const N = 150;
  for (let i = 0; i < N; i++) {
    const q = ((i + hash2(i, 1, seed)) / N + t * 0.7) % 1; if (q > k) continue;
    const fall = -m.y - 2, ux = q < 0.4 ? 14 * (q / 0.4) : 14 + 44 * (q - 0.4) / 0.6, uy = q < 0.4 ? fall * Math.pow(q / 0.4, 1.8) : fall;
    const wob = (hash2(i, 2, seed) - 0.5) * (q < 0.4 ? 7 : 5), x = m.x + ux + wob, y = m.y + uy + (q < 0.4 ? wob * 0.3 : (hash2(i, 3, seed) - 0.7) * 4);
    const c = [R.coals.h, R.coals.l, R.coals.l, R.coals.m, R.coals.d][Math.min(4, Math.floor(q * 3 + hash2(i, 5, seed) * 2.2))];
    stFree(x, y, c, true); stFree(x + 1, y, c, true); if (hash2(i, 6, seed) < 0.6) { stFree(x, y + 1, R.coals.m, true); stFree(x + 1, y + 1, R.coals.d, true); }
  }
}
// the body: thick wrapped legs, the burnt coat to the knees (long: near the ankles), ragged at the hem, a rope belt
function bzBody(G, R, o = {}) {
  if (G.drop > 10) return bzKneel(G, R, o);
  const ux = G.lean, y = G.hipY, b = o.wide || 11, hem = o.long ? 0.75 : 0.05, hf = { x: lerp(G.front.K.x, G.front.F.x, hem), y: lerp(G.front.K.y, G.front.F.y, hem) }, hb = { x: lerp(G.back.K.x, G.back.F.x, hem), y: lerp(G.back.K.y, G.back.F.y, hem) };
  for (const L of [G.back, G.front]) castLeg(L, R.bzCoatF, R.bzWrap, { r: 3.6, boot: 0.25 });
  for (const L of [G.back, G.front]) for (const k of [0.45, 0.75]) prLine({ x: lerp(L.K.x, L.F.x, k) - 2, y: lerp(L.K.y, L.F.y, k) }, { x: lerp(L.K.x, L.F.x, k) + 2, y: lerp(L.K.y, L.F.y, k) + 1 }, R.bzWrap.d, true);
  const sh = G.sR.y - y, hy = Math.max(hf.y, hb.y);
  prPart(); prPoly([{ x: ux - b + 1, y: y + sh }, { x: ux + b - 1, y: y + sh }, { x: ux + b + 1, y: y - 6 }, { x: lerp(ux, 0, 0.5) + b, y: y + 2 }, { x: hf.x + 6, y: hf.y + 2 }, { x: hf.x + 2, y: hy + 5 }, { x: hf.x - 2, y: hy + 1 }, { x: (hf.x + hb.x) / 2, y: hy + 5 }, { x: hb.x + 1, y: hy + 1 }, { x: hb.x - 3, y: hy + 5 }, { x: hb.x - 7, y: hb.y + 1 }, { x: lerp(ux, 0, 0.5) - b - 1, y: y + 1 }, { x: ux - b - 1, y: y - 7 }], R.bzCoat, 0.75);
  prStrokes(R.bzCoat, Math.PI / 2 + 0.12, { len: 13, wid: 1, seed: 21, clump: 0.2 });
  for (let i = 0; i < 5; i++) prDot({ x: lerp(hb.x - 5, hf.x + 4, i / 4), y: hy + 2 + (i & 1) * 2 }, R.coals.d);          // (its hem still smoulders)
  bzBelt(lerp(ux, 0, 0.4), y, b, R);
  prPart(); prCap({ x: ux + 4, y: y + 1 }, { x: ux + 5, y: y + 9 }, 0.9, 0.7, R.bzWrap);
}
// a rope round the waist, sagging at the front, its twist showing
function bzBelt(x, y, b, R) {
  const q = [{ x: x - b + 1, y: y - 1.5 }, { x: x - b * 0.4, y: y + 0.6 }, { x: x + b * 0.4, y: y + 1 }, { x: x + b - 1.5, y: y - 1 }];
  prPart(); prNoRim(); prChain(q, [1.1, 1.4, 1.4, 1.1], R.bzWrap);
  for (let i = 0; i < 9; i++) { const X = x - b + 2 + i * (2 * b - 4) / 8; prLine({ x: X, y: y - 2 }, { x: X + 1.5, y: y + 3 }, R.bzWrap.d, true); }
}
// on one knee: the far shin flat along the ground behind, the near foot planted out in front, the coat hanging between
// them and trailing
function bzKneel(G, R, o) {
  const ux = G.lean, y = G.hipY, b = o.wide || 11, sh = G.sR.y - y;
  const kb = { x: -5, y: -3 }, fb = { x: -18, y: -2 }, kf = { x: 11, y: y - 1 }, ff = { x: 12, y: -2 };
  prPart(); prCap(kb, fb, 3.2, 2.4, R.bzWrap); prPart(); prCap(fb, { x: fb.x - 1, y: -4 }, 1.8, 1.6, R.bzWrap);
  prPart(); prPoly([{ x: ux - b + 1, y: y + sh }, { x: ux + b - 1, y: y + sh }, { x: ux + b, y: y - 5 }, { x: b - 1, y: y + 2 }, { x: 5, y: -3 }, { x: 1, y: -6 }, { x: -2, y: -1 }, { x: -8, y: -3 }, { x: -13, y: 0 }, { x: -21, y: -1 }, { x: -b - 4, y: y + 1 }, { x: ux - b - 1, y: y - 7 }], R.bzCoat, 0.75);
  prStrokes(R.bzCoat, Math.PI / 2 + 0.35, { len: 13, wid: 1, seed: 21, clump: 0.2 });
  prPart(); prCap({ x: 2, y: y + 1 }, kf, 4.4, 3.8, R.bzCoat);
  prPart(); prCap(kf, ff, 3.6, 2.8, R.bzWrap); prPart(); prCap({ x: ff.x - 1, y: -1 }, { x: ff.x + 4, y: -0.8 }, 1.6, 1.2, R.bzWrap);
  for (const k of [0.35, 0.7]) prLine({ x: kf.x - 2, y: lerp(kf.y, -2, k) }, { x: kf.x + 3, y: lerp(kf.y, -2, k) + 1 }, R.bzWrap.d, true);
  bzBelt(ux * 0.4, y - 1, b, R);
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
const bzP = o => stP(Object.assign({ ff: 8, fb: -8, bt: 0, fire: 1, spill: 0 }, o));
const bzGlow = (at, r, a = 0.24) => function (v, t, out) { if (!v.p) return; const q = at(v.p), s = v.flip ? -1 : 1; out.push({ x: v.x + s * q.x, y: v.y + q.y, r: r * (0.95 + 0.05 * Math.sin(t * 11)), col: [255, 140, 60], a }); };
const bzHurt = { shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }), idle(p, t, id) { castBreath(p, t, id); } };

// ---------------------------------------------------------------- A · the Yoke
function bzaRig(p) {
  const G = stRig(BZA, p), S = { x: G.lean - 1, y: G.sR.y - 5 }, at = castAt(S, p.ra);
  G.at = at; G.front0 = at(p.rt); G.back0 = at(-p.rb);
  G.hang = p.lift > 0.5 ? null : { x: G.front0.x, y: G.front0.y + (p.hl ?? 25) };
  G.bz = G.hang || { x: (G.hand.x + G.handL.x) / 2, y: G.hand.y - 6 };
  return G;
}
ART.bzA = Object.assign({
  rest: 'idle', facing: 'left', mass: 1.7, stride: 20, hitY: 36, hitX: 8, front: 10, tall: 74, face: { x: 6, y: -47 },
  poses: {
    idle: bzP({ lean: 4, tip: 6, drop: 2, ra: 5, rt: 25, rb: 23, rHx: 15, rHy: -40, lHx: -11, lHy: -42, lift: 0 }),
    pour: bzP({ lean: 13, tip: 18, drop: 7, ff: 13, fb: -11, ra: 14, rt: 25, rb: 23, hl: 17, rHx: 20, rHy: -40, lHx: 20, lHy: -21, bt: 62, fire: 0.75, spill: 1, lift: 0 }),
    offer: bzP({ lean: 2, tip: -16, drop: 11, ff: 12, fb: -12, ra: 5, rHx: -9, rHy: -66, lHx: 13, lHy: -66, rt: 25, rb: 23, fire: 1.9, lift: 1 }),
  },
  glowOf: bzGlow(p => { const b = bzaRig(p).bz; return { x: b.x, y: b.y - 10 }; }, 64),
  draw(p, st, o = {}) {
    const ch = castRamps(BZA), R = BZA.R, G = bzaRig(p), t = st.t || 0, down = p.lift > 0.5;
    prBegin(-120, -170, 120, 16);
    if (!down) {          // the counterweight behind: a bucket of coal, the shovel standing in it
      const b = { x: G.back0.x, y: G.back0.y + 24 };
      bzShovel(castAt({ x: b.x + 1, y: b.y }, -108), 12, 30, R, 4.5);
      bzChain({ x: G.back0.x, y: G.back0.y }, { x: b.x - 6, y: b.y - 5 }, R); bzChain(G.back0, { x: b.x + 6, y: b.y - 5 }, R);
      for (let i = 0; i < 4; i++) { prPart(); prEll({ x: b.x - 4.5 + i * 3, y: b.y - 6 - (i % 2) }, 2.4, 2.2, R.bzIron); }
      prPart(); prPoly([{ x: b.x - 7, y: b.y - 5 }, { x: b.x + 7, y: b.y - 5 }, { x: b.x + 5.5, y: b.y + 6 }, { x: b.x - 5.5, y: b.y + 6 }], R.bzWood, 0.8);
      prLine({ x: b.x - 6, y: b.y - 1 }, { x: b.x + 6, y: b.y - 1 }, R.bzIron.h, true);
    }
    bzArm(G.sL, G.elL, G.handL, R, 3);
    bzBody(G, R);
    bzMantle(G, R, { w: 13, d: 12 });
    if (!down) { prPart(); prCap(G.back0, G.at(0, -1.5), 1.5, 1.9, R.bzWood); prCap(G.at(0, -1.5), G.front0, 1.9, 1.5, R.bzWood); for (const e of [G.back0, G.front0]) { prPart(); prEll(e, 2, 2, R.bzIron); } }
    castHead(BZA, G, BZA.head, ch, p.tip);
    const r = (x, y) => bzRot(G.bz, p.bt, x, y);
    if (!down) { bzChain(G.front0, r(-9, -7), R); bzChain(G.front0, r(9, -7), R); }
    const tipped = p.bt > 30, m0 = r(0, -8);
    if (tipped) bzFire(m0.x + 2, m0.y, 6, 17 * p.fire, t, 3);
    const m = bzBasket(G.bz, p.bt, 9, 7, R, t, 11);
    bzSpill(r(8, -8), p.spill, R, t, 5);
    if (!tipped) bzFire(m.x, m.y + 1, 8, 17 * p.fire, t, 3);
    bzArm(G.sR, G.elR, G.hand, R);
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, bzHurt);

// ---------------------------------------------------------------- B · the Hearth
function bzbRig(p) { const G = stRig(BZB, p); G.pot = { x: G.hand.x + (p.px ?? 1), y: G.hand.y + (p.py ?? -5) }; return G; }
ART.bzB = Object.assign({
  rest: 'idle', facing: 'left', mass: 2, stride: 18, hitY: 38, hitX: 10, front: 14, tall: 78, face: { x: 5, y: -50 },
  poses: {
    idle: bzP({ lean: -4, tip: -2, drop: 2, ff: 10, fb: -9, rHx: 17, rHy: -22, lHx: 20, lHy: -28, py: -6, fire: 0.85 }),
    pour: bzP({ lean: 11, tip: 14, drop: 6, ff: 15, fb: -12, rHx: 23, rHy: -38, lHx: 28, lHy: -44, py: -4, bt: 74, fire: 0.7, spill: 1 }),
    offer: bzP({ lean: 1, tip: -18, drop: 12, ff: 13, fb: -13, rHx: -11, rHy: -70, lHx: 14, lHy: -70, py: -8, px: 12.5, fire: 1.7 }),
  },
  glowOf: bzGlow(p => { const b = bzbRig(p).pot; return { x: b.x, y: b.y - 12 }; }, 72, 0.24),
  draw(p, st, o = {}) {
    const ch = castRamps(BZB), R = BZB.R, G = bzbRig(p), t = st.t || 0, c = G.pot;
    prBegin(-120, -170, 120, 16);
    bzShovel(castAt({ x: G.lean - 8, y: G.hipY - 10 }, -124), -22, 26, R, 6);
    bzArm(G.sL, G.elL, G.handL, R, 3.4);
    bzBody(G, R, { wide: 14 });
    bzMantle(G, R, { w: 18, d: 15, sw: 6, sh: 5 });
    castHead(BZB, G, BZB.head, ch, p.tip);
    // the firepot: a round iron belly, slots the coals show through, a thick lip, two rings
    const r = (x, y) => bzRot(c, p.bt, x, y);
    const m = r(0, -9), tipped = Math.abs(p.bt) > 30;
    if (tipped) bzFire(m.x + 3, m.y - 2, 7, 18 * p.fire, t, 4);
    prPart(); prEll(c, tipped ? 11 : 13, tipped ? 12 : 10.5, R.bzIron);
    for (let i = -2; i <= 2; i++) { prPart(); prNoRim(); prCap(r(i * 4.2, -1.5), r(i * 4, 4 - Math.abs(i) * 0.7), 0.9, 0.9, R.coals); }
    prPart(); prCap(r(-10, 7.5), r(10, 7.5), 0.8, 0.8, R.bzIron);
    for (let i = 0; i < 8; i++) { const k = (i / 7 * 2 - 1) * 0.85; prPart(); prNoRim(); prEll(r(10 * k, -9.5 + Math.abs(k) * 1.5), 2.2, 1.8, R.coals); }
    prPart(); prCap(r(-11.5, -7.5), r(11.5, -7.5), 1.8, 1.8, R.bzIron); prLine(r(-10, -8.6), r(10, -8.6), R.coals.l, true);
    bzSpill(r(9, -9), p.spill, R, t, 7);
    if (!tipped) bzFire(m.x, m.y + 1, 10, 18 * p.fire, t, 4);
    bzArm(G.sR, G.elR, G.hand, R, 4);
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, bzHurt);

// ---------------------------------------------------------------- C · the Long Shovel
function bzcRig(p) { const G = stRig(BZC, p), at = castAt(G.hand, p.ra); G.at = at; G.cage = at(p.rt + 7); return G; }
ART.bzC = Object.assign({
  rest: 'idle', facing: 'left', mass: 1.4, stride: 24, hitY: 40, hitX: 8, front: 8, tall: 84, face: { x: 5, y: -56 },
  poses: {
    idle: bzP({ lean: 1, tip: 2, ff: 6, fb: -7, rHx: 15, rHy: -36, lHx: 13, lHy: -24, ra: -86, rb: 20, rt: 40 }),
    pour: bzP({ lean: 10, tip: 10, drop: 5, ff: 14, fb: -11, rHx: 20, rHy: -46, lHx: 6, lHy: -38, ra: 6, rb: 26, rt: 22, fire: 0.75, spill: 1, bt: 14 }),
    offer: bzP({ lean: 2, tip: -18, drop: 14, ff: 13, fb: -14, rHx: 17, rHy: -58, lHx: 17, lHy: -42, ra: -88, rb: 34, rt: 22, fire: 1.8 }),
  },
  glowOf: bzGlow(p => { const b = bzcRig(p).cage; return { x: b.x, y: b.y - 8 }; }, 66),
  draw(p, st, o = {}) {
    const ch = castRamps(BZC), R = BZC.R, G = bzcRig(p), t = st.t || 0, at = G.at, cg = p.ra + 90 + (p.bt || 0);
    prBegin(-120, -190, 130, 16);
    // a tail of scales down the back, trailing
    prPart(); prPoly([{ x: G.lean - 8, y: G.sR.y - 2 }, { x: G.lean + 2, y: G.sR.y }, { x: G.lean - 4, y: G.hipY + 6 }, { x: -9, y: -10 + Math.min(0, G.drop) }, { x: -17, y: -3 }, { x: -22, y: -2 }, { x: -18, y: -12 }, { x: G.lean - 13, y: G.hipY - 2 }], R.scale, 0.7); bzScales(R.scale, 5, 4, 8);
    bzBody(G, R, { wide: 9.5, long: true });
    bzMantle(G, R, { w: 11.5, d: 10 });
    castHead(BZC, G, BZC.head, ch, p.tip);
    // the tool: the shovel's blade at its foot, the pole, the cage of fire at its head
    prPart(); prCap(at(-p.rb), at(p.rt), 1.3, 1.3, R.bzWood);
    for (const k of [0.12, 0.5, 0.86]) { prPart(); prCap(at(lerp(-p.rb, p.rt, k)), at(lerp(-p.rb, p.rt, k) + 2), 1.6, 1.6, R.bzIron); }
    { const s = castAt(at(-p.rb), p.ra + 180); prPart(); prPoly([s(-1, -3), s(1, -4.5), s(11, -4.2), s(14, -1.6), s(14, 1.6), s(11, 4.2), s(1, 4.5), s(-1, 3)], R.bzIron, 0.7); prLine(s(2, -3.4), s(11, -3), R.bzIron.h, true); }
    const r = (x, y) => bzRot(G.cage, cg, x, y);
    const m = bzBasket(G.cage, cg, 7.5, 6.5, R, t, 12, { bars: 3 });
    bzSpill(r(6, -7), p.spill, R, t, 9);
    bzFire(m.x, m.y + 1, 6.5, 17 * p.fire, t, 6);
    for (const s of [-1, 1]) { const q = [r(7.8 * s, -6), r(10.5 * s, -11), r(9 * s, -17), r(4.5 * s, -21)]; prPart(); prChain(q, [1.3, 1.2, 1, 0.6], R.bzIron); }          // (the claws)
    bzArm(G.sL, G.elL, G.handL, R, 2.7);
    bzArm(G.sR, G.elR, G.hand, R, 3);
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, bzHurt);

for (const [k, n] of [['bzA', 'The Yoke'], ['bzB', 'The Hearth'], ['bzC', 'The Long Shovel']])
  KITS[k] = { name: n, art: k, hp: 1600, stats: { str: 40, mag: 84, def: 18, res: 16, spd: 20 }, stagger: 30, moves: [] };
