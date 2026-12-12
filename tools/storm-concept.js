'use strict';
// Three looks each for the Storm Ridge's two new foes (plan 25, act 2; plan 27 step 6), for the user to pick from
// before any animating. Not loaded by the game: tools/storm.html stands them on the steppe beside the hero and the Herder.
//
// THE ROD BEARER: a thin figure who doesn't cast lightning but catches it and puts it where they want. Waxed coat,
// rubber boots, a bundle of copper rods carried on the back, coils of wire, one tall rod in hand with a forked top.
// Dark body, one accent: copper. An outsider, not one of the ash people.
//  A · THE LINEMAN: a long waxed coat, a sou'wester hat with its brim long at the back, goggles. The rods in a bundle
//      on the back like a quiver, strapped twice. Wire coiled at the belt. The rod in hand forked like a snake's tongue,
//      a glass insulator under the fork.
//  B · THE WEATHERVANE: taller and thinner, stooped. A stovepipe hat with a copper spike and a small vane on top. A short
//      cape over the shoulders, coils of wire worn crossed over the chest. The rods in a copper tube on the back. The
//      rod in hand ends in a copper coil and a ball.
//  C · THE CATCHER: a rubber hood and mask with two round glass eyes and a filter. A frame on the back holds five rods
//      fanned out above the shoulders like a crown, a wire strung between their tips. Thick gauntlets, a rubber smock,
//      waders. The rod in hand is a two-pronged fork, like a tuning fork.
//
// THE GLEANER: one of the ash people, a child's size beside a Herder. The same clay mask, far too big for the face, a
// short burnt coat, a basket of gathered embers that lights the figure from behind, iron tongs as long as they are tall.
// Dark body, one accent: the basket's glow.
//  A · THE BASKET: a tall back-basket, taller than the head, heaped with embers; the tongs held upright like a staff.
//  B · THE LITTLE HERDER: a small wide hat like the Herders' over the mask; a round basket slung low at the hip, the
//      glow from below; the tongs over the shoulder.
//  C · THE LAMP: a carrying frame on the back holding a shallow basket of embers above the head like a lamp; a coat too
//      long, its tails dragging; the tongs trailed behind along the ground.
// Drawn the Herder's way: pixel-letter heads, the rest in code, mirrored to face the party (fl 1: x+ is toward them).
//
// Pose channels (over cast.js's): ra the held rod's (or tongs') angle from the near hand (0 at the party, -90 up);
// rb how far it reaches behind the hand (the butt), rt how far past it (the top); call 0..1 the bolt in the rod.

const ST_R = {
  coat: ['#0b0c0b', '#191b19', '#2a2d29', '#43473f'],
  coatF: ['#070807', '#121412', '#1e211d', '#30342e'],
  wax: ['#0e0e0b', '#1e1d17', '#323026', '#4e4b3a'],
  rubber: ['#050508', '#101218', '#1e2129', '#465068'],
  copper: ['#240e06', '#55260e', '#93491e', '#d88a4a'],
  skin: ['#1a1414', '#342828', '#523e38', '#725a50'],
  cloth: ['#09080b', '#141218', '#221f27', '#36323c'],
  hat: ['#0a0a09', '#191815', '#2b2924', '#47433a'],
  glass: ['#0a1018', '#1a2a3a', '#4a6a88', '#c8e4ff'],
  wood: ['#0e0a08', '#22170f', '#3a2818', '#56402a'],
  strap: ['#0a0808', '#1a1412', '#2c221c', '#44362c'],
  iron: ['#0c0c10', '#1e1e26', '#363642', '#5e5e6c'],
  clay: ['#4a3428', '#8a6248', '#c09674', '#e6c8a4'],
  ember: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  wicker: ['#160e08', '#2e1e10', '#4c341c', '#6e5030'],
  rag: ['#1e1b17', '#3a352d', '#5c5446', '#7e7462'],
  rope: ['#2a2018', '#5a4630', '#8a7050', '#b09670'],
  bolt: ['#4a6aa8', '#a8c8ff', '#e8f2ff', '#ffffff'],
};
const stRamps = (pal, o) => Object.assign({ ramps: ST_R, pal }, o);

// ---------------------------------------------------------------- heads (facing +x)
const RBA = stRamps({ h: '#0a0a09', H: '#191815', s: '#1a1414', S: '#342828', T: '#523e38', o: '#7a3616', O: '#c4682c', e: '#0a1018', w: '#c8e4ff', f: '#121412', F: '#1e211d', g: '#30342e' },
  { hip: 25, sh: 15, headUp: 32, thigh: 12.5, shin: 12.5 });
RBA.head = [
  '................',
  '................',
  '................',
  '.....hhhhhh.....',
  '....hHHHHHHh....',
  '...hHHHHHHssh...',
  '...hHHHHHsSSTs..',
  '...hHHHHsoOOoOOo',
  '...hHHHHsoeweewo',
  '...hHHHHssoosSoo',
  '...hHHHHsSSSSTSs',
  '...hHHHHfFFFFFFf',
  '....hHHHfFgFFgFf',
  '.....hhhfFFFFFf.',
  '.......ffffff...',
  '................',
];
const RBB = stRamps({ h: '#0a0a09', H: '#191815', s: '#1a1414', S: '#342828', T: '#523e38', U: '#725a50', o: '#7a3616', O: '#c4682c', e: '#0a1018', w: '#c8e4ff', c: '#070807', C: '#1e211d', g: '#30342e' },
  { hip: 28, sh: 16, headUp: 33, thigh: 14, shin: 14 });
