'use strict';
// Three looks for THE COLLECTOR (plan 44 section 4; area 2 act 3's road), for the user to pick from before any animating.
// A huge, quiet man (about one and three quarter times the party's height). A wooden rack on his back fans his weapons out
// behind him like a tail, each with a long tassel in its own colour; the worn wooden practice sword sits in the middle.
// Here the crescent halberd (red tassel) is in his hands, so its hook on the rack is empty. Dark body; the accent is
// whichever tassel he holds.
//  A · THE PILGRIM MONK: shaved head, a rough robe off one shoulder, prayer beads as big as plums, straw sandals.
//  B · THE OLD SOLDIER: armour from nine armies, no two pieces alike, a grey beard in one long braid, one eye shut.
//  C · THE MOUNTAIN: a bear's skin over his shoulders, arms wrapped in rope, a carved mask pushed up on his head.

const CO_R = {
  robe: ['#100a0a', '#251816', '#3e2a24', '#62463a'], robeF: ['#0a0606', '#19100f', '#2c1d19', '#443028'],
  skin: ['#3e2018', '#7a4630', '#ac6c48', '#d89c70'], skinF: ['#2a1510', '#55301f', '#7c4c32', '#a06c4a'],
  bead: ['#1e0a08', '#4a1c14', '#7e3422', '#c87850'], wood: ['#1a0f0a', '#3a2416', '#5e3e26', '#8c6440'], shaft: ['#140a08', '#2e1a14', '#4a2c20', '#744a34'],
  iron: ['#0c0e12', '#22262e', '#424a56', '#8490a0'], steel: ['#262c36', '#5c6674', '#9aa6b6', '#eaf2fa'],
  pale: ['#5a4428', '#8e7046', '#c09c68', '#ecd09c'], rope: ['#2e2416', '#5c4a2e', '#8e7850', '#c4ae80'],
  bear: ['#0b0808', '#1e1614', '#362824', '#5c463c'], bearF: ['#070505', '#140e0d', '#241b18', '#3a2c26'], hide: ['#1a100c', '#38241a', '#583a2a', '#80583e'],
  hair: ['#0c0a0c', '#1e1a1e', '#363038', '#5a525c'], grey: ['#3e3e44', '#6e6e76', '#a2a2aa', '#dcdce0'],
  mask: ['#3a1a10', '#7a3a20', '#b4643a', '#e69c68'], bone: ['#6a604c', '#a89c80', '#d2c8ac', '#f2ecd6'],
  bronze: ['#2a1608', '#643e1a', '#a06c30', '#e4b468'], blueP: ['#0c1220', '#1e2c48', '#344a72', '#6484b0'], greenP: ['#0c1410', '#1e3226', '#345240', '#5e8468'], redP: ['#1a0808', '#44161a', '#6e282a', '#a4504a'],
  leg: ['#0e0b0c', '#201a1a', '#362c2a', '#544642'], straw: ['#4a3818', '#86682e', '#b48e48', '#dcbc78'],
  red: ['#5c0a10', '#b01c24', '#e84034', '#ff9070'], blue: ['#0e2258', '#2048a4', '#3c7ce0', '#94c4ff'], yellow: ['#6a4a08', '#b88a18', '#f0c83c', '#fff0a0'],
  green: ['#0c3c20', '#1c7a3c', '#3cb45c', '#a0eca8'], orange: ['#6a2a06', '#b85410', '#f08428', '#ffc080'], white: ['#70707e', '#a8a8b8', '#d8d8e4', '#ffffff'],
  violet: ['#2e2638', '#54485e', '#84748e', '#b8a8c0'], teal: ['#083a3c', '#14706e', '#2caca0', '#8cecdc'],
};
const CO_PAL = { 1: '#2a120c', 2: '#6a3a26', 3: '#9c603e', 4: '#c88a5e', 5: '#e8b488', b: '#1e0c08', e: '#140806', h: '#0c0a0c', H: '#1e1a1e', J: '#363038', K: '#5a525c',
  g: '#34343c', G: '#62626c', W: '#9a9aa4', w: '#dedee4', r: '#7a2e20', n: '#643e1a', N: '#e4b468', q: '#f0c4a0' };

