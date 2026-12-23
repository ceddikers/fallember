'use strict';
// THE BLACK SUN, THE REST OF HIS FIGHT, DRAWN (2026-12-12): his flight, the poses and effects of the moves after the first four
// (blacksun-moves.js), his entrance and his fall. Loads after blacksun-fx.js.
//
// HOW HE FLIES. He is one long body, so he is never moved about the stage: his head goes along a curve and the rest of him
// follows through the same places, as a snake does (blkWayMake, blkWayAt). A flight begins as the curve he already stands in,
// tail to head, and ends as the one he will stand in, so he leaves the ground and comes home without a cut anywhere.
// Places on a curve are art pixels from his feet, toward the party is +x, up is -y, as in the rest of his art.

// ---------------------------------------------------------------- the curve
const BLK_OFF = (() => { const O = new Array(BLK_S.length).fill(0); for (let i = BLK_S.length - 2; i >= 0; i--) O[i] = O[i + 1] + BLK_SEG[i].l; return O; })(), BLK_LEN = BLK_OFF[0];
const blkThick = d => { let i = BLK_S.length - 2; while (i > 0 && BLK_OFF[i] < d) i--; const k = clamp((d - BLK_OFF[i + 1]) / (BLK_OFF[i] - BLK_OFF[i + 1]), 0, 1); return lerp(BLK_S[i + 1][2], BLK_S[i][2], k); };
// a smooth, never-backtracking curve through [t, v] points, at rest at both ends
function blkMono(P) {
  const n = P.length, h = [], d = [], m = [0]; for (let i = 0; i < n - 1; i++) { h.push(Math.max(1e-4, P[i + 1][0] - P[i][0])); d.push((P[i + 1][1] - P[i][1]) / h[i]); }
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])); m.push(0);
  return t => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (i < n - 2 && t > P[i + 1][0]) i++; const s = (t - P[i][0]) / h[i], s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * P[i][1] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * P[i + 1][1] + (s3 - s2) * h[i] * m[i + 1]; };
}
// W: the places after the first body, [x, y, when his head is there (or null), z (how near: + in front of them, - behind), tag].
// from, to: the bodies it starts and ends as (lists of joints, tail first), or null
function blkWayMake(from, W, to, t0, t1) {
  const K = []; if (from) from.forEach((p, i) => K.push([p[0], p[1], i === from.length - 1 ? t0 : null, 0, 0])); for (const w of W) K.push([w[0], w[1], w[2] == null ? null : w[2], w[3] || 0, w[4] || 0]); if (to) to.forEach((p, i) => K.push([p[0], p[1], i === to.length - 1 ? t1 : null, 0, 0]));
  const C = [], T = []; let s = 0, l = null;
  for (let i = 0; i < K.length - 1; i++) {
    const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4));
    // (tangents by the distance between the places, so a long reach next to a short one doesn't loop)
    const da = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), db = Math.max(1, Math.hypot(c[0] - b[0], c[1] - b[1])), dc = Math.max(1, Math.hypot(d[0] - c[0], d[1] - c[1]));
    const m1 = [0, 1].map(q => i ? ((b[q] - a[q]) / da * db + (c[q] - b[q]) / db * da) / (da + db) * db : c[q] - b[q]), m2 = [0, 1].map(q => i < K.length - 2 ? ((c[q] - b[q]) / db * dc + (d[q] - c[q]) / dc * db) / (db + dc) * db : c[q] - b[q]);
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, h = q => (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m1[q] + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m2[q], p = [h(0), h(1), s, lerp(b[3], c[3], t), lerp(b[4], c[4], t)];
      if (l) { s += Math.hypot(p[0] - l[0], p[1] - l[1]); p[2] = s; } C.push(p); l = p; if (j === 0 && b[2] != null) T.push([b[2], s]); if (j === n && c[2] != null) T.push([c[2], s]);
    }
  }
  return { C, S: blkMono(T), T, t0, t1, tot: s };
}
function blkOn(C, s) {
  const n = C.length; if (s <= 0) { const a = C[0], b = C[1], L = b[2] - a[2] || 1; return [a[0] + (a[0] - b[0]) / L * -s, a[1] + (a[1] - b[1]) / L * -s, s, a[3], a[4]]; }
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m][2] <= s) lo = m; else hi = m; } const a = C[lo], b = C[hi], k = clamp((s - a[2]) / (b[2] - a[2] || 1), 0, 1); return [0, 1, 2, 3, 4].map(q => lerp(a[q], b[q], k));
}
// his body on the curve at time T: the twelve joints (P), the same body closer together (D), which way his head points. fix
// bends any place of it as it goes (the coil drawn tight, the circle falling). k: how much of it is the curve's (the first and
// last moments are shared with the way he stands)
function blkWayAt(w, T, fix) {
  const s = w.S(T), at = d => { const q = blkOn(w.C, s - d); return fix ? fix(q) : q; };
  const P = BLK_S.map((b, i) => { const q = at(BLK_OFF[i]); q[2] = b[2]; return q; }), D = []; for (let d = BLK_LEN; d > 0.5; d -= 9) { const q = at(d); D.push([q[0], q[1], blkThick(d), q[3]]); } { const q = at(0); D.push([q[0], q[1], blkThick(0), q[3]]); }
  // (on the ground: his belly no lower than the floor. 2026-12-23: which comes nearer on the way to someone standing in front (the coil):
  // held to his own line, he lay behind them and never went round them)
  const fl = x => (w.coil && w.gy > 0 ? (w.gy + 6) * smooth(clamp(x / Math.max(40, w.coil.x - 60), 0, 1)) : 0);
  if (!w.sky) for (const L of [P, D]) for (const q of L) q[1] = Math.min(q[1], 1.5 - q[2] + fl(q[0]));
  const a = at(16), b = at(-2);
  return { P, D, ha: Math.atan2(b[1] - a[1], b[0] - a[0]), z: at(0)[3] };
}

