'use strict';
// The Bell Wardens (area 1 act 3's second elite, at the Lantern Abbey): how they are drawn, how they move, their
// effects and sounds. Their moves and kits are in js/foes/warden-moves.js.
//
// Drawn the way the party is (js/cast.js): a hand-drawn head and torso in pixel letters, arms, legs, robes, chains
// and bells drawn in code, so they pose freely, with cloth trailing every move (view.js clothOf). They face the party
// by being drawn mirrored (fl 1 in every pose): in their poses x+ is toward the party.
//  - THE TALL WARDEN: a big man in his fifties, grey hair swept back, a short grey beard, calm pale eyes. The Abbey's
//    long grey robe with gold at the hem, a white stole down its front with the house's bell on it, a gold rope belt,
//    a long grey scapular down his back. In both hands, on a heavy chain, the Abbey's great bronze bell, green with
//    age, bigger than a man's chest. Its swing drives everything he does.
//  - THE QUICK WARDEN: a smaller woman in her forties, the Abbey's grey with the hood up (its long tail down her back,
//    the way the healer wears hers), a short gold-edged capelet, a white sash; auburn hair going grey under the hood.
//    A bronze hand bell in each hand, white ribbons tied at the handles.
// Their colour is the bells' green bronze and the pale green-white of their ringing; the warm gold of the house is
// their trim (the healer's lantern and gold come from the same house).
//
// Pose channels (js/cast.js's, plus): ba the great bell's angle on its chain (degrees, 90 hanging down, 0 out toward
// the party, -90 straight up); bl the chain's length from his hands to the bell's crown; bsw a copy of ba that the
// smoother lags (the bell's weight), shown as much as lw says (0 in strikes, so blows land where they are posed);
// bz the bell in front of his body (1) or behind it (0); ring how hard a bell is ringing (its shimmer); hs a copy of
// lean that the smoother lags (the robe's hem trailing the body); go, gait walking (gait set by the view). The quick
// one's bells are wa (near hand) and wb (far hand): a handle's angle from the hand, the bell beyond it (90 hanging
// mouth down). pk: how far she has gone toward him in the pair move (her part; js/foes/warden-moves.js partner).

// ---------------------------------------------------------------- the tall one's body
const BWT = { hip: 22, sh: 13, headUp: 31, thigh: 10, shin: 11, arm: [10.5, 10.5], pal: {
  1: '#101014', 2: '#26262e', 3: '#44444e', 4: '#72727e', 5: '#aeaeb8',
  a: '#7a4c3c', s: '#b48068', S: '#dcab8c', e: '#140e0e', i: '#a8d0e0',
  r: '#121218', R: '#22242e', t: '#383c4a', T: '#585e70',
  o: '#8a5a18', O: '#e8b84a', w: '#a8a4b0', W: '#eeecf4',
} };
BWT.head = [
  '......2332......',
  '....23434432....',
  '...2344545443...',
  '..234454545432..',
  '..2344SSSSSS43..',
  '.2343SSSSSSSSS..',
  '.234aSSSSSSSSSs.',
  '.234asS22SS22Ss.',
  '.23aasSSeSSSeSs.',
  '.234asSSiSSSiSs.',
  '.2344sSSSSSSsSs.',
  '..234sS44SS45S..',
  '..2344S455545a..',
  '...23445555544..',
  '....234555544...',
  '.....2344443....',
  '......2333......',
];
BWT.torso = [
  '.....rRttRr.....',
  '...rrRtoWotRr...',
  '..rRtTToWWoTtRr.',
  '.rRtTTToWWoTTtRr',
  'rRtTTTToWWoTTTtR',
  'rRtTTTToWOoTTTtR',
  'rRttTTToWWoTTttR',
  '.rRttTToWWoTttR.',
  '.rRttTToWWoTttR.',
  '.rRRttToWWotttR.',
  '..rRtttoWWottRr.',
  '..rRRttoWWottRr.',
  '..r1oOoOoOoOo1r.',
  '..rRttToWWoTtRr.',
  '..rRttToWWoTtRr.',
  '.rRtttToWWoTttRr',
  '.rRtttToWWoTttRr',
  '.rRtttToWWoTttRr',
];
BWT.ramps = {
  robe: ['#121218', '#22242e', '#383c4a', '#585e70'],
  robeF: ['#0c0c12', '#1a1c24', '#2c2f3c', '#444a5a'],
  white: ['#7c7888', '#b4b0bc', '#eeecf4', '#ffffff'],
  gold: ['#5a3a10', '#8a5a18', '#e8b84a', '#fff0b0'],
  skin: ['#7a4c3c', '#b48068', '#dcab8c', '#f8dcc4'],
  skinF: ['#5e3a30', '#946652', '#b88a70', '#d8b49c'],
  bronze: ['#16241e', '#2e4a3c', '#4e7a60', '#8ec8a4'],
  rim: ['#3a2a10', '#7a5a1c', '#c89a3c', '#f4dc8c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
  boot: ['#14100e', '#2a221c', '#463a2e', '#6a5a48'],
  dark: ['#060608', '#0e100e', '#16201a', '#22302a'],
};

// ---------------------------------------------------------------- the quick one's body
const BWQ = { hip: 14.6, sh: 10.4, headUp: 27.4, thigh: 6.2, shin: 6.6, arm: [7.2, 7.2], pal: {
  1: '#160c0a', 2: '#2c1812', 3: '#4a2a1c', 4: '#6e4028', 5: '#9a8a84',
  a: '#8a5440', s: '#c89474', S: '#ecc2a0', e: '#1a100a', i: '#7ab89a',
  r: '#121218', R: '#22242e', t: '#383c4a', T: '#585e70',
  o: '#8a5a18', O: '#e8b84a', w: '#a8a4b0', W: '#eeecf4',
} };
BWQ.head = [
  '.....rrRRRr.....',
  '...rrRtttTTRr...',
  '..rRttTTTTTtRr..',
  '.rRtTTTTTTTTtRr.',
  'rRtTTTTTTTTTTtRr',
  'rRtTTrrrrrrrrTtr',
  'rRtTr45543554rTr',
  'rRtr443S34S43rTr',
  'rRtr43SSSSSS3rTR',
  'rRtr3SaSSSaS3rTr',
  'rRtrsSeSSSeS3rTr',
  'rRtrsSiSSSiS3rT.',
  'rRRtrsSaSSSsrTr.',
  '.rRtrasSSSs.rT..',
  '..rRtrasSa..rT..',
  '...rRt.aa...T...',
];
BWQ.torso = [
  '.....rRtTtR.....',
  '...rrRtTTtRrr...',
  '..rRtTTTOTTtRr..',
  '.rRtTTTTOTTTtRr.',
  '.rRtTTTTOTTTtRr.',
  '..ooOoOoOoOoOo..',
  '...rRtTtwtRr....',
  '....rRtTwtRr....',
  '....rRtTwtRr....',
  '....wWWWWWWw....',
  '....wWWOWWWw....',
  '....rRtWWtRr....',
  '...rRtTWWtTRr...',
  '...rRtTWWtTRr...',
];
BWQ.ramps = Object.assign({}, BWT.ramps, {
  skin: ['#8a5440', '#c89474', '#ecc2a0', '#fff0dc'],
  skinF: ['#6e4234', '#a47a60', '#c8a088', '#e4c4a8'],
  hair: ['#160c0a', '#2c1812', '#4a2a1c', '#6e4028'],
  wood: ['#3a2a1c', '#6a4e34', '#9a7a54', '#c8a87c'],
});

// the tones of their ringing (light to dark) and their light
const BW_TONE = ['#ffffff', '#d8fff0', '#7ae0c0', '#2a8a6e', '#0e3a30'];
const BW_SOUR = ['#ffffff', '#f0ffd0', '#c8e07a', '#7a8a2a', '#2e3a10'];
const BW_LIGHT = [150, 255, 210];

// ---------------------------------------------------------------- the rig
// an elbow between shoulder s and hand h (upper arm L1, forearm L2), bent back and down (the guide: never out)
function bwElbow(s, h, L1, L2, bias = 1) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05) || 0.01;
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  // of the two bends, the one whose elbow sits further back (toward -x) and lower
  const e1 = { x: s.x + Math.cos(a + k) * L1, y: s.y + Math.sin(a + k) * L1 }, e2 = { x: s.x + Math.cos(a - k) * L1, y: s.y + Math.sin(a - k) * L1 };
  const sc = e => -e.x * bias + e.y * 0.6;
  return sc(e1) > sc(e2) ? e1 : e2;
}
// the body for a pose: cast.js's rig, walking feet, elbows by IK, and the hem's trail
function bwBody(C, p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: the feet pass under the robe by the distance covered (gait), one lifting as it swings through
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), st = C === BWT ? 7 : 5;
    q.ff = lerp(p.ff, 1.5 + st * s, go); q.fb = lerp(p.fb, -1.5 - st * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, Math.cos(ph)) * 2; q.fby = (p.fby || 0) + go * Math.max(0, -Math.cos(ph)) * 2;
    q.drop = p.drop + go * (1 - Math.abs(Math.cos(ph))) * 0.9;
  }
  const G = castRig(C, q);
  G.p = q;
  G.elR = bwElbow(G.sR, G.hand, C.arm[0], C.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, C.arm[0], C.arm[1]);
  G.trail = clamp(((p.hs == null ? p.lean : p.hs) - p.lean) * 1.6, -5, 5);          // the hem left behind as the body leans on
  return G;
}

