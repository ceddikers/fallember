'use strict';
// PLAN 72, the Juggler: three looks (2026-12-23). Ink dark and cream, one hot colour (coral), and the pattern over their head
// that never stops: ball, knife, torch, plate, feather, cannonball, chair, umbrella (faThing).
//   juA the Showstopper   juB the Tumbler   juC the Little Star   ...s: in the middle of a move (One Wheel, Knife Act, Off the Top)
const JU_R = { coral: ['#5a1028', '#b02848', '#f45c70', '#ffb4ac'], cream: ['#8a7a80', '#cfc0b8', '#fbf2e4', '#ffffff'], ink: ['#0c0814', '#1c1430', '#30244e', '#524078'], inkF: ['#080510', '#140e22', '#221a38', '#3a2e58'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], wood: ['#24120c', '#5a321c', '#94602c', '#d0984c'], steel: ['#2c3048', '#6c789c', '#c4d0e8', '#ffffff'], glow: ['#e03c5c', '#ff6c7c', '#ffb0a8', '#ffffff'], boot: ['#08060e', '#181224', '#2c2240', '#483a60'] };
const juT = edit => b5Torso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'r', A: 'R', B: 'G' }, edit);
const JU_PAL = { c: '#0c0814', C: '#1c1430', d: '#30244e', D: '#524078', r: '#8c1c38', R: '#f45c70', G: '#f0c048', W: '#fbf2e4', J: '#cfc0b8' };
// the objects over the head, each with a short trail along the way it came
function juSky(list, R) {
  for (const o of list) { if (o.v) for (let k = 2; k < 7; k++) rbSpeck({ x: o.x - o.v[0] * k * 2.4, y: o.y - o.v[1] * k * 2.4 }, k < 4 ? R.glow.l : R.glow.m, k < 3 ? 1 : 0); faThing(o.k, { x: o.x, y: o.y }, o.a || 0, o.s || 1); }
}
// diamonds down a leg or a cape, light on dark
const juStripe = (a, b, R, r, n, w) => { for (let i = 0; i < n; i++) { const q = rbMix(a, b, (i + 0.5) / n); prPart(); prNoRim(); prCap(rbOff(q, -w, 0), rbOff(q, w, 0), 0.75, 0.75, R[r]); } };
// recolour one pixel already drawn (a stripe on the cream leg, never past its edge)
const juTint = (x, y, q) => { const i = Math.floor(y - PR.oy) * PR.SW + Math.floor(x - PR.ox); if (PR.col[i]) PR.col[i] = q; };
const juRuff = (n, R, r = 'cream', s = 1) => { for (const [x, y, q] of [[-6.4, 0.6, 2.4], [6.4, 0.6, 2.4], [-3.4, 2, 2.6], [3.4, 2, 2.6], [0, 2.6, 2.7]]) { prPart(); prNoRim(); prEll(rbOff(n, x * s, y), q, q * 0.8, R[r]); prDot(rbOff(n, x * s, y + 1), R[r].d); } };

