'use strict';
// YOUR OWN SHADOWS (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Their bodies: what's kept of the party, the black figures that are made out of it, how they come and how they go. Names of its own start with shw and shr.
//
// Standing there they're five drawings out of black pieces (shades-fx.js, SHW_RIG), the way round that's joined to your heels. But when one does what you did it's really what you did:
// every time one of the party is painted, a flat copy of the picture is kept (shrMask) with where they were standing and when (shrStep), and a shadow with a blade does all of the ones from that move over again (shrClip).
// So it's right for every weapon and every move there is, and for ones that aren't made yet.
//   SHR.R[id]   the last 14 seconds of somebody: [{ t, m: the picture, x, y, z: how high, fl: turned round }]
//   SHR.C[id]   the last ordinary move they made, cut out of that. SHR.K[kind + id]: the same for a move nobody's seen yet, painted from its poses while there's nothing else to do
const SHW_SX = 1.6, SHW_SM = 0.32, SHR = { F: null, R: {}, C: {}, K: {}, q: [], t: -1, n: 0 }, SHW_SLOT = [[-6, 1], [92, -50], [74, 46]];
const shwTo = (a, b, d) => (Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d), shwCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced', shwK = (a, b, v) => clamp((v - a) / (b - a), 0, 1), shwS = (a, b, v) => smooth(shwK(a, b, v)), shwVis = () => (View.vis || []).filter(v => v.u.side === 'hero' && !v.u.off);
// a flat copy of what's just been painted. a, b: how far to the left and right their feet are
function shrMask(st) {
  const S = PR.s32, W = PR.sheet.width, w = st.w, h = st.h, m = new Uint8Array(w * h); let a = 1e9, b = -1e9; const y0 = -st.oy - 6, y1 = -st.oy + 1;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w, j = y * W; x < w; x++, i++, j++) if (S[j] >>> 24 > 90) { m[i] = 1; if (y >= y0 && y <= y1) { if (x < a) a = x; if (x > b) b = x; } }
  return { n: ++SHR.n, m, w, h, ox: st.ox, oy: st.oy, a: a > 1e8 ? 0 : a + st.ox + 2, b: b < -1e8 ? 0 : b + st.ox - 2 };
}
if (typeof sprKeep === 'function') { const k0 = sprKeep; sprKeep = function (st) { const r = k0.apply(this, arguments); if (st && st.shwU) st.shwM = shrMask(st); return r; }; }
// a move painted from its poses, for when there isn't a recording of it: one picture at a time
function shrFake(v, id) {
  const m = MOVES[id], A = v.art, n = v.u.kind + id; if (!m || !A || !A.poses || SHR.K[n]) return SHR.K[n]; const B = m.blows.map((b, i) => ({ def: b, i, L: b.at, input: b.input })), a = { id, move: m, actor: v.u, target: v.u, want: v.u, t0: 0, bi: B.length, blows: B, done: true, lastL: B.length ? B[B.length - 1].L : 0 }, end = a.lastL + (m.end || 0.6);
  let K = null; try { K = actionKeys(a); } catch (e) { K = []; K.move = m; } return (SHR.K[n] = { A, K, end, s: 0, R: [], st: { shwU: v.u }, hx: -224, hy: v.u.y - 288, ex: 0, ey: 0, ok: false });
}
function shrFakeStep(J) { const A = J.A; let p = null; try { p = poseAt(J.K, A.poses, A.rest || 'idle', J.s); A.draw(Object.assign({}, typeof CAST_BASE !== 'undefined' ? CAST_BASE : {}, A.poses[A.rest || 'idle'], p), J.st, {}); } catch (e) { J.s = 1e9; } const k = p && p.adv || 0; if (J.st.shwM) J.R.push({ t: J.s, m: J.st.shwM, x: lerp(J.hx, -46, k), y: lerp(J.hy, 0, k), z: 0, fl: 0 }); J.s += 1 / 18; if (J.s > J.end) J.ok = true; return J.ok; }
// once a picture: where everybody is
function shrStep(F, t) {
  if (SHR.F !== F || t < SHR.t - 0.25) { SHR.F = F; SHR.R = {}; SHR.C = {}; SHR.q = []; } else if (t <= SHR.t) return; SHR.t = t;
  for (const v of shwVis()) {
    if (v.st.shwU !== v.u) { v.st.shwU = v.u; v.key = ''; if (typeof shwRig === 'function' && F.units.some(shwIs)) SHR.q.push(Object.assign(shwRigJobs(shwRig(v.u)), { rig: true })); const id = SHW_BASIC[v.u.kind]; if (id && !SHR.K[v.u.kind + id]) SHR.q.push(shrFake(v, id)); } const M = v.st.shwM; if (!M) continue;
    const R = SHR.R[v.u.id] || (SHR.R[v.u.id] = []); R.push({ t, m: M, x: v.x, y: v.y, z: -(v.lift || 0), fl: v.flip ? 1 : 0 }); if (R.length > 1000 || R[0].t < t - 15) { let i = 0; while (i < R.length - 1 && R[i].t < t - 14) i++; if (i > 60 || R.length > 1000) R.splice(0, Math.max(i, 60)); }
    const o = shwOf(F).of[v.u.id], mv = o && o.mv; if (mv && mv.act && (!SHR.C[v.u.id] || SHR.C[v.u.id].act !== mv.act) && t > mv.act.t0 + mv.end + 0.25) shrClip(F, v.u, mv);
  }
  while (SHR.q.length && (!SHR.q[0] || SHR.q[0].ok)) SHR.q.shift(); if (SHR.q.length) { const J = SHR.q[0]; if (J.rig) { if (!((SHR.k = (SHR.k || 0) + 1) % 4)) J.step(); } else shrFakeStep(J); }
}
// all of one move. Times in it count from its own start
function shrClip(F, u, mv) {
  const c = SHR.C[u.id]; if (c && c.act === mv.act && mv.act) return c; const R = SHR.R[u.id], a = mv.act; if (a && R && R.length) { const L = R.filter(e => e.t >= a.t0 - 0.02 && e.t <= a.t0 + mv.end + 0.5).map(e => Object.assign({}, e, { t: e.t - a.t0 })), g = a.target || {}; if (L.length > 8) return (SHR.C[u.id] = { act: a, R: L, end: L[L.length - 1].t, hx: u.x, hy: u.y, ex: g.x || 492, ey: g.y || 288 }); }
  const v = View.of(u), J = v && (shrFake(v, mv.id) || shrFake(v, SHW_BASIC[u.kind])); if (!J) return null; while (!J.ok) shrFakeStep(J); return J.R.length ? J : null;
}
const shrAt = (R, t) => { if (!R || !R.length) return null; let a = 0, b = R.length - 1; if (t <= R[0].t) return R[0]; if (t >= R[b].t) return R[b]; while (b - a > 1) { const m = (a + b) >> 1; if (R[m].t <= t) a = m; else b = m; } return R[a]; };

