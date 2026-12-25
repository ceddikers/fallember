'use strict';
// THE INK MASTER's painted moves (plan 44, step 3): the Tiger, the Crane, the Carp and Ink Rain. Their data:
// js/foes/inkmaster-moves.js; her own body, and the ink effects they share: inkmaster.js and inkmaster-fx.js.
//
// Nothing comes out of nowhere: she paints the marks first (the brush's tip really follows them), and the animal grows
// out of those marks. Each is diluted ink (cold gray) with soaked black over it, and has one spot of vermilion: the
// tiger's eyes, the crane's crown, the carp's forehead. Each has a skeleton of its own, drawn fresh every frame:
//   TIGER  a spine that arches, four legs by two-bone reach, a gallop by the ground it covers (ikTiger)
//   CRANE  a neck that coils and straightens, two-boned wings with a fan of feathers each; the downstroke lifts it (ikCrane)
//   CARP   no poses at all: its body is the path its head swam, a fifth of a second long, so it bends through every leap (ikCarp)

const IKB = { pal: {}, ramps: {
  soakR: ['#33060a', '#6a120c', '#a42414', '#e06848'],          // (red ink, wet)
  wash: ['#3c4662', '#76829e', '#b4bed2', '#f2f5fa'], washF: ['#2a324a', '#545f7c', '#8792ac', '#bcc6d8'],
  black: ['#05060c', '#12172a', '#2c3858', '#8ea2d0'], red: ['#5a0c08', '#a81c10', '#e03c20', '#ff8058'], bone: ['#4e4638', '#a0947a', '#d8ccb0', '#f8f2e2'],
} };
const ikB = () => { castRamps(IKB); return IKB.R; };
const ikP = (x, y) => ({ x, y }), ikAng = (a, d, r) => ({ x: a.x + Math.cos(d * D2R) * r, y: a.y + Math.sin(d * D2R) * r });
// the joint between a and b of a limb in two bones; s: which way it bends (1 or -1)
function ikJoint(a, b, l1, l2, s) {
  const dx = b.x - a.x, dy = b.y - a.y, D = clamp(Math.hypot(dx, dy), 0.1, l1 + l2 - 0.05), an = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  return { x: a.x + Math.cos(an + s * k) * l1, y: a.y + Math.sin(an + s * k) * l1 };
}
// poses along a list of [time, pose, how it gets there]
function ikPoseAt(K, P, s) {
  let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++;
  if (s <= K[0][0] || i >= K.length - 1) return Object.assign({}, P[K[s <= K[0][0] ? 0 : K.length - 1][1]]);
  const [t0, a] = K[i], [t1, b, ease] = K[i + 1], k = (s - t0) / (t1 - t0);
  return poseMix(P[a], P[b], ease === 'in' ? k * k : ease === 'out' ? easeOut(k) : ease === 'lin' ? k : smooth(k));
}
// The last pass over an animal: what isn't painted yet is taken away (keep), what is still soaked through is black (soak 1..0),
// the wet edge is lit along the top and runs black underneath, and it is kept as a sprite
function ikFinish(st, o = {}) {
  const { w, h, SW, col, id } = PR, W = o.red && !o.edge ? IKB.R.soakR : IKB.R.black, E = o.edge || W, white = PK('#ffffff');          // (edge: its own dark and light for the outline)
  if (o.keep || o.soak > 0) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * SW + x; if (!col[i]) continue;
    const X = x + PR.ox, Y = y + PR.oy, k = o.keep ? o.keep(X, Y) : 9;          // (how many pixels inside the painted part)
    if (k < 0) { col[i] = 0; id[i] = 0; } else if (k < 2.4 || (o.soak > 0 && hash2(o.plain ? X >> 3 : X >> 1, o.plain ? Y : Y >> 1, 977) < o.soak)) col[i] = (col[i] & 255) > 150 ? W.l : (col[i] & 255) > 70 ? W.m : W.d;
  }
  const top = [], low = [];
  for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) { const i = y * SW + x; if (!col[i]) continue; if (!col[i - SW]) top.push(i); else if (!col[i + SW]) low.push(i); }
  if (!o.plain) for (const i of low) if (id[i] !== o.bare) col[i] = E.d;
  if (!o.plain) for (const i of top) { const r = col[i] & 255, g = hash2(i % SW, (i / SW) >> 2, 978); if (r < 70) { if (g < 0.75) col[i] = E.h; } else if (g < 0.6) col[i] = white; }          // (plain: gone thin, no shine on it)
  sprKeep(st, !o.plain, null, '#e8eeff');
}
function ikPut(q, st, x, y, dir, a = 1) {
  if (!st.w || a <= 0) return; q.save(); q.globalAlpha = a; q.translate(Math.round(x), Math.round(y)); if (dir < 0) q.scale(-1, 1);
  q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
}
// some of the pixels of the animal just drawn, for it to break into
function ikBits(n, dir) {
  const { w, h, SW, col } = PR, L = []; for (let y = 1; y < h; y += 2) for (let x = y >> 1 & 1; x < w; x += 2) if (col[y * SW + x]) L.push([x, y, col[y * SW + x]]);
  const step = Math.max(1, L.length / n), out = [];
  for (let i = 0; i < L.length; i += step) { const [x, y, c] = L[Math.floor(i)]; out.push([(x + PR.ox) * dir, y + PR.oy, '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map(v => v.toString(16).padStart(2, '0')).join('')]); }
  return out;
}
// AN ANIMAL COMING APART: every piece of it was a drop all along. Each keeps its tone for a moment, goes on the way the
// body was going (vx, vy), falls, and dots the floor
FX_KINDS.ikBreak = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  e.bits.forEach(([dx, dy, c], i) => {
    const r = hash2(i, e.seed, 981), g = hash2(i, e.seed, 982), L = Math.hypot(dx - e.cx, dy - e.cy) || 1, s = Math.max(0, dt - 0.1 * r * (e.lag || 1));
    const vx = e.vx * (0.35 + 0.8 * g) + (dx - e.cx) / L * (30 + 70 * r), vy = e.vy * (0.3 + 0.6 * g) + (dy - e.cy) / L * (20 + 50 * r) - 34;
    const x = e.x + dx + vx * s * (1 - 0.35 * Math.min(1, s)), y = e.y + dy + vy * s + 260 * s * s, fy = e.fy + (g - 0.5) * 11;
    if (y < fy) { if (s < 0.05) ikPx(q, x, y, c, 1, 2, 2); else ikBlob(q, x, y, r < 0.16 ? 2 : r < 0.55 ? 1 : 0, vx, vy + 520 * s, _W); }
    else { const B = vy, T = (-B + Math.sqrt(Math.max(0, B * B + 1040 * (fy - e.y - dy)))) / 520, k = (s - T) / (e.red ? 0.6 : 1.2); if (k < 1) { const X = e.x + dx + vx * T * (1 - 0.35 * Math.min(1, T)); ikPx(q, X - 1, fy, e.red ? _W.l : _W.d, (1 - k) * (e.red ? 0.7 : 1), 3); if (k < 0.5) ikPx(q, X, fy - 1, e.red ? _W.h : _W.l, 1 - k * 2); } }
  });
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- painting in the air
// A brush line through points: P(k) gives { x, y, w }. Drawn up to show, rubbed out from behind by gone; streaked along its
// length, running dry toward its end, its upper edge shining while it's wet
function ikLine(q, P, n, show, gone, seed, red) {
  const C = red ? IK_RED : IK_WET;
  for (let j = 0; j < n; j++) {
    const k = j / n; if (k > show) break; if (k < gone) continue;
    const p = P(k), f = P(Math.min(1, k + 0.02)), b0 = P(Math.max(0, k - 0.02)), dx = f.x - b0.x, dy = f.y - b0.y, L = Math.hypot(dx, dy) || 1, wet = k > show - 0.12 && show < 1;
    for (let b = -p.w; b <= p.w; b += 0.5) {
      const s = Math.round(b * 1.5) + 12, up = (dx < 0 ? b : -b) / p.w; if (k > 0.55 && hash2(s, seed, 985) < (k - 0.55) * 1.4) continue;
      ikPx(q, p.x - dy / L * b, p.y + dx / L * b, wet ? (up > 0.2 ? C.s : C.h) : up > 0.72 ? (hash2(j >> 2, seed, 986) < 0.75 ? C.h : C.l) : hash2(s, seed, 987) < 0.25 ? C.l : hash2(s, seed, 988) < 0.5 ? C.m : C.d);
    }
  }
  q.globalAlpha = 1;
}
const ikQuad = (A, B, C, w) => k => ({ x: (1 - k) * (1 - k) * A[0] + 2 * k * (1 - k) * B[0] + k * k * C[0], y: (1 - k) * (1 - k) * A[1] + 2 * k * (1 - k) * B[1] + k * k * C[1], w: w * Math.min(1, 0.45 + k * 5) * (1 - 0.6 * k * k) });
// what she paints for each animal: [starts, ends, its line], in her own art pixels from her feet (x toward the party)
const IK_PAINT = {
  ikTiger: [[0.42, 0.62, ikQuad([31, -33], [46, -43], [66, -35], 3)], [0.76, 0.9, ikQuad([31, -33], [17, -33], [20, -48], 2)], [1.02, 1.08, ikQuad([64, -40], [65, -40], [66, -39], 1.9)], [1.16, 1.22, ikQuad([69, -39], [70, -39], [71, -38], 1.9)]],
  ikCrane: [[0.46, 0.72, ikQuad([40, -4], [45, -44], [42, -83], 3.4)]],
};
// her brush's tip goes along them (js/foes/inkmaster-fx.js calls this with her pose every frame)
function ikHand(p, id, s) {
  const M = IK_PAINT[id]; let T = null, w = 0;
  if (M) {
    const a = M[0][0] - 0.2, z = M[M.length - 1][1];
    if (s > a && s < z + 0.16) {
      w = smooth(clamp((s - a) / 0.16, 0, 1)) * (1 - smooth(clamp((s - z) / 0.16, 0, 1)));
      let i = M.findIndex(m => s < m[1]); if (i < 0) i = M.length - 1;
      const m = M[i]; if (s >= m[0]) T = m[2](smooth(clamp((s - m[0]) / (m[1] - m[0]), 0, 1)));
      else { const b = m[2](0), f = i ? M[i - 1][2](1) : ikP(b.x - 4, b.y - 12), k = i ? smooth(clamp((s - M[i - 1][1]) / (m[0] - M[i - 1][1]), 0, 1)) : smooth(clamp((s - a) / 0.2, 0, 1)); T = ikP(lerp(f.x, b.x, k), lerp(f.y, b.y, k) - (i ? 5 : 0) * Math.sin(Math.PI * k)); }
    }
  } else if (id === 'ikCarp' && s > 0.3 && s < 1.5) {          // over the floor, pouring; then round and round in the pool
    w = smooth(clamp((s - 0.3) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.34) / 0.16, 0, 1)));
    const k = clamp((s - 0.84) / 0.5, 0, 1), an = (200 + 620 * k) * D2R, r = 8 * smooth(clamp((s - 0.8) / 0.12, 0, 1)); T = ikP(IK_POOL + Math.cos(an) * r * 1.3, lerp(-17, -3, smooth(clamp((s - 0.7) / 0.12, 0, 1))) + Math.sin(an) * r * 0.34);
  }
  if (!T || w <= 0) return;
  const reach = clamp((T.x - 42) / 24, -0.6, 1), high = clamp((-T.y - 50) / 34, 0, 1);
  p.lean += 4 * reach * w; p.rHx += (4 * reach - 3 * high) * w; p.rHy -= 8 * high * w; p.rEy -= 4 * high * w; p.tip += (-14 * high + (T.y > -20 ? 10 : 0)) * w;
  const H = castRig(IK, p).hand, d = Math.hypot(T.x - H.x, T.y - H.y), an = Math.atan2(T.y - H.y, T.x - H.x) / D2R;
  p.wa += (an - p.wa) * w; p.gf += (clamp(d - IK_HAIR + 1, 4, IK_SHAFT) - p.gf) * w;
}
FX_KINDS.ikMarks = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;          // (e.x, e.y her feet; e.go: when the animal starts taking its marks up)
  IK_PAINT[e.id].forEach(([a, b, P], i) => { const s = dt - a; if (s < 0) return; const c = smooth(clamp(s / (b - a), 0, 1)), g = clamp((dt - e.go - i * 0.03) / 0.22, 0, 1); if (g >= 1) return;
    ikLine(q, k => { const p = P(k); return { x: e.x + e.dir * p.x, y: e.y + p.y + Math.round(Math.sin(dt * 5 + i)), w: p.w * (1 - 0.5 * g) }; }, b - a < 0.1 ? 14 : 130, c, g, e.seed + i, e.red);
    if (c >= 1) for (let j = 0; j < 3; j++) { const p = P(0.15 + 0.22 * j), n = Math.min(5, (dt - b) * (9 + 4 * j)); for (let y = 0; y < n; y++) ikPx(q, e.x + e.dir * p.x, e.y + p.y + p.w + y, y > n - 1.2 ? _W.h : _W.m, 1 - g); } });
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- THE TIGER
// Facing +x, its feet on y 0. p pelvis, c chest, ar how far the back is arched up, h the head from the chest, ht its tip, jw the
// jaw; tA the tail's way off the rump (180 straight back), tB its curl; nf ff nh fh: near/far fore and hind paws; up: off the floor
const TG = (o, f) => Object.assign({}, f || TG.S, o);
TG.S = { px: -13, py: -21, cx: 11, cy: -21, ar: 0, hx: 12, hy: -4, ht: 0, jw: 0, tA: 196, tB: 40, nfx: 11, nfy: 0, ffx: 17, ffy: 0, nhx: -16, nhy: 0, fhx: -9, fhy: 0, up: 0 };
const TGP = {
  stand: TG.S,
  tuck: TG({ px: -13, py: -22, cx: 10, cy: -22, ar: 2, hx: 10, hy: 2, ht: 14, tA: 226, tB: 60, nfx: 7, nfy: -14, ffx: 12, ffy: -15, nhx: -11, nhy: -12, fhx: -6, fhy: -13, up: 13 }),
  pull: TG({ px: -15, py: -22, cx: 12, cy: -23, ar: -2, hx: 12, hy: -8, ht: -10, jw: 0.5, tA: 214, tB: 50, nfx: 23, nfy: -16, ffx: 18, ffy: -8, nhx: -13, nhy: -10, fhx: -7, fhy: -11, up: 11 }),
  reach: TG({ px: -15, py: -24, cx: 13, cy: -20, ar: -1, hx: 13, hy: -4, ht: 4, jw: 0.2, tA: 222, tB: 40, nfx: 19, nfy: -3, ffx: 23, ffy: -1, nhx: -19, nhy: -9, fhx: -13, fhy: -8, up: 4 }),
  land: TG({ px: -13, py: -20, cx: 12, cy: -14, ar: 2, hx: 12, hy: 2, ht: 14, tA: 214, tB: 30, nfx: 15, ffx: 21, nhx: -17, fhx: -10 }),
  snarl: TG({ px: -14, py: -19, cx: 11, cy: -15, ar: 3, hx: 13, hy: 1, ht: -4, jw: 1, tA: 204, tB: -40, nfx: 14, ffx: 20, nhx: -15, fhx: -9 }),
  coil: TG({ px: -7, py: -13, cx: 14, cy: -18, ar: 4, hx: 12, hy: -3, ht: -2, jw: 0.2, tA: 190, tB: 30, nfx: 14, nfy: -4, ffx: 19, ffy: -2, nhx: -6, fhx: -1 }),
  leap: TG({ px: -15, py: -20, cx: 13, cy: -27, ar: -1, hx: 12, hy: -7, ht: -6, jw: 1, tA: 176, tB: 10, nfx: 12, nfy: -44, ffx: 29, ffy: -26, nhx: -32, nhy: -8, fhx: -27, fhy: -5, up: 13 }),
  paw: TG({ px: -7, py: -18, cx: 10, cy: -33, ar: 0, hx: 11, hy: -6, ht: 6, jw: 0.5, tA: 190, tB: 60, nfx: 29, nfy: -25, ffx: 23, ffy: -22, nhx: -12, fhx: -4 }),
  pawF: TG({ px: -7, py: -18, cx: 11, cy: -31, ar: 1, hx: 12, hy: -4, ht: 12, jw: 0.3, tA: 200, tB: 70, nfx: 24, nfy: -9, ffx: 24, ffy: -22, nhx: -12, fhx: -4 }),
  rear: TG({ px: -9, py: -19, cx: 5, cy: -35, ar: 2, hx: 7, hy: -11, ht: -26, jw: 1.2, tA: 208, tB: 60, nfx: 21, nfy: -22, ffx: 23, ffy: -27, nhx: -12, fhx: -4 }),
  bite: TG({ px: -5, py: -18, cx: 14, cy: -31, ar: 1, hx: 14, hy: 1, ht: 16, jw: 0.15, tA: 186, tB: 20, nfx: 25, nfy: -20, ffx: 28, ffy: -26, nhx: -13, fhx: -5 }),
};
// its legs and back at a gallop, g pixels covered: the hind pair pushes, the body stretches out, the fore pair catches it and the back bunches up
const TG_STRIDE = 84;
function ikGallop(p, g, w) {
  const c = ((g / TG_STRIDE) % 1 + 1) % 1, foot = (ph, x0) => { const k = ((c - ph) % 1 + 1) % 1, n = 0.24; if (k < n) return [x0 + 12 - k * TG_STRIDE, 0]; const u = (k - n) / (1 - n); return [x0 + 12 - n * TG_STRIDE + n * TG_STRIDE * smooth(u), -9 * Math.sin(Math.PI * Math.pow(u, 0.8))]; };
  const b = Math.cos((c - 0.02) * TAU), o = { ar: 1 + 4 * b, px: -13 + 3 * b, cx: 12 - 2.5 * b, py: -19.5 - 2.5 * Math.sin((c + 0.1) * TAU), cy: -19.5 + 2.5 * Math.sin((c - 0.02) * TAU), hx: 14, hy: -3 - 1.5 * b, ht: 4 + 5 * b, jw: 0.25, tA: 188 + 14 * Math.sin((c + 0.3) * TAU), tB: 26 * b, up: 3 * Math.max(0, Math.sin((c * 2 - 0.35) * TAU)) };
  [[o.nhx, o.nhy], [o.fhx, o.fhy], [o.nfx, o.nfy], [o.ffx, o.ffy]] = [foot(0, -13), foot(0.1, -11), foot(0.46, 12), foot(0.58, 14)];
  const far = Math.max(0, -b); o.nfx += 9 * far; o.ffx += 8 * far; o.nhx -= 9 * far; o.fhx -= 7 * far; o.nhy -= 5 * far; o.fhy -= 4 * far; o.nfy -= 4 * far; o.ffy -= 3 * far; o.up += 5 * far;          // (all four off the floor at full stretch)
  for (const k in o) p[k] += (o[k] - p[k]) * w;
}
function ikTiger(st, p, o) {
  const R = ikB(), W = o.red ? R.red : R.black; prBegin(-70, -78, 62, 6);
  const U = p.up || 0, P = ikP(p.px, p.py - U), C = ikP(p.cx, p.cy - U), M = ikP((P.x + C.x) / 2, (P.y + C.y) / 2 - 1 - p.ar), H = ikP(C.x + p.hx, C.y + p.hy);
  const stripe = (a, b, w) => { prLine(a, b, W.d, true); if (w > 1) { prLine(ikP(a.x + 1, a.y), ikP(b.x + 0.6, b.y), W.d, true); } };
  // the tail: a long curl, ringed, its tip soaked black
  { const T = [ikP(P.x - 5, P.y - 3)]; for (let i = 1; i <= 6; i++) T.push(ikAng(T[i - 1], p.tA + p.tB * Math.pow(i / 6, 1.4) * (i / 6), 5)); prPart(); prChain(T, [2.3, 2.1, 2, 1.9, 1.8, 1.8, 1.5], R.wash);
    for (let i = 1; i < 6; i++) { const a = T[i], d = Math.atan2(T[i + 1].y - a.y, T[i + 1].x - a.x); stripe(ikP(a.x - Math.sin(d) * 2, a.y + Math.cos(d) * 2), ikP(a.x + Math.sin(d) * 2, a.y - Math.cos(d) * 2), 2); } prPart(); prCap(T[5], T[6], 1.9, 1.5, W); }
  const fore = (x, y, far) => {
    const S = ikP(C.x + (far ? 2.5 : -0.5), C.y + 3), F = ikP(x, y - U * (y < -0.5 ? 1 : 1)), w = ikP(F.x - 1, F.y - 3), E = ikJoint(S, w, 9.5, 9, 1), r = far ? R.washF : R.wash;
    prPart(); prChain([S, E, w], [far ? 4 : 4.8, 3, 2.4], r); for (const k of [0.35, 0.75]) stripe(ikP(lerp(S.x, E.x, k) - 4, lerp(S.y, E.y, k)), ikP(lerp(S.x, E.x, k) + 3, lerp(S.y, E.y, k) + 1.5), 1); for (const k of [0.3, 0.75]) stripe(ikP(lerp(E.x, w.x, k) - 3, lerp(E.y, w.y, k)), ikP(lerp(E.x, w.x, k) + 3, lerp(E.y, w.y, k) + 0.6), 1);
    prPart(); prCap(ikP(F.x - 1.6, F.y - 2), ikP(F.x + 1.8, F.y - 1.8), 2.3, 2.1, r); for (const i of [0, 1.8, 3.4]) prDot(ikP(F.x + i, F.y - 0.6), W.d);
  };
  const hind = (x, y, far) => {
    const S = ikP(P.x + (far ? 1.5 : -0.5), P.y + 1.5), F = ikP(x, y - U), lift = clamp(-y / 9, 0, 1), k = ikP(F.x - 4 - 2 * lift, F.y - 7 + 3 * lift), N = ikJoint(S, k, 9.5, 9, -1), r = far ? R.washF : R.wash;
    prPart(); prChain([S, N], [far ? 5.6 : 6.6, 3.6], r); for (const q of [0.2, 0.55, 0.9]) stripe(ikP(lerp(S.x, N.x, q) - 6, lerp(S.y, N.y, q) - 1), ikP(lerp(S.x, N.x, q) + 2, lerp(S.y, N.y, q) + 1.5), 2);
    prPart(); prChain([N, k, ikP(F.x - 1, F.y - 2)], [3.2, 2.1, 1.9], r); stripe(ikP(k.x - 2, k.y - 3), ikP(k.x + 3, k.y - 2), 1);
    prPart(); prCap(ikP(F.x - 1.6, F.y - 1.8), ikP(F.x + 2, F.y - 1.6), 2.1, 1.9, r); for (const i of [0.4, 2, 3.4]) prDot(ikP(F.x + i, F.y - 0.5), W.d);
  };
  hind(p.fhx, p.fhy, true); fore(p.ffx, p.ffy, true);
  // the body in one piece, its fur brushed along it, pale under the belly; the stripes come down off the spine
  prPart(); prChain([P, M, C, ikP(C.x + p.hx * 0.45, C.y + p.hy * 0.5 - 1)], [7.6, 6.9, 8, 6.2], R.wash);
  prStrokes(R.wash, Math.atan2(C.y - P.y, C.x - P.x), { len: 9, wid: 1, seed: 4, clump: 0.2 });
  const back = k => { const a = k < 0.5 ? P : M, b = k < 0.5 ? M : C, j = k < 0.5 ? k * 2 : k * 2 - 1, r = k < 0.5 ? lerp(7.6, 6.9, j) : lerp(6.9, 8, j); return { x: lerp(a.x, b.x, j), y: lerp(a.y, b.y, j), r }; };
  for (let i = 0; i < 9; i++) {
    const k = -0.06 + i * 0.145, b = back(k), d = hash2(i, 3, 991), L = b.r * (0.95 + 0.6 * d), sl = -2.6 + 1.6 * d;
    for (const g of i % 3 ? [0] : [0, 1.5]) { const a = ikP(b.x + g, b.y - b.r - 0.5), m = ikP(b.x + g + sl * 0.3, b.y - b.r + L * 0.55), z = ikP(b.x + g + sl, b.y - b.r + L); prLine(a, m, W.d, true); prLine(ikP(a.x + 1, a.y), ikP(m.x + 1, m.y), W.d, true); prLine(m, z, W.d, true); }
    if (i % 2) prLine(ikP(b.x + 3, b.y + b.r * 0.35), ikP(b.x + 1.6, b.y + b.r + 1), W.m, true);
  }
  for (let k = 0; k <= 1; k += 0.03) { const b = back(k); prDot(ikP(b.x, b.y - b.r + 0.6), W.d); }
  hind(p.nhx, p.nhy, false); fore(p.nfx, p.nfy, false);
  // the head: a broad skull, a ruff, round ears, a short heavy muzzle; the mouth red inside, the eye the one hot spot on it
  const at = castAt(H, p.ht), jw = p.jw || 0;
  prPart(); prEll(at(-4, -6.5), 2.1, 2.1, R.washF); prDot(at(-4, -6.5), W.d);
  if (jw > 0.1) { prPart(); prPoly([at(2, 1.5), at(8.5, 1), at(8 - jw, 3 + 3.4 * jw), at(2, 4 + 2 * jw)], R.red, 0.2); prPart(); prCap(at(1, 4 + 1.6 * jw), at(7.4 - jw, 3.6 + 3.6 * jw), 2, 1.4, R.wash); prDot(at(6.8 - jw, 1.6 + 3.2 * jw), R.bone.h); }
  prPart(); prPoly([at(-6, -3), at(-3, -6), at(2, -6), at(4, 0), at(2, 5.5), at(-2, 8), at(-3, 5), at(-6, 6), at(-6, 2), at(-8, 1)], R.wash, 0.6); prStrokes(R.wash, (p.ht + 120) * D2R, { len: 5, wid: 1, seed: 6, clump: 0.25 });
  prLine(at(-5, 0), at(-2, 4), W.d, true); prLine(at(-3, -1), at(0, 4.5), W.d, true); prLine(at(-5, -3.5), at(-2, -2.5), W.d, true);
  prPart(); prEll(at(1.4, -1.2), 5, 4.9, R.wash); prLine(at(-1, -6), at(0, -3), W.d, true); prLine(at(1.4, -6), at(1.6, -3.6), W.d, true); prLine(at(3.6, -5.6), at(3.2, -3.4), W.d, true); prLine(at(-2.6, -1), at(-0.4, 0.4), W.d, true);
  prPart(); prCap(at(4.6, 0.2), at(7.6, 0.8), 3, 2.3, R.wash); prDot(at(9.2, -0.8), W.d); prDot(at(8.6, -1.4), W.d); prDot(at(9.6, 0), W.d); prLine(at(5, 2.6), at(8.8, 2.4), W.d, true); if (jw > 0.1) for (const x of [6.4, 8.2]) { prDot(at(x, 3), R.bone.h); prDot(at(x, 4), R.bone.l); }
  prPart(); prEll(at(-1.6, -6.6), 2.3, 2.2, R.wash); prDot(at(-1.4, -6.4), W.d); prDot(at(-1.4, -7.4), W.d);
  prPart(); prNoRim(); prDot(at(3, -2), R.red.h); prDot(at(4, -1.8), R.red.l); prLine(at(2, -3.4), at(5, -2.8), W.d);
  ikFinish(st, o);
}

// The Tiger, start to finish (times from the move's start; hits at e.L1 and e.L2)
const TG_OUT = 1.28, TG_LAND = 1.72, TG_RUN = 2.02;
const ikTgSt = {};
function ikTigerNow(e, t) {
  const s = t - e.t0, lp = e.L1 - e.t0 - 0.27, K = [[TG_OUT, 'tuck'], [1.5, 'pull'], [1.63, 'reach', 'in'], [TG_LAND, 'land', 'in'], [1.84, 'snarl'], [TG_RUN, 'snarl'], [lp - 0.06, 'stand'], [lp, 'coil', 'lin'], [lp + 0.14, 'leap', 'out'], [lp + 0.2, 'leap'], [e.L1 - e.t0, 'paw', 'in'], [e.L1 - e.t0 + 0.12, 'pawF', 'out'], [e.L2 - e.t0 - 0.29, 'rear'], [e.L2 - e.t0 - 0.13, 'rear'], [e.L2 - e.t0, 'bite', 'in'], [e.L2 - e.t0 + 0.2, 'bite']];
  const p = ikPoseAt(K, TGP, s), leapX = e.x1 - e.dir * 46, g = clamp((s - TG_RUN) / (lp - TG_RUN), 0, 1), gone = Math.abs(leapX - e.x0) * (0.35 * g * g + 0.65 * g);
  const w = smooth(clamp((s - TG_RUN) / 0.08, 0, 1)) * (1 - smooth(clamp((s - lp + 0.07) / 0.07, 0, 1))); if (w > 0) ikGallop(p, gone + 20, w);
  const j = clamp((s - lp) / (e.L1 - e.t0 - lp), 0, 1), x = s < lp ? e.x0 + e.dir * gone : lerp(leapX, e.x1, j), k = clamp(Math.abs(x - e.x0) / Math.max(1, Math.abs(e.x1 - e.x0)), 0, 1);
  return { p, x: Math.round(x), y: Math.round(lerp(e.y0, e.y1, smooth(k))), s, run: w, soak: 1 - smooth(clamp((s - 1.42) / 0.34, 0, 1)), rv: clamp((s - TG_OUT) / 0.34, 0, 1) };
}
FX_KINDS.ikTiger = function (q, e, u, dt, t) { const _W = e.red ? IK_RED : IK_WET;
  if (t > e.L2 + 0.03 || t < e.t0 + TG_OUT) return;
  const N = ikTigerNow(e, t), p = N.p, up = p.up || 0;
  for (let d = -2; d <= 2; d++) { const w = Math.round((24 - up * 0.7) * Math.sqrt(1 - d * d / 6.5)); ikPx(q, N.x - w, N.y + d, '#05060c', 0.38 * N.rv, w * 2, 1); }
  // dry streaks left on the air behind the spine and the tail as it runs
  const fast = N.run || (t > e.L1 - 0.27 && t < e.L1 ? 1 : 0);
  if (fast > 0.2) for (let i = 0; i < 9; i++) { const h = 8 + i * 3.1, L = (16 + 22 * hash2(i, Math.floor(t * 15), 992)) * fast, x0 = N.x - e.dir * (12 + 8 * hash2(i, 2, 992)); for (let j = 0; j < L; j++) if (hash2(j >> 2, i, Math.floor(t * 15)) > 0.18 + 0.6 * j / L) ikPx(q, x0 - e.dir * j, N.y - h - up, j < L * 0.4 ? _W.d : _W.l, 0.9 - 0.6 * j / L); }
  ikTiger(ikTgSt, p, { soak: N.soak, red: e.red, keep: N.rv < 1 ? (X, Y) => -46 + N.rv * 50 + 5 * hash2(X >> 1, 5, 993) - Y : null });
  ikPut(q, ikTgSt, N.x, N.y, e.dir);
  // still wet: drops shaken off it
  for (let i = 0; i < 5; i++) { const k = ((t * 1.9 + i * 0.21) % 1), x = N.x + e.dir * (-18 + 36 * hash2(i, Math.floor(t * 1.9 + i * 0.21), 994)); if (N.rv >= 1) ikPx(q, x, N.y - up - 12 + 12 * k * k, k < 0.8 ? _W.d : _W.h, 1, 1, 2); }
  q.globalAlpha = 1;
};
// its paw through them: four claws' worth of dry brush, torn downward
FX_KINDS.ikClaw = function (q, e, u, dt) {
  const show = easeOut(clamp(dt / 0.07, 0, 1)), gone = clamp((dt - 0.12) / 0.26, 0, 1);
  for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 7, A = ikQuad([e.x - e.dir * 9 + o * 0.5, e.y - 22 + Math.abs(o) * 0.3 + o * 0.5], [e.x + e.dir * 13 + o * 0.5, e.y - 6 + o * 0.6], [e.x + e.dir * 4 + o * 0.5, e.y + 20 + o * 0.4 - Math.abs(o) * 0.5], 2.3); ikLine(q, k => { const p = A(k); p.w *= Math.sin(Math.PI * Math.min(1, 0.15 + k * 0.85)) * 0.9 + 0.35; return p; }, 70, show, gone, e.seed + i, e.red); }
};

