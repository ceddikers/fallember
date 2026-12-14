'use strict';
// The healer (v0.26.0): the party's fifth, a lantern-bearer. From the description in
// docs/look/portrait-prompts.md 7c (the woman; a first look the user has not seen, drawn the way the mage and
// the duelist are). A long dark-brown braid over her near shoulder, a soft fringe, warm amber eyes; a long
// robe with its hood up (v0.26.1, the user: "Healer needs the hood!"); since plan 42 (B1) navy-violet with gold embroidery
// on the hood's edge, the cape and the hem, a cream apron and underskirt, a leather belt with a pouch and bells (her pale block);
// and a gnarled wooden crook staff with a brass lantern hanging from its crook, the one warm light on her (her loud
// colour, and where her magic comes from).
//
//   1-5 hair   a s S skin   e i eye and iris   r R t T robe   o O gold   w W cream   L l leather   b brass
//
// Her poses use the shared channels (js/cast.js): the near hand holds the staff at wa (-90 upright); pull is
// how far the lantern has swung on its chain (-1 back .. 1 forward); glow its light.

const HEAL = { hip: 14.6, pal: {
  1: '#120a06', 2: '#24140c', 3: '#3e2616', 4: '#5e3c24', 5: '#82583a',
  a: '#6e3c26', s: '#a0643e', S: '#c88a5e', e: '#1a0c08', i: '#f0a830',
  r: '#120c22', R: '#221a3e', t: '#382c62', T: '#54468a',
  o: '#a8681c', O: '#e8a83c', w: '#bca888', W: '#ece0c4',
  L: '#3e2214', l: '#7a4a2a', b: '#e0a840',
} };
// (plan 42, B1) after the user's turnaround (docs/look/art-round2/turnarounds/healer.png): a navy-violet hood and
// cape with gold embroidery along the hood's edge and the cape's hem, a cream apron over the dress on a leather
// belt, warm brown skin; hair falling beside her face inside the hood. Letters as before, and L l leather, b brass.
HEAL.head = [
  '....rrRRRrr.....',
  '..rrRtttTTRr....',
  '.rRttTTTTTtRr...',
  'rRtTTTTTTTTtRr..',
  'rRtToOoOoOoOtRr.',
  'rRtOTrrrrrrrrOtr',
  'rRoTr34443444rOr',
  'rROr443S34S33ror',
  'rRor43SSS3SS3rOR',
  'rROr4SSSSSSS3ror',
  'rRor3SeSSSeS3rOr',
  'rROr3SiSSSiS3ro.',
  'rRRor4SSSSSsrOr.',
  '.rRtrasSSSs.ro..',
  '..rRtrasSa..rT..',
  '...rRt.aa...T...',
];
HEAL.torso = [
  '.....rRtTtR.....',
  '....rRtwWtRr....',
  '...rRtTwWWtTRr..',
  '..rRtTtTwWtTtRr.',
  '..rRtTtTtWtTtRr.',
  '..rOoOtOoOtOoOr.',
  '...rRlWWWWlRr...',
  '...rRlWWwWlRr...',
  '....LLLbLLLL....',
  '....wWWWWWWw....',
  '....rWWWWWWw....',
  '....rRtWWwRr....',
  '...rRtTWWwtRr...',
  '...rRtTWWwtRr...',
];
HEAL.ramps = {
  robe: ['#120c22', '#221a3e', '#382c62', '#54468a'],
  robeF: ['#0c0818', '#1a1430', '#2a2250', '#40367a'],
  white: ['#7a6850', '#bca888', '#ece0c4', '#fff6e2'],
  gold: ['#5a3410', '#a8681c', '#e8a83c', '#ffe2a0'],
  skin: ['#6e3c26', '#a0643e', '#c88a5e', '#e8b088'],
  skinF: ['#54301e', '#82502f', '#a8724c', '#c89470'],
  hair: ['#1a0e08', '#34200f', '#523420', '#74502e'],
  wood: ['#4a3422', '#86643e', '#bc9464', '#e4c898'],
  brass: ['#4a3410', '#8a661c', '#d8a838', '#fff0a8'],
  lamp: ['#c06a10', '#f0a830', '#ffe9a8', '#ffffff'],
  dim: ['#3a2a14', '#6a4a1c', '#a87a30', '#d8b060'],
  boot: ['#1e120a', '#3e2616', '#64402a', '#8a6244'],
  leather: ['#2e180c', '#5a341c', '#86522c', '#b07a48'],
  lav: ['#3a2860', '#6a4aa0', '#9a7ad0', '#c8b0f0'],
  leaf: ['#1e3018', '#3a5a2a', '#6a8a44', '#a0c070'],
};
const HEAL_TOP = 25, HEAL_BUTT = 14;          // the staff's length above and below her hand