// the great bell, from its crown along u: [distance down the bell, half its width]
const BW_BELL = [[0, 3.4], [1.8, 5.0], [4.6, 6.0], [9, 6.8], [13, 8.2], [16.6, 10.2], [18.6, 11.2], [20, 11.4]];
const BW_BELL_LEN = 20, BW_BELL_MID = 10.5;
function bwTallRig(p) {
  const G = bwBody(BWT, p);
  // both hands on the chain: the pivot between them, nearer the lower (near) hand
  G.piv = { x: lerp(G.hand.x, G.handL.x, 0.3), y: lerp(G.hand.y, G.handL.y, 0.3) };
  const lag = clamp((p.bsw == null ? p.ba : p.bsw) - p.ba, -26, 26) * clamp(p.lw == null ? 1 : p.lw, 0, 1);
  const ang = (p.ba + lag) * D2R, u = { x: Math.cos(ang), y: Math.sin(ang) };
  G.bu = u; G.bn = { x: -u.y, y: u.x };
  let L = p.bl;
  // (its lowest point never goes into the floor: the chain gives instead)
  const low = Math.max(...[-1, 1].map(sd => G.piv.y + u.y * (L + BW_BELL_LEN) + Math.abs(G.bn.y) * 11.4 * sd * Math.sign(G.bn.y)));
  if (low > -1 && u.y > 0.05) L = Math.max(1, L - (low + 1) / u.y);
  G.crown = { x: G.piv.x + u.x * L, y: G.piv.y + u.y * L };
  G.bell = { x: G.crown.x + u.x * BW_BELL_MID, y: G.crown.y + u.y * BW_BELL_MID };
  G.mouth = { x: G.crown.x + u.x * BW_BELL_LEN, y: G.crown.y + u.y * BW_BELL_LEN };
  return G;
}
// the quick one: a hand bell on each hand, its handle at the hand's angle (wa near, wb far)
const BW_HB = { handle: 4.4, len: 7.6, w: [[0, 1.6], [1.4, 2.5], [4, 3.1], [6.4, 4.0], [7.6, 4.2]] };
function bwQuickRig(p) {
  const G = bwBody(BWQ, p);
  const bell = (h, ang) => {
    const a = ang * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: h.x + u.x * BW_HB.handle, y: h.y + u.y * BW_HB.handle };
    return { h, u, n: { x: -u.y, y: u.x }, top, mid: { x: top.x + u.x * 4.2, y: top.y + u.y * 4.2 }, mouth: { x: top.x + u.x * BW_HB.len, y: top.y + u.y * BW_HB.len } };
  };
  G.bN = bell(G.hand, p.wa); G.bF = bell(G.handL, p.wb);
  G.hoodAt = { x: G.headX + 2, y: G.headY + 4 };
  return G;
}

// ---------------------------------------------------------------- drawing helpers
// a bell's outline along u from its crown (profile [k, half width]), in tones R, its lip in Rr, a dark mouth
function bwBellShape(crown, u, prof, R, Rr, dark, glow) {
  const n = { x: -u.y, y: u.x }, P = (k, s) => ({ x: crown.x + u.x * k + n.x * s, y: crown.y + u.y * k + n.y * s });
  const L = prof[prof.length - 1][0], pts = prof.map(([k, s]) => P(k, s)).concat(prof.slice().reverse().map(([k, s]) => P(k, -s)));
  prPart(); prPoly(pts, R, 0.7);
  // the lip: a bright band round the mouth
  const lw = prof[prof.length - 1][1], k0 = L * 0.86;
  prPart(); prPoly([P(k0, lw * 0.93), P(L, lw), P(L, -lw), P(k0, -lw * 0.93)], Rr, 0.3);
  // the mouth's shadow inside the lip, and the bands of the casting
  prLine(P(L, lw - 1), P(L, -lw + 1), dark.m, true);
  for (const kk of [0.36, 0.62]) { const sw = lerp(prof[1][1], lw, kk) * 0.92; prLine(P(L * kk, sw), P(L * kk, -sw), Rr.l, true); }
  // its crown loop
  prPart(); prEll(P(-1.1, 0), 1.5, 1.5, Rr, 0.5);
  if (glow > 0.05) { prDot(P(L * 0.5, -lw * 0.4), glow > 0.5 ? BW_TONE_PK[0] : BW_TONE_PK[1]); prDot(P(L * 0.75, -lw * 0.5), BW_TONE_PK[1]); }
  return P;
}
const BW_TONE_PK = BW_TONE.map(PK);
// a chain from a to b: links turned each way in turn
function bwChain(a, b, R) {
  const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / 1.7));
  for (let i = 0; i <= n; i++) {
    const k = i / n, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
    prPart(); if (i % 2) prEll(q, 0.9, 0.9, R, 0.6); else prCap({ x: q.x - (b.x - a.x) / L * 0.8, y: q.y - (b.y - a.y) / L * 0.8 }, { x: q.x + (b.x - a.x) / L * 0.8, y: q.y + (b.y - a.y) / L * 0.8 }, 0.9, 0.9, R, 0.6);
  }
}
// a wide sleeve from shoulder s through elbow e to the hand h (the cuff wide and loose), the hand in H
function bwSleeve(s, e, h, R, H, Rg, r0 = 2.2) {
  prPart(); prCap(s, e, r0, r0 - 0.1, R);
  const cuff = { x: lerp(e.x, h.x, 0.72), y: lerp(e.y, h.y, 0.72) + 0.5 };
  prPart(); prCap(e, cuff, r0 - 0.1, r0 + 0.9, R);
  if (Rg) { prPart(); prEll(cuff, r0 + 0.5, r0 + 0.5, Rg, 0.4); prPart(); prCap(e, { x: lerp(e.x, cuff.x, 0.82), y: lerp(e.y, cuff.y, 0.82) }, r0 - 0.1, r0 + 0.7, R); }
  prPart(); prEll(h, 1.4, 1.3, H);
}
// cloth chains are stepped in the stage (view.js clothOf); these figures are drawn mirrored, so a chain's spec is
// given mirrored too and its points mirrored back
const bwMir = s => Object.assign({}, s, { at: { x: -s.at.x, y: s.at.y }, dir: 180 - s.dir, front: 999 });
const bwBack = pts => pts.map(q => ({ x: -q.x, y: q.y }));
function bwClothOf(A, p, o) {
  const spec = A.cloth(p, 0), C = o.cloth || clothRest(spec), out = {};
  for (const k in spec) out[k] = C[k] ? bwBack(C[k]) : bwBack(clothRest({ [k]: spec[k] })[k]);
  return out;
}

