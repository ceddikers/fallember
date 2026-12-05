'use strict';
// The archer (v0.26.0): the party's fourth, a scout with a long recurve bow. From the description in
// docs/look/portrait-prompts.md 7b (the woman; the user had not chosen between her and a man, nor seen this
// sprite: a first look, drawn the way the mage and the duelist are). Choppy black hair in sharp locks (redrawn in v0.26.1, the user: more detail) with a long side
// fringe and a short messy tail, sun-browned skin, green eyes, a hawk feather at her ear; a short hooded
// mantle in moss green with a torn hem (her one block of loud colour), a brown leather chest guard over a
// cream shirt, dark leggings, tall wrapped boots, a hip quiver. A dark bow with pale bone tips.
//
//   1-5 hair   a s S skin   e i eye and iris   F f the feather   g G h H mantle   b B l L leather   n buckle
//
// Her poses use the shared channels (js/cast.js): the far hand holds the bow at (lHx, lHy); wa is where she
// aims (0 at the enemy, negative up); pull how far it is drawn (0 .. 1); wk 1 an arrow on the string (her near
// hand goes to the string by itself); glow the arrowhead's light.

const ARCH = { hip: 14.6, pal: {
  1: '#060508', 2: '#131018', 3: '#24202c', 4: '#3a3448', 5: '#5e5874',
  a: '#74442e', s: '#b87c56', S: '#dca47c', e: '#10140c', i: '#5ec83c',
  F: '#f0ead8', f: '#5a9a34',
  g: '#122010', G: '#25421a', h: '#40702a', H: '#7cb048',
  b: '#24140c', B: '#48291a', l: '#74492c', L: '#a87a4a', n: '#e0d6b0',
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
  '..1asSSSSSSs21..',
  '...FasSSaSs.1...',
  '...f.asSSa......',
  '.......aa.......',
];
ARCH.torso = [
  '.....gGhHhG.....',
  '....gGhHHhGg....',
  '..gGhhHHhHhhGg..',
  '.gGhhHhhHhhHhGg.',
  '.gGhHhhGhhHhhGg.',
  '..gGh.GhhG.hGg..',
  '...g.bBlLlBb.g..',
  '....bBlLLlBb....',
  '....bBlLlBBb....',
  '.....bBllBb.....',
  '....bBLnLBBb....',
  '....bbBBBBbb....',
  '...gGhGg.gGhg...',
  '...gGg...gGg....',
];
ARCH.ramps = {
  mantle: ['#122010', '#25421a', '#40702a', '#7cb048'],
  shirt: ['#6e6858', '#b0a890', '#e4dcc4', '#fffaea'],
  shirtF: ['#4e4a40', '#8a8472', '#b8b09c', '#dcd6c4'],
  leather: ['#24140c', '#48291a', '#74492c', '#a87a4a'],
  leg: ['#0a100c', '#162018', '#243428', '#3c5440'],
  legF: ['#070b08', '#0f1711', '#19251c', '#2a3c2e'],
  boot: ['#1c100a', '#3a2216', '#5e3a24', '#8e6240'],
  skin: ['#74442e', '#b87c56', '#dca47c', '#f4c8a4'],
  skinF: ['#5a3424', '#946444', '#b88864', '#d8a884'],
  hair: ['#08060a', '#16121a', '#2a2430', '#463e50'],
  wood: ['#2a160c', '#5a3018', '#8e5428', '#c48a4a'],
  bone: ['#8a8470', '#c8c0a8', '#f0ead8', '#ffffff'],
  fletch: ['#3a6a22', '#6aa83c', '#d8f0b8', '#ffffff'],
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
  return castPoses(P);
})();

