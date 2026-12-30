'use strict';
// THE ORCAS (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with orc.
//
// Two real ones, and one health bar. 0 is him: the big one, with the tall fin. 1 is her.
// WHERE THEY ARE IS WORKED OUT HERE, for both of them, and the body (orcas.js), the water (orcas-fx.js) and the hits all ask the same thing.
//   while they rest, orcRest(S, i, s) says how far each is off where it lies in the water: x across, sk how deep, pt nose up, ar its back arched (less is tail up)
//   while one's going somewhere, orcTrk(S, i, s) is the track its nose is on, and the rest of it goes where its nose has just been (orcSpine). It changes from one to the other only while it's under water
//
// ITS RULE: OFF THE BOAT
//  - miss the block on the wave, or on the last hit of the big one, and you're in the water (h.orcSea). Nobody can aim at you in there, and your next turn goes on climbing back
//  - a friend can pull you out on their own turn, one of you a turn, and it doesn't use the turn up. Then you've lost nothing (orcPull)
//  - nobody left on the boat: you all climb back on before anything else happens
//
//   orcWave     The Wave           they come at the boat one behind the other, each with a wave in front of it, and go under. The waves don't
//   orcTail     Tail               his tail stands up out of the water next to you. One heavy
//   orcAcross   Across             he comes right over the deck, lands on it, and slides off the end. She comes back over the other way
//   orcTop      Through the Top    the sea stands up, and they're in it
const ORC_L = [196, 150], ORC_W = [8, -20], orcIs = u => !!u && u.kind === 'orcas', orcEdge = y => 350 - 0.0019 * Math.pow(Math.max(0, y - 224), 2) - 0.03 * Math.pow(Math.max(0, 224 - y), 2);
// ---------------------------------------------------------------- tracks. K: [t, x, y, vx, vy], in order, and it goes through every one of them that fast
function orcHm(K, s) {
  const n = K.length - 1; if (s <= K[0][0]) { const k = K[0], d = s - k[0]; return { x: k[1] + k[3] * d, y: k[2] + k[4] * d, vx: k[3], vy: k[4] }; } if (s >= K[n][0]) { const k = K[n], d = s - k[0]; return { x: k[1] + k[3] * d, y: k[2] + k[4] * d, vx: k[3], vy: k[4] }; }
  let i = 0; while (i < n - 1 && s > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], D = B[0] - A[0], k = (s - A[0]) / D, k2 = k * k, k3 = k2 * k, f = c => (2 * k3 - 3 * k2 + 1) * A[c] + (k3 - 2 * k2 + k) * D * A[c + 2] + (3 * k2 - 2 * k3) * B[c] + (k3 - k2) * D * B[c + 2], v = c => ((6 * k2 - 6 * k) * A[c] + (6 * k - 6 * k2) * B[c]) / D + (3 * k2 - 4 * k + 1) * A[c + 2] + (3 * k2 - 2 * k) * B[c + 2];
  return { x: f(1), y: f(2), vx: v(1), vy: v(2) };
}
// the line of its back, nose first, as [x, y]: back along the track as far as it's long. fr: which parts of it
const ORC_FR = [0, 0.15, 0.34, 0.54, 0.78, 1];
function orcSpine(K, s, L, dt = 0.012) {
  const P = [], q0 = orcHm(K, s); let q = q0, d = 0, t = s, i = 1; P.push([q.x, q.y]); for (let n = 0; n < 160 && i < ORC_FR.length; n++) { t -= dt; const r = orcHm(K, t), g = Math.hypot(r.x - q.x, r.y - q.y); while (i < ORC_FR.length && d + g >= ORC_FR[i] * L) { const k = g > 0 ? (ORC_FR[i] * L - d) / g : 0; P.push([lerp(q.x, r.x, k), lerp(q.y, r.y, k)]); i++; } d += g; q = r; }
  const e = P[P.length - 1], w = Math.hypot(q0.vx, q0.vy) || 1; while (P.length < ORC_FR.length) { const j = P.length, g = (ORC_FR[j] - ORC_FR[j - 1]) * L, o = P[j - 1]; P.push([o[0] - q0.vx / w * g, o[1] - q0.vy / w * g]); } void e; return P;
}
// which track it's on, or none
const orcTrk = (S, i, s) => (S.tr[i] || []).find(k => s >= k.t0 && s < k.t1) || null;
function orcRest(S, i, s) {
  const K = S.r[i], O = { x: 0, sk: 0, pt: 0, ar: 0 }; if (!K || !K.length || s <= K[0][0]) return O; let j = K.findIndex(q => s < q[0]); if (j < 0) { const e = K[K.length - 1]; return { x: e[1], sk: e[2], pt: e[3], ar: e[4] }; }
  const A = K[j - 1], B = K[j], k = smooth(clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1)), f = c => lerp(A[c], B[c], k); return { x: f(1), sk: f(2), pt: f(3), ar: f(4) };
}
// down: it breathes in, rolls over forward, and the last you see is its tail. up: head, breath, back
const orcDown = (t, q = 1, x = -10) => [[t, 0, 0, 0, 0], [t + 0.16 * q, -4, -5, 7, -4], [t + 0.36 * q, x * 0.7, 8, -13, 13], [t + 0.58 * q, x, 66, -21, -6]], orcUp = (t, x = 26) => [[t, x, 66, 20, 0], [t + 0.26, x * 0.5, 4, 16, 6], [t + 0.42, x * 0.24, -6, 5, 2], [t + 0.8, 0, 0, 0, 0]];
// ---------------------------------------------------------------- the plans
function orcSet(F, a, L, S, end) { const T = Math.max(...L.map(b => b.L - a.t0)), h = end - T; sfkSet(F, a, [[0.1, 'on', 0.1]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], past: true, home: { at: 9, dur: 1 }, tr: [[], []], r: [[], []], rk: [], an: [] }, S)); mntEnd(a, [[0.05, 'on', 0], [Math.max(0.1, h - 0.24), 'on', 0], [h - 0.02, 'idle', 0.2]], h); }
const ORC_BT = { orcWave: [0.62, 0.95, 0.5, 0.78], orcTail: [0.34, 0.98, 0.64], orcAcross: [0.95, 0.68, 1.24], orcTop: [[0.62, 0.95], [1.02, 0.78], [0.8, 1.14]] };
// two of you, and not the same one twice while there's anybody else
function orcTwo(F, a) { const W = jgWho(F, a, 2), R = sfkRow(F).H; if (W[1] === W[0] && R.length > 1) W[1] = R.filter(h => h !== W[0])[Math.floor(F.rng() * (R.length - 1))]; return W; }
// THE WAVE. wv: each wave, where it starts and when it gets to whoever it's for
function orcWavePlan(F, a) {
  const u = a.actor, W = orcTwo(F, a), g = jgBeat(F, a, ORC_BT.orcWave), T = [1.74, 1.74 + g], V = 430, S = { wv: [], tr: [[], []], r: [[], []], rk: [] };
  W.forEach((h, i) => {
    const w = u.y + ORC_W[i], x1 = orcEdge(h.y) + 10, gy = lerp(w, h.y, 0.5), td = T[i] - (x1 - h.x) / V - 0.05, x0 = 716 + 20 * i, t0 = td - (x0 - x1 - 18) / V, y = w + (i ? 5 : 6), n = x1 + 18;
    S.tr[i].push({ t0: Math.max(0.6, t0 - 0.05), t1: td + 0.62, K: [[t0, x0, y, -V, 0], [td - 0.14, n + 0.14 * V, lerp(y, gy, 0.7), -V, 26], [td + 0.1, n - 0.1 * V + 8, gy + 34, -V * 0.8, 330], [td + 0.4, n - 120, gy + 150, -V * 0.6, 380]], W: q => (q < x1 - 6 ? -999 : q < n + 90 ? lerp(gy, w, clamp((q - n) / 90, 0, 1)) : w), f: -1, ro: 0 });
    S.wv.push({ i, g: h, T: T[i], t0: t0 + 0.32, v: V, w, x1 }); S.r[i] = orcDown(0, 0.9, 6).concat(orcUp(T[i] + 0.62)); S.rk.push([T[i] - 0.06, i ? 3.1 : 2.3]);
  });
  orcSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: i ? 11 : 9, str: i ? 0.84 : 0.72, big: true, orcW: true, orcN: i })), S, T[1] + 1.5);
}
// TAIL. th: how far over it is, degrees from straight up, more is toward you
function orcTailPlan(F, a) {
  const g = sfkOne(a), w = jgBeat(F, a, ORC_BT.orcTail), t0 = 0.7, T = t0 + 0.62 + w + 0.17, x = orcEdge(g.y) + 30, L = Math.hypot(x - g.x + 4, 22), S = { tr: [[], []], r: [orcDown(0, 0.94, -14).concat(orcUp(T + 0.92, 30)), [[0.3, 0, 0, 0, 0], [0.9, 12, 5, 5, 3], [T + 0.1, 10, 2, 8, 2], [T + 0.9, 0, 0, 0, 0]]], rk: [[T - 0.02, 2.6]], tl: { t0, T, w, x, y: g.y + 5, L, g, th: Math.atan2(x - g.x + 4, 22) / D2R } };
  orcSet(F, a, [sfkB(a, T, g, { wt: 15, str: 1.8, big: true, orcT: true })], S, T + 1.72);
}
// how much of it is out (0 to 1), how far over, and how it's bending: cu is how far the end of it is behind the rest
function orcTailAt(S, s) {
  const q = S.tl, r = clamp((s - q.t0) / 0.56, 0, 1), z = q.T - s, up0 = 1 - Math.pow(1 - r, 2.6), sw = Math.sin((s - q.t0) * 5.2), on = clamp((s - q.t0 - 0.5) / Math.max(0.3, q.w), 0, 1), A = lerp(16, -11, smooth(r)) - 13 * on + 7 * sw * r;
  if (z > 0.17) { const b = smooth(clamp((s - (q.T - 0.17 - Math.min(0.46, q.w + 0.12))) / Math.min(0.46, q.w + 0.12), 0, 1)); return { up: up0 * (1 + 0.03 * sw), th: lerp(A, -31, b), cu: lerp(-26 + 34 * r - 10 * on + 15 * Math.cos((s - q.t0) * 5.2) * r, -20, b), op: lerp(0.3, 1, smooth(clamp((r - 0.45) / 0.5, 0, 1))) }; }
  if (z > 0) { const k = 1 - z / 0.17, e = Math.pow(k, 1.7); return { up: 1 + 0.02 * k, th: lerp(-31, q.th, e), cu: lerp(-20, 0, Math.pow(k, 3)) - 40 * Math.sin(Math.PI * k) * (1 - k * 0.4), op: 1, sn: true }; }
  const d = -z, e = smooth(clamp((d - 0.14) / 0.6, 0, 1)), j = 3 * Math.exp(-9 * d) * Math.sin(38 * d); return { up: 1 - smooth(clamp((d - 0.22) / 0.62, 0, 1)), th: q.th - 26 * e + j, cu: 26 * Math.sin(Math.PI * clamp(d / 0.5, 0, 1)) + 12 * e, op: 1, dn: d };
}
// ACROSS. fl: over and down, along the boards, and off. bk: and back over the other way
function orcAcrossPlan(F, a) {
  const u = a.actor, W = orcTwo(F, a), gp = jgBeat(F, a, ORC_BT.orcAcross), T1 = 1.3, T2 = T1 + gp, p = W[0], q = W[1], G = 1050, S = { tr: [[], []], r: [[], []], rk: [[T1 + 0.02, -4], [T1 + 0.5, 2.4], [T2 + 0.42, 2]], W };
  // him: up out of the water, his chin comes down on you, and the rest of him comes down after it
  { const x = p.x + 8, y = p.y - 31, v = 560, f = 0.45, vy = 330, x0 = x + v * f, y0 = y - vy * f + G * f * f / 2, w = u.y + 6, b = y0 + 0, vy0 = vy - G * f; void b; const ex = 0.12, xd = x0 + v * ex, yd = y0 - vy0 * ex + 0, fl = p.y - 14; S.tr[0].push({ t0: T1 - f - 0.36, t1: T1 + 1.0, K: [[T1 - f - ex - 0.2, xd + 70, Math.max(yd, w) + 130, -330, -620], [T1 - f, x0, y0, -v, vy0], [T1, x, y, -v, vy], [T1 + 0.07, x - 38, fl, -v * 0.94, 30], [T1 + 0.3, x - 160, fl, -v * 0.9, 0], [T1 + 0.9, x - 460, fl + 6, -v * 0.86, 0]], W: z => (z > orcEdge(p.y) + 8 ? lerp(p.y + 4, w, clamp((z - orcEdge(p.y)) / 110, 0, 1)) : 999), f: -1, ro: 0.2, y: p.y, dk: true }); S.r[0] = orcDown(0, 0.8, 8).concat(orcUp(Math.max(T1 + 1.3, T2 + 0.5), 30)); }
  // her: from the other side of the boat, quick and flat, no higher than your chest
  { const x = q.x + 4, y = q.y - 35, v = 640, G2 = 300, vy = 60, f0 = 0.62, y0 = y - vy * f0 + G2 * f0 * f0 / 2, xe = orcEdge(q.y) + 26, f1 = (xe - x) / v, y1 = y + vy * f1 + G2 * f1 * f1 / 2; S.tr[1].push({ t0: T2 - f0, t1: T2 + f1 + 0.72, K: [[T2 - f0, x - v * f0, y0, v, vy - G2 * f0], [T2, x, y, v, vy], [T2 + f1, xe, y1, v, vy + G2 * f1], [T2 + f1 + 0.16, xe + 80, q.y + 18, 420, 330], [T2 + f1 + 0.6, xe + 200, q.y + 230, 220, 480]], W: z => (z > orcEdge(q.y) + 8 ? q.y + 6 : 999), f: 1, ro: 0.25, y: q.y }); S.r[1] = orcDown(0.12, 0.8, 4).concat(orcUp(T2 + f1 + 0.74, -20)); S.t2 = T2; S.t2e = T2 + f1; }
  orcSet(F, a, [sfkB(a, T1, p, { wt: 14, str: 0.98, big: true, orcA: 0 }), sfkB(a, T2, q, { wt: 9, str: 0.74, big: true, orcA: 1 })], S, Math.max(T1 + 1.3, S.t2e + 0.74) + 0.86);
}
// THROUGH THE TOP. bg: when everything in it happens. ri the sea starts to stand up, up it's as high as it goes, bu he comes out of it, cr it breaks on you, dr the boat comes down
function orcTopPlan(F, a) {
  const u = a.actor, W = orcTwo(F, a), [g1, g2] = jgBeat(F, a, ORC_BT.orcTop), R = sfkRow(F), bu = 4.5, T1 = bu + 0.56, T2 = T1 + g1, T3 = T2 + 0.68, T4 = T3 + g2, p = W[0], q = W[1], S = { tr: [[], []], r: [orcDown(0.1, 1, -6).concat(orcUp(T4 + 0.8, 34)), orcDown(0.24, 1, -4).concat(orcUp(T4 + 1.02, 28))], rk: [], W, bg: { ri: 1.3, up: 3.5, bu, b2: T2 - 0.5, T1, T2, T3, T4, cx: R.cx, cy: R.cy, x0: R.x0, x1: R.x1, y0: Math.min(...R.H.map(h => h.y)) } };
  // inn: when its nose comes out of the wave, and where. Everything behind that is still in it, and dark. zf: how far off it is, by how small it is
  // he swims down it on the right, turns, and comes out through the top of it, and down over one of you to the left
  { const x = p.x + 8, y = p.y - 34, B = [540, 134]; S.tr[0].push({ t0: 2.1, t1: T1 + 0.95, K: [[2.1, 604, 134, -110, 12], [2.8, 520, 136, -122, 24], [3.45, 440, 172, -110, 70], [3.86, 440, 214, 70, 50], [4.22, 528, 204, 190, -150], [bu, B[0], B[1], -250, -330], [bu + 0.2, 466, 98, -430, 0], [T1, x, y, -560, 400], [T1 + 0.09, x - 46, p.y - 16, -540, 40], [T1 + 0.9, x - 480, p.y - 14, -560, 0]], W: () => 999, f: -1, ro: 0.4, y: p.y, inn: bu, at: B, n: [-0.57, -0.82], zf: z => 0.34 + 0.66 * smooth(clamp((z - 2.1) / 2.1, 0, 1)), T: 'g', more: 1.25 }); }
  // she goes round behind you, inside it, and comes out on the left
  { const x = q.x - 4, y = q.y - 38, b = T2 - 0.5, B = [Math.max(26, q.x - 178), 94]; S.tr[1].push({ t0: 2.3, t1: T2 + 1.0, K: [[2.3, 540, 142, -100, 0], [3.0, 446, 138, -128, 0], [3.7, 344, 138, -132, 0], [4.4, 246, 136, -130, 0], [b - 0.42, B[0] + 6, 138, -170, 40], [b - 0.2, B[0] - 26, 140, 20, -110], [b, B[0], B[1], 250, -250], [b + 0.17, B[0] + 62, 72, 420, 0], [T2, x, y, 600, 300], [T2 + 0.14, x + 86, q.y - 20, 620, 20], [T2 + 1.0, x + 640, q.y - 40, 650, -40]], W: () => 999, f: 1, ro: 0.36, y: q.y, inn: b, at: B, n: [0.7, -0.7], zf: z => 0.34 + 0.66 * smooth(clamp((z - 2.3) / (b - 2.3), 0, 1)), T: 'g', more: 1.2, back: true }); }
  orcSet(F, a, [sfkB(a, T1, p, { wt: 12, str: 0.54, big: true, orcA: 0 }), sfkB(a, T2, q, { wt: 10, str: 0.5, big: true, orcA: 1 })].concat(rfeAll(F, a, T3, { wt: 13, str: 0.42, orcC: true }), rfeAll(F, a, T4, { wt: 17, str: 0.92, orcW: true, orcD: true })), S, T4 + 1.9);
}
// how much of it is up yet, at x: 0 there's only the sea, 1 all of it. It starts a long way out, under the light
const orcUpK = (B, x, s) => smooth(clamp((s - B.ri - Math.abs(x - 500) / 900) / (B.up - B.ri - 0.35), 0, 1));
// where the top of it is, at x. Under that it's all water. dg: how far over the picture is, so the top of it stays in the picture (and level) while the boat goes up it
function orcCrest(B, x, s, dg = 0) {
  const lo = 168 + 3 * Math.sin(x * 0.03), r = orcUpK(B, x, s), d = (x - 500) / 500, c = 26 * smooth(clamp((s - B.up) / (B.T3 - B.up), 0, 1)), wv = 4 * Math.sin(x / 41 + s * 1.5) + 2.6 * Math.sin(x / 15 - s * 2.3) + 1.6 * Math.sin(x / 6.3 + s * 3.7), Y = 40 + (d < 0 ? 48 : 260) * d * d + c + wv, a = dg * D2R, k = 1 + 0.0122 * Math.abs(dg); if (r <= 0.001) return 999; let y = lerp(lo, 336 + ((Y - 336) / k - (x - 236) * Math.sin(a)) / Math.cos(a), r);
  // and it goes by underneath, from the front of the boat to the back
  const g = clamp((s - B.T3 + 0.12) / 0.6 - (640 - x) / 1500, 0, 1); if (g > 0) y += 430 * g * g; return y;
}
// how far over the boat is, degrees. Less is bow up
function orcHeel(B, s) {
  if (s < B.ri) return 0; const up = smooth(clamp((s - B.ri - 0.4) / (B.bu - B.ri - 0.6), 0, 1)), w = 0.7 * Math.sin((s - B.ri) * 2.3) * up; if (s < B.T3) return -11.5 * up + w * (1 - clamp((s - B.T3 + 0.5) / 0.5, 0, 1)); const k = clamp((s - B.T3) / (B.T4 - 0.02 - B.T3), 0, 1); if (s < B.T4 - 0.02) return lerp(-11.5, 9, k * k * (1.35 - 0.35 * k)); const e = s - B.T4 + 0.02; return 9 * Math.exp(-e * 2.3) * Math.cos(e * 7.4);
}
// how far everybody's feet are off the boards while it drops
const orcLight = (B, s) => { const a = B.T3 + 0.22, b = B.T4 + 0.02, k = clamp((s - a) / (b - a), 0, 1); return k <= 0 || k >= 1 ? 0 : 23 * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.86)), 0.8); };
// ---------------------------------------------------------------- off the boat
function orcIn(F, h, by) { if (!h || h.down || h.orcSea || h.side !== 'hero' || F.over) return false; const no = new Set(F.units.filter(q => q.orcSea).map(q => q.orcSea.n)), n = [0, 1, 2, 3, 4].find(i => !no.has(i)); h.orcSea = { t: F.t, by: by ? by.id : -1, n }; h.orcDue = null; h.off = true; h.skip = h.skip || true; h.brace = false; fightEmit(F, 'orcIn', { unit: h, by }); return true; }
// why: 'climb' (their turn went on it), 'pull' (a friend), 'end'. keep: they still lose the turn
function orcOut(F, h, why, by, keep) { const w = h && h.orcSea; if (!w) return false; h.orcSea = null; h.off = false; if (!keep && why !== 'climb') h.skip = false; fightEmit(F, 'orcOut', { unit: h, why, by: by || null, was: w }); return true; }
const orcCan = (F, u) => (F && u && u.side === 'hero' && !u.down && !u.orcSea && F.phase === 'menu' && F.turn === u && !F.over && !F.script && u.orcPd !== F.stats.turns ? F.units.filter(h => h.orcSea && !h.down && h !== u).sort((p, q) => p.next - q.next)[0] || null : null);
function orcPull(F) { const u = F.turn, h = orcCan(F, u); if (!h) return false; u.orcPd = F.stats.turns; F.inputs.push([F.t, 'orcPull', h.id]); return orcOut(F, h, 'pull', u); }
// ---------------------------------------------------------------- what they know
const orcM = (name, prep, o) => Object.assign({ name, who: 'orcas', ranged: true, carryAll: true, delay: 1, camTall: 210, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { orcWave: orcM('The Wave', orcWavePlan, RFE_ROW), orcTail: orcM('Tail', orcTailPlan, { delay: 1.05 }), orcAcross: orcM('Across', orcAcrossPlan, RFE_ROW), orcTop: orcM('Through the Top', orcTopPlan, Object.assign({ delay: 1.15 }, RFE_ROW)) });
KITS.orcas = { name: 'The Orcas', art: 'orcas', hp: 1860, stats: { str: 74, mag: 30, def: 20, res: 18, spd: 33, eva: 0 }, stagger: 46, weak: ['fire'], resist: ['water'], pickY: 34, moves: ['orcWave', 'orcTail', 'orcAcross', 'orcTop'],
  ai: (F, u) => { const m = u.mem; if (!m.n) return sfkSay(u, 'orcWave'); if (m.n >= 3 && sfkAgo(u, 'orcTop') > 4) return sfkSay(u, 'orcTop'); return sfkPick(F, u, [['orcWave', 1.1], ['orcTail', 1], ['orcAcross', 1]]); } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (orcIs(u) && u.x < 476) u.x = 476;          // (with a neighbour they were put so near that her nose was on the deck)
    for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero' || h.orcSea) { if (h.orcSea) { h.off = false; h.skip = false; } h.orcSea = null; h.orcDue = null; h.orcPd = -1; } return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const his = a && b && orcIs(a.actor) && b.def && b.grade && !b.orcSeen, h = his ? b.tgt || a.target : null; if (his) b.orcSeen = true; const r = fr0.apply(this, arguments); if (!his || !h) return r;
    if (b.def.orcW && b.grade !== 'clean' && b.grade !== 'good' && !(b.key === 'dodge' && b.grade !== 'miss') && !h.down) h.orcDue = a;
    // (in they go once this move has nothing more for them)
    for (const q of F.units) if (q.orcDue === a && (q.down || !a.blows.some(z => !z.grade && (z.tgt || a.target) === q))) { q.orcDue = null; if (!q.down && !a.actor.down) orcIn(F, q, a.actor); } return r;
  };
  // their turn comes, and it goes on climbing out
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const u = turnPick(F), was = u && u.orcSea; if (was) u.skip = u.skip || true; const r = nt0.apply(this, arguments); if (was && u.orcSea && !F.over) { if (u.down) orcOut(F, u, 'end'); else { orcOut(F, u, 'climb'); if (F.phase === 'gap') F.gapT = Math.max(F.gapT, F.t + 1.25); } } return r;
  };
  // nobody left on the boat to go for: they're all back on it first
  const fs0 = fightStart; fightStart = function (F, u) { if (u && u.side === 'enemy') { const L = F.units.filter(h => h.side === 'hero' && !h.down); if (L.length && L.every(h => h.orcSea)) for (const h of L) orcOut(F, h, 'end', null, true); } return fs0.apply(this, arguments); };
  // it's over, or there's nobody in the water to keep them there
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); if (F && F.units.some(h => h.orcSea || h.orcDue)) { const live = F.units.some(orcIs) ? F.units.some(q => orcIs(q) && !q.down) : true; for (const h of F.units) { if (h.orcDue && h.orcDue !== F.act && h.orcDue !== F.lastAct) h.orcDue = null; if (h.orcSea && (h.down || F.over || !live)) orcOut(F, h, 'end'); } } return r; };
}
{ const load = () => {
  if (typeof RFE_KINDS !== 'undefined') RFE_KINDS.add('orcas'); sfkFights('orcas', 'The Orcas', { x: 500 }); for (const e of ['', 'Act']) if (FIGHTS['orcas' + e]) FIGHTS['orcas' + e] = Object.assign({}, FIGHTS['orcas' + e], { field: 'fleet', act: 1, area: 6 });
  SFK_STAT.push((F, u, add) => { if (u.orcSea) add('orcSea'); });
  // whoever plays by themselves pulls them out first. It's free
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { if (orcCan(F, F.turn)) orcPull(F); return ac0.apply(this, arguments); }; }
  if (typeof botChoose === 'function') { const bc0 = botChoose; botChoose = function (B) { if (B && B.F && orcCan(B.F, B.F.turn)) orcPull(B.F); return bc0.apply(this, arguments); }; }
  sfkGloss([
    { id: 'orcSea', name: 'Off the boat', icon: 'orcSea', short: 'In the water. Loses the next turn climbing back. An ally can pull them out first.', full: 'This fighter missed a block on a wave and is in the water. No one can aim at them there, and their next turn is spent climbing back. On any ally\'s turn, press C to pull them out. This does not use the ally\'s turn, and the fighter keeps theirs. Each ally can pull out one fighter a turn.' },
  ]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
