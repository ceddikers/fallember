'use strict';
// Five more boss looks (2026-12-19), after reading up on what makes a boss design land: one feature pushed far past
// normal size so the outline alone names the fighter, and a personality the rule comes out of. Uses boss5-concept.js.
//   b5f  One-Cut (basket hat, a sword longer than he is)     b5g  the Magpie (feather cloak, thief)     b5h  the Anchor
//   b5i  the Puppeteer and his knight                        b5j  the Gleaner (a scythe like a moon)

const b5Ax = (o, ang) => (k, s = 0) => { const a = ang * D2R; return { x: o.x + Math.cos(a) * k - Math.sin(a) * s, y: o.y + Math.sin(a) * k + Math.cos(a) * s }; };

// ================================================================ F. ONE-CUT
// A swordsman with a woven basket over his whole head and a sword half again his height. He draws it once.
// One glow: the blade's cold white. One accent: the red cord on the scabbard.
const B5Fh = { hip: 18, sh: 12, thigh: 8, shin: 8.6, headUp: 30,
  pal: Object.assign({}, B5SKIN, { y: '#3a2a10', Y: '#8a6c2c', Z: '#c8a858', c: '#08080e', C: '#16161f', d: '#262634', D: '#3a3a4c', R: '#c83040', r: '#6a1420', G: '#dca83c' }),
  ramps: { cloth: ['#08080e', '#16161f', '#262634', '#3a3a4c'], clothF: ['#050509', '#0f0f16', '#1a1a24', '#282836'], skin: ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], straw: ['#3a2a10', '#8a6c2c', '#c8a858', '#ecd890'],
    lac: ['#040406', '#101018', '#24242e', '#5c5c70'], blade: ['#7c8cac', '#c8d8f0', '#f0f6ff', '#ffffff'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'] } };
B5Fh.head = rbPad(['', '', '',
  '.........yyyyyyyy.......', '........yYZYZYZYZy......', '........yZYZYZYZYy......', '.......yYZYZYZYZYZy.....', '.......yZYZYZYZYZYy.....', '......yYZYZYZYZYZYZy....', '......yZYZYZYZYZYZYy....',
  '......yYZYZYeeeeeeZy....', '.....yYZYZYZeYeYeYeYy...', '.....yZYZYZYeeeeeeeZy...', '.....yYZYZYZYZYZYZYZy...', '....yYZYZYZYZYZYZYZYZy..', '....yyyyyyyyyyyyyyyyyy..', '..........sSSSs.........', '...........sSs..........', ''], 24);
B5Fh.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, { 1: '...1223SS3221...', 2: '..12234SS43221..' });
rbLook('b5f', 'One-Cut', B5Fh, {
  idle: { ff: 5, fb: -4, lean: 2, tip: 4, rEx: 6, rEy: -22, rHx: 9, rHy: -19, lEx: 2, lEy: -22, lHx: 1, lHy: -17, wa: 168, out: 0 },
  act: { ff: 15, fb: -11, drop: 5, lean: 9, tip: 4, rEx: 12, rEy: -29, rHx: 21, rHy: -32, lEx: -5, lEy: -24, lHx: -9, lHy: -18, wa: -16, out: 1 },
}, Object.assign({ rim: '#f0f6ff' }, B5O), (p, R, G, ch) => {
  const hipP = { x: 2 + G.lean * 0.3, y: G.hipY - 2 };
  const sheath = (o, ang) => { const at = b5Ax(o, ang); prPart(); prCap(at(0), at(54), 1.5, 1.1, R.lac); rbFold(at(2, -0.8), at(50, -0.6), R.lac.h); prPart(); prNoRim(); prCap(at(8), at(11), 1.7, 1.7, R.red); prPart(); prRibbon(rbCurve(at(10, 1.5), 100, 5, 2.2, 0.4, 14, 0.5), 1, 0.6, R.red, { phase: 0.5 }); return at; };
  b5Body(B5Fh, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'straw', skirt: 'cloth', sleeve: 1,
    back() { if (p.out) sheath(rbOff(G.handL, 2, 0), 172); },
    mid() { if (!p.out) { const at = sheath(hipP, p.wa); prPart(); prCap(at(-2), at(0), 2.3, 2.3, R.gold); prPart(); prCap(at(-16), at(-2), 1.1, 1.2, R.lac); for (let k = 0; k < 4; k++) prDot(at(-5 - k * 3, 0), R.red.l); } },
    held() { if (!p.out) return; const at = b5Ax(G.hand, p.wa);
      prPart(); prCap(at(-12), at(2), 1.1, 1.2, R.lac); for (let k = 0; k < 3; k++) prDot(at(-3 - k * 3, 0), R.red.l); prPart(); prCap(at(2), at(4), 2.3, 2.3, R.gold);
      prPart(); prNoRim(); prCap(at(4), at(66), 1.3, 0.3, R.blade); rbFold(at(6, -0.7), at(60, -0.3), R.blade.h);
      // the cut it has just made: a wide thin arc
      rbArc(rbOff(G.sR, -4, 6), 58, 72, -150, -8, (r, a) => (a > 0.25 && (1 - a) * 1.4 + r * 0.9 > 0.75 + 0.25 * ((Math.round(a * 60) * 7) % 5) / 5) ? (r > 0.7 ? R.blade.h : r > 0.35 ? R.blade.l : R.blade.m) : 0, 0.8); } });
});

