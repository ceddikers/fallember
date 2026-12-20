'use strict';
// Five boss looks to pick from (2026-12-19, after the Storm Drummer). Not loaded by the game: tools/roadboss.html.
// Each is a person about the party's size, head and torso in pixel letters, the rest in code. k = rest pose, k + 's' = action.
//   b5a  the Night Angler     b5b  Lady Rain     b5c  Fuse, the firework maker     b5d  the Glass Champion     b5e  the Kite Master

const B5F = ['..SSSSSSS.', '.SSSSSSSSS', 'sSeeSSSSee', 'sSiSSTSSiS', 'sSSSSSTSSs', 'sSSSeeeSs.', 'aSSSSSSa..', '.asSSSa...', '..sSSs....', '...ss.....'];
// a head: the rows above the face, then for each face row what is left of it (9 wide); face rows can be swapped by index
const b5Head = (top, left, swap = {}) => rbPad(['', '', ''].concat(top, B5F.map((f, i) => ((left[i] || '') + '.........').slice(0, 9) + (swap[i] || f))), 24);
// a torso from one clothed shape: 1-4 cloth dark to light, a A B the belt, s S skin at the neck
const B5T = ['.....1sSSs1.....', '...1223SS3221...', '..122334433221..', '..123344443321..', '.12334444443321.', '.12334444443321.', '.12334444443321.', '..123344443321..', '..123344443321..', '..123344443321..', '..aAAAAAAAAAAa..', '..aABAAAAAABAa..', '...12333333321..', '..123344443321..', '..123344443321..', '.1233443.344321.'];
const b5Torso = (m, edit = {}) => B5T.map((r, i) => (edit[i] || r).replace(/[1234aAB]/g, c => m[c] || c));
const B5SKIN = { a: '#5a3424', s: '#b07c5c', S: '#e0b088', T: '#f4cca8', e: '#0a0608', w: '#f4f2ec' }, B5PALE = { a: '#6a4a48', s: '#c8a090', S: '#f0d4c0', T: '#fff0e4', e: '#0a0608', w: '#f4f2ec' };
const b5At = (a, ang, L) => ({ x: a.x + Math.cos(ang * D2R) * L, y: a.y + Math.sin(ang * D2R) * L });
// the plain body all five share: legs, an optional long skirt, torso, head, arms. o: back(), heldL(), held(), front(), leg, legF, boot, arm, armF, skirt, sleeve, thick
function b5Body(C, p, R, G, ch, o) {
  const t = o.thick || 1;
  if (o.back) o.back();
  if (o.heldL) o.heldL();
  castArm(G.sL, G.elL, G.handL, R[o.armF], R[o.handF || o.armF], 1.9 * t);
  if (o.sleeve) { prPart(); prCap(G.elL, G.handL, 2.4, 3.2, R[o.armF]); }
  for (const [L, W] of [[G.back, R[o.legF]], [G.front, R[o.leg]]]) { prPart(); prCap(L.H, L.K, 2.7 * t, 2.4 * t, W); prPart(); prCap(L.K, L.F, 2.3 * t, 1.8 * t, W); prPart(); prCap(rbOff(L.F, -0.6, 0), rbOff(L.F, 2.8, 0.3), 1.4 * t, 1.1, R[o.boot]); }
  if (o.skirt) { const h = { x: G.front.H.x * 0.5 + G.back.H.x * 0.5, y: G.hipY }; prPart(); prPoly([rbOff(h, -4.4, -1), rbOff(h, 4.4, -1), { x: G.front.F.x + 3.5, y: -2.5 }, { x: G.back.F.x - 3.5, y: -2.5 }], R[o.skirt]); rbFold(rbOff(h, 0.5, 2), { x: (G.front.F.x + G.back.F.x) / 2 + 1, y: -3 }, R[o.skirt].d); rbFold(rbOff(h, -2.5, 3), { x: G.back.F.x - 1, y: -3 }, R[o.skirt].d); }
  castTorso(C, G, C.torso, ch);
  if (o.mid) o.mid();
  prPart(); prArtRot(C.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  if (o.held) o.held();
  castArm(G.sR, G.elR, G.hand, R[o.arm], R[o.hand || o.arm], 2.1 * t);
  if (o.sleeve) { prPart(); prCap(G.elR, G.hand, 2.5, 3.5, R[o.arm]); prPart(); prNoRim(); prEll(rbOff(G.hand, 1, 0), 1.3, 1.3, R.skin); }
  if (o.front) o.front();
}
const B5O = { tall: 58, hitY: 24, face: { x: 1, y: -34 } };

// ================================================================ A. THE NIGHT ANGLER
// An old man who fishes the road at night. A wide straw hat, a white beard, a rod twice his height with a lit float on
// the line. One glow: the float's pale blue-green. One accent: the red cord on his hat and rod.
const B5A = { hip: 17, sh: 11.6, thigh: 7.6, shin: 8, headUp: 29,
  pal: Object.assign({}, B5SKIN, { y: '#4e3a14', Y: '#a88838', Z: '#dcc070', J: '#b8b8c4', W: '#f4f2ec', i: '#18242c', c: '#0a1018', C: '#182430', d: '#263848', D: '#3a5064', R: '#b83038', r: '#6a1420', g: '#946418' }),
  ramps: { cloth: ['#0a1018', '#182430', '#263848', '#3a5064'], clothF: ['#070b10', '#101a22', '#1c2a36', '#2a3c4c'], skin: ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], straw: ['#4e3a14', '#a88838', '#dcc070', '#f4e4a0'],
    wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], glow: ['#2a8c84', '#6ae8d0', '#c8fff0', '#ffffff'], red: ['#3a0810', '#6a1420', '#b83038', '#e86454'] } };
