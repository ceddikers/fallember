'use strict';
// THE SUN DOGS (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with sdg.
//
// Three hounds, and two of them are only light. The one with a shadow is the only one that can bite, and the only one you can hit. Hit it and all three run through each other, and it's somewhere else.
// Block its last hit clean and one of the other two goes out, with its sun: your hits do more for each one that's out, and THREE SUNS has one less in it. After that they're all back.
//   u.sdA  which of the three places each of them is in (0 is the real one). u.sdO  [1, 0]: which of the other two have gone out. u.sdB  where the middle of it all is
// A plan (a.sf): D[0..2], one for each of them, 0 the real one: P where (seconds, x, y on the ground, how, how high, a hop on the way), K how it stands, F which way it faces, A how much of it there is, Z how big. What's drawn is all there: sundogs.js
const SDG_SUN = [[566, 172], [464, 157], [368, 151]], SDG_PL = [[-14, 4], [70, -34], [58, 40]], SDG_PP = [[-8, 2], [44, -24], [38, 26]], SDG_ADD = 0.25, SDG_K = 1.15, SDG_MOUTH = 58;
const sdgIs = u => !!u && u.kind === 'sundogs', sdgOutN = u => (u && u.sdO ? u.sdO[0] + u.sdO[1] : 0), sdgLit = (u, i) => i === 0 || !(u.sdO && u.sdO[i - 1]), sdgLights = u => [1, 2].filter(i => sdgLit(u, i));
const sdgSpot = (u, i, A) => { const B = u.sdB || { x: u.x, y: u.y, L: SDG_PL }, q = B.L[(A || u.sdA || [0, 1, 2])[i]]; return { x: B.x + q[0], y: B.y + q[1] }; };
// somewhere else for the real one, and the other two in what's left
function sdgMix(F, u) { const A = u.sdA || [0, 1, 2], L = [0, 1, 2].filter(p => p !== A[0]), p = L[F.rng() < 0.5 ? 0 : 1], r = [0, 1, 2].filter(q => q !== p); return F.rng() < 0.7 && r[0] === A[1] ? [p, r[1], r[0]] : [p, r[0], r[1]]; }
// ---------------------------------------------------------------- one of them, being told what to do
const sdgEz = (k, h) => (h === 'in' ? k * k : h === 'in2' ? Math.pow(k, 2.6) : h === 'fall' ? k * k : h === 'out' ? 1 - Math.pow(1 - k, 2.4) : h === 'io' ? k * k * (3 - 2 * k) : k);
function sdgAt(P, s) { let a = 0, b = P.length - 1; if (s <= P[0][0]) return { x: P[0][1], y: P[0][2], z: P[0][4] || 0 }; if (s >= P[b][0]) return { x: P[b][1], y: P[b][2], z: P[b][4] || 0 }; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][0] <= s) a = m; else b = m; } const A = P[a], B = P[b], k = clamp((s - A[0]) / Math.max(0.001, B[0] - A[0]), 0, 1), e = sdgEz(k, B[3]); return { x: lerp(A[1], B[1], e), y: lerp(A[2], B[2], e), z: lerp(A[4] || 0, B[4] || 0, e) + (B[5] || 0) * 4 * k * (1 - k) }; }
const sdgRowAt = (R, s) => { let i = 0; while (i < R.length - 1 && R[i + 1][0] <= s) i++; const A = R[i], B = R[i + 1]; return B && s > A[0] ? lerp(A[1], B[1], clamp((s - A[0]) / Math.max(0.001, B[0] - A[0]), 0, 1)) : A[1]; };
function sdgMan(x, y) {
  const M = { P: [[0, x, y, 'lin', 0, 0]], K: [[0, 'id', 0]], F: [[0, -1]], A: [[0, 1]], Z: [[0, 1]] };
  Object.defineProperties(M, {
    last: { get() { return M.P[M.P.length - 1]; } }, go: { value(t, X, Y, how, z, hop) { M.P.push([t, X, Y, how || 'lin', z || 0, hop || 0]); return M; } }, stay: { value(t) { const l = M.last; if (t > l[0]) M.P.push([t, l[1], l[2], 'lin', l[4], 0]); return M; } },
    po: { value(t, n, d = 0, how) { M.K.push([t, n, d, how]); return M; } }, face: { value(t, q, hold = 0) { M.F.push([t, q, 1, t + hold]); return M; } }, al: { value(t, q) { M.A.push([t, q]); return M; } }, sz: { value(t, q) { M.Z.push([t, q]); return M; } },
    // along a line through these points, at one speed all the way (or how). z(k): how high
    way: { value(t1, L, how, z) {
      const l = M.last, Q = [[l[1], l[2]], ...L], pt = [], n = Q.length, at = i => Q[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = i ? 1 : 0; j <= 10; j++) { const t = j / 10, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); pt.push([f(0), f(1)]); } }
      const D = [0]; for (let i = 1; i < pt.length; i++) D.push(D[i - 1] + Math.hypot(pt[i][0] - pt[i - 1][0], (pt[i][1] - pt[i - 1][1]) * 1.5)); const all = D[D.length - 1] || 1, t0 = l[0], m = Math.max(1, Math.ceil((t1 - t0) / 0.035)); let e = 1;
      for (let i = 1; i <= m; i++) { const k = i / m, w = sdgEz(k, how) * all; while (e < D.length - 1 && D[e] < w) e++; const q = clamp((w - D[e - 1]) / Math.max(1e-6, D[e] - D[e - 1]), 0, 1); M.P.push([t0 + (t1 - t0) * k, lerp(pt[e - 1][0], pt[e][0], q), lerp(pt[e - 1][1], pt[e][1], q), 'lin', z ? z(k) : 0, 0]); } return M;
    } },
    // round and round: at(t) says where. From wherever it is
    by: { value(t1, at) { const t0 = M.last[0], m = Math.max(1, Math.ceil((t1 - t0) / 0.035)); for (let i = 1; i <= m; i++) { const t = t0 + (t1 - t0) * i / m, q = at(t); M.P.push([t, q.x, q.y, 'lin', q.z || 0, 0]); } return M; } },
  }); return M;
}
function sdgBegin(F, a, m) { const u = a.actor; return { m, D: [0, 1, 2].map(i => { const q = sdgSpot(u, i), M = sdgMan(q.x, q.y); if (!sdgLit(u, i)) M.A = [[0, 0]]; return M; }), next: sdgMix(F, u), on: sdgLights(u), T: [], end: 0 }; }
// it faces the way it's going. (F's own rows are for when it's standing)
function sdgFacing(M) {
  const H = M.F.filter(f => f[2]), R = []; let f = -1; for (let i = 1; i < M.P.length; i++) { const A = M.P[i - 1], B = M.P[i], d = B[0] - A[0]; if (d <= 0) continue; const v = (B[1] - A[1]) / d; if (Math.abs(v) > 60 && !H.some(h => A[0] >= h[0] && A[0] < h[3]) && (Math.sign(v) !== f || H.some(h => h[0] <= A[0] && (!R.length || h[0] > R[R.length - 1][0]) && h[1] !== Math.sign(v)))) { f = Math.sign(v); R.push([A[0], f]); } }
  const L = R.filter((q, i) => !(R[i + 1] && R[i + 1][0] - q[0] < 0.15) && !H.some(h => h[0] > q[0] && h[0] - q[0] < 0.13)).concat(H).sort((x, y) => x[0] - y[0]), O = [[0, -1]]; for (const q of L) if (q[1] !== O[O.length - 1][1]) O.push([q[0], q[1]]); M.F = O; return M;
}
// off it goes: down a bit, and it's running
const sdgOff = (M, t) => M.stay(t).po(t - 0.12, 'cr', 0.12).po(t + 0.1, 'run', 0.14);
// round and round where they are, till it's time. (x, y): where it has to be then
function sdgMill(M, t1, x, y, C, dir, v = 330) {
  const l = M.last, t0 = l[0], pol = (X, Y) => { const p = (X - C.x) / C.rx, q = (Y - C.y) / C.ry; return [Math.atan2(q, p), Math.hypot(p, q)]; }, [a0, r0] = pol(l[1], l[2]), [aa, r1] = pol(x, y), lap = 0.72 * TAU * (C.rx + C.ry * 1.5) / 2, want = v * (t1 - t0) / lap * TAU; let da = 0, best = 1e9;
  for (const d of [dir, -dir]) { let q = ((aa - a0) * d) % TAU; if (q < 0) q += TAU; for (let m = 0; m < 5; m++, q += TAU) { const e = Math.abs(q - want) + (d === dir ? 0 : 0.8); if (e < best) { best = e; da = q * d; } } }
  return M.by(t1, t => { const k = (t - t0) / (t1 - t0), a = a0 + da * lerp(k, k * k * (3 - 2 * k), 0.3), r = lerp(lerp(r0, 1, smooth(clamp(k / 0.35, 0, 1))), r1, smooth(clamp((k - 0.62) / 0.38, 0, 1))); return { x: C.x + Math.cos(a) * r * C.rx, y: C.y + Math.sin(a) * r * C.ry }; });
}
// into a ring, d of the way round it. Gives back where on the ring that is
function sdgInto(M, C, dir, t1, d) { const h = M.last, s0 = h[0], A0 = Math.atan2((h[2] - C.y) / C.ry, (h[1] - C.x) / C.rx), r0 = Math.hypot((h[1] - C.x) / C.rx, (h[2] - C.y) / C.ry); M.by(t1, s => { const k = (s - s0) / (t1 - s0), e = k * k * (1.3 - 0.3 * k), r = lerp(r0, 1, smooth(clamp(k * 1.05, 0, 1))); return { x: C.x + Math.cos(A0 + dir * d * e) * C.rx * r, y: C.y + Math.sin(A0 + dir * d * e) * C.ry * r }; }); return A0 + dir * d; }
// and back to where each of them stands now. The real one waits w seconds first (that's when you hit it back)
function sdgBack(F, a, S, t, wait) {
  const u = a.actor, R = sfkRow(F); for (const i of [0, ...S.on]) { const M = S.D[i], H = sdgSpot(u, i, S.next); let t0 = Math.max(M.last[0], M.K[M.K.length - 1][0] + 0.25, i ? t + 0.06 * i : t + wait); const l = M.last, far = l[1] < R.x1 + 60, L = []; if (far) { const up = l[2] < R.cy + (i === 1 ? 30 : i === 2 ? -30 : 0); L.push([clamp(lerp(l[1], R.cx, 0.6), 60, 560), up ? Math.min(236, l[2] - 8) : Math.max(346, l[2] + 6)], [R.x1 + 70, up ? 244 : 338]); } const d = L.concat([[H.x, H.y]]).reduce((s, q, j, A) => s + Math.hypot(q[0] - (j ? A[j - 1][0] : l[1]), q[1] - (j ? A[j - 1][1] : l[2])), 0), D = Math.max(0.34, d / 440);
    if (!i || t0 > l[0] + 0.25) sdgOff(M, t0); else M.stay(t0); M.way(t0 + D, L.concat([[H.x, H.y]]), 'lin'); M.po(t0 + D - 0.03, 'run').po(t0 + D + 0.08, 'sk', 0.1).po(t0 + D + 0.2, 'sk').po(t0 + D + 0.5, 'id', 0.3); M.face(t0 + D + 0.02, -1); S.end = Math.max(S.end, t0 + D + 0.42); }
}
const sdgB = (a, T, g, o) => sfkB(a, T, g, Object.assign({ wt: 9 }, o));
// give it to the engine. The engine's own body, which nobody sees, is where the real one is
function sdgSet(F, a, S, L) {
  const u = a.actor, X = L.map(b => b.L - a.t0), T = Math.max(...X), p = sdgAt(S.D[0].P, T), q = sdgAt(S.D[0].P, T + 0.42), h = sdgSpot(u, 0, S.next); for (const M of S.D) sdgFacing(M); S.T = X.filter((t, i) => X.indexOf(t) === i); S.TL = T;
  const at = S.stand || q, P = [[0, u.x, 0], [T - 0.36, u.x, 0], [T - 0.34, p.x, p.y - u.y, 'lin'], [T, p.x, p.y - u.y], [T + 0.24, at.x, at.y - u.y, 'out'], [T + 1.1, at.x, at.y - u.y], [T + 1.12, h.x, h.y - u.y, 'lin']];
  sfkSet(F, a, [[0.1, 'idle', 0.1], [T, 'idle', 0]], L, Object.assign(S, { P, fl: [[0, 1]], past: true, home: { at: 99, dur: 0.02 } })); for (const b of a.blows) b.sfkFor = null; a.move = Object.assign({}, a.move, { end: Math.max(0.6, S.end - T + 0.05) });
}