// ---------------------------------------------------------------- the tall one's poses
// t(hand x, hand y, bell angle, chain, other channels): both hands on the chain (the far one a little higher on it)
const BW_BASE = Object.assign({}, CAST_BASE, { fl: 1, ba: 90, bl: 6, bsw: 90, lw: 1, bz: 1, ring: 0, hs: 0, go: 0, gait: 0, run: 0, pk: 0, glow: 0 });
const bwT = (hx, hy, ba, bl, o = {}) => { const P = Object.assign({}, BW_BASE, { rHx: hx, rHy: hy, lHx: hx - 1.2, lHy: hy - 2.4, ba, bl }, o); P.bsw = P.ba; P.hs = P.lean; return P; };
const BWT_POSES = (function () {
  const P = {};
  // standing by: the bell held before him in both hands, its lip just off the floor
  P.idle = bwT(6, -25, 90, 6, { ff: 4, fb: -4 });
  P.home = bwT(6, -25, 90, 6, { ff: 4, fb: -4 });
  // walking over: the bell carried, swinging behind as he goes (gait: the view)
  P.tWalk1 = bwT(6, -26, 104, 6, { adv: 0.45, go: 1, run: 1, lean: 1, ff: 4, fb: -4 });
  P.tWalk2 = bwT(6, -26, 98, 6, { adv: 0.86, go: 1, run: 1, lean: 1, ff: 4, fb: -4 });
  P.tBackA = bwT(6, -25, 84, 6, { adv: 0.45, go: 1, run: 1, ff: 4, fb: -4 });
  // ---- Great Toll: planted; the bell pumped back, then forward and up, heaved over his head, and brought down
  P.tSet = bwT(6, -25, 82, 6, { adv: 1, ff: 6, fb: -5, drop: 1 });
  P.tPumpB = bwT(-1, -20, 146, 8, { adv: 1, ff: 6, fb: -6, drop: 2, lean: -1, tip: 4, lw: 0 });
  P.tPumpF = bwT(12, -30, 14, 10, { adv: 1, ff: 7, fb: -5, drop: 0, lean: 2, tip: -4, lw: 0 });
  P.tLift = bwT(0, -50, -112, 9, { adv: 1, ff: 7, fb: -6, drop: -1, lean: -2, tip: -8, bz: 0, lw: 0 });
  P.tTop = bwT(-3, -49, -140, 9, { adv: 1, ff: 7, fb: -6, drop: 0, lean: -3, tip: -12, bz: 0, lw: 0 });
  P.tToll = bwT(14, -26, 17, 10, { adv: 1, ff: 10, fb: -6, drop: 4, lean: 5, tip: 12, lw: 0, ring: 1 });
  P.tTollF = bwT(14, -23, 60, 15, { adv: 1, ff: 10, fb: -6, drop: 5, lean: 5, tip: 14, lw: 0, ring: 0.8 });
  P.tHaul = bwT(8, -29, 86, 8, { adv: 1, ff: 7, fb: -5, drop: 2, lean: 2, tip: 4, ring: 0.3 });
  // ---- Swing Back: an underhand swing up into him, the bell flying on up and falling back behind, then the bigger swing
  P.sSet = bwT(5, -25, 96, 7, { adv: 1, ff: 6, fb: -5, drop: 2 });
  P.sBack1 = bwT(-2, -20, 150, 8, { adv: 1, ff: 6, fb: -6, drop: 3, lean: -1, tip: 4, lw: 0 });
  P.s1 = bwT(12, -27, 10, 8, { adv: 1, ff: 9, fb: -5, drop: 1, lean: 3, tip: -2, lw: 0, ring: 1 });
  P.s1F = bwT(13, -34, -34, 7, { adv: 1, ff: 9, fb: -5, drop: 0, lean: 2, tip: -6, lw: 0, ring: 0.6 });
  P.sFall = bwT(8, -27, 60, 9, { adv: 1, ff: 7, fb: -5, drop: 1, lean: 1, tip: 0, lw: 0, ring: 0.3 });
  P.sBack2 = bwT(-4, -19, 158, 10, { adv: 1, ff: 5, fb: -8, drop: 4, lean: -2, tip: 6, lw: 0 });
  P.s2 = bwT(15, -26, 6, 5, { adv: 1, ff: 11, fb: -6, drop: 2, lean: 5, tip: 2, lw: 0, ring: 1 });
  P.s2F = bwT(14, -32, -40, 8, { adv: 1, ff: 11, fb: -6, drop: 1, lean: 4, tip: -4, lw: 0, ring: 0.7 });
  P.sSettle = bwT(8, -27, 80, 8, { adv: 1, ff: 7, fb: -5, drop: 2, lean: 1, ring: 0.2 });
  // ---- Low Hum: feet set wide, the bell swung in long slow arcs before him (it rings at each end)
  P.hPlant = bwT(7, -27, 92, 7, { ff: 7, fb: -6, drop: 3, lean: 1 });
  P.hBack0 = bwT(2, -23, 140, 9, { ff: 7, fb: -6, drop: 4, lean: -1, tip: 4, lw: 0 });
  P.hFwd1 = bwT(13, -29, 30, 11, { ff: 7, fb: -6, drop: 2, lean: 2, tip: -6, lw: 0, ring: 1 });
  P.hBack1 = bwT(1, -24, 148, 10, { ff: 7, fb: -6, drop: 4, lean: -1, tip: 6, lw: 0, ring: 1 });
  P.hFwd2 = bwT(14, -32, 4, 12, { ff: 8, fb: -6, drop: 1, lean: 3, tip: -10, lw: 0, ring: 1 });
  P.hBack2 = bwT(4, -23, 128, 9, { ff: 7, fb: -6, drop: 3, lean: 0, tip: 4, ring: 0.5 });
  P.hSettle = bwT(7, -25, 82, 7, { ff: 5, fb: -5, drop: 1, ring: 0.2 });
  // ---- Full Peal: pumped higher three times, held up high at the top of its swing (she strikes it there), heaved
  // over and brought down on the floor
  P.plPlant = bwT(7, -27, 100, 7, { ff: 8, fb: -7, drop: 3 });
  P.plPump1 = bwT(12, -29, 26, 10, { ff: 8, fb: -7, drop: 2, lean: 2, tip: -4, lw: 0 });
  P.plPump2 = bwT(0, -22, 150, 10, { ff: 8, fb: -7, drop: 4, lean: -1, tip: 4, lw: 0 });
  P.plPump3 = bwT(14, -36, -30, 11, { ff: 9, fb: -7, drop: 1, lean: 2, tip: -10, lw: 0 });
  P.plHigh = bwT(12, -44, -64, 11, { ff: 9, fb: -7, drop: 0, lean: 1, tip: -14, lw: 0, ring: 1 });
  P.plHigh2 = bwT(11, -45, -70, 11, { ff: 9, fb: -7, drop: 0, lean: 0, tip: -14, lw: 0, ring: 1 });
  // (v0.89.1, plan 43) each of her strikes knocks the bell back over him, and he has to catch its weight
  P.plJolt = bwT(6, -42, -92, 11, { ff: 9, fb: -8, drop: 2, lean: -4, tip: -4, lw: 0, ring: 1 });
  P.plJolt2 = bwT(3, -41, -98, 11, { ff: 9, fb: -9, drop: 4, lean: -6, tip: -2, lw: 0, ring: 1 });
  P.plLift = bwT(1, -50, -112, 10, { ff: 9, fb: -7, drop: -1, lean: -2, tip: -10, bz: 0, lw: 0, ring: 0.6 });
  P.plTop = bwT(-2, -49, -138, 10, { ff: 9, fb: -7, drop: 0, lean: -3, tip: -12, bz: 0, lw: 0, ring: 0.4 });
  P.plSlam = bwT(14, -24, 52, 15, { ff: 11, fb: -7, drop: 5, lean: 5, tip: 14, lw: 0, ring: 1 });
  P.plSlamF = bwT(13, -23, 62, 14, { ff: 11, fb: -7, drop: 6, lean: 5, tip: 16, lw: 0, ring: 1 });
  P.plRise = bwT(8, -28, 88, 8, { ff: 8, fb: -6, drop: 3, lean: 2, tip: 4, ring: 0.6 });
  // ---- Sharp Ring (more moves, Bell Wardens): hefted back short, then snapped forward and up hard, the body behind it
  P.kGrip = bwT(4, -24, 122, 6, { ff: 6, fb: -5, drop: 2, lean: -1 });
  P.kBack = bwT(-2, -22, 152, 7, { ff: 6, fb: -6, drop: 3, lean: -2, tip: 5, lw: 0 });
  P.kSnap = bwT(13, -31, 18, 8, { ff: 9, fb: -5, drop: 1, lean: 3, tip: -6, lw: 0, ring: 1 });
  P.kSnapF = bwT(12, -28, 48, 9, { ff: 9, fb: -5, drop: 2, lean: 2, tip: -2, lw: 0, ring: 0.8 });
  // down: on one knee, the bell set on the floor before him, a hand on its crown
  P.down = bwT(9, -18, 90, 2, { ff: 6, fb: -5, drop: 9, lean: 3, tip: 18, fby: 0 });
  return P;
})();

