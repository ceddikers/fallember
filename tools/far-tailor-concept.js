'use strict';
// PLAN 72, the Tailor: three looks (2026-12-23). The coat is lined with the piece of sky they cut out (faSky: the stars stay still
// when the cloth moves). Silver shears taller than Ash, and one red thread. The only red is the thread.
//   taA the Fitter   taB the Dressmaker   taC the Apprentice   ...s: in the middle of a move (Cut to Fit, On the Bias, Running Stitch)
const TA_R = { steel: ['#3a4464', '#8494b8', '#d4def2', '#ffffff'], grip: ['#12141f', '#2a2e42', '#4c5270', '#8890b4'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], thread: ['#7a0c1c', '#c81c30', '#ff4454', '#ffb0a8'], white: ['#8088a4', '#bcc4d8', '#f2f4fa', '#ffffff'], whiteF: ['#60687f', '#949cb4', '#c6cede', '#dfe5f0'], ink: ['#090a14', '#161a2c', '#262c46', '#424a6c'], inkF: ['#06070e', '#0f121f', '#1b2034', '#2f3650'], tape: ['#7a5a14', '#d0a030', '#ffdc68', '#fff6c0'], night: ['#0c0a22', '#1a1642', '#342870', '#5c469c'], edge: ['#5a5488', '#9a90d0', '#d4ccff', '#ffffff'], glow: ['#8c84e0', '#c4c0ff', '#ecebff', '#ffffff'], boot: ['#07080f', '#141826', '#262c40', '#464e6a'] };
const taT = edit => b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'c', A: 'C', B: 'G' }, edit);
const TA_PAL = { c: '#090a14', C: '#161a2c', d: '#262c46', D: '#424a6c', G: '#f0c048', W: '#f2f4fa', J: '#bcc4d8', Y: '#ffdc68', y: '#d0a030', g: '#ff4454' };
// a silver line along the edge of a piece of sky, so it reads as cloth
const taEdge = (P, R, a, b) => { for (let i = a; i < b; i++) prLine(P[i % P.length], P[(i + 1) % P.length], R.edge.l); };
const taSlash = (P, w, R) => { faStroke(P, w, R.steel, { taper: 1 }); };
// a cut left open in the air: a long thin eye with stars in it
function taOpen(a, b, w, R) { const n = 16, P = [], Q = [], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); for (let i = 0; i <= n; i++) { const t = i / n, h = w * Math.pow(Math.sin(Math.PI * t), 0.8), c = rbMix(a, b, t); P.push({ x: c.x - dy / d * h, y: c.y + dx / d * h }); Q.unshift({ x: c.x + dy / d * h, y: c.y - dx / d * h }); } const A = P.concat(Q); prPart(); prNoRim(); prPoly(A, R.night); faSky({ y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }); for (let i = 0; i < A.length; i++) prLine(A[i], A[(i + 1) % A.length], R.edge.h); }

