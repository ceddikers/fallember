'use strict';
// The archer (v0.26.0): the party's fourth, a scout with a long recurve bow. From the description in
// docs/look/portrait-prompts.md 7b (the woman; the user had not chosen between her and a man, nor seen this
// sprite: a first look, drawn the way the mage and the duelist are). Choppy black hair in sharp locks (redrawn in v0.26.1, the user: more detail) with a long side
// fringe and a short messy tail, sun-browned skin, green eyes, a hawk feather at her ear; a short hooded
// mantle in moss green with a torn hem (her one block of loud colour), a brown leather chest guard over a
// cream shirt, dark leggings, tall wrapped boots, a hip quiver. A dark bow with pale bone tips.
//
// (plan 42, 2026-12-11) Redrawn from the user's turnaround (docs/look/art-round2/turnarounds/archer.png) and props
// sheet: warm dark-brown hair, wild, in a high ponytail with a leather tie; warmer brown skin and gold-green eyes;
// feather earrings on a gold bead; a ragged olive-moss hooded mantle over the shoulders, closed with a gold brooch,
// hanging torn to her knees at the back; a cream shirt with rolled sleeves, bare forearms with leather bracers and
// gloves; a brown leather vest with straps and gold buckles; brown trousers, cream wraps under the knee and tall
// laced brown boots; a hip quiver of cream-fletched arrows; a tan recurve bow with green wraps and bone tips.
//
//   1-5 hair   a s S skin   e i eye and iris   F f the feather   o gold   g G h H mantle   b B l L leather
//   n buckle   c C shirt
//
// Her poses use the shared channels (js/cast.js): the far hand holds the bow at (lHx, lHy); wa is where she
// aims (0 at the enemy, negative up); pull how far it is drawn (0 .. 1); wk 1 an arrow on the string (her near
// hand goes to the string by itself); glow the arrowhead's light.

const ARCH = { hip: 14.6, pal: {
  1: '#080506', 2: '#150d0d', 3: '#231614', 4: '#33211b', 5: '#5a3824',
  a: '#5a301e', s: '#9a603a', S: '#c4885a', e: '#140c08', i: '#b4cc3a',
  F: '#f0e4c6', f: '#7a4a28', o: '#d8a838',
  g: '#171b0b', G: '#2f3b18', h: '#4f5f27', H: '#7a8a3c',
  b: '#21120c', B: '#3e2416', l: '#603a22', L: '#8e5c34', n: '#e8b848',
  c: '#b4a484', C: '#eadcbc',
} };

ARCH.head = [
  '..1..1...1..1...',
  '...1.141.141.1..',
  '..141245124521..',
  '.1245234523453..',
  '12452345234542..',
  '1243453454435421',
  '124344534543321.',
  '12334S43S45321..',
  '.1234SSS3S4321..',
  '.123sSSSSS3S421.',
  '.12sSeSSSSeS31..',
  '..1sSiSSSSiS31..',
  '..1osSSSSSSs21..',
  '...FasSSSSs.1...',
  '...F.asSSa......',
  '...f...aa.......',
];
ARCH.torso = [
  '.....gGhHhGc....',
  '....gGhHHhGcC...',
  '..gGhhHHhHGonhg.',
  '.gGhhHhhHhGcCHGg',
  '.gGhHhhGhhGbcGhg',
  '..gGh.GhhGbBlL.g',
  '...g.bBlLlBblb..',
  '....bBlLLlbBb...',
  '....bBlLlbBBb...',
  '.....bBlbBb.....',
  '....bbbnbbbb....',
  '...bBlbBbBlb....',
  '...gGhGg.gGhg...',
  '...gGg...gGg....',
];
ARCH.ramps = {
  mantle: ['#171b0b', '#2f3b18', '#4f5f27', '#7a8a3c'],
  shirt: ['#5a5042', '#9c8c70', '#cdbf9e', '#ece0c2'],
  shirtF: ['#433c32', '#7e725c', '#ab9f86', '#cec3a8'],
  leather: ['#21120c', '#3e2416', '#603a22', '#8e5c34'],
  glove: ['#170c08', '#2e1a10', '#48291a', '#6a4028'],
  leg: ['#1c0f0a', '#3a2318', '#5a3826', '#7e5036'],
  legF: ['#140a06', '#2a1810', '#42291b', '#5e3c28'],
  wrap: ['#4e4436', '#8a7c62', '#b4a586', '#d6c8a6'],
  boot: ['#1a0d07', '#3a2013', '#60381f', '#8e5a32'],
  skin: ['#5a301e', '#9a603a', '#c4885a', '#e0a878'],
  skinF: ['#462416', '#7c4a2c', '#a06c46', '#bc8a60'],
  hair: ['#080506', '#170f0e', '#281a17', '#4e3022'],
  gold: ['#5a3a0c', '#9a6a1c', '#d8a838', '#fff0a8'],
  wood: ['#2a160c', '#5a3018', '#8e5428', '#c48a4a'],
  bone: ['#8a8470', '#c8c0a8', '#f0ead8', '#ffffff'],
  fletch: ['#3a6a22', '#6aa83c', '#d8f0b8', '#ffffff'],
  feather: ['#6a5a40', '#b8a888', '#ece0c4', '#fffaf0'],
};
const ARCH_BOW = 13;          // half the bow's length

