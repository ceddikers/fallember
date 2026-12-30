'use strict';
// AREAS 1 TO 3, AGAIN: THE LAMPLIGHTER (docs/plan/90-areas-1-to-3-again.md). Loaded last. His rules are in js/foes/lamplighter-moves.js and haven't changed;
// his skeleton (wickRig), his arrival, his fall and what the flames do between him and the party are still js/foes/lamplighter.js and lamplighter-fx.js.
//
// A servant of the house on his evening round, and you're a light that shouldn't be on. He moves his hands, not his body: the pole is a lever, a finger's width at his gloves is a yard at its tip.
// It's long and thin, so it bends. What he works with is beeswax in heavy drops, smoke in one plaited thread, and candlelight.
//   Snuff              it goes dark round them, and one thick plait of smoke comes out from under the rim and winds up behind them
//   House Rules        the flames draw a ribbon through all of them, and behind each one a tongue of wax is thrown on and hardens as it drips
//   Back of the House  the pole bends like a rod, and two heels plough the floor from where they stood to the front
//   Light the Way      (the moment) footlights. His shadow climbs the back wall till the roof bends its pole over; then it lowers its arm, and an altar's worth of candles stands up
//   his own channels: bd how far the pole is bowed (plus: its middle up) · fk how big his flames burn
// Names in here start with reWk and RWK.

const RWK_R = typeof a5R === 'function' ? {
  coat: a5R(['#07070c', '#141620', '#242735', '#393d50', '#595d74', '#988d86']), coatF: a5R(['#06060a', '#0f1018', '#1b1d29', '#2a2d3d', '#424659']), lining: a5R(['#16080c', '#36121a', '#5e222b', '#8e3f3c', '#c47654']),
  pant: a5R(['#07070b', '#14151d', '#242630', '#3a3d4a']), pantF: a5R(['#050508', '#0d0e14', '#191b23', '#292b36']), boot: a5R(['#050507', '#16171e', '#30323e', '#626676', '#b0b2be']),
  glove: a5R(['#4a4a5e', '#8888a0', '#c0c0d0', '#e6e6ee', '#ffffff']), cuff: a5R(['#6c6c80', '#b4b4c4', '#eeeef4']), iron: a5R(['#0c0d12', '#262a34', '#484e60', '#7e8a9c', '#cad0dc']), brass: a5R(['#2e1a08', '#6a4414', '#a8752c', '#dcae54', '#ffe9a8']),
} : null;
const RWK_WAX = ['#1c0e08', '#52300f', '#94591f', '#ca8e3c', '#ecc472', '#ffeab4'], RWK_COLD = ['#1e1611', '#4e3d2b', '#83694a', '#b3986c', '#d6c396', '#efe4c0'], RWK_FL = ['#a83a08', '#e07a14', '#fbb23c', '#ffe08a'], RWK_SM = ['#17131f', '#322b40', '#584e6a', '#8a809c', '#bdb4c8'];
const RWK_HEADS = { side: WICK_HEAD, face: WICK_FACE, nape: WICK_NAPE, away: WICK_BACKW }; for (const k in RWK_HEADS) RWK_HEADS[k] = RWK_HEADS[k].map(r => r.replace('kk', 'SS'));          // (no mouth)

// ================================================================ the pole bends
WICK_BASE.bd = 0; WICK_BASE.fk = 1; for (const k in WICK_POSES) { const p = WICK_POSES[k]; if (p.bd === undefined) p.bd = 0; if (p.fk === undefined) p.fk = 1; }
{
  const rig0 = wickRig;
  wickRig = function (p) {
    const G = rig0(p), B = p.bd || 0, gp = G.gp, u0 = G.u, d = G.d, far = Math.max(24, WKL - gp);
    // (between his hand and its tip it bows, both of those stay where they are; behind his hand it goes on the way it left it)
    const bow = k => { const f = (k - gp) / far; return f >= 0 ? B * Math.sin(Math.PI * Math.min(1, f)) : B * 2.4 * Math.max(-0.7, f); }, off = k => { const b = bow(k); return { x: d.y * b, y: -d.x * b }; };
    G.bow = bow; if (!B) return G;
    G.u = (k, s = 0) => u0(k, s - bow(k)); [0.6, 0.68, 0.86].forEach((k, i) => { const o = off(WKL * k), c = G.cups[i]; c.q = ntOff(c.q, o.x, o.y); c.c = ntOff(c.c, o.x, o.y); });
    if (p.two > 0) { const o = off(gp + p.lk), k = smooth(clamp(p.two, 0, 1)); G.handL = ntOff(G.handL, o.x * k, o.y * k); G.elL = ntElbow(G.s2, G.handL, G.tc < -0.2 ? -1 : 1, 12); }
    G.foot = G.u(0); return G;
  };
}