const SDG_BT = {
  pack: [[1.5, 0.62, 0.5], [1.62, 0.48, 0.72], [1.42, 0.8, 0.5], [1.7, 0.56, 0.56]],
  round: [[1.78, 0.56, 0.5, 0.6], [1.92, 0.46, 0.62, 0.52], [1.7, 0.66, 0.48, 0.48]],
  shake: [[1.34, 0.66, 0.5], [1.5, 0.52, 0.74], [1.26, 0.84, 0.56]],
  look: [0.46, 0.56, 0.68, 0.38], big: [[2.95, 0.7, 0.56, 1.0], [3.05, 0.56, 0.78, 0.82], [2.9, 0.84, 0.6, 1.14]],
};
const sdgShuf = (F, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// it's come through you, and now it's got to stop. w: until when it stands there
function sdgStop(M, T, sd, g, o = {}) { const v = 440; M.go(T, g.x + sd * SDG_MOUTH * 0.92, g.y + 2, 'lin', 13).go(T + 0.17, g.x + sd * (SDG_MOUTH * 0.92 - 0.17 * v), g.y + 3, 'lin', 0, 5); if (o.stop) M.go(T + 0.44, clamp(g.x - sd * 104, 58, 580), g.y + 4, 'out'); return M; }

// PACK. One after another, through one of you. One of them's real
function sdgPackPlan(F, a) {
  const u = a.actor, g = sfkOne(a), S = sdgBegin(F, a, 'pack'), G = jgBeat(F, a, SDG_BT.pack), q = sdgShuf(F, S.on), r = Math.floor(F.rng() * (q.length + 1)); q.splice(r, 0, 0); const dir = F.rng() < 0.5 ? 1 : -1, C = { x: clamp(u.sdB.x + 12, 440, 520), y: u.sdB.y + 2, rx: 84, ry: 34 }, V = 440, round = F.rng() < 0.55 && q.length > 1 ? 1 : -1; let t = 0;
  S.seq = q.map((i, j) => { t += G[j]; const M = S.D[i], sd = j === round ? -1 : 1, near = sd > 0 ? 0.5 : clamp((g.x - SDG_MOUTH - 42) / V, 0.2, 0.34), X = k => g.x + sd * (SDG_MOUTH * 0.92 + V * k); sdgOff(M, 0.26 + 0.07 * j);
    if (sd > 0) sdgMill(M, t - near, X(near), g.y - 2 + 6 * j, C, j & 1 ? -dir : dir); else M.way(t - near, [[clamp(lerp(M.last[1], g.x, 0.4), 330, 470), 238], [g.x + 10, 228], [Math.max(92, g.x - 140), 240], [Math.max(54, X(near) - 4), g.y - 14], [X(near), g.y]], 'lin');
    M.go(t - 0.16, X(0.16), g.y + 1, 'lin'); M.po(t - 0.22, 'run').po(t - 0.04, 'lp', 0.15, 'out').po(t + 0.1, 'lp').po(t + 0.2, 'ld', 0.09); sdgStop(M, t, sd, g, { stop: !i }); if (!i) { M.po(t + 0.26, 'sk', 0.08).po(t + 0.6, 'sk').po(t + 0.9, 'lo', 0.24); M.face(t + 0.5, sd); } else M.po(t + 0.34, 'run', 0.12); return { i, t, sd, g }; });
  const e = S.seq.find(z => !z.i); S.g = g; sdgBack(F, a, S, S.seq[S.seq.length - 1].t + 0.2, 0);
  sdgSet(F, a, S, [sdgB(a, e.t, g, { str: 1.5, wt: 14, sdM: 'pack', sdI: 0 })]);
}
// where a jump from one side of the ring through somebody comes down
const sdgChord = (C, A, g) => { const ax = (A.x - C.x) / C.rx, ay = (A.y - C.y) / C.ry, dx = (g.x - C.x) / C.rx - ax, dy = (g.y - C.y) / C.ry - ay, s = -2 * (ax * dx + ay * dy) / Math.max(1e-4, dx * dx + dy * dy); return { x: A.x + (g.x - A.x) * s, y: A.y + (g.y - A.y) * s }; };
// ROUND YOU. A ring of them, faster and faster, and across it one at a time
function sdgRoundPlan(F, a) {
  const u = a.actor, S = sdgBegin(F, a, 'round'), G = jgBeat(F, a, SDG_BT.round), R = sfkRow(F), W = jgWho(F, a, 2), n = S.on.length, l = sdgShuf(F, S.on), C = { x: Math.max(R.cx, 176), y: clamp(R.cy, 284, 294), rx: Math.max(122, (R.x1 - R.x0) / 2 + 100), ry: 54 }, dir = F.rng() < 0.5 ? 1 : -1;
  const Q = n === 2 ? [[0, l[0], 0, l[1]], [l[0], 0, l[1], 0], [0, l[0], l[1], 0], [l[0], l[1], 0, l[0], 0]][Math.floor(F.rng() * 4)] : n === 1 ? [[0, l[0], 0], [l[0], 0, l[0], 0]][Math.floor(F.rng() * 2)] : [0, 0], T = []; let t = 0, was = -9; Q.forEach((i, j) => { t += j ? G[1 + (j - 1) % 3] : G[0]; if (!i) { t = Math.max(t, was + 1.02); was = t; } T.push(t); });
  // round: how far round it's got. faster and faster
  const turn = s => dir * (3.3 * s + 0.36 * s * s), rim = th => ({ x: C.x + Math.cos(th) * C.rx, y: C.y + Math.sin(th) * C.ry }), pol = q => Math.atan2((q.y - C.y) / C.ry, (q.x - C.x) / C.rx), t0 = 0.26, tr = 1.16, all = [0, ...S.on].sort((p, q) => Q.indexOf(p) - Q.indexOf(q)), off = {}, TR = {};
  all.forEach((i, j) => { const M = S.D[i], w = TR[i] = 1.02 + 0.4 * j; sdgOff(M, t0 + 0.36 * j); off[i] = sdgInto(M, C, dir, w, 1.75) - turn(w); });
  const ring = (M, i, s1, side) => { const s0 = M.last[0]; if (s1 <= s0 + 0.01) return; let c = 0; if (side) { const th = off[i] + turn(s1), n = Math.round(th / Math.PI) * Math.PI, z = th - n, lim = Math.min(0.9, 1.5 * (s1 - s0)); if (Math.abs(z) > 0.62) c = clamp(Math.sign(z) * 0.62 - z, -lim, lim); } M.by(s1, s => rim(off[i] + turn(s) + c * smooth((s - s0) / (s1 - s0)))); off[i] += c; };          // (side: it jumps from the left or the right of you, not from behind)
  let hit = 0; S.seq = [];
  Q.forEach((i, j) => { const M = S.D[i], g = i ? R.H[Math.floor(F.rng() * R.H.length)] : W[hit], s = T[j], v = 600; let ta = s - 0.24, A; for (let e = 0; e < 3; e++) { A = rim(off[i] + turn(ta)); ta = s - clamp((Math.hypot(A.x - g.x, A.y - g.y) - 30) / v, 0.15, 0.34); } ta = Math.max(ta, M.last[0] + 0.02); ring(M, i, ta, true); A = rim(off[i] + turn(ta)); ta = Math.max(M.last[0], s - 0.36); const B = sdgChord(C, A, g), sd = A.x >= g.x ? 1 : -1, tb = s + clamp(Math.hypot(B.x - g.x, B.y - g.y) / v, 0.14, 0.36);
    M.po(ta - 0.1, 'run').po(ta + 0.06, 'lp', 0.12, 'out').po(tb - 0.08, 'lp').po(tb + 0.02, 'ld', 0.08); const dx = g.x + sd * SDG_MOUTH * 0.6, far = Math.hypot(A.x - g.x, A.y - g.y); M.go(s, far > 60 ? dx : lerp(A.x, g.x, 0.5), g.y + 2, 'lin', 15, 12).go(tb, B.x, B.y, 'lin', 0, 10); const last = !i && hit === 1; if (!i) hit++;
    if (last) { M.go(tb + 0.3, clamp(B.x + (B.x - g.x) * 0.28, 52, 590), clamp(B.y + (B.y - g.y) * 0.2, 232, 350), 'out'); M.po(tb + 0.1, 'sk', 0.07).po(tb + 0.5, 'sk').po(tb + 0.8, 'lo', 0.24); M.face(tb + 0.34, B.x > g.x ? -1 : 1); } else { off[i] = pol(B) - turn(tb); M.po(tb + 0.16, 'run', 0.12); } S.seq.push({ i, t: s, sd, g, A, B, ta, tb }); });
  const e = Math.max(T[T.length - 1] + 0.35, was + 0.3); for (const i of S.on) ring(S.D[i], i, e + 0.1 * i); S.ring = { C, t0: 0.7, tr, t1: e + 0.3, dir, turn, off }; S.W = W; S.who = [0, 0]; sdgBack(F, a, S, e, 0); const H = S.seq.filter(z => !z.i);
  sdgSet(F, a, S, H.map((z, j) => sdgB(a, z.t, z.g, { str: j ? 0.98 : 0.82, wt: j ? 12 : 9, sdM: 'round', sdI: j })));
}
// SHAKE. It gets hold of one of you
function sdgShakePlan(F, a) {
  const u = a.actor, g = sfkOne(a), S = sdgBegin(F, a, 'shake'), G = jgBeat(F, a, SDG_BT.shake), T = [G[0], G[0] + G[1], G[0] + G[1] + G[2]], M = S.D[0], x = g.x + SDG_MOUTH + 6, y = g.y + 3, V = 460, dir = F.rng() < 0.5 ? 1 : -1;
  sdgOff(M, 0.3); { const C = { x: clamp(u.sdB.x + 12, 440, 520), y: u.sdB.y + 2, rx: 84, ry: 34 }; sdgMill(M, T[0] - 0.46, x + V * 0.46, y, C, dir); } M.go(T[0] - 0.05, x + V * 0.05 * 0.5, y, 'lin').go(T[0] + 0.05, x - 2, y, 'out').stay(T[2] + 0.02);
  M.po(T[0] - 0.16, 'run').po(T[0] - 0.05, 'gp', 0.11).po(T[0] + 0.02, 'bt', 0.07, 'in'); { const n = Math.round((T[1] - T[0] - 0.3) / 0.13); for (let i = 0; i < n; i++) M.po(T[0] + 0.2 + 0.13 * i, i & 1 ? 'sR' : 'sL', 0.12); M.po(T[1] - 0.09, 'sU', 0.12).po(T[1] + 0.01, 'sD', 0.08, 'in'); }
  { const n = Math.round((T[2] - T[1] - 0.32) / 0.12); for (let i = 0; i < n; i++) M.po(T[1] + 0.18 + 0.12 * i, i & 1 ? 'sL' : 'sR', 0.11); M.po(T[2] - 0.1, 'sL', 0.1).po(T[2] + 0.02, 'sT', 0.09, 'in').po(T[2] + 0.1, 'sT'); }
  M.po(T[2] + 0.2, 'cr', 0.1).po(T[2] + 0.3, 'bk', 0.1).po(T[2] + 0.5, 'bk').po(T[2] + 0.6, 'sk', 0.08).po(T[2] + 0.9, 'lo', 0.24).stay(T[2] + 0.2).go(T[2] + 0.54, x + 66, y - 2, 'out', 0, 17); M.face(T[2] + 0.02, -1, 0.9);
  // the other two, round and round the pair of them
  const C = { x: g.x + 34, y: Math.max(252, g.y + 1), rx: 118, ry: 30 }, w = s => dir * (4.6 * s); S.on.forEach((i, j) => { const L = S.D[i], t0 = 0.36 + 0.42 * j; sdgOff(L, t0); const A = sdgInto(L, C, dir, t0 + 0.86, 1.5); L.by(Math.max(t0 + 0.9, T[2] + 0.1 + 0.12 * j), s => { const q = A + w(s) - w(t0 + 0.86); return { x: C.x + Math.cos(q) * C.rx, y: C.y + Math.sin(q) * C.ry }; }); });
  S.g = g; S.hold = [T[0], T[2]]; sdgBack(F, a, S, T[2] + 0.24, 0.72); sdgSet(F, a, S, T.map((t, i) => sdgB(a, t, g, { str: [0.55, 0.45, 0.85][i], wt: [8, 7, 13][i], sdM: 'shake', sdI: i })));
}
// LOOK AT THE SUN. They sit down and look at you. One pair of eyes, and the next, and the next, and then the sun
function sdgLookPlan(F, a) {
  const u = a.actor, S = sdgBegin(F, a, 'look'), b = jgBeat(F, a, SDG_BT.look), n = S.on.length + 1, T = 1.05 + b * (n + 0.6), q = sdgShuf(F, S.on).concat([0]); S.next = u.sdA.slice(); S.eye = [9, 9, 9]; q.forEach((i, j) => { S.eye[i] = T - b * (n - j); }); S.b = b;
  for (const i of q) { const M = S.D[i], d = 0.08 * i; M.po(0.16 + d, 'id').po(0.62 + d, 'sit', 0.42).po(S.eye[i] - 0.06, 'sit').po(S.eye[i] + 0.08, 'si2', 0.12, 'out').po(T + 0.06, 'si2').po(T + 0.62, 'sit', 0.4).po(T + 0.86 + d, 'sit').po(T + 1.24 + d, 'id', 0.36).stay(T + 1.3); } S.end = T + 1.4;
  sdgSet(F, a, S, rfeAll(F, a, T, { str: 0.62, wt: 13, sdM: 'look', sdI: 0, inflict: { id: 'blind', n: 1 } }));
}
// THREE SUNS
const SDG_RIDGE = 189;
function sdgBigPlan(F, a) {
  const u = a.actor, S = sdgBegin(F, a, 'big'), G = jgBeat(F, a, SDG_BT.big), R = sfkRow(F), q = sdgShuf(F, [0, ...S.on]), n = q.length, W = jgWho(F, a, n), T = []; let t = 0; q.forEach((i, j) => { t += G[j]; T.push(t); }); const TL = t, sl = TL + 0.5, em = TL + 1.6, TP = em + 1.02, TB = TP + G[3], lf = TB + 0.1;
  // back into it
  [0, ...S.on].forEach((i, j) => { const M = S.D[i], t0 = 0.34 + 0.13 * j, h = M.last; sdgOff(M, t0); M.sz(t0, 1); M.way(t0 + 0.8, [[lerp(h[1], 604, 0.6), lerp(h[2], 216, 0.55)], [590 - 6 * j, 205], [570 - 4 * j, SDG_RIDGE + 1]], 'out'); M.sz(t0 + 0.8, 0.34); M.po(t0 + 0.8, 'run').po(t0 + 0.9, 'lp', 0.08); M.go(t0 + 1.02, 566, SDG_RIDGE, 'lin', 15, 5).sz(t0 + 1.02, 0.17).al(t0 + 0.97, 1).al(t0 + 1.03, 0); S.inn = t0 + 1.0; });
  // one out of each of them, down the light
  S.seq = q.map((i, j) => { const M = S.D[i], g = W[j], s = T[j], t0 = s - 0.86, [sx, sy] = SDG_SUN[i], x = g.x + SDG_MOUTH * 0.9, y = g.y + 2; M.go(t0 - 0.02, sx, sy, 'lin').al(t0, 0).al(t0 + 0.1, 1).sz(t0, 0.12); for (let e = 1; e <= 12; e++) { const k = e / 12; M.sz(t0 + 0.86 * k, lerp(0.12, 1.16, Math.pow(k, 2.1))); } M.po(t0, 'run'); M.by(s, w => { const k = clamp((w - t0) / 0.86, 0, 1), e = Math.pow(k, 2.1); return { x: lerp(sx, x, e), y: lerp(sy, y, e) - 10 * Math.sin(Math.PI * e), z: 0 }; }); M.po(s - 0.16, 'run').po(s - 0.03, 'lp', 0.13, 'out').po(s + 0.4, 'lp'); M.go(s + 0.42, -170, g.y + 64, 'lin', 0, 8).sz(s + 0.42, 1.55).al(s + 0.4, 1).al(s + 0.42, 0); return { i, t: s, t0, g, sx, sy, sd: 1 }; });
  // and what's left standing there when all that light's gone on without it
  const D = S.D[0], sx = clamp(R.x1 + 104, 330, 440), sy = clamp(R.cy + 6, 284, 300), H = sdgSpot(u, 0, S.next), gone = TB + 2.0; D.go(TB - 0.02, sx + 26, sy, 'lin').sz(TB - 0.02, 1).al(TB + 0.02, 0).al(TB + 0.1, 1); D.face(TB - 0.02, -1); D.go(TB + 0.3, sx, sy, 'out').po(TB - 0.02, 'sk').po(TB + 0.34, 'sk').po(TB + 0.8, 'up', 0.3).stay(gone);
  D.po(gone - 0.6, 'up').po(gone - 0.42, 'lk', 0.18).po(gone - 0.06, 'lk').po(gone + 0.14, 'run', 0.2).way(gone + 0.78, [[lerp(sx, H.x, 0.5), lerp(sy, H.y, 0.4) + 14], [H.x + 20, H.y + 2], [H.x, H.y]], 'lin').po(gone + 0.76, 'run').po(gone + 0.88, 'sk', 0.1).po(gone + 1.3, 'id', 0.36).face(gone + 0.8, -1); S.end = gone + 1.3; S.two = gone + 0.34; S.stand = { x: sx, y: sy };
  { const c = sdgAt(D.P, S.two); for (const i of [1, 2]) { const M = S.D[i], h = sdgSpot(u, i, S.next); M.A = (M.A.length > 1 ? M.A : [[0, 0]]); M.go(S.two - 0.01, c.x, c.y, 'lin').sz(S.two - 0.01, 1).al(S.two, 0).al(S.two + 0.12, 1); M.po(S.two, 'run').way(S.two + 0.52, [[lerp(c.x, h.x, 0.5), lerp(c.y, h.y, 0.7)], [h.x, h.y]], 'lin').po(S.two + 0.5, 'run').po(S.two + 0.62, 'sk', 0.1).po(S.two + 1.0, 'id', 0.36).face(S.two + 0.54, -1); } }
  Object.assign(S, { fin: true, W, TL, sl, em, TP, TB, lf, gone, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } });
  sdgSet(F, a, S, S.seq.map((z, j) => sdgB(a, z.t, z.g, { str: 0.62, wt: 10, sdM: 'big', sdI: j })).concat(rfeAll(F, a, TP, { str: 0.6, wt: 16, sdM: 'big', sdI: 5 }), rfeAll(F, a, TB, { str: 1.05, wt: 24, sdM: 'big', sdI: 6 })));
}
// somebody went down partway, or somebody else came in: it goes for whoever it's for now. How far off its plan the real one is at s
function sdgShift(a, s) {
  const S = a.sf; let x = 0, y = 0; if (!S || !S.seq && !S.g || S.m === 'look') return { x, y }; const L = S.m === 'round' ? S.seq.filter(z => !z.i) : S.m === 'big' ? S.seq : S.m === 'pack' ? S.seq.filter(z => !z.i) : null; if (!L) { const b = a.blows[Math.min(a.bi, a.blows.length - 1)], g = b && b.tgt; if (g && g !== S.g && s < S.TL + 0.2) { const k = smooth(clamp((s - (S.from == null ? (S.from = s) : S.from)) / 0.3, 0, 1)); return { x: (g.x - S.g.x) * k, y: (g.y - S.g.y) * k }; } return { x, y }; }
  L.forEach((z, j) => { const b = a.blows[j]; if (!b || !b.tgt || b.tgt === z.g) return; const k = smooth(clamp((s - z.t + 0.42) / 0.36, 0, 1)) * (1 - smooth(clamp((s - z.t - 0.05) / 0.4, 0, 1))); x += (b.tgt.x - z.g.x) * k; y += (b.tgt.y - z.g.y) * k; }); return { x, y, i: S.m === 'big' ? -1 : 0 };
}

