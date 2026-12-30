'use strict';
// THE STRIDER's body (moves: strider-moves.js; effects: strider-fx.js). Plan 46, section 5.1; the look approved 2026-12-13
// (tools/ashflats-concept.js, docs/look/foes/common46/ashflats-looks.png), taken to pieces here so it can move.
//
// Very tall, thin legs, a long neck, a shaggy coat burnt at its ends, a herder's bell and a woven cloth. It's worked out in a small
// real space of its own (along the body, up, and across it), so it can turn round where it stands (th) and not be flipped, and its
// head can look one way while the rest of it faces the other (hd).
//
// Pose channels (x+ toward the party; up is +):
//   bx by bp    the body forward along itself, up, and its nose tipped down, degrees         ph   rolled over, 0 on its feet, 180 on its back
//   th hd       which way the body and the head face: 0 the party, 180 away
//   pa nb nl    the neck: its angle at the middle (0 up, 90 forward), how much it bends on the way up, how long it is
//   hr          the head off the line of the neck        ea   the ears laid back        wi   the whites of its eyes
//   Ax Ay Bx By Cx Cy Dx Dy    the hooves along the body, and up: near back, near front, far back, far front
//   wk tr gl    walking, trotting, flat out (the hooves keep to the ground they cover: state())
//   cf ta       the coat and the cloth blown back; the tail up        be   the bell swung        hz   how much of it the haze hides

const STRD = { pal: { d: '#0b090b', D: '#1a161a', G: '#302a2e', L: '#544a4c', B: '#7a6c6a', m: '#4a3e3c', M: '#75645e', P: '#a08c82', Q: '#c8b4a6', n: '#120c0e', e: '#08060a', w: '#fff4e0', W: '#d8ccc0', a: '#8a5a2c', l: '#050406', t: '#e8dcd0' }, ramps: {
  fur: ['#0a080a', '#1c181b', '#383135', '#6a5e5e'], furF: ['#070607', '#121012', '#231e21', '#3c3437'], leg: ['#0c0a0b', '#231d1f', '#443a3a', '#7a6a66'], legF: ['#080607', '#161213', '#2a2325', '#483d3d'], hoof: ['#060506', '#151214', '#2a2629', '#55505a'], horn: ['#1c1512', '#4a3a30', '#86705c', '#c8b090'],
  red: ['#34100f', '#74261f', '#ae463a', '#dc8c70'], redF: ['#260b0b', '#4c1815', '#762d25', '#a05644'], cream: ['#5a4434', '#96785a', '#d0b088', '#f4e0bc'], iron: ['#0a0a0d', '#222228', '#474750', '#9a9aa8'], rope: ['#241a12', '#54402c', '#8c7048', '#c0a070'], hot: ['#7a1a04', '#d8480c', '#ff9430', '#ffe49a'],
} };
// the head from the side, the nose at the right: as it is, and frightened
const STRD_HEAD = ['......dddddd..............', '....ddDGGGGDDd............', '...dDGGLLLLGGDDd..........', '..dDGGLLLLLLLGGDdd........', '..dDGLBBBBBBLLGGDDdd......', '.dDDGLlllllllLLGGGGDDd....', '.dDDGLleeeeeelLGGLLGGDdd..', '.dDDGLBeewWeeBLGGGLLLLGDd.', '.dDDGGLBeeeeeBLGGGLBPPPLMd', '..dDDGGLBeeeBLGGGLPPQQQPPd', '..dDDDGGLBBBLGGGMPPQnnnPQd', '...dDDDDGGLLGGMMPPPPPnnPPd', '....dDDDDDDDGGMMMPPPPPPPPd', '.....ddDDDDDDDMMnnnnnnnnd.', '.......dddDDDDMMMPPPPMMd..', '..........dddddmMMPPMmd...', '...............dmmmmmd....', '................ddddd.....'];
const STRD_WILD = ['......dddddd..............', '....ddDGGGGDDd............', '...dDGGLLLLGGDDd..........', '..dDGGLLLLLLLGGDdd........', '..dDGLBBBBBBLLGGDDdd......', '.dDDGLlllllllLLGGGGDDd....', '.dDDGLlwweeewlLGGLLGGDdd..', '.dDDGLBwweeewBLGGGLLLLGDd.', '.dDDGGLBwweewBLGGGLBPPPLMd', '..dDDGGLBwwwBLGGGLPPQnnnPd', '..dDDDGGLBBBLGGGMPPQnnnnQd', '...dDDDDGGLLGGMMPPPPnnnnPd', '....dDDDDDDDGGMMMPPPPPPPPd', '.....ddDDDDDDDMMnnnnnnnnd.', '.......dddDDDDDnnnnnnnn...', '..........dddDDnnnnnnn....', '..........dDDDmmMMPPPMd...', '............ddddmmmmdd....'];
// asleep, or near it: the lids down
const STRD_SHUT = STRD_HEAD.map((r, i) => (i === 6 ? '.dDDGLLLLLLLLLGGLLGGDdd..' : i === 7 ? '.dDDGLBLLLLLLBGGGLLLLLGDd.'.slice(0, 26) : i === 8 ? '.dDDGGLleeeelBLGGGLBPPPLMd'.slice(0, 26) : i === 9 ? '..dDDGGLllllBLGGGLPPQQQPPd' : r));
const STRD_CY = -80;          // how high the middle of it is, stood up
const STRD_LEGS = [['C', -27, -7, 1], ['D', 18, -7, 0], ['A', -30, 7, 1], ['B', 14, 7, 0]];          // which, where its hip is along the body, across it, a back one

// ---------------------------------------------------------------- where everything is
function strdRig(p) {
  const th = p.th * D2R, C = Math.cos(th), S = Math.sin(th), cy = STRD_CY - p.by, bp = p.bp * D2R, cp = Math.cos(bp), sp = Math.sin(bp), ph = p.ph * D2R, cph = Math.cos(ph), sph = Math.sin(ph);
  // a, y (off the middle of the body, down +), b (across; toward us): to the picture. World: along the ground, no tipping
  const W = (a, y, b = 0) => ({ x: a * C + b * S, y: y + (b * C + a * S) * 0.14, z: b * C + a * S }), f = (a, y, b = 0) => W(p.bx + a * cp - y * sp, cy + y * cp + a * sp, b), G = { C, S, W, f, cy };
  // the neck: out of the shoulders, each piece of it bent a little further than the last
  const N = [f(25, -10)], L = p.nl / 5, dir = i => (p.pa + p.nb * (i - 2)) * D2R; for (let i = 0; i < 5; i++) { const a = dir(i), q = N[i]; N.push({ x: q.x + Math.sin(a) * L * C, y: q.y - Math.cos(a) * L }); } G.N = N; G.na = p.pa + p.nb * 2;
  const hc = Math.cos(p.hd * D2R), ha = ((p.pa + p.nb * 2 + p.hr) * (C < 0 === hc < 0 ? 1 : -1)), E = N[5]; G.hc = hc; G.ha = ((ha % 360) + 540) % 360 - 180;
  const hw = Math.max(0.3, Math.abs(hc)) * (hc < 0 ? -1 : 1), c = Math.cos(G.ha * D2R), s = Math.sin(G.ha * D2R); G.hw = hw; G.J = E; G.H = (x, y) => ({ x: E.x + (x * c - y * s) * hw, y: E.y + x * s + y * c }); G.nose = G.H(15, -1); G.eye = G.H(0, -3); G.brow = G.H(3, -9);
  // the legs: hip, joint, ankle, hoof. The back ones fold backward, the front ones forward
  G.legs = STRD_LEGS.map(([k, a, b, back]) => {
    const hp = { a: p.bx + a * cp - 14 * cph * sp, y: cy + 14 * cph * cp + a * sp }, F = { a: p[k + 'x'], y: -p[k + 'y'] }, up = clamp(-F.y / 22, 0, 1), r = lerp(back ? 42 : 58, 165, smooth(clamp(p.ph / 90, 0, 1))) * up * (1 - 0.3 * clamp(p.gl, 0, 1)) + (p[k + 'r'] || 0), cr = Math.cos(r * D2R), sr = Math.sin(r * D2R), an = { a: F.a - 3 * cr + 12 * sr * (1), y: F.y - 12 * cr - 3 * sr };
    let dx = an.a - hp.a, dy = an.y - hp.y, D = Math.hypot(dx, dy) || 1; const L1 = Math.max(back ? 28.4 : 27.9, D / 1.99), o = Math.sqrt(Math.max(0, L1 * L1 - D * D / 4)) * (back ? -1 : 1) * cph; let k1 = { a: (hp.a + an.a) / 2 + dy / D * o, y: (hp.y + an.y) / 2 - dx / D * o }; if (p.ph < 60) k1.y = Math.min(k1.y, -3.5); an.y = Math.min(an.y, p.ph < 60 ? -4 : 99);
    const toe = { a: F.a + 6 * cr, y: F.y + 6 * sr }; return { k, z: W(a, 0, b).z, back, r, P: [W(hp.a, hp.y, b * (cph < 0 ? 0.5 : 1)), W(k1.a, k1.y, b), W(an.a, an.y, b), W(F.a, F.y, b)], toe: W(toe.a, toe.y, b) };
  });
  G.saddle = f(-10, -18 * cph); G.mid = f(-4, 0); G.rump = f(-40, -4); G.chest = f(32, 2);
  const q = ntMix(N[1], N[2], 0.2), u = { x: N[2].x - N[1].x, y: N[2].y - N[1].y }, ul = Math.hypot(u.x, u.y) || 1; G.col = { q, n: { x: -u.y / ul, y: u.x / ul } }; if (G.col.n.y < 0) G.col.n = { x: -G.col.n.x, y: -G.col.n.y };
  G.bell = { x: q.x + G.col.n.x * 2 + 5 * C, y: q.y + 9 }; return G;
}