// ================================================================ G. THE MAGPIE
// A thief in a cloak of black and white feathers, lined with everything she has taken. She takes from the party too.
// One glow: the blue-green shine on her feathers. One accent: stolen gold.
const B5G = { hip: 17, sh: 11.6, thigh: 7.8, shin: 8.2, headUp: 29,
  pal: Object.assign({}, B5PALE, { k: '#05060c', K: '#141826', W: '#f4f2ec', i: '#4ce0d0', c: '#05060c', C: '#101420', d: '#1c2236', D: '#2c3650', G: '#dca83c', g: '#946418', V: '#4ce0d0', v: '#1c7c84' }),
  ramps: { cloth: ['#05060c', '#101420', '#1c2236', '#2c3650'], clothF: ['#030408', '#0a0d16', '#131826', '#1e263a'], skin: ['#6a4a48', '#c8a090', '#f0d4c0', '#fff0e4'], feather: ['#030408', '#0c1020', '#1a2c48', '#2c6c84'],
    white: ['#8c8c9c', '#c8c8d4', '#f4f2ec', '#ffffff'], glow: ['#1c7c84', '#4ce0d0', '#c0fff4', '#ffffff'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], boot: ['#030408', '#0c0e16', '#1a1e2a', '#2c3242'] } };
B5G.head = b5Head(['......kkkkkk............', '....kkKKKWWKkk..........', '...kKKKKWWKKKKk.........', '..kKKKKWWKKKKKKKk.......', '..kKKKWKKKKKKKKKKk......', '.kKKKKKKKKKKKKKKKk......'],
  ['.kKKKKKKK', '..kKKKKKk', '..kKKKKk.', '...kKKk..', '...kKk...', '....k....'], { 2: 'eeeeeeeeee', 3: 'eeieeeeeie', 5: 'sSSSSeewS.' });
