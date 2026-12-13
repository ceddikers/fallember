'use strict';
// First looks for the three new common enemies of area 1, act 3 (docs/plan/46-twelve-common-enemies.md, section 4). Not
// loaded by the game: tools/hollowdeep.html. Built on tools/roadboss-kit.js, like Mistpine's (tools/mistpine-concept.js).
//  llA · THE LAMPLIGHTER: a long narrow black coat, white gloves, and a lamp-pole far taller than he is.
//  krA · THE KEG RUNNER: short and very wide, six powder kegs on his back, a flat coal shovel.
//  swA · THE SWARM: a few hundred bats flying as one body that takes shapes.
// k is at rest, k + 's' is in the middle of a move.

const hdLine = (P, c, only) => { for (let i = 0; i < P.length - 1; i++) prLine(P[i], P[i + 1], c, only); };

// ================================================================ THE LAMPLIGHTER
const LL = { hip: 27, sh: 13, thigh: 12.5, shin: 13, headUp: 30.5, pal: {
  1: '#07070b', 2: '#14151d', 3: '#252733', 4: '#3c4050', 5: '#5c6274', a: '#5c4a52', s: '#9c8580', S: '#cdb8ac', T: '#eee0d2', e: '#120c12', k: '#7a4c4c', h: '#4c4c58', H: '#8c8c98', W: '#c8c8d0',
  c: '#08090e', C: '#14161f', d: '#232734', D: '#3b4152', B: '#a8772c', b: '#5e3c14' },
ramps: {
  coat: ['#06070b', '#12141c', '#222632', '#434a5c'], coatF: ['#040508', '#0c0d13', '#171a23', '#2c313e'], boot: ['#050507', '#101117', '#22242e', '#6a7084'], glove: ['#6c6c7c', '#b4b4c0', '#e2e2e8', '#ffffff'],
  iron: ['#0c0d12', '#23262f', '#434857', '#8c94a6'], brass: ['#3a220a', '#84581c', '#c8943a', '#ffe49a'], wax: ['#8a7a5c', '#c8b890', '#eee2c0', '#fffbe8'], wool: ['#0a0a0e', '#1a1a22', '#2c2d38', '#4a4c5a'],
} };
LL.head = rbPad([
  '.....111111.....',
  '...1133444311...',
  '..133345554431..',
  '.13334444444431.',
  '.123333333333321',
  '..1222222222221.',
  '...hHssssssss...',
  '...WHsSeeSSSe...',
  '...HhsSSSSTSS...',
  '...hHsSSSSTTSS..',
  '...hasSSSSSSs...',
  '....asSSSkks....',
  '..cdcasSSSSa....',
  '..cDdcaSSSac....',
  '..cDddcassdDc...',
  '..cDddDccdDDc...',
  '..cCddDDdDDdc...',
  '...cCdddDddc....']);
