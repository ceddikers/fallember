'use strict';
// THE MAGISTRATE's body (plan 56, step 14): the secret boss of area 3 act 2, the last officer of a court that was torn off the
// mountain with the ground it stood on. Look B, "the Bailiff", picked by the user from tools/magistrate-concept.js (the other
// two looks are kept there): broad, dark robes over old armour, a ring of keys, his three stone tablets carried on a pack frame,
// and a maul with a square stone head on a handle as long as he is tall.
// Head and torso in pixel letters; arms, legs, robe, frame, tablets, maul, keys and book in code. The robe's tail, the hung
// tablet and the keys are simulated, so they trail every move and settle late. Old gold is the one accent. No mouth.
//
// Facing the party (+x): the stage shows him mirrored. Extra channels:
//   face  0 open · 1 hurt · 2 looking down, reading · 3 shut · 4 looking up
//   THE MAUL is an object with a place of its own, and the hands go to it, so it never jumps:
//   mx my ma  the middle of its stone head and the way its handle runs from there, degrees (-90 straight up), on the floor he stands on
//   mh    0: it is where mx my say (stood on the floor)  1: it hangs from the near hand, at the same angle
//   gp    how far along the handle the near hand grips          gn two   the near and the far hand on the handle (0..1)
//   bo    the book in his far hand: 0 put away · 1 shut · 2 open          pg  a page turning (0..1)          fg  a finger raised (0..1)
//   t1 t2 t3  each tablet: 0 on the pack frame · 1 laid flat on the pile he sits on          lt  their letters lit (0..1, one by one)
//   sit   sat on the pile          sx  how far back his hips are from his place (ff and fb stay where they are on the floor)

const MJ_PAD = (rows, w = 24) => rows.map(r => (r + '.'.repeat(w)).slice(0, w));
const MJ = { hip: 21, sh: 16, thigh: 10, shin: 11, headUp: 33,
  pal: { G: '#ad8738', g: '#76551c', Y: '#dcbe72', h: '#160f0c', H: '#3c2a20', J: '#66503f', a: '#4a3028', s: '#8e6a58', S: '#bc9a84', T: '#dcc0a8', e: '#0a0608',
    i: '#c9a24a', l: '#241612', c: '#0d0a10', C: '#1f1820', d: '#392d37', D: '#594751', E: '#766069', k: '#0c0d10', I: '#59606e', L: '#a2aab8', b: '#160d08', B: '#523620' },
  ramps: {
    robe: ['#0d0a10', '#251c26', '#43343f', '#6e5864'], robeF: ['#07060a', '#15121b', '#262130', '#3c354a'], gold: ['#3a2808', '#76551c', '#ad8738', '#dcbe72'],
    writ: ['#33241d', '#624f41', '#86705a', '#b09674'], stone: ['#2c2a28', '#544f4a', '#827b73', '#b8afa2'], stoneF: ['#201e1d', '#3c3834', '#5c5751', '#847c72'], iron: ['#101218', '#2e323c', '#59606e', '#a2aab8'],
    wood: ['#1c100a', '#3a2416', '#5a3a22', '#84603c'], leather: ['#160d08', '#33200f', '#523620', '#7a5634'], glove: ['#1c120c', '#402a1a', '#6a4a30', '#96704c'], paper: ['#6e6250', '#a8987c', '#c8ba9a', '#e2d6ba'], skin: ['#6a4838', '#a27c66', '#c8a68e', '#e4ccb6'],
  } };
MJ.heads = (function () {
  const open = MJ_PAD([
    '..........hhhhh.........',
    '........hHJHHJHHh.......',
    '.......hHJHHJJHHJh......',
    '......hHJHhJHHJHHh......',
    '......hHHhsSSSSSSS......',
    '......hJHhSllllSlll.....',
    '......hHhsSeiSSSeiS.....',
    '......hHhsSSSSSSSSS.....',
    '.......hhasSSSSSTaSS....',
    '.......hJHHSSSSSSaS.....',
    '.......hHJJHHHHHHHJ.....',
    '.......hJHJJHHJHHJH.....',
    '........hHJJHJJHJh......',
    '.........hhHHJHHh.......',
    '...........hhhh.........']);
  const w = o => open.map((r, j) => (o[j] ? MJ_PAD([o[j]])[0] : r));
  return [open,
    w({ 5: '......hJHhSSSSSSSSS.....', 6: '......hHhsSlllSSlll.....' }),          // hurt: the brows down over the eyes
    w({ 5: '......hJHhSllllSlll.....', 6: '......hHhsSSSSSSSSS.....', 7: '......hHhsSSllSSSllS....' }),          // looking down at a page
    w({ 6: '......hHhsSSSSSSSSS.....', 7: '......hHhsSlllSSlll.....' }),          // shut
    w({ 4: '......hHHhsllllSlll.....', 5: '......hJHhSieSSSieS.....', 6: '......hHhsSSSSSSSSS.....' })];          // looking up
})();
MJ.torso = MJ_PAD([
  '......kILLIk..........',
  '....kILddddDLk........',
  '..kILIdDDDDDDLIk......',
  '.kIdLIdDDEDDDIkdc.....',
  '.cIdLIdDDEDDDDIdDc....',
  '.cCdIkdDDEDDDDkdDc....',
  '.cCdDcdDDEDDDDcdDc....',
  '.cCdDcddDEDDDdcdDc....',
  '.cCdDcdddDDDDdcdDc....',
  '..cCdcddkIIkddcDc.....',
  '..cCdcdkILLIkdcDc.....',
  '..cCdcddkIIkddcDc.....',
  '..bBbbBBGBGBbbBb......',
  '..cCdcdddDDDDdcDc.....',
  '..cCdcdddDDDDdcDc.....',
  '.cCddcddddDDDdcDDc....',
  '.cCddc.dddDDDdc.Dc....'], 22);
const MJ_ARM = 11.5, MJ_LEN = 52, MJ_BX = -10;          // (the upper arm and the forearm, each; the maul's handle; where the pile is, from his place)