// ---------------------------------------------------------------- drawing
// hair laid over the part just drawn, in the body's own frame (o: where that is now), so it goes with it
function strdHair(R, at, ang, len, seed, cl = 0.2) {
  const Rd = R.d, Rm = R.m, Rl = R.l, Rh = R.h, B = [Rd, Rm, Rl, Rh], SW = PR.SW, w0 = PR.w, h0 = PR.h, ox = PR.ox, oy = PR.oy, col = PR.col, ids = PR.id, id = PR.cur, c = Math.cos(ang), s = Math.sin(ang); let g0 = NaN, k0 = NaN, h7 = 0, dark = false;          // (a lock's own numbers, kept till the next one)
  for (let y = 0; y < h0; y++) for (let x = 0, i = y * SW; x < w0; x++, i++) {
    if (ids[i] !== id) continue; const C = col[i], b0 = C === Rd ? 0 : C === Rm ? 1 : C === Rl ? 2 : C === Rh ? 3 : -1; if (b0 < 0) continue; const px = x + ox - at.x, py = y + oy - at.y, u = px * c + py * s, v = -px * s + py * c, g = Math.floor(v / 3.6), w = v / 3.6 - g; if (g !== g0) { g0 = g; k0 = NaN; h7 = hash2(g + 90, 7, seed) * len; }
    const off = h7 + Math.abs(w - 0.5) * len * 0.7, k = (((u + off) % len) + len) % len / len, K = Math.floor((u + off) / len); if (K !== k0) { k0 = K; dark = hash2(g + 90, K + 90, seed + 1) < cl; }
    let b = b0 + (k > 0.8 && b0 > 0 ? 1 : 0) - (k < 0.14 || w < 0.16 ? 1 : 0) - (dark ? 1 : 0); b = clamp(b, 0, 3); if (b === 3 && hash2(g + 40, Math.floor((u + off) / 5) + 90, seed + 4) < 0.6) b = 2; col[i] = B[b];
  }
}
// one solid body out of round lumps that run into each other, lit from above. B: [x, y, rx, ry, how thick, turn]
function strdMass(B, R) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, rx, ry] of B) { const r = Math.max(rx, ry) + 2; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  const [a0, b0, a1, b1] = prBox(x0, y0, x1, y1), W = a1 - a0 + 3, H = new Float32Array(W * (b1 - b0 + 3)), T = [R.d, R.m, R.l, R.h];
  for (const [bx, by, rx, ry, z, turn] of B) {
    const c = Math.cos((turn || 0) * D2R), S = Math.sin((turn || 0) * D2R), m = Math.max(rx, ry) + 1, [c0, d0, c1, d1] = prBox(bx - m, by - m, bx + m, by + m), zz = 0.45 * z, OX = PR.ox, OY = PR.oy;
    for (let y = d0; y <= d1; y++) { const Y = y + 0.5 + OY - by, Ys = Y * S, Yc = Y * c; let on = false; for (let x = c0, i = (y - b0 + 1) * W + c0 - a0 + 1; x <= c1; x++, i++) { const X = x + 0.5 + OX - bx, p = (X * c + Ys) / rx, q = (Yc - X * S) / ry, r = p * p + q * q; if (r < 1) { on = true; H[i] += Math.exp(zz * Math.sqrt(1 - r)); } else if (on) break; } }
  }
  for (let i = 0; i < H.length; i++) H[i] = H[i] ? Math.log(H[i]) / 0.45 + 0.01 : 0; prPart();
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) { const i = (y - b0 + 1) * W + x - a0 + 1; if (!H[i]) continue; const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + W] - H[i - W]) / 2, l = clamp((gx * 0.28 + gy * 0.78 + 0.5) / Math.sqrt(gx * gx + gy * gy + 1) * 0.82 + 0.06, 0, 1), o = y * PR.SW + x; PR.col[o] = T[clamp(Math.floor(l * 3.4), 0, 3)]; PR.id[o] = PR.cur; }
}
// locks of it: a top edge and a torn hem, burnt black toward the ends, a few still hot
function strdShag(T, H, R, at, s, o = {}) {
  if (H[0].x > H[H.length - 1].x) { H = H.slice().reverse(); T = T.slice().reverse(); } const L = H[H.length - 1].x - H[0].x, n = 13, B = [], ys = x => { for (let i = 0; i < H.length - 1; i++) if (x <= H[i + 1].x) return lerp(H[i].y, H[i + 1].y, clamp((x - H[i].x) / (H[i + 1].x - H[i].x || 1), 0, 1)); return H[H.length - 1].y; };
  for (let i = n * 2; i >= 0; i--) { const x = H[0].x + L * i / n / 2, k = hash2(i, s, 2), w = (o.wave || 0) * Math.sin((o.q || 0) * 9 - i * 0.8); B.push({ x: x + (i & 1 ? (o.flow || 0) + w : 0), y: ys(x) + (i & 1 ? 3 + k * 6 - Math.abs(o.flow || 0) * 0.25 : -5 - k * 5) }); }
  prPart(); prPoly([...T, ...B], R, 0.95); strdHair(R, at, (o.ang == null ? 90 : o.ang) * D2R, 17, s); const C = [R.d, R.m, R.l, R.h], X = hmlTile()[0];
  const [x0, y0, x1, y1] = prBox(Math.min(...B.map(q => q.x)), Math.min(...B.map(q => q.y)) - 14, Math.max(...B.map(q => q.x)), Math.max(...B.map(q => q.y)));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const X0 = x + PR.ox, d = ys(X0) - y - PR.oy, b = C.indexOf(PR.col[i]); if (b > 0 && d < 12 + X[((Math.round(y + PR.oy - at.y) + 960) % 96) * 96 + (Math.round(X0 - at.x) + 960) % 96] * 9) PR.col[i] = C[Math.max(0, b - (d < 6 ? 2 : 1))]; }
  for (let i = 0; i < B.length; i++) if (hash2(i, s, 8) > 0.74 && i % 2 === 1) { prDot(ntOff(B[i], 0, -2), STRD.R.hot.m); prDot(ntOff(B[i], 0, -1.2), STRD.R.hot.l); }
}
// the cloth. A, B: its two edges [x, top, bottom]; the weave's its own, so it goes where the cloth goes
function strdCloth(A, B, R, flow, q, wave) {
  if (A[0] > B[0]) [A, B] = [B, A]; const n = 4, X = hmlTile()[0], T = W => [W.d, W.m, W.l, W.h], w = B[0] - A[0]; if (w < 3) return; const bow = 4, [x0, y0, x1, y1] = prBox(A[0] - 1, Math.min(A[1], B[1]) - 5, B[0] + 1, Math.max(A[2], B[2]) + 5), Tr = T(R.red), Tc = T(R.cream), Tf = T(R.fur); prPart();
  for (let x = x0; x <= x1; x++) { const u = (x + 0.5 + PR.ox - A[0]) / w; if (u < 0 || u > 1) continue; const e = bow * 4 * u * (1 - u), t = lerp(A[1], B[1], u) - e, b = lerp(A[2], B[2], u) + e * 0.5 + wave * 1.4 * Math.sin(q * 9 + u * 7), h = b - t; if (h < 2) continue;
    for (let y = y0; y <= y1; y++) { const v = (y + 0.5 + PR.oy - t) / h; if (v < 0 || v > 1) continue; const N = X[(Math.floor(v * 24) % 96) * 96 + Math.floor(u * 30)], fold = Math.sin(u * 8 + 2) * 0.42 + (N - 0.5) * 0.6, lit = (v < 0.12 ? 1.1 : v < 0.2 ? 0.5 : 0) + fold - (v > 0.8 ? 0.4 : 0) - Math.abs(u - 0.45) * 0.9 - (Math.floor(v * 40) & 1 ? 0.12 : 0), K = (W, g) => W[clamp(Math.round(g + lit * 0.8), 0, 3)]; let c;
      if ((v > 0.28 && v < 0.315) || (v > 0.74 && v < 0.775)) c = K(Tc, 1.6); else if ((v > 0.2 && v < 0.235) || (v > 0.82 && v < 0.85)) c = K(Tf, 1); else if (v > 0.33 && v < 0.725) { const k = (u * n) % 1 - 0.5, d = Math.abs(k) * 2 + Math.abs((v - 0.5275) / 0.2); c = d < 0.3 ? K(Tr, 2) : d < 0.58 ? K(Tc, 1.5) : d < 0.8 ? K(Tf, 0.8) : K(Tr, 1.1); } else c = K(Tr, 1.45);
      const i = y * PR.SW + x; PR.col[i] = c; PR.id[i] = PR.cur; } }
  if (w > 10) for (let i = 0; i <= 9; i++) { const u = i / 9, Q = { x: lerp(A[0], B[0], u), y: lerp(A[2], B[2], u) - 1 + 8 * u * (1 - u) }; prPart(); prCap(Q, ntOff(Q, flow * 0.5 + wave * Math.sin(q * 11 + i), 5 + (i % 2)), 1.1, 0.7, i % 3 ? R.red : R.cream); }
}
// a thin leg, knobbed at its joints, with a split hoof
function strdLeg(L, R, far) {
  const [h, k, a, f] = L.P, W = far ? R.legF : R.leg; prPart(); prCap(h, ntMix(h, k, 0.72), L.back ? 10 : 8.5, 4.4, far ? R.furF : R.fur); prPart(); prCap(ntMix(h, k, 0.5), k, 4, 2.8, W); prCap(k, a, 2.5, 1.8, W); prEll(k, 3.1, 3.7, W); prDot(ntOff(k, 1, -2), W.h); prDot(ntOff(k, 2, -1), W.h); prPart(); prCap(a, ntMix(a, f, 0.75), 2.4, 2, W); prPart(); prEll(a, 3, 2.8, W);
  // its hoof: square to the bone above it, and to the ground when it's on it (seen from in front it's two round toes)
  const t = L.toe, ux = (t.x - f.x) / 6, uy = (t.y - f.y) / 6, rr = L.r * D2R, vx = -Math.sin(rr) * Math.sign(ux || 1) * Math.min(1, Math.abs(ux) + 0.2), vy = Math.cos(rr), u = (x, y) => ({ x: f.x + ux * x + vx * y, y: f.y + uy * x + vy * y }), e = Math.hypot(ux, uy) < 0.45;
  for (const j of [-2.6, 2.2]) { const z = e ? j : 0, g = (x, y) => ntOff(u(e ? 0 : x + j, y), e ? z + x * 0.7 : 0, 0); prPart(); prPoly([g(-1, -8), g(3, -8), g(5.6, 0), g(-1.6, 0)], R.hoof, 0.8); prLine(g(0.4, -6.5), g(0.4, -1.5), R.hoof.h, true); }
  prPart(); prNoRim(); for (let i = -3; i <= 3; i++) prLine(ntOff(a, i, -1), ntMix(ntOff(a, i * 1.5, 4 + (i & 1) * 2), ntOff(f, i * 1.3, -5), 0.4), W.d, false);
}
// the head: any angle, any way it faces, and narrower as it turns
function strdStamp(rows, ch, J, ang, hw) {
  let R = rows, px = 10, py = 11; const w = R[0].length, h = R.length; if (Math.abs(ang) > 90) { R = R.map(r => r.split('').reverse().join('')).reverse(); px = w - 1 - px; py = h - 1 - py; ang -= 180 * Math.sign(ang); }
  const a = ang * D2R, t = -Math.tan(a / 2), s = Math.sin(a), m = new Map(); prPart();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = ch[R[j][i]]; if (c === undefined) continue; const dx = i - px, dy = j - py, x1 = dx + Math.round(t * dy), y1 = dy + Math.round(s * x1), x2 = x1 + Math.round(t * y1); m.set(x2 * 1000 + y1, c); }
  // (stamped turned, then narrowed and flipped)
  const X0 = Math.round(J.x) - PR.ox, Y0 = Math.round(J.y) - PR.oy, k = Math.abs(hw), d = hw < 0 ? -1 : 1, n = Math.ceil(24 * k); for (let y = -24; y <= 24; y++) for (let x = -n; x <= n; x++) { const c = m.get(Math.round(x / k) * 1000 + y); if (c === undefined) continue; const X = X0 + x * d, Y = Y0 + y; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) continue; const i = Y * PR.SW + X; PR.col[i] = c; PR.id[i] = PR.cur; }
}
const strdSpan = (H, x, y, ang, k, s) => { const a = ang * D2R; return H(x + Math.cos(a) * k - Math.sin(a) * s, y + Math.sin(a) * k + Math.cos(a) * s); };
function strdHorn(H, x, y, ang, R, far, t, blow, part) {
  const u = (k, s = 0) => strdSpan(H, x, y, ang, k, s), rib = () => { const d = H(-1, 0).x < H(0, 0).x ? -1 : 1; prPart(); prChain(ntCurve(u(6, -2), d < 0 ? 150 + 30 * blow : 30 - 30 * blow, 6, 4, 1 - 0.9 * blow, 0.35 * (1 + blow), t * (2 + 9 * blow)), [1.3, 1.5, 1.4, 1.2, 1, 0.5], R.red); }; if (part === 1) { rib(); return; } prPart(); prChain([u(0), u(6, -0.6), u(11.5, -2.6)], [2.9, 2.5, 2], far ? R.rope : R.horn); const C = far ? R.redF : R.red; for (const k of [3, 5.4, 7.8]) { prLine(u(k, -3.2), u(k + 1, 3), C.l, true); prLine(u(k + 1, -3.2), u(k + 2, 3), C.m, true); }
  if (!far && part !== 2) rib();
}
function strdEar(H, x, y, ang, R, far) { const u = (k, s = 0) => strdSpan(H, x, y, ang, k, s), W = far ? R.furF : R.fur; prPart(); prPoly([u(0, -1.8), u(5, -3.4), u(11, -1.6), u(14, 0.6), u(10, 2.6), u(4, 3), u(0, 1.8)], W, 0.9); if (!far) prLine(u(3, 0.4), u(10, 0.6), R.leg.h, true); }
function strdBell(p, ang, R) { const u = castAt(p, ang); prPart(); prPoly([u(0, -2.2), u(0, 2.2), u(5, 4), u(10, 5), u(11.5, 6.4), u(11.5, -6.4), u(10, -5), u(5, -4)], R.iron, 1); prLine(u(2, 2.4), u(9.5, 4), R.iron.h, true); prLine(u(10.6, -5.6), u(10.6, 5.6), R.iron.h, true); prLine(u(8, -4.6), u(8, 4.6), R.iron.d, true); prPart(); prEll(u(13), 1.9, 1.9, R.iron); }