B5A.head = rbPad(['', '', '',
  '.............yY.........', '...........yYYZY........', '.........yYYYZZYY.......', '.......yYYYRRRRYYYy.....', '.....yYYYYYZZZZYYYYYy...', '...yYYYYYYZZZZZZYYYYYYy.', '..yyyyyyyyyyyyyyyyyyyyyy',
  '.........sSSSSSSSSS.....', '.......J.sSeeSSSSee.....', '......JW.sSSSSSTSSS.....', '.........sJWWSSTWWJ.....', '.........JWWWWWWWWJ.....', '..........JWWWWWWJ......', '..........JWWWWWJ.......', '...........JWWWJ........', '............JWJ.........'], 24);
B5A.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'g' }, { 0: '.....1JWWJ1.....', 1: '...122JWWJ221...', 2: '..1223JWWJ3221..', 3: '..12334WW43321..' });
rbLook('b5a', 'The Night Angler', B5A, {
  idle: { ff: 6, fb: -4, lean: 2, tip: 6, rEx: 5, rEy: -22, rHx: 10, rHy: -24, lEx: 7, lEy: -21, lHx: 11, lHy: -19, wa: -62, cast: 0 },
  act: { ff: 11, fb: -8, drop: 3, lean: 6, tip: 4, rEx: 8, rEy: -30, rHx: 15, rHy: -33, lEx: 9, lEy: -25, lHx: 14, lHy: -27, wa: -18, cast: 1 },
}, Object.assign({ rim: '#c8fff0' }, B5O), (p, R, G, ch) => {
  let tip, hook;
  b5Body(B5A, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'straw', skirt: 'cloth', sleeve: 1,
    back() { const b = { x: -7 + G.lean * 0.5, y: G.sR.y + 7 }; prPart(); prEll(b, 4.2, 5.2, R.straw); rbFold(rbOff(b, -3, -1), rbOff(b, 3, -1), R.straw.d); rbFold(rbOff(b, -3, 2), rbOff(b, 3, 2), R.straw.d); },
    held() {
      const h = G.hand, butt = b5At(h, p.wa + 180, 7), mid = b5At(h, p.wa, 26); tip = b5At(mid, p.wa - (p.cast ? 22 : 8), 26);
      prPart(); prCap(butt, mid, 0.9, 0.7, R.wood); prPart(); prCap(mid, tip, 0.7, 0.4, R.wood); prPart(); prNoRim(); prCap(b5At(h, p.wa, 3), b5At(h, p.wa, 6), 1.1, 1.1, R.red);
      // the line: slack and hanging at rest, thrown far out when he casts
      const P = [tip]; hook = p.cast ? { x: tip.x + 46, y: tip.y + 30 } : { x: tip.x + 3, y: tip.y + 30 };
      for (let i = 1; i <= 10; i++) { const k = i / 10; P.push({ x: lerp(tip.x, hook.x, k), y: lerp(tip.y, hook.y, k) + (p.cast ? -14 : 3) * Math.sin(k * Math.PI) }); }
      for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], R.glow.l);
      prPart(); prNoRim(); prEll(hook, 2.4, 2.8, R.glow); prDot(rbOff(hook, 0, -3.6), R.red.l); prDot(rbOff(hook, 0, -4.6), R.red.l);
      for (let k = 0; k < 6; k++) { const a = k * 60 * D2R; rbSpeck({ x: hook.x + Math.cos(a) * 5, y: hook.y + Math.sin(a) * 5 }, R.glow.m); }
      if (p.cast) for (let k = 0; k < 5; k++) rbSpeck({ x: hook.x - 6 - k * 5, y: hook.y - 4 - k * 3.2 }, k & 1 ? R.glow.l : R.glow.m);
    } });
});