// A pose aiming: the bow hand out at (bx, by), aimed at ang, drawn by pull; the elbows where they fall.
const archAim = (bx, by, ang, pull, o = {}) => Object.assign({ lHx: bx, lHy: by, lEx: bx - 4, lEy: by - 2, wa: ang, pull, wk: 1, rEx: -8, rEy: by + 1, rHx: -3, rHy: by, glow: pull }, o);

const ARCH_POSES = (function () {
  const P = {};
  // at ease: the bow held low in front of her, her other hand on her hip
  P.idle = castPose({ ff: 4, fb: -3, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 14, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -3, rHy: -14, glow: 0 });
  P.home = castPose(P.idle);
  // her turn: the bow up, an arrow on the string, half drawn
  P.ready = castPose(archAim(9, -19, 6, 0.2, { ff: 6, fb: -5, drop: 1 }));
  P.settle = castPose({ ff: 5, fb: -4, lEx: 5, lEy: -20, lHx: 9, lHy: -17, wa: 24, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -4, rHy: -15, glow: 0 });
  // (v0.48.0) Item: the free hand drawn back, then a bottle thrown up and forward to whoever it's for
  P.tossW = castPose(Object.assign({}, P.idle, { lean: -1, drop: 1, rEx: -7, rEy: -17, rHx: -11, rHy: -14, wa: 20 }));
  P.toss = castPose(Object.assign({}, P.idle, { lean: 2, rEx: 5, rEy: -25, rHx: 11, rHy: -31, wa: 10 }));
  P.tossF = castPose(Object.assign({}, P.idle, { lean: 1, rEx: 6, rEy: -22, rHx: 12, rHy: -25, wa: 12 }));
  // an arrow taken from the quiver at her hip
  P.nock = castPose({ ff: 5, fb: -4, drop: 1, lean: -1, lEx: 5, lEy: -21, lHx: 9, lHy: -19, wa: 14, pull: 0, wk: 0, rEx: -8, rEy: -18, rHx: -7, rHy: -13, glow: 0 });
  // the draw, level: half, then full (sunk back on the rear leg), then loosed (the string hand flung back)
  P.draw = castPose(archAim(10, -21, 0, 0.5, { ff: 7, fb: -5, drop: 1, lean: -1 }));
  P.full = castPose(archAim(10, -21, 0, 1, { ff: 7, fb: -6, drop: 2, lean: -2, tip: -4 }));
  P.loose = castPose({ ff: 7, fb: -6, drop: 2, lean: 0, lEx: 6, lEy: -23, lHx: 11, lHy: -21, wa: 2, pull: 0, wk: 0, rEx: -8, rEy: -22, rHx: -10, rHy: -24, glow: 0.4 });
  P.looseF = castPose(Object.assign({}, P.loose, { lean: 1, wa: 10, rHx: -11, rHy: -21, glow: 0 }));
  // low, at the feet
  P.drawLo = castPose(archAim(10, -19, 12, 0.5, { ff: 7, fb: -5, drop: 3, lean: 1 }));
  P.fullLo = castPose(archAim(10, -19, 12, 1, { ff: 7, fb: -6, drop: 4, lean: 0, tip: 6 }));
  P.looseLo = castPose({ ff: 7, fb: -6, drop: 4, lean: 2, tip: 6, lEx: 6, lEy: -21, lHx: 11, lHy: -19, wa: 14, pull: 0, wk: 0, rEx: -8, rEy: -20, rHx: -10, rHy: -21, glow: 0.4 });
  P.looseLoF = castPose(Object.assign({}, P.looseLo, { wa: 22, rHx: -11, rHy: -18, glow: 0 }));
  // at the sky
  P.drawUp = castPose(archAim(7, -26, -58, 0.5, { ff: 6, fb: -5, drop: 1, lean: -2, tip: -10 }));
  P.fullUp = castPose(archAim(7, -27, -58, 1, { ff: 6, fb: -6, drop: 2, lean: -3, tip: -14 }));
  P.looseUp = castPose({ ff: 6, fb: -6, drop: 2, lean: -2, tip: -12, lEx: 5, lEy: -25, lHx: 8, lHy: -28, wa: -56, pull: 0, wk: 0, rEx: -7, rEy: -18, rHx: -8, rHy: -14, glow: 0.4 });
  P.looseUpF = castPose(Object.assign({}, P.looseUp, { wa: -46, lean: -1, tip: -8, glow: 0 }));
  // on one knee, for the long draw
  P.knDraw = castPose(archAim(10, -21, 0, 0.4, { ff: 8, fb: -8, drop: 6, lean: 0 }));
  P.knFull = castPose(archAim(10, -21, 0, 1, { ff: 8, fb: -9, drop: 7, lean: -2, tip: -4 }));
  P.knLoose = castPose({ ff: 8, fb: -9, drop: 7, lean: 1, lEx: 6, lEy: -23, lHx: 11, lHy: -21, wa: 2, pull: 0, wk: 0, rEx: -9, rEy: -22, rHx: -12, rHy: -24, glow: 0.5 });
  P.knLooseF = castPose(Object.assign({}, P.knLoose, { wa: 12, rHx: -12, rHy: -20, glow: 0 }));
  // (v0.45.0) her lore, each in a stance of its own taken from the monster it came from:
  // Gore Shot (the tusker): head down in a charging crouch, the bow low and level like a tusk; on the release she
  // lunges a step after it
  P.goreCr = castPose(archAim(10, -22, 4, 0.5, { ff: 10, fb: -8, drop: 7, lean: 6, tip: 14 }));
  P.goreFull = castPose(archAim(10, -22, 4, 1, { ff: 10, fb: -9, drop: 8, lean: 6, tip: 14 }));
  P.goreLoose = castPose({ ff: 14, fb: -7, drop: 6, lean: 8, tip: 10, lEx: 7, lEy: -22, lHx: 12, lHy: -21, wa: 6, pull: 0, wk: 0, rEx: -8, rEy: -15, rHx: -12, rHy: -18, glow: 0.5 });
  P.goreLooseF = castPose(Object.assign({}, P.goreLoose, { ff: 12, lean: 6, drop: 5, wa: 10, glow: 0 }));
  // Wingbeat (the duskwing): a hop as she draws, aiming down at them from the top of it; the release flings both
  // arms out like wings and she lands
  P.wingDraw = castPose(archAim(8, -25, -16, 0.6, { ff: 4, fb: -6, lean: -2, tip: -8 }));
  P.wingFull = castPose(archAim(8, -26, 14, 1, { air: 6, ff: 3, fb: -6, fby: 2, ffy: 2, lean: 1, tip: 6 }));
  P.wingLoose = castPose({ air: 4, ff: 5, fb: -7, fby: 1, lean: 2, tip: 4, lEx: 8, lEy: -24, lHx: 14, lHy: -22, wa: 30, pull: 0, wk: 0, rEx: -9, rEy: -25, rHx: -14, rHy: -28, glow: 0.5 });
  P.wingLooseF = castPose(Object.assign({}, P.wingLoose, { air: 0, fby: 0, drop: 3, lean: 1, lHy: -19, rHy: -24, glow: 0 }));
  // Stoneskin (the golem): planted wide and low, the bow tipped down to set an arrow in the ground at an ally's feet
  P.stoneDraw = castPose(archAim(9, -20, 34, 0.5, { ff: 8, fb: -8, drop: 5, lean: 3, tip: 10 }));
  P.stoneFull = castPose(archAim(9, -20, 36, 0.9, { ff: 8, fb: -9, drop: 6, lean: 3, tip: 12 }));
  P.stoneLoose = castPose({ ff: 8, fb: -9, drop: 7, lean: 4, tip: 12, lEx: 6, lEy: -22, lHx: 10, lHy: -20, wa: 38, pull: 0, wk: 0, rEx: -6, rEy: -15, rHx: -9, rHy: -14, glow: 0.5 });
  P.stoneLooseF = castPose(Object.assign({}, P.stoneLoose, { drop: 5, lean: 2, tip: 8, glow: 0 }));
  // Shell Ward (the Shell Beast): the bow straight up over her head, the arrow loosed at the top of the sky
  P.shUp = castPose(archAim(5, -28, -84, 0.5, { ff: 4, fb: -5, lean: -3, tip: -14 }));
  P.shFull = castPose(archAim(5, -29, -86, 1, { ff: 4, fb: -6, drop: 2, lean: -4, tip: -16 }));
  P.shLoose = castPose({ ff: 4, fb: -6, drop: 2, lean: -3, tip: -16, lEx: 4, lEy: -29, lHx: 5, lHy: -35, wa: -86, pull: 0, wk: 0, rEx: -7, rEy: -20, rHx: -9, rHy: -15, glow: 0.5 });
  P.shLooseF = castPose(Object.assign({}, P.shLoose, { lean: -1, tip: -8, lHy: -32, glow: 0 }));
  // answers to an enemy's blow: the bow held up across her as a bar; braced deeper; a hop back; hurt; and
  // her counter, a snap shot from where she stands
  P.guard = castPose({ ff: 6, fb: -5, drop: 2, lean: -1, lEx: 5, lEy: -20, lHx: 9, lHy: -21, wa: -8, pull: 0, wk: 0, rEx: -3, rEy: -17, rHx: 3, rHy: -16, glow: 0 });
  P.braced = castPose(Object.assign({}, P.guard, { drop: 4, lean: -2 }));
  P.hop = castPose({ ff: 3, fb: -4, drop: 0, lean: -3, tip: -6, lEx: 4, lEy: -22, lHx: 7, lHy: -25, wa: -30, pull: 0, wk: 0, rEx: -7, rEy: -20, rHx: -10, rHy: -23, glow: 0 });
  P.hurt = castPose({ ff: 4, fb: -5, drop: 2, lean: -4, tip: -14, lEx: 5, lEy: -16, lHx: 9, lHy: -12, wa: 70, pull: 0, wk: 0, rEx: -8, rEy: -16, rHx: -12, rHy: -13, glow: 0 });
  P.counter = castPose(P.loose);
  P.hfDraw = castPose(P.draw); P.hfCoil = castPose(P.full); P.cutC = castPose(P.loose); P.followC = castPose(P.looseF);
  // braced on her turn: down behind the bow
  P.bracing = castPose({ ff: 6, fb: -6, drop: 5, lean: 1, lEx: 5, lEy: -19, lHx: 9, lHy: -19, wa: -6, pull: 0, wk: 0, rEx: -4, rEy: -16, rHx: 2, rHy: -15, glow: 0 });
  // down: on one knee, leaning on the bow, head bowed
  P.kneel = castPose({ ff: 6, fb: -5, drop: 7, lean: 3, tip: 16, lEx: 4, lEy: -15, lHx: 7, lHy: -17, wa: -10, pull: 0, wk: 0, rEx: -2, rEy: -13, rHx: 2, rHy: -10, glow: 0 });
  // (v0.89.1, plan 43) the long draws sink a little further as the string comes to its last inch (fullB, knFullB), and the
  // heavy shots push back: Gale Shot lifts her off both feet (galeLoose) and she skids down out of it (galeLand);
  // Heartseeker rocks her right back on her knee (knKick)
  P.fullB = castPose(archAim(11, -21, 0, 1, { ff: 8, fb: -7, drop: 3, lean: -3, tip: -5 }));
  P.galeFull = castPose(archAim(10, -21, -4, 1, { ff: 9, fb: -8, drop: 5, lean: -4, tip: -4 }));
  P.galeLoose = castPose({ air: 6, ff: 8, ffy: 4, fb: -3, fby: 1, drop: 1, lean: -5, tip: -10, lEx: 7, lEy: -23, lHx: 13, lHy: -24, wa: -12, pull: 0, wk: 0, rEx: -9, rEy: -23, rHx: -14, rHy: -27, glow: 0.6 });
  P.galeLand = castPose({ ff: 9, fb: -8, drop: 5, lean: 2, tip: 4, lEx: 7, lEy: -22, lHx: 12, lHy: -20, wa: 14, pull: 0, wk: 0, rEx: -8, rEy: -19, rHx: -13, rHy: -19, glow: 0 });
  P.knFullB = castPose(archAim(11, -21, 0, 1, { ff: 9, fb: -10, drop: 8, lean: -4, tip: -2 }));
  P.knKick = castPose({ ff: 10, ffy: 3, fb: -9, drop: 7, lean: -6, tip: -12, lEx: 6, lEy: -25, lHx: 11, lHy: -27, wa: -18, pull: 0, wk: 0, rEx: -10, rEy: -21, rHx: -15, rHy: -22, glow: 0.3 });
  //   Arrow Rain: her arm goes up after the arrow (rnUp), is brought down on them (rnDn), and pressed lower as each
  //   flight lands (rnDn2)
  P.rnUp = castPose({ ff: 4, fb: -4, drop: 0, lean: -2, tip: -14, lEx: 5, lEy: -20, lHx: 8, lHy: -15, wa: 30, pull: 0, wk: 0, rEx: -2, rEy: -28, rHx: 1, rHy: -37, glow: 0 });
  P.rnDn = castPose({ ff: 8, fb: -7, drop: 4, lean: 4, tip: 4, lEx: 1, lEy: -18, lHx: -3, lHy: -15, wa: 60, pull: 0, wk: 0, rEx: 5, rEy: -20, rHx: 13, rHy: -18, glow: 0.4 });
  P.rnDn2 = castPose(Object.assign({}, P.rnDn, { drop: 6, lean: 5, rHx: 13, rHy: -14 }));
  //   Falling Star: one arrow on the run off a hop, one from a slide on her knee
  P.fsHop = castPose(archAim(9, -22, -6, 1, { air: 13, ff: 6, ffy: 4, fb: -6, fby: 6, lean: 0, tip: 2 }));
  P.fsHopL = castPose({ air: 11, ff: 7, ffy: 3, fb: -8, fby: 4, lean: -2, tip: -2, lEx: 7, lEy: -23, lHx: 12, lHy: -22, wa: -2, pull: 0, wk: 0, rEx: -8, rEy: -23, rHx: -12, rHy: -27, glow: 0.5 });
  P.fsSlide = castPose(archAim(11, -21, -8, 1, { ff: 13, fb: -6, drop: 8, lean: -5, tip: -2 }));
  P.fsSlideL = castPose({ ff: 14, fb: -6, drop: 8, lean: -4, tip: -4, lEx: 7, lEy: -22, lHx: 12, lHy: -22, wa: -6, pull: 0, wk: 0, rEx: -9, rEy: -21, rHx: -14, rHy: -24, glow: 0.5 });
  return castPoses(P);
})();