// ---------------------------------------------------------------- poses
const STRD_BASE = { adv: 0, fl: 1, cf: 0, bx: 0, by: 0, bp: 0, ph: 0, th: 0, hd: 0, pa: 22, nb: 3, nl: 48, hr: -24, ea: 0, wi: 0, sh: 0, Ax: -32, Ay: 0, Ar: 0, Bx: 15, By: 0, Br: 0, Cx: -19, Cy: 0, Cr: 0, Dx: 25, Dy: 0, Dr: 0, wk: 0, tr: 0, gl: 0, ta: 0, be: 0, hz: 0, wx: 0, rib: 0 };
const strdO = (o, from = STRD_BASE) => Object.assign({}, from, o);
const STRD_POSES = (function () {
  const P = { idle: strdO({}) }; P.home = P.idle;
  // ---- Long Kick. A look at them, up to them, round it goes, a look back, and both hooves
  P.lkLook = strdO({ pa: 10, hr: -2, ea: 0.6, by: 1, bx: -2 });
  P.lkWalk = strdO({ adv: 1, wk: 1, pa: 34, hr: -34 });
  P.lkStop = strdO({ adv: 1, pa: 12, hr: -4, by: -3, bx: -3, bp: -2, ea: 0.7 });
  P.lkTurn = strdO({ adv: 1, th: 180, pa: -20, nb: -3, hr: 14, ea: 1, Ax: -30, Cx: -21, Bx: 17, Dx: 27 });
  P.lkCoil = strdO({ by: -10, bp: -5, bx: 5, pa: -8, hr: 4, Ax: -22, Cx: -13 }, P.lkTurn);
  P.lkHit = strdO({ by: 2, bp: 20, bx: 8, pa: 14, nb: -2, hr: -24, Ax: -90, Ay: 32, Cx: -62, Cy: 20, Bx: 12, Dx: 23, cf: 6, ta: 1 }, P.lkTurn);
  P.lkHitF = strdO({ Ax: -86, Ay: 34, bp: 18 }, P.lkHit);
  P.lkTuck = strdO({ by: -2, bp: 12, bx: 8, pa: 0, Ax: -44, Ay: 20, Cx: -36, Cy: 18, cf: -2 }, P.lkHit);
  P.lkCoil2 = strdO({ by: -14, bp: -4, bx: 6, pa: -14, Ax: -24, Ay: 4, Cx: -15, Cy: 4, cf: -4 }, P.lkCoil);
  P.lkHit2 = strdO({ by: 8, bp: 27, bx: 12, pa: 26, hr: -32, Ax: -92, Ay: 44, Cx: -90, Cy: 33, Bx: 10, Dx: 21, cf: 11, ta: 1 }, P.lkHit);
  P.lkHit2F = strdO({ Ax: -88, Ay: 47, Cx: -87, Cy: 37, bp: 25, cf: 14 }, P.lkHit2);
  P.lkDown = strdO({ by: -8, bp: 0, bx: 2, pa: 8, hr: -10, hd: 0 }, P.lkTurn);
  P.lkGo = strdO({ adv: 1, th: 180, hd: 180, pa: 26, hr: -26, ea: 0.3 });
  P.lkHome = strdO({ adv: 0, tr: 1 }, P.lkGo);
  // ---- Neck. Feet apart, and round it goes
  P.nkWalk = strdO({ adv: 1, wk: 1, pa: 40, hr: -36 });
  P.nkSet = strdO({ adv: 1, Ax: -37, Cx: -25, Bx: 20, Dx: 35, by: -7, pa: 56, nb: 4, hr: -30, ea: 0.6 });
  P.nkLow = strdO({ by: -9, bp: 7, pa: 128, nb: 7, nl: 45, hr: -22, bx: -5 }, P.nkSet);
  P.nkUnder = strdO({ by: -3, bp: 2, pa: 208, nb: -9, nl: 47, hr: -6, bx: -2, be: 30 }, P.nkSet);
  P.nkBack = strdO({ by: 1, bp: -6, pa: 292, nb: -11, nl: 50, hr: 0, bx: -5 }, P.nkSet);
  P.nkTop = strdO({ by: 3, bp: -13, pa: 367, nb: -9, nl: 56, hr: -4, bx: -10, Dx: 33, ea: 1 }, P.nkSet);
  P.nkHit = strdO({ by: -15, bp: 14, pa: 474, nb: 5, nl: 60, hr: -12, bx: 19, cf: 9, ea: 1 }, P.nkSet);
  P.nkHitF = strdO({ by: -17, bp: 15, pa: 484, nb: 8, hr: -20, cf: 12 }, P.nkHit);
  P.nkUp = strdO({ adv: 1, pa: 386, hr: -26, by: -2, ea: 0.2, Ax: -35, Cx: -22, Bx: 18, Dx: 31 });
  P.nkHome = strdO({ adv: 0, wk: 1, pa: 24, hr: -20 });
  // ---- Ash Roll. Front knees, back knees, over, and over
  P.arKnees = strdO({ by: -31, bp: 24, bx: 3, pa: 16, hr: -20, Bx: 10, By: 2, Dx: 20, Dy: 2, Ax: -32, Cx: -20 });
  P.arDown = strdO({ by: -61, bp: 0, pa: 30, hr: -26, Ax: -4, Ay: 1, Cx: 4, Cy: 1, Bx: 14, By: 1, Dx: 22, Dy: 1 });
  P.arLay = strdO({ by: -62, ph: 40, pa: 78, nb: 5, hr: -10, nl: 46, Ax: 0, Ay: 4, Cx: 8, Cy: 8, Bx: 26, By: 6, Dx: 34, Dy: 10 }, P.arDown);
  P.arSide = strdO({ by: -61, ph: 98, pa: 92, nb: 2, hr: 2, ea: 0.8, Ax: -8, Ay: 46, Cx: 2, Cy: 52, Bx: 34, By: 44, Dx: 42, Dy: 52, be: 40, cf: 3 }, P.arLay);
  P.arBack = strdO({ ph: 126, bx: 3, Ax: -22, Ay: 62, Cx: -4, Cy: 72, Bx: 22, By: 60, Dx: 42, Dy: 70, pa: 94, bp: 3, cf: 0 }, P.arSide);
  P.arOver = strdO({ ph: 178, bx: -5, by: -63, Ax: -40, Ay: 82, Cx: -18, Cy: 66, Bx: 10, By: 84, Dx: 30, Dy: 64, pa: 88, hr: -8, bp: -4, cf: -6 }, P.arBack);
  P.arOverB = strdO({ Ax: -26, Ay: 64, Cx: -34, Cy: 84, Bx: 24, By: 66, Dx: 14, Dy: 86 }, P.arOver);
  P.arRump = strdO({ by: -33, bp: 25, bx: -2, pa: 34, hr: -44, Bx: 12, By: 1, Dx: 22, Dy: 1, Ax: -34, Ay: 0, Cx: -22, Cy: 0 }, P.arDown);
  P.arUp = strdO({ by: -2, bp: -3, pa: 6, hr: -10, sh: 1, ea: -0.4 });
  // ---- Bolt
  P.boStare = strdO({ wi: 1, pa: -4, nb: 0, hr: 4, ea: 1, by: 2, bx: -5, bp: -3, sh: 0.6, nl: 50 });
  P.boRear = strdO({ wi: 1, bp: -46, by: 10, bx: -4, pa: 2, hr: -6, nl: 50, ea: 1, Ax: -34, Cx: -22, Bx: 34, By: 70, Dx: 52, Dy: 88, ta: 1, cf: -3 });
  P.boPaw = strdO({ Bx: 46, By: 86, Dx: 40, Dy: 70, bp: -42, pa: 10 }, P.boRear);
  P.boGather = strdO({ wi: 1, bp: 8, by: -14, bx: 2, pa: 48, hr: -38, ea: 1, Ax: -14, Cx: -6, Bx: 8, Dx: 20, ta: 0.5 });
  P.boGal = strdO({ wi: 1, gl: 1, pa: 60, nb: -2, hr: -52, ea: 1, cf: -13, ta: 1, by: -2, rib: 1, nl: 50 });
  P.boUp = strdO({ wi: 1, bp: -15, by: 2, pa: 34, hr: -26, ea: 1, Ax: -50, Ay: 6, Ar: -20, Cx: -38, Cy: 9, Cr: -20, Bx: 26, By: 22, Dx: 40, Dy: 30, cf: -10, ta: 1, rib: 1, nl: 50 });
  P.boLand = strdO({ wi: 1, bp: 19, by: -13, bx: 2, pa: 62, hr: -30, ea: 1, Ax: -42, Ay: 22, Cx: -32, Cy: 26, Bx: 28, By: 0, Dx: 38, Dy: 0, cf: 9, ta: 1, rib: 0.6, nl: 50 });
  P.boPush = strdO({ bp: 4, by: -12, pa: 44, Ax: -8, Ay: 0, Cx: 2, Cy: 2, Bx: 6, By: 8, Dx: 18, Dy: 14, cf: 0 }, P.boLand);
  P.boTurn = strdO({ th: 180, hd: 180, gl: 0, tr: 1, wi: 0.6, pa: 30, hr: -26, ea: 0.8, cf: -4, ta: 0.4, rib: 0.3 });
  P.boTrot = strdO({ th: 180, hd: 180, tr: 1, pa: 30, hr: -24, ea: 0.3, wi: 0 });
  // ---- blown
  P.blown = strdO({ by: -6, bp: 5, pa: 98, nb: 11, nl: 48, hr: -42, ea: 0.5, Ax: -35, Cx: -22, Bx: 20, Dx: 34 });
  P.blUp = strdO({ pa: 6, hr: -2, ea: -0.5, sh: 0.5 });
  // ---- grazing
  P.grDown = strdO({ by: -20, bp: 15, bx: 2, pa: 148, nb: 6, nl: 52, hr: -84, Bx: 27, Dx: 42, Ax: -30, Cx: -18 });
  P.grPull = strdO({ pa: 138, hr: -62, by: -18 }, P.grDown);
  P.grChew = strdO({ pa: 30, hr: -30, ea: -0.4 });
  // ---- out of it: down on its knees, the head hanging
  P.daze = strdO({ by: -32, bp: 22, bx: 2, pa: 92, nb: 12, hr: -40, ea: 0.8, Bx: 10, By: 2, Dx: 20, Dy: 2 });
  // ---- coming in, going down, going away
  P.enFar = strdO({ wx: -128, hz: 1, wk: 1, pa: 24 });
  P.enNear = strdO({ wx: 0, hz: 0.24, wk: 1, pa: 30, hr: -28 });
  P.enStop = strdO({ hz: 0, pa: 4, hr: 8, by: 1, bx: -2, ea: -0.5 });
  P.flHit = strdO({ bp: -8, by: 2, bx: -5, pa: -16, hr: 12, ea: 1, wi: 1 });
  P.flLook = strdO({ pa: -4, hr: 2, hd: 180, ea: -0.5 });
  P.flKnees = strdO({ by: -31, bp: 24, bx: 3, pa: 24, hr: -24, Bx: 10, By: 2, Dx: 20, Dy: 2, ea: 0.4 });
  P.flDown = strdO({ by: -61, pa: 34, hr: -28, Ax: -4, Ay: 1, Cx: 4, Cy: 1, Bx: 14, By: 1, Dx: 22, Dy: 1, ea: 0.3 });
  P.flRest = strdO({ pa: 103, nb: 9, nl: 48, hr: -100, ea: 0.6, sh: -1 }, P.flDown);
  P.down = P.flRest;
  P.gwTurn = strdO({ th: 180, hd: 180, pa: 18, hr: -18 });
  P.gwBack = strdO({ th: 180, hd: 0, pa: -14, nb: -3, hr: 6, ea: -0.5 });
  P.gwGo = strdO({ th: 180, hd: 180, wk: 1, wx: -150, hz: 1, pa: 26 });
  return P;
})();

