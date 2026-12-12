'use strict';
// THE COLLECTOR: what all his later weapons share (plan 45, steps 18 to 25). Their timings and rules: collector2-moves.js. Each
// has a file of its own after this one, and gives its moves to cqMove(id, { ... }):
//   path(a, H, B, E)   where he goes, as in CQ_PATH (none: he stays where he is)
//   air(a, T)          off the ground: { up, roll }, or null          flip(a, T)  turned his back on them          sc(a, T)  how big he is (far off)
//   body(a, T, p)      { out: his weapon is in the world, sh: the shield is, still: his feet don't walk }
//   drag(a, T, u)      a fighter moved about by it: { x, y, up, flip, roll, pose }, or null
//   world(q, D, near)  what there is of it out in the world; D { v, a, T, t, dir }, near: in front of everybody
//   floor(q, D)        the same, under everybody
//   fx(X)              effects and sounds: X is the box of tools cqKitFx makes
//   cam(a, t, go)      go(k, x, y, zoom), as Mountain Wheel does          dark(a, t)  slow(a, t)
// cqHeldDraw: the weapons that are more than one piece in his hands (the hooks, the staff in three, the whip).
const CQ_MV = {};
const cqStand = (a, H) => [[a.t0, H], [a.t0 + 1, H]];
function cqMove(id, M) { CQ_MV[id] = M; CQ_PATH[id] = M.path || cqStand; }
const cqWin = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
const cqTg = (a, b) => b.tgt || a.target;
// a place beside somebody, n px in front of them (toward him)
const cqBy = (a, u, n, y = 0) => ({ x: u.x - View.dirOf(a.actor) * n, y: u.y + y });
// a smooth way through K: [[time, x, y, up], ..]
function cqSpl(K, T) {
  const n = K.length; if (T <= K[0][0]) return { x: K[0][1], y: K[0][2], up: K[0][3] || 0 }; if (T >= K[n - 1][0]) return { x: K[n - 1][1], y: K[n - 1][2], up: K[n - 1][3] || 0 };
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], P = K[i - 1] || A, N = K[i + 2] || B, h = B[0] - A[0], u = (T - A[0]) / h, o = {};
  ['x', 'y', 'up'].forEach((c, j) => { const a = A[j + 1] || 0, b = B[j + 1] || 0, m0 = P === A ? (b - a) / h : (b - (P[j + 1] || 0)) / (B[0] - P[0]), m1 = N === B ? (b - a) / h : ((N[j + 1] || 0) - a) / (N[0] - A[0]), u2 = u * u, u3 = u2 * u; o[c] = (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * m1; });
  return o;
}
// the same way, as one of his paths
function cqWay(K) { const P = [], Z = K[K.length - 1][0]; for (let T = K[0][0]; T < Z; T += 0.025) P.push([T, cqSpl(K, T)]); P.push([Z, cqSpl(K, Z)]); return P; }
// thrown from height h0 to h1 over a time of D, over the top at height h
function cqArc(s, D, h0, h1, h) { const k = clamp(s / D, 0, 1); return lerp(h0, h1, k) + 4 * (h - Math.max(h0, h1) * 0.5) * k * (1 - k); }