// the bow for a pose: its grip, where she aims (u) and along the stave (n), the string's nock point, its tips
function archBow(G, p) {
  const a = p.wa * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x }, g = G.handL, pull = clamp(p.pull, 0, 1);
  const at = (k, s) => ({ x: g.x + u.x * k + n.x * s, y: g.y + u.y * k + n.y * s });
  // (v0.41.0) the bow's own shape (js/weapons.js): its length, how far the limbs sweep back, how far the tips curl
  const S = typeof lookBowShape === 'function' ? lookBowShape() : { len: ARCH_BOW, bend: 2.4, flex: 1 }, flex = S.flex - 3 * pull, mk = S.len * 7 / 13;
  return { at, u, n, pull, tipA: at(flex, -S.len), tipB: at(flex, S.len), midA: at(-S.bend, -mk), midB: at(-S.bend, mk), nockAt: at(-3 - 10 * pull, 0), head: at(13 - 10 * pull, 0) };
}
function archRig(p) {
  const G = castRig(ARCH, p);
  G.bow = archBow(G, p);
  if (p.wk > 0.5) G.hand = G.bow.nockAt;          // (her hand is on the string while an arrow is on it)
  { const th = Math.round(p.tip / 8) * 8 * D2R, c = Math.cos(th), sn = Math.sin(th);          // (the ponytail's root turns with her head)
    G.tailAt = { x: G.headX + 8 + (-5 * c + 14 * sn), y: G.headY + 16 + (-5 * sn - 14 * c) }; }
  G.capeAt = { x: G.sR.x - 1, y: G.sR.y + 1 };
  return G;
}

