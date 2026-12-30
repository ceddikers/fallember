'use strict';
// THE FOGFANG, AGAIN (2026-12-28, docs/plan/90-areas-1-to-3-again.md). The user, after the Arena: "can you continue and go back to areas 1-3 and give
// those fights the same love? animations, vfx, naturalness etc". Same wolf, same rules: a real coat over real joints, no teeth, and what it fights with is
// the lake's fog, torn open where it bites, and the water standing between the flagstones. Loaded last. Its moves: js/foes/fogfang-moves.js, learn-moves.js (ffLull).

// ---------------------------------------------------------------- the skeleton (js/foes/fogfang.js ffJoints), with what the new poses need:
// nl a longer neck, rear the forelegs off the floor on their own (paws on somebody), arch the back up (or down), hop all four paws up, blade the shoulder blades up,
// bend the hindquarters thrown round toward us (degrees), sink how deep it is in the fog, tw the near ear turned back
const REFF_NEW = ['nl', 'rear', 'arch', 'hop', 'blade', 'bend', 'sink', 'tw', 'wet'];
for (const c of REFF_NEW) { if (FF_BASE[c] === undefined) FF_BASE[c] = 0; for (const k in FF_POSES) if (FF_POSES[k][c] === undefined) FF_POSES[k][c] = 0; }
function reFfJoints(p) {
  const S = FF.S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl), T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const away = Math.cos((p.yaw || 0) * D2R) < 0, go = clamp(p.go || 0, 0, 1), run = clamp(p.run || 0, 0, 1), air = clamp(p.air || 0, 0, 1), rear = Math.max(air, clamp(p.rear || 0, 0, 1)), hop = p.hop || 0;
  const ph = (away ? -1 : 1) * (p.gait || 0) * Math.PI, bob = go * (1 - air) * Math.abs(Math.sin(ph)) * lerp(0.6, 1.8, run);
  const rot = ((p.lean || 0) + go * run * (1 - air) * Math.sin(ph * 2 + 0.6) * 7) * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const hip = { x: -12 + (p.bx || 0), y: -24 + (p.crouch || 0) + bob - (p.lift || 0) - hop }, B = (x, y) => { const dx = x + 12, dy = y + 24; return { x: hip.x + dx * c - dy * s, y: hip.y + dx * s + dy * c }; };
  const N0 = B(10, -27), na = (p.neck || 0) * D2R, NL = 7.5 + (p.nl || 0), N1 = { x: N0.x + Math.cos(na) * NL, y: N0.y - Math.sin(na) * NL }, ha = (p.head || 0) * D2R, hc = Math.cos(ha), hs = Math.sin(ha), H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  const A = lerp(6, 10, run) * go, LH = lerp(3, 5, run) * go, foot = (o, base) => { const f = ph + o; return { x: base + A * Math.sin(f), y: -Math.max(0, Math.cos(f)) * LH - hop }; }, fx = p.fx || 0, hx = p.hx || 0;
  const paws = { hindN: foot(0, -12.5 + hx), hindF: foot(lerp(Math.PI, 0.5, run), -9 + hx), frontN: foot(lerp(Math.PI, Math.PI + 0.1, run), 9.5 + fx), frontF: foot(lerp(0, Math.PI - 0.45, run), 13 + fx) };
  const mix = (q, rel, k) => (k > 0 ? { x: lerp(q.x, rel.x, k), y: lerp(q.y, rel.y, k) } : q);
  paws.frontN = mix(paws.frontN, B(25, -8.5), rear); paws.frontF = mix(paws.frontF, B(24, -13.5), rear); paws.hindN = mix(paws.hindN, B(-27, -18), air); paws.hindF = mix(paws.hindF, B(-24.5, -14.5), air);
  const front = (pw, lift) => { const sh = B(8.5, -25.5), el = B(8.4, -18); let paw = lift > 0 ? { x: lerp(pw.x, pw.x + 3, lift), y: lerp(pw.y, -7, lift) } : pw; const L = sgIK(el, { x: paw.x - 0.9, y: paw.y - 1.9 }, 9.2, 7.6, 1); paw = { x: L.e.x + 0.9, y: L.e.y + 1.9 }; return { sh, el, wr: L.k, ft: L.e, paw }; };
  const hind = pw => { let paw = pw, ft = { x: paw.x - 0.6, y: paw.y - 1.6 }; const ca = (18 + 40 * (p.sit || 0) + 26 * air) * D2R; let hock = { x: ft.x - Math.sin(ca) * 6.6, y: ft.y - Math.cos(ca) * 6.6 }; const L = sgIK(hip, hock, 9.8, 9.2, 1), ox = L.e.x - hock.x, oy = L.e.y - hock.y; if (ox || oy) { hock = L.e; ft = { x: ft.x + ox, y: ft.y + oy }; paw = { x: paw.x + ox, y: paw.y + oy }; } return { hip, st: L.k, hock, ft, paw }; };
  return { S, T, B, H, N0, N1, rot, hip, ph, go, legs: { hindF: hind(paws.hindF), hindN: hind(paws.hindN), frontF: front(paws.frontF, 0), frontN: front(paws.frontN, p.paw || 0) } };
}
ffJoints = reFfJoints;

// ---------------------------------------------------------------- the body: a lean grey wolf, dark over the back, frosted along the ridge, pale at the cheek, chest and legs
const REFF = {
  fur: ['#090c11', '#171d24', '#2a343d', '#414e59', '#596872', '#76868b', '#9dadad', '#d9e3dd'].map(PK), ear: ['#1c1a20', '#3a3036', '#5c4a4c'].map(PK),
  hk: ['#1a2129', '#323e48', '#566570', '#8797a0', '#bccac9', '#e8f0ea'].map(PK), nose: heroRamp('#06070a', '#12151a', '#2a3038', '#66727a', '#040507'), eye: ['#06080b', '#2f9a7c', '#74e6bd', '#e6fff4'].map(PK), wet: PK('#c4d8d8'),
};
function reFfDraw(p, st, o = {}) {
  const J = ffJoints(p), { S, T, B, H } = J, C = REFF, yw = (p.yaw || 0) * D2R, c = Math.cos(yw), hy = (p.hyaw || 0) * D2R, ch = Math.cos(yw + hy), sh = Math.sin(yw + hy), bend = (p.bend || 0) * D2R, HK = 1.17;
  prBegin(-96, -104, 96, 18);
  const mx = T(B(1, -24)).x, br = p.breath || 0, up = 1 + 0.05 * br, arch = p.arch || 0, hk = clamp(p.hackle || 0, 0, 1), dg = clamp(p.drag || 0, -12, 12);
  // a point of the skeleton, d out toward us, turned with the body; behind the middle it turns further (bend)
  const P = (q, d = 0) => { const a = T(q), D = d * S, off = (a.x - mx), k = bend ? smooth(clamp(off / (12 * S), 0, 1)) : 0, A = yw + bend * k * (c < 0 ? -1 : 1), ca = Math.cos(A), sa = Math.sin(A), X = mx * c + off * ca + D * sa, z = -mx * Math.sin(yw) - off * sa + D * ca; return { x: X, y: a.y + (z - D) * 0.5 * Math.min(1, Math.abs(sa) * 1.2) + (c < 0 ? -D * 0.5 : 0), z }; };
  const n0 = T(J.N1), N0 = P(J.N1), Q = (q, d = 0) => { const a = T(q), D = d * S * HK, dx = (a.x - n0.x) * HK, X = dx * ch + D * sh, z = -dx * sh + D * ch; return { x: N0.x + X, y: N0.y + (a.y - n0.y) * HK + z * 0.3 * Math.abs(sh), z: N0.z + z }; };
  const m = (a, b, r, q, z = 0) => [a.x, a.y, b.x, b.y, r * S, q * S, (a.z + b.z) * 0.45 + z], dirOf = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), sft = (a, x, y) => ({ x: a.x + x * S * (c < 0 ? 1 : -1), y: a.y + y * S, z: a.z }), away = c < 0;
  const back = dirOf(P(B(6, -30)), P(B(-14, -27))), down = Math.PI / 2, dN = 3.1, side = away ? -1 : 1;
  const bl = i => { const w = (p.blade || 0) * (J.go > 0.2 ? 0.5 + 0.5 * Math.sin(J.ph + (i ? 0 : Math.PI)) : 1); return w; };
  const foot = (L, d) => m(P({ x: L.ft.x, y: L.ft.y + 0.2 }, d), P({ x: L.paw.x + 1.5, y: L.paw.y - 1.3 }, d), 1.45, 1.75);
  const hind = (L, d) => [m(P({ x: L.hip.x + 0.6, y: L.hip.y - 1 }, d), P(L.st, d), 5.6, 3.4), m(P(L.st, d), P(L.hock, d), 3.1, 1.55), m(P(L.hock, d), P(L.ft, d), 1.5, 1.2), foot(L, d)];
  const fore = (L, d, i) => { const w = bl(i); return [m(P({ x: L.sh.x - 2.2, y: L.sh.y - 1.5 - w * 5 }, d), P(L.el, d), 3.9, 2.7), m(P({ x: L.sh.x + 1, y: L.sh.y + 1 }, d), P(L.el, d), 3.6, 2.5), m(P(L.el, d), P(L.wr, d), 2.25, 1.45), m(P(L.wr, d), P(L.ft, d), 1.4, 1.2), foot(L, d)]; };
  // near and far: which pair of legs is toward us
  const HN = J.legs.hindN, HF = J.legs.hindF, FN = J.legs.frontN, FF_ = J.legs.frontF, zN = 5, zF = -8;
  const near = away ? { h: HF, f: FF_, d: -dN } : { h: HN, f: FN, d: dN }, far = away ? { h: HN, f: FN, d: dN } : { h: HF, f: FF_, d: -dN };
  // the tail: from the rump, tail degrees up from straight back
  const ta = clamp((p.tail || 0) + dg * 3, -88, 88) * D2R, tb = B(-16.5, -25.5), tw = (l, a) => ({ x: tb.x - Math.cos(ta + a) * l, y: tb.y - Math.sin(ta + a) * l }), t0 = P(tb), t1 = P(tw(5, 0.12)), t2 = P(tw(11.5, 0.02)), t3 = P(tw(18, -0.22)), tdir = dirOf(t1, t3);
  const strands = (n, sd, at, ang, len, W, tones, every = 1) => { for (let i = 0; i < n; i++) { const h = j => hash2(i, j, sd), q = at(h, i), a = ang(h, i), L = len(h, i) * S; prPart(); prNoRim(); for (let j = 0; j < L; j++) { const u = j / L, X = q.x + Math.cos(a + u * W) * j, Y = q.y + Math.sin(a + u * W) * j; prDot({ x: X, y: Y }, tones(u, i, h)); if (every && u < 0.45) prDot({ x: X, y: Y + 1 }, tones(u * 0.6, i, h)); } } };
  // ---- the hackles behind the ridge: tufts that lie down, or stand up in a saw edge
  const flat = Math.cos(back) > 0 ? -1 : 1, tufts = (row, n) => { for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 51 + row * 9), k = (i + (row ? 0.95 : 0.5)) / (n + (row ? 0.6 : 0)), x = lerp(-10, 13, k), hump = Math.sin(Math.PI * clamp(0.16 + k * 0.8, 0, 1)), len = (3 + 2.6 * hump + 5.4 * hk * hump * (i % 2 ? 0.74 : 1)) * S * (row ? 0.72 : 1), lie = lerp(0.24, 1.18, hk) + (h(1) - 0.5) * 0.2, a = back + flat * lie, y0 = -29.2 + (row ? 1.6 : 0.6) - arch * 2.4 * clamp(1 - (x + 4) / 14, 0, 1), b0 = P(B(x, y0), (h(2) - 0.5) * 2);
    prPart(); prNoRim(); const w0 = (row ? 3.3 : 2.7) * S, ca = Math.cos(a), sa = Math.sin(a), lit = flat > 0 ? 1 : -1; for (let j = 0; j < len; j += 0.6) { const u = j / len, w = w0 * Math.pow(1 - u, 0.8); for (let g = -w; g <= w; g += 0.7) { const e = g / Math.max(0.5, w) * lit; prDot({ x: b0.x + ca * j - sa * g, y: b0.y + sa * j + ca * g }, C.hk[row ? (u > 0.8 && i % 3 === 0 ? 4 : e > 0.2 ? 3 : e < -0.7 && u > 0.5 ? 1 : 2) : u > 0.84 ? 4 : e > 0.35 ? 3 : e < -0.6 && u > 0.4 ? 1 : 2]); } } } };
  tufts(0, 8);
  const SK = Q(H(-0.5, -0.9)), MZ = Q(H(8, 1.7)), CK = Q(H(0.6, 2.4), 2), legY = P({ x: 0, y: -4 }).y, BY = P(B(0, -21)).y, chest = P(B(13, -21)), md = B(-4, -24.6), mB = P({ x: md.x, y: md.y - arch * 2.4 }), lo = P({ x: B(-12, -24.6).x, y: B(-12, -24.6).y - arch * 1.2 });
  wndSculpt([
    { m: hind(far.h, far.d), z: zF, tone: -0.2, fur: down, len: 4, tuft: 1 },
    { m: fore(far.f, far.d, 1), z: zF, tone: -0.2, fur: down, len: 4, tuft: 1 },
    // the brush of the tail: thin at the root, full, thin again
    { m: [m(t0, t1, 1.7, 2.7), m(t1, t2, 2.8, 3.3), m(t2, t3, 3.1, 1)], z: -3, k: 0.5, tone: -0.02, fur: tdir, len: 6, tuft: 3 },
    // the trunk: loins, tucked belly, a deep narrow chest, the withers over it
    { m: [m(lo, mB, 5.3, 4.9 * up), m(mB, P(B(6.5, -23.6)), 4.9 * up, 6.7 * up), m(P(B(6.5, -23.6)), P(B(12, -22.6)), 6.6 * up, 5), m(P({ x: B(-6, -27).x, y: B(-6, -27).y - arch * 2.4 }), P(B(8, -28)), 3, 4), m(P(B(9, -20)), P(B(13.4, -22.4)), 4.2, 3.6)], z: 0, k: 0.45, fur: back + 0.12 * flat, len: 4, tuft: 3 },
    { m: hind(near.h, near.d), z: zN, tone: 0.02, k: 0.45, fur: (x, y) => (y > legY - 12 ? down : back - 0.5 * flat), len: 3.4, tuft: 2 },
    { m: fore(near.f, near.d, 0), z: zN + 0.8, tone: 0.03, k: 0.45, fur: (x, y) => (y > legY - 12 ? down : back - 0.5 * flat), len: 3.4, tuft: 2 },
    // the neck in its ruff, and the head: a flat skull, a clear stop, a long narrow muzzle, closed
    { m: [m(P(B(9.5, -26)), Q(H(-2.4, 0.4)), 5.8, 3.9, 1), m(P(B(10.5, -22.5)), Q(H(-1.4, 2.8)), 4.8, 2.9, 1)], z: 3, k: 0.5, fur: dirOf(SK, P(B(8, -25))), len: 5, tuft: 3 },
    { m: [m(SK, Q(H(2, -1.1)), 3.7 * HK, 3 * HK), m(Q(H(3, 0.9)), MZ, 2.2 * HK, 1.35 * HK), m(Q(H(-0.8, 1.6)), Q(H(2.2, 1.9)), 3.1 * HK, 2.3 * HK), m(Q(H(2.4, 2.6)), Q(H(6.4, 2.9)), 1.4 * HK, 0.95 * HK)], z: 10, k: 0.6, fur: dirOf(MZ, SK), len: 2.6, tuft: 1 },
  ], C.fur, { step: 4, ax: P(B(0, -26)).x, ay: P(B(0, -26)).y, mark: (x, y, g, f) => {
    if (g === 7) return 0.17 * clamp(1 - Math.hypot(x - CK.x, (y - CK.y) * 1.2) / 6, 0, 1) + 0.12 * clamp(1 - Math.hypot(x - MZ.x, y - MZ.y) / 7, 0, 1) * (y > MZ.y - 1 ? 1 : -0.6) - 0.1 * clamp((SK.y - 1 - y) / 4, 0, 1);
    if (g === 6) return 0.14 * clamp((y - SK.y - 1) / 6, 0, 1) - 0.05;
    if (g === 3) return 0.17 * clamp(1 - Math.hypot(x - chest.x, y - chest.y - 2) / 9, 0, 1) - 0.12 * clamp((BY + 1 - y) / 7, 0, 1) + (f > 0.4 ? 0.07 : f < -0.35 ? -0.06 : 0) + 0.1 * clamp((y - BY - 2) / 4, 0, 1);
    if (g === 4 || g === 5) return 0.15 * clamp((y - (legY - 13)) / 8, 0, 1);
    if (g === 2) { const e = Math.hypot(x - t3.x, y - t3.y); return e < 5 * S ? 0.3 * (1 - e / (5 * S)) : -0.06; }
    return -0.02; } });
  // toes
  for (const [L, d, f] of [[far.h, far.d, 0], [far.f, far.d, 0], [near.h, near.d, 1], [near.f, near.d, 1]]) { const a = P({ x: L.paw.x + 2.6, y: L.paw.y - 0.8 }, d); prDot(a, C.fur[0]); prDot({ x: a.x + (away ? -2 : 2), y: a.y }, C.fur[f ? 1 : 0]); }
  tufts(1, 5);
  // the brush's loose ends, and its light tip
  strands(11, 13, h => ({ x: lerp(t2.x, t3.x, h(1)) + (h(2) - 0.5) * 4, y: lerp(t2.y, t3.y, h(1)) + (h(3) - 0.5) * 4 }), h => tdir + (h(4) - 0.5) * 0.9, h => 3 + 4 * h(5), 0.2, (u, i) => C.fur[u > 0.6 ? 7 - (i % 3) : 5 - (i % 3)]);
  // the ruff of the cheek, laid back over the neck; the chest's ragged edge; the belly's
  const hb = dirOf(MZ, SK); strands(13, 77, h => Q(H(-1.6 + 3 * h(1), 0.2 + 3.6 * h(2)), 2.4), h => hb + (0.2 + 0.7 * h(3)) * (Math.cos(hb) > 0 ? 1 : -1), h => 2.6 + 3 * h(4), 0.2, (u, i) => C.fur[clamp(6 - (i % 3) - Math.round(u * 2), 2, 7)]);
  strands(9, 31, h => P(B(8.5 + 6 * h(1), -17.4 - 5 * h(1) * h(2)), 1), h => down - side * (0.1 + 0.5 * h(3)), h => 2 + 2.6 * h(4), 0, (u, i) => C.fur[u > 0.6 ? 5 - (i % 2) : 3]);
  // the ears: up and forward, laid back when it means it. The near one listens on its own
  const ear = clamp(p.ear || 0, 0, 1.4), nr = ch > 0; for (const d of ch > 0 ? [-2, 2] : [2, -2]) { const fr = (d > 0) === nr, e = clamp(ear + (fr ? p.tw || 0 : 0), 0, 1.4), a = Q(H(-1.1, -2.2), d), b = Q(H(-1.3 - 2.2 * e, -5.2 + 1.8 * e), d * 1.25), f = Q(H(-0.9 - 5 * e, -8.3 + 4.3 * e), d * 1.2); wndEar([[a.x, a.y], [b.x, b.y], [f.x, f.y]], 2.5 * S, C.fur, { tone: fr ? 0.5 : 0.24, inner: fr && ch > -0.3 && e < 0.9 ? C.ear : null, at: 0.3, tip: 0.24 }); }
  // the nose
  { const a = dirOf(SK, MZ); prPart(); prEll({ x: MZ.x + Math.cos(a) * 1.5, y: MZ.y + Math.sin(a) * 1.5 - 0.6 }, 1.5 * S, 1.35 * S, C.nose); }
  // one long eye, slanted, sea-green, in a dark rim
  if (ch > -0.25) { const e = Q(H(2.5, -0.9), 2.6), sx = Math.cos(yw + hy) > 0 ? -1 : 1; prPart(); prNoRim(); for (const [x, y, k] of [[-2, -1, 0], [-1, -2, 0], [0, -1, 0], [1, -1, 0], [2, 0, 0], [3, 1, 0], [-1, -1, 0], [-1, 0, 1], [0, 0, 2], [1, 0, 3], [2, 1, 2], [0, 1, 0], [1, 1, 1], [1, 2, 0], [-2, 0, 0], [3, 2, 0]]) prDot({ x: Math.round(e.x) + x * sx, y: Math.round(e.y) + y }, C.eye[k]); }
  const mist = clamp(p.mist || 0, 0, 1), sink = p.sink || 0;
  if (sink > 0.6) {
    // in the fog up to here: a ragged line, and nothing of it under that
    prOutline(); const { SW, col } = PR, cut = -sink * S, X0 = PR.w, Y1 = PR.h; for (let y = Math.max(0, Math.floor(cut - 6 - PR.oy)); y < Y1; y++) for (let x = 0; x < X0; x++) { const i = y * SW + x; if (!col[i]) continue; const wx = x + PR.ox, e = cut + 2.2 * Math.sin(wx * 0.23 + sink) + 1.4 * Math.sin(wx * 0.61), d = y + PR.oy - e; if (d > 2 || (d > -2 && hash2(x, y, 7) < 0.3 + d * 0.2)) col[i] = 0; }
    if (mist > 0.02) sgDissolve(mist, FF.mistTint, 43); sprKeep(st, false, o.tint, '#d0e6f0');
  } else if (mist > 0.02) { sgDissolve(mist, FF.mistTint, 43); sprKeep(st, false, o.tint, '#d0e6f0'); } else sprKeep(st, true, o.tint, '#d0e6f0');
  st.glow = []; st.fx = [];
}
ART.fogfang.draw = reFfDraw;

