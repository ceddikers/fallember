'use strict';
// THE TIGER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with tgr.
//
// A real one: bones and joints with the muscles run together over them (a6Sculpt, a6-kit.js), its stripes laid along each part of it. It's drawn facing right.
//   h hp   how high its chest and its hips are · ln how far apart · ar its back arched · nk nl its neck, up from level, and how far out · hd its head, nose down · jw its jaw · ea its ears back · ey its eyes open
//   fn ff hn hf   its feet (near front, far front, near hind, far hind): x from its chest or its hips, y off the ground, a the wrist (0 flat, more: hanging, less: reaching)
//   sn sf   its shoulder blades, up · t0 t1 t2 its tail: which way it starts, how it bends, and how the end of it does · wa rn how much it's walking, or running (its feet look after themselves) · pw: its near front foot does what the pose says all the same · gh: how much of it's gone, all but its stripes · up: the whole of it off the ground
const TGR_OR = ['#2c0e0c', '#5a2010', '#964016', '#d06c20', '#f0983c', '#ffc878', '#fff0c0'].map(PK), TGR_WT = ['#4c4860', '#7c7890', '#b4b0bc', '#e8e4e4', '#ffffff'].map(PK), TGR_BL = ['#030308', '#0a080e', '#181218', '#2c2226'].map(PK);
const TGR_L = { ua: 24, fa: 27, mc: 10.8, th: 27, sh: 30, mt: 17 }, TGR_HK = 1.16;
const tgrTurn = (x, y, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: x * c - y * s, y: x * s + y * c }; }, tgrMid = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// the joint between A and B, l1 and l2 from them. sg: which way it bends. Out of reach, and B comes nearer
function tgrBend(A, B, l1, l2, sg) { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, D = clamp(d, Math.abs(l1 - l2) + 1, (l1 + l2) * 0.997), ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * sg; return { J: { x: A.x + ux * a - uy * h, y: A.y + uy * a + ux * h }, B: { x: A.x + ux * D, y: A.y + uy * D } }; }

// ================================================================ ITS STRIPES. Painted once, along each part of it
// the body: 4 dots to a unit of the approved drawing (tools/area6looks/tiger.js), u 0 behind its hips, 1 at its chest
let TGR_M = null;
function tgrMasks() {
  if (TGR_M) return TGR_M; const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); }, take = (g, w, h) => { const D = g.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] > 120 ? 1 : 0; return M; };
  const st = (g, P, w) => { const S = a5Sp(P.map(([x, y]) => ({ x, y })), 12, true), n = S.length - 1; for (let i = 0; i <= n; i++) { const z = i / n, r = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(z, 0.001, 0.999), 0.62)), 0.75); g.beginPath(); g.arc(S[i].x, S[i].y, Math.max(0.3, r), 0, TAU); g.fill(); } };
  // x: 0 to 108 from behind the hips to the front of the chest. y: -17 its back, 17 its belly
  const B = cv(432, 144); B.fillStyle = '#fff'; B.setTransform(4, 0, 0, 4, 0, 72);
  for (const [P, w] of [[[[3, -14], [0, -3], [7, 8]], 1.9], [[[11, -18], [6, -4], [13, 10]], 2.1], [[[15, -18], [12, -9], [14, -1]], 1.1], [[[21, -18], [16, -5], [22, 9]], 2.1], [[[27, -18], [24, -10], [26, -4]], 1.3], [[[34, -18], [29, -7], [33, 2], [31, 11]], 2.2], [[[37, -18], [34.5, -9], [36.6, 0]], 1], [[[44, -18], [40, -9], [44, -1]], 1.7], [[[52, -18], [46.6, -5], [50, 5], [48, 13]], 2.2], [[[55, -18], [51.4, -8], [54, 2]], 1.1], [[[61, -18], [58, -9], [60, -3]], 1.5], [[[68, -18], [63, -5], [67, 9]], 2.1], [[[75, -18], [71, -8], [74, 0]], 1.6], [[[82, -18], [78.4, -6], [82, 4], [80, 11]], 2], [[[85.6, -18], [83, -9], [85.4, -1]], 1], [[[92, -18], [89, -8], [92, 1]], 1.6], [[[99, -18], [96, -7], [100, 5]], 1.7], [[[27, 17], [25, 12], [28, 7]], 1.2], [[[41, 17], [38, 11], [42, 3]], 1.4], [[[58, 17], [56, 12], [59, 7]], 1.2], [[[74, 17], [71, 11], [74, 5]], 1.3]]) st(B, P, w);
  const H = cv(300, 180); H.fillStyle = '#fff'; H.setTransform(4, 0, 0, 4, -140, 160);          // the head, in the drawing's own numbers: x 35 to 110, y -40 to 5
  for (const [P, w] of [[[[54, -7], [49, -4], [47, 3]], 1.5], [[[55, -12], [49, -12], [43, -7]], 1.4], [[[50, -30], [54, -27], [57, -23]], 1.1], [[[47, -25], [53, -25.4], [59, -24]], 1], [[[46, -20], [51, -21.4], [55, -20.6]], 1.1], [[[58, -16.4], [52, -16.4], [46, -13]], 1.2], [[[63, -20], [66, -16], [68, -12]], 0.7]]) st(H, P, w);
  return (TGR_M = { B: take(B.canvas.getContext('2d'), 432, 144), H: take(H.canvas.getContext('2d'), 300, 180) });
}
// on its legs they go round: [how far down the leg, from v, to v, how thick, how slanted]
const TGR_HB = [[1, -0.7, 0.5, 1.5, 9, 5], [8, -1, 0.1, 1.2, 8, 3], [11, 0.2, 1, 1.3, 7, 0], [15, -0.8, 0.4, 1.7, 9, 5], [21, -1, -0.2, 1.2, 6, 2], [24, -0.1, 0.9, 1.4, 8, 4], [30, -1, 0.2, 1.2, 5, 2], [36, -0.4, 1, 1.4, 4, 2], [44, -1, 0.1, 1.1, 3, 0], [51, -0.2, 1, 1.2, 2, 0], [62, -1, 0.1, 1, 0, 0]], TGR_FB = [[6, -0.9, -0.1, 1.3, 7, 2], [14, -0.2, 0.9, 1.3, 7, 3], [22, -1, 0, 1, 4, 0], [30, 0.1, 1, 1.3, 4, 2], [38, -1, 0.1, 0.9, 2, 0], [45, 0, 1, 1.1, 1, 0], [55, 0.2, 1, 0.9, 0, 0]];
const tgrBands = (L, u, v) => { for (let i = 0; i < L.length; i++) { const Q = L[i], a = Q[1], b = Q[2]; if (v < a || v > b) continue; const s = Q[0], w = Q[3], k = Q[4], c = Q[5], e = Math.min(v - a, b - v) + (a <= -1 || b >= 1 ? 0.2 : 0), z = v - (a + b) / 2, d = Math.abs(u - s - k * z + (c || 0) * z * z); if (d < w * Math.min(1, 0.25 + e * 2.4)) return true; } return false; };

