'use strict';
// SHARED PARTS OF THE TORN EDGE'S ENEMIES (area 3 act 2, plan 54). The approved looks of tools/torn-elites.js and torn-common.js, brought over onto the
// climb's bones (clb-body.js): anchors, roots, scales, old swords, a boat, a measuring staff, a diver's suit; and the few tools all eight bodies and their
// effects files share. Every name starts with edg.

const EDG_WATER = ['#16304e', '#2c629c', '#5aa4dc', '#b8e4fa', '#ffffff'], EDG_W = EDG_WATER.map(PK);
const EDG_R = { water: ['#16304e', '#2c629c', '#5aa4dc', '#d8f2ff'], brass: ['#38200c', '#8c5418', '#cc8c30', '#ffe49c'], brassF: ['#241408', '#5c3610', '#8c5c20', '#c89848'], rope: ['#3c240c', '#8c6028', '#cc9c4c', '#ffe4a0'], lead: ['#0c0e14', '#2a2e3a', '#50566a', '#9aa2b8'], chalk: ['#8c8898', '#c4c0cc', '#eceaf0', '#ffffff'], paper: ['#5c4a34', '#a48c68', '#dcc89c', '#fff4d4'],
  iron: ['#0a0c12', '#262c38', '#4e586c', '#a8b4cc'], rust: ['#200c08', '#5c2814', '#9c4c24', '#e08c4c'], chain: ['#101018', '#3a3c4a', '#787c90', '#d8dcec'], gild: ['#4e3208', '#a0701c', '#e8b83c', '#fff0a8'] };
const EDG_IRON = ['#ffffff', '#d8dcec', '#787c90', '#3a3c4a'], EDG_DUST = ['#b8aebc', '#7c7088', '#4a4058', '#2c2438'];
const edgFold = (a, b, c) => prLine(a, b, c, true);