// ================================================================ B. LADY RAIN
// A duellist in a long dark dress under a red paper parasol. Open, it is her shield; shut, it is her sword.
// One glow: the violet of the rain she brings. One accent: the parasol's red.
const B5B = { hip: 18, sh: 12, thigh: 8, shin: 8.6, headUp: 30,
  pal: Object.assign({}, B5PALE, { k: '#07060c', K: '#1a1826', L: '#3c3a54', i: '#8a5cd8', R: '#c83040', G: '#dca83c', c: '#0a0814', C: '#18142a', d: '#282240', D: '#3e3660', V: '#b48cff', v: '#6a48b8' }),
  ramps: { cloth: ['#0a0814', '#18142a', '#282240', '#3e3660'], clothF: ['#07060e', '#110e1e', '#1c182e', '#2c2646'], skin: ['#6a4a48', '#c8a090', '#f0d4c0', '#fff0e4'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'],
    wood: ['#100808', '#2c1a14', '#503424', '#7c5840'], glow: ['#6a48b8', '#b48cff', '#e4d4ff', '#ffffff'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'] } };
B5B.head = b5Head(['....kk....G.............', '...kKKk..R..............', '...kKLKkkRkkkk..........', '....kKKKKKLLKKkk........', '....kKKLLKKKKKKKk.......', '...kKKLKKKKKKKKKKk......'],
  ['...kKKKKK', '...kKKKKk', '....kKKKk', '....kKKk.', '.....kKk.', '.....kk..', '......k..'], { 0: 'KkSSSSSKk.', 5: 'sSSSRRSs..' });
B5B.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'v', A: 'V', B: 'G' }, { 1: '...122SSSS221...', 2: '..1223SSSS3221..', 3: '..12334SS43321..' });
function b5Parasol(h, ang, open, R) {
  const at = (L, s = 0) => { const a = ang * D2R; return { x: h.x + Math.cos(a) * L - Math.sin(a) * s, y: h.y + Math.sin(a) * L + Math.cos(a) * s }; };
  if (open > 0.5) {
    prPart(); prCap(at(-4), at(24), 0.7, 0.7, R.wood);
    const c = at(21), P = []; for (let i = 0; i <= 12; i++) { const k = i / 12 * Math.PI; P.push(at(21 + Math.sin(k) * 8.5, -Math.cos(k) * 19)); }
    prPart(); prPoly(P, R.red); for (let i = 1; i < 6; i++) rbFold(at(29), at(21, -19 + i * 6.4), i === 3 ? R.red.h : R.red.d);
    for (let i = 0; i <= 6; i++) prDot(at(20.4, -19 + i * 6.3), R.gold.l);
    prPart(); prNoRim(); prCap(at(29), at(32), 0.8, 0.5, R.gold);
  } else {
    prPart(); prCap(at(-5), at(2), 0.9, 0.9, R.wood); prPart(); prCap(at(2), at(30), 1.9, 0.9, R.red); rbFold(at(4, 0.6), at(28, 0.3), R.red.d); rbFold(at(4, -0.8), at(26, -0.5), R.red.h);
    prPart(); prNoRim(); prCap(at(30), at(37), 0.8, 0.3, R.glow); prDot(at(38), R.glow.h);
  }
  return at;
}
rbLook('b5b', 'Lady Rain', B5B, {
  idle: { ff: 3, fb: -2, lean: -1, tip: -2, rEx: 6, rEy: -21, rHx: 9, rHy: -25, lEx: 6, lEy: -22, lHx: 9, lHy: -17, wa: -118, open: 1 },
  act: { ff: 13, fb: -9, drop: 4, lean: 8, tip: 6, rEx: 9, rEy: -27, rHx: 18, rHy: -27, lEx: -4, lEy: -26, lHx: -10, lHy: -22, wa: -4, open: 0 },
}, Object.assign({ rim: '#e4d4ff' }, B5O), (p, R, G, ch) => {
  b5Body(B5B, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'wood', skirt: 'cloth', sleeve: 1,
    held() { const at = b5Parasol(G.hand, p.wa, p.open, R);
      if (!p.open) { for (let k = 0; k < 7; k++) { const q = at(14 + k * 6, -3 + (k % 3) * 3); rbSpeck(rbOff(q, -3, -9 - (k & 1) * 4), R.glow.m); rbSpeck(rbOff(q, -4, -11 - (k & 1) * 4), R.glow.d); } for (let k = 0; k < 4; k++) rbSpeck(at(42 + k * 4, (k & 1 ? 2 : -2)), R.glow.l); }
      else for (let k = 0; k < 9; k++) { const x = -34 + k * 9 + (k % 2) * 3, y = -64 + (k * 17) % 40; if (Math.abs(x - G.hand.x + 6) < 22 && y > -70) continue; rbSpeck({ x, y }, R.glow.m); rbSpeck({ x: x - 1, y: y - 2 }, R.glow.d); } } });
});

// ================================================================ C. FUSE
// A firework maker with a rack of rockets on her back, goggles pushed up, soot on her cheek, a lit taper in her hand.
// One glow: the hot pink-white of a spark. One accent: the rockets' red caps.
const B5C = { hip: 17, sh: 11.4, thigh: 7.6, shin: 8, headUp: 29,
  pal: Object.assign({}, B5SKIN, { o: '#7a2c0c', O: '#e06c1c', Q: '#ffb04c', g: '#2a2018', G: '#dca83c', l: '#9ce0ff', m: '#3a2a26', i: '#3c8c4c', c: '#14100e', C: '#2a211c', d: '#44362c', D: '#645040', R: '#c83040', r: '#6a1420', n: '#e8e0d0' }),
  ramps: { cloth: ['#14100e', '#2a211c', '#44362c', '#645040'], clothF: ['#0e0b0a', '#1e1814', '#32281f', '#4a3c30'], skin: ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], skinF: ['#42261a', '#845c44', '#a88466', '#c4a080'],
    paper: ['#6a6458', '#a8a090', '#e8e0d0', '#ffffff'], red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], glow: ['#d8307c', '#ff78b4', '#ffd0e4', '#ffffff'], boot: ['#0c0a0a', '#1c1818', '#302a28', '#4a4240'] } };
