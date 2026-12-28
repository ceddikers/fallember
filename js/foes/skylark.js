'use strict';
// THE SKYLARK (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Her body: paint, what hangs off her, how she stays up. The poses are in skylark-moves.js (LRK_PO). Names of its own start with lrk.
const LRK_R = { ar: a5R(['#141024', '#2c2440', '#54445c', '#8c7470', '#ccb090', '#fff0cc']), arF: a5R(['#0e0c1c', '#1e1a32', '#383048', '#5c4c5c', '#8c7874']), cl: a5R(['#100a20', '#241a3c', '#402e5c', '#684c80', '#a484a8']), wh: a5R(['#5c6898', '#a4b0cc', '#e4e4e4', '#fffcf0', '#ffffff', '#ffffff']), whF: a5R(['#3c4878', '#7480ac', '#acb4cc', '#dcdcd8', '#fff8e8']), gd: a5R(['#5c3410', '#b07428', '#f0b850', '#ffeca8', '#ffffff']), sk: a5R(['#381c1c', '#7c4438', '#bc8064', '#ecbc94', '#fff0d4']), hr: a5R(['#1c0c0c', '#4c2418', '#844428', '#c07840', '#f8c078']), st: a5R(['#2c3860', '#6478a0', '#b0c4d8', '#f0f4f0', '#ffffff', '#ffffff']), stF: a5R(['#1c2444', '#404f78', '#7488a8', '#b4c4cc', '#f0f4ec']), face: a5Pal({ a: '#4c2420', s: '#94543c', S: '#d09470', T: '#ffdcb0', b: '#6c3818', k: '#140c18', i: '#ffd060', w: '#ffffff', q: '#c07858' }) };
const LRK_EYE = ['open', 'hard', 'shut', 'open'];
// what hangs off her: points, how far apart, how heavy, the wind, and how it flaps (tduRope, js/foes/theduel.js). ta tb tc the tails of her coat, hair, rib the ribbon under the spear's head
const LRK_ROPE = { ta: [6, 11.4, 640, 760, 700, 6.4, 8.4], tb: [6, 13, 660, 720, 640, 5.8, 8.4], tc: [5, 11, 680, 700, 620, 7, 8.4], hair: [6, 7.4, 470, 760, 520, 7.6, 7.6], rib: [5, 9.6, 420, 900, 900, 9, 7.4] };
// which way her head points on the page. She looks where she's going, not where her body's pointing
const lrkLook = p => { const r = ((p.ro + 180) % 360 + 360) % 360 - 180, a = r > 0 ? 23 * r * r / 18225 : 0.35 * r, b = r - 80 - 24 * Math.max(0, Math.cos((r - 135) * D2R)), k = clamp(p.fo || 0, 0, 1); return lerp(a, b, k) + (p.tip || 0) * (1 - 0.6 * k); };
// her bones, round her own place on the ground, facing right
function lrkRig(p) {
  const L = LRK_L, a = p.ro * D2R, c = Math.cos(a), s = Math.sin(a), B = (x, y) => ({ x: p.hx + x * c - y * s, y: p.hy + x * s + y * c }), q = p.cl * D2R, qc = Math.cos(q), qs = Math.sin(q), C = (x, y) => B(p.cx + x * qc - y * qs, p.cy + x * qs + y * qc), tw = clamp(p.tw, -1, 1), G = { B, C, tw, ro: p.ro };
  G.sR = C(tw * 7.4, -9); G.sL = C(-tw * 6.6, -9.8); G.hipN = B(tw * 3.8, 0); G.hipF = B(-tw * 3.4, 0); G.U = castAt(B(p.rx, p.ry), p.sa + p.ro); G.an = p.sa + p.ro;
  [G.eR, G.hR] = a5Ik(G.sR, B(p.rx, p.ry), L.ua, L.fa, p.er >= 0 ? 1 : -1); [G.eL, G.hL] = a5Ik(G.sL, p.two > 0.5 ? G.U(p.lo) : B(p.lx, p.ly), L.ua, L.fa, p.el >= 0 ? 1 : -1); [G.kF, G.aF] = a5Ik(G.hipF, B(p.ax, p.ay - 4), L.th, L.ca, -1); [G.kN, G.aN] = a5Ik(G.hipN, B(p.bx, p.by - 4), L.th, L.ca, -1);
  G.hw = lrkLook(p); { const n = C(0.4, -13), z = (p.ro + (G.hw - p.ro) * 0.45) * D2R; G.n = n; G.hd = { x: n.x + Math.sin(z) * 8.8 + 1.6 * Math.cos(z), y: n.y - Math.cos(z) * 8.8 + 1.6 * Math.sin(z) }; } G.f = clbFrame({ x: G.hd.x, y: G.hd.y }, G.hw); return G;
}
const lrkRoots = (p, G) => ({ ta: G.B(-7, -4), tb: G.B(-2, -3), tc: G.B(5, -3), hair: G.f(-8, 5), rib: G.U(p.gr - 48, 3) });
// one of the wings on her helmet: o where it starts. The long feathers go under the middle ones, and those under the short ones
function lrkWing(o, p, hw, far) {
  const R = far ? LRK_R.whF : LRK_R.wh, wo = clamp(p.wo, 0, 1.1), sc = far ? 0.9 : 1, sg = far ? 0.76 : 1, A = hw + 202 + p.wa * (far ? 0.86 : 1) + (far ? 6 + 22 * wo * wo : 0), b = p.wb || 0, sp = (d0, d1, k) => lerp(16 + 13 * k, d0 + d1 * k, wo) * sg, ln = lerp(0.46, 1, wo), at = (l, d) => castAt(o, A + d)(l * sc), F = (P, w, tip, amb, len) => a5Mass(a5Lock(P, w, tip, 2), R, { dir: (A + 50) * D2R, len, wid: 1.1, grain: 0.13, amb });
  for (let i = 0; i < 11; i++) { const k = i / 10, l = (74 - 44 * k) * ln, d = sp(34, 40, k); F([at(4, sp(20, 0, 0)), at(l * 0.5, d + 5), at(l * 0.8, d + 1 + b * 0.5), at(l, d - 5 + b)], 3.5 * sc, 0.6, (far ? -0.02 : 0.06) + 0.12 * hash2(i, 2, 63), 16); }
  for (let i = 0; i < 8; i++) { const k = i / 7, l = (42 - 18 * k) * ln, d = sp(34, 44, k); F([at(3, sp(24, 0, 0)), at(l * 0.6, d + 4), at(l, d + b * 0.3)], 3.3 * sc, 0.8, (far ? 0.06 : 0.18) + 0.1 * hash2(i, 3, 63), 8); }
  for (let i = 0; i < 5; i++) { const d = sp(36, 44, i / 4); F([at(2, sp(30, 0, 0)), at(10, d), at(19 * Math.max(0.7, ln), d)], 3 * sc, 1, far ? 0.14 : 0.3, 5); }
}
// the spear. There's a slot in the head of it, and that's what sings. gr: how much of it's in front of her hand. cut: none of it below there (it's in the ground)
function lrkSpear(U, an, gr, cut) {
  const R = LRK_R, e = gr, b = gr - LRK_L.all, at = (a, x) => U(e + a, x), y1 = PR.h; if (cut != null) { const o = U(0), dy = U(1).y - o.y; if (dy > 0.05) { const k = (cut - o.y) / dy; a5Mass([['c', U(b), U(Math.min(e - 42, k)), 1.7, 1.7]], R.gd, { dir: an * D2R, len: 9, grain: 0.12, soft: 0, amb: 0.1 }); if (k > e - 46) { a5Mass([['c', at(-47, -6.4), at(-47, 6.4), 1.8, 1.8]], R.gd, { grain: 0, soft: 0, amb: 0.2 }); prPart(); const w = z => clamp(z < 8 ? 2.4 + z * 0.62 : 7.4 * (1 - (z - 8) / 38), 0, 7.4), m = k - e + 46; if (m > 1) prPoly([at(-46, -2.4), at(-46 + Math.min(8, m), -w(Math.min(8, m))), at(-46 + m, -w(m)), at(-46 + m, w(m)), at(-46 + Math.min(8, m), w(Math.min(8, m))), at(-46, 2.4)], R.st, 0.8); } return; } } void y1;
  a5Mass([['c', U(b), at(-42, 0), 1.7, 1.7], ['c', U(b - 1), U(b + 3), 2.3, 2]], R.gd, { dir: an * D2R, len: 9, grain: 0.12, soft: 0, amb: 0.1 }); prPart(); prPoly([at(-46, -2.4), at(-38, -7.4), at(0, 0), at(-38, 7.4), at(-46, 2.4)], R.st, 0.8); prLine(at(-34, 0.4), at(-14, 0.4), PK('#1c2c5c')); prLine(at(-34, -0.6), at(-14, -0.6), PK('#1c2c5c')); prLine(at(-38, -7), at(-1, 0), R.st.t[5]); a5Mass([['c', at(-47, -6.4), at(-47, 6.4), 1.8, 1.8]], R.gd, { grain: 0, soft: 0, amb: 0.2 });
}
const lrkFoot = (k, a, t, R, far) => { const z = Math.atan2(a.y - k.y, a.x - k.x) / D2R - 90 + t, f = clbFrame({ x: a.x, y: a.y }, z), s = castAt(a, Math.atan2(a.y - k.y, a.x - k.x) / D2R); a5Mass([['c', clbMix(k, a, 0.34), s(1), far ? 3.7 : 4.1, far ? 2.8 : 3], ['c', f(-1.6, 2), f(8.6, 3.2), far ? 2.6 : 2.9, 1.5]], R, { dir: 1.4, len: 9, grain: 0.05, soft: 0.6, amb: far ? 0 : 0.05 }); };
function lrkPaint(p, st) {
  const R = LRK_R, G = lrkRig(p), { B, C, f, hd, U, an } = G, v = st && st.a5V, PT = a5ePt; let S = v && v.lkR; if (!S) { S = {}; const Q = lrkRoots(p, G); let i = 0; for (const k in Q) { const e = {}; tduRope(e, LRK_ROPE[k], Q[k].x, Q[k].y, p.gk > 0.5 ? 0 : 200, 5, 0.016, i++, 0.8); S[k] = e.P.map(q => ({ x: q[0], y: q[1] })); } }
  const wN = f(-2.6, -9.7), wF = f(1.6, -10.4), r = 80 * lerp(0.5, 1, clamp(p.wo, 0, 1)) + 4, bt = U(p.gr - LRK_L.all), tp = U(p.gr); let a = Math.min(wN.x - r, bt.x, tp.x, G.aF.x - 12, G.aN.x - 12, G.eR.x, G.eL.x, G.hL.x) - 6, b = Math.max(wN.x + r * 0.7, bt.x, tp.x, G.aF.x + 12, G.aN.x + 12, G.hL.x) + 6, c = Math.min(wN.y - r, bt.y, tp.y, G.aF.y - 10, G.aN.y - 10) - 6, d = Math.max(wN.y + r * (G.hw < -60 || G.hw > 60 || p.wa < -40 ? 1 : 0.3), bt.y, tp.y, G.aF.y + 12, G.aN.y + 12, 6) + 6;
  for (const k in S) for (const q of S[k]) { a = Math.min(a, q.x - 9); b = Math.max(b, q.x + 9); c = Math.min(c, q.y - 9); d = Math.max(d, q.y + 9); } a = clamp(Math.floor(a), -218, -20); b = clamp(Math.ceil(b), 20, 218); c = clamp(Math.floor(c), -290, -40); d = clamp(Math.ceil(d), 8, 146); if (p.bu > 0.5) d = Math.min(d, 9); prBegin(a, c, b, d);
  const sp = () => lrkSpear(U, an, p.gr, p.bu > 0.5 ? 1 : null), rib = () => { if (p.bu < 0.5) a5Mass(a5Lock(S.rib, 2.6, 0.5, 3), R.cl, { dir: 0.6, len: 8, grain: 0.24, amb: 0.16 }); }, front = p.zf > 0.5, D = P => Math.atan2(P[3].y - P[0].y, P[3].x - P[0].x);
  // long tails to the coat, the way a bird's is
  a5Mass(a5Lock(S.tb, 6, 0.7, 3), R.arF, { dir: D(S.tb), len: 18, wid: 1.8, grain: 0.22, amb: 0.04 }); a5Mass(a5Lock(S.ta, 5.6, 0.6, 3), R.cl, { dir: D(S.ta), len: 18, wid: 1.8, grain: 0.22, amb: 0.06 });
  lrkWing(wF, p, G.hw, 1);
  // the far leg and the far arm
  a5eTrouser(G.hipF, G.kF, G.aF, 5.9, R.arF, { k: 0.7, r2: 0.62, m: { amb: 0.06 } }); lrkFoot(G.kF, G.aF, p.ta, R.stF, 1); a5Mass(a5Lock(S.tc, 5.2, 0.6, 3), R.cl, { dir: D(S.tc), len: 18, wid: 1.8, grain: 0.22, amb: 0.02 });
  a5eSleeve(G.sL, G.eL, G.hL, 4.6, R.arF, { k: 0.6, m: { amb: 0.04 } }); a5Mass([['c', clbMix(G.eL, G.hL, 0.24), clbMix(G.eL, G.hL, 0.86), 3.7, 2.8]], R.stF, { grain: 0.04, soft: 0, amb: 0 }); if (p.two > 0.5) a5Palm(G.hL, an, R.stF, 0.9); else a5Palm(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R, R.stF, 1);
  if (!front) { rib(); sp(); }
  // the near leg, and her: a brown coat with a lark's flecks
  a5eTrouser(G.hipN, G.kN, G.aN, 6.5, R.ar, { k: 0.7, r2: 0.6, m: { amb: 0.12 } }); lrkFoot(G.kN, G.aN, p.tb, R.st, 0);
  { const kF = clbMix(G.hipF, G.kF, 0.86), kN = clbMix(G.hipN, G.kN, 0.86), u = B(1, 0), o = B(0, 0), nx = u.x - o.x, ny = u.y - o.y, side = q => (q.x - o.x) * nx + (q.y - o.y) * ny, fr = side(kF) > side(kN) ? kF : kN, bk = fr === kF ? kN : kF, off = (q, x, y) => ({ x: q.x + nx * x - ny * y, y: q.y + ny * x + nx * y });
    a5Mass([['p', a5Sp([PT(C(-5, -13)), PT(C(-8.8, -2)), PT(B(-6.4, -9)), PT(B(-8.4, 1)), PT(off(bk, -8.4, 3), 1), PT(off(clbMix(bk, fr, 0.5), 0, -3)), PT(off(fr, 8, 3), 1), PT(B(8.4, 1)), PT(B(6.6, -9)), PT(C(8.8, -2)), PT(C(6, -13))], 6), 7, 0.9]], R.ar, { dir: (p.ro + 90) * D2R, len: 12, wid: 1.7, grain: 0.3, amb: 0.1, folds: [{ p: [C(-3, -8), B(-2, -6), off(bk, -2, 0)], w: 2.8, d: 0.32 }, { p: [C(5, -4), B(3, -4), off(fr, 2, 0)], w: 2.6, d: 0.28 }] });
    for (let i = 0; i < 20; i++) { const h = k => hash2(i, k, 61), q = i < 8 ? C(-6 + 12 * h(1), 6 + 9 * h(2)) : clbMix(B(-6 + 12 * h(1), 0), off(h(1) < 0.5 ? bk : fr, -5 + 10 * h(4), 0), h(2) * 0.9); a5Ln([q, clbOff(q, ny * -2.2, nx * 2.2)], R.ar.t[h(3) > 0.5 ? 0 : 4]); } }
  a5Mass([['p', a5Sp([PT(C(-6.4, -13.6)), PT(C(-9.6, -6)), PT(C(-8, 3)), PT(C(0, 6.4)), PT(C(8, 3)), PT(C(9.6, -6)), PT(C(6.4, -13.6))], 5), 5, 1]], R.st, { dir: (p.ro - 60) * D2R, grain: 0.05, amb: 0.02, folds: [{ p: [C(1.6, -12), C(2, -3), C(0.6, 5)], w: 1.8, d: 0.26 }] }); prPart(); prCap(B(-7, -6), B(7.4, -6), 2, 2, R.gd);
  if (front) { rib(); sp(); }
  // head: long hair out of a helmet, and the wings on that
  { const H = S.hair, w = 3.6; a5Mass([...a5Lock(H, w, 0.5, 3), ...a5Lock(tduBeside(tduCut(H, 0.92), u => 0.8 + 3.6 * Math.sin(Math.PI * Math.min(1, u))), 2.7, 0.5, 3), ...a5Lock(tduBeside(tduCut(H, 0.78), u => -0.6 - 3.2 * Math.sin(Math.PI * Math.min(1, u))), 2.5, 0.5, 3)], R.hr, { dir: D(H), len: 12, wid: 1.05, grain: 0.42, amb: 0.14 }); }
  a5Mass([['c', G.n, clbMix(G.n, hd, 0.6), 3, 2.8]], R.sk, { grain: 0, amb: 0 }); a5eFace(hd, R.face, LRK_EYE[Math.round(p.eye)] || 'open', G.hw);
  a5Mass([['p', a5Sp([PT(f(-8, 5)), PT(f(-9.6, -4)), PT(f(-5, -11.6)), PT(f(2, -12)), PT(f(9, -7)), PT(f(10.6, -3), 1), PT(f(4, -4.6)), PT(f(-2, -4)), PT(f(-3, 5))], 5), 5, 1]], R.st, { grain: 0.04, amb: 0.02 }); a5Ln([f(-9, -4), f(-2, -5), f(10, -3.4)], R.gd.t[2]); a5Ln([f(0, -12), f(4, -8)], R.gd.t[2]);
  lrkWing(wN, p, G.hw, 0);
  // the near arm, in steel
  if (p.two > 0.5) a5Grip(G.hL, an, R.stF, 0.9); a5eSleeve(G.sR, G.eR, G.hR, 4.9, R.ar, { k: 0.56, m: { amb: 0.16 } }); a5Mass([['c', clbMix(G.eR, G.hR, 0.16), clbMix(G.eR, G.hR, 0.84), 4, 3]], R.st, { grain: 0.04, soft: 0, amb: 0.04 }); a5Mass([['c', G.sR, C(G.tw * 7.4 + 1.4, -4.4), 6, 4.6]], R.st, { grain: 0.04, amb: 0.06 }); a5Palm(G.hR, an, R.st, 0.9); a5Grip(G.hR, an, R.st, 1);
}
// ================================================================ how she stays up
const lrkCalm = () => typeof reducedMotion === 'function' ? reducedMotion() : tduCalm();
// a point round her own feet, on the stage
const lrkOnStage = (v, q) => ({ x: v.x + (v.flip ? -q.x : q.x), y: v.y + (v.lift || 0) + q.y });
function lrkAlive(v, p, t, a) {
  const F = View.F, u = v.u; let S = v.lkS; if (!S || S.F !== F || t < S.t - 0.3) S = v.lkS = { F, t, z: LRK_H[u.lkUp || 0], vz: 0, ro: p.ro, R: {}, x: v.x, y: v.y, l: 0, bt: 0, dip: 0, sp: 0 }; const dt = clamp(t - S.t, 0, 0.05); S.t = t;
  // how high. In a move of hers the move says; the rest of the time it's how far up she's got. And if somebody's broken her she drops
  const mine = a && a.actor === u && a.sf && a.sf.H1 != null, want = u.down || u.broken ? 0 : LRK_H[u.lkUp || 0];
  if (mine) { S.z = Math.max(0, -(v.lift || 0)); S.vz = 0; S.fall = 0; } else { if (want < S.z - 1 && (want === 0)) { S.vz += 900 * dt; S.fall = 1; S.z -= S.vz * dt; if (S.z <= want) { S.z = want; if (S.vz > 90) { S.land = t; } S.vz = 0; S.fall = 0; } } else { S.fall = 0; S.vz = 0; S.z += (want - S.z) * (1 - Math.exp(-7 * dt)); } }
  { const q = typeof lrkDip === 'function' ? lrkDip(F, u, t) : 0; S.dip += (q - S.dip) * (1 - Math.exp(-13 * dt)); if (!mine) v.lift = (v.lift || 0) - Math.round(S.z * (1 - S.dip)); }
  // which way she's lying: along the way she's going, or how the pose says
  const calm = lrkCalm(), Y = v.y + (v.lift || 0), dx = (v.x - S.x) * (v.flip ? -1 : 1), dy = Y - S.y, d = Math.hypot(dx, dy), jump = d > 90; if (dt > 0) S.sp = S.sp * 0.6 + 0.4 * (jump ? 0 : d / dt);
  if (!jump && d > 1.2 && dt > 0) { const w = Math.atan2(dx, -dy) / D2R, q = S.wy == null ? w : S.wy + (((w - S.wy + 180) % 360 + 360) % 360 - 180) * Math.min(1, dt * 26); S.wy = q; } if (v.flip !== S.fl) { S.fl = v.flip; S.wy = S.wy == null ? null : -S.wy; S.ro = calm ? S.ro : S.ro; }
  { const fo = calm ? 0 : clamp(p.fo || 0, 0, 1), own = p.ro, near = (x, to) => to + (((x - to + 180) % 360 + 360) % 360 - 180), go = S.wy == null ? own : near(S.wy, own); const T = own + (go - own) * fo; if (fo > 0.02 || Math.abs(near(S.ro, T) - T) > 24) { const c = near(T, S.ro); S.ro += (c - S.ro) * (1 - Math.exp(-dt * (fo > 0.5 ? 34 : 22))); } else S.ro = T; if (dt === 0) S.ro = T; p.ro = calm ? own : S.ro; if (calm) p.fo = 0; }
  // the wings. Hanging there it's beat after beat, on her way somewhere they're out and still
  const up = clamp(S.z / 14, 0, 1) * (p.gk > 0.5 ? 0 : 1), fast = clamp((S.sp - 90) / 200, 0, 1), hz = calm ? 1.2 : lerp(3.3, 4.6, fast); S.bt += dt * hz * TAU; const amp = up * lerp(calm ? 6 : 17, 5, fast) * clamp(p.wo * 1.2 - 0.2, 0, 1), sn = Math.sin(S.bt); p.wa += amp * sn; p.wb = -amp * 0.9 * Math.cos(S.bt) - 8 * fast; S.sn = sn * amp / 17; if (!(p.fo > 0.5)) p.hy -= 1.4 * up * Math.sin(S.bt - 0.9) * (1 - fast) * (calm ? 0.3 : 1);
  for (const k of ['two', 'bu', 'zf', 'gk']) p[k] = p[k] > 0.5 ? 1 : 0; p.eye = Math.round(p.eye || 0); p.er = p.er >= 0 ? 1 : -1; p.el = p.el >= 0 ? 1 : -1;
  // what hangs off her
  const G = lrkRig(p), Q = lrkRoots(p, G), RP = {}, ws = v.flip ? -0.42 : 0.7; let i = 0; for (const k in Q) { const R = S.R[k] || (S.R[k] = {}), q = lrkOnStage(v, Q[k]); if (R.P && (jump || Math.hypot(q.x - R.P[0][0], q.y - R.P[0][1]) > 70)) { const ox = q.x - R.P[0][0], oy = q.y - R.P[0][1]; for (const e of R.P) { e[0] += ox; e[1] += oy; } } tduRope(R, LRK_ROPE[k], q.x, q.y, v.y + 2, t, dt, i++, ws); RP[k] = R.P.map(e => ({ x: (e[0] - v.x) * (v.flip ? -1 : 1), y: e[1] - v.y - (v.lift || 0) })); }
  v.lkR = RP; S.x = v.x; S.y = Y; S.G = G; v.lkTip = lrkOnStage(v, G.U(p.gr)); v.lkNk = lrkOnStage(v, G.U(p.gr - 26)); v.lkC = lrkOnStage(v, G.C(0, 0)); v.lkAn = v.flip ? 180 - G.an : G.an; return S;
}
{ const D = { bu: 0, zf: 1, gk: 0, wb: 0 }; for (const n in LRK_PO) { const p = LRK_PO[n]; for (const k in D) if (p[k] == null) p[k] = D[k]; } const on = (k, x, ...L) => { for (const n of L) LRK_PO[n][k] = x; };
  on('zf', 0, 'fly', 'dive', 'fold', 'up', 'low', 'dvS', 'hid', 'st0a', 'st0b', 'st1a', 'st1b', 'st2a', 'st2b'); on('gk', 1, 'gnd', 'gn2', 'gGd', 'gHu', 'daze', 'rA', 'rB', 'slam', 'kne', 'lis', 'nest', 'sit'); on('bu', 1, 'slam', 'kne', 'lis'); }
