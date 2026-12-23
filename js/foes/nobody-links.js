'use strict';
// THE SECRET BOSS'S OWN COMBOS, form 1 (plan 51, sections 3 and 4): how they look. Their blows and the rule of the links: nobody-moves.js.
// Only dust and wind. While a combo is going on, the one he has picked is off the ground half the time: nobTossOf says where they are.

// ---------------------------------------------------------------- his poses in Stroll (all but the first beside them, adv 1)
{
  const A = (...o) => Object.assign({}, NOB_BASE, ...o), P = NOB_POSES, T = (...o) => A(...o, { adv: 1 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  // looking at the sky all the way there. The shoulder goes in as if you weren't there at all
  P.stWalk0 = A(P.walk, { tip: -13 }); P.stWalk = T(P.walk, { tip: -13 }); P.stStand = T({ tip: -10, cl: 0.2, ey: 0 });
  P.stBumpW = T({ rt: -5, hx: -2, tip: -14, ff: 3, fb: -7, cl: 0 }); P.stBump = T({ rt: 17, hx: 10, drop: 2, ff: 13, fb: -8, tip: -24, sh: -2, cl: 0.7 });
  // the heel goes round behind the knee and comes back with it
  P.stHookW = T({ ff: 9, ffy: 9, fb: -3, rt: -5, tip: -8, cl: 0.2 }); P.stHook = T({ ff: 22, ffy: 8, fb: -3, rt: -14, drop: 2, tip: 4, cl: 0.7 }, W(96, 22, { wr: 22 })); P.stHookP = T({ ff: 8, ffy: 6, fb: -4, rt: 2, tip: 0, cl: 0.5 });
  // the look; the knee
  P.stSee = T({ tip: 8, rt: 2, ey: 2, cl: 0.15 }); P.stKneeW = T({ ff: -7, ffy: 3, fb: 1, drop: 4, rt: -4, hx: -4, tip: 8, ey: 2, cl: 0.2 }); P.stKnee = T({ ff: 10, ffy: 18, fb: -1, hx: 7, air: 5, rt: 4, tip: -6, ey: 2, cl: 1 }, W(95, -32, { wr: 18, wx: 6 }));
  // kept up: off the instep, off the knee, and not a glance at it
  P.stTapW = T({ ff: 5, ffy: 2, fb: -3, drop: 2, rt: -2, tip: -6, cl: 0.2 }); P.stTap = T({ ff: 17, ffy: 15, fb: -3, rt: -10, tip: -14, cl: 0.5 }, W(84, 22, { wr: 20 }));
  P.stTap2W = T({ ff: 3, ffy: 4, fb: -2, drop: 2, rt: 0, tip: -2, cl: 0.2 }); P.stTap2 = T({ ff: 12, ffy: 20, fb: -2, hx: 2, rt: -12, tip: 12, ey: 1, cl: 0.5 }, W(88, 10, { wr: 18, wx: 3 }));
  P.stSideW = T({ ff: 4, ffy: 17, fb: -2, rt: -10, hx: -2, tip: 8, ey: 2, cl: 0.3 }); P.stSide = T({ ff: 21, ffy: 27, fb: -2, rt: -26, hx: 2, lean: -2, tip: 16, ey: 2, cl: 1.1 }, W(66, -22, { wr: 27 }));
  // his back to you, where you'll come down; the heel goes up over it
  const b = { fl: 0 }; P.stTurn = T({ ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25, ba: 23 }); P.stBack = T(P.stTurn, b); P.stBackS = T(b, { ff: 4, fb: -4, tip: -12, cl: 0.2 });
  P.stHeelW = T(b, { ff: 4, fb: 1, fby: 4, drop: 3, rt: 12, hx: 2, tip: 12, ey: 2, cl: 0.3 }); P.stHeel = T(b, { ff: 2, fb: -17, fby: 37, drop: 2, rt: 56, hx: 3, tip: -32, ey: 2, cl: 1 }, W(96, 226, { wr: 30, wx: 0 }));
  P.stGo = T(P.walk, b, { tip: -8 }); P.stDown = T({ fl: 1, tip: 20, rt: 5, cl: 0.1, ff: 3, fb: -5 });
  // stopped: shoved off it, both heels dragging, and he looks at his boot
  P.stOff = T({ ff: 13, fb: 6, drop: 4, rt: 14, hx: -9, tip: 4, ey: 0, cl: 1.2, sh: 1 }); P.stOffD = T({ ff: 6, fb: -7, drop: 0, rt: 2, tip: 16, hx: -5, ey: 0, cl: 0.3 });
}

// ---------------------------------------------------------------- his poses in the other three (never adv: nobWhere moves him)
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  // a stone in the road. Off the toe, off the knee, off the heel behind him, and away
  P.pbLook = A({ tip: 24, rt: 5, cl: 0.1 }); P.pbToe = A({ ff: 13, tip: 22, rt: 0, cl: 0.1 }); P.pbFlick = A({ ff: 15, ffy: 11, fb: -3, rt: -6, tip: 8, cl: 0.4 }); P.pbStand = A({ tip: 2, cl: 0.2 });
  P.pbKnee = A({ ff: 9, ffy: 17, fb: -2, rt: -7, tip: 4, cl: 0.4 }); P.pbTap = A({ ff: 17, ffy: 12, fb: -3, rt: -9, tip: -8, cl: 0.4 }); P.pbHeel = A({ ff: 3, fb: -14, fby: 25, rt: 16, hx: 2, tip: -22, cl: 0.6, ey: 1 });
  P.pbKickW = A({ ff: -8, ffy: 8, fb: 1, drop: 2, rt: 5, tip: 4, cl: 0.2 }); P.pbKick = A({ ff: 20, ffy: 19, fb: -3, rt: -16, lean: -1, tip: 10, cl: 1 }, W(118, 8, { wr: 24 }));
  P.pbPopW = A({ ff: 4, ffy: 2, fb: -3, drop: 4, rt: 4, tip: 14, cl: 0.1 }); P.pbPop = A({ ff: 13, ffy: 29, fb: -2, rt: -20, tip: -18, cl: 0.9 }, W(88, -30, { wr: 25 })); P.pbWait = A({ ff: 3, fb: -3, rt: -8, tip: -26, cl: 0.15 }); P.pbSee = A({ tip: 8, ey: 2, cl: 0.2 });
  P.pbBigW = A({ ff: -9, ffy: 16, fb: 2, drop: 4, rt: 16, hx: -2, tip: -4, ey: 2, cl: 0.3 }); P.pbBig = A({ ff: 21, ffy: 27, fb: -4, fby: 4, air: 5, rt: -30, hx: 3, lean: -2, tip: 22, ey: 2, cl: 1.3 }, W(140, -16, { wr: 28 }));
  // up on the party: a boot on each of you, and then the view
  P.slWalk = A(P.walk, { tip: -8 }); P.slBack = A(P.walk, { fl: 0, tip: -8 }); P.slStand = A({ tip: 4, cl: 0.2 }); P.slHop = A({ ff: 8, ffy: 9, fb: -8, fby: 5, rt: 5, tip: -6, cl: 1 });
  P.slStep = A({ ff: 1, fb: -9, fby: 11, rt: 6, tip: -4, cl: 0.7 }); P.slStepB = A({ ff: 9, ffy: 12, fb: -1, rt: -2, tip: -6, cl: 0.7 }); P.slOne = A({ ff: 7, ffy: 10, fb: -1, rt: 5, hx: 2, tip: -8, cl: 0.5 }); P.slView = A({ ff: 2, fb: -2, rt: -5, tip: -18, cl: 0.75, ba: 4 });
  P.slDownS = A({ ff: 2, fb: -2, rt: 7, tip: 26, ey: 2, cl: 0.5 }); P.slTuck = A({ ff: 7, ffy: 15, fb: -2, fby: 14, drop: 2, rt: 14, tip: 4, ey: 2, cl: 1.4 }); P.slStomp = A({ ff: 4, fb: -3, drop: 5, rt: 10, tip: 18, ey: 2, cl: 1.6 }); P.slLand = A({ ff: 10, fb: -8, drop: 7, rt: 14, tip: -4, cl: 0.9 });
  P.slOff = A(P.stOff); P.slOffD = A(P.stOffD);
  // the leg, straight up, and nothing moves but the coat; and each of you, with the same one
  const up = { ff: 11, ffy: 37, fb: -1, rt: -38, hx: 1, tip: 34, lean: 0 }; P.olUp = A(up, { ey: 1, cl: 0.25 }); P.olUpS = A(up, { ey: 2, cl: 0.3 }); P.olTop = A(up, { ffy: 42, air: 5, rt: -42, tip: 36, ey: 2, cl: 0.9 }); P.olDown = A({ ff: 17, ffy: 0, fb: -10, drop: 8, rt: 26, hx: 2, tip: -12, ey: 2, cl: 1.6 }, W(-76, 24, { wr: 26 }));
  P.olAw = A({ ff: -6, ffy: 16, fb: -2, fby: 8, rt: 10, tip: 0, cl: 0.8 }); P.olA = A({ ff: 21, ffy: 22, fb: -6, fby: 10, rt: -22, tip: 14, cl: 1.2 }, W(120, -10, { wr: 25 })); P.olBw = A({ fl: 0, ff: 2, ffy: 6, fb: 3, fby: 14, rt: 10, tip: 6, cl: 0.8 }); P.olB = A({ fl: 0, ff: 3, ffy: 10, fb: -20, fby: 23, rt: 25, tip: -12, cl: 1.2 }, W(110, 196, { wx: -1.5 }));
  P.olCw = A({ ff: 10, ffy: 38, fb: -3, fby: 8, rt: -34, hx: 1, tip: 30, ey: 2, cl: 0.9 }); P.olC = A({ ff: 18, ffy: 2, fb: -8, fby: 14, rt: 26, hx: 2, tip: -10, ey: 2, cl: 1.5 }, W(-76, 30, { wr: 27 }));
}

// ---------------------------------------------------------------- where the two of them are
// px toward the party from where he stands to strike (he walks under them while they are in the air, and steps aside before they land)
const nobKeyed = (K, T) => { let k = 0; while (k < K.length - 1 && T >= K[k + 1][0]) k++; const p = K[k], n = K[k + 1]; return !n ? p[1] : T <= p[0] ? p[1] : lerp(p[1], n[1], n[2] ? n[2]((T - p[0]) / (n[0] - p[0])) : (T - p[0]) / (n[0] - p[0])); };
function nobGoes(a, T) {
  if (a.id !== 'nobStroll') return 0; const B = a.blows, at = k => B.find(b => b.def.k === k), S = at('side'), H = at('heel'); if (!S || S.nobT == null || a.nobBrk === S || a.done && a.nobBrk !== H && a.bi < 7) return 0;
  const K = [[S.L + 0.42, 0], [H ? H.L - 0.78 : S.L + 1.2, 68]]; if (a.done && a.nobBrk === H) K.push([H.nobT, 68], [H.nobT + 0.5, 34, easeOut], [H.nobT + 0.9, 34], [H.nobT + 1.3, 0, smooth]); else if (a.done) K.push([H.L + 0.36, 68], [H.L + 0.78, 33, smooth], [H.L + 2.05, 33], [H.L + 4.0, 0]); return nobKeyed(K, T);
}
// up in the air for D seconds, from h0 to h1, at gravity G: how high after s
const nobArc = (s, D, h0, h1, G) => h0 + (h1 - h0) * s / D + 0.5 * G * s * (D - s);
// whoever he is kicking: x (px from where they stand), up, roll, pose
let nobAnyToss = null;
function nobTossOf(a, T, u) {
  if (!a || a.id !== 'nobStroll' || a.target !== u) return null; const d = View.dirOf(a.actor), B = {}; for (const b of a.blows) B[b.def.k] = b; const on = k => B[k] && B[k].nobT != null && T >= B[k].nobT;
  const free = T => {
    if (on('heel')) { const s = T - B.heel.nobT, D = 1.02; if (s < D) return { x: d * lerp(63, 44, s / D), up: nobArc(s, D, 13, -15, 300), roll: d * lerp(385, 450, smooth(s / D)), pose: 'hurt' }; const q = s - D, j = Math.max(0, 5 * Math.sin(Math.min(1, q / 0.2) * Math.PI)); if (q < 0.62) return { x: d * 44, up: -15 + j, roll: d * 450, pose: 'hurt' };
      const k = clamp((q - 0.62) / 0.46, 0, 1); return k >= 1 ? null : { x: d * 44 * (1 - smooth(k)), up: -15 * (1 - k) + 20 * Math.sin(k * Math.PI), roll: d * lerp(450, 360, smooth(Math.min(1, k * 1.4))), pose: k < 0.5 ? 'hurt' : null }; }
    const seg = (A, N, p, q, G) => { const D = B[N].L - B[A].nobT, s = Math.min(T - B[A].nobT, D + 0.2), k = s / D; return { x: d * lerp(p[0], q[0], k), up: nobArc(s, D, p[1], q[1], G), roll: d * lerp(p[2], q[2], k), pose: 'hurt' }; };
    if (on('side')) return seg('side', 'heel', [3, 12, 14], [63, 13, 385], 205); if (on('tap2')) return seg('tap2', 'side', [6, 23, 24], [3, 12, 14], 420); if (on('tap1')) return seg('tap1', 'tap2', [7, 21, 58], [6, 23, 24], 420); if (on('knee')) return seg('knee', 'tap1', [4, 0, 8], [7, 21, 58], 420);
    // down on one knee, if that heel got there
    if (on('hook') && !nobSafe(B.hook)) return { x: 0, up: 0, roll: 0, pose: 'kneel', w: smooth(clamp((T - B.hook.nobT) / 0.14, 0, 1)) };
    return null;
  };
  // knocked out by it: off the kick, and down where they stood
  if (u.down) { const b = a.blows[a.bi - 1], n = b && b.def.k, p = { knee: [4, 0, 8], tap1: [7, 21, 58], tap2: [6, 23, 24], side: [3, 12, 14], heel: [63, 13, 385] }[n]; if (!p || b.nobT == null || T < b.nobT) return null; const D = b.def.end ? 0.95 : 0.55, s = T - b.nobT, k = s / D; if (k >= 1) return null;
    return { x: d * p[0] * (1 - smooth(k)), up: nobArc(s, D, p[1], 0, b.def.end ? 300 : 260), roll: d * lerp(p[2], p[2] > 180 ? 720 : b.def.end ? 360 : 0, smooth(k)), pose: 'hurt' }; }
  const K = a.nobBrk; if (K) { if (K.nobT == null || T < K.nobT) return null; const s = T - K.nobT, D = 0.24; if (s >= D) return null; const n = K.def.k, p = n === 'side' ? [3, 12, 14] : n === 'heel' ? [63, 13, 385] : [0, 0, 0], k = s / D; return { x: d * p[0] * (1 - smooth(k)), up: p[1] * (1 - k) + (p[1] ? 10 * Math.sin(k * Math.PI) : 0), roll: d * (p[2] > 180 ? lerp(p[2], 360, k) : p[2] * (1 - k)), pose: null }; }
  return free(T);
}
// THE OTHER THREE: where he is (x, y on the stage, up off the road), and after the last blow: down off it, and home
const NOB_WAY = {
  nobStones(a, T) {
    const S = a.st, d = View.dirOf(a.actor), H = a.actor, R = S.R, t = T - a.t0, n = R.length, top = i => ({ x: R[i].x - d * 1, y: R[i].y + 1, up: i ? 37 : 33 }), W0 = { x: R[0].x - d * 32, y: R[0].y + 1 }, go = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) });
    if (t < 1.82) return Object.assign(go(H, W0, clamp((t - 0.15) / 1.6, 0, 1)), { up: 0 });
    for (let i = 0; i < n; i++) { const L = 2.1 + 0.62 * i, s0 = i ? L - 0.42 : 1.82; if (t < L) { const A = i ? top(i - 1) : Object.assign({ up: 0 }, W0), B = top(i), D = L - s0; return t < s0 ? A : Object.assign(go(A, B, (t - s0) / D), { up: nobArc(t - s0, D, A.up, B.up, 900) }); } }
    const B = top(n - 1), j = T - S.jump, D = 0.41; return j > 0 && j < D ? Object.assign({}, B, { up: B.up + nobArc(j, D, 0, -7, 2000) }) : j >= D ? Object.assign({}, B, { up: B.up - 7 }) : B;
  },
  nobLeg1(a, T) {
    const S = a.leg, d = View.dirOf(a.actor), H = a.actor, R = S.R, fr = R.reduce((p, q) => (d * (q.x - p.x) < 0 ? q : p)), C = { x: fr.x - d * 62, y: R.reduce((m, u) => m + u.y, 0) / R.length + 2, up: 0 }, t = T - a.t0;
    if (t < 2) { const k = clamp((t - 0.15) / 1.7, 0, 1); return { x: lerp(H.x, C.x, k), y: lerp(H.y, C.y, k), up: 0 }; }
    if (T < S.L + 0.32) return C; const at = i => ({ x: R[i].x - d * 21 + (i === R.length - 1 ? d * 2 : 0), y: R[i].y + 1, up: nobLegUp(S, S.hit[i]) - (i === R.length - 1 ? -8 : 2) });
    for (let i = 0; i < R.length; i++) if (T < S.hit[i]) { const A = i ? at(i - 1) : C, B = at(i), s0 = i ? S.hit[i - 1] + 0.1 : S.L + 0.32, k = clamp((T - s0) / (S.hit[i] - s0), 0, 1), e = i ? smooth(k) : easeOut(k); return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), up: lerp(A.up, B.up, e) }; }
    return at(R.length - 1);
  },
};
// how high the road threw everybody (One Leg), at T
const nobLegUp = (S, T) => Math.max(0, nobArc(clamp(T - S.L, 0, 2.05), 2.05, 0, 0, 120));          // (2026-12-23: 190 threw whoever stands at the back up behind the turn order, and the kick up there was out of sight)
function nobWhere(a, T) {
  const M = NOB_WAY[a.id]; if (!M || T < a.t0 || !(a.st || a.leg || a.hf || a.dr || a.nb)) return null; if (!a.done || a.dr || a.nb && a.nb.own || T <= a.lastL) return M(a, T);
  const E = M(a, a.lastL), s = T - a.lastL - (a.nb && a.nb.wait && !a.nobBrk ? a.nb.wait : 0), d = View.dirOf(a.actor), H = a.actor, B = !!a.nobBrk, off = B ? 46 : E.up ? 30 : 0, D = B ? 0.3 : 0.34, S = { x: E.x - d * off, y: E.y }, k = clamp(s / D, 0, 1), h = B ? smooth(clamp((s - 0.92) / 0.4, 0, 1)) : clamp((s - 0.85) / 2.0, 0, 1);
  return { x: lerp(lerp(E.x, S.x, k), H.x, h), y: lerp(lerp(E.y, S.y, k), H.y, h), up: E.up * (1 - k * k) + (E.up ? 8 * Math.sin(k * Math.PI) : 0) };
}
// and where each of you is. Under his boots: down on one knee. Thrown up by the road: till the leg gets to you
const NOB_TOSS = {
  nobStones(a, T, u) {
    const S = a.st, i = S.R.indexOf(u), b = a.blows[i]; if (i < 0 || !b || b.nobT == null || T < b.nobT) return null; const last = i === S.R.length - 1, s = T - b.nobT, z = a.blows[S.R.length];
    const w = !last ? castBump(s, 0, 0.5, 0.07, 0.3) : z && z.nobT != null ? (a.nobBrk ? 0 : 1 - smooth(clamp((T - z.nobT - 0.5) / 0.4, 0, 1))) : a.done ? 0 : 0.62 * smooth(clamp(s / 0.08, 0, 1)) + 0.06 * Math.sin(T * 5); return w > 0.02 ? { x: 0, up: 0, roll: 0, pose: 'kneel', w } : null;
  },
  nobLeg1(a, T, u) {
    const S = a.leg, i = S.R.indexOf(u), q = a.blows[i], d = View.dirOf(a.actor); if (i < 0 || !q || q.def.k !== 'quake' || q.nobT == null || T < S.L || a.nobBrk && a.nobBrk.def.k === 'quake') return null;
    const b = a.blows.find(z => z.def.k !== 'quake' && z.tgt === u), tu = t => d * 34 * Math.sin((t - S.L) * 1.5); if (!b || b.nobT == null || T < b.nobT) { const up = nobLegUp(S, T); return up > 0.5 ? { x: 0, up, roll: tu(T), pose: 'hurt' } : null; }
    const s = T - b.nobT, D = a.nobBrk === b ? 0.24 : 0.46, h = nobLegUp(S, b.nobT), k = s / D, r0 = tu(b.nobT); if (k >= 1) return null; const ok = nobSafe(b); return { x: ok ? 0 : d * 20 * Math.sin(k * Math.PI), up: h * (1 - k * k), roll: ok ? r0 * (1 - k) : lerp(r0, d * 360, smooth(k)), pose: ok ? null : 'hurt' };
  },
};
// ---------------------------------------------------------------- the stone (Pebble)
// each place it touches something, in order: { t, x, y (the road under it), up, go: how it leaves there: 'fly' straight, or how many px of arc }
function nobStoneWay(a) {
  if (a.pb.way && a.pb.n === a.blows.length) return a.pb.way; const d = View.dirOf(a.actor), H = a.actor, F = (x, up) => ({ x: H.x + d * x, y: H.y + 1, up }), ON = { flick: F(16, 9), pbKnee: F(12, 22), pbTap: F(19, 15), pbHeel: F(-15, 31) }, L = [Object.assign({ t: 0, go: 0 }, F(17, 2))];
  for (const [t, k] of a.pb.at) L.push(Object.assign({ t, go: k === 'flick' ? 12 : 16 }, ON[k])); for (const t of a.pb.kick) L.push(Object.assign({ t, go: 'fly' }, F(21, 21))); L.push(Object.assign({ t: a.pb.pop, go: 150 }, F(14, 31)));
  for (const b of a.blows) L.push({ t: b.L - a.t0, x: b.tgt.x - d * 7, y: b.tgt.y + 1, up: 27, go: 34, b }); L.sort((p, q) => p.t - q.t); a.pb.n = a.blows.length; return (a.pb.way = L);
}
function nobStoneAt(a, t) {
  const W = nobStoneWay(a); let i = 0; while (i < W.length - 1 && t >= W[i + 1].t) i++; const p = W[i], q = W[i + 1]; if (!q || a.done && t > a.lastL - a.t0) return null; const D = q.t - p.t, k = clamp((t - p.t) / D, 0, 1), lin = p.go === 'fly'; return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: lerp(p.up, q.up, k) + (lin ? 0 : 4 * p.go * k * (1 - k)), fast: lin, p, q, on: p.t > 0 };
}
const NOB_ROCK = [['..abb..', '.abbbc.', 'abbbbcc', 'bbbbccd', '.bccdd.', '..dd...'], ['.abb..', 'abbbc.', 'bbbccd', 'bbccd.', '.cdd..']], NOB_ROCKC = { a: '#e0dae4', b: '#a09aac', c: '#6c667c', d: '#3a3448' };
function nobRock(q, x, y, n, sz) { const A = NOB_ROCK[sz ? 1 : 0], h = A.length, w = A[0].length, X = Math.round(x - w / 2), Y = Math.round(y - h / 2), at = (i, j) => { const u = n & 1 ? w - 1 - i : i, v = n & 2 ? h - 1 - j : j; return v < 0 || v >= h || u < 0 || u >= w ? '.' : A[v][u]; }; for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const c = at(i, j); if (c === '.') { if (at(i - 1, j) === '.' && at(i + 1, j) === '.' && at(i, j - 1) === '.' && at(i, j + 1) === '.') continue; q.fillStyle = '#14101c'; } else q.fillStyle = NOB_ROCKC[c]; q.fillRect(X + i, Y + j, 1, 1); } }
{
  const act = () => { const a = View.F && View.F.act; return a && a.actor.side === 'enemy' && KITS[a.actor.kind].art === 'nobody' && a.move.links ? a : null; };
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), l = a && a.blows && a.blows[a.bi - 1], o = a && a.target && act() === a ? nobAny(a, this.F.t, a.target, l && l.nobT != null && this.F.t - l.nobT < 0.05 ? l.L : 0) : null;          // (just as a blow lands: where they are when it does, however late the press was)
    return o && (o.pose !== 'kneel' || typeof N3 !== 'undefined' && N3.is(a)) ? { x: c.x + o.x, y: c.y - o.up + (o.y == null ? 0 : o.y - a.target.y) } : c; };
  // (form 3's go by the clock the metal goes by, so whoever is on the end of it stays there)
  const nobAny = (a, t, u, L = 0) => (typeof N3 !== 'undefined' && N3.is(a) && a.blows.length ? NOB_TOSS[a.id](a, Math.max(L, View.dispTime(a, t)), u) : NOB_TOSS[a.id] ? ((a.st || a.leg || a.hf || a.fk || a.bt || a.dr || a.nb) && a.blows.length ? NOB_TOSS[a.id](a, t, u) : null) : nobTossOf(a, t, u));
  nobAnyToss = nobAny;          // (where a fighter he is juggling is, whichever move it is: js/foes/nobody-hits.js asks)
  // (both are moved on from wherever the view has them already)
  const mine = (v, t) => { const a = act(); if (!a) return null; if (v.u === a.actor) { const W = nobWhere(a, View.dispTime(a, t)); if (W) return { x: Math.round(W.x + v.x - a.actor.x), y: Math.round(W.y), up: Math.round(W.up), flip: W.flip }; const g = nobGoes(a, View.dispTime(a, t)); return g ? { x: v.x + Math.round(View.dirOf(a.actor) * g), y: v.y, up: 0 } : null; } const o = nobAny(a, t, v.u); const q = o && (o.x || o.up || o.flip != null) ? { x: v.x + Math.round(o.x), y: o.y == null ? v.y : Math.round(o.y), up: Math.round(o.up), flip: o.flip } : null; return KITS[a.actor.kind].four ? soft(v, t, q) : q; };
  // (form 4: wherever a hit sends you, you are seen on the way there. Anything further than this in one picture is spread over two or three)
  const soft = (v, t, q) => { const P = v.nobF, to = q || { x: v.x, y: v.y, up: 0 }; if (P && P.t === t) return P.o; let o = q, st = 0; if (P && t > P.t && t - P.t < 0.05) { const dx = to.x - P.x, dy = to.y - to.up - P.y, D = Math.hypot(dx, dy), m = Math.max(26, D * 0.42 + P.st * 0.5); st = Math.min(D, m); if (D > m) { const k = 1 - m / D; o = { x: Math.round(to.x - dx * k), y: to.y, up: Math.round(to.up + dy * k), flip: q ? q.flip : null }; } } const z = o || to; v.nobF = { t, x: z.x, y: z.y - z.up, st, o }; return o; };
  const hook = () => { if (View.posHook && View.posHook.nob) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || mine(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.nob = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  const p0 = View.poseOf; View.poseOf = function (v, t) {
    const r = p0.apply(this, arguments), a = act(), o = a && v.u.side === 'hero' ? nobAny(a, t, v.u) : null; if (a && v.u.side === 'hero' && typeof N3 !== 'undefined' && N3.is(a)) { const b = nmLast(a, v.u, View.dispTime(a, t)); if (b && !nobSafe(b)) r.dx = r.dy = 0; } if (a && v.u === a.actor && NOB_WAY[a.id] && typeof N3 !== 'undefined' && N3.is(a)) r.dx = r.dy = 0;          // (and theirs say all of where he is: a blow stopped used to push him off his own swords)
     if (!o) return r;          // (form 3's say all of where a hit puts you)
    const P = o.pose && v.art.poses[o.pose];
    if (P && !(v.react && v.react.kind === 'braced')) { const w = o.w == null ? 1 : o.w; r.p = Object.assign({}, r.p); for (const c in P) if (typeof P[c] === 'number' && typeof r.p[c] === 'number' && c !== 'adv') r.p[c] = lerp(r.p[c], P[c], w); } if (o.roll) { r.p = Object.assign({}, r.p, { roll: o.roll, piv: 22 }); } return r;
  };

  // ---------------------------------------------------------------- what comes off it
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act; if (!a || !a.move || !a.move.links || a.actor.side !== 'enemy') return r; const v = this.of(a.actor), u = a.target, d = this.dirOf(a.actor);
    if (e.type === 'act') { a.nobN = 0; if (a.id === 'nobPebble') Fx.kind('nobStone', { a, t0: a.t0, life: 14 }); if (a.id === 'nobLeg1') { Fx.kind('nobBird', { a, v, t0: a.t0, life: 14 }); }
      for (const b of a.blows) if (b.def.end && !(b.i && b.def.crash)) { Fx.kind('nobGlint', { v, t0: b.L - 0.52, life: 0.26, a, b }); } }
    if (e.type === 'land') {
      const k = e.blow.def.k, hit = !nobSafe(e.blow); if (hit) { a.nobN++; if (a.nobN > 1) { for (const f of Fx.list) if (f.kind === 'nobCount' || f.type === 'nobCount') f.life = Math.min(f.life, e.t - f.t0); const lg = (a.leg || a.st || a.pb || a.nb) && [...new Set(a.blows.map(b => b.tgt))].reduce((p, q) => (d * (q.x - p.x) < 0 ? q : p)); Fx.kind('nobCount', { x: a.dr ? 452 : lg ? lg.x - d * 104 : u.x + d * 34, y: a.dr ? (e.blow.i < 4 ? 150 : 112) : lg ? lg.y - 92 : u.y - 108, n: a.nobN, t0: e.t, life: 1.5 }); } }
      if (hit && e.blow.def.end && !['air', 'over', 'flick', 'palm', 'bwE', 'wall', 'lip', 'down', 'rug', 'heap', 'slab', 'plank', 'swung', 'big', 'shut', 'twirl', 'dip', 'held', 'post', 'lift', 'drop', 'hang', 'spin', 'lamp', 'cut', 'pass2', 'row', 'late', 'fall', 'swat2', 'flat', 'slap2', 'broom', 'wing', 'heel2', 'round2', 'chair', 'pop', 'dom', 'stamp', 'off', 'off2', 'air', 'whirl', 'shot', 'down', 'chin4', 'palm', 'mule', 'bonk', 'throwA', 'kSlam', 'kAxe', 'kDrop', 'kLift', 'kLast', 'rwDown', 'rwDoor', 'rwPane', 'rwPlate', 'rwTree', 'rwUp', 'rwAll'].includes(k)) { for (const q of [1, -1]) Fx.dust({ x: u.x + (k === 'heel' ? d * 60 : 0), y: u.y, dir: q, n: 7, t0: e.t }); Fx.kind('nobLift', { x: u.x + (k === 'heel' ? d * 60 : d * 4), y: u.y, t0: e.t, life: 0.5, h: k === 'knee' ? 44 : 74, seed: a.nobN }); Sfx.play('nobLift'); }
      if (hit && u.down && a.bi > 2) { const T = e.t + (e.blow.def.end ? 0.95 : 0.55); for (const q of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: q, n: 8, t0: T }); Sfx.play('nobFlat', T - e.t); this.nobThud = { t: T }; }
      if (k === 'heel' && hit && !u.down) { const T = e.t + 1.02, x = u.x + d * 44; for (const q of [1, -1]) Fx.dust({ x, y: u.y, dir: q, n: 9, t0: T }); Sfx.play('nobFlat', 1.02); this.nobThud = { t: T }; }
    }
    if (e.type === 'land') {
      const k = e.blow.def.k, hit = !nobSafe(e.blow), c = { x: u.x - d * 7, y: u.y - 27 }, grey = ['#ffffff', '#c8c2cc', '#6c667c'];
      if (k === 'stone' || k === 'break') { Sfx.play('nobRock'); Fx.sparks({ x: c.x, y: c.y, dx: -d, dy: -0.6, n: k === 'break' ? 18 : 6, speed: k === 'break' ? 190 : 120, t0: e.t, tones: grey }); if (k === 'break' && hit) { Fx.kind('nobShards', { x: c.x, y: c.y, floorY: u.y, d, n: 7, seed: 5, t0: e.t, life: 0.9 }); Sfx.play('nobCrumble'); } else if (k === 'break') Fx.kind('nobShards', { x: c.x, y: c.y, floorY: u.y, d: -d, n: 7, seed: 5, t0: e.t, life: 0.9 }); }
      if (k === 'step') { Sfx.play('nobStep'); Fx.kind('nobLift', { x: u.x, y: u.y - 20, t0: e.t, life: 0.3, h: 14, seed: e.blow.i }); }
      if (k === 'stomp' && hit) { for (const q of [1, -1]) for (let j = 0; j < 2; j++) Fx.dust({ x: u.x + q * 10 * j, y: u.y, dir: q, n: 8, t0: e.t + 0.04 * j }); Fx.kind('nobCrack', { x: u.x, y: u.y + 1, r: 48, n: 5, seed: 9, t0: e.t, life: 1.6 }); Sfx.play('nobFlat'); this.shake = { t0: e.t, amp: 7, down: true, len: 0.3 }; }
      if (k === 'quake' && !a.nobQk && !a.nobBrk) { a.nobQk = true; const x = v.x + d * 18; Fx.kind('nobCrack', { x, y: v.y + 1, r: 150, n: 7, seed: 3, t0: e.t, life: 2.6 }); for (let j = 0; j < 7; j++) for (const q of [1, -1]) Fx.dust({ x: x + q * (12 + 24 * j), y: v.y + 6 * Math.sin(j * 2), dir: q, n: 6, t0: e.t + 0.035 * j }); for (const q of [-70, -30, 34, 74]) Fx.kind('nobShards', { x: x + q, y: v.y - 2, floorY: v.y + 4, d: q > 0 ? 1 : -1, n: 4, seed: q + 90, t0: e.t + Math.abs(q) / 900, life: 1 }); this.shake = { t0: e.t, amp: 13, down: true, len: 0.5 }; Sfx.play('nobQuake'); }
      if (a.id === 'nobLeg1' && k !== 'quake') { const T = e.t + (a.nobBrk ? 0.24 : 0.46); for (const q of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: q, n: hit ? 7 : 3, t0: T }); if (hit) Sfx.play('nobFlat', 0.46); }
    }
    if (e.type === 'nobStop') { if (this.F.mods.ironWill) this.num(a.actor, null, 0, 'STOPPED', 'haste', e.t + 0.1, { by: u }); if (a.nobBrk && a.nobBrk.key === 'act') for (const q of [0, 0.08, 0.16]) Fx.dust({ x: v.x - d * 6, y: v.y, dir: d, n: 4, t0: e.t + q }); Sfx.play('nobSkid', 0.05); }
    return r;
  };
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t); if (this.nobThud && t >= this.nobThud.t) { this.shake = { t0: t, amp: 3, down: true, len: 0.2 }; this.nobThud = null; } return r; };
}
Object.assign(FX_KINDS, {
  // his stone: where nobStoneAt says, with the wind torn behind it when he has really kicked it
  nobStone(q, e, u, dt) {
    const a = e.a, t = View.dispTime ? View.dispTime(a, View.F.t) - a.t0 : dt; if (View.F.act !== a) { e.life = 0; return; } const p = nobStoneAt(a, t); if (!p) return; const n = Math.floor(t * (p.fast ? 24 : 9)) & 3, sz = a.blows.some(b => b.nobT != null && b.i >= 1);
    if (p.up > 4) { q.fillStyle = 'rgba(8,4,16,0.35)'; q.fillRect(Math.round(p.x) - 3, Math.round(p.y), 6, 1); }
    if (p.fast) for (let i = 2; i < 18; i++) { const z = nobStoneAt(a, Math.max(p.p.t, t - i * 0.006)), j = i % 3 - 1; if (hash2(i, n, 3) < i / 22) continue; q.fillStyle = i < 7 ? '#f4f2f6' : i < 12 ? '#a8a4b8' : '#5e5a72'; q.fillRect(Math.round(z.x), Math.round(z.y - z.up + j * 2), 3, 1); }
    nobRock(q, p.x, p.y - p.up, p.on ? n : 0, sz);
    const W = nobStoneWay(a); for (let i = 1; i < W.length; i++) if (!W[i].b && !W[i].said && t >= W[i].t && t < W[i].t + 0.1) { W[i].said = true; Sfx.play(W[i].go === 'fly' ? 'nobKick' : 'nobTok'); }
  },
  // it comes to pieces
  nobShards(q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.seed, k), vx = e.d * 40 + (h(1) - 0.5) * 190, vy = -60 - 110 * h(2), fl = e.floorY + 9 * h(3) - 3, y0 = e.y + vy * dt + 260 * dt * dt; if (y0 >= fl && vy + 520 * dt > 0) continue; nobRock(q, e.x + vx * dt, y0, Math.floor(dt * 14 + i) & 3, i % 3 ? 1 : 0); } },
  // the road, split: out from under the boot in jagged lines, nearly black, a pale lip on the far side
  nobCrack(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.14, 0, 1)), al = clamp((1 - u) / 0.3, 0, 1), px = []; if (!e.arms) { e.arms = []; const go = (x, y, an, L, w, dep, k) => { const P = [[x, y, 0]]; let s = 0, i = 0; while (s < L) { const z = 7 + 8 * hash2(i, k, 6), b = an + (hash2(i, k, 7) - 0.5) * 1.5; x += Math.cos(b) * z; y += Math.sin(b) * z * 0.3; s += z; i++; P.push([x, y, s]); if (dep && i % 3 === 2) go(x, y, an + (hash2(i, k, 8) < 0.5 ? -0.8 : 0.8), (L - s) * 0.5, w * 0.5, dep - 1, k * 7 + i); } e.arms.push({ P, w, L, s0: dep ? 0 : 0.4 }); }; for (let i = 0; i < e.n; i++) go(0, 0, (i + 0.7 * hash2(i, e.seed, 1)) / e.n * TAU, e.r * (0.5 + 0.5 * hash2(i, e.seed, 2)), clamp(e.r / 26, 2, 6), 1, e.seed * 13 + i); }
    for (const A of e.arms) for (let i = 1; i < A.P.length; i++) { const [x0, y0, s0] = A.P[i - 1], [x1, y1, s1] = A.P[i], n = Math.ceil(Math.max(Math.abs(x1 - x0), 1)); for (let k = 0; k < n; k++) { const s = lerp(s0, s1, k / n); if (s / A.L > clamp((g - A.s0 * 0.5) * 1.5, 0, 1)) break; px.push([Math.round(e.x + lerp(x0, x1, k / n)), Math.round(e.y + lerp(y0, y1, k / n)), Math.max(1, Math.round(A.w * 0.6 * (1 - s / A.L)))]); } }
    q.save(); q.globalAlpha = al; q.fillStyle = '#7d68a2'; for (const [x, y, w] of px) q.fillRect(x, y + w, 2, 1); q.fillStyle = '#0e0918'; for (const [x, y, w] of px) q.fillRect(x, y, 2, w); q.restore();
  },
  // (One Leg) he holds it up there so long that a bird sits down on his boot
  nobBird(q, e, u, dt) {
    const a = e.a, S = a.leg; if (View.F.act !== a || !S) { e.life = 0; return; } const T = View.F.t, v = e.v, d = View.dirOf(a.actor), IN = S.up + 0.9, SIT = S.up + 1.75, GO = S.L - 0.42, P = { x: v.x + d * 10, y: v.y + (v.lift || 0) - 43 }; if (T < IN || T > GO + 1.3) return; let x, y, fl, f = d;
    if (T < SIT) { const k = (T - IN) / (SIT - IN), m = easeOut(k); x = lerp(P.x - d * 120, P.x, m); y = lerp(P.y - 92, P.y, m) - 8 * Math.sin(k * Math.PI); fl = Math.floor(T * 14) % 2 + 1; }
    else if (T < GO) { x = P.x; y = P.y; fl = 0; const z = T - SIT; if (z > 0.35 && z < 0.5 || z > 0.9 && z < 1.05) f = -d; if (z > 1.2 && Math.floor(z * 6) % 3 === 0) y += 1; if (!e.s1) { e.s1 = true; Sfx.play('nobCheep'); } }
    else { const k = (T - GO) / 1.3; x = lerp(P.x, P.x - d * 150, k); y = P.y - 130 * k + 12 * Math.sin(k * 9); fl = Math.floor(T * 18) % 2 + 1; f = -d; if (!e.s2) { e.s2 = true; Sfx.play('nobFlap'); } }
    const A = fl === 0 ? ['..oo....', '.owko...', 'yokkkoo.', '.owwkkko', '..oooo..', '...y.y..'] : fl === 1 ? ['...ok...', '.oookk..', 'yokkkoo.', '.owwkkko', '..oooo..'] : ['.oo.....', 'yokkooo.', '.owkkkko', '..ookko.', '....ok..'], C = { o: '#14101c', k: '#4a4460', w: '#f0ecf4', y: '#e8a848' };
    const w = 8, X = Math.round(x) - 4, Y = Math.round(y) - A.length + 1; A.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = r[f < 0 ? i : w - 1 - i]; if (C[c]) { q.fillStyle = C[c]; q.fillRect(X + i, Y + j, 1, 1); } } });
  },
  // the look: one line of light along his eyes, opening from the middle and shut again
  nobGlint(q, e, u, dt) { if (!e.a.blows.includes(e.b) || e.a.done && e.a.bi <= e.b.i) return; const v = e.v, f = v.flip ? -1 : 1, st = v.art.face || { x: 1, y: -40 }, w = Math.round(9 * Math.sin(Math.min(1, u * 1.1) * Math.PI)), x = Math.round(v.x + f * (st.x + 4)), y = Math.round(v.y + (v.lift || 0) + st.y + 4); if (!dt) Sfx.play('nobLook'); if (w < 1) return; q.fillStyle = '#ffffff'; q.fillRect(x - w, y, w * 2 + 1, 1); q.fillStyle = '#c8c4d8'; q.fillRect(x - (w >> 1), y - 1, w + 1, 1); q.fillRect(x - (w >> 1), y + 1, w + 1, 1); },
  // wind torn up after somebody sent flying: a few broken streaks, the tallest in the middle
  nobLift(q, e, u, dt) { const C = ['#f4f2f6', '#a8a4b8', '#5e5a72']; for (let i = 0; i < 7; i++) { const s = dt - 0.02 * i; if (s < 0) continue; const X = Math.round(e.x + (i - 3) * 5 + 2 * hash2(i, e.seed, 1)), L = e.h * (1 - Math.abs(i - 3) * 0.2), a = L * easeOut(clamp(s / 0.22, 0, 1)), b = L * smooth(clamp((s - 0.1) / 0.34, 0, 1)); for (let y = b; y < a; y++) { if (hash2(Math.floor(y / 6), i, e.seed) < 0.3 + 0.5 * u) continue; q.fillStyle = C[Math.min(2, Math.floor(u * 2 + Math.abs(i - 3) * 0.5))]; q.fillRect(X, Math.round(e.y - y), i === 3 && u < 0.5 ? 2 : 1, 1); } } },
  // how many have landed on you so far, as a fighting game would keep it
  nobCount(q, e, u, dt) { const N = numArt(e.n, 'nobody', 2, { flash: dt < 0.05 }), H = numArt('HITS', 'nobody', 1), j = dt < 0.1 ? Math.round(4 * (1 - dt / 0.1)) : 0, al = clamp((1 - u) / 0.2, 0, 1); q.save(); q.globalAlpha = al; q.drawImage(N.c, Math.round(e.x - N.c.width), Math.round(e.y - j)); q.drawImage(H.c, Math.round(e.x + 1), Math.round(e.y + N.c.height - H.c.height - 3)); q.restore(); },
});
FX_FLOOR.add('nobCrack');
Object.assign(SOUNDS, {
  nobLook(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 1180, f1: 1170, gain: 0.05, attack: 0.004 }); S.tone(t, 0.2, { type: 'sine', f0: 2360, f1: 2340, gain: 0.02, attack: 0.004 }); },
  nobLift(S, t) { S.swish(t, { dur: 0.45, f0: 300, fp: 1500, f1: 900, q: 0.9, gain: 0.16, peak: 0.25, pan: 0.2 }); },
  nobTok(S, t) { S.burst(t, { dur: 0.03, f: 1700, q: 2.4, gain: 0.14 }); S.thump(t, { f0: 210, f1: 120, dur: 0.06, gain: 0.14 }); },
  nobKick(S, t) { S.thump(t, { f0: 170, f1: 70, dur: 0.12, gain: 0.3 }); S.burst(t, { dur: 0.04, f: 2100, q: 1.6, gain: 0.2 }); S.swish(t, { dur: 0.2, f0: 700, fp: 2600, f1: 1400, q: 1.2, gain: 0.14, peak: 0.3, pan: -0.2 }); },
  nobRock(S, t) { S.burst(t, { dur: 0.05, f: 1300, q: 1.4, gain: 0.3 }); S.burst(t + 0.01, { dur: 0.08, f: 500, f1: 200, type: 'lowpass', gain: 0.2 }); },
  nobCrumble(S, t) { for (let i = 0; i < 7; i++) S.burst(t + 0.02 + i * 0.045, { dur: 0.035, f: 900 + 260 * ((i * 7) % 5), q: 1.8, gain: 0.16 * (1 - i / 9) }); },
  nobQuake(S, t) { S.thump(t, { f0: 92, f1: 26, dur: 0.8, gain: 0.6 }); S.burst(t, { dur: 0.5, f: 420, f1: 80, type: 'lowpass', gain: 0.4 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + i * 0.07, { dur: 0.05, f: 700 + 190 * ((i * 5) % 4), q: 1.6, gain: 0.14 }); },
  nobCheep(S, t) { for (const d of [0, 0.11, 0.2]) S.tone(t + d, 0.06, { type: 'sine', f0: 3100 + 500 * d, f1: 3900, gain: 0.04, attack: 0.004 }); },
  nobFlap(S, t) { for (let i = 0; i < 6; i++) S.swish(t + i * 0.06, { dur: 0.05, f0: 500, fp: 1300, f1: 500, q: 1, gain: 0.08, peak: 0.5, pan: 0.3 }); },
  nobSkid(S, t) { S.burst(t, { dur: 0.32, f: 900, f1: 320, type: 'lowpass', gain: 0.16 }); },
});