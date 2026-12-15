'use strict';
// Three looks for THE DEALER (plan 56 section 2; area 1 act 1's road), for the user to pick from before any animating.
// All three: a dark body, one accent of table green, a deck that never leaves his hands, the party's height. No coin anywhere
// (Six-Shot's): cards, dice and chips only. His element is paper and bone: cards that cut the air with a thin white edge.
//  A · THE ROAD SHARP: a long travelling coat, a flat wide hat, the sleeves pinned up to the elbow to show he hides nothing,
//      the folding table strapped on his back like a pack. Action: Deal, three cards thumbed off at three heights.
//  B · THE HOUSE: a waistcoat, arm garters, neat hair, a green eyeshade. Looks like he works somewhere much nicer and got
//      lost. Action: Cut the Deck, the deck sprung from hand to hand in a long ribbon over his head.
//  C · THE OLD HAND: grey, a blanket over his shoulders, fingerless gloves, a pipe. Action: the Showdown, one card flicked
//      flat and fast from two fingers, the pipe still in his teeth.

const DL_R = {
  coat: ['#0b090a', '#1c1717', '#2f2826', '#4a403b'], coatF: ['#070606', '#131010', '#211c1b', '#342d2a'],
  vest: ['#0a0c0b', '#171c1a', '#27302c', '#3e4a44'], vestF: ['#060807', '#101412', '#1b221f', '#2b3530'],
  shirt: ['#3c3a40', '#69666e', '#94919a', '#bcb9c2'], shirtF: ['#2a282e', '#4a484f', '#6a6870', '#8a8890'],
  wool: ['#1a1a1c', '#333337', '#4e4e54', '#727278'], woolF: ['#111113', '#232326', '#36363b', '#4e4e54'],
  felt: ['#0a2418', '#16402a', '#22643f', '#3c9060'], card: ['#7a7468', '#b4ac98', '#dcd4c0', '#f4eedc'],
  back: ['#0c2a1c', '#174a30', '#2a7048', '#5aa47a'], wood: ['#120b07', '#2a1a10', '#46301e', '#6a4c32'],
  leg: ['#0e0d10', '#1d1b20', '#302d34', '#48444d'], legF: ['#09080a', '#141216', '#211f25', '#33303a'],
  boot: ['#0a0807', '#1d1612', '#33271f', '#54423a'], leather: ['#160d08', '#331f13', '#52341f', '#7a5232'],
  tin: ['#2a2c30', '#5c6068', '#9298a2', '#d4d8de'], skin: ['#4a281c', '#8a5638', '#be8456', '#e0ac7c'],
  grey: ['#3a3a40', '#6c6c74', '#a0a0a8', '#d0d0d6'], smoke: ['#3e3c44', '#66646e', '#908e98', '#bab8c2'],
  bone: ['#5a5040', '#948670', '#c2b498', '#e6dcc2'], red: ['#3a0a10', '#6e1420', '#a02430', '#cc4848'],
};
const DL_PAL = { 1: '#0b090a', 2: '#1e1918', 3: '#332b28', 4: '#4c423c', G: '#2a7048', g: '#174a30', Y: '#5aa47a', h: '#100c0c', H: '#271e1b', J: '#413430',
  a: '#4a281c', s: '#94603e', S: '#cc9464', T: '#e8b888', e: '#0a0606', i: '#3c9060', l: '#3a2a22', m: '#6a4030', n: '#2a2220',
  c: '#0b090a', C: '#1c1717', d: '#2f2826', D: '#4a403b', k: '#2a282e', K: '#4a484f', w: '#6a6870', W: '#94919a',
  b: '#160d08', B: '#52341f', t: '#9298a2', v: '#171c1a', V: '#27302c', x: '#3e4a44', r: '#a02430' };

