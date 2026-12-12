'use strict';
// THE COLLECTOR WITH THE WOODEN SWORD (plan 45, section 5; step 19): poses, how its moves look, effects, sounds, words; and the
// Catch, his open hand. Their timings and the rules: collector2-moves.js. The tools: collector-kit.js.
// It is his own, the first he ever had. Three cuts: down, up, across, nothing wasted. His front foot comes up before each one.
// No light and no colour: dust, footsteps, the sound of wood. What he took from the party has colour, because it is theirs.
{
  const S = { w: 4, wh: 0, gf: 1, fk: 6, gp: 5, ws: 1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  A('wdTake', { ff: 11, fb: -9, drop: 1, lean: 1, tip: 2, rHx: 9, rHy: -37, wa: -34 });
  A('wdRun', { ff: 14, fb: -12, drop: 3, lean: 4, tip: 1, rHx: 8, rHy: -37, wa: -36 });
  A('wdRunZ', { ff: 14, fb: -12, drop: 3, lean: 4, tip: 1, rHx: 8, rHy: -37, wa: -396 });
  // down
  const hi = { ff: 15, fb: -13, drop: 2, lean: -2, tip: 0, rHx: 0, rHy: -69, wa: -122, sho: 3, tw: 0.2 };
  A('wdHi', hi); A('wdHiW', Object.assign({}, hi, { drop: 4, lean: -3, rHx: -1, rHy: -68, wa: -126 })); A('wdHiL', Object.assign({}, hi, { ff: 21, ffy: 8, lean: -5, rHx: -3, rHy: -71, wa: -140, sho: 5 }));
  A('wdDown', { ff: 28, fb: -15, drop: 10, lean: 12, tip: 6, rHx: 20, rHy: -40, wa: 18, face: 0, tw: 0.4, cfl: 0.7 });
  A('wdDownF', { ff: 27, fb: -15, drop: 9, lean: 10, tip: 4, rHx: 18, rHy: -38, wa: 22, face: 0, tw: 0.4 });
  // up
  const lo = { ff: 20, fb: -15, drop: 8, lean: -2, tip: 4, rHx: -13, rHy: -32, wa: 138, fk: 5, tw: -0.7 };
  A('wdLo', lo); A('wdLoW', Object.assign({}, lo, { drop: 10, lean: -3, wa: 142 })); A('wdLoL', Object.assign({}, lo, { ff: 24, ffy: 8, drop: 8, lean: -5, rHx: -15, rHy: -31, wa: 150, tw: -0.9 }));
  A('wdRise', { ff: 27, fb: -14, drop: 5, lean: 8, tip: -6, rHx: 17, rHy: -57, wa: -46, tw: 0.8, cfl: 0.6, sho: 2 });
  // across
  const si = { ff: 19, fb: -15, drop: 6, lean: -4, tip: 2, rHx: -16, rHy: -45, wa: -184, fk: 5, tw: -0.8 };
  A('wdSi', si); A('wdSiW', Object.assign({}, si, { drop: 8, lean: -5, wa: -188 })); A('wdSiL', Object.assign({}, si, { ff: 24, ffy: 8, lean: -7, rHx: -18, wa: -198, tw: -1 }));
  A('wdLevel', { ff: 30, fb: -17, drop: 12, lean: 13, tip: 2, rHx: 22, rHy: -42, wa: -366, gf: 0, lHx: -7, lHy: -38, tw: 1, cfl: 0.9 });
  A('wdLevelB', { ff: 30, fb: -17, drop: 12, lean: 13, tip: 2, rHx: 22, rHy: -42, wa: -6, gf: 0, lHx: -7, lHy: -38, tw: 1, cfl: 0.9 });          // (the same, one whole turn back)
  A('wdLevelF', { ff: 29, fb: -16, drop: 10, lean: 9, tip: 0, rHx: 17, rHy: -46, wa: -384, gf: 0, lHx: -6, lHy: -34, tw: 0.9, cfl: 0.4 });
  // ---- Last Lesson
  const st = { gf: 0, ff: 5, fb: -4, rHx: -7, rHy: -28, wa: 118, lHx: 10, lHy: -27 };
  A('wdStill', Object.assign({}, st, { tip: 2 })); A('wdBow', Object.assign({}, st, { bw: 13, tip: 32, lean: 5, rHx: -6, rHy: -27, lHx: 12, lHy: -26, face: 3 })); A('wdNod', Object.assign({}, st, { bw: 2, tip: 14, face: 3 }));
  // ---- Borrowed Fire
  A('wdDrag', { ff: 19, fb: -15, drop: 7, lean: 13, tip: -4, rHx: -15, rHy: -25, wa: 118, gf: 0, lHx: 20, lHy: -42, tw: -0.5, face: 5, cfl: 0.5 });
  A('wdSwing', { ff: 22, fb: -16, drop: 10, lean: 10, tip: 0, rHx: 10, rHy: -30, wa: 40, gf: 0, lHx: 17, lHy: -46, face: 1 });
  A('wdFire', { ff: 14, fb: -13, drop: -1, lean: -5, tip: -6, rHx: -1, rHy: -70, wa: -112, sho: 4, face: 5 });
  A('wdFireL', { ff: 22, ffy: 9, fb: -14, drop: 0, lean: -9, tip: -8, rHx: -5, rHy: -71, wa: -142, sho: 6, face: 1 });
  A('wdBurn', { ff: 32, fb: -18, drop: 17, lean: 17, tip: 10, rHx: 21, rHy: -34, wa: 34, face: 1, tw: 0.5, cfl: 1 });
  A('wdBurnF', { ff: 31, fb: -17, drop: 16, lean: 15, tip: 6, rHx: 20, rHy: -33, wa: 36, face: 4, tw: 0.5, cfl: 0.4 });
  A('wdUpright', { ff: 10, fb: -8, drop: 1, lean: -1, tip: 4, rHx: 18, rHy: -38, wa: -84, gf: 0, lHx: -6, lHy: -28, face: 4 });
  A('wdPuff', { ff: 11, fb: -8, drop: 1, lean: 4, tip: 10, rHx: 18, rHy: -38, wa: -78, gf: 0, lHx: -6, lHy: -28, face: 3, sho: 3 });
  // ---- Borrowed Step
  A('wdPoise', { ff: 11, fb: -9, drop: -1, lean: -3, tip: -8, rHx: 14, rHy: -52, wa: -80, gf: 0, lHx: -9, lHy: -44, face: 2, sho: 2 });
  A('wdPush', { ff: 25, fb: -20, drop: 11, lean: 12, tip: 2, rHx: 18, rHy: -44, wa: -14, gf: 0, lHx: -11, lHy: -42, face: 2 });
  A('wdSkate', { ff: 7, fb: -27, fby: 15, drop: 4, lean: 15, tip: -6, rHx: 25, rHy: -50, wa: -6, gf: 0, lHx: -9, lHy: -58, face: 2, cfl: 1 });
  A('wdSkate2', { ff: 8, fb: -24, fby: 18, drop: 5, lean: 9, tip: -10, rHx: 23, rHy: -56, wa: -28, gf: 0, lHx: -10, lHy: -62, face: 5, cfl: 1 });
  A('wdTrip', { ff: 27, fb: -9, drop: 14, lean: -13, tip: 10, rHx: 12, rHy: -66, wa: -84, gf: 0, lHx: -14, lHy: -60, lfg: 1, face: 1, cfl: 0.8, sho: 4 });
  A('wdTrip2', { ff: 26, fb: -8, drop: 15, lean: -10, tip: 6, rHx: 14, rHy: -60, wa: -64, gf: 0, lHx: -13, lHy: -56, lfg: 1, face: 1, cfl: 1, sho: 4 });
  A('wdShoulder', { ff: 23, fb: -18, drop: 14, lean: 8, tip: 16, rHx: -8, rHy: -32, wa: 152, gf: 0, lHx: 14, lHy: -34, tw: 0.8, face: 1, sho: 4, cfl: 0.8 });
  A('wdBarge', { ff: 30, fb: -21, drop: 15, lean: 23, tip: 18, rHx: -4, rHy: -33, wa: 160, gf: 0, lHx: 20, lHy: -33, tw: 0.3, face: 1, sho: 6, cfl: 1 });
  const T = { ff: 11, fb: -9, drop: 6, lean: 4, tip: 4, gf: 0, face: 1 };
  A('wdT1', Object.assign({}, T, { yw: 0.85, rHx: 2, rHy: -44, wa: 170, lHx: 6, lHy: -44, cfl: 1 })); A('wdT2', Object.assign({}, T, { rHx: -16, rHy: -44, wa: 172, lHx: 18, lHy: -46, cfl: 1 })); A('wdT3', Object.assign({}, T, { ff: 18, fb: -14, drop: 8, lean: -6, rHx: -19, rHy: -44, wa: 174, lHx: 17, lHy: -44, tw: -0.8, cfl: 0.8 }));
  A('wdWhirl', { ff: 30, fb: -18, drop: 13, lean: 15, tip: 2, rHx: 23, rHy: -43, wa: -4, gf: 0, lHx: -9, lHy: -42, tw: 1, face: 1, cfl: 1 });
  A('wdWhirlF', { ff: 27, fb: -17, drop: 9, lean: 8, tip: 0, rHx: 15, rHy: -52, wa: -34, gf: 0, lHx: -11, lHy: -48, lfg: 1, tw: 0.9, face: 5, cfl: 0.8 });
  A('wdTotter', { ff: 6, ffy: 7, fb: -8, drop: 1, lean: 9, tip: -4, rHx: 18, rHy: -60, wa: -70, gf: 0, lHx: -6, lHy: -60, lfg: 1, face: 5 });
  A('wdTotter2', { ff: 12, fb: -10, drop: 3, lean: -2, tip: 2, rHx: 12, rHy: -46, wa: -50, gf: 0, lHx: 4, lHy: -46, lfg: 0.6, face: 2 });
  // ---- Borrowed Flight
  A('wdNock', { ff: 17, fb: -14, drop: 4, lean: -2, tip: -2, rHx: -5, rHy: -54, wa: -26, gp: 3, gf: 0, lHx: 24, lHy: -60, lfg: 0.8, face: 0, tw: -0.3 });
  A('wdAim', { ff: 19, fb: -16, drop: 7, lean: -11, tip: -16, rHx: -20, rHy: -50, wa: -56, gp: 3, gf: 0, lHx: 13, lHy: -70, lfg: 0.8, face: 4, tw: -0.8, sho: 3 });
  A('wdAim2', { ff: 19, fb: -17, drop: 9, lean: -14, tip: -18, rHx: -24, rHy: -47, wa: -60, gp: 3, gf: 0, lHx: 11, lHy: -71, lfg: 0.8, face: 1, tw: -0.9, sho: 4 });
  A('wdLoose', { w: 0, ff: 25, fb: -15, drop: 2, lean: 9, tip: -14, rHx: 12, rHy: -72, wa: -62, gf: 0, lHx: -6, lHy: -42, rgr: 1, fgr: 1, face: 1, tw: 0.9, sho: 5 });
  A('wdLooseF', { w: 0, ff: 24, fb: -13, drop: 3, lean: 6, tip: -18, rHx: 16, rHy: -70, gf: 0, lHx: -6, lHy: -38, rgr: 1, fgr: 1, face: 5, tw: 0.8, sho: 4 });
  A('wdShade', { w: 0, ff: 9, fb: -8, drop: 0, lean: -3, tip: -20, rHx: 9, rHy: -66, gf: 0, lHx: 14, lHy: -27, fgr: 1, face: 5, tw: 0.3 });
  A('wdShade2', { w: 0, ff: 9, fb: -8, drop: 0, lean: 1, tip: 4, rHx: 9, rHy: -64, gf: 0, lHx: 14, lHy: -27, fgr: 1, face: 5, tw: 0.3 });
  A('wdStroll', { w: 0, ff: 12, fb: -10, drop: 1, lean: 0, tip: 2, rHx: -11, rHy: -26, gf: 0, lHx: 9, lHy: -25, face: 0 });
  A('wdPick', { w: 0, ff: 20, fb: -10, drop: 8, lean: 9, tip: 16, rHx: 21, rHy: -32, gf: 0, lHx: -4, lHy: -28, face: 4 });
  A('wdPull', { ff: 15, fb: -11, drop: 1, lean: 0, tip: 4, rHx: 18, rHy: -46, wa: -56, gf: 0, lHx: -4, lHy: -28, face: 2 });
}

// ---------------------------------------------------------------- effects: the road's own dust, and nothing else
const WD_D = ['#4a382c', '#6e5644', '#947860', '#b89c80'];
// a soft round clot of dust, crumbling as k goes to 1
function wdPuff(q, x, y, r, k, seed, wide = 1.5) { for (let m = -Math.ceil(r); m <= r; m++) { const w = Math.sqrt(Math.max(0, r * r - m * m)) * wide; for (let o = -Math.round(w); o <= w; o++) { if (hash2(Math.round(x + o), Math.round(y + m), seed) < k * 1.1 - 0.1) continue; const g = m / Math.max(1, r); chPut(q, x + o, y + m, WD_D[g < -0.45 ? 3 : g < 0.1 ? 2 : g < 0.6 ? 1 : 0]); } } }
// the dust of the road parted by the air a cut pushes: a clean bare line away from his foot, two low lips rolling off either
// side of it. e.x, e.y where it starts; e.len how far; e.h how high the lips stand
FX_KINDS.cqPart = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.34, 0, 1)) * e.len, n = Math.round(e.len / 4.5);
  for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j + (side > 0 ? 9 : 0), e.seed), s = (i + z(1)) / n * e.len; if (s > go) continue; const age = dt - 0.34 * Math.pow(s / e.len, 1.6), k = clamp(age / (e.life - 0.3), 0, 1), thin = Math.sin(Math.PI * clamp(0.12 + 0.88 * s / e.len, 0, 1));
    const off = (3 + (9 + 7 * z(2)) * easeOut(k)) * (0.5 + 0.5 * thin), x = e.x + e.dir * (s + 14 * k * z(5)), y = e.y + side * off * 0.5 - (e.h || 7) * thin * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (0.5 + 0.7 * z(3)), r = (2 + 3.6 * z(4)) * (0.35 + 0.65 * thin) * (1 - k * 0.8) * (0.3 + 0.7 * clamp(age / 0.16, 0, 1)); wdPuff(q, x, y, r, k, e.seed);
  }
};
// the knock of wood: dust beaten out of whoever it hits, thrown the way the cut went. e.an which way (degrees, 0 away from him)
FX_KINDS.cqKnocked = (q, e, u) => { const n = e.n || 16, a0 = e.an * D2R; for (let i = 0; i < n; i++) { const z = j => hash2(i, j, e.seed), a = a0 + (z(1) - 0.5) * 1.5, l = e.r * (0.35 + 0.75 * z(2)) * easeOut(u); wdPuff(q, e.x + e.dir * Math.cos(a) * l, e.y + Math.sin(a) * l * 0.8 + 10 * u * u, (1.5 + 3.2 * z(3)) * (1 - u), u * 0.85, 3, 1); } };
// the air it brings down with it, falling from very high
FX_KINDS.cqFall = (q, e, u, dt) => {
  for (let i = 0; i < 13; i++) { const z = j => hash2(i, j, e.seed), o = (i - 6) * 2.6 + z(1) * 2, l = (70 + 130 * z(2)) * (1 - Math.abs(i - 6) / 9), k = clamp((dt - z(3) * 0.06) / e.life, 0, 1), y1 = e.y - 4 - 130 * easeOut(k) * (0.6 + 0.4 * z(4)), y0 = y1 - l * (1 - k); for (let y = Math.max(0, y0); y < y1; y++) { if (hash2(Math.round(o), Math.round(y * 0.4), e.seed) < k * 0.9) continue; chPut(q, e.x + o, y, WD_D[(y - y0) / (y1 - y0) > 0.7 ? 3 : 2]); } }
};
// the wooden blade burning: one body of fire on it, and on everything it has swept in the last fifth of a second
FX_KINDS.cqWoodFire = (q, e, u, dt, t) => {
  const T = e.t0 + dt, N = 16, S = [], grow = smooth(clamp(dt / 0.35, 0, 1)), die = 1 - smooth(clamp((T - e.t1) / 0.22, 0, 1)), r = 3.6 * grow; if (die <= 0) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let j = 0; j < N; j++) { const s = T - 0.13 * j / (N - 1); if (s < e.t0) break; const [P, Q] = e.at(s); S.push([P.x, P.y, Q.x - P.x, Q.y - P.y, 0.8 * Math.pow(1 - j / N, 1.6) * grow * die]); x0 = Math.min(x0, P.x, Q.x); x1 = Math.max(x1, P.x, Q.x); y0 = Math.min(y0, P.y, Q.y); y1 = Math.max(y1, P.y, Q.y); }
  if (!S.length) return; const len = 13 * grow * die + 3, bx = Math.round(x0 - 10), by = Math.round(y0 - len * 1.7 - 8), W = Math.round(x1 - x0 + 20), H = Math.round(y1 - y0 + 16 + len * 1.7), sd = (x, y, a, b) => (x - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (y - b[1]), tri = (x, y, a, b, c) => { const p = sd(x, y, a, b), s = sd(x, y, b, c), w = sd(x, y, c, a); return !((p < 0 || s < 0 || w < 0) && (p > 0 || s > 0 || w > 0)); };
  skBlaze(q, bx, by, W, H, (x, y) => {
    let h = 0; { const [ax, ay, dx, dy, I] = S[0], k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = x - ax - dx * k, ey = y - ay - dy * k, d2 = (ex * ex + ey * ey) / (r * r || 1); if (d2 < 1) h = I * (1 - d2 * 0.55) * 1.3; }
    for (let i = 0; i < S.length - 1 && h < 1; i++) { const A = S[i], B = S[i + 1]; if (A[4] <= h) break; const p = [A[0], A[1]], s = [A[0] + A[2], A[1] + A[3]], w = [B[0] + B[2], B[1] + B[3]], o = [B[0], B[1]]; if (tri(x, y, p, s, w) || tri(x, y, p, w, o)) h = Math.max(h, (A[4] + B[4]) * 0.5); } return h;
  }, { len, seed: 5, t, wind: e.dir * -0.25 });
};
// and where it comes down: a long low wall of fire thrown out along the road from the point of it, tall where he struck
FX_KINDS.cqWoodBurst = (q, e, u, dt, t) => {
  const go = easeOut(clamp(dt / 0.26, 0, 1)), die = smooth(clamp((dt - 0.22) / (e.life - 0.22), 0, 1)), L = e.len * go, H = Math.round(e.h * 1.8 + 24), W = Math.round(e.len + 60), x0 = Math.round(e.dir > 0 ? e.x - 24 : e.x - e.len - 36), y0 = Math.round(e.y - H + 8);
  if (die < 0.98) skBlaze(q, x0, y0, W, H, (x, y) => {
    const s = e.dir * (x - e.x), back = L * die * 0.8; if (s < -12 + back || s > L + 4) return 0; const f = s / e.len, foot = e.y + 3 - 4 * hash2(x >> 2, 1, e.seed), top = (f < 0.25 ? 1 : 1 - 0.62 * (f - 0.25)) * e.h * 0.34 * (1 - die) * (0.7 + 0.5 * Math.sin(s * 0.16 + e.seed) * Math.sin(s * 0.07 + 2)) + 2, up = foot - y; if (up < 0 || up > top) return 0;
    return (1.35 - 0.5 * up / top) * (1 - 0.6 * die) * clamp((L + 6 - s) / 10, 0.2, 1) * Math.pow(clamp((s + 13 - back - up * 0.55) / 24, 0, 1), 1.3);
  }, { len: e.h * (1 - 0.7 * die) + 4, seed: e.seed, t, wind: e.dir * 0.5 });
};
// the smoke when he blows it out
FX_KINDS.cqSmoke = (q, e, u, dt) => { const G = ['#3c3a40', '#5c5a62', '#84828a', '#a8a6ae']; for (let i = 0; i < 15; i++) { const z = j => hash2(i, j, e.seed), s = dt - i * 0.035; if (s < 0) continue; const k = clamp(s / (e.life - 0.5), 0, 1), x = e.x + e.dir * (26 * easeOut(Math.min(1, s / 0.5)) * (0.4 + z(1)) + 5 * Math.sin(s * 4 + i)), y = e.y - 34 * k * (0.5 + z(2)), r = (1.6 + 4.2 * Math.sin(Math.PI * Math.min(1, k + 0.1)) * z(3)) * (1 - k * 0.5); for (let m = -Math.ceil(r); m <= r; m++) { const w = Math.sqrt(Math.max(0, r * r - m * m)); for (let o = -Math.round(w); o <= w; o++) if (hash2(Math.round(x + o), Math.round(y + m), 7) > k * 1.05) chPut(q, x + o, y + m, G[m < -r * 0.4 ? 3 : m < r * 0.2 ? 2 : 1]); } } };
// two furrows his heels plough, dug as he goes. e.path: T -> { x, y } of his feet, from t0 to T1
FX_KINDS.cqHeels = (q, e, u, dt) => {
  const end = Math.min(e.t0 + dt, e.T1), fade = clamp((1 - u) * 4, 0, 1); for (const f of [{ o: 20, y: 1 }, { o: -5, y: -3 }]) { const A = e.path(e.t0), B = e.path(end), xa = A.x + e.dir * f.o, xb = B.x + e.dir * f.o, n = Math.abs(Math.round(xb - xa)); for (let i = 0; i <= n; i++) { const x = xa + Math.sign(xb - xa) * i, y = lerp(A.y, B.y, n ? i / n : 0) + f.y + Math.round(1.4 * Math.sin(x * 0.21 + f.o)), w = 1 + Math.round(1.4 * hash2(x | 0, 5, 3)) * (i > 3 ? 1 : 0); if (hash2(x | 0, 8, 2) > fade) continue; for (let m = -w; m <= w; m++) chPut(q, x, y + m, m === -w ? '#8e7258' : m === w ? '#6a5240' : '#2c201a'); if (hash2(x | 0, 2, 9) < 0.22) chPut(q, x, y - w - 1 - Math.round(2 * hash2(x | 0, 3, 9)), '#a0846a'); } }
};
FX_FLOOR.add('cqHeels');

