'use strict';
// THE PAINTINGS, special cards, part 6 (2026-12-23): Steven, the rival. The whole game he is "The Rival"; this card is where his name is told. See cardpaint.js for how they are made.
(() => {
  const C = CardPaint, { S, G, E, L, noise, fbm, hash, clamp, mix, rgb } = C, { scene, turn } = C.T;
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, isP = a => typeof a[0][0] === 'number';

  // paint laid on with a soft edge. polys: outlines; c: a colour, or (x, y, under) -> a colour; o: a how strong, blur the edge's softness in units, clip a raster to stay inside, on 1: only on what is painted already,
  //   screen 1: it adds light, not paint; fall (x, y) -> 0..1 more or less of it from place to place
  function soft(P, polys, c, o = {}) {
    const { w, h, s, col, fig } = P, R = P.raster(isP(polys) ? [polys] : polys); if (!R) return;
    const r = Math.round((o.blur || 0) * s / 1.7), pad = r * 3 + 1, bw = R.bw + pad * 2, bh = R.bh + pad * 2, bx = R.bx - pad, by = R.by - pad; let m = new Float32Array(bw * bh), t = new Float32Array(bw * bh);
    for (let y = 0; y < R.bh; y++) for (let x = 0; x < R.bw; x++) if (R.m[y * R.bw + x]) m[(y + pad) * bw + x + pad] = 1;
    if (r > 0) for (let k = 0; k < 3; k++) { const n = r * 2 + 1;
      for (let y = 0; y < bh; y++) { let a = 0; const q = y * bw; for (let x = -r; x < bw; x++) { if (x + r < bw) a += m[q + x + r]; if (x - r - 1 >= 0) a -= m[q + x - r - 1]; if (x >= 0) t[q + x] = a / n; } }
      for (let x = 0; x < bw; x++) { let a = 0; for (let y = -r; y < bh; y++) { if (y + r < bh) a += t[(y + r) * bw + x]; if (y - r - 1 >= 0) a -= t[(y - r - 1) * bw + x]; if (y >= 0) m[y * bw + x] = a / n; } } }
    const K = o.clip, f = typeof c === 'function' ? c : null, c0 = f ? null : rgb(c), am = o.a == null ? 1 : o.a;
    for (let y = Math.max(0, -by); y < Math.min(bh, h - by); y++) for (let x = Math.max(0, -bx); x < Math.min(bw, w - bx); x++) { let v = m[y * bw + x] * am; if (v < 0.004) continue; const a = x + bx, b = y + by, i = b * w + a; if (o.on && !fig[i]) continue;
      if (K) { const u = a - K.bx, e = b - K.by; if (u < 0 || e < 0 || u >= K.bw || e >= K.bh || !K.m[e * K.bw + u]) continue; } if (o.fall) v *= o.fall(P.ux(a), P.uy(b)); const j = i * 3, q = f ? rgb(f(P.ux(a), P.uy(b), [col[j], col[j + 1], col[j + 2]])) : c0;
      for (let e = 0; e < 3; e++) col[j + e] = o.screen ? col[j + e] + (255 - col[j + e]) * q[e] / 255 * v : col[j + e] + (q[e] - col[j + e]) * v; }
  }

  // a ribbon along a line, with a width at each point: every dot of it knows how far along it is (t, 0..1) and how far across (u, -1..1). A lock of hair, a tongue of fire
  function ribbon(P, pts, wd, shade, o = {}) {
    const { w, h, s, ox, oy, col, fig, out } = P, c0 = C.curve(pts, false), c = [c0[0]]; for (let i = 1; i < c0.length; i++) { const a = c0[i - 1], b = c0[i]; c.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b); }
    const n = c.length, cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const len = cum[n - 1] || 1;
    const wa = t => { const f = t * (wd.length - 1), i = Math.min(wd.length - 2, Math.floor(f)), g = f - i; return wd[i] + (wd[i + 1] - wd[i]) * g * g * (3 - 2 * g); }, V = [];
    for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 2)], b = c[Math.min(n - 1, i + 2)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m, t = cum[i] / len, q = wa(t); V.push([[(c[i][0] - nx * q - ox) * s, (c[i][1] - ny * q - oy) * s, -1, t, nx, ny, q], [(c[i][0] + nx * q - ox) * s, (c[i][1] + ny * q - oy) * s, 1, t, nx, ny, q]]); }
    const tri = (A, B, D) => { const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], D[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], D[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], D[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], D[1]))), z = (B[1] - D[1]) * (A[0] - D[0]) + (D[0] - B[0]) * (A[1] - D[1]); if (Math.abs(z) < 1e-9) return;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, a = ((B[1] - D[1]) * (px - D[0]) + (D[0] - B[0]) * (py - D[1])) / z, b = ((D[1] - A[1]) * (px - D[0]) + (A[0] - D[0]) * (py - D[1])) / z, d = 1 - a - b; if (a < -1e-6 || b < -1e-6 || d < -1e-6) continue;
        const g = k => A[k] * a + B[k] * b + D[k] * d, i = y * w + x, j = i * 3, q = shade(g(3), g(2), g(6), px / s + ox, py / s + oy, g(4), g(5), len, x, y); if (!q) continue; const e = q[3] == null ? 1 : q[3]; for (let k = 0; k < 3; k++) col[j + k] += (q[k] - col[j + k]) * e; if (o.fig !== 0) fig[i] = 1; if (o.out) out[i] = 1; else if (o.fig !== 0) out[i] = 0; } };
    const poly = V.map(v => [v[0][0] / s + ox, v[0][1] / s + oy]).concat(V.map(v => [v[1][0] / s + ox, v[1][1] / s + oy]).reverse());
    if (o.cast) { const [dx, dy, a, bl] = o.cast; soft(P, poly.map(p => [p[0] + dx, p[1] + dy]), o.castc || '#1c0610', { a, blur: bl == null ? 1 : bl, on: 1, clip: o.castOn }); }
    for (let i = 0; i + 1 < n; i++) { tri(V[i][0], V[i][1], V[i + 1][0]); tri(V[i][1], V[i + 1][1], V[i + 1][0]); }
    return poly;
  }

  // Lightning. pts: where it must pass; it breaks up between them unevenly, thins to its end and throws off finer branches. w its width; o: seed, rough (how far it strays), forks (how many), cols [[how wide, colour]] outermost first, out
  const bolt = (P, pts, w, o = {}) => { const sd = o.seed || 1, rough = o.rough == null ? 0.2 : o.rough, all = []; let id = 0;
    const cut = (a, b, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < (o.grain || 3.4) || k > 6) return [b]; const n = ++id, t = 0.3 + hash(n, sd, 3) * 0.4, d = (hash(n, sd, 4) - 0.5) * 2 * rough * l * (k ? 0.8 : 1), m = [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * d]; return [...cut(a, m, k + 1), ...cut(m, b, k + 1)]; };
    const path = (q, wd, deep, taper) => { let r = [q[0]]; for (let i = 1; i < q.length; i++) r = r.concat(cut(q[i - 1], q[i], 0)); const n = r.length, W = r.map((p, i) => wd * (1 - taper * (i / (n - 1)) ** 1.4) * (deep ? 1 : Math.min(1, 0.3 + i / n * 4)) * (0.72 + hash(i, sd + id, 7) * 0.56)); all.push([r, W]); if (deep > 1) return;
      const f = deep ? 1 : o.forks == null ? 4 : o.forks; for (let e = 0; e < f; e++) { const i = Math.floor(n * (0.12 + (e + hash(e, sd, 11 + deep)) / f * 0.76)), j = Math.min(n - 1, i + 3); if (i >= j) continue; const an = Math.atan2(r[j][1] - r[i][1], r[j][0] - r[i][0]) + (hash(e, sd, 13 + deep) < 0.5 ? -1 : 1) * (0.4 + hash(e, sd, 15) * 0.5), l = (o.reach || 14) * (0.4 + hash(e, sd, 17 + deep) * 0.9) * (deep ? 0.5 : 1), x = r[i][0], y = r[i][1]; path([[x, y], [x + Math.cos(an) * l, y + Math.sin(an) * l]], wd * 0.46, deep + 1, 0.95); } };
    path(pts, w, 0, o.taper == null ? 0.8 : o.taper);
    for (const [k, c] of o.cols) for (const [r, W] of all) for (let i = 1; i < r.length; i++) P.line([[r[i - 1][0], r[i - 1][1], 1], [r[i][0], r[i][1], 1]], [Math.max(0.26 * k, W[i - 1] * k), Math.max(0.26 * k, W[i] * k)], c, { out: o.out, fig: o.fig }); };

  // ---------------------------------------------------------------- BLADE 4, STEVEN: he has been waiting for this, so he looks up from under his hair and smiles
  scene('xRival', [28, 8, 84], P => {
    const HR = ['#14060f', '#350f22', '#64202a', '#9a4224', '#ce6c22', '#f29c34', '#ffd06a', '#fff3c0'].map(rgb), GD = ['#2c0c0c', '#6e2c10', '#b86a1c', '#eeb040', '#ffe08c', '#fffbe0'], CT = ['#0c0308', '#1e060d', '#3c0c16', '#681420', '#9c2428', '#d84a34'], FI = ['#7c1408', '#c83408', '#ff7418', '#ffb238', '#ffe684', '#ffffe8'].map(rgb);
    // the blade's own line: a along it from the guard, b across it (b < 0: his side)
    const BX = 95, BY = 98, da = [0.416, -0.909], ax = (a, b) => [BX + da[0] * a - da[1] * b, BY + da[1] * a + da[0] * b], axs = ps => ps.map(p => [...ax(p[0], p[1]), ...p.slice(2)]), LEN = 114;
    // its light, wherever you stand: how strong, and which way it lies
    const lamp = (x, y, r = 44) => { const k = clamp((x - BX) * da[0] + (y - BY) * da[1], 6, LEN - 8), q = ax(k, 0), dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d, 1 / (1 + (d / r) ** 2), d]; };

    // a storm at dusk, and one long tear of light in it, behind his dark side
    P.back(['#0a0207', '#180409', '#2c080e', '#4a0e12', '#7c1a14', '#b8341a', '#ee6c26', '#ffae52', '#ffe09a'], (x, y) => { const q = y - (63 - (x + 4) * 0.42), f = clamp(1 - (x + 16) / 130), n = fbm(x / 24 + 3, (y + x * 0.42) / 8, 61) - 0.5, bank = fbm(x / 32 + 7, (y + x * 0.42) / 15, 67) - 0.5, s = Math.exp(-(((q + n * 15) / (4 + 9 * f)) ** 2)), wide = Math.exp(-((q / 26) ** 2)); return clamp(0.14 + s * (0.2 + 0.36 * f) + bank * 0.36 + wide * (0.14 + 0.16 * f) - clamp((y - 80) / 90) * 0.2, 0, 0.8); });
    P.glow(120, 36, 76, '#ff4014', { a: 0.36 });

    // ---- what is behind the face: the hair down his back, the neck, the coat
    const lock = (pts, wd, o = {}) => { if (o.tips) { const c = C.curve(pts, false), n = c.length, W = Math.max(...wd); o.tips.forEach(([t0, an, k, ws], i) => { const a = Math.floor(n * t0), q = c[a], cs = Math.cos(an), sn = Math.sin(an), ps = []; for (let e = 0; e < 5; e++) { const z = c[Math.min(n - 1, Math.round(a + (n - 1 - a) * e / 4))], g = e / 4, x = z[0] - q[0], y = z[1] - q[1]; ps.push([q[0] + (x * cs - y * sn) * (g * k + 1 - g), q[1] + (x * sn + y * cs) * (g * k + 1 - g)]); } lock(ps, [W * ws * 0.9, W * ws, W * ws * 0.66, W * ws * 0.3, 0.05], Object.assign({}, o, { tips: null, band: -1, seed: 40 + i * 9 + (pts[1][0] | 0), lit: (o.lit || 0) - 0.05 })); }); }
      const sd = o.seed || (pts[0][0] * 7 + pts[pts.length - 1][1] * 13) | 0, lit = o.lit || 0, band = o.band == null ? 0.34 : o.band;
      return ribbon(P, pts, wd, (t, u, q, x, y, nx, ny, len, i, j) => { const edge = (1 - Math.abs(u)) * q, ol = Math.min(0.55, 0.12 + q * 0.2); if (edge < ol * 0.8) return HR[0];
        const lp = lamp(x, y, 48), lx = lp[0], ly = lp[1], k = lp[2] * (o.dim || 1), sl = u * 0.92, z = Math.sqrt(1 - sl * sl), nd = Math.max(0, (nx * lx + ny * ly) * sl * 0.8 + z * 0.55), st = noise(u * q * 1.1 + sd * 3.1, t * len * 0.045 + sd, 5) - 0.5, st2 = noise(u * q * 3.2 + sd, t * len * 0.08, 8) - 0.5;
        let v = 0.05 + lit + k * nd * 0.98 + clamp((x + 6) / 70) * (0.09 + 0.16 * z - ny * u * 0.07) + st * 0.26 + st2 * 0.1 - (t < 0.2 ? (0.2 - t) * 1.1 : 0); const hb = Math.exp(-(((t - band - st * 0.16) / 0.08) ** 2)); v += hb * (0.08 + k * 0.4) * z;
        let c = P.ramp(HR, clamp(v), i, j, 0); if (o.rim) { const e = (nx * o.rim[0] + ny * o.rim[1]) * u, g = clamp((e - 0.35) * 2) * step(1.8, 0.6, edge - ol) * (o.rim[2] || 1) * clamp(0.75 + st * 2.2) * step(0.02, 0.2, t); if (g > 0) c = mix(c, [255, 92, 48], g); } return c; }, o); };
    const RM = [-0.8, -0.6, 0.9];
    P.light = { key: [0.7, -0.3, 0.6], amb: 0.05, pow: 0.8, rim: [0.8, -0.4], rc: ['#fff0b8', '#ffa840'], rw: 0.9 };
    // the mane behind
    P.fill(S([[40, 14], [66, 10], [84, 18], [92, 34], [90, 56], [86, 78], [62, 96], [40, 92], [36, 76], [36, 52], [38, 28]]), HR[0]);
    for (const [p, w, o] of [
      [[[46, 62], [36, 76], [25, 82], [14, 79], [8, 69]], [7, 9.4, 7, 3.4, 0.05], { rim: RM, dim: 0.4, tips: [[0.34, -0.4, 0.84, 0.46]] }], [[[46, 50], [31, 61], [15, 65], [1, 59], [-8, 45]], [8, 11, 8.6, 4.2, 0.05], { rim: RM, out: 1, lit: 0.05, dim: 0.6 }], [[[46, 36], [29, 42], [12, 43], [-2, 36], [-12, 22]], [8, 11, 8.6, 4, 0.05], { rim: RM, out: 1, lit: 0.06, dim: 0.8, tips: [[0.44, 0.36, 0.78, 0.42]] }],
      [[[58, 15], [47, 7], [38, 6], [31, 0], [30, -9]], [5, 6.6, 4.8, 2.2, 0.05], { rim: RM, out: 1, lit: 0.05, tips: [[0.3, -0.5, 0.9, 0.5]] }], [[[81, 34], [89, 46], [91, 59], [88.6, 71], [92, 82]], [4, 5.6, 4.6, 2.6, 0.05], { lit: -0.3, tips: [[0.4, 0.3, 0.8, 0.5]] }], [[[82, 27], [97, 33], [105, 44], [105, 55]], [4, 5.2, 3, 0.05], { lit: -0.12, tips: [[0.3, -0.4, 0.8, 0.5]] }]]) lock(p, w, Object.assign({ cast: [0, 2, 0.5] }, o));

    // shoulders, neck
    P.form(S([[20, 96], [44, 92], [84, 94], [112, 98], [134, 112], [144, 190], [-16, 190], [-10, 116], [4, 102]]), { ramp: CT, rim: false, creases: [[[[30, 104], [26, 130], [28, 180]], 2.4, 4], [[[104, 104], [112, 130], [112, 180]], 2.4, 4]] });
    const nk = P.form(S([[46, 72], [80, 84], [82, 100], [88, 122], [38, 122], [44, 98]]), { ramp: ['#1a0610', '#3a1018', '#6e2c26', '#a85a38', '#e09a5c'], rim: false, lit: 0.02 });

    // ---- the face, seen a little from his right
    const F = ps => turn(ps, 0.035, 66, 62), SK = { hi: '#fff2c8', lt: '#ffcf8e', md: '#ea9c60', wm: '#c8583a', sh: '#7c2f33', dp: '#4a1726', dk: '#230812' };
    const fo = F(S([[44, 34], [41.6, 44], [41, 54], [42, 65], [44.8, 75.4], [51.4, 85.2], [59.8, 92.6], [66, 95.8], [72.8, 95.4], [79.2, 89.2], [83.8, 80.8], [86.8, 73.4], [88.2, 66.6], [87.4, 61.4], [86.2, 57.4], [87.6, 52], [87.2, 42], [83, 32], [72, 25], [56, 25]]));
    soft(P, fo.map(p => [p[0] - 1, p[1] + 6]), '#14040c', { a: 0.75, blur: 2.4, clip: nk });
    const fc = P.fill(fo, (x, y) => { const k = lamp(x, y)[2]; return mix(rgb(SK.md), rgb(SK.lt), step(0.34, 0.72, k)); }), on = (ps, c, o = {}) => soft(P, F(S(ps)), c, Object.assign({ clip: fc }, o));
    // the dark half: a warm edge where the light gives out, then the shadow itself, then the depth of it
    const SHD = [[36, 20], [63, 22], [60.4, 34], [61.6, 45], [69, 52.6], [73.4, 57], [74.8, 63], [76.6, 69.6], [76.4, 74.4], [72.4, 75.6], [70.4, 73.4], [69.6, 68], [68, 65], [62, 64.6], [56.4, 66.4], [58, 71], [60.6, 77], [60.4, 82], [62, 88], [65, 100], [40, 100], [34, 60]];
    on(SHD.map(p => [p[0] + 0.9, p[1]]), SK.wm, { a: 0.8, blur: 1.2 }); on(SHD, SK.sh, { a: 0.94, blur: 0.5 }); on([[34, 24], [50, 28], [50, 46], [48, 60], [49, 74], [55, 90], [50, 100], [34, 80]], SK.dp, { a: 0.85, blur: 3 });
    on([[38, 60], [45, 62], [49, 75], [56, 86], [66, 94], [60, 98], [40, 90]], '#d0402c', { a: 0.4, blur: 1.8 }); on([[57.4, 66.6], [66, 65.6], [69, 69], [66, 73], [60, 71]], SK.hi, { a: 0.35, blur: 1.4 });
    // planes on the lit side
    on([[78.6, 61], [86, 60], [90, 65], [84, 71], [79, 68]], SK.hi, { a: 0.7, blur: 1.6 }); on([[66, 28], [82, 32], [86, 46], [76, 50], [68, 42]], SK.hi, { a: 0.4, blur: 3 }); on([[66, 90], [74, 90], [74, 95], [67, 96]], SK.hi, { a: 0.4, blur: 1.4 });
    on([[81, 73], [89, 71], [85, 82], [77, 93], [76, 88], [81, 81]], SK.md, { a: 0.8, blur: 1.2 });
    // sockets
    on([[76.6, 54], [82, 52], [88.4, 52.4], [87, 58], [82, 61.6], [78, 60.6]], SK.wm, { a: 0.85, blur: 0.8 }); on([[50, 52], [60, 51], [70, 55.4], [71, 61], [63, 64], [53, 61.6]], SK.dp, { a: 0.8, blur: 1 });
    // nose
    on([[76, 55, 1], [77.4, 60], [79.6, 66], [80.6, 69.8, 1], [78.6, 67], [76.6, 61]], SK.hi, { a: 0.95, blur: 0.25 }); on(E(80.2, 70.6, 1.1, 0.9), '#fffbe8', { a: 0.9, blur: 0.3 }); on([[72.6, 73], [75.4, 72.6], [78, 73.8], [81, 73.2], [79.4, 75.2], [75, 75.4]], SK.dp, { a: 0.9, blur: 0.25 }); P.line(F([[81.6, 69.4], [82, 71.4], [81, 73.4], [79.4, 75]]), [0.2, 0.7, 0.8, 0.3], '#a8482e', { clip: fc });
    // mouth: up at one corner, and a little of his teeth there
    on([[66, 79.6], [72, 81], [76.6, 80.4], [81, 81.4], [80, 83], [70, 82.6]], SK.wm, { a: 0.7, blur: 0.5 }); on([[69.4, 87.4], [74.6, 87.8], [78.6, 86.6], [76, 89], [71, 89]], SK.wm, { a: 0.65, blur: 0.45 }); on([[71, 85], [76, 85], [79, 84.4], [77, 86.6], [72, 86.8]], SK.hi, { a: 0.5, blur: 0.5 });
    P.fill(F(S([[62.6, 78.2, 1], [66.4, 80.6], [71.6, 82], [77, 82.4, 1], [72, 83.9], [66.4, 82.9]])), '#3a0c14', { clip: fc }); P.fill(F(S([[63.6, 79.4, 1], [67, 81.2], [72, 82.4], [75.4, 82.7, 1], [71.6, 83.3], [67, 82.4]])), '#fff0dc', { clip: fc });
    P.line(F([[62.2, 77.6], [66.2, 80.5], [71.6, 82], [77, 82.4], [80.6, 81.8]]), [0.5, 1, 0.8, 0.9, 0.4], SK.dk, { clip: fc }); on([[62.8, 77.6, 1], [61.6, 76.2], [61.2, 77.8], [61.6, 79.6], [62.6, 79.6]], SK.sh, { a: 0.6, blur: 0.4 });
    // eyes. up, lo: the lids, from the inner corner outward; ir: the iris
    const eye = (up, lo, ir, r, wh, near) => { const k = P.fill(F(S([...up.map((p, i) => [...p, ...(i === 0 || i === up.length - 1 ? [1] : [])]), ...lo])), wh, { clip: fc }); if (!k) return; const [cx, cy] = F([ir])[0];
      P.fill(E(cx, cy, r, r * 1.1), '#4a1606', { clip: k }); P.fill(E(cx, cy + 0.2, r * 0.8, r * 0.9), '#e88818', { clip: k }); soft(P, E(cx, cy + r * 0.6, r * 0.66, r * 0.46), '#ffe878', { a: 1, blur: 0.3, clip: k }); P.fill(E(cx, cy, r * 0.38, r * 0.5), '#1c0503', { clip: k });
      soft(P, F(S(up.concat(up.slice().reverse().map(p => [p[0], p[1] + 1.9])))), SK.dk, { a: 0.75, blur: 0.5, clip: k }); P.fill(E(cx + r * 0.42, cy - r * 0.2, r * 0.26, r * 0.3), '#ffffff', { clip: k });
      P.line(F(up), near ? [0.7, 1.9, 2.1, 0.7] : [0.6, 1.7, 1.6, 0.5], '#1c0509'); P.line(F([up[0], ...lo.slice().reverse()]), [0.3, 0.7, 0.3], SK.dp, { a: 0.8 }); };
    eye([[68, 61], [64, 57.8], [58.6, 55.8], [51.6, 55.4]], [[54.6, 59.2], [59.4, 61.4], [64.4, 62]], [61.2, 58.6], 3, '#b88888', 1); eye([[77.8, 60.6], [80, 57.8], [83.6, 56.4], [87.4, 56]], [[85.6, 59.4], [82.6, 61.2], [80, 61.5]], [81.6, 58.8], 2.6, '#fff0dc');
    // brows
    P.fill(F(S([[71, 57.2, 1], [70.4, 53.8], [62.4, 49.6], [54.6, 47.4], [46.6, 50.2, 1], [54.4, 50.2], [62, 53]])), '#260a10', { clip: fc }); P.fill(F(S([[76.8, 57, 1], [77.2, 53.8], [82, 50.6], [88.6, 49, 1], [83.4, 52.6], [79.8, 55.8]])), '#3a1210', { clip: fc });
    // rim on his dark side
    P.line(F([[42, 64], [44.9, 75.4], [51.4, 85.2], [59.8, 92.5], [66, 95.6]]), [0.4, 1.2, 1.4, 1, 0.3], '#ff5a38', { clip: fc, a: 0.9 });

    // ---- the hair over it
    for (const [p, w, o] of [
      [[[62, 12], [50, 7], [39, 10], [30, 17], [21, 16]], [4, 8, 6.6, 3.2, 0.05], { rim: RM, tips: [[0.36, 0.4, 0.8, 0.45]] }], [[[64, 16], [50, 16], [37, 24], [26, 33], [14, 34], [7, 26]], [4, 9, 8.6, 5.2, 2.2, 0.05], { rim: RM, tips: [[0.4, -0.34, 0.86, 0.46], [0.5, 0.4, 0.74, 0.4]] }],
      [[[66, 20], [53, 24], [41, 35], [31, 47], [19, 51], [10, 44]], [4, 8.6, 8.4, 5.6, 2.4, 0.05], { rim: RM, tips: [[0.44, -0.36, 0.86, 0.46], [0.52, 0.36, 0.7, 0.4]] }], [[[68, 23], [57, 29], [48, 41], [41, 54], [31, 61], [22, 57]], [3.4, 7.6, 7.4, 5, 2.2, 0.05], { rim: RM, tips: [[0.46, -0.42, 0.86, 0.5]] }], [[[70, 25], [61, 31], [54, 43], [51, 55], [46, 66], [48, 77]], [3, 5.5, 5, 3.2, 1.6, 0.05], { tips: [[0.46, 0.26, 0.7, 0.5]] }],
      [[[71, 20], [85, 18], [96, 26], [101, 37], [110, 39]], [3.4, 6.8, 5.4, 2.6, 0.05], { tips: [[0.34, 0.34, 0.84, 0.46]] }], [[[73, 23], [84, 27], [91, 38], [93, 49], [100, 55]], [3, 6, 5, 2.4, 0.05], { tips: [[0.4, 0.36, 0.84, 0.46]] }],
      [[[72, 24], [64, 31], [61, 41], [63, 50], [69, 57]], [2.6, 4.6, 3.8, 1.8, 0.05], { tips: [[0.42, 0.3, 0.7, 0.5]] }], [[[74, 24], [80, 31], [83, 40], [82, 50]], [2.2, 3.6, 2.4, 0.05], {}],
      [[[70, 22], [66, 10], [56, 3], [46, 3], [41, 9]], [3, 4.6, 3.8, 1.8, 0.05], { rim: RM }], [[[72, 23], [75, 12], [84, 6], [93, 10], [96, 19]], [2.6, 4, 3.2, 1.6, 0.05], {}]]) lock(p, w, Object.assign({ cast: [0.8, 2.6, 0.72, 0.6], castc: '#4a1218' }, o));

    // the collar, standing, edged in gold
    const goldc = (x, y) => { const k = lamp(x, y, 50)[2]; return P.ramp(GD.map(rgb), clamp(0.2 + k * 0.66 + (noise(x / 9, y / 9, 3) - 0.5) * 0.16), Math.round(P.X(x)), Math.round(P.Y(y)), 0); };
    const lapel = (outer, inner, sew, cr) => { const o = S(outer); soft(P, o.map(p => [p[0], p[1] - 2]), '#0a0205', { a: 0.6, blur: 1.4, on: 1 }); P.fill(o, GD[0]); P.fill(S(outer.map(p => [p[0] + (p[2] ? 0 : 0), p[1] + 0.55, p[2]])), goldc); P.fill(S(inner.map(p => [p[0], p[1] - 0.6, p[2]])), GD[0]); const f = P.form(S(inner), { ramp: CT, rim: false, edge: false, puff: 0.5, creases: cr }); for (const [q, w] of sew) { P.line(q.map(p => [p[0] + 0.4, p[1] + 0.6]), w, CT[0], { clip: f }); P.line(q, w, '#c8842c', { clip: f }); } };
    lapel([[-12, 150], [-9, 99], [10, 89], [35.4, 77.4, 1], [43.6, 92], [54.6, 108], [66, 134], [70, 192], [-12, 192]], [[-12, 192], [-9, 102.4], [11, 92.4], [33.8, 82, 1], [40.8, 94], [51.4, 110], [62.4, 135], [66, 192]],
      [[[[-12, 107.4], [10, 97.2], [31.4, 88], [37, 97], [47.6, 112.6]], [0.8, 0.8]]], []);
    for (const [a, l, w] of [[2.72, 9, 1.5], [2.1, 6.4, 1.2], [3.34, 6.4, 1.2]]) { const x = 30, y = 93.4, e = [x + Math.cos(a) * l, y + Math.sin(a) * l], m = [(x + e[0]) / 2, (y + e[1]) / 2], q = k => S([[x, y, 1], [m[0] - Math.sin(a) * w * k, m[1] + Math.cos(a) * w * k], [...e, 1], [m[0] + Math.sin(a) * w * k, m[1] - Math.cos(a) * w * k]]); P.fill(q(1.5), CT[0]); P.fill(q(1), '#d8922e'); } P.fill(E(30.6, 92.8, 1.7), CT[0]); P.fill(E(30.6, 92.8, 1.15), '#ffc860');
    lapel([[66, 192], [70, 134], [79, 108], [91, 93], [106, 81, 1], [118, 95], [136, 106], [136, 192]], [[70, 192], [74, 135], [82, 110], [93.4, 95.6], [105.4, 86, 1], [116, 98], [136, 109.6], [136, 192]], [[[[79, 128], [86, 112], [96, 99], [105, 91], [114, 101], [136, 114]], [0.8, 0.8]]], []);
    for (let b = 0; b < P.h; b++) for (let a = 0; a < P.w; a++) { const i = b * P.w + a; if (P.out[i]) continue; const x = (P.ux(a) - 66) / 64, y = (P.uy(b) - 58) / 70, d = clamp((x * x * 0.6 + y * y * 0.62 - 0.38) * 1.5) * 0.55; if (d > 0) for (let e = 0; e < 3; e++) P.col[i * 3 + e] += ([8, 2, 6][e] - P.col[i * 3 + e]) * d; }

    // ---- the sword, and what burns on it
    P.glow(...ax(56, 0), 62, '#ff9a30', { a: 0.5, ry: 80 });
    const FL = []; for (let i = 0; i < 9; i++) { FL.push([92 - i * 10.4, 1, (i ? 13 : 9) + hash(i, 1, 3) * (i > 1 ? 13 : 5), 3.4 + hash(i, 4, 3), 1, 0.3]); if (i < 8) FL.push([92 - i * 11, -1, 12 + hash(i, 2, 6) * 13, 3 + hash(i, 5, 3), i < 2, 0.42]); }
    for (const [k, c, ln] of [[1.2, FI[0], 1.05], [1, FI[1], 1], [0.8, FI[2], 0.84], [0.56, FI[3], 0.66], [0.32, FI[4], 0.46]]) for (const [a, m, l0, w, out, o] of FL) { const l = l0 * ln, h = hash(a | 0, m + 2, 5) - 0.5; ribbon(P, axs([[a - 8, 4 * m], [a - 2, 6.4 * m], [a + l * 0.36, (7.4 + l * o * 0.5) * m], [a + l * 0.7, (6.6 + l * o * (0.62 - h * 0.3)) * m], [a + l * 1.1, (7 + l * o * (1.1 + h)) * m]]), [w * k, w * k * 1.1, w * 0.8 * k, w * 0.4 * k, 0.05], () => c, { out }); }
    P.fill(axs([[4, -7.6], [96, -6.4], [LEN + 1, 0.4], [96, 7.2], [4, 7.8]]), '#a83c14', { out: 1 });
    P.fill(axs([[4, -7], [95.6, -5.8], [LEN - 1, 0.2], [95.6, 6.4], [4, 7]]), (x, y) => { const a = (x - BX) * da[0] + (y - BY) * da[1], b = -(x - BX) * da[1] + (y - BY) * da[0], m = Math.abs(b), str = noise((a + b * 0.8) / 7, 3, 21); if (m < 1.5) return '#ffffff'; if (m < 2.6) return '#fff6cc'; if (m > 5.6 && a < 95) return '#fffbe2'; return b < 0 ? (str > 0.58 ? '#fff4c0' : '#ffdf84') : (str > 0.62 ? '#ffe290' : '#f8b040'); }, { out: 1 });
    // guard
    const cast = (pts, w) => ribbon(P, axs(pts), w, (t, u, q, x, y, nx, ny, len, i, j) => { const e = (1 - Math.abs(u)) * q; if (e < Math.min(0.5, q * 0.4)) return rgb(GD[0]); const sl = u * 0.9; return P.ramp(GD.map(rgb), clamp(0.3 + 0.62 * (nx * 0.5 - ny * 0.84) * sl + 0.22 * Math.sqrt(1 - sl * sl) + (Math.abs(u) < 0.14 ? 0.12 : 0)), i, j, 0); }, { cast: [0, 1.8, 0.6, 0.6] });
    P.form(L(axs([[-4, 0], [-34, 0]]), [3.2, 3.2]), { ramp: ['#14060a', '#34101a', '#64202a', '#9c4030'], rim: false, puff: 0.9 }); for (let i = 0; i < 6; i++) P.line(axs([[-8 - i * 4, -3], [-9.6 - i * 4, 3]]), 0.7, '#14060a');
    for (const m of [1, -1]) cast([[-0.6, 7 * m], [-4, 11.4 * m], [-7.6, 11 * m], [-8.6, 8 * m]], [2, 2, 1.4, 0.1]);
    cast([[11, -13], [8.6, -16], [3.6, -15], [0.6, -9], [0, 0], [0.6, 9], [3.6, 15], [8.6, 16], [11, 13]], [0.1, 1.6, 2.6, 2.7, 3, 2.7, 2.6, 1.6, 0.1]);
    cast([[-3, 0], [5, 0], [20, 0]], [4.4, 3.8, 0.1]);
    P.light = { key: [0.3, -0.8, 0.5], amb: 0.12, pow: 0.86, rim: [0.4, -0.9], rc: ['#fffbe0', '#ffd878'], rw: 0.7 }; P.form(E(...ax(0, 0), 5.2, 5.2), { ramp: GD, rim: false, cast: [0, 1, 0.5] }); P.fill(E(...ax(0, 0), 3.7, 3.7), GD[0]); P.form(E(...ax(0, 0), 3.1, 3.1), { ramp: ['#2c0208', '#7c0c14', '#d8241c', '#ff7048', '#fff0d8'], rim: false, edge: false, puff: 1.2 }); P.fill(E(BX - 0.9, BY - 1.2, 0.8, 0.6), '#ffffff');
    // lightning: it leaps off the edge of the blade and comes back to it, thin, with finer threads coming off it
    const LC = [[2.6, '#d8480c'], [1.6, '#ffb030'], [0.8, '#fffbe8']];
    bolt(P, [ax(16, 7), [130, 93], [140, 79], [137, 58], ax(66, 7)], 0.8, { seed: 9, rough: 0.3, forks: 4, reach: 11, taper: 0.45, cols: LC, out: 1 });
    bolt(P, [ax(74, 6), [133, 42], [144, 35]], 0.6, { seed: 14, rough: 0.3, forks: 2, reach: 7, cols: LC, out: 1 }); bolt(P, [ax(102, 4), [139, 13], [144, 21]], 0.45, { seed: 21, rough: 0.3, forks: 1, reach: 5, cols: LC, out: 1 });
    P.sparks(16, ['#ffe08c', '#ff9a38', '#ffd060'], { seed: 35, box: [98, 6, 128, 100], front: 1, len: 3, ang: -1.2 });
  });
})();