// ---------------------------------------------------------------- each flight
const BLK_AIR = 34;          // how high he hangs in stage 2 (art px)
// the joints of him standing: on the ground, or hanging in the air
const blkStand = (T, air) => blkJoints(blkPose({ beat: T, y: -BLK_AIR * air, swim: 0.4 * air, tA: -10 * air, b: 10 * air, c: 6 * air })).P.map(p => [p[0], p[1]]);
// round and back into his place from behind (every flight home ends with these)
const blkHomeBy = air => [[-196, -150 - 30 * air], [-176, -44 - 30 * air]];
const BLK_WAYS = {
  blkSky(u, a, t0) {
    const t1 = t0 + 2.3, B = blkStand(t0, 0), E = blkStand(t1, 1);
    return [blkWayMake(B, [[58, -186], [60, -236], [4, -276, t0 + 1.25], [-120, -262], [-206, -190], [-196, -100]], E, t0 + 0.55, t1)];
  },
  blkComet(u, a, t0, air) {
    const L = a.blows[0].L, q = blkSpot(u, a, 0), t1 = L + 1.75, B = blkStand(t0, air), E = blkStand(t1, air);
    return [blkWayMake(B, [[56, -200], [60, -330, t0 + 1.1], [0, -440], [-60, -480], [q.x - 215, -372, L - 0.42], [q.x - 128, q.y - 208], [q.x + 4, q.y - 24, L], [q.x + 62, q.y - 15], [q.x + 130, q.y - 60], [q.x + 168, q.y - 200, L + 0.42], [q.x + 130, q.y - 400], [60, -440, L + 0.72], [-150, -380], ...blkHomeBy(air)], E, t0 + 0.4, t1)];
  },
  blkCoil(u, a, t0) {
    const L = a.blows[0].L, E0 = a.blows[a.blows.length - 1].L, q = blkSpot(u, a, 0), gy = q.y, t1 = E0 + 1.75, B = blkStand(t0, 0), E = blkStand(t1, 0), W = [[34, -70], [q.x - 92, gy - 14], [q.x - 52, gy - 9, null, 0, 0.4]];
    // (once round them, low: in front of them going one way, behind them coming back; then up at their back, and his head over
    // them, looking down)
    for (let i = 0; i <= 8; i++) { const th = i / 8 * TAU, f = i / 8; W.push([q.x - Math.cos(th) * (34 - 4 * f), gy - 9 - 16 * f + Math.sin(th) * 7, null, Math.sin(th), 1]); }
    W.push([q.x - 44, gy - 46, null, 0, 0.5], [q.x - 50, gy - 78, null, 0, 0], [q.x - 33, gy - 99, L - 0.3, 0, 0], [q.x - 27, gy - 97, E0 + 0.25, 0, 0]);
    W.push([q.x + 12, gy - 108], [q.x + 18, gy - 150], [q.x - 40, gy - 190, E0 + 0.8], [-110, -225], ...blkHomeBy(0));
    const w = blkWayMake(B, W, E, t0 + 0.15, t1); w.coil = q; w.gy = gy; return [w];
  },
  // (blkSun: blacksun-sun.js)
};
// blow i's fighter, from his feet
function blkSpot(u, a, i) { const b = a.blows[i], T = (b && b.tgt) || a.target, dir = u.side === 'enemy' ? -1 : 1; return T ? { x: (T.x - u.x) * dir, y: T.y - u.y, u: T } : { x: 220, y: 0 }; }
// his body now, if he is in one of his flights
function blkWayNow(u, a, T) {
  const make = BLK_WAYS[a.id]; if (!make) return null; const key = a.blows.map(b => (b.tgt || a.target || {}).id + ':' + b.L).join();
  if (!a._way || (a._wayK !== key && T < a.t0 + 0.6)) { a._wayK = key; a._way = make(u, a, a.t0, a.airWas || 0); }
  const W = a._way, w = W.length > 1 && T >= W[0].until ? W[1] : W[0]; let t1 = W[W.length - 1].t1; if (T <= W[0].t0 || T >= t1) return null;
  let fix = null, R = { sun: 0 };
  if (w.coil) { const B = a.blows; let sq = 0; for (const b of B) sq = Math.max(sq, (b.def.big ? 1.15 : 1) * (T < b.L ? smooth(clamp((T - b.L + 0.16) / 0.16, 0, 1)) : 1 - 0.75 * smooth(clamp((T - b.L) / 0.5, 0, 1)))); const on = smooth(clamp((T - B[0].L + 0.5) / 0.3, 0, 1)), off = 1 - smooth(clamp((T - B[B.length - 1].L - 0.4) / 0.4, 0, 1)), k = 1 + 0.1 * on - 0.36 * sq * off; fix = q => { const c = q[4]; q[0] = lerp(q[0], w.coil.x + (q[0] - w.coil.x) * k, c); return q; }; }
  if (w.cx != null) {          // (his ultimate: the circle goes up, and falls; R: the sun inside it)
    const z = blkSunAt(w, a, T); if (!w.after) fix = q => { const m = smooth(q[4]); q[0] += z.dx * m; q[1] += z.dy * m; return q; };
    R = { sun: z.on * z.k, cx: w.after ? w.lx : z.x, cy: w.after ? w.y2 : z.y, sr: z.r };
  }
  const o = Object.assign(blkWayAt(w, T, fix), R); o.k = Math.min(smooth(clamp((T - W[0].t0) / 0.2, 0, 1)), smooth(clamp((t1 - T) / 0.25, 0, 1))); o.w = w; return o;
}
// how high he hangs right now, 0 the ground to 1
function blkAirNow(u, T, a) {
  const m = u.mem || {}; if (a && a.actor === u && a.id === 'blkSky') return T > a.t0 + 1.2 ? 1 : 0;
  if (m.st === 2 && !(u.grounded > 0) && !u.broken) return 1;
  return m.fellT != null && T >= m.fellT ? Math.max(0, 1 - Math.pow((T - m.fellT) / 0.36, 2)) : 0;
}
// what moves him moment by moment, on top of his pose: his height, his flights, the swords out of the ring, the last stage's fire
function blkLive(u, p, T, a) {
  const m = u.mem || {}, air = blkAirNow(u, T, a); if (a && a.actor !== u) a = null; if (a && a.airWas == null) a.airWas = a.id === 'blkSky' ? 0 : blkAirNow(u, a.t0 + 0.001, null);
  if (air > 0) { p.y -= air * (BLK_AIR + 3.5 * Math.sin(T * 1.3)); p.swim = (p.swim || 0) + 0.4 * air; p.tA -= 10 * air; p.b += 10 * air; p.c += 6 * air; }
  const b0 = m.broke || 0; p.gone = Math.max(p.gone || 0, b0);
  if (a && a.id === 'blkSwords' && a.blows.length) { const W = blkWhen(a); p.gone = W.b0 + W.filter(w => T >= w.out && T < w.home).length; }
  if (a && a.id === 'blkWheel' && a.blows.length) { const [o, b] = blkWheelT(a); if (T >= o && T < b) { p.gone = 7; p.rh = 0; } }
  if (m.ringOut || (m.ringT != null && T < m.ringT)) { p.rh *= 0; p.gone = 7; }
  if (m.st === 3 && !(u.down)) { p.heat += 0.3; p.rh += 0.35; p.glow = Math.max(p.glow, 0.15); }
  if (m.open) p.heat += 0.35;
  if (a && a.id === 'blkClash' && a.blkWon) blkWonPose(p, T, a);
  if (a) { const w = blkWayNow(u, a, T); if (w) Object.defineProperty(p, 'way', { value: w, enumerable: false, configurable: true }); }
  return p;
}
ART.blackSun.state = function (v, p, t, a) {
  const V = typeof View !== 'undefined' ? View : null, T = a && V && V.dispTime ? V.dispTime(a, t) : t, F = V && V.F, u = v.u;
  if (a && a.actor !== u) a = null;
  blkLive(u, p, T, a); if (p.way) p.tick = t * 12;
  const L = F && F.arrive && F.arrive[u.id]; if (!a && L != null && t < L + BLK_IN.len) blkComing(v, p, t - L, L);
  if (v.fallT != null && F && u.down) blkGoing(v, p, t - Math.max(v.fallT, v.fallShownT || 0));
  // (Black Coil: he is drawn behind the one he holds, and what is in front of them again over them)
  if (p.way && p.way.w.coil) { const d = Math.max(0, v.y - (p.way.w.coil.u.y - 2)); v.y -= d; v.lift += d; }
};

// The camera goes out to the whole field for the moves that use the sky, and comes back when he is home.
ART.blackSun.cineCam = function (V, a, t, c) {
  const M = { blkSky: [0.3, 2.6], blkComet: [0.3], blkCoil: [0.1] }[a.id]; if (!M) return null; const B = a.blows, e = M[1] ? a.t0 + M[1] : B[B.length - 1].L + 2, s = a.id === 'blkCoil' ? B[B.length - 1].L + 0.35 : a.t0 + M[0];
  const k = 0.94 * smooth(clamp((t - s) / 0.6, 0, 1)) * (1 - smooth(clamp((t - e) / 0.7, 0, 1))); return k <= 0 ? null : { x: lerp(c.x, AW / 2, k), y: lerp(c.y, AH / 2, k), z: lerp(c.z, 1, k) };
};

Object.assign(ART.blackSun, { camTall: 232, camSpot: 1.24, wide: 120 });          // (how tall he is and how far his tail goes: the camera keeps all of him in)