// the bow for a pose: its grip, where she aims (u) and along the stave (n), the string's nock point, its tips
function archBow(G, p) {
  const a = p.wa * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x }, g = G.handL, pull = clamp(p.pull, 0, 1);
  const at = (k, s) => ({ x: g.x + u.x * k + n.x * s, y: g.y + u.y * k + n.y * s });
  const flex = 1 - 3 * pull;
  return { at, u, n, pull, tipA: at(flex, -ARCH_BOW), tipB: at(flex, ARCH_BOW), midA: at(-2.4, -7), midB: at(-2.4, 7), nockAt: at(-3 - 10 * pull, 0), head: at(13 - 10 * pull, 0) };
}
function archRig(p) {
  const G = castRig(ARCH, p);
  G.bow = archBow(G, p);
  if (p.wk > 0.5) G.hand = G.bow.nockAt;          // (her hand is on the string while an arrow is on it)
  G.tailAt = { x: G.headX + 2, y: G.headY + 6 }; G.capeAt = { x: G.sR.x - 1, y: G.sR.y + 1 };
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
    prBegin(-70, -92, 80, 14);
    // an arm: the mantle over the shoulder, the shirt's sleeve below the elbow
    const arm = (s, e, h, U, W, H) => { prPart(); prCap(s, e, 1.6, 1.4, U); prPart(); prCap(e, h, 1.3, 1.1, W); prPart(); prEll(h, 1.3, 1.2, H); };
    // behind her: the mantle's back, the quiver at her hip with its fletchings
    prPart(); prRibbon(CL.cape, 2.6, 4.8, R.mantle, { phase: 1.4 });
    const qv = { x: -5, y: G.hipY - 1 };
    prPart(); prCap({ x: qv.x - 3, y: qv.y - 6 }, { x: qv.x + 1, y: qv.y + 3 }, 1.8, 1.6, R.leather);
    for (const [dx, dy] of [[-4.5, -8.5], [-3, -9.5], [-5.5, -7]]) { prDot({ x: qv.x + dx, y: qv.y + dy }, R.fletch.l); prDot({ x: qv.x + dx, y: qv.y + dy + 1 }, R.fletch.m); }
    // her legs: dark leggings into tall wrapped boots
    castLeg(G.back, R.legF, R.boot, { boot: 0.25 }); castLeg(G.front, R.leg, R.boot, { boot: 0.25 });
    for (const L of [G.back, G.front]) prDot({ x: lerp(L.K.x, L.F.x, 0.6), y: lerp(L.K.y, L.F.y, 0.6) }, R.boot.h);
    castTorso(ARCH, G, ARCH.torso, ch);
    // the far arm (the bow arm, a leather bracer on it) and the bow in its hand
    arm(G.sL, G.elL, G.handL, R.mantle, R.shirtF, R.skinF);
    prPart(); prCap({ x: lerp(G.elL.x, G.handL.x, 0.35), y: lerp(G.elL.y, G.handL.y, 0.35) }, { x: lerp(G.elL.x, G.handL.x, 0.85), y: lerp(G.elL.y, G.handL.y, 0.85) }, 1.5, 1.4, R.leather);
    // the string, then the stave: two limbs curving back from the grip and forward again at the tips
    const nk = p.wk > 0.5 || B.pull > 0.05 ? B.nockAt : null, sc = R.bone.m;
    if (nk) { prPart(); prLine(B.tipA, nk, sc); prLine(nk, B.tipB, sc); } else { prPart(); prLine(B.tipA, B.tipB, sc); }
    prPart(); prCap(G.handL, B.midA, 1.3, 1.1, R.wood); prCap(B.midA, B.tipA, 1.1, 0.8, R.wood);
    prPart(); prCap(G.handL, B.midB, 1.3, 1.1, R.wood); prCap(B.midB, B.tipB, 1.1, 0.8, R.wood);
    prDot(B.tipA, R.bone.l); prDot(B.tipB, R.bone.l); prPart(); prEll(G.handL, 1.4, 1.4, R.fletch, 0.5);
    // her short tail of hair, then her head
    const T = CL.tail; prPart(); prChain(T, T.map((q, i) => 1.5 - i * 0.2), R.hair, 0.6);
    castHead(ARCH, G, ARCH.head, ch, p.tip);
    // the arrow on the string: shaft, fletching at her fingers, the head catching light as the draw fills
    if (p.wk > 0.5) {
      prPart(); prLine(B.nockAt, B.head, R.bone.m);
      prDot(B.at(-2 - 10 * B.pull, -1), R.fletch.m); prDot(B.at(-2 - 10 * B.pull, 1), R.fletch.m);
      const g = clamp(p.glow, 0, 1);
      prDot(B.head, g > 0.85 ? R.fletch.h : g > 0.45 ? R.fletch.l : R.bone.l); prDot(B.at(14 - 10 * B.pull, 0), g > 0.85 ? R.fletch.l : R.bone.m);
    }
    // the near arm: the string hand, a shooting glove on it
    arm(G.sR, G.elR, G.hand, R.mantle, R.shirt, R.leather);
    sprKeep(st, true, o.tint, '#eaffd8');
  },
  cloth(p, t) {
    const G = archRig(p), fwd = clamp(p.lean / 5, 0, 1), back = clamp(-p.lean / 4, 0, 1);
    return {
      cape: { at: G.capeAt, dir: 116 + 30 * fwd - 10 * back, n: 5, seg: 2.5, droop: 0.5, K: 8, Z: 0.4, wave: 2 + 4 * fwd, wf: 3 + 3 * fwd },
      tail: { at: G.tailAt, dir: 160 + p.tip * 0.6, n: 4, seg: 1.8, droop: 0.7, K: 10, Z: 0.45, wave: 1.5, wf: 3 },
    };
  },
  // Standing by: she breathes and shifts her weight; now and then she rolls her bow shoulder, or looks down
  // the stave. On her turn the half-drawn arrow wanders a little on its mark.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id);
    if (c.braced) return;
    if (c.ready) { p.wa += Math.round(2 * Math.sin(q * 2.3)); p.pull = clamp(p.pull + 0.06 * Math.sin(q * 1.7), 0, 1); return; }
    const w = Math.sin(q * 0.5);
    if (w > 0.6) p.lean += 1; else if (w < -0.6) p.lean -= 1;
    const T = (t + id * 1.9) % 9.2;
    if (T < 1.8) {
      // the bow lifted and sighted along, then let down again
      const k = Math.floor(T * 30) / 30 / 1.8, s = Math.sin(Math.PI * k);
      p.lHy -= 6 * s; p.lHx += 2 * s; p.lEy -= 3 * s; p.wa -= 44 * s; p.tip += 6 * s;
    }
  },
};
