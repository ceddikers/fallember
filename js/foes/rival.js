'use strict';
// The rival's body, his blade's fire, his effects and his sounds (plan 18, rival). His moves and rules are in
// js/foes/rival-moves.js. Built the way the later party members are (js/cast.js, like the duelist): a head and torso
// drawn in pixel letters, arms, legs, coat tails and the blade drawn in code so he poses freely.
//
// A proud young swordsman, a head taller than the hero and always grinning (v0.57.2, redrawn after the user's pictures:
// docs/look/cutscenes/rival-road.png, rival-after.png, docs/look/portraits/rival-talk.webp): long wild amber-gold hair
// thrown back and falling down his back, tanned skin, amber eyes; a long wine-red coat worn open to the chest, gold
// trim on the collar, cuffs and tails, a gold pendant on his bare chest; a cream mantle with a gold fringe over the far
// shoulder; wine trousers, buckled boots, bare hands with gold cuffs. A broad blade with an ornate gold guard and a red
// stone, its fire white at the heart, gold, then amber.
//
//   1-5 hair (v deepest)   y Y H the light locks   a s S skin   e i eye and iris   c C d D coat
//   g G gold   w W mantle   b B belt
//
// He is drawn facing the enemy side like the party (+x toward the one he fights) and every pose has fl 1, so the
// stage shows him mirrored, facing the hero. A spin turns fl to 0 for a moment. Extra channels: fire (how high the
// blade's fire burns, 0 .. 2.4) and face (0 grin, 1 wink, 2 serious, 3 hurt).

// (plan 42 B4, 2026-12-11) matched to the user's turnaround (docs/look/art-round2/turnarounds/rival.png): the hair
// golden orange with violet in its shadows; a crimson coat to his calves with gold edges and gold embroidery, open over
// a cream shirt and his bare chest; two brown belts with gold buckles; crimson sleeves turned back over cream cuffs at
// the elbow, dark leather bracers banded in gold; cream puffy trousers into tall dark boots with gold straps; the cream
// mantle bigger, gold-patterned, a gold tassel at its end. The sword all gold (docs/look/art-round2/weapons-and-props/
// rival.png): a golden blade with a white heart, a cross guard with curled ends round a gold boss, a red-brown wrapped
// grip. Same rig, sizes and blade line, so the lightning on it (FX_KINDS.rvBlade) sits where it did.
//   (new letters) k K the cream shirt
const RV = { hip: 15.8, sh: 11.0, thigh: 6.8, shin: 7.0, headUp: 28.8, pal: {
  1: '#401628', 2: '#863c2a', 3: '#b0602a', 4: '#dc8e34', 5: '#f4b84c', v: '#3e1a4a',
  y: '#f0ae3c', Y: '#ffd470', H: '#fff2c4',
  a: '#7a4028', s: '#bc7a50', S: '#e2a874', e: '#1a0a06', i: '#f0a028', m: '#5a1410', t: '#fff4e8',
  c: '#2c0810', C: '#58121e', d: '#861e2c', D: '#b0323a',
  g: '#8a5c14', G: '#e8b440', w: '#a8987e', W: '#e8dcc2', b: '#3a1c0e', B: '#6e3e1c',
  k: '#b4a08a', K: '#ece2cc',
} };

// the head, facing the enemy (to the right): a mane thrown back off the brow, one light lock falling forward over it,
// and the hair long behind, down past the jaw
RV.head = { grin: [
  '..1..1.1..1.....',
  '.121.2112.21.1..',
  '1232123321332.1.',
  '.23452343y3432..',
  'v2343343yY43431.',
  '1324323yY3243321',
  '13243y3Y324y3421',
  '2324243S4YS43432',
  '23423S3SSSSySS3.',
  '1323v3S22SS22S..',
  '2324a3SeSSSSeS..',
  '1342asSiSSSSiS..',
  '2423.asSSSSSmS..',
  'v324..asSSmttm..',
  '1432...asSSa....',
  '.v21....aa......',
] };
{
  const G = RV.head.grin, row = (r, s) => G.map((x, j) => (j === r ? s : x));
  // the wink: the near eye shut in a line, the brow down over it
  RV.head.wink = row(10, '2324a3SeSSSSSS..').map((x, j) => (j === 11 ? '1342asSiSSS22S..' : x));
  // serious: no grin, the brows level and low
  RV.head.serious = row(9, '1323v3S2SSSS2S..').map((x, j) => (j === 12 ? '2423.asSSSSSSS..' : j === 13 ? 'v324..asSSmmm...' : x));
  // hurt: the eyes screwed shut, the teeth gritted
  RV.head.hurt = G.map((x, j) => (j === 10 ? '2324a3S2SSSS2S..' : j === 11 ? '1342asS2SSSS2S..' : j === 13 ? 'v324..asSmtttm..' : x));
}
// (v0.57.2, the user: "no mouth as is standard") no mouth on any face: the mouth and teeth are skin, the jaw kept
for (const k in RV.head) RV.head[k] = RV.head[k].map(r => r.replace(/[mt]/g, 'S'));
const RV_FACES = ['grin', 'wink', 'serious', 'hurt'];

// the coat from the high collar to below the hips: wine, open to the chest (a gold pendant on it), gold-edged, the
// cream mantle over the far shoulder, a dark belt with a gold buckle
RV.torso = [
  '...wWgGCcsgG....',
  '..wWWWgCdKsSGg..',
  '.wWWWwcgDKsSKGc.',
  '.wWWWwCdgKsSKgc.',
  '..wWWwCdgKsGsKg.',
  '..wWwcGdDgKYsKg.',
  '..wwcCdDDgKsKgc.',
  '...wcCGdDgKkKgc.',
  '...cCdDGgKkKgc..',
  '...cCdDDgKkKgc..',
  '....cCdDgKkgc...',
  '....bBbBGYbBb...',
  '...cCbBbbBbGYb..',
  '...cCdGgKkKkgc..',
  '..cCdDDgKkKkgc..',
  '..cCdDc.gkKkgc..',
];

RV.ramps = {
  coat: ['#2c0810', '#58121e', '#861e2c', '#b0323a'],
  coatF: ['#1e050a', '#3a0c16', '#5c1620', '#7a222a'],
  gold: ['#6a4610', '#b8862a', '#f0c860', '#fff0b8'],
  goldF: ['#4a3008', '#86601c', '#b8902e', '#e0c070'],
  leg: ['#4e3c38', '#9e8a7a', '#cdbca6', '#ebe0cc'],
  legF: ['#382a28', '#74645a', '#9e8e7e', '#bcae9c'],
  boot: ['#120810', '#2a161e', '#46282e', '#6a423e'],
  leather: ['#26140c', '#4c2c1a', '#704428', '#925c36'],
  cuff: ['#6e5e50', '#b4a08a', '#dccfb8', '#f4ecdc'],
  glove: ['#4a2416', '#7a4028', '#b8724a', '#dc9e6c'],
  hair: ['#401628', '#863c2a', '#b8662c', '#eea846'],
  mantle: ['#6a5a48', '#b0a088', '#d8ccb2', '#f0e6d0'],
  steel: ['#6a4010', '#c48a2c', '#f2c862', '#fff4d4'],
  grip: ['#240a08', '#561a14', '#863224', '#aa5038'],
};
// the blade's ember core, guard to point, and the smear its cuts leave
const RV_CORE = ['#ffffff', '#fff6d6', '#ffe08a', '#f0b848'].map(PK);
const RV_SMEAR = ['#ffffff', '#fff2c0', '#e8b848', '#6a4a10'];
const RV_BLADE = 30;
const RV_TONES = ['#ffffff', '#fff2c0', '#f0c860', '#b8862a'];