// ---------------------------------------------------------------- his poses
{
  const P = blkPose, TK = { nS: 52, nE: 34, nC: 0.1, fS: 46, fE: 30, fC: 0.1 };
  Object.assign(BLK_POSES, {
    blkUpW: P({ a: -14, b: -26, c: 20, look: 10, jaw: 6, nS: 14, nE: 18, fS: 12, fE: 12, tA: 10, tC: 8, rr: 1.15, rh: 1.4, heat: 1.2 }),
    blkFly: P(Object.assign({ jaw: 4, heat: 1.2, rh: 1.4 }, TK)), blkFlyJ: P(Object.assign({}, TK, { jaw: 34, heat: 1.4, rh: 1.7, nS: 20, nE: 10, nC: 1, fS: 16, fE: 6, fC: 1 })), blkFlyB: P(Object.assign({}, TK, { jaw: 2, heat: 1.5, rh: 1.7 })),
    // Black Coil
    blkCl: P(Object.assign({}, TK, { jaw: 8, heat: 1.2, rh: 1.1, look: 34 })), blkClW: P(Object.assign({}, TK, { jaw: 14, heat: 1.25, rh: 1.2, look: 20 })), blkSq: P(Object.assign({}, TK, { jaw: 26, heat: 1.6, rh: 1.6, look: 46 })),
    // Devour: his jaws as wide as they go, the ring open behind them like a second mouth
    blkDv0: P({ a: -14, b: -18, c: 10, look: 4, jaw: 10, rr: 0.8, rh: 0.7, heat: 0.8, nS: -20, nE: -10, nC: 0.6, fS: -16 }), blkDv: P({ a: 12, b: 16, c: 0, look: -12, jaw: 40, rr: 1.35, rh: 1.5, heat: 0.8, rx: -2, nS: -34, nE: -30, nC: 1, fS: -30, fE: -16, fC: 1, tA: 8 }),
    blkDvP: P({ a: 2, b: 4, c: -4, look: -10, jaw: 46, rr: 1.48, rh: 1.8, heat: 0.95, rx: -6, nS: -44, nE: -36, nC: 1, fS: -38, fE: -20, fC: 1, tA: 12, tC: 6 }), blkDvS: P({ a: 16, b: 22, c: 6, look: -4, jaw: 6, rr: 1.2, rh: 1.3, heat: 1.7, glow: 0.8, climb: 0.6, nS: -12, nE: -18, nC: 0.4, fS: -10, tA: 4 }),
    blkDvE: P({ a: -8, b: -14, c: 16, look: 8, jaw: 4, rr: 1.1, rh: 1.3, heat: 1.5, glow: 0.9, climb: 0.2, nS: 10, nE: 6 }),
    // Burning Wheel: the ring winds up behind him, he throws his whole neck after it; then he looks for it, up, and takes it back
    blkWh1: P({ a: -12, b: -14, c: 14, look: 6, rr: 1.2, rh: 1.5, rs: -40, ry: -6, heat: 1.15, nS: -30, nE: -16, nC: 0.8, fS: -26, tA: 6 }), blkWh2: P({ a: -24, b: -26, c: 22, look: 10, jaw: 8, rr: 1.3, rh: 2, rs: 420, ry: -16, rx: -8, heat: 1.35, nS: -52, nE: -30, nC: 1, fS: -44, fE: -18, fC: 1, tA: 12, tC: 8 }),
    blkWhT: P({ a: 34, b: 36, c: 6, look: -10, jaw: 26, rr: 1.2, rh: 2, rs: 560, rx: 30, ry: 0, heat: 1.4, nS: 12, nE: 4, nC: 1, fS: 10, fC: 1, tA: 24, tC: 12, x: 8 }), blkWhF: P({ a: 30, b: 40, c: 14, look: -4, jaw: 10, rr: 1, rh: 0, rs: 560, heat: 1, nS: 14, nE: 8, nC: 0.4, fS: 12, tA: 10, x: 4 }),
    blkWhU: P({ a: -6, b: -12, c: -18, look: -22, jaw: 6, rr: 1, rh: 0, rs: 720, heat: 1, nS: -20, nE: -14, nC: 0.5, fS: -16 }), blkWhC: P({ a: 6, b: 10, c: 10, look: 2, jaw: 10, rr: 1.1, rh: 1.9, rs: 728, ry: 12, heat: 1.35, nS: 12, nE: 10, fS: 10, tA: 10 }),
    // lying there; the bite out of it; getting up
    blkDead: P({ a: 34, b: 108, c: -16, look: -42, jaw: 9, nS: 30, nE: -20, fS: 10, tA: -4, heat: 0.34, eye: 0.3, rr: 0.62, rh: 0.12, rx: 30, ry: 62 }), blkAnW: P({ a: 16, b: 72, c: 44, look: 4, jaw: 10, nS: -10, nE: -20, nC: 1, fS: -10, fC: 1, tA: 12, heat: 1.1, rr: 0.8, rh: 0.8, rx: 14, ry: 40, adv: 0.25, walked: 24 }),
    blkWkU: P({ a: 22, b: 66, c: 24, look: -2, jaw: 4, nS: 10, nE: -8, nC: 0.6, fS: 4, heat: 0.7, eye: 1, rr: 0.8, rh: 0.5, rx: 10, ry: 30 }), blkWkW: P({ a: -14, b: -18, c: 30, look: 14, jaw: 4, nS: -20, nE: -16, nC: 0.6, fS: -16, tA: 8, heat: 1.2, glow: 1, climb: 0.5, rr: 0.8, rh: 1 }),
    blkWk: P({ a: -10, b: 4, c: -26, look: -34, jaw: 42, nS: -64, nE: -44, nC: 1, fS: -54, fE: -30, fC: 1, tA: 16, tC: 12, heat: 1.8, glow: 1, climb: 1, rr: 1.4, rh: 2.2, ry: -10 }),
    // Molten Heart: thrown open
    blkHt0: P({ a: 6, b: 10, c: 14, look: 8, jaw: 4, nS: 20, nE: 12, heat: 0.8, rr: 0.8, rh: 0.7 }), blkHt: P({ a: -26, b: -24, c: -8, look: -10, jaw: 12, nS: -74, nE: -20, nC: 1, fS: -70, fE: -8, fC: 1, tA: 12, heat: 1.7, rr: 1.2, rh: 1.2, rx: -8, ry: -4 }), blkHtB: P({ a: -14, b: -12, c: -10, look: -14, jaw: 24, nS: -62, nE: -10, nC: 1, fS: -60, fE: 0, fC: 1, tA: 22, tC: 12, heat: 2.4, glow: 0.8, climb: 0, rr: 1.35, rh: 2, rx: -4, ry: -8, x: 5 }),
    // Ember Clash
    blkC: P({ x: -16, a: -6, b: 30, c: 8, look: -6, jaw: 32, glow: 1.1, climb: 1, heat: 1.6, rr: 1.2, rh: 1.8, nS: 16, nE: 6, nC: 1, fS: 12, fC: 1, tA: 16 }), blkCP: P({ a: -1, b: 36, c: 8, look: -8, jaw: 36, glow: 1.2, climb: 1, heat: 1.75, rr: 1.28, rh: 2, nS: 18, nE: 8, nC: 1, fS: 14, fC: 1, tA: 22, tC: 6, x: -10 }), blkCE: P({ a: 30, b: 46, c: 8, look: -20, jaw: 42, glow: 1.3, climb: 1, heat: 2, rr: 1.4, rh: 2.2, nS: 22, nE: 10, nC: 1, fS: 18, fC: 1, tA: 26, tC: 10, x: 8 }),
    // his fall: struck back; trying to rise; looking up where the ring was
    blkDie1: P({ a: -24, b: -30, c: -26, look: -34, jaw: 34, nS: -50, nE: -40, nC: 1, fS: -44, fE: -26, fC: 1, tA: 16, tC: 14, rr: 1.15, rh: 1.6, rs: -20, heat: 1.6 }), blkDie2: P({ a: 10, b: 24, c: 22, look: 8, jaw: 12, nS: 16, nE: 6, fS: 10, tA: -4, rr: 1, rh: 0.8, heat: 0.9, eye: 0.8 }),
    blkDie3: P({ a: -4, b: 4, c: -22, look: -26, jaw: 8, nS: -8, nE: -10, nC: 0.3, fS: -8, rr: 0.95, rh: 0.4, heat: 0.65, eye: 0.7 }), blkDie4: P({ a: 24, b: 76, c: 4, look: -26, jaw: 8, nS: 24, nE: -8, fS: 12, tA: -4, rr: 0.8, rh: 0, rx: 20, ry: 40, heat: 0.4, eye: 0.4, gone: 7 }),
  });
}