// ---------------------------------------------------------------- A. THE SHOWSTOPPER
// Coral hair cut short, a small tall hat pinned to one side, a tailcoat with coral lining and two long tails, white gloves, striped legs.
const JUA_H = ['#6a1430', '#b42c4c', '#f05c6c', '#ff948c', '#ffd8c4'];
const JUA = Object.assign({}, B5TALL, { pal: Object.assign({}, FA_FACE, JU_PAL, faHairPal(JUA_H), { i: '#7c4ce0', k: '#0c0814', K: '#241a3c', L: '#524078' }), ramps: Object.assign({}, JU_R, faSkin(0)) });
JUA.headM = ['...kKKKLkk........', '...kKKLKKk........', '...kKKLKKk........', '...kKKLKKk........', '...RRRRRRR3.......', '.kkkKKKLKKkk43....', '.33kkkkkkkk5543...', '.3344455544554433.', '.334455444444433..', '.3344S4443S44S43..', '.233SSS43SSS4SS3..', '.233SeeSSSSeeS.3..', '.223SiwSSSSiwS.3..', '.2.sSiiSSSTiiS....', '...sSxSSSSSxSs....', '....asSSSSSSs.....', '......asSSs.......', '.......sSSs.......'];
JUA.head = ['.'];
JUA.torso = juT({ 0: '.....1WWWW1.....', 1: '...12WJWWJW21...', 2: '..1223WWWW3221..', 3: '..1233RWWR3321..', 4: '.12334WRRW43321.', 5: '.12334WWWW43321.', 6: '.12334WGWW43321.', 7: '..1233WWWW3321..', 8: '..1233WGWW3321..', 9: '..1233WWWW3321..' });
rbLook('juA', 'The Showstopper', JUA, {
  idle: { ff: 4, fb: -4, lean: 0, tip: -8, rEx: 11, rEy: -27, rHx: 15, rHy: -35, lEx: -9, lEy: -27, lHx: -13, lHy: -34, act: 0 },
  act: { air: 27, ff: 9, ffy: 7, fb: -3, fby: 0, lean: -3, tip: 0, rEx: 11, rEy: -31, rHx: 18, rHy: -37, lEx: -10, lEy: -32, lHx: -17, lHy: -38, act: 1 },
}, Object.assign({ rim: '#ffd8cc' }, B5P), (p, R, G, ch) => {
  const a = p.act, up = a ? -27 : 0;
  if (a) { // the one wheel, and the track it leaves
    const c = { x: 3, y: -10 }, P = []; for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI * 2; P.push({ x: c.x + Math.cos(t) * 10, y: c.y + Math.sin(t) * 10 }); }
    for (let i = 0; i < 6; i++) { const t = (i * 30 + 12) * D2R; prLine(rbOff(c, Math.cos(t) * 9, Math.sin(t) * 9), rbOff(c, -Math.cos(t) * 9, -Math.sin(t) * 9), R.steel.m); }
    prPart(); prChain(P, P.map(() => 1.4), R.coral); prPart(); prCap(c, { x: 1, y: G.hipY + 1 }, 1.3, 1.3, R.steel); prPart(); prEll(c, 2.2, 2.2, R.gold); prPart(); prCap({ x: -4, y: G.hipY + 1 }, { x: 6, y: G.hipY + 0.5 }, 2, 1.6, R.ink);
    for (let x = -70; x < -10; x++) for (let k = 0; k < 2; k++) if ((x + k) % 7 !== 0 && hash2(x, k, 3) > (-10 - x) / 80) rbSpeck({ x, y: 1 + k + Math.sin(x * 0.09) * 1.5 }, k ? R.glow.m : R.glow.l);
  }
  b5Fair(JUA, p, R, G, ch, { arm: 'ink', armF: 'inkF', thigh: 'cream', thighF: 'cream', shin: 'cream', shinF: 'cream', boot: 'boot',
    back() {
      // two tails, coral inside
      const s = { x: -3 + G.lean * 0.4, y: G.hipY - 6 }; for (const [x, d, ph] of [[0, a ? 168 : 116, 0.3], [-2, a ? 186 : 134, 1.5]]) { prPart(); prRibbon(rbCurve(rbOff(s, x + 1, 1), d + 7, 9, 3.2, a ? 0.1 : 0.5, 9, ph), 4, 3.4, R.coral, { phase: ph }); prPart(); prRibbon(rbCurve(rbOff(s, x, 0), d, 9, 3.3, a ? 0.1 : 0.5, 9, ph), 3.6, 3, R.ink, { phase: ph }); }
    },
    mid() { for (const L of [G.back, G.front]) for (const [q, e] of [[L.H, L.K], [L.K, L.F]]) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const c = rbOff(rbMix(q, e, (i + 0.4) / 3), 0, k); for (let x = -4; x <= 4; x++) juTint(c.x + x, c.y, x < -1 ? R.coral.m : R.coral.l); } },
    front() {
      for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { prPart(); prNoRim(); prCap(rbMix(e, q, 0.7), q, 2, 1.9, R.cream); prPart(); prNoRim(); prEll(q, 2, 1.9, R.cream); }
      juRuff({ x: G.lean * 0.9, y: G.sR.y - 1.4 }, R); faHead(p, G, ch, JUA.headM, 8, 18);
      if (!a) juSky([{ k: 'ball', x: 20, y: -47, v: [0.1, -1] }, { k: 'torch', x: 26, y: -72, a: -60, v: [0.3, -1] }, { k: 'plate', x: 12, y: -92, a: -18, v: [0.8, -0.5] }, { k: 'knife', x: -10, y: -96, a: 210, v: [1, 0.1] }, { k: 'iron', x: -28, y: -80, v: [0.6, 0.8] }, { k: 'ball', x: -24, y: -52, v: [0.1, 1] }], R);
      else juSky([{ k: 'brolly', x: 34, y: -92, a: 14 }, { k: 'torch', x: 14, y: -112, a: 40, v: [0.8, -0.5] }, { k: 'chair', x: -14, y: -113, a: -28, v: [1, 0] }, { k: 'plate', x: -36, y: -94, a: 30, v: [0.6, 0.8] }, { k: 'ball', x: -28, y: -72, v: [0.2, 1] }, { k: 'knife', x: 30, y: -72, a: -80, v: [0.1, -1] }], R);
    },
  });
});

