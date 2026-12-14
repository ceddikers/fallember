'use strict';
// The mage (v0.13.0, docs/plan/done/04 step 6): the party's second member, a caster. Drawn the way the hero
// and the keepers are (the sprite library's rules): a hand-drawn head and body in pixel letters, a
// skirt map over her boots, arms and staff drawn in code round them, her hair ribbons and sash tails as
// cloth that trails every move (see clothStep), kept as a sprite with a coloured outline.
//
// Her look (v0.13.1, the user: "i was thinking more like yuna design from ffx? less dark and more cute?").
// A gentle summoner-healer, light and soft, her own design (not Yuna's outfit): warm honey-brown hair
// with side bangs and a long high ponytail tied with a pink flower and ribbon (v0.13.2, the user: "id
// like her to have a ponytail but also using a grimoire!"); a rounder, open face with both eyes showing
// and a touch of blush; a cream-white robe with wide bell sleeves and gold trim; one big block of loud
// colour, a rose-pink sash tied in a large bow at the back with long tails; a long soft periwinkle
// skirt with a gold hem over little brown boots. She casts from a grimoire (rose-plum cover, gold
// corners and clasp): hugged to her chest standing by, floating open before her as she casts, a page
// turning on each key. (v0.13.0's first draft was a dark slate caster with a teal sash and a staff.)
// (plan 42, 2026-12-11) Redrawn from the user's turnaround (docs/look/art-round2/turnarounds/mage.png): auburn
// wavy hair with a lock either side of the face; a cream dress with a gold-edged capelet and a red gem at the
// collar; a knee-length rose-wine overskirt open over a cream front panel, gold hem, a cream frill; tall brown
// boots with cream cuffs; a wine-red grimoire. White ribbon tails, small dusty-rose flower and slim ponytail kept.
//
//   1-5 hair   a s S skin   e i eye and iris   b blush   f F the flower   p q r t v robe (shade to white)
//   g G gold trim   k K J X rose sash   c C d D skirt   o O Q boots
//
// Her poses are points in screen pixels from her feet, facing the enemies (x+ toward them): elbows and
// hands (near arm r, far arm l); the book's middle (bx, by), how open it is (bo: 0 shut .. 1 open), its
// tilt (br: degrees) and a page turning over (bf: 0 .. 1); drop (the body lowered: 3 or more is a
// lunge), lean (shoulders and head forward of the hips), tip (the head tipped back, degrees), look (0 SE,
// 1 E, 2 S), glow (the pages' light, 0..1), palm (light in her free hand, 0..1), sb (1: the book behind her).

const MAGE = { pal: {
  1: '#3a1812', 2: '#6a2e1c', 3: '#9a4a2a', 4: '#c27244', 5: '#e4a46c',
  a: '#b07060', s: '#ebb498', S: '#fde0c8', e: '#2a1420', i: '#6a8ae0', b: '#f4a0a4',
  f: '#e8608e', F: '#fff2f6',
  p: '#6a5448', q: '#a89480', r: '#d8c8b0', t: '#f2e8d6', v: '#fffaf0',
  g: '#b8882e', G: '#f8d878',
  k: '#7a2440', K: '#c04a6a', J: '#ec7a98', X: '#ffcad8',
  c: '#4a1430', C: '#7a2448', d: '#a8385e', D: '#cc5a80',
  o: '#3a1a16', O: '#62301e', Q: '#8e5232',
} };

MAGE.head = {
// (plan 42, 2026-12-11) her hair redone from the turnaround: auburn, long and wavy, a lock either side of the face
// falling past her chin onto the shoulders, the ponytail high at the back
  SE: [
    '......2...3.....',
    '..fF2232342.....',
    '..Ff234444322...',
    '..234455554432..',
    '.2344555555443..',
    '.234455555554432',
    '1233445554455432',
    '1233444343544332',
    '123344S3SS344332',
    '12334SSSSSS34432',
    '1123sSSSSSSSS342',
    '.12asSSeSSSeS342',
    '.123sSSiSSSiS242',
    '.12.asbSSSSbs232',
    '.123.asSSSSs.32.',
    '..12..asSSa.232.',
    '..121..aaa..12..',
    '...1........2...',
  ],
  E: [
    '.....2...3......',
    '.fF22332342.....',
    '.Ff344444322....',
    '.2344555554432..',
    '23445555555443..',
    '2344555555554...',
    '1234455445544...',
    '12334443435443..',
    '1233443SS34S43..',
    '12334SSSSSSSS3..',
    '11233SSSSSSSSS..',
    '.123sSSSSSeSSS..',
    '.1232SSSSSiSSSS.',
    '.123asSSSSbSSs..',
    '.1232asSSSSSs...',
    '..123.asSSSa....',
    '..1232..aa......',
    '...12...........',
  ],
  S: [
    '......2..3......',
    '..fF2233432.....',
    '..Ff44444432....',
    '..234455554432..',
    '.23445555554432.',
    '1234555555554432',
    '1234455445544321',
    '1234434334434321',
    '12343SSSSSS34321',
    '1233SSSSSSSS3321',
    '1232SSSSSSSS2321',
    '1232SeSSSSeS2321',
    '.232SiSSSSiS232.',
    '.23.sbSSSSbs.32.',
    '.32..sSSSSs..23.',
    '.232..sSSs..232.',
    '..23...aa...32..',
    '..2..........2..',
  ],
};
// (v0.43.0) her startled face, front on: brows up, eyes wide, a small open mouth
MAGE.head.Sfear = MAGE.head.S.map((row, j) => j === 10 ? '1232SeSSSSeS2321' : j === 11 ? '1232SvSSSSvS2321' : j === 14 ? '.32..sSaaSs..23.' : row);
// (the ponytail's tie at the back of the head, in the head map, under the flower)
MAGE.tie = { SE: [3, 3], E: [2, 3], S: [3, 3] };

MAGE.torso = [
  '.....gtvtg......',
  '...rtvgKgvtr....',
  '..rtvvtgGtvvtr..',
  '.qrtvvvtgtvvtrq.',
  '.gGrvvttgttvrGg.',
  '..gGGtttgttGGg..',
  '..qrtvtrgtvtrq..',
  '..qrtvttgttrq...',
  '..kKJJXJJJKKk...',
  '..kKJJJJJKKkk...',
  '..cCDDgvgDCCc...',
  '.cCDDdgtvgdCCc..',
  '.cCDDdgtvgddCc..',
  'cCDDddgtvgdCCc..',
  'cCGDddgtvgdGCc..',
  'cCDDddgrtvgddCCc',
];
// (plan 42) her skirt to the knee, as in the turnaround: a rose-wine overskirt open at the front on a cream panel,
// gold at its edges and hem, a cream frill under it, and tall brown boots with cream cuffs. The torso's skirt rows
// stop at the hips (row 12) so this map's hem and frill always show, however low she crouches.
MAGE.legs = {
  stand: [
    'cCDDddgtvgddCCc.',
    'cCDDddgtvgddCCc.',
    'cCDDddgtvgdddCCc',
    'cCDDddgrtvgddCCc',
    'cCDDddgrtvgddCCc',
    'cCDDddgrtvgddCCc',
    'cCGDddgrtvgdGdCc',
    'cCDDddgrtvgddCCc',
    'cCDDddgrtvgddCCc',
    'gGGGGGgrtvgGGGGg',
    'qrtvtrtvvtrtvtrq',
    '..qtvq...qtvq...',
    '..oOQo...oOQo...',
    '..oGOo...oGOo...',
    '..oOOoo..oOOoo..',
  ],
  lunge: [
    '...cDdgtvgddCc....',
    '..cCDdgtvgddCCc...',
    '.cCDDdgtvgdddCCc..',
    'cCDDddgrtvgdddCCc.',
    'cCDDddgrtvgddddCCc',
    'cCGDddgrtvgdddGdCc',
    'cCDDddgrtvgdddddCc',
    'gGGGGGgrtvgGGGGGGg',
    'qrtvtrtvtvvtrtvtrq',
    'qtvq..........qtvq',
    'oOQo..........oOQo',
    'oGOoo........oGOoo',
  ],
};

