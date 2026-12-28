'use strict';
// THE PENDULUM (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with pnd.
//
// One of the Minutes, three meters of it with the blade. It's drawn from the hand it hangs by: (0, -PND_HH). Everything else is measured along the line from there to the middle of the blade (A, L), so the blade is
// always just where pndAt says it is, and what the rest of it does is hang off that line: hips ahead on the way down, behind on the way up, folded up small when it goes over the top.
// It's painted looking right; + is toward its front. Its moves: pendulum-moves.js.
const PND_K = a5R(['#010205', '#05070f', '#0b0f1e', '#161c32', '#2c3654', '#54648c']), PND_ED = ['#1c2440', '#4c5c88', '#98acd0', '#e4f0ff', '#ffffff'].map(PK), PND_SA = a5R(['#04040a', '#0c0a16', '#1a1428', '#302440', '#584868']), PND_LT = ['#3c2810', '#7c5424', '#ffd468', '#fff6d0'].map(PK);
// A L: where the blade is. hb sb: how far its hips and its shoulders are off that line. fx fy: its free hand, from its shoulder. ht: its head, tipped. al: how long the arm it hangs by is (0: from L). gr: 1 it's holding on, 0 its hand is open
// hn: 1 the near arm's the one it hangs by. wx wy: which way its cloth's being pulled, and how hard. mv: which way the blade's going, -1 to 1. lt: how many of its five lamps are lit. dk: how dead it is
const PND_B0 = Object.assign({}, EDG_STAND, { A: 0, L: PND_L, hb: 0, sb: 0, fx: 9, fy: 24, ht: 0, gr: 1, hn: 0, wx: 0, wy: 1, mv: 0, lt: 1, dk: 0, kn: 0, lean: 0, tip: 0, drop: 0 }), PND_POSES = {};
{
  const P = PND_POSES, W = (n, o, m) => { P[n] = Object.assign({}, PND_B0, m && P[m], o); };
  W('idle', {}); W('on', {});
  // somebody's picked it: it folds in the middle and the blade comes up between the two of you
  W('guard', { A: 38, L: 118, hb: -25, sb: -15, fx: 14, fy: -14, ht: -10 });
  W('hurt', { A: -17, L: 146, hb: 13, sb: 5, fx: -20, fy: -16, ht: 26 }); W('daze', { A: 0, L: 154, hb: 0, sb: 0, fx: 5, fy: 38, ht: 34, dk: 0.6 }); W('stop', { L: 154, fx: 5, fy: 38, ht: 34, dk: 1 });
  // its hand's come open
  W('let', { gr: 0, fx: 12, fy: -26 });
}
// the blade. mv: which edge is hot. n: how many lamps, dk: 1 all out
function pndDisc(c, A, mv, n, dk) {
  const R0 = PND_B, D = -A * D2R, lx = Math.cos(D) * (mv < 0 ? -1 : 1), ly = Math.sin(D) * (mv < 0 ? -1 : 1), M = Math.min(1, Math.abs(mv) * 1.2), ox = Math.sin(A * D2R), oy = Math.cos(A * D2R); prPart(); prNoRim(); prEll(c, R0, R0, PND_K);
  for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) {
    const r2 = x * x + y * y; if (r2 > (R0 - 0.2) * (R0 - 0.2)) continue; const r = Math.sqrt(r2), ux = x / (r || 1), uy = y / (r || 1), a = Math.atan2(y, x);
    if (r > R0 - 5) { const lead = Math.max(0, ux * lx + uy * ly) * M, low = Math.max(0, ux * ox + uy * oy), g = Math.max(lead, low * 0.8), h = hash2(Math.floor((a + A * D2R) * 26), r >> 1, 5); let k = (r - (R0 - 5)) / 5 * (1.2 + 3.4 * g) + (h - 0.5) * 1.1; if (r > R0 - 1.6) k += 1.6 * g; prDot({ x: c.x + x, y: c.y + y }, PND_ED[clamp(Math.floor(k), 0, 4)]); continue; }
    const s = 0.5 + 0.5 * Math.cos(a - 1.9) - r / R0 * 0.3 + (hash2(Math.floor(r * 0.8), Math.floor((a + A * D2R) * 9), 8) - 0.5) * 0.5; let col = PND_K.t[clamp(Math.floor(1 + 2.4 * s), 0, 4)];
    if (r > 13.4 && r < 20.6) {          // the dial. Five long marks, one for every step it's quicker by, from straight up round the way a clock goes
      const q = ((a + A * D2R + Math.PI / 2) / TAU + 2) % 1 * 5, i = Math.floor(q), e = q - i, on = i < n - dk * 9; if (e > 0.12 && e < 0.88) { if (r > 15.4 && r < 19.4) { const m = Math.abs(r - 17.4) < 1.1 && e > 0.2 && e < 0.8; col = on ? PND_LT[m ? 3 : 2] : PND_LT[m ? 1 : 0]; } } else if (Math.abs(r - 17.4) < 0.8) col = MNT.gd.t[2]; }
    prDot({ x: c.x + x, y: c.y + y }, col);
  }
  prPart(); prEll(c, 5, 5, MNT.gd); prPart(); prEll(c, 2.4, 2.4, MNT.bk);
}
// where everything on it is
function pndRig(p) {
  const f = clbFrame({ x: 0, y: -PND_HH }, -p.A), L = p.L, sb = p.sb, hb = p.hb, al = lerp(25, 45, smooth(clamp((L - 90) / 58, 0, 1))) + Math.max(0, L - PND_L) * 0.7, dy = Math.sqrt(Math.max(120, 961 - (hb - sb) * (hb - sb))), G = { f, L, S: f(sb - 1, al), H: f(hb, al + dy), hy: al + dy, sy: al }, tl = Math.atan2(hb - sb, dy) / D2R; G.tl = tl; G.u = castAt(G.H, Math.atan2(G.S.y - G.H.y, G.S.x - G.H.x) / D2R);
  const w = clbFrame(G.S, -p.A + tl); G.w = w; { const o = 1 - smooth(clamp((L - 92) / 40, 0, 1)); G.hd = w(9.5 + 8 * o, -10 + 7 * o); } G.ha = 16 - p.A + tl * 0.7 + p.ht; G.sF = w(-3.4, 3.4); G.sN = w(6.6, 5); const lg = (x, far) => { const h = f(hb + x, G.hy + 2), a = f(x * 0.76, L - 36), q = Math.hypot(a.x - h.x, a.y - h.y); let k; if (q > 37.6) k = clbMix(h, a, 0.51); else k = a5Ik(h, [a.x, a.y], 20, 18, 1)[0]; return { h, k, a, far }; }; G.lF = lg(-3.2, true); G.lN = lg(3.2, false);
  // the arm it hangs by, and the one it doesn't
  const top = f(0, 2), hs = p.hn > 0.5 ? G.sN : G.sF, fs = p.hn > 0.5 ? G.sF : G.sN; { const d = Math.hypot(hs.x - top.x, hs.y - top.y); G.hs = hs; G.he = d > 44.6 ? clbMix(hs, top, 0.5) : a5Ik(hs, [top.x, top.y], 23, 22, p.hn > 0.5 ? 1 : -1)[0]; G.hh = top; }
  G.fs = fs; const F0 = f(0, 0), F1 = f(p.fx, p.fy); [G.fe, G.fh] = a5Ik(fs, [fs.x + F1.x - F0.x, fs.y + F1.y - F0.y], 19, 20, p.fy > 8 ? -1 : 1); G.c = f(0, L); return G;
}
// four long black fingers, spread
const pndHand = (h, e, sp = 1) => { const A = Math.atan2(h.y - e.y, h.x - e.x) / D2R; for (const [d, l] of [[-34, 8], [-14, 10], [5, 10], [24, 8]]) { const q = castAt(h, A + d * sp); prPart(); prCap(q(1), q(l), 1.1, 0.7, MNT.bk); } mntBall(h, 2.2); };
// a strip of black cloth off its hips. It goes where the air takes it
function pndSash(G, p, t) {
  const v = Math.hypot(p.wx, p.wy) || 1, k = clamp(v, 0, 1.4), n = 7, C = [], S = 7.4 + 5 * k; let a = Math.atan2(p.wy / v, p.wx / v), x = G.H.x - 1, y = G.H.y + 2; const dn = Math.PI / 2, tw = ((dn - a + Math.PI * 3) % TAU) - Math.PI; for (let i = 0; i <= n; i++) { C.push([x, y, a]); const z = i / n, wv = Math.sin(t * (5 + 7 * k) - z * 5.4) * (0.1 + 0.16 * z) * (0.6 + 0.5 * k); a += tw * 0.07 * (1.5 - k) * z + wv; x += Math.cos(a) * S; y += Math.sin(a) * S; }
  const W = z => 6 + 8.4 * Math.sin(Math.PI * Math.min(1, z * 0.94)) ** 0.8, U = [], D = []; C.forEach(([X, Y, q], i) => { const z = i / n, w = W(z); U.push({ x: X + Math.sin(q) * w * 0.55, y: Y - Math.cos(q) * w * 0.55 }); D.push({ x: X - Math.sin(q) * w * 0.55, y: Y + Math.cos(q) * w * 0.55 }); }); const e = C[n], tip = (s, l) => [e[0] + Math.cos(e[2]) * l - Math.sin(e[2]) * s, e[1] + Math.sin(e[2]) * l + Math.cos(e[2]) * s, 1];
  a5Mass([['p', a5Sp(U.concat([tip(-5, 12), tip(-1.6, 1), tip(1.6, 9), tip(3.4, -1), tip(5.6, 6)], D.reverse()), 5), 5, 0.7]], PND_SA, { dir: Math.atan2(C[4][1] - C[1][1], C[4][0] - C[1][0]), len: 13, wid: 1.4, grain: 0.32, amb: 0.08, folds: [{ p: C.map(q => ({ x: q[0] + Math.sin(q[2]) * 1.6, y: q[1] - Math.cos(q[2]) * 1.6 })), w: 2.6, d: 0.34 }, { p: C.slice(2).map(q => ({ x: q[0] - Math.sin(q[2]) * 3, y: q[1] + Math.cos(q[2]) * 3 })), w: 1.8, d: 0.26 }] });
}
function pndPaint(p, t = 0) {
  const G = pndRig(p), { f, L, u, S } = G, tt = 31, sw = 9.4, near = p.hn > 0.5, open = p.gr < 0.5; const hang = () => { mntArm(G.hs, G.he, G.hh, 1, !near); if (open) pndHand(G.hh, G.he, 1.2); else mntGrip(f(0, 1.4), 90 - 90 + 4 - p.A, 1.06); }, free = () => { mntBall(G.fs, 3); mntArm(G.fs, G.fe, G.fh, 1, near); if (!near) a5Mass([['c', clbOff(G.fs, -0.6, -0.6), clbOff(G.fs, 0.4, 0.6), 4, 3.8]], MNT.pl, { grain: 0, soft: 0, amb: 0.2 }); pndHand(G.fh, G.fe); };
  pndSash(G, p, t); if (near) free(); else hang();
  pndDisc(G.c, p.A, p.mv, p.lt, p.dk); for (const s of [-1, 1]) { prPart(); prNoRim(); prCap(f(s * 4, L - PND_B - 9), f(s * 3, L - PND_B + 3), 1.2, 1.4, MNT.gd); } prPart(); prNoRim(); prCap(f(-4, L - PND_B - 9), f(4, L - PND_B - 9), 1.4, 1.4, MNT.gd);
  // its legs, and its feet hooked in the ring
  for (const l of [G.lF, G.lN]) { const R = l.far ? MNT.plF : MNT.pl, s = l.far ? -2.4 : 2.4; mntBall(l.h, 2.5); mntBone(l.h, l.k, 4, 2.6, R, l.far ? 0.08 : 0.16); mntBall(l.k, 2.2); mntBone(l.k, l.a, 3.4, 1.6, R, l.far ? 0.1 : 0.2); prPart(); prPoly([f(s - 1.8, L - 38), f(s + 1.8, L - 38), f(s * 0.8 + 2.6, L - 27), f(s * 0.8 - 0.6, L - 29)], R, 0.5); }
  prPart(); prCap(u(1), u(tt * 0.5), 2.2, 2.4, MNT.bk); prPart(); prCap(S, G.w(4, -6), 2, 1.8, MNT.bk);
  a5Mass([['p', a5Sp([u(tt + 0.6, sw - 1), u(tt - 5, sw * 1.02), u(tt * 0.6, sw * 0.78), u(tt * 0.3, sw * 0.46), u(tt * 0.3, -sw * 0.5), u(tt * 0.6, -sw * 0.96), u(tt - 6, -sw * 1.12), u(tt + 0.4, -sw * 0.6)], 5), 6, 0.9]], MNT.pl, { grain: 0, amb: 0.14, folds: [{ p: [u(tt - 1, -0.6), u(tt * 0.6, -1.6), u(tt * 0.32, -0.6)], w: 2, d: 0.34 }] }); a5Ln([u(tt * 0.62, sw * 0.8), u(tt * 0.52, -1), u(tt * 0.62, -sw * 0.9)], MNT.pl.t[1]); a5Mass([['c', u(1.5, 3.4), u(1.5, -3.4), 3.6, 3.4], ['c', u(-2, 0), u(1, 0), 3, 4]], MNT.pl, { grain: 0, soft: 0, amb: 0.14 });
  mntFace(G.hd, G.ha, 12.4, { sx: 1 }); if (near) { mntBall(G.hs, 3); a5Mass([['c', clbOff(G.hs, -0.6, -0.6), clbOff(G.hs, 0.4, 0.6), 4, 3.8]], MNT.pl, { grain: 0, soft: 0, amb: 0.2 }); hang(); } else free(); return G;
}
function pndDraw(p) {
  const A = p.A * D2R, L = p.L, bx = Math.sin(A) * L, by = -PND_HH + Math.cos(A) * L, hx = bx * 0.52, hy = -PND_HH + (by + PND_HH) * 0.52, v = Math.hypot(p.wx, p.wy) || 1, cx = hx + p.wx / v * 78, cy = hy + p.wy / v * 78;
  prBegin(Math.min(-44, bx - 34, hx - 46, cx - 50), Math.min(-PND_HH - 40, by - 34, hy - 46, cy - 50), Math.max(44, bx + 34, hx + 46, cx + 50), Math.max(-PND_HH + 40, by + 34, hy + 46, cy + 50)); pndPaint(p, p.tq || 0);
}
// ---------------------------------------------------------------- how its body goes with it. W: pndAt. sg: 1 it's facing you, -1 away
function pndShape(p, W, sg) {
  const d = W.dir * sg, f = W.f, k = W.k; p.A = W.A * sg; p.L = W.L; p.mv = clamp(W.w * sg / 150, -1, 1); p.gr = 1; p.dk = 0;
  if (k === 'sw' || k === 'tb') { const c = Math.cos(clamp(f, -1, 1) * Math.PI / 2), h = f < 0 ? 13 * Math.sin(-Math.PI * f) : -17 * Math.sin(Math.PI * f); p.hb = d * h; p.sb = d * h * 0.4; p.fx = lerp(12, -30, c) * (d > 0 ? 1 : -0.86); p.fy = lerp(15, -5, c) + (f > 0.3 ? -10 * (f - 0.3) : 0); p.ht = d * (f < 0 ? 7 : -12) * c; }
  else if (k === 'fl') { const s = Math.sin(Math.PI * f); p.hb = -19 * s * d; p.sb = -7 * s * d; p.fx = 8; p.fy = lerp(4, -30, Math.min(1, s * 1.6)); p.ht = -14 * s * d; p.gr = f > 0.08 && f < 0.88 ? 0 : 1; }
  else if (k === 'sy') { p.hb = -13; p.sb = -5; p.fx = 23; p.fy = 2 + 5 * Math.sin(f * 9); p.ht = 22; p.gr = f > 0.86 ? 0 : 1; }
  else if (k === 'dr') { const g = clamp(f * 2.4, 0, 1); p.hb = -13 * (1 - g); p.sb = -5 * (1 - g); p.fx = lerp(23, 7, g); p.fy = lerp(2, -36, g); p.ht = lerp(22, -8, g); p.gr = f < 1.02 ? 0 : 1; }
  else if (k === 'cl') { const e = 1 - f; p.hb = d * (15 * e + 7 * Math.sin(f * 40) * e); p.sb = p.hb * 0.3; p.fx = -16 * d; p.fy = lerp(-22, 24, f); p.ht = -22 * d * e; p.dk = clamp(f * 2, 0, 1); }
  else if (k === 'yo') { const e = Math.exp(-6 * f) * Math.cos(f * 13); p.hb = -9 * e * (1 - f) - 6 * Math.sin(Math.PI * f); p.sb = p.hb * 0.4; p.fx = lerp(-24, 10, f); p.fy = lerp(-16, 10, f); p.ht = 14 * (1 - f); }
  else { const e = clamp(Math.abs(W.w) / 90, 0, 1); p.hb = -8 * e * Math.sign(W.w * sg); p.sb = p.hb * 0.4; p.fx = lerp(9, -16, e); p.fy = lerp(24, 6, e); }
}
// ---------------------------------------------------------------- how it comes: hand over hand, along nothing at all
const PND_AR = { len: 2.7, C: new WeakMap(), S(u) {
  let S = this.C.get(u); if (S && S.x === u.x) return S; const y = u.y - PND_HH, M = []; let t = 0.1; for (let i = 0; i < 3; i++) { const p = 0.27 + 0.03 * i, x = u.x + 126 * (3 - i); pndOn(M, { k: 'sw', t0: t, T: t + p, t1: t + 2 * p, p, q: p, x, y: y + 5 * (2 - i), gy: 0, ah: 0, dir: 1, Bp: 27, Bq: 27, L: PND_L, d: 6 }, { hop: 5, tuck: 16 }); t += 2 * p + 0.1; }
  pndOn(M, { k: 'hm', t0: t, t1: 1e9, x: u.x, y, A0: -30, per: 1.5 }, { hop: 7, tuck: 16 }); S = { M, fl: [[0, 1]], x: u.x, home: t }; this.C.set(u, S); return S; } };
