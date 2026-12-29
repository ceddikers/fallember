'use strict';
// JOYRIDE (2026-12-29, docs/plan/91-every-move-again-tess.md): she draws an arrow as big as a boat, lets it go, jumps on it and rides it at them. It carries them round with it, she shoots them from right up
// its shaft, it throws her off as it goes over the top, and from there, head down, she shoots it in its own tail and nails them to the ground with it. All on the stage they stand on.
// TeM.Boat is the big arrow: made once (which material is where, which way it faces, its grain), and lit again every time it's drawn, so its light side stays up however it turns.
if (typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && typeof MOVES !== 'undefined' && MOVES.joyride && !TeM.OLD) {
  const s01 = TeL.s01, out = TeL.out, LEN = 143, Q = 3, MU = 148, MV = 26;          // (LEN: from its point to its nock)
  const RAMPS = [null, ['#170c07', '#331c10', '#54301a', '#754826', '#98683a', '#b88a50', '#d4ae74'], ['#0e1219', '#232d3b', '#3e4c61', '#5b6c84', '#7e91a8', '#a3b3c5', '#d3dee8'], ['#1a120c', '#3f2a1a', '#6e4e34', '#987a54', '#b89c6e', '#cbb486', '#dccaa0'], ['#0c1c08', '#1a3610', '#315a1a', '#4f8026', '#7aa63a', '#b4cc68', '#e8f0b0'], ['#1c1008', '#46280e', '#7e4812', '#b8741e', '#de9a34', '#f4c670', '#fdeebc'], ['#241c14', '#544432', '#877256', '#b09a76', '#cdba96', '#e2d4b6', '#f2ead6'], ['#0c0d12', '#1c212b', '#333c4a', '#55606f', '#8691a0', '#c0cad4', '#f0f6fa']];          // wood, iron, feather, cord, brass, horn, dark iron
  const HW = u => 7.3 - 0.9 * clamp((u - 46) / 96, 0, 1);
  // (it's worked out a few rows at a time while nothing much goes on; whoever needs it sooner gets the rest at once)
  const W = MU * Q, H = MV * 2 * Q; let M = null, row = 0, mat, nv, e, edge;
  const make = (ms = 1e9) => {
    if (M) return M; const t0 = performance.now(), nz = (a, b) => Duo.nz(a + 40, b + 40); if (!mat) { mat = new Uint8Array(W * H); nv = new Float32Array(W * H); e = new Float32Array(W * H); edge = new Uint8Array(W * H); }
    for (; row < H; row++) { const j = row; if (performance.now() - t0 > ms) return null; for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / Q, v = (j + 0.5) / Q - MV, a = Math.abs(v), s = v < 0 ? -1 : 1, k = j * W + i; let m = 0, n = 0, d = 0;
      // the feathers: two that stand out from it to the sides, and one that faces us
      const b = u - (a - 5) * 0.66; if (b > 96 && b < 131 && a > 5.4) { const hh = 19.4 * Math.pow(clamp((b - 96) / 27, 0, 1), 0.62) * (b > 126 ? 1 - (b - 126) / 5 * 0.2 : 1), h = a - 5.4, g = s < 0 ? [105.4, 118.6, 9.5, 12] : [101.6, 113.2, 6.5, 10.5]; if (h <= hh && !(Math.abs(b - g[0]) < 0.35 + (h - g[2]) * 0.09 && h > g[2]) && !(Math.abs(b - g[1]) < 0.35 + (h - g[3]) * 0.1 && h > g[3])) { m = 3; n = s * 0.42; const bar = ((b - 96 + 60) % 9.2) < 3.7; d = (bar ? -2.5 : 0.75) + ((b * 1.0) % 2.2 < 0.55 ? -0.7 : 0) + (hh - h < 3.4 + 1.2 * Math.sin(b * 0.9) ? -1.6 : 0) + (h < 2.4 ? 1.1 : 0) + (nz(b * 0.3, a * 0.12) - 0.5) * 1.2; } }
      // the shaft: round, with its grain along it and two knots
      if (u >= 44 && u < 139 && a <= HW(u)) { m = 1; n = v / HW(u); const g = nz(u * 0.035, v * 0.62 + 7), g2 = nz(u * 0.09 + 9, v * 1.3); d = g < 0.33 ? -1.25 : g > 0.7 ? 0.8 : 0; if (g2 < 0.24) d -= 0.9; for (const q of [[79, -1.6, 4.6], [66, 2.6, 3.4], [89, 2.2, 2.6]]) { const r = Math.hypot((u - q[0]) / 1.9, v - q[1]); if (r < q[2] * 0.62) d = r < 0.8 ? -2.4 : (r * 1.7 % 1.5) < 0.6 ? -1.5 : 0.3; } }
      // the cords it's bound with, an iron ring round it
      const cord = (u0, u1, mm, by) => { if (u >= u0 && u < u1 && a <= HW(u) + by) { m = mm; n = v / (HW(u) + by); const w = ((u - u0) * 1.0 + v * 0.34 + 90) % 2.35; d = w < 0.7 ? -1.7 : w > 1.7 ? 0.7 : 0; } };
      cord(49, 58, 4, 1.1); cord(94.5, 99.5, 4, 0.9); cord(131.5, 136.5, 4, 0.9); if (u >= 86 && u < 90 && a <= HW(u) + 0.9) { m = 7; n = v / (HW(u) + 0.9); d = u < 87 ? 1.3 : u > 89 ? -1 : 0.2; }
      if (m === 1 && u > 99.5 && u < 131 && a < 3.4 && v > 0) d -= 1.4;          // (what the near feather throws on it)
      if (u > 98.6 && u < 132.5 && a <= Math.min(2.3, (u - 98) * 0.3) + ((u * 0.9 + 0.2) % 2.6 < 0.7 ? -0.5 : 0)) { m = 3; n = s * 0.85; d = (((u - 96 + 60) % 9.2) < 3.7 ? -1.5 : 0.5) + (a < 0.5 ? 1.2 : 0); }
      // the nock: horn, with the cut for the string
      if (u >= 136.5 && u < LEN && a <= 7.2 - (u - 136.5) * 0.06) { m = 6; n = v / 7.4; d = nz(u * 0.2, v * 0.4) > 0.62 ? -0.8 : 0; if (u > 139 && a < 2 + (u - 139) * 0.1) m = 0; }
      // the head: as big as a door. Two faces off a rib down the middle, beaten flat, ground to an edge; long barbs; a leaf let into it in brass
      const o1 = 0.5 + 19 * Math.pow(clamp(u / 37, 0, 1.2), 0.8), i1 = u < 32 ? 0 : 6.6 + (u - 32) * 1.3; if (u < 43.5 && a <= o1 && a >= i1) {
        m = 2; const dent = nz(u * 0.17, v * 0.2) - 0.5, ed = o1 - a; n = a < 1.5 ? v / 1.5 * 0.55 : s * (0.84 + dent * 0.3); d = dent * 1.5; if (a >= 1.5 && a < 2.3) d -= 0.9; if (ed < 3.1 * Math.min(1, u / 14)) { n = s * 0.2; d = 1.3 + (nz(u * 0.5, 3) > 0.7 ? -1.1 : 0); if (ed > 2.4) d = -0.8; } if (u > 32 && a - i1 < 1.3) d = -1.2;
        const lu = (u - 21) / 9.4, lw = 6.1 * Math.pow(Math.max(0, 1 - lu * lu), 0.75) * (1 + 0.3 * lu); if (Math.abs(lu) < 1 && a < lw) { m = 5; n = s * 0.35; const ve = ((u + a * 1.1) % 3.4) < 0.8 && a > 0.9 && a < lw - 1; d = a < 0.55 ? -2 : ve ? -1.5 : a > lw - 0.9 ? (s < 0 ? 1.2 : -0.8) : 0.3; } if (Math.abs(lu - 1.12) < 0.14 && a < 0.8) { m = 5; d = -0.5; }
      }
      // its socket, riveted
      if (u >= 31 && u < 49.5 && a <= 7.1 + (u > 45.5 ? 1.3 : 0) + (u < 34 ? (u - 34) * 0.9 : 0)) { m = 7; n = v / (7.3 + (u > 45.5 ? 1.3 : 0)); d = u > 45.5 ? (u < 46.5 ? 1.1 : u > 48.6 ? -1 : 0.5) : (nz(u * 0.3, v * 0.3) - 0.5) * 1.3; for (const q of [[37.6, -2.8], [37.6, 2.8], [42.4, 0]]) { const r = Math.hypot(u - q[0], v - q[1]); if (r < 1.45) { d = v - q[1] < 0 ? 2.4 : 0.4; } else if (r < 2.1) d = -1.4; } }
      mat[k] = m; nv[k] = n; e[k] = d;
    } }
    // where it ends, and where one thing lies on another
    for (; row < H * 2; row++) { const j = row - H; if (performance.now() - t0 > ms) return null; for (let i = 0; i < W; i++) { const k = j * W + i; if (!mat[k]) continue; let f = 0, g = 0; for (let y = -3; y <= 3 && !f; y++) for (let x = -3; x <= 3; x++) { if (x * x + y * y > 9) continue; const X = i + x, Y = j + y, z = X < 0 || Y < 0 || X >= W || Y >= H ? 0 : mat[Y * W + X]; if (!z) { f = 1; break; } if (z !== mat[k] && x * x + y * y < 4) g = 1; } edge[k] = f ? 1 : g ? 2 : 0; } }
    return (M = { W, H, mat, nv, e, edge });
  };
  // draws it. o: x, y (its point), a (which way it goes, radians), sc, bend(u) (px to the side), T and flut (its feathers in the wind), from / to (only that part of it, broken off there), half (1 or -1: split down its length),
  // floor (what's under the ground isn't seen), inn (what's in somebody isn't either), skip [from, to] (somebody is on it there: it goes into them, and comes out again), lit, z
  const boat = (B, o) => {
    const m = make(), sc = o.sc || 1, ca = Math.cos(o.a), sa = Math.sin(o.a), L = LEN * sc, D = B.D, bw = B.W, MM = B.M, ox = o.x, oy = o.y, tx = ox - ca * L, ty = oy - sa * L, pad = 26 * sc + 6 + (o.pad || 0), fl = o.floor == null ? 1e9 : o.floor;
    const x0 = Math.max(-MM, Math.floor(Math.min(ox, tx) - pad)), x1 = Math.min(AW + MM - 1, Math.ceil(Math.max(ox, tx) + pad)), y0 = Math.max(-MM, Math.floor(Math.min(oy, ty) - pad)), y1 = Math.min(AH + MM - 1, Math.ceil(Math.min(Math.max(oy, ty) + pad, fl + 3))); if (x1 < x0 || y1 < y0) return;
    const C = RAMPS.map(r => r && Duo.ramp(r)), lx = -0.5, ly = -0.8, lz = 0.33, pv = -sa * lx + ca * ly, lit = o.lit || 0, by = o.by, T = o.T || 0, fw = o.flut || 0, u0 = o.from || 0, u1 = o.to || 999, hf = o.half || 0, inn = o.inn || 0, sd = o.seed || 1, bend = o.bend, zz = o.z == null ? 0.55 : o.z;
    for (let Y = y0; Y <= y1; Y++) {
      const dy = Y + 0.5 - oy; let xa = x0, xb = x1; const vm = (MV + (o.pad || 0)) * sc + 1, um = MU * sc + 1; if (Math.abs(sa) > 0.02) { const p = (dy * ca - vm) / sa, r = (dy * ca + vm) / sa; xa = Math.max(xa, Math.floor(ox + Math.min(p, r)) - 1); xb = Math.min(xb, Math.ceil(ox + Math.max(p, r))); } if (Math.abs(ca) > 0.02) { const p = -dy * sa / ca, r = (-um - dy * sa) / ca; xa = Math.max(xa, Math.floor(ox + Math.min(p, r)) - 1); xb = Math.min(xb, Math.ceil(ox + Math.max(p, r))); }
      for (let X = xa; X <= xb; X++) {
        const dx = X + 0.5 - ox; let u = -(dx * ca + dy * sa) / sc; if (u < 0 || u >= MU) continue; let v = (-dx * sa + dy * ca) / sc; if (bend) v -= bend(u); if (v <= -MV || v >= MV) continue; const av = v < 0 ? -v : v;
        if (fw && u > 92 && av > 6) u += Math.sin(T * 47 + av * 0.55 + (v < 0 ? 0 : 1.7)) * (av - 6) * 0.13 * fw;
        const i = ((v + MV) * Q | 0) * m.W + (u * Q | 0), t = m.mat[i]; if (!t) continue; let ex = 0;
        if (u0 > 0 || u1 < 900) { const h = hash2(Math.floor((v + 30) * 0.8), sd, 71), jg = (h - 0.5) * 11 * (av < 7 ? 1 : 0.4); if (u < u0 + jg || u > u1 + jg) continue; if (t === 1 && (u < u0 + jg + 4 || u > u1 + jg - 4)) ex = 1.7; }
        if (hf) { const jg = (Duo.nz(u * 0.14 + sd, 4) - 0.5) * 5; if (v * hf < jg) continue; if (v * hf < jg + 2) ex = 1.5; }
        if (inn && u < inn + (hash2(Math.floor(v + 30), sd, 72) - 0.5) * 5) continue; if (Y > fl + (hash2(X >> 1, sd, 73) - 0.5) * 3) continue;
        if (o.skip) { const w = (Duo.nz(v * 0.45 + sd, 5) - 0.5) * 4, r = Math.max(0, 1 - (av / 9) ** 2), e0 = u - o.skip[0] - w - 1.5 * (1 - r), e1 = o.skip[1] + w - 5 * r - u; if (e0 > 0 && e1 > 0) continue; const e = e0 > 0 ? e1 : e0; if (e > -4.5 && av < 11) ex = e > -1.6 ? -4 : -1.9; }
        const n = m.nv[i], l = n * pv + lz * Math.sqrt(1 - n * n), E = m.edge[i]; let g = 2.5 + 3.1 * l + m.e[i] + ex + lit + (bayer(X, Y) - 0.5) * 0.5; if (E === 1) g = l > 0.42 ? g - 1.5 : 0; else if (E === 2) g -= 1.6; if (by) { const p = (X - by[0]) / by[2], r = (Y - by[1]) / by[3], w = p * p + r * r; if (w < 1) g -= (w < 0.55 ? 1.7 : bayer(X, Y) > (w - 0.55) / 0.45 ? 1.5 : 0); } g = g < 0 ? 0 : g > 6 ? 6 : Math.round(g); if (g === 6 && t !== 2 && t !== 5) g = 5;
        const p = (Y + MM) * bw + X + MM; D[p] = C[t][g]; B.Z[p] = zz; if (X + MM < B.x0) B.x0 = X + MM; if (X + MM > B.x1) B.x1 = X + MM; if (Y + MM < B.y0) B.y0 = Y + MM; if (Y + MM > B.y1) B.y1 = Y + MM;
      }
    }
  };
  if (typeof window !== 'undefined') setTimeout(function more() { try { if (!make(4)) setTimeout(more, 50); } catch (e) { /* then it's made when it's needed */ } }, 5000);
  TeM.Boat = { draw: boat, make, LEN };

  // ---------------------------------------------------------------- how she stands
  TeM.P({
    // the draw: the bow comes down into the ground, and she takes the string in both fists and walks back with it (how far she leans is in herAt)
    rdUp: { from: 'idle', ff: 6, ffy: 2, fb: -5, drop: 0, lean: -2, tip: -8, lEx: 6, lEy: -27, lHx: 11, lHy: -35, wa: -8, rEx: 2, rEy: -27, rHx: 8, rHy: -31 }, rdPl: { from: 'idle', ff: 10, fb: -6, drop: 6, lean: 5, tip: 12, lEx: 9, lEy: -18, lHx: 14, lHy: -15, wa: 0, rEx: 5, rEy: -17, rHx: 12, rHy: -20 },
    rdG: { from: 'idle', ff: 10, fb: -7, drop: 5, lean: 4, tip: 8, lEx: 7, lEy: -18, lHx: 9, lHy: -20, wa: 0, rEx: 1, rEy: -16, rHx: 8, rHy: -18 },
    rdH1: { from: 'idle', ff: 12, ffy: -2, fb: -6, drop: 7, lean: -2, tip: -8, lEx: 3, lEy: -18, lHx: 5, lHy: -21, wa: 0, rEx: -7, rEy: -20, rHx: 4, rHy: -19 }, rdS2: { from: 'idle', ff: 8, ffy: -1, fb: -8, drop: 7, lean: 2, tip: 8, lEx: 6, lEy: -19, lHx: 10, lHy: -21, wa: 0, rEx: 0, rEy: -17, rHx: 9, rHy: -19 },
    rdH2: { from: 'idle', ff: 13, ffy: -4, fb: -5, drop: 8, lean: -3, tip: -14, lEx: 3, lEy: -18, lHx: 5, lHy: -21, wa: 0, rEx: -8, rEy: -21, rHx: 4, rHy: -19 }, rdS3: { from: 'idle', ff: 9, ffy: -3, fb: -7, drop: 8, lean: 1, tip: 4, lEx: 6, lEy: -19, lHx: 10, lHy: -21, wa: 0, rEx: 0, rEy: -17, rHx: 9, rHy: -19 },
    rdH3: { from: 'idle', ff: 14, ffy: -7, fb: -3, drop: 9, lean: -4, tip: -20, lEx: 2, lEy: -19, lHx: 5, lHy: -22, wa: 0, rEx: -9, rEy: -22, rHx: 4, rHy: -20 },
    // it's gone; back, two steps, and up on it
    rdKk: { from: 'idle', ff: 13, ffy: 5, fb: -6, fby: 0, drop: 5, lean: -7, tip: -18, lEx: 5, lEy: -28, lHx: 11, lHy: -34, wa: 0, rEx: -5, rEy: -29, rHx: 1, rHy: -36 },
    rdR1: { from: 'idle', ff: 13, ffy: 2, fb: -12, fby: 5, drop: 5, lean: 8, tip: 4, lEx: 1, lEy: -17, lHx: -6, lHy: -13, wa: 70, rEx: 6, rEy: -21, rHx: 12, rHy: -23 }, rdR2: { from: 'idle', ff: -10, ffy: 6, fb: 12, fby: 1, drop: 5, lean: 8, tip: 4, lEx: 8, lEy: -21, lHx: 14, lHy: -21, wa: 40, rEx: -7, rEy: -19, rHx: -13, rHy: -15 },
    rdJp: { from: 'idle', ff: 12, ffy: 11, fb: -11, fby: 4, drop: 0, lean: 6, tip: -4, lEx: 6, lEy: -26, lHx: 11, lHy: -34, wa: -30, rEx: -6, rEy: -26, rHx: -12, rHy: -32 },
    // on it: landed on; the climb (back foot low, an arm thrown back); nothing under her at the top; down behind her knees for the dive, a hand on the wood
    rdOn: { from: 'idle', ff: 11, fb: -9, drop: 10, lean: 2, tip: 8, lEx: 7, lEy: -20, lHx: 13, lHy: -20, wa: 60, rEx: -8, rEy: -21, rHx: -14, rHy: -24 },
    rdSkim: { from: 'idle', ff: 12, fb: -8, drop: 8, lean: 5, tip: 6, lEx: 8, lEy: -20, lHx: 15, lHy: -19, wa: 78, rEx: -7, rEy: -24, rHx: -15, rHy: -27 },
    rdClimb: { from: 'idle', ff: 13, ffy: 1, fb: -10, drop: 8, lean: 9, tip: 12, lEx: 9, lEy: -21, lHx: 15, lHy: -17, wa: 86, rEx: -6, rEy: -27, rHx: -14, rHy: -34 }, rdTop: { from: 'idle', ff: 9, ffy: 6, fb: -8, fby: 3, drop: 1, lean: 0, tip: -12, lEx: 8, lEy: -27, lHx: 15, lHy: -33, wa: 20, rEx: -8, rEy: -28, rHx: -15, rHy: -34 },
    rdDive: { from: 'idle', ff: 13, fb: -8, drop: 11, lean: -2, tip: 2, lEx: 7, lEy: -24, lHx: 13, lHy: -31, wa: 34, rEx: -8, rEy: -14, rHx: -9, rHy: -4 }, rdHt: { from: 'idle', ff: 13, fb: -7, drop: 10, lean: 9, tip: 18, lEx: 9, lEy: -16, lHx: 14, lHy: -10, wa: 50, rEx: -3, rEy: -25, rHx: -9, rHy: -34 },
    // round, head down, hanging on; and flat out along the ground: up on her feet, an arm out
    rdLp: { from: 'idle', ff: 10, fb: -9, drop: 10, lean: 3, tip: 8, lEx: 7, lEy: -21, lHx: 14, lHy: -21, wa: 60, rEx: -5, rEy: -12, rHx: -3, rHy: -3 }, rdLp2: { from: 'idle', ff: 12, fb: -8, drop: 9, lean: 6, tip: 12, lEx: 8, lEy: -22, lHx: 15, lHy: -25, wa: 40, rEx: -7, rEy: -14, rHx: -6, rHy: -5 },
    rdSurf: { from: 'idle', ff: 10, fb: -9, drop: 4, lean: 3, tip: 2, lEx: 8, lEy: -23, lHx: 15, lHy: -23, wa: 10, rEx: -9, rEy: -24, rHx: -17, rHy: -25 },
    rdD1: { from: 'full', ff: 10, fb: -8, drop: 6, lean: 2, tip: 6, lHx: 12, lHy: -21, lEx: 8, lEy: -23, wa: 10, pull: 0.25, glow: 0 }, rdD2: { from: 'full', ff: 11, ffy: 3, fb: -4, drop: 4, lean: 4, tip: 8, lHx: 12, lHy: -22, lEx: 8, lEy: -24, wa: 12, pull: 0.55, glow: 0 }, rdD3: { from: 'full', ff: 12, fb: -9, fby: 3, drop: 6, lean: 4, tip: 10, lHx: 12, lHy: -22, lEx: 8, lEy: -24, wa: 14, pull: 0.8, glow: 0 },
    rdPb: { from: 'full', ff: 14, fb: -9, drop: 8, lean: 4, tip: 10, lHx: 13, lHy: -22, lEx: 9, lEy: -24, wa: 14, pull: 1, glow: 0.4 }, rdPbL: { from: 'loose', ff: 14, fb: -10, drop: 9, lean: -1, tip: 0, lHx: 13, lHy: -24, lEx: 8, lEy: -25, wa: 8, rEx: -10, rEy: -23, rHx: -17, rHy: -27, glow: 0 }, rdPbK: { from: 'loose', ff: 13, fb: -9, drop: 9, lean: 6, tip: 14, lHx: 14, lHy: -20, lEx: 9, lEy: -21, wa: 20, rEx: -8, rEy: -22, rHx: -15, rHy: -24, glow: 0 },
    // down its back as it stands up, and off
    rdSl: { from: 'idle', ff: 11, ffy: 2, fb: -3, drop: 11, lean: -4, tip: -6, lEx: 6, lEy: -25, lHx: 11, lHy: -32, wa: 20, rEx: -8, rEy: -15, rHx: -10, rHy: -5 }, rdFl: { from: 'idle', ff: 12, ffy: 9, fb: -11, fby: 6, drop: 0, lean: -7, tip: -18, lEx: 7, lEy: -28, lHx: 14, lHy: -34, wa: 10, rEx: -8, rEy: -27, rHx: -15, rHy: -33 },
    rdTk: { from: 'idle', ff: 7, ffy: 12, fb: 0, fby: 10, drop: 5, lean: 5, tip: 12, lEx: 6, lEy: -19, lHx: 10, lHy: -16, wa: 50, rEx: -3, rEy: -18, rHx: 4, rHy: -13 },
    // upside down over it: a long arch, one leg straight up, the other bent wide, the bow a long way out in front of her
    rdU1: { from: 'idle', ff: 6, ffy: 8, fb: -8, fby: 6, drop: 0, lean: -2, tip: -10, lEx: 8, lEy: -29, lHx: 14, lHy: -34, wa: -44, rEx: 2, rEy: -28, rHx: 8, rHy: -31 },
    rdU2: { from: 'idle', ff: 3, ffy: 0, fb: -9, fby: 8, drop: -2, lean: -4, tip: -18, lEx: 10, lEy: -31, lHx: 18, lHy: -38, wa: -44, rEx: -7, rEy: -20, rHx: 3, rHy: -28 }, rdU3: { from: 'idle', ff: 2, ffy: -2, fb: -10, fby: 9, drop: -3, lean: -5, tip: -22, lEx: 11, lEy: -32, lHx: 20, lHy: -40, wa: -44, rEx: -11, rEy: -17, rHx: -1, rHy: -25 },
    rdUL: { from: 'idle', ff: 6, ffy: 5, fb: -11, fby: 9, drop: -2, lean: -2, tip: -10, lEx: 11, lEy: -30, lHx: 20, lHy: -37, wa: -50, rEx: -12, rEy: -21, rHx: -18, rHy: -15 },
    // down on the end of it: knees up at her chest, the bow out behind; and both legs straight
    rdFc: { from: 'idle', ff: 9, ffy: 13, fb: -1, fby: 12, drop: 3, lean: 3, tip: 12, lEx: 7, lEy: -28, lHx: 13, lHy: -35, wa: -40, rEx: -7, rEy: -28, rHx: -13, rHy: -34 }, rdFf: { from: 'idle', ff: 5, ffy: -2, fb: -4, fby: -2, drop: -2, lean: 0, tip: 10, lEx: 6, lEy: -30, lHx: 12, lHy: -38, wa: -50, rEx: -6, rEy: -30, rHx: -11, rHy: -39 },
    rdSt: { from: 'idle', ff: 10, fb: -8, drop: 12, lean: 5, tip: 16, lEx: 8, lEy: -15, lHx: 14, lHy: -9, wa: 50, rEx: -8, rEy: -15, rHx: -15, rHy: -9 }, rdLd: { from: 'idle', ff: 9, fb: -7, drop: 9, lean: 4, tip: 10, lEx: 6, lEy: -16, lHx: 11, lHy: -12, wa: 40, rEx: -6, rEy: -15, rHx: -11, rHy: -10 },
  });

  // ---------------------------------------------------------------- where everything is at T
  const T0 = 1.6, T1 = 2.5, T2 = 3.75, T3 = 5.3, dirOf = a => [Math.cos(a * D2R), Math.sin(a * D2R)], bump = (t, a, b, c) => (t < 0 || t > a + b + c ? 0 : t < a ? t / a : t < a + b ? 1 : 1 - s01((t - a - b) / c));
  // through these points, smoothly: [T, x, y, a, ease]. No ease: as something heavy goes, round the bends
  const tr = (K, T) => {
    const n = K.length - 1; if (T <= K[0][0]) return K[0].slice(1, 4); if (T >= K[n][0]) return K[n].slice(1, 4); let i = 0; while (K[i + 1][0] <= T) i++; const A = K[i], C = K[i + 1], h = C[0] - A[0], u = (T - A[0]) / h, r = []; if (C[4]) { const k = PtK.EASE[C[4]](u); for (let c = 1; c < 4; c++) r.push(lerp(A[c], C[c], k)); return r; }
    const P = K[i - 1] && !A[4] ? K[i - 1] : A, N = K[i + 2] && !K[i + 2][4] ? K[i + 2] : C, u2 = u * u, u3 = u2 * u; for (let c = 1; c < 4; c++) { const m0 = (C[c] - P[c]) / Math.max(1e-6, C[0] - P[0]) * h, m1 = (N[c] - A[c]) / Math.max(1e-6, N[0] - A[0]) * h; r.push((2 * u3 - 3 * u2 + 1) * A[c] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * C[c] + (u3 - u2) * m1); } return r;
  };
  // what doesn't change: where they stand, how big they are, which of the three rides it is ('loop': they go with it; 'stuck': too heavy for that; 'over': it went past)
  const geo = S => {
    let G = S.mem.G; if (G) return G; const v = S.V.of(S.tgt) || {}, A = v.art || {}, L = S.J.L[S.foes.indexOf(S.tgt)] || {}, w = L.own ? 0 : L.w || 1, tall = Math.min(A.tall || 50, 170), wide = v.st && v.st.w || 60, half = clamp(wide * 0.42, 16, 62); G = S.mem.G = { x0: S.x0, y0: S.y0, ex: S.tgt.x, ey: S.tgt.y, hy: A.hitY || 25, rp: L.piv || 20, pv: A.floats ? clamp(A.hitY || 25, 20, 56) : L.piv || 20, fly: !!A.floats, tall, half, w, L, lies: !!L.lie && !A.floats };
    G.gN = clamp(lerp(S.y0, S.tgt.y, 0.45), S.y0 + 8, S.tgt.y);          // (how far down the stage they're nailed)
    G.fat = clamp((G.lies ? wide * 0.5 : tall * 0.55), 20, 32); G.up = clamp(17 + G.fat * 0.6, 29, 38);          // (nailed: how thick they are where it goes through, and how high their middle is)
    return G;
  };
  const mode = S => (S.g[0] === 0 || S.g[1] === 0 ? 'over' : geo(S).w >= 0.7 ? 'loop' : 'stuck');
  const live = () => { const S = typeof PtK !== 'undefined' && PtK.L[PtK.L.length - 1]; return S && S.K.id === 'joyride' && S.F === View.F ? S : null; };
  const off0 = S => !!TeM.shot(S, 0) || S.g[0] !== undefined;          // (she has let the first one go)
  const tail3 = S => (S.g[3] === undefined ? Infinity : S.t[3]);

  // THE DRAW: three heaves. [from, to, how big it is after it], how far back she has walked with the string, and how far she leans
  const HV = [[0.3, 0.52, 0.44], [0.74, 0.94, 0.74], [1.14, 1.34, 1]], SC0 = 0.19, PLANT = 0.24, BX = 13;
  const grow = T => { let k = SC0, p = SC0; for (const h of HV) { k = lerp(p, h[2], PtK.EASE.back(clamp((T - h[0] - 0.03) / (h[1] - h[0]), 0, 1))); if (T < h[1]) return Math.max(SC0 * 0.8, k); p = h[2]; } return 1; };
  const BACK = [[0, 0], [0.3, -2], [0.5, 15, 'out2'], [0.72, 11.5, 'io'], [0.92, 32, 'out2'], [1.12, 28, 'io'], [1.32, 46, 'out2'], [1.44, 44, 'io'], [1.6, 46, 'lin']], TILT = [[0.24, 0], [0.31, 9, 'io'], [0.47, -17, 'out2'], [0.72, -4, 'io'], [0.89, -27, 'out2'], [1.12, -12, 'io'], [1.29, -37, 'out2'], [1.44, -34, 'io'], [1.6, -38, 'lin']];
  const strain = T => (T > 1.34 && T < T0 ? (Math.floor(T * 40) % 2 ? 0.8 : -0.8) * (0.4 + 0.6 * s01((T - 1.34) / 0.2)) : 0);
  // where the end of the string is, in her fists: as she's drawn just now (S.mem.nk), or as it should be
  const fistPlan = (S, T) => { const b = PtK.ease(BACK, T), r = PtK.ease(TILT, T) * D2R; return [S.x0 - b + 5 + 20 * Math.sin(r) * 0.9, S.y0 - 1 - 20 * Math.cos(r)]; };
  const fistNow = S => { const v = S.v, p = v.p || {}, le = Math.round(p.lean || 0) * 0.6, dr = Math.round(p.drop || 0), x = ((p.lHx || 0) + (p.rHx || 0)) / 2 + le, y = ((p.lHy || 0) + (p.rHy || 0)) / 2 + dr, r = (p.roll || 0) * D2R, pv = p.piv || 20; return [v.x + x * Math.cos(r) - (y + pv) * Math.sin(r), v.y + (v.lift || 0) - pv + x * Math.sin(r) + (y + pv) * Math.cos(r)]; };
  const handAt = (S, lx, ly) => { const v = S.v, p = v.p || {}, le = Math.round(p.lean || 0) * 0.6, dr = Math.round(p.drop || 0), x = lx + le, y = ly + dr, r = (p.roll || 0) * D2R, pv = p.piv || 20, X = x * Math.cos(r) - (y + pv) * Math.sin(r); return [v.x + (v.flip ? -X : X), v.y + (v.lift || 0) - pv + x * Math.sin(r) + (y + pv) * Math.cos(r)]; };

  // THE FIRST OF IT, up to where it hits: out of the bow, down along the floor with its point in the dirt, straight up over their heads, over the top, and down on them
  const ON = T0 + 0.24;
  const flight = S => {
    const G = geo(S), y = G.y0, f = fistPlan(S, T0), x = f[0] + LEN - 2, over = mode(S) === 'over', by = G.ey - Math.min(G.pv, 60), Y = y - 11, xc = clamp(G.ex + 34, x + 158, 540);
    const K = [[T0, x, y - 31, -4], [T0 + 0.05, x + 24, y - 31, -3], [T0 + 0.14, x + 62, y - 27, 0], [ON, x + 104, y - 18, 5], [T0 + 0.32, x + 150, Y, 5], [T0 + 0.385, xc, y - 38, -32], [T0 + 0.45, xc + 6, y - 96, -60], [T0 + 0.54, xc - 6, y - 144, -42], [T0 + 0.63, lerp(xc - 26, G.ex, 0.3), y - 152, -4], [T0 + 0.72, lerp(xc - 30, G.ex, 0.6), y - 130, 28], [T0 + 0.81, lerp(xc - 20, G.ex, 0.85), lerp(y - 100, by, 0.3), 45]];
    if (!over) K.push([T1, G.ex - 4, by, 42]); else { const top = Math.max(96, G.ey - G.tall - 26); K.push([T1, G.ex - 26, top + 10, 6], [T1 + 0.16, G.ex + 26, top - 14, -46], [T1 + 0.32, G.ex + 8, top - 62, -140], [T1 + 0.5, G.ex - 66, top - 46, -214], [T1 + 0.72, G.ex - 104, lerp(top, G.ey, 0.55), -300], [T1 + 0.9, G.ex - 70, G.ey - 26, -352], [T2, G.ex - G.half - 14, G.ey - 26, -354], [T2 + 0.06, G.ex - G.half - 12, G.ey - 26, -354]); }
    return K;
  };
  // THE REST OF THE RIDE, with them on its point: a furrow, right round over everybody's heads and a long way back, flat out along the floor, up on its tail, and over like a mast
  const DR = [0.05, 0.86], LR = 60, LA = T1 + 0.16, LB = T1 + 0.82, V0 = T2 + 0.07, V1 = V0 + 0.42, OVER = 5.05;
  const nail = S => { const G = geo(S), loop = mode(S) === 'loop', n = loop ? 'nl' : 'nx'; return G[n] || (G[n] = loop ? { g: G.gN, a: 56, x: 322, h: 36 } : { g: G.ey, a: 47, x: G.ex - clamp(G.ex - 424 + G.half * 0.1, 4, 46) }); };          // (the lower one keeps clear of her bar)
  const RX = S => { const G = geo(S); return [Math.min(G.ex + 40, 512), 186, clamp(G.ex - 24, 416, 440)]; };          // (how far the furrow goes, where they come down again, where she shoots)
  // the way of its point round the loop: [x, how high]
  const round = (S, u) => { const [X1, X2] = RX(S), G = geo(S), p = (u - 0.03 * Math.sin(u * 2 * TAU)) * TAU; return [lerp(X1, X2, s01(clamp((u - DR[0]) / (DR[1] - DR[0]), 0, 1))) + LR * Math.sin(p), G.pv + LR * (1 - Math.cos(p))]; };
  const point = (S, T) => {
    const G = geo(S), N = nail(S), [X1, X2, X3] = RX(S); let k;
    if (T < LA) { k = clamp((T - T1) / (LA - T1), 0, 1); return { x: lerp(G.ex - 4, X1, k * 0.7 + k * k * 0.3), y: G.ey - G.pv - 2 * Math.abs(Math.sin(T * 50)) * (1 - k), a: lerp(42, 0, s01(k * 1.1)), g: G.ey }; }
    if (T < LB) { const u = (T - LA) / (LB - LA), h = 0.012, A = round(S, Math.max(0, u - h)), C = round(S, Math.min(1, u + h)), o = round(S, u), raw = Math.atan2(-(C[1] - A[1]), C[0] - A[0]) / D2R, near = -360 * lerp(u, s01(u), 0.7), a = lerp(near, raw + 360 * Math.round((near - raw) / 360), 0.4); return { x: o[0], y: G.ey - o[1], a, g: G.ey }; }
    const run = t => { const k = (t - LB) / (V0 - LB); return [lerp(X2, X3, k * 1.12 - 0.12 * k * k), G.pv + 3.4 * Math.abs(Math.sin((t - LB) * 15)) * (1 - 0.5 * k)]; };
    if (T < V0) { const o = run(T), t = T - T2, q = bump(t, 0.03, 0.02, 0.12); return { x: o[0], y: G.ey - o[1] + 5 * q, a: -360 + 2 + 2 * Math.sin((T - LB) * 15) + 6.5 * q, g: G.ey }; }
    // up on its tail, with them on top
    const e0 = run(V0), a0 = 2 + 2 * Math.sin((V0 - LB) * 15), d0 = dirOf(a0), tx0 = e0[0] - d0[0] * LEN, tc0 = e0[1] + d0[1] * LEN, tx1 = X3 - 96; if (T < V1) { k = (T - V0) / 0.42; const e = k * k * (3 - 2 * k), A = lerp(a0, -84, e), d = dirOf(A), tx = lerp(tx0, tx1, out(clamp(k * 1.3, 0, 1))), tc = lerp(tc0, 4, s01(k * 2.4)), g = lerp(G.ey, N.g, s01(k)); return { x: tx + d[0] * LEN, y: g - tc + d[1] * LEN, a: A - 360, g }; }
    // and over, like a mast going: slowly about its middle, nose down, and it sags a little while she aims
    const m0 = [tx1 + dirOf(-84)[0] * LEN / 2, 4 - dirOf(-84)[1] * LEN / 2], h = dirOf(N.a - 8), m1 = [N.x - 4 - h[0] * LEN / 2, N.h + 5 + h[1] * LEN / 2], u = clamp((T - V1) / (OVER - V1), 0, 1), e = 0.3 * u + 0.7 * u * u * (3 - 2 * u), q = s01((T - OVER + 0.06) / 0.26), a = lerp(-84, N.a - 8, e) + 8 * q + 1.1 * Math.sin(T * 9) * s01(u * 2) * (1 - 0.6 * q), d = dirOf(a);
    return { x: lerp(m0[0], m1[0], e) + d[0] * LEN / 2 + 4 * q, y: N.g - lerp(m0[1], m1[1], e) - 9 * Math.sin(u * Math.PI) + d[1] * LEN / 2 + 5 * q * q, a: a - 360, g: N.g };
  };
  // how deep they're on it: they sit down on it when it stands up, and slide off to the point when it hangs down
  const depth = T => (T < V0 ? 2 : T < V1 ? 2 + 7 * s01((T - V0) / 0.4) : 9 - 14 * s01((T - V1 - 0.18) / 0.5));
  // THE ARROW: { x, y its point, a which way (degrees), sc, g the floor under it }
  const hang = (S, T) => {          // ...as it is until she shoots its tail
    const G = geo(S), m = mode(S), N = nail(S); if (m === 'loop') return point(S, T);
    let a0; if (T < V0) { if (m === 'over') { const r = tr(S.mem.fl || (S.mem.fl = flight(S)), T); return { x: r[0], y: r[1], a: r[2], g: G.ey }; }
      const f = S.J.at(S.foes.indexOf(S.tgt), T), t = T - T1, k = Math.exp(-t * 2.6); return { x: (G.L.own ? G.ex : f.x) - 4 - G.half * 0.3 * s01(t / 0.1), y: G.ey - Math.min(G.pv, 60), a: 4 + 34 * Math.cos(t * 15) * k, g: G.ey }; }
    const p = hang(S, V0 - 0.001); a0 = p.a; const d0 = dirOf(a0), pl = 26, tx0 = p.x - d0[0] * LEN, ty0 = p.g - (p.y - d0[1] * LEN), tx1 = tx0 - pl + 6, base = Math.round(a0 / 360) * 360; if (T < V1) { const k = (T - V0) / 0.42, e = k * k * (3 - 2 * k), A = lerp(a0, base - 84, e), d = dirOf(A), tx = lerp(tx0, tx1, s01(k * 1.8)), tc = lerp(ty0, 3, s01(k * 2.2)); return { x: tx + d[0] * LEN, y: p.g - tc + d[1] * LEN, a: A, g: p.g }; }
    const h = dirOf(N.a), hy = Math.max(G.ey - G.tall - 12, 206), M0 = [tx1 + dirOf(-84)[0] * LEN / 2, p.g - 3 + dirOf(-84)[1] * LEN / 2], M1 = [N.x - 6 - h[0] * LEN / 2, hy - h[1] * LEN / 2], u = clamp((T - V1) / (OVER - V1), 0, 1), e = 0.3 * u + 0.7 * u * u * (3 - 2 * u), q = s01((T - OVER + 0.06) / 0.26), a = lerp(-84, N.a - 5, e) + 5 * q + 1.1 * Math.sin(T * 9) * s01(u * 2), d = dirOf(a); return { x: lerp(M0[0], M1[0], e) + d[0] * LEN / 2, y: lerp(M0[1], M1[1], e) - 10 * Math.sin(u * Math.PI) + d[1] * LEN / 2 + 5 * q * q, a, g: p.g };
  };
  const DEEP = 36, SLAM = 0.05, GAP = 0.94, SNAP = 0.2;          // how far it goes into the ground; how long it takes; when she comes down on it; and when it breaks after that
  const down = S => { const D = S.mem.D; if (D) return D; const p = hang(S, Math.max(T3, tail3(S) - 0.001)), d = dirOf(p.a), m = (p.g + DEEP - p.y) / d[1], uf = DEEP / d[1]; return (S.mem.D = { p, d, a: ((p.a % 360) + 360) % 360, x: p.x + d[0] * m, y: p.g + DEEP, m, g: p.g, uf, fx: p.x + d[0] * (m - uf), fy: p.g }); };          // (fx: where it goes into the ground; uf: how far along it from its point that is)
  const seesaw = (S, xt) => { const D = down(S), e = PtK.EASE.in2(clamp((xt - 0.045) / 0.085, 0, 1)), bo = xt > 0.13 ? 5 * Math.exp(-(xt - 0.13) * 9) * Math.abs(Math.sin((xt - 0.13) * 22)) : 0, a = lerp(D.a, -14 + bo, e), d = dirOf(a), r = 20 * s01(e); return { x: D.fx + d[0] * D.uf, y: D.fy - r + d[1] * D.uf, a, g: D.g, sc: 1 }; };
  const boatAt = (S, T, plan) => {          // (plan: as if she lets go just when she should)
    const G = geo(S); if (T < T0 || !plan && !off0(S)) { const k = grow(T), f = !plan && S.mem.nk || fistPlan(S, Math.min(T, T0)), a = -4, d = dirOf(a); return { x: f[0] + d[0] * (LEN - 2) * k, y: f[1] + d[1] * (LEN - 2) * k, a, g: G.y0, sc: k }; }
    if (T < T1) { const m = !plan && TeM.shot(S, 0), r0 = m ? Math.max(m.t, T0 - 0.02) : T0, t = m ? clamp(T0 + (T - r0) * (0.3 / Math.max(0.14, T0 + 0.3 - r0)), T0, Math.max(T, T0)) : T, r = tr(S.mem.fl || (S.mem.fl = flight(S)), Math.min(t, T1)), f = m && S.mem.nk ? Math.exp(-(T - r0) * 22) : 0, p = f > 0.02 ? fistPlan(S, T0) : null; return { x: r[0] + (p ? (S.mem.nk[0] - p[0]) * f : 0), y: r[1] + (p ? (S.mem.nk[1] - p[1]) * f : 0), a: r[2], g: lerp(G.y0, G.ey, s01((T - T0 - 0.3) / 0.4)), sc: 1 }; }
    const z = tail3(S); if (T < z) return Object.assign(hang(S, T), { sc: 1 }); const D = down(S), t = T - z;
    if (S.g[3] === 0) return { x: D.p.x, y: D.p.y + Math.min(D.g - 4 - D.p.y, 300 * t * t), a: lerp(D.a, 5, s01((t - 0.2) / 0.36)), g: D.g, sc: 1 };
    if (S.x && T >= S.x) return seesaw(S, T - S.x);
    const k = clamp(t / SLAM, 0, 1); return { x: lerp(D.p.x, D.x, k), y: lerp(D.p.y, D.y, k), a: D.a, g: D.g, sc: 1 };
  };
  const tipAt = (S, T) => { const o = boatAt(S, T, 1); return [o.x - 4, o.y]; };
  // a place on it: u along it from the point, h over its upper side
  const on = (o, u, h = 0) => { const d = dirOf(o.a), k = o.sc || 1; return [o.x - d[0] * u * k + d[1] * (7 + h), o.y - d[1] * u * k - d[0] * (7 + h)]; };

  // THEM, while they go with it: { x, y, up, roll }, and how their body bends (A: how far its two ends are above its middle; sq: squashed)
  const foeAt = (S, T) => {
    const G = geo(S), t3 = tail3(S), t = T - T1, put = (cx, ch, y, r, A, sq) => { const d = G.pv - G.rp, a = r * D2R; return { x: cx - d * Math.sin(a), y, up: Math.max(0, ch - G.rp - d * Math.cos(a)), roll: r, A, sq, cx, ch }; };          // (cx, ch: where the middle of their body is. They're turned about G.rp over their feet)
    if (T < t3) {
      const o = point(S, T), d = dirOf(o.a), n = depth(T), kick = bump(T - T2, 0.045, 0.06, 0.24), lag = T < LA ? 0 : point(S, T - 0.035).a, sw = T > V1 ? s01((T - V1) / 0.2) * (9 * Math.sin((T - V1) * 7.5) * Math.exp(-(T - V1) * 1.1) - 13 * bump(T - V1, 0.25, 0.3, 0.4)) : 0, r = T < LA ? 24 * s01(t / 0.05) * (1 - s01((t - 0.05) / 0.13)) : lag + 13 * kick + sw;
      return put(o.x - d[0] * n + 5 * kick, o.g - (o.y - d[1] * n) + 4 * kick, o.g, r, T < T1 + 0.1 ? -7 * bump(t, 0.03, 0.03, 0.12) : T > LA && T < LB ? -5 * Math.sin((T - LA) / (LB - LA) * TAU) : T > V1 ? 5 * Math.sin((T - V1) * 6 - 0.8) * s01((T - V1) / 0.2) : -6 * kick, 1);
    }
    const D = down(S), dt = T - t3, k = clamp(dt / SLAM, 0, 1), o = foeAt(S, t3 - 0.001), X = D.fx - G.up / D.d[1] * D.d[0], r1 = G.lies ? -264 + 360 * Math.round((o.roll + 264) / 360) : 10 + 360 * Math.round((o.roll - 10) / 360), q = dt - SLAM; let ch = lerp(o.ch, G.up, k), x = lerp(o.cx, X, k), A = 0, sq = 1;
    if (q >= 0) A = q < 0.05 ? 16 * q / 0.05 : lerp(16, -6, s01((q - 0.11) / 0.2)) + 3.2 * Math.exp(-q * 3.6) * Math.sin(q * 58) - 3 * bump(q - 0.31, 0.05, 0, 0.12);
    // she comes down on the other end: they slide down it, and it comes up under them
    if (S.x && T > S.x) { const xt = T - S.x, e = s01((xt - 0.045) / 0.075); x = lerp(x, D.fx + 15, e); ch = lerp(ch, 6 + 26 * s01((xt - 0.08) / 0.05) + G.fat * 0.45, e); A = lerp(A, 7, e); sq = 1 - 0.3 * bump(xt - 0.07, 0.03, 0.02, 0.05); }
    return put(x, ch, o.y, lerp(o.roll, r1, k), A, sq);
  };
  // where her second arrow goes in: over the iron, into them where there's nothing in the way; or just past the point of the big one if they're too big to have one
  const near2 = (S, f) => { const G = geo(S); if (mode(S) === 'loop') { const o = foeAt(S, T2 - 0.001); return [o.cx + 1, o.y - o.ch - clamp(G.tall * 0.3, 13, 21)]; } if (mode(S) === 'over') return [f.cx - 4, Math.min(f.cy, f.y - 14)]; const o = boatAt(S, T2, 1); return [o.x + 8, o.y - 16]; };
  // when the turn is over, and what's left of it has to be gone
  const endOf = S => (S.x ? S.x + 1.3 : (tail3(S) < Infinity ? tail3(S) : T3) + 1.5);

  // ---------------------------------------------------------------- where she is: her feet on it, how far off it, and how she leans
  // her, standing with her feet at F, turned by r: where the game wants her
  const stand = (F, r, g) => { const a = r * D2R, x = F[0] + 24 * Math.sin(a), y = F[1] - 24 * Math.cos(a) + 24; return [x, g, g - y]; };
  const feet = [[ON, 118], [ON + 0.12, 104, 'io'], [T1 - 0.12, 78, 'io'], [T1, 72], [T1 + 0.07, 57, 'out2'], [T1 + 0.24, 82, 'io'], [LB + 0.04, 84], [LB + 0.17, 72, 'io'], [LB + 0.3, 60, 'io'], [T2 - 0.05, 53, 'io'], [T2, 53], [T2 + 0.07, 63, 'out2'], [V0 + 0.14, 70], [V0 + 0.42, 130, 'in2']];
  const lift = [[ON, 0], [T0 + 0.46, 0], [T0 + 0.58, 5, 'out2'], [T0 + 0.7, 4], [T0 + 0.8, 0, 'in2'], [T1 + 0.03, 0], [T1 + 0.06, 3], [T1 + 0.13, 0]];
  // (how she leans against it: into the climb, back in the dive, against each bump on the run)
  const against = [[ON, -4], [T0 + 0.32, 10, 'io'], [T0 + 0.45, 30, 'io'], [T0 + 0.6, 8, 'io'], [T0 + 0.76, -14, 'io'], [T1 - 0.02, -17], [T1 + 0.05, 14, 'out2'], [LA + 0.06, 2, 'io'], [LA + 0.2, 14, 'io'], [LB - 0.14, -8, 'io'], [LB + 0.06, 6, 'io'], [LB + 0.16, -4, 'io'], [LB + 0.28, 6, 'io'], [T2 - 0.04, 3], [T2 + 0.05, -9, 'out2'], [V0 + 0.06, 6, 'io'], [V0 + 0.3, 34, 'io'], [V1 + 0.1, 34]];
  const leanOn = (S, T) => boatAt(S, T, 1).a + PtK.ease(against, T);
  const OFF = T2 + 0.5, TURN = OFF + 0.17, SET = OFF + 0.52;          // it throws her off; she turns over; she's where she wants to be
  // over its tail, upside down: her middle
  const hover = (S, T) => { const o = boatAt(S, Math.min(T, tail3(S) - 0.001), 1), n = on(o, LEN, -7), a = ((o.a % 360) + 360) % 360, e = s01((a - 20) / 30); return [n[0] - 37 - 3 * (1 - e), n[1] - 33 + 1.4 * Math.sin(T * 5)]; };
  // { x, g, up, r, f } at T: g the floor she's over, r how far round, f turned to the left
  const herAt = (S, T) => {
    if (T >= T0 && !off0(S)) T = T0 - 0.001; const G = geo(S), y = G.y0, z = Math.max(T3, S.g[3] === undefined ? T3 + 0.3 : S.t[3]), at = (F, r, g, f = 0) => { const q = stand(F, r, g); return { x: q[0], g, up: q[2], r, f }; };
    if (T < T0) { const r = PtK.ease(TILT, T); return at([G.x0 - PtK.ease(BACK, T) + strain(T), y + 2 * s01(-r / 30)], r, y); }
    const bk = PtK.ease(BACK, T0); if (T < T0 + 0.055) { const k = out((T - T0) / 0.055); return at([G.x0 - bk - 15 * k, y - 3 * Math.sin(k * 3.1)], lerp(-38, -20, k), y); }
    const J0 = T0 + 0.165, xr = G.x0 - bk - 15, xj = G.x0 + 12; if (T < J0) { const k = (T - T0 - 0.055) / (J0 - T0 - 0.055); return at([lerp(xr, xj, k * 0.6 + k * k * 0.4), y], lerp(-20, 16, s01(k * 1.6)), y); }
    if (T < ON) { const o = boatAt(S, ON, 1), F = on(o, feet[0][1]), k = (T - J0) / (ON - J0), r1 = leanOn(S, ON); return at([lerp(xj, F[0], k), lerp(y, F[1], k) - 4 * 15 * k * (1 - k)], lerp(16, r1, k), y); }
    if (T < OFF) { const o = boatAt(S, T, 1), r = leanOn(S, T), F = on(o, PtK.ease(feet, T), PtK.ease(lift, T)); return at(F, r, o.g + 1); }
    const g = nail(S).g + 1; if (T <= z) {
      const o = boatAt(S, OFF, 1), r0 = leanOn(S, OFF), b = Math.round(r0 / 360) * 360, q = stand(on(o, PtK.ease(feet, OFF)), r0, g), A = [q[0], g - q[2] - 24], c = hover(S, T), u = clamp((T - OFF) / (SET - OFF), 0, 1), e = 1 - (1 - u) ** 2.3, X = lerp(A[0], c[0], e), Y = lerp(A[1], c[1], e) - 16 * Math.sin(u * Math.PI), rt = b - 116;
      if (T < TURN) return { x: X, g, up: g - Y - 24, r: lerp(r0, rt, PtK.EASE.out2((T - OFF) / (TURN - OFF)) * 0.5 + 0.5 * (T - OFF) / (TURN - OFF)), f: 0 };
      const k = clamp((T - TURN) / (SET + 0.1 - TURN), 0, 1), r = lerp(-rt, -b + 180, 1 - (1 - k) ** 2) + 10 * (1 - s01((T - SET) / 0.28)) * s01((k - 0.5) * 2) + (T > OVER ? (Math.floor(T * 40) % 2 ? 0.5 : -0.5) : 0); return { x: X, g, up: g - Y - 24, r, f: 1 };
    }
    // she has shot it. It throws her up and over backwards, and then she's down on the end of it, or home
    const h = hover(S, z), b = -Math.round(leanOn(S, OFF) / 360) * 360, top = [h[0] + (S.x ? 6 : -4), h[1] - 7], ft = z + 0.26;
    const spin = (t, t1) => { const k = clamp((t - z) / (t1 - z), 0, 1), r = b + 180 + 180 * (k * 0.75 + 0.25 * s01(k)); return r < b + 262 ? { r, f: 1 } : { r: -r + 2 * (b + 360) - b * 2, f: 0 }; };
    if (S.x) {
      const o = Object.assign(boatAt(S, S.x - 0.001)), e = stand(on(o, LEN - 5), 0, g), t1 = S.x - 0.3;
      if (T < S.x) { const s = spin(T, t1), k = clamp((T - z) / 0.34, 0, 1), j = clamp((T - z - 0.34) / (S.x - z - 0.34), 0, 1), pk = [lerp(h[0], e[0], 0.45), top[1]], X = T < z + 0.34 ? lerp(h[0], pk[0], k) : lerp(pk[0], e[0], j), y1 = g - e[2] - 24, Y = T < z + 0.34 ? lerp(h[1], pk[1], out(k)) : lerp(pk[1], y1, j * j); return { x: X, g, up: g - Y - 24, r: s.r, f: s.f }; }
      const xt = T - S.x, R = S.x + 0.44; if (T < R) { const F = xt < SNAP + 0.03 ? on(boatAt(S, T), LEN - 5) : on(rear(S, xt - SNAP), LEN - 5), q = stand(F, 0, g); return { x: q[0], g, up: Math.max(0, q[2]), r: 0, f: 0 }; }
      const F = on(rear(S, R - S.x - SNAP), LEN - 5), k = clamp((T - R) / 0.3, 0, 1); return { x: lerp(F[0], G.x0, k), g: lerp(g, y, k), up: lerp(Math.max(0, g - F[1]), 0, k) + 4 * 26 * k * (1 - k), r: 0, f: 0 };
    }
    const t1 = z + (S.g[3] === 0 ? 0.56 : 0.66), s = spin(T, t1 - 0.14), k = clamp((T - z) / (t1 - z), 0, 1), k0 = 0.4, X = lerp(h[0], G.x0, s01(k)), Yh = top[1], Y1 = y - 24, Y = k < k0 ? lerp(h[1], Yh, out(k / k0)) : lerp(Yh, Y1, ((k - k0) / (1 - k0)) ** 2); return { x: X, g: lerp(g, y, k), up: Math.max(0, lerp(g, y, k) - Y - 24), r: T >= t1 ? 0 : s.r, f: s.f };
  };
  // the back length of it, once it has broken under her: it falls flat. t: since it broke
  const rear = (S, t) => { const o = seesaw(S, SNAP), D = down(S), d = dirOf(o.a), tl = [o.x - d[0] * LEN, Math.min(D.g - 6, o.y - d[1] * LEN)], r = clamp(t / 0.13, 0, 1), a = lerp(o.a, 1.5, r * r) + 3 * Math.exp(-t * 9) * Math.sin(t * 40) * (t > 0.13 ? 1 : 0), g = dirOf(a); return { x: tl[0] + g[0] * LEN, y: tl[1] + g[1] * LEN, a, g: D.g, sc: 1 }; };
  const sampled = S => { if (S.mem.hv === S.ver && S.mem.hl) return S.mem.hl; const P = [], R = [], e = (S.x || Math.max(T3, S.g[3] === undefined ? T3 : S.t[3])) + 1; let f = 0; for (let i = 0; i * 0.0167 < e; i++) { const T = i * 0.0167, o = herAt(S, T); if (o.f !== f) { R.push([T - 0.0002, R[R.length - 1][1], 'lin'], [T - 0.0001, o.r, 'cut']); f = o.f; } P.push([T, o.x, o.g, 'lin', o.up, o.f]); R.push([T, o.r, 'lin']); } R[0][3] = 24; S.mem.hv = S.ver; return (S.mem.hl = { P, R }); };
  const herPath = S => sampled(S).P, herRoll = S => sampled(S).R;
  const herAct = S => {
    const L = [[0.13, 'rdUp', 0.1], [PLANT, 'rdPl', 0.055, 'in'], [0.31, 'rdG', 0.06], [0.47, 'rdH1', 0.14, 'out'], [0.72, 'rdS2', 0.18], [0.89, 'rdH2', 0.13, 'out'], [1.12, 'rdS3', 0.18], [1.29, 'rdH3', 0.13, 'out'], [T0 - 0.01, 'rdH3', 0.2]]; if (!off0(S)) return L; L.push([T0 + 0.03, 'rdKk', 0.035, 'in'], [T0 + 0.085, 'rdR1', 0.04], [T0 + 0.14, 'rdR2', 0.045], [T0 + 0.18, 'rdJp', 0.035], [ON + 0.02, 'rdOn', 0.045], [T0 + 0.33, 'rdSkim', 0.07], [T0 + 0.44, 'rdClimb', 0.08], [T0 + 0.6, 'rdTop', 0.11], [T0 + 0.7, 'rdTop', 0.08], [T0 + 0.81, 'rdDive', 0.09], [T1 - 0.005, 'rdDive', 0.06], [T1 + 0.045, 'rdHt', 0.045, 'out']);
    if (mode(S) === 'stuck') L.push([T1 + 0.2, 'rdDive', 0.1], [T1 + 0.36, 'rdHt', 0.1], [T1 + 0.52, 'rdD1', 0.1]); else L.push([T1 + 0.17, 'rdSkim', 0.1], [LA + 0.16, 'rdLp', 0.1], [LA + 0.34, 'rdLp2', 0.14], [LB - 0.06, 'rdLp', 0.12]);
    L.push([LB + 0.07, 'rdSurf', 0.1], [LB + 0.17, 'rdD1', 0.08], [LB + 0.24, 'rdD2', 0.07], [LB + 0.32, 'rdD3', 0.07], [T2 - 0.06, 'rdPb', 0.08], [T2 - 0.01, 'rdPb', 0.05], [T2 + 0.025, 'rdPbL', 0.035, 'in'], [T2 + 0.09, 'rdPbK', 0.06], [V0 + 0.16, 'rdSl', 0.1], [OFF - 0.02, 'rdSl', 0.1], [OFF + 0.08, 'rdFl', 0.1, 'out'], [TURN, 'rdTk', 0.09], [SET - 0.04, 'rdU1', 0.16], [SET + 0.16, 'rdU2', 0.18], [OVER, 'rdU3', 0.24], [T3 - 0.02, 'rdU3', 0.1]);
    const z = Math.max(T3, S.g[3] === undefined ? T3 + 0.3 : S.t[3]); L.push([z + 0.02, 'rdUL', 0.04, 'in'], [z + 0.13, 'rdUL', 0.1], [z + 0.26, 'rdTk', 0.12]);
    if (S.x) L.push([S.x - 0.32, 'rdFl', 0.16], [S.x - 0.14, 'rdFc', 0.14], [S.x - 0.05, 'rdFc', 0.08], [S.x, 'rdFf', 0.05, 'in'], [S.x + 0.045, 'rdSt', 0.045, 'in'], [S.x + 0.36, 'rdSt', 0.1], [S.x + 0.46, 'rdJp', 0.08], [S.x + 0.62, 'rdFc', 0.12], [S.x + 0.77, 'rdLd', 0.08], [S.x + 0.97, 'idle', 0.2]); else L.push([z + 0.5, 'rdFl', 0.14], [z + 0.68, 'rdLd', 0.05], [z + 0.76, 'rdLd', 0.05], [z + 0.98, 'idle', 0.22]); return L;
  };

  // ---------------------------------------------------------------- how a body bends that has a tree trunk through it: every column of its picture up or down, the further out the more
  const BEND = { st: null };
  if (typeof sprDraw === 'function') {
    const sd0 = sprDraw, R = 130; let c = null, q = null; sprDraw = function (g, st, x, y, o) {
      const b = BEND.st; if (!b || b !== st || BEND.F !== View.F || Math.abs(BEND.A) < 0.7 && BEND.sq > 0.97) return sd0.apply(this, arguments); if (!c) { c = document.createElement('canvas'); c.width = c.height = R * 4; q = c.getContext('2d'); }
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, R * 4, R * 4); q.setTransform(2, 0, 0, 2, R * 2, R * 2 + 60); sd0(q, st, 0, 0, o); const X = Math.round(x), Y = Math.round(y), dy = i => { const d = Math.min(46, Math.abs(X + i + 0.5 - BEND.x)); return Math.round(-BEND.A * d * d / (d + 12) / 21.4); }, sq = BEND.sq, H = R * 2, py = Y - BEND.pv; g.save(); g.imageSmoothingEnabled = false;
      for (let i = -R; i < R;) { const k = dy(i); let j = i + 1; while (j < R && dy(j) === k) j++; if (sq > 0.97) g.drawImage(c, (i + R) * 2, 0, (j - i) * 2, H * 2, X + i, Y - R - 30 + k, j - i, H); else { const w = 1 + (1 - sq) * 0.6; g.drawImage(c, (i + R) * 2, 0, (j - i) * 2, H * 2, X + i * w, py + (Y - R - 30 - py) * sq + k, (j - i) * w + 0.5, H * sq); } i = j; } g.restore();
    };
  }
  // her cape and her hair go where the wind takes them, however she's turned: back along the way she came, a moment late
  { const A = ART.archer, cl0 = A.cloth; A.cloth = function (p, t) { const C = cl0.apply(this, arguments), S = live(); if (!S || !S.v || t < S.F.t - 0.2) return C; const T = PtK.T(S, t), z = Math.max(T3, tail3(S) < Infinity ? tail3(S) : T3); if (T < T0 || T > (S.x ? S.x + 0.7 : z + 0.6)) return C;
    const P = PtK.list(S, 'path'), a = Duo.walk(P, T - 0.1), b = Duo.walk(P, T - 0.025), vx = (b.x - a.x) / 0.075, vy = (b.y - b.up - a.y + a.up) / 0.075, v = Math.hypot(vx, vy), k = clamp((v - 40) / 240, 0, 1), wx = -vx / (v || 1) * k * 1.6, wy = -vy / (v || 1) * k * 1.6 + (1 - 0.7 * k), roll = (p.roll || 0), w = Math.atan2(wy, wx) / D2R, d = (S.v.flip ? 180 - w : w) - roll, on = S.v.p && Math.abs((S.v.p.roll || 0)) > 1; if (!on && k < 0.1) return C;
    for (const n of ['cape', 'tail']) if (C[n]) Object.assign(C[n], { dir: d + (n === 'tail' ? -7 : 5), droop: 0, K: 30, Z: 0.5, wave: 5 + 9 * k, wf: 13 + 8 * k, bend: 60, seg: C[n].seg * (1 + 0.35 * k), front: 60 }); return C; }; }
  // Reduced motion: the kit leaves the camera where the fight had it, close in, and half of this goes on above that. So one slow step back to see the whole stage, still
  // until it's over, and one slow step in again.
  { const cm = PtK.cam; PtK.cam = function (S, T) { if (S.a.id !== 'joyride' || !PtK.calm()) return cm.apply(this, arguments); const M = S.mem, c = M.c0 || (M.c0 = Object.assign({ x: 320, y: 180, z: 1 }, View.camNow)), z = tail3(S), e = S.x ? S.x + 0.72 : Math.max(T3 + 0.3, z < Infinity ? z : 0) + 0.8, k = s01((T - 0.05) / 0.75) * (1 - s01((T - e) / 0.6)); return { x: lerp(c.x, 320, k), y: lerp(c.y, 164, k), z: lerp(c.z, 1.06, k) }; }; }
  { const bo = View.bladeOff; View.bladeOff = function (u) { const S = live(); if (S && S.mem.nb && u === S.me) return true; return bo ? bo.apply(this, arguments) : false; }; }

  // ---------------------------------------------------------------- what's thrown up
  // the ground of the place they're in, as colors to throw about: E solid earth, U the dust off it
  const CHIP = ['#1a0d07', '#3a2012', '#5c361b', '#80522a', '#a5743e', '#c49a60', '#d8b888'];
  const BARK = ['#1a0d07', '#2e190e', '#4a2b18', '#6a4224', '#8a5c34', '#a87a4a', '#c09a68'];
  // her bow, bent round: (gx, gy) where it's held, (nx, ny) where the string's held, k how far bent, shake, z how big, ang which way it's turned
  const bow = (B, gx, gy, nx, ny, k, sh, z = 1, ang = 0, C = RB) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), hx = gx, hy = gy; gx = gy = 0; const th = Math.sqrt(z);
    const H = (21 - 4.5 * k) * z, back = (5 + 15 * k) * z; for (const s of [-1, 1]) { const tx = gx - back, ty = gy + s * H + sh * s, mx = gx + (3.5 + 1.5 * k) * z, my = gy + s * H * 0.66; let px = gx, py = gy; for (let i = 0; i <= 50; i++) { const u = i / 50, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u, x = a * gx + b * mx + c * tx, y = a * gy + b * my + c * ty, l = Math.hypot(x - px, y - py) || 1, n = [-(y - py) / l, (x - px) / l], w = ((u < 0.18 ? 2.2 : 2.3 - 1.4 * u) + 0.6) * th + 0.3; for (let j = -w; j <= w; j += 0.5) { const e = Math.abs(j) / w, v = e > 0.72 ? 0.06 : 0.5 + 0.3 * (n[1] * j < 0 ? 1 : -1) * (s < 0 ? 1 : 0.7) + 0.1 * (1 - u); B.dot(hx + (x + n[0] * j) * ca - (y + n[1] * j) * sa, hy + (x + n[0] * j) * sa + (y + n[1] * j) * ca, u < 0.16 && e < 0.72 ? Math.min(0.92, v + 0.12) : v, u < 0.16 && i % 4 < 2 ? RG : u > 0.93 && e < 0.8 ? RK : C); } px = x; py = y; } const X = hx + tx * ca - ty * sa, Y = hy + tx * sa + ty * ca; B.needle(X, Y, nx, ny, 0.95, TeL.K, { peak: 0.5, v: 0.72, dark: 0 }); }
  };
  const RB = Duo.ramp(['#120a05', '#2a190c', '#472c14', '#684420', '#875e30', '#a67e46', '#c6a266']), RG = Duo.ramp(['#0c1c08', '#1d3d12', '#33601c', '#4f8428', '#76a83a', '#a4cc5c', '#cfe890']), RK = Duo.ramp(['#3a3226', '#6a5e48', '#94866a', '#b8aa8a', '#d4c8a8', '#ece2c8', '#fbf6e6']);
  const WIND = ['#1c3a3c', '#28504e', '#3c6c68', '#5a8c82', '#7aa898', '#98c0ae', '#b4d4c2'];
  const ground = S => {
    if (S.mem.E) return S.mem.E; let c = [150, 110, 80]; try { const b = Stage.bg, d = b.getContext('2d').getImageData(clamp(Math.round(S.tgt.x - 90), 0, b.width - 61), clamp(Math.round(S.tgt.y + 10), 0, b.height - 13), 60, 12).data; let n = 0, r = 0, g = 0, k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; k += d[i + 2]; n++; } if (n > 50) c = [r / n, g / n, k / n]; } catch (e) { /* a picture that can't be read: brown */ }
    const L = Math.max(60, c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11), k = 92 / L, m = c.map((v, i) => lerp(clamp(v * k, 0, 235), [132, 100, 74][i], 0.45)), hx = v => '#' + v.map(q => Math.round(clamp(q, 0, 255)).toString(16).padStart(2, '0')).join(''), sh = (f, add = 0) => hx(m.map((v, i) => v * f + add * [1, 0.92, 0.8][i]));
    return (S.mem.E = { E: [hx(m.map((v, i) => v * 0.16 + [6, 3, 8][i])), sh(0.32), sh(0.52), sh(0.74, 2), sh(0.94, 10), sh(1.1, 26)], U: [sh(0.26, 4), sh(0.4, 6), sh(0.56, 10), sh(0.72, 16), sh(0.88, 26), sh(1, 44)] });
  };
  // DUST: torn, never a ball: a field that's thick in the middle of each lump [x, y, r] of it and full of holes at its edges. Lit from over her shoulder, dark underneath. eat 0 .. 1
  const cloud = (q, L, U, o = {}) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const K = []; for (const b of L) { const r = b[2] * 1.45, h = r * (o.sq || 0.72); if (b[2] < 0.8) continue; K.push([b[0], b[1], r, h]); x0 = Math.min(x0, b[0] - r); x1 = Math.max(x1, b[0] + r); y0 = Math.min(y0, b[1] - h); y1 = Math.max(y1, b[1] + h); } if (!K.length) return;
    x0 = Math.max(-8, Math.floor(x0)); y0 = Math.max(-8, Math.floor(y0)); x1 = Math.min(AW + 8, Math.ceil(x1)); y1 = Math.min(AH + 8, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return; const n = w * h; if (!CL.d || CL.d.length < n) { CL.d = new Float32Array(n + 4096); CL.l = new Float32Array(n + 4096); } const D = CL.d, V = CL.l; D.fill(0, 0, n);
    for (const [bx, by, r, rh] of K) { const a = Math.max(x0, Math.floor(bx - r)), c = Math.min(x1, Math.ceil(bx + r)), e = Math.max(y0, Math.floor(by - rh)), f = Math.min(y1, Math.ceil(by + rh)); for (let y = e; y < f; y++) { const dy = (y + 0.5 - by) / rh, i0 = (y - y0) * w - x0; for (let x = a; x < c; x++) { const dx = (x + 0.5 - bx) / r, v = 1 - dx * dx - dy * dy; if (v > D[i0 + x]) { D[i0 + x] = v; V[i0 + x] = -dx * 0.5 - dy * 0.95; } } } }
    const C = Duo.ramp(U), N = C.length, B = Duo.buf(w, h), P = B.D, bw = B.w, sd = (o.seed || 0) * 3.7, dr = (o.t || 0) * 5, th = 0.34 + (o.eat || 0) * 0.95, nz = Duo.nz.bind(Duo), G = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = D[y * w + x]; let g = 0; if (d > 0) { const X = x + x0, Y = y + y0; g = d + (nz(X * 0.19 + sd, Y * 0.27 - dr) - 0.5) * 1.15 + (nz(X * 0.52, Y * 0.6 - dr * 2 + sd) - 0.5) * 0.6 - th; } CL.g = CL.g && CL.g.length >= n ? CL.g : new Float32Array(n + 4096); CL.g[y * w + x] = g; }
    const Q = CL.g; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, g = Q[i]; if (g <= 0) { P[y * bw + x] = 0; continue; } const ul = x > 1 && y > 1 ? Q[i - 2 * w - 2] : 0, dn = y < h - 2 ? Q[i + 2 * w] : 0; let k = N * 0.42 + V[i] * 1.1 + (g - ul) * 2.6 - (dn <= 0 ? 0.9 : 0) + (bayer(x + x0, y + y0) - 0.5) * 0.5; k = Math.round(k); P[y * bw + x] = C[k < 0 ? 0 : k >= N ? N - 1 : k]; }
    B.g.putImageData(B.im, 0, 0, 0, 0, w, h); q.drawImage(B.c, 0, 0, w, h, x0, y0, w, h);
  }, CL = {};
  // dust along the floor from (x, y), gone as fast as it came: way 1 or -1. far how far it runs, r how thick it is, up how high it stands near where it started
  const dust = (q, S, x, y, dt, o = {}) => { const life = o.life || 0.6; if (dt < 0 || dt > life) return; const n = o.n || 9, k = dt / life, sd = o.seed || 1, L = []; for (let i = 0; i < n; i++) { const h = (i + hash2(i, sd, 91)) / n, h2 = hash2(i, sd, 92), h3 = hash2(i, sd, 93), e = 1 - Math.exp(-dt * (5 + 5 * (1 - h))), r = (o.r || 7) * (0.4 + 0.9 * h2 * h2) * (1.15 - 0.6 * h) * Math.min(1, dt * 16 + 0.3) * (1 - 0.7 * k * k); L.push([x + (o.way || 1) * (o.far || 50) * (0.08 + 0.95 * h) * e, y - r * 0.3 - (o.up || 5) * h3 * (1 - 0.75 * h) * Math.sin(Math.PI * Math.min(1, 0.25 + k)), r, h2 * 5]); } cloud(q, L, ground(S).U, { eat: s01((k - 0.12) / 0.86), seed: sd, t: dt * 0.7 }); };
  // where it runs along the floor, and what comes up behind it: [from, to, what digs, how much]
  const RUN = [[ON - 0.02, T0 + 0.4, 'tip', 0.9], [T1 + 0.01, LA + 0.05, 'feet', 1.2], [LB - 0.05, V0 + 0.04, 'feet', 1.15], [V0, V0 + 0.3, 'tail', 1]];
  const digAt = (S, r, te) => { const o = boatAt(S, te), w = RUN[r][2]; if (w === 'tip') return [o.x - 12, o.g]; if (w === 'tail') return [on(o, LEN, -7)[0], o.g]; return [mode(S) === 'loop' ? foeAt(S, te).x - 4 : on(o, 20, -7)[0], o.g]; };
  const plough = (q, B, S, T) => {
    const L = [], C = [], m = mode(S), st = 0.02, life = 0.36; for (let r = 0; r < RUN.length; r++) { const [a, b, u, k] = RUN[r]; if (T < a || T > b + 0.6 || r && S.g[1] === undefined || (r === 1 || r === 2) && m !== 'loop' && !(r === 1 && m === 'stuck')) continue; for (let j = Math.max(0, Math.ceil((T - 0.6 - a) / st)); a + j * st < Math.min(b, T); j++) { const te = a + j * st, dt = T - te, v = dt / life, h = hash2(j, r, 95), h2 = hash2(j, r, 96), p = digAt(S, r, te);
      if (v < 1) L.push([p[0] - (10 + 46 * h) * (1 - Math.exp(-dt * 7)), p[1] + 2 - 15 * k * h2 * v - 2, (4 + 8.5 * k * h2) * Math.min(1, dt * 18) * Math.pow(1 - v, 0.6)]); if (j % 2 && v < 1.4) { const u = (120 + 190 * h2) * k * dt - 560 * dt * dt; if (u > -2) C.push([p[0] - (90 + 210 * h) * dt, p[1] + 3 - u, (2 + 3.4 * h * h2 + 1.2 * k) * (1 - 0.3 * v), dt * 14 + j, j]); } if (j % 2 === 0) B.chips(p[0], p[1] + 1, dt, 3, { R: ground(S).E, a: -132, fan: 56, v: 230 * k, s: 4 * k, g: 760, life: 0.56, seed: j + r * 40, floor: p[1] + 3 }); } }
    cloud(q, L, ground(S).U, { seed: 4, t: T * 0.6, eat: 0.05 }); for (const c of C) Duo.chunk(q, c[0], c[1], c[2], Math.round(c[3] * 2) / 2, ground(S).E, c[4]);
  };
  // THE AIR IT LEAVES: a thin line from the end of each feather, along the way that feather really went. It goes from its old end
  const thin = (B, P0, w, v) => { let P = P0; for (let j = 0; j < 3; j++) P = P.map((p, i) => (i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p)); const n = P.length - 1, C = Duo.ramp(WIND), len = []; let L = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); len.push(d); L += d; } if (L < 14) return; let i = 0, d0 = 0; for (let d = 0; d <= L; d += 0.7) { while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; } const m = clamp((d - d0) / (len[i] || 1), 0, 1), s = d / L, pr = s < 0.7 ? s / 0.7 : (1 - s) / 0.3, hw = w * Math.pow(pr, 0.7), x = lerp(P[i][0], P[i + 1][0], m), y = lerp(P[i][1], P[i + 1][1], m), nx = -(P[i + 1][1] - P[i][1]) / (len[i] || 1), ny = (P[i + 1][0] - P[i][0]) / (len[i] || 1); if (hw < 0.6) { B.dot(x, y, v * (0.35 + 0.5 * pr), C); continue; } for (let j = -hw; j <= hw; j += 0.7) B.dot(x + nx * j, y + ny * j, v * (0.5 + 0.5 * pr) * (j < 0 ? 1 : 0.72), C); } };
  const air = (B, S, T) => {
    const z = tail3(S), stop = z + SLAM, w = 0.17, n = 16, a = Math.max(T0 + 0.03, T - w), b = Math.min(T, stop); if (T < T0 + 0.05 || b - a < 0.012) return; if (S.g[1] !== undefined && mode(S) === 'stuck' && T > T1 + 0.17 && T < V0) return; const O = []; for (let i = 0; i <= n; i++) O.push(boatAt(S, lerp(a, b, i / n)));
    for (const [u, h, W, v] of [[127, -23, 1.15, 0.64], [127, 23, 1.15, 0.6], [140, -5, 0.8, 0.5]]) thin(B, O.map(o => { const d = dirOf(o.a); return [o.x - d[0] * u - d[1] * h, o.y - d[1] * u + d[0] * h]; }), W, v);
  };
  // THE GROUND STOOD UP round (x, y): slabs of it, r out. side: only those behind (-1) or in front (1). hh how tall they are for their width; low(i): how far slab i has gone down again
  const slabs = (q, x, y, r, k, R, seed, side, o = {}) => {
    if (k <= 0.02) return; const n = o.n || 15, L = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU + (hash2(i, seed, 51) - 0.5) * 0.34; if ((Math.sin(a) < 0 ? -1 : 1) !== side) continue; const d = r * (0.8 + 0.34 * hash2(i, seed, 52)), g = o.low ? o.low(i, n) : 0; if (g < 0.98) L.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.32, a, r * (0.17 + 0.2 * hash2(i, seed, 53)) * (o.w || 1), i, 1 - g]); } L.sort((a, b) => a[1] - b[1]);
    for (const [X, Y, a, s, i, up] of L) {
      const c = Math.cos(a), t = Math.sin(a), H = s * (1.25 + 0.9 * hash2(i, seed, 56)) * k * up * (o.hh || 1) * (1 - 0.35 * Math.max(0, t)), wx = (Math.abs(t) * 0.8 + 0.42) * s, wy = c * s * 0.26 * (t < 0 ? 1 : -1), ox = c * s * 0.75 * (0.4 + 0.6 * up), oy = t * s * 0.16, j = hash2(i, seed, 58) * 0.4, th = (2.5 + s * 0.2) * Math.min(1, up * 1.6), lit = c * 0.5 + 0.3 > hash2(i, seed, 59) * 0.7 ? 1 : 0; if (H < 1.5) continue;
      const A = [X - wx, Y - wy], C = [X + wx, Y + wy], E = [X + wx * 0.66 + ox, Y + wy * 0.7 + oy - H * (1 - j)], F = [X - wx * 0.74 + ox, Y - wy * 0.7 + oy - H], M1 = [X + ox + wx * 0.08, Y + oy - H * (1.02 + 0.2 * hash2(i, seed, 60))];
      Duo.poly(q, [[A[0] - 1, A[1] + 2], [C[0] + 1, C[1] + 2], [E[0] + 1, E[1]], [M1[0], M1[1] - 1], [F[0] - 1, F[1]]], R[0]); Duo.poly(q, [A, C, E, M1, F], R[t < 0 ? 2 : 1 + lit]); Duo.poly(q, [[lerp(A[0], C[0], 0.5), lerp(A[1], C[1], 0.5)], C, E, M1], R[1]);
      Duo.poly(q, [F, M1, [M1[0] + c * th, M1[1] + th * 0.8], [F[0] + c * th, F[1] + th * 0.8]], R[4]); Duo.poly(q, [M1, E, [E[0] + c * th, E[1] + th * 0.8], [M1[0] + c * th, M1[1] + th * 0.8]], R[3]); fxLine(q, Math.round(F[0]), Math.round(F[1]), Math.round(M1[0]), Math.round(M1[1]), R[5]);
      const m = 0.25 + 0.5 * hash2(i, seed, 61); fxLine(q, Math.round(lerp(A[0], C[0], m)), Math.round(lerp(A[1], C[1], m)), Math.round(lerp(F[0], E[0], m)), Math.round(lerp(F[1], E[1], m) + H * 0.35), R[0]);
    }
  };
  // cracks in the floor from (x, y): dark, with a lit lower lip. k how far they've run, gone 0 .. 1
  const cracks = (q, x, y, r, k, R, seed, gone = 0, n = 11) => { for (let i = 0; i < n; i++) { const a0 = (i + 0.3 * hash2(i, seed, 21)) / n * TAU, len = r * (0.5 + 0.7 * hash2(i, seed, 22)) * (0.6 + 0.4 * Math.abs(Math.cos(a0))); let px = x, py = y, a = a0; const m = 7; for (let j = 0; j < m; j++) { if (j / m > k) break; a += (hash2(i * 9 + j, seed, 23) - 0.5) * 0.9; a = lerp(a, a0, 0.3); const l = len / m, X = px + Math.cos(a) * l, Y = py + Math.sin(a) * l * 0.34; if (hash2(i * 9 + j, seed, 24) >= gone) { const w = j < 2 ? 3 : j < 5 ? 2 : 1; for (let h = 0; h < w; h++) fxLine(q, Math.round(px), Math.round(py) + h, Math.round(X), Math.round(Y) + h, R[0]); if (j < 6) fxLine(q, Math.round(px), Math.round(py) + w, Math.round(X), Math.round(Y) + w, R[4]); if (j === 3 && len > r * 0.6) fxLine(q, Math.round(X), Math.round(Y), Math.round(X + Math.cos(a + 0.8) * l * 1.3), Math.round(Y + Math.sin(a + 0.8) * l * 0.5), R[0]); } px = X; py = Y; } } };
  // LUMPS OF THE GROUND: thrown out, down, one bounce, and there they lie, with a shadow, till they crumble, the furthest first. Nobody has one on their place
  const GR = 1250;
  const lumps = (S, key, x, g, o) => {
    if (S.mem[key]) return S.mem[key]; const homes = S.party.concat(S.foes).map(u => [u.x, u.y]), L = []; for (let i = 0; i < o.n; i++) {
      const sd = o.seed, h = hash2(i, sd, 31), h2 = hash2(i, sd, 32), h3 = hash2(i, sd, 33), h4 = hash2(i, sd, 34), s = o.dir ? (h < o.dir ? 1 : -1) : i % 2 ? 1 : -1, big = i < o.big, vy = o.up * (big ? 0.62 + 0.38 * h2 : 0.4 + 0.75 * h2), tf = 2 * vy / GR, vb = vy * 0.28, tb = 2 * vb / GR, x0 = x + s * (4 + 16 * h3), y = g + (h4 - 0.42) * 40; let X = x0 + s * (big ? 26 : 18) + s * o.wide * (big ? 0.6 : 1) * h3 * (1.1 - 0.35 * h2);
      for (const [a, b] of homes) if (Math.abs(X - a) < 21 && Math.abs(y - b) < 13) X = a + (X < a ? -23 : 23); L.push({ x0, X, y, vy, tf, vb, tb, vx: (X - x0) / (tf + 0.3 * tb), r: big ? 5.5 + 4.5 * h : 1.7 + 3 * h * h, s, big, i: i + sd });
    } const far = Math.max(1, ...L.map(l => Math.abs(l.X - x))); for (const l of L) l.go = 1 - Math.abs(l.X - x) / far; return (S.mem[key] = L);
  };
  const lump = (q, S, L, g, t, part, go) => {          // part: 'back' and 'fore' (in the air), 'floor' (lying there). go: seconds after which they start to crumble
    const E = ground(S).E, puffs = []; for (const l of L) {
      const lies = t >= l.tf + l.tb; if (lies !== (part === 'floor') || t < 0) continue; let X, u = 0, r = l.r, y = l.y, a = 0; if (lies) { X = l.X; a = (l.tf + l.tb) * 8 * l.s; const k = clamp((t - go - 0.36 * l.go) / 0.13, 0, 1); if (k >= 1) continue; r *= 1 - 0.75 * k; y += 2 * k; q.fillStyle = 'rgba(8,4,14,0.5)'; q.fillRect(Math.round(X - r * 0.95), Math.round(y + r * 0.45), Math.round(r * 2.1), r > 4 ? 2 : 1); }
      else { if ((l.y < g - 1 ? 'back' : 'fore') !== part) continue; if (t < l.tf) { X = l.x0 + l.vx * t; u = l.vy * t - GR * t * t / 2; y = lerp(g, l.y, t / l.tf); a = t * 8 * l.s; } else { const d = t - l.tf; X = l.x0 + l.vx * (l.tf + 0.3 * d); u = l.vb * d - GR * d * d / 2; a = t * 8 * l.s; }
        if (l.big && t < 0.3) for (let j = 1; j <= 3; j++) { const te = t - 0.028 * j; if (te < 0.004) break; puffs.push([l.x0 + l.vx * te, g - l.vy * te + GR * te * te / 2 + 3, l.r * 1.15 * Math.pow(0.62, j - 1) * (1 - t / 0.3), j]); } }
      if (l.r >= 6) Duo.rock(q, X, y - u - r * 0.35, r, a, E, l.i); else Duo.chunk(q, X, y - u - r * 0.35, r, Math.round(a * 4) / 4, E, l.i);
    } if (puffs.length) cloud(q, puffs, ground(S).U, { seed: 7, t: t });
  };

  // ---------------------------------------------------------------- the pieces of it, when it breaks
  const feathers = (B, S, x, y, g, dt, seed, n = 3) => { for (let i = 0; i < n; i++) { const life = 0.5 + 0.14 * hash2(i, seed, 11); if (dt < 0 || dt > life) continue; const h = hash2(i, seed, 12), h2 = hash2(i, seed, 13), e = 1 - Math.exp(-dt * 6), X = x + (h - 0.5) * 70 * e + Math.sin(dt * 9 + i) * 4, Y = Math.min(g + 1 - i * 3, y - 24 * e * (0.4 + h2) + 170 * dt * dt), a = Math.sin(dt * 8 + i * 2) * 0.8 + i, l = (6.5 + 2.5 * h) * (dt > life - 0.12 ? (life - dt) / 0.12 : 1); if (l > 1.5) B.vane(X - Math.cos(a) * l, Y - Math.sin(a) * l, X + Math.cos(a) * l, Y + Math.sin(a) * l, 2.8, RAMPS[3], { bar: 5 }); } };
  const splinters = (B, x, y, dt, g, n, w, seed, R = CHIP, life = 0.42) => B.chips(x, y, dt, n, { R, a: -90, fan: 200, v: 190, s: 5, g: 900, life, w, h: 6, seed, floor: g + 3 });
  // a length of it, from a to b along it, that goes end over end, low, and is splinters the moment it hits the floor. o: where the arrow lay; vx, vy how it's thrown, w how fast it turns
  const tumble = (B, S, o, a, b, dt, vx, vy, w, seed, T) => {
    const m = (Math.max(0, a) + Math.min(LEN, b)) / 2, half = (Math.min(LEN, b) - Math.max(0, a)) / 2, d = dirOf(o.a), x = o.x - d[0] * m, y = o.y - d[1] * m, g = o.g, pos = t => { const r = (o.a + w * t) * D2R; return [x + vx * t, y - vy * t + GR * 0.55 * t * t, r]; }, low = t => { const p = pos(t); return p[1] + Math.abs(Math.sin(p[2])) * half; }; let te = 0.1; while (te < 0.6 && low(te) < g - 1) te += 0.01;
    if (dt < te) { const p = pos(dt); boat(B, { x: p[0] + Math.cos(p[2]) * m, y: p[1] + Math.sin(p[2]) * m, a: p[2], from: a, to: b, seed, T, floor: g + 3, flut: 0.6 }); } else { const p = pos(te), t = dt - te; splinters(B, p[0], g - 5, t, g, 16, half * 1.5, seed + 20, b < 60 ? RAMPS[2] : CHIP); if (b > 100) feathers(B, S, p[0], g - 8, g, t, seed + 3, 4); }
  };
  const CUT = 50;
  const pieces = (q, B, S, T) => {
    const z = tail3(S), t3 = T - z; if (t3 < 0) return; const D = down(S);
    if (S.g[3] === 0) { const f = boatAt(S, z + 0.72), t = t3 - 0.72; if (t >= 0) { tumble(B, S, f, 0, 49, t, 60, 120, 330, 60, T); tumble(B, S, f, 49, 96, t, 10, 150, -350, 61, T); tumble(B, S, f, 96, 999, t, -50, 130, 340, 62, T); splinters(B, f.x - 49, f.y, t, D.g, 8, 8, 63); splinters(B, f.x - 96, f.y, t, D.g, 8, 8, 64); } return; }
    if (S.x) {
      const t = T - S.x - SNAP; if (t < 0) return; const o = seesaw(S, SNAP), d = dirOf(o.a), cu = [o.x - d[0] * CUT, o.y - d[1] * CUT]; splinters(B, cu[0], cu[1], t, D.g, 22, 8, 71);
      // the head of it goes off low to the right; the back falls flat with her on it, and breaks in two as she jumps off
      tumble(B, S, o, 0, CUT, t, 210, 225, -700, 3, T); const q0 = 0.44 - SNAP; if (t < q0) { const r = rear(S, t); boat(B, { x: r.x, y: r.y, a: r.a * D2R, from: CUT, seed: 3, T, flut: 0.3 }); } else { const r = rear(S, q0); tumble(B, S, r, CUT, 95, t - q0, 74, 120, 430, 81, T); tumble(B, S, r, 95, 999, t - q0, -66, 105, -420, 82, T); splinters(B, r.x - 95, r.y, t - q0, D.g, 12, 8, 83); }
      return;
    }
    // nobody comes down on it: it splits from her arrow down, and falls apart to both sides
    const t = t3 - 0.74; if (t < 0) return; const F = [D.fx, D.fy], tt = 0.3; for (const s of [1, -1]) { const e = clamp(t / tt, 0, 1), a = D.a - s * (s > 0 ? 50 : 100) * e * e, d = dirOf(a); if (t < tt) boat(B, { x: F[0] + d[0] * D.uf, y: F[1] + d[1] * D.uf, a: a * D2R, half: s, floor: D.g + 2, seed: 5, T, flut: 0.6 }); else { for (const u of [24, 56, 88]) splinters(B, F[0] - d[0] * u, Math.min(D.g - 3, F[1] - d[1] * u), t - tt, D.g, 9, 18, 100 + s * 5 + u); feathers(B, S, F[0] - d[0] * 88, D.g - 8, D.g, t - tt, 7 + s); } } splinters(B, F[0] - D.d[0] * 90, F[1] - D.d[1] * 90, t, D.g, 12, 8, 9);
  };
  const whole = (S, T) => { const z = tail3(S); if (S.outAt != null && S.g[3] === undefined && T >= S.outAt) return false; if (T < z) return true; if (S.g[3] === 0) return T < z + 0.72; return S.x ? T < S.x + SNAP : T < z + 0.74; };
  const blast = S => { const D = down(S); return lumps(S, 'lb', D.fx, D.g, { n: 34, big: 8, up: 520, wide: 170, seed: 5 }); }, kick = S => { const D = down(S); return lumps(S, 'lk', D.fx + 6, D.g, { n: 16, big: 3, up: 400, wide: 100, seed: 15, dir: 0.75 }); };          // (what the crash throws out; and what comes up with its point)

  // ---------------------------------------------------------------- the move
  TeM.fin('joyride', GAP, { str: 2.2, wt: 13, wind: -0.1, keys: [[-0.1, 'rdFf', 0.1], [0, 'rdSt', 0.05]] }, { tail: [[0.9, 'home', 0.3]], end: 1.3 });
  const crashAt = S => (S.g[3] > 0 ? S.t[3] + SLAM : Infinity);
  // her bow in her hand, and the string in the other: at the big arrow's tail, or standing in the ground
  const grip = (S, T) => { const p = S.v.p || {}, z = lerp(0.7, 1.5, s01((T - 0.13) / 0.12)), k = clamp((grow(T) - SC0) / (1 - SC0), 0, 1), h = handAt(S, p.lHx == null ? 11 : p.lHx, p.lHy == null ? -21 : p.lHy), e = s01((T - PLANT + 0.03) / 0.05), H = (21 - 4.5 * k) * z, bk = (5 + 15 * k) * z; return { x: lerp(h[0], S.x0 + BX - 4 + bk, e), y: lerp(h[1], S.y0 + 3 - H, e), z, k }; };
  PtK.add('joyride', {
    fresh: true, after: 0.8, quiet: ['x'], hold: 1.04, stops: { 0: 0.05, 1: 0.12, 2: 0.07, 3: 0.03, x: 0.1 },
    start(S) { make(); geo(S); ground(S); BEND.st = null; },
    tick(S, T) {
      TeM.tick(S, T, { noX: true, mute: [0], snd: 'teHeavy' }); const M = S.mem, m3 = M.sh && M.sh[3], m2 = TeM.shot(S, 2); if (m3 && m3.gone && !m3.mine) { m3.mine = 1; const p = S.v.p || {}; m3.from = handAt(S, p.lHx || 14, p.lHy || -34); } if (m2 && !m2.mine) { m2.mine = 1; const c = ART.archer.crystal(S.v.p || {}); m2.from = handAt(S, c.x, c.y); }
      if (!M.v0 && off0(S)) { M.v0 = 1; S.ver++; }
      if (!M.crash && T >= crashAt(S)) { M.crash = 1; S.stop(0.16); S.snd('teRnail'); S.shake(15, 0.7); const D = down(S); S.light(D.fx, D.g - 20, 120, [255, 170, 100], 0.16, 0.4); S.rim(D.fx, 190, 0.8, 0.4); } if (M.crash && !M.crk && S.x && T >= S.x + SNAP) { M.crk = 1; S.snd('teRsnap'); S.shake(8, 0.4); }
      M.nb = T > 0.12 && !(off0(S) && T > T0 + 0.15) && T < T0 + 0.35 || T > SET - 0.1 && T < Math.max(T3, tail3(S) < Infinity ? tail3(S) : 9e9) + 0.24 && S.g[3] !== 0;
      // the number over them goes out before her bar comes up under it
      for (const n of S.V.nums) if (n.u === S.tgt && T > 2.6 && T < T2 - 0.1) n.life = Math.min(n.life, Math.max(0.01, S.F.t - n.t0 + 2.9 - T));
      const e = S.x ? S.x + 0.13 : S.g[3] === 0 ? S.t[3] : 9e9; if (mode(S) === 'loop' && T >= T1 && T < e && !PtK.calm()) { const o = foeAt(S, T), v = S.V.of(S.tgt); BEND.st = v && v.st; BEND.F = S.F; BEND.x = o.cx; BEND.A = o.A; BEND.sq = o.sq; BEND.pv = geo(S).pv; } else BEND.st = null;
    },
    foes(S, J) {
      const i = S.foes.indexOf(S.tgt), L = J.L[i], m = mode(S), G = geo(S); if (!L) return; const z = S.at[3], miss = S.g[3] === 0, X3 = RX(S)[2];
      // the others jump out of its way: as it comes down beside them, and as it comes back; and the crash lifts them off their feet
      J.each(j => { if (j === i || S.g[1] === undefined && S.g[0] === 0) return; const o = J.of(j), w = o.w, s = o.x >= G.ex ? 1 : -1; let h = 0; if (m !== 'over') J.go(j, S.at[1] + 0.015 + Math.abs(o.x - G.ex) * 0.0003, { x: o.x + s * (18 + 8 * hash2(j, 3, 3)), arc: 15, t: 0.26, then: 'rest', spin: 0 });
        if (m === 'loop') { const c = clamp((o.x - 186) / (X3 - 186), 0, 1); J.go(j, LB + (V0 - LB) * c - 0.03, { x: o.x + (o.x > X3 + 10 ? 26 : 34), arc: 20 + 14 * (1 - s01((o.x - X3) / 60)), t: 0.28, then: 'rest', spin: 0 }); } else if (m === 'stuck') h = 0;
        if (!miss) { J.home(j, T2 + 0.4, 0.5); J.go(j, z + SLAM + 0.02 + Math.abs(o.x - 350) * 0.0004, { x: o.x + 9 * w, arc: 26, t: 0.32, then: 'rest' }); if (S.x) J.go(j, S.x + 0.13, { x: o.x + 13 * w, arc: 12, t: 0.22, then: 'rest' }); } J.home(j, (S.x || z) + 0.72, 0.32); });
      if (m === 'loop') {
        J.carry(i, S.at[1], T => { const o = foeAt(S, T), q = T - crashAt(S); return { x: o.x, y: o.y, up: o.up, roll: o.roll, air: q < 0 || q > 0.02, hurt: 1 }; });
        if (miss) { const a = foeAt(S, z - 0.001); J.go(i, z + 0.02, { x: L.x, y: L.y, up: 0, t: 0.42, arc: 24, then: 'rest', spin: Math.round(a.roll / 360) * 360 - a.roll }); return; }
      } else if (m === 'stuck' && !L.own) { J.go(i, S.at[1] + 0.02, { x: L.x + 46, t: 0.5, then: 'rest' }); if (S.g[2] !== 0) J.go(i, S.at[2], { x: L.x + 60, t: 0.1, then: 'rest' }); J.home(i, S.at[2] + 0.2, 0.4); } else if (S.g[2] !== 0) { J.go(i, S.at[2], { x: L.x + 16, t: 0.08, then: 'rest' }); J.home(i, S.at[2] + 0.3, 0.3); }
      if (m !== 'loop' && !miss) J.go(i, z + 0.03, { x: L.x + 4, t: 0.06, then: 'rest' });
      if (miss) return; if (S.x) { const a = J.at(i, S.x + 0.13); J.up(i, S.x + (m === 'loop' ? 0.13 : 0.06), { h: 92, t: 0.34, dx: m === 'loop' ? clamp((L.x - a.x) / 2.6, -6, 44) : 12, dy: (L.y - a.y) / 2.2, spin: m === 'loop' ? 350 : 330 }); } J.home(i, (S.x ? S.x + 0.92 : z + 0.88), S.x ? 0.34 : 0.4);
    },
    path: herPath, roll: herRoll, act: herAct,
    ev: S => [[PLANT, s => { s.snd('teRfoot'); s.shake(2.4, 0.2); }], ...HV.map((h, i) => [h[0] + 0.02, s => { s.snd('teRgrow', i); s.shake(1.6 + 1.1 * i, 0.22); }]), [T0 - 0.01, s => { if (s.g[0] !== 0) { s.snd('teRgo'); s.shake(7, 0.34, -1); } }], [ON, s => s.snd('teRfoot')], [ON + 0.05, s => { s.snd('teRwind', 0); s.shake(3, 0.2); }], [T0 + 0.62, s => s.snd('teRwind', 1)], [LA, s => s.snd('teRwind', 2)], [LB - 0.02, s => { if (mode(s) === 'loop') { s.snd('teRgrind'); s.shake(5, 0.4); } }], [T2 + 0.12, s => s.snd('teRrear')], [OFF, s => s.snd('teRwind', 0)], [OFF + 0.16, s => s.snd('teRwind', 1)], [SET - 0.05, s => { const h = hover(s, T3); if (s.g[3] === undefined) s.light(h[0] + 14, h[1] + 8, 60, [255, 214, 150], 0.3, 1.1); }]].concat(S.x ? [[S.x - 0.3, s => s.snd('teRwind', 2)]] : S.g[3] > 0 ? [[S.t[3] + 0.74, s => s.snd('teRsnap')], [S.t[3] + 1.08, s => s.snd('teRfall')]] : []),
    slow: S => [[T0 + 0.12, T0 + 0.26, 0.72]].concat(S.g[3] > 0 ? [[S.t[3] + 0.1, S.t[3] + 0.4, 0.55]] : []).concat(S.x ? [[S.x - 0.1, S.x + 0.03, 0.6], [S.x + 0.12, S.x + 0.36, 0.5]] : []),
    // nobody else is in the way of it, till the last of it has come down
    hide(v, T, S) { if (!v.u || v.u.side !== 'hero' || v.u === S.me) return 0; const e = S.x ? S.x + 0.98 : (S.g[3] !== undefined ? S.t[3] : S.at[3]) + (S.g[3] === 0 ? 1.0 : 1.1); return s01((T - T1 - 0.3) / 0.3) * (1 - s01((T - e) / 0.28)); },
    lit(T, x, S) {
      if (!S || !S.v || T < 0.2) return null; const z = tail3(S), me = Math.abs(x - S.v.x) < 2.5, up = T > OFF - 0.05 && T < z + 0.3; if (me) return up ? { shade: 0, rimL: 0.28, rimR: 0.44 } : T < T0 + 0.3 ? { shade: 0, rimL: 0.36 * s01((T - 0.2) / 0.2), rimR: 0.16 } : T < (S.x || z) + 0.4 ? { shade: 0.02, rimL: 0.2, rimR: 0.38 } : null;
      const f = S.foe(); if (Math.abs(x - f.x) < 2.5) return T > T1 && T < z + 0.5 ? { shade: 0, rimL: 0.32, rimR: 0.12 } : null; const k = s01((T - T1) / 0.15) * (1 - s01((T - 4) / 0.25)); return k > 0.02 && x > S.x0 + 120 ? { shade: 0.32 * k } : null;
    },
    cam: S => {
      const G = geo(S), m = mode(S), x = G.x0, y = G.y0, e = G.ex, gy = G.ey, z = S.at[3], loop = m === 'loop', X3 = RX(S)[2], p1 = [clamp(e + 24, x + 160, 540), y], base = [[0.12], [0.5, x + 4, y - 32, 2.04, 'io'], [1.35, x + 8, y - 34, 1.7, 'io'], [T0 - 0.02, x + 12, y - 35, 1.66, 'lin'], [T0 + 0.12, x + 36, y - 56, 1.56, 'io'], [T0 + 0.3, x + 100, y - 64, 1.48, 'io'], [T0 + 0.5, p1[0] - 40, y - 94, 1.32, 'io'], [T0 + 0.68, p1[0] - 46, y - 112, 1.34, 'io'], [T1 - 0.03, e - 36, gy - 74, 1.5, 'in2'], [T1 + 0.05, e - 20, gy - 58, 1.66, 'out']];
      const ride = loop ? [[LA + 0.05, e + 6, gy - 74, 1.3, 'io'], [LA + 0.24, 416, gy - 118, 1.2, 'io'], [LB - 0.26, 388, gy - 120, 1.2, 'io'], [LB - 0.13, 270, gy - 98, 1.27, 'io'], [LB + 0.05, 208, gy - 58, 1.6, 'io'], [T2 - 0.02, X3 - 56, gy - 70, 1.64, 'lin'], [T2 + 0.05, X3 - 42, gy - 88, 1.68, 'out'], [T2 + 0.2, X3 - 44, gy - 92, 1.62, 'lin'], [V1 - 0.04, 366, 146, 1.22, 'io'], [V1 + 0.14, 366, 143, 1.24, 'lin'], [SET + 0.06, 312, 144, 1.27, 'io'], [OVER, 314, 150, 1.31, 'io'], [z - 0.02, 314, 153, 1.35, 'lin'], [z + 0.03, 314, 154, 1.37, 'lin'], [z + 0.1, 322, 164, 1.25, 'out'], [z + 0.44, 318, 166, 1.28, 'lin'], ...(S.x ? [] : [[z + 0.74, 322, 186, 1.42, 'io']])]
        : [[LA + 0.05, e - 20, gy - 84, 1.36, 'io'], [LB - 0.16, e - 34, gy - 96, 1.32, 'io'], [T2 - 0.25, e - (m === 'over' ? 66 : 40), gy - 70, 1.6, 'io'], [T2 + 0.06, e - (m === 'over' ? 60 : 34), gy - 76, 1.66, 'lin'], [V1, clamp(e - 60, 320, 440), 160, 1.18, 'io'], [SET + 0.04, clamp(e - 80, 300, 430), 146, 1.24, 'io'], [z - 0.02, clamp(e - 84, 300, 430), 140, 1.32, 'lin'], [z + 0.03, clamp(e - 84, 300, 430), 140, 1.33, 'lin'], [z + 0.1, clamp(e - 60, 320, 440), 172, 1.26, 'out'], [z + 0.42, clamp(e - 56, 320, 440), 176, 1.3, 'lin'], ...(S.x ? [] : [[z + 0.74, clamp(e - 50, 320, 440), 192, 1.4, 'io']])];
      return base.concat(ride, S.x ? [[S.x - 0.06, loop ? 316 : e - 70, 180, 1.36, 'io'], [S.x + 0.1, loop ? 332 : e - 60, 194, 1.48, 'out'], [S.x + 0.5, lerp(322, e, 0.3), 194, 1.36], [S.x + 1.0]] : [[z + 1.0]]);
    },
    hit(S, i, g) {
      if (!g) { S.ver++; S.mem.fl = null; S.mem.D = null; return; } const f = S.foe(), G = geo(S); if (i === 3) { S.ver++; S.mem.D = null; S.snd('teSplit', 1); }
      if (i === 1) { S.snd('teRram'); S.shake(10, 0.4, 1); S.light(f.cx - 12, f.cy, 80, [255, 180, 110], 0.14, 0.26); S.rim(f.cx, 120, 0.7, 0.26); } if (i === 2) { S.snd('teThunk', 1); S.shake(6, 0.26, 1); S.light(f.cx - 10, G.ey - G.pv - 20, 60, [255, 190, 120], 0.14, 0.2); S.rim(f.cx, 90, 0.7, 0.2); } if (i === 'x') { S.snd('teRstomp'); S.shake(9, 0.4); }
    },
    floor(q, T, S) {
      if (T < T0) S.mem.nk = T > 0.3 ? fistNow(S) : null;
      const E = ground(S).E, m = mode(S), z = tail3(S), D = z < Infinity && S.g[3] > 0 ? down(S) : null, fin = (S.x || (D ? z + 0.36 : 9e9)) + 0.62, eat = s01((T - fin) / 0.5);
      // where her heels went as she pulled
      if (T > 0.36) { const k = s01((T - T1 - 0.6) / 0.4), v = S.v, far = T < T0 ? Math.max(0, S.x0 - v.x) : PtK.ease(BACK, T0) + 15 * s01((T - T0) / 0.05); if (k < 1 && far > 6 && S.g[0] !== 0) for (const [a, b, h] of [[13, -1, 3], [-4, 2, 5]]) for (let i = 0; i < far; i++) { const X = Math.round(S.x0 + a - i); if (hash2(i >> 1, a + 20, 14) < k) continue; q.fillStyle = E[1]; q.fillRect(X, S.y0 + b, 1, i < 3 || i > far - 2 ? 1 : 2); if (hash2(i, a + 30, 14) > 0.3) { q.fillStyle = E[4]; q.fillRect(X, S.y0 + b + (i < 3 ? 1 : 2), 1, 1); } } }
      // where it ran along the ground
      for (const r of [0, 1, 2]) { const [a, b, what] = RUN[r]; if (T <= a || r && !(S.g[1] > 0) || r === 1 && m === 'over' || r === 2 && m !== 'loop') continue; const e = s01((T - (r ? LB + 0.9 : T1 + 0.4)) / 0.6); if (e >= 1) continue; const A = digAt(S, r, a)[0], C = digAt(S, r, Math.min(T, b))[0], g = Math.round(r ? S.tgt.y : S.y0) + 1, w0 = r ? 3 : 1; for (let x = Math.round(Math.min(A, C)); x <= Math.max(A, C); x++) { if (hash2(x >> 2, 3 + r, 12) < e) continue; const h = Math.round(Duo.nz(x * 0.16, 3 + r) * 3), w = w0 + Math.round(Duo.nz(x * 0.1, 9 + r) * w0); q.fillStyle = E[0]; q.fillRect(x, g - 1 + h, 1, w); q.fillStyle = E[4]; q.fillRect(x, g - 1 + h + w, 1, 1); q.fillStyle = E[2]; q.fillRect(x, g - 2 + h, 1, 1); if (r && x % 13 < 3) { q.fillStyle = E[3]; q.fillRect(x, g - 4 + h, 1, 2); q.fillStyle = E[1]; q.fillRect(x, g - 2 + h, 1, 1); } } }
      if (D) { const t = T - z - SLAM, x = D.fx; if (t >= 0 && eat < 1) { const k = out(t / 0.07); cracks(q, x, D.g + 1, 176, clamp(t / 0.09, 0, 1), E, 7, eat, 13); Duo.poly(q, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, r = 70 * k * (1 - eat) * (0.8 + 0.4 * hash2(i, 5, 54)); return [x + Math.cos(a) * r, D.g + 1 + Math.sin(a) * r * 0.3]; }), E[1]); Duo.poly(q, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, r = 54 * k * (1 - eat) * (0.8 + 0.4 * hash2(i, 6, 54)); return [x + 1 + Math.cos(a) * r, D.g + 2 + Math.sin(a) * r * 0.3]; }), E[0]); lump(q, S, blast(S), D.g, t, 'floor', fin + 0.02 - z - SLAM); if (S.x) lump(q, S, kick(S), D.g, T - S.x - 0.05, 'floor', 0.62); } }
      const o = boatAt(S, T); if (whole(S, T) && (o.sc || 0) > 0.3) { const t = on(o, LEN, -7), a = Math.min(o.x, t[0]), b = Math.max(o.x, t[0]), up = o.g - (o.y + t[1]) / 2; q.fillStyle = 'rgba(8,4,14,0.42)'; const n = Math.round((b - a) / 2 * 0.95) + 4, mx = Math.round((a + b) / 2), hh = up > 60 ? 2 : 4; for (let j = -hh; j <= hh; j++) { const w = Math.round(n * Math.sqrt(1 - (j / (hh + 0.6)) ** 2)); q.fillRect(mx - w, Math.round(o.g + 1) + j, w * 2, 1); } }
    },
    mid: S => {
      const crag = (q, T, side) => {
        const z = crashAt(S); if (T < z) return; const D = down(S), t = T - z, fin = (S.x || z + 0.31) + 0.71, k = PtK.EASE.back(clamp(t / 0.055, 0, 1)) * (S.x ? 1 - 0.3 * s01((T - S.x - 0.03) / 0.07) : 1), lean = D.d[0] > 0 ? 1 : -1; if (side < 0) lump(q, S, blast(S), D.g, t, 'back');
        // far out the floor is only heaved up; close in it stands
        slabs(q, D.fx, D.g + 1, 84, clamp(k, 0, 1.1), ground(S).E, 17, side, { n: 17, hh: 0.42, w: 0.8, low: i => s01((T - fin - 0.2 * hash2(i, 4, 77)) / 0.12) }); slabs(q, D.fx, D.g + 1, 50, k, ground(S).E, 11, side, { hh: 1.05, low: i => s01((T - fin - 0.12 - 0.26 * hash2(i, 3, 77)) / 0.12) });
        if (side < 0) { dust(q, S, D.fx - 6, D.g - 6, t - 0.02, { way: -lean, n: 9, far: 150, r: 7, up: 5, life: 0.62, seed: 61 }); dust(q, S, D.fx + 8, D.g - 7, t - 0.02, { way: lean, n: 9, far: 74, r: 14, up: 34, life: 0.72, seed: 62 }); if (S.x) lump(q, S, kick(S), D.g, T - S.x - 0.05, 'back'); }
      };
      return [{ y: () => (S.g[3] > 0 ? down(S).g - 1.4 : -99), draw: (q, T) => crag(q, T, -1) }, { y: T => (T < ON - 0.04 ? S.y0 - 0.5 : boatAt(S, T).g + 0.5), draw: (q, T) => {
        const o = boatAt(S, T), xt = S.since('x', T), z = tail3(S), m = mode(S), t3 = T - z, nailed = T >= z && S.g[3] > 0, G = geo(S);
        const inn = T >= T1 && T < T2 + 0.1 && m === 'stuck' ? 22 : m === 'loop' && T >= T1 && T < z ? Math.max(8, depth(T) + 12) : 0, wob = nailed && xt < 0 ? 11 * Math.exp(-t3 * 4.2) * Math.sin(t3 * 58) : xt >= 0 ? (xt < 0.07 ? -13 * Math.sin(xt / 0.07 * 1.6) : -13 * Math.exp(-(xt - 0.07) * 14) * Math.cos((xt - 0.07) * 60)) : 0, w1 = S.since(1, T) >= 0 && T < T2 ? 8 * Math.exp(-(T - T1) * 6) * Math.sin((T - T1) * 60) : 0, w2 = S.since(2, T) >= 0 && T < T2 + 0.4 ? 7 * Math.exp(-(T - T2) * 9) * Math.sin((T - T2) * 70) : 0, wb = wob + w1 + w2, D = nailed ? down(S) : null, at = D ? D.uf + G.up / D.d[1] : 0, hole = D && m === 'loop' && xt < 0.05 && t3 > 0.02 ? [at - G.fat / 2, at + G.fat / 2] : undefined;
        TeL.sheet(q, B => { air(B, S, T); if (whole(S, T)) boat(B, { x: o.x, y: o.y, a: o.a * D2R, sc: o.sc, T, flut: T < T0 ? 0.3 : nailed ? Math.max(0.2, 1.8 * Math.exp(-t3 * 3)) : 1, inn, skip: hole, floor: nailed && xt < 0.105 ? o.g + 2 : undefined, bend: Math.abs(wb) > 0.2 ? u => wb * (nailed ? (Math.max(0, u - 30) / 113) ** 2 : (u / LEN) ** 2) : 0, pad: Math.abs(wb) }); else pieces(q, B, S, T); });
      } }, { y: () => (S.g[3] > 0 ? down(S).g + 1.6 : -99), draw: (q, T) => crag(q, T, 1) }];
    },
    front(q, T, S) {
      const E = ground(S).E, x0 = S.x0, y0 = S.y0, f = S.foe(), z = tail3(S), G = geo(S);
      // the bow goes into the ground; her heels tear it up with each pull; and it throws her back when it goes
      dust(q, S, x0 + BX - 5, y0 + 2, T - PLANT, { way: 1, n: 5, far: 20, r: 4, life: 0.34, seed: 9 }); dust(q, S, x0 + BX - 5, y0 + 2, T - PLANT, { way: -1, n: 4, far: 18, r: 4, life: 0.34, seed: 10 });
      HV.forEach((h, i) => { const X = x0 - PtK.ease(BACK, h[0]); dust(q, S, X - 6, y0 + 3, T - h[0] - 0.05, { way: -1, n: 6 + i, far: 28 + 6 * i, r: 4.5 + i, life: 0.42, seed: 11 + i }); }); const B0 = x0 - PtK.ease(BACK, T0); if (S.g[0] !== 0) { dust(q, S, B0 - 6, y0 + 3, T - T0, { way: -1, n: 11, far: 78, r: 8, life: 0.55, seed: 21, up: 14 }); dust(q, S, B0 + 26, y0 + 3, T - T0, { way: 1, n: 7, far: 90, r: 5, life: 0.4, seed: 22 }); dust(q, S, x0 + 12, y0 + 2, T - T0 - 0.165, { way: -1, n: 5, far: 26, r: 5, life: 0.34, seed: 23 }); }
      TeL.sheet(q, B => {
        // her bow, stood in the ground. It springs straight when it's gone, and she takes it with her as she comes by
        { const m = TeM.shot(S, 0) || (S.g[0] !== undefined ? { t: S.t[0] } : null), r = m ? T - m.t : -1; if (S.mem.nb && T < T0 + 0.35) { const g = grip(S, m ? Math.min(T, m.t) : T), n = S.mem.nk || fistNow(S), j = T > 1.34 && r < 0 ? (Math.floor(T * 40) % 2 ? 0.8 : -0.8) : 0; if (r < 0) { const e = s01((T - 0.26) / 0.05), bk = (5 + 15 * g.k) * g.z; bow(B, g.x, g.y, lerp(g.x - bk, n[0], e), lerp(g.y, n[1], e), g.k, j, g.z); } else { const w = Math.exp(-r * 15) * Math.cos(r * 85), u = s01((r - 0.1) / 0.06), h = handAt(S, 10, -22), z1 = lerp(1.5, 0.85, u), k = 0.12 - 0.42 * w, bk = (5 + 15 * k) * z1, X = lerp(x0 + BX - 4 + (5 + 15 * Math.max(0, k)) * 1.5, h[0], u), Y = lerp(y0 + 3 - (21 - 4.5 * k) * z1, h[1], u); bow(B, X, Y, X - bk + 11 * w, Y, k, 0, z1, 0.5 * u); } } }
        plough(q, B, S, T);
        HV.forEach((h, i) => { const dt = T - h[0] - 0.06; if (dt >= 0 && dt < 0.6) { B.chips(x0 + 6, y0 - 26, dt, 5 + i, { R: BARK, a: -90, fan: 200, v: 80 + 24 * i, s: 2.6 + 0.6 * i, life: 0.55, seed: i * 7 + 3, floor: y0 + 4, w: 50 * h[2], h: 8 }); B.chips(x0 - PtK.ease(BACK, h[0] + 0.1) + 8, y0 + 2, dt, 5 + i, { R: E, a: -60, fan: 70, v: 110 + 20 * i, s: 2.4 + 0.5 * i, g: 700, life: 0.4, seed: i * 5 + 40, floor: y0 + 5 }); } }); if (S.g[0] !== 0) B.chips(B0 + 6, y0 + 2, T - T0, 9, { R: E, a: -140, fan: 70, v: 190, s: 3.6, g: 760, life: 0.5, seed: 57, floor: y0 + 6 });
        // upside down, over its tail: her bow drawn at the end of it
        if (S.mem.nb && T > OFF) { const p = S.v.p || {}, m = TeM.shot(S, 3), r = m ? T - m.t : -1, tl = on(boatAt(S, Math.min(T, z - 0.001), 1), LEN, -7), up = s01((T - SET + 0.1) / 0.14), g = handAt(S, p.lHx == null ? 14 : p.lHx, p.lHy == null ? -34 : p.lHy), h = handAt(S, p.rHx == null ? 2 : p.rHx, p.rHy == null ? -28 : p.rHy), a = Math.atan2(tl[1] - g[1], tl[0] - g[0]), c = Math.cos(a), s = Math.sin(a), dr = clamp((g[0] - h[0]) * c + (g[1] - h[1]) * s, 4, 30), k = clamp((dr - 6) / 20, 0, 1), sz = 0.6 + 0.5 * up, w = r >= 0 ? Math.exp(-r * 14) * Math.cos(r * 90) : 0; if (r < 0) B.arrow(g[0] + c * (24 - dr), g[1] + s * (24 - dr), a, { sc: 1.35 }); bow(B, g[0], g[1], r < 0 ? g[0] - c * dr : g[0] - c * (6 - 9 * w), r < 0 ? g[1] - s * dr : g[1] - s * (6 - 9 * w), r < 0 ? k : -0.25 * w, T > OVER && r < 0 ? (Math.floor(T * 40) % 2 ? 0.6 : -0.6) : 0, sz * (r > 0.12 ? 1 - 0.4 * s01((r - 0.12) / 0.1) : 1), a); }
        for (const i of [2, 3]) TeM.wide(B, S, i, T);
        const d1 = S.since(1, T); if (d1 >= 0 && d1 < 0.6 && mode(S) !== 'over') { const p = S.mem.p1 || (S.mem.p1 = tipAt(S, T1)); B.chips(p[0], p[1] + 4, d1, 14, { R: CHIP, a: -150, fan: 130, v: 250, s: 4.6, life: 0.5, seed: 32, floor: f.y + 4 }); B.chips(p[0] + 12, p[1], d1, 10, { R: E, a: -30, fan: 90, v: 240, s: 4, life: 0.5, seed: 31, floor: f.y + 4 }); B.chips(G.ex - 8, G.ey + 1, d1, 14, { R: E, a: -100, fan: 150, v: 260, s: 4.4, g: 800, life: 0.56, seed: 33, floor: G.ey + 5 }); if (d1 < 0.1) B.star(p[0], p[1], 21, 1 - d1 / 0.1, TeL.R, { a: 12 }); }
        if (S.g[2] !== 0) { const n2 = near2(S, f); TeM.fly(B, S, 2, T, n2, { sc: 1.6, wake: { n: 4, w: 1.4 } }); const d = S.since(2, T); if (d >= 0) { if (!S.mem.sk) { const v = f.v, w = mode(S) === 'loop' ? foeAt(S, T2) : { x: f.x, y: f.y, up: f.up, roll: v.p && v.p.roll || 0 }, r = w.roll * D2R, pv = v.p && v.p.piv || 20, m = TeM.shot(S, 2), a = clamp(m ? Math.atan2(n2[1] - m.from[1], n2[0] - m.from[0]) : 0.1, -0.5, 0.6), X = n2[0] + 6 - w.x, Y = n2[1] - (w.y - w.up) + pv, c = Math.cos(-r), s = Math.sin(-r); S.mem.sk = [X * c - Y * s, X * s + Y * c - pv, a - r]; S.mem.p2 = [n2[0] - 3, n2[1]]; } const p = S.mem.p2, px = p[0] + (mode(S) === 'loop' ? 300 * Math.min(d, 0.12) : 0); if (G.L.own ? d < 0.2 : mode(S) === 'loop' && S.g[3] > 0 && T >= z ? T < z + 0.03 : S.x ? T < S.x + 0.13 : T < z + 0.9 && !(S.tgt.down && d > 1.8)) TeM.stuck(B, S, f, S.mem.sk[0], S.mem.sk[1], S.mem.sk[2], d, { sc: 1.6, noHead: true, len: 17 }); B.chips(px, p[1], d, 12, { R: TeL.K, a: -80, fan: 200, v: 210, s: 3.6, life: 0.36, seed: 41 }); B.chips(px, p[1], d, 8, { R: BARK, a: -50, fan: 110, v: 200, s: 3.4, g: 700, life: 0.42, seed: 42 }); if (d < 0.12) B.star(px, p[1], 20, 1 - d / 0.12, TeL.R, { a: 20 }); } }
        if (S.g[3] !== 0) { const o = boatAt(S, Math.min(T, z - 0.001)), t = on(o, LEN - 5, -7), d = S.since(3, T); if (z === Infinity || d < 0.4) TeM.fly(B, S, 3, T, t, { sc: 1.6, wake: { n: 4, w: 1.4 } }); if (d >= 0) { B.chips(t[0], t[1], d, 18, { R: CHIP, a: -120, fan: 230, v: 240, s: 5, life: 0.6, seed: 51 }); B.chips(t[0], t[1], d, 8, { R: RAMPS[3], a: -150, fan: 140, v: 170, s: 5, g: 380, life: 0.6, seed: 52 }); if (d < 0.12) B.star(t[0], t[1], 24, 1 - d / 0.12, TeL.R, { a: 30 }); if (whole(S, T)) { const n = boatAt(S, T), p = on(n, LEN - 9, -7), xt = S.since('x', T), wb = xt < 0 ? 11 * Math.exp(-d * 4.2) * Math.sin(d * 58) : 0, e = dirOf(n.a); if (xt < 0) B.arrow(p[0] - e[1] * wb, p[1] + e[0] * wb, n.a * D2R, { sc: 1.6, noHead: true, len: 20 }); }
          // where it goes into them
          if (mode(S) === 'loop') { const D = down(S), u = T - z - SLAM, r = G.up + G.fat * 0.42, X = D.fx - D.d[0] / D.d[1] * r; splinters(B, X, D.g - r, u, D.g, 18, 16, 91); } } }
        const c = T - crashAt(S); if (c >= 0) { const D = down(S); for (const s of [1, -1]) B.chips(D.fx + s * 22, D.g - 2, c, 15, { R: E, a: s > 0 ? -52 : -128, fan: 66, v: 300, s: 5, g: 980, life: 0.55, w: 30, h: 4, seed: 5 + s, floor: D.g + 8 }); }
      });
      const c = T - crashAt(S); if (c >= 0) {
        const D = down(S), lean = D.d[0] > 0 ? 1 : -1; lump(q, S, blast(S), D.g, c, 'fore');
        dust(q, S, D.fx - lean * 40, D.g + 9, c - 0.02, { way: -lean, n: 13, far: 190, r: 8, life: 0.66, seed: 63, up: 5 }); dust(q, S, D.fx + lean * 34, D.g + 9, c - 0.02, { way: lean, n: 12, far: 110, r: 12, life: 0.74, seed: 64, up: 24 });
      }
      if (S.x) { const D = down(S), t = T - S.x - 0.05, u = T - S.x - 0.1, tl = D.fx - dirOf(-14)[0] * (LEN - D.uf); if (t >= 0) { lump(q, S, kick(S), D.g, t, 'fore'); dust(q, S, D.fx + 12, D.g + 4, t, { way: 1, n: 8, far: 74, r: 9, life: 0.5, seed: 65, up: 16 }); } if (u >= 0) dust(q, S, tl + 4, D.g + 5, u, { way: -1, n: 7, far: 56, r: 7, life: 0.45, seed: 66, up: 8 }); dust(q, S, x0, y0 + 2, T - S.x - 0.75, { n: 6, far: 26, r: 5, life: 0.42, seed: 67 }); }
      else if (z < Infinity) dust(q, S, x0 + 4, y0 + 2, T - z - (S.g[3] === 0 ? 0.56 : 0.66), { n: 7, far: 30, r: 6, life: 0.42, seed: 68 });
    },
  });

  // ---------------------------------------------------------------- what it sounds like: a tree of a string, wood under strain, a boat's worth of air, and the ground
  Object.assign(SOUNDS, {
    teRgrow(S, t, k = 0) { S.scrape(t, { dur: 0.3 + 0.06 * k, f0: 240 - 30 * k, f1: 520 - 50 * k, q: 7, gain: 0.15 + 0.03 * k, flutter: 15 + 3 * k, peak: 0.7 }); S.scrape(t + 0.03, { dur: 0.26, f0: 900, f1: 1500, q: 5, gain: 0.04, flutter: 24, peak: 0.6 }); for (let i = 0; i < 5 + 2 * k; i++) S.burst(t + 0.04 + i * 0.045, { dur: 0.012, f: 700 + 260 * ((i * 3) % 4), q: 3, gain: 0.1 }); S.thump(t + 0.2, { f0: 130 - 20 * k, f1: 48, dur: 0.22, gain: 0.26 + 0.08 * k }); S.tone(t, 0.36, { type: 'triangle', f0: 74 + 12 * k, f1: 104 + 20 * k, gain: 0.08, attack: 0.1 }); },
    teRgo(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 128, f1: 38, gain: 0.34, attack: 0.001 }); S.burst(t, { dur: 0.03, f: 1500, q: 0.7, gain: 0.36 }); S.thump(t, { f0: 150, f1: 34, dur: 0.42, gain: 0.6 }); S.ring(t, { f: 98, dur: 0.9, gain: 0.09, parts: [1, 2.01, 3.03, 4.1], air: 0.4 }); S.swish(t + 0.02, { dur: 0.7, f0: 300, fp: 2400, f1: 500, q: 0.8, gain: 0.34, peak: 0.25, pan: 0.2 }); S.noise(t + 0.02, 0.6, { filter: 'lowpass', f0: 1800, f1: 240, gain: 0.2, attack: 0.02 }); },
    teRfoot(S, t) { S.thump(t, { f0: 260, f1: 110, dur: 0.1, gain: 0.34 }); S.burst(t, { dur: 0.02, f: 880, q: 2.4, gain: 0.26 }); S.burst(t + 0.05, { dur: 0.016, f: 740, q: 2.6, gain: 0.16 }); },
    teRwind(S, t, k = 0) { S.swish(t, { dur: 0.5 + 0.12 * k, f0: 420, fp: [1700, 2600, 3200][k % 3], f1: 380, q: 0.9, gain: 0.26, peak: 0.45, pan: [-0.2, 0.3, 0.1][k % 3] }); S.noise(t, 0.5 + 0.1 * k, { filter: 'bandpass', f0: 260, f1: 700, q: 0.8, gain: 0.13, attack: 0.16 }); for (let i = 0; i < 8; i++) S.noise(t + 0.06 + i * 0.045, 0.05, { filter: 'bandpass', f0: 1100 + 300 * (i % 2), f1: 800, q: 1.6, gain: 0.05, attack: 0.012 }); },
    teRram(S, t) { S.thump(t, { f0: 170, f1: 32, dur: 0.5, gain: 0.72 }); S.burst(t, { dur: 0.05, f: 1250, q: 0.6, gain: 0.44 }); S.burst(t + 0.006, { dur: 0.09, f: 420, q: 1.2, gain: 0.36 }); S.ring(t, { f: 311, dur: 0.6, gain: 0.05, parts: [1, 2.6, 4.3], air: 0.4 }); S.scrape(t + 0.05, { dur: 0.5, f0: 520, f1: 240, q: 2, gain: 0.2, flutter: 34, peak: 0.1 }); S.noise(t + 0.02, 0.5, { filter: 'lowpass', f0: 1500, f1: 200, gain: 0.26, attack: 0.01 }); },
    teRgrind(S, t) { S.thump(t, { f0: 120, f1: 38, dur: 0.26, gain: 0.5 }); S.scrape(t, { dur: 0.42, f0: 620, f1: 260, q: 1.8, gain: 0.22, flutter: 38, peak: 0.12 }); S.noise(t, 0.42, { filter: 'lowpass', f0: 1100, f1: 220, gain: 0.2, attack: 0.01 }); },
    teRrear(S, t) { S.scrape(t, { dur: 0.4, f0: 190, f1: 460, q: 7, gain: 0.18, flutter: 14, peak: 0.6 }); S.thump(t + 0.06, { f0: 130, f1: 44, dur: 0.24, gain: 0.44 }); S.swish(t + 0.05, { dur: 0.46, f0: 300, fp: 2200, f1: 3000, q: 0.9, gain: 0.24, peak: 0.8, pan: 0 }); for (let i = 0; i < 6; i++) S.burst(t + 0.05 + i * 0.05, { dur: 0.012, f: 600 + 200 * (i % 3), q: 3, gain: 0.1 }); },
    teRnail(S, t) { S.thump(t, { f0: 120, f1: 20, dur: 1.0, gain: 1 }); S.thump(t + 0.03, { f0: 64, f1: 26, dur: 0.9, gain: 0.6 }); S.burst(t, { dur: 0.05, f: 2300, q: 0.4, gain: 0.5 }); S.burst(t + 0.004, { dur: 0.16, f: 520, q: 0.7, gain: 0.5 }); S.ring(t, { f: 196, dur: 1.3, gain: 0.08, parts: [1, 2.76, 5.4], air: 0.6 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 3200, f1: 130, gain: 0.44, attack: 0.003 }); for (let i = 0; i < 16; i++) S.burst(t + 0.22 + i * 0.05 + 0.02 * (i % 3), { dur: 0.03, f: 360 + 260 * ((i * 5) % 6), q: 1.6, gain: 0.17 - 0.008 * i }); for (let i = 0; i < 13; i++) S.thump(t + 0.12 + i * 0.054, { f0: 150 - 3 * i, f1: 118 - 3 * i, dur: 0.05, gain: 0.26 * Math.exp(-i * 0.2) }); },
    teRstomp(S, t) { S.thump(t, { f0: 210, f1: 40, dur: 0.34, gain: 0.66 }); S.burst(t, { dur: 0.03, f: 1050, q: 1.4, gain: 0.4 }); S.scrape(t, { dur: 0.16, f0: 240, f1: 620, q: 6, gain: 0.2, flutter: 26, peak: 0.6 }); S.swish(t + 0.04, { dur: 0.5, f0: 400, fp: 2600, f1: 3600, q: 0.9, gain: 0.28, peak: 0.6, pan: 0.3 }); S.noise(t + 0.04, 0.6, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.26, attack: 0.01 }); },
    teRsnap(S, t) { S.burst(t, { dur: 0.012, f: 3000, q: 0.7, gain: 0.5 }); S.burst(t + 0.003, { dur: 0.07, f: 980, q: 1.2, gain: 0.46 }); S.thump(t, { f0: 180, f1: 44, dur: 0.3, gain: 0.54 }); for (let i = 0; i < 14; i++) S.burst(t + 0.02 + i * 0.026, { dur: 0.014, f: 900 + 420 * ((i * 5) % 5), q: 2, gain: 0.17 - 0.01 * i }); },
    teRfall(S, t) { for (let i = 0; i < 9; i++) { const d = i * 0.05 + 0.02 * (i % 2); S.burst(t + d, { dur: 0.022, f: 520 + 210 * ((i * 3) % 5), q: 3, gain: 0.2 - 0.014 * i }); S.thump(t + d, { f0: 230 - 9 * i, f1: 120, dur: 0.05, gain: 0.14 - 0.01 * i }); } },
  });
}
