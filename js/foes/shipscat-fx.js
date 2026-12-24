'use strict';
// THE SHIP'S CAT (area 5 act 2, plan 77 number 13), its effects and sounds, and where it is when it isn't its turn: on somebody's knees, on his nets, on its rope, or on its way from one to another.
Object.assign(SOUNDS, {
  // it isn't loud. It's mostly in the floor
  shcPurr(S, t, o = {}) { const L = o.L || 1.2, g = o.g || 1; for (let i = 0; i < L * 25; i++) { const z = i / (L * 25), e = Math.sin(Math.PI * Math.min(1, z * 1.1 + 0.05)), out = (z * L * 1.1) % 1 < 0.5 ? 1 : 0.8; S.noise(t + i / 25, 0.034, { filter: 'lowpass', f0: 330 * out, f1: 150, gain: 0.34 * g * e, attack: 0.006 }); } S.tone(t, L, { type: 'sawtooth', f0: 50, f1: 47, gain: 0.05 * g, attack: 0.16 }); },
  // half a word, going up
  shcMrr(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; for (let i = 0; i < 6; i++) { const f = lerp(400, 760, i / 5) * k; S.tone(t + i * 0.03, 0.05, { type: 'triangle', f0: f, f1: f * 1.05, gain: 0.16 * g, attack: 0.008 }); S.tone(t + i * 0.03, 0.05, { type: 'sine', f0: f * 2, f1: f * 2.1, gain: 0.05 * g, attack: 0.008 }); } },
  shcMew(S, t, o = {}) { const k = o.k || 1, g = o.g || 1, L = o.L || 0.5; S.tone(t, L * 0.32, { type: 'triangle', f0: 520 * k, f1: 880 * k, gain: 0.17 * g, attack: 0.03 }); S.tone(t + L * 0.28, L * 0.72, { type: 'triangle', f0: 880 * k, f1: 430 * k, gain: 0.18 * g, attack: 0.02 }); S.tone(t + L * 0.1, L * 0.8, { type: 'sawtooth', f0: 760 * k, f1: 470 * k, gain: 0.035 * g, attack: 0.06 }); S.noise(t + L * 0.1, L * 0.8, { filter: 'bandpass', f0: 1900 * k, f1: 1000 * k, q: 5, gain: 0.07 * g, attack: 0.06 }); },
  // feet. You don't, as a rule
  shcFoot(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.03, { filter: 'lowpass', f0: 900 * k, f1: 260, gain: 0.12 * g, attack: 0.002 }); S.burst(t + 0.004, { dur: 0.006, f: 2600 * k, q: 4, gain: 0.035 * g }); },
  shcLand(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 150 * k, f1: 62, dur: 0.12, gain: 0.42 * g }); S.noise(t, 0.07, { filter: 'lowpass', f0: 1300 * k, f1: 240, gain: 0.26 * g, attack: 0.002 }); },
  shcLeap(S, t, o = {}) { S.swish(t, { dur: 0.2, f0: 380 * (o.k || 1), fp: 1500 * (o.k || 1), f1: 520, q: 1.1, gain: 0.2 * (o.g || 1), peak: 0.45 }); S.burst(t, { dur: 0.012, f: 1500, q: 2, gain: 0.1 * (o.g || 1) }); },
  // the smallest thing that has ever hurt anybody
  shcPat(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.012, f: 1700 * k, q: 1.2, gain: 0.5 * g }); S.thump(t, { f0: 320 * k, f1: 130, dur: 0.06, gain: 0.4 * g }); for (let i = 0; i < 3; i++) S.noise(t + 0.004 + i * 0.012, 0.02, { filter: 'highpass', f0: 4200 + i * 500, f1: 3200, gain: 0.12 * g, attack: 0.001 }); },
  shcScrab(S, t, o = {}) { const L = o.L || 0.36, g = o.g || 1; for (let i = 0; i < L * 44; i++) S.burst(t + i / 44 + 0.006 * (i % 3), { dur: 0.008, f: 2300 + 700 * ((i * 7) % 5) / 5, q: 6, gain: 0.13 * g * (1 - i / (L * 44) * 0.6) }); S.noise(t, L, { filter: 'bandpass', f0: 1700, f1: 900, q: 1.6, gain: 0.08 * g, attack: 0.02 }); },
  shcKnead(S, t, o = {}) { S.noise(t, 0.11, { filter: 'bandpass', f0: 700, f1: 420, q: 1.2, gain: 0.1 * (o.g || 1), attack: 0.03 }); for (let i = 0; i < 3; i++) S.burst(t + 0.03 + i * 0.02, { dur: 0.006, f: 3100, q: 7, gain: 0.05 * (o.g || 1) }); },
});
const SHC_T = ['#5c1c0c', '#c05818', '#ffa040', '#ffe4a8', '#ffffff'];
// three short scratches, close together, none of them long
FX_KINDS.shcScratch = (q, e, u, dt) => { const T = e.T || SHC_T, o = bxPop(dt, 0.04), f = bxFade(u, 0.36), R = e.R, d = e.dir; for (let i = -1; i <= 1; i++) { const pts = [], l = R * (i ? 0.72 : 1) * o, x0 = e.x + i * R * 0.34; for (let j = 0; j <= 10; j++) { const z = j / 10; if (z < smooth((u - 0.45) / 0.55) * 0.9) continue; pts.push([x0 + d * (R * 0.34 * (0.5 - z) + R * 0.16 * Math.sin(Math.PI * z)), e.y + (z - 0.5) * l * 1.3, Math.max(0.5, R * 0.085 * Math.pow(Math.sin(Math.PI * clamp(0.08 + z * 0.84, 0, 1)), 0.8) * (1 - 0.4 * u))]); } if (pts.length > 1) bxStroke(q, pts, T, f, e.seed + i + 2, 1); } };
// something went by at the height of a boot: two low lines that part and curl over
FX_KINDS.shcZip = (q, e, u, dt) => { const T = e.T || SHC_T, o = bxPop(dt, 0.045), f = bxFade(u, 0.38), R = e.R, d = e.dir, g = 1 - Math.exp(-dt * 8); for (const s of [0, 1]) { const pts = [], k0 = 0.8 * smooth((u - 0.3) / 0.7); for (let i = 0; i <= 14; i++) { const z = i / 14; if (z < k0) continue; const c = Math.max(0, z - 0.6) / 0.4; pts.push([e.x + d * (R * (-1.1 + 1.9 * z * o - 0.45 * c * c) + 14 * g), e.y + (s ? 4 : -3) - (s ? -1 : 1) * R * 0.3 * c * c * (0.6 + 0.6 * g), Math.max(0.5, R * (s ? 0.06 : 0.1) * Math.pow(Math.sin(Math.PI * clamp(0.06 + z * 0.88, 0, 1)), 0.9) * (1 - 0.4 * u))]); } if (pts.length > 1) bxStroke(q, pts, s ? [T[1], T[1], T[2], T[3], T[3]] : T, f, e.seed + s, 1); } };
if (typeof EnPaint !== 'undefined') for (const k of ['shcScratch', 'shcZip']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);
// a few short hairs let go at (x, y). They take their time
function shcHair(x, y, t0, n, fy, o = {}) { if (Settings.motion === 'reduced') n = Math.ceil(n / 2); sfkStand(t0, 2.2, () => fy + 6, (q, s) => { for (let i = 0; i < n; i++) { const h = j => hash2(i, j, o.seed || 17), k = 1 - Math.exp(-s * 5), X = x + (h(1) - 0.5) * 44 * k * (o.pw || 1) + Math.sin(s * 3 + h(2) * 6) * 5, Y = Math.min(fy, y - (6 + 16 * h(3)) * k + 13 * s * (0.6 + h(4))); if (s > 1.4 + 0.8 * h(5) || (Y >= fy && s > 1.8)) continue; const a = s * 2 + h(6) * 6; se5Px(q, X, Y, h(7) < 0.4 ? '#ffe4a8' : '#e8882c', 1, 1); se5Px(q, X + Math.cos(a) * 1.4, Y + Math.sin(a) * 1.2, '#c86018', 1, 1); } }); }
// a word or two of what it's like in there: a small z, going up, wobbling
function shcZed(x, y, t0, k = 1) { sfkStand(t0, 1.5, () => 9e3, (q, s) => { const u = s / 1.5, X = Math.round(x + 7 * u + 3 * Math.sin(s * 3)), Y = Math.round(y - 20 * u), n = k > 1 ? 5 : 4; if (u > 0.82 && Math.floor(s * 24) & 1) return; const px = (a, b, c) => { q.fillStyle = c; q.fillRect(X + a, Y + b, 1, 1); }; for (const [dx, dy, c] of [[1, 1, '#3c1c10'], [0, 0, '#ffe4a8']]) for (let i = 0; i < n; i++) { px(i + dx, dy, c); px(i + dx, n - 1 + dy, c); px(n - 1 - i + dx, i + dy, c); } }); }