// ================================================================ ITS FEET WHEN IT'S ON ITS WAY. d: how far it's come
const TGR_WL = 66, TGR_RL = 196;
function tgrWalkFoot(q) { q -= Math.floor(q); const A = TGR_WL * 0.34; if (q < 0.68) return { x: lerp(A, -A, q / 0.68), y: 0, a: q > 0.56 ? 40 * (q - 0.56) / 0.12 : 0, s: Math.sin(Math.PI * clamp((q - 0.1) / 0.62, 0, 1)) }; const k = (q - 0.68) / 0.32; return { x: lerp(-A, A, smooth(k)), y: 9 * Math.sin(Math.PI * Math.pow(k, 0.8)), a: 40 * (1 - k) + 26 * Math.sin(Math.PI * k), s: 0 }; }
// a stride at full run: gathered, its hind feet down, stretched out in the air, its front feet down
function tgrRunFoot(q, hind) { q -= Math.floor(q); const S = hind ? [0.08, 0.36, 40, -44] : [0.6, 0.86, 38, -36], n = S[1] - S[0]; if (q >= S[0] && q < S[1]) { const k = (q - S[0]) / n; return { x: lerp(S[2], S[3], k), y: 0, a: k > 0.7 ? 60 * (k - 0.7) / 0.3 : -14 * (1 - k) }; } let k = (q - S[1]) / (1 - n); if (k < 0) k += 1 / (1 - n); const e = k < 0.24 ? -0.1 * Math.sin(Math.PI * k / 0.24) : smooth((k - 0.24) / 0.76); return { x: lerp(S[3], S[2], e), y: (hind ? 17 : 21) * Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.02)), 0.8), a: k < 0.4 ? 60 + 40 * Math.sin(Math.PI * k / 0.4) : lerp(60, -26, (k - 0.4) / 0.6) }; }
function tgrGait(p, d) {
  if (!(p.wa > 0.01) && !(p.rn > 0.01)) return p; const o = Object.assign({}, p), mix = (n, F, k) => { o[n + 'x'] = lerp(o[n + 'x'], F.x, k); o[n + 'y'] = lerp(o[n + 'y'], F.y, k); o[n + 'a'] = lerp(o[n + 'a'], F.a, k); };
  const free = 1 - clamp(p.pw || 0, 0, 1); if (p.wa > 0.01) { const f = d / TGR_WL, k = p.wa, A = tgrWalkFoot(f + 0.25), B = tgrWalkFoot(f + 0.75); mix('fn', A, k * free); mix('ff', B, k); mix('hn', tgrWalkFoot(f), k); mix('hf', tgrWalkFoot(f + 0.5), k); o.sn = lerp(o.sn, A.s, k); o.sf = lerp(o.sf, B.s, k); o.h += 1.2 * Math.sin(f * TAU * 2) * k; o.hp += 1.4 * Math.sin(f * TAU * 2 + 1.6) * k; }
  if (p.rn > 0.01) { const f = d / TGR_RL, k = p.rn, q = f - Math.floor(f), w = Math.cos(q * TAU); mix('hn', tgrRunFoot(f, 1), k); mix('hf', tgrRunFoot(f + 0.07, 1), k); mix('fn', tgrRunFoot(f, 0), k * free); mix('ff', tgrRunFoot(f + 0.09, 0), k); o.ln = lerp(o.ln, 67 - 9 * w, k); o.ar = lerp(o.ar, 4 + 7 * w, k); o.h += 6 * Math.sin((q - 0.12) * TAU) * k; o.hp -= 5 * Math.sin((q - 0.02) * TAU) * k; o.nk -= 6 * Math.sin((q - 0.12) * TAU) * k; o.hd += 5 * Math.sin((q - 0.12) * TAU) * k; o.t0 += 10 * Math.sin((q + 0.2) * TAU) * k; o.t2 += 16 * Math.sin((q + 0.02) * TAU) * k; }
  return o;
}