// ================================================================ THE BLACK. What's in it, and the light round the edge
const SHW_BK = ['#04050d', '#070919', '#0c1026', '#161d3c'].map(PK), SHW_G = { w: PK('#fffbe0'), a: PK('#ffe9a0'), b: PK('#f4bc54'), c: PK('#b87c3c'), d: PK('#5c4030'), e: PK('#3c4c84'), f: PK('#2a3260'), s: PK('#080a18'), s2: PK('#1c2246') };
// the grass it was lying on is still in it
const SHW_TX = (() => { const T = new Uint32Array(128 * 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const a = (x + Math.floor(y * 0.5)) & 127, s = hash2(a >> 1, (y + Math.floor(9 * hash2(a >> 1, 1, 71))) / 10 | 0, 72); T[y * 128 + x] = SHW_BK[s > 0.93 ? 3 : s > 0.8 ? 2 : s > 0.52 ? 1 : 0]; } return T; })();
let SHW_IM = null; const shwIm = (W, H) => { if (!SHW_IM || SHW_IM.width < W || SHW_IM.height < H) { SHW_IM = new ImageData(Math.max(W, SHW_IM ? SHW_IM.width : 200), Math.max(H, SHW_IM ? SHW_IM.height : 200)); SHW_IM.u = new Uint32Array(SHW_IM.data.buffer); } return SHW_IM; };