// ---------------------------------------------------------------- how it stands and moves. tail: degrees up from straight back (hanging is minus)
{
  const M = { ear: 1, hackle: 1 }, L = (...o) => Object.assign({}, ...o), run = { go: 1, run: 1, yaw: 0, crouch: 1.5, ear: 0.7, hackle: 0.3, tail: 4 };
  // the wedge: chest let down between its shoulder blades, the rump left high, the tail straight
  const bow = L(M, { yaw: 0, lean: 27, crouch: -2.5, bx: -9, fx: 5, hx: -2, neck: 0, head: 4, tail: 26, blade: 0.7 });
  // the bite: everything behind the head in one line
  const low = L(M, { yaw: 0, lean: 8, crouch: 1.5, bx: 1, fx: 6, hx: -7, neck: -14, head: -2, nl: 4, tail: 12, arch: -0.6 });
  // and the pull: back on its haunches, forelegs stiff, head low
  const tug = L(M, { yaw: 0, lean: -13, crouch: 9, sit: 0.9, bx: -11, fx: 8, hx: 1, neck: -12, head: -16, nl: 4, tail: -26, arch: 0.5 });
  const high = L(M, { yaw: 0, lean: -17, crouch: 0.5, sit: 0.2, bx: 0, fx: 4, hx: 0, neck: 30, head: 14, nl: 3.5, tail: -4 });
  const coil = L(M, { yaw: 0, lean: 6, crouch: 11.5, sit: 0.95, bx: -11, fx: 0, hx: -1, neck: -2, head: -2, tail: -18, arch: 1.5, blade: 0.8 });
  const leap0 = L(M, { yaw: 0, lean: -20, lift: 4, air: 0.55, bx: 4, hx: -5, neck: 4, head: -4, nl: 1, tail: -24, arch: -0.4 });
  const fly = L(M, { yaw: 0, lean: -4, lift: 9, air: 1, bx: 4, neck: 12, head: -4, nl: 3, tail: 10, arch: -0.8 });
  const over = L(M, { yaw: 0, lean: 16, lift: 13, air: 1, bx: 1, neck: -26, head: -30, nl: 3, tail: 24, arch: 0.6 });
  const land = L(M, { yaw: 0, lean: 13, crouch: 6, bx: -3, fx: 5, hx: 2, neck: -14, head: -20, nl: 1.5, tail: 20, arch: 0.8, blade: 1 });
  rePoses(['fogfang'], FF_BASE, {
    idle: { yaw: 12, lean: 3, crouch: 1, neck: -2, head: -8, ear: 0.12, hackle: 0.12, tail: -54 }, home: { yaw: 12, lean: 3, crouch: 1, neck: -2, head: -8, ear: 0.12, hackle: 0.12, tail: -54 },
    lope1: L(run, { adv: 0.28, lean: 4, neck: 2, head: -12 }), lope2: L(run, { adv: 0.84, lean: 4, neck: -2, head: -12, hackle: 0.7, ear: 0.9 }), lopeHome: L(run, { adv: 0.15, yaw: 180, lean: 3, neck: 4, head: -10, ear: 0.3, hackle: 0.1, tail: -10 }),
    turn: { adv: 0.8, yaw: 180, lean: 1, crouch: 2, neck: 2, head: -10, ear: 0.3, hackle: 0.3, tail: -30 },
    // ---- Snap: two quick ones with a hop back on stiff forelegs between, and one it keeps and shakes
    sfBrake: L(M, { adv: 0.9, yaw: 0, lean: -10, crouch: 4.5, sit: 0.5, bx: -5, fx: 7, hx: 4, neck: 6, head: -8, tail: -2 }), sfBow: L(M, { adv: 0.9, yaw: 0, lean: -5, crouch: -2, bx: -7, fx: 2, hx: 2, neck: -56, head: -30, nl: 1, tail: 66, arch: 3.4, blade: 1 }), sfLo: L(low, { adv: 0.98 }),
    sfHop: L(M, { adv: 0.8, yaw: 0, lean: -8, hop: 5, bx: -4, fx: 3, hx: 2, neck: 16, head: -10, tail: 20, arch: 1.4 }), sfLand: L(M, { adv: 0.86, yaw: 0, lean: 10, crouch: 5, bx: -8, fx: 5, hx: 1, neck: -8, head: 0, tail: 10, blade: 1, arch: 0.6 }), sfHi: L(high, { adv: 0.98 }),
    sfHop2: L(M, { adv: 0.82, yaw: 0, lean: -4, hop: 3.5, crouch: 1, bx: -4, fx: 3, neck: 12, head: -10, tail: 12, arch: 1.2 }), sfSit: L(coil, { adv: 0.86, lean: -4, crouch: 11, neck: -8, head: 4, tail: -30 }), sfIn: L(low, { adv: 0.95, bx: -2, lean: 2, neck: 2, head: 4, nl: 2 }),
    sfClamp: L(low, { adv: 1, lean: 10, crouch: 2, bx: 1, fx: 8, neck: -25, head: -8, nl: 4 }),
    sfShakeA: L(tug, { adv: 1, lean: -5, crouch: 4, sit: 0.3, bx: 1, dz: -1, neck: 14, head: 22, hyaw: 34, bend: -32, tail: 34, arch: -0.4 }), sfShakeB: L(tug, { adv: 1, lean: 9, crouch: 6, sit: 0.4, bx: 0, dz: -4, neck: -30, head: -30, hyaw: -30, bend: 34, tail: -30, arch: 1.2, blade: 1 }), sfShakeC: L(tug, { adv: 1, lean: -4, crouch: 6, sit: 0.6, bx: -3, dz: -1, neck: 14, head: 14, hyaw: 36, bend: -24, tail: 10 }),
    sfLet: L(M, { adv: 0.9, yaw: 0, lean: -6, crouch: 4, bx: -7, fx: 6, hx: 2, neck: 14, head: 4, tail: -20, hackle: 0.8 }), sfBack: { adv: 0.84, yaw: 0, lean: 2, crouch: 3, bx: -3, neck: -2, head: -8, ear: 0.8, hackle: 0.7, tail: -34 },
    // ---- Lunge: belly to the stone, one paw at a time; it treads twice, folds, and goes flat out
    luLow: L(M, { adv: 0.03, yaw: 0, lean: 6, crouch: 8, bx: -2, neck: -8, head: 2, tail: -20, hackle: 0.3, blade: 0.6 }), luA: L(M, { adv: 0.12, yaw: 0, go: 0.75, lean: 6, crouch: 10, neck: -8, head: 2, tail: -14, hackle: 0.3, blade: 1.1 }), luB: L(M, { adv: 0.4, yaw: 0, go: 0.75, lean: 6, crouch: 10.5, neck: -8, head: 2, tail: -10, hackle: 0.5, blade: 1.1 }),
    luT1: L(coil, { adv: 0.42, lean: 9, bx: -6, hx: 2, bend: 9, arch: 0.7, tail: -6 }), luT2: L(coil, { adv: 0.42, lean: 8, bx: -8, hx: -2, bend: -9, arch: 0.9, tail: -10 }), luCoil: L(coil, { adv: 0.4, crouch: 12.5, bx: -13, arch: 2 }),
    luUp: L(leap0, { adv: 0.5 }), luAir: L(fly, { adv: 0.92 }), luHit: L(M, { adv: 1, yaw: 0, lean: -19, lift: 5, air: 0.8, rear: 1, bx: -6, neck: 34, head: -8, nl: 2, tail: 16 }),
    luHang: L(M, { adv: 1.0, yaw: 0, lean: -31, crouch: 3, sit: 0.4, rear: 1, bx: -8, hx: 0, neck: 40, head: -24, nl: 2, tail: -34 }), luHang2: L(M, { adv: 1.0, yaw: 0, lean: -25, crouch: 8, sit: 0.9, rear: 1, bx: -10, hx: 1, neck: 26, head: -34, nl: 3, tail: -44, hyaw: 16 }), luOff: L(land, { adv: 0.92 }),
    // ---- Howl: it sits, and its breath goes up; then one bound out of the sit, and it drags them down
    hoSit: { yaw: 6, lean: -30, crouch: 13, sit: 1, bx: -2, hx: 6, fx: -4, neck: 22, head: -10, ear: 0.2, tail: -28 }, hoUp: { yaw: 6, lean: -34, crouch: 13, sit: 1, bx: -2, hx: 6, fx: -4, neck: 66, head: 48, nl: 1, ear: 0.9, tail: -32 },
    hoFull: { yaw: 6, lean: -37, crouch: 12.5, sit: 1, bx: -3, hx: 6, fx: -5, neck: 78, head: 64, nl: 3, ear: 1.1, tail: -26, breath: 1.6, hackle: 0.4 }, hoRoll: { yaw: 14, lean: -33, crouch: 13, sit: 1, bx: -2, hx: 6, fx: -4, neck: 70, head: 52, nl: 2, hyaw: 16, ear: 1, tail: -36, hackle: 0.5 }, hoHold: { yaw: 6, lean: -36, crouch: 12.5, sit: 1, bx: -3, hx: 6, fx: -5, neck: 76, head: 60, nl: 2.4, ear: 1.1, tail: -30, hackle: 0.8, breath: -0.6 },
    hoDown: L(M, { yaw: 0, lean: -14, crouch: 11, sit: 1, bx: -5, hx: 4, fx: 1, neck: -10, head: -8, tail: -30 }), hoCoil: L(coil, { adv: 0, crouch: 12, bx: -12 }), hoUp0: L(leap0, { adv: 0.16 }), hoAir: L(fly, { adv: 0.92, lift: 12 }), hoBite: L(high, { adv: 1, bx: 1, hx: -4, tail: 22 }),
    hoDrag: L(tug, { adv: 1, lean: 8, crouch: 5, sit: 0.5, bx: -9, fx: 8, neck: -46, head: -40, nl: 5, tail: 12, arch: 1, blade: 1 }), hoLow: L(tug, { adv: 0.97, lean: 4, crouch: 8, sit: 0.8, bx: -12, fx: 9, neck: -48, head: -44, nl: 5, tail: -10, arch: 1.2, blade: 1 }),
    // ---- Fog Fangs: under the fog. Eyes, the tips of the ears and the end of the tail
    foLow: L(M, { yaw: 4, lean: 6, crouch: 8, neck: -6, head: -2, tail: -10, sink: 5 }), foUnder: L(M, { yaw: 4, lean: 5, crouch: 12, neck: 44, head: -8, tail: 50, sink: 14, ear: 0.15, hackle: 0 }), foWade: { yaw: 0, go: 0.8, lean: 5, crouch: 12, neck: 44, head: -8, tail: 52, sink: 14, ear: 0.15, hackle: 0 },
    foWind: L(bow, { sink: 11, adv: 1 }), foRipLo: L(low, { sink: 5, adv: 1, neck: -18, head: -2 }), foRipHi: L(high, { sink: 6, adv: 1, lean: -13 }), foPull: L(tug, { sink: 9, adv: 1, hyaw: 22 }), foPull2: L(tug, { sink: 9, adv: 1, hyaw: -24 }),
    foFar: L(M, { yaw: 0, lean: 5, crouch: 12, neck: 44, head: -8, tail: -30, sink: 14, ear: 0.05, hackle: 0, adv: 0.3 }), foCoil: L(coil, { sink: 15, adv: 0.3, bx: -10, neck: 8 }), foLeap0: L(leap0, { adv: 0.42, lift: 9 }), foLeap: L(fly, { adv: 0.72, lift: 24, lean: -8 }), foDive: L(fly, { adv: 0.93, lift: 16, lean: 8, neck: -8, head: -16 }),
    foOn: L(M, { adv: 1, yaw: 0, lean: -12, lift: 7, air: 0.9, rear: 1, bx: -6, neck: 30, head: -14, nl: 2, tail: 30 }), foHang: L(M, { adv: 1, yaw: 0, lean: -27, crouch: 5, sit: 0.6, rear: 1, bx: -9, hx: 0, neck: 30, head: -32, nl: 3, tail: -30 }), foOff: L(land, { adv: 0.94 }), foStand: L(M, { adv: 0.9, yaw: 0, lean: 2, crouch: 2, bx: -3, neck: 4, head: -10, tail: -20, hackle: 0.8, ear: 0.4 }),
    // ---- Pack Relay. One low at the sleeve
    prGrowl: L(M, { yaw: 0, lean: 9, crouch: 5, bx: -3, fx: 2, neck: -12, head: -2, tail: 8, blade: 1 }), prLope1: L(run, { adv: 0.35, lean: 4, neck: 0, head: -12, hackle: 0.7 }), prLope2: L(run, { adv: 0.88, lean: 5, neck: -4, head: -12, ear: 1, hackle: 1 }), prSet: L(M, { adv: 0.92, yaw: 0, lean: -9, crouch: 4.5, sit: 0.5, bx: -5, fx: 7, hx: 4, neck: 4, head: -8, tail: -2 }),
    prCock: L(bow, { adv: 0.92 }), prBite: L(low, { adv: 1, neck: -6, head: 2 }), prBiteF: L(tug, { adv: 1, hyaw: -20 }),
    prOutUp: L(M, { adv: 0.74, dz: 18, yaw: 0, lean: -5, crouch: 4, bx: -4, fx: 4, neck: 4, head: -8, tail: -6, hackle: 0.8 }), prCoilUp: L(coil, { adv: 0.62, dz: 22 }), prLeap0: L(leap0, { adv: 0.66, dz: 20 }), prLeapAir: L(fly, { adv: 0.96, dz: 4, lift: 19, lean: 2 }), prLeapBite: L(over, { adv: 1 }), prLand: L(tug, { adv: 1, lean: 9, crouch: 6, neck: -36, head: -34 }),
    prSlide: L(M, { adv: 0.94, dz: -14, yaw: 0, lean: 6, crouch: 6, bx: -3, neck: -8, head: 0, tail: 4, blade: 1 }), prCockL: L(coil, { adv: 0.94, dz: -12, lean: -2, crouch: 9, bx: -9, neck: 6, head: 8 }), prBiteL: L(high, { adv: 1, dz: -12 }), prBiteLF: L(tug, { adv: 1, dz: -12, neck: -2, head: -10, hyaw: 24 }), prWatch: L(M, { adv: 0.84, dz: -16, yaw: 0, lean: 7, crouch: 5, bx: -4, neck: -6, head: -2, tail: -8, hackle: 0.8, blade: 0.8 }),
    // ---- alone: past them, round, and its hindquarters thrown round as it digs in
    prPass: L(run, { adv: 1, yaw: 6, lean: 2, neck: 2, head: -8, hackle: 1, ear: 1, tail: 10 }), prRound1: L(run, { adv: 1, bk: 0.25, dz: 16, yaw: -40, lean: 5, neck: -2, head: -12, hackle: 1, ear: 1, tail: 14 }), prRound2: L(run, { adv: 1, bk: 0.8, dz: 12, yaw: 60, lean: 5, neck: -2, head: -12, hackle: 1, ear: 1, tail: 20 }),
    prSetB: L(M, { adv: 1, bk: 1, yaw: 180, lean: 7, crouch: 6, sit: 0.4, bx: -4, fx: 7, hx: 3, neck: 0, head: -6, tail: 8, bend: 62 }), prCockB: L(bow, { adv: 1, bk: 1, yaw: 180, bend: 22 }), prBiteB: L(low, { adv: 1, bk: 1, yaw: 180, neck: -13, head: 0 }), prBiteBF: L(tug, { adv: 1, bk: 1, yaw: 180, hyaw: 20 }),
    prBackB: L(M, { adv: 1, bk: 1.25, yaw: 180, lean: 2, crouch: 4, neck: -2, head: -8, tail: -24, hackle: 0.7, ear: 0.7 }), prHomeA: L(run, { adv: 0.78, bk: 0.55, dz: 14, yaw: 180, lean: 3, neck: 4, head: -10, ear: 0.3, tail: -8 }),
    // ---- the packmates
    mHome: { yaw: 12, lean: 3, crouch: 1, neck: -2, head: -8, ear: 0.12, hackle: 0.12, tail: -54 }, mWake: L(M, { yaw: 0, lean: 9, crouch: 5, bx: -3, neck: -10, head: 0, tail: 6, hackle: 0.8, blade: 1 }),
    mbUp: L(run, { rel: 1, rx: 1.8, ry: -24, neck: 0, head: -12, hackle: 0.8 }), mbPast: L(run, { rel: 1, rx: -0.6, ry: -20, lean: 5, neck: -4, head: -12, ear: 1, hackle: 1 }), mbTurn: L(M, { rel: 1, rx: -1.08, ry: -8, yaw: 120, go: 0.6, run: 0.3, lean: 4, crouch: 5, fx: 5, neck: 0, head: -6, tail: 26, bend: 48 }), mbSet: L(M, { rel: 1, rx: -1, yaw: 180, lean: 9, crouch: 6, sit: 0.3, bx: -5, fx: 6, neck: -8, head: -2, tail: 16, bend: 30 }),
    mbCock: L(bow, { rel: 1, rx: -1.05, yaw: 180, head: -4 }), mbBite: L(low, { rel: 1, rx: -1, yaw: 180, lean: 14, neck: -34, head: -12, crouch: 1 }), mbBiteF: L(tug, { rel: 1, rx: -1.05, yaw: 180, neck: -30, head: -26, hyaw: 18 }),
    mbOff: L(M, { rel: 1, rx: -1.5, ry: -8, yaw: 180, lean: 2, crouch: 4, bx: -3, neck: 0, head: -8, tail: -18, hackle: 0.9 }), mbWatch: L(M, { rel: 1, rx: -1.6, ry: -12, yaw: 180, lean: 8, crouch: 5, bx: -3, neck: -8, head: -2, tail: -12, hackle: 0.7, blade: 0.8 }),
    mbRun3: L(run, { rel: 0.65, rx: -1, ry: -24, yaw: 180, neck: 4, head: -10, ear: 0.3, tail: -8 }), mbRun4: L(run, { rel: 0.08, rx: -1, ry: -24, yaw: 180, neck: 4, head: -10, ear: 0.3, tail: -8 }), mbOff2: L(M, { rel: 1, rx: -1.75, ry: -2, yaw: 180, lean: -4, crouch: 5, bx: -4, fx: 4, neck: 2, head: -6, tail: -10 }), mbCoil: L(coil, { rel: 1, rx: -1.72, ry: -2, yaw: 180 }),
    mbLeap0: L(leap0, { rel: 1, rx: -1.6, yaw: 180 }), mbLeapAir: L(fly, { rel: 1, rx: -1.2, yaw: 180, lift: 19, lean: 2 }), mbLeapBite: L(over, { rel: 1, rx: -1, yaw: 180 }), mbLand: L(tug, { rel: 1, rx: -1, yaw: 180, lean: 9, crouch: 6, neck: -36, head: -34 }), mbBack: L(M, { rel: 1, rx: -1.3, ry: -8, yaw: 180, lean: 2, crouch: 4, neck: -2, head: -8, tail: -20, hackle: 0.7, ear: 0.7 }),
    mcIn1: L(run, { rel: 1, rx: 2.4, ry: 18, neck: 0, head: -12, hackle: 0.8 }), mcIn2: L(M, { rel: 1, rx: 1.45, ry: 15, yaw: 0, go: 0.6, run: 0.3, lean: 7, crouch: 8, neck: -8, head: 2, tail: -8, blade: 1.1 }), mcSet: L(coil, { rel: 1, rx: 1.1, ry: 12, crouch: 9, bx: -7, arch: 0.8 }), mcCock: L(coil, { rel: 1, rx: 1.1, ry: 12, lean: -6, crouch: 10, bx: -10, neck: 4, head: 10 }),
    mcBite: L(high, { rel: 1, rx: 1, ry: 12, lean: -9, neck: 6, head: 6, bx: 1 }), mcBiteF: L(tug, { rel: 1, rx: 1.02, ry: 12, neck: 4, head: -8, hyaw: 26 }), mcOff: L(M, { rel: 1, rx: 1.6, ry: 15, yaw: 0, lean: -2, crouch: 4, bx: -4, fx: 4, neck: 2, head: -8, tail: -14 }), mcTurn: { rel: 1, rx: 1.75, ry: 16, yaw: 180, lean: 2, crouch: 2, neck: 2, head: -10, ear: 0.4, hackle: 0.3, tail: -28 },
    mcRun: L(run, { rel: 0.45, rx: 1.75, ry: 16, yaw: 180, neck: 4, head: -10, ear: 0.3, tail: -8 }), mcRun2: L(run, { rel: 0.06, rx: 1.75, ry: 16, yaw: 180, neck: 4, head: -10, ear: 0.3, tail: -8 }),
    // ---- Sleep Howl: its throat along the ground; then its head up
    slDown: { yaw: 4, lean: 14, crouch: 8, bx: -2, fx: 6, neck: -14, head: 4, ear: 0.4, tail: -30 }, slDraw: { yaw: 4, lean: 21, crouch: 8, sit: 0.2, bx: -4, fx: 8, neck: -20, head: 10, ear: 0.8, tail: -36, breath: 1.8, arch: 0.6 }, slLow: { yaw: 0, lean: 22, crouch: 8.5, sit: 0.2, bx: 0, fx: 7, neck: -16, head: 14, nl: 4, ear: 1, tail: -20, breath: -0.8 }, slLowF: { yaw: 0, lean: 20, crouch: 8, sit: 0.2, bx: -2, fx: 7, neck: -16, head: 6, nl: 2, ear: 0.8, tail: -32 },
    slBreath: { yaw: 4, lean: -10, crouch: 11, sit: 0.9, bx: -4, hx: 4, fx: 0, neck: 4, head: -14, ear: 0.4, tail: -36, breath: 1.4 }, slRise: { yaw: 4, lean: -32, crouch: 13, sit: 1, bx: -3, hx: 6, fx: -4, neck: 44, head: 20, ear: 0.7, tail: -34, breath: 1.8 }, slHowl: { yaw: 0, lean: -37, crouch: 12.5, sit: 1, bx: -1, hx: 6, fx: -5, neck: 74, head: 54, nl: 3.5, ear: 1.1, tail: -20, hackle: 0.4 }, slHold: { yaw: 2, lean: -34, crouch: 13, sit: 1, bx: -2, hx: 6, fx: -4, neck: 68, head: 48, nl: 2, ear: 1, tail: -34 }, slDone: { yaw: 8, lean: -14, crouch: 8, sit: 0.7, bx: -3, hx: 3, fx: 0, neck: 8, head: -12, ear: 0.3, tail: -44 },
    // ---- coming on, struck down, and beaten
    lfUnder: L(M, { yaw: 0, lean: 15, crouch: 9, bx: -2, go: 0.6, neck: -14, head: 0, tail: -10, blade: 1, hackle: 0.3 }), lfLope: L(run, { neck: 0, head: -12, hackle: 0.4 }), lfPull: L(M, { yaw: 0, lean: -9, crouch: 4.5, sit: 0.5, bx: -5, fx: 7, hx: 4, neck: 6, head: -8, tail: -4, hackle: 0.7 }), lfShakeA: { yaw: 0, lean: 6, crouch: 3, fx: 4, neck: -4, head: -12, hyaw: 46, bend: -24, ear: 0.6, hackle: 1, tail: 10, arch: 0.8 }, lfShakeB: { yaw: 0, lean: 6, crouch: 3, fx: 4, neck: -4, head: -12, hyaw: -46, bend: 24, ear: 0.6, hackle: 1, tail: -10, arch: 0.8 },
    lfWhine: { yaw: 6, lean: 15, crouch: 5, bx: -4, fx: -3, neck: -20, head: -20, ear: 1, tail: -60, arch: 1.6 }, lfTry: { yaw: 6, lean: -4, crouch: 5, sit: 0.5, bx: -3, paw: 0.8, hx: 3, neck: 6, head: -10, ear: 1, tail: -58 }, lfSink: { yaw: 10, lean: 12, crouch: 10, sit: 0.9, bx: -2, fx: 5, hx: 5, neck: -10, head: -14, ear: 0.8, tail: -40 }, lfLie: { yaw: 14, lean: 6, crouch: 15, sit: 1, bx: -2, fx: 10, hx: 8, neck: -22, head: -2, nl: 1, ear: 0.6, tail: -20 },
    down: { yaw: 14, lean: 6, crouch: 15, sit: 1, bx: -2, fx: 10, hx: 8, neck: -22, head: -2, nl: 1, ear: 0.6, tail: -20 },
  });
}

