'use strict';
// THE LOOSE CANNON (area 5 act 1, plan 77), drawn. What it does: loosecannon-moves.js. The look is tools/area5looks/commons.js's, on wheels that go round.
// Nothing on it bends. It's all in where the weight is: nose down when it's stopped by something, tail down when it's thrown back, and the ropes are always late.
const LCN = { iron: a5R(['#06080e', '#141a26', '#28323f', '#465464', '#7c90a0', '#c8d8dc']), red: a5R(['#2c0a0c', '#641818', '#a03024', '#d85c3c', '#ff9c6c']), redF: a5R(['#1c080c', '#401216', '#682420', '#8c4030']), rope: a5R(['#4c3420', '#8c6c44', '#ccac74', '#f4dca4', '#fffce0']) };
// rk: how far it's tipped (+ nose down, over the front wheels; - tail down, over the back ones). ek: the gun on its carriage (- up). rc: the gun kicked back. ry: ropes out behind (1), or
// in front (-1). oy: off the floor (-). sh: shaking. sp: speed lines. yw: half turned (1 is end on). wa: how far the wheels have gone round. fz: fuse left, 0 to 1 (0: none lit)
const LCN_B = Object.assign({}, EDG_STAND, { rk: 2, ek: 0, rc: 0, ry: 0, oy: 0, sh: 0, sp: 0, yw: 0, wa: 0, fz: 0, x: 0, lean: 0, tip: 0, drop: 0, r1: 0, r2: 0, nt: 1 }), LCN_POSES = {};
{
  const P = LCN_POSES, W = (n, o, m) => { P[n] = Object.assign({}, LCN_B, m && P[m], o); };
  W('idle', {}); W('guard', { rk: -5, ek: -5, x: -4, sh: 0.4 }); W('low', { rk: 4 }); W('hurt', { rk: -11, ek: 4, x: -7, oy: -2, ry: -0.7 }); W('daze', { rk: 5, ek: 13, x: 2 });
  W('sh', { rk: 1, sh: 0.8 }); W('crp', { rk: 6, x: 2, ry: 0.25 }); W('stp', { rk: -6, ek: 3, x: -2, ry: -0.3 }); W('stl', { rk: 1 }); W('run', { rk: 9, ek: -3, x: 3, ry: 1, sp: 1 }); W('upS', { rk: -27, ek: -4, ry: 0.8, sp: 1 }); W('air', { rk: 13, ry: 1, sp: 0.4 });
  W('bmp', { rk: 21, ek: 8, rc: -3, x: 7, ry: -0.6 }); W('crpB', { rk: -4, x: -2, ry: -0.3 }); W('stpB', { rk: 5, ek: -3, x: 2, ry: 0.4 }); W('runB', { rk: -7, ek: 3, x: -3, ry: -1, sp: -1 }); W('bmpB', { rk: -20, ek: -6, rc: 3, x: -7, ry: 0.6 });
  W('rr', { rk: -34, ek: -8, x: -4, ry: -0.9 }); W('lnd', { rk: 9, ek: 11, x: 2, ry: 0.4 }); W('jlt', { rk: -8, ek: 5, oy: -3 });
  W('aim', { rk: 0, ek: -5, x: 3, sh: 0.3 }); W('aim2', { rk: 1, ek: -7, x: 5, sh: 1 }); W('fir', { rk: -21, ek: -9, rc: 14, x: -5, ry: 0.9 }); W('ovr', { rk: 40, ek: 6, ry: 0.5 });
}
const lcnFrame = p => { const tl = p.rk + p.lean + p.tip, pv = tl > 0 ? 18 : -21, f = clbFrame({ x: pv + p.x, y: p.oy + p.drop }, tl), c = Math.cos(p.yw * Math.PI / 2), s = Math.sin(p.yw * Math.PI / 2); return { o: (x, y, d = 0) => { const q = f(x - pv, y); return { x: (q.x - p.x) * c + p.x + d * 13 * s, y: q.y }; }, tl, c, s }; };
function lcnGun(p, G) { const c = G.o(0, -36), A = 4 + G.tl + p.ek, u0 = castAt(c, A), u = (k, r = 0) => { const q = u0(k - p.rc, r); return { x: (q.x - c.x) * G.c + c.x, y: q.y }; }; return { u, A }; }
function lcnDraw(p) {
  prBegin(-86, -96, 74, 22); const R = LCN, G = lcnFrame(p), o = G.o, w0 = p.wa / D2R;
  const wheel = (x, y, r, M, far) => { const c = o(x, y, far ? -1 : 1); c.y = Math.min(c.y, 1.6 - r + (p.oy + p.drop > 0 ? 40 : 0)); const e = 1 - 0.5 * G.s, S = (r2, m, am) => a5Mass([['c', { x: c.x - r2 * (1 - e) * 0.2, y: c.y }, { x: c.x + r2 * (1 - e) * 0.2, y: c.y }, r2 * (0.55 + 0.45 * e), r2]], m, { grain: 0.14, dir: 1, amb: am }); S(r, M, far ? 0 : 0.14); if (far) { const u = castAt(c, w0 + 20); a5Ln([u(-r + 2), u(r - 2)], M.t[0], false); return; } S(r - 2, M, 0.02); for (let i = 0; i < 4; i++) { const u = castAt(c, i * 45 + 14 + w0); a5Ln([u(-r + 2.6), u(r - 2.6)], M.t[0], false); } a5Mass([['c', c, c, 2.2, 2.2]], A5EBR, { grain: 0, amb: 0.2 }); };
  // the ropes it broke: along the deck, or out behind it
  const rope = (x, y, L, H, F, k, w) => { const a = Math.max(0, p.ry), b = Math.max(0, -p.ry), q = L.map((l, i) => [lerp(lerp(l[0], H[i][0], a), F[i][0], b) * G.c, Math.min(1, lerp(lerp(l[1], H[i][1], a), F[i][1], b) + k * (i + 1) * 0.8)]), E = q[q.length - 1], M = q[q.length - 2], d = Math.atan2(E[1] - M[1], E[0] - M[0]) / D2R; a5Rope([o(x, y), ...q], w, R.rope, 4); for (let i = 0; i < 5; i++) { const u = castAt({ x: E[0], y: E[1] }, d + (i - 2) * 26), e = u(6); a5cLine({ x: E[0], y: E[1] }, { x: e.x, y: Math.min(2, e.y) }, R.rope.t[2 + (i & 1)]); } };
  rope(-28, -14, [[-42, -3], [-52, 0], [-62, -1], [-72, 0]], [[-46, -20], [-54, -8], [-66, -12], [-73, -22]], [[-40, -4], [-34, 0], [-18, 1], [-2, 0]], p.r1, 1.6); rope(-26, -20, [[-38, -8], [-44, 0], [-56, -2], [-60, 1]], [[-42, -34], [-56, -31], [-64, -40], [-72, -38]], [[-42, -14], [-46, -2], [-34, 0], [-22, 1]], p.r2, 1.5);
  wheel(-15, -8, 7, R.redF, 1); wheel(23, -8, 7, R.redF, 1); a5Mass([['p', [o(-26, -10, -0.6), o(-22, -28, -0.6), o(28, -30, -0.6), o(30, -10, -0.6)], 3, 0.5]], A5EWD, { dir: 0.1 + G.tl * D2R, len: 10, grain: 0.2, amb: -0.06 });
  { const g = lcnGun(p, G), u = g.u, A = g.A, I = R.iron; a5Mass([['c', u(-36), u(-31), 3.6, 3], ['c', u(-31), u(-26), 3, 9]], I, { grain: 0, amb: 0.16 }); a5Mass([['c', u(-25), u(4), 10.6, 9.6], ['c', u(4), u(34), 9, 7], ['c', u(34), u(41), 7.4, 9.4]], I, { dir: A * D2R, len: 9, wid: 2, grain: 0.14, amb: 0.1, gain: 0.7 }); for (const [k, r] of [[-22, 11], [-6, 10.6], [7, 9.6], [30, 8.2]]) a5Mass([['c', u(k, -r + 1), u(k, r - 1), 1.5, 1.5]], A5EBR, { grain: 0, amb: 0.14 });
    prPart(); { const m0 = castAt(u(43), A), rx = 3.6 + 5.4 * G.s; for (let h = 0; h < 360; h += 4) for (let r = 0; r <= 1; r += 0.1) prDot(m0(Math.cos(h * D2R) * rx * r, Math.sin(h * D2R) * 9 * r), PK(r > 0.84 ? '#a8bcc4' : r > 0.66 ? '#28323f' : p.rc > 6 ? (r > 0.3 ? '#fc8c30' : '#fff4c0') : '#020306')); }
    // an eye, painted on by somebody, as they do on boats
    if (G.c > 0.4) { const e = u(18, -1.4), sk = Math.tan((A - 4) * D2R); prPart(); for (let y = -5; y <= 5; y++) for (let x = -7; x <= 7; x++) { const q = Math.abs(x) / 6.6 + (y / 4.2) ** 2; if (q < 1 && y > -2.4 + x * 0.26) prDot(clbOff(e, x * G.c, y + x * sk), PK(Math.hypot(x - 1.4, y) < 2.3 ? '#0a0c14' : q > 0.8 ? '#c83828' : '#fff8e0')); } for (let k = 0; k < 2; k++) { prPart(); prNoRim(); prLine(clbOff(e, -7 * G.c, -5 + k - 7 * sk), clbOff(e, 6 * G.c, -1.6 + k + 6 * sk), PK('#c83828')); } }
    // the fuse
    const v = u(-14, -10), L = p.fz > 0 ? p.fz : 0.3; { const q = [v]; for (let i = 1; i <= 4; i++) q.push(clbOff(v, (-1.4 * i - (i > 2 ? 2 : 0)) * L * 2 + p.r1 * 0.2 * i, (-4.4 * i + 0.5 * i * i) * L * 1.5)); a5cTube(q, k => 1.1 - 0.3 * k, R.rope, { amb: 0.4, grain: 0 }); const T = q[q.length - 1]; if (p.fz > 0) a5eSpark(T, 7); lcnTip = T; } a5Mass([['c', o(-2, -29, 0.4), o(6, -29, 0.4), 3, 3]], I, { grain: 0, amb: 0.2 }); }
  a5Mass([['p', [o(-31, -8, 0.7), o(-31, -17, 0.7), o(-21, -17, 0.7), o(-21, -23, 0.7), o(-10, -23, 0.7), o(-10, -29, 0.7), o(22, -30, 0.7), o(27, -8, 0.7)], 3, 0.6]], R.red, { dir: 0.12 + G.tl * D2R, len: 12, wid: 1.8, grain: 0.24, amb: 0.14 }); a5Ln([o(-29, -11, 0.7), o(25, -11.6, 0.7)], R.red.t[1], false); for (const [x, y] of [[-26, -14], [-15, -20], [14, -25], [21, -14]]) { prPart(); prNoRim(); prEll(o(x, y, 0.7), 1.4, 1.4, A5EIR); } a5Mass([['c', o(-27, -14, 0.7), o(-29, -12, 0.7), 2.2, 2.2]], A5EIR, { grain: 0, amb: 0.3 });
  wheel(-21, -6.6, 8, R.red); wheel(17, -6.8, 8, R.red);
}
let lcnTip = { x: 0, y: 0 };
a5Art('loosecannon', LCN_POSES, lcnDraw, { rim: '#bcdcff', piv: 22, hitY: 28, stride: 50, smooth: {},
  live(p, q, k, v, t, M) {
    // never quite still: it goes with the boat, an inch, and a plank stops it
    const c = (q * 0.5) % 3, d = c < 1.1 ? smooth(c / 1.1) : c < 1.3 ? 1 - (c - 1.1) / 0.2 * 0.4 : 0.6 * (1 - smooth(clamp((c - 1.6) / 1.1, 0, 1))), j = c > 1.1 && c < 1.7 ? Math.exp(-(c - 1.1) * 9) * Math.sin((c - 1.1) * 34) : 0; if (v) v.lcnId = d * 5 * k; p.rk += (1.2 * d - 4 * j) * k; p.ek += (-1.5 * d + 3 * j) * k;
  },
  state(v, p, t, a) {
    const u = v.u, F = View.F, S = a && a.sf, dt = clamp(t - (v.lcnT ?? t), 0, 0.1); v.lcnT = t; v.shK = 1; v.stir = null; const roll = typeof lnAt === 'function' && F && F.ln && F.ln.on ? lnAt(F, t) / lnAng(1) : 0;
    if (!a && !u.down) { const w = v.lcnX = lerp(v.lcnX || 0, roll * 7 + Math.sign(roll) * (v.lcnId || 0), Math.min(1, dt * 4)); v.x += Math.round(w); } else if (v.lcnX && t - (a ? a.t0 : t) < 0.3) { v.lcnX = lerp(v.lcnX, 0, Math.min(1, dt * 9)); v.x += Math.round(v.lcnX); }
    // which way it's pointing, and getting there
    const way = u.lcnWay < 0 ? -1 : 1; if (v.lcnW == null || v.lcnF !== F) { v.lcnW = way; v.lcnF = F; v.lcnTn = null; } if (v.lcnW !== way) { v.lcnW = way; v.lcnTn = t; Sfx.play('lcnTurn', 0); }
    let face = way; if (v.lcnTn != null && t >= v.lcnTn) { const z = clamp((t - v.lcnTn) / 0.42, 0, 1), e = z < 1 ? 1 - Math.pow(1 - z, 2.2) : 1; if (z < 1) { p.yw = Math.max(p.yw, e < 0.5 ? e * 2 : 2 - e * 2); if (e < 0.5) face = -way; p.rk -= 6 * Math.sin(Math.PI * e); } else { const w = t - v.lcnTn - 0.42; if (w < 0.6) p.rk += 9 * Math.exp(-w * 7) * Math.sin(w * 26); else v.lcnTn = null; } }
    p.fl = face > 0 ? 1 : 0; v.flip = p.fl > 0.5;
    const dx = v.x - (v.lcnPx ?? v.x); v.lcnPx = v.x; const b = p.fl > 0.5 ? -dx : dx; if (Math.abs(dx) < 90) v.lcnWa = (v.lcnWa || 0) + b / 8; p.wa = v.lcnWa || 0; const sp = dt > 0 ? b / dt : 0; v.lcnSp = dt > 0 ? lerp(v.lcnSp || 0, sp, 0.6) : v.lcnSp || 0; if (Math.abs(sp) > 90 && (v.lift || 0) > -3) { const h = Math.abs(Math.sin(v.lcnWa * 1.7)) * Math.min(2.4, Math.abs(sp) / 160); p.oy -= h; p.rk += Math.sin(v.lcnWa * 2.3) * 2; }
    if (p.sh > 0.05) { const n = Math.floor(t * 34); p.x += (hash2(n, 1, 5) - 0.5) * 2.6 * p.sh; p.rk += (hash2(n, 2, 5) - 0.5) * 3 * p.sh; p.oy -= hash2(n, 3, 5) > 0.7 ? p.sh : 0; }
    // the ropes: on springs, from how it's tipping and how fast it's changing its mind
    const Q = v.lcnR || (v.lcnR = { a: 0, da: 0, b: 0, db: 0, rk: p.rk, s: 0 }); if (dt > 0) { const kick = (p.rk - Q.rk) * 0.5 + clamp((sp - Q.s) * 0.02, -5, 5); Q.rk = p.rk; Q.s = sp; for (let i = 0; i < 4; i++) { Q.da += (-160 * Q.a - 7 * Q.da) * dt / 4 - kick * 3; Q.a = clamp(Q.a + Q.da * dt / 4, -6, 3); Q.db += (-110 * Q.b - 5 * Q.db) * dt / 4 - kick * 2.4; Q.b = clamp(Q.b + Q.db * dt / 4, -7, 3); } } p.r1 += Q.a; p.r2 += Q.b;
    // the fuse
    const lit = u.lcnLit && !u.down; let f = 0; if (S && S.go != null && (a.id === 'lcnBang' || a.id === 'lcnBangF')) { const s = t - a.t0; f = s < S.go ? lerp(v.lcnFz || 0.6, 0.04, clamp(s / S.go, 0, 1)) : 0; } else if (lit) f = v.lcnFz = Math.max(0.55, 1 - (t - (u.lcnAt || t)) * 0.03); p.fz = f;
    if (v.alpha > 0) { const G = lcnFrame(p), g = lcnGun(p, G); v.lcnM = jgWorld(v, p, g.u(46)); v.lcnMA = g.A; v.lcnV = jgWorld(v, p, clbOff(g.u(-14, -10), -8 * Math.max(0.3, f), -20 * Math.max(0.3, f))); v.lcnB = jgWorld(v, p, G.o(-21, 0)); v.lcnFr = jgWorld(v, p, G.o(17, 0)); }
  },
  art: { tall: 52, wide: 100, front: 42, mass: 3, face: { x: 20, y: -38 }, hitX: 0, hurt: (h, p) => ({ rk: p.rk - 9, ek: p.ek + 5, x: p.x - 6, oy: -2 }) } });