B5C.head = b5Head(['......o...o..o..........', '....oOoOoOOoOOo.........', '...oOOQOOQOOQOOo........', '..oOOQOOOOOQOOOOo.......', '...oOOOOOOOOOOOOOo......', '..oOOOgggggggggggg......'],
  ['...oOOgGl', '..oOOOogg', '...oOOoo.', '....oOo..', '....oo...'], { 0: 'lGgSGllGg.', 1: 'gSSSSgggS.', 4: 'sSmmSSTSSs', 5: 'sSSewwweS.', 6: 'aSSSeeSa..' });
B5C.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'g', A: 'G', B: 'n' }, { 1: '...12nSSSSn21...', 2: '..122nnSSnn221..', 3: '..1233nnnn3321..' });
function b5Rocket(b, ang, L, R, lit) {
  const at = (k, s = 0) => { const a = ang * D2R; return { x: b.x + Math.cos(a) * k - Math.sin(a) * s, y: b.y + Math.sin(a) * k + Math.cos(a) * s }; };
  prPart(); prCap(at(-7), at(0), 0.4, 0.4, R.wood); prPart(); prCap(at(0), at(L), 1.6, 1.6, R.paper); rbFold(at(L * 0.35, -1.6), at(L * 0.35, 1.6), R.red.m); rbFold(at(L * 0.6, -1.6), at(L * 0.6, 1.6), R.red.m);
  prPart(); prCap(at(L), at(L + 4), 1.7, 0.3, R.red);
  if (lit) { for (let k = 0; k < 9; k++) rbSpeck(at(-3 - k * 2.6, Math.sin(k * 1.9) * (1 + k * 0.5)), k < 3 ? R.glow.h : k < 6 ? R.glow.l : R.glow.m, k < 2 ? 1 : 0); }
}
rbLook('b5c', 'Fuse', B5C, {
  idle: { ff: 8, fb: -5, lean: -2, tip: -4, rEx: 6, rEy: -22, rHx: 11, rHy: -26, lEx: 6, lEy: -22, lHx: 3, lHy: -17, wa: -70, fire: 0 },
  act: { ff: 12, fb: -8, drop: 3, lean: -5, tip: -12, rEx: 5, rEy: -38, rHx: 10, rHy: -47, lEx: 8, lEy: -26, lHx: 13, lHy: -31, wa: -38, fire: 1 },
}, Object.assign({ rim: '#ffd0e4' }, B5O), (p, R, G, ch) => {
  b5Body(B5C, p, R, G, ch, { arm: 'skin', armF: 'skinF', leg: 'cloth', legF: 'clothF', boot: 'boot',
    back() { const b = { x: -6 + G.lean * 0.6, y: G.sR.y + 9 }; [[-118, 15, -3], [-104, 17, -1], [-90, 16, 1], [-76, 14, 3]].forEach(([a, L, dx], i) => { if (p.fire && i === 3) return; b5Rocket(rbOff(b, dx, 0), a, L, R, false); }); prPart(); prCap(rbOff(b, -4, 1), rbOff(b, 5, 1), 1.6, 1.6, R.cloth); },
    held() { const h = G.hand;
      if (p.fire) { b5Rocket(b5At(h, p.wa, -4), p.wa, 17, R, true); const s = b5At(h, p.wa + 180, 12); for (let k = 0; k < 8; k++) { const a = k * 45 * D2R; rbSpeck({ x: s.x + Math.cos(a) * 3.4, y: s.y + Math.sin(a) * 3.4 }, k & 1 ? R.glow.m : R.glow.h); } }
      else { const t = b5At(h, p.wa, 11); prPart(); prCap(b5At(h, p.wa, -2), t, 0.5, 0.4, R.wood); prPart(); prNoRim(); prEll(t, 1.3, 1.3, R.glow); for (let k = 0; k < 6; k++) { const a = (k * 60 + 20) * D2R; rbSpeck({ x: t.x + Math.cos(a) * (3 + (k & 1)), y: t.y + Math.sin(a) * (3 + (k & 1)) }, k & 1 ? R.glow.l : R.glow.m); } } },
    front() { const w = rbMix(G.elR, G.hand, 0.7); prPart(); prCap(w, G.hand, 2.4, 2.5, R.boot); const w2 = rbMix(G.elL, G.handL, 0.7); prPart(); prCap(w2, G.handL, 2.2, 2.3, R.boot); } });
});

