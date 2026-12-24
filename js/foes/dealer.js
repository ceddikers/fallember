'use strict';
// THE DEALER's body (plan 56, step 1): the secret boss of area 1 act 1, a card player who sets up by the cliff road. Look C,
// "the Old Hand", picked by the user 2026-12-15 from tools/dealer-concept.js (the other two looks are kept there).
// Drawn the way Six-Shot is (js/foes/sixshot.js): head and torso in pixel letters, arms, blanket, deck, cards and pipe in code.
// The blanket is simulated cloth, so it trails every move and settles late.
//
// Dark and grey, table green the one accent (the blanket's stripe, the backs of the cards, the table's felt). No coin anywhere
// (Six-Shot's): cards, chips and dice. His deck never leaves his hands; in his entrance he puts down chips, not cards.
//   h H J hair   s S T a skin   e eye   m n beard and brows   P p pipe   c C d D wool   k K shirt   G g Y blanket stripe   b B t belt
//
// Facing the party (+x), every pose fl 1: the stage shows him mirrored. Extra channels:
//   face  0 open · 1 hurt · 2 pleased, eyes half shut · 3 shut · 4 looking down at his hands
//   dk    the deck in his far hand (1), or with half of it in each hand for a riffle (2)          dka  the way it is held, degrees
//   cut   a one-handed cut in the near hand (0..1: the bottom half swung out, over and back under)
//   wk    a card walked over the near hand's knuckles (0..1 along; 0 none)          fan  the near hand's cards fanned (0..1)
//   rf    the riffle: the two halves bent and let go into each other (0..1)
//   tb    the table folded in his hands (1), flipping open (1..2), its legs coming down (2..3)          chp  a stack of chips held (1)
//   cd    a card in the near hand (1 its back, 2 the Showdown's, face up)          cl  a card in the far hand          dc  how many dice in the near hand
//   sp    the cards springing from the near hand to the far one          ra rl  the ribbon of cards: which way it points, how much of it is out (dealer-fx.js)
//   sit   sat on the stool behind the table          wlk  a walk laid over the pose (pixels walked)          pt  the pipe out of his mouth, in the near hand

const DL_PAD = (rows, w = 24) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
const DEAL = { hip: 16.8, sh: 11.4, thigh: 7.4, shin: 7.6, headUp: 28.4,
  pal: { h: '#5c5c62', H: '#8c8c94', J: '#b8b8c0', a: '#4a2c20', s: '#8a5a3c', S: '#b88060', T: '#d0a07e', e: '#0a0606', m: '#9a9aa2', n: '#6c6c74',
    P: '#6a4428', p: '#3a2216', c: '#111113', C: '#232326', d: '#36363b', D: '#4e4e54', k: '#2a282e', K: '#4a484f', G: '#2a7048', g: '#174a30', Y: '#5aa47a',
    b: '#160d08', B: '#52341f', t: '#9298a2' },
  ramps: {
    wool: ['#1a1a1c', '#333337', '#4e4e54', '#727278'], woolF: ['#111113', '#232326', '#36363b', '#4e4e54'],
    felt: ['#0a2418', '#16402a', '#22643f', '#3c9060'], card: ['#7a7468', '#b4ac98', '#dcd4c0', '#f4eedc'], back: ['#0c2a1c', '#174a30', '#2a7048', '#5aa47a'],
    wood: ['#120b07', '#2a1a10', '#46301e', '#6a4c32'], leg: ['#0e0d10', '#1d1b20', '#302d34', '#48444d'], legF: ['#09080a', '#141216', '#211f25', '#33303a'],
    boot: ['#0a0807', '#1d1612', '#33271f', '#54423a'], leather: ['#160d08', '#331f13', '#52341f', '#7a5232'], tin: ['#2a2c30', '#5c6068', '#9298a2', '#d4d8de'],
    skin: ['#4a281c', '#8a5638', '#be8456', '#e0ac7c'], grey: ['#3a3a40', '#6c6c74', '#a0a0a8', '#d0d0d6'], red: ['#3a0a10', '#6e1420', '#a02430', '#cc4848'],
    chipW: ['#6a665e', '#a8a296', '#d0cabc', '#f0ece0'], chipR: ['#3a0a10', '#6e1420', '#9c2834', '#c45050'], chipG: ['#0a2418', '#16402a', '#22643f', '#3c9060'],
  } };
DEAL.heads = (function () {
  const open = DL_PAD([
    '..........hhhh..........',
    '........hHHJJHHh........',
    '.......hHJJJJJHHh.......',
    '......hHHJHHHHHHHh......',
    '......hHHHhhhhhhHh......',
    '......hHHhsSSSSSs.......',
    '......hHhsSSSSSSSS......',
    '......hHhsSmmSSmmS......',
    '.......hhsSeSSSSeS......',
    '.......hhsSSSSSTSSs.....',
    '........hasSSSSSSSa.....',
    '........hnmmmmmmmnPPPp..',
    '........hnmmmmmmmmnpPP..',
    '.........nnmmmmmmn..PP..',
    '..........nnmmmmn.......',
    '............nnn.........']);
  const w = o => open.map((r, j) => (o[j] ? DL_PAD([o[j]])[0] : r));
  return [open,
    w({ 7: '......hHhsSSmmSmmSS......', 8: '.......hhsSeeSSeeS......' }),          // hurt: brows knit, eyes screwed up
    w({ 7: '......hHhsSmmSSmmS......', 8: '.......hhsSnnSSnnS......', 13: '.........nnmsmmmmn..PP..' }),          // pleased: eyes half shut, the corner of a smile in the beard
    w({ 8: '.......hhsSnnSSSnnS.....' }),          // shut
    w({ 7: '......hHhsSmmmSmmmS.....', 8: '.......hhsSnSSSSnS......' })];          // looking down
})();
// (the pipe's stem is in the head's rows: with it out of his mouth those pixels are beard)
DEAL.noPipe = DEAL.heads.map(H => H.map((r, j) => (j === 11 ? r.slice(0, 18) + '......' : j === 12 ? r.slice(0, 19) + '.....' : j === 13 ? r.slice(0, 19) + '.....' : r)));
DEAL.torso = DL_PAD([
  '....cCdDDdCc....',
  '..cCdDdDDdDdCc..',
  '.cGgGGgGGgGGgGc.',
  '.cCdDdDdDdDdDdc.',
  '.cCdDdDDdDDdDdc.',
  '..cdDdkKKkdDdc..',
  '..cCddkKKkddCc..',
  '..cCdDkKKkDdCc..',
  '..cCdDkKKkDdc...',
  '...cCdkKKkdc....',
  '...cCdkKKkdc....',
  '...bBBBtBBBb....',
  '...cCdkKKkdc....',
  '..cCdDkKkKdDc...',
  '..cCdDk..kdDc...',
  '.cCdDDc..kcDDc..'], 16);