// ---------------------------------------------------------------- things they carry
// an anchor. h: the ring end; ang: from the ring to the crown; s: size
function edgAnchor(h, ang, s, R, I = R.iron) {
  const u0 = castAt(h, ang), u = (k, t = 0) => u0(k * s, t * s);
  prPart(); for (let a = 0; a < 360; a += 30) prCap(castAt(u(-3), a)(3.4 * s), castAt(u(-3), a + 30)(3.4 * s), 1.1 * s, 1.1 * s, I);
  prPart(); prCap(u(4, -9), u(4, 9), 1.7 * s, 1.7 * s, R.wood); for (const t of [-9, 9]) { prPart(); prEll(u(4, t), 2 * s, 2 * s, I); }
  prPart(); prCap(u(0), u(34), 2.1 * s, 3 * s, I); prLine(u(1, -1), u(32, -1.4), I.h, true);
  prPart(); prChain([u(21, -17), u(28, -14), u(34, -8), u(36.5, 0), u(34, 8), u(28, 14), u(21, 17)], [1.4, 2.4, 3, 3.6, 3, 2.4, 1.4].map(v => v * s), I); prLine(u(30, -13), u(36, -6), I.h, true); prLine(u(38, 0), u(33, 11), I.l, true);
  for (const t of [-1, 1]) { prPart(); prPoly([u(15, t * 19), u(28, t * 19.5), u(26, t * 10)], I, 0.8); prLine(u(16, t * 18.4), u(27, t * 18.8), I.h, true); }
  return u;
}
// a root through points L, r0 thick at its start and r1 at its end
const EDG_RT = ['#0a0608', '#1e1314', '#3a2724', '#5e4436', '#8c6c4e', '#c4a478'].map(PK), EDG_GL = ['#0c4c3c', '#18a078', '#70f0b8', '#e8fff0'].map(PK);
const edgRoot = (L, r0, r1, s = 1, n = 5) => { const P = clbSmooth(Array.isArray(L[0]) ? clbP(L) : L, n); clbLimb(P, P.map((_, i) => lerp(r0, r1, Math.pow(i / (P.length - 1), 0.8))), (x, y, l) => EDG_RT[clamp(Math.round(l * 5 + (hash2(Math.floor(y * 0.8 + Math.sin(x * 0.25 + s) * 1.5), Math.floor(x / 7), s) - 0.5) * 2.4), 0, 5)]); return P; };
const edgGlow = (c, r, sq = 1) => { prPart(); prNoRim(); const R = Math.ceil(r * sq); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y / sq); if (d <= r + 0.2) prDot(clbOff(c, x, y), EDG_GL[d < r * 0.4 ? 3 : d < r * 0.8 ? 2 : 1]); } };
// a pair of scales hanging from h. t: how far it tips (plus: the near pan low), w: half the beam, d: how far the pans hang, L: what's in the far pan and the near one
function edgScale(h, t, w, d, R, L, sw = 0, r = 9) {
  const u = castAt(h, t);
  for (const s of [-1, 1]) {
    const e = u(s * w), q = clbOff(e, sw, Math.min(d, -4 - r * 0.6 - e.y)), n = L[s < 0 ? 0 : 1]; if (n < 0) continue; for (const x of [-r + 1, 0, r - 1]) { prPart(); prNoRim(); prLine(e, clbOff(q, x, 0), R.gild.m); }
    for (let i = 0; i < n; i++) clbEmber(clbOff(q, (hash2(i, 1, 2) - 0.5) * r * 1.2, -1 - hash2(i, 2, 2) * r * 0.5 - (i > 4 ? 2 : 0)), r * 0.25 + hash2(i, 3, 2));
    prPart(); prPoly([clbOff(q, -r - 1, -0.5), clbOff(q, r + 1, -0.5), clbOff(q, r * 0.5, r * 0.6), clbOff(q, -r * 0.5, r * 0.6)], R.gild, 0.95); prLine(clbOff(q, -r, -0.5), clbOff(q, r, -0.5), R.gild.h, true);
  }
  prPart(); prCap(u(-w), u(w), 1.9, 1.9, R.gild); prPart(); prEll(h, 2.4, 2.4, R.gild); prDot(clbOff(h, -1, -1), R.gild.h); return u;
}
// an old sword. h: the guard; ang: where it points; kind 0 broad, 1 notched, 2 curved, 3 thin, 4 snapped; lit: how far down the blade the light has run
const EDG_SW = { blade: ['#0a1420', '#26445c', '#54809c', '#c8ecfc'], bladeF: ['#070e18', '#172c40', '#345470', '#6c9cb8'], hilt: ['#140c14', '#3c2838', '#6c4c5c', '#b08c90'], gold: ['#3c2c14', '#80642c', '#c0a050', '#fff0b0'] };
const EDG_LT = ['#1c6cb0', '#5cc4f8', '#d8f8ff', '#ffffff'].map(PK), EDG_K = PK('#0a1420');
function edgSword(h, ang, L, w, kind, lit, R, far) {
  const u = castAt(h, ang), B = far ? R.bladeF : R.blade, c = k => kind === 2 ? k * k * L * 0.2 : 0, P = [[0, -w], [0.45, -w * 1.02], [0.82, -w * 0.9], [1, 0], [0.8, w * 0.9], [0.4, w], [0, w]]; if (kind === 4) P.splice(2, 3, [0.62, -w * 0.9], [0.72, -w * 0.1], [0.6, w * 0.2], [0.68, w * 0.9]);
  prPart(); prPoly(P.map(([k, t]) => u(k * L, t + c(k))), B, 0.8); const top = kind === 4 ? 0.6 : 0.94; for (let k = 0.04; k < top; k += 0.5 / L) { const on = k < lit; prDot(u(k * L, c(k)), on ? EDG_LT[2] : B.d); if (on) { prDot(u(k * L, c(k) - 1), EDG_LT[1]); if (w > 2.4) prDot(u(k * L, c(k) + 1), EDG_LT[1]); } if (hash2(Math.floor(k * L), kind, 4) > 0.5) prDot(u(k * L, -w * 0.8 + c(k)), far ? B.l : B.h); }
  if (kind === 1) for (const k of [0.3, 0.52, 0.7]) { const q = u(k * L, w * 0.9); for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) prDot(clbOff(q, x, y), EDG_K); }
  if (lit > 0 && lit < 1) { const q = u(Math.min(lit, top) * L, c(Math.min(lit, top))); for (let a = 0; a < 360; a += 45) clbSpeck(castAt(q, a)(3 + (a % 90 ? 0 : 2)), EDG_LT[a % 90 ? 1 : 2], 0, true); clbSpeck(q, EDG_LT[3], 1, true); }
  prPart(); prCap(u(-5), u(-1), 1.5, 1.4, R.hilt); prPart(); prEll(u(-L * 0.17 - 2), w * 0.55, w * 0.55, R.gold); prPart(); prCap(u(-L * 0.17), u(-1), 1.4, 1.4, R.hilt); prPart(); if (kind === 3) prCap(u(0, -w - 1.5), u(0, w + 1.5), 1.8, 1.8, R.gold); else prChain([u(1.6, -w - 4), u(0, -w), u(0, w), u(1.6, w + 4)], [1.1, 1.4, 1.4, 1.1], R.gold); prDot(u(0, -w), R.gold.h);
  return u;
}
// a boat from the side. c: the middle of its floor; L half its length, H its depth
function edgHull(c, tilt, L, H, R, W, bow = 13, st = 8) {
  const u = castAt(c, tilt), top = k => -H * 0.55 - (k > 0 ? bow * Math.pow(k, 2.6) : st * Math.pow(-k, 2.6)), N = 14, T = [], B = []; for (let i = 0; i <= N; i++) { const k = i / N * 2 - 1; T.push(u(k * L, top(k))); B.push(u(k * L * 0.96, Math.min(H * 0.5, H * 0.5 - (H + (k > 0 ? bow : st)) * Math.pow(Math.abs(k), 3.4) * 0.92))); }
  prPart(); prPoly(T.concat(B.slice().reverse()), W, 0.9); for (const q of [0.3, 0.56, 0.8]) for (let i = 1; i < N; i++) prLine(clbMix(T[i], B[i], q), clbMix(T[i + 1] || T[i], B[i + 1] || B[i], q), W.d, true);
  for (let i = 0; i < N; i++) { prLine(clbMix(T[i], B[i], 0.14), clbMix(T[i + 1], B[i + 1], 0.14), W.l, true); if (i % 3 === 1) prDot(clbMix(T[i], B[i], 0.45), R.iron.l); if (i) prDot(clbMix(T[i], B[i], 0.3), W.h); }
  prPart(); for (let i = 0; i < N; i++) prCap(T[i], T[i + 1], 1.5, 1.5, W); return { u, T, B };
}
// a measuring staff, red and white by turns, a brass foot at k1
function edgStaff(h, ang, k0, k1, R) { const u = castAt(h, ang); for (let k = k0, i = 0; k < k1; k += 7, i++) { prPart(); if (i) prNoRim(); prCap(u(k), u(Math.min(k1, k + 7)), 1.7, 1.7, i % 2 ? R.red : R.chalk); } prPart(); prPoly([u(k1 - 1, -2.2), u(k1 + 9), u(k1 - 1, 2.2)], R.brass, 0.8); prPart(); prEll(u(k0 - 1), 2.4, 2.4, R.brass); return u; }
// a plumb bob on its line, from a to b
function edgBob(a, b, s, R) { prPart(); prNoRim(); prLine(a, b, R.chalk.h); const u = castAt(b, Math.atan2(b.y - a.y, b.x - a.x) / D2R); prPart(); prEll(u(1 * s), 1.6 * s, 1.6 * s, R.brass); prPart(); prPoly([u(2 * s, -3 * s), u(6 * s, -3.6 * s), u(15 * s, 0), u(6 * s, 3.6 * s), u(2 * s, 3 * s)], R.brass, 0.95); prLine(u(3 * s, -1.6 * s), u(11 * s, -0.8 * s), R.brass.h, true); return u; }
// a diver's hose, a round window, a claw
function edgHose(P, r, R) { prPart(); prChain(P, P.map(() => r), R.lead); const Q = clbAlong(P, 3); for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * r, ny = (b.x - a.x) / L * r; prLine(clbOff(a, nx, ny), clbOff(a, -nx, -ny), R.lead[i % 2 ? 'h' : 'd'], true); } }
const EDG_FIRE = ['#5c1c08', '#e06818', '#ffc450', '#fff6d0'].map(PK), EDG_OUT = ['#0a0c12', '#1c2430', '#344050', '#5c6c80'].map(PK);
const edgPort = (c, r, R, lit) => { prPart(); prEll(c, r + 2, r + 2, R.brass); prPart(); prNoRim(); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.2) continue; prDot(clbOff(c, x, y), lit[clamp(Math.round((1 - d / r) * 2 + (y < -r * 0.2 ? 1 : 0)), 0, lit.length - 1)]); } prLine(clbOff(c, -r * 0.6, -r * 0.1), clbOff(c, -r * 0.1, -r * 0.6), lit[lit.length - 1]); for (let a = 0; a < 360; a += 60) prDot(castAt(c, a + 20)(r + 1.4), R.brass.h); };
const edgClaw = (e, h, R, W, open) => { prPart(); prCap(e, h, 5, 6, W); prPart(); prCap(clbMix(e, h, 0.82), clbMix(e, h, 0.9), 6.6, 6.6, R.brassF); const a = Math.atan2(h.y - e.y, h.x - e.x) / D2R; for (const s of [-1, 1]) { const u = castAt(h, a + s * open); prPart(); prChain([u(3, s * 2), u(10, s * 5), u(17, s * 2)], [3, 2.6, 0.8], R.brass); } };
// water falling off something between a and b, l long. tm: the clock it runs on
function edgDrip(a, b, n, l, tm, s = 1) { for (let i = 0; i < n; i++) { const p = clbMix(a, b, (i + hash2(i, 1, s)) / n), h = l * (0.35 + 0.9 * hash2(i, 2, s)); for (let k = 0; k < h; k++) { if (hash2(i, Math.floor((k - tm * 3) / 3), s + 4) < k / h * 0.75) continue; clbSpeck({ x: p.x + Math.sin(i) * k * 0.05, y: p.y + k }, EDG_W[k < h * 0.3 ? 3 : 2]); if (i % 3 === 0 && k < h * 0.5) clbSpeck({ x: p.x + 1, y: p.y + k }, EDG_W[1]); } } }