// ---------------------------------------------------------------- cards, the deck, the table
// one card: centre c, turned ang degrees, w x h (a long side along ang+90), face up (pale with a suit pip) or its green back
function dlCard(c, ang, R, face = true, suit = 'blade', w = 3.2, h = 4.6) {
  const at = castAt(c, ang), P = [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)];
  prPart(); prPoly(P, face ? R.card : R.back, 0);
  if (!face) { prLine(P[0], P[1], R.card.l, true); prLine(P[1], P[2], R.card.l, true); prLine(P[2], P[3], R.card.l, true); prLine(P[3], P[0], R.card.l, true); return; }
  // (the suit: a red pip for Blade and Cup, black for Leaf and Stone; a pixel or two, read by colour and place)
  const col = suit === 'blade' || suit === 'cup' ? R.red.l : R.coat.m;
  prDot(at(0, -0.4), col); prDot(at(0, 0.6), col);
  if (suit === 'blade') prDot(at(0, -1.4), col); else if (suit === 'stone') prDot(at(0.8, 0.6), col);
  if (h > 5.5) { prDot(at(-w / 2 + 0.8, -h / 2 + 0.8), col); prDot(at(w / 2 - 0.8, h / 2 - 0.8), col); }
}
// a card in flight with the thin white edge it cuts through the air: a streak back to where it came from
function dlThrown(c, from, ang, R, suit, seed = 1, face = true) {
  // (two thin broken lines off the card's trailing corners, short, fading: the air it cuts, not a stick behind it)
  const L = Math.hypot(c.x - from.x, c.y - from.y), u = { x: (from.x - c.x) / L, y: (from.y - c.y) / L }, n = { x: -u.y, y: u.x }, T = Math.min(L, 13);
  for (const sd of [-1.9, 1.9]) for (let k = 3; k < T; k += 0.5) {
    const f = k / T; if (hash2(Math.floor(k * 2), seed + (sd > 0 ? 9 : 0), 3) < 0.15 + f * 0.6) continue;
    rbSpeck({ x: c.x + u.x * k + n.x * sd * (1 - f * 0.5), y: c.y + u.y * k + n.y * sd * (1 - f * 0.5) }, f < 0.35 ? R.card.h : R.card.m);
  }
  dlCard(c, ang, R, face, suit, 4.4, 6.2);
}
// the deck held in a hand: a squared block of cards, its long edge striped pale where the cards show, the back green on top
function dlDeck(h, ang, R, n = 5) {
  const at = castAt(h, ang);
  prPart(); prPoly([at(-1.8, -2.6), at(1.8, -2.6), at(1.8, 2.6), at(-1.8, 2.6)], R.back, 0.3);
  for (let i = 0; i < n; i++) prLine(at(1.8 - i * 0.6, -2.6), at(1.8 - i * 0.6, 2.6), i % 2 ? R.card.l : R.card.m, true);
  prDot(at(-1, -1.6), R.back.h);
}
// a fan of cards spread from the hand (one face up, the rest backs)
function dlFan(h, a0, a1, R, n = 5, up = 2) {
  for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)), c = castAt(h, a)(3.4); dlCard(c, a, R, i === up, ['blade', 'leaf', 'cup', 'stone', 'blade'][i % 5], 3, 4.6); }
}
// the folding table folded flat: a board with green felt on one face and brass-less tin hinges, its legs strapped along it
function dlTableFolded(a, ang, R, L = 22, W = 13) {
  const at = castAt(a, ang), P = [at(0, -W / 2), at(L, -W / 2), at(L, W / 2), at(0, W / 2)];
  prPart(); prPoly(P, R.wood, 0.4); prStrokes(R.wood, ang * D2R, { len: 8, wid: 1, seed: 5, clump: 0.3 });
  prLine(at(1, -W / 2 + 1), at(L - 1, -W / 2 + 1), R.felt.l, true); prLine(at(1, -W / 2 + 2), at(L - 1, -W / 2 + 2), R.felt.m, true);
  for (const k of [0.2, 0.8]) { prPart(); prCap(at(L * k, -W / 2 - 0.4), at(L * k, W / 2 + 0.4), 0.7, 0.7, R.leather); }
  for (const k of [0.33, 0.66]) prDot(at(L * k, W / 2 - 1), R.tin.l);
  prPart(); prCap(at(1.5, W / 2 + 1.2), at(L - 1.5, W / 2 + 1.2), 0.8, 0.8, R.wood);          // (a folded leg)
}
// the coat's skirts: the far tail, then (called again) the near one; fl 0..1 how far they fly back
function dlTails(G, W, WF, fl, far, len = 8, w1 = 5) {
  const a = { x: far ? -2 : -4, y: G.hipY + 0.5 }, ph = far ? 2.1 : 0.4;
  const P = rbCurve(a, (far ? 106 : 96) + fl * (far ? 80 : 60), len, fl ? 2.9 : 2.1, 0.5 - fl * 0.1, 4 + 7 * fl, ph * 2);
  prPart(); prRibbon(P, 2.6, w1, far ? WF : W, { phase: ph });
}
// a pixel thread of smoke rising from p and wandering
function dlWisp(p, R, n = 22, seed = 1) {
  for (let i = 0; i < n; i++) { const k = i / n, x = p.x + Math.sin(k * 6 + seed) * (0.5 + 2.4 * k) - k * 3, y = p.y - i * 0.8; if (hash2(i, seed, 8) < k * 0.55) continue; rbSpeck({ x, y }, k < 0.35 ? R.smoke.h : R.smoke.l); if (k > 0.3) rbSpeck({ x: x + 1, y }, R.smoke.m); }
}