// ---------------------------------------------------------------- the circle he closes into: a black disc with fire round its edge
let blkDisc = function (J, t) {
  const W0 = J.way, W = W0.sr ? { cx: J.ring.x, cy: J.ring.y } : W0, dk = W0.sr ? clamp((W0.sun - 0.72) / 0.26, 0, 1) : 1, R = W0.sr ? (dk > 0 ? J.ring.r - 1 : 0) : 46 * smooth(clamp(W0.sun * 1.4, 0, 1)); if (R < 2) return;
  dgFill(W.cx - R - 2, W.cy - R - 2, W.cx + R + 2, W.cy + R + 2, (x, y) => { const X = x - W.cx, Y = y - W.cy, d = Math.hypot(X, Y); if (d > R || (dk < 1 && bzNoise(X / 7 + 50, Y / 7 + 50, 9) + d / R * 0.35 < 1.2 - dk * 1.2)) return 0; const e = R - d; return e < 1.6 ? DG_FIRE[4] : e < 4 + 3 * bzNoise(X / 9 + 40, Y / 9 + t, 5) ? DG_FIRE[1] : DH.hide[0]; }); prNoRim();
};
// the part of him in front of whoever he has hold of, drawn again over them
FX_KINDS.blkNear = (q, e, u, dt, t) => {
  const v = e.v, p = v.p, w = p && p.way; if (!w || !w.w.coil) return;
  const R = []; let r = null; for (const d of w.D) { if (d[3] > 0.12) { if (!r) R.push(r = []); r.push(d); } else r = null; } if (!R.some(x => x.length > 2) && w.z < 0.3) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const L of R) for (const d of L) { x0 = Math.min(x0, d[0]); x1 = Math.max(x1, d[0]); y0 = Math.min(y0, d[1]); y1 = Math.max(y1, d[1]); } const J = blkJoints(p), tt = p.beat || t;
  blkFloor(w); prBegin(Math.min(x0, J.H.x) - 46, Math.min(y0, J.H.y) - 46, Math.max(x1, J.H.x) + 46, Math.max(y1, J.H.y) + 30);
  for (const L of R) if (L.length > 2) { const D = dgSpline(L, 2); dhSpines(D, 0.1, 0.9, Math.max(1, Math.round(L.length / 2)), 10, 2.6); dhTube(D, { heat: s => p.heat * (0.5 + 0.12 * Math.sin(s / 14 - tt * 4)), vb: 0.36, Lp: 8 }); }
  if (w.z > 0.3) dhHead(J.H, J.ha, 0.96, J.jaw, tt, { heat: clamp(p.heat * 0.8, 0, 1.1), eye: p.eye });
  const st = e.st || (e.st = {}); sprKeep(st, true, null, '#ffc890'); blkFloor(null); sprDraw(q, st, v.x, v.y + v.lift, { flip: v.flip });
};

// ---------------------------------------------------------------- his entrance
// A dark sky. One sword falls out of it and stands in the air; then another. A ring of fire runs round between them, and only
// then does he come, out of the top of the screen, through his own ring and down to the ground; and he roars.
const BLK_IN = { len: 4.4 };
function blkComing(v, p, s, t0) {
  const E = v._blkIn || (v._blkIn = blkWayMake(null, [[40, -800], [30, -640], [0, -480, 0.9], [-60, -330], [-150, -250], [-206, -150], [-178, -44]], blkStand(t0 + 2.75, 0), 0.9, 2.75));
  if (s < 2.75) { const w = blkWayAt(E, Math.max(0.9, s)); w.w = E; w.k = smooth(clamp((2.75 - s) / 0.25, 0, 1)); w.sun = 1 - smooth(clamp((s - 1.95) / 0.7, 0, 1)); w.cx = -10; w.cy = -84; w.inn = true; Object.defineProperty(p, 'way', { value: w, enumerable: false, configurable: true }); p.tick = s * 24; p.rr *= lerp(38 / 67, 1, 1 - w.sun); }
  p.gone = 7 - clamp(Math.floor((s - 0.25) / 0.11), 0, 7); p.rh *= smooth(clamp((s - 1.05) / 0.5, 0, 1)); if (s > 1.0 && s < 1.7) p.rh += 1.2 * bump(s, 1.05, 0.6);
}
// (the disc belongs to the last move, not to this)
{ const d0 = blkDisc; blkDisc = function (J, t) { if (!J.way.inn) d0(J, t); }; }
ARRIVE.blackSun = {
  len: BLK_IN.len, star: true, cam: { dx: -64, dy: -116, z: 0.68 }, keys: [[0, 'blkFly', 0], [2.45, 'blkFly', 0], [2.8, 'blkWkW', 0.3], [3.07, 'blkWk', 0.16, 'in'], [3.85, 'blkWk', 0], [4.4, 'idle', 0.5]],
  cues: [...[0, 1, 2, 3, 4, 5, 6].map(i => [0.2 + i * 0.11, (V, v, t) => { Sfx.play('blkHome', 0.06, { i }); const j = BLK_ORDER[6 - i], z = blkSword({ ring: { x: -10, y: -84, r: 38, k: 0, a: 0 } }, blkPose({ beat: t }), j), d = V.dirOf(v.u); Fx.kind('blkDrop', { x: v.u.x + d * z.x, y: v.u.y + z.y, an: Math.atan2(Math.sin(z.a), Math.cos(z.a) * d), j, t0: t - 0.1, life: 0.2 }); }]),
    [1.05, (V, v, t) => { Sfx.play('blkRing'); V.lights.push({ x: v.u.x + 10, y: v.u.y - 84, r: 170, col: [255, 140, 60], a: 0.3, t0: t, life: 0.9 }); }], [1.1, () => Sfx.play('blkGlide')],
    [1.95, (V, v, t) => { Sfx.play('blkGlide'); for (let i = 0; i < 4; i++) Fx.dust({ x: v.u.x + 120 - i * 34, y: v.u.y, dir: 1, n: 5, t0: t + i * 0.1 }); }],
    [2.95, (V, v, t) => { Sfx.play('blkRoar'); V.shake = { t0: t + 0.1, amp: 4.2, dir: 1, len: 0.9 }; V.lights.push({ x: v.u.x - 10, y: v.u.y - 90, r: 240, col: [255, 140, 60], a: 0.14, t0: t + 0.1, life: 1 }); Fx.kind('blkRoarF', { x: v.u.x + V.dirOf(v.u) * 34, y: v.u.y - 148, dir: V.dirOf(v.u), t0: t + 0.1, life: 0.8, seed: 5 }); }]],
};
FX_KINDS.blkDrop = (q, e, u, dt) => { const k = clamp(dt / 0.12, 0, 1), S = BLK_SW[e.j]; if (k >= 1) return; blkBlade(q, e.x, e.y - 190 * (1 - k * k), e.an, S.l, S.w, 0.9 * (1 - k)); };
// what his roar does to the air: three bent fronts of heat thrown out of his mouth, each a thin broken arc
FX_KINDS.blkRoarF = (q, e, u, dt, t) => { for (let i = 0; i < 3; i++) { const z = dt - i * 0.14; if (z < 0 || z > 0.5) continue; const R = 14 + z * 260, f = 1 - z / 0.5, S = []; for (let a = -0.75; a <= 0.75; a += 3 / R) { const n = bzNoise(a * 5 + i * 9, z * 8, e.seed); if (n > 0.28) S.push([e.x + e.dir * Math.cos(a) * R, e.y + Math.sin(a) * R * 0.9, 2.2 + 3 * n * f, 0.7 + 0.5 * f]); } if (S.length) bzBlaze(q, S, { t, seed: e.seed + i, lick: 5, cut: 1 - f }); } };

