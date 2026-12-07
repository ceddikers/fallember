'use strict';
// Three looks for the Millstone Man (plan 19, area 1 act 1), for the user to pick from before any animating.
// Not loaded by the game: tools/millstone.html stands them on the stage beside the hero.
// The user (2026-12-07): keep the rival's "cool level of attacks for humanoids but dont outright copy them, keep the
// philosophy". So the stone is the whole design, and every look carries it a different way:
//  A · THE QUARRY OX: a huge bald quarryman, bare arms, leather apron. A millstone on the end of an oak pole, a maul
//      as tall as he is, swung side-on (the stone a slab when you see it edge-on, a wheel when it turns to you).
//  B · THE SACKHEAD: tall, thin, a burlap sack for a hood with two holes cut in it. He pushes the millstone like a
//      roller: a handle down to its axle, the wheel rolling ahead of him. He rolls it, flings it, rides it.
//  C · THE OLD MILLER: short, wide, white with flour, a soft cap. The millstone strapped on his back like a shell,
//      an iron pry-bar in his hand. He turns his back to block and spins it like a top.
// One accent for all three: rust (the iron bands, the bar, the belt), on grey stone and brown leather.
// Drawn the Bell Wardens' way (js/foes/warden.js): pixel-letter head and torso, arms and legs in code, mirrored to
// face the party (fl 1: in their poses x+ is toward the party).