// one small gold flame: a single clean body, its tip drawn up; s its height
function llFlame(p, s, R, lean = 0) {
  const [O, G, Y, W] = ['#c8600c', '#f8a41c', '#ffdc5c', '#fffbe0'].map(PK); prPart(); prNoRim();
  for (let y = -Math.ceil(s); y <= 2; y++) for (let x = -5; x <= 5; x++) {
    const k = (2 - y) / (s + 2), cx = lean * k * k, w = s * 0.34 * Math.pow(Math.max(0, 1 - k), 0.62) * Math.min(1, 0.45 + k * 2.6), d = Math.abs(x - cx); if (d > w + 0.35) continue;
    rbSpeck(rbOff(p, x, y), k < 0.5 && d < w * 0.4 ? W : d < w * 0.72 && k < 0.74 ? Y : k > 0.86 || d > w * 0.95 ? O : G, 0, true);
  }
}
const llCup = (p, R, lit) => { prPart(); prPoly([rbOff(p, -2.6, -1.6), rbOff(p, 2.6, -1.6), rbOff(p, 1.5, 2), rbOff(p, -1.5, 2)], R.brass, 0.6); prLine(rbOff(p, -2.4, -1.5), rbOff(p, 2, -1.5), R.brass.h, true); if (lit) llFlame(rbOff(p, 0, -3), 7.5, R); };
// the bell: a brass snuffer hung mouth down, big enough for a head
function llBell(p, R, s = 1) {
  const o = (x, y) => rbOff(p, x * s, y * s);
  prPart(); prCap(o(0, -3), o(0, 1), 1, 1, R.iron);
  prPart(); prPoly([o(-1.6, 0), o(1.6, 0), o(3.6, 2.4), o(4.6, 7), o(6.8, 10.6), o(-6.8, 10.6), o(-4.6, 7), o(-3.6, 2.4)], R.brass, 0.95);
  prLine(o(-2.4, 2.4), o(-3.6, 7.4), R.brass.h, true); prLine(o(-1.4, 2.4), o(-2.4, 7.4), R.brass.h, true); prLine(o(3.4, 4), o(4.4, 8), R.brass.d, true);
  prPart(); prCap(o(-6.4, 10.6), o(6.4, 10.6), 1.1, 1.1, R.brass); prLine(o(-6, 10), o(1, 10), R.brass.h, true); prLine(o(-5, 11.6), o(5, 11.6), R.brass.d, true);
}
// the pole from its foot along ang, l long: iron, brass rings, three cups, and at the tip a curled bracket with the taper
// on one side and the bell on the other. up: which side the taper is on
function llPole(foot, ang, l, R, n, side = 1) {
  const u = castAt(foot, ang), top = u(l);
  prPart(); prCap(u(0), top, 1.15, 0.95, R.iron); prLine(u(2, -0.8), u(l - 2, -0.6), R.iron.h, true);
  prPart(); prCap(u(-1), u(4), 1.6, 1.5, R.brass);
  for (const k of [0.34, 0.5, 0.78]) { prPart(); prCap(u(l * k - 1), u(l * k + 1), 1.7, 1.7, R.brass); prDot(u(l * k, -1), R.brass.h); }
  // the bracket: two curls of iron
  const b = (d, k) => ({ x: top.x + d, y: top.y + k });
  const A = [b(0, 3), b(-side * 5, 0), b(-side * 9, 1), b(-side * 10, 4)], B = [b(0, 3), b(side * 6, -2), b(side * 11, -1.4), b(side * 13, 2)];
  for (const P of [A, B]) { prPart(); prChain(P, [1.2, 1.1, 1, 0.9], R.iron); hdLine(P.map(q => rbOff(q, 0, -0.8)), R.iron.h, true); }
  prPart(); prEll(b(0, -1), 1.9, 2.3, R.brass); prDot(b(-0.6, -2), R.brass.h);
  llBell(b(side * 13, 5), R);
  const t = b(-side * 10, 2); prPart(); prCap(rbOff(t, 0, 3.5), rbOff(t, 0, 2.5), 2.6, 2.8, R.brass); prLine(rbOff(t, -2.2, 1.6), rbOff(t, 1.6, 1.6), R.brass.h, true); prPart(); prCap(rbOff(t, 0, -5), rbOff(t, 0, 0.6), 1.25, 1.35, R.wax); llFlame(rbOff(t, 0, -8), 11, R);
  return { u, top, bell: b(side * 13, 5), taper: rbOff(t, 0, -10) };
}
function llArm(s, e, h, W, R) {
  prPart(); prCap(s, e, 2.3, 1.9, W); prPart(); prCap(e, h, 1.9, 1.6, W); prLine(rbOff(s, -1, 0), rbOff(e, -1, 0), W.h, true);
  prPart(); prCap(rbMix(e, h, 0.8), rbMix(e, h, 0.95), 1.9, 2, R.glove); prPart(); prEll(h, 2, 1.8, R.glove); prDot(rbOff(h, 1, 0.4), R.glove.d);
}
rbLook('llA', 'The Lamplighter', LL, {
  idle: { ff: 4, fb: -2, lean: 0, rEx: 4, rEy: -30, rHx: 14, rHy: -34, lEx: -7, lEy: -31, lHx: -8, lHy: -23 },
  act: { ff: 12, fb: -8, drop: 2, lean: 6, tip: 8, rEx: 3, rEy: -34, rHx: 9, rHy: -31, lEx: 11, lEy: -40, lHx: 21, lHy: -41 },
}, { tall: 60, hitY: 30, face: { x: 2, y: -52 } }, (p, R, G, ch) => {
  const act = p.lean > 3, y = G.hipY, L = G.lean, S = -(LL.hip + LL.sh) + G.drop;
  if (act) llArm(rbOff(G.sL, 1, 1), G.elL, G.handL, R.coatF, R);
  else llArm(rbOff(G.sL, -7, 1.5), G.elL, G.handL, R.coatF, R);
  for (const [A, W] of [[G.back, R.coatF], [G.front, R.coat]]) { prPart(); prCap(A.K, A.F, 2, 1.6, W); prPart(); prCap(rbOff(A.F, -0.8, 0.6), rbOff(A.F, 5.4, 1.1), 1.5, 1, R.boot); prLine(rbOff(A.F, 1, -0.2), rbOff(A.F, 4, 0.2), R.boot.h, true); }
  // the coat: one long narrow fall of cloth from a small shoulder to the ankle, split behind
  const sw = act ? 7 : 0, hem = -6 + (act ? 0 : 0);
  prPart(); prPoly([{ x: L * 0.5 - 4, y: y - 4 }, { x: L * 0.3 + 1, y: y - 2 }, { x: -1, y: hem + 1 }, { x: -9 - sw, y: hem - 1 }, { x: -7 - sw * 0.6, y: y + 8 }], R.coatF, 0.7);
  const C = [{ x: L - 4.5, y: S - 1 }, { x: L + 4, y: S - 1 }, { x: L * 0.9 + 6, y: S + 5 }, { x: L * 0.5 + 4.2, y: y + 1 }, { x: L * 0.4 + 6, y: y + 11 }, { x: 8 + sw * 0.3, y: hem }, { x: 1, y: hem + 2 }, { x: -6 - sw * 0.5, y: hem + 0.5 }, { x: -5.5 - sw * 0.2, y: y + 10 }, { x: L * 0.5 - 4.6, y: y + 1 }, { x: L * 0.9 - 6.6, y: S + 5 }];
  prPart(); prPoly(C, R.coat, 0.95);
  for (const [a, b, c] of [[-2, -4.4, 'd'], [0.6, -1, 'd'], [-3.4, -5.6, 'l'], [4, 6, 'l'], [-0.6, -2.4, 'm']]) prLine({ x: L * 0.4 + a, y: y + 3 }, { x: b - (a < 0 ? sw * 0.5 : 0), y: hem }, R.coat[c], true);
  prLine({ x: L * 0.9 - 5.4, y: S + 2 }, { x: L * 0.5 - 4, y: y }, R.coat.h, true); prLine({ x: L * 0.5 - 4.2, y: y + 2 }, { x: -5.5 - sw * 0.5, y: hem - 2 }, R.coat.l, true);
  // the front edge and its many small buttons
  const F = k => ({ x: lerp(lerp(L + 2.6, L * 0.5 + 2.4, clamp(k / 0.35, 0, 1)), 5.2, clamp((k - 0.35) / 0.65, 0, 1)), y: lerp(S + 2, hem - 4, k) });
  for (let i = 0; i < 12; i++) prLine(rbOff(F(i / 12), -1.4, 0), rbOff(F((i + 1) / 12), -1.4, 0), R.coat.d, true);
  for (let i = 0; i < 11; i++) { const q = F(i / 11.5); prDot(q, R.brass.l); prDot(rbOff(q, 0, 1), R.brass.m); }
  // a belt behind, two buttons
  prLine({ x: L * 0.5 - 4.6, y: y }, { x: L * 0.5 - 1, y: y + 0.6 }, R.coat.h, true);
  rbHead(G, LL.head, ch, p.tip);
  if (!act) {
    // upright in front of him, the way another man would hold an umbrella
    const P = llPole({ x: 15.5, y: -1 }, -90, 118, R, 2, 1);
    for (const [k, s, lit] of [[0.6, -1, 1], [0.68, 1, 1], [0.86, -1, 0]]) { const q = P.u(118 * k), c = rbOff(q, s * 5.5, -1); prPart(); prChain([rbOff(q, 0, 3), rbOff(q, s * 3.5, 3.4), rbOff(c, 0, 2)], [0.8, 0.8, 0.8], R.iron); llCup(c, R, lit); }
    llArm(rbOff(G.sR, 1, 1), G.elR, G.hand, R.coat, R);
  } else {
    // Snuff: the whole length of it tipped out over the stage, the bell coming down
    const a = rbOff(G.hand, 0, 0), b = G.handL, ang = Math.atan2(b.y - a.y, b.x - a.x) / D2R - 2, u0 = castAt(a, ang), foot = u0(-30), P = llPole(foot, ang, 112, R, 1, 1);
    for (const [k, lit] of [[0.6, 1], [0.69, 1], [0.86, 0]]) { const q = P.u(112 * k), c = rbOff(q, 0, -6); prPart(); prCap(q, rbOff(c, 0, 2), 0.8, 0.8, R.iron); llCup(c, R, lit); }
    prPart(); prEll(b, 2.1, 1.9, R.glove); prDot(rbOff(b, 1, 0.4), R.glove.d);
    llArm(rbOff(G.sR, 0, 1), G.elR, G.hand, R.coat, R);
    // a thread of smoke off the flame it has just taken
    const s = []; for (let i = 0; i < 16; i++) s.push({ x: P.bell.x + 1 + Math.sin(i * 0.75) * 2.4 * (i / 16), y: P.bell.y + 13 + i * 1.6 });
    for (let i = 0; i < 15; i++) if (i % 5 !== 4) rbSpeck(s[i], i < 6 ? PK('#d8d4dc') : PK('#8c8898'));
  }
});

