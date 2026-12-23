'use strict';
// THE COLLECTOR, NINE RACK (plan 45, section 4; step 25): everything on the rack in one move. Its timing, its targets and when it
// comes: collector2-moves.js (NN, cqNinePlan). The tools: collector-kit.js.
// It never stops. Each weapon is always somewhere: on the rack, in the air, in his hands, lying in the road, or going round him.
// nnAt(a, w, T) is where, so everything can ask: the drawing, the ribbons, the ring. The steps:
//   the rack is set down, and everything goes up out of the top of the picture
//   halberd: a whole turn and a chop, and it's let go upward. Hammer: the weight through one of them, and on its way back its rope
//   catches the axe out of the air. Axe: one chop; it stays in the road. The fork has come down across it: he stamps, it flips up into
//   his hands, and one of them goes up off the end of it. Staff: they're batted out of the air; it's planted, and he goes up it. At
//   the top, the hooks. Down crossing. The whip has fallen by his feet: the hooks snag it
//   THE RING: round and round over his head, every weapon he has used comes up off the road and down out of the sky and goes with it
//   the ring stands up into a storm; he lets go, and it goes up through the cloud with him after it. They come down out of the hole
// point first, one after another, the shield last, flat. Each sends its colour back up, and he comes down on the end of all of them
// (what is drawn for that, and the cuts that stay in the air: collector-nine-fx.js)
// After it the weapons stay where they fell, and the rack stays where it stands (FX_KINDS.cqStay), for the rest of the fight.

// ---------------------------------------------------------------- poses
{
  const A = (n, o) => cqPoseAdd(n, Object.assign({ w: 0, wh: 0, ws: 1 }, o)), B = (n, o) => A(n, Object.assign({ adv: 1 }, o));
  // nothing in his hands, and not in a hurry about it
  A('idleN', { ff: 9, fb: -9, drop: 0, lean: -1, tip: -4, rHx: -14, rHy: -26, lHx: 20, lHy: -27, fgr: 0.6, lfg: 0.6, face: 2 });
  // the rack off his back and onto its feet, a hand left on top of it
  B('nnKnees', { ff: 12, fb: -11, drop: 7, lean: 4, tip: 10, rHx: 0, rHy: -44, lHx: 9, lHy: -44, face: 4, sho: 2 });
  B('nnOff', { ff: 11, fb: -13, drop: 4, lean: -5, tip: 2, rHx: -16, rHy: -44, lHx: 6, lHy: -38, rg: 0.7, rt: -7, tw: -0.4, face: 4, sho: 2 });
  B('nnDown', { ff: 11, fb: -12, drop: 6, lean: -4, tip: 8, rHx: -20, rHy: -40, lHx: 12, lHy: -30, rg: 1, rt: 0, tw: -0.4, face: 4 });
  B('nnDig', { ff: 15, fb: -15, drop: 18, lean: -9, tip: 14, rHx: -26, rHy: -20, lHx: -10, lHy: -26, rg: 1, tw: -0.7, face: 4, sho: 1 });
  B('nnHeave', { ff: 12, fb: -10, drop: -3, lean: 2, tip: -12, rHx: -10, rHy: -72, lHx: 11, lHy: -70, rg: 1, tw: 0.1, face: 1, sho: 5, fgr: 1, lfg: 1, cfl: 1 });
  B('nnHeaveF', { ff: 11, fb: -9, drop: 0, lean: 1, tip: -16, rHx: -19, rHy: -66, lHx: 24, lHy: -64, rg: 1, face: 0, sho: 3, fgr: 1, lfg: 1, cfl: 0.4 });
  B('nnSky', { ff: 11, fb: -11, drop: 2, lean: -1, tip: -18, rHx: -17, rHy: -32, lHx: 24, lHy: -34, rg: 1, face: 2, fgr: 1, lfg: 1 });
  B('nnReach', { ff: 13, fb: -11, drop: 4, lean: 1, tip: -18, rHx: 5, rHy: -71, lHx: 19, lHy: -38, rg: 1, face: 5, sho: 4, fgr: 1 });
  B('nnGot', { w: 1, ws: -1, ff: 16, fb: -14, drop: 8, lean: 4, tip: -4, rHx: 5, rHy: -63, wa: -86, gp: 24, gf: 1, fk: -18, lHx: 14, lHy: -50, rg: 1, face: 1, sho: 2, cfl: 0.5 });
  // the halberd let go upward out of the chop
  B('nnFling', { w: 1, ws: -1, ff: 15, fb: -12, drop: -2, lean: -6, tip: -16, rHx: 6, rHy: -71, wa: -116, gp: 26, lHx: 17, lHy: -60, face: 0, sho: 4, fgr: 1, lfg: 1, cfl: 0.6 });
  // the hammer: caught on the turn, out flat, and the axe hauled in on the end of it
  B('nnWhA', { ff: 14, fb: -13, drop: 4, lean: -4, tip: -2, rHx: -2, rHy: -70, lHx: 18, lHy: -42, face: 4, sho: 4, tw: -0.2 });
  B('nnWhB', { ff: 17, fb: -15, drop: 7, lean: -9, tip: 2, rHx: -18, rHy: -60, lHx: 20, lHy: -42, face: 4, tw: -0.8, sho: 3 });
  B('nnWhC', { ff: 25, fb: -16, drop: 10, lean: 14, tip: 2, rHx: 22, rHy: -46, lHx: -6, lHy: -40, face: 1, tw: 1, cfl: 0.9 });
  B('nnWhCF', { ff: 26, fb: -16, drop: 11, lean: 16, tip: 2, rHx: 24, rHy: -48, lHx: -7, lHy: -40, face: 1, tw: 1, cfl: 0.6 });
  B('nnHaul', { ff: 24, fb: -9, drop: 10, lean: -13, tip: -8, rHx: -6, rHy: -50, lHx: 10, lHy: -54, face: 1, tw: -0.5, sho: 3 });
  B('nnTake8', { w: 8, ff: 16, fb: -13, drop: 3, lean: -3, tip: -10, rHx: 4, rHy: -66, wa: -92, gp: 5, gf: 1, fk: 9, lHx: 14, lHy: -58, face: 0, sho: 4 });
  // a foot up, and down on the end of the axe: the fork jumps
  B('nnKnee', { ff: 15, ffy: 17, fb: -10, drop: 2, lean: -3, tip: 10, rHx: -13, rHy: -40, lHx: 22, lHy: -42, face: 4, cfl: 0.3 });
  B('nnStamp', { ff: 21, fb: -13, drop: 11, lean: 8, tip: 16, rHx: -12, rHy: -32, lHx: 20, lHy: -30, face: 1 });
  B('nnGrab6', { w: 6, ff: 17, fb: -13, drop: 7, lean: 6, tip: 0, rHx: 0, rHy: -42, wa: -8, gp: 12, gf: 1, fk: 18, lHx: 18, lHy: -42, face: 4 });
  // the staff out of the air, and round, upward
  B('nnGrab7', { w: 7, ff: 15, fb: -14, drop: 7, lean: 3, tip: -14, rHx: 2, rHy: -64, wa: -96, gp: 10, gf: 1, fk: 14, lHx: 12, lHy: -54, face: 0, sho: 3 });
  B('nnBat', { w: 7, ff: 18, fb: -16, drop: 10, lean: -7, tip: -10, rHx: -14, rHy: -44, wa: -158, gp: 5, gf: 1, fk: 9, lHx: 2, lHy: -44, face: 4, tw: -0.9, sho: 1 });
  B('nnBatU', { w: 7, ff: 25, fb: -14, drop: 3, lean: 8, tip: -14, rHx: 18, rHy: -58, wa: -38, gp: 4, gf: 1, fk: 9, lHx: 24, lHy: -60, face: 1, tw: 0.9, sho: 3, cfl: 1 });
  B('nnBatUF', { w: 7, ff: 23, fb: -11, drop: 0, lean: 2, tip: -18, rHx: 6, rHy: -70, wa: -112, gp: 4, gf: 1, fk: 9, lHx: 12, lHy: -70, face: 0, tw: 0.6, sho: 4, cfl: 0.6 });
  // planted, and up it
  B('nnPlant', { w: 7, ff: 20, fb: -14, drop: 12, lean: 12, tip: 8, rHx: 20, rHy: -52, wa: -84, gp: 44, gf: 1, fk: -12, lHx: 20, lHy: -42, face: 4 });
  B('nnVault', { ff: 10, ffy: 20, fb: 2, fby: 14, drop: 0, lean: 8, tip: 10, rHx: 19, rHy: -30, lHx: 20, lHy: -24, face: 1, cfl: 1 });
  B('nnSkyR', { ff: 12, ffy: 10, fb: -10, fby: 14, drop: 0, lean: -4, tip: -12, rHx: -7, rHy: -72, lHx: 17, lHy: -70, face: 5, sho: 4, fgr: 1, lfg: 1, cfl: 0.7 });
  const O = { w: 5, gp: 0, o2: 1 };
  B('nnX0', Object.assign({}, O, { ff: 14, ffy: 16, fb: 2, fby: 16, drop: 2, lean: 2, tip: 12, rHx: -10, rHy: -66, wa: -152, ws: 1, lHx: 14, lHy: -67, wa2: -128, ws2: -1, face: 1, sho: 3, cfl: 1 }));
  B('nnX', Object.assign({}, O, { ff: 25, fb: -16, drop: 16, lean: 14, tip: 20, rHx: 18, rHy: -30, wa: 34, ws: 1, lHx: 13, lHy: -36, wa2: 66, ws2: -1, face: 1, sho: 0, cfl: 1 }));
  B('nnXF', Object.assign({}, O, { ff: 26, fb: -17, drop: 18, lean: 15, tip: 24, rHx: 15, rHy: -25, wa: 76, ws: 1, lHx: 2, lHy: -32, wa2: 128, ws2: -1, face: 3 }));
  // one hook through the whip where it lies, and the end of it in his hand
  B('nnSnag', Object.assign({}, O, { ff: 22, fb: -14, drop: 13, lean: 11, tip: 18, rHx: 21, rHy: -28, wa: 42, ws: 1, lHx: 6, lHy: -30, wa2: 112, ws2: -1, face: 4 }));
  B('nnGrab9', { w: 9, ff: 15, fb: -13, drop: 5, lean: -3, tip: -8, rHx: 4, rHy: -66, wa: -60, gp: 4, lHx: 19, lHy: -36, face: 1, sho: 3 });
  B('nnWhirl', { w: 9, ff: 15, fb: -14, drop: 5, lean: 0, tip: -6, rHx: 1, rHy: -70, wa: -60, gp: 4, lHx: 22, lHy: -40, lfg: 1, face: 4, sho: 4, cfl: 0.5 });
  B('nnWhirl2', { w: 9, ff: 19, fb: -17, drop: 9, lean: 0, tip: -12, rHx: 0, rHy: -71, wa: -70, gp: 4, lHx: 23, lHy: -44, lfg: 1, face: 1, sho: 5, cfl: 1 });
  // hauled down with both hands, let go, and up after them
  B('nnHaulD', { w: 9, ff: 18, fb: -15, drop: 17, lean: 6, tip: 10, rHx: 12, rHy: -36, wa: -40, gp: 4, lHx: 17, lHy: -36, lfg: 0, face: 1, sho: 2 });
  B('nnLet', { ff: 12, fb: -10, drop: -3, lean: -3, tip: -18, rHx: -13, rHy: -72, lHx: 18, lHy: -71, face: 1, sho: 5, fgr: 1, lfg: 1, cfl: 1 });
  B('nnDuck', { ff: 13, fb: -12, drop: 18, lean: 8, tip: -4, rHx: -18, rHy: -24, lHx: 4, lHy: -24, face: 4, fgr: 0, lfg: 0 });
  B('nnLeap', { ff: 6, ffy: -2, fb: -8, fby: 5, drop: -3, lean: 2, tip: -14, rHx: 4, rHy: -73, lHx: 19, lHy: -44, face: 1, sho: 4, fgr: 1, cfl: 1 });
  B('nnFall', { ff: 10, ffy: 12, fb: -8, fby: 9, drop: 0, lean: 2, tip: 8, rHx: -20, rHy: -56, lHx: 25, lHy: -54, face: 4, cfl: -1 });
  B('nnLand', { ff: 17, fb: -15, drop: 18, lean: 8, tip: 20, rHx: -12, rHy: -24, lHx: 18, lHy: -22, face: 3 });
  // off the shield, back along the road, and the last one down off its hook
  B('nnRise', { ff: 13, fb: -11, drop: 3, lean: 2, tip: 4, rHx: 10, rHy: -44, lHx: 18, lHy: -28, face: 0, fgr: 0 });
  B('nnWalk', { ff: 10, fb: -9, drop: 1, lean: 2, tip: 4, rHx: -10, rHy: -26, lHx: 14, lHy: -26, face: 0 });
  B('nnTurn', { ff: 5, fb: -5, drop: 0, lean: 0, tip: 4, rHx: -1, rHy: -28, lHx: 2, lHy: -28, yw: 1, face: 0 });
  B('nnTurnW', { w: 4, ff: 5, fb: -5, drop: 0, lean: 0, tip: 2, rHx: 0, rHy: -50, wa: -88, gp: 5, lHx: 1, lHy: -32, yw: 1, face: 0 });
  B('nnHook', { w: 4, ff: 10, fb: -9, drop: 0, lean: 3, tip: -8, rHx: 14, rHy: -52, wa: -46, gp: 5, lHx: 16, lHy: -28, face: 5, sho: 3, tw: 0.4 });
  B('nnOffW', { w: 4, ff: 9, fb: -9, drop: 0, lean: 0, tip: 4, rHx: 10, rHy: -44, wa: -34, gp: 5, lHx: 17, lHy: -34, face: 2 });
  B('nnLookW', { w: 4, ff: 8, fb: -8, drop: 1, lean: 1, tip: 14, rHx: -5, rHy: -35, wa: -6, gp: 5, gf: 1, fk: 24, lHx: 17, lHy: -37, face: 4 });
}