// ---------------------------------------------------------------- the quick one's poses
// q(near hand x, y, near bell angle, far hand x, y, far bell angle, other channels)
const bwQ = (nx, ny, wa, fx, fy, wb, o = {}) => { const P = Object.assign({}, BW_BASE, { rHx: nx, rHy: ny, lHx: fx, lHy: fy, wa, wb, ff: 3, fb: -3 }, o); P.hs = P.lean; return P; };
const BWQ_POSES = (function () {
  const P = {};
  // standing by: a bell low in each hand, hanging mouth down
  P.qidle = bwQ(4, -13, 84, -4, -13, 96, { ff: 3, fb: -3 });
  P.home = bwQ(4, -13, 84, -4, -13, 96, { ff: 3, fb: -3 });
  // ---- Bell Patter: a quick run in, the bells swung like hammers, the body turning into each
  P.qDash1 = bwQ(1, -16, 140, 2, -17, 40, { adv: 0.4, ff: 7, fb: -6, drop: 2, lean: 3, tip: 6 });
  P.qDash2 = bwQ(6, -17, 40, -5, -16, 150, { adv: 0.82, ff: -4, fb: 7, drop: 1, lean: 3, tip: 6, ffy: 2 });
  P.qSet = bwQ(4, -15, 110, 0, -17, 70, { adv: 1, ff: 6, fb: -5, drop: 2, lean: 1 });
  P.p1A = bwQ(-5, -19, -165, 2, -15, 80, { adv: 1, ff: 5, fb: -6, drop: 2, lean: -1, tip: -4 });
  P.p1 = bwQ(13, -19, 8, -4, -14, 120, { adv: 1, ff: 8, fb: -5, drop: 3, lean: 4, tip: 8, ring: 1 });
  P.p1F = bwQ(12, -14, 50, -3, -16, 140, { adv: 1, ff: 8, fb: -5, drop: 3, lean: 4, tip: 6, ring: 0.5 });
  P.p2A = bwQ(9, -14, 70, -3, -22, -160, { adv: 1, ff: 8, fb: -5, drop: 3, lean: 3, tip: 4 });
  P.p2 = bwQ(4, -15, 110, 12, -21, -6, { adv: 1, ff: 7, fb: -6, drop: 2, lean: 4, tip: 4, ring: 1 });
  P.p2F = bwQ(3, -15, 120, 12, -16, 40, { adv: 1, ff: 7, fb: -6, drop: 2, lean: 3, tip: 2, ring: 0.5 });
  // the turn: she spins once on the spot, the bells flung out
  P.pTurn = bwQ(10, -22, 0, -10, -20, 180, { adv: 1, ff: 4, fb: -4, drop: 1, lean: 0, tip: -4, fl: 0 });
  P.p3A = bwQ(-6, -21, -170, -2, -16, 130, { adv: 1, ff: 6, fb: -6, drop: 1, lean: -1, tip: -6 });
  P.p3 = bwQ(13, -22, 20, -4, -15, 120, { adv: 1, ff: 9, fb: -5, drop: 3, lean: 5, tip: 10, ring: 1 });
  P.p3F = bwQ(12, -15, 70, -3, -18, 150, { adv: 1, ff: 9, fb: -5, drop: 4, lean: 5, tip: 8, ring: 0.5 });
  P.p4A = bwQ(10, -14, 80, -4, -24, -150, { adv: 1, ff: 9, fb: -5, drop: 4, lean: 4, tip: 6 });
  P.p4 = bwQ(4, -15, 110, 13, -21, 0, { adv: 1, ff: 8, fb: -6, drop: 3, lean: 5, tip: 6, ring: 1 });
  P.p4F = bwQ(4, -15, 110, 12, -15, 50, { adv: 1, ff: 8, fb: -6, drop: 3, lean: 4, tip: 4, ring: 0.5 });
  // both bells raised high together, then clapped down on him
  P.p5A = bwQ(-4, -33, -100, -5, -34, -80, { adv: 1, ff: 6, fb: -6, drop: 0, lean: -1, tip: -10, ffy: 1 });
  P.p5B = bwQ(-6, -36, -110, -7, -37, -90, { adv: 1, ff: 6, fb: -7, drop: -1, lean: -2, tip: -12, ffy: 1 });
  P.p5 = bwQ(13, -18, 24, 12, -20, 14, { adv: 1, ff: 9, fb: -6, drop: 4, lean: 6, tip: 14, ring: 1 });
  P.p5F = bwQ(12, -12, 66, 11, -13, 56, { adv: 1, ff: 9, fb: -6, drop: 5, lean: 5, tip: 12, ring: 1 });
  P.qBackA = bwQ(3, -15, 100, -3, -15, 110, { adv: 0.6, ff: -3, fb: 5, drop: 1, lean: 1, ffy: 2 });
  P.qBackB = bwQ(4, -14, 90, -4, -14, 100, { adv: 0.1, ff: 5, fb: -4, drop: 1, lean: 0 });
  // ---- Hush: the bells pressed to her chest (muffled), a step forward, then drawn apart in three soft notes
  P.hsHold = bwQ(5, -22, 100, 4, -23, 80, { ff: 3, fb: -3, drop: 1, tip: 8 });
  P.hsStep = bwQ(6, -22, 104, 5, -23, 76, { ff: 7, fb: -4, drop: 2, lean: 1, tip: 10 });
  P.hs1A = bwQ(6, -22, 100, 4, -23, 82, { ff: 7, fb: -4, drop: 2, lean: 1, tip: 6 });
  P.hs1 = bwQ(11, -21, 40, -3, -21, 140, { ff: 7, fb: -4, drop: 1, lean: 1, tip: 0, ring: 0.6 });
  P.hs2A = bwQ(10, -21, 50, -2, -21, 130, { ff: 7, fb: -4, drop: 1, lean: 1, tip: 0, ring: 0.4 });
  P.hs2 = bwQ(13, -25, 10, -6, -24, 170, { ff: 7, fb: -4, drop: 0, lean: 0, tip: -4, ring: 0.7 });
  P.hs3A = bwQ(8, -26, 60, -2, -26, 120, { ff: 6, fb: -4, drop: 1, lean: 0, tip: 2, ring: 0.3 });
  P.hs3B = bwQ(5, -27, 92, 2, -28, 88, { ff: 6, fb: -4, drop: 2, lean: 0, tip: 6, ring: 0.2 });
  P.hs3 = bwQ(14, -30, -20, -8, -29, -160, { ff: 6, fb: -4, drop: -1, lean: -1, tip: -10, ffy: 1, fby: 1, ring: 1 });
  P.hs3F = bwQ(12, -24, 30, -6, -24, 150, { ff: 5, fb: -4, drop: 0, lean: 0, tip: -4, ring: 0.5 });
  // ---- Sour Peal: she spins with both bells flung out, three turns (fl turns her through each)
  P.srGather = bwQ(2, -20, 130, -2, -21, 60, { ff: 4, fb: -4, drop: 2, lean: 0, tip: 4 });
  P.srCoil = bwQ(-4, -18, 170, -6, -19, 150, { ff: 5, fb: -5, drop: 3, lean: -1, tip: 2 });
  for (const i of [1, 2, 3]) {
    const w = i === 3 ? 2 : 0;
    P['srA' + i] = bwQ(-6, -21, 176, 8, -20, 4, { ff: 5, fb: -5, drop: 2, lean: -1, fl: 1 });
    P['srB' + i] = bwQ(10, -22 - w, -4, -10, -21 - w, -176, { ff: 4, fb: -4, drop: 1, fl: 0, ffy: 1 });
    P['sr' + i] = bwQ(13, -23 - w, -10, -11, -22 - w, 190, { ff: 6, fb: -4, drop: 2 + w, lean: 1, tip: -4, fl: 1, ring: 1 });
  }
  P.srF = bwQ(9, -18, 50, -6, -18, 140, { ff: 5, fb: -4, drop: 2, lean: 1, ring: 0.5 });
  // ---- her part in the Full Peal: she looks to him, runs to him, crouches, leaps and strikes his bell twice at the
  // top of its swing (both bells together), falls, lands, watches, and runs home (pk: how far toward him)
  P.qpLook = bwQ(4, -14, 84, -4, -14, 96, { ff: 3, fb: -3, tip: -6, fl: 0 });
  P.qpRun1 = bwQ(2, -17, 130, 1, -16, 60, { ff: 7, fb: -6, drop: 2, lean: 3, tip: 4, fl: 0, pk: 0.4 });
  P.qpRun2 = bwQ(5, -17, 50, -4, -16, 140, { ff: -4, fb: 7, drop: 1, lean: 3, tip: 4, fl: 0, ffy: 2, pk: 0.85 });
  P.qpSet = bwQ(4, -15, 110, 0, -17, 70, { ff: 5, fb: -5, drop: 2, lean: 0, fl: 0, pk: 1 });
  P.qpCrouch = bwQ(2, -12, 130, -1, -12, 120, { ff: 5, fb: -5, drop: 6, lean: 2, tip: 8, fl: 0, pk: 1 });
  P.qpLeap = bwQ(6, -27, -60, 4, -28, -80, { ff: 3, fb: -4, drop: 0, air: 16, lean: 1, tip: -10, fl: 0, ffy: 3, fby: 5, pk: 1 });
  P.qpHit1 = bwQ(12, -30, -30, 11, -31, -40, { ff: 3, fb: -5, air: 26, lean: 3, tip: -14, fl: 0, ffy: 4, fby: 6, pk: 1, ring: 1 });
  P.qpAir = bwQ(4, -33, -100, 3, -34, -110, { ff: 3, fb: -5, air: 28, lean: 0, tip: -16, fl: 0, ffy: 4, fby: 6, pk: 1, ring: 0.6 });
  P.qpHit2 = bwQ(13, -29, -24, 12, -30, -34, { ff: 3, fb: -5, air: 26, lean: 3, tip: -14, fl: 0, ffy: 4, fby: 6, pk: 1, ring: 1 });
  P.qpFall = bwQ(6, -22, 60, 4, -23, 100, { ff: 4, fb: -4, air: 8, lean: 1, tip: -4, fl: 0, ffy: 2, fby: 2, pk: 1, ring: 0.5 });
  P.qpLand = bwQ(4, -12, 110, -2, -13, 120, { ff: 6, fb: -5, drop: 6, lean: 2, tip: 8, fl: 0, pk: 1 });
  P.qpWatch = bwQ(4, -15, 96, -3, -15, 104, { ff: 4, fb: -4, drop: 1, tip: -2, fl: 0, pk: 1 });
  // ---- Falling Bells (more moves, Bell Wardens): crouched, both bells swung up and rung before her, a deep sink with
  // them drawn down behind, the spring, the top of the leap with both bells over her head, and down on him
  P.lbCrouch = bwQ(-2, -12, 150, -4, -12, 140, { adv: 1, ff: 6, fb: -6, drop: 4, lean: 1, tip: 6 });
  P.lbRing = bwQ(9, -27, -40, 7, -28, -60, { adv: 1, ff: 6, fb: -6, drop: 1, lean: 0, tip: -6, ring: 1 });
  P.lbSink = bwQ(-6, -10, 170, -8, -11, 160, { adv: 1, ff: 7, fb: -7, drop: 7, lean: 2, tip: 10, ring: 0.4 });
  P.lbLeap = bwQ(-2, -34, -110, -4, -35, -90, { adv: 1, bk: 0.06, ff: 3, fb: -4, drop: 0, air: 18, lean: -1, tip: -10, ffy: 3, fby: 5, ring: 0.2 });
  P.lbTop = bwQ(-6, -37, -120, -8, -38, -100, { adv: 1, bk: 0.15, ff: 3, fb: -5, drop: -1, air: 28, lean: -2, tip: -14, ffy: 4, fby: 6 });
  P.lbSlam = bwQ(13, -17, 30, 12, -19, 18, { adv: 1, bk: 0.25, ff: 9, fb: -6, drop: 6, air: 0, lean: 6, tip: 16, ring: 1 });
  P.lbSlamF = bwQ(12, -11, 70, 11, -12, 60, { adv: 1, bk: 0.25, ff: 9, fb: -6, drop: 7, lean: 5, tip: 14, ring: 1 });
  // down: kneeling, the bells laid on the floor beside her
  P.down = bwQ(6, -6, 80, -3, -7, 100, { ff: 5, fb: -4, drop: 7, lean: 2, tip: 16 });
  return P;
})();
// (her run home in the Full Peal uses the run poses with pk eased back: the partner keys after 4.5 s)

