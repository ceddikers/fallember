'use strict';
// ASH'S SISTER (plan 69): her body. The look is the fourth round's number 1, long and loose (docs/look/sister/4-soft.png), which the
// user picked on 2026-12-22. She is drawn on Ash's own skeleton (js/gc/hunter.js, js/hero-gc.js), so she moves in his school, but
// she stands up straight where he crouches. Her moves: js/foes/sister-moves.js. What they look like: js/foes/sister-fx.js.
//
//  - every way she can face is drawn (front, three quarters, side, and both from behind), so a spin is a real turn: `spin`, and `hd`, the
//    way she is heading in radians (0 at the party, a quarter turn is at us, half a turn is away from them)
//  - her hair is one sheet hung on a chain with weight of its own: it streams in a dash, flies out in a spin, lifts when she falls and
//    comes to rest after she does
//  - jy: how high off the floor she is. roll: head over heels, in degrees. ns 1: her scarf is somewhere else (Made You Look)
//  - the sun behind her head says who has the fire: u.sisLit, 1 burning .. 0 grey

const SIS_HEAD = (() => {
  const fit = L => L.map(r => (r + '................').slice(0, 16));
  return {
    SE: ['................', '.....33443......', '...3344444433...', '..334444444443..', '.33444554444443.', '.34455535554443.', '3345554455354544', '3344444344444343', '3343444434443443', '334434S443443S43', '2334SSS34SS3SS33', '2334SeeSSSSeeS32', '2333SiUSSSSiUS32', '2233SiXSSSSiXS2.', '.22.xxSSSSSSxx..', '....sSSSSSSSs...', '......SSSSS.....', '................'],
    E: ['................', '....33443.......', '..334444433.....', '.3344444444433..', '33444554444443..', '34455535554444..', '34555445535544..', '334444344444343.', '3343444434443S..', '334344344S34SS..', '2334343SSSSSSS..', '2333433SSSSeeS..', '2233332SSSSiUS..', '2223322SSSSiXS..', '.22.22.SSSSxx...', '..2....sSSSSs...', '........SSSS....', '................'],
    S: fit(['', '.....334433', '...3344444433', '..334444444433', '.33444555544433', '.34455555555443', '3344555445554433', '3344434444344433', '3343444344443433', '334S344334S34433', '233SSS3SS3SSS332', '233SeeSSSSeeS332', '233SiUSSSSiUS332', '223SiXSSSSiXS322', '.22xxSSSSSSxx22', '....sSSSSSSs', '.....SSSSSS', '']),
    NE: fit(['', '......334433', '....334444433', '...33444444433', '..3344455444433', '..3445555554443', '.33445555444433', '.34444544444343', '.34444444344433', '.33444434444333S', '.3344443444433SS', '.2344434444333SS', '.2344344434333S', '.2234434443332', '..223443444322', '..22334344322', '...2233443322', '....22333322']),
    N: fit(['', '.....334433', '...3344444433', '..334444444433', '.33444555544433', '.34455555555443', '3344555555554433', '3344455455444433', '3343444444443433', '3334444344444333', '3334443444344333', '2334444344443332', '2333444434443332', '2233443444344322', '.22334443444322', '.2233443443322', '..22334443322', '...222333222']),
  };
})();
const SIS_TORSO = {
  SE: ['..............', '....qrrrq.....', '...qrrtrrq....', '..pqrtGtrqp...', '..pqrtGtrqp...', '...pqrGtrq....', '...pqrGtrq....', '....prGrq.....', '....kKyJk.....', '....pqrrp.....', '..............', '..............', '..............', '..............', '..............', '..............'],
  E: ['..............', '.....qrrq.....', '....qrrtrq....', '....qrrtGq....', '....qrrtGq....', '....pqrtGq....', '....pqrtGq....', '.....prrG.....', '.....kKJy.....', '.....pqrp.....', '..............', '..............', '..............', '..............', '..............', '..............'],
  S: ['..............', '....qrttrq....', '...qrtGGtrq...', '..pqrtGGtrqp..', '..pqrtGGtrqp..', '...pqrGGrqp...', '....qrGGrq....', '....prGGrp....', '....kKyyJk....', '....pqrrqp....', '..............', '..............', '..............', '..............', '..............', '..............'],
  NE: ['..............', '.....qrrrq....', '....qrrtrrq...', '...pqrrtrrqp..', '...pqrrtrrqp..', '....pqrtrqp...', '....pqrtrqp...', '.....pqrqp....', '.....kKJKk....', '.....pqrrp....', '..............', '..............', '..............', '..............', '..............', '..............'],
  N: ['..............', '....qrrrrq....', '...qrrttrrq...', '..pqrrttrrqp..', '..pqrrttrrqp..', '...pqrttrqp...', '....qrttrq....', '....pqrrqp....', '....kKJJKk....', '....pqrrqp....', '..............', '..............', '..............', '..............', '..............', '..............'],
};
const SIS_LEGS = ['.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '....lLyl..lL....', '....oOQo..89....', '....oOQo..898...', '....oOOQo.8998..', '....ooooo.8888..'];
const sisR = a => { const f = h => PK(h); return { d: f(a[0]), m: f(a[1]), l: f(a[2]), h: f(a[3]), sep: f(a[0]), rgb: hexRGB(a[1]) }; };
const SIS_HUE = [['#6c5aa4', '#9080c6', '#b5a6e0', '#d6caf2', '#f4eeff'], ['#8e5c9e', '#bd82bd', '#dfa0c6', '#f2c0d6', '#fde4ea'], ['#b0585e', '#dc7c74', '#f6a08a', '#ffc09c', '#ffe2be']].map(r => r.map(hexRGB));
const SIS_TONE = SIS_HUE.slice(0, 2).map((_, a) => Array.from({ length: 9 }, (_, f) => SIS_HUE[a].map((p, i) => packRGB(...p.map((v, k) => Math.round(v + (SIS_HUE[a + 1][i][k] - v) * f / 8))))));
const sisTone = (tone, g) => { const a = Math.min(1, Math.floor(g)), f = clamp(Math.round((g - a) * 8), 0, 8); return SIS_TONE[a][f][clamp(Math.round(tone), 0, 4)]; };
const SIS_RAMP = { sleeve: sisR(['#5a3592', '#9a72d4', '#bf9cee', '#e4d2fc']), gold: sisR(['#d8702a', '#ffb648', '#ffe07e', '#fffbe0']), peach: sisR(['#c8584a', '#ff9a6a', '#ffbe84', '#ffe0ae']), grey: sisR(['#5c4e88', '#9486bc', '#bdb0dc', '#dcd2f2']), hem: sisR(['#e07a78', '#ff9a86', '#ffbe98', '#ffe2b8']), frill: { d: PK('#d8c0c8'), m: PK('#fff0ec'), l: PK('#ffffff'), h: PK('#ffffff'), sep: PK('#a06a8a'), rgb: hexRGB('#fff0ec') } };

// ---------------------------------------------------------------- what is drawn over the rig: hair, sun, skirt, cuffs, scarf
// a sheet of hair along a line P, W[i] half as wide at each point; K locks across it, each ending where it likes, with a shine across it
function sisRibbon(P, W, K, o = {}) {
  prPart(); const n = P.length - 1, S = []; let len = 0; for (let i = 0; i < n; i++) { const l = Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y) || 0.01; S.push({ a: P[i], dx: (P[i + 1].x - P[i].x) / l, dy: (P[i + 1].y - P[i].y) / l, l, at: len }); len += l; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach((p, i) => { x0 = Math.min(x0, p.x - W[i] - 1); x1 = Math.max(x1, p.x + W[i] + 1); y0 = Math.min(y0, p.y - W[i] * 0.6 - 1); y1 = Math.max(y1, p.y + W[i] * 0.6 + 1); });
  const ends = o.ends || [1], hue = o.hue || [0.4, 1.9];
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let best = 1e9, u = 0, v = 0; const px = x + 0.5, py = y + 0.5;
    for (let i = 0; i < n; i++) {
      const s = S[i], qx = px - s.a.x, qy = py - s.a.y, al = qx * s.dx + qy * s.dy, c = clamp(al, 0, s.l); if (i === 0 && al < -0.7) continue;
      const ex = qx - s.dx * c, ey = qy - s.dy * c, d = ex * ex + ey * ey; if (d >= best) continue;
      const w = lerp(W[i], W[i + 1], c / s.l), side = ex * s.dy - ey * s.dx; best = d; u = (s.at + c) / len; v = (Math.sign(side) * Math.sqrt(d) / w + 1) / 2;
    }
    if (best === 1e9 || v < 0 || v >= 1) continue;
    const k = Math.floor(v * K), w = v * K - k, end = ends[k % ends.length], tip = clamp((u - end + 0.26) / 0.26, 0, 1);
    if (u >= end || Math.abs(w - 0.5) > 0.5 * Math.sqrt(1 - tip * tip) + 0.12) continue;
    let t = 2.5 + (0.45 - w) * 1.5 - u * 0.5 + (o.lift || 0);
    if (K > 1 && w > 0.82 && (Math.floor(u * 28) + k * 3) % 7 !== 0) t -= 0.8; if (Math.abs(u - (o.shine ?? 0.2) - Math.abs(v - 0.5) * 0.1) < 0.045) t += 1.1; if (v < 0.06 || v > 0.94) t -= 0.7;
    prDot({ x, y }, sisTone(t, clamp((u - hue[0]) / (1 - hue[0]), 0, 1) * hue[1]));
  }
}
const SIS_N = 8, SIS_L = 28;          // (the chain her hair hangs on: links, and how long in all)
// c.H: the chain now, each point from its root. c.b: which way behind her is on the picture, -1 left .. 1 right (in her own frame)
function sisHairBack(st, c) {
  const x = st.at.hx + 8, y = st.at.hy + 6, H = c.H, t = c.t, b = c.b, P = [], W = [], flat = clamp(Math.abs(H[SIS_N].x) / SIS_L, 0, 1), fall = clamp(-H[SIS_N].y / SIS_L * 1.2, 0, 1);          // (fall: it is over her head, the way it goes when she comes down fast: it narrows, waves, and its ends come apart)
  for (let i = 0; i <= SIS_N; i++) { const u = i / SIS_N; P.push({ x: x + H[i].x + b * 2.6 * Math.sin(u * 2.2) * (1 - flat) + Math.sin(t * 2.6 - u * 3.2) * 0.9 * u + Math.sin(t * 19 - u * 5.5) * 3.4 * u * fall, y: y + H[i].y }); W.push((7 + 2.2 * Math.sin(u * 2.3)) * (1 - 0.12 * flat - 0.5 * flat * u) * (1 + c.fl * 0.15 * u) * (1 - fall * (0.12 + 0.5 * u))); }
  sisRibbon(P, W, 6, { ends: [0.88 - 0.12 * flat - 0.3 * fall, 1 - 0.12 * fall, 0.95 - 0.16 * flat - 0.05 * fall, 0.9 + 0.06 * flat + 0.1 * fall, 0.84 - 0.1 * flat - 0.08 * fall, 0.9 - 0.36 * fall] });
}
function sisHairFront(st, c) {
  const D = Math.sin(st.at.h * Math.PI / 4), cs = Math.cos(st.at.h * Math.PI / 4), m = cs < -0.1 ? -1 : 1; if (D < -0.3) return;
  const x = st.at.hx + 8, y = st.at.hy, H = c.H, lock = (sx, sy, L, w, lift) => { const P = [], W = []; for (let i = 0; i <= 5; i++) { const u = i / 5, h = H[Math.round(u * 4)], q = L / SIS_L * 2; P.push({ x: x + m * sx + h.x * q * 0.75 + Math.sin(c.t * 2.6 - u * 3 + 1) * 0.35 * u, y: y + sy + Math.max(h.y * q, -2) }); W.push(w * (1 - 0.3 * u * u)); } sisRibbon(P, W, 1, { shine: 0.12, lift, hue: [0.4, 1.9] }); };
  lock(-6, 9, 14, 1.75, 0); if (D > 0.3) lock(6.4, 10, 11.5, 1.25, -0.4);
}
function sisSun(st, t, lit) {
  const x = st.at.hx + 7.4, y = st.at.hy + 7, r = 9.6, ring = [], G = SIS_RAMP;
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.06 - i / 14 * 1.12); ring.push({ x: x + Math.cos(a) * r, y: y - Math.sin(a) * r }); }
  if (lit > 0.1) for (let k = 0; k < 7; k++) { const a = Math.PI * (0.98 - k / 6 * 0.96), big = k % 2 ? 0.72 : 1, h = (4.6 * big + Math.sin(t * 8 + k * 2.1) * 0.6) * Math.min(lit, 1.9), w = 1.5 * big + 0.2, c = Math.cos(a), n = Math.sin(a), at = (d, o) => ({ x: x + c * (r + d) - n * o, y: y - n * (r + d) - c * o }), tip = at(h, Math.sin(t * 6 + k) * 0.5); tip.y -= Math.abs(c) * 1.4;
    prPart(); prPoly([at(-0.4, -w), at(h * 0.45, -w * 0.75), tip, at(h * 0.45, w * 0.75), at(-0.4, w)], k % 2 ? G.peach : G.gold, 0.8); }
  prPart(); prChain(ring, ring.map(() => 0.95), lit > 0.4 ? G.gold : G.grey, 0.9);
}
// the skirt goes on after her legs and before her chest and arms (the torso map draws it: sisMaps). It swings the way her hair does and
// stands out in a spin
function sisSkirt(c) {
  const st = c.st, R = c.pals.R, x = st.at.cx - 0.2, y = st.at.cy, sw = clamp(c.H[4].x * 0.35, -3, 3), fl = c.fl, L = 7.6 - fl * 2, w = 8 + fl * 3.4 + c.wide;
  const ply = (len, wd, Rm, dip) => { const hx = x + sw * (len / L), hy = y + len; prPart(); prPoly([{ x: x - 2.9, y: y + 0.4 }, { x: x + 2.9, y: y + 0.4 }, { x: x + 4.4, y: y + 2 }, { x: hx + wd, y: hy - 1.2 - fl }, { x: hx + wd * 0.5, y: hy + dip }, { x: hx - wd * 0.5, y: hy + dip }, { x: hx - wd - 0.2, y: hy - 1 - fl }, { x: x - 4.6, y: y + 2 }], Rm, 0.5); return [hx, hy]; };
  ply(L, w, SIS_RAMP.frill, 0.5); ply(L - 1.2, w - 0.3, SIS_RAMP.hem, 0.5);
  const [hx, hy] = ply(L - 3, w - 1.1, R.coat, 0.5), g = PK('#ffdc7a'), W = w - 1.1, H = [[-W + 0.4, -1.6 - fl], [-W * 0.5, -0.5], [W * 0.5, -0.5], [W - 0.5, -1.7 - fl]];
  for (let i = 0; i < 3; i++) prLine({ x: hx + H[i][0], y: hy + H[i][1] }, { x: hx + H[i + 1][0], y: hy + H[i + 1][1] }, g, true);
  for (const q of [-0.45, 0.3]) prLine({ x: x + q * 4, y: y + 1.6 }, { x: hx + q * W, y: hy - 0.6 }, R.coat.d, true);
}
// a cuff that opens like a bell, and her hand coming out of it
function sisCuff(H, S, R, k) {
  const L = Math.hypot(S.x - H.x, S.y - H.y) || 1, u = { x: (S.x - H.x) / L, y: (S.y - H.y) / L }, n = { x: -u.y, y: u.x }, q = (a, b) => ({ x: H.x + u.x * a + n.x * b, y: H.y + u.y * a + n.y * b }), l = Math.min(5.4, L * 0.85), g = PK('#ffdc7a');
  prPart(); prPoly([q(l, 1.5), q(l * 0.5, 2.1 * k), q(-0.2, 3.3 * k), q(-0.7, 0), q(-0.2, -3.3 * k), q(l * 0.5, -2.1 * k), q(l, -1.5)], SIS_RAMP.sleeve, 0.7);
  prLine(q(0, 3.2 * k), q(-0.5, 0), g, true); prLine(q(-0.5, 0), q(0, -3.2 * k), g, true); prPart(); prEll(q(-1.3, 0), 1.15, 1.05, R.hand);
}
function sisWrap(st, R) {
  const x = st.at.hx + 8, y = st.at.hy + 19, hi = PK('#ffb0a4');
  prPart(); prEll({ x: x - 2.4, y: y + 0.4 }, 2.7, 1.7, R.scarf); prEll({ x: x + 2.4, y: y + 0.4 }, 2.6, 1.6, R.scarf); prEll({ x, y: y + 0.9 }, 3.4, 1.6, R.scarf); prLine({ x: x - 3.4, y: y - 0.4 }, { x: x - 1, y: y + 0.3 }, hi, true); prLine({ x: x + 1.4, y: y + 0.2 }, { x: x + 3.4, y: y - 0.4 }, hi, true);
}
// standing easy, as approved: the sword hangs from the hand at her hip and trails behind her
function sisHold(st, pals, tick) {
  const x = st.at.cx, y = st.at.cy, H = { x: x - 5.4, y: y + 1.2 }, E = { x: x - 6.2, y: y - 2.8 }, S = st.shoulder, Z = SIS_RAMP.sleeve;
  GC.hunterSword(H, { x: H.x - 0.86 * 25, y: H.y + 0.5 * 25 }, pals, false, tick);
  prPart(); prCap(S, E, 1.8, 1.5, Z); prCap(E, { x: (E.x + H.x) / 2, y: (E.y + H.y) / 2 }, 1.5, 1.5, Z); sisCuff(H, E, pals.R, 0.72);
}