RBB.head = [
  '................',
  '................',
  '................',
  '......hhhhh.....',
  '.....hHHHHHh....',
  '....hHHHsSSSs...',
  '....hHHsSSTTUs..',
  '....hHHsSoOOoT..',
  '....hHHsSoewoU..',
  '....hHHsSSooTTs.',
  '....hHHsSSSSTTs.',
  '....hHHssSSSSs..',
  '....cCCCCCCCCc..',
  '....cCgCCCCgCc..',
  '.....cCCCCCCc...',
  '......cccccc....',
];
const RBC = stRamps({ r: '#050508', R: '#101218', u: '#1e2129', U: '#465068', o: '#7a3616', O: '#c4682c', e: '#1a2a3a', E: '#4a6a88', w: '#c8e4ff', i: '#0c0c10', I: '#363642' },
  { hip: 25, sh: 16, headUp: 33, thigh: 12.5, shin: 12.5 });
RBC.head = [
  '................',
  '................',
  '......rrrrr.....',
  '....rrRRRRRrr...',
  '...rRRRRRRRRRr..',
  '...rRRRRRuuuuRr.',
  '...rRRRRuUUUUur.',
  '...rRRRuoOOuoOOo',
  '...rRRRuoEwuoEwo',
  '...rRRRuoeeuoeeo',
  '...rRRRuuooUUoou',
  '...rRRRRuuuIiIIi',
  '...rRRRRRuuiIIIi',
  '....rRRRRRuuiiii',
  '.....rrRRRRuuu..',
  '.......rrrrrr...',
];
// the Gleaners' mask: the Herders' own, far too big for the small face under it, slipping
const GLM = { c: '#08070a', C: '#1a171d', m: '#4a3428', M: '#8a6248', N: '#c09674', W: '#e6c8a4', x: '#6a4a36', e: '#050304', i: '#f47a1c' };
const GLA = stRamps(GLM, { hip: 13, sh: 9, headUp: 26, thigh: 6.8, shin: 6.8 });
GLA.head = [
  '................',
  '................',
  '.....cccc.......',
  '....cCCCCc......',
  '...cCCCCmMMMMm..',
  '...cCCmMNNNNWNm.',
  '...cCmNNNNNNWWNm',
  '...cCmNNNxNNNWNM',
  '...ccmNNNNxNNNNM',
  '....ceeeeeeeeieM',
  '....cmNNNNNxNNNM',
  '....cmMNNNNNxNNm',
  '....cmMNNNNNNNMm',
  '.....cmMMNNNMMm.',
  '......cmmmmmmm..',
  '................',
];
const GLB = stRamps(GLM, { hip: 13, sh: 9, headUp: 26, thigh: 6.8, shin: 6.8 });
GLB.head = GLA.head;
const GLC = stRamps(GLM, { hip: 13, sh: 9, headUp: 26, thigh: 6.8, shin: 6.8 });
GLC.head = [
  '................',
  '.....cccc.......',
  '....cCCCCcc.....',
  '...cCCCCCCCc....',
  '...cCCCmMMMMm...',
  '..cCCCmMNNNNWm..',
  '..cCCmNNNNNNWNm.',
  '..cCCmNNNxNNNWM.',
  '..cCCmNNNNxNNNM.',
  '..cCCceeeeeeieM.',
  '..cCCmNNNNNxNNM.',
  '..cCCmMNNNNNxNm.',
  '...cCmMNNNNNNMm.',
  '...cCcmMMNNMMm..',
  '....ccCmmmmmm...',
  '................',
];