const MS_RAMPS = {
  stone: ['#1c1c20', '#3a3a40', '#62605e', '#9a968c'],
  stoneF: ['#141416', '#2a2a2e', '#46464a', '#6e6c66'],
  wood: ['#24160c', '#4a3020', '#7a5434', '#a8804e'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  shirt: ['#121216', '#262630', '#3e4050', '#5c6072'],
  sack: ['#2a2010', '#54442a', '#8a7448', '#b8a070'],
  flour: ['#6a6470', '#a8a2ac', '#dcd8de', '#ffffff'],
  boot: ['#100c0a', '#241c16', '#3e3226', '#5e4e3c'],
  skin: ['#6a3e2c', '#a8705a', '#d49e80', '#f0c4a4'],
  skinF: ['#52301e', '#8a5a46', '#b0806a', '#d0a48c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
};
const msPal = o => Object.assign({ a: '#6a3e2c', s: '#a8705a', S: '#d49e80', e: '#100a08', i: '#f08a4a',
  r: '#121216', R: '#262630', t: '#3e4050', T: '#5c6072', k: '#3a2416', K: '#5e3c24', o: '#6a2412', O: '#b04a22' }, o);

// ---------------------------------------------------------------- A · the Quarry Ox
const MSA = { hip: 21, sh: 13, headUp: 30, thigh: 10, shin: 10, arm: [10, 10], ramps: MS_RAMPS,
  pal: msPal({ 2: '#2a1810', 3: '#4a3022', 4: '#6a4632' }) };
MSA.head = [
  '......aassa.....',
  '....aasSSSSs....',
  '...asSSSSSSSs...',
  '..asSSSSSSSSSs..',
  '..asSSSSSSSSSSs.',
  '.aasSSSSSSSSSSs.',
  '.aasSS222SS222s.',
  '.aasSSSeSSSSeSs.',
  '.aaasSSiSSSSiSs.',
  '.aaasSSSSSSSSSSs',
  '..aasSSSSSSSsSs.',
  '..aa3sS44444443.',
  '..aa34333333333.',
  '...a3434343433..',
  '....a33333333...',
  '.....aassssa....',
  '....aassssssa...',
];
MSA.torso = [
  '...asSSStTtSSs..',
  '..asSSStTTTtSSs.',
  '.asSSRtTTTTTtSSs',
  '.asSRtTTTTTTTtSs',
  '.asRtTkKKKKKktSs',
  '.aRtTkKKKKKKKtSs',
  '..RtTkKKKKKKKtS.',
  '..RttkKKKKKKKt..',
  '..RttkKKKKKKKt..',
  '..ooOoOoOoOoOo..',
  '..RtkKKKKKKKKkt.',
  '..RtkKKKKKKKKkt.',
  '.RRtkKKKKKKKKktR',
];

// ---------------------------------------------------------------- B · the Sackhead
const MSB = { hip: 23, sh: 13, headUp: 30, thigh: 11, shin: 11, arm: [11, 11], ramps: MS_RAMPS,
  pal: msPal({ 1: '#2a2010', 2: '#54442a', 3: '#8a7448', 4: '#b8a070', e: '#050304', i: '#f08a4a', c: '#1a1408' }) };
MSB.head = [
  '.......1.1......',
  '......1121......',
  '.....122321.....',
  '....12333321....',
  '...1233434321...',
  '..123343434321..',
  '..1234343434321.',
  '.12343434343432.',
  '.1234343ee343ee2',
  '.1234343ie343ie2',
  '.123434343434342',
  '.12343434343432.',
  '..12c3c3c3c3c2..',
  '...1232323232...',
  '....12323232....',
  '.....122221.....',
];
MSB.torso = [
  '.....rRttRr.....',
  '....rRtTTtRr....',
  '...rRtTTTTtRr...',
  '..rRtTTTTTTtRr..',
  '..rRtTkKKkTtRr..',
  '..rRtTkKKkTtRr..',
  '..rRttkKKkttRr..',
  '..rRttkKKkttRr..',
  '...RttkKKkttR...',
  '...RttkKKkttR...',
  '...ooOoOoOoOo...',
  '...RtkKKKKKktR..',
  '...RtkKKKKKktR..',
  '..rRtkKKKKKktRr.',
  '..rRtkKKKKKktRr.',
];

// ---------------------------------------------------------------- C · the Old Miller
const MSC = { hip: 17, sh: 12, headUp: 27, thigh: 8, shin: 8, arm: [8.5, 8.5], ramps: MS_RAMPS,
  pal: msPal({ 2: '#6a6470', 3: '#a8a2ac', 4: '#dcd8de', 5: '#ffffff', w: '#dcd8de', W: '#ffffff', c: '#6a2412', C: '#b04a22' }) };
MSC.head = [
  '.....cCCCCc.....',
  '...cCCCCCCCCc...',
  '..cCCCCCCCCCCc..',
  '..ccccccccccccc.',
  '..34aSSSSSSSSs..',
  '.344SS33SS333s..',
  '.344SSSeSSSSeS..',
  '.344SSSiSSSSiSs.',
  '.3445SSSSSSSSSs.',
  '.34445SSSSSSsS..',
  '..34455444444...',
  '..344554545454..',
  '...3445454545...',
  '...344545454....',
  '....3444444.....',
  '.....33443......',
];
MSC.torso = [
  '....RtTTTTtR....',
  '..RRtTTTTTTtRR..',
  '.RtTTTTTTTTTTtR.',
  'RtTTTwWWWWwTTTtR',
  'RtTTwWWWWWWwTTtR',
  'RtTTwWWWWWWwTTtR',
  'RtTTwWWWWWWwTTtR',
  'RttTwWWWWWWwTttR',
  'RttTwWWWWWWwTttR',
  '.ooOoOoOoOoOoOo.',
  'RttwWWWWWWWWwttR',
  'RttwWWWWWWWWwttR',
  '.RtwWWWWWWWWwtR.',
];

// ---------------------------------------------------------------- the rig and the stone
function msRig(C, p) {
  const G = castRig(C, p);
  G.p = p;
  G.elR = bwElbow(G.sR, G.hand, C.arm[0], C.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, C.arm[0], C.arm[1]);
  return G;
}
// a millstone seen at a slant: its face's normal along u (the pole through its hub); turn 0 edge-on, 1 face-on.
// R the stone, B the rust band, H the hub's wood
function msStone(c, ang, rad, thick, turn, R, Rf, B, H) {
  const a = ang * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x };
  const ru = lerp(thick, rad, turn), P = (k, s) => ({ x: c.x + u.x * k + n.x * s, y: c.y + u.y * k + n.y * s });
  const ring = (ku, kn, dk = 0) => { const pts = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; pts.push(P(Math.cos(t) * ku + dk, Math.sin(t) * kn)); } return pts; };
  // the far rim (its thickness), then the near face
  prPart(); prPoly(ring(ru, rad, -thick * (1 - turn) * 0.2 - 1.6), Rf, 0.6);
  prPart(); prPoly(ring(ru, rad), R, 0.7);
  // the iron band round its edge, the furrows dressed into its face, the hub
  const band = ring(ru * 0.9, rad * 0.9);
  for (let i = 0; i < band.length; i += 2) prDot(band[i], B.l);
  if (turn > 0.4) for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + 0.3; prLine(P(Math.cos(t) * ru * 0.28, Math.sin(t) * rad * 0.28), P(Math.cos(t + 0.35) * ru * 0.8, Math.sin(t + 0.35) * rad * 0.8), R.d, true); }
  prPart(); prEll(P(0, 0), Math.max(1.4, 3 * turn), 3, H, 0.5);
  return P;
}
// the pole: an oak shaft from a to b
function msPole(a, b, R, r = 1.5) { prPart(); prCap(a, b, r, r, R); }

