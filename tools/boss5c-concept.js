'use strict';
// Five boss looks, third pass (2026-12-19): the user asked for prettier, more stylish people, in the spirit of modern
// character-collecting games, but still this game's pixel style. What changed from boss5/boss5b: taller, slimmer bodies;
// big eyes with a highlight; long hair that streams; layered outfits with ribbons, tassels and bare shoulders; one
// colour story each. All original. Uses boss5-concept.js and boss5b-concept.js for the props.
//   b5k  Amagasa (parasol)   b5l  Selka (moon scythe)   b5m  Hayate (the long sword)   b5n  Lian (kite)   b5o  Coppelia (puppet knight)

const B5F2 = ['..SSSSSSS.', '.SSSSSSSSS', 'sSEESSSSEE', 'sSiwSSSSiw', 'sSiiSSTSii', 'sSpSSSSSSp', 'aSSSSmmSs.', '.aSSSSSa..', '..sSSs....', '...ss.....'];
const b5Head2 = (top, left, swap = {}, F = B5F2) => rbPad(['', '', ''].concat(top, F.map((f, i) => ((left[i] || '') + '.........').slice(0, 9) + (swap[i] || f))), 24);
const B5FAIR = { a: '#7a4c50', s: '#d8a494', S: '#fbe0cc', T: '#fff4e8', E: '#1a0c14', w: '#ffffff', p: '#f4a8a0', m: '#c85060' };
const B5TALL = { hip: 20, sh: 11.4, thigh: 9.4, shin: 9.8, headUp: 30 };
// the body: hair behind, slim legs (thigh and shin in their own colours, a heel), a skirt of any length, torso, head, arms with bell sleeves
function b5Fair(C, p, R, G, ch, o) {
  const hc = { x: G.headX + 4, y: G.headY + 9 };
  if (o.back) o.back(hc);
  for (const h of (o.hair || [])) { prPart(); prRibbon(rbCurve(rbOff(hc, h.x || 0, h.y || 0), h.dir, h.n, h.seg || 3.2, h.droop == null ? 0.6 : h.droop, h.wave || 8, h.ph || 0), h.w0, h.w1, R[h.r || 'hair'], { phase: h.ph || 0 }); }
  if (o.heldL) o.heldL();
  castArm(G.sL, G.elL, G.handL, R[o.armF], R.skinF, 1.6);
  if (o.sleeve) { prPart(); prCap(rbMix(G.elL, G.handL, 0.1), G.handL, 2, 3.6, R[o.sleeveF || o.sleeve]); }
  for (const [L, far] of [[G.back, 1], [G.front, 0]]) {
    prPart(); prCap(L.H, L.K, 2.3, 1.9, R[far ? o.thighF : o.thigh]); prPart(); prCap(L.K, L.F, 1.9, 1.4, R[far ? o.shinF || o.shin : o.shin]);
    prPart(); prCap(rbOff(L.F, -0.4, -0.6), rbOff(L.F, 2.6, 0), 1.3, 0.9, R[o.boot]); prDot(rbOff(L.F, -1, 0.6), R[o.boot].d);
    if (o.garter) { const g = rbMix(L.H, L.K, 0.75); prPart(); prNoRim(); prCap(rbOff(g, -1.8, 0), rbOff(g, 1.8, 0), 0.7, 0.7, R[o.garter]); }
  }
  if (o.skirt) { const k = o.skirt, h = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY }, y1 = Math.min(-2, h.y + k.len), fx = lerp(h.x, G.front.F.x, k.len / -h.y) + k.flare, bx = lerp(h.x, G.back.F.x, k.len / -h.y) - k.flare;
    prPart(); prPoly([rbOff(h, -4, -1.5), rbOff(h, 4, -1.5), { x: fx, y: y1 }, { x: (fx + bx) / 2 + 1, y: y1 + 1.2 }, { x: bx, y: y1 }], R[k.r]);
    for (const q of [0.25, 0.5, 0.75]) rbFold(rbOff(h, -3 + q * 6, 1), { x: lerp(bx, fx, q), y: y1 - 1 }, q === 0.5 ? R[k.r].l : R[k.r].d);
    if (k.trim) { const n = Math.min(14, Math.round(fx - bx)); for (let q = 0; q <= n; q++) prDot({ x: lerp(bx + 1, Math.min(fx, bx + 15) - 1, q / n), y: y1 - 0.5 }, R[k.trim].l); }
    if (k.slit) { const a = rbOff(h, 2.5, 3), b = { x: fx - 1, y: y1 }; prPart(); prNoRim(); prPoly([a, { x: fx + 0.5, y: y1 + 0.5 }, { x: fx - 4.5, y: y1 + 0.5 }], R[o.thigh]); } }
  castTorso(C, G, C.torso, ch);
  if (o.mid) o.mid(hc);
  prPart(); prArtRot(C.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  for (const h of (o.lock || [])) { prPart(); prRibbon(rbCurve(rbOff(hc, h.x || 0, h.y || 0), h.dir, h.n, h.seg || 2.6, h.droop == null ? 0.8 : h.droop, h.wave || 6, h.ph || 0), h.w0, h.w1, R[h.r || 'hair'], { phase: h.ph || 0 }); }
  if (o.held) o.held(hc);
  castArm(G.sR, G.elR, G.hand, R[o.arm], R.skin, 1.75);
  if (o.sleeve) { prPart(); prCap(rbMix(G.elR, G.hand, 0.1), G.hand, 2.1, 3.9, R[o.sleeve]); rbFold(rbMix(G.elR, G.hand, 0.3), rbOff(G.hand, 0, 2.5), R[o.sleeve].d); prPart(); prNoRim(); prEll(rbOff(G.hand, 1.4, 0), 1.2, 1.2, R.skin); }
  if (o.front) o.front(hc);
}
const b5Tassel = (a, R, r = 'gold', L = 5) => { prPart(); prNoRim(); prCap(a, rbOff(a, 0, 2), 0.6, 0.6, R[r]); prPart(); prCap(rbOff(a, 0, 2.5), rbOff(a, -0.4, 2.5 + L), 1.2, 0.7, R[r]); };
const b5Bow = (c, R, r, s = 1) => { prPart(); prPoly([c, rbOff(c, -5 * s, -4 * s), rbOff(c, -6 * s, 2 * s)], R[r]); prPart(); prPoly([c, rbOff(c, 5 * s, -4 * s), rbOff(c, 6 * s, 2 * s)], R[r]); prPart(); prNoRim(); prEll(c, 1.3 * s, 1.3 * s, R[r]); prDot(c, R[r].h); };
const B5P = { tall: 62, hitY: 26, face: { x: 1, y: -38 } };