const DL_ARM = 8;          // the upper arm and the forearm, each

// ---------------------------------------------------------------- poses
const DL_BASE = { fl: 1, face: 0, dk: 1, dka: -80, cut: 0, wk: 0, fan: 0, rf: 0, tb: 0, chp: 0, sit: 0, wlk: 0, pt: 0, ws: 1, cd: 0, cl: 0, dc: 0, sp: 0, ra: 0, rl: 0 };
const DL_POSES = (function () {
  const P = {};
  // standing by: a little stooped in the blanket, both hands together in front of him with the deck, the pipe going
  P.idle = { ff: 5, fb: -4, lean: 2, tip: 8, rEx: 2, rEy: -19, rHx: 7, rHy: -21, wa: -80, lEx: 6, lEy: -19, lHx: 9, lHy: -21, face: 4 };
  P.home = Object.assign({}, P.idle);
  P.ready = { ff: 8, fb: -6, drop: 1, lean: 2, tip: 4, rEx: 3, rEy: -21, rHx: 9, rHy: -23, wa: -70, lEx: 5, lEy: -19, lHx: 8, lHy: -19, face: 0 };
  // aimed at: the cards fanned up in front of his face, and he looks at you over the top of them
  P.hover = { ff: 7, fb: -5, drop: 1, lean: 1, tip: -4, rEx: 4, rEy: -26, rHx: 9, rHy: -31, wa: -90, fan: 1, lEx: 4, lEy: -19, lHx: 7, lHy: -18, dka: -70, face: 0 };
  // struck: rocked back on his heels, the near hand thrown open and the cards spilling out of it
  P.hurt = { ff: 3, fb: -7, drop: 2, lean: -4, tip: -14, rEx: 2, rEy: -24, rHx: 9, rHy: -27, wa: -40, lEx: 2, lEy: -18, lHx: 4, lHy: -16, dka: -120, face: 1 };
  // the party is down: the pipe taken out of his mouth, and a nod
  P.won = { ff: 6, fb: -4, lean: 1, tip: 14, rEx: 2, rEy: -19, rHx: 7, rHy: -22, pt: 1, lEx: 5, lEy: -19, lHx: 7, lHy: -18, face: 2 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, DL_BASE, P[n]);
  return P;
})();
const dlPoseAdd = (n, o) => { DL_POSES[n] = Object.assign({}, CAST_BASE, DL_BASE, o); };

// ---------------------------------------------------------------- his rig
const dlMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), dlOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
function dlElbow(s, h, e) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.hypot(dx, dy) || 0.01, m = dlMix(s, h, 0.5), H = Math.sqrt(Math.max(0, DL_ARM * DL_ARM - D * D / 4)), nx = -dy / D, ny = dx / D;
  const k = clamp(((e.x - m.x) * nx + (e.y - m.y) * ny) / Math.max(H, 2), -1, 1);
  return { x: m.x + nx * H * k, y: m.y + ny * H * k };
}
function dlRig(p) { const G = castRig(DEAL, p); G.elR = dlElbow(G.sR, G.hand, G.elR); G.elL = dlElbow(G.sL, G.handL, G.elL); return G; }
const dlTip = a => Math.round(a / 8) * 8;
function dlOnHead(G, tip, x, y) {
  const a = dlTip(tip) * D2R, dx = x - 8, dy = y - 16;
  return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) };
}
const dlBowl = (G, p) => dlOnHead(G, p.tip, 18.4, 13.2);
const dlAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });
// a gesture: partial poses at their times, eased; what a key leaves out is the pose he was in. Switches flip half way
const DL_SWITCH = { cd: 1, cl: 1, dc: 1, face: 1, dk: 1, pt: 1, chp: 1, fl: 1, sit: 1 };
function dlPlay(p, T, K) {
  const n = K.length; if (T <= K[0][0] || T >= K[n - 1][0]) return false;
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++;
  const u = clamp((T - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), e = K[i + 1][2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), A = K[i][1] || {}, B = K[i + 1][1] || {}, p0 = Object.assign({}, p);
  for (const c of new Set(Object.keys(A).concat(Object.keys(B)))) { const a = c in A ? A[c] : p0[c], b = c in B ? B[c] : p0[c]; p[c] = DL_SWITCH[c] ? (u > 0.5 ? b : a) : lerp(a, b, f); }
  return true;
}

// ---------------------------------------------------------------- cards, the deck, chips
// one card: centre c, turned ang degrees (its long side across ang), face up (pale, a pip) or its green back
function dlCardAt(c, ang, R, face, w = 2.6, h = 4) {
  const at = castAt(c, ang), P = [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)];
  prPart(); prPoly(P, face ? R.card : R.back, 0);
  if (face) { prDot(at(0, 0), face === 2 ? R.leg.m : R.red.l); } else prDot(at(0, 0), R.back.h);
}
// the deck: a squared block, its edge striped where the cards show, the green back on top. n how thick
function dlDeckAt(h, ang, R, n = 5, len = 5) {
  const at = castAt(h, ang), L = len / 2;
  prPart(); prPoly([at(-1.8, -L), at(-1.8 + n * 0.6, -L), at(-1.8 + n * 0.6, L), at(-1.8, L)], R.back, 0.3);
  for (let i = 1; i < n; i++) prLine(at(-1.8 + i * 0.6, -L), at(-1.8 + i * 0.6, L), i % 2 ? R.card.l : R.card.m, true);
  prDot(at(-1.2, -L + 1), R.back.h);
}
// a stack of chips standing on p (the bottom one's middle), n high; tones by a hash, so a stack keeps its colours
function dlChips(p, n, R, seed = 1) {
  const T = [R.chipW, R.chipR, R.chipG];
  for (let i = 0; i < n; i++) { const C = T[Math.floor(hash2(i, seed, 41) * 3)], y = p.y - i * 1.2; prPart(); prNoRim(); prCap({ x: p.x - 1.6, y }, { x: p.x + 1.6, y }, 0.8, 0.8, C); prDot({ x: p.x - 1, y: y - 0.6 }, C.h); }
}
// the folding table: c the middle of its top's front edge. open 0 folded flat on its edge (held upright), 1 the top level,
// 2 its legs down. Felt on top; chips and cards lie on it (s: { chips: [[x, n], ..], cards: [[x, face], ..] })
const DL_TW = 26, DL_TH = 20;          // (its top's width; its height)
function dlTableAt(c, open, R, s = {}) {
  const lift = clamp(open - 1, 0, 1), up = clamp(open, 0, 1);
  if (open < 1) {          // (folded: its underside to us, stood on its front edge; tipping over, it shortens toward level)
    const hgt = lerp(DL_TH - 4, 3, up * up), x0 = c.x - DL_TW / 2, x1 = c.x + DL_TW / 2, y = c.y - 1;
    prPart(); prPoly([{ x: x0, y: y - hgt }, { x: x1, y: y - hgt }, { x: x1, y }, { x: x0, y }], R.wood, 0.4); prStrokes(R.wood, 0, { len: 9, wid: 1, seed: 5, clump: 0.3 });
    prLine({ x: x0, y: y - hgt }, { x: x1, y: y - hgt }, up > 0.5 ? R.felt.l : R.wood.h, true);
    if (hgt > 6) for (const lx of [x0 + 4, x1 - 4]) { prPart(); prCap({ x: lx, y: y - hgt + 2 }, { x: lx + (lx < c.x ? 4 : -4), y: y - 2 }, 0.7, 0.7, R.wood); }          // (the legs folded flat against it)
    if (hgt > 6) for (const lx of [c.x - 6, c.x + 6]) { prPart(); prCap({ x: lx, y: y - hgt - 0.4 }, { x: lx, y: y + 0.4 }, 0.6, 0.6, R.leather); }
    return;
  }
  const y = c.y - lerp(3, DL_TH, lift), x0 = c.x - DL_TW / 2, x1 = c.x + DL_TW / 2;
  // the legs: two crossed pairs, swinging down out of the top as it opens
  for (const [lx, far] of [[x0 + 3, 1], [x1 - 3, 0], [x0 + 5, 1], [x1 - 5, 0]]) {
    const foot = { x: lx + (lx < c.x ? -1 : 1) * 2 * lift, y: lerp(y + 2, c.y, lift) }, hip = { x: lx + (lx < c.x ? 3 : -3) * lift, y: y + 1.5 };
    prPart(); prCap(hip, foot, 0.8, 0.7, far ? { d: R.wood.d, m: R.wood.d, l: R.wood.m, h: R.wood.l, sep: R.wood.d } : R.wood);
  }
  prPart(); prPoly([{ x: x0, y: y - 3 }, { x: x1, y: y - 3 }, { x: x1 + 1, y: y }, { x: x0 - 1, y: y }], R.felt, 0.5);          // (the felt, seen from a little above)
  prPart(); prPoly([{ x: x0 - 1, y: y }, { x: x1 + 1, y: y }, { x: x1 + 1, y: y + 2 }, { x: x0 - 1, y: y + 2 }], R.wood, 0.3);          // (the board's edge)
  prLine({ x: x0, y: y - 3 }, { x: x1, y: y - 3 }, R.felt.d, true); prLine({ x: x0 - 1, y: y + 0.4 }, { x: x1 + 1, y: y + 0.4 }, R.wood.h, true);
  for (const [cx, face] of s.cards || []) dlCardAt({ x: c.x + cx, y: y - 1.6 }, 90, R, face, 2.2, 3);
  for (const [cx, n, sd] of s.chips || []) dlChips({ x: c.x + cx, y: y - 1.4 }, n, R, sd || cx + 7);
}
// the stool he sits on in his fall, behind the table
function dlStoolAt(c, R) {
  for (const dx of [-3, 3]) { prPart(); prCap({ x: c.x + dx * 0.6, y: c.y - 7 }, { x: c.x + dx, y: c.y }, 0.7, 0.7, R.wood); }
  prPart(); prPoly([{ x: c.x - 4, y: c.y - 9 }, { x: c.x + 4, y: c.y - 9 }, { x: c.x + 4, y: c.y - 7 }, { x: c.x - 4, y: c.y - 7 }], R.wood, 0.4);
}

