'use strict';
// THE OUTRIDER (plan 56): how she is drawn riding her moves, the horse as a second target, the trails, the wall of dust, the sounds.
// Her element is dust and speed: one rolling body of dust, a white streak down the lance, clods on every turn.

// ---------------------------------------------------------------- the horse: a target of its own with no picture of its own (hers is of them both)
ART.outhorse = { rest: 'idle', hz: 60, poses: OU_POSES, mirror: true, tagFoot: true, ownFall: true, hitY: 26, hitX: 14, front: 28, tall: 46, mass: 2.2, face: { x: 36, y: -52, size: 30 },
  noTag(v, t) { const u = View.F && ouOf(View.F), a = View.F && View.F.act; return !!(u && (u.down || a && a.actor === u && a.move.ouRide)); },          // (its bar waits while they're riding)
  draw(p, st, o) { if (p.sl !== 3) return ART.outrider.draw(p.sl === 2 ? p : Object.assign({}, p, { sl: 2, rn: 0 }), st, o); prBegin(-2, -4, 2, 2); prPart(); prNoRim(); prDot(ouV(0, 0), castRamps(OU) && OU.R.horse.d); sprKeep(st, false); },
  hurt(h) { const H = OU_POSES.hurtH, o = {}; for (const c of OU_MOVED) o[c] = H[c]; return o; }, cloth(p, t) { return p.sl === 3 ? {} : { tail: ART.outrider.cloth(p, t).tail }; }, state(v, p) { v.shK = 0; v.alpha = 0.004; p.sl = 3; } };          // (loose, it has a body and a state of its own: outrider-onfoot-moves.js)