// ---------------------------------------------------------------- his fall
// Struck back. The swords of everyone he killed let go of him, one at a time, and come down round him and stand in the ground.
// He looks up at what is left of the ring, and it goes out; and he lies down.
const BLK_OUT = { len: 5.4, at: i => 0.95 + i * 0.26 };
function blkGoing(v, p, s) { const b = v._blkB == null ? (v._blkB = v.u.mem && v.u.mem.broke || 0) : v._blkB; let n = 0; for (let i = b; i < 7; i++) if (s > BLK_OUT.at(i)) n++; p.gone = Math.max(p.gone, Math.min(7, b + n)); p.rh *= 1 - 0.75 * smooth(clamp((s - 0.8) / 2, 0, 1)); if (s > 3.15) p.rh = 0; }
FALL.blackSun = {
  len: BLK_OUT.len, lie: 1.1, keys: [[0, 'blkDie1', 0.12, 'out'], [0.6, 'blkDie1', 0], [1.2, 'blkDie2', 0.55], [1.9, 'blkDie2', 0], [2.6, 'blkDie3', 0.65], [3.3, 'blkDie3', 0], [4.1, 'blkDie4', 0.75, 'in'], [4.35, 'down', 0.25, 'in'], [5.4, 'down', 0]],
  cues: [[0.02, () => Sfx.play('blkRoar', 0, { low: true })], ...[0, 1, 2, 3, 4, 5, 6].map(i => [BLK_OUT.at(i), (V, v, t) => {
    if (i < (v._blkB || 0)) return; const j = BLK_ORDER[i], d = V.dirOf(v.u), p = v.p, z = blkSword(blkJoints(p), p, j); Fx.kind('blkLay', { x: v.u.x + d * z.x, y: v.u.y + z.y, an: Math.atan2(Math.sin(z.a), Math.cos(z.a) * d), gx: v.u.x + d * [-96, 72, -52, 104, 34, -124, 128][i], gy: v.u.y + [4, 9, -7, -3, 13, -1, 5][i], j, t0: t, life: 90, seed: i }); Sfx.play('blkClang', 0.5, { i: 1 }); Sfx.play('blkPull', 0.5); }]),
    [3.15, (V, v, t) => { Sfx.play('blkGone'); Fx.kind('blkRingDie', { x: v.u.x + V.dirOf(v.u) * blkJoints(v.p).ring.x, y: v.u.y + blkJoints(v.p).ring.y, r: 37, t0: t, life: 1.1, seed: 3 }); }],
    [4.3, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('blkSlam'); V.shake = { t0: t, amp: 5, dir: 1, len: 0.45 }; for (let i = -2; i <= 2; i++) Fx.dust({ x: v.u.x + i * 32, y: v.u.y, dir: i < 0 ? -1 : 1, n: 6, t0: t }); Fx.kind('pgRocks', { x: v.u.x + d * 50, y: v.u.y + 2, n: 9, sp: 90, dir: 0, t0: t, life: 1.2, seed: 8 }); }]],
};
// a sword let go: it turns over once, comes down on its point, shivers, and stays
FX_KINDS.blkLay = (q, e, u, dt) => { const S = BLK_SW[e.j], k = clamp(dt / 0.5, 0, 1), sa = Math.PI / 2 + (hash2(e.seed, 3, 9) - 0.5) * 0.7, an = k < 1 ? e.an + (sa - e.an + (e.seed % 2 ? TAU : -TAU)) * k : sa + Math.sin((dt - 0.5) * 50) * 0.12 * Math.exp(-(dt - 0.5) * 7), tx = e.gx, ty = e.gy + S.l * 0.28, hx = tx - Math.cos(sa) * S.l, hy = ty - Math.sin(sa) * S.l; if (k < 1) { const cx = lerp(e.x + Math.cos(e.an) * S.l / 2, hx + Math.cos(sa) * S.l / 2, k), cy = lerp(e.y + Math.sin(e.an) * S.l / 2, hy + Math.sin(sa) * S.l / 2, k * k) - 26 * Math.sin(Math.PI * k); blkBlade(q, cx - Math.cos(an) * S.l / 2, cy - Math.sin(an) * S.l / 2, an, S.l, S.w, 0.5 * (1 - k)); } else blkBlade(q, tx - Math.cos(an) * S.l, ty - Math.sin(an) * S.l, an, S.l, S.w, 0, Math.round(e.gy)); };
FX_KINDS.blkRingDie = (q, e, u, dt, t) => { const S = []; for (let a = 0; a < TAU; a += 0.07) { const n = bzNoise(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9, e.seed), z = dt * (0.6 + n); S.push([e.x + Math.cos(a) * (e.r + z * 5), e.y + Math.sin(a) * e.r - z * z * 16, 3.2 * (1 - u), 0.95 - u * 0.6 - n * 0.3]); } bzBlaze(q, S, { t, seed: e.seed, lick: 8, cut: u * 0.7 }); };

// ---------------------------------------------------------------- the wheel
// when it leaves him, and when it is back
const blkWheelT = a => [a.t0 + 1.32, a.blows[a.blows.length - 1].L + 1.44];
// where it is: its middle, how big, how far it has turned. Off his back and down to the floor, along the floor through each of
// them as their blow lands, out of the side; then down onto his back from over him
function blkWheelAt(e, T) {
  const { a, dir } = e, u = a.actor, B = a.blows, [o, h] = blkWheelT(a), R = 27, E = B[B.length - 1], J = e.J0 || (e.J0 = (() => { const p = e.pose(o), q = blkJoints(p).ring; return { x: u.x + dir * q.x, y: u.y + q.y, r: q.r }; })());
  const spot = b => { const g = b.tgt || a.target; return [g.x + dir * -4, g.y + 3]; };
  if (T < E.L + 0.6) {
    const K = [[o + 0.3, u.x + dir * 70, u.y + 2]].concat(B.map(b => [b.L, ...spot(b)])); let x, y;
    if (T < K[0][0]) { const k = (T - o) / 0.3; return { x: lerp(J.x, K[0][1], k), y: lerp(J.y, K[0][2] - R, k * k) - 10 * Math.sin(Math.PI * k), r: lerp(J.r, R, k), an: dir * (T - o) * 22, floor: k > 0.9 ? K[0][2] : null }; }
    const l = K[K.length - 1], mx = blkMono(K.map(q => [q[0], q[1] * dir])), my = blkMono(K.map(q => [q[0], q[2]])), vEnd = 420; x = T <= l[0] ? mx(T) * dir : l[1] + dir * vEnd * (T - l[0]); y = T <= l[0] ? my(T) : l[2];
    // (blkMono rests at its last point: let it run on through the last of them)
    if (T > l[0] - 0.3 && T <= l[0]) { const x0 = mx(l[0] - 0.3) * dir, k = (T - l[0] + 0.3) / 0.3; x = lerp(x0, l[1], k * 0.45 + k * k * 0.55); }
    return { x, y: y - R + 1 - Math.abs(Math.sin(T * 17)) * 1.5, r: R, an: dir * (T - o) * 22, floor: y };
  }
  if (T > h - 0.34) { const k = clamp((T - h + 0.34) / 0.34, 0, 1), p = e.pose(h + 0.01), q = blkJoints(p).ring, X = u.x + dir * q.x, Y = u.y + q.y; return { x: X, y: lerp(Y - 290, Y, k * k * 0.6 + k * 0.4), r: lerp(R, q.r, k), an: dir * ((T - h) * 14), floor: null }; }
  return null;
}
FX_KINDS.blkWheelF = (q, e, u, dt, t) => {
  const T = e.t0 + dt, w = blkWheelAt(e, T); if (!w) return; const { a, dir } = e, b0 = a.actor.mem.broke || 0;
  // (the track it leaves burning)
  const S = []; for (let j = 1; j < 26; j++) { const z = blkWheelAt(e, T - j * 0.02); if (!z || z.floor == null) break; S.push([z.x, z.floor - 2, 6 * (1 - j / 26) + 1, 1.05 * (1 - j / 30)]); } if (S.length > 1) bzBlaze(q, S, { t, seed: e.seed, lick: 11, wind: -dir * 0.4 });
  // (its blades, one behind another by a moment so the turn smears; then the rim)
  for (let i = 0; i < 7; i++) { if (BLK_ORDER.indexOf(i) < b0) continue; const s = BLK_SW[i], an = w.an + i / 7 * TAU, g = w.r - 8; blkBlade(q, w.x + Math.cos(an) * g, w.y + Math.sin(an) * g, an, s.l * 0.78, s.w, 0.62, w.floor == null ? 1e9 : Math.round(w.floor + 3)); }
  const R = []; for (let n = 0; n < TAU; n += 0.16) R.push([w.x + Math.cos(n) * w.r, w.y + Math.sin(n) * w.r, 4, 1.12]); bzBlaze(q, R, { t: t * 1.5, seed: e.seed + 3, lick: 5 });
};

