'use strict';
// PLAN 74, Lord Haru: three looks (2026-12-23). Not loaded by the game: tools/roadboss.html. Uses far-kit.js and boss5c-concept.js.
//   bsA the Lord   bsB the Bare Branch   bsC the Long Watch   ...s: in the middle of a move (Excuse Me, the drawn cut, Watch the Branch)
// The one bright colour is the blossom: dark rose in the middle, thin pale edges.
const BS_R = { rose: ['#6a1840', '#b83c70', '#ec7ca4', '#ffd4e0'], steel: ['#3a4464', '#8494b8', '#d4def2', '#ffffff'], hilt: ['#0e0c18', '#262236', '#4a4460', '#8a84a4'], saya: ['#0c0810', '#22141f', '#48283c', '#94607c'], gold: ['#5a3c14', '#a87c34', '#e4bc60', '#fff0b8'],
  white: ['#8480a0', '#bcb8d0', '#f0eef8', '#ffffff'], ink: ['#0a0812', '#1a1626', '#2e283e', '#524a68'], inkF: ['#07060d', '#12101b', '#201c2c', '#3a344a'], plum: ['#160a1c', '#321838', '#542a58', '#8a5088'], plumF: ['#0f0714', '#231028', '#3c1e40', '#603a60'],
  grey: ['#5c5a74', '#9492ac', '#c6c6d8', '#ecedf6'], greyF: ['#45435a', '#6e6c86', '#9896ae', '#bcbccc'], blue: ['#1c2a40', '#36506c', '#5c809c', '#94b8c8'], blueF: ['#142030', '#283c52', '#446078', '#6c8ca0'], straw: ['#4a3018', '#8c6430', '#c89c54', '#f0d490'],
  bark: ['#160e14', '#33232c', '#5a4048', '#8c6c70'], iron: ['#10141e', '#283040', '#4a566a', '#90a0b4'], boot: ['#0c0a12', '#201c2a', '#3a3448', '#5c5470'] };
const BS_PAL = { W: '#f0eef8', J: '#bcb8d0', r: '#b83c70', R: '#ec7ca4', G: '#e4bc60', c: '#160a1c', C: '#321838', d: '#542a58', D: '#8a5088' };
const bsC = (H, o) => Object.assign({}, B5TALL, { hip: 22, sh: 12, thigh: 10.4, shin: 11, headUp: 31.6, head: ['.'], pal: Object.assign({}, FA_FACE, BS_PAL, faHairPal(H), { i: '#c04878' }, o.pal), ramps: Object.assign({}, BS_R, faSkin(0)) }, o.dims);
const bsTorso = edit => b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'c', A: 'C', B: 'C' }, edit);