// ---------------------------------------------------------------- poses
const MJ_BASE = { fl: 1, face: 0, mx: 15, my: -6, ma: -91, mh: 0, gp: 29, gn: 1, two: 0, bo: 0, pg: 0, fg: 0, t1: 0, t2: 0, t3: 0, lt: 0, sit: 0, sx: 0 };
const MJ_POSES = (function () {
  const P = {};
  // standing by: square on, the maul stood on its stone head in front of him, both hands folded round the handle
  P.idle = { ff: 7, fb: -6, lean: 1, tip: 0, rEx: 4, rEy: -25, rHx: 12, rHy: -35, lEx: 13, lEy: -27, lHx: 13, lHy: -37, two: 1 };
  P.home = Object.assign({}, P.idle);
  P.ready = Object.assign({}, P.idle, { ff: 9, fb: -7, drop: 1, lean: 3, tip: 4 });
  // aimed at: one finger up, like asking someone to wait
  P.hover = { ff: 7, fb: -7, lean: -1, tip: -4, rEx: 3, rEy: -26, rHx: 12, rHy: -33, lEx: 13, lEy: -32, lHx: 21, lHy: -45, gp: 27, fg: 1 };
  // struck: he gives a step, the far hand comes off the maul, the handle rocks back with him
  P.hurt = { ff: 5, fb: -9, drop: 2, lean: -4, tip: -14, rEx: 0, rEy: -26, rHx: 9, rHy: -34, lEx: 9, lEy: -30, lHx: 17, lHy: -31, ma: -99, gp: 27, face: 1 };
  // the party is down: the book out, one line written, and shut
  P.won = { ff: 7, fb: -6, lean: 2, tip: 8, rEx: 3, rEy: -25, rHx: 14, rHy: -27, lEx: 16, lEy: -26, lHx: 20, lHy: -36, ma: -90, gp: 20, bo: 2, face: 2 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, MJ_BASE, P[n]);
  return P;
})();
const mjPoseAdd = (n, o) => { MJ_POSES[n] = Object.assign({}, CAST_BASE, MJ_BASE, o); };
const MJ_HURT = ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'ma', 'gp', 'gn', 'two', 'face', 'bo', 'pg', 'fg'];