const sdgM = (name, plan, o) => Object.assign({ name, who: 'sundogs', ranged: true, delay: 1, camTall: 122, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), SDG_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  sdgPack: sdgM('Pack', sdgPackPlan), sdgRound: sdgM('Round You', sdgRoundPlan, SDG_ROW), sdgShake: sdgM('Shake', sdgShakePlan), sdgLook: sdgM('Look at the Sun', sdgLookPlan, SDG_ROW),
  sdgBig: sdgM('THREE SUNS', sdgBigPlan, Object.assign({ delay: 1.2 }, SDG_ROW)),
});
KITS.sundogs = { name: 'The Sun Dogs', art: 'sundogs', hp: 1700, stats: { str: 74, mag: 30, def: 15, res: 14, spd: 49, eva: 5 }, stagger: 48, weak: ['frost'], resist: ['fire'], pickY: 60,
  moves: ['sdgPack', 'sdgRound', 'sdgShake', 'sdgLook', 'sdgBig'],
  ai: (F, u) => { const m = u.mem, n = F.living('hero').length; if ((m.n || 0) >= 2 && sfkAgo(u, 'sdgBig') > 3) return sfkSay(u, 'sdgBig'); return sfkPick(F, u, [['sdgPack', 1.1], ['sdgRound', n > 1 ? 1.15 : 0.8], ['sdgShake', 1], ['sdgLook', sfkAgo(u, 'sdgLook') > 2 ? 0.9 : 0]]); } };