// ---------------------------------------------------------------- B. THE TUMBLER
// An acrobat: dark plum hair in one very long high tail, a sleeveless wrap top, wide striped trousers tied at the ankle, bare feet, bells.
const JUB_H = ['#1a0c24', '#341a48', '#57307a', '#8a54b0', '#cc9ce4'];
const JUB = Object.assign({}, B5TALL, { pal: Object.assign({}, FA_TAN, JU_PAL, faHairPal(JUB_H), { i: '#f4a028' }), ramps: Object.assign({}, JU_R, faSkin(1), { boot: ['#5a3024', '#a8684c', '#dca078', '#f0c49c'] }) });
JUB.headM = ['......333.........', '....RR4443........', '...RrR34443.......', '..333344454433....', '..3344455554443...', '.33445544444443...', '.33444433444433...', '.3344S33443S443...', '.2344SS334SS443...', '.2334SSS3SSS4S3...', '.233SSSSSSSSSS3...', '.223SeeSSSSeeS....', '.2.3SiwSSSSiwS....', '...sSiiSSSTiiS....', '...sSxSSSSSxSs....', '....asSSSSSSs.....', '......asSSs.......', '.......sSSs.......'];
JUB.head = ['.'];
JUB.torso = juT({ 0: '.....1sSSs1.....', 1: '...12RSSSSR21...', 2: '...123RSSR321...', 3: '...1233RWR321...', 4: '...12333RW321...', 5: '...123333RW21...', 6: '...1234433RW1...', 7: '...1234443321...', 8: '...1234443321...', 9: '..rRRRRRRRRRRr..', 10: '..rRRRRRRRRRRr..', 11: '..rRRGRRRRRRRr..' });
rbLook('juB', 'The Tumbler', JUB, {
  idle: { ff: 7, fb: -6, lean: 1, tip: 0, rEx: 12, rEy: -26, rHx: 17, rHy: -35, lEx: -9, lEy: -24, lHx: -15, lHy: -30, act: 0 },
  act: { air: 30, ff: 22, ffy: 10, fb: -22, fby: 12, lean: 2, tip: 0, rEx: 11, rEy: -34, rHx: 20, rHy: -39, lEx: -9, lEy: -35, lHx: -17, lHy: -43, act: 1 },
}, Object.assign({ rim: '#ffd8cc' }, B5P), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(JUB, p, R, G, ch, { arm: 'skin', armF: 'skinF', thigh: 'coral', thighF: 'coral', shin: 'coral', shinF: 'coral', boot: 'boot',
    back() {
      const t = faOn(p, G, -4, -17); faHair(JUB_H, rbCurve(t, a ? 196 : 148, 14, 3.5, a ? 0.12 : 0.72, a ? 16 : 10, 0.4), u => 3.6 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)), 0.6), 3, { ends: [0.9, 1, 0.94], shine: 0.24 });
      const w = { x: -4 + G.lean * 0.4, y: G.hipY - 3 }; for (const [d, ph] of [[a ? 175 : 120, 0.4], [a ? 192 : 138, 1.9]]) { prPart(); prRibbon(rbCurve(w, d, 9, 2.8, a ? 0.1 : 0.55, 13, ph), 1.7, 2.2, R.coral, { phase: ph }); }
    },
    mid() {
      // the trousers: wide to the shin, then gathered, with cream stripes that follow the leg
      for (const [L, r, rf] of [[G.back, 'inkF', 1], [G.front, 'ink', 0]]) { const m = rbMix(L.K, L.F, 0.62); prPart(); prCap(L.H, L.K, 3.6, 4.6, R[r]); prPart(); prCap(L.K, m, 4.6, 2.4, R[r]); for (const s of [-1.8, 1.4]) { rbFold(rbOff(L.H, s * 0.7, 1), rbOff(L.K, s, 0), rf ? R.cream.m : R.cream.l); rbFold(rbOff(L.K, s, 0), rbOff(m, s * 0.5, 0), rf ? R.cream.m : R.cream.l); } prPart(); prNoRim(); prCap(rbOff(m, -1.6, 0.6), rbOff(m, 1.6, 0.6), 1, 1, R.gold); }
    },
    front() {
      { const s = rbOff(G.sR, 0, 0), e = rbMix(s, G.elR, 0.42); prPart(); prCap(s, e, 2.7, 2.6, R.ink); }
      for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { prPart(); prNoRim(); prCap(rbMix(e, q, 0.3), rbMix(e, q, 0.85), 1.9, 1.7, R.cream); juStripe(rbMix(e, q, 0.3), rbMix(e, q, 0.85), R, 'coral', 2, 1.4); prPart(); prNoRim(); prEll(q, 1.8, 1.7, R.skin); }
      faHead(p, G, ch, JUB.headM, 8, 18);
      if (!a) juSky([{ k: 'plate', x: 20, y: -49, a: -6, v: [0, -1] }, { k: 'torch', x: 30, y: -76, a: -110, v: [0.3, -1] }, { k: 'feather', x: 14, y: -99, a: -20 }, { k: 'chair', x: -14, y: -96, a: 32, v: [1, 0.3] }, { k: 'ball', x: -32, y: -76, v: [0.5, 0.9] }, { k: 'knife', x: -26, y: -48, a: 78, v: [0.1, 1] }], R);
      else { juSky([{ k: 'knife', x: 44, y: -62, a: 10, v: [1, 0.15] }, { k: 'knife', x: 40, y: -76, a: -2, v: [1, 0] }, { k: 'knife', x: 41, y: -48, a: 24, v: [1, 0.4] }, { k: 'torch', x: 12, y: -112, a: 200 }, { k: 'iron', x: -10, y: -118, v: [0.7, -0.4] }, { k: 'brolly', x: -38, y: -108, a: -22 }], R); }
    },
  });
});