ART.dealer = {
  rest: 'idle', hz: 60, mirror: true, wonPose: 'won', poses: DL_POSES,
  face: { x: 1, y: -32 }, hitY: 22, hitX: 5, tall: 52, mass: 1, stepSfx: 'dlStep',
  shoulder: p => dlRig(p).sR,
  draw(p, st, o = {}) {
    const ch = castRamps(DEAL), R = DEAL.R, G = dlRig(p), A = ART.dealer, CL = o.cloth || clothRest(A.cloth(p, 0)), sat = p.sit > 0.5;
    prBegin(-70, -90, 70, 16);
    // the blanket: the far side hanging down his back, woven with one green stripe
    const blanket = (P, far) => { prPart(); prRibbon(P, 3.2, 4.8, far ? R.woolF : R.wool, { phase: far ? 2 : 0.6 }); for (let i = 1; i < P.length - 1; i++) prDot(dlOff(P[i], far ? 0 : -1, 0), R.felt.l); };
    blanket(CL.bf, true);
    // an arm in a wool sleeve, a fingerless grey glove, the fingers bare
    const arm = (s, e, h, far) => { const W = far ? R.woolF : R.wool; prPart(); prCap(s, e, 2.1, 1.9, W); prPart(); prCap(e, h, 1.9, 1.6, W); prPart(); prCap(dlMix(e, h, 0.72), h, 1.7, 1.6, R.grey); prPart(); prEll(h, 1.3, 1.2, R.skin); };
    // the far hand: the deck (or half of it, in a riffle)
    const farHand = () => {
      arm(G.sL, G.elL, G.handL, true);
      if (p.chp > 0.5) dlChips(dlOff(G.handL, 0.4, -0.6), 5, R, 3);
      else if (p.cl > 0.5) dlCardAt(castAt(G.handL, p.dka)(3), p.dka + 90, R, 1, 2.8, 4.6);
      else if (p.dk > 1.5) { const b = 1.4 * p.rf; dlDeckAt(G.handL, p.dka + 20 * p.rf, R, 3, 5 - b); }
      else if (p.dk > 0.5 && !(p.tb > 0.5)) dlDeckAt(G.handL, p.dka, R, p.cut > 0 ? 3 : 5);
    };
    if (!(p.tb > 0.5)) farHand();
    castLeg(G.back, R.legF, R.boot, { r: 2, boot: 0.2 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0.2 });
    castTorso(DEAL, G, DEAL.torso, ch);
    blanket(CL.bn, false);
    const X = Math.round(G.headX), H = (p.pt > 0.5 ? DEAL.noPipe : DEAL.heads)[clamp(Math.round(p.face || 0), 0, 4)];
    prPart(); prArtRot(H, ch, X - 4, G.headY + 1, dlTip(p.tip), X + 8, G.headY + 17);
    if (!(p.pt > 0.5)) { const b = dlBowl(G, p); prPart(); prEll(b, 1.4, 1.6, R.wood); prDot(dlOff(b, 0, -1.4), R.red.h); }
    // the near hand: the cut, the walked card, the fan, the other half of a riffle, the pipe taken out
    arm(G.sR, G.elR, G.hand, false);
    const h = G.hand;
    if (p.pt > 0.5) { const at = castAt(h, -150); prPart(); prCap(at(0), at(6), 0.6, 0.6, R.wood); prPart(); prEll(at(7), 1.4, 1.6, R.wood); prDot(at(7.4, -1), R.red.h); }
    else if (p.fan > 0.05) { const n = 6, a0 = p.wa - 70 * p.fan, a1 = p.wa + 50 * p.fan; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)); dlCardAt(castAt(h, a)(3.4), a + 90, R, i === 3 ? 1 : 0, 2.6, 4.2); } }
    else if (p.dk > 1.5) { const b = 1.4 * p.rf; dlDeckAt(h, p.wa - 20 * p.rf, R, 3, 5 - b); for (let i = 0; i < 6 * p.rf; i++) { const q = dlMix(h, G.handL, 0.5); prDot({ x: q.x + (i % 3) - 1, y: q.y - 2 - Math.floor(i / 3) }, R.card.l); } }
    else if (p.cut > 0) {          // (the bottom half swung out on his thumb, over the top, and back under)
      const u = p.cut, a = p.wa + 180 * Math.sin(Math.min(1, u * 1.25) * Math.PI) * (u < 0.8 ? 1 : 0), top = castAt(h, p.wa)(1.2);
      dlDeckAt(top, p.wa, R, 3); if (u < 0.95) dlDeckAt(castAt(h, a)(2.4), a, R, 3);
    }
    if (p.cd > 0.5 && p.cd < 1.5) dlCardAt(castAt(h, p.wa)(2.6), p.wa + 90, R, 0, 2.8, 4.4);          // (a card in his fingers, its back to us; the Showdown's is drawn by dealer-fx.js)
    if (p.wk > 0) { const u = p.wk, k = u < 0.5 ? u * 2 : 2 - u * 2, c = dlOff(h, lerp(-1.5, 2.5, k), -2.2 - 0.8 * Math.abs(Math.sin(k * Math.PI * 3))); dlCardAt(c, 90 + 360 * k * 1.5, R, Math.floor(k * 3) % 2 ? 1 : 0, 2.2, 3.6); }
    if (p.tb > 0.5) { dlTableAt({ x: 0, y: DL_TY - DL_SY + 1 }, p.tb - 1, R); farHand(); }          // (the table, in front of him where it will stand: its far end in his far hand)
    sprKeep(st, true, o.tint, '#e4e8e0');
  },
  cloth(p, t) {
    const G = dlRig(p), fwd = clamp(p.lean / 5, -1, 1), lo = p.sit > 0.5 ? 1 : 0;
    return {
      bf: { at: dlOff(G.sL, 1, -1), dir: 100 + 12 * fwd + 30 * lo, n: 6, seg: 2.6, droop: 0.6, K: 10, Z: 0.36, wave: 3, wf: 1.6, bend: 40, front: 4 },
      bn: { at: dlOff(G.sR, -2, -1), dir: 104 + 14 * fwd + 30 * lo, n: 6, seg: 2.6, droop: 0.6, K: 11, Z: 0.36, wave: 3, wf: 1.8, bend: 40, front: 4 },
    };
  },
  // struck: rocked back, and the cards spill out of his near hand (he catches all of them but one: js state, below)
  hurt() { const H = DL_POSES.hurt, o = {}; for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'dka', 'face', 'fan', 'cut', 'wk', 'rf', 'pt']) o[c] = H[c]; return o; },
  // Standing by, on a 21 s loop (each time he is left alone he starts on one of the four, never half way through one):
  //  - a one-handed cut, twice, without looking;
  //  - the deck split in two and riffled together, bridged and let go;
  //  - a card walked over his knuckles and back;
  //  - his own cards fanned and looked at, a nod to himself, and squared away.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const s0 = ctx ? Math.max(ctx.since || 0, DL_FREE[id] <= t ? DL_FREE[id] : 0) : 0, T = (t - s0 + (ctx ? [0.2, 5.6, 10.6, 15.2][Math.floor(hash2(Math.round(s0 * 30), id, 561) * 4) % 4] : 0)) % 21, q = Math.floor(T * 30) / 30;
    // the cut
    const C = { rHx: 9, rHy: -22, wa: -70, lHx: 7, lHy: -19, face: 4, tip: 10 };
    if (dlPlay(p, q, [[1.0, null], [1.4, C], [3.2, C], [3.4, Object.assign({}, C, { face: 0, tip: 2 })], [4.1, null]])) p.cut = q > 1.6 && q < 2.3 ? (q - 1.6) / 0.7 : q > 2.5 && q < 3.2 ? (q - 2.5) / 0.7 : 0;
    // the riffle: half the deck into the near hand, both bent, let go
    const F0 = { dk: 2, rHx: 6, rHy: -22, wa: -60, lHx: 10, lHy: -21, dka: -100, lean: 3, tip: 12, face: 4 };
    dlPlay(p, q, [[6.0, null], [6.4, F0], [6.8, Object.assign({}, F0, { rHx: 7.5, lHx: 8.5 })], [7.3, Object.assign({}, F0, { rHx: 7.5, lHx: 8.5, rf: 1 })], [7.45, Object.assign({}, F0, { rHx: 8, lHx: 8, rf: 0.2 }), 'out'], [7.9, Object.assign({}, F0, { dk: 1, rHx: 7, lHx: 9, rf: 0, face: 0, tip: 4 })], [8.4, null]]);
    // a card over the knuckles: the near hand held out flat
    const K0 = { rEx: 4, rEy: -20, rHx: 11, rHy: -22, wa: -10, face: 4, tip: 8 };
    if (dlPlay(p, q, [[11.0, null], [11.4, K0], [13.8, K0], [14.2, null]])) p.wk = clamp((q - 11.5) / 2.2, 0, 1) * (q < 13.7 ? 1 : 0);
    // his own cards, fanned and looked at; the nod
    const N0 = { rEx: 3, rEy: -22, rHx: 8, rHy: -25, wa: -95, fan: 1, face: 4, tip: 12, lean: 3 };
    dlPlay(p, q, [[16.0, null], [16.5, N0], [17.6, N0], [17.8, Object.assign({}, N0, { tip: 20, face: 2 })], [18.0, Object.assign({}, N0, { tip: 10, face: 2 })], [18.6, Object.assign({}, N0, { fan: 0, face: 0, tip: 6 })], [19.0, null]]);
  },
  // (js/view.js asks every frame) what shows on him besides the pose: the cards fanned up in front of his face while the
  // player aims at him; the card that gets away when he is hit, watched all the way down; the table behind him; his pipe
  state(v, p, t, a) {
    const dt = clamp(t - (v.dlT == null ? t : v.dlT), 0, 0.1), arr = View.F && View.F.arrive && View.F.arrive[v.u.id] != null && t < View.F.arrive[v.u.id] + ARRIVE.dealer.len, hit = v.react && t >= v.react.t0, busy = !!a || v.u.down || hit || arr;
    if (v.dlT == null || t < v.dlT - 1e-6) { v.dlSee = 0; v.dlDrop = null; }
    v.dlT = t;
    dlTableProp(v);
    if (!arr && !v.u.down) v.dlBehind = false;
    // aimed at: the fan comes up in front of his face, and the eyes come up over it
    const aimed = !busy && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id) || v.dlAimTest);
    v.dlSee = clamp((v.dlSee || 0) + (aimed ? dt : -dt) / 0.4, 0, 1);
    const see = Math.floor(v.dlSee * 15) / 15;
    if (see > 0) { const H = DL_POSES.hover, b = Object.assign({}, p), k = smooth(see); for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'dka']) p[c] = lerp(b[c], H[c], k); p.fan = k; p.cut = 0; p.wk = 0; p.rf = 0; p.dk = 1; if (see > 0.6) p.face = 0; }
    // hit: the cards spill; all but one are caught. That one tumbles to the floor and he watches it
    if (v.hit && v.hit !== v.dlHit && !v.hit.parry && !v.u.down) {
      v.dlHit = v.hit; const T0 = v.hit.t0 + (v.hit.hold || 0), d = View.dirOf(v.u), hd = dlAt(v, dlRig(DL_POSES.hurt).hand);
      for (let i = 0; i < 5; i++) Fx.kind('dlSpill', { x: hd.x, y: hd.y, vx: d * (-10 + 24 * hash2(i, T0 * 30, 1)), vy: -34 - 22 * hash2(i, T0 * 30, 2), back: i > 0, t0: T0 + 0.02 * i, life: i ? 0.34 : 1.3, fy: v.u.y + 2 + 3 * hash2(i, 5, 3), seed: i + Math.round(T0 * 30) });
      v.dlDrop = T0; Sfx.play('dlSpill', Math.max(0, T0 - t));
    }
    if (v.dlDrop != null && !busy) { const u = t - v.dlDrop; if (u > 2.2) v.dlDrop = null; else if (u > 0.4) { p.face = 4; p.tip = Math.max(p.tip, 16); p.lean += 1; } }
    if (see > 0 || v.dlDrop != null) DL_FREE[v.u.id] = t;
    // smoke off the pipe: a curl now and then, more when he draws on it
    const n = Math.floor(t * 4), A0 = View.F && View.F.arrive && View.F.arrive[v.u.id];
    v.dlPre = A0 != null && t < A0 + 0.1;          // (not on the stage yet: no smoke, no glow)
    if (v.dlPuff !== n && !v.dlPre) { const first = v.dlPuff == null; v.dlPuff = n; if (!first && !(p.pt > 0.5) && !v.u.down && hash2(n, v.u.id, 77) < 0.45) { const b = dlAt(v, dlBowl(dlRig(p), p)); Fx.kind('dlPuff', { x: b.x, y: b.y - 2, vx: -View.dirOf(v.u) * 3, vy: -9, r: 1.4, t0: t, life: 1.6, seed: n }); } }
  },
  drawBack: null,
  glowOf(v, t, out) { if (!v.p || v.p.pt > 0.5 || v.u.down || v.dlPre) return; const b = dlAt(v, dlBowl(dlRig(v.p), v.p)); out.push({ x: b.x, y: b.y - 1, r: 9, col: [255, 140, 70], a: 0.16 + 0.05 * Math.sin(t * 3.1) }); },
};
const DL_FREE = {};          // (when each of them was last left alone: his idle starts from there)