// (v0.24.1) seated: her lap and thighs going forward to the knee, the skirt draped down in front over her shins
// and a little over the log behind, the gold hem and the toe of a boot showing at the front. Drawn from the waist
// (the torso's rows from the sash up go on top), x from -8, facing right.
MAGE.legs.sit = [
  '.cCDDdddDDDDDdCc..',
  'cCDDdddDDDDDDDDdCc',
  'cCDdddddddddddddCc',
  'ccCCCCCCCCCCCdDDCc',
  'cCc.........cdDDCc',
  '............cdDDCc',
  '............gGGgOQ',
];

MAGE.ramps = {
  sleeve: ['#a08a78', '#d8c8b0', '#f2e8d6', '#fffaf0'],
  far: ['#7a6a60', '#a89888', '#c8baa6', '#ddd2c0'],
  cuff: ['#8a6420', '#c8962e', '#f8d878', '#fff4c8'],
  hand: ['#b07060', '#ebb498', '#fde0c8', '#fff0e2'],
  handF: ['#8a5448', '#c89480', '#e4bca4', '#f4d4c0'],
  cover: ['#3a1018', '#6a2028', '#943644', '#bc5c62'],
  gold: ['#7a5a20', '#c8962e', '#f4d27a', '#fff4c8'],
  page: ['#b8a888', '#e4d8bc', '#fff6e4', '#ffffff'],
  crystal: ['#1a5a6a', '#3ab8c0', '#a0f4f0', '#f4ffff'],
  hair: ['#3a1812', '#6a2e1c', '#9e4c2a', '#d4844e'],
  rose: ['#8e4a5e', '#bc7488', '#dea2b0', '#f6e2e6'],          // (a dusty rose: "too pink, something a bit calmer and smaller")
  tail: ['#6a2e1c', '#9a4a2a', '#c27244', '#e4a46c'],          // (the ponytail: the head's own hair tones, lighter than 'hair')
  ribbon: ['#7e7496', '#d8d2e6', '#f8f6ff', '#ffffff'],
  sash: ['#7a2440', '#c04a6a', '#ec7a98', '#ffcad8'],
};