// ---------------------------------------------------------------- poses
// (in the duelist's numbers: rvRig lifts his arms by RV_UP, since his shoulders sit higher)
const RV_UP = 2;
const RV_POSES_ALL = (function () {
  const P = {}, at = { adv: 1 };
  // at ease: tall, the blade resting back over his shoulder, the free hand on his hip, chin up
  P.idle = { ff: 4, fb: -4, lean: -1, tip: -6, rEx: 4, rEy: -18, rHx: 5, rHy: -23, wa: -158, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 0.35 };
  P.home = Object.assign({}, P.idle);
  // ready: on guard, the blade low and forward, his free hand open behind him
  P.ready = { ff: 8, fb: -6, drop: 2, lean: 0, rEx: 1, rEy: -17, rHx: 7, rHy: -18, wa: 14, lEx: -5, lEy: -19, lHx: -9, lHy: -15, fire: 0.6 };
  P.settle = Object.assign({}, P.ready, at, { rHx: 5, rHy: -16, wa: 44, drop: 1 });
  // the skim in: low and fast, the blade trailing behind, the free arm thrown forward
  P.dash = Object.assign({}, at, { ff: 11, fb: -10, drop: 3, lean: 5, tip: 6, rEx: -4, rEy: -17, rHx: -8, rHy: -14, wa: 160, lEx: 6, lEy: -19, lHx: 11, lHy: -18, fire: 0.8 });
  // the falling cut: the blade whipped up behind his head (fcG), down through (fc), carried on (fcF)
  P.fcG = Object.assign({}, at, { ff: 7, fb: -7, drop: 2, lean: -2, tip: -6, rEx: -5, rEy: -25, rHx: -2, rHy: -30, wa: -128, lEx: 6, lEy: -19, lHx: 10, lHy: -22, fire: 1 });
  P.fc = Object.assign({}, at, { ff: 13, fb: -10, drop: 5, lean: 5, tip: 8, rEx: 6, rEy: -19, rHx: 12, rHy: -16, wa: 36, lEx: -7, lEy: -19, lHx: -12, lHy: -20, fire: 1 });
  P.fcF = Object.assign({}, P.fc, { rHx: 9, rHy: -12, wa: 66, lean: 6 });
  // the rising backhand: low behind his hip (rbG), up through (rb), on over his head (rbF)
  P.rbG = Object.assign({}, at, { ff: 11, fb: -9, drop: 5, lean: 3, tip: 6, rEx: -5, rEy: -15, rHx: -6, rHy: -11, wa: 162, lEx: 5, lEy: -18, lHx: 9, lHy: -21, fire: 1 });
  P.rb = Object.assign({}, at, { ff: 12, fb: -9, drop: 2, lean: 2, tip: -6, rEx: 5, rEy: -24, rHx: 10, rHy: -28, wa: -55, lEx: -6, lEy: -18, lHx: -12, lHy: -16, fire: 1 });
  P.rbF = Object.assign({}, P.rb, { rHx: 7, rHy: -30, wa: -86, lean: 1 });
  // the spin: turned right away from him, arms and blade out wide (spA, mirrored); round again with them pulled in
  // (spB); sunk low with the blade swept back (spC, held); one flat cut (sp, spF)
  P.spA = Object.assign({}, at, { fl: 0, ff: 2, fb: -1, fby: 5, drop: 0, lean: 0, tip: 4, rEx: 6, rEy: -22, rHx: 13, rHy: -22, wa: -4, lEx: -7, lEy: -22, lHx: -13, lHy: -22, fire: 1.1 });
  P.spB = Object.assign({}, at, { ff: 1, fb: 1, fby: 6, drop: -1, lean: 0, tip: -6, rEx: 3, rEy: -21, rHx: 4, rHy: -25, wa: -86, lEx: -2, lEy: -21, lHx: 2, lHy: -23, fire: 1.1 });
  P.spC = Object.assign({}, at, { ff: 7, fb: -8, drop: 5, lean: -3, tip: -4, rEx: -4, rEy: -18, rHx: -10, rHy: -17, wa: 194, lEx: 4, lEy: -18, lHx: 7, lHy: -14, fire: 1.2 });
  P.sp = Object.assign({}, at, { ff: 14, fb: -11, drop: 5, lean: 6, tip: 6, rEx: 7, rEy: -20, rHx: 14, rHy: -19, wa: 8, lEx: -8, lEy: -20, lHx: -15, lHy: -22, fire: 1.2 });
  P.spF = Object.assign({}, P.sp, { rHx: 9, rHy: -15, wa: 62, lean: 7 });
  // the flat cut of his counter: wound round his back shoulder (swG), across (sw, swF)
  P.swG = Object.assign({}, at, { ff: 8, fb: -6, drop: 3, lean: -3, rEx: -7, rEy: -21, rHx: -9, rHy: -23, wa: 190, lEx: 5, lEy: -18, lHx: 9, lHy: -20, fire: 1 });
  P.sw = Object.assign({}, P.sp);
  P.swF = Object.assign({}, P.spF);
  // the heavy overhead: up on his toes with both hands on it high behind his head (ohG), and down (oh, ohF)
  P.ohG = Object.assign({}, at, { ff: 6, fb: -7, drop: 0, lean: -3, tip: -8, rEx: -2, rEy: -28, rHx: 0, rHy: -33, wa: -122, lEx: 3, lEy: -27, lHx: 1, lHy: -33, fire: 1.4 });
  P.oh = Object.assign({}, at, { ff: 14, fb: -11, drop: 7, lean: 7, tip: 10, rEx: 7, rEy: -18, rHx: 12, rHy: -12, wa: 50, lEx: 6, lEy: -17, lHx: 11, lHy: -12, fire: 1.4 });
  P.ohF = Object.assign({}, P.oh, { rHx: 11, rHy: -9, wa: 68, lHx: 10, lHy: -9 });
  // Sunfall: at home the blade lifted straight up (sunUp), both hands on it and sunk into his knees as the fire
  // climbs (sunCh, sunCh2); a crouch (sunCr), the leap (sunJump, sunHi), the top of it with the blade back over his
  // head (sfAp), coming down (sfG), and into the floor before the hero (sf, sfF); standing up out of it (sunRise)
  P.sunUp = { ff: 4, fb: -4, lean: -1, tip: -10, rEx: 2, rEy: -29, rHx: 3, rHy: -37, wa: -88, lEx: -5, lEy: -18, lHx: -2, lHy: -14, fire: 1, face: 2 };
  P.sunCh = { ff: 7, fb: -6, drop: 3, lean: 0, tip: -8, rEx: 1, rEy: -28, rHx: 2, rHy: -35, wa: -92, lEx: 4, lEy: -27, lHx: 2, lHy: -34, fire: 1.7, face: 2 };
  P.sunCh2 = Object.assign({}, P.sunCh, { drop: 4, tip: -12, fire: 2.3 });
  P.sunCr = { adv: 0.04, ff: 8, fb: -7, drop: 7, lean: 4, tip: 6, rEx: -5, rEy: -16, rHx: -8, rHy: -12, wa: 168, lEx: 5, lEy: -16, lHx: 8, lHy: -12, fire: 2.1, face: 2 };
  P.sunJump = { adv: 0.55, air: 30, ff: 5, fb: -6, ffy: 6, fby: 2, drop: 2, lean: 0, tip: -4, rEx: 0, rEy: -28, rHx: 2, rHy: -34, wa: -100, lEx: 3, lEy: -27, lHx: 2, lHy: -33, fire: 2.1, face: 2 };
  P.sunHi = Object.assign({}, P.sunJump, { adv: 0.94, air: 40 });
  P.sfAp = Object.assign({}, at, { air: 38, ff: 5, fb: -5, ffy: 4, fby: 3, drop: 3, lean: -4, tip: -6, rEx: -4, rEy: -28, rHx: -4, rHy: -33, wa: -140, lEx: -1, lEy: -28, lHx: -3, lHy: -33, fire: 2.2, face: 2 });
  P.sfG = Object.assign({}, P.sfAp, { air: 22, ffy: 2, fby: 1, lean: -2, wa: -150, rHx: -6, rHy: -31, lHx: -5, lHy: -31 });
  P.sf = Object.assign({}, at, { air: 0, ff: 14, fb: -12, drop: 9, lean: 8, tip: 12, rEx: 7, rEy: -16, rHx: 13, rHy: -9, wa: 62, lEx: 6, lEy: -15, lHx: 12, lHy: -9, fire: 2.2, face: 2 });
  P.sfF = Object.assign({}, P.sf, { rHy: -7, wa: 72 });
  P.sunRise = Object.assign({}, P.ready, at, { rHx: 5, rHy: -16, wa: 50, drop: 2, fire: 1 });
  // Skylark: a crouch at home (lkCr), the jump (lkUp), over (lkAir), wound over and behind his head on the way down
  // (lkG), the cut as he lands (lkCut, lkCutF); sunk low with the blade trailing (lkRG), and the rising cut that
  // throws him up off the floor (lkRise, lkRiseF)
  P.lkCr = { ff: 8, fb: -7, drop: 7, lean: 4, tip: 6, rEx: -5, rEy: -16, rHx: -8, rHy: -12, wa: 168, lEx: 5, lEy: -16, lHx: 8, lHy: -12, fire: 0.8 };
  P.lkUp = { adv: 0.6, air: 30, ff: 4, fb: -5, ffy: 7, fby: 4, drop: 3, lean: 1, tip: -2, rEx: -3, rEy: -24, rHx: -2, rHy: -29, wa: -120, lEx: 5, lEy: -22, lHx: 9, lHy: -24, fire: 1 };
  P.lkAir = Object.assign({}, P.lkUp, { adv: 1, air: 32, ffy: 5, fby: 3 });
  P.lkG = Object.assign({}, at, { air: 22, ff: 6, fb: -6, ffy: 3, fby: 2, drop: 3, lean: -3, tip: -6, rEx: -5, rEy: -26, rHx: -3, rHy: -31, wa: -136, lEx: 6, lEy: -21, lHx: 10, lHy: -23, fire: 1.2 });
  P.lkCut = Object.assign({}, at, { air: 0, ff: 14, fb: -11, drop: 8, lean: 7, tip: 9, rEx: 6, rEy: -17, rHx: 12, rHy: -11, wa: 50, lEx: -8, lEy: -19, lHx: -14, lHy: -23, fire: 1.2 });
  P.lkCutF = Object.assign({}, P.lkCut, { rHx: 10, rHy: -8, wa: 68 });
  P.lkRG = Object.assign({}, at, { ff: 9, fb: -8, drop: 7, lean: 3, tip: 6, rEx: -5, rEy: -13, rHx: -6, rHy: -8, wa: 166, lEx: 5, lEy: -17, lHx: 9, lHy: -21, fire: 1.2 });
  P.lkRise = Object.assign({}, at, { air: 8, ff: 8, fb: -5, drop: 0, lean: 1, tip: -8, rEx: 5, rEy: -25, rHx: 10, rHy: -30, wa: -62, lEx: -6, lEy: -18, lHx: -13, lHy: -14, fire: 1.2 });
  P.lkRiseF = Object.assign({}, P.lkRise, { air: 13, rHx: 6, rHy: -33, wa: -105, tip: -10 });
  // Half Moon: the jolt (his shoulders go, the blade stays up: fkJ), dropped low behind him (fkBack, held), and the
  // wide crescent up and across (hm, hmF)
  P.fkJ = Object.assign({}, at, { ff: 10, fb: -8, drop: 3, lean: 3, tip: 2, rEx: -3, rEy: -24, rHx: 0, rHy: -28, wa: -112, lEx: 6, lEy: -19, lHx: 10, lHy: -20, fire: 1, face: 1 });
  P.fkBack = Object.assign({}, at, { ff: 8, fb: -8, drop: 6, lean: -2, tip: 4, rEx: -6, rEy: -14, rHx: -9, rHy: -9, wa: 176, lEx: 5, lEy: -19, lHx: 9, lHy: -23, fire: 1.2 });
  P.hm = Object.assign({}, at, { ff: 15, fb: -12, drop: 3, lean: 4, tip: -4, rEx: 7, rEy: -24, rHx: 13, rHy: -28, wa: -40, lEx: -8, lEy: -18, lHx: -14, lHy: -15, fire: 1.3 });
  P.hmF = Object.assign({}, P.hm, { rHx: 8, rHy: -32, wa: -96, lean: 1, drop: 2 });
  // Golden Wheel's start: the blade laid level before his eyes (wlSet), his free hand run along its flat, lighting it
  // from guard to point (wlRun); then Sunfall's lift
  P.wlSet = { ff: 4, fb: -4, lean: 0, tip: 4, rEx: 2, rEy: -20, rHx: 4, rHy: -25, wa: -2, lEx: 6, lEy: -21, lHx: 8, lHy: -25, fire: 0.5, face: 2 };
  P.wlRun = Object.assign({}, P.wlSet, { lEx: 9, lEy: -22, lHx: 22, lHy: -26, fire: 2, tip: 2 });
  // the rising cut that launches him (riG, ri, riF)
  P.riG = Object.assign({}, at, { ff: 8, fb: -7, drop: 7, lean: 3, tip: 6, rEx: -5, rEy: -13, rHx: -6, rHy: -8, wa: 165, lEx: 5, lEy: -17, lHx: 9, lHy: -21, fire: 1.6 });
  // (v0.57.1) the same, the blade's angle written the other way round (-195 is 165): reached from a blade held up, it is
  // lowered behind him, not swung forward and down through the floor in two frames; then swapped for riG, which looks the same
  P.riGb = Object.assign({}, P.riG, { wa: -195 });
  P.ri = Object.assign({}, at, { air: 10, ff: 8, fb: -5, drop: 0, lean: 1, tip: -8, rEx: 5, rEy: -25, rHx: 10, rHy: -30, wa: -62, lEx: -6, lEy: -18, lHx: -13, lHy: -14, fire: 1.8 });
  P.riF = Object.assign({}, P.ri, { air: 22, rHx: 6, rHy: -33, wa: -105, tip: -10 });
  // ---- his poses after a string (the opening; rival-moves.js RV_POSES). Each stays until he is hit or moves again.
  // A: "too easy": the blade's point down at his side, leaning on it, the free hand on his hip, chin in the air
  P.poseA = { ff: 5, fb: -4, lean: -1, tip: -10, rEx: 4, rEy: -16, rHx: 7, rHy: -14, wa: 74, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 0.4 };
  // B: the blade thrown up over his head, the free hand on his hip
  P.poseB = { ff: 3, fb: -4, lean: -1, tip: -10, rEx: 4, rEy: -32, rHx: 7, rHy: -40, wa: -60, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 0.6 };
  // C: the point held out at the hero at arm's length, the free hand beckoning
  P.poseC = { ff: 6, fb: -4, lean: 0, tip: -4, rEx: 6, rEy: -22, rHx: 13, rHy: -23, wa: -2, lEx: 6, lEy: -17, lHx: 10, lHy: -20, fire: 0.5 };
  // D: a wink and a finger wagged, the blade hanging back off his hand
  P.poseD = { ff: 4, fb: -4, lean: 0, tip: 4, rEx: -2, rEy: -16, rHx: -2, rHy: -13, wa: 122, lEx: 6, lEy: -23, lHx: 6, lHy: -31, fire: 0.4, face: 1 };
  // answers: the parry (the blade up across him, the free hand on its flat), hurt, and down on one knee
  P.parry = { ff: 6, fb: -6, drop: 2, lean: -2, tip: -4, rEx: 2, rEy: -20, rHx: 6, rHy: -23, wa: -76, lEx: 5, lEy: -21, lHx: 8, lHy: -27, fire: 1 };
  P.hurt = { ff: 4, fb: -6, drop: 2, lean: -4, tip: -14, rEx: -8, rEy: -16, rHx: -12, rHy: -13, wa: 140, lEx: 5, lEy: -14, lHx: 9, lHy: -11, face: 3 };
  P.kneel = { ff: 6, fb: -5, drop: 7, lean: 4, tip: 16, rEx: 3, rEy: -13, rHx: 7, rHy: -11, wa: 60, lEx: 4, lEy: -15, lHx: 6, lHy: -11, fire: 0.1, face: 3 };
  // (v0.57.3) Heartstopper, his close-up move (rival-moves.js rvKiss): a flash step in (blink, low, the blade trailing),
  // right up to the hero; leaning in with a wink, his free hand up by their chin (hsLean); a flick of two fingers off
  // their brow that snaps a spark (flickG, flick, flickF); the blade drawn back along his arm, point first (thG), and
  // driven in from right there (th, thF), the light let go through it (thF2)
  P.blink = Object.assign({}, at, { ff: 10, fb: -9, drop: 3, lean: 5, tip: 4, rEx: -4, rEy: -17, rHx: -8, rHy: -14, wa: 164, lEx: 6, lEy: -19, lHx: 10, lHy: -18, fire: 1.2 });
  P.hsLean = Object.assign({}, at, { ff: 6, fb: -5, drop: 1, lean: 3, tip: -6, rEx: -3, rEy: -16, rHx: -5, rHy: -13, wa: 152, lEx: 8, lEy: -24, lHx: 12, lHy: -30, fire: 0.9, face: 1 });
  P.flickG = Object.assign({}, P.hsLean, { lEx: 6, lEy: -25, lHx: 8, lHy: -32, tip: -8, lean: 2 });
  P.flick = Object.assign({}, P.hsLean, { lEx: 10, lEy: -26, lHx: 16, lHy: -31, lean: 5, tip: -4, face: 0 });
  P.flickF = Object.assign({}, P.flick, { lHx: 15, lHy: -28 });
  P.thG = Object.assign({}, at, { ff: 8, fb: -8, drop: 4, lean: -2, tip: -2, rEx: -5, rEy: -18, rHx: -7, rHy: -20, wa: -2, lEx: 5, lEy: -20, lHx: 9, lHy: -21, fire: 1.6, face: 1 });
  P.th = Object.assign({}, at, { ff: 15, fb: -12, drop: 5, lean: 7, tip: 2, rEx: 7, rEy: -20, rHx: 15, rHy: -21, wa: -3, lEx: -7, lEy: -20, lHx: -13, lHy: -17, fire: 2.2, face: 1 });
  P.thF = Object.assign({}, P.th, { rHx: 14, lean: 6, fire: 2.2 });
  P.thF2 = Object.assign({}, P.th, { rHx: 16, lean: 8, fire: 2.4, face: 0 });
  // his flourishes after a string: a hand pushed back through his hair, the head tossed (flip, flip2)
  P.flip = { ff: 5, fb: -4, lean: -1, tip: -8, rEx: 4, rEy: -16, rHx: 7, rHy: -14, wa: 74, lEx: 4, lEy: -27, lHx: -2, lHy: -35, fire: 0.6 };
  P.flip2 = Object.assign({}, P.flip, { tip: -13, lean: -2, lEx: 2, lEy: -26, lHx: -6, lHy: -33 });
  // (v0.57.4, the user: "cooler moves than the simple slash ones") Lightning Cross (rvFlash): gathered low at home
  // with the blade back across his hip (xsG); a flash step through the hero, cutting as he passes (xs: at them, bk 0.5),
  // out the far side (xsF, behind them, still facing on); turned round there (xsG2) and back through (xs2, xsF2: in
  // front of them again, his back to them); then, not looking, the blade flicked down at his side (xBack, xBackF) and
  // the cross he left on them goes off
  P.xsG = { ff: 9, fb: -8, drop: 5, lean: 4, tip: 4, rEx: -5, rEy: -15, rHx: -8, rHy: -12, wa: 170, lEx: 5, lEy: -18, lHx: 9, lHy: -20, fire: 1.4 };
  P.xs = Object.assign({}, at, { bk: 0.5, ff: 15, fb: -12, drop: 6, lean: 7, tip: 6, rEx: 7, rEy: -19, rHx: 14, rHy: -18, wa: 20, lEx: -8, lEy: -19, lHx: -13, lHy: -20, fire: 1.6 });
  P.xsF = Object.assign({}, at, { bk: 1, ff: 13, fb: -11, drop: 5, lean: 6, tip: 8, rEx: 6, rEy: -19, rHx: 9, rHy: -12, wa: 70, lEx: -7, lEy: -19, lHx: -12, lHy: -20, fire: 1.4 });
  P.xsG2 = Object.assign({}, P.xsG, at, { bk: 1, fl: 0 });
  P.xs2 = Object.assign({}, at, { bk: 0.5, fl: 0, ff: 15, fb: -12, drop: 5, lean: 5, tip: -4, rEx: 6, rEy: -24, rHx: 12, rHy: -27, wa: -50, lEx: -7, lEy: -18, lHx: -12, lHy: -16, fire: 1.6 });
  P.xsF2 = Object.assign({}, at, { fl: 0, ff: 11, fb: -9, drop: 3, lean: 2, tip: -8, rEx: 5, rEy: -25, rHx: 7, rHy: -30, wa: -86, lEx: -6, lEy: -18, lHx: -11, lHy: -16, fire: 1.4 });
  P.xBack = Object.assign({}, at, { fl: 0, ff: 4, fb: -4, lean: -1, tip: -8, rEx: 4, rEy: -24, rHx: 7, rHy: -30, wa: -80, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.2, face: 1 });
  P.xBackF = Object.assign({}, P.xBack, { rEx: 5, rEy: -16, rHx: 9, rHy: -12, wa: 62, tip: -10 });
  // Half Moon's payoff (v0.57.4): up off the floor spinning (pirUp, turned away; pirB, round), the blade swung out
  // level all the way round him (pir, pirF) with a ring of light off it, and down in a cut as he lands (Skylark's)
  P.xsJ = Object.assign({}, P.xsG, { lean: 7, ff: 11, drop: 4, fire: 2, face: 1 });          // (Half Moon's fake: the jolt, in a flash)
  // (v0.57.5, the user: "what about the spin move too like not flip but spin") one whole turn in the air, in even
  // steps, coming down onto them: facing them with the blade wound back (pirUp), side on (pirE1), back turned with the
  // blade swung round level (pirAw), side on again (pirE2), and facing them as the level cut lands, low and a stride
  // nearer (pir, pirF). The facing changes only at the side-on poses, where it can't be seen. It used to go back
  // turned, side on, back turned again in two-frame snaps, and cut from 30 px up, 44 px off.
  P.pirUp = Object.assign({}, P.spC, at, { adv: 1.02, air: 18, ffy: 5, fby: 4, fire: 1.4 });
  P.pirE1 = Object.assign({}, P.spB, at, { fl: 0, adv: 1.05, air: 26, ffy: 6, fby: 4, fire: 1.4 });
  P.pirAw = Object.assign({}, P.spA, at, { fl: 0, adv: 1.08, air: 26, ffy: 6, fby: 5, fire: 1.5 });
  P.pirE2 = Object.assign({}, P.spB, at, { fl: 1, adv: 1.1, air: 18, ffy: 5, fby: 4, wa: -60, fire: 1.5 });
  P.pirB = P.pirE1; P.pirA = P.pirAw;          // (the old names)
  P.pir = Object.assign({}, at, { adv: 1.12, air: 6, ff: 9, fb: -7, ffy: 3, fby: 2, drop: 2, lean: 4, tip: 2, rEx: 7, rEy: -21, rHx: 15, rHy: -21, wa: 4, lEx: -8, lEy: -21, lHx: -15, lHy: -22, fire: 1.6 });
  P.pirF = Object.assign({}, P.pir, { air: 0, drop: 6, lean: 6, rHx: 12, rHy: -19, wa: 36 });
  // Spark Snap (My Turn, v0.57.4): from where he stands, the free hand up, two fingers (snapG), a snap (snap) and a
  // bolt out of the sky onto the hero; a wink
  P.snapG = { ff: 5, fb: -4, lean: -1, tip: -6, rEx: 4, rEy: -16, rHx: 7, rHy: -14, wa: 74, lEx: 8, lEy: -25, lHx: 10, lHy: -33, fire: 0.8, face: 1 };
  P.snap = Object.assign({}, P.snapG, { lEx: 10, lEy: -24, lHx: 14, lHy: -29, lean: 1, tip: -4, fire: 1.2 });
  // Starfall Waltz, his ultimate (v0.57.4): gone straight up (ultUp); back in from every side: the falling cut in
  // front, a backhand from behind (rbGb..), a cut down from above (Sunfall's), a spin from behind (spCb..), a rising
  // cut in front; then high over them with the blade back in both hands as the sky's lightning gathers on it (ultHi,
  // ultG), and down through them
  P.ultUp = Object.assign({}, P.sunJump, { adv: 0.5, air: 150, fire: 2.4 });
  P.rbGb = Object.assign({}, P.rbG, { bk: 1, fl: 0 }); P.rbb = Object.assign({}, P.rb, { bk: 1, fl: 0 }); P.rbFb = Object.assign({}, P.rbF, { bk: 1, fl: 0 });
  P.spCb = Object.assign({}, P.spC, { bk: 1, fl: 0 }); P.spb = Object.assign({}, P.sp, { bk: 1, fl: 0 }); P.spFb = Object.assign({}, P.spF, { bk: 1, fl: 0 });
  P.ultHi = Object.assign({}, P.sunJump, { adv: 1, air: 80, fire: 2.4, face: 2 });
  P.ultG = Object.assign({}, P.sfAp, { air: 86, fire: 2.4 });
  P.flipN = Object.assign({}, P.flip, at); P.flip2N = Object.assign({}, P.flip2, at);
  // ---- (v0.57.4, the user: "if he does slashes I want them to have animations that are slash but unique takes on
  // them") his slashes, each its own take. turn: the whole body turned (degrees, forward positive; blended the short
  // way round, so a flip ends at 360 and goes on from 0).
  // The reverse grip: the blade hanging point-down behind his fist up by his far shoulder (rgG), the fist punched out
  // and the blade swung under it and up through them (rg, rgF). (2026-12-22: it used to trail behind him, on his far side,
  // so the cut landed with the sword nowhere near them)
  P.rgG = Object.assign({}, at, { ff: 8, fb: -7, drop: 3, lean: -2, tip: -4, rEx: -2, rEy: -22, rHx: -6, rHy: -28, wa: 170, lEx: 6, lEy: -19, lHx: 10, lHy: -20, fire: 1.3 });
  P.rg = Object.assign({}, at, { ff: 14, fb: -11, drop: 4, lean: 7, tip: 4, rEx: 7, rEy: -21, rHx: 15, rHy: -23, wa: 26, lEx: -7, lEy: -19, lHx: -12, lHy: -20, fire: 1.5 });
  P.rgF = Object.assign({}, P.rg, { rHx: 12, rHy: -28, wa: -34, lean: 5 });
  // The no-look: turned away from them, chin up, a wink, the free hand on his hip; the blade swung back behind him
  // into them without a glance (nlG, nl, nlF). f: in front of them (turned away = fl 0); b: behind them (fl 1)
  const NL_G = { ff: 4, fb: -4, lean: -1, tip: -8, rEx: 5, rEy: -22, rHx: 9, rHy: -27, wa: -40, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.3, face: 1 };
  const NL = Object.assign({}, NL_G, { ff: 5, fb: -5, lean: -2, rEx: -6, rEy: -20, rHx: -13, rHy: -22, wa: 186 });
  const NL_F = Object.assign({}, NL, { rHx: -12, rHy: -19, wa: 200 });
  P.nlGf = Object.assign({}, NL_G, at, { fl: 0 }); P.nlf = Object.assign({}, NL, at, { fl: 0 }); P.nlFf = Object.assign({}, NL_F, at, { fl: 0 });
  P.nlGb = Object.assign({}, NL_G, at, { bk: 1 }); P.nlb = Object.assign({}, NL, at, { bk: 1 }); P.nlFb = Object.assign({}, NL_F, at, { bk: 1 });
  // The knee slide: low with the blade back (ksG), then down on one knee sliding in, leaning back, chin up, the blade
  // swept level across them (ks, ksF). b: from behind them
  P.ksG = Object.assign({}, at, { ff: 9, fb: -8, drop: 4, lean: 3, tip: 2, rEx: -5, rEy: -16, rHx: -9, rHy: -14, wa: 176, lEx: 5, lEy: -18, lHx: 9, lHy: -20, fire: 1.4 });
  P.ks = Object.assign({}, at, { adv: 1.12, ff: 17, fb: -14, drop: 10, lean: -6, tip: -12, rEx: 7, rEy: -18, rHx: 14, rHy: -17, wa: -8, lEx: -7, lEy: -17, lHx: -13, lHy: -12, fire: 1.6 });
  P.ksF = Object.assign({}, P.ks, { rHx: 11, rHy: -22, wa: -42, tip: -14 });
  P.ksGb = Object.assign({}, P.ksG, { bk: 1, fl: 0 }); P.ksb = Object.assign({}, P.ks, { adv: 1, bk: 0.82, fl: 0 }); P.ksFb = Object.assign({}, P.ksF, { adv: 1, bk: 0.82, fl: 0 });
  // The front flip: tucked and turning over in the air with the blade held out, so it draws a wheel (flA, flB, flC),
  // landing out of it in the cut (flCut, flCutF: Skylark's landing, the turn come round to 360)
  P.flA = Object.assign({}, at, { air: 40, ff: 4, fb: -4, ffy: 8, fby: 7, drop: 3, lean: 4, tip: 4, rEx: 6, rEy: -22, rHx: 12, rHy: -24, wa: -30, lEx: 4, lEy: -20, lHx: 6, lHy: -18, fire: 1.5, turn: 100 });
  P.flB = Object.assign({}, P.flA, { air: 42, turn: 210 });
  P.flC = Object.assign({}, P.flA, { air: 26, turn: 300, wa: -60 });
  P.flCut = Object.assign({}, P.lkCut, { turn: 360 }); P.flCutF = Object.assign({}, P.lkCutF, { turn: 360 });
  P.flA2 = Object.assign({}, P.flA, { air: 52 });          // (the ultimate's: from higher)
  // The moonsault: sunk low with the blade trailing (msG), a step in with the blade swept low past his feet (msS),
  // the rising cut through them, upright as it lands (ms), carrying him up (msF1) and over backward (msF2, msF3), and
  // down on his feet a little back (msL). (v0.57.5, the user: "make the moon one more smooth and actually come in
  // contact with the hero": he cut from his usual spot leaning back, so the blade rose past them; and turned over in
  // three frames)
  P.msG = Object.assign({}, P.lkRG, { turn: 360 });
  P.msS = Object.assign({}, at, { adv: 1.06, ff: 13, fb: -10, drop: 7, lean: 7, tip: 6, rEx: 6, rEy: -15, rHx: 11, rHy: -11, wa: 42, lEx: -6, lEy: -18, lHx: -11, lHy: -15, fire: 1.4, turn: 360 });
  P.ms = Object.assign({}, at, { adv: 1.13, air: 4, ff: 11, fb: -7, drop: 2, lean: 2, tip: -2, rEx: 7, rEy: -21, rHx: 15, rHy: -23, wa: -22, lEx: -7, lEy: -18, lHx: -13, lHy: -15, fire: 1.6, turn: 354 });
  P.msF1 = Object.assign({}, P.lkRiseF, { adv: 1.08, air: 24, turn: 312, rHx: 8, rHy: -32, wa: -88, fire: 1.6 });
  P.msF2 = Object.assign({}, P.lkRiseF, { adv: 0.98, air: 48, ffy: 6, fby: 5, drop: 3, turn: 222, rHx: 6, rHy: -33, wa: -110, fire: 1.4 });
  P.msF3 = Object.assign({}, P.msF2, { adv: 0.88, air: 38, ffy: 7, fby: 6, turn: 120, rHx: 9, rHy: -27, wa: -60 });
  P.msF = P.msF1;          // (the old name, for anything still keyed to it)
  P.msL = Object.assign({}, P.lkCr, at, { adv: 0.8, air: 0, turn: 0 });
  // The plunge: dropping onto them with the blade point-down under him (stG), and into the floor at their feet as he
  // lands (st, stF)
  P.stG = Object.assign({}, at, { air: 24, ff: 5, fb: -5, ffy: 6, fby: 3, drop: 2, lean: 2, tip: 4, rEx: 2, rEy: -27, rHx: 6, rHy: -33, wa: 92, lEx: 3, lEy: -26, lHx: 5, lHy: -32, fire: 1.6 });
  P.st = Object.assign({}, at, { air: 0, ff: 13, fb: -11, drop: 9, lean: 6, tip: 8, rEx: 6, rEy: -17, rHx: 11, rHy: -22, wa: 88, lEx: 5, lEy: -17, lHx: 10, lHy: -22, fire: 1.8 });
  P.stF = Object.assign({}, P.st, { drop: 8, rHy: -21 });
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, { fl: 1, fire: 0.35, face: 0, turn: 0 }, P[n]);
  return P;
})();

function rvRig(p) {
  const q = Object.assign({}, p, { rEy: p.rEy - RV_UP, rHy: p.rHy - RV_UP, lEy: p.lEy - RV_UP, lHy: p.lHy - RV_UP });
  const G = castRig(RV, q);
  G.tailAt = { x: -3, y: G.hipY + 1 };
  return G;
}
// (the point never goes into the floor: a blade angled down past it is lifted until its tip clears)
function rvAng(G, p) {
  // (except a blade he has driven into the floor on purpose: his kneel when he arrives)
  let ang = p.wa; const need = (-1.5 - G.hand.y) / RV_BLADE; G.bl = 1;
  if (Math.sin(ang * D2R) > need) {
    if (typeof ANIM62 !== 'undefined' && ANIM62 && need > 0.05) { const r = castFloorTurn(ang, need); ang = r.a; G.bl = r.s; }          // (plan 62: turns through, no jump)
    else { const lim = Math.asin(clamp(need, -1, 1)) / D2R; ang = Math.cos(ang * D2R) >= 0 ? lim : 180 - lim; }
  }
  if (p.plant) { const k = clamp(p.plant, 0, 1); G.bl = lerp(G.bl, 1, k); return lerp(ang, p.wa, k); }
  return ang;          // (planted: eased back to the floor rule as he pulls it out)
}

// the broad blade: a wide flat with an ember core that runs white-hot from the guard, a gold crossguard and pommel
function rvSword(H, ang, R, sc = 1) {          // (sc: plan 62's shortening while the blade turns through straight down)
  const a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a), at0 = castAt(H, ang), at = (k, s) => at0(k * sc, s);
  // (plan 42) a red-brown wrapped grip, darker turns across it, a gold collar and a gold pommel
  prPart(); prCap(at(-4.5), at(1.2), 0.9, 0.9, R.grip, 0); prDot(at(-3.2), R.grip.d); prDot(at(-1.2), R.grip.d);
  prPart(); prEll(at(-5.2), 1.1, 1.1, R.gold); prDot(at(-5.6), R.gold.h);
  const g0 = 2.2, B = RV_BLADE - g0, half = [[0, 1.6], [0.05, 2.7], [0.8, 2.3], [0.93, 1.4], [1, 0.2]];
  const hwAt = k => { for (let j = 1; j < half.length; j++) if (k <= half[j][0]) return lerp(half[j - 1][1], half[j][1], (k - half[j - 1][0]) / (half[j][0] - half[j - 1][0])); return 0; };
  const T = at(RV_BLADE), [x0, y0, x1, y1] = prBox(Math.min(H.x, T.x) - 4, Math.min(H.y, T.y) - 4, Math.max(H.x, T.x) + 4, Math.max(H.y, T.y) + 4);
  prPart();
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 + PR.ox - H.x, dy = y + 0.5 + PR.oy - H.y, k = ((dx * ux + dy * uy) / sc - g0) / B, w = -uy * dx + ux * dy;
      if (k < 0 || k > 1) continue;
      const hw = hwAt(k);
      if (Math.abs(w) > hw) continue;
      const i = y * PR.SW + x;
      // the edge on the side the light comes from bright, the other dark; the ember down the middle
      if (k > 0.9) prPut(i, R.steel, w < 0 ? 3 : 2);
      else if (Math.abs(w) > hw - 0.85) prPut(i, R.steel, (w < 0) === (ux >= 0) ? 3 : 1);
      else if (Math.abs(w) < 0.95 && k > 0.03 && k < 0.88) { PR.col[i] = RV_CORE[k < 0.22 ? 0 : k < 0.5 ? 1 : k < 0.74 ? 2 : 3]; PR.id[i] = PR.cur; }
      else prPut(i, R.steel, 2);
    }
  }
  // the crossguard: wide, gold, its arms curling both ways at the ends (plan 42: the cross of his sword sheet)
  prPart(); prCap(at(g0 - 0.4, -3.4), at(g0 - 0.4, 3.4), 0.9, 0.9, R.gold);
  prDot(at(g0 + 0.6, -4.2), R.gold.h); prDot(at(g0 + 0.6, 4.2), R.gold.m);
  prDot(at(g0 + 1.4, -4.6), R.gold.m); prDot(at(g0 + 1.4, 4.6), R.gold.l);
  prDot(at(g0 - 1.4, -4.2), R.gold.l); prDot(at(g0 - 1.4, 4.2), R.gold.d);
  // (plan 42) a round gold boss in the middle of it, bright at its heart
  prPart(); prEll(at(g0 - 0.4, 0), 1.5, 1.5, R.gold); prDot(at(g0 - 0.4, 0), RV_STONE[0]); prDot(at(g0 - 0.9, -0.5), RV_STONE[1]);
}
const RV_STONE = ['#f8d870', '#fff8e0'].map(PK);          // (plan 42: his sword's round gold boss, was a red stone)