// ---------------------------------------------------------------- riding a move
const ouRun = (v, p, d, sp) => {          // a walk as she moves off, a canter over it, and a gallop over that
  const c = smooth(clamp((sp - 70) / 90, 0, 1)), g = smooth(clamp((sp - 285) / 55, 0, 1)), w = smooth(clamp(sp / 45, 0, 1));
  if (w <= 0) { v.ouPh = null; return; }
  if (g >= 0.5) { if (g < 1) ouGait(p, 'canter', d / OU_GAIT.canter.stride); ouRide(v, p, 'gallop', d, g); }
  else if (c >= 0.5) { if (c < 1) ouGait(p, 'walk', d / OU_GAIT.walk.stride); ouRide(v, p, 'canter', d, c); if (g > 0) ouGait(p, 'gallop', d / OU_GAIT.gallop.stride, g); }
  else { ouRide(v, p, 'walk', d, w); if (c > 0) ouGait(p, 'canter', d / OU_GAIT.canter.stride, c); }
};
// how much of the gait is laid over the pose: none while the horse bucks, rears, strikes or stands
function ouGaitW(a, T) {
  const s = T - a.t0, B = a.blows; let w = 1; const off = (t0, t1, i = 0.14, o = 0.2) => { w = Math.min(w, 1 - smooth(clamp((T - t0 + i) / i, 0, 1)) * (1 - smooth(clamp((T - t1) / o, 0, 1)))); };
  for (const b of B) if (b.def.ou === 'kick' && !(a.done && b.i >= a.bi)) off(b.L - 0.12, b.L + 0.3);
  for (const b of B) if (b.def.ou === 'tramp' && !(a.done && b.i >= a.bi)) off(b.L - 0.12, b.L + 0.08, 0.12, 0.2);
  if (a.id === 'ouRear') off(a.t0 + 1.1, B[B.length - 1].L + 0.34); if (a.id === 'ouHeels') off(a.t0 + 1.34, B[0].L + 0.34);
  return s < 0 ? 0 : w;
}
// a trail's points, kept on the fighter: { t, x, y }
const ouMark = (v, k, t, q) => { const R = v.ouTr || (v.ouTr = {}), L = R[k] || (R[k] = []); if (L.length && t <= L[L.length - 1].t) { if (t < L[L.length - 1].t - 0.05) L.length = 0; else return; } L.push({ t, x: q.x, y: q.y }); if (L.length > 40) L.shift(); };
// the horse at W on its way, drawn there, its gait over the pose (w of it), and the dust it leaves
function ouCarry(v, p, t, W, w) {
  const facing = W.c > 0, zz = v.ouZ = W.z || 1; if (v.st) v.st.ouS = zz;
  v.x = Math.round(W.x); v.y = Math.round(W.y); p.fl = facing ? 1 : 0; v.flip = facing; p.tn = Math.max(0.34, Math.abs(W.c)); p.wd = Math.max(p.wd * (W.sp > 60 ? 1 : 0.4), clamp(W.sp / 330, 0, 1));
  const legs = {}; if (w < 1) for (const l of OU_LEGS) for (const c of 'xuc') legs[l + c] = p[l + c]; const body = ['hy', 'hr', 'nk', 'hk', 'drop'].map(c => [c, p[c]]);
  if (w > 0) { ouRun(v, p, W.d, W.sp); if (w < 1) { for (const k in legs) p[k] = lerp(legs[k], p[k], w); for (const [c, n] of body) p[c] = lerp(n, p[c], w); } } else v.ouPh = null;
  if (W.sp > 110 && w > 0.5) {          // (one every 6 px she goes, however far apart the frames are)
    const L = v.ouCloud || (v.ouCloud = []), q = L[L.length - 1]; if (q && (t < q.t || W.d < q.d && t - q.t < 0.2)) L.length = 0;
    const z = L[L.length - 1], near = z && W.d > z.d && t - z.t < 0.25, n = near ? Math.floor((W.d - z.d) / 6) : 1, x1 = W.x + (facing ? 14 : -14) * zz, r = clamp((W.sp - 60) / 290, 0.3, 1) * (W.big || 1);
    for (let k = 1; k <= n; k++) { const f = near ? k / n : 1, d = near ? lerp(z.d, W.d, f) : W.d; L.push({ t: near ? lerp(z.t, t, f) : t, d, x: near ? lerp(z.x, x1, f) : x1, y: near ? lerp(z.y, W.y, f) : W.y, r, z: zz, s: facing ? 1 : -1, n: Math.round(d / 6) }); } while (L.length > 120) L.shift();
  }
}
function ouMarks(v, p, t, a, T) {
  // what leaves a trail: the point of the lance in a pass, its butt in the ring, the feet that strike
  const O = ouRig(p), near = (k, i, o) => a.blows.some(b => k.includes(b.def.ou) && T > b.L - i && T < b.L + o && !(a.done && b.i >= a.bi));
  if (near(['lance', 'back'], 0.26, 0.12)) ouMark(v, 'tip', t, ouAt(v, O.tip)); if (near(['ring', 'ringFar'], 0.2, 0.2)) ouMark(v, 'butt', t, ouAt(v, O.lance(-O.lg)));
  if (near(['kick', 'heels'], 0.12, 0.2)) { ouMark(v, 'nh', t, ouAt(v, O.nh.P[4])); ouMark(v, 'fh', t, ouAt(v, O.fh.P[4])); }
  if (near(['rear'], 0.14, 0.04)) { ouMark(v, 'nf', t, ouAt(v, O.nf.P[4])); if (a.bi > 0) ouMark(v, 'ff', t, ouAt(v, O.ff.P[4])); }
  v.ouO = O;
}
{
  const st0 = ART.outrider.state;
  ART.outrider.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    const u = v.u, T = a && View.dispTime ? View.dispTime(a, t) : t;
    if (a && a.move.ouRide && !u.down) {
      const W = ouWay(a, T), w = ouGaitW(a, T); ouCarry(v, p, t, W, w);
      if (a.id === 'ouRear' && p.hr < -20) p.pw = (T - a.t0) * 11;
      ouMarks(v, p, t, a, T); v.ouJog = 0; return;
    }
    // standing by, the gait still shows: at a Canter the horse jogs on the spot, at a Gallop it won't stand at all. Winded, its head is on the floor
    const F = View.F, arr = F && F.arrive && F.arrive[u.id], still = !a && !u.down && !u.broken && !(v.react && t >= v.react.t0) && !(arr != null && t < arr + ARRIVE.outrider.len) && !(v.ouSee > 0) && v.ouPat == null, g = ouGaitOf(u), dt = clamp(t - (v.ouJT == null ? t : v.ouJT), 0, 0.1); v.ouJT = t;
    const go = (k, on, s) => (v[k] = clamp((v[k] || 0) + (on ? dt : -dt) / s, 0, 1)), j = smooth(go('ouJog', still && g > 0 && !u.winded, 0.5)), b = smooth(go('ouTire', u.winded && !u.down && !(v.react && t >= v.react.t0) && !a, 0.5));
    if (j > 0) {
      const gg = v.ouJG = g || v.ouJG || 1, hz = gg > 1 ? 2.1 : 1.45, ph = v.ouJP = (v.ouJP || 0) + dt * hz, s = Math.sin(ph * Math.PI), A = Math.abs(s) * j, H = gg > 1 ? 8.5 : 5, side = s > 0, n = Math.floor(ph);
      for (const l of OU_LEGS) { const up = (l === 'nf' || l === 'fh') === side ? A : 0; p[l + 'x'] = lerp(p[l + 'x'], (l[1] === 'h' ? 2 : 1) + 2.5 * up, j); p[l + 'u'] = lerp(p[l + 'u'], H * up, j); p[l + 'c'] = lerp(p[l + 'c'], 0.95 * up, j); }
      p.hy += (0.6 - (gg > 1 ? 2.2 : 1.3) * A) * j; p.drop += 0.4 * (1 - A) * j; p.nk += (gg > 1 ? -5 : -1) * j + 2 * A; p.hk += (gg > 1 ? 14 : 7) * j - 2 * A; p.mw = ph * 3; p.wd = Math.max(p.wd, (gg > 1 ? 0.3 : 0.14) * j);
      if (gg > 1) { p.er = Math.max(p.er, 0.6 * j); p.wa += 10 * j; }
      if (n !== v.ouJN) { if (v.ouJN != null && j > 0.6) for (const l of OU_LEGS) if ((l === 'nf' || l === 'fh') !== (n % 2 === 0)) { const x = v.x + View.dirOf(u) * (l[1] === 'h' ? -15 : 17); Fx.kind('ouDust', { x, y: v.y - (l[0] === 'f' ? 1 : 0), d: l[1] === 'h' ? -1 : 1, r: gg > 1 ? 4 : 2.2, n: 3, t0: t, life: gg > 1 ? 0.6 : 0.35, seed: n % 9 + (l[1] === 'h' ? 4 : 0) }); } v.ouJN = n; if (gg > 1 && n % 5 === 0) ouPuff(v, t, n); }
    }
    if (b > 0) {
      const P = OU_POSES.wBlow, br = Math.sin(t * 5.2); for (const c of OU_MOVED) p[c] = c in OU_SWITCH ? (b > 0.5 ? P[c] : p[c]) : lerp(p[c], P[c], b);
      p.hy += 1.1 * br * b; p.nk += 2.6 * br * b; p.hk -= 2 * br * b; const n = Math.floor(t * 5.2 / (2 * Math.PI)); if (v.ouBN !== n) { v.ouBN = n; if (b > 0.5) ouPuff(v, t, n); }
    }
    if (a && a.move.ouRests) { const s = T - a.t0, br = Math.sin(t * 5.2) * (1 - smooth(clamp((s - 1.2) / 0.6, 0, 1))); p.hy += 1.1 * br; p.nk += 2.6 * br; ouPats(p, s - 0.6); ouPats(p, s - 1.2); const n = Math.floor(t * 5.2 / (2 * Math.PI)); if (v.ouBN !== n) { v.ouBN = n; if (s < 1.6) ouPuff(v, t, n); } }
  };
}
const ouPuff = (v, t, n) => { const b = ouAt(v, ouRig(v.p).Th(ouV(32.6, -33))); for (const i of [0, 1]) Fx.kind('ouBreath', { x: b.x + i, y: b.y + i, d: View.dirOf(v.u), t0: t + i * 0.07, life: 0.8, seed: n + i * 3 }); };