// ================================================================ THE KEG RUNNER
const KR = { hip: 15, sh: 10.5, thigh: 7, shin: 7.2, headUp: 28.5, pal: {
  1: '#0c0806', 2: '#20150e', 3: '#3a271a', 4: '#5c4029', 5: '#8a643f', a: '#3a2019', s: '#6e4030', S: '#9c6248', T: '#cc8e68', e: '#080506',
  b: '#1c0d08', B: '#4e2412', C: '#8a4420', D: '#c0703a', z: '#0e0a0a', Z: '#241a18' },
ramps: {
  shirt: ['#0f0c0c', '#231d1c', '#3c3330', '#625650'], shirtF: ['#0a0808', '#171312', '#282220', '#443b38'], apron: ['#150d08', '#33221a', '#57402e', '#876a4e'], patch: ['#14171b', '#30373f', '#586470', '#a2b2bc'], trou: ['#0a090a', '#1a1819', '#2c292a', '#4c4746'],
  boot: ['#070505', '#16100d', '#2c211a', '#5c4837'], skin: ['#3a2019', '#6e4030', '#9c6248', '#cc8e68'], wood: ['#170f0a', '#38271a', '#604631', '#957456'], stave: ['#0a0808', '#1e1817', '#362c29', '#5e504a'], staveF: ['#070606', '#141010', '#251e1c', '#40362f'],
  red: ['#48080a', '#981614', '#da3624', '#ff8a62'], redF: ['#320608', '#6c1010', '#9c261c', '#c8503a'], fuse: ['#8c8c90', '#c8c8c4', '#f0eee4', '#ffffff'], iron: ['#0d0e11', '#262a30', '#4b535c', '#9aa8b2'], glass: ['#0a1214', '#1c3438', '#3c6c70', '#b0f0e8'], wax: ['#8a7a5c', '#c8b890', '#eee2c0', '#fffbe8'], brass: ['#2c1a0a', '#6c4818', '#ac7c30', '#eec878'],
} };
KR.head = rbPad([
  '.....1111111......',
  '...11344444311....',
  '..1334555544321...',
  '..1344455554432...',
  '.13344445444432...',
  '.12333333333333221',
  '..122222222222221.',
  '..bbsSSSSSSSSSa...',
  '..bBsSSSSSSSSSs...',
  '..bBBsSSSSSSTTSa..',
  '.bBCBBsSSSSTTTSs..',
  '.bBCCBBCBBsSBCzz..',
  '.bBCDCBCCCBBCCzZ..',
  '.bBCDCCBCDCCBBzz..',
  '..bBCDCCBCDCCBzZ..',
  '..bBCCDCCBCCBzz...',
  '...bBCCDCBCBBz....',
  '....bBCCCBCBz.....',
  '.....bbBCBbz......',
  '.......bbb........'], 18);