// ---------------------------------------------------------------- her colours and maps on the rig
const SIS = { cur: null };
const SIS_PAL = (() => {
  const torso = {}; for (const v in SIS_TORSO) { const A = SIS_TORSO[v].slice(); A.forEach = function (f) { if (SIS.cur && SIS.cur.posed) sisSkirt(SIS.cur); Array.prototype.forEach.call(this, f); }; torso[v] = A; }
  const P = Object.assign({}, GCH.pal, {
    soul: ['#e2662a', '#ffb04c', '#fff0c4'], edgeGlow: '#ffc27a', noSkirt: true, noPad: true, bareHands: true, noChain: true,
    hair: SIS_HUE[0].map(c => rgbHex(c)), streak: ['#ff9a9a', '#e07ae0'], skin: ['#d08a78', '#f6c8a8', '#ffecd8'], eye: '#40205a', iris: '#8a4ae0', shirt: ['#cdbfae', '#ffffff'],
    coat: ['#3a2064', '#5a3592', '#7e52bc', '#a77adf', '#d2b2f6'], lining: ['#5a0e1a', '#a81c2c'], trim: ['#d8963a', '#ffdc7a'], leather: ['#b85a5a', '#f59a8a'], belt: '#3a2018', buckle: '#fff0a8',
    scarf: ['#a81e3c', '#ee4458', '#ff8e84'], legs: ['#2a1c44', '#443060', '#62488a'], boots: ['#7a3444', '#c65a62', '#f08c80'], plate: ['#7a3444', '#c65a62', '#f08c80', '#ffb8a4'],
    blade: { half: [[0, 1.1, 1.1], [0.05, 1.5, 1.3], [0.7, 1.5, 1.1], [0.9, 1.1, 0.5], [1, 0.1, -0.3]], core: [0.1, 0.84] }, steel: ['#3a3454', '#6a6288', '#b8b4d4', '#ffffff'], guard: ['#8e5a26', '#e0a040', '#ffe08a'], grip: '#8a2a3c',
    maps: Object.assign({}, HERO_GC_MAPS, { head: Object.assign({}, HERO_GC_MAPS.head, SIS_HEAD, { tag: 'sister' }), torso, legs: Object.assign({}, HERO_GC_MAPS.legs, { stand: Object.assign({}, HERO_GC_MAPS.legs.stand, { SE: SIS_LEGS }) }) }),
  });
  delete P.chars; delete P.R;
  // (the rig draws a scarf's ends behind a body seen from the front and over one seen from behind: her sun and her long hair go there)
  P.scarfEnds = { *[Symbol.iterator]() { const c = SIS.cur; if (c) { sisSun(c.st, c.t, c.lit); sisHairBack(c.st, c); } } };
  return P;
})();
const sisAng = p => clamp(p.face || 0, 0, 1) * Math.PI / 4 + (p.hd || 0);
function sisSolve(p) {
  const r = SIS.still = SIS.still || new GC.Biped(0, 0, 0); r.snap = true; r.t = gcPose(p); r.x = r.y = 0; r.thU = r.thL = sisAng(p); r.update(1 / 60); r.update(1 / 60); return r.J;
}