// ---------------------------------------------------------------- what is where
const NN_ALL = [8, 1, 6, 7, 5, 2, 9, 3, 's'], NN_RAD = { x: -26, y: -28 };          // ('s': the shield; where the rack stands from his feet: CQ_BASE rgx)
const nnEnd = a => { const B = cqReal(a); return a.done && a.bi < a.blows.length ? B[B.length - 1].L + 0.3 : Infinity; };          // (the last of them fell half way through: he stops there)
const nnId = w => (w === 's' ? 3 : w), nnMid = w => (w === 5 ? 10 : (CQ_SLOT[w].b + CQ_SLOT[w].L) / 2 - CQ_SLOT[w].b), nnHalf = w => (w === 5 ? 26 : w === 's' ? 16 : w === 2 ? 5 : (CQ_SLOT[w].L - CQ_SLOT[w].b) / 2);
const nnHas = (a, w) => (a.cqHas || []).includes(nnId(w));
// the numbers of this one: whose blow is whose, where the ring is, who falls where
function nnSet(a) {
  const key = a.t0 + '|' + a.blows.map(b => (b.tgt ? b.tgt.id : 0)).join(); if (a.nnS && a.nnS.key === key) return a.nnS; const d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, b = k => a.blows.find(q => q.def.cq === k), by = (q, n) => { const u = cqTg(a, q); return { x: u.x - d * n, y: u.y + 1 }; };
  const P = chParty(a), S = { key, d, H, P, b, by, C: { x: P.x - d * 92, y: clamp(P.y + 4, 284, 304) }, G: { x: (d < 0 ? Math.max : Math.min)(...View.F.units.filter(u => u.side === 'hero' && !u.off).map(u => u.x)) - d * 52, y: clamp(P.y + 6, 286, 306) }, R: { x: H.x - d * 26, y: H.y }, hand: {}, rain: a.blows.filter(q => q.def.cq === 'rain') };
  S.ring = NN_ALL.filter(w => w !== 9 && nnHas(a, w)); S.n9 = b('n9');
  // what falls on somebody, and when the rest come down between
  const L = NN_ALL.filter(w => w !== 's' && w !== 3 && nnHas(a, w)), spots = [[78, -20], [44, -38], [-36, -40], [58, 34], [-58, 30], [102, 10], [6, 44]]; S.land = {}; let j = 0;
  L.forEach((w, i) => { const r = w === 2 ? null : S.rain[w > 2 || !nnHas(a, 2) ? i - (nnHas(a, 2) && L.indexOf(2) < i ? 1 : 0) : i], T = r ? r.L : a.t0 + NN.L.rain + [0.17, 0.52, 0.84, -0.16, 1.0, 0.36][j], u = r && cqTg(a, r), s = w === 2 ? [-104, 26] : spots[j % spots.length]; S.land[w] = u ? { x: u.x - d * 15, y: u.y - 2, T, hit: r, an: 84 } : { x: P.x + d * s[0], y: clamp(P.y + s[1], 246, 344), T, an: [102, 76, 98, 82, 106, 92, 86][j % 7] }; if (!r && w !== 2) j++; });
  for (const w in S.land) { const Z = S.land[w]; Z.x0 = S.C.x + (Z.x - S.C.x) * 0.25; if (w !== '2') Z.an = Math.atan2(250, (Z.x - Z.x0) * d) / D2R; }          // (they come out of the hole in the cloud, and lie along the way they came)
  S.land.s = { x: S.G.x, y: S.G.y, x0: S.C.x, an: -90, T: a.t0 + NN.L.rain + 1.32, flat: true };
  // (somebody fell and the rest of it goes for others: what has already happened stays where it happened)
  const O = a.nnS, now = View.F.t - a.t0, N = NN.L; if (O) { for (const [k, t] of [['L3', N.n3], ['X8', N.n2], ['L7', N.n5 - 1], ['L5', N.n5], ['z2', NN.c[8]]]) if (O[k] && now > t) S[k] = O[k]; for (const k in O) if (/^[fgG][1-9s]$/.test(k)) S[k] = O[k]; for (const k in O.hand) if (+k.split('|')[1] < View.F.t) S.hand[k] = O.hand[k]; for (const w in O.land) if (O.land[w].T < View.F.t + 0.36) S.land[w] = O.land[w]; if (now > NN.ring) S.C = O.C; if (now > NN.leap) S.G = O.G; S.marks0 = O.marks; }
  return (a.nnS = S);
}
// he lets go of one, or takes it: where the middle of it is, and how it lies, at that moment
function nnHand(a, S, w, T) { const k = w + '|' + T.toFixed(3); if (S.hand[k]) return S.hand[k]; const W = cqWhere(a, T), p = W.at(CQ_SLOT[w].b + nnMid(w)); return (S.hand[k] = { x: p.x, y: p.y, an: W.G.wa, side: W.p.ws < 0 ? -1 : 1 }); }
function nnRackAt(S, w) { if (w === 's') return { x: S.R.x - S.d * -0, y: S.R.y - 36, an: -100 }; const s = CQ_SLOT[w], k = (s.b + s.L) / 2, g = s.a * D2R; return { x: S.R.x + S.d * Math.cos(g) * k, y: S.R.y + NN_RAD.y + Math.sin(g) * k, an: s.a }; }
// the ring: how big, how high, how far round
function nnRing(a, S, T) {
  const t0 = a.t0 + NN.ring, go = a.t0 + NN.go, L = S.n9 ? S.n9.L : a.t0 + NN.L.n9, u = S.n9 ? cqTg(a, S.n9) : S.P, dx = u.x - S.C.x, dy = (u.y - S.C.y) / 0.34, R1 = Math.hypot(dx, dy), g = Math.atan2(dy, dx), k = clamp((T - t0) / (L - t0), 0, 1), m = clamp((T - L) / (go - L), 0, 1), turn = s => S.d * -1 * (2.4 * s + 2.1 * s * s);
  const o = T < t0 + 0.6 ? cqPathAt(a, T) : S.C;          // (round him, while he is still on his way to the middle)
  return { x: o.x, y: o.y, r: T < L ? lerp(30, R1, smooth(k)) : lerp(R1, 236, smooth(m)), up: T < L ? lerp(64, 58, k) : lerp(58, 104, smooth(m)), dip: 32 * smooth(k) * (1 - smooth(clamp(m / 0.6, 0, 1))), g, th: g + turn(T - t0) - turn(L - t0), w: 2.4 + 5 * Math.max(0, T - t0), on: smooth(clamp((T - t0) / 0.5, 0, 1)) };
}
const nnRingAt = (Q, an) => ({ x: Q.x + Math.cos(an) * Q.r, y: Q.y + Math.sin(an) * Q.r * 0.34 - Q.up + Q.dip * Math.cos(an - Q.g), f: Math.sin(an) >= 0 });
// out of the top of the picture from a place, or down out of it onto one, s seconds in
const nnRise = (A, s, x, w) => ({ x: A.x + x * s, y: A.y - 560 * s + 90 * s * s, an: A.an + w * s, side: A.side, fast: true });
const NN_DROP = 0.4, nnDrop = (Z, s, w = 620, x = 0) => ({ x: Z.x + x * s, y: Z.y - (900 * s + 80 * s * s), an: Z.an - w * s, side: Z.side, fast: true });          // (s: seconds still to go)
// where weapon w is at time T: { x, y (its middle), an, side, f (in front of everybody), fast (it trails its ribbon) }, or null: it
// is on the rack, in his hands, or out of sight
function nnAt(a, w, T) {
  const Tc = nnEnd(a); if (T <= Tc) return nnFly(a, w, T);
  // (nobody left to hit: he lets go of what he has, and everything up there comes down where it is)
  const S = nnSet(a), i = NN_ALL.indexOf(w), d = S.d, held = nnHeld(a, Tc - 0.004) === w, A = held ? nnHand(a, S, w === 's' ? 3 : w, Tc - 0.004) : nnFly(a, w, Tc - 0.004); if (A && A.y0 != null) return A; const q = cqPathAt(a, Tc), far = S.P.x - d * (34 + 23 * i), lies = held || w === 's' || w === 2, Z = A ? { x: A.x + d * (held ? 10 : 0), y: held ? q.y + 4 : clamp(S.P.y + (i * 17 % 50) - 22, 262, 330) } : { x: far, y: clamp(S.P.y + (i * 17 % 50) - 22, 262, 330) };
  const B = A || { x: Z.x, y: -100, an: 84 }, an = lies ? 4 : [84, 98, 78, 104, 92][i % 5], h = lies ? 2 : nnHalf(w) * Math.sin(an * D2R) - (w === 5 ? 12 : 7), T0 = Tc + (A ? 0 : 0.15 + 0.12 * i), y = Z.y - h, D = Math.sqrt(Math.max(0.01, 2 * (y - B.y) / 1500)), k = (T - T0) / D; if (k < 0) return null;
  if (k < 1) return { x: lerp(B.x, Z.x, k), y: lerp(B.y, y, k * k), an: lerp(((B.an % 360) + 360) % 360, an, smooth(k)), side: B.side || 1, f: true, fast: !A }; return { x: Z.x, y: w === 2 ? Z.y - 5 : y, an, side: B.side || 1, y0: Z.y, flat: w === 's' ? 1 : 0 };
}
function nnFly(a, w, T) {
  const S = nnSet(a), t0 = a.t0, s = T - t0, d = S.d, i = NN_ALL.indexOf(w), c = NN.c[w], r = NN.r[w], own = w === 's' || w === 2 ? null : w; if (s < NN.up) return null;
  const rise = (A, at, x = (i - 4) * 14, v = i % 2 ? 560 : -500) => { const q = nnRise(A, s - at, x, v); return q.y < -90 || s - at > 1.2 ? null : Object.assign(q, { f: true }); }, drop = (Z, at, v, x) => { const q = at - s; return q > NN_DROP ? null : Object.assign(nnDrop(Z, q, v, x), { f: true }); };
  // ---- before the ring
  const before = s => {
    if (s < NN.up + 0.6) { const q = rise(nnRackAt(S, w), NN.up); if (q || w !== 1) return q; }
    if (w === 's' || w === 3) return null;
    if (w === 2) return nnBall(a, S, T);
    if (w === 9) { const Z = { x: S.L5.x + d * 30, y: S.L5.y - 4, an: 8, side: 1 }, g = NN.L.n5 + 0.12; if (s < g) return drop(Z, g, 300); const k = clamp((s - NN.c[9] + 0.2) / 0.2, 0, 1); if (s < NN.c[9] - 0.2) return Object.assign({ y0: S.L5.y }, Z); const h = nnHand(a, S, 9, t0 + c); return { x: lerp(Z.x, h.x, k), y: lerp(Z.y, h.y, k) - 60 * k * (1 - k), an: lerp(8, h.an, k), side: 1, f: true }; }
    if (w === 6 && nnHas(a, 8)) {          // (across the handle of the axe, till he stamps on it)
      const Z = { x: S.L3.x + d * 30, y: S.L3.y - 17, an: 6, side: 1 }, g = NN.L.n3 + 0.2, u = NN.L.n6 - 0.72; if (s < g) return drop(Z, g, 420, 30 * d); if (s < u) { const q = s - g; return Object.assign({}, Z, { y: Z.y - 7 * Math.abs(Math.sin(q * 11)) * Math.exp(-q * 7), an: 6 + 5 * Math.exp(-q * 6) * Math.sin(q * 30), f: true }); }
      if (s < c) { const h = nnHand(a, S, 6, t0 + c), k = (s - u) / (c - u); return { x: lerp(Z.x, h.x, k), y: lerp(Z.y, h.y, k) - 4 * 46 * k * (1 - k), an: 6 - 360 * k + (h.an - 6) * k, side: h.side, f: true, fast: true }; }
    }
    if (w === 8 && nnHas(a, 2) && s < c) {          // (on the hammer's rope)
      const X = S.X8, g = NN.L.n2 + 0.32; if (s < g) return drop({ x: X.x, y: X.y, an: -30, side: 1 }, g, 500); const h = nnHand(a, S, 8, t0 + c), k = (s - g) / (c - g); return { x: lerp(X.x, h.x, k), y: lerp(X.y, h.y, k) - 4 * 14 * k * (1 - k), an: lerp(-30, h.an, smooth(k)), side: h.side, f: true, fast: true };
    }
    if (s < c) return drop(nnHand(a, S, w, t0 + c), c, w === 1 ? 900 : 640);
    if (s < r) return null;
    const o = nnHand(a, S, w, t0 + r - 0.004), q = s - r; if (w === 1 || w === 6) return rise(o, r, d * (w === 1 ? 60 : -50), w === 1 ? -700 : 600);
    if (w === 8) return { x: o.x, y: o.y, an: o.an + 3 * Math.exp(-q * 6) * Math.sin(q * 40), side: o.side, y0: S.L3.y };          // (stuck where the chop left it)
    if (w === 7) { const g = { x: o.x + d * 6, y: S.L7.y - 2 }, k = clamp((q - 0.5) / 0.42, 0, 1), an = lerp(o.an, 2, k * k), l = 24; return { x: lerp(o.x, g.x + d * 12, k * k), y: lerp(o.y, g.y, k * k) - 3 * Math.abs(Math.sin(Math.max(0, q - 0.92) * 14)) * Math.exp(-Math.max(0, q - 0.92) * 8), an, side: 1, y0: S.L7.y, f: k < 1 }; }          // (stood there on its own, and over it goes)
    const k = clamp(q / 0.3, 0, 1), z = { x: S.L5.x - d * 4, y: S.L5.y - 14 }; return { x: lerp(o.x, z.x, k), y: lerp(o.y, z.y, k * k), an: lerp(o.an, 96, k), side: 1, y0: S.L5.y };          // (the hooks: dropped, points in the road)
  };
  S.L3 = S.L3 || cqPathAt(a, t0 + NN.L.n3); S.L5 = S.L5 || cqPathAt(a, t0 + NN.L.n5); S.L7 = S.L7 || cqPathAt(a, t0 + NN.L.n5 - 1.0); S.X8 = S.X8 || (() => { const h = cqPathAt(a, t0 + NN.L.n2); return { x: h.x + d * 74, y: h.y - 96 }; })();
  if (w === 3 && s >= r) { if (s < nnE(a)) return null; const o = nnHand(a, S, 3, t0 + r - 0.004); return { x: o.x, y: o.y, an: o.an + 5 * Math.exp((r - s) * 5) * Math.sin((s - r) * 40), side: o.side, y0: S.G.y + 1 }; }          // (left standing in the shield)
  const J = t0 + NN.ring + 0.08 * S.ring.indexOf(w), go = t0 + NN.go; if (w === 9 ? T < t0 + NN.c[9] : T < J || !S.ring.includes(w)) return before(s); if (w === 9 && T < go) return null;
  // ---- in the ring
  const rg = T => { if (w === 9) { const h = nnHand(a, S, 9, go - 0.004); return { x: h.x, y: h.y, an: -60, side: 1 }; } const Q = nnRing(a, S, T), g = Q.th + S.ring.indexOf(w) / S.ring.length * TAU, p = nnRingAt(Q, g), o = nnRingAt(Q, g + 0.02 * (Q.th > 1e9 ? 1 : 1)); let an = Math.atan2(p.y - (Q.y - Q.up), (p.x - Q.x) * d) / D2R; return Object.assign(p, { an, side: 1, g, ring: true }); };
  if (T < go) {
    const p = rg(T), k = smooth(clamp((T - J) / 0.46, 0, 1)); if (k >= 1) return p;
    const c0 = S['f' + w] || (S['f' + w] = before(J - t0 - 0.001) || { x: S.C.x + d * 40 * Math.cos(i * 2.4), y: -80, an: p.an - 80, side: 1 }); return { x: lerp(c0.x, p.x, k), y: lerp(c0.y, p.y, k) - 30 * Math.sin(Math.PI * k), an: c0.an + (p.an + (c0.an < p.an - 400 ? -360 : 0) - c0.an) * k, side: c0.side || 1, f: p.f || k < 0.5, fast: true };
  }
  // ---- let go: out and up, and then down, point first
  const q = T - go, A = S['g' + w] || (S['g' + w] = rg(go - 0.004)), A1 = S['G' + w] || (S['G' + w] = w === 9 ? A : rg(go - 0.02)), vx = clamp((A.x - A1.x) / 0.016 * 0.3, -420, 420), vy = clamp((A.y - A1.y) / 0.016 * 0.3, -300, 300), up = { x: A.x + (vx + (A.x - S.C.x) * 0.5) * q, y: A.y + vy * q - 320 * q - 1500 * q * q, an: A.an + (i % 2 ? 420 : -420) * q, side: 1, f: true, fast: true }; if (q < 1 && up.y > -90) return up;
  const Z = S.land[w]; if (!Z) return null; const h = nnHalf(w), e = Z.T - T; const sl = e => lerp(Z.x, Z.x0, e / 0.25); if (w === 's') { if (e > 0.25) return null; if (e > 0) return { x: sl(e), y: Z.y - 4 - 960 * e, an: -90 + 300 * e, side: 1, f: true, fast: true, comet: true, flat: clamp(1 - e / 0.07, 0, 1) }; const b = -e; return { x: Z.x, y: Z.y - 4 - 5 * Math.abs(Math.sin(b * 16)) * Math.exp(-b * 9), an: -90, flat: 1, y0: Z.y, side: 1 }; }
  if (w === 2) return e > 0.25 ? null : e > 0 ? { x: sl(e), y: Z.y - 5 - 1000 * e, an: 900 * e, f: true, fast: true, comet: true } : { x: Z.x, y: Z.y - 5, an: 0, y0: Z.y, tail: -1 };
  const y = Z.y - h * Math.sin(Z.an * D2R) + (w === 5 ? 12 : 7); if (e > 0.25) return null; if (e > 0) return { x: sl(e), y: y - 1000 * e, an: Z.an, side: 1, f: true, fast: true, comet: true };
  return { x: Z.x, y, an: Z.an + 8 * Math.exp(e * 5) * Math.cos(e * 46), side: 1, y0: Z.y };
}
// the weight of the hammer, till the ring takes it: caught spinning, out flat, back up over the top with the axe, and dropped
function nnBall(a, S, T) {
  const t0 = a.t0, d = S.d, L = t0 + NN.L.n2, c = t0 + NN.c[2], b = S.b('n2'), u = b ? cqTg(a, b) : S.P, e = t0 + NN.c[8]; if (T < c - NN_DROP) return null;
  const h = T => chHand(a, T), orb = T => { const q = clamp((T - c) / (L - 0.15 - c), 0, 1); return chWhirl(h(T), d, 60 + 660 * q, lerp(26, 46, q), lerp(0.7, 0.3, q)); }, hit = { x: u.x, y: u.y - 30 }, far = { x: u.x + d * 40, y: u.y - 50 }, X = S.X8 || { x: h(L).x + d * 70, y: h(L).y - 50 };
  if (T < c) { const q = c - T, z = orb(c); return { x: z.x, y: z.y - 900 * q, an: 400 * q, f: true, fast: true }; }
  if (T < L - 0.15) { const o = orb(T); return { x: o.x, y: o.y, an: T * 500, f: o.f, rope: 1 }; }
  if (T < L) { const q = (T - L + 0.15) / 0.15, o = orb(L - 0.15); return { x: lerp(o.x, hit.x, q), y: lerp(o.y, hit.y, q), an: T * 900, f: true, rope: 1, fast: true }; }
  if (T < L + 0.32) { const q = (T - L) / 0.32, v = 1 - q; return { x: v * v * hit.x + 2 * v * q * (far.x + d * 30) + q * q * X.x, y: v * v * hit.y + 2 * v * q * (far.y - 40) + q * q * X.y, an: T * 700, f: true, rope: 1, fast: true }; }
  // (round the handle of the axe twice, and in with it)
  if (T < e) { const A = nnHas(a, 8) ? nnAt(a, 8, T) : null, g = (T - L) * 26, k = (T - L - 0.32) / (e - L - 0.32), o = A || { x: lerp(X.x, h(T).x, k), y: lerp(X.y, h(T).y, k) }, r = A ? lerp(16, 7, k) : 0; return { x: o.x + Math.cos(g) * r, y: o.y + Math.sin(g) * r, an: T * 700, f: true, rope: A ? 2 : 1 }; }
  const Z = { x: S.L3.x - d * 58, y: S.L3.y - 16 }, z0 = S.z2 || (S.z2 = nnBall(a, S, e - 0.004)), q = clamp((T - e) / 0.34, 0, 1); return { x: lerp(z0.x, Z.x, q), y: lerp(z0.y, Z.y - 5, q * q), an: 300 * q, f: q < 1, y0: q < 1 ? null : Z.y, tail: 1 };
}
// what he has in his hands (the hammer's rope is drawn on its own): its number, or 0
function nnHeld(a, T) {
  const s = T - a.t0, cut = a.done && a.bi < a.blows.length; for (const w of [1, 8, 6, 7, 5, 9, 3, 4]) if (s >= (w === 4 ? nnE(a) + 2.35 : NN.c[w]) && (w === 4 || s < NN.r[w]) && (w === 4 || (a.cqHas || []).includes(w))) return cut && w !== 4 && T > nnEnd(a) ? 0 : w; return 0;
}