// ---------------------------------------------------------------- parts
function stFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
// a copper rod from a to b: one shine line along it
function stRod(a, b, R, r = 0.9) {
  prPart(); prCap(a, b, r, r * 0.9, R.copper);
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = { x: -(b.y - a.y) / L * 0.6, y: (b.x - a.x) / L * 0.6 };
  prLine({ x: a.x + n.x, y: a.y + n.y }, { x: b.x + n.x, y: b.y + n.y }, R.copper.h, true);
}
// a coil of wire seen side on: c the middle, n loops, w wide, h tall
function stCoil(c, n, w, h, R) {
  for (let i = 0; i < n; i++) { prPart(); prNoRim(); prEll({ x: c.x + (i - (n - 1) / 2) * 1.2, y: c.y }, w / 2, h / 2, R.copper, 0.2); }
  prLine({ x: c.x - w / 2 + 1, y: c.y - h / 2 + 0.5 }, { x: c.x + w / 2 - 1, y: c.y - h / 2 + 0.5 }, R.copper.h, true);
}
// the bolt held in a rod (the call pose): a jagged white line down it and a few forks off the top
function stBolt(top, k, seed) {
  if (k <= 0) return;
  const B = [PK('#ffffff'), PK('#e8f2ff'), PK('#a8c8ff')];
  for (let j = 0; j < 4 + 6 * k; j++) {
    let x = top.x, y = top.y; const a = -Math.PI / 2 + (hash2(j, 1, seed) - 0.5) * 2.2;
    for (let s = 0; s < 5 + 6 * k * hash2(j, 2, seed); s++) { x += Math.cos(a) * 1.5 + (hash2(j, s, seed + 3) - 0.5) * 2.4; y += Math.sin(a) * 1.5 + (hash2(j, s, seed + 5) - 0.5) * 1.6; stFree(x, y, B[Math.min(2, s >> 2)], true); }
  }
}
// tongs, along u from the hand: two long iron reins, a hinge ring, the jaws at the far end (open by gap)
function stTongs(at, len, back, gap, R) {
  prPart(); prNoRim(); prCap(at(-back, -0.7), at(len - 6, -0.6), 0.6, 0.6, R.iron);
  prPart(); prNoRim(); prCap(at(-back, 0.7), at(len - 6, 0.6), 0.6, 0.6, R.iron);
  prPart(); prEll(at(len - 6), 1.3, 1.3, R.iron);
  prPart(); prCap(at(len - 6, -0.6), at(len, -1.2 - gap), 0.7, 0.6, R.iron);
  prPart(); prCap(at(len - 6, 0.6), at(len, 1.2 + gap), 0.7, 0.6, R.iron);
  prDot(at(len - 6), R.iron.h);
}
// a heap of embers (an ember-ramp mound with lit points), across x0..x1 on the line y, up to h tall
function stEmbers(x0, x1, y, h, R, seed, t = 0) {
  prPart(); prNoRim();
  const pts = []; const n = Math.max(3, Math.round((x1 - x0) / 2));
  for (let i = 0; i <= n; i++) { const k = i / n; pts.push({ x: lerp(x0, x1, k), y: y - Math.sin(k * Math.PI) * h - hash2(i, 1, seed) * 1.5 }); }
  pts.push({ x: x1, y: y + 1 }, { x: x0, y: y + 1 });
  prPoly(pts, R.ember, 0.9);
  for (let i = 0; i < (x1 - x0) * 0.8; i++) prDot({ x: x0 + 1 + hash2(i, 3, seed) * (x1 - x0 - 2), y: y - hash2(i, 4, seed) * h * 0.8 }, hash2(i, 5, seed + Math.floor(t * 4)) < 0.4 ? R.ember.h : R.ember.d);
  // a few sparks lifting off it
  for (let i = 0; i < 4; i++) stFree(lerp(x0, x1, hash2(i, 6, seed)) + Math.sin(t * 3 + i) * 1.5, y - h - 2 - hash2(i, 7, seed) * 7, i % 2 ? R.ember.l : R.ember.h);
}
// wicker: the part's pixels in a basket weave (dark rows, staggered dark stitches)
function stWeave(id, R, seed) {
  for (let Y = 0; Y < PR.h; Y++) for (let X = 0; X < PR.w; X++) {
    const i = Y * PR.SW + X; if (PR.id[i] !== id) continue;
    const yy = Y + PR.oy, xx = X + PR.ox;
    const stake = ((xx % 4) + 4) % 4 === 0, row = Math.floor(yy / 2), over = ((Math.floor(xx / 4) + row) % 2 + 2) % 2;
    if (stake) PR.col[i] = over ? R.wicker.d : R.wicker.m;
    else if (((yy % 2) + 2) % 2 === 0) PR.col[i] = over ? R.wicker.l : R.wicker.m;
    else PR.col[i] = over ? R.wicker.m : R.wicker.d;
    if (hash2(xx, yy, seed) < 0.06) PR.col[i] = R.wicker.h;
  }
}
function stRig(C, p) {
  const G = castRig(C, p);
  const ar = C.arm || [C.thigh * 0.95, C.thigh * 0.95];
  G.elR = bwElbow(G.sR, G.hand, ar[0], ar[1]); G.elL = bwElbow(G.sL, G.handL, ar[0], ar[1]);
  G.rod = castAt(G.hand, p.ra);
  return G;
}
const stP = o => Object.assign({}, CAST_BASE, { fl: 1, ra: -90, rb: 10, rt: 30, call: 0 }, o);
function stKit(k, name, hp, tall) { KITS[k] = { name, art: k, hp, stats: { str: 34, mag: 80, def: 12, res: 22, spd: 22 }, stagger: 26, moves: [] }; }