function mageChars() {
  if (MAGE.ch) return MAGE.ch;
  const c = {}, P = MAGE.pal;
  for (const k in P) c[k] = PK(P[k]);
  const dim = h => rgbHex(mixRGB(hexRGB(h), [22, 12, 24], 0.42));
  MAGE.R = {};
  for (const k in MAGE.ramps) { const [d, m, l, h] = MAGE.ramps[k]; MAGE.R[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; }
  return (MAGE.ch = c);
}

// ---------------------------------------------------------------- poses
// m(base, changes): a pose from another with some channels changed
const MAGE_BASE = { adv: 0, air: 0, rEx: -4, rEy: -13, rHx: -1, rHy: -16, lEx: 6, lEy: -14, lHx: 3, lHy: -18, bx: 1, by: -17, bo: 0, br: -10, bf: 0,
  drop: 0, lean: 0, tip: 0, look: 0, glow: 0.3, palm: 0, sb: 0, fear: 0 };
const mp = (o, from = MAGE_BASE) => Object.assign({}, from, o);
const MAGE_POSES = {};
(function () {
  const P = MAGE_POSES;
  // standing by: the grimoire shut and hugged to her chest
  P.idle = mp({});
  P.home = mp({});
  // her turn: the book open in her near hand, held out, the free hand raised with light in it
  P.ready = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -15, lEx: 9, lEy: -19, lHx: 12, lHy: -24, bx: 11, by: -17, bo: 1, br: 0, drop: 1, lean: 1, glow: 0.6, palm: 0.6 });
  P.settle = mp({ rEx: -2, rEy: -14, rHx: 6, rHy: -15, lEx: 7, lEy: -15, lHx: 7, lHy: -14, bx: 9, by: -16, bo: 0.6, br: -4, drop: 1, glow: 0.4, palm: 0.2 });
  // (v0.48.0) Item: the free hand drawn back, then a bottle thrown up and forward to whoever it's for
  P.tossW = mp(Object.assign({}, P.ready, { lean: -1, drop: 1, rEx: -2, rEy: -16, rHx: -5, rHy: -14, palm: 0 }));
  P.toss = mp(Object.assign({}, P.ready, { lean: 2, rEx: 4, rEy: -20, rHx: 10, rHy: -27, palm: 0.4 }));
  P.tossF = mp(Object.assign({}, P.ready, { lean: 1, rEx: 4, rEy: -18, rHx: 10, rHy: -22, palm: 0.2 }));
  // a spell: the book lets go of her hand and floats up open before her, her arms spread
  P.gather = mp({ rEx: -8, rEy: -16, rHx: -6, rHy: -22, lEx: 9, lEy: -18, lHx: 13, lHy: -22, bx: 14, by: -29, bo: 1, br: -6, drop: 3, lean: -1, glow: 0.8, palm: 1 });
  P.hold = mp({ rEx: -8, rEy: -18, rHx: -7, rHy: -24, lEx: 9, lEy: -20, lHx: 13, lHy: -25, bx: 15, by: -31, bo: 1, br: -4, drop: 3, glow: 0.9, palm: 1 });
  // each key: a page turns over and her hand sweeps through the rune, up and over, then down and across
  P.trA = mp({ rEx: -6, rEy: -19, rHx: -5, rHy: -24, lEx: 9, lEy: -22, lHx: 14, lHy: -28, bx: 15, by: -30, bo: 1, br: -8, bf: 0, drop: 3, lean: 1, glow: 0.9, palm: 1 });
  P.trAh = mp(P.trA, P.trA); Object.assign(P.trAh, { lHx: 18, lHy: -25, lEx: 11, bf: 1, lean: 2, glow: 1, by: -31 });
  P.trB = mp({ rEx: -6, rEy: -20, rHx: -4, rHy: -26, lEx: 10, lEy: -18, lHx: 15, lHy: -19, bx: 15, by: -31, bo: 1, br: -2, bf: 1, drop: 3, lean: 1, glow: 0.9, palm: 1 });
  P.trBh = mp(P.trB, P.trB); Object.assign(P.trBh, { lHx: 18, lHy: -18, bf: 0, lean: 2, glow: 1, by: -29 });
  // the cast: the book drawn in close, both hands back, then her hand thrust out and the book after it
  P.relDraw = mp({ rEx: -8, rEy: -19, rHx: -9, rHy: -24, lEx: 4, lEy: -20, lHx: 3, lHy: -26, bx: 10, by: -33, bo: 1, br: -15, drop: 3, lean: -2, glow: 1, palm: 1, tip: -6 });
  P.release = mp({ rEx: -7, rEy: -15, rHx: -9, rHy: -18, lEx: 10, lEy: -19, lHx: 17, lHy: -21, bx: 18, by: -27, bo: 1, br: 10, drop: 4, lean: 4, glow: 1, palm: 1, look: 1 });
  P.releaseF = mp(P.release, P.release); Object.assign(P.releaseF, { lHx: 18, lHy: -20, bx: 19, by: -26, lean: 5, glow: 0.6, palm: 0.5 });
  // the mend: the book raised open over her head in both hands, light poured down from it
  P.mendUp = mp({ rEx: -10, rEy: -22, rHx: -11, rHy: -29, lEx: 9, lEy: -25, lHx: 12, lHy: -30, bx: 3, by: -41, bo: 1, br: 0, drop: 1, lean: -1, glow: 1, palm: 1, tip: -8, look: 1 });
  P.mendUpF = mp(P.mendUp, P.mendUp); Object.assign(P.mendUpF, { rHy: -30, lHy: -30, by: -40, glow: 0.7, tip: -4 });
  // the storm: the book thrown up high, then brought down at the enemy
  P.stormUp = mp({ rEx: -10, rEy: -22, rHx: -12, rHy: -28, lEx: 10, lEy: -26, lHx: 13, lHy: -32, bx: 9, by: -41, bo: 1, br: -20, drop: 1, lean: -3, glow: 1, palm: 0.6, tip: -10, look: 1 });
  P.stormDown = mp({ rEx: 1, rEy: -16, rHx: 5, rHy: -18, lEx: 10, lEy: -19, lHx: 17, lHy: -19, bx: 17, by: -21, bo: 1, br: 25, drop: 5, lean: 5, glow: 1, palm: 0.6, look: 1 });
  P.stormDownF = mp(P.stormDown, P.stormDown); Object.assign(P.stormDownF, { bx: 18, by: -20, lean: 5, glow: 0.6 });
  // Wisp Bolts: the book open in her hand; a flick of the free hand, a flick of the book, then both
  P.boltDraw = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -15, lEx: 6, lEy: -16, lHx: 2, lHy: -21, bx: 11, by: -17, bo: 1, br: -6, drop: 2, lean: -1, glow: 0.8, palm: 0.6 });
  P.boltA = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -15, lEx: 10, lEy: -19, lHx: 16, lHy: -22, bx: 11, by: -17, bo: 1, br: -2, drop: 2, lean: 2, glow: 1, palm: 1 });
  P.boltAh = mp(P.boltA, P.boltA); Object.assign(P.boltAh, { lHx: 17, lHy: -21, lean: 3, glow: 0.7 });
  P.boltB = mp({ rEx: 4, rEy: -16, rHx: 11, rHy: -18, lEx: 6, lEy: -15, lHx: 5, lHy: -17, bx: 14, by: -20, bo: 1, br: 12, drop: 2, lean: 3, glow: 1, palm: 0.4, look: 1 });
  P.boltBh = mp(P.boltB, P.boltB); Object.assign(P.boltBh, { rHx: 12, bx: 15, lean: 3, glow: 0.7 });
  // (v0.14.2) the charge of Wisp Bolts: the book open in her near hand, her free hand drawing a mote up out
  // of its pages, a little higher and further each time, the third pulled back ready to throw
  P.moteA = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -16, lEx: 8, lEy: -18, lHx: 10, lHy: -20, bx: 11, by: -17, bo: 1, br: -4, drop: 1, lean: 1, glow: 0.8, palm: 0.6 });
  P.moteAh = mp(P.moteA, P.moteA); Object.assign(P.moteAh, { lEx: 9, lEy: -21, lHx: 12, lHy: -26, glow: 1, palm: 1 });
  P.moteB = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -16, lEx: 9, lEy: -19, lHx: 12, lHy: -21, bx: 11, by: -17, bo: 1, br: -2, drop: 1, lean: 1, glow: 0.8, palm: 0.6 });
  P.moteBh = mp(P.moteB, P.moteB); Object.assign(P.moteBh, { lEx: 11, lEy: -22, lHx: 15, lHy: -27, glow: 1, palm: 1, look: 1 });
  P.moteC = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -16, lEx: 8, lEy: -19, lHx: 10, lHy: -22, bx: 11, by: -18, bo: 1, br: -6, drop: 2, lean: 0, glow: 0.9, palm: 0.7 });
  P.moteCh = mp(P.moteC, P.moteC); Object.assign(P.moteCh, { lEx: 5, lEy: -20, lHx: 2, lHy: -25, lean: -2, tip: -4, glow: 1, palm: 1 });
  P.boltPull = mp({ rEx: -7, rEy: -17, rHx: -6, rHy: -21, lEx: 3, lEy: -18, lHx: 1, lHy: -22, bx: 12, by: -31, bo: 1, br: -10, drop: 3, lean: -2, glow: 1, palm: 1, tip: -4 });
  P.boltC = mp({ rEx: 4, rEy: -19, rHx: 11, rHy: -21, lEx: 10, lEy: -19, lHx: 16, lHy: -21, bx: 15, by: -31, bo: 1, br: 8, drop: 4, lean: 4, glow: 1, palm: 1, look: 1 });
  P.boltCh = mp(P.boltC, P.boltC); Object.assign(P.boltCh, { rHx: 12, lHx: 17, lean: 5, glow: 0.6, palm: 0.5 });
  // answers to an enemy's blow: the book held up open before her in both hands (her ward rises from it),
  // braced deeper; a hop back; hurt (thrown back, head back, the book knocked from her hands); the counter
  P.guard = mp({ rEx: 2, rEy: -13, rHx: 9, rHy: -16, lEx: 10, lEy: -17, lHx: 13, lHy: -21, bx: 12, by: -19, bo: 1, br: -20, drop: 2, lean: -1, glow: 1, palm: 0.6 });
  P.braced = mp(P.guard, P.guard); Object.assign(P.braced, { drop: 4, lean: -2 });
  P.hop = mp({ rEx: -9, rEy: -21, rHx: -11, rHy: -25, lEx: 9, lEy: -22, lHx: 12, lHy: -27, bx: -6, by: -30, bo: 0.5, br: 40, drop: 0, lean: -3, glow: 0.4, palm: 0.4, tip: -6, sb: 1 });
  P.hurt = mp({ rEx: -9, rEy: -14, rHx: -12, rHy: -17, lEx: 6, lEy: -12, lHx: 10, lHy: -9, bx: -9, by: -23, bo: 0.3, br: 60, drop: 2, lean: -4, glow: 0.1, palm: 0, tip: -14, look: 1, sb: 1 });
  P.counter = mp(P.release, P.release); Object.assign(P.counter, { glow: 1 });
  // down: on one knee, the shut book on the ground before her, head bowed
  P.kneel = mp({ rEx: 2, rEy: -11, rHx: 6, rHy: -9, lEx: 6, lEy: -9, lHx: 8, lHy: -7, bx: 8, by: -5, bo: 0, br: 80, drop: 6, lean: 3, glow: 0.1, palm: 0, tip: 10, look: 2 });
  // Brace: the book hugged shut, head bowed, its light bright
  P.bracing = mp({ drop: 2, lean: 1, glow: 1, tip: 6, look: 2 });
  // Lumen Ward (v0.14.0): both arms thrown wide, the book floating open at her chest, the shell rising
  P.wardOpen = mp({ rEx: -10, rEy: -17, rHx: -15, rHy: -20, lEx: 11, lEy: -17, lHx: 18, lHy: -21, bx: 18, by: -21, bo: 1, br: 0, drop: 2, lean: 0, glow: 1, palm: 1, tip: -4, look: 1 });
  P.wardOpenF = mp(P.wardOpen, P.wardOpen); Object.assign(P.wardOpenF, { rHy: -19, lHy: -20, by: -20, glow: 0.7, tip: -2 });
  // Quicken: the book at her hip, a flick of the free hand up and out at the one she quickens
  P.quick = mp({ rEx: 1, rEy: -14, rHx: 8, rHy: -15, lEx: 11, lEy: -22, lHx: 18, lHy: -28, bx: 11, by: -18, bo: 1, br: 4, drop: 2, lean: 3, glow: 1, palm: 1, look: 1 });
  P.quickF = mp(P.quick, P.quick); Object.assign(P.quickF, { lHx: 19, lHy: -27, lean: 3, glow: 0.6, palm: 0.6 });
  // Wishfall: the book thrown up high and left hanging there open; her hands sweep the stars down one by
  // one, up and over, then down and across; at the end both arms up to take hold of the sky, and down
  P.wishCall = mp({ rEx: -9, rEy: -23, rHx: -10, rHy: -31, lEx: 11, lEy: -25, lHx: 14, lHy: -33, bx: 5, by: -50, bo: 1, br: 0, drop: 0, lean: -2, glow: 1, palm: 1, tip: -10, look: 1 });
  P.wishHold = mp(P.wishCall, P.wishCall); Object.assign(P.wishHold, { rHy: -28, lHy: -30, rEy: -21, lEy: -23, by: -52, tip: -8 });
  P.wishA = mp({ rEx: -7, rEy: -19, rHx: -6, rHy: -25, lEx: 10, lEy: -24, lHx: 15, lHy: -32, bx: 6, by: -52, bo: 1, br: -4, drop: 1, lean: 1, glow: 1, palm: 1, tip: -8, look: 1 });
  P.wishAh = mp(P.wishA, P.wishA); Object.assign(P.wishAh, { lHx: 19, lHy: -27, lEx: 12, lean: 2, bf: 1 });
  P.wishB = mp({ rEx: -7, rEy: -21, rHx: -5, rHy: -28, lEx: 11, lEy: -19, lHx: 16, lHy: -21, bx: 6, by: -52, bo: 1, br: 4, bf: 1, drop: 1, lean: 1, glow: 1, palm: 1, tip: -6, look: 1 });
  P.wishBh = mp(P.wishB, P.wishB); Object.assign(P.wishBh, { lHx: 19, lHy: -19, lean: 2, bf: 0 });
  P.wishPull = mp({ rEx: -9, rEy: -25, rHx: -8, rHy: -34, lEx: 11, lEy: -26, lHx: 14, lHy: -35, bx: 4, by: -54, bo: 1, br: 0, drop: 0, lean: -3, glow: 1, palm: 1, tip: -12, look: 1 });
  P.wishDown = mp({ rEx: 2, rEy: -17, rHx: 8, rHy: -19, lEx: 10, lEy: -19, lHx: 18, lHy: -19, bx: 19, by: -21, bo: 1, br: 20, drop: 5, lean: 5, glow: 1, palm: 1, look: 1 });
  P.wishDownF = mp(P.wishDown, P.wishDown); Object.assign(P.wishDownF, { bx: 19, by: -20, lean: 5, glow: 0.6, palm: 0.6 });
  // (v0.89.1, plan 43) Wisp Bolts danced: a scoop down at the book and up on her toes with the first bit of frost on her
  // fingers, the second drawn out to the side, the third pulled back over her shoulder; then an overhand throw, a backhand
  // one that carries her up, and the last with both hands and the book, her whole weight going after it.
  const wb = c => Object.assign({}, P.moteA, c);
  P.wbA = wb({ drop: 4, lean: 3, tip: 6, lEx: 8, lEy: -15, lHx: 10, lHy: -12, look: 0 });
  P.wbAh = wb({ drop: 0, lean: 0, tip: -7, lEx: 10, lEy: -24, lHx: 13, lHy: -32, air: 2, glow: 1, palm: 1, look: 1 });
  P.wbB = wb({ drop: 4, lean: -1, tip: 5, lEx: 6, lEy: -15, lHx: 4, lHy: -14 });
  P.wbBh = wb({ drop: 1, lean: 3, tip: -3, lEx: 12, lEy: -22, lHx: 19, lHy: -27, glow: 1, palm: 1, look: 1 });
  P.wbC = wb({ drop: 5, lean: 3, tip: 6, lEx: 9, lEy: -15, lHx: 13, lHy: -13 });
  P.wbCh = wb({ drop: 3, lean: -4, tip: -8, lEx: 3, lEy: -23, lHx: -3, lHy: -29, glow: 1, palm: 1 });
  P.wbW1 = wb({ drop: 5, lean: -5, tip: -9, lEx: 2, lEy: -24, lHx: -5, lHy: -30, glow: 1, palm: 1 });
  P.wbT1 = wb({ drop: 4, lean: 5, tip: 5, lEx: 11, lEy: -18, lHx: 18, lHy: -16, glow: 1, palm: 1, look: 1 });
  P.wbW2 = wb({ drop: 6, lean: 3, tip: 7, lEx: 7, lEy: -14, lHx: 6, lHy: -11, glow: 1, palm: 1 });
  P.wbT2 = wb({ drop: 0, lean: 1, tip: -8, lEx: 11, lEy: -23, lHx: 18, lHy: -31, air: 2, glow: 1, palm: 1, look: 1 });
  P.wbW3 = wb({ drop: 5, lean: -5, tip: -10, rEx: -2, rEy: -20, rHx: 1, rHy: -27, bx: 4, by: -30, br: -22, lEx: 4, lEy: -24, lHx: 4, lHy: -33, glow: 1, palm: 1 });
  P.wbT3 = wb({ drop: 6, lean: 7, tip: 6, rEx: 5, rEy: -17, rHx: 13, rHy: -17, bx: 17, by: -19, br: 22, lEx: 11, lEy: -18, lHx: 19, lHy: -20, glow: 1, palm: 1, look: 1 });
  P.wbT3F = wb({ drop: 4, lean: 4, tip: 0, rEx: 4, rEy: -16, rHx: 12, rHy: -16, bx: 16, by: -18, br: 12, lEx: 11, lEy: -19, lHx: 18, lHy: -23, glow: 0.6, palm: 0.5, look: 1 });
  // Tidemend: water scooped up from her knees in both arms (mnA, mnAh), lifted (mnBh); down once more for the rest of it
  // (mnG) and heaved up over her head (mnUp), her arms coming down wide as it falls (mnOpen).
  const hd = c => Object.assign({}, P.hold, c);
  P.mnA = hd({ drop: 6, lean: 3, tip: 8, rEx: -4, rEy: -14, rHx: -2, rHy: -11, lEx: 9, lEy: -14, lHx: 14, lHy: -11, by: -22, bx: 13 });
  P.mnAh = hd({ drop: 3, lean: 1, tip: 2, rEx: -7, rEy: -16, rHx: -7, rHy: -20, lEx: 11, lEy: -18, lHx: 17, lHy: -22, by: -27, bf: 1, glow: 1 });
  P.mnBh = hd({ drop: 0, lean: 0, tip: -8, rEx: -10, rEy: -21, rHx: -11, rHy: -29, lEx: 11, lEy: -24, lHx: 15, lHy: -33, by: -37, bx: 11, glow: 1, look: 1 });
  P.mnG = hd({ drop: 7, lean: 2, tip: 11, rEx: -5, rEy: -14, rHx: -3, rHy: -11, lEx: 8, lEy: -14, lHx: 10, lHy: -11, by: -19, bx: 11, glow: 1 });
  P.mnUp = Object.assign({}, P.mendUp, { drop: 0, tip: -13, air: 3, rHy: -33, lHy: -34, by: -45 });
  P.mnOpen = Object.assign({}, P.mendUp, { drop: 2, lean: 0, tip: -9, rEx: -11, rEy: -19, rHx: -17, rHy: -23, lEx: 12, lEy: -19, lHx: 19, lHy: -24, by: -40, glow: 0.8 });
  // Spiral Weave: five ways of winding her hands round the book, one a key, each wider than the last; all of it pulled in
  // close (swPull) and let go (swGo), each strand kicking her back a little (swK); then both hands twisted shut on it
  // (swTw) and thrown open (swOpen).
  P.swA = hd({ drop: 5, lean: 2, tip: 5, lEx: 8, lEy: -16, lHx: 9, lHy: -14 });
  P.swAh = hd({ drop: 3, lean: 3, tip: 0, lEx: 11, lEy: -19, lHx: 19, lHy: -21, bf: 1, glow: 1 });
  P.swB = hd({ drop: 4, lean: 2, tip: 3, lEx: 11, lEy: -17, lHx: 18, lHy: -15, bf: 1 });
  P.swBh = hd({ drop: 1, lean: 0, tip: -9, lEx: 10, lEy: -26, lHx: 13, lHy: -37, by: -33, air: 1, glow: 1, look: 1 });
  P.swC = hd({ drop: 4, lean: 0, tip: 5, rEx: -6, rEy: -18, rHx: 0, rHy: -22, lEx: 8, lEy: -18, lHx: 7, lHy: -23 });
  P.swCh = hd({ drop: 2, lean: 0, tip: -3, rEx: -11, rEy: -20, rHx: -18, rHy: -25, lEx: 12, lEy: -20, lHx: 21, lHy: -26, bf: 1, glow: 1 });
  P.swD = hd({ drop: 6, lean: 2, tip: 8, rEx: -8, rEy: -14, rHx: -10, rHy: -11, lEx: 9, lEy: -14, lHx: 14, lHy: -11, by: -26 });
  P.swDh = hd({ drop: 1, lean: -1, tip: -10, rEx: -10, rEy: -23, rHx: -13, rHy: -32, lEx: 12, lEy: -24, lHx: 18, lHy: -33, by: -36, air: 1, glow: 1, look: 1 });
  P.swE = hd({ drop: 6, lean: -1, tip: 8, rEx: -6, rEy: -17, rHx: 1, rHy: -19, lEx: 8, lEy: -17, lHx: 8, lHy: -20, by: -27, bx: 13, bf: 1 });
  P.swEh = hd({ drop: 0, lean: -2, tip: -13, rEx: -9, rEy: -27, rHx: -8, rHy: -37, lEx: 10, lEy: -29, lHx: 12, lHy: -41, by: -42, bx: 11, air: 3, glow: 1, look: 1 });
  P.swPull = Object.assign({}, P.relDraw, { drop: 6, lean: -5, tip: -8, rHx: -12, rHy: -21, lHx: -1, lHy: -24, bx: 7, by: -31, br: -20 });
  P.swGo = Object.assign({}, P.release, { drop: 5, lean: 6, tip: 4 });
  P.swK = Object.assign({}, P.release, { drop: 5, lean: 3, tip: -3, bx: 16, by: -29, lHx: 15, lHy: -23, br: 3 });
  P.swTw = Object.assign({}, P.release, { drop: 7, lean: -1, tip: 9, rEx: -4, rEy: -17, rHx: 6, rHy: -18, lEx: 8, lEy: -17, lHx: 8, lHy: -23, bx: 15, by: -25, br: 18 });
  P.swOpen = Object.assign({}, P.release, { drop: 1, lean: 1, tip: -12, air: 2, rEx: -11, rEy: -22, rHx: -18, rHy: -28, lEx: 12, lEy: -22, lHx: 21, lHy: -29, bx: 14, by: -38, br: -6 });
  P.swOpenF = Object.assign({}, P.swOpen, { drop: 3, air: 0, tip: -6, rHy: -24, lHy: -25, by: -35, glow: 0.7, palm: 0.6 });
  for (const n in P) P[n] = Object.assign({}, MAGE_BASE, P[n]);
})();