// ---------------------------------------------------------------- drawing all of it
const NN_C = w => CQ_R[w === 's' ? 'yellow' : CQ_SLOT[w].C || 'pale'], NN_T = w => CQ_TONE[w === 's' ? 3 : w] || ['#ffffff', '#ff9a78', '#d83c28'];
CQ_TONE[1] = CQ_TONE[1] || ['#ffffff', '#ffa488', '#e04a30']; CQ_TONE[2] = CQ_TONE[2] || ['#ffffff', '#a0c4ff', '#3c70d0'];
// the rack by itself, stood in the road. mask: what is still on it
function nnRack(q, st, x, y, d, mask, shake = 0) {
  const key = 'r' + mask, s = st[key] || (st[key] = {});
  if (!s.done) {
    s.done = true; const K = [CQ_YAW.k, CQ_YAW.x]; CQ_YAW.k = 1; CQ_YAW.x = 0; castRamps(CQ); prBegin(-84, -84, 84, 44); const has = w => !!(mask >> w & 1), c = { x: 0, y: 0 }, T = [[0, 0], [0.6, 4], [-0.4, 8], [0.4, 12], [0, 15]].map(([x, y]) => ({ x, y }));
    cqRack(c, CQ.R, 0, has, w => CQ_SLOT[w].a, () => T, 1); if (has(3)) { const S = cqShieldRack(c, 0); cqShield(S.c, S.ang, 1, CQ.R); } sprKeep(s, true, null, '#ffe6cc'); CQ_YAW.k = K[0]; CQ_YAW.x = K[1];
  }
  q.fillStyle = 'rgba(0,0,0,0.32)'; q.fillRect(Math.round(x - 17), Math.round(y - 1), 34, 3); q.fillRect(Math.round(x - 12), Math.round(y - 2), 24, 5); cqLit(q, s, Math.round(x + shake), Math.round(y + NN_RAD.y), { flip: d < 0 });
}
const nnMask = (a, T) => { const s = T - a.t0; let m = 0; if (s < NN.up) for (const w of [1, 2, 3, 5, 6, 7, 8, 9]) if ((a.cqHas || []).includes(w)) m |= 1 << w; if (s < nnE(a) + 2.35 || (a.done && a.bi < a.blows.length && s < 1)) m |= 1 << 4; return m; };
// the shield lying on its back in the road, the sun up: seen from as high as we are, so a good deal flatter than it is long
function nnFlat(q, x, y, d) {
  const B = CQ_R.bronze, C = CQ_R.red, U = [[-20, 0], [-17, 8], [0, 10], [9, 9.6], [15, 6.4], [19, 0]], hw = k => { for (let i = 1; i < U.length; i++) if (k <= U[i][0]) return lerp(U[i - 1][1], U[i][1], Math.sqrt((k - U[i - 1][0]) / (U[i][0] - U[i - 1][0]))); return 0; }, ky = 0.5;
  for (let k = -19; k <= 18; k++) { const h = Math.max(1, Math.round(Math.max(hw(k), U.find(u => u[0] >= k)[1] * 0.6) * ky)), X = Math.round(x - 1 * d * k * -1), Y = Math.round(y); q.fillStyle = '#120b09'; q.fillRect(X, Y - h - 1, 1, 2 * h + 5); q.fillStyle = B[0]; q.fillRect(X, Y + h, 1, 3); q.fillStyle = B[2]; q.fillRect(X, Y - h, 1, 2 * h); q.fillStyle = B[3]; q.fillRect(X, Y - h, 1, 1); const n = h - 1; if (n > 0 && k > -17 && k < 16) { q.fillStyle = C[0]; q.fillRect(X, Y - n, 1, 2 * n - 1); q.fillStyle = C[1]; q.fillRect(X, Y - n + 1, 1, Math.max(1, n)); } }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r1 = i % 2 ? 6 : 9; for (let k = 3; k < r1; k++) chPut(q, x + Math.cos(a) * k, y - 0.5 + Math.sin(a) * k * 0.45, i % 2 ? B[2] : B[3]); } chPut(q, x - 2, y - 1, B[3], 4, 2); q.fillStyle = 'rgba(26,8,10,0.34)'; q.fillRect(Math.round(x - 20), Math.round(y - 6), 40, 14);
}
// one weapon, wherever nnAt says it is
function nnOne(q, st, w, p, d) {
  if (w === 's') {
    if ((p.flat || 0) > 0.6) nnFlat(q, p.x, p.y, d); else cqDoor(q, st, p.x, p.y, p.an, 1, d); return;
  }
  if (w === 2) { chSprite(q, st, p.x, p.y, p.an); return; }
  if (w === 9 && !p.fast) { cqLoose1(q, st, 9, p.x, p.y, p.an, d, nnMid(9), 1); return; }
  if (w === 5) { cqLoose1(q, st, 5, p.x - 4 * d, p.y, p.an - 16, d, 10, 1); cqLoose1(q, st, 5, p.x + 5 * d, p.y, p.an + 16, d, 10, -1); return; }
  cqLoose1(q, st, w, p.x, p.y, p.an, d, nnMid(w), p.side || 1);
}
// a hole in the road where one of them went in
const nnHole = (q, x, y) => { q.fillStyle = '#1a100c'; q.fillRect(Math.round(x - 5), Math.round(y - 1), 10, 3); q.fillStyle = '#8a6850'; q.fillRect(Math.round(x - 7), Math.round(y - 2), 4, 2); q.fillRect(Math.round(x + 4), Math.round(y - 1), 4, 2); q.fillStyle = '#b08a68'; q.fillRect(Math.round(x - 7), Math.round(y - 3), 3, 1); };
// the ring's light: a band of its own colour behind each of them, as long as it is fast. front: the near half of the ring
function nnBands(q, a, S, T, front) {
  const t0 = a.t0, n = S.ring.length, left = 1 - clamp((T - nnEnd(a)) / 0.25, 0, 1); if (left <= 0 || nnEnd(a) < t0 + NN.ring) return; if (T < t0 + NN.ring || T >= t0 + NN.go) return; const Q = nnRing(a, S, T), sp = 1 + 1.6 * clamp((T - t0 - NN.ring) / 2, 0, 1), L = Math.min(TAU / n * 1.1, 0.3 + 0.34 * sp), sg = S.d * -1;
  S.ring.forEach((w, i) => {
    const J = t0 + NN.ring + 0.08 * i, on = left * smooth(clamp((T - J - 0.3) / 0.35, 0, 1)); if (on <= 0) return; const C = NN_T(w), R = NN_C(w), g0 = Q.th + i / n * TAU, st = 2 / Q.r;
    for (let k = 0; k < L * on; k += st) {
      const g = g0 - sg * k, f = k / (L * on); if (Math.sin(g) >= 0 !== front) continue; const p = nnRingAt(Q, g), h = (Math.sin(g) >= 0 ? 4.4 : 3) * Math.pow(1 - f, 0.7) * (0.7 + 0.3 * sp / 2.6) + 0.6 * Math.sin(k * 40 + T * 30);
      for (let m = -h; m <= h; m += 2) { const e = Math.abs(m) / h; chPut(q, p.x, p.y + m, f < 0.1 && e < 0.6 ? C[0] : e < 0.45 ? C[1] : e < 0.85 ? C[2] : R[1], 2, 2); }
      if (f > 0.5 && hash2(Math.floor(k * 60), i, Math.floor(T * 20)) < 0.06) chPut(q, p.x, p.y - h - 3 - 5 * f, C[1], 1, 1);
    }
  });
}
// the chain of the whip going round over his head inside the ring
function nnChain(q, a, S, T, front) {
  const s = T - a.t0; if (T > nnEnd(a) || (a.cqNoRope && s < NN.c[9])) return; if (s < NN.ring || s >= NN.go || nnHeld(a, T) !== 9 && !a.cqNoRope) return; const W = cqWhere(a, T), h = a.cqNoRope ? W.out(W.G.hand) : W.at(CQ_SLOT[9].b + 18), Q = nnRing(a, S, T), k = smooth(clamp((s - NN.ring) / 0.4, 0, 1)), r = Q.r * 0.82 * k, P = [];
  for (let i = 0; i <= 34; i++) { const f = i / 34, g = Q.th + 0.5 + S.d * f * 4.4, o = Math.min(1, f * 2.6), z = { x: lerp(h.x, Q.x, Math.min(1, f * 4)) + Math.cos(g) * r * o, y: lerp(h.y, Q.y + Math.sin(g) * r * 0.34 * o - Q.up + Q.dip * Math.cos(g - Q.g) * o, Math.min(1, f * 4)) }; P.push(Object.assign(i ? z : { x: h.x, y: h.y }, { b: Math.sin(g) < 0 && o > 0.5 })); }
  if (a.cqNoRope) { if (front) chLine(q, P); return; } whChain(q, P, p => { const c = P[Math.round(p.i)]; return !!(c && c.b) !== front; }, front);
}
function nnDraw(q, a, v, T, layer) {
  const S = nnSet(a), st = a.nnD || (a.nnD = {}), d = S.d, s = T - a.t0, line = S.P.y + S.P.h / 2 + 10, b = k => st['w' + k] || (st['w' + k] = {}), over = s > NN.end + 1;
  const gone = v.u.down && v.alpha < 1;          // (he fades away at the end: the rack doesn't)
  if (layer === 'back' || (gone && layer === 'floor')) { if (s >= NN.rack && gone === (layer === 'floor')) { const j = s > NN.up - 0.18 && s < NN.up + 0.5 ? 2.4 * Math.sin(s * 70) * Math.exp(-Math.max(0, s - NN.up) * 8) : 0; nnRack(q, st, S.R.x, S.R.y, d, nnMask(a, T), j); } if (layer === 'back') return; }
  const front = layer === 'near', L = []; for (const w of NN_ALL) { if (!nnHas(a, w) || nnHeld(a, T) === w) continue; const p = nnAt(a, w, T); if (p) L.push([w, p]); }
  if (!front) { nnSky(q, a, S, T); nnMarks(q, a, S, T); nnReach(q, a, S, T, false); nnStorm(q, a, S, T, false); nnBands(q, a, S, T, false); nnChain(q, a, S, T, false); }
  for (const [w, p] of L) {
    const near = p.f || (p.y0 != null && p.y0 > line); if (!front && p.y0 != null && w !== 2 && w !== 's' && Math.abs(p.an) > 40 && p.an < 140) nnHole(q, p.x + d * Math.cos(p.an * D2R) * nnHalf(w), p.y0 + 1); if (!!near !== front) continue;
    if (p.comet) { const Z = S.land[w], e = Z.T - T, P = []; for (let k = 0; k <= 12; k++) { const z = Math.min(0.25, e + k * 0.012); P.push({ x: lerp(Z.x, Z.x0, z / 0.25), y: p.y - 1000 * (z - e) }); } nnStroke(q, P, f => 9 * Math.pow(1 - f, 0.8) + 1.2, NN_T(w)); } else if (p.fast && !over) { const P = []; for (let k = 0; k < 9; k++) { const o = k ? nnAt(a, w, T - k * 0.026) : p; if (!o) break; const e = nnHalf(w) * 0.9, g = o.an * D2R; P.push(w === 2 ? { x: o.x, y: o.y } : { x: o.x - d * Math.cos(g) * e, y: o.y - Math.sin(g) * e }); } cqRib(q, P, w === 1 ? 6 : 5, NN_C(w), T, NN_ALL.indexOf(w)); }
    if (p.rope) { const h = chHand(a, T), B = { x: p.x, y: p.y }; chLine(q, chRope(b('rope'), h, B, p.rope === 2 ? Math.hypot(h.x - B.x, h.y - B.y) + 2 : Math.max(52, Math.hypot(h.x - B.x, h.y - B.y) + 2), T, 600, 600)); }
    if (p.tail) { const d = S.d * p.tail, g = (p.y0 || S.H.y) + 3; chLine(q, [{ x: p.x, y: p.y }, { x: p.x + d * 12, y: Math.min(g, p.y + 5) }, { x: p.x + d * 25, y: Math.min(g, p.y + 2) }, { x: p.x + d * 36, y: Math.min(g, p.y + 6) }]); }
    nnOne(q, b(w), w, p, d);
  }
  if (front) { nnStorm(q, a, S, T, true); nnBands(q, a, S, T, true); nnChain(q, a, S, T, true); nnReach(q, a, S, T, true); }
}

