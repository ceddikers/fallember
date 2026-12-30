'use strict';
// SHARED PARTS OF THE WOUND'S ENEMIES (area 3 act 3, plan 54). The approved looks of tools/wound-*.js, brought over onto the climb's and the torn edge's
// tools (clb-kit.js, clb-body.js, edge-body.js): combed cloth, torn hems, small faces, metal caps and bells, swords, fire in any colours, and an animal's
// body made of muscles under smooth light. Nobody in here has a mouth. Every name starts with wnd.

const WNDR = L => clbRamp(L), WND_E = CLB_G;
const WND_INK = WNDR(['#07070d', '#14151f', '#282b3a', '#5e6680']), WND_STEEL = WNDR(['#0c1018', '#2c3646', '#5c7088', '#d8ecf8']), WND_BRASS = WNDR(['#241204', '#643c0c', '#b07820', '#ffe498']), WND_WOOD = WNDR(['#140a06', '#33200f', '#5c3c20', '#987044']);
const WND_BROWN = WNDR(['#1c0e0c', '#4c2c20', '#7c4c34', '#b88058']), WND_GLOVE = WNDR(['#55566c', '#a4a6bc', '#e4e6f0', '#ffffff']), WND_ROPE = WNDR(['#2c1c0c', '#5c4020', '#94703c', '#d4b070']), WND_GOLD = WNDR(['#3c1c08', '#8c5410', '#d89c30', '#fff0a8']);
const WND_FG = ['#6c2004', '#d06810', '#ffb83c', '#ffe890', '#fffbe0'], WND_FP = ['#283468', '#5878c0', '#98c0f0', '#d8f0ff', '#ffffff'], WND_SMK = ['#141626', '#262c46', '#445076', '#7888b0', '#c4d4f0'], WND_ICE = ['#1c4c74', '#3c88b8', '#80ccec', '#d8f8ff', '#ffffff'], WND_TEAL = ['#0c5c5c', '#18a8a0', '#70f0dc', '#f0fffa', '#ffffff'], WND_HOT = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8'];
const WND_PK = { gold: WND_FG.map(PK), pale: WND_FP.map(PK), smoke: WND_SMK.map(PK), ice: WND_ICE.map(PK), teal: WND_TEAL.map(PK) };
const wndPt = L => (Array.isArray(L[0]) ? clbP(L) : L);
// prStrokes, but laid out from a point that rides with the body (wndAt), so the folds go along with it instead of crawling over it
let WND_AT = { x: 0, y: 0 }; const wndAt = p => { WND_AT = { x: Math.round(p.x), y: Math.round(p.y) }; };
function wndStrokes(R, ang, o = {}) {
  const len = o.len || 6, gw = (o.wid || 2) * 3, seed = o.seed || 1, id = PR.cur, Rd = R.d, Rm = R.m, Rl = R.l, Rh = R.h, B = [Rd, Rm, Rl, Rh], cl = o.clump ?? 0.22, [x0, y0, x1, y1] = prBox(PR.ox, PR.oy, PR.ox + PR.w, PR.oy + PR.h);
  const SW = PR.SW, col = PR.col, ids = PR.id, OX = PR.ox, OY = PR.oy, AX = WND_AT.x, AY = WND_AT.y, fn = typeof ang === 'function'; let c = fn ? 0 : Math.cos(ang), s = fn ? 0 : Math.sin(ang), g0 = NaN, k0 = NaN, h7 = 0, dark = false;          // (a lock's own numbers, kept till the next one)
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * SW + x0; x <= x1; x++, i++) {
    if (ids[i] !== id) continue; const C = col[i], band = C === Rd ? 0 : C === Rm ? 1 : C === Rl ? 2 : C === Rh ? 3 : -1; if (band < 0) continue; const X = x + OX, Y = y + OY; if (fn) { const a = ang(X, Y); c = Math.cos(a); s = Math.sin(a); } const px = X - AX, py = Y - AY, u = px * c + py * s, v = -px * s + py * c;
    const grp = Math.floor(v / gw), wi = v / gw - grp; if (grp !== g0) { g0 = grp; k0 = NaN; h7 = hash2(grp, 7, seed) * len; } const off = h7 + Math.abs(wi - 0.5) * len * 0.7, k = (((u + off) % len) + len) % len / len, cp = Math.floor((u + off) / len); if (cp !== k0) { k0 = cp; dark = hash2(grp, cp, seed + 1) < cl; }
    const b = band + (k > 0.8 && band > 0 ? 1 : 0) - (k < 0.14 || wi < 0.16 ? 1 : 0) - (dark ? 1 : 0); col[i] = B[b < 0 ? 0 : b > 3 ? 3 : b];
  }
}
// cloth: an outline filled, then combed into folds along dir (radians, or a function of the place)
const wndCloth = (L, R, dir, s = 1, o = {}) => { prPart(); prPoly(wndPt(L), R, o.b || 0.9); wndStrokes(R, dir, { len: o.len || 15, wid: o.wid || 1.15, seed: s, clump: o.cl ?? 0.3 }); };
// a torn hem from x = r back to x = l
const wndHem = (r, l, y, n, s, d = 5) => Array.from({ length: n + 1 }, (_, i) => [lerp(r, l, i / n) + (hash2(i, 3, s) - 0.5) * 2, y - (i % 2 ? d * (0.5 + hash2(i, 1, s)) : 1.6 * hash2(i, 2, s))]);
// a robe from the shoulders t (w half as wide there) to a torn hem between l and r
function wndRobe(t, w, r, l, y, R, s, o = {}) { const W = o.waist, M = W ? [[t.x * (o.wk ?? 0.5) + W[0] + (o.wx || 0), W[1]]] : [], N = W ? [[t.x * (o.wk ?? 0.5) - W[0] + (o.wx || 0), W[1]]] : []; wndCloth([[t.x - w, t.y + 2], [t.x - w * 0.4, t.y], [t.x + w * 0.5, t.y], [t.x + w, t.y + 3], ...M, ...wndHem(r, l, y, o.n || 9, s, o.d ?? 5), ...N], R, (x, v) => Math.atan2(v - t.y + (o.fan || 34), x - t.x), s, o); }
// a wide sleeve: shoulder, elbow, hand, how far it hangs. The dark of its opening shows
function wndSleeve(s, e, h, R, w, seed = 1, o = {}) {
  prPart(); prCap(s, e, o.r || 3.4, (o.r || 3.4) + 0.4, R); wndStrokes(R, Math.atan2(e.y - s.y, e.x - s.x), { len: 9, wid: 1.1, seed }); const m = clbMix(e, h, 0.55), a = Math.atan2(h.y - e.y, h.x - e.x), f = h.x < e.x - 2 ? -1 : 1, v = Math.abs(Math.cos(a)), W = w * (0.45 + 0.55 * v);
  wndCloth([clbOff(e, -2 * f, -3.4), clbOff(m, 0, -3.4), clbOff(h, 0, -3), clbOff(h, 1.6 * f, W * 0.45), clbOff(h, -0.4 * f, W), clbOff(clbMix(m, h, 0.5), 0, W * 0.82), clbOff(m, -1 * f, W * 0.6), clbOff(e, -2 * f, 4)], R, a + 0.35 * f, seed + 3, { len: 10 });
  prPart(); prNoRim(); for (let i = 0; i < W * 0.8; i++) prDot(clbOff(h, (0.6 - i * 0.06) * f, i - 1), R.d);
}
// the elbow between a shoulder and a hand, both halves l long; the hand brought in if it's out of reach. [elbow, hand]
const wndArm = (s, h, l, side = 1) => { const D = Math.hypot(h.x - s.x, h.y - s.y), H = D > l * 2 - 0.6 ? clbMix(s, h, (l * 2 - 0.6) / D) : h; return [clbBend(s, H, l, l, side), H]; };
// a walk: where the two feet are for a pose (p.go: how much it's walking, p.gait: the stride), and how far the body dips
const wndGait = (p, S = 12, up = 5) => { const k = clamp(p.go || 0, 0, 1), ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph); return { ff: lerp(p.ff, 1 + S * s, k), fb: lerp(p.fb, -1 - S * s, k), fy: Math.max(p.ffy || 0, k * Math.max(0, c) * up), by: Math.max(p.fby || 0, k * Math.max(0, -c) * up), bob: k * 2 * Math.abs(s), s: s * k }; };
const wndBoot = (x, y, R = WND_INK) => { prPart(); prCap({ x: x - 1, y: -1.4 - y }, { x: x + 4, y: -1 - y }, 1.9, 1.5, R); };
// a hand: palm and fingers fanned round a
function wndHand(h, a, R, s = 1, F = [[-26, 5], [-6, 6.5], [14, 6], [60, 4]]) { for (const [d, l] of F) { const u = castAt(h, a + d); prPart(); prChain([u(1.5 * s), u(l * 0.6 * s), u(l * s, 0.5)], [1.3 * s, 1.1 * s, 0.7], R); } prPart(); prEll(h, 2.2 * s, 2 * s, R); }
const WND_GRIP = [[-20, 4], [10, 4], [40, 4]];
// a head from rows of letters, its neck at (x, y), turned by tip
const WND_CH = new Map();
function wndHead(rows, pal, x, y, tip = 0) { let C = WND_CH.get(rows); if (!C) { const ch = {}; for (const k in pal) ch[k] = PK(pal[k]); const W = Math.max(...rows.map(r => r.length)), R = rows.map(r => (r + '.'.repeat(W)).slice(0, W)), n = R[rows.length - 1].search(/[^.]/), e = R[rows.length - 1].replace(/\.+$/, '').length; C = { ch, R, nx: (n + e) / 2 }; WND_CH.set(rows, C); } prPart(); prArtRot(C.R, C.ch, Math.round(x - C.nx), Math.round(y - rows.length), Math.round(tip / 8) * 8, x, y); }
// two eyes in the dark of a hood
const wndEyes = (c, L) => { for (const [x, y] of L) { clbSpeck(clbOff(c, x, y), WND_E[4], 0, true); clbSpeck(clbOff(c, x, y + 1), WND_E[2], 0, true); } };
// a bell or a cap of metal: the top at c, the mouth along ang; W half the mouth. Bands, a lip, a worn bright edge
const wndCap = (c, ang, L, W, M, o = {}) => {
  const u = castAt(c, ang), w = k => W * (o.bell ? 0.42 + 0.2 * Math.sqrt(k) + 0.38 * k ** 5 : 0.1 + 0.72 * k + 0.18 * k ** 6), P = []; for (let i = 0; i <= 10; i++) P.push(u(L * i / 10, -w(i / 10))); for (let i = 10; i >= 0; i--) P.push(u(L * i / 10, w(i / 10)));
  prPart(); prPoly(P, M, 1); wndStrokes(M, ang * D2R, { len: 13, wid: 0.9, seed: o.s || 3, clump: 0.2 }); for (const k of o.bands || [0.3, 0.8]) for (const [d, t] of [[0, 'd'], [1, 'h'], [2, 'm']]) prLine(u(L * k + d, -w(k) + 1), u(L * k + d, w(k) - 1), M[t], true);
  prPart(); prCap(u(L, -W), u(L, W), 1.6, 1.6, M); prLine(u(L - 1, -W + 1), u(L - 1, W * 0.3), M.h, true); if (o.lit) for (let i = -W + 2; i < W - 1; i++) clbSpeck(u(L + 1.4, i), WND_E[Math.abs(i) < W * 0.5 ? 4 : 3], 0, true); return u;
};
// smoke off a dead wick. tm: the 12-a-second clock
const wndWisp = (a, n, s, lean = 0, tm = 0) => { for (let i = 0; i < n; i++) { const k = i / n, x = a.x + lean * k * k * 20 + Math.sin(i * 0.28 + s - tm * 0.42) * 3.4 * k; if (hash2(i - tm, 1, s) > k * 0.8) { clbSpeck({ x, y: a.y - i }, WND_PK.smoke[k < 0.3 ? 4 : k < 0.65 ? 3 : 2]); if (k > 0.25 && i % 2) clbSpeck({ x: x + 1, y: a.y - i }, WND_PK.smoke[2]); } } };
// a tongue of fire in any five colours (packed), rising from p and climbing with tm
function wndFire(p, w, h, T, s = 1, lean = 0, over = false, tm = 0) {
  for (let y = -2; y < h * 1.2; y++) { const u = Math.max(0, y / h), half = w * (u < 0.2 ? 0.85 + u * 0.75 : Math.pow(Math.max(0, 1.12 - u), 0.9) * 1.06), m = lean * u * u + Math.sin(y * 0.25 + s - tm * 0.6) * 1.4 * u;
    for (let x = -w * 1.3 - 3; x <= w * 1.3 + 3; x++) { const t = 1.12 - Math.abs(x - m) / Math.max(1, half) * 0.9 - u * 0.6 + (clbNz(x / 4 + s * 7 + 50, (y - tm * 2.6) / 6 + 500, s) - 0.5) * (0.35 + u); if (t < 0.24) continue; clbSpeck(clbOff(p, x, -y), T[t > 0.95 ? 4 : t > 0.75 ? 3 : t > 0.54 ? 2 : t > 0.36 ? 1 : 0], 0, over); } }
}
// motes going up round p
const wndMotes = (p, n, w, h, T, s = 1, tm = 0) => { for (let i = 0; i < n; i++) { const f = (hash2(i, 2, s) + tm * (0.008 + 0.012 * hash2(i, 5, s))) % 1; clbSpeck({ x: p.x + (hash2(i, 1, s) - 0.5) * w + Math.sin(tm * 0.2 + i) * 1.5, y: p.y - f * h }, T[f > 0.75 ? 1 : 2 + Math.floor(hash2(i, 3, s) * 3)], hash2(i, 4, s) > 0.85 && f < 0.5 ? 1 : 0); } };
const wndGlow = (c, r, T, s = 1) => { for (let i = 0; i < 16; i++) { const u = castAt(c, i * 22.5 + s * 9); if (hash2(i, s, 2) > 0.4) clbSpeck(u(r + 2 + hash2(i, s, 3) * 5), T[hash2(i, s, 5) > 0.5 ? 2 : 1], 0, true); } for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x, y); if (d <= r + 0.4) clbSpeck(clbOff(c, x, y), T[d < r * 0.5 ? 4 : d < r * 0.85 ? 3 : 2], 0, true); } };
const wndLine = (L, c) => { const P = wndPt(L); for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], c, true); };
// draw fn on a layer of its own, then lay it over what is there, moved by dx, dy and turned round (flip); map(colour, x, y) may recolour or cut
const WND_LAY = { c0: new Uint32Array(1), i0: new Uint8Array(1), c1: new Uint32Array(1), i1: new Uint8Array(1) };
function wndLayer(fn, o = {}) {
  const n = PR.SW * PR.h, B = WND_LAY; if (B.c0.length < n) { B.c0 = new Uint32Array(n); B.c1 = new Uint32Array(n); B.i0 = new Uint8Array(n); B.i1 = new Uint8Array(n); }
  B.c0.set(PR.col.subarray(0, n)); B.i0.set(PR.id.subarray(0, n)); PR.col.fill(0, 0, n); PR.id.fill(0, 0, n); fn(); B.c1.set(PR.col.subarray(0, n)); B.i1.set(PR.id.subarray(0, n)); PR.col.set(B.c0.subarray(0, n)); PR.id.set(B.i0.subarray(0, n));
  const dx = Math.round(o.dx || 0), dy = Math.round(o.dy || 0);
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; let c = B.c1[i]; if (!c) continue; const X = x + PR.ox, Y = y + PR.oy; if (o.map && !(c = o.map(c, X, Y))) continue; const qx = (o.flip ? -X - 1 : X) + dx - PR.ox, qy = Y + dy - PR.oy; if (qx < 0 || qy < 0 || qx >= PR.w || qy >= PR.h) continue; const j = qy * PR.SW + qx; PR.col[j] = c; PR.id[j] = B.i1[i]; }
}
// cold steel: c where the guard is; the point lies along ang. Three shapes by i: straight, broad, thin and waisted
const WND_SB = [['#10182a', '#34486a', '#7c9cc0', '#f0faff'], ['#141c26', '#3c5060', '#8ca8b4', '#f4ffff'], ['#181626', '#403c60', '#8884b0', '#f0ecff']].map(WNDR), WND_SH = [WND_BRASS, WND_STEEL, WNDR(['#180c10', '#3c1c24', '#6c343c', '#b06c6c'])];
const wndSword = (c, ang, L, w, i) => {
  const u = castAt(c, ang), B = WND_SB[i % 3], H = WND_SH[i % 3], k = i % 3; w *= [1, 1.45, 0.8][k]; prPart(); prPoly(k === 2 ? [u(0, -w), u(L * 0.3, -w * 0.6), u(L * 0.7, -w), u(L), u(L * 0.7, w), u(L * 0.3, w * 0.6), u(0, w)] : [u(0, -w), u(L * 0.86, -w * 0.85), u(L), u(L * 0.86, w * 0.85), u(0, w)], B, 0.9); prLine(u(1, 0.3), u(L * 0.7, 0.3), B.d, true); prLine(u(1, -w + 0.4), u(L * 0.93, -w * 0.5), B.h, true); if (hash2(i, 4, 1) > 0.5) prDot(u(L * 0.55, w - 0.3), B.d);
  prPart(); if (k === 1) prPoly([u(-1.6, -w * 2.2), u(1, -w * 2), u(0.4, 0), u(1, w * 2), u(-1.6, w * 2.2), u(-1.6, 0)], H, 0.9); else prCap(u(-0.5 + (k ? 1 : 0), -w * 2.6), u(-0.5, w * 2.6), 1.1, 1.1, H); prPart(); prCap(u(-2), u(-8), 1.1, 1, WND_WOOD); for (const d of [-3, -5, -7]) prDot(u(d, 0), WND_ROPE.l); prPart(); prEll(u(-9.6), 1.4, 1.4, H); return u;
};
// a ring on a wet floor, as if something had stepped in water
const wndRip = (x, y, r, T) => { for (const [q, c] of [[r, 2], [r * 0.5, 1]]) for (let a = 0; a < 360; a += 9) if (hash2(Math.floor(a / 18), Math.round(r), 3) > 0.2) clbSpeck({ x: x + Math.cos(a * D2R) * q, y: y + Math.sin(a * D2R) * q * 0.25 }, T[c]); };
// a limb as one mass with the light going off it toward the floor (y0 to y1)
const wndLimb = (P, r0, r1, T, s, y0 = -60, y1 = 0) => { const L = clbSmooth(P, 5), a = L[0]; clbLimb(L, L.map((_, i) => lerp(r0, r1, i / (L.length - 1))), (x, y, l) => T[clamp(Math.round(l * (T.length - 1) - clamp((a.y - y0) / (y1 - y0), 0, 1) * 1.2 + (hash2(Math.floor(x / 3), y, s) - 0.5) * 0.9), 0, T.length - 1)]); };