// ---------------------------------------------------------------- the table, among the fighters
// It stands just behind him and a little further up the stage (DL_TX, DL_TY from where he stands), so the party sees him in
// front of it; in his fall he goes round behind it and sits, and is drawn behind it. Kept as a sprite; redrawn when what is
// on it changes. v.dlTab: { at (when it is down; before that it is in his hands), chips, cards, push (0..1: the chips across) }
const DL_TX = 30, DL_TY = -6, DL_SX = 30, DL_SY = -13;          // (the table; the stool)
function dlTableSprite(s) {
  const key = JSON.stringify(s); if (dlTableSprite.c[key]) return dlTableSprite.c[key];
  castRamps(DEAL); const R = DEAL.R, st = {};
  prBegin(-30, -30, 30, 6); dlTableAt({ x: 0, y: 0 }, 2, R, s); sprKeep(st, true, null, '#e4e8e0');
  return (dlTableSprite.c[key] = st);
}
dlTableSprite.c = {};
function dlStoolSprite() { if (dlStoolSprite.s) return dlStoolSprite.s; castRamps(DEAL); const st = {}; prBegin(-8, -12, 8, 4); dlStoolAt({ x: 0, y: 0 }, DEAL.R); sprKeep(st, true, null, '#e4e8e0'); return (dlStoolSprite.s = st); }
function dlBlit(q, st, x, y, d) { q.save(); q.translate(Math.round(x), Math.round(y)); if (d < 0) q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); }
function dlTableProp(v) {
  const V = View, F = V.F; if (!F || v.dlProp === F) return; v.dlProp = F;
  const arr = F.arrive && F.arrive[v.u.id] != null ? F.arrive[v.u.id] : null;
  v.dlTab = v.dlTab || { at: arr == null ? -1 : arr + DL_ARR.down, chips: arr == null ? 1 : 0, cards: 0, push: 0 };
  const u = v.u, d = () => View.dirOf(u);
  (V.props = V.props || []).push({ F, t0: 0, t1: 1e9, y: () => u.y + DL_SY, draw(q, t) { if (t >= v.dlTab.at) { const x = u.x - d() * DL_SX, y = u.y + DL_SY; q.globalAlpha = 0.35; q.fillStyle = '#05060c'; q.fillRect(Math.round(x) - 4, Math.round(y), 9, 1); q.globalAlpha = 1; dlBlit(q, dlStoolSprite(), x, y, d()); } } });
  V.props.push({ F, t0: 0, t1: 1e9, y: () => (v.dlBehind ? u.y + 0.5 : u.y + DL_TY), draw(q, t) {          // (dlBehind: his entrance or fall has him behind it, so it is drawn over him)
    const T = v.dlTab; if (t < T.at) return;
    const x = u.x - d() * DL_TX, y = u.y + DL_TY, s = { chips: [], cards: [] };
    const pot = typeof dlPotChips === 'function' ? dlPotChips(v, t) : null;          // (dealer-fx.js: what is in the pot)
    if (pot) s.chips = pot; else if (T.chips) { const k = Math.round(T.push * 8); s.chips.push([-4 + k, 5, 3], [-1 + k, 3, 4]); }
    for (let i = 0; i < T.cards; i++) s.cards.push([-9 + i * 3, i === 2 ? 2 : 1]);
    q.globalAlpha = 0.4; q.fillStyle = '#05060c'; q.fillRect(Math.round(x) - 14, Math.round(y), 28, 1); q.fillRect(Math.round(x) - 12, Math.round(y) + 1, 24, 1); q.globalAlpha = 1;
    dlBlit(q, dlTableSprite(s), x, y, d()); if (typeof tableNotches === 'function') dlNotchQ(q, x, y, tableNotches()); if (typeof dlPotDraw === 'function') dlPotDraw(q, v, t);
  } });
}