// ---------------------------------------------------------------- what it fights with: the lake's fog, that tears like wet cloth; the water between the stones; moss and red leaves
const REFF_FOG = ['#0f141b', '#242e38', '#46555e', '#74868b', '#b6c4c1'], REFF_WATER = ['#141628', '#2b3350', '#566890', '#8c9fbe', '#bccbdc'];
const reFfN = (x, s) => { const i = Math.floor(x), f = smooth(x - i); return lerp(hash2(i, s, 611), hash2(i + 1, s, 611), f); };
// a rag of the fog, torn up off the stones by the way it pulls. Its root is on the floor; it's lit along the upper edge, folded and dark below; its loose end has come apart in strips, blunt, one longer than the next.
// It snaps out, hangs, sags, and wears through     { P: [[along dir, down], ...] from the root to the loose end, in parts of R, W: half its width in parts of R, open: how long it takes, n: how many strips }
const reFfN2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(x - i), g = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), f), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), f), g); };
FX_KINDS.reFfRag = EnPaint.wrap((q, e, u, dt) => {
  const T = REFF_FOG, R = e.R, D = e.dir || 1, sd = (e.seed || 1) % 997 + 900, k0 = easeOut(clamp(dt / (e.open || 0.085), 0, 1)), gone = bxFade(u, 0.36), W = (e.W || 0.24) * R, C = e.C || (e.C = clbSmooth(e.P.map(p => ({ x: p[0], y: p[1] })), 10)), n = C.length - 1, m = e.n || 4; let len = 0; for (let i = 1; i <= n; i++) len += Math.hypot(C[i].x - C[i - 1].x, C[i].y - C[i - 1].y) * R;
  const N = Math.ceil(len / 0.6), sag = 34 * dt * dt * (e.sag == null ? 1 : e.sag), roll = dt * 9; for (let i = 0; i <= N; i++) { const b = i / N; if (b > k0) break; const z = b * n, a = Math.min(n - 1, Math.floor(z)), f = z - a, A = C[a], B = C[a + 1], A0 = C[Math.max(0, a - 1)], B0 = C[Math.min(n, a + 2)], tx = lerp(B.x - A0.x, B0.x - A.x, f) * D, ty = lerp(B.y - A0.y, B0.y - A.y, f), l = Math.hypot(tx, ty) || 1; let nx = -ty / l, ny = tx / l; if (nx * -0.35 + ny * -0.94 < 0) { nx = -nx; ny = -ny; }
    // in a tight bend the inner side stops at the middle of the bend (or its dark edge goes round it as a little ring)
    const ux = (B.x - A0.x) * D, uy = B.y - A0.y, wx = (B0.x - A.x) * D, wy = B0.y - A.y, cr = ux * wy - uy * wx, bnd = Math.abs(Math.atan2(cr, ux * wx + uy * wy)), rad = 0.94 * Math.hypot(B.x - A.x, B.y - A.y) * R / Math.max(1e-4, bnd), inn = (nx * -ty + ny * tx) * cr > 0 ? 1 : -1;
    // broad where it comes off the stones, billowing along its back, and frayed along its under side
    const s = b * len, x = e.x + lerp(A.x, B.x, f) * R * D, y = e.y + lerp(A.y, B.y, f) * R + sag * b * b, foot = Math.max(0, 1 - s / (W * 1.5)), w = W * (0.62 + 0.5 * Math.sin(Math.PI * clamp(0.12 + b * 0.66, 0, 1)) + 0.75 * foot * foot) * Math.min(1, 0.5 + dt * 9), wu = w * (0.62 + 0.34 * Math.abs(Math.sin(s / 7.5 + sd)) + 0.4 * reFfN(s / 15, sd + 1)), wd = w * (0.5 + 0.7 * reFfN(s / 11 + 5, sd + 2) + 0.42 * Math.max(0, reFfN(s / 3.6 + 9, sd + 3) - 0.3));
    for (let v = -wd; v <= wu; v += 0.72) { if (v * inn > rad) continue; const k = v > 0 ? v / wu : v / wd, st = (k * 0.5 + 0.5) * m, j = Math.min(m - 1, Math.floor(st)), fr = st - j, end = k0 * (0.58 + 0.42 * hash2(j, 3, sd)) - 0.12 * Math.abs(fr - 0.45), split = 0.42 + 0.26 * hash2(j, 4, sd); if (b > end || (b > split && j > 0 && fr < 0.12 + 0.5 * (b - split))) continue;
      const loose = Math.max(0, b - split), off = loose * loose * ((hash2(j, 5, sd) - 0.5) * 2.4 * W + Math.sin(dt * 8 + j * 2) * 5), wear = reFfN2(s / 9 + j * 3, v / 5.5, sd + 6), lim = 1.02 - 0.13 * b - gone * 1.15; if (wear > lim) continue;
      const X = Math.round(x + nx * (v + off)), Y = Math.round(y + ny * (v + off) + loose * loose * R * (0.25 + 1.7 * dt) * (0.5 + hash2(j, 9, sd))); if (Y > e.fy - 1.5 && Y > e.fy + 3.6 - 5 * reFfN(X / 4.6, sd + 17)) continue; const up = wu - v, cutE = b > split && j < m - 1 && fr > 0.9, g = reFfN2((s - roll) / 13 + 0.8 * reFfN2(s / 9, v / 7, sd + 11), (v + 5 * reFfN(s / 16, sd + 7)) / 7.5, sd + 12);
      const L = (e.dk ? 1.9 : 2.75) - up * 0.034 - (g > 0.52 ? 0 : (0.52 - g) * 3.4) + (g > 0.62 && g < 0.71 ? 0.75 : 0) - (Y > e.fy - 5 ? 0.6 : 0) + (bayer(X, Y) - 0.5) * 0.8;
      fxPx(q, X, Y, T[wear > lim - 0.04 ? 1 : up < 1.1 || (cutE && loose > 0.04) ? (reFfN(s / 6, sd + 13) > 0.24 ? 4 : 3) : v + wd < 1.2 ? 0 : clamp(Math.round(L), v < 0 && b < 0.6 ? 0 : 1, 3)]); } }
});
// water off the stones, in short bright strokes that fall back     { x, y, dir, n, k: how hard, w, up }
FX_KINDS.reFfWater = (q, e, u, dt) => { const T = REFF_WATER, D = e.dir || 1, sd = (e.seed || 1) + 640, k = e.k || 1; for (let i = 0; i < (e.n || 9); i++) { const h = j => hash2(i, j, sd), s = dt - 0.05 * h(4); if (s <= 0) continue; const vx = (D * (14 + 78 * h(1)) + (h(2) - 0.5) * 34) * k, vy = -(24 + (e.up || 62) * h(3)) * k, x0 = e.x + (h(5) - 0.5) * (e.w || 8), y0 = e.y + (h(6) - 0.4) * 4, x = x0 + vx * s, y = y0 + vy * s + 165 * s * s; if (y > y0 + 1) { if (y < y0 + 9) { q.fillStyle = T[2]; q.fillRect(Math.round(x) - 1, Math.round(y0 + 1), 3, 1); } continue; } const L = 2 + 4 * h(7) * Math.max(0.3, 1 - s * 2), vv = vy + 330 * s, l = Math.hypot(vx, vv) || 1; for (let j = L; j >= 0; j--) fxPx(q, Math.round(x - vx / l * j), Math.round(y - vv / l * j), T[j < 1 ? 4 : j < 2.2 ? 3 : 2]); } };
// what lies between the stones, kicked up: moss, and the red leaves, that come down slower than they went up
FX_KINDS.reFfBits = (q, e, u, dt) => { const D = e.dir || 1, sd = (e.seed || 1) + 660, G = ['#232c1c', '#4a5a30', '#7c8c48'], R = ['#4a1420', '#9c2834', '#d85048']; for (let i = 0; i < (e.n || 8); i++) { const h = j => hash2(i, j, sd), leaf = i % 2, s = dt - 0.04 * h(4); if (s <= 0 || hash2(i, 9, sd) < bxFade(u, 0.75)) continue; const vx = D * (20 + 70 * h(1)) + (h(2) - 0.5) * 30, vy = -(50 + 80 * h(3)), x0 = e.x + (h(5) - 0.5) * 14, y0 = e.y + (h(6) - 0.3) * 6; let x, y; if (leaf) { const r = 1 - Math.exp(-s * 5); x = x0 + vx * r * 0.32 + Math.sin(s * 6 + i) * 3 * Math.min(1, s * 2); y = Math.min(y0 + 2, y0 + vy * r * 0.3 + 26 * s * s + 9 * s); } else { x = x0 + vx * Math.min(s, 0.7); y = Math.min(y0 + 2, y0 + vy * s + 190 * s * s); } const X = Math.round(x), Y = Math.round(y), f = Math.sin(s * 9 + i * 2), C = leaf ? R : G; if (leaf) { q.fillStyle = C[f > 0 ? 2 : 1]; q.fillRect(X - 1, Y, Math.abs(f) > 0.4 ? 3 : 2, 1); q.fillStyle = C[f > 0 ? 1 : 0]; q.fillRect(X, Y + 1, Math.abs(f) > 0.4 ? 2 : 1, 1); } else { q.fillStyle = C[1]; q.fillRect(X - 1, Y - 1, 3, 2); q.fillStyle = C[2]; q.fillRect(X - 1, Y - 1, 2, 1); q.fillStyle = C[0]; q.fillRect(X, Y + 1, 2, 1); } } };
// the stones left wet: long low glints lying in the joints     { x, y, w, h }
FX_KINDS.reFfWet = (q, e, u, dt) => { const T = REFF_WATER, sd = (e.seed || 1) + 680, up = clamp(dt / 0.25, 0, 1), gone = bxFade(u, 0.5); for (let i = 0; i < (e.n || 26); i++) { const h = j => hash2(i, j, sd); if (h(1) > up || h(2) < gone) continue; const a = h(3) * TAU, r = Math.sqrt(h(4)), X = Math.round(e.x + Math.cos(a) * r * e.w), Y = Math.round(e.y + Math.sin(a) * r * e.h), L = Math.round(3 + 8 * h(5) * (1 - r * 0.5)); q.fillStyle = T[1]; q.fillRect(X - 1, Y + 1, L + 2, 1); q.fillStyle = T[h(6) > 0.6 ? 3 : 2]; q.fillRect(X, Y, L, 1); if (h(6) > 0.82) { q.fillStyle = T[4]; q.fillRect(X + (L >> 1), Y, 2, 1); } } };