// (plan 42) the forearm: the crimson sleeve turned back over a cream cuff at the elbow, then a dark leather bracer with
// a gold band; the coat's embroidery, gold marks down a tail or the mantle
const rvL = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
function rvForearm(e, h, R, far) {
  prPart(); prCap(rvL(e, h, 0.04), rvL(e, h, 0.3), 1.8, 1.7, far ? R.legF : R.cuff);
  prPart(); prCap(rvL(e, h, 0.52), rvL(e, h, 0.8), 1.3, 1.3, R.leather); prDot(rvL(e, h, 0.64), far ? R.goldF.l : R.gold.l);
}
function rvMarks(pts, at, col) { for (const j of at) if (pts[j]) prDot(pts[j], col); }

ART.rivalGC = {
  rest: 'idle', mirror: true, wonPose: 'poseB',          // (v0.57.2) he wins: the blade thrown up over his head, hand on his hip
  poses: RV_POSES_ALL,
  face: { x: 1, y: -33 },
  hitY: 23, hitX: 5,
  tall: 48,
  ghosts: true, ghostTint: '#fff2c4',          // (v0.57.3) afterimages of light
  stepSfx: 'rvStep',
  shoulder: p => rvRig(p).sR,
  // the blade from the guard to the point, for a pose
  edge(p) { const G = rvRig(p), at = castAt(G.hand, rvAng(G, p)); return [at(2 * G.bl), at(RV_BLADE * G.bl)]; },
  draw(p, st, o = {}) {
    const ch = castRamps(RV), R = RV.R, G = rvRig(p), A = ART.rivalGC;
    const CL = o.cloth || clothRest(A.cloth(p, 0));
    prBegin(-80, -190, 90, 16);          // (v0.57.5: tall enough for his highest poses: at -100 the ultimate's hang, 80 up, was cut off whole, and a flip's raised blade lost its tip)
    if (o.smear) prSweep(s => A.edge(poseMix(o.smear.from, p, s)), o.smear.tail, o.smear.tones || RV_SMEAR, o.smear.seed);
    // (v0.57.2) behind him: his hair, long down his back in a few heavy locks, and the cream mantle's fall off the far
    // shoulder, gold-fringed
    for (const i of [2, 1, 0]) { prPart(); prChain(CL['mane' + i], [2.4 - i * 0.3, 2.2 - i * 0.3, 1.9 - i * 0.2, 1.5 - i * 0.2, 1.0, 0.6], R.hair, 0.7); }
    // (plan 42) the mantle bigger and gold-patterned, a gold tassel hanging off its end
    const M = CL.mantle, Me = M[M.length - 1];
    prPart(); prCap(Me, { x: Me.x, y: Me.y + 3 }, 0.8, 0.6, R.gold); prDot({ x: Me.x, y: Me.y + 3.5 }, R.gold.h);
    prPart(); prRibbon(M, 3.6, 4.6, R.gold, { phase: 1.3 }); prPart(); prRibbon(M, 3.0, 4.0, R.mantle, { phase: 1.3 }); rvMarks(M, [2, 4], R.gold.m);
    // behind him: the far coat tail, gold-edged, down to his calves
    prPart(); prRibbon(CL.tail2, 2.4, 4.2, R.goldF, { phase: 2.1 }); prPart(); prRibbon(CL.tail2, 1.8, 3.5, R.coatF, { phase: 2.1 });
    // the far arm: the sleeve turned back at the elbow, a bracer
    if (A.farBlade) A.farBlade(p, G, R);          // (plan 54, duel 3: the second sword, js/foes/rival3-poses.js)
    castArm(G.sL, G.elL, G.handL, R.coatF, R.glove); rvForearm(G.elL, G.handL, R, true);
    // the legs: cream puffy trousers into tall dark boots from the knee, gold straps round them, the back leg first
    const leg = (L, W) => {
      const far = W !== R.leg, gd = far ? R.goldF : R.gold;
      castLeg(L, W, R.boot, { boot: 0.1, r: 2.2 });
      prPart(); prCap(rvL(L.K, L.F, 0.08), rvL(L.K, L.F, 0.2), 1.8, 1.7, R.boot);
      for (const k of [0.2, 0.62]) { const m = rvL(L.K, L.F, k); prPart(); prCap({ x: m.x - 1.4, y: m.y }, { x: m.x + 1.4, y: m.y }, 0.5, 0.5, gd); prDot({ x: m.x + 1, y: m.y }, gd.h); }
    };
    leg(G.back, R.legF); leg(G.front, R.leg);
    // the near coat tail, over the legs, gold-edged and embroidered
    prPart(); prRibbon(CL.tail, 2.6, 4.6, R.gold, { phase: 0.4 }); prPart(); prRibbon(CL.tail, 2.0, 3.9, R.coat, { phase: 0.4 });
    // a blade carried back behind him (on his shoulder, wound up behind his head) goes behind his body and head
    const ang = rvAng(G, p), back = Math.cos(ang * D2R) < -0.45;
    if (back && !o.noBlade) rvSword(G.hand, ang, R, G.bl);
    castTorso(RV, G, RV.torso, ch);
    // a back leg raised high behind him shows over the coat tails
    if (p.fby > 6) leg(G.back, R.legF);
    castHead(RV, G, RV.head[RV_FACES[clamp(Math.round(p.face || 0), 0, 3)]], ch, p.tip);
    // the blade, then the near arm over its grip: a gold cuff, and the coat's shoulder, gold-seamed (v0.57.2: no pauldron)
    if (!back && !o.noBlade) rvSword(G.hand, ang, R, G.bl);
    castArm(G.sR, G.elR, G.hand, R.coat, R.glove, 1.7); rvForearm(G.elR, G.hand, R, false);
    prPart(); prEll({ x: G.sR.x, y: G.sR.y + 0.6 }, 2.8, 2.2, R.coat); prPart(); prCap({ x: G.sR.x - 2, y: G.sR.y - 0.6 }, { x: G.sR.x + 2, y: G.sR.y - 0.6 }, 0.5, 0.5, R.gold);
    // (a glint off the point, for the pose that points at him: gls 1 or 2)
    if (p.gls > 0) {
      const c = castAt(G.hand, rvAng(G, p))((RV_BLADE - 1) * G.bl), r = Math.round(p.gls);
      prPart(); prDot(c, R.steel.h);
      for (let d = 1; d <= r; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) prDot({ x: c.x + dx, y: c.y + dy }, d === 1 ? R.gold.h : R.gold.l);
    }
    sprKeep(st, true, o.tint, '#fff0c0');
  },
  cloth(p, t) {
    const G = rvRig(p), fwd = clamp(p.lean / 5, 0, 1), deep = clamp(p.drop / 5, 0, 1);
    const nk = { x: G.headX + 4, y: G.headY + 13 };          // (the nape, behind his head)
    return {
      mane0: { at: { x: nk.x - 0.0, y: nk.y + 0.0 }, dir: 104 + 12 * fwd, n: 6, seg: 2.4, droop: 0.5, K: 9, Z: 0.5, wave: 1.5 + 2 * fwd, wf: 2.4 },
      mane1: { at: { x: nk.x - 1.2, y: nk.y + 0.6 }, dir: 114 + 12 * fwd, n: 6, seg: 2.2, droop: 0.5, K: 9, Z: 0.5, wave: 1.5 + 2 * fwd, wf: 3.1 },
      mane2: { at: { x: nk.x - 2.4, y: nk.y + 1.2 }, dir: 124 + 12 * fwd, n: 6, seg: 2.0, droop: 0.5, K: 9, Z: 0.5, wave: 1.5 + 2 * fwd, wf: 3.8 },
      mantle: { at: { x: G.sR.x - 2, y: G.sR.y + 1 }, dir: 108 + 20 * deep, n: 5, seg: 2.6, droop: 0.55, K: 8, Z: 0.45, wave: 1.5 + 3 * fwd, wf: 2.6 + 2 * fwd },
      tail: { at: G.tailAt, dir: 100 + 40 * deep, n: 7, seg: 2.6, droop: 0.5, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3 + 3 * fwd },
      tail2: { at: { x: G.tailAt.x - 1, y: G.tailAt.y - 1 }, dir: 116 + 44 * deep, n: 7, seg: 2.6, droop: 0.45, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3.6 + 3 * fwd },
    };
  },
  // struck: thrown back, chin up, teeth gritted; an out-of-time cut parried: the blade snapped up across him
  hurt(h, p) {
    const H = RV_POSES_ALL[h.parry ? 'parry' : 'hurt'], o = {};
    for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'face']) o[c] = H[c];
    return o;
  },
  // Standing by he can't keep still (the user: "show off idle: twirl the blade, roll the shoulder"), on a 16 s loop:
  //  - the blade twirled in his fingers beside him, twice round, and caught back on his shoulder;
  //  - a shoulder rolled, his neck cricked;
  //  - the point brought down at the hero with a glint off it and a grin;
  //  - a hand pushed back through his hair.
  // In one of his poses (the opening) he holds it and only breathes; D's finger wags.
  idle(p, t, id, c) {
    castBreath(p, t, id);
    p.gls = 0;
    if (c.stance) {
      // (v0.57.3, the user: "flashy ... ladies man") striking the pose, a flourish first, once (c.since: when he began
      // standing by). The blade's twirls go round whole turns (720), so it ends where the pose has it.
      const T = c.since != null ? t - c.since : 9, q = Math.floor(T * 30) / 30;
      if (c.stance === 'poseB' || c.stance === 'poseC') {
        // the blade twirled twice in his fingers where he holds it, then a glint off it
        const tw = castBump(T, 0.05, 0.85, 0.12, 0.15);
        if (tw) { p.wa += 720 * smooth(clamp((q - 0.12) / 0.62, 0, 1)); p.fire += 0.5 * tw; p.tip -= 3 * tw; }
        if (q >= 0.86 && q < 1.0) p.gls = q < 0.9 || q > 0.96 ? 1 : 2;
      }
      if (c.stance === 'poseA') {
        // a hand back through his hair and a toss of the head
        const hr = castBump(T, 0.05, 1.0, 0.22, 0.3);
        if (hr) { const F = poseMix(RV_POSES_ALL.flip, RV_POSES_ALL.flip2, smooth(clamp((q - 0.42) / 0.24, 0, 1))), k = Math.min(1, hr * 1.15); for (const n of ['lEx', 'lEy', 'lHx', 'lHy', 'tip', 'lean']) p[n] += (F[n] - p[n]) * k; }
      }
      if (c.stance === 'poseD') {
        // two fingers off his brow at the hero, a wink, then the finger wagged
        const sa = castBump(T, 0.05, 0.9, 0.16, 0.25);
        if (sa) { const k = Math.min(1, sa * 1.2), fl = smooth(clamp((q - 0.42) / 0.16, 0, 1)); p.lEx += (7 + 2 * fl - p.lEx) * k; p.lEy += (-27 - p.lEy) * k; p.lHx += (5 + 7 * fl - p.lHx) * k; p.lHy += (-35 - 2 * fl - p.lHy) * k; p.face = 1; }
        if (T < 1.0) return;
      }
      if (T < 1.0) return;
      if (c.stance === 'poseD') { const k = Math.floor(t * 8) % 4; p.lHx += k === 1 ? 1 : k === 3 ? -1 : 0; }
      if (c.stance === 'poseC') { const k = Math.floor(t * 6) % 6; p.lHy += k < 3 ? 0 : -1; }
      return;
    }
    const T = (t + id * 1.7) % 16;
    // the twirl: the hand comes forward and up, the blade goes round twice (one every 0.45 s), and back to the shoulder
    const tw = castBump(T, 1.6, 3.4, 0.25, 0.3);
    if (tw) {
      const k = Math.floor(T * 30) / 30;
      p.rEx += (5 - p.rEx) * tw; p.rEy += (-22 - p.rEy) * tw; p.rHx += (10 - p.rHx) * tw; p.rHy += (-28 - p.rHy) * tw;
      if (k > 1.85 && k < 3.1) p.wa = -158 + 360 * smooth((k - 1.85) / 1.25) * 2;
      p.tip -= 4 * tw; p.fire += 0.3 * tw;
    }
    // the shoulder roll: the sword shoulder up, back and down; then his head tipped to one side and back
    const sr = castBump(T, 5.0, 6.4, 0.2, 0.2);
    if (sr) { const k = (Math.floor(T * 30) / 30 - 5.0) / 1.4; p.rEy -= Math.round(2 * Math.sin(k * TAU)); p.rEx -= Math.round(1.5 * Math.cos(k * TAU)); p.rHy -= Math.round(1.5 * Math.sin(k * TAU)); p.lean += k > 0.25 && k < 0.6 ? -1 : 0; }
    const nk = castBump(T, 6.5, 7.2, 0.12, 0.2); if (nk) p.tip += 10 * nk;
    // the point at the hero: brought down off the shoulder, a glint runs to its point, a grin
    const pt = castBump(T, 8.6, 10.8, 0.3, 0.35);
    if (pt) {
      const k = Math.floor(T * 30) / 30;
      p.rEx += (6 - p.rEx) * pt; p.rEy += (-22 - p.rEy) * pt; p.rHx += (13 - p.rHx) * pt; p.rHy += (-23 - p.rHy) * pt; p.wa += (-2 - p.wa) * pt;
      p.tip += (-4 - p.tip) * pt; p.ff += Math.round(2 * pt);
      if (k >= 9.3 && k < 9.6) p.gls = k < 9.37 || k > 9.5 ? 1 : 2;
    }
    // the hand through his hair, the head tipped back with it
    const hr = castBump(T, 12.4, 13.8, 0.3, 0.35);
    if (hr) { const k = Math.min(1, hr * 1.2); p.lEx += (4 - p.lEx) * k; p.lEy += (-27 - p.lEy) * k; p.lHx += (-2 - p.lHx) * k; p.lHy += (-35 - p.lHy) * k; p.tip -= 6 * k; }
    // aimed at by the player: he grins and raises his chin at the hero
    if (c.aimed) { p.tip = Math.min(p.tip, -10); }
  },
};

// what of his state shows on his body: the blade's fire, every frame (FX_KINDS.rvBlade draws it over him)
ART.rivalGC.state = function (v, p, t, a) {
  // (plan 30) his own fall keeps the blade (its light low) until he fades; not drawn before his entrance shows him
  const FS = FALL.rival;
  if (v.u.down && v.fallT !== null && (!FS ? t > v.fallT + 0.5 : t > v.fallT + FS.len + FS.lie + 0.5)) { v.rvBlade = null; return; }
  if (v.alpha != null && v.alpha <= 0.05) { v.rvBlade = null; return; }
  let E = this.edge(p);
  // (v0.57.4) his flips: the whole sprite turned about his middle (view.js draw), and the blade's line turned with him
  // about the same point. (v0.57.5) That point is 24 above his feet wherever they are: air lifts the body inside the
  // sprite, so a pivot fixed over the floor swung him under it, and the blade's light off on its own when only the
  // body's pivot was moved (the user: "the sword animation is like freaking out a bit ... so off center")
  const pv = 24 + Math.round(p.air || 0);
  if (p.turn) { const A = p.turn * D2R, c = Math.cos(A), sn = Math.sin(A); E = E.map(q => { const Y = q.y + pv; return { x: c * q.x - sn * Y, y: sn * q.x + c * Y - pv }; }); }
  v.rvBlade = { a: E[0], b: E[1], k: clamp(p.fire || 0, 0, 2.4) * (v.u.down && !FS ? 0.3 : 1) };
  p.roll = p.turn || 0; p.piv = pv;
  if (v.rvBlade.k > 0.05) Fx.kind('rvBlade', { v, t0: t, life: 1 / 30 });
};

// ---------------------------------------------------------------- effects
// (v0.57.3, the user: "electricity/light vfx") his power is light and lightning, gold-white: no longer fire. The bolts
// are the ram's (js/foes/ram.js trBoltDraw, trCrawl: jagged pixel channels that strike, flicker and restrike, never
// fade smoothly), in his colours.
const RV_EL = ['#2a1a06', '#8a5a14', '#f0b838', '#fff0b0', '#ffffff'];
// a line of light, a pixel wide, with a soft halo either side (a: its strength 0..1)
function rvGlowLine(q, x0, y0, x1, y1, a, core = RV_EL[4], halo = RV_EL[2]) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n));
    q.globalAlpha = 0.45 * a; q.fillStyle = halo; q.fillRect(x - 1, y - 1, 3, 3);
    q.globalAlpha = a; q.fillStyle = core; q.fillRect(x, y, 1, 1);
  }
  q.globalAlpha = 1;
}
// The blade alive with it, every frame: a sheath of light along the edge, and arcs that jump off it and back, more of
// them and longer the more charged the pose (idle: a stray arc now and then; a charge: a cage of them, some to the floor).
FX_KINDS.rvBlade = function (q, e, u, dt, t) {
  const v = e.v, B = v.rvBlade;
  if (!B) return;
  if (v.rvSunk != null && !e.inner) { q.save(); q.beginPath(); q.rect(-4000, -4000, 8000, v.rvSunk + 4000); q.clip(); FX_KINDS.rvBlade(q, Object.assign({}, e, { inner: 1 }), u, dt, t); q.restore(); return; }          // (his entrance: the blade sunk into the floor)
  const fx = pt => (v.flip ? v.x - pt.x - 0.5 : v.x + pt.x), Y = pt => v.y + v.lift + pt.y;
  const ax = fx(B.a), ay = Y(B.a), bx = fx(B.b), by = Y(B.b), k = B.k, tq = Math.floor(t * 30), step = tq >> 1;
  const at = s => [lerp(ax, bx, s), lerp(ay, by, s)];
  const sheath = Math.min(0.85, 0.2 + 0.32 * k) * (tq % 3 === 0 ? 0.8 : 1);
  const A = at(0.1), Bp = at(0.97);
  // (v0.89.1, plan 43, sheet C10 row 1) charged, a gold glow stands round the whole blade, wider the more it holds, and
  // the edge runs white-hot from the guard out
  if (k > 0.4) {
    // (2026-12-23) each pixel of it lit once, by how far it is from the edge, thinning to the point: it was a row of see-through squares laid
    // over each other, which added up to a solid yellow brick over the sword and whoever it was in
    const g = Math.min(1, (k - 0.4) / 1.4), R = 2.2 + 3 * g, lx = bx - ax, ly = by - ay, l2 = lx * lx + ly * ly || 1, x0 = Math.floor(Math.min(ax, bx) - R), x1 = Math.ceil(Math.max(ax, bx) + R), y1 = Math.ceil(Math.max(ay, by) + R);
    q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = RV_EL[2];
    for (let y = Math.floor(Math.min(ay, by) - R); y <= y1; y++) for (let x = x0, run = 0, was = 0; x <= x1 + 1; x++) {
      const s = clamp(((x - ax) * lx + (y - ay) * ly) / l2, 0.04, 1), d = Math.hypot(x - ax - lx * s, y - ay - ly * s) / (R * (1 - 0.55 * s * s)), lv = x > x1 || d > 1 ? 0 : d > 0.62 ? 1 : d > 0.3 ? 2 : 3;
      if (lv === was) { run++; continue; }
      if (was) { q.globalAlpha = (0.05 + 0.08 * g) * was; q.fillRect(x - run, y, run, 1); }
      was = lv; run = 1;
    }
    q.restore();
  }
  rvGlowLine(q, A[0], A[1], Bp[0], Bp[1], sheath, RV_EL[3], RV_EL[2]);
  if (k > 1.2) { const W = at(0.1 + 0.85 * Math.min(1, (k - 1.2) / 0.8)); rvGlowLine(q, A[0], A[1], W[0], W[1], 0.9, '#ffffff', RV_EL[3]); }
  const len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len;
  const n = k < 0.5 ? 1 : Math.round(1 + 1.6 * Math.min(2.4, k));
  for (let i = 0; i < n; i++) {
    if (hash2(i, step, 31) > (k < 0.5 ? 0.14 : 0.3 + 0.22 * Math.min(2, k))) continue;
    const s0 = 0.15 + 0.8 * hash2(i, step, 32), s1 = clamp(s0 + (hash2(i, step, 33) - 0.5) * 0.5, 0.1, 1), p0 = at(s0), p1 = at(s1);
    const off = (hash2(i, step, 34) < 0.5 ? -1 : 1) * (3 + (4 + 6 * Math.min(2, k)) * hash2(i, step, 35));
    const lv = k > 1.2 ? (hash2(i, tq, 36) < 0.5 ? 3 : 2) : (hash2(i, tq, 36) < 0.4 ? 2 : 1);
    trBoltDraw(q, p0[0], p0[1], p1[0] + nx * off, p1[1] + ny * off, 300 + i * 7 + step, lv, 1, { thin: true, forks: 0.25, pal: RV_EL });
  }
  // charged hard: arcs from the point down into the floor. (v0.57.5) Only when the point is near the floor: from high in
  // the air (Golden Wheel's hang, a leap) they were long bolts standing off to one side of him, not part of him
  const P95 = at(0.95);
  if (k >= 1.6 && v.y + 1 - P95[1] < 34 && hash2(step, 7, 37) < 0.5) {
    const P = P95, fl = v.y + 1;
    trBoltDraw(q, P[0], P[1], P[0] + (hash2(step, 7, 38) - 0.5) * 24, fl, 400 + step, hash2(tq, 7, 39) < 0.5 ? 3 : 2, 0, { forks: 0.35, floorY: fl, pal: RV_EL });
  }
};
// Where Sunfall and Golden Wheel come down: lightning runs out along the floor both ways from the blade, and a flash of
// light stands up off the spot for a moment.
FX_KINDS.rvBurst = function (q, e, u, dt, t) {
  const r = 10 + 38 * easeOut(Math.min(1, dt / 0.18)), lv = trLvl(dt, 0.7), re = Math.floor(dt * 21) >= 3 ? 1 : 0;
  // The landing kicks up a fan of gold splinters on either side of the boots.
  for (let i = 0; i < 12; i++) {
    const age = u / (0.52 + 0.46 * hash2(i, e.seed, 51));
    if (age >= 1) continue;
    const dx = (i % 2 ? 1 : -1) * (15 + 44 * hash2(i, e.seed, 52));
    const h = 11 + 29 * hash2(i, e.seed, 53);
    const x = e.x + dx * age, y = e.y - 4 * h * age * (1 - age);
    rvShard(q, x, y, Math.atan2(4 * h * (2 * age - 1), dx), 2 + 8 * (1 - age), 1 - age * age);
  }
  if (dt < 0.16) { const a = 1 - dt / 0.16, h = 34 * (1 - dt / 0.3); for (let j = -2; j <= 2; j++) rvGlowLine(q, e.x + j, e.y, e.x + j, e.y - h, a * (1 - Math.abs(j) * 0.3)); }
  if (lv <= 0) return;
  for (let i = 0; i < 4; i++) {
    const sd = i % 2 ? 1 : -1, l = r * (0.6 + 0.4 * hash2(i, e.seed || 0, 40));
    trBoltDraw(q, e.x, e.y, e.x + sd * l, e.y + (hash2(i, 3, 41) - 0.5) * 6, 500 + i * 5 + re + (e.seed || 0) * 13, lv, i > 1 ? 1 : 0, { forks: 0.4, floorY: e.y + 4, pal: RV_EL, rough: 1.3 });
  }
  trBoltDraw(q, e.x, e.y, e.x + (hash2(2, re, 42) - 0.5) * 14, e.y - 30 - 10 * hash2(re, 1, 43), 520 + re, Math.max(0, lv - 1), 1, { thin: true, forks: 0.3, pal: RV_EL });
};