// Where the body's parts are for a pose (draw, the cloth and the effects share it).
function mageRig(p) {
  // (v0.24.1) sit: seated on a log at a rest's campfire (js/camp.js); the body comes down 6, her skirt over her lap
  const sit = p.sit > 0.5, drop = Math.max(Math.round(p.drop), 0), lunge = !sit && p.drop >= 2.5, lean = Math.round(p.lean);
  const Lh = sit ? 7 : lunge ? 12 : 15, body = sit ? 6 + drop : Math.max(drop, 15 - Lh);           // the hips come down with a lunge
  const O = (x, y, k = 1) => ({ x: x + lean * k, y: y + body });
  const sR = O(-4, -19, 0.8), sL = O(4, -21, 0.8);
  const hand = O(p.rHx, p.rHy, 0.6), handL = O(p.lHx, p.lHy, 0.6);
  // the book: its middle, the way across its pages (ux) and down them (uy)
  const book = O(p.bx, p.by, 0.6), r = (p.br || 0) * D2R, ux = { x: Math.cos(r), y: Math.sin(r) }, uy = { x: -Math.sin(r), y: Math.cos(r) };
  const crystal = p.bo > 0.45 ? { x: book.x - uy.x * 5, y: book.y - uy.y * 5 } : book;          // (where her magic comes from: above the open pages)
  const look = clamp(Math.round(p.look), 0, 2), view = ['SE', 'E', 'S'][look];
  const headX = -8 + lean + (view === 'E' ? 1 : view === 'S' ? -1 : 0), headY = -39 + body;
  const tie = MAGE.tie[view];
  return { sit, drop, lunge, lean, Lh, body, sR, sL, hand, handL, elR: O(p.rEx, p.rEy, 0.7), elL: O(p.lEx, p.lEy, 0.7), book, ux, uy, crystal, view, headX, headY,
    tieAt: { x: headX + tie[0], y: headY + tie[1] }, sashAt: { x: -6, y: -14 + body } };
}

