'use strict';
// The duelist (v0.26.0): the party's third fighter, quick and precise. Built from the first look drafts
// (docs/look/duelist/, 2026-12-05), which the user had not yet chosen between: look A is the default here (a
// violet sash with long ends; DUEL.look = 'B' gives the half cape). A slim young man in a white half-mask
// with a violet line through one eye, short swept black hair with a thin braid and a violet bead, a fitted
// violet-black coat with silver buttons and two long tails, a long rapier with a violet edge, and a short
// parrying dagger held reversed in his off hand. Dark body, one block of deep violet.
//
//   1-5 hair   a s S skin   m M mask   Z the violet line   e i eye and iris   c C d D coat   v V W X violet
//   n N silver
//
// His poses use the shared channels (js/cast.js): wa the rapier's angle, wb the dagger's, wk 0 puts the
// dagger away.

const DUEL = { look: 'A', hip: 14.6, pal: {
  1: '#06050b', 2: '#12101c', 3: '#232034', 4: '#403a62', 5: '#8882bc',
  a: '#8e5e56', s: '#d2a088', S: '#f0cab0', e: '#140a1c', i: '#a08ad8',
  m: '#a8a4c0', M: '#f6f4ff', Z: '#9a3cf0',
  c: '#0a0816', C: '#1c1838', d: '#342c62', D: '#5e52aa',
  v: '#3a1470', V: '#6a2ac8', W: '#a060ff', X: '#e2ccff',
  n: '#6e6e88', N: '#eeeefc',
} };

DUEL.head = {
  masked: [
    '....1....1......',
    '..1.12.1221.....',
    '.12122233221....',
    '1.2233344332211.',
    '.122334554332221',
    '1223344544332221',
    '.122334434333221',
    '1122343323432321',
    '.12233M23MM32m21',
    '.1223MMZMMMMMm2.',
    '..122meeMMeemm1.',
    '..12smmZmmmmms..',
    '..1.assSSSSSs...',
    '.....asSSSSs....',
    '......asSSa.....',
    '.......aa.......',
  ],
  bare: [
    '....1....1......',
    '..1.12.1221.....',
    '.12122233221....',
    '1.2233344332211.',
    '.122334554332221',
    '1223344544332221',
    '.122334434333221',
    '1122343323432321',
    '.12233S23SS32S21',
    '.1223sS22SS22s2.',
    '..122SeSSSSeSs1.',
    '..12ssiSSSSiSs..',
    '..1.assSSSSSs...',
    '.....asSSSSs....',
    '......asSSa.....',
    '.......aa.......',
  ],
};

// the coat from the collar to the hips: A has a violet sash at the waist, B a black belt with a silver buckle
DUEL.torso = [
  '......CdDC......',
  '.....CdVWdC.....',
  '...cCdDVWDdCc...',
  '..cCdDDdVDDdCc..',
  '..cCdDdCNCdDCc..',
  '..cCdDdCCCdDCc..',
  '...cCdDCNCdCc...',
  '...cCdDCCCdCc...',
  '...cCdDCNCdCc...',
  '....cCdCCdCc....',
  '....vVWWXWVv....',
  '....vVVWWVVv....',
  '...cCdDCcCdCc...',
  '...cCdDc.cdCc...',
];
DUEL.belt = ['....ccCCNNCcc...', '....cccCnnccc...'];

DUEL.ramps = {
  coat: ['#0a0816', '#1c1838', '#342c62', '#5e52aa'],
  coatF: ['#05040b', '#0e0c1e', '#1b1736', '#322a60'],
  violet: ['#3a1470', '#6a2ac8', '#a060ff', '#e2ccff'],
  violetF: ['#280e50', '#4a1c92', '#7440c8', '#b090f0'],
  leg: ['#06060c', '#12121e', '#22223a', '#3c3c5c'],
  legF: ['#040408', '#0c0c16', '#18182a', '#2a2a44'],
  boot: ['#030306', '#0c0b14', '#1c1a2a', '#44425e'],
  glove: ['#050508', '#100f1a', '#201e30', '#4a4868'],
  hair: ['#06050b', '#12101c', '#232034', '#403a62'],
  steel: ['#5a3ab0', '#a890f0', '#eee8ff', '#ffffff'],
  silver: ['#4e4e68', '#9a9ab4', '#e0e0f2', '#ffffff'],
};
const DUEL_SMEAR = ['#ffffff', '#e2ccff', '#a060ff', '#3a1470'];
const DUEL_BLADE = 27;