B5G.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'g', A: 'G', B: 'W' }, { 1: '...12WWSSWW21...', 2: '..122WWSSWW221..', 3: '..1233WWWW3321..' });
// a wing of the cloak hung from an arm: shoulder to hand along the top, long feathers down from it
function b5Wing(s, h, R, len, lined) {
  const P = [s, h], n = 6; for (let i = 0; i <= n; i++) { const k = 1 - i / n, t = rbMix(s, h, k), L = len * (0.55 + 0.45 * Math.sin((0.25 + k * 0.75) * Math.PI)); P.push({ x: t.x - 1.5, y: t.y + L }); if (i < n) { const t2 = rbMix(s, h, k - 0.5 / n); P.push({ x: t2.x - 1, y: t2.y + L * 0.72 }); } }
  prPart(); prPoly(P, R.feather);
  for (let i = 0; i <= n; i++) { const k = i / n, t = rbMix(s, h, k), L = len * (0.55 + 0.45 * Math.sin((0.25 + k * 0.75) * Math.PI)); rbFold(rbOff(t, 0, 2), { x: t.x - 1.5, y: t.y + L - 1 }, i % 2 ? R.feather.h : R.feather.l); prDot({ x: t.x - 1.5, y: t.y + L - 1 }, R.white.l); prDot({ x: t.x - 1.5, y: t.y + L - 2 }, R.white.l); }
  if (lined) for (let i = 0; i < 5; i++) { const t = rbMix(s, h, 0.15 + i * 0.18); prDot(rbOff(t, 0.5, 5 + (i % 2) * 3), R.gold.l); prDot(rbOff(t, 0.5, 6 + (i % 2) * 3), R.gold.h); prDot(rbOff(t, 0.5, 8 + (i % 2) * 3), R.white.l); }
}
rbLook('b5g', 'The Magpie', B5G, {
  idle: { ff: 5, fb: -3, lean: -1, tip: -4, rEx: 7, rEy: -22, rHx: 10, rHy: -27, lEx: -3, lEy: -22, lHx: -6, lHy: -15, wa: -75, open: 0 },
  act: { ff: 13, fb: -9, drop: 4, lean: 6, tip: 4, rEx: 12, rEy: -35, rHx: 22, rHy: -41, lEx: -11, lEy: -34, lHx: -20, lHy: -43, wa: -30, open: 1 },
}, Object.assign({ rim: '#c0fff4' }, B5O), (p, R, G, ch) => {
  const knife = (h, ang) => { const at = b5Ax(h, ang); prPart(); prCap(at(-3), at(1), 0.9, 0.9, R.boot); prPart(); prNoRim(); prCap(at(1), at(10), 1.1, 0.2, R.gold); prDot(at(10.5), R.gold.h); };
  b5Body(B5G, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'boot',
    back() { if (p.open) b5Wing(rbOff(G.sL, -2, -1), G.handL, R, 30, true); else { const s = rbOff(G.sR, -3, -2); prPart(); prPoly([s, rbOff(s, 7, 1), { x: 5, y: -5 }, { x: 1, y: -9 }, { x: -3, y: -3 }, { x: -7, y: -8 }, { x: -11, y: -2 }, { x: -14, y: -10 }, { x: -12, y: -24 }], R.feather); for (const x of [-11, -3, 5]) { prDot({ x, y: -3 }, R.white.l); prDot({ x, y: -4 }, R.white.l); } rbFold(rbOff(s, -3, 4), { x: -9, y: -8 }, R.feather.h); rbFold(rbOff(s, 0, 5), { x: -2, y: -8 }, R.feather.l); } },
    heldL() { if (p.open) knife(G.handL, -150); },
    mid() { const s = rbOff(G.sR, -2, 0); prPart(); prNoRim(); prEll(s, 3.4, 2.6, R.white); prPart(); prNoRim(); prEll(rbOff(G.sL, 1, 0), 2.6, 2.2, R.white); },
    held() { if (p.open) b5Wing(rbOff(G.sR, 1, -1), G.hand, R, 26, true); knife(G.hand, p.wa); if (p.open) for (let k = 0; k < 9; k++) rbSpeck({ x: G.hand.x + 12 + k * 4, y: G.hand.y - 4 - k * 1.6 + (k % 2) * 3 }, k % 3 ? R.glow.m : R.glow.h, k % 4 ? 0 : 1); else { rbSpeck(rbOff(G.hand, 2, -12), R.gold.h, 1); rbSpeck(rbOff(G.hand, 4, -17), R.gold.l); } } });
});