// ---------------------------------------------------------------- ROD BEARER A · the Lineman
const RBA_POSES = {
  // the rod planted beside them like a staff; the free hand hooked in the belt
  idle: stP({ ff: 6, fb: -6, rHx: 10, rHy: -36, lHx: -6, lHy: -24, ra: -90, rb: 35, rt: 34 }),
  // Call Down: the rod up high in one hand, the other pointing at them, the bolt in the rod
  call: stP({ ff: 9, fb: -8, lean: -2, rHx: 14, rHy: -46, lHx: 26, lHy: -42, ra: -87, rb: 18, rt: 46, call: 1, tip: -8 }),
};
ART.rbA = {
  rest: 'idle', facing: 'left', poses: RBA_POSES, mass: 1.2, stride: 20, hitY: 34, hitX: 6, front: 5, tall: 66, face: { x: 4, y: -48 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { if (v.p.call) { const G = stRig(RBA, v.p), c = G.rod(v.p.rt), s = v.flip ? -1 : 1; out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 46, col: [200, 225, 255], a: 0.45 }); } },
  draw(p, st, o = {}) {
    const ch = castRamps(RBA), R = RBA.R, G = stRig(RBA, p), ux = G.lean, y = G.hipY;
    prBegin(-110, -150, 120, 16);
    // the bundle of rods on the back: five, from below the far hip up past the head, two leather straps round them
    const b0 = { x: ux - 10, y: y + 2 }, tips = [[-17, -72], [-14, -75], [-11, -73], [-8, -76], [-5, -71]];
    for (const [tx, ty] of tips) stRod({ x: b0.x + (tx + 11) * 0.25, y: b0.y }, { x: ux + tx, y: ty + G.drop }, R, 0.55);
    for (const [tx, ty] of tips) prDot({ x: ux + tx, y: ty + G.drop - 1 }, R.copper.h);
    for (const k of [0.3, 0.68]) { const q = { x: lerp(b0.x, ux - 11, k), y: lerp(b0.y, -74 + G.drop, k) }; prPart(); prCap({ x: q.x - 5, y: q.y + 1 }, { x: q.x + 5, y: q.y - 1 }, 1.3, 1.3, R.strap); }
    prPart(); prCap({ x: ux - 12, y: y - 20 }, { x: ux + 4, y: y - 36 }, 1.1, 1.1, R.strap);          // (the strap across the back)
    castArm(G.sL, G.elL, G.handL, R.coatF, R.rubber, 2.1);
    for (const L of [G.back, G.front]) castLeg(L, R.cloth, R.rubber, { r: 2.2, boot: 0.05 });
    for (const L of [G.back, G.front]) prLine({ x: L.K.x - 1, y: L.K.y + 2 }, { x: L.F.x - 1, y: L.F.y - 2 }, R.rubber.h, true);          // (the boots' shine)
    // the long waxed coat: from the shoulders to the shins, flared, split up the front
    prPart(); prPoly([{ x: ux - 7, y: y - 15 }, { x: ux + 6, y: y - 15 }, { x: ux + 8, y: y - 4 }, { x: G.front.K.x + 5, y: -10 }, { x: G.front.K.x + 1, y: -8 }, { x: 0, y: -12 }, { x: -4, y: -8 }, { x: -9, y: -11 }, { x: -13, y: -9 }, { x: ux - 10, y: y + 2 }], R.wax, 0.6);
    prStrokes(R.wax, Math.PI / 2, { len: 12, wid: 1, seed: 5, clump: 0.18 });
    for (const x of [-6, 2]) prLine({ x, y: y + 3 }, { x: x + 1, y: -12 }, R.wax.h, true);          // (wax shine)
    prPart(); prPoly([{ x: ux - 8, y: y - 16 }, { x: ux - 3, y: y - 19 }, { x: ux + 5, y: y - 18 }, { x: ux + 8, y: y - 14 }, { x: ux + 7, y: y + 2 }, { x: ux - 8, y: y + 2 }], R.wax, 0.7);
    prStrokes(R.wax, Math.PI / 2, { len: 8, wid: 1, seed: 7, clump: 0.2 });
    prLine({ x: ux + 3, y: y - 17 }, { x: ux + 4, y: y + 2 }, R.wax.d, true);          // (the coat's front edge)
    // the belt, wire coiled on it, a pair of pliers
    prPart(); prCap({ x: ux - 8, y: y - 1 }, { x: ux + 8, y: y - 1 }, 1.4, 1.4, R.strap);
    stCoil({ x: ux - 4, y: y + 3 }, 3, 6, 5, R); stCoil({ x: ux + 5, y: y + 3 }, 2, 4, 4, R);
    // a short cape at the shoulders (the oilskin's)
    prPart(); prPoly([{ x: ux - 9, y: y - 13 }, { x: ux - 6, y: y - 19 }, { x: ux + 6, y: y - 19 }, { x: ux + 9, y: y - 13 }, { x: ux + 5, y: y - 11 }, { x: ux, y: y - 13 }, { x: ux - 5, y: y - 11 }], R.wax, 0.5);
    castHead(RBA, G, RBA.head, ch, p.tip);
    // the sou'wester: a rounded crown, the brim short over the face, long and sloped down the back of the neck
    { const k = Math.round(p.tip / 8), cx = G.headX + 7 + k, by = G.headY + 4 + Math.abs(k), H = R.hat;
      prPart(); prEll({ x: cx, y: by - 1 }, 6.5, 4.5, H, 0.7);
      prPart(); prPoly([{ x: cx + 11, y: by + 1 }, { x: cx + 6, y: by + 1 }, { x: cx - 4, y: by + 1 }, { x: cx - 9, y: by + 4 }, { x: cx - 12, y: by + 10 }, { x: cx - 10, y: by + 11 }, { x: cx - 6, y: by + 7 }, { x: cx - 2, y: by + 3 }, { x: cx + 6, y: by + 3 }, { x: cx + 10, y: by + 3 }], H, 0.4);
      prLine({ x: cx - 4, y: by - 4 }, { x: cx + 3, y: by - 5 }, H.h, true);
      prLine({ x: cx - 8, y: by + 4 }, { x: cx + 10, y: by + 2 }, H.h, true); }
    // the rod: copper, the butt on the ground, a glass insulator under the fork, the fork like a snake's tongue
    { const at = G.rod;
      stRod(at(-p.rb), at(p.rt - 6), R, 1);
      prPart(); prCap(at(p.rt - 10), at(p.rt - 7), 1.8, 1.8, R.glass);
      prDot(at(p.rt - 9, -0.8), R.glass.h);
      stRod(at(p.rt - 6), at(p.rt, -2.6), R, 0.7); stRod(at(p.rt - 6), at(p.rt, 2.6), R, 0.7);
      prPart(); prCap(at(-2), at(4), 1.6, 1.6, R.strap);          // (the grip)
      stBolt(at(p.rt), p.call, 3); }
    castArm(G.sR, G.elR, G.hand, R.wax, R.rubber, 2.3);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};