// ---------------------------------------------------------------- poses
const DUEL_POSES = (function () {
  const P = {}, at = { adv: 1 };
  // at ease: upright, the point held low before him, the dagger hand behind his back
  P.idle = castPose({});
  P.home = castPose({});
  // on guard (his turn): sunk on bent knees, the weight back, the point at the enemy's eyes, the dagger raised behind
  P.ready = castPose({ ff: 8, fb: -6, drop: 2, lean: -1, rEx: 1, rEy: -17, rHx: 7, rHy: -19, wa: -7, lEx: -6, lEy: -19, lHx: -10, lHy: -23, wb: 150 });
  P.settle = castPose(Object.assign({}, P.ready, at, { rHx: 5, rHy: -17, wa: 6, drop: 1 }));
  P.slip = castPose(Object.assign({}, P.ready, at, { lean: -3, rHx: 2, rHy: -15, wa: 30, drop: 2, tip: -6 }));
  // (v0.48.0) Item: the free hand drawn back, then a bottle thrown up and forward to whoever it's for
  P.tossW = castPose(Object.assign({}, P.ready, at, { lean: -2, drop: 1, lEx: -7, lEy: -17, lHx: -12, lHy: -15 }));
  P.toss = castPose(Object.assign({}, P.ready, at, { lean: 2, lEx: 6, lEy: -21, lHx: 11, lHy: -27, rHx: 4, rHy: -16, wa: 20 }));
  P.tossF = castPose(Object.assign({}, P.ready, at, { lean: 1, lEx: 6, lEy: -19, lHx: 11, lHy: -22, rHx: 5, rHy: -17, wa: 14 }));
  // the salute: heels together, the blade raised upright before his face
  P.salute = castPose({ ff: 2, fb: -2, rEx: -1, rEy: -17, rHx: 4, rHy: -21, wa: -84, lEx: 0, lEy: -17, lHx: -4, lHy: -13 });
  // the half bow he is always making: the blade swept out behind, his free hand at his chest
  P.bow = castPose({ ff: 3, fb: -3, drop: 1, lean: 5, tip: 16, rEx: -6, rEy: -16, rHx: -10, rHy: -12, wa: 196, lEx: 5, lEy: -16, lHx: 2, lHy: -18, wk: 0 });
  // the advance: skimming over on the balls of his feet, the point leading
  P.dash = castPose(Object.assign({}, at, { ff: 10, fb: -9, drop: 3, lean: 4, tip: 6, rEx: 2, rEy: -19, rHx: 9, rHy: -19, wa: -3, lEx: -6, lEy: -19, lHx: -12, lHy: -18, wb: 170 }));
  // a thrust: the arm cocked back to the ear, then one line from the back heel to the point; and its two
  // cousins, low under the guard and high over it
  P.thG = castPose(Object.assign({}, at, { ff: 7, fb: -6, drop: 3, lean: -2, rEx: -6, rEy: -20, rHx: 1, rHy: -21, wa: -4, lEx: -5, lEy: -19, lHx: -9, lHy: -22, wb: 150 }));
  P.th = castPose(Object.assign({}, at, { ff: 14, fb: -11, drop: 5, lean: 4, tip: 8, rEx: 6, rEy: -21, rHx: 12, rHy: -21, wa: 0, lEx: -7, lEy: -19, lHx: -13, lHy: -17, wb: 165 }));
  P.thF = castPose(Object.assign({}, P.th, { rHx: 11, lean: 3, drop: 4, ff: 13 }));
  P.thLoG = castPose(Object.assign({}, at, { ff: 8, fb: -6, drop: 4, lean: -1, rEx: -5, rEy: -15, rHx: 1, rHy: -14, wa: 4, lEx: -5, lEy: -19, lHx: -9, lHy: -22, wb: 150 }));
  P.thLo = castPose(Object.assign({}, at, { ff: 14, fb: -11, drop: 6, lean: 5, tip: 12, rEx: 6, rEy: -16, rHx: 12, rHy: -15, wa: 6, lEx: -7, lEy: -19, lHx: -13, lHy: -19, wb: 170 }));
  P.thLoF = castPose(Object.assign({}, P.thLo, { rHx: 11, drop: 5 }));
  P.thHiG = castPose(Object.assign({}, at, { ff: 7, fb: -6, drop: 2, lean: -2, rEx: -5, rEy: -25, rHx: 0, rHy: -27, wa: -10, lEx: -5, lEy: -18, lHx: -9, lHy: -19, wb: 140 }));
  P.thHi = castPose(Object.assign({}, at, { ff: 13, fb: -10, drop: 4, lean: 4, tip: 4, rEx: 6, rEy: -25, rHx: 12, rHy: -26, wa: -10, lEx: -7, lEy: -18, lHx: -13, lHy: -15, wb: 160 }));
  P.thHiF = castPose(Object.assign({}, P.thHi, { rHx: 11, drop: 3 }));
  // a falling cut: the blade whipped up behind his head and down across
  P.cutG = castPose(Object.assign({}, at, { ff: 7, fb: -6, drop: 2, lean: -2, tip: -6, rEx: -5, rEy: -25, rHx: -2, rHy: -29, wa: -125, lEx: 5, lEy: -18, lHx: 8, lHy: -21, wb: -60 }));
  P.cut = castPose(Object.assign({}, at, { ff: 12, fb: -9, drop: 4, lean: 4, tip: 8, rEx: 5, rEy: -20, rHx: 11, rHy: -17, wa: 32, lEx: -6, lEy: -19, lHx: -12, lHy: -20, wb: 160 }));
  P.cutF = castPose(Object.assign({}, P.cut, { rHx: 9, rHy: -13, wa: 58, lean: 5 }));
  // a rising cut: from the back hip up through
  P.upG = castPose(Object.assign({}, at, { ff: 8, fb: -6, drop: 5, lean: 2, tip: 8, rEx: -6, rEy: -15, rHx: -4, rHy: -11, wa: 150, lEx: 5, lEy: -17, lHx: 8, lHy: -19, wb: -40 }));
  P.up = castPose(Object.assign({}, at, { ff: 12, fb: -9, drop: 2, lean: 2, tip: -6, rEx: 5, rEy: -24, rHx: 10, rHy: -27, wa: -52, lEx: -6, lEy: -18, lHx: -12, lHy: -16, wb: 170 }));
  P.upF = castPose(Object.assign({}, P.up, { rHx: 8, rHy: -29, wa: -78, lean: 1 }));
  // the flat sweep through a rank of them: wound round the back shoulder, then all the way across
  P.swG = castPose(Object.assign({}, at, { ff: 8, fb: -6, drop: 3, lean: -3, rEx: -7, rEy: -21, rHx: -9, rHy: -23, wa: 190, lEx: 5, lEy: -18, lHx: 9, lHy: -20, wb: -30 }));
  P.sw = castPose(Object.assign({}, at, { ff: 13, fb: -10, drop: 5, lean: 5, tip: 6, rEx: 6, rEy: -19, rHx: 12, rHy: -18, wa: 12, lEx: -7, lEy: -19, lHx: -13, lHy: -21, wb: 180 }));
  P.swF = castPose(Object.assign({}, P.sw, { rHx: 9, rHy: -15, wa: 62, lean: 6 }));
  // the feint: a false start (the body goes, the blade doesn't), then the real thrust
  P.feint = castPose(Object.assign({}, at, { ff: 11, fb: -7, drop: 4, lean: 3, rEx: -2, rEy: -18, rHx: 4, rHy: -19, wa: -20, lEx: -5, lEy: -19, lHx: -9, lHy: -22, wb: 150 }));
  // the finisher (Coup): the blade drawn right back along his cheek, a held breath, and through
  P.coupG = castPose(Object.assign({}, at, { ff: 6, fb: -7, drop: 4, lean: -4, tip: -4, rEx: -8, rEy: -22, rHx: -3, rHy: -24, wa: -2, lEx: 5, lEy: -19, lHx: 10, lHy: -22, wb: -70 }));
  P.coup = castPose(Object.assign({}, at, { ff: 15, fb: -12, drop: 6, lean: 6, tip: 10, rEx: 7, rEy: -21, rHx: 13, rHy: -21, wa: 0, lEx: -8, lEy: -19, lHx: -14, lHy: -18, wb: 175 }));
  P.coupF = castPose(Object.assign({}, P.coup, { rHx: 12, drop: 5 }));
  // answers to an enemy's blow: the dagger thrown up to parry, the rapier held back; braced deeper; a hop
  // back; hurt (thrown back, head back, arms flung); the counter (a thrust off the parry)
  P.guard = castPose({ ff: 6, fb: -5, drop: 2, lean: -1, rEx: -5, rEy: -17, rHx: -1, rHy: -19, wa: -50, lEx: 6, lEy: -19, lHx: 10, lHy: -23, wb: -75 });
  P.braced = castPose(Object.assign({}, P.guard, { drop: 4, lean: -2, lHy: -21 }));
  P.hop = castPose({ ff: 3, fb: -4, drop: 0, lean: -3, tip: -6, rEx: -7, rEy: -20, rHx: -10, rHy: -24, wa: -100, lEx: 6, lEy: -20, lHx: 10, lHy: -22, wb: -40 });
  P.hurt = castPose({ ff: 4, fb: -5, drop: 2, lean: -4, tip: -14, rEx: -8, rEy: -16, rHx: -12, rHy: -13, wa: 140, lEx: 5, lEy: -14, lHx: 9, lHy: -11, wb: 60 });
  P.counter = castPose(Object.assign({}, P.th, { adv: 0 }));
  P.hfDraw = castPose(Object.assign({}, P.thG, { adv: 0 }));
  P.hfCoil = castPose(Object.assign({}, P.coupG, { adv: 0 }));
  P.cutC = castPose(Object.assign({}, P.coup, { adv: 0 }));
  P.followC = castPose(Object.assign({}, P.coupF, { adv: 0 }));
  // braced on his turn: both points forward, behind the dagger
  P.bracing = castPose({ ff: 7, fb: -6, drop: 3, lean: 0, rEx: -4, rEy: -17, rHx: 1, rHy: -17, wa: -30, lEx: 6, lEy: -18, lHx: 11, lHy: -20, wb: -20 });
  // down: on one knee, the blade lying before him, head bowed
  // (v0.27.0) the mask comes off after a finished string: his free hand up to it, then flicked away and out
  // with his head tossed back ("wacha!"), then the hand on his hip and a grin; the point down at his side
  P.maskA = castPose(Object.assign({}, at, { ff: 4, fb: -4, drop: 1, lean: 0, tip: -2, rEx: 3, rEy: -16, rHx: 7, rHy: -14, wa: 60, lEx: 5, lEy: -24, lHx: 4, lHy: -30, wb: 100 }));
  P.maskB = castPose(Object.assign({}, at, { ff: 4, fb: -4, drop: 0, lean: -2, tip: 6, rEx: 3, rEy: -16, rHx: 7, rHy: -14, wa: 64, lEx: -6, lEy: -26, lHx: -13, lHy: -32, wb: 150 }));
  P.maskC = castPose(Object.assign({}, at, { ff: 3, fb: -3, drop: 0, lean: -1, tip: -4, rEx: 3, rEy: -16, rHx: 7, rHy: -14, wa: 68, lEx: -7, lEy: -16, lHx: -4, lHy: -12, wb: 120 }));
  // (v0.28.1) the mask, at home, a few seconds of its own (the user: "take his mask off AFTER he gets back ... swing
  // his arm off to the side and then put the mask on from that, and then taking it [off] can be the same but
  // reverse"). Off: the far hand to the mask (mkFace), pulled away with the head tossed back (mkPull), the arm swung
  // out wide behind him with the mask in it (mkSwing), held (mkHold). On: the same backwards. The dagger is put away.
  P.mkFace = castPose({ ff: 3, fb: -3, drop: 0, lean: -1, tip: 2, rEx: 2, rEy: -15, rHx: 6, rHy: -12, wa: 70, lEx: 4, lEy: -24, lHx: 3, lHy: -30, wb: 100, wk: 0 });
  P.mkPull = castPose(Object.assign({}, P.mkFace, { lean: -2, tip: -8, lEx: 6, lEy: -26, lHx: 9, lHy: -29 }));
  P.mkSwing = castPose({ ff: 6, fb: -4, drop: 1, lean: -1, tip: -6, rEx: 2, rEy: -15, rHx: 6, rHy: -12, wa: 72, lEx: -8, lEy: -22, lHx: -16, lHy: -20, wb: 160, wk: 0 });
  P.mkHold = castPose(Object.assign({}, P.mkSwing, { lHy: -18, tip: -4, drop: 0 }));
  // (v0.28.2) whole-body attacks for building Marks (the user: "i dont like the poke poke style, make his attacks be
  // cool and flashy even when apply marks, like put his whole body into it"). Each has its own gather outline:
  //   the pirouette: wound up low with the blade round behind him (spG), up on his toes with the blade straight up
  //     as he turns through (spMid), then one wide flat cut, the far arm flung back (sp), swept on across (spF);
  P.spG = castPose(Object.assign({}, at, { ff: 6, fb: -8, drop: 5, lean: -3, tip: -4, rEx: -4, rEy: -18, rHx: -10, rHy: -17, wa: 195, lEx: 4, lEy: -18, lHx: 7, lHy: -14, wb: -20 }));
  P.spMid = castPose(Object.assign({}, at, { ff: 3, fb: -2, drop: 0, lean: 0, tip: 0, rEx: -1, rEy: -23, rHx: 2, rHy: -28, wa: -95, lEx: 1, lEy: -20, lHx: 2, lHy: -24, wb: -90 }));
  P.sp = castPose(Object.assign({}, at, { ff: 14, fb: -11, drop: 5, lean: 6, tip: 6, rEx: 7, rEy: -20, rHx: 14, rHy: -19, wa: 8, lEx: -8, lEy: -20, lHx: -15, lHy: -22, wb: 200 }));
  P.spF = castPose(Object.assign({}, P.sp, { rHx: 9, rHy: -15, wa: 62, lean: 7, drop: 6 }));
  //   the rising crescent: sunk low, the blade trailing behind his hip (riG), cut up through into a hop (ri, riF);
  P.riG = castPose(Object.assign({}, at, { ff: 8, fb: -7, drop: 7, lean: 3, tip: 6, rEx: -5, rEy: -13, rHx: -6, rHy: -8, wa: 165, lEx: 5, lEy: -17, lHx: 9, lHy: -21, wb: -40 }));
  P.ri = castPose(Object.assign({}, at, { air: 7, ff: 8, fb: -5, drop: 0, lean: 1, tip: -8, rEx: 5, rEy: -25, rHx: 10, rHy: -30, wa: -62, lEx: -6, lEy: -18, lHx: -13, lHy: -14, wb: 170 }));
  P.riF = castPose(Object.assign({}, P.ri, { air: 11, rHx: 6, rHy: -33, wa: -105, tip: -10 }));
  //   the flèche: coiled back like a spring, the far arm up (flG), then the whole body flung along the blade (fl);
  P.flG = castPose(Object.assign({}, at, { ff: 9, fb: -10, drop: 6, lean: -4, tip: -6, rEx: -7, rEy: -19, rHx: -2, rHy: -22, wa: -6, lEx: 4, lEy: -21, lHx: 8, lHy: -27, wb: -60 }));
  P.fl = castPose(Object.assign({}, at, { ff: 19, fb: -14, drop: 7, lean: 10, tip: 10, rEx: 9, rEy: -19, rHx: 16, rHy: -18, wa: 6, lEx: -9, lEy: -18, lHx: -16, lHy: -14, wb: 190 }));
  P.flF = castPose(Object.assign({}, P.fl, { rHx: 15, drop: 6, lean: 9 }));
  //   the leaping cut: a crouch (lpCr), up into the air coiled, the blade over and behind his head (lpG), and down
  //   with it as he lands (lp, lpF)
  P.lpCr = castPose(Object.assign({}, at, { ff: 8, fb: -7, drop: 7, lean: 4, tip: 6, rEx: -5, rEy: -14, rHx: -8, rHy: -10, wa: 170, lEx: 5, lEy: -16, lHx: 8, lHy: -12, wb: -30 }));
  P.lpG = castPose(Object.assign({}, at, { air: 16, ff: 5, fb: -5, drop: 3, lean: -4, tip: -6, rEx: -4, rEy: -27, rHx: -4, rHy: -32, wa: -140, lEx: 5, lEy: -22, lHx: 10, lHy: -26, wb: -60 }));
  P.lp = castPose(Object.assign({}, at, { air: 0, ff: 14, fb: -11, drop: 7, lean: 7, tip: 8, rEx: 6, rEy: -18, rHx: 12, rHy: -11, wa: 48, lEx: -8, lEy: -19, lHx: -14, lHy: -24, wb: 200 }));
  P.lpF = castPose(Object.assign({}, P.lp, { rHx: 10, rHy: -8, wa: 66, drop: 7 }));
  // (v0.29.0) a fencer crossed with a figure skater (the user: "i want his swings to be inherently different from the
  // hero, so maybe more of a fencer? but stylish, like a fencer mixed with an ice figure skater where they do spins
  // and such"). The hero hews in big arcs; he glides, spins and thrusts, the whole body in one line.
  //   the glissade: coiled low, sliding in (glG), then out along the blade on one leg, the other raised high behind
  //     him in an arabesque, the far arm swept back (gl, glF)
  P.glG = castPose({ adv: 0.84, ff: 5, fb: -6, drop: 5, lean: 2, tip: 2, rEx: -5, rEy: -18, rHx: 1, rHy: -19, wa: -6, lEx: -5, lEy: -19, lHx: -9, lHy: -17, wb: 160 });
  P.gl = castPose(Object.assign({}, at, { ff: 3, fb: -17, fby: 13, drop: 1, lean: 4, tip: 2, rEx: 8, rEy: -23, rHx: 16, rHy: -23, wa: -2, lEx: -9, lEy: -23, lHx: -17, lHy: -24, wb: 196 }));
  P.glF = castPose(Object.assign({}, P.gl, { fby: 12, rHx: 15, lean: 3, lHy: -25 }));
  //   the pirouette: up on his toes, arms and blade held out wide (spA), turned (spB: the same, mirrored), arms
  //   pulled in to turn faster (spTk, spTkB), and out of it in one flat cut, the back foot lifting (spCut, spCutF)
  P.spA = castPose(Object.assign({}, at, { ff: 1, fb: 1, fby: 7, drop: -1, lean: 0, tip: 4, rEx: 6, rEy: -23, rHx: 13, rHy: -23, wa: -4, lEx: -7, lEy: -23, lHx: -14, lHy: -23, wb: 186 }));
  P.spB = castPose(Object.assign({}, P.spA, { fl: 1, rHy: -24, lHy: -22 }));
  P.spTk = castPose(Object.assign({}, at, { ff: 1, fb: 1, fby: 7, drop: -1, lean: 0, tip: -6, rEx: 3, rEy: -21, rHx: 4, rHy: -25, wa: -86, lEx: -2, lEy: -21, lHx: 2, lHy: -23, wb: -80 }));
  P.spTkB = castPose(Object.assign({}, P.spTk, { fl: 1 }));
  P.spCut = castPose(Object.assign({}, at, { ff: 15, fb: -11, fby: 6, drop: 6, lean: 8, tip: 8, rEx: 7, rEy: -20, rHx: 15, rHy: -20, wa: 4, lEx: -8, lEy: -21, lHx: -15, lHy: -25, wb: 200 }));
  P.spCutF = castPose(Object.assign({}, P.spCut, { rHx: 11, rHy: -16, wa: 44, fby: 7, lean: 7 }));
  //   the sit spin: down on one heel, the other leg out straight before him, the blade flat (siA, siB mirrored)
  P.siA = castPose(Object.assign({}, at, { ff: 13, fb: -3, drop: 9, lean: 4, tip: 4, rEx: 6, rEy: -16, rHx: 14, rHy: -16, wa: -2, lEx: 4, lEy: -14, lHx: 11, lHy: -13, wb: -4 }));
  P.siB = castPose(Object.assign({}, P.siA, { fl: 1 }));
  //   the ballestra: a coil (baG), a skimming hop in (baHop), and down into the deepest lunge, the far arm curled up
  //   behind him the fencer's way (ba, baF)
  P.baG = castPose(Object.assign({}, at, { adv: 0.8, ff: 6, fb: -6, drop: 5, lean: -2, tip: -2, rEx: -5, rEy: -19, rHx: 1, rHy: -21, wa: -4, lEx: -6, lEy: -23, lHx: -10, lHy: -28, wb: 150 }));
  P.baHop = castPose(Object.assign({}, at, { adv: 0.9, air: 11, ff: 6, fb: -4, drop: 2, lean: 2, tip: -2, rEx: -2, rEy: -20, rHx: 5, rHy: -21, wa: -3, lEx: -6, lEy: -24, lHx: -10, lHy: -29, wb: 160 }));
  P.ba = castPose(Object.assign({}, at, { ff: 18, fb: -14, drop: 8, lean: 7, tip: 6, rEx: 9, rEy: -21, rHx: 17, rHy: -21, wa: 0, lEx: -9, lEy: -20, lHx: -16, lHy: -18, wb: 196 }));
  P.baF = castPose(Object.assign({}, P.ba, { rHx: 16, drop: 7 }));
  //   the axel: a crouch (axCr), up and turning in the air with the blade held close (axA, axB mirrored, higher),
  //   and down on the front foot cutting, the back leg swept up behind and the arms flung wide (axL, axF)
  P.axCr = castPose(Object.assign({}, at, { ff: 7, fb: -6, drop: 7, lean: 3, tip: 4, rEx: -3, rEy: -16, rHx: 2, rHy: -15, wa: 20, lEx: -3, lEy: -17, lHx: 0, lHy: -16, wb: 120 }));
  P.axA = castPose(Object.assign({}, at, { air: 24, ff: 4, ffy: 7, fb: -1, fby: 2, drop: 3, lean: 0, tip: -6, rEx: 2, rEy: -21, rHx: 4, rHy: -24, wa: -85, lEx: 1, lEy: -21, lHx: 3, lHy: -23, wb: -80 }));
  P.axB = castPose(Object.assign({}, P.axA, { fl: 1, air: 30 }));
  P.axB2 = castPose(Object.assign({}, P.axA, { fl: 1, air: 28, ffy: 8, fby: 4 }));
  P.axA3 = castPose(Object.assign({}, P.axA, { air: 18, ffy: 5 }));
  P.axA2 = castPose(Object.assign({}, P.axA, { air: 32, rHy: -27, wa: -110 }));
  P.axL = castPose(Object.assign({}, at, { ff: 4, fb: -15, fby: 7, drop: 2, lean: 4, tip: 4, rEx: 8, rEy: -21, rHx: 15, rHy: -19, wa: 14, lEx: -9, lEy: -22, lHx: -16, lHy: -22, wb: 196 }));
  P.axF = castPose(Object.assign({}, P.axL, { fby: 9, rHx: 15, rHy: -21, wa: 2, lHy: -23, drop: 1 }));
  // (v0.29.0) the blink flurry of his finishers (the user: "omnislash type style move ... teleporting and slashing
  // at high speeds"). bk 0 is before the enemy, 1 as far behind it; fl turns him round. Each pass is a gather on one
  // side and, a blink later, the follow-through on the other: he has cut clean through.
  P.fxG = castPose(Object.assign({}, at, { bk: -0.05, ff: 8, fb: -9, drop: 7, lean: 3, tip: 4, rEx: -6, rEy: -15, rHx: -8, rHy: -11, wa: 165, lEx: 5, lEy: -18, lHx: 9, lHy: -21, wb: -40 }));
  P.fxT = castPose(Object.assign({}, at, { bk: 1.05, ff: 16, fb: -13, fby: 5, drop: 7, lean: 9, tip: 8, rEx: 8, rEy: -18, rHx: 16, rHy: -15, wa: 15, lEx: -9, lEy: -20, lHx: -16, lHy: -24, wb: 200 }));
  P.fxGb = castPose(Object.assign({}, P.fxG, { bk: 1.05, fl: 1 }));
  P.fxTb = castPose(Object.assign({}, P.fxT, { bk: -0.05, fl: 1 }));
  // high on one side, then low on the other: a cut down through it on the slant (and back the other way)
  P.fxHi = castPose(Object.assign({}, at, { bk: -0.05, air: 26, ff: 5, fb: -4, drop: 3, lean: -2, tip: -6, rEx: -3, rEy: -27, rHx: -3, rHy: -32, wa: -125, lEx: 5, lEy: -22, lHx: 10, lHy: -25, wb: -50 }));
  P.fxLo = castPose(Object.assign({}, at, { bk: 1.08, air: 0, ff: 11, fb: -10, drop: 9, lean: 8, tip: 10, rEx: 7, rEy: -15, rHx: 14, rHy: -10, wa: 50, lEx: -9, lEy: -21, lHx: -15, lHy: -27, wb: 200, fby: 3 }));
  P.fxHiB = castPose(Object.assign({}, P.fxHi, { bk: 1.05, fl: 1 }));
  P.fxLoB = castPose(Object.assign({}, P.fxLo, { bk: -0.08, fl: 1 }));
  // straight down on it from above (fxUp), and the rising cut out from under it (fxRise)
  P.fxUp = castPose(Object.assign({}, P.fxHi, { bk: 0.42, air: 36 }));
  P.fxDv = castPose(Object.assign({}, P.fxLo, { bk: 0.66, fby: 0, wa: 62 }));
  P.fxRise = castPose(Object.assign({}, at, { bk: -0.12, fl: 1, air: 12, ff: 8, fb: -5, drop: 0, lean: 1, tip: -8, rEx: 5, rEy: -25, rHx: 10, rHy: -30, wa: -62, lEx: -6, lEy: -18, lHx: -13, lHy: -14, wb: 170 }));
  // a point set into it from each side in turn (Expose): before it, behind it, from above
  P.fxPt = castPose(Object.assign({}, P.th, { bk: 0.06 }));
  P.fxPtB = castPose(Object.assign({}, P.thLo, { bk: 0.94, fl: 1 }));
  P.fxPtUp = castPose(Object.assign({}, at, { bk: 0.47, air: 32, ff: 2, fb: -3, drop: 4, lean: 3, tip: 12, rEx: 3, rEy: -18, rHx: 4, rHy: -12, wa: 88, lEx: -5, lEy: -24, lHx: -11, lHy: -30, wb: 200 }));
  // (v0.29.1, from the user's reference sheet) the flourish: standing tall, the blade whirled up over his head, the
  // free hand on his hip, chin up
  P.flour = castPose({ ff: 3, fb: -3, drop: 0, lean: -1, tip: -10, rEx: 4, rEy: -33, rHx: 7, rHy: -40, wa: -58, lEx: -7, lEy: -18, lHx: -3, lHy: -14, wb: 120 });
  P.flourB = castPose(Object.assign({}, P.flour, { rHx: 5, rHy: -37, wa: -150 }));
  // (v0.29.2) the same where he struck: a twirl of the blade overhead before he goes home (flA, flB), then the point
  // brought down before his face, a glint off it (flC)
  P.flA = castPose(Object.assign({}, P.flour, at));
  P.flB = castPose(Object.assign({}, P.flourB, at));
  P.flC = castPose(Object.assign({}, P.salute, at, { tip: -6, lean: -1 }));
  // Expose's last: the ballestra from close in (he stays in the slow motion's frame)
  P.xBaG = castPose(Object.assign({}, P.baG, { adv: 1, bk: -0.3 }));
  P.xBaHop = castPose(Object.assign({}, P.baHop, { adv: 1, bk: -0.12 }));
  // the last: drawn back (coupG), through and out the far side, his back to it (coupT), and the flick: the blade
  // snapped down and out to his side, chin up, the free hand on his hip, as every cut behind him gives way (coupFl)
  P.coupT = castPose(Object.assign({}, at, { bk: 1.12, ff: 17, fb: -13, fby: 6, drop: 7, lean: 9, tip: 8, rEx: 9, rEy: -21, rHx: 17, rHy: -21, wa: 0, lEx: -9, lEy: -20, lHx: -16, lHy: -16, wb: 195 }));
  // (v0.29.1, the user: "dash through and then kind of like stop himself, and then flick the sword and when the sword
  // flick finishes, it times with the explosion") still carried on past it (coupRun), digging in to stop, the front
  // heel ahead, leaning back against it, the free arm out (coupSk), coming up out of the skid (coupSt), the blade
  // brought up across him with the wrist cocked (coupFlG), and the flick down and out (coupFl)
  P.coupRun = castPose(Object.assign({}, at, { bk: 1.12, ff: 14, fb: -12, drop: 6, lean: 6, tip: 4, rEx: 8, rEy: -20, rHx: 15, rHy: -19, wa: 6, lEx: -9, lEy: -21, lHx: -16, lHy: -20, wb: 196 }));
  P.coupSk = castPose(Object.assign({}, at, { bk: 1.3, ff: 13, fb: -7, drop: 6, lean: -4, tip: -4, rEx: -6, rEy: -17, rHx: -9, rHy: -14, wa: 170, lEx: 4, lEy: -21, lHx: 11, lHy: -25, wb: -30 }));
  P.coupSt = castPose(Object.assign({}, P.coupSk, { ff: 7, fb: -5, drop: 2, lean: -1, tip: -2, lHx: 8, lHy: -20 }));
  // (the user: "flick the sword across the body") the blade held up and out before him (coupFlG), then whipped across
  // in front of his chest to the far side, the point down and behind him (coupFl). (The user: "the arm brought out
  // further than awkwardly curved at the elbow": both arms straight, the blade carrying on the arm's line.)
  P.coupFlG = castPose(Object.assign({}, at, { bk: 1.3, ff: 5, fb: -4, drop: 1, lean: 0, tip: -4, rEx: 2, rEy: -30, rHx: 7, rHy: -35, wa: -45, lEx: -5, lEy: -16, lHx: -2, lHy: -14, wb: 120 }));
  P.coupFl = castPose(Object.assign({}, at, { bk: 1.3, ff: 4, fb: -4, drop: 1, lean: -1, tip: -8, rEx: -8, rEy: -20, rHx: -13, rHy: -15, wa: 135, lEx: -5, lEy: -15, lHx: -2, lHy: -13, wb: 120 }));
  P.kneel = castPose({ ff: 6, fb: -5, drop: 7, lean: 4, tip: 16, rEx: 1, rEy: -13, rHx: 6, rHy: -11, wa: 8, lEx: 3, lEy: -14, lHx: 5, lHy: -10, wk: 0 });
  // the ultimate (Last Curtain): the salute, the bow, the thrusts above, and a last cut walked through them
  P.ulCall = castPose(Object.assign({}, P.salute));
  P.ulBow = castPose(Object.assign({}, P.bow));
  P.ulTurn = castPose(Object.assign({}, at, { ff: 5, fb: -4, drop: 1, lean: -2, tip: -8, rEx: -6, rEy: -22, rHx: -8, rHy: -27, wa: -110, lEx: 5, lEy: -17, lHx: 9, lHy: -17, wb: 20 }));
  P.ulFin = castPose(Object.assign({}, at, { ff: 13, fb: -10, drop: 5, lean: 6, tip: 10, rEx: 6, rEy: -18, rHx: 12, rHy: -14, wa: 40, lEx: -7, lEy: -19, lHx: -13, lHy: -22, wb: 190 }));
  P.ulFinF = castPose(Object.assign({}, P.ulFin, { rHx: 9, rHy: -11, wa: 70 }));
  return castPoses(P);
})();

