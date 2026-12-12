'use strict';
// Three looks for the user's greatsword man (2026-12-10, from their sketch: "a dude who wields a greatsword and keeps it
// on their shoulders, and has an aura of ash around him, can be electrically charged"; "can be a stormdancer with the
// greatsword too"). For act 2, the Storm Ridge: either the Storm Dancer (dancing with the sword on the wind) or the
// Thunder Knight's look (plan 25 2.7). Not loaded by the game: tools/knight.html stands them beside the hero.
// Needs tools/storm-concept.js loaded first (stRig, stP, stFree, ST_R).
//
//  A · THE PILGRIM: one of the ash people grown huge. Burnt wraps and a deep hood, the lower face wrapped, ember eyes.
//      A broad notched cleaver of a sword, black iron with a glowing crack down it, carried across the back of the
//      neck with both wrists hooked over it like a yoke. Ash pours off him and drifts up.
//  B · THE STORMBORNE (the user's sketch): bare-headed, long ash-grey hair lifted by the static, a long dark coat open
//      over a wrapped chest. One hand on the hilt at the front shoulder, the blade resting along the shoulders and
//      reaching far out behind him, longer than he is tall. The ash round him is a dark cloud with white-blue sparks
//      jumping in it.
//  C · THE STORM KNIGHT: plate gone to rust, scorch marks branching over it like ferns, a closed helm whose slit glows
//      white-blue. The sword rests on the near pauldron, angled up behind. Ash smokes off the plates, charged.
// Each has two poses: idle (the carry) and spin (dancing: the sword swung out flat at arm's length, the body turned
// with it, the back foot off the ground).

Object.assign(ST_R, {
  wrap: ['#0e0c0a', '#1e1a16', '#322c24', '#4c4436'],
  wrapF: ['#090807', '#141210', '#221e1a', '#36302a'],
  ash: ['#141210', '#2a2622', '#46403a', '#6a625a'],
  blackIron: ['#060607', '#121216', '#22222a', '#3e3e4a'],
  steel: ['#0c1018', '#2a3442', '#566478', '#b8cce4'],
  rust: ['#1a0c08', '#3e1e10', '#6a3418', '#9a5a2c'],
  plate: ['#0a0a0c', '#1a1a20', '#2e2e36', '#4a4a56'],
  hair: ['#2a2a2e', '#4e4e56', '#7a7a86', '#b4b4c0'],
  coatK: ['#08080a', '#121218', '#1e1e28', '#30303e'],
  cloth2: ['#14100e', '#261e18', '#3a2e24', '#544436'],
});

const KGA = stRamps({ h: '#0a0908', H: '#1e1a16', J: '#322c24', s: '#1a1412', S: '#2e2420', E: '#f47a1c', e: '#ffd070', w: '#14120f', W: '#2a251f' },
  { hip: 32, sh: 19, headUp: 38, thigh: 16, shin: 16, arm: [15, 15] });
KGA.head = [
  '................',
  '.....hhhhhh.....',
  '....hHHHHHHhh...',
  '...hHHHHHJJJHh..',
  '...hHHHHJJJJJHh.',
  '...hHHHHhhhhhJh.',
  '...hHHHhsSSSShh.',
  '...hHHHhsSEsSEh.',
  '...hHHHhsSSSSSh.',
  '...hHHHhwWWWWWw.',
  '...hHHHhwWwWWWw.',
  '....hHHhwwWWWww.',
  '....hhHhhwwwwh..',
  '.....hhhhhhhh...',
  '................',
  '................',
];
const KGB = stRamps({ g: '#2a2a2e', G: '#4e4e56', L: '#8a8a96', s: '#2a1e1a', S: '#4a3630', T: '#6a5048', b: '#140e0c', w: '#e8f2ff', E: '#7ab0ff', r: '#1e1210' },
  { hip: 31, sh: 19, headUp: 37, thigh: 15.5, shin: 15.5, arm: [15, 15] });