a6Art('skylark', 3, LRK_PO, lrkPaint, { piv: 50, hitY: 54, hitX: 0, hz: 30, stride: 46, lit: { dim: 0.05, wash: 0.3 }, smooth: { hold: { tip: 0.6, cl: 0.4 } },
  state(v, p, t, a) {
    const S = lrkAlive(v, p, t, a), Q = a && a.actor === v.u && a.sf; if (S.sp > 260 && v.st) v.st.a5T = -9; void Q; if (typeof lrkEach === 'function') lrkEach(v, p, View.F, t, a, S);
  },
  art: { tall: 108, wide: 70, front: 32, mass: 0.8, camTall: 112, face: { x: 4, y: -99, size: 32 }, shoulder: () => ({ x: 0, y: -80 }), hurt: (q, p) => { const Q = LRK_PO[p.gk > 0.5 ? 'gHu' : 'hurt'], o = {}; for (const k of ['ro', 'cx', 'cl', 'tip', 'rx', 'ry', 'sa', 'ax', 'bx', 'wa', 'wo', 'eye']) if (k in p) o[k] = k === 'eye' ? 2 : p[k] + (Q[k] - p[k]) * (k === 'sa' ? 0.5 : 0.9); return o; },
    // hanging there; on the ground; somebody's coming for her; and down
    idle(p, t, id, c) {
      const v = c && c.edgV, u = v && v.u, S = v && v.lkS, M = clbMind(v, t, c, false), q = t + id * 1.7, K = lrkKeys, air = S ? (S.z > 5 || (u && u.lkUp > 0 && !u.broken)) : true, g = v ? (v.lkG = clamp((v.lkG == null ? (air ? 0 : 1) : v.lkG) + (air ? -1 : 1) * clamp(t - (v.lkGt || t), 0, 0.05) * 5, 0, 1)) : 0; if (v) v.lkGt = t; if (g > 0) clbMixIn(p, LRK_PO.gnd, smooth(g), K); p.gk = g > 0.5 ? 1 : 0; p.zf = 1;
      const k = (1 - M.aim) * (1 - M.dz), L = 6.4, n = Math.floor(q / L), z = q - n * L, on = hash2(n, 3, 21) > 0.24, e = on ? smooth(clamp((z - 2.6) / 0.7, 0, 1)) * (1 - smooth(clamp((z - 5) / 0.8, 0, 1))) : 0; clbMixIn(p, LRK_PO[g > 0.5 ? 'gn2' : 'idl2'], e * k, K);
      const s = Math.sin(q * 1.3); p.cy += 0.5 * s * k; p.cl += 0.9 * Math.sin(q * 0.8) * k; p.tip += 1.8 * Math.sin(q * 0.62) * k; if (g < 0.5) { p.hy += 2.6 * Math.sin(q * 1.05) * (1 - M.dz); p.hx += 1.6 * Math.sin(q * 0.57) * k; p.ro += 1.6 * Math.sin(q * 0.57 + 1) * k; p.sa += 2.2 * Math.sin(q * 1.05 - 0.7) * k; p.ax += 1.6 * Math.sin(q * 1.05 - 1.2) * k; p.bx += 1.4 * Math.sin(q * 1.05 - 0.5) * k; } else p.wo += 0.06 * Math.max(0, Math.sin(q * 0.9)) * k;
      clbMixIn(p, LRK_PO[g > 0.5 ? 'gGd' : 'guard'], M.aim, K); if (S && S.fall && S.z > 5) clbMixIn(p, LRK_PO.hurt, clamp(S.vz / 120, 0, 1), K); else if (M.dz > 0) { clbMixIn(p, LRK_PO.daze, M.dz, K); p.cl += 2.4 * Math.sin(t * 1.7) * M.dz; p.tip += 4 * Math.sin(t * 1.7 - 0.5) * M.dz; p.gk = 1; }
    } } });
const lrkKeys = Object.keys(LRK_PO.guard).filter(n => typeof LRK_PO.guard[n] === 'number' && !['wk', 'wg', 'hid', 'roll', 'piv', 'fl', 'gk', 'jy'].includes(n));