// ---------------------------------------------------------------- THE CRANE
// Its middle at (0, 0), facing +x. ba the body's way (0 level, -90 straight up), nk how straight the neck is and na its way,
// ha the beak's, w1 w2 the wing's two bones (-90 up, 90 down, 180 back), op how open its feathers are, lg the legs' way
const CR = o => Object.assign({ ba: -14, nk: 0.2, na: -50, ha: 4, w1: -20, w2: -10, op: 1, lg: 168 }, o);
const CRP = {
  line: CR({ ba: -90, nk: 1, na: -90, ha: -90, w1: 96, w2: 92, op: 0, lg: 90 }),
  wake: CR({ ba: -66, nk: 0.15, na: -78, ha: 6, w1: 120, w2: 110, op: 0.15, lg: 92 }),
  open: CR({ ba: -44, nk: 0.35, na: -62, ha: 0, w1: -104, w2: -78, op: 1, lg: 100 }),
  down: CR({ ba: -26, nk: 0.55, na: -38, ha: 4, w1: 48, w2: 66, op: 1, lg: 140 }),
  lift: CR({ ba: -32, nk: 0.45, na: -46, ha: 2, w1: -50, w2: 96, op: 0.55, lg: 138 }),
  up: CR({ ba: -34, nk: 0.45, na: -48, ha: 2, w1: -108, w2: -84, op: 1, lg: 146 }),
  hang: CR({ ba: -8, nk: 0.5, na: -4, ha: 46, w1: -70, w2: -58, op: 1, lg: 160 }),
  tip: CR({ ba: 34, nk: 0.8, na: 44, ha: 52, w1: -96, w2: -140, op: 0.7, lg: 206 }),
  dive: CR({ ba: 52, nk: 1, na: 54, ha: 54, w1: -150, w2: -134, op: 0.25, lg: 232 }),
};
function ikCrane(st, p, o) {
  const R = ikB(), W = o.red ? R.red : R.black, V = { d: R.wash.m, m: R.wash.l, l: R.wash.h, h: R.wash.h, sep: R.wash.d }; prBegin(-74, -78, 78, 74);
  const at = castAt(ikP(0, 0), p.ba), B0 = at(-9, 1), B1 = at(0, 0.5), B2 = at(8, -1.5);
  const wing = far => {
    const S = at(far ? 4 : 2, -3.5), b1 = p.w1 + (far ? 12 : 0), b2 = p.w2 + (far ? 12 : 0), E = ikAng(S, b1, 17), T = ikAng(E, b2, 16), bk = (p.ba + 180) * D2R, back = ikP(Math.cos(bk), Math.sin(bk)), r = far ? R.washF : V;
    const quill = (b, d, u, L) => { const bx = Math.cos(d * D2R), by = Math.sin(d * D2R); let x = lerp(back.x, bx, u), y = lerp(back.y, by, u); const n = Math.hypot(x, y) || 1, l = L * (0.35 + 0.65 * p.op), a = ikP(b.x + x / n * l * 0.56, b.y + y / n * l * 0.56), z = ikP(b.x + x / n * l, b.y + y / n * l); prPart(); prCap(b, a, 2.1, 2, r); prPart(); prCap(a, z, 2, 0.8, W); };
    for (let i = 7; i >= 0; i--) { const k = i / 7; quill(ikP(lerp(E.x, T.x, k), lerp(E.y, T.y, k)), b2, 0.28 + 0.66 * k * p.op, 18 + 5 * Math.sin(k * 2.6)); }
    for (let i = 5; i >= 0; i--) { const k = i / 6; quill(ikP(lerp(S.x, E.x, k), lerp(S.y, E.y, k)), b1, 0.26 * k, 15 + 2 * k); }
    prPart(); prChain([S, E, T], [3.2, 2.5, 1.4], r); if (!far) prStrokes(V, (b1 + 90) * D2R, { len: 4, wid: 1, seed: 8, clump: 0.25 });
  };
  if (p.op > 0.02) wing(true);
  // long legs trailing, knees back; a short black tail
  for (const d of [4, -4]) { const K = ikAng(B0, p.lg + d, 12), F = ikAng(K, p.lg + d * 0.4 - 4, 13); prPart(); prNoRim(); prChain([B0, K, F, ikAng(F, p.lg - 40, 4)], [1.2, 0.8, 0.8, 0.5], W); }
  for (const d of [-10, 2, 14]) { prPart(); prCap(B0, ikAng(B0, p.ba + 180 + d, 11), 2.4, 0.8, W); }
  prPart(); prChain([B0, B1, B2], [4, 6.4, 4.2], V); prStrokes(V, (p.ba + 180) * D2R, { len: 6, wid: 1.4, seed: 9, clump: 0.25 });
  // the neck: coiled it is an S over the shoulders, straight it is a lance
  const N = ikAng(B2, p.na, 24), s = 1 - p.nk, u = castAt(B2, p.na), pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8, q = u(24 * k * (1 - 0.38 * s * Math.sin(k * Math.PI * 0.5)), Math.sin(k * TAU * 0.94) * 6.5 * s); pts.push(q); }
  prPart(); prChain(pts, [3.4, 2.5, 2, 1.8, 1.7, 1.7, 1.7, 1.8, 2], W); for (let i = 3; i < 8; i++) prDot(ikP(pts[i].x - 0.8, pts[i].y - 1), R.wash.m);
  const H = pts[8], h = castAt(H, p.ha); prPart(); prCap(h(2, 0.2), h(12, 0.8), 1.5, 0.5, R.bone); prPart(); prEll(h(0.6, 0), 3, 2.6, V); prLine(h(-1, 1.6), h(2.4, 1.2), W.d, true); prDot(h(1.6, -0.2), W.d);
  prPart(); prNoRim(); prCap(h(-1.2, -2.2), h(1.8, -1.9), 1.2, 1, R.red); prDot(h(0.4, -2.8), R.red.h);
  if (p.op > 0.02) wing(false);
  ikFinish(st, o);
}
// (the same three with the wing's ways counted the other way round, so that it folds up behind it and never over its head)
Object.assign(CRP, { openB: Object.assign({}, CRP.open, { w1: 256, w2: 282 }), upB: Object.assign({}, CRP.up, { w2: 276 }), hangB: Object.assign({}, CRP.hang, { w2: 302 }) });
const CR_OUT = 0.9, CR_UP = [1.42, 1.86], CR_TIP = 2.34, ikCrSt = {};
const CR_K = [[CR_OUT, 'line'], [1.1, 'wake'], [1.34, 'openB'], [1.341, 'open'], [1.42, 'open'], [1.58, 'down', 'out'], [1.72, 'lift'], [1.859, 'upB'], [1.86, 'up'], [2.02, 'down', 'out'], [2.16, 'lift'], [2.34, 'hangB', 'out'], [2.341, 'hang'], [2.46, 'hang'], [2.6, 'tip'], [2.7, 'dive', 'in'], [9, 'dive']];
function ikCraneNow(e, t) {
  const s = t - e.t0, p = ikPoseAt(CR_K, CRP, s), L = e.L - e.t0;
  // up by its wingbeats: each downstroke throws it up, and between them it sinks a little; forward all the while
  const beat = a => easeOut(clamp((s - a) / 0.34, 0, 1)), sink = a => smooth(clamp((s - a - 0.22) / 0.24, 0, 1)), y = e.y0 - 48 - 26 * beat(CR_UP[0]) + 5 * sink(CR_UP[0]) - 27 * beat(CR_UP[1]) + 2 * sink(CR_UP[1]) - 4 * bump(s, 2.3, 0.34);
  const ax = e.x1 - e.dir * 62, x = lerp(e.x0, ax, smooth(clamp((s - 1.4) / 1.1, 0, 1))), go = clamp((s - 2.56) / (L - 2.56), 0, 1), k = go * go;
  const an = Math.atan2(e.y1 - y, Math.abs(e.x1 - ax)) / D2R, w = smooth(clamp((s - 2.46) / 0.2, 0, 1)); for (const c of ['ba', 'na', 'ha']) p[c] += (an - p[c]) * w * (s > 2.6 ? 1 : 0.5);
  const ux = Math.cos(an * D2R), uy = Math.sin(an * D2R), R = 41;
  return { p, s, x: Math.round(lerp(x, e.x1 - e.dir * ux * R, k)), y: Math.round(lerp(y, e.y1 - uy * R, k)), an, go, soak: 1 - smooth(clamp((s - 1.02) / 0.3, 0, 1)) };
}
FX_KINDS.ikCrane = function (q, e, u, dt, t) { const _W = e.red ? IK_RED : IK_WET;
  if (t > e.L + 0.02 || t < e.t0 + CR_OUT) return;
  const N = ikCraneNow(e, t), fy = lerp(e.y0, e.fy, clamp((N.s - 1.4) / 1.3, 0, 1)), h = clamp((fy - N.y) / 110, 0, 1), w0 = 20 - 9 * h;
  for (let d = -1; d <= 1; d++) { const w = Math.round(w0 * (d ? 0.75 : 1)); ikPx(q, N.x - w, fy + d, '#05060c', 0.34 - 0.14 * h, w * 2, 1); }
  // the dive: two dry lines off the wingtips and one off the beak's way
  if (N.go > 0.05) for (const [o, L] of [[-13, 34], [0, 46], [12, 30]]) { const c = Math.cos(N.an * D2R), s = Math.sin(N.an * D2R); for (let j = 0; j < L * N.go; j++) if (hash2(j >> 2, o, Math.floor(t * 30)) > 0.2 + 0.5 * j / L) { const X = -18 - j, x = X * c - o * s, y = X * s + o * c; ikPx(q, N.x + e.dir * x, N.y + y, j < 12 ? _W.d : _W.l, 1 - 0.6 * j / L, 2, 1); } }
  ikCrane(ikCrSt, N.p, { soak: N.soak, red: e.red }); ikPut(q, ikCrSt, N.x, N.y, e.dir);
  // a feather or two lost on each downstroke
  q.globalAlpha = 1;
};
// feathers coming down after it, rocking from side to side, black and pale; each lies on the floor a moment
FX_KINDS.ikPlume = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  for (let i = 0; i < e.n; i++) {
    const r = hash2(i, e.seed, 995), g = hash2(i, e.seed, 996), s = dt - 0.04 * i * (e.gap || 1); if (s < 0) continue;
    const bx = e.dir * (-30 + 78 * r) * (e.k || 1) * easeOut(clamp(s / 0.5, 0, 1)), by = -16 * easeOut(clamp(s / 0.3, 0, 1)) * (0.4 + g) + (15 + 9 * g) * Math.max(0, s - 0.15), ph = s * (3 + g) + r * 6, fy = e.fy + (g - 0.5) * 12, y0 = e.y + (r - 0.5) * 12 + by;
    const down = y0 >= fy, y = Math.min(y0, fy), x = e.x + bx + (down ? 0 : Math.sin(ph) * 6), an = down ? 0 : Math.cos(ph) * 0.9 + (r < 0.5 ? 0.3 : -0.3), a = 1 - clamp((u - 0.75) / 0.25, 0, 1), L = 5 + Math.round(3 * g), T = i % 3 === 1 ? ['#5a6684', '#b4bed2', '#f2f5fa'] : [_W.d, _W.m, _W.h];
    for (let j = -L; j <= L; j++) { const k = (j + L) / (2 * L), w = Math.sin(Math.PI * Math.min(1, k * 1.2)) * 1.6, X = x + Math.cos(an) * j, Y = y + Math.sin(an) * j * 0.8 - 1.2 * Math.sin(Math.PI * k); ikPx(q, X, Y - 1, T[2], a); ikPx(q, X, Y, T[1], a); if (w > 0.8) ikPx(q, X, Y + 1, T[0], a); }
  }
  q.globalAlpha = 1;
};
// the beak going in: one thin straight line right through them, and a ring of ink torn open round it
FX_KINDS.ikPierce = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const k = easeOut(clamp(dt / 0.08, 0, 1)), g = clamp((dt - 0.08) / 0.2, 0, 1), c = Math.cos(e.an * D2R) * e.dir, s = Math.sin(e.an * D2R);
  for (let j = -26; j < 34 * k; j++) { if ((j + 26) / 60 < g) continue; const w = j > 26 ? 0 : 1; ikPx(q, e.x + c * j, e.y + s * j, '#ffffff'); if (w) ikPx(q, e.x + c * j, e.y + s * j + 1, _W.d); }
  const r = 6 + 22 * easeOut(clamp(dt / 0.24, 0, 1)), n = 90; if (dt < 0.32) for (let i = 0; i < n; i++) { const a = i / n * TAU, o = 0.75 + 0.5 * hash2(i >> 2, e.seed, 997), thin = clamp(dt / 0.32, 0, 1); if (hash2(i >> 2, 3, e.seed) < thin * 0.9) continue; const X = Math.cos(a) * r * 0.42 * o, Y = Math.sin(a) * r * o; for (let w = 0; w < 4 * (1 - thin); w++) ikPx(q, e.x + (X * c - Y * s) * (1 - w * 0.07), e.y + (X * s + Y * c) * (1 - w * 0.07), w ? _W.d : _W.h); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- THE CARP
// Where its head is at a time: a list of stretches, each along the floor from (x0, y0) to (x1, y1), over it by h at the middle
// (a leap) or under it (h 0: a shadow swimming). Worked out once for the move.
const IK_POOL = 40, CP_TAIL = 0.24, CP_IN = 0.16, CP_OUT = 0.48; // The head reaches chest height on the guard beat.
function ikCarpPath(a, dir) {
  const X = a.actor.x + dir * IK_POOL, Y = a.actor.y + 2, S = [], add = (t0, t1, x0, y0, x1, y1, h) => S.push({ t0, t1, x0, y0, x1, y1, h });
  add(a.t0 + 1.02, a.t0 + 1.4, X - dir * 15, Y, X + dir * 17, Y + 1, 13);          // (its back over the top of the pool, once)
  let x = X + dir * 17, y = Y + 1, tt = a.t0 + 1.4;
  a.blows.forEach((b, i) => {
    // Approach from the previous splash. Turning toward the next fighter
    // before surfacing can send the shadow straight through this one.
    const u = b.tgt || a.target, h = Math.sign(u.x - x) || dir;
    const sx = u.x - h * 44, ex = u.x + h * 34, sy = u.y + 2, ey = sy;
    if (!i) { add(tt, tt + 0.16, x, y, x + dir * 9, y - 1, 0); x += dir * 9; tt += 0.16; }
    add(tt, b.L - CP_IN, x, y, sx, sy, 0); add(b.L - CP_IN, b.L + CP_OUT, sx, sy, ex, ey, 58); x = ex; y = ey; tt = b.L + CP_OUT;
  });
  add(tt, tt + 0.5, x, y, x + dir * 30, y, 0);
  return S;
}
function ikCarpAt(S, t) {
  const s = S.find(q => t < q.t1) || S[S.length - 1], k = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = s.h > 20 ? k * (2 - k) : s.h ? k : smooth(k);
  // A low approach, then the leap through the target. At k=.25 the nose
  // is ten units in front of the feet and the head is at chest height.
  const rise = s.h > 20 ? Math.min(1, 0.3 + 1.2 * k) : 1;
  return { x: lerp(s.x0, s.x1, e), y: lerp(s.y0, s.y1, e) + (s.h ? 0 : 3 * Math.sin(Math.PI * 2 * k) * Math.min(1, Math.abs(s.x1 - s.x0) / 60)), h: s.h ? s.h * 4 * k * (1 - k) * rise : 0, air: !!s.h, s };
}
const ikCpSt = {};
FX_KINDS.ikCarp = function (q, e, u, dt, t) {
  const S = e.path, H = ikCarpAt(S, t), n = 13, pts = []; let any = false;
  for (let i = 0; i < n; i++) { const p = ikCarpAt(S, t - CP_TAIL * i / (n - 1) * (H.s.h && H.s.h < 20 ? 1.2 : 1)); pts.push(p); if (p.h > 0.5) any = true; }
  if (!any) return;
  // (laid out about the head's place on the floor; what is under the floor is cut off)
  const O = pts.find(p => p.h > 0.5), X0 = Math.round(O.x), Y0 = Math.round(O.y), P = pts.map((p, i) => ikP(p.x - X0, p.h > 0 ? -p.h : 8 + i * 0.2)), R = ikB(), W = e.red ? R.red : R.black;
  prBegin(-78, -92, 78, 10);
  const rad = k => k < 0.12 ? lerp(3, 6, k / 0.12) : k < 0.4 ? lerp(6, 7.4, (k - 0.12) / 0.28) : lerp(7.4, 1.9, Math.pow((k - 0.4) / 0.6, 0.9));
  const way = i => { const a = P[Math.min(n - 1, i + 1)], b = P[Math.max(0, i - 1)]; return Math.atan2(b.y - a.y, b.x - a.x); }, fwd = Math.sign(P[0].x - P[5].x) || e.dir;
  const sd = (i, d, o) => { const w = way(i), g = fwd; return ikP(P[i].x + Math.sin(w) * g * d + Math.cos(w) * (o || 0), P[i].y - Math.cos(w) * g * d + Math.sin(w) * (o || 0)); };          // (d: toward its back; o: toward its head)
  // the tail: two long lobes like a brush's hair, flicking as it goes
  { const f = Math.sin(t * 26) * 5, b = P[n - 1]; for (const [d, L] of [[7 + f, 15], [-6 + f, 14], [1 + f, 9]]) { prPart(); prCap(b, sd(n - 1, d, -L), 2.2, 1, R.washF); prStrokes(R.washF, way(n - 1) + Math.PI, { len: 6, wid: 1, seed: 3 }); prPart(); prCap(sd(n - 1, d * 0.75, -L * 0.75), sd(n - 1, d, -L - 2), 1.4, 0.6, W); } }
  for (const [i, L] of [[5, 9], [9, 6]]) { prPart(); prPoly([sd(i, -rad(i / 12) + 1, 3), sd(i, -rad(i / 12) - L * 0.8, -5), sd(i, -rad(i / 12) + 1, -3)], R.washF, 0.3); }          // (fins under it)
  prPart(); prPoly([sd(3, rad(0.25) - 1, 2), sd(5, rad(0.4) + 6, 1), sd(7, rad(0.58) + 4, -1), sd(8, rad(0.66) - 1, 0)], W, 0.3); prLine(sd(4, rad(0.3) + 1), sd(5, rad(0.4) + 5, 1), W.h, true);          // (the fin on its back)
  prPart(); prChain(P, P.map((_, i) => rad(i / (n - 1))), R.wash);
  for (let i = 1; i < n - 1; i++) { const r = rad(i / (n - 1)); for (let o = -3; o <= 3; o++) { for (let d = r * 0.28 + (hash2(i, o, 998) < 0.4 ? 1 : 0); d <= r + 1; d += 0.7) prDot(sd(i, d, o), hash2(o, i, 999) < 0.12 ? W.l : W.d); } if (i > 2) for (const d of [-0.45, -0.05]) { prDot(sd(i, r * d, 1), R.wash.m); prDot(sd(i, r * d - 1, 0), R.wash.d); prDot(sd(i, r * d + 1, 0), R.wash.d); } }
  prLine(sd(2, rad(0.17), 0), sd(2, -rad(0.17) * 0.7, 1), W.d, true);          // (its gill)
  prPart(); prNoRim(); prEll(sd(1, 3.2, 0), 2.6, 2, R.red); prDot(sd(1, 4, 1), R.red.h); prDot(sd(1, 0.6, 1), W.d); prDot(sd(1, 1.6, 1), R.wash.h); for (const d of [-2.6, -1]) { prPart(); prNoRim(); prCap(sd(0, d, 2.4), sd(0, d - 2.4, 5.4), 0.6, 0.5, W); }          // (its red mark, an eye, two whiskers)
  prPart(); prPoly([sd(3, -1, 1), sd(4, -8, -6), sd(4, -3, -3)], R.washF, 0.3);
  ikFinish(ikCpSt, { red: e.red, keep: (X, Y) => (Y > 1 ? -1 : 9) });
  ikPut(q, ikCpSt, X0, Y0, 1); q.globalAlpha = 1;
};
// the pool she stirs, and the shadow that leaves it: under the floor, a long dark shape with a wake, its fin cutting the top
FX_KINDS.ikPool = function (q, e, u, dt, t) { const _W = e.red ? IK_RED : IK_WET;
  const r = 5 + 22 * smooth(clamp((dt - 0.1) / 0.9, 0, 1)), go = smooth(clamp((dt - e.dry) / (e.life - e.dry), 0, 1)), turn = 5 * smooth(clamp((dt - 0.35) / 0.9, 0, 1)) * 1.6, ry = r * 0.33;
  const edge = a => r * (0.9 + 0.1 * Math.sin(a * 3 + e.seed) + 0.07 * Math.sin(a * 7 + dt * 3));
  for (let y = -Math.ceil(ry * 1.2); y <= ry * 1.2; y++) for (let x = -Math.ceil(r * 1.2); x <= r * 1.2; x++) {
    const Y = y / 0.33, d = Math.hypot(x, Y), a = Math.atan2(Y, x), E = edge(a); if (d > E || (go && hash2(x >> 1, y, e.seed) < go * 1.2 - 0.2 * (1 - d / E))) continue;
    const sp = (a + d * 0.16 - turn) / TAU * 2, f = sp - Math.floor(sp), rim = d > E - 2.4;
    ikPx(q, e.x + x, e.y + y, rim ? (y < 0 ? _W.h : _W.l) : f < 0.1 && d > 4 && dt > 0.3 ? (f < 0.05 ? _W.h : _W.l) : _W.d, 1 - go * 0.5);
  }
  q.globalAlpha = 1;
};
FX_KINDS.ikCarpSh = function (q, e, u, dt, t) { const _W = e.red ? IK_RED : IK_WET;
  for (let i = 30; i >= 0; i--) { const p = ikCarpAt(e.path, t - 0.17 * i / 30); if (p.h > 14) continue; const k = i / 30, w = (p.air ? 5 : 8) * Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78)) + 1; for (let d = -2; d <= 2; d++) ikPx(q, p.x - w * (1 - Math.abs(d) * 0.22), p.y + d, '#04050a', p.air ? 0.4 : 0.8, w * 2 * (1 - Math.abs(d) * 0.22), 1); }
  const H = ikCarpAt(e.path, t); if (H.air || t > e.path[e.path.length - 1].t1) { q.globalAlpha = 1; return; }
  const B = ikCarpAt(e.path, t - 0.06), g = Math.sign(H.x - B.x) || e.dir, v = Math.min(1, Math.abs(H.x - B.x) / 9);
  for (const s of [-1, 1]) for (let j = 0; j < 22; j++) if (hash2(j >> 1, s, Math.floor(t * 15)) > 0.3) ikPx(q, H.x + g * 6 - g * j * 1.6, H.y + s * j * 0.36, j < 8 ? _W.h : _W.l, v * (1 - j / 24), 2, 1);          // (its wake)
  for (let j = 0; j < 6; j++) { const h = Math.round(6 * Math.sin(Math.PI * (j + 1) / 7)); ikPx(q, B.x - g * j, B.y - h, _W.h); for (let y = 0; y < h; y++) ikPx(q, B.x - g * j, B.y - y, _W.d); }          // (the top of its fin)
  q.globalAlpha = 1;
};
// it breaks the floor: a crown of ink stood up round the hole, and a ripple running out
FX_KINDS.ikCrown = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const z = e.z || 1, R0 = 13 * z, g0 = 190, v0 = 2 * Math.sqrt(2 * g0 * 17 * z), up = Math.max(0, v0 * 0.5 * dt * 2 - g0 * 2 * dt * dt), w = R0 * (0.7 + 1.1 * easeOut(clamp(dt / 0.4, 0, 1))), lean = (e.lean || 0) * 14 * dt;
  const peak = i => 0.55 + 0.45 * hash2(i, e.seed, 971), lobe = a => { const p = (a / TAU + 0.5) * 9, i = Math.floor(p), f = p - i; return 0.42 + 0.58 * peak(i % 9) * Math.pow(Math.sin(Math.PI * f), 0.7); };
  // one sheet of ink thrown up round the hole: the far side first and darker inside, then the near side, lower; its lip is ragged and shines
  if (up > 3.5 || (up > 1 && dt < 0.1)) for (const near of [0, 1]) for (let x = -Math.ceil(w); x <= w; x++) {
    const c = clamp(x / w, -1, 1), sn = Math.sqrt(1 - c * c) * (near ? 1 : -1), a = Math.atan2(sn, c), H = up * lobe(a) * (near ? 0.62 : 1), y0 = e.y + sn * w * 0.28;
    for (let j = 0; j < H; j++) { const f = j / H, X = e.x + x * (1 + 0.35 * f * f) + lean * f, top = j > H - 2; if (f < 0.5 && dt > 0.24 && hash2(x >> 1, j >> 1, e.seed) < (dt - 0.24) * 4) continue; ikPx(q, X, y0 - j, top ? (hash2(x >> 1, 1, e.seed) < 0.2 ? _W.s : hash2(x >> 1, 1, e.seed) < 0.7 ? _W.h : _W.l) : near ? (hash2(x, 7, e.seed) < 0.22 ? _W.l : _W.m) : hash2(x, 8, e.seed) < 0.16 ? _W.l : _W.d, 1, f > 0.4 ? 2 : 1); }
  }
  // and off the tip of each point a drop goes on up by itself
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU + e.seed, r = hash2(i, e.seed, 973), s = dt - 0.09, vx = Math.cos(a) * (26 + 22 * r) * z + (e.lean || 0) * 16, vy = -(70 + 60 * r) * Math.sqrt(z); if (s < 0) break; const x = e.x + Math.cos(a) * w * 0.8 + vx * s, y = e.y - 11 * z + vy * s + 210 * s * s; if (y < e.y + Math.sin(a) * 7) ikBlob(q, x, y, r > 0.7 ? 1 : 0, vx, vy + 420 * s, _W); }
  for (const g of [0, 0.12]) { const s = dt - g, r = z * (6 + 46 * easeOut(clamp(s / 0.6, 0, 1))); if (s < 0 || s > 0.6) continue; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; if (hash2(i >> 2, e.seed, 972) < s * 1.5) continue; ikPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3, Math.sin(a) < 0 ? _W.h : _W.l, 1 - s / 0.7, 2, 1); } }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- INK RAIN