// ---------------------------------------------------------------- trails
// (drawn over her) a band along the points, thin and dark at its old end, white and as wide as w at the new one
function ouBand(q, L, t, life, w, cols) {
  for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], k = 1 - (t - B.t) / life; if (k <= 0 || t < B.t - 0.02 || B.t - A.t > 0.09) continue; const n = Math.max(1, Math.ceil(Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y)))), r = w * k * k; if (n > 90) continue;
    for (let j = 0; j < n; j++) { const x = lerp(A.x, B.x, j / n), y = lerp(A.y, B.y, j / n), h = Math.max(1, Math.round(r)); q.globalAlpha = Math.ceil(clamp(k * 1.4, 0, 1) * 4) / 4; q.fillStyle = cols[k > 0.75 ? 0 : k > 0.5 ? 1 : k > 0.25 ? 2 : 3]; q.fillRect(Math.round(x), Math.round(y - h / 2), 1, h); if (k > 0.55 && h > 2) { q.fillStyle = cols[0]; q.fillRect(Math.round(x), Math.round(y), 1, 1); } } }
  q.globalAlpha = 1;
}
const OU_WHITE = ['#ffffff', '#e6eef6', '#a8bccc', '#6a7a8c'], OU_EARTH = ['#fff0dc', '#d8a888', '#9c7460', '#5a3e38'];
{ const do0 = ART.outrider.drawOver; ART.outrider.drawOver = function (q, v, t) { if (do0) do0.call(this, q, v, t); const R = v.ouTr; if (!R) return; for (const k in R) if (R[k].length) ouBand(q, R[k], t, k === 'tip' ? 0.13 : 0.17, k === 'tip' ? 2 : k === 'butt' ? 4 : 5, k === 'tip' || k === 'butt' ? OU_WHITE : OU_EARTH); }; }