// ---------------------------------------------------------------- A · the Road Sharp
const DLA = { hip: 17.4, sh: 11.6, thigh: 7.6, shin: 7.8, headUp: 29, pal: DL_PAL, ramps: DL_R };
DLA.head = rbPad([
  '.........111111.........',
  '........12333321........',
  '.......1222333321.......',
  '.......1222223321.......',
  '.......gGGGGGGGYg.......',
  '.1111112222222222111111.',
  '1233333333333333333333321',
  '.111111111111111111111..',
  '....hJHhlllllllll.......',
  '...hHJHhsSSSSSSSa.......',
  '...hJHhhsSeSSSSeS.......',
  '...hHJhhsSiSSSSiS.......',
  '...hJHh.sSSSSTSSs.......',
  '....hJh.asSSSSSSa.......',
  '....hh..anmmmmSa........',
  '.........annnnsa........',
  '..........asSa..........'], 24);
DLA.torso = rbPad([
  '.....cGGGGc.....',
  '...cCdGgYGdCc...',
  '..cCdDkKGgKDdc..',
  '..cCdDkKKgkDdc..',
  '.cCdDDkKKKkDDdc.',
  '.cCdDdkKwKkdDdc.',
  '.cCdDdkKKKkdDdc.',
  '..cCdDkKwKkdDc..',
  '..cCdDkKKKkdDc..',
  '..cCdDkKwKkdDc..',
  '...cCdkKKKkdc...',
  '...bBBBtBBBBb...',
  '...cCdkKKKkdc...',
  '..cCdDkKkKkDdc..',
  '..cCdDckkkkdDdc.',
  '.cCdDDc..kcDDdc.']);
