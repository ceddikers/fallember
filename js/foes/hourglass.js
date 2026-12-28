'use strict';
// THE HOURGLASS (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with hgl.
//
// One of the Minutes. Where its body should be there's a glass in a gold frame, and it's the same on either side of the neck of that: a hand can do anything a foot can. So it's drawn from the neck out (cx, cy): which way
// up the glass is (A), and where its four ends are (t). Standing on its feet and standing on its hands are the same picture with the glass and the face the other way up. Where all of that is: hourglass-moves.js.
// The sand in it is real enough: it runs down to whichever end's underneath. Its cloth hangs from its hips, and when it's on its hands that's down past its face.
// It's painted looking right; + is toward its front.
const HGL_GL = a5R(['#0c1830', '#24406c', '#5c88b4', '#a8d0e8', '#ecfcff', '#ffffff']), HGL_SD = a5R(['#020206', '#080810', '#141422', '#2c2c44', '#7c7090']), HGL_CL = a5R(['#020206', '#07070f', '#10101c', '#1e1c30', '#3c3650']), HGL_LG = ['#ffe4b0', '#c09060', '#fff8e4', '#8c6038'].map(PK);
const HGL_POSES = {}, HGL_FD2 = Object.keys(HGL_ID), hglQ = p => { const q = {}; for (const n of HGL_FD2) q[n] = p[n + '_'] == null ? HGL_ID[n] : p[n + '_']; return q; };
{
  const W = (n, o) => { const q = Object.assign({}, HGL_ID, o), p = Object.assign({}, EDG_STAND, { dk: 0, lean: 0, tip: 0, drop: 0 }); for (const k of HGL_FD2) p[k + '_'] = q[k]; HGL_POSES[n] = p; };
  W('idle', {}); W('on', {});
  // somebody's picked it: it goes up on its toes and brings everything it has round in front of the glass
  W('guard', { h: 80, ln: -13, g1x: 17, g2x: -17, f1a: 15, f1b: 31, f2a: 24, f2b: 6, e1: 1, e2: 1, ht: 14 });
  W('hurt', { h: 78, ln: -19, g1x: 19, g1u: 5, g2x: -17, f1a: 50, f1b: 40, f2a: -30, f2b: 52, e1: 0.4, e2: 0.4, ht: -24 });
  W('daze', { h: 71, ln: 13, g1x: 13, g2x: -15, k1: 0.9, k2: 0.3, f1a: 17, f1b: -38, f2a: -24, f2b: -38, e1: 0.3, e2: -0.3, ht: 40 });
  HGL_POSES.gone = Object.assign({}, HGL_POSES.daze, { hid: 1 }); HGL_POSES.fold = Object.assign({}, HGL_POSES.daze, { h_: 44, ln_: 30, ht_: 54, k1_: 1, k2_: 0.9, g1x_: 20, g2x_: -20, f1b_: -30, f2b_: -34 });
}
// ---------------------------------------------------------------- the paint
// from s to e, each half l long, bent b of the way (less than 1: it's bent toward you or away)
const hglJoint = (s, e, l, b) => { const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1, m = 2 * l - 0.4, ux = dx / d, uy = dy / d, E = d > m ? { x: s.x + ux * m, y: s.y + uy * m } : e, D = Math.min(d, m), h = Math.sqrt(Math.max(0, l * l - D * D / 4)) * b; return [{ x: s.x + ux * D / 2 + uy * h, y: s.y + uy * D / 2 - ux * h }, E]; };
// (W.k: how big it is. It's half as big again when it's standing at the front of the picture)
function hglRig(W) {
  const R = W.A, K = W.k || 1, u = castAt({ x: W.cx, y: W.cy }, R - 90), f = (a, b) => u(b * K, a * K), G = { f, u, R, K, C: { x: W.cx, y: W.cy }, H: f(0, -HGL_TT / 2), S: f(0, HGL_TT / 2) }, up = Math.cos(R * D2R); G.up = up;
  const J = [f(9.2, 17.4), f(3.6, -22), f(-3.6, -22), f(-11, 17.6)], pl = q => smooth(clamp(1 + (q[1] + 2) / 7, 0, 1)); G.L = W.t.map((q, i) => { const arm = i === 0 || i === 3, k = pl(q), e = { x: q[0], y: q[1] - (arm ? 4.4 : 5) * k * K }, [j, E] = hglJoint(J[i], e, (arm ? 25 : 32) * K, W.b[i]); return { s: J[i], j, e: E, k, arm }; });
  const hb = up > 0 ? W.ht : -W.ht, n = castAt(G.S, R - 90 + hb * 0.4)(10.4 * K); G.n = n; G.hd = castAt(n, R - 90 + hb)(8.4 * K); G.ha = R + hb; return G;
}
const HGL_TT = 40, hglHalf = b => 1.7 + 9.6 * Math.pow(Math.sin(Math.PI * clamp(Math.abs(b) / 18.5 * 0.62 + 0.02, 0, 1)), 1.15);
// the glass, and what's in it. sa: how much of the sand's in the end by its shoulders. fl: 1 it's running. gl: how hot the neck of it is
function hglGlass(G, sa, fl, t, gl) {
  const { f, R, K } = G, c = Math.cos(R * D2R), s = Math.sin(R * D2R), cap = b => { const v = b > 0 ? 1 : -1; a5Mass([['c', f(-10.8, b), f(10.8, b), 2 * K, 2 * K]], MNT.gd, { grain: 0, soft: 0, amb: 0.2 }); a5Mass([['c', f(-7, b + 2.6 * v), f(7, b + 2.6 * v), 1.5 * K, 1.5 * K]], MNT.gd, { grain: 0, soft: 0, amb: 0.12 }); };
  prPart(); prNoRim(); prCap(f(-3.4, -18), f(-3.4, 18), 0.9 * K, 0.9 * K, MNT.gdF); prPart(); prNoRim(); const lv = [lerp(11.5, -9, Math.pow(clamp(1 - sa, 0, 1), 0.8)), lerp(11.5, -9, Math.pow(clamp(sa, 0, 1), 0.8))], tk = Math.floor(t * 24), M = Math.ceil(22 * K);
  for (let y = -M; y <= M; y++) for (let x = -M; x <= M; x++) {
    const a = (x * c + y * s) / K, b = (x * s - y * c) / K; if (Math.abs(b) > 18.2) continue; const w = hglHalf(b), e = Math.abs(a) / w; if (e > 1) continue; const top = b > 0 ? 1 : 0, b0 = top ? 9.4 : -9.4, dn = a * s - (b - b0) * c, sd = Math.abs(a * c + (b - b0) * s), low = (b > 0) === (c < 0), h = hash2(x, y, 3), n = hash2(x, y - tk, 5), sand = dn > lv[top] + (low ? sd * 0.5 : -sd * 0.42) * Math.min(1, Math.abs(c) * 1.6) + h; let k;
    if (e > 1 - 1.4 / w / K * 0.9 - 0.06 || w < 2.4) k = HGL_GL.t[a < 0 ? 5 : e > 0.92 ? 4 : 2]; else if (sand) k = HGL_SD.t[clamp(Math.floor(1 + 2.2 * h + (a < -w * 0.3 ? 1.2 : 0)), 0, 4)]; else k = HGL_GL.t[a < -w * 0.4 && a > -w * 0.66 && Math.abs(b) > 5 ? 5 : a < 0 ? 1 : 0];
    if (gl > 0 && Math.hypot(a, b * 0.55) < 3 + 5 * gl && h < gl * 1.2) k = HGL_LG[h < 0.4 * gl ? 2 : 0]; else if (fl > 0 && Math.abs(a) < 0.75 && !sand && (low || Math.abs(b) < 5) && Math.abs(c) > 0.35) k = HGL_LG[n > 0.3 ? 0 : 1]; prDot({ x: G.C.x + x, y: G.C.y + y }, k);
  }
  for (const q of [10.6, -10.6]) { prPart(); prNoRim(); prCap(f(q, -19), f(q, 19), 0.8 * K, 0.8 * K, q > 0 ? MNT.gdF : MNT.gd); } cap(-19); cap(19);
}
// a strip of black cloth, torn. L: where it is, top to bottom
function hglRag(L, w0, seed) {
  const S = a5Sp(L.map(q => [q.x, q.y]), 5, true), n = S.length - 1, A = [], B = []; S.forEach((q, i) => { const k = i / n, m = S[Math.min(n, i + 1)], p = S[Math.max(0, i - 1)], D = Math.hypot(m.x - p.x, m.y - p.y) || 1, w = w0 * (1 - 0.62 * k) * (0.8 + 0.4 * hash2(i >> 1, 1, seed)); A.push({ x: q.x - (m.y - p.y) / D * w, y: q.y + (m.x - p.x) / D * w }); B.push({ x: q.x + (m.y - p.y) / D * w * (0.8 + 0.4 * hash2(i >> 1, 2, seed)), y: q.y - (m.x - p.x) / D * w }); });
  a5Mass([['p', A.concat(B.reverse()), 4, 0.6]], HGL_CL, { dir: Math.atan2(L[L.length - 1].y - L[0].y, L[L.length - 1].x - L[0].x), len: 13, wid: 1.2, grain: 0.36, amb: 0.1, folds: [{ p: L, w: 2.4, d: 0.3 }] });
}
const HGL_RG = [[-6, 5.2, 74, 0], [5, 4.6, 66, 0], [0.5, 6, 78, 0], [-2.5, 4.4, 56, 0], [-9, 3.7, 58, 1], [8.4, 3, 50, 1]], HGL_RN = 5;          // (across its hips, how wide, how long, 1: in front)
// with nobody to ask how it's moving: just hanging
const hglHang = G => HGL_RG.map(([a, , l], i) => { const r = G.f(a, -21), L = [r]; for (let j = 1; j <= HGL_RN; j++) { const k = j / HGL_RN; L.push({ x: r.x + (a * 0.9 + 9 + 3 * Math.sin(i * 2)) * k * k * G.K, y: r.y + l * k * 0.97 * G.K }); } return L; });
function hglFingers(l, sp, K) {
  const A = Math.atan2(l.e.y - l.j.y, l.e.x - l.j.x) / D2R; if (l.k > 0.6) { const v = l.e.x >= l.s.x ? 1 : -1; for (const [x, y] of [[8 * v, 3], [9.5 * v, 1.4], [4 * v, 4], [-3.4 * v, 3.4]]) { prPart(); prCap(l.e, { x: l.e.x + x * K, y: l.e.y + y * K }, 1.4 * K, 0.8 * K, MNT.bk); } mntBall(l.e, 2.8 * K); return; }
  for (const [d, r] of [[-40 * sp, 9], [-16 * sp, 12], [8 * sp, 12], [32 * sp, 10], [70 * sp, 7]]) { const q = castAt(l.e, A + d); prPart(); prCap(q(K), q(r * K), 1.3 * K, 0.8 * K, MNT.bk); } mntBall(l.e, 2.6 * K);
}
const hglArm = (l, far, K) => { mntBall(l.s, (far ? 2.7 : 3) * K); mntArm(l.s, l.j, l.e, 0.94 * K, far); if (!far) a5Mass([['c', clbOff(l.s, -0.6 * K, -0.6 * K), clbOff(l.s, 0.4 * K, 0.6 * K), 3.9 * K, 3.7 * K]], MNT.pl, { grain: 0, soft: 0, amb: 0.2 }); hglFingers(l, far ? 1 : -1, K); };
function hglLeg(l, far, K) {
  const R = far ? MNT.plF : MNT.pl, w = 0.94 * K, d = castAt(l.e, Math.atan2(l.e.y - l.j.y, l.e.x - l.j.x) / D2R), o = (x, y) => ({ x: l.e.x + x * K, y: l.e.y + y * K }); mntBall(l.s, 2.6 * w); mntBone(l.s, l.j, 4 * w, 2.4 * w, R, far ? 0.1 : 0.16); mntBall(l.j, 2.3 * w); mntBone(l.j, l.e, 3.3 * w, 1.5 * w, R, far ? 0.12 : 0.2);
  const fl = [d(-K, 1.5 * K), o(1.8, -0.4), o(7, 4.6), o(-1.8, 5)], pt = [d(-K, 1.7 * K), d(-0.6 * K, -1.7 * K), d(6 * K, -1.7 * K), d(10 * K, 0.6 * K), d(5 * K, 1.9 * K)]; prPart(); prPoly(l.k > 0.5 ? fl : pt, R, 0.5);
}
// W: where it all is. o: sa, fl, gl (the glass), rg: its cloth, cr: how cracked its face is
function hglPaint(W, o = {}) {
  const G = hglRig(W), K = G.K, rg = o.rg || hglHang(G), [a0, l1, l2, a3] = G.L, rags = f => HGL_RG.forEach((r, i) => { if (r[3] === f) hglRag(rg[i], r[1] * K, 3 + i * 2); }); rags(0); hglArm(a0, true, K); hglLeg(l2, true, K); prPart(); prCap(G.f(0, 21), G.n, 2 * K, 1.8 * K, MNT.bk); hglGlass(G, o.sa == null ? 0.5 : o.sa, o.fl == null ? 1 : o.fl, o.t || 0, o.gl || 0); hglLeg(l1, false, K); rags(1);
  mntFace(G.hd, G.ha, 11.8 * K, { sx: 0.94, cr: o.cr }); hglArm(a3, false, K); return G;
}
function hglDraw(p, st) {
  const v = st && st.a5V, own = v && v.p === p && v.hglW, W = own || hglSil(hglQ(p), !!(v && v.u && v.u.hglInv)), G = hglRig(W), o = own ? { sa: v.hglS, fl: v.hglFl, t: View.F ? View.F.t : 0, gl: v.hglG || 0, rg: v.hglR && v.hglR.map(L => L.map(q => ({ x: (v.flip ? -1 : 1) * (q.x - v.x), y: q.y - v.y - (v.lift || 0) }))) } : {}; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const put = (q, r) => { x0 = Math.min(x0, q.x - r); x1 = Math.max(x1, q.x + r); y0 = Math.min(y0, q.y - r); y1 = Math.max(y1, q.y + r); }; const K = G.K; put(G.C, 40 * K); put(G.hd, 20 * K); for (const l of G.L) { put(l.e, 17 * K); put(l.j, 9 * K); } for (const L of o.rg || hglHang(G)) for (const q of L) put(q, 9 * K);
  x0 = Math.max(x0, W.cx - 215); x1 = Math.min(x1, W.cx + 215); y0 = Math.max(y0, W.cy - 215); y1 = Math.min(y1, W.cy + 215); prBegin(x0, y0, x1, y1); hglPaint(W, o);
}
// ---------------------------------------------------------------- what moves by itself: the sand, and the cloth
function hglStuff(v, W, t) {
  const F = View.F, G = hglRig(W), sg = v.flip ? -1 : 1, X = v.x, Y = v.y + (v.lift || 0), P = q => ({ x: X + sg * q.x, y: Y + q.y }), N = v.hglN; v.hglP = { C: P(G.C), S: P(G.S), H: P(G.H), hd: P(G.hd), L: G.L.map(l => ({ s: P(l.s), j: P(l.j), e: P(l.e), k: l.k })), R: sg * W.A, up: G.up };
  if (v.hglS == null) v.hglS = v.u.hglInv ? 0.35 : 0.65; const dt = N && N.F === F && t >= N.t ? Math.min(0.1, t - N.t) : 0, dn = G.up > 0.35 ? -1 : G.up < -0.35 ? 1 : 0; v.hglS = clamp(v.hglS + dn * dt * 0.075, 0, 1); v.hglFl = dn < 0 ? (v.hglS > 0.02 ? 1 : 0) : dn > 0 ? (v.hglS < 0.98 ? 1 : 0) : 0;
  // each strip's a chain. It falls, it drags, and it never gets longer
  const root = HGL_RG.map(([a]) => P(G.f(a, -21))); if (!N || N.F !== F || t < N.t || t - N.t > 0.25 || !v.hglR) { const H = hglHang(G); v.hglR = H.map(L => L.map(q => { const o = P(q); return { x: o.x, y: o.y, px: o.x, py: o.y }; })); v.hglN = { F, t, ac: 0, r: root }; return; }
  if (t === N.t) return; let ac = N.ac + (t - N.t); const h = 1 / 90, n = Math.min(20, Math.floor(ac / h)); ac = Math.min(h, ac - n * h);
  for (let s = 1; s <= n; s++) HGL_RG.forEach(([, , l], i) => { const L = v.hglR[i], z = s / n, r = l / HGL_RN * G.K, wd = 26 * Math.sin(t * 1.3 + i * 1.9) + 18 * Math.sin(t * 3.1 + i); L[0].x = lerp(N.r[i].x, root[i].x, z); L[0].y = lerp(N.r[i].y, root[i].y, z); for (let j = 1; j <= HGL_RN; j++) { const q = L[j], vx = clamp((q.x - q.px) * 0.965, -9, 9), vy = clamp((q.y - q.py) * 0.965, -9, 9); q.px = q.x; q.py = q.y; q.x += vx + (wd + sg * -14 * (i % 2 ? 1 : 0.3)) * h * h; q.y += vy + 720 * h * h; } for (let e = 0; e < 3; e++) for (let j = 1; j <= HGL_RN; j++) { const a = L[j - 1], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - r) / d; if (j === 1) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.4; a.y += dy * k * 0.4; b.x -= dx * k * 0.6; b.y -= dy * k * 0.6; } } for (const q of L) if (q.y > Y - 1) { q.y = Y - 1; q.px = lerp(q.px, q.x, 0.5); } });
  v.hglN = { F, t, ac, r: root };
}
// ---------------------------------------------------------------- how it comes. In the water you can see it standing there the wrong way up, and there's nobody it could belong to. Then it turns over
const HGL_AR = { len: 2.5, tn: 1.32, up: 1.74 };
HGL_POSES.away = Object.assign({}, HGL_POSES.idle, { hid: 1 });
ARRIVE.hourglass = { len: HGL_AR.len, there: false, cam: { z: 0.12, dx: -30, dy: -22 }, keys: [[0, 'away', 0], [HGL_AR.up, 'away', 0], [HGL_AR.up + 0.01, 'idle', 0.01], [HGL_AR.len, 'idle', 0]], at: () => ({ dx: 0, dy: 0 }), cues: [[0.02, (V, v, t) => { if (typeof hglComes === 'function') hglComes(V, v, t); }]] };
// and how it goes. The glass gives, and it all runs out of it
FALL.hourglass = { len: 3.4, lie: 0.4, at: () => ({ dx: 0, dy: 0 }), keys: [[0, 'hurt', 0.06, 'out'], [0.42, 'daze', 0.3], [1.3, 'fold', 0.8], [1.5, 'fold', 0], [1.52, 'gone', 0.01], [3.4, 'gone', 0]], cues: [[0.03, () => { Sfx.play('mntStop', 0); }], [0.2, (V, v, t) => { if (typeof hglSpills === 'function') hglSpills(V, v, t); }], [1.5, (V, v, t) => { if (typeof hglGoes === 'function') hglGoes(V, v, t); }]] };
a6Art('hourglass', 1, HGL_POSES, hglDraw, { rim: '#ffe0c0', hz: 40, piv: 78, hitY: 80, hitX: 4, stride: 400, lit: { dim: 0.07, wash: 0.1 }, smooth: { hold: {} },
  live(p, q, k, v, t) { const inv = v && v.u && v.u.hglInv ? 1 : 0, s = Math.sin(t * 1.5), c = Math.cos(t * 1.1 + 0.7), w = k * (inv ? 1.7 : 1); p.ln_ += 1.6 * s * w; p.cx_ += 1.2 * s * w; p.f1a_ += (2.4 * c + (inv ? 5 * Math.sin(t * 0.8) : 0)) * k; p.f1b_ += 2 * s * k; p.f2a_ += 2.6 * Math.sin(t * 1.3 + 2) * w; p.f2b_ += 3 * c * w; p.h_ += 1.1 * Math.sin(t * 1.5 + 1) * k; p.ht_ += (2.4 * Math.sin(t * 0.9) + 2 * mntTick(t).j) * k; },
  state(v, p, t, a) {
    if (p.hid > 0.5) v.alpha = 0; const F = View.F, u = v.u, N = v.hglN, fresh = !N || N.F !== F || t < N.t; if (fresh) { v.hglI = !!u.hglInv; v.hglF = null; v.hglZ = null; v.hglS = null; }
    let W = null, key = 'i'; if (a && a.sf && a.sf.at && v.hglQ) { W = v.hglQ; key = 'a' + a.t0; v.hglI = !!a.sf.rev; v.hglF = null; } else { if (!!u.hglInv !== v.hglI) { v.hglF = { t, from: v.hglI ? 1 : 0 }; v.hglI = !!u.hglInv; } if (v.hglF && t - v.hglF.t < HGL_FL) { W = hglFlipAt(t - v.hglF.t, v.hglF.from); key = 'f' + v.hglF.t; } else { v.hglF = null; W = hglSil(hglQ(p), v.hglI); } }
    const fk = View.flinchOf ? View.flinchOf(v, t) : 0; if (fk > 0 && key !== 'i') { W = hglMix(W, W, 0); W.A -= 9 * fk; W.ht -= 18 * fk; }
    // from one of these to the next without a jump, the short way round
    const Z = v.hglZ || (v.hglZ = { key, t: -9 }); if (Z.key !== key) { Z.from = Z.last; Z.t = t; Z.key = key; } if (Z.from) { const k = smooth(clamp((t - Z.t) / 0.2, 0, 1)); if (k < 1) { const f = Object.assign({}, Z.from, { A: W.A + ((Z.from.A - W.A + 540) % 360 + 360) % 360 - 180 }); W = Object.assign(hglMix(f, W, k), { x: W.x, gy: W.gy }); } else Z.from = null; } Z.last = W;
    v.hglW = W; hglStuff(v, W, t); const hi = Math.max(0, -Math.max(...W.t.map(q => q[1]), W.cy)); v.hglUp = hi; v.shK = clamp(1 - hi / 26, 0, 1); if (hi > 5 && v.a6R) { v.a6R.L = v.a6R.L.filter(e => t - e.t < 1.5); v.a6R.x = v.x; v.a6R.t = t; }
  },
  art: { tall: 150, camTall: 160, wide: 52, front: 22, mass: 1.25, face: { x: 5, y: -131 }, hurt: (h, p) => ({ ln_: p.ln_ - 14, f1a_: p.f1a_ + 12, f1b_: p.f1b_ - 8, f2a_: p.f2a_ + 8, f2b_: p.f2b_ + 30, ht_: p.ht_ - 20, h_: p.h_ - 7 }) } });
// where it goes: its plan says
ART.hourglass.liftOf = function (p, v, t, a) {
  v.hglQ = null; if (!a || a.actor !== v.u || !a.sf || !a.sf.at) return null; const S = a.sf, s = hglS(a, t), W = hglAt(S, s), M = sfkShift(a, s); v.hglQ = W; p.dz = (p.dz || 0) - W.gy - M.y; p.fl = 1; return { x: M.x - W.x, y: 0 };
};
// in the air it still has a shadow, and it's under it
ART.hourglass.drawBack = function (q, v, t) {
  const hi = v.hglUp || 0; if (!v.hglP || hi < 3 || v.alpha < 0.05 || v.u.down) return; const k = clamp(1 - hi / 190, 0.15, 1), rx = Math.round(34 * (0.5 + 0.5 * k)), ry = Math.max(2, Math.round(rx * 0.2)), x = v.hglP.C.x; q.save(); q.globalAlpha *= 0.44 * k * v.alpha * clamp(hi / 24, 0, 1); q.fillStyle = '#04050e'; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2) + (hash2(j, Math.floor(t * 6), 3) - 0.5) * 3); q.fillRect(Math.round(x) - w, Math.round(v.y) + j, w * 2 + 1, 1); } q.restore();
};