// M: 1 wherever it is, W by H. g: the canvas it goes on. o: sx, sy where the sun is (in this picture's own pixels), str: how much comes away from the back of it, t, gy: where its feet are, hot: how near the sun counts as near, lit: 1 all of it gold (it's been hit),
// un(x, y): something of its own is behind it there, so the edge is darker. nr: [x, y, r] where it's joined on, no edge
function shwInk(g, M, W, H, o) {
  const im = shwIm(W, H), D = im.u, IW = im.width, sx = o.sx, sy = o.sy, G = SHW_G, hot = o.hot || 110, on = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? M[y * W + x] : 0), lit = o.lit || 0, sd = o.sd || 3, un = o.un, nr = o.nr;
  for (let y = 0; y < H; y++) {
    const row = y * W, dr = y * IW; for (let x = 0; x < W; x++) {
      const i = row + x; if (!M[i]) { D[dr + x] = 0; continue; }
      if (x > 1 && y > 1 && x < W - 2 && y < H - 2 && (M[i - 1] & M[i + 1] & M[i - W] & M[i + W] & M[i - 2] & M[i + 2] & M[i - 2 * W] & M[i + 2 * W])) { D[dr + x] = lit > 0.5 ? (hash2(x >> 1, y >> 2, sd) < lit - 0.3 ? G.a : G.b) : SHW_TX[(y & 127) * 128 + (x & 127)]; continue; }
      let nx = 0, ny = 0, e = 9; for (let r = 1; r <= 2 && e > 8; r++) { if (!on(x + r, y)) { nx += 1; e = r; } if (!on(x - r, y)) { nx -= 1; e = r; } if (!on(x, y + r)) { ny += 1; e = r; } if (!on(x, y - r)) { ny -= 1; e = r; } if (r === 1 || e < 9) { if (!on(x + r, y - r)) { nx += 0.6; ny -= 0.6; e = Math.min(e, r); } if (!on(x - r, y - r)) { nx -= 0.6; ny -= 0.6; e = Math.min(e, r); } if (!on(x + r, y + r)) { nx += 0.6; ny += 0.6; e = Math.min(e, r); } if (!on(x - r, y + r)) { nx -= 0.6; ny += 0.6; e = Math.min(e, r); } } }
      if (nr && (x - nr[0]) * (x - nr[0]) + (y - nr[1]) * (y - nr[1]) < nr[2] * nr[2]) { D[dr + x] = SHW_TX[(y & 127) * 128 + (x & 127)]; continue; } const ov = un && un(x, y);
      const dx = sx - x, dy = sy - y, L = Math.sqrt(dx * dx + dy * dy) || 1, n = Math.sqrt(nx * nx + ny * ny) || 1, f = (nx * dx + ny * dy) / n / L, near = L < hot, h = hash2((x + y) >> 2, (y - x) >> 3, sd); let c = 0;
      if (e === 1) { if (f > (o.q || 0) && h > 0.05) c = near ? G.w : f > 0.5 ? G.a : G.b; else if (o.q) c = h > 0.5 ? G.e : 0; else if (f > -0.5 && h > 0.2) c = near ? G.a : G.c; else if (h > 0.4) c = G.e; } else if (e === 2 && f > 0.2 && h > 0.35) c = near ? G.b : f > 0.6 ? G.d : 0; else if (e === 2 && f < -0.5 && h > 0.6) c = G.f;
      if (ov && c) c = c === G.w || c === G.a ? G.b : c === G.b ? G.c : c === G.c ? G.d : 0; D[dr + x] = c || (lit > 0.5 ? G.a : SHW_TX[(y & 127) * 128 + (x & 127)]);
    } }
  // and strands of it go off on the wind
  if (o.str) { const t = o.t || 0; for (let y = 2; y < H - 3; y++) { if (o.gy != null && y > o.gy - 7) break; for (let x = 1; x < W - 5; x++) { const i = y * W + x; if (!M[i] || M[i - 1] || !M[i + 4]) continue; const u = (o.gy == null ? y : y - o.gy), nb = flbNoise(u * 0.15 + t * 0.8, 5.5 + x * 0.012, sd), l = Math.max(0, nb - 0.5) * 60 * o.str * (0.45 + 0.55 * hash2(u, 3, sd + 1)); for (let j = 1; j < l; j++) { const z = j / l, Y = Math.round(y - j * 0.24 - 2 * z * Math.sin(j * 0.2 + u + t * 3)), X = x - j; if (X < 0 || Y < 0 || M[Y * W + X]) break; if (hash2(X >> 1, u, sd + 2) < z * 0.8 - 0.1) continue; D[Y * IW + X] = z > 0.62 ? G.s2 : G.s; } } } }
  g.putImageData(im, 0, 0, 0, 0, W, H);
}
// ================================================================ ONE OF THEM. B keeps its own canvas, and it's only painted again when it's a different picture
const shwNew = (F, h, x, y) => ({ F, h, u: h.u, x, y, z: 0, th: 0, al: 1, sl: 0, sd: 5 + h.u.id * 7, ps: 0, ln: 1, wd: 1, jx: 0, jy: 0, jt: -9, G: shwGi(shwRig(h.u), 5 + h.u.id * 7) });
// B.th: 1 it's standing, 0 it's flat on the grass, with its feet where they were. B.ps: which way it lies, in degrees along the ground (0 right, 90 towards us, 180 left). B.ln, B.wd: how long and how wide it is lying down
const shwLay = (th, ps, ln, wd) => { const a = clamp(th, 0, 1) * 90 * D2R, c = Math.cos(a), s = Math.sin(a), X = Math.cos(ps * D2R), Y = Math.sin(ps * D2R); return [(1 - s) * -Y * wd + s, c * X * 0.44 * wd, -c * X * ln, s - c * Y * 0.44 * ln]; };
function shwDraw(q, B) { if (B.al <= 0.02) return; const o = { th: B.th, ps: B.ps, ln: B.ln, wd: B.wd, al: B.al }; shwGiDraw(q, B.G, 0, B.x, B.y - B.z, o); shwGiDraw(q, B.G, 1, B.x, B.y - B.z, o); }
// what joins it to you: along the grass, from one of its feet to one of your heels
function shwStrip(q, x0, y0, x1, y1, w0, w1, t, sd, al = 1) {
  const dx = x1 - x0, n = Math.max(1, Math.ceil(Math.abs(dx))), dir = dx < 0 ? -1 : 1, calm = shwCalm(), a0 = q.globalAlpha; if (al <= 0.02) return;
  for (let i = 0; i <= n; i++) {
    const z = i / n, x = Math.round(x0 + dir * i), wv = typeof DUNE !== 'undefined' && !calm ? DUNE.wave(x, y0, t) : 0, y = lerp(y0, y1, smooth(z)) + (4 + 1.6 * wv) * Math.sin(Math.PI * z) * (sd & 1 ? 1 : -0.4), w = lerp(w0, w1, Math.pow(z, 0.7)) * (0.86 + 0.34 * flbNoise(x * 0.09, 3.3, sd)), T = Math.round(y - w * 0.5), h = Math.max(1, Math.round(w)), r = hash2(x, 1, sd);
    q.globalAlpha = a0 * al * 0.86; q.fillStyle = r > 0.9 ? '#141c3a' : '#070a1a'; q.fillRect(x, T, 1, h); q.globalAlpha = a0 * al * 0.5; q.fillStyle = '#0a1024'; if (r > 0.3) q.fillRect(x, T - 1, 1, 1); if (hash2(x, 2, sd) > 0.4) q.fillRect(x, T + h, 1, 1 + (hash2(x, 3, sd) > 0.7 ? 1 : 0));
    if (w > 2 && hash2(x >> 1, 4, sd) > 0.62 + 0.2 * z) { q.globalAlpha = a0 * al; q.fillStyle = hash2(x >> 1, 5, sd) > 0.5 ? '#d89c48' : '#8c5c34'; q.fillRect(x, T - 1, 1, 1); }
  } q.globalAlpha = a0;
}