KGB.head = [
  '................',
  '..g...gg..g.....',
  '...gGGGGGGg.....',
  '..gGGLLLGGGGg...',
  '.gGGLLLLLGGsSs..',
  '.gGGGLGGGsSSTTs.',
  'gGGGGGGGsSSbbbs.',
  '.gGGGGGGsSSwEwT.',
  '..gGGGGGsSSSSTT.',
  '.gGGGGGGsSSSSSTs',
  '..gGGGGGGsSSrSs.',
  '...gGGGGGsSSSs..',
  '....gGGGGGsss...',
  '.....gGGG.......',
  '......gg........',
  '................',
];
const KGC = stRamps({ i: '#08080a', I: '#22222a', J: '#3a3a46', R: '#6a3418', k: '#050507', w: '#c8e2ff', W: '#ffffff' },
  { hip: 32, sh: 20, headUp: 38, thigh: 16, shin: 16, arm: [15.5, 15.5] });
KGC.head = [
  '................',
  '.....iiiiii.....',
  '....iIIIIIIii...',
  '...iIIIRRIIJIi..',
  '...iIIRRRRIJIIi.',
  '...iIIIIIIIJIIi.',
  '...iIIIIIIIJIIi.',
  '...iIIIIIkkkkkk.',
  '...iIIIIIkwWWwk.',
  '...iIIIIIkkkkkk.',
  '...iIIRIIIIJIIi.',
  '...iIIIIIIIJRIi.',
  '....iIIIIIIJIi..',
  '.....iiiiiiii...',
  '................',
  '................',
];

// ---------------------------------------------------------------- parts
// a greatsword from the near hand along its angle: grip back to -rb, guard at 0, blade out to rt. w half-width at the
// guard; o: taper, guard (half-length), notch (chips out of the edge), crack (an ember crack down the middle), edge
// (a bright edge colour), R2 the blade's ramp
function kgSword(at, rb, rt, w, R, o = {}) {
  const B = o.blade || R.steel, tl = o.tipLen ?? 8, taper = o.taper ?? 0.8, n = 16;
  prPart(); prCap(at(-rb), at(0), 1.2, 1.2, R.strap);
  for (let k = 2; k < rb; k += 3) prLine(at(-k, -1.2), at(-k + 1.5, 1.2), R.strap.d, true);          // (the wrap)
  prPart(); prEll(at(-rb - 1.6), 2, 2, o.pommel || R.iron);
  prPart(); prCap(at(1, -(o.guard || 6)), at(1, o.guard || 6), 1.2, 1.2, o.pommel || R.iron);
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const s = lerp(2.5, rt - tl, i / n), hw = lerp(w, w * taper, i / n);
    const chip = o.notch && hash2(i, 1, o.seed || 3) < o.notch ? 1.4 : 0;
    top.push(at(s, -hw + chip)); bot.push(at(s, hw - (o.notch && hash2(i, 2, o.seed || 3) < o.notch * 0.6 ? 1 : 0)));
  }
  const tip = o.square ? [at(rt, -w * taper * 0.9), at(rt, w * taper * 0.6)] : [at(rt, w * taper * 0.4)];
  prPart(); prPoly(top.concat(tip, bot.reverse()), B, 0.3);
  prLine(at(4, -w * 0.15), at(rt - tl - 2, -w * 0.12), B.d, true);          // (the fuller)
  prLine(at(3, -w + 0.6), at(rt - tl, -w * taper + 0.6), o.edge != null ? o.edge : B.h, true);          // (the edge)
  if (o.crack) for (let s = 6; s < rt - 10; s += 0.7) { const q = at(s, (hash2(Math.floor(s / 5), 9, 7) - 0.5) * 1.6 + 0.4); stFree(q.x, q.y, hash2(Math.round(s), 3, 7) < 0.3 ? R.ember.h : R.ember.l, true); }
}
// the aura: ash drifting up off him (behind him: only empty pixels), and for a charged one white-blue sparks in it
function kgAura(G, t, seed, charged) {
  const A = [PK('#3a3836'), PK('#55524e'), PK('#76726c'), PK('#9c9890')], B = [PK('#4a6aa8'), PK('#a8c8ff'), PK('#ffffff')];
  for (let i = 0; i < 130; i++) {
    const life = 3 + hash2(i, 1, seed) * 3, ph = ((t + hash2(i, 2, seed) * life) % life) / life;
    const x = (hash2(i, 3, seed) - 0.5) * 40 + G.lean + Math.sin(ph * 5 + i) * 3 + ph * 6, y = -4 - ph * 100 + hash2(i, 4, seed) * 10;
    if (ph > 0.85 && hash2(i, 5, seed) < 0.5) continue;
    // a flake: a small soft clump, its top lit, thinning out as it rises
    const c = A[Math.min(3, Math.floor((1 - ph) * 2.5 + hash2(i, 6, seed)))], big = ph < 0.5 && hash2(i, 7, seed) < 0.5;
    stFree(x, y, c); if (big) { stFree(x + 1, y, A[0]); stFree(x, y + 1, A[0]); stFree(x + 1, y + 1, A[0]); }
  }
  if (!charged) return;
  const k = Math.floor(t * 8);
  for (let j = 0; j < 8; j++) {
    let x = G.lean + (hash2(j, k, seed + 9) - 0.5) * 44, y = -10 - hash2(j, k + 1, seed + 9) * 80;
    for (let s = 0; s < 6; s++) { x += (hash2(j, s + k, seed + 11) - 0.5) * 4; y += (hash2(j, s + k, seed + 13) - 0.5) * 3; stFree(x, y, B[s < 2 ? 2 : 1]); }
  }
}
const kgP = o => stP(Object.assign({ ff: 7, fb: -7 }, o));
// the swing's trail: the path the blade swept through (from ra - arc to ra), a pale crescent fading behind the edge
function kgArc(G, p, cols, w) {
  if (!p.arc) return;
  // a flat sweep round the body seen from the side: the lower half of an ellipse at the grip's height, from behind
  // (old, faint) to in front (new, bright); a thin band near the tip's path, broken up
  const C = cols.map(PK), cx = G.lean, cy = G.hand.y + 2, rx = p.rt * 0.95, ry = p.rt * 0.2, k0 = clamp(p.arc / 180, 0, 1);
  for (let i = 0; i <= 90; i++) {
    const q = i / 90; if (q < 1 - k0) continue;
    const phi = Math.PI * (1 - q), fresh = (q - (1 - k0)) / Math.max(0.01, k0);
    for (let b = 0.5; b <= 1.04; b += 0.035) {
      const edge = b > 0.96;
      if (!edge && hash2(i, Math.round(b * 80), 43) > 0.3 + 0.7 * fresh * (b - 0.4)) continue;
      const x = cx + Math.cos(phi) * rx * b, y = cy + Math.sin(phi) * ry * b;
      stFree(x, y, C[Math.min(C.length - 1, Math.floor((1 - fresh) * (C.length - 0.01)) + (edge ? 0 : 1))], true);
    }
  }
}