// a petal, 2 to 4 pixels; still in the air
function bsPetal(p, R, i, over) { const k = i % 4; rbSpeck(p, R.rose[k === 0 ? 'm' : 'l'], 0, over); rbSpeck(rbOff(p, 1, k === 2 ? 1 : 0), R.rose[k === 1 ? 'h' : 'l'], 0, over); if (k !== 1) rbSpeck(rbOff(p, 0, 1), R.rose.m, 0, over); if (k === 3) rbSpeck(rbOff(p, 1, 1), R.rose.h, 0, over); }
const bsPetals = (L, R, over) => L.forEach(([x, y], i) => bsPetal({ x, y }, R, i, over));
// a near petal: a small curled leaf shape, five pixels long
function bsBig(L, R) { L.forEach(([x, y], i) => { const a = i * 67, at = b5Ax({ x, y }, a); for (let k = -2.5; k <= 2.5; k += 0.5) for (let q = -1.3; q <= 1.3; q += 0.5) if (Math.abs(q) < 1.5 * Math.cos(k * 0.55) + 0.1) rbSpeck(at(k, q + k * k * 0.12), q < -0.4 ? R.rose.h : k > 1 ? R.rose.m : R.rose.l); }); }
// a cluster of blossom: small lumps, lit from above, with gaps at its edge
function bsCloud(c, r, R, sd = 0) {
  const N = 7, J = i => hash2(i, sd, 5) - 0.5;
  for (const [n, dx, dy, k] of [['d', 0, 1.6, 1], ['m', 0, 0, 0.94], ['l', -0.4, -1.6, 0.72]]) { if (n !== 'l') prPart(); for (let i = 0; i < N; i++) { const t = i / N * 6.2832 + J(i), q = r * 0.62 * k, e = rbOff(c, Math.cos(t) * q * 1.25 + dx, Math.sin(t) * q * 0.75 + dy), w = r * (0.42 + J(i + 9) * 0.2) * k, col = R.rose[n]; for (let y = -w; y <= w; y += 0.5) for (let x = -w; x <= w; x += 0.5) if (x * x + y * y < w * w && (n !== 'l' || hash2(Math.floor(e.x + x), Math.floor(e.y + y), sd) < 0.72)) prDot(rbOff(e, x, y), col); } if (n === 'd') for (let y = -r * 0.5; y <= r * 0.5; y += 0.5) for (let x = -r * 0.8; x <= r * 0.8; x += 0.5) prDot(rbOff(c, x, y), R.rose.m); }
  for (let i = 0; i < r * 1.5; i++) prDot(rbOff(c, J(i + 20) * r * 1.7, J(i + 50) * r - r * 0.25), R.rose.h);
}
// the painted branch: drawn over cloth of any part, two pixels thick at the root, thin at the end. f: in flower
function bsPaint(P, R, f, side) {
  const ln = (a, b, w) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2); for (let i = 0; i <= n; i++) { const q = rbMix(a, b, i / n); rbSpeck(q, R.bark.d, 0, true); if (w) rbSpeck(rbOff(q, 1, 0), R.bark.m, 0, true); } };
  for (let i = 1; i < P.length; i++) ln(P[i - 1], P[i], i < P.length * 0.6); const E = side.map(([i, x, y]) => { const e = rbOff(P[i], x, y); ln(P[i], e, 0); return e; });
  if (f) for (const e of E.concat(P[P.length - 1])) for (const [x, y, c] of [[0, 0, 'h'], [1, 0, 'l'], [-1, 0, 'l'], [0, -1, 'l'], [0, 1, 'm'], [1, 1, 'm'], [-1, -1, 'l']]) rbSpeck(rbOff(e, x, y), R.rose[c], 0, true);
}
// a slim curved sword from the hand; the edge side is s
function bsSword(c, ang, L, R, s = 1) {
  const at = b5Ax(c, ang), bow = u => -s * Math.sin(u * Math.PI * 0.5) * u * L * 0.07;
  prPart(); prCap(at(-9), at(3), 1.2, 1.2, R.hilt); for (let k = -8; k < 3; k += 3) prDot(at(k), R.hilt.h);
  const A = [], B = []; for (let i = 0; i <= 10; i++) { const u = i / 10; A.push(at(4 + u * L, bow(u) - s * 0.9)); B.unshift(at(4 + u * (L - 2), bow(u) + s * (u > 0.92 ? 0 : 1.1))); }
  prPart(); prPoly(A.concat(B), R.steel, 0.3); for (let i = 0; i < 10; i++) prLine(at(4 + i / 10 * L, bow(i / 10) + s * 0.4), at(4 + (i + 1) / 10 * L, bow((i + 1) / 10) + s * 0.2), R.steel.h, true);
  prPart(); prCap(at(3.6, -2.4), at(3.6, 2.4), 0.8, 0.8, R.gold); return at;
}
// the sword at home: a is the mouth of the scabbard, ang where the handle points. open: how far the thumb has pushed it
function bsHome(a, ang, L, R, o = {}) {
  const at = b5Ax(a, ang), g = o.open || 0; prPart(); const P = []; for (let i = 0; i <= 8; i++) P.push(at(-i / 8 * L, -Math.sin(i / 8 * 1.57) * i / 8 * 3)); prChain(P, P.map(() => 1.5), R.saya); prLine(P[1], P[6], R.saya.h, true);
  prPart(); prNoRim(); prCap(at(-6, -1.4), at(-6, 1.4), 0.8, 0.8, R.rose);
  if (g) { prPart(); prNoRim(); prCap(at(0), at(g), 1, 1, R.steel); for (let k = 0; k <= g; k++) prDot(at(k), R.steel.h); }
  prPart(); prCap(at(g + 2), at(g + 11), 1.3, 1.2, R.hilt); for (let k = 3; k < 11; k += 3) prDot(at(g + k), R.hilt.h); prPart(); prCap(at(g + 1, -2.6), at(g + 1, 2.6), 0.9, 0.9, R.gold); return at;
}
// wide trousers that follow both legs
function bsHakama(G, R, r, rF, w = 5.4) {
  const h = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY - 2 };
  for (const [L, n, s] of [[G.back, rF, -1], [G.front, r, 1]]) { const k = L.K, f = L.F; prPart(); prPoly([rbOff(h, -4.4, 0), rbOff(h, 4.4, 0), rbOff(k, 3.6, 0), rbOff(f, w, 0.6), rbOff(f, 0, 1.4), rbOff(f, -w, 0.6), rbOff(k, -3.6, 0)], R[n], 0.7);
    for (const q of [-0.5, 0.05, 0.55]) rbFold(rbOff(h, q * 5 + s, 3), rbOff(f, q * w, 0), R[n][q > 0.3 ? 'l' : 'd']); }
}
// a hanging sleeve: from the elbow's upper side to the wrist, and len down
function bsSleeve(s, e, h, R, r, len, lin, blow = 0) {
  prPart(); prCap(s, e, 2.8, 2.9, R[r]); const m = rbMix(e, h, 0.88);
  prPart(); prPoly([rbOff(e, -1.4, -2.4), rbOff(m, 0, -2.2), rbOff(m, 1, 2), rbOff(m, 0.6 - blow, len), rbOff(rbMix(e, m, 0.35), -2.4 - blow * 1.3, len + 0.8), rbOff(e, -2.6 - blow * 0.4, 2)], R[r], 0.8);
  if (lin) { prLine(rbOff(m, 0.6, 2), rbOff(m, 0.4 - blow, len - 0.6), R[lin].l, true); prLine(rbOff(m, 0.4 - blow, len - 0.4), rbOff(rbMix(e, m, 0.35), -2 - blow * 1.3, len + 0.2), R[lin].l, true); }
  rbFold(rbOff(e, 0, 0), rbOff(rbMix(e, m, 0.5), -blow, len - 1), R[r].d);
}
const bsHand = (q, R) => { prPart(); prNoRim(); prEll(q, 1.9, 1.7, R.skin); };