// ---------------------------------------------------------------- a body of the edge: its poses, how it stands by, and how it's drawn
// o.live(p, q, still, v, t, M): what its body does standing by. o.state(v, p, t, a, w): what it needs to know each frame (w: body to stage)
const EDG_SKIP = new Set(['adv', 'fl', 'go', 'gait', 'sw', 'tm', 'bk', 'wk', 'glow', 'pull', 'hx']);
function edgArt(k, POSES, draw, o = {}) {
  const K = Object.keys(POSES.guard).filter(n => !EDG_SKIP.has(n) && typeof POSES.guard[n] === 'number');
  const A = ART[k] = Object.assign({ rest: 'idle', facing: 'left', poses: POSES, mass: 1, stride: 26, stepSfx: 'edgStep', noSwing: true, hz: 60, hitY: 34, hitX: 4, front: 12, tall: 80, wide: 46, face: { x: 4, y: -50 },
    shoulder: () => ({ x: 0, y: -(o.hitY || 34) - 4 }), hurt: (h, p) => Object.assign({ lean: p.lean - 8, tip: p.tip - 14, drop: p.drop + 2 }, 'rHy' in p ? { rHy: p.rHy - 5, rHx: p.rHx - 4 } : {}),
    idle(p, t, id, c) {
      const v = c && c.edgV, M = clbMind(v, t, c, !!(v && o.wants && o.wants(v))), q = t + id * 1.7; if (o.live) o.live(p, q, (1 - M.aim) * (1 - M.dz) * (1 - M.want), v, t, M);
      if (M.want > 0 && o.wantPose) clbMixIn(p, POSES[o.wantPose(v)], M.want, K); clbMixIn(p, POSES.guard, M.aim, K); if (M.dz > 0) { clbMixIn(p, POSES.daze, M.dz, K); p.lean = (p.lean || 0) + 5 * Math.sin(t * 1.5) * M.dz; }
    },
    state(v, p, t, a) { p.sw = clamp(View.dragOf(v, t) * 0.8, -9, 9) * (p.fl > 0.5 ? 1 : -1); p.tm = Math.floor(t * 12); v.edgP = p; if (o.state) o.state(v, p, t, a && a.actor === v.u ? a : null, clbWorld(v)); },
    draw(p, st, d = {}) { draw(p, st, d); sprKeep(st, true, d.tint, o.rim || '#e0f0ff'); } }, o.art);
  smoothArt(A, o.smooth || { hold: { lean: 0.5, tip: 0.8 } }); EDG_KINDS.add(k); return A;
}
const EDG_KINDS = new Set();
{ const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (EDG_KINDS.has(v.u.kind)) c.edgV = v; return c; }; }
// poses: made from a base and what's different
const edgPoser = base => (o, from = base) => Object.assign({}, from, o);
const EDG_STAND = { fl: 1, jy: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, tm: 0 };

