'use strict';
// The duelist: FIRST LOOK DRAFTS, for approval (2026-12-05). Nothing here is in the game. A concept on its
// own page (tools/duelist.html), drawn the way the mage is (js/mage.js): a hand-drawn head and coat in
// pixel letters, legs, arms and blades drawn in code so they pose freely, his coat tails, braid and cape as
// cloth. From docs/look/portrait-prompts.md 7a: a slim, poised young man, a white half-mask with one violet
// line, sleek black hair with one long thin braid tied with a violet bead, a fitted violet-black coat with a
// high collar and two long tails, silver buttons, a thin rapier with a violet sheen and a short parrying
// dagger held reversed. Dark body, one block of deep violet.
//
//   1-5 hair   a s S skin   m M mask   Z the violet line   e i eye and iris   c C d D coat   v V W X violet
//   n N silver
//
// Poses are points in pixels from his feet, facing the enemies (x+ toward them): feet (ff front, fb back),
// drop (hips lowered), lean, tip (head, degrees forward), near arm (the rapier: rEx.. rHy, ra its angle),
// far arm (the dagger: lEx.. lHy, da its angle, dag 0 hides it).

const DUEL = { pal: {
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
    '.....asSSaSs....',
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
    '.....asSSaSs....',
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

function duelChars() {
  if (DUEL.ch) return DUEL.ch;
  const c = {}; for (const k in DUEL.pal) c[k] = PK(DUEL.pal[k]);
  DUEL.R = {};
  for (const k in DUEL.ramps) { const [d, m, l, h] = DUEL.ramps[k]; DUEL.R[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; }
  return (DUEL.ch = c);
}

const DUEL_BASE = { ff: 4, fb: -3, drop: 0, lean: 0, tip: 0, rEx: -5, rEy: -18, rHx: -2, rHy: -13, ra: 25, lEx: 1, lEy: -17, lHx: -5, lHy: -13, da: 112, dag: 1 };
const dp = o => Object.assign({}, DUEL_BASE, o);
const DUEL_POSES = {
  // at ease: upright, the point held low before him, the dagger hand behind his back
  idle: dp({}),
  // the salute: heels together, the blade raised upright before his face
  salute: dp({ ff: 2, fb: -2, rEx: -1, rEy: -17, rHx: 4, rHy: -21, ra: -84, lEx: 0, lEy: -17, lHx: -4, lHy: -13 }),
  // on guard: sunk on bent knees, the weight back, the point at the enemy's eyes, the dagger raised behind
  garde: dp({ ff: 8, fb: -6, drop: 2, lean: -1, rEx: 1, rEy: -17, rHx: 7, rHy: -19, ra: -7, lEx: -6, lEy: -19, lHx: -10, lHy: -23, da: 150 }),
  // the lunge: the front knee over the foot, the back leg straight, one line from the back heel to the point
  lunge: dp({ ff: 14, fb: -11, drop: 5, lean: 4, tip: 8, rEx: 6, rEy: -21, rHx: 12, rHy: -21, ra: 0, lEx: -7, lEy: -19, lHx: -13, lHy: -17, da: 165 }),
  // the half bow he is always making: the blade swept out behind, his free hand at his chest
  bow: dp({ ff: 3, fb: -3, drop: 1, lean: 5, tip: 16, rEx: -6, rEy: -16, rHx: -10, rHy: -12, ra: 196, lEx: 5, lEy: -16, lHx: 2, lHy: -18, dag: 0 }),
};

function duelRig(p) {
  const drop = Math.round(p.drop), lean = Math.round(p.lean), hipY = -14.6 + drop;
  const O = (x, y, k = 1) => ({ x: x + lean * k, y: y + drop });
  // a leg: hip to foot with the knee bent toward the enemy
  const leg = (hx, fx) => {
    const H = { x: hx, y: hipY }, F = { x: fx, y: -2 }, L1 = 6.2, L2 = 6.6;
    let dx = F.x - H.x, dy = F.y - H.y, D = Math.hypot(dx, dy);
    if (D > L1 + L2 - 0.05) { D = L1 + L2 - 0.05; }
    const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    return { H, K: { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 }, F };
  };
  return { drop, lean, hipY, O, front: leg(1.5, p.ff), back: leg(-1.5, p.fb),
    sR: O(-3, -25, 0.8), sL: O(3, -25.5, 0.8), elR: O(p.rEx, p.rEy, 0.7), hand: O(p.rHx, p.rHy, 0.6), elL: O(p.lEx, p.lEy, 0.7), handL: O(p.lHx, p.lHy, 0.6),
    headX: -8 + lean, headY: -42 + drop, braidAt: { x: -6 + lean, y: -30 + drop }, tailAt: { x: -3, y: hipY }, capeAt: { x: -3 + lean * 0.8, y: -26 + drop }, sashAt: { x: -4, y: hipY - 2 } };
}

// o.look: 'A' (violet sash, the far coat tail's lining showing violet) or 'B' (a violet half cape off the back
// shoulder, a black belt); o.bare: unmasked
function duelCloth(p, look) {
  const G = duelRig(p), fwd = clamp(p.lean / 5, 0, 1), deep = clamp(p.drop / 5, 0, 1);
  const c = {
    tail: { at: G.tailAt, dir: 104 + 40 * deep, n: 6, seg: 2.3, droop: 0.5, K: 7, Z: 0.4 },
    tail2: { at: { x: G.tailAt.x - 1, y: G.tailAt.y - 1 }, dir: 122 + 44 * deep, n: 6, seg: 2.4, droop: 0.45, K: 7, Z: 0.4 },
    braid: { at: G.braidAt, dir: 104 + 30 * fwd + p.tip, n: 8, seg: 2.1, droop: 0.6, K: 8, Z: 0.4 },
  };
  if (look === 'B') c.cape = { at: G.capeAt, dir: 112 + 40 * deep + 10 * fwd, n: 9, seg: 2.6, droop: 0.5, K: 7, Z: 0.4 };
  else { c.sash = { at: G.sashAt, dir: 100 + 46 * deep, n: 6, seg: 2.2, droop: 0.4, K: 7, Z: 0.4 }; c.sash2 = { at: { x: G.sashAt.x + 1, y: G.sashAt.y }, dir: 84 + 50 * deep, n: 5, seg: 2.1, droop: 0.4, K: 7, Z: 0.4 }; }
  return c;
}

function duelDraw(p, st, o = {}) {
  const ch = duelChars(), R = DUEL.R, G = duelRig(p), look = o.look || 'A', CL = clothRest(duelCloth(p, look));
  prBegin(-60, -86, 70, 14);
  // behind him: the cape (B), the far coat tail
  if (CL.cape) { prPart(); prRibbon(CL.cape, 3, 6.2, R.violet, { phase: 0.9 }); }
  prPart(); prRibbon(CL.tail2, 1.5, 2.4, look === 'A' ? R.violetF : R.coatF, { phase: 2.1 });
  // the far arm and the dagger, held reversed (the blade out of the heel of his fist)
  const blade = (h, ang, len, w) => {
    const a = ang * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x }, at = (k, s = 0) => ({ x: h.x + u.x * k + n.x * s, y: h.y + u.y * k + n.y * s });
    prPart(); prCap(at(1.5), at(len), w, 0.5, R.steel, 0.6);
    prLine(at(2.5), at(len - 1), R.steel.h, true);
    return at;
  };
  const arm = (s, e, h, W) => { prPart(); prCap(s, e, 1.6, 1.4, W); prPart(); prCap(e, h, 1.4, 1.2, W); prPart(); prEll(h, 1.3, 1.2, R.glove); };
  if (p.dag) { const at = blade(G.handL, p.da, 8, 0.8); prPart(); prLine(at(0.6, -1.6), at(0.6, 1.6), R.silver.l); }
  arm(G.sL, G.elL, G.handL, R.coatF);
  // the legs: slim trousers into tall soft boots, the back leg first
  const leg = (L, W) => {
    prPart(); prCap(L.H, L.K, 1.9, 1.6, W); prPart(); prCap(L.K, { x: lerp(L.K.x, L.F.x, 0.45), y: lerp(L.K.y, L.F.y, 0.45) }, 1.6, 1.4, W);
    prPart(); prCap({ x: lerp(L.K.x, L.F.x, 0.4), y: lerp(L.K.y, L.F.y, 0.4) }, L.F, 1.5, 1.4, R.boot);
    prPart(); prCap({ x: L.F.x - 0.6, y: -1 }, { x: L.F.x + 2.2, y: -0.8 }, 1.2, 1.0, R.boot);
  };
  leg(G.back, R.legF); leg(G.front, R.leg);
  // the near coat tail, over the legs
  prPart(); prRibbon(CL.tail, 1.6, 2.6, R.coat, { phase: 0.4 });
  // the coat: its rows lean over the hips
  const rows = DUEL.torso.map((r, j) => (look === 'B' && (j === 10 || j === 11) ? DUEL.belt[j - 10] : r));
  rows.forEach((row, j) => { prPart(); prArt([row], ch, -8 + Math.round(G.lean * (1 - j / 12)), Math.round(G.hipY) - 12 + j); });
  // (A) the sash's knot at his near hip and its two long ends
  if (CL.sash) { prPart(); prRibbon(CL.sash2, 1.1, 1.7, R.violetF, { phase: 2.4 }); prPart(); prRibbon(CL.sash, 1.2, 2, R.violet, { phase: 1.1 }); prPart(); prEll(G.sashAt, 1.4, 1.3, R.violet); }
  // the braid behind his ear, a violet bead at its end; then the head
  const B = CL.braid; prPart(); prChain(B, B.map((q, i) => 0.9 - i * 0.06), R.hair, 0.5); for (let i = 1; i < B.length - 1; i += 2) prDot(B[i], R.hair.h); prDot(B[B.length - 1], R.violet.l); prDot({ x: B[B.length - 1].x, y: B[B.length - 1].y + 1 }, R.violet.m);
  prPart(); prArtRot(DUEL.head[o.bare ? 'bare' : 'masked'], ch, G.headX, G.headY, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  // the rapier: a long thin blade with a violet edge and a pale core, a silver cup and a bar across it
  const at = blade(G.hand, p.ra, 27, 1.0);
  prPart(); prLine(at(1.2, -2.6), at(1.2, 2.6), R.silver.l); prPart(); prEll(at(1.6), 1.7, 1.7, R.silver, 0.6); prDot(at(-1.6), R.silver.l);
  arm(G.sR, G.elR, G.hand, R.coat);
  sprKeep(st, true, o.tint, '#e8e0ff');
}
