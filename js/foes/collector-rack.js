'use strict';
// THE COLLECTOR's rack and his nine weapons (plan 44, 4.2; step 15). His body and life: js/foes/collector.js.
// First drawn in tools/collector-concept.js; look B, "the Old Soldier", picked by the user 2026-12-12 ("3. needs a bit of
// polishing but B"). The other two looks are kept there.
//
// The rack is a frame of dark timber on his back with the weapons fanned out from its foot, butts down, like a tail. Each
// weapon hangs loose: it is a chain of one link in the cloth simulation (CQ_SLOT's angle is where it rests), so the whole fan
// swings and rattles with everything he does. Each has a long tassel in its own colour, simulated too.
// Where a weapon is gone from, its steel hook shows, empty.
//
// A weapon is drawn along a line at(k, w): k pixels along it, w to its side. On the rack k runs from the middle of the fan; in
// his hands from where he holds it (p.gp pixels from its butt). Both give the same picture, so putting one away is only a
// matter of bringing the line in his hands onto the line of its slot (p.sl, collector.js).

const CQ_R = {
  wood: ['#1a0f0a', '#3a2416', '#5e3e26', '#8c6440'], shaft: ['#140a08', '#2e1a14', '#4a2c20', '#744a34'],
  iron: ['#0c0e12', '#22262e', '#424a56', '#8490a0'], steel: ['#262c36', '#5c6674', '#9aa6b6', '#eaf2fa'],
  pale: ['#5a4428', '#8e7046', '#c09c68', '#ecd09c'], rope: ['#2e2416', '#5c4a2e', '#8e7850', '#c4ae80'],
  hide: ['#1a100c', '#38241a', '#583a2a', '#80583e'], skin: ['#3e2018', '#7a4630', '#ac6c48', '#d89c70'], skinF: ['#2a1510', '#55301f', '#7c4c32', '#a06c4a'],
  grey: ['#3e3e44', '#6e6e76', '#a2a2aa', '#dcdce0'],
  bronze: ['#2a1608', '#643e1a', '#a06c30', '#e4b468'], blueP: ['#0c1220', '#1e2c48', '#344a72', '#6484b0'], greenP: ['#0c1410', '#1e3226', '#345240', '#5e8468'], redP: ['#1a0808', '#44161a', '#6e282a', '#a4504a'],
  leg: ['#0e0b0c', '#201a1a', '#362c2a', '#544642'],
  red: ['#5c0a10', '#b01c24', '#e84034', '#ff9070'], blue: ['#0e2258', '#2048a4', '#3c7ce0', '#94c4ff'], yellow: ['#6a4a08', '#b88a18', '#f0c83c', '#fff0a0'],
  green: ['#0c3c20', '#1c7a3c', '#3cb45c', '#a0eca8'], orange: ['#6a2a06', '#b85410', '#f08428', '#ffc080'], white: ['#70707e', '#a8a8b8', '#d8d8e4', '#ffffff'],
  violet: ['#2e2638', '#54485e', '#84748e', '#b8a8c0'], teal: ['#083a3c', '#14706e', '#2caca0', '#8cecdc'],
};
// the nine, by number (u.wpn, p.w): what it is, where on the rack it rests (degrees, how far out its head is, how far its butt
// sticks out below the middle of the fan), and its tassel
const CQ_HALBERD = 1, CQ_HAMMER = 2, CQ_SPEAR = 3, CQ_WOOD = 4;
const CQ_SLOT = {
  1: { kind: 'halberd', a: -75, L: 50, b: -18, C: 'red' },
  2: { kind: 'hammer', a: -178, L: 44, b: 0, C: 'blue' },
  3: { kind: 'spear', a: -194, L: 47, b: 0, C: 'yellow' },          // (and the tower shield, strapped over the middle)
  4: { kind: 'wood', a: -135, L: 54, b: 22, C: null },
  5: { kind: 'hooks', a: -123, L: 54, b: 8, C: 'green' },
  6: { kind: 'fork', a: -110, L: 56, b: 0, C: 'orange' },
  7: { kind: 'staff', a: -147, L: 56, b: 8, C: 'white' },
  8: { kind: 'axe', a: -97, L: 49, b: 0, C: 'violet' },
  9: { kind: 'whip', a: -162, L: 50, b: 0, C: 'teal' },
};
const CQ_ORDER = [1, 8, 6, 5, 4, 7, 9, 2, 3], CQ_ALL = CQ_ORDER.reduce((m, i) => m | 1 << i, 0);          // (back to front)
const CQ_BOARD = 22;          // (the curved board that holds them apart: this far out)
const cqLen = id => CQ_SLOT[id].L - CQ_SLOT[id].b;          // (a weapon, butt to the root of its head)

const cqMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), cqOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });

// ---------------------------------------------------------------- the weapons
// what sits at the end of each shaft (L: where its head starts)
const CQ_HEAD = {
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
  },
  // the peg the meteor hammer hangs on, its rope wound round it, and the weight on the end
  hammer(at, L, R) {
    cqWeight(at(L), R);
    for (const k of [10, 12.5, 15]) { prPart(); prCap(at(L - k, -3.4), at(L - k - 1, 3.4), 1, 1, R.rope); }
  },
  // a pair of blades with hooked ends, hung together
  hooks(at, L, R) {
    for (const s of [1, -1]) {
      prPart(); prChain([at(L - 22, s * 1.4), at(L - 4, s * 2.2), at(L + 1, s * 3.6), at(L + 1, s * 6.4), at(L - 3, s * 7)], [1.1, 1.2, 1.2, 1, 0.5], R.steel, 0.6); prLine(at(L - 20, s * 2.2), at(L - 4, s * 3), R.steel.h, true);
      prPart(); prCap(at(L - 22, s), at(L - 22, s * 5), 0.9, 0.6, R.bronze);
    }
  },
  fork(at, L, R) {
    prPart(); prChain([at(L + 11, 5), at(L + 2, 5), at(L - 1, 2.6), at(L - 1, -2.6), at(L + 2, -5), at(L + 11, -5)], [0.5, 1.2, 1.4, 1.4, 1.2, 0.5], R.steel); prLine(at(L + 2, -5.6), at(L + 10, -5.4), R.steel.h, true);
    prPart(); prCap(at(L - 5), at(L), 1.6, 1.8, R.iron);
  },
  staff(at, L, R) {
    prPart(); prCap(at(L - 48), at(L + 6), 1.5, 1.5, R.iron); prLine(at(L - 46, -0.9), at(L + 4, -0.9), R.iron.h, true);
    for (const k of [-48, -26, -14, 4]) { prPart(); prCap(at(L + k, -1.6), at(L + k, 1.6), 1.1, 1.1, R.bronze); }
  },
  axe(at, L, R) {
    prPart(); prPoly([at(L - 5, -1), at(L - 9, -9), at(L - 1, -11), at(L + 7, -8), at(L + 3, -1)], R.steel, 0.5); prLine(at(L - 9, -9), at(L - 1, -11), R.steel.h, true); prLine(at(L - 1, -11), at(L + 7, -8), R.steel.h, true);
    prPart(); prPoly([at(L - 3, 1), at(L - 1, 6), at(L + 1, 1)], R.iron, 0.4); prPart(); prCap(at(L - 6), at(L + 4), 1.8, 1.8, R.iron);
  },
  whip(at, L, R) {
    const P = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * 300 * D2R; P.push(at(L - 4 + Math.cos(a) * 6.4, Math.sin(a) * 5)); }
    for (let i = 0; i < 9; i++) { prPart(); prCap(cqMix(P[i], P[i + 1], 0.15), cqMix(P[i], P[i + 1], 0.8), 1.2, 1, i % 2 ? R.iron : R.steel); }
  },
  spear(at, L, R) { prPart(); prPoly([at(L, -2.2), at(L + 4, -2.8), at(L + 13, 0), at(L + 4, 2.8), at(L, 2.2)], R.steel, 0.5); prLine(at(L + 1, 0), at(L + 11, 0), R.steel.h, true); prPart(); prCap(at(L - 4), at(L), 1.5, 1.7, R.iron); },
  // the practice sword: plain pale wood, worn smooth, its grip wrapped in old rope. No tassel
  wood(at, L, R) {
    prPart(); prChain([at(L - 24), at(L - 8, 0.4), at(L + 4, 1.8)], [1.9, 1.8, 1.1], R.pale); prLine(at(L - 22, -1), at(L + 1, 0), R.pale.h, true);
    prPart(); prCap(at(L - 25, -2.4), at(L - 25, 2.4), 1, 1, R.wood); prPart(); prCap(at(L - 32), at(L - 26), 1.3, 1.3, R.rope); for (const k of [-31, -29, -27]) prDot(at(L + k), R.rope.d);
  },
};
const CQ_SHAFT = { halberd: 1, hammer: 1, fork: 1, axe: 1, whip: 1, spear: 1 };
// the iron weight: a ball with studs
function cqWeight(c, R, r = 5, turn = 0) {
  const z = r / 5, cs = Math.cos(turn), sn = Math.sin(turn);
  prPart(); prEll(c, r, r, R.iron);
  for (const [k, w] of [[-5, 0], [5, 0], [0, 5], [0, -5], [3.6, 3.6], [-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6]]) { const x = (k * cs - w * sn) * z, y = (k * sn + w * cs) * z; prPart(); prCap(cqOff(c, x * 0.8, y * 0.8), cqOff(c, x * 1.25, y * 1.25), z, 0.5 * z, R.iron); }
  prDot(cqOff(c, -1.6 * z, -2 * z), R.steel.h); prDot(cqOff(c, -0.6 * z, -2.4 * z), R.steel.l); if (r > 6) { prDot(cqOff(c, -2.6 * z, -1.2 * z), R.steel.l); prDot(cqOff(c, 2.2 * z, 2.4 * z), R.steel.m); }
}
// one whole weapon along at(k, w); side -1 turns its head over (in between, it is edge on)
function cqWeapon(id, at0, R, side = 1) {
  const S = CQ_SLOT[id], at = (k, w = 0) => at0(k, w * side), L = S.L;
  if (CQ_SHAFT[S.kind]) { const n = at0.bend ? 14 : 1, P = Array.from({ length: n + 1 }, (_, i) => at(lerp(S.b, L, i / n))); prPart(); if (n > 1) prChain(P, P.map(() => 1.25), R.shaft); else prCap(P[0], P[1], 1.25, 1.25, R.shaft); for (let i = 0; i < n; i++) prLine(at0(lerp(S.b + 2, L - 4, i / n), -0.8), at0(lerp(S.b + 2, L - 4, (i + 1) / n), -0.8), R.shaft.h, true);          // (bend: bowed under his weight)
    if (S.kind === 'halberd' || S.kind === 'axe' || S.kind === 'fork') { prPart(); prCap(at(S.b), at(S.b + 3), 1.6, 1.5, R.bronze); } }
  CQ_HEAD[S.kind](at, L, R);
}
// where its tassel is tied on
const CQ_TIE = { halberd: -8, hammer: -17, hooks: -24, fork: -6, staff: -8, axe: -8, whip: -11, spear: -6 };
const cqTie = (id, at) => at(CQ_SLOT[id].L + (CQ_TIE[CQ_SLOT[id].kind] || 0));
// a tassel: a knot, and a tail of silk threads down the chain P (moved so it starts at a)
function cqTassel(a, P, C, ph = 1) {
  const dx = a.x - P[0].x, dy = a.y - P[0].y, Q = P.map(q => cqOff(q, dx, dy));
  prPart(); prRibbon(Q, 0.9, 2, C, { phase: ph });
  for (let i = 0; i < Q.length - 1; i++) prLine(Q[i], Q[i + 1], i % 2 ? C.h : C.l, true);
  prPart(); prEll(a, 1.5, 1.4, C); prDot(cqOff(a, -0.4, -0.6), C.h);
}