// ================================================================ ALL OF THEM, once a picture
function shwBegin(v, F, t) {
  const S = { F, u: v.u, v, t, B: new Map(), prs: [], al: 1, FL: [], TP: [], sun: typeof DUNE !== 'undefined' ? DUNE.sun.slice() : [566, 172], str: 1 };
  const put = (y, fn) => { const o = { F, t0: -1e9, t1: 2e9, y, draw: (q, T) => { if (Math.abs(T - S.t) < 0.1) fn(q, T); } }; S.prs.push(o); (View.props = View.props || []).push(o); };
  put(() => -5.9e4, (q, T) => { for (const fn of S.FL) fn(q, T); }); for (let i = 0; i < 3; i++) put(() => { const B = [...S.B.values()][i]; return B ? B.y + (B.fr || 0.4) : 1e6; }, (q, T) => { const B = [...S.B.values()][i]; if (B && !B.hid) shwDraw(q, B, T); }); put(() => (S.arm ? S.arm.y : 1e6), (q, T) => { if (S.arm) S.arm.draw(q, T); }); put(() => 4.9e5, (q, T) => { for (const fn of S.TP) fn(q, T); }); return S;
}
// where in the party somebody is: the front one's shadow is the one you hit, and whoever's further off or nearer has theirs further off or nearer
function shwSlots(S, L) { const u = S.u, fr = L.find(h => Math.abs(h.u.y - u.y) < 20) || L[L.length - 1]; for (const h of L) { const i = h === fr ? 0 : h.u.y < u.y ? 1 : 2, B = S.B.get(h.u.id); if (B) { B.sl = i; B.hx = u.x + SHW_SLOT[i][0] - shwRig(h.u).mid; B.hy = u.y + SHW_SLOT[i][1]; } } }
function shwEach(v, p, F, t, a) {
  let S = v.shw; if (!S || S.F !== F || t < S.t - 0.25) S = v.shw = shwBegin(v, F, t); shrStep(F, t); if (t <= S.t && S.B.size) return S; const dt = clamp(t - S.t, 0, 0.05), u = v.u; S.t = t; S.dt = dt; S.FL.length = 0; S.TP.length = 0; S.arm = null;
  const ar = F.arrive && F.arrive[u.id], as = ar != null && typeof ARRIVE !== 'undefined' && ARRIVE.shades ? t - ar : 99, come = as < ARRIVE.shades.len, fs = u.down && v.fallT != null && t >= v.fallT ? t - v.fallT : -1, act = a && a.actor === u && a.sf && a.sf.m ? a : null, s = act ? t - act.t0 : 0; S.come = come; S.as = as; S.fs = fs; S.sw = S.act !== act && !come; S.act = act;
  const all = shwVis(), L = all.filter(h => !h.u.down && h.st.shwM); for (const h of L) if (!S.B.has(h.u.id)) { const B = shwNew(F, h, h.x, h.y); B.t0 = come ? -9 : t; S.B.set(h.u.id, B); } for (const B of S.B.values()) B.h = View.of(B.u) || B.h; shwSlots(S, L);
  const hurt = v.hurtT != null && t >= v.hurtT && t - v.hurtT < 0.5 ? t - v.hurtT : -1, fla = v.flashT != null && t >= v.flashT && t - v.flashT < 0.06 ? 1 : 0, dz = u.broken && !u.down ? 1 : 0; S.dz = shwTo(S.dz || 0, dz, dt * 4);
  for (const [id, B] of S.B) {
    const h = B.h, R = shwRig(B.u), dead = B.u.down || B.u.off || !all.includes(h); if (B.x0 == null) { B.x0 = B.hx; B.y0 = B.hy; }
    // where it is, and how it's standing (po), when nobody's asked anything of it
    B.x0 = shwTo(B.x0, B.hx, dt * 190); B.y0 = shwTo(B.y0, B.hy, dt * 90); const O = { x: B.x0, y: B.y0, z: 0, th: 1, al: 1, po: R.rest, k: 1, lv: 1, kx: 1, rot: 0, ps: 0, ln: 1, wd: 1, strip: 1, str: 0.7, fr: 0.4, hid: false, lit: 0, ww: 1 };
    if (B.t0 > 0) { const z = t - B.t0; O.th = shwS(0.34, 0.92, z); O.x = lerp(h.x, B.x0, shwS(0, 0.5, z)); O.y = lerp(h.y, B.y0, shwS(0, 0.5, z)); }
    if (dead) { if (B.off == null) B.off = t; const z = t - B.off; O.ps = 180; O.th = 1 - shwS(0, 0.35, z); O.x = lerp(B.x0, h.x + 8, shwS(0.3, 1.1, z)); O.y = lerp(B.y0, h.y, shwS(0.3, 1.1, z)); O.al = 1 - shwS(0.9, 1.4, z); } else if (B.off != null) { B.off = null; B.t0 = t; }
    if (S.dz > 0) { O.po = shwMix(O.po, R.hit, 0.7 * S.dz); O.po.all = Object.assign({}, O.po.all, { a: ((O.po.all && O.po.all.a) || 0) + (9 + (shwCalm() ? 0 : 3 * Math.sin(t * 2.3 + B.sd))) * S.dz }); O.k = 1 - 0.1 * S.dz; O.str = 1.2; }
    if (u.shwBr && S.brW === id && typeof shwBraced === 'function') shwBraced(S, B, O, R);
    if (come && typeof shwCome === 'function') shwCome(S, B, O, as); else if (fs >= 0) shwGone(S, B, O, fs); else if (act && typeof SHW_DO !== 'undefined' && SHW_DO[act.sf.m]) SHW_DO[act.sf.m](S, B, O, act, s, t);
    // hit: it's knocked back, and light goes through it
    if (hurt >= 0 && fs < 0) { const k = Math.exp(-hurt * 8) * (B.sl ? 0.4 : 1) * smooth(clamp(hurt / 0.03, 0, 1)); O.x += 11 * k; O.str = Math.max(O.str, 0.7 + 1.3 * k); O.po = shwMix(O.po, R.wind, 0.6 * k); O.po.all = Object.assign({}, O.po.all, { a: ((O.po.all && O.po.all.a) || 0) - 13 * k }); } if (fla && (!B.sl || S.allHit)) O.lit = 1;
    // a move begins or ends: from where it was to where it has to be, never in one picture
    if (S.sw && B.al > 0.1 && !B.hid) { B.jx = B.x - O.x; B.jy = B.y - O.y; B.jh = B.th - O.th; B.jt = t; if (Math.abs(B.jx) > 300) B.jx = 0; } { const k = 1 - smooth(clamp((t - B.jt) / 0.32, 0, 1)); if (k > 0) { O.x += B.jx * k; O.y += B.jy * k; O.th += (B.jh || 0) * k; } }
    B.x = O.x; B.y = O.y; B.z = O.z; B.th = O.th; B.al = O.al * S.al; B.ps = O.ps; B.ln = O.ln; B.wd = O.wd; B.fr = O.fr; B.hid = O.hid; const sn = S.sun;
    if (!O.hid && B.al > 0.02) shwGiPose(B.G, shwLive(R, O.po, t, B.sd, O.lv), { t, str: O.str * (B.th > 0.6 ? 0.8 : 0), sun: [sn[0] - B.x, sn[1] - B.y], k: SHW_SM * O.k, kx: O.kx, rot: O.rot, mir: R.mir, thr: 66, lit: O.lit, q: 0.12 });
    // and it's still joined to you
    const own = h.st.shwM, hf = h.flip, k = O.strip * B.al; if (k > 0.02 && !O.noStrip && own) { const e = [hf ? -own.b : own.a, hf ? -own.a : own.b], X = [-3, 4], up = clamp(B.z / 40, 0, 1); for (let i = 0; i < 2; i++) { const xa = B.x + X[i], ya = B.y + (i ? 1 : -2), xb = h.x + e[i], yb = h.y + (i ? 1 : -1), w = (i ? 3.4 : 2.8) * O.ww * (1 - 0.6 * up); S.FL.push((q, T) => shwStrip(q, xa, ya, xb, yb, w, 1.7, T, B.sd + i, k)); } }
    if (dead && B.al <= 0.02 && t - B.off > 1.5) S.B.delete(id);
  }
  // nobody's got an ordinary one while these are up
  const sh = fs >= 0 ? shwS(1.7, 2.3, fs) : come ? 1 - shwS(0, 0.3, as) : 0; for (const h of all) h.shK = u.down && fs < 0 ? null : S.shK != null ? S.shK : h.u.down ? 1 : sh; if (typeof shwAfter === 'function') shwAfter(S, act, s, t); return S;
}
if (typeof a6Art === 'function') {
  const U = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, tip: 0, wk: 0, wg: 0, hid: 0, roll: 0, piv: 40, up: 0, hu: 0, dz: 0, ht: 0 };
  a6Art('shades', 3, { idle: Object.assign({}, U), guard: Object.assign({}, U, { up: 1 }), hurt: Object.assign({}, U, { hu: 1 }), daze: Object.assign({}, U, { dz: 1 }) }, () => {}, { hitY: 46, hitX: -2, hz: 60, stride: 60, lit: null, smooth: { hold: {} }, wants: () => false,
    state(v, p, t, a) { v.shK = 0; shwEach(v, p, View.F, t, a); },
    // none of the engine's own: each stands in its own place among everybody else (shwBegin)
    art: { draw(p, st) { const v = st.a5V; if (!v && !st.c) { const f = shwFace(); st.c = f.c; st.w = f.w; st.h = f.h; st.ox = f.ox; st.oy = f.oy; st.drawn = 1; return st; } if (!st.c) { st.c = document.createElement('canvas'); st.c.width = st.c.height = 1; } st.w = st.h = 0; st.ox = st.oy = 0; st.drawn = 1; return st; }, tall: 92, wide: 132, front: 26, mass: 1, camTall: 150, face: { x: 6, y: -78 }, hurt: () => ({ hu: 1 }) } });
}
// for the turn order, the book and the map: Ash's, standing by itself
let SHW_FC = null; function shwFace() {
  if (SHW_FC) return SHW_FC; const G = shwGi(SHW_RIG.hero, 5); shwGiPose(G, SHW_RIG.hero.rest, { t: 0, str: 0.7, sun: [-120, -260], k: 0.44, mir: true, thr: 66 }); const [a, b] = G.L, ox = Math.max(a.ox, b.ox), oy = Math.max(a.oy, b.oy), w = Math.max(a.w - a.ox, b.w - b.ox) + ox, h = Math.max(a.h - a.oy, b.h - b.oy) + oy, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  for (const L of [a, b]) g.drawImage(L.c, 0, 0, L.w, L.h, ox - L.ox, oy - L.oy, L.w, L.h); return (SHW_FC = { c, w, h, ox: -ox, oy: -oy });
}
