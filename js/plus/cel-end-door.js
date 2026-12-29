'use strict';
// OPEN THE DOOR (Celestia, level 38; 2026-12-29, docs/plan/91-every-move-again-celestia.md): A DOOR IN THE DARK, WITH LIGHT UNDER IT. SHE KNOCKS. IT OPENS.
// It goes dark, a line of light is drawn along the floor and up and round, and there's a door in it. She tiptoes over and listens. Something behind it knocks: that's the call. She knocks back the same way with her crook, and more
// light gets out round the edges every time. The latch goes, it's open a crack; and then all the way, and what comes out is a river. It goes over all of them, and over again, and the light of it is on the party.
// All Clean: everything goes back in, and them with it, and she puts her shoulder to the door.
if (typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && typeof View !== 'undefined' && MOVES.openTheDoor) {
  const s01 = CeL.s01, out = CeL.out, WARM = [255, 196, 120], RV = ['#2a1634', '#84503e', '#bc8440', '#deae4c', '#f2d070', '#ffecb0', '#fffcec'], LT = ['#2a1230', '#6a2c4c', '#b4604c', '#e09a4c', '#fac46a', '#ffe8a8', '#fffbe8'], WD = ['#0c0812', '#1e1424', '#3a2532', '#5c3a40', '#86584a', '#b8845c', '#ecc48c'], ST = ['#0c0c18', '#1e2034', '#3a3e58', '#626884', '#949cb4', '#ccd2de', '#ffffff'];
  CeM.P({
    ceTpA: { from: 'settle', ff: 7, ffy: 3, fb: -4, drop: 1, lean: 2, tip: 6, lEx: 2, lEy: -22, lHx: 6, lHy: -26 }, ceTpB: { from: 'settle', ff: 2, fb: -7, fby: 3, drop: 0, lean: 2, tip: 2, lEx: 2, lEy: -22, lHx: 6, lHy: -27 },
    ceEar: { from: 'settle', ff: 7, fb: -6, drop: 4, lean: 7, tip: 18, lEx: 7, lEy: -24, lHx: 12, lHy: -31, rHx: 2, rHy: -15, wa: -98, glow: 0.2 }, ceEarK: { from: 'settle', ff: 6, fb: -7, drop: 3, lean: 3, tip: 8, lEx: 6, lEy: -25, lHx: 9, lHy: -33, rHx: 1, rHy: -16, wa: -102, glow: 0.2 },
    ceKnU: { from: 'settle', ff: 5, fb: -5, drop: 1, lean: -1, tip: -2, rHx: 1, rHy: -25, rEx: -4, rEy: -21, lEx: 4, lEy: -20, lHx: 5, lHy: -22, wa: -62, pull: -0.6 }, ceKn: { from: 'settle', ff: 8, fb: -6, drop: 3, lean: 4, tip: 8, rHx: 9, rHy: -23, rEx: 4, rEy: -21, lEx: 6, lEy: -19, lHx: 8, lHy: -19, wa: -16, pull: 1, glow: 0.7 },
    ceShy: { from: 'settle', ff: -2, fb: -8, drop: 4, lean: -5, tip: -8, lEx: 5, lEy: -26, lHx: 8, lHy: -34, rHx: 1, rHy: -16, wa: -100, pull: -0.5 },
    ceSnd: { from: 'settle', ff: 11, fb: -9, drop: 5, lean: 5, tip: 2, lEx: 8, lEy: -22, lHx: 16, lHy: -26, rHx: -3, rHy: -20, rEx: -5, rEy: -20, wa: -74, pull: -1, glow: 1 },
    cePsh: { from: 'settle', ff: 5, fb: -14, fby: 1, drop: 7, lean: 10, tip: 16, lEx: 8, lEy: -20, lHx: 13, lHy: -23, rHx: 9, rHy: -17, rEx: 4, rEy: -17, wa: -76, pull: 0.6 },
  });
  CeM.fin('openTheDoor', 1.34, { str: 0, mag: 1.6, all: true, wt: 14, wind: -0.1, keys: [[-0.5, 'settle', 0.2], [0, 'settle', 0.1]] }, { tail: [[1.0, 'settle', 0.2], [1.3, 'idle', 0.24]], end: 1.3 });

  // ---------------------------------------------------------------- when and where
  const DW = 29, DH = 88, ARC = 38;          // (half as wide as it is, how high it goes straight up, and the round part on top)
  const G = S => {
    const c = S.cache; if (c.G) return c.G; const D = S.d, L = S.foes, near = D > 0 ? Math.min(...L.map(u => u.x)) : Math.max(...L.map(u => u.x)), a = S.at, C = CeM.call(S), X = D > 0 ? clamp(near - 104, S.x0 + 96, 372) : clamp(near + 104, AW - 372, S.x0 - 96), H = a[3], H2 = a[5]; return (c.G = { D, X, Y: 224, C, K: a[2] + 0.3, H, H2, near: Math.abs(near - X), W: (D > 0 ? AW - X : X) + 40, end: S.x || H2 + 0.62 });
  };
  // how far it's open (0 .. a little over 1), how much of it is there, how much light gets out round it, how it shakes
  const open = (S, T) => { const g = G(S); if (T < g.K) return 0; if (T < g.H - 0.24) return 0.1 * out((T - g.K) / 0.12) + 0.012 * Math.sin(T * 60) * s01((T - g.K - 0.1) / 0.2); if (S.x) { if (T > S.x - 0.2) return 1 - clamp((T - S.x + 0.2) / 0.2, 0, 1) ** 2.4; } else if (T > g.H2 + 0.3) return 1 - s01((T - g.H2 - 0.3) / 0.36); const u = (T - g.H + 0.24) / 0.12; return u < 1 ? lerp(0.1, 1.06, u * u) : 1 + 0.06 * Math.exp(-(T - g.H + 0.12) * 9) * Math.cos((T - g.H + 0.12) * 30); };
  const there = (S, T) => { const g = G(S), z = S.x ? S.x + 0.62 : g.H2 + 0.74; return s01((T - 0.62) / 0.44) * (1 - s01((T - z) / 0.4)); };
  const leak = (S, T) => { const g = G(S); let k = 0.3 * s01((T - 0.4) / 0.4); for (const c of g.C) { const d = T - c; if (d >= 0 && d < 0.3) k += 0.3 * (1 - d / 0.3); } for (let i = 0; i < 3; i++) if (S.g[i] > 0 && T >= S.t[i]) k += 0.2 + 0.3 * Math.max(0, 1 - (T - S.t[i]) / 0.2); if (S.x && T > S.x) k = 0.5 * (1 - s01((T - S.x - 0.2) / 0.4)); return k; };
  const shake = (S, T) => { const g = G(S); let k = 0; for (const c of g.C) { const d = T - c; if (d >= 0 && d < 0.2) k += Math.sin(d * 70) * 1.6 * (1 - d / 0.2); } for (let i = 0; i < 3; i++) if (S.g[i] != null && T >= S.t[i] && T - S.t[i] < 0.12) k += Math.sin((T - S.t[i]) * 80) * 0.9; if (T > g.K && T < g.H - 0.12) k += Math.sin(T * 90) * 1.1 * s01((T - g.K - 0.1) / 0.3); if (S.x && T > S.x && T < S.x + 0.4) k += Math.sin((T - S.x) * 60) * 3.4 * (1 - (T - S.x) / 0.4); return k; };

  // ---------------------------------------------------------------- the river
  // It comes out as wide as the door, turns, and goes over the whole row. (u: how far along it, 0 .. 1; v: across it, 0 the far side .. 1 ours.) hi: how high the light stands there
  const at = (g, u, v) => { const a = s01(u * 3.1), b = s01(u * 2.5), x1 = DW - 4 + u * g.W, x0 = -DW + 4 + u * (g.W + DW * 1.6), y1 = 3 + 21 * a, y0 = 3 + 88 * Math.pow(b, 0.86); return [g.X + g.D * lerp(x1, x0, v), g.Y + lerp(y1, y0, v)]; };
  const run = (g, T, H) => { const e = g.near / g.W, d = T - H; return d < -0.2 ? -1 : d < 0 ? e * out((d + 0.2) / 0.2 * 0.8) / out(0.8) : e + d * 2.3; };
  const back = (S, T) => (S.x ? 1.12 - 1.16 * clamp((T - S.x + 0.68) / 0.6, 0, 1) ** 1.7 : 9);
  const flow = (S, T) => { if (!S.x) return T; const c = S.x - 0.68; return T < c ? T : c - (T - c) * 1.5; };
  const hi = (S, g, T, u, v) => {
    const f1 = run(g, T, g.H), f2 = run(g, T, g.H2), b = back(S, T), dry = S.x ? -1 : (T - g.H2 - 0.2) * 2.4; if (u > f1 || u > b || u < dry) return -1; const L = g.W, wob = 5 * Math.sin(v * 5 + T * 6), d1 = (f1 - u) * L + wob, d2 = (f2 - u) * L + wob; let h = 9 + 4 * Duo.nz(u * L * 0.05 - flow(S, T) * 9, v * 4) - 0; h += 46 * Math.exp(-(((d1 - 13) / (d1 < 13 ? 7 : 24)) ** 2)); if (d2 > 0) h += 36 * Math.exp(-(((d2 - 13) / (d2 < 13 ? 7 : 26)) ** 2)); if (S.x && b < 1.1) { const d3 = (b - u) * L; h += 26 * Math.exp(-(((d3 - 12) / (d3 < 12 ? 7 : 30)) ** 2)); } const edge = Math.min(1, d1 / 6, (u - dry) * L / 20, S.x ? (b - u) * L / 6 : 1); return h * Math.max(0.15, edge) * Math.min(1, 0.4 + u * 6) * (S.x ? 1 : 1 - 0.6 * s01((T - g.H2 - 0.25) / 0.4));
  };
  const BANDS = [0, 0.22, 0.42, 0.6, 0.8, 1];
  const river = (q, S, T, i) => {
    const g = G(S); if (T < g.H - 0.2 || T > g.end + 0.1) return; const C = Duo.ramp(RV), v0 = BANDS[i], v1 = BANDS[i + 1], n = Math.ceil((v1 - v0) * 66), fl = flow(S, T), nu = Math.ceil(g.W * 1.24); CeL.sheet(q, B => {
      for (let j = 0; j <= n; j++) { const v = lerp(v0, v1, j / n), last = i === 4 && j === n; for (let k = 0; k <= nu; k++) { const u = k / nu, h = hi(S, g, T, u, v); if (h < 0) continue; const p = at(g, u, v), px = u * g.W, s = Duo.nz(px * 0.02 - fl * 7, v * 9 + px * 0.004), s2 = Duo.nz(px * 0.06 - fl * 16, v * 16 + 7), up = clamp((h - 12) / 40, 0, 1); const ln = Math.abs(((v * 5.2 + 0.55 * s + 0.12 * Math.sin(px * 0.03 - fl * 5)) % 1) - 0.5); let c = 1.7 + 2.1 * s + 0.9 * (s2 - 0.5) + 1.3 * up - (ln > 0.42 ? 1 : 0); if (s2 > 0.82 && s > 0.52 || ln < 0.035 && s2 > 0.45) c = 5;          // (lines in it that go the way it goes: darker between the streams, a bright thread along each)
         const y = p[1] - h; B.put(p[0], y, C[clamp(Math.round(c), 1, 5)], 0.4); B.put(p[0], y + 1, C[clamp(Math.round(c), 1, 5)], 0.4);
        if (last || h > hi(S, g, T, Math.min(1, u + 2 / g.W), v) + 1.6) for (let z = 2; z <= h; z += 1) { const w = z / Math.max(1, h), n2 = Duo.nz(px * 0.05 - fl * 9, z * 0.13 + v * 3); B.put(p[0], y + z, C[clamp(Math.round(4.3 - 3.4 * w + 1.5 * (n2 - 0.5)), 0, 4)], 0.4); }
        if (h > 26 && (k * 7 + j * 3) % 11 === 0) { const d = hash2(k, j, 9), r = (T * 3 + d) % 1; B.put(p[0] + g.D * (4 + 16 * d * r), y - 3 - 13 * r * d, C[5], 0.5); } } }
    });
  };

  // ---------------------------------------------------------------- the door
  const top = x => { const e = x / DW; return DH + ARC * Math.sqrt(Math.max(0, 1 - e * e)); };
  const door = (q, S, T) => {
    const g = G(S), k = there(S, T), lk = leak(S, T), op = open(S, T), X = Math.round(g.X + shake(S, T)), Y = g.Y, line = clamp((T - 0.24) / 0.6, 0, 1); if (T < 0.24 || (k <= 0 && T > 2)) return; const W = Duo.ramp(WD), R = Duo.ramp(ST), L = Duo.ramp(LT), wide = op > 0.02, pop = clamp(op, 0, 1.1);
    CeL.sheet(q, B => {
      const see = (x, y) => k >= 1 || k > bayer(Math.round(x), Math.round(y));
      // what's behind it: arches of light, one in the other, and always coming
      if (wide) { const w = DW * Math.min(1, pop * 1.02); for (let x = -w; x <= w; x++) { const h = top(x); for (let y = 0; y <= h; y++) { if (!see(X + x, Y - y)) continue; const cx = x / DW, cy = (y - DH * 0.42) / (h - DH * 0.42 + 12), d = Math.max(Math.abs(cx), Math.abs(cy)) ** 1.0, ring = ((Math.log(Math.max(0.06, d)) * 1.7 - flow(S, T) * 1.5) % 1 + 1) % 1, e = 4.9 - 2.7 * d - (ring < 0.34 ? 1 : 0); B.put(X + x, Y - y, L[clamp(Math.round(e), 1, 5)], 0.35); } } }
      // the stone round it
      for (let x = -DW - 9; x <= DW + 9; x++) { const h = x < -DW || x > DW ? 0 : top(x), oy = Math.abs(x) < DW + 9 ? DH + (ARC + 9) * Math.sqrt(Math.max(0, 1 - (x / (DW + 9)) ** 2)) : 0; for (let y = 0; y <= oy; y++) { if (y < h && Math.abs(x) <= DW) continue; const rx = X + x, ry = Y - y; if (!see(rx, ry)) continue; const an = y > DH ? Math.atan2(y - DH, x) * 7 : y / 13, jt = Math.abs(an - Math.round(an)) < 0.06, ro = Math.hypot(Math.max(0, Math.abs(x)), 0), inn = Math.abs(x) < DW + 2.2 && y < DH || (y >= DH && Math.abs(y - h) < 2.2), outl = y > oy - 1.2 || Math.abs(x) > DW + 8; let c = outl ? 0 : jt ? 0.8 : 1.9 + 0.7 * Duo.nz(x * 0.3, y * 0.2) - (x * g.D > 0 ? 0.2 : 0); void ro; if (inn && !outl) c = 1.2; B.put(rx, ry, inn && (lk > 0.35 || wide) ? L[clamp(Math.round(1 + 2.6 * Math.max(lk, pop)), 1, 4)] : R[clamp(Math.round(c), 0, 4)], 0.5); } }
      // the two halves of it. They open towards us: the edge that isn't hung gets nearer, and so bigger
      for (const s of [-1, 1]) { const a = pop * 1.92, ca = Math.cos(a), sa = Math.sin(a), n = Math.ceil(DW * 1.5); for (let i = 0; i <= n; i++) { const m = i / n, x = s * (DW - DW * m * ca), gr = 1 + 0.2 * m * sa, y0 = 13 * m * sa, h = top(DW * (1 - m)) * gr, bk = a > Math.PI / 2; for (let y = 0; y <= h; y += 0.9) { const rx = X + x, ry = Y + y0 - y; if (!see(rx, ry)) continue; const v = y / gr, pl = (m * 3.02) % 1, hinge = (Math.abs(v - 20) < 3.4 || Math.abs(v - 74) < 3.4) && m < 0.86 - 0.1 * Math.abs(Math.abs(v - (v < 48 ? 20 : 74)) - 1.7), seam = m > 0.955; let c = 2.2 + 1.1 * (Duo.nz(m * 9 + s * 4, v * 0.05) - 0.4) * 2 - (pl < 0.09 ? 1.6 : pl > 0.9 ? -0.4 : 0) - 1.1 * sa * (bk ? 0.4 : 1); if (hinge) { B.put(rx, ry, R[Math.abs(v - (v < 48 ? 20 : 74)) > 2.6 ? 0 : (Math.round(v) + i) % 7 < 2 ? 4 : 2], 0.5); continue; } if (seam) c = lk > 0.1 || wide ? 9 : 1; if (h - y < 2) c = 0.6;
        // (a ring to knock with; and a star cut through the wood, with the light in it)
        const kx = m * DW - 22, ky = v - 44; if (Math.abs(Math.hypot(kx, ky) - 4) < 1) { B.put(rx, ry, Duo.ramp(CeL.B)[ky > 0 ? 4 : 2], 0.6); continue; } const sx = Math.abs(m * DW - 15), sy = Math.abs(v - 98); if (sx + sy * 0.8 < 5 && (sx < 1.6 || sy < 1.6 || sx + sy < 4)) c = 9;
        if (c >= 9) { B.put(rx, ry, L[clamp(Math.round(1.4 + 3.4 * Math.max(lk, pop * 0.8)), 1, 5)], 0.6); continue; } B.put(rx, ry, W[clamp(Math.round(c), 0, 5)], 0.5); } } }
      // the light, drawn round it first: along the floor from the middle, up both sides, and it meets at the top
      if (line < 1 || k < 1 || lk > 0) { const C = L, per = DW + DH + 50, to = per * line, br = clamp(0.35 + lk, 0, 1) * (T > 2 ? k : 1); for (const s of [-1, 1]) for (let d = 0; d <= to; d += 0.7) { let x, y; if (d < DW) { x = d; y = -1; } else if (d < DW + DH) { x = DW; y = d - DW; } else { const e = (d - DW - DH) / 50 * Math.PI / 2; x = Math.cos(e) * DW; y = DH + Math.sin(e) * ARC; } if (T > 1.2 && d > DW && lk < 0.4) continue; const tipk = line < 1 && to - d < 4 ? 5 : Math.round(1.6 + 3.2 * br); B.put(X + s * x, Y - y, C[clamp(tipk, 1, 5)], 0.6); if (d < DW) B.put(X + s * x, Y + 1 - y, C[clamp(tipk - 1, 1, 4)], 0.6); } }
    });
  };
  // what gets out under it, and through the crack, along the floor
  const spill = (q, S, T) => {
    const g = G(S), lk = leak(S, T), op = open(S, T), k = there(S, T); if (k <= 0) return; const L = Duo.ramp(LT); CeL.sheet(q, B => {
      const r = 14 + 26 * lk; for (let y = 1; y < r * 0.7; y++) for (let x = -DW - y * 0.5; x <= DW + y * 0.5; x++) { const b = lk * (1 - y / (r * 0.7)) * k; if (b > bayer(Math.round(g.X + x), Math.round(g.Y + y)) * 0.9) B.put(g.X + x, g.Y + y, L[b > 0.5 ? 3 : 2], 0.2); }
      if (op > 0.02 && T < g.H - 0.14) { const w = 2 + op * 26, n = 96 * s01((T - g.K) / 0.16); for (let i = 0; i < n; i += 0.6) { const c = i / 96, hw = w * (0.6 + c * 1.5); for (let v = -hw; v <= hw; v += 0.8) { const x = g.X + g.D * (i * 1.15) + v, y = g.Y + 2 + i * 0.72; if (1 - c * 0.8 < bayer(Math.round(x), Math.round(y))) continue; B.put(x, y, L[c < 0.3 ? 4 : c < 0.7 ? 3 : 2], 0.25); } } }
    });
    if (op > 0.02) { const a = Math.min(1, op) * k; CeL.glow(q, g.X, g.Y - 50, 96, WARM, 0.26 * a); }
  };

  // ---------------------------------------------------------------- her
  const by = g => [g.X - g.D * (DW + 21), g.Y + 7], off = g => [g.X - g.D * (DW + 58), g.Y + 16];
  const path = S => {
    const g = G(S), D = g.D, f = D < 0, a = by(g), b = off(g), P = [[0, S.x0, S.y0, 'lin', 0, f], [0.5, S.x0, S.y0, 'lin', 0, f], [1.32, a[0], a[1], 'lin', 0, f], [g.K + 0.06, a[0], a[1], 'lin', 0, f], [g.K + 0.34, b[0], b[1], 'arc12', 0, f], [g.H - 0.1, b[0], b[1], 'lin', 0, f]]; let t = g.H2 + 0.62;
    if (S.x) { const p0 = [g.X - D * (DW + 33), g.Y + 13], p1 = [g.X - D * (DW + 6), g.Y + 9]; P.push([S.x - 0.66, b[0], b[1], 'lin', 0, f], [S.x - 0.34, p0[0], p0[1], 'io', 0, f], [S.x - 0.2, p0[0] - D * 3, p0[1], 'io', 0, f], [S.x, p1[0], p1[1], 'in', 0, f], [S.x + 0.5, p1[0], p1[1], 'lin', 0, f]); t = S.x + 0.62; } P.push([t, P[P.length - 1][1], P[P.length - 1][2], 'lin', 0, f], [t + 0.42, S.x0, S.y0, 'arc26', 0, f]); return P;
  };
  const act = S => {
    const g = G(S), A = [[0.3, 'ceShy', 0.24], [0.5, 'settle', 0.16]]; for (let t = 0.56, i = 0; t < 1.3; t += 0.13, i++) A.push([t, i % 2 ? 'ceTpB' : 'ceTpA', 0.11]); A.push([g.C[0] - 0.06, 'ceEar', 0.16]); for (const c of g.C) A.push([c + 0.03, 'ceEarK', 0.04], [c + 0.16, 'ceEar', 0.1]); A.push([S.at[0] - 0.22, 'ceKnU', 0.2]);
    for (let i = 0; i < 3; i++) A.push([S.at[i] - 0.05, 'ceKnU', 0.08], [S.at[i], 'ceKn', 0.045, 'in'], [S.at[i] + 0.1, i < 2 ? 'ceKnU' : 'ceEar', 0.09]); A.push([g.K + 0.02, 'ceEarK', 0.05], [g.K + 0.2, 'hop', 0.1], [g.K + 0.36, 'ceShy', 0.12], [g.H - 0.3, 'ceShy', 0.1], [g.H - 0.16, 'ceSnd', 0.09, 'in'], [g.H2 + 0.3, 'ceSnd', 0.3]); let t = g.H2 + 0.62;
    if (S.x) { A.push([S.x - 0.6, 'ceTpA', 0.12], [S.x - 0.48, 'ceTpB', 0.1], [S.x - 0.32, 'cePsh', 0.12], [S.x + 0.3, 'cePsh', 0.1], [S.x + 0.5, 'settle', 0.18]); t = S.x + 0.62; } A.push([t + 0.06, 'hop', 0.08], [t + 0.34, 'hop', 0.05], [t + 0.44, 'settle', 0.1], [t + 0.7, 'idle', 0.2]); return A.filter((e, i) => !i || e[0] > A[i - 1][0] - 0.001).sort((p, q) => p[0] - q[0]);
  };

  CeM.add('openTheDoor', {
    fresh: true, after: 0.8, hold: 1.4, quiet: [0, 1, 2, 3, 4, 5, 'x'], stops: { 3: 0.1, 5: 0.07, x: 0.2 }, tint: '#060410', act, path,
    foes(S, J) {
      const g = G(S), D = g.D, lag = L => 0.05 * Math.abs(L.x - g.X) / 100 - 0.05; if (CeM.in(S, 3)) J.each((i, L) => { const t = g.H + Math.max(0, lag(L)); J.go(i, t, { x: L.x + D * 26, t: 0.2, up: 16, spin: D * 14, then: 'fall' }); J.go(i, t + 0.3, { x: L.x + D * 20, t: 0.12, spin: -D * 8, then: 'rest' }); });
      if (CeM.in(S, 5)) J.each((i, L) => { const t = g.H2 + Math.max(0, lag(L)); J.go(i, t, { x: L.x + D * 38, t: 0.18, up: 12, spin: D * 16, then: 'fall' }); if (!S.x) J.home(i, t + 0.6, 0.34); });
      // back in with it: they slide to the door, and get it in the face
      if (S.x) { const N = S.foes.length; J.each((i, L) => { J.go(i, S.x - 0.62, { x: g.X + D * (26 + 24 * i), y: lerp(L.y, g.Y + 14 + 12 * i, 0.72), t: 0.58, ease: 'in', up: 4, spin: -D * 22, then: 'hang' }); J.go(i, S.x, { x: L.x + D * 8, y: L.y, t: 0.3, up: 34, spin: D * 60, then: 'fall' }); J.home(i, S.x + 0.94, 0.26); void N; }); }
    },
    start(S) { S.mem.k = {}; },
    cam: S => { const g = G(S), D = g.D, X = g.X; return [[0.14], [0.8, X + D * 58, 196, 1.5, 'io'], [g.C[0], X + D * 72, 194, 1.54, 'io'], [S.at[2] + 0.1, X + D * 72, 192, 1.57, 'lin'], [g.K + 0.16, X + D * 30, 190, 1.8, 'io'], [g.H - 0.26, X + D * 26, 190, 1.86, 'lin'], [g.H, X + D * 112, 206, 1.4, 'out'], [g.H2 + 0.2, X + D * 124, 210, 1.36, 'lin'], ...(S.x ? [[S.x - 0.5, X + D * 110, 206, 1.42, 'io'], [S.x - 0.06, X + D * 34, 192, 1.8, 'in'], [S.x + 0.12, X + D * 50, 196, 1.62, 'out'], [S.x + 0.6, X + D * 60, 198, 1.56, 'lin'], [S.x + 1.1]] : [[g.H2 + 0.6, X + D * 110, 206, 1.4, 'lin'], [g.H2 + 1.0]])]; },
    dark: S => { const g = G(S); return [[0.05, 0], [0.42, 0.8], [g.H - 0.2, 0.84], [g.H, 0.5], ...(S.x ? [[S.x - 0.3, 0.52], [S.x, 0.84], [S.x + 0.5, 0.7], [S.x + 1.1, 0]] : [[g.H2 + 0.4, 0.5], [g.H2 + 1.0, 0]])]; },
    slow: S => (S.x ? [[S.x - 0.08, S.x + 0.2, 0.36]] : []),
    ev: S => { const g = G(S); return [[0.3, () => S.snd('ceDoorUp')], ...g.C.map((t, i) => [t, () => { S.snd('ceKnock', i); S.shake(1.5, 0.16, 0); }]), [g.K, () => S.snd('ceLatch')], [g.H - 0.18, () => { S.snd('ceDoor'); S.shake(6, 0.5, 0); S.light(g.X, g.Y - 40, 170, WARM, 0.34, 0.6); }], [g.H2 - 0.1, () => S.snd('ceFlood')]].concat(S.x ? [[S.x - 0.66, () => S.snd('ceBack'), 'x']] : []); },
    lit(T, x, S) { const g = G(S), op = clamp(open(S, T), 0, 1) * there(S, T), k = op * 0.95 + 0.2 * leak(S, T) * clamp(1 - Math.abs(x - g.X) / 110, 0, 1); return { rimL: x > g.X ? k : 0.05, rimR: x > g.X ? 0.05 : k, shade: 0.42 * PtK.darkAt(S, T) * (1 - 0.5 * op) }; },
    hit(S, i, g, T) {
      const o = G(S); if (i < 3) { if (g) { S.snd('ceTap', i); S.mem.k[i] = 1; S.shake(0.8, 0.1, S.d); } return; } if (i === 4) return; if (i !== 'x' && !g) { S.ver++; return; }
      const X = CeM.foesX(S); if (i === 'x') { S.snd('ceSlam'); S.shake(9, 0.55, S.d); S.light(o.X, o.Y - 40, 130, WARM, 0.3, 0.3); S.rim(X, 260, 0.9, 0.3); return; } S.shake(i === 3 ? 5 : 4, 0.36, S.d); S.rim(X, 260, 1, 0.5); S.light(X, 270, 150, WARM, 0.2, 0.4);
    },
    floor(q, T, S) { spill(q, S, T); },
    mid: S => { const g = G(S); return [{ y: () => g.Y - 2, draw: (q, T) => door(q, S, T) }].concat([0, 1, 2, 3, 4].map(i => ({ y: () => g.Y + 24 + 67 * BANDS[i + 1] - 1, draw: (q, T) => river(q, S, T, i) }))); },
    front(q, T, S) {
      const g = G(S), D = g.D; CeL.sheet(q, B => {
        // dust off the wood as it's knocked on; and sparks where her crook touches it
        for (const c of g.C) { const d = T - c; if (d >= 0 && d < 0.6) B.chips(g.X, g.Y - DH - 14, d, 7, { a: 90, fan: 150, v: 40, s: 1.6, life: 0.6, R: ST, seed: Math.round(c * 10) }); } for (let i = 0; i < 3; i++) if (S.g[i] > 0) { const d = T - S.t[i]; if (d >= 0 && d < 0.3) { const x = g.X - D * 14, y = g.Y - 26; B.chips(x, y, d, 9, { a: D > 0 ? 180 : 0, fan: 160, v: 110, s: 2, life: 0.3, R: CeL.G, seed: i + 5 }); if (d < 0.1) B.star(x, y, 15 * (1 - d / 0.1), 1, CeL.G, { a: 0.3 }); } }
        for (const [i, t0] of [[3, g.H], [5, g.H2]]) if (S.g[i] > 0) S.foes.forEach((u, j) => { const f = S.foe(u), d = T - t0 - 0.03 * j; if (d >= 0 && d < 0.6) B.chips(f.cx - D * 10, f.cy + 6, d, 14, { a: D > 0 ? -50 : 230, fan: 90, v: 200, s: 2.8, life: 0.6, R: RV, seed: j + i }); });
        // the door, shut: what was still outside is cut off, and flies
        const x = S.x ? T - S.x : -1; if (x >= 0 && x < 0.9) { B.chips(g.X, g.Y - 40, x, 40, { a: D > 0 ? -20 : 200, fan: 150, v: 300, s: 3.4, life: 0.8, R: RV, seed: 41 }); B.chips(g.X, g.Y - DH - 20, x, 14, { a: 90, fan: 200, v: 90, s: 2.4, life: 0.8, R: ST, seed: 43 }); if (x < 0.14) { const k = 1 - x / 0.14; B.needle(g.X, g.Y - DH - 60, g.X, g.Y + 14, 7 * k, RV, { ex: 0.8, v: 0.95, peak: 0.5 }); } for (const f of S.foes) { const p = S.foe(f); if (x < 0.16) B.star(p.cx - D * 12, p.cy, 34 * (1 - x / 0.16), 1, CeL.G, { a: 0.4 }); } }
      });
    },
  });
}
