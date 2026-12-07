'use strict';
// Three looks for act 1's elite, the road ogre: three looks for the user to pick from before any animating. Not
// loaded by the game. tools/ogre.html stands them on the stage beside the hero.
// The user (2026-12-07): "lets try some sort of road ogre with a giant club? model it based a bit on the ogre from
// warcraft 3". So: the classic brute's build (hunched, huge arms with knuckles down by his knees, a small head set low
// and forward, an underbite with tusks, a topknot, a loincloth, a club as long as he is tall), drawn in this game's
// own style, and each look carries the road in its club:
//  A · THE NAILED CLUB: green-grey, a topknot, one spiked iron pauldron; an oak club studded with cart nails.
//  B · THE MILEPOST: blue-grey and bald, a rope belt; his club is a milestone still on its post, torn out of the road.
//  C · THE BRIDGE OGRE: olive-brown and shaggy, a toll chain round his neck; a whole young tree, roots and all.
// One accent each, on a dark body.
// A pose is in pixels from the feet, x+ toward the party (fl 1: drawn mirrored to face them):
//   lean  the chest and head over the hips      drop  the hips lowered      ff fb  the feet
//   rHx rHy  the club hand       lHx lHy  the other hand       ca  the club's angle (0 at the party, 90 down)
//   tip   the head tipped down (degrees)