// ---------------------------------------------------------------- his rig
const mjMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), mjOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
function mjElbow(s, h, e) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.hypot(dx, dy) || 0.01, m = mjMix(s, h, 0.5), H = Math.sqrt(Math.max(0, MJ_ARM * MJ_ARM - D * D / 4)), nx = -dy / D, ny = dx / D;
  const k = clamp(((e.x - m.x) * nx + (e.y - m.y) * ny) / Math.max(H, 2), -1, 1);
  return { x: m.x + nx * H * k, y: m.y + ny * H * k };
}
// where everything is for a pose. G.maul: { c the head's middle, at(k) a point k along the handle }
function mjRig(p) {
  const sx = Math.round(p.sx || 0), G = castRig(MJ, sx ? Object.assign({}, p, { ff: p.ff + sx, fb: p.fb + sx }) : p);
  G.sx = sx; G.sR = mjOff(G.sR, -3, 0); G.sL = mjOff(G.sL, 3, 0);
  const a = p.ma * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, put = { x: p.mx + sx, y: p.my }, held = { x: G.hand.x - u.x * p.gp, y: G.hand.y - u.y * p.gp };
  const c = mjMix(put, held, clamp(p.mh, 0, 1)), at = k => ({ x: c.x + u.x * k, y: c.y + u.y * k });
  G.maul = { c, at };
  G.hand = mjMix(G.hand, at(p.gp), clamp(p.gn, 0, 1)); G.handL = mjMix(G.handL, at(p.gp + 3.5), clamp(p.two, 0, 1));
  G.elR = mjElbow(G.sR, G.hand, G.elR); G.elL = mjElbow(G.sL, G.handL, G.elL);
  G.fb = { x: -10 + G.lean * 0.6, y: G.hipY - 4 }; G.ft = { x: -12 + G.lean, y: G.hipY - 36 };          // (the pack frame's foot and top)
  return G;
}
const mjTip = a => Math.round(a / 8) * 8;
const mjAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });
// a gesture: partial poses at their times, eased; what a key leaves out is the pose he was in. The face changes half way
function mjPlay(p, T, K) {
  const n = K.length; if (T <= K[0][0] || T >= K[n - 1][0]) return false;
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++;
  const u = clamp((T - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), e = K[i + 1][2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), A = K[i][1] || {}, B = K[i + 1][1] || {}, p0 = Object.assign({}, p);
  for (const c of new Set(Object.keys(A).concat(Object.keys(B)))) { const a = c in A ? A[c] : p0[c], b = c in B ? B[c] : p0[c]; p[c] = c === 'face' ? (u > 0.5 ? b : a) : lerp(a, b, f); }
  return true;
}

// ---------------------------------------------------------------- the maul, the tablets, the keys, the book
function mjMaulAt(G, R) {
  const h = G.maul.c, at = (k, s = 0) => { const q = G.maul.at(k), o = G.maul.at(0), e = G.maul.at(1); return { x: q.x - (e.y - o.y) * s, y: q.y + (e.x - o.x) * s }; }, hw = 8, hl = 5.5, L = MJ_LEN;
  prPart(); prCap(at(hl - 1), at(L), 1.3, 1.1, R.wood); prLine(at(hl), at(L - 1), R.wood.l, true);
  for (const k of [L * 0.45, L * 0.72]) { prPart(); prCap(at(k - 0.8), at(k + 0.8), 1.6, 1.6, R.leather); }
  prPart(); prCap(at(L - 1.5), at(L + 1.8), 1.7, 1.5, R.iron); prDot(at(L + 1.4, -0.6), R.iron.h);
  // the head: a square block, the far corner chipped, cracks in its face, a band of old gold where the handle goes in
  prPart(); prPoly([at(-hl, -hw + 1), at(-hl + 1, -hw), at(hl, -hw), at(hl, hw - 1.4), at(hl - 1.4, hw), at(-hl, hw), at(-hl - 0.4, 0)], R.stone, 0.5);
  prLine(at(-hl, -hw + 1), at(hl, -hw + 0.4), R.stone.h, true); prLine(at(-hl + 0.6, hw - 0.4), at(hl - 1.4, hw - 0.4), R.stone.d, true);
  prLine(at(-1, -hw + 2), at(0.6, -hw + 4.4), R.stone.d, true); prLine(at(1.6, hw - 3), at(-0.6, hw - 1.4), R.stone.d, true);
  prPart(); prPoly([at(hl - 2.2, -hw - 0.6), at(hl + 0.6, -hw - 0.6), at(hl + 0.6, hw + 0.4), at(hl - 2.2, hw + 0.4)], R.gold, 0.3);
  prLine(at(hl - 1.6, -hw), at(hl - 1.6, hw), R.gold.h, true);
}
// a tablet: c its middle, w across and h down it, turned by tilt degrees. Laid flat (tilt 90, w down to its thickness) it
// shows its edge. Cut letters in rows, lit old gold
function mjTabletAt(c, w, h, tilt, R, lit, seed, far) {
  const at = castAt(c, tilt + 90), S = far ? R.stoneF : R.stone, P = [], rd = Math.min(w / 2, 5.5) * clamp((w - 4) / 4, 0, 1);
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); P.push(at(-h / 2 + rd + Math.sin(a) * rd, -Math.cos(a) * w / 2)); }
  P.push(at(h / 2, -w / 2)); P.push(at(h / 2 - 0.5, -w / 4)); P.push(at(h / 2, w / 2));
  prPart(); prPoly(P, S, 0.6);
  if (w < 6.5) { prLine(at(-h / 2 + 1, w / 2 - 0.6), at(h / 2 - 1, w / 2 - 0.6), S.h, true); prLine(at(-h / 4, -w / 2), at(-h / 4 + 1.5, w / 2 - 1), S.d, true); return at(-h / 2, 0); }
  prLine(at(-h / 2 + rd, -w / 2), at(h / 2 - 1, -w / 2), S.h, true);
  for (let r = 0, k = -h / 2 + rd + 0.5; k < h / 2 - 1.5; r++, k += 2) {
    let s = -w / 2 + 1.5;
    while (s < w / 2 - 1.5) { const n = 1 + Math.floor(hash2(r, Math.floor(s * 3), seed) * 3); for (let j = 0; j < n && s + j < w / 2 - 1.2; j++) prLine(at(k, s + j), at(k, s + j), lit ? (hash2(r, s + j, seed + 4) < 0.3 ? R.gold.l : R.gold.h) : S.d, true); s += n + 1; }
  }
  return at(-h / 2, 0);
}
function mjChainAt(a, b, R, sag = 0) {
  prPart(); prNoRim();
  const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(L / 1.6));
  for (let i = 0; i <= n; i++) { const k = i / n, q = { x: lerp(a.x, b.x, k), y: Math.min(-0.5, lerp(a.y, b.y, k) + sag * 4 * k * (1 - k)) }; prDot(q, i % 2 ? R.iron.l : R.iron.m); if (i % 2 === 0 && i < n) prDot({ x: q.x + 0.7, y: q.y }, R.iron.d); }
}
// the three tablets, each on the frame, on the pile, or on its way between them (hauled on its chain, up and round behind him)
function mjTablets(p, G, R, CL) {
  const hang = CL.ck[CL.ck.length - 1], hp = CL.ck[CL.ck.length - 2], ht = Math.atan2(hang.y - hp.y, hang.x - hp.x) / D2R - 90;
  const T = [{ k: p.t1, c: mjOff(G.ft, -4, 13), w: 11, h: 18, a: -6, s: 11, far: true, from: mjOff(G.ft, -4, 2), off: 1 }, { k: p.t2, c: mjOff(G.ft, 1, 12), w: 11, h: 19, a: 4, s: 13, from: mjOff(G.ft, 2, 2), off: -1 },
    { k: p.t3, c: mjOff(hang, 0, 7), w: 10, h: 15, a: clamp(ht, -50, 50), s: 17, far: true, from: mjOff(G.fb, -4, 0), off: 0 }];
  const draw = (q, i) => {
    if (p['o' + (i + 1)] > 0.5) return;          // (out over the stage: magistrate-fx.js)
    const k = clamp(q.k, 0, 1), up = Math.sin(Math.PI * k), pile = { x: MJ_BX + G.sx + q.off, y: -2 - 4 * i };
    const c = mjOff(mjMix(q.c, pile, k), -13 * up, -12 * up), top = mjTabletAt(c, lerp(q.w, 4, smooth(clamp((k - 0.45) / 0.55, 0, 1))), lerp(q.h, 22, k), lerp(q.a, 90, k), R, p.lt > i * 0.3 + 0.1 && k < 0.95, q.s, q.far);
    if (k > 0.02) mjChainAt(q.from, top, R, 6 * k);
  };
  T.forEach((q, i) => { if (q.k >= 0.5) draw(q, i); });          // (the pile, from the bottom up)
  return () => {          // (what is on the frame, drawn with it)
    if (T[0].k < 0.5) draw(T[0], 0); if (T[1].k < 0.5) draw(T[1], 1);
    for (const dx of [-4, 3]) { prPart(); prCap(mjOff(G.fb, dx, 0), mjOff(G.ft, dx, 0), 1, 1, R.wood); prDot(mjOff(G.ft, dx, -1), R.wood.h); }
    for (const k of [0.15, 0.6]) { const m = mjMix(G.ft, G.fb, k); prPart(); prCap(mjOff(m, -5, 0), mjOff(m, 4, 0), 0.9, 0.9, R.wood); }
    if (T[1].k < 0.02) { prPart(); prNoRim(); prCap(mjOff(G.ft, -4, 8), mjOff(G.ft, 4, 9), 0.6, 0.6, R.leather); }
    if (T[2].k < 0.5) { draw(T[2], 2); if (T[2].k <= 0.02) for (let i = 1; i < CL.ck.length; i++) mjChainAt(CL.ck[i - 1], CL.ck[i], R); }
  };
}
function mjBookAt(c, bo, pg, R) {
  if (bo < 0.5) return;
  const o = clamp(bo - 1, 0, 1);
  if (o < 0.25) { prPart(); prPoly([mjOff(c, -2.2, -4), mjOff(c, 2.2, -4.6), mjOff(c, 2.2, 1.4), mjOff(c, -2.2, 2)], R.leather, 0.3); prLine(mjOff(c, 1.6, -4), mjOff(c, 1.6, 1), R.paper.l, true); prDot(mjOff(c, -0.6, -1.6), R.gold.l); return; }
  // (open: seen from the side, the covers under, the pages lying in two curves either side of the spine)
  const w = 1.6 + 3 * o, r = 2.6 * o;
  for (const s of [-1, 1]) { prPart(); prCap(mjOff(c, 0, 1.6), mjOff(c, s * w, 1.4 - r), 1.1, 1, R.leather); }
  for (const s of [-1, 1]) { prPart(); prCap(mjOff(c, 0, 0), mjOff(c, s * (w - 0.4), -0.4 - r), 1, 0.9, R.paper); }
  prDot(mjOff(c, 0, 1.8), R.gold.l); prDot(mjOff(c, 0, -0.6), R.paper.d);
  if (pg > 0.02 && pg < 0.98) { const a = -Math.PI * pg; prPart(); prCap(mjOff(c, 0, -1), mjOff(c, Math.cos(a) * w, -2.2 + Math.sin(a) * 3.6), 0.6, 0.7, R.paper); }          // (the page, up and over)
}

