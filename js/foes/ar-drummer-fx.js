'use strict';
// THE STORM DRUMMER: the storm while you're in it, the flashes, the thunder on its way to you, and the drum he rides (docs/plan/87-arena-stone-fire-sky.md 3.4). Moves: ar-drummer-moves.js. The place: js/fields-arena-drums.js. Him: ar-drummer.js. The big scenes: ar-drummer-up.js. Loads after those (but before -up).
//
// A flash: the drum goes white, lightning goes up into the cloud over it, and whoever it's for has a hard black shadow for a moment.
// The thunder: a wave in the cloud, from that drum to them. It gets there exactly DRM_DT later.
const DRM_G5 = ['#4c2410', '#c26a16', '#ffb93a', '#ffeca4', '#ffffff'], DRM_V5 = ['#2a2440', '#544a78', '#8d80b4', '#d2c6e6', '#ffffff'];
// how far each has turned by the time it's at p. (At the five places it's always a third of a turn, so the mark on it fits)
const DRM_SPN = [-3, 0, 2, 5, 8, 12, 17, 24].map(n => n * DRM_TAU / 3), drmSpin = p => { const q = clamp(p + 1, 0, 6.9999), i = q | 0; return lerp(DRM_SPN[i], DRM_SPN[i + 1], q - i); };
// THE STORM TURNS ROUND: f 0..1, where drum k is. All of them two places nearer; the two that are nearest go off past you and come back out on the horizon
const drmRoll2 = (k, f) => (k > 1 ? k - 2 * f : k ? (f < 0.62 ? 1 - 2 * f / 0.62 : 6.4 - 2.4 * (f - 0.62) / 0.38) : f < 0.34 ? -f / 0.34 : 6.5 - 3.5 * (f - 0.34) / 0.66);
// how bright lightning is dt after the flash: on, nearly off, on again, and out
const drmFlick = d => (d < 0 || d > 0.44 ? 0 : d < 0.075 ? 1 : d < 0.125 ? 0.3 : d < 0.19 ? 0.95 : d < 0.3 ? 0.45 * (1 - (d - 0.19) / 0.2) : 0.16 * (1 - (d - 0.3) / 0.14));
const drmHitPic = d => 'h' + (d < 0.045 ? 0 : d < 0.1 ? 1 : d < 0.165 ? 2 : d < 0.24 ? 3 : d < 0.33 ? 4 : 5);
// ---------------------------------------------------------------- the storm at t: what drumScene needs, the flashes and the thunder
const DRM_WX = [];          // (W, v, S, t): what the big scenes change in it, from ar-drummer-up.js
function drmStorm(v, t) {
  let W = v.drW; if (W && W.t === t && W.F === View.F) return W; if (!W || W.F !== View.F) W = v.drW = { F: View.F, on: {}, hit: [], back: [] }; W.t = t;
  const u = v.u, S = drmNow(v, t), M = S.M, s = S.s, turn = M && M.id === 'turn' ? smooth(clamp((s - DRM_HALF.roll) / (DRM_HALF.still - DRM_HALF.roll), 0, 1)) : u.arHalf ? 1 : 0, U = drmSkins(View.F), rg = u.drmR || [];
  W.f = turn; W.fl = []; W.th = []; W.sc = { off: turn, rows: turn, hoop: turn * 2.75 + t * 0.012, sway: t, D: [0, 1, 2, 3, 4].map(k => { const p = turn > 0 && turn < 1 ? drmRoll2(k, turn) : k; return { p, spin: turn > 0 && turn < 1 ? -drmSpin(p) : 0, pic: turn > 0 && turn < 1 ? null : '', fl: 0, hide: false }; }) };
  const ring = (k, i = 0) => 'r' + Math.floor(t * 3.4 + k * 1.3 + i) % 3, D = W.sc.D; if (turn === 0 || turn === 1) for (const d of U) if (!d.down && rg.includes(d.drmK)) D[d.drmK].pic = ring(d.drmK);
  if (M && M.Q) for (const q of M.Q) { const d = s - q.at; if (q.k >= 0 && d >= 0) { D[q.k].pic = d < 0.42 ? drmHitPic(d) : ring(q.k); if (d < 0.44) { D[q.k].fl = Math.max(D[q.k].fl, drmFlick(d)); W.fl.push({ k: q.k, d, u: q.who, n: drmFlick(d) }); } if (d < DRM_DT[q.k] + 0.5) { const to = q.who ? { x: q.who.x, y: q.who.y - 1 } : { x: q.spot[0], y: q.spot[1] }; W.th.push({ k: q.k, d, L: DRM_DT[q.k], to, u: q.who }); } } }
  // what you've done to one of them: every blow on it lights it up, and it goes back at him
  W.hit = W.hit.filter(h => t - h.t < 0.5); for (const h of W.hit) { const d = t - h.t; if (d >= 0) { D[h.k].pic = drmHitPic(d + 0.1); D[h.k].fl = Math.max(D[h.k].fl, drmFlick(d) * 0.6); } }
  W.back = W.back.filter(b => t < b.T + 0.6); for (const b of W.back) { const d = t - b.t0; if (d >= 0) { if (d < 0.44) { D[b.k].pic = drmHitPic(d); D[b.k].fl = Math.max(D[b.k].fl, drmFlick(d)); } W.th.push({ k: b.k, d, L: b.T - b.t0, to: { x: b.x, y: 287 }, him: true }); } }
  for (const f of DRM_WX) f(W, v, S, t); W.cr = drmCrests(W, t); return W;
}
// ---------------------------------------------------------------- the thunder on its way: humps of cloud, one behind the other, the first two with the lightning under them
const DRM_PIL = (c, k) => { const P = FIELDS.ardrums.parts; return P && P[c + k]; };
function drmAlong(h, u) { const [x, y, r] = drumAt(h.k), a = Math.min(1, r / 56), d0 = 1 / a, i = 1 / lerp(d0, 1, clamp(u, 0, 1)), p = d0 > 1.02 ? (i - a) / (1 - a) : u; return { x: lerp(h.x0 ?? x - r * 0.35, h.to.x, p), y: lerp(y + 2, h.to.y, p), k: i }; }
function drmCrests(W, t) {
  const L = []; for (const h of W.th) {
    const n = 9; for (let j = n; j >= 0; j--) { const u = (h.d - j * 0.045) / h.L; if (u <= 0.02 || u >= 1) continue; const p = drmAlong(h, u), w = 118 * lerp(p.k, 1, 0.16) * (0.78 + 0.22 * clamp((p.y - 200) / 130, 0, 1)) * (h.big || 1) * Math.min(1, 0.45 + u * 3); let i = 0; while (i < 5 && DRUM_CR[i] < w * 0.86) i++; L.push({ x: p.x, y: p.y, z: Math.min(p.y, h.to.y), i, hot: j < 2, v: (j + h.k) & 1, sink: clamp(Math.floor((j - 1) / (n - 1) * 4), 0, 3), k: p.k, j }); }
    const d = h.d - h.L; if (d >= 0 && d < 0.46) L.push({ x: h.to.x, y: h.to.y, z: h.to.y, burst: d < 0.05 ? 0 : d < 0.17 ? 1 : 2, a: d < 0.24 ? 1 : 1 - (d - 0.24) / 0.22, v: h.k & 1, up: d < 0.17 ? 0 : (d - 0.17) * 16 });
  } return L.sort((a, b) => a.z - b.z || a.y - b.y);
}
function drmCrest(q, c) {
  if (c.burst != null) { const b = DRM_PIL('b', '' + c.burst + c.v); if (!b) return; q.globalAlpha = clamp(c.a, 0, 1); q.drawImage(b, Math.round(c.x - b.width / 2), Math.round(c.y + 6 - b.height - c.up)); q.globalAlpha = 1; return; }
  const b = DRM_PIL(c.hot ? 'c' : 'v', '' + c.i + c.v + (c.hot ? '' : c.sink)); if (b) q.drawImage(b, Math.round(c.x - b.width / 2), Math.round(c.y + 4 - b.height));
}
// the ones far away are drawn with the storm (after the bank of cloud they've come over), the near ones among you. There's a lane a pixel behind each of your places, and that's where it breaks. All of a wave stays behind whoever it's for (z), so you can always see them
const DRM_YS = { r6: [-1e9, 158], r5: [158, 171], r4: [171, 191], r3: [191, 222], r2: [222, 243] };
// ---------------------------------------------------------------- lightning from the drum up into the cloud over it
function drmZig(x0, y0, x1, y1, w0, w1, amp, n, sd) { const L = [], a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const z = i / n, j = i === n ? 0 : (0.45 + 0.55 * hash2(i, 3, sd)) * amp * (i % 2 ? 1 : -1) * (hash2(i, 5, sd) < 0.16 ? -1 : 1), qx = lerp(x0, x1, z) + nx * j, qy = lerp(y0, y1, z) + ny * j; for (let k = i === 1 ? 0 : 1; k <= 3; k++) { const m = k / 3, zz = (i - 1 + m) / n; L.push([lerp(px, qx, m), lerp(py, qy, m), Math.max(0.4, lerp(w0, w1, zz))]); } px = qx; py = qy; } return L; }
function drmBolt(q, W, f, o) { const d = f.d; if (d > 0.27 || (d > 0.075 && d < 0.115)) return; const half = W.f >= 1 ? 1 : 0, P = DRUM_FL[half][f.k], k = o.r / 56, sd = 2600 + f.k * 17 + (d > 0.1 ? 5 : 0) + Math.round(W.seed || 0), x = o.x + o.r * 0.2, y = o.y - o.r * 2.04, fade = d > 0.19 ? (d - 0.19) / 0.08 : 0, w = (1.4 + 3.4 * k) * (d > 0.1 ? 0.8 : 1); bxStroke(q, drmZig(x, y, P[0], P[1], w, w * 0.5, 7 + 13 * k, 7, sd), DRM_G5, fade, sd, 1); for (const [z, e, l] of [[0.35, 1, 0.34], [0.62, -1, 0.3]]) { const X = lerp(x, P[0], z), Y = lerp(y, P[1], z), D = Math.hypot(P[0] - x, P[1] - y) * l; bxStroke(q, drmZig(X, Y, X + e * D * 0.8, Y - D * 0.6, w * 0.6, 0.5, 4 + 7 * k, 4, sd + 9 + e), DRM_G5, fade, sd + 3, 0.9); } }
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.ardrums = {
  back(q, t) {
    const v = drmV(); if (!v || !View.F) { drumScene(q, { off: 0, rows: 0, hoop: 0, sway: t, D: [0, 1, 2, 3, 4].map(p => ({ p, pic: '', fl: 0 })) }); return; }
    const T = View.F.t, W = drmStorm(v, T), S = v.drS; if (W.all) { W.all(q); return; } const far = L => { for (const c of W.cr) if (c.z >= L[0] && c.z < L[1]) drmCrest(q, c); };
    drumScene(q, W.sc, { at: (n, Q, o) => { if (n === 'drum') { for (const f of W.fl) if (f.k === o.i) drmBolt(q, W, f, o); } else if (DRM_YS[n]) far(DRM_YS[n]); if (n === 'drum' && W.ft) for (const f of W.ft) if (f.t !== 0 && Math.abs(f.x + f.r * 0.24 - o.x) < 1) { let i = 0; while (i < 5 && DRUM_CR[i] < f.r * 1.5) i++; const b = DRM_PIL('v', '' + i + f.seed + (f.n > 0.5 ? 0 : 1)); if (b) q.drawImage(b, Math.round(f.x - b.width / 2), Math.round(f.y + 6 - b.height * (0.4 + 0.6 * f.n))); } if (W.at) W.at(n, q, o); } }); void S;
  },
};
// ================================================================ the drum he rides: off its place, through you, and off past you. It comes back the way all of them come
const DRM_RIDE_V = 440;
function drmRide(M) {
  if (M.rd) return M.rd; const W = M.who, T = M.T, R = 56, n = W.length, x0 = DRM_AT[0][0], y0 = DRM_AT[0][1], P = []; let d = -1; const kick = T[0] - (x0 - W[0].x - R * 0.7) / DRM_RIDE_V; P.push([kick, x0, y0]);
  W.forEach((h, i) => { P.push([T[i], h.x - d * R * 0.7, h.y - 0.8]); if (i < n - 1) { const h2 = W[i + 1], g = T[i + 1] - T[i], X = d < 0 ? Math.min(h.x, h2.x) - 70 : Math.max(h.x, h2.x) + 82; P.push([T[i] + g * 0.47, X, lerp(h.y, h2.y, 0.5)]); d = -d; } });
  const l = P[P.length - 1]; if (d > 0) P.push([l[0] + 0.32, l[1] + 96, l[2] + 16], [l[0] + 0.62, l[1] + 40, 352], [l[0] + 1.15, -90, 372]); else P.push([l[0] + 0.72, -90, l[2] + 10]);
  const at = s => { if (s <= P[0][0]) return { x: x0, y: y0, vx: -1, vy: 0, i: 0 }; let i = 0; while (i < P.length - 2 && s >= P[i + 1][0]) i++; const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(P.length - 1, i + 2)], u = clamp((s - B[0]) / (C[0] - B[0]), 0, 1), h = C[0] - B[0], out = [0, 0], ve = [0, 0]; for (const c of [1, 2]) { const m0 = i ? (C[c] - A[c]) / (C[0] - A[0]) : (c === 1 ? -DRM_RIDE_V * 0.55 : 0), m1 = D === C ? (C[c] - B[c]) / h : (D[c] - B[c]) / (D[0] - B[0]), u2 = u * u, u3 = u2 * u; out[c - 1] = (2 * u3 - 3 * u2 + 1) * B[c] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * C[c] + (u3 - u2) * h * m1; ve[c - 1] = ((6 * u2 - 6 * u) * B[c] + (3 * u2 - 4 * u + 1) * h * m0 + (6 * u - 6 * u2) * C[c] + (3 * u2 - 2 * u) * h * m1) / h; } return { x: out[0], y: out[1], vx: ve[0], vy: ve[1], i }; };
  // (how far it's rolled by then, and which way it's pointing)
  const N = 160, t1 = P[P.length - 1][0], sp = [0]; let was = at(kick); for (let i = 1; i <= N; i++) { const p = at(lerp(kick, t1, i / N)); sp.push(sp[i - 1] + Math.hypot(p.x - was.x, (p.y - was.y) * 2.2) / 56); was = p; }
  const rolled = s => { const z = clamp((s - kick) / (t1 - kick), 0, 1) * N, i = Math.min(N - 1, z | 0); return lerp(sp[i], sp[i + 1], z - i); }; return M.rd = { kick, end: t1, at, rolled, r: y => 56 * (0.8 + 0.2 * clamp((y - 200) / 106, 0, 1.6)) };
}
{
  // the way he's on it: over from home onto the top of it as he kicks it off, feet going the other way, off it again as it gets to the last of you
  const jump = (A, B, k, h) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) + h * 4 * k * (1 - k), sc: lerp(A.sc, B.sc, k) });
  DRM_KEYS.roll = (M, a) => {
    const R = drmRide(M), on = s => { const p = R.at(s), r = R.r(p.y); return { x: p.x, y: p.y + 0.3, z: r * 2.02, sc: 1.08 * r / 56 }; }, k0 = R.kick - 0.5, off = M.T[M.T.length - 1] + 0.12, go = a.done ? off : off, dur = 0.42; void go;
    const at = s => (s < k0 ? DRM_HOME : s < R.kick - 0.06 ? jump(DRM_HOME, on(R.kick), clamp((s - k0) / (R.kick - 0.06 - k0), 0, 1), 40) : s < off ? on(s) : jump(on(off), DRM_HOME, clamp((s - off) / dur, 0, 1), 46)), air = s => (s < k0 || s > off + dur ? 0 : s < R.kick - 0.06 ? Math.min(1, (s - k0) * 14, (R.kick - 0.06 - s) * 14) : s > off ? Math.min(1, (off + dur - s) * 14) : 0);
    const th = s => { if (s < R.kick || s > off) return null; const p = R.at(s); return { p, a: Math.atan2(Math.max(-0.2, p.vy) * 1.7, p.vx) }; }, step = s => R.rolled(s) * 1.9, foot = (s, o) => { const c = Math.cos(step(s) + o); return [9 * Math.sin(step(s) + o), Math.max(0, 9 * c)]; };
    return [[-1, { x: s => at(s).x, y: s => at(s).y, z: s => at(s).z, sc: s => at(s).sc, air, fl: s => (s > off && s < off + dur ? DRM_TAU * smooth((s - off) / dur) : s > k0 && s < R.kick - 0.06 ? DRM_TAU * smooth((s - k0) / (R.kick - 0.06 - k0)) : 0) }, 0], [k0, DRM_P.crouch, 0.2, 'out'], [k0 + 0.14, DRM_P.leap, 0.12, 'out'], [k0 + 0.34, DRM_P.tuck, 0.14], [R.kick - 0.06, DRM_P.land, 0.06, 'in2'],
      [R.kick + 0.16, { th: s => { const h = th(s); return h ? h.a : DRM_REST.th; }, hh: 27, le: s => 0.28 + 0.1 * Math.sin(step(s) * 2), si: s => { const h = th(s); return h ? clamp(h.p.vy / 500, -0.3, 0.3) : 0; }, np: -0.3, ny: 0, tw: s => 0.2 * Math.sin(step(s)), rf: s => 10 + 5 * Math.sin(step(s)), rh: 9, rs: 21, re: 40, ra: -58, lf: s => 10 - 5 * Math.sin(step(s)), lh: 9, ls: 21, qe: 40, qa: 58, af: s => foot(s, 0)[0], as: 7, au: s => foot(s, 0)[1], bf: s => foot(s, Math.PI)[0], bs: -7, bu: s => foot(s, Math.PI)[1], gl: 0.9, hg: 0.5, hu: 0.3 }, 0.16],
      [off, Object.assign({ th: null, si: null }, DRM_P.leap), 0.08, 'out'], [off + 0.24, DRM_P.tuck, 0.14], [off + dur, DRM_P.land, 0.08, 'in2'], [off + dur + 0.44, DRM_BODY, 0.32]];
  };
  // it's gone from its place for as long as he's out with it, and then it comes rolling back in
  DRM_WX.push((W, v, S) => { const M = S.M; if (!M || M.id !== 'roll') return; const R = drmRide(M), s = S.s, b = R.end + 0.12, d = W.sc.D[0]; if (s < R.kick) return; if (s < b) d.hide = true; else if (s < b + 0.8) { const p = -1 + smooth(clamp((s - b) / 0.8, 0, 1)) * 0.9999; d.p = p; d.pic = null; d.spin = -drmSpin(p); } W.rd = s < R.end ? R : null; });
}
let drmRideC = null;
function drmRideDraw(q, v, t) {
  const S = v.drS, W = v.drW; if (!S || !W || !W.rd || S.s < W.rd.kick) return; const R = W.rd, p = R.at(S.s), r = Math.round(R.r(p.y)), h = Math.atan2(p.vy * 2.2, p.vx), yaw = clamp(-(p.vx < 0 ? Math.PI - Math.atan2(p.vy * 2.2, p.vx) : -Math.atan2(p.vy * 2.2, p.vx)), -9, 9), k = clamp((S.s - R.kick) / 0.12, 0, 1); let y = yaw; while (y > Math.PI) y -= DRM_TAU; while (y < -Math.PI) y += DRM_TAU; y = clamp(y, -1.45, 1.45); y = lerp(-0.5, y, k); void h; void t;
  q.fillStyle = '#0c0a16'; drmGround(q, p.x, p.y + 1, r * 0.92, 0.7); drmRideC = drumPic(r, { yaw: y, el: 0.12, spin: (p.vx < 0 ? -1 : 1) * R.rolled(S.s), dim: 0, gold: 0.5 }, drmRideC); const m = (drmRideC.width - 1) / 2; q.drawImage(drmRideC, Math.round(p.x) - m, Math.round(p.y - r * 1.02) - m);
}
// ================================================================ hooking it in
if (typeof AR_BARE !== 'undefined') AR_BARE.add('ardrums');
if (typeof a6Need === 'function') a6Need('arDrummer', ['ardrums']);
if (typeof View !== 'undefined') {
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), u = this.F && drmHim(this.F); if (!u) return r; const v = this.of(u); v.drW = null; const Y = [...new Set(this.F.units.filter(h => h.side === 'hero').map(h => h.y - 1))].sort((a, b) => a - b).concat(346); Y.forEach((y, i) => sfkProp(v, '!drmL' + i, () => y, (q, t) => { const W = drmStorm(v, t); if (W.all) return; if (W.up) { q.save(); q.translate(0, W.up); } const lo = i ? Y[i - 1] : 242.99, hi = i > Y.length - 2 ? 1e9 : y; for (const c of W.cr) if (c.z > lo && c.z <= hi) drmCrest(q, c); if (W.up) q.restore(); }));
    sfkProp(v, '!drmRd', () => { const S = drmNow(v, View.F.t), W = drmStorm(v, View.F.t); return W.rd ? W.rd.at(S.s).y : -1e4; }, (q, t) => drmRideDraw(q, v, t)); return r; };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (!this.F) return r; const u = drmHim(this.F), v = u && this.of(u); if (!v) return r; const W = drmStorm(v, this.F.t);
    if (e.type === 'drmStruck') W.hit.push({ k: e.k, t: e.t ?? this.F.t }); if (e.type === 'drmBack') W.back.push({ k: e.k, t0: e.t0, T: e.T, x: (v.drS && v.drS.P ? v.drS.P.x : u.x) - 2 }); if (e.type === 'land' && e.blow && e.blow.struckU && e.blow.struckU.kind === 'arDrum') W.hit.push({ k: e.blow.struckU.drmK, t: e.t ?? this.F.t }); return r;
  };
  // the flash is for one of you: hard light from that drum's side, and a long black shadow away from it. The others go a bit darker
  let who = null; const ph0 = View.posHook; View.posHook = function (v, t) { who = v; return ph0 ? ph0.apply(this, arguments) : null; };
  if (typeof Light !== 'undefined') { const at0 = Light.at; Light.at = function (x) {
    const r = at0.apply(this, arguments); if (Stage.field !== 'ardrums' || !View.F || !who) return r; const b = drmV(), W = b && b.drW; if (!W) return r; r.shade *= 0.55; r.sh *= 0.9; if (who.u.side !== 'hero') return r; let me = 0, oth = 0, X = 0; for (const f of W.fl) { const n = clamp(1.25 - f.d / 0.36, 0, 1); if (f.u === who.u) { if (n > me) { me = n; X = drumAt(f.k)[0]; } } else if (f.u) oth = Math.max(oth, n); }
    if (me > 0) { const s = x < X ? -1 : 1; r.shade = lerp(r.shade, 0, me); r[s < 0 ? 'rimR' : 'rimL'] = lerp(r.rimR, 1, me); r.sx = lerp(r.sx, s * 1.5, me); r.sy = lerp(r.sy, 0.5, me); r.sh = lerp(r.sh, 0.85, me); } else if (oth > 0) r.shade = Math.max(r.shade, 0.5 * oth); return r;
  }; }
}