const OG_RAMPS = {
  skinA: ['#18201a', '#34442e', '#566a44', '#7e9060'],
  skinB: ['#161a24', '#303a4c', '#506078', '#7a8aa0'],
  skinC: ['#1e160e', '#40301e', '#6a5232', '#94784a'],
  // the bellies: a step lighter and warmer
  bellyA: ['#34442e', '#5a6c44', '#8a9a62', '#b4bc84'],
  bellyB: ['#303a4c', '#56647a', '#8290a4', '#aab4c4'],
  bellyC: ['#40301e', '#6e5636', '#9a7e52', '#c4a876'],
  wood: ['#1e120a', '#40281a', '#6a4426', '#946a3a'],
  oak: ['#24180e', '#4a3220', '#74522e', '#9a7444'],
  bark: ['#16100a', '#30241a', '#4e3c28', '#70583a'],
  stone: ['#1c1c20', '#3a3a40', '#62605e', '#9a968c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  rope: ['#2a2010', '#54442a', '#8a7448', '#b8a070'],
  hair: ['#0a0808', '#1e1614', '#3a2a24', '#5a4236'],
  bone: ['#4a4030', '#8a7e64', '#c8bc9c', '#f0e8d0'],
  moss: ['#10200e', '#24401c', '#3e6a2a', '#66963e'],
};
const OG = { ramps: OG_RAMPS, pal: {} };

const OG_BASE = { lean: 4, drop: 0, ff: 12, fb: -10, rHx: 18, rHy: -12, lHx: -8, lHy: -14, ca: 80, tip: 0, fl: 1 };
const ogP = o => Object.assign({}, OG_BASE, o);
// the same three poses for every look: standing with the club down, the club hoisted overhead, the club smashed down
const OG_POSES = {
  idle: ogP({ rHx: 24, rHy: -26, lHx: 2, lHy: -24, ca: 78, lean: 5 }),
  windup: ogP({ rHx: 0, rHy: -62, lHx: 6, lHy: -58, ca: -118, lean: -4, drop: 1, ff: 14, fb: -12, tip: -10 }),
  strike: ogP({ rHx: 26, rHy: -22, lHx: 22, lHy: -24, ca: 34, lean: 12, drop: 6, ff: 18, fb: -14, tip: 12 }),
};

// the body for a pose: the hips low, the belly forward, the chest over it and the hump of the back above that; the
// head forward of the hump and lower than its top; arms long enough to hang the fists by the knees
function ogRig(p) {
  const hipY = -23 + Math.round(p.drop), lean = Math.round(p.lean);
  const leg = (hx, fx) => {
    const H = { x: hx, y: hipY }, F = { x: fx, y: -3 }, L1 = 13, L2 = 12;
    const dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
    const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    return { H, K: { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 }, F };
  };
  const ux = Math.round(lean * 0.8);
  const G = { hipY, lean, front: leg(4, p.ff), back: leg(-5, p.fb),
    belly: { x: 5 + Math.round(lean * 0.3), y: hipY - 8 }, C: { x: ux - 1, y: hipY - 23 }, hump: { x: ux - 7, y: hipY - 32 },
    H: { x: ux + 15, y: hipY - 28 + Math.round(p.tip / 5) },
    sF: { x: ux + 4, y: hipY - 30 }, sB: { x: ux - 9, y: hipY - 31 },
    hand: { x: p.rHx + lean * 0.5, y: p.rHy + p.drop }, handL: { x: p.lHx + lean * 0.5, y: p.lHy + p.drop } };
  G.el = bwElbow(G.sF, G.hand, 17, 17, 1); G.elL = bwElbow(G.sB, G.handL, 17, 17, 1);
  return G;
}
// a huge arm: shoulder, elbow, fist (the forearm thicker than the upper arm)
function ogArm(s, e, h, R) { prPart(); prEll(s, 6.4, 6, R); prCap(s, e, 5.2, 4.2, R); prCap(e, h, 4.6, 6.2, R); prPart(); prEll(h, 5.2, 4.8, R); }
function ogLeg(L, R, foot) { prPart(); prCap(L.H, L.K, 7, 5.6, R); prCap(L.K, L.F, 5.6, 4.6, R); prEll({ x: L.F.x + 3, y: L.F.y + 0.5 }, 6.5, 3.2, foot || R); }
// the head: skull, the jutting jaw, the brow, tusks, a small hot eye
function ogHead(G, R, o) {
  const H = G.H;
  prPart(); prEll({ x: H.x - 4, y: H.y - 1 }, 2.4, 3, R);          // (the ear)
  prPart(); prEll(H, 8, 7.4, R);
  prEll({ x: H.x + 3, y: H.y + 5 }, 7.4, 4.6, R);          // the underbite
  prCap({ x: H.x - 1, y: H.y - 3.5 }, { x: H.x + 8, y: H.y - 2.4 }, 2.4, 2, R);          // the brow
  for (const [x, l] of [[7, 4.5], [3, 3.2]]) { prPart(); prCap({ x: H.x + x, y: H.y + 5 }, { x: H.x + x + 0.8, y: H.y + 5 - l }, 1.3, 0.6, OG.R.bone); }
  prDot({ x: H.x + 5, y: H.y - 1 }, o.eye); prDot({ x: H.x + 6, y: H.y - 1 }, o.eye2);
  prLine({ x: H.x + 3, y: H.y + 2.6 }, { x: H.x + 10, y: H.y + 2 }, R.d, true);          // the mouth's line
}

const OG_LOOKS = {
  // A · green-grey; a topknot; a spiked iron pauldron; a nailed oak club; the accent, rust
  ogA: { skin: 'skinA', eye: PK('#ffb040'), eye2: PK('#fff0a0'),
    club(at, R) {
      prPart(); prCap(at(-6), at(14), 2.4, 2.8, R.oak); prPart(); prCap(at(14), at(44), 3, 8.4, R.oak); prPart(); prEll(at(43), 8, 7.4, R.oak);
      prPart(); prCap(at(8), at(12), 3.2, 3.2, R.leather);          // the grip's wrap
      for (const [k, s] of [[24, -4], [30, 5], [34, -6], [40, 7], [44, -3], [38, 0], [46, 5], [28, -1]]) prDot(at(k, s), R.rust.l);
      for (const [k, s] of [[30, 5.5], [40, 7.6], [44, -8]]) { prPart(); prCap(at(k, s), at(k + 1, s + Math.sign(s) * 3), 0.9, 0.5, R.iron); }
    },
    extra(G, R, p) {          // the topknot, and the pauldron on the near shoulder
      prPart(); prNoRim(); prChain([{ x: G.H.x - 2, y: G.H.y - 7 }, { x: G.H.x - 6, y: G.H.y - 12 }, { x: G.H.x - 12, y: G.H.y - 11 }, { x: G.H.x - 16, y: G.H.y - 6 }], [2.2, 2, 1.6, 0.8], R.hair);
      prPart(); prEll({ x: G.H.x - 2, y: G.H.y - 7 }, 2.4, 1.6, R.rust);
    },
    pad(G, R) { const c = { x: G.sF.x - 2, y: G.sF.y - 1 }; prPart(); prEll(c, 9, 6.5, R.iron); for (const k of [-6, -1, 4]) { prPart(); prCap({ x: c.x + k, y: c.y - 5 }, { x: c.x + k * 1.5 - 2, y: c.y - 13 }, 1.8, 0.4, R.iron); } prPart(); prCap({ x: c.x - 6, y: c.y + 3 }, { x: c.x + 6, y: c.y + 3 }, 1, 1, R.rust); },
    belt: 'leather', cloth: 'leather' },
  // B · blue-grey, bald; a rope belt; a milestone on its post; the accent, moss
  ogB: { skin: 'skinB', eye: PK('#d0f080'), eye2: PK('#ffffff'),
    club(at, R) {
      prPart(); prCap(at(-6), at(30), 2.6, 3, R.wood);
      // the milestone: a rounded stone, lettered, moss down one side
      const c = at(38);
      prPart(); prPoly([at(28, -7), at(28, 7), at(44, 7.5), at(48, 4), at(49, 0), at(48, -4), at(44, -7.5)], R.stone, 0.6);
      for (const [k, s] of [[35, -2], [35, 1], [39, -3], [39, 0], [39, 3], [43, -1]]) prDot(at(k, s), R.stone.d);
      for (const [k, s] of [[30, -6], [33, -6.4], [37, -7], [41, -6.6], [45, -5]]) prDot(at(k, s), R.moss.l);
      prPart(); prCap(at(27, -7), at(27, 7), 1.2, 1.2, R.rope);
      void c;
    },
    extra(G, R) { for (const [x, y] of [[-3, -6], [0, -7], [3, -6.5]]) prDot({ x: G.H.x + x, y: G.H.y + y }, R.skinB.h); },
    pad(G, R) { prPart(); prCap({ x: G.sF.x - 6, y: G.sF.y - 3 }, { x: G.belly.x + 12, y: G.belly.y - 6 }, 1.2, 1.2, R.rope); },
    belt: 'rope', cloth: 'rope' },
  // C · olive-brown, shaggy; a toll chain with a broken padlock; a young tree, roots and all; the accent, rust
  ogC: { skin: 'skinC', eye: PK('#ff7040'), eye2: PK('#ffd0a0'),
    club(at, R) {
      prPart(); prCap(at(-10), at(46), 2.6, 5.4, R.bark);
      // the roots, splayed off the heavy end; a stub of branch near the hand
      for (const [k, s, k2, s2] of [[42, 3, 50, 9], [44, -2, 52, -7], [46, 1, 54, 2], [40, -4, 46, -10]]) { prPart(); prCap(at(k, s), at(k2, s2), 2, 0.8, R.bark); }
      prPart(); prCap(at(-8), at(-12, -5), 1.4, 0.6, R.bark);
      for (const k of [10, 20, 30, 38]) prLine(at(k, -2), at(k + 4, 2), R.bark.d, true);
    },
    extra(G, R) {
      prPart(); prNoRim(); prChain([{ x: G.H.x - 3, y: G.H.y - 6 }, { x: G.H.x - 8, y: G.H.y - 6 }, { x: G.C.x - 10, y: G.C.y - 8 }], [2.6, 2.6, 2], R.hair);
    },
    pad(G, R) {
      const a = { x: G.H.x - 2, y: G.H.y + 7 }, b = { x: G.C.x + 4, y: G.C.y + 4 };
      for (let i = 0; i <= 6; i++) { const t = i / 6; prPart(); prEll({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) + Math.sin(t * 3.1) * 3 }, 1.3, 1.1, R.rust); }
      prPart(); prEll({ x: b.x + 1, y: b.y + 3 }, 2.6, 3, R.iron);
    },
    belt: 'leather', cloth: 'bark' },
};