// the camera in the two long rides: out on the whole field while she has ground to cover, so she is never out of the picture, and in toward
// whoever is struck, a little, for each blow
const OU_WIDE = { ouPass: 0.34, ouRing: 0.16 };
ART.outrider.cineCam = function (V, a, t, c) {
  if (!(a.id in OU_WIDE)) return c; const end = isFinite(a.endT) ? a.endT : a.lastL + 9;
  const k = smooth(clamp((t - a.t0) / 0.6, 0, 1)) * (1 - smooth(clamp((t - end + 0.1) / 0.5, 0, 1))); if (k <= 0) return c;
  let x = AW / 2, y = AH / 2, z = 1;
  if (Settings.motion !== 'reduced') for (const b of a.blows) {
    const d = t - b.L, i = d < 0 ? smooth(clamp(1 + d / 0.5, 0, 1)) : 1 - smooth(clamp((d - 0.08) / 0.5, 0, 1)), h = b.tgt || a.target; if (i <= 0) continue;
    const m = i * OU_WIDE[a.id]; z += m; x = lerp(x, h.x + 30, i * 0.6); y = lerp(y, h.y - 30, i * 0.6);
  }
  z = Math.min(z, 1.4); x = clamp(x, AW / 2 / z, AW - AW / 2 / z); y = clamp(y, AH / 2 / z, AH - AH / 2 / z);
  return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
};