ARRIVE.pendulum = { len: PND_AR.len, there: false, cam: { z: 0.1, dx: -40, dy: -40 }, keys: [[0, 'on', 0], [1.9, 'on', 0], [PND_AR.len, 'idle', 0.3]], at: (v, s) => { const W = pndAt(PND_AR.S(v.u), s); return { dx: W.x - v.u.x, dy: W.y + PND_HH - v.u.y }; }, cues: [[0.02, (V, v, t) => { if (typeof pndComes === 'function') pndComes(V, v, t); }]] };
// and how it goes: it stops. Its hand comes loose of whatever it was holding, and all of it goes in the sea, the blade first
PND_POSES.gone = Object.assign({}, PND_POSES.stop, { hid: 1, gr: 0 }); PND_POSES.slip = Object.assign({}, PND_POSES.stop, { fx: -4, ht: 44 });
FALL.pendulum = { len: 3.2, lie: 0.4, at: () => ({ dx: 0, dy: 0 }), keys: [[0, 'hurt', 0.06, 'out'], [0.5, 'stop', 0.4], [0.86, 'slip', 0.2], [0.88, 'gone', 0.01], [3.2, 'gone', 0]], cues: [[0.03, () => { Sfx.play('mntStop', 0); }], [0.84, (V, v, t) => { if (typeof pndDrops === 'function') pndDrops(V, v, t); }]] };
const PND_N = ['A', 'L', 'hb', 'sb', 'fx', 'fy', 'ht', 'mv', 'dk'], PND_IDLE = [[6, 2.7], [8, 2.3], [11, 1.95], [14, 1.65], [18, 1.42]];          // (how far it swings with nothing to do, and how long that takes)
a6Art('pendulum', 1, PND_POSES, pndDraw, { rim: '#ffe0c0', piv: 100, hitY: 78, hitX: 4, stride: 400, lit: { dim: 0.1, wash: 0.1 }, smooth: { hold: {} }, wants: v => pndIs(v.u) && !!v.u.pndStop, wantPose: () => 'stop',
  live(p, q, k, v, t) {          // it's never still. How far it goes and how quick is how quick it is
    const n = v && v.u ? v.u.pndN || 0 : 0, I = PND_IDLE[clamp(n, 0, 4)], Z = v ? v.pndI || (v.pndI = { ph: 0, a: 6, per: 2.7, t }) : { ph: q * 2.3, a: 6, per: 2.7, t }, dt = clamp(t - Z.t, 0, 0.1); Z.t = t; Z.a += ((v && v.u.pndStop ? 0 : I[0]) - Z.a) * Math.min(1, dt * (v && v.u.pndStop ? 5 : 1.6)); Z.per += (I[1] - Z.per) * Math.min(1, dt * 2); Z.ph += dt * TAU / Z.per;
    const s = Math.sin(Z.ph), c = Math.cos(Z.ph), e = Z.a / 14; p.A += Z.a * s * k; p.hb -= 5 * e * c * k; p.sb -= 2 * e * c * k; p.mv = c * Math.min(1, e) * k; p.fx += -7 * e * c * k; p.fy -= 4 * e * k; p.ht += (3 * c * e + 2 * Math.sin(q * 0.7)) * k;
  },
  state(v, p, t, a) {
    const F = View.F, u = v.u, sg = p.fl > 0.5 ? 1 : -1; p.lt = (u.pndN || 0) + 1; p.tq = t; let w = null, key = 'i'; const ar = F && F.arrive && F.arrive[u.id], s = ar != null ? t - ar : 99;
    if (a && a.sf && a.sf.M && v.pndW) { w = v.pndW; key = 'a' + a.t0; } else if (typeof PND_AR !== 'undefined' && s >= 0 && s < PND_AR.len) { w = pndAt(PND_AR.S(u), s); key = 'r'; } else v.pndW = null;
    if (w) { pndShape(p, w, sg); p.hn = a && a.sf.turn ? (p.fl > 0.5 ? 0 : 1) : 0; const fk = View.flinchOf ? View.flinchOf(v, t) : 0; if (fk > 0) { p.A -= 9 * fk; p.hb += 13 * fk; p.sb += 5 * fk; p.ht += 24 * fk; p.fy -= 14 * fk; } if (a && a.sf.halt != null && w.k !== 'cl' && w.z >= a.sf.halt) { const o = clamp((w.z - a.sf.halt - 0.17) / 0.2, 0, 1); p.dk = 1; p.fx = lerp(p.fx, 4, o); p.fy = lerp(p.fy, 38, o); p.ht = lerp(p.ht, 34 + 10 * Math.sin(w.z * 7), o); p.hb = lerp(p.hb, 0, o * 0.6); if (w.k === 'fl') p.gr = 0; } }
    // from one of these to the next without a jump
    const Z = v.pndZ || (v.pndZ = { key, t: -9 }); if (Z.key !== key) { Z.from = Z.last; Z.t = t; Z.key = key; } if (Z.from) { const k = smooth(clamp((t - Z.t) / 0.24, 0, 1)); if (k < 1) for (const n of PND_N) p[n] = lerp(Z.from[n], p[n], k); else Z.from = null; } Z.last = {}; for (const n of PND_N) Z.last[n] = p[n];
    // its cloth: where its hips have just been
    const A = p.A * D2R, X = v.x + (sg > 0 ? -1 : 1) * Math.sin(A) * p.L * 0.52, Y = v.y + (v.lift || 0) - PND_HH + Math.cos(A) * p.L * 0.52, H = v.pndH || (v.pndH = { x: X, y: Y, t, vx: 0, vy: 0 }), dt = t - H.t; if (dt > 0.001) { if (dt < 0.2) { const q = Math.min(1, dt * 14); H.vx += ((X - H.x) / dt - H.vx) * q; H.vy += ((Y - H.y) / dt - H.vy) * q; } H.x = X; H.y = Y; H.t = t; }
    p.wx = H.vx / 210 * (sg > 0 ? 1 : -1); p.wy = 1 - H.vy / 210; v.shK = 0; if (v.a6R) { v.a6R.L.length = 0; v.a6R.x = v.x; v.a6R.t = t; } v.pndB = { x: v.x + (sg > 0 ? -1 : 1) * Math.sin(A) * p.L, y: v.y + (v.lift || 0) - PND_HH + Math.cos(A) * p.L, hx: v.x, hy: v.y + (v.lift || 0) - PND_HH };
  },
  art: { tall: 200, camTall: 214, wide: 60, front: 22, mass: 1.3, face: { x: 9, y: -158 }, hurt: (h, p) => ({ A: p.A - 12, hb: p.hb + 13, sb: p.sb + 5, ht: p.ht + 24, fx: p.fx - 16, fy: p.fy - 18 }) } });
