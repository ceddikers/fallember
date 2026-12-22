'use strict';
// THE COLLECTOR's body (plan 44, step 15): the optional road boss of area 2 act 3. A huge, quiet old soldier with nine weapons
// on his back, who wants to learn the moves that go with them. Look B, "the Old Soldier", from tools/collector-concept.js.
// The rack and the weapons: js/foes/collector-rack.js. His kit: js/foes/collector-moves.js.
// Head in pixel letters; the rest in code. The braid, the torn cloak, the plates at his hips, every weapon on the rack and every
// tassel are simulated, so they trail what he does and settle late: he himself hardly moves until he strikes.
//
// Dark body; the one accent is whichever tassel is in his hands.
//
// Facing the party (+x), every pose fl 1: the stage shows him mirrored. Extra channels:
//   eR eL   which way his elbows bend (1 back and down, -1 the other way)          sho  shoulders lifted, px
//   bw      bowed from the waist: head and shoulders that many px down
//   tw      his chest turned toward the party (1) or away (-1)          sit  legs crossed on the ground (0..1)
//   w       the weapon in his hands (CQ_HALBERD .. CQ_WOOD, 0 none): js/view.js asks state() for it, not the pose
//   wh      which hand it is held by: 0 the near one, 1 the far one          gp  how far up from its butt
//   wa      the way it points (-90 up, 0 at the party)          ws  its head turned over (-1 .. 1)
//   wl      it is behind his back (over 0.5)
//   gn nk   the near hand on it too (0..1), nk pixels along from the hand that holds it          gf fk  the same for the far hand
//   sl sd   lined up with its own slot on the rack (0..1), and pulled sd pixels out of it
//   sr si   the near hand reaching for slot si (0..1), as far out as the board
//   rl rs   the meteor hammer's rope: how long, and how stiff along wa (0 it hangs, 1 it is swung)
//   sh      the tower shield: 0 on the rack, 1 on his far arm          sha  the way it stands there          sht  turned to us
//   rg rgx  the rack stood on the ground (0..1), that far in front of him          rt  tipped, degrees
//   shx shy where the shield's foot is from his far hand          shOut  it is out in the world (collector-kit.js)
//   o2 wa2 ws2   the hooks: the second blade is in his far hand, pointing that way          lk  hung from the end of the first instead
//   s3 wb wc     the staff in three pieces, and how far the second and third are bent from the one before
//   fix     the fork slipped crooked in the rack, degrees          lf  the far arm in front of him          fgr lfg  fingers open
//   yw      turned side on to us, half way through a spin (0..1): the rack on his back closes up to a line
//   wz      the weapon pointing toward us or away: how much of its length shows (1 all of it)
//   roll piv jy   the whole of him turned over (js/view.js), and off the ground (collector-halberd.js sets them)
//   face    0 calm · 1 hurt · 2 pleased · 3 eyes shut · 4 looking down · 5 the brow up

const CQ_PAD = (rows, w = 22) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
const CQ = { hip: 29, sh: 21, thigh: 13.5, shin: 14, headUp: 41,
  pal: { 1: '#2a120c', 2: '#6a3a26', 3: '#9c603e', 4: '#c88a5e', 5: '#e8b488', b: '#1e0c08', e: '#140806', i: '#7c8ca4', g: '#34343c', G: '#62626c', W: '#9a9aa4', w: '#dedee4', r: '#7a2e20', n: '#643e1a', N: '#e4b468', q: '#f0c4a0', t: '#4a1c16' },
  ramps: CQ_R };
CQ.heads = (function () {
  const base = CQ_PAD([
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
    '.....gGWWwwwwWGg......']);
  const w = o => base.map((r, j) => (o[j] ? CQ_PAD([o[j]])[0] : r));
  return [base,
    w({ 10: 'gWwG2g3344G455443rg...', 11: 'gWG23ggwwGg454gGwrg...', 12: 'gWG2344gbb4455bb2b4...', 16: '..gGWwwwtttttwwwwWg...' }),          // hurt: both brows down, his teeth shut
    w({ 12: 'gWG2344bbb4455b22b4...', 13: '.gG2344b4b4555445r4...', 14: '.gWG23q444344554q43...', 15: '..gWGWwwwwG3GwwwWg....' }),          // pleased: the eye creased, the moustache up
    w({ 12: 'gWG23444444455b22b4...', 13: '.gG23444bbb555445r4...' }),          // shut
    w({ 12: 'gWG23444444455b22b4...', 13: '.gG23444bee555445r4...' }),          // looking down
    w({ 9: 'gWwWG2gwwwg45544r43...', 10: 'gWwG2gGGGgg455wwrwg...', 11: 'gWG2344455444544GGg...', 12: 'gWG2344bie4455b22b4...' })];          // the brow up: a pale eye, wide awake
})();
const CQ_ARM = 13;          // the upper arm and the forearm, each