// ---------------------------------------------------------------- A. THE LORD
const BSA_H = ['#08060e', '#17131f', '#2b2436', '#4e4460', '#9486ac'];
const BSA = bsC(BSA_H, {});
const BS_HEADM = ['.....33444333.....', '...3344455444333..', '..334455543444433.', '..344554334444443.', '.3344543333444443.', '.3445433334434443.', '.344433S33443S343.', '.34433SSS344SS233.', '.2443SSSSS3SSSS33.', '.2433SSSSSSSSSS32.', '.243SeeeSSSeeeS32.', '.243SSiwSSSSiwS32.', '.243SSSSSSSSSSS32.', '.243.sSSSSSSSs.32.', '.243.asSSSSSs..3..', '.233...asSSs...3..', '.23....sSSs.......', '.2.....sSSs.......'];
BSA.headM = BS_HEADM;
BSA.torso = bsTorso({ 0: '....1JWSSWJ1....', 1: '...12JWSSWJ21...', 2: '..122JWWSWJ221..', 3: '..1223JWWJ3221..', 4: '..1223JWJ33221..', 5: '..12233J333221..', 6: '...122333r221...', 7: '...1rrrrrrrr1...', 8: '...1RrRRrRRr1...', 9: '...1rrrrrrrr1...' });
rbLook('bsA', 'The Lord', BSA, {
  idle: { ff: 4, fb: -4, lean: 0, tip: 0, rEx: -4, rEy: -25, rHx: 5, rHy: -23, lEx: 8, lEy: -25, lHx: 11, lHy: -18, act: 0 },
  act: { ff: 21, fb: -20, fby: 4, drop: 9, lean: 12, tip: 8, rEx: 13, rEy: -30, rHx: 24, rHy: -27, lEx: -4, lEy: -24, lHx: -8, lHy: -20, act: 1 },
}, Object.assign({ rim: '#ffdce8' }, B5P, { tall: 66 }), (p, R, G, ch) => {
  const a = p.act, s = { x: G.lean * 0.9, y: G.sR.y - 1 };
  b5Fair(BSA, p, R, G, ch, { arm: 'plum', armF: 'plumF', thigh: 'ink', thighF: 'inkF', shin: 'ink', shinF: 'inkF', boot: 'boot',
    back() {
      // the coat: the lining behind, then the dark outside over most of it
      const Li = (a ? [[-4, -2], [5, 0], [0, 12], [-16, 24], [-40, 30], [-66, 20], [-78, 4], [-50, -4], [-24, -6]] : [[-8, 0], [8, 0], [13, 16], [15, 33], [5, 31], [-8, 34], [-19, 33], [-13, 14]]).map(([x, y]) => rbOff(s, x, y));
      prPart(); prPoly(Li, R.rose, 0.7); for (const [i, j] of a ? [[0, 4], [0, 5], [1, 3]] : [[0, 5], [1, 4]]) rbFold(Li[i], Li[j], R.rose.d); for (let i = a ? 3 : 2; i < 6; i++) prLine(Li[i], Li[i + 1], R.rose.h, true);
      const O = (a ? [[-5, -3], [3, -2], [-6, 6], [-24, 13], [-46, 18], [-68, 11], [-79, 1], [-50, -7], [-24, -8]] : [[-9, -1], [-1, -1], [-5, 14], [-7, 32], [-14, 33], [-21, 32], [-15, 14]]).map(([x, y]) => rbOff(s, x, y));
      prPart(); prPoly(O, R.plum, 0.9); rbFold(rbMix(O[0], O[1], 0.5), O[a ? 5 : 4], R.plum.d); rbFold(O[0], O[a ? 6 : 5], R.plum.h);
      for (const [x, d, w] of [[-5, a ? 184 : 97, 5.4], [-2, a ? 174 : 90, 4]]) faHair(BSA_H, rbCurve(faOn(p, G, x, -9), d, 13, a ? 3.7 : 2.7, a ? 0.06 : 0.3, a ? 9 : 4, x), u => w * (0.8 + 0.35 * Math.sin(u * 2.6)), 4, { ends: [0.88, 1, 0.93, 0.97], shine: 0.24 });
    },
    mid() { bsHakama(G, R, 'ink', 'inkF', a ? 4.6 : 5); prPart(); prNoRim(); prCap({ x: G.lean * 0.3 - 5, y: G.hipY - 2 }, { x: G.lean * 0.3 + 5, y: G.hipY - 2 }, 1.2, 1.2, R.rose); },
    held() { if (a) { faStroke(faCurve([[-96, -36], [-30, -35], [40, -33], [98, -31]], 40), 2.6, R.rose); bsSword({ x: 24, y: -29 }, -2, 46, R, 1); bsPetals([[-84, -42], [-70, -26], [-58, -46], [-44, -24], [-30, -44], [6, -50], [44, -42], [58, -20], [74, -38], [86, -22], [30, -16]], R); bsBig([[-76, -18], [-52, -56], [14, -60], [56, -52], [80, -46], [70, -12]], R); } },
    front() {
      if (!a) bsHome({ x: 8, y: G.hipY - 3 }, -24, 31, R); else bsHome({ x: G.lean * 0.4 + 2, y: G.hipY }, -8, 30, Object.assign({}, R, { hilt: R.saya, gold: R.saya }));
      if (a) { bsSleeve(G.sR, G.elR, G.hand, R, 'plum', 8, 'rose', 6); bsHand(rbOff(G.hand, 1, 0), R); }
      // the coat's shoulders and high collar, with the lining turned out
      for (const [x, w] of [[-6, 3.4], [6, 3.2]]) { prPart(); prCap(rbOff(s, x - 1, 0.5), rbOff(s, x + (x < 0 ? 0.5 : 1), 3), w, w - 0.6, R.plum); }
      if (!a) { prPart(); prPoly([rbOff(s, 5, 0), rbOff(s, 9, 2), rbOff(s, 12, 16), rbOff(s, 14.5, 32), rbOff(s, 9.5, 32), rbOff(s, 8, 16)], R.plum, 0.8); prLine(rbOff(s, 8, 14), rbOff(s, 10, 31), R.rose.l, true); prPart(); prPoly([rbOff(s, -9, 1), rbOff(s, -4, 1), rbOff(s, -6, 16), rbOff(s, -8, 33), rbOff(s, -16, 33), rbOff(s, -11, 16)], R.plum, 0.8); prLine(rbOff(s, -6, 14), rbOff(s, -8, 32), R.rose.l, true); bsHand({ x: 9, y: G.hipY - 4 }, R); }
      faHead(p, G, ch, BSA.headM, 8, 18);
      for (const x of [-5.6, 5]) { const q = rbOff(s, x, -1); prPart(); prPoly([rbOff(q, -2, 2), rbOff(q, x < 0 ? -2.6 : 0, -5), rbOff(q, x < 0 ? 0 : 2.6, -5), rbOff(q, 2, 2)], R.plum); prLine(rbOff(q, x < 0 ? 0 : 0, -4), rbOff(q, x < 0 ? 1.4 : -1.4, 1), R.rose.l, true); }
      if (!a) bsPetals([[25, -52], [31, -28], [-26, -44], [-31, -16], [22, -10]], R);
    },
  });
});