// ================================================================ his body
// where the edges of his coat are, for his own drawing and for his shadow
function reWkCut(G) {
  const q = G.p, L = G.lean, y = G.hipY, F = G.front, B = G.back, sk = clamp(q.sk || 0, -13, 14), sf = q.sf || 0, hy = Math.min(-3 + G.drop, -0.6) - G.air, sp = Math.max(0, G.drop - 3) * 0.3, kn = clamp((y - F.K.y + 6) / 6, 0, 1), w0 = L * 0.45;
  const xb = Math.min(-6, B.F.x * 0.7 - 1.2) - sk * 1.05 - sf - sp, xf = Math.max(6.6, F.F.x * 0.5 + 3.4, kn * (F.K.x + 0.4)) - sk * 0.45 + sf * 0.9 + sp * (1 - kn);
  return { L, y, S: y - WICKK.sh, hy, kn, w0, xb, xf, sk, sf, kx: Math.max(lerp(w0 + 5.2, xf, 0.5), kn * (F.K.x + 2.6)), ky: lerp(lerp(y, hy, 0.5), F.K.y + 1.4, kn), hm: f => hy + 1.5 * Math.sin(Math.PI * f) - (Math.abs(sk) * 0.36 + sf * 0.34) * (1 - f) - Math.max(0, -sk) * 0.3 * f - sf * 0.2 * f };
}
const reWkC = (a, b, r, s) => ['c', a, b, r, s];
// a sleeve, a white cuff, a white glove. on: which way the thing he holds goes (nothing: an open hand)
function reWkArm(s, e, h, W, on, d = 1) {
  const R = RWK_R, an = Math.atan2(h.y - e.y, h.x - e.x), w = clbMix(e, h, 0.78);
  a5Mass([reWkC(s, e, 3, 2.5), reWkC(e, w, 2.5, 2.2)], W, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 6, wid: 1.5, grain: 0.1, amb: 0.2, soft: 0, at: s, folds: [{ p: [ntOff(e, -2.4, -1.6), ntOff(e, 1.8, 1.4)], w: 2.2, d: 0.3, sp: false }] });
  const u = castAt(w, an / D2R); a5Mass([reWkC(u(0.4, -1.7), u(0.4, 1.7), 1, 1)], R.cuff, { grain: 0, soft: 0, amb: 0.4 });
  if (on == null) { a5Hand(ntMix(e, h, 0.96), an / D2R, R.glove, 0.46); return; }
  a5Mass([reWkC(ntMix(e, h, 0.88), h, 1.9, 2.3)], R.glove, { grain: 0, soft: 0, amb: 0.36 }); const f = castAt(h, on / D2R); for (const k of [-1.2, 0.6]) { a5Dot(f(k, -0.6).x, f(k, -0.6).y, R.glove.t[1]); a5Dot(f(k, 0.6).x, f(k, 0.6).y, R.glove.t[1]); }
}
function reWkLeg(L, far, d, air, kneel) {
  const R = RWK_R, F = L.F; a5Mass([reWkC(L.H, L.K, 3.1, 2.6), reWkC(L.K, clbMix(L.K, F, 0.9), 2.5, 1.9)], far ? R.pantF : R.pant, { dir: 1.5, len: 8, wid: 1.5, grain: 0.12, amb: 0.16, soft: 0, at: L.H });
  const up = clbMix(L.K, F, 0.62), toe = kneel ? ntOff(F, -1.4, 1) : ntOff(F, 5 * d, 1); a5Mass([reWkC(up, ntOff(F, 0, -0.2), 2.3, 2.1), reWkC(ntOff(F, -0.8 * d, 0.7), toe, 1.7, kneel ? 1.7 : 1.25)], R.boot, { dir: 1.4, len: 5, wid: 1.2, grain: 0.1, amb: far ? 0.06 : 0.18, soft: 0 }); if (!kneel) prLine(ntOff(F, 1.2 * d, -0.4), ntOff(F, 4.4 * d, 0.2), R.boot.t[far ? 2 : 4], true);
}
function reWkPole(G, p, C) {
  const R = RWK_R, u = G.u, b = G.b, sd = G.sd, w = Math.max(0.15, Math.abs(sd)) * (sd < 0 ? -1 : 1), gp = G.gp;
  for (const { q, c } of G.cups) { prPart(); prChain([ntOff(q, 0, 2.5), { x: lerp(q.x, c.x, 0.7), y: Math.max(c.y + 3.6, q.y + 1) }, ntOff(c, 0, 2)], [0.8, 0.8, 0.8], C.iron); }
  // the shaft: iron, one long light down it
  const N = p.bd ? 14 : 3, S = Array.from({ length: N + 1 }, (_, i) => (i === N ? G.top : u(WKL * i / N))); prPart(); prChain(S, S.map((_, i) => 1.35 - 0.35 * i / N), C.iron); const hx = -0.9 * Math.abs(G.d.y), hy = -0.9 * Math.abs(G.d.x); for (let i = 1; i <= N; i++) prLine(ntOff(S[i - 1], hx, hy), ntOff(S[i], hx, hy), R.iron.t[4], true);
  prPart(); prCap(u(-1), u(5), 1.9, 1.7, C.brass); prLine(ntOff(u(0), -0.8, 0), ntOff(u(4), -0.8, 0), C.brass.h, true);
  for (const k of [0.34, 0.5, 0.78]) { prPart(); prCap(u(WKL * k - 1.2), u(WKL * k + 1.2), 1.9, 1.9, C.brass); prDot(ntOff(u(WKL * k), -0.8, -0.8), C.brass.h); }
  for (const { c } of G.cups) wickCup(c, C);
  const A = [b(0, 3), b(-w * 5, 0), b(-w * 9, 1), b(-w * 10, 4)], B = [b(0, 3), b(w * 6, -2), b(w * 11, -1.4), b(w * 13, 2)];
  for (const P of [A, B]) { prPart(); prChain(P, [1.3, 1.2, 1.1, 1], C.iron); ntLine(P.map(q => ntOff(q, 0, -0.9)), C.iron.h, true); }
  prPart(); prEll(b(0, -1), 2, 2.4, C.brass); prDot(b(-0.6, -2), C.brass.h);
  const x = -10 * sd; prPart(); prCap(b(x, 5.5), b(x, 4.5), 2.6, 2.8, C.brass); prLine(ntOff(b(x, 3.6), -2.2, 0), ntOff(b(x, 3.6), 1.6, 0), C.brass.h, true); prPart(); prCap(b(x, -3), b(x, 2.6), 1.35, 1.5, C.wax);
  wickBell(G.bell, C, p.sb);
}
// what's alight on it (the party's own ones blue), and how high it burns
function reWkLit(G, p, t) {
  const K = p.fk || 1, fl = (c, v, s, i) => { if (Math.abs(v) < 0.05) return; const k = Math.min(1, Math.abs(v)) * (i === 5 ? K : lerp(1, K, 0.4)); wickFlame(c, s * k * (1 + 0.09 * Math.sin(t * 11 + i * 2.1) + 0.06 * Math.sin(t * 6.3 + i)), clamp(p.fw * (i === 5 ? 1.2 : 0.8) + 0.9 * Math.sin(t * 4.6 + i * 1.7), -6, 6), v < 0); };
  G.cups.forEach(({ c }, i) => fl(ntOff(c, 0, -3), p['f' + i], 8.5, i)); fl(G.wick, p.tl, 11, 5);
}
function reWkBody(p, st, o = {}) {
  const ch = castRamps(WICKK), C = WICKK.R, R = RWK_R, G = wickRig(p), q = G.p, t = st.t || 0, c = reWkCut(G), { L, y, S, hy, kn, w0, xb, xf, sk, sf, kx, ky, hm } = c, tc = G.tc, ts = G.ts, d = tc < -0.3 ? -1 : 1, kw = 1 + 0.2 * Math.abs(ts), X = (x, yy, k) => ({ x: x * kw * d, y: yy, c: k }), at = f => lerp(xb, xf, f), pa = Math.atan2(G.d.y, G.d.x);
  const E = [G.foot, G.top, G.bell, G.wick, G.u(WKL * 0.5), { x: -30, y: -76 }, { x: 28, y: 6 }]; prBegin(Math.min(...E.map(e => e.x)) - 18, Math.min(...E.map(e => e.y)) - 26, Math.max(...E.map(e => e.x)) + 18, Math.max(8, ...E.map(e => e.y + 20)));
  const behind = (p.tn && ts < -0.25) || Math.cos(p.wa * D2R) * Math.sin(p.yw * D2R) < -0.35, farOn = p.two > 0.5 || p.lHx > 2 || p.mc > 0.2, holdF = p.two > 0.5 ? pa : p.mt > 0.3 || p.cl > 0.5 || p.mc > 0.2 ? 0 : null, armF = () => reWkArm(G.s2, G.elL, G.handL, R.coatF, holdF, d);
  if (behind) { reWkPole(G, p, C); reWkArm(G.s1, G.elR, G.hand, R.coatF, pa, d); }
  if (behind || !farOn) armF();
  // the back of the coat hangs open behind him: red when it flies
  const open = Math.abs(sk) > 3.5 || sf > 2.5; a5Mass([['p', a5Sp([X(w0 - 3, y - 4), X(w0 + 1, y), X(1, hy - 1, 1), X(lerp(xb, 0, 0.42), hm(0.2) - 1.5, 1), X(xb - 2.4 - Math.max(0, sk) * 0.5 - sf * 0.5, hm(0) - 1.4 - Math.abs(sk) * 0.24, 1), X(lerp(w0 - 6, xb - 1, 0.55), lerp(y, hy, 0.5))]), 3, 0.7]], open ? R.lining : R.coatF, { dir: 1.6, len: 10, wid: 1.6, grain: 0.12, amb: 0.12, soft: 0 });
  reWkLeg(G.back, true, d, G.air, G.back.K.y > -5.5); reWkLeg(G.front, false, d, G.air, false);
  // the coat, waist to ankle: long folds, heavy at the hem, the knee pushing it out
  const P = [X(w0 - 4.2, y - 3), X(w0 - 5.3, y + 2.5), X(lerp(w0 - 5.6, xb, 0.52), lerp(y, hy, 0.5)), X(xb, hm(0), 1), X(at(0.32), hm(0.32)), X(at(0.68), hm(0.68)), X(xf, hm(1), 1), X(kx, ky)]; if (kn > 0.3) P.push(X(G.front.K.x * 0.86, G.front.K.y - 3.2 * kn)); P.push(X(w0 + 4.9, y + 2), X(w0 + 4.2, y - 3)); if (d < 0) P.reverse();
  const fold = (a, f, dp, w) => ({ p: [X(w0 + a, y - 0.5), X(lerp(w0 + a, at(f), 0.52) + (kn > 0.3 ? kn * 3 * f : 0), lerp(y, hy, 0.5)), X(at(f), hm(f) - 0.4)], w: w || 2.6, d: dp });
  a5Mass([['p', a5Sp(P), 4.2, 0.95]], R.coat, { dir: 1.5, len: 13, wid: 1.6, grain: 0.13, amb: 0.17, at: { x: w0, y }, folds: [fold(-3.6, 0.13, 0.44, 3), fold(-1.4, 0.34, 0.42, 3), fold(0.6, 0.56, 0.34), fold(3.4, 0.86, 0.26)] });
  { const H = []; for (let i = 0; i <= 8; i++) H.push(X(at(0.04 + 0.92 * i / 8), hm(0.04 + 0.92 * i / 8) - 1.4)); a5Ln(H, R.coat.t[1], false); for (let i = 1; i < 8; i += 2) a5Dot(H[i].x, H[i].y + 1, R.coat.t[4]); }
  // chest and back: narrow, very upright
  a5Mass([reWkC(X(w0, y - 1.4), X(L * 0.8, S + 6.5), 4.5, 5), reWkC(X(L * 0.9 - 3, S + 2.6), X(L * 0.9 + 2.8, S + 2.8), 3.7, 3.2)], R.coat, { dir: 1.55 + L * 0.02, len: 9, wid: 1.6, grain: 0.11, amb: 0.2, at: { x: w0, y }, folds: [{ p: [X(L * 0.9 - 4.4, S + 3), X(w0 - 2, y - 4), X(w0 - 3, y)], w: 2.6, d: 0.34 }] });
  a5Mass([reWkC(X(w0 - 4.2, y - 0.6), X(w0 + 4.2, y - 0.2), 0.95, 0.95)], R.coat, { grain: 0, soft: 0, amb: 0.04 });
  if (ts > -0.45) {          // the front edge and the many small buttons
    const e = 1 - clamp(ts, 0, 1), fr = clamp((xf - 6) / 10, 0, 1), F = k0 => (k0 < 0.36 ? X(lerp(L * 0.9 + 3 * e, w0 + 2.8 * e, k0 / 0.36), lerp(S + 1.6, y, k0 / 0.36)) : (z => { const x1 = lerp(at(0.5), at(0.8), e) - fr * 1.5, z1 = z * (1 - z) * 4 * kn; return X(lerp(w0 + 2.8 * e, x1, z) + z1 * 5, lerp(y, hm(0.8) - 2, z) - z1 * 3); })((k0 - 0.36) / 0.64));
    prPart(); prNoRim(); for (let i = 0; i < 14; i++) { const A = F(i / 14), Q = F((i + 1) / 14); prLine(ntOff(A, -1.5 * d, 0), ntOff(Q, -1.5 * d, 0), R.coat.t[0]); } for (let i = 0; i < 11; i++) { const z = F(0.02 + i / 11.4); prDot(z, R.brass.t[4]); prDot(ntOff(z, 0, 1), R.brass.t[2]); }
  } else { a5Ln([X(L * 0.7, S + 3), X(w0, y), X(at(0.5), hy)], R.coat.t[0], false); prPart(); prNoRim(); for (const x of [-2.6, 2.6]) { prDot(X(w0 + x, y - 0.4), R.brass.t[4]); prDot(X(w0 + x, y + 0.6), R.brass.t[2]); } }
  const rows = ts > 0.7 ? RWK_HEADS.face : ts < -0.7 ? RWK_HEADS.nape : tc < 0 ? RWK_HEADS.away : RWK_HEADS.side; prPart(); prArtRot(rows, ch, G.headX, G.headY, Math.round(q.tip * (tc < 0 ? -1 : 1) * Math.max(0.2, Math.abs(tc)) / 6) * 6, G.headX + 8, G.headY + 16);
  if (!behind) { reWkPole(G, p, C); if (farOn) armF(); reWkArm(G.s1, G.elR, G.hand, R.coat, pa, d); }
  if (p.cl > 0.5) { const h = G.handL; prPart(); prPoly([ntOff(h, -3, -2), ntOff(h, 3, -2.4), ntOff(h, 3.4, 2), ntOff(h, 1, 6), ntOff(h, -1, 4), ntOff(h, -3, 5.4)], C.cloth, 0.8); prPart(); prEll(ntOff(h, -0.4, 0), 1.9, 1.5, C.glove); }
  a5Light({ k: 0.6 + 0.12 * [p.f0, p.f1, p.f2, p.tl].filter(v => Math.abs(v) > 0.4).length });
  if (p.mt > 0.3) { const h = G.handL, e = ntOff(h, 2.4, -4); prPart(); prNoRim(); prLine(ntOff(h, 1, -1), e, C.wood.l); wickFlame(ntOff(e, 0.3, -1.6), 5.6 * clamp(p.mt, 0, 1), p.fw * 0.5); }
  reWkLit(G, p, t); sprKeep(st, true, o.tint, '#ffe6b8');
}
ART.lamplighter.draw = function (p, st, o) { reWkBody(p, st, o); return st; };