// ---------------------------------------------------------------- the effects that are only here
// everything comes off the rack at once: lines of light straight up out of it, each the colour of what went
FX_KINDS.nnUp = (q, e, u, dt) => { const n = e.L.length; for (let i = 0; i < n; i++) { const C = NN_T(e.L[i]), x = e.x + (i - (n - 1) / 2) * 8 + (i - (n - 1) / 2) * 22 * easeOut(Math.min(1, u * 1.4)), lo = e.y - 30 - 300 * Math.pow(u, 1.4), hi = e.y - 30 - 330 * easeOut(clamp(dt / 0.16, 0, 1)), w = 2.6 * (1 - u); if (w < 0.4) continue; for (let y = hi; y < lo; y += 2) { const f = (y - hi) / Math.max(1, lo - hi), h = w * Math.sin(Math.PI * Math.min(1, f * 1.1)), X = e.x + (i - (n - 1) / 2) * 8 + (x - e.x - (i - (n - 1) / 2) * 8) * (1 - f); chPut(q, X - h, y, C[2], Math.ceil(h * 2), 2); if (h > 1) chPut(q, X - 0.5, y, u < 0.3 ? C[0] : C[1], 1, 2); } } };
// the last of it: the shield rung flat under him, and out of it along the road a blade of each colour, nine ways, the road
// opening under each (and each weapon answers it, where it stands: nnPillar)
FX_KINDS.nnFan = (q, e, u, dt) => {
  const n = e.L.length, go = easeOut(clamp(dt / 0.2, 0, 1)), die = clamp((u - 0.35) / 0.65, 0, 1);
  // (2026-12-23) one of them runs right under each of the party: the nearest blade to each is turned to where they stand
  const A = e.A || (e.A = (() => { const L = Array.from({ length: n }, (_, i) => (i + 0.5) / n * TAU + 0.18), used = new Set(); for (const p of e.to || []) { const w = Math.atan2((p.y - e.y) / 0.36, p.x - e.x); let b = -1, m = 9; L.forEach((v, i) => { const g = Math.abs(((v - w) % TAU + TAU * 1.5) % TAU - Math.PI); if (!used.has(i) && g < m) { m = g; b = i; } }); if (b >= 0) { L[b] = w; used.add(b); } } return L; })());
  for (let i = 0; i < n; i++) {
    const a = A[i], c = Math.cos(a), s = Math.sin(a) * 0.36, C = NN_T(e.L[i]), len = e.r * go * (0.86 + 0.28 * hash2(i, 1, e.seed)), w = 8.5 * (1 - die);
    for (let k = 12; k < len; k += 1.6) { const f = k / len; if (f < die * 0.9) continue; const h = w * Math.sin(Math.PI * Math.pow(f, 0.62)) * 0.9, x = e.x + c * k, y = e.y + s * k, H = h * (0.4 + 0.6 * Math.abs(c)); if (h < 0.7) { chPut(q, x, y, C[2], 2, 1); continue; } chPut(q, x - 1, y - H, '#140c0a', 2, Math.ceil(2 * H + 2)); chPut(q, x - 1, y - H * 0.8, C[2], 2, Math.ceil(H * 1.6)); chPut(q, x - 1, y - H * 0.45, dt < 0.16 ? '#ffffff' : C[1], 2, Math.ceil(H * 0.9)); if (dt < 0.3) chPut(q, x - 1, y - H * 0.15, C[0], 2, Math.max(1, Math.ceil(H * 0.3))); }
  }
};
FX_FLOOR.add('nnFan');
// (where they fell, and the rack, for the rest of the fight)
FX_KINDS.cqStay = (q, e, u, dt, t) => { const A = View.F && View.F.act; if (e.v.nnA === e.a) nnDraw(q, e.a, e.v, A === e.a ? cqClock(e.a, t) : t, 'floor'); }; FX_FLOOR.add('cqStay');
FX_KINDS.cqStayN = (q, e, u, dt, t) => { const A = View.F && View.F.act; if (e.v.nnA === e.a) nnDraw(q, e.a, e.v, A === e.a ? cqClock(e.a, t) : t, 'near'); };
{ const b0 = ART.collector.drawBack; ART.collector.drawBack = function (q, v, t) { const a = v.nnA, A = View.F && View.F.act; if (a) nnDraw(q, a, v, A === a ? cqClock(a, t) : t, 'back'); b0.call(this, q, v, t); }; }
{
  const s0 = ART.collector.state; ART.collector.state = function (v, p, t, a) {
    const u = v.u, A = v.nnA; if (A && (t < A.t0 - 1e-6 || !u.mem.cqNine)) v.nnA = null; if (v.cqW === 0 && u.wpn && u.mem.cqNine && !a) { v.cqW = u.wpn; v.cqGone = null; } 
    // (his next turn came before he had changed: he has the right one in his hands by the time he moves)
    if (a && a.actor === u && !a.done && !a.cqPick && v.cqW && u.wpn != null && v.cqW !== u.wpn) { v.cqW = u.wpn; v.cqChg = null; } s0.apply(this, arguments);
    if (v.nnA && (t >= v.nnA.t0 + NN.rack)) { p.nrk = 1; p.rkm = 0; }          // (it isn't on him any more)
  };
  CQ_DRAW[0] = [[0, cqP('idleN', { rHx: -18, rHy: -58, sho: 2, tip: 4 })], [0.34, cqP('idleN')], [0.6, cqP('idleN')]]; CQ_CUES.D0 = [[0.04, cqSay('cqCloth')]];
}

