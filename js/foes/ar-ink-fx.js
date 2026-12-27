'use strict';
// THE INK MASTER, in the Arena: her body's poses and where she goes, and everything that isn't an animal: the holes in the paper, the shadow under it, the sun's red line, her own strokes, what splashes (docs/plan/88-arena-salt-glass-last.md 6.1). Names start with ikp (IKP_).
// Her look is the Ink Master's (js/foes/inkmaster.js): same rig, same brush. Only what she does with them is new.
const IKP_POSES = Object.assign({}, IK_POSES), ikpPose = (n, o, from = 'idle') => { IKP_POSES[n] = Object.assign({}, IK_POSES[from], from === 'idle' ? { lEx: 9, lEy: -21, lHx: 5, lHy: -16 } : {}, o); };
ikpPose('ikpDown', { ff: 15, fb: -9, drop: 6, lean: 9, tip: 8, gf: 20, rEx: 5, rEy: -20, rHx: 13, rHy: -17, wa: 24, two: 1, tk: -9, lf: 1 }); ikpPose('ikpDown2', { ff: 15, fb: -9, drop: 5, lean: 6, tip: 4, gf: 19, rEx: 3, rEy: -19, rHx: 10, rHy: -14, wa: 44, two: 1, tk: -9, lf: 1 });
// at the picture: the brush up at it, and down along it. Her back's half to the party for whatever's on the right
ikpPose('ikpUp', { ff: 4, fb: -6, drop: 0, lean: -3, tip: -16, gf: 16, rEx: 1, rEy: -29, rHx: 8, rHy: -37, wa: -58, lEx: -8, lEy: -20, lHx: -10, lHy: -14 }); ikpPose('ikpAcross', { ff: 8, fb: -6, drop: 2, lean: 4, tip: -4, gf: 20, rEx: 4, rEy: -25, rHx: 13, rHy: -28, wa: -16, lEx: -8, lEy: -21, lHx: -11, lHy: -16 }); ikpPose('ikpLow', { ff: 10, fb: -7, drop: 5, lean: 7, tip: 6, gf: 22, rEx: 5, rEy: -20, rHx: 13, rHy: -17, wa: 18, lEx: -8, lEy: -20, lHx: -12, lHy: -16 });
ikpPose('ikpWide', { ff: 9, fb: -9, drop: 2, lean: -5, tip: -12, gf: 20, rEx: -6, rEy: -29, rHx: -10, rHy: -36, wa: -118, lEx: 10, lEy: -26, lHx: 17, lHy: -31, lf: 1 }); ikpPose('ikpCall', { ff: 9, fb: -9, drop: 3, lean: 5, tip: 2, gf: 21, rEx: 4, rEy: -26, rHx: 13, rHy: -30, wa: -28, lEx: -8, lEy: -22, lHx: -12, lHy: -18 });
// ---------------------------------------------------------------- where she is and what she's doing, all through an attack
// K: poses, X: [when, x, how far down the row from her place, easing]. s and S as in ar-ink-moves.js
function ikpBody(S, u) {
  if (S.K) return S; const K = [[0, 'idle']], X = [[0, u.x, 0]], L = S.last, add = (...k) => K.push(...k), go = (t, x, y, e) => X.push([t, x, y, e]), Q = S.S; const run = (from, to, x, y) => { go(from, X[X.length - 1][1], X[X.length - 1][2]); go(to, x, y, 'lin'); };
  if (S.C.length && S.id !== 'roll') add([0.14, 'ikpWide', 0.14, 'out'], [0.3, 'ikpCall', 0.12, 'in2'], [0.7, 'ikpCall', 0.2], [1, 'measure', 0.3]);
  if (Q) {
    const b = Q.base, T = Q.T, w = Q.who.map(h => View.of(h) || h), at = i => [w[i].x + 48, w[i].y + 1 - u.y]; if (Q.k === 'splash') T.forEach((t, i) => { if (i % 2 === 0) add([t - 0.46, 'bsCoil', 0.16, 'out'], [t - 0.36, 'bsLow', 0.07, 'in'], [t - 0.3, 'bsHit', 0.05, 'lin'], [t - 0.22, 'bsUp', 0.08], [t - 0.1, 'bsTop', 0.12, 'out']); else add([t - 0.37, 'bsTop2', 0.1], [t - 0.3, 'ikpDown', 0.06, 'in2'], [t - 0.2, 'ikpDown2', 0.1]); });
    else { const t0 = T[0], [x, y] = at(0); if (Q.k === 'broad' && Q.full) add([b + 0.16, 'bsTop2', 0.16, 'out'], [t0 - 1.28, 'bsTop', 0.2]); add([t0 - 1.05, 'bsTip', 0.2], [t0 - 0.92, 'bsSet', 0.13, 'out'], [t0 - 0.78, 'bsRun1', 0.14, 'in'], [t0 - 0.5, 'bsRun2', 0.28, 'lin'], [t0 - 0.38, 'bsPlant', 0.12, 'out'], [t0 - 0.18, 'bsCoil', 0.2], [t0 - 0.06, 'bsLow', 0.09, 'in'], [t0, 'bsHit', 0.06, 'lin'], [t0 + 0.08, 'bsUp', 0.08, 'lin'], [t0 + 0.2, 'bsTop', 0.12, 'out']); run(t0 - 0.9, t0 - 0.4, x, y); if (Q.k === 'dry') { const t1 = T[1]; add([t1 - 0.16, 'bsTop2', 0.2], [t1, 'ikpDown', 0.08, 'in2'], [t1 + 0.14, 'ikpDown2', 0.14]); go(t0 + 0.02, x, y); go(t1 - 0.1, at(1)[0], at(1)[1]); } }
  }
  const back = Q && Q.k !== 'splash', p0 = S.id === 'roll' ? IKP_ULT.flat + 0.35 : S.id === 'first' ? IKP_FIRST.paint : S.id === 'turn' ? IKP_HALF.paint : S.id === 'two' ? S.C[S.C.length - 1].base + (S.C.length > 1 ? 0.25 : 0.5) : L + IKP_AFTER.paint, p1 = S.id === 'roll' ? IKP_ULT.flat + 1.35 : S.id === 'first' ? IKP_FIRST.done : S.id === 'turn' ? IKP_HALF.done : L + IKP_AFTER.done;
  if (back) { add([L + 0.3, 'bsTop2', 0.12], [L + 0.4, 'bsRest', 0.12]); run(L + 0.34, L + IKP_AFTER.back, u.x, 0); } S.K = K; S.X = X; S.p0 = p0; S.p1 = p1; return S;
}
const ikpFace = X => { const k = X && (X.r || X.w); return k === 'tiger' || k === 'snake' ? 0 : 1; };          // (which way she turns to paint it: 0 away from the party)
// BLACK PAPER: she runs to the edge of the page, gets hold of it, and hauls it over herself and everybody else
ikpPose('ikpGrab', { ff: 13, fb: -8, drop: 9, lean: 15, tip: 10, gf: 6, rEx: -4, rEy: -22, rHx: -6, rHy: -28, wa: -132, lEx: 9, lEy: -15, lHx: 17, lHy: -9, fl: 0 }); ikpPose('ikpHaul', { ff: 14, fb: -12, drop: 4, lean: 15, tip: 2, gf: 17, rEx: 7, rEy: -21, rHx: 14, rHy: -26, wa: -76, two: 1, tk: -9, lf: 1 }); ikpPose('ikpHurl', { ff: 15, fb: -11, drop: 5, lean: 13, tip: 2, gf: 19, rEx: 8, rEy: -23, rHx: 17, rHy: -27, wa: -14, two: 1, tk: -9, lf: 1 });
const ikpEdge = (s, y) => { const O = ikpTurnAt(s), z = y / 360, c = O.c0 + (O.c1 - O.c0) * z, R = O.r0 + (O.r1 - O.r0) * z; return c + R * Math.sin(Math.min(1.57, (648 - c) / R)); };          // (where the page stands up: she's behind that, pushing it over)
function ikpTurnHer(S, s, u) {
  const J = IKP_HALF, P = IKP_POSES, X1 = 622, x = s < 0.62 ? lerp(u.x, X1, smooth(ikpK(s, 0.1, 0.62))) : s < J.lift ? X1 : clamp(ikpEdge(s, u.y) + 13, u.x, X1); if (S.free == null && s > J.lift + 0.1 && x <= u.x + 0.5) S.free = s; let p;
  if (s < 0.62) { p = Object.assign({}, poseMix(P.idle, P.bsWalk0, 0.6)); p.fl = s < 0.06 ? 1 : 0; p.rn = 1; } else if (s < J.lift) p = Object.assign({}, poseMix(P.idle, P.ikpGrab, AR_EASE.out(ikpK(s, 0.62, 0.76))), { fl: 0 }); else if (S.free == null || s < S.free) { p = Object.assign({}, poseMix(P.ikpGrab, P.ikpHaul, AR_EASE.out(ikpK(s, J.lift, J.lift + 0.16)))); p.fl = 1; p.rn = x < X1 - 1 ? 0.9 : 0; } else { const w = s - S.free; p = Object.assign({}, w < 0.1 ? poseMix(P.ikpHaul, P.ikpHurl, AR_EASE.in2(w / 0.1)) : poseMix(P.ikpHurl, P.measure, smooth(ikpK(w, 0.5, 0.8)))); p.fl = 1; } return { p, x, y: 0 };
}
function ikpHow(S, s, v, a, t) {
  const u = v.u; ikpBody(S, u); if (S.id === 'roll' && s < IKP_ULT.flat + 0.35) return ikpRollHer(S, s, u, a, t); if (S.id === 'turn' && s < IKP_HALF.paint) return ikpTurnHer(S, s, u); const D = S.run ? IKP_BACK.more : 0, P0 = S.p0 + (S.id === 'beast' || S.id === 'stroke' ? D : 0), P1 = S.p1 + D, at = i => { let x = S.X[0]; for (let j = 1; j < S.X.length; j++) { const A = S.X[j - 1], B = S.X[j]; if (i >= B[0]) { x = B; continue; } if (i > A[0]) { const k = (i - A[0]) / Math.max(1e-6, B[0] - A[0]), m = B[3] === 'lin' ? lerp(k, smooth(k), 0.35) : smooth(k); return [i, lerp(A[1], B[1], m), lerp(A[2], B[2], m)]; } break; } return x; }, q = at(s); let p;
  v.ikPz = null; if (s < P0 || !S.next) { let v0 = IKP_POSES[S.K[0][1]]; for (let i = 1; i < S.K.length; i++) { const [T, n, d = 0.2, e] = S.K[i], to = IKP_POSES[n]; if (s >= T) { v0 = to; continue; } if (s > T - d) v0 = poseMix(v0, to, (AR_EASE[e] || smooth)((s - T + d) / d)); break; } p = Object.assign({}, v0); p.fl = 1; const w = s - S.last; if (S.S && S.S.k !== 'splash' && w > 0.34 && w < IKP_AFTER.back) { p.fl = 0; p.rn = 1; Object.assign(p, poseMix(p, IKP_POSES.bsWalk0, 0.6)); p.fl = 0; } if (S.run && w > IKP_AFTER.back) p = Object.assign(p, poseMix(IKP_POSES.idle, IKP_POSES.sight, ikpK(w, IKP_AFTER.back, IKP_AFTER.back + 0.15))); }
  else { const k = ikpK(s, P0, P1), n = 4, i = Math.min(n - 1, Math.floor(k * n)), z = k * n - i, zz = s < P1 && (v.ikPz = [i, z]), A = IKP_POSES[i % 2 ? 'ikpWide' : 'ikpUp'], B = IKP_POSES[i % 2 ? 'ikpAcross' : i === 2 ? 'ikpLow' : 'ikpAcross'], pre = i ? IKP_POSES[i % 2 ? (i === 3 ? 'ikpLow' : 'ikpAcross') : 'ikpAcross'] : IKP_POSES.idle; p = z < 0.34 ? poseMix(pre, A, smooth(z / 0.34)) : poseMix(A, B, AR_EASE.in2(clamp((z - 0.34) / 0.34, 0, 1))); if (s >= P1) p = poseMix(B, IKP_POSES.idle, smooth(ikpK(s, P1, P1 + 0.24))); p = Object.assign({}, p); p.fl = s < P1 + 0.12 ? ikpFace(S.next) : 1; if (p.fl === 0 && s < P0 + 0.05) p.fl = 1; void zz; }
  return { p, x: q[1], y: q[2] };
}
// the one that ran back over her knocked her down. She's on one knee till her next turn, and paints the next one from there
ikpPose('ikpKUp', { lean: -4, tip: -14, gf: 13, rEx: 0, rEy: -25, rHx: 7, rHy: -32, wa: -62, two: 0, lEx: 5, lEy: -17, lHx: 9, lHy: -11, face: 0 }, 'fPaint'); ikpPose('ikpKDn', { lean: 4, tip: 2, gf: 15, rEx: 4, rEy: -21, rHx: 12, rHy: -22, wa: -10, two: 0, lEx: 4, lEy: -17, lHx: 8, lHy: -11, face: 0 }, 'fPaint');
const IKP_LEGS = ['ff', 'fb', 'ffy', 'fby', 'drop', 'gf', 'tk'];
function ikpKnee(v, p, t, keep) {
  const u = v.u, a = View.F && View.F.act, S = a && a.actor === u && a.sf && a.sf.st, on = !u.down && (S && S.run ? S.ov != null : !!u.arOpen), dt = clamp(t - (v.ikKt ?? t), 0, 0.1); v.ikKt = t; if (on && !v.ikKo) v.ikKn = t; v.ikKo = on; v.ikK = u.down ? 0 : clamp((v.ikK || 0) + (on ? dt / 0.07 : -dt / 0.3), 0, 1); if (v.ikK <= 0) return;
  const P = IKP_POSES, w = t - (v.ikKn ?? -9), rest = poseMix(P.fSit, P.fBreath, 0.5 - 0.5 * Math.cos(t * 2.7)), Z = v.ikPz; let q = w < 0.1 ? P.hurt : w < 0.34 ? poseMix(P.hurt, P.fStag, AR_EASE.out(ikpK(w, 0.1, 0.34))) : poseMix(P.fStag, rest, smooth(ikpK(w, 0.36, 0.66)));
  if (Z && w > 0.6) { const [i, z] = Z; q = z < 0.34 ? poseMix(i ? P.ikpKDn : rest, P.ikpKUp, smooth(z / 0.34)) : poseMix(P.ikpKUp, P.ikpKDn, AR_EASE.in2(clamp((z - 0.34) / 0.34, 0, 1))); }
  const hit = v.react && t >= v.react.t0 && t < v.react.t0 + 0.34, k = smooth(v.ikK); for (const c of hit ? IKP_LEGS : Object.keys(q)) if (!keep.has(c) && typeof p[c] === 'number' && typeof q[c] === 'number' && c !== 'fl') p[c] += (q[c] - p[c]) * k; if (k > 0.5) { p.fl = 1; if (q.face != null && !hit) p.face = q.face; p.rn = 0; }
}
const ikpKnock = (v, t) => { const w = t - (v.ikKn ?? -9); return v.ikKo && w < 0.7 ? 15 * AR_EASE.out(ikpK(w, 0, 0.12)) * (1 - smooth(ikpK(w, 0.3, 0.7))) : 0; };
// where she is and how she's standing, whatever's going on: { p, x, y }, or nothing when she's at home between turns
function ikpWhere(v, t) { const F = View.F, u = v.u; if (!F) return null; if (v.ikQt === t && v.ikQa === F.act) return v.ikQ; v.ikQt = t; v.ikQa = F.act; if (u.down) { const w = ikpOutT(v, t); return (v.ikQ = w < 0 ? null : ikpOutHer(w, v)); } const i = ikpInT(F, u, t); if (i >= 0) return (v.ikQ = ikpInHer(i, u)); const N = ikpNow(F, u, v, t); return (v.ikQ = N.S ? ikpHow(N.S, N.s, v, N.a, t) : null); }
{
  const A0 = ART.inkmaster, keep = new Set(['adv']); ART.arInk = Object.assign({}, A0, {
    poses: IKP_POSES, drawBack: undefined, face: { x: 66, y: 56, size: 66 }, camTall: 270, mass: 1.4, stride: 30, blurK: () => 0, wonPose: 'measure',
    liftOf(p, v, t) { const q = ikpWhere(v, t); if (!q) return null; p.dz = (p.dz || 0) - q.y; return { x: q.x - v.u.x + ikpKnock(v, t), y: 0 }; },
    state(v, p, t, a) {
      const dx = v.x - (v.ikpX ?? v.x); v.ikpX = v.x; if (Math.abs(dx) < 40) v.ikpD = (v.ikpD || 0) + Math.abs(dx); const w0 = ikpWhere(v, t); if (w0) v.ikX0 = v.u.down ? v.ikX0 : w0.x - v.u.x; else if (!v.u.down) v.ikX0 = 0;
      if (w0) { const q = w0; for (const c in q.p) if (!keep.has(c)) p[c] = q.p[c]; if (p.rn > 0.02) ikRun(p, v.ikpD, p.rn); }
      else if (!v.u.down && v.u.ikpP && !(v.react && t >= v.react.t0)) { const F = View.F, k = v.u.ikpP; const z = (t % 2.9) / 2.9, w = v.ikW = clamp((v.ikW || 0) + clamp(t - (v.ikWt ?? t), 0, 0.1) / 0.3, 0, 1); v.ikWt = t; void F; if (!k.spoiled && !(typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId && Menu.targetId() === v.u.id)) { const A = IKP_POSES.ikpUp, B = IKP_POSES.ikpAcross, q = z < 0.34 ? poseMix(IKP_POSES.idle, A, smooth(ikpK(z, 0.12, 0.34))) : z < 0.55 ? poseMix(A, B, smooth(ikpK(z, 0.36, 0.55))) : poseMix(B, IKP_POSES.idle, smooth(ikpK(z, 0.62, 0.8))), on = ikpK(z, 0.08, 0.14) * (1 - ikpK(z, 0.8, 0.9)); for (const c in q) if (!keep.has(c) && c in p && typeof p[c] === 'number' && c !== 'fl') p[c] += (q[c] - p[c]) * on * smooth(w); if (on > 0.5) p.fl = ikpFace(k); } }
      else v.ikW = 0; ikpKnee(v, p, t, keep);
      // now and then a drop falls off the brush
      const n = Math.floor(t / 1.1); if (v.ikDr !== n) { const f = v.ikDr == null; v.ikDr = n; if (!f && !v.u.down && hash2(n, 4, 9) < 0.7) { const e = ikAt(v, ikTip(p)); if (e.y < v.y - 6) Fx.kind('ikDrop', { red: false, x: e.x, y: e.y, fy: v.y + 1, t0: t, life: Math.sqrt(Math.max(0.01, v.y + 1 - e.y) / 260) + 0.5 }); } }
    },
  });
}
// (while she falls the camera may come close: she's small, and so are the three she paints)
Object.defineProperty(ART.arInk, 'camTall', { enumerable: true, configurable: true, get() { const u = View.F && ikpHer(View.F); return u && u.down ? 170 : 270; } });
// the picture as somebody who can be aimed at. It has no body: what's painted is what you see
{ const Pz = edgPoser(Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND)), POSES = { idle: Pz({}), guard: Pz({}), hurt: Pz({ lean: -4 }), daze: Pz({}) };
  a5Art('arInkWet', POSES, () => { prBegin(-1, -1, 1, 1); }, { hitY: 30, hitX: 0, smooth: { hold: {} }, state: v => { v.shK = 0; }, art: { tall: 60, wide: 40, front: 14, mass: 2, noTag: () => true, camTall: 270, planted: true, blurK: () => 0, hurt: () => ({}) } }); }