// ================================================================ poses (x+ toward the party)
{
  const P = (o, from = {}) => Object.assign({}, WICK_BASE, { bd: 0 }, from, o), A = o => P(Object.assign({ adv: 1 }, o)), Q = WICK_POSES;
  Q.snWalk = P({ adv: 1, go: 1, lean: 4, rHx: 14, rHy: -37, wa: -85, lHx: -8, lHy: -24, bd: 1 }); Q.snHome = P({ adv: 0, go: 1, lean: -3, tip: 4, rHx: 13, rHy: -37, wa: -93, bd: -1 });
  // ---- Snuff. Over, slowly, the whole length of it; the bell on their head like a hat; up, bending; and down, from the wrist
  const sn = A({ two: 1, lk: 11 });
  Object.assign(Q, {
    rkSet: P({ rHx: 9, rHy: -32, wa: -88, ff: 6, fb: -6, drop: 1.5, lean: -1, tip: -2 }, sn), rkTurn: P({ lean: -4, tip: -12, rHx: 8, rHy: -35, wa: -93, drop: 0, ff: 5, fb: -5 }, sn),
    rkOver: P({ tk: 1, lk: 13, lean: 7, tip: 8, drop: 3, rHx: 9, rHy: -31, ff: 14, fb: -9, bd: 4 }, sn), rkOver2: P({ tk: 1, lk: 13, lean: 8, tip: 11, drop: 4, rHx: 9, rHy: -31, ff: 14, fb: -9, bd: 5 }, sn),
    rkLift: P({ tk: 1, up: 25, lk: 13, lean: -6, tip: -8, drop: 1, rHx: 3, rHy: -30, ff: 13, fb: -10, bd: 9 }, sn), rkLift2: P({ tk: 1, up: 31, lk: 13, lean: -8, tip: -12, drop: 2, rHx: 1, rHy: -29, ff: 13, fb: -11, bd: 5 }, sn),
    rkRap: P({ tk: 1, up: 1, lk: 13, lean: 13, tip: 14, drop: 8, rHx: 12, rHy: -25, ff: 20, fb: -16, bd: -8 }, sn), rkRapQ: P({ tk: 1, up: 2, lk: 13, lean: 13, tip: 16, drop: 8.5, rHx: 12, rHy: -25, ff: 20, fb: -16, bd: 3 }, sn), rkRapF: P({ tk: 1, up: 17, lk: 13, lean: 8, tip: 10, drop: 5, rHx: 9, rHy: -29, ff: 18, fb: -12, bd: 3 }, sn),
    rkUp: A({ rHx: 13, rHy: -35, wa: -82, ff: 6, fb: -4, lean: 0, bd: 1 }),
  });
  // ---- House Rules. Heels together, the pole before his face; round once on his toes; back against the weight of it, and through them with the hips first
  const ru = A({ two: 1, lk: 13, gp: 16, wa: 0, rHx: 12, rHy: -35 }), sw = (yw, o) => P(Object.assign({ yw, tn: yw * 0.75 }, o), ru);
  Object.assign(Q, {
    rkRSet: A({ two: 1, lk: 10, rHx: 10, rHy: -33, wa: -90, drop: -1, tip: -6, ff: 2, fb: -1 }), rkRTurn: A({ two: 1, lk: 10, rHx: 10, rHy: -34, wa: -91, drop: -2, tip: -6, ff: 2, fb: -1 }),
    rkRLev: sw(-76, { lean: -4, drop: 3, tip: -4, ff: 10, fb: -11 }), rkRLev2: sw(-90, { lean: -8, drop: 5, tip: -8, ff: 10, fb: -13, bd: 3 }),
    rkRA: sw(-41, { wa: -5, lean: 5, drop: 6, tip: 4, ff: 14, fb: -12, bd: -7 }), rkRAq: sw(-37, { wa: -4, lean: 5, drop: 6.5, tip: 6, ff: 14, fb: -12, bd: 2 }), rkRa: sw(-27, { lean: -3, drop: 4, tip: -2, ff: 13, fb: -11, bd: 1 }), rkRa2: sw(-31, { lean: -6, drop: 5, tip: -6, ff: 13, fb: -13, bd: 4 }),
    rkRB: sw(1, { lean: 10, drop: 8, tip: 8, ff: 18, fb: -14, bd: -9 }), rkRBq: sw(5, { lean: 10, drop: 8.5, tip: 10, ff: 18, fb: -14, bd: 3 }), rkRb: sw(16, { lean: 0, drop: 5, tip: 0, ff: 15, fb: -11, bd: 1 }), rkRb2: sw(12, { lean: -5, drop: 6, tip: -5, ff: 15, fb: -13, bd: 4 }),
    rkRC: sw(43, { lean: 11, drop: 9, tip: 10, ff: 18, fb: -16, bd: -10 }), rkRCq: sw(47, { lean: 11, drop: 9.5, tip: 12, ff: 18, fb: -16, bd: 4 }), rkRc: sw(50, { lean: -1, drop: 6, ff: 15, fb: -12 }), rkRD: sw(66, { lean: 9, drop: 9, tip: 8, ff: 17, fb: -15, bd: -8 }),
    rkRThru: sw(98, { lean: -4, drop: 5, tip: -4, ff: 13, fb: -10, bd: 2 }), rkRUp: P({ wa: -90, gp: 33, lean: -1, tip: -6, drop: 0, rHx: 13, ff: 5, fb: -3, yw: 60, tn: 0, two: 0 }, ru),
  });
  // ---- Back of the House. Up on his toes to see over the front one; out it goes; one long step after it; the collar; and he sits down against their weight
  const hk = A({ two: 1, lk: 12, gp: 74, sp: 180 });
  Object.assign(Q, {
    rkHLook: A({ drop: -3, lean: 5, tip: -14, two: 0, lHx: 8, lHy: -48, ff: 6, fb: -4, sp: 180 }), rkHLvl: P({ wa: -14, rHx: 8, rHy: -34, lean: -1, tip: 2, drop: 1, ff: 8, fb: -7 }, hk),
    rkHOut: P({ tk: 1, ox: 9, up: 15, lean: 8, tip: 2, drop: 3, rHx: 10, rHy: -33, ff: 14, fb: -9, bd: 7 }, hk), rkHDip: P({ tk: 1, ox: 5, up: 0, lean: 10, tip: 6, drop: 4, rHx: 12, rHy: -32, ff: 15, fb: -10, bd: 5 }, hk), rkHGive: P({ tk: 1, ox: 3, up: 0, lean: 13, tip: 8, drop: 5, rHx: 14, rHy: -31, ff: 15, fb: -12, bd: 1 }, hk),
    rkHTug: P({ tk: 1, lean: -11, tip: -2, drop: 6, rHx: 0, rHy: -30, ff: 21, fb: -9, bd: 15 }, hk), rkHTugQ: P({ tk: 1, lean: -13, tip: -4, drop: 7, rHx: -2, rHy: -30, ff: 22, fb: -10, bd: 11 }, hk), rkHPull: P({ tk: 1, lean: -18, tip: -10, drop: 9, rHx: -6, rHy: -30, ff: 24, fb: -11, bd: 7 }, hk),
    rkHDrop: A({ wa: -70, gp: 40, rHx: 12, rHy: -35, sp: 90, tip: 14, lean: 3, ff: 7, fb: -5 }),
  });
  // ---- Light the Way. Down on one knee, the taper to the stone as you'd light a fuse; he watches it go; gets up with the pole over his head; and lets it down
  const wy = P({ sp: 180, two: 1, lk: 13, gp: 40 });
  Object.assign(Q, {
    rkWLook: P({ gp: 36, rHx: 12, rHy: -35, wa: -80, tip: 2, lean: -2, ff: 5, fb: -5 }, wy), rkWKneel: P({ tk: 1, up: 10, br: 1, wa: 4, lean: 7, tip: 12, drop: 13.5, ff: 12, fb: -19, rHx: 12, rHy: -33, bd: 3 }, wy), rkWTouch: P({ tk: 1, up: 0, br: 1, wa: 4, lean: 10, tip: 20, drop: 14, ff: 12, fb: -19, rHx: 13, rHy: -31, bd: 5 }, wy),
    rkWWatch: P({ tk: 1, up: 2, br: 1, wa: 4, lean: 6, tip: -8, drop: 13.5, ff: 12, fb: -19, rHx: 11, rHy: -32, bd: 3 }, wy),
    rkWRise: P({ gp: 24, wa: -92, lean: -2, tip: -14, drop: 1, rHx: 9, rHy: -44, ff: 8, fb: -8, bd: 6 }, wy), rkWTop: P({ gp: 22, wa: -104, lean: -7, tip: -20, drop: -2, rHx: 4, rHy: -50, ff: 8, fb: -7, bd: 4 }, wy), rkWTop2: P({ gp: 22, wa: -109, lean: -9, tip: -22, drop: -1, rHx: 2, rHy: -50, ff: 9, fb: -8, bd: 7 }, wy),
    rkWDown: P({ gp: 30, wa: -6, lean: 13, tip: 8, drop: 9, rHx: 14, rHy: -29, ff: 20, fb: -15, bd: -13 }, wy), rkWDownQ: P({ gp: 30, wa: 2, lean: 13, tip: 10, drop: 9.5, rHx: 14, rHy: -29, ff: 20, fb: -15, bd: 6 }, wy), rkWHold: P({ gp: 32, wa: 0, lean: 10, tip: 4, drop: 7, rHx: 12, rHy: -31, ff: 18, fb: -13, bd: 3 }, wy),
    rkWTap: P({ sp: 60, gp: 33, two: 0, wa: -90, drop: 1, tip: 6, rHy: -33 }, wy),
  });
  // struck: bent over the flames with his shoulder to you, a hand round the nearest; then he looks if they're still alight
  Object.assign(Q, { rkHurt: P({ lean: -10, tip: 14, drop: 6, ff: 8, fb: -13, rHx: 6, rHy: -37, wa: -101, gp: 42, lHx: 5, lHy: -58, two: 0, bd: 7 }), rkHurtB: P({ lean: 3, tip: -18, drop: 2, ff: 7, fb: -6, rHx: 12, rHy: -35, wa: -86, gp: 38, lHx: 6, lHy: -52, two: 0, bd: -2 }) });

  reKeys('wickSnuff', { lead: [[0.78, 'snWalk', 0.78, 'lin'], [1.0, 'rkSet', 0.22, 'out'], [1.34, 'rkTurn', 0.32], [1.75, 'rkOver', 0.4]], blows: [[[-0.36, 'rkOver2', 0.18], [-0.2, 'rkLift', 0.16, 'out'], [-0.1, 'rkLift2', 0.1], [0, 'rkRap', 0.1, 'in'], [0.14, 'rkRapQ', 0.12], [0.34, 'rkRapF', 0.2, 'out']]],
    tail: [[0.6, 'rkUp', 0.26], [0.86, 'snBow', 0.26], [1.08, 'snBow', 0.1], [1.32, 'snRise', 0.24], [2.0, 'snHome', 0.68, 'lin'], [2.25, 'idle', 0.25, 'out']] });
  reKeys('wickRules', { lead: [[0.72, 'snWalk', 0.72, 'lin'], [0.94, 'rkRSet', 0.22, 'out'], [1.62, 'rkRTurn', 0.5], [2.08, 'rkRLev', 0.42]], blows: [
    [[-0.12, 'rkRLev2', 0.2, 'out'], [0, 'rkRA', 0.12, 'in'], [0.1, 'rkRAq', 0.1], [0.26, 'rkRa', 0.16, 'out']], [[-0.12, 'rkRa2', 0.08], [0, 'rkRB', 0.12, 'in'], [0.1, 'rkRBq', 0.1], [0.26, 'rkRb', 0.16, 'out']], [[-0.12, 'rkRb2', 0.08], [0, 'rkRC', 0.12, 'in'], [0.12, 'rkRCq', 0.12]], [[-0.2, 'rkRc', 0.14, 'out'], [0, 'rkRD', 0.13, 'in']]],
    tail: [[0.38, 'rkRThru', 0.26, 'out'], [0.8, 'rkRUp', 0.36], [1.5, 'snHome', 0.66, 'lin'], [1.75, 'idle', 0.25, 'out']] });
  reKeys('wickHook', { lead: [[0.62, 'snWalk', 0.62, 'lin'], [0.84, 'rkHLook', 0.22, 'out'], [1.12, 'rkHLook', 0], [1.34, 'rkHLvl', 0.22], [1.9, 'rkHOut', 0.54], [2.03, 'rkHDip', 0.12]], blows: [[[-0.08, 'rkHGive', 0.09, 'out'], [0, 'rkHTug', 0.08, 'in'], [0.13, 'rkHTugQ', 0.13], [0.42, 'rkHPull', 0.28, 'out']]],
    tail: [[0.72, 'rkHDrop', 0.3], [0.95, 'rkHDrop', 0], [1.2, 'snRise', 0.24], [1.85, 'snHome', 0.65, 'lin'], [2.1, 'idle', 0.25, 'out']] });
  reKeys('wickWay', { lead: [[0.3, 'rkWLook', 0.28], [0.68, 'rkWKneel', 0.36], [0.9, 'rkWTouch', 0.18], [1.1, 'rkWTouch', 0], [1.5, 'rkWWatch', 0.36], [1.78, 'rkWWatch', 0]], blows: [[[-0.38, 'rkWRise', 0.34], [-0.2, 'rkWTop', 0.18, 'out'], [-0.1, 'rkWTop2', 0.1], [0, 'rkWDown', 0.1, 'in'], [0.12, 'rkWDownQ', 0.12], [0.3, 'rkWHold', 0.16]]],
    tail: [[0.56, 'rkWHold', 0.2], [0.8, 'rkWTap', 0.24], [1.0, 'idle', 0.2, 'out']] });
}