// a notch cut in the table's front edge for every fight the party has won from him (js/table.js keeps the count)
function dlNotchQ(q, x, y, n) { for (let i = 0; i < n; i++) { const nx = Math.round(x) - 11 + i * 3, ny = Math.round(y) - DL_TH; q.fillStyle = '#060403'; q.fillRect(nx, ny, 1, 2); q.fillStyle = '#8a6a4a'; q.fillRect(nx + 1, ny, 1, 1); } }

// ---------------------------------------------------------------- effects
const DL_SMOKE = ['#3e3c44', '#66646e', '#908e98', '#bab8c2'];
const dlPx = (q, x, y, c, a = 1, w = 1) => { if (a <= 0.05) return; q.globalAlpha = Math.ceil(clamp(a, 0, 1) * 5) / 5; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, 1); };
// a curl of pipe smoke: up, drifting, opening out, thinning from the middle
FX_KINDS.dlPuff = function (q, e, u, dt) {
  const r = e.r * (0.6 + 1.6 * u), x = e.x + e.vx * dt + Math.sin(dt * 3 + e.seed) * 1.5 * u, y = e.y + e.vy * dt, n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const d = Math.hypot(dx, dy) / r; if (d > 1 || hash2(dx + 9, dy + 9, e.seed) < u * 1.1 - 0.3 + (1 - d) * u * 0.5) continue; dlPx(q, x + dx, y + dy, dy + dx * 0.5 < -r * 0.2 ? DL_SMOKE[3] : DL_SMOKE[2], 0.7 - u * 0.5); }
  q.globalAlpha = 1;
};
// a card out of his hand: thrown up, turning (back, edge, face), and either caught again at once (back) or let fall to the
// floor, where it lies face up a while
FX_KINDS.dlSpill = function (q, e, u, dt) {
  const g = 150, land = (() => { const a = 0.5 * g, b = e.vy, c = e.y - e.fy; return (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a); })();
  const s = Math.min(dt, land), flut = e.back ? 0 : Math.sin(s * 14 + e.seed) * 4 * Math.min(1, s * 3);
  const x = e.x + e.vx * s * (e.back ? 1 - s / e.life : 1) + flut, y = e.back ? e.y + e.vy * s + 0.5 * g * s * s * 1.6 - (s / e.life) * 0 : Math.min(e.fy, e.y + e.vy * s + 0.5 * g * s * s);
  const a = dt > land ? 1 - clamp((dt - land - 0.6) / 0.3, 0, 1) : 1;
  const spin = dt > land ? 0 : s * 12 + e.seed, w = Math.abs(Math.cos(spin)), face = Math.cos(spin) < 0 && !e.back;
  const C = face ? ['#7a7468', '#dcd4c0', '#f4eedc'] : ['#0c2a1c', '#2a7048', '#5aa47a'], W = dt > land ? 3 : Math.max(1, Math.round(3 * w)), H = dt > land ? 1 : 4;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) dlPx(q, x - W / 2 + i, y - H + j, i === 0 || j === H - 1 ? C[0] : (i + j) % 3 ? C[1] : C[2], a);
  if (face || dt > land) dlPx(q, x - 0.5, y - Math.max(1, H / 2), '#a02430', a);
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- his entrance and his fall
// HIS ENTRANCE (ARRIVE.dealer, 5 s, star). He stands behind where the table will be, the table folded flat on its edge in front
// of him, one hand on it. He tips it over with that hand: it swings down level, the legs drop out, it lands on them with a
// knock. A hand into his blanket, a little stack of chips set down on the felt. The deck squared against the table edge, twice
// (he does this before every Showdown). Then he walks round the end of the table and stands in front of it.
// HIS FALL (FALL.dealer, 5.4 s). Rocked back, a breath. He turns, walks round behind the table and sits down on the stool. He
// lays his hand down face up (a bad one), looks at it, and pushes his chips across to the party with the back of his hand.
const DL_ARR = { down: 1.25, chips: 2.0 };
{
  const B = { tb: 2, lEx: 6, lEy: -17, lHx: 10, lHy: -14, rEx: 0, rEy: -18, rHx: 4, rHy: -15, wa: -80, face: 4, tip: 10, lean: 2 };
  dlPoseAdd('aHold', Object.assign({}, B, { tb: 1, lHx: 9, lHy: -18, lEy: -19 }));
  dlPoseAdd('aTip', Object.assign({}, B, { tb: 1.6, lHx: 12, lHy: -15, lean: 4, tip: 14 }));
  dlPoseAdd('aFlat', Object.assign({}, B, { tb: 2.2, lHx: 13, lHy: -10, lean: 6, drop: 2, tip: 16 }));
  dlPoseAdd('aDown', Object.assign({}, B, { tb: 0, dk: 1, lHx: 10, lHy: -15, lEy: -17, lean: 3, drop: 1, tip: 12 }));
  dlPoseAdd('aPocket', { ff: 5, fb: -4, lean: 1, tip: 2, rEx: -2, rEy: -17, rHx: 1, rHy: -18, lEx: 3, lEy: -18, lHx: 2, lHy: -21, chp: 1, dk: 0, face: 0 });
  dlPoseAdd('aSet', { ff: 6, fb: -4, lean: 6, drop: 2, tip: 14, rEx: -2, rEy: -17, rHx: 1, rHy: -16, lEx: 9, lEy: -17, lHx: 15, lHy: -14, chp: 1, dk: 0, face: 4 });
  dlPoseAdd('aSq0', { ff: 6, fb: -4, lean: 5, drop: 2, tip: 12, rEx: 3, rEy: -18, rHx: 12, rHy: -15, wa: -60, lEx: 8, lEy: -17, lHx: 14, lHy: -16, dka: -90, face: 4 });
  dlPoseAdd('aSq1', Object.assign({}, DL_POSES.aSq0, { lHy: -13.5, rHy: -13 }));
  dlPoseAdd('aWalk', Object.assign({}, DL_POSES.idle, { face: 0, tip: 4 }));
  // his fall
  dlPoseAdd('fBack', { ff: 4, fb: -7, drop: 2, lean: -3, tip: -6, rEx: 2, rEy: -20, rHx: 7, rHy: -20, wa: -80, lEx: 4, lEy: -18, lHx: 7, lHy: -17, face: 3 });
  dlPoseAdd('fBreath', { ff: 5, fb: -5, drop: 2, lean: 3, tip: 16, rEx: 2, rEy: -19, rHx: 7, rHy: -19, wa: -80, lEx: 5, lEy: -18, lHx: 8, lHy: -18, face: 4 });
  dlPoseAdd('fAway', Object.assign({}, DL_POSES.fBreath, { fl: 0, face: 0, tip: 6, lean: 1 }));
  dlPoseAdd('fSit', { fl: 1, ff: 7, fb: 5, drop: 7, lean: 3, tip: 8, rEx: 4, rEy: -17, rHx: 10, rHy: -15, wa: -80, lEx: 6, lEy: -16, lHx: 11, lHy: -14, sit: 1, face: 4 });
  dlPoseAdd('fLay', Object.assign({}, DL_POSES.fSit, { rEx: 6, rEy: -17, rHx: 15, rHy: -14, lean: 7, tip: 16, fan: 0 }));
  dlPoseAdd('fLook', Object.assign({}, DL_POSES.fSit, { rHx: 9, rHy: -14, tip: 18, lean: 6, face: 4, dk: 0 }));
  dlPoseAdd('fPush', Object.assign({}, DL_POSES.fSit, { rEx: 7, rEy: -17, rHx: 18, rHy: -14, lean: 9, tip: 10, face: 0, dk: 0 }));
  dlPoseAdd('fRest', Object.assign({}, DL_POSES.fSit, { rEx: 2, rEy: -15, rHx: 6, rHy: -13, lHx: 8, lHy: -13, lean: 1, tip: 4, face: 2, dk: 0, pt: 1 }));
}
// a walk laid over a pose: d pixels gone (down when going backwards), w how much of it; the planted foot stays put
function dlWalk(p, d, stride, w) {
  const foot = ph => { const c = ((ph % 2) + 2) % 2; return c < 1 ? { x: stride * (0.5 - c), up: 0 } : { x: stride * (c - 1.5), up: 3 * Math.sin((c - 1) * Math.PI) }; };
  const a = foot(d / stride + 0.5), b = foot(d / stride + 1.5);
  p.ff += (a.x + 2 - p.ff) * w; p.fb += (b.x - p.fb) * w; p.ffy += a.up * w; p.fby += b.up * w;
}
const dlQ = s => Math.floor(s * 30 + 1e-6) / 30;
// the way round the end of the table, from where he stands to behind it: [seconds into the walk, x back, y up the stage]
const DL_ROUND = [[0, 0, 0], [0.5, 0, -9], [1.5, DL_SX, DL_SY - 1]];
const dlRoute = k => { const L = DL_ROUND; let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; const [t0, x0, y0] = L[i], [t1, x1, y1] = L[i + 1], f = clamp((k - t0) / (t1 - t0), 0, 1); return { x: lerp(x0, x1, f), y: lerp(y0, y1, f) }; };
// (the user, after step 1: "i want him to enter by flinging a card from off screen at the player and hitting them for 1 damage")
// So he opens on a card out of nowhere: it flies in from off the stage, spinning, and hits the hero nearest him for 1 (the engine
// does the damage: ARRIVE[kind].hit, js/engine.js fightUpdate). Then he walks on with the folded table and sets up as before.
const DL_IN = { throw: 0.15, fly: 0.4, walk0: 0.8, walk1: 2.9, off: 210 }, DL_O = 2.4;          // (DL_O: the table, chips and squaring, later by this much)
DL_ARR.down += DL_O; DL_ARR.chips += DL_O;
const dlNearHero = u => { const L = View.F ? View.F.living('hero') : []; return L.length ? L.reduce((b, q) => (Math.abs(q.x - u.x) < Math.abs(b.x - u.x) ? q : b)) : null; };
const dlChest = h => ({ x: h.x + 2, y: h.y - 22 });
ARRIVE.dealer = {
  len: 5.0 + DL_O, star: true, cam: { dx: -110, dy: -60, z: 0.64 },
  hit: { at: DL_IN.throw + DL_IN.fly, dmg: 1 },
  keys: [[0, 'aHold'], [0.7 + DL_O, 'aHold'], [0.95 + DL_O, 'aTip', 0.25, 'out'], [1.15 + DL_O, 'aFlat', 0.2, 'in'], [1.25 + DL_O, 'aDown', 0.08, 'out'], [1.45 + DL_O, 'aDown'], [1.7 + DL_O, 'aPocket', 0.25], [1.82 + DL_O, 'aPocket'], [2.0 + DL_O, 'aSet', 0.18, 'out'],
    [2.2 + DL_O, 'aSet'], [2.45 + DL_O, 'aSq0', 0.25], [2.6 + DL_O, 'aSq1', 0.08, 'in'], [2.7 + DL_O, 'aSq0', 0.1], [2.8 + DL_O, 'aSq1', 0.08, 'in'], [2.95 + DL_O, 'aSq0', 0.12], [3.2 + DL_O, 'aWalk', 0.25], [4.6 + DL_O, 'aWalk'], [5.0 + DL_O, 'idle', 0.4]],
  at(v, s0, p) {
    const s = dlQ(s0), d = View.dirOf(v.u);
    if (s < DL_IN.walk1) {          // (off the stage; then walking on, the table held upright in front of him)
      const k = clamp((s - DL_IN.walk0) / (DL_IN.walk1 - DL_IN.walk0), 0, 1), x = lerp(DL_IN.off, DL_SX, k);
      if (k > 0 && k < 1) dlWalk(p, (DL_IN.off - x), 8, smooth(clamp(k / 0.06, 0, 1)) * (1 - smooth(clamp((k - 0.94) / 0.06, 0, 1))));
      v.dlBehind = true;
      return { dx: -d * x, dy: DL_SY - 1 };
    }
    const k = clamp((s - 3.1 - DL_O) / 1.5, 0, 1), back = dlRoute(1.5 * (1 - k));
    if (s > 3.1 + DL_O && s < 4.6 + DL_O) dlWalk(p, 1.5 * k * 26, 7.6, smooth(clamp((s - 3.1 - DL_O) / 0.12, 0, 1)) * (1 - smooth(clamp((s - 4.48 - DL_O) / 0.12, 0, 1))));
    if (v.dlTab && s >= DL_ARR.chips) v.dlTab.chips = 1;
    v.dlBehind = back.y < DL_TY;
    return { dx: -d * back.x, dy: back.y };
  },
  // the card's blow: a sting more than a hit (a short flinch, the number, a little puff of paper), and the card drops at his feet
  onHit(V, e) {
    const hv = V.of(e.unit), c = dlChest(e.unit), d = -View.dirOf(e.by);
    if (hv) { hv.hit = { t0: e.t, amp: 3, dir: -d, fl: 0 }; hv.flashT = e.t; }          // (a jolt, not the hurt pose: it is 1 damage)
    Sfx.play('dlCardHit'); Sfx.play('hurt');
    V.num(e.unit, c.x, c.y, e.dmg, 'taken', e.t, { by: e.by });
    Fx.sparks({ x: c.x, y: c.y, dx: d, dy: -0.4, n: 5, speed: 70, t0: e.t, tones: ['#f4eedc', '#dcd4c0', '#5aa47a'] });
    V.shake = { t0: e.t, amp: 1.5, dir: -d, len: 0.12 };
    Fx.kind('dlSpill', { x: c.x + d * 2, y: c.y, vx: d * 18, vy: -30, back: false, t0: e.t, life: 2.2, fy: e.unit.y + 3, seed: 3 });
  },
  cues: [
    [DL_IN.throw, (V, v, t) => {          // (the card, out of nowhere: from off the stage on his side, at the hero nearest him)
      const h = dlNearHero(v.u); if (!h) return; const c = dlChest(h), d = View.dirOf(v.u);
      Fx.kind('dlThrow', { x0: v.u.x - d * (DL_IN.off + 20), y0: v.u.y - 30, x1: c.x, y1: c.y, t0: t, life: DL_IN.fly }); Sfx.play('dlFling');
    }],
    [DL_IN.walk0 + 0.1, () => Sfx.play('dlCloth')],
    [0.98 + DL_O, () => Sfx.play('dlCloth')],
    [DL_ARR.down, (V, v, t) => { Sfx.play('dlTable'); const x = v.u.x - View.dirOf(v.u) * DL_TX, y = v.u.y + DL_TY; for (const dd of [1, -1]) Fx.dust({ x: x + dd * 11, y, dir: dd, n: 3, t0: t }); }],
    [DL_ARR.chips, () => Sfx.play('dlChips')], [2.6 + DL_O, () => Sfx.play('dlSquare')], [2.8 + DL_O, () => Sfx.play('dlSquare')],
  ],
};
// the flung card: flat and spinning (wide, thin, wide), a straight line, two short broken lines trailing off its corners
FX_KINDS.dlThrow = function (q, e, u) {
  const k = clamp(u, 0, 1), x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k) - 6 * Math.sin(Math.PI * k)), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  for (let i = 4; i < 22; i++) if (i % 5 !== 0) { dlPx(q, x - ux * i, y - uy * i - 2, '#dcd4c0', 0.8 - i * 0.035); dlPx(q, x - ux * i, y - uy * i + 2, '#dcd4c0', 0.6 - i * 0.027); }
  const c = Math.cos(k * 30), w = Math.max(1, Math.round(5 * Math.abs(c))), face = c < 0, H = 6;          // (spinning on its long axis: face, edge, back)
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) { const edge = i === 0 || i === w - 1 || j === 0 || j === H - 1; dlPx(q, x - Math.floor(w / 2) + i, y - 3 + j, face ? (edge ? '#b4ac98' : '#f4eedc') : (edge ? '#f4eedc' : '#2a7048')); }
  if (face && w >= 3) dlPx(q, x, y, '#a02430');
  q.globalAlpha = 1;
};
FALL.dealer = {
  len: 5.4, lie: 1.2,
  keys: [[0, 'hurt'], [0.3, 'fBack', 0.3, 'out'], [0.7, 'fBack'], [1.0, 'fBreath', 0.3], [1.3, 'fBreath'], [1.42, 'fAway', 0.12], [2.9, 'fAway'], [3.15, 'fSit', 0.25, 'in'], [3.35, 'fSit'],
    [3.6, 'fLay', 0.25, 'out'], [3.75, 'fLay'], [4.0, 'fLook', 0.25], [4.35, 'fLook'], [4.55, 'fPush', 0.2, 'out'], [4.8, 'fPush'], [5.2, 'fRest', 0.4]],
  at(v, s0, p) {
    const s = dlQ(s0), d = View.dirOf(v.u), k = clamp((s - 1.4) / 1.5, 0, 1), at = dlRoute(1.5 * k);
    if (s > 1.4 && s < 2.9) dlWalk(p, 1.5 * k * 30, 7.6, smooth(clamp((s - 1.4) / 0.12, 0, 1)) * (1 - smooth(clamp((s - 2.78) / 0.12, 0, 1))));
    if (v.dlTab) { if (s >= 3.65) v.dlTab.cards = 5; v.dlTab.push = smooth(clamp((s - 4.4) / 0.4, 0, 1)); }
    v.dlBehind = at.y < DL_TY;
    return { dx: -d * at.x, dy: at.y };
  },
  cues: [
    [0.9, () => Sfx.play('dlCloth')], [3.15, () => Sfx.play('dlSit')], [3.62, () => Sfx.play('dlLay')], [4.45, () => Sfx.play('dlChips')],
  ],
};