// ---------------------------------------------------------------- fire thrown, and fire eaten
// a fighter's own fire going out of them and down his throat: one long thread, thick at their end and drawn thin, faster as it goes
FX_KINDS.blkEaten = (q, e, u, dt, t) => {
  const T = e.t0 + dt, A = e.from(), M = blkMouthAt(e.v); if (!A) return; const k = clamp(dt / 0.25, 0, 1), off = clamp((T - e.L) / 0.22, 0, 1), S = [], n = 44; let s = 0, l = null;
  for (let i = 0; i <= n; i++) { const f = i / n; if (f > k * 1.02 || f < off) continue; const x = lerp(A.x, M.x, f), y = lerp(A.y, M.y, f) + Math.sin(f * Math.PI) * 22 + Math.sin(f * 9 - T * 16) * 5 * Math.sin(Math.PI * f); if (l) s += Math.hypot(x - l[0], y - l[1]); l = [x, y]; S.push([x, y, lerp(11, 3.2, f) * (0.7 + 0.3 * k), 1.02 - 0.15 * f, s]); }
  if (S.length > 2) blkStream(q, S, { t, seed: e.seed, v: 420, curl: 3, pal: e.pal });
};
// a beat of his heart: a whole ring of heat off it, wider until it goes through the one it is for
FX_KINDS.blkPulse = (q, e, u, dt, t) => {
  const T = e.t0 + dt, o = e.at(), B = e.to(); if (!o || !B) return; const D = Math.hypot(B.x - o.x, B.y - o.y), R = D * (T - e.t0) / (e.L - e.t0), over = clamp((T - e.L) / 0.28, 0, 1), S = [], aim = Math.atan2(B.y - o.y, B.x - o.x);
  for (let a = 0; a < TAU; a += 4 / Math.max(14, R)) { const x = o.x + Math.cos(a) * R, y = o.y + Math.sin(a) * R; if (y > e.floor) continue; const z = 0.5 + 0.5 * Math.cos(a - aim), f = 0.35 + 0.65 * z * z, n = bzNoise(Math.cos(a) * 4 + 8, Math.sin(a) * 4 + 8 + dt * 4, e.seed); if (n < 0.2 + 0.28 * (1 - f)) continue; S.push([x, y, (2 + 4.2 * f) * (0.6 + 0.7 * n) * (1 - 0.6 * over), (0.72 + 0.5 * f) * (1 - 0.7 * over)]); }
  if (S.length) bzBlaze(q, S, { t, seed: e.seed, lick: 5, cut: over * 0.7 });
};
// the bits of a broken sword
FX_KINDS.blkShards = (q, e, u, dt) => { const S = BLK_SW[e.j]; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52 + hash2(i, 1, e.seed) * 0.4, v = 90 + 90 * hash2(i, 2, e.seed), x = e.x + Math.cos(a) * v * dt, y = e.y + Math.sin(a) * v * dt + 260 * dt * dt; if (y > e.fy) continue; blkBlade(q, x, y, a + dt * (9 + 8 * hash2(i, 3, e.seed)) * (i % 2 ? 1 : -1), 6 + 5 * hash2(i, 4, e.seed), S.w * 0.8, 0.3 * (1 - u)); } };