ART.archer = {
  rest: 'idle',
  poses: ARCH_POSES,
  face: { x: 1, y: -31 },
  hitY: 21,
  tall: 46,
  noSwing: true,          // (her blows are arrows: no swing, no blade)
  react: {
    riposte: castStand([[0, 'braced'], [0.07, 'guard'], [0.17, 'hfDraw'], [0.31, 'hfCoil'], [0.345, 'cutC'], [0.46, 'followC'], [0.66, 'settle'], [0.9, 'idle']]),
  },
  shoulder: p => archRig(p).sR,
  // the arrowhead (where her light is), and the line an arrow leaves on
  crystal(p) { return archRig(p).bow.head; },
  aim(p) { const B = archRig(p).bow; return { from: B.head, u: B.u }; },
  draw(p, st, o = {}) {
    const ch = castRamps(ARCH), R = ARCH.R, G = archRig(p), B = G.bow;
    const CL = o.cloth || clothRest(ART.archer.cloth(p, 0));
    const mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
    prBegin(-70, -92, 80, 14);
    // (plan 42) an arm: the shirt's rolled sleeve to the elbow under a flap of the mantle, the bare forearm, a leather
    // bracer, a gloved hand
    const arm = (s, e, h, W, K, far) => {
      prPart(); prCap(s, e, 1.7, 1.5, W);
      prPart(); prEll({ x: s.x, y: s.y + 0.2 }, 2.0, 1.3, R.mantle);
      prPart(); prCap(e, h, 1.2, 1.0, K);
      prPart(); prCap(mix(e, h, 0.45), mix(e, h, 0.85), 1.4, 1.3, R.leather);
      prPart(); prEll(h, 1.3, 1.2, R.glove);
    };
    // behind her: the mantle's long torn back, down to her knees
    prPart(); prRibbon(CL.cape, 2.8, 5.2, R.mantle, { phase: 1.4 });
    // the quiver slung at her hip, tipped back so its mouth sits behind her (where her hand goes for an arrow), cream
    // fletchings over it
    const qa = { x: -3 + G.lean * 0.3, y: G.hipY + 2 }, qb = { x: -8 + G.lean * 0.4, y: G.hipY - 6 };
    prPart(); prCap(qa, qb, 1.5, 1.8, R.leather);
    prDot(mix(qa, qb, 0.4), R.gold.m);
    for (const [dx, dy, c] of [[-1.4, -1.6, R.feather.l], [-0.2, -2.6, R.feather.h], [1.0, -2.0, R.feather.m]]) { prPart(); prDot({ x: qb.x + dx, y: qb.y + dy }, c); prDot({ x: qb.x + dx + 0.3, y: qb.y + dy + 1 }, R.feather.m); }
    // her legs: brown trousers, cream wraps under the knee, tall laced boots
    for (const [L, W] of [[G.back, R.legF], [G.front, R.leg]]) {
      castLeg(L, W, R.boot, { boot: 0.45 });
      prPart(); prCap(mix(L.K, L.F, 0.18), mix(L.K, L.F, 0.36), 1.6, 1.5, R.wrap);
      prDot(mix(L.K, L.F, 0.72), R.wrap.m);
    }
    castTorso(ARCH, G, ARCH.torso, ch);
    // the far arm (the bow arm) and the bow in its hand
    arm(G.sL, G.elL, G.handL, R.shirtF, R.skinF, true);
    if (!o.noBlade) lookBow(G, B, R, p);          // (v0.41.0) the bow she carries (js/weapons.js)
    // her ponytail, high at the back of her head and tied with leather, then her head
    const T = CL.tail; prPart(); prChain(T, T.map((q, i) => 2.0 - i * 0.3), R.hair, 0.6);
    prPart(); prDot(T[0], R.leather.l); prDot({ x: T[0].x + 1, y: T[0].y }, R.leather.m);
    castHead(ARCH, G, ARCH.head, ch, p.tip);
    // the arrow on the string: shaft, fletching at her fingers, the head catching light as the draw fills
    if (p.wk > 0.5) {
      prPart(); prLine(B.nockAt, B.head, R.bone.m);
      prDot(B.at(-2 - 10 * B.pull, -1), R.feather.l); prDot(B.at(-2 - 10 * B.pull, 1), R.feather.l);
      const g = clamp(p.glow, 0, 1);
      prDot(B.head, g > 0.85 ? R.fletch.h : g > 0.45 ? R.fletch.l : R.bone.l); prDot(B.at(14 - 10 * B.pull, 0), g > 0.85 ? R.fletch.l : R.bone.m);
    }
    // (v0.43.0) an arrow held in her string hand, nock at her fingers, haA its angle (0 at the enemy, 90 down)
    if (p.ha > 0.5 && p.wk <= 0.5) {
      const ua = { x: Math.cos(p.haA * D2R), y: Math.sin(p.haA * D2R) }, h = G.hand, A = (d, s) => ({ x: h.x + ua.x * d - ua.y * s, y: h.y + ua.y * d + ua.x * s });
      prPart(); prLine(A(0, 0), A(16, 0), R.bone.m);
      prDot(A(1, -1), R.feather.l); prDot(A(1, 1), R.feather.l); prDot(A(16, 0), R.bone.l); prDot(A(15, 0), R.bone.m);
    }
    // the near arm: the string hand
    arm(G.sR, G.elR, G.hand, R.shirt, R.skin, false);
    sprKeep(st, true, o.tint, '#eaffd8');
  },
  cloth(p, t) {
    const G = archRig(p), fwd = clamp(p.lean / 5, 0, 1), back = clamp(-p.lean / 4, 0, 1);
    return {
      cape: { at: G.capeAt, dir: 106 + 30 * fwd - 10 * back, n: 6, seg: 2.8, droop: 0.5, K: 8, Z: 0.4, wave: 2 + 4 * fwd, wf: 3 + 3 * fwd },
      tail: { at: G.tailAt, dir: 196 + p.tip * 0.2, n: 5, seg: 2.0, droop: 0.75, K: 10, Z: 0.45, wave: 1.5, wf: 3 },
    };
  },
  // Standing by (v0.42.0, the user: "a bit better idle animations"). Patient, always reading something:
  //  - she lifts the bow and sights along the stave, then lets it down;
  //  - she tests the string: two fingers draw it a hair and let go, and it hums;
  //  - she drops to a knee to read the ground, a hand flat on it, then rises over a few frames;
  //  - she rolls her bow shoulder;
  //  - a look up at the sky, held;
  //  - (v0.43.0) she draws an arrow from her quiver, nocks it, raises the bow to a half draw and holds it on a
  //    mark, then lets it down and slides the arrow back.
  // Her weight shifts every few seconds. On her turn the half-drawn arrow wanders a little on its mark.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id);
    if (c.braced) return;
    if (c.ready) { p.wa += Math.round(2 * Math.sin(q * 2.3)); p.pull = clamp(p.pull + 0.06 * Math.sin(q * 1.7), 0, 1); return; }
    const w = Math.sin(q * 0.5);
    if (w > 0.6) p.lean += 1; else if (w < -0.6) p.lean -= 1;
    const T = (t + id * 1.9) % 18.8;
    p.ha = 0; p.haA = 0;
    // sighting along the bow
    const a = castBump(T, 0, 1.8, 0.5, 0.5);
    if (a) { p.lHy -= 6 * a; p.lHx += 2 * a; p.lEy -= 3 * a; p.wa -= 44 * a; p.tip += 6 * a; }
    // testing the string: her hand to it, a small draw, let go, the string humming as it settles
    const s1 = castBump(T, 3.2, 5.0, 0.35, 0.4);
    if (s1) {
      p.rEx += (2 - p.rEx) * s1; p.rEy += (-17 - p.rEy) * s1; p.rHx += (4 - p.rHx) * s1; p.rHy += (-14 - p.rHy) * s1; p.tip += 6 * s1;
      const k = Math.floor(T * 30) / 30;
      if (k > 3.6 && k < 4.0) p.pull = 0.18 * smooth((k - 3.6) / 0.3);
      else if (k >= 4.0 && k < 4.6) p.pull = 0.07 * Math.abs(Math.sin((k - 4.0) * 40)) * (1 - (k - 4.0) / 0.6);
    }
    // down on a knee, reading the ground
    const d = castBump(T, 6.4, 9.2, 0.4, 0.5);
    if (d) {
      p.drop += Math.round(5 * d); p.lean += Math.round(3 * d); p.tip += 14 * d; p.fb -= Math.round(2 * d);
      p.rEx += (3 - p.rEx) * d; p.rEy += (-10 - p.rEy) * d; p.rHx += (8 - p.rHx) * d; p.rHy += (-6 - p.rHy) * d;
      p.lHy -= 1 * d; p.wa += 64 * d;          // (the bow laid nearly level across her knee, so its tip stays off the floor)
    }
    // the bow shoulder rolled
    const r = castBump(T, 10.2, 11.2, 0.3, 0.4); if (r) { p.lEy -= 3 * r; p.lHy -= 2 * r; p.tip -= 4 * r; p.drop -= r > 0.6 ? 1 : 0; }
    // a look up at the sky
    const u = castBump(T, 12.0, 13.6, 0.35, 0.45); if (u) p.tip -= 12 * u;
    // an arrow from the quiver, onto the string, the bow up to a half draw and held; then down, and the arrow put back
    if (T >= 14.4 && T < 18.4) {
      const k = Math.floor(T * 30) / 30, ease = K => castKeys(k, K);
      const rest = [p.rEx, p.rEy, p.rHx, p.rHy], Q = [-10, -19, -9, -23], U = [-9, -22, -5, -27], F = [-4, -20, 3, -20];
      [p.rEx, p.rEy, p.rHx, p.rHy] = ease([[14.4, rest], [14.8, Q], [15.1, Q], [15.4, U], [15.75, F], [17.55, F], [17.85, U], [18.1, Q], [18.15, Q], [18.4, rest]]);
      p.haA = ease([[14.4, [95]], [15.4, [95]], [15.75, [6]], [17.55, [6]], [17.85, [95]], [18.4, [95]]])[0];
      p.ha = k >= 14.9 && k < 18.1 ? 1 : 0;
      p.tip += ease([[14.4, [0]], [14.8, [-6]], [15.1, [-6]], [15.6, [4]], [17.6, [4]], [17.95, [-6]], [18.4, [0]]])[0];          // (a glance back at the quiver)
      // up to the string: her whole body into her ready stance
      const b = k < 15.55 ? 0 : k < 15.95 ? smooth((k - 15.55) / 0.4) : k < 17.2 ? 1 : k < 17.6 ? 1 - smooth((k - 17.2) / 0.4) : 0;
      if (b) {
        const RP = ARCH_POSES.ready;
        for (const key of ['ff', 'fb', 'drop', 'lean', 'lEx', 'lEy', 'lHx', 'lHy', 'wa', 'pull']) p[key] += (RP[key] - p[key]) * b;
        p.drop = Math.round(p.drop); if (b > 0.5) { p.wk = 1; p.ha = 0; }
        // a half draw, held on a mark, then eased off
        const dr = k < 16.25 ? 0 : k < 16.55 ? smooth((k - 16.25) / 0.3) : k < 16.95 ? 1 : 1 - smooth((k - 16.95) / 0.25);
        p.pull += 0.28 * dr * b; p.lean -= dr > 0.5 ? 1 : 0; p.glow = 0.2 + 0.3 * dr;
      }
    }
  },
};