// ---------------------------------------------------------------- ROD BEARER B · the Weathervane
const RBB_POSES = {
  // stooped over the rod, both hands on it; the head forward, the hat tipped
  idle: stP({ ff: 5, fb: -6, lean: 3, tip: 8, rHx: 14, rHy: -40, lHx: 13, lHy: -33, ra: -92, rb: 38, rt: 32 }),
  call: stP({ ff: 8, fb: -8, lean: -2, rHx: 15, rHy: -50, lHx: 28, lHy: -46, ra: -87, rb: 18, rt: 48, call: 1, tip: -8 }),
};
ART.rbB = {
  rest: 'idle', facing: 'left', poses: RBB_POSES, mass: 1.1, stride: 22, hitY: 38, hitX: 6, front: 5, tall: 80, face: { x: 6, y: -52 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { if (v.p.call) { const G = stRig(RBB, v.p), c = G.rod(v.p.rt), s = v.flip ? -1 : 1; out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 46, col: [200, 225, 255], a: 0.45 }); } },
  draw(p, st, o = {}) {
    const ch = castRamps(RBB), R = RBB.R, G = stRig(RBB, p), ux = G.lean, y = G.hipY;
    prBegin(-110, -160, 120, 16);
    // the copper tube on the back, leaning, a cap on top and a strap
    { const a = { x: ux - 10, y: y + 4 }, b = { x: ux - 15, y: y - 34 };
      prPart(); prCap(a, b, 2.3, 2.3, R.copper, 0.9);
      for (const k of [0.15, 0.55, 0.9]) { const q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; prLine({ x: q.x - 2.4, y: q.y }, { x: q.x + 2.4, y: q.y + 0.5 }, R.iron.m, true); }
      prLine({ x: a.x + 1, y: a.y - 2 }, { x: b.x + 1, y: b.y + 2 }, R.copper.h, true);
      prPart(); prEll({ x: b.x - 0.3, y: b.y - 1 }, 2.8, 1.4, R.iron);
      for (const dx of [-1.5, 0.5, 2]) stRod({ x: b.x + dx, y: b.y - 1 }, { x: b.x + dx - 1, y: b.y - 6 - Math.abs(dx) }, R, 0.5); }
    castArm(G.sL, G.elL, G.handL, R.coatF, R.skin, 1.9);
    for (const L of [G.back, G.front]) castLeg(L, R.cloth, R.rubber, { r: 1.9, boot: 0 });
    for (const L of [G.back, G.front]) prLine({ x: L.K.x - 1, y: L.K.y + 2 }, { x: L.F.x - 1, y: L.F.y - 2 }, R.rubber.h, true);
    // a narrow coat to the knee, tight
    prPart(); prPoly([{ x: ux - 6, y: y - 16 }, { x: ux + 6, y: y - 16 }, { x: ux + 7, y: y - 2 }, { x: G.front.K.x + 3, y: G.front.K.y + 1 }, { x: 0, y: G.front.K.y - 1 }, { x: G.back.K.x - 3, y: G.back.K.y + 1 }, { x: ux - 8, y: y }], R.wax, 0.6);
    prStrokes(R.wax, Math.PI / 2, { len: 10, wid: 1, seed: 9, clump: 0.2 });
    prPart(); prPoly([{ x: ux - 7, y: y - 16 }, { x: ux - 3, y: y - 18 }, { x: ux + 5, y: y - 18 }, { x: ux + 7, y: y - 14 }, { x: ux + 7, y: y + 1 }, { x: ux - 7, y: y + 1 }], R.wax, 0.7);
    prStrokes(R.wax, Math.PI / 2, { len: 8, wid: 1, seed: 11 });
    // the wire worn crossed over the chest, a loop each way
    for (const [a, b] of [[{ x: ux - 6, y: y - 17 }, { x: ux + 6, y: y - 2 }], [{ x: ux + 6, y: y - 17 }, { x: ux - 6, y: y - 2 }]]) {
      prPart(); prNoRim(); prCap(a, b, 1.2, 1.2, R.copper, 0.3);
      for (let k = 0.1; k < 1; k += 0.2) prDot({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - 0.6 }, R.copper.h); }
    prPart(); prCap({ x: ux - 7, y: y }, { x: ux + 7, y: y }, 1.2, 1.2, R.strap);
    stCoil({ x: ux + 4, y: y + 4 }, 3, 5, 4, R);
    // the short cape over the shoulders
    prPart(); prPoly([{ x: ux - 10, y: y - 10 }, { x: ux - 7, y: y - 18 }, { x: ux + 7, y: y - 18 }, { x: ux + 10, y: y - 10 }, { x: ux + 6, y: y - 8 }, { x: ux + 2, y: y - 10 }, { x: ux - 2, y: y - 8 }, { x: ux - 6, y: y - 10 }], R.coat, 0.5);
    prStrokes(R.coat, 1.4, { len: 6, wid: 1, seed: 12 });
    castHead(RBB, G, RBB.head, ch, p.tip);
    // the stovepipe hat, tipped with the head: a narrow brim, a tall crown, a copper spike and a small vane on top
    { const k = p.tip / 8, a = (-90 + p.tip * 0.8) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x };
      const b = { x: G.headX + 8 + k, y: G.headY + 4 + Math.abs(k) * 0.5 }, P = (s, t) => ({ x: b.x + u.x * s + n.x * t, y: b.y + u.y * s + n.y * t });
      prPart(); prPoly([P(0, -9), P(1.5, -9), P(1.5, 9), P(0, 9)], R.hat, 0.3);
      prPart(); prPoly([P(1, -5.5), P(14, -5), P(14, 5), P(1, 5.5)], R.hat, 0.5);
      prLine(P(2, 4.2), P(13, 4), R.hat.h, true); prLine(P(2, -4.5), P(13, -4.3), R.hat.d, true);
      prPart(); prCap(P(2, -5.4), P(2, 5.4), 0.9, 0.9, R.copper);          // (a copper band)
      stRod(P(14), P(21), R, 0.6);
      prPart(); prPoly([P(19, 0), P(19.5, 4), P(18.5, 7)], R.copper, 0.2);          // (the vane's tail)
      prPart(); prPoly([P(19.6, -1), P(18.6, -4), P(20.6, -2.5)], R.copper, 0.2);          // (its arrow)
      prDot(P(21.5), R.copper.h); }
    // the rod: tall, a copper coil wound round its top and a ball above it
    { const at = G.rod;
      stRod(at(-p.rb), at(p.rt), R, 0.9);
      for (let i = 0; i < 5; i++) { prPart(); prNoRim(); prEll(at(p.rt - 9 + i * 1.6), 2.4, 1, R.copper, 0.2); }
      prPart(); prEll(at(p.rt + 2), 1.8, 1.8, R.copper); prDot(at(p.rt + 2, -0.8), R.copper.h);
      stBolt(at(p.rt + 2), p.call, 5); }
    castArm(G.sR, G.elR, G.hand, R.coat, R.skin, 2.0);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};