// ================================================================ WHERE EVERYTHING IS
function tgrRig(p) {
  const P = { x: p.bx - p.ln, y: -p.hp }, C = { x: p.bx, y: -p.h }, M = { x: (P.x + C.x) / 2, y: (P.y + C.y) / 2 - p.ar }, up = p.up || 0, foot = (x, y) => ({ x, y: Math.min(0, -y) });
  const fore = (n, S, sc) => { const F = foot(C.x + p[n + 'x'], p[n + 'y']), a = p[n + 'a'], w = tgrTurn(3.6, 10.2, a), s = { x: S.x, y: S.y - 5 * sc }, J = tgrBend(s, { x: F.x - w.x, y: F.y - 4 - w.y }, TGR_L.ua, TGR_L.fa, 1), f = { x: J.B.x + w.x, y: J.B.y + w.y }, t = tgrTurn(7.6, 1.2, a * 0.8); J.J.y = Math.min(J.J.y, -5); return { S: s, E: J.J, W: J.B, F: f, T: { x: f.x + t.x, y: f.y + t.y } }; };
  const hind = (n, H) => { const F = foot(P.x + p[n + 'x'], p[n + 'y']), a = p[n + 'a'], w = tgrTurn(8.6, 15, a), J = tgrBend(H, { x: F.x - w.x, y: F.y - 4 - w.y }, TGR_L.th, TGR_L.sh, -1), f = { x: J.B.x + w.x, y: J.B.y + w.y }, t = tgrTurn(8, 1.4, a * 0.6); J.J.y = Math.min(J.J.y, -6); return { S: H, E: J.J, W: J.B, F: f, T: { x: f.x + t.x, y: f.y + t.y } }; };
  const N = { x: C.x + 9, y: C.y - 8 - 2 * (p.sn + p.sf) }, na = p.nk * D2R, B = { x: N.x + Math.cos(na) * 21 * p.nl, y: N.y - Math.sin(na) * 21 * p.nl }, q = (x, y) => { const t = tgrTurn((x - 47) * TGR_HK, (y + 17) * TGR_HK, p.hd); return { x: B.x + t.x, y: B.y + t.y }; };
  const T = [{ x: P.x - 11, y: P.y - 5 }]; { let a = 180 + p.t0; for (let i = 0; i < 6; i++) { const l = [13, 13, 13, 12, 11, 9][i]; T.push({ x: T[i].x + Math.cos(a * D2R) * l, y: T[i].y + Math.sin(a * D2R) * l }); a += i < 2 ? p.t1 : p.t2; } }
  return { P, C, M, N, B, q, hd: p.hd, FN: fore('fn', { x: C.x + 1, y: C.y + 2 }, p.sn), FF: fore('ff', { x: C.x + 5, y: C.y + 3 }, p.sf), HN: hind('hn', { x: P.x, y: P.y + 1 }), HF: hind('hf', { x: P.x + 4, y: P.y + 2 }), T, up };
}
const tgrNo = { v: 0 };
function tgrBody(p) {
  const M0 = tgrMasks(), G = tgrRig(p), { P, C, M, N, B, q, FN, FF, HN, HF, T } = G, L1 = tgrMid(P, M, 0.62), L2 = tgrMid(M, C, 0.42), jw = clamp(p.jw || 0, 0, 1), hm = L => L.map(([a, b, c, d, r, s, z]) => { const A = q(a, b), D = q(c, d); return [A.x, A.y, D.x, D.y, r * TGR_HK, s * TGR_HK, z || 0]; });
  const leg = (K, R, z, tone, o) => ({ m: [...o.x, [K.S.x, K.S.y, K.E.x, K.E.y, R[0], R[1], 0, 0, o.l[0]], [K.E.x, K.E.y, K.W.x, K.W.y, R[2], R[3], 0, o.l[0], o.l[1]], [K.W.x, K.W.y, K.F.x, K.F.y, R[3], R[4], 0, o.l[1], o.l[2]], [K.F.x, K.F.y, K.T.x, K.T.y, R[5], R[6], 0, o.l[2], o.l[2] + 8]], z, tone, k: 5, hair: o.h, len: 3, fur: 1, tuft: 1 }), fl = [24, 51, 62], hl = [27, 57, 74];
  const g = [
    leg(HF, [13, 7.8, 7.4, 4.6, 4.8, 5.2, 4.4], -13, -0.13, { x: [], l: hl, h: 14 }), leg(FF, [11, 8.6, 8.2, 5.8, 5.6, 6.2, 5], -11, -0.12, { x: [], l: fl, h: 12 }),
    { m: T.slice(1).map((b, i) => [T[i].x, T[i].y, b.x, b.y, lerp(5.8, 4, i / 6), lerp(5.8, 4, (i + 1) / 6), 0, i / 6, (i + 1) / 6]), z: -5, k: 4, hair: 26, len: 5, fur: 1, tuft: 2 },
    // its trunk: hips, loin, ribs, the shoulder blades going up and down under the skin, and the bottom of its chest
    { m: [[P.x - 2, P.y, L1.x, L1.y, 15.6, 14.4, 0, 0.13, 0.42], [L1.x, L1.y, L2.x, L2.y, 14.4, 16.6, 0, 0.42, 0.68], [L2.x, L2.y, C.x + 6, C.y + 1, 16.6, 15.8, 0, 0.68, 0.97], [C.x - 10, C.y - 8 - 5 * p.sn, C.x + 2, C.y - 9 - 4 * p.sn, 7.4, 7, 2, 0.8, 0.93, -0.55, 0.42], [L2.x - 4, L2.y + 5, C.x + 5, C.y + 6, 12, 11.4, 0, 0.66, 0.96, 0.36, 0.64]], z: 0, k: 6, hair: 84, len: 5, fur: -1, tuft: 2 },
    { m: [[N.x - 6, N.y + 4, B.x, B.y + 1, 15.2, 12.8, 0, 0, 1], [C.x + 9, C.y + 2, B.x + 1, B.y + 6, 12, 8.8, 0, 0, 1, 0.45, 0.6]], z: 3, k: 7, hair: 40, len: 6, fur: -1, tuft: 3 },
    leg(HN, [15.4, 8.8, 8.4, 5, 4.9, 5.7, 4.8], 5, 0, { x: [[P.x - 7, P.y + 4, lerp(HN.E.x, HN.W.x, 0.42), lerp(HN.E.y, HN.W.y, 0.42), 11, 5.6, -1, 2, 40, 0.42, 0.58]], l: hl, h: 34 }), leg(FN, [13.4, 10, 9.2, 6.4, 6, 6.8, 5.6], 8 + 8 * smooth(clamp((p.fny - 34) / 22, 0, 1)), 0, { x: [], l: fl, h: 30 }),
    { m: hm([[50, -18, 57, -18, 11.8, 11], [45, -10, 49, -6, 10, 9], [61, -13, 70, -10.6, 8, 6.4], [57, -22, 62, -20, 5, 4.4, 5]]), z: 11, k: 4.6, hair: 0 },
  ], hdG = 7, wob = (x, y) => 0.14 * (hash2(x * 14 | 0, y * 5 | 0, 41) - 0.5), iq = (x, y) => { const t = tgrTurn(x - B.x, y - B.y, -p.hd); return [t.x / TGR_HK + 47, t.y / TGR_HK - 17]; };
  if (jw > 0.05) { const j = (x, y) => { const c = 21 * jw * D2R, dx = x - 53, dy = y + 5; return [53 + dx * Math.cos(c) - dy * Math.sin(c), -5 + dx * Math.sin(c) + dy * Math.cos(c)]; }, a = j(54, -5.4), b = j(66, -4.4); g.push({ m: hm([[...a, ...b, 5, 3.8]]), z: 10, k: 4 }); }
  // its ears: round, dark behind, a white spot on the back of each
  { const e = clamp(p.ea, 0, 1), a = lerp(0, -54, e), E = (x, y, l, r0, r1, z, tone) => { const o = q(x, y), t = tgrTurn(-1.4 * l / 6, -l, p.hd + a); return { m: [[o.x, o.y, o.x + t.x, o.y + t.y, r0, r1, 0, 0, 1]], z, k: 3, tone }; }; g.push(E(47.5, -26, 7.4, 6, 5.2, 9, 0), E(57.6, -27, 6, 4.8, 4, -1, -0.1)); }
  const n = g.length, eN = n - 2, eF = n - 1, jG = jw > 0.05 ? 8 : -1;
  a6Sculpt(g, TGR_OR, (u, v, id, x, y) => {
    if (id === 3) { const X = Math.round(u * 432), Y = Math.round((clamp(v, -1.05, 1.05) * 17 + 18) * 4); if (X >= 0 && X < 432 && Y >= 0 && Y < 144 && M0.B[Y * 432 + X]) return TGR_BL; return v + wob(u * 6, v) > 0.64 + (u > 0.9 ? -0.4 * (u - 0.9) / 0.1 : 0) ? TGR_WT : null; }
    if (id === 4) { const s = Math.sin((u * 2.5 + 0.12 * v + 0.35) * TAU); if (v < 0.42 && s > 0.62 + 0.5 * Math.max(0, v)) return TGR_BL; return v + wob(u, v) > 0.5 ? TGR_WT : null; }
    if (id === 0 || id === 5) { if (tgrBands(TGR_HB, u, v)) return TGR_BL; return (u > 32 && v + wob(u / 20, v) > 0.42) || (u < 26 && v + wob(u / 20, v) < -0.74) || u - 3 * v > 76 ? TGR_WT : null; }
    if (id === 1 || id === 6) { if (tgrBands(TGR_FB, u, v)) return TGR_BL; return (u > 8 && v + wob(u / 20, v) > 0.5) || u - 3 * v > 64 ? TGR_WT : null; }
    if (id === 2) { const k = u * 7.4 + 0.1 * v; return u > 0.93 || (k - Math.floor(k) < 0.42 && u > 0.12) ? TGR_BL : v > 0.35 ? TGR_WT : null; }
    if (id === eN) { return u > 0.55 && u < 1.0 && Math.abs(v) < 0.42 ? TGR_WT : TGR_BL; } if (id === eF) return Math.abs(v) < 0.5 && u > 0.1 ? TGR_WT : TGR_BL; if (id === jG) return TGR_WT;
    const [X, Y] = iq(x, y), a = Math.round((X - 35) * 4), b = Math.round((Y + 40) * 4); if (a >= 0 && a < 300 && b >= 0 && b < 180 && M0.H[b * 300 + a]) return TGR_BL; const w = 1.4 * (hash2(X | 0, Y | 0, 43) - 0.5), d = (c, e, r, k = 1) => Math.hypot(X - c, (Y - e) * k) < r + w; return d(68, -7.4, 6.4) || (Y > -6.6 + 1.2 * w - 0.3 * (X - 50) && X < 62) || d(59.6, -23.4, 3.4, 1.6) || d(60.6, -13, 3.6, 1.5) ? TGR_WT : null;
  }, { floor: -7 });
  tgrFace(p, G, jw); return G;
}
const TGR_EY = { open: ['kk......', '.kkkk...', 'wkaaykk.', '.kakyyk.', '..kaaykk', '..wkkk..'], half: ['........', '.kkkk...', 'wkkkkkk.', '.kakyyk.', '..kkkkkk', '..wwww..'], shut: ['........', '........', '.kk.....', '..kkkkk.', '...www..', '........'] }, TGR_NOSE = a5R(['#1c0a10', '#5c2c34', '#a8605c']), TGR_GUM = a5R(['#14040a', '#3c0c14', '#74202c', '#a84048']), TGR_IV = a5R(['#a8a090', '#ece4d0', '#ffffff']);
function tgrFace(p, G, jw) {
  const q = G.q; if (jw > 0.05) { const c = 21 * jw * D2R, j = (x, y) => { const dx = x - 53, dy = y + 5; return q(53 + dx * Math.cos(c) - dy * Math.sin(c), -5 + dx * Math.sin(c) + dy * Math.cos(c)); }; prPart(); prNoRim(); a5Mass([['p', [q(55, -5.6), q(64, -5.8), q(71, -5), j(67, -6), j(62, -6.4), j(55, -6)], 2, 0.4]], TGR_GUM, { grain: 0, amb: 0.1 }); prNoRim(); for (const [a, b] of [[q(70, -5), q(69.4, -5 + 5 * jw)], [q(66.6, -5), q(66.2, -5 + 2.4 * jw)], [j(64.6, -6), j(64, -6 - 4 * jw)], [j(61, -6.4), j(60.6, -6.4 - 2 * jw)]]) a5Mass([['c', a, b, 1.1, 0.3]], TGR_IV, { grain: 0, amb: 0.5 }); }
  a5Mass([['c', q(74, -13), q(75.6, -10.6), 2.2, 1.7]], TGR_NOSE, { grain: 0, amb: 0.2 });
  // (its eye, by hand: the lid slants down to the nose)
  { const e = q(61, -17.4), a = Math.round(e.x), b = Math.round(e.y), E = TGR_EY[p.ey > 0.66 ? 'open' : p.ey > 0.25 ? 'half' : 'shut'], K = { k: '#050408', a: '#ffb020', y: '#fff0a0', w: '#f4ece0' }; prPart(); prNoRim(); E.forEach((r, y) => [...r].forEach((c, x) => { if (K[c]) prDot({ x: a - 4 + x, y: b - 3 + y }, PK(K[c])); })); }
  // whiskers, and where they come out
  { const W = PK('#dcd8e4'); for (const [x, y, x1, y1] of [[68, -7.6, 60, -0.6], [69.6, -6.4, 65.6, 1.6]]) prLine(q(x, y), q(x1, y1 - 3 * p.ea), W, false); for (const [x, y] of [[68.6, -9.4], [70.4, -8.4], [68.4, -7]]) { const o = q(x, y); prDot({ x: Math.round(o.x), y: Math.round(o.y) }, TGR_BL[3]); } }
}
// between its toes
function tgrToes(K, a) { for (const x of [-0.8, 2.4]) { const o = tgrTurn(x, 1.2, a), e = tgrTurn(x + 0.4, 4.4, a), A = { x: K.T.x + o.x, y: K.T.y + o.y }; prPart(); prNoRim(); prLine(A, { x: A.x + e.x - o.x, y: A.y + e.y - o.y }, TGR_WT[0], false); } }
// claws, when they're out
function tgrClaws(K, a, n = 3) { for (let i = 0; i < n; i++) { const o = tgrTurn(4.4 - i * 0.5, 2.6 - i * 2.7, a), e = tgrTurn(9 - i * 0.6, 4.6 - i * 2.8, a); a5Mass([['c', { x: K.T.x + o.x, y: K.T.y + o.y }, { x: K.T.x + e.x, y: K.T.y + e.y }, 1.2, 0.4]], TGR_IV, { grain: 0, amb: 0.5 }); } }