// ================================================================ WHAT ISN'T AN ANIMAL
// a hole in the paper: what's under it is dark, and the paper's edges stand up round it. near: the edge on our side, which goes over whatever comes out of it
function ikpHole(q, x, y, k, black, near) {
  const w = 24 * smooth(k), h = 7 * smooth(k); x = Math.round(x); y = Math.round(y); if (w < 3) return; if (!near) { q.fillStyle = black ? '#000004' : '#20202b'; q.beginPath(); q.ellipse(x, y, w, h, 0, 0, 7); q.fill(); }
  // the flaps of it: no two alike, and they lean the way they were pushed
  const n = near ? 5 : 6, sd = near ? 3 : 4; for (let i = 0; i < n; i++) { const r = j => hash2(i, j, sd + Math.round(x) % 9), a = Math.PI * ((near ? 0.02 : 1.02) + 0.96 * (i + 0.2 + 0.6 * r(1)) / n), c = Math.cos(a), l = (near ? 5 : 7 + 13 * r(2)) * smooth(k), b = 0.2 + 0.34 * r(3), g = (r(4) - 0.35) * 9; q.fillStyle = black ? (r(5) > 0.5 ? '#2c2b38' : '#4c4b5a') : r(5) > 0.5 ? '#fffaf0' : '#ddd5c5'; q.beginPath(); q.moveTo(x + Math.cos(a - b) * w, y + Math.sin(a - b) * h); q.lineTo(x + c * (w + l * 0.7) + g * 0.5, y + Math.sin(a) * h - l * (near ? -0.3 : 0.9)); q.lineTo(x + c * (w + l * 0.4) + g, y + Math.sin(a) * h - l * (near ? -0.2 : 1)); q.lineTo(x + Math.cos(a + b) * w, y + Math.sin(a + b) * h); q.fill(); q.strokeStyle = black ? '#d2cfd0' : '#3d3d4a'; q.lineWidth = 1; q.stroke(); }
}
// and once whatever it was is gone again: a slit, with its edges curled
function ikpTear(q, x, y, sd, black) { x = Math.round(x); y = Math.round(y); const w = 11 + 4 * hash2(sd, 1, 3); q.fillStyle = black ? '#000004' : '#2a2a36'; q.beginPath(); q.moveTo(x - w, y + 1); q.lineTo(x - w * 0.3, y - 2); q.lineTo(x + w * 0.5, y - 1); q.lineTo(x + w, y); q.lineTo(x + w * 0.2, y + 3); q.fill(); for (const [a, b, h] of [[-0.8, -0.1, -5], [0.1, 0.8, -4], [-0.3, 0.5, 4]]) { q.fillStyle = black ? '#4c4b5a' : h > 0 ? '#ddd5c5' : '#fffaf0'; q.beginPath(); q.moveTo(x + a * w, y + (h > 0 ? 2 : -1)); q.lineTo(x + (a + b) / 2 * w + 2, y + h); q.lineTo(x + b * w, y + (h > 0 ? 2 : -1)); q.fill(); q.strokeStyle = black ? '#a9a8b2' : '#5a5a68'; q.lineWidth = 1; q.stroke(); } }
const IKP_ODD = {
  // the carp, seen through the paper
  shade(q, e, c, t, black) { const B = ikpBuf(12), w = 13 * e.m, l = 46; B.begin(-8, -8); const d = Math.cos(e.a) < 0 ? -1 : 1, P = []; for (let i = 0; i <= 6; i++) { const z = i / 6; P.push([e.x + d * (24 - z * l * 1.6), e.y + Math.sin(t * 13 - z * 4) * 3 * z, w * [0.2, 0.8, 1, 0.9, 0.6, 0.3, 0.7][i] * 0.62]); } papFill(B, papBody(papWay(P, 5)), 96); papStroke(B, papWay([[e.x + d * 34, e.y - 6, 0.6], [e.x + d * 40, e.y, 1.6], [e.x + d * 34, e.y + 6, 0.6]], 5), 'dry', 120); B.end(q, papLook(black ? (c.red ? 'red' : 'white') : 'ink')); },
  // the sun's own line down the paper, and what it leaves there
  burn(q, e, c, t, black) {
    if (e.z > 0.95) return;
    const B = ikpBuf(12), z = e.z, k = AR_EASE.out(ikpK(z, -0.05, 0.02)), y = lerp(e.y0, e.y1, k), w = z < 0.17 ? 10 + 1.5 * Math.sin(t * 80) : 10 * (1 - ikpK(z, 0.17, 0.34)), S = d => papWay([[e.x + d * w * 0.7, e.y0 - 6, w * 0.72], [e.x + d * w, lerp(e.y0, y, 0.45), w], [e.x + d * w, y, w * 1.1]], 7), on = (d, m, ink) => { const L = S(d); for (let i = 2; i < L.length; i += 3) L[i] *= m; papStroke(B, L, 'wet', ink, { lay: true }); }; B.begin(-8, -8); papStroke(B, papWay([[e.x - 1, e.y0 + 6, 1.4], [e.x + 1, lerp(e.y0, e.y1, 0.4), 2], [e.x - 1, e.y1, 2.4]], 8), 'half', 150, { to: k, from: AR_EASE.in(ikpK(z, 0.34, 0.95)) });
    if (w > 0.6) { on(0, 1, 168); on(0.62, 0.3, 225); on(-0.6, 0.2, 60); } if (z < 0.02) { const h = papHand(B, { x: e.x, y, s: 1 }); h.blob([[-11, -14], [-15, 0], [-10, 12], [0, 17], [10, 12], [15, 0], [11, -14]], 168); }
    B.end(q, papLook(black ? (c.red ? 'red' : 'white') : 'sun'));
  },
};
if (typeof FIELD_ANIM !== 'undefined') { for (const f of ['arpaper', 'arpaperblack', 'arpapercut']) FIELD_ANIM[f] = { back(q) { ikpScene(q, f); } }; for (const f of ['arpaper', 'arpaperblack', 'arpapercut']) AR_BARE.add(f); }
if (typeof a6Need === 'function') a6Need('arInk', ['arpaper', 'arpaperblack', 'arpapercut']);
// White paper is brighter than anything the lens was made for: its glow laid a white haze over the ink, and over everybody. So the page goes in darker, where hardly anything glows, and comes back up at the end
if (typeof Lens !== 'undefined') {
  const e0 = Lens.end, PAGE = { arpaper: 0.6, arpaperblack: 0.8, arpapercut: 0.8 }; let c2 = null, g2 = null;
  Lens.end = function (ctx, o = {}) {
    const k0 = typeof App !== 'undefined' && App.screen === 'fight' && PAGE[Stage.field]; if (!k0 || this.gl === null || !this.c) return e0.apply(this, arguments); const k = lerp(lerp(k0, 0.8, IKW.page ? IKW.page() : 0), 0.56, +IKW.pale || 0);
    if (!c2 || c2.width !== this.W) { c2 = document.createElement('canvas'); c2.width = this.W; c2.height = this.H; g2 = c2.getContext('2d', { alpha: false }); } g2.globalCompositeOperation = 'source-over'; g2.drawImage(this.c, 0, 0); g2.globalCompositeOperation = 'multiply'; const v = Math.round(255 * k); g2.fillStyle = `rgb(${v},${v},${v})`; g2.fillRect(0, 0, this.W, this.H);
    const c = this.c; this.c = c2; try { return e0.call(this, ctx, Object.assign({}, o, { dim: (o.dim === undefined ? 1 : o.dim) * 0.92 / k })); } finally { this.c = c; }
  };
}
// on white paper nobody stands in the dark. On black paper there's light down both sides of everybody, or a dark coat would be gone
if (typeof Light !== 'undefined') { const l0 = Light.at; Light.at = function (x) { const r = l0.apply(this, arguments), f = Stage.field; if (f !== 'arpaper' && f !== 'arpaperblack' && f !== 'arpapercut') return r; const b = f === 'arpaper' ? smooth(ikpK(IKW.dark || 0, 0.2, 0.7)) : 1; r.shade = 0.9 * (IKW.sil || 0); r.rimL = r.rimR = lerp(0.12, 0.78, b) * (1 - (IKW.sil || 0)); if (IKW.sil > 0.5) r.sh = 0; return r; }; }