// ---------------------------------------------------------------- the weapons
// a tassel: a knot at a and a long tail of silk threads, streaming at dir degrees
function coTassel(a, dir, len, C, droop = 0.75, wave = 6, ph = 1) {
  const n = 7, P = rbCurve(a, dir, n, len / (n - 1), droop, wave, ph);
  prPart(); prRibbon(P, 0.9, 2, C, { phase: ph });
  for (let i = 0; i < n - 1; i++) prLine(P[i], P[i + 1], i % 2 ? C.h : C.l, true);
  prPart(); prEll(a, 1.5, 1.4, C); prDot(rbOff(a, -0.4, -0.6), C.h);
}
// what sits at the end of each shaft; at(k, w): k along it, w to its side. Returns where the tassel ties on
const CO_HEAD = {
  // a crescent moon on one side, a spear point, a small hook behind
  halberd(at, L, R) {
    prPart(); prPoly([at(L - 3, -1.6), at(L + 5, -2.2), at(L + 13, 0), at(L + 5, 2.2), at(L - 3, 1.6)], R.steel, 0.5); prLine(at(L - 1, 0), at(L + 11, 0), R.steel.h, true);
    const out = [], inn = [];
    for (let i = 0; i <= 12; i++) {
      const a = (-115 + 230 * i / 12) * D2R;
      out.push(at(L - 1 + Math.sin(a) * 10.5, -4.5 - Math.cos(a) * 8.6)); inn.push(at(L - 1 + Math.sin(a * 0.92) * 9.4, -3.7 - Math.cos(a * 0.92) * 4.4));
    }
    prPart(); prPoly(out.concat(inn.reverse()), R.steel, 0.2); for (let i = 0; i < 12; i++) prLine(out[i], out[i + 1], R.steel.h, true);
    for (const k of [-4, 2]) { prPart(); prCap(at(L + k, -1), at(L + k, -8), 0.7, 0.7, R.iron); }
    prPart(); prChain([at(L - 1, 1), at(L, 4.4), at(L + 3, 5.6)], [1.3, 1, 0.5], R.steel);
    prPart(); prCap(at(L - 7), at(L - 2), 1.7, 1.7, R.iron); prDot(at(L - 5, -0.6), R.iron.h);
    return at(L - 8);
  },
  // an iron weight with studs, its rope coiled round the peg
  hammer(at, L, R) {
    prPart(); prEll(at(L), 5, 5, R.iron);
    for (const [k, w] of [[-5, 0], [5, 0], [0, 5], [0, -5], [3.6, 3.6], [-3.6, -3.6], [3.6, -3.6]]) { prPart(); prCap(at(L + k * 0.8, w * 0.8), at(L + k * 1.25, w * 1.25), 1, 0.5, R.iron); }
    for (const k of [10, 12.5, 15]) { prPart(); prCap(at(L - k, -3.4), at(L - k - 1, 3.4), 1, 1, R.rope); }
    return at(L - 17);
  },
  // a pair of blades with hooked ends, hung together
  hooks(at, L, R) {
    for (const s of [1, -1]) {
      prPart(); prChain([at(L - 22, s * 1.4), at(L - 4, s * 2.2), at(L + 1, s * 3.6), at(L + 1, s * 6.4), at(L - 3, s * 7)], [1.1, 1.2, 1.2, 1, 0.5], R.steel, 0.6); prLine(at(L - 20, s * 2.2), at(L - 4, s * 3), R.steel.h, true);
      prPart(); prCap(at(L - 22, s), at(L - 22, s * 5), 0.9, 0.6, R.bronze);
    }
    return at(L - 24);
  },
  fork(at, L, R) {
    prPart(); prChain([at(L + 11, 5), at(L + 2, 5), at(L - 1, 2.6), at(L - 1, -2.6), at(L + 2, -5), at(L + 11, -5)], [0.5, 1.2, 1.4, 1.4, 1.2, 0.5], R.steel); prLine(at(L + 2, -5.6), at(L + 10, -5.4), R.steel.h, true);
    prPart(); prCap(at(L - 5), at(L), 1.6, 1.8, R.iron);
    return at(L - 6);
  },
  staff(at, L, R) {
    prPart(); prCap(at(L - 26), at(L + 6), 1.5, 1.5, R.iron); prLine(at(L - 24, -0.9), at(L + 4, -0.9), R.iron.h, true);
    for (const k of [-26, -14, 4]) { prPart(); prCap(at(L + k, -1.6), at(L + k, 1.6), 1.1, 1.1, R.bronze); }
    return at(L - 8);
  },
  axe(at, L, R) {
    prPart(); prPoly([at(L - 5, -1), at(L - 9, -9), at(L - 1, -11), at(L + 7, -8), at(L + 3, -1)], R.steel, 0.5); prLine(at(L - 9, -9), at(L - 1, -11), R.steel.h, true); prLine(at(L - 1, -11), at(L + 7, -8), R.steel.h, true);
    prPart(); prPoly([at(L - 3, 1), at(L - 1, 6), at(L + 1, 1)], R.iron, 0.4); prPart(); prCap(at(L - 6), at(L + 4), 1.8, 1.8, R.iron);
    return at(L - 8);
  },
  whip(at, L, R) {
    const P = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * 300 * D2R; P.push(at(L - 4 + Math.cos(a) * 6.4, Math.sin(a) * 5)); }
    for (let i = 0; i < 9; i++) { prPart(); prCap(rbMix(P[i], P[i + 1], 0.15), rbMix(P[i], P[i + 1], 0.8), 1.2, 1, i % 2 ? R.iron : R.steel); }
    return at(L - 11);
  },
  spear(at, L, R) { prPart(); prPoly([at(L, -2.2), at(L + 4, -2.8), at(L + 13, 0), at(L + 4, 2.8), at(L, 2.2)], R.steel, 0.5); prLine(at(L + 1, 0), at(L + 11, 0), R.steel.h, true); prPart(); prCap(at(L - 4), at(L), 1.5, 1.7, R.iron); return at(L - 6); },
  // the practice sword: plain pale wood, worn smooth, its grip wrapped in old rope. No tassel
  wood(at, L, R) {
    prPart(); prChain([at(L - 24), at(L - 8, 0.4), at(L + 4, 1.8)], [1.9, 1.8, 1.1], R.pale); prLine(at(L - 22, -1), at(L + 1, 0), R.pale.h, true);
    prPart(); prCap(at(L - 25, -2.4), at(L - 25, 2.4), 1, 1, R.wood); prPart(); prCap(at(L - 32), at(L - 26), 1.3, 1.3, R.rope);
    return null;
  },
};
function coWeapon(kind, B, ang, L, R, butt = 0, side = 1) {          // (side -1: the head turned over)
  const at0 = castAt(B, ang), at = (k, w = 0) => at0(k, w * side);
  if (kind !== 'wood' && kind !== 'staff' && kind !== 'hooks') { prPart(); prCap(at(butt), at(L), 1.2, 1.2, R.shaft); prLine(at(butt + 2, -0.8), at(L - 4, -0.8), R.shaft.h, true); }
  return CO_HEAD[kind](at, L, R);
}
// the rack: a frame of dark timber on his back, the weapons fanned from its foot, the tall shield lashed across the middle
const CO_FAN = [['axe', -97, 49, 'violet'], ['fork', -110, 56, 'orange'], ['hooks', -123, 54, 'green'], ['wood', -135, 54, null], ['staff', -147, 56, 'white'], ['whip', -162, 50, 'teal'], ['hammer', -178, 44, 'blue'], ['spear', -194, 47, 'yellow']];
function coRack(c, R, turn = 0, stream = 0) {
  const ties = [];
  for (const [k, a, L, C] of CO_FAN) { const t = coWeapon(k, c, a + turn, L, R); if (t) ties.push([t, C, a]); }
  for (const [t, C, a] of ties) coTassel(t, stream ? 173 : 96 + (hash2(a, 1, 2) - 0.5) * 20, 14 + 4 * hash2(a, 2, 2), R[C], stream ? 0.3 : 0.8, 6, a);
  // the two curved boards that hold them apart, the pegs, and the one empty hook (the halberd's)
  for (const r of [22]) {
    const P = []; for (let i = 0; i <= 10; i++) P.push(castAt(c, -62 - 136 * i / 10 + turn)(r));
    prPart(); prChain(P, P.map(() => 1.5), R.wood); for (let i = 0; i < 10; i++) prDot(rbMix(P[i], P[i + 1], 0.5), R.wood.h);
  }
  for (const a of CO_FAN.map(f => f[1])) { const at = castAt(c, a + turn); prPart(); prNoRim(); prCap(at(20, -2.4), at(20, 2.4), 0.8, 0.8, R.rope); }          // (each lashed on)
  const e = castAt(c, -66 + turn); prPart(); prNoRim(); prChain([e(28), e(31, 0), e(32, 2.4), e(30, 3.6)], [0.8, 0.8, 0.7, 0.5], R.steel);
  // the tower shield, strapped upright over the middle of it: a curved bronze-edged door with a beaten sun on it
  const s = castAt({ x: c.x - 13, y: c.y + 7 }, -100 + turn), U = [[0, -8.5], [20, -9], [27, -5.5], [29.5, 0], [27, 5.5], [20, 9], [0, 8.5], [-3, 0]], K = 0.84;
  prPart(); prPoly(U.map(([k, w]) => s(k, w)), R.bronze, 0.5);
  prPart(); prPoly(U.map(([k, w]) => s(13 + (k - 13) * K, w * K)), R.redP, 0.85);
  const m = s(14, 0);
  for (let i = 0; i < 16; i++) { const q = castAt(m, i * 22.5 + turn); prLine(q(3), q(i % 2 ? 5 : 7.4), i % 2 ? R.bronze.l : R.bronze.h, true); }
  prPart(); prEll(m, 2.8, 2.8, R.bronze); prDot(rbOff(m, -1, -1), R.bronze.h); prDot(rbOff(m, 0, -1), R.bronze.h);
  for (const [k, w] of [[1, -7.6], [10, -8], [19, -8], [1, 7.6], [10, 8], [19, 8], [27.6, 0]]) prDot(s(k, w), R.bronze.h);
}