const MM_BASE = Object.assign({}, CAST_BASE, { fl: 1, sa: 90, st: 0.15, go: 0, gait: 0, run: 0 });
const msP = (o) => Object.assign({}, MM_BASE, o);

// ---------------------------------------------------------------- A's poses: the maul (sa the pole's angle from the near hand)
const MSA_POSES = {
  idle: msP({ rHx: 8, rHy: -32, lHx: 6, lHy: -35, sa: 88, st: 0.1, ff: 6, fb: -6 }),
  // the wind-up: heaved up and back over his head, the stone turned to you as it goes
  windup: msP({ rHx: -2, rHy: -50, lHx: -6, lHy: -48, sa: -128, st: 0.7, ff: 9, fb: -8, drop: 1, lean: -3, tip: -10 }),
  // the blow: brought down in front of him, the floor cracking
  strike: msP({ rHx: 16, rHy: -24, lHx: 12, lHy: -28, sa: 52, st: 0.05, ff: 12, fb: -8, drop: 5, lean: 6, tip: 14 }),
};
MSA_POSES.home = MSA_POSES.idle;
// ---------------------------------------------------------------- B's poses: the roller (sa the handle's angle)
const MSB_POSES = {
  idle: msP({ rHx: 12, rHy: -30, lHx: 10, lHy: -32, sa: 52, ff: 7, fb: -6, lean: 2, tip: 4 }),
  // the fling: the wheel lifted by its handle and swung up over his head
  windup: msP({ rHx: 2, rHy: -54, lHx: -1, lHy: -55, sa: -100, ff: 8, fb: -9, lean: -2, tip: -12 }),
  // the run: bent over the handle, driving it at you
  strike: msP({ rHx: 18, rHy: -24, lHx: 16, lHy: -26, sa: 30, ff: 14, fb: -12, drop: 4, lean: 8, tip: 16 }),
};
MSB_POSES.home = MSB_POSES.idle;
// ---------------------------------------------------------------- C's poses: the stone on his back, a bar in his hand
const MSC_POSES = {
  idle: msP({ rHx: 8, rHy: -14, lHx: -4, lHy: -22, sa: 100, ff: 5, fb: -5, drop: 1 }),
  // the pry: the bar hefted back over his shoulder
  windup: msP({ rHx: -2, rHy: -34, lHx: 0, lHy: -26, sa: -150, ff: 7, fb: -6, drop: 2, lean: -2, tip: -8 }),
  // the block: his back turned to you, the stone a wall (fl 0)
  strike: msP({ fl: 0, rHx: 6, rHy: -18, lHx: 4, lHy: -20, sa: 70, ff: 6, fb: -6, drop: 4, lean: 3, tip: 10 }),
};
MSC_POSES.home = MSC_POSES.idle;

function msLegs(G, W, B, r) { for (const L of [G.back, G.front]) castLeg(L, W, B, { r }); }