// ---------------------------------------------------------------- effects they share
// anything drawn on the stage for a while: fn(q, u 0..1, seconds since, t)
FX_KINDS.edgDo = (q, e, u, dt, t) => e.fn(q, u, dt, t);
// a smooth way through K, a list of [time, { x, y }] in order (2026-12-20)
function edgPath(K, t) {
  const n = K.length - 1; if (t <= K[0][0]) return K[0][1]; if (t >= K[n][0]) return K[n][1]; let i = 0; while (i < n - 1 && t > K[i + 1][0]) i++;
  const g = j => K[clamp(j, 0, n)], A = g(i), C = g(i + 1), Z = g(i - 1), N = g(i + 2), d = C[0] - A[0], k = (t - A[0]) / d, k2 = k * k, k3 = k2 * k;
  const hm = c => (2 * k3 - 3 * k2 + 1) * A[1][c] + (k3 - 2 * k2 + k) * d * (C[1][c] - Z[1][c]) / Math.max(0.01, C[0] - Z[0]) + (-2 * k3 + 3 * k2) * C[1][c] + (k3 - k2) * d * (N[1][c] - A[1][c]) / Math.max(0.01, N[0] - A[0]); return { x: hm('x'), y: hm('y') };
}
const edgDo = (t0, life, fn, o) => Fx.kind('edgDo', Object.assign({ t0, life, fn }, o));
// lumps of floor thrown up, dark with a pale top edge (the sky behind is nearly white)
FX_KINDS.edgLumps = (q, e, u, dt) => {          // (2026-12-24: they were squares. Clods now, each its own shape, turning over, lit along the top, with the crumbs that come off with them)
  const T = e.T || ['#c4bcd0', '#8c8098', '#4c4458', '#241e2c'], C = [T[0], T[1], T[2] || T[1], T[3] || T[T.length - 1]], sd = e.seed || 2, fl = (i, vx, vy, s) => A1FX.fly(e.x + (hash2(i, 5, sd) - 0.5) * (e.w || 20), e.y - 2, vx, vy, 420, s, e.y + (hash2(i, 6, sd) - 0.5) * 6);
  for (let i = 0; i < (e.n || 9); i++) {
    const H = j => hash2(i, j, sd), vx = (H(1) - 0.5) * (e.sp || 170) + (e.dx || 0), vy = 60 + 110 * H(2), f = fl(i, vx, vy, dt), r = 1.2 + 2.6 * H(3) * H(3), gone = clamp((u - 0.55 - 0.3 * H(4)) / 0.2, 0, 1); if (gone >= 1) continue;
    const a = H(7) * 6 + (f.landed ? 0 : dt * (H(8) - 0.5) * 22), c = Math.cos(a), s = Math.sin(a), n = Math.ceil(r * 1.3), X = Math.round(f.x), Y = Math.round(f.y - r * 0.8); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const X1 = (x * c + y * s) * (0.82 + 0.3 * H(9)), Y1 = -x * s + y * c, g = Math.atan2(Y1, X1), R = r * (0.82 + 0.2 * Math.sin(g * 3 + i) + 0.14 * Math.sin(g * 5 + 2 * i)); if (X1 * X1 + Y1 * Y1 > R * R || (gone && hash2(x + 9, y + 9, i) < gone)) continue; const k = y / Math.max(1, r); q.fillStyle = C[k < -0.62 && r > 1.6 ? 0 : k < -0.1 ? 1 : k < 0.5 ? 2 : 3]; q.fillRect(X + x, Y + y, 1, 1); }
    if (!f.landed) for (let k = 1; k < 4; k++) { const d = dt - 0.028 * k; if (d < 0 || H(10 + k) < 0.4 + u) continue; const g = fl(i, vx * 0.94, vy * (0.9 - 0.05 * k), d); q.fillStyle = C[1 + (k & 1)]; q.fillRect(Math.round(g.x + (H(14 + k) - 0.5) * 3), Math.round(g.y - 1), 1, 1); }
  }
};
// water thrown: drops on arcs, the big ones round, a sheet low down that falls back
FX_KINDS.edgSplash = (q, e, u, dt) => {
  const S = e.s || 1; for (let i = 0; i < 46 * S; i++) { const H = j => hash2(i, j, e.seed || 3), f = A1FX.fly(e.x + (H(5) - 0.5) * 16 * S, e.y, (H(1) - 0.5) * 210 * S + (e.dx || 0), 40 + 170 * S * H(2), 460, dt, e.fy != null ? e.fy : e.y); if (f.landed || H(4) < u * 1.3 - 0.4) continue; const r = H(3) > 0.7 ? 2 : 1; q.fillStyle = EDG_WATER[1]; q.fillRect(Math.round(f.x), Math.round(f.y) + 1, r + 1, r); q.fillStyle = EDG_WATER[H(6) < 0.3 ? 4 : H(6) < 0.7 ? 3 : 2]; q.fillRect(Math.round(f.x), Math.round(f.y), r, r); }
  // (2026-12-22: a crown of tongues, wide at the foot and broken at the tip; it was a comb of upright lines)
  if (u < 0.55) { const k = Math.sin(u / 0.55 * Math.PI), y0 = e.fy != null ? e.fy : e.y, n = Math.round(9 + 6 * S); for (let i = 0; i < n; i++) { const H = j => hash2(i, j, (e.seed || 3) + 9), z = (i + 0.5) / n * 2 - 1, h = 24 * S * (1 - 0.55 * z * z) * (0.55 + 0.7 * H(1)) * k, w = (2.5 + 3 * H(2)) * Math.sqrt(S); for (let r = 0; r <= h; r++) { const f = r / h, W = Math.max(1, Math.round(w * (1 - f) + 0.6)), X = e.x + z * S * (13 + 16 * u) + z * r * (0.35 + 0.5 * u) + Math.sin(f * 5 + i * 2 + dt * 9), c = f > 0.78 ? 4 : f > 0.45 ? 3 : H(3 + (r >> 2)) < 0.4 ? 1 : 2; if (f > 0.5 && H(20 + (r >> 1)) < 0.25) continue; q.fillStyle = EDG_WATER[c]; q.fillRect(Math.round(X - W / 2), Math.round(y0 - r), W, 1); if (W > 2) { q.fillStyle = EDG_WATER[0]; q.fillRect(Math.round(X + W / 2), Math.round(y0 - r), 1, 1); } } } }
};
// (2026-12-22) RUNNING WATER. Both were a flat slab with square ends (the pour out of the boat, the torn hose, the wave); water comes apart as it goes.
// Along a path P(k), k 0..1, W(k) half as wide: separate strands that swing and thin and break, dark on one side, a pale edge on the other, white only
// here and there, and drops that leave it. g how far it has got (each strand to its own length), o 1 whole .. 0 run dry from the top down.
function edgStream(q, P, W, g, t, o = 1, S = {}) {
  const C = S.C || EDG_WATER, sd = S.seed || 4, n = S.n || 7, A = P(0), Z = P(1), N = Math.max(8, Math.round(Math.hypot(Z.x - A.x, Z.y - A.y) / 2)), run = (S.run || 7) * t, a = Math.hypot(Z.x - A.x, Z.y - A.y) || 1, nx = -(Z.y - A.y) / a, ny = (Z.x - A.x) / a;
  const box = (x, y, w, c) => { q.fillStyle = c; q.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w); };
  for (let pass = 0; pass < 2; pass++) for (let s = 0; s < n; s++) {
    const H = j => hash2(s, j, sd), at = n > 1 ? s / (n - 1) * 2 - 1 : 0, end = g * (0.8 + 0.2 * H(1)), dry = (1 - o) * (0.9 + 0.4 * H(2));
    for (let j = Math.floor(N * dry); j <= N * end; j++) {
      const k = j / N, c = k * N / 9 - run * (0.8 + 0.4 * H(3)), i = Math.floor(c), f = smooth(c - i), v = lerp(hash2(s, i, sd + 1), hash2(s, i + 1, sd + 1), f); if (v < 0.24 + 0.2 * k) continue;
      const p = P(k), off = at * W(k) + (1 + 2.5 * k) * Math.sin(k * 9 + s * 2.1 - t * 13), w = Math.max(1, Math.round((1.5 + 5 * (v - 0.24)) * (S.fat || 1) * (j > N * end - 4 ? 0.6 : 1))), x = p.x + nx * off, y = p.y + ny * off;
      if (!pass) box(x + 1, y + 1, w + 1, C[0]); else { box(x, y, w, C[v > 0.62 ? 2 : 1]); if (v > 0.44) box(x - w / 2 + 0.5, y - w / 4, 1, C[v > 0.86 ? 4 : 3]); }
    }
  }
  for (let i = 0; i < n * 3; i++) { const H = j => hash2(i, j, sd + 7), k = (H(1) + t * (1.3 + H(2))) % 1; if (k > g || k < 1 - o) continue; const p = P(k), off = (H(3) < 0.5 ? -1 : 1) * (W(k) * 1.05 + 2 + 9 * k * H(4)); box(p.x + nx * off, p.y + ny * off + 1, H(5) < 0.3 ? 2 : 1, C[1]); box(p.x + nx * off, p.y + ny * off, H(5) < 0.3 ? 2 : 1, C[H(6) < 0.4 ? 4 : 3]); }
}
// a wave at x, y (its foot) going dir's way, H high, L of it behind: a hollow face with streaks drawn up it, a top that hooks over to a ragged point and
// drips, foam at the foot. o 1 whole .. 0 broken up.
function edgSurge(q, x, y, dir, H, L, t, o = 1, S = {}) {
  const C = S.C || EDG_WATER, sd = S.seed || 3, fr0 = Math.floor(t * 18), R = Math.round(H);
  for (let r = 0; r <= R; r++) {
    const f = r / Math.max(1, H), hook = 0.36 * H * Math.pow(clamp((f - 0.5) / 0.5, 0, 1), 1.1), rag = hash2(r >> 1, fr0, sd) * 3 - 1.5;
    const a = -0.3 * H * Math.sin(Math.PI * clamp(f / 0.82, 0, 1)) + hook + rag, b = Math.min(a - 1, -L * Math.pow(1 - f * f, 1.15) * (1 - 0.35 * f) - 0.4 * H * (1 - Math.pow(f, 9)) + 0.36 * H * Math.pow(f, 7) + 5 * (hash2(r >> 1, fr0 >> 1, sd + 1) - 0.5) * (1 - f));
    let from = null, was = null; const put = e => { if (was) { q.fillStyle = was; const x0 = dir > 0 ? x + e : x - from; q.fillRect(Math.round(x0), Math.round(y - r), Math.max(1, Math.round(from - e)), 1); } };
    for (let d = Math.round(a); d >= b; d--) {
      const in_ = a - d, up = Math.floor((r * 0.8 + in_ * 0.35 - t * 46) / 6), col = Math.floor((in_ + r * 0.5) / 3), z = hash2(col, up, sd + 2), z2 = hash2(Math.floor((d + r) / 5), Math.floor((r + t * 20) / 4), sd + 3);
      let c = in_ > a - b - 2 ? C[0] : f > 0.9 ? C[z < 0.45 ? 4 : 3] : in_ < 1.5 ? C[3] : in_ < 3 && f > 0.6 ? C[4] : f > 0.12 && f < 0.62 && in_ < 0.26 * H ? C[z > 0.8 ? 3 : z > 0.55 ? 2 : 1] : C[z > 0.9 ? 3 : z > 0.42 ? 2 : 1];
      if (r < 4 && z2 > 0.35 + 0.012 * in_) c = C[z2 > 0.7 ? 4 : 3];
      if (z2 < (1 - o) * 1.1 || (in_ > 0.4 * (a - b) && z2 < 0.1 + 0.25 * in_ / Math.max(1, a - b) - 0.12)) c = null;
      if (c !== was) { put(d + 1); was = c; from = d + 1; }
    }
    put(Math.round(b));
  }
  // what drips off the hook, and the foam running ahead of it
  const tip = 0.36 * H; for (let i = 0; i < 9; i++) { const z = hash2(i, fr0 >> 1, sd + 5); if (z > o) continue; const X = x + dir * (tip - 1 - i * 2.2), l = 3 + H * 0.2 * hash2(i, 3, sd + 5) * (1 - i / 9); q.fillStyle = C[i % 3 ? 3 : 4]; q.fillRect(Math.round(X), Math.round(y - H * 0.95 + i), 1 + (i & 1), Math.round(l)); }
  for (let i = 0; i < 14; i++) { const z = j => hash2(i, j + (fr0 >> 1) * 7, sd + 6); if (z(1) > o) continue; const X = x + dir * (z(2) * H * 0.4 - 2), h = 1 + Math.round(3 * z(3)); q.fillStyle = C[z(4) < 0.5 ? 4 : 3]; q.fillRect(Math.round(X), Math.round(y - h - (z(5) < 0.3 ? 4 * z(3) : 0)), 1 + (i & 1), h); }
}
// a thing thrown in an arc from A to B, its picture painted once (paint about 0, 0) and turned in steps. e.h how high, e.spin turns a second
FX_KINDS.edgThrow = (q, e, u, dt, t) => { const k = clamp(u, 0, 1), x = lerp(e.A.x, e.B.x, k), y = lerp(e.A.y, e.B.y, e.drop ? k * k : k) - (e.h || 0) * 4 * k * (1 - k), an = Math.round((e.a0 || 0) + dt * 360 * (e.spin || 0)), st = e.st || (e.st = {}); if (e.tail) for (let i = 1; i < 9; i++) { const j = Math.max(0, k - i * 0.035), X = lerp(e.A.x, e.B.x, j), Y = lerp(e.A.y, e.B.y, e.drop ? j * j : j) - (e.h || 0) * 4 * j * (1 - j); if (j > 0) A1FX.ln(q, X - 1, Y, X + 1, Y, e.tail[Math.min(e.tail.length - 1, i >> 1)], 1 - i * 0.1, i < 4 ? 2 : 1); } const A = Math.round(an / 20) * 20; clbStamp(q, st, String(A), e.box || [-20, -20, 20, 20], () => e.paint(A, u), x, y, { rim: e.rim }); };
// what every blow that lands does: a star on them, dust at their feet, the shake and the sound
function edgLand(X, i, o = {}) { X.hit(i, (b, x, y, out, v) => { if (o.any) o.any(b, x, y, out, v); if (out) return; const big = o.big || b.def.big; if (o.star !== 0) Fx.star({ x, y: y - (o.up || 2), t0: b.L, size: big ? 11 : 8 }); if (o.spray) Fx.spray({ x, y: y - (o.up || 2), ang: View.dirOf(X.u) > 0 ? 0 : 180, n: big ? 14 : 8, speed: big ? 210 : 150, t0: b.L, tones: o.spray }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: big ? 7 : 3, t0: b.L }); if (big) Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y, r: 24, t0: b.L, life: 0.4, floor: true, seed: 2 }); X.shake(b.L, o.amp || (big ? 4.6 : 2), big ? 0.22 : 0.14); if (o.snd) X.play(o.snd, b.L, o.snO); if (o.then) o.then(b, x, y, v); }); }
const edgStreak = (X, i, s, life, T, o) => X.pre(i, s, 'st', (b, t0) => Fx.kind('clbStreak', Object.assign({ v: X.av, T, t0, life, wide: 0.8, hold: 0.14 }, o)));
Object.assign(SOUNDS, {
  edgStep(S, t) { S.thump(t, { f0: 170, f1: 80, dur: 0.06, gain: 0.12 }); S.burst(t, { dur: 0.014, f: 1300, q: 1.4, gain: 0.06 }); },
  edgHeavy(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 34, dur: 0.26, gain: 0.5 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 1500, f1: 300, q: 0.6, gain: 0.26, attack: 0.003 }); },
  edgIron(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 360 * k, dur: 0.7, gain: 0.16, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.02, f: 1900, q: 1, gain: 0.3 }); S.thump(t, { f0: 160, f1: 46, dur: 0.18, gain: 0.4 }); },
  edgChain(S, t, o = {}) { const k = o.k || 1, n = o.n || 7; for (let i = 0; i < n; i++) S.burst(t + i * 0.035 + 0.012 * Math.random(), { dur: 0.012, f: (2100 + 900 * Math.random()) * k, q: 5, gain: 0.12 }); },
  edgSwish(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: o.dur || 0.22, f0: 360 * k, fp: 1500 * k, f1: 500 * k, q: 0.9, gain: 0.22, peak: 0.7 }); },
  edgWind(S, t, o = {}) { S.swish(t, { dur: o.dur || 0.5, f0: 180, fp: 700 * (o.k || 1), f1: 240, q: 0.7, gain: 0.24, peak: 0.7 }); },
  edgTap(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.02, f: 1400 * k, q: 1.6, gain: 0.24 }); S.thump(t, { f0: 260 * k, f1: 110, dur: 0.07, gain: 0.24 }); },
  edgWater(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.5 * k, { filter: 'bandpass', f0: 1700, f1: 480, q: 0.7, gain: 0.32, attack: 0.01 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 700, f1: 200, q: 0.6, gain: 0.26, attack: 0.004 }); for (let i = 0; i < 5; i++) S.burst(t + 0.14 + i * 0.05, { dur: 0.02, f: 900 + 900 * Math.random(), q: 6, gain: 0.05 }); },
});