// ---------------------------------------------------------------- his build
// (his own rig: wide shoulders, long thick arms bent by IK)
const coC = (rows, o) => Object.assign({ hip: 29, sh: 21, thigh: 13.5, shin: 14, headUp: 39, pal: CO_PAL, ramps: CO_R, head: rbPad(rows, 22) }, o);
function coRig(G) {
  G.sR = { x: -10 + G.lean * 0.8, y: G.hipY - 19 }; G.sL = { x: 10 + G.lean * 0.8, y: G.hipY - 17 };
  G.elR = bwElbow(G.sR, G.hand, 13, 13); G.elL = bwElbow(G.sL, G.handL, 13, 13, 0.4); return G;
}
// a bare arm with some weight in it: shoulder cap, upper arm, forearm thick below the elbow, a fist
function coArm(s, e, h, S, H = S) {
  prPart(); prCap(s, e, 4.4, 3.4, S); prPart(); prChain([e, rbMix(e, h, 0.35), h], [3.4, 3.7, 2.4], S);
  prPart(); prEll(h, 3, 2.8, H); for (const d of [-1.4, 0.2, 1.8]) prDot(rbOff(h, d, 1), H.d);
}
function coTorso(G, w = 1) {
  const x = G.lean, y = G.hipY;
  return [{ x: x - 13 * w, y: y - 21 }, { x: x - 5, y: y - 25 }, { x: x + 6, y: y - 25 }, { x: x + 12 * w, y: y - 21 }, { x: x * 0.7 + 12 * w, y: y - 11 }, { x: x * 0.3 + 10, y: y + 1 }, { x: x * 0.3 - 10, y: y + 1 }, { x: x * 0.7 - 12 * w, y: y - 10 }];
}
const CO_POSES = () => ({
  // still as a post, the halberd stood beside him, his free hand open and low
  idle: { ff: 10, fb: -8, lean: 0, tip: 4, rHx: -9, rHy: -29, wa: -88, lHx: 27, lHy: -36 },
  // Reaping Turn: his whole body through it, both hands on the shaft, the moon coming up out of the dust
  act: { ff: 24, fb: -19, drop: 8, lean: 9, tip: 8, rHx: 11, rHy: -32, wa: -8, lHx: 28, lHy: -33 },
});
const CO_O = { tall: 86, hitY: 40, hitX: 8, front: 10, mass: 2, face: { x: 4, y: -58 }, rim: '#ffe6cc' };
// the far fist round the standing shaft
function farHand(G, R) { const H = G.coFar || R.skinF; prPart(); prEll(G.handL, 3, 2.8, H); for (const d of [-1, 0.6, 2]) prLine(rbOff(G.handL, 0.4, d - 1), rbOff(G.handL, 2.6, d - 1), H.d, true); }
// the halberd in his hands; in the swing, the tassel's long ribbon draws the arc behind it
function coHalberd(G, p, R, act) {
  const tie = coWeapon('halberd', act ? G.hand : G.handL, p.wa, act ? 40 : 34, R, act ? -22 : -34, act ? 1 : -1);
  if (!act) { coTassel(tie, 84, 22, R.red, 0.8, 7, 2); return; }
  // one ribbon of silk from low behind up to the moon, its threads parting toward the old end
  rbArc({ x: 4, y: -44 }, 46, 58, 80, 14, (r, k, px, py) => {
    if (py > -2) return 0;
    const th = Math.floor(r * 12);
    if (k < 0.1 + 0.5 * hash2(th, 3, 9) || (k < 0.8 && hash2(th, Math.floor(k * 22), 4) < 0.5 - k * 0.5)) return 0;
    const b = Math.sin(r * Math.PI * 2.2 + k * 9) + r;
    return b > 1.2 ? R.red.h : b > 0.5 ? R.red.l : b > -0.2 ? R.red.m : R.red.d;
  });
  coTassel(tie, 120, 26, R.red, 0.2, 10, 2);
  for (let i = 0; i < 44; i++) { const x = -2 + 46 * hash2(i, 1, 41), h = 12 * hash2(i, 2, 41) * hash2(i, 3, 41); rbSpeck({ x, y: -1 - h }, hash2(i, 4, 41) < 0.5 ? R.rope.m : R.rope.l, 0); }
}