// ---------------------------------------------------------------- A. THE FITTER
// Silver hair parted neatly, round glasses on a chain, shirt sleeves, a dark waistcoat, a yellow tape round the neck. The long coat hangs on
// the shoulders with the sleeves empty: plain dark outside, the night inside.
const TAA_H = ['#5c6078', '#949ab4', '#c8cee0', '#eef0f8', '#ffffff'];
const TAA = Object.assign({}, B5TALL, { hip: 21, sh: 12, thigh: 9.8, shin: 10.4, headUp: 31.4, pal: Object.assign({}, FA_FACE, TA_PAL, faHairPal(TAA_H), { i: '#6a58e0', o: '#7c84ac', O: '#c8a040', x: '#f4b8ac' }), ramps: Object.assign({}, TA_R, faSkin(0)) });
TAA.headM = ['.....33444333.....', '...3345554444333..', '..334555432444433.', '..344554332344443.', '.3344543322344443.', '.3445433S22234443.', '.344433SSS2223443.', '.23433SSSSS222343.', '.2343SSSSSSS22343.', '.223SSSSSSSSSS233.', '.223SeeSSSSeeS22..', '.22ooiwoooooiwo2..', '...SoiioSSoiioSO..', '...sxSSSSSSSSx.O..', '...sSSSSSSSSSs.O..', '....asSSSSSSs.O...', '......asSSs.......', '.......sSSs.......'];
TAA.head = ['.'];
TAA.torso = taT({ 0: '.....JWWWWJ.....', 1: '...JWWWccWWWJ...', 2: '..JWWcWccWcWWJ..', 3: '..JWccWccWccWJ..', 4: '..JWccdWWdccWJ..', 5: '..JWcdddddccWJ..', 6: '...1c3dGd3c1....', 7: '...1233d3321....', 8: '...1233G3321....', 9: '...12333332 1...'.replace(' ', '2'), 10: '...1233G3321....', 11: '...12333333 1...'.replace(' ', '2') });
rbLook('taA', 'The Fitter', TAA, {
  idle: { ff: 4, fb: -3, lean: 0, tip: 0, rEx: 9, rEy: -27, rHx: 14, rHy: -31, lEx: -7, lEy: -25, lHx: -5, lHy: -18, act: 0 },
  act: { ff: 17, fb: -14, fby: 2, drop: 7, lean: 9, tip: 8, rEx: 11, rEy: -29, rHx: 21, rHy: -35, lEx: 9, lEy: -23, lHx: 21, lHy: -20, act: 1 },
}, Object.assign({ rim: '#e4e8ff' }, B5P, { tall: 64 }), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(TAA, p, R, G, ch, { arm: 'white', armF: 'whiteF', thigh: 'ink', thighF: 'inkF', shin: 'ink', shinF: 'inkF', boot: 'boot',
    back() {
      if (!a) faShears({ x: 19, y: -37 }, 90, 0, R, { L: 40, H: 19, W: 3.8 });
      // the coat: a great bell from the shoulders, turned out along the near edge so the lining shows
      const s = { x: G.sR.x + 1, y: G.sR.y - 2 }, L = a ? [[-2, 0], [9, -1], [2, 12], [-10, 24], [-34, 31], [-50, 23], [-56, 12], [-36, 9], [-17, 3]] : [[-3, 0], [9, 0], [14, 15], [18, 32], [10, 30], [2, 34], [-7, 31], [-20, 34], [-14, 16], [-8, 4]];
      const P = L.map(([x, y]) => rbOff(s, x, y)); prPart(); prPoly(P, R.night, 0.8); faSky({ y0: a ? -44 : -36, y1: a ? 4 : 2 }); taEdge(P, R, a ? 3 : 2, a ? 7 : 8);
      for (const [x, y, k] of a ? [[-22, 15, 2], [-38, 20, 1], [-8, 11, 1]] : [[-9, 21, 2], [13, 23, 2], [-3, 27, 1]]) faStar(rbOff(s, x, y), k);
      const O = (a ? [[-4, -1], [3, -1], [-3, 8], [-14, 14], [-32, 20], [-46, 13], [-55, 7], [-34, 3], [-16, -1]] : [[-4, -1], [2, -1], [-3, 9], [-10, 22], [-16, 33], [-21, 32], [-25, 33], [-18, 15], [-10, 3]]).map(([x, y]) => rbOff(s, x, y)); prPart(); prPoly(O, R.ink, 0.9); taEdge(O, R, 1, 4); rbFold(O[7], O[5], R.ink.d); rbFold(rbMix(O[0], O[7], 0.5), rbMix(O[4], O[5], 0.4), R.ink.h);
      // its empty sleeve
      prPart(); prRibbon(rbCurve(rbOff(s, -5, 2), a ? 168 : 108, 8, 2.6, a ? 0.1 : 0.4, 8, 0.4), 2.6, 3.4, R.ink, { phase: 0.4 });
    },
    mid() { for (const s of [G.sR, G.sL]) { prPart(); prNoRim(); prCap(rbOff(s, s === G.sR ? -4 : -1, -1), rbOff(s, s === G.sR ? 1 : 4, -1.4), 2.5, 2.2, R.ink); } },
    held() { if (a) { const S = faShears({ x: 40, y: -28 }, 0, 25, R, { L: 42, H: 19, W: 4 }); faStroke(faCurve([[18, -72], [40, -84], [66, -72], [84, -52]]), 3, R.steel, { taper: 1 }); faStroke(faCurve([[18, 4], [40, 12], [66, 8], [84, -8]]), 3, R.steel, { taper: 1, side: -1 }); } },
    front() {
      // the tape round the neck, one end longer
      const n = { x: G.lean * 0.9, y: G.sR.y }; for (const [x, l] of [[-3.4, 17], [3.6, 9]]) { const q = rbOff(n, x, 0), e = a ? rbOff(q, -l * 0.8, l * 0.5) : rbOff(q, x > 0 ? 1 : 0, l); prPart(); prNoRim(); prCap(q, e, 0.7, 0.7, R.tape); for (let i = 2; i < l; i += 2) prDot(rbMix(q, e, i / l), R.tape.d); }
      faHead(p, G, ch, TAA.headM, 8, 18);
      for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { prPart(); prNoRim(); prCap(rbMix(e, q, 0.72), rbMix(e, q, 0.84), 1.9, 1.9, R.ink); prPart(); prNoRim(); prEll(q, 1.9, 1.8, R.skin); }
      if (!a) { faThread([rbOff(G.handL, 0, 0), rbOff(G.handL, -5, 7), rbOff(G.handL, -3, 13), rbOff(G.handL, -9, 16)], R, true); prPart(); prNoRim(); prEll(rbOff(G.hand, 1, 0), 1.9, 1.8, R.skin); }
      else faThread([{ x: 40, y: -28 }, { x: 22, y: -8 }, { x: -6, y: -4 }, { x: -30, y: -8 }, { x: -52, y: -2 }], R);
    },
  });
});