// ---- a bank of fog, standing on the floor: painted once in long strips, laid down in narrow slices as high as they need to be
const REFF_BANK = { W: 256, H: 60, C: [], get(i) {
  if (this.C[i]) return this.C[i]; const { W, H } = this, c = document.createElement('canvas'); c.width = W + 8; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W + 8, H), P = new Uint32Array(im.data.buffer), T = REFF_FOG.map(PK), n1 = (x, y, px, sd) => { const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy), v = (a, b) => hash2(((a % px) + px) % px, b, sd); return lerp(lerp(v(ix, iy), v(ix + 1, iy), fx), lerp(v(ix, iy + 1), v(ix + 1, iy + 1), fx), fy); };
  for (let x = 0; x < W + 8; x++) { const X = x % W, top = 4.6 * n1(X / 21.333, 0, 12, 71 + i) + 2.4 * n1(X / 6.4, 3, 40, 73 + i); for (let y = 0; y < H; y++) { const d = y - top; if (d < 0) continue; const f = n1(X / 25.6 + 0.7 * n1(X / 16, y / 7, 16, 75 + i), (y + 6 * n1(X / 32, 1, 8, 77 + i)) / 8.5, 10, 79 + i), l = 3.05 - d * 0.058 - (f > 0.5 ? 0 : (0.5 - f) * 2.6) + (f > 0.62 && f < 0.7 ? 0.5 : 0) + (bayer(X, y) - 0.5) * 0.9; P[y * (W + 8) + x] = T[d < 1 ? (n1(X / 10, 9, 25.6 | 0, 81 + i) > 0.35 ? 4 : 3) : clamp(Math.round(l), 1, 3)]; } }
  g.putImageData(im, 0, 0); return (this.C[i] = c); } };
// i which strip, from x0 to x1 with its foot at y (a number, or where it is at x), h(x) its height there, sc how far it has drifted
function reFfBank(q, i, x0, x1, y, h, sc = 0, st = 4) { const c = REFF_BANK.get(i % 3), W = REFF_BANK.W, fy = typeof y === 'function'; for (let X = Math.floor(x0); X < x1; X += st) { const z = Math.min(REFF_BANK.H, Math.round(h(X + st / 2))); if (z < 3) continue; const sx = ((Math.floor(X + sc) % W) + W) % W, Y = Math.round(fy ? y(X + st / 2) : y); q.drawImage(c, sx, 0, st, z, X, Y - z, st, z); } }
const reFfHump = (x, m, w) => Math.exp(-((x - m) / w) * ((x - m) / w));
// a bank that stands somewhere for a while     o: { x, w, y, h, in, out, drift, sway }
function reFfStandBank(t0, life, o) { for (const [dy, k, i] of o.two === false ? [[0, 1, o.i || 0]] : [[-5, 1, 0], [3, 0.82, 1]]) sfkStand(t0, life, o.y + dy, (q, s) => { const a = smooth(clamp(s / (o.in || 0.4), 0, 1)) * smooth(clamp((life - s) / (o.out || 0.6), 0, 1)); q.globalAlpha = 0.94; reFfBank(q, i, o.x - o.w, o.x + o.w, x => o.y + dy - 4 * ((x - o.x) / o.w) ** 2 + 2.4 * reFfN(x * 0.13, 51 + i), x => o.h * k * a * Math.pow(Math.max(0, 1 - ((x - o.x) / o.w) ** 2), 0.6) * (0.85 + 0.15 * Math.sin(x * 0.05 + s * 2)), s * (o.drift || 9)); q.globalAlpha = 1; }); }