// ================================================================ K. AMAGASA, LADY OF THE RAIN
// Knee-long black-violet hair cut straight, a red camellia in it. A white top with bare shoulders, a long indigo skirt
// slit to the thigh, a violet sash tied in a great bow behind. A red parasol; a little paper rain-doll floats beside her.
const B5K = Object.assign({}, B5TALL, {
  pal: Object.assign({}, B5FAIR, { k: '#0a0714', K: '#221a38', L: '#4a3c74', i: '#9a5cf0', R: '#d83848', r: '#7a1424', G: '#f0c048', c: '#0c0a1c', C: '#1c1838', d: '#2e2858', D: '#463e80', W: '#f4f2ec', J: '#c0bcd0', V: '#b48cff', v: '#6a48b8' }),
  ramps: { hair: ['#0a0714', '#221a38', '#4a3c74', '#7c6cb0'], cloth: ['#0c0a1c', '#1c1838', '#2e2858', '#463e80'], white: ['#8c88a4', '#c0bcd0', '#f4f2ec', '#ffffff'], whiteF: ['#6c6884', '#9c98b0', '#c8c4d4', '#e4e0ec'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], red: ['#4a0c18', '#8a1c2c', '#d83848', '#f87c70'], wood: ['#100808', '#2c1a14', '#503424', '#7c5840'],
    glow: ['#6a48b8', '#b48cff', '#e4d4ff', '#ffffff'], gold: ['#4e3208', '#a0701c', '#f0c048', '#ffeca8'], sash: ['#3a2470', '#6a48b8', '#9a78e8', '#c8b0ff'], boot: ['#07060e', '#15122a', '#262040', '#3c3460'] } });
B5K.head = b5Head2(['.........kkkkkk.........', '.......kkKKKKKKkk.......', '......kKKLLKKKKKKk......', '..RR.kKKLLLKKKKKKKk.....', '.RGRRkKLLKKKKKKKKKk.....', '..RRkKKKKKKKKKKKKKKk....'],
  ['....kKKKK', '....kKKKK', '....kKKKk', '....kKKKk', '....kKKKk', '.....kKKk', '.....kKKk', '.....kKk.', '.....kKk.', '......k..'], { 0: 'KKKKKKKKKKk', 1: 'KLKKKLKKKKk', 2: 'kSEESSSSEEk', 3: 'sSiwSSSSiwk', 4: 'sSiiSSTSiik' });