// ---------------------------------------------------------------- how its hooves go
// Each gait: which hoof when, how far it reaches, how long it's down, how high it comes up. The hooves on the ground stay where they are.
const STRD_GAIT = {
  wk: { S: 42, d: 0.62, h: 10, o: { A: 0, B: 0.14, C: 0.5, D: 0.64 } }, tr: { S: 44, d: 0.5, h: 17, o: { A: 0, D: 0.04, C: 0.5, B: 0.54 } }, gl: { S: 84, d: 0.34, h: 26, o: { A: 0, C: 0.1, B: 0.5, D: 0.62 } },
};
function strdHoof(G, f, k) { const z = (((f + G.o[k]) % 1) + 1) % 1; if (z < G.d) return { a: G.S * (0.5 - z / G.d), y: 0, down: true }; const u = (z - G.d) / (1 - G.d); return { a: G.S * (smooth(u) - 0.5), y: G.h * Math.sin(Math.PI * Math.pow(u, 0.8)), down: false }; }

ART.strider = {
  rest: 'idle', mirror: true, poses: STRD_POSES, mass: 1.5, noSwing: true, hz: 60, stride: 0, wide: 54, hitX: 16, hitY: 60, front: 36, tall: 150, face: { x: 54, y: -134 }, shoulder: p => ({ x: 20, y: -90 - p.by }),
  hurt: (h, p) => ({ pa: p.pa - (h.down ? 6 : 24), nb: p.nb - 3, hr: p.hr + 14, bp: p.bp - 5, bx: p.bx - 5, by: p.by - 1, ea: 1, wi: 1 }),
  // It pulls at the dead grass, stops, and listens. Aimed at: one ear goes round
  idle(p, t, id, c) {
    const v = c && c.strdV, u = v && v.u, q = t + id * 1.7, fr = u ? strdFr(u) : 0, bl = u && u.skBlown ? 1 : 0, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.45) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.45) : 0;
    if (v) { const A = v.skA || (v.skA = { t, aim: 0, fr: 0, bl: 0 }), d = clamp(t - A.t, 0, 0.1), go = (k, to, T) => (A[k] = to > A[k] ? Math.min(to, A[k] + d / T) : Math.max(to, A[k] - d / T)); A.t = t; go('aim', c.aimed ? 1 : 0, 0.22); go('fr', fr, 0.3); go('bl', bl, 0.4); }
    const A = v ? v.skA : { aim: 0, fr: 0, bl: 0 }, f1 = smooth(clamp(A.fr, 0, 1)), f2 = smooth(clamp(A.fr - 1, 0, 1)), calm = (1 - dz) * (1 - f1) * (1 - A.bl) * (1 - smooth(A.aim)), C = q % 11, br = Math.sin(q * 1.5);
    const blend = (E, k) => { if (k > 0) for (const n in E) if (n !== 'adv' && n !== 'wx') p[n] = lerp(p[n], E[n], k); };
    p.by += 1 * br; p.nb += 0.5 * Math.sin(q * 1.5 - 0.7); p.pa += 1.6 * Math.sin(q * 0.9); p.hr -= 1.4 * Math.sin(q * 0.9 - 0.5); p.ta += 0.25 * Math.max(0, Math.sin(q * 2.1)) * Math.max(0, Math.sin(q * 0.37));
    const g = castBump(C, 3.0, 6.4, 0.7, 0.6) * calm; if (g > 0) { blend(STRD_POSES.grDown, g); const z = castBump(C, 4.0, 4.5, 0.12, 0.28) + castBump(C, 5.0, 5.5, 0.12, 0.28); p.pa -= 11 * z * g; p.hr += 16 * z * g; }
    const l = castBump(C, 7.2, 9.4, 0.22, 0.5) * calm; p.pa -= 12 * l; p.hr += 8 * l; p.ea -= 0.6 * l; p.nl += 3 * l;
    if (f1 > 0 && !bl) {          // frightened: higher, stiffer, and it can't keep its feet still
      const s = Math.sin(q * 17), w = q * (3.1 + 1.6 * f2), st = k => Math.max(0, Math.sin(w + k)) ** 2; p.pa -= (10 + 8 * f2) * f1; p.nl += 3 * f1; p.hr += (8 + 5 * f2) * f1; p.ea += (0.5 * f1 + 0.5 * f2) + 0.4 * Math.max(0, Math.sin(q * 5)) * f1; p.wi = Math.max(p.wi, f2); p.by += (1 + 1.5 * f2) * f1; p.pa += (0.5 * f1 + 1.1 * f2) * s; p.sh = Math.max(p.sh, 0.3 * f1 * Math.max(0, Math.sin(q * 2.3)) + 0.5 * f2);
      p.Ay += (3 * f1 + 4 * f2) * st(0); p.Dy += (3 * f1 + 4 * f2) * st(0.5); p.Cy += (2 * f1 + 4 * f2) * st(3.1); p.By += (2 * f1 + 4 * f2) * st(3.6); p.bx += 1.6 * f2 * Math.sin(w);
    }
    if (A.bl > 0) { blend(STRD_POSES.blown, smooth(A.bl)); const z = Math.sin(q * 7) * smooth(A.bl); p.by += 2.2 * z; p.bp += 1.1 * z; p.pa -= 3 * z; p.hr += 2 * z; }
    if (A.aim > 0) { const k = smooth(A.aim) * (1 - dz); p.pa -= 5 * k; p.ea += 0.35 * k; p.et = k; }
    if (dz > 0) { blend(STRD_POSES.daze, dz); p.pa += 5 * Math.sin(t * 1.7) * dz; p.hr += 4 * Math.sin(t * 1.7 - 0.6) * dz; }
  },
  state(v, p, t, a) {
    a = a || (View.F && View.F.act) || null; const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u), dt = clamp(t - (v.skT == null ? t : v.skT), 0, 0.1); v.skT = t; p.et = p.et || 0;
    v.x += p.wx * dir; if (v.fallT !== null && p.th > 90) v.alpha = Math.max(v.alpha, 0);
    if (mine && a.move.bolt && a.blows.length) { const R = strdRoad(v, a); if (t > R.t0) { const c = strdRoadAt(R, holdClock(a, t)); v.ord = { t, y: R.hi - 4 }; v.x = c.x; v.y = c.y; v.lift = (v.lift || 0) - c.up; p.bp += clamp(-c.vu * 0.05, -9, 9); } }
    if (!mine && a && a.skHorse === u && a.blows.length && !u.down) strdRideState(v, p, t, a);
    // the ground it has covered, its own way round: what its hooves keep to
    const X = v.x, fw = Math.cos(p.th * D2R) >= 0 ? dir : -dir; if (v.skX == null || Math.abs(X - v.skX) > 80) v.skX = X; v.skD = (v.skD || 0) + (X - v.skX) * fw; v.skX = X; v.skV = dt > 0 ? lerp(v.skV || 0, v.skD - (v.skD0 || 0), 1) / Math.max(dt, 1 / 120) : v.skV || 0; v.skD0 = v.skD;
    for (const g of ['wk', 'tr', 'gl']) {
      const k = clamp(p[g], 0, 1); if (k < 0.02) continue; const Q = STRD_GAIT[g], f = v.skD / (Q.S / Q.d), N = { A: -26, B: 18, C: -18, D: 26 }, J = v.skH || (v.skH = {});
      for (const n of ['A', 'B', 'C', 'D']) { const h = strdHoof(Q, f, n); p[n + 'x'] = lerp(p[n + 'x'], N[n] + h.a, k); p[n + 'y'] = lerp(p[n + 'y'], h.y, k); if (k > 0.5) { if (h.down && J[n] === false) strdStep(this, v, p, n, g, t); J[n] = h.down; } }
      const z = 2 * Math.PI * f; if (g === 'wk') { p.by += k * (1.6 * Math.cos(2 * z + 0.6) - 1.5); p.pa += 4 * k * Math.sin(2 * z - 0.4); p.hr -= 3.4 * k * Math.sin(2 * z - 0.6); p.bp += 1 * k * Math.sin(z); } else if (g === 'tr') { p.by += k * (4 * Math.abs(Math.sin(z)) - 3); p.pa += 3 * k * Math.sin(2 * z); p.cf -= 3 * k; } else { p.bp += 9 * k * Math.sin(z + 2.2); p.by += k * (5 * Math.sin(z + 0.6)); p.pa += 8 * k * Math.sin(z + 0.4); p.hr -= 5 * k * Math.sin(z + 0.2); }
    }
    if (p.wk < 0.5 && p.tr < 0.5 && p.gl < 0.5) v.skH = null;
    // hurt, it cries out and looks round for somebody who isn't there
    { const K = v.skCry, n = t - K, w = K != null && !mine && !(a && a.skHorse === u) && !u.broken && !u.down && n < 1.5 ? smooth(clamp((n - 0.3) / 0.24, 0, 1)) * (1 - smooth(clamp((n - 1.1) / 0.36, 0, 1))) : 0, k0 = v.skLook || 0, k = v.skLook = clamp(w, k0 - dt / 0.16, k0 + dt / 0.16); if (k > 0 && !u.down) { p.hd = lerp(p.hd, 180, k); p.pa = lerp(p.pa, 2, k * 0.8); p.hr = lerp(p.hr, 2, k * 0.8); p.ea = lerp(p.ea, -0.5, k); } }
    if (mine && v.skA && t - a.t0 > 0.4) { v.skA.fr = 0; v.skA.aim = 0; v.skA.bl = a.move.bolt ? 1 : 0; }          // (what the idle starts from again when the move is done)
    // trampled things shake it, and the bell hangs: it swings because the neck moved
    const G0 = strdRig(p), B = v.skB || (v.skB = { a: 0, w: 0, x: G0.bell.x * dir + v.x, y: G0.bell.y, vx: 0 }), bx = G0.bell.x * dir + v.x; if (dt > 0) { const vx = clamp((bx - B.x) / dt, -700, 700), ac = clamp((vx - B.vx) / dt, -9000, 9000); B.vx = vx; B.x = bx; for (let i = 0; i < 4; i++) { const h = dt / 4; B.w += (-B.a * 170 - B.w * 3.4 - ac * dir * 0.11) * h; B.a = clamp(B.a + B.w * h, -70, 70); } } p.be += B.a + (p.wi > 0.5 ? 24 * Math.sin(t * 31) : 0);
    if (Math.abs(p.be) > 17 && Math.sign(p.be) !== v.skRg && t - (v.skRt || -9) > 0.13) { v.skRg = Math.sign(p.be); v.skRt = t; if (v.alpha > 0.3) Sfx.play('strBell', 0, { g: clamp(Math.abs(p.be) / 60, 0.2, 0.7) }); }
    if (p.sh > 0.02) { p.bx += 1.5 * p.sh * Math.sin(t * 46); p.pa += 7 * p.sh * Math.sin(t * 38); p.cf += 4 * p.sh * Math.sin(t * 46 - 1); }
    p.q = Math.floor(t * 30) / 30; v.skP = p; v.skG = strdRig(p); if (v.fallT !== null || u.down) v.skLow = 1; v.rdT = t; strdRider(View, t);
  },
  draw(p, st, o = {}) {
    castRamps(STRD); st.shFlip = true; const R = STRD.R, ch = STRD.ch, G = strdRig(p), q = p.q || 0, { f, C, S } = G, side = Math.abs(C), N = G.N, off = ntOff, rl = clamp(p.ph / 70, 0, 1), wave = clamp(Math.abs(p.cf) / 8, 0, 1.4), fl = p.cf * (C < 0 ? -1 : 1) * Math.max(0.25, side);
    const pts = [...N, G.nose, G.H(-10, -18), G.rump, f(-44, -20), f(40, -20), G.bell, ...G.legs.flatMap(L => L.P)], fy = Math.max(9, ...G.legs.map(L => L.P[3].y + 7)); prBegin(Math.min(...pts.map(e => e.x)) - 40, Math.min(...pts.map(e => e.y)) - 34, Math.max(...pts.map(e => e.x)) + 40, fy + 4);
    const ry = (rx, w) => Math.sqrt((rx * C) ** 2 + (w * S) ** 2), floor = y => Math.min(y, -1), lay = L => L.map(([a, y, b]) => { const e = f(a, y, b || 0); return { x: e.x, y: floor(e.y) }; });
    const L = G.legs.slice().sort((x, y) => x.z - y.z), far = e => e.z < -2 || (p.ph > 60 && (e.k === 'C' || e.k === 'D'));
    const tail = () => { const a = f(-40, -5), d = C * (p.bx || 1) >= 0 || C > 0 ? 1 : -1, dr = lerp(105, 195, clamp(p.ta, 0, 1)), T = ntCurve(a, d > 0 ? dr : 180 - dr, 7, 6.6, 0.75 - 0.75 * clamp(p.ta, 0, 1), 0.2, q * (2 + 8 * clamp(p.ta, 0, 1))); for (const e of T) e.y = floor(e.y); prPart(); prChain(T, [2.6, 2.1, 1.8, 2.4, 3.2, 2.8, 0.8], R.fur); };
    const neckTop = () => {
      // the bell on its rope, the head, its horns and its ears
      const c = G.col, w = 8.5, a0 = { x: c.q.x - c.n.x * w, y: c.q.y - c.n.y * w }, a2 = { x: c.q.x + c.n.x * w, y: c.q.y + c.n.y * w }, a1 = { x: G.bell.x, y: G.bell.y - 1 }; prPart(); prChain([a0, ntMix(ntMix(a0, a2, 0.5), a1, 0.8), a2], [1.7, 2, 1.7], R.rope); prPart(); prChain([ntMix(a0, a2, 0.7), a1], [1.5, 1.6], R.rope); for (let i = 0; i < 4; i++) { const e = ntMix(ntMix(a0, a2, 0.7), a1, i / 4); prLine(off(e, -1.6, -1), off(e, 1.6, 1), R.rope.d, true); }
      const B = off(G.bell, 0, 0); if (B.y > -15) B.y = -15; strdBell(B, 90 + p.be, R);
      const H = G.H, e = clamp(p.ea, -1, 1.2), ek = p.et || 0; strdEar(H, -2, -5, 205 - 30 * e + 40 * ek, R, true); strdHorn(H, 4, -9, -82, R, true, q, 0); const hang = Math.abs(G.ha) > 32; if (hang) strdHorn(H, -2, -9, -104, R, false, q, clamp(p.rib, 0, 1), 1); strdStamp(p.sh < -0.5 ? STRD_SHUT : p.wi > 0.5 ? STRD_WILD : STRD_HEAD, ch, G.J, Math.round(G.ha / 3) * 3, G.hw); strdHorn(H, -2, -9, -104, R, false, q, clamp(p.rib, 0, 1), hang ? 2 : 0); strdEar(H, -7, -5, 196 - 34 * e, R, false);
      prPart(); prChain([H(-10, -10), H(-6, -15), H(0, -14), H(5, -10)], [2.4, 2.8, 2.4, 1], R.fur); strdHair(R.fur, G.J, (34 + G.ha) * D2R, 6, 2);
    };
    const mane = () => { if (side < 0.2 || p.ph > 20) return; const sgn = (i, k) => { const a = N[i], b = N[Math.min(5, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = { x: -(b.y - a.y) / l, y: (b.x - a.x) / l }, s = C < 0 ? -1 : 1; return { x: a.x + n.x * k * s, y: a.y + n.y * k * s }; }, dn = clamp(1 - Math.abs((((p.pa % 360) + 540) % 360 - 180) - 22) / 60, 0, 1); if (dn < 0.05) return; strdShag([sgn(4, 0), sgn(4, 6), sgn(3, 8), sgn(2, 9), sgn(1, 10)], [off(f(18, 4), 0, 0), off(f(28, 12), 0, 0), off(sgn(1, 12), 0, lerp(0, 12, dn))], R.fur, f(26, -20), 23, { flow: fl * 0.7, wave, q, ang: 90 + fl * 4 }); };
    const back = () => {
      tail(); for (const e of L) if (far(e)) strdLeg(e, R, true);
      if (p.ph < 60) { const h = lerp(34, 10, rl); strdShag(lay([[-34, 0], [0, -6], [30, -2]]), lay([[-32, h], [0, h + 2], [32, h - 4]]), R.furF, G.mid, 17, { flow: fl, wave, q, ang: 90 + fl * 4 }); }
      for (const e of L) if (!far(e)) strdLeg(e, R, false);
    };
    const body = () => {
      const E = []; for (const [a, y, rx, r, z] of [[-26, 0, 21, 18.5, 15], [-5, -1, 25, 18, 15], [16, 0, 20, 19.5, 14]]) { const c = f(a, y); E.push([c.x, Math.min(c.y, -r * 0.85), ry(rx, 16), r, z, (C < 0 ? -1 : 1) * p.bp * side]); }
      for (let i = 0; i < 5; i++) { const a = N[i], b = N[i + 1], m = ntMix(a, b, 0.5), k = i / 4, w = lerp(11.5, 7.2, Math.sqrt(k)), an = Math.atan2(b.y - a.y, b.x - a.x) / D2R + 90; E.push([m.x, Math.min(m.y, -w * 0.8), w, 12.5 - k, w * 0.95, an]); }
      strdMass(E, R.fur); const nv = Math.atan2(N[0].y - N[4].y, N[0].x - N[4].x); strdHair(R.fur, G.mid, lerp(1.75, nv, 0.35), 14, 5);
    };
    const coat = () => {
      const h = lerp(36, 12, rl), t = lerp(0, 9, rl); if (p.ph > 130) return; strdShag(lay([[-42, -2 + t], [-36, -10 + t], [-14, -8 + t], [10, -10 + t], [26, -5 + t], [30, 5 + t]]), lay([[-44, h - 6], [-24, h + 2], [0, h + 1], [18, h - 4], [29, h - 13]]), R.fur, G.mid, 11, { flow: fl, wave, q, ang: 90 + fl * 4 });
    };
    const cloth = () => { const k = clamp(p.ph / 180, 0, 1), top = lerp(-17, 2, smooth(k)), bot = lerp(23, 16, clamp(k * 2, 0, 1)), A0 = f(-29, top), A1 = f(-29, bot), B0 = f(7, top), B1 = f(7, bot); strdCloth([A0.x, floor(A0.y), floor(A1.y - 0.3 * Math.abs(fl)) + 0], [B0.x, floor(B0.y), floor(B1.y - 0.3 * Math.abs(fl))], R, fl, q, wave); };
    back(); body(); mane(); coat(); cloth();
    // the neck swung round this side of it (Neck): drawn again over the coat
    const an = ((p.pa % 360) + 360) % 360; if (an > 128 && an < 335 && p.nl > 10) { const E = []; for (let i = 0; i < 5; i++) { const a = N[i], b = N[i + 1], m = ntMix(a, b, 0.5), k = i / 4, w = lerp(11.5, 7.2, Math.sqrt(k)); E.push([m.x, m.y, w, 12.5 - k, w * 0.95, Math.atan2(b.y - a.y, b.x - a.x) / D2R + 90]); } strdMass(E, R.fur); strdHair(R.fur, N[0], Math.atan2(N[4].y - N[0].y, N[4].x - N[0].x), 12, 5); }
    neckTop();
    if (p.hz > 0.01) {          // the haze: it takes the top of it first, so the legs are what you see
      const X = hmlTile()[0], z = Math.floor(q * 9), top = -165, cut = lerp(top - 30, 26, clamp(p.hz, 0, 1)); for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x, c = PR.col[i]; if (!c) continue; const Y = y + PR.oy, d = Y - cut + (X[((y + PR.oy + 960) % 96) * 96 + (x + PR.ox + 960 + z) % 96] - 0.5) * 34; if (d < 0) { PR.col[i] = 0; PR.id[i] = 0; } else if (d < 26) { const k = (d < 8 ? 0.72 : d < 17 ? 0.46 : 0.22); PR.col[i] = packRGB((c & 255) * (1 - k) + 150 * k, ((c >> 8) & 255) * (1 - k) + 62 * k, ((c >> 16) & 255) * (1 - k) + 48 * k); } }
    }
    sprKeep(st, true, o.tint, '#ffcca8');
  },
};
// what hangs off it comes after it
smoothArt(ART.strider, { lag: { cf: 0.11, ta: 0.14, nb: 0.07, ea: 0.06, hr: 0.04 }, hold: { by: -0.8, pa: 2, bp: 0.6 } });
MOVES.strdNeck.lagOff = ['hr']; MOVES.strdKick.lagOff = ['hr'];
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.strider = { slant: 0, line: '#0c0808', drop: '#2a1210', fill: ['#f4e0bc', '#dc8c70', '#ae463a', '#74261f', '#34100f'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'strider') c.strdV = v; return c; };
}