// ---------------------------------------------------------------- the tower shield
// A curved, bronze-edged door with a beaten sun on it. c: the foot of its middle line; ang: the way it stands (-90 upright);
// turn: how much of its face is to us (1 all of it, 0.2 nearly edge on, below 0 its back, with the straps)
function cqShield(c, ang, turn, R) {
  const s0 = castAt(c, ang), t = Math.abs(turn) < 0.22 ? 0.22 : Math.abs(turn), s = (k, w) => s0(k, w * t), U = [[0, -9.5], [23, -10], [31, -6], [34, 0], [31, 6], [23, 10], [0, 9.5], [-3.5, 0]], K = 0.84;
  prPart(); prPoly(U.map(([k, w]) => s(k, w)), R.bronze, 0.5);
  prPart(); prPoly(U.map(([k, w]) => s(15 + (k - 15) * K, w * K)), turn < 0 ? R.wood : R.redP, 0.85);
  if (turn < 0) { prStrokes(R.wood, ang * D2R, { len: 14, wid: 1, seed: 5, clump: 0.25 }); for (const k of [8, 21]) { prPart(); prCap(s(k, -7), s(k, 7), 1.2, 1.2, R.hide); } return; }
  const m = s(16, 0);
  for (let i = 0; i < 16; i++) { const a = i * 22.5 * D2R, r0 = 3, r1 = i % 2 ? 5.4 : 8, q = r => s(16 + Math.cos(a) * r, Math.sin(a) * r); prLine(q(r0), q(r1), i % 2 ? R.bronze.l : R.bronze.h, true); }
  prPart(); prEll(m, Math.max(1.2, 3 * t), 3, R.bronze); prDot(cqOff(m, -1, -1), R.bronze.h); prDot(cqOff(m, 0, -1), R.bronze.h);
  for (const [k, w] of [[1, -8.5], [11, -9], [22, -9], [1, 8.5], [11, 9], [22, 9], [32, 0]]) prDot(s(k, w), R.bronze.h);
  prLine(s(8, -5), s(13, -3), R.redP.d, true); prLine(s(8, -4), s(13, -2), R.redP.h, true);          // (an old dent)
}