// the dust she leaves: puffs laid every few pixels she goes, rolling up into one another and away, so it is one long body behind her
ART.outrider.drawBack = function (q, v, t) {
  const L = v.ouCloud; if (!L || !L.length) return; q.imageSmoothingEnabled = false;
  for (const e of L) {
    const life = 0.75 + 0.55 * e.r, u = (t - e.t) / life; if (u < 0 || u >= 1) continue; const h = hash2(e.n, 3, 17), g = hash2(e.n, 4, 17), c = ouPf(e.n * 5 % 9), k = easeOut(u), z = e.z || 1, w = Math.max(2, Math.round(c.width * (0.42 + 0.2 * h + (0.65 + 0.4 * g) * k) * (0.45 + 0.55 * e.r) * z));
    q.globalAlpha = Math.ceil((0.85 * (1 - u) + 0.1) * 6) / 6; q.drawImage(c, 0, 0, c.width, c.height, Math.round(e.x + e.s * (6 + 12 * k) * z - w / 2), Math.round(e.y + (2 + (g - 0.5) * 5) * z - w * 0.72 - (3 + 13 * h) * k * e.r * z), w, w);
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- effects
// the lance goes through: one long thin lens of white along its line, and the dust behind them torn open by it
FX_KINDS.ouThrough = function (q, e, u, dt) {
  const L = 92, k = easeOut(Math.min(1, u * 2.4)), x0 = e.x - e.d * 26, x1 = e.x + e.d * L * k, f = 1 - u;
  for (let i = 0; i <= Math.abs(x1 - x0); i++) { const s = i / Math.abs(x1 - x0), w = 5 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.05)), 1.5) * f * f; if (w < 0.4 || hash2(i >> 2, 3, e.seed) < u * 0.9 - 0.1) continue; const h = Math.max(1, Math.round(w)), y = e.y + e.s * i; q.globalAlpha = f > 0.5 ? 1 : 0.6; q.fillStyle = OU_WHITE[s > 0.85 || w < 1.2 ? 2 : 1]; q.fillRect(Math.round(x0 + e.d * i), Math.round(y - h / 2), 1, h); if (h > 2) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x0 + e.d * i), Math.round(y), 1, 1); } }
  // splinters of it, thrown on past them in a narrow fan
  for (let i = 0; i < 14; i++) { const h = hash2(i, 1, e.seed), g = hash2(i, 2, e.seed) - 0.5, s = 30 + 130 * h, a = dt * s * (1.4 - u), x = e.x + e.d * (8 + a * 1.6), y = e.y + g * (4 + a * 0.9) + 40 * dt * dt, l = Math.round((3 + 7 * h) * f); for (let j = 0; j < l; j++) ouPx(q, x - e.d * j, y - g * j * 0.5, OU_WHITE[j < l * 0.4 ? 0 : 2], f); } q.globalAlpha = 1;
};
// a foot comes down on the floor: a crack running out both ways from it, and the dust off it low and fast
FX_KINDS.ouCrack = function (q, e, u) {
  const k = easeOut(Math.min(1, u * 5)), f = u < 0.65 ? 1 : 1 - (u - 0.65) / 0.35; q.globalAlpha = Math.ceil(f * 4) / 4;
  for (let a = 0; a < 7; a++) { const an = (a / 7 + 0.07 * hash2(a, 1, e.seed)) * Math.PI * 2, n = (e.r * (0.6 + 0.5 * hash2(a, 2, e.seed))) * k; let x = e.x, y = e.y, j = an; for (let i = 0; i < n; i++) { if (i % 4 === 0) j = an + (hash2(i, a, e.seed) - 0.5) * 1.5; x += Math.cos(j); y += Math.sin(j) * 0.34; q.fillStyle = '#1a1012'; q.fillRect(Math.round(x), Math.round(y), i < n * 0.5 ? 2 : 1, 1); if (i < n * 0.4 && u < 0.2) { q.fillStyle = '#d8a888'; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); } } }
  q.globalAlpha = 1;
};
// struck with a hoof: a flat burst like a horseshoe, open on the side it came from
FX_KINDS.ouShoe = function (q, e, u) {
  const r = e.r * (0.5 + 0.7 * easeOut(u)), f = 1 - u; for (let a = -125; a <= 125; a += 3) { const an = (a + (e.d > 0 ? 0 : 180)) * D2R, w = Math.max(1, Math.round(4.5 * f * Math.cos(a * D2R * 0.62))); for (let j = 0; j < w; j++) ouPx(q, e.x + Math.cos(an) * (r - j) * 0.72, e.y + Math.sin(an) * (r - j), OU_EARTH[j === 0 ? 0 : j < w - 1 ? 1 : 2], f * 1.5); }
  for (let i = 0; i < 12; i++) { const h = hash2(i, 5, e.seed), an = (hash2(i, 6, e.seed) - 0.5) * 2.2 + (e.d > 0 ? 0 : Math.PI), s = r * (0.9 + 1.3 * h * u); ouPx(q, e.x + Math.cos(an) * s, e.y + Math.sin(an) * s + 10 * u * u, OU_DUST[i % 4], f * 1.4); } q.globalAlpha = 1;
};
// THE WALL OF DUST: puffs made once and kept, set round the ring she rides. It comes up behind her as she goes round, and turns the way she goes
const OU_PF = [];
function ouPf(i) {
  if (OU_PF[i]) return OU_PF[i]; const c = document.createElement('canvas'), R = 11 + i % 3 * 3, S = R * 2 + 6; c.width = c.height = S; const q = c.getContext('2d'), L = [];
  L.push([0, 0, R * 0.95]); for (let k = 0; k < 7; k++) L.push([(hash2(k, i, 71) - 0.5) * R * 1.25, (hash2(k, i, 72) - 0.5) * R * 1.05, R * (0.45 + 0.3 * hash2(k, i, 73))]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x - S / 2 + 1.4 * Math.sin(y * 0.55 + i), Y = y - S / 2 + 1.2 * Math.sin(x * 0.5 + i * 2); let f = 0, gy = 0, gx = 0; for (const [lx, ly, r] of L) { const dx = (X - lx) / r, dy = (Y - ly) / r, z = 1 - dx * dx - dy * dy; if (z > 0) { f += z * z; gx += dx * z; gy += dy * z; } }
    if (f < 0.12) continue; const j = hash2(x >> 1, y >> 1, i); if (f < 0.22 && j < 0.5) continue; const l = -(gy * 0.75 + gx * 0.2) + (j - 0.5) * 0.12; q.fillStyle = OU_DUST[l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0]; q.fillRect(x, y, 1, 1); }
  return (OU_PF[i] = c);
}
function ouWallDraw(q, W, t, front) {
  const a = W.a, C = a.ouC, s = t - a.t0, N = 46, out = a.done ? smooth(clamp((t - a.lastL - 0.25) / 1.1, 0, 1)) : 0; if (out >= 1) return; q.imageSmoothingEnabled = false;
  for (let row = 0; row < 4; row++) for (let i = 0; i < N; i++) {
    const base = i * 360 / N, pass = (s - ouRingT(base)) / 0.8; if (pass <= 0) continue;          // (it rises where she has been)
    const th = base + (s * 46 * (1 - row * 0.12) + hash2(i, row, 7) * 9) % (360 / N), r = th * D2R, isFront = Math.sin(r) < 0; if (isFront !== front) continue;
    const H = Math.min(1, pass) * (0.55 + 0.45 * Math.min(1, s / 2.4)) * (1 - out), h = hash2(i, row, 9); if (row > (front ? 1.2 : 3.6) * H) continue;
    const up = row * (front ? 11 : 15) * H + 3 * Math.sin(t * 2.4 + i * 1.7), gx = (124 + row * 2 + 12 * out) * Math.cos(r), gy = 62 * -Math.sin(r), c = ouPf((i * 5 + row * 3) % 9), z = (0.8 + 0.4 * h) * (0.5 + 0.5 * Math.min(1, pass)) * (1 + 0.3 * out), w = Math.round(c.width * z);
    q.globalAlpha = Math.ceil(clamp((front ? 0.6 : 0.95) - row * (front ? 0.3 : 0.13), 0.12, 1) * (1 - out) * 6) / 6; q.drawImage(c, 0, 0, c.width, c.height, Math.round(C.x + gx - w / 2), Math.round((front ? Math.min(352, C.y + gy + 8) : ouLaneY(C.y + gy)) - up - w * (front ? 0.5 : 0.62)), w, w);
  }
  q.globalAlpha = 1;
}
const ouWall = (V, a) => { for (const front of [false, true]) (V.props || (V.props = [])).push({ F: V.F, t0: a.t0, t1: a.t0 + 9, y: () => (front ? 345 : 214), draw: (q, t) => ouWallDraw(q, { a }, t, front) }); };
// and through the near side of it: the edge of her, and the pennant (asked for by the move, drawn over everything on the floor)
FX_KINDS.ouShow = function (q, e, u, dt) {
  const v = e.v, a = e.a; if (!v || !v.ouO || a.done && e.t0 + dt > a.lastL + 0.5 || v.y < 296) return; const P = v.ouO, at = p => ouAt(v, p), A = at(P.lance(-P.lg)), B = at(P.tip), n = Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y));
  for (let i = 0; i <= n; i += 1) ouPx(q, lerp(A.x, B.x, i / n), lerp(A.y, B.y, i / n), OU_WHITE[1], 0.8); const Q = at(P.lance(OU_LANCE - P.lg - 15)), d = v.flip ? 1 : -1; for (let i = 0; i < 20; i++) for (let j = -1; j <= 1; j++) ouPx(q, Q.x + d * i, Q.y + j + 2 * Math.sin(dt * 16 - i * 0.5) * (i / 20), j < 0 ? '#b8e4ff' : '#58a0d2', 0.9); q.globalAlpha = 1;
};