// A move that drives its own body (m.holdPc) stands still while the party counters it, as every other foe does, and then picks up where
// it was (js/view.js partyCounter strikes where it's drawn). a.pcT: when the counter began
function holdClock(a, t) {
  const c = a.pcT; if (c == null || t <= c) return t; const fe = c + SLOW.hit + 0.24; if (t < fe) return c; const end = a.blows[a.blows.length - 1].L + a.move.end; return Math.min(end + 1, c + (t - fe) * Math.max(1, (end - c) / Math.max(0.35, a.endT - fe)));
}
{
  const dt0 = View.dispTime; View.dispTime = function (a, t) { return dt0.call(this, a, a.move.holdPc ? holdClock(a, t) : t); };
  const pc0 = View.partyCounter; View.partyCounter = function (e, av, dir) { if (e.act.move.holdPc) e.act.pcT = e.t; return pc0.call(this, e, av, dir); };
}

// ---------------------------------------------------------------- Bolt's road
// Through its own side, over each of the party in a bound, out to the edge, round behind them all, and home at a trot. Laid down once:
// [when, where, the height of the bound that gets it there]. Between them, one smooth line
function strdRoad(v, a) {
  if (a.skRoad) return a.skRoad; const u = a.actor, dir = View.dirOf(u), T0 = a.t0, P = [{ t: T0 + 1.06, x: u.x, y: u.y, vx: 0, vy: 0 }]; let hi = 1e9, lo = 0; const add = (t, x, y, up = 0) => P.push({ t, x, y, up });
  for (const o of (a.skTr || []).slice()) add(o.t, o.u.x - dir * 6, o.u.y);
  for (const b of a.blows) { const h = b.tgt || a.target, p = P[P.length - 1]; let x = h.x - dir * 33; if ((x - p.x) * dir < 22) x = p.x + dir * 22; add(b.L, x, h.y - 3, 30); hi = Math.min(hi, h.y); lo = Math.max(lo, h.y); }
  const E = P[P.length - 1], xo = clamp(E.x + dir * 96, 74, AW - 74), yb = hi - 20; add(E.t + 0.36, lerp(E.x, xo, 0.62), E.y - 4, 16); add(E.t + 0.62, xo, lerp(E.y, yb, 0.45)); add(E.t + 0.92, xo - dir * 14, yb); add(E.t + 1.5, lerp(xo, u.x, 0.5), yb - 2); P.push({ t: E.t + 2.06, x: u.x, y: u.y, vx: 0, vy: 0 });
  for (let i = 1; i < P.length - 1; i++) { const p = P[i - 1], q = P[i + 1], w = q.t - p.t; P[i].vx = (q.x - p.x) / w; P[i].vy = (q.y - p.y) / w; } return (a.skRoad = { hi, lo, t0: P[0].t, P, end: P[P.length - 1].t, far: E.t });
}
function strdRoadAt(R, t) {
  const P = R.P; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (t > b.t) continue; const h = b.t - a.t, s = clamp(t - a.t, 0, h), u = s / h, u2 = u * u, u3 = u2 * u, H = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2], D = [6 * u2 - 6 * u, 3 * u2 - 4 * u + 1, -6 * u2 + 6 * u, 3 * u2 - 2 * u], J = 0.1, jw = h - J, k = b.up ? clamp((s - J) / jw, 0, 1) : 0, up = b.up ? 4 * b.up * k * (1 - k) : 0, vu = b.up && k > 0 && k < 1 ? 4 * b.up * (1 - 2 * k) / jw : 0;
    return { x: H[0] * a.x + H[1] * h * a.vx + H[2] * b.x + H[3] * h * b.vx, y: H[0] * a.y + H[1] * h * a.vy + H[2] * b.y + H[3] * h * b.vy, up, vu, vx: (D[0] * a.x + D[2] * b.x) / h + D[1] * a.vx + D[3] * b.vx }; }
  const E = P[P.length - 1]; return { x: E.x, y: E.y, vx: 0, up: 0, vu: 0 };
}