// ---------------------------------------------------------------- the rope it's decided is its own
const shcRope = () => rftPic('shcRope', [-36, -18, 38, 8], () => { const M = RKT.fuse; for (let i = 0; i < 3; i++) { const y = -1 - i * 3, w = 21 - i * 0.6 + (i & 1) * 1.2, P = [], Q = []; for (let g = 180; g >= 0; g -= 12) P.push({ x: Math.cos(g * D2R) * w, y: y + Math.sin(g * D2R) * 4 - 1 }); for (let g = 180; g <= 360; g += 12) Q.push({ x: Math.cos(g * D2R) * w, y: y + Math.sin(g * D2R) * 3.4 - 1 }); if (i === 2) a5Rope(Q, 1.8, M, 4); a5Rope(P, 1.9, M, 4); } a5Rope([[20, -2], [26, 1], [31, 3], [33, 1]], 1.7, M, 4); });
// ---------------------------------------------------------------- where it is, and what it's doing there, whenever that isn't a move of its own
const SHC_N = Object.keys(SHC_B).filter(n => typeof SHC_B[n] === 'number' && !EDG_SKIP.has(n) && !['nt', 'lean', 'tip', 'drop', 'jy0'].includes(n)), shcArr = v => { const F = View.F, t0 = F && F.arrive && F.arrive[v.u.id]; return t0 != null && F.t < t0 + ARRIVE.shipscat.len + 0.02; };
// a pose out of a list of [second, pose, how long it takes to get into it, how]
function shcKeys(K, s) { let c = SHC_POSES[K[0][1]]; for (const [t, n, b, e] of K) { const N = SHC_POSES[n]; if (s >= t) { c = N; continue; } if (s <= t - b) break; const k = (s - t + b) / b, m = e === 'in' ? k * k : e === 'out' ? 1 - (1 - k) * (1 - k) : e === 'lin' ? k : smooth(k), o = {}; for (const f of SHC_N) o[f] = lerp(c[f], N[f], m); return o; } return c; }
// who it's on, as they're standing on the picture now
function shcOver(V, h) { const g = V.of(h), L = shcSpot(h); return { x: (g ? g.x : h.x) + L.x, y: (g && h.side === 'hero' ? h.y : h.y) + L.y, z: L.z }; }
function shcRest(V, u) {
  const F = V.F, h = shcHas(F, u); if (h) return Object.assign(shcOver(V, h), { pose: 'curl', on: h, fl: 1 }); const b = u.shcBed != null ? F.units.find(q => q.id === u.shcBed) : null; if (b) return { x: b.x + SHC_BED.x, y: b.y + SHC_BED.y, z: SHC_BED.z, pose: 'curl', fl: 1 };
  if (u.gooSt != null) return { x: u.x, y: u.y, z: SHC_COIL, pose: 'gz', fl: shcFaces(F, u) }; return { x: u.x, y: u.y, z: SHC_COIL, pose: null, fl: 1 };
}
// off to R from where it was: down, along, and up. how: 'walk', 'bolt'. Gives { t0, K, P, fl, T }
function shcGoTo(from, R, t0, how, o = {}) {
  const K = o.K ? o.K.slice() : [], P = o.P ? o.P.slice() : [[0, from.x, from.y, from.z]], fl = [[0, 1]], q = P[P.length - 1]; let s = q[0]; const sp = how === 'bolt' ? 330 : 190; let x = q[1], y = q[2];
  if (q[3] > 1) { const d = R.x > x ? 1 : -1, e = d * (how === 'bolt' ? 40 : 24); K.push([s + 0.08, how === 'bolt' ? 'wd' : 'wake', 0.08], [s + 0.18, 'lpA', 0.09], [s + 0.36, 'lpB', 0.12], [s + 0.46, 'ld', 0.08]); fl.push([s + 0.06, d > 0 ? 0 : 1]); P.push([s + 0.12, x, y, q[3]], [s + 0.44, x + e, y + 2, 0, null, how === 'bolt' ? 20 : 8]); s += 0.5; x += e; y += 2; }
  const g = R.x > x ? 1 : -1, X = R.x - g * (R.z > 1 ? 18 : 0), T = Math.max(0.3, Math.hypot(X - x, (R.y - y) * 1.3) / sp); fl.push([s, g > 0 ? 0 : 1]); K.push([s + 0.1, how === 'bolt' ? 'rn' : 'walk', 0.1], [s + T, how === 'bolt' ? 'rn' : 'walk', 0]); P.push([s, x, y, 0], [s + T, X, R.y + 1, 0, 'walk']); s += T;
  if (R.z > 1) { K.push([s + 0.12, 'cr', 0.12], [s + 0.22, 'lpA', 0.09], [s + 0.4, 'ld', 0.1]); P.push([s + 0.14, X, R.y + 1, 0], [s + 0.38, R.x, R.y, R.z, null, 7]); s += 0.42; } fl.push([s + 0.24, R.fl ?? 1]); K.push([s + 0.5, R.pose || 'idle', 0.26]); P.push([s + 0.5, R.x, R.y, R.z]); return { t0, K, P, fl, T: s + 0.52, how };
}
function shcAlong(D, s) { const P = D.P; let i = P.findIndex(q => s < q[0]); if (i === 0) return { x: P[0][1], y: P[0][2], z: P[0][3] || 0 }; if (i < 0) i = P.length; const A = P[i - 1], B = P[Math.min(i, P.length - 1)], k = clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), m = B[4] === 'walk' ? lerp(k, smooth(k), 0.35) : B[4] === 'in' ? k * k : B[4] === 'out' ? 1 - (1 - k) * (1 - k) : B[5] ? k : smooth(k); return { x: lerp(A[1], B[1], m), y: lerp(A[2], B[2], m), z: lerp(A[3] || 0, B[3] || 0, m) + (B[5] || 0) * 4 * k * (1 - k) }; }
// what it's up to at t: null when it's a move of its own, or it's still arriving, or on its way out
function shcNow(V, v, t) {
  const u = v.u; if (!u || u.down || shcArr(v)) return null; let D = v.shcDo; if (D && (t > D.t0 + D.T || t < D.t0 - 0.5)) D = v.shcDo = null; const R = shcRest(V, u);
  if (D) { const s = Math.max(0, t - D.t0), q = shcAlong(D, s), k = smooth(clamp((s - D.T + 0.5) / 0.5, 0, 1)); let f = 1; for (const w of D.fl) if (s >= w[0]) f = w[1]; return { x: lerp(q.x, R.x, D.stay ? 0 : k), y: lerp(q.y, R.y, D.stay ? 0 : k), z: q.z, fl: f, p: shcKeys(D.K, s), live: 0 }; }
  // it's not there any more. It's a bit to one side, and it's not interested
  let dx = 0, dz = 0, p = null; const dt = u.shcDodge != null ? t - u.shcDodge : 9; if (dt >= 0 && dt < 0.2 && v.shcDg0 == null) v.shcDg0 = u.shcDodge; if (v.shcDg0 != null) { const a = t - v.shcDg0, i = clamp(a / 0.2, 0, 1), o = clamp((dt - 0.5) / 0.46, 0, 1); if (o >= 1 || a < 0) v.shcDg0 = null; else if (!R.on) { dx = 32 * smooth(i) * (1 - smooth(o)); dz = -R.z * smooth(i) * (1 - smooth(o)) + (i < 1 ? 14 * 4 * i * (1 - i) : 0) + (o > 0 ? 8 * 4 * o * (1 - o) : 0); p = shcKeys([[0, 'idle', 0], [0.06, 'lpB', 0.06], [0.22, 'ld', 0.08], [0.44, 'stL', 0.2], [9, 'stL', 0]], a); if (o > 0) p = shcKeys([[0, 'stL', 0], [0.12, 'cr', 0.12], [0.28, 'lpB', 0.1], [0.46, 'idle', 0.16]], o * 0.46); } }
  return { x: R.x + dx, y: R.y, z: R.z + dz, fl: R.fl, p: p || (R.pose ? SHC_POSES[R.pose] : null), live: p ? 0 : 1, rest: R };
}
{
  // (view.js only asks a body where its move takes it while it has one: between turns it's put in its place here.) A move that starts before it's got back picks it up from wherever it is
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const r = po0.apply(this, arguments), u = v.u; if (!shcIs(u) || !r || !r.p) return r; const a = this.actOf(v, t); if (u.down && (v.fallT != null || !v.shcWl || a && a.actor === u)) { v.shcW = null; return r; }
    if (a && a.actor === u && a.sf) { const A = v.shcAt; if (v.shcAc !== a) { v.shcAc = a; const S = a.sf.P[0]; v.shcOf = A && v.shcDo ? { x: A.x - S[1], y: A.y - u.y - (S[2] || 0), z: A.z - (S[4] || 0) } : null; } v.shcDo = null; v.shcW = v.shcWl = null; const O = v.shcOf, k = O ? 1 - smooth(clamp((t - a.t0) / 0.5, 0, 1)) : 0; if (k > 0) { r.dx += O.x * k; r.dy -= O.z * k; r.dz = (r.dz || 0) - Math.round(O.y * k); } return r; }
    const W = v.shcW = u.down ? v.shcWl : shcNow(this, v, t); v.shcWl = W; if (!W) return r;          // (its own side is beaten, and the last blow of it is still going on: where it was, until it gets up and goes)
    r.p = Object.assign({}, r.p, { fl: W.fl, dz: 0 }); r.dx = Math.round(W.x - u.x); r.dy = -Math.round(W.z); r.dz = Math.round(u.y - W.y); return r;
  };
  const s0 = ART.shipscat.state; ART.shipscat.state = function (v, p, t, a) {
    const W = v.shcW, u = v.u, q = t + u.id * 1.7; if (!a && W && W.p) { for (const n of SHC_N) p[n] = W.p[n]; if (W.live && W.rest) { p.ar += 0.8 * Math.sin(t * 1.9); p.cy -= 0.4 * Math.sin(t * 1.9); if ((q % 5.3) < 0.14 || ((q % 5.3) > 0.26 && (q % 5.3) < 0.4)) p.ea += 0.6; p.t4 -= 26 * Math.max(0, Math.sin(t * 0.8)) * Math.abs(Math.sin(t * 2.6)); if (W.rest.pose === 'gz') { p.t4 += 40 * Math.sin(t * 5); p.t3 += 14 * Math.sin(t * 5 - 0.7); p.ey = 0; } } }
    if (u.down) p.fl = (v.shcFl || 0) < 0.3 ? 1 : 0; v.flip = p.fl > 0.5; const r = s0.call(this, v, p, t, a); p.wg = p.wg || 0; if (v.alpha > 0 && !u.down) v.shcAt = { x: v.x, y: v.y, z: Math.max(0, -(v.lift || 0)) };
    // feet, and what it says when it's comfortable
    if (v.sfD) { const gal = p.gp > 0.5, n = Math.floor(v.sfD.d / (gal ? 21 : 9)); if (n !== v.shcSt) { if (v.shcSt != null && (p.wg > 0.4 || gal) && (v.lift || 0) > -3 && v.sfD.sp > 20) { Sfx.play('shcFoot', 0, { k: n & 1 ? 1.12 : 0.92, g: gal ? 2.2 : 1 }); if (gal && !(n & 1)) Fx.dust({ x: v.x + (p.fl > 0.5 ? 10 : -10), y: v.y + 1, dir: p.fl > 0.5 ? 1 : -1, n: 2, t0: t }); } v.shcSt = n; } }
    if (!a && W && W.live && W.rest && W.rest.pose === 'curl' && View.F && !View.F.over) { if (v.shcPu == null || t > v.shcPu + 4.6 || t < v.shcPu) { v.shcPu = t; Sfx.play('shcPurr', 0.1, { L: 1.5, g: 0.55 }); shcZed(v.x + 13 * (p.fl > 0.5 ? -1 : 1), v.y - W.z - 16, t + 0.3); shcZed(v.x + 16 * (p.fl > 0.5 ? -1 : 1), v.y - W.z - 20, t + 0.9, 2); } }
    if (!v.shcRp && v.alpha >= 0) { v.shcRp = true; sfkProp(v, '!shcRope', () => u.y - 2, g => rftPut(g, shcRope(), u.x + 1, u.y)); } return r;
  };
  // its name goes under it while it's on somebody: over it, there's a face
  Object.defineProperty(ART.shipscat, 'tagDown', { configurable: true, get() { const v = View.vis && View.vis.find(q => q && q.u.kind === 'shipscat' && !q.u.down); if (!v || !View.F) return 0; const on = v.u.shcOn != null || v.u.shcBed != null || (v.shcW && v.shcW.x < 330); v.shcTg = (v.shcTg || 0) + ((on ? 1 : 0) - (v.shcTg || 0)) * 0.26; return Math.round((66 - Math.min(0, v.lift || 0)) * v.shcTg); } });
  // (under the one at the front there's no room for it: it's left off, and the cat by their name says who has it)
  ART.shipscat.noTag = v => v.u.shcOn != null && v.y > 314 && !(typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id);
}