for (const [id, L] of Object.entries(OG_LOOKS)) {
  ART[id] = {
    rest: 'idle', facing: 'left', poses: OG_POSES, mass: 3, stride: 26, hitY: 40, hitX: 10, front: 10, tall: 74, face: { x: 14, y: -60 },
    shoulder: p => ({ x: p.rHx, y: p.rHy }),
    hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
    idle(p, t) { p.drop += Math.sin(t * 2.2) * 0.6; },
    draw(p, st, o = {}) {
      castRamps(OG); const R = OG.R, S = R[L.skin], G = ogRig(p);
      prBegin(-90, -130, 110, 16);
      const at = castAt(G.hand, p.ca), behind = p.ca < -40;
      if (behind) L.club(at, R);
      ogArm(G.sB, G.elL, G.handL, S);
      ogLeg(G.back, S);
      // the belly and the chest; the loincloth and belt
      prPart(); prEll(G.hump, 11, 8, S); prEll(G.C, 15, 12, S); prPart(); prEll(G.belly, 12, 10.5, R['belly' + L.skin.slice(-1)]);
      prPart(); prPoly([{ x: G.belly.x - 8, y: G.hipY + 2 }, { x: G.belly.x + 12, y: G.hipY + 2 }, { x: G.belly.x + 9, y: G.hipY + 16 }, { x: G.belly.x - 2, y: G.hipY + 15 }], R[L.cloth], 0.5);
      prPart(); prCap({ x: G.belly.x - 13, y: G.hipY + 1 }, { x: G.belly.x + 13, y: G.hipY + 1 }, 2.6, 2.6, R[L.belt]);
      ogLeg(G.front, S);
      ogHead(G, S, L);
      L.extra(G, R, p);
      if (!behind) L.club(at, R);
      ogArm(G.sF, G.el, G.hand, S);
      L.pad(G, R);
      sprKeep(st, true, o.tint, '#ffe0c0');
    },
  };
}
for (const [k, n] of [['ogA', 'The Nailed Club'], ['ogB', 'The Milepost'], ['ogC', 'The Bridge Ogre']])
  KITS[k] = { name: n, art: k, hp: 2400, stats: { str: 40, def: 20, res: 8, spd: 14 }, stagger: 46, moves: [] };