// ================================================================ D. THE GLASS CHAMPION
// A knight in black plate behind a tall mirror for a shield. Whatever is done to the mirror, it shows back.
// One glow: the mirror's white. One accent: the crimson plume and cape.
const B5D = { hip: 19, sh: 12.6, thigh: 8.4, shin: 8.8, headUp: 31,
  pal: { n: '#06070c', N: '#1c2030', M: '#3c445c', X: '#8c98b8', e: '#020204', v: '#ffffff', R: '#c02838', r: '#5c1018', P: '#f06058', G: '#dca83c', s: '#1c2030', S: '#3c445c' },
  ramps: { steel: ['#06070c', '#1c2030', '#3c445c', '#8c98b8'], steelF: ['#040508', '#131622', '#2a3042', '#5c6680'], red: ['#3a0810', '#5c1018', '#c02838', '#f06058'], redF: ['#26060a', '#400a10', '#8a1c28', '#b84040'],
    glow: ['#7c9cc8', '#c8e4ff', '#f0faff', '#ffffff'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], wood: ['#100808', '#2c1a14', '#503424', '#7c5840'] } };
B5D.head = rbPad(['', '', '',
  '..rRr...................', '.rRPRRr.....nnnn........', 'rRPRRRRr..nnNNNNnn......', '.rRRPRRRrnNNMMMNNNn.....', '..rRRRRRnNNMMXMMNNNn....', '...rRRRrnNMMXXMMNNNNn...', '....rRr.nNMMMMMNNNNNn...',
  '.....r..nNNNNNNNNNNNNn..', '........nNeeevveeeevvn..', '........nNNMNNNNNNNNn...', '........nNMNnNnNnNnNn...', '.........nNNNNNNNNNn....', '.........nnNNMNNNNn.....', '..........nnNNNNnn......', '...........nGGGn........', ''], 24);
