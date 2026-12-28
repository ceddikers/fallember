'use strict';
// SIMON CALLS THE GLASS ANGEL (docs/plan/86-arena.md 7.1; what you get for winning Light). The move: at the end of js/arena-calls.js. What plays it: js/arena-call-kit.js. Her window, the lights and what comes out of them: js/foes/ar-lancet-fx.js and -up.js, her sounds and what a hit leaves: ar-lancet-hooks.js. Names start with clc.
// One idea: her window stands up behind them, and a light goes from pane to pane till it's in the middle. Then something comes out of there, and it's here as he thrusts. An eagle, the lion, the bull, another eagle, the serpent. After that all of it lights up, a pane at a time, the light picks them up in front of it, and he goes through them into the middle pane himself.
//
//   clcAt(S, i, T)   where an animal is: like lncAt, but from this window to these enemies        S.mem.g  the middle of them on the floor, S.mem.wx how far along the window stands
//   S.mem.hit[i]     how good each key was (0: missed, and the animal goes past)
const CLC_K = ['eagle', 'lion', 'bull', 'eagle', 'serp'], CLC_B = [0.32, 0.34, 0.62, 0.62, 0.42], CLC_N = [5, 4, 4, 3, 3], CLC_S = 0.24, CLC_UP = 1.15, CLC_ST = 2.5, CLC_FILL = 3.1, CLC_SZ = { eagle: 0.94, lion: 1, bull: 1, serp: 1 }, CLC_A = { x: 212, y: 290 };
const clcG = (S, i) => (S.mem.hit[i] == null ? 1 : S.mem.hit[i]), clcOut = (S, i) => S.mem.p[i] - CLC_B[i];
// ================================================================ the window: up out of the floor behind them, and it stands there
function clcShift(q, S, f) { q.save(); q.translate(S.mem.wx - LNC_BW.x, 0); try { f(); } finally { q.restore(); } }
// the places a light goes on its way in: from the outside, and never the same way twice
const clcWay = (S, i) => { const W = S.mem.way, v = [11, 2, 14, 6, 9][i]; return W[i] || (W[i] = lncWalk({ n: CLC_N[i], v, c: [1], k: CLC_K[i] }, true).slice(0, -1)); };
function clcWindow(q, T, S) {
  const M = S.mem, E = M.p[5], z = T - E; if (T < CLC_UP || z > 1.9) return; const img = lncBig(), k = lncK(T, CLC_UP, CLC_ST), beat = Math.exp(-((T * 1.9) % 1) * 5);
  clcShift(q, S, () => {
    if (k < 1) { const j = smooth(k), f = lncTiltMix(LNC_TF, LNC_TB, j, Math.pow(j, 0.9), 1 - Math.pow(1 - j, 1.3)); f.x = Math.round(1.5 * Math.sin(T * 64)); q.save(); q.globalAlpha *= lncK(T, CLC_UP, CLC_UP + 0.24); lncTilt(q, img, f); q.restore(); return; }
    if (z >= 0.36) { lncWinBreak(q, z - 0.36); return; } q.drawImage(img, LNC_BW.x - LNC_BR2, LNC_BW.y - LNC_BR2 + Math.round(3 * Math.exp(-(T - CLC_ST) * 9) * Math.sin((T - CLC_ST) * 50)));
    if (T < E - CLC_FILL) lncPane(q, 'big', 0, 'v', 0.24 + 0.3 * beat, 0.4);
    CLC_K.forEach((n, i) => { const W = clcWay(S, i), o = clcOut(S, i), H = LNC_HU[n]; W.forEach((w, j) => { const g = T - (o - (W.length - 1 - j) * CLC_S); if (g < 0 || g > 1.1) return; const mid = j === W.length - 1; lncPane(q, 'big', w.id, g < 0.05 ? 'y' : H, 1 - lncK(g, mid ? 0.5 : 0.22, mid ? 1 : 0.7), g < 0.2 ? 0.8 : 0.3); if (!mid && g < CLC_S) { const b = W[j + 1], e = smooth(g / CLC_S), x = lerp(w.x, b.x, e), y = lerp(w.y, b.y, e); lncPx(q, x - 1, y - 1, 3, 3, '#ffffff'); arxGlow(q, x, y, 16, LNC_GL[H], 0.7); } }); });
    const fs = CLC_FILL / 37; if (T >= E - CLC_FILL) { const m = Math.min(36, Math.floor((T - E + CLC_FILL) / fs + 1e-6)); for (let i = 0; i <= m; i++) { const id = LNC_FL[i], g = T - (E - CLC_FILL + i * fs), H = ['b', 'v', 'r', 'y', 'g'][lnwHue(id, 1)]; lncPane(q, 'big', id, g < 0.05 ? 'y' : id ? H : 'y', 1, i === m || !id ? 0.6 : i % 4 ? 0 : 0.14); } lncGiantIn(q, LNC_ULT.last + z); if (m < 36) { const o = lnwAt(LNC_FL[m] >> 5, LNC_FL[m] & 31); arxGlow(q, LNC_BW.x + (o.x - LNW_X) * LNC_BW.k, LNC_BW.y + (o.y - LNW_Y) * LNC_BW.k, 30, '#fff0c0', 0.8); } }
    if (z > 0.02) lncCracks(q, LNC_BW.x, LNC_BW.y, 160 * easeOut(lncK(z, 0.02, 0.26)), 24, 1961, 1);
  });
}
// what falls out of it onto the floor: its colors, in rows
function clcFloor(q, T, S) {
  const M = S.mem, E = M.p[5], z = T - E, on = lncIn(T, CLC_ST - 0.3, CLC_ST + 0.4) * (1 - lncK(z, 0.3, 0.9)); if (T > CLC_UP && T < CLC_ST + 0.5) arxGlow(q, M.wx, 300, 150, '#7c4cf0', 0.4 * lncIn(T, CLC_UP - 0.2, CLC_UP + 0.3) * (1 - lncK(T, CLC_ST, CLC_ST + 0.5)), 0.3);
  if (on > 0.02) { const full = lncK(T, E - CLC_FILL, E), y0 = 250, H = 92, C = ['b', 'v', 'r', 'y', 'g']; for (let y = 0; y < H; y += 2) { const v = y / H, w = 116 + 64 * v; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = M.wx + (u * 2 - 1) * w, d = w / 9, row = Math.floor(v * 5), h = hash2(i, row, 1963), lit = h < full * 1.05 ? 1 : 0.22; if ((y + 2) % 18 < 2) continue; q.fillStyle = LNC_GL[C[Math.floor(h * 97) % 5]]; q.globalAlpha = Math.max(0, on * lit * 0.34 * (1 - Math.abs(u - 0.5) * 1.1)); q.fillRect(Math.round(x - d + 2), y0 + y, Math.round(2 * d - 4), 2); } } q.globalAlpha = 1; }
  if (z > 0.4) for (let i = 0; i < 80; i++) { const h = k => hash2(i, k, 1965), a = lncK(z, 0.6 + 0.5 * h(1), 0.8 + 0.5 * h(1)) * (1 - lncK(T, S.len - 0.9, S.len - 0.3)); if (a <= 0) continue; q.globalAlpha = a * (0.6 + 0.4 * Math.sin(T * 5 + i)); lncPx(q, M.wx - 200 + 380 * h(2), 238 + 96 * h(3), 2 + 2 * h(4), 1 + h(5), LNC_BITS[i % 5]); } q.globalAlpha = 1;
}
// ================================================================ what comes out of the middle
function clcAt(S, i, T) {
  const M = S.mem, k0 = CLC_K[i], b = CLC_B[i], t1 = M.p[i], z = T - t1, k = lncK(T, t1 - b, t1), g = M.g, O = { x: M.wx, y: LNC_BW.y }, K = CLC_SZ[k0]; if (k0 === 'serp' || T < t1 - b) return null; const by = g.y - 26 - (i === 3 ? 20 : 0);
  if (i === 0) { const E = { x: g.x + 6, y: by - 6 }, C = { x: O.x + 150, y: 40 }, e = Math.pow(k, 1.5), q = lncBend(O, C, E, e); return { n: k > 0.35 ? 'eagle2' : 'eagle', x: q.x - (z > 0 ? 460 * z : 0), y: q.y - (z > 0 ? 40 * z + 500 * z * z : 0), k: lerp(0.16, K, Math.pow(k, 1.25)), rot: z > 0 ? -34 + 130 * z : -lerp(-20, 34, k), fx: 1, z, far: k < 0.7 }; }
  if (i === 1) { const E = { x: g.x + 14, y: g.y + 2 + LNC_CY.lion2 * K }, C = { x: O.x + 40, y: 14 }, e = Math.pow(k, 1.4), q = lncBend(O, C, E, e); return { n: k < 0.94 ? 'lion' : 'lion2', x: q.x, y: q.y, k: lerp(0.16, K, Math.pow(k, 1.2)), rot: k < 0.94 ? -lerp(-24, 34, k) : 10 * Math.exp(-Math.max(0, z) * 10), fx: 1, sh: k > 0.6 ? 1 : 0, z, far: k < 0.7 }; }
  const L = { x: g.x - 172, y: g.y + 2 + LNC_CY.bull * K };
  if (i === 2) { const j = lncK(T, t1 - b, t1 - 0.26), r = lncK(T, t1 - 0.26, t1), E = { x: g.x - 34 }, st = (T - t1 + 0.26) * 5.2; if (j < 1) { const e = Math.pow(j, 1.3), q = lncBend(O, { x: O.x - 130, y: 34 }, L, e); return { n: 'bull', x: q.x, y: q.y, k: lerp(0.16, K, Math.pow(j, 1.2)), rot: -lerp(-16, 26, j) * -1 * (j > 0.86 ? 1 - lncK(j, 0.86, 1) : 1), fx: -1, sh: j > 0.7 ? 1 : 0, z: -1, far: j < 0.6 }; } return { n: Math.floor(st) & 1 ? 'bull2' : 'bull', x: z > 0 ? E.x + 420 * z : lerp(L.x, E.x, Math.pow(r, 1.3)), y: L.y - 5 * Math.abs(Math.sin(st * Math.PI)), k: K, rot: -4 * Math.cos(st * Math.PI), fx: -1, sh: 1, z }; }
  // the second eagle: down past them on the left, and up through them
  const j = lncK(T, t1 - b, t1 - 0.2), r = lncK(T, t1 - 0.2, t1), D = { x: g.x - 150, y: g.y - 20 }, U = { x: g.x - 4, y: by - 22 }; if (j < 1) { const e = Math.pow(j, 1.2), q = lncBend(O, { x: O.x - 190, y: 60 }, D, e); return { n: j > 0.35 ? 'eagle2' : 'eagle', x: q.x, y: q.y, k: lerp(0.16, K, j), rot: j < 0.75 ? -lerp(-10, 60, j / 0.75) : -lerp(60, 100, (j - 0.75) / 0.25), fx: j < 0.75 ? 1 : 1, z: -1, far: j < 0.6 }; }
  return { n: 'eagle', x: lerp(D.x, U.x, r) + (z > 0 ? 300 * z : 0), y: lerp(D.y, U.y, r * r) - (z > 0 ? 420 * z : 0), k: K, rot: -lerp(8, 52, r), fx: -1, z };
}
// the serpent: round the panes and into the middle, out of it, and round and round all of them. f: 1 behind them, 2 in front
function clcCoil(S) {
  const M = S.mem; if (M.coil) return M.coil; const L = [], g = M.g, O = { x: M.wx, y: LNC_BW.y }, RR = [128, 82, 42, 0], n = 26, rx = M.rx; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const u = i / n, a = -2.2 + TAU * 0.86 * (j + u), r = lerp(RR[j], RR[j + 1], Math.pow(u, 3)); L.push({ x: O.x + Math.cos(a) * r, y: O.y + Math.sin(a) * r, k: lerp(0.86, 0.6, (j + u) / 3), f: 1 }); } const cut = L.length, J = { x: g.x - rx - 50, y: g.y - 40 }; for (let i = 0; i <= 14; i++) { const u = i / 14, p = lncBend(O, { x: J.x, y: 90 }, J, u); L.push({ x: p.x, y: p.y, k: lerp(0.56, 1.1, u), f: 1 }); }
  for (let i = 1; i <= 60; i++) { const u = i / 60, a = Math.PI - u * 2.4 * TAU, x = lerp(rx + 50, rx, Math.sqrt(u)), y = lerp(24, 13, Math.sqrt(u)); L.push({ x: g.x + Math.cos(a) * x, y: lerp(g.y - 40, g.y - 4, Math.min(1, u * 3)) + Math.sin(a) * y - 52 * Math.max(0, u - 0.3), k: 1.1, f: Math.sin(a) > 0 ? 2 : 1 }); }
  const mk = keep => { const O2 = lncPath(L.map(p => Object.assign({}, p, { f: keep === 1 && p.f === 2 ? 9 : keep === 2 && p.f === 1 ? 9 : p.f }))), c = O2.D[cut], t1 = M.p[4], b = CLC_B[4]; O2.cut = 0; O2.len = 620; O2.head = t => (t < t1 - b ? c * lncK(t, t1 - 4 * b, t1 - b) : lerp(c, O2.T, Math.pow(lncK(t, t1 - b, t1), 1.15))); return O2; };
  return (M.coil = [mk(1), mk(2)]);
}
function clcBeasts(q, T, S, far) {
  const M = S.mem; for (let i = 0; i < 4; i++) { const p = clcAt(S, i, T), z = T - M.p[i], br = [0.36, 0.22, 0.26, 0.3][i]; if (!p || z > 1.5) continue; if (z > br) { if (far) continue; const b = clcAt(S, i, M.p[i] + br - 0.001); b.clip = null; lncShards(q, b, z - br, i + 21, [-160, 0, 190, 130][i], [-60, 0, 0, -170][i]); continue; } if (!!p.far === far) lncPut(q, p, LNC_HU[CLC_K[i]], T); }
  const z = T - M.p[4]; if (T > M.p[4] - 4 * CLC_B[4] && z < 1.3) lncSnake(q, { T: M.p[4], b: CLC_B[4], ring: 1 }, T, clcCoil(S)[far ? 0 : 1]);
}
// ================================================================ the last one: she comes out behind him, as tall as the window
function clcGiant(q, T, S) {
  const M = S.mem, z = T - M.p[5]; if (z < -0.17 || z > 1.7) return; clcShift(q, S, () => { if (z >= 0.36) return lncGiant(q, z); const D = lncArt('giant'); if (!D) return; const k = lncK(z, -0.16, 0), sc = z < 0 ? lerp(0.6, 1, Math.pow(k, 1.6)) : 1, Z = arxSized(D, sc), sh = z > 0 ? Math.round(4 * Math.exp(-z * 14) * Math.sin(z * 70)) : 0; q.drawImage(Z.c, Math.round(LNC_BW.x - Z.ox), Math.round(LNC_BW.y - Z.oy + 8 * k) + sh); if (z > 0.05 && clcG(S, 5)) lncCracks(q, M.aim.x - M.wx + LNC_BW.x, M.aim.y, 200 * easeOut(lncK(z, 0.05, 0.3)), 24, 1931, 1); });
}
function clcFront(q, T, S) {
  const M = S.mem, E = M.p[5], z = T - E, J = S.J, m = M.aim; for (let i = 0; i < 9; i++) { arxPuffs(q, M.wx - 170 + i * 42, 292, T - CLC_UP - 0.1, 5, 1967 + i, { v: 90, up: 24, r: 12, len: 1.1, C: LNC_DUST }); arxPuffs(q, M.wx - 130 + i * 33, 290, T - CLC_ST, 4, 1977 + i, { v: 120, up: 10, r: 11, len: 0.7, C: LNC_DUST }); }
  CLC_K.forEach((k, i) => { const y = T - M.p[i], o = clcOut(S, i); arxSparks(q, M.wx, LNC_BW.y, T - o, 14, 1987 + i, { v: 130, g: 180, len: 0.45, w: 4, cols: LNC_BK[k] }); if (y < 0 || y > 0.9 || !clcG(S, i)) return; J.each((n, L) => { const e = J.at(n, M.p[i]); arxSparks(q, e.x, e.cy, y, 14, 1991 + i * 7 + n, { a: [180, 90, 0, -70, -90][i], sp: 90, v: 230, g: 300, len: 0.6, w: 5, cols: LNC_BK[k] }); if (i === 1 || i === 2) arxPuffs(q, e.x, L.y, y, 5, 2001 + n, { v: 130, up: 14, r: 8, len: 0.7, C: LNC_DUST }); }); });
  // the light in his blade: a little more of it with every pane
  if (T > E - CLC_FILL && z < 0) { const n = Math.floor(37 * lncK(T, E - CLC_FILL, E)), p = S.hero && S.hero.x != null ? S.hero : CLC_A, v = View.of(S.a.actor), x = (v ? v.x : p.x) + 12, y = (v ? v.y : p.y) - 24; arxGlow(q, x, y, 12 + n * 0.6, LNC_GL['bvryg'[n % 5]], 0.3 + 0.012 * n); for (let i = 0; i < 12; i++) { const h = k => hash2(i, k, 2011), u = (T * (0.8 + 0.6 * h(1)) + h(2)) % 1, a = TAU * h(3), r = 60 * (1 - u) * (1 - u); if (h(4) * 37 < n) lncPx(q, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 1 + (u < 0.6 ? 1 : 0), 1 + (u < 0.6 ? 1 : 0), LNC_BITS[i % 5]); } }
  if (z > -0.13 && z < 0.5 && clcG(S, 5)) { const a = { x: CLC_A.x + 20, y: CLC_A.y - 24 }, u0 = lncK(z, 0.06, 0.42), u1 = lncK(z, -0.13, 0.03), b = { x: m.x + 118, y: m.y - 34 }; for (let i = 0; i < 90; i++) { const u = lerp(u0, u1, i / 89), w = 9 * Math.sin(Math.PI * i / 89) * (1 - u0) * (u1 > 0.98 ? 1 : 0.8), x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) - 16 * Math.sin(Math.PI * u); lncPx(q, x - 2, y - w - 1, 4, 2 * w + 2, '#0a0710'); } for (const [k, c] of [[1, '#c01c38'], [0.66, '#ffb830'], [0.32, '#ffffff']]) for (let i = 0; i < 90; i++) { const u = lerp(u0, u1, i / 89), w = 9 * k * Math.sin(Math.PI * i / 89) * (1 - u0), x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) - 16 * Math.sin(Math.PI * u); if (w > 0.4) lncPx(q, x - 2, y - w, 4, 2 * w, c); } }
  if (z > 0) { arxSparks(q, m.x, m.y, z, 70, 2021, { v: 400, g: 380, len: 1, w: 6, cols: LNC_BITS }); if (z < 0.16) lncGo(q, 0.15 * (1 - z / 0.16), () => { q.fillStyle = '#ffffff'; q.fillRect(-10, -10, AW + 20, AH + 20); }); lncRain(q, (z - 0.5) * 1.15); }
}
// ================================================================ what the enemies go through
function clcPlan(S) {
  const J = S.J, M = S.mem, p = M.p, G = i => clcG(S, i), n = J.n, E = p[5], lift = Math.max(40, M.g.y - 26 - LNC_BW.y - 6); J.each((i, L) => {
    const d = 0.016 * i, sd = i % 2 ? 1 : -1, c = i - (n - 1) / 2;
    J.go(i, p[0] + d, { x: L.x - 8 - 16 * G(0), up: 6 + 22 * G(0), t: 0.16, spin: -46 * G(0) }); J.go(i, p[1], { x: L.x - 4, y: L.y, up: 0, t: 0.07, ease: 'in', then: 'bounce', spin: 60 * sd * G(1) }); J.home(i, p[1] + 0.72, 0.36);
    J.up(i, p[2] + d, { t: 0.5, h: 34 + 62 * G(2) + 8 * (i % 3), dx: 24 * G(2), spin: 260 * G(2) }); J.up(i, p[3] + d, { t: 0.62, h: 50 + 74 * G(3) + 10 * (i % 3), dx: -10, spin: -320 * G(3) });
    const X = M.g.x + c * 19; if (G(4)) { J.go(i, p[4] - 0.02, { x: X, y: lerp(L.y, M.g.y, 0.6), up: 22, t: 0.08, ease: 'in', spin: 0, then: 'hang' }); const r0 = J.at(i, p[4] + 0.1).roll; J.carry(i, p[4] + 0.1, T => { const z = T - p[4]; return { x: X + (z < 0.3 ? 1.6 * Math.sin(z * 90 + i) : 0), y: lerp(L.y, M.g.y, 0.6), up: 22 + 8 * lncK(z, 0.3, 0.5), roll: r0 + 6 * Math.sin(z * 30 + i * 2) * Math.exp(-z * 5), air: true, hurt: 1 }; }); }
    const k0 = E - CLC_FILL + 0.2, a = J.at(i, k0); J.carry(i, k0, T => { const u = lncIn(T, k0, E - 0.9), s = T - k0; return { x: lerp(a.x, M.wx + c * 42, u) + 2 * Math.sin(s * 1.7 + i * 2) * u, y: lerp(a.y, M.g.y, 0.6), up: lerp(a.up, lift + 9 * (Math.abs(c) % 2 ? -1 : 1) * (n > 1 ? 1 : 0), u) + 3 * Math.sin(s * 2.1 + i) * u, roll: lerp(a.roll, Math.round(a.roll / 360) * 360 + 12 * sd, u) + 5 * Math.sin(s * 1.3 + i * 1.9), air: true, hurt: 1 }; });
    if (G(5)) { J.go(i, E, { x: M.wx + c * 50 + 14, up: lift + 20 - 6 * Math.abs(c), t: 0.34, ease: 'out', spin: 130 * sd, then: 'hang' }); J.go(i, E + 0.37 + 0.03 * i, { x: M.wx + c * 46 + 6, y: L.y, up: 0, t: 0.24, ease: 'in', then: 'bounce', spin: 90 * sd }); } J.home(i, E + 1.95, 0.5);
  });
  { let x = 0, y = 0; J.each(i => { const o = J.at(i, E); x += o.x; y += o.cy; }); M.aim = n ? { x: x / n, y: y / n } : { x: M.wx, y: LNC_BW.y }; }
}
ArCallKit.add('callLancet', {
  who: 'duelist', need: [], exit: 2.0, bars: 0.66, count: 'KEY', lamps: [0.3, 0.6],
  start(S) {
    const M = S.mem, m = S.J.mid(0); lncBig(); lncMap('big'); M.p = S.L.slice(0, 6); M.hit = []; M.way = []; M.g = { x: clamp(m[0], 420, 490), y: clamp(m[1], 268, 298) }; M.wx = Math.round(clamp(M.g.x, 440, 468)); M.rx = 34 + 13 * S.J.n; M.home = {}; for (const u of S.F.living('hero')) M.home[u.kind] = { x: u.x, y: u.y };
    M.aside = S.F.living('hero').filter(u => u.kind !== 'duelist').sort((a, b) => a.y - b.y).map(u => u.kind); M.y0 = Math.min(M.g.y, ...S.J.L.map(o => o.y)) - 1;
  },
  foes(S) { clcPlan(S); },
  land(S, e) {
    const M = S.mem, k = e.blow.i; if (k === 6) { if (clcG(S, 5)) Sfx.play('lncBigHitS', 0, 0.9); return; } if (k > 6 || M.hit[k] != null) return; const g = e.grade === 'clean' ? 1 : e.grade === 'good' ? 0.8 : 0; M.hit[k] = g; clcPlan(S); if (!g) return; const T = M.p[k], t = View.F.t, R = [44, 46, 44, 46, 40, 0][k];
    Sfx.play(k === 5 ? 'lncLastS' : k === 2 || k === 4 ? 'lncBigHitS' : 'lncHitS', 0, k === 5 ? undefined : 1); if (k < 5) { const o = S.J.n > 1 ? null : S.J.at(0, T), m = S.J.mid(T), cy = o ? o.cy : S.J.L.reduce((a, L, i) => a + S.J.at(i, T).cy, 0) / Math.max(1, S.J.n); Fx.kind(['lncClawK', 'lncManeK', 'lncHornK', 'lncClawK', 'lncTurnK'][k], { hitBehind: S.J.L[0] && S.J.L[0].u, x: m[0], y: cy, R, s: k === 3 ? -1 : 1, seed: 31 + k * 7, life: 0.62, t0: t }); }
  },
  // he bows to her, and stays out in front of them. For the last one he's through them and out on the other side
  pos(v, T, S) {
    const M = S.mem, u = v.u, h = M.home[u.kind], E = M.p[5]; if (!h) return null; const go = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), end = smooth(lncK(T, S.len - 0.62, S.len - 0.14)), hop = Math.sin(Math.PI * end);
    if (u.kind === 'duelist') {
      const k = smooth(lncK(T, 2.55, 3.05)); let o = go(h, CLC_A, k), up = 0; M.p.slice(0, 5).forEach((t, i) => { const z = T - t; o.x += [16, 12, 20, 16, 12][i] * (z < -0.1 ? 0 : z < 0 ? Math.pow(lncK(z, -0.1, 0), 2) : 1 - smooth(lncK(z, 0.16, 0.42))); }); o.x -= 14 * lncIn(T, E - CLC_FILL + 0.3, E - 1.6);
      if (T > E - 0.16) { const g = clcG(S, 5), a = { x: CLC_A.x - 14, y: CLC_A.y }, m = M.aim, far = { x: Math.min(604, m.x + 106), y: 296 }, u1 = Math.pow(lncK(T, E - 0.16, E + 0.03), 1.5), top = Math.max(20, a.y - m.y - 16); if (!g) { o = go(a, { x: m.x - 60, y: a.y }, u1); up = 26 * Math.sin(Math.PI * u1); } else { const x = lerp(a.x, far.x - 26, u1), f = lncK(T, E + 0.03, E + 0.5); o = { x: x + 26 * easeOut(f), y: lerp(a.y, far.y, u1) }; up = u1 < 1 ? top * Math.sin(u1 * 1.9) / Math.sin(1.9) * 1.0 : top * (1 - f * f); } }
      if (end > 0) { const g = clcG(S, 5); o = go(g ? { x: Math.min(604, M.aim.x + 106), y: 296 } : { x: M.aim.x - 60, y: CLC_A.y }, h, end); up = (g ? 46 : 14) * hop; } return { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(up), flip: null };
    }
    const A = M.aside.indexOf(u.kind) ? { x: 96, y: 306 } : { x: 132, y: 262 }, k = lncK(T, 0.9, 1.34), o = go(go(h, A, smooth(k)), h, end); return T < 0.9 ? null : { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(12 * Math.sin(Math.PI * k) + 12 * hop), flip: null };
  },
  cam(S) { const h = S.hero, M = S.mem, p = M.p, E = p[5], w = M.wx, x = v => clamp(v, 200, 440); return [[0, 320, 180, 1], [0.44, h.x + 20, h.y - 34, 1.8], [0.94, h.x + 24, h.y - 34, 1.7], [CLC_UP + 0.1, x(w - 70), 214, 1.24], [CLC_ST - 0.1, 344, 180, 1.02], [CLC_ST + 0.04, 340, 180, 1.05], [p[0] - 1, x(w - 60), 168, 1.12], [p[0] - 0.3, 346, 178, 1.04], [p[0] + 0.02, x(w - 40), 200, 1.18], [p[1] - 0.4, 350, 176, 1.06], [p[1] + 0.02, x(w - 40), 210, 1.24], [p[2] - 0.6, 330, 180, 1.02], [p[2] - 0.24, 320, 182, 1.03], [p[2] + 0.03, x(w - 50), 196, 1.16], [p[3] - 0.4, 330, 178, 1.02], [p[3] + 0.03, x(w - 50), 178, 1.16], [p[3] + 0.5, 350, 170, 1.06], [p[4] - 0.4, 344, 178, 1.04], [p[4] + 0.03, x(w - 40), 206, 1.24], [E - CLC_FILL, 340, 184, 1.04], [E - CLC_FILL + 0.7, 262, 206, 1.24], [E - 1.4, 330, 178, 1.05], [E - 0.22, 316, 180, 1.0], [E + 0.02, x(w - 30), 176, 1.16], [E + 0.34, x(w - 60), 180, 1.04], [E + 0.42, 330, 180, 1.0], [E + 1.0, 336, 180, 1.02], [E + 1.7, 420, 214, 1.3], [S.len - 0.8, 410, 214, 1.26], [S.len - 0.2, 320, 180, 1]]; },
  dark(S) { const p = S.mem.p, E = p[5]; return [[0, 0], [0.5, 0.3], [CLC_UP + 0.3, 0.7], [p[4], 0.7], [E - CLC_FILL + 0.2, 0.86], [E - 0.1, 0.8], [E, 0.46], [E + 0.8, 0.6], [S.len - 0.8, 0.56], [S.len - 0.2, 0]]; },
  lit(T, x, S) { const E = S.mem.p[5], on = lncIn(T, 0.6, 1.5) * (1 - lncIn(T, S.len - 0.7, S.len - 0.2)), f = lncK(T, E - CLC_FILL, E) * (T < E + 0.5 ? 1 : 0); return on > 0 ? { shade: (0.34 - 0.18 * f) * on, rimL: 0.12 * on, rimR: (0.3 + 0.4 * f) * on } : null; },
  back: clcWindow, floor: clcFloor, front: clcFront,
  mid: [{ y: (T, S) => S.mem.y0 - 0.6, draw(q, T, S) { clcGiant(q, T, S); clcBeasts(q, T, S, true); } }, { y: () => 322, draw(q, T, S) { clcBeasts(q, T, S, false); } }],
  snd(S) {
    const p = S.mem.p, E = p[5], L = [[0.42, 'whoosh'], [CLC_UP - 0.2, 'lncBellS'], [CLC_UP, 'lncRumbleS', { L: CLC_ST - CLC_UP }], [CLC_ST, 'lncSlamS', { q: 1 }]]; CLC_K.forEach((k, i) => { const o = clcOut(S, i), N = clcWay(S, i).length; for (let j = 0; j < N; j++) L.push([o - (N - 1 - j) * CLC_S, 'lncLitS', { n: N - 1 - j, k, r: k === 'serp' ? 1 : 0 }]); L.push([o, 'lncOutS', { k, L: CLC_B[i] }]); }); for (const d of [-0.24, -0.1, 0.06]) L.push([p[2] + d, 'lncHoofS']); [0.36, 0.22, 0.26, 0.3, 0.3].forEach((d, i) => L.push([p[i] + d, 'lncBreakS', { k: CLC_K[i], big: i === 4 ? 1 : 0 }]));
    for (let i = 0; i <= 36; i++) L.push([E - CLC_FILL + i * CLC_FILL / 37, 'lncFillS', { n: i }]); L.push([E - 0.2, 'lncGiantS'], [E - 0.16, 'lncFlyS'], [E + 0.08, 'lncCrackS', { n: 4 }], [E + 0.36, 'lncBreakS', { k: 'her', big: 2 }], [E + 0.8, 'lncRainS'], [E + 1.9, 'lncBellS']); return L;
  },
  shakes(S) { const p = S.mem.p, E = p[5]; return [[CLC_UP, 2.4, CLC_ST - CLC_UP], [CLC_ST, 7, 0.4], [p[0], 5, 0.24], [p[1], 9, 0.36], [p[2] - 0.24, 3, 0.2], [p[2], 8, 0.32], [p[3], 6, 0.26], [p[4], 9, 0.36], [E, 15, 0.8], [E + 0.36, 9, 0.5]]; },
  lights(S) { const p = S.mem.p, g = S.mem.g, E = p[5]; return CLC_K.map((k, i) => [p[i], g.x, g.y - 30, 130, LNC_LT[k], 0.42, 0.26]).concat([[E, S.mem.wx, 160, 300, LNC_LT.spire, 0.5, 0.6]]); },
  stops(S) { const p = S.mem.p; return [[p[0], 0.04], [p[1], 0.07], [p[2], 0.05], [p[3], 0.05], [p[4], 0.08], [p[5], 0.16]]; },
  neg(S) { return [[S.mem.p[5], 0.04]]; },
});
// her window is painted a few rows at a time while somebody who can call her is choosing what to do, so nothing waits for it later
if (typeof View !== 'undefined') { const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments), F = this.F; if (F && F.phase === 'menu' && !ArCallKit.S && KITS.duelist && KITS.duelist.ult === 'callLancet' && (LNC_BG.r < LNC_BR2 * 2 || !LNC_MP.big || LNC_MP.big.r < LNC_MP.big.h) && F.units.concat(F.bench || []).some(u => u.kind === 'duelist')) lncReady(t); return r; }; }