// ---------------------------------------------------------------- ROD BEARER C · the Catcher
const RBC_POSES = {
  idle: stP({ ff: 7, fb: -7, rHx: 11, rHy: -36, lHx: -5, lHy: -23, ra: -90, rb: 35, rt: 30 }),
  call: stP({ ff: 9, fb: -8, lean: -2, rHx: 14, rHy: -46, lHx: 26, lHy: -42, ra: -87, rb: 18, rt: 44, call: 1, tip: -8 }),
};
ART.rbC = {
  rest: 'idle', facing: 'left', poses: RBC_POSES, mass: 1.3, stride: 20, hitY: 34, hitX: 7, front: 6, tall: 76, face: { x: 5, y: -48 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { if (v.p.call) { const G = stRig(RBC, v.p), c = G.rod(v.p.rt), s = v.flip ? -1 : 1; out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 46, col: [200, 225, 255], a: 0.45 }); } },
  draw(p, st, o = {}) {
    const ch = castRamps(RBC), R = RBC.R, G = stRig(RBC, p), ux = G.lean, y = G.hipY;
    prBegin(-110, -160, 120, 16);
    // the frame on the back: a wooden upright, a crossbar at the shoulders, five rods fanned out above like a crown,
    // a wire strung from tip to tip
    { const f0 = { x: ux - 10, y: y + 2 }, f1 = { x: ux - 11, y: y - 22 };
      prPart(); prCap(f0, f1, 1.4, 1.4, R.wood);
      prPart(); prCap({ x: ux - 18, y: y - 18 }, { x: ux - 3, y: y - 20 }, 1.3, 1.3, R.wood);
      const fan = [-150, -128, -108, -88, -68].map(d => d * D2R), tipAt = a => ({ x: f1.x + Math.cos(a) * 30, y: f1.y + Math.sin(a) * 30 });
      const T = fan.map(tipAt);
      for (const t of T) stRod({ x: f1.x, y: f1.y + 2 }, t, R, 0.75);
      for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 2.5 };
        for (let k = 0; k <= 10; k++) { const q = k / 10, x = lerp(lerp(a.x, m.x, q), lerp(m.x, b.x, q), q), yy = lerp(lerp(a.y, m.y, q), lerp(m.y, b.y, q), q); prDot({ x, y: yy }, R.copper.m); } }
      for (const t of T) { prPart(); prEll(t, 1.1, 1.1, R.copper); prDot({ x: t.x, y: t.y - 0.6 }, R.copper.h); }
      prPart(); prPoly([{ x: f1.x - 3, y: f1.y + 4 }, { x: f1.x + 3, y: f1.y + 4 }, { x: f1.x + 2.5, y: f1.y - 1 }, { x: f1.x - 2.5, y: f1.y - 1 }], R.glass, 0.4); }
    castArm(G.sL, G.elL, G.handL, R.rubber, R.rubber, 2.6);
    prPart(); prEll(G.handL, 2.4, 2.2, R.rubber);
    // waders: rubber up to the hips
    for (const L of [G.back, G.front]) castLeg(L, R.rubber, R.rubber, { r: 2.6, boot: 0 });
    for (const L of [G.back, G.front]) prLine({ x: L.H.x + 1, y: L.H.y + 2 }, { x: L.F.x - 1, y: L.F.y - 2 }, R.rubber.h, true);
    // the coat under the smock, short; the rubber smock over the chest to the thighs
    prPart(); prPoly([{ x: ux - 8, y: y - 17 }, { x: ux + 7, y: y - 17 }, { x: ux + 9, y: y + 6 }, { x: ux - 10, y: y + 7 }], R.coat, 0.6);
    prStrokes(R.coat, Math.PI / 2, { len: 8, wid: 1, seed: 14 });
    prPart(); prPoly([{ x: ux - 2, y: y - 16 }, { x: ux + 7, y: y - 16 }, { x: ux + 9, y: y + 9 }, { x: ux + 1, y: y + 10 }, { x: ux - 3, y: y + 8 }], R.rubber, 0.6);
    prLine({ x: ux + 6, y: y - 14 }, { x: ux + 7, y: y + 6 }, R.rubber.h, true);
    prPart(); prCap({ x: ux - 9, y: y - 1 }, { x: ux + 9, y: y - 1 }, 1.3, 1.3, R.strap);
    stCoil({ x: ux - 6, y: y + 3 }, 3, 6, 5, R);
    // the hood's mantle over the shoulders
    prPart(); prPoly([{ x: ux - 10, y: y - 12 }, { x: ux - 6, y: y - 19 }, { x: ux + 6, y: y - 19 }, { x: ux + 9, y: y - 12 }, { x: ux + 3, y: y - 10 }, { x: ux - 4, y: y - 10 }], R.rubber, 0.5);
    castHead(RBC, G, RBC.head, ch, p.tip);
    // the rod: a two-pronged fork like a tuning fork, a glass knob at its waist
    { const at = G.rod;
      stRod(at(-p.rb), at(p.rt - 9), R, 1);
      prPart(); prEll(at(p.rt - 10), 2, 2, R.glass); prDot(at(p.rt - 10.6, -0.8), R.glass.h);
      stRod(at(p.rt - 8, -0.5), at(p.rt - 6, -3), R, 0.6); stRod(at(p.rt - 8, 0.5), at(p.rt - 6, 3), R, 0.6);
      stRod(at(p.rt - 6, -3), at(p.rt, -3), R, 0.7); stRod(at(p.rt - 6, 3), at(p.rt, 3), R, 0.7);
      stBolt(at(p.rt - 1), p.call, 7); }
    // the near arm in a thick gauntlet
    { prPart(); prCap(G.sR, G.elR, 2.6, 2.4, R.coat); prPart(); prCap(G.elR, G.hand, 3, 3.2, R.rubber); prPart(); prEll(G.hand, 2.6, 2.4, R.rubber); prDot({ x: G.hand.x - 1, y: G.hand.y - 1.5 }, R.rubber.h); }
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};