rbLook('dlA', 'The Road Sharp', DLA, {
  // easy weight on the back leg, the deck low in one hand, the other cutting it one-handed, a card walked over the knuckles
  idle: { ff: 7, fb: -4, lean: -1, tip: 8, rEx: -4, rEy: -21, rHx: 4, rHy: -22, wa: -70, lEx: 6, lEy: -21, lHx: 9, lHy: -23 },
  // Deal: a long step in, the throwing arm flung out level, three cards in the air at three heights, the deck held back
  act: { ff: 12, fb: -10, drop: 5, lean: 3, tip: 0, rEx: 7, rEy: -27, rHx: 15, rHy: -29, wa: -10, lEx: -5, lEy: -22, lHx: -6, lHy: -25 },
}, { tall: 56, rim: '#e4ecd8' }, (p, R, G, ch) => {
  const act = p.drop > 3, fl = act ? 1 : 0;
  // the table on his back, over the far shoulder, strapped
  dlTableFolded({ x: -13 + G.lean * 0.6, y: G.sR.y - 9 }, act ? 72 : 80, R, 24, 13);
  dlTails(G, R.coat, R.coatF, fl, true, 9);
  // the far arm: coat sleeve pinned up to the elbow, the forearm bare
  { const e = G.elL, h = G.handL; prPart(); prCap(G.sL, e, 2.1, 1.9, R.coatF); prPart(); prEll(e, 1.9, 1.5, R.coatF); prPart(); prCap(e, h, 1.4, 1.2, R.skin); prPart(); prEll(h, 1.3, 1.2, R.skin); prDot(rbOff(e, 0, -1.2), R.tin.l); }
  if (!act) dlDeck(G.handL, -80, R); else dlDeck(rbOff(G.handL, 0, -1), -100, R);
  castLeg(G.back, R.legF, R.boot, { r: 2.1, boot: 0.15 }); castLeg(G.front, R.leg, R.boot, { r: 2.2, boot: 0.15 });
  dlTails(G, R.coat, R.coatF, fl, false, 9);
  castTorso(DLA, G, DLA.torso, ch);
  // the straps of the pack, over the near shoulder and down to the belt
  { const a = rbOff(G.sR, 1, -1), b = { x: 4 + G.lean * 0.3, y: G.hipY - 1 }; prPart(); prNoRim(); prCap(a, b, 0.8, 0.8, R.leather); prDot(rbMix(a, b, 0.4), R.tin.l); }
  rbHead(G, DLA.head, ch, p.tip, -4, -2);
  // the near arm, sleeve pinned up the same way
  { const e = G.elR, h = G.hand; prPart(); prCap(G.sR, e, 2.3, 2, R.coat); prPart(); prEll(e, 2, 1.6, R.coat); prDot(rbOff(e, 0, -1.3), R.tin.l); prPart(); prCap(e, h, 1.5, 1.3, R.skin); prPart(); prEll(h, 1.4, 1.2, R.skin); }
  if (act) {
    // the three cards: low, middle, high, fanning out from the open hand, each with its thin white edge
    const H = rbOff(G.hand, 1, 0);
    dlThrown({ x: H.x + 30, y: H.y - 12 }, H, -18, R, 'blade', 1, false);
    dlThrown({ x: H.x + 36, y: H.y + 1 }, H, 4, R, 'leaf', 2, true);
    dlThrown({ x: H.x + 27, y: H.y + 15 }, H, 24, R, 'cup', 3, false);
    for (let i = 0; i < 6; i++) rbSpeck(castAt(H, -30 + i * 12)(3 + 2 * hash2(i, 4, 4)), R.card.h);
  } else {
    // the card being walked over his knuckles, stood on its edge, catching the light
    dlCard(rbOff(G.hand, 0.6, -3.4), 72, R, true, 'blade', 2.4, 4);
  }
});

// ---------------------------------------------------------------- B · the House
const DLB = { hip: 17.6, sh: 11.6, thigh: 7.8, shin: 7.8, headUp: 29, ramps: DL_R,
  pal: Object.assign({}, DL_PAL, { h: '#0c0a0c', H: '#221c20', J: '#3c3238', G: '#2a7048', g: '#174a30', Y: '#78c494', q: '#103a24', c: '#060807', C: '#101412', d: '#1b221f', D: '#2b3530' }) };
DLB.head = rbPad([
  '..........hhhhh.........',
  '........hHHJJJHhh.......',
  '.......hHJJJJHHHHh......',
  '......hHHHJHHHHHHHh.....',
  '......hHHHHHJHHHHHHh....',
  '......gGGGGGGGGGGGGGYY..',
  '......hHqqqqqqqGGGGGGGY.',
  '......hHsSqqqqqlqq......',
  '......hHsSeSSSSeSS......',
  '.......hsSiSSSSiSS......',
  '.......hsSSSSSTSSs......',
  '........asSSSSSSSa......',
  '........asSmmmmSa.......',
  '.........asSSSSa........',
  '..........asSsa.........',
  '...........sss..........'], 24);
DLB.torso = rbPad([
  '.....WWrrWW.....',
  '...wWWWrrWWWw...',
  '..wWWvVrrVvWWw..',
  '..wWvVVrVVVvWw..',
  '.wWWvVVxVVVvWWw.',
  '.wWWvVVtVVVvWWw.',
  '.wWWvVVxVVVvWWw.',
  '..wWvVVtVVVvWw..',
  '..wWvVVxVVvWWw..',
  '..wWvVVtVVvWWw..',
  '...wvVVxVVvWw...',
  '...vVVVtVVVv....',
  '...ckKKKKKKkc...',
  '..cCkKKkKKkKdc..',
  '..cCkKKk.KKkdc..',
  '.cCkKKc..kKKkc..']);