// ---------------------------------------------------------------- poses
const CQ_BASE = { rgr: 0, fl: 1, face: 0, eR: 1, eL: 1, sho: 0, tw: 0, sit: 0, w: 1, wh: 1, gp: 34, wa: -88, ws: -1, wl: 0, gn: 0, nk: 0, gf: 0, fk: 0, sl: 0, sd: 0, sr: 0, si: 8, rl: 20, rs: 0, sh: 0, sha: -91, sht: 0.85,
  shx: 5, shy: 18, shOut: 0, o2: 0, wa2: -60, ws2: 1, lk: 0, s3: 0, wb: 0, wc: 0,
  bw: 0, rg: 0, rgx: -26, rt: 0, fix: 0, lf: 0, fgr: 0, lfg: 0, cfl: 0, tsw: 0, yw: 0, wz: 1, roll: 0, piv: 44, jy: 0 };
const CQ_POSES = (function () {
  const P = {};
  // still as a post: the halberd stood beside him, his near hand low and open
  P.idle = { ff: 10, fb: -8, tip: 4, rHx: -9, rHy: -28, lHx: 27, lHy: -36 };
  P.home = Object.assign({}, P.idle);
  // the meteor hammer: the coil at his hip, the weight hanging from his far hand
  P.idleH = { w: 2, ff: 12, fb: -10, drop: 1, tip: 4, rHx: -5, rHy: -27, lHx: 23, lHy: -43, wh: 1, wa: 90, gp: 0, rl: 21, lf: 1 };
  // behind the tower shield, its foot on the ground, the spear level over the top of it
  P.idleS = { w: 3, ff: 13, fb: -11, drop: 2, lean: 2, tip: 6, rHx: -5, rHy: -33, wh: 0, wa: -10, gp: 17, ws: 1, lHx: 22, lHy: -22, sh: 1 };
  // the wooden sword: feet together, the point low, his other hand behind his back
  P.idleW = { w: 4, ff: 5, fb: -4, tip: 2, rHx: 7, rHy: -27, wh: 0, wa: 58, gp: 5, ws: 1, lHx: -7, lHy: -28 };
  // struck: he gives hardly anything away
  P.hurt = { ff: 9, fb: -12, drop: 2, lean: -3, tip: -8, rHx: -14, rHy: -31, lHx: 25, lHy: -39, face: 1 };
  P.parry = { ff: 10, fb: -10, drop: 3, lean: -2, tip: 0, rHx: 8, rHy: -44, lHx: 24, lHy: -42, gn: 1, nk: 12, wa: -80, face: 4 };
  // the party is down: one slow nod, his fist on his chest
  P.bow = { ff: 9, fb: -8, lean: 3, tip: 20, rHx: 8, rHy: -44, eR: 1, lHx: 27, lHy: -36, face: 3 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, CQ_BASE, P[n]);
  return P;
})();
const cqPoseAdd = (n, o) => { CQ_POSES[n] = Object.assign({}, CAST_BASE, CQ_BASE, o); };
const CQ_REST = { 0: 'idle', 1: 'idle', 2: 'idleH', 3: 'idleS', 4: 'idleW' };          // (how he stands with each)