// ================================================================ H. THE ANCHOR
// A ship's mate with no ship, and the anchor she kept: iron, taller than she is, on a length of chain.
// One glow: the sea-green on its flukes. One accent: her red headscarf.
const B5H = { hip: 17, sh: 12.4, thigh: 7.6, shin: 8, headUp: 29,
  pal: Object.assign({}, B5SKIN, { R: '#c83040', r: '#6a1420', P: '#f07068', b: '#2c180c', B: '#6a4020', i: '#2a5c8c', c: '#0c1018', C: '#1c2634', d: '#30405a', D: '#4a5e7c', W: '#e8e0d0', J: '#a8a090', G: '#dca83c', g: '#946418' }),
  ramps: { cloth: ['#0c1018', '#1c2634', '#30405a', '#4a5e7c'], clothF: ['#080b10', '#141b26', '#222e40', '#34445a'], skin: ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], skinF: ['#42261a', '#845c44', '#a88466', '#c4a080'],
    iron: ['#08090c', '#20242c', '#404854', '#707c8c'], glow: ['#1c8c6c', '#58e8b4', '#c4ffe8', '#ffffff'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], boot: ['#0c0a0a', '#1c1818', '#302a28', '#4a4240'], rope: ['#4e3a14', '#8a6c2c', '#c8a858', '#ecd890'] } };
B5H.head = b5Head(['', '.........RRRRRRR........', '.......RRRPRRRRRR.......', '......RRPPRRRRRRRR......', '..rR.rRRRRRRRRRRRRR.....', '.rRRrRRRRRRRRRRRRRR.....'],
  ['..rr.bBBB', '.....bBBb', '....bBBb.', '...bBBb..', '..bBBb...', '..bBb....', '...b.....'], { 5: 'sSSewwweS.', 6: 'aSSSeeSa..' });
B5H.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'g', A: 'G', B: 'W' }, { 1: '...1W2SSSS2W1...', 2: '..1WJWJSSJWJW1..', 3: '..12WJWJJWJW21..', 4: '.123WJWJWJWJ321.', 5: '.1234WJWJWJ4321.' });
function b5Anchor(o, ang, R) {
  const at = b5Ax(o, ang);
  for (const s of [-1, 1]) { prPart(); prCap(at(46), at(44, s * 9), 2.6, 2.3, R.iron); prPart(); prCap(at(44, s * 9), at(36, s * 16), 2.3, 2, R.iron); prPart(); prPoly([at(37, s * 19), at(27, s * 16.5), at(34, s * 11.5)], R.iron); prPart(); prNoRim(); prCap(at(33, s * 15.6), at(29, s * 15.8), 1.1, 0.6, R.glow); prDot(at(27.6, s * 16.2), R.glow.h); }
  prPart(); prCap(at(4), at(46), 2, 2.6, R.iron); rbFold(at(6, -0.9), at(44, -1.2), R.iron.h);
  prPart(); prCap(at(8, -11), at(8, 11), 1.5, 1.5, R.iron); prPart(); prEll(at(8, -11.5), 2, 2, R.iron); prPart(); prEll(at(8, 11.5), 2, 2, R.iron);
  prPart(); prEll(at(0), 3.6, 3.6, R.iron); prPart(); prNoRim(); prEll(at(0), 1.5, 1.5, { d: 0, m: 0, l: 0, h: 0 });
  return at;
}
rbLook('b5h', 'The Anchor', B5H, {
  idle: { ff: 9, fb: -7, lean: -3, tip: -4, rEx: 4, rEy: -27, rHx: 2, rHy: -34, lEx: 8, lEy: -22, lHx: 12, lHy: -18, wa: -128, down: 0 },
  act: { ff: 14, fb: -9, drop: 5, lean: 10, tip: 10, rEx: 12, rEy: -26, rHx: 19, rHy: -29, lEx: 9, lEy: -30, lHx: 16, lHy: -36, wa: 84, down: 1 },
}, Object.assign({ rim: '#c4ffe8' }, B5O), (p, R, G, ch) => {
  const chain = P => { for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) / 2.4)); for (let k = 0; k < n; k++) { const q = rbMix(P[i - 1], P[i], k / n); prPart(); prEll(q, 1.1, 1.1, R.iron); } } };
  const o = p.down ? { x: G.hand.x + 5, y: -52 } : b5Ax(G.hand, p.wa)(-15), body = { arm: 'skin', armF: 'skinF', leg: 'cloth', legF: 'clothF', boot: 'boot', thick: 1.18 };
  if (p.down) { body.front = () => { const at = b5Anchor(o, 88, R); chain([at(0), { x: G.hand.x - 4, y: G.hand.y - 6 }, { x: G.sR.x - 2, y: G.sR.y + 5 }, { x: -8, y: G.hipY + 4 }, { x: -14, y: -3 }]);
    for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, d = 6 + k * 2.4; rbSpeck({ x: at(48).x + s * d, y: -2 - ((k * 5) % 9) }, k % 3 ? R.iron.l : R.glow.m, k < 4 ? 1 : 0); } for (let k = 0; k < 6; k++) rbSpeck({ x: at(48).x - 22 + k * 9, y: -1 }, R.glow.l); }; }
  else { body.back = () => { const at = b5Anchor(o, p.wa, R); chain([at(0), { x: G.hand.x + 4, y: G.hand.y + 6 }, { x: G.handL.x, y: G.handL.y + 1 }, { x: G.handL.x - 2, y: -8 }, { x: G.handL.x + 4, y: -2 }]); }; }
  b5Body(B5H, p, R, G, ch, body);
});