B5K.torso = b5Torso({ 1: 'J', 2: 'W', 3: 'W', 4: 'W', a: 'v', A: 'V', B: 'G' }, { 0: '.....sSSSSs.....', 1: '....sSSTTSSs....', 2: '...sJWSSSSWJs...', 3: '..sJWWWSSWWWJs..', 9: '..cCdDDDDDDdCc..', 12: '...cCdDDDDdCc...', 13: '..cCdDDDDDDdCc..', 14: '..cCdDDDDDDdCc..', 15: '.cCdDDDDDDDDdCc.' });
rbLook('b5k', 'Amagasa', B5K, {
  idle: { ff: 3, fb: -2, lean: -1, tip: -2, rEx: 6, rEy: -24, rHx: 9, rHy: -29, lEx: 5, lEy: -24, lHx: 8, lHy: -19, wa: -116, open: 1 },
  act: { ff: 15, fb: -11, drop: 5, lean: 9, tip: 6, rEx: 10, rEy: -31, rHx: 20, rHy: -31, lEx: -5, lEy: -30, lHx: -12, lHy: -27, wa: -4, open: 0 },
}, Object.assign({ rim: '#e4d4ff' }, B5P), (p, R, G, ch) => {
  const a = p.open ? 0 : 1;
  b5Fair(B5K, p, R, G, ch, { arm: 'skin', armF: 'skinF', sleeve: 'white', sleeveF: 'whiteF', thigh: 'skin', thighF: 'cloth', shin: 'boot', boot: 'boot',
    skirt: { r: 'cloth', len: 16, flare: a ? 3 : 1.5, trim: 'sash', slit: 1 },
    hair: [{ x: -4, y: 2, dir: a ? 168 : 110, n: 12, seg: 3.4, droop: a ? 0.25 : 0.85, w0: 5, w1: 1.2, wave: 9, ph: 0.3 }, { x: -3, y: 4, dir: a ? 182 : 100, n: 11, seg: 3.4, droop: a ? 0.3 : 0.9, w0: 4.5, w1: 1, wave: 10, ph: 1.6 }, { x: -2, y: 5, dir: a ? 196 : 94, n: 9, seg: 3.2, droop: a ? 0.3 : 0.9, w0: 3.5, w1: 0.8, wave: 8, ph: 2.7 }],
    back() { const w = { x: -3 + G.lean * 0.4, y: G.hipY - 4 }; b5Bow(w, R, 'sash', 1.3); for (const [d, ph] of [[a ? 165 : 115, 0.4], [a ? 180 : 100, 1.8]]) { prPart(); prRibbon(rbCurve(w, d, 8, 3, a ? 0.2 : 0.7, 12, ph), 2.2, 1.2, R.sash, { phase: ph }); }
      // the rain-doll: a knot of white paper with two dots for eyes
      const d = a ? { x: -22, y: -56 } : { x: 24, y: -52 }; prPart(); prPoly([rbOff(d, 0, 1), rbOff(d, 5, 9), rbOff(d, 2, 8), rbOff(d, 0, 10), rbOff(d, -2, 8), rbOff(d, -5, 9)], R.white); prPart(); prEll(d, 3.6, 3.4, R.white); prDot(rbOff(d, a ? 0 : -2, 0), R.hair.d); prDot(rbOff(d, a ? 2 : 0, 0), R.hair.d); prPart(); prNoRim(); prCap(rbOff(d, -2, 3.4), rbOff(d, 2, 3.4), 0.6, 0.6, R.red);
      for (let k = 0; k < 8; k++) { const t = k * 45 * D2R; rbSpeck({ x: d.x + Math.cos(t) * 8, y: d.y + 2 + Math.sin(t) * 9 }, k % 2 ? R.glow.m : R.glow.l); } },
    mid() { b5Tassel({ x: 4 + G.lean * 0.3, y: G.hipY - 3 }, R); },
    held() { const at = b5Parasol(G.hand, p.wa, p.open, R);
      if (a) { for (let k = 0; k < 9; k++) { const q = at(10 + k * 6, -4 + (k % 3) * 4); rbSpeck(rbOff(q, -3, -10 - (k & 1) * 5), R.glow.m); rbSpeck(rbOff(q, -4, -12 - (k & 1) * 5), R.glow.d); } for (let k = 0; k < 5; k++) rbSpeck(at(42 + k * 4, (k & 1 ? 2 : -2)), R.glow.l, k < 1 ? 1 : 0); }
      else for (let k = 0; k < 12; k++) { const x = -44 + k * 8 + (k % 2) * 3, y = -78 + (k * 23) % 60; if (x > -8 && x < 30 && y > -62) continue; rbSpeck({ x, y }, R.glow.m); rbSpeck({ x: x - 1, y: y - 2 }, R.glow.d); } } });
});