// ---------------------------------------------------------------- his rig
// the elbow between s and h for arms of one length: k 1 it bends back and down, -1 the other way
function cqElbow(s, h, k) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.hypot(dx, dy) || 0.01, H = Math.sqrt(Math.max(0, CQ_ARM * CQ_ARM - D * D / 4));
  return { x: (s.x + h.x) / 2 - dy / D * H * k, y: (s.y + h.y) / 2 + dx / D * H * k };
}
const cqReach = (s, h, r = 25.4) => { const d = Math.hypot(h.x - s.x, h.y - s.y); return d <= r ? h : { x: s.x + (h.x - s.x) * r / d, y: s.y + (h.y - s.y) * r / d }; };
const cqNear = (a, b) => a + Math.round((b - a) / 360) * 360;          // (the same angle as a, whole turns from it, nearest b)
const cqHeld = p => Math.round(p.w == null ? 1 : p.w);
const CQ_GRAB = { 1: 26, 2: 31, 3: 26, 4: 27, 5: 30, 6: 28, 7: 30, 8: 26, 9: 30 };          // (where on the rack a hand takes hold of each: the hammer by its coil of rope)
function cqRig(p) {
  const G = castRig(CQ, p), x = G.lean, y = G.hipY, w = cqHeld(p), tw = p.tw || 0;
  if (p.sit > 0) for (const [L, kx, fx] of [[G.front, 17, -7], [G.back, -17, 8]]) { L.H = cqMix(L.H, { x: L.H.x * 3.4, y: y - 1 }, p.sit); L.K = cqMix(L.K, { x: kx, y: -6 }, p.sit); L.F = cqMix(L.F, { x: fx, y: fx > 0 ? -3 : -4 }, p.sit); }
  const bw = Math.round(p.bw || 0); G.bw = bw; G.headY += bw; if (p.yw) G.headX = lerp(G.headX, x - 8, 0.85 * p.yw); G.sR = { x: -10 + 7 * tw + x * 0.8, y: y - 19 - p.sho + bw }; G.sL = { x: 10 - 6 * tw + x * 0.8, y: y - 17 - p.sho + bw };
  G.c = cqMix({ x: x - 7, y: y - 6 - p.sho * 0.5 }, { x: p.rgx, y: -28 }, p.rg); G.rt = p.rt + x * 0.5 * (1 - p.rg); G.yk = 1 - 0.92 * (p.yw || 0); G.c.x = x + (G.c.x - x) * G.yk; CQ_YAW.k = G.yk; CQ_YAW.x = x;
  const hR = cqReach(G.sR, G.hand), hL = cqReach(G.sL, G.handL);
  let H = cqMix(hR, hL, p.wh), a = p.wa, gp = p.gp;
  if (w && p.sl > 0) {
    const S = CQ_SLOT[w], s = cqSlotAt(G.c, w, G.rt), g = CQ_GRAB[w]; H = cqMix(H, s(g + p.sd), p.sl); a = lerp(a, cqNear(S.a + G.rt, a), p.sl); gp = lerp(gp, w === 2 ? 0 : g - S.b, p.sl);
  }
  G.H = H; G.wa = a; G.gp = gp;
  const on0 = castAt(H, a), wz = p.wz == null ? 1 : p.wz, on = k => on0(k * wz);  G.wz = wz;
  G.hand = p.wh < 0.5 && w ? cqMix(hR, H, clamp(1 - p.wh * 2, 0, 1)) : cqMix(hR, on(p.nk), p.gn);
  G.handL = p.wh >= 0.5 && w ? cqMix(hL, H, clamp(p.wh * 2 - 1, 0, 1)) : cqMix(hL, on(p.fk), p.gf);
  if (p.sr > 0) G.hand = cqMix(G.hand, cqSlotAt(G.c, clamp(Math.round(p.si), 1, 9), G.rt)(CQ_GRAB[Math.round(p.si)] || 26), p.sr);
  G.hand = cqReach(G.sR, G.hand); G.handL = cqReach(G.sL, G.handL);
  G.elR = cqElbow(G.sR, G.hand, p.eR); G.elL = cqElbow(G.sL, G.handL, p.eL);
  return G;
}
// the weapon in his hands, along the same at(k, w) it has on the rack
const cqHold = (G, w) => { const at = castAt(G.H, G.wa), b = CQ_SLOT[w].b + G.gp; return (k, s = 0) => at((k - b) * (G.wz == null ? 1 : G.wz), s); };
// a point of the head map (16 wide) after the head's tip
const cqTip = a => Math.round(a / 8) * 8;
function cqOnHead(G, tip, x, y) {
  const a = cqTip(tip) * D2R, dx = x - 8, dy = y - 16;
  return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) };
}
const cqAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });          // (a point of his on the stage)
// what is on the rack: everything but what he holds and what he has lost (u.lost, step 16)
const cqMask = p => (p.nrk ? 0 : p.rkm == null ? CQ_ALL & ~(1 << cqHeld(p)) : p.rkm);