// ---------------------------------------------------------------- how each is done
const wdEnd = (E, s, H, t0, t1) => [[E + t0, s], [E + t1, H]];
// a cut that lands. n 0 down, 1 up, 2 across; big: the last of them
function wdHit(X, b, i, n, big) {
  const c = X.hit(b, [30, 34, 34][n]), L = b.L, S = X.at(L); if (X.due('st' + i, L - 0.03)) { X.play('cqStompW', L - 0.03, { big }); X.dust(S.x + X.dir * 28, S.y, L - 0.03, big ? 5 : 3); if (big) X.shake(L, 2.4, 0.14, true); }
  X.say('w' + i, L - 0.13, 'cqSwishW', { n }); X.edge('e' + i, L - 0.13, L + 0.03, { k0: 38, k1: 54, tones: ['#f0dcb8', '#c8a878', '#8e7046'] });
  if (c && X.due('h' + i, L)) { X.play('cqKnock', L, { n, big }); X.kind('cqKnocked', { x: c.x, y: c.y, an: [50, -60, 0][n], r: big ? 40 : 27, n: big ? 24 : 14, t0: L, life: big ? 0.5 : 0.36, seed: X.sd(i + 2) }); X.kind('cqPart', { x: S.x + X.dir * 30, y: c.fy + 2, len: big ? 150 : 84, h: big ? 11 : 7, t0: L, life: big ? 1.1 : 0.8, seed: X.sd(i + 5) }); }
}
const wdFoot = (X, b, i, w = 0.3) => X.say('f' + i, b.L - w, 'cqScuff');
for (const id of ['cqFirst', 'cqSecond']) cqMove(id, {
  path(a, H, B, E) { const u = cqTg(a, B[0]), s = cqBy(a, u, 46), P = [[a.t0 + 0.2, H], [a.t0 + 0.84, s]]; B.forEach((b, i) => { const n = cqBy(a, u, [44, 41, 38][i] || 38), p = P[P.length - 1]; P.push([Math.max(b.L - 0.12, p[0] + 0.01), p[1]], [b.L + 0.02, n]); }); const e = P[P.length - 1][1]; return P.concat(wdEnd(E, e, H, 0.5, 1.5)); },
  fx(X) { const { a, B } = X; if (id === 'cqSecond' && B[a.cqWait]) wdFoot(X, B[a.cqWait], 9, 0.32); B.forEach((b, i) => wdHit(X, b, i, b.def.cq === 'down' ? 0 : b.def.cq === 'rise' ? 1 : 2, i === 2)); },
  cam(a, t, go) { if (id !== 'cqSecond') return; const b = a.blows[a.cqWait], u = cqTg(a, a.blows[0]); if (b && a.cqWait != null) go(cqWin(t, b.L - 0.86, b.L + 0.1, 0.6, 0.3), u.x - View.dirOf(a.actor) * 22, u.y - 48, 1.16); },
});
// ---- Last Lesson: one long walk round them, the same pace all the way, a cut for each as he goes by
function lastK(a) {
  const B = cqReal(a), sig = B.map(b => (b.tgt ? b.tgt.id : 0)).join() + B.length; if (a.lsK && a.lsK.sig === sig) return a.lsK; const H = { x: a.actor.x, y: a.actor.y }, d = View.dirOf(a.actor), K = [[a.t0 + 1.9, H.x, H.y]], f = cqBy(a, cqTg(a, B[0]), 70); if (B[0].L - 0.6 > a.t0 + 2) K.push([B[0].L - 0.5, f.x, f.y]);
  B.forEach(b => { const p = cqBy(a, cqTg(a, b), 42); K.push([b.L, p.x, p.y]); }); const z = K[K.length - 1]; K.push([B[B.length - 1].L + 0.22, z[1] + d * 3, z[2]]); return (a.lsK = { sig, K });
}
cqMove('cqLast', {
  path(a, H, B, E) { const P = cqWay(lastK(a).K), e = P[P.length - 1][1]; return [[a.t0, H], [a.t0 + 1.88, H]].concat(P, wdEnd(E, e, H, 2.3, 3.2)); },
  fx(X) {
    const { a, B, T0 } = X; X.say('cl', T0 + 0.5, 'cqCloth'); X.say('cl2', T0 + 1.4, 'cqCloth'); X.say('wd', T0 + 1.75, 'cqWood');
    B.forEach((b, i) => {
      const n = b.def.cq === 'rise' ? 1 : b.def.cq === 'level' ? 2 : 0, last = i === B.length - 1 && B.length > 1; wdHit(X, b, i, n, true); wdFoot(X, b, i, 0.3); if (!last || !X.due('end', b.L)) return; const c = X.hit(b, 30), S = X.at(b.L); if (!c) return; X.play('cqLastS', b.L);
      for (const o of [-26, 26]) X.kind('cqPart', { x: S.x + X.dir * 10, y: c.fy + 2 + o * 0.5, len: 330, h: 15, t0: b.L + 0.03, life: 1.7, seed: X.sd(o + 40) }); X.kind('cqPart', { x: S.x + X.dir * 26, y: c.fy + 2, len: 360, h: 24, t0: b.L, life: 2.0, seed: X.sd(77) }); X.shake(b.L, 5, 0.3, true); X.ring(S.x + X.dir * 26, c.fy, 60, b.L);
    });
  },
  cam(a, t, go) { const H = a.actor, d = View.dirOf(H), B = cqReal(a), E = B[B.length - 1].L; go(cqWin(t, a.t0 + 0.3, a.t0 + 1.7, 0.6, 0.8), H.x + d * 20, H.y - 48, 1.24); go(cqWin(t, E - 0.5, E + 1.1, 0.45, 0.7), cqTg(a, B[B.length - 1]).x - d * 26, H.y - 46, 1.14); },
  dark(a, t) { const B = cqReal(a), E = B[B.length - 1].L; return 0.34 * cqWin(t, a.t0 + 0.3, E + 0.2, 0.9, 0.9); },
  slow(a, t) { const B = cqReal(a), E = B[B.length - 1].L; return 1 - 0.55 * cqWin(t, E + 0.01, E + 0.16, 0.05, 0.16); },
});
// ---- Borrowed Fire
const WD_FIRE = ['#fff2c0', '#ffb040', '#f06a1c'];
cqMove('cqFire', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), s = cqBy(a, u, 44), far = { x: H.x - View.dirOf(a.actor) * 8, y: lerp(H.y, s.y, 0.2) }; return [[a.t0 + 0.2, H], [a.t0 + 0.5, far], [B[0].L - 0.34, cqBy(a, u, 58)], [B[0].L - 0.13, cqBy(a, u, 54)], [B[0].L, s], [E + 1.7, s], [E + 2.7, H]]; },
  air(a, T) { const L = a.blows[0].L, t0 = L - 0.38; if (T < t0 || T > L) return null; const k = (T - t0) / 0.38; return { up: 4 * 24 * k * (1 - k), roll: 0 }; },
  fx(X) {
    const { a, B, T0, dir } = X, E = X.E.L, b = B[0], L = b.L, c = X.hit(b, 26), lit = L - 0.92; X.say('dr', T0 + 0.5, 'cqGrindW'); X.say('sc', T0 + 0.9, 'cqGrindW', { n: 1 });
    for (let i = 0; i < 14; i++) { const T = T0 + 0.5 + i * (L - 1.0 - T0) / 14; if (X.due('sp' + i, T)) { const p = cqWhere(a, T).at(53); p.y = X.at(T).y; X.sparks(p, T, 2 + i, -0.7, { tones: WD_FIRE, speed: 60 + 12 * i }); if (i % 3 === 0) X.dust(p.x, p.y, T, 2, -dir); } }
    if (X.due('ct', lit)) { X.play('cqCatchF', lit); X.kind('cqWoodFire', { at: T => { const W = cqWhere(a, T); return [W.at(34), W.at(53)]; }, t0: lit, t1: E + 1.36, life: E + 1.36 - lit + 0.25 }); const p = X.at(lit); X.light(p.x - dir * 26, p.y - 8, 90, lit, 0.5, 0.45, [255, 170, 80]); }
    for (let i = 0; i < 16; i++) { const T = lit + 0.2 + i * 0.16; if (T < E + 1.3 && X.due('gw' + i, T)) { const p = cqWhere(a, T).at(48); X.light(p.x, p.y, 70, T, 0.26, 0.26, [255, 160, 70]); } }
    X.say('hp', L - 0.42, 'cqHeavy', { n: 1 });
    if (c && X.due('h', L)) { const S = X.at(L), x = S.x + dir * 34; X.play('cqBurnH', L); X.play('cqKnock', L, { big: true }); X.kind('cqWoodBurst', { x, y: c.fy + 2, len: 150, h: 62, t0: L, life: 0.95, seed: X.sd(8) }); X.kind('cqPart', { x, y: c.fy + 3, len: 190, h: 10, t0: L + 0.05, life: 1.3, seed: X.sd(6) }); X.sparks(c, L, 26, -0.6, { tones: WD_FIRE, speed: 240 }); X.rocks(x, c.fy, 6, 110, L); X.shake(L, 6, 0.32, true); X.light(c.x, c.y, 150, L, 0.5, 0.6, [255, 170, 80]); }
    const pf = E + 1.36; if (X.due('pf', pf)) { X.play('cqPuffS', pf); const p = cqWhere(a, pf).at(46); X.kind('cqSmoke', { x: p.x, y: p.y, t0: pf, life: 1.5 }); }
  },
  cam(a, t, go) { const L = a.blows[0].L, u = cqTg(a, a.blows[0]); go(cqWin(t, L - 0.8, L + 0.4, 0.5, 0.5), u.x - View.dirOf(a.actor) * 30, u.y - 54, 1.22); },
  dark(a, t) { const L = a.blows[0].L; return 0.4 * cqWin(t, L - 0.9, L + 1.2, 0.3, 0.5); },
});
// ---- Borrowed Step
const glT = a => { const [A, M] = a.blows, t0 = a.t0; return { push: t0 + 0.72, trip: t0 + 1.3, stop: A.L - 0.2, A: A.L, M: M ? M.L : A.L + 0.7 }; };
cqMove('cqGlide', {
  path(a, H, B, E) { const T = glT(a), u = cqTg(a, B[0]), p = n => cqBy(a, u, n), m = (k, y) => ({ x: lerp(H.x, p(0).x, k), y: lerp(H.y, u.y, y) }), two = B.length > 1; return [[T.push - 0.12, H], [T.push + 0.04, m(0.08, 0.1)], [T.push + 0.3, m(0.34, 0.4)], [T.trip, m(0.5, 0.75)], [T.trip + 0.16, m(0.6, 0.92)], [T.stop - 0.06, m(0.7, 1)], [B[0].L, p(30)], [T.M - 0.2, p(two ? 34 : 30)], [T.M, p(two ? 38 : 30)], [E + 0.9, p(two ? 44 : 34)], [E + 1.9, H]]; },
  body(a, T) { const G = glT(a); return { still: T > G.push - 0.1 && T < G.M + 0.2 }; },
  flip(a, T) { const M = glT(a).M; return a.blows.length > 1 && T > M - 0.4 && T < M - 0.28; },
  fx(X) {
    const { a, B, dir, T0 } = X, G = glT(a), b = B[0], c = X.hit(b, 34); X.say('po', T0 + 0.24, 'cqWood'); X.say('gl', G.push, 'cqGlideS'); if (X.due('pu', G.push)) { const p = X.at(G.push); X.dust(p.x, p.y, G.push, 5, -dir); }
    X.say('tr', G.trip, 'cqPloughS'); if (X.due('trd', G.trip)) { const p = X.at(G.trip); X.kind('cqHeels', { path: X.at, t0: G.trip, T1: b.L - 0.02, life: 4 }); X.shake(G.trip, 2.6, 0.5); X.rocks(p.x + dir * 22, p.y, 5, 90, G.trip, dir); }
    for (let i = 0; i < 6; i++) { const T = G.trip + 0.05 + i * 0.09; if (T < b.L - 0.04 && X.due('cl' + i, T)) { const p = X.at(T); X.dust(p.x + dir * 24, p.y, T, 4, dir); X.rocks(p.x + dir * 24, p.y, 3, 70 + 8 * i, T, dir); } }
    if (c && X.due('h', b.L)) { X.play('cqBargeS', b.L); X.kind('cqKnocked', { x: c.x, y: c.y, an: -14, r: 46, n: 26, t0: b.L, life: 0.5 }); X.kind('cqPart', { x: c.x - dir * 10, y: c.fy + 2, len: 130, h: 10, t0: b.L, life: 1.0 }); X.star(c, b.L, 12); X.shake(b.L, 5, 0.26); X.ring(c.x - dir * 12, c.fy, 46, b.L); }
    const m = B[1]; if (m) { X.say('sp', m.L - 0.4, 'cqCloth'); wdHit(X, m, 1, 2, true); X.say('tt', m.L + 0.34, 'cqScuff'); X.say('tt2', m.L + 0.62, 'cqStompW'); }
  },
  cam(a, t, go) { const G = glT(a), u = cqTg(a, a.blows[0]); go(cqWin(t, G.trip - 0.1, G.A + 0.3, 0.4, 0.5), u.x - View.dirOf(a.actor) * 40, u.y - 48, 1.16); },
});
// ---- Borrowed Flight: up and out of the picture, and down on its point
const CQ_FLY4 = { go: 1.2, up: 0.5, dn: 0.3 };
function flAt(a, T) {
  const b = a.blows[0], u = cqTg(a, b), d = View.dirOf(a.actor), t0 = a.t0 + CQ_FLY4.go, H = { x: a.actor.x, y: a.actor.y }, rest = { x: u.x - d * 15, y: u.y + 3 }; if (T < t0) return null;
  if (T < t0 + CQ_FLY4.up) { const k = (T - t0) / CQ_FLY4.up, e = k * (1.5 - 0.5 * k); return { x: H.x + d * (14 + 70 * e), y: H.y - 84 - 330 * e, an: -78, air: true }; }
  if (T < b.L - CQ_FLY4.dn) return { hid: true }; if (T < b.L) { const k = (T - b.L + CQ_FLY4.dn) / CQ_FLY4.dn; return { x: lerp(u.x - d * 8, u.x, k), y: lerp(u.y - 420, u.y - 46, k * (0.55 + 0.45 * k)), an: 88, air: true, fall: true }; }
  const s = T - b.L; if (s < 0.3) { const k = s / 0.3; return { x: lerp(u.x, rest.x, k), y: lerp(u.y - 46, rest.y - 12, k) - 4 * 20 * k * (1 - k), an: 88 - 360 * k + 8 * k, air: true }; }
  return { x: rest.x, y: rest.y - 12, an: 96 + 9 * Math.exp(-(s - 0.3) * 6) * Math.sin((s - 0.3) * 44), rest };
}
cqMove('cqFlight', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), d = View.dirOf(a.actor), s = { x: u.x - d * 37, y: u.y + 3 }; return [[E + 0.5, H], [E + 1.46, s], [E + 1.94, s], [E + 2.95, H]]; },
  body(a, T) { const t0 = a.t0 + CQ_FLY4.go; return { out: T >= t0 && T < cqReal(a)[0].L + 1.8 }; },
  world(q, D, near) {
    const { a, T, dir, S } = D, L = a.blows[0].L, p = flAt(a, T); if (!p || T >= L + 1.8) return; const u = cqTg(a, a.blows[0]);
    if (!near && T > L - 1.0 && T < L) { const k = smooth(clamp(T - L + 1.0, 0, 1)), w = 3 + 11 * k; q.fillStyle = 'rgba(0,0,0,' + (0.1 + 0.32 * k) + ')'; q.fillRect(Math.round(u.x - w), Math.round(u.y), Math.round(2 * w), 2); q.fillRect(Math.round(u.x - w * 0.7), Math.round(u.y - 1), Math.round(1.4 * w), 4); }
    if (p.hid || (p.air ? !near : near)) return; if (p.rest) { q.fillStyle = 'rgba(0,0,0,0.3)'; q.fillRect(Math.round(p.x - 5), Math.round(p.rest.y), 10, 2); } cqLoose1(q, S, 4, p.x, p.y, p.an, dir);
  },
  fx(X) {
    const { a, B, dir, T0 } = X, b = B[0], L = b.L, g = T0 + CQ_FLY4.go, c = X.hit(b, 34); X.say('nk', T0 + 0.28, 'cqWood'); X.say('dr', T0 + 0.5, 'cqDrawW'); X.say('go', g - 0.02, 'cqThrowW'); if (X.due('gd', g)) { const p = X.at(g); X.dust(p.x, p.y, g, 4); X.kind('cqKnocked', { x: p.x + dir * 16, y: p.y - 78, an: -75, r: 34, n: 14, t0: g, life: 0.5 }); }
    X.say('wh', L - 0.95, 'cqWhistleW'); if (X.due('fl', L - CQ_FLY4.dn)) X.kind('pgTrail', { at: T => { const p = flAt(a, Math.min(T, L - 0.001)) || {}; return [{ x: p.x - 3, y: p.y - 18 }, { x: p.x + 3, y: p.y - 18 }, null]; }, t0: L - CQ_FLY4.dn, T1: L, tail: 0.16, life: 0.5, tones: ['#f0dcb8', '#c8a878', '#8e7046'] });
    if (c && X.due('h', L)) { X.play('cqThunkS', L); X.kind('cqFall', { x: c.x, y: c.fy, t0: L, life: 0.6 }); X.kind('cqKnocked', { x: c.x, y: c.y, an: 90, r: 40, n: 22, t0: L, life: 0.5 }); X.ring(c.x, c.fy, 62, L); for (const s of [-1, 1]) X.kind('cqPart', { x: c.x, y: c.fy + 2, dir: s, len: 100, h: 12, t0: L, life: 1.2, seed: X.sd(s + 5) }); X.star(c, L, 13); X.rocks(c.x, c.fy, 7, 100, L); X.shake(L, 6, 0.3, true); }
    if (X.due('st', L + 0.3)) { const p = flAt(a, L + 0.31); X.play('cqPlantW', L + 0.3); if (p) X.dust(p.x, p.y + 12, L + 0.3, 3); } X.say('pk', L + 1.8, 'cqWood');
  },
  cam(a, t, go) { const g = a.t0 + CQ_FLY4.go, L = a.blows[0].L, u = cqTg(a, a.blows[0]), H = a.actor; go(cqWin(t, a.t0 + 0.3, g + 0.1, 0.6, 0.4), H.x + View.dirOf(H) * 24, H.y - 60, 1.2); go(cqWin(t, L - 0.25, L + 0.4, 0.2, 0.5), u.x - View.dirOf(H) * 16, u.y - 46, 1.18); },
});