// ---------------------------------------------------------------- her poses, all in ashPose's form (js/hero-gc.js): hips [forward, height, chest lean], feet [lead, rear, lifts],
// sword hand [forward, side, up], blade [yaw, pitch], shoulder turn, free hand
const SIS_POSES = {};
const sisPose = (n, a, x = {}) => { SIS_POSES[n] = gcFlat(ashPose(...a), Object.assign({ adv: 1, fl: 1, jy: 0, roll: 0, hd: 0, ns: 0, hx: 0, lit: 1 }, x)); };
{
  SIS_POSES.idle = gcFlat(GC.PP.guard, { lunge: 0, rest: 1, stOn: 0, face: 1, fl: 1, jy: 0, roll: 0, hd: 0, ns: 0, hx: 0, lit: 1 }); SIS_POSES.home = SIS_POSES.idle; SIS_POSES.ready = SIS_POSES.idle;
  const H = { adv: 0, face: 1 }, P = sisPose;
  P('up', [[0, 15, 0], [4, -4], [-6, 9, 46], [-2.75, -0.42], 0.1, [7, -8, 58]], H);
  P('bounce', [[0, 13, 1], [4, -4], [-6, 9, 44], [-2.75, -0.36], 0.15, [8, -8, 60]], H);
  P('hopA', [[0, 15, -1], [3, -5, 3, 4], [-7, 10, 50], [-2.8, -0.2], 0.1, [9, -10, 66]], Object.assign({}, H, { jy: 6 }));
  P('hurt', [[-5, 12, -7], [8, -8], [6, 16, 56], [-1.2, -0.3], 0.5, [12, -14, 78]], { adv: 0, face: 1 });
  P('guard', [[-3, 12, -3], [8, -8], [15, 6, 70], [-0.8, 1.15], 0.35, [10, -2, 64]], { adv: 0, face: 1 }); SIS_POSES.braced = SIS_POSES.guard;
  P('kneel', [[0, 5, 3], [9, -9], [16, 8, 40], [0.2, -1.2], 0, [8, -8, 34]], { adv: 0, face: 1 });
  // running: two strides, the sword streaming behind her
  P('runA', [[3, 12, 9], [15, -14, 0, 8], [-13, 9, 58], [-2.95, 0.05], 0.55, [17, -9, 72]], { jy: 1 });
  P('runB', [[3, 13, 9], [-12, 12, 9, 0], [-12, 9, 60], [-2.9, 0.1], 0.35, [2, -12, 62]], { jy: 2 });
  P('dash', [[4, 9, 13], [15, -16, 3, 7], [-14, 9, 56], [-3.0, 0.02], 0.6, [18, -10, 70]], { jy: 3 });
  P('skid', [[-5, 9, -6], [13, -8], [-8, 10, 56], [-2.7, 0.2], 0.4, [15, -12, 80]]);
}
Object.defineProperty(SIS_POSES, '_blend', { value: ashBlend }); Object.defineProperty(SIS_POSES, '_who', { value: 'sister' });