// (v0.57.2, light since v0.57.3) his sword energy (rival-moves.js rvWave, rvLine). A crescent of light thrown off the
// blade: the outer arc of a circle, thick in the middle and thin at the horns, tilted the way the cut went, white at its
// heart and gold at its edges, a fading copy or two behind it where it was, and lightning crawling off its horns.
FX_KINDS.rvWave = function (q, e, u, dt, t) {
  const p = clamp(dt / e.fly, 0, 1), fade = dt > e.fly ? 1 - clamp((dt - e.fly) / 0.12, 0, 1) : 1;
  if (fade <= 0) return;
  const A = e.tilt * D2R, ca = Math.cos(A), sa = Math.sin(A), r = e.r * (0.6 + 0.4 * Math.min(1, dt / 0.08)), tq = Math.floor(t * 30);
  const crescent = (pp, a, ghost) => {
    const cx = lerp(e.x0, e.x1, pp), cy = lerp(e.y0, e.y1, pp), R = Math.ceil(r + e.w + 2);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, lx = (dx * ca + dy * sa) * e.dir, ly = -dx * sa * e.dir + dy * ca, al = ly / r;
      if (Math.abs(al) > 0.95 || lx < -r * 0.45) continue;
      const d = Math.abs(Math.hypot(lx + r * 0.5, ly) - r), th = e.w * (1 - al * al);
      if (d >= th) continue;
      const z = d / th;
      q.globalAlpha = a * (ghost ? 0.7 : z < 0.75 ? 1 : 0.6);
      q.fillStyle = ghost ? (z < 0.5 ? RV_EL[3] : RV_EL[2]) : z < 0.38 ? RV_EL[4] : z < 0.75 ? RV_EL[3] : RV_EL[2];
      q.fillRect(x, y, 1, 1);
    }
    q.globalAlpha = 1;
    return { cx, cy };
  };
  if (p > 0.12) crescent(p - 0.12, 0.32 * fade, true);
  if (p > 0.06) crescent(p - 0.06, 0.55 * fade, true);
  const c = crescent(p, fade, false);
  // lightning off its horns, streaming back
  for (const sd of [-1, 1]) {
    if (hash2(sd + 2, tq, 44) > (e.big ? 0.8 : 0.55)) continue;
    const L = sd * r * 0.88, hx = c.cx - L * sa, hy = c.cy + L * ca;          // (the horn: local (0, ±0.88 r))
    trBoltDraw(q, hx, hy, hx - e.dir * (10 + (e.big ? 12 : 6) * hash2(sd, tq, 45)), hy + sd * 4 * hash2(sd, tq, 46), 600 + tq + sd, hash2(sd, tq, 47) < 0.5 ? 3 : 2, 1, { thin: true, forks: 0.3, pal: RV_EL });
  }
};
// Lightning crawling along the floor from the blade to them (the ram's crawl, in gold): it climbs them as it arrives
FX_KINDS.rvLine = function (q, e, u, dt, t) {
  FX_KINDS.trCrawl(q, { x0: e.x0, x1: e.x1, y: e.y, dur: e.fly, big: true, seed: 700 + (e.seed || 0) * 17, pal: RV_EL }, u, dt);
};
// ...and erupting under them: a column of light straight up out of the floor, past their head, bolts writhing in it,
// narrowing as it goes, in steps
// A lance of light, with a white spine, amber bevel and pointed ends.
// The tip is anchored so it can also ride a turning wheel.
function rvFinBlade(q, x, y, a, len, width, alpha, tones = RV_HOT) {
  if (alpha < 0.125 || len < 1) return;
  const c = Math.cos(a), s = Math.sin(a);
  for (let j = 0; j < len; j++) {
    const f = j / len, w = Math.round(width * Math.min(f * 3, (1 - f) * 1.5));
    for (let i = -w; i <= w; i++) {
      const tone = !i ? 0 : i === w ? 4 : i < 0 ? 1 : 2;
      rvPx(q, x - c * j - s * i, y - s * j + c * i, tones[tone], alpha);
    }
  }
}

// Segmented gold rim. A bright point leads each trailing arc.
function rvFinOrbit(q, x, y, r, ry, phase, count, alpha) {
  if (r < 2 || alpha < 0.125) return;
  const steps = Math.ceil(TAU * r / count);
  for (let i = 0; i < count; i++) {
    const a = phase + TAU * i / count;
    for (let j = 0; j < steps * 0.78; j++) {
      const b = a - j / r, c = Math.cos(b), s = Math.sin(b) * ry;
      rvPx(q, x + c * r, y + s * r, RV_HOT[j < steps * 0.4 ? 1 : 3], alpha);
      if (j < steps * 0.48) rvPx(q, x + c * (r + 2), y + s * (r + 2), RV_HOT[2], alpha);
    }
    const X = x + r * Math.cos(a), Y = y + r * ry * Math.sin(a);
    rvGlowLine(q, X - 2, Y, X + 2, Y, alpha);
    rvGlowLine(q, X, Y - 4, X, Y + 4, alpha);
  }
}

FX_KINDS.rvPillar = function (q, e, u, dt, t) {
  const grow = easeOut(Math.min(1, dt / 0.06)), k = 1 - smooth(Math.min(1, u / 0.7)), tq = Math.floor(t * 30);
  if (k <= 0.04) return;
  const w = Math.max(1, Math.round(e.w * grow * (0.35 + 0.65 * k))), h = Math.round((52 + e.w * 2) * grow), fl = tq % 2 ? 1 : 0.82;
  // Starfall's blades rise in pairs, then break away from the column.
  const big = e.w >= 14, scale = big ? 1 : 0.62;
  for (let i = 0; i < (big ? 4 : 2); i++) {
    const age = (dt - i * 0.035) / (big ? 0.56 : 0.36);
    if (age <= 0 || age >= 1) continue;
    const rise = easeOut(age / 0.55), fade = 1 - smooth((age - 0.42) / 0.58);
    for (const side of [-1, 1]) {
      const a = -Math.PI / 2 + side * (0.24 + i * 0.245 + age * 0.16);
      const r = scale * ((115 - i * 11) * rise + 24 * age);
      rvFinBlade(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, a, r * 0.74 * fade, 5 * scale, fade);
    }
  }
  if (big) rvFinOrbit(q, e.x, e.y - 12 - 80 * u, 52 * easeOut(u / 0.25), 0.28, u * 4, 6, k);
  for (let x = -w - 2; x <= w + 2; x++) {
    const z = Math.abs(x) / (w + 2);
    q.globalAlpha = k * fl * (z > 0.8 ? 0.3 : z > 0.45 ? 0.6 : 0.95);
    q.fillStyle = z < 0.25 ? RV_EL[4] : z < 0.55 ? RV_EL[3] : RV_EL[2];
    const hh = Math.round(h * (1 - z * 0.35));
    q.fillRect(Math.round(e.x + x), Math.round(e.y - hh), 1, hh);
  }
  q.globalAlpha = 1;
  const lv = trLvl(dt, 0.8), re = Math.floor(dt * 24) >= 3 ? 1 : 0;
  for (let i = 0; i < (e.w > 8 ? 4 : 3); i++) {
    const x0 = e.x + (i - 1.5) * w * 0.6;
    trBoltDraw(q, x0, e.y, x0 + (hash2(i, re, 48) - 0.5) * 20, e.y - h - 6 - 10 * hash2(i, 9, 49), 800 + i * 9 + re + (e.seed || 0) * 31, lv, i ? 1 : 0, { forks: 0.4, pal: RV_EL });
  }
};
// (v0.57.3) a flash step: a streak of light along the way he went, thinning, a thin arc running along it
FX_KINDS.rvStreak = function (q, e, u, dt, t) {
  const k = 1 - u, tq = Math.floor(t * 30), y0 = e.y0 ?? e.y, y1 = e.y1 ?? e.y;
  if (k <= 0.05) return;
  const L = Math.hypot(e.x1 - e.x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (e.x1 - e.x0) / L, h = Math.min(1, u * 1.6);
  // Chips of the dash drift off the line as the bright core closes up.
  const angle = Math.atan2(y1 - y0, e.x1 - e.x0);
  for (let i = 0; i < Math.min(16, Math.floor(L / 10)); i++) {
    const p = lerp(hash2(i, e.seed, 71), 1, u * 0.52);
    const off = (i % 2 ? 1 : -1) * (3 + 18 * u) * (0.5 + hash2(i, e.seed, 72));
    rvShard(q, lerp(e.x0, e.x1, p) + nx * off, lerp(y0, y1, p) + ny * off,
      angle, 2 + 9 * k * hash2(i, e.seed, 73), k);
  }
  for (let j = -1; j <= 1; j++) {
    const a = k * (j ? 0.4 : 1), o = j * 6;
    rvGlowLine(q, lerp(e.x0, e.x1, h) + nx * o, lerp(y0, y1, h) + ny * o, e.x1 + nx * o * 0.6, y1 + ny * o * 0.6, j ? a * 0.6 : a);
  }
  if (tq % 2 === 0) trBoltDraw(q, lerp(e.x0, e.x1, u), lerp(y0, y1, u) - 2, e.x1, y1 + 1, 900 + tq, k > 0.5 ? 2 : 1, 1, { thin: true, forks: 0.2, pal: RV_EL });
};
// (v0.57.4) Lightning Cross: a cut of light left hanging on them where he passed through, a pixel line at an angle,
// flickering, arcs crawling off it, until it goes off (its life ends there). e: x, y, ang (degrees), len
FX_KINDS.rvMark = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), A = e.ang * D2R, dx = Math.cos(A) * e.len / 2, dy = Math.sin(A) * e.len / 2;
  const grow = Math.min(1, dt / 0.05), a = (tq % 3 === 0 ? 0.75 : 1) * (dt < 0.08 ? 1 : 0.85);
  rvGlowLine(q, e.x - dx * grow, e.y - dy * grow, e.x + dx * grow, e.y + dy * grow, a);
  // Both cuts burn inward to the third guard, when the cross detonates.
  const left = e.life - dt;
  if (left > 0 && left < 0.26) {
    const k = left / 0.26;
    for (const s of [-1, 1]) rvGlowLine(q, e.x + dx * k * s, e.y + dy * k * s,
      e.x + dx * Math.min(1, k + 0.25) * s, e.y + dy * Math.min(1, k + 0.25) * s, 1, '#ffffff', RV_EL[4]);
  }
  if (hash2(tq >> 1, e.ang, 50) < 0.6) {
    const s0 = hash2(tq, e.ang, 51) - 0.5;
    trBoltDraw(q, e.x + dx * s0 * 2, e.y + dy * s0 * 2, e.x + dx * s0 * 2 + (hash2(tq, 2, 52) - 0.5) * 14, e.y + dy * s0 * 2 + (hash2(tq, 3, 53) - 0.5) * 14, 950 + tq, 2, 1, { thin: true, forks: 0.2, pal: RV_EL });
  }
};
// (v0.57.4) Half Moon: a ring of light swung level round him, opening out and thinning (an ellipse seen from the side)
FX_KINDS.rvRing = function (q, e, u, dt, t) {
  const r = 10 + 34 * easeOut(Math.min(1, dt / 0.22)), a = 1 - smooth(u), ry = r * 0.28, n = Math.ceil(r * 4);
  if (a <= 0.03) return;
  rvFinOrbit(q, e.x, e.y - 12 * u, r + 7, 0.32, u * 2.2, 5, a);
  for (let i = 0; i < n; i++) {
    const th = i / n * TAU, x = Math.round(e.x + Math.cos(th) * r), y = Math.round(e.y + Math.sin(th) * ry), front = Math.sin(th) > 0;
    q.globalAlpha = a * (front ? 1 : 0.5); q.fillStyle = front ? RV_EL[4] : RV_EL[3]; q.fillRect(x, y, 1, 1);
    q.globalAlpha = a * 0.4; q.fillStyle = RV_EL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1);
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- (v0.89.1, plan 43, sheet C10) the user's lightning sheet
// His effects redrawn in the sheet's four steps. Gather: the blade itself (rvBlade above) wears a gold glow that grows with
// the charge. Travel: rvArc, a cut's arc in gold with lightning laced along it, a dark-amber smear behind it and a white
// flare at its head. Impact: rvX, a cross of two beams flashing white, a star of rays round it and bolts thrown off its
// ends. After: rvScar, the cross burned into the floor as cracks that cool from white to gold to brown, a spark still
// jumping off them now and then.
const RV_HOT = ['#ffffff', '#fff6d0', '#ffd860', '#e8a020', '#8a5410', '#3a2208'];
// A hot bevel and a dark underside keep each chip legible against the sky.
function rvShard(q, x, y, angle, length, alpha) {
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let i = 0; i <= length; i++) {
    const px = x - i * c, py = y - i * s, f = i / length;
    if (f > 0.12 && f < 0.72) {
      rvPx(q, px - s, py + c, RV_HOT[4], alpha);
      rvPx(q, px + s, py - c, RV_HOT[2], alpha);
    }
    rvPx(q, px, py, RV_HOT[f < 0.45 ? 0 : f < 0.75 ? 2 : 3], alpha);
  }
}
function rvPx(q, x, y, c, a = 1) { const A = Math.round(clamp(a, 0, 1) * 4) / 4; if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
// a soft warm glow in stepped rings, added onto what's under it
function rvBloom(q, x, y, r, a, ry = 1) {
  q.save(); q.globalCompositeOperation = 'lighter';
  for (const [k, al, c] of [[1, 0.16, RV_HOT[3]], [0.66, 0.26, RV_HOT[2]], [0.33, 0.42, RV_HOT[1]]]) {
    const R = Math.max(1, Math.round(r * k)), A = Math.round(clamp(al * a, 0, 1) * 8) / 8; if (A <= 0) continue;
    q.globalAlpha = A; q.fillStyle = c;
    const Ry = Math.max(1, Math.round(R * ry));
    for (let j = -Ry; j <= Ry; j++) { const w = Math.round(R * Math.sqrt(Math.max(0, 1 - (j / (Ry + 0.5)) ** 2))); q.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); }
  }
  q.restore();
}
// a cut's arc (the sheet's second row): Fx.slash's crescent in his gold, a wider dark-amber smear behind it, lightning laced
// along the part that's been swept, and a white flare riding its head. Same fields as Fx.slash.
FX_KINDS.rvArc = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), ry = e.ry || 0.92;
  drawSlash(q, Object.assign({}, e, { r: e.r + 3, w: e.w + 4, tones: [RV_HOT[3], RV_HOT[4], RV_HOT[5]] }), clamp(u * 1.1 + 0.06, 0, 0.99));
  drawSlash(q, e, u);
  const span = e.a1 - e.a0, head = easeOut(clamp(u / 0.3, 0, 1)), tail = smooth(clamp((u - 0.22) / 0.78, 0, 1));
  if (head <= tail) return;
  // Two narrow crescents separate from the cutting edge. Each breaks
  // into tapered segments so the blade and the fighter remain visible.
  const heat = 1 - smooth((u - 0.38) / 0.58);
  for (const band of [0, 1]) {
    const radius = e.r + 5 + band * 5 + u * (8 + band * 10);
    const steps = Math.ceil(Math.abs(span) * D2R * radius * (head - tail) * 1.4);
    for (let j = 0; j < steps; j++) {
      const p = j / steps, f = (p * (band ? 5 : 3) + band * 0.4) % 1;
      if (f > (band ? 0.54 : 0.85)) continue;
      const a = (e.a0 + span * lerp(tail, head, p)) * D2R;
      const dx = Math.cos(a) * e.dir, dy = -Math.sin(a) * ry;
      const r = radius - f * 4;
      rvPx(q, e.x + dx * (r + 1), e.y + dy * (r + 1), RV_HOT[4], heat);
      rvPx(q, e.x + dx * r, e.y + dy * r, RV_HOT[band ? 2 : 0], heat);
      if (!band && f > 0.27) rvPx(q, e.x + dx * (r - 1), e.y + dy * (r - 1), RV_HOT[2], heat);
    }
  }
  for (let i = 0; i < 10; i++) {
    const p = (i + hash2(i, e.seed, 82)) / 10;
    const age = (u - 0.3 * (1 - Math.cbrt(1 - p))) / 0.68;
    if (age <= 0 || age >= 1) continue;
    const a = (e.a0 + span * p) * D2R, c = Math.cos(a), s = Math.sin(a);
    const dx = -s * e.dir * Math.sign(span), dy = -c * ry * Math.sign(span);
    const travel = easeOut(age) * (12 + 22 * hash2(i, e.seed, 83));
    rvShard(q, e.x + c * e.dir * (e.r + 4) + dx * travel, e.y - s * ry * (e.r + 4) + dy * travel + 9 * age * age,
      Math.atan2(dy, dx), 3 + 8 * (1 - age), 1 - age * age);
  }
  const P = s => { const A = (e.a0 + span * s) * D2R, rr = e.r - e.w * 0.35; return [e.x + Math.cos(A) * rr * e.dir, e.y - Math.sin(A) * rr * ry]; };
  const lv = u < 0.35 ? 3 : u < 0.7 ? 2 : 1;
  for (let i = 0; i < 3; i++) {
    if (hash2(i, tq >> 1, 1101 + (e.seed || 0)) > 0.8) continue;
    const s0 = lerp(tail, head, hash2(i, tq, 1102)), s1 = clamp(s0 + 0.12 + 0.12 * hash2(i, tq, 1105), tail, head), A = P(s0), B = P(s1), off = (hash2(i, tq, 1103) - 0.5) * 10;
    trBoltDraw(q, A[0], A[1], B[0] + off * 0.3, B[1] + off, 1110 + i * 7 + tq + (e.seed || 0), lv, 1, { thin: true, forks: 0.4, pal: RV_EL });
  }
  if (u < 0.5) {
    const H = P(head), r = Math.round(4 * (1 - u * 2)) + 1;
    for (let d = -r; d <= r; d++) { const a = 1 - Math.abs(d) / (r + 1); rvPx(q, H[0] + d, H[1], '#ffffff', a); rvPx(q, H[0], H[1] + d, '#ffffff', a); }
    rvBloom(q, H[0], H[1], 6 + r * 2, 1 - u * 2);
  }
};
// (his cuts thrown through Fx.slash before: the same fields, his own arc)
function rvSlash(o) { return Fx.kind('rvArc', Object.assign({ life: 0.3, ry: 0.92, dir: 1, tones: ['#ffffff', '#fff2c0', '#e8b848'] }, o)); }
// the strike (the sheet's third row): e: x, y, s (size: 1 = a man's height), ang (the beams' tilt, degrees), floorY
FX_KINDS.rvX = function (q, e, u, dt, t) {
  const s = e.s || 1, L = (14 + 24 * easeOut(Math.min(1, dt / 0.09))) * s, k = 1 - smooth(clamp((dt - 0.06) / Math.max(0.05, e.life - 0.06), 0, 1));
  if (k <= 0.02) return;
  if (e.wheel) {
    const r = 18 + 48 * easeOut(u / 0.6), phase = 1.8 * easeOut(u);
    rvFinOrbit(q, e.x, e.y, r, 0.86, phase, 8, k);
    for (let i = 0; i < 8; i++) {
      const a = phase + i * TAU / 8;
      rvFinBlade(q, e.x + r * Math.cos(a), e.y + 0.86 * r * Math.sin(a), a + 0.86, 29 * k, 3, k);
    }
  }
  // The four ends of a heavy cross splinter past the beams.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const angle = ((e.ang ?? 38) + i * 12) * D2R;
      const dx = sx * Math.cos(angle), dy = sy * Math.sin(angle);
      const r = L + s * (i ? 14 : 28) * easeOut(u / 0.65);
      rvShard(q, e.x + dx * r, e.y + dy * r, Math.atan2(dy, dx), (i ? 9 : 16) * s * k, k);
    }
  }
  // the flash: a white-gold bloom in the first frames
  if (dt < 0.12) rvBloom(q, e.x, e.y, (18 * (1 - dt / 0.12) + 6) * s, 0.9 * (1 - dt / 0.12));
  // the star of rays round it, long and short, thrown out and pulled back as it cools
  for (let i = 0; i < 16; i++) {
    const A = (i / 16) * TAU + (hash2(i, e.seed, 1121) - 0.5) * 0.25, l0 = (6 + 4 * hash2(i, e.seed, 1122)) * s, l1 = l0 + (i % 2 ? 9 : 20 + 8 * hash2(i, e.seed, 1126)) * s * easeOut(Math.min(1, dt / 0.1)) * (0.5 + 0.5 * k);
    rvGlowLine(q, e.x + Math.cos(A) * l0, e.y + Math.sin(A) * l0 * 0.8, e.x + Math.cos(A) * l1, e.y + Math.sin(A) * l1 * 0.8, k * (i % 2 ? 0.4 : 0.7), RV_HOT[1], RV_HOT[3]);
  }
  // the two beams, crossed: thick and white at first, thinning to gold lines
  const a0 = (e.ang == null ? 38 : e.ang) * D2R, th = Math.max(0, Math.round(2.2 * k * s));
  for (const A of [a0, Math.PI - a0]) {
    const dx = Math.cos(A) * L, dy = Math.sin(A) * L;
    for (let j = -th - 1; j <= th + 1; j++) {
      const nx = -Math.sin(A) * j, ny = Math.cos(A) * j, edge = Math.abs(j) > th, hot = Math.abs(j) <= th * 0.5 && dt < 0.22;
      const z = 1 - 0.62 * Math.abs(j) / (th + 1);          // (each beam comes to a point)
      rvGlowLine(q, e.x - dx * z + nx, e.y - dy * z + ny, e.x + dx * z + nx, e.y + dy * z + ny, k * (edge ? 0.45 : 1), edge ? RV_HOT[2] : hot ? '#ffffff' : RV_HOT[1], RV_HOT[3]);
    }
  }
  // bolts off the beams' four ends, restriking
  const lv = trLvl(dt, 0.8), re = Math.floor(dt * 24) >= 3 ? 1 : 0;
  for (let i = 0; i < 4; i++) {
    const A = (i < 2 ? a0 : Math.PI - a0) + (i % 2 ? Math.PI : 0), ex = e.x + Math.cos(A) * L, ey = e.y + Math.sin(A) * L;
    trBoltDraw(q, ex, ey, ex + Math.cos(A) * 14 * s + (hash2(i, re, 1123) - 0.5) * 12, ey + Math.sin(A) * 14 * s + (hash2(i, re, 1124) - 0.5) * 12, 1130 + i * 5 + re + (e.seed || 0), lv, 1, { thin: true, forks: 0.4, pal: RV_EL, floorY: e.floorY });
  }
};
// after (the sheet's last row): e: x, y (the floor), w (half its width), seed. Cracks crossing on the floor, hottest where
// they cross, cooling white to gold to brown, breaking up as they go out
FX_FLOOR.add('rvScar');
FX_KINDS.rvScar = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), heat = 1 - u, grow = easeOut(Math.min(1, dt / 0.08)), w = e.w * grow;
  rvBloom(q, e.x, e.y, w * 0.9, 0.9 * heat * heat, 0.25);
  for (const sg of [1, -1]) {
    const L = trPath(e.x - w, e.y - sg * w * 0.3, e.x + w, e.y + sg * w * 0.3, 1140 + (e.seed || 0) * 3 + sg, 0.9).map(([x, y]) => [x, e.y + (y - e.y) * 0.5]);
    for (let i = 0; i < L.length - 1; i++) {
      if (u > 0.6 && hash2(i, sg + 5, 1148 + (e.seed || 0)) < (u - 0.6) * 2.6) continue;
      const a = L[i], b = L[i + 1], mid = 1 - Math.abs(i / Math.max(1, L.length - 2) - 0.5) * 2, h = heat * (0.5 + 0.5 * mid);
      const c = h > 0.78 ? '#ffffff' : h > 0.55 ? RV_HOT[1] : h > 0.36 ? RV_HOT[2] : h > 0.2 ? RV_HOT[3] : RV_HOT[4];
      trSeg(q, a, b, c, h > 0.45 ? RV_HOT[3] : null);
      if (hash2(i, sg, 1141 + (e.seed || 0)) < 0.4) {
        const f = [b[0] + (hash2(i, 2, 1142) - 0.5) * 12, b[1] + (hash2(i, 3, 1143) - 0.5) * 5];
        trSeg(q, b, f, h > 0.5 ? RV_HOT[2] : RV_HOT[4], null);
      }
    }
  }
  if (heat > 0.25 && hash2(tq >> 1, e.seed || 0, 1144) < 0.45) {
    const sx = e.x + (hash2(tq, e.seed || 0, 1145) - 0.5) * w * 1.6;
    trBoltDraw(q, sx, e.y, sx + (hash2(tq, 1, 1146) - 0.5) * 8, e.y - 6 - 9 * hash2(tq, 2, 1147), 1150 + tq, heat > 0.6 ? 2 : 1, 1, { thin: true, forks: 0.2, pal: RV_EL });
  }
  q.globalAlpha = 1;
};
// struck: a few gold sparks off his coat; struck in one of his poses, the word OPENING! (once a move)
ART.rivalGC.hitFx = function (v, t, dir, k, c) {
  Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.6, n: Math.round(3 + 3 * k), speed: 90, t0: t, tones: RV_TONES.slice(1) });
  const F = View.F, a = F && F.act;
  if (a && v.u.stance && typeof RV_POSES !== 'undefined' && RV_POSES.includes(v.u.stance) && v.rvOpenA !== a) {
    v.rvOpenA = a;
    View.num(v.u, null, 0, 'OPENING!', 'weak', t + 0.04);
  }
};
// an out-of-time cut parried (view.js heroLands, plan 18 rival): the blade snapped up across him, a ringing clang,
// sparks thrown back at the hero, the hero knocked back a step
ART.rivalGC.parryFx = function (V, e) {
  const a = e.act, v = V.of(a.target), hv = V.of(a.actor), dir = V.dirOf(a.actor), c = V.contactAt(a);
  v.hit = { t0: e.t, amp: 1.5, dir, fl: 1, parry: true, hold: 0.08 };
  V.warp = { act: a, at: e.blow.L, t0: e.t, hold: 0.06, catch: 0.1 };
  V.num(a.target, null, 0, 'PARRIED', 'word', e.t + 0.02);
  Sfx.play('rvParry'); Sfx.play('hitMiss', 0.02);
  Fx.star({ x: c.x + dir * 2, y: c.y - 6, t0: e.t, size: 6, life: 0.12 });
  Fx.sparks({ x: c.x, y: c.y - 6, dx: -dir, dy: -0.7, n: 12, speed: 150, t0: e.t, tones: RV_TONES });
  Fx.kind('trBolt', { bolts: [[c.x, c.y - 6, c.x - dir * 16, c.y - 14], [c.x, c.y - 6, c.x - dir * 12, c.y + 2]], seed: 90, sp: 1.2, pal: RV_EL, thin: true, max: 2, t0: e.t, life: 0.3 });          // (v0.57.3)
  V.lights.push({ x: c.x, y: c.y - 6, r: 40, col: [255, 236, 180], a: 0.35, t0: e.t, life: 0.14 });
  V.shake = { t0: e.t, amp: 1.5, dir: -dir, len: 0.16 };
  hv.kick = { t0: e.t + 0.06, amp: 3, dir: -dir };
  if (V.readout && a.move.kind !== 'cast') { V.readout.push({ i: e.blow.i, d: e.d, grade: e.grade, what: 'cut' }); if (V.readout.length > 3) V.readout.shift(); }
};