// ================================================================ I. THE PUPPETEER
// A tall thin showman in a white half-mask, and the little iron knight he works on strings. The knight does the fighting.
// One glow: the strings. One accent: his red ruff and the knight's plume.
const B5I = { hip: 22, sh: 12, thigh: 10, shin: 10.6, headUp: 30,
  pal: Object.assign({}, B5PALE, { k: '#06050a', K: '#1a1622', L: '#3c3650', W: '#f4f2ec', J: '#b8b4c4', R: '#c83040', r: '#6a1420', c: '#0a060c', C: '#1c1220', d: '#301e36', D: '#4a3052', G: '#dca83c', g: '#946418' }),
  ramps: { cloth: ['#0a060c', '#1c1220', '#301e36', '#4a3052'], clothF: ['#07040a', '#140d18', '#221628', '#34223c'], skin: ['#6a4a48', '#c8a090', '#f0d4c0', '#fff0e4'], white: ['#8c8c9c', '#c8c8d4', '#f4f2ec', '#ffffff'],
    steel: ['#101420', '#343c50', '#6c7890', '#b4c0d8'], glow: ['#c89038', '#ffd884', '#fff4d0', '#ffffff'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], boot: ['#040306', '#100c14', '#1e1824', '#302838'] } };
B5I.head = b5Head(['', '..........kkkkkk........', '........kkKKKKKKk.......', '.......kKKKLLKKKKk......', '.......kKKLKKKKKKKk.....', '......kKKKKKKKKKKKk.....'],
  ['......kKK', '......kKk', '......kKk', '.......k.'], { 0: 'KWWWWWWWk.', 1: 'WWWWWWWWWW', 2: 'WWeeWWWWee', 3: 'JWeeWWJWee', 4: 'sJWWWWJWWs', 5: 'sSSSRRRSs.' });