// ---------------------------------------------------------------- his open hand
// after his second move with a weapon: the hand that isn't holding it is out, palm up, and it stays there
const CQ_OPEN = { 1: { rHx: 13, rHy: -45, fgr: 1 }, 2: { rHx: 12, rHy: -44, fgr: 1 }, 3: { lHx: 24, lHy: -53, shy: 49, lfg: 1 }, 5: { lk: 1, o2: 0, wa2: 60, lHx: 26, lHy: -46, lfg: 1 }, 6: { lHx: 27, lHy: -45, lfg: 1 }, 7: { rHx: 11, rHy: -45, fgr: 1 }, 8: { gf: 0, lHx: 27, lHy: -47, lfg: 1 }, 9: { lHx: 26, lHy: -47, lfg: 1 } };
const cqPalm = v => { const w = v.cqOw || v.u.wpn || 1; if (!v.p) return { x: v.x, y: v.y - 46 }; const G = cqRig(v.p); return cqAt(v, CQ_OPEN[w] && CQ_OPEN[w].fgr ? G.hand : G.handL); };
{
  const s0 = ART.collector.state; ART.collector.state = function (v, p, t, a) {
    s0.apply(this, arguments); const u = v.u, O = CQ_OPEN[u.wpn || 1], dt = clamp(t - (v.cqOT == null ? t : v.cqOT), 0, 0.1); v.cqOT = t;
    const on = !!(u.mem && u.mem.cqOpenHand && !a && !u.down && !u.broken && !v.cqChg && O), shut = v.cqShut != null && t >= v.cqShut && t < v.cqShut + 0.7; if (on) v.cqOw = u.wpn || 1;
    v.cqO = clamp((v.cqO || 0) + (on || (shut && v.cqO > 0) ? dt / 0.28 : -dt / 0.2), 0, 1); const Q = v.cqO > 0 && !a && !v.cqChg && CQ_OPEN[v.cqOw || 1]; if (!Q) return; const k = smooth(v.cqO); CQ_FREE[u.id] = t;
    for (const c in Q) { const f = c === 'fgr' || c === 'lfg', sw = f || c === 'lk' || c === 'o2'; p[c] = sw ? (k > 0.5 ? (shut && f ? 0 : Q[c]) : p[c]) : lerp(p[c], Q[c], k); }
    if (on) { const n = 1.3 * Math.sin(Math.floor(t * 12) / 12 * 2.4) * k; if (Q.rHy != null) p.rHy += n; if (Q.lHy != null) p.lHy += n; if (Q.shy) p.shy -= n; p.face = 5; p.tip = lerp(p.tip, -2, k); } else if (shut) { p.face = 2; p.tip = lerp(p.tip, 8, k); }
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (e.type !== 'cqHand' && e.type !== 'cqCaught' && e.type !== 'cqMoveBack') return r; const t = this.F.t, c = this.of(e.type === 'cqHand' ? e.unit : e.by); if (!c) return r;
    if (e.type === 'cqHand') { if (e.open) { Sfx.play('cqPalmS', 0.15); Fx.kind('cqPalm', { v: c, t0: t + 0.2, life: 900 }); } return r; }
    const h = this.of(e.unit), took = e.type === 'cqCaught', n = MOVES[e.move] ? MOVES[e.move].name.toUpperCase() : ''; if (!h || h === c) return r; const T = t + (took ? 0.05 : 0.2);
    Fx.kind('cqSnatch', { a: took ? () => ({ x: h.x, y: h.y - 30 }) : () => cqPalm(c), b: took ? () => cqPalm(c) : () => ({ x: h.x, y: h.y - 30 }), t0: T, life: 0.8, who: e.unit.kind }); Sfx.play(took ? 'cqGrabbed' : 'cqHandBack', T - t + (took ? 0.36 : 0)); if (took) c.cqShut = T + 0.42;
    this.num(e.unit, null, 0, n + (took ? ' TAKEN' : ' BACK'), took ? 'slow' : 'heal', t + (took ? 0.2 : 0.7)); return r;
  };
}
// a soft ring breathing in his palm while it is open: that is what is waiting for a mistake
FX_KINDS.cqPalm = (q, e, u, dt) => {
  const v = e.v; if (e.end == null && !(v.u.mem.cqOpenHand && !v.u.down && !v.u.broken)) e.end = dt; const off = e.end == null ? 0 : clamp((dt - e.end) / 0.2, 0, 1); if (off >= 1 || v.cqO < 0.4) { if (off >= 1) e.life = dt; return; }
  const c = cqPalm(v), k = smooth(clamp(dt / 0.4, 0, 1)) * (1 - off), s = (dt * 0.55) % 1; for (const [r, w] of [[9 * (1 - s) + 2, Math.sin(Math.PI * s)], [5 + 0.8 * Math.sin(dt * 3), 0.7]]) for (let a = 0; a < 40; a++) { if (hash2(a, 3, 5) > w * k) continue; chPut(q, c.x + Math.cos(a / 40 * TAU) * r, c.y - 4 + Math.sin(a / 40 * TAU) * r * 0.55, a % 5 ? '#ffe9c0' : '#ffffff'); }
};
// the move itself, going from one hand to the other: a slash of light in its owner's colour, curling as it goes
const CQ_WHO = { hero: ['#fff2c0', '#ffb040', '#e0562a'], duelist: ['#ffffff', '#d8c0ff', '#9a58f0'], archer: ['#ffffff', '#b8f0c0', '#4ab868'] };
FX_KINDS.cqSnatch = (q, e, u, dt) => {
  const A = e.a(), B = e.b(), C = CQ_WHO[e.who] || CQ_WHO.hero, k = smooth(clamp(dt / 0.5, 0, 1)), at = s => ({ x: lerp(A.x, B.x, s), y: lerp(A.y, B.y, s) - 4 * 34 * s * (1 - s) }); if (dt < 0.56) for (let i = 43.6; i >= 0; i -= 0.4) { const s = k - i * 0.008; if (s < 0) continue; const p = at(s), w = 3.4 * Math.sin(Math.PI * (1 - i / 44) * 0.6), y = p.y + 3 * Math.sin(i * 0.25 + dt * 24); for (let m = -w; m <= w; m++) chPut(q, p.x, y + m, Math.abs(m) < w * 0.35 && i < 22 ? C[0] : i < 26 ? C[1] : C[2], 2); }
  const s = dt - 0.48; if (s > 0) { const l = 11 * (1 - s / 0.32); for (let a = 0; a < 8; a++) for (let j = 2; j < l * (a % 2 ? 0.6 : 1.2); j++) chPut(q, B.x + Math.cos(a * 0.785) * j, B.y + Math.sin(a * 0.785) * j, j < l * 0.5 ? C[0] : C[1]); }
};