// ================================================================ what he works with
const reWkH = (i, j, s = 1) => hash2(i, j, s + 700);
let RWK_Z = null, RWK_L = null;
// something round and solid made of balls, painted as one body: lit along its upper edge, dark underneath, a dark line wherever one part lies over another      D: [[x, y, r, how near]...], T: six tones dark to light, o: { lx: the side the light's on, gone: 0..1 how much of it has torn away, sd }
function reWkSolid(q, D, T, o = {}) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, r] of D) { if (!(r > 0.3)) continue; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); } if (x1 < x0) return;
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const W = Math.ceil(x1) - x0 + 2, H = Math.ceil(y1) - y0 + 2, n = W * H; if (!(n < 90000)) return; if (!RWK_Z || RWK_Z.length < n) { RWK_Z = new Float32Array(n); RWK_L = new Float32Array(n); } const Z = RWK_Z, L = RWK_L, lx = o.lx == null ? 0.4 : o.lx, sd = o.sd || 5, gone = o.gone || 0, N = T.length - 1; Z.fill(-1e6, 0, n);
  for (const [x, y, r, z = 0] of D) { if (!(r > 0.3)) continue; const r2 = r * r; for (let j = Math.max(y0, Math.floor(y - r)); j <= y + r; j++) { const dy = j + 0.5 - y; for (let i = Math.max(x0, Math.floor(x - r)); i <= x + r; i++) { const dx = i + 0.5 - x, d = dx * dx + dy * dy; if (d > r2) continue; const h = Math.sqrt(r2 - d) + z, k = (j - y0) * W + i - x0; if (k < 0 || k >= n || h <= Z[k]) continue; Z[k] = h; L[k] = -dy / r + lx * dx / r; } } }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i, z = Z[k]; if (z < -1e5) continue; const X = x0 + i, Y = y0 + j; if (gone > 0 && A2FX.vn(X * 0.14, Y * 0.17, sd) * 0.8 + hash2(X, Y, sd) * 0.2 < gone * 1.05) continue;
    const up = Z[k - W], dn = Z[k + W], a = Z[k - 1], b = Z[k + 1], over = Math.max(up, dn, a, b) > z + (o.cut || 1.7); let c = N * 0.45 + L[k] * N * 0.46 + (((X + Y) & 1) - 0.5) * (o.dith == null ? 0.16 : o.dith);
    if (o.wet) c = L[k] > 0.62 && L[k] < 0.92 ? N : c - 0.5; if (over) c = 0; else if (dn < -1e5 || (lx > 0 ? a : b) < -1e5) c = Math.min(c, 0.6); else if (up < -1e5) c = N; fxPx(q, X, Y, T[clamp(Math.round(c), 0, N)]);
  }
}
// a smooth line through some points: where it is at k (0..1)
const reWkPath = (P, k) => { const n = P.length - 1, f = clamp(k, 0, 0.9999) * n, i = Math.floor(f), u = f - i, p = j => P[clamp(j, 0, n)], c = m => { const [a, b, d, e] = [p(i - 1)[m], p(i)[m], p(i + 1)[m], p(i + 2)[m]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }; return [c(0), c(1)]; };
const RWK_BR = [[3, -44], [17, -34], [32, -42], [30, -60], [13, -72], [-3, -84], [2, -101], [17, -110], [17, -127]];

// Snuff. Dark round them, as wide as the bell; and what was a light comes out from under the rim as one thick plait of smoke
FX_KINDS.reWkBraid = EnPaint.wrap((q, e, u, dt) => {
  const d = e.dir || 1, s = e.R / 46, inn = clamp(dt / 0.05, 0, 1), dark = inn * (1 - bxFade(u, 0.5)), top = e.fy - 50 * s, W = 25 * s;
  for (const [k, A] of [[1.32, 0.26], [1.04, 0.34], [0.72, 0.4]]) { q.fillStyle = `rgba(9,7,16,${(A * dark).toFixed(3)})`; for (let y = Math.round(top); y <= e.fy + 2; y++) { const f = (y - top) / (e.fy - top), w = Math.round(W * k * (0.55 + 0.45 * Math.min(1, f * 5)) * (1 + 0.24 * f) * Math.sqrt(clamp((1.02 - f) / 0.13, 0.02, 1)) + 3 * (A2FX.vn(y * 0.16, 3 + k * 5 + dt, 9) - 0.5)); q.fillRect(Math.round(e.x) - w, y, w * 2, 1); } }
  const go = 1 - Math.exp(-dt * 8.5), n = Math.round(110 * go), D = [], up = 9 * dt; for (let i = 0; i <= n; i++) {
    const k = i / 110, [px, py] = reWkPath(RWK_BR, k), [ax, ay] = reWkPath(RWK_BR, k + 0.02), m = Math.hypot(ax - px, ay - py) || 1, nx = -(ay - py) / m, ny = (ax - px) / m, tip = clamp((go - k) / 0.16, 0, 1), r = (4.1 - 2 * k) * s * (0.3 + 0.7 * tip) * (1 + 0.16 * u), fr = Math.max(0, k - 0.72) * 8, sep = (4.4 - 1.2 * k) * s * (1 + fr), sway = 3.4 * k * Math.sin(k * 5 - dt * 5.5);
    for (let j = 0; j < 3; j++) { const th = k * 12.5 - dt * 4 + j * TAU / 3, lat = Math.sin(th) * sep, z = Math.sin(th * 2) * 2.8; D.push([e.x + d * (px + sway + nx * lat) * s, e.fy + (py + ny * lat) * s - up * k, r * (1 - 0.35 * Math.min(1, fr)), z]); } }
  reWkSolid(q, D, RWK_SM, { lx: -0.5 * d, gone: clamp((u - 0.42) / 0.58, 0, 1) ** 1.3, sd: e.seed });
});

// House Rules. Wax thrown on past them by the flame that went through: it goes out flat and stringy, pulls apart into beads, and is down in a third of a second      { R, tip: which way it's thrown (plus: down), z: how high it starts }
const RWK_JET = [[0, 1.22, 1.16, 21], [-0.5, 0.6, 0.7, 15], [-0.24, 0.94, 0.78, 25], [0.36, 0.84, 0.9, 18]];
const reWkFall = z => Math.sqrt(z / 270);
FX_KINDS.reWkTongue = EnPaint.wrap((q, e, u, dt) => {
  const d = e.dir || 1, R = e.R, s = 0.6 + 0.4 * R / 60, sd = e.seed || 3, cold = clamp((dt - 0.1) / 0.3, 0, 1), T = RWK_WAX.map((c, i) => mixHex(c, RWK_COLD[i], cold * 0.8)), D = [], X0 = e.x + d * 7, Y0 = e.fy - (e.z || 34), apart = clamp((dt - 0.07) / 0.2, 0, 1);
  const J = RWK_JET.map(([an, l, f, w], j) => { const a = an + (e.tip || 0) + 0.12 * (reWkH(j, 1, sd) - 0.5), L = l * R * (0.9 + 0.2 * reWkH(j, 2, sd)), out = 1 - Math.exp(-dt * (13 + 5 * reWkH(j, 3, sd))), g = 270 * dt * dt * (0.86 + 0.3 * reWkH(j, 4, sd)); return { f, w, ph: 6 * reWkH(j, 5, sd), at: k => { const z = L * k * out; return [X0 + d * z * Math.cos(a), Y0 + z * Math.sin(a) + g * (1 + 0.12 * k)]; } }; });
  const put = (x, y, r, z) => { if (y < e.fy - 0.5 && r > 0.5) D.push([x, y, Math.min(r, 1.5 + (e.fy - y) * 0.6), z]); };
  J.forEach((c, j) => { for (let i = 0; i <= 38; i++) { const k = i / 38, [x, y] = c.at(k), bead = Math.sin(k * c.w + c.ph); put(x, y, (1.5 + 2.9 * Math.exp(-(((k - 0.95) / 0.075) ** 2)) + 2.9 * (1 - k) ** 2 * (1 - 0.55 * apart) + 1.3 * Math.exp(-(((k - 0.6) / 0.06) ** 2))) * c.f * s * (1 + (k > 0.87 ? 0 : (0.16 + 0.95 * apart) * bead * Math.min(1, 0.25 + k * 2))) * (1 - 0.12 * apart), 0.5 * k); } });
  // skin between them, near where it left the flame; it tears first
  const web = 0.36 * (1 - clamp((dt - 0.05) / 0.1, 0, 1)); for (const [m, n] of [[1, 2], [2, 0], [0, 3]]) for (let i = 1; i < 6; i++) { const z = i / 6; for (let k = 0.03; k < web * (1 - 0.6 * Math.sin(Math.PI * z)); k += 0.045) { const A = J[m].at(k), B = J[n].at(k); put(lerp(A[0], B[0], z), lerp(A[1], B[1], z), 2.4 * s, -0.3); } }
  reWkSolid(q, D, T, { lx: -0.35 * d, sd, cut: 2.2, wet: 1 });
});
// wax lying on the floor, gone hard. P: [[when it lands, x, y, how wide, when its wick goes out (or nothing: no wick)]...]
FX_KINDS.reWkPools = (q, e, u, dt, t) => {
  e.P.forEach(([t0, x, y, w, off], i) => {
    const s = t - t0; if (s < 0) return; const g = 1 - Math.exp(-s * 13), W = w * g * (1 - bxFade(u, 0.86) * 0.9), cold = clamp(s / 0.7, 0, 1), T = cold > 0.6 ? RWK_COLD : RWK_WAX, h = Math.max(1, W * 0.36), X = Math.round(x), Y = Math.round(y); if (W < 1) return;
    for (let j = -Math.ceil(h); j <= Math.ceil(h) + 1; j++) { const f = 1 - (j / (h + 0.5)) ** 2; if (f <= 0) continue; const a = Math.round(W * Math.sqrt(f) * (0.9 + 0.22 * Math.sin(j * 1.9 + i * 2.3))), b = Math.round(W * Math.sqrt(f) * (0.9 + 0.22 * Math.sin(j * 2.3 + i * 1.1 + 2))), low = j > h - 0.9; q.fillStyle = low ? T[1] : j < -h + 1.1 ? T[4] : T[3]; q.fillRect(X - a, Y + j, a + b, 1); if (!low && a + b > 5) { q.fillStyle = T[2]; q.fillRect(X + b - Math.ceil((a + b) * 0.36), Y + j, Math.ceil((a + b) * 0.36), 1); } }
    q.fillStyle = T[0]; q.fillRect(X - Math.round(W * 0.7), Y + Math.ceil(h) + 1, Math.round(W * 1.4), 1); if (off != null) { q.fillStyle = '#1a1014'; q.fillRect(X, Y - 3, 1, 3); }
  });
};
// single drops on their way down     P: [[when it lets go, x, y of the floor, from how high, r]...]
FX_KINDS.reWkDrops = (q, e, u, dt, t) => { for (const [t0, x, y, z, r] of e.P) { const s = t - t0; if (s < 0) continue; const h = z - 330 * s * s; if (h < 1) continue; reWkSolid(q, [[x, y - h, r, 0], [x, y - h - r * 0.8, r * 0.7, 0]], RWK_WAX, { lx: -0.4, wet: 1 }); } };
const reWkLand = z => Math.sqrt(z / 330);
// the light the taper draws behind it as the pole goes round: a flat band standing on its edge
FX_KINDS.reWkRibbon = (q, e, u, dt, t) => {
  const P = e.P, T = ['#4a1c0a', '#8e3f10', '#cf7c1c', '#f4b848'], life = 0.17; for (let i = P.length - 1; i > 0; i--) { const A = P[i - 1], B = P[i], ka = 1 - (t - A[0]) / life, kb = 1 - (t - B[0]) / life; if (kb <= 0 || B[0] > t || A[3] !== B[3]) continue; const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[1] - A[1]), Math.abs(B[2] - A[2])))); if (n > 80) continue;
    for (let g = 0; g < n; g++) { const f = g / n, k = lerp(Math.max(0, ka), kb, f), x = Math.round(lerp(A[1], B[1], f)), y = lerp(A[2], B[2], f), v = A2FX.vn(x * 0.23 + y * 0.15, t * 6, 7), h = 9 * Math.pow(k, 0.8) * (0.65 + 0.7 * v); if (h < 1 || v < 0.75 - k * 1.7) continue; const y0 = Math.round(y - h * 0.7), H = Math.max(1, Math.round(h)); for (let j = 0; j < H; j++) { const z = j / H; q.fillStyle = T[z < 0.16 ? (k > 0.3 ? 3 : 2) : z < 0.5 ? (k > 0.45 ? 2 : 1) : z < 0.82 ? 1 : 0]; q.fillRect(x, y0 + j, 1, 1); } } }
};