rbLook('dlB', 'The House', DLB, {
  // upright and neat, the deck fanned in front of his chest, reading his own cards
  idle: { ff: 4, fb: -3, lean: 0, tip: 8, rEx: 3, rEy: -20, rHx: 7, rHy: -24, wa: -100, lEx: 5, lEy: -20, lHx: 9, lHy: -23 },
  // Cut the Deck: stepping in, the deck sprung from the high hand to the low one in a long ribbon over his head
  act: { ff: 12, fb: -9, drop: 4, lean: 2, tip: -8, rEx: 4, rEy: -33, rHx: 10, rHy: -41, wa: -60, lEx: 9, lEy: -21, lHx: 15, lHy: -19 },
}, { tall: 55, rim: '#e8f0e0' }, (p, R, G, ch) => {
  const act = p.drop > 3;
  // the far arm: shirt sleeve, a garter round the upper arm
  castArm(G.sL, G.elL, G.handL, R.shirtF, R.skin, 2); { const g = rbMix(G.sL, G.elL, 0.55); prPart(); prCap(rbOff(g, -0.6, -1.4), rbOff(g, 0.6, 1.4), 0.8, 0.8, R.felt); }
  if (!act) dlFan(G.handL, -150, -40, R, 5, 3);
  castLeg(G.back, R.legF, R.boot, { r: 2, boot: 0 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0 });
  for (const L of [G.back, G.front]) prDot(rbOff(L.F, 1.4, -0.4), R.boot.h);          // (polished)
  castTorso(DLB, G, DLB.torso, ch);
  // a watch chain across the waistcoat, tin, not gold
  { const a = { x: -2 + G.lean * 0.4, y: G.hipY - 6 }, b = { x: 4 + G.lean * 0.4, y: G.hipY - 5 }; prPart(); prNoRim(); prChain([a, rbMix(a, b, 0.5), b].map((q, i) => rbOff(q, 0, i === 1 ? 1.2 : 0)), [0.45, 0.45, 0.45], R.tin); }
  rbHead(G, DLB.head, ch, p.tip, -4, -1);
  castArm(G.sR, G.elR, G.hand, R.shirt, R.skin, 2.1); { const g = rbMix(G.sR, G.elR, 0.55); prPart(); prCap(rbOff(g, -0.7, -1.5), rbOff(g, 0.7, 1.5), 0.9, 0.9, R.felt); prDot(g, R.felt.h); }
  if (act) {
    // the ribbon of cards: an arch from the high hand down to the low one, each card a little turned, backs and edges
    const A = G.hand, B = G.handL, top = { x: (A.x + B.x) / 2 + 12, y: Math.min(A.y, B.y) - 14 };
    for (let i = 0; i <= 40; i++) {
      const k = i / 40, q = { x: (1 - k) * (1 - k) * A.x + 2 * k * (1 - k) * top.x + k * k * B.x, y: (1 - k) * (1 - k) * A.y + 2 * k * (1 - k) * top.y + k * k * B.y };
      const d = { x: 2 * (1 - k) * (top.x - A.x) + 2 * k * (B.x - top.x), y: 2 * (1 - k) * (top.y - A.y) + 2 * k * (B.y - top.y) }, ang = Math.atan2(d.y, d.x) / D2R;
      // (each card seen nearly edge-on: a pale sliver across the ribbon, now and then a green back turning)
      const nx = -Math.sin(ang * D2R), ny = Math.cos(ang * D2R), half = 2.2 + 0.6 * Math.sin(k * Math.PI);
      for (let w = -half; w <= half; w += 0.5) rbSpeck({ x: q.x + nx * w, y: q.y + ny * w }, i % 7 === 3 ? R.back.l : Math.abs(w) > half - 0.6 ? R.card.d : i % 2 ? R.card.m : R.card.l, 0, true);
    }
    dlDeck(A, -60, R, 3); dlDeck(B, 30, R, 3);
    for (let i = 0; i < 8; i++) rbSpeck({ x: top.x - 10 + 20 * hash2(i, 5, 1), y: top.y - 3 + 8 * hash2(i, 5, 2) }, R.card.h);
  } else dlDeck(G.hand, -70, R);
});