// how solid she is (section 2 of the plan): 1 only fire, 2 herself from the belt up, 3 all of her with a little fire at the hem, 0 plain
const SIS_FIRE = ['#3a0f16', '#8a2a1c', '#e2662a', '#ffb04c', '#ffe6a4', '#fffbe8'], SIS_FRGB = SIS_FIRE.map(hexRGB), SIS_CRGB = ['#0a0720', '#1a1544', '#30297a', '#4c48ae', '#7f82da', '#dfe2ff'].map(hexRGB);          // (SIS_CRGB: what is left of her while somebody else has the fire)
// cold: how far gone the fire is, 0 to 1. grow: how much of her has formed, from the floor up
function sisSolid(st, k, tick, cold = 0, grow = 1) {
  const pal = cold > 0 ? SIS_FRGB.map((p, i) => p.map((c, j) => Math.round(lerp(c, SIS_CRGB[i][j], cold)))) : SIS_FRGB;
  const c = st.c, W = c.width, w = st.w, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), D = I.data, S = D.slice(), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : S[(y * w + x) * 4 + 3]);
  const feet = -st.oy, n = (x, y) => { const v = Math.sin(x * 0.55 + tick * 0.5 + Math.sin(y * 0.4 + tick * 0.7)) + Math.sin(x * 0.23 - y * 0.31 + tick * 0.4); return v * 0.25 + 0.5; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, up = feet - y, line = k === 1 ? 999 : k === 2 ? 13 + n(x, 0) * 7 : 2 + n(x, 0) * 3; if (up >= line) continue; const top = grow < 1 ? up - grow * 58 - n(x * 1.3, 1) * 9 + 6 : -99; if (top > 0) { D[i + 3] = 0; continue; }
    D[i + 3] = 0; const sway = Math.round((n(y * 0.9, 3) - 0.5) * (k === 1 ? 2.2 : 3) * clamp((line - up) / 14, 0, 1)); if (!at(x + sway, y)) continue;
    const s = (y * w + clamp(x + sway, 0, w - 1)) * 4, L = (S[s] * 0.35 + S[s + 1] * 0.45 + S[s + 2] * 0.2) / 255; let rim = 9; for (let r = 1; r <= 3 && rim === 9; r++) if (!at(x + sway - r, y) || !at(x + sway + r, y) || !at(x + sway, y - r)) rim = r;
    if (up < 7 && n(x * 1.7, y * 2.2) > 0.32 + up * 0.09) continue;
    let v = 1.1 + L * 3.4 + (rim === 1 ? 1.5 : rim === 2 ? 0.8 : 0) + (n(x, y) - 0.5) * 1.2; if (k > 1) v += clamp((up - line + 5) / 5, 0, 1) * 0.6; if (k === 1 && L < 0.12 && up > 22 && up < 34 && rim > 1) v = 0;
    if (top > -9) v += (top + 9) / 4; const b = pal[clamp(Math.round(v), 0, 5)]; D[i] = b[0]; D[i + 1] = b[1]; D[i + 2] = b[2]; D[i + 3] = 255;
  }
  g.putImageData(I, 0, 0); const y0 = grow < 1 ? 0 : clamp(Math.ceil(feet) + 2, 0, h); if (y0 < h) for (let q = 1; q * w < W; q++) { const E = g.getImageData(q * w, y0, w, h - y0), Z = E.data, o = y0 * w * 4; for (let i = 3; i < Z.length; i += 4) if (!D[i + o]) Z[i] = 0; g.putImageData(E, q * w, y0); }          // (her edges and light are kept beside it: none of those either, where she hasn't formed or where her sword goes into the floor)
}

