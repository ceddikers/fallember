'use strict';
// THE TREE IN THE TEAM MOVE (2026-12-27, docs/plan/89-pair-moves-storm.md, "All of Us"). The user: "the start of it is kinda lame like each person some a
// small thing", "make each person do something super epic in their sections, even have them fighting together at points". So the whole fight is one tree as
// tall as the sky, and each of them does the next thing to it: Tess's arrow takes root, Simon freezes the crown and brings every leaf down as a blade, Sophie
// puts a storm through it, Celestia chains them at its foot, and Ash cuts it down on top of them.
// OFW.far is the whole of it, seen from down the hill; OFW.near is the foot of its trunk, where the enemies are; OFW.sea is its crown from just above.
// Each is worked out once (which branch, how far across it, how far along it grows), and then painted in whatever state it's in.

const OFW = {
  WOOD: ['#0c0810', '#22121a', '#432420', '#6a3e28', '#966034', '#c48c50', '#ecc486'], LEAF: ['#04140a', '#0a2a18', '#124824', '#1f6c2e', '#3a923c', '#68ba56', '#aede80'],
  FROST: ['#120a2c', '#281a58', '#463688', '#6a5ab0', '#8e80cc', '#b2a6e4', '#e2dcfc'], ICE: ['#160c38', '#301f6c', '#5438a0', '#7a60cc', '#a088e2', '#c6b4f4', '#f0eaff'], CHAR: ['#070508', '#120b10', '#22151a', '#382224', '#543430', '#7a4c3a', '#a86c48'],
  VOLT: ['#0a1e4c', '#1c58b0', '#4ca0ee', '#a8dcff', '#e8faff', '#ffffff', '#ffffff'], HOT: ['#5a1410', '#b8401a', '#ff8a2c', '#ffd078'],

  // ---------------------------------------------------------------- its shape: pieces [x0, y0, x1, y1, r0, r1, b0, b1] from the root at (0, 0), b: how far along it is grown
  limbs(o) {
    const L = [], tips = [], main = [], seg = (a, b, r0, r1, b0, b1, z) => L.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], r0, r1, b0, b1, z: z || 0, id: L.length });
    const run = (P, R, b, z) => { let d = b; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg(P[i - 1], P[i], R[i - 1], R[i], d, d + l, z); d += l; } return d; };
    const bough = (x, y, a, len, r, b, lev, sd, z) => {
      const n = lev ? 4 : 6, P = [[x, y]], R = [r], A = [a]; let X = x, Y = y, an = a; for (let i = 1; i <= n; i++) { an += (hash2(i, sd, 4001) - 0.5) * (lev ? 0.7 : 0.62); const up = -Math.PI / 2 - an; an += clamp(Math.atan2(Math.sin(up), Math.cos(up)), -1, 1) * (lev ? 0.1 : 0.12); X += Math.cos(an) * len / n; Y += Math.sin(an) * len / n; P.push([X, Y]); R.push(r * (1 - 0.86 * i / n) + 0.5); A.push(an); }
      const e = run(P, R, b, z); if (!lev) main.push(P); tips.push([X, Y, e, lev, sd]); if (lev === 0 && len > 60) tips.push([P[4][0], P[4][1], b + len * 0.66, 0.5, sd + 3]); if (lev >= 2) return; const m = lev ? 2 : 4; for (let k = 0; k < m; k++) { const i = lev ? k + 1 : k + 2, s = (k + sd) % 2 ? 1 : -1; bough(P[i][0], P[i][1], A[i] + s * (0.55 + 0.45 * hash2(k, sd, 4003)), len * (lev ? 0.5 : 0.5 - 0.05 * k), R[i] * 0.72, b + len * i / n, lev + 1, sd * 5 + k + 1, z + s); }
    };
    const T = o.trunk; let d = 0; const at = [0]; for (let i = 1; i < T.length; i++) { const l = Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]); seg(T[i - 1], T[i], T[i - 1][2], T[i][2], d, d + l, 4); if (i === 1) L[L.length - 1].flat = true; d += l; at.push(d); }
    for (const r of o.roots) run(r.map(p => p.slice(0, 2)), r.map(p => p[2]), 0, r[0][3] || 6); (o.boughs || []).forEach((b, i) => bough(T[b[0]][0], T[b[0]][1], b[1] * D2R, b[2], b[3], at[b[0]], 0, i + 2, b[4] || 0)); return { L, tips, main, trunk: T };
  },
  // where every pixel of it belongs: how far across its branch, how far along, how lit
  map(L, balls, W, H, ox, oy) {
    const n = W * H, m = { W, H, ox, oy, A: new Float32Array(n).fill(9), B: new Float32Array(n), V: new Float32Array(n), Z: new Float32Array(n).fill(-1e9), N: new Uint8Array(n), LD: new Float32Array(n).fill(9), LB: new Float32Array(n), LV: new Float32Array(n), LZ: new Float32Array(n).fill(-1e9), LI: new Uint8Array(n) }; let bm = 1; for (const s of L) bm = Math.max(bm, s.b1); m.bm = bm;
    for (const s of L) {
      const ax = s.x0 + ox, ay = s.y0 + oy, dx = s.x1 - s.x0, dy = s.y1 - s.y0, l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2), px = -dy / l, py = dx / l, R = Math.max(s.r0, s.r1) + 1, x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - R)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, ax + dx) + R)), y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - R)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay, u0 = (ex * dx + ey * dy) / l2, u = clamp(u0, 0, 1); if (s.flat && u0 * l < -5) continue; const r = Math.max(0.7, s.r0 + (s.r1 - s.r0) * u), d = Math.hypot(ex - dx * u, ey - dy * u); if (d > r) continue; const c = (ex * px + ey * py) / r, h = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)), z = h * r + s.z * 1.5, i = y * W + x; if (z <= m.Z[i]) continue; m.Z[i] = z; m.A[i] = d / r; const al = s.b0 + (s.b1 - s.b0) * u; m.B[i] = al / bm; m.N[i] = Math.min(255, r * 4);
        // round, lit from up on the left, with its bark running along it
        const as = Math.asin(clamp(c, -1, 1)), bark = r > 2.6 ? Duo.nz(as * (0.6 + r * 0.13) + s.z * 1.7 + 0.5 * Duo.nz(al * 0.05, 3), al * 0.022) - 0.5 : 0, fine = r > 9 ? Duo.nz(as * r * 0.34 + 7, al * 0.06) - 0.5 : 0; m.V[i] = 0.42 + 0.36 * (c * (px * -0.62 + py * -0.78)) + 0.16 * h + bark * 0.5 + fine * 0.3 - (bark < -0.17 && r > 6 ? 0.16 : 0) - (d / r > 0.86 ? 0.14 : 0);
      }
    }
    balls.forEach((b, k) => {
      const bx = b[0] + ox, by = b[1] + oy, r = b[2], R = r * 1.45, x0 = Math.max(0, Math.floor(bx - R)), x1 = Math.min(W - 1, Math.ceil(bx + R)), y0 = Math.max(0, Math.floor(by - R)), y1 = Math.min(H - 1, Math.ceil(by + R)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - bx, dy = y + 0.5 - by, q = 1 + 0.6 * (Duo.nz(x * 0.13 + k * 3, y * 0.13) - 0.5) + 0.42 * (Duo.nz(x * 0.36 + 9, y * 0.36 + k) - 0.5), rr = r * q, d = Math.hypot(dx, dy) / rr; if (d >= 1) continue; const h = Math.sqrt(1 - d * d), z = (b[3] || 0) + h * rr, i = y * W + x; if (z <= m.LZ[i]) continue; m.LZ[i] = z; m.LD[i] = d; m.LB[i] = b[4]; m.LI[i] = k & 255;
        const lf = Duo.nz(x * 0.42 + (y >> 1) * 0.2, y * 0.5) - 0.5, cl = Duo.nz(x * 0.15 + 30, y * 0.17 + k) - 0.5; m.LV[i] = 0.42 + 0.44 * (dx * -0.42 + dy * -0.76) / rr + 0.16 * h + 0.34 * lf + 0.26 * cl;
      }
    }); const I = []; for (let i = 0; i < n; i++) if (m.A[i] < 2 || m.LD[i] < 2) I.push(i); m.I = Int32Array.from(I); m.F = new Float32Array(n); m.E = new Float32Array(n); for (const i of I) { const x = i % W, y = i / W | 0; m.F[i] = 34 * (Duo.nz(x * 0.06, y * 0.06) - 0.5); m.E[i] = Duo.nz(x * 0.11, y * 0.11 + 9); } return m;
  },
  get farT() {
    if (this._f) return this._f; const o = { trunk: [[0, 0, 23], [-3, -20, 17], [-5, -52, 14.5], [1, -84, 13.5], [5, -112, 12.5], [2, -134, 11]], roots: [[[-4, -20, 13], [-26, -3, 8], [-54, 6, 4.5], [-84, 8, 1]], [[-2, -10, 10, 8], [-20, 9, 6.5], [-44, 19, 1.4]], [[4, -18, 13], [28, -2, 8], [60, 5, 4.5], [94, 10, 1]], [[2, -10, 10, 8], [16, 10, 7], [42, 20, 1.4]], [[0, -6, 10, 9], [-2, 14, 6], [6, 25, 1]]],
      boughs: [[2, 196, 142, 8.6, 1], [3, -10, 176, 9.4, 2], [3, 208, 196, 10, -1], [4, -28, 200, 10, 1], [5, 226, 178, 9.8, 2], [5, -50, 176, 9.4, -2], [5, -90, 146, 9.6, 3], [5, 252, 128, 7, -3], [5, -70, 132, 7, -1]] }, g = this.limbs(o), balls = []; let bm = 1; for (const s of g.L) bm = Math.max(bm, s.b1);
    for (const t of g.tips) { if (t[3] === 1 && t[1] > -78) continue; const r = [34, 27, 20][Math.ceil(t[3])] * (0.82 + 0.4 * hash2(t[4], 1, 4007)); balls.push([t[0], t[1] - 3, r, 9 * (hash2(t[4], 2, 4007) - 0.4) - t[1] * 0.03, t[2] / bm]); } balls.sort((a, b) => a[3] - b[3]); this._f = Object.assign(g, { m: this.map(g.L, balls, 600, 404, 300, 372), balls }); return this._f;
  },
  get nearT() {
    if (this._n) return this._n; const g = this.limbs({ trunk: [[0, 0, 41], [-4, -34, 31], [-3, -84, 28], [3, -140, 27], [0, -200, 26], [-4, -262, 25]], roots: [[[-14, -30, 22], [-46, -4, 14], [-84, 9, 8], [-122, 13, 1.5]], [[-6, -14, 18, 8], [-32, 14, 11], [-62, 25, 2]], [[14, -28, 22], [46, -2, 13], [82, 9, 7], [116, 12, 1.5]], [[6, -14, 18, 8], [26, 15, 11], [56, 27, 2]], [[0, -8, 18, 9], [-4, 18, 9], [4, 31, 2]]] }); this._n = Object.assign(g, { m: this.map(g.L, [], 260, 312, 130, 272), balls: [] }); return this._n;
  },

  // ---------------------------------------------------------------- the look of it in a state s, W x H, kept until the state changes. s:
  //   g      how far it has grown, 0 .. 1.35                      leaf   'green', 'ice' or '' (none)     wood   'wood', 'frost', 'char'
  //   ice    [x, y, r]  frozen out to r from there (its own pixels)  eat    0 .. 1 of its leaves gone      volt   0 .. 1, how far down the lightning has got
  //   heat   0 .. 1, how much the cracks in it glow               t      for whatever moves in it
  paint(name, T, s, key) {
    const c0 = this._c || (this._c = {}), M = T.m; let e = c0[name]; if (!e) { const c = document.createElement('canvas'); c.width = M.W; c.height = M.H; const g = c.getContext('2d'); e = c0[name] = { c, g, im: g.createImageData(M.W, M.H), key: null, S: new Uint8Array(M.W * M.H) }; e.D = new Uint32Array(e.im.data.buffer); } if (e.key === key) return e.c; e.key = key;
    const { W, H, A, B, V, N, LD, LB, LV, LZ, Z, I, F, E } = M, D = e.D, S = e.S, r = k => Duo.ramp(this[k]), wd = r(s.wood === 'char' ? 'CHAR' : s.wood === 'frost' ? 'FROST' : 'WOOD'), lf = r(s.leaf === 'ice' ? 'ICE' : 'LEAF'), fw = r('FROST'), fl = r('ICE'), vo = r('VOLT'), ho = r('HOT'), g = s.g == null ? 9 : s.g, eat = s.eat || 0, ice = s.ice, volt = s.volt, heat = s.heat || 0, t = s.t || 0, has = !!s.leaf, kg = s.thin || 3.4;
    D.fill(0); for (let q = 0, n = I.length; q < n; q++) { const i = I[q]; let k = 0; if (A[i] < 2) { const w = g > 5 ? 1 : (g - B[i]) * kg; if (w > 0 && A[i] < (w >= 1 ? 1.01 : Math.sqrt(w)) && (w >= 1 || N[i] * w > 2)) k = 1; } if (has && LD[i] < 2 && (k === 0 || LZ[i] > Z[i])) { const w = g > 5 ? 1 : (g - LB[i] - 0.02) * 5; if (w > 0 && LD[i] < Math.min(1.01, w)) { if (!eat || E[i] > eat * 1.15 - 0.08) k = 2; } } S[i] = k; }
    for (let q = 0, n = I.length; q < n; q++) {
      const i = I[q], k = S[i]; if (!k) continue; const x = i % W, y = i / W | 0; const out = x === 0 || y === 0 || x === W - 1 || y === H - 1 || !S[i - 1] || !S[i + 1] || !S[i - W] || !S[i + W], by = (bayer(x, y) - 0.5) * 0.5; let fz = false, rim = false; if (ice) { const dx = x - ice[0], dy = y - ice[1], d = Math.sqrt(dx * dx + dy * dy) + F[i]; fz = d < ice[2]; rim = fz && d > ice[2] - 7; }
      if (k === 2) { const R = fz ? fl : lf; let v = LV[i]; if (LZ[i - W] - LZ[i] > 7 || LZ[i - 1] - LZ[i] > 9) v -= 0.17; if (fz || s.leaf === 'ice') v = v * 1.12 + (hash2(x, y, 4011) > 0.965 ? 0.4 : 0); D[i] = rim ? R[6] : out ? R[0] : R[clamp(Math.floor(v * 7 + by), 1, 6)]; continue; }
      if (volt != null && B[i] > 1 - volt) { const a = A[i] + 0.5 * (Duo.nz(x * 0.2 + t * 30, y * 0.2) - 0.5); D[i] = out && N[i] > 6 ? vo[1] : a < 0.5 ? vo[5] : a < 0.76 ? vo[3] : vo[2]; continue; }
      if (g < 5 && g - B[i] < 0.05) { D[i] = Duo.hex('#d8f49a'); continue; } let v = V[i]; if (has) v -= 0.1; if (heat > 0 && N[i] > 9) { const c = Math.abs(Duo.nz(x * 0.11 + 3 + 0.8 * Duo.nz(y * 0.06, 5), y * 0.021) - 0.5), h = heat * (0.5 + 0.8 * Duo.nz(x * 0.05, y * 0.05 + t)); if (c < 0.045 * h) { D[i] = ho[c < 0.012 * h ? 3 : c < 0.026 * h ? 2 : 1]; continue; } } const R = fz ? fw : wd; if (s.wood === 'frost' || fz) v = v * 0.86 + 0.2; D[i] = rim ? R[6] : out && N[i] > 5 ? R[0] : R[clamp(Math.floor(v * 7 + by), out ? 1 : 1, 6)];
    }
    e.g.putImageData(e.im, 0, 0); return e.c;
  },
  // the whole of it with its root at (x, y)
  far(q, x, y, s, key) { const T = this.farT, c = this.paint('far', T, s, key); q.drawImage(c, Math.round(x) - T.m.ox, Math.round(y) - T.m.oy); },
  near(q, x, y, s, key) { const T = this.nearT, c = this.paint('near', T, s, key); q.drawImage(c, Math.round(x) - T.m.ox, Math.round(y) - T.m.oy); },
  // the whole of it going over: cut through cy above the root, the top of it turned th (radians) about the far edge of the cut
  toppled(q, x, y, th, s, key, cy = 26, off = null) {
    const T = this.farT, c = this.paint('far', T, s, key), M = T.m, h = M.oy - cy, X = Math.round(x), Y = Math.round(y), px = X + 15, py = Y - cy; q.drawImage(c, 0, h, M.W, M.H - h, X - M.ox, Y - cy, M.W, M.H - h); if (Math.abs(th) > 0.1 || off && Math.hypot(off[0], off[1]) > 5) { const e = this.cutEnd(cy, s.wood === 'char'); q.drawImage(e.c, X - M.ox + e.x, Y - cy + e.y); } q.save(); q.imageSmoothingEnabled = false; q.translate(px + (off ? Math.round(off[0]) : 0), py + (off ? Math.round(off[1]) : 0)); q.rotate(th); q.drawImage(c, 0, 0, M.W, h, X - M.ox - px, -h, M.W, h); q.restore();
  },
  // what's left standing
  stump(q, x, y, s, key, cy = 26) { const T = this.farT, c = this.paint('far', T, s, key), M = T.m, h = M.oy - cy; q.drawImage(c, 0, h, M.W, M.H - h, Math.round(x) - M.ox, Math.round(y) - cy, M.W, M.H - h); const e = this.cutEnd(cy, s.wood === 'char'); q.drawImage(e.c, Math.round(x) - M.ox + e.x, Math.round(y) - cy + e.y); },
  // the top of it where the sword went through: rings, a rim of bark, the far side of it still a little hot, and what tore last standing up at one edge
  cutEnd(cy, hot) {
    const K = this._ce || (this._ce = {}), key = cy + (hot ? 'h' : ''); if (K[key]) return K[key]; const M = this.farT.m, W = M.W, h = M.oy - cy; let a = M.ox, b = M.ox; const on = x => x >= 0 && x < W && M.A[h * W + x] < 1; while (on(a - 1) || on(a - 2)) a--; while (on(b + 1) || on(b + 2)) b++;
    const rx = (b - a + 1) / 2 + 0.5, ry = Math.max(4, rx * 0.23), w = Math.ceil(rx * 2) + 4, H = Math.ceil(ry * 2) + 12, X = (a + b + 1) / 2 - a + 2, Y = H - ry - 1, c = document.createElement('canvas'); c.width = w; c.height = H; const g = c.getContext('2d'), im = g.createImageData(w, H), D = new Uint32Array(im.data.buffer), R = Duo.ramp(hot ? ['#120a10', '#3a1c18', '#6a3420', '#9a5228', '#c87c3c', '#e8a858', '#ffd48c'] : ['#120a10', '#3a241c', '#6c4428', '#9a6a3a', '#c4924e', '#e0b670', '#f6dca0']);
    const px = -0.18 * rx, py = 0.1 * ry; for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) { const dx = (i + 0.5 - X) / rx, dy = (j + 0.5 - Y) / ry, d = Math.hypot(dx, dy), wob = 0.05 * (Duo.nz(i * 0.3, j * 0.5 + 3) - 0.5); if (d + wob > 1) continue; const n = Duo.nz(i * 0.22, j * 0.6), r = Math.hypot((i + 0.5 - X - px * (1 - d)) / rx, (j + 0.5 - Y - py * (1 - d)) / ry);
      if (d + wob > 1 - 1.7 / (Math.abs(dy) > 0.6 ? ry : rx)) { D[j * w + i] = R[dy < 0 ? (hot && n > 0.42 ? 5 : 1) : 0]; continue; } const ring = Math.sin(r * 17 + n * 2.6), split = Math.abs(Duo.nz(i * 0.09 + 5, j * 0.5) - 0.5) < 0.035 && r > 0.2; D[j * w + i] = R[clamp(Math.floor(3.9 + 0.7 * ring - (split ? 2.2 : 0) - dx * 0.9 + 0.5 * dy + (r < 0.13 ? -1.2 : 0) + (bayer(i, j) - 0.5) * 0.5), 1, 6)]; }
    const u0 = 0.4, u1 = 0.93; for (let i = Math.round(X + rx * u0); i <= X + rx * u1; i++) { const u = ((i + 0.5 - X) / rx - u0) / (u1 - u0), y1 = Math.round(Y - ry * Math.sqrt(Math.max(0, 1 - ((i + 0.5 - X) / rx) ** 2))), s = Math.floor(i / 2.4 + 0.6 * hash2(i >> 2, 1, 4031)), l = Math.round((1 + 8 * hash2(s, 3, 4031) ** 1.5) * Math.sin(Math.PI * clamp(u * 0.8 + 0.1, 0, 1)) + 1); for (let j = 0; j <= l; j++) { const y = y1 - j; if (y >= 0 && i >= 0 && i < w) D[y * w + i] = R[j === l ? 1 : Math.floor((i + 1) / 2.4 + 0.6 * hash2((i + 1) >> 2, 1, 4031)) !== s ? 1 : j > l - 2 ? 4 : hash2(i, 5, 4031) > 0.5 ? 3 : 2]; } }
    g.putImageData(im, 0, 0); return K[key] = { c, x: a - 2, y: -Math.round(Y) };
  },
  // where a place on it is once it has gone over that far
  turned(x, y, th, p, cy = 26) { const px = x + 15, py = y - cy, dx = p[0] - 15, dy = p[1] + cy, c = Math.cos(th), s = Math.sin(th); return [px + dx * c - dy * s, py + dx * s + dy * c]; },
  // the fire in the crown of it: one body, along every bough. k: how much. lit(p): how far a place on it has caught, 0 .. 1
  blaze(q, name, T, x, y, th, k, seed = 1, lit = null) {
    if (k <= 0.02) return; const G = this.farT, S = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const P = p => { const o = th ? this.turned(x, y, th, p) : [x + p[0], y + p[1]]; x0 = Math.min(x0, o[0]); y0 = Math.min(y0, o[1]); x1 = Math.max(x1, o[0]); y1 = Math.max(y1, o[1]); return o; };
    // one fire the shape of the crown: the forks of it, and the middle, where it's thickest
    G.main.forEach((m, n) => { for (let i = n < 2 ? 5 : 3; i < 7; i++) { const h = j => hash2(i * 7 + n, j, 4025), a = m[i], f = lit ? lit(a) : 1; if (f < 0.06) continue; const v = (n < 2 ? 4 : 5.5 + 5 * h(1)) * (i === 6 ? 0.7 : 1) * f, p = P([a[0] + 8 * (h(2) - 0.5), a[1] + 6 * h(3)]), e = P([a[0] + 16 * (h(4) - 0.5), a[1] - (12 + 26 * h(5)) * f]); const c = [lerp(p[0], e[0], 0.45), lerp(p[1], e[1], 0.45)]; S.push([p[0], p[1], v * 0.3 * k, c[0], c[1], v * 0.95 * k, 0.86], [c[0], c[1], v * 0.95 * k, e[0], e[1], v * 0.45 * k, 0.94]); } }); for (const [a, b, r] of [[-24, -186, 11], [22, -190, 12], [-2, -214, 14], [-46, -206, 9], [48, -214, 9]]) { const f = lit ? lit([a, b]) : 1; if (f < 0.06) continue; const p = P([a, b]), e = P([a * 0.8, b - 40 * f]); const c = [lerp(p[0], e[0], 0.4), lerp(p[1], e[1], 0.4)]; S.push([p[0], p[1], r * 0.35 * k * f, c[0], c[1], r * 0.95 * k * f, 0.88], [c[0], c[1], r * 0.95 * k * f, e[0], e[1], r * 0.6 * k * f, 0.97]); } if (!S.length) return;
    x0 -= 64; x1 += 64; y0 = Math.max(-8, y0 - 74 * k); y1 = Math.min(AH + 8, y1 + 16); if (y1 - y0 > 8) Duo.cel(q, name, T, 15, x0, y0, x1 - x0, y1 - y0, null, { paint: (g, t) => Duo.blaze(g, S, x0, y0, x1 - x0, y1 - y0, 54 * k, t, seed, {}) });
  },
  // lightning that has the shape of the tree: down every bough into the trunk, and out along the roots
  strike(q, T, x, y, gone, seed) {
    const G = this.farT, R = ['#0a1e48', '#1a4ea0', '#4c9cec', '#b4e4ff', '#ffffff'], j = (p, i, w) => [x + p[0] + (hash2(i, seed, 4021) - 0.5) * w, y + p[1] + (hash2(i, seed, 4023) - 0.5) * w]; G.main.forEach((m, k) => { const P = m.slice().reverse().map((p, i) => j(p, i + k * 9, 9)); Duo.bolt(q, P, { w: 5.5, R, forks: 1.1, seed: seed + k, taper: -0.2, tip: 0.5, gone }); });
    Duo.bolt(q, G.trunk.slice().reverse().map((p, i) => j(p, i + 90, 10)), { w: 15, R, forks: 0.9, seed: seed + 20, taper: -0.1, tip: 0.2, gone }); [[-150, 20], [-86, 34], [78, 34], [140, 22], [210, 26]].forEach((e, k) => Duo.bolt(q, Duo.jag(x + e[0] * 0.08, y - 2, x + e[0], y + e[1] * 0.6, seed + k, 0.2), { w: 6, R, forks: 1.2, seed: seed + 30 + k, taper: 0.7, gone }));
  },

  // ---------------------------------------------------------------- its crown from just over the top: a sea of leaves, frozen or not. ice: [x, y, r] as above
  sea(ice, key) {
    let M = this._s; if (!M) { const balls = []; for (let i = 0; i < 74; i++) { const u = hash2(i, 1, 4031), v = hash2(i, 2, 4031), x = -30 + 716 * u, top = 128 + 62 * ((x - 328) / 330) ** 2, y = top + 18 + 122 * v; balls.push([x, y, 25 + 19 * hash2(i, 3, 4031) + 10 * v, 60 * v, 0]); } balls.sort((a, b) => a[3] - b[3]); M = this._s = { m: this.map([], balls, 656, 210, 0, 0) }; }
    return this.paint('sea', M, { leaf: 'green', ice }, key);
  },
};
