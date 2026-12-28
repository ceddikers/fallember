'use strict';
// THE FLATFOOT (area 4 act 1, plan 75), drawn. Its moves: flatfoot-moves.js.
//
// ---------------------------------------------------------------- FIRST: DRAWING PARTS SHARED BY THE EIGHT ENEMIES OF THE DRY SEA FLOOR (sfk)
// where a planned body is, s seconds in (P: flatfoot-moves.js)
function sfkPt(P, s) {
  let i = P.findIndex(q => s < q[0]); const at = q => ({ x: q[1], gy: q[2] || 0, z: q[4] || 0, walk: false }); if (i === 0) return at(P[0]); if (i < 0) return at(P[P.length - 1]);
  const A = P[i - 1], B = P[i], k = clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[3], m = e === 'in' ? Math.pow(k, 2.1) : e === 'out' ? 1 - Math.pow(1 - k, 2.4) : e === 'snap' ? 1 - Math.pow(1 - k, 5) : e === 'lin' ? k : e === 'walk' ? lerp(k, smooth(k), 0.4) : e === 'step' ? lerp(k, smooth(k), 0.62) : smooth(k);
  return { x: lerp(A[1], B[1], m), gy: lerp(A[2] || 0, B[2] || 0, m) + (B[6] || 0) * Math.sin(Math.PI * m), z: lerp(A[4] || 0, B[4] || 0, m) + (B[5] || 0) * 4 * k * (1 - k), walk: e === 'walk' || e === 'step' };
}
// somebody went down partway: how far off the plan it has to be to reach the one it's for now
function sfkShift(a, s) {
  const L = a.blows, d = b => (b.sfkFor && b.tgt && b.tgt !== b.sfkFor ? { x: b.tgt.x - b.sfkFor.x, y: b.tgt.y - b.sfkFor.y } : { x: 0, y: 0 }); if (!L.some(b => b.sfkFor && b.tgt && b.tgt !== b.sfkFor)) return { x: 0, y: 0 };
  let was = { x: 0, y: 0 }, t0 = L[0].L - a.t0 - 0.9; for (const b of L) { const T = b.L - a.t0, n = d(b); if (s < T - 0.06) { const k = smooth(clamp((s - t0) / Math.max(0.05, T - 0.06 - t0), 0, 1)); return { x: lerp(was.x, n.x, k), y: lerp(was.y, n.y, k) }; } was = n; t0 = T + 0.1; } return was;
}
function sfkWhere(v, a, s, w) {
  const H = v.u, S = a.sf, z = w >= 0 ? a.lastL - a.t0 + (S.past === true ? w : 0) : a.done && (a.move.tail || []).length ? Math.min(s, a.lastL - a.t0) : s, E = sfkPt(S.P, z), M = sfkShift(a, z); E.x += M.x; E.gy += M.y; if (S.with && w < 0) { const g = View.of((a.blows[Math.min(a.bi, a.blows.length - 1)] || {}).tgt || a.target); if (g) { const d = g.x - g.u.x, k = smooth(clamp((s - 0.5) / 0.5, 0, 1)); S.wx = S.wx == null ? d : S.wx + clamp(d - S.wx, -6, 6); E.x += S.wx * k; } } let f = 1; for (const q of S.fl) if (z >= q[0]) f = q[1]; E.fl = f; if (w < 0) return E;
  if (Array.isArray(S.past)) { const k = 1 - Math.pow(1 - clamp(w / S.past[2], 0, 1), 2); E.x += S.past[0] * k; E.gy += S.past[1] * k; E.z *= 1 - k; }          // (it doesn't stop at the last one it hits: how much further it goes, across and down, and how long that takes)
  const h = S.home || { at: 0.6, dur: 0.5 }, k = clamp((w - h.at) / h.dur, 0, 1), n = h.steps, m = n ? (Math.floor(k * n) + lerp((k * n) % 1, smooth((k * n) % 1), 0.62)) / n : h.ease === 'lin' ? k : smooth(k), far = Math.abs(E.x - H.x); if (w > h.at) f = k >= 1 ? 1 : h.back || h.fly ? 1 : far > 24 ? (H.x > E.x ? 0 : 1) : 1;
  return { x: lerp(E.x, H.x, m), gy: E.gy * (1 - m), z: (E.z || 0) * (1 - m) + (h.hop || 0) * 4 * k * (1 - k), walk: !!n && k > 0 && k < 1, fl: f, home: k };
}
// a monster whose attacks are planned: everything edgArt does, and it goes where its plan says. p.wk: how far through a stride, p.wg: how much it's walking
function sfkArt(k, POSES, draw, o = {}) {
  for (const n in POSES) for (const c of ['wk', 'wg', 'hid', 'roll', 'piv']) if (POSES[n][c] == null) POSES[n][c] = c === 'piv' ? (o.piv || 30) : 0;
  const A = edgArt(k, POSES, draw, Object.assign({}, o, { state(v, p, t, a, W) {
    const D = v.sfD || (v.sfD = { x: v.x, y: v.y, d: 0, g: 0, t }), dx = v.x - D.x, st = Math.hypot(dx, (v.y - D.y) * 1.4), dt = clamp(t - D.t, 0, 0.1); D.x = v.x; D.y = v.y; D.t = t; if (st < 60) D.d += (p.fl > 0.5 ? -dx : dx) > -0.01 ? st : -st; D.sp = dt > 0 ? st / dt : D.sp || 0; const go = (v.sfW || (a ? false : D.sp > 12 && (v.lift || 0) > -3)) ? 1 : 0; D.g = clamp(D.g + (go ? dt : -dt) / 0.12, 0, 1);
    p.wk = D.d / (o.stride || 40); p.wg = D.g; if (o.state) o.state(v, p, t, a, W); if (p.hid > 0.5) v.alpha = 0;
  } }));
  A.liftOf = function (p, v, t, a) { v.sfW = false; if (!a || a.actor !== v.u || !a.sf) return null; const C = jgClock(v, a, t), W = sfkWhere(v, a, C.s, C.w); p.dz = (p.dz || 0) - W.gy; p.fl = W.fl; v.sfW = W.walk; v.sfZ = W.z; return { x: W.x - v.u.x, y: -(W.z || 0) }; };
  return A;
}
// something that stays on the stage all fight long, once for each fight. y: the floor line it's drawn on
const sfkProp = (v, key, y, draw) => { const F = View.F, n = 'sfP_' + key; if (v[n] === F) return; v[n] = F; (View.props = View.props || []).push({ F, of: v, t0: -1e9, t1: 1e9, y, draw: (q, t) => { if (v.alpha > 0 || key[0] === '!') draw(q, t); } }); };
// what stands on still water, upside down in it: broken lines, less and less of it. lift: how far off the water it is
function sfkMirror(q, st, x, y, flip, lift, t, o = {}) {
  if (!st || !st.c || !st.w) return; const n = Math.min(st.h, o.len || 90), from = Math.round(-st.oy) - 1, a0 = q.globalAlpha; q.save(); q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.imageSmoothingEnabled = false;
  for (let j = 0; j < n; j++) { const sy = from - j, yy = 1 + j * (o.sq || 0.62) + lift * (o.sq || 0.62); if (sy < 0 || sy >= st.h) continue; if (o.sq !== 1 && Math.floor(yy) === Math.floor(1 + (j - 1) * (o.sq || 0.62) + lift * (o.sq || 0.62))) continue; if (o.clip && yy > o.clip) break; if (hash2(j, Math.floor(t * 6), 7) > (o.whole || 0.9)) continue; q.globalAlpha = a0 * (o.a || 0.3) * (1 - (o.fade ?? 0.75) * j / n); q.drawImage(st.c, 0, sy, st.w, 1, Math.round(st.ox + Math.sin(t * 2.6 + j * 0.45) * (0.3 + j / n * (o.wave || 1.6))), Math.round(yy), st.w, 1); }
  q.restore(); q.globalAlpha = a0;
}
// ---- feathers. One: a quill from p along ang, L long, w half as wide, its end cut square-ish or pointed (pt)
function sfkFeather(p, ang, L, w, R, bend = 0, pt = 0.5) {
  const u = castAt(p, ang), e = castAt(u(L * 0.55), ang + bend); prPart(); prNoRim(); prPoly([u(0, -w * 0.4), u(L * 0.3, -w), e(L * 0.25, -w), e(L * 0.45, -w * pt * 0.6), e(L * 0.42, w * pt), e(L * 0.2, w), u(L * 0.3, w), u(0, w * 0.4)], R, 0.7); prLine(u(1), e(L * 0.4), R.d, true);
}
// a bird's wing: arm, forearm, hand (a1 a2 a3 the way each points, l1 l2 l3 how long), quills fanned from the way the last one on the hand points (pri) to the
// way the first one by the body does (sec). R: { pri, sec, cov, arm } ramps. fp fs: how long the quills are. The outer ones go under the inner ones
function sfkWing(S, o, R) {
  const E = castAt(S, o.a1)(o.l1), W = castAt(E, o.a2)(o.l2), H = castAt(W, o.a3)(o.l3), n1 = o.n1 || 8, n2 = o.n2 || 8, d = ((o.pri - o.sec) % 360 + 540) % 360 - 180, dir = k => o.sec + d * k, mid = o.mid ?? 0.5;
  for (let i = n1 - 1; i >= 0; i--) { const k = i / (n1 - 1), at = clbMix(W, H, 0.1 + 0.9 * k); sfkFeather(at, dir(mid + (1 - mid) * k), o.fp * (0.72 + 0.36 * Math.sin(Math.PI * (0.25 + 0.5 * k))), o.wp || 2.6, R.pri, (o.curl || 0) * (0.4 + k), 0.35); }
  for (let i = n2 - 1; i >= 0; i--) { const k = i / (n2 - 1), at = clbMix(clbMix(S, E, 0.5), clbMix(E, W, 1), k); const q = k < 0.3 ? clbMix(S, E, 0.4 + k * 2) : clbMix(E, W, (k - 0.3) / 0.7); void at; sfkFeather(q, dir(mid * k), o.fs * (0.86 + 0.14 * k), o.wp || 2.6, R.sec, (o.curl || 0) * 0.3, 0.8); }
  for (let i = n1 + n2 - 4; i >= 0; i--) { const k = i / (n1 + n2 - 4), q = k < 0.25 ? clbMix(S, E, k * 4) : k < 0.65 ? clbMix(E, W, (k - 0.25) / 0.4) : clbMix(W, H, (k - 0.65) / 0.35); sfkFeather(q, dir(k), (o.fs * 0.52) * (1 - 0.25 * k), (o.wp || 2.6) * 1.05, R.cov, 0, 0.9); }
  prPart(); prChain([S, E, W, H], [o.ra || 3.4, (o.ra || 3.4) * 0.9, (o.ra || 3.4) * 0.75, 1.2], R.arm); wndStrokes(R.arm, dir(0.5) * D2R, { len: 5, wid: 1, seed: 4 }); return { E, W, H };
}
// ================================================================ THE FLATFOOT ITSELF (ff)
// One wet lump with two eyes on top of it and a sail it can't leave alone. Its hands do the walking. Under the paint: olive skin with turquoise freckles, a pale belly
// like the inside of a shell, and a fin the colour of a gas flame.
const FLT_SK = ['#0e1412', '#1c281e', '#303e28', '#4c5a34', '#707c44', '#98a05c', '#c8cc8c', '#f0f4cc'].map(PK), FLT_BE = ['#3c3430', '#6c5c50', '#a08c74', '#ccbc9c', '#ecdfc0', '#fffbe8'].map(PK);
const FLT_R = { skin: WNDR(['#18241a', '#48562e', '#7c8648', '#c8cc88']), skinF: WNDR(['#101812', '#2c3824', '#505c34', '#8c9458']), fin: WNDR(['#0c1840', '#1c48a8', '#2c98e4', '#a8f4ff']), finE: WNDR(['#3c1808', '#a8481c', '#f08c30', '#ffd888']), web: WNDR(['#3c2410', '#8c5a24', '#d49c44', '#ffe49c']), webF: WNDR(['#241808', '#54381c', '#84602c', '#b48c50']), ray: WNDR(['#0a1028', '#142858', '#2c5490', '#6cacd4']), eye: WNDR(['#5c3c10', '#c8922c', '#f8dc70', '#fffce0']) };
const FLT_C = { b: PK('#0a0a10'), w: PK('#ffffff'), t: PK('#58e0d0'), T: PK('#b4fff0') };
// bx h: where the middle of it is, across and off the floor. ln: which way its back slopes (- nose up); hd: its head on top of that; tl tc: its tail and the curl of it; fn: the sail 0 down 1 up
// ax ay ha, cx cy hc: the near hand and the far one, and which way the fingers go; ey: how far its eyes stick up; lid: 1 the near one shut, 2 the far one, 3 both; pf: a mouthful; kx: turned end
// on (1 along us, 0 at us, -1 the other way); fs: 1 right way up, -1 on its back; sq: how flat it's gone; dp: how deep in the puddle
const FLT_B = Object.assign({}, EDG_STAND, { bx: 0, h: 15, ln: -4, hd: 0, tl: 8, tc: -16, fn: 0.15, ax: 17, ay: 0, ha: 10, cx: 25, cy: 0, hc: 4, ey: 1, lid: 0, pf: 0, kx: 1, fs: 1, sq: 1, dp: 0, shk: 0, lk: 0, gr: 0, lean: 0, tip: 0, drop: 0 });
const FLT_POSES = {};
{
  const P = FLT_POSES, W = (n, o, m) => { P[n] = Object.assign({}, FLT_B, m && P[m], o); };
  W('idle', { bx: -4, h: 16, ln: -7, dp: 22, fn: 0.1, ax: 29, ay: -1, ha: 4, cx: 36, cy: -3, hc: 2 }); W('guard', { bx: -5, h: 16, ln: -10, dp: 26, fn: 0, ax: 20, ay: 8, cx: 30, cy: 8, ey: 1.15, gr: 1 }); W('hurt', { bx: -9, h: 17, ln: -16, dp: 22, lid: 3, ey: 0.6, fn: 0.5, ax: 10, ay: -10, cx: 22, cy: -12 }); W('daze', { h: 11, ln: 7, hd: 8, lid: 1, ey: 0.7, fn: 0, tl: 20, ax: 22, ha: 20, cx: 28 });
  // out of it
  W('ouA', { dp: 25, bx: -8, ln: -4, ey: 0.6, lid: 3, ax: 29, ay: -1, cx: 35, cy: -3 }); W('ouB', { h: 25, ln: -34, dp: 0, bx: -2, fn: 0.5, tl: 30, tc: 10, ax: 25, ay: -34, ha: -30, cx: 32, cy: -36, hc: -34 }); W('ouC', { h: 13, ln: 3, bx: 2, fn: 0.3, tl: -10, sq: 0.9 }); W('sitA', { h: 14, ln: -12, fn: 0.5, tl: -10 , tc: -14});
  W('dvA', { h: 24, ln: 24, bx: 0, fn: 0.3, tl: -30, tc: 10, ax: 28, ay: -14, ha: 40, cx: 32, cy: -18, hc: 40 }); W('dvB', { h: 10, ln: 32, dp: 27, tl: -30, tc: -10, ax: 24, ay: 4, cx: 30, cy: 4, lid: 3 }); W('bnA', { h: 22, ln: -22, bx: -2, fn: 0.4, tl: 26, ax: 24, ay: -20, ha: -20, cx: 30, cy: -24, hc: -20 });
  // a leap, and what it's like underneath one
  W('crA', { h: 11, ln: 6, bx: -4, fn: 0.35, tl: -16, tc: -30, ax: 20, cx: 28, hd: -8, gr: 1 }); W('crW', { h: 10, ln: 8, bx: -9, fn: 0.7, tl: -30, tc: -40 }, 'crA'); W('crB', { h: 8, ln: 12, bx: -14, sq: 0.84, fn: 0.1, tl: 0, tc: -8, ax: 14, cx: 22 }, 'crA');
  W('lpA', { h: 26, ln: -52, bx: 4, sq: 0.9, fn: 0, tl: 0, tc: 6, ax: 10, ay: -14, ha: 110, cx: 16, cy: -12, hc: 110, ey: 0.8 }); W('lpB', { h: 24, ln: -14, bx: 0, fn: 1, tl: -14, tc: -20, ax: -2, ay: -12, ha: 130, cx: 42, cy: -42, hc: -40, hd: -10, ey: 1.2 }); W('lpD', { h: 22, ln: 10, bx: 0, fn: 1, tl: -30, tc: -30, ax: 0, ay: -10, ha: 140, cx: 45, cy: -34, hc: -24, hd: 6, ey: 1.2, gr: 1 });
  W('flA', { h: 9, ln: 2, sq: 0.62, bx: 2, fn: 0.2, tl: -8, tc: -4, ax: 34, ay: -4, ha: -6, cx: 40, cy: -8, hc: -8, ey: 0.4, lid: 3 }); W('flB', { h: 12, ln: -3, sq: 0.86, bx: 0, fn: 0.5, tl: -18, tc: -14, ax: 26, ay: -8, ha: -14, cx: 34, cy: -10, hc: -10, ey: 1.2 });
  // skipping: flat as it goes and turning like a plate
  W('skA', { h: 14, ln: -10, bx: -4, fn: 0.5, tl: -8, tc: -20, ax: 20, ay: -10, ha: -20, cx: 28, cy: -10, hd: -6, gr: 1 }); W('skB', { h: 10, ln: 4, bx: -14, kx: 0.7, sq: 0.8, fn: 0, tl: 40, tc: 40, ax: 10, ay: -4, cx: 18, cy: -4 }, 'skA'); W('skC', { h: 11, ln: 0, sq: 0.62, fn: 0, tl: 2, tc: 0, ax: 30, ay: -7, ha: 0, cx: 34, cy: -9, hc: 0, ey: 0.5 }); W('skD', { h: 8, sq: 0.5, ey: 0.3, lid: 3 }, 'skC');
  // a cheekful
  W('muA', { h: 17, ln: -22, bx: -2, fn: 0.4, hd: 6, tl: -20, ax: 16, cx: 22 , tc: -6}); W('muB', { h: 19, ln: -30, bx: -6, pf: 0.6, hd: 12, fn: 0.6, lid: 0 , tl: -26, tc: -8}, 'muA'); W('muC', { h: 20, ln: -34, bx: -9, pf: 1.1, hd: 14, fn: 0.9, shk: 1, ey: 1.2, gr: 1 , tl: -30, tc: -10}, 'muB'); W('muD', { h: 14, ln: -4, bx: 6, pf: 0, hd: -4, lid: 3, fn: 1, ey: 0.7, tl: -16, tc: -20, ax: 20, cx: 28 }); W('muE', { h: 15, ln: -10, bx: -2, fn: 0.6, hd: 0, lid: 1 , tl: -10, tc: -16});
  // up on its tail, all fin
  W('fnA', { h: 31, ln: -62, bx: -6, hd: 40, fn: 1.1, tl: 16, tc: -72, ax: 20, ay: -34, ha: -60, cx: 29, cy: -38, hc: -50, gr: 1, ey: 1.1 }); W('fnW', { ln: -56, bx: -2, ax: 24, ay: -26, ha: -40, cx: 25, cy: -46, hc: -76 }, 'fnA');
  W('slA', { ln: -66, bx: -8, ax: 4, ay: -46, ha: -120, cx: 26, cy: -32, hc: -30 }, 'fnA'); W('slB', { ln: -46, bx: 2, h: 29, hd: 26, ax: 38, ay: -26, ha: 24, cx: 16, cy: -30, hc: -70 , tl: 0, tc: -60}, 'fnA'); W('slC', { ln: -60, bx: -4, ax: 26, ay: -24, ha: 30, cx: 10, cy: -50, hc: -120 }, 'fnA'); W('slD', { ln: -44, bx: 3, h: 29, hd: 24, ax: 12, ay: -26, ha: -60, cx: 40, cy: -28, hc: 24 , tl: 0, tc: -60}, 'fnA');
  W('slE', { ln: -76, bx: -10, h: 33, ax: -8, ay: -56, ha: -140, cx: 6, cy: -64, hc: -110, hd: 48, ey: 1.3 , tl: 6}, 'fnA'); W('slF', { ln: -26, bx: 7, h: 22, hd: 10, ax: 40, ay: -15, ha: 34, cx: 42, cy: -21, hc: 30, sq: 0.92, lid: 3 , tl: -14, tc: -30}, 'fnA'); W('slG', { ln: -32, bx: 4, h: 22, ax: 36, ay: -8, ha: 30, cx: 39, cy: -12, hc: 24 , tl: -20, tc: -20}, 'fnA');
  // the wrong way up
  W('tmA', { h: 22, ln: -20, sq: 0.9, fn: 0.3, tl: 30, tc: 40, ax: 22, ay: -30, ha: -50, cx: 28, cy: -30, hc: -50, lid: 3 }); W('bkS', { fs: -1, h: 12, ln: 4, sq: 0.74, fn: 0, tl: -20, tc: -10, ax: 26, ay: -26, ha: -40, cx: 18, cy: -28, hc: -120, lid: 3, ey: 0.5 }); W('bkU', { h: 20, ln: -6, sq: 0.94, tl: -34, tc: -20, ax: 24, ay: -36, cx: 14, cy: -36 }, 'bkS'); W('bk', { h: 16, ln: 3, sq: 0.94, tl: -8, tc: -10, ax: 20, ay: -28, ha: -70, cx: 11, cy: -28, hc: -110, lid: 0, ey: 0.8 }, 'bkS');
  W('fa1', { h: 26, ln: -30, lid: 3, fn: 0.9, tl: 40, tc: 30, ax: 25, ay: -40, ha: -60, cx: 32, cy: -40, hc: -50 }); W('fa2', { fn: 0, lid: 0, ax: 20, ay: -30, cx: 11, cy: -30 }, 'bk'); W('fa3', { fn: 0, lid: 1, ax: 24, ay: -12, ha: 30, cx: 4, cy: -14, hc: 160, tl: 6, tc: 10, h: 15 }, 'bk'); W('fa4', { lid: 3, ax: 26, ay: -3, ha: 14, cx: 2, cy: -4, hc: 170, h: 13, sq: 0.84 }, 'fa3');
  W('arA', { dp: 40, ey: 0.4, ax: 8, ay: 14, cx: 20, cy: 14 }, 'idle'); W('arB', { dp: 26, ey: 0.9, ax: 8, ay: 10, cx: 20, cy: 10, lid: 2 }, 'idle'); W('arC', { dp: 26, ey: 1.1, ax: 8, ay: 10, cx: 20, cy: 10 }, 'idle'); W('arD', { h: 24, ln: -40, dp: 8, hd: 24, fn: 1.15, bx: -6, ax: 18, ay: -14, ha: -30, cx: 28, cy: -18, hc: -30, gr: 1, ey: 1.2 });
}
const fltFrame = p => { const sh = p.shk ? (hash2(p.tm, 7, 3) - 0.5) * 2.4 * p.shk : 0, c = { x: p.bx + sh, y: -p.h + p.dp + p.drop }, U0 = castAt(c, p.ln + p.lean * 0.3), kx = Math.abs(p.kx) < 0.24 ? 0.24 * (p.kx < 0 ? -1 : 1) : p.kx, U = (k, s) => U0(k * kx, s * p.fs * p.sq), N = U(13, 0), H0 = castAt(N, p.ln + p.hd * p.fs + p.lean * 0.3), H = (k, s) => H0(k * kx, s * p.fs * (0.4 + 0.6 * p.sq)); return { c, U, H, kx }; };
const fltTip = p => fltFrame(p).H(25, 1);
function fltDraw(p, st) {
  const R = FLT_R, F = fltFrame(p), { U, H } = F, fs = p.fs, m = (A, B, r, q, z) => [A.x, A.y, B.x, B.y, r, q, z || 0], qa = 0.45 + 0.55 * Math.min(1, Math.abs(p.kx)); prBegin(-80, -96, 80, 34); const flip = p.kx < 0 ? -1 : 1;
  // tail
  const a0 = (p.ln + 180 - p.tl * fs) , T1 = castAt(U(-15, 1), flip < 0 ? 180 - (a0 - 180) - 180 : a0), t1 = T1(13 * qa), T2 = castAt(t1, (flip < 0 ? -a0 + 360 : a0) - p.tc * fs - p.sw * 1.4), t2 = T2(12 * qa);
  const hand = (S, h, an, side, far) => {          // an arm like a wet sleeve, and a fan on the end of it
    const E = clbBend(S, h, 11, 11, side), X = far ? R.skinF : R.skin, W = far ? R.webF : R.web, u = castAt(h, an), n = 5, tips = []; for (let i = 0; i < n; i++) { const v = castAt(h, an + (i / (n - 1) - 0.5) * 118); tips.push(v(9.4 - Math.abs(i - 2) * 0.7)); if (i < n - 1) tips.push(castAt(h, an + ((i + 0.5) / (n - 1) - 0.5) * 118)(7)); } prPart(); prPoly([u(-2, -2.6), ...tips, u(-2, 2.6)], W, 0.7); for (let i = 0; i < n; i++) prLine(h, tips[i * 2], W[far ? 'm' : 'd'], true); for (let i = 0; i < n; i++) clbSpeck(tips[i * 2], W.h, 0, true);
    prPart(); prCap(S, E, 5, 3.9, X); prPart(); prCap(E, h, 3.9, 2.9, X); prLine(clbOff(E, -1, -2), clbOff(h, -0.6, -1.8), X.h, true); if (!far) for (const k of [0.3, 0.62]) clbSpeck(clbMix(S, E, k), FLT_C.t, 0, true); };
  hand(U(14, 5), { x: p.cx * 1, y: p.cy }, p.hc, p.dp > 6 ? -1 : p.fs, true);
  // the tail fin, and the low one along its tail
  { const an = Math.atan2(t2.y - t1.y, t2.x - t1.x) / D2R, u = castAt(t2, an), Q = []; for (let i = 0; i < 7; i++) { const v = castAt(t2, an + (i - 3) * 19); Q.push(v(15 - Math.abs(i - 3) * 1.2)); if (i < 6) Q.push(castAt(t2, an + (i - 2.5) * 19)(12.4)); } prPart(); prPoly([u(-3, -3), ...Q, u(-3, 3)], R.fin, 0.8); for (let i = 0; i < 7; i++) prLine(t2, Q[i * 2], R.ray[i % 2 ? 'm' : 'd'], true); for (let i = 0; i < 6; i++) clbSpeck(Q[i * 2 + 1], R.finE.l, 0, true);
    const back = k => { const b = k < 0.5 ? clbMix(U(-6, -8), T1(4, -4 * fs * flip), k * 2) : clbMix(T1(4, -4 * fs * flip), T2(6, -3 * fs * flip), (k - 0.5) * 2); return b; }, up = castAt({ x: 0, y: 0 }, p.ln + 180 + 54 * fs), B = [], D = []; for (let i = 0; i <= 5; i++) { const b = back(i / 5), h = (5 + 5 * Math.sin(Math.PI * i / 5)) * (0.5 + 0.5 * p.fn), e = up(h); B.push(b); D.push({ x: b.x + e.x, y: b.y + e.y }); } prPart(); prPoly(B.concat(D.reverse()), R.fin, 0.8); D.reverse(); for (let i = 0; i < 6; i++) prLine(B[i], D[i], R.ray.d, true); prPart(); prNoRim(); prChain(D, D.map(() => 0.9), R.finE); }
  // THE FIN: down it's a fold along its back; up it's the size of the rest of it
  { const n = 7, f = p.fn, B = [], D = [], bend = p.sw * 0.6; for (let i = 0; i < n; i++) { const z = i / (n - 1), b = U(lerp(-8, 9, z), -9.5 - 1.6 * Math.sin(Math.PI * z)), a = lerp(lerp(188, 196, z), lerp(236, 292, z), clamp(f, 0, 1.2)), L = lerp(12, [25, 31, 34, 35, 32, 26, 18][i], clamp(f, 0, 1.2)) , e = castAt(b, p.ln + (fs < 0 ? 360 - a : a) + (flip < 0 ? 180 - 2 * a : 0) - bend * (f > 0.4 ? 1 : 0))(L * (0.55 + 0.45 * qa)); B.push(b); D.push(e); }
    const E = []; for (let i = 0; i < n; i++) { E.push(D[i]); if (i < n - 1) { const q = clbMix(D[i], D[i + 1], 0.5), b = clbMix(B[i], B[i + 1], 0.5); E.push(clbMix(q, b, 0.13)); } } prPart(); prPoly(B.concat(E.slice().reverse()), R.fin, 0.9);
    for (let i = 0; i < n - 1; i++) for (const k of [0.34, 0.58, 0.8]) if (f > 0.35) { const q = clbMix(clbMix(B[i], B[i + 1], 0.5), clbMix(D[i], D[i + 1], 0.5), k); clbSpeck(q, R.finE.h, 0, true); clbSpeck(clbOff(q, 1, 0), R.finE.l, 0, true); clbSpeck(clbOff(q, 0, 1), R.finE.m, 0, true); }
    for (let i = 0; i < n; i++) { prLine(B[i], D[i], R.ray.d, true); prLine(clbOff(B[i], 1, 0), clbOff(clbMix(B[i], D[i], 0.8), 1, 0), R.fin.h, true); } prPart(); prNoRim(); prChain(E, E.map((_, i) => (i % 2 ? 0.8 : 1.2)), R.finE); }
  // the lump. (belly first, then everything over it; on its back, the other way about)
  const pf = p.pf, belly = d => wndSculpt([{ m: [m(U(-13, 4 + d), U(2, 8 + d), 6, 9.4), m(U(2, 8 + d), U(15, 7 + d), 9.4, 9.4), m(H(6, 7 + d), H(17, 6 + d), 9, 8 + 3 * pf), m(H(12, 8 + d + 3 * pf), H(17, 8 + d + 2 * pf), 8 + 7 * pf, 7 + 6 * pf)], k: 0.5, fur: 0, len: 0 }], FLT_BE, { step: 60, mark: (x, y) => ((Math.floor((x * 0.35 + y) / 3) & 3) === 0 ? -0.1 : 0) }); if (fs > 0) belly(0);
  const mk = (x, y, id, up) => { const c = F.c, a = Math.floor((x - c.x) / 4), b = Math.floor((y - c.y) / 3), n = hash2(a, b, 3); return (n > 0.72 ? -0.17 : n < 0.1 ? 0.12 : 0) + (up > 0.75 ? 0.12 : 0) + (hash2(x, y, 9) > 0.96 ? 0.2 : 0); };
  wndSculpt([{ m: [m(T2(1), t2, 3.6, 2.2), m(T1(2), t1, 6.2, 3.8), m(U(-15, 0), U(-2, -1), 8.4, 11, 0), m(U(-2, -1), U(12, -1), 11, 11.4, 1), m(H(0, -1), H(12, -2), 11.6, 11.6, 2), m(H(12, -2), H(20, 0), 11.4, 8.6, 3), m(H(9, -8), H(14, -9), 5, 5, 3)], k: 0.42, fur: 0, len: 0 }], FLT_SK, { step: 60, mark: mk }); if (fs < 0) belly(3);
  // freckles: they glow a bit, like everything down here
  for (const [k, s, h] of [[-17, -3], [-11, -6], [-9, 1], [-3, -7], [-1, 0], [4, -4], [6, 3], [10, -7], [-20, 0]].map(q => [...q, 0]).concat([[7, 1, 1], [12, 3, 1], [17, -2, 1], [21, -3, 1], [15, 6, 1], [22, 2, 1], [9, 6, 1]])) { const q = (h ? H : U)(k, s); clbSpeck(q, FLT_C.t, 0, true); if ((k + s) % 2 === 0) { clbSpeck(clbOff(q, 1, 0), FLT_C.t, 0, true); clbSpeck(clbOff(q, 0, -1), FLT_C.T, 0, true); } }
  { const q = H(27, -3), g = H(25.6, -5); clbSpeck(q, FLT_C.b, 0, true); clbSpeck(clbOff(q, 0, 1), FLT_C.b, 0, true); void g; }          // (a nostril)
  if (pf > 0.05) { const c = H(17, 7 + 3 * pf); prLine(clbOff(c, -4, -5 * pf), clbOff(c, 0, -7 * pf), FLT_BE[5], true); }
  // the near hand goes over all of it
  // eyes, on top of everything, each on its own bump
  const eye = (k, s, r, shut, far) => { const b = H(k, s + 5), c0 = H(k, s - 6 * (p.ey - 1)), c = c0; prPart(); prCap(b, clbMix(b, c, 0.6), r - 0.4, r - 0.2, far ? R.skinF : R.skin); prPart(); prEll(c, r, r, shut ? (far ? R.skinF : R.skin) : R.eye); if (shut) { prLine(clbOff(c, -r + 1, 1), clbOff(c, r - 1, 1), FLT_C.b, true); prLine(clbOff(c, -r + 2, -2), clbOff(c, r - 3, -2), (far ? R.skinF : R.skin).h, true); return; }
    const d = flip * (1.4 + p.lk) * Math.sign(Math.cos(p.ln * D2R) || 1); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { if (Math.abs(i) === 2 && j) continue; clbSpeck(clbOff(c, d + i, j + 0.4), FLT_C.b, 0, true); } clbSpeck(clbOff(c, d - 1, -1), FLT_C.w, 0, true); prLine(clbOff(c, -r + 1, -r + (p.gr > 0.5 ? 2.4 : 1.2)), clbOff(c, r - 1, -r + (p.gr > 0.5 ? 3.4 : 1.2)), (far ? R.skinF : R.skin).d, true); if (p.gr > 0.5) prLine(clbOff(c, -r + 1, -r + 1.4), clbOff(c, r - 1, -r + 2.2), (far ? R.skinF : R.skin).l, true); };
  const lid = Math.round(p.lid); eye(19.5, -12.4, 4.2, lid === 2 || lid === 3, true); eye(9.5, -13.4, 5, lid === 1 || lid === 3, false);
  hand(U(11, 7), { x: p.ax, y: p.ay }, p.ha, p.dp > 6 ? -1 : p.fs, false); a4Lit('shore');
}
FLT_POSES.hurtO = Object.assign({}, FLT_POSES.fnA, { ln: -82, lid: 3, bx: -12, ax: 20, ay: -44, cx: 28, cy: -44 });
sfkArt('flatfoot', FLT_POSES, fltDraw, { rim: '#dcfff0', piv: 16, hitY: 18, stride: 26, smooth: { hold: { ln: 0.5 } }, wants: v => v.u.fltBk || v.u.fltOut, wantPose: v => (v.u.fltBk ? 'bk' : 'sitA'),
  live(p, q, k, v, t, M) {
    // one eye and then the other, never both. It leans on the edge of its puddle like somebody at a bar
    const c = q % 5.3; if (c > 2 && c < 2.16) p.lid = 1; else if (c > 2.4 && c < 2.56) p.lid = 2; p.lk = Math.round(1.4 * Math.sin(q * 0.5) * Math.sin(q * 0.23)); p.dp += 1.2 * Math.sin(q * 1.5) * k; p.ln += 1.6 * Math.sin(q * 1.1) * k; const f = q % 9; if (f > 6 && f < 7.4) p.fn = lerp(p.fn, 0.8, k * Math.sin((f - 6) / 1.4 * Math.PI)); const d = q % 3.4; if (d < 0.3) p.ay -= 5 * k * Math.sin(d / 0.3 * Math.PI);
    if (v) v.fltM = M ? M.want : 1; if (v && v.u.fltBk && M && M.want > 0) { const w = Math.sin(q * 11), z = Math.sin(q * 7.3); const B = FLT_POSES.bk; v.fltWr = [6 * w, 4 * z]; void B; } else if (v) v.fltWr = null;
  },
  state(v, p, t, a) {
    // (it stays the way it landed: no dip back into the water on the way from the end of a move to lying there)
    if (!a && !v.u.down && (v.u.fltBk || v.u.fltOut) && v.fltM < 0.98) { const B = FLT_POSES[v.u.fltBk ? 'bk' : 'sitA']; for (const n in B) if (typeof B[n] === 'number' && !['fl', 'tm', 'sw', 'wk', 'wg'].includes(n)) p[n] = B[n]; }
    const S = a && a.sf, s = a ? t - a.t0 : 0; if (p.dp > 2) v.clipY = v.y + 1; if (v.fltWr && !a) { const z = Math.floor(t * 0.7) % 3 === 2 ? 0.25 : 1; p.ax += v.fltWr[0] * z; p.cx -= v.fltWr[0] * z; p.ay += v.fltWr[1] * z; p.tl += 9 * Math.sin(t * 9) * z; p.ln += 4 * Math.sin(t * 5.5) * z; }
    if (!a && v.fltZ) { p.drop -= v.fltZ; p.ay -= v.fltZ; p.cy -= v.fltZ; }
    if (S && S.wr && s > S.wr[0] && s < S.wr[1]) { const w = Math.sin(s * 30); p.tl += 13 * w; p.bx += 2 * w; p.ln += 2.4 * w; }
    if (S && S.spin && s > S.spin[0] && s < S.spin[1] && !a.done) p.kx = Math.cos((s - S.spin[0]) * 24);
    if (a && a.done && v.u.fltBk) { const w = t - a.lastL, k = clamp((w - 0.08) / 0.62, 0, 1); if (k > 0 && k < 1) { p.roll = 540 * k * (p.fl > 0.5 ? 1 : -1); p.piv = 18; p.fs = 1; } }
    const F = View.F, Z = F && F.fltSpat; if (Z && Z.b === v.u && t - Z.t0 < 3.4 && !v.u.down) fltAnswer(v, p, t - Z.t0, Z);
  },
  art: { tall: 40, wide: 60, front: 26, mass: 1, face: { x: 20, y: -22 }, hitX: 2, hurt: (h, p) => ({ ln: p.ln - 13, bx: p.bx - 5, ey: 0.6, lid: 3, dp: p.dp > 5 ? p.dp - 5 : p.dp, tl: p.tl + 16 }) } });
// the other one, when they're at it
function fltAnswer(v, p, s, Z) { const K = [[0.3, 'ouA'], [0.62, 'ouB'], [0.86, 'fnW'], [1.02, 'fnA'], [1.2, 'fnW'], [1.28, 'hurtO'], [1.38, 'slA'], [1.52, 'slB'], [1.62, 'slC'], [1.72, 'slD'], [1.84, 'slE'], [1.94, 'slF'], [2.1, 'slG'], [2.6, 'fnA'], [2.9, 'fnW'], [3.4, 'sitA']], i = K.findIndex(q => s < q[0]); if (i < 1) return; const A = FLT_POSES[K[i - 1][1]], B = FLT_POSES[K[i][1]], k = smooth(clamp((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1)); for (const n in B) if (typeof B[n] === 'number' && n !== 'fl' && n !== 'tm' && n !== 'sw') p[n] = lerp(A[n], B[n], k); p.fl = Z.d > 0 ? 1 : 0; if (p.dp > 2) v.clipY = v.y + 1; }