// ---------------------------------------------------------------- A · the Pilgrim
ART.kgA = {
  rest: 'idle', facing: 'left', mass: 1.6, stride: 24, hitY: 44, hitX: 8, front: 7, tall: 96, face: { x: 5, y: -66 },
  poses: {
    // the yoke: the sword across the back of the neck, both wrists hooked over it
    idle: kgP({ rHx: 9, rHy: -50, lHx: -11, lHy: -51, ra: 181, rb: 6, rt: 74, tip: 4 }),
    // the spin: the sword out flat at arm's length, both hands on it, turned with it, the back foot up
    // the swing, danced: wound back low behind him, then swept flat through at the hip with the whole body, the
    // weight carried round into a turn that shows his back, the sword trailing; then up onto the shoulders again
    wind: kgP({ ff: 4, fb: -12, lean: -6, tip: 6, drop: 3, rHx: -6, rHy: -40, lHx: -12, lHy: -42, ra: 196, rb: 12, rt: 74 }),
    sweep: kgP({ ff: 14, fb: -10, fby: 4, lean: 6, tip: -4, drop: 4, rHx: 22, rHy: -40, lHx: 15, lHy: -40, ra: 8, rb: 12, rt: 74, arc: 150 }),
    follow: kgP({ ff: 10, fb: -6, fby: 8, lean: 3, tip: 2, drop: 2, fl: 0, rHx: 12, rHy: -42, lHx: 6, lHy: -42, ra: 176, rb: 12, rt: 74, arc: 60 }),
    spin: kgP({ ff: 14, fb: -10, fby: 4, lean: 6, tip: -4, drop: 4, rHx: 22, rHy: -40, lHx: 15, lHy: -40, ra: 8, rb: 12, rt: 74, arc: 150 }),
  },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { const s = v.flip ? -1 : 1; out.push({ x: v.x + s * 0, y: v.y - 60, r: 50, col: [255, 120, 50], a: 0.2 }); },
  draw(p, st, o = {}) {
    const ch = castRamps(KGA), R = KGA.R, G = stRig(KGA, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-130, -170, 130, 16);
    const yoke = p.ra > 90;
    castArm(G.sL, G.elL, G.handL, R.wrapF, R.wrap, 2.6);
    for (const L of [G.back, G.front]) castLeg(L, R.wrapF, R.wrap, { r: 3.6, boot: 0.3 });
    for (const L of [G.back, G.front]) for (const k of [0.25, 0.5, 0.75]) prLine({ x: lerp(L.K.x, L.F.x, k) - 2, y: lerp(L.K.y, L.F.y, k) }, { x: lerp(L.K.x, L.F.x, k) + 2, y: lerp(L.K.y, L.F.y, k) + 1 }, R.wrap.d, true);
    // the burnt wraps: a heavy body to the knees, ragged and singed at the hem
    prPart(); prPoly([{ x: ux - 11, y: y - 20 }, { x: ux + 10, y: y - 20 }, { x: ux + 12, y: y - 2 }, { x: G.front.K.x + 7, y: G.front.K.y + 3 }, { x: 4, y: G.front.K.y + 6 }, { x: 0, y: G.front.K.y + 2 }, { x: -5, y: G.front.K.y + 7 }, { x: -9, y: G.back.K.y + 3 }, { x: G.back.K.x - 8, y: G.back.K.y + 6 }, { x: ux - 13, y: y + 2 }], R.wrap, 0.7);
    prStrokes(R.wrap, Math.PI / 2 + 0.25, { len: 12, wid: 1, seed: 21, clump: 0.2 });
    for (const [x, yy] of [[5, -14], [-4, -12], [-12, -16]]) prDot({ x, y: yy + G.front.K.y + 18 }, R.ember.d);
    // straps crossing the chest, a rope belt
    prPart(); prCap({ x: ux - 10, y: y - 20 }, { x: ux + 9, y: y - 2 }, 1.2, 1.2, R.rope);
    prPart(); prCap({ x: ux - 12, y: y + 1 }, { x: ux + 12, y: y + 1 }, 1.4, 1.4, R.rope);
    // the hood's mantle over the shoulders, wide
    prPart(); prPoly([{ x: ux - 15, y: y - 14 }, { x: ux - 10, y: y - 24 }, { x: ux + 9, y: y - 24 }, { x: ux + 14, y: y - 14 }, { x: ux + 7, y: y - 11 }, { x: ux, y: y - 14 }, { x: ux - 8, y: y - 11 }], R.wrap, 0.5);
    prStrokes(R.wrap, 1.3, { len: 7, wid: 1, seed: 23 });
    if (yoke) kgSword(G.rod, p.rb, p.rt, 5.5, R, { blade: R.blackIron, notch: 0.3, crack: true, square: true, taper: 0.95, tipLen: 2, guard: 5, seed: 5, edge: R.ash.h });
    castHead(KGA, G, KGA.head, ch, p.tip);
    kgArc(G, p, ['#fff0c0', '#ffb040', '#f47a1c', '#b83208', '#5a1806'], 5);
    if (!yoke) kgSword(G.rod, p.rb, p.rt, 5.5, R, { blade: R.blackIron, notch: 0.3, crack: true, square: true, taper: 0.95, tipLen: 2, guard: 5, seed: 5, edge: R.ash.h });
    castArm(G.sR, G.elR, G.hand, R.wrap, R.wrap, 2.8);
    kgAura(G, t, 31, false);
    sprKeep(st, true, o.tint, '#ffc890');
  },
};