// ---------------------------------------------------------------- the menus: a move he has is not theirs to use
if (typeof Menu !== 'undefined') {
  const can0 = Menu.can, why0 = Menu.whyNot, mine = c => c && c.move && !c.pairRow && App.F && App.F.turn && cqLocked(App.F.turn, c.id);
  Menu.can = function (c) { return mine(c) ? false : can0.apply(this, arguments); };
  Menu.whyNot = function (c) { return mine(c) ? 'The Collector took this skill. Guard his version perfectly, or knock a weapon out of his hands, to get it back' : why0.apply(this, arguments); };
}

// ---------------------------------------------------------------- its words
cqWord('cqHand', 'Open Hand', 'If a weapon skill misses a press, he takes that skill.', "The Collector holds his free hand open until his next turn. If a weapon skill you use on him misses a press, he takes that skill and its fighter can't use it. Attacks, spells, songs, items and ultimates are safe. He can hold two. He uses his own version of each with the wooden sword. Guard that perfectly, or knock a weapon out of his hands, and you get it back.",
  { pal: { a: '#f0d8b0', b: '#c08a5e', c: '#744a34' }, rows: ['.a.a.a.', '.a.a.a.', '.a.a.ab', 'aababab', 'abbbbbb', '.bbbbc.', '..ccc..'] });