// ================================================================ HOW IT STANDS
const TGR_B = Object.assign({}, EDG_STAND, { bx: 0, h: 56, hp: 58, ln: 67, ar: 1, nk: 16, nl: 1, hd: 8, jw: 0, ea: 0.1, ey: 1, fnx: 6, fny: 0, fna: 0, ffx: -8, ffy: 0, ffa: 0, hnx: -12, hny: 0, hna: 0, hfx: 6, hfy: 0, hfa: 0, sn: 0, sf: 0, t0: -30, t1: 14, t2: -18, wa: 0, rn: 0, pw: 0, gh: 0, up: 0, cl: 0, ph: 0, lean: 0, tip: 0, drop: 0 }), TGR_POSES = {};
{
  const W = (n, o, m) => { TGR_POSES[n] = Object.assign({}, TGR_B, m && TGR_POSES[m], o); };
  // low, its head level, one foot in front of the other. That's how it goes through the grass
  W('idle', { h: 42, hp: 49, nk: -4, hd: 2, ea: 0.25, fnx: 12, ffx: -14, hnx: -16, hfx: 8, sn: 0.8, sf: 0.2, t0: -12, t1: 8, t2: 10 });
  W('walk', { wa: 1 }, 'idle'); W('run', { h: 50, hp: 52, nk: 10, hd: 6, ea: 0.6, rn: 1, t0: -8, t1: -6, t2: 12 });
  // up on its feet, out where you can see it: ears back, not happy about it
  W('stand', { h: 56, hp: 57, nk: 6, hd: 12, ea: 0.8, fnx: 8, ffx: -6, hnx: -14, hfx: 8, t0: -34, t1: -10, t2: 24 }); W('guard', { h: 40, hp: 52, nk: 2, hd: 10, ea: 1, fnx: 16, ffx: 4, hnx: -14, hfx: 4, sn: 0.8, sf: 0.6, t0: -20, t1: -6, t2: 20 });
  // down before it jumps: chest on the ground, hips up over its hind feet
  W('crouch', { h: 27, hp: 36, ln: 60, ar: 2, nk: 2, hd: 4, ea: 0.5, fnx: 24, ffx: 12, hnx: 4, hfx: 14, hna: 14, hfa: 10, sn: 1, sf: 0.9, t0: 4, t1: -4, t2: 6 });
  // off its hind feet, in the air, and down on you
  W('off', { h: 66, hp: 42, ln: 74, ar: -3, nk: 14, hd: 6, ea: 0.6, fnx: 30, fny: 48, fna: 20, ffx: 24, ffy: 52, ffa: 30, hnx: -46, hny: 0, hna: 44, hfx: -40, hfy: 2, hfa: 50, t0: 10, t1: -4, t2: -4 });
  W('leap', { h: 60, hp: 56, ln: 74, ar: -1, nk: 14, hd: 8, ea: 0.8, fnx: 50, fny: 22, fna: -40, ffx: 50, ffy: 48, ffa: -46, hnx: -38, hny: 22, hna: 70, hfx: -30, hfy: 28, hfa: 74, t0: 12, t1: 10, t2: 14, cl: 1 }); W('leapj', { jw: 1, nk: 30, hd: -6, ar: -4, fnx: 44, fny: 10, fna: -34, ffx: 57, ffy: 27, ffa: -40 }, 'leap');
  W('pounce', { h: 44, hp: 60, ln: 66, ar: 6, nk: -6, hd: 26, ea: 0.9, fnx: 42, fny: 4, fna: -18, ffx: 36, ffy: 8, ffa: -14, hnx: -20, hny: 34, hna: 60, hfx: -10, hfy: 38, hfa: 60, t0: 24, t1: 6, t2: 10, cl: 1 });
  W('land', { h: 34, hp: 52, ln: 58, ar: 9, nk: 2, hd: 22, ea: 0.9, fnx: 24, ffx: 14, hnx: 20, hny: 0, hfx: 30, hfy: 0, sn: 1, sf: 1, t0: 26, t1: -6, t2: 8 });
  // a paw, back and across
  W('pawA', { h: 62, hp: 50, ln: 62, ar: 3, nk: 10, hd: 18, ea: 1, fnx: 37, fny: 70, fna: -6, ffx: 6, hnx: -4, hfx: 14, t0: -20, t1: -12, t2: 18, cl: 1 }); W('pawB', { h: 42, hp: 48, ln: 70, ar: 0, nk: 0, hd: 24, ea: 1, fnx: 48, fny: 20, fna: -20, ffx: 2, hnx: -26, hfx: 2, t0: 10, t1: 10, t2: 16, cl: 1 }); W('pawC', { h: 40, hp: 48, ln: 68, nk: -10, hd: 26, ea: 1, fnx: 38, fny: 2, fna: 10, ffx: 0, hnx: -24, hfx: 2, t0: 8, t1: 16, t2: 10, cl: 1 }, 'pawB');
  // at a run, and over somebody: a paw up, in, and through
  W('swA', { pw: 1, h: 54, hd: 16, ea: 1, fnx: 32, fny: 64, fna: -12, cl: 1 }, 'run'); W('swB', { pw: 1, h: 49, hd: 20, ea: 1, fnx: 50, fny: 25, fna: -18, cl: 1 }, 'run'); W('swC', { pw: 1, h: 47, hd: 18, ea: 1, fnx: 34, fny: 4, fna: 30, cl: 1 }, 'run');
  W('leapA', { h: 62, nk: 12, hd: 16, fnx: 34, fny: 82, fna: -14, ffx: 40, ffy: 40, ffa: 10 }, 'leap'); W('leapB', { h: 57, nk: 4, hd: 20, fnx: 50, fny: 27, fna: -22, ffx: 30, ffy: 34, ffa: 30 }, 'leap'); W('leapC', { h: 54, nk: 2, hd: 18, fnx: 34, fny: 8, fna: 10, ffx: 42, ffy: 24, ffa: -10 }, 'leap');
  W('offj', { jw: 0.7, hd: -2 }, 'off'); W('pouncej', { jw: 1, nk: 12, hd: 10 }, 'pounce');
  // down in the grass. All there is of it's the stripes
  W('hide', { h: 28, hp: 34, ln: 63, nk: -6, hd: 4, ea: 0.8, fnx: 22, ffx: 8, hnx: 4, hna: 12, hfx: 14, hfa: 8, sn: 0.8, sf: 0.4, t0: -6, t1: 2, t2: 4, gh: 1 }); W('creep', { wa: 1, hna: 0, hfa: 0 }, 'hide'); W('slink', { rn: 0.75, h: 34, hp: 38, ea: 1 }, 'hide'); W('coil', { h: 25, hp: 37, gh: 0.3, t2: 22 }, 'crouch'); W('gone', { hid: 1 }, 'hide');
  // hit; worn out; and lying there looking at you
  W('hurt', { h: 52, hp: 40, ln: 60, ar: 6, nk: 34, hd: -14, ea: 1, ey: 0.4, fnx: 22, fny: 16, fna: 40, ffx: 8, hnx: 6, hna: 16, hfx: 16, hfa: 14, t0: -30, t1: -16, t2: 30 });
  W('daze', { h: 22, hp: 25, ln: 62, ar: 3, nk: -14, hd: 14, ea: 0.9, ey: 0.4, fnx: 36, ffx: 26, hnx: 18, hna: -58, hfx: 26, hfa: -58, sn: 0.8, sf: 0.6, t0: -14, t1: 6, t2: -6 }); W('lie', { h: 18, hp: 21, nk: -34, hd: 6, ey: 0, ea: 0.6, sn: 0.5, sf: 0.4, t0: -18, t1: 6, t2: -4 }, 'daze');
  // up on its hind legs with both its paws on you
  W('rear', { h: 80, hp: 47, ln: 46, ar: -3, nk: -2, hd: 26, ea: 1, fnx: 30, fny: 40, fna: 0, ffx: 34, ffy: 48, ffa: -6, hnx: -8, hfx: 10, hna: 6, t0: -34, t1: 4, t2: 20, cl: 1 }); W('rearA', { h: 84, hp: 48, ln: 44, fnx: 26, fny: 82, fna: -14, hd: 20 }, 'rear'); W('rearB', { h: 74, hp: 46, ln: 50, fnx: 36, fny: 22, fna: 4, hd: 30 }, 'rear'); W('look', { h: 53, hp: 56, nk: 20, hd: 6, ea: 0, fnx: 8, ffx: -8, hnx: -12, hfx: 6, t0: 10, t1: 4, t2: -26 });
}
function tgrPaint(p, st) {
  tgrMasks(); const v = st.a5V, S = v && v.tgr, d = S ? S.d : p.ph; let q = tgrGait(p, d); if (S && S.tl) q = Object.assign({}, q, { t0: q.t0 + S.tl[0], t1: q.t1 + S.tl[1], t2: q.t2 + S.tl[2] });
  prBegin(p.bx - 176, -124, p.bx + 104, 14); const G = tgrBody(q); tgrToes(G.HN, q.hna * 0.6); tgrToes(G.FN, q.fna * 0.8); if (p.cl > 0.5) { tgrClaws(G.FN, q.fna * 0.8); tgrClaws(G.FF, q.ffa * 0.8, 2); } if (p.gh > 0.02) tgrGhost(p.gh); if (v) v.tgrG = G;
}
// all of it that isn't a stripe (or an eye) goes: what's left is what you'd see of it in the grass
const TGR_KEEP = new Set([...TGR_BL, PK('#ffb020'), PK('#fff0a0'), PK('#050408')]);
function tgrGhost(k) { const { SW, w, h, col, id } = PR; for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) if (col[i] && !TGR_KEEP.has(col[i]) && hash2(x >> 1, y, 17) < k * 1.04) { col[i] = 0; id[i] = 0; } }