// ---------------------------------------------------------------- B. THE DRESSMAKER
// Ink-blue hair up in a great knot held with three long pins. A high collar and white sleeves, and a skirt to the floor cut from places:
// night, deep water, a sunset, a storm, sewn edge to edge in red.
const TAB_H = ['#0a0c1c', '#1a2040', '#303a68', '#5864a0', '#a4b0e4'];
const TAB = Object.assign({}, B5TALL, { hip: 23, sh: 12, thigh: 10.4, shin: 11.4, headUp: 30.6, pal: Object.assign({}, FA_FACE, TA_PAL, faHairPal(TAB_H), { i: '#3c9cd8' }), ramps: Object.assign({}, TA_R, faSkin(0)) });
TAB.headM = ['..................', '..................', '..................', '..................', '..................', '......3333........', '....33444433......', '...33444555444433.', '...34445555544443.', '...3444444344443..', '..23443S443S4443..', '..2343SSS43SS443..', '..23SSSSSSSSSS33..', '..22SeeSSSSeeS32..', '..2.SiwSSSSiwS.2..', '....SiiSSSTiiS....', '....sxSSSSSxs.....', '.....asSSSSs......', '.......asSs.......', '.......sSSs.......'];
TAB.head = ['.'];
TAB.torso = taT({ 0: '....1dDDDDd1....', 1: '...12dDDDDd21...', 2: '..1223dDDd3221..', 3: '..12334gg43321..', 4: '..12344gg44321..', 5: '..12344gg44321..', 6: '...1234gg4321...', 7: '...1234gg4321...', 8: '....123gg321....', 9: '....123gg321....', 10: '....GGGGGGGG....', 11: '....123443 1....'.replace(' ', '2') });
rbLook('taB', 'The Dressmaker', TAB, {
  idle: { ff: 3, fb: -3, lean: -1, tip: 0, rEx: 9, rEy: -30, rHx: 15, rHy: -36, lEx: 8, lEy: -27, lHx: 11, lHy: -25, act: 0 },
  act: { air: 6, ff: 9, fb: -9, lean: 3, tip: 0, rEx: 13, rEy: -38, rHx: 23, rHy: -44, lEx: -10, lEy: -36, lHx: -19, lHy: -42, act: 1 },
}, Object.assign({ rim: '#e4e8ff' }, B5P, { tall: 68 }), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(TAB, p, R, G, ch, { arm: 'white', armF: 'whiteF', sleeve: 'white', sleeveF: 'whiteF', thigh: 'ink', thighF: 'inkF', shin: 'ink', shinF: 'inkF', boot: 'boot',
    back() {
      if (!a) faShears({ x: 20, y: -41 }, 90, 0, R, { L: 42, H: 20, W: 3.8 });
      else { faShears({ x: -24, y: -48 - 6 }, 208, 0, R, { L: 46, H: 14, W: 4, half: 1 }); }
    },
    mid() {
      // the skirt: four panels, each a different place; in the turn they swing out like a bell
      const h = { x: G.lean * 0.3, y: G.hipY - 2 }, W = a ? 34 : 19, y1 = a ? 25 : -h.y + 0.5, T = [-1, -0.52, 0.02, 0.55, 1], F = [[FA_STORM, 0], [FA_SUN, 0], [FA_NIGHT, 1], [FA_SEA, 0]];
      const top = k => rbOff(h, k * 5.2, 0), bot = k => rbOff(h, k * W + (a ? -3 : -1), y1 + (a ? Math.abs(k) * -7 + 3 : Math.abs(k) * -1.6)), mid2 = k => rbOff(h, k * (a ? 22 : 11.5), y1 * 0.5);
      for (let i = 0; i < 4; i++) { const k0 = T[i], k1 = T[i + 1], P = [top(k0), top(k1), mid2(k1), bot(k1), rbOff(rbMix(bot(k0), bot(k1), 0.5), 0, a ? 3 : 1.4), bot(k0), mid2(k0)]; prPart(); prPoly(P, R.night, 0.4); faWin(F[i][0], { y0: h.y, y1: h.y + y1, stars: F[i][1], waves: i === 3 }); }
      if (!a) faStar(rbOff(h, 4, 16), 2); else faStar(rbOff(h, 10, 14), 2);
      // the seams, in stitches
      for (const k of T.slice(1, 4)) { const Q = [top(k), mid2(k), bot(k)]; for (let s = 0; s < 2; s++) { const L = Math.hypot(Q[s + 1].x - Q[s].x, Q[s + 1].y - Q[s].y); for (let q = 0; q < L; q++) if (q % 4 < 2) prDot(rbMix(Q[s], Q[s + 1], q / L), R.thread.l); } }
      for (let i = 0; i <= 40; i++) { const k = -1 + i / 20, q = bot(k); prDot(rbOff(q, 0, a ? 1 : -0.5), R.edge.l); }
    },
    held() { if (a) { faShears({ x: 28, y: -50 - 6 }, -28, 0, R, { L: 46, H: 14, W: 4, half: -1 }); taOpen({ x: 78, y: -104 }, { x: 50, y: 2 }, 5, R); faStroke(faCurve([[-68, -28], [-84, -62], [-60, -100], [-18, -108]]), 4, R.steel, { taper: 1 }); } },
    front() {
      const K = faOn(p, G, -2.5, -15.5); for (const [d, l, m] of [[-28, 12, 'gold'], [-152, 11, 'gold'], [-80, 11, 'thread']]) { const e = b5At(K, d, l); prPart(); prNoRim(); prCap(b5At(K, d + 180, 0), e, 0.6, 0.5, R.steel); prPart(); prNoRim(); prEll(e, 1.5, 1.5, R[m]); }
      faHair(TAB_H, [rbOff(K, -6.6, 1), rbOff(K, -3, -1), rbOff(K, 2, -1.4), rbOff(K, 7, 1)], u => 5.4 * Math.pow(Math.sin(Math.PI * clamp(u * 0.86 + 0.07, 0, 1)), 0.5), 3, { shine: 0.42 });
      faHead(p, G, ch, TAB.headM, 8, 20);
      for (const q of [G.hand, G.handL]) { prPart(); prNoRim(); prEll(rbOff(q, 1, 0), 1.9, 1.8, R.skin); }
      if (!a) faThread([rbOff(G.handL, 1, 0), rbOff(G.handL, 5, 5), rbOff(G.handL, 3, 11), rbOff(G.handL, 9, 15)], R, true); else faThread([rbOff(G.handL, 0, 0), { x: -8, y: -30 }, { x: 8, y: -36 }, rbOff(G.hand, 0, 0)], R, true);
    },
  });
});