// ---------------------------------------------------------------- B. THE BARE BRANCH
const BSB_H = ['#0a0a14', '#181a2a', '#2c3046', '#4c5474', '#94a4cc'];
const BSB = bsC(BSB_H, { pal: { c: '#5c5a74', C: '#9492ac', d: '#c6c6d8', D: '#ecedf6' } });
BSB.headM = ['.....33443333.....', '...33444554433....', '..3344555444433...', '..34455444334443..', '.334554433333443..', '.344544333443344..', '.34443343S3443S4..', '.3443S343SS344S3..', '.3433SS3SSSS34S3..', '..333SSSSSSSS3S3..', '..34SeeeSSSeeeS3..', '..34SSiwSSSSiwS...', '..33SSSSSSSSSSS...', '...3.sSSSSSSSs....', '...3.asSSSSSs.....', '.......asSSs......', '.......sSSs.......', '.......sSSs.......'];
BSB.torso = bsTorso({ 0: '....1WWSSWW1....', 1: '...12JWSSWJ21...', 2: '..1223WWSWJ321..', 3: '..12333WWJ3321..', 4: '..12334WJ33321..', 5: '..123344333321..', 6: '...1233443321...', 7: '...cccccccccc...'.replace(/c/g, 'Q'), 8: '...QqQQqQQqQQ...', 9: '...QQQQQQQQQQ...' });
Object.assign(BSB.pal, { Q: '#262236', q: '#4a4460' });
rbLook('bsB', 'The Bare Branch', BSB, {
  idle: { ff: 3, fb: -3, lean: 0, tip: 0, rEx: -5, rEy: -25, rHx: 4, rHy: -22, lEx: 8, lEy: -25, lHx: 12, lHy: -22, act: 0 },
  act: { ff: 19, fb: -17, fby: 0, drop: 9, lean: 7, tip: 8, rEx: 6, rEy: -23, rHx: 18, rHy: -25, lEx: 7, lEy: -22, lHx: 9, lHy: -22, act: 1 },
}, Object.assign({ rim: '#ffe4ee' }, B5P, { tall: 66 }), (p, R, G, ch) => {
  const a = p.act, h = { x: G.lean * 0.3, y: G.hipY - 2 };
  b5Fair(BSB, p, R, G, ch, { arm: 'grey', armF: 'greyF', thigh: 'ink', thighF: 'inkF', shin: 'ink', shinF: 'inkF', boot: 'boot',
    back() {
      bsSleeve(G.sL, G.elL, G.handL, R, 'greyF', 11, 0, a ? 4 : 0);
      if (a) for (const [x, d, w] of [[-5, 160, 5], [-3, 148, 3.6]]) faHair(BSB_H, rbCurve(faOn(p, G, x, -9), d, 13, 3.4, 0.35, 10, x), u => w * (0.8 + 0.4 * Math.sin(u * 2.6)), 4, { ends: [0.9, 1, 0.86, 0.96], shine: 0.24 });
      else { const c = faOn(p, G, -5, -3); faHair(BSB_H, rbCurve(c, 104, 11, 3, 0.5, 5, 1), u => 1.6 + 2.2 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08, 0, 1)), 3, { ends: [0.92, 1, 0.95], shine: 0.35 }); prPart(); prNoRim(); prCap(rbOff(c, -2, 1.6), rbOff(c, 1, 2), 1.1, 1.1, R.white); for (const [d, n] of [[126, 5], [104, 7]]) { const P = rbCurve(rbOff(c, -3, 2), d, n, 2, 0.5, 8, n); for (let i = 1; i < n; i++) prLine(P[i - 1], P[i], R.white.l); } }
    },
    mid() {
      if (a) bsHakama(G, R, 'ink', 'inkF', 4.8);
      // the long robe over it, open in front, with the branch climbing it
      const P = a ? [[-4.6, 0], [4.6, 0], [8, 8], [2, 13], [-6, 14], [-22, 17], [-37, 15], [-30, 8], [-14, 2]] : [[-4.6, 0], [4.6, 0], [8, 10], [10.5, 22.6], [0, 23.4], [-12, 22.8], [-8.5, 10]];
      const Q = P.map(([x, y]) => rbOff(h, x, y)); prPart(); prPoly(Q, R.grey, 0.7); if (!a) { rbFold(rbOff(h, 3, 1), rbOff(h, 5, 22), R.grey.d); rbFold(rbOff(h, -4, 4), rbOff(h, -8, 22), R.grey.m); } else rbFold(rbOff(h, -3, 2), rbOff(h, -30, 13), R.grey.d);
      prPart(); prNoRim(); prCap(rbOff(h, -5, 0), rbOff(h, 5, 0), 1.3, 1.3, R.hilt);
    },
    front() {
      const m = a ? { x: 10, y: G.hipY - 3 } : { x: 8, y: G.hipY - 3 }; const at = bsHome(m, a ? 6 : -20, 32, R, { open: a ? 3 : 0 });
      if (a) { faStar(at(1.6), 5, '#ffffff'); }
      bsSleeve(G.sR, G.elR, G.hand, R, 'grey', a ? 10 : 9, 0, a ? 5 : 0);
      if (a) bsPaint([[-33, 14], [-25, 12], [-17, 10], [-9, 8], [-2, 5], [3, 2]].map(([x, y]) => rbOff(h, x, y)), R, 1, [[1, -1, -3], [2, 1, 4], [3, -4, -4], [3, 3, 4], [4, 3, 4]]);
      else bsPaint([[-9, 22], [-7, 17], [-3, 12], [-3, 6], [-6, 0], [-5, -6], [-7, -11]].map(([x, y]) => rbOff(h, x, y)), R, 0, [[1, 5, -3], [2, 6, -4], [2, 3, 4], [3, 4, -3], [4, -3, -4], [5, 4, -3]]);
      bsHand(a ? at(9) : at(-1), R); if (a) bsHand(at(-2), R);
      faHead(p, G, ch, BSB.headM, 8, 18);
      if (a) bsPetals([[-40, -52], [-52, -30], [-28, -68], [-8, -74], [16, -66], [36, -52], [30, -36], [44, -26], [60, -44], [66, -18], [48, -8], [82, -32], [-60, -10], [-46, -14], [76, -58]], R); if (a) bsBig([[-48, -44], [-20, -80], [26, -74], [52, -58], [34, -20], [74, -14], [60, -32], [-64, -24], [88, -48]], R);
    },
  });
});

