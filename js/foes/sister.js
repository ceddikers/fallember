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
// how far behind her neck her hair has to be, d down from it: over her back, then clear of her hips
const sisDrape = (p, d) => (d <= 0 ? 0 : Math.max(0, p.stt) * Math.min(1, d / 8) + 1.5 + Math.min(d, 20) * 0.3 * clamp((15 - p.sth) / 5, 0, 1));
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
  if (lit < 0) return;          // (her afterimages have none: sister-look.js)
  const x = st.at.hx + 7.4, y = st.at.hy + 7, r = 9.6, ring = [], G = SIS_RAMP;
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.06 - i / 14 * 1.12); ring.push({ x: x + Math.cos(a) * r, y: y - Math.sin(a) * r }); }
  if (lit > 0.1) for (let k = 0; k < 7; k++) { const a = Math.PI * (0.98 - k / 6 * 0.96), big = k % 2 ? 0.72 : 1, h = (4.6 * big + Math.sin(t * 8 + k * 2.1) * 0.6) * Math.min(lit, 1.9), w = 1.5 * big + 0.2, c = Math.cos(a), n = Math.sin(a), at = (d, o) => ({ x: x + c * (r + d) - n * o, y: y - n * (r + d) - c * o }), tip = at(h, Math.sin(t * 6 + k) * 0.5); tip.y -= Math.abs(c) * 1.4;
    prPart(); prPoly([at(-0.4, -w), at(h * 0.45, -w * 0.75), tip, at(h * 0.45, w * 0.75), at(-0.4, w)], k % 2 ? G.peach : G.gold, 0.8); }
  prPart(); prChain(ring, ring.map(() => 0.95), lit > 0.4 ? G.gold : G.grey, 0.9);
}
// the skirt goes on after her legs and before her chest and arms (the torso map draws it: sisMaps). It swings the way her hair does and
// stands out in a spin
function sisSkirt(c) {
  const st = c.st, R = c.pals.R, x = st.at.cx - 0.2, y = st.at.cy, sw = clamp(c.H[4].x * 0.35, -3, 3), fl = c.fl, L = (7.6 - fl * 2) * (1 - 0.36 * (c.low || 0)), w = 8 + fl * 3.4 + c.wide, cu = Math.cos(st.at.b * Math.PI / 4), lo = c.low || 0, uR = 4.4 * lo * Math.max(cu, -cu * 0.5), uL = 4.4 * lo * Math.max(-cu, cu * 0.5);          // (uL, uR: her thighs push the hem up, the front one twice as far)
  const ply = (len, wd, Rm, dip) => { const hx = x + sw * (len / L), hy = y + len; prPart(); prPoly([{ x: x - 2.9, y: y + 0.4 }, { x: x + 2.9, y: y + 0.4 }, { x: x + 4.4, y: y + 2 }, { x: hx + wd, y: hy - 1.2 - fl - uR }, { x: hx + wd * 0.5, y: hy + dip - uR * 0.4 }, { x: hx - wd * 0.5, y: hy + dip - uL * 0.4 }, { x: hx - wd - 0.2, y: hy - 1 - fl - uL }, { x: x - 4.6, y: y + 2 }], Rm, 0.5); return [hx, hy]; };
  ply(L, w, SIS_RAMP.frill, 0.5); ply(L - 1.2, w - 0.3, SIS_RAMP.hem, 0.5);
  const [hx, hy] = ply(L - 3, w - 1.1, R.coat, 0.5), g = PK('#ffdc7a'), W = w - 1.1, H = [[-W + 0.4, -1.6 - fl - uL], [-W * 0.5, -0.5 - uL * 0.4], [W * 0.5, -0.5 - uR * 0.4], [W - 0.5, -1.7 - fl - uR]];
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
// (2026-12-28) k: how far it has gone up on her shoulder instead, over behind her back. tap: how far off it again (sister-look.js)
function sisHold(st, pals, tick, noBlade, k = 0, tap = 0) {
  const x = st.at.cx, y = st.at.cy, H = { x: x - 5.4 + 0.6 * k, y: y + 1.2 - 5.4 * k + tap }, E = { x: x - 6.2 - 1.2 * k, y: y - 2.8 + 2.2 * k }, S = st.shoulder, Z = SIS_RAMP.sleeve, A = Math.PI - 0.527 + (1.36 - 0.24 * tap) * k;
  if (!noBlade) GC.hunterSword(H, { x: H.x + Math.cos(A) * 24.87, y: H.y + Math.sin(A) * 25.02 }, pals, false, tick);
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
// (2026-12-28, the user: "it can feel like shes stretching instead of moving") her legs are 8 and 8 long, and a foot further off than that was at the end of a dead straight leg. It comes in until her knee
// bends. Sat on the floor she has them out in front of her as she likes
const SIS_LEG = 14.4, SIS_PUSH = 15.4;          // (SIS_PUSH: the one behind her, which pushes, may be nearly straight)
function sisKnees(p) { if (p.sth < 5 && p.sLf - p.stf > 8 && p.sRf - p.stf > 8) return p; for (const s of ['sL', 'sR']) { const d = p[s + 'f'] - p.stf, m = Math.sqrt(Math.max(9, (d < 0 ? SIS_PUSH * SIS_PUSH : SIS_LEG * SIS_LEG) - (p.sth - 2.1 - p[s + 'u']) ** 2)); if (Math.abs(d) > m) p[s + 'f'] = p.stf + Math.sign(d) * m; } return p; }
// into a cut her whole body goes at one speed, faster and faster, and only the blade comes a little after it. (Ash's own, ashStroke, has his feet there first and his hands last: she is too tall and too thin for that)
function sisStroke(from, to, t) {
  const e = t ** 1.5, edge = t * t, p = poseMix(from, to, e), arc = Math.sin(Math.PI * e) * Math.min(1, Math.abs(to.bPitch - from.bPitch) / 2), lift = Math.sin(Math.PI * e) * 3;
  if (from.adv !== undefined) p.adv = lerp(from.adv, to.adv, edge); p.bPitch = lerp(from.bPitch, to.bPitch, edge); p.bYaw = lerp(from.bYaw, to.bYaw, edge) + lerp(from.twist, to.twist, edge) - p.twist;
  p.hRf += 5 * arc; p.hLf += 4 * arc; p.hRu += 10 * arc; p.hLu += 8 * arc;          // (a high cut clears her head)
  if (Math.abs(to.sLf - from.sLf) > 4) p.sLu += lift; else if (Math.abs(to.sRf - from.sRf) > 4) p.sRu += lift; return p;          // (a step, not a slide)
}
const sisBlend = (from, to, t, k) => (k.ease === 'in' ? sisStroke(from, to, t) : ashBlend(from, to, t, k));
const SIS_POSES = {};
// (2026-12-28, the user: "cute but powerful") under the hair and the skirt she was lying nearly flat in every low pose: her chest is only 8 over her hips and leaned up to 18 forward, and her front leg was folded away
// under the skirt. Her hips come up half the way to standing and her chest no further over than it can go, so there is a bent knee in front, a leg pushing behind and her head up. Sat, kneeling or sliding (low: 1) she is as she was
const sisUp = ([f, h, t]) => [f, h < 13 ? h + (13 - h) * 0.72 : h, Math.sign(t) * 6.5 * (1 - Math.exp(-Math.abs(t) / 6.5))];
const sisPose = (n, a, x = {}) => { const low = x.low || (a[0][1] < 5 && a[1][0] > 8 && a[1][1] > 8); if (x.low) { x = Object.assign({}, x); delete x.low; } SIS_POSES[n] = sisKnees(gcFlat(ashPose(...(low ? a : [sisUp(a[0]), ...a.slice(1)])), Object.assign({ adv: 1, fl: 1, jy: 0, roll: 0, hd: 0, ns: 0, hx: 0, lit: 1 }, x))); };
{
  SIS_POSES.idle = gcFlat(GC.PP.guard, { lunge: 0, rest: 1, stOn: 0, face: 1, fl: 1, jy: 0, roll: 0, hd: 0, ns: 0, hx: 0, lit: 1 }); SIS_POSES.home = SIS_POSES.idle; SIS_POSES.ready = SIS_POSES.idle;
  const H = { adv: 0, face: 1 }, P = sisPose;
  P('up', [[0, 15, 0], [4, -4], [-6, 9, 46], [-2.75, -0.42], 0.1, [7, -8, 58]], H);
  P('bounce', [[0, 13, 1], [4, -4], [-6, 9, 44], [-2.75, -0.36], 0.15, [8, -8, 60]], H);
  P('hopA', [[0, 15, -1], [3, -5, 3, 4], [-7, 10, 50], [-2.8, -0.2], 0.1, [9, -10, 66]], Object.assign({}, H, { jy: 6 }));
  P('hurt', [[-5, 12, -7], [8, -8], [6, 16, 56], [-1.2, -0.3], 0.5, [12, -14, 78]], { adv: 0, face: 1 });
  P('guard', [[-3, 12, -3], [8, -8], [15, 6, 70], [-0.8, 1.15], 0.35, [10, -2, 64]], { adv: 0, face: 1 }); SIS_POSES.braced = SIS_POSES.guard;
  P('kneel', [[0, 5, 3], [9, -9], [16, 8, 40], [0.2, -1.2], 0, [8, -8, 34]], { adv: 0, face: 1, low: 1 });
  // running: two strides, the sword streaming behind her
  P('runA', [[3, 12, 9], [15, -14, 0, 8], [-13, 9, 58], [-2.95, 0.05], 0.55, [17, -9, 72]], { jy: 1 });
  P('runB', [[3, 13, 9], [-12, 12, 9, 0], [-12, 9, 60], [-2.9, 0.1], 0.35, [2, -12, 62]], { jy: 2 });
  P('dash', [[4, 9, 13], [15, -16, 3, 7], [-14, 9, 56], [-3.0, 0.02], 0.6, [18, -10, 70]], { jy: 3 });
  P('skid', [[-5, 9, -6], [13, -8], [-8, 10, 56], [-2.7, 0.2], 0.4, [15, -12, 80]]);
}
Object.defineProperty(SIS_POSES, '_blend', { value: sisBlend }); Object.defineProperty(SIS_POSES, '_who', { value: 'sister' });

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

// (2026-12-28) all of her fire (k 1): she is drawn in fire's own colors, face, hair, dress and boots, so there is somebody in there. Then her edges come alight: the
// outline is rose and amber, it licks upward off whatever faces up, her feet and the ends of her hair never quite finish. It was one gold shape with the light of her in it
const SIS_FIREPAL = Object.assign({}, SIS_PAL, {
  hair: ['#d05a2a', '#f08c36', '#ffb04a', '#ffcf78', '#ffeeb4'], streak: ['#ffd470', '#ff9a4a'], skin: ['#ff9c62', '#ffdca4', '#fff2d0'], eye: '#3c0a2c', iris: '#8c1840', shirt: ['#ffd890', '#ffffff'], edgeGlow: '#ff8a3a',
  coat: ['#5c0f36', '#8c1c42', '#bc3248', '#e2564a', '#ff9458'], lining: ['#5c0f36', '#a82848'], trim: ['#ffb648', '#fff0b0'], leather: ['#a82848', '#f07048'], belt: '#5c0f36', buckle: '#fffbe4',
  scarf: ['#f09a34', '#ffd66a', '#fff6cc'], legs: ['#4c0c32', '#741a3e', '#a02c46'], boots: ['#74183c', '#b03046', '#ec6446'], plate: ['#74183c', '#b03046', '#ec6446', '#ff9a5a'],
  steel: ['#c8446c', '#ffae40', '#fff2c4', '#ffffff'], guard: ['#a82848', '#f0823a', '#ffe08a'], grip: '#8c1c42',
}); delete SIS_FIREPAL.chars; delete SIS_FIREPAL.R; if ('swap' in SIS_FIREPAL) delete SIS_FIREPAL.swap;
const SIS_FIRESET = (() => {
  const H = [SIS_FIREPAL.hair, ['#b83244', '#e05c3c', '#fa8640', '#ffae58', '#ffd488'], ['#7a1a4c', '#a82c56', '#d44658', '#f07050', '#ffa45a']].map(r => r.map(hexRGB));
  return { tone: [0, 1].map(a => Array.from({ length: 9 }, (_, f) => H[a].map((q, i) => packRGB(...q.map((v, k) => Math.round(v + (H[a + 1][i][k] - v) * f / 8)))))), ramp: { sleeve: sisR(['#8c1c42', '#cc4048', '#f07840', '#ffc070']), gold: sisR(['#e8702a', '#ffbe50', '#ffe88e', '#fffdf0']), peach: sisR(['#c8344a', '#ff8a4a', '#ffbe70', '#ffeab0']), hem: sisR(['#f08a34', '#ffb850', '#ffdc80', '#fff6cc']), frill: sisR(['#ffb850', '#ffe08a', '#fff6cc', '#ffffff']) } };
})();
function sisInFire(f) { const T = [SIS_TONE[0], SIS_TONE[1]], R = Object.assign({}, SIS_RAMP); SIS_TONE[0] = SIS_FIRESET.tone[0]; SIS_TONE[1] = SIS_FIRESET.tone[1]; Object.assign(SIS_RAMP, SIS_FIRESET.ramp); try { return f(); } finally { SIS_TONE[0] = T[0]; SIS_TONE[1] = T[1]; Object.assign(SIS_RAMP, R); } }
function sisAblaze(st, tick, cold, grow) {
  const c = st.c, W = c.width, w = st.w, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), D = I.data, S = D.slice(), feet = -st.oy, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && S[(y * w + x) * 4 + 3] > 40;
  const nz = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); }, ice = L => { const v = clamp(L * 5.4, 0, 4.99), i = Math.floor(v), k = v - i; return SIS_CRGB[i].map((q, j) => lerp(q, SIS_CRGB[i + 1][j], k)); };
  const LICK = ['#fff2c4', '#ffc24a', '#f0823a', '#c8446c'].map(hexRGB), RIM = ['#a82850', '#d84a48', '#f8883c'].map(hexRGB), set = (i, q, L) => { if (cold > 0) { const z = ice(L); q = q.map((v, j) => lerp(v, z[j], cold)); } D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, up = feet - y, top = grow < 1 ? up - grow * 58 - nz(x / 3, tick * 0.5, 3) * 10 + 6 : -99; D[i + 3] = 0; if (top > 0) continue;
    const low = clamp(1 - up / 16, 0, 1), sx = x + Math.round((nz(y / 3.5, tick * 0.45, 7) - 0.5) * 3 * low);
    if (!on(sx, y)) {          // (a tongue of it: how high it stands off whatever is under it)
      let d = 0; for (let k = 1; k <= 5; k++) if (on(sx, y + k)) { d = k; break; } if (!d || on(sx, y + d) && !on(sx, y + d + 2)) continue; const H = 5.6 * nz(x / 1.9, tick * 0.42 + y * 0.12, 11) - 1.7; if (d > H) continue; const q = clamp(Math.floor(d / Math.max(1, H) * 4), 0, 3); set(i, LICK[q], 0.9 - q * 0.17); continue;
    }
    const o = (y * w + sx) * 4, L = (S[o] * 0.35 + S[o + 1] * 0.45 + S[o + 2] * 0.2) / 255, edge = !on(sx - 1, y) || !on(sx + 1, y) || !on(sx, y - 1) || !on(sx, y + 1);
    if (up < 6 && nz(x / 1.7, y / 1.5 + tick * 0.5, 17) < 0.52 - up * 0.075) continue;
    if (edge || L < 0.13) { const v = nz(x / 3, y / 3 + tick * 0.3, 19) * 2.2 + (edge ? 0.5 : -0.4); set(i, RIM[clamp(Math.floor(v), 0, 2)], 0.3 + 0.1 * v); if (!edge && L < 0.13) { const e = 0.62; D[i] *= e; D[i + 1] *= e * 0.8; D[i + 2] *= e; } continue; }
    // (light goes up through her in slow bands)
    const b = nz(x / 6, y / 5 + tick * 0.22, 23), m = b > 0.66 ? 1.09 : b < 0.3 ? 0.9 : 1; set(i, [Math.min(255, S[o] * m), Math.min(255, S[o + 1] * m), Math.min(255, S[o + 2] * (2 - m))], L * m);
    if (top > -8) { const k = (top + 8) / 8; D[i] = lerp(D[i], 255, k); D[i + 1] = lerp(D[i + 1], 246, k); D[i + 2] = lerp(D[i + 2], 214, k); }
  }
  g.putImageData(I, 0, 0); const y0 = grow < 1 ? 0 : clamp(Math.ceil(feet) + 2, 0, h); if (y0 < h) for (let q = 1; q * w < W; q++) { const E = g.getImageData(q * w, y0, w, h - y0), Z = E.data, o = y0 * w * 4; for (let i = 3; i < Z.length; i += 4) if (!D[i + o]) Z[i] = 0; g.putImageData(E, q * w, y0); }          // (as in sisSolid)
}