// ---------------------------------------------------------------- C. THE APPRENTICE
// Small, very straight, pale blue hair loose to the knees under a deep hood. The inside of the hood and the cloak is the sky, so the face looks out of
// the night. A pincushion on the wrist. The shears are half again as tall as they are.
const TAC_H = ['#5c78b0', '#8cacdc', '#b8d4f4', '#e0f0ff', '#ffffff'];
const TAC = Object.assign({}, B5TALL, { hip: 18, sh: 11, thigh: 8.4, shin: 9.2, headUp: 28.6, pal: Object.assign({}, FA_FACE, TA_PAL, faHairPal(TAC_H), { i: '#6a58e8' }), ramps: Object.assign({}, TA_R, faSkin(0), { cloak: ['#20263c', '#3c4666', '#626e94', '#98a6cc'] }) });
TAC.headM = ['..................', '..................', '......333333......', '....3344444433....', '...334455554433...', '..33445555544433..', '..34444433444443..', '..34434334433443..', '..3443S344S34443..', '..234SSS43SSS443..', '..233SSSSSSSSS33..', '..223SeeSSSSeeS2..', '..22.SiwSSSSiwS2..', '..22.SiiSSSTiiS2..', '..22.sxSSSSSxs22..', '..2...asSSSSs.22..', '.......asSs....2..', '.......sSSs.......'];
TAC.head = ['.'];
TAC.torso = taT({ 0: '.....JWWWWJ.....', 1: '....JWWggWWJ....', 2: '...JWWgWWgWWJ...', 3: '...1WWWggWWW1...', 4: '...12WWggWW21...', 5: '...123WggW321...' });
rbLook('taC', 'The Apprentice', TAC, {
  idle: { ff: 3, fb: -3, lean: 0, tip: 0, rEx: 10, rEy: -23, rHx: 15, rHy: -27, lEx: 8, lEy: -18, lHx: 16, lHy: -19, act: 0 },
  act: { ff: 20, fb: -18, fby: 7, drop: 7, lean: 15, tip: 16, rEx: 13, rEy: -25, rHx: 23, rHy: -23, lEx: 6, lEy: -21, lHx: 10, lHy: -22, act: 1 },
}, Object.assign({ rim: '#e4e8ff' }, B5P, { tall: 60 }), (p, R, G, ch) => {
  const a = p.act, n = { x: G.lean, y: G.sR.y };
  b5Fair(TAC, p, R, G, ch, { arm: 'white', armF: 'whiteF', sleeve: 'white', sleeveF: 'whiteF', thigh: 'ink', thighF: 'inkF', shin: 'white', shinF: 'whiteF', boot: 'boot', skirt: { r: 'ink', len: a ? 5 : 9, flare: a ? 0.5 : 4.5, trim: 'edge' },
    back() {
      if (!a) faShears({ x: 20, y: -42 }, 90, 0, R, { L: 42, H: 24, W: 4.4 });
      // the cloak: grey-blue outside, the sky inside
      const P = (a ? [[-7, -8], [6, -6], [2, 8], [-8, 17], [-30, 24], [-52, 20], [-66, 10], [-44, 6], [-24, -2]] : [[-8, -4], [8, -4], [14, 12], [17, 27], [9, 26], [0, 28], [-9, 26], [-18, 28], [-14, 11]]).map(([x, y]) => rbOff(n, x, y));
      prPart(); prPoly(a ? P.map((q, i) => rbOff(q, -1, i > 3 && i < 8 ? -5 : -1)) : P.map(q => rbOff(q, q.x < n.x ? -2 : 2, 0)), R.cloak, 0.9);
      prPart(); prPoly(P, R.night, 0.8); faSky({ y0: a ? -40 : -34, y1: a ? 2 : 0 }); taEdge(P, R, a ? 3 : 2, a ? 7 : 8); for (const [x, y, k] of a ? [[-30, 14, 2], [-48, 13, 1], [-14, 8, 1]] : [[-11, 16, 2], [11, 19, 2], [-6, 23, 1]]) faStar(rbOff(n, x, y), k);
      // the hood, behind the head
      const c = faOn(p, G, 0, -10), H = []; for (let i = 0; i <= 14; i++) { const t = (150 + i * 240 / 14) * D2R; H.push({ x: c.x + Math.cos(t) * 13, y: c.y + Math.sin(t) * 13.5 }); } H[6] = rbOff(H[6], a ? -4 : -2, -2); H[7] = rbOff(H[7], a ? -7 : -3, -3.4); H[8] = rbOff(H[8], a ? -4 : -1, -1.4);
      prPart(); prPoly(H.map(q => rbOff(q, q.x < c.x ? -1.6 : 1.6, -1.6)), R.cloak, 1); prPart(); prPoly(H, R.night, 0.6); faSky({ y0: c.y - 14, y1: c.y + 14 }); taEdge(H, R, 0, 14); faStar(rbOff(c, a ? -9 : 8, -8), 1);
      // the hair, down inside the cloak
      for (const [x, d, w] of [[-7, a ? 172 : 98, 4.6], [6, a ? 178 : 84, 3.4]]) faHair(TAC_H, rbCurve(faOn(p, G, x, -8), d, 12, a ? 3.4 : 2.9, a ? 0.08 : 0.5, a ? 10 : 5, x), u => w * (0.75 + 0.5 * Math.sin(u * 2.6)), 3, { ends: [0.9, 1, 0.94], shine: 0.22, flip: x > 0 });
    },
    held() { if (a) { faShears({ x: 34, y: -22 }, 4, 0, R, { L: 52, H: 23, W: 4.4 });
      // the seam behind: over, under, over
      const P = []; for (let i = 0; i <= 60; i++) { const x = -96 + i * 2.1, y = -22 + Math.sin(i * 0.36) * 15 * (1 - i / 80); P.push({ x, y }); } faThread(P, R); for (let i = 0; i < 60; i += 4) rbSpeck(P[i], R.thread.h, 1);
      faStroke(faCurve([[24, -42], [48, -46], [78, -34], [98, -20]]), 2.6, R.steel, { taper: 1 }); faStroke(faCurve([[24, 0], [48, 4], [78, -4], [98, -16]]), 2.6, R.steel, { taper: 1, side: -1 }); } },
    front() {
      prPart(); prNoRim(); prCap(rbOff(n, -5, 0), rbOff(n, 5, 0), 2.4, 2.4, R.white); prPart(); prNoRim(); prEll(rbOff(n, 0, 2), 2, 2, R.gold); faHead(p, G, ch, TAC.headM, 8.5, 18);
      for (const q of [G.hand, G.handL]) { prPart(); prNoRim(); prEll(rbOff(q, 1, 0), 1.9, 1.8, R.skin); }
      const w = rbMix(G.elL, G.handL, a ? 0.2 : 0.55); prPart(); prNoRim(); prEll(rbOff(w, 0, -1), 2.6, 2, R.thread); for (const [x, y] of [[-2, -4], [0, -5], [2, -4]]) { prLine(rbOff(w, x * 0.6, -2), rbOff(w, x, y), R.steel.l); prDot(rbOff(w, x, y), x ? R.gold.l : R.steel.h); }
      if (!a) faThread([rbOff(w, 0, 1), rbOff(w, -5, 8), rbOff(w, -2, 14), rbOff(w, -8, 19)], R, true);
    },
  });
});