// ---------------------------------------------------------------- A · the Pilgrim Monk
const COA = coC([
  '......11111111........',
  '....112233333211......',
  '...12234444443321.....',
  '..1223445555444321....',
  '..12344555555544321...',
  '.122344455555544432...',
  '.123344444444444443...',
  '.1233444444444444432..',
  '.12334bbbb4444bbb42...',
  '.123344444444444443...',
  '221334bee44444eeb43...',
  '2342344444bb4444443...',
  '23423344443344444432..',
  '.222334444322344443...',
  '..12233444444444432...',
  '...122334444444432....',
  '....1223344444332.....',
  '.....11222333322......',
  '......1112222211......',
  '........111111........']);
rbLook('coA', 'The Pilgrim Monk', COA, CO_POSES(), CO_O, (p, R, G, ch) => {
  coRig(G); const act = p.drop > 4, x = G.lean, y = G.hipY, w = x * 0.3;
  coRack({ x: x - 7, y: y - 6 }, R, act ? 10 : 0, act);
  // the far arm, in its sleeve
  const farArm = () => {
    const m = rbMix(G.elL, G.handL, 0.7);
    coArm(G.sL, G.elL, G.handL, R.robeF, R.skinF);
    prPart(); prPoly([rbOff(G.elL, -4, -3), rbOff(m, 0, -4), rbOff(m, act ? -6 : 1, act ? 9 : 12), rbOff(G.elL, -5, act ? 6 : 9)], R.robeF, 0.5); prStrokes(R.robeF, 1.5, { len: 8, wid: 1, seed: 3 });
  };
  if (!act) farArm();
  for (const [L, S] of [[G.back, R.skinF], [G.front, R.skin]]) {
    prPart(); prCap(L.K, L.F, 3.6, 2.4, S);
    for (const k of [0.45, 0.6, 0.75]) { const q = rbMix(L.K, L.F, k); prPart(); prNoRim(); prCap(rbOff(q, -3, 0.6), rbOff(q, 3, -0.6), 0.7, 0.7, R.rope); }
    prPart(); prCap(rbOff(L.F, -3, 0.6), rbOff(L.F, 5.6, 1), 2, 1.6, S); prPart(); prCap(rbOff(L.F, -4, 2), rbOff(L.F, 7, 2), 0.9, 0.9, R.straw);
  }
  // the robe's skirt, to his shins, split by the stride
  const bx = G.back.K.x, fx = G.front.K.x;
  prPart(); prPoly([{ x: w - 10, y: y - 2 }, { x: w + 10, y: y - 2 }, { x: fx + 5, y: y + 9 }, { x: fx + (act ? 5 : 6), y: -9 }, { x: fx - 3, y: -7 }, { x: (bx + fx) / 2 + 1, y: act ? -17 : -8 }, { x: bx - 1, y: -6 }, { x: bx - 9 - (act ? 8 : 0), y: -8 - (act ? 3 : 0) }, { x: bx - 6, y: y + 10 }], R.robe, 0.7);
  prStrokes(R.robe, act ? 1.9 : 1.55, { len: 13, wid: 1, seed: 6, clump: 0.2 });
  for (const [a, b] of [[-5, -7], [1, 0], [6, 8]]) rbFold({ x: w + a, y: y + 1 }, { x: (bx + fx) / 2 + b * 1.4, y: -9 }, R.robe.d);
  // the chest: bare on the near side, the robe slung from the far shoulder to the hip
  prPart(); prPoly(coTorso(G), R.skin, 0.95);
  { const c = rbOff(G.sR, 6.5, 5);
    prPart(); prEll(c, 6.4, 4.6, R.skin); prLine(rbOff(c, -5, 4), rbOff(c, 4, 4.4), R.skin.d, true);
    for (const [dx, dy] of [[5, 8], [5, 12], [1, 10]]) prLine(rbOff(c, dx - 5, dy), rbOff(c, dx - 1, dy + 0.4), R.skin.m); }
  prPart(); prPoly([{ x: x + 3, y: y - 26 }, { x: x + 12, y: y - 22 }, { x: x * 0.7 + 13, y: y - 10 }, { x: w + 11, y: y + 1 }, { x: w - 11, y: y + 1 }, { x: w - 11, y: y - 5 }, { x: x * 0.6 - 3, y: y - 11 }], R.robe, 0.6);
  prStrokes(R.robe, 2.2, { len: 10, wid: 1, seed: 7, clump: 0.2 }); prLine({ x: x + 2, y: y - 25 }, { x: x * 0.6 - 4, y: y - 11 }, R.robe.h); prLine({ x: x * 0.6 - 4, y: y - 11 }, { x: w - 11, y: y - 5 }, R.robe.h);
  // a thick rope belt, its ends hanging
  prPart(); prCap({ x: w - 11, y: y - 1 }, { x: w + 11, y: y - 1 }, 2, 2, R.rope); for (let i = -10; i < 11; i += 3) prLine({ x: w + i, y: y - 2.6 }, { x: w + i + 1.6, y: y + 0.6 }, R.rope.d, true);
  for (const d of [0, 3]) { prPart(); prChain(rbCurve({ x: w + 5 + d, y }, act ? 130 : 92 - d * 2, 5, 3, 0.5), [1.2, 1.1, 1.1, 1.2, 1.6], R.rope); }
  if (act) farArm();
  rbHead(G, COA.head, ch, p.tip, -2, 0);
  // the beads, each as big as a plum, round his neck and down his chest
  for (let i = 0; i < 11; i++) {
    const a = (200 - i * 22) * D2R, q = { x: x + 0.5 + Math.cos(a) * 9.6, y: y - 23 + Math.sin(a) * (act ? 10 : 12.5) };
    prPart(); prEll(q, 2.5, 2.5, R.bead); prDot(rbOff(q, -0.9, -1), R.bead.h);
  }
  coHalberd(G, p, R, act);
  if (!act) farHand(G, R);
  coArm(G.sR, G.elR, G.hand, R.skin); prPart(); prEll(G.sR, 5.2, 4.8, R.skin); prDot(rbOff(G.sR, -2, -2), R.skin.h);
  { const q = rbMix(G.elR, G.hand, 0.8); for (const d of [-2.6, 0, 2.6]) { prPart(); prEll(rbOff(q, d * 0.5, d), 1.5, 1.5, R.bead); } }
});