// ---------------------------------------------------------------- C. THE LONG WATCH
const BSC_H = ['#141018', '#2a2230', '#44384a', '#6c5c70', '#b4a0b4'];
const BSC = bsC(BSC_H, { pal: { c: '#1c2a40', C: '#36506c', d: '#5c809c', D: '#94b8c8' } });
BSC.headM = BS_HEADM.map((r, i) => i < 6 ? r : r.replace(/^\.2[34][34]/, '.' + (i > 13 ? '...' : '.33')));
BSC.torso = bsTorso({ 0: '....1JWSSWJ1....', 1: '...12JWSSWJ21...', 2: '..1223JWSWJ321..', 3: '..12334WWJ3321..', 4: '..12334WJ33321..', 5: '..123344333321..', 6: '...1233433321...', 7: '...JWWJWWJWWJ...', 8: '...JWWWWWWWWJ...', 9: '...JJJJJJJJJJ...' });
rbLook('bsC', 'The Long Watch', BSC, {
  idle: { ff: 5, fb: -5, lean: 0, tip: 0, rEx: -5, rEy: -25, rHx: 4, rHy: -22, lEx: 10, lEy: -26, lHx: 12, lHy: -21, act: 0 },
  act: { air: 24, ff: 13, ffy: 5, fb: -10, drop: 7, lean: 5, tip: 8, rEx: -8, rEy: -34, rHx: -15, rHy: -42, lEx: 11, lEy: -28, lHx: 18, lHy: -30, act: 1 },
}, Object.assign({ rim: '#ffe4d8' }, B5P, { tall: 66 }), (p, R, G, ch) => {
  const a = p.act, h = { x: G.lean * 0.3, y: G.hipY - 2 }, s = { x: G.lean * 0.9, y: G.sR.y };
  b5Fair(BSC, p, R, G, ch, { arm: 'blue', armF: 'blueF', thigh: 'ink', thighF: 'inkF', shin: 'ink', shinF: 'inkF', boot: 'boot',
    back() {
      if (a) {
        // the branch he is riding, in flower, tipped down toward the party
        const B = [{ x: -52, y: -34 }, { x: -22, y: -25 }, { x: 8, y: -18 }, { x: 38, y: -8 }, { x: 66, y: 4 }]; prPart(); prChain(B, [4.6, 4, 3.2, 2.2, 1], R.bark); prPart(); prEll(B[0], 2.4, 4.6, R.straw);
        for (const [i, d, l] of [[1, -140, 18], [2, 60, 14], [3, -40, 20], [3, 85, 14], [4, -20, 12]]) { prPart(); prCap(B[i], b5At(B[i], d, l), 1.4, 0.6, R.bark); }
        [[-40, -42, 8], [-22, -13, 6], [16, -4, 7], [28, -24, 6], [40, 5, 7], [52, -14, 9], [70, 4, 9], [60, 12, 6]].forEach(([x, y, r], i) => bsCloud({ x, y }, r, R, i));
        bsPetals([[-66, -52], [-78, -44], [-58, -64], [-44, -70], [-88, -60], [22, -58], [40, -44], [62, -34], [-70, -30], [84, -20]], R); bsBig([[-60, -50], [-84, -36], [-50, -80], [30, -70], [58, -44], [80, -34]], R);
      }
      // a tattered scarf end and the tied hair
      faHair(BSC_H, rbCurve(faOn(p, G, -5, -5), a ? 205 : 106, 9, 3, a ? 0.1 : 0.5, 7, 1), u => 1.4 + 2.2 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08, 0, 1)), 3, { ends: [0.9, 1, 0.94], shine: 0.35 });
      bsSleeve(G.sL, G.elL, G.handL, R, 'blueF', 10, 0, a ? 5 : 0);
    },
    mid() {
      bsHakama(G, R, 'ink', 'inkF', 4.8);
      const P = (a ? [[-4.6, 0], [4.6, 0], [7, 8], [0, 11], [-12, 8], [-24, 1], [-13, -1]] : [[-4.6, 0], [4.6, 0], [8, 9], [9, 15], [4, 14], [1, 17], [-4, 15], [-7, 18], [-11, 15], [-8, 8]]).map(([x, y]) => rbOff(h, x, y)); prPart(); prPoly(P, R.blue, 0.8); rbFold(rbOff(h, 2, 1), P[3], R.blue.d); rbFold(rbOff(h, -2, 1), P[P.length - 2], R.blue.d);
      prPart(); prNoRim(); prCap(rbOff(h, -5, 0), rbOff(h, 5, 0), 1.3, 1.3, R.white);
    },
    held() { if (a) bsSword({ x: G.hand.x, y: G.hand.y }, 196, 40, R, -1); },
    front() {
      const at = bsHome({ x: h.x + 7, y: h.y - 1 }, a ? 0 : -20, 31, a ? Object.assign({}, R, { hilt: R.saya, gold: R.saya }) : R);
      bsSleeve(G.sR, G.elR, G.hand, R, 'blue', a ? 7 : 11, 0, a ? -3 : 0); bsHand(a ? G.hand : at(-1), R);
      // three plates of armour on the near shoulder
      const c = rbOff(G.sR, -2, 0); for (let i = 2; i >= 0; i--) { const y = i * 2.7 - 2, w = i * 0.9; prPart(); prPoly([rbOff(c, -3.2 - w, y + 1), rbOff(c, -1, y - 0.8), rbOff(c, 2.4, y + 0.2), rbOff(c, 2.6, y + 2.8), rbOff(c, -4.4 - w, y + 4)], R.iron, 0.8); if (i === 2) prLine(rbOff(c, -4.2 - w, y + 3.4), rbOff(c, 2, y + 2.4), R.rose.m, true); }
      faHead(p, G, ch, BSC.headM, 8, 18);
      // the hat: a wide shallow cone, its brim just over the eyes, petals caught on it
      const T = Math.round(p.tip / 8) * 8, u = (x, y) => faOn(p, G, x, y), H = [u(-18, -9.5), u(-9, -14.5), u(-1, -21), u(1.5, -21), u(9, -14.5), u(18, -9.5), u(8, -8), u(-8, -8)];
      prPart(); prPoly(H, R.straw, 0.8); for (const x of [-14, -8, -3, 2, 7, 13]) rbFold(u(0, -20), u(x, -8.6), R.straw[x > 0 ? 'l' : 'm']); prLine(H[0], H[7], R.straw.d, true); prLine(H[7], H[6], R.straw.d, true); prLine(H[6], H[5], R.straw.d, true);
      for (const [x, y] of [[-12, -13], [6, -15], [12, -12], [-4, -18]]) bsPetal(u(x, y), R, Math.abs(x), true);
      const n = u(-6, -7), n2 = u(5, 0.5); if (!a) bsPetals([[27, -50], [-28, -36], [24, -12]], R);
    },
  });
});