ART.magistrate = {
  rest: 'idle', hz: 60, mirror: true, wonPose: 'won', poses: MJ_POSES,
  face: { x: 2, y: -46 }, hitY: 32, hitX: 7, tall: 62, mass: 1.6, stepSfx: 'mjStep',
  shoulder: p => mjRig(p).sR,
  draw(p, st, o = {}) {
    const ch = castRamps(MJ), R = MJ.R, G = mjRig(p), CL = o.cloth || clothRest(ART.magistrate.cloth(p, 0)), sit = clamp(p.sit, 0, 1);
    prBegin(-90, -130, 90, 16);
    mjTablets(p, G, R, CL)();
    const sleeve = (s, e, h, W, r) => { prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, h, r - 0.2, r + 0.1, W); const a = mjMix(e, h, 0.3), b = mjMix(e, h, 0.82); prPart(); prCap(a, b, r - 0.7, r - 0.4, R.iron); prLine(a, b, R.iron.h, true); };
    const fist = (h, G2) => { prPart(); prEll(h, 1.9, 1.8, G2); };
    sleeve(G.sL, G.elL, G.handL, R.robeF, 2.7);
    if (!(p.two > 0.3) && !(p.bo > 0.4) && !(p.fg > 0.3)) fist(G.handL, R.glove);
    // the robe: an inner skirt to the floor round both legs, then the tail of the coat over the back leg. Sitting, it lies over his lap
    const hy = G.hipY + 1, hx = G.lean * 0.2, fF = G.front.F.x + 4, fB = G.back.F.x - 5;
    const seat = hy + 3.4;
    const skirt = (x0, x1, f1, f0, W, seed, back) => {
      const P = [{ x: x0 + hx, y: hy }, { x: x1 + hx, y: hy }], yb = back ? lerp(-0.5, seat, sit) : -0.5;
      if (sit > 0.05 && !back) P.push({ x: lerp(x1, G.front.K.x + 2, sit), y: lerp(hy + 3, G.front.K.y - 2.4, sit) });
      P.push({ x: f1, y: yb });
      for (let i = 1; i < 6; i++) { const k = i / 6; P.push({ x: lerp(f1, f0, k), y: yb - (hash2(i, seed, 5) < 0.5 ? 1 : 0) }); }
      if (back) for (let i = back.length - 1; i > 0; i--) P.push(back[i]); else { P.push({ x: f0, y: -1 }); if (sit > 0.05) { P.push({ x: f0, y: lerp(-1, seat + 1, sit) }); P.push({ x: x0 + hx, y: lerp(-1, seat + 1, sit) }); } }
      prPart(); prPoly(P, W, 0.6);
      for (let i = 0; i < 4; i++) { const k = (i + 0.6) / 4.2; prLine({ x: lerp(x0, x1, k), y: hy + 2 }, { x: lerp(f0, f1, k) + (i - 1.5), y: -1 }, i % 2 ? W.d : W.l, true); }
    };
    skirt(-7, 7, fF, lerp(fB, G.front.K.x - 6, sit), R.robeF, 6);
    for (const L of [G.back, G.front]) { castLeg(L, R.robeF, R.iron, { r: 2.6, boot: 0.3 }); prPart(); prCap(mjOff(L.K, -2, 0), mjOff(L.K, 2.4, -0.4), 1.4, 1.4, R.iron); }
    const tail = CL.rb, te = tail[tail.length - 1];
    skirt(-10, 2, lerp((G.back.F.x + G.front.F.x) / 2 - 1, 4, sit), lerp(te.x + 2, -9, sit), R.robe, 8, tail);
    // the torso, 22 wide
    const n = MJ.torso.length; MJ.torso.forEach((row, j) => { prPart(); prArt([row], ch, -11 + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); });
    // the ring of keys at his belt, swinging from the top of the ring
    { const c = { x: 1 + G.lean * 0.1, y: G.hipY + 3.4 }, k = CL.ky[CL.ky.length - 1], a0 = Math.atan2(k.y - c.y, k.x - c.x) / D2R; prPart(); prNoRim(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; prDot(mjOff(c, Math.cos(a) * 2.2, Math.sin(a) * 2.2), i > 4 ? R.gold.h : R.gold.l); }
      for (const [da, l] of [[24, 4.6], [0, 6.4], [-24, 4]]) { const at = castAt(c, a0 + da); prPart(); prNoRim(); prCap(at(2), at(2 + l), 0.5, 0.5, R.gold); prDot(at(2 + l, -1), R.gold.l); prDot(at(2 + l), R.gold.l); } }
    mjMaulAt(G, R);          // (over the body, behind the head: the handle never crosses his face)
    prPart(); prArtRot(MJ.heads[clamp(Math.round(p.face || 0), 0, 4)], ch, G.headX - 4, G.headY, mjTip(p.tip), G.headX + 8, G.headY + 16);
    // the far hand, in front of what it holds: the handle, the book, or one finger up
    if (p.bo > 0.4) { mjBookAt(mjOff(G.handL, 0, -2.6), p.bo, p.pg, R); prPart(); prEll(mjOff(G.handL, -0.6, 1), 1.7, 1.5, R.glove); }
    else if (p.two > 0.3 || p.fg > 0.3) { fist(G.handL, R.glove); if (p.fg > 0.3) { const f = clamp((p.fg - 0.3) / 0.5, 0, 1); prPart(); prCap(mjOff(G.handL, 0.8, -1), mjOff(G.handL, 1, -1 - 4.6 * f), 0.8, 0.7, R.skin); } }
    sleeve(G.sR, G.elR, G.hand, R.robe, 2.9); fist(G.hand, R.glove); prDot(mjOff(G.hand, -0.6, -0.8), R.glove.h);
    // the pauldron on the near shoulder, its edge worn bright
    prPart(); prPoly([mjOff(G.sR, -5, 1), mjOff(G.sR, -3, -3), mjOff(G.sR, 2, -3.4), mjOff(G.sR, 5, 0), mjOff(G.sR, 3, 3), mjOff(G.sR, -3, 3.4)], R.iron, 0.8); prLine(mjOff(G.sR, -3, -3), mjOff(G.sR, 2, -3.4), R.iron.h, true);
    sprKeep(st, true, o.tint, '#ffe6c8');
  },
  cloth(p, t) {
    const G = mjRig(p), s = clamp(p.sit, 0, 1), up = (MJ.hip + G.hipY) / 4;
    return {
      rb: { at: { x: -10 + G.lean * 0.2, y: G.hipY + 2 }, dir: 108 + 8 * s, n: 5, seg: s > 0.5 ? 3 : Math.max(2.6, 4.9 - up), droop: 0.5, K: 9, Z: 0.4, wave: 3, wf: 1.4, bend: 36, front: 4 },
      ck: { at: mjOff(G.fb, -4, 0), dir: 90, n: 3, seg: 1.8, droop: 1, K: 16, Z: 0.2, wave: 3, wf: 1.5, bend: 40 },
      ky: { at: { x: 1 + G.lean * 0.1, y: G.hipY + 3.4 }, dir: 90, n: 3, seg: 2.4, droop: 1, K: 22, Z: 0.16, wave: 4, wf: 1.9, bend: 50 },
    };
  },
  hurt() { const H = MJ_POSES.hurt, o = {}; for (const c of MJ_HURT) o[c] = H[c]; return o; },
  // Standing by, on a 22 s loop (left alone, he starts on one of the three, never half way through one):
  //  - his book out of his belt: he reads, turns two pages with his thumb, shuts it and puts it away;
  //  - the maul lifted a little and let down on the floor once, slowly;
  //  - he looks up at the law hung over the stage, breathes out, and looks back down at the party.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const s0 = ctx ? Math.max(ctx.since || 0, MJ_FREE[id] <= t ? MJ_FREE[id] : 0) : 0, T = (t - s0 + (ctx ? [0, 7.6, 12][Math.floor(hash2(Math.round(s0 * 30), id, 563) * 3) % 3] : 0)) % 22, q = Math.floor(T * 30) / 30;
    const A = { two: 0, lHx: 6, lHy: -22, lEx: 10, lEy: -27, bo: 1 }, B = { two: 0, ma: -90, gp: 20, rEx: 2, rEy: -24, lHx: 20, lHy: -37, lEx: 16, lEy: -26, bo: 1, lean: 2, tip: 6, face: 2 }, C = Object.assign({}, B, { bo: 2, tip: 14, lHy: -36 });
    if (mjPlay(p, q, [[1.0, null], [1.5, Object.assign({}, A, { bo: 0 })], [1.6, A], [2.1, B], [2.35, C, 'out'], [6.0, C], [6.15, Object.assign({}, B, { tip: 8 }), 'in'], [6.4, B], [6.9, A], [7.0, Object.assign({}, A, { bo: 0, face: 0 })], [7.5, null]]))
      for (const at of [3.4, 5.0]) if (q > at && q < at + 0.5) p.pg = (q - at) / 0.5;
    mjPlay(p, q, [[9.0, null], [9.7, { my: -11, drop: -1, tip: -4 }], [10.0, { my: -11, drop: -1, tip: -4 }], [10.16, { my: -6, drop: 1, tip: 8, lean: 3 }, 'in'], [10.6, { my: -6, drop: 1, tip: 6, lean: 3 }], [11.2, null]]);
    mjPlay(p, q, [[13.0, null], [13.6, { tip: -16, face: 4, lean: -1 }], [15.2, { tip: -16, face: 4, lean: -1 }], [15.6, { tip: -8, face: 3, lean: -1, drop: -1 }], [16.2, { tip: 12, face: 3, lean: 2, drop: 2 }], [16.7, { tip: 10, face: 0, lean: 2, drop: 1 }], [17.6, null]]);
  },
  // (js/view.js asks every frame) the finger up while the player aims at him; after a hit he straightens his collar, stands the
  // maul on its head and writes something down
  state(v, p, t, a) {
    const dt = clamp(t - (v.mjT == null ? t : v.mjT), 0, 0.1), arr = View.F && View.F.arrive && View.F.arrive[v.u.id] != null && t < View.F.arrive[v.u.id] + ARRIVE.magistrate.len, hit = v.react && t >= v.react.t0, busy = !!a || v.u.down || hit || arr;
    if (v.mjT == null || t < v.mjT - 1e-6) { v.mjSee = 0; v.mjNote = null; }
    v.mjT = t;
    const aimed = !busy && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id) || v.mjAimTest);
    if (v.hit && v.hit !== v.mjHit && !v.hit.parry && !v.u.down) { v.mjHit = v.hit; v.mjNote = null; v.mjWas = true; }
    if (v.mjWas && !hit && !v.u.down) { v.mjWas = false; v.mjNote = t; }          // (from when the flinch is over)
    if (a || v.u.down) v.mjNote = null;
    if (v.mjNote != null && !busy && t - v.mjNote < 3.6) {
      const q = Math.floor((t - v.mjNote) * 30) / 30;
      const C = { two: 0, gp: 20, rEx: 2, rEy: -24, lHx: 9, lHy: -39, lEx: 18, lEy: -32, tip: 6, lean: 0, face: 3 }, W0 = { two: 0, lHx: 6, lHy: -22, lEx: 10, lEy: -27, bo: 1 }, W = { two: 0, gn: 0, lHx: 20, lHy: -36, lEx: 16, lEy: -26, bo: 2, rHx: 16, rHy: -42, rEx: 5, rEy: -28, lean: 3, tip: 16, face: 2 };
      mjPlay(p, q, [[0, null], [0.3, C], [0.45, Object.assign({}, C, { lHx: 12, lHy: -41, tip: -8 })], [0.6, Object.assign({}, C, { lHy: -37.5, tip: -6, face: 0 })], [0.85, Object.assign({}, W0, { bo: 0 })], [0.9, W0], [1.3, W], [2.5, W], [2.65, Object.assign({}, W, { bo: 1, tip: 8, gn: 1, gp: 20 }), 'in'], [3.0, Object.assign({}, W0, { face: 0 })], [3.1, Object.assign({}, W0, { bo: 0 })], [3.6, null]]);
      if (q > 1.35 && q < 2.4) { const k = (q - 1.35) * 2.2 % 1; p.rHx += -1 + 4 * k; p.rHy += Math.floor(q * 15) % 2; }
    }
    v.mjSee = clamp((v.mjSee || 0) + (aimed ? dt : -dt) / 0.35, 0, 1);
    const see = Math.floor(v.mjSee * 12) / 12;
    if (see > 0) { const H = MJ_POSES.hover, k = smooth(see); for (const c of MJ_HURT) if (c !== 'face') p[c] = lerp(p[c], H[c], k); if (see > 0.5) p.face = 0; }
    if (see > 0 || (v.mjNote != null && t - v.mjNote < 3.6)) MJ_FREE[v.u.id] = t;
  },
};
const MJ_FREE = {};          // (when each of them was last left alone: his idle starts from there)