// ---------------------------------------------------------------- the art
const SIS_TAG = '#7a4ad0', SIS_SMEAR = ['#fffbe8', '#ffd25a', '#f0709a', '#5a2f9a'];
ART.sister = {
  rest: 'idle', poses: SIS_POSES, hz: 60, stroke: ashStroke, ghosts: true, ghostTint: SIS_TAG, face: { x: 0, y: -31 }, hitY: 21, mirror: true,
  live(v, p, t, act, action) {
    const S = GC.ART_S; let L = v.gc; const fl = v.flip ? -1 : 1, up = -(v.lift || 0) + (p.air || 0) * 0.8;
    if (!L || t < L.t - 1e-6 || t - L.t > 0.5) { L = v.gc = { t, x: v.x, up, mem: {}, rig: new GC.Biped(0, 0, 0), fl: 0, w: 0 }; L.rig.snap = true; L.C = null; }
    if (L.C && L.way && L.way !== fl) for (const q of L.C) { q.x = -q.x; q.px = -q.px; } L.way = fl;          // (turned over: her hair is where it was)
    const steps = Math.min(30, Math.floor((t - L.t) * 60 + 1e-6)), x0 = L.x, u0 = L.up, r = L.rig;
    r.t = gcPose(p); r.snap = true;
    const tick0 = () => { r.thU = r.thL = sisAng(p); r.update(1 / 60); }; if (!L.C) { tick0(); }
    for (let i = 1; i <= Math.max(steps, L.C ? 0 : 1); i++) {
      const k = steps ? i / steps : 1; r.x = 0; tick0(); this.hair(L, r.J, p, { x: lerp(x0, v.x, k) * fl, y: -lerp(u0, up, k) });
    }
    L.t += steps / 60; if (steps) { L.x = v.x; L.up = up; }
    const rate = act || p.stOn > 0.5 ? 60 : 20, tick = Math.floor(L.t * rate + 1e-6);
    if (L.tick !== tick || L.rate !== rate || !L.out) { L.tick = tick; L.rate = rate; const f = gcFrameInfo(p, r.J, t, act, L.mem); L.out = { J: r.J, f, t, H: L.C.map(q => ({ x: q.x - L.C[0].x, y: q.y - L.C[0].y })), fl: L.fl, key: rate + ':' + tick + (v.u.sisLit != null ? '|' + v.u.sisLit : '') + (v.u.sisGrow != null ? '|g' + Math.round(v.u.sisGrow * 40) : ''), lit: v.u.sisLit, solid: v.u.sisSolid, cold: v.u.sisCold, grow: v.u.sisGrow }; }
    return L.out;
  },
  // one sixtieth of a second of her hair. at: where her feet are, along the way she faces, and up
  hair(L, J, p, at) {
    const S = GC.ART_S, aS = J.aS, bx = -Math.cos(aS), seg = SIS_L / SIS_N, root = { x: at.x + J.chest.x * S + bx * 1.5, y: at.y - J.chest.u * S };
    if (!L.C) L.C = Array.from({ length: SIS_N + 1 }, (_, i) => ({ x: root.x + bx * 0.5 * i, y: root.y + seg * i, px: root.x + bx * 0.5 * i, py: root.y + seg * i }));
    const C = L.C, dA = L.aS == null ? 0 : aS - L.aS; L.aS = aS; L.w = lerp(L.w, Math.abs(dA) > 1 ? 0 : Math.abs(dA) * 60, 0.2); L.fl = lerp(L.fl, clamp(L.w / 14, 0, 1), 0.25);          // (how fast she is turning: hair and skirt fly out)
    C[0].x = root.x; C[0].y = root.y;
    for (let i = 1; i <= SIS_N; i++) { const q = C[i], u = i / SIS_N, vx = (q.x - q.px) * 0.86, vy = (q.y - q.py) * 0.88; q.px = q.x; q.py = q.y; q.x += vx + (root.x + bx * (3 + 22 * L.fl) * u - q.x) * (0.012 + 0.12 * L.fl); q.y += vy + 0.13 - 0.22 * L.fl * u; }
    for (let k = 0; k < 5; k++) for (let i = 1; i <= SIS_N; i++) { const a = C[i - 1], b = C[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, e = (d - seg) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * 0.5; a.y += dy * e * 0.5; b.x -= dx * e * 0.5; b.y -= dy * e * 0.5; } if (i === 1) { a.x = root.x; a.y = root.y; } if (b.y > -1.5) { b.y = -1.5; b.px = lerp(b.px, b.x, 0.3); } }          // (it lies on the floor when she is low)
  },
  hang(b) { const H = []; for (let i = 0; i <= SIS_N; i++) H.push({ x: b * 0.4 * i, y: SIS_L / SIS_N * i }); return H; },
  draw(p, st, o = {}) {
    const lv = o.live, ghost = !lv && o.tint && o.tint.color === SIS_TAG, J = lv ? lv.J : sisSolve(p), t = lv ? lv.t : o.t != null ? o.t : App.wall || 0, posed = p.stOn > 0.5, pals = SIS_PAL;
    const f = lv ? Object.assign({}, lv.f) : gcFrameInfo(p, J, t, posed, {}); if (!posed || o.noBlade) f.sheathed = 'down'; if (posed) { f.rest = 0; f.hot = true; }
    const dB = f.dB * Math.PI / 4, b = -Math.cos(dB), c = SIS.cur = { st, t, pals, posed, b, H: lv ? lv.H : this.hang(b), fl: lv ? lv.fl : 0, wide: posed ? clamp((Math.abs(p.sLf - p.sRf) - 14) * 0.12, 0, 2.4) : 0, lit: (lv && lv.lit != null ? lv.lit : 1) * (p.lit == null ? 1 : p.lit) };
    let path = null;
    const A = View.F && View.F.act, own = lv && A && A.move && typeof SIS_PATH !== 'undefined' && SIS_PATH[A.move.sis];          // (these moves leave their own light: sister-light.js)
    if (o.smear && !o.noBlade && !own) { const n = 24, E = []; for (let i = 0; i <= n; i++) E.push(this.edge(o.smear.sample ? o.smear.sample(i / n) : poseMix(o.smear.from, p, i / n))); path = s => { const u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i; return E[i].map((q, j) => ({ x: lerp(q.x, E[i + 1][j].x, k), y: lerp(q.y, E[i + 1][j].y, k) })); }; SIS.cur = c; }
    GC.hunterFrame(st, J, pals, f, { tint: o.tint, rim: '#fff0dc', post: (s, h) => {
      if (!posed) { sisSkirt(c); sisCuff(st.hand, { x: st.at.cx + 1, y: st.at.cy - 7 }, pals.R, 0.72); }
      if (Math.sin(f.dH * Math.PI / 4) > -0.3 && !((p.ns || 0) > 0.5)) sisWrap(st, pals.R); sisHairFront(st, c);
      if (!posed) sisHold(st, pals, f.tick);
      else { if (h.nearL && !(f.dB === 6)) sisCuff(st.hand, st.shoulder2 || { x: st.at.cx - (h.L.x - st.at.cx) * 0.1, y: st.at.cy - 6 }, pals.R, 0.66); if (h.nearR && !o.noBlade) sisCuff(st.handAt, st.shoulder, pals.R, 0.7); }
      if (path) prSweep(path, o.smear.tail, SIS_SMEAR, o.smear.seed);
    } });
    if (lv && lv.solid) sisSolid(st, lv.solid, Math.floor(t * 10) + 3, lv.cold || 0, lv.grow == null ? 1 : lv.grow);
    if (p.air) st.oy -= Math.round(p.air * 0.8); if (ghost && p.jy) st.oy -= Math.round(p.jy);
    SIS.cur = null;
  },
  geom(p) {
    const key = GCH.ch.map(c => Math.round((p[c] || 0) * 20)).join() + '|' + Math.round(sisAng(p) * 16), C = SIS.gk = SIS.gk || new Map();
    if (!C.has(key)) { if (C.size > 400) C.clear(); const J = sisSolve(p), st = {}, keep = SIS.cur; SIS.cur = null; GC.hunterFrame(st, J, SIS_PAL, gcFrameInfo(p, J, 0, p.stOn > 0.5, {}), { geom: true }); SIS.cur = keep; C.set(key, { edge: st.edge.map(q => ({ x: q.x, y: q.y })) }); }
    return C.get(key);
  },
  edge(p) { return this.geom(p).edge; },
  shoulder(p) { return { x: 1, y: -33 - (p.jy || 0) }; },
  // standing about: she breathes, rocks on her heels, and every few seconds does something with her hands
  idle(p, t, id, c) { if (p.stOn > 0.5) return; void c; void id; },
};