// ---------------------------------------------------------------- what each hit is: one tear, the way it pulls
const REFF_PRINT = ['#1a1830', '#2b3350', '#566890', '#8a9dc0'];
{
  const rag = (o, d, p) => o.put('reFfRag', Object.assign({ dir: d, life: 0.64 }, p));
  Object.assign(FOE_SHAPES, {
    // low at the sleeve, low behind the knee, down off the shoulder, and over the top
    ffRelay: (V, o) => { const two = ffPackOf(o.a).n === 2, back = o.i === 1 || (two && o.i === 3), d = back ? o.side : -o.side;
      rag(o, d, [{ R: 62, W: 0.25, P: [[-0.92, 0.42], [-0.62, -0.12], [0, -0.34], [0.8, -0.12]], y: 0, n: 3 }, { R: 70, W: 0.25, P: [[-0.95, 0.34], [-0.45, 0.02], [0.25, -0.02], [1, 0.16]], y: 0, n: 4 }, { R: 74, W: 0.27, P: [[-0.55, 0.36], [-0.74, -0.3], [-0.3, -0.72], [0.5, -0.34]], y: 0, n: 4, open: 0.11 }, { R: 62, W: 0.4, P: [[-0.55, 0.46], [-0.95, -0.3], [-0.62, -1.02], [0.12, -1.16], [0.72, -0.66]], y: 0, n: 6, open: 0.15, life: 0.78 }][o.i]); },
    // in passing: thin and long; then the deep one
    ffRelay1: (V, o) => (o.last ? rag(o, -o.side, { R: 64, W: 0.37, P: [[-0.42, 0.44], [-0.62, -0.24], [-0.34, -0.86], [0.55, -0.98]], y: 0, n: 6, open: 0.18, life: 0.78 }) : rag(o, o.side, { R: 84, W: 0.19, P: [[-0.06, 0.32], [0.16, -0.08], [0.6, -0.3], [1.16, -0.2]], y: 0, n: 3, open: 0.09, life: 0.6 })),
    // two short ones, and one that goes with the head: over, back and over again
    ffSnap: (V, o) => (o.i === 0 ? rag(o, -o.side, { R: 56, W: 0.27, P: [[-0.95, 0.44], [-0.6, 0.04], [0.1, 0.02], [0.6, 0.2]], y: 0, n: 3, life: 0.56 }) : o.i === 1 ? rag(o, o.side, { R: 60, W: 0.27, P: [[-0.2, 0.44], [0.1, -0.2], [0.55, -0.72], [1.02, -0.86]], y: 0, n: 3, life: 0.56 }) : rag(o, -o.side, { R: 66, W: 0.2, P: [[-0.5, 0.42], [-1, -0.02], [-0.3, -0.36], [0.62, -0.42], [0.3, -0.84], [-0.62, -0.96], [-0.7, -1.3], [0.2, -1.42]], y: 0, n: 4, open: 0.34, life: 0.92, sag: 0.6 })),
    // it goes through the fog chest first: the most of it thrown on ahead, the rest folded back the other way
    ffLunge: (V, o) => { rag(o, o.side, { R: 68, W: 0.33, P: [[0.02, 0.44], [0.4, -0.02], [0.72, -0.72], [1.28, -1.06]], y: 0, n: 5, open: 0.1, life: 0.82 }); rag(o, -o.side, { R: 56, W: 0.27, P: [[0.24, 0.5], [0.66, 0.16], [1.08, -0.2], [1.6, -0.26]], y: 0, n: 4, open: 0.1, life: 0.76, seed: 77 }); },
    // the deepest: pulled down out of the air, all the way to the stones
    ffHowl: (V, o) => rag(o, -o.side, { R: 64, W: 0.4, P: [[-0.36, 0.44], [-0.84, -0.4], [-0.6, -1.08], [0.08, -1.2], [0.64, -0.62], [0.82, -0.1]], y: 0, n: 6, open: 0.24, life: 0.92 }),
    ffFade: (V, o) => rag(o, o.i === 3 ? o.side : -o.side, [{ dk: 1, open: 0.05, R: 64, W: 0.31, P: [[-0.8, 0.3], [-0.7, -0.24], [-0.1, -0.5], [0.7, -0.26]], y: 0, n: 4 }, { dk: 1, open: 0.05, R: 68, W: 0.32, P: [[-0.5, 0.3], [-0.76, -0.3], [-0.2, -0.76], [0.6, -0.6]], y: 0, n: 4 }, { dk: 1, open: 0.05, R: 72, W: 0.33, P: [[-0.7, 0.3], [-0.86, -0.3], [-0.3, -0.7], [0.6, -0.22]], y: 0, n: 5 }, { R: 74, W: 0.42, P: [[0.02, 0.44], [0.46, -0.06], [0.7, -0.8], [1.3, -1.3]], y: 0, n: 4, open: 0.11, life: 0.95 }][o.i]),
    ffLull: (V, o) => o.put('reFfWater', { y: 'floor', dir: o.side, n: 6 + 6 * o.i, k: 0.7, life: 0.5 }),
  });
  reQuietSnd('ffSnap', 'ffLunge', 'ffHowl', 'ffFade', 'ffRelay', 'ffRelay1', 'ffLull');
}

// ---------------------------------------------------------------- its voice, and its feet on wet stone
Object.assign(SOUNDS, {
  ffPad(S, t) { S.burst(t, { dur: 0.04, f: 700, f1: 220, type: 'lowpass', gain: 0.12, air: 0.1 }); S.burst(t + 0.006, { dur: 0.008, f: 5200, q: 5, gain: 0.05, air: 0 }); S.burst(t + 0.017, { dur: 0.007, f: 4300, q: 6, gain: 0.035, air: 0 }); S.noise(t + 0.01, 0.05, { filter: 'highpass', f0: 3600, f1: 5200, gain: 0.018, attack: 0.004 }); },
  reFfClaws(S, t, k = 1) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.018 + 0.006 * (i % 2), { dur: 0.009, f: 3400 + 420 * ((i * 7) % 5), q: 6, gain: 0.055 * k, air: 0.05 }); S.scrape(t, { dur: 0.12, f0: 3000, f1: 1500, q: 3, gain: 0.045 * k, flutter: 70, peak: 0.3 }); },
  reFfWetS(S, t, k = 1) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 3400, q: 0.8, gain: 0.075 * k, attack: 0.008 }); S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.1 * k }); for (let i = 0; i < 3; i++) S.burst(t + 0.09 + i * 0.05, { dur: 0.012, f: 2200 + 500 * i, q: 8, gain: 0.025 * k }); },
  reFfBreath(S, t, k = 1) { S.noise(t, 0.34, { filter: 'bandpass', f0: 420, f1: 620, q: 2.4, gain: 0.06 * k, attack: 0.12 }); S.tone(t, 0.32, { type: 'sine', f0: 66, f1: 58, gain: 0.045 * k, attack: 0.1 }); S.scrape(t + 0.03, { dur: 0.28, f0: 300, f1: 240, q: 4, gain: 0.04 * k, flutter: 24, peak: 0.5 }); },
  // the head going in: a short low rush of air
  reFfRush(S, t, k = 1) { S.swish(t, { dur: 0.13 + 0.03 * k, f0: 240, fp: 860 - 90 * k, f1: 320, q: 0.9, gain: 0.13 + 0.035 * k, peak: 0.62, pan: 0.25, air: 0.2 }); },
  // it takes hold: soft, close, no clack
  reFfBite(S, t, k = 1) { S.thump(t, { f0: 170 - 30 * k, f1: 62, dur: 0.09 + 0.03 * k, gain: 0.2 + 0.07 * k }); S.burst(t, { dur: 0.05, f: 1100, f1: 420, type: 'lowpass', gain: 0.17 }); S.burst(t + 0.004, { dur: 0.014, f: 2500, q: 1.6, gain: 0.09 }); },
  // and tears: wet cloth, longer the deeper it goes
  reFfTear(S, t, k = 1) { const d = 0.13 + 0.09 * k; S.scrape(t, { dur: d, f0: 1500 - 180 * k, f1: 620, q: 1.5, gain: 0.12, flutter: 46 - 7 * k, peak: 0.35 }); S.noise(t, d * 1.15, { filter: 'bandpass', f0: 2300, f1: 850, q: 0.9, gain: 0.07 + 0.015 * k, attack: 0.015 }); if (k > 1.6) { S.noise(t + 0.02, d * 1.5, { filter: 'lowpass', f0: 520, f1: 150, q: 0.7, gain: 0.14, attack: 0.04 }); S.thump(t, { f0: 92, f1: 40, dur: 0.24, gain: 0.24 }); } },
  reFfPush(S, t, k = 1) { SOUNDS.reFfClaws(S, t, 0.9 * k); S.thump(t, { f0: 120, f1: 60, dur: 0.08, gain: 0.13 * k }); S.swish(t + 0.05, { dur: 0.26, f0: 360, fp: 980, f1: 480, q: 0.8, gain: 0.09 * k, peak: 0.5, pan: 0.4 }); },
  // the lake coming over the fence: air and water, hardly a sound, then everywhere
  reFfPour(S, t, d = 1.3) { S.noise(t, d, { filter: 'lowpass', f0: 240, f1: 700, q: 0.6, gain: 0.13, attack: d * 0.5, air: 0.4 }); S.noise(t + 0.1, d, { filter: 'bandpass', f0: 1400, f1: 2300, q: 0.7, gain: 0.03, attack: d * 0.6, air: 0.5 }); S.tone(t, d, { type: 'sine', f0: 52, f1: 44, gain: 0.07, attack: d * 0.4 }); },
  // and the whole of it thrown open
  reFfOpen(S, t) { S.noise(t, 0.55, { filter: 'bandpass', f0: 420, f1: 2600, q: 0.7, gain: 0.17, attack: 0.03, air: 0.4 }); S.thump(t, { f0: 88, f1: 34, dur: 0.36, gain: 0.38 }); S.noise(t + 0.4, 1, { filter: 'bandpass', f0: 2600, f1: 900, q: 0.8, gain: 0.05, attack: 0.15, air: 0.5 }); for (let i = 0; i < 6; i++) S.burst(t + 0.7 + i * 0.11 + 0.03 * (i % 2), { dur: 0.012, f: 1900 + 330 * ((i * 5) % 7), q: 9, gain: 0.03, air: 0.4 }); },
  ffHowl(S, t) { for (const [m, g] of [[1, 0.085], [2.005, 0.02]]) { S.tone(t, 0.34, { type: 'triangle', f0: 250 * m, f1: 415 * m, gain: g * 0.9, attack: 0.12, air: 0.6 }); S.tone(t + 0.28, 0.72, { type: 'triangle', f0: 415 * m, f1: 392 * m, gain: g, attack: 0.05, air: 0.7 }); S.tone(t + 0.92, 0.4, { type: 'triangle', f0: 392 * m, f1: 262 * m, gain: g * 0.8, attack: 0.04, air: 0.7 }); } S.noise(t, 1.25, { filter: 'bandpass', f0: 520, f1: 760, q: 4, gain: 0.045, attack: 0.3, air: 0.5 }); },
});