// ---------------------------------------------------------------- drawing him
// a limb with some weight in it: shoulder cap, upper arm, forearm thick below the elbow
function cqArm(s, e, h, S) { prPart(); prCap(s, e, 4.4, 3.4, S); prPart(); prChain([e, cqMix(e, h, 0.35), h], [3.4, 3.7, 2.4], S); }
// a fist; n: fingers shut round something that runs along ang (or open, spread 0..1)
function cqFist(h, S, ang, spread = 0) {
  if (spread > 0.3) { prPart(); prEll(h, 2.6, 2.4, S); for (const d of [-2.2, -0.6, 1, 2.4]) { prPart(); prNoRim(); prCap(cqOff(h, d * 0.8, 1), cqOff(h, d * (0.9 + 0.5 * spread), 2 + 3 * spread), 0.9, 0.7, S); } return; }
  prPart(); prEll(h, 3.1, 2.9, S); const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  for (const d of [-1.8, 0, 1.8]) prLine({ x: h.x + c * d - s * 1.8, y: h.y + s * d + c * 1.8 }, { x: h.x + c * d + s * 1, y: h.y + s * d - c * 1 }, S.d, true);
}
function cqTorso(G) {
  const x = G.lean, y = G.hipY, T = y + G.bw, M = y + G.bw * 0.5, sR = G.sR, sL = G.sL;
  return [{ x: sR.x - 3, y: T - 21 }, { x: x - 5, y: T - 25 }, { x: x + 6, y: T - 25 }, { x: sL.x + 2, y: T - 21 }, { x: x * 0.7 + 12, y: M - 11 }, { x: x * 0.3 + 10, y: y + 1 }, { x: x * 0.3 - 10, y: y + 1 }, { x: x * 0.7 - 12, y: M - 10 }];
}
// a plaited rope of hair down P: strands laid over each other from side to side, w wide at the top; returns a point d along it
function cqBraid(P, w, R) {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
  const at = d => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) || 0.01; if (d <= l || i === P.length - 1) return { q: cqMix(P[i - 1], P[i], Math.min(1, d / l)), a: Math.atan2(P[i].y - P[i - 1].y, P[i].x - P[i - 1].x) }; d -= l; } };
  for (let d = 0, n = 0; d < tot - 2 && n < 40; n++) {
    const k = d / tot, hw = w * (1 - 0.5 * k), { q, a } = at(d), side = n % 2 ? 1 : -1, nx = -Math.sin(a) * side, ny = Math.cos(a) * side, ux = Math.cos(a), uy = Math.sin(a);
    const A = { x: q.x + nx * hw - ux, y: q.y + ny * hw - uy }, B = { x: q.x - nx * hw * 0.35 + ux * (hw * 1.1), y: q.y - ny * hw * 0.35 + uy * (hw * 1.1) };
    prPart(); prNoRim(); prCap(A, B, hw * 0.62, hw * 0.5, R); L.push([A, B]); d += hw * 0.95;
  }
  for (const [A, B] of L) prDot(cqMix(A, B, 0.3), R.h);
  return at;
}
ART.collector = {
  rest: 'idle', mirror: true, wonPose: 'bow', poses: CQ_POSES, tall: 86, hitY: 40, hitX: 8, front: 10, mass: 2, stride: 18, face: { x: 4, y: -58 }, stepSfx: 'cqStep',
  shoulder: p => cqRig(p).sR,
  draw(p, st, o = {}) {
    const ch = castRamps(CQ), R = CQ.R, G = cqRig(p), CL = o.cloth || clothRest(ART.collector.cloth(p, 0)), x = G.lean, y = G.hipY, wx = x * 0.3, w = cqHeld(p), mask = cqMask(p), has = id => !!(mask >> id & 1), back = p.wl > 0.5;
    prBegin(-170, -190, 170, 24);
    // ---- behind him: the rack, the shield on it, a weapon on its way in or out
    const rest = id => CQ_SLOT[id].a + G.rt + (id === 6 ? p.fix : 0), ang = id => { const C = CL['w' + id]; return C ? Math.atan2(C[1].y - C[0].y, C[1].x - C[0].x) / D2R : rest(id); };
    if (!p.nrk) cqRack(G.c, R, G.rt, has, ang, id => CL['k' + id], p.rg);          // (nrk: it is stood in the road, not on him)
    const SR = cqShieldRack(G.c, G.rt); if (has(3)) cqShield(SR.c, SR.ang, 1, R);
    const weapon = () => {
      if (!w || w === 2) return; const at = cqHold(G, w); if (typeof cqHeldDraw === 'function' && cqHeldDraw(w, G, p, R, at, CL)) return; cqWeapon(w, at, R, p.ws); if (CQ_SLOT[w].C) cqTassel(cqTie(w, at), CL['k' + w], R[CQ_SLOT[w].C], w);
    };
    if (back) weapon();
    // the shield between the rack and his arm: round behind him, edge on half way
    const shield = () => {
      const k = p.sh, A = { x: G.handL.x + p.shx, y: G.handL.y + p.shy }, c = cqMix(SR.c, A, k); c.y += 5 * Math.sin(k * Math.PI);
      cqShield(c, lerp(SR.ang, p.sha, k), k < 0.5 ? Math.cos(k * 2 * Math.PI / 2) : lerp(0, p.sht, (k - 0.5) * 2), R);
    };
    if (w === 3 && p.sh < 0.75 && !p.shOut) shield();
    // the cloak: torn, nearly to the ground
    { const A = CL.c1, B = CL.c2, n = A.length, hem = []; for (let i = 1; i < 6; i++) { const q = cqMix(A[n - 1], B[n - 1], i / 6); hem.push({ x: q.x, y: q.y - (i % 2 ? 3.4 : 0) }); }
      prPart(); prPoly(A.concat(hem, B.slice().reverse()), R.redP, 0.5); prStrokes(R.redP, 1.7, { len: 12, wid: 1, seed: 4, clump: 0.3 });
      for (const k of [0.3, 0.62]) for (let i = 1; i < n - 1; i++) prLine(cqMix(A[i], B[i], k), cqMix(A[i + 1], B[i + 1], k), R.redP.d, true); }
    // the arms: the far one in bronze, with a green pauldron; the near one in a red vambrace, with a great iron one
    const farArm = () => {
      const S = G.sL, E = G.elL, H = G.handL; cqArm(S, E, H, R.leg);
      prPart(); prCap(cqMix(E, H, 0.2), cqMix(E, H, 0.85), 4, 3.2, R.bronze); for (const k of [0.35, 0.55, 0.75]) { const q = cqMix(E, H, k); prDot(q, R.bronze.h); prDot(cqOff(q, 0, 1), R.bronze.d); }
      cqFist(H, R.bronze, G.wa, p.lfg); prPart(); prEll(cqOff(S, 1, 0), 5.4, 4.6, R.greenP); prLine(cqOff(S, -3, 2.6), cqOff(S, 5, 2.6), R.greenP.h, true);
    };
    const raised = G.hand.y < G.sR.y - 13;          // (lifted over his head, the arm goes up behind it, never across his face)
    const nearLimb = () => {
      const S = G.sR, E = G.elR, H = G.hand; cqArm(S, E, H, R.leg);
      prPart(); prCap(cqMix(E, H, 0.15), cqMix(E, H, 0.8), 4, 3.2, R.redP); { const n = { x: -(H.y - E.y) / CQ_ARM * 3, y: (H.x - E.x) / CQ_ARM * 3 }; for (const k of [0.3, 0.5, 0.7]) { const q = cqMix(E, H, k); prLine(cqOff(q, -n.x, -n.y), cqOff(q, n.x, n.y), R.redP.d, true); prDot(cqOff(q, -1, -1), R.redP.h); } }
      cqFist(H, R.hide, G.wa, p.fgr);
    };
    const nearArm = () => {
      const S = G.sR, E = G.elR; if (raised) cqFist(G.hand, R.hide, G.wa, p.fgr); else nearLimb();
      // (three plates, the top one dented: they ride up the arm as it lifts)
      const u = clamp((S.y - E.y) / CQ_ARM, -1, 1), f = clamp((E.x - S.x) / CQ_ARM, -1, 1), s = cqOff(S, -1.5 + 1.5 * f, 1 - 1.5 * u), d = { x: f * 0.8, y: 1 - 0.75 * Math.max(0, u) };
      for (const [k, rx, ry] of [[6.4, 5, 3.2], [3.4, 5.8, 3.8], [-0.2, 6.2, 4.6]]) { const q = cqOff(s, d.x * k, d.y * k); prPart(); prEll(q, rx, ry, R.iron); prLine(cqOff(q, -rx + 1, ry - 1.6), cqOff(q, rx - 1, ry - 1.6), R.iron.h, true); if (k > 0) for (const i of [-4, 0, 4]) prDot(cqOff(q, i, 0.6), R.bronze.h); }
      for (const [i, j] of [[1, -3], [2, -3], [2, -2]]) prDot(cqOff(s, i, j), R.iron.d); prDot(cqOff(s, 3, -2), R.steel.h);
    };
    if (!(p.lf > 0.5)) farArm();
    // legs: greaves from two armies
    const LEGS = [[G.back, R.blueP, R.iron], [G.front, R.iron, R.bronze]], crossed = p.sit > 0.5, thigh = L => { prPart(); prCap(L.H, L.K, 5, 4.2, R.leg); prStrokes(R.leg, 1.5, { len: 8, wid: 1, seed: 3 }); };
    const shin = ([L, P, kn]) => {
      const sl = Math.hypot(L.F.x - L.K.x, L.F.y - L.K.y) || 1, n = { x: -(L.F.y - L.K.y) / sl, y: (L.F.x - L.K.x) / sl };
      prPart(); prCap(L.K, L.F, 4, 3, P); prLine(cqOff(L.K, -n.x * 2, -n.y * 2), cqOff(L.F, -n.x * 1.5, -n.y * 1.5 - 2), P.h, true); prLine(cqOff(L.K, n.x * 2, n.y * 2), cqOff(L.F, n.x * 1.5, n.y * 1.5 - 2), P.d, true);
      for (const k of [0.34, 0.68]) { const q = cqMix(L.K, L.F, k); prLine(cqOff(q, -n.x * 3.4, -n.y * 3.4), cqOff(q, n.x * 3.4, n.y * 3.4), R.hide.m, true); }          // (the straps that hold them on)
      prPart(); prEll(L.K, 4, 3.6, kn); prDot(cqOff(L.K, 0, -1.6), kn.h); prDot(cqOff(L.K, 1, -1.6), kn.h);
      const si = L.F.x < L.K.x ? -1 : 1, ft = crossed ? { a: cqOff(L.F, si, 0.2), b: cqOff(L.F, si * 5, -0.6) } : { a: cqOff(L.F, -2.4, 0.6), b: cqOff(L.F, 5.6, 1.2) };
      prPart(); prCap(ft.a, ft.b, 2.6, 1.8, P); prDot(cqOff(ft.b, -0.6, -1.2), P.h);
    };
    for (const g of LEGS) { thigh(g[0]); if (!crossed) shin(g); }
    // the plates at his hips: plain leather, red lacquer, green scale. Each hangs from the belt and swings
    for (const [k, dx, W, l] of [['h1', -9, R.hide, 10], ['h3', 5, R.greenP, 11], ['h2', -2, R.redP, 12]]) {
      const C = CL[k], a = { x: wx + dx, y: y - 1 }, t = Math.atan2(C[1].y - C[0].y, C[1].x - C[0].x), sk = 1 - 0.45 * p.sit, d = { x: Math.cos(t), y: Math.sin(t) }, e = i => ({ x: a.x + d.x * i * sk, y: a.y + d.y * i * sk });
      prPart(); prPoly([a, cqOff(a, 8, 0), cqOff(e(l), 8.6, 0), cqOff(e(l), -0.6, 0)], W, 0.5);
      for (let i = 2; i < l; i += 3) { const q = e(i); prLine(q, cqOff(q, 8, 0), W.d, true); for (let j = 1; j < 8; j += 3) prDot(cqOff(q, j, -1), W.h); }
    }
    if (crossed) for (const g of [LEGS[1], LEGS[0]]) shin(g);          // (sat down: his shins crossed in front of the lot)
    // the breastplate: a blue-steel half riveted to a bronze half, mail showing at the waist, an old cut across it
    prPart(); prPoly(cqTorso(G), R.iron, 0.9);
    for (let j = -8; j < 0; j += 2) for (let i = -9; i < 10; i += 2) { const q = { x: x * 0.4 + i + (j % 4 ? 1 : 0), y: y + j }; prDot(q, R.iron.l); prDot(cqOff(q, 1, 0), R.iron.d); }
    const mid = x * 0.8 + 2 - 5 * p.tw, T = y + G.bw, M = y + Math.round(G.bw * 0.5);
    prPart(); prPoly([{ x: G.sR.x - 2, y: T - 21 }, { x: x - 4, y: T - 25 }, { x: mid, y: T - 24 }, { x: mid - x * 0.2, y: M - 8 }, { x: x * 0.6 - 6, y: M - 7 }, { x: x * 0.7 - 12, y: M - 12 }], R.blueP, 0.95);
    prLine({ x: x - 9, y: T - 19 }, { x: x * 0.6 - 4, y: M - 10 }, R.blueP.d, true); prLine({ x: x - 8, y: T - 19 }, { x: x * 0.6 - 3, y: M - 10 }, R.blueP.h, true);
    prPart(); prPoly([{ x: mid, y: T - 24 }, { x: x + 7, y: T - 25 }, { x: G.sL.x + 2, y: T - 20 }, { x: x * 0.7 + 12, y: M - 11 }, { x: mid - x * 0.2, y: M - 8 }], R.bronze, 0.8);
    for (let k = -22; k < -9; k += 3) { prDot({ x: mid, y: T + k }, R.steel.h); prDot({ x: mid, y: T + k + 1 }, R.iron.d); }
    // the strap the rack hangs by, and his belt
    if (p.rg < 0.5 && !p.nrk) { prPart(); prCap({ x: G.sL.x - 2, y: T - 24 }, { x: wx - 9, y: y - 4 }, 1.4, 1.4, R.hide); for (const k of [0.2, 0.45, 0.7]) prDot(cqMix({ x: G.sL.x - 2, y: T - 24 }, { x: wx - 9, y: y - 4 }, k), R.bronze.h); }
    prPart(); prCap({ x: wx - 11, y: y - 1 }, { x: wx + 11, y: y - 1 }, 2, 2, R.hide); prPart(); prEll({ x: wx + 4, y: y - 1 }, 2.6, 2.6, R.bronze); prDot({ x: wx + 3.4, y: y - 2 }, R.bronze.h);
    if (raised) nearLimb();
    // ---- his head, and the braid: one thick plait in two bronze rings, its end loose
    { const X = Math.round(G.headX), Y = Math.round(G.headY); prPart(); prArtRot(CQ.heads[clamp(Math.round(p.face || 0), 0, 5)], ch, X - 2, Y, cqTip(p.tip), X + 8, Y + 16); }
    { const P = CL.bd, at = cqBraid(P, 3.2, R.grey), e = P[P.length - 1], f = P[P.length - 2], D = Math.hypot(e.x - f.x, e.y - f.y) || 1, u = { x: (e.x - f.x) / D, y: (e.y - f.y) / D };
      for (const d of [6, 18]) { const { q, a } = at(d), n = { x: -Math.sin(a), y: Math.cos(a) }, r = d < 9 ? 2.5 : 2; prPart(); prCap({ x: q.x - n.x * r, y: q.y - n.y * r }, { x: q.x + n.x * r, y: q.y + n.y * r }, 1.2, 1.2, R.bronze); prDot(cqOff(q, -0.6, -0.4), R.bronze.h); }
      for (const s of [-0.4, 0, 0.4]) { prPart(); prNoRim(); prCap(e, { x: e.x + u.x * 3.6 - u.y * 3.6 * s, y: e.y + u.y * 3.6 + u.x * 3.6 * s }, 1, 0.5, R.grey); } }
    // ---- in front of him: the weapon, then the hands that are on it
    if (w === 2) { // the rope: a coil in the near hand, across to the far one, and down to the weight
      const P = CL.rp, e = P[P.length - 1], rope = Q => { for (let i = 0; i < Q.length - 1; i++) { prPart(); prNoRim(); prCap(Q[i], Q[i + 1], 0.9, 0.9, R.rope); if (i % 2) prDot(Q[i], R.rope.h); } };
      if (p.wh > 0.5) { const A = G.hand, B = G.H, m = cqOff(cqMix(A, B, 0.5), 0, 5); rope([A, cqMix(A, m, 0.5), m, cqMix(m, B, 0.5), B].map((q, i) => cqOff(q, 0, i % 2 ? 1.4 : 0))); }
      if (!p.chOut) { rope(P); const d = Math.hypot(e.x - P[P.length - 2].x, e.y - P[P.length - 2].y) || 1, u = { x: (e.x - P[P.length - 2].x) / d, y: (e.y - P[P.length - 2].y) / d };
      cqWeight({ x: e.x + u.x * 5, y: e.y + u.y * 5 }, R, lerp(6.6, 5, p.sl || 0)); cqTassel({ x: e.x - u.x, y: e.y - u.y }, CL.k2, R.blue, 2); }          // (chOut: they are out in the world, collector-hammer.js)
    }
    if (p.lf > 0.5 && w !== 3) farArm();
    if (!back) weapon();
    if (w === 3 && p.sh >= 0.75 && !p.shOut) { if (p.lf > 0.5) farArm(); shield(); }
    else if (w && w !== 3 && (p.wh > 0.5 || p.gf > 0.5) && !back) cqFist(G.handL, R.bronze, G.wa);
    nearArm();
    if (w === 2) { const H = G.hand; for (const [i, j] of [[0, 4.5], [1.4, 5.4], [-1.2, 5]]) { prPart(); prNoRim(); const Q = Array.from({ length: 9 }, (_, n) => { const a = n / 8 * 2 * Math.PI; return { x: H.x + i + Math.sin(a) * 2.6, y: H.y + j - Math.cos(a) * 4.6 }; }); prChain(Q, Q.map(() => 0.8), R.rope); } cqFist(H, R.hide, 0); }
    sprKeep(st, true, o.tint, '#ffe6cc');
  },
  cloth(p) {
    const G = cqRig(p), x = G.lean, y = G.hipY, wx = x * 0.3, w = cqHeld(p), mask = cqMask(p), f = p.cfl || 0, up = G.drop > 14 ? 1 : 0, o = {}, ts = p.tsw || 0;
    o.bd = { at: cqOnHead(G, p.tip, 10.5, 19.5), dir: 92, n: 8, seg: 3.1, droop: 0.4, K: 16, Z: 0.3, wave: 1.5, wf: 1.1, bend: 28, front: 40 };
    o.c1 = { at: { x: G.sR.x - 1, y: y - 18 + G.bw }, dir: 100 + 46 * f, n: 8, seg: 5.5, droop: 0.4, K: 9, Z: 0.34, wave: 2.4, wf: 1.3, bend: 34, front: 4 };
    o.c2 = { at: { x: x + 1, y: y - 20 + G.bw }, dir: 94 + 40 * f, n: 8, seg: 5.5, droop: 0.4, K: 10, Z: 0.34, wave: 2, wf: 1.5, bend: 34, front: 8 };
    const st = clamp((p.ff - p.fb - 18) / 24, 0, 1);
    for (const [k, dx, d] of [['h1', -9, 1], ['h2', -2, 0.2], ['h3', 5, -1]]) o[k] = { at: { x: wx + dx, y: y - 1 }, dir: p.sit > 0.5 ? 90 - 40 * d : 90 + 22 * d * st, n: 2, seg: 11, droop: 0, K: 22, Z: 0.16, bend: 26, front: 99 };
    for (const id of CQ_ORDER) {
      const S = CQ_SLOT[id], on = mask >> id & 1, a = S.a + G.rt + (id === 6 ? p.fix : 0);
      const sp = cqTurned(castAt(G.c, a)); if (on) o['w' + id] = { at: G.c, dir: a, n: 2, seg: 40, droop: 0, K: 34 + 14 * hash2(id, 3, 5), Z: 0.1, bend: 4, front: 99 };
      if (S.C && (on || w === id)) {
        let at = on ? cqTie(id, sp) : id === 2 ? G.H : cqTie(id, cqHold(G, id));
        if (!on && id === 2) { const u = castAt(G.H, p.rs > 0.5 ? G.wa : 90); at = u(p.rl - 1); }
        o['k' + id] = { at, dir: 92 + 10 * (hash2(id, 1, 2) - 0.5) + 34 * ts, n: 7, seg: id === 1 ? 3.5 : 2.4, droop: 0.7, K: 12, Z: 0.22, wave: 5, wf: 1.2 + 0.4 * hash2(id, 2, 2), bend: 40, front: 99 };
      }
    }
    if (w === 2) o.rp = { at: G.H, dir: G.wa, n: 8, seg: Math.max(0.3, p.rl / 7), droop: 1 - p.rs, K: lerp(8, 90, p.rs), Z: lerp(0.07, 0.4, p.rs), wave: 0, bend: 40, front: 99 };
    return o;
  },
  hurt(h, p) {
    const w = cqHeld(p || {}), k = h.parry ? 0.6 : 1, o = { lean: (p ? p.lean : 0) - 3 * k, tip: (p ? p.tip : 0) - 10 * k, drop: (p ? p.drop : 0) + 2, face: h.parry ? 4 : 1, sho: 1.5 };
    return w === 1 && h.parry ? Object.assign(o, { rHx: 8, rHy: -44, gn: 1, nk: 12 }) : o;
  },
};