// ================================================================ wired to the stage
a6Art('tiger', 3, TGR_POSES, tgrPaint, { piv: 40, hitY: 44, hitX: -4, hz: 30, stride: 66, smooth: { hold: { h: 1.2, nk: 2, hd: 2 } },
  live(p, q, k) {
    // it watches you. It breathes, its shoulders shift, an ear turns, the end of its tail goes
    p.h += 0.9 * Math.sin(q * 1.7) * k; p.hp += 0.6 * Math.sin(q * 1.7 + 0.8) * k; p.sn += 0.3 * Math.sin(q * 0.8) * k; p.sf += 0.3 * Math.sin(q * 0.8 + 2.4) * k; p.nk += 1.6 * Math.sin(q * 0.5) * k;
    const c = ((q % 7.3) + 7.3) % 7.3, e = Math.max(0, 1 - Math.abs(c - 3.1) / 0.3) + 0.8 * Math.max(0, 1 - Math.abs(c - 5.6) / 0.24); p.ea += 0.55 * e * k; p.t2 += (12 * Math.sin(q * 1.1) + 22 * Math.sin(q * 5.2) * smooth(clamp(Math.sin(q * 0.62) * 2 - 0.6, 0, 1))) * k; p.t1 += 5 * Math.sin(q * 0.9 + 1) * k;
    const b = ((q % 4.7) + 4.7) % 4.7; if (b > 4.52) p.ey = Math.min(p.ey, b < 4.58 || b > 4.65 ? 0.5 : 0) * k + p.ey * (1 - k);
  },
  state(v, p, t, a) {
    const F = View.F, D = v.sfD || { d: 0, sp: 0 }, S = v.tgr && v.tgr.F === F ? v.tgr : (v.tgr = { F, t, d: 0, a: 0, b: 0, vy: 0, l: v.lift || 0 }), dt = clamp(t - S.t, 0, 0.06); S.t = t; S.d = D.d;
    // its tail's behind everything it does: it streams when it runs, goes up when it comes down
    if (dt > 0) { const vy = clamp(((v.lift || 0) - S.l) / dt, -500, 500); S.l = v.lift || 0; const k = 1 - Math.exp(-dt * 7); S.vy += (vy - S.vy) * k; S.a += (clamp(S.vy * 0.05, -26, 26) - S.a) * k; S.b += (S.a - S.b) * k; } S.tl = [-S.a, -S.b * 0.4, -S.b * 0.5];
    if (typeof tgrStand === 'function') tgrStand(v, p, t, a); if (D.sp > 170 || Math.abs(S.vy) > 90) v.st.a5T = -9;          // (painted every picture while it's quick)
  },
  art: { mass: 2.2, tall: 78, wide: 150, front: 30, camTall: 112, face: { x: 46, y: -52, size: 42 }, shoulder: () => ({ x: 8, y: -52 }), hurt: (h, p) => ({ nk: p.nk + 24, hd: p.hd - 14, ea: 1, ey: 0.3, h: p.h + 5, hp: p.hp - 6, ar: p.ar + 5, fny: p.fny + 9, fna: p.fna + 26, t0: p.t0 - 14, t2: p.t2 + 24, gh: 0, sn: 0.2 }) } });