// ---------------------------------------------------------------- the tall one
ART.bwtall = {
  rest: 'idle', facing: 'left', poses: BWT_POSES, mass: 1.8, stride: 22, stepSfx: 'bwStep',
  hitY: 32, hitX: 6, front: 4, tall: 58, face: { x: -4, y: -46 },
  shoulder: p => { const G = bwTallRig(p); return { x: G.bell.x, y: G.bell.y }; },
  // struck: the body knocked back, the head with it, the bell swinging on in its hands
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 12, drop: p.drop + 1, ba: p.ba + 14, bsw: p.bsw + 22, rHx: p.rHx - 2, lHx: p.lHx - 2, hs: p.hs + 2 }),
  // Standing by: he breathes slow; the bell turns a little on its chain. Now and then he lifts it a hand's width and
  // lets it swing out and back, watching it, and settles it again; once in a while he rolls a stiff shoulder.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id), T = (t + id * 3.3) % 11.6;
    p.ba += 2.5 * Math.sin(q * 0.9); p.bsw = p.ba;
    if (T > 2 && T < 5.2) {
      const k = castBump(T, 2, 5.2, 0.5, 0.6), sw = Math.sin((T - 2.4) * 3.1) * clamp((T - 2.3) / 0.5, 0, 1) * clamp((5.0 - T) / 0.8, 0, 1);
      p.rHy -= 3 * k; p.lHy -= 3 * k; p.ba += 24 * sw; p.bsw = p.ba; p.tip += 8 * k; p.ring = Math.max(p.ring, 0.25 * Math.abs(sw) * k);
    } else if (T > 8 && T < 9.4) { const k = castBump(T, 8, 9.4, 0.35, 0.45); p.lean -= k; p.tip -= 6 * k; p.rHx -= k; }
    if (c.aimed) { p.tip -= 4; p.drop += 1; }
  },
  state(v, p) { if (p.ring > 0.05 && !v.u.down) v.bwRing = p.ring; },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#eeecf4', '#585e70', '#22242e'] }); },
  draw(p, st, o = {}) {
    const ch = castRamps(BWT), R = BWT.R, G = bwTallRig(p), CL = bwClothOf(ART.bwtall, p, o);
    prBegin(-80, -112, 90, 14);
    const bell = () => {
      bwChain(G.piv, G.crown, R.iron);
      bwBellShape(G.crown, G.bu, BW_BELL, R.bronze, R.rim, R.dark, p.ring);
    };
    // behind him: the scapular's tail down his back, the far arm on the chain
    prPart(); prRibbon(CL.tail, 2.4, 3.4, R.robeF, { phase: 1.3 });
    bwSleeve(G.sL, G.elL, G.handL, R.robeF, R.skinF, null, 2.3);
    if (p.bz < 0.5) bell();
    // feet under the robe, the robe's skirt to the floor (its hem left behind as he moves), the stole down its front
    for (const L of [G.back, G.front]) { prPart(); prCap({ x: L.F.x - 0.8, y: L.F.y + 1 }, { x: L.F.x + 2.6, y: L.F.y + 1.2 }, 1.4, 1.2, R.boot); }
    const hy = G.hipY - 2, hem = -2 - G.air, tr = G.trail, hl = Math.min(G.p.fb, -4) - 3 - tr, hr = Math.max(G.p.ff, 4) + 3 - tr * 0.6;
    prPart(); prPoly([{ x: -6, y: hy }, { x: 6, y: hy }, { x: hr, y: hem }, { x: hl, y: hem }], R.robe, 0.5);
    const sx = 1 + G.lean * 0.3;
    prPart(); prPoly([{ x: sx - 0.5, y: hy }, { x: sx + 2.5, y: hy }, { x: hr - 3 + 1, y: hem - 3 }, { x: hr - 3 - 2.5, y: hem - 3 }], R.white, 0.3);
    for (let x = Math.ceil(hl) + 1; x < hr; x += 2) prDot({ x, y: hem }, R.gold.l);
    castTorso(BWT, G, BWT.torso, ch);
    // the stole's free end over his near shoulder, and the head
    prPart(); prRibbon(CL.stole, 1.2, 1.6, R.white, { phase: 0.4 });
    castHead(BWT, G, BWT.head, ch, p.tip);
    if (p.bz >= 0.5) bell();
    // the chain's slack hanging from his hands
    bwChain(G.piv, CL.slack[1], R.iron); for (let i = 1; i < CL.slack.length - 1; i++) bwChain(CL.slack[i], CL.slack[i + 1], R.iron);
    bwSleeve(G.sR, G.elR, G.hand, R.robe, R.skin, R.gold, 2.4);
    sprKeep(st, true, o.tint, '#e8fff4');
  },
  cloth(p) {
    const G = bwTallRig(p), fwd = clamp(p.lean / 5, -1, 1);
    return {
      tail: bwMir({ at: { x: -5 + G.lean * 0.5, y: G.hipY - 5 }, dir: 94 - 6 * fwd, n: 5, seg: 3.6, droop: 1, K: 18, Z: 0.6, bend: 30, wave: 1 + 2 * Math.abs(fwd), wf: 2 }),
      stole: bwMir({ at: { x: G.sR.x + 4, y: G.sR.y }, dir: 96, n: 5, seg: 2.6, droop: 0.9, K: 11, Z: 0.5, wave: 0.8, wf: 2.4 }),
      slack: bwMir({ at: G.piv, dir: 95, n: 5, seg: 1.8, droop: 1, K: 14, Z: 0.4, wave: 0, wf: 1 }),
    };
  },
};

// ---------------------------------------------------------------- the quick one
ART.bwquick = {
  rest: 'qidle', facing: 'left', poses: BWQ_POSES, mass: 1.1, stepSfx: 'bwStep',
  hitY: 23, hitX: 5, front: 2, tall: 46, face: { x: -1, y: -32 },
  shoulder: p => { const G = bwQuickRig(p); return { x: G.bN.mid.x, y: G.bN.mid.y }; },
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 14, drop: p.drop + 1, rHx: p.rHx - 3, lHx: p.lHx - 3, rHy: p.rHy - 2, wa: p.wa + 30, wb: p.wb + 30, hs: p.hs + 3 }),
  // Standing by: light on her feet, the weight going foot to foot; now and then she twirls the near bell on its
  // handle and catches it, and once in a while she touches the two bells together without a sound and smiles at it.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id), T = (t + id * 2.1) % 9.4;
    p.wa += 4 * Math.sin(q * 1.4); p.wb += 4 * Math.sin(q * 1.4 + 1.2);
    const sh = Math.sin(q * 0.8); p.ff += Math.round(sh); p.fb += Math.round(sh); p.lean += sh > 0.6 ? 1 : 0;
    if (T > 1.5 && T < 3.1) { const k = castBump(T, 1.5, 3.1, 0.25, 0.35), tw = clamp((T - 1.7) / 1.1, 0, 1); p.rHy -= 4 * k; p.rHx += 2 * k; p.wa = lerp(p.wa, p.wa - 360 * smooth(tw), k > 0 ? 1 : 0); p.tip -= 4 * k; }
    else if (T > 5.5 && T < 7.2) { const k = castBump(T, 5.5, 7.2, 0.35, 0.45); p.rHx = lerp(p.rHx, 4, k); p.rHy = lerp(p.rHy, -19, k); p.lHx = lerp(p.lHx, 2, k); p.lHy = lerp(p.lHy, -20, k); p.wa = lerp(p.wa, 120, k); p.wb = lerp(p.wb, 60, k); p.tip += 10 * k; }
    if (c.aimed) { p.drop += 1; p.lean += 1; }
  },
  // her part in the Full Peal: while the tall one plays it, she follows the move's partner keys on its clock, carried
  // toward him by pk (and lifted by air)
  state(v, p, t, a) {
    const V = View, F = V.F, A = F && F.act;
    if (!a && A && A.move.pair === 'bwquick' && A.actor.kind === 'bwtall' && !v.u.down && !fxHelpless(v.u)) {
      const K = A.move.partner.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })), td = V.dispTime(A, t);
      const q = poseAt(K, BWQ_POSES, 'qidle', td), tall = V.of(A.actor);
      Object.assign(p, q);
      // home after 4.5 s: run back the way she came
      const back = td > 4.5 ? smooth((td - 4.5) / 0.9) : 0, pk = back > 0 ? 1 - back : q.pk;
      if (back > 0) p.fl = 1;
      const to = { x: tall.x - 39, y: tall.y + 2 };
      v.x = Math.round(lerp(v.u.x, to.x, pk)); v.y = Math.round(lerp(v.u.y, to.y, pk));
      v.bwPk = pk;
    }
    if (p.ring > 0.05 && !v.u.down) v.bwRing = p.ring;
  },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#eeecf4', '#585e70', '#22242e'] }); },
  draw(p, st, o = {}) {
    const ch = castRamps(BWQ), R = BWQ.R, G = bwQuickRig(p), CL = bwClothOf(ART.bwquick, p, o);
    prBegin(-60, -96, 70, 14);
    const hb = B => {
      prPart(); prCap(B.h, B.top, 0.7, 0.7, R.wood);
      bwBellShape(B.top, B.u, BW_HB.w, R.bronze, R.rim, R.dark, p.ring);
    };
    // the hood's long tail down her back, the far arm, its bell and ribbon
    prPart(); prRibbon(CL.hood, 1.8, 1.4, R.robeF, { phase: 0.6 });
    prPart(); prRibbon(CL.ribF, 0.6, 0.8, R.white, { phase: 2.1 });
    hb(G.bF);
    bwSleeve(G.sL, G.elL, G.handL, R.robeF, R.skinF, null, 1.7);
    // boots, the robe's skirt to mid-calf (the hem trailing), the sash's ends
    for (const L of [G.back, G.front]) {
      prPart(); prCap({ x: L.K.x, y: lerp(L.K.y, L.F.y, 0.3) }, L.F, 1.3, 1.2, R.boot);
      prPart(); prCap({ x: L.F.x - 0.6, y: L.F.y + 1 }, { x: L.F.x + 2.2, y: L.F.y + 1.2 }, 1.2, 1.0, R.boot);
    }
    const hy = G.hipY - 1, hem = Math.min(-4, G.hipY + 9) - G.air * 0 , tr = G.trail, hl = Math.min(G.p.fb, -3) - 2 - tr, hr = Math.max(G.p.ff, 3) + 2.5 - tr * 0.6;
    prPart(); prPoly([{ x: -4.5, y: hy }, { x: 4.5, y: hy }, { x: hr, y: hem }, { x: hl, y: hem }], R.robe, 0.5);
    for (let x = Math.ceil(hl) + 1; x < hr; x += 2) prDot({ x, y: hem }, R.gold.l);
    castTorso(BWQ, G, BWQ.torso, ch);
    prPart(); prRibbon(CL.sash, 1.2, 1.7, R.white, { phase: 0.8 });
    castHead(BWQ, G, BWQ.head, ch, p.tip);
    // the near arm, its bell and ribbon
    bwSleeve(G.sR, G.elR, G.hand, R.robe, R.skin, R.gold, 1.8);
    hb(G.bN);
    prPart(); prRibbon(CL.ribN, 0.6, 0.8, R.white, { phase: 0.3 });
    prPart(); prEll(G.hand, 1.3, 1.2, R.skin);
    sprKeep(st, true, o.tint, '#e8fff4');
  },
  cloth(p) {
    const G = bwQuickRig(p), fwd = clamp(p.lean / 5, -1, 1);
    // ribbons tied where the handle meets the bell, falling off it
    const rib = B => bwMir({ at: { x: lerp(B.h.x, B.top.x, 0.7), y: lerp(B.h.y, B.top.y, 0.7) }, dir: 90, n: 4, seg: 2.1, droop: 1, K: 10, Z: 0.45, wave: 1.4, wf: 3.2 });
    return {
      hood: bwMir({ at: G.hoodAt, dir: 120 - 18 * fwd, n: 6, seg: 2.4, droop: 0.85, K: 10, Z: 0.5, wave: 1 + 1.5 * Math.abs(fwd), wf: 2.6 }),
      sash: bwMir({ at: { x: -3, y: G.hipY - 4 }, dir: 110 + 20 * fwd, n: 4, seg: 2.2, droop: 0.7, K: 9, Z: 0.45, wave: 1.5 + 3 * Math.abs(fwd), wf: 3 }),
      ribN: rib(G.bN), ribF: rib(G.bF),
    };
  },
};