// ---------------------------------------------------------------- the moves
const BLK_KIN32 = {}; const blkKin = h => { const K = typeof KINDLE !== 'undefined' && KINDLE[h.kind]; if (!K || !K.tones) return BLK_FIRE32; if (BLK_KIN32[h.kind]) return BLK_KIN32[h.kind]; const T = K.tones.slice(0, 4), C = T.length >= 3 ? [T[T.length - 1], T[T.length - 1], T[Math.min(2, T.length - 1)], T[1], T[0], '#ffffff'] : BLK_FIRE; return (BLK_KIN32[h.kind] = blkHexes(C.map(c => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#ffffff')))); };
function blkFx2(V, a, t, due, dir, av) {
  const id = a.id, u = a.actor, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, T - t, o), shake = (t0, amp, len = 0.14) => { V.shake = { t0: t0, amp, dir, len }; };
  if (!['blkCoil', 'blkDevour', 'blkSky', 'blkComet', 'blkWheel', 'blkAnswer', 'blkWake', 'blkHeart', 'blkClash', 'blkSun'].includes(id)) return false;
  const pose = T => { const p = Object.assign({}, poseAt(actionKeys(a), BLK_POSES, 'idle', V.dispTime ? V.dispTime(a, T) : T)); p.beat = T; return blkLive(u, p, T, a); };
  const light = (x, y, r, t0, life, al = 0.45, col = [255, 128, 48]) => V.lights.push({ x, y, r, col, a: al * 0.36, t0, life }), hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const sparks = (x, y, L, n, sp, dy) => Fx.sparks({ x, y, dx: dir, dy, n, speed: sp, t0: L, tones: ['#fff6d8', '#ffb040', '#e0500e'] });
  const wave = (x, y, R, t0, life, seed) => { for (const back of [true, false]) Fx.kind(back ? 'blkWaveB' : 'blkWave', { x, y, R, back, t0, life, seed }); };
  const way = T => { const w = blkWayNow(u, a, T); return w ? { x: u.x + dir * w.P[11][0], y: u.y + w.P[11][1], w } : null; };
  // (air and sparks thrown off his head while he goes fast)
  const rush = (f, t1) => { for (let i = 0, T = f; T < t1; i++, T += 0.12) if (due('ru' + f + i, T)) { const p = way(T); if (p && p.y > -20) light(p.x, p.y, 80, T, 0.25, 0.4); } };
  if (id === 'blkSky' || id === 'blkComet') {
    const up = T0 + (id === 'blkSky' ? 0.6 : 0.45); if (due('rr', up - 0.2)) { play('blkGlide', up - 0.2); play('blkDive', up); }
    if (due('dst', up + 0.1)) { shake(up + 0.1, 2.6, 0.3); for (let i = -2; i <= 2; i++) if (!(a.airWas > 0)) Fx.dust({ x: u.x + i * 26, y: u.y, dir: i < 0 ? -1 : 1, n: 6, t0: up + 0.1 }); }
    rush(up, up + 0.9);
  }
  if (id === 'blkSky') { if (due('pass', T0 + 1.5)) play('blkGlide', T0 + 1.5); if (due('ro', T0 + 2.25)) { play('blkRing', T0 + 2.15); light(u.x, u.y - 130, 190, T0 + 2.25, 0.6, 0.5); } }
  if (id === 'blkComet') {
    const L = B[0].L, c = hit(B[0]); if (due('dv', L - 0.62)) { play('blkRoar', L - 0.66); play('blkDive', L - 0.42); }
    // (fire dragged down the sky behind his head)
    if (due('tr', L - 0.5)) Fx.kind('blkTrail', { at: way, t0: L - 0.5, T1: L + 0.3, life: 1.15, seed: sd(1), w: 28 });
    rush(L - 0.45, L + 0.5);
    if (c && due('st', L)) { const x = c.x, y = c.fy + 3; play('blkSlam', L, { big: true }); play('blkSnap', L); if (live(0)) play('blkHit', L, { i: 2 }); shake(L, 6.4, 0.5); light(c.x, c.y, 200, L, 0.45, 0.7); sparks(c.x, c.y, L, 30, 300, -0.9); wave(x, y, 104, L, 0.8, sd(2)); Fx.kind('pgRocks', { x: x + dir * 16, y, n: 24, sp: 170, dir, t0: L, life: 1.6, seed: sd(3) }); Fx.kind('blkCrater', { x: x + dir * 10, y, R: 66, t0: L, life: 2.6, seed: sd(4) }); Fx.kind('blkLine', { x0: x - dir * 40, y0: y, x1: x + dir * 120, y1: y + 3, r: 6, amp: 6, D: 0.16, lick: 10, t0: L + 0.02, life: 2, seed: sd(5) }); }
    if (due('gl', E.L + 1.1)) play('blkGlide', E.L + 1.1);
  }
  if (id === 'blkCoil') {
    if (due('gl', T0 + 0.2)) { play('blkGlide', T0 + 0.2); play('blkGlide', T0 + 0.95); for (let i = 0; i < 6; i++) { const p = hit(B[0]); if (p) Fx.dust({ x: lerp(u.x, p.x, i / 6), y: lerp(u.y, p.fy, i / 6), dir: -dir, n: 4, t0: T0 + 0.3 + i * 0.16 }); } }
    if (due('nr', T0 + 0.3)) Fx.kind('blkNear', { v: av, t0: T0 + 0.3, life: E.L + 1.7 - T0 - 0.3 });
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (due('hs' + i, L - 0.3)) { play('blkHiss', L - 0.3, { i }); play('blkCreak', L - 0.24, { i }); } if (c && live(i) && due('h' + i, L)) { play('blkCrush', L, { i }); play('blkHit', L, { i }); shake(L, i === 2 ? 4.6 : 2.4, i === 2 ? 0.34 : 0.18); sparks(c.x, c.y, L, i === 2 ? 22 : 12, i === 2 ? 220 : 150, -1.2); light(c.x, c.y, i === 2 ? 130 : 90, L, 0.3, 0.5);
      // (heat pressed out between his scales, up and out on both sides of them)
      Fx.kind('blkSqz', { x: c.x, y: c.fy - 30, w: i === 2 ? 46 : 34, t0: L, life: 0.6, seed: sd(i) }); if (i === 2) for (const s of [-1, 1]) Fx.dust({ x: c.x + s * 20, y: c.fy, dir: s, n: 8, t0: L }); } });
    if (due('un', E.L + 0.5)) play('blkGlide', E.L + 0.5);
  }
  if (id === 'blkDevour') {
    if (due('in', T0 + 0.5)) { play('blkInhale', T0 + 0.5); play('blkRing', T0 + 0.5); Fx.kind('blkInhale', { v: av, dir, t0: T0 + 0.5, life: E.L - T0 - 0.2, seed: sd(1) }); }
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (c && due('e' + i, L - 0.42)) { Fx.kind('blkEaten', { from: () => hit(b, 24), v: av, L, t0: L - 0.42, life: 0.68, seed: sd(i), pal: blkKin(b.tgt || a.target) }); play('blkDrag', L - 0.42, { i }); light(c.x, c.y, 70, L - 0.4, 0.4, 0.4); } if (c && live(i) && due('h' + i, L)) { play('blkGulp', L, { i }); shake(L, 1.8); const m = blkMouthAt(av); light(m.x, m.y, 70, L, 0.3, 0.25); Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.5, n: 10, speed: 190, t0: L, tones: ['#fff6d8', '#ffb040', '#e0500e'] }); } });
  }
  if (id === 'blkWheel') {
    const [o, h] = blkWheelT(a), W = { a, dir, pose }; if (due('w1', T0 + 0.4)) play('blkRing', T0 + 0.4); if (due('w2', T0 + 0.8)) play('blkSpin', T0 + 0.8);
    if (due('fw', o)) { Fx.kind('blkWheelF', { a, dir, pose, t0: o, life: h - o, seed: sd(1) }); play('blkLoose', o); play('blkRoll', o + 0.2, { dur: E.L + 0.5 - o }); }
    if (due('ld', o + 0.3)) { const p = blkWheelAt(W, o + 0.31); play('blkSlam', o + 0.3, { soft: true }); shake(o + 0.3, 2.6); Fx.dust({ x: p.x, y: p.floor, dir: -dir, n: 8, t0: o + 0.3 }); }
    for (let i = 0, T = o; T < E.L + 0.5; i++, T += 0.1) if (due('wl' + i, T)) { const p = blkWheelAt(W, T); if (p) { light(p.x, p.y, 110, T, 0.2, 0.4); if (p.floor && i % 2) Fx.sparks({ x: p.x - dir * 14, y: p.floor - 2, dx: -dir, dy: -0.9, n: 5, speed: 150, t0: T, tones: ['#fff6d8', '#ffb040', '#e0500e'] }); } }
    B.forEach((b, i) => { const c = hit(b), L = b.L; if (c && live(i) && due('h' + i, L)) { play('blkHit', L, { i }); play('blkClang', L, { i }); shake(L, 3.2, 0.2); sparks(c.x, c.y, L, 20, 250, -0.8); light(c.x, c.y, 100, L, 0.3, 0.5); } });
    if (due('cm', h - 0.36)) play('blkDive', h - 0.4); if (due('hm', h)) { for (let i = 0; i < 4; i++) play('blkHome', h + i * 0.03, { i: i * 2 }); play('blkSlam', h, { soft: true }); shake(h, 3, 0.2); light(u.x, u.y - 84, 150, h, 0.35, 0.25); }
  }
  if (id === 'blkAnswer') {
    const L = B[0].L, c = hit(B[0]), S = V.strikeAt(a), jaws = (T, i) => { const p = pose(T), J = blkJoints(p), q = i === 0 ? dgOn(J.H, J.ha, 36, 6) : dgOn(J.H, J.ha + J.jaw * D2R, 34, 10), k = p.adv || 0; return { x: lerp(u.x, S.x, k) + dir * q.x, y: lerp(u.y, S.y, k) + q.y }; };
    if (due('wk', T0 + 0.02)) { play('blkHiss', T0, { i: 2 }); play('blkRoar', L - 0.34); } if (due('rk', L - 0.12)) Fx.kind('blkRake', { at: (T, i) => jaws(T, i === 1 ? 0 : i), t0: L - 0.14, T1: L + 0.04, tail: 0.36, w: 5, life: 0.8, seed: sd(1) });
    if (c && live(0) && due('h', L)) { play('blkHit', L, { i: 2 }); play('blkSnap', L); shake(L, 5, 0.3); sparks(c.x, c.y, L, 24, 250, -0.6); light(c.x, c.y, 140, L, 0.35, 0.6); } blkRise(V, a, due, dir, E.L + 2.15, play, sd);
  }
  if (id === 'blkWake') { if (due('wk', T0)) play('blkHiss', T0, { i: 2 }); blkRise(V, a, due, dir, T0 + 1.15, play, sd); }
  if (id === 'blkHeart') {
    if (due('op', T0 + 0.75)) { play('blkCreak', T0 + 0.7, { i: 2 }); play('blkGlow', T0 + 0.8, { i: 2 }); } const at = T => () => { const p = pose(T), J = blkJoints(p); return { x: u.x + dir * (J.heart.x + 10), y: u.y + J.heart.y }; };
    B.forEach((b, i) => { const L = b.L, c = hit(b), s = L - 0.3, o = at(s)(); if (c && due('p' + i, s)) { play('blkBeat', s, { i: i % 2 }); light(o.x, o.y, 130, s, 0.3, 0.6); Fx.kind('blkPulse', { at: () => o, to: () => hit(b), L, floor: Math.max(u.y, c.fy) + 8, t0: s, life: 0.6, seed: sd(i) }); } if (c && live(i) && due('h' + i, L)) { play('blkLick', L, { i, big: i % 2 }); shake(L, i % 2 ? 3 : 1.8); sparks(c.x, c.y, L, i % 2 ? 16 : 9, 190, -0.4); light(c.x, c.y, 90, L, 0.25, 0.5); } });
  }
  if (id === 'blkClash') blkClashFx(V, a, t, due, dir, av, { play, shake, light, hit, sparks, wave, sd });
  if (id === 'blkSun') blkSunFx(V, a, t, due, dir, av, { play, shake, light, hit, sparks, wave, sd });
  return true;
}
// he is up, and his fire has changed
function blkRise(V, a, due, dir, T, play, sd) { if (!due('rise', T)) return; const u = a.actor, w = T + 0.12; play('blkRoar', T); V.shake = { t0: w, amp: 5, dir, len: 0.9 }; V.lights.push({ x: u.x, y: u.y - 90, r: 300, col: [255, 190, 110], a: 0.15, t0: w, life: 1.1 }); Fx.kind('blkRoarF', { x: u.x + dir * 30, y: u.y - 150, dir, t0: w, life: 0.8, seed: sd(2) }); for (const back of [true, false]) Fx.kind(back ? 'blkWaveB' : 'blkWave', { x: u.x, y: u.y + 2, R: 130, back, t0: w, life: 0.9, seed: sd(3) }); }
// fire dragged behind his head
FX_KINDS.blkTrail = (q, e, u, dt, t) => { const T = e.t0 + dt, S = []; let s = 0, l = null; for (let j = 0; j < 40; j++) { const z = T - j * 0.011; if (z < e.t0 - 0.05) break; if (z > e.T1) continue; const p = e.at(z); if (!p) break; if (l) s += Math.hypot(p.x - l.x, p.y - l.y); l = p; const g = 1 - j / 40; S.push([p.x, p.y, e.w * g + 1, 1.15 * g + 0.1, -s]); } if (S.length > 2) { const P = [S[0]]; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 1; k <= n; k++) P.push(a.map((v, m) => lerp(v, b[m], k / n))); } blkStream(q, P, { t, seed: e.seed, v: -200, curl: 9, cut: clamp((T - e.T1) / 0.4, 0, 1) * 0.6, pal: BLK_FIRE32 }); } };
FX_FLOOR.add('blkTrail');          // (behind him: he is the dark in the middle of it)
// heat pressed out from between his coils: a flat sheet to each side, gone at once
FX_KINDS.blkSqz = (q, e, u, dt, t) => { const R = e.w * easeOut(clamp(dt / 0.2, 0, 1)), S = []; for (const s of [-1, 1]) for (let r = 14; r < R + 14; r += 3) for (const y of [-12, 0, 13]) { const n = bzNoise(r / 8, y + dt * 9, e.seed + s); S.push([e.x + s * r, e.y + y - r * 0.16, (5.5 - 4 * (r - 14) / (R + 1)) * (1 - u) * (0.5 + n), 1.1 - 0.6 * u]); } bzBlaze(q, S, { t, seed: e.seed, lick: 7, cut: u * 0.6 }); };