cqWord('cqWoodS', 'Wooden Sword', 'No tricks. Watch his front foot: it comes up before every cut.', "The first sword the Collector ever had. There is no trick to it. His front foot comes up before every cut, even when he waits. If he has taken any of your skills, he uses them now.",
  { pal: { a: '#f0dcb8', b: '#c09c68', c: '#744a34' }, rows: ['.....ab', '....ab.', '...ab..', '..ab...', 'c.b....', '.cc....', 'c.c....'] });
CQ_RULE[4] = 'cqWoodS';
{ const s0 = cqStatuses; cqStatuses = function (F, u, add) { s0(F, u, add); if (!u.down && u.kind === 'collector' && u.mem.cqOpenHand) add('cqHand'); if (!u.down && u.side === 'hero' && u.cqLock && Object.keys(u.cqLock).length) add('cqHand'); }; }

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  cqKnock(S, t, o = {}) { const n = (o && o.n) || 0, big = o && o.big, f = [430, 520, 470][n % 3]; S.burst(t, { dur: 0.02, f: 2300, q: 1.2, gain: 0.5 }); S.burst(t + 0.002, { dur: 0.05, f: f * 1.9, q: 5, gain: 0.6 }); S.tone(t, 0.11, { type: 'triangle', f0: f, f1: f * 0.96, gain: big ? 0.34 : 0.26, attack: 0.001 }); S.thump(t, { f0: big ? 190 : 170, f1: big ? 48 : 76, dur: big ? 0.26 : 0.12, gain: big ? 0.7 : 0.34 }); },
  cqSwishW(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.15, f0: 500 + 90 * n, fp: 1700 + 200 * n, f1: 600, q: 0.7, gain: 0.2, peak: 0.6, pan: 0.1 }); },
  cqStompW(S, t, o = {}) { const big = o && o.big; S.thump(t, { f0: 130, f1: 44, dur: big ? 0.2 : 0.13, gain: big ? 0.5 : 0.34 }); S.burst(t, { dur: 0.07, f: 500, f1: 180, type: 'lowpass', gain: 0.18 }); },
  cqScuff(S, t) { S.scrape(t, { dur: 0.16, f0: 520, f1: 900, q: 1.4, gain: 0.16, flutter: 18, peak: 0.6 }); },
  cqLastS(S, t) { S.thump(t, { f0: 170, f1: 22, dur: 0.9, gain: 0.9 }); S.tone(t, 0.16, { type: 'triangle', f0: 392, f1: 380, gain: 0.34, attack: 0.001 }); S.swish(t + 0.03, { dur: 1.2, f0: 900, fp: 620, f1: 160, q: 0.5, gain: 0.3, peak: 0.1, pan: -0.5 }); },
  cqGrindW(S, t, o = {}) { const n = (o && o.n) || 0; S.scrape(t, { dur: n ? 0.8 : 0.5, f0: 500 + 260 * n, f1: 900 + 900 * n, q: 1.2, gain: 0.2 + 0.06 * n, flutter: 30, peak: 0.8 }); },
  cqCatchF(S, t) { S.swish(t, { dur: 0.5, f0: 260, fp: 1500, f1: 500, q: 0.5, gain: 0.36, peak: 0.3, pan: 0.1 }); S.thump(t, { f0: 110, f1: 50, dur: 0.24, gain: 0.3 }); S.scrape(t + 0.2, { dur: 0.9, f0: 900, f1: 500, q: 0.6, gain: 0.1, flutter: 26, peak: 0.2 }); },
  cqBurnH(S, t) { S.thump(t, { f0: 180, f1: 26, dur: 0.7, gain: 0.85 }); S.swish(t, { dur: 0.9, f0: 500, fp: 1300, f1: 200, q: 0.4, gain: 0.5, peak: 0.12, pan: -0.3 }); for (let i = 0; i < 7; i++) S.burst(t + 0.08 + i * 0.09 + 0.03 * Math.random(), { dur: 0.015, f: 1800 + 1500 * Math.random(), q: 2, gain: 0.14 }); },
  cqPuffS(S, t) { S.swish(t, { dur: 0.22, f0: 900, fp: 1500, f1: 500, q: 0.4, gain: 0.24, peak: 0.3, pan: 0.2 }); S.swish(t + 0.16, { dur: 0.7, f0: 3600, fp: 2400, f1: 1500, q: 0.8, gain: 0.07, peak: 0.1, pan: 0.2 }); },
  cqGlideS(S, t) { S.scrape(t, { dur: 0.56, f0: 1400, f1: 2100, q: 2.4, gain: 0.12, flutter: 5, peak: 0.4 }); },
  cqPloughS(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.2, gain: 0.5 }); S.scrape(t, { dur: 0.68, f0: 380, f1: 190, q: 0.8, gain: 0.44, flutter: 34, peak: 0.2 }); S.burst(t, { dur: 0.6, f: 320, f1: 130, type: 'lowpass', gain: 0.3 }); },
  cqBargeS(S, t) { S.thump(t, { f0: 160, f1: 34, dur: 0.4, gain: 0.95 }); S.burst(t, { dur: 0.1, f: 520, f1: 200, type: 'lowpass', gain: 0.6 }); cqClink(S, t + 0.02, 900, 0.08); cqClink(S, t + 0.07, 1200, 0.05); },
  cqDrawW(S, t) { S.scrape(t, { dur: 0.5, f0: 240, f1: 420, q: 4, gain: 0.1, flutter: 8, peak: 0.8 }); S.swish(t, { dur: 0.5, f0: 260, fp: 600, f1: 300, q: 0.6, gain: 0.08, peak: 0.7, pan: 0.2 }); },
  cqThrowW(S, t) { S.swish(t, { dur: 0.34, f0: 500, fp: 2600, f1: 1500, q: 0.6, gain: 0.4, peak: 0.25, pan: 0.2 }); S.thump(t, { f0: 150, f1: 60, dur: 0.14, gain: 0.4 }); },
  cqWhistleW(S, t) { S.tone(t, 0.95, { type: 'sine', f0: 1500, f1: 420, gain: 0.09, attack: 0.3 }); S.swish(t + 0.4, { dur: 0.56, f0: 700, fp: 2200, f1: 2600, q: 0.8, gain: 0.2, peak: 0.95, pan: -0.2 }); },
  cqThunkS(S, t) { S.thump(t, { f0: 210, f1: 30, dur: 0.5, gain: 0.95 }); S.burst(t, { dur: 0.05, f: 1000, q: 4, gain: 0.6 }); S.tone(t, 0.14, { type: 'triangle', f0: 400, f1: 380, gain: 0.34, attack: 0.001 }); S.swish(t + 0.03, { dur: 0.6, f0: 1200, fp: 700, f1: 200, q: 0.5, gain: 0.24, peak: 0.1, pan: -0.2 }); },
  cqPlantW(S, t) { S.thump(t, { f0: 150, f1: 70, dur: 0.1, gain: 0.3 }); S.burst(t, { dur: 0.03, f: 800, q: 5, gain: 0.3 }); S.tone(t, 0.2, { type: 'triangle', f0: 300, f1: 296, gain: 0.08, attack: 0.001 }); },
  cqPalmS(S, t) { S.swish(t, { dur: 0.3, f0: 300, fp: 700, f1: 360, q: 0.8, gain: 0.08, peak: 0.5, pan: 0.3 }); S.tone(t + 0.14, 0.6, { type: 'sine', f0: 587, f1: 585, gain: 0.07, attack: 0.05, air: 0.4 }); S.tone(t + 0.22, 0.6, { type: 'sine', f0: 880, f1: 876, gain: 0.04, attack: 0.05, air: 0.4 }); },
  cqGrabbed(S, t) { S.burst(t, { dur: 0.04, f: 1300, q: 0.9, gain: 0.4 }); S.thump(t, { f0: 200, f1: 90, dur: 0.09, gain: 0.34 }); S.tone(t + 0.05, 0.3, { type: 'triangle', f0: 523, f1: 392, gain: 0.1, attack: 0.002 }); S.tone(t + 0.17, 0.4, { type: 'triangle', f0: 349, f1: 262, gain: 0.1, attack: 0.002 }); },
  cqHandBack(S, t) { for (const [d, f] of [[0, 523], [0.08, 659], [0.16, 880]]) S.tone(t + d, 0.4, { type: 'triangle', f0: f, f1: f, gain: 0.09, attack: 0.003, air: 0.3 }); },
});