// a pose: the staff hand at (hx, hy), the staff at ang; the other hand where o says
const healHold = (hx, hy, ang, o = {}) => Object.assign({ rHx: hx, rHy: hy, rEx: hx - 4, rEy: hy + 1, wa: ang, pull: 0, glow: 0.3, lEx: 4, lEy: -19, lHx: 3, lHy: -15, wk: 1 }, o);

const HEAL_POSES = (function () {
  const P = {};
  // at ease: the staff planted upright beside her, her other hand at her chest
  P.idle = castPose(healHold(9, -16, -90, { ff: 3, fb: -3, rEx: 3, rEy: -15 }));
  P.home = castPose(P.idle);
  // her turn: the staff taken in both hands and leant forward, the lantern out in front
  P.ready = castPose(healHold(4, -17, -74, { ff: 5, fb: -4, drop: 1, lEx: 3, lEy: -20, lHx: 6, lHy: -22, glow: 0.55 }));
  P.settle = castPose(healHold(8, -16, -86, { ff: 4, fb: -3, glow: 0.4 }));
  // (v0.48.0) Item: the free hand drawn back, then a bottle thrown up and forward to whoever it's for
  P.tossW = castPose(Object.assign({}, P.ready, { lean: -1, drop: 1, lEx: -3, lEy: -18, lHx: -7, lHy: -15 }));
  P.toss = castPose(Object.assign({}, P.ready, { lean: 2, lEx: 8, lEy: -24, lHx: 14, lHy: -30 }));
  P.tossF = castPose(Object.assign({}, P.ready, { lean: 1, lEx: 8, lEy: -21, lHx: 14, lHy: -24 }));
  // the toll: the staff lifted, struck down on the ground (the lantern swings out and rings), swinging back
  P.tollUp = castPose(healHold(8, -22, -86, { ff: 4, fb: -4, lean: -1, tip: -6, lEx: 3, lEy: -22, lHx: 5, lHy: -27, pull: -0.5, glow: 0.6 }));
  P.toll = castPose(healHold(9, -15, -82, { ff: 5, fb: -4, drop: 2, lean: 1, tip: 5, lEx: 4, lEy: -18, lHx: 6, lHy: -20, pull: 1, glow: 1 }));
  P.tollF = castPose(healHold(9, -15, -84, { ff: 5, fb: -4, drop: 1, lEx: 4, lEy: -18, lHx: 6, lHy: -20, pull: -0.6, glow: 0.7 }));
  // the lantern raised high in both hands (her healing and her blessings)
  P.raiseUp = castPose(healHold(8, -21, -88, { ff: 4, fb: -4, drop: 1, lEx: 3, lEy: -21, lHx: 4, lHy: -25, glow: 0.6 }));
  P.raise = castPose(healHold(7, -27, -92, { ff: 4, fb: -4, lean: -1, tip: -12, lEx: 4, lEy: -25, lHx: 4, lHy: -31, pull: -0.3, glow: 1 }));
  P.raiseF = castPose(healHold(7, -25, -90, { ff: 4, fb: -4, tip: -8, lEx: 4, lEy: -24, lHx: 4, lHy: -29, pull: 0.3, glow: 0.8 }));
  // the staff levelled at one of them, the lantern hanging from its end
  P.point = castPose(healHold(5, -19, -34, { ff: 6, fb: -4, drop: 1, lean: 1, lEx: 0, lEy: -17, lHx: -2, lHy: -14, pull: 0.6, glow: 1 }));
  P.pointF = castPose(healHold(5, -19, -40, { ff: 6, fb: -4, drop: 1, lEx: 0, lEy: -17, lHx: -2, lHy: -14, pull: -0.3, glow: 0.7 }));
  // the lantern thrust out at the enemies, its shutter thrown open
  P.flareOut = castPose(healHold(7, -21, -22, { ff: 7, fb: -5, drop: 2, lean: 2, tip: 4, rEx: 1, rEy: -19, lEx: -1, lEy: -18, lHx: 2, lHy: -19, pull: 0.8, glow: 1 }));
  P.flareOutF = castPose(healHold(6, -21, -30, { ff: 7, fb: -5, drop: 2, lean: 1, rEx: 1, rEy: -19, lEx: -1, lEy: -18, lHx: 2, lHy: -19, pull: -0.2, glow: 0.7 }));
  // (v0.89.1, plan 43) her songs danced, not only tapped: she sways from foot to foot as the bell calls (swA, swB), and
  // answers it on one side and then the other: a stamp with the near foot and her free hand flung out (tollL), and one
  // turned from the hips with the lantern swung the other way (tollRU, tollR); after a toll she rides up off it (tollO).
  P.swA = castPose(healHold(7, -18, -80, { ff: 4, fb: -5, drop: 2, lean: 1, tip: 4, lEx: 4, lEy: -20, lHx: 8, lHy: -22, pull: 0.7, glow: 0.55 }));
  P.swB = castPose(healHold(5, -18, -92, { ff: 5, fb: -3, fby: 1, drop: 0, lean: -2, tip: -6, lEx: 2, lEy: -20, lHx: 4, lHy: -24, pull: -0.7, glow: 0.65 }));
  P.tollL = castPose(healHold(10, -15, -76, { ff: 8, fb: -5, drop: 4, lean: 3, tip: 8, lEx: -5, lEy: -21, lHx: -10, lHy: -24, pull: 1, glow: 1 }));
  P.tollRU = castPose(healHold(5, -24, -98, { ff: 2, ffy: 4, fb: -4, drop: 0, lean: -3, tip: -10, lEx: 5, lEy: -24, lHx: 9, lHy: -29, pull: -1, glow: 0.7 }));
  P.tollR = castPose(healHold(8, -15, -94, { ff: 3, fb: -7, drop: 4, lean: -1, tip: 2, lEx: 6, lEy: -20, lHx: 12, lHy: -19, pull: -1, glow: 1 }));
  P.tollO = castPose(healHold(8, -18, -86, { ff: 4, fb: -3, fby: 1, drop: -1, lean: 0, tip: -4, lEx: 3, lEy: -21, lHx: 6, lHy: -24, pull: 0.5, glow: 0.75 }));
  // sending the light: wound back with the staff over her shoulder (sendG), and cast forward with a long step (send)
  P.sendG = castPose(healHold(0, -24, -128, { ff: 3, ffy: 3, fb: -6, drop: 3, lean: -4, tip: -8, lEx: 5, lEy: -21, lHx: 10, lHy: -23, pull: -1, glow: 0.8 }));
  P.send = castPose(healHold(9, -20, -30, { ff: 11, fb: -8, drop: 4, lean: 4, tip: 4, lEx: -4, lEy: -20, lHx: -10, lHy: -22, pull: 1, glow: 1 }));
  P.sendF = castPose(healHold(8, -19, -44, { ff: 10, fb: -7, drop: 3, lean: 2, lEx: -3, lEy: -19, lHx: -8, lHy: -18, pull: -0.5, glow: 0.7 }));
  // Dazzle: the lantern hugged in with her back half turned (dzG), then thrown out at arm's length, braced against it (dz)
  P.dzG = castPose(healHold(1, -19, -104, { ff: 3, fb: -6, drop: 5, lean: 3, tip: 12, lEx: 4, lEy: -18, lHx: 4, lHy: -22, pull: 0, glow: 0.2 }));
  P.dz = castPose(healHold(11, -23, -18, { ff: 11, fb: -10, drop: 5, lean: 1, tip: -6, lEx: -5, lEy: -23, lHx: -11, lHy: -28, pull: 0.8, glow: 1 }));
  P.dzF = castPose(healHold(9, -22, -28, { ff: 9, fb: -9, drop: 4, lean: -2, tip: -4, lEx: -4, lEy: -21, lHx: -9, lHy: -23, pull: -0.3, glow: 0.8 }));
  // Daybreak: down low with the lantern at her knees (dkG), and up with it on her toes as the sun comes (dkU), arms wide as
  // it breaks (dkO)
  P.dkG = castPose(healHold(8, -11, -70, { ff: 8, fb: -6, drop: 7, lean: 4, tip: 14, lEx: 4, lEy: -15, lHx: 9, lHy: -14, pull: 0.4, glow: 0.7 }));
  P.dkU = castPose(healHold(6, -29, -92, { ff: 3, fb: -3, drop: -2, lean: -2, tip: -14, lEx: 4, lEy: -27, lHx: 4, lHy: -33, pull: 0, glow: 1 }));
  P.dkO = castPose(healHold(11, -25, -66, { ff: 6, fb: -5, drop: 1, lean: -2, tip: -14, lEx: -6, lEy: -25, lHx: -13, lHy: -29, pull: 0.6, glow: 1 }));
  // answers to an enemy's blow: the staff across her; braced lower; a step back; hurt; and her counter, a
  // flash of the lantern in its face
  P.guard = castPose(healHold(3, -18, -62, { ff: 5, fb: -5, drop: 2, lean: -1, lEx: 3, lEy: -21, lHx: 7, lHy: -24, glow: 0.5 }));
  P.braced = castPose(Object.assign({}, P.guard, { drop: 4, lean: -2 }));
  P.hop = castPose(healHold(2, -19, -80, { ff: 2, fb: -4, lean: -3, tip: -6, lEx: 2, lEy: -22, lHx: 4, lHy: -26, pull: 0.7, glow: 0.4 }));
  P.hurt = castPose(healHold(7, -15, -76, { ff: 3, fb: -5, drop: 2, lean: -4, tip: -14, lEx: -3, lEy: -17, lHx: -7, lHy: -15, pull: 1, glow: 0.15 }));
  P.counter = castPose(P.flareOut);
  P.hfDraw = castPose(P.tollUp); P.hfCoil = castPose(P.raiseUp); P.cutC = castPose(P.flareOut); P.followC = castPose(P.flareOutF);
  // braced on her turn: behind the planted staff, both hands on it
  P.bracing = castPose(healHold(9, -17, -90, { ff: 5, fb: -5, drop: 4, lean: 1, lEx: 3, lEy: -19, lHx: 5, lHy: -21, glow: 0.4 }));
  // down: on her knees, holding herself up by the staff, the lantern nearly out
  P.kneel = castPose(healHold(9, -15, -90, { ff: 5, fb: -4, drop: 7, lean: 2, tip: 16, lEx: 3, lEy: -14, lHx: 5, lHy: -18, glow: 0.1 }));
  return castPoses(P);
})();