// a powder keg: c its middle, ang the way its axis points, s its size, F the dim tones for the far ones
function krKeg(c, ang, s, R, o = {}) {
  const u = castAt(c, ang), W = o.far ? R.staveF : R.stave, D = o.far ? R.redF : R.red, h = 6.6 * s, r = 4.5 * s, b = 5.8 * s;
  prPart(); prPoly([u(-h, -r), u(-h * 0.5, -b * 0.96), u(0, -b), u(h * 0.5, -b * 0.96), u(h, -r), u(h, r), u(h * 0.5, b * 0.96), u(0, b), u(-h * 0.5, b * 0.96), u(-h, r)], W, 0.95);
  for (const q of [-0.6, -0.22, 0.18, 0.58]) hdLine([u(-h, r * q), u(0, b * q), u(h, r * q)], W.d, true);
  hdLine([u(-h * 0.9, -r * 0.8), u(0, -b * 0.8), u(h * 0.9, -r * 0.8)], W.l, true);
  for (const q of [-0.58, 0.58]) for (const w of [-0.7, 0.4]) hdLine([-1, -0.5, 0, 0.5, 1].map(v => u(h * q + w, b * 0.98 * v)), w < 0 ? D.l : D.m, true);
  for (const q of [-0.58, 0.58]) prDot(u(h * q - 0.6, -b * 0.6), D.h);
  if (o.end) { prPart(); prEll(u(h, 0), o.ex || r * 0.5, r * 0.95, W); prDot(u(h, 0), R.fuse.l); }          // (its head, turned a little toward us)
  if (o.fuse) { const a = u(h + 0.5), f = rbCurve(a, o.fa === undefined ? ang : o.fa, 5, 2.1 * o.fuse, 0.1, 22, 1); prPart(); prNoRim(); prChain(f, [0.7, 0.7, 0.7, 0.6, 0.5], R.fuse); if (o.lit) krSpark(f[4], R, o.lit); }
}
// the end of a lit fuse: a hard white point with four short rays
function krSpark(p, R, s = 1) {
  const W = PK('#ffffff'), Y = PK('#ffe08a'), O = PK('#ff8c28');
  for (let i = 0; i < 8; i++) { const a = i * 45 + 12, l = (i % 2 ? 3 : 5.5) * s; for (let k = 1; k <= l; k++) rbSpeck(rbOff(p, Math.cos(a * D2R) * k, Math.sin(a * D2R) * k), k > l * 0.65 ? O : Y, 0, true); }
  rbSpeck(p, W, 1, true);
}
// the coal shovel: a thick shaft with a cross grip, a square flat pan. f: forward of the hand, b: behind it
function krShovel(H, ang, f, b, R, flat = 1) {
  const u = castAt(H, ang);
  prPart(); prCap(u(-b), u(f), 1.3, 1.4, R.wood); prLine(u(-b + 1, -0.8), u(f - 2, -0.8), R.wood.h, true);
  prPart(); prCap(u(-b, -3), u(-b, 3), 1.3, 1.3, R.wood);
  prPart(); prCap(u(f - 3), u(f + 1), 1.7, 2.2, R.iron);
  const w = 7 * flat; prPart(); prPoly([u(f + 1, -w * 0.55), u(f + 3.5, -w), u(f + 16, -w * 1.08), u(f + 17, -w * 0.7), u(f + 17, w * 0.7), u(f + 16, w * 1.08), u(f + 3.5, w), u(f + 1, w * 0.55)], R.iron, 0.7);
  hdLine([u(f + 3.5, -w + 0.7), u(f + 15.6, -w * 1.02 + 0.7)], R.iron.h, true); hdLine([u(f + 16.4, -w * 0.9), u(f + 16.4, w * 0.9)], R.iron.h, true); hdLine([u(f + 3, 0), u(f + 9, 0)], R.iron.d, true); hdLine([u(f + 5, w * 0.5), u(f + 13, w * 0.34)], R.iron.l, true); hdLine([u(f + 7, -w * 0.4), u(f + 14, -w * 0.5)], R.iron.d, true);
}
function krArm(s, e, h, R, far) {
  const W = far ? R.shirtF : R.shirt; prPart(); prCap(s, e, 3.6, 3.1, W); prPart(); prCap(rbMix(s, e, 0.75), e, 3.6, 3.5, W);
  prPart(); prCap(e, h, 3, 2.4, R.skin); prPart(); prCap(rbMix(e, h, 0.62), h, 2.9, 2.9, R.boot); prDot(rbOff(h, -1, -1.6), R.boot.h);
}
rbLook('krA', 'The Keg Runner', KR, {
  idle: { ff: 8, fb: -7, lean: 2, rEx: -9, rEy: -15, rHx: -3, rHy: -9, lEx: 14, lEy: -17, lHx: 14, lHy: -11 },
  act: { ff: 15, fb: -13, drop: 3, lean: 4, tip: 0, rEx: 5, rEy: -14, rHx: 13, rHy: -15, lEx: 14, lEy: -18, lHx: 22, lHy: -21 },
}, { tall: 56, hitY: 22, face: { x: 4, y: -30 } }, (p, R, G, ch) => {
  const act = p.ff > 12, L = G.lean, y = G.hipY, S = G.sR.y;
  // the frame on his back: two rails, three shelves, six kegs stacked end on, fuses sticking out of them
  const fx = L - 17, o = (x, yy) => ({ x: fx + x * 1 - (yy + 24) * (act ? -0.16 : -0.04), y: yy + G.drop });
  for (const x of [-10.5, 9]) { prPart(); prCap(o(x, -9), o(x, -57), 1.3, 1.2, R.wood); prLine(o(x - 0.6, -10), o(x - 0.6, -56), R.wood.l, true); }
  [[-14, 0], [-30, 1], [-46, 2]].forEach(([yy, r]) => {
    prPart(); prCap(o(-12.5, yy + 6.8), o(11, yy + 6.8), 1.3, 1.3, R.wood); prLine(o(-12, yy + 6), o(10, yy + 6), R.wood.h, true);
    if (act && r === 2) krKeg(o(-5.5, yy), -90, 1.02, R, { far: 0, fuse: 1, fa: -110 });
    else for (const [x, q] of [[-5.8, 0], [5.6, 1]]) krKeg(o(x, yy + (hash2(r, q, 4) * 1.4 - 0.7)), -90 + (hash2(r, q, 2) - 0.5) * 9, 1.02, R, { fuse: r === 2 ? 1.1 : 0.7, fa: -90 + (q ? 45 : -50) });
  });
  for (const yy of [-20, -38]) { prPart(); prNoRim(); prChain([o(-11, yy), o(0, yy + 2.5), o(10, yy)], [0.7, 0.7, 0.7], R.wood); }          // (the ropes that hold them in)
  krArm(rbOff(G.sL, 4, 2), G.elL, G.handL, R, true);
  for (const [A, W] of [[G.back, R.trou], [G.front, R.trou]]) {
    prPart(); prCap(rbOff(A.H, A === G.front ? 3 : -3, 0), A.K, 4.4, 3.9, W); prPart(); prCap(A.K, A.F, 3.8, 3.2, R.boot); prPart(); prCap(rbOff(A.F, -1.5, 0.2), rbOff(A.F, 5, 0.4), 2.5, 2.2, R.boot); prLine(rbOff(A.F, 2, -1.6), rbOff(A.F, 5.6, -1.4), R.boot.h, true); prLine(rbOff(A.F, -3, 2), rbOff(A.F, 7, 2), R.boot.d, true);
  }
  // a barrel of a body, the blast apron hung over it
  prPart(); prPoly([{ x: L - 9, y: S - 2 }, { x: L + 8, y: S - 2 }, { x: L + 12.5, y: S + 4 }, { x: L * 0.6 + 13, y: y - 2 }, { x: 10.5, y: y + 4 }, { x: -9.5, y: y + 4 }, { x: L * 0.6 - 12, y: y - 2 }, { x: L - 12.5, y: S + 4 }], R.shirt, 0.95); prStrokes(R.shirt, 1.5, { len: 6, wid: 1, seed: 5, clump: 0.18 });
  prPart(); prPoly([{ x: L - 1, y: S + 3 }, { x: L + 9.5, y: S + 3 }, { x: L * 0.6 + 13.4, y: y - 3 }, { x: 14, y: y + 7.5 }, { x: 4, y: y + 9 }, { x: -5, y: y + 8 }, { x: L * 0.6 - 5, y: y - 3 }], R.apron, 0.9); prStrokes(R.apron, 1.6, { len: 7, wid: 1, seed: 11, clump: 0.16 });
  for (const [x, yy, w, h] of [[0.5, -3, 6, 5.5], [8, 0.5, 5, 6]]) { const q = { x: x + L * 0.4, y: y + yy }; prPart(); prPoly([q, rbOff(q, w, -0.5), rbOff(q, w + 0.3, h), rbOff(q, 0.2, h + 0.4)], R.patch, 0.7); for (const [a, b] of [[1, 1], [w - 1, 0.8], [1, h - 1], [w - 1, h - 1.2]]) prDot(rbOff(q, a, b), R.patch.h); }
  prPart(); prCap({ x: L * 0.6 - 11, y: y - 0.5 }, { x: L * 0.6 - 5, y: y + 0.6 }, 1.4, 1.4, R.boot); for (const x of [-1, 10]) { prPart(); prCap({ x: L + x, y: S - 2 }, { x: L + x * 0.95, y: S + 5 }, 1.4, 1.3, R.wood); prDot({ x: L + x, y: S + 4 }, R.brass.h); }
  // the head: no neck, the beard down on the apron
  const hx = 1; rbHead(G, KR.head, ch, p.tip, hx, 1);
  for (const x of [12.6, 7.4]) { const q = rbOnHead(G, p.tip, x + hx, 9.8); prPart(); prEll(q, 2.9, 2.7, R.brass); prPart(); prEll(q, 1.9, 1.8, R.glass); prDot(rbOff(q, -0.8, -0.8), R.glass.h); prDot(rbOff(q, 0.2, -0.8), R.glass.h); }
  prPart(); prNoRim(); prLine(rbOnHead(G, p.tip, 1, 9), rbOnHead(G, p.tip, 5, 9.6), R.boot.d);
  { const c = rbOnHead(G, p.tip, 10, -0.4); prPart(); prCap(rbOff(c, -1.6, 2), rbOff(c, 2, 2), 1.5, 1.5, R.iron); prPart(); prCap(rbOff(c, 0.2, -1.6), rbOff(c, 0.2, 1), 1.3, 1.5, R.wax); prDot(rbOff(c, 1.4, 1), R.wax.h); llFlame(rbOff(c, 0.2, -4.6), 6.5, R, -1); }
  if (!act) {
    krShovel(G.handL, 88, -3, 17, R); krArm(rbOff(G.sR, -5, 2), G.elR, G.hand, R, false);
    prPart(); prCap(rbOff(G.handL, -1.8, 0), rbOff(G.handL, 1.6, 0), 2.7, 2.5, R.boot); prDot(rbOff(G.handL, -1, -1.6), R.boot.h);
  } else {
    // Serve: the flat of the shovel swung up through the keg, the keg just leaving it
    const a = Math.atan2(G.handL.y - G.hand.y, G.handL.x - G.hand.x) / D2R;
    const c = { x: G.handL.x - 6, y: G.handL.y + 2 }, cl = ['#ffffff', '#e8e4dc', '#a8a09c', '#5c5654'].map(PK);
rbArc(c, 12, 38, a + 3, a + 82, (r, k) => { const in0 = 0.3 + 0.62 * Math.pow(k, 0.8); if (r < in0 + 0.1 * Math.max(0, k - 0.7) || r > 1 - 0.05 * k) return 0; return k < 0.08 ? cl[0] : r > 0.93 ? (k < 0.55 ? cl[0] : cl[1]) : k < 0.3 ? cl[1] : k < 0.6 ? cl[2] : cl[3]; });
    krShovel(G.handL, a, 8, 18, R, 0.62); krArm(rbOff(G.sR, -2, 2), G.elR, G.hand, R, false);
    prPart(); prCap(rbOff(G.handL, -1.6, 0.6), rbOff(G.handL, 1.6, -0.6), 2.7, 2.5, R.boot); prDot(rbOff(G.handL, -1, -1.6), R.boot.h);
    krKeg({ x: 63, y: -49 }, -32, 1.1, R, { end: 1, fuse: 1.3, fa: -160, lit: 1.2 });
    for (let i = 0; i < 12; i++) { const a2 = hash2(i, 1, 3) * 6.28, d = 8 + hash2(i, 2, 3) * 8; rbSpeck({ x: 51 + Math.cos(a2) * d, y: -40 + Math.sin(a2) * d }, [cl[0], PK('#ffd070'), PK('#ff9038')][i % 3], i % 4 ? 0 : 1); }
  }
});