// ---------------------------------------------------------------- an animal: groups of muscles that melt together, smooth light, single hairs
// g: { m: [[x1, y1, x2, y2, r1, r2, z]...], z, k (how softly they melt), tone, fur (which way the hair lies, radians or a function), len, tuft }
// o.mark(x, y, group, how far up it faces) adds to the light
const WND_SC = { H: new Float32Array(1), S: new Float32Array(1), I: new Int8Array(1), D: new Int8Array(1) };
function wndSculpt(G, T, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of G) for (const [a, b, c, d, r, q] of g.m) { const R = Math.max(r, q) + 5; x0 = Math.min(x0, a - R, c - R); x1 = Math.max(x1, a + R, c + R); y0 = Math.min(y0, b - R, d - R); y1 = Math.max(y1, b + R, d + R); }
  const [bx0, by0, bx1, by1] = prBox(x0, y0, x1, y1), W = bx1 - bx0 + 3, Hh = by1 - by0 + 3, n = W * Hh; if (W < 4 || Hh < 4) return; const B = WND_SC; if (B.H.length < n) { B.H = new Float32Array(n); B.S = new Float32Array(n); B.I = new Int8Array(n); B.D = new Int8Array(n); }
  const { H, S, I, D } = B; H.fill(-1e9, 0, n); I.fill(-1, 0, n); D.fill(0, 0, n); S.fill(0, 0, n);
  const offsetX = bx0 - 1 + PR.ox + 0.5, offsetY = by0 - 1 + PR.oy + 0.5;
  for (let gi = 0; gi < G.length; gi++) {
    const g = G[gi], K = g.k || 0.5, base = (g.z || 0) + 40; let gx0 = W, gx1 = 0, gy0 = Hh, gy1 = 0;
    for (const [a, b, c, d, r, q, z = 0] of g.m) {
      const ex = c - a, ey = d - b, L = ex * ex + ey * ey, rm = Math.max(r, q), rd = q - r, xa = Math.max(0, Math.floor(Math.min(a - r, c - q) - bx0 + 1 - PR.ox)), xb = Math.min(W - 1, Math.ceil(Math.max(a + r, c + q) - bx0 + 1 - PR.ox)), ya = Math.max(0, Math.floor(Math.min(b - r, d - q) - by0 + 1 - PR.oy)), yb = Math.min(Hh - 1, Math.ceil(Math.max(b + r, d + q) - by0 + 1 - PR.oy)); gx0 = Math.min(gx0, xa); gx1 = Math.max(gx1, xb); gy0 = Math.min(gy0, ya); gy1 = Math.max(gy1, yb);
      // (2026-12-30: a slanted muscle only along the stretch of each row it can reach)
      const slant = (ex > 6 || ex < -6) && (ey > 6 || ey < -6), X0 = bx0 - 1 + PR.ox, Y0 = by0 - 1 + PR.oy;
      for (let y = ya; y <= yb; y++) {
        const dy = y + offsetY - b, row = y * W;
        for (let x = xa; x <= xb; x++) {
          const dx = x + offsetX - a;
          const t = L ? clamp((dx * ex + dy * ey) / L, 0, 1) : 0, R = r + (q - r) * t;
          const dd = (dx - ex * t) ** 2 + (dy - ey * t) ** 2;
          if (dd < R * R) S[row + x] += Math.exp(K * (Math.sqrt(R * R - dd) * 0.85 + z));
        }
      }
    }
    // Clear a group's contributions as they are consumed. Most groups occupy
    // only a small part of the shared buffer.
    for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
      const i = y * W + x;
      if (S[i] > 0) {
        const h = Math.log(S[i]) / K + base;
        S[i] = 0;
        if (h > H[i]) { H[i] = h; I[i] = gi; }
      }
    }
  }
  prPart(); const N = T.length;
  const other = (j, id) => I[j] >= 0 && I[j] !== id;
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, id = I[i]; if (id < 0) { D[i] = -1; continue; }
    const h = H[i], l = H[i - 1], r = H[i + 1], u = H[i - W], d = H[i + W];
    const L = I[i - 1] >= 0 && Math.abs(l - h) < 5, R = I[i + 1] >= 0 && Math.abs(r - h) < 5;
    const U = I[i - W] >= 0 && Math.abs(u - h) < 5, V = I[i + W] >= 0 && Math.abs(d - h) < 5;
    const gx = L && R ? (r - l) / 2 : L ? Math.min(h - l, 0) - 0.8 * (I[i + 1] < 0) : R ? Math.max(r - h, 0) + 0.8 * (I[i - 1] < 0) : 0, gy = U && V ? (d - u) / 2 : U ? Math.min(h - u, 0) - 0.8 : V ? Math.max(d - h, 0) + 0.8 : 0, m = 1 / Math.hypot(gx, gy, 1), g = G[id], X = x + bx0 - 1 + PR.ox, Y = y + by0 - 1 + PR.oy;
    let t = 0.42 + 0.36 * (-gx * 0.26 + gy * 0.7) * m + 0.12 * m + (g.tone || 0) + (o.mark ? o.mark(X, Y, id, gy * m) : 0);
    // Only a raised neighbour can cast a dark line over this group.
    const near = h + 2.2;
    if (l > near && other(i - 1, id) || r > near && other(i + 1, id) || u > near && other(i - W, id) || d > near && other(i + W, id)) t -= 0.2;
    D[i] = clamp(Math.floor(t * N), 0, N - 1); const p = (y + by0 - 1) * PR.SW + x + bx0 - 1; PR.col[p] = T[D[i]]; PR.id[p] = PR.cur;
  }
  // hairs, one tone off the coat, lying as it lies. They're fixed to the body (o.ax, o.ay: a point that rides with it)
  const st = o.step || 3, ox = Math.round(o.ax || 0) - PR.ox - bx0 + 1, oy = Math.round(o.ay || 0) - PR.oy - by0 + 1; for (let gy = Math.floor(-oy / st); gy * st + oy < Hh; gy++) for (let gx = Math.floor(-ox / st); gx * st + ox < W; gx++) {
    const px = Math.round(gx * st + ox + hash2(gx, gy, 5) * st), py = Math.round(gy * st + oy + hash2(gx, gy, 6) * st);
    if (px < 1 || py < 1 || px > W - 2 || py > Hh - 2) continue;
    const i = py * W + px, id = I[i]; if (id < 0 || D[i] < 0) continue;
    const g = G[id], X = px + bx0 - 1 + PR.ox, Y = py + by0 - 1 + PR.oy;
    const a = (typeof g.fur === 'function' ? g.fur(X, Y) : g.fur) + (hash2(gx, gy, 7) - 0.5) * 0.5;
    const ca = Math.cos(a), sa = Math.sin(a), L = (g.len || 5) * (0.6 + 0.8 * hash2(gx, gy, 8)), up = hash2(gx, gy, 9) > 0.5 ? 1 : -1;
    let out = 0;
    for (let k = 0; k < L; k++) { const cx = Math.round(px + ca * k), cy = Math.round(py + sa * k); if (cx < 0 || cy < 0 || cx >= W || cy >= Hh || cx + bx0 < 1 || cy + by0 < 1 || cx + bx0 > PR.w || cy + by0 > PR.h) break; const j = cy * W + cx, p = (cy + by0 - 1) * PR.SW + cx + bx0 - 1;
      if (I[j] < 0) { if (Y > -9 || ++out > (g.tuft ?? 2)) break; if (PR.col[p] && PR.id[p] !== PR.cur) break; PR.col[p] = T[clamp(D[i] + (up > 0 ? 1 : 0), 0, N - 1)]; PR.id[p] = PR.cur; continue; }
      if (I[j] !== id || D[j] < 0 || Math.abs(H[j] - H[i]) > 9) break; PR.col[p] = T[clamp(D[j] + up, 0, N - 1)]; }
  }
}
// an ear: a leaf along P. w its half width, widest at o.at; inner a ramp for the hollow, tip a dark end
function wndEar(P, w, T, o = {}) {
  const C = clbSmooth(wndPt(P), 8), n = C.length - 1, M = o.at || 0.42;
  // Width and tangent length depend on the curve sample, not on the pixel.
  if (!WND_SC.ear || WND_SC.ear.length < C.length * 2) WND_SC.ear = new Float64Array(C.length * 2);
  const ear = WND_SC.ear;
  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  for (let i = 0; i <= n; i++) {
    const p = C[i], t = i / n, A = C[Math.max(0, i - 1)], B = C[Math.min(n, i + 1)];
    xmin = Math.min(xmin, p.x); xmax = Math.max(xmax, p.x);
    ymin = Math.min(ymin, p.y); ymax = Math.max(ymax, p.y);
    ear[2 * i] = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    ear[2 * i + 1] = Math.max(0.6, w * (t < M ? 0.5 + 0.5 * Math.sin(t / M * Math.PI / 2) : Math.cos((t - M) / (1 - M) * Math.PI / 2) ** 0.75));
  }
  const [x0, y0, x1, y1] = prBox(xmin - w - 1, ymin - w - 1, xmax + w + 1, ymax + w + 1); prPart();
  // Keep the curve samples within reach of this row, in their original
  // order so ties at the centre of the ear still pick the same colour.
  const maxD = (w + 1) ** 2;
  if (!WND_SC.row || WND_SC.row.length < C.length * 3) WND_SC.row = new Float64Array(C.length * 3);
  const row = WND_SC.row;
  for (let y = y0; y <= y1; y++) {
    const Y = y + PR.oy + 0.5;
    let count = 0;
    for (let i = 0; i <= n; i++) {
      const dy2 = (C[i].y - Y) ** 2;
      if (dy2 > maxD) continue;
      row[count++] = C[i].x; row[count++] = dy2; row[count++] = i;
    }
    if (!count) continue;
    for (let x = x0; x <= x1; x++) {
      const X = x + PR.ox + 0.5;
      let b = 0, bd = 1e9;
      for (let j = 0; j < count; j += 3) {
        const d = (row[j] - X) ** 2 + row[j + 1];
        if (d < bd) { bd = d; b = row[j + 2]; }
      }
      if (bd > maxD) continue;
      const t = b / n, A = C[Math.max(0, b - 1)], B = C[Math.min(n, b + 1)], s = ((X - C[b].x) * -(B.y - A.y) + (Y - C[b].y) * (B.x - A.x)) / ear[2 * b], k = s / ear[2 * b + 1]; if (Math.abs(k) > 1) continue;
      const inn = o.inner && Math.abs(k + 0.08) < 0.6 && t > 0.08 && t < 0.86, N = T.length; let v = (o.tone ?? 0.55) - k * 0.22 * (o.side || 1) - (Math.abs(k) > 0.8 ? 0.16 : 0) + (hash2(Math.floor(s * 1.2), Math.floor(b / 5), 3) - 0.5) * 0.1; if (o.tip && t > 1 - o.tip + (hash2(Math.floor(s), 2, 5) - 0.5) * 0.08) v = 0.06 + (k < -0.4 ? 0.12 : 0);
      const c = inn ? o.inner[clamp(Math.floor((0.5 - k * 0.5 - t * 0.2) * o.inner.length), 0, o.inner.length - 1)] : T[clamp(Math.floor(v * N), 0, N - 1)], i = y * PR.SW + x; PR.col[i] = c; PR.id[i] = PR.cur;
    }
  }
}