// ---------------------------------------------------------------- the rack
// c: the middle of the fan; rt: the way the whole of it is tipped; has(id): is it on the rack; ang(id): its angle now (it
// swings); legs: how far its two feet are out (0 on his back, 1 stood on the ground); T(id): its tassel's chain
const CQ_YAW = { k: 1, x: 0 }, cqTurned = at => (CQ_YAW.k > 0.99 ? at : (k, s = 0) => { const q = at(k, s); return { x: CQ_YAW.x + (q.x - CQ_YAW.x) * CQ_YAW.k, y: q.y }; });          // (seen half way through a turn: closed up toward the middle of him)
const cqSlotAt = (c, id, rt, off = 0) => cqTurned(castAt(c, CQ_SLOT[id].a + rt + off));
function cqRack(c, R, rt, has, ang, T, legs) {
  const at = id => cqTurned(castAt(c, ang(id)));
  // its feet, and the post up the middle
  { const s = cqTurned(castAt(c, 90 + rt)); for (const w of [-8, 8]) { prPart(); prCap(s(-4, w * 0.3), s(lerp(11, 27, legs), w * lerp(0.6, 1, legs)), 1.6, 1.4, R.wood); } prPart(); prCap(s(lerp(7, 16, legs), -4), s(lerp(7, 16, legs), 4), 1.1, 1.1, R.wood); }
  for (const id of CQ_ORDER) if (has(id) && id !== 2) cqWeapon(id, at(id), R, id === 1 ? -1 : 1);
  // the hammer's peg is part of the rack: it stays when the rope and the weight are gone
  { const q = at(2); prPart(); prCap(q(0), q(30), 1.2, 1.2, R.shaft); prLine(q(4, -0.8), q(28, -0.8), R.shaft.h, true); if (has(2)) CQ_HEAD.hammer(q, CQ_SLOT[2].L, R); else { prPart(); prCap(q(30, -2), q(30, 2), 1, 1, R.wood); } }
  for (const id of CQ_ORDER) if (has(id) && CQ_SLOT[id].C) cqTassel(cqTie(id, at(id)), T(id), R[CQ_SLOT[id].C], id);
  // the curved board across them, and the rope each is lashed on with
  { const P = []; for (let i = 0; i <= 10; i++) P.push(cqTurned(castAt(c, -62 - 138 * i / 10 + rt))(CQ_BOARD)); prPart(); prChain(P, P.map(() => 1.7), R.wood); for (let i = 0; i < 10; i++) prDot(cqMix(P[i], P[i + 1], 0.5), R.wood.h); }
  for (const id of CQ_ORDER) {
    const q = cqTurned(castAt(c, has(id) ? ang(id) : CQ_SLOT[id].a + rt)); prPart(); prNoRim();
    if (has(id)) prCap(q(CQ_BOARD - 2, -2.4), q(CQ_BOARD - 2, 2.4), 0.8, 0.8, R.rope);
    else if (id !== 2) prChain([q(CQ_BOARD + 1), q(CQ_BOARD + 5), q(CQ_BOARD + 6.5, 2.4), q(CQ_BOARD + 4.6, 4)], [0.9, 0.9, 0.8, 0.6], R.steel);          // (its hook, empty)
  }
}
// the shield's place on the rack: the foot of its middle line, and its angle
const cqShieldRack = (c, rt) => ({ c: { x: c.x - 13, y: c.y + 8 }, ang: -100 + rt });