// ---------------------------------------------------------------- effects: stone dust, chips, a cracked floor with gold in it
const MJ_DUST = ['#3a3634', '#5e5954', '#85807a', '#aaa49c'];
const mjPx = (q, x, y, c, a = 1, w = 1, h = 1) => { if (a <= 0.05) return; q.globalAlpha = Math.ceil(clamp(a, 0, 1) * 5) / 5; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// a cloud of it rolling out along the floor to one side (d), lumps that swell, climb a little and break up
FX_KINDS.mjDust = function (q, e, u, dt) {
  const n = 5, g = 1 - Math.pow(1 - u, 2.2);
  for (let i = n - 1; i >= 0; i--) {
    const f = (i + 1) / n, x = e.x + e.d * e.r * 2.4 * f * g, r = e.r * (0.34 + 0.4 * g) * (1.15 - 0.55 * f) * (0.8 + 0.4 * hash2(i, e.seed, 1)), y = e.y - r * 0.45 - e.r * 0.5 * u * hash2(i, e.seed, 2), m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) for (let dx = -m; dx <= m; dx++) {
      const D = Math.hypot(dx, dy * 1.25) / r, yy = Math.round(y + dy); if (D > 1 || yy > e.y) continue;
      if (hash2((dx + 40) >> 1, (dy + 40) >> 1, e.seed + i) < u * 1.5 - 0.35 + D * D * 0.35) continue;
      const l = -(dx * 0.5 + dy * 0.85) / r; mjPx(q, x + dx, yy, MJ_DUST[l > 0.5 ? 3 : l > 0.05 ? 2 : l > -0.45 ? 1 : 0], 0.9 - u * 0.5);
    }
  }
  q.globalAlpha = 1;
};
// chips of stone thrown up out of the floor, square, turning light side to dark side, one small bounce
FX_KINDS.mjChips = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const vx = (hash2(i, e.seed, 1) - 0.5) * 2 * e.v, vy = -e.v * (0.7 + 0.9 * hash2(i, e.seed, 2)), g = 330, T = -2 * vy / g;
    let x = e.x + vx * dt, y = e.y + vy * dt + 0.5 * g * dt * dt;
    if (dt > T) { const s = dt - T, vb = vy * 0.3, Tb = -2 * vb / g; x = e.x + vx * T + vx * 0.4 * Math.min(s, Tb); y = e.y + (s < Tb ? vb * s + 0.5 * g * s * s : 0); }
    const z = hash2(i, e.seed, 3) < 0.35 ? 2 : 1, lit = Math.sin(dt * 20 + i * 2) > 0;
    mjPx(q, x, y - z, lit ? MJ_DUST[3] : MJ_DUST[1], 1 - clamp((u - 0.75) / 0.25, 0, 1), z, z); if (z > 1) mjPx(q, x, y - 1, MJ_DUST[0], 1 - clamp((u - 0.75) / 0.25, 0, 1), z, 1);
  }
  q.globalAlpha = 1;
};
// the floor broken under the maul: forked cracks run out from it, gold in them that cools, then only the grooves
FX_KINDS.mjCrack = function (q, e, u, dt) {
  const go = clamp(dt / 0.14, 0, 1), fade = 1 - clamp((u - 0.7) / 0.3, 0, 1);
  for (let b = 0; b < 9; b++) {
    let a = b / 9 * Math.PI * 2 + (hash2(b, e.seed, 1) - 0.5) * 0.6, x = e.x, y = e.y; const n = Math.floor(e.r * (0.5 + 0.5 * hash2(b, e.seed, 2)));
    for (let i = 0; i < n * go; i++) {
      x += Math.cos(a) * 1.5; y += Math.sin(a) * 0.55; a += (hash2(b, i, e.seed) - 0.5) * 0.8;
      const hot = 1 - dt / 0.9 - i / n * 0.5;
      mjPx(q, x, y + 1, '#8a7f86', 0.4 * fade); mjPx(q, x, y, hot > 0.55 ? '#f0dca0' : hot > 0.25 ? '#dcbe72' : hot > 0 ? '#8a6420' : '#120e16', fade);
      if (i === Math.floor(n * 0.45) && n > 8) { let xx = x, yy = y, aa = a + (b % 2 ? 0.9 : -0.9); for (let j = 0; j < n * 0.35; j++) { xx += Math.cos(aa) * 1.4; yy += Math.sin(aa) * 0.5; mjPx(q, xx, yy, hot > 0.4 ? '#ad8738' : '#120e16', fade); } }
    }
  }
  q.globalAlpha = 1;
};
FX_FLOOR.add('mjCrack');
// the maul's way down: a crescent of grey air and dust behind its head, ragged at its old end, gone in a breath
FX_KINDS.mjArc = function (q, e, u) {
  const a0 = e.a0, a1 = lerp(e.a0, e.a1, easeOut(clamp(u / 0.4, 0, 1))), old = lerp(e.a0, a1, clamp((u - 0.25) / 0.75, 0, 1));
  for (let y = -e.r1; y <= e.r1; y++) for (let x = 0; x <= e.r1; x++) {
    const r = Math.hypot(x, y); if (r < e.r0 || r > e.r1) continue; const a = Math.atan2(y, x) / D2R; if (a < old || a > a1) continue;
    const k = (a - old) / Math.max(1, a1 - old), m = (r - e.r0) / (e.r1 - e.r0); if (m < 1 - Math.pow(k, 0.6)) continue;
    if (hash2((x + 60) >> 1, (y + 60) >> 1, e.seed) > k * 1.5 + 0.12) continue;
    mjPx(q, e.x + e.d * x, e.y + y, k > 0.9 && m > 0.5 ? '#f4ecd8' : m > 0.82 ? '#cfc8ba' : k > 0.55 ? MJ_DUST[3] : MJ_DUST[2], (1 - u) * (0.35 + 0.6 * k));
  }
  q.globalAlpha = 1;
};
// gold motes let go of by the letters when they light or go out: up, slowly, unevenly
FX_KINDS.mjMotes = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) { const s = hash2(i, e.seed, 1), k = clamp(u * 1.4 - s * 0.4, 0, 1); if (k <= 0 || k >= 1) continue; mjPx(q, e.x + (hash2(i, e.seed, 2) - 0.5) * e.w + Math.sin(dt * 4 + i) * 1.5, e.y - (6 + 16 * hash2(i, e.seed, 3)) * k, k < 0.3 ? '#f0dca0' : k < 0.7 ? '#ad8738' : '#5a4012', 1); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- his entrance and his fall
// HIS ENTRANCE (ARRIVE.magistrate, 6.4 s, star; `there`: he is part of the place before it starts). He is already sat on the
// pile of his own tablets, reading, the maul stood beside his knee. One more page; he looks up, sees them, reads on to the
// end of the line. The book is shut and put away. He gets up off the pile with a hand on the maul. Behind him the tablets
// come up on their chains, one at a time, and bang home on the frame, their letters lighting. The maul comes last: pulled
// out of the floor, swung up over him, and brought down once on its head in front of him. The court is open.
// HIS FALL (FALL.magistrate, 6.2 s). Driven back against the maul; a breath. The letters go out. The tablets come off the
// frame one by one and settle into the pile. He lowers himself onto it, lays the maul across his knees, takes out the book,
// looks at the party over it, and shuts it.
const MJ_UP = [2.95, 3.3, 3.65], MJ_DOWN = [1.55, 1.95, 2.35], MJ_BOOM = 5.3;          // (when each tablet bangs home, when each lands on the pile, when the maul comes down)
{
  const S = { sx: 10, sit: 1, ff: 5, fb: 1, drop: 7, t1: 1, t2: 1, t3: 1, gp: 25, rEx: 6, rEy: -24, rHx: 20, rHy: -30 };          // (sat on the pile: his hips back over it, his feet out in front)
  const bookAt = { lEx: 9, lEy: -24, lHx: 13, lHy: -34, bo: 2 };
  mjPoseAdd('aRead', Object.assign({}, S, bookAt, { gn: 0, rEx: 1, rEy: -24, rHx: 9, rHy: -26, lean: 3, tip: 16, face: 2 }));
  mjPoseAdd('aLook', Object.assign({}, MJ_POSES.aRead, { tip: -2, lean: 2, face: 0 }));
  mjPoseAdd('aShut', Object.assign({}, MJ_POSES.aRead, { bo: 1, tip: 4, face: 0, lean: 2 }));
  mjPoseAdd('aAway', Object.assign({}, S, { gn: 0.4, lEx: 10, lEy: -27, lHx: 6, lHy: -22, bo: 1, lean: 4, tip: 4 }));
  mjPoseAdd('aGrip', Object.assign({}, S, { lEx: 8, lEy: -25, lHx: 10, lHy: -24, lean: 9, tip: 14, drop: 6 }));
  mjPoseAdd('aUp', Object.assign({}, MJ_POSES.idle, { t1: 1, t2: 1, t3: 1, two: 0, lEx: 10, lEy: -26, lHx: 9, lHy: -24, lean: 4, tip: 6, drop: 1, ma: -84, gp: 28 }));
  mjPoseAdd('aStand', Object.assign({}, MJ_POSES.aUp, { lean: -1, tip: -6, drop: 0, ma: -90, lHx: 8, lHy: -22, gp: 29 }));
  // the maul: low in both hands, its head just off the floor; swung out and up in front of him; over him; down
  const M = { mh: 1, two: 1, gn: 1, lt: 1 };
  mjPoseAdd('mLow', Object.assign({}, M, { mh: 0, mx: 21, my: -10, ff: 10, fb: -9, drop: 5, lean: 6, tip: 10, rEx: -2, rEy: -24, rHx: 4, rHy: -28, lEx: 8, lEy: -24, ma: -134, gp: 25 }));
  mjPoseAdd('mOut', Object.assign({}, M, { ff: 9, fb: -10, drop: 3, lean: -2, tip: -8, rEx: 2, rEy: -24, rHx: 12, rHy: -32, lEx: 12, lEy: -30, ma: -196, gp: 26 }));
  mjPoseAdd('mHigh', Object.assign({}, M, { ff: 8, fb: -9, drop: -1, lean: -4, tip: -16, rEx: 2, rEy: -38, rHx: 12, rHy: -46, lEx: 14, lEy: -38, ma: -262, gp: 26, face: 4 }));
  mjPoseAdd('mHang', Object.assign({}, MJ_POSES.mHigh, { drop: -2, ma: -270, rHy: -47 }));
  mjPoseAdd('mDown', Object.assign({}, M, { ff: 14, fb: -10, drop: 6, lean: 7, tip: 16, rEx: 0, rEy: -22, rHx: 8, rHy: -26, lEx: 10, lEy: -22, ma: -148, gp: 22, mx: 30, mh: 0, my: -10, face: 1 }));
  mjPoseAdd('mHold', Object.assign({}, MJ_POSES.mDown, { drop: 5, tip: 12, face: 0 }));
  // his fall
  mjPoseAdd('fBack', { ff: 3, fb: -10, drop: 4, lean: -2, tip: -6, rEx: 2, rEy: -24, rHx: 10, rHy: -31, lEx: 10, lEy: -28, lHx: 14, lHy: -30, ma: -94, gp: 25, two: 1, face: 1, lt: 1 });
  mjPoseAdd('fBreath', { ff: 5, fb: -8, drop: 5, lean: 7, tip: 18, rEx: 4, rEy: -22, rHx: 12, rHy: -30, lEx: 12, lEy: -24, lHx: 14, lHy: -30, ma: -78, gp: 25, two: 1, face: 3, lt: 1 });
  mjPoseAdd('fOut', Object.assign({}, MJ_POSES.fBreath, { drop: 3, lean: 4, tip: 10, face: 0, lt: 0, t1: 1, t2: 1, t3: 1 }));
  mjPoseAdd('fSit', Object.assign({}, S, { lEx: 9, lEy: -24, lHx: 14, lHy: -30, two: 1, lean: 5, tip: 10, face: 3, gp: 24 }));
  mjPoseAdd('fLift', Object.assign({}, S, { mh: 1, two: 0, rEx: 4, rEy: -22, rHx: 16, rHy: -26, lEx: 8, lEy: -22, lHx: 9, lHy: -22, ma: -138, gp: 22, lean: 3, tip: 10, face: 2 }));
  mjPoseAdd('fLap', Object.assign({}, S, { mh: 1, two: 0, rEx: 0, rEy: -22, rHx: 6, rHy: -22, lEx: 8, lEy: -22, lHx: 6, lHy: -22, ma: -180, gp: 18, lean: 3, tip: 12, face: 2 }));
  mjPoseAdd('fBook', Object.assign({}, MJ_POSES.fLap, { lEx: 10, lEy: -24, lHx: 14, lHy: -33, bo: 2, tip: 14, face: 2 }));
  mjPoseAdd('fSee', Object.assign({}, MJ_POSES.fBook, { tip: -4, face: 0, lean: 1 }));
  mjPoseAdd('fShut', Object.assign({}, MJ_POSES.fBook, { bo: 1, tip: 6, face: 0, lean: 2 }));
  mjPoseAdd('fRest', Object.assign({}, MJ_POSES.fBook, { bo: 1, lHx: 10, lHy: -27, lEx: 9, lEy: -21, tip: 20, lean: 5, drop: 8, face: 3 }));
}
const mjSpot = (v, x, y = 0) => ({ x: v.u.x + View.dirOf(v.u) * x, y: v.u.y + y });          // (x in front of him)
const mjQ = s => Math.floor(s * 60 + 1e-6) / 60;
// the hips' way back to the pile is the body's way over the floor: the sprite goes back by as much as its feet are drawn forward
const mjSeat = (v, p) => ({ dx: -View.dirOf(v.u) * Math.round(p.sx || 0) });
// one tablet's own clock: k from 0 to 1 over len seconds up to `at`
const mjHaul = (s, at, len) => clamp((s - at + len) / len, 0, 1);
ARRIVE.magistrate = {
  len: 6.4, star: true, there: true, cam: { dx: -90, dy: -92, z: 0.66 },
  keys: [[0, 'aRead'], [0.95, 'aRead'], [1.15, 'aLook', 0.2], [1.6, 'aLook'], [1.8, 'aRead', 0.2], [2.0, 'aRead'], [2.08, 'aShut', 0.08, 'in'], [2.22, 'aShut'], [2.42, 'aAway', 0.2], [2.5, 'aGrip', 0.1], [2.95, 'aUp', 0.42], [3.35, 'aStand', 0.35], [3.75, 'aStand'],
    [4.1, 'mLow', 0.35], [4.2, 'mLow'], [4.55, 'mOut', 0.35, 'in'], [4.85, 'mHigh', 0.3, 'out'], [5.12, 'mHang', 0.27], [MJ_BOOM, 'mDown', 0.18, 'in'], [5.75, 'mHold', 0.25], [5.85, 'mHold'], [6.4, 'idle', 0.5]],
  at(v, s0, p) {
    const s = mjQ(s0);
    if (s > 0.35 && s < 0.85) p.pg = (s - 0.35) / 0.5;
    { p.t3 = 1 - smooth(mjHaul(s, MJ_UP[0], 0.42)); p.t2 = 1 - smooth(mjHaul(s, MJ_UP[1], 0.42)); p.t1 = 1 - smooth(mjHaul(s, MJ_UP[2], 0.42)); p.lt = s < MJ_UP[0] ? 0 : s < MJ_UP[1] ? 0.35 : s < MJ_UP[2] ? 0.65 : s < 5.9 ? 1 : 0; }
    for (const m of MJ_UP) if (s >= m && s < m + 0.12) { p.drop += 1; p.lean += 1; }          // (each one lands on his back: he gives a pixel)
    return mjSeat(v, p);
  },
  cues: [
    [0.5, () => Sfx.play('mjPage')], [2.06, () => Sfx.play('mjBook')], [2.55, () => Sfx.play('mjChain')],
    ...MJ_UP.map((at, i) => [at, (V, v, t) => { Sfx.play('mjClank'); const c = mjSpot(v, -14, -40 + 10 * (i === 0)); Fx.kind('mjMotes', { x: c.x, y: c.y, w: 14, n: 8, t0: t, life: 0.8, seed: i + 3 }); V.shake = { t0: t, amp: 1, dir: 1, len: 0.1 }; }]),
    [4.2, () => Sfx.play('mjHeave')], [4.95, () => Sfx.play('mjChain')], [5.12, () => Sfx.play('mjHeave')],
    [MJ_BOOM - 0.09, (V, v, t) => { const c = mjSpot(v, 8, -38); Fx.kind('mjArc', { x: c.x, y: c.y, d: View.dirOf(v.u), r0: 24, r1: 46, a0: -84, a1: 50, t0: t, life: 0.3, seed: 6 }); }],
    [MJ_BOOM, (V, v, t) => {
      Sfx.play('mjBoom'); const c = mjSpot(v, 30);
      Fx.kind('mjCrack', { x: c.x, y: c.y + 1, r: 26, t0: t, life: 2.4, seed: 5 });
      for (const d of [1, -1]) Fx.kind('mjDust', { x: c.x + d * 6, y: c.y + 2, d, r: 12, t0: t, life: 0.9, seed: 8 + d });
      Fx.kind('mjChips', { x: c.x, y: c.y, n: 16, v: 85, t0: t, life: 1.1, seed: 4 }); V.shake = { t0: t, amp: 5, dir: 1, len: 0.35 };
    }],
  ],
};
FALL.magistrate = {
  len: 6.2, lie: 1.2,
  keys: [[0, 'hurt'], [0.3, 'fBack', 0.3, 'out'], [0.55, 'fBack'], [0.95, 'fBreath', 0.4], [1.3, 'fBreath'], [1.7, 'fOut', 0.4], [2.5, 'fOut'], [3.1, 'fSit', 0.55], [3.3, 'fSit'], [3.65, 'fLift', 0.35], [4.0, 'fLap', 0.35], [4.2, 'fLap'], [4.55, 'fBook', 0.35], [4.75, 'fBook'], [4.95, 'fSee', 0.2], [5.4, 'fSee'], [5.5, 'fShut', 0.08, 'in'], [5.7, 'fShut'], [6.15, 'fRest', 0.45]],
  at(v, s0, p) {
    const s = mjQ(s0);
    p.t1 = smooth(mjHaul(s, MJ_DOWN[0], 0.4)); p.t2 = smooth(mjHaul(s, MJ_DOWN[1], 0.4)); p.t3 = smooth(mjHaul(s, MJ_DOWN[2], 0.4));
    p.lt = s < MJ_DOWN[0] - 0.4 ? 1 : s < MJ_DOWN[1] - 0.4 ? 0.65 : 0;
    return mjSeat(v, p);
  },
  cues: [
    [0.3, (V, v, t) => { const c = mjSpot(v, -10); Fx.kind('mjDust', { x: c.x, y: c.y + 1, d: -View.dirOf(v.u), r: 6, t0: t, life: 0.5, seed: 2 }); }],
    ...MJ_DOWN.map((at, i) => [at, (V, v, t) => { Sfx.play('mjSlab'); for (const d of [1, -1]) { const c = mjSpot(v, MJ_BX + d * 11, 1); Fx.kind('mjDust', { x: c.x, y: c.y, d: d * View.dirOf(v.u), r: 5, t0: t, life: 0.5, seed: i * 2 + d }); } V.shake = { t0: t, amp: 1.5, dir: 1, len: 0.12 }; }]),
    [3.05, () => Sfx.play('mjSit')], [3.95, () => Sfx.play('mjSit')], [5.48, () => Sfx.play('mjBook')],
  ],
};

// ---------------------------------------------------------------- his sounds: stone, chain, iron, an old book
Object.assign(SOUNDS, {
  mjStep(S, t) { S.thump(t, { f0: 110, f1: 55, dur: 0.12, gain: 0.16 }); S.burst(t, { dur: 0.04, f: 500, f1: 200, type: 'lowpass', gain: 0.08 }); },
  mjPage(S, t) { S.swish(t, { dur: 0.2, f0: 2200, fp: 4200, f1: 2600, q: 1.2, gain: 0.04, peak: 0.6, pan: 0.2 }); },
  mjBook(S, t) { S.burst(t, { dur: 0.05, f: 700, q: 1.6, gain: 0.26 }); S.thump(t, { f0: 180, f1: 90, dur: 0.08, gain: 0.16 }); },
  mjChain(S, t) { for (let i = 0; i < 9; i++) S.tone(t + i * 0.045 + 0.014 * (i % 3), 0.07, { type: 'triangle', f0: 1500 + 380 * (i * 7 % 5), f1: 1300, gain: 0.022, attack: 0.001 }); },
  mjClank(S, t) { S.burst(t, { dur: 0.04, f: 900, q: 3, gain: 0.26 }); S.thump(t, { f0: 130, f1: 60, dur: 0.16, gain: 0.24 }); S.tone(t, 0.22, { type: 'triangle', f0: 620, f1: 590, gain: 0.06, attack: 0.001 }); for (let i = 0; i < 4; i++) S.tone(t + 0.05 + i * 0.05, 0.06, { type: 'triangle', f0: 1700 + 300 * (i % 2), f1: 1500, gain: 0.02, attack: 0.001 }); },
  mjHeave(S, t) { S.swish(t, { dur: 0.42, f0: 140, fp: 460, f1: 160, q: 0.8, gain: 0.16, peak: 0.6, pan: 0.2 }); },
  mjBoom(S, t) { S.thump(t, { f0: 95, f1: 30, dur: 0.6, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 420, q: 1.4, gain: 0.4 }); S.burst(t + 0.02, { dur: 0.5, f: 240, f1: 70, type: 'lowpass', gain: 0.3 }); for (let i = 0; i < 7; i++) S.burst(t + 0.16 + i * 0.07, { dur: 0.03, f: 900 + 260 * (i % 3), q: 2.4, gain: 0.07 }); },
  mjSlab(S, t) { S.thump(t, { f0: 120, f1: 48, dur: 0.22, gain: 0.34 }); S.burst(t, { dur: 0.05, f: 560, q: 1.8, gain: 0.2 }); S.burst(t + 0.04, { dur: 0.12, f: 300, f1: 120, type: 'lowpass', gain: 0.12 }); },
  mjSit(S, t) { S.thump(t, { f0: 100, f1: 50, dur: 0.18, gain: 0.22 }); S.swish(t, { dur: 0.25, f0: 300, fp: 620, f1: 280, q: 0.7, gain: 0.06, peak: 0.4, pan: 0.2 }); },
});
