'use strict';
// PLAN 72, the Climber: three looks (2026-12-23). Dark clothes, one glow (the spring green of their ember), and a pack
// bigger than they are, hung with bits of every place they've been.   clA the Veteran   clB the Kid   clC the Long Road
// ...s: in the middle of a move (A Strap, B Leapfrog, C Light Feet with the pack on the ground)
const CL_PACK = { pack: ['#2a1810', '#5c3820', '#8a5c34', '#bc8a54'], flap: ['#38200f', '#74482a', '#a87242', '#d8a468'], strap: ['#150c08', '#2c1a12', '#4a3020', '#6c4a32'], roll: ['#4c1420', '#8c2c38', '#c8505a', '#f0988c'], shell: ['#1c3040', '#3c5c74', '#6c94a8', '#b0d4dc'], pot: ['#14161e', '#30343f', '#5a606e', '#a4acb8'], clay: ['#5c2414', '#9c4828', '#d07848', '#f0ac7c'], leaf: ['#1c5c2c', '#3ca048', '#84dc64', '#d0ffa0'],
  glow: ['#3c9c30', '#8cec4c', '#d0ff94', '#ffffff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], red: ['#5a101c', '#a02838', '#e85060', '#ffa89c'], blue: ['#183460', '#2c68b0', '#68b0f0', '#d0ecff'], white: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], steel: ['#343c54', '#7c88a8', '#ccd6ea', '#ffffff'] };
const clT = (cols, edit) => b5Torso(Object.assign({ a: 'q', A: 'Q', B: 'G' }, cols), edit);
// a plain sword with the ember's green down the middle
function clBlade(h, ang, L, R, w = 1.9) { const at = b5Ax(h, ang); prPart(); prCap(at(-5), at(1), 1, 1.1, R.wood); prPart(); prCap(at(1.5, -3), at(1.5, 3), 1, 1, R.gold); prPart(); prPoly([at(2, -w), at(L - 4, -w), at(L, 0), at(L - 4, w), at(2, w)], R.steel); prLine(at(4), at(L - 4), R.glow.m, true); prLine(at(4, -w * 0.7), at(L - 5, -w * 0.7), R.steel.h, true); return at; }
const clEmber = (c, R, n = 7, r = 9, s = 1) => { for (let i = 0; i < n; i++) { const a = i * 137 * D2R, q = r * Math.sqrt((i + 1) / n); rbSpeck({ x: c.x + Math.cos(a) * q, y: c.y + Math.sin(a) * q * s }, i % 3 ? R.glow.m : R.glow.l, i % 4 ? 0 : 1); } };

// ---------------------------------------------------------------- A. THE VETERAN
// Tanned, chestnut hair going grey at the front, tied in a stub. Goggles pushed up, a big teal coat with a cream fur collar.
const CLA_H = ['#3a1a14', '#6c3420', '#9c5430', '#c88050', '#ecb888'];
const CLA = Object.assign({}, B5TALL, { hip: 18, thigh: 8.4, shin: 9, headUp: 29,
  pal: Object.assign({}, FA_TAN, faHairPal(CLA_H), { i: '#3c8c30', g: '#241810', G: '#4cb83c', L: '#d8ffb0', W: '#e8e4e4', J: '#b8b0b4', c: '#0c2028', C: '#163840', d: '#23555c', D: '#3a7c80', q: '#38200f', Q: '#74482a', o: '#8a5c34', F: '#f4ead4', f: '#c4ac8c' }),
  ramps: Object.assign({}, CL_PACK, faSkin(1), { cloth: ['#0c2028', '#163840', '#23555c', '#3a7c80'], clothF: ['#08161c', '#102a30', '#1a4046', '#2a5c60'], fur: ['#8c7458', '#c4ac8c', '#f4ead4', '#ffffff'], trous: ['#1c1410', '#3a2a20', '#584234', '#7a6048'], boot: ['#120c0a', '#2c1c14', '#4c3424', '#6c503a'] }) });
CLA.headM = ['......33443.......', '....334454433.....', '...33445555443....', '..334455W5444433..', '..3ggggggWggggg3..', '.33gGLLgggGLLgg3..', '.33gGGLgggGGLgg...', '.334ggg4W4ggg433..', '.2344S44WW4S44S3..', '.2334SS4SW4SS4S...', '.233sSeeSSSSeeS...', '.223sSiwSSSSiwS...', '.22.sSiiSSSTiiS...', '.2..sSxSSSSSSxs...', '....asSSSSSSSs....', '.....asSSSSSs.....', '.......sSSs.......', '.......sSSs.......'];
CLA.head = CLA.headM;
CLA.torso = clT({ 1: 'c', 2: 'C', 3: 'd', 4: 'D' }, { 8: '..123443344321..', 9: '..123443344321..', 10: '..aAAAAAAAAAAa..', 11: '..aAABBAAAAAAa..', 12: '..123443344321..', 13: '.12344433444321.', 14: '.12344433444321.', 15: '.12344433444321.' });
rbLook('clA', 'The Veteran', CLA, {
  idle: { ff: 6, fb: -5, lean: 1, tip: 0, rEx: 7, rEy: -23, rHx: 11, rHy: -17, lEx: 4, lEy: -24, lHx: 7, lHy: -27, wa: 66, act: 0 },
  act: { air: 17, ff: 11, ffy: 3, fb: -9, fby: -4, lean: 4, tip: 8, rEx: 17, rEy: -41, rHx: 11, rHy: -58, lEx: -12, lEy: -41, lHx: -6, lHy: -58, wa: 60, act: 1 },
}, Object.assign({ rim: '#e4ffc8' }, B5P, { tall: 58 }), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(Object.assign({}, CLA, { head: ['.'] }), p, R, G, ch, { arm: 'cloth', armF: 'clothF', thigh: 'trous', thighF: 'trous', shin: 'boot', boot: 'boot', skirt: { r: 'cloth', len: 7, flare: 3.5 },
    back() {
      if (!a) faPack({ x: -4 + G.lean, y: G.sR.y + 9 }, 0, 1.12, R, { lamp: 1, shell: 1, pot: 1, plant: 1, pole: 1, charms: 5, lampY: 2 });
      const t = faOn(p, G, -7, -12); faHair(CLA_H, rbCurve(t, a ? 215 : 160, 6, 2, a ? 0 : 0.3, 8), u => 2.4 * (1 - u * 0.55), 2);
    },
    mid() { if (!a) for (const s of [G.sR, G.sL]) { prPart(); prNoRim(); prCap(rbOff(s, 0, -1), rbOff(s, s === G.sR ? 1 : 0, 11), 1.3, 1.2, R.flap); } },
    front() {
      // the collar, over everything, then her head on top of it
      const n = { x: G.lean * 0.9, y: G.sR.y - 2 }; for (const [x, y, r] of [[-6.5, 0, 3], [6.5, 0, 2.8], [-3.6, 1.8, 3], [3.8, 1.8, 2.9], [0, 2.6, 3]]) { prPart(); prNoRim(); prEll(rbOff(n, x, y), r, r * 0.86, R.fur); }
      faHead(p, G, ch, CLA.headM, 8, 18);
      for (const [e, h] of [[G.elR, G.hand]]) { const q = rbMix(e, h, 0.72); prPart(); prNoRim(); prEll(q, 2.6, 2.4, R.fur); }
      if (a) {
        const h = rbMix(G.hand, G.handL, 0.5), k = faPack({ x: h.x + 3, y: h.y - 9 }, -80, 1.12, R, { charms: 5, lamp: 1, lampY: 14, plant: 0 });
        for (const [s, e, q] of [[G.sL, G.elL, G.handL], [G.sR, G.elR, G.hand]]) { castArm(rbOff(s, s === G.sR ? 9 : -9, 1), e, q, R.cloth, R.skin, 1.9); prPart(); prNoRim(); prEll(rbMix(e, q, 0.72), 2.6, 2.4, R.fur); prPart(); prNoRim(); prEll(q, 1.8, 1.8, R.skin); }
        faStroke(faCurve([[-66, -60], [-62, -118], [-6, -142], [44, -116]]), 7, R.glow, { taper: 1 });
        for (const [x, y] of [[-40, -72], [-48, -62], [-34, -58]]) rbSpeck({ x, y }, R.gold.l, 1);
      }
    },
    held() { if (!a) clBlade(rbOff(G.hand, 0, 0), p.wa, 24, R, 2.3); },
  });
});

// ---------------------------------------------------------------- B. THE KID
// Straw hair in every direction, a scarf the green of the ember, a mustard poncho and bare knees. The pack is twice them.
const CLB_H = ['#7a4c14', '#b88028', '#e8b848', '#ffe07c', '#fff8cc'];
const CLB = Object.assign({}, B5TALL, { hip: 15.5, sh: 11, thigh: 7.2, shin: 7.8, headUp: 28.4,
  pal: Object.assign({}, FA_FACE, faHairPal(CLB_H), { i: '#48a838', c: '#24140c', C: '#4c2c14', d: '#8a5418', D: '#c8882c', q: '#38200f', Q: '#74482a', o: '#8a5c34', p: '#f4e4c8', P: '#c89c60', b: '#ffffff' }),
  ramps: Object.assign({}, CL_PACK, faSkin(0), { cloth: ['#4c2c14', '#8a5418', '#d0902c', '#f8c860'], clothF: ['#301c0e', '#5c3812', '#94641e', '#b88838'], dark: ['#10141c', '#20283a', '#36425a', '#56668a'], scarf: ['#1c5c2c', '#38a044', '#7ce060', '#ccff9c'], boot: ['#20100a', '#4a2818', '#7a4828', '#a87048'], sock: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'] }) });
CLB.headM = ['..4....34....4....', '..34..3443..443...', '...3434554344433..', '.443455555544443..', '..34455555544444..', '.334555555555443..', '3344544554454433..', '.334445444544S433.', '.2344S444S44SS43..', '.2334SS4SSS4SSS3..', '.233sSeeSSSSeeS...', '.2.3sSiwSSSSiwS...', '...2sSiiSSSTiiS...', '....sSxSSSSSSxs...', '....asSSSSSSSs....', '.....asSSSSSs.....', '.......sSSs.......', '.......sSSs.......'];
CLB.head = ['.'];
CLB.torso = clT({ 1: 'C', 2: 'd', 3: 'D', 4: 'D' });
rbLook('clB', 'The Kid', CLB, {
  idle: { ff: 5, fb: -5, lean: 2, tip: 0, rEx: 7, rEy: -18, rHx: 8, rHy: -23, lEx: 5, lEy: -19, lHx: 9, lHy: -22, act: 0 },
  act: { air: 20, ff: 26, ffy: 17, fb: -3, fby: 7, lean: -9, tip: -8, rEx: 7, rEy: -31, rHx: 13, rHy: -37, lEx: -4, lEy: -31, lHx: -9, lHy: -38, act: 1 },
}, Object.assign({ rim: '#e4ffc8' }, B5P, { tall: 54 }), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(CLB, p, R, G, ch, { arm: 'dark', armF: 'dark', thigh: 'dark', thighF: 'dark', shin: 'skin', shinF: 'skinF', boot: 'boot',
    back() {
      if (a) faPack({ x: 12, y: -92 }, 24, 1.35, R, { lamp: 1, pot: 1, charms: 6, shell: 1, lampY: 6 });
      else faPack({ x: -2, y: G.sR.y + 3 }, 6, 1.42, R, { lamp: 1, shell: 1, pot: 1, plant: 1, pole: 1, charms: 6, lampY: -2 });
      const n = { x: G.sR.x, y: G.sR.y }; for (const [d, ph] of [[a ? 200 : 150, 0.4], [a ? 215 : 168, 1.7]]) { prPart(); prRibbon(rbCurve(n, d, 8, 3, a ? 0 : 0.35, 14, ph), 2.4, 1.6, R.scarf, { phase: ph }); }
    },
    front() {
      // the poncho: a soft bell over the arms, with a cream zigzag round the hem
      const n = { x: G.lean, y: G.sR.y - 1 }, h = { x: 0, y: G.hipY + 2 }, w = a ? 10.5 : 11.5;
      const lift = a ? -3 : 0, P = [rbOff(n, -5, 0), rbOff(n, 5, 0), rbOff(h, w - 1, -3 + lift), rbOff(h, w - 3, 0 + lift), rbOff(h, 0, 2.5), rbOff(h, -w + 2, 0 + lift), rbOff(h, -w, -3 + lift)];
      prPart(); prPoly(P, R.cloth, 1); rbFold(rbOff(n, -2, 4), rbOff(h, -5, 0), R.cloth.m); rbFold(rbOff(n, 2, 4), rbOff(h, 5, 0), R.cloth.m); rbFold(rbOff(n, 0, 4), rbOff(h, 1, 1), R.cloth.h);
      for (let i = -w + 2; i <= w - 2; i++) { const y = -3 + (1 - Math.abs(i) / w) * 2.6 + lift * Math.abs(i) / w + (Math.abs(Math.round(i)) % 4 < 2 ? 0 : -1); prDot(rbOff(h, i, y), R.white.l); prDot(rbOff(h, i, y - 4), R.glow.m); }
      for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { prPart(); prCap(rbMix(e, q, 0.25), q, 1.7, 1.5, R.dark); prPart(); prNoRim(); prEll(q, 1.7, 1.6, R.skin); }
      if (!a) for (const s of [-4.5, 4.5]) { prPart(); prNoRim(); prCap(rbOff(n, s, 1), rbOff(n, s + (s > 0 ? 1.6 : 0.5), 10), 1.3, 1.2, R.flap); }
      for (const [x, y, r] of [[-5, 1, 3], [5, 1, 3], [0, 2.4, 3.6]]) { prPart(); prNoRim(); prEll(rbOff(n, x, y), r + 0.8, r * 0.78, R.scarf); }
      faHead(p, G, ch, CLB.headM, 8, 18);
      // the plaster on the nose is in the head map; socks over the boots
      for (const L of [G.front, G.back]) { const q = rbMix(L.K, L.F, 0.6); prPart(); prNoRim(); prCap(q, rbMix(L.K, L.F, 0.72), 2, 2, R.sock); }
      if (a) { const L = G.front, f = L.F; prPart(); prCap(rbMix(L.H, L.K, 0.6), L.K, 2.6, 2.2, R.dark); prPart(); prCap(L.K, rbMix(L.K, f, 0.6), 2, 1.8, R.skin); prPart(); prNoRim(); prCap(rbMix(L.K, f, 0.55), rbMix(L.K, f, 0.72), 2.1, 2.1, R.sock); prPart(); prCap(rbMix(L.K, f, 0.8), rbOff(f, 1, 0), 2.1, 2, R.boot); prPart(); prCap(rbOff(f, 1.4, 1.6), rbOff(f, 1.8, -4.4), 1.7, 1.4, R.boot);
        faStroke(faCurve([[-12, 0], [16, 8], [34, -12], [f.x + 7, f.y - 7]]), 4.6, R.glow, { taper: 1, side: -1 });
        for (const [x, y] of [[7, -11], [12, -6], [11, 2]]) rbSpeck({ x: f.x + x, y: f.y + y }, R.glow.l, 1); }
    },
  });
});

// ---------------------------------------------------------------- C. THE LONG ROAD
// Slim, black hair in one plait to the waist, a white half-cloak, a headband. The pack is tall and tidy. The sword is plain and long.
const CLC_H = ['#090a14', '#161a2e', '#272d4a', '#4a5480', '#98a6dc'];
const CLC = Object.assign({}, B5TALL, { hip: 20, headUp: 30,
  pal: Object.assign({}, FA_FACE, faHairPal(CLC_H), { i: '#50b83c', c: '#0a0c14', C: '#181c2a', d: '#2a3046', D: '#424c6a', q: '#1c5c2c', Q: '#3ca048', G: '#f0c048', v: '#38a044', V: '#8cec4c' }),
  ramps: Object.assign({}, CL_PACK, faSkin(0), { cloth: ['#0a0c14', '#181c2a', '#2a3046', '#424c6a'], clothF: ['#06080e', '#10131e', '#1e2334', '#30384e'], cloak: ['#7c84a0', '#b8c0d4', '#eef0f4', '#ffffff'], lining: ['#1c5c2c', '#38a044', '#7ce060', '#ccff9c'], boot: ['#120c0a', '#2c1c14', '#4c3424', '#6c503a'], roll: ['#1c3040', '#3c5c74', '#6c94a8', '#b0d4dc'] }) });
CLC.headM = ['......33333.......', '....233333332.....', '...23334443332....', '..2333444443332...', '..23344555444332..', '..23455544555432..', '.223444334433443..', '.223343334333433..', '.23334S333S33443..', '.2334SS233SS3433..', '.223SSSS2SSSS332..', '.222SeeSSSSeeS2...', '.222SiwSSSSiwS2...', '.222SiiSSSTiiS2...', '.22.sSxSSSSSxs2...', '.22..asSSSSSs.2...', '.2.....sSSs.......', '.......sSSs.......'];
CLC.head = ['.'];
CLC.torso = clT({ 1: 'c', 2: 'C', 3: 'd', 4: 'D' }, { 0: '.....1sSSs1.....', 1: '...12VSSSSV21...', 2: '..1223VSSV3221..', 3: '..12334VV43321..', 4: '.12334444443321.' });
rbLook('clC', 'The Long Road', CLC, {
  idle: { ff: 5, fb: -4, lean: 0, tip: 0, rEx: 7, rEy: -25, rHx: 11, rHy: -21, lEx: 4, lEy: -26, lHx: 6, lHy: -31, wa: 98, act: 0 },
  act: { ff: 18, fb: -15, fby: 5, drop: 7, lean: 14, tip: 16, rEx: -5, rEy: -26, rHx: -13, rHy: -21, lEx: 14, lEy: -26, lHx: 20, lHy: -31, wa: 168, act: 1 },
}, Object.assign({ rim: '#e4ffc8' }, B5P), (p, R, G, ch) => {
  const a = p.act;
  b5Fair(CLC, p, R, G, ch, { arm: 'cloth', armF: 'clothF', thigh: 'cloth', thighF: 'clothF', shin: 'boot', boot: 'boot',
    back() {
      if (a) { const k = faPack({ x: -50, y: -20 }, -8, 1.15, R, { lamp: 1, shell: 1, plant: 1, pole: 1, charms: 5, lampY: 4 });
        for (const [x0, d, n] of [[-78, 176, 5], [-52, 6, 7], [-66, 40, 3]]) { let q = { x: x0, y: -1 }; for (let i = 0; i < n; i++) { const e = { x: q.x + Math.cos(d * D2R) * 5, y: Math.min(8, q.y + (i % 2 ? -1.4 : 2.4)) }; faThreadDark(q, e, R); q = e; } } }
      else faPack({ x: -3, y: G.sR.y + 8 }, 2, 1.18, R, { lamp: 1, shell: 1, plant: 1, pole: 1, charms: 5, lampY: 4 });
      // the plait: beads of hair with a green tie
      const P = rbCurve(faOn(p, G, -6, -8), a ? 172 : 112, 12, 2.7, a ? 0.12 : 0.8, a ? 14 : 5, 0.5); prPart(); prChain(P, P.map((q, i) => (i % 2 ? 2.5 : 1.8) * (1 - i / 18)), R.hairR); prPart(); prNoRim(); prEll(P[10], 1.6, 1.6, R.glow); faHair(CLC_H, [P[10], rbOff(P[11], 0, 0), rbCurve(P[11], a ? 172 : 100, 3, 2)[2]], u => 1.8 * (1 - u * 0.8), 1);
      const s = rbOff(G.sL, 0, -1); prPart(); prRibbon(rbCurve(s, a ? 178 : 100, 9, 3, a ? 0.15 : 0.5, 9, 1.2), 5, 6, R.lining, { phase: 1.2 });
    },
    mid() {
      const s = rbOff(G.sR, 3, -1); for (const q of [G.sR, G.sL]) if (!a) { prPart(); prNoRim(); prCap(rbOff(q, 0, -1), rbOff(q, 0.6, 11), 1.2, 1.1, R.flap); }
      prPart(); prRibbon(rbCurve(rbOff(s, -4, 1), a ? 176 : 104, 9, 3.2, a ? 0.12 : 0.4, 8, 0.2), 5.5, 7, R.cloak, { phase: 0.2 }); prPart(); prNoRim(); prCap(rbOff(G.sR, -2, 0), rbOff(G.sL, 1, 0), 2.7, 2.4, R.cloak); prPart(); prNoRim(); prEll(rbOff(G.sL, 0, 1.4), 1.7, 1.7, R.gold);
    },
    held() { if (!a) { clBlade(rbOff(G.hand, 0.6, -1), p.wa, 22, R, 1.7); } },
    front() {
      faHead(p, G, ch, CLC.headM, 8, 18);
      if (a) { const at = clBlade(G.hand, p.wa, 38, R, 1.7); prPart(); prNoRim(); prEll(G.hand, 1.8, 1.7, R.skin);
        // the line he leaves: one long low green stroke with holes in it, and three footprints
        faStroke(faCurve([[-44, -26], [-20, -4], [14, -2], [46, -26]]), 4.4, R.glow, { taper: 1, side: -1 });
        for (const x of [-8, -26, -44]) for (let k = -3; k <= 3; k++) rbSpeck({ x: x + k, y: 3 }, k % 2 ? R.glow.m : R.glow.l); }
    },
  });
});
function faThreadDark(a, b, R) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)); for (let k = 0; k <= n; k++) { const q = rbMix(a, b, k / n); rbSpeck(q, R.pot.d, 0); rbSpeck(rbOff(q, 0, 1), R.pot.m, 0); } }
CLC.ramps.hairR = CLC_H.slice(0, 4);
