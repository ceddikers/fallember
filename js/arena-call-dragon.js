'use strict';
// TESS CALLS THE LAST DRAGON (docs/plan/86-arena.md 7.1; what you get for winning Iron). The move: at the end of js/arena-calls.js. What plays it: js/arena-call-kit.js. The dragon, its breath and its sounds: js/foes/ar-mantle-fx.js, -art.js and -hooks.js.
// One idea: she draws and it breathes in, and however long that was, that's how long it takes to come out. A short one, straight. A longer one, low along the floor so it comes up under them. And then it stands all the way up and takes the light with it.
//
//   cdrKeys         where its head is: [when, x, y (what its jaws hinge on), which way it looks (degrees, 0 to the right), how big]
//   cdrHead(S, T)   all of it at T: { x, y, a, k, op (how open), mx, my (the end of its mouth) }
//   M.out[i]        a breath that's been let go: { t, g }. It gets there at S.mem.h[i]
const CDR_A = { x: 226, y: 306 }, CDR_ASIDE = [{ x: 262, y: 286 }, { x: 188, y: 328 }], CDR_CO = [110, 200, 255], CDR_UP = 1.35, CDR_IN = [0.9, 1.2, 2.4];
const cdrK = (s, a, b) => clamp((s - a) / (b - a), 0, 1), cdrG = (S, i) => { const o = S.mem.out[i]; return o ? o.g : 1; };
function cdrKeys(S) {
  const [p0, p1, p2] = S.mem.p, [h0, h1, h2] = S.mem.h; return [
    [0, -30, 420, -62, 0.76], [CDR_UP, 0, 390, -66, 0.76], [CDR_UP + 0.7, 78, 176, -30, 0.76], [CDR_UP + 1.3, 70, 164, -8, 0.76], [p0 - 1.2, 72, 168, -4, 0.76], [p0 - 0.7, 74, 214, 2, 0.66], [p0, 58, 208, -3, 0.66], [h0 - 0.05, 72, 212, 2, 0.66], [h0 + 0.05, 62, 208, -3, 0.66], [h0 + 0.7, 66, 206, 0, 0.66],
    [p1 - 1.1, 66, 196, 6, 0.66], [p1, 54, 160, 14, 0.7], [h1 - 0.16, 66, 212, 24, 0.7], [h1 + 0.5, 62, 214, 20, 0.7], [p2 - 2.7, 64, 200, 0, 0.7], [p2 - 1.7, 76, 176, -16, 0.86], [p2, 60, 172, -24, 0.9], [h2 - 0.14, 84, 164, 8, 0.94], [h2 + 0.06, 68, 158, 6, 0.94], [h2 + 1.1, 72, 160, 8, 0.94], [h2 + 1.7, 72, 166, 12, 0.94], [S.len - 0.5, 66, 176, 18, 0.94],
  ];
}
function cdrHead(S, T) {
  const M = S.mem, L = M.keys, p = M.p, h = M.h; let i = 0; while (i < L.length - 2 && L[i + 1][0] <= T) i++; const A = L[i], B = L[i + 1], u = smooth(cdrK(T, A[0], B[0])), z = j => lerp(A[j], B[j], u), o = { x: z(1), y: z(2) + 1.6 * Math.sin(T * 2.1), a: z(3), k: z(4) };
  let op = 0.04; [0, 1, 2].forEach(j => { const d = CDR_IN[j], a = p[j] - d; if (T < a - 0.2 || T > h[j] + 1.5) return; const w = [0.8, 0.9, 1.15][j], q = T < p[j] ? lerp(0.06, w, smooth(cdrK(T, a, p[j]))) : T < h[j] - 0.1 ? lerp(w, 0.16, cdrK(T, p[j], h[j] - 0.1)) : T < h[j] + (j === 2 ? 1.1 : 0.34) ? lerp(0.16, w * 1.1, cdrK(T, h[j] - 0.1, h[j])) : lerp(w * 1.1, 0.04, smooth(cdrK(T, h[j] + (j === 2 ? 1.1 : 0.34), h[j] + (j === 2 ? 1.5 : 0.7)))); op = Math.max(op, q); });
  { const r = CDR_UP + 0.85, q = T > r && T < r + 0.9 ? 1.1 * smooth(cdrK(T, r, r + 0.16)) * (1 - smooth(cdrK(T, r + 0.6, r + 0.9))) : 0; op = Math.max(op, q); } o.op = op; const c = Math.cos((o.a + 5 * op) * D2R), s = Math.sin((o.a + 5 * op) * D2R); o.mx = o.x + 122 * o.k * c; o.my = o.y + 122 * o.k * s + 4; return o;
}
const cdrAl = (S, T) => (T < CDR_UP ? 0 : clamp((T - CDR_UP) / 0.2, 0, 1) * (1 - smooth(cdrK(T, S.len - 1.0, S.len - 0.45))));
// ================================================================ it. Out of the floor behind them, in one bend. (Its pictures: js/foes/ar-dragon.js)
// how much light there is in it: it comes up its neck while it breathes in, and it's all in its mouth when it lets go
const cdrLit = (S, T) => { let g = 0; [0, 1, 2].forEach(j => { const M = S.mem, a = M.p[j] - CDR_IN[j], w = [0.7, 0.8, 1][j], h = M.h[j]; if (T < a || T > h + 1.6) return; g = Math.max(g, w * (T < M.p[j] ? Math.pow(cdrK(T, a, M.p[j]), 0.8) : T < h ? 1 : 1 - smooth(cdrK(T, h + (j === 2 ? 1.1 : 0.2), h + (j === 2 ? 1.6 : 0.7))))); }); return g; };
// its wings: they come open before the last breath, they go back while it breathes in, and they come down with it
function cdrWing(S, T) {
  const p = S.mem.p[2], h = S.mem.h[2], a = p - 2.7; if (T < a || T > h + 2.3) return null; const op = 1.06 * cdrBack(cdrK(T, a, a + 0.62)) * (1 - smooth(cdrK(T, h + 1.5, h + 2.2))), hold = smooth(cdrK(T, a + 0.6, p)), z = T - h;
  return { op, rot: -10 * hold + (z > -0.16 ? 24 * smooth(cdrK(z, -0.16, 0.05)) : 0) * (1 - smooth(cdrK(z, 0.9, 1.7))) + (z > 0 && z < 1.3 ? 1.1 * Math.sin(T * 41) : 1.6 * Math.sin(T * 2.3)), g: Math.max(0, cdrLit(S, T) * 0.95) };
}
const cdrBack = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.3 * Math.pow(u - 1, 3) + 1.3 * Math.pow(u - 1, 2));
function cdrBody(q, T, S) {
  const al = cdrAl(S, T); if (al <= 0) return; const H = cdrHead(S, T), b = castAt({ x: H.x, y: H.y }, H.a + 180), n = b(20 * H.k), n2 = b(62 * H.k), sway = 6 * Math.sin(T * 1.3), g = cdrLit(S, T), W = cdrWing(S, T); q.save(); q.globalAlpha *= al;
  if (W) { const y = lerp(300, H.y + 90, 0.5); drgWing(q, -26, y - 6, { k: 0.8, op: W.op, rot: W.rot * 0.8 - 26, lf: 1, g: W.g * 0.7 }); drgWing(q, 26, y, { k: 1, op: W.op, rot: W.rot, g: W.g }); }
  const P = [[52 + 0.1 * H.x, 366], [16 + 0.2 * sway, 316], [-8 + sway, lerp(270, H.y + 40, 0.4)], [lerp(-14, n2.x, 0.45), lerp(H.y + 30, n2.y, 0.4)], [n2.x, n2.y], [n.x, n.y]];
  // (the light goes up its neck in lumps while it's filling)
  drgNeck(q, P, { w: u => lerp(52, 30, Math.pow(u, 0.8)) * H.k, g: u => (g <= 0 ? 0 : clamp(g * 1.5 - (1 - u) * 0.9, 0, 1) * (0.66 + 0.34 * Math.sin(u * 15 - T * 13))), lift: H.op });
  drgHead(q, H.x, H.y, { a: H.a, k: H.k, op: H.op, g, bite: H.bite }); q.restore();
  // smoke out of its nose, whenever it's shut
  if (H.op < 0.3 && al > 0.9) { const N = drgAt(H.x, H.y, H, -112, -13); for (let i = 0; i < 7; i++) { const h = j => hash2(i, j, 3661), z = ((T * 0.8 + h(1)) % 1 + 1) % 1, d = 5 + 26 * z, r = (H.a - 24 + 18 * (h(2) - 0.5)) * D2R; q.globalAlpha = 0.5 * (1 - z) * al; q.fillStyle = MTL_BM[z < 0.3 ? 4 : z < 0.6 ? 3 : 2]; const s = 1 + Math.round(3 * z); q.fillRect(Math.round(N.x + Math.cos(r) * d), Math.round(N.y + Math.sin(r) * d - 12 * z * z), s, s); } q.globalAlpha = 1; }
}
// the hole it comes out of: light under the floor
function cdrFloor(q, T, S) {
  if (T < 0.7) return; const M = S.mem, up = smooth(cdrK(T, 0.8, CDR_UP + 0.1)) * (1 - smooth(cdrK(T, S.len - 0.9, S.len - 0.3))); if (up > 0) { arxGlow(q, 20, 334, 100, '#1c8cf4', 0.55 * up, 0.3); for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 3601), z = (T * (0.5 + 0.7 * h(1)) + h(2)) % 1, x = -20 + 130 * h(3), y = 336 - 90 * z * h(4); q.fillStyle = MTL_BM[z < 0.4 ? 5 : z < 0.7 ? 4 : 3]; if (h(5) < up) q.fillRect(Math.round(x), Math.round(y), 1, z < 0.5 ? 3 : 2); } }
  // how far each breath has got: from their feet to its mouth, and back
  [0, 1, 2].forEach(j => { const a = M.p[j] - CDR_IN[j], b = M.p[j], c = b, e = M.h[j]; if (T < a || T >= e) return; const R = T < b ? { f: cdrK(T, a, b), in: 1 } : { f: 1 - cdrK(T, c, e), in: 0 }, g = M.g; mtlStrip(q, g.x - 6, 150, R, T, { y: Math.min(326, g.y + 8), k: [1, 1, 1.4][j], al: clamp((T - a) / 0.08, 0, 1) * (T > b && !(cdrG(S, j) > 0) ? 0.35 : 1) }); });
  // what the last one leaves: a road of blue glass
  const o = M.out[2]; if (o && o.g && T > M.h[2]) { const w = 460 * cdrK(T, M.h[2], M.h[2] + 0.1), k = 1 - smooth(cdrK(T, S.len - 1.1, S.len - 0.5)), hot = 1 - cdrK(T, M.h[2] + 1.0, M.h[2] + 2.2); for (let x = 0; x < w; x += 2) for (let y = -9; y < 12; y++) { const n = arN(x / 13, y / 3, 3611), e = 1 - Math.abs(y - 1) / (10 + 3 * arN(x / 17, 2, 3612)); if (e <= 0 || hash2(x, y, 3613) > k * 1.05) continue; const v = 0.4 + 2.2 * n * e + 3.4 * hot * e * n + (n > 0.72 ? 1 : 0); q.fillStyle = MTL_BM[clamp(Math.floor(v + bayer(x & 7, y & 7) * 0.8), 0, 6)]; q.fillRect(190 + x, Math.round(M.g.y + 4 + y), 2, 1); } }
}
// ================================================================ the breath
function cdrBreath(q, T, S) {
  const M = S.mem, H = cdrHead(S, T), g = M.g; [0, 1, 2].forEach(j => {
    const o = M.out[j], h = M.h[j], z = T - h, LL = [0.5, 0.62, 1.5][j]; if (!o || z < -0.13 || z > LL) return; const thin = !o.g, w = thin ? 3 : 1, hd = z < 0 ? cdrK(z, -0.13, 0) : 1, off = cdrK(z, LL - (j === 2 ? 0.4 : 0.34), LL), m = j === 2 ? 1 : 0, far = j === 2 ? 700 : g.x + 80;
    const P = j === 1 ? [[H.mx - 8, H.my], [lerp(H.mx, g.x, 0.3), g.y + 8], [g.x - 66, g.y + 9], [g.x - 8, g.y - 2], [g.x + 22, g.y - 60], [g.x + 14, g.y - 132]] : [[H.mx - 8, H.my], [lerp(H.mx, far, 0.33), lerp(H.my, g.y - 26, 0.5)], [lerp(H.mx, far, 0.66), lerp(H.my, g.y - 26, 0.86)], [far, g.y - (j === 2 ? 20 : 26)]];
    const W = thin ? w : [17, 19, 54 + 3 * Math.sin(T * 47)][j] * (0.7 + 0.3 * o.g); if (!thin) arxGlow(q, g.x, g.y - 24, j === 2 ? 132 : 72, '#1c8cf4', 0.5 * (1 - off), j === 2 ? 0.6 : 1); mtlStream(q, P, { u0: off * 0.94, u1: Math.pow(hd, 1.2), t: T, v: j === 2 ? 900 : 560, tip: j === 2 && z < LL - 0.4 ? 0 : 34, tail: 16, w: u => W * (0.24 + 0.76 * Math.pow(Math.min(1, u * 2.2), 0.6)) * (1 - 0.5 * off) }); void m;
  });
}
// everything in the air goes to its mouth while it's breathing in
function cdrAir(q, T, S) {
  const M = S.mem, H = cdrHead(S, T); [0, 1, 2].forEach(j => { const a = M.p[j] - CDR_IN[j], b = M.p[j]; if (T >= a && T < b) mtlPull(q, H.mx, H.my, clamp((T - a) / 0.15, 0, 1) * (j === 2 ? 1 : 0.9), T, [26, 34, 70][j], { a: 0, sp: j === 2 ? 170 : 120, r: [260, 300, 470][j], sd: 3621 + j }); if (T >= b && T < M.h[j]) { const u = cdrK(T, b, M.h[j]); mtlOrb(q, lerp(H.x, H.mx, 0.72), lerp(H.y, H.my, 0.72), lerp([7, 9, 17][j], [3, 4, 7][j], u), u, T); } });
}
const CDR_TO = ['#080c18', '#18243c', '#485c7c', '#a4b8d0'];
function cdrFront(q, T, S) {
  const M = S.mem, J = S.J; [0, 1, 2].forEach(j => { const z = T - M.h[j], o = M.out[j]; if (!o || !o.g || z < 0 || z > 1.1) return; J.each((i, L) => { const e = J.at(i, Math.min(T, M.h[j] + (j === 2 ? 1 : 0))); arxSparks(q, e.x, j === 1 ? L.y - 4 : e.cy, z, [12, 14, 20][j], 3631 + j * 7 + i, { a: j === 1 ? -90 : 0, sp: j === 1 ? 120 : 150, v: [220, 240, 320][j], len: 0.6, cols: MTL_SPK }); if (j) arxPuffs(q, e.x, L.y, z, j === 1 ? 7 : 5, 3641 + i, { v: 120, up: 14, r: 8, len: 0.8, C: CDR_TO }); }); });
}
// ================================================================ what the enemies go through
function cdrPlan(S) {
  const J = S.J, [h0, h1, h2] = S.mem.h, p = S.mem.p, n = J.n; J.each((i, L) => {
    const d = 0.012 * i, sd = i % 2 ? -1 : 1, c = i - (n - 1) / 2, g = [0, 1, 2].map(k => cdrG(S, k));
    J.go(i, h0 + d, { x: L.x + 8 + 46 * g[0], up: 3 + 22 * g[0], t: 0.18, spin: 50 * g[0] }); J.home(i, h0 + 1.2, 0.5); J.up(i, h1 + 0.04 + d, { t: 0.56, h: 34 + 108 * g[1] + 14 * (i % 3), dx: 12 * c + 8, spin: 300 * sd * (0.3 + 0.7 * g[1]) }); J.home(i, h1 + 2.0, 0.5);
    const far = 14 + 112 * g[2]; J.carry(i, h2 + 0.01, T => { const z = T - h2, k = 1 - Math.exp(-z * 2.7); return { x: L.x + far * k * (1 - 0.09 * c), y: L.y, up: (5 + 24 * g[2]) * Math.min(1, z / 0.1) + 2.4 * Math.sin(z * 34 + i * 2), roll: -58 * sd * g[2] * k + 5 * Math.sin(z * 21 + i), air: true, hurt: 1 }; });
    J.go(i, S.L[6], { x: L.x + 24 + 44 * g[2], up: 0, t: 0.16, ease: 'in', then: 'bounce', spin: 50 * sd }); J.home(i, S.L[6] + 0.9, 0.5); void p;
  });
}
ArCallKit.add('callDragon', {
  who: 'archer', need: [], exit: 2.0, bars: 0.66, count: 'DRAW', lamps: [0.3, 0.6],
  start(S) {
    const M = S.mem, L = S.L, J = S.J, m = J.mid(0); M.p = [L[0], L[2], L[4]]; M.h = [L[1], L[3], L[5]]; M.out = []; M.g = { x: clamp(m[0], 400, 520), y: Math.round(clamp(m[1], 268, 304)) }; M.keys = cdrKeys(S); M.home = {}; for (const u of S.F.living('hero')) M.home[u.kind] = { x: u.x, y: u.y };
    M.aside = S.F.living('hero').filter(u => u.kind !== 'archer').sort((a, b) => a.y - b.y).map(u => u.kind); M.y0 = Math.min(280, ...J.L.map(o => o.y), ...Object.values(M.home).map(o => o.y)) - 1; mtlTex(); { const zs = new Set(); let was = M.keys[0][4]; for (const K of M.keys) { for (let i = 0; i <= 8; i++) zs.add(drgZ(lerp(was, K[4], i / 8))); was = K[4]; } drgWarm([...zs].filter(z => z < 1), true); DRG_TODO.push(['wing', 0.8], ['wingG', 0.8]); }          // (its sizes, made while she jumps)
  },
  foes(S) { cdrPlan(S); },
  tick(S, T) {          // she lets go. Never, or far too soon: next to nothing comes out
    drgStep(); const M = S.mem; [0, 1, 2].forEach(j => { if (M.out[j]) return; const b = S.a.blows[j * 2], g = b.grade; if (!g && b.pressT == null) return; const ok = b.pressT != null && (g === 'clean' || g === 'good'); if (T < M.p[j] - 0.06) return; if (!g) return; M.out[j] = { t: T, g: ok ? (g === 'clean' ? 1 : 0.8) : 0 }; Sfx.play('mtlTurnS', 0, { big: j === 2 ? 1 : 0, i: j }); Sfx.play('mtlOutS', 0, { d: Math.max(0.2, M.h[j] - T), i: j, big: j === 2 ? 1 : 0 }); cdrPlan(S); });
  },
  land(S, e) { const j = [null, 0, null, 1, null, 2, 3][e.blow.i], k = [0, 1, 2, 2][j]; if (j == null || !cdrG(S, k)) return; Sfx.play(j === 2 ? 'mtlBigHitS' : 'mtlFireHitS', 0, j === 3 ? 0.8 : 1); },
  // she's down in front of it, beside its mouth. The others get out of the way
  pos(v, T, S) {
    const M = S.mem, u = v.u, h = M.home[u.kind]; if (!h) return null; const go = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), end = smooth(cdrK(T, S.len - 0.55, S.len - 0.13)), hop = Math.sin(Math.PI * end);
    if (u.kind === 'archer') { const k = cdrK(T, 0.42, 0.76), o = go(go(h, CDR_A, smooth(k)), h, end), z = T - M.h[2], kick = M.out[2] && M.out[2].g && z > 0 ? -7 * Math.min(1, z / 0.06) * Math.exp(-Math.max(0, z - 1) * 4) : 0; return { x: Math.round(o.x + kick), y: Math.round(o.y), up: Math.round(12 * Math.sin(Math.PI * k) + 10 * hop), flip: null }; }
    const A = CDR_ASIDE[M.aside.indexOf(u.kind) ? 1 : 0], k = cdrK(T, 0.62, 1.06), o = go(go(h, A, smooth(k)), h, end); return T < 0.62 ? null : { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(14 * Math.sin(Math.PI * k) + 12 * hop), flip: null };
  },
  cam(S) { const h = S.hero, [p0, p1, p2] = S.mem.p, [h0, h1, h2] = S.mem.h; return [[0, 320, 180, 1], [0.4, h.x + 20, h.y - 34, 1.8], [0.9, 230, 282, 1.66], [CDR_UP - 0.1, 200, 262, 1.5], [CDR_UP + 0.6, 214, 190, 1.08], [CDR_UP + 1.6, 214, 188, 1.1], [p0 - 1.1, 214, 196, 1.16], [p0 - 0.4, 236, 226, 1.3], [p0, 240, 224, 1.28], [h0 - 0.1, 320, 186, 1.02], [h0 + 0.04, 346, 194, 1.09], [h0 + 0.8, 322, 182, 1.02], [p1 - 1.0, 236, 214, 1.26], [p1, 234, 210, 1.24], [h1 - 0.1, 326, 186, 1.02], [h1 + 0.06, 346, 176, 1.12], [h1 + 0.8, 326, 180, 1.02], [p2 - 2.5, 300, 180, 1.02], [p2 - 1.8, 230, 194, 1.1], [p2 - 0.3, 214, 192, 1.14], [p2 + 0.3, 232, 188, 1.1], [h2 - 0.2, 320, 180, 1], [h2, 320, 180, 1], [h2 + 0.06, 330, 184, 1.05], [h2 + 1.1, 324, 180, 1], [S.len - 0.9, 320, 180, 1.02], [S.len - 0.2, 320, 180, 1]]; },
  dark(S) { const [p0, , p2] = S.mem.p, h2 = S.mem.h[2]; void p0; return [[0, 0], [0.5, 0.3], [CDR_UP, 0.62], [p2 - 2.4, 0.64], [p2 - 0.1, 0.93], [h2 - 0.02, 0.94], [h2 + 0.04, 0.6], [h2 + 1.4, 0.66], [S.len - 0.8, 0.6], [S.len - 0.2, 0]]; },
  lit(T, x, S) { const on = smooth(cdrK(T, 0.6, 1.6)) * (1 - smooth(cdrK(T, S.len - 0.7, S.len - 0.2))), h2 = S.mem.h[2], b = S.mem.out[2] && S.mem.out[2].g && T > h2 && T < h2 + 1.2 ? 1 : 0; return on > 0 ? { shade: (0.3 - 0.2 * b) * on, rimL: (0.36 + 0.4 * b) * on, rimR: 0.14 * on } : null; },
  floor: cdrFloor, front: cdrFront,
  mid: [{ y: (T, S) => S.mem.y0 - 0.4, draw: cdrBody }, { y: (T, S) => S.mem.y0 - 0.2, draw(q, T, S) { cdrBreath(q, T, S); cdrAir(q, T, S); } }],
  snd(S) { const M = S.mem, L = [[0.42, 'whoosh'], [0.9, 'mtlHoodS'], [CDR_UP - 0.05, 'mtlRiseS'], [CDR_UP + 0.85, 'mtlRoarS'], [M.p[2] - 2.6, 'mtlFlapS', { lo: 1 }]]; [0, 1, 2].forEach(j => { L.push([M.p[j] - CDR_IN[j], 'mtlInS', { d: CDR_IN[j], i: j, big: j === 2 ? 1 : 0 }], [M.p[j] - CDR_IN[j], 'mtlGrowlS', { d: CDR_IN[j] }]); L.push([M.h[j] - 0.1, j === 2 ? 'mtlBeamS' : 'mtlShootS', { L: 1.3 }]); }); L.push([M.p[2] + 0.3, () => { if (typeof sfkHush === 'function') sfkHush(S.F, S.t0 + M.p[2] + 0.3, S.t0 + M.h[2] - 0.04, 0.2); }], [S.len - 1.0, 'mtlSighS']); return L; },
  shakes(S) { const [h0, h1, h2] = S.mem.h; return [[CDR_UP, 5, 0.7], [CDR_UP + 0.9, 3.4, 0.6], [h0, 6, 0.3], [h1, 9, 0.42], [S.mem.p[2] - 0.6, 1.6, 0.6], [h2, 13, 1.1], [S.L[6], 7, 0.4]]; },
  lights(S) { const [h0, h1, h2] = S.mem.h, g = S.mem.g; return [[CDR_UP, 40, 300, 180, CDR_CO, 0.4, 0.7], [h0, g.x, g.y - 24, 130, CDR_CO, 0.4, 0.3], [h1, g.x, g.y - 30, 160, CDR_CO, 0.42, 0.4], [h2, g.x - 40, g.y - 24, 330, CDR_CO, 0.5, 1.2]]; },
  stops(S) { const [h0, h1, h2] = S.mem.h; return [[h0, 0.05], [h1, 0.06], [h2 + 0.03, 0.12]]; },
  neg(S) { return [[S.mem.h[2], 0.04]]; },
});