// ---------------------------------------------------------------- ridden (MOVES.awRide): where it goes, how it stands, and where he is on it
Object.assign(STRD_POSES, (() => {
  const P = {}; P.rcTrot = strdO({ tr: 1, pa: 26, hr: -24, ea: -0.3 }); P.rcWait = strdO({ pa: 14, hr: -14, nb: 2, bp: 1 }); P.rcSet = strdO({ pa: 30, hr: -26, by: -5, bp: 4, Bx: 11, Ax: -28, ea: -0.5 });
  P.rcGal = strdO({ gl: 1, pa: 54, nb: 0, hr: -46, ea: -0.7, cf: -10, ta: 0.8, rib: 0.8, nl: 50 }); P.rcRound = strdO({ th: 180, hd: 180, tr: 1, pa: 34, hr: -28, cf: -4, rib: 0.3 }); P.rcHome = strdO({ th: 180, hd: 180, tr: 1, pa: 28, hr: -24 }); P.rcStand = strdO({ th: 180, hd: 180, pa: 18, hr: -16 }); return P;
})());
function strdRide(a) {
  if (a.skRd && a.skRd.n === a.blows.length) return a.skRd; const W = a.actor, S = a.skHorse, d = View.dirOf(W), T0 = a.t0, B = a.blows, E = B[B.length - 1].L, l = B[B.length - 1].tgt || a.target, P = [[T0 + 0.5, S.x, S.y, 0], [T0 + 1.25, W.x, W.y - 5, 0], [T0 + 1.85, W.x, W.y - 5, 0]];
  B.forEach(b => { const q = b.tgt || a.target; P.push([b.L, q.x - d * 22, q.y - 5]); }); P.push([E + 0.55, l.x + d * 46, l.y - 15, 0], [E + 1.85, W.x, W.y - 5, 0], [E + 2.2, W.x, W.y - 5, 0], [E + 3.2, S.x, S.y, 0]);
  const tan = (k, i) => (P[i][3] === 0 || !i || i === P.length - 1 ? 0 : (P[i + 1][k] - P[i - 1][k]) / (P[i + 1][0] - P[i - 1][0])), M = P.map((_, i) => [0, tan(1, i), tan(2, i)]);
  const K = [[T0 + 0.28, 'enStop', 0.28], [T0 + 0.62, 'rcTrot', 0.3], [T0 + 1.1, 'rcTrot', 0], [T0 + 1.35, 'rcWait', 0.25], [T0 + 1.62, 'rcWait', 0], [T0 + 1.82, 'rcSet', 0.2], [T0 + 2.12, 'rcGal', 0.28], [E + 0.2, 'rcGal', 0], [E + 0.72, 'rcRound', 0.46], [E + 1.0, 'rcHome', 0.28], [E + 1.7, 'rcHome', 0], [E + 1.92, 'rcStand', 0.22], [E + 2.2, 'rcStand', 0], [E + 2.42, 'rcHome', 0.22], [E + 3.0, 'rcHome', 0], [E + 3.45, 'idle', 0.42]].map(([t, pose, i, ease]) => ({ t, pose, in: i, ease }));
  return (a.skRd = { n: B.length, P, M, K, E, T0, d, at(t) { const n = P.length - 1; if (t <= P[0][0]) return { x: P[0][1], y: P[0][2] }; if (t >= P[n][0]) return { x: P[n][1], y: P[n][2] }; let i = 0; while (t > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, u2 = u * u, u3 = u2 * u, f = k => (2 * u3 - 3 * u2 + 1) * P[i][k] + (u3 - 2 * u2 + u) * h * M[i][k] + (3 * u2 - 2 * u3) * P[i + 1][k] + (u3 - u2) * h * M[i + 1][k]; return { x: f(1), y: f(2) }; } });
}
function strdRideState(v, p, t, a) {
  const R = strdRide(a), s = holdClock(a, t), q = poseAt(R.K, STRD_POSES, 'idle', s), k = smooth(clamp((t - R.T0) / 0.25, 0, 1)), c = R.at(s); for (const n in q) if (n !== 'adv' && n !== 'fl') p[n] = lerp(p[n], q[n], k); v.x = c.x; v.y = c.y; const hi = Math.min(...a.blows.map(b => (b.tgt || a.target).y)) - 4; v.ord = { t, y: s > R.T0 + 1.85 && (c.x - a.actor.x) * R.d > 40 ? Math.min(c.y, hi) : c.y };
}
// him: on the ground, in the air, in the saddle, or hanging off the side of it. Called by each of the two as they're placed; the second one does it
if (ART.ashwalker) { const st0 = ART.ashwalker.state; ART.ashwalker.state = function (v, p, t, a) { st0.call(this, v, p, t, a); v.shK = null; v.rdT = t; strdRider(View, t); }; }
function strdRider(V, t) {
  const a = V.F && V.F.act, W = a && a.move.rides && a.skHorse && a.blows.length ? V.of(a.actor) : null; if (!W || a.actor.down) return;
  const R = strdRide(a), S = V.of(a.skHorse), E = R.E, L0 = a.blows[0].L; if (!S || !S.skG || S.rdT !== t || W.rdT !== t) return; const s = holdClock(a, t), m = smooth(clamp((s - R.T0 - 1.3) / 0.36, 0, 1)) * (1 - smooth(clamp((s - E - 1.97) / 0.36, 0, 1))), h = smooth(clamp((s - L0 + 0.62) / 0.4, 0, 1)) * (1 - smooth(clamp((s - E - 0.18) / 0.36, 0, 1))); W.shK = 1 - m; if (m <= 0) return;
  const G = S.skG, hx = W.x, hy = W.y, sx = S.x + R.d * (G.saddle.x + 2 + 3 * h), sl = G.saddle.y + 19 + 20 * h; W.x = Math.round(lerp(hx, sx, m)); W.y = Math.round(lerp(hy, S.y, m)); W.lift = Math.round(sl * m - 20 * Math.sin(Math.PI * m)); W.ord = { t, y: S.ord.y + 0.5 }; W.rdH = h;
}
if (typeof AW_POSES !== 'undefined') Object.assign(AW_POSES, (() => {
  const P = {}, sit = o => awP(Object.assign({ ff: 7, ffy: 5, fb: 1, fby: 3, lHx: 8, lHy: -24 }, o)), hang = o => awP(Object.assign({ gs: 15, ff: -3, ffy: 13, fb: -10, fby: 7, lHx: -3, lHy: -52, lean: 5, tip: 8 }, o));
  P.rdCall = awP({ lHx: 7, lHy: -41, lean: -3, tip: -8 }); P.rdWait = awP({ lHx: 5, lHy: -30, lean: 1 }); P.rdCrouch = awP({ lHx: 4, lHy: -44, drop: 6, lean: 3, ff: 8, fb: -7 }); P.rdUp = awP({ lHx: 3, lHy: -22, drop: 0, lean: 6, ff: 4, ffy: 12, fb: -10, fby: 5 });
  P.rdSit = sit({ lean: 2 }); P.rdHang = hang({ rHx: -9, rHy: -27, pa: 168 }); P.rdLow = hang({ rHx: -1, rHy: -21, pa: 120, lean: 8, tip: 12 }); P.rdHit = hang({ rHx: 8, rHy: -23, pa: 76, lean: 11, tip: 14 }); P.rdThru = hang({ rHx: 11, rHy: -33, pa: -22, lean: 6, tip: 4 }); P.rdOver = hang({ rHx: 1, rHy: -44, pa: -118, lean: 2, tip: 0 });
  P.rdHome = sit({ fl: 0, lean: 1 }); P.rdOff = awP({ fl: 0, ff: 9, ffy: 8, fb: 2, fby: 6, lean: -4 }); P.rdLand = awP({ fl: 0, drop: 7, lean: 5, tip: 6, ff: 9, fb: -8 }); return P;
})());