// ---------------------------------------------------------------- effects they share
// tongues of fire on the stage in any five colours, T light to dark
const wndFlameS = (q, x, y, w, h, t, s, T, a = 1) => { for (let j = 0; j < h; j++) { const k = j / h, W = w * (k < 0.2 ? 0.8 + k : Math.pow(1.06 - k, 0.8)) * (0.85 + 0.3 * Math.sin(t * 9 + s + j * 0.5)), m = Math.sin(t * 7 + s * 2 + j * 0.3) * 2.2 * k; if (k > 0.7 && hash2(j, Math.floor(t * 14), s) < (k - 0.6) * 1.6) continue; A1FX.ln(q, x + m - W, y - j, x + m + W, y - j, T[3], a, 1); if (W > 1.4) A1FX.ln(q, x + m - W * 0.62, y - j, x + m + W * 0.62, y - j, T[2], a, 1); if (W > 2.4 && k < 0.7) A1FX.ln(q, x + m - W * 0.3, y - j, x + m + W * 0.3, y - j, T[k < 0.3 ? 0 : 1], a, 1); } };
// a ring of sound: thin, broken, opening from where it was struck. e.a0, e.a1: which part of it; e.sq: how flat
FX_KINDS.wndRing = (q, e, u) => { const r = lerp(e.r0 || 4, e.r, easeOut(u)), a0 = e.a0 ?? 0, a1 = e.a1 ?? 360; for (const d of [0, 2]) for (let a = a0; a < a1; a += 60 / Math.max(6, r)) { if (hash2(Math.floor(a / 7), Math.round(e.r) + d, 3) < 0.12 + u * 0.75) continue; q.globalAlpha = 1 - u * 0.6; q.fillStyle = e.T[u < 0.25 ? 0 : u < 0.6 ? 1 : 2 - (d ? -1 : 0)]; q.fillRect(Math.round(e.x + Math.cos(a * D2R) * (r + d)), Math.round(e.y + Math.sin(a * D2R) * (r + d) * (e.sq || 1)), 2, 1); } q.globalAlpha = 1; };
// a burst of small fires thrown out and up. e.T light to dark
FX_KINDS.wndBurst = (q, e, u, dt) => { for (let i = 0; i < (e.n || 22); i++) { const H = j => hash2(i, j, e.seed || 3), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * (e.sp || 220) + (e.dx || 0), 30 + 130 * H(2), 360, dt, e.fy != null ? e.fy : e.y + 24); if (u > 0.4 + 0.6 * H(3)) continue; const r = H(4) > 0.7 && u < 0.4 ? 3 : 2, c = e.T[u < 0.2 ? 0 : H(5) > 0.5 ? 1 : 2]; q.fillStyle = e.T[3]; q.fillRect(Math.round(f.x), Math.round(f.y) + 1, r, r); q.fillStyle = c; q.fillRect(Math.round(f.x), Math.round(f.y), r, r); } if (u < 0.3) { const r = 5 + 34 * u; for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); for (let x = -w; x <= w; x += 2) { const d = Math.hypot(x, y) / r; if (d < u * 2.6 - 0.1 - hash2(Math.round(x), Math.round(y), 2) * 0.25) continue; q.fillStyle = e.T[d > 0.85 ? 2 : d > 0.6 ? 1 : 0]; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 2, 1); } } } };
// a way through points with times, [[t, x, y]...]: where something on it is at time t (it keeps going past the last)
const wndWay = L => t => { let i = 1; while (i < L.length - 1 && t > L[i][0]) i++; const a = L[i - 1], b = L[i], k = Math.max(0, (t - a[0]) / Math.max(0.01, b[0] - a[0])); return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k) }; };
// the way a sweep takes: from A at t0 past each of the ones it's for, there at its blow's own time. up: how high it passes them
const wndBlows = a => a.blows.filter(b => b.def.spl == null);          // (the move's own blows: not the Sword Planter's swords)
const wndSweepWay = (V, a, A, t0, up = 22, B = wndBlows(a)) => wndWay([[t0, A.x, A.y], ...B.map(b => { const v = V.of(b.tgt || a.target); return [b.L, v.u.x, v.u.y - up]; })]);
// a cloud rolling along a way: puffs left behind it swell, thin out and go. e.P the way, e.t1 when no more come, e.T tones dark to light, e.r size, e.rise
FX_KINDS.wndCloud = (q, e, u, dt, t) => {
  const st = e.step || 0.011, n = Math.floor((Math.min(t, e.t1) - e.t0) / st), L = []; for (let i = Math.max(0, n - 130); i <= n; i++) { const b = e.t0 + i * st, age = t - b, life = (e.hold || 0.55) * (0.7 + 0.6 * hash2(i, 1, 4)); if (age < 0 || age > life) continue; const p = e.P(b + age * 0.22), k = age / life, R = e.r || 13; L.push([p.x + (hash2(i, 2, 4) - 0.5) * R, p.y + (hash2(i, 3, 4) - 0.5) * R * 1.5 - k * (e.rise || 14), R * (0.4 + 0.75 * easeOut(k)) * (0.75 + 0.5 * hash2(i, 5, 4)), k, i]); }
  for (const c of [0, 1, 2, 3]) for (const [x, y, r, k, i] of L) { const rr = r * [1, 0.86, 0.6, 0.3][c]; if (c && rr < 2) continue; const ox = -r * 0.16 * c, oy = -r * 0.2 * c; for (let j = -Math.ceil(rr); j <= rr; j++) { const w = Math.sqrt(Math.max(0, rr * rr - j * j)), Y = Math.round(y + oy + j); { for (let X = Math.round(x + ox - w); X <= x + ox + w; X++) if (clbNz(X / 4 + i, Y / 4, i) > Math.max(Math.hypot(X - x, (Y - y)) / r * 0.62 - 0.12, (k - 0.3) * 1.35)) { q.fillStyle = e.T[c]; q.fillRect(X, Y, 1, 1); } } } }
};
Object.assign(SOUNDS, {
  wndCloth(S, t, o = {}) { S.noise(t, o.dur || 0.22, { filter: 'bandpass', f0: 900, f1: 1700, q: 0.7, gain: 0.07, attack: 0.05 }); },
  wndFlare(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.4, { filter: 'bandpass', f0: 500 * k, f1: 1600 * k, q: 0.8, gain: 0.2, attack: 0.04 }); S.thump(t, { f0: 160 * k, f1: 60, dur: 0.16, gain: 0.26 }); },
  wndBell(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.ring(t, { f: 392 * k, dur: 2.2, gain: 0.17 * g, parts: [1, 2, 2.4, 3, 4.5] }); S.ring(t, { f: 196 * k, dur: 2.6, gain: 0.1 * g, parts: [1, 2.02] }); S.burst(t, { dur: 0.012, f: 2400, q: 1.4, gain: 0.16 * g }); },
  wndLow(S, t, o = {}) { S.thump(t, { f0: 110, f1: 30, dur: 0.5, gain: 0.6 }); S.ring(t, { f: 98, dur: 1.8, gain: 0.16, parts: [1, 2, 3.01] }); },
});