function duelRig(p) {
  const G = castRig(DUEL, p);
  G.braidAt = { x: G.headX + 2, y: G.headY + 12 }; G.tailAt = { x: -3, y: G.hipY };
  G.capeAt = { x: G.sR.x, y: G.sR.y - 1 }; G.sashAt = { x: -4, y: G.hipY - 2 };
  return G;
}
// (the point never goes into the floor: a blade angled down past it is lifted until its tip clears)
const duelAng = (G, p) => {
  let ang = p.wa; const need = (-1.5 - G.hand.y) / DUEL_BLADE;
  if (Math.sin(ang * D2R) > need) { const lim = Math.asin(clamp(need, -1, 1)) / D2R; ang = Math.cos(ang * D2R) >= 0 ? lim : 180 - lim; }
  return ang;
};
// (v0.70.7) the hero's sword when he holds it (Crossfire): its length and tones
const DUEL_HSWL = 21, DUEL_HSW = { steel: ramp('#a8a4b8'), gold: ramp('#c08a3a'), grip: solid('#3a2418') };
const duelBlade = (G, p) => { const at = castAt(G.hand, duelAng(G, p)); return [at(1.5), at(DUEL_BLADE)]; };

ART.duelist = {
  rest: 'idle',
  poses: DUEL_POSES,
  face: { x: 1, y: -31 },
  hitY: 21,
  tall: 46,
  ghosts: true, ghostTint: '#5a2ab8',
  react: {
    riposte: castRiposte([[0, 'braced'], [0.07, 'guard'], [0.17, 'hfDraw'], [0.31, 'hfCoil'], [0.345, 'cutC'], [0.46, 'followC'], [0.66, 'ready'], [0.9, 'idle']]),
  },
  shoulder: p => duelRig(p).sR,
  // the rapier's edge from the guard to the point, for a pose
  edge(p) { return duelBlade(duelRig(p), p); },
  // (v0.70.7) the edge of a sword in his far hand at an angle (the pose's own if none)
  edgeL(p, ang) { const at = castAt(duelRig(p).handL, ang == null ? p.wb : ang); return [at(1.5), at(DUEL_HSWL)]; },
  draw(p, st, o = {}) {
    const ch = castRamps(DUEL), R = DUEL.R, G = duelRig(p), look = o.look || DUEL.look;
    const CL = o.cloth || clothRest(ART.duelist.cloth(p, 0));
    prBegin(-70, -92, 80, 14);
    if (o.smear) prSweep(s => ART.duelist.edge(poseMix(o.smear.from, p, s)), o.smear.tail, o.smear.tones || DUEL_SMEAR, o.smear.seed);
    // behind him: the cape (B), the far coat tail
    if (CL.cape) { prPart(); prRibbon(CL.cape, 3, 6.2, R.violet, { phase: 0.9 }); }
    prPart(); prRibbon(CL.tail2, 1.5, 2.4, look === 'A' ? R.violetF : R.coatF, { phase: 2.1 });
    // the far arm and the dagger, held reversed (the blade out of the heel of his fist)
    if (o.heroSword) {          // (v0.70.7) the hero's sword in his far hand (Crossfire): broad steel, a gold guard
      const at = castAt(G.handL, o.heroSword.ang == null ? p.wb : o.heroSword.ang);
      prPart(); prCap(at(-3.5), at(0.5), 0.8, 0.8, DUEL_HSW.grip);
      prPart(); prCap(at(1.5), at(DUEL_HSWL), 1.5, 0.6, DUEL_HSW.steel, 0.7); prLine(at(2.5), at(DUEL_HSWL - 1.5), DUEL_HSW.steel.h, true);
      prPart(); prLine(at(1.2, -3), at(1.2, 3), DUEL_HSW.gold.l); prLine(at(0.6, -2.5), at(0.6, 2.5), DUEL_HSW.gold.d);
    } else if (p.wk > 0.5) {
      const at = castAt(G.handL, p.wb);
      prPart(); prCap(at(1.5), at(8), 0.8, 0.5, R.steel, 0.6); prLine(at(2.5), at(7), R.steel.h, true);
      prPart(); prLine(at(0.6, -1.6), at(0.6, 1.6), R.silver.l);
    }
    castArm(G.sL, G.elL, G.handL, R.coatF, R.glove);
    // (v0.28.1) the mask in his far hand, while he takes it off or puts it on: white, a violet line across it
    if (o.maskHand) { const h = G.handL; prPart(); prEll({ x: h.x + 0.5, y: h.y - 1.5 }, 2.6, 1.6, R.silver, 0.6); prLine({ x: h.x - 1.6, y: h.y - 1.8 }, { x: h.x + 2.6, y: h.y - 1.8 }, R.violet.m); }
    // the legs: slim trousers into tall soft boots, the back leg first
    castLeg(G.back, R.legF, R.boot); castLeg(G.front, R.leg, R.boot);
    // the near coat tail, over the legs
    prPart(); prRibbon(CL.tail, 1.6, 2.6, R.coat, { phase: 0.4 });
    castTorso(DUEL, G, DUEL.torso.map((r, j) => (look === 'B' && (j === 10 || j === 11) ? DUEL.belt[j - 10] : r)), ch);
    // (A) the sash's knot at his near hip and its two long ends
    if (CL.sash) { prPart(); prRibbon(CL.sash2, 1.1, 1.7, R.violetF, { phase: 2.4 }); prPart(); prRibbon(CL.sash, 1.2, 2, R.violet, { phase: 1.1 }); prPart(); prEll(G.sashAt, 1.4, 1.3, R.violet); }
    // (v0.29.0) a back leg raised high behind him (an arabesque) shows over the coat tails
    if (p.fby > 6) castLeg(G.back, R.legF, R.boot);
    // the braid behind his ear, a violet bead at its end; then the head
    const B = CL.braid; prPart(); prChain(B, B.map((q, i) => 0.9 - i * 0.06), R.hair, 0.5);
    for (let i = 1; i < B.length - 1; i += 2) prDot(B[i], R.hair.h);
    prDot(B[B.length - 1], R.violet.l); prDot({ x: B[B.length - 1].x, y: B[B.length - 1].y + 1 }, R.violet.m);
    castHead(DUEL, G, DUEL.head[o.bare ? 'bare' : 'masked'], ch, p.tip);
    // the rapier: a long thin blade with a violet edge and a pale core, a silver cup and a bar across it
    const at = castAt(G.hand, duelAng(G, p));
    lookRapier(at, Looks.of('duelist') || WEAPON_LOOKS.duelNone);          // (v0.41.0) the rapier he wears (js/weapons.js)
    castArm(G.sR, G.elR, G.hand, R.coat, R.glove);
    // (v0.43.0) a glint: a little four-point star, white at its heart. gls runs it along the blade from guard to point,
    // eys pops one beside his eye. Their sizes (0..2) step, never scale.
    const star = (c, r) => {
      prPart(); prDot(c, R.steel.h);
      for (let d = 1; d <= r; d++) { const col = d === 1 ? R.steel.l : R.violet.h; for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) prDot({ x: c.x + dx, y: c.y + dy }, col); }
    };
    if (p.gls > 0) { const len = (Looks.of('duelist') || WEAPON_LOOKS.duelNone).len || DUEL_BLADE, f = p.gls % 1 || 1; star(at(3 + f * (len - 5), -0.5), Math.floor(p.gls)); }
    if (p.eys > 0) star({ x: Math.round(G.headX + 18), y: Math.round(G.headY + 9) }, Math.round(p.eys));
    sprKeep(st, true, o.tint, '#e8e0ff');
  },
  cloth(p, t) {
    const G = duelRig(p), fwd = clamp(p.lean / 5, 0, 1), deep = clamp(p.drop / 5, 0, 1);
    const c = {
      tail: { at: G.tailAt, dir: 104 + 40 * deep, n: 6, seg: 2.3, droop: 0.5, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3 + 3 * fwd },
      tail2: { at: { x: G.tailAt.x - 1, y: G.tailAt.y - 1 }, dir: 122 + 44 * deep, n: 6, seg: 2.4, droop: 0.45, K: 7, Z: 0.4, wave: 2 + 4 * fwd, wf: 3.6 + 3 * fwd },
      braid: { at: G.braidAt, dir: 104 + 30 * fwd + p.tip, n: 8, seg: 2.1, droop: 0.6, K: 8, Z: 0.4, wave: 1, wf: 2 },
    };
    if (DUEL.look === 'B') c.cape = { at: G.capeAt, dir: 112 + 40 * deep + 10 * fwd, n: 9, seg: 2.6, droop: 0.5, K: 7, Z: 0.4, wave: 3 + 5 * fwd, wf: 3 + 3 * fwd };
    else {
      c.sash = { at: G.sashAt, dir: 100 + 46 * deep, n: 6, seg: 2.2, droop: 0.4, K: 7, Z: 0.4, wave: 3 + 5 * fwd, wf: 4 + 4 * fwd };
      c.sash2 = { at: { x: G.sashAt.x + 1, y: G.sashAt.y }, dir: 84 + 50 * deep, n: 5, seg: 2.1, droop: 0.4, K: 7, Z: 0.4, wave: 3 + 5 * fwd, wf: 5 + 4 * fwd };
    }
    return c;
  },
  // Standing by (v0.42.0, the user: "a bit better idle animations"). He's showing off even when he waits:
  //  - the point drawn in a slow circle at the enemy's eyes;
  //  - a fencer's salute: the hilt up to his chin, blade straight up, a held beat with his chin raised, then a flick
  //    down to guard;
  //  - he steps back onto his back foot and leans away, bored, the blade low, twirling it in his fingers, then steps
  //    in again;
  //  - the small bow to the enemy;
  //  - two fingers up to the mask, setting it straight.
  //  - (v0.43.0, the user: "check his sword by inspecting it and nodding like 'yeah, thats good'") he lays the blade
  //    level over his far hand and draws it back across his body, looking it over guard to point, then two nods.
  // His shoulders ride a pixel up for the held beats. On his turn the point circles; braced, he only breathes.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id);
    if (c.braced) return;
    if (c.ready) { p.wa += Math.round(3 * Math.sin(q * 3.1)); p.rHy += Math.round(Math.sin(q * 2.2)); return; }
    const T = (t + id * 1.3) % 20.4;
    p.gls = 0; p.eys = 0;
    // the point's circle
    const a = castBump(T, 0, 1.7, 0.4, 0.4);
    if (a) { const k = Math.floor(T * 30) / 30 / 1.7; p.wa += 14 * a * Math.sin(k * TAU); p.rHy -= 2 * a; p.rHx += 2 * a; }
    // the salute: up (0.45 s), held, then snapped down (0.14 s)
    const up = castBump(T, 2.4, 4.0, 0.45, 0.14);
    if (up) {
      p.rEx += (1 - p.rEx) * up; p.rEy += (-22 - p.rEy) * up; p.rHx += (3 - p.rHx) * up; p.rHy += (-27 - p.rHy) * up;
      p.wa += (-88 - p.wa) * up; p.tip -= 8 * up; p.drop -= up > 0.9 ? 1 : 0;
    }
    // the flick that ends it: the point overshoots past guard for a moment
    const fl = castBump(T, 3.86, 4.3, 0.06, 0.3); if (fl) p.wa += 16 * fl;
    // stepping back onto his back foot, leaning away with the blade low, twirling it
    if (T > 6.0 && T < 9.6) {
      const out = castStep(T, 6.0, p.fb, p.fb - 4), back = castStep(T, 9.2, p.fb - 4, p.fb), st = T < 9.2 ? out : back;
      p.fb = st.x; p.fby = st.up;
      const r = castBump(T, 6.1, 9.5, 0.35, 0.35);
      p.lean -= 3 * r; p.drop += r > 0.5 ? 1 : 0; p.tip -= 4 * r; p.rHy += 2 * r; p.rHx -= 1 * r; p.wa += 4 * r;
      // the twirl: three quick turns of the point, the wrist rolling
      const tw = castBump(T, 6.9, 8.4, 0.2, 0.25);
      if (tw) { const k = Math.floor(T * 30) / 30 - 6.9; p.rHy -= 4 * tw; p.rHx += 1 * tw; p.wa += 26 * tw * Math.sin(k * TAU * 2.1) - 10 * tw; p.rHx += Math.round(tw * Math.sin(k * TAU * 2.1)); }
    }
    // the small bow
    const b = castBump(T, 10.6, 12.2, 0.5, 0.5); if (b) { p.lean += 3 * b; p.tip += 12 * b; p.wa += 20 * b; }
    // the mask set straight
    const m = castBump(T, 13.0, 14.7, 0.35, 0.45);
    if (m) { const s2 = Math.min(1, m * 1.2); p.lEx += (4 - p.lEx) * s2; p.lEy += (-25 - p.lEy) * s2; p.lHx += (3 - p.lHx) * s2; p.lHy += (-31 - p.lHy) * s2; p.tip -= 4 * s2; p.wk = s2 > 0.3 ? 0 : p.wk; }
    // the inspection (v0.43.0, the user: "pulling it across his body horizontally like a full inspection of each
    // part"): the blade brought up level at his chest, laid over his flat far hand, then drawn back across his body so
    // it slides over that hand and past his eyes, guard to point, with two stops on the way; two nods; back to guard
    if (T >= 15.8 && T < 19.7) {
      const k = Math.floor(T * 30) / 30;
      const rest = [p.rEx, p.rEy, p.rHx, p.rHy, p.wa, p.tip, p.lean, p.lEx, p.lEy, p.lHx, p.lHy];
      //            rEx  rEy  rHx  rHy   wa  tip lean  lEx  lEy lHx  lHy
      const guard = [2, -18, 5, -23, -2, 12, 0, 6, -19, 9, -21];          // (the guard at his eyes, the blade on his far hand)
      const mid = [-3, -18, -4, -23, -2, 12, 0, 6, -19, 9, -21];
      const point = [-8, -18, -13, -23, -2, 16, -1, 6, -19, 9, -21];
      const up = point.slice(0, 5).concat([0], point.slice(6));          // (he looks up from it)
      const v = castKeys(k, [[15.8, rest], [16.2, guard], [16.5, guard], [16.95, mid], [17.25, mid.slice(0, 4).concat([-7], mid.slice(5))],
        [17.4, mid], [17.85, point], [17.95, point], [18.15, up], [19.2, up], [19.7, rest]]);
      [p.rEx, p.rEy, p.rHx, p.rHy, p.wa, p.tip] = v; p.lean = Math.round(v[6]); [p.lEx, p.lEy, p.lHx, p.lHy] = v.slice(7);
      p.wk = k >= 15.95 && k < 19.5 ? 0 : p.wk;
      // "yeah, that's good": he looks up from it and nods twice, the second smaller
      // a beat looking at nothing, then a slow full nod and a smaller one. The shoulders lead, the head follows, the
      // hips settle last and the blade hand dips with him, so it moves as one body.
      const n1 = castBump(T, 18.3, 18.8, 0.22, 0.28), n2 = castBump(T, 18.84, 19.16, 0.14, 0.18);
      p.tip += 10 * n1 + 8.4 * n2; p.lean += (n1 > 0.25 ? 1 : 0) + (n2 > 0.35 ? 1 : 0); p.drop += n1 > 0.55 ? 1 : 0;          // (one 8-degree tip each: a deeper tip smears the face)
      p.rHy += Math.round(n1 * 1.4 + n2 * 0.6); p.rEy += Math.round(n1);
      // the shine: as he tips the blade to the light a glint runs along it, guard to point; on the "yeah" a sparkle
      // pops by his eye. (gls: whole part the glint's size, fraction where it is along the blade)
      if (k >= 17.1 && k < 17.45) { const f = (k - 17.1) / 0.35; p.gls = (f < 0.25 || f > 0.8 ? 1 : 2) + Math.min(0.99, Math.max(0.01, f)); }
      if (k >= 18.4 && k < 18.7) p.eys = k < 18.47 ? 1 : k < 18.6 ? 2 : 1;
    }
    castTipCap(p, (Looks.of('duelist') || WEAPON_LOOKS.duelNone).len || 27);
  },
};