// where it goes: its hand's where pndAt says, and the rest hangs from that
ART.pendulum.liftOf = function (p, v, t, a) {
  v.pndW = null; if (!a || a.actor !== v.u || !a.sf || !a.sf.M) return null; const C = jgClock(v, a, t), S = a.sf, z = C.w >= 0 ? a.lastL - a.t0 + C.w : a.done && (a.move.tail || []).length ? Math.min(C.s, a.lastL - a.t0) : C.s, W = pndAt(S, Math.max(0, z)), Q = sfkShift(a, z); W.x += Q.x; W.y += Q.y; W.gy += Q.y; W.z = z; a.pndDz = z - (t - a.t0); v.pndW = W; p.dz = (p.dz || 0) - W.gy; p.fl = W.fl; return { x: W.x - v.u.x, y: W.y + PND_HH - (v.u.y + W.gy) };
};
// its shadow's under the blade, not under its hand, and it swings
ART.pendulum.drawBack = function (q, v, t) {
  const B = v.pndB; if (!B || v.alpha < 0.05 || v.u.down) return; const h = Math.max(0, v.y - B.y - PND_B), k = clamp(1 - h / 260, 0.12, 1), rx = Math.round(25 * (0.55 + 0.45 * k)), ry = Math.max(2, Math.round(rx * 0.24)); q.save(); q.globalAlpha *= 0.5 * k * v.alpha; q.fillStyle = '#04050e'; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2) + (hash2(j, Math.floor(t * 6), 3) - 0.5) * 3); q.fillRect(Math.round(B.x) - w, Math.round(v.y) + j, w * 2 + 1, 1); } q.restore();
};