// The smoothing pass (js/moves.js smoothArt, the other helper's): their bodies carry speed through keys, holds live,
// and the copies bsw (the bell's weight) and hs (the hem) follow through a soft spring.
if (typeof smoothArt === 'function') {
  smoothArt(ART.bwtall, { lag: { bsw: 0.16, hs: 0.2 }, hold: { lean: 0.6, drop: 0.5, tip: 2 } });
  smoothArt(ART.bwquick, { lag: { hs: 0.14 }, hold: { lean: 0.5, drop: 0.4, tip: 2 } });
}

// ---------------------------------------------------------------- effects
const bwPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// A wave of tone rolling out from a bell toward dir: three arcs of a circle round it, a bright leading edge and a
// deep trailing one, breaking into pieces as it travels; sour ones wobble.
// (v0.89.1, plan 43: they were thin broken arcs.) Each front is a thick bowed edge now, fat in the middle, pale in front.
FX_KINDS.bwWave = (q, e, u, dt) => {
  const T = e.sour ? BW_SOUR : BW_TONE, n = e.n || 3;
  for (let j = n - 1; j >= 0; j--) {
    const uj = u * (1 + 0.1 * (n - 1)) - j * 0.1;
    if (uj <= 0 || uj >= 1) continue;
    // On travelling waves the first crest reaches the fighter at the guard.
    // Keep the trailing crests behind it and let them pass through after.
    const progress = e.flight ? uj * e.life / ((1 + 0.1 * (n - 1)) * e.flight) : 0;
    const r = e.flight ? lerp(e.r0, e.radius, Math.min(1, progress)) +
      (e.r1 - e.radius) * easeOut(Math.max(0, progress - 1)) : lerp(e.r0, e.r1, easeOut(uj)), half = (e.half || 0.7) * (1 - 0.25 * uj), pts = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24 * 2 - 1) * half, w = e.sour ? Math.sin(i * 1.7 + dt * 40 + j * 2) * 2.4 : 0; pts.push({ x: e.x + Math.cos(a) * e.dir * (r + w), y: e.y + Math.sin(a) * (r + w) * (e.ry || 1) }); }
    efStreak(q, pts, k => (4.6 - j * 1.1) * Math.pow(1 - uj, 0.6) * Math.sin(clamp(k, 0.04, 0.96) * Math.PI), [T[4], T[3], T[2], T[0]]);
  }
};
// The shimmer of a ringing bell: short curved strokes on either side of it, flickering between two strengths
FX_KINDS.bwShim = (q, e, u, dt) => {
  const T = e.sour ? BW_SOUR : BW_TONE, on = Math.floor(dt * 20) % 2, k = u < 0.6 ? 0 : 1;
  for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) {
    const r = e.r + 2 + j * 3 + (on ? 1 : 0);
    for (let i = -3; i <= 3; i++) { const a = i * 0.18; bwPx(q, e.x + sd * Math.cos(a) * r, e.y + Math.sin(a) * r * 1.2, T[Math.min(4, 1 + j + k + (Math.abs(i) > 2 ? 1 : 0))]); }
  }
};
// A ring of sound closing on one of the party (a harm laid on them): it shrinks onto them in a flattened ellipse
FX_KINDS.bwClose = (q, e, u) => {
  const r = lerp(e.r0, 3, smooth(u)), n = Math.ceil(r * 6), T = e.T || BW_TONE;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    if (u > 0.7 && hash2(i, 3, e.seed) < (u - 0.7) * 3) continue;
    bwPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.42, T[u < 0.5 ? (i % 4 ? 1 : 0) : 2]);
  }
};
// The song undoing a harm: a rising thread of the healer's gold untying, a few short loops lifting off and gone
FX_KINDS.bwUndo = (q, e, u) => {
  const T = ['#ffffff', '#ffe9a8', '#f0a830', '#8a4a10'];
  for (let i = 0; i < 4; i++) {
    const s = clamp(u * 1.4 - i * 0.12, 0, 1);
    if (s <= 0 || s >= 1) continue;
    const y = e.y - 4 - s * 22 - i * 3, r = 5 - i, w = Math.sin(s * 6 + i) * 2;
    for (let j = -r; j <= r; j++) if (hash2(i, j, e.seed) > s * 0.8) bwPx(q, e.x + j + w, y + Math.round(Math.abs(j) * 0.3), T[Math.min(3, Math.floor(s * 3) + (Math.abs(j) === r ? 1 : 0))]);
  }
};

// where a point of a pose is on the stage, the warden standing at x (facing the party: mirrored)
function bwStageAt(av, pose, f, x, y) {
  const P = Object.assign({}, (av.art === ART.bwtall ? BWT_POSES : BWQ_POSES)[pose]);
  const G = av.art === ART.bwtall ? bwTallRig(P) : bwQuickRig(P), pt = f(G);
  return { x: x - pt.x, y: (y == null ? av.y : y) + pt.y };
}