// ---------------------------------------------------------------- effects timed to his moves
// (v0.57.4) Starfall Waltz takes the camera (view.js camera: art.cineCam) and darkens the stage (art.cineDark): in on him
// as he lights the blade, up with it as the sky strikes it, in on the hero for the flashes from every side, up over
// them as he hangs high, in on the strike, then back out.
const RV_ULT_CAM = [[0, null], [0.35, 'R'], [1.4, 'R'], [1.8, 'Rup'], [2.3, 'Rup'], [2.6, 'H'], [4.5, 'H'], [4.9, 'Hhi'], [5.55, 'Hhi'], [5.66, 'Hp'], [6.4, 'Hp'], [7.0, null]];
ART.rivalGC.cineCam = function (V, a, t, c) {
  if (a.id !== 'rvUlt' || Settings.motion === 'reduced') return null;
  const q = t - a.t0;
  if (q < 0 || q > 7.0) return null;
  const av = V.of(a.actor), tx = a.target.x, ty = a.target.y;
  const P = { R: { x: av.x - 10, y: a.actor.y - 36, z: 2.0 }, Rup: { x: av.x - 10, y: a.actor.y - 58, z: 1.6 }, H: { x: tx + 22, y: ty - 34, z: 1.8 },
    Hhi: { x: tx + 30, y: ty - 72, z: 1.3 }, Hp: { x: tx + 10, y: ty - 30, z: 2.0 } }, at = k => (k ? P[k] : c);
  let i = 0;
  while (i < RV_ULT_CAM.length - 2 && q >= RV_ULT_CAM[i + 1][0]) i++;
  const [q0, k0] = RV_ULT_CAM[i], [q1, k1] = RV_ULT_CAM[i + 1], A = at(k0), B = at(k1), k = smooth(clamp((q - q0) / Math.max(0.01, q1 - q0), 0, 1));
  return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) };
};
ART.rivalGC.cineDark = function (V, a, t) {
  if (a.id !== 'rvUlt') return 0;
  const q = t - a.t0;
  return 0.5 * smooth(clamp((q - 1.3) / 0.4, 0, 1)) * (1 - smooth(clamp((q - 6.2) / 0.6, 0, 1)));
};

