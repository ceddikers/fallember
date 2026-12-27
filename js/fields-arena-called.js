'use strict';
// WHAT THE BOSSES YOU CAN CALL BRING WITH THEM (docs/plan/86-arena.md 7.1): parts that have to be painted ahead. Not places to stand in: each only makes its parts, so the painting worker does them on the side like any other place (js/fieldwork.js). Loads after fields-arena-glass.js. The scenes are js/arena-call-*.js.
//
// FIELDS.arcpeacock.parts   THE BLACK PEACOCK (Celestia):
//     .fan[part 0 (left) .. 9][row 0 (the short feathers) .. 2]  = { c, x, y }   .root   .mid (the big one in the middle, half as wide as CPK.w)   as in its own fight, but behind the party and right across the stage
//     .night .glass   the dark it brings: the sky (656 by 246 from -8, -8) and a floor of black glass (656 wide from y 198 - 8 .. down)
//     .eye [3]        the eye at the end, opening: 393 by 269, its middle at 196, 134
//     .plume [3]      loose feathers, big to small: { c, ox, oy }, the end of the quill at 0, 0
//     .lid            what shuts over the whole picture: rows of dark scales over a curved edge, 656 by 232
// CPK.L   every eye in it that can be seen: { k its ring, x, y, th degrees from straight up, r, w half as wide as the eye, p its part }
const CPK = (() => {
  const C = [204, 230], M = [204, 92], W = 30, L = [], X = []; for (let k = 0, r0 = 58; r0 < 500; k++, r0 += 37) {
    const n = Math.ceil(196 / ((k < 2 ? 32 + 3 * k : 37.5) / r0 * 180 / Math.PI)), w = 196 / n; for (let i = 0; i < n + 1; i++) {
      const th = -98 + w * (i + (k % 2 ? 0.5 : 0)) + (hash2(k, i, 171) - 0.5) * w * 0.16; if (th < -90 || th > 90) continue; const r = r0 * (1 + (hash2(k, i, 172) - 0.5) * 0.05), a = th * Math.PI / 180, x = C[0] + r * Math.sin(a), y = C[1] - r * Math.cos(a), e = { k, x, y, th, r, w: 7.8 + r * 0.0105 };
      if (Math.hypot((x - M[0]) * 0.86, (y - M[1]) * 1.02) < 54) continue; (x < -4 || x > 644 || y < 26 ? X : L).push(e); } }
  L.sort((a, b) => a.th - b.th); const edge = Array.from({ length: 9 }, (_, p) => { const i = Math.round((p + 1) * L.length / 10); return (L[i - 1].th + L[i].th) / 2; }); L.forEach((e, i) => { e.id = i; }); for (const e of L.concat(X)) e.p = edge.filter(q => q < e.th).length;
  return { C, M, W, L, X: X.filter(e => e.x > -46 && e.x < 686 && e.y > -52), edge, hz: 198 };
})();
{
  const M = 8, W = AW + 16, tiny = () => { const c = document.createElement('canvas'); c.width = c.height = 1; c.getContext('2d'); return c; };
  function fan() {
    const [CX, CY] = CPK.C, out = Array.from({ length: 10 }, () => [null, null, null]), all = CPK.L.concat(CPK.X), row = e => (e.r < 140 ? 0 : e.r < 262 ? 1 : 2);
    for (let p = 0; p < 10; p++) for (let r = 0; r < 3; r++) { const E = all.filter(e => e.p === p && row(e) === r).sort((a, b) => b.r - a.r); if (!E.length) continue; const c = arPaint(W, CY + 14, M, M); for (const e of E) { const q = Math.hypot((e.x - CX) / 54, (e.y - (CY - 48)) / 60), o = q < 1 ? { v: -1.7, dim: 3 } : { v: q < 1.5 ? -1 : 0.25 * (hash2(e.id || 0, e.k, 5) - 0.5), dim: q < 1.5 ? 1 : 0 }; PCK_MAKE.feather(c, e, Object.assign(o, { cx: CX, cy: CY })); } out[p][r] = PCK_MAKE.trim(c); }
    return out;
  }
  function mid() { const w = CPK.W, R = Math.ceil(w * 2.1), H = CPK.C[1] - CPK.M[1], c = arPaint(2 * R + 1, R + H + 4, R, R), P = PCK_STEEL; for (let y = 0; y < H; y++) { const b = y % 7 < 2 ? 1 : 0; c.put(0, y, P[y % 5 ? 4 : 6]); c.put(1, y, P[3]); c.put(2, y, P[1]); c.put(-1, y, P[2]); c.put(3, y, P[0]); if (b) { c.put(-2, y, P[1]); c.put(4, y, P[1]); } } PCK_MAKE.plate(c, 0, 0, w, 0, 9); pckEyeAt(c.put, 0, 0, w, 0, { k: 'shut', seed: 9, bare: true }); return { c: c.done(), x: CPK.M[0] - R, y: CPK.M[1] - R }; }
  // the dark behind it: nearly black, a little lighter low down behind the feathers, so that their outline shows
  function night() { const c = arPaint(W, 246, M, M), R = PCK_NIGHT; for (let y = -8; y < 238; y++) for (let x = -8; x < W - 8; x++) { const d = Math.hypot((x - CPK.C[0]) / 330, (y - 196) / 150), v = 0.35 + 2.5 * Math.pow(clamp(1 - d, 0, 1), 1.3) + 0.5 * (arN2(x / 90, y / 7, 181) - 0.5) + 0.35 * clamp((y - 120) / 80, 0, 1); c.put(x, y, arPick(R, v, x, y)); } return c.done(); }
  // black glass: smooth, with long dark streaks in it that lie flat, a thin light line far away, and a few hairs of cracks
  function glass() {
    const H = AH + 8 - CPK.hz, c = arPaint(W, H, M, 0), R = PCK_NIGHT; for (let j = 0; j < H; j++) { const f = j / H, z = 1 / (0.06 + f); for (let x = -8; x < W - 8; x++) { const u = (x - 320) * z / 46, n = arN2(u, z * 3.1, 182) * 0.6 + arN2(u * 3.3, z * 9, 183) * 0.4, v = (j < 2 ? 3.6 - j : 1.35 + 0.7 * Math.pow(1 - f, 3)) + 2.1 * (n - 0.5) * (0.5 + 0.5 * f) - 0.45 * f; c.put(x, j, arPick(R, v, x, j)); } }
    for (let i = 0; i < 9; i++) { let x = 60 + 560 * hash2(i, 1, 184), y = 26 + 120 * hash2(i, 2, 184), a = (hash2(i, 3, 184) - 0.5) * 0.9 + (i % 2 ? Math.PI : 0); const n = 30 + 60 * hash2(i, 4, 184); for (let k = 0; k < n; k++) { if (k % 9 === 8) a += (hash2(i, k, 185) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * 0.4; const X = Math.round(x), Y = Math.round(y); if (Y < 3 || Y >= H) break; c.put(X, Y, R[k < n * 0.7 ? 5 : 4]); c.put(X, Y + 1, R[0]); } }
    return c.done();
  }
  // the lid: rows of scales, each over the one below it, ending in an edge that hangs lowest in the middle, with a rim of long ones and a bright line along it
  function lid() {
    const H = 232, c = arPaint(W, H, M, 0), edge = x => 158 + 58 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 320) / 420, 2))) - 8, P = PCK_STEEL; for (let x = -8; x < W - 8; x++) for (let y = 0; y < edge(x) - 6; y++) c.put(x, y, P[0]);
    const N = 15; for (let r = 0; r <= N; r++) { const f = r / N, n = 34, last = r === N; for (let i = -1; i <= n + 1; i++) { const h = hash2(i, r, 186), x0 = -8 + (i + (r & 1 ? 0.5 : 0)) * (W / n), base = edge(x0) * f - 6, len = (last ? 17 : 21) + 5 * h, hw = W / n * 0.62, bend = (x0 - 320) / 420 * 5; for (let z = 0; z < len * 1.4; z++) { const g = z / (len * 1.4), b = hw * (1 - Math.pow(g, last ? 1.5 : 2.2)); for (let e = -b; e <= b; e += 0.8) { const X = Math.round(x0 + e + bend * g), Y = Math.round(base + len * g), tip = g > 0.78 || Math.abs(e) > b - 1.3; if (X < -8 || X >= W - 8 || Y < 0 || Y >= H) continue; const v = (tip ? 3.1 + 1.9 * h + (e < 0 ? 0.9 : -0.6) : 1.2 + 0.7 * g + 0.5 * (h - 0.5) - (g < 0.25 ? 0.7 : 0)) - 1.5 * (1 - f); c.put(X, Y, arPick(last && tip ? PCK_COPPER : h > 0.72 ? PCK_VIOLET : h > 0.4 ? PCK_GREEN : P, v, X, Y)); } } } }
    return c.done();
  }
  // what the light turns into with the last hit: an eye as big as half the stage. Everything of it but the slit, which is drawn as it goes. open: how far its lids are apart
  function eye(open) {
    const RW = 158, RH = 98, IR = 92, c = arPaint(393, 269, 196, 134), lid = x => RH * open * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / RW, 2.1)), 0.86);
    // round it: long plates that stand off its edge, the ones behind first
    for (let ro = 2; ro >= 0; ro--) for (const sg of [-1, 1]) for (let i = 0; i <= 40; i++) { const u = (i + 0.5 * (ro & 1)) / 20 - 1, h = hash2(i, ro * 3 + (sg > 0 ? 1 : 0), 191); if (Math.abs(u) > 1) continue; const x0 = RW * u, y0 = sg * lid(x0), an = Math.atan2(sg * (1.15 - 0.9 * u * u), u * 1.25), ln = (ro ? 15 + 8 * ro : 11) + 9 * h + 7 * (1 - u * u), hw = 5.2 + 1.6 * h, R = ro === 0 ? PCK_COPPER : h > 0.62 ? PCK_VIOLET : h > 0.25 ? PCK_GREEN : PCK_STEEL; for (let z = 0; z < ln * 1.5; z++) { const f = z / (ln * 1.5), b = hw * (1 - Math.pow(f, 1.7)); for (let e = -b; e <= b; e += 0.7) { const X = Math.round(x0 + Math.cos(an) * ln * f - Math.sin(an) * e), Y = Math.round(y0 + Math.sin(an) * ln * f + Math.cos(an) * e), edge = f > 0.72 || Math.abs(e) > b - 1.2; c.put(X, Y, arPick(R, (edge ? 4.4 + 1.6 * (sg < 0 ? 1 : 0.3) - (e > 0 ? 1.1 : 0) : 1.3 + 0.7 * f) - 0.5 * ro, X, Y)); } } }
    // inside: a ring of light round where the slit is, blue threads, then green, then copper, and nearly black to the corners
    for (let x = -RW; x <= RW; x++) { const h = lid(x); for (let y = -Math.floor(h); y <= h; y++) { const d = Math.hypot(x, y * 0.98), f = d / IR, a = Math.atan2(y, x), k1 = arN2(Math.cos(a) * 15 + 40, Math.sin(a) * 15 + d * 0.012, 192), k2 = arN2(Math.cos(a) * 34 + 90, Math.sin(a) * 34 + d * 0.03, 193), th = 1 - Math.abs(2 * k2 - 1), up = clamp((h + y) / 20, 0, 1), sh = 1.7 * (1 - up) + 0.8 * (1 - clamp((h - y) / 10, 0, 1)); let R = PCK_NIGHT, v;
      if (f > 1) { v = 1.1 + 1.5 * (th > 0.8 ? 1 : 0) * clamp(1.7 - f, 0, 1) + 0.8 * clamp(1.35 - f, 0, 1); } else if (f > 0.955) { R = PCK_STEEL; v = 0; } else if (f > 0.86) { R = PCK_COPPER; v = 3.4 + 3 * th + 1.2 * (k1 - 0.5) - (f > 0.93 ? 1.6 : 0); } else if (f > 0.8) { R = PCK_STEEL; v = 0.8 + th; } else if (f > 0.6 + 0.1 * (k1 - 0.5)) { R = PCK_GREEN; v = 2.4 + 4.2 * th * th + 1.4 * (k1 - 0.5); } else { R = PCK_BLUE; v = 0.5 + 2.6 * th * th + 1.7 * (k1 - 0.5) + 1.7 * clamp((0.42 - f) / 0.2, 0, 1); }
      c.put(x, y, arPick(R, v - sh, x, y)); } const e = Math.round(h); if (e > 1) { c.put(x, -e, arPick(PCK_COPPER, 7, x, e)); c.put(x, -e + 1, PCK_STEEL[0]); c.put(x, -e + 2, PCK_STEEL[1]); c.put(x, e, arPick(PCK_COPPER, 5.4, x, e)); c.put(x, e - 1, PCK_STEEL[0]); } }
    return c.done();
  }
  // one that's come loose: a bent quill with tufts of barbs to both sides, and the shut eye near the end of it
  function plume(w, H, sd, bend) {
    const T = Math.ceil(w * 2.6), c = arPaint(161, H + T + 5, 80, H + T), R = PCK_STEEL, qx = f => bend * H * f * f, h = (i, q) => hash2(i, q, sd + 40), n = Math.round(H / 1.4); for (let i = n; i >= 0; i--) for (const s of [-1, 1]) { const f = i / n, f1 = 0.16 + 0.8 * f, H1 = h(Math.floor(i / 5 + (s > 0 ? 0.5 : 0)), s), ln = w * (0.7 + 1.55 * Math.pow(Math.sin(Math.PI * clamp(0.08 + f * 0.8, 0, 1)), 0.8)) * (0.74 + 0.5 * H1) * (1 - 0.75 * clamp((f - 0.78) / 0.22, 0, 1)) * 1.2; let a = -Math.PI / 2 + s * (1.0 - 0.3 * f + 0.16 * (H1 - 0.5)), x = qx(f1), y = -H * f1; for (let z = 0; z < ln; z++) { x += Math.cos(a); y += Math.sin(a); a -= s * 0.026; const e = z / ln, X = Math.round(x), Y = Math.round(y), P = e > 0.74 ? (H1 > 0.6 ? PCK_COPPER : PCK_GREEN) : i % 5 === 0 ? PCK_NIGHT : H1 > 0.62 ? PCK_VIOLET : R; c.put(X, Y, arPick(P, 1.7 + (s < 0 ? 1.4 : 0.3) + (e > 0.74 ? 2.5 : 0.9 * e) + (i % 5 === 0 ? -1.4 : 0) + 0.8 * (h(i, 9 + s) - 0.5), X, Y)); } }
    for (let i = 0; i <= H * 2; i++) { const f = i / (H * 2), X = Math.round(qx(f)), Y = Math.round(-H * f); c.put(X, Y, arPick(R, 7.4 - 2.4 * f, X, Y)); if (f < 0.7) c.put(X + 1, Y, R[3]); c.put(X - 1, Y, R[1]); } const x = Math.round(qx(0.92)), y = Math.round(-H * 0.92), a = bend * 1.6; PCK_MAKE.plate(c, x, y, w, a, 7); pckEyeAt(c.put, x, y, w, a, { k: 'shut', bare: true, seed: 4 }); return { c: c.done(), ox: -80, oy: -(H + T) };
  }
  FIELDS.arcpeacock = { name: '', sun: { x: 320, y: 150 }, sunCol: [190, 214, 236], amb: [1, 1, 1], lights: [], called: true,
    paint(ST) { const root = PCK_MAKE.root(); root.x += CPK.C[0] - PCKF.c[0]; root.y += CPK.C[1] - PCKF.c[1]; ST.bg = tiny(); ST.front = tiny(); this.parts = { fan: fan(), root, mid: mid(), night: night(), glass: glass(), lid: lid(), eye: [0.3, 0.68, 1].map(eye), plume: [plume(9.5, 82, 1, 0.13), plume(6.5, 50, 2, -0.2), plume(5, 36, 3, 0.24)] }; } };
}