// ---------------------------------------------------------------- standing with each of them, and changing to it
{
  const A = cqPoseAdd, R = { wh: 0, rHx: 5, rHy: -30, lHx: 15, lHy: -26, ff: 10, fb: -8, tip: 4 };
  // the hooks: one in each hand, loose, the points down and out
  A('idleO', { w: 5, ff: 12, fb: -11, drop: 2, lean: 2, tip: 6, wh: 0, rHx: -8, rHy: -27, wa: 46, gp: 0, ws: 1, o2: 1, lHx: 21, lHy: -30, wa2: 18, ws2: 1 });
  // the fork over his shoulder like a man on his way home from a field
  A('idleF', Object.assign({}, R, { w: 6, rHx: 7, rHy: -34, wa: -128, gp: 13, ws: 1, lHx: 15, lHy: -25, lean: 1 }));
  // the staff straight up beside him, two fingers on it
  A('idleT', { w: 7, ff: 8, fb: -7, tip: 2, rHx: -8, rHy: -28, lHx: 25, lHy: -35, wh: 1, wa: -89, gp: 30 });
  // the axe head down on the road, both hands on the end of the handle
  A('idleX', { w: 8, ff: 12, fb: -10, drop: 2, lean: 3, tip: 8, wh: 0, rHx: 15, rHy: -44, wa: 84, gp: 7, ws: 1, gf: 1, fk: 4, face: 0 });
  // the whip coiled in his hand at his hip
  A('idleC', { w: 9, ff: 11, fb: -10, drop: 1, tip: 2, wh: 0, rHx: 11, rHy: -31, wa: 4, gp: 4, ws: 1, lHx: -8, lHy: -28, lean: 1 });
  // the axe stuck: he has hold of it and it isn't coming
  A('axStuck', { w: 8, ff: 18, fb: -13, drop: 12, lean: 10, tip: 22, wh: 0, rHx: 18, rHy: -38, wa: 58, gp: 8, ws: 1, gf: 1, fk: 8, face: 4 });
  Object.assign(CQ_REST, { 5: 'idleO', 6: 'idleF', 7: 'idleT', 8: 'idleX', 9: 'idleC' });
}
// home over his near shoulder into its slot, and out again
for (const w of [5, 6, 7, 8, 9]) {
  const N = CQ_REST[w], S = CQ_SLOT[w], g = CQ_GRAB[w] - S.b, a = S.a, hand = k => ({ rHx: -7 + Math.cos(a * D2R) * (CQ_GRAB[w] + k), rHy: -35 + Math.sin(a * D2R) * (CQ_GRAB[w] + k) }), one = { wh: 0, gn: 0, gf: 0, o2: 0 };
  const up = { rHx: 4, rHy: -66, wa: -70, gp: Math.min(g, 24), drop: 0, lean: 0, tip: -2, sho: 4, lHx: 18, lHy: -32, tw: 0.3 }, over = Object.assign(hand(12), { wl: 1, wa: a + 14, gp: g, drop: 0, sho: 2, tip: 4, lHx: 17, lHy: -31, lean: 0, tw: -0.1 });
  CQ_HOME[w] = [[0, cqP(N)], [0.14, cqP(N, one, { drop: 4, lean: 3, tip: 8 })], [0.38, cqP(N, one, up), 'out'], [0.58, cqP(N, one, over, { sl: 0.4, sd: 14 })], [0.7, cqP(N, one, over, { sl: 1, sd: 12 })], [0.82, cqP(N, one, over, hand(0), { wa: a, sl: 1, sd: 0, drop: 2, tip: 6 }), 'in']];
  CQ_DRAW[w] = [[0, cqP(N, one, over, hand(0), { wa: a, sl: 1, sd: 0 })], [0.15, cqP(N, one, over, { wa: a, sl: 1, sd: 13 }), 'out'], [0.36, cqP(N, one, up, { wl: 0, sl: 0, tw: 0.5 })], [0.6, cqP(N, { o2: 0, rHy: CQ_POSES[N].rHy - 6, drop: 0 }), 'out'], [0.74, cqP(N, { drop: CQ_POSES[N].drop + 4, lean: 3, tip: 9 }), 'in'], [1.05, cqP(N)]];
  CQ_CUES['H' + w] = [[0.12, cqSay('cqCloth')], [0.24, cqSay('cqSwing')], [0.82, cqJolt(0.9, w === 9 ? 'cqSlotIron' : 'cqSlot')]]; CQ_CUES['D' + w] = [[0.02, cqSay('cqDraw')], [0.26, cqSay('cqSwing')], [0.74, cqThud(12, 2, w === 8 ? 2 : 0.5, w === 8 ? 'cqPlant' : 'cqCloth')]];
}
CQ_HOME[4] = [[0, cqP('idleW')], [0.3, cqP('idleW', { rHx: 2, rHy: -62, wa: -70 })], [0.5, cqP('idleW', { wl: 1, sl: 0.6, rHx: -18, rHy: -66, wa: -125 })], [0.7, cqP('idleW', { wl: 1, sl: 1, rHx: -20, rHy: -58, wa: -135 })]]; CQ_CUES.H4 = [[0.1, cqSay('cqCloth')], [0.7, cqSay('cqWood')]];
// what he does with it while he waits
function cqHabit(p, q, w) {
  if (w === 5) cqPlay(p, q, [[2, null], [2.2, { rHy: -31 }], [2.5, { wa: 226, rHy: -31 }], [2.8, { wa: 406, rHy: -31 }], [2.81, { wa: 46, rHy: -31 }], [3.1, null]]);          // (one turned over round his wrist)
  else if (w === 6) cqPlay(p, q, [[2, null], [2.3, { rHy: -38, drop: 0 }], [2.45, { rHy: -33, drop: 2 }, 'in'], [2.7, null]]);          // (hitched up on his shoulder)
  else if (w === 7) cqPlay(p, q, [[2, null], [2.3, { lHy: -39, tip: -4, face: 5 }], [2.6, { wa: -97, lHx: 26, tip: -4, face: 5 }], [3.0, { wa: -80, lHx: 23, tip: -4, face: 5 }], [3.4, { wa: -92, tip: -2, face: 5 }], [3.8, null]]);          // (let sway, and caught)
  else if (w === 8) cqPlay(p, q, [[2, null], [2.5, { lean: -4, drop: 0, tip: -8, sho: 2, rHx: 11, face: 3 }], [3.1, { lean: -4, drop: 0, tip: -8, sho: 2, rHx: 11, face: 3 }], [3.6, null]]);          // (his back stretched)
  else if (w === 9) cqPlay(p, q, [[2, null], [2.16, { rHy: -36, wa: -14 }], [2.3, { rHy: -29, wa: 10 }, 'in'], [2.46, { rHy: -34, wa: -10 }], [2.6, { rHy: -30, wa: 8 }, 'in'], [3, null]]);          // (the links shaken straight)
}