ART.rivalGC.actFx = function (V, a, t, due, dir) {
  const m = a.move, av = V.of(a.actor), tv = V.of(a.target), strike = V.strikeAt(a), y = a.actor.y, t0 = a.t0;
  // he calls the move's name out loud, over his head (Golden Wheel: a word first)
  if (m.call) {
    if (m.say) {
      if (due('say', t0 + 0.1)) View.num(a.actor, null, 0, m.say, 'word', t0 + 0.1);
      if (due('call', t0 + 1.0)) { if (!m.banner) View.num(a.actor, null, 0, m.call, 'taken', t0 + 1.0, { by: a.actor }); Sfx.play('rvCall', t0 + 1.0 - t); }          // (v0.57.4: a set piece's name is its banner; not twice)
    } else if (due('call', t0 + 0.06)) { View.num(a.actor, null, 0, m.call, 'taken', t0 + 0.06, { by: a.actor }); Sfx.play('rvCall', t0 + 0.06 - t); }
  }
  // the skim in: a push off in gold dust
  const lead = m.lead || [], dash = lead.find(k => k[1] === 'dash');
  if (dash && due('go', t0 + dash[0] - dash[2])) { const at = t0 + dash[0] - dash[2]; Sfx.play('rvDash', at - t); Fx.dust({ x: a.actor.x + dir * 4, y, dir: -dir, n: 6, t0: at }); }
  if (dash && due('brake', t0 + dash[0])) Fx.dust({ x: strike.x + dir * 8, y, dir: -dir, n: 4, t0: t0 + dash[0] });
  // (v0.57.3) a flash step (blink in, or a blink home at the end): gone in a streak of light, a crack of static
  const blink = lead.find(k => k[1] === 'blink');
  if (blink && due('bl', t0 + blink[0] - blink[2])) {
    const at = t0 + blink[0] - blink[2];
    Sfx.play('rvBlink', at - t); Fx.kind('rvStreak', { x0: a.actor.x, x1: strike.x, y: y - 20, t0: at, life: 0.26 });
    Fx.dust({ x: a.actor.x + dir * 4, y, dir: -dir, n: 5, t0: at });
    V.lights.push({ x: strike.x, y: y - 20, r: 40, col: [255, 236, 180], a: 0.3, t0: at + 0.06, life: 0.14 });
  }
  const homeK = m.blinkHome && (m.tail || []).find(k => k[1] === 'home');
  if (homeK && a.done && due('blh', a.lastL + homeK[0] - homeK[2])) {
    const at = a.lastL + homeK[0] - homeK[2];
    Sfx.play('rvBlink', at - t); Fx.kind('rvStreak', { x0: strike.x, x1: a.actor.x, y: y - 20, t0: at, life: 0.26 });
  }
  // the fire climbing the blade as he charges (Sunfall, Golden Wheel): a light growing on it, a roar
  if (a.id === 'rvSun' || a.id === 'rvWheel' || a.id === 'rvUlt') {
    const c0 = a.id === 'rvSun' ? 0.1 : 0.5, c1 = a.id === 'rvSun' ? 1.6 : a.id === 'rvUlt' ? 2.2 : 1.8;
    if (due('ign', t0 + c0)) { Sfx.play('rvIgnite', t0 + c0 - t); V.lights.push({ follow: av, r: 46, col: [255, 226, 150], a: 0.32, t0: t0 + c0, life: c1 - c0, grow: true }); }
    if (due('mote', t0 + c0 + 0.3)) Fx.kind('motes', { x: a.actor.x, y: y - 30, w: 14, n: 10, tones: RV_TONES, t0: t0 + c0 + 0.3, life: c1 - c0 });
  }
  // (v0.57.4) Starfall Waltz: a bolt out of the sky onto his raised blade; then gone straight up in a streak of light
  if (a.id === 'rvUlt') {
    if (due('sky', t0 + 1.62)) {
      const at = t0 + 1.62, bx = a.actor.x - dir * 2;
      Fx.kind('trBolt', { bolts: [[bx + 12, y - 280, bx, y - 68], [bx - 20, y - 260, bx - 2, y - 66]], seed: 160, sp: 0.6, pal: RV_EL, forks: 0.5, t0: at, life: 0.7 });
      Sfx.play('rvThunder', at - t);
      Fx.sparks({ x: bx, y: y - 66, dx: 0, dy: -0.5, n: 16, speed: 150, t0: at, tones: RV_TONES });
      V.lights.push({ x: bx, y: y - 60, r: 110, col: [255, 240, 200], a: 0.55, t0: at, life: 0.3 });
      V.shake = { t0: at, amp: 4, down: true, len: 0.3 };
    }
    if (due('gone', t0 + 2.24)) { const at = t0 + 2.24; Sfx.play('rvBlink', at - t); Fx.kind('rvStreak', { x0: a.actor.x, x1: a.actor.x, y0: y - 10, y1: y - 220, t0: at, life: 0.3 }); Fx.dust({ x: a.actor.x, y, dir: -1, n: 6, t0: at }); Fx.dust({ x: a.actor.x, y, dir: 1, n: 6, t0: at }); }
  }
  // the leaps: off the floor, and down onto it
  const jump = lead.find(k => k[1] === 'sunJump' || k[1] === 'lkUp');
  if (jump && due('jump', t0 + jump[0] - jump[2])) { const at = t0 + jump[0] - jump[2]; Sfx.play('rvJump', at - t); Fx.dust({ x: a.actor.x, y, dir: -dir, n: 6, t0: at }); Fx.dust({ x: a.actor.x, y, dir, n: 4, t0: at }); }
  a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const d = b.def, behindX = 2 * a.target.x - strike.x;
    // (v0.57.4) Lightning Cross: each pass a flash step through them in a streak of light, a cut of light left on them;
    // the last, with his back to them, sets the cross off
    if (d.pass && due('ps' + i, b.L - 0.05)) {
      const at = b.L, from = d.pass === 1 ? a.actor.x : behindX, to = d.pass === 1 ? behindX : strike.x;
      Fx.kind('rvStreak', { x0: from, x1: to, y: y - 20, t0: at, life: 0.24 });
      Fx.dust({ x: from, y, dir: d.pass === 1 ? -dir : dir, n: 5, t0: at - 0.05 });
    }
    if (d.mark && due('mk' + i, b.L)) {
      const c = V.contactAt(a), last = a.blows.findIndex(q => q.def.detonate), endT = last >= 0 ? a.blows[last].L : b.L + 0.8;
      Fx.kind('rvMark', { x: a.target.x, y: c.y, ang: d.mark, len: 30, t0: b.L, life: Math.max(0.2, endT - b.L) });
      Fx.sparks({ x: a.target.x, y: c.y, dx: -dir, dy: -0.4, n: 6, speed: 110, t0: b.L, tones: RV_TONES });
    }
    if (d.detonate && due('dt' + i, b.L)) {
      const c = V.contactAt(a), x = a.target.x;
      Sfx.play('rvThunder', b.L - t);
      Fx.kind('trBolt', { bolts: [[x, c.y, x - 30, c.y - 24], [x, c.y, x + 28, c.y - 26], [x, c.y, x - 26, c.y + 18], [x, c.y, x + 30, c.y + 16], [x, c.y, x + 4, a.target.y + 1]], seed: 110, sp: 0.8, pal: RV_EL, floorY: a.target.y + 2, forks: 0.5, t0: b.L, life: 0.5 });
      // (v0.89.1, plan 43, sheet C10) the cross goes off as the sheet's X: two beams flashing white, rays, bolts off their
      // ends; and it's left burned into the floor under them
      Fx.kind('rvX', { x, y: c.y, s: 1.2, ang: 32, floorY: a.target.y + 2, t0: b.L, life: 0.5, seed: 5 });
      Fx.kind('rvScar', { x, y: a.target.y + 1, w: 26, t0: b.L, life: 1.6, seed: 5 });
      Fx.sparks({ x, y: c.y, dx: 0, dy: -0.6, n: 20, speed: 170, t0: b.L, tones: RV_TONES });
      V.lights.push({ x, y: c.y, r: 84, col: [255, 236, 180], a: 0.5, t0: b.L, life: 0.26 });
      V.shake = { t0: b.L, amp: 4, len: 0.28 };
    }
    // (v0.57.4) his slashes' own takes: the flip's wheel of light, the moonsault's arc, the plunge's lightning out of
    // the floor, the knee slide's spray of dust
    const SM = ['#ffffff', '#fff2c0', '#e8b848'];
    // (v0.89.1, plan 43, sheet C10 row 2) his arcs are the sheet's: gold, lightning laced along them, a white head (rvArc)
    if (d.wheel && due('wl' + i, b.L - 0.3)) { const wx = d.appear === 'behind' ? behindX : strike.x; rvSlash({ x: wx, y: y - (d.appear ? 70 : 62), dir, t0: b.L - 0.32, a0: 40, a1: -320, r: 34, w: 7, life: 0.4, tones: SM }); }          // (round his middle at the top of the flip, out at the blade's point)
    if (d.moon && due('mn' + i, b.L - 0.05)) rvSlash({ x: strike.x + dir * 22, y: y - 28, dir, t0: b.L - 0.05, a0: -40, a1: 112, r: 40, w: 8, life: 0.34, tones: SM })          // (v0.57.5: the rising cut only, about his shoulder at the hit: a whole ring left over the spot looked off centre once he flipped away);
    if (d.plunge && due('pg' + i, b.L)) {
      Fx.kind('rvBurst', { x: a.target.x + dir * 6, y: a.target.y + 1, t0: b.L, life: 0.7, seed: 3 });
      Fx.kind('rvX', { x: a.target.x + dir * 6, y: a.target.y - 6, s: 0.7, ang: 62, floorY: a.target.y + 2, t0: b.L, life: 0.36, seed: 3 });          // (v0.89.1, plan 43)
      Fx.kind('rvScar', { x: a.target.x + dir * 6, y: a.target.y + 1, w: 18, t0: b.L, life: 1.2, seed: 3 });
      Sfx.play('rvShock', b.L - t); V.lights.push({ x: a.target.x, y: a.target.y - 10, r: 60, col: [255, 236, 180], a: 0.4, t0: b.L, life: 0.2 });
    }
    if (d.slide && due('sl' + i, b.L - 0.05)) { const sx = d.appear === 'behind' ? behindX : strike.x; for (let n = 0; n < 3; n++) Fx.dust({ x: sx - dir * (d.appear === 'behind' ? -1 : 1) * n * 6, y, dir: d.appear === 'behind' ? dir : -dir, n: 4, t0: b.L - 0.05 + n * 0.04 }); Sfx.play('rvDash', b.L - 0.05 - t); }
    // Half Moon's spin: the ring of light swung round him
    if (d.ringCut && due('rg' + i, b.L - 0.02)) { const c = V.contactAt(a); Fx.kind('rvRing', { x: strike.x + dir * 21, y: c.y - 4, t0: b.L - 0.02, life: 0.36 }); Sfx.play('rvWaveFly', b.L - 0.06 - t); }
    // Spark Snap: the snap, and the bolt out of the sky onto them
    if (d.skyBolt && due('sb' + i, b.L)) {
      const x = a.target.x, ty = a.target.y;
      Sfx.play('rvSnap', b.L - 0.03 - t); Sfx.play('rvShock', b.L - t);
      Fx.kind('trBolt', { bolts: [[x + 14, ty - 220, x, ty - 30], [x + 6, ty - 160, x - 4, ty + 1]], seed: 120, sp: 0.8, pal: RV_EL, floorY: ty + 2, t0: b.L, life: 0.45 });
      Fx.star({ x: a.actor.x + dir * 10, y: y - 32, t0: b.L - 0.03, size: 4, life: 0.1 });
      Fx.ring({ x, y: ty, t0: b.L, r0: 3, r1: 26, life: 0.3, tones: RV_TONES.slice(0, 3) });
      Fx.kind('rvScar', { x, y: ty + 1, w: 16, t0: b.L, life: 1.1, seed: 4 });          // (v0.89.1, plan 43: where it struck, burned in)
      V.lights.push({ x, y: ty - 40, r: 70, col: [255, 236, 180], a: 0.42, t0: b.L, life: 0.2 });
      V.shake = { t0: b.L, amp: 3, down: true, len: 0.2 };
    }
    // Starfall Waltz: each time he flashes back in, a crack of light where he appears
    if (d.appear) {
      const k0 = d.keys[0], at = b.L + k0[0] - k0[2];
      if (due('ap' + i, at)) {
        const ax = d.appear === 'behind' ? behindX : strike.x, ay = d.appear === 'above' ? y - 58 : y - 22;
        Sfx.play('rvBlink', at - t);
        Fx.star({ x: ax, y: ay, t0: at, size: 7, life: 0.1 });
        Fx.kind('trBolt', { bolts: [[ax, ay - 10, ax + (i % 2 ? 8 : -8), ay + 12]], seed: 130 + i, sp: 1.2, pal: RV_EL, thin: true, max: 2, t0: at, life: 0.25 });
        V.lights.push({ x: ax, y: ay, r: 44, col: [255, 236, 180], a: 0.32, t0: at, life: 0.12 });
      }
    }
    if (d.finale) {
      // up over them: the sky's lightning gathering on the blade (bolts down to it, again and again), a rising hum
      const up = b.L - 0.8;
      if (due('fu' + i, up)) { Sfx.play('rvIgnite', up - t); V.lights.push({ follow: av, r: 70, col: [255, 236, 180], a: 0.35, t0: up, life: 0.8, grow: true }); }
      for (let n = 0; n < 4; n++) {
        const at = up + 0.18 + n * 0.14;
        if (due('fb' + i + n, at)) { const bx = strike.x + (n % 2 ? 6 : -10); Fx.kind('trBolt', { bolts: [[bx + (n - 1.5) * 16, y - 260, bx, y - 110]], seed: 140 + n, sp: 1, pal: RV_EL, t0: at, life: 0.3 }); Sfx.play('rvZap', at - t); }
      }
      // and down through them in a column of it
      if (due('fd' + i, b.L)) {
        const x = a.target.x, ty = a.target.y;
        Sfx.play('rvThunder', b.L - t); Sfx.play('rvBoom', b.L + 0.02 - t);
        Fx.kind('trBolt', { bolts: [[x - 8, ty - 260, x - 2, ty], [x + 10, ty - 240, x + 4, ty], [x, ty - 250, x, ty]], seed: 150, sp: 0.6, pal: RV_EL, floorY: ty + 2, forks: 0.5, t0: b.L, life: 0.7 });
        Fx.kind('rvPillar', { x, y: ty + 1, w: 16, t0: b.L, life: 1.1, seed: 9 });
        Fx.kind('rvBurst', { x, y: ty + 1, t0: b.L, life: 0.9, seed: 9 });
        Fx.kind('rvX', { x, y: ty - 26, s: 1.6, ang: 30, floorY: ty + 2, t0: b.L, life: 0.6, seed: 9 });          // (v0.89.1, plan 43)
        Fx.kind('rvScar', { x, y: ty + 1, w: 40, t0: b.L, life: 2.0, seed: 9 });
        Fx.ring({ x, y: ty, t0: b.L, r0: 6, r1: 70, life: 0.5, tones: RV_TONES.slice(0, 3) });
        Fx.sparks({ x, y: ty - 10, dx: 0, dy: -1, n: 30, speed: 200, t0: b.L, tones: RV_TONES });
        Fx.dust({ x: x - 10, y: ty, dir: -1, n: 8, t0: b.L }); Fx.dust({ x: x + 10, y: ty, dir: 1, n: 8, t0: b.L });
        V.lights.push({ x, y: ty - 30, r: 130, col: [255, 240, 200], a: 0.6, t0: b.L, life: 0.4 });
        V.shake = { t0: b.L, amp: 7, down: true, len: 0.45 };
      }
    }
    // Half Moon's fake: a stamp and a jolt where Sunflash would cut
    if (d.feint && due('fk' + i, t0 + d.feint)) {
      const at = t0 + d.feint;          // (v0.57.4: the fake of Lightning Cross's flash step: a flash of light on him, and no step)
      Sfx.play('rvStamp', at - t); Sfx.play('rvBlink', at - t); Fx.dust({ x: a.actor.x, y, dir: -dir, n: 4, t0: at });
      Fx.star({ x: a.actor.x, y: y - 22, t0: at, size: 7, life: 0.1 }); V.lights.push({ x: a.actor.x, y: y - 22, r: 44, col: [255, 236, 180], a: 0.3, t0: at, life: 0.12 });
    }
    // a cut landing as he comes down out of the air: dust both ways
    if (d.keys.some(k => k[0] < 0 && RV_POSES_ALL[k[1]] && RV_POSES_ALL[k[1]].air > 10) && due('ld' + i, b.L)) {
      Fx.dust({ x: strike.x, y, dir, n: 5, t0: b.L }); Fx.dust({ x: strike.x, y, dir: -dir, n: 5, t0: b.L }); Sfx.play('rvLand', b.L - t);
      // (v0.57.3) and lightning thrown out along the floor from where he comes down
      if (!d.burst) { Fx.kind('trBolt', { bolts: [[strike.x + dir * 14, y, strike.x - dir * 18, y + 2], [strike.x + dir * 14, y, strike.x + dir * 44, y - 1]], seed: 40 + i, sp: 0.9, pal: RV_EL, floorY: y + 3, forks: 0.45, t0: b.L, life: 0.4 }); Sfx.play('rvZap', b.L - t); }
    }
    // (v0.57.3) Heartstopper: the flick off their brow snaps a spark; the thrust lets the light go through them and out
    // behind, and it strikes again
    if (d.zap && due('zp' + i, b.L)) {
      const c = V.contactAt(a), hy = a.target.y - 31;
      Fx.star({ x: c.x, y: hy, t0: b.L, size: 5, life: 0.12 });
      Fx.kind('trBolt', { bolts: [[c.x - dir * 2, hy, c.x + dir * 10, hy - 8], [c.x - dir * 2, hy, c.x + dir * 8, hy + 5]], seed: 60 + i, sp: 1.2, pal: RV_EL, thin: true, max: 2, t0: b.L, life: 0.3 });
      Fx.sparks({ x: c.x, y: hy, dx: dir, dy: -0.4, n: 5, speed: 90, t0: b.L, tones: RV_TONES });
    }
    if (d.jolt && due('sk' + i, b.L)) {
      const c = V.contactAt(a), ty = a.target.y, two = d.jolt === 2;
      Fx.kind('trBolt', { bolts: [[c.x - dir * 6, c.y, c.x + dir * (two ? 76 : 60), c.y + 4], [c.x, c.y, c.x + dir * 46, c.y - 20], [c.x, c.y, c.x + dir * 30, ty + 1]].concat(two ? [[c.x, c.y, c.x + dir * 54, c.y + 14]] : []),
        seed: 70 + i * 3, sp: two ? 0.7 : 0.85, pal: RV_EL, floorY: ty + 2, forks: 0.5, t0: b.L, life: 0.5 });
      // (v0.89.1, plan 43, sheet C10 row 3) the light let go through them: the sheet's X on them, bigger the second time
      Fx.kind('rvX', { x: c.x, y: c.y, s: two ? 1.0 : 0.65, ang: two ? 28 : 50, floorY: ty + 2, t0: b.L, life: two ? 0.46 : 0.3, seed: 7 + i });
      if (two) Fx.kind('rvScar', { x: c.x, y: ty + 1, w: 20, t0: b.L, life: 1.3, seed: 7 });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: two ? 18 : 10, speed: 160, t0: b.L, tones: RV_TONES });
      V.lights.push({ x: c.x, y: c.y, r: two ? 80 : 56, col: [255, 236, 180], a: two ? 0.5 : 0.36, t0: b.L, life: 0.24 });
      V.shake = { t0: b.L, amp: two ? 4 : 2.5, dir, len: 0.24 };
      Sfx.play(two ? 'rvThunder' : 'rvShock', b.L - t);
    }
    // (v0.57.2) his sword energy: the crescent loosed off the blade, and its strike as it arrives
    if (d.wave) {
      const ts = b.L - d.wave.fly, big = !!d.wave.big;
      if (due('wv' + i, ts)) {
        const c = V.contactAt(a), x0 = a.actor.x + dir * 12, y0 = y - (big ? 28 : 24);
        Fx.kind('rvWave', { x0, y0, x1: c.x, y1: c.y, dir, fly: d.wave.fly, tilt: d.wave.tilt || 0, r: big ? 17 : 12, w: big ? 4.6 : 3.2, big, t0: ts, life: d.wave.fly + 0.14, seed: i });
        Sfx.play(big ? 'rvWaveBig' : 'rvWaveFly', ts - t);
        Fx.sparks({ x: x0, y: y0, dx: dir, dy: -0.3, n: big ? 10 : 5, speed: 120, t0: ts, tones: RV_TONES });
        V.lights.push({ x: x0, y: y0, r: big ? 56 : 36, col: [255, 226, 150], a: big ? 0.4 : 0.25, t0: ts, life: 0.16 });
        if (big) Fx.dust({ x: a.actor.x, y, dir: -dir, n: 6, t0: ts });
      }
      if (due('wh' + i, b.L)) {
        const c = V.contactAt(a);
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: big ? 16 : 8, speed: 140, t0: b.L, tones: RV_TONES });
        V.lights.push({ x: c.x, y: c.y, r: big ? 60 : 38, col: [255, 226, 150], a: big ? 0.42 : 0.26, t0: b.L, life: 0.2 });
        Fx.kind('trBolt', { bolts: [[c.x, c.y, c.x + dir * 22, c.y - 12], [c.x, c.y, c.x + dir * 18, c.y + 10]].concat(big ? [[c.x, c.y, c.x + dir * 36, c.y], [c.x, c.y, c.x + dir * 8, a.target.y + 1]] : []), seed: 80 + i, sp: 1, pal: RV_EL, thin: !big, floorY: a.target.y + 2, t0: b.L, life: 0.4 });
        Sfx.play('rvZap', b.L - t);
        if (big) { Sfx.play('rvBoom', b.L - t); Fx.kind('rvX', { x: c.x, y: c.y, s: 0.95, ang: 44, floorY: a.target.y + 2, t0: b.L, life: 0.42, seed: 11 }); Fx.kind('rvScar', { x: c.x, y: a.target.y + 1, w: 18, t0: b.L, life: 1.2, seed: 11 }); }          // (v0.89.1, plan 43: was a ring)
      }
    }
    // the blade into the floor: the line of fire running out to them, and the pillar where it erupts
    if (d.line && due('ln' + i, b.L - d.line.fly)) {
      const ts = b.L - d.line.fly, x0 = a.actor.x + dir * 16;
      Fx.kind('rvLine', { x0, x1: a.target.x, y: a.target.y + 1, dir, fly: d.line.fly, t0: ts, life: d.line.fly + 0.12, seed: i });
      Sfx.play('rvCrack', ts - t);
      Fx.sparks({ x: x0, y: y - 2, dx: 0, dy: -1, n: 8, speed: 120, t0: ts, tones: RV_TONES });
      Fx.dust({ x: x0, y, dir, n: 5, t0: ts }); Fx.dust({ x: x0, y, dir: -dir, n: 4, t0: ts });
      V.shake = { t0: ts, amp: 2.5, dir, down: true, len: 0.2 };
    }
    // The second pillar has no travelling spark. Draw two short fuses
    // closing on the target's feet, ending on the same beat as the eruption.
    if (d.pillar === 2 && due('fuse' + i, b.L - 0.32)) {
      for (const side of [-1, 1]) Fx.kind('rvLine', {
        x0: a.target.x + side * 38, x1: a.target.x, y: a.target.y + 1,
        fly: 0.32, t0: b.L - 0.32, life: 0.36, seed: 8 + side
      });
    }
    if (d.pillar && due('pl' + i, b.L)) {
      const x = a.target.x, ty = a.target.y + 1, two = d.pillar === 2;
      Fx.kind('rvPillar', { x, y: ty, w: two ? 10 : 7, t0: b.L, life: two ? 0.9 : 0.7, seed: i });
      Sfx.play('rvBoom', b.L - t);
      Fx.sparks({ x, y: ty - 4, dx: 0, dy: -1, n: two ? 18 : 12, speed: 170, t0: b.L, tones: RV_TONES });
      Fx.ring({ x, y: ty, t0: b.L, r0: 4, r1: two ? 40 : 30, life: 0.36, tones: RV_TONES.slice(0, 3) });
      Fx.kind('rvScar', { x, y: ty, w: two ? 26 : 18, t0: b.L, life: two ? 1.6 : 1.0, seed: 13 + i });          // (v0.89.1, plan 43: the floor scorched where it stood up)
      V.shake = { t0: b.L, amp: two ? 5 : 4, dir, down: true, len: 0.3 };
      V.lights.push({ x, y: ty - 20, r: two ? 76 : 60, col: [255, 226, 150], a: 0.45, t0: b.L, life: 0.3 });
    }
    // Sunfall's and Golden Wheel's last: into the floor in front of him, and his fire bursts up out of it
    if (d.burst && due('bu' + i, b.L)) {
      const x = strike.x + dir * 22;
      Sfx.play('rvBoom', b.L - t);
      Fx.kind('rvBurst', { x, y: y + 1, t0: b.L, life: 0.9, seed: i });
      Fx.kind('rvX', { x, y: y - 18, s: 1.1, ang: 40, wheel: a.id === 'rvWheel' || a.id === 'rvSun', floorY: y + 2, t0: b.L, life: 0.45, seed: 15 + i });
      Fx.kind('rvScar', { x, y: y + 1, w: 30, t0: b.L, life: 1.6, seed: 15 + i });
      Fx.ring({ x, y, t0: b.L, r0: 4, r1: 44, life: 0.4, tones: RV_TONES.slice(0, 3) });
      Fx.sparks({ x, y: y - 3, dx: 0, dy: -1, n: 16, speed: 150, t0: b.L, tones: RV_TONES });
      Fx.dust({ x: x - dir * 6, y, dir: -dir, n: 7, t0: b.L }); Fx.dust({ x: x + dir * 6, y, dir, n: 7, t0: b.L });
      V.shake = { t0: b.L, amp: 5, dir, down: true, len: 0.34 };
      V.lights.push({ x, y: y - 10, r: 70, col: [255, 230, 160], a: 0.45, t0: b.L, life: 0.3 });
    }
  });
  // the pose at the end: a glint off his blade as he strikes it
  const pose = m.stance && (m.tail || []).find(k => k[1] === m.stance);
  if (pose && a.done && due('pose', a.lastL + pose[0])) { Sfx.play('rvGlint', a.lastL + pose[0] - t); }
};

// ---------------------------------------------------------------- his voice: bright steel and lightning (v0.57.3)
Object.assign(SOUNDS, {
  // the broad blade through the air: a bright rush with a ring off the steel, and a tick of static off it
  rvSwish(S, t) {
    S.swish(t, { dur: 0.2, f0: 600, fp: 2600, f1: 1400, q: 1.6, gain: 0.16, peak: 0.6, pan: 0.4 });
    S.ring(t + 0.12, { f: 1760, dur: 0.3, gain: 0.025, parts: [1, 2.41, 3.87], vary: 0.02 });
    S.scrape(t + 0.1, { dur: 0.08, f0: 4200, f1: 2600, q: 1.5, gain: 0.035, flutter: 130, peak: 0.1 });
  },
  // a snap of static (his lightning striking something small)
  rvZap(S, t) {
    S.burst(t, { dur: 0.025, f: 5200, type: 'highpass', gain: 0.16 });
    S.scrape(t, { dur: 0.12, f0: 4600, f1: 2200, q: 1.5, gain: 0.08, flutter: 140, peak: 0.05 });
    S.tone(t, 0.08, { type: 'square', f0: 2200, f1: 500, gain: 0.025, attack: 0.002 });
  },
  // the flash step: a hiss of air torn and a high crack, gone
  rvBlink(S, t) {
    S.swish(t, { dur: 0.14, f0: 1800, fp: 6000, f1: 2400, q: 1.2, gain: 0.12, peak: 0.25, pan: 0.6 });
    S.burst(t + 0.05, { dur: 0.02, f: 6500, type: 'highpass', gain: 0.14 });
    S.tone(t + 0.04, 0.1, { type: 'sine', f0: 3136, f1: 4186, gain: 0.025 });
  },
  // (v0.57.2) his sword energy: a crescent of light thrown off the blade, humming as it flies; the great one deeper and
  // louder; the blade driven into the floor and lightning running out along it
  rvWaveFly(S, t) {
    S.swish(t, { dur: 0.32, f0: 900, fp: 3400, f1: 1400, q: 1.4, gain: 0.1, peak: 0.3, pan: 0.3 });
    S.tone(t, 0.34, { type: 'sawtooth', f0: 220, f1: 330, gain: 0.025, attack: 0.03 });
    S.scrape(t, { dur: 0.34, f0: 3800, f1: 2600, q: 2, gain: 0.05, flutter: 120, peak: 0.3 });
  },
  rvWaveBig(S, t) {
    S.swish(t, { dur: 0.5, f0: 400, fp: 2000, f1: 800, q: 1.2, gain: 0.14, peak: 0.3, pan: 0.2 });
    S.tone(t, 0.5, { type: 'sawtooth', f0: 110, f1: 196, gain: 0.04, attack: 0.05 });
    S.scrape(t, { dur: 0.5, f0: 3000, f1: 4800, q: 2, gain: 0.07, flutter: 110, peak: 0.4 });
    S.ring(t, { f: 1568, dur: 0.6, gain: 0.03, parts: [1, 1.5, 2.01], bend: 1.02 });
  },
  rvCrack(S, t) {
    S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.24 });
    S.thump(t, { f0: 110, f1: 45, dur: 0.24, gain: 0.26 });
    S.scrape(t + 0.02, { dur: 0.8, f0: 3200, f1: 4800, q: 1.6, gain: 0.08, flutter: 150, peak: 0.5 });
    S.tone(t + 0.02, 0.8, { type: 'sawtooth', f0: 90, f1: 140, gain: 0.03, attack: 0.2 });
  },
  // the heavy one: deeper, longer, crackling
  rvHeavy(S, t) {
    S.swish(t, { dur: 0.3, f0: 320, fp: 1400, f1: 600, q: 1.2, gain: 0.2, peak: 0.6, pan: 0.4 });
    S.scrape(t + 0.08, { dur: 0.22, f0: 4000, f1: 2400, q: 1.5, gain: 0.06, flutter: 120, peak: 0.6 });
  },
  // Sunfall's dive: a rising whistle and a climbing electric whine
  rvFall(S, t) {
    S.swish(t, { dur: 0.36, f0: 500, fp: 3200, f1: 2600, q: 1.6, gain: 0.12, peak: 0.85, pan: 0.3 });
    S.tone(t, 0.34, { type: 'triangle', f0: 523, f1: 1568, gain: 0.05, attack: 0.25 });
    S.tone(t, 0.36, { type: 'sawtooth', f0: 110, f1: 330, gain: 0.03, attack: 0.25 });
  },
  // thunder off the floor: a tearing crack, the rumble under it, the ring of it
  rvBoom(S, t) {
    S.burst(t, { dur: 0.05, f: 2600, type: 'highpass', gain: 0.32 });
    S.scrape(t, { dur: 0.18, f0: 4800, f1: 2000, q: 1.5, gain: 0.12, flutter: 110, peak: 0.05 });
    S.burst(t + 0.03, { dur: 0.8, f: 1000, f1: 80, type: 'lowpass', gain: 0.32 });
    S.thump(t, { f0: 110, f1: 36, dur: 0.45, gain: 0.34 });
    S.ring(t + 0.005, { f: 1568, dur: 0.6, gain: 0.035, parts: [1, 2.41, 3.87], bend: 0.7 });
    S.debris(t + 0.03, 4, 0.2, 1000, 2600, 0.035);
  },
  // Heartstopper: the thrust (a short hard rush), the light let go through them (a crack and a buzz), and again, bigger
  rvThrust(S, t) {
    S.swish(t, { dur: 0.16, f0: 800, fp: 3000, f1: 1600, q: 1.8, gain: 0.16, peak: 0.75, pan: 0.2 });
    S.tone(t, 0.16, { type: 'sawtooth', f0: 160, f1: 320, gain: 0.03, attack: 0.1 });
  },
  rvShock(S, t) {
    S.burst(t, { dur: 0.04, f: 4000, type: 'highpass', gain: 0.26 });
    S.scrape(t, { dur: 0.3, f0: 5000, f1: 2200, q: 1.4, gain: 0.12, flutter: 130, peak: 0.05 });
    S.tone(t, 0.3, { type: 'sawtooth', f0: 140, f1: 70, gain: 0.05 });
    S.thump(t, { f0: 150, f1: 60, dur: 0.18, gain: 0.24 });
  },
  rvThunder(S, t) {
    S.burst(t, { dur: 0.06, f: 3000, type: 'highpass', gain: 0.34 });
    S.scrape(t, { dur: 0.4, f0: 5200, f1: 1800, q: 1.3, gain: 0.14, flutter: 120, peak: 0.04 });
    S.tone(t, 0.4, { type: 'sawtooth', f0: 120, f1: 50, gain: 0.06 });
    S.burst(t + 0.04, { dur: 0.9, f: 900, f1: 70, type: 'lowpass', gain: 0.3 });
    S.thump(t + 0.01, { f0: 90, f1: 32, dur: 0.5, gain: 0.34 });
  },
  // (v0.57.4) the snap of his fingers: a dry click with a spark in it
  rvSnap(S, t) {
    S.burst(t, { dur: 0.012, f: 3200, q: 4, gain: 0.3 });
    S.burst(t + 0.004, { dur: 0.04, f: 1800, f1: 900, q: 2, gain: 0.12 });
    S.burst(t, { dur: 0.02, f: 7000, type: 'highpass', gain: 0.08 });
  },
  // the flick: a light slap of fingers and a tiny spark
  rvFlick(S, t) {
    S.burst(t, { dur: 0.02, f: 2400, q: 2, gain: 0.1 });
    S.burst(t + 0.005, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.1 });
    S.ring(t + 0.01, { f: 3520, dur: 0.18, gain: 0.03, parts: [1, 2.01] });
  },
  // a cut parried: steel on steel, a bright clang that rings on
  rvParry(S, t) {
    S.burst(t, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.2 });
    S.ring(t, { f: 2093, dur: 0.7, gain: 0.08, parts: [1, 2.76, 5.4], vary: 0.004 });
    S.ring(t + 0.01, { f: 1318, dur: 0.5, gain: 0.05, parts: [1, 2.41], vary: 0.004 });
    S.burst(t, { dur: 0.06, f: 2500, q: 2, gain: 0.08 });
  },
  // the lightning taking the blade: a rising electric hum, crackling harder as it climbs
  rvIgnite(S, t) {
    S.tone(t, 1.3, { type: 'sawtooth', f0: 70, f1: 165, gain: 0.05, attack: 0.5 });
    S.noise(t, 1.3, { filter: 'highpass', f0: 2400, f1: 5200, gain: 0.03, attack: 0.6 });
    S.scrape(t, { dur: 1.3, f0: 2200, f1: 4800, q: 2, gain: 0.05, flutter: 120, peak: 0.85 });
    S.ring(t + 0.9, { f: 2637, dur: 0.6, gain: 0.02, parts: [1, 1.5], vary: 0.01 });
  },
  // his name called: a bright little crackle (no voice; the word shows it)
  rvCall(S, t) { S.scrape(t, { dur: 0.2, f0: 3600, f1: 5200, q: 1.6, gain: 0.05, flutter: 130, peak: 0.3 }); S.ring(t + 0.02, { f: 3136, dur: 0.3, gain: 0.02, parts: [1, 1.5] }); },
  // the push off, a skid of boots
  rvDash(S, t) { S.burst(t, { dur: 0.06, f: 1800, f1: 600, type: 'lowpass', gain: 0.12 }); S.scrape(t + 0.02, { dur: 0.16, f0: 1600, f1: 900, q: 1.5, gain: 0.05, flutter: 30, peak: 0.2 }); },
  rvStep(S, t) { S.burst(t, { dur: 0.05, f: 1400, f1: 400, type: 'lowpass', gain: 0.08 }); },
  rvJump(S, t) { S.burst(t, { dur: 0.08, f: 1200, f1: 300, type: 'lowpass', gain: 0.16 }); S.swish(t + 0.02, { dur: 0.3, f0: 300, fp: 900, f1: 500, q: 0.9, gain: 0.07, peak: 0.4 }); },
  rvLand(S, t) { S.thump(t, { f0: 100, f1: 50, dur: 0.16, gain: 0.18 }); S.burst(t, { dur: 0.08, f: 900, f1: 200, type: 'lowpass', gain: 0.12 }); },
  // Half Moon's fake: a hard stamp and a half swish that stops short
  rvStamp(S, t) {
    S.thump(t, { f0: 140, f1: 60, dur: 0.12, gain: 0.22 });
    S.swish(t, { dur: 0.1, f0: 600, fp: 1800, f1: 900, q: 1.4, gain: 0.1, peak: 0.5, pan: 0.4 });
  },
  // a glint off the blade as he strikes his pose
  rvGlint(S, t) {
    S.ring(t, { f: 3136, dur: 0.5, gain: 0.05, parts: [1, 1.5, 2.76], vary: 0.005 });
    S.burst(t, { dur: 0.015, f: 7000, type: 'highpass', gain: 0.04, air: 0 });
  },
});