// ---------------------------------------------------------------- the moves
ART.shipscat.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return; const z = jstZ(av, a, t), on = (k, zt, fn) => { if (z >= zt) X.at(k, t, fn); };
  if (id === 'shcDoze') { on('p', 0.1, q => play('shcPurr', q, { L: 0.7, g: 0.7 })); return; } if (id === 'shcStare') { on('p', 0.3, q => play('shcMew', q, { k: 0.5, g: 0.6, L: 1.0 })); return; }
  if (id === 'shcLeave') { on('p', 0.2, q => play('shcMrr', q, { k: 0.9 })); on('s', 0.7, q => play('shcKnead', q, { g: 1.4 })); return; }
  if (id === 'shcMove') { on('g', 0.2, q => play('shcMrr', q)); if (S.T) { on('j', S.T - 0.28, q => play('shcLeap', q)); on('l', S.T, q => { play('shcLand', q); shcHair(av.x, av.y - 12, q, 3, av.y); }); for (let i = 0; i < 2; i++) on('k' + i, S.T + 0.24 + 0.18 * i, q => play('shcKnead', q)); } return; }
  on('hi', 0.24, q => play('shcMrr', q, { k: id === 'shcDash' ? 1.3 : 1, g: 0.8 }));
  if (id === 'shcSit') {
    for (let i = 0; i < 4; i++) on('w' + i, S.J - 0.4 + i * 0.09, q => play('shcFoot', q, { g: 1.5, k: 1 + 0.1 * (i & 1) })); on('j', S.J + 0.02, q => { play('shcLeap', q, { g: 1.3 }); Fx.dust({ x: av.x + 8, y: av.y + 1, dir: 1, n: 3, t0: q }); });
    X.hit(0, (b, x, y, o, v) => { play('shcLand', b.L, { g: o ? 0.8 : 1.2 }); shake(t, 3, 0.14); shcHair(v.x + 14, v.y - 14, t, 5, b.tgt.y); if (o) Fx.dust({ x: v.x + 16, y: b.tgt.y + 1, dir: 1, n: 3, t0: t }); }, 6);
    if (B[0].grade && S.sat) { for (let i = 0; i < 4; i++) on('k' + i, S.T + 0.24 + 0.18 * i, q => { play('shcKnead', q); if (i & 1) shcHair(av.x + 6, av.y - 8, q, 1, av.y, { seed: 40 + i }); }); on('pu', S.T + 1.1, q => play('shcPurr', q, { L: 1.2 })); } else if (B[0].grade) on('hm', S.T + 0.5, q => play('shcMew', q, { k: 0.86, g: 0.7, L: 0.36 })); return;
  }
  if (id === 'shcNo') {
    on('q', S.pw + 0.1, q => play('shcMew', q, { k: 0.46, g: 0.35, L: 0.56 })); X.pre(0, 0.07, 's', (b, q) => play('shcLeap', q, { k: 2, g: 0.7 }));
    X.hit(0, (b, x, y, o) => { play('shcPat', b.L, { g: o ? 0.8 : 1.3 }); shake(t, o ? 1 : 5, 0.14); if (!o) { V.punch = { t0: t, amp: 0.05, x, y }; shcHair(x, y, t, 2, b.tgt.y); } }, 14); return;
  }
  // round, and round, and nobody knows what it's seen
  on('sk', S.go, q => a5Streak(q, T0 + S.T + 0.12, () => ({ x: av.x, y: av.y + (av.lift || 0) - 9 }), { w: 7, len: 0.3, T: A5_TR.cat, y: () => av.y - 0.6 }));
  on('ey', 0.6, q => play('shcMew', q, { k: 1.2, g: 0.5, L: 0.24 })); on('go', S.go, q => { play('shcScrab', q, { L: 0.4 }); shake(q, 2, 0.12); for (let i = 0; i < 4; i++) Fx.dust({ x: av.x + 8 - i * 5, y: av.y + 1, dir: 1, n: 3, t0: q + 0.05 * i }); });
  B.forEach((b, i) => X.hit(i, (b2, x, y, o, v) => { play('shcPat', b2.L, { k: 0.8 + 0.1 * i, g: o ? 0.7 : 1.1 }); play('shcScrab', b2.L + 0.02, { L: 0.14, g: 0.8 }); shake(t, 3, 0.12); shcHair(x, b2.tgt.y - 10, t, 3, b2.tgt.y, { seed: 20 + i, pw: 1.4 }); Fx.dust({ x, y: b2.tgt.y + 1, dir: 1, n: 3, t0: t }); }, -4)); on('sk2', S.T + 0.24, q => { play('shcScrab', q, { L: 0.3 }); for (let i = 0; i < 4; i++) Fx.dust({ x: av.x, y: av.y + 1, dir: -1, n: 2, t0: q + 0.05 * i }); }); on('ws', S.T + 0.8, q => play('shcMrr', q, { k: 0.8, g: 0.6 }));
};
ART.shipscat.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor); if (!S || !v) return null; const g = a.target; if (a.id === 'shcLeave' || a.id === 'shcMove') return se5Bare(V, a, t, c, v.x - 110, v.x + 110, a.id === 'shcMove' ? (S.T || 1) + 0.6 : 1.7, { z: 1.8, up: 50 });
  if (a.id === 'shcStare' || a.id === 'shcDoze' || !a.blows.length) return null; if (a.id === 'shcDash') { const R = sfkRow(V.F); return se5Frame(V, a, t, c, R.x0 - 130, Math.max(R.x1 + 130, Math.min(600, v.x + 70)), { z: 1.4, up: 70, ease: 4, stay: 1.0 }); }
  const s = t - a.t0, near = a.id === 'shcNo' && s > S.pw; return se5Frame(V, a, t, c, g.x - (near ? 62 : 92), Math.max(g.x + (near ? 82 : 128), v.x + 44), { z: near ? 2.4 : 1.8, up: near ? 34 : 46, y: g.y - 2, ease: near ? 1.9 : 4, stay: 0.7 });
};
{
  // a step back, out from under it. Over it, if it's the floor it's coming along. And across to a friend who can't get up
  SE5_POS.push((v, t, o) => {
    const F = View.F, a = F && (F.act || View.shownLast(t)); if (!a || !a.id || !a.id.startsWith('shc') || Settings.motion === 'reduced' && a.id !== 'shcLift') return null; const X = o && o.x != null ? o.x : v.x, Y = o && o.y != null ? o.y : v.y, U = (o && o.up) || 0;
    if (a.id === 'shcSit' && a.blows[0].tgt === v.u) { const b = a.blows[0], s = t - b.L; if (b.grade && s >= 0 && a.sf && a.sf.sat) return { x: v.u.x, y: v.u.y, up: v.lift || 0 }; if (b.grade !== 'clean' || s < 0 || s > 1.4) return null; const k = smooth(clamp(s / 0.14, 0, 1)) * (1 - smooth(clamp((s - 0.95) / 0.4, 0, 1))), h = clamp(s / 0.2, 0, 1); return { x: X - 21 * k, y: Y, up: U + 8 * 4 * h * (1 - h) }; }
    if (a.id === 'shcDash') { const b = a.blows.find(q => q.tgt === v.u && t > q.L - 0.02 && t < q.L + 0.34); if (!b || b.grade !== 'clean') return null; const k = clamp((t - b.L + 0.02) / 0.34, 0, 1); return { x: X, y: Y, up: U + 17 * 4 * k * (1 - k) }; }
    if (a.id === 'shcLift' && a.actor === v.u && a.shcOf && a.shcOf !== v.u) { const s = t - a.t0, e = a.done ? t - a.lastL : -1, k = smooth(clamp((s - 0.06) / 0.5, 0, 1)) * (1 - smooth(clamp((e - 0.86) / 0.4, 0, 1))), w = clamp((s - 0.06) / 0.5, 0, 1); return { x: lerp(X, a.shcOf.x - 25, k), y: lerp(Y, a.shcOf.y + 1, k), up: U + 3 * Math.abs(Math.sin(w * Math.PI * 2)) }; } return null;
  });
  const on0 = View.on; View.on = function (e) {
    if (e.type === 'land' && e.blow && e.blow.def && e.blow.def.shcS) { const n0 = this.num, own = Object.prototype.hasOwnProperty.call(this, 'num'); this.num = function (w, x, y, n) { if (n === 0) return; return n0.apply(this, arguments); }; try { return on0.apply(this, arguments); } finally { if (own) this.num = n0; else delete this.num; } }
    const r = on0.apply(this, arguments); if (!e.type || !e.type.startsWith('shc')) return r; const V = this, F = V.F, t = e.t != null ? e.t : F.t, c = e.cat || (shcIs(e.unit) ? e.unit : shcCat(F)), v = c && V.of(c), u = e.unit; if (!v) return r; const at = v.shcAt || { x: c.x, y: c.y, z: SHC_COIL }, T = e.type;
    if (T === 'shcOn') { if (e.why === 'trade') { const R = shcRest(V, c); v.shcDo = shcGoTo(at, R, t, 'walk'); const w = v.shcDo.T; Sfx.play('shcMrr', 0.05); Sfx.play('shcLeap', w - 0.84); Sfx.play('shcLand', w - 0.6); Sfx.play('shcPurr', w, { L: 1.2 }); V.num(u, null, 0, u.side === 'enemy' ? "WON'T GET UP" : 'THE CAT IS ON YOU', 'slow', t + w - 0.4); } else V.num(u, null, 0, u.side === 'enemy' ? "WON'T GET UP" : 'THE CAT IS ON YOU', 'slow', t + (e.why === 'own' ? 0.3 : 0.9)); }
    if (T === 'shcOff') {
      if (e.why === 'lift' && e.by) { const g = V.of(e.by), bx = (e.by === u && g ? g.x : u.x) + 19, y = u.y + 2, R = shcRest(V, c); v.shcDo = shcGoTo(at, R, t, 'walk', { K: [[0, 'curl', 0], [0.08, 'wake', 0.08], [0.24, 'hg', 0.16, 'out'], [0.68, 'hg', 0], [0.88, 'ld', 0.12], [1.08, 'st', 0.18], [1.36, 'stL', 0.2], [1.5, 'stL', 0]], P: [[0, at.x, at.y, at.z], [0.1, at.x, at.y, at.z], [0.3, bx, y, 11, 'out'], [0.62, bx + 1, y, 10], [0.88, bx + 21, y, 0, 'in'], [1.5, bx + 21, y, 0]] }); V.num(u, null, 0, 'OFF YOU', 'haste', t + 0.5); Sfx.play('shcMew', 0.16, { L: 0.5, k: 0.92 }); Sfx.play('shcLand', 0.88, { g: 0.7 }); shcHair(at.x, at.y - 14, t + 0.2, 5, at.y); }
      else if (e.why === 'hit') { v.shcDo = shcGoTo(at, shcRest(V, c), t, 'bolt'); Sfx.play('shcMew', 0.02, { k: 1.4, L: 0.24 }); Sfx.play('shcScrab', 0.3, { L: 0.4 }); shcHair(at.x, at.y - 14, t, 8, at.y, { pw: 1.6 }); V.num(u, null, 0, 'IT DID NOT CARE FOR THAT', 'word', t + 0.5); } else if (e.why === 'down' || e.why === 'swap') v.shcDo = shcGoTo(at, shcRest(V, c), t, 'walk');
    }
    if (T === 'shcNope') { const m = e.dmg > 0; v.shcDo = { t0: t, stay: true, T: m ? 1.3 : 0.9, fl: [[0, 1]], P: [[0, at.x, at.y, at.z], [2, at.x, at.y, at.z]], K: m ? [[0, 'curl', 0], [0.12, 'wake', 0.12], [0.26, 'pwB', 0.14], [0.33, 'pwC', 0.06, 'in'], [0.42, 'pwC', 0], [0.62, 'pwB', 0.16], [0.84, 'cr', 0.2], [1.24, 'curl', 0.34]] : [[0, 'curl', 0], [0.2, 'wake', 0.18], [0.46, 'wake', 0], [0.86, 'curl', 0.3]] }; if (m) { V.num(e.unit, null, 0, '1', 'hit', t + 0.33); Sfx.play('shcPat', 0.33, { g: 1.3 }); const g = V.of(e.unit); Fx.kind('shcScratch', { x: (g ? g.x : at.x) + 7, y: at.y - at.z - 20, R: 18, dir: -1, seed: 5, t0: t + 0.33, life: 0.45 }); } Sfx.play('shcMew', 0.06, { k: m ? 0.7 : 0.9, L: 0.26, g: 0.7 }); V.num(e.unit, null, 0, m ? 'NO' : 'ALMOST', 'slow', t + 0.55); }
    if (T === 'shcTrip') { V.num(u, null, 0, 'TRIPPED', 'slow', t + 0.24); } if (T === 'shcGo' && e.why === 'bored') Sfx.play('shcMrr', 0.1, { k: 0.8 }); return r;
  };
  if (typeof FX_LOST_WORD !== 'undefined') FX_LOST_WORD.shcCat = "WON'T GET UP";
}
if (typeof clbIcons === 'function') clbIcons(A => {
  const pal = { a: '#8c3c10', b: '#d4701c', c: '#f8a840', d: '#ffffff', e: '#d8f060', f: '#f07c78' }; A.shcOn = { pal, rows: ['........', 'a.a.....', 'bbb.....', 'bcbbccb.', 'dfdcbcbb', '.dcbcbca', '.ddddbba', 'aabaabaa'] }; A.shcStay = { pal, rows: ['b.....b', 'bb...bb', 'bcbabcb', 'cecbcec', 'cbdfdbc', '.ddddd.', '..ddd..'] };
});
// ---------------------------------------------------------------- the menu says what comes first
{
  const go = () => { const M = Menu, me = () => { const F = App.F, u = F && F.turn; return u && u.shcCat != null && u.side === 'hero' ? u : null; }, on = u => { const F = App.F, c = F && u && shcIs(u) ? shcHas(F, u) : null; return c && c.side === 'hero' ? c : null; };
    // a friend who can't get up: Attack can be aimed at the cat
    const foes0 = M.foes; M.foes = function () { const L = foes0.apply(this, arguments), F = App.F, c = F && shcCat(F), h = c && c.shcOn != null ? shcHas(F, c) : null; return h && h.side === 'hero' && h !== F.turn && this.mode === 'target' && this.pick && !this.pick.item && this.pick.choice && this.pick.choice.cmd === 'attack' && !L.includes(c) ? L.concat([c]) : L; };
    const p0 = M.prompt; M.prompt = function () { const F = App.F; if (me() && ['main', 'skills', 'lore'].includes(this.mode)) { const c = this.cur(); if (c && !['items', 'more', 'back', 'lore', 'skills'].includes(c.id) && !this.whyNot(c)) return 'Lift the cat off first. One clean press, or the turn is over'; } if (this.mode === 'target' && F) { const h = on(F.units[this.targetId()]); if (h && this.pick && this.pick.choice && this.pick.choice.cmd === 'attack' && h !== F.turn) return 'Lift the cat off ' + h.name + ', with one clean press'; if (shcIs(F.units[this.targetId()]) && !me()) return "The cat can't be hit. It will be somewhere else"; } return p0.apply(this, arguments); };
    const dt0 = M.drawTarget; M.drawTarget = function (u, m, t) { if (!shcIs(u)) return dt0.apply(this, arguments); const h = on(u), f0 = typeof foreseeGift === 'function' ? foreseeGift : null; globalThis.foreseeGift = () => (h ? 'lifts it off ' + h.name : "can't be hit"); try { return dt0.apply(this, arguments); } finally { if (f0) globalThis.foreseeGift = f0; } };
  }; if (typeof Menu !== 'undefined') go(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') go(); });
}

// ---------------------------------------------------------------- how it comes, and how it goes
// along the deck with its tail up, as though this is where it lives. Onto the rope, once round, and down
ARRIVE.shipscat = { len: 3.2, there: false, keys: [[0, 'walk', 0], [1.7, 'walk', 0], [1.86, 'cr', 0.14], [1.96, 'lpA', 0.09], [2.14, 'ld', 0.1], [2.34, 'knA', 0.16], [2.52, 'knB', 0.16], [2.68, 'cr', 0.14], [3.0, 'curl', 0.26], [3.2, 'curl', 0]],
  at: (v, s) => { v.shcAs = s; const b = View.F && v.u.shcBed != null ? View.F.units.find(q => q.id === v.u.shcBed) : null, X = b ? b.x + SHC_BED.x - v.u.x : 0, Y = b ? b.y + SHC_BED.y - v.u.y : 0, Z = b ? SHC_BED.z : SHC_COIL, k = clamp(s / 1.74, 0, 1), j = clamp((s - 1.92) / 0.22, 0, 1); return { dx: X + lerp(lerp(212, 19, k), 0, j), dy: -(lerp(0, Z, j) + 7 * 4 * j * (1 - j)) + (b ? Y : 0) }; },
  cues: [[0.5, () => Sfx.play('shcMrr', 0)], [1.92, () => Sfx.play('shcLeap', 0)], [2.14, () => Sfx.play('shcLand', 0, { g: 0.8 })], [2.32, () => Sfx.play('shcKnead', 0)], [2.5, () => Sfx.play('shcKnead', 0)], [2.8, () => Sfx.play('shcPurr', 0, { L: 1.2, g: 0.8 })]] };
// it's had enough. Down, a shake of one foot, and off, not in any hurry
FALL.shipscat = { len: 3.1, lie: 0, at: (v, s) => { v.shcFl = s; const A = v.shcAt || { x: v.u.x, y: v.u.y, z: SHC_COIL }, k = clamp((s - 0.36) / 0.24, 0, 1), w = clamp((s - 0.72) / 2.38, 0, 1); return { dx: A.x - v.u.x + 20 * smooth(k) + (AW + 60 - A.x) * lerp(w, w * w, 0.3), dy: (A.y - v.u.y) * 1 - (A.z * (1 - k) + 7 * 4 * k * (1 - k)) }; },
  keys: [[0, 'wake', 0.1], [0.22, 'cr', 0.14], [0.36, 'lpA', 0.1], [0.5, 'lpB', 0.1], [0.62, 'ld', 0.08], [0.86, 'walk', 0.16], [3.1, 'walk', 0]], cues: [[0.1, () => Sfx.play('shcMrr', 0, { k: 0.86 })], [0.38, () => Sfx.play('shcLeap', 0)], [0.6, () => Sfx.play('shcLand', 0, { g: 0.7 })]] };