// Back of the House. What two heels tear up: a low sheet of the floor's own dust, long on the side they were pulled from
FX_KINDS.reWkSheet = (q, e, u, dt, t) => {
  if (!e.L) { const d = e.dir || 1, s = e.R / 46; e.L = []; e.grow = 0.07; e.thin = 0.3; e.lit = -0.4 * d; for (let i = 0; i < 17; i++) { const f = i / 16, h = j => reWkH(i, j, 31); e.L.push([d * (-12 + 84 * f) * s, -(1 + 12 * Math.sin(Math.PI * Math.min(1, f * 1.5 + 0.1)) * h(1)) * s, (8.2 - 5 * f) * (0.55 + 0.6 * h(2)) * s, 0.06 * f, d * (12 + 20 * f), -4 * h(3)]); } }
  FX_KINDS.reBillow(q, e, u, dt, t);
};
FX_KINDS.reWkHeels = (q, e, u, dt, t) => { const v = e.v, P = e.P || (e.P = []), p = P[P.length - 1]; if (dt < 0.44 && (!p || (t > p[0] && Math.abs(v.x - p[1]) > 1.2))) P.push([t, v.x, v.u.y, p ? 1 : 0.4]); if (P.length < 2) return; for (const [dx, dy, w] of [[-4, -2, 2.4], [5, 3, 3]]) { const o = { P: P.map(z => [z[0], z[1] + dx, z[2] + dy + 0.6 * Math.sin(z[1] * 0.3), w * z[3]]), T: e.T || (e.T = RE_G()), seed: 9 + dy }; FX_KINDS.reFurrow(q, o, u, dt, t); } };

// Light the Way. Everything that had a wick, standing up behind them: tall, uneven, run together at the foot, all leaning the way the wind of it went
const RWK_AL = [[-31, 25, 3], [-24, 44, 3.6], [-17, 33, 3], [-10, 58, 4], [-3, 70, 4.4], [5, 52, 3.6], [12, 80, 4.6], [20, 62, 4], [27, 40, 3.4], [33, 50, 3.4], [39, 22, 2.8]];
FX_KINDS.reWkAltar = EnPaint.wrap((q, e, u, dt) => {
  const d = e.dir || 1, s = e.R / 46, T = RWK_WAX, melt = smooth(clamp((dt - 0.42) / 0.5, 0, 1)), out = clamp((dt - 0.3) / 0.22, 0, 1), gone = bxFade(u, 0.8), base = e.fy - 3, X0 = Math.round(e.x);
  const N = RWK_AL.map(([x, h, r], i) => { const g = bxPop(dt - 0.012 * Math.abs(i - 6), 0.1); return { i, x: x * d * s, h: h * s * g * (1 - 0.82 * melt), r: r * s * (1 + 0.5 * melt), y: -3 - 4 * Math.sin(i * 2.4) }; }).sort((a, b) => a.y - b.y);
  for (const c of N) { if (c.h < 2) continue; const h = Math.round(c.h), ln = d * 0.075 * (1 + 0.3 * Math.sin(dt * 20) * Math.exp(-dt * 6)); for (let j = 0; j <= h; j++) {
      const f = j / h, y = Math.round(base + c.y - j), cx = X0 + c.x + ln * j, w = c.r * (1 + 0.45 * Math.max(0, 1 - j / 7) + (f > 0.93 ? 0.12 : 0)), a = Math.round(cx - w), b = Math.round(cx + w), glow = f > 0.86 ? 1 : f > 0.66 && ((a + y) & 1) ? 1 : 0; if (gone > 0 && A2FX.vn(cx * 0.2, y * 0.12, 4 + c.i) < gone) continue;
      for (let x = a; x <= b; x++) { const z = (x - cx) / w * d; let l = x === a || x === b ? 0 : z < -0.45 ? 4 : z < 0.05 ? 3 : z < 0.5 ? 2 : 1; const low = f < 0.34 ? 2 : f < 0.6 ? (f > 0.52 && ((x + y) & 1) ? 0 : 1) : 0; if (l) l = clamp(l + glow - low, 1, 5); else if (z < 0) l = 1; fxPx(q, x, y, T[l]); } }
    const tx = X0 + c.x + ln * h, ty = Math.round(base + c.y - h);
    for (let k = 0; k < 2; k++) { const len = Math.round(h * (0.2 + 0.34 * reWkH(c.i, k, 3)) * clamp(dt / 0.22, 0, 1)), sx = (k ? 0.72 : -0.5) * c.r; for (let j = 0; j < len; j++) { const x = Math.round(tx + sx - ln * j), y = ty + 1 + j; fxPx(q, x, y, T[k ? 3 : j < h * 0.3 ? 5 : 4]); if (j > len - 4) { fxPx(q, x - 1, y, T[k ? 2 : 3]); fxPx(q, x + 1, y, T[2]); } if (j === len - 1) { fxPx(q, x, y + 1, T[1]); } } }
    for (let x = Math.round(tx - c.r + 1); x <= tx + c.r - 1; x++) fxPx(q, x, ty, T[5]); if (gone > 0) continue; fxPx(q, Math.round(tx), ty - 1, '#1a1014'); fxPx(q, Math.round(tx), ty - 2, '#1a1014');
    if (out < 1) wickDraw(q, tx, ty - 1, (6.5 + c.h * 0.09) * (1 - out) * (0.9 + 0.2 * reWkH(c.i, Math.floor(dt * 14), 6)), d * (1.4 + 2 * Math.exp(-dt * 8)) + Math.sin(dt * 13 + c.i), RWK_FL);
  }
  // what has run down off them, in one piece
  const M = []; for (let i = 0; i < 15; i++) { const f = i / 14 * 2 - 1, k = clamp(dt / 0.08, 0, 1); M.push([X0 + 4 * d + f * (39 + 5 * melt) * s * k, base + 1 + 3 * Math.sin(i * 2.1) * (1 - f * f), (3.2 + 3.6 * (1 - f * f) * (0.6 + 0.7 * reWkH(i, 7, 4))) * s * k * (1 - gone), i % 3]); } reWkSolid(q, M, T, { lx: -0.5 * d, cut: 9 });
});
// the flames along the floor, each one lit by the one before it (his row, and the Hall Moth's when it's carrying his fire): a stub of wax and what burns on it
FX_KINDS.wickRow = (q, e, u, dt, t) => { for (let i = 0; i < e.F.length; i++) { const f = e.F[i], s = t - f.at; if (s < 0 || t > f.off + 0.5) continue; const g = easeOut(clamp(s / 0.12, 0, 1)), X = Math.round(f.x), Y = Math.round(f.y), k = f.s || 1, h = Math.round((3 + 3 * reWkH(i, 1, 8)) * k * g); q.fillStyle = RWK_WAX[1]; q.fillRect(X - 4, Y, 8, 1); q.fillStyle = RWK_WAX[3]; q.fillRect(X - 3, Y - 1, 6, 1); q.fillStyle = RWK_WAX[4]; q.fillRect(X - 1, Y - h, 1, h); q.fillStyle = RWK_WAX[2]; q.fillRect(X, Y - h, 1, h); if (t > f.off) continue; wickDraw(q, f.x, Y - h, (8 + 3 * reWkH(i, 2, 8)) * k * g * (1 + 0.45 * Math.max(0, 1 - s / 0.2)) * clamp((f.off - t) / 0.1, 0.2, 1) * (1 + 0.1 * Math.sin(t * 13 + i * 2)), (f.lean || 0) + 1.1 * Math.sin(t * 6 + i * 1.3), RWK_FL); } };
// a small flame that jumps up and is gone, where there used to be a cross of light; and nothing where there used to be dotted circles
FX_KINDS.wickGlint = (q, e, u) => { const s = Math.sin(Math.PI * Math.pow(u, 0.6)) * (e.s || 7) * 1.1; if (s > 1.5) wickDraw(q, e.x, e.y + 2, s, (e.dir || 0) * 2 * u, RWK_FL); };
FX_KINDS.wickNote = () => {};
// what goes up off a wick that's just gone out: one soft thread, thick where it's young, that lets go of the wick and thins out from its foot
FX_KINDS.wickSmoke = (q, e, u, dt) => { const n = (e.n || 22) * 1.1, top = dt * 36, foot = Math.max(0, top - n, (u - 0.45) * 62); for (let s = Math.floor(foot); s < top; s++) { const k = (s - foot) / Math.max(1, top - foot), x = Math.round(e.x + Math.sin(s * 0.15 + (e.seed || 0) + dt * 2) * Math.min(4.5, s * 0.17) + s * 0.05), y = Math.round(e.y - s * 0.9), old = u > 0.7 ? 1 : 0; q.fillStyle = RWK_SM[clamp((k < 0.2 ? 2 : k < 0.7 ? 3 : 2) - old, 0, 4)]; q.fillRect(x, y, k > 0.25 && k < 0.8 && u < 0.75 ? 2 : 1, 1); if (k > 0.3 && k < 0.7 && u < 0.5) { q.fillStyle = RWK_SM[1]; q.fillRect(x + 2, y, 1, 1); } } };