// ---------------------------------------------------------------- the Gleaners
const GL_BASE = { ff: 3, fb: -3, lean: 4, tip: 6 };          // bent forward under the basket, always
const glP = o => stP(Object.assign({}, GL_BASE, o));
const GLA_POSES = {
  // the tongs upright like a staff, taller than them; the mask turned to the hero's sword
  idle: glP({ rHx: 7, rHy: -18, lHx: 3, lHy: -11, ra: -92, rb: 16, rt: 30 }),
  // Snatch the Stray: run in low, the tongs out at the sword, clamped
  snatch: glP({ ff: 9, fb: -9, lean: 9, tip: 12, drop: 3, rHx: 13, rHy: -18, lHx: 9, lHy: -16, ra: -8, rb: 8, rt: 32 }),
};
const GLB_POSES = {
  idle: glP({ rHx: 4, rHy: -22, lHx: 6, lHy: -12, ra: -140, rb: 8, rt: 34 }),
  snatch: glP({ ff: 9, fb: -9, lean: 9, tip: 12, drop: 3, rHx: 13, rHy: -18, lHx: 9, lHy: -16, ra: -8, rb: 8, rt: 32 }),
};
const GLC_POSES = {
  idle: glP({ rHx: -7, rHy: -11, lHx: 6, lHy: -15, ra: 168, rb: 4, rt: 36 }),
  snatch: glP({ ff: 9, fb: -9, lean: 9, tip: 12, drop: 3, rHx: 13, rHy: -18, lHx: 9, lHy: -16, ra: -8, rb: 8, rt: 32 }),
};
// the small body every look shares: rag-wrapped legs, a short burnt coat, the rope belt, the mask
function glBody(C, G, p, R, ch, o = {}) {
  const ux = G.lean, y = G.hipY;
  castArm(G.sL, G.elL, G.handL, R.coatF, R.rag, 1.5);
  for (const L of [G.back, G.front]) castLeg(L, R.rag, R.rag, { r: 1.5, boot: 0.5 });
  for (const L of [G.back, G.front]) for (const k of [0.3, 0.6]) prDot({ x: lerp(L.K.x, L.F.x, k) + 1, y: lerp(L.K.y, L.F.y, k) }, R.rag.d);          // (the wrappings)
  const hem = o.hem || -6, tail = o.tail || 0;
  prPart(); prPoly([{ x: ux - 6, y: y - 10 }, { x: ux + 5, y: y - 10 }, { x: ux + 6, y: y - 2 }, { x: 5, y: hem - 1 }, { x: 2, y: hem + 1 }, { x: -1, y: hem - 1 }, { x: -4, y: hem + 1 }, { x: -7 - tail * 0.5, y: hem + tail * 0.2 }, { x: -10 - tail, y: hem + 1 + tail * 0.3 }, { x: ux - 8, y: y + 2 }], R.coat, 0.6);
  prStrokes(R.coat, Math.PI / 2 + 0.2, { len: 7, wid: 1, seed: 17, clump: 0.2 });
  for (const [x, yy] of [[3, hem], [-3, hem + 1], [-8 - tail, hem + 1]]) prDot({ x, y: yy }, R.ember.d);          // (singed)
  prPart(); prCap({ x: ux - 6, y: y - 1 }, { x: ux + 6, y: y - 1 }, 1, 1, R.rope);
  for (const k of [1, 3]) prDot({ x: ux + k, y: y + 1 + (k >> 1) }, R.clay.m);
  castHead(C, G, C.head, ch, p.tip);
}
function glTongs(G, p, R) { stTongs(G.rod, p.rt, p.rb, p.ra === -8 ? 1.6 : 0.3, R); }
function glGlow(out, v, x, y, r) { const s = v.flip ? -1 : 1; out.push({ x: v.x + s * x, y: v.y + y, r, col: [255, 130, 50], a: 0.36 }); }