// the brush going round overhead, flat: a ring of ink thrown off it, thick behind the hair and streaked dry further back
const RN_SPIN = [0.42, 1.56], RN_TURNS = 5;
const ikSpin = s => { const k = clamp((s - RN_SPIN[0]) / (RN_SPIN[1] - RN_SPIN[0]), 0, 1); return 360 * RN_TURNS * (k < 0.8 ? 0.94 * Math.pow(k / 0.8, 1.6) : 0.94 + 0.06 * easeOut((k - 0.8) / 0.2)); };
FX_KINDS.ikWhirl = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;          // (e.x, e.y her hands; e.part: the far half is drawn behind her)
  const s = dt, a1 = ikSpin(s), v = (ikSpin(s) - ikSpin(s - 0.034)) / 0.034; if (s > RN_SPIN[1] + 0.2) return;
  const L = Math.min(330, v * 0.14), fade = 1 - clamp((s - RN_SPIN[1]) / 0.2, 0, 1);
  for (let b = 0; b < 13; b++) { const r = 27 + b, dry = L * (0.35 + 0.65 * hash2(b, 2, e.seed)); for (let d = 0; d < dry; d += 1.6) { const a = (a1 - d) * D2R, y = Math.sin(a); if (hash2(Math.floor((a1 - d) / 7), b, e.seed) < 0.04 + 0.55 * d / dry) continue; ikPx(q, e.x + e.dir * Math.cos(a) * r, e.y + y * r * 0.3, b > 10 ? (d < dry * 0.5 ? _W.h : _W.l) : b % 4 === 1 ? _W.l : _W.d, fade * (1 - 0.6 * d / dry)); } }
  // drops leaving it on every side, more of them the faster it goes
  for (let i = 0; i < 46; i++) { const born = lerp(RN_SPIN[0] + 0.25, RN_SPIN[1] + 0.04, Math.pow(i / 46, 0.75)), k = s - born; if (k < 0 || k > 0.7) continue; const a = ikSpin(born) * D2R, ta = a + Math.PI / 2, sp = 70 + 70 * i / 46, X = Math.cos(a) * 38 + Math.cos(ta) * sp * k, Z = (Math.sin(a) * 38 + Math.sin(ta) * sp * k) * 0.3, fall = 12 * k + 230 * k * k, y = e.y + Z + fall, fy = e.fy + Z; if (y < fy) ikBlob(q, e.x + e.dir * X, y, i % 5 ? (i % 2 ? 1 : 0) : 2, e.dir * Math.cos(ta) * sp, 20 + 460 * k, _W); else ikPx(q, e.x + e.dir * X - 1, fy, _W.d, 1 - k, 3); }
  q.globalAlpha = 1;
};
// the spray off the snap: a flat cone of drops from the brush to them, the big ones in front, every one of them stretched
FX_KINDS.ikSpray = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const T = e.T;
  for (let i = 0; i < 84; i++) {
    const r = hash2(i, e.seed, 961), g = hash2(i, e.seed, 962), k = (dt - 0.05 * r) / (T * (0.86 + 0.28 * g)); if (k < 0) continue;
    const x1 = e.x1 + (r - 0.5) * 12, y1 = e.y1 + (g - 0.5) * 36, vx = (x1 - e.x0) / T, vy = (y1 - e.y0) / T, x = e.x0 + (x1 - e.x0) * k, y = e.y0 + (y1 - e.y0) * k - 8 * Math.sin(Math.PI * Math.min(1, k)); if (k > 1 + 0.5 * r) continue;
    if (k > 1 && i % 3) continue; ikBlob(q, x, y, i < 16 ? 2 : i < 48 ? 1 : 0, vx * 0.9, vy, _W); if (i < 34) for (let j = 3; j < 13; j++) if (hash2(j, i, e.seed) > 0.3) ikPx(q, x - Math.sign(vx) * j * 1.5, y - vy / Math.abs(vx || 1) * j * 1.5, j < 7 ? _W.d : _W.l, 1 - j / 14, 2, 1);
  }
  q.globalAlpha = 1;
};
// where a party member's face is right now: the neck of their pose, and the head tipped on it
function ikFaceAt(v) {
  if (v.st && v.st.at && v.st.at.hx != null) return { x: v.st.at.hx + 11, y: v.st.at.hy + 11 };          // (the hero: his own rig says where his head is)
  const p = v.p || {}, N = { x: p.lean || 0, y: -26 + (p.drop || 0) - (p.air || 0) }, a = (p.tip || 0) * D2R, X = 3, Y = -6;
  return { x: N.x + X * Math.cos(a) - Y * Math.sin(a), y: N.y + X * Math.sin(a) + Y * Math.cos(a) };
}
// and what it does to a face: a wet splat over it (it stays on their head), running down
FX_KINDS.ikFace = function (q, e, u, dt) {
  const v = e.v, f = ikFaceAt(v), x0 = Math.round(v.x + (v.flip ? -1 : 1) * f.x), y0 = Math.round(v.y + (v.lift || 0) + f.y), r = 7 * easeOut(clamp(dt / 0.06, 0, 1)), go = smooth(clamp((u - 0.6) / 0.4, 0, 1));
  for (let y = -9; y <= 9; y++) for (let x = -10; x <= 10; x++) { const a = Math.atan2(y, x), E = r * (0.62 + 0.55 * hash2(Math.round(a * 2.4), e.seed, 963)), d = Math.hypot(x, y * 1.1); if (d > E || hash2(x, y, e.seed) < go * 1.2) continue; ikPx(q, x0 + x, y0 + y, y < 0 && d > E - 1.6 ? IK_WET.h : d > E - 1.2 ? IK_WET.l : IK_WET.d); }
  for (let i = 0; i < 4; i++) { const n = Math.min(12, Math.max(0, dt - 0.12) * (12 + 9 * hash2(i, e.seed, 964))), X = x0 - 4 + i * 3; for (let j = 0; j < n; j++) ikPx(q, X, y0 + 3 + j, j > n - 2 ? IK_WET.h : IK_WET.d, 1 - go); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- her poses for them
{
  const P = { ff: 9, fb: -8, drop: 2, lean: 1, tip: -2, gf: 20, rEx: -1, rEy: -23, rHx: 7, rHy: -26, wa: -24, lEx: -3, lEy: -18, lHx: -8, lHy: -15 };
  ikPoseAdd('ptSet', Object.assign({}, P, { wa: -70, rHx: 3, rHy: -25, rEx: -4, drop: 1, face: 2 }));
  ikPoseAdd('ptOn', P); ikPoseAdd('ptOn2', Object.assign({}, P, { ff: 11, lean: 2, lHx: -9, lHy: -17 }));
  // Tiger: the brush swept back, and flicked at them: go
  ikPoseAdd('tgBack', Object.assign({}, P, { ff: 6, fb: -8, drop: 2, lean: -4, tip: -4, rEx: -7, rEy: -25, rHx: -6, rHy: -31, wa: -112, gf: 18, lEx: 8, lEy: -20, lHx: 10, lHy: -16 }));
  ikPoseAdd('tgGo', Object.assign({}, P, { ff: 13, fb: -9, drop: 4, lean: 6, tip: 4, rEx: 4, rEy: -23, rHx: 13, rHy: -25, wa: -6, gf: 18, lEx: -4, lEy: -20, lHx: -10, lHy: -21 }));
  ikPoseAdd('tgGoF', Object.assign({}, P, { ff: 13, fb: -9, drop: 3, lean: 4, tip: 0, rEx: 3, rEy: -22, rHx: 12, rHy: -24, wa: 6, gf: 18, lEx: -4, lEy: -19, lHx: -10, lHy: -18 }));
  // Crane: right down on her knees for the foot of it, up on her toes at the top; then shading her eyes to follow it
  ikPoseAdd('crLow', Object.assign({}, P, { ff: 11, fb: -8, drop: 6, lean: 5, tip: 10, rHx: 8, rHy: -19, wa: 30, face: 4 }));
  ikPoseAdd('crTop', Object.assign({}, P, { ff: 6, fb: -3, drop: -1, lean: 2, tip: -16, rHx: 8, rHy: -34, rEx: 2, rEy: -28, wa: -70, lEx: -2, lEy: -17, lHx: -7, lHy: -12 }));
  ikPoseAdd('crSee', Object.assign({}, P, { ff: 5, fb: -6, drop: 0, lean: -2, tip: -14, rEx: -8, rEy: -21, rHx: -9, rHy: -25, wa: -90, gf: 18, lEx: 9, lEy: -28, lHx: 5, lHy: -37, lf: 1 }));
  // Carp: the brush upside down over the floor, streaming; both hands round it to stir; then a finger to her lips, listening to the floor
  ikPoseAdd('cpPour', Object.assign({}, P, { ff: 10, fb: -7, drop: 1, lean: 4, tip: 8, rHx: 9, rHy: -34, rEx: 2, rEy: -28, wa: 40, two: 1, tk: -8, lf: 1, face: 4 }));
  ikPoseAdd('cpStir', Object.assign({}, P, { ff: 12, fb: -8, drop: 5, lean: 7, tip: 14, rHx: 10, rHy: -24, rEx: 2, rEy: -20, wa: 42, two: 1, tk: -8, lf: 1, face: 4 }));
  ikPoseAdd('cpHush', Object.assign({}, P, { ff: 7, fb: -7, drop: 5, lean: 3, tip: 6, rEx: -8, rEy: -19, rHx: -9, rHy: -22, wa: -92, gf: 18, lEx: 9, lEy: -22, lHx: 9, lHy: -29, lf: 1 }));
  // Ink Rain: both hands over her head, the brush flat and turning (sp: how flat); drawn back; snapped down
  ikPoseAdd('rnUp', Object.assign({}, P, { ff: 7, fb: -7, drop: 0, lean: 0, tip: -6, rEx: -5, rEy: -33, rHx: 1, rHy: -42, lEx: 7, lEy: -33, lHx: 3, lHy: -41, lf: 1, wa: 0, gf: 16, sp: 1 }));
  ikPoseAdd('rnUp2', Object.assign({}, P, { ff: 9, fb: -9, drop: 3, lean: 1, tip: -2, rEx: -6, rEy: -32, rHx: 1, rHy: -42, lEx: 8, lEy: -32, lHx: 3, lHy: -41, lf: 1, wa: 0, gf: 16, sp: 1 }));
  ikPoseAdd('rnBack', Object.assign({}, P, { ff: 6, fb: -10, drop: 3, lean: -6, tip: -8, rEx: -9, rEy: -27, rHx: -7, rHy: -35, wa: -150, gf: 18, two: 1, tk: -9, lf: 1 }));
  ikPoseAdd('rnSnap', Object.assign({}, P, { ff: 15, fb: -10, drop: 7, lean: 8, tip: 8, rEx: 6, rEy: -20, rHx: 14, rHy: -20, wa: 8, gf: 20, two: 1, tk: -9, lf: 1 }));
  ikPoseAdd('rnSnapF', Object.assign({}, P, { ff: 15, fb: -10, drop: 6, lean: 8, tip: 10, rEx: 4, rEy: -17, rHx: 11, rHy: -16, wa: 22, gf: 20, two: 1, tk: -9, lf: 1 }));
}
for (const n in IK_POSES) if (IK_POSES[n].sp == null) IK_POSES[n].sp = 0;

// ---------------------------------------------------------------- each move's cues
{
  const st0 = ART.inkmaster.state, act0 = ART.inkmaster.actFx;
  ART.inkmaster.state = function (v, p, t, a) {
    st0(v, p, t, a);
    if (!a || a.actor !== v.u) return;
    const s = t - a.t0; ikHand(p, a.id, s);
    if (a.id === 'ikRain' && p.sp > 0.5) { const an = ikSpin(s) * D2R; p.spz = Math.hypot(Math.cos(an), 0.3 * Math.sin(an)); p.wa = Math.atan2(0.3 * Math.sin(an), Math.cos(an)) / D2R; }
  };
  const when = (at, t) => Math.max(0, at - t);
  ART.inkmaster.actFx = function (V, a, t, due, dir) {
    act0.call(this, V, a, t, due, dir);
    const A = a.actor, t0 = a.t0, b0 = a.blows[0], mark = id => { if (due('marks', t0 + 0.3)) Fx.kind('ikMarks', { id, x: A.x, y: A.y, dir, go: id === 'ikTiger' ? TG_OUT : CR_OUT, t0, life: 1.8 }); for (const [i, m] of IK_PAINT[id].entries()) if (due('mk' + i, t0 + m[0])) { Sfx.play(m[1] - m[0] > 0.1 ? 'ikPaint' : 'ikDab', when(t0 + m[0], t)); } };
    if (a.id === 'ikTiger') {
      mark('ikTiger');
      if (due('tiger', t0 + TG_OUT)) {
        const T = a.target, e = v => Object.assign({ x0: A.x + dir * 47, y0: A.y, x1: T.x - dir * 30, y1: T.y, dir, L1: b0.L, L2: a.blows[1].L, red: b0.def.red }, v);
        a._tg = Fx.kind('ikTiger', e({ t0, life: a.blows[1].L - t0 + 0.2 })); Sfx.play('ikGrow', when(t0 + TG_OUT, t));
      }
      const E = a._tg; if (!E) return;
      if (due('tgLand', t0 + TG_LAND)) { Fx.dust({ x: E.x0 + dir * 16, y: E.y0, dir, n: 6, t0: t0 + TG_LAND }); Fx.dust({ x: E.x0 - dir * 14, y: E.y0, dir: -dir, n: 5, t0: t0 + TG_LAND }); for (const [x, r] of [[15, 9], [-15, 7]]) Fx.kind('ikBlot', { x: E.x0 + dir * x, y: E.y0 + 1, r, t0: t0 + TG_LAND, life: 2.6, floor: true }); V.shake = { t0: t0 + TG_LAND, amp: 2.6, len: 0.2 }; Sfx.play('ikHeavy', when(t0 + TG_LAND, t)); Sfx.play('ikSnarl', when(t0 + TG_LAND + 0.1, t)); }
      const lp = b0.L - t0 - 0.27; for (let i = 0; i < 3; i++) { const at = t0 + TG_RUN + 0.06 + i * 0.13; if (at < t0 + lp && due('pad' + i, at)) { const N = ikTigerNow(E, at); Sfx.play('ikPad', when(at, t)); Fx.dust({ x: N.x, y: N.y, dir: -dir, n: 3, t0: at }); Fx.kind('ikBlot', { x: N.x - dir * 6, y: N.y + 1, r: 3.4, t0: at, life: 2.4, floor: true }); } }
      if (due('spring', t0 + lp)) { const N = ikTigerNow(E, t0 + lp); Fx.dust({ x: N.x - dir * 8, y: N.y, dir: -dir, n: 7, t0: t0 + lp }); Sfx.play('ikLeap', when(t0 + lp, t)); }
      if (due('claw', b0.L - 0.02)) { Fx.kind('ikClaw', { x: a.target.x + dir * 2, y: a.target.y - 17, dir, red: E.red, t0: b0.L - 0.02, life: 0.42 }); V.shake = { t0: b0.L, amp: 3.5, dir, len: 0.2 }; }
      if (due('burst', a.blows[1].L + 0.03)) {
        const L2 = a.blows[1].L, N = ikTigerNow(E, L2 + 0.02); ikTiger({}, N.p, { red: E.red }); const bits = ikBits(300, dir);
        Fx.kind('ikBreak', { bits, x: N.x, y: N.y, fy: N.y + 2, cx: dir * 2, cy: -24, vx: dir * 150, vy: -14, t0: L2 + 0.03, life: 2.2 }); V.shake = { t0: L2, amp: 5, dir, len: 0.28 }; Sfx.play('ikBoom', when(L2, t)); for (const s of [0.4, 0.5, 0.66]) Sfx.play('ikDrip', s);
      }
    }
    if (a.id === 'ikCrane') {
      mark('ikCrane'); const T = a.target;
      if (due('crane', t0 + CR_OUT)) { a._cr = Fx.kind('ikCrane', { x0: A.x + dir * 43, y0: A.y, x1: T.x + dir * 2, y1: T.y - 27, fy: T.y, dir, L: b0.L, hit: b0.L, red: b0.def.red, t0, life: b0.L - t0 + 0.2 }); Sfx.play('ikGrow', when(t0 + CR_OUT, t)); Sfx.play('ikCall', when(t0 + 1.2, t)); }
      const E = a._cr; if (!E) return;
      CR_UP.forEach((s, i) => { if (due('beat' + i, t0 + s)) { const N = ikCraneNow(E, t0 + s + 0.08); Sfx.play('ikWing', when(t0 + s, t)); Fx.kind('ikPlume', { x: N.x, y: N.y + 10, fy: A.y + 2, dir, n: 2, k: 0.5, t0: t0 + s + 0.08, life: 3 }); if (!i) for (const d of [-1, 1]) Fx.dust({ x: E.x0 + d * 8, y: A.y, dir: d, n: 5, t0: t0 + s + 0.1 }); } });
      if (due('fold', t0 + 2.52)) Sfx.play('ikDive', when(t0 + 2.52, t));
      if (due('in', b0.L)) {
        const N = ikCraneNow(E, b0.L); ikCrane({}, N.p, { red: E.red }); const c = Math.cos(N.an * D2R), s = Math.sin(N.an * D2R);
        Fx.kind('ikBreak', { bits: ikBits(220, dir), x: N.x, y: N.y, fy: T.y + 2, cx: 0, cy: 0, vx: dir * c * 120, vy: s * 90, t0: b0.L + 0.02, life: 2.2 }); Fx.kind('ikPierce', { x: E.x1, y: E.y1, an: N.an, dir, t0: b0.L - 0.01, life: 0.36 });
        Fx.kind('ikPlume', { x: E.x1 - dir * 8, y: E.y1 - 14, fy: T.y + 2, dir, n: 13, t0: b0.L + 0.05, life: 3.6 }); V.shake = { t0: b0.L, amp: 5.5, dir, len: 0.28 }; V.lights.push({ x: E.x1, y: E.y1, r: 40, col: [210, 225, 255], a: 0.3, t0: b0.L, life: 0.14 });
      }
    }
    if (a.id === 'ikCarp') {
      const x = A.x + dir * IK_POOL, y = A.y + 2;
      if (due('pour', t0 + 0.46)) { Fx.kind('ikStream', { x, y, y0: A.y - 17, t0: t0 + 0.46, life: 0.42 }); Sfx.play('ikPour', when(t0 + 0.46, t)); }
      if (due('pool', t0 + 0.5)) Fx.kind('ikPool', { x, y, dry: 1.9, t0: t0 + 0.5, life: 3.4, floor: true });
      if (due('stir', t0 + 0.86)) Sfx.play('ikStir', when(t0 + 0.86, t));
      if (due('carp', t0 + 1.0)) { const path = ikCarpPath(a, dir), end = path[path.length - 1].t1; a._cp = { path }; Fx.kind('ikCarpSh', { path, dir, t0: t0 + 1.0, life: end - t0 - 0.9, floor: true }); Fx.kind('ikCarp', { path, dir, red: b0.def.red, t0: t0 + 1.0, life: end - t0 - 0.9 }); Sfx.play('ikPlop', when(t0 + 1.08, t)); Sfx.play('ikPlop', when(t0 + 1.42, t)); }
      if (a._cp) a._cp.path.filter(s => s.h > 20).forEach((s, i) => {
        // The ink draws inward just before the fish breaks the surface.
        if (due('pool' + i, s.t0 - 0.26)) Fx.ring({ x: s.x0, y: s.y0, r0: 21, r1: 4, ry: 0.34, tones: ['#ede2cd', '#252233', '#120f1a'], t0: s.t0 - 0.26, life: 0.26 });
        if (due('rise' + i, s.t0)) { Fx.kind('ikCrown', { x: s.x0, y: s.y0, lean: Math.sign(s.x1 - s.x0) * 0.6, t0: s.t0, life: 0.8 }); Fx.kind('ikBlot', { x: s.x0, y: s.y0, r: 8, t0: s.t0, life: 2.2, floor: true }); Sfx.play('ikRise', when(s.t0, t)); }
        if (due('flick' + i, s.t0 + 0.34)) { const p = ikCarpAt(a._cp.path, s.t0 + 0.2); Fx.kind('ikFling', { x0: p.x, y0: p.y - p.h, x1: p.x + Math.sign(s.x1 - s.x0) * 20, y1: s.y0, dir: Math.sign(s.x1 - s.x0), n: 9, t0: s.t0 + 0.34, life: 0.5 }); }
        if (due('dip' + i, s.t1)) { Fx.kind('ikCrown', { x: s.x1, y: s.y1, z: 0.75, t0: s.t1, life: 0.8 }); Sfx.play('ikPlop', when(s.t1, t)); }
      });
    }
    if (a.id === 'ikRain') {
      const L = b0.L, T = a.target;
      if (due('whirl', t0 + RN_SPIN[0])) { Fx.kind('ikWhirl', { x: A.x + dir * 2, y: A.y - 45, fy: A.y + 2, dir, t0, life: RN_SPIN[1] + 0.75 }); }
      for (let i = 1; i <= RN_TURNS; i++) { let s = RN_SPIN[0]; while (ikSpin(s) < i * 360 - 190 && s < 2) s += 0.01; if (due('w' + i, t0 + s)) Sfx.play('ikWhoop', when(t0 + s, t)); }
      if (due('snap', L - 0.2)) { Fx.kind('ikSwipe', { x: A.x + dir * 8, y: A.y - 24, r0: 20, r1: 46, a0: -150, a1: 16, dir, fy: A.y + 1, T: 0.05, t0: L - 0.2, life: 0.34 }); Sfx.play('ikSwish', when(L - 0.26, t)); Fx.kind('ikSpray', { x0: A.x + dir * 50, y0: A.y - 20, x1: T.x + dir * 2, y1: T.y - 22, T: 0.15, hit: L, t0: L - 0.15, life: 0.3 }); }
      if (due('wet', L)) { for (let i = 0; i < 4; i++) Fx.kind('ikBlot', { x: T.x + dir * (4 + 11 * i) - dir * 12, y: T.y + 1 + (i % 2) * 4 - 2, r: 5 - 0.7 * i, t0: L + 0.05 + 0.04 * i, life: 3, floor: true }); Sfx.play('ikSplat', when(L + 0.07, t)); V.shake = { t0: L, amp: 2.4, dir, len: 0.2 }; }
      if (b0.at != null && b0.grade === 'miss' && b0.struckU && due('face', b0.at)) { const v = V.of(b0.struckU); if (v) { Fx.kind('ikFace', { v, t0: b0.at + 0.02, life: 1.5 }); } }
    }
  };
}
// ink running off the brush to the floor in one thick string
FX_KINDS.ikStream = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const a = 150 * dt * dt + 40 * dt, end = Math.min(e.y, e.y0 + a * 3), top = u > 0.75 ? lerp(e.y0, e.y, (u - 0.75) / 0.25) : e.y0;
  for (let y = top; y < end; y++) { const w = 1.6 + 0.9 * Math.sin(y * 0.6 - dt * 40), x = e.x + Math.sin(y * 0.2 + dt * 9) * 0.7; ikPx(q, x - w, y, _W.d, 1, w * 2 + 1); ikPx(q, x - w, y, y % 3 ? _W.h : _W.l); }
  if (end >= e.y - 1) for (let i = 0; i < 6; i++) { const k = (dt * 5 + i / 6) % 1; ikPx(q, e.x + (i - 2.5) * (2 + 5 * k), e.y - 8 * Math.sin(Math.PI * k), _W.l, 1, 1, 2); }
  q.globalAlpha = 1;
};

Object.assign(SOUNDS, {
  ikClaws(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.018, { dur: 0.07, f: 2400 - i * 400, f1: 700, q: 1.2, gain: 0.15 }); S.thump(t, { f0: 140, f1: 55, dur: 0.16, gain: 0.3 }); },
  ikBite(S, t) { S.burst(t, { dur: 0.04, f: 900, q: 2, gain: 0.3 }); S.thump(t, { f0: 160, f1: 45, dur: 0.22, gain: 0.42 }); },
  ikGrow(S, t) { S.scrape(t, { dur: 0.45, f0: 260, f1: 1200, q: 0.7, gain: 0.136, flutter: 18, peak: 0.7 }); S.burst(t + 0.1, { dur: 0.3, f: 500, f1: 180, type: 'lowpass', gain: 0.204 }); },
  ikHeavy(S, t) { S.thump(t, { f0: 130, f1: 38, dur: 0.3, gain: 0.5 }); S.burst(t, { dur: 0.1, f: 600, f1: 200, type: 'lowpass', gain: 0.2 }); },
  ikSnarl(S, t) { S.scrape(t, { dur: 0.42, f0: 150, f1: 90, q: 1.6, gain: 0.468, flutter: 34, peak: 0.35 }); S.tone(t, 0.4, { type: 'sawtooth', f0: 92, f1: 64, gain: 0.126, attack: 0.05 }); },
  ikPad(S, t) { S.thump(t, { f0: 110, f1: 50, dur: 0.1, gain: 0.22 }); },
  ikLeap(S, t) { S.scrape(t, { dur: 0.3, f0: 120, f1: 210, q: 1.4, gain: 0.26, flutter: 40, peak: 0.7 }); S.swish(t, { dur: 0.28, f0: 200, fp: 800, f1: 300, q: 1, gain: 0.16, peak: 0.7, pan: 0 }); },
  ikCall(S, t) { for (const i of [0, 0.17]) S.tone(t + i, 0.2, { type: 'triangle', f0: 820, f1: 640, gain: 0.105, attack: 0.02 }); },
  ikWing(S, t) { S.swish(t, { dur: 0.26, f0: 120, fp: 480, f1: 160, q: 0.8, gain: 0.3, peak: 0.45, pan: 0 }); S.burst(t + 0.04, { dur: 0.12, f: 380, f1: 160, type: 'lowpass', gain: 0.12 }); },
  ikDive(S, t) { S.swish(t, { dur: 0.36, f0: 500, fp: 2300, f1: 1500, q: 1.6, gain: 0.2, peak: 0.85, pan: -0.2 }); },
  ikPeck(S, t) { S.burst(t, { dur: 0.04, f: 2600, q: 2.5, gain: 0.24 }); S.thump(t, { f0: 180, f1: 60, dur: 0.16, gain: 0.34 }); for (let i = 0; i < 3; i++) S.drop(t + 0.08 + i * 0.06, 500 + i * 110, 0.03); },
  ikPour(S, t) { S.burst(t, { dur: 0.45, f: 700, f1: 380, type: 'lowpass', gain: 0.216 }); for (let i = 0; i < 7; i++) S.drop(t + i * 0.055, 300 + 70 * (i % 4), 0.063); },
  ikStir(S, t) { S.scrape(t, { dur: 0.55, f0: 300, f1: 700, q: 0.7, gain: 0.07, flutter: 7, peak: 0.5 }); },
  ikPlop(S, t) { S.drop(t, 240, 0.09); S.burst(t, { dur: 0.1, f: 520, f1: 180, type: 'lowpass', gain: 0.16 }); },
  ikRise(S, t) { S.burst(t, { dur: 0.22, f: 420, f1: 1500, type: 'lowpass', gain: 0.22 }); S.thump(t, { f0: 90, f1: 150, dur: 0.14, gain: 0.2 }); for (let i = 0; i < 4; i++) S.drop(t + 0.1 + i * 0.05, 420 + i * 90, 0.03); },
  ikWhoop(S, t) { S.swish(t, { dur: 0.2, f0: 180, fp: 620, f1: 200, q: 1, gain: 0.17, peak: 0.5, pan: 0.2 }); },
});