// ================================================================ L. SELKA, THE MOON REAPER
// Silver twin-tails to her knees tied with red ribbon. A black dress with a white collar, a short flared skirt, long
// white stockings, a sheaf of wheat at her hip. The scythe's blade is a crescent as long as she is tall.
const B5L = Object.assign({}, B5TALL, {
  pal: Object.assign({}, B5FAIR, { k: '#5c6484', K: '#aeb8d8', L: '#f0f4ff', i: '#4c7cf0', R: '#d83848', r: '#7a1424', G: '#f0c048', c: '#08080e', C: '#17172a', d: '#2a2a44', D: '#3e3e60', W: '#f4f2ec', J: '#b8bcd0' }),
  ramps: { hair: ['#5c6484', '#aeb8d8', '#e4ecff', '#ffffff'], cloth: ['#08080e', '#17172a', '#2a2a44', '#3e3e60'], white: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'], whiteF: ['#6c7088', '#9ca0b4', '#c8ccd8', '#e0e4ec'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], red: ['#4a0c18', '#8a1c2c', '#d83848', '#f87c70'], wood: ['#0c0c14', '#22222e', '#3c3c50', '#6c6c88'],
    blade: ['#5c7cc8', '#a8ccff', '#e8f4ff', '#ffffff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], boot: ['#060608', '#141420', '#24243a', '#3a3a58'] } });
B5L.head = b5Head2(['.........kkkkkkk........', '.......kkKKLLKKKkk......', '.....RkKKLLLLKKKKKk.....', '....RRRKLLLKKKKKKKKk....', '...RRRkKLLKKKKKKKKKKk...', '....RkKKKKKKKKKKKKKKk...'],
  ['....kKKKK', '....kKKKK', '.....kKKk', '.....kKk.', '.....kKk.', '......k..'], { 0: 'KKKLKKKKKKk', 1: 'KKSKKSKKSKk', 2: 'kSEESSSSEEk', 3: 'sSiwSSSSiw.' });
B5L.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, { 0: '.....sSSSSs.....', 1: '...WWWSSSSWWW...', 2: '..1WJWWSSWWJW1..', 3: '..12WJRRRRJW21..', 4: '.123344RR443321.', 5: '.12334RWWR43321.' });
function b5Moon(h, ang, R, side) {
  const at = b5Ax(h, ang); prPart(); prCap(at(-24), at(40), 0.9, 1, R.wood); prPart(); prNoRim(); prCap(at(36), at(41), 1.6, 1.6, R.gold); prPart(); prRibbon(rbCurve(at(36), ang + 150 * side, 6, 2.6, 0.5, 14, 0.7), 1.4, 0.7, R.red, { phase: 0.7 });
  const P = [], W = []; for (let i = 0; i <= 14; i++) { const k = i / 14; P.push(at(40 - 22 * k * k, side * (1 + 50 * k))); W.push(0.3 + 3.6 * Math.sin(Math.min(1, k * 1.5 + 0.1) * Math.PI * 0.6) * (1 - k * 0.6)); }
  prPart(); prChain(P, W, R.blade); for (let i = 1; i < 13; i++) prDot(P[i], R.blade.h); for (let i = 2; i < 12; i += 3) prDot(rbOff(P[i], 0, side * 0), R.blade.l);
  return { at, tip: P[14] };
}
rbLook('b5l', 'Selka', B5L, {
  idle: { ff: 4, fb: -3, lean: -1, tip: -4, rEx: 6, rEy: -25, rHx: 9, rHy: -29, lEx: 5, lEy: -23, lHx: 8, lHy: -18, wa: -98, sweep: 0 },
  act: { ff: 16, fb: -11, drop: 6, lean: 11, tip: 6, rEx: 12, rEy: -24, rHx: 20, rHy: -19, lEx: 2, lEy: -24, lHx: 4, lHy: -17, wa: 12, sweep: 1 },
}, Object.assign({ rim: '#e8f4ff' }, B5P), (p, R, G, ch) => {
  const a = p.sweep;
  b5Fair(B5L, p, R, G, ch, { arm: 'cloth', armF: 'cloth', thigh: 'skin', thighF: 'skinF', shin: 'white', shinF: 'whiteF', boot: 'boot', garter: 'red',
    skirt: { r: 'cloth', len: 8.5, flare: a ? 6 : 5, trim: 'white' },
    hair: [{ x: -5, y: -1, dir: a ? 160 : 118, n: 13, seg: 3.4, droop: a ? 0.15 : 0.75, w0: 4.2, w1: 1, wave: 14, ph: 0.5 }, { x: 3, y: -2, dir: a ? 176 : 96, n: 12, seg: 3.3, droop: a ? 0.2 : 0.85, w0: 3.6, w1: 0.9, wave: 12, ph: 2.1, r: 'hair' }],
    back(hc) { for (const [x, y] of [[-5, -1]]) b5Bow(rbOff(hc, x, y), R, 'red', 0.8); },
    mid() { const w = { x: -2 + G.lean * 0.4, y: G.hipY - 5 }; for (let k = 0; k < 4; k++) { prPart(); prNoRim(); prCap(w, rbOff(w, -4 - k * 1.2, -2 + k * 2.2), 0.6, 0.9, R.gold); } },
    held() { const S = b5Moon(G.hand, p.wa, R, a ? -1 : 1);
      if (a) { rbArc(rbOff(G.sR, -2, 8), 50, 74, -70, 6, (r, t) => ((1 - t) * 1.3 + r > 1.0 + 0.3 * ((Math.round(t * 50) * 3) % 4) / 4) ? (r > 0.75 ? R.blade.h : r > 0.4 ? R.blade.l : R.blade.m) : 0, 0.7); for (let k = 0; k < 8; k++) rbSpeck({ x: S.tip.x + 4 + k * 3, y: S.tip.y - 3 + (k % 3) * 2 }, R.blade.l, k < 2 ? 1 : 0); }
      else for (let k = 0; k < 6; k++) rbSpeck(rbOff(S.tip, -2 + (k % 2) * 4, 4 + k * 4), k % 2 ? R.blade.m : R.blade.l); } });
});

// ================================================================ M. HAYATE OF THE LONG SWORD
// A young swordsman, sharp-eyed, black hair in a high tail down to his waist. A white coat worn on his shoulders like a
// cape, crimson inside; a fox mask pushed to the side of his head. One sword, longer than he is.
const B5M = Object.assign({}, B5TALL, { hip: 21, sh: 12.2,
  pal: Object.assign({}, B5FAIR, { k: '#07070c', K: '#1c1c28', L: '#44445c', i: '#e84838', R: '#d83848', r: '#7a1424', G: '#f0c048', c: '#08080e', C: '#16161f', d: '#262634', D: '#3a3a4c', W: '#f4f2ec', J: '#b8b4c4', p: '#fbe0cc', m: '#b07868' }),
  ramps: { hair: ['#07070c', '#1c1c28', '#44445c', '#7c7c98'], cloth: ['#08080e', '#16161f', '#262634', '#3a3a4c'], clothF: ['#050509', '#0f0f16', '#1a1a24', '#282836'], white: ['#8c8898', '#c4c0cc', '#f4f2ec', '#ffffff'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], red: ['#4a0c18', '#8a1c2c', '#d83848', '#f87c70'], lac: ['#040406', '#101018', '#24242e', '#5c5c70'],
    blade: ['#b89860', '#ffe8b0', '#fff8e4', '#ffffff'], gold: ['#4e3208', '#a0701c', '#f0c048', '#ffeca8'], boot: ['#040406', '#101018', '#20202c', '#343444'] } });
B5M.head = b5Head2(['.....kk..kkkkkk.........', '...WWWWkkKKKKKKkk.......', '..WRWWRWKKLLKKKKKk......', '..WWeWWeWLLKKKKKKKk.....', '..WRWWWWKKKKKKKKKKk.....', '...WWRWkKKKKKKKKKKKk....'],
  ['....kKKKK', '....kKKKK', '.....kKKk', '.....kKk.', '......k..'], { 0: 'KKKLKKSKKK.', 1: 'KKSKKSSSKK.', 2: 'kSEEESSEEE.', 3: 'sSSiwSSSiw.', 4: 'sSSSSSTSSS.', 5: 'sSSSSSSSSs.', 6: 'aSSSSmmSs..' });
B5M.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, { 0: '.....1sSSs1.....', 1: '...122SSSS221...', 2: '..1223SSSS3221..', 3: '..12334SS43321..' });
rbLook('b5m', 'Hayate', B5M, {
  idle: { ff: 5, fb: -4, lean: 1, tip: 2, rEx: 6, rEy: -24, rHx: 10, rHy: -22, lEx: 2, lEy: -24, lHx: 2, lHy: -19, wa: 166, out: 0 },
  act: { ff: 17, fb: -12, drop: 6, lean: 10, tip: 4, rEx: 12, rEy: -32, rHx: 22, rHy: -35, lEx: -5, lEy: -27, lHx: -10, lHy: -21, wa: -16, out: 1 },
}, Object.assign({ rim: '#fff8e4' }, B5P, { tall: 64 }), (p, R, G, ch) => {
  const a = p.out, hipP = { x: 2 + G.lean * 0.3, y: G.hipY - 2 };
  const sheath = (o, ang) => { const at = b5Ax(o, ang); prPart(); prCap(at(0), at(56), 1.5, 1.1, R.lac); rbFold(at(2, -0.8), at(52, -0.6), R.lac.h); prPart(); prNoRim(); prCap(at(8), at(11), 1.7, 1.7, R.red); b5Tassel(at(10, 1.5), R, 'gold', 4); return at; };
  b5Fair(B5M, p, R, G, ch, { arm: 'cloth', armF: 'clothF', thigh: 'cloth', thighF: 'clothF', shin: 'boot', boot: 'boot',
    hair: [{ x: -3, y: -6, dir: a ? 172 : 128, n: 11, seg: 3.4, droop: a ? 0.1 : 0.7, w0: 3.6, w1: 0.8, wave: 12, ph: 0.8 }],
    back(hc) {
      // the coat on his shoulders: white outside, crimson inside, both sleeves empty and flying
      const s = rbOff(G.sR, -3, -2), d = a ? 172 : 118;
      prPart(); prRibbon(rbCurve(rbOff(s, 1, 2), d + 6, 10, 3.6, a ? 0.12 : 0.6, 9, 1.4), 7, 9, R.red, { phase: 1.4 });
      prPart(); prRibbon(rbCurve(s, d - 8, 10, 3.8, a ? 0.1 : 0.55, 10, 0.3), 8, 10, R.white, { phase: 0.3 });
      prPart(); prRibbon(rbCurve(rbOff(s, -1, 1), d - 26, 8, 3.2, a ? 0.05 : 0.4, 14, 2.2), 3, 3.6, R.white, { phase: 2.2 });
      if (a) sheath(rbOff(G.handL, 2, 0), 170);
    },
    mid() { prPart(); prNoRim(); prCap(rbOff(G.sR, -4, -1), rbOff(G.sR, 3, -1.5), 2.2, 2, R.white); prPart(); prNoRim(); prCap(rbOff(G.sL, -1, -1), rbOff(G.sL, 3, -1), 1.8, 1.6, R.white);
      if (!a) { const at = sheath(hipP, p.wa); prPart(); prCap(at(-2), at(0), 2.3, 2.3, R.gold); prPart(); prCap(at(-16), at(-2), 1.1, 1.2, R.lac); for (let k = 0; k < 4; k++) prDot(at(-5 - k * 3, 0), R.red.l); } },
    held() { if (!a) return; const at = b5Ax(G.hand, p.wa);
      prPart(); prCap(at(-12), at(2), 1.1, 1.2, R.lac); for (let k = 0; k < 3; k++) prDot(at(-3 - k * 3, 0), R.red.l); prPart(); prCap(at(2), at(4), 2.3, 2.3, R.gold);
      prPart(); prNoRim(); prCap(at(4), at(68), 1.3, 0.3, R.blade); rbFold(at(6, -0.7), at(62, -0.3), R.blade.h);
      rbArc(rbOff(G.sR, -4, 6), 60, 76, -152, -8, (r, t) => (t > 0.22 && (1 - t) * 1.4 + r * 0.9 > 0.75 + 0.25 * ((Math.round(t * 60) * 7) % 5) / 5) ? (r > 0.7 ? R.blade.h : r > 0.35 ? R.blade.l : R.blade.m) : 0, 0.8);
      for (let k = 0; k < 7; k++) rbSpeck(at(70 + k * 3, (k % 2 ? 1 : -1) * (1 + k * 0.5)), k % 3 ? R.red.l : R.blade.h, k < 2 ? 1 : 0); } });
});

// ================================================================ N. LIAN OF THE HIGH WIND
// Two buns and two long ribbon-tails of dark green hair. A white and jade top with wide loose sleeves, bare shoulders,
// short trousers, sandals with ribbons up the calf. Her kite is a swallow with tails three times its length.
const B5N = Object.assign({}, B5TALL, { hip: 19, thigh: 9, shin: 9.2,
  pal: Object.assign({}, B5FAIR, { k: '#061814', K: '#14483c', L: '#2c8068', i: '#38d890', R: '#e85040', r: '#7a1c14', G: '#f0c048', c: '#0c3428', C: '#1c6c50', d: '#38a878', D: '#7ce0b0', W: '#f4f2ec', J: '#b8ccc4' }),
  ramps: { hair: ['#061814', '#14483c', '#2c8068', '#58b894'], cloth: ['#0c3428', '#1c6c50', '#38a878', '#7ce0b0'], white: ['#88a098', '#c0d4cc', '#f4f6f0', '#ffffff'], whiteF: ['#688078', '#98aca4', '#c4d0c8', '#e0e8e4'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], red: ['#5a140c', '#a02c20', '#e85040', '#ff9080'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'],
    glow: ['#1c8c5c', '#50e8a0', '#c0ffe0', '#ffffff'], kite: ['#e0e4dc', '#f4f6f0', '#ffffff', '#ffffff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], boot: ['#5a140c', '#a02c20', '#e85040', '#ff9080'] } });
B5N.head = b5Head2(['..kkk....kkkkkk..kkk....', '.kKLKk.kkKKKKKKkkKLKk...', '.kKKKkkKKLLKKKKKkKKKk...', '..kRkkKKLLLKKKKKKkRk....', '...RkKKLLKKKKKKKKKkR....', '..R.kKKKKKKKKKKKKKk.R...'],
  ['....kKKKK', '....kKKKK', '.....kKKk', '.....kKk.', '.....kk..'], { 0: 'KKLKKKKKKKk', 1: 'KSKKSKKSSKk', 2: 'kSEESSSSEE.', 3: 'sSiwSSSSiw.', 6: 'aSSSmwmSs..' });
B5N.torso = b5Torso({ 1: 'J', 2: 'W', 3: 'W', 4: 'W', a: 'r', A: 'R', B: 'G' }, { 0: '.....sSSSSs.....', 1: '....sSSTTSSs....', 2: '...cCdSSSSdCc...', 3: '..cCdDdSSdDdCc..', 4: '.JWWcCdDDdCcWWJ.', 9: '...sSSSSSSSSs...', 12: '...cCdDDDDdCc...', 13: '..cCdDDDDDDdCc..', 14: '..cCdDDDDDDdCc..', 15: '.cCdDDd..dDDdCc.' });
function b5Swallow(c, ang, R, dive) {
  const at = b5Ax(c, ang);
  for (const [s, ph] of [[-4, 0.3], [4, 1.9]]) { prPart(); prRibbon(rbCurve(at(-12, s), ang + 180 + s * 2, 14, 3.8, dive ? 0.03 : 0.25, 14, ph), 1.8, 0.6, R.red, { phase: ph }); }
  prPart(); prPoly([at(18), at(6, -5), at(-4, -20), at(-9, -18), at(-6, -5), at(-14, -3), at(-14, 3), at(-6, 5), at(-9, 18), at(-4, 20), at(6, 5)], R.kite);
  rbFold(at(-12), at(16), R.cloth.m); rbFold(at(2, -4), at(-6, -17), R.cloth.l); rbFold(at(2, 4), at(-6, 17), R.cloth.l); for (const s of [-1, 1]) { prDot(at(-6, s * 18), R.cloth.m); prDot(at(-7, s * 17), R.cloth.m); prDot(at(-5, s * 14), R.cloth.l); }
  prPart(); prNoRim(); prEll(at(9), 2.2, 2.2, R.red); prDot(at(9.6, -0.5), R.gold.h);
  if (dive) { for (let k = 0; k < 12; k++) rbSpeck(at(-18 - k * 5, (k % 3 - 1) * 9), k % 2 ? R.glow.l : R.glow.m); for (let k = 0; k < 6; k++) rbSpeck(at(21 + k * 2, (k % 2 ? 1 : -1) * (2 + k)), R.glow.h, k < 2 ? 1 : 0); }
  return at(2);
}
rbLook('b5n', 'Lian', B5N, {
  idle: { ff: 5, fb: -4, lean: -3, tip: -12, rEx: 7, rEy: -22, rHx: 12, rHy: -25, lEx: 6, lEy: -21, lHx: 10, lHy: -21, kx: -34, ky: -98, ka: -64, dive: 0 },
  act: { ff: 14, fb: -11, drop: 5, lean: -10, tip: -4, rEx: 3, rEy: -27, rHx: -3, rHy: -32, lEx: 4, lEy: -24, lHx: 1, lHy: -27, kx: 62, ky: -38, ka: 26, dive: 1 },
}, Object.assign({ rim: '#c0ffe0' }, B5P, { tall: 60 }), (p, R, G, ch) => {
  const a = p.dive;
  b5Fair(B5N, p, R, G, ch, { arm: 'skin', armF: 'skinF', sleeve: 'white', sleeveF: 'whiteF', thigh: 'skin', thighF: 'skinF', shin: 'skin', shinF: 'skinF', boot: 'boot',
    hair: [{ x: -6, y: -4, dir: a ? 148 : 150, n: 13, seg: 3.4, droop: a ? 0.3 : 0.7, w0: 2.6, w1: 0.8, wave: 16, ph: 0.4 }, { x: 2, y: -6, dir: a ? 160 : 135, n: 12, seg: 3.4, droop: a ? 0.3 : 0.8, w0: 2.2, w1: 0.7, wave: 16, ph: 2 }],
    back(hc) {
      const k = b5Swallow({ x: p.kx, y: p.ky }, p.ka, R, a), h = G.hand, P = [h]; for (let i = 1; i <= 12; i++) { const q = i / 12; P.push({ x: lerp(h.x, k.x, q), y: lerp(h.y, k.y, q) + (a ? 1 : 8) * Math.sin(q * Math.PI) }); }
      for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], R.glow.l);
      const w = { x: -3, y: G.hipY - 3 }; for (const [d, ph] of [[a ? 150 : 185, 0.4], [a ? 165 : 200, 1.8]]) { prPart(); prRibbon(rbCurve(w, d, 9, 3, 0.25, 14, ph), 2, 1, R.red, { phase: ph }); } },
    mid() { for (const L of [G.front, G.back]) for (const q of [0.35, 0.6, 0.85]) { const g = rbMix(L.K, L.F, q); prDot(rbOff(g, -1, 0), R.red.l); prDot(rbOff(g, 0, 0), R.red.l); prDot(rbOff(g, 1, 0), R.red.l); } b5Tassel({ x: 4, y: G.hipY - 3 }, R, 'gold', 4); },
    held() { const m = rbMix(G.hand, G.handL, 0.5); prPart(); prCap(rbOff(m, -1, 3.6), rbOff(m, 1, -3.6), 0.6, 0.6, R.wood); prPart(); prEll(m, 2.4, 2.4, R.wood); prDot(m, R.glow.l); } });
});

// ================================================================ O. COPPELIA AND SIR TIN
// A doll-maker dressed like one of her dolls: gold ringlets, a huge wine-red bow, a black dress with a bell skirt and
// white lace, striped stockings. She does not fight. Her little tin knight does, on four strings of light.
const B5Oo = Object.assign({}, B5TALL, { hip: 19, thigh: 9, shin: 9.2,
  pal: Object.assign({}, B5FAIR, { k: '#7a5410', K: '#e8b840', L: '#fff0a0', i: '#c83868', R: '#a82448', r: '#5c0c24', P: '#e05880', G: '#f0c048', c: '#0a060c', C: '#1c1220', d: '#301e36', D: '#4a3052', W: '#f4f2ec', J: '#c4bcc8' }),
  ramps: { hair: ['#7a5410', '#c89428', '#f0c850', '#fff0a0'], cloth: ['#0a060c', '#1c1220', '#301e36', '#4a3052'], white: ['#8c8494', '#c4bcc8', '#f4f2ec', '#ffffff'], whiteF: ['#6c6474', '#9c94a0', '#c8c4cc', '#e4e0e8'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], red: ['#3c0818', '#5c0c24', '#a82448', '#e05880'], steel: ['#101420', '#343c50', '#6c7890', '#b4c0d8'],
    glow: ['#c89038', '#ffd884', '#fff4d0', '#ffffff'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], boot: ['#040306', '#100c14', '#1e1824', '#302838'] } });
B5Oo.head = b5Head2(['....rRRr....rRRr........', '...rRPPRr..rRPPRr.......', '..rRPPRRRkkRRPPRRr......', '...rRRRkKKLKKRRRr.......', '....rkKKLLLKKKKk........', '....kKKLLKKKKKKKk.......'],
  ['....kKKKK', '....kKKKK', '.....kKKk', '.....kKk.', '.....kk..'], { 0: 'KKLKKKKKKKk', 1: 'KSSKKSKSSKk', 2: 'kSEESSSSEE.', 3: 'sSiwSSSSiw.' });
B5Oo.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, { 0: '.....sSSSSs.....', 1: '...WJWSSSSWJW...', 2: '..1WWJWSSWJWW1..', 3: '..123WJWWJW321..', 4: '.1233RWJJWR3321.', 5: '.12334RWWR43321.', 6: '.123344RR443321.' });
rbLook('b5o', 'Coppelia', B5Oo, {
  idle: { ff: 4, fb: -3, lean: 1, tip: 8, rEx: 8, rEy: -31, rHx: 14, rHy: -36, lEx: 6, lEy: -33, lHx: 10, lHy: -41, px: 26, py: -3, lunge: 0 },
  act: { ff: 9, fb: -7, drop: 2, lean: 8, tip: 10, rEx: 12, rEy: -35, rHx: 22, rHy: -39, lEx: 4, lEy: -37, lHx: 9, lHy: -48, px: 50, py: -1, lunge: 1 },
}, Object.assign({ rim: '#fff4d0' }, B5P, { tall: 60 }), (p, R, G, ch) => {
  const a = p.lunge, bar = (h, an) => { const at = b5Ax(h, an); prPart(); prCap(at(-4), at(4), 0.7, 0.7, R.wood); return [at(-4), at(0), at(4)]; };
  b5Fair(B5Oo, p, R, G, ch, { arm: 'cloth', armF: 'cloth', sleeve: 'white', sleeveF: 'whiteF', thigh: 'white', thighF: 'whiteF', shin: 'white', shinF: 'whiteF', boot: 'boot',
    skirt: { r: 'cloth', len: 10, flare: 8, trim: 'white' },
    // the ringlets: thick curls, each a chain of round beads
    back(hc) { for (const [x, d, n] of [[-6, a ? 150 : 108, 8], [-3, a ? 165 : 98, 9], [1, a ? 176 : 92, 7]]) { const P = rbCurve(rbOff(hc, x, 2), d, n, 3.1, a ? 0.3 : 0.9, 26, x); prPart(); prChain(P, P.map((q, i) => (i % 2 ? 2.7 : 1.9) * (1 - i / n * 0.35)), R.hair); }
      const w = { x: -4 + G.lean * 0.4, y: G.hipY - 4 }; b5Bow(w, R, 'red', 1.5); },
    mid() { for (const L of [G.front, G.back]) for (const q of [0.2, 0.5, 0.8]) { const g = rbMix(L.K, L.F, q); prPart(); prNoRim(); prCap(rbOff(g, -1.5, 0), rbOff(g, 1.5, 0), 0.6, 0.6, R.red); } },
    front() { const A = bar(G.hand, 10), B = bar(G.handL, -15), T = b5Puppet({ x: p.px, y: p.py }, R, a);
      [[A[2], T[1]], [A[0], T[2]], [B[2], T[0]], [B[0], T[3]]].forEach(([q, b]) => prLine(q, b, R.glow.l)); for (const q of A.concat(B)) prDot(q, R.glow.h); } });
});