ART.mage = {
  rest: 'idle',
  poses: MAGE_POSES,
  face: { x: 2, y: -30 },
  hitY: 22,
  tall: 46,
  caster: true,          // (no swing, no blade: her blows are spells, see js/magefx.js)
  // her answers to an enemy's blow use the hero's timings, with her own counter: she stands her ground,
  // turns the blow on her ward and throws a lance back (no lunge across)
  react: {
    riposte: { life: 0.9, keys: [[0, 'braced'], [0.07, 'guard'], [0.17, 'relDraw'], [0.31, 'relDraw'], [0.345, 'release'], [0.46, 'releaseF'], [0.66, 'settle'], [0.9, 'idle']] },
  },
  // where her magic comes from (the open book's pages), and her free hand, from her feet
  crystal(p) { return mageRig(p).crystal; },
  palmAt(p) { return mageRig(p).handL; },
  shoulder(p) { return mageRig(p).sR; },
  draw(p, st, o = {}) {
    const ch = mageChars(), R = MAGE.R, G = mageRig(p);
    const CL = o.cloth || clothRest(ART.mage.cloth(p, 0));
    prBegin(-60, -86, 60, 14);
    // behind her: the sash's tails
    prPart(); prRibbon(CL.sash, 1.2, 1.8, R.sash, { phase: 1.3 });
    prPart(); prRibbon(CL.sash2, 1.1, 1.6, R.sash, { phase: 2.6 });
    // the arms: a wide bell sleeve, narrow at the shoulder, opening out past the elbow, gold at its edge
    const arm = (s, e, h, near) => {
      const W = near ? R.sleeve : R.far, m = { x: lerp(e.x, h.x, 0.62), y: lerp(e.y, h.y, 0.62) + 0.8 };
      prPart(); prCap(s, e, 1.7, 1.6, W); prEll({ x: s.x, y: s.y - 0.3 }, 2.1, 1.8, W);
      const L = Math.hypot(h.x - e.x, h.y - e.y) || 1, ux = (h.x - e.x) / L, uy = (h.y - e.y) / L;
      prPart(); prEll({ x: m.x + ux * 0.6, y: m.y + uy * 0.6 }, 2.4, 2.4, R.cuff, 0.4);           // (the gold edge, left showing past the white)
      prPart(); prCap(e, { x: m.x - ux * 0.5, y: m.y - uy * 0.5 }, 1.7, 2.5, W);
      prPart(); prEll(h, 1.3, 1.2, near ? R.hand : R.handF);
    };
    arm(G.sL, G.elL, G.handL, false);
    if (p.sb > 0.5 && !o.noBlade) mageBook(G, p, lookBookR(R, Looks.of('mage')));
    // the ponytail and its two white ribbon tails (white since the portraits, 2026-12-05)
    // (2026-12-05, the user: "can the ponytail be a bit more like the reference? fuller?") a second lock
    // behind it, swinging on its own timing, makes it a full, wavy mass rather than one rope
    prPart(); prRibbon(CL.hair2, 2.6, 1.6, R.hair, { phase: 2.9 });
    prPart(); prRibbon(CL.hair, 3.2, 2.0, R.tail, { phase: 0.6 });
    prPart(); prRibbon(CL.ribbon, 1.4, 1.9, R.ribbon, { phase: 2.2 });
    prPart(); prRibbon(CL.ribbon2, 1.2, 1.6, R.ribbon, { phase: 0.9 });
    // the legs (her skirt), the body (the shoulders and chest lean over the hips) and the head
    prPart();
    const legs = MAGE.legs[G.sit ? 'sit' : G.lunge ? 'lunge' : 'stand'];
    prArt(legs, ch, G.sit ? -8 : -Math.floor(legs[0].length / 2) + (G.lunge ? 1 : 0), -G.Lh);
    MAGE.torso.forEach((row, j) => { if (G.sit ? j > 9 : j > 12) return; prPart(); prArt([row], ch, -8 + (j < 8 ? Math.round(G.lean * (1 - j / 9)) : 0), -23 + G.body + j); });
    // the bow at the back of the sash, standing out past her back: two loops and the knot
    const bw = { x: G.sashAt.x - 2, y: G.sashAt.y - 1 };
    prPart(); prEll({ x: bw.x - 2.6, y: bw.y - 2.2 }, 3.3, 2.3, R.sash); prPart(); prEll({ x: bw.x - 2.2, y: bw.y + 2 }, 2.8, 2.1, R.sash);          // (plan 42: a bigger bow, as in the turnaround)
    prPart(); prEll({ x: bw.x + 0.4, y: bw.y }, 1.3, 1.3, R.sash);
    prPart();
    const scared = p.fear > 0.5 && G.view === 'S';
    prArtRot(MAGE.head[scared ? 'Sfear' : G.view], ch, G.headX, G.headY, Math.round(-p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (scared) { prPart(); prDot({ x: G.headX + 14, y: G.headY + 7 }, R.crystal.l); prDot({ x: G.headX + 14, y: G.headY + 8 }, R.crystal.h); }          // (a bead of sweat)
    // the rose in her hair, bigger than the head map's own (2026-12-05, the user: "the rose could be a bit
    // bigger too"): five petals round a pale heart, over where the map has it
    const fx = { SE: [3.2, 1.6], E: [2.4, 1.8], S: [3.4, 1.6] }[G.view], tt = Math.round(-p.tip / 8) * 8 * D2R;
    const fc = { x: G.headX + 8 + (fx[0] - 8) * Math.cos(tt) - (fx[1] - 16) * Math.sin(tt), y: G.headY + 16 + (fx[0] - 8) * Math.sin(tt) + (fx[1] - 16) * Math.cos(tt) };
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 0.4; prPart(); prEll({ x: fc.x + Math.cos(a) * 1.1, y: fc.y + Math.sin(a) * 1.0 }, 1.0, 0.9, R.rose); }
    prPart(); prDot({ x: fc.x, y: fc.y }, R.rose.h);
    // the book in front, then the near arm (her hand over its edge)
    if (p.sb <= 0.5) mageBook(G, p, lookBookR(R, Looks.of('mage')));
    arm(G.sR, G.elR, G.hand, true);
    // the free hand's light
    if (p.palm > 0.3) { const h = G.handL; prDot({ x: h.x + 0.5, y: h.y - 1.5 }, p.palm > 0.75 ? R.crystal.h : R.crystal.l); if (p.palm > 0.75) prDot({ x: h.x + 1.5, y: h.y - 2.5 }, R.crystal.l); }
    sprKeep(st, true, o.tint, '#fff0e0');
  },
  // her ponytail (springy, heavier at the root) and the ribbon at its tie, and the sash's two tails
  cloth(p, t) {
    const G = mageRig(p), back = clamp(-p.lean / 4, 0, 1), fwd = clamp(p.lean / 5, 0, 1);
    return {
      // (2026-12-05) one long, thick ponytail falling to her waist, as in her portraits (it was shorter, with
      // a separate sheet of hair under it that the user asked about: "what are these two parts?")
      // (the user drew its shape: up off the rose, arcing back close round the head, then straight down her
      // back; "make her a little less.. wide?") each starts pointing back and droops fully to straight down
      hair: { at: G.tieAt, dir: 148 + 14 * fwd - 10 * back + p.tip * 0.6, n: 11, seg: 2.5, K: 11, Z: 0.5, droop: 1, wave: 3 + 5 * fwd, wf: 2.4 + 3 * fwd, front: 2 },
      hair2: { at: { x: G.tieAt.x, y: G.tieAt.y + 2 }, dir: 128 + 14 * fwd - 10 * back + p.tip * 0.6, n: 10, seg: 2.5, K: 9, Z: 0.45, droop: 1, wave: 4 + 5 * fwd, wf: 1.9 + 3 * fwd, front: 1 },
      // (2026-12-05) two long white tails streaming back from the tie (the user: "i prefer this bow on the top
      // far right style", then "a bit more droopy like the reference art"; the ripple cut to a
      // quarter: "maybe 25% of that current rippling")
      ribbon: { at: { x: G.tieAt.x + 1, y: G.tieAt.y }, dir: 176 - 20 * fwd + 10 * back, n: 7, seg: 2.5, K: 7, Z: 0.34, droop: 0.42, wave: 0.6 + 1 * fwd, wf: 2.6 + 2 * fwd, front: 2 },
      ribbon2: { at: { x: G.tieAt.x, y: G.tieAt.y + 1 }, dir: 158 - 16 * fwd + 10 * back, n: 6, seg: 2.4, K: 6.5, Z: 0.34, droop: 0.5, wave: 0.75 + 1 * fwd, wf: 2.2 + 2 * fwd, front: 1 },
      sash: { at: G.sashAt, dir: 108 + 36 * fwd, n: 6, seg: 2.5, K: 7, Z: 0.36, droop: 0.2, wave: 4 + 6 * fwd, wf: 4 + 4 * fwd },
      sash2: { at: { x: G.sashAt.x + 2, y: G.sashAt.y + 1 }, dir: 108 + 34 * fwd, n: 4, seg: 2.2, K: 6, Z: 0.32, droop: 0.25, wave: 5 + 6 * fwd, wf: 5 + 4 * fwd },
    };
  },
  // Standing by (v0.42.0, the user: "a bit better idle animations"). Light and a little restless:
  //  - she peeks into the book: it opens a little, its pages glow, and shuts again;
  //  - a happy bob: two little dips at the knee, her head tipping one way then the other;
  //  - her far hand comes off the book to tuck her hair behind her ear, her head tipped into it;
  //  - she hugs the book tight, looking down at it, pleased with it;
  //  - (v0.43.0) it slips: the book drops flat on the floor, her hands fly up, eyes wide; then a quick
  //    crouch to snatch it up and a relieved hug;
  // her weight shifts every few seconds and the ponytail swings with it. On her turn the open book bobs in her hand
  // and her free hand's light flickers. Braced, she only breathes.
  idle(p, t, id, c) {
    const q = Math.floor(t * 10) / 10 + id * 2.3, breath = Math.floor(q * 10) % 26 < 13 ? 0 : 1;
    p.drop += breath; p.glow = clamp(p.glow + 0.15 * Math.sin(q * 2.1), 0, 1);
    if (c.braced) return;
    if (c.ready) { p.by += Math.round(Math.sin(q * 2.2)); p.rHy += Math.round(Math.sin(q * 2.2)); p.palm = clamp(p.palm + 0.25 * Math.sin(q * 5.3), 0, 1); return; }
    const w = Math.sin(q * 0.55);
    if (w > 0.6) p.lean += 1; else if (w < -0.6) p.lean -= 1;
    const T = (t + id * 1.7) % 16.0;
    // the peek
    const op = castBump(T, 0, 1.5, 0.4, 0.45);
    if (op) { p.bx += 3 * op; p.by -= 2 * op; p.br += 10 * op; p.rHx += 3 * op; p.rHy -= 2 * op; p.bo = op > 0.5 ? 0.6 : 0; p.glow = Math.max(p.glow, op); p.look = op > 0.5 ? 2 : p.look; p.tip += 6 * op; }
    // the bob: two dips, the head tipping each way
    if (T > 3.0 && T < 4.4) {
      const k = Math.floor((T - 3.0) * 30) / 30;
      p.drop += (k > 0.1 && k < 0.3) || (k > 0.62 && k < 0.82) ? 1 : 0;
      p.tip += k < 0.5 ? 8 * castBump(T, 3.0, 3.75, 0.15, 0.15) : -8 * castBump(T, 3.6, 4.4, 0.15, 0.2);
    }
    // the hair tucked behind her ear
    const h = castBump(T, 6.0, 7.9, 0.45, 0.5);
    if (h) { p.lEx += (8 - p.lEx) * h; p.lEy += (-23 - p.lEy) * h; p.lHx += (3 - p.lHx) * h; p.lHy += (-30 - p.lHy) * h; p.tip += 8 * h; p.lean -= h > 0.5 ? 1 : 0; }
    // the hug: the book pulled in, her head bowed over it
    const g = castBump(T, 9.4, 11.0, 0.3, 0.45);
    if (g) { p.bx -= 1.5 * g; p.by -= 1 * g; p.rHx -= 1 * g; p.lHx -= 1 * g; p.tip += 12 * g; p.look = g > 0.5 ? 2 : p.look; p.drop += g > 0.5 ? 1 : 0; }
    // the drop: it slips, falls open on the floor, a scared beat, a quick crouch, and the book hugged back
    if (T >= 12.0 && T < 14.6) {
      const k = Math.floor(T * 30) / 30, f = Math.floor(T * 30);
      const rest = [p.rEx, p.rEy, p.rHx, p.rHy, p.lEx, p.lEy, p.lHx, p.lHy, p.drop, p.lean, p.tip];
      const up = [-8, -18, -6, -23, 9, -19, 10, -25, -1, -2, -8], up2 = up.slice(0, 8).concat([0, -2, -8]);
      const low = [2, -14, 7, -10, 8, -15, 11, -11, 6, 3, 8], hug = [-4, -13, -1, -17, 5, -14, 1, -19, 1, 0, 8];
      const v = castKeys(k, [[12.0, rest], [12.1, up], [12.25, up2], [12.95, up2], [13.2, low], [13.35, low], [13.65, hug], [14.3, hug.slice(0, 10).concat([6])], [14.6, rest]]);
      [p.rEx, p.rEy, p.rHx, p.rHy, p.lEx, p.lEy, p.lHx, p.lHy] = v; p.drop = Math.round(v[8]); p.lean = Math.round(v[9]); p.tip = v[10];
      if (k > 12.4 && k < 12.95 && f % 4 >= 2) { p.rHy += 1; p.lHy += 1; }          // (her hands shaking)
      // the book: falling (speeding up) and turning, a bounce, flat on its side on the floor; snatched up and hugged in
      const fl = -3 - p.drop;
      if (k < 12.27) { const e = ((k - 12.0) / 0.27) ** 2; p.bx = lerp(1, 8, e); p.by = lerp(-17, fl, e); p.br = lerp(-10, 70, e); }
      else if (k < 12.4) { const e = (k - 12.27) / 0.13; p.bx = lerp(8, 10, e); p.by = fl - 1.5 * Math.sin(Math.PI * e); p.br = lerp(70, 90, e); }
      else if (k < 13.3) { p.bx = 10; p.by = fl; p.br = 90; }
      else if (k < 13.65) { const e = smooth((k - 13.3) / 0.35); p.bx = lerp(10, -0.5, e); p.by = lerp(fl, -18, e); p.br = lerp(90, -10, e); }
      else { const b = castKeys(k, [[14.3, [-0.5, -18]], [14.6, [p.bx, p.by]]]); p.bx = b[0]; p.by = b[1]; p.br = -10; }
      p.look = k >= 12.05 && k < 14.3 ? 2 : p.look;
      p.fear = k >= 12.08 && k < 13.7 ? 1 : 0;
    }
  },
};

// The grimoire: shut (a cover with gold corners and a clasp, the page edges along its foot), or open
// (two pages in a shallow V either side of the spine, the cover's edge round them), a page turning
// over when bf is between 0 and 1, the pages glowing and runes on them as glow rises.
function mageBook(G, p, R) {
  // (v0.41.0) the grimoire she carries (js/weapons.js): its size, cover, trim and what's on it
  const LK = Looks.of('mage') || WEAPON_LOOKS.mageNone, sw = LK.w || 1, sh = LK.h || 1;
  const c = G.book, X = G.ux, Y = G.uy, at = (a, b) => ({ x: c.x + X.x * a * sw + Y.x * b * sh, y: c.y + X.y * a * sw + Y.y * b * sh });
  const g = clamp(p.glow, 0, 1);
  if (p.bo < 0.45) {
    // shut: the spine on the near side
    lookBookShut(at, R, LK, g > 0.5);          // (v0.42.0: its own shape, its cover, and what hangs off it; js/weapons.js)
    return;
  }
  const W = 5 * Math.min(1, p.bo), dip = 1.2;
  // (v0.41.0) the cover shows a pixel wider round the pages, so the grimoire she carries reads even open
  const rim = LK === WEAPON_LOOKS.mageNone ? 0.7 : 1.7;
  prPart(); prPoly([at(-W - rim, -3.8 - rim * 0.3), at(0, -3.8 + dip - rim * 0.3), at(W + rim, -3.8 - rim * 0.3), at(W + rim, 3.8 + rim * 0.3), at(0, 3.8 + dip + 0.6 + rim * 0.3), at(-W - rim, 3.8 + rim * 0.3)], R.cover, 0.3);
  if (rim > 1) { prLine(at(-W - rim + 0.4, 3.9), at(-0.4, 3.9 + dip), R.gold.m, true); prLine(at(0.4, 3.9 + dip), at(W + rim - 0.4, 3.9), R.gold.m, true); }
  const pages = g > 0.7 ? Object.assign({}, R.page, { m: R.page.l, l: R.page.h }) : R.page;
  prPart(); prPoly([at(-W, -3.2), at(-0.2, -3.2 + dip), at(-0.2, 3.2 + dip), at(-W, 3.2)], pages, 0.2);
  prPart(); prPoly([at(0.2, -3.2 + dip), at(W, -3.2), at(W, 3.2), at(0.2, 3.2 + dip)], pages, 0.2);
  // lines of writing, and runes glowing on them as she casts
  for (const k of [-1.6, -0.2, 1.2, 2.4]) {
    // (v0.41.0) each grimoire writes in its own ink: its glow's colour, darker
    const ink = LK.inkLight ? R.crystal.m : rim > 1 ? R.cover.m : R.page.d;          // (light ink on dark pages)
    prLine(at(-W + 1, k), at(-1, k + dip * 0.8), g > 0.6 && k < 1 ? R.crystal.l : ink, true);
    prLine(at(1, k + dip * 0.8), at(W - 1, k), g > 0.6 && k > 0 ? R.crystal.l : ink, true);
  }
  if (LK.corners !== 'none') for (const [a, b] of [[-W - 0.4, -3.4], [W + 0.4, -3.4]]) prDot(at(a, b), R.gold.l);
  // a page turning over: its free edge swings from the right to the left over the spine
  const f = p.bf;
  if (f > 0.06 && f < 0.94) {
    const ex = Math.cos(f * Math.PI) * W, lift = -Math.sin(f * Math.PI) * 3.5;
    prPart(); prPoly([at(0, -3.2 + dip), at(ex, -3.2 + lift), at(ex, 3.2 + lift), at(0, 3.2 + dip)], R.page, 0.1);
  }
  // the ribbon marker hanging from the spine
  prPart(); prLine(at(0, 3.8 + dip), at(0.4, 6 + dip), R.sash.l); prDot(at(0.4, 6.4 + dip), R.sash.m);
  // (v0.42.0) what stands out of an open grimoire: shards or star points at its corners, and what hangs off it
  const bs = LK.shape, ow = W + rim;
  if (bs === 'shard' || bs === 'star') for (const s of [1]) {          // (only on the far side: the near one would cross her face)
    prPart(); prCap(at(s * ow, -3.8), at(s * (ow + 1.8), -5.6), 1.0, 0.2, bs === 'shard' ? R.crystal : R.gold, 0.6); prCap(at(s * ow, 3.8), at(s * (ow + 1.6), 5.2), 0.9, 0.2, bs === 'shard' ? R.crystal : R.gold, 0.6); }
  if (bs === 'slab') for (const s of [-1, 1]) prDot(at(s * (ow - 0.4), 3.6), R.gold.h);
  lookBookX(at, R, LK, ow, 3.8, g > 0.5, true);
}