// ---------------------------------------------------------------- his numbers: gold, slanted, loud
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.rival = {
  slant: 0.36, line: '#1a1004', drop: '#6a4a10', under: ['#fff6d0', '#ffe08a', '#e8b040', '#8a5a14'],
  fill: ['#ffffff', '#fff6d0', '#ffe08a', '#e8b040', '#9a6a18'],
  dim: ['#fffaf0', '#f4ead0', '#e8d098', '#c8a060', '#8a6a34'],
  ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],
  white: ['#ffffff', '#ffffff', '#fff8e0', '#ffe8a8', '#f0c060'],
  gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
};

// ---------------------------------------------------------------- his rules, shown as icons (main.js unitStatuses)
// On guard (always, unless broken): out-of-time cuts are parried. Opening (in one of his poses): hits in time do more.
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.onGuard) {
  const add = e => { const i = GLOSSARY.findIndex(q => q.id === 'darkBlade'); e.tab = GLOSS.darkBlade ? GLOSS.darkBlade.tab : undefined; GLOSSARY.splice(i < 0 ? GLOSSARY.length : i + 1, 0, e); GLOSS[e.id] = e; };
  add({ id: 'opening', name: 'Opening', icon: 'opening', short: 'Posing. Hits in time do more damage and stagger.',
    full: 'After a string of cuts the rival strikes a pose. Until he moves again, hits in time do more damage and fill his stagger bar faster. The pose ends after the first attack that hits him in time.' });
  add({ id: 'onGuard', name: 'On guard', icon: 'onGuard', short: 'Blocks cuts that are out of time.',
    full: 'He blocks any cut that is out of time: it does no damage, and the string stops there. After a sloppy string (a miss and no clean press, or two misses), he hits back at once. He does neither while he is broken.' });
}
if (typeof document !== 'undefined') {
  const rvIcons = () => {
    if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
      onGuard: { pal: { a: '#fff6d0', b: '#e8b848', c: '#6a4a10' }, rows: ['a.....a', '.a...b.', '..a.b..', '...b...', '..c.a..', '.c...a.', 'c.....b'] },
      opening: { pal: { a: '#ffffff', b: '#ffd060', c: '#a8741c' }, rows: ['...a...', '..aba..', '.abbba.', 'abbcbba', '.abbba.', '..aba..', '...a...'] },
    });
    if (typeof unitStatuses === 'function' && !unitStatuses.rv) {
      const base = unitStatuses;
      unitStatuses = function (F, u) {
        const L = base(F, u), K = KITS[u.kind] || {}, add = id => { const G = GLOSS[id]; if (G) L.unshift({ id, icon: G.icon, n: 0, name: G.name, desc: G.short, unit: G.unit }); };
        if (u.side === 'enemy' && K.parry && !u.down) {
          if (u.stance && RV_POSES.includes(u.stance)) add('opening');
          if (!u.broken) add('onGuard');
        }
        return L;
      };
      unitStatuses.rv = true;
    }
  };
  if (typeof unitStatuses === 'function') rvIcons(); else document.addEventListener('DOMContentLoaded', rvIcons);
}

// ---------------------------------------------------------------- (plan 30) his entrance and his fall
// The user, 2026-12-09: "I want the rival to have a really cool entrance where he kind of like comes in on a bolt of
// lightning to show how hyped up he is for the fight."
// THE ENTRANCE (ARRIVE.rival, 2.9 s, star: the boss's way in). The place where he'll stand crackles and a gold mark
// gathers on the floor; the sky flickers. Then one great bolt of his gold lightning strikes, and he rides it down
// (blade point-down under him, both hands on it), driving the blade into the floor as he lands in a crouch: a white
// flash, the floor scorched in a star, lightning thrown out along it both ways, the ground shaking. He stays down a
// beat with the lightning crawling all over him, head down; then his head comes up grinning, he wrenches the blade up
// out of the floor, bounces on his toes twice, twirls it up over his head into his pose and shouts LET'S GO!
// HIS FALL (FALL.rival, 3.4 s). He doesn't die: in duel 1 he loses by sitting down laughing (act2.js rivalWon). The
// last blow knocks him back a stumbling step; he catches himself on one knee on the planted blade, breathing hard;
// his shoulders start to shake; he stands, thrusts the blade straight up, and all the lightning left in him goes up
// out of it into the sky in one crack (the WOW); then he drops down to sit, the blade back over his shoulder, the
// free hand behind him, his head thrown back laughing. HA HA HA!
{
  const P = RV_POSES_ALL, I = P.idle, add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, { fl: 1, fire: 0.35, face: 0, turn: 0 }, o); };
  // the ride down: tucked over the blade, point down under him, both hands on the grip
  add('arDive', Object.assign({}, P.stG, { air: 0, ffy: 7, fby: 4, drop: 1, lean: 3, tip: 6, fire: 2.4 }));
  // the landing: down in a crouch, the blade driven into the floor before him, head down
  add('arLand', Object.assign({}, P.st, { drop: 10, lean: 7, tip: 12, fire: 2.4 }));
  add('arLandF', Object.assign({}, P.st, { drop: 11, lean: 7, tip: 16, rHy: -21, fire: 2.2 }));
  // head up, grinning at them from the crouch
  add('arLook', Object.assign({}, P.st, { drop: 10, lean: 5, tip: -6, rHy: -21, fire: 2 }));
  // up, the blade wrenched up out of the floor and held high; the free hand on his hip
  add('arRise', { ff: 6, fb: -5, drop: 1, lean: 0, tip: -6, rEx: 4, rEy: -24, rHx: 8, rHy: -30, wa: -70, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.8 });
  // two hops on his toes, can't keep still
  add('arDip', Object.assign({}, P.arRise, { drop: 3, rHy: -28, tip: -4 }));
  add('arHop', Object.assign({}, P.arRise, { drop: 0, air: 4, ffy: 1, fby: 2, rHy: -31, tip: -8, fire: 2 }));
  // the fall: knocked back a step; caught on one knee on the planted blade; head up, laughing
  add('fbStag', Object.assign({}, P.hurt, { drop: 3, lean: -5, tip: -12, fire: 0.6 }));
  add('fbCatch', { ff: 13, fb: -11, drop: 9, lean: 6, tip: 10, rEx: 6, rEy: -17, rHx: 11, rHy: -22, wa: 88, lEx: 5, lEy: -17, lHx: 10, lHy: -22, fire: 0.9, face: 3 });
  add('fbCatchF', Object.assign({}, P.fbCatch, { drop: 10, tip: 14 }));
  add('fbLaugh', Object.assign({}, P.fbCatch, { drop: 9, lean: 3, tip: -6, face: 0 }));
  // up on his feet, the blade thrust straight up over his head (the lightning goes up out of it)
  add('fbUp', { ff: 5, fb: -4, drop: 0, lean: -2, tip: -12, rEx: 4, rEy: -32, rHx: 7, rHy: -40, wa: -90, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 2.4 });
  add('fbUpH', Object.assign({}, P.fbUp, { rHy: -41, tip: -14, fire: 0.3 }));
  // sat down on the ground, knees up, the blade back over his shoulder, the free hand on the floor behind him
  add('fbSit', { ff: 13, fb: 7, drop: 13, lean: -3, tip: -6, rEx: I.rEx, rEy: I.rEy, rHx: I.rHx, rHy: I.rHy, wa: -150, lEx: -2, lEy: -19, lHx: -5, lHy: -15, fire: 0.2 });
  add('fbSitB', Object.assign({}, P.fbSit, { drop: 12, tip: -9 }));
  add('fbSitL', Object.assign({}, P.fbSit, { tip: -14, lean: -4 }));
}

// a gold mark gathering on the floor where he'll come down: a flattened ring of light, pulsing, with sparks jumping in it
FX_KINDS.rvArrMark = function (q, e, u, dt, t) {
  const g = easeOut(clamp(dt / (e.life * 0.8), 0, 1)), r = 4 + 16 * g, ry = r * 0.28, tq = Math.floor(t * 30), a = (tq % 3 === 0 ? 0.7 : 1) * Math.min(1, dt / 0.15);
  const n = Math.ceil(r * 5);
  for (let i = 0; i < n; i++) {
    const th = i / n * TAU, x = Math.round(e.x + Math.cos(th) * r), y = Math.round(e.y + Math.sin(th) * ry);
    q.globalAlpha = a * (Math.sin(th) > 0 ? 0.9 : 0.5); q.fillStyle = hash2(i, tq >> 1, 61) < 0.25 ? RV_EL[4] : RV_EL[2]; q.fillRect(x, y, 1, 1);
  }
  q.globalAlpha = a * 0.35; q.fillStyle = RV_EL[3]; q.fillRect(Math.round(e.x - r * 0.5), Math.round(e.y), Math.round(r), 1);
  q.globalAlpha = 1;
  if (tq % 2 === 0) for (let i = 0; i < 2; i++) {
    if (hash2(i, tq, 62) > 0.6) continue;
    const x0 = e.x + (hash2(i, tq, 63) - 0.5) * r * 1.6;
    trBoltDraw(q, x0, e.y, x0 + (hash2(i, tq, 64) - 0.5) * 10, e.y - 6 - 10 * hash2(i, tq, 65), 1100 + tq + i, 2, 1, { thin: true, forks: 0.2, pal: RV_EL });
  }
};
// a beam of light the height of the sky (e.y0 to e.y1, e.w wide), white at its heart, thinning in steps
FX_KINDS.rvSkyCol = function (q, e, u, dt, t) {
  const k = 1 - smooth(u), tq = Math.floor(t * 30), fl = tq % 2 ? 1 : 0.8;
  if (k <= 0.04) return;
  const y1 = e.ride ? e.ride.y + (e.ride.lift || 0) - ((e.ride.p && e.ride.p.air) || 0) - 30 : e.y1;
  const w = Math.max(1, Math.round(e.w * (0.3 + 0.7 * k))), top = Math.min(e.y0, y1), h = Math.abs(y1 - e.y0);
  for (let x = -w - 2; x <= w + 2; x++) {
    const z = Math.abs(x) / (w + 2);
    q.globalAlpha = k * fl * (z > 0.8 ? 0.3 : z > 0.45 ? 0.6 : 0.95);
    q.fillStyle = z < 0.25 ? RV_EL[4] : z < 0.55 ? RV_EL[3] : RV_EL[2];
    q.fillRect(Math.round(e.x + x), Math.round(top), 1, Math.round(h));
  }
  q.globalAlpha = 1;
};
// where he struck the floor: a burn in a star, its cracks glowing white then gold then out, embers winking along them,
// and for the first second arcs still running out over it
FX_KINDS.rvScorch = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), fade = 1 - smooth(clamp((dt - e.life * 0.55) / (e.life * 0.45), 0, 1));
  q.globalAlpha = 0.45 * fade; q.fillStyle = '#1a0e04';
  for (let dy = -4; dy <= 4; dy++) { const hw = Math.round(22 * Math.sqrt(1 - (dy / 4.6) ** 2)); q.fillRect(Math.round(e.x - hw), Math.round(e.y + dy), hw * 2, 1); }
  for (let i = 0; i < 7; i++) {
    const an = (i / 7) * TAU + hash2(i, 3, 66) * 0.5, L = 14 + 14 * hash2(i, 4, 66), heat = clamp(1 - dt / (0.5 + 1.2 * hash2(i, 5, 66)), 0, 1);
    let x = e.x, y = e.y;
    for (let s = 0; s < L; s++) {
      const wob = Math.round((hash2(i, s >> 2, 67) - 0.5) * 2);
      x = e.x + Math.cos(an) * s; y = e.y + Math.sin(an) * s * 0.28 + wob * 0.5;
      const h = heat * (1 - s / L * 0.6);
      q.globalAlpha = fade * (h > 0.05 ? 1 : 0.6);
      q.fillStyle = h > 0.66 ? RV_EL[4] : h > 0.33 ? RV_EL[3] : h > 0.05 ? RV_EL[2] : '#3a2208';
      q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (h > 0.05 && hash2(i * 31 + s, tq >> 2, 68) < 0.05) { q.fillStyle = RV_EL[4]; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
    }
  }
  q.globalAlpha = 1;
  if (dt < 1.1 && tq % 2 === 0) for (let i = 0; i < 2; i++) {
    if (hash2(i, tq, 69) > 0.5) continue;
    const sd = hash2(i, tq, 70) < 0.5 ? -1 : 1;
    trBoltDraw(q, e.x + sd * 4, e.y, e.x + sd * (14 + 18 * hash2(i, tq, 71)), e.y + (hash2(i, tq, 72) - 0.5) * 4, 1200 + tq + i, 2, 1, { thin: true, forks: 0.3, floorY: e.y + 3, pal: RV_EL });
  }
};
// the lightning crawling all over him, buzzing (e.v his figure; stronger at the start, e.k)
FX_KINDS.rvBuzz = function (q, e, u, dt, t) {
  const v = e.v, tq = Math.floor(t * 30), k = (1 - u) * (e.k || 1), n = Math.round(1 + 3 * k), cy = v.y + (v.lift || 0);
  if (v.alpha <= 0.05) return;
  for (let i = 0; i < n; i++) {
    if (hash2(i, tq, 73) > 0.75) continue;
    const x0 = v.x + (hash2(i, tq, 74) - 0.5) * 22, y0 = cy - 3 - hash2(i, tq, 75) * 34;
    const x1 = x0 + (hash2(i, tq, 76) - 0.5) * 18, y1 = y0 + (hash2(i, tq, 77) - 0.5) * 16;
    trBoltDraw(q, x0, y0, x1, Math.min(y1, v.y), 1300 + tq * 3 + i, k > 0.5 && hash2(i, tq, 78) < 0.5 ? 3 : 2, 1, { thin: true, forks: 0.3, pal: RV_EL });
  }
};