// ---------------------------------------------------------------- the art
const SIS_TAG = '#7a4ad0', SIS_SMEAR = ['#fffbe8', '#ffd25a', '#f0709a', '#5a2f9a'];
ART.sister = {
  rest: 'idle', poses: SIS_POSES, hz: 60, stroke: sisStroke, ghosts: true, ghostTint: SIS_TAG, face: { x: 0, y: -31 }, hitY: 21, mirror: true,
  live(v, p, t, act, action) {
    const S = GC.ART_S; let L = v.gc; const fl = v.flip ? -1 : 1, up = -(v.lift || 0) + (p.air || 0) * 0.8;
    if (!L || t < L.t - 1e-6 || t - L.t > 0.5) { L = v.gc = { t, x: v.x, up, mem: {}, rig: new GC.Biped(0, 0, 0), fl: 0, w: 0 }; L.rig.snap = true; L.C = null; }
    if (L.C && L.way && L.way !== fl) for (const q of L.C) { q.x = -q.x; q.px = -q.px; } L.way = fl;          // (turned over: her hair is where it was)
    const steps = Math.min(30, Math.floor((t - L.t) * 60 + 1e-6)), x0 = L.x, u0 = L.up, r = L.rig;
    if (L.C && v.gustS && v.gustS !== L.gs) { L.gs = v.gustS; for (let i = 1; i <= SIS_N; i++) { const u = i / SIS_N; L.C[i].px -= fl * v.gustS.dir * 3.6 * v.gustS.f * u; L.C[i].py += 1.6 * v.gustS.f * u; } }          // (the wind of somebody else's blow)
    if (L.C && p.toss > 0.2 && steps) for (let i = 2; i <= SIS_N; i++) { const u = i / SIS_N; L.C[i].px += 0.4 * p.toss * u * steps; L.C[i].py += 0.34 * p.toss * u * steps; }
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
    if (p.stOn > 0.5) for (let i = 1; i <= SIS_N; i++) { const q = C[i], m = sisDrape(p, q.y - root.y) * Math.abs(bx), w = Math.sign(bx) * (q.x - root.x); if (w < m) { const k = (m - w) * 0.3 * Math.sign(bx); q.x += k; q.px += k * 0.8; } }          // (it lies down her back and falls behind her: it hung in front of her legs like a tent)
    for (let i = 1; i <= SIS_N; i++) { const a = C[i - 1], b = C[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = seg * 1.03; if (d > m) { b.x = a.x + dx * m / d; b.y = a.y + dy * m / d; } }          // (and it is as long as it is, however fast she goes: it was drawn up to two and a half times that)
  },
  hang(b, p) { const H = [{ x: 0, y: 0 }], seg = SIS_L / SIS_N; for (let i = 1; i <= SIS_N; i++) { const a = H[i - 1], y = a.y + seg, x = p && p.stOn > 0.5 ? b * Math.max(0.4 * i, sisDrape(p, y)) : b * 0.4 * i, l = Math.hypot(x - a.x, seg); H.push({ x: a.x + (x - a.x) * seg / l, y: a.y + seg * seg / l }); } return H; },
  draw(p, st, o = {}) {
    if (o.live && o.live.solid === 1 && !o.fire) return sisInFire(() => this.draw(p, st, Object.assign({}, o, { fire: true })));
    const lv = o.live, ghost = !lv && o.tint && o.tint.color === SIS_TAG, J = lv ? lv.J : sisSolve(p), t = lv ? lv.t : o.t != null ? o.t : App.wall || 0, posed = p.stOn > 0.5, pals = o.fire ? SIS_FIREPAL : SIS_PAL;
    const f = lv ? Object.assign({}, lv.f) : gcFrameInfo(p, J, t, posed, {}); if (!posed || o.noBlade) f.sheathed = 'down'; if (posed) { f.rest = 0; f.hot = true; } if (p.shut > 0.55) f.blink = true; if (p.tilt || p.nodd) f.swing = [f.swing[0] + 8 * Math.round(p.tilt || 0), f.swing[1] + Math.round(p.nodd || 0)];          // (tilt: her head on one side)
   
    const dB = f.dB * Math.PI / 4, b = -Math.cos(dB), c = SIS.cur = { st, t, pals, posed, b, H: lv ? lv.H : this.hang(b, p), fl: lv ? lv.fl : 0, wide: posed ? clamp((Math.abs(p.sLf - p.sRf) - 14) * 0.12, 0, 2.4) : 0, low: posed ? clamp((14 - p.sth) / 6, 0, 1) * clamp((Math.abs(p.sLf - p.sRf) - 8) / 10, 0, 1) : 0, lit: (lv && lv.lit != null ? lv.lit : 1) * (p.lit == null ? 1 : p.lit) };
    let path = null;
    const A = View.F && View.F.act, own = lv && A && A.move && typeof SIS_PATH !== 'undefined' && SIS_PATH[A.move.sis];          // (these moves leave their own light: sister-light.js)
    if (o.smear && !o.noBlade && !own) { const n = 24, E = []; for (let i = 0; i <= n; i++) E.push(this.edge(o.smear.sample ? o.smear.sample(i / n) : poseMix(o.smear.from, p, i / n))); path = s => { const u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i; return E[i].map((q, j) => ({ x: lerp(q.x, E[i + 1][j].x, k), y: lerp(q.y, E[i + 1][j].y, k) })); }; SIS.cur = c; }
    GC.hunterFrame(st, J, pals, f, { tint: o.tint, rim: '#fff0dc', post: (s, h) => {
      if (!posed) { sisSkirt(c); sisCuff(st.hand, { x: st.at.cx + 1, y: st.at.cy - 7 }, pals.R, 0.72); }
      if (Math.sin(f.dH * Math.PI / 4) > -0.3 && !((p.ns || 0) > 0.5)) sisWrap(st, pals.R); sisHairFront(st, c);
      if (!posed) sisHold(st, pals, f.tick, o.noBlade, p.sho || 0, p.shoT || 0);
      else { if (h.nearL && !(f.dB === 6)) sisCuff(st.hand, st.shoulder2 || { x: st.at.cx - (h.L.x - st.at.cx) * 0.1, y: st.at.cy - 6 }, pals.R, 0.66); if (h.nearR && !o.noBlade) sisCuff(st.handAt, st.shoulder, pals.R, 0.7); }
      if (path) prSweep(path, o.smear.tail, SIS_SMEAR, o.smear.seed);
    } });
    if (o.fire) sisAblaze(st, Math.floor(t * 12) + 3, lv.cold || 0, lv.grow == null ? 1 : lv.grow); else if (lv && lv.solid) sisSolid(st, lv.solid, Math.floor(t * 10) + 3, lv.cold || 0, lv.grow == null ? 1 : lv.grow);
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