// ---------------------------------------------------------------- its keys: the hits stay where they are
{
  const home = (a, b, c) => [[a, 'turn', 0.2, 'in'], [b, 'lopeHome', b - a, 'lin'], [c, 'home', c - b, 'out']];
  reKeys('ffSnap', { lead: [[0.22, 'lope1', 0.22, 'in'], [0.5, 'lope2', 0.28, 'lin'], [0.68, 'sfBrake', 0.14, 'out'], [0.82, 'sfBow', 0.14]], blows: [
    [[-0.05, 'sfBow', 0.05], [0, 'sfLo', 0.05, 'in'], [0.13, 'sfHop', 0.09, 'out']],
    [[-0.13, 'sfLand', 0.08, 'in'], [-0.05, 'sfLand', 0.05], [0, 'sfHi', 0.05, 'in'], [0.15, 'sfHop2', 0.11, 'out']],
    [[-0.3, 'sfSit', 0.18, 'out'], [-0.1, 'sfSit', 0.1], [-0.05, 'sfIn', 0.05, 'in'], [0, 'sfClamp', 0.05, 'in'], [0.1, 'sfShakeA', 0.1], [0.21, 'sfShakeB', 0.11], [0.32, 'sfShakeC', 0.11], [0.44, 'sfLet', 0.12, 'out']]],
    tail: [[0.58, 'sfBack', 0.14], ...home(0.78, 1.1, 1.26)], end: 1.28 });
  reKeys('ffLunge', { lead: [[0.24, 'luLow', 0.24], [0.42, 'luA', 0.18, 'in'], [1.02, 'luB', 0.6, 'lin'], [1.16, 'luT1', 0.12], [1.28, 'luT2', 0.12], [1.42, 'luCoil', 0.14, 'out']], blows: [
    [[-0.32, 'luCoil', 0.08], [-0.22, 'luUp', 0.1, 'in'], [-0.06, 'luAir', 0.16, 'lin'], [0, 'luHit', 0.06, 'in'], [0.16, 'luHang', 0.14, 'out']]],
    tail: [[0.46, 'luHang2', 0.3], [0.66, 'luOff', 0.16, 'in'], ...home(0.92, 1.3, 1.47)], end: 1.5 });
  reKeys('ffHowl', { lead: [[0.3, 'hoSit', 0.3], [0.58, 'hoUp', 0.24, 'out'], [0.86, 'hoFull', 0.28], [1.18, 'hoRoll', 0.32], [1.5, 'hoHold', 0.32], [1.74, 'hoDown', 0.2, 'in'], [1.94, 'hoCoil', 0.18]], blows: [
    [[-0.36, 'hoCoil', 0.06], [-0.27, 'hoUp0', 0.09, 'in'], [-0.05, 'hoAir', 0.22, 'lin'], [0, 'hoBite', 0.05, 'in'], [0.18, 'hoDrag', 0.18, 'out']]],
    tail: [[0.42, 'hoLow', 0.2], [0.58, 'sfBack', 0.14], ...home(0.72, 1.02, 1.16)], end: 1.18 });
  reKeys('ffFade', { lead: [[0.34, 'foLow', 0.34], [0.62, 'foUnder', 0.28], [0.8, 'foWade', 0.18]], blows: [
    [[-0.26, 'foWade', 0.1], [-0.12, 'foWind', 0.12], [-0.05, 'foWind', 0.07], [0, 'foRipLo', 0.05, 'in'], [0.14, 'foPull', 0.12, 'out'], [0.26, 'foWade', 0.12, 'in']],
    [[-0.16, 'foWade', 0.1], [-0.05, 'foWind', 0.09], [0, 'foRipHi', 0.05, 'in'], [0.1, 'foPull2', 0.09, 'out'], [0.19, 'foWade', 0.09]],
    [[-0.12, 'foWade', 0.06], [-0.05, 'foWind', 0.07], [0, 'foRipLo', 0.05, 'in'], [0.16, 'foPull2', 0.14, 'out'], [0.32, 'foWade', 0.16, 'in']],
    [[-0.62, 'foFar', 0.14], [-0.44, 'foFar', 0.1], [-0.28, 'foCoil', 0.16], [-0.2, 'foLeap0', 0.08, 'in'], [-0.1, 'foLeap', 0.1, 'lin'], [-0.03, 'foDive', 0.07, 'lin'], [0, 'foOn', 0.03, 'in'], [0.18, 'foHang', 0.16, 'out']]],
    tail: [[0.44, 'foHang', 0.2], [0.6, 'foOff', 0.14, 'in'], [0.74, 'foStand', 0.14], ...home(0.92, 1.22, 1.36)], end: 1.4 });
  const relay = { lead: [[0.2, 'prGrowl', 0.2], [0.5, 'prLope1', 0.3, 'in'], [0.84, 'prLope2', 0.34, 'lin'], [1.02, 'prSet', 0.16, 'out']] }, A1 = [[-0.12, 'prCock', 0.14], [-0.05, 'prCock', 0.07], [0, 'prBite', 0.05, 'in'], [0.18, 'prBiteF', 0.16, 'out']];
  reKeys('ffRelay', Object.assign({}, relay, { blows: [A1, [[-0.1, 'prBiteF', 0.1], [0.06, 'prOutUp', 0.16, 'out']], [[0, 'prCoilUp', 0.2]], [[-0.26, 'prCoilUp', 0.1], [-0.18, 'prLeap0', 0.08, 'in'], [-0.06, 'prLeapAir', 0.12, 'lin'], [0, 'prLeapBite', 0.06, 'in'], [0.2, 'prLand', 0.18, 'out']]],
    tail: [[0.4, 'prLand', 0.2], [0.54, 'sfBack', 0.14], ...home(0.74, 1.04, 1.2)], end: 1.22 }));
  reKeys('ffRelay1', Object.assign({}, relay, { blows: [[[-0.12, 'prCock', 0.14], [-0.05, 'prCock', 0.07], [0, 'prBite', 0.05, 'in'], [0.14, 'prPass', 0.12]], [[-0.6, 'prRound1', 0.14, 'in'], [-0.42, 'prRound2', 0.18, 'lin'], [-0.27, 'prSetB', 0.13, 'out'], [-0.13, 'prCockB', 0.12], [-0.05, 'prCockB', 0.08], [0, 'prBiteB', 0.05, 'in'], [0.2, 'prBiteBF', 0.18, 'out']]],
    tail: [[0.44, 'prBackB', 0.2], [0.72, 'prHomeA', 0.28, 'in'], [1.0, 'lopeHome', 0.28, 'lin'], [1.26, 'home', 0.26, 'out']], end: 1.3 }));
  const R = MOVES.ffRelay; if (R) {
    R.alt2 = [A1, [[0, 'prSlide', 0.26, 'out']], [[-0.12, 'prCockL', 0.14], [-0.05, 'prCockL', 0.07], [0, 'prBiteL', 0.05, 'in'], [0.18, 'prBiteLF', 0.16, 'out']], [[0, 'prWatch', 0.3]]];
    R.mates = { B3: [[0.3, 'mWake', 0.24], [0.76, 'mbUp', 0.46, 'in'], [1.12, 'mbPast', 0.36, 'lin'], [1.32, 'mbTurn', 0.2, 'out'], [1.48, 'mbSet', 0.14], [1.6, 'mbCock', 0.12], [1.67, 'mbCock', 0.07], [1.72, 'mbBite', 0.05, 'in'], [1.92, 'mbBiteF', 0.18, 'out'], [2.22, 'mbOff', 0.28], [2.9, 'mbWatch', 0.4], [3.24, 'mbRun3', 0.34, 'in'], [3.64, 'mbRun4', 0.4, 'lin'], [3.88, 'mHome', 0.24, 'out']],
      B2: [[0.3, 'mWake', 0.24], [0.76, 'mbUp', 0.46, 'in'], [1.12, 'mbPast', 0.36, 'lin'], [1.32, 'mbTurn', 0.2, 'out'], [1.48, 'mbSet', 0.14], [1.6, 'mbCock', 0.12], [1.67, 'mbCock', 0.07], [1.72, 'mbBite', 0.05, 'in'], [1.92, 'mbBiteF', 0.18, 'out'], [2.16, 'mbOff2', 0.24], [2.32, 'mbCoil', 0.16], [2.44, 'mbCoil', 0.12], [2.52, 'mbLeap0', 0.08, 'in'], [2.64, 'mbLeapAir', 0.12, 'lin'], [2.7, 'mbLeapBite', 0.06, 'in'], [2.92, 'mbLand', 0.2, 'out'], [3.14, 'mbBack', 0.22], [3.5, 'mbRun3', 0.36, 'in'], [3.74, 'mbRun4', 0.24, 'lin'], [3.88, 'mHome', 0.14, 'out']],
      C3: [[0.42, 'mWake', 0.26], [0.96, 'mcIn1', 0.46, 'in'], [1.44, 'mcIn2', 0.48, 'lin'], [1.72, 'mcSet', 0.28, 'out'], [1.98, 'mcCock', 0.16], [2.05, 'mcCock', 0.07], [2.1, 'mcBite', 0.05, 'in'], [2.3, 'mcBiteF', 0.18, 'out'], [2.56, 'mcOff', 0.24], [2.84, 'mcTurn', 0.26, 'in'], [3.3, 'mcRun', 0.46, 'in'], [3.68, 'mcRun2', 0.38, 'lin'], [3.88, 'mHome', 0.2, 'out']] };
  }
  reKeys('ffLull', { lead: [[0.3, 'slDown', 0.3], [0.8, 'slDraw', 0.5, 'out']], blows: [[[-0.6, 'slDraw', 0.1], [-0.3, 'slLow', 0.3, 'in'], [0, 'slLow', 0.3], [0.26, 'slLowF', 0.26]], [[-0.5, 'slBreath', 0.24], [-0.24, 'slRise', 0.24], [-0.04, 'slHowl', 0.2, 'out'], [0.4, 'slHold', 0.44], [0.84, 'slDone', 0.4]]], tail: [[0.86, 'slDone', 0.1], [1.24, 'home', 0.38]], end: 1.26 });
}

// ---------------------------------------------------------------- where it goes under the fog: round them, a bite from each of three sides, and off toward the lake for the last
function reFfWay(a) {
  if (a.reFfW) return a.reFfW; const H = a.actor, tg = a.target, h = Math.sign(H.x - tg.x) || 1, l = a.blows.map(b => b.L - a.t0), far = clamp(Math.abs(H.x - tg.x) * 0.66, 84, 128), cy = y => clamp(y, 202, 344), W = (t, x, y, f, stop) => ({ t, x: tg.x + h * x, y: cy(tg.y + y), f, stop }), L = [{ t: 0.44, x: H.x, y: H.y, stop: 1, f: 0 }];
  const D = Math.abs(H.x - tg.x); L.push(W(l[0] - 0.78, lerp(D, 34, 0.52), 18), W(l[0] - 0.48, 14, 27), W(l[0] - 0.24, -60, 17), W(l[0] - 0.08, -41, 1, 180, 1), W(l[0], -30, 0, 180, 1), W(l[0] + 0.15, -36, 0, 180, 1), W(l[0] + 0.3, -14, 31), W(l[0] + 0.44, 56, 22), W(l[1] - 0.07, 41, -2, 0, 1), W(l[1], 30, 0, 0, 1), W(l[1] + 0.1, 35, 2, 0, 1), W(l[1] + 0.2, 14, 31), W(l[2] - 0.13, -58, 23), W(l[2] - 0.05, -40, 8, 180, 1), W(l[2], -29, 5, 180, 1), W(l[2] + 0.17, -36, 7, 180, 1), W(l[2] + 0.4, -6, -36), W(l[3] - 0.62, far, -52, 0, 1), W(l[3] - 0.24, far, -52, 0, 1), W(l[3] - 0.1, lerp(far, 30, 0.6), -22, 0), W(l[3], 30, 0, 0, 1));
  a.reFfFar = { x: far, h }; return (a.reFfW = L);
}
function reFfAt(a, s) { const L = reFfWay(a); let i = 0; while (i < L.length - 2 && s >= L[i + 1].t) i++; const p = L[i], q = L[i + 1], T = Math.max(0.001, q.t - p.t), u = clamp((s - p.t) / T, 0, 1), sl = (k, c) => { const e = L[k]; if (!e || e.stop || !L[k - 1] || !L[k + 1]) return 0; return (L[k + 1][c] - L[k - 1][c]) / Math.max(0.001, L[k + 1].t - L[k - 1].t); }, f = c => { const a0 = sl(i, c) * T, b0 = sl(i + 1, c) * T, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p[c] + (u3 - 2 * u2 + u) * a0 + (3 * u2 - 2 * u3) * q[c] + (u3 - u2) * b0; }; return { x: f('x'), y: f('y'), f: u < 0.5 ? p.f : q.f }; }
{
  const A = ART.fogfang, state0 = A.state, run0 = ffRunAt;
  // (it turns toward us when it runs toward us: the runs' facing had that the other way round)
  ffRunAt = function () { const q = run0.apply(this, arguments); if (q) q.yaw = -q.yaw; return q; };
  // its feet: a wet print and a little water at each, wherever it runs
  ffStride = function (v, p, t, act) {
    const r = v.ffRun && v.ffRun.act === act ? v.ffRun : (v.ffRun = { act, x: v.x, y: v.y, d: 0, n: 0 }), dx = v.x - r.x; r.d += Math.hypot(dx, (v.y - r.y) * 0.8); r.x = v.x; r.y = v.y; p.gait = Math.round(r.d / 22 * 32) / 32; const n = Math.round(p.gait * 2 + 0.3);
    if (n !== r.n && (p.run || 0) > 0.25 && (p.air || 0) < 0.5) { if (n % 2 === 0) Sfx.play('ffPad', 0); reFfPrint(v, t, Math.sign(dx) || -1, n); } r.n = n;
  };
  A.state = function (v, p, t, a) {
    const F = View.F, act = F && F.act;
    if (a && a.id === 'ffFade' && !v.u.down) {
      animalTail(v, p, t, a); const s = animalClock(a, t) - a.t0, W = reFfWay(a);
      if (s > W[0].t && s < W[W.length - 1].t) {
        const c = reFfAt(a, s), b = reFfAt(a, s - 0.03), e = reFfAt(a, s + 0.03), vx = e.x - b.x, vy = e.y - b.y, sp = Math.hypot(vx, vy) / 0.06, k = c.f == null ? 1 : smooth(clamp(sp / 260 - 0.35, 0, 1)), face = c.f == null ? 0 : a.reFfFar.h > 0 ? c.f : 180 - c.f; v.x = Math.round(c.x); v.y = Math.round(c.y); v.flip = false;
        const run = Math.atan2(vy * 0.7, -vx) / D2R; p.yaw = sp < 20 ? face : face + turnD(run - face) * k; if ((p.air || 0) < 0.3) { p.go = clamp(sp / 90, 0, 1); p.run = clamp(sp / 160 - 0.3, 0, 1); } const r = v.ffRun && v.ffRun.act === a ? v.ffRun : (v.ffRun = { act: a, x: v.x, y: v.y, d: 0, n: 0 }); r.d += Math.hypot(v.x - r.x, v.y - r.y); r.x = v.x; r.y = v.y; p.gait = Math.round(r.d / 24 * 32) / 32; ffFace(v, p, null, t, false); v.ffFaced = true;
      }
      if (!v.ffFaced) ffFace(v, p, null, t, true); v.ffFaced = false; animalSoften(v, p, t, ''); return;
    }
    // while one of them howls the others lift their heads to it, one after the other
    if (!a && act && act.id === 'ffHowl' && act.actor !== v.u && act.actor.kind === 'fogfang' && !v.u.down && !v.u.off) { const M = F.units.filter(o => o.side === 'enemy' && o.kind === 'fogfang' && o !== act.actor && !o.down), i = Math.max(0, M.indexOf(v.u)), s = t - act.t0 - 0.86 - i * 0.24, k = smooth(clamp(s / 0.3, 0, 1)) * (1 - smooth(clamp((t - act.t0 - 1.62 - i * 0.12) / 0.3, 0, 1))); p.neck += 62 * k; p.head += 44 * k; p.nl = (p.nl || 0) + 2 * k; p.lean -= 7 * k; p.ear += 0.8 * k; p.tail += 16 * k; }
    state0.call(this, v, p, t, a);
    if (a && !v.u.down && (p.run || 0) > 0.3 && (p.air || 0) < 0.4 && a.id !== 'ffRelay1') { const r = v.reFfR && v.reFfR.act === a ? v.reFfR : (v.reFfR = { act: a, x: v.x, d: 0, n: 0 }), dx = v.x - r.x; r.d += Math.abs(dx); r.x = v.x; const n = Math.floor(r.d / 12); if (n !== r.n) { r.n = n; reFfPrint(v, t, Math.sign(dx) || -1, n); } }
  };
}
function reFfPrint(v, t, d, n) { const x = v.x + (n % 2 ? 9 : -8) * d, y = v.y + (n % 2 ? 1 : -1); Fx.kind('rePrints', { P: [[t, x, y, 2]], T: REFF_PRINT, t0: t, life: 2.4, floor: true, seed: n + 3 }); Fx.kind('reFfWater', { x: x - d * 2, y, dir: -d, n: 4, k: 0.5, up: 46, w: 4, t0: t, life: 0.45, seed: n * 3 + 1 }); }