B5I.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'g', A: 'G', B: 'W' }, { 0: '...RRPRRRRPRR...', 1: '..RPRRPRRPRRPR..', 2: '..1RRPRRRRPRR1..' });
function b5Puppet(f, R, lunge) {
  const hip = { x: f.x, y: f.y - 8 }, sh = { x: f.x + (lunge ? 4 : 1), y: f.y - 15 }, hd = { x: sh.x + (lunge ? 2.5 : 0.5), y: sh.y - 4.5 }, hand = lunge ? { x: sh.x + 8, y: sh.y + 1 } : { x: sh.x + 4, y: sh.y + 6 }, k1 = { x: f.x + (lunge ? 5 : 2), y: f.y - 4 }, k2 = { x: f.x - (lunge ? 5 : 2), y: f.y - 3 };
  prPart(); prCap(hip, k2, 1.6, 1.3, R.steel); prPart(); prCap(k2, { x: k2.x - (lunge ? 3 : 0), y: f.y }, 1.3, 1.1, R.steel);
  prPart(); prCap(hip, k1, 1.6, 1.3, R.steel); prPart(); prCap(k1, { x: k1.x + (lunge ? 2 : 0.5), y: f.y }, 1.3, 1.1, R.steel);
  prPart(); prCap(hip, sh, 2.6, 3.1, R.steel); prPart(); prNoRim(); prCap(rbOff(hip, -2, -1), rbOff(hip, 2, -1), 0.8, 0.8, R.red);
  prPart(); prCap(sh, hand, 1.4, 1.2, R.steel);
  const at = b5Ax(hand, lunge ? -6 : -62); prPart(); prCap(at(-1.5), at(1), 1.3, 1.3, R.wood); prPart(); prNoRim(); prCap(at(1), at(lunge ? 17 : 13), 1, 0.2, R.steel); prDot(at(lunge ? 17 : 13), R.steel.h);
  prPart(); prEll(hd, 3.2, 3.3, R.steel); prDot(rbOff(hd, 1, 0), 0xff000000 >>> 0); prDot(rbOff(hd, 2, 0), 0xff000000 >>> 0); prPart(); prRibbon(rbCurve(rbOff(hd, -1, -3), 215, 5, 1.8, 0.2, 14, 1), 1.6, 0.6, R.red, { phase: 1 });
  if (lunge) for (let k = 0; k < 8; k++) rbSpeck(at(19 + k * 3, (k % 2 ? 1 : -1) * (1 + k * 0.4)), k % 3 ? R.glow.m : R.glow.h, k < 2 ? 1 : 0);
  return [hd, hand, k1, hip];
}
rbLook('b5i', 'The Puppeteer', B5I, {
  idle: { ff: 4, fb: -3, lean: 2, tip: 10, rEx: 8, rEy: -33, rHx: 15, rHy: -38, lEx: 6, lEy: -36, lHx: 10, lHy: -44, px: 27, py: -3, lunge: 0 },
  act: { ff: 9, fb: -7, drop: 2, lean: 9, tip: 12, rEx: 12, rEy: -38, rHx: 22, rHy: -42, lEx: 4, lEy: -40, lHx: 9, lHy: -51, px: 48, py: -1, lunge: 1 },
}, Object.assign({ rim: '#fff4d0' }, B5O, { tall: 70, face: { x: 2, y: -44 } }), (p, R, G, ch) => {
  const bar = (h, a) => { const at = b5Ax(h, a); prPart(); prCap(at(-4), at(4), 0.7, 0.7, R.wood); return [at(-4), at(0), at(4)]; };
  b5Body(B5I, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'white', handF: 'white', leg: 'cloth', legF: 'clothF', boot: 'boot', thick: 0.82,
    back() { const n = { x: G.sR.x - 3, y: G.sR.y + 2 }; prPart(); prPoly([n, rbOff(n, 6, 0), { x: 1, y: G.hipY + 9 }, { x: -6, y: G.hipY + 17 }, { x: -9, y: G.hipY + 6 }, { x: -13, y: G.hipY + 15 }, { x: -11, y: G.hipY - 4 }], R.cloth); },
    front() { const A = bar(G.hand, 10), B = bar(G.handL, -15), T = b5Puppet({ x: p.px, y: p.py }, R, p.lunge);
      [[A[2], T[1]], [A[0], T[2]], [B[2], T[0]], [B[0], T[3]]].forEach(([a, b]) => prLine(a, b, R.glow.l)); for (const q of A.concat(B)) prDot(q, R.glow.h); } });
});

// ================================================================ J. THE GLEANER
// A farm girl in a red headscarf with a scythe whose blade is as long as she is tall. She cuts whatever has grown.
// One glow: the blade, cold as a new moon. One accent: the headscarf.
const B5J = { hip: 17, sh: 11.4, thigh: 7.6, shin: 8, headUp: 29,
  pal: Object.assign({}, B5PALE, { R: '#c83040', r: '#6a1420', P: '#f07068', h: '#7a5818', H: '#e0b850', i: '#5c7cb8', c: '#0c0c12', C: '#1e1e2a', d: '#323244', D: '#4c4c64', W: '#e8e0d0', J: '#a8a090', G: '#c8a858', g: '#8a6c2c' }),
  ramps: { cloth: ['#0c0c12', '#1e1e2a', '#323244', '#4c4c64'], clothF: ['#08080c', '#15151e', '#232330', '#363648'], skin: ['#6a4a48', '#c8a090', '#f0d4c0', '#fff0e4'], apron: ['#6a6458', '#a8a090', '#e8e0d0', '#ffffff'],
    wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], blade: ['#6c84b8', '#b8d0f8', '#ecf4ff', '#ffffff'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], hair: ['#4e3a14', '#7a5818', '#e0b850', '#f8e49c'], boot: ['#0c0a0a', '#1c1818', '#302a28', '#4a4240'] } };