// ---------------------------------------------------------------- set off as their moves play (view.js asks each enemy's art)
function bwActFx(V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), strike = V.strikeAt(a), at = a.move.ranged ? { x: a.actor.x, y: a.actor.y } : strike;
  const tall = a.actor.kind === 'bwtall';
  // the bell (or a hand bell) where a blow's landing pose has it
  const bellAt = (b, which) => { const k0 = b.def.keys.find(k => k[0] === 0); return bwStageAt(av, k0[1], G => (tall ? G.bell : which === 'far' ? G.bF.mid : G.bN.mid), at.x, at.y); };
  const ring = (c, T, life, r1, sour, n = 3, half = 0.7, flight, target) => Fx.kind('bwWave', { flight, radius: target && Math.abs(c.x - target.x), x: c.x, y: c.y, dir, r0: 6, r1, ry: 0.9, half, n, t0: T, life, sour, seed: Math.floor(T * 97) });
  const shim = (c, T, r, sour) => Fx.kind('bwShim', { x: c.x, y: c.y, r, t0: T, life: 0.5, sour });
  const light = (c, T, r, A, life) => V.lights.push({ x: c.x, y: c.y, r, col: BW_LIGHT, a: A, t0: T, life });
  const thud = (x, T, n, amp) => { for (const dd of [-1, 1]) Fx.dust({ x: x + dd * 10, y: at.y, dir: dd, n, t0: T }); if (amp) V.shake = { t0: T, amp }; };
  const id = a.id;
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    const tc = { x: tv.x, y: tv.y - 20 };
    // ---- the tall one's blows: the bell's body on them, its ring rolling out from where it struck
    if (id === 'bwToll' && due('toll' + i, L)) {
      const c = bellAt(b);
      ring(c, L, 0.6, 70, false, 3, 0.9); shim(c, L, 9); light(c, L, 60, 0.16, 0.3);          // (v0.89.1, plan 43: 0.5 whited out the stage)
      Fx.ring({ x: tv.x, y: tv.y + 1, r0: 6, r1: 48, ry: 0.3, t0: L, life: 0.45, tones: ['#ffffff', BW_TONE[2], BW_TONE[3]] });
      thud(tv.x, L + 0.3, 8, 6); Sfx.play('bwToll', L - t); Sfx.play('thud', L + 0.3 - t);
    }
    if (id === 'bwToll' && due('pump', L - 0.92)) Sfx.play('bwSwish', L - 0.92 - t);
    if (id === 'bwSwing' && due('sw' + i, L)) {
      const c = bellAt(b);
      ring(c, L, 0.5, b.def.big ? 60 : 44, false, b.def.big ? 3 : 2); shim(c, L, 8); light(c, L, b.def.big ? 60 : 44, 0.36, 0.3);
      if (b.def.big) V.shake = { t0: L, amp: 3 };
      Sfx.play('bwToll', L - t);
    }
    if (id === 'bwHum') {
      const c = bellAt(b);
      if (due('hum' + i, L - 0.06)) { shim(c, L - 0.06, 9); Sfx.play('bwHumBell', L - 0.06 - t); }
      // the wave rolls from the bell to the one it takes, arriving on the landing
      if (due('wave' + i, L - 0.36)) { ring(c, L - 0.36, 0.7, Math.abs(c.x - tv.x) + 12, false, 3, 0.55, 0.36, tv); light(c, L - 0.36, 50, 0.3, 0.5); }
      if (b.def.inflict && due('lull' + i, L)) Fx.kind('bwClose', { x: tv.x, y: tv.y - 18, r0: 22, t0: L, life: 0.5, seed: 7 + i });
    }
    // (more moves, Bell Wardens) Sharp Ring: one hard clang off the bell, a narrow wave flying straight at them
    if (id === 'bwStrike') {
      const T0 = L - 0.3, c = bwStageAt(av, 'kSnap', G => G.bell, at.x, at.y);
      if (due('kr' + i, T0)) { shim(c, T0, 9); ring(c, T0, 0.36, Math.abs(c.x - tv.x) + 8, false, 2, 0.32, L - T0, tv); light(c, T0, 50, 0.4, 0.2); Sfx.play('bwSharp', T0 - t); }
      if (due('kh' + i, L)) { Fx.ring({ x: tv.x, y: tv.y - 20, r0: 3, r1: 18, ry: 0.9, t0: L, life: 0.22, tones: ['#ffffff', BW_TONE[1], BW_TONE[3]] }); V.shake = { t0: L, amp: 2 }; }
    }
    // (more moves, Bell Wardens) Falling Bells: the bells rung in the build, then both brought down with her weight
    if (id === 'bwLeap') {
      if (due('lr' + i, L - 1.2)) { const c = bwStageAt(av, 'lbRing', G => G.bN.mid, strike.x, at.y), c2 = bwStageAt(av, 'lbRing', G => G.bF.mid, strike.x, at.y); shim(c, L - 1.2, 4); shim(c2, L - 1.2, 4); light(c, L - 1.2, 40, 0.3, 0.5); Sfx.play('bwGather', L - 1.2 - t); }
      if (due('ls' + i, L)) {
        const c = bellAt(b, 'near');
        shim(c, L, 5); ring(c, L, 0.5, 46, false, 3, 0.8); light(c, L, 56, 0.4, 0.3);
        Fx.ring({ x: tv.x, y: tv.y + 1, r0: 5, r1: 40, ry: 0.3, t0: L, life: 0.4, tones: ['#ffffff', BW_TONE[2], BW_TONE[3]] });
        thud(tv.x, L, 6, 4); Sfx.play('bwCrash', L - t);
      }
    }
    // ---- the quick one's
    if (id === 'bwPatter' && due('pt' + i, L)) {
      const c = bellAt(b, b.def.side === 2 ? 'far' : 'near');
      shim(c, L, 4); ring(c, L, 0.32, b.def.clap ? 40 : 22, false, b.def.clap ? 3 : 1, 0.6);
      if (b.def.clap) { light(c, L, 40, 0.34, 0.3); Fx.kind('bwClose', { x: tv.x, y: tv.y - 26, r0: 16, t0: L + 0.04, life: 0.4, seed: 31, T: BW_SOUR }); V.shake = { t0: L, amp: 2 }; }
      Fx.dust({ x: tv.x - dir * 4, y: tv.y, dir: -dir, n: 2, t0: L });
    }
    if (id === 'bwHush') {
      const nb = b.def.note, c = bellAt(b, 'near'), c2 = bellAt(b, 'far');
      if (due('hs' + i, L - 0.3)) { shim(c, L - 0.3, 4); shim(c2, L - 0.3, 4); ring(c, L - 0.3, 0.6, Math.abs(c.x - tv.x) + 6, false, nb === 3 ? 3 : 1, 0.45, 0.3, tv); }
      if (due('hsC' + i, L - (nb === 3 ? 0.2 : 0.1))) Fx.kind('bwClose', { x: tv.x, y: tv.y - 20, r0: nb === 3 ? 26 : 16, t0: L - (nb === 3 ? 0.2 : 0.1), life: nb === 3 ? 0.55 : 0.32, seed: 11 + i });
      if (nb === 3 && due('hsL', L)) light(tc, L, 40, 0.3, 0.4);
    }
    if (id === 'bwSour') {
      const c = bellAt(b, 'near'), c2 = bellAt(b, 'far');
      if (due('sr' + i, L - 0.3)) { shim(c, L - 0.3, 4, true); shim(c2, L - 0.3, 4, true); ring({ x: lerp(c.x, c2.x, 0.5), y: c.y }, L - 0.3, 0.62, Math.abs(c.x - tv.x) + 10, true, 3, 0.6, 0.3, tv); }
      if (due('srL' + i, L - 0.06)) Fx.kind('bwClose', { x: tv.x, y: tv.y - 20, r0: 18, t0: L - 0.06, life: 0.36, seed: 21 + i, T: BW_SOUR });
    }
    // ---- the pair: her two strikes on his bell at the top, each a chime that rolls out; then the peal
    if (id === 'bwPeal') {
      const c = bellAt(b);
      if (b.def.ring && due('pc' + i, L - 0.3)) { shim(c, L - 0.3, 10); ring(c, L - 0.3, 0.7, Math.abs(c.x - tv.x) + 14, false, 2, 0.6, 0.3, tv); light(c, L - 0.3, 60, 0.42, 0.35); Sfx.play('bwChime', L - 0.3 - t); }
      if (b.def.peal && due('peal', L)) {
        shim(c, L, 11); light(c, L, 140, 0.6, 0.6);
        ring(c, L, 0.6, 110, false, 3, 0.8);
        Fx.ring({ x: c.x, y: at.y + 1, r0: 8, r1: 90, ry: 0.28, t0: L, life: 0.6, tones: ['#ffffff', BW_TONE[2], BW_TONE[3]] });
        thud(c.x, L, 10, 7); Sfx.play('bwPeal', L - t); Sfx.play('thud', L - t);
      }
      if (b.def.peal && !b.def.bw2Each && due('pealV' + i, L + 0.05)) Fx.kind('bwClose', { x: tv.x, y: tv.y - 20, r0: 20, t0: L + 0.05, life: 0.45, seed: 41 + i });
    }
  });
  // the walk's footfalls are the view's (stride); the bell's swish on the big swings
  if (id === 'bwSwing' && live(1) && due('swF', a.blows[1].L - 0.9)) Sfx.play('bwSwish', a.blows[1].L - 0.9 - t);
  if (id === 'bwPeal') for (const [k, T] of [['p1', 1.0], ['p2', 1.62], ['p3', 2.12]]) if (due(k, a.t0 + T - 0.3)) Sfx.play('bwSwish', a.t0 + T - 0.3 - t);
}
ART.bwtall.actFx = bwActFx;
ART.bwquick.actFx = bwActFx;

// (plan 16, Bell Wardens) a song undoing their harms (engine.js fxEnd, how 'song'): the word, and the gold thread
if (typeof FX_END_WORD !== 'undefined') FX_END_WORD.song = 'UNDONE';
if (typeof View !== 'undefined' && !View.bwOn) {
  View.bwOn = true;
  const on0 = View.on;
  View.on = function (e) {
    if (e.type === 'fxEnd' && e.how === 'song' && e.unit) { Fx.kind('bwUndo', { x: e.unit.x, y: e.unit.y - 16, t0: e.t, life: 0.7, seed: e.unit.id * 7 + 3 }); Sfx.play('bwUndo', 0.02); }
    return on0.call(this, e);
  };
}

// ---------------------------------------------------------------- their voices: bells
// a bell's strike: a hum below, the strike note, a minor third, a fifth and the bright upper partials, each dying
// at its own rate (sour: the partials pulled out of tune)
// (v0.56.0) a bell: struck partials, each with its own decay (Sfx.ring), and the clapper's knock on the moment
function bwBell(S, t, f, dur, g, sour) {
  S.ring(t, { f, dur, gain: g, parts: sour ? [1, 0.5, 1.13, 1.56, 2.07, 2.9] : [1, 0.5, 1.2, 1.5, 2, 2.74], bend: sour ? 0.985 : 0.998, vary: 0.004, air: 0.8 });
  S.burst(t, { dur: 0.03, f: Math.min(9000, f * 3), q: 3, gain: g * 0.6, air: 0 });
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  bwStep(S, t) {
    S.burst(t, { dur: 0.08, f: 500, f1: 200, type: 'lowpass', gain: 0.08, air: 0.1 });
    S.thump(t, { f0: 100, f1: 60, dur: 0.06, gain: 0.06 });
    S.noise(t + 0.02, 0.12, { filter: 'bandpass', f0: 900, f1: 700, q: 1, gain: 0.03 });
  },
  // the great bell swung through the air: a long whoosh, the chain clinking
  bwSwish(S, t) {
    S.swish(t, { dur: 0.42, f0: 250, fp: 900, f1: 700, q: 1, gain: 0.12, peak: 0.75, pan: 0.5 });
    for (let i = 0; i < 3; i++) S.ring(t + 0.1 + i * 0.07 + Math.random() * 0.015, { f: 3000 + Math.random() * 600, dur: 0.06, gain: 0.014, parts: [1, 2.3] });
  },
  bwHeave(S, t) {
    S.swish(t, { dur: 0.5, f0: 220, fp: 700, f1: 650, q: 0.9, gain: 0.12, peak: 0.85, pan: 0.3 });
    S.tone(t + 0.1, 0.3, { type: 'triangle', f0: 120, f1: 90, gain: 0.05, attack: 0.1 });
  },
  // the great bell striking: deep, long
  bwToll(S, t) { bwBell(S, t, 196, 2.4, 0.16); S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.16 }); S.thump(t, { f0: 90, f1: 48, dur: 0.22, gain: 0.26 }); },
  bwHumBell(S, t) { bwBell(S, t, 147, 2.0, 0.12); },
  bwHum(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 73, f1: 74, gain: 0.1, attack: 0.3 }); },
  bwHumBig(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 73, f1: 74, gain: 0.13, attack: 0.4 }); S.tone(t, 0.9, { type: 'sine', f0: 110, f1: 111, gain: 0.05, attack: 0.5 }); },
  // the hand bells: bright, short
  bwClank(S, t) { bwBell(S, t, 880 + 60 * Math.round((t * 7) % 3), 0.5, 0.06); S.burst(t, { dur: 0.05, f: 1200, f1: 400, type: 'lowpass', gain: 0.12 }); },
  bwClap(S, t) { bwBell(S, t, 784, 0.8, 0.07); bwBell(S, t + 0.01, 932, 0.8, 0.06, true); S.burst(t, { dur: 0.02, f: 4000, type: 'highpass', gain: 0.1 }); S.burst(t, { dur: 0.08, f: 1600, f1: 500, type: 'lowpass', gain: 0.16 }); },
  bwNote1(S, t) { bwBell(S, t + 0.35, 659, 1.0, 0.05); },
  bwNote2(S, t) { bwBell(S, t + 0.25, 784, 1.0, 0.05); },
  bwNote3(S, t) { bwBell(S, t + 0.6, 988, 1.6, 0.07); },
  bwSour(S, t) { bwBell(S, t + 0.22, 740, 0.9, 0.06, true); bwBell(S, t + 0.24, 784, 0.9, 0.05, true); },
  bwChime(S, t) { bwBell(S, t, 523, 1.4, 0.09); bwBell(S, t + 0.01, 1047, 1.0, 0.05); },
  bwPeal(S, t) { bwBell(S, t, 131, 3.4, 0.2); bwBell(S, t + 0.02, 196, 2.6, 0.1); S.burst(t, { dur: 0.08, f: 700, f1: 200, type: 'lowpass', gain: 0.18 }); S.thump(t, { f0: 80, f1: 38, dur: 0.32, gain: 0.32 }); },
  // her song untying a harm: a soft rising pair of notes
  // (more moves, Bell Wardens) Sharp Ring: a hard bright clang, short, with a knock in it
  bwSharp(S, t) { bwBell(S, t, 392, 0.9, 0.12); S.burst(t, { dur: 0.04, f: 3000, f1: 1800, q: 3, gain: 0.16 }); S.thump(t, { f0: 200, f1: 100, dur: 0.06, gain: 0.12 }); },
  // (more moves, Bell Wardens) Falling Bells: both hand bells rung rising as she gathers
  bwGather(S, t) { bwBell(S, t, 659, 0.8, 0.05); bwBell(S, t + 0.16, 880, 0.9, 0.05); },
  // (more moves, Bell Wardens) Falling Bells landing: both bells clashing down, and the floor
  bwCrash(S, t) {
    bwBell(S, t, 523, 1.2, 0.09); bwBell(S, t + 0.01, 784, 1.0, 0.07);
    S.burst(t, { dur: 0.03, f: 4000, type: 'highpass', gain: 0.16 });
    S.burst(t, { dur: 0.3, f: 1200, f1: 200, type: 'lowpass', gain: 0.22 });
    S.thump(t, { f0: 100, f1: 45, dur: 0.26, gain: 0.32 });
    S.debris(t + 0.03, 3, 0.15, 1000, 2400, 0.03);
  },
  bwUndo(S, t) { S.ring(t, { f: 880, dur: 0.4, gain: 0.04, parts: [1, 2.01, 3], attack: 0.02, air: 0.7 }); S.ring(t + 0.1, { f: 1175, dur: 0.5, gain: 0.04, parts: [1, 2.01, 3], attack: 0.02, air: 0.7 }); },
});