// ---------------------------------------------------------------- B · the Old Soldier
const COB = coC([
  '..gGWg................',
  '.gGWwWGg..............',
  '..gGWwwWGg............',
  '....gGnNNng...........',
  '....gGWWWWWGGg........',
  '..gGWwwwwwwwWWGg......',
  '.gGWwwWWwwwwwWWGg.....',
  '.gWwwWGWWwwWWG4433....',
  'gGWwWGGWwWGG4455443...',
  'gWwWG2GWG3345544r43...',
  'gWwG2gwwwwG455wwrwg...',
  'gWG232gGGGg4454GrGg...',
  'gWG2344bee4455b22b4...',
  '.gG23444444555445r4...',
  '.gWG234444344544443...',
  '..gWG2GWwwwG3GwwWg....',
  '..gGWwwwwwwwwwwwwWg...',
  '...gWwwWGWwwwWGWwWg...',
  '...gGWwwwWGWWGwwWg....',
  '....gGWwwwwwwwwWg.....',
  '.....gGWWwwwwWGg......'], { headUp: 41 });
// a plaited rope of hair down P: strands laid over each other from side to side, each with its own light, w wide at the top
function coBraid(P, w, R) {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
  const at = d => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); if (d <= l || i === P.length - 1) return { q: rbMix(P[i - 1], P[i], Math.min(1, d / l)), a: Math.atan2(P[i].y - P[i - 1].y, P[i].x - P[i - 1].x) }; d -= l; } };
  for (let d = 0, n = 0; d < tot - 2; n++) {
    const k = d / tot, hw = w * (1 - 0.5 * k), { q, a } = at(d), side = n % 2 ? 1 : -1, nx = -Math.sin(a) * side, ny = Math.cos(a) * side, ux = Math.cos(a), uy = Math.sin(a);
    const A = { x: q.x + nx * hw - ux * 1, y: q.y + ny * hw - uy * 1 }, B = { x: q.x - nx * hw * 0.35 + ux * (hw * 1.1), y: q.y - ny * hw * 0.35 + uy * (hw * 1.1) };
    prPart(); prNoRim(); prCap(A, B, hw * 0.62, hw * 0.5, R); L.push([A, B]); d += hw * 0.95;
  }
  for (const [A, B] of L) prDot(rbMix(A, B, 0.3), R.h);
  return at;
}
rbLook('coB', 'The Old Soldier', COB, CO_POSES(), CO_O, (p, R, G, ch) => {
  coRig(G); G.coFar = R.bronze; const act = p.drop > 4, x = G.lean, y = G.hipY, w = x * 0.3;
  coRack({ x: x - 7, y: y - 6 }, R, act ? 10 : 0, act);
  // a torn campaign cloak under it all
  prPart(); prPoly([{ x: x - 9, y: y - 20 }, { x: x - 3, y: y - 20 }, { x: -2, y }, { x: G.back.F.x - 1, y: -6 }, { x: G.back.F.x - 5 - (act ? 8 : 0), y: -11 }, { x: G.back.F.x - 8 - (act ? 10 : 0), y: -5 - (act ? 5 : 0) }, { x: -16 - (act ? 10 : 0), y: y + 8 }, { x: x - 13, y: y - 10 }], R.redP, 0.5);
  prStrokes(R.redP, 1.8, { len: 12, wid: 1, seed: 4, clump: 0.3 });
  const farArm = () => {
    coArm(G.sL, G.elL, G.handL, R.leg, R.bronze);
    prPart(); prCap(rbMix(G.elL, G.handL, 0.2), rbMix(G.elL, G.handL, 0.85), 4, 3.2, R.bronze);
    for (const k of [0.35, 0.55, 0.75]) { const q = rbMix(G.elL, G.handL, k); prDot(q, R.bronze.h); prDot(rbOff(q, 0, 1), R.bronze.d); }
    prPart(); prEll(rbOff(G.sL, 1, 0), 5.4, 4.6, R.greenP); prLine(rbOff(G.sL, -3, 2.6), rbOff(G.sL, 5, 2.6), R.greenP.h, true);
  };
  if (!act) farArm();
  for (const [L, P, kn] of [[G.back, R.blueP, R.iron], [G.front, R.iron, R.bronze]]) {
    prPart(); prCap(L.H, L.K, 5, 4.2, R.leg); prStrokes(R.leg, 1.5, { len: 8, wid: 1, seed: 3 });
    prPart(); prCap(L.K, L.F, 4, 3, P); prLine(rbOff(L.K, 2, 2), rbOff(L.F, 1.4, -3), P.h, true); prLine(rbOff(L.K, -2, 2), rbOff(L.F, -1.6, -3), P.d, true);
    prPart(); prEll(L.K, 4, 3.6, kn); prDot(rbOff(L.K, 0, -1.6), kn.h); prDot(rbOff(L.K, 1, -1.6), kn.h);
    prPart(); prCap(rbOff(L.F, -2.4, 0.6), rbOff(L.F, 5.6, 1.2), 2.6, 1.8, P); prDot(rbOff(L.F, 5, 0), P.h);
  }
  // hanging plates at the hips: one green scale, one plain leather, one lacquered red
  for (const [dx, W, l] of [[-9, R.greenP, 11], [5, R.hide, 10], [-2, R.redP, 12]]) {
    const a = { x: w + dx, y: y - 1 }, sl = act ? (dx < 0 ? -4 : 4) : 0;
    prPart(); prPoly([a, rbOff(a, 8, 0), rbOff(a, 8.6 + sl, l), rbOff(a, -0.6 + sl, l)], W, 0.5);
    for (let k = 2; k < l; k += 3) { const q = rbOff(a, sl * k / l, k); prLine(q, rbOff(q, 8, 0), W.d, true); for (let j = 1; j < 8; j += 3) prDot(rbOff(q, j, -1), W.h); }
  }
  // the breastplate: a blue-steel half riveted to a bronze half, mail showing at the waist
  prPart(); prPoly(coTorso(G, 1.02), R.iron, 0.9);
  for (let j = -8; j < 0; j += 2) for (let i = -9; i < 10; i += 2) { const q = { x: x * 0.4 + i + (j % 4 ? 1 : 0), y: y + j }; prDot(q, R.iron.l); prDot(rbOff(q, 1, 0), R.iron.d); }
  prPart(); prPoly([{ x: x - 12, y: y - 21 }, { x: x - 4, y: y - 25 }, { x: x + 2, y: y - 24 }, { x: x * 0.6 + 2, y: y - 8 }, { x: x * 0.6 - 6, y: y - 7 }, { x: x * 0.7 - 12, y: y - 12 }], R.blueP, 0.95);
  prLine({ x: x - 9, y: y - 19 }, { x: x * 0.6 - 4, y: y - 10 }, R.blueP.d, true); prLine({ x: x - 8, y: y - 19 }, { x: x * 0.6 - 3, y: y - 10 }, R.blueP.h, true);          // (an old cut across it)
  prPart(); prPoly([{ x: x + 2, y: y - 24 }, { x: x + 7, y: y - 25 }, { x: x + 12, y: y - 20 }, { x: x * 0.7 + 12, y: y - 11 }, { x: x * 0.6 + 2, y: y - 8 }], R.bronze, 0.8);
  for (let k = -22; k < -9; k += 3) { prDot({ x: x * 0.8 + 2, y: y + k }, R.steel.h); prDot({ x: x * 0.8 + 2, y: y + k + 1 }, R.iron.d); }
  prPart(); prCap({ x: w - 11, y: y - 1 }, { x: w + 11, y: y - 1 }, 2, 2, R.hide); prPart(); prEll({ x: w + 4, y: y - 1 }, 2.6, 2.6, R.bronze); prDot({ x: w + 3.4, y: y - 2 }, R.bronze.h);
  if (act) farArm();
  rbHead(G, COB.head, ch, p.tip, -2, 0);
  // the braid: one thick plait of grey, held in two bronze rings, its end loose
  { const P = rbCurve(rbOnHead(G, p.tip, 10.5, 19.5), act ? 124 : 92, 8, 3.1, 0.4, act ? 10 : 3, 1), at = coBraid(P, 3.2, R.grey);
    for (const d of [6, 18]) { const { q, a } = at(d), n = { x: -Math.sin(a), y: Math.cos(a) }, w = d < 9 ? 2.5 : 2; prPart(); prCap({ x: q.x - n.x * w, y: q.y - n.y * w }, { x: q.x + n.x * w, y: q.y + n.y * w }, 1.2, 1.2, R.bronze); prDot(rbOff(q, -0.6, -0.4), R.bronze.h); }
    const e = P[7]; for (const dx of [-1, 0.4, 1.6]) { prPart(); prNoRim(); prCap(e, rbOff(e, dx, 3.6), 1, 0.5, R.grey); } }
  coHalberd(G, p, R, act);
  if (!act) farHand(G, R);
  // the near arm: a red vambrace, and a great plain iron pauldron with a dent in it
  coArm(G.sR, G.elR, G.hand, R.leg, R.hide);
  prPart(); prCap(rbMix(G.elR, G.hand, 0.15), rbMix(G.elR, G.hand, 0.8), 4, 3.2, R.redP);
  for (const k of [0.3, 0.5, 0.7]) { const q = rbMix(G.elR, G.hand, k); prLine(rbOff(q, -3, 0), rbOff(q, 3, 0), R.redP.d, true); prDot(rbOff(q, -1, -1), R.redP.h); }
  { const s = rbOff(G.sR, -1.5, 1);
    for (const [dy, rx, ry] of [[6.4, 5, 3.2], [3.4, 5.8, 3.8], [-0.2, 6.2, 4.6]]) { prPart(); prEll(rbOff(s, 0, dy), rx, ry, R.iron); prLine(rbOff(s, -rx + 1, dy + ry - 1.6), rbOff(s, rx - 1, dy + ry - 1.6), R.iron.h, true); }
    for (const [dx, dy] of [[1, -3], [2, -3], [2, -2]]) prDot(rbOff(s, dx, dy), R.iron.d); prDot(rbOff(s, 3, -2), R.steel.h); for (const dx of [-4, 0, 4]) for (const dy of [3, 6.4]) prDot(rbOff(s, dx, dy + 1), R.bronze.h); }
});