// ---------------------------------------------------------------- C · the Old Hand
const DLC = { hip: 16.8, sh: 11.4, thigh: 7.4, shin: 7.6, headUp: 28.4, ramps: DL_R,
  pal: Object.assign({}, DL_PAL, { h: '#5c5c62', H: '#8c8c94', J: '#b8b8c0', a: '#4a2c20', s: '#8a5a3c', S: '#b88060', T: '#d0a07e', m: '#9a9aa2', n: '#6c6c74',
    c: '#111113', C: '#232326', d: '#36363b', D: '#4e4e54', p: '#3a2216', P: '#6a4428', o: '#d86a30' }) };
DLC.head = rbPad([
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
  '............nnn.........'], 24);
DLC.torso = rbPad([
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
  '.cCdDDc..kcDDc..']);
rbLook('dlC', 'The Old Hand', DLC, {
  // a little stooped, the blanket round him, shuffling slowly with both hands, the pipe going
  idle: { ff: 5, fb: -4, lean: 2, tip: 8, rEx: 2, rEy: -19, rHx: 7, rHy: -21, wa: -80, lEx: 6, lEy: -19, lHx: 9, lHy: -21 },
  // the Showdown: turned side on, the card flicked flat from two fingers across his body, the deck squared at his hip
  act: { ff: 11, fb: -9, drop: 4, lean: 3, tip: 0, rEx: 5, rEy: -24, rHx: 13, rHy: -27, wa: -6, lEx: -3, lEy: -19, lHx: -2, lHy: -16 },
}, { tall: 52, rim: '#e4e8e0' }, (p, R, G, ch) => {
  const act = p.drop > 3;
  // the blanket's far side hanging behind him, woven with one green stripe
  const blanket = (far) => {
    const s = far ? G.sL : G.sR, P = rbCurve(rbOff(s, far ? 1 : -2, -1), far ? (act ? 128 : 100) : (act ? 140 : 104), 6, 2.6, 0.6, 3, far ? 1 : 3);
    prPart(); prRibbon(P, 3.2, 4.8, far ? R.woolF : R.wool, { phase: far ? 2 : 0.6 });
    for (let i = 1; i < P.length - 1; i++) prDot(rbOff(P[i], far ? 0 : -1, 0), R.felt.l);
  };
  blanket(true);
  castArm(G.sL, G.elL, G.handL, R.woolF, R.skin, 2.1); prPart(); prCap(rbMix(G.elL, G.handL, 0.55), rbMix(G.elL, G.handL, 0.9), 1.6, 1.5, R.grey);          // (a fingerless glove)
  dlDeck(G.handL, act ? -96 : -80, R);
  castLeg(G.back, R.legF, R.boot, { r: 2, boot: 0.2 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0.2 });
  castTorso(DLC, G, DLC.torso, ch);
  blanket(false);
  rbHead(G, DLC.head, ch, p.tip, -4, -1);
  // the pipe: a long stem from the corner of his mouth to a bowl held low, a coal in it, smoke going up
  const bowl = rbOnHead(G, p.tip, 18.4, 13.2); prPart(); prEll(bowl, 1.4, 1.6, R.wood); prDot(rbOff(bowl, 0, -1.4), R.red.h);
  dlWisp(rbOff(bowl, 0, -3), R, act ? 14 : 24, act ? 3 : 1);
  castArm(G.sR, G.elR, G.hand, R.wool, R.skin, 2.2); prPart(); prCap(rbMix(G.elR, G.hand, 0.6), rbMix(G.elR, G.hand, 0.9), 1.7, 1.6, R.grey);
  if (act) {
    // the one card: flat and fast (a Blade), leaving a long thin white edge back to the two fingers
    dlThrown({ x: G.hand.x + 40, y: G.hand.y - 2 }, rbOff(G.hand, 1.5, 0), 0, R, 'blade', 7, true);
    for (let i = 0; i < 5; i++) rbSpeck(castAt(G.hand, -40 + i * 20)(2.5 + 2 * hash2(i, 7, 7)), R.card.h);
  } else {
    // shuffling: half the deck riffling down into the other half
    for (let i = 0; i < 5; i++) dlCard(rbOff(G.hand, 0.4 + i * 0.5, -1.4 + i * 0.9), -70 + i * 10, R, false, 'leaf', 2.6, 4);
  }
});