// ---------------------------------------------------------------- C. THE LITTLE STAR
// Small and neat: cream-blond hair in a bob, a huge ruffled collar like an open flower, a short cape of diamonds, round shorts, one long sock and one short.
const JUC_H = ['#8a6c68', '#c4a490', '#ecd4b4', '#fff0d4', '#ffffff'];
const JUC = Object.assign({}, B5TALL, { hip: 17, sh: 10.6, thigh: 8, shin: 8.6, headUp: 27.8, pal: Object.assign({}, FA_FACE, JU_PAL, faHairPal(JUC_H), { i: '#e0405c' }), ramps: Object.assign({}, JU_R, faSkin(0)) });
JUC.headM = ['.......R..........', '......RGR.........', '.....R3R33........', '...334444433......', '..33445554443.....', '.3344555455443....', '.33455444444543...', '334454434443443...', '334443S4443S4443..', '23434SS344SS3443..', '2334SSSS4SSSS343..', '2334SeeSSSSeeS43..', '2334SiwSSSSiwS43..', '2334SiiSSSTiiS43..', '23344xSSSSSxS343..', '.23443sSSSSs333...', '..2333asSSs333....', '.......sSSs.......'];
JUC.head = ['.'];
JUC.torso = juT({ 6: '..1234G44G4321..', 8: '..1234G44G4321..', 10: '..rRRRRRRRRRRr..', 11: '..rRRRRGRRRRRr..' });
rbLook('juC', 'The Little Star', JUC, {
  idle: { ff: 3, fb: -3, lean: 0, tip: 8, rEx: 9, rEy: -22, rHx: 14, rHy: -29, lEx: -8, lEy: -22, lHx: -13, lHy: -28, act: 0 },
  act: { ff: 5, fb: -5, lean: 0, tip: 0, rEx: 7, rEy: -36, rHx: 8, rHy: -46, lEx: -6, lEy: -36, lHx: -8, lHy: -46, act: 1 },
}, Object.assign({ rim: '#ffd8cc' }, B5P, { tall: 54 }), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(JUC, p, R, G, ch, { arm: 'ink', armF: 'inkF', thigh: 'skin', thighF: 'skinF', shin: 'cream', shinF: 'coral', boot: 'coral',
    back() {
      const s = { x: G.sR.x + 2, y: G.sR.y }, P = a ? [rbOff(s, -5, 1), rbOff(s, 7, 1), rbOff(s, 13, 15), rbOff(s, 0, 19), rbOff(s, -13, 14)] : [rbOff(s, -5, 0), rbOff(s, 6, 0), rbOff(s, 12, 20), rbOff(s, 6, 17), rbOff(s, 0, 21), rbOff(s, -7, 17), rbOff(s, -14, 20)];
      prPart(); prPoly(P, R.ink, 0.9); for (let y = 0; y < 5; y++) for (let x = -4; x <= 4; x++) if ((x + y) % 2 === 0) { const q = rbOff(s, x * 3.1, 3 + y * 3.6); prArtOnly(q, R.cream.l, R.cream.m); }
    },
    mid() { const h = { x: G.lean * 0.2, y: G.hipY }; for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.H, 0, -0.5), rbMix(L.H, L.K, 0.55), 4.2, 4.2, R[L === G.front ? 'ink' : 'inkF']); for (const s of [-2, 1.4]) rbFold(rbOff(L.H, s, -3), rbOff(rbMix(L.H, L.K, 0.8), s * 1.3, 0), R.cream.l); prPart(); prNoRim(); prCap(rbOff(rbMix(L.H, L.K, 0.86), -2, 0), rbOff(rbMix(L.H, L.K, 0.86), 2, 0), 0.8, 0.8, R.cream); } },
    front() {
      for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { prPart(); prNoRim(); prEll(rbMix(e, q, 0.7), 2.7, 2.3, R.cream); prPart(); prNoRim(); prEll(q, 1.8, 1.7, R.skin); }
      // the collar: one big soft star lying on the shoulders, a gold bell on each point
      const n = { x: G.lean * 0.9, y: G.sR.y + 1.6 }, S = []; for (let i = 0; i < 14; i++) { const t = (90 + i * 360 / 14) * D2R, q = i % 2 ? 7.5 : 14.5; S.push({ x: n.x + Math.cos(t) * q, y: n.y + 1 + Math.sin(t) * q * 0.5 }); }
      prPart(); prPoly(S, R.coral, 0.5); for (let i = 0; i < 14; i += 2) rbFold(rbMix(n, S[i], 0.4), rbMix(n, S[i], 0.92), R.cream.l); for (let i = 0; i < 14; i += 2) if (S[i].y > n.y - 3) { prPart(); prNoRim(); prEll(rbOff(S[i], 0, 0.8), 1.5, 1.5, R.gold); }
      faHead(p, G, ch, JUC.headM, 8, 18);
      if (a) {
        // everything so far turned over: they're standing on their hands
        faFlip(0, 0); const f = { x: 5, y: G.front.F.y }, top = -Math.abs(-G.handY || -62);
        faStroke(faCurve([[-26, -58], [-22, -84], [10, -88], [30, -70]]), 3.2, R.glow, {});
        juSky([{ k: 'iron', x: 9, y: -68 }, { k: 'plate', x: -13, y: -68, a: 24, v: [-0.3, -1] }, { k: 'torch', x: 34, y: -88, a: -30, v: [1, -0.5] }, { k: 'chair', x: 16, y: -108, a: 24, v: [0.5, -0.8] }, { k: 'ball', x: -14, y: -108, v: [0.3, -1] }, { k: 'feather', x: -38, y: -92, a: 24 }], R);
      } else juSky([{ k: 'ball', x: 17, y: -42, v: [0.1, -1] }, { k: 'knife', x: 26, y: -64, a: -76, v: [0.2, -1] }, { k: 'brolly', x: 20, y: -90, a: 12 }, { k: 'feather', x: -6, y: -98, a: -14 }, { k: 'torch', x: -27, y: -80, a: 130, v: [0.6, 0.7] }, { k: 'plate', x: -20, y: -48, a: 20, v: [0.1, 1] }], R);
    },
  });
});
// two pixels of a diamond, only on the part just drawn
function prArtOnly(c, a, b) { const f = (x, y, q) => { const X = Math.floor(c.x - PR.ox) + x, Y = Math.floor(c.y - PR.oy) + y, i = Y * PR.SW + X; if (PR.id[i] === PR.cur) PR.col[i] = q; }; f(0, -1, a); f(-1, 0, a); f(0, 0, a); f(1, 0, b); f(0, 1, b); }
// turn everything drawn so far upside down, feet up, hands on the floor
function faFlip() {
  const { SW, w, h, col, id } = PR; let y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (col[y * SW + x]) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const fl = -PR.oy - 1, C = new Map(); for (let y = y0; y <= y1; y++) for (let x = 0; x < w; x++) { const i = y * SW + x; if (col[i]) { C.set((fl - (y - y0)) * SW + x, [col[i], id[i]]); col[i] = 0; id[i] = 0; } }
  for (const [i, [c, d]] of C) { col[i] = c; id[i] = d; }
}