B5J.head = b5Head(['', '........RRRRRRRR........', '......RRRPPRRRRRR.......', '.....RRPPRRRRRRRRR......', '....rRRRRRRRRRRRRRR.....', '....rRRRRRRhHHHHHHR.....'],
  ['...hHrRRh', '...hHHhh.', '...hHHh..', '..hHHh...', '..hHh....', '.hHHh....', '.hHh.....', '..h......'], { 0: 'HHSSSSSSH.' });
B5J.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'g', A: 'G', B: 'W' }, { 4: '.1233WWWWWW3321.', 5: '.1233WJWWJW3321.', 6: '.1233WWWWWW3321.', 7: '..123WWJJWW321..', 8: '..123WWWWWW321..', 9: '..123WJWWJW321..' });
function b5Scythe(h, ang, R, side) {
  const at = b5Ax(h, ang); prPart(); prCap(at(-22), at(38), 0.9, 1, R.wood); prPart(); prCap(at(-6, side * 2), at(-6, side * 5), 0.8, 0.8, R.wood); prPart(); prNoRim(); prCap(at(35), at(39), 1.5, 1.5, R.boot);
  const P = [], W = []; for (let i = 0; i <= 12; i++) { const k = i / 12; P.push(at(38 - 16 * k * k, side * (2 + 44 * k))); W.push(0.3 + 3 * Math.sin(Math.min(1, k * 1.6 + 0.12) * Math.PI * 0.62) * (1 - k * 0.55)); }
  prPart(); prChain(P, W, R.blade); for (let i = 1; i < 11; i++) prDot(rbOff(P[i], 0, 0), R.blade.h);
  return { at, tip: P[12], P };
}
rbLook('b5j', 'The Gleaner', B5J, {
  idle: { ff: 5, fb: -3, lean: -1, tip: -4, rEx: 6, rEy: -23, rHx: 8, rHy: -27, lEx: 5, lEy: -21, lHx: 7, lHy: -16, wa: -97, sweep: 0 },
  act: { ff: 14, fb: -10, drop: 5, lean: 10, tip: 6, rEx: 11, rEy: -22, rHx: 18, rHy: -17, lEx: 2, lEy: -22, lHx: 3, lHy: -15, wa: 14, sweep: 1 },
}, Object.assign({ rim: '#ecf4ff' }, B5O), (p, R, G, ch) => {
  b5Body(B5J, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'boot', skirt: 'cloth',
    back() { const n = { x: G.headX + 3, y: G.headY + 13 }; prPart(); prChain(rbCurve(n, p.sweep ? 165 : 112, 7, 3, p.sweep ? 0.2 : 0.8, 10, 0.4), [1.8, 1.9, 1.8, 1.7, 1.5, 1.3, 1.6], R.hair); },
    held() { const S = b5Scythe(G.hand, p.wa, R, p.sweep ? -1 : 1);
      if (p.sweep) { const c = rbOff(G.sR, -2, 8); rbArc(c, 46, 66, -64, 4, (r, a) => ((1 - a) * 1.3 + r > 1.0 + 0.3 * ((Math.round(a * 50) * 3) % 4) / 4) ? (r > 0.75 ? R.blade.h : r > 0.4 ? R.blade.l : R.blade.m) : 0, 0.7); for (let k = 0; k < 7; k++) rbSpeck({ x: S.tip.x + 4 + k * 3, y: S.tip.y - 2 + (k % 3) * 2 }, R.blade.l, k < 2 ? 1 : 0); }
      else for (let k = 0; k < 5; k++) rbSpeck(rbOff(S.tip, -2 + (k % 2) * 4, 4 + k * 4), k % 2 ? R.blade.m : R.blade.l); } });
});