Object.assign(FOE_SHAPES, {
  wickSnuff: (V, o) => o.put('reWkBraid', { R: 46, y: 'floor', life: 0.95 }),
  wickRules: (V, o) => o.put('reWkTongue', { R: [58, 64, 72, 72][o.i] || 60, dir: (o.last && o.n > 1 ? -1 : 1) * o.dir, tip: [-0.08, 0.1, -0.06, 0.1][o.i % 4], z: 29, y: 'floor', life: 0.5 }),
  wickHook: (V, o) => o.put('reWkSheet', { R: 48, T: RE_G(), y: 'floor', life: 0.62 }),
  wickWay: (V, o) => o.put('reWkAltar', { R: 46, y: 'floor', life: 1.15 }),
});
reQuietSnd('wickSnuff', 'wickRules', 'wickHook', 'wickWay');

// ================================================================ the moment: his shadow on the back wall
const RWK_BUF = {};
const reWkCanvas = (k, w, h) => { let c = RWK_BUF[k]; if (!c) { c = RWK_BUF[k] = document.createElement('canvas'); c.width = w; c.height = h; } return c; };
// how dark it goes, and what the row of flames throws up the wall: painted once for each time he does it, laid over every frame
function reWkFoot(x0, y0, x1, y1) {
  const W = AW / 2, H = AH / 2, N = reWkCanvas('night', W, H), A = reWkCanvas('wash', W, H), qn = N.getContext('2d'), qa = A.getContext('2d'), In = qn.createImageData(W, H), Ia = qa.createImageData(W, H), dx = x1 - x0, dy = (y1 - y0) * 2, LL = dx * dx + dy * dy || 1, lo = Math.min(x0, x1) - 34, hi = Math.max(x0, x1) + 34;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    const X = x * 2, Y = y * 2, k = clamp(((X - x0) * dx + (Y - y0) * 2 * dy) / LL, 0, 1), d = Math.hypot(X - x0 - dx * k, (Y - y0) * 2 - dy * k), wall = Y < 206, side = X < lo ? clamp(1 - (lo - X) / 110, 0, 1) : X > hi ? clamp(1 - (X - hi) / 110, 0, 1) : 1, hgt = (206 - Y) / 206, w = wall ? side * Math.pow(1 - hgt * 0.78, 1.15) : side * clamp(1 - (Y - 206) / 26, 0, 1) * 0.8, lit = Math.max(w * 0.62, clamp(1 - d / 96, 0, 1)), b = bayer(x, y) * 0.96, v = Math.floor((1 - lit) * 6 + b) / 6, a = Math.floor(w * 5 + b) / 5;
    In.data[i] = 5; In.data[i + 1] = 5; In.data[i + 2] = 14; In.data[i + 3] = Math.round(215 * v); Ia.data[i] = 214; Ia.data[i + 1] = 108; Ia.data[i + 2] = 34; Ia.data[i + 3] = Math.round(150 * a); }
  qn.putImageData(In, 0, 0); qa.putImageData(Ia, 0, 0); return { N, A };
}
function reWkShadow(g, av, o) {
  const G = av.wickG, q = G.p, c = reWkCut(G), S = o.S, D = o.D, B = reWkCanvas('shadow', AW, 212), b = B.getContext('2d'), P = (x, y) => [o.x + D * x * S, 206 + y * S], poly = L => rePoly(b, L, '#05040b'), H = p => P(p.x, p.y); b.clearRect(0, 0, AW, 212);
  const seg = (A, C, wa, wb) => { const an = Math.atan2(C[1] - A[1], C[0] - A[0]), nx = -Math.sin(an), ny = Math.cos(an); poly([[A[0] + nx * wa, A[1] + ny * wa], [C[0] + nx * wb, C[1] + ny * wb], [C[0] - nx * wb, C[1] - ny * wb], [A[0] - nx * wa, A[1] - ny * wa]]); };
  poly([P(c.w0 - 4.4, c.y - 3), P(lerp(c.w0 - 5, c.xb, 0.5), lerp(c.y, 0, 0.5)), P(c.xb - 2 - Math.max(0, c.sk) * 0.5, 0), P(c.xf + 1, 0), P(c.kx + 0.6, c.ky), P(c.w0 + 4.6, c.y - 3)]); poly([P(c.w0 - 4.6, c.y), P(c.L * 0.9 - 5.6, c.S + 4), P(c.L - 3, c.S), P(c.L + 3, c.S), P(c.L * 0.9 + 5.4, c.S + 4), P(c.w0 + 4.6, c.y)]);
  const rows = RWK_HEADS.side; b.fillStyle = '#05040b'; rows.forEach((r, j) => { let i0 = -1; for (let i = 0; i <= r.length; i++) { const on = i < r.length && r[i] !== '.' && r[i] !== ' '; if (on && i0 < 0) i0 = i; if (!on && i0 >= 0) { const [xa, ya] = P(G.headX + i0 + (rows.length - j) * -Math.sin(q.tip * D2R) * -0.5, G.headY + j), w = (i - i0) * S; b.fillRect(Math.round(D > 0 ? xa : xa - w), Math.floor(ya), Math.ceil(w), Math.ceil(S)); i0 = -1; } } });
  const dn = Math.hypot(G.top.x - G.hand.x, G.top.y - G.hand.y) || 1, lk = Math.hypot(G.handL.x - G.hand.x, G.handL.y - G.hand.y), hl = { x: G.hand.x + (G.top.x - G.hand.x) / dn * lk, y: G.hand.y + (G.top.y - G.hand.y) / dn * lk }; for (const [a, e, h] of [[G.s2, ntMix(G.s2, hl, 0.5), hl], [G.s1, G.elR, G.hand]]) { seg(H(a), H(e), 3.2 * S, 2.6 * S); seg(H(e), H(h), 2.6 * S, 1.8 * S); }
  // the pole: straight up out of his hand till it meets the roof, and then along it, the way a shadow has to
  const u0 = H(G.foot), h = H(G.hand), t0 = H(G.top); seg(u0, h, 1.4 * S, 1.3 * S); let x = h[0], y = h[1], an = Math.atan2(t0[1] - h[1], t0[0] - h[0]), len = (Math.hypot(t0[0] - h[0], t0[1] - h[1]) + 12) * (o.far || 1), R = o.roof, goal = D > 0 ? 0 : -Math.PI, bent = 0; if (D < 0 && an > 0) an -= TAU; const n = Math.ceil(len / 4);
  for (let i = 0; i < n; i++) { if (y < R + 34 && Math.sin(an) < 0) { const k = clamp((R + 34 - y) / 34, 0, 1), z = clamp(goal - an, -0.24 * k - 0.02, 0.24 * k + 0.02); an += z; bent += Math.abs(z); } const nx = x + Math.cos(an) * 4, ny = Math.max(R, y + Math.sin(an) * 4); seg([x, y], [nx, ny], Math.max(1.2, 1.3 * S * (1 - 0.3 * i / n)), Math.max(1.2, 1.3 * S * (1 - 0.3 * (i + 1) / n))); x = nx; y = ny; if (i === Math.round(n * 0.62) || i === Math.round(n * 0.8)) seg([x, y - 5 * S], [x, y + 1], 1.7 * S, 2.2 * S); }
  // the bell on the end of it, hanging
  const sw = (q.sb || 0) * 0.02 + o.sway, bl = (dx, dy) => [x + (dx * Math.cos(sw) - dy * Math.sin(sw)) * S * 1.15, y + (dx * Math.sin(sw) + dy * Math.cos(sw)) * S * 1.15]; poly([bl(-1, 0), bl(1, 0), bl(1, 5), bl(-1, 5)]); poly([bl(-2, 4), bl(2, 4), bl(4, 6.5), bl(4.8, 12), bl(7.6, 16), bl(-7.6, 16), bl(-4.8, 12), bl(-4, 6.5)]); poly([bl(-1.6, 16), bl(1.6, 16), bl(1, 18.5), bl(-1, 18.5)]);
  g.imageSmoothingEnabled = false; const A = o.k; for (const [dx, dy, a] of [[3, -2, 0.2], [-2, -3, 0.2], [1, -1, 0.26], [0, 0, 0.62]]) { g.globalAlpha = A * a; g.drawImage(B, dx, dy); } g.globalAlpha = 1;
}
ART.lamplighter.cineCam = function (V, a, t, c) {
  if (a.id !== 'wickWay' || !a.target) return null; const g = a.target, x = V.of(a.actor).x, lo = Math.min(g.x, x), hi = Math.max(g.x, x), low = !a.done && t < a.t0 + 1.75; return sfkFrame(V, a, t, c, lo - 40, hi + 60, { from: 0.25, z: low ? 1.5 : 1.16, up: low ? 46 : 104, y: Math.max(g.y, a.actor.y), ease: low ? 4 : 5, min: 1.02, stay: 0.75 });
};

