'use strict';
// PLAN 69, step 1, second round (2026-12-22, the user on the first three looks: "i want her to be cute"). The same skeleton and
// the same three settings of how solid she is (tools/sister-concept.js, loaded first), a new body: a round open face with both
// eyes and a blush, her chin in a big soft scarf, a short swinging coat over a cream frill, tall boots. Three heads of hair:
//   siD  The Candle: short and fluffy, one curl on top that burns like a wick
//   siE  The High Tail: a ribbon, a high tail, the end of it burning
//   siF  The Twin Tails: two tails, two flames
// Letters used differently here: x blush, X the light in her eyes, u U cream.
const CU_HEAD = {
  // short and fluffy: a parted fringe, one lock down each cheek, the ends kicking out at her jaw
  D: {
    SE: ['.....4....4.....', '...4.4434.44.4..', '...445554454443.', '.44455545545543.', '..4555455455444.', '4.45545545544443', '3445455445544343', '.444544545444344', '3434544445434432', '.434S434S3S43433', '3343SS3SSSSS3432', '.243SeeSSSeeS33.', '3233SeiSSSeiS322', '.232SXiSSSXiS232', '2321axSSSSSxa32.', '.32..aSSSSSa.232', '2.1...aaaaa...2.', '................'],
    E: ['....4....4......', '..4.4434.44.4...', '..445554454443..', '44455545545543..', '.455545545544443', '4.45455445545443', '3445545544544343', '.454454455445344', '3444544454344S3.', '.4434534344SSS..', '3344433S34SSSS..', '.343432SSSSeeS..', '3233432SSSSeiS..', '.223321SSSSXiS..', '232232.axSSSSa..', '.321....aSSSa...', '2.1......aaa....', '................'],
  },
  // tied up: the same fringe, two long locks in front of her ears, the back of her neck clear
  T: {
    SE: ['......3433......', '....344544433...', '...34455454443..', '..3445545545443.', '.34455455445443.', '.344545545544443', '.44545544554434.', '.44454454544434.', '.43454444543443.', '.434S434S3S4343.', '.343SS3SSSSS343.', '.343SeeSSSeeS33.', '.233SeiSSSeiS32.', '.232SXiSSSXiS23.', '.232axSSSSSxa23.', '.2.2.aSSSSSa.32.', '...2..aaaaa..2..', '................'],
    E: ['.....3433.......', '...344544433....', '..34455454443...', '.3445545545443..', '.4455455445444..', '.45445544554443.', '.4454554455444..', '.444545445445...', '..4354445434S...', '..3443534344SS..', '...3433S34SSSS..', '...343SSSSSeeS..', '...243SSSSSeiS..', '...233SSSSSXiS..', '...232.xSSSSa...', '...2.2..aSSSa...', '.....2...aaa....', '................'],
  },
};
const CU_TORSO = {
  SE: ['..............', '....kKKKk.....', '...pqKJKqp....', '..pqrGtGrqp...', '..pqrtGtrqp...', '..pqrtGtrqp...', '...pqrGrqp....', '...pqrGrqp....', '...lLLyLLl....', '..pqrtttrqp...', '.pqrrtttrrqp..', '..............', '..............', '..............', '..............', '..............'],
  E: ['..............', '.....kKKk.....', '....pqKJq.....', '...pqrrtGp....', '...pqrrtGp....', '...pqrrtGp....', '....pqrtGp....', '....pqrtGp....', '....lLLLyl....', '...pqrrttqp...', '..pqqrrttrqp..', '..............', '..............', '..............', '..............', '..............'],
};
const CU_PAL = {
  hair: ['#4e4470', '#7a6ea2', '#a99ecb', '#d3cce9', '#f6f3ff'], streak: ['#f59a94', '#ffffff'], skin: ['#c07a6c', '#f0bd9c', '#ffe6cf'], eye: '#3a2148', iris: '#8a62d8',
  coat: ['#24143a', '#3b2558', '#5a3c80', '#8260ac', '#b393d6'], trim: ['#c08a34', '#ffd878'], shirt: ['#cdbfae', '#fff6e8'], leather: ['#5a3020', '#a8683a'], belt: '#3a2018', buckle: '#ffe08a',
  scarf: ['#8e1a2c', '#dc3a40', '#ff7a68'], legs: ['#1c1428', '#322544', '#4c3b62'], boots: ['#4a2418', '#86482a', '#bd7444'], scarfEnds: [[1.7, 0.8, 1.5], [-1.1, 1.0, 1.7]], plate: ['#2a1810', '#6a3a22', '#a8683a', '#bd7444'],
};
const cuMaps = h => Object.assign({}, HERO_GC_MAPS, { head: Object.assign({}, HERO_GC_MAPS.head, CU_HEAD[h], { tag: 'cu' + h }), torso: Object.assign({}, HERO_GC_MAPS.torso, CU_TORSO) });
// the short coat: it flares from the belt, a gold edge along the hem and a cream frill showing under it
function cuSkirt(st, J, pals, o) {
  const x = st.at.cx, y = st.at.cy, sw = clamp((J.scarf[J.scarf.length - 1].x - J.scarf[0].x) * GC.ART_S * 0.25, -6, 2), L = o.len || 6.6, w = o.w || 7.2, hx = x + sw * 0.35, hy = y + L, R = pals.R;
  const F = { d: PK('#a8947e'), m: PK('#e2d3bf'), l: PK('#fff6e8'), h: PK('#ffffff'), sep: PK('#6a5448'), rgb: hexRGB('#e2d3bf') };
  prPart(); prPoly([{ x: x - 4, y: y + 3 }, { x: x + 4, y: y + 3 }, { x: hx + w, y: hy + 0.6 }, { x: hx + w * 0.55, y: hy + 1.9 }, { x: hx, y: hy + 1.2 }, { x: hx - w * 0.55, y: hy + 2 }, { x: hx - w - 0.4, y: hy + 0.6 }], F, 0.5);
  prPart(); prPoly([{ x: x - 4.6, y: y - 0.2 }, { x: x + 4.6, y: y - 0.2 }, { x: x + 5.6, y: y + 3 }, { x: hx + w + 0.6, y: hy - 1 }, { x: hx + w * 0.5, y: hy + 0.2 }, { x: hx, y: hy - 0.6 }, { x: hx - w * 0.5, y: hy + 0.3 }, { x: hx - w - 0.9, y: hy - 1 }, { x: x - 5.6, y: y + 3 }], R.coat, 0.6);
  const g = PK('#ffd878'), g2 = PK('#c08a34');
  for (const q of [-0.5, 0.05, 0.55]) prLine({ x: x + q * 6, y: y + 2.4 }, { x: hx + q * w * 1.15, y: hy - 1.8 }, q < 0 ? R.coat.sep : R.coat.d, true);
  const H = [[-w - 0.6, -1.4], [-w * 0.5, -0.2], [0, -1], [w * 0.5, -0.3], [w + 0.4, -1.4]];
  for (let i = 0; i < 4; i++) prLine({ x: hx + H[i][0], y: hy + H[i][1] }, { x: hx + H[i + 1][0], y: hy + H[i + 1][1] }, i === 0 || i === 3 ? g2 : g, true);
}
// her chin sits in it: a fat roll of scarf round the neck, wider than her jaw
function cuWrap(st, pals) {
  const x = st.at.hx + 8, y = st.at.hy + 18.6, R = pals.R.scarf, hi = PK('#ff9a86');
  prPart(); prEll({ x: x - 3.4, y: y + 0.7 }, 3.0, 1.9, R); prEll({ x: x + 3.0, y: y + 0.6 }, 2.8, 1.8, R); prEll({ x: x + 0.1, y: y + 1.1 }, 4.0, 1.8, R);
  prLine({ x: x - 4, y: y + 1.2 }, { x: x + 1, y: y + 2.2 }, R.d, true); prLine({ x: x - 4.6, y: y - 0.6 }, { x: x - 2.4, y: y - 0.4 }, hi, true); prLine({ x: x + 1.4, y: y + 0.1 }, { x: x + 3.4, y: y - 0.3 }, hi, true);
}
const cuFire = (x, y, r, t) => {          // a small flame with a round foot: her wick, and nothing else in the game is this shape
  const F = GCH_R(['#c2501e', '#ff9a3c', '#ffd878', '#fffbe8']), s = Math.sin(t * 9) * 0.7, k = 1 + Math.sin(t * 13 + 1) * 0.12;
  prPart(); prPoly([{ x: x - r, y: y - r * 0.4 }, { x: x - r * 0.5, y: y - r * 1.6 }, { x: x + s, y: y - r * 3.4 * k }, { x: x + r * 0.6, y: y - r * 1.5 }, { x: x + r, y: y - r * 0.4 }, { x: x + r * 0.5, y: y + r * 0.5 }, { x: x - r * 0.5, y: y + r * 0.5 }], F, 0.8); prDot({ x, y: y - r * 0.4 }, PK('#fffbe8')); prDot({ x, y: y - r * 0.4 - 1 }, PK('#fffbe8'));
};
const CU_HAIR = {
  D: (st, J, t) => {
    const x = st.at.hx + 8, y = st.at.hy, H = GCH_R(['#a99ecb', '#d3cce9', '#f6f3ff', '#ffffff']);
    const w = Math.sin(t * 2.2) * 0.5;          // (the curl springs a little)
    prPart(); prChain([{ x: x + 0.6, y: y + 1 }, { x: x - 0.6, y: y - 0.8 }, { x: x + 0.2 + w * 0.5, y: y - 2.4 }, { x: x + 2 + w, y: y - 2.7 }], [1.1, 1, 0.8, 0.6], H, 0.8);
    cuFire(x + 3 + w, y - 2.9, 1.3, t);
  },
  E: (st, J, t, far) => { siHair(st, J, { burn: 0.6, lift: 3, S: [[-6, 3, 11, 17, 2.1], [-6, 3.4, 8, 20, 2.2], [-6, 3, 13, 13, 1.7]] }); cuBow(st.at.hx + 8 - 6.4, st.at.hy + 3, J); },
  F: (st, J, t) => { cuTail(st, J, 7, 5, 1, t); cuTail(st, J, -7, 4.5, -1, t); cuBow(st.at.hx + 8 - 6.4, st.at.hy + 4.4, J); cuBow(st.at.hx + 8 + 6.6, st.at.hy + 5, J, 0.75); },
};
// one of the two tails: up and out from the bow, then down, fat in the middle, burning from half way
function cuTail(st, J, sx, sy, sd, t) {
  const x = st.at.hx + 8 + sx, y = st.at.hy + sy, sw = clamp((J.scarf[J.scarf.length - 1].x - J.scarf[0].x) * GC.ART_S * 0.25, -7, 2), n = 8, P = [], W = [], near = sd < 0;
  for (let i = 0; i <= n; i++) { const u = i / n; P.push({ x: x + sd * (near ? 6.5 : 3.6) * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.55) + sw * u * (near ? 0.6 : 0.3) + Math.sin(t * 3 + u * 5 + sd) * 0.6 * u, y: y - 2.6 * Math.sin(Math.min(1, u * 3) * Math.PI) + (near ? 19 : 17) * Math.pow(u, 1.5) }); W.push((near ? 2.5 : 1.8) * (0.55 + 0.75 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.6)) * (1 - Math.pow(u, 2.6)) + 0.45); }
  const H = near ? GCH_R(['#5c5080', '#a99ecb', '#d3cce9', '#f6f3ff']) : GCH_R(['#3e3560', '#7a6ea2', '#a99ecb', '#d3cce9']), F = near ? GCH_R(['#c2501e', '#ff9a3c', '#ffd878', '#fffbe8']) : GCH_R(['#8a2a1c', '#e2662a', '#ffb04c', '#ffe6a4']);
  prPart(); prChain(P.slice(0, 6), W.slice(0, 6), H, 0.8); prLine(P[1], P[4], H.d, true); prPart(); prChain(P.slice(5), W.slice(5).map(v => v + 0.25), F, 0.8); prPart(); prChain([P[5], { x: P[6].x + sd * 2.4, y: P[6].y + 0.6 }, { x: P[7].x + sd * 3, y: P[7].y - 1 }], [1.2, 0.9, 0.4], F, 0.8);
}
function cuBow(x, y, J, k = 1) {
  const R = { d: PK('#8e1a2c'), m: PK('#dc3a40'), l: PK('#ff7a68'), h: PK('#ffb0a0'), sep: PK('#5a0e1a'), rgb: hexRGB('#dc3a40') };
  prPart(); prPoly([{ x, y }, { x: x - 3.6 * k, y: y - 2.6 * k }, { x: x - 3.8 * k, y: y + 0.8 * k }], R, 0.8); prPart(); prPoly([{ x, y }, { x: x + 2.4 * k, y: y - 3.2 * k }, { x: x + 3.2 * k, y: y - 0.4 * k }], R, 0.8); prPart(); prEll({ x, y }, 1.1, 1.1, R);
}
// standing with the sword held behind her in both hands, leaning in to look at you
const CU_IDLE = gcFlat(GC.PP.guard, { lunge: 0, rest: 1, stOn: 0, face: 1, fl: 1 });
const CU_LEAN = gcFlat(ashPose([-1, 15, 2], [3, -1], [-11, 4, 52], [Math.PI, 0.7], 0, [-9, -3, 52]), { adv: 0, face: 1, fl: 1 });
const CU_ACT = gcFlat(ashPose([8, 14, 3], [17, -13, 0, 3], [31, 8, 57], [0, 0.5], -0.5, [-15, -14, 74]), { adv: 0, face: 1, fl: 1 });
function cuLook(k, h, head) {
  const mk = (id, rest, sol) => { const pals = siPal(Object.assign({ maps: cuMaps(head) }, CU_PAL)); let patched = false;
    ART[id] = Object.assign(Object.create(ART.heroGC), { rest: 'idle', poses: Object.assign({}, GCH.poses, { idle: rest, home: rest, ready: rest }), mirror: true, idle() {}, live: null,
      draw(p, st, o = {}) { const J = gcSolve(p), t = App.wall || 1.2, go = () => GC.hunterFrame(st, J, pals, gcFrameInfo(p, J, t, p.stOn > 0.5, {}), { rim: '#fff0d8', post: () => {
        cuSkirt(st, J, pals, {}); if (st.hand && p.stOn < 0.5) { prPart(); prEll(st.hand, 1.3, 1.3, pals.R.hand); } cuWrap(st, pals); CU_HAIR[h](st, J, t); } });
      go(); if (!patched) { patched = true; const c = GCH_R; pals.R.bracer = c(['#c08a34', '#e8dcc8', '#fff6e8', '#ffffff']); go(); } if (sol) siSolid(st, sol, Math.floor(t * 10) + 3); } });
    KITS[id] = Object.assign({}, KITS.siA, { art: id }); };
  mk(k, CU_IDLE); mk(k + 'l', CU_LEAN); mk(k + 's', CU_ACT);
  for (const s of [1, 2, 3]) { mk(k + s, CU_IDLE, s); mk(k + s + 's', CU_ACT, s); }
}
cuLook('siD', 'D', 'D'); cuLook('siE', 'E', 'T'); cuLook('siF', 'F', 'T');