ART.glA = {
  rest: 'idle', facing: 'left', poses: GLA_POSES, mass: 0.6, stride: 14, hitY: 22, hitX: 4, front: 4, tall: 52, face: { x: 5, y: -30 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { glGlow(out, v, -12 + v.p.lean, -46 + v.p.drop, 40); },
  draw(p, st, o = {}) {
    const ch = castRamps(GLA), R = GLA.R, G = stRig(GLA, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-90, -110, 90, 14);
    // the tall back-basket: wider at the top, from the small of the back to well above the head, heaped with embers
    { const x0 = ux - 16, x1 = ux - 4, top = -44 + G.drop, bot = y + 3;
      stEmbers(x0 - 1, x1 + 2, top + 1, 6, R, 4, t);
      prPart(); prPoly([{ x: x0 - 1, y: top }, { x: x1 + 2, y: top }, { x: x1, y: bot }, { x: x0 + 2, y: bot + 1 }], R.wicker, 0.7);
      stWeave(PR.cur, R, 2);
      prPart(); prCap({ x: x0 - 1, y: top }, { x: x1 + 2, y: top }, 1.2, 1.2, R.wicker);          // (the rim)
      for (const [dx, dy] of [[3, 5], [9, 9], [5, 14]]) prDot({ x: x0 + dx, y: top + dy }, R.ember.m);          // (glow through the weave)
      prPart(); prCap({ x: x1 - 1, y: top + 8 }, { x: ux + 3, y: y - 9 }, 0.8, 0.8, R.rope); }          // (the shoulder strap)
    glBody(GLA, G, p, R, ch);
    glTongs(G, p, R);
    castArm(G.sR, G.elR, G.hand, R.coat, R.rag, 1.6);
    sprKeep(st, true, o.tint, '#ffc890');
  },
};
ART.glB = {
  rest: 'idle', facing: 'left', poses: GLB_POSES, mass: 0.6, stride: 14, hitY: 22, hitX: 4, front: 4, tall: 44, face: { x: 5, y: -30 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { glGlow(out, v, -9 + v.p.lean, -10 + v.p.drop, 34); },
  draw(p, st, o = {}) {
    const ch = castRamps(GLB), R = GLB.R, G = stRig(GLB, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-90, -110, 90, 14);
    // the tongs over the shoulder, behind
    if (p.ra < -100) glTongs(G, p, R);
    // the round basket slung low behind the hip, on a strap over the far shoulder
    { const c = { x: ux - 10, y: y + 3 };
      stEmbers(c.x - 6, c.x + 6, c.y - 5, 4, R, 6, t);
      prPart(); prPoly([{ x: c.x - 7, y: c.y - 5 }, { x: c.x + 7, y: c.y - 5 }, { x: c.x + 6, y: c.y + 3 }, { x: c.x + 3, y: c.y + 6 }, { x: c.x - 3, y: c.y + 6 }, { x: c.x - 6, y: c.y + 3 }], R.wicker, 0.9);
      stWeave(PR.cur, R, 3);
      prPart(); prCap({ x: c.x - 7, y: c.y - 5 }, { x: c.x + 7, y: c.y - 5 }, 1, 1, R.wicker);
      prDot({ x: c.x - 2, y: c.y }, R.ember.m); prDot({ x: c.x + 3, y: c.y + 2 }, R.ember.m);
      prPart(); prCap({ x: c.x + 5, y: c.y - 5 }, { x: ux + 4, y: y - 9 }, 0.8, 0.8, R.rope); }
    glBody(GLB, G, p, R, ch, { hem: -4, tail: 2 });
    // the small wide hat, a Herder's made small, over the big mask
    { const k = Math.round(p.tip / 8), cx = G.headX + 9 + k, by = G.headY + 4 + Math.abs(k), H = R.hat;
      prPart(); prPoly([{ x: cx - 4, y: by }, { x: cx - 3, y: by - 3 }, { x: cx + 3, y: by - 3 }, { x: cx + 4, y: by }], H, 0.6);
      prPart(); prPoly([{ x: cx - 12, y: by + 2 + k }, { x: cx - 8, y: by + k * 0.5 }, { x: cx + 8, y: by - k * 0.5 }, { x: cx + 12, y: by + 2 - k }, { x: cx + 8, y: by + 2 }, { x: cx - 8, y: by + 2 }], H, 0.4);
      prLine({ x: cx - 8, y: by + k * 0.5 }, { x: cx + 8, y: by - k * 0.5 }, H.h, true);
      prDot({ x: cx + 6, y: by + 1 }, R.ember.d); }
    if (p.ra >= -100) glTongs(G, p, R);
    castArm(G.sR, G.elR, G.hand, R.coat, R.rag, 1.6);
    sprKeep(st, true, o.tint, '#ffc890');
  },
};
ART.glC = {
  rest: 'idle', facing: 'left', poses: GLC_POSES, mass: 0.6, stride: 14, hitY: 22, hitX: 4, front: 4, tall: 58, face: { x: 5, y: -30 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) { glGlow(out, v, -4 + v.p.lean, -52 + v.p.drop, 46); },
  draw(p, st, o = {}) {
    const ch = castRamps(GLC), R = GLC.R, G = stRig(GLC, p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-90, -120, 90, 14);
    if (p.ra > 100) glTongs(G, p, R);          // (trailed behind)
    // the carrying frame: two poles up the back, bent forward over the head, a shallow basket hung from them
    { const b = { x: ux - 9, y: y + 2 }, k = { x: ux - 11, y: -46 + G.drop }, e = { x: ux + 2, y: -52 + G.drop };
      prPart(); prCap(b, k, 1.1, 1, R.wood); prPart(); prCap(k, e, 1, 0.9, R.wood);
      prPart(); prCap({ x: ux - 13, y: y - 10 }, { x: ux - 6, y: y - 12 }, 1, 1, R.rope);
      const c = { x: e.x - 1, y: e.y + 7 };
      for (const dx of [-5, 5]) { prPart(); prNoRim(); prCap(e, { x: c.x + dx, y: c.y - 2 }, 0.4, 0.4, R.rope); }
      stEmbers(c.x - 6, c.x + 6, c.y - 2, 5, R, 8, t);
      prPart(); prPoly([{ x: c.x - 7, y: c.y - 2 }, { x: c.x + 7, y: c.y - 2 }, { x: c.x + 5, y: c.y + 2 }, { x: c.x - 5, y: c.y + 2 }], R.wicker, 0.7);
      stWeave(PR.cur, R, 4);
      prPart(); prCap({ x: c.x - 7, y: c.y - 2 }, { x: c.x + 7, y: c.y - 2 }, 0.9, 0.9, R.wicker); }
    glBody(GLC, G, p, R, ch, { hem: -2, tail: 6 });
    if (p.ra <= 100) glTongs(G, p, R);
    castArm(G.sR, G.elR, G.hand, R.coat, R.rag, 1.6);
    sprKeep(st, true, o.tint, '#ffc890');
  },
};

for (const [k, n] of [['rbA', 'The Lineman'], ['rbB', 'The Weathervane'], ['rbC', 'The Catcher']]) stKit(k, n, 1400);
for (const [k, n] of [['glA', 'The Basket'], ['glB', 'The Little Herder'], ['glC', 'The Lamp']])
  KITS[k] = { name: n, art: k, hp: 700, stats: { str: 30, mag: 60, def: 6, res: 14, spd: 34, eva: 20 }, stagger: 16, moves: [] };