B5D.torso = b5Torso({ 1: 'n', 2: 'N', 3: 'M', 4: 'M', a: 'r', A: 'R', B: 'G', s: 'N', S: 'M' }, { 0: '....nnNMMNnn....', 1: '..nNNMXXXXMNNn..', 2: '.nNMMXXMMXXMMNn.', 3: '.nNMMXMMMMXMMNn.' });
rbLook('b5d', 'The Glass Champion', B5D, {
  idle: { ff: 8, fb: -6, lean: 0, tip: 0, rEx: 9, rEy: -24, rHx: 13, rHy: -22, lEx: -3, lEy: -23, lHx: -5, lHy: -17, wa: -84, up: 0 },
  act: { ff: 13, fb: -9, drop: 3, lean: 5, tip: 4, rEx: 11, rEy: -31, rHx: 17, rHy: -34, lEx: -6, lEy: -28, lHx: -13, lHy: -30, wa: -8, up: 1 },
}, Object.assign({ rim: '#f0faff' }, B5O, { tall: 62 }), (p, R, G, ch) => {
  b5Body(B5D, p, R, G, ch, { arm: 'steel', armF: 'steelF', leg: 'steel', legF: 'steelF', boot: 'steel', thick: 1.22,
    back() { const n = { x: G.sR.x - 3, y: G.sR.y + 1 }; prPart(); prRibbon(rbCurve(n, p.up ? 168 : 120, 9, 3.6, p.up ? 0.25 : 0.7, 10, 1.2), 5, 8, R.red, { phase: 1 }); },
    heldL() { const h = G.handL, a = b5At(h, p.wa + 180, 14), b = b5At(h, p.wa, 34); prPart(); prCap(a, b, 0.8, 0.8, R.wood); prPart(); prCap(b, b5At(b, p.wa, 9), 1.9, 0.3, R.steel); prPart(); prNoRim(); prCap(b5At(b, p.wa, -2), b, 1.2, 1.2, R.gold); },
    front() {
      // the mirror: a tall kite of glass in a black frame
      const c = rbOff(G.hand, 4, p.up ? -2 : 2), K = (s) => [[0, -16], [8, -11], [8, 5], [0, 16], [-8, 5], [-8, -11]].map(([x, y]) => ({ x: c.x + x * s, y: c.y + y * s }));
      prPart(); prPoly(K(1), R.steel); prPart(); prNoRim(); prPoly(K(0.78), R.glow);
      for (const [x0, y0, x1, y1] of [[-4, 4, 3, -9], [-2, 9, 5, -4], [-5, -2, -1, -9]]) rbFold(rbOff(c, x0, y0), rbOff(c, x1, y1), R.glow.h);
      rbFold(rbOff(c, -5, 6), rbOff(c, 4, 9), R.glow.d);
      for (const [x, y] of [[0, -16], [8, -11], [8, 5], [0, 16]]) prDot(rbOff(c, x * 0.92, y * 0.94), R.gold.l);
      if (p.up) { for (let k = 0; k < 12; k++) { const a = (-50 + k * 9) * D2R, r = 14 + (k % 3) * 5; rbSpeck({ x: c.x + 6 + Math.cos(a) * r, y: c.y + Math.sin(a) * r * 1.2 }, k % 3 ? R.glow.m : R.glow.h, k % 4 ? 0 : 1); } for (let k = 0; k < 9; k++) rbSpeck({ x: c.x + 12 + k * 4, y: c.y - 2 + (k & 1) }, R.glow.l); }
    } });
});

// ================================================================ E. THE KITE MASTER
// A barefoot boy off the high plains who fights with a war kite on a long line: it dives, it cuts, it never lands.
// One glow: the kite's jade green. One accent: his red scarf and the kite's painted eye.
const B5E = { hip: 16, sh: 11, thigh: 7.2, shin: 7.6, headUp: 28,
  pal: Object.assign({}, B5SKIN, { t: '#08181c', U: '#1c4850', u: '#3c7c84', i: '#2a8c5c', c: '#181410', C: '#3a3024', d: '#5e4e3a', D: '#84705a', R: '#c83040', r: '#6a1420', G: '#dca83c', J: '#c8c8d0' }),
  ramps: { cloth: ['#181410', '#3a3024', '#5e4e3a', '#84705a'], clothF: ['#100e0b', '#2a2219', '#44382a', '#5e5040'], skin: ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], skinF: ['#42261a', '#845c44', '#a88466', '#c4a080'],
    red: ['#4a0c18', '#8a1c2c', '#c83040', '#f07068'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], glow: ['#1c7c54', '#4cd890', '#b4ffd4', '#ffffff'], kite: ['#0c3c2c', '#1c7c54', '#4cd890', '#b4ffd4'] } };