// ---------------------------------------------------------------- what the fight says
if (!View.on.blk) {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), y = e.type; if (!/^blk[A-Z]/.test(y || '')) return r; const u = e.unit, v = u && this.of(u), t = e.t == null ? this.F.t : e.t, say = (w, dt = 0.05, q = u) => this.num(q, null, 0, w, 'word', t + dt);
    if (y === 'blkSnap') { const h = this.of(e.at); say('SWORD BROKEN', 0.1); Sfx.play('blkShatter', 0); if (h) { Fx.kind('blkShards', { x: h.x + this.dirOf(u) * -8, y: h.u.y - 26, fy: h.u.y + 2, j: BLK_ORDER[Math.min(6, e.n - 1)], t0: t, life: 0.8, seed: e.n }); this.lights.push({ x: h.x, y: h.u.y - 26, r: 70, col: [220, 230, 255], a: 0.24, t0: t, life: 0.2 }); } }
    if (y === 'blkRingOut') { say('RING BROKEN'); Sfx.play('blkGone', 0); Sfx.play('blkShatter', 0.05); if (v) { const J = blkJoints(v.p || BLK_POSES.idle); Fx.kind('blkRingDie', { x: v.x + this.dirOf(u) * J.ring.x, y: u.y + J.ring.y, r: 38, t0: t, life: 1.2, seed: 4 }); } }
    if (y === 'blkRelit') { u.mem.ringT = t + 0.1; Sfx.play('blkRing', 0); for (let i = 0; i < 7; i++) Sfx.play('blkHome', 0.2 + i * 0.07, { i }); }
    if (y === 'blkCrash' || y === 'blkFell') { Sfx.play('blkSlam', 0.3, { big: true }); this.shake = { t0: t + 0.34, amp: 6, down: true, len: 0.5 }; for (let i = -2; i <= 2; i++) Fx.dust({ x: u.x + i * 34, y: u.y, dir: i < 0 ? -1 : 1, n: 7, t0: t + 0.34 }); if (y === 'blkCrash') say('BROUGHT DOWN', 0.4); }
    if (y === 'blkCut') this.num(e.at, null, 0, 'SUN WEAKER', 'word', t + 0.1);
    if (y === 'blkAte' && e.n) say('KINDLE -' + e.n, 0.25);
    if (y === 'blkClashWon') { const a = this.F.act; this.num(u, null, 0, e.dmg, 'counter', t + 0.16, { by: a && a.blkHero || null }); this.num(u, null, 0, 'CLASH WON', 'break', t + 0.4); }
    return r;
  };
  View.on.blk = true;
}
// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  blkRoar(S, t, o = {}) { const k = o.low ? 0.7 : 1; S.tone(t, 1.3, { type: 'sawtooth', f0: 92 * k, f1: 48 * k, gain: 0.15, attack: 0.08 }); S.tone(t + 0.03, 1.2, { type: 'sawtooth', f0: 139 * k, f1: 66 * k, gain: 0.09, attack: 0.1 }); S.noise(t, 1.3, { filter: 'bandpass', f0: 700 * k, f1: 260 * k, gain: 0.26, attack: 0.07 }); S.noise(t + 0.05, 0.9, { filter: 'bandpass', f0: 2300 * k, f1: 900 * k, gain: 0.07, attack: 0.1 }); S.thump(t + 0.05, { f0: 80, f1: 30, dur: 0.9, gain: 0.3 }); },
  blkCreak(S, t, o = {}) { S.scrape(t, { dur: 0.26, f0: 180 + 40 * (o.i || 0), f1: 420 + 60 * (o.i || 0), q: 4, gain: 0.12, flutter: 26 }); },
  blkCrush(S, t, o = {}) { S.thump(t, { f0: 120, f1: 38, dur: 0.3, gain: 0.4 + 0.06 * (o.i || 0) }); for (let i = 0; i < 5; i++) S.burst(t + i * 0.022, { dur: 0.02, f: 700 + 260 * (i % 3), q: 2, gain: 0.12 }); },
  blkDrag(S, t) { S.noise(t, 0.46, { filter: 'bandpass', f0: 420, f1: 2600, gain: 0.16, attack: 0.36 }); S.tone(t, 0.46, { type: 'sine', f0: 620, f1: 240, gain: 0.06, attack: 0.1 }); },
  blkGulp(S, t, o = {}) { S.tone(t, 0.22, { type: 'sine', f0: 210, f1: 74, gain: 0.26, attack: 0.01 }); S.burst(t, { dur: 0.04, f: 900, q: 1, gain: 0.16 }); S.fire(t + 0.06, { dur: 0.4, f0: 220, fp: 900 + 240 * (o.i || 0), f1: 260, gain: 0.1, attack: 0.05 }); },
  blkSpin(S, t) { for (let i = 0; i < 7; i++) S.swish(t + 0.55 * (1 - Math.pow(1 - i / 7, 1.6)), { dur: 0.14, f0: 300, fp: 900 + 160 * i, f1: 400, q: 1.1, gain: 0.07 + 0.012 * i, peak: 0.5 }); },
  blkRoll(S, t, o = {}) { const d = o.dur || 1.6; S.noise(t, d, { filter: 'lowpass', f0: 260, f1: 420, gain: 0.22, attack: 0.1 }); for (let i = 0; i < d / 0.11; i++) { S.burst(t + i * 0.11, { dur: 0.02, f: 1500 + 500 * (i % 3), q: 2, gain: 0.07 }); if (i % 2) S.thump(t + i * 0.11, { f0: 90, f1: 46, dur: 0.07, gain: 0.12 }); } S.fire(t, { dur: d + 0.2, f0: 300, fp: 1700, f1: 400, gain: 0.12, attack: 0.1 }); },
  blkBeat(S, t, o = {}) { S.thump(t, { f0: o.i ? 78 : 96, f1: 34, dur: 0.26, gain: 0.5 }); S.tone(t, 0.3, { type: 'sine', f0: o.i ? 62 : 74, f1: 40, gain: 0.2, attack: 0.005 }); S.fire(t + 0.03, { dur: 0.34, f0: 240, fp: 1300, f1: 300, gain: 0.09, attack: 0.03 }); },
  blkShatter(S, t) { S.burst(t, { dur: 0.03, f: 4200, q: 0.8, gain: 0.26 }); for (let i = 0; i < 7; i++) S.tone(t + 0.01 + i * 0.024, 0.28, { type: 'triangle', f0: 2100 + 430 * ((i * 5) % 7), f1: 1900 + 400 * ((i * 5) % 7), gain: 0.045, attack: 0.001 }); S.debris(t + 0.06, 14, 0.4, 2400, 6000, 0.04); },
});