// ---------------------------------------------------------------- C · the Mountain
const COC = coC([
  '......................',
  '......................',
  '......hHHHHHHh........',
  '....hHHJJJKJJHHh......',
  '...hHJJKKJJKKJJHh.....',
  '..hHJKKJHHJJKKJJHh....',
  '.hHJJKJHH233HJKJHHh...',
  '.hHJKJH23344443HJHh...',
  'hHJJJH234hhh444hhh3...',
  'hHJKJH2344444444444...',
  '.hJJH2334ee44444ee4...',
  '.hHJH23344444444443...',
  'hHJJH2334444333444432.',
  'hHJKJHH34444432234443.',
  '.hJJHHHJHJJHHJJHJHH...',
  '.hHJJKJJKKJJKKJJKJh...',
  '..hHJJKKJJKKJJKJJHh...',
  '..hHHJJKKJJKKJJJHh....',
  '...hHHJJJKKJJJHHh.....',
  '....hhHHJJJJHHhh......'], { pal: Object.assign({}, CO_PAL, { 2: '#5a3020', 3: '#8a5236', 4: '#b87a52' }) });
rbLook('coC', 'The Mountain', COC, CO_POSES(), Object.assign({}, CO_O, { tall: 92 }), (p, R, G, ch) => {
  coRig(G); const act = p.drop > 4, x = G.lean, y = G.hipY, w = x * 0.3;
  coRack({ x: x - 8, y: y - 6 }, R, act ? 10 : 0, act);
  const ropes = (e, h, k0, k1, n, r) => {
    const a = Math.atan2(h.y - e.y, h.x - e.x) + Math.PI / 2 + 0.25, ox = Math.cos(a) * r, oy = Math.sin(a) * r;
    for (let i = 0; i < n; i++) { const q = rbMix(e, h, lerp(k0, k1, i / (n - 1))); prPart(); prNoRim(); prCap(rbOff(q, -ox, -oy), rbOff(q, ox, oy), 0.9, 0.9, R.rope); prDot(rbOff(q, 0, -0.4), R.rope.h); }
  };
  const farArm = () => { coArm(G.sL, G.elL, G.handL, R.skinF); ropes(G.elL, G.handL, 0.1, 0.85, 6, 3.6); };
  if (!act) farArm();
  for (const L of [G.back, G.front]) {
    prPart(); prCap(L.H, L.K, 5.4, 4.6, R.leg); prStrokes(R.leg, 1.5, { len: 9, wid: 1, seed: 5 });
    prPart(); prCap(L.K, L.F, 4.6, 3.6, R.bearF); prStrokes(R.bearF, 1.55, { len: 5, wid: 2, seed: 9 }); ropes(L.K, L.F, 0.2, 0.75, 4, 4);
    prPart(); prCap(rbOff(L.F, -3, 0.8), rbOff(L.F, 6, 1.2), 2.8, 2.2, R.hide);
  }
  // hide skirts, ragged
  { const s = act ? 5 : 0;
    prPart(); prPoly([{ x: w - 11, y: y - 2 }, { x: w + 11, y: y - 2 }, { x: w + 13 + s, y: y + 9 }, { x: w + 9 + s, y: y + 12 }, { x: w + 6, y: y + 9 }, { x: w + 2, y: y + 14 }, { x: w - 3, y: y + 10 }, { x: w - 8 - s, y: y + 15 }, { x: w - 14 - s, y: y + 10 }], R.hide, 0.6);
    prStrokes(R.hide, 1.6, { len: 8, wid: 1, seed: 12 }); }
  // his bare chest, an old scar across it
  prPart(); prPoly(coTorso(G, 1.08), R.skin, 0.95);
  { const c = { x: x - 4, y: y - 16 };
    for (const [dx, rx] of [[0, 6.4], [10.5, 5.4]]) { prPart(); prEll(rbOff(c, dx, 0), rx, 4.6, R.skin); prLine(rbOff(c, dx - rx + 1.6, 4), rbOff(c, dx + rx - 1.6, 4), R.skin.d, true); }
    for (const dy of [7, 10.6]) prLine(rbOff(c, 0, dy), rbOff(c, 9, dy), R.skin.m);
    prLine(rbOff(c, 5, 5), rbOff(c, 4.6, 14), R.skin.d); prLine(rbOff(c, 1, -2), rbOff(c, 10, 5), R.skin.h); }
  prPart(); prCap({ x: w - 11.6, y: y - 1.4 }, { x: w + 11.6, y: y - 1.4 }, 2.4, 2.4, R.rope); for (let i = -11; i < 12; i += 3) prLine({ x: w + i, y: y - 3.4 }, { x: w + i + 2, y: y + 0.6 }, R.rope.d, true);
  prPart(); prEll({ x: w + 5, y: y - 1 }, 3.4, 3, R.rope); prDot({ x: w + 4, y: y - 2.4 }, R.rope.h);
  // the bear: its hide over both shoulders and down his back, its paws crossed on his chest
  { const P = [[-17, -14], [-16, -24], [-8, -30], [8, -30], [15, -24], [16, -15], [12, -18], [9, -14], [6, -20], [1, -17], [-4, -20], [-8, -13], [-12, -17]].map(([a, b]) => ({ x: x + a, y: y + b }));
    prPart(); prPoly(P, R.bear, 0.8); prStrokes(R.bear, px => 1.57 + (px - x) * 0.05, { len: 6, wid: 2, seed: 15, clump: 0.3 });
    for (const a of [-6, 9]) {
      const s = a < 0 ? 1 : -1, q = { x: x + a * 0.8 + 5 * s, y: y - 17 };
      prPart(); prCap({ x: x + a, y: y - 21 }, q, 2.8, 2.6, R.bear); prStrokes(R.bear, 1, { len: 4, wid: 1, seed: 2 });
      for (const d of [-1.8, 0, 1.8]) { prPart(); prNoRim(); prCap(rbOff(q, d, 1.8), rbOff(q, d + s, 4.6), 0.7, 0.5, R.bone); }
    } }
  if (act) farArm();
  rbHead(G, COC.head, ch, p.tip, -2, 1);
  // the mask, pushed up over his brow: carved wood, a heavy brow, round eyes, a row of teeth, two short horns
  { const o = (a, b) => rbOnHead(G, p.tip, a, b);
    for (const [a, b, c] of [[2, -2, -1], [15.5, -3, 17.5]]) { prPart(); prChain([o(a, b + 2), o((a + c) / 2, b - 2), o(c, b - 5)], [1.7, 1.4, 0.6], R.bone); }
    prPart(); prPoly([o(0.6, 1), o(4, -4), o(12, -5), o(17.6, -1.6), o(17.8, 4), o(14, 7.4), o(5, 7.6), o(1, 5)], R.mask, 0.8);
    prLine(o(2, 1.6), o(8, 0.6), R.mask.d, true); prLine(o(10, 0.4), o(16, 0.2), R.mask.d, true); prLine(o(2, 0.6), o(8, -0.4), R.mask.h, true); prLine(o(10, -0.6), o(16, -0.8), R.mask.h, true);
    for (const a of [5.4, 13]) { prPart(); prEll(o(a, 2.4), 1.7, 1.4, R.bone); prDot(o(a + 0.2, 2.4), R.hair.d); }
    prPart(); prCap(o(5, 5.8), o(14, 5.4), 1.1, 1.1, R.hair); for (let i = 5; i < 15; i += 2) prDot(o(i, 5.6), R.bone.h);
    prPart(); prEll(o(9.4, 3.2), 1.3, 1.5, R.mask); }
  coHalberd(G, p, R, act);
  if (!act) farHand(G, R);
  coArm(G.sR, G.elR, G.hand, R.skin); ropes(G.elR, G.hand, 0.05, 0.85, 7, 3.8);
  { const s = rbOff(G.sR, -1, -1);
    prPart(); prPoly([[-7, 2], [-5, -5], [3, -6], [7, -1], [6, 6], [3, 4], [0.6, 8], [-2, 4.6], [-5, 8], [-6, 5]].map(([a, b]) => rbOff(s, a, b)), R.bear, 0.9); prStrokes(R.bear, 1.6, { len: 6, wid: 2, seed: 18, clump: 0.3 }); }
});
