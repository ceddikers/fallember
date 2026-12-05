'use strict';
// The healer (v0.26.0): the party's fifth, a lantern-bearer. From the description in
// docs/look/portrait-prompts.md 7c (the woman; a first look the user has not seen, drawn the way the mage and
// the duelist are). A long dark-brown braid over her near shoulder, a soft fringe, warm amber eyes; a long
// slate-blue robe with its hood up (v0.26.1, the user: "Healer needs the hood!"), gold along its front and hem, a white sash and apron (her pale block);
// and a tall pale staff with a brass lantern hanging from its crook, the one warm light on her (her loud
// colour, and where her magic comes from).
//
//   1-5 hair   a s S skin   e i eye and iris   r R t T robe   o O gold   w W white
//
// Her poses use the shared channels (js/cast.js): the near hand holds the staff at wa (-90 upright); pull is
// how far the lantern has swung on its chain (-1 back .. 1 forward); glow its light.

const HEAL = { hip: 14.6, pal: {
  1: '#120a08', 2: '#24140e', 3: '#3c2418', 4: '#5c3a26', 5: '#8a5e3e',
  a: '#8a5440', s: '#d09a78', S: '#f2c8a4', e: '#1a100a', i: '#e89a2c',
  r: '#141c2c', R: '#243450', t: '#3a5078', T: '#6484b0',
  o: '#9a6a1c', O: '#f0c050', w: '#b8b4c0', W: '#f6f4fa',
} };

HEAL.head = [
  '....rrRRRrr.....',
  '..rrRtttTTRr....',
  '.rRttTTTTTtRr...',
  'rRtTTTTTTTTtRr..',
  'rRtTTTTTTTTTtRr.',
  'rRtTTrrrrrrrrTtr',
  'rRtTr34443444rTr',
  'rRtr443S34S33rTr',
  'rRtr43SSS3SS3rTR',
  'rRtr3SSSSSSS3rTr',
  'rRtrsSeSSSeS3rTr',
  'rRtrsSiSSSiS3rT.',
  'rRRtrsSSSSSsrTr.',
  '.rRtrasSaSs.rT..',
  '..rRtrasSa..rT..',
  '...rRt.aa...T...',
];
HEAL.torso = [
  '.....rRtTtR.....',
  '....rRtTTtRr....',
  '...rRttTOtTtRr..',
  '..rRtTtTOTttRr..',
  '..rRtTtTOTtTRr..',
  '...rRtTtOTtRr...',
  '...rRtTTOTtRr...',
  '....rRtTOtRr....',
  '....rRtTOtRr....',
  '....wWWWWWWw....',
  '....wWWOWWWw....',
  '....rRtWWtRr....',
  '...rRtTWWtTRr...',
  '...rRtTWWtTRr...',
];
HEAL.ramps = {
  robe: ['#141c2c', '#243450', '#3a5078', '#6484b0'],
  robeF: ['#0e1420', '#1a263c', '#2a3c5c', '#48648c'],
  white: ['#7c7888', '#b8b4c0', '#f6f4fa', '#ffffff'],
  gold: ['#5a3a10', '#9a6a1c', '#f0c050', '#fff0b0'],
  skin: ['#8a5440', '#d09a78', '#f2c8a4', '#fff0dc'],
  skinF: ['#6e4234', '#a87c62', '#c8a088', '#e4c4a8'],
  hair: ['#120a08', '#24140e', '#3c2418', '#5c3a26'],
  wood: ['#5a4a34', '#9a8460', '#d2c098', '#f4ead0'],
  brass: ['#4a3410', '#8a661c', '#d8a838', '#fff0a8'],
  lamp: ['#c06a10', '#f0a830', '#ffe9a8', '#ffffff'],
  dim: ['#3a2a14', '#6a4a1c', '#a87a30', '#d8b060'],
  boot: ['#1a1410', '#32281e', '#4e4030', '#746248'],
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
      prPart(); prEll(h, 1.3, 1.2, H);
    };
    arm(G.sL, G.elL, G.handL, R.robeF, R.skinF);
    // her feet under the robe, then the robe's skirt (it spreads to her stance), the white apron down its
    // front, gold at the hem
    for (const L of [G.back, G.front]) { prPart(); prCap({ x: L.F.x - 0.6, y: L.F.y + 1 }, { x: L.F.x + 2.2, y: L.F.y + 1.2 }, 1.2, 1.0, R.boot); }
    const hy = G.hipY - 1, hemY = -2 - G.air, hl = Math.min(p.fb, -3) - 2.5, hr = Math.max(p.ff, 3) + 3;
    prPart(); prPoly([{ x: -4.5, y: hy }, { x: 4.5, y: hy }, { x: hr, y: hemY }, { x: hl, y: hemY }], R.robe, 0.5);
    prPart(); prPoly([{ x: 0, y: hy }, { x: 3.6, y: hy }, { x: hr - 2.6, y: hemY - 3 }, { x: hr - 6.4, y: hemY - 3 }], R.white, 0.3);
    for (let x = Math.ceil(hl) + 1; x < hr; x += 2) prDot({ x, y: hemY }, R.gold.l);
    castTorso(HEAL, G, HEAL.torso, ch);
    // the sash's ends at her hip
    prPart(); prRibbon(CL.sash, 1.3, 1.9, R.white, { phase: 0.8 });
    castHead(HEAL, G, HEAL.head, ch, p.tip);
    // the braid over her near shoulder, a gold tie at its end
    const B = CL.braid; prPart(); prChain(B, B.map((q, i) => 1.7 - i * 0.16), R.hair, 0.6);
    for (let i = 1; i < B.length - 1; i++) prDot({ x: B[i].x + (i % 2 ? 0.6 : -0.4), y: B[i].y }, R.hair.l);
    prDot(B[B.length - 1], R.gold.l);
    // the staff: pale wood, a crook at its top, the lantern on its chain; little bells under the crook
    prPart(); prCap(G.butt, G.top, 0.9, 0.9, R.wood);
    prPart(); prCap(G.top, { x: G.top.x + 1.5, y: G.top.y - 1.5 }, 0.9, 0.8, R.wood); prCap({ x: G.top.x + 1.5, y: G.top.y - 1.5 }, G.hook, 0.8, 0.7, R.wood);
    prDot({ x: G.top.x - 1, y: G.top.y + 3 }, R.brass.l); prDot({ x: G.top.x - 1, y: G.top.y + 5 }, R.brass.m);
    const g = clamp(p.glow, 0, 1), LR = g > 0.25 ? R.lamp : R.dim, L = G.lamp;
    prLine(G.hook, { x: L.x, y: L.y - 3 }, R.brass.m);
    prPart(); prEll({ x: L.x, y: L.y - 2.4 }, 1.8, 0.9, R.brass); prEll({ x: L.x, y: L.y + 2.6 }, 1.8, 0.8, R.brass);
    prPart(); prEll(L, 1.9, 2.2, LR, 0.4);
    prDot(L, g > 0.7 ? LR.h : g > 0.25 ? LR.l : LR.m); if (g > 0.7) prDot({ x: L.x - 1, y: L.y }, LR.l);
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