B5E.head = b5Head(['', '..t...t..tttttt.........', '.tUt.tUttUUuUUUtt.......', '..tUUtUUUuUUUUUUUt......', '.tUUUUUuUUUUUUUUUUt.....', 'w.tUUUUUUUwwwwwwwwww....'],
  ['ww.tUUUUw', '.wwwtUUUt', '..w.tUUt.', '....tUt..', '....tt...'], { 0: 'wwSSSSSSw.', 5: 'sSSSSeeSs.' });
B5E.torso = b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, { 0: '.....RRRRRR.....', 1: '...12RRRRRR21...', 2: '..1223SSSS3221..', 3: '..12334SS43321..' });
function b5Kite(c, ang, R, dive) {
  const at = (k, s = 0) => { const a = ang * D2R; return { x: c.x + Math.cos(a) * k - Math.sin(a) * s, y: c.y + Math.sin(a) * k + Math.cos(a) * s }; };
  // tails first, streaming behind
  for (const [s, ph] of [[-3, 0.3], [3, 1.9]]) { prPart(); prRibbon(rbCurve(at(-15, s), ang + 180 + s * 3, 10, 3.6, dive ? 0.05 : 0.3, 16, ph), 1.6, 0.7, R.red, { phase: ph }); }
  prPart(); prPoly([at(17), at(2, -11), at(-15), at(2, 11)], R.kite);
  rbFold(at(-14), at(16), R.kite.d); rbFold(at(2, -10), at(2, 10), R.kite.d); rbFold(at(14, -1), at(4, -8), R.kite.h);
  prPart(); prNoRim(); prEll(at(6), 2.6, 2.6, R.red); prDot(at(6), R.glow.h); prDot(at(6.8, -0.6), R.glow.h);
  if (dive) { for (let k = 0; k < 10; k++) rbSpeck(at(-20 - k * 5, (k % 3 - 1) * 7), k % 2 ? R.glow.l : R.glow.m); for (let k = 0; k < 5; k++) rbSpeck(at(20 + k * 2, (k % 2 ? 1 : -1) * (2 + k)), R.glow.h, k < 2 ? 1 : 0); }
  return at(2);
}
rbLook('b5e', 'The Kite Master', B5E, {
  idle: { ff: 6, fb: -4, lean: -3, tip: -12, rEx: 6, rEy: -24, rHx: 9, rHy: -30, lEx: 7, lEy: -22, lHx: 11, lHy: -25, kx: -30, ky: -88, ka: -62, dive: 0 },
  act: { ff: 12, fb: -9, drop: 4, lean: -9, tip: -4, rEx: 3, rEy: -24, rHx: -2, rHy: -29, lEx: 4, lEy: -21, lHx: 1, lHy: -24, kx: 58, ky: -34, ka: 28, dive: 1 },
}, Object.assign({ rim: '#b4ffd4' }, B5O, { tall: 54 }), (p, R, G, ch) => {
  b5Body(B5E, p, R, G, ch, { arm: 'skin', armF: 'skinF', leg: 'cloth', legF: 'clothF', boot: 'skin',
    back() {
      const k = b5Kite({ x: p.kx, y: p.ky }, p.ka, R, p.dive), h = G.hand, P = [h]; for (let i = 1; i <= 12; i++) { const q = i / 12; P.push({ x: lerp(h.x, k.x, q), y: lerp(h.y, k.y, q) + (p.dive ? 1 : 7) * Math.sin(q * Math.PI) }); }
      for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], R.glow.l);
      const n = { x: G.sR.x - 2, y: G.sR.y - 1 }; prPart(); prRibbon(rbCurve(n, p.dive ? 150 : 188, 8, 3, 0.2, 14, 0.6), 2, 0.9, R.red, { phase: 0.6 });
    },
    held() { const m = rbMix(G.hand, G.handL, 0.5); prPart(); prCap(rbOff(m, -1, 3.4), rbOff(m, 1, -3.4), 0.6, 0.6, R.wood); prPart(); prEll(m, 2.4, 2.4, R.wood); prDot(m, R.glow.l); } });
});