// ---------------------------------------------------------------- the ones in more than one piece
// one hooked blade, from the hand: a point behind it, a guard like a moon over the knuckles, a long edge, and the hook
const CQ_OK = 27;          // (from his hand to the hook)
function cqHook(at0, R, side = 1) {
  const at = (k, w = 0) => at0(k, w * side);
  prPart(); prCap(at(-7), at(4), 1.2, 1.4, R.hide); prPart(); prPoly([at(-13, 0), at(-7, -1.6), at(-7, 1.6)], R.steel, 0.5);
  prPart(); prChain([at(-5, -1), at(-4, -5.4), at(0, -6.8), at(4, -5.4), at(5, -1)], [0.7, 1.1, 1.3, 1.1, 0.7], R.bronze);
  prPart(); prChain([at(4), at(18, -0.4), at(25, -0.2), at(29, 2), at(29.5, 5.6), at(26, 8), at(23, 7)], [1.4, 1.6, 1.6, 1.5, 1.3, 0.9, 0.4], R.steel, 0.6); prLine(at(6, -1.6), at(25, -1.6), R.steel.h, true);
}
const CQ_S3 = 17;          // (each piece of the staff)
// the staff in three: at the joints j0 .. j3 (its near end, the two chains, its far end), from the pose
function cqPieces(G, p) { const P = [], H = G.H, an = [G.wa, G.wa + p.wb, G.wa + p.wb + p.wc]; let q = castAt(H, G.wa)(-5); for (let i = 0; i < 3; i++) { const e = castAt(q, an[i])(CQ_S3); P.push([q, e, an[i]]); q = castAt(e, i < 2 ? (an[i] + an[i + 1]) / 2 : an[i])(4); } return P; }
function cqPiece(A, B, R) { prPart(); prCap(A, B, 1.5, 1.5, R.iron); prLine(cqOff(A, 0, -0.9), cqOff(B, 0, -0.9), R.iron.h, true); for (const k of [0.04, 0.96]) { prPart(); prEll(cqMix(A, B, k), 1.9, 1.9, R.bronze); } }
// (collector.js asks) draws what he holds by itself, or false for one whole weapon
function cqHeldDraw(w, G, p, R, at, CL) {
  if (w === 5 && p.sl < 0.5) {
    const a = castAt(G.H, G.wa), tas = (q, k) => CL.k5 && cqTassel(q, CL.k5.map(o => cqOff(q, o.x - CL.k5[0].x, o.y - CL.k5[0].y)), R.green, k);
    cqHook(a, R, p.ws); tas(a(-12), 5);
    if (p.lk > 0.5) { const t = a(28, 4 * p.ws), b = castAt(t, p.wa2); const c = (k, s = 0) => b(26 - k, -s); cqHook(c, R, p.ws2); tas(c(-12), 6); }
    else if (p.o2 > 0.5) { const b = castAt(G.handL, p.wa2); cqHook(b, R, p.ws2); tas(b(-12), 6); }
    return true;
  }
  if (w === 7 && p.s3 > 0.5) { const P = cqPieces(G, p); P.forEach(([A, B], i) => { if (i) { prPart(); prNoRim(); prCap(P[i - 1][1], A, 0.8, 0.8, R.steel); } cqPiece(A, B, R); }); const e = P[2][1]; if (CL.k7) cqTassel(e, CL.k7.map(o => cqOff(e, o.x - CL.k7[0].x, o.y - CL.k7[0].y)), R.white, 7); return true; }
  if (w === 9 && p.sl < 0.5) {
    const a = castAt(G.H, G.wa); prPart(); prCap(a(-8), a(6), 1.7, 1.5, R.hide); prPart(); prCap(a(6), a(8), 1.9, 1.5, R.bronze); prPart(); prCap(a(-9), a(-8), 2, 2, R.bronze);
    if (!p.whOut) { const c = a(7), n = 11; for (let i = 0; i < 2 * n; i++) { const f = k => { const g = k / n * TAU + 0.6, r = k < n ? 1 : 0.8; return { x: c.x + 5.4 * r * Math.sin(g), y: c.y + 7 - 7.6 * r * Math.cos(g) }; }; prPart(); prNoRim(); prCap(cqMix(f(i), f(i + 1), 0.15), cqMix(f(i), f(i + 1), 0.85), 1.1, 0.9, i % 2 ? R.iron : R.steel); } if (CL.k9) cqTassel(cqOff(c, 4, 12), CL.k9.map(o => cqOff(cqOff(c, 4, 12), o.x - CL.k9[0].x, o.y - CL.k9[0].y)), R.teal, 9); }
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- his weapons out in the world
const cqLit = (q, st, x, y, o) => { const l = Light.at(x); sprDraw(q, st, x, y, Object.assign({ shade: l.shade, rimL: l.rimL, rimR: l.rimR }, o)); };
// any one of them, its middle (k px up from its butt) at (x, y), turned to an. dir: the way forward is
function cqLoose1(q, st, id, x, y, an, dir, k = null, side = 1) {
  const n = Math.round((((an % 360) + 360) % 360) / 7.5) % 48, key = id + '|' + n + '|' + side; st.spr = st.spr || {}; const s = st.spr[key] || (st.spr[key] = {}), S = CQ_SLOT[id];
  if (!s.done) {
    s.done = true; castRamps(CQ); prBegin(-84, -84, 84, 84); const m = k == null ? (S.b + S.L) / 2 : S.b + k, a0 = castAt({ x: 0, y: 0 }, n * 7.5), at = (g, w = 0) => a0(g - m, w);
    if (id === 5) cqHook((g, w = 0) => a0(g - (k == null ? 10 : k), w), CQ.R, side); else cqWeapon(id, at, CQ.R, side); sprKeep(s, true, null, '#ffe6cc');
  }
  cqLit(q, s, Math.round(x), Math.round(y), { flip: dir < 0 });
}
// its ribbon, trailing after it: the last n places of a point of it
function cqRib(q, P, w, R, T, seed = 1) { if (P.length > 1) chSilk(q, P.map((p, i) => ({ x: p.x, y: p.y, w: Math.min(1, i / 3 + 0.3) * (1 - 0.5 * i / P.length) })), w, R, i => Math.sin(i * 0.5 + T * 9 + seed), 0); }
// the tower shield: ang the way it stands from its foot, turn how much of its face is to us (CQ: cqShield). (x, y): its middle
function cqDoor(q, st, x, y, ang, turn, dir, sc = 1) {
  const n = Math.round((((ang % 360) + 360) % 360) / 6) % 60, u = Math.round(clamp(turn, -1, 1) * 8) / 8, key = n + '|' + u; st.spr = st.spr || {}; const s = st.spr[key] || (st.spr[key] = {});
  if (!s.done) { s.done = true; castRamps(CQ); prBegin(-44, -44, 44, 44); const a = castAt({ x: 0, y: 0 }, n * 6); cqShield(a(-16), n * 6, u, CQ.R); sprKeep(s, true, null, '#ffe6cc'); }
  if (sc !== 1) { q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(sc, sc); cqLit(q, s, 0, 0, { flip: dir < 0 }); q.restore(); } else cqLit(q, s, Math.round(x), Math.round(y), { flip: dir < 0 });
}

// ---------------------------------------------------------------- on him, every frame
// (collector-halberd.js asks, while he is in a move)
function cqKitState(v, p, a, T) {
  const M = CQ_MV[a.id]; if (!M) return; const O = M.body ? M.body(a, T, p) || {} : {}, W = M.air ? M.air(a, T) : null;
  if (O.w != null) p.w = O.w; if (O.set) Object.assign(p, O.set); if (O.out) p.w = 0; p.shOut = O.sh ? 1 : 0; p.whOut = (a.actor.wpn === 9 && !O.coil) || O.chain ? 1 : 0; if (O.still) p.nowalk = 1; if (W) { p.roll = W.roll || 0; if (W.piv) p.piv = W.piv; v.lift -= Math.round(W.up || 0); } if (M.flip && M.flip(a, T)) v.flip = !v.flip; v.st.cqS = M.sc ? M.sc(a, T) : 1;
}
{
  const k0 = ART.collector.keysOf, s0 = ART.collector.state;
  ART.collector.keysOf = function (a, K) { if (k0) K = k0.call(this, a, K); const w = a.actor.wpn, nn = a.id === 'cqNine'; if ((!(w > 2) && !nn) || !CQ_PATH[a.id]) return K; const N = [{ t: -1e3, pose: nn ? 'idleN' : CQ_REST[w], in: 0.01, ease: 'lin' }].concat(K); N.move = K.move; return N; };
  ART.collector.state = function (v, p, t, a) { if (v.st) v.st.cqS = 1; s0.apply(this, arguments); if (!(a && CQ_MV[a.id])) p.shOut = p.whOut = 0; const W = v.u.mem && v.u.mem.cqLeft; if (W) { if (W.sh) p.shOut = 1; } };
  // far off, he is drawn small (Downhill)
  const d0 = sprDraw, h0 = sprShadow, small = f => function (g, st, x, y) { const k = st && st.cqS; if (!k || k === 1) return f.apply(this, arguments); const A = Array.prototype.slice.call(arguments), X = Math.round(x), Y = Math.round(y); g.save(); g.translate(X, Y); g.scale(k, k); A[2] = 0; A[3] = 0; const r = f.apply(this, A); g.restore(); return r; };
  sprDraw = small(d0); sprShadow = small(h0);
}
// what there is of his weapon in the world, behind him and before everybody
function cqWorldAt(q, v, t, near) {
  const a = View.F && View.F.act && View.F.act.actor === v.u ? View.F.act : null, M = a && CQ_MV[a.id]; if (M && M.world && a.blows.length && !(a.cqPick && t < a.cqPick.t0 + CQ_PICK)) M.world(q, { v, a, T: cqClock(a, t), t, dir: View.dirOf(v.u), S: a.cqWS || (a.cqWS = {}) }, near);
  if (!near && v.cqGone && v.cqGone.w > 2) cqGoneAt(q, v, t);
}
// knocked out of his hands (any of them but the hammer): over and over, and into the road
function cqGoneAt(q, v, t) {
  const L = v.cqGone, s = t - L.t0, st = L.st || (L.st = {}), d = View.dirOf(v.u), D = 0.62, H = cqLen(L.w), one = (dx, up, turn, id = L.w, rest = 98, a0 = L.a0) => {
    const k = clamp(s / D, 0, 1), x1 = L.x1 + dx * d, u = s - D, h = id === 5 ? 10 : H / 2 - 7, x = lerp(L.x0, x1, k), y = lerp(L.y0, L.y1 - h, k) - 4 * up * k * (1 - k), an = s < D ? lerp(a0, rest + 360 * turn, k) : rest + 7 * Math.exp(-u * 5) * Math.cos(u * 44); cqLoose1(q, st, id, x, y, an, d); };
  if (L.w === 5) { one(-6, 66, 2, 5, 80); one(16, 46, 1, 5, 104, 20); } else one(0, 62, 1);
  if (L.w === 3) { const k = clamp(s / 0.5, 0, 1), u = s - 0.5, an = k < 1 ? lerp(-91, 6, k * k) : 6 * Math.exp(-u * 6) * Math.cos(u * 30); cqDoor(q, L.sd || (L.sd = {}), v.u.x + d * lerp(27, 46, k), L.y1 + 4 - lerp(18, 3, k * k), an, lerp(0.85, 0.4, k), d); }
}
{ const b0 = ART.collector.drawBack; ART.collector.drawBack = function (q, v, t) { if (b0) b0.call(this, q, v, t); cqWorldAt(q, v, t, false); }; FX_KINDS.cqKitFront = (q, e, u, dt, t) => cqWorldAt(q, e.v, t, true); FX_KINDS.cqKitFloor = (q, e, u, dt, t) => { const a = View.F && View.F.act, M = a && a.actor === e.v.u && CQ_MV[a.id]; if (M && M.floor && a.blows.length) M.floor(q, { v: e.v, a, T: cqClock(a, t), t, dir: View.dirOf(e.v.u) }); }; FX_FLOOR.add('cqKitFloor'); }
// taken up again out of the road, when he has no other
const CQ_PULLK = [[0, 'cqNone'], [0.26, 'cqLean'], [0.36, 'cqLean'], [0.56, 'cqLean', 'in'], [0.6, 'cqLean']];

// ---------------------------------------------------------------- the fighters he moves about
function cqDragOf(v, t) {
  const a = View.F && View.F.act, u = v.u; if (!a || u.side !== 'hero' || a.actor.kind !== 'collector' || !a.blows.length) return null; const M = CQ_MV[a.id]; if (!M || !M.drag || (a.cqPick && t < a.t0)) return null;
  const o = M.drag(a, cqClock(a, t), u); return o ? { x: Math.round(o.x == null ? u.x : o.x), y: Math.round(o.y == null ? u.y : o.y), up: Math.round(o.up || 0), flip: o.flip == null ? null : o.flip, roll: o.roll || 0, pose: o.pose } : null;
}
{
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.target, v = u && a.actor && a.actor.kind === 'collector' && (a.actor.wpn > 2 || a.id === 'cqNine') ? this.of(u) : null, o = v && cqDragOf(v, this.F.t); return o ? { x: c.x + o.x - u.x, y: c.y + o.y - u.y - o.up } : c; };
  const hook = () => { if (View.posHook && View.posHook.cqk) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || cqDragOf(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.cqk = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  // thrown about, they turn over and have no footing
  const p0 = View.poseOf; View.poseOf = function (v, t) { const r = p0.apply(this, arguments), o = v.u.side === 'hero' && !v.u.down ? cqDragOf(v, t) : null; if (o && (o.roll || o.pose)) { const P = o.pose && v.art.poses[o.pose]; r.p = Object.assign({}, r.p, P && !v.react ? P : null); if (o.roll) { r.p.roll = o.roll; r.p.piv = 22; } } return r; };
}

// ---------------------------------------------------------------- effects: the box of tools each move is given
// (pgTrail paints in six tones: fewer are spread out over the six, or the rest would come out in whatever colour was used last)
const cqSix = o => { const T = o.tones; return T && T.length < 6 ? Object.assign({}, o, { tones: Array.from({ length: 6 }, (_, i) => T[Math.round(i * (T.length - 1) / 5)]) }) : o; };
const CQ_TONE = { 3: ['#ffffff', '#ffeaa8', '#f0c034'], 5: ['#ffffff', '#a0eca8', '#3cb45c'], 6: ['#ffffff', '#ffc080', '#f08428'], 7: ['#ffffff', '#e8eef8', '#b8c0d0'], 8: ['#ffffff', '#d8c8e0', '#84748e'], 9: ['#ffffff', '#8cecdc', '#2caca0'], 4: ['#f0dcb8', '#c09c68', '#8e7046'] };
function cqKitFx(V, a, t, due, dir, v) {
  const M = CQ_MV[a.id]; if (!M || (a.cqPick && t < a.cqPick.t0 + CQ_PICK - 0.02)) return; const w = a.actor.wpn, B = cqReal(a), T0 = a.t0, E = B[B.length - 1], R = CQ_R[(CQ_SLOT[w] || {}).C] || CQ_R.pale, sd = k => Math.floor(T0 * 37 + k * 17) & 127;
  const X = { V, a, t, due, dir, v, B, T0, E, R, w, sd, gy: cqPathAt(a, t).y, at: T => cqPathAt(a, T), tone: CQ_TONE[w] };
  X.live = b => !(a.done && b.i >= a.bi); X.cut = a.done && a.bi < a.blows.length; X.tg = b => cqTg(a, b);
  X.play = (n, T, o) => { if (T == null) T = t; Sfx.play(n, Math.max(0, T - t), o); }; X.say = (k, T, n, o) => { if (due('s' + k, T)) X.play(n, T, o); };
  // where a fighter is as it lands
  X.hit = (b, up = 26) => { const u = X.tg(b), q = V.of(u); if (!q) return null; const o = M.drag ? M.drag(a, b.L, u) : null; return o ? { x: o.x == null ? u.x : o.x, y: (o.y == null ? u.y : o.y) - (o.up || 0) - up, fy: o.y == null ? u.y : o.y } : { x: u.x, y: u.y - up, fy: u.y }; };
  X.light = (x, y, r, T, life = 0.25, al = 0.38, col) => V.lights.push({ x, y, r, col: col || [255, 236, 214], a: al, t0: T, life }); X.shake = (T, amp, len = 0.16, down) => { V.shake = { t0: T, amp, dir, len, down }; };
  X.ring = (x, y, r, T, o) => Fx.kind('cqRing', Object.assign({ x, y, r, t0: T, life: 0.6, seed: sd(r) }, o)); X.rocks = (x, y, n, sp, T, d = 0) => Fx.kind('pgRocks', { x, y, n, sp, dir: d, t0: T, life: 1.3, seed: sd(n + sp) }); X.dust = (x, y, T, n = 4, d) => { for (const k of d ? [d] : [-1, 1]) Fx.dust({ x, y, dir: k, n, t0: T }); };
  X.crack = (x, y, len, T, o) => Fx.kind('pgCrack', Object.assign({ x, y, dir, len, dy: 3, w: 4, n: 4, t0: T, life: 1.8, seed: sd(len), vio: 0 }, o)); X.star = (c, T, size = 11, life = 0.15) => Fx.star({ x: c.x, y: c.y, t0: T, size, life });
  X.sparks = (c, T, n, dy = -0.4, o) => Fx.sparks(Object.assign({ x: c.x, y: c.y, dx: dir, dy, n, speed: 170, t0: T, tones: X.tone }, o)); X.kind = (k, o) => Fx.kind(k, Object.assign({ dir, seed: sd(3), R }, k === 'pgTrail' ? cqSix(o) : o));
  X.silk = (k, t0, T1, o = {}) => { if (due('sk' + k, t0)) Fx.kind('cqSilk', Object.assign({ at: T => { const W = cqWhere(a, T), S = CQ_SLOT[w]; return W.at(S.L + (CQ_TIE[S.kind] || 0)); }, t0, T1, w: 7, tail: 0.42, fall: 16, life: T1 - t0 + 1.1 * (o.tail || 0.42) + 0.3, seed: sd(k.length + t0), R }, o)); };
  X.edge = (k, t0, T1, o = {}) => { const S = CQ_SLOT[w], A = o.k0 == null ? S.L - 14 : o.k0, Z = o.k1 == null ? S.L + 10 : o.k1; if (due('ed' + k, t0)) Fx.kind('pgTrail', Object.assign({ at: T => { const W = cqWhere(a, T); return [W.at(A), W.at(Z), W.out(W.G.H)]; }, t0, T1, tail: 0.15, life: T1 - t0 + 0.2, seed: sd(k.length), tones: CQ_STEEL, slow: 3 }, cqSix(o))); };
  if (M.world && due('front', T0)) Fx.kind('cqKitFront', { v, t0: T0, life: a.blows[a.blows.length - 1].L - T0 + a.move.end + 2 });
  if (M.floor && due('floor', T0)) Fx.kind('cqKitFloor', { v, t0: T0, life: a.blows[a.blows.length - 1].L - T0 + a.move.end + 2 });
  if (due('take', T0 + 0.1)) X.play('cqCloth', T0 + 0.1);
  if (M.fx) M.fx(X);
}
{
  const c0 = ART.collector.cineCam, d0 = ART.collector.cineDark, r0 = View.rate0, of = a => (a && a.actor && a.actor.kind === 'collector' && a.blows.length ? CQ_MV[a.id] : null);
  ART.collector.cineCam = function (V, a, t, c) { if (c0) { const r = c0.call(this, V, a, t, c); if (r) c = r; } const M = of(a); if (!M || !M.cam || Settings.motion === 'reduced') return c; M.cam(a, t, (k, x, y, z) => { if (k > 0) c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }; }); return c; };
  ART.collector.cineDark = function (V, a, t) { const k = d0 ? d0.call(this, V, a, t) || 0 : 0, M = of(a); return M && M.dark ? Math.max(k, M.dark(a, t)) : k; };
  View.rate0 = function (t) { const r = r0.call(this, t), a = this.F && this.F.act, M = of(a); return M && M.slow && Settings.motion !== 'reduced' ? r * M.slow(a, t) : r; };
}
// his words for each rule: the picture by his name
const CQ_WORDS = {};
function cqWord(id, name, short, full, art) { if (typeof GLOSSARY === 'undefined' || typeof GLOSS === 'undefined' || GLOSS[id]) return; const g = { id, name, icon: id, short, full }; GLOSSARY.push(g); GLOSS[id] = g; CQ_WORDS[id] = art; }
{ const i0 = cqIcons; cqIcons = function () { i0(); if (typeof STATUS_ART !== 'undefined') for (const id in CQ_WORDS) if (!STATUS_ART[id]) STATUS_ART[id] = CQ_WORDS[id]; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => cqIcons()); }
// knocked out of his hands: where it flies from
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'cqLost' && e.unit.kind === 'collector' && e.w > 2) { const v = this.of(e.unit); v.cqGone = Object.assign(v.cqGone || {}, { w: e.w, tones: CQ_TONE[e.w] }); if (v.cqGone.sd) v.cqGone.sd = null; } return r; }; }