function healRig(p) {
  const G = castRig(HEAL, p), at = castAt(G.hand, p.wa);
  G.at = at; G.top = at(HEAL_TOP); G.butt = at(-HEAL_BUTT);
  if (G.butt.y > -0.5) { const sn = Math.sin(p.wa * D2R); if (sn < -0.2) G.butt = at(-Math.max(2, (G.hand.y + 0.5) / sn)); }          // (the staff's foot rests on the floor, never in it)
  // the crook at the staff's top reaches toward the enemies; the lantern hangs from it on a short chain,
  // and swings (always below its hook)
  G.hook = { x: G.top.x + 3, y: G.top.y + 0.5 };
  const sw = clamp(p.pull, -1, 1);
  G.lamp = { x: G.hook.x + Math.round(sw * 3), y: G.hook.y + 5 - Math.round(Math.abs(sw)) };
  G.braidAt = { x: G.headX + 3.5, y: G.headY + 14 }; G.hoodAt = { x: G.sR.x - 1, y: G.sR.y - 1 };
  return G;
}

ART.healer = {
  rest: 'idle',
  poses: HEAL_POSES,
  face: { x: 1, y: -31 },
  hitY: 21,
  tall: 46,
  noSwing: true,          // (her blows are bell tolls and light: no swing, no blade)
  react: {
    riposte: castStand([[0, 'braced'], [0.07, 'guard'], [0.17, 'hfDraw'], [0.31, 'hfCoil'], [0.345, 'cutC'], [0.46, 'followC'], [0.66, 'settle'], [0.9, 'idle']]),
  },
  shoulder: p => healRig(p).sR,
  // the lantern (where her light is)
  crystal(p) { return healRig(p).lamp; },
  butt(p) { return healRig(p).butt; },
  draw(p, st, o = {}) {
    const ch = castRamps(HEAL), R = HEAL.R, G = healRig(p);
    const CL = o.cloth || clothRest(ART.healer.cloth(p, 0));
    prBegin(-70, -96, 80, 14);
    // behind her: the hood's fall down her back, under her head
    prPart(); prEll({ x: G.hoodAt.x - 1, y: G.hoodAt.y + 1 }, 3.4, 3.2, R.robeF);
    // the far arm in its long sleeve
    const arm = (s, e, h, W, H) => {
      prPart(); prCap(s, e, 1.8, 1.7, W);
      const m = { x: lerp(e.x, h.x, 0.7), y: lerp(e.y, h.y, 0.7) + 0.6 };
      prPart(); prCap(e, m, 1.7, 2.4, W); prPart(); prEll(m, 2.2, 2.2, R.gold, 0.4); prPart(); prCap(e, { x: lerp(e.x, m.x, 0.8), y: lerp(e.y, m.y, 0.8) }, 1.7, 2.3, W);
      prPart(); prCap(m, { x: lerp(m.x, h.x, 0.6), y: lerp(m.y, h.y, 0.6) }, 1.1, 1.0, R.white);          // (the dress's cream cuff under the wide sleeve)
      prPart(); prEll(h, 1.3, 1.2, H);
    };
    arm(G.sL, G.elL, G.handL, R.robeF, R.skinF);
    // her feet under the robe, then the robe's skirt (it spreads to her stance), the white apron down its
    // front, gold at the hem
    // (plan 42) laced brown boots: a short shaft under the hem and the foot
    for (const L of [G.back, G.front]) { prPart(); prCap({ x: L.F.x + 0.2, y: L.F.y - 1.2 }, { x: L.F.x + 0.4, y: L.F.y + 0.6 }, 1.2, 1.2, R.boot); prCap({ x: L.F.x - 0.6, y: L.F.y + 1 }, { x: L.F.x + 2.2, y: L.F.y + 1.2 }, 1.2, 1.0, R.boot); }
    const hy = G.hipY - 1, hemY = -2 - G.air, hm = Math.round(p.hem || 0), hl = Math.min(p.fb, -3) - 2.5 + hm, hr = Math.max(p.ff, 3) + 3 + hm;          // (plan 17, healer's songs) hem: the skirt's hem trailing her
    // the cream underskirt's ruffle peeking under the robe, the robe with its band of gold embroidery above the hem
    // (a running line, a leaf rising from it every few pixels), the cream apron down its front with a sprig of
    // lavender stitched near its foot
    prPart(); prPoly([{ x: -4, y: hy + 4 }, { x: 4, y: hy + 4 }, { x: hr + 0.4, y: hemY }, { x: hl - 0.4, y: hemY }], R.white, 0.4);
    const rh = hemY - 2;
    prPart(); prPoly([{ x: -4.5, y: hy }, { x: 4.5, y: hy }, { x: hr, y: rh }, { x: hl, y: rh }], R.robe, 0.5);
    for (let x = Math.ceil(hl) + 1, n = 0; x < hr - 0.5; x++, n++) { prDot({ x, y: rh - 1 }, n % 2 ? R.gold.m : R.gold.l); if (n % 3 === 1) prDot({ x, y: rh - 2 }, R.gold.m); }
    prPart(); prPoly([{ x: 0, y: hy }, { x: 3.6, y: hy }, { x: hr - 2.6, y: hemY - 3 }, { x: hr - 6.4, y: hemY - 3 }], R.white, 0.3);
    { const ax = Math.round(hr - 4.6), ay = Math.round(hemY - 5); prDot({ x: ax, y: ay }, R.leaf.m); prDot({ x: ax, y: ay - 1 }, R.lav.l); prDot({ x: ax + 1, y: ay - 2 }, R.lav.m); prDot({ x: ax - 1, y: ay - 1 }, R.leaf.l); }
    castTorso(HEAL, G, HEAL.torso, ch);
    // the leather pouch on her hip (a flower tucked in it) and two little bells hanging from the belt
    { const px = -6 + Math.round(G.lean * 0.3), py = Math.round(G.hipY) - 3;
      prPart(); prPoly([{ x: px, y: py }, { x: px + 3.4, y: py }, { x: px + 3.4, y: py + 3.6 }, { x: px + 0.2, y: py + 3.6 }], R.leather, 0.5);
      prDot({ x: px + 1, y: py }, R.leather.d); prDot({ x: px + 2, y: py }, R.leather.d); prDot({ x: px + 1.5, y: py + 1 }, R.gold.l);
      prDot({ x: px + 1, y: py - 1 }, R.white.l); prDot({ x: px + 2, y: py - 1 }, R.leaf.m);
      const bx = px + 4.6; prDot({ x: bx, y: py + 0.4 }, R.gold.d); prDot({ x: bx, y: py + 1.4 }, R.gold.l); prDot({ x: bx + 1, y: py + 0.6 }, R.gold.d); prDot({ x: bx + 1, y: py + 2.2 }, R.gold.m); }
    // the sash's ends at her hip
    prPart(); prRibbon(CL.sash, 1.3, 1.9, R.white, { phase: 0.8 });
    castHead(HEAL, G, HEAL.head, ch, p.tip);
    // the braid over her near shoulder, a gold tie at its end
    const B = CL.braid; prPart(); prChain(B, B.map((q, i) => 1.7 - i * 0.16), R.hair, 0.6);
    for (let i = 1; i < B.length - 1; i++) prDot({ x: B[i].x + (i % 2 ? 0.6 : -0.4), y: B[i].y }, R.hair.l);
    prDot(B[B.length - 1], R.gold.l); prDot({ x: B[1].x, y: B[1].y - 0.4 }, R.white.l);          // (a small white flower in the braid)
    // the staff: gnarled wood, a crook at its top, the lantern on its chain; little bells on its binding
    if (!o.noBlade) lookLantern(G, R, p);          // (v0.41.0) the lantern she carries (js/weapons.js)
    // the near arm: her hand on the staff
    arm(G.sR, G.elR, G.hand, R.robe, R.skin);
    sprKeep(st, true, o.tint, '#fff4d0');
  },
  cloth(p, t) {
    const G = healRig(p), fwd = clamp(p.lean / 5, 0, 1);
    return {
      braid: { at: G.braidAt, dir: 96 + p.tip * 0.5, n: 6, seg: 2.0, droop: 0.9, K: 11, Z: 0.5, wave: 1 + 2 * fwd, wf: 2.5 },
      sash: { at: { x: -3, y: G.hipY - 3 }, dir: 110 + 20 * fwd, n: 4, seg: 2.2, droop: 0.7, K: 9, Z: 0.45, wave: 1.5 + 3 * fwd, wf: 3 },
    };
  },
  // Standing by: she breathes, the lantern turning a little on its chain; now and then she lifts it to look
  // at the party, or bows her head over it. On her turn the light breathes brighter.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id);
    p.pull += 0.25 * Math.sin(q * 1.3);
    if (c.braced) return;
    if (c.ready) { p.glow = clamp(p.glow + 0.25 * Math.sin(q * 2.1), 0, 1); return; }
    const T = (t + id * 2.7) % 10.4;
    if (T < 2) { const s = Math.sin(Math.PI * Math.floor(T * 30) / 60); p.tip += 8 * s; p.lHy += 1 * s; p.glow = clamp(p.glow + 0.3 * s, 0, 1); }
    else if (T > 5 && T < 6.6) { const s = Math.sin(Math.PI * Math.floor((T - 5) * 30) / 48); p.rHy -= 3 * s; p.rEy -= 2 * s; p.wa += 6 * s; p.glow = clamp(p.glow + 0.4 * s, 0, 1); }
  },
};