// ---------------------------------------------------------------- the move
const NN_H = 430;
cqMove('cqNine', {
  path(a, H, B, E) {
    const S = nnSet(a), E1 = nnE(a), t0 = a.t0, d = S.d, L = NN.L, n = k => S.b(k), at = (k, m, y = 0) => (n(k) ? S.by(n(k), m) : null), K = [[t0 + 2.9, H]], add = (s, p, hold = 0.16) => { if (p) K.push([t0 + s, p], [t0 + s + hold, p]); };
    const p1 = at('n1', 48), p2 = at('n2', 76), p3 = at('n3', 49), p6 = at('n6', 37), p5 = at('n5', 42);
    add(L.n1 - 0.16, p1, 0.4); add(L.n2 - 0.2, p2, 0.46); add(L.n3 - 0.12, p3, 0.5); add(L.n6 - 0.1, p6, 0.22); if (n('n7')) add(L.n7 - 0.08, n('n6') ? { x: p6.x + d * 6, y: p6.y } : at('n7', 50), 0.4); let z = K[K.length - 1][1];
    K.push([t0 + 7.58, z]); const c = p5 || { x: S.P.x - d * 60, y: S.P.y }; K.push([t0 + L.n5 - 0.02, c], [t0 + 9.1, c], [t0 + 9.75, S.C], [t0 + NN.leap, S.C], [t0 + NN.leap + 0.6, S.C], [t0 + E1 - 0.62, S.G], [t0 + E1 + 1.06, S.G]);
    const hm = { x: S.R.x + d * 27, y: S.R.y }; K.push([t0 + E1 + 2.16, hm], [t0 + E1 + 2.7, hm], [t0 + E1 + 3.1, H]);
    const Tc = nnEnd(a); if (Tc === Infinity) return K; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= Tc) i++; if (i >= K.length - 1) return K; const A = K[i], Z = K[i + 1], k = smooth((Tc - A[0]) / Math.max(0.001, Z[0] - A[0])), m = { x: lerp(A[1].x, Z[1].x, k), y: lerp(A[1].y, Z[1].y, k) }; return K.slice(0, i + 1).concat([[Tc, m], [Math.max(Tc + 0.6, E + 1.06), m], [E + 2.16, hm], [E + 2.7, hm], [E + 3.1, H]]);
  },
  held: nnHeld,
  air(a, T) {
    const s = T - a.t0, E1 = nnE(a), up = s => (s > 7.6 && s < NN.L.n5 ? (k => 4 * 138 * k * (1 - k))((s - 7.6) / (NN.L.n5 - 7.6)) : s > NN.leap && s < E1 ? (s < E1 - 0.6 ? NN_H * (1 - Math.pow(1 - clamp((s - NN.leap) / 0.6, 0, 1), 1.7)) : 306 * (1 - Math.pow((s - E1 + 0.6) / 0.6, 2))) : 0), c = nnEnd(a) - a.t0;
    if (s > c) { const h = up(c), D = 0.2 + Math.sqrt(h) * 0.035, k = (s - c) / D; return h > 0 && k < 1 ? { up: h * (1 - k * k), roll: 0 } : null; }
    const h = up(s); if (h > 0) return { up: h, roll: s < 9 ? 360 * smooth(clamp((s - 8.1) / 0.36, 0, 1)) : 0 }; return s >= E1 && s < E1 + 1.12 && nnHas(a, 's') ? { up: 5 * (1 - clamp((s - E1 - 1.02) / 0.1, 0, 1)), roll: 0 } : null;
  },
  flip(a, T) { const e = Math.min(cqReal(a)[cqReal(a).length - 1].L, a.t0 + nnE(a)), s = T - (nnEnd(a) === Infinity ? a.t0 + nnE(a) : e); return s > 1.17 && s < 2.62; },
  body(a, T) { const s = T - a.t0, h = nnHeld(a, T), still = (s > 7.56 && s < 8.7) || (s > NN.go + 0.15 && s < nnE(a) + 1.1); return { w: h === 2 ? 0 : h, chain: h === 9, sh: h === 3, still, set: Object.assign({ o2: h === 5 ? 1 : 0, s3: 0, lk: 0 }, s < NN.rack ? { rkm: nnMask(a, T) } : { nrk: 1, rkm: 0 }) }; },
  drag(a, T, u) {
    const S = nnSet(a), A = S.b('n6'), K = S.b('n7'), R = cqReal(a), d = S.d;
    if (A && cqTg(a, A) === u && R.includes(A) && T > A.L - 0.05 && T < A.L + 1.8) {
      const L = A.L, rel = L + 0.1, G = { x: u.x, y: u.y, up: 0, roll: 0 }; if (T < rel) return cqBlend(G, fkOn(a, T, 50), clamp((T - L + 0.05) / 0.13, 0, 1)); const o = fkOn(a, rel, 50); if (!K || !R.includes(K) || cqTg(a, K) !== u) return T < rel + 0.9 ? cqThrown(o, { x: u.x, y: u.y, up: 0, roll: 360 }, rel, rel + 0.9, T, 70) : null;
      const W = cqWhere(a, K.L), p = W.at(48), Z = { x: p.x + d * 4, y: u.y, up: Math.max(12, u.y - p.y - 22), roll: 390 }; if (T < K.L) return Object.assign(cqThrown(o, Z, rel, K.L, T, 96), { pose: 'hurt' }); const h = K.L + 0.66; return T < h ? cqThrown(Z, { x: u.x + d * 26, y: u.y, up: 0, roll: 1080 }, K.L, h, T, 88) : cqTumble({ x: u.x + d * 26, y: u.y, up: 0, roll: 0 }, u, h, T, 0.42, 0);
    }
    return null;
  },
  fx(X) {
    const { a, dir, T0, v, B } = X, S = nnSet(a), N = NN, L = NN.L, all = NN_ALL.filter(w => nnHas(a, w)), at = s => T0 + s, live = s => at(s) < nnEnd(a), say = (k, s, n, o) => { if (live(s)) X.say(k, at(s), n, o); }, due = (k, s) => live(s) && X.due(k, at(s));
    if (v.nnA !== a) { v.nnA = a; Fx.kind('cqStay', { v, a, t0: T0, life: 1e6 }); Fx.kind('cqStayN', { v, a, t0: T0, life: 1e6 }); }
    // ---- the rack set down, and everything on it up
    say('o1', 0.34, 'cqHinge'); say('o2', 0.7, 'cqRattle', { n: 1 }); if (due('dn', 0.96)) { X.play('cqPlant', at(0.96)); X.play('cqRattleBig', at(0.98)); X.dust(S.R.x, S.R.y, at(0.96), 5); X.shake(at(0.96), 2.4, 0.16, true); }
    say('gr', 1.3, 'cqCreak', { n: 2 }); if (due('up', N.up)) { X.play('nnThrow', at(N.up)); X.kind('nnUp', { x: S.R.x, y: S.R.y, L: all, t0: at(N.up), life: 0.7 }); X.ring(S.R.x, S.R.y, 64, at(N.up)); X.rocks(S.R.x, S.R.y, 12, 120, at(N.up)); X.dust(S.R.x, S.R.y, at(N.up), 8); X.shake(at(N.up), 5, 0.34, true); X.light(S.R.x, S.R.y - 60, 170, at(N.up), 0.5, 0.5, [255, 240, 214]); }
    say('hs', 2.02, 'nnHush');
    const grab = (w, T, n) => { if (!nnHas(a, w) || !due('c' + w, T)) return; const W = cqWhere(a, at(T)), h = W.out(W.G.hand); X.play('cqCatchS', at(T), { n }); Fx.star({ x: h.x, y: h.y, t0: at(T), size: 9, life: 0.14 }); X.sparks(h, at(T), 6, 0.6, { speed: 110, tones: NN_T(w) }); };
    grab(1, N.c[1], 0); grab(2, N.c[2], 1); grab(8, N.c[8], 1); grab(6, N.c[6], 2); grab(7, N.c[7], 2); grab(5, N.c[5], 3); grab(9, N.c[9], 3);
    const tail = (k, w, t0, T1, o) => { if (live(t0 - T0)) X.silk(k, t0, T1, Object.assign({ R: NN_C(w), w: 9, at: T => cqWhere(a, T).at(CQ_SLOT[w].L - 8) }, o)); }, edge = (k, w, t0, T1, k0, k1) => { if (live(t0 - T0)) X.edge(k, t0, T1, { k0, k1, tones: NN_T(w) }); }, lit = (c, T, w, r = 90, al = 0.42) => { const h = NN_T(w)[1], n = i => parseInt(h.slice(i, i + 2), 16); X.light(c.x, c.y, r, T, 0.28, al, [n(1), n(3), n(5)]); };
    for (const b of B) {
      const T = b.L, k = b.def.cq, c = X.hit(b, 26); if (!c || k === 'nE') continue; const y = c.fy, i = b.i;
      if (k === 'n1') { X.say('w1', T - 0.4, 'cqRound', { n: 2 }); X.say('w1b', T - 0.1, 'cqHeavy', { n: 1 }); tail('s1', 1, T - 0.46, T + 0.24, { w: 12, tail: 0.6 }); edge('e1', 1, T - 0.13, T + 0.03, 34, 62); if (X.live(b) && X.due('h' + i, T)) { X.play('cqChop', T, { n: 0 }); X.star(c, T, 16); X.kind('cqBar', { x: c.x, y: c.y, h: 34, sl: 8, t0: T, life: 0.34 }); X.crack(c.x - dir * 10, y + 1, 54, T, { n: 4 }); X.rocks(c.x, y, 7, 90, T); X.sparks(c, T, 14, -0.8, { tones: NN_T(1) }); X.shake(T, 4, 0.2); lit(c, T, 1); } X.say('f1', T + 0.24, 'cqSwing', { n: 3 }); }
      if (k === 'n2') { X.say('w2', T - 0.5, 'chWhirl'); X.say('w2b', T - 0.14, 'chLet'); if (X.live(b) && X.due('h' + i, T)) { X.play('chIron', T); X.star(c, T, 15); X.kind('cqKnock', { x: c.x, y: c.y, r: 26, t0: T, life: 0.36 }); X.sparks(c, T, 16, -0.3, { tones: NN_T(2) }); X.shake(T, 4.4, 0.2); lit(c, T, 2); } if (nnHas(a, 8) && due('tk', L.n2 + 0.34)) { const p = nnAt(a, 8, at(L.n2 + 0.35)); X.play('chCinch', at(L.n2 + 0.34)); if (p) { X.star(p, at(L.n2 + 0.34), 10); X.sparks(p, at(L.n2 + 0.34), 8, -0.2, { tones: NN_T(8) }); } } }
      if (k === 'n3') { X.say('w3', T - 0.17, 'cqHeavy', { n: 0 }); tail('s3', 8, T - 0.5, T + 0.06, { w: 11, tail: 0.7, fall: 24 }); edge('e3', 8, T - 0.14, T + 0.02, 42, 58); if (X.live(b) && X.due('h' + i, T)) { X.play('cqTimberS', T); X.kind('cqCleave', { x: c.x, y, h: 168, w: 7, t0: T - 0.02, life: 0.6 }); X.crack(c.x - dir * 14, y + 1, 92, T, { n: 6, w: 5 }); X.kind('cqChips', { x: c.x, y: y - 6, dx: dir * 0.5, dy: -1, gy: y, n: 22, sp: 210, wide: 2.4, t0: T, life: 1.3 }); X.shake(T, 5.6, 0.3, true); lit(c, T, 8, 120); } }
      if (k === 'n6') { if (nnHas(a, 8)) { X.say('st', at(L.n6 - 0.72), 'cqStompW'); if (due('std', L.n6 - 0.72)) { X.play('cqPing', at(L.n6 - 0.72)); X.dust(S.L3 ? S.L3.x + dir * 24 : c.x, y, at(L.n6 - 0.72), 3); X.shake(at(L.n6 - 0.72), 1.8, 0.1, true); } } X.say('w6', T - 0.2, 'cqScoop'); tail('s6', 6, T - 0.14, T + 0.2); if (X.live(b) && X.due('h' + i, T)) { X.play('cqTines', T, { n: 1 }); X.kind('cqLift', { x: c.x, y, t0: T, life: 0.45, w: 28, h: 100 }); X.kind('cqClods', { x: c.x, y: y - 3, dx: 0, dy: -1, gy: y, n: 16, sp: 170, t0: T, life: 1.1, wide: 2 }); X.star(c, T, 11); X.shake(T, 3, 0.16, true); lit(c, T, 6); } }
      if (k === 'n7') { X.say('w7', T - 0.16, 'cqSwing', { n: 4 }); tail('s7', 7, T - 0.2, T + 0.2, { w: 7 }); edge('e7', 7, T - 0.11, T + 0.06, 48, 60); if (X.live(b) && X.due('h' + i, T)) { X.play('cqBat', T); X.star(c, T, 15); X.kind('cqChime', { x: c.x, y: c.y, r: 26, gl: 14, t0: T, life: 0.36 }); X.sparks(c, T, 14, -0.7, { tones: NN_T(7) }); X.shake(T, 3.6, 0.18); lit(c, T, 7); } if (S.b('n6') && due('fl', L.n7 + 0.66)) { const u = X.tg(b); X.dust(u.x + dir * 26, u.y, at(L.n7 + 0.66), 5); X.play('cqSit', at(L.n7 + 0.66)); } }
      if (k === 'n5') { X.say('w5', T - 0.18, 'cqShearO'); edge('e5', 5, T - 0.16, T + 0.02, 8, 30); if (live(T - T0 - 0.16) && X.due('e5b', T - 0.16)) X.kind('pgTrail', { at: t => { const W = cqWhere(a, t), P = castAt(W.G.handL, W.p.wa2); return [W.out(P(8)), W.out(P(30)), W.out(W.G.handL)]; }, t0: T - 0.16, T1: T + 0.02, tail: 0.15, life: 0.38, tones: NN_T(5), slow: 3 }); if (X.live(b) && X.due('h' + i, T)) { X.play('cqShearS', T); X.star(c, T, 18); X.kind('cqPair', { x: c.x, y: c.y, r: 32, an: 45, gap: 5, t0: T, life: 0.4 }); X.kind('cqPair', { x: c.x, y: c.y, r: 32, an: -45, gap: 5, t0: T + 0.03, life: 0.4 }); X.ring(X.at(T).x, X.at(T).y, 44, T); X.rocks(c.x, y, 9, 100, T); X.sparks(c, T, 18, -0.6, { tones: NN_T(5) }); X.shake(T, 5, 0.24, true); lit(c, T, 5, 110); } }
      if (k === 'n9' && X.live(b) && X.due('h' + i, T)) { X.play('cqUncoilS', T); X.star(c, T, 20); S.ring.forEach((w, j) => { const tT = T + j * 0.035; X.sparks({ x: c.x, y: c.y - 8 + (j % 4) * 6 }, tT, 5, -0.5 + 0.2 * (j % 3), { tones: NN_T(w), speed: 220, dx: j % 2 ? -1 : 1 }); X.play('cqPing', tT, { n: j }); }); X.kind('cqSnap', { x: c.x, y: c.y, r: 46, n: 12, t0: T, life: 0.4 }); X.rocks(c.x, y, 8, 110, T); X.shake(T, 5.4, 0.3); lit(c, T, 9, 130); }
      if (k === 'rain' && X.live(b) && X.due('h' + i, T)) { const w = Object.keys(S.land).find(w => S.land[w].hit === b) || 1; X.star(c, T, 15); X.shake(T, 4, 0.2, true); X.sparks(c, T, 12, -0.9, { tones: NN_T(+w) }); }
    }
    // (up the staff)
    if (nnHas(a, 7)) { say('pl', 7.54, 'cqTapS', { n: 0 }); if (due('pld', 7.54)) { const p = X.at(at(7.54)); X.ring(p.x + dir * 24, p.y, 24, at(7.54)); X.rocks(p.x + dir * 24, p.y, 3, 60, at(7.54)); } } if (due('jmp', 7.62)) { const p = X.at(at(7.62)); X.dust(p.x, p.y, at(7.62), 6); X.play('cqSwing', at(7.62), { n: 3 }); }
    // ---- the ring
    if (due('rg', N.ring)) { X.play('nnRing', at(N.ring)); } for (let i = 0, s = N.ring + 0.1; s < N.go - 0.1; i++, s += Math.max(0.14, 0.34 - 0.03 * i)) { say('rr' + i, s, 'cqRound', { n: Math.min(7, i) }); if (i % 2 && due('rd' + i, s)) { const Q = nnRing(a, S, at(s)), g = i * 2.2; X.dust(S.C.x + Math.cos(g) * Q.r * 0.9, S.C.y + Math.sin(g) * Q.r * 0.3, at(s), 2); } }
    S.ring.forEach((w, i) => { const s = N.ring + 0.08 * i, p = due('j' + w, s) && nnAt(a, w, at(s) - 0.01); if (p && p.y > 0) { X.play('cqSnag', at(s), { n: i }); if (p.y0 != null) { X.rocks(p.x, p.y0, 4, 70, at(s)); X.dust(p.x, p.y0, at(s), 3); } X.sparks(p, at(s), 6, -0.8, { tones: NN_T(w) }); } });
    say('st2', L.n9 + 0.25, 'nnStormS'); for (const s of [11.0, 11.35, 11.7]) if (due('ss' + s, s)) X.shake(at(s), 1.6 + (s - 11) * 2, 0.34); if (due('bk', N.go + 0.3)) { const h = nnHoleAt(S); X.play('nnBreak', at(N.go + 0.3)); X.shake(at(N.go + 0.3), 6, 0.45, true); X.light(h.x, h.y + 20, 260, at(N.go + 0.3), 0.7, 0.5, [255, 214, 160]); }
    if (nnHas(a, 3)) { Object.keys(S.land).filter(w => nnHas(a, w === 's' ? w : +w)).sort((p, q) => S.land[p].T - S.land[q].T).forEach((w, j) => say('re' + w, N.reach + 0.07 * j, 'nnReachS', { n: j })); say('dv', N.dive, 'nnDiveS'); }
    say('go1', N.go - 0.12, 'cqHeave'); if (due('go', N.go)) { X.play('nnLoose', at(N.go)); X.ring(S.C.x, S.C.y, 120, at(N.go)); X.dust(S.C.x, S.C.y, at(N.go), 8); X.shake(at(N.go), 4.6, 0.3, true); X.light(S.C.x, S.C.y - 100, 240, at(N.go), 0.5, 0.45, [255, 244, 224]); } if (due('lp', N.leap)) { X.play('cqSwing', at(N.leap), { n: 2 }); X.rocks(S.C.x, S.C.y, 7, 90, at(N.leap)); X.dust(S.C.x, S.C.y, at(N.leap), 8); X.ring(S.C.x, S.C.y, 46, at(N.leap)); } say('fa', N.go + 0.14, 'cqFall');
    // ---- down they come
    let n = 0; for (const w of Object.keys(S.land)) { const Z = S.land[w], k = w === 's' ? w : +w; if (!nnHas(a, k)) continue; const s = Z.T - T0; n++; if (!due('l' + w, s)) continue; if (w === 's') { X.play('cqGong', Z.T, { n: 1 }); X.ring(Z.x, Z.y, 40, Z.T); X.dust(Z.x, Z.y, Z.T, 6); X.shake(Z.T, 3.4, 0.2, true); lit({ x: Z.x, y: Z.y - 10 }, Z.T, 3, 100); continue; } X.play('nnPinS', Z.T, { n }); X.kind('nnPin', { x: Z.x, y: Z.y - 2 * nnHalf(k) * 0.8, g: Z.y, C: NN_T(k), big: Z.hit ? 44 : 32, t0: Z.T, life: 0.6, seed: n * 13 }); X.kind('nnPillar', { x: Z.x, y: Z.y, w: Z.hit ? 11 : 7, L: [k], n: 4, t0: Z.T, life: 0.5, seed: n * 7 }); X.rocks(Z.x, Z.y, 7, 110, Z.T); X.crack(Z.x, Z.y + 1, Z.hit ? 44 : 28, Z.T, { n: 4 }); X.dust(Z.x, Z.y, Z.T, 3); X.shake(Z.T, Z.hit ? 4.6 : 2.6, 0.18, true); lit({ x: Z.x, y: Z.y - 20 }, Z.T, k, 80); }
    // ---- and him
    const E = B.filter(b => b.def.cq === 'nE')[0], LE = at(nnE(a)), g = S.G; if (E && nnHas(a, 3)) { X.say('ri', LE - 0.6, 'cqRise'); tail('sE', 3, LE - 0.44, LE + 0.06, { w: 12, tail: 0.6 }); if (X.live(E) && X.due('E', LE)) {
      X.play('cqGong', LE, { n: 3 }); X.play('nnEnd', LE); const fl = all.filter(w => w !== 's'); X.kind('nnFan', { x: g.x, y: g.y, r: 232, L: fl, to: B.filter(b => b.def.cq === 'nE' && b.tgt).map(b => ({ x: b.tgt.x, y: b.tgt.y + 1 })), t0: LE, life: 1.25, seed: 7 }); X.kind('nnPillar', { x: g.x, y: g.y + 2, w: 24, L: fl.concat('s'), n: 22, t0: LE, life: 0.8, seed: 5 }); X.kind('nnMotes', { x: g.x, y: g.y, r: 250, n: 80, L: all, t0: LE + 0.5, life: 3.4, seed: 9 });
      Object.keys(S.land).filter(w => w !== 's' && nnHas(a, +w)).sort((p, q) => Math.abs(S.land[p].x - g.x) - Math.abs(S.land[q].x - g.x)).forEach((w, j) => { const Z = S.land[w], T = LE + 0.16 + 0.07 * j; X.kind('nnPillar', { x: Z.x, y: Z.y, w: 8, L: [+w], n: 5, t0: T, life: 0.8, seed: 11 + j }); X.play('nnAnswer', T, { n: j }); X.rocks(Z.x, Z.y, 5, 120, T); lit({ x: Z.x, y: Z.y - 40 }, T, +w, 90, 0.3); }); X.shake(LE + 0.2, 4.5, 0.6, true); X.kind('cqSun', { x: g.x, y: g.y - 2, r: 74, n: 18, ky: 0.36, t0: LE, life: 0.7, tilt: 0.1 }); X.kind('cqSplit', { x: g.x, y: g.y + 3, len: 170, w: 7, up: 34, t0: LE, life: 2.6 });
      X.ring(g.x, g.y, 180, LE); X.rocks(g.x, g.y, 22, 190, LE); X.kind('cqClods', { x: g.x, y: g.y - 3, dx: 0, dy: -1, gy: g.y, n: 30, sp: 240, t0: LE, life: 1.4, wide: 2.8 }); X.dust(g.x, g.y, LE, 10); X.star({ x: g.x, y: g.y - 8 }, LE, 22, 0.16); X.shake(LE, 9.5, 0.55, true); X.light(g.x, g.y - 30, 230, LE, 0.4, 0.26, [255, 226, 176]); for (const b of B) if (b.def.cq === 'nE') { const c = X.hit(b, 24); if (c) X.sparks(c, LE, 10, -1, { tones: CQ_TONE[3] }); }
    } } else if (due('ld', nnE(a))) { X.play('cqLand', LE); X.dust(g.x, g.y, LE, 8); X.ring(g.x, g.y, 50, LE); X.shake(LE, 3, 0.2, true); }
    // ---- and the last one off its hook
    const e = Math.min(LE, nnEnd(a) === Infinity ? LE : cqReal(a)[cqReal(a).length - 1].L); X.say('hk', e + 2.35, 'cqDrawW'); X.say('hk2', e + 2.7, 'cqCloth');
  },
  cam(a, t, go) {
    const S = nnSet(a), t0 = a.t0, d = S.d, s = t - t0, w = (p, q, i, o) => cqWin(s, p, q, i, o), on = (k, p, q, z, i = 0.3, o = 0.3) => { const b = S.b(k); if (b) { const u = cqTg(a, b); go(w(p, q, i, o), u.x - d * 30, u.y - 60, z); } };
    go(w(0.2, 1.44, 0.4, 0.14), S.H.x - d * 12, S.H.y - 54, 1.3); go(w(1.5, 2.2, 0.16, 0.5), S.H.x - d * 6, S.H.y - 96, 1.06); go(w(2.2, 2.96, 0.4, 0.34), S.H.x, S.H.y - 70, 1.32);
    on('n1', 3.1, 3.9, 1.18); on('n2', 4.1, 4.76, 1.1); on('n3', 4.9, 5.7, 1.24, 0.3, 0.3); on('n6', 5.8, 6.6, 1.22); { const b = S.b('n7') || S.b('n6'); if (b) { const u = cqTg(a, b); go(w(6.7, 7.5, 0.3, 0.4), u.x - d * 24, u.y - 78, 1.16); } } { const p = cqPathAt(a, t); go(w(7.6, 8.3, 0.3, 0.3), p.x, p.y - 120, 1.12); } on('n5', 8.36, 8.9, 1.26, 0.2, 0.4);
    const E = nnE(a); go(w(9.1, 10.2, 0.4, 0.3), S.C.x + d * 24, S.C.y - 66, 1.14); on('n9', 10.2, 10.6, 1.2, 0.2, 0.4); go(w(10.7, E - 0.1, 0.6, 0.12), S.C.x + d * 26, 180, 1.0); go(w(E - 0.02, E + 0.9, 0.1, 0.7), S.G.x - d * 4, S.G.y - 84, 1.1); go(w(E + 1.7, E + 3.4, 0.5, 0.4), S.H.x - d * 14, S.H.y - 50, 1.3);
  },
  dark(a, t) { const s = t - a.t0, off = 1 - clamp((t - nnEnd(a)) / 0.5, 0, 1); return off * Math.max(0.42 * cqWin(s, 1.6, 2.6, 0.5, 0.5), 0.44 * cqWin(s, 9.3, nnE(a) - 0.1, 0.8, 0.12)); },
  slow(a, t) { const s = t - a.t0, E = nnHas(a, 3); return 1 - 0.45 * cqWin(s, 2.5, 2.78, 0.12, 0.1) - 0.4 * cqWin(s, 8.04, 8.24, 0.08, 0.1) - 0.42 * cqWin(s, 10.3, 10.46, 0.08, 0.12) - (E ? 0.5 * cqWin(s, NN.end - 0.42, NN.end - 0.08, 0.14, 0.05) : 0); },
});

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // all of it going up at once, and then nothing
  nnThrow(S, t) { S.thump(t, { f0: 130, f1: 30, dur: 0.5, gain: 0.8 }); S.burst(t, { dur: 0.16, f: 900, f1: 200, type: 'lowpass', gain: 0.5 }); for (let i = 0; i < 12; i++) cqClink(S, t + 0.018 * i, 700 + 190 * i + 160 * Math.random(), 0.07); S.swish(t + 0.02, { dur: 0.8, f0: 300, fp: 2600, f1: 4200, q: 1, gain: 0.3, peak: 0.5, pan: 0.2 }); },
  nnHush(S, t) { for (const [f, g] of [[294, 0.05], [441, 0.04], [588, 0.03]]) S.tone(t, 0.7, { type: 'sine', f0: f, f1: f * 1.01, gain: g, attack: 0.3 }); },
  // the ring: a low turning note that climbs, a step of the scale for each weapon that joins it
  nnRing(S, t) { S.tone(t, 2.3, { type: 'sawtooth', f0: 73, f1: 147, gain: 0.07, attack: 0.5 }); S.tone(t, 2.3, { type: 'triangle', f0: 147, f1: 294, gain: 0.09, attack: 0.6 }); [294, 330, 392, 440, 587, 660, 784, 880].forEach((f, i) => S.tone(t + 0.3 + 0.08 * i, 0.5, { type: 'triangle', f0: f, f1: f, gain: 0.06, attack: 0.01 })); S.swish(t, { dur: 2.3, f0: 180, fp: 1400, f1: 2400, q: 1, gain: 0.22, peak: 0.92, pan: 0.6 }); },
  nnLoose(S, t) { S.thump(t, { f0: 170, f1: 40, dur: 0.4, gain: 0.6 }); S.swish(t, { dur: 0.6, f0: 2400, fp: 4200, f1: 600, q: 1, gain: 0.3, peak: 0.15, pan: 0.6 }); for (let i = 0; i < 8; i++) cqClink(S, t + 0.03 * i, 1900 - 130 * i, 0.06); },
  nnPinS(S, t, o = {}) { const n = (o && o.n) || 0, f = [294, 330, 392, 440, 494, 587, 660, 784][n % 8]; S.thump(t, { f0: 180, f1: 44, dur: 0.22, gain: 0.5 }); S.burst(t, { dur: 0.04, f: 2600, q: 1.6, gain: 0.28 }); for (const [m, g] of [[2, 0.11], [3.02, 0.06], [4.9, 0.03]]) S.tone(t + 0.005, 0.5, { type: 'triangle', f0: f * m, f1: f * m * 0.995, gain: g, attack: 0.001 }); },
  nnEnd(S, t) { S.thump(t, { f0: 140, f1: 22, dur: 1.1, gain: 1 }); S.burst(t, { dur: 0.5, f: 2200, f1: 110, type: 'lowpass', gain: 0.75 }); for (const [f, g] of [[147, 0.16], [294, 0.12], [440, 0.1], [587, 0.09], [880, 0.05]]) S.tone(t + 0.01, 1.5, { type: 'triangle', f0: f, f1: f * 0.997, gain: g, attack: 0.002 }); for (let i = 0; i < 14; i++) cqClink(S, t + 0.12 + 0.05 * i + 0.03 * Math.random(), 800 + 900 * Math.random(), 0.06 * (1 - i / 16)); },
});