ART.msA = {
  rest: 'idle', facing: 'left', poses: MSA_POSES, mass: 1.8, stride: 20, hitY: 30, hitX: 6, front: 4, tall: 56, face: { x: -4, y: -46 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  draw(p, st, o = {}) {
    const C = MSA, ch = castRamps(C), R = C.R, G = msRig(C, p);
    prBegin(-80, -120, 90, 16);
    const at = castAt(G.hand, p.sa), end = at(26), top = at(-8);
    const maul = () => { msPole(top, at(24), R.wood, 1.6); msStone(end, p.sa, 13, 4.5, p.st, R.stone, R.stoneF, R.rust, R.wood); };
    castArm(G.sL, G.elL, G.handL, R.skinF, R.skinF, 2.4);
    if (p.sa < -60) maul();
    msLegs(G, R.leather, R.boot, 2.4);
    castTorso(C, G, C.torso, ch);
    castHead(C, G, C.head, ch, p.tip);
    if (p.sa >= -60) maul();
    castArm(G.sR, G.elR, G.hand, R.skin, R.skin, 2.6);
    sprKeep(st, true, o.tint, '#ffd8b0');
  },
};
ART.msB = {
  rest: 'idle', facing: 'left', poses: MSB_POSES, mass: 1.4, stride: 22, hitY: 32, hitX: 5, front: 3, tall: 60, face: { x: -3, y: -50 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  draw(p, st, o = {}) {
    const C = MSB, ch = castRamps(C), R = C.R, G = msRig(C, p);
    prBegin(-80, -130, 100, 16);
    const at = castAt(G.hand, p.sa), hub = at(22);
    // the wheel stands face-on, the handle forked round it to the axle
    const wheel = () => { msStone(hub, 0, 12, 4, 1, R.stone, R.stoneF, R.rust, R.iron); msPole(G.hand, at(19), R.wood, 1.3); msPole(at(-3), G.hand, R.wood, 1.3); };
    castArm(G.sL, G.elL, G.handL, R.shirt, R.leather, 1.9);
    if (p.sa < -60) wheel();
    msLegs(G, R.shirt, R.boot, 1.9);
    castTorso(C, G, C.torso, ch);
    castHead(C, G, C.head, ch, p.tip);
    if (p.sa >= -60) wheel();
    castArm(G.sR, G.elR, G.hand, R.shirt, R.leather, 2);
    sprKeep(st, true, o.tint, '#ffe0b0');
  },
};
ART.msC = {
  rest: 'idle', facing: 'left', poses: MSC_POSES, mass: 1.8, stride: 16, hitY: 26, hitX: 6, front: 4, tall: 50, face: { x: -3, y: -38 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  draw(p, st, o = {}) {
    const C = MSC, ch = castRamps(C), R = C.R, G = msRig(C, p);
    prBegin(-80, -110, 90, 16);
    // the stone on his back, face-on behind him; the straps over his shoulders
    const back = { x: -7 + G.lean * 0.6, y: G.hipY - 9 };
    const stone = () => msStone(back, 0, 15, 5, 1, R.stone, R.stoneF, R.rust, R.wood);
    const bar = () => { const at = castAt(G.hand, p.sa); prPart(); prCap(at(-4), at(22), 1.1, 0.9, R.rust); prPart(); prCap(at(20), at(24), 1.3, 0.6, R.iron); };
    if (p.fl) stone();
    castArm(G.sL, G.elL, G.handL, R.flour, R.skinF, 2.2);
    msLegs(G, R.flour, R.boot, 2.3);
    castTorso(C, G, C.torso, ch);
    for (const s of [G.sR, G.sL]) { prPart(); prCap({ x: s.x, y: s.y - 1 }, { x: back.x + 4, y: back.y + 6 }, 0.8, 0.8, R.leather); }
    castHead(C, G, C.head, ch, p.tip);
    if (!p.fl) stone();
    bar();
    castArm(G.sR, G.elR, G.hand, R.flour, R.skin, 2.3);
    sprKeep(st, true, o.tint, '#fff0d8');
  },
};
for (const [k, n] of [['msA', 'The Quarry Ox'], ['msB', 'The Sackhead'], ['msC', 'The Old Miller']])
  KITS[k] = { name: n, art: k, hp: 1000, stats: { str: 30, def: 10, res: 8, spd: 16 }, stagger: 30, moves: [] };