// ---------------------------------------------------------------- what goes with each move
ART.outrider.actFx = function (V, a, t, due) {
  const v = V.of(a.actor), play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = b => !(a.done && b.i >= a.bi), T0 = a.t0; if (!v || a.move.ouRests) { if (a.move.ouRests) { if (due('p0', T0 + 0.75)) play('ouPat', T0 + 0.75); if (due('p1', T0 + 1.35)) play('ouPat', T0 + 1.35); if (due('sn', T0 + 1.9)) play('ouSnort', T0 + 1.9); } return; }
  const hit = (b, f) => { const g = b.tgt || a.target; return live(b) && due(f, b.L) ? { x: g.x, y: g.y, d: ouWay(a, b.L).c > 0 ? -1 : 1 } : null; }, dodged = b => b.key === 'dodge' && (b.grade === 'clean' || b.grade === 'good');
  if (due('go', T0 + 0.05)) { play('ouSnort', T0 + 0.05); play('ouCloth', T0 + 0.1); }
  if (a.id === 'ouPass' && due('edge', a.blows[0].L - (a.ouG > 1 ? 1.2 : 1.5))) { const s = a.blows[0].L - (a.ouG > 1 ? 1.1 : 1.4), W = ouWay(a, s); play('ouSkid', s); for (const i of [0, 1]) Fx.kind('ouDust', { x: W.x - 6 + i * 12, y: W.y, d: 1, r: 9, t0: s + i * 0.08, life: 0.9, seed: 60 + i }); Fx.kind('ouClods', { x: W.x, y: W.y, d: 1, n: 9, t0: s, life: 0.55, seed: 61 }); play('ouLower', a.blows[0].L - 0.62); }
  a.blows.forEach((b, i) => {
    const k = b.def.ou;
    if (k === 'back' && live(b) && due('wh' + i, b.L - 1.1)) { const W = ouWay(a, b.L - 1.1); play('ouSkid', b.L - 1.1); Fx.kind('ouDust', { x: W.x, y: W.y, d: -1, r: 9, t0: b.L - 1.1, life: 0.9, seed: 70 }); Fx.kind('ouClods', { x: W.x, y: W.y, d: -1, n: 8, t0: b.L - 1.1, life: 0.55, seed: 71 }); play('ouLower', b.L - 0.5); }
    if ((k === 'lance' || k === 'back') && live(b) && due('run' + i, b.L - 0.3)) play('ouRush', b.L - 0.3);
    if (k.startsWith('ring') && live(b) && due('sw' + i, b.L - 0.2)) play('ouSwing', b.L - 0.2);
    if ((k === 'kick' || k === 'heels') && live(b) && due('gr' + i, b.L - 0.12)) play('ouKickUp', b.L - 0.12);
    const h = hit(b, 'hit' + i); if (!h) return; const c = { x: h.x, y: h.y - 22 };
    if (k === 'lance' || k === 'back') { play('ouLance', b.L); Fx.kind('ouThrough', { x: c.x, y: c.y - 2, d: h.d, s: 0.18, seed: 4 + i, t0: b.L, life: 0.34 }); Fx.kind('ouDust', { x: h.x + h.d * 16, y: h.y + 1, d: h.d, r: 9, n: 6, t0: b.L, life: 0.8, seed: 20 + i }); V.shake = { t0: b.L, amp: 5, dir: h.d, len: 0.26 }; }
    else if (k.startsWith('ring')) { play('ouButt', b.L); Fx.kind('ouShoe', { x: c.x, y: c.y, d: h.d, r: 10, seed: 9 + i, t0: b.L, life: 0.24 }); V.shake = { t0: b.L, amp: 3, dir: h.d, len: 0.18 }; }
    else if (k === 'rear') { const big = i > 0; play(big ? 'ouStomp' : 'ouKnock', b.L); Fx.kind('ouShoe', { x: c.x + 4, y: c.y, d: -1, r: big ? 17 : 13, seed: 30 + i, t0: b.L, life: 0.28 }); if (big) { Fx.kind('ouCrack', { x: h.x + 8, y: h.y + 2, r: 34, seed: 12, t0: b.L, life: 1.8 }); for (const s of [1, -1]) Fx.kind('ouDust', { x: h.x + 8 + s * 8, y: h.y + 2, d: s, r: 11, n: 6, t0: b.L, life: 0.95, seed: 32 + s }); Fx.kind('ouClods', { x: h.x + 10, y: h.y, d: 1, n: 8, t0: b.L, life: 0.55, seed: 33 }); Fx.kind('ouClods', { x: h.x + 6, y: h.y, d: -1, n: 8, t0: b.L, life: 0.55, seed: 34 }); } V.shake = { t0: b.L, amp: big ? 8 : 4, dir: 0, len: big ? 0.34 : 0.2 }; }
    else { const big = k === 'heels'; play(big ? 'ouStomp' : 'ouKnock', b.L); play('ouKnock', b.L + 0.05); for (const s of [0, 1]) Fx.kind('ouShoe', { x: c.x - 2 + s * 5, y: c.y - 3 + s * 7, d: -1, r: big ? 16 : 11, seed: 40 + s + i, t0: b.L + s * 0.04, life: 0.3 }); Fx.kind('ouClods', { x: h.x + 20, y: h.y, d: -1, n: 10, t0: b.L, life: 0.55, seed: 44 }); Fx.kind('ouDust', { x: h.x + 22, y: h.y + 1, d: -1, r: big ? 10 : 7, t0: b.L, life: 0.8, seed: 45 }); V.shake = { t0: b.L, amp: big ? 8 : 4, dir: -1, len: big ? 0.32 : 0.2 }; }
  });
  if (a.id === 'ouRear') { if (due('st', T0 + 1.0)) { play('ouSkid', T0 + 1.0); const W = ouWay(a, T0 + 1.05); Fx.kind('ouDust', { x: W.x - 10, y: W.y + 1, d: -1, r: 7, t0: T0 + 1.02, life: 0.7, seed: 50 }); } if (due('ne', T0 + 1.3)) play('ouNeigh', T0 + 1.3); }
  if (a.id === 'ouHeels' && due('la', T0 + 1.5)) play('ouSnort', T0 + 1.5);
  if (a.id === 'ouRing' && due('wall', T0 + 0.1)) { ouWall(V, a); Fx.kind('ouShow', { v, a, t0: T0 + 0.5, life: 7 }); play('ouStorm', T0 + 0.5); }
  // home again: two pats (they go on after the turn has passed)
  if (a.done && due('pats', a.endT - 0.2)) v.ouPat = a.endT - 0.35;
};
// a blow on the horse shows on the two of them; its Wind going, and coming back
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    // struck back in the middle of a ride: where she is comes from the ride itself at that blow, not from the last frame drawn
    if (e.type === 'land' && e.counter && e.act.move.ouRide && !e.act.ouThrown && this.of(e.act.actor)) { const W = ouWay(e.act, e.blow.L), q = this.of(e.act.actor); q.x = Math.round(W.x); q.y = Math.round(W.y); }
    const r = on0.call(this, e), F = this.F, h = F && ouHorseOf(F), hv = h && this.of(h), v = hv && this.of(ouOf(F)); if (!v) return r;
    if (h.passive && hv.hit && hv.hit !== hv.ouSent) { hv.ouSent = hv.hit; v.hit = Object.assign({}, hv.hit, { horse: true }); v.flashT = hv.flashT; if (hv.react) v.react = hv.react; }
    const b = () => ouAt(v, ouV(14, -24));
    if (e.type === 'ouGait' && e.how === 'up') { Sfx.play(e.g > 1 ? 'ouNeigh' : 'ouSnort'); this.num(e.unit, null, 0, e.g > 1 ? 'GALLOP' : 'CANTER', 'word', e.t); }
    if (e.type === 'ouGait' && e.how === 'slowed') { Sfx.play('ouSnort'); this.num(h, null, 0, 'SLOWS DOWN', 'word', e.t + 0.25); }
    if (e.type === 'ouWind') { const c = b(); this.num(ouOf(F), c.x, c.y + 10, '-' + Math.round(100 * e.n / h.hpMax) + '% WIND', 'slow', e.t + 0.1); }
    if (e.type === 'ouWinded') { this.num(h, null, 0, 'OUT OF WIND', 'word', e.t + 0.25); Sfx.play('ouBlown', 0.2); }
    if (e.type === 'ouRested') this.num(h, null, 0, 'WIND BACK', 'haste', e.t);
    return r;
  };
}
// the Wind bar lies under the horse's feet, so her own bar over her head stays hers