// ================================================================ what each move does
{
  const old = ART.lamplighter.actFx;
  ART.lamplighter.actFx = function (V, a, t, due, dir) {
    if (a.move.fp || !/^wick(Snuff|Rules|Hook|Way)$/.test(a.id)) return old.apply(this, arguments);          // (the match, the moth, and anything he does together with somebody else)
    const K = reDo(V, a, t, due, dir), { av, T0 } = K, B = a.blows, id = a.id; if (!av || !av.wickG || !B.length) return; const G = av.wickG, at = p => wickPt(av, p), snd = (key, T, n, o) => K.once(key, T, () => K.play(n, T, o)), now = T => t >= T && t < T + 0.2, gust = (key, T, x, y, d, n = 3) => K.once(key, T, () => Fx.dust({ x, y, dir: d, n, t0: T }));
    if (id !== 'wickWay') for (const s of [0.1, 0.5]) snd('ro' + s, T0 + s, 'wickCoat');
    // the light of what he carries goes with it, over the floor and over them
    if (t - (a.reWkLt || 0) > 0.11 || t < a.reWkLt) { a.reWkLt = t; const p = at(G.wick); K.light(p.x, p.y, 48, t, 0.1, 0.24, [255, 176, 84]); }

    if (id === 'wickSnuff') {
      const b = B[0], T1 = T0 + 1.75, v = K.tv(b); snd('wh', T0 + 1.0, 'wickWhirl');
      if (v && now(T1) && due('ti', T1)) {          // it's on their head; whatever was alight up there goes in
        const p = at(G.lip), L = wickLightsOf(v.u), h = wickHead(v); av.wickTink = t; K.play('wickTink', T1); v.wickCover = b.L + 0.02; a.wickHad = L[0] || (v.u.focus >= 1 ? 'focus' : null);
        if (a.wickHad) Fx.kind('wickHop', { A: () => (L.length ? { x: h.x, y: h.y } : { x: v.x, y: v.u.y - 24 }), B: () => at(ntOff(av.wickG.lip, 0, -3)), h: L.length ? 4 : 2, t0: t, life: 0.16 }); for (let i = 0; i < 2; i++) Fx.kind('wickSmoke', { x: p.x + (i ? 6 : -6), y: p.y, t0: t + 0.1 * i, life: 0.7, seed: i * 2, n: 16 });
      }
      snd('cr', b.L - 0.32, 'reWkBendS');
      K.hit(0, (h, x, y, out, w) => { av.wickTink = h.L; K.play('reWkSnuffS', h.L, { k: out ? 0.5 : 1 }); if (out) return; const good = h.grade === 'clean'; K.jolt('j0', h.L, good ? 1.8 : 3.4, { dir, len: 0.2 }); a6Pic(h.L, 0.62, 'back', (C, s) => a6Night(C, (good ? 0.24 : 0.46) * clamp(s / 0.04, 0, 1) * (1 - smooth(clamp((s - 0.22) / 0.4, 0, 1))), [], { col: '#05050e' }));
        // two heavy drops off the taper
        const P = [[h.L + 0.04, w.u.x + dir * 15, w.u.y + 2, 54, 2.6], [h.L + 0.13, w.u.x - dir * 17, w.u.y + 5, 48, 2.1]]; Fx.kind('reWkDrops', { x: x, y: y, P, t0: h.L, life: 0.7 }); Fx.kind('reWkPools', { x, y, P: P.map(p => [p[0] + reWkLand(p[3]), p[1], p[2], p[4] * 2.3]), t0: h.L, life: 4.6, floor: true }); P.forEach(p => K.play('reWkDropS', p[0] + reWkLand(p[3]))); });
    }

    if (id === 'wickRules') {
      const last = a.done ? a.lastL : B[B.length - 1].L, p = at(ntOff(G.wick, 0, -4)); snd('wz', T0 + 0.98, 'wickWaltz'); for (const s of [1.1, 1.45, 1.8]) K.once('st' + s, T0 + s, () => { K.play('wickStep', T0 + s); Fx.dust({ x: av.x, y: av.y, dir: s > 1.4 ? 1 : -1, n: 2, t0: T0 + s }); });
      if (t > T0 + 1.2 && t < last + 0.42) { const R = a.reWkR || (a.reWkR = []), z = R[R.length - 1]; if (!a.reWkRE) a.reWkRE = Fx.kind('reWkRibbon', { x: p.x, y: p.y, P: R, t0: t, life: 6 }); if (z && t < z[0]) R.length = 0; if (!z || t > z[0]) R.push([t, p.x, p.y, z && t - z[0] > 0.1 ? (z[3] || 0) + 1 : z ? z[3] : 0]); if (R.length > 40) R.shift(); }
      B.forEach((b, i) => { snd('cr' + i, b.L - 0.14, 'wickSweep', { i }); K.hit(i, (h, x, y, out, w) => { K.play('reWkWaxS', h.L, { i, k: out ? 0.35 : 1 }); if (out) return; const good = h.grade === 'clean', d = Math.sign(w.u.x - av.x) || dir, D = (i && i === B.length - 1 ? -1 : 1) * (good ? -d : d), R = (good ? 0.6 : 1) * [58, 64, 72, 72][i]; K.jolt('j' + i, h.L, (good ? 1.2 : 2) + 0.5 * i, { dir });
        Fx.kind('reWkPools', { x, y, t0: h.L, life: 5, floor: true, P: [0.3, 0.52, 0.74, 0.95, 1.16].map((k, j) => [h.L + reWkFall(29) - 0.01 + 0.016 * j, w.u.x + D * (6 + R * 1.2 * k), w.u.y + 2 + (reWkH(j, i, 5) - 0.5) * 6, (3.2 + 3.4 * reWkH(j, i, 6)) * (good ? 0.7 : 1)]) }); K.play('reWkDropS', h.L + reWkFall(29), { n: 4 }); }); });
    }

    if (id === 'wickHook') {
      const b = B[0]; for (let i = 0; i < 5; i++) snd('fe' + i, T0 + 1.36 + i * 0.12, 'wickFeed', { i }); snd('hi', T0 + 2.03, 'wickHitch'); snd('be', b.L - 0.07, 'reWkBendS', { up: 1 });
      K.hit(0, (h, x, y, out, w) => { K.play('reWkTugS', h.L, { k: out ? 0.4 : 1 }); if (out) return; const good = h.grade === 'clean'; K.jolt('j0', h.L, good ? 1.4 : 2.8, { dir: -dir, len: 0.2 }); if (good) return;
        Fx.kind('reWkHeels', { x: w.u.x, y: w.u.y, v: w, t0: h.L, life: 5, floor: true }); K.play('wickSlam', h.L + 0.37); });
      if (b.grade && b.grade !== 'clean' && !K.out(b)) K.once('sd', b.L + 0.37, () => { const w = K.tv(b); K.jolt('js', b.L + 0.37, 2.6, { dir }); if (w) Fx.kind('gaSkirt', { x: w.x, y: w.u.y + 1, R: 24, t0: b.L + 0.37, life: 0.6, T: RE_G(), seed: 7, dir: 0, hitBehind: w.u }); });
    }

    if (id === 'wickWay') {
      const b = B[0], T1 = T0 + 0.9, v = K.tv(b), still = Settings.motion === 'reduced'; snd('kn', T0 + 0.66, 'wickKnee');
      if (v && t >= T1 && t < b.L - 0.25 && due('rw', T1)) {          // the row, from where the taper touches down to their feet; a line of footlights
        const p = at(G.wick), x0 = p.x, y0 = av.u.y + 2, x1 = v.u.x - dir * 17, y1 = v.u.y + 3, n = Math.max(5, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)), F = [], P = [], go = b.L - 0.52 - T1; a.wickN2 = n;
        for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + 3 * Math.sin(k * 9) * Math.sin(Math.PI * k), T = T1 + go * Math.pow(k, 0.85), off = b.L + 0.42 + 0.055 * (n - i); F.push({ x, y, at: T, off, s: 0.85 + 0.3 * k }); P.push([T, x, y, 4 + 2 * reWkH(i, 4, 8), off]); K.play('wickCatch', T, { i }); Fx.kind('wickSmoke', { x, y: y - 6, t0: off, life: 0.8, seed: i, n: 14 }); }
        (V.props || (V.props = [])).push({ F: V.F, t0: t, t1: b.L + 1.6, y: () => Math.min(y0, y1) - 2, draw: (g, s) => FX_KINDS.wickRow(g, { F }, 0, 0, s) }); Fx.kind('reWkPools', { x: x0, y: y0, P, t0: t, life: b.L - t + 4.6, floor: true }); K.light(lerp(x0, x1, 0.5), v.u.y - 8, 96, t + 0.2, 0.2, b.L - t);
        // his shadow. The flames throw it on the back wall: small at first, and up with him, till the roof bends the pole over
        const Z = reWkFoot(x0, y0, x1, y1), end = b.L + 1.25, D = View.dirOf(av.u), sx = av.x - D * 14, S1 = 1.82, far = clamp(Math.abs(sx - v.u.x) / 102 / S1, 0.8, 1.6), kn = s => smooth(clamp((s - T1 + 0.1) / 0.6, 0, 1)) * (1 - smooth(clamp((s - b.L - 0.5) / 0.7, 0, 1)));
        a6Pic(t, end - t, 'back', C => { const g = C.g, s = C.t, k = kn(s), lit = smooth(clamp((s - T1) / 1.0, 0, 1)), pop = still ? 0 : Math.exp(-Math.max(0, s - b.L) * 5) * (s >= b.L ? 1 : 0); if (k <= 0.01 || !av.wickG) return; g.imageSmoothingEnabled = false; g.globalAlpha = 0.92 * k; g.drawImage(Z.N, 0, 0, AW, AH);
          g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, k * lit * (0.62 + 0.38 * pop + (still ? 0 : 0.03 * Math.sin(s * 17)))); g.drawImage(Z.A, 0, 0, AW, AH); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; reWkShadow(g, av, { x: sx, S: lerp(1.2, S1, smooth(clamp((s - T1) / 1.35, 0, 1))), D, far, roof: 58, k: k * lit, sway: still ? 0 : 0.16 * Math.sin(s * 5.2) }); }, { z: 1 });
        K.play('reWkShadeS', b.L - 0.62);
      }
      snd('ri', b.L - 0.4, 'reWkBendS', { up: 1 });
      K.hit(0, (h, x, y, out, w) => { K.play('reWkAltarS', h.L, { k: out ? 0.5 : 1 }); if (out) return; const good = h.grade === 'clean', d = Math.sign(w.u.x - av.x) || dir; K.jolt('j0', h.L, good ? 2 : 4, { dir, len: 0.26 }); K.light(w.u.x, w.u.y - 40, 84, h.L, 0.26, 0.5, [255, 170, 80]); if (good) return;
        // where they stood, once they've run down: wax, with the wicks still in it
        Fx.kind('reWkPools', { x, y, t0: h.L, life: 5, floor: true, P: [-31, -18, -4, 9, 24, 37].map((X, i) => [h.L + 0.5 + 0.05 * i, w.u.x + d * X, w.u.y - 3 + 5 * reWkH(i, 2, 9), 5 + 3 * reWkH(i, 3, 9), 0]) }); for (let i = 0; i < 4; i++) Fx.kind('wickSmoke', { x: w.u.x + [24, -6, 12, -22][i], y: w.u.y - 8 - 3 * (i % 2), t0: h.L + 0.72 + 0.09 * i, life: 1, seed: i * 1.4 }); });
    }
  };
}