// their numbers: bronze-green, steady and upright like a bell's tone
if (typeof NUM_STYLE !== 'undefined') {
  NUM_STYLE.bwtall = { slant: 0, line: '#06140e', drop: '#123a2c', fill: ['#ffffff', '#d8fff0', '#8ee0c0', '#3a9a7a', '#14463a'] };
  NUM_STYLE.bwquick = { slant: -0.06, line: '#06140e', drop: '#123a2c', fill: ['#ffffff', '#e8fff4', '#a8ecd0', '#4aaa88', '#1a5040'] };
}

// ---------------------------------------------------------------- (plan 30) how they come on, and how they fall
// THE TALL WARDEN comes on as if to a service: he walks in from the right with the great bell carried low before
// him, swinging with his steps, stops, and with one slow heave swings it out and lets it come back: one deep toll that
// rolls out over the field, the bell still swaying as he settles. He falls the way the Abbey kneels: he steps back,
// goes down on one knee, sets the bell on the floor before him mouth down, and it gives a last low hum as it touches;
// he rests a hand on its crown and bows his head.
// THE QUICK WARDEN comes on at a run, a bell in each hand, skids to a stop and claps the two together once, sharp
// and bright, then lets them fall to her sides. She falls with both bells slipping out of her hands one after the
// other, ringing off the floor, as she sinks to her knees with her head bowed under the hood.
Object.assign(BWT_POSES, {
  lfWalk: bwT(6, -26, 100, 6, { go: 1, run: 1, lean: 1, ff: 4, fb: -4 }),
  lfStop: bwT(6, -25, 84, 6, { ff: 6, fb: -5, drop: 1 }),
  lfHeave: bwT(-1, -21, 140, 8, { ff: 6, fb: -6, drop: 2, lean: -1, tip: 4 }),
  lfToll: bwT(11, -29, 26, 9, { ff: 7, fb: -5, lean: 2, tip: -4, ring: 1 }),
  lfBack: bwT(4, -24, 100, 6, { ff: 3, fb: -8, drop: 2, lean: -3, tip: -8 }),
  lfKneel: bwT(9, -18, 90, 2, { ff: 6, fb: -5, drop: 9, lean: 3, tip: 18 }),
  lfBow: bwT(9, -17, 90, 2, { ff: 6, fb: -5, drop: 10, lean: 4, tip: 30 }),
});
Object.assign(BWQ_POSES, {
  lfRun: bwQ(1, -16, 120, 2, -17, 60, { go: 1, run: 1, lean: 3, tip: 6 }),
  lfSkid: bwQ(4, -15, 110, 0, -17, 70, { ff: 8, fb: -6, drop: 3, lean: -2, tip: 2 }),
  lfClapA: bwQ(4, -24, 10, 0, -24, 170, { ff: 6, fb: -5, drop: 1, lean: 0, tip: -6 }),
  lfClap: bwQ(5, -26, -40, 3, -26, -140, { ff: 6, fb: -5, drop: 1, lean: 1, tip: -8, ring: 1 }),
  lfSlip: bwQ(6, -12, 96, -2, -14, 92, { ff: 4, fb: -5, drop: 3, lean: -2, tip: 4 }),
  lfKnees: bwQ(6, -6, 80, -3, -7, 100, { ff: 5, fb: -4, drop: 7, lean: 2, tip: 16 }),
  lfBowQ: bwQ(5, -5, 80, -3, -6, 100, { ff: 5, fb: -4, drop: 8, lean: 3, tip: 26 }),
});
ARRIVE.bwtall = {
  len: 1.85,
  keys: [[0, 'lfWalk', 0], [0.86, 'lfWalk', 0], [1.0, 'lfStop', 0.14], [1.22, 'lfHeave', 0.22], [1.46, 'lfToll', 0.24], [1.85, 'idle', 0.39]],
  at(v, s, p) {
    p.go *= 1 - LIFE.k(s, 0.84, 0.14);
    const E = LIFE.edge(v, 60), k = LIFE.k(s, 0, 0.98);
    return { dx: Math.round(E * (1 - k) * (1 - 0.4 * k)) };
  },
  cues: [[1.22, () => Sfx.play('bwHeave')], [1.46, (V, v, t) => { Sfx.play('bwToll'); const c = { x: v.u.x - 18, y: v.u.y - 22 };
    Fx.kind('bwWave', { x: c.x, y: c.y, dir: -1, r0: 6, r1: 80, ry: 0.9, half: 0.8, n: 3, t0: t, life: 0.9, seed: 13 }); Fx.kind('bwWave', { x: c.x, y: c.y, dir: 1, r0: 6, r1: 50, ry: 0.9, half: 0.6, n: 2, t0: t, life: 0.7, seed: 17 });
    if (V.lights) V.lights.push({ x: c.x, y: c.y, r: 50, col: BW_LIGHT, a: 0.25, t0: t, life: 0.5 }); }]],
};
FALL.bwtall = {
  len: 1.7, lie: 0.6,
  keys: [[0, 'lfBack', 0], [0.26, 'lfBack', 0.26], [0.7, 'lfKneel', 0.44, 'in'], [0.86, 'lfKneel', 0], [1.4, 'lfBow', 0.54]],
  cues: [[0.7, (V, v, t) => { Sfx.play('bwHumBell'); Fx.dust({ x: v.u.x - 12, y: v.u.y, dir: 1, n: 4, t0: t }); Fx.dust({ x: v.u.x - 12, y: v.u.y, dir: -1, n: 4, t0: t });
    Fx.kind('bwShim', { x: v.u.x - 12, y: v.u.y - 10, r: 11, t0: t, life: 0.9 }); }]],
};
ARRIVE.bwquick = {
  len: 1.55,
  keys: [[0, 'lfRun', 0], [0.7, 'lfRun', 0], [0.84, 'lfSkid', 0.14, 'out'], [1.0, 'lfClapA', 0.16], [1.1, 'lfClap', 0.1, 'in'], [1.55, 'qidle', 0.45]],
  at(v, s, p) {
    p.go *= 1 - LIFE.k(s, 0.66, 0.14);
    const E = LIFE.edge(v, 50), k = LIFE.k(s, 0, 0.86);
    return { dx: Math.round(E * (1 - k) * (1 - 0.2 * k)) };
  },
  cues: [[0.84, (V, v, t) => { Sfx.play('bwStep'); Fx.dust({ x: v.u.x - 4, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [1.1, (V, v, t) => { Sfx.play('bwClap'); const c = { x: v.u.x - 4, y: v.u.y - 44 };
      Fx.ring({ x: c.x, y: c.y, r0: 3, r1: 22, ry: 1, t0: t, life: 0.3, tones: BW_TONE.slice(0, 3) }); Fx.kind('bwShim', { x: c.x, y: c.y, r: 6, t0: t, life: 0.6 });
      if (V.lights) V.lights.push({ x: c.x, y: c.y, r: 30, col: BW_LIGHT, a: 0.3, t0: t, life: 0.25 }); }]],
};
FALL.bwquick = {
  len: 1.5, lie: 0.6,
  keys: [[0, 'lfSlip', 0], [0.2, 'lfSlip', 0.2], [0.6, 'lfKnees', 0.4, 'in'], [1.2, 'lfBowQ', 0.5]],
  cues: [[0.42, (V, v, t) => { Sfx.play('bwClank'); Fx.kind('bwShim', { x: v.u.x - 6, y: v.u.y - 4, r: 4, t0: t, life: 0.5 }); }],
    [0.6, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); }],
    [0.66, (V, v, t) => { Sfx.play('bwClank'); Fx.kind('bwShim', { x: v.u.x + 4, y: v.u.y - 4, r: 4, t0: t, life: 0.5 }); }]],
};