// ---------------------------------------------------------------- B · the Stormborne (the sketch)
ART.kgB = {
  rest: 'idle', facing: 'left', mass: 1.5, stride: 24, hitY: 42, hitX: 8, front: 7, tall: 92, face: { x: 6, y: -64 },
  poses: {
    // one hand on the hilt at the front shoulder, the blade along the shoulders and far out behind, a little up
    idle: kgP({ rHx: 6, rHy: -50, lHx: -4, lHy: -30, ra: 188, rb: 6, rt: 92, tip: 2 }),
    wind: kgP({ ff: 5, fb: -13, lean: -7, tip: 6, drop: 3, rHx: -4, rHy: -44, lHx: -14, lHy: -36, ra: 200, rb: 10, rt: 92 }),
    sweep: kgP({ ff: 15, fb: -11, fby: 5, lean: 7, tip: -4, drop: 4, rHx: 24, rHy: -42, lHx: -10, lHy: -54, ra: 6, rb: 10, rt: 92, arc: 160 }),
    follow: kgP({ ff: 11, fb: -6, fby: 9, lean: 3, tip: 2, drop: 2, fl: 0, rHx: 12, rHy: -44, lHx: -8, lHy: -56, ra: 178, rb: 10, rt: 92, arc: 60 }),
    spin: kgP({ ff: 15, fb: -11, fby: 5, lean: 7, tip: -4, drop: 4, rHx: 24, rHy: -42, lHx: -10, lHy: -54, ra: 6, rb: 10, rt: 92, arc: 160 }),
  },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { const s = v.flip ? -1 : 1; out.push({ x: v.x + s * 0, y: v.y - 56, r: 54, col: [170, 200, 255], a: 0.22 }); },
  draw(p, st, o = {}) {
    const ch = castRamps(KGB), R = KGB.R, G = stRig(KGB, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-150, -170, 150, 16);
    const behind = p.ra > 90;
    if (behind) kgSword(G.rod, p.rb, p.rt, 3.6, R, { blade: R.steel, taper: 0.7, tipLen: 10, guard: 7, edge: PK('#c8e2ff') });
    castArm(G.sL, G.elL, G.handL, R.coatK, R.skin, 2.4);
    for (const L of [G.back, G.front]) castLeg(L, R.cloth2, R.strap, { r: 3.3, boot: 0.4 });
    // the long dark coat, open, its tails swinging behind
    prPart(); prPoly([{ x: ux - 10, y: y - 21 }, { x: ux - 2, y: y - 21 }, { x: ux - 3, y: y + 2 }, { x: -6, y: -8 }, { x: -12, y: -4 }, { x: -18, y: -9 }, { x: ux - 13, y: y + 4 }], R.coatK, 0.6);
    prStrokes(R.coatK, Math.PI / 2 + 0.3, { len: 14, wid: 1, seed: 25, clump: 0.2 });
    // the wrapped chest, the coat's near side open over it
    prPart(); prPoly([{ x: ux - 4, y: y - 21 }, { x: ux + 9, y: y - 21 }, { x: ux + 10, y: y - 4 }, { x: ux + 8, y: y + 2 }, { x: ux - 4, y: y + 2 }], R.wrap, 0.6);
    for (let k = 0; k < 6; k++) prLine({ x: ux - 3, y: y - 19 + k * 3.4 }, { x: ux + 9, y: y - 17 + k * 3.4 }, R.wrap.d, true);
    prPart(); prPoly([{ x: ux + 6, y: y - 21 }, { x: ux + 11, y: y - 20 }, { x: ux + 12, y: y }, { x: G.front.K.x + 5, y: -6 }, { x: G.front.K.x + 1, y: -4 }, { x: ux + 6, y: y + 2 }], R.coatK, 0.6);
    prLine({ x: ux + 7, y: y - 19 }, { x: ux + 8, y: y + 1 }, R.coatK.h, true);
    prPart(); prCap({ x: ux - 10, y: y }, { x: ux + 11, y: y }, 1.5, 1.5, R.strap);
    castHead(KGB, G, KGB.head, ch, p.tip);
    kgArc(G, p, ['#ffffff', '#c8e2ff', '#7ab0ff', '#3a68b0', '#1a2a50'], 4);
    if (!behind) kgSword(G.rod, p.rb, p.rt, 3.6, R, { blade: R.steel, taper: 0.7, tipLen: 10, guard: 7, edge: PK('#c8e2ff') });
    castArm(G.sR, G.elR, G.hand, R.coatK, R.skin, 2.5);
    kgAura(G, t, 33, true);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};

// ---------------------------------------------------------------- C · the Storm Knight
ART.kgC = {
  rest: 'idle', facing: 'left', mass: 1.8, stride: 22, hitY: 44, hitX: 8, front: 8, tall: 96, face: { x: 5, y: -66 },
  poses: {
    // on the near pauldron, angled up behind; the far hand a fist at the hip
    idle: kgP({ rHx: 7, rHy: -46, lHx: -6, lHy: -34, ra: -158, rb: 6, rt: 84 }),
    spin: kgP({ ff: 12, fb: -10, fby: 5, lean: -5, tip: -5, rHx: 16, rHy: -66, lHx: 10, lHy: -62, ra: -40, rb: 12, rt: 84 }),
  },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { const s = v.flip ? -1 : 1; out.push({ x: v.x + s * 10, y: v.y - 66, r: 30, col: [200, 225, 255], a: 0.4 }); },
  draw(p, st, o = {}) {
    const ch = castRamps(KGC), R = KGC.R, G = stRig(KGC, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-130, -170, 130, 16);
    const sw = () => kgSword(G.rod, p.rb, p.rt, 3.6, R, { blade: R.rust, notch: 0.15, taper: 0.6, tipLen: 12, guard: 7, seed: 9, edge: R.steel.l });
    if (p.ra < -100) sw();
    // the broken banner pole on the back, a rag of the banner still on it
    prPart(); prCap({ x: ux - 12, y: y + 6 }, { x: ux - 18, y: y - 44 }, 1.2, 1.2, R.wood);
    prPart(); prPoly([{ x: ux - 18, y: y - 42 }, { x: ux - 34, y: y - 38 }, { x: ux - 30, y: y - 32 }, { x: ux - 36, y: y - 26 }, { x: ux - 17, y: y - 30 }], R.cloth2, 0.4);
    castArm(G.sL, G.elL, G.handL, R.plate, R.plate, 3);
    for (const L of [G.back, G.front]) castLeg(L, R.plate, R.plate, { r: 3.8, boot: 0.5 });
    for (const L of [G.back, G.front]) { prPart(); prEll(L.K, 3.2, 2.6, R.plate); prDot({ x: L.K.x + 1, y: L.K.y - 1 }, R.plate.h); }
    // the breastplate and the faulds, rust in the creases
    prPart(); prPoly([{ x: ux - 10, y: y - 22 }, { x: ux + 10, y: y - 22 }, { x: ux + 12, y: y - 8 }, { x: ux + 9, y: y + 1 }, { x: ux - 9, y: y + 1 }, { x: ux - 12, y: y - 8 }], R.plate, 0.5);
    prLine({ x: ux + 4, y: y - 21 }, { x: ux + 6, y: y - 2 }, R.plate.h, true);
    for (let k = 0; k < 3; k++) { prPart(); prPoly([{ x: ux - 11 + k, y: y + 1 + k * 4 }, { x: ux + 11 - k, y: y + 1 + k * 4 }, { x: ux + 10 - k, y: y + 5 + k * 4 }, { x: ux - 10 + k, y: y + 5 + k * 4 }], k % 2 ? R.rust : R.plate, 0.3); }
    // scorch marks branching like ferns, faint white-blue in their middles
    for (const [sx, sy, a0] of [[ux + 2, y - 14, -0.6], [ux - 6, y - 6, 2.4], [ux + 6, y - 4, 0.9]]) {
      let x = sx, yy = sy;
      for (let s = 0; s < 9; s++) { x += Math.cos(a0 + Math.sin(s) * 0.5) * 1.2; yy += Math.sin(a0 + Math.sin(s) * 0.5) * 1.2; prDot({ x, y: yy }, s % 3 ? R.plate.d : R.bolt.m);
        if (s % 3 === 1) { prDot({ x: x + Math.cos(a0 + 1.2) * 1.5, y: yy + Math.sin(a0 + 1.2) * 1.5 }, R.plate.d); prDot({ x: x + Math.cos(a0 - 1.2) * 1.5, y: yy + Math.sin(a0 - 1.2) * 1.5 }, R.plate.d); } }
    }
    castHead(KGC, G, KGC.head, ch, p.tip);
    // the pauldrons, big and rounded
    for (const [s0, r] of [[G.sL, 5], [G.sR, 6]]) { prPart(); prEll({ x: s0.x, y: s0.y + 1 }, r + 1, r - 1, R.plate); prLine({ x: s0.x - r + 1, y: s0.y - 1 }, { x: s0.x + r - 2, y: s0.y - 3 }, R.plate.h, true); prDot({ x: s0.x - 2, y: s0.y + 2 }, R.rust.l); }
    if (p.ra >= -100) sw();
    castArm(G.sR, G.elR, G.hand, R.plate, R.plate, 3.2);
    prPart(); prEll(G.hand, 2.6, 2.4, R.plate);
    kgAura(G, t, 35, true);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};

for (const [k, n] of [['kgA', 'The Pilgrim'], ['kgB', 'The Stormborne'], ['kgC', 'The Storm Knight']])
  KITS[k] = { name: n, art: k, hp: 5600, stats: { str: 58, mag: 90, def: 16, res: 24, spd: 30 }, stagger: 40, moves: [] };