// ---------------------------------------------------------------- THE MOMENT (Fog Fangs): the lake comes over the fence and fills the whole floor. The last leap opens it like a curtain, from the fence to the one it's after
function reFfSheet(V, a) {
  const T0 = a.t0, H = a.actor, tg = a.target, L4 = () => a.blows[3].L, h = Math.sign(H.x - tg.x) || 1; reFfWay(a); const slope = Math.max(0.6, (a.reFfFar.x - 14) / 52);
  [203, 223, 244, 266, 289, 313, 338, 364].forEach((y, i) => sfkStand(T0 + 0.08, L4() - T0 + 1.9, y, (q, s0, t) => {
    const z = t - T0, up = smooth(clamp((z - 0.06 - i * 0.075) / 0.36, 0, 1)), z4 = t - L4(), drain = 1 - smooth(clamp((z4 - 0.6 - 0.05 * i) / 0.8, 0, 1)); if (up * drain <= 0.01) return;
    const av = V.of(H), wx = av ? av.x : -999, wd = av && z4 < 0 ? y - av.y : 99, bite = Math.min(...[0, 1, 2].map(j => { const e = t - a.blows[j].L; return e > -0.08 && e < 0.4 ? Math.abs(e) * 2.5 : 1; })), base = i ? 35 : 38;
    // it gives way round whoever stands in it: to the knee, no higher; and round the wolf, to its eyes
    const D = []; for (const v of V.vis) if (v && v.u !== H && !v.u.off && y - v.y > -1 && y - v.y < 27) D.push([v.x, y - v.y + 12, 22]); if (wd > -1 && wd < 27) D.push([wx, wd + (bite < 1 ? 7 : 13.5), 26]);
    const u = clamp((y - tg.y + 52) / 52, 0, 1), op = easeOut(clamp((z4 - (y <= tg.y + 16 ? -0.24 + 0.24 * u : 0.05 * (1 + (y - tg.y) / 40))) / 0.17, 0, 1)), low = y > tg.y + 16, hw = op * ((low ? 30 : 42) + 40 * smooth(clamp(z4 / 0.5, 0, 1))), cx = tg.x + h * (low ? 8 : 8 + Math.max(0, tg.y - y) * slope), pile = 15 * op * Math.exp(-Math.max(0, z4) * 2.4), sc = z * 13 + i * 61 - (1 - up) * 30;
    const f = x => { let k = base * (0.86 + 0.08 * Math.sin(x * 0.021 + z * 0.9 + i * 2.1) + 0.06 * Math.sin(x * 0.057 - z * 1.5 + i)); for (const [X, c, w] of D) { const e = (x - X) / w; k = Math.min(k, c + 7 * e * e); } if (wd > -22 && wd < 0) k += 5 * reFfHump(x, wx, 30); if (op > 0) { const d = Math.abs(x - cx) - hw; if (d < 0) return 0; k = (k + 15) * smooth(clamp((d + 6 * reFfN(x * 0.11, 43 + i)) / (38 + 9 * (i % 3)), 0, 1)) - 15 + ((x - cx) * h < 0 ? 1.5 : 0.7) * pile * reFfHump(d, 30, 17); } const dr = drain >= 1 ? 1 : smooth(clamp(drain * 1.7 - 0.7 * reFfN(x * 0.034 + i * 3, 41), 0, 1)); k = (k + 15) * up * dr; return k - 15 * (1 - up * dr); };
    q.globalAlpha = 0.96; if (op > 0) { const l = cx - hw, r = cx + hw; reFfBank(q, i, -24, l - 64, y + 15, f, sc, 3); reFfBank(q, i, Math.max(-24, Math.floor(l - 64)), l, y + 15, f, sc, 1); reFfBank(q, i, Math.max(-24, r), Math.min(AW + 24, r + 64), y + 15, f, sc, 1); reFfBank(q, i, Math.max(-24, r + 64), AW + 24, y + 15, f, sc, 3); } else reFfBank(q, i, -24, AW + 24, y + 15, f, sc, 3); q.globalAlpha = 1;
  }));
}
// (Lunge) fog lying on the stones between them: it slides through it on its belly, pushes it up ahead of its chest as it leaps, and it closes again behind
function reFfLane(V, a) {
  const T0 = a.t0, H = a.actor, tg = a.target, L1 = () => a.blows[0].L, h = Math.sign(H.x - tg.x) || 1, y0 = Math.min(tg.y, H.y) - 20, y1 = Math.max(tg.y, H.y) + 20, n = Math.round((y1 - y0) / 12), mx = (tg.x + H.x) / 2 - h * 14, rx = Math.abs(H.x - tg.x) / 2 + 56;
  for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n); sfkStand(T0 + 0.05, L1() - T0 + 1.4, y, (q, s, t) => {
    const av = V.of(H), wx = av ? av.x : 0, wy = av ? av.y : 0, z = t - L1(), rise = smooth(clamp((s - i * 0.03) / 0.55, 0, 1)) * (1 - smooth(clamp((z - 0.55) / 0.75, 0, 1))); if (rise <= 0.01) return; const fly = z < 0 ? clamp((z + 0.24) / 0.2, 0, 1) : 0, ny = Math.exp(-(((y - wy - 4) / 13) ** 2)), nt = Math.exp(-(((y - tg.y - 3) / 14) ** 2)), op = z > 0 ? easeOut(clamp(z / 0.13, 0, 1)) * nt : 0;
    q.globalAlpha = 0.95; reFfBank(q, i, mx - rx, mx + rx, y, x => { const my = lerp(tg.y, H.y, clamp((x - tg.x) / (H.x - tg.x || 1), 0, 1)), ed = Math.max(0, 1 - ((x - mx) / rx) ** 2), off = Math.exp(-(((y - my) / 21) ** 2)), wob = 0.8 + 0.2 * Math.sin(x * 0.05 + i * 2.3 + t * 1.4); let e = 17 * ed ** 0.45 * off * wob; if (z < 0) e = e * (1 - 0.8 * ny * reFfHump(x, wx, 26)) + ny * fly * (15 * reFfHump(x, wx - h * 32, 12) - 8 * reFfHump(x, wx + h * 26, 34)); else if (op > 0.02) { const d = Math.abs(x - tg.x) - 40 * op; e = lerp(e, e * smooth(clamp(d / 14, 0, 1)) + 13 * Math.exp(-z * 4) * reFfHump(d, 9, 9), Math.min(1, nt * 1.4)); } return e * rise; }, t * 8 + i * 47, 3); q.globalAlpha = 1;
  }); }
}
// (Howl) its breath: one column of fog, straight up out of it, leaning as it climbs; and the lake behind the fence rising to it
function reFfPlume(V, a) {
  const H = a.actor, T0 = a.t0, on = T0 + 0.6, off = T0 + 1.5, P = ffJoints(FF_POSES.hoFull), n = P.T(P.H(10.5, 0.5)), T = REFF_FOG, x0 = H.x + n.x, y0 = H.y + n.y - 1;
  sfkStand(on, 2.4, H.y - 1, (q, s, t) => { for (let y = Math.round(y0); y > Math.max(-10, y0 - 230); y--) { const age = (y0 - y) / 150, tau = t - age; if (tau < on || tau > off) continue; const end = Math.min(1, (tau - on) * 6, (off - tau) * 6), w = (2.4 + age * 17) * (0.7 + 0.55 * reFfN(tau * 10, 31)) * Math.sqrt(end), cx = x0 + Math.sin(age * 5 - t * 1.3) * age * 9 + age * age * 15, thin = clamp((t - off) * 0.7 + age * 0.12 - 0.1, 0, 1), xa = Math.round(cx - w * (0.85 + 0.3 * reFfN(tau * 23, 35))), xb = Math.round(cx + w * (0.85 + 0.3 * reFfN(tau * 21, 37))); for (let x = xa; x <= xb; x++) { if (hash2(x, y, 83) < thin) continue; const k = (x - xa) / Math.max(1, xb - xa), f = Math.sin(k * 6 + tau * 19 + 2.4 * reFfN(tau * 7, 33)); fxPx(q, x, y, T[x === xa ? 4 : k < 0.24 ? 3 : k > 0.82 ? 1 : f > 0.3 ? 3 : f > -0.5 ? 2 : 1]); } } });
  sfkStand(T0 + 0.7, 2.5, 199, (q, s, t) => { const k = smooth(clamp(s / 0.8, 0, 1)) * (1 - smooth(clamp((s - 1.4) / 1, 0, 1))); if (k > 0.01) reFfBank(q, 2, -24, AW + 24, 200, x => k * (9 + 40 * reFfHump(x, H.x - 14, 110)) * (0.86 + 0.14 * Math.sin(x * 0.04 + t * 2)), s * 14, 3); });
}
// (Sleep Howl) a bank that rolls out from under its chest along the floor, over the one it's for, and on. The second is twice as high
function reFfRoll(V, a, i) {
  const b = a.blows[i], H = a.actor, g = b.tgt || a.target, h = Math.sign(H.x - g.x) || 1, big = i ? 50 : 35, d0 = i ? 0.62 : 0.86, t0 = b.L - d0, X0 = H.x - h * 18, far = 74;
  for (const [n, dy, k, st] of [[0, -13, 0.92, 2], [1, -3, 1, 0], [2, 7, 0.54, 1]]) sfkStand(t0, d0 + 1.7, g.y + dy, (q, s, t) => {
    const lag = 0.03 * Math.abs(n - 1) * 1.6, p = clamp((t - t0 - lag) / (b.L - t0), 0, 1), z = Math.max(0, t - b.L - lag), xf = lerp(X0, g.x - h * 4, p * p * 0.45 + p * 0.55) - h * far * (1 - Math.exp(-z * 2.6)), dr = 1 - clamp((z - 0.3) / (i ? 1.05 : 0.8), 0, 1), grow = smooth(clamp(s / 0.3, 0, 1)); if (dr <= 0.01) return;
    const back = Math.min(1, z * 1.6) * 0.75, X1 = lerp(X0 + h * 12, g.x, back), lo = Math.min(xf, X1), hi = Math.max(xf, X1), hd = i ? 33 : 25, dep = [0.5, 1, 0.5][n];
    const foot = x => lerp(g.y, H.y, clamp((x - g.x) / (H.x - g.x || 1), 0, 1)) + dy + 6, N = V.vis.filter(v => v && v.u !== H && v.u !== g && !v.u.off).map(v => [v.x, foot(v.x) - v.y]).filter(v => v[1] > -1 && v[1] < 46), dip = (x, k) => { for (const [X, d] of N) { const e = (x - X) / 24; k = Math.min(k, d + 13 + 8 * e * e); } return k; };
    q.globalAlpha = 0.96; reFfBank(q, st, lo, hi, foot, x => { const d = (x - xf) * h + 3 * reFfN(x * 0.2 + t * 5, 45 + n), e = Math.abs(X1 - x); if (d < 0) return 0; const head = d < hd ? Math.pow(1 - ((hd - d) / hd) ** 2, 0.62) : 0.42 + 0.58 * Math.exp(-(((d - hd) / 44) ** 1.4)), lump = 0.8 + 0.4 * reFfN(x * 0.045 + n * 5 + t * 1.5, 47); return dip(x, big * k * head * lump * grow * Math.min(1, e / 18 + 0.1) + 6) * smooth(clamp(dr * 1.8 - 0.8 * reFfN(x * 0.05 + n * 3, 49), 0, 1)) * (p < 0.12 ? dep : 1); }, h * (xf - X0) * -0.9 + n * 40, 3); q.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- what each move does to the place
{
  const A = ART.fogfang, H0 = A.hitFx; void H0; const wet = (T, x, y, d, n, k, o) => Fx.kind('reFfWater', Object.assign({ x, y, dir: d, n, k, t0: T, life: 0.6, seed: Math.round(T * 61) % 97 }, o)), bits = (T, x, y, d, n, o) => Fx.kind('reFfBits', Object.assign({ x, y, dir: d, n, t0: T, life: 1.5, seed: Math.round(T * 53) % 89 }, o)), scrape = (T, P, life = 3) => Fx.kind('reFurrow', { P, T: REFF_WATER, t0: T, life, floor: true, seed: Math.round(T * 61) % 97 });
  Object.defineProperty(A, 'ghosts', { configurable: true, writable: true, value: false });
  A.noSwing = true; if (ART.fogfangGC) ART.fogfangGC.noSwing = true;          // (the shared swing: a whoosh and a puff of pale road dust. This road is wet stone)
  A.actFx = function (V, a, t, due, dir) {
    const K = reDo(V, a, t, due, dir), id = a.id, B = a.blows, T0 = a.t0, H = a.actor, av = V.of(H), tg = a.target, tv = V.of(tg); if (!av || !tv) return;
    const L = B.map(b => b.L), sn = (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o)), at = (k, T, fn) => K.once('k' + k, T, fn);
    // it takes hold, and it tears
    const bite = (i, k, d = dir, fn) => { if (K.live(i)) sn('ru' + i, L[i] - 0.09, 'reFfRush', k); K.hit(i, (b, x, y, out, v) => { K.play('reFfBite', b.L, k); K.play('reFfTear', b.L + 0.02, k); K.jolt('b' + i, b.L, 0.7 + 0.8 * k, { dir: d }); if (k > 0.7) wet(b.L, v.u.x - d * 4, v.u.y + 1, d, 5 + Math.round(5 * k), 0.6 + 0.25 * k); if (fn) fn(b, v.u.x, v.u.y, out, v); }); };
    // s seconds after blow i by the body's own clock: a hit holds everybody still for a moment, and what the body does next comes that much later
    const late = (k, i, s, fn) => { const b = B[i]; if (b && b.grade && K.live(i) && !(av.stagger && av.stagger.t0 > b.L - 0.1) && animalClock(a, t) >= b.L + s) at(k, t, fn); };          // (countered: it lets go, and does none of it)
    // it brakes on wet stone
    const brake = (k, T, o = {}) => at('br' + k, T, () => { const v = V.of(o.u || H) || av, d = o.d || dir; K.play('reFfClaws', T, 0.9); K.play('reFfWetS', T, 0.8); wet(T, v.x + d * 13, v.y + 1, d, 13, 1, { w: 12 }); scrape(T, [[T, v.x - d * 6, v.y + 1, 0.8], [T + 0.12, v.x + d * 15, v.y + 2, 1.8]]); });
    const push = (k, T, o = {}) => at('pu' + k, T, () => { const v = V.of(o.u || H) || av, d = o.d || dir; K.play('reFfPush', T, o.k || 1); wet(T, v.x - d * 12, v.y + 1, -d, 12, 1.05, { w: 10 }); bits(T, v.x - d * 14, v.y + 1, -d, 7); });
    if (id === 'ffSnap') {
      sn('br', T0 + 0.05, 'reFfBreath'); brake('a', T0 + 0.6); bite(0, 0.5); bite(1, 0.7); for (const i of [0, 1]) if (K.live(i)) at('hp' + i, L[i] + (i ? 0.17 : 0.23), T => { K.play('reFfClaws', T, 0.6); wet(T, av.x + dir * 9, av.y + 1, dir, 7, 0.65); });
      if (K.live(2)) sn('br2', L[2] - 0.32, 'reFfBreath', 1.2); bite(2, 1.9);
      // up and over, down and under, up again: from side to side, moss and leaves out from under its braced feet each time
      [0.05, 0.15, 0.27].forEach((s, i) => late('sh' + i, 2, s, T => { const v = V.of(B[2].tgt || tg), d = i3(i % 2), n = i === 1; K.play('reFfTear', T, 0.7 + 0.3 * i); K.jolt('sw' + i, T, 1 + 0.3 * i, { dir: n ? -dir : dir }); bits(T, av.x + dir * 12, av.y + 2, d, 6 + 2 * i); wet(T, (n ? v.u.x : av.x + dir * 10), v.u.y + 2, d, 8, 0.8); }));
    }
    if (id === 'ffLunge') {
      at('lane', T0 + 0.1, () => reFfLane(V, a)); sn('br', T0 + 0.35, 'reFfBreath', 0.8); for (let i = 0; i < 5; i++) sn('st' + i, T0 + 0.46 + i * 0.13, 'ffPad'); sn('t1', T0 + 1.08, 'reFfClaws', 0.5); sn('t2', T0 + 1.2, 'reFfClaws', 0.6); push('l', L[0] - 0.25, { k: 1.25 });
      bite(0, 2, dir, (b, x, y) => { wet(b.L + 0.02, x + dir * 10, y + 2, dir, 12, 1.15, { w: 16 }); K.light(x, y - 24, 44, b.L, 0.12, 0.2, [150, 190, 180]); }); if (K.live(0)) at('dr', L[0] + 0.62, T => { if (!a.done) return; K.play('reFfClaws', T, 0.7); wet(T, av.x, av.y + 1, -dir, 8, 0.7); });
    }
    if (id === 'ffHowl') {
      sn('br', T0 + 0.2, 'reFfBreath', 0.9); sn('how', T0 + 0.6, 'ffHowl'); sn('pour', T0 + 0.75, 'reFfPour', 1.2); at('pl', T0 + 0.5, () => reFfPlume(V, a)); push('h', L[0] - 0.29, { k: 1.2 });
      bite(0, 1.9); late('dg', 0, 0.04, T => { const v = V.of(B[0].tgt || tg), x = v.u.x, y = v.u.y; bits(T + 0.08, x - dir * 8, y + 2, -dir, 8); scrape(T, [[T, x + dir * 5, y + 1, 0.8], [T + 0.18, x - dir * 20, y + 3, 2.2]], 3.4); });
    }
    if (id === 'ffFade') {
      at('sheet', T0 + 0.05, () => { reFfSheet(V, a); }); sn('br', T0 + 0.1, 'reFfBreath', 0.9); sn('pour', T0 + 0.12, 'reFfPour', 1.5); sn('w1', L[0] - 0.5, 'reFfBreath', 0.5);
      for (const i of [0, 1, 2]) { const d = i === 1 ? dir : -dir; if (K.live(i)) sn('b' + i, L[i] - 0.12, 'reFfPush', 0.6); bite(i, 0.7 + 0.25 * i, d, (b, x, y) => wet(b.L, x + d * 6, y - 8, d, 9, 0.9)); }
      sn('w2', L[3] - 0.62, 'reFfBreath', 0.7); at('go', L[3] - 0.21, T => { K.play('reFfPush', T, 1.3); });
      bite(3, 2.6, dir, (b, x, y) => { K.play('reFfOpen', b.L); K.jolt('last', b.L, 3.4, { dir }); wet(b.L, x + dir * 6, y + 2, dir, 16, 1.4, { w: 26, life: 0.8 }); wet(b.L, x - dir * 14, y + 2, -dir, 12, 1.2, { w: 20, life: 0.8 }); bits(b.L + 0.02, x, y + 2, dir, 12); Fx.kind('reFfWet', { x: x - dir * 22, y: y + 2, w: 86, h: 13, n: 46, t0: b.L + 0.05, life: 3.6, floor: true }); K.light(x, y - 22, 70, b.L, 0.14, 0.3, [160, 195, 190]); });
      at('wl', L[3] + 0.9, T => { if (K.live(3)) Fx.kind('reFfWet', { x: 320, y: 292, w: 270, h: 56, n: 90, t0: T, life: 3, floor: true, seed: 9 }); });
    }
    if (id === 'ffRelay' || id === 'ffRelay1') {
      const P = id === 'ffRelay1' ? { n: 1 } : ffPackOf(a); sn('br', T0 + 0.05, 'reFfBreath', 1.1); brake('a', T0 + 0.93); bite(0, 0.7);
      if (P.n === 1) { at('sk', L[1] - 0.36, T => { K.play('reFfClaws', T, 1.3); K.play('reFfWetS', T, 1.1); }); const s = Math.sign(tg.x - H.x) || -1; if (B[1] && K.live(1)) at('arc', L[1] - 0.34, T => { const cx = tg.x + s * 32, cy = tg.y, Q = []; for (let i = 0; i <= 8; i++) { const k = i / 8; Q.push([T + 0.17 * k, cx + s * (20 - 40 * k), cy - 9 + 13 * k * k, 0.8 + 1.2 * Math.sin(Math.PI * k)]); } scrape(T, Q, 3.4); for (let i = 0; i < 4; i++) wet(T + i * 0.04, cx + s * (8 + 16 * Math.sin((i / 3) * 2.2)), cy - 13 + 5.5 * i, s, 7, 1.1, { up: 74 }); }); bite(1, 1.7, -dir, (b, x, y) => { bits(b.L + 0.05, x, y + 2, -dir, 8); }); }
      else { if (P.B) { brake('b', T0 + 1.34, { u: P.B, d: -dir }); bite(1, 0.95, -dir); } if (P.n === 2) { bite(2, 1.2); push('lb', L[3] - 0.2, { u: P.B, d: -dir }); bite(3, 2, -dir, (b, x, y) => { bits(b.L + 0.02, x, y + 2, -dir, 11); wet(b.L + 0.12, x + 4, y + 2, dir, 12, 1.1); }); } else { bite(2, 1.2); push('la', L[3] - 0.19); bite(3, 2, dir, (b, x, y) => { bits(b.L + 0.02, x, y + 2, dir, 11); wet(b.L + 0.12, x - 4, y + 2, -dir, 12, 1.1); }); } }
    }
    if (id === 'ffLull') {
      const h2 = Math.sign(H.x - tg.x) || 1;
      sn('br', T0 + 0.35, 'reFfBreath', 0.8); B.forEach((b, i) => { if (!K.live(i)) return; at('ro' + i, b.L - (i ? 0.62 : 0.86), () => reFfRoll(V, a, i)); sn('po' + i, b.L - (i ? 0.6 : 0.8), 'reFfPour', i ? 0.9 : 0.8); K.hit(i, (b2, x, y, out, v) => { K.play('reFfWetS', b2.L, 0.6 + 0.4 * i); if (i && !out) reFfStandBank(b2.L + 0.5, 2.2, { x: x - h2 * 3, y: v.u.y - 2, w: 31, h: 13, in: 0.5, out: 0.9, drift: 5 }); }); });
    }
  };
  function i3(k) { return k ? 1 : -1; }
  A.cineCam = function (V, a, t, c) { if (a.id !== 'ffFade' || typeof sfkFrame !== 'function') return null; const h = Math.sign(a.actor.x - a.target.x) || 1, x = a.target.x + h * 34; return sfkFrame(V, a, t, c, x - 190, x + 190, { from: 0.25, z: 1.7, up: 34, y: a.target.y, stay: 0.7 }); };
  // struck: tufts of its coat, and water shaken out of it
  A.hitFx = function (v, t, dir, k, c) { Fx.kind('sgTuft', { x: c.x + dir * 4, y: c.y - 2, dir, n: Math.round(3 + 5 * k), floorY: v.y + 1, life: 1.4, t0: t, tones: ['#9aa6b2', '#46505b', '#1a1e24'] }); Fx.kind('reFfWater', { x: c.x + dir * 4, y: c.y, dir, n: Math.round(5 + 6 * k), k: 0.7 + 0.4 * k, t0: t, life: 0.5, seed: Math.floor(t * 89) % 97 }); };
  A.idleFx = null;
  // it folds toward the wound; then a step back, its head low
  A.hurt = h => (h.down ? { lean: 16, crouch: 9, bx: -3, neck: -30, head: -30, ear: 1, hackle: 0.6, tail: -58, nl: 0, hyaw: 0, bend: 0, arch: 1.4 } : { lean: 17, crouch: 8, sit: 0.6, bx: -13, fx: 5, neck: -32, head: -40, hyaw: 40, bend: -34, ear: 1, hackle: 0.8, tail: -56, nl: -1, arch: 1.6 });
  // standing: the weight goes from one side to the other; it lifts its nose and tries the air; an ear stays on whoever's turn it is; now and then a step up and back again
  A.idle = function (p, t, id, c) {
    const q = t + id * 3.7, w = (T, a, b, f = 0.4) => { const x = q % T; return smooth(clamp((x - a) / f, 0, 1)) * (1 - smooth(clamp((x - b) / f, 0, 1))); }; p.breath = Math.sin(q * 2.6); const sh = Math.sin(q * 0.62);
    p.bx += 0.9 * sh; p.crouch += 0.35 + 0.25 * p.breath + 0.5 * Math.abs(sh); p.lean += 0.8 * sh; p.neck += 1.6 * Math.sin(q * 0.9 + 1); p.head += 1.6 * Math.sin(q * 0.7); p.tail += 7 * Math.sin(q * 0.8 + id) + 4 * Math.sin(q * 2.1);
    const es = Math.floor(q / 1.9); if (hash2(es, id, 71) < 0.62) { const e = bump(q - es * 1.9, 0.3 + hash2(es, id, 72) * 0.8, 0.26); p.tw = 0.9 * e; }
    if (c && c.aimed) { p.lean += 6; p.crouch += 3.5; p.neck = -10; p.head = -2; p.ear = 1; p.hackle = 1; p.tail = -8 + 3 * Math.sin(q * 3); p.blade = 1; p.yaw = 4; p.tw = 0; return; }
    if (c && c.stance && c.stance !== 'idle' && c.stance !== 'home') return;
    const nose = w(11.5, 2.2, 3.9), low = w(9.1, 5.4, 7.2), step = w(13.7, 7.6, 10.2, 0.55); p.neck += 30 * nose - 13 * low; p.head += (24 + 3 * Math.sin(q * 9)) * nose + 4 * low; p.nl = (p.nl || 0) + 1.6 * nose; p.lean += -3 * nose + 5 * low; p.crouch += 2.5 * low; p.hackle = Math.max(p.hackle, low * 0.8); p.ear = Math.max(p.ear, 0.9 * low); p.blade = 0.8 * low;
    p.hyaw += 20 * w(7.3, 1.2, 2.2, 0.3) - 12 * w(8.9, 4, 5, 0.3); const x = q % 13.7, mv = (x > 7.6 && x < 8.15) || (x > 10.2 && x < 10.75); p.bx += 4 * step; p.yaw -= 10 * step; if (mv) { const k = ((x > 9 ? x - 10.2 : x - 7.6) / 0.55); p.go = 0.55 * Math.sin(k * Math.PI); p.gait = k * 2 * (x > 9 ? -1 : 1); }
    const pw = q % 6.3; if (pw > 4 && pw < 4.8 && !mv) p.paw = Math.sin((pw - 4) / 0.8 * Math.PI) * 0.7;
  };
  // the eyes are the one light it has
  A.glowOf = (v, t, out) => { const p = v.p; if (!p || v.u.down && !v.fallT || (p.mist || 0) > 0.6) return; const at0 = View.F && View.F.arrive && View.F.arrive[v.u.id], ar = at0 != null && t < at0 + ARRIVE.fogfang.len; if (ar && (t < at0 || !v.reFfO)) return; const o = ar ? v.reFfO : { x: 0, y: 0 }, J = ffJoints(p), e = J.T(J.H(3, -1)), c = Math.cos(((p.yaw || 0) + (p.hyaw || 0)) * D2R); out.push({ x: v.x + o.x + e.x * Math.cos((p.yaw || 0) * D2R) * (v.flip ? -1 : 1), y: v.y + o.y + e.y, r: (p.sink || 0) > 8 ? 12 : 7, col: [90, 230, 180], a: ((p.sink || 0) > 8 ? 0.2 : 0.07) * (c > -0.3 ? 1 : 0) * (v.alpha == null ? 1 : v.alpha) }); };
}

// ---------------------------------------------------------------- how it comes on, and how it goes down
ARRIVE.fogfang = {
  len: 2, keys: [[0, 'foFar', 0], [0.5, 'foFar', 0], [0.68, 'lfUnder', 0.18], [1.1, 'lfUnder', 0], [1.24, 'lfPull', 0.14, 'out'], [1.36, 'lfPull', 0.1], [1.45, 'lfShakeA', 0.09], [1.54, 'lfShakeB', 0.09], [1.62, 'lfShakeA', 0.08], [1.7, 'lfShakeB', 0.08], [2, 'idle', 0.26]],
  // eyes in the fog by the fence; then under the rope and across the stones to its place
  at(v, s, p) { const Y = -Math.max(20, v.u.y - 204), k = LIFE.sm(s, 0.52, 0.66), mv = s > 0.5 && s < 1.2 ? Math.sin(clamp((s - 0.5) / 0.7, 0, 1) * Math.PI) : 0; p.sink = s < 0.5 ? 14 : Math.max(0, 14 * (1 - LIFE.k(s, 0.5, 0.16))); if (mv > 0) { p.yaw = lerp(56, 0, LIFE.sm(s, 0.98, 0.24)); p.go = Math.min(1, mv * 1.6); p.run = 0.7; p.gait = s * 5.2; } v.reFfO = { x: Math.round(46 * (1 - k)), y: Math.round(Y * (1 - k)) }; return { dx: v.reFfO.x, dy: v.reFfO.y, alpha: LIFE.k(s, 0, 0.22) }; },
  cues: [[0, (V, v, t) => { reFfStandBank(t - 0.02, 1.5, { x: v.u.x + 46, y: Math.min(v.u.y, 204) + 5, w: 78, h: 26, in: 0.12, out: 0.7 }); Sfx.play('reFfPour', 0, 0.9); }], [0.52, () => Sfx.play('reFfPush', 0, 0.6)], [0.72, () => Sfx.play('ffPad')], [0.94, () => Sfx.play('ffPad')],
    [1.18, (V, v, t) => { Sfx.play('reFfClaws', 0, 0.8); Fx.kind('reFfWater', { x: v.u.x - 12, y: v.u.y + 1, dir: -1, n: 10, k: 0.9, w: 10, t0: t, life: 0.6, seed: 4 }); }],
    [1.44, (V, v, t) => { Sfx.play('reFfWetS', 0, 1); for (let i = 0; i < 4; i++) Fx.kind('reFfWater', { x: v.u.x + (i % 2 ? 6 : -10), y: v.u.y - 26 + 3 * i, dir: i % 2 ? 1 : -1, n: 7, k: 0.9, w: 20, up: 40, t0: t + i * 0.085, life: 0.55, seed: 8 + i }); }], [1.75, () => Sfx.play('reFfBreath')]],
};
FALL.fogfang = {
  len: 2.3, lie: 0.15, keys: [[0, 'lfWhine', 0], [0.2, 'lfWhine', 0.2, 'out'], [0.52, 'lfTry', 0.3], [0.66, 'lfTry', 0.14], [0.92, 'lfSink', 0.26, 'in'], [1.12, 'lfLie', 0.2, 'out'], [2.3, 'lfLie', 0]],
  // it tries to stand on three legs, and lies down; the lake's fog comes in over it
  at(v, s, p) { p.sink = Math.max(p.sink || 0, 15 * LIFE.sm(s, 1.5, 0.45)); return { alpha: 1 - LIFE.k(s, 1.95, 0.3) }; },
  cues: [[0.04, () => Sfx.play('ffWhine')], [0.5, () => Sfx.play('reFfClaws', 0, 0.6)], [0.94, (V, v, t) => { Sfx.play('ffThud'); Fx.kind('reFfWater', { x: v.u.x - 4, y: v.u.y + 1, dir: -1, n: 9, k: 0.7, w: 34, t0: t, life: 0.5, seed: 6 }); }], [1.1, (V, v, t) => { reFfStandBank(t, 1.7, { x: v.u.x + 2, y: v.u.y + 3, w: 62, h: 25, in: 0.6, out: 0.8, drift: 16 }); Sfx.play('reFfPour', 0, 1); }], [2.0, (V, v, t) => { Fx.kind('reFfWet', { x: v.u.x, y: v.u.y + 1, w: 34, h: 6, n: 16, t0: t, life: 2.2, floor: true }); }]],
};