// ================================================================ THE SWARM
// one bat, half of it drawn and mirrored: 1 its body, 2 the lit edge of a wing
const SW_BATS = {
  big: [['2......', '12.....', '112..1.', '1112.11', '.111211', '..1.111', '.....11'], ['.....1.', '.2.2211', '2122111', '1111111', '1.11.11', '1..1..1'], ['.....1.', '...2211', '.221111', '2111111', '11.1.11', '1..1..1', '1......']],
  small: [['2....', '12.1.', '11211', '.1111', '...11'], ['...1.', '22211', '11111', '1.1.1'], ['...1.', '.2211', '21111', '1.1.1', '1....']],
};
const SW_T = [['#0b0814', '#2c2142'], ['#0d0a17', '#4a3866'], ['#100c1c', '#7c62a0'], ['#151023', '#ae94cc']];          // far to near: the body and the wing's edge
function swBat(p, o) {
  const M = SW_BATS[o.small ? 'small' : 'big'][o.f], w = M[0].length, T = o.T, x0 = Math.floor(p.x), y0 = Math.floor(p.y), K = PK('#040308');
  const at = (i, j, s) => { const dx = s * (w - 1 - i); return { x: x0 + dx + 0.5, y: y0 + j - 3 + Math.round(dx * (o.roll || 0)) + 0.5 }; };
  prPart(); prNoRim();
  const each = f => M.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') for (const s of i === w - 1 ? [0] : [-1, 1]) f(at(i, j, s), row[i]); });
  if (o.over) each(q => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(q.x + a - PR.ox), y = Math.floor(q.y + b - PR.oy); if (PR.id[y * PR.SW + x]) prDot(rbOff(q, a, b), K); } });          // (a dark gap round it, over the others)
  each((q, c) => prDot(q, c === '2' ? T[1] : T[0]));
  if (o.eyes) for (const s of [-1, 1]) prDot({ x: x0 + s + 0.5, y: y0 + (o.small ? -1 : o.f ? -1 : 1) + 0.5 }, PK(s === 1 ? '#ff9a78' : '#ff2a1c'));
}
// a shape is a list of limbs: [points, radii]. How deep q is inside the nearest one, 0 at its edge and 1 at its middle
function swDepth(S, x, y) {
  let m = -9;
  for (const [P, r] of S) for (let i = 0; i < P.length - (P.length > 1 ? 1 : 0); i++) {
    const a = P[i], b = P[i + 1] || a, dx = b.x - a.x, dy = b.y - a.y, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1), R = lerp(r[i], r[i + 1] === undefined ? r[i] : r[i + 1], t);
    m = Math.max(m, 1 - Math.hypot(x - a.x - dx * t, y - a.y - dy * t) / R);
  }
  return m;
}
// the shape filled with bats: a dark mass of wings with the odd hole in it, then bats over it that can be told apart, and
// an edge that is nothing but wings
function swFill(S, o = {}) {
  const T = SW_T.map(t => t.map(PK)), B = [], st = o.step || 9; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [P, r] of S) P.forEach((p, i) => { x0 = Math.min(x0, p.x - r[i]); x1 = Math.max(x1, p.x + r[i]); y0 = Math.min(y0, p.y - r[i]); y1 = Math.max(y1, p.y + r[i]); });
  const [a0, b0, a1, b1] = prBox(x0, y0, x1, y1), D = [PK('#08060e'), PK('#0e0a18'), PK('#1a1329')], nz = (x, y, f, s) => { const X = x / f, Y = y / f, i = Math.floor(X), j = Math.floor(Y), u = smooth(X - i), v = smooth(Y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); };
  prPart(); prNoRim();
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
    const X = x + PR.ox, Y = y + PR.oy, d = swDepth(S, X + 0.5, Y + 0.5); if (d < 0.2 + 0.16 * nz(X, Y, 4, 2) || (d < 0.75 && nz(X, Y * 1.5, 8, 5) < (o.gaps ?? 0.24))) continue;
    const i = y * PR.SW + x; PR.col[i] = D[nz(X, Y * 1.8, 4, 9) > 0.66 ? 2 : nz(X, Y * 1.8, 4, 9) > 0.42 ? 1 : 0]; PR.id[i] = PR.cur;
  }
  for (let j = 0, y = y0; y <= y1 + st; y += st * 0.72, j++) for (let i = 0, x = x0 + (j % 2) * st * 0.65; x <= x1 + st; x += st * 1.3, i++) {
    const q = { x: x + (hash2(i, j, 7) - 0.5) * st * 0.6, y: y + (hash2(i, j, 8) - 0.5) * st * 0.6 }, d = swDepth(S, q.x, q.y); if (d < 0) continue;
    const up = 1 - clamp((q.y - y0) / (y1 - y0), 0, 1), edge = d < 0.42, n = clamp(Math.floor(up * 2.1 + hash2(i, j, 9) * 1.5 + (edge ? 0.5 : 0)), 0, 3);
    B.push({ q, k: hash2(i, j, 10) + (edge ? 0.5 : 0), o: { over: true, small: o.tiny ? true : hash2(i, j, 11) < 0.4, f: Math.floor(hash2(i, j, 12) * 3), T: T[n], eyes: n > 0 && hash2(i, j, 13) < (o.eyes || 0.6), roll: (hash2(i, j, 14) - 0.5) * 0.5 } });
  }
  B.sort((a, b) => a.k - b.k); for (const b of B) swBat(b.q, b.o);
  // loose ones, in threes and fours, coming in to the edge or thrown off it
  for (const [x, y, n, r] of o.loose || []) for (let i = 0; i < n; i++) { const h = v => hash2(i * 7 + v, Math.round(x) * 3 + Math.round(y), 17); swBat({ x: x + (i - (n - 1) / 2) * r * 1.25 + (h(1) - 0.5) * r, y: y + (h(2) - 0.5) * r * 2.6 }, { small: h(3) < 0.6, f: Math.floor(h(4) * 3), T: T[h(5) < 0.5 ? 2 : 3], eyes: h(6) < 0.5, roll: (h(8) - 0.5) * 0.9 }); }
}
// the hand: a wrist coming down out of the dark, a palm, four fingers thrown wide and a thumb, every one bent to grab
const SW_HAND = (() => {
  const S = [[[{ x: -80, y: -132 }, { x: -58, y: -122 }, { x: -36, y: -110 }, { x: -16, y: -98 }], [5, 9, 13, 17]], [[{ x: -12, y: -96 }, { x: 4, y: -86 }], [21, 20]]];
  for (const [P, r] of [[[[2, -102], [22, -122], [44, -130], [64, -122]], 9], [[[14, -96], [40, -104], [66, -98], [82, -80]], 9.5], [[[14, -84], [42, -80], [64, -66], [72, -44]], 9], [[[6, -74], [28, -60], [42, -42], [44, -22]], 8]]) S.push([P.map(([x, y]) => ({ x, y })), [r + 2, r, r - 1.5, r - 5]]);
  S.push([[{ x: -14, y: -84 }, { x: -22, y: -62 }, { x: -14, y: -42 }, { x: 2, y: -32 }], [12, 9.5, 8, 4.5]]);
  return S;
})();
rbLook('swA', 'The Swarm', { pal: {}, ramps: {} }, { idle: {}, act: { pull: 1 } }, { tall: 92, hitY: 40, face: { x: 10, y: -44 } }, (p, R, G, ch) => {
  if (p.pull < 0.5) swFill([[[{ x: -3, y: -42 }, { x: 10, y: -42 }], [25, 23]], [[{ x: -22, y: -40 }, { x: -40, y: -50 }, { x: -50, y: -66 }, { x: -44, y: -82 }, { x: -30, y: -88 }], [18, 14, 10.5, 7, 3]], [[{ x: 12, y: -26 }, { x: -4, y: -17 }, { x: -28, y: -15 }, { x: -44, y: -20 }], [13, 10, 7, 3]]],
    { loose: [[44, -66, 4, 11], [-64, -32, 4, 11], [38, -12, 3, 9], [-8, -88, 3, 10]] });
  else swFill(SW_HAND, { step: 8, tiny: true, gaps: 0.14, loose: [[-92, -112, 4, 11], [92, -112, 3, 9], [88, -34, 4, 10], [-48, -78, 4, 11], [22, -14, 3, 9]] });
});