// ================================================================ in between
{
  const A = ART.lamplighter, st0 = A.state;
  A.state = function (v, p, t, a) {
    const mine = a && a.actor === v.u, q = mine ? t - a.t0 : 0, calm = !mine && !(v.reHit && t - v.reHit.t < 1.2) && v.wickArr == null && v.wickFall == null && !v.u.down, ph = (v.u.id || 0) * 1.7;
    if (calm) {          // he shifts his weight, never his face; and the flames work
      const w = Math.sin(t * 0.72 + ph), z = w * Math.abs(w) ** 0.4; p.lean += 1.1 * z; p.ff += 0.8 * z; p.drop += 0.7 * (1 - Math.abs(z)); p.rHy += 0.6 * Math.sin(t * 1.44 + ph) - 0.3; p.bd += 0.8 * Math.sin(t * 1.44 + ph + 0.6); p.sb += 1.6 * Math.sin(t * 2.1 + ph);
    }
    p.fk = (p.fk || 1) * (1 + 0.22 * (A2FX.vn(t * 2.1, ph, 3) - 0.4)); p.fw += 1.3 * (A2FX.vn(t * 1.1, ph + 9, 4) - 0.5);
    if (mine && a.blows.length) {
      const L = a.blows.map(b => b.L), s0 = t - L[0];
      if (a.id === 'wickSnuff') { p.fk *= 1 + 0.75 * castBump(s0, 0, 0.7, 0.06, 0.5) * (a.done && a.blows[0].grade === 'clean' ? 0.4 : 1); if (s0 > -0.14 && s0 < -0.02 && Settings.motion !== 'reduced') p.rHx += 0.7 * Math.sin(t * 150); }
      if (a.id === 'wickRules') { for (const l of L) { const s = t - l; if (s > -0.1 && s < 0.7) { const e = s < 0 ? (s + 0.1) / 0.1 : Math.exp(-s * 6); p.sk += (s < 0 ? -5 * e : -5 * e * Math.cos(s * 13)); p.sf += 2.6 * e; p.fk *= 1 + 0.3 * e; } } if (q > 2.05 && s0 < -0.1) { p.yw += 3 * Math.sin(t * 6); p.lean += 0.8 * Math.sin(t * 6 + 1); } }          // (the hem comes round half a beat after him; and while he waits the pole keeps moving)
      if (a.id === 'wickHook' && s0 > 0.1 && s0 < 0.44) { const s = Math.sin((s0 - 0.1) / 0.34 * Math.PI * 3); p.lk += 6 * s; p.rHx += 1.8 * s; }
      if (a.id === 'wickWay') { p.fk *= 1 + 0.5 * castBump(q, 0.78, 1.15, 0.1, 0.2) + 0.6 * castBump(s0, 0, 0.6, 0.05, 0.4); if (s0 > -0.14 && s0 < -0.02 && Settings.motion !== 'reduced') p.rHx += 0.7 * Math.sin(t * 150); }
    }
    return st0.call(this, v, p, t, a);
  };
  reHurt('lamplighter', WICK_POSES, 'rkHurt', 'rkHurtB', REHK.concat(['wa', 'gp', 'bd', 'two']), { hold: 0.2, out: 0.4, when: v => v.wickArr == null && v.wickFall == null });
  A.camTall = 158; for (const [k, h] of [['wickSnuff', 176], ['wickRules', 170], ['wickHook', 170], ['wickWay', 226], ['wickLight', 164], ['wickMoth', 190]]) if (MOVES[k]) MOVES[k].camTall = h;
}

// ================================================================ what's heard. His own brass stays as it was; these are for the hits
Object.assign(SOUNDS, {
  // a bell with somebody's head in it: the stroke, choked; then the breath going out of a flame
  reWkSnuffS(S, t, o = {}) { const k = o.k == null ? 1 : o.k; S.burst(t, { dur: 0.018, f: 2100, q: 3, gain: 0.2 * k }); S.thump(t, { f0: 190, f1: 74, dur: 0.16, gain: 0.34 * k }); for (const [f, g, d] of [[392, 0.13, 0.34], [1036, 0.07, 0.2], [1580, 0.035, 0.14]]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 0.985, gain: g * k, attack: 0.002 }); S.noise(t + 0.05, 0.5, { filter: 'lowpass', f0: 2600, f1: 280, q: 0.6, gain: 0.13 * k, attack: 0.04 }); S.tone(t + 0.02, 0.5, { type: 'triangle', f0: 98, f1: 58, gain: 0.09 * k, attack: 0.02 }); },
  // heavy wax thrown wet against something, and what runs on past it
  reWkWaxS(S, t, o = {}) { const k = o.k == null ? 1 : o.k, i = o.i || 0, p = 1 - 0.09 * i; S.thump(t, { f0: 210 * p, f1: 70, dur: 0.13, gain: (0.3 + 0.03 * i) * k }); S.noise(t, 0.16, { filter: 'bandpass', f0: 1300 * p, f1: 420, q: 0.8, gain: 0.26 * k, attack: 0.003 }); S.burst(t + 0.012, { dur: 0.05, f: 620 * p, q: 1.4, gain: 0.18 * k }); for (let j = 0; j < 3; j++) S.burst(t + 0.09 + 0.045 * j, { dur: 0.018, f: 520 + 170 * ((j * 7 + i) % 4), q: 5, gain: 0.05 * k }); S.tone(t, 0.3, { type: 'sine', f0: 587 * p, f1: 580 * p, gain: 0.045 * k, attack: 0.002 }); },
  reWkDropS(S, t, o = {}) { for (let j = 0; j < (o.n || 1); j++) { const T = t + 0.035 * j; S.thump(T, { f0: 260 - 20 * j, f1: 120, dur: 0.05, gain: 0.07 }); S.burst(T, { dur: 0.016, f: 900 + 210 * (j % 3), q: 4, gain: 0.05 }); } },
  // a long pole taking weight
  reWkBendS(S, t, o = {}) { S.scrape(t, { dur: 0.26, f0: o.up ? 210 : 260, f1: o.up ? 330 : 190, q: 5, gain: 0.05, flutter: 26, peak: 0.6 }); S.tone(t + 0.02, 0.24, { type: 'triangle', f0: o.up ? 104 : 130, f1: o.up ? 142 : 98, gain: 0.04, attack: 0.06 }); },
  // the collar, and both heels
  reWkTugS(S, t, o = {}) { const k = o.k == null ? 1 : o.k; S.thump(t, { f0: 160, f1: 58, dur: 0.15, gain: 0.32 * k }); S.burst(t, { dur: 0.03, f: 1500, q: 1.6, gain: 0.2 * k }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 760, f1: 300, q: 0.9, gain: 0.2 * k, attack: 0.02 }); S.scrape(t + 0.03, { dur: 0.36, f0: 320, f1: 180, q: 1.2, gain: 0.1 * k, flutter: 34, peak: 0.3 }); S.tone(t, 0.3, { type: 'sine', f0: 466, f1: 440, gain: 0.05 * k, attack: 0.002 }); },
  // his shadow going up the wall: one low note under everything
  reWkShadeS(S, t) { S.tone(t, 0.95, { type: 'triangle', f0: 49, f1: 65, gain: 0.12, attack: 0.3 }); S.tone(t, 0.95, { type: 'sine', f0: 98, f1: 131, gain: 0.07, attack: 0.36 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 240, f1: 620, q: 0.7, gain: 0.07, attack: 0.4 }); },
  // everything with a wick, at once
  reWkAltarS(S, t, o = {}) { const k = o.k == null ? 1 : o.k; S.thump(t, { f0: 150, f1: 44, dur: 0.26, gain: 0.4 * k }); S.noise(t, 0.42, { filter: 'bandpass', f0: 520, f1: 1500, q: 0.7, gain: 0.24 * k, attack: 0.012 }); [147, 220, 294, 349, 440].forEach((f, i) => S.tone(t + 0.012 * i, 0.9 - 0.06 * i, { type: i < 2 ? 'triangle' : 'sine', f0: f, f1: f * 0.997, gain: [0.09, 0.075, 0.06, 0.05, 0.035][i] * k, attack: 0.02 })); S.burst(t, { dur: 0.03, f: 900, q: 1.2, gain: 0.2 * k }); },
});