Object.assign(SOUNDS, {
  ouLower(S, t) { S.swish(t, { dur: 0.34, f0: 260, fp: 620, f1: 980, q: 0.9, gain: 0.09, peak: 0.8, pan: 0.3 }); S.burst(t + 0.28, { dur: 0.03, f: 1900, q: 3, gain: 0.06 }); },
  ouRush(S, t) { S.swish(t, { dur: 0.36, f0: 400, fp: 1700, f1: 700, q: 0.8, gain: 0.17, peak: 0.82, pan: 0.2 }); },
  ouSwing(S, t) { S.swish(t, { dur: 0.26, f0: 300, fp: 1000, f1: 420, q: 0.8, gain: 0.13, peak: 0.72, pan: 0 }); },
  ouLance(S, t) { S.burst(t, { dur: 0.05, f: 2600, f1: 900, q: 1.2, gain: 0.26 }); S.thump(t, { f0: 190, f1: 46, dur: 0.2, gain: 0.46 }); S.tone(t, 0.22, { type: 'triangle', f0: 1240, f1: 1180, gain: 0.05, attack: 0.002 }); S.swish(t + 0.02, { dur: 0.3, f0: 1500, fp: 900, f1: 260, q: 0.6, gain: 0.12, peak: 0.1, pan: -0.3 }); },
  ouButt(S, t) { S.burst(t, { dur: 0.035, f: 760, q: 2.4, gain: 0.3 }); S.thump(t, { f0: 230, f1: 80, dur: 0.1, gain: 0.34 }); },
  ouKickUp(S, t) { S.swish(t, { dur: 0.16, f0: 220, fp: 640, f1: 300, q: 0.7, gain: 0.14, peak: 0.8, pan: 0 }); },
  ouKnock(S, t) { S.burst(t, { dur: 0.04, f: 980, q: 2, gain: 0.26 }); S.thump(t, { f0: 210, f1: 54, dur: 0.16, gain: 0.46 }); },
  ouStorm(S, t) { S.swish(t, { dur: 4.2, f0: 160, fp: 460, f1: 200, q: 0.4, gain: 0.13, peak: 0.6, pan: 0 }); S.swish(t + 0.6, { dur: 3.2, f0: 700, fp: 1300, f1: 600, q: 0.6, gain: 0.03, peak: 0.5, pan: 0.2 }); },
  ouBlown(S, t) { for (const k of [0, 0.42, 0.84]) { S.burst(t + k, { dur: 0.2, f: 620, f1: 300, type: 'lowpass', gain: 0.15 }); S.burst(t + k + 0.2, { dur: 0.15, f: 380, f1: 240, type: 'lowpass', gain: 0.08 }); } },
});