// ---------------------------------------------------------------- which one's where, and which ones have gone out
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); const two = F.units.filter(u => u.side === 'enemy' && !u.off).length > 1; for (const u of F.units) if (sdgIs(u)) { u.sdB = { x: u.x, y: u.y, L: two ? SDG_PP : SDG_PL }; u.sdA = [0, 1, 2]; u.sdO = [0, 0]; const q = sdgSpot(u, 0); u.x = q.x; u.y = q.y; u.sdHp = u.hp; } return F; };
  const move = (u, A) => { u.sdA = A; const q = sdgSpot(u, 0); u.x = q.x; u.y = q.y; };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (type !== 'actEnd' || !o || !o.act) return r; const w = o.act.actor;
    for (const u of F.units) { if (!sdgIs(u) || !u.sdA) continue; if (w === u) { const S = o.act.sf; if (S && S.next && !u.down) { if (!u.broken) move(u, S.next); else { const A = S.next; u.sdA = A; const q = sdgSpot(u, 0); u.x = q.x; u.y = q.y; } if (S.fin) { u.sdO = [0, 0]; fightEmit(F, 'sdgLit', { unit: u }); } } } else if (w && w.side === 'hero' && u.hp < u.sdHp && !u.down && !u.broken && sdgOutN(u) < 2) { move(u, sdgMix(F, u)); fightEmit(F, 'sdgMix', { unit: u }); } u.sdHp = u.hp; }
    return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    if (a && sdgIs(a.actor) && a.sf && a.sf.D && !a.sf.fin && !a.sf.out && b && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge' && !b.evaded) {
      const u = a.actor, L = sdgLights(u), s = b.L - a.t0, n = (a.sf.seq || []).find(z => z.i && z.t > s + 0.1 && L.includes(z.i)), i = n ? n.i : L[0]; if (i) { u.sdO = u.sdO.slice(); u.sdO[i - 1] = 1; a.sf.out = { i, t: b.L + 0.12 }; fightEmit(F, 'sdgOut', { unit: u, i, act: a }); }
    }
    return fr0.apply(this, arguments);
  };
}
{ const load = () => {
  RFE_KINDS.add('sundogs'); sfkFights('sundogs', 'The Sun Dogs', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['sundogs' + e]) FIGHTS['sundogs' + e] = Object.assign({}, FIGHTS['sundogs' + e], { field: 'dunes' });
  SFK_DMG.push((F, u) => (sdgIs(u) ? 1 + SDG_ADD * sdgOutN(u) : 1));
  SFK_STAT.push((F, u, add) => { if (!sdgIs(u)) return; add('sdgDark'); const n = sdgOutN(u); if (n) add('sdgGone', n); });
  sfkGloss([{ id: 'sdgDark', name: 'The One With a Shadow', icon: 'sdgDark', short: 'Only one of the three is real.', full: 'Only one of the three is real: the dark one, with a shadow. It is the only one that can attack, and the only one that can be hit. Each time it is hurt, all three run around and it stops somewhere else.' }, { id: 'sdgGone', name: 'Gone Out', icon: 'sdgGone', short: 'Takes a quarter more damage for each dog that has gone out.', full: 'Blocking the last hit of an attack CLEAN puts out one of the two dogs that are only light, and its sun with it. For each dog that is out, the party\'s hits do a quarter more damage and THREE SUNS has one less hit in it. After THREE SUNS every dog is back.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