ARRIVE.rival = {
  len: 2.9, star: true,
  keys: [[0, 'arDive'], [0.52, 'arDive'], [0.7, 'arLand', 0.12, 'in'], [0.86, 'arLandF', 0.16, 'out'], [1.22, 'arLandF', 0.42],
    [1.4, 'arLook', 0.18, 'out'], [1.66, 'arRise', 0.26, 'out'], [1.8, 'arDip', 0.14], [1.92, 'arHop', 0.12, 'out'], [2.04, 'arDip', 0.12, 'in'],
    [2.34, 'poseB', 0.3, 'out'], [2.62, 'poseB'], [2.9, 'idle', 0.28]],
  at(v, s, p) {
    if (s < 0.52) return { alpha: 0 };
    // the ride down the bolt: straight down it, the same distance every frame
    if (s < 0.7) p.air = Math.round(140 * (1 - (s - 0.52) / 0.18));          // (as air, so his blade knows where the floor is)
    const dy = 0;
    // the lightning all over him at first, settling
    p.fire = Math.max(p.fire, s < 1.3 ? 2.4 : lerp(2.4, 0.6, clamp((s - 1.3) / 1.4, 0, 1)));
    // the blade twirled twice up over his head into the pose, then a glint off it
    if (s > 2.04 && s < 2.4) p.wa += 720 * smooth((s - 2.04) / 0.34);
    if (s >= 2.42 && s < 2.58) p.gls = s < 2.47 || s > 2.53 ? 1 : 2;
    return { dy };
  },
  cues: [
    [0, (V, v, t) => {
      const x = v.u.x, y = v.u.y;
      Sfx.play('rvIgnite'); Fx.kind('rvArrMark', { x, y: y + 1, t0: t, life: 0.62, floor: true });
      V.lights.push({ x, y: y - 8, r: 44, col: [255, 226, 150], a: 0.3, t0: t, life: 0.55, grow: true });
    }],
    ...[0.12, 0.26, 0.38, 0.46].map((s, i) => [s, (V, v, t) => {
      const x = v.u.x + (i % 2 ? 14 : -18) + i * 3, y = v.u.y;
      Fx.kind('trBolt', { bolts: [[x - 10 + i * 6, y - 250, x + (i % 2 ? -6 : 8), y - 170 + i * 8]], seed: 160 + i, sp: 1.3, pal: RV_EL, thin: true, max: 2, forks: 0.4, t0: t, life: 0.2 });
      Sfx.play('rvZap');
    }]),
    // the bolt, and him in it
    [0.52, (V, v, t) => {
      const x = v.u.x, y = v.u.y;
      Sfx.play('rvBlink'); Sfx.play('rvThunder', 0.16);
      Fx.kind('rvSkyCol', { x, y0: y - 340, y1: y, w: 3, ride: v, t0: t, life: 0.24 });
      Fx.kind('trBolt', { bolts: [[x - 10, y - 340, x + 2, y - 230], [x + 14, y - 330, x + 4, y - 250]], seed: 169, sp: 0.8, pal: RV_EL, thin: true, forks: 0.5, t0: t, life: 0.3 });
      V.lights.push({ follow: v, r: 60, col: [255, 240, 200], a: 0.3, t0: t, life: 0.2 });
    }],
    // down: the flash, the burst, the burn, the shake
    [0.7, (V, v, t) => {
      const x = v.u.x, y = v.u.y, dir = V.dirOf(v.u);
      Fx.kind('trBolt', { bolts: [[x - 10, y - 340, x, y - 2], [x + 14, y - 330, x + 3, y - 30], [x - 4, y - 320, x - 2, y - 80]], seed: 170, sp: 0.55, pal: RV_EL, forks: 0.55, floorY: y + 2, t0: t, life: 0.8 });
      Fx.kind('rvSkyCol', { x, y0: y - 340, y1: y - 46, w: 5, t0: t, life: 0.32 });
      Sfx.play('rvBoom'); Sfx.play('rvLand'); Sfx.play('rvCrack', 0.03);
      Fx.kind('rvBurst', { x: x + dir * 10, y: y + 1, t0: t, life: 0.9, seed: 21 });
      Fx.kind('rvScorch', { x: x + dir * 6, y: y + 1, t0: t, life: 2.6, floor: true });
      Fx.kind('trCrawl', { x0: x, x1: x - 70, y: y + 1, dur: 0.22, big: true, seed: 731, pal: RV_EL, t0: t, life: 0.5 });
      Fx.kind('trCrawl', { x0: x, x1: x + 70, y: y + 1, dur: 0.22, big: true, seed: 737, pal: RV_EL, t0: t, life: 0.5 });
      Fx.ring({ x, y, t0: t, r0: 6, r1: 84, life: 0.5, tones: RV_TONES.slice(0, 3) });
      Fx.sparks({ x: x + dir * 8, y: y - 6, dx: 0, dy: -1, n: 30, speed: 190, t0: t, tones: RV_TONES });
      Fx.dust({ x: x - 12, y, dir: -1, n: 8, t0: t }); Fx.dust({ x: x + 12, y, dir: 1, n: 8, t0: t });
      Fx.star({ x: x + dir * 10, y: y - 4, t0: t, size: 9, life: 0.12 });
      V.lights.push({ x, y: y - 30, r: 100, col: [255, 244, 214], a: 0.38, t0: t, life: 0.24 });
      V.lights.push({ follow: v, r: 50, col: [255, 226, 150], a: 0.3, t0: t + 0.3, life: 1.4 });
      V.shake = { t0: t, amp: 6, down: true, len: 0.45 };
      Fx.kind('rvBuzz', { v, k: 1, t0: t + 0.06, life: 1.5 });
    }],
    // the blade wrenched up out of the floor
    [1.5, (V, v, t) => { const x = v.u.x + V.dirOf(v.u) * 12, y = v.u.y; Sfx.play('rvCrack'); Sfx.play('rvSwish', 0.04); Fx.sparks({ x, y: y - 2, dx: 0, dy: -1, n: 10, speed: 130, t0: t, tones: RV_TONES }); Fx.dust({ x, y, dir: V.dirOf(v.u), n: 4, t0: t }); Fx.kind('trBolt', { bolts: [[x, y - 14, x - 6, y + 1], [x, y - 14, x + 8, y]], seed: 181, sp: 1.2, pal: RV_EL, thin: true, max: 2, floorY: y + 2, t0: t, life: 0.25 }); }],
    // the hops
    [1.92, (V, v, t) => { Sfx.play('rvStep'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); }],
    [2.1, (V, v, t) => { Sfx.play('rvStep'); Sfx.play('rvSwish', 0.02); Sfx.play('rvSwish', 0.19); }],
    // the pose, and his call
    [2.36, (V, v, t) => {
      V.num(v.u, null, 0, 'LET\'S GO!', 'taken', t, { by: v.u }); Sfx.play('rvCall');
      V.lights.push({ follow: v, r: 60, col: [255, 236, 180], a: 0.32, t0: t, life: 0.4 });
    }],
    [2.44, (V, v, t) => Sfx.play('rvGlint')],
  ],
};

// (plan 30, 2026-12-09, the user: "i was imaginging more like a small lighting storm in the area near him, and then him
// coming in with an epic larger strike") A storm gathers over his spot first: a low dark cloud rolls in, lit from
// inside, and bolts start hitting the ground round where he'll stand, a few at first, then faster and closer, the
// thunder and the shaking building. Then the cloud lights up all at once and he comes down in one great bolt, many
// times the others: a wide white column, forks all round it, the screen flashing white, a shockwave across the floor.
// The landing and the rest are the entrance above.
FX_KINDS.rvCloud = function (q, e, u, dt, t) {
  const grow = smooth(clamp(dt / 0.5, 0, 1)), out = clamp((dt - (e.life - 0.6)) / 0.6, 0, 1), k = grow * (1 - out), tq = Math.floor(t * 30);
  if (k <= 0) return;
  const lit = e.lit ? e.lit(t) : 0;
  for (let i = 0; i < 26; i++) {
    const h1 = hash2(i, 1, 81), h2 = hash2(i, 2, 81), drift = Math.sin(t * 0.8 + i) * 4;
    const cx = e.x + (h1 - 0.5) * e.w * k + drift, cy = e.y + (h2 - 0.5) * 18, rx = (12 + 16 * hash2(i, 3, 81)) * k, ry = rx * 0.45;
    for (let dy = -ry; dy <= ry; dy++) {
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)));
      const under = dy > ry * 0.3, fl = lit > 0 && hash2(i, tq, 82) < lit * 0.7 && (under || hash2(i, dy, 83) < 0.4);
      q.globalAlpha = 0.75 * k; q.fillStyle = fl ? (under ? RV_EL[2] : '#6a5060') : under ? '#4a3a52' : dy < -ry * 0.4 ? '#2a2034' : '#1c1424';
      q.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
    }
  }
  q.globalAlpha = 1;
};
{
  // (the user: "he should land like in a kneel? position and then be a bit more dramatic, cause thats who he is")
  // He lands on one knee, the blade driven point-down into the floor before him, his free fist on the stones, head
  // bowed, and stays there while the lightning crawls over him. His head comes up slowly; his eyes flash. He rises,
  // rips the blade out of the floor, cocks it back and whips it out wide, sending lightning racing over the floor at
  // the hero, and ends with the blade pointed straight at him: LET'S GO!
  {
    const P = RV_POSES_ALL, add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, { fl: 1, fire: 0.35, face: 0, turn: 0 }, o); };
    add('arKneel', { plant: 1, ff: 13, fb: -12, drop: 12, lean: 7, tip: 16, rEx: 9, rEy: -18, rHx: 14, rHy: -23, wa: 88, lEx: 4, lEy: -11, lHx: 7, lHy: -3, fire: 2.4 });
    add('arKneelF', Object.assign({}, P.arKneel, { drop: 13, tip: 20, lean: 8, rHy: -24 }));
    add('arKneelUp', Object.assign({}, P.arKneel, { drop: 12, tip: -6, lean: 5 }));
    add('arStand', { plant: 1, ff: 8, fb: -7, drop: 3, lean: 2, tip: -6, rEx: 8, rEy: -26, rHx: 13, rHy: -40, wa: 88, lEx: 6, lEy: -18, lHx: 4, lHy: -14, fire: 1.4 });
    add('arCock', Object.assign({}, P.swG, { tip: -8, fire: 2 }));
    add('arWhip', Object.assign({}, P.sp, { tip: -2, fire: 2.4 }));
    add('arPoint', Object.assign({}, P.poseC, { tip: -8, lean: -1, fire: 1.2 }));
  }
  const A0 = ARRIVE.rival, D = 1.7;
  // the storm's bolts: [time, x off his spot]; they come faster and nearer
  const STORM = [[0.3, -70], [0.58, 62], [0.8, -34], [0.98, 88], [1.12, -82], [1.24, 30], [1.34, -50], [1.43, 52], [1.5, -16], [1.56, 20], [1.62, -6]];
  const CLOUD = -126;          // the cloud's height over his spot
  let flashAt = [];
  ARRIVE.rival = Object.assign({}, A0, {
    cam: { dx: -6, dy: -112, z: 0.8 },
    len: D + 3.95,
    keys: [[0, 'arDive'], [0.52, 'arDive'], [0.7, 'arKneel', 0.07, 'in'], [0.84, 'arKneelF', 0.14, 'out'], [1.6, 'arKneelF'], [1.95, 'arKneelUp', 0.4], [2.35, 'arKneelUp'],
      [2.8, 'arStand', 0.5], [3.0, 'arCock', 0.2, 'in'], [3.12, 'arWhip', 0.12, 'in'], [3.4, 'arPoint', 0.28, 'out'], [3.65, 'arPoint'], [3.95, 'idle', 0.3]].map(k => [k[0] + D].concat(k.slice(1))),
    at(v, s, p) {
      s -= D;
      if (s < 0.52) return { alpha: 0 };
      if (s < 0.7) p.air = Math.round(140 * (1 - (s - 0.52) / 0.18));
      // the blade sunk into the floor: nothing of it below the floor line until he pulls it out
      v.rvSunk = s >= 0.66 && s < 3.0 ? v.u.y + 2 : null; if (v.rvSunk != null) v.clipY = v.rvSunk;
      // knelt, breathing: his shoulders rise and fall
      if (s > 0.9 && s < 2.8) { const env = smooth(clamp((s - 0.9) / 0.3, 0, 1)) * smooth(clamp((2.8 - s) / 0.4, 0, 1)), b = env * 1.3 * (0.5 - 0.5 * Math.cos((s - 0.9) * 4.2)); p.drop -= b; p.rEy -= b; p.lEy -= b; }
      p.fire = s < 1.95 ? 2.4 : s < 2.8 ? lerp(2.4, 1.4, (s - 1.95) / 0.85) : s < 3.12 ? lerp(1.4, 2.6, (s - 2.8) / 0.32) : lerp(2.6, 0.6, clamp((s - 3.12) / 0.8, 0, 1));
      if (s >= 3.5 && s < 3.66) p.gls = s < 3.55 || s > 3.61 ? 1 : 2;
      return {};
    },
    cues: [
      [0, (V, v, t) => {
        flashAt = STORM.map(b => t + b[0]).concat([t + D + 0.52, t + D + 0.7]);
        Fx.kind('rvCloud', { x: v.u.x, y: v.u.y + CLOUD, w: 210, t0: t, life: D + 1.6, lit: T => Math.max(0, ...flashAt.map(f => T >= f && T < f + 0.12 ? 0.6 : T >= f - 0.25 && T < f ? 0.12 : 0)) });
        Sfx.play('rvThunder', 0.05); V.lights.push({ x: v.u.x, y: v.u.y + CLOUD + 20, r: 120, col: [120, 90, 140], a: 0.2, t0: t, life: D });
      }],
      ...STORM.map(([s, dx], i) => [s, (V, v, t) => {
        const x = v.u.x + dx, y = v.u.y + (i % 3 - 1) * 6, big = i / STORM.length;
        Fx.kind('trBolt', { bolts: [[x + (hash2(i, 1, 90) - 0.5) * 30, v.u.y + CLOUD + 10, x, y]], seed: 400 + i, sp: 0.9, pal: RV_EL, forks: 0.45, floorY: y + 2, max: i > 6 ? 3 : 2, t0: t, life: 0.3 });
        if (i % 2 === 0) Fx.kind('rvScorch', { x, y: y + 1, t0: t, life: 0.9 + big, floor: true });
        Fx.sparks({ x, y: y - 3, dx: 0, dy: -1, n: 6 + i, speed: 110, t0: t, tones: RV_TONES });
        V.lights.push({ x, y: y - 20, r: 40 + 30 * big, col: [255, 236, 180], a: 0.25 + 0.15 * big, t0: t, life: 0.12 });
        V.shake = { t0: t, amp: 1 + 3 * big, down: true, len: 0.2 };
        Sfx.play(i % 3 === 0 ? 'rvThunder' : 'rvZap', 0); if (i % 2) Sfx.play('rvCrack', 0.02);
      }]),
      // the cloud lights up all at once; a breath of quiet before it
      [D + 0.35, (V, v, t) => { Sfx.play('rvIgnite'); Fx.kind('rvArrMark', { x: v.u.x, y: v.u.y + 1, t0: t, life: 0.4, floor: true }); }],
      [D + 0.52, (V, v, t) => {
        const x = v.u.x, y = v.u.y;
        Fx.kind('rvSkyCol', { x, y0: y + CLOUD, y1: y, w: 9, ride: v, t0: t, life: 0.3 });
        V.lights.push({ x, y: y - 60, r: 160, col: [255, 244, 214], a: 0.4, t0: t, life: 0.2 });
      }],
      // the great bolt lands: everything bigger than the storm's
      [D + 0.7, (V, v, t) => {
        const x = v.u.x, y = v.u.y;
        Fx.kind('rvSkyCol', { x, y0: y + CLOUD, y1: y, w: 16, t0: t, life: 0.45 });
        Fx.kind('trBolt', { bolts: [[x - 40, y + CLOUD + 10, x - 4, y], [x + 36, y + CLOUD + 6, x + 4, y - 4], [x - 70, y + CLOUD + 20, x - 50, y + 2], [x + 76, y + CLOUD + 16, x + 58, y]], seed: 470, sp: 0.7, pal: RV_EL, forks: 0.6, floorY: y + 3, t0: t, life: 0.5 });
        Fx.ring({ x, y, t0: t, r0: 10, r1: 190, life: 0.65, tones: RV_TONES.slice(0, 3) });
        Fx.ring({ x, y, t0: t + 0.08, r0: 6, r1: 120, life: 0.5, tones: RV_TONES.slice(0, 3) });
        Fx.kind('trCrawl', { x0: x, x1: x - 150, y: y + 2, dur: 0.3, big: true, seed: 751, pal: RV_EL, t0: t + 0.04, life: 0.6 });
        Fx.kind('trCrawl', { x0: x, x1: x + 150, y: y + 2, dur: 0.3, big: true, seed: 757, pal: RV_EL, t0: t + 0.04, life: 0.6 });
        Fx.sparks({ x, y: y - 10, dx: 0, dy: -1, n: 50, speed: 260, t0: t, tones: RV_TONES });
        for (const d of [-1, 1]) Fx.dust({ x: x + d * 20, y, dir: d, n: 14, t0: t });
        V.lights.push({ x, y: y - 40, r: 420, col: [255, 250, 235], a: 0.7, t0: t, life: 0.16 });
        V.shake = { t0: t, amp: 9, down: true, len: 0.6 };
        Sfx.play('rvThunder', 0.04); Sfx.play('rvBoom', 0.08);
      }],
    ].concat(A0.cues.filter(c => c[0] >= 0.52 && c[0] <= 0.7).map(c => [c[0] + D, c[1]]), [
      // his head comes up: his eyes flash
      [D + 2.2, (V, v, t) => { Sfx.play('rvGlint'); Sfx.play('rvZap', 0.05); V.lights.push({ follow: v, r: 40, col: [255, 240, 200], a: 0.4, t0: t, life: 0.25 });
        Fx.star({ x: v.x - 4, y: v.y - 34, t0: t, size: 6, life: 0.14 }); }],
      // up, the blade ripped out of the floor
      [D + 2.85, (V, v, t) => { const x = v.u.x + V.dirOf(v.u) * 12, y = v.u.y; Sfx.play('rvCrack'); Sfx.play('rvSwish', 0.04);
        Fx.sparks({ x, y: y - 2, dx: 0, dy: -1, n: 14, speed: 140, t0: t, tones: RV_TONES }); Fx.dust({ x, y, dir: V.dirOf(v.u), n: 5, t0: t });
        Fx.kind('trBolt', { bolts: [[x, y - 14, x - 6, y + 1], [x, y - 14, x + 8, y]], seed: 181, sp: 1.2, pal: RV_EL, thin: true, max: 2, floorY: y + 2, t0: t, life: 0.25 }); }],
      // the whip: lightning thrown out over the floor at the hero
      [D + 3.12, (V, v, t) => { const x = v.u.x, y = v.u.y, d = V.dirOf(v.u);
        Sfx.play('rvSwish'); Sfx.play('rvZap', 0.02); Sfx.play('rvThunder', 0.06);
        Fx.kind('trCrawl', { x0: x + d * 14, x1: x + d * 150, y: y + 1, dur: 0.28, big: true, seed: 771, pal: RV_EL, t0: t, life: 0.55 });
        Fx.sparks({ x: x + d * 16, y: y - 18, dx: d, dy: -0.3, n: 18, speed: 200, t0: t, tones: RV_TONES });
        V.lights.push({ follow: v, r: 70, col: [255, 236, 180], a: 0.35, t0: t, life: 0.3 }); V.shake = { t0: t, amp: 3, len: 0.3 }; }],
      // pointed at him, and his call
      [D + 3.4, (V, v, t) => { V.num(v.u, null, 0, "LET'S GO!", 'taken', t, { by: v.u }); Sfx.play('rvCall'); Sfx.play('rvGlint', 0.12);
        V.lights.push({ follow: v, r: 60, col: [255, 236, 180], a: 0.32, t0: t, life: 0.4 }); }],
    ]),
  });
}

FALL.rival = {
  len: 3.4, lie: 1.6,
  keys: [[0, 'hurt'], [0.34, 'fbStag', 0.34, 'out'], [0.62, 'fbCatch', 0.26, 'in'], [0.95, 'fbCatchF', 0.3, 'out'], [1.34, 'fbLaugh', 0.36],
    [1.62, 'fbUp', 0.26, 'out'], [1.86, 'fbUpH', 0.2], [2.32, 'fbSit', 0.46, 'in'], [2.44, 'fbSitB', 0.12, 'out'], [2.62, 'fbSit', 0.18], [3.0, 'fbSitL', 0.36]],
  at(v, s, p) {
    // knocked back a step and a half, and stays there
    const dx = Math.round(9 * easeOut(clamp(s / 0.55, 0, 1))) * (v.u.side === 'enemy' ? 1 : -1);
    // breathing hard on his knee, then the shoulders shake: he's laughing
    const q = Math.floor(s * 30);
    if (s > 0.95 && s < 1.3) { const b = Math.round(Math.sin(s * 14)); p.rEy += b; p.lEy += b; p.drop += b > 0 ? 1 : 0; }
    if (s > 1.3 && s < 1.6 && q % 4 < 2) { p.rEy -= 1; p.lEy -= 1; p.tip -= 2; }
    // the lightning has left him: the blade's light low from here
    if (s > 1.78) p.fire = Math.min(p.fire, 0.2);
    // sat, head back, laughing: the head and shoulders shake
    if (s > 2.7) { const k = q % 6 < 3; p.tip += k ? -3 : 1; p.drop += k ? 0 : 1; p.rEy += k ? 0 : 1; }
    return { dx };
  },
  cues: [
    [0.08, (V, v, t) => { Fx.dust({ x: v.x + 6, y: v.y, dir: 1, n: 5, t0: t }); Sfx.play('rvStep'); }],
    [0.36, (V, v, t) => { Fx.dust({ x: v.x + 4, y: v.y, dir: 1, n: 4, t0: t }); Sfx.play('rvStep'); }],
    // the blade into the floor, catching him
    [0.62, (V, v, t) => {
      const x = v.x + V.dirOf(v.u) * 12, y = v.y;
      Sfx.play('rvStamp'); Sfx.play('rvCrack', 0.02);
      Fx.sparks({ x, y: y - 2, dx: -V.dirOf(v.u), dy: -0.8, n: 12, speed: 140, t0: t, tones: RV_TONES });
      Fx.kind('trBolt', { bolts: [[x, y - 10, x - 10, y + 1], [x, y - 10, x + 12, y]], seed: 191, sp: 1.1, pal: RV_EL, thin: true, max: 2, floorY: y + 2, t0: t, life: 0.3 });
      V.shake = { t0: t, amp: 2, down: true, len: 0.18 };
    }],
    // all the lightning left in him goes up out of the blade, into the sky
    [1.74, (V, v, t) => {
      const B = v.rvBlade, dir = V.dirOf(v.u);
      const tx = B ? (v.flip ? v.x - B.b.x - 0.5 : v.x + B.b.x) : v.x + dir * 4, ty = B ? v.y + (v.lift || 0) + B.b.y : v.y - 70;
      Sfx.play('rvThunder'); Sfx.play('rvBoom', 0.03);
      Fx.kind('trBolt', { bolts: [[tx, ty, tx + 6, ty - 300], [tx, ty, tx - 16, ty - 260], [tx, ty, tx + 22, ty - 230]], seed: 201, sp: 0.6, pal: RV_EL, forks: 0.5, t0: t, life: 0.75 });
      Fx.kind('rvSkyCol', { x: tx, y0: ty, y1: ty - 320, w: 5, t0: t, life: 0.4 });
      Fx.star({ x: tx, y: ty, t0: t, size: 9, life: 0.14 });
      Fx.sparks({ x: tx, y: ty, dx: 0, dy: 1, n: 18, speed: 120, t0: t, tones: RV_TONES });
      Fx.ring({ x: v.x, y: v.y, t0: t, r0: 6, r1: 60, life: 0.45, tones: RV_TONES.slice(0, 3) });
      V.lights.push({ x: tx, y: ty - 40, r: 100, col: [255, 244, 214], a: 0.32, t0: t, life: 0.24 });
      V.shake = { t0: t, amp: 4, len: 0.35 };
    }],
    // down on the ground
    [2.34, (V, v, t) => { Sfx.play('rvLand'); Fx.dust({ x: v.x - 8, y: v.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.x + 8, y: v.y, dir: 1, n: 6, t0: t }); }],
    [2.62, (V, v, t) => { V.num(v.u, null, 0, 'HA HA HA!', 'taken', t, { by: v.u }); }],
  ],
};

// ---------------------------------------------------------------- he is the rival now (act2.js drew the stand-in)
ART.rival = ART.rivalGC;
