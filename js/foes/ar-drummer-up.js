'use strict';
// THE STORM DRUMMER: the big scenes (docs/plan/87-arena-stone-fire-sky.md 3.4). The storm turns round, COUNT THE SECONDS, The One Under You, how he comes and how he goes. Moves: ar-drummer-moves.js. Him: ar-drummer.js. The storm, the flashes and the thunder: ar-drummer-fx.js. Loads after those.
//
// Whenever he comes down on you out of the air it's the same: DRM_DROP after the top of his jump, to the hundredth.
const DRM_DROP = 0.65, DRM_LAND = { x: 334, y: 292 }, DRM_TOP = 500, DRM_COME = { len: 4.5, at: [0.5, 1.15, 1.75, 2.3, 2.8], k: [4, 3, 2, 1, 0], land: 3.4 }, DRM_GONE = { len: 5.8, down: 0.95 }, DRM_LET = 0.44;
// off (x0, y0, z0) at t0, at the top (Z over the floor) DRM_DROP before T, and down on you at T
const drmDive = (A, t0, T, Z) => s => { const tp = T - DRM_DROP; if (s < t0) return A; if (s >= T) return Object.assign({}, DRM_LAND, { z: 0, sc: 1.12 }); const u = clamp((s - t0) / (tp - t0), 0, 1), w = clamp((s - tp) / DRM_DROP, 0, 1), x = lerp(A.x, DRM_LAND.x, 0.86 * (1 - (1 - u) * (1 - u)) + 0.14 * w), z = s < tp ? lerp(A.z, Z, 1 - (1 - u) * (1 - u)) : Z * (1 - w * w); return { x, y: lerp(A.y, DRM_LAND.y, u), z, sc: lerp(A.sc, 1.12, u) }; };
// how far the picture goes up with him: it catches up with him on the way, so he's in the middle of it at the top, and it's back down just before he is
const drmCamUp = (s, z) => { const U = DRM_ULT, z0 = drmTop(0).z; return s < U.up || s > U.T ? 0 : s < U.top ? Math.max(0, (z - z0) * 0.94 + (z0 * 0.94 - 52) * smooth(clamp((s - U.up) / (U.top - U.up) * 1.5, 0, 1))) : Math.max(0, z * 0.94 - 52); };
Object.assign(DRM_P, {
  call: { th: 1.9, hh: 38, le: -0.16, np: -0.34, ny: 0.1, rf: 6, rh: 25, rs: 9, re: 58, ra: 66, lf: 6, lh: 25, ls: 9, qe: 58, qa: -66, gl: 1, hg: 0.7, hu: 0.9, wr: 0, wl: 0, af: -4, as: 15, bf: 6, bs: -15 },
  sit: { th: 1.95, hh: 4, le: 0.16, si: 0, tw: 0, np: 0.3, ny: 0.2, af: 24, as: 8, au: -5, bf: 24, bs: -8, bu: -8, rf: 21, rh: -10, rs: 11, re: 2, ra: 84, lf: 21, lh: -7, ls: 11, qe: 4, qa: -78, wr: 0, wl: 0, gl: 0.12, hg: 0, hu: 0 },
  // up there: both sticks over his head, arched back like a bow
  arch: { th: 2.5, hh: 40, le: -0.62, np: -0.3, ny: 0.1, tw: 0, si: 0, rf: -10, rh: 24, rs: 12, re: 142, ra: -10, lf: -10, lh: 24, ls: 12, qe: 142, qa: 10, af: 17, as: 9, au: 19, bf: -20, bs: -9, bu: 3, gl: 1.3, hg: 1, hu: 0.3, wk: 0.92, hx: 1.34, wr: 0, wl: 0 },
  // and down: the sticks go first
  dive: { th: 2.5, hh: 34, le: 0.7, np: -0.5, rf: 24, rh: -4, rs: 9, re: -58, ra: 6, lf: 24, lh: -4, ls: 9, qe: -58, qa: -6, af: 14, as: 9, au: 24, bf: -20, bs: -9, bu: 9, gl: 1.5, hg: 1, hu: 0.3, wk: 1, hx: 1.4 },
});
// he comes down on it, it throws him back up, and he's home DRM_BACK later
const DRM_BACK = 0.72, drmAfter = (p, T) => s => { if (s < T + 0.12) return p(s); const k = clamp((s - T - 0.12) / (DRM_BACK - 0.12), 0, 1), A = p(T + 0.05); return { x: lerp(A.x, DRM_HOME.x, k), y: lerp(A.y, DRM_HOME.y, k), z: 92 * 4 * k * (1 - k), sc: lerp(A.sc, DRM_HOME.sc, k) }; };
const drmFly = (p, t0, T) => ({ x: s => p(s).x, y: s => p(s).y, z: s => p(s).z, sc: s => p(s).sc, air: s => (s < t0 ? 0 : s < T ? Math.min(1, (s - t0) * 9, (T - s) * 16) : s < T + 0.12 || s > T + DRM_BACK ? 0 : Math.min(1, (s - T - 0.12) * 14, (T + DRM_BACK - s) * 14)), fl: s => (s < T ? DRM_TAU * smooth(clamp((s - t0) / (T - DRM_DROP - 0.1 - t0), 0, 1)) : s < T + 0.12 ? 0 : DRM_TAU * smooth(clamp((s - T - 0.12) / (DRM_BACK - 0.12), 0, 1))) });
const drmDiveKeys = T => [[T - DRM_DROP - 0.28, DRM_P.tuck, 0.2], [T - DRM_DROP + 0.02, DRM_P.arch, 0.26, 'out'], [T - 0.2, { le: -0.7 }, 0.2], [T - 0.05, DRM_P.dive, 0.13, 'in2'], [T, Object.assign({ th: 2.3, wk: 0, hx: 1 }, drmStrike(2.3, 'b', 15)), 0.05, 'in'], [T + 0.12, DRM_P.crouch, 0.05], [T + 0.26, DRM_P.leap, 0.12, 'out'], [T + 0.5, DRM_P.tuck, 0.16], [T + DRM_BACK, Object.assign({ th: null }, DRM_P.land), 0.1, 'in2'], [T + DRM_BACK + 0.45, DRM_BODY, 0.34]];
Object.assign(DRM_KEYS, {
  // the half. Sticks together over his head, once, and everything starts to move. Then the far one and the near one, at nobody
  turn: M => { const H = DRM_HALF, K = drmTour(M.Q, { point: 0 }); K.push([0.3, DRM_P.wind, 0.26, 'out'], [H.call, DRM_P.call, 0.07, 'in'], [H.call + 0.9, { np: -0.1, ny: 0.6 }, 0.4], [H.still - 1.2, { np: -0.1, ny: -0.5 }, 0.8], [H.still - 0.25, Object.assign({ th: null }, DRM_BODY), 0.34]); return K; },
  under: M => { const T = M.T[0], t0 = T - 1.24, p = drmAfter(drmDive(DRM_HOME, t0, T, 380), T); return [[-1, drmFly(p, t0, T), 0], [t0, Object.assign({}, DRM_P.crouch, { hh: 16 }), 0.24, 'out'], [t0 + 0.12, DRM_P.leap, 0.1, 'out'], ...drmDiveKeys(T)]; },
  // he sits down on the middle one, and lets the storm do it. For the near one he gets up
  count: M => {
    const U = DRM_ULT, mid = drmTop(2), near = drmTop(0), T = U.T, q = U.at[5], go = q - 0.56, p1 = drmPath([[0.18, U.sit - 0.12, DRM_HOME, mid, 60, 1], [go, q, mid, near, 54, 1]]), dv = drmDive(near, U.up, T, DRM_TOP), p2 = drmAfter(dv, T), F2 = drmFly(p2, U.up, T), p = f => s => (s < U.up ? p1(s)[f] : p2(s)[f]);
    return [[-1, { x: p('x'), y: p('y'), z: p('z'), sc: p('sc'), air: s => (s < U.up ? (s > U.sit && s < go ? 1 : p1(s).a) : F2.air(s)), fl: s => (s < U.up ? p1(s).f : F2.fl(s)) }, 0], [0.18, DRM_P.crouch, 0.16, 'out'], [0.3, DRM_P.leap, 0.1, 'out'], [0.62, DRM_P.tuck, 0.2], [U.sit - 0.12, DRM_P.land, 0.08, 'in2'], [U.sit + 0.3, DRM_P.sit, 0.3], [U.faint + 0.5, { ny: -0.9, np: 0.02 }, 0.3], [U.rum + 0.1, { ny: 0.5, np: 0.34 }, 0.5],
      [U.at[0] + 0.1, { ny: -0.7, np: 0.1 }, 0.3], [U.at[1], { ny: 0.1, np: 0.36 }, 0.4], [U.at[3], { np: 0.12, ny: 0.4 }, 0.4], [U.rise - 0.2, { np: -0.2, gl: 0.8, hu: 0.5, hg: 0.4 }, 0.4], [go, DRM_P.crouch, 0.18, 'out'], [go + 0.12, DRM_P.leap, 0.12, 'out'], [q - 0.24, DRM_P.tuck, 0.14], [q - 0.05, DRM_P.wind, 0.13, 'out'], [q, drmStrike(DRM_REST.th, 'b'), 0.05, 'in'], [U.up, Object.assign({}, DRM_P.crouch, { gl: 1, hg: 1 }), 0.1, 'out'], [U.up + 0.14, DRM_P.leap, 0.1, 'out'], ...drmDiveKeys(T)];
  },
  // he's there in the flashes: on the one at the edge of the world, and one nearer each time. All of it gets to you as he does
  come: () => { const C = DRM_COME, Q = C.at.map((at, i) => ({ k: C.k[i], at })), W = Q.map((q, i) => { const d = i ? Math.min(0.5, q.at - Q[i - 1].at - 0.06) : 0.3; return [q.at - d, q.at, drmTop(q.k), 26 + 26 * d, 0, 'hit']; }), l = C.at[4]; W.push([l + 0.14, C.land, DRM_HOME, 40, 1, 'land']); const K = drmGo(W, drmTop(4)); K.push([C.land + 0.3, Object.assign({}, DRM_P.call, { th: 2.2 }), 0.12, 'in'], [C.len - 0.02, Object.assign({ th: null }, DRM_BODY), 0.42]); return K.filter(k => k[0] < C.land + 0.2 || k[0] > C.land + 0.25); },
  // his knees go, the sticks fall out of his hands, and he's on his back
  fall: (M, a, v) => {
    const P = v.drFP || (v.drFP = Object.assign({}, v.drS && v.drS.P ? v.drS.P : DRM_REST)), x0 = P.x, y0 = clamp(P.y, 280, 300), z0 = P.z, x1 = clamp(x0 - 30, 330, 420), D = DRM_GONE.down, sc = 1.08; const drop = clamp(Math.sqrt(Math.max(0, z0) / 560), 0, 0.6);
    return [[0, { x: s => lerp(x0, x1, smooth(clamp(s / 0.6, 0, 1))), y: s => lerp(P.y, y0, clamp(s / 0.4, 0, 1)), z: s => Math.max(0, z0 * (1 - Math.pow(clamp(s / Math.max(0.01, drop), 0, 1), 2))), sc: s => lerp(P.sc, sc, clamp(s / 0.5, 0, 1)), air: s => smooth(clamp((s - 0.46) / 0.3, 0, 1)), fl: s => lerp(P.fl % DRM_TAU > 3 ? P.fl % DRM_TAU - DRM_TAU : P.fl % DRM_TAU, 0, clamp(s / 0.3, 0, 1)) - 1.5 * Math.pow(clamp((s - 0.42) / (D - 0.42), 0, 1), 1.7) }, 0],
      [0.16, { th: 2.7, hh: 28, le: -0.1, np: 0.3, tw: 0.2, si: 0.06, ny: 0, rf: 6, rh: 2, rs: 20, re: 20, ra: -70, lf: 6, lh: -2, ls: 20, qe: 14, qa: 70, wr: 0, wl: 0, gl: 0.4, hg: 0, hu: 0 }, 0.14, 'out'], [0.42, { hh: 27, le: -0.2, np: -0.2, gl: 0, rf: 2, rh: 14, rs: 22, lf: 2, lh: 12, ls: 22 }, 0.26], [DRM_LET, { st: 0 }, 0], [D, { hh: 8.5, le: 0, np: -0.16, th: 2.62, tw: 0, si: 0, rf: -3, rh: 25, rs: 13, lf: -4, lh: 6, ls: 27, af: -5, as: 8, au: 12, bf: -5, bs: -7, bu: 0 }, 0.44, 'in'], [D + 0.1, { hh: 11.5, le: 0.08 }, 0.07, 'out'], [D + 0.24, { hh: 8.5, le: 0 }, 0.12], [2.5, { ny: 0.55, np: -0.05 }, 0.8], [4, { ny: 0.1, np: -0.2 }, 0.9]];
  },
});
DRM_SCENE = (v, t) => { const F = View.F, t0 = F && F.arrive && F.arrive[v.u.id]; if (v.fallT != null) return v.fallFromT === v.fallT && v.fallShownT != null ? { id: 'fall', s: Math.max(0, t - Math.max(v.fallT, v.fallShownT)) } : null; v.drFP = null; return t0 != null && t < t0 + DRM_COME.len ? { id: 'come', s: Math.max(0, t - t0) } : null; };
// ================================================================ what the storm does in them
const drmBlown = v => (v.u.drmBare ? 1 : 0);
DRM_WX.push((W, v, S, t) => {
  const id = S.id, s = S.s, M = S.M, sc = W.sc, D = sc.D; sc.bare = drmBlown(v); sc.skinL = 0; W.dk = 0; W.up = 0; W.rain = 0; W.jump = 0; sc.bx = DRM_LAND.x; sc.by = DRM_LAND.y;
  // rolling: cloud's pushed up at each one's foot
  if (id === 'turn' && W.f > 0 && W.f < 1) for (const d of D) { const [x, y, r] = drumAt(d.p); W.foot = W.foot || []; if (r > 13 && x < 720 && x > -30) { const p = Math.sin(Math.PI * W.f); (W.ft = W.ft && W.ft.t === t ? W.ft : Object.assign([], { t })).push({ x: x - r * 0.24, y: y + 1, r, n: p, seed: Math.floor(d.spin * 1.6) & 1 }); } }
  if (id === 'count') {
    const U = DRM_ULT, last = M.T[M.T.length - 1]; W.dk = smooth(clamp((s - U.dark) / 0.8, 0, 1)) * 0.72 * (1 - smooth(clamp((s - U.up - 0.1) / 0.5, 0, 1))); let fl = 0; for (const f of W.fl) fl = Math.max(fl, f.n); W.dk *= 1 - 0.8 * fl; const e = s - U.faint; if (e >= 0 && e < 0.7) W.edge = drmFlick(e * 0.8); else W.edge = 0; void last;
    const P = S.P, z = drmCamUp(s, P.z); W.up = Math.round(z); const g = s - U.T; if (g >= 0) { sc.bare = Math.max(sc.bare, clamp(g / 0.5, 0, 1)); sc.skinL = Math.max(0, 1 - g / 0.5) * (g < 0.05 || g > 0.1 ? 1 : 0.6); W.jump = g; if (g < 0.44) for (let k = 0; k < 5; k++) { D[k].pic = drmHitPic(g); D[k].fl = drmFlick(g); W.fl.push({ k, d: g, n: drmFlick(g), u: null }); } else for (let k = 0; k < 5; k++) if (!D[k].pic) D[k].pic = 'r' + Math.floor(t * 3.4 + k * 1.3) % 3; }
  }
  if (id === 'under') { const g = s - M.T[0]; if (g >= 0) { sc.skinL = Math.max(0, 1 - g / 0.46) * (g < 0.05 || g > 0.1 ? 1 : 0.6); W.jump = g; if (sc.bare < 1) sc.bare = clamp(g / 0.5, 0, 1); } }
  if (id === 'come') { const C = DRM_COME; let f = 0; C.at.forEach((at, i) => { const d = s - at, k = C.k[i]; if (d >= 0 && d < 0.44) { D[k].pic = drmHitPic(d); D[k].fl = drmFlick(d); f = Math.max(f, d < 0.16 ? 1 : 1 - (d - 0.16) / 0.28); W.fl.push({ k, d, n: drmFlick(d), u: null }); } else if (d >= 0) D[k].pic = 'r' + Math.floor(t * 3.4 + k * 1.3) % 3; const T = at + DRM_DT[k]; if (d >= 0 && d < DRM_DT[k] + 0.5 && k !== 0) W.th.push({ k, d, L: DRM_DT[k], to: { x: [0, 372, 296, 352, 320][k], y: [0, 262, 276, 300, 288][k] } }); void T; }); W.dk = (1 - smooth(clamp((s - C.at[4]) / 0.5, 0, 1))) * 0.86 * (1 - 0.62 * f); W.dkMe = s < C.at[4] ? 1 - f : 0; } else W.dkMe = 0;
  if (id === 'fall') { W.rain = smooth(clamp((s - 0.9) / 1.4, 0, 1)); W.dk = 0.3 * smooth(clamp((s - 0.3) / 2, 0, 1)); for (const d of D) if (s > 0.3) d.pic = ''; }
});
// the thrown-up cloud when he comes down on the one you're standing on: a wall of it, going out over the edge
function drmWall(q, W) { const g = W.jump; if (!(g > 0) || g > 0.62) return; const k = clamp(g / 0.5, 0, 1), R = 24 + 460 * Math.pow(k, 0.8), n = 15; for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI, x = DRM_LAND.x + Math.cos(a) * R * 1.02, y = DRM_LAND.y + Math.sin(a) * R * 0.34, sz = clamp(Math.round(4.6 - 1.7 * k + (i % 3) * 0.4), 2, 5); if (y < 236 || x < -80 || x > 720) continue; const b = DRM_PIL('v', '' + sz + (i & 1) + clamp(Math.floor(k * 3.4), 0, 3)); if (b) q.drawImage(b, Math.round(x - b.width / 2), Math.round(y + 6 - b.height)); } }
if (typeof FIELD_ANIM !== 'undefined') {
  const A = FIELD_ANIM.ardrums, b0 = A.back; let dark = null;
  A.back = function (q, t) {
    const v = drmV(); if (!v || !View.F) return b0.call(this, q, t); const T = View.F.t, W = drmStorm(v, T), P = FIELDS.ardrums.parts; if (W.up > 0) { q.save(); q.translate(0, W.up); if (W.up < 366) b0.call(this, q, t); if (P.high) q.drawImage(P.high, -8, 22 - P.high.height); q.restore(); } else b0.call(this, q, t);
    // the flash you can hardly see, behind the last one
    if (W.edge > 0) { q.save(); q.globalAlpha = 0.34 * W.edge; const g = q.createRadialGradient(246, 138, 4, 246, 138, 92); g.addColorStop(0, '#fff2c0'); g.addColorStop(0.4, '#e8a848'); g.addColorStop(1, 'rgba(60,30,20,0)'); q.fillStyle = g; q.fillRect(120, 40, 250, 104); q.restore(); }
    if (W.jump > 0 && W.up <= 0) drmWall(q, W);
    if (W.dk > 0.01) { q.globalAlpha = W.dk; q.fillStyle = '#05050d'; q.fillRect(-8, -8, AW + 16, AH + 16); q.globalAlpha = 1; void dark; }
    // his shadow on it while he's over you
    { const S = v.drS, p = S && S.P; if (p && (S.id === 'under' || S.id === 'count') && p.z > 60 && W.up < 130 && S.s > (S.id === 'count' ? DRM_ULT.top : S.M.T[0] - 1)) { const k = clamp(1 - p.z / 420, 0, 1); q.fillStyle = '#07060e'; drmGround(q, p.x, p.y + 1 + W.up, 16 + 26 * k, 0.4 + 0.6 * k); } }
  };
  // the rain: only when it's over
  A.front = function (q) {
    const v = drmV(); if (!v || !View.F) return; const T = View.F.t, W = drmStorm(v, T); if (!(W.rain > 0.02)) return; const n = Math.round(230 * W.rain); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 2711), near = i % 3 === 0, sp = near ? 520 : 400, L = near ? 11 : 7, y = ((h(1) * 420 + T * sp) % 420) - 30, x = ((h(2) * 720 - y * 0.12) % 720) - 30; q.fillStyle = near ? '#a9a6c8' : '#6d6a92'; for (let j = 0; j < L; j++) if (near || j % 2 === 0) q.fillRect(Math.round(x - j * 0.12), Math.round(y - j), 1, 1); }
    for (let i = 0; i < Math.round(60 * W.rain); i++) { const p = (T * 3.1 + hash2(i, 5, 2712)) % 1, c = Math.floor(T * 3.1 + hash2(i, 5, 2712)), x = hash2(i, c, 2713) * 640, y = 240 + hash2(i, c, 2714) * 116; if (p > 0.34) continue; q.fillStyle = '#c4c0dc'; const r = 1 + Math.floor(p * 9); q.fillRect(Math.round(x - r), Math.round(y - p * 5), 1, 1); q.fillRect(Math.round(x + r), Math.round(y - p * 5), 1, 1); }
  };
}
// (nobody to point at while the picture's up there with him)
const drmUpNow = () => { const v = View.F && Stage.field === 'ardrums' ? drmV() : null, W = v && v.drW; return !!W && W.F === View.F && W.up > 20; };
if (typeof View !== 'undefined' && View.drawAimFloor) { const af0 = View.drawAimFloor; View.drawAimFloor = function () { if (!drmUpNow()) return af0.apply(this, arguments); }; if (typeof drawAimMarks === 'function') { const dm0 = drawAimMarks; drawAimMarks = function () { if (!drmUpNow()) return dm0.apply(this, arguments); }; } }
// ================================================================ him and you, in them
DRM_MORE.push((S, v, t) => {
  if (S.id === 'fall') { const s = S.s, P = S.P, H = S.stk || (S.stk = {}); S.vv = -0.5 * clamp((s - 1) / 2, 0, 1); S.fire = lerp(0.8, 0.3, clamp((s - 0.6) / 2, 0, 1)); void H; void P; if (P.hh < 14) P.br = 1.4 * Math.sin(s * 2.4); S.noSh = false; if (s >= DRM_LET && !H.p && S.R) H.p = ['r', 'l'].map(n => { const a = S.R.arm[n]; return { p: a.W.slice(), el: Math.asin(clamp(a.d[1], -1, 1)) / D2R, az: Math.atan2(a.d[2], a.d[0]) / D2R }; }); if (H.p) { const hot = lerp(0.85, 0.1, clamp((s - 0.6) / 1.5, 0, 1)), x1 = P.x; S.more = B => H.p.forEach((h, i) => { const d = s - DRM_LET, T = 0.46 + 0.12 * i, k = Math.min(1, d / T), e = d - T, up = e < 0 ? 0 : e < 0.2 ? 7 * 4 * (e / 0.2) * (1 - e / 0.2) : 0, r = k + 0.1 * clamp(e / 0.4, 0, 1), D = smiDir(lerp(h.el, i ? 360 : -360, k) + (e > 0 && e < 0.2 ? 14 * Math.sin(e / 0.2 * Math.PI) : 0), lerp(h.az, i ? 28 : 160, k)), X = smiPerp([0, 1, 0.01], D), Y = smiCross(D, X); drmStick(B, [lerp(h.p[0], x1 + (i ? 30 : -66), r), lerp(h.p[1], 2.6, k) + 26 * 4 * k * (1 - k) * (1 - 0.5 * i) + up, lerp(h.p[2], i ? 34 : 18, r)], D, X, Y, P.sc, 90 + i, hot); }); } } else S.stk = null;
  if (S.id === 'come') { const C = DRM_COME; let f = 0; for (const at of C.at) { const d = S.s - at; if (d >= -0.02 && d < 0.3) f = 1; } if (S.s < C.at[0] - 0.02) S.P.gone = 1; else if (S.s < C.at[4] && !f) S.P.dk = 1; }
  if (S.id === 'count') { const s = S.s, U = DRM_ULT; if (s > U.dark && s < U.rise) S.vv = -0.9 * clamp((s - U.dark) / 0.8, 0, 1); }
  { const W = v.drW; S.dy = W && W.F === View.F ? W.up || 0 : 0; void t; }
});
if (typeof AR_RIDE !== 'undefined') AR_RIDE.push((v, t) => { const b = drmV(), W = b && b.drW; if (!W || W.F !== View.F || Stage.field !== 'ardrums') return 0; let up = -(W.up || 0); const g = W.jump; if (g > 0.02 && g < 0.62) { const k = (g - 0.02) / 0.6, k1 = k < 0.62 ? k / 0.62 : (k - 0.62) / 0.38, h = k < 0.62 ? 26 : 6; up += h * 4 * k1 * (1 - k1); } void t; return up; });
if (typeof Light !== 'undefined') { const at0 = Light.at; Light.at = function () { const r = at0.apply(this, arguments); if (Stage.field !== 'ardrums' || !View.F) return r; const b = drmV(), W = b && b.drW; if (!W) return r; if (W.up > 0) r.sh = 0; if (W.dk > 0) r.shade = Math.max(r.shade, 0.86 * W.dk); return r; }; }
if (typeof ARRIVE !== 'undefined') {
  const C = DRM_COME, snd = (n, o) => () => { if (typeof SOUNDS !== 'undefined' && SOUNDS[n]) Sfx.play(n, 0, o); };
  ARRIVE.arDrummer = { len: C.len, there: true, own: true, keys: [], at: () => ({}), cues: [...C.at.map((at, i) => [at, snd('drmCrackS', { k: C.k[i] })]), ...C.at.map((at, i) => [at + 0.01, snd('drmRumS', { L: DRM_DT[C.k[i]], k: C.k[i], g: 0.7 })]), ...C.at.map((at, i) => [at + DRM_DT[C.k[i]], snd('drmBoomS', { k: C.k[i], g: 0.8 })]), [C.land, (V, v, Q) => { V.shake = { t0: Q, amp: 7, dir: 0, len: 0.4, down: true }; }], [C.land + 0.3, snd('drmClackS', {})]].sort((a, b) => a[0] - b[0]) };
  const D = DRM_GONE.down; FALL.arDrummer = { len: DRM_GONE.len, lie: 99, keys: [], at: () => ({}), cues: [[0.05, snd('drmDropS', {})], [D, (V, v, Q) => { snd('drmFallS', {})(); V.shake = { t0: Q, amp: 4, dir: 0, len: 0.26, down: true }; }], [1.0, snd('drmRainS', { L: 4.6 })]] };
}