// ---------------------------------------------------------------- his sounds: paper, wood, clay chips, wool
Object.assign(SOUNDS, {
  dlFling(S, t) { S.swish(t, { dur: 0.34, f0: 2600, fp: 4200, f1: 1800, q: 2.2, gain: 0.06, peak: 0.7, pan: 0.5 }); },
  dlCardHit(S, t) { S.burst(t, { dur: 0.03, f: 2400, q: 2.6, gain: 0.22 }); S.burst(t + 0.01, { dur: 0.06, f: 900, q: 1.4, gain: 0.12 }); },
  dlStep(S, t) { S.burst(t, { dur: 0.05, f: 700, f1: 240, type: 'lowpass', gain: 0.08 }); },
  dlCloth(S, t) { S.swish(t, { dur: 0.22, f0: 320, fp: 760, f1: 340, q: 0.7, gain: 0.07, peak: 0.5, pan: 0.3 }); },
  dlTable(S, t) { S.burst(t, { dur: 0.05, f: 380, q: 2.4, gain: 0.32 }); S.tone(t, 0.14, { type: 'triangle', f0: 170, f1: 110, gain: 0.14, attack: 0.002 }); S.burst(t + 0.05, { dur: 0.03, f: 520, q: 3, gain: 0.16 }); },
  dlChips(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.028 + 0.006 * (i % 2), 0.05, { type: 'triangle', f0: 2300 + 260 * (i % 3), f1: 2100, gain: 0.04, attack: 0.001 }); },
  dlSquare(S, t) { S.burst(t, { dur: 0.025, f: 1500, q: 2, gain: 0.12 }); S.burst(t + 0.012, { dur: 0.04, f: 600, q: 1.5, gain: 0.08 }); },
  dlSpill(S, t) { for (let i = 0; i < 5; i++) S.swish(t + i * 0.03, { dur: 0.05, f0: 1800, fp: 3400, f1: 2000, q: 1.4, gain: 0.04, peak: 0.4, pan: 0.2 }); },
  dlSit(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.15, gain: 0.2 }); S.burst(t + 0.02, { dur: 0.04, f: 450, q: 2, gain: 0.1 }); },
  dlLay(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.06, { dur: 0.02, f: 1900, q: 2.2, gain: 0.08 }); },
});
