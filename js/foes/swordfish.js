'use strict';
// THE SWORDFISH (area 5 act 1, plan 77), drawn. Its moves: swordfish-moves.js. The look is tools/area5looks/commons.js's, on a spine that bends.
// One long hard muscle with a sword on the front of it and an eye the size of a saucer. The head hardly moves; the back half does all the work, and the tail is always a beat late.

const SWF = { back: a5R(['#080c28', '#101c50', '#1c3888', '#3464c0', '#6ca4ec', '#c0e4ff']), belly: a5R(['#34506c', '#6c8ca4', '#a8c4cc', '#dcf0ec', '#ffffff', '#ffffff']), fin: a5R(['#0c0c34', '#241c68', '#44349c', '#7460cc', '#b4a4f4']), bill: a5R(['#101828', '#2c3c5c', '#5c7090', '#a0b4c4', '#e4f4f4']), eyeW: a5R(['#8c9cb4', '#e8f4f4', '#ffffff']), eyeB: a5R(['#04060c', '#04060c']), lid: a5R(['#0c1640', '#1c3888', '#3464c0']) };
// x y: its middle, from the spot it's on. a: which way it points (0 along us, 90 straight down). b1: how far the head is bent on from that, b2: how far the tail is, tl: the fin on the end
// of it on top of that. ro: rolled about its own length (180: on its back). df: the tall fin, 0 folded. pn: how far the long side fin hangs. ey: 1 wide, 2 shut. sp: splinters round its nose
const SWF_B = Object.assign({}, EDG_STAND, { x: 0, y: -24, a: 0, b1: 0, b2: 0, tl: 0, ro: 0, df: 1, pn: 0, ey: 0, sp: 0, cu: 0, lean: 0, tip: 0, drop: 0, nt: 1 });
const SWF_POSES = {};
{
  const P = SWF_POSES, W = (n, o, m) => { P[n] = Object.assign({}, SWF_B, m && P[m], o); };
  W('idle', { y: -17, a: 2, b2: 6 }); W('guard', { x: -12, y: -26, a: -54, b1: 42, b2: -14, tl: -10, ey: 1, pn: 24, df: 1.1 }); W('hurt', { x: -8, y: -21, a: -26, b1: -22, b2: 26, ey: 2, df: 0.3 }); W('daze', { x: 2, y: -31, a: 34, b1: 26, b2: -34, ey: 2, df: 0, cu: 1, pn: 40 });
  W('un', { y: 22, a: 6, b2: 0 }); W('race', { y: -15, a: -2, b2: 0, df: 1.15 }); W('dip', { y: -4, a: -34, b1: 14, b2: 30, df: 0.2 });
  W('leap', { a: -34, b1: 10, b2: -26, tl: -20, df: 0.5, pn: -16 }); W('fly', { a: 8, b1: 0, b2: -6, tl: 4, df: 0.35, pn: -20 }); W('hit', { a: 32, b1: 0, b2: 5, tl: 6, df: 0.15, pn: -26, ey: 1 }); W('arc', { a: 4, b1: 26, b2: 30, tl: 12, df: 0.8 }); W('dive', { a: 58, b1: 14, b2: -20, df: 0.3 }); W('tmb', { a: 40, b1: 46, b2: -56, tl: -20, df: 0.6, ey: 1 });
  // nose in the wood: head down, tail up, and what it does about it
  W('stk', { x: -3, y: -38, a: 53, b1: 15, b2: 56, tl: 20, ro: 180, sp: 1, df: 1, pn: 6 }); W('stkI', { x: -1, y: -36, a: 60, b1: 8, b2: 14, tl: 0, ey: 2, df: 0.5 }, 'stk'); W('stkA', { a: 46, b1: 23, b2: 92, tl: 34, x: -6, y: -37, ey: 1 }, 'stk'); W('stkB', { a: 60, b1: 9, b2: 6, tl: -26, x: -1, y: -39 }, 'stk'); W('pull', { a: 12, b1: 26, b2: -34, tl: -30, ro: 0, y: -34, x: 0, ey: 1, df: 0.4 });
  // straight up, over at the top, straight down
  W('up', { a: -87, b1: 0, b2: 3, df: 0, pn: -26, x: 2 }); W('upH', { a: -86, b1: -4, b2: -10, tl: 6, df: 0.1, ey: 1, x: 2 }); W('upF', { a: -78, b1: 12, b2: 18, tl: 20, df: 0.6, pn: 20 }); W('tn', { a: 6, b1: 48, b2: -42, tl: -24, df: 1, pn: 30 }); W('dn', { a: 86, b1: 4, b2: -8, df: 0.2, pn: -20 });
  // up on its tail with its sword out. The tail fin is flat on the boards; everything above it sways
  W('fnJ', { a: -40, b1: 30, b2: 24, y: -30, df: 0.6 }); W('fnS', { x: -4, y: -27, a: -58, b1: 60, b2: 32, tl: 30, df: 0.5, ey: 0 }); W('fnA', { x: -6, y: -37, a: -70, b1: 62, b2: 22, tl: 36, df: 1, pn: 34 }); W('fnB', { x: -2, y: -35, a: -62, b1: 48, b2: 30, tl: 30 }, 'fnA');
  W('thA', { x: -15, y: -36, a: -84, b1: 80, b2: 6, tl: 40, ey: 1, pn: 50 }, 'fnA'); W('thB', { x: 12, y: -29, a: -28, b1: 30, b2: -16, tl: -4, df: 0.3, pn: -20 }, 'fnA'); W('thB2', { x: 14, y: -28, a: -24, b1: 22, b2: -20, tl: -14, df: 0.5, pn: -10 }, 'fnA');
  W('slA', { x: -10, y: -39, a: -88, b1: -34, b2: 34, tl: 40, ey: 1, pn: 60 }, 'fnA'); W('slB', { x: 8, y: -31, a: -34, b1: 62, b2: -6, tl: 8, df: 0.4, pn: -10 }, 'fnA'); W('slB2', { x: 9, y: -29, a: -26, b1: 76, b2: -14, tl: -4, df: 0.6 }, 'slB');
  W('chA', { x: -12, y: -42, a: -98, b1: -46, b2: 58, tl: 40, ey: 1, df: 1.1, pn: 70 }, 'fnA'); W('chB', { x: 12, y: -28, a: -6, b1: 44, b2: -30, tl: -22, df: 0.3, pn: -24 }, 'fnA'); W('chB2', { x: 13, y: -26, a: 2, b1: 40, b2: -40, tl: -30, df: 0.5 }, 'chB'); W('back', { a: -64, b1: -20, b2: -40, tl: -20, y: -32, df: 0.4 });
  W('arI', { y: -18, a: -20, b1: 10, b2: 10, x: -4 }); W('fa', { x: 0, y: -30, a: -46, b1: -30, b2: 40, ey: 2, df: 0.2 });
}
const swfDir = (c, a, k) => ({ x: c.x + Math.cos(a * D2R) * k, y: c.y + Math.sin(a * D2R) * k });
function swfRig(p) {
  const C = { x: p.x, y: p.y + p.drop }, a = p.a + p.lean * 0.4, H1 = swfDir(C, a + p.b1 * 0.35, 14), H = swfDir(H1, a + p.b1 * 0.75, 13), T1 = swfDir(C, a + p.b2 * 0.25 + 180, 11), T2 = swfDir(T1, a + p.b2 * 0.65 + 180, 12), T3 = swfDir(T2, a + p.b2 + 180, 11), ha = a + p.b1, ta = a + p.b2 + p.tl + p.sw * 1.2;
  return { C, H, T3, ha, ta, B: [H, H1, C, T1, T2, T3], tip: swfDir(H, ha, 29), mid: swfDir(H, ha, 6) };
}
function swfDraw(p, st) {
  prBegin(-96, -112, 96, 44); const R = SWF, G = swfRig(p), S = a5Sp(G.B, 6, true), n = S.length - 1, cu = p.cu > 0.5, W = u => (u < 0.34 ? lerp(3.4, 8.6, Math.sin(u / 0.34 * Math.PI / 2)) : lerp(8.6, 1.7, Math.pow((u - 0.34) / 0.66, 0.9)));
  const at = u => { const i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, A = S[i], B = S[i + 1]; return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), a: Math.atan2(B.y - A.y, B.x - A.x) / D2R }; }, cr = Math.cos(p.ro * D2R), sinS = d => Math.sin((d - p.ro) * D2R), cosS = d => Math.cos((d - p.ro) * D2R);
  // a point off the spine: u how far along, b on toward the tail, up away from the back of it. (the way from head to tail is a; its back is to the right of that)
  const sd = (u, b, up) => { const q = at(u), c = Math.cos(q.a * D2R), s = Math.sin(q.a * D2R); return [q.x + c * b - s * up, q.y + s * b + c * up]; };
  const lock = (L, w, tip = 0.5) => a5Lock(L, w, tip);
  if (!cu) { const t = G.T3, f = castAt(t, G.ta + 180), k = 0.35 + 0.65 * Math.abs(cr); for (const s of [1, -1]) a5Mass(lock([f(-1, 0), f(6, s * 9 * k), f(12, s * 15 * k), f(21, s * 18 * k)], 3.5), R.fin, { dir: (G.ta + 180) * D2R, len: 6, wid: 1.2, grain: 0.2, amb: 0.16, soft: 0 }); }
  // the tall fin behind its head: a sickle, folded right down when it means it
  const hgt = 23 * p.df * cr, w0 = W(0.22) * cr * 0.8; if (Math.abs(hgt) > 2.4) { const q = (b, h) => sd(0.12, b, w0 + h * hgt / 23); a5Mass([['p', a5Sp([[...q(0, -1), 1], q(4, 8), q(10, 18), [...q(19, 23 + 1), 1], q(17, 14), q(19, 6), [...q(25, -1), 1]], 4), 4, 0.6]], R.fin, { dir: G.ha * D2R + 1.2, len: 8, wid: 1.4, grain: 0.2, amb: 0.14 }); for (let i = 0; i < 4; i++) a5Ln([q(4 + i * 4, 0), q(8 + i * 3, 9), q(13 + i * 1.6, 17 - i)], R.fin.t[1]); }
  if (!cu) { a5Mass(lock([sd(0.7, 0, -W(0.7) * cr * 0.8), sd(0.72, 5, -(W(0.72) + 4) * cr), sd(0.72, 9, -(W(0.7) + 8) * cr)], 2.1), R.fin, { grain: 0, soft: 0 }); a5Mass(lock([sd(0.84, 0, W(0.84) * cr * 0.6), sd(0.86, 4, (W(0.86) + 2.6) * cr), sd(0.86, 7, (W(0.86) + 5) * cr)], 1.6), R.fin, { grain: 0, soft: 0 }); }
  // the far side fin
  const pec = d => { const v = W(0.2) * sinS(d), L = castAt({ x: sd(0.2, 0, v)[0], y: sd(0.2, 0, v)[1] }, at(0.2).a + (cr >= 0 ? -1 : 1) * (18 + p.pn)); a5Mass(lock([L(0), L(9, (cr >= 0 ? 1 : -1) * -2), L(18, (cr >= 0 ? 1 : -1) * -1), L(26, (cr >= 0 ? 1 : -1) * 3)], 2.8), R.fin, { dir: at(0.2).a * D2R, len: 6, grain: 0.18, amb: cosS(d) > 0 ? 0.2 : 0.06, soft: 0 }); };
  if (cosS(210) <= 0) pec(210); else if (cosS(-30) <= 0) pec(-30);
  { const m = cu ? 0.62 : 1, Q = S.slice(0, Math.ceil(n * m) + 1), N = n; a5Mass(Q.slice(0, -1).map((q, i) => ['c', q, Q[i + 1], W(i / N), W((i + 1) / N)]), R.back, { dir: at(0.3).a * D2R, len: 8, wid: 1.8, grain: 0.14, amb: 0.14, gain: 0.66 }); }
  a5Recol(R.back, (x, y) => { const [u, v0] = a5cSide(S, x, y), z = clamp(v0 / W(u), -1, 1), ps = Math.asin(z) / D2R + p.ro; return u < 0.88 && Math.sin(ps * D2R) < -0.19 + 0.28 * u ? R.belly : null; });
  for (let u = 0.1; u < (cu ? 0.55 : 0.86); u += 0.028) { const v = W(u) * sinS(14); if (cosS(14) > 0.2 || cosS(166) > 0.2) { const q = sd(u, 0, cosS(14) > 0.2 ? v : W(u) * sinS(166)); a5Dot(q[0], q[1], R.back.t[4]); } }
  // gill, and the long line of where its jaw is
  a5Ln([sd(0.17, 0, -W(0.17) * 0.8), sd(0.15, 0, 0), sd(0.17, 0, W(0.17) * 0.5)], R.back.t[0]);
  { const d = cosS(-30) > cosS(210) ? -30 : 210; if (cosS(d) > 0) pec(d); }
  // the sword: a flat blade, light along one edge
  { const u = castAt(G.H, G.ha), L = p.sp > 0.5 ? 25 : 30; a5Mass([['c', u(-1), u(9), 3, 1.9], ['c', u(9), u(L), 1.9, 0.7]], R.bill, { dir: G.ha * D2R, len: 9, wid: 1, grain: 0.12, amb: 0.2, soft: 0 }); a5Ln([u(2, -0.8), u(L - 3, -0.4)], R.bill.t[4], false); const s = cr >= 0 ? 1 : -1; a5Mass([['c', u(-2, 3 * s), u(5.4, 2.8 * s), 1.7, 0.7]], R.belly, { grain: 0, amb: 0.1, soft: 0 }); }
  // the eye
  { const d = cosS(8) > cosS(172) ? 8 : 172, v = W(0.05) * sinS(d) * 1.05, q = sd(0.05, 0, v), c = { x: q[0], y: q[1] }, u = castAt(c, G.ha); if (cosS(d) > 0.1) { if (p.ey > 1.4) { prPart(); prEll(c, 3.3, 3.3, R.lid); prLine(u(-2.6), u(2.6), R.back.t[0], true); } else { const r = p.ey > 0.5 ? 3.8 : 3.4; prPart(); prEll(c, r, r, R.eyeW); prPart(); prNoRim(); const k = u(0.7, 0.1); prEll(k, p.ey > 0.5 ? 1.7 : 2, p.ey > 0.5 ? 1.7 : 2, R.eyeB); prDot(clbOff(k, 0.6, -1), PK('#ffffff')); if (p.ey < 0.5) { const s = cr >= 0 ? 1 : -1; prLine(u(-3, -3 * s), u(2.6, -3.4 * s), R.back.t[1]); } } } }
  if (p.sp > 0.5) { const o = u0 => { const u = castAt(G.H, G.ha), k = clamp((0.5 - G.H.y) / Math.max(0.2, Math.sin(G.ha * D2R)), 0, 40); return u(k).x + u0; }; for (const [x, a, l, w] of [[-5, -128, 12, 2.4], [-1, -104, 7, 2], [5, -50, 13, 2.6], [3, -74, 7, 2], [9, -24, 9, 1.8], [-9, -156, 8, 1.8]]) { const u = castAt({ x: o(x), y: 2 }, a); a5Mass([['p', [u(0, -w), u(l * 0.7, -w), u(l, w * 0.4), u(l * 0.6, w), u(0, w)], 1.6, 0.6]], A5EWD, { dir: a * D2R, len: 7, wid: 1, grain: 0.34, amb: 0.24, soft: 0 }); } }
}
const swfRail = x => (typeof osRail === 'function' ? osRail(clamp(x, -20, 660)) : 191) - 1;
a5Art('swordfish', SWF_POSES, swfDraw, { rim: '#bcdcff', piv: 24, hitY: 24, stride: 60, smooth: { hold: { a: 0.5 } }, wants: v => swfStuck(v.u), wantPose: () => 'stk',
  live(p, q, k, v, t, M) {
    if (!v) return; v.swfK = k;
    if (swfStuck(v.u)) { v.swfWr = M ? M.want : 1; return; } v.swfWr = 0;
    // along the side of the boat, round and back. Now and then it has a look over the rail
    const c = q % 11, up = smooth(clamp((c - 7) / 0.5, 0, 1)) * (1 - smooth(clamp((c - 9) / 0.4, 0, 1))) * k, w = Math.sin(q * 7); p.b2 += 13 * w * k; p.tl += 12 * Math.sin(q * 7 - 0.9) * k; p.b1 -= 2.4 * w * k;
    if (up > 0) { p.a = lerp(p.a, -58, up); p.b1 = lerp(p.b1, 50, up); p.y = lerp(p.y, -21 + 1.5 * Math.sin(q * 3), up); p.x -= 8 * up; p.ey = up > 0.5 && c < 8 ? 1 : 0; p.b2 = lerp(p.b2, -10, up); }
    v.swfGo = k * (1 - up); v.swfPh = q * 0.55;
  },
  state(v, p, t, a) {
    const S = a && a.sf, u = v.u, s = a ? t - a.t0 : 0, dt = clamp(t - (v.swfT ?? t), 0, 0.1); v.swfT = t; v.shK = 1; p.lean = 0; let mode = swfStuck(u) || u.down ? 0 : 1;
    if (S) {
      const C = jgClock(v, a, t), z = C.w >= 0 && a.done ? a.lastL - a.t0 + C.w : C.s; mode = 0; for (const w of S.W) if (z >= w[0]) mode = w[1]; if (S.home && C.w > S.home.at + (S.home.dur > 0.1 ? S.home.dur * 0.62 : -0.06)) { mode = 1; if (S.home.dur < 0.1) v.alpha = 0; }
      // in the air it points the way it's going
      if (S.go != null && z > S.go + 0.1 && z < (S.stick ? Math.min(S.T, S.stick) : S.T)) { const A = sfkPt(S.P, Math.max(S.go, z - 0.05)), B = sfkPt(S.P, z + 0.04), h = Math.atan2((B.gy - A.gy) * 0.8 - (B.z - A.z), Math.abs(B.x - A.x) + 0.01) / D2R; p.a = lerp(p.a, h, 0.75); }
      const sp = S.spin && z > S.spin[0] && z < S.spin[1] ? S.spin : null; if (sp) { const k = smooth((z - sp[0]) / (sp[1] - sp[0])); p.ro += sp[2] * k; }
      const s2 = S.spin2; if (s2 && z > s2[0] && z < s2[1]) { p.roll = s2[2] * (z - s2[0]) / (s2[1] - s2[0]); p.piv = 26; }
      v.swfEnd = t; v.swfLast = a.id; v.swfOut = !S.stick; v.swfOf = lerp(v.swfOf || 0, 0, Math.min(1, dt * 12)); if (s < 0.4) v.x += Math.round(v.swfOf);
    } else if (!u.down && mode === 1) {
      // (off the far side and round the back of the boat: the fin comes in from the left)
      const back = v.swfOut && (v.swfLast === 'swfOver' || v.swfLast === 'swfJelly') ? clamp((t - v.swfEnd) / 1.5, 0, 1) : 1, hold = v.swfGo || 0; const X = 44 * Math.sin(v.swfPh || 0), D = Math.cos(v.swfPh || 0), dip = clamp(1 - Math.abs(D) * 2.6, 0, 1);
      if (back < 1) { v.x = Math.round(lerp(-70, u.x, 1 - Math.pow(1 - back, 1.5))); p.fl = 0; p.y = lerp(SWF_POSES.race.y, p.y, back); v.swfOf = 0; if (back < 0.02) p.hid = 1; }
      else { v.swfOf = lerp(v.swfOf || 0, X * hold, Math.min(1, dt * 5)); v.x += Math.round(v.swfOf); if (hold > 0.3) { p.fl = D > 0 ? 0 : 1; p.y += 24 * dip * hold; } }
    }
    const ar = !a && View.F && View.F.arrive ? t - View.F.arrive[u.id] : -1; if (ar >= 0.92 && ar < 2.3) p.fl = 0; if (!a && !u.down) v.flip = p.fl > 0.5;
    if (mode === 1) { const ry = swfRail(v.x), air = v.lift < -16; v.lift += Math.round(ry - (u.y - 21)); if (p.cu < 0.5 && !air) v.clipY = ry; v.shK = 0; } else if (mode === 2) { v.clipY = v.y + 2; v.shK = 0; }
    v.swfM = mode; if (mode) v.stir = null;          // (js/stir.js: no dust off the planks from something that's in the water)
    if (!a && !u.down && swfStuck(u) && (v.swfWr ?? 1) < 0.98 && !(v.fallT != null)) { const B = SWF_POSES.stk; for (const n in B) if (typeof B[n] === 'number' && !['fl', 'tm', 'sw', 'wk', 'wg', 'ey'].includes(n)) p[n] = B[n]; }          // (it stays the way it landed)
    if (v.swfWr > 0 && !a) { const w = Math.floor(t * 0.8) % 3 === 2 ? 0.2 : 1, z = v.swfWr * w; p.b2 += 40 * Math.sin(t * 13) * z; p.tl += 30 * Math.sin(t * 13 - 1) * z; p.a += 5 * Math.sin(t * 13 + 0.6) * z; p.x += 1.6 * Math.sin(t * 13) * z; }
    if (S && S.stick && a.done) { const w = t - a.lastL - (S.stick - (a.lastL - a.t0)); if (w > 0 && w < 0.7) { const q = Math.exp(-w * 5) * Math.sin(w * 60); p.b2 += 34 * q; p.tl += 26 * q; } }
    if (v.alpha > 0) { v.swfTp = jgWorld(v, p, swfRig(p).tip); v.swfMd = jgWorld(v, p, swfRig(p).mid); v.swfTl = jgWorld(v, p, swfRig(p).T3); }
  },
  // (2026-12-25, "swordfish is blocked by the names") its name is under it, on the planks: over its head it lay right across it each time it looked over the rail, and slid onto a Boarder next to it
  art: { tagFoot: true, tall: 60, wide: 70, front: 26, mass: 1, camTall: 96, face: { x: 10, y: -24 }, hitX: 0, hurt: (h, p) => ({ a: p.a - 18, b1: p.b1 - 14, b2: p.b2 + 24, x: p.x - 5, ey: 2, df: 0.3 }) } });
