'use strict';
// THE PAINTINGS, special cards, part 7 (2026-12-23): two hidden bosses, the Moon Reaper and the Storm Drummer. See cardpaint.js for how they are made.
// Both are one face and one weapon, lit hard from one side. Hair, blades and ropes are painted along a line (ribbon), soft shadow is laid on with an edge as soft as it needs (wash).
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp, mix, rgb } = C, { scene, turn } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 1); fn(mir, -1); };
  const sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse());          // (the right half of a thing, top to bottom)
  const bell = (t, at, w) => Math.exp(-(((t - at) / w) ** 2)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lay = { mix: (p, c, t) => mix(p, c, t), mul: (p, c, t) => [0, 1, 2].map(i => p[i] * (1 - t + t * c[i] / 255)), screen: (p, c, t) => [0, 1, 2].map(i => p[i] + (255 - p[i]) * c[i] / 255 * t) };

  // Colour laid over what is there, inside an outline. o: a how much; b how soft its edge is, in units; clip a form it stays inside; how mix, mul (a shadow) or screen (a light); on: only on things, not on the place behind
  const wash = (P, polys, c, o = {}) => {
    const R = P.raster(typeof polys[0][0] === 'number' ? [polys] : polys); if (!R) return; const b = Math.round((o.b || 0) * P.s), pad = b * 2 + 1, W = R.bw + pad * 2, H = R.bh + pad * 2, f = lay[o.how || 'mix'], col = rgb(c); let m = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const v = clamp(y - pad + R.by, 0, P.h - 1) - R.by; if (v < 0 || v >= R.bh) continue; for (let x = 0; x < W; x++) { const u = clamp(x - pad + R.bx, 0, P.w - 1) - R.bx; if (u >= 0 && u < R.bw) m[y * W + x] = R.m[v * R.bw + u]; } }
    if (b) for (let k = 0; k < 2; k++) for (const [n, l, dn, dl] of [[H, W, W, 1], [W, H, 1, W]]) { const q = new Float32Array(W * H); for (let i = 0; i < n; i++) { let a = 0; const at = j => m[i * dn + clamp(j, 0, l - 1) * dl]; for (let j = -b; j <= b; j++) a += at(j); for (let j = 0; j < l; j++) { q[i * dn + j * dl] = a / (b * 2 + 1); a += at(j + b + 1) - at(j - b); } } m = q; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = m[y * W + x]; if (v < 0.004) continue; const X = x - pad + R.bx, Y = y - pad + R.by; if (X < 0 || Y < 0 || X >= P.w || Y >= P.h) continue; const k = Y * P.w + X; if (o.on && !P.fig[k]) continue;
      if (o.clip) { const u = X - o.clip.bx, w = Y - o.clip.by; if (u < 0 || w < 0 || u >= o.clip.bw || w >= o.clip.bh || !o.clip.m[w * o.clip.bw + u]) continue; }
      const q = f([P.col[k * 3], P.col[k * 3 + 1], P.col[k * 3 + 2]], col, v * (o.a == null ? 1 : o.a)); P.col[k * 3] = q[0]; P.col[k * 3 + 1] = q[1]; P.col[k * 3 + 2] = q[2]; } };

  // A band along a line, W its half width at even steps. fn (t along it 0..1, v across it -1..1, x, y, i, j, nx, ny: which way its side faces there) gives a colour, or null for a hole. o: out, cast [dx, dy, how much], castc, clip, flat (its ends cut straight)
  const ribbon = (P, pts, W, fn, o = {}) => {
    const c = C.curve(pts, false), n = c.length, s = P.s, cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const tot = cum[n - 1] || 1, wa = t => { const f = t * (W.length - 1), i = Math.min(W.length - 2, Math.floor(f)); return W[i] + (W[i + 1] - W[i]) * (f - i); }, mx = Math.max(...W) * s + 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const q = c.map(p => [P.X(p[0]), P.Y(p[1])]);
    for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } x0 = Math.max(0, Math.floor(x0 - mx)); y0 = Math.max(0, Math.floor(y0 - mx)); x1 = Math.min(P.w - 1, Math.ceil(x1 + mx)); y1 = Math.min(P.h - 1, Math.ceil(y1 + mx)); const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < 1 || bh < 1) return null;
    const A = () => new Float32Array(bw * bh), D = A().fill(1e9), T = A(), V = A(), NX = A(), NY = A(), m = new Uint8Array(bw * bh), end = [[q[0], q[1]], [q[n - 1], q[n - 2]]].map(([a, b]) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0], a[1], (a[0] - b[0]) / l, (a[1] - b[1]) / l]; });
    for (let i = 0; i < n - 1; i++) { const [ax, ay] = q[i], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1, r = Math.max(wa(cum[i] / tot), wa(cum[i + 1] / tot)) * s + 1.5;
      for (let y = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - r)); y <= Math.min(y1, Math.max(ay, ay + dy) + r); y++) for (let x = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - r)); x <= Math.min(x1, Math.max(ax, ax + dx) + r); x++) { const px = x + 0.5 - ax, py = y + 0.5 - ay, u = (px * dx + py * dy) / l2, k = u < 0 ? 0 : u > 1 ? 1 : u, ex = px - dx * k, ey = py - dy * k, d = ex * ex + ey * ey, j = (y - y0) * bw + x - x0; if (d >= D[j]) continue; D[j] = d; T[j] = (cum[i] + (cum[i + 1] - cum[i]) * k) / tot; const g = wa(T[j]) * s + 0.01; NX[j] = ex / g; NY[j] = ey / g; V[j] = (dx * py - dy * px > 0 ? 1 : -1) * Math.sqrt(d) / g; } }
    for (let j = 0; j < D.length; j++) if (D[j] < 1e9 && V[j] >= -1 && V[j] <= 1) m[j] = 1;
    if (o.flat) for (let j = 0; j < m.length; j++) if (m[j]) { const [a, b, u, v] = end[T[j] < 0.5 ? 0 : 1]; if ((T[j] < 0.02 || T[j] > 0.98) && (j % bw + x0 + 0.5 - a) * u + (Math.floor(j / bw) + y0 + 0.5 - b) * v > 0) m[j] = 0; }
    const R = { bx: x0, by: y0, bw, bh, m }, cl = o.clip, cols = [];
    for (let j = 0; j < m.length; j++) if (m[j]) { const x = j % bw + x0, y = Math.floor(j / bw) + y0; if (cl) { const u = x - cl.bx, v = y - cl.by; if (u < 0 || v < 0 || u >= cl.bw || v >= cl.bh || !cl.m[v * cl.bw + u]) { m[j] = 0; continue; } } const k = fn(T[j], V[j], P.ux(x), P.uy(y), x, y, NX[j], NY[j]); if (k) cols.push([y * P.w + x, k]); else m[j] = 0; }
    if (o.cast) { const sx = Math.round(o.cast[0] * s), sy = Math.round(o.cast[1] * s), dk = rgb(o.castc || '#120810'); for (let j = 0; j < m.length; j++) if (m[j]) { const u = j % bw + sx, v = Math.floor(j / bw) + sy, x = u + x0, y = v + y0; if (x < 0 || y < 0 || x >= P.w || y >= P.h || (u >= 0 && v >= 0 && u < bw && v < bh && m[v * bw + u])) continue; const k = y * P.w + x; if (P.fig[k]) for (let e = 0; e < 3; e++) P.col[k * 3 + e] += (dk[e] - P.col[k * 3 + e]) * o.cast[2]; } }
    for (const [k, a] of cols) { const e = rgb(a); P.col[k * 3] = e[0]; P.col[k * 3 + 1] = e[1]; P.col[k * 3 + 2] = e[2]; P.fig[k] = o.fig === 0 ? P.fig[k] : 1; P.out[k] = o.out ? 1 : 0; } return R; };

  // A round thing along a line (a finger, a stick, an arm), its ends round too. o: ramp, key, amb, pow, lit; edge; rim [colour, dx, dy, width]: the side that catches the other light; folds [where along it, how wide, how deep]; tex (t, v, x, y) -> more light
  const tube = (P, pts, W, o) => { const R = o.ramp.map(rgb), K = o.key || P.light.key, kl = Math.hypot(...K), amb = o.amb == null ? P.light.amb : o.amb, pow = o.pow == null ? P.light.pow : o.pow, ed = o.edge === false ? null : rgb(o.edge || mix(R[0], [12, 6, 12], 0.5)), mw = Math.max(...W), rm = o.rim, rc = rm && rgb(rm[0]);
    return ribbon(P, pts, W, (t, v, x, y, i, j, nx, ny) => { const f = nx * nx + ny * ny, e = 1 - Math.sqrt(f); if (rc && e < rm[3] / mw && (nx * rm[1] + ny * rm[2]) / Math.sqrt(f + 1e-6) > 0.35) return rc; if (ed && e < 0.45 / mw) return ed;
      let q = amb + (o.lit || 0) + pow * Math.max(0, (nx * K[0] + ny * K[1] + Math.sqrt(Math.max(0, 1 - f)) * K[2]) / kl); for (const [at, w, k] of o.folds || []) q -= bell(t, at + v * v * 0.02, w) * k; if (o.tex) q += o.tex(t, v, x, y); return P.ramp(R, clamp(q, 0, 0.999), i, j, 0); }, o); };

  // A lock of hair along a line. o: ramp; l how light; side which edge has the light (-1 or 1) and how much; sheen [[where, how wide, how much]]; strands across it; fine how much its strands differ; rag how far up its tip is split; rim [colour, side, width]; seed
  const lock = (P, pts, W, o) => { const R = o.ramp.map(rgb), sd = o.seed || 1, N = o.n || Math.max(...W) * 1.5, side = o.side || [-1, 0.2], rag = o.rag == null ? 0.3 : o.rag, ed = rgb(o.edge || mix(R[0], [12, 6, 16], 0.4)), rc = o.rim && rgb(o.rim[0]), mw = Math.max(...W), sf = o.fine == null ? 1 : o.fine;
    return ribbon(P, pts, W, (t, v, x, y, i, j) => { const a = noise(v * N + 50, t * 2.2, sd), b = noise(v * N * 2.6 + 90, t * 4, sd + 3), f = Math.abs(v); if (rag && t > 1 - rag && noise(v * N * 0.8 + 20, 0.5, sd + 6) < (t - 1 + rag) / rag * 0.85) return null;
      const e = 1 - f; if (rc && v * o.rim[1] > 0 && e < (o.rim[2] || 1.4) / (mw + 0.1) + (a - 0.5) * 0.1) return rc; if (o.edge !== false && e < 0.5 / (mw + 0.1)) return ed;
      let q = (o.l == null ? 0.5 : o.l) + side[0] * v * side[1] - f * f * 0.12 + (a - 0.5) * 0.42 * sf + (b - 0.5) * 0.2 * sf; for (const [at, w, k] of o.sheen || []) q += bell(t, at + (a - 0.5) * 0.12, w) * k; return P.ramp(R, clamp(q, 0, 0.999), i, j, 0); }, o); };

  // A fist closed round a shaft, seen from the front: the knuckles on one side, four fingers bent round it, each cut from the last by its own shadow, the thumb laid across the top. In its own units it is about 24 across, the shaft at (30, 88); hd puts it where it goes
  //   o: ramp, key, amb, pow; mul the shadow's colour, shade, edge, rim, nail; dark [how dark the knuckles' side is, and the finger tips']; drop: how much darker each lower finger gets
  const fist = (P, hd, o) => {
    const K = { ramp: o.ramp, key: o.key, amb: o.amb, pow: o.pow }, hs = (F, q, a, b = 0.6) => F && wash(P, hd(S(q)), o.mul, { how: 'mul', a, b, clip: F });
    P.form(hd(S([[23, 76], [32, 75], [38, 80], [39, 90], [35, 103], [24, 103], [19.6, 93], [19.4, 83]])), Object.assign({ cast: [1.4, 2.4, 0.5], rim: [o.rim], rw: 0.8, lit: -0.42 }, K));
    for (let i = 3; i >= 0; i--) { const y = 75.6 + i * 4.9, e = [1.6, 0, 0.6, 2.6][i], r = [0.6, 1.2, 0.4, -1.8][i], h = [5.6, 5.7, 5.4, 4.7][i], q = [[18.4 + e, y + 2.4], [21 + e, y - 0.2], [25, y - 0.9], [32.4, y - 0.2], [37 + r, y + 1.2], [38.6 + r, y + 3.4], [37 + r, y + h], [31, y + h - 0.5], [24.4, y + h - 0.3], [20 + e, y + h], [18.2 + e, y + 4.6]];
      const F = P.form(hd(S(q)), Object.assign({ puff: 0.42, rim: false, edge: o.edge, lit: 0.04 - i * o.drop }, K)); if (!F) continue; hs(F, [[14, y - 2], [22.6, y - 2], [25, y + 0.6], [23.6, y + 7], [14, y + 7]], o.dark[0]); hs(F, [[16, y + h - 1.5], [30, y + h - 1.7], [42, y + h - 1.4], [42, y + 9], [16, y + 9]], 0.7, 0.5); hs(F, [[35.6 + r, y - 1], [42, y - 1], [42, y + 7], [36.4 + r, y + 7]], o.dark[1]);
      wash(P, hd(S([[25.4, y + 0.3], [30, y + 0.2], [34.6 + r, y + 1.2], [30, y + 1.9], [25.8, y + 1.8]])), '#ffffff', { a: 0.6 - i * 0.12, b: 0.3, clip: F }); P.line(hd([[18 + e, y + 4.4], [18.6 + e, y + 2], [21.4 + e, y]]), [0.3, 0.9, 0.3], o.rim); }
    { const F = P.form(hd(S([[40.6, 92], [37, 88], [35, 81.6], [31, 77.6], [26, 75.4], [23.6, 73], [25, 70.6], [29.4, 70.4], [35.4, 72.6], [40, 77], [42.6, 84], [42.8, 90]])), Object.assign({ puff: 0.5, cast: [-0.4, 1.6, 0.55], castc: o.shade, rim: false, edge: o.edge }, K)); if (F) { hs(F, [[22, 74], [27, 74.2], [33, 76.6], [36.8, 82], [39, 94], [34, 94], [22, 80]], 0.75); hs(F, [[39, 82], [44, 84], [44, 94], [38, 94]], 0.5, 1.4); P.fill(hd(S([[24.4, 72.4], [25.4, 71.2], [28.4, 71.2], [27.8, 73], [25.6, 73.4]])), o.nail, { clip: F }); P.line(hd([[33.4, 73.4], [33.2, 75], [32.4, 76.2]]), [0.2, 0.5, 0.2], o.mul, { clip: F }); } }
  };

  // Lightning. pts: where it must pass; it breaks up between them unevenly, thins to its end and throws off finer branches. w its width; o: seed, rough (how far it strays), forks (how many), cols [[how wide, colour]] outermost first, out
  const bolt = (P, pts, w, o = {}) => { const sd = o.seed || 1, rough = o.rough == null ? 0.2 : o.rough, all = []; let id = 0;
    const cut = (a, b, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < (o.grain || 3.4) || k > 6) return [b]; const n = ++id, t = 0.3 + hash(n, sd, 3) * 0.4, d = (hash(n, sd, 4) - 0.5) * 2 * rough * l * (k ? 0.8 : 1), m = [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * d]; return [...cut(a, m, k + 1), ...cut(m, b, k + 1)]; };
    const path = (q, wd, deep, taper) => { let r = [q[0]]; for (let i = 1; i < q.length; i++) r = r.concat(cut(q[i - 1], q[i], 0)); const n = r.length, W = r.map((p, i) => wd * (1 - taper * (i / (n - 1)) ** 1.4) * (deep ? 1 : Math.min(1, 0.3 + i / n * 4)) * (0.72 + hash(i, sd + id, 7) * 0.56)); all.push([r, W]); if (deep > 1) return;
      const f = deep ? 1 : o.forks == null ? 4 : o.forks; for (let e = 0; e < f; e++) { const i = Math.floor(n * (0.12 + (e + hash(e, sd, 11 + deep)) / f * 0.76)), j = Math.min(n - 1, i + 3); if (i >= j) continue; const an = Math.atan2(r[j][1] - r[i][1], r[j][0] - r[i][0]) + (hash(e, sd, 13 + deep) < 0.5 ? -1 : 1) * (0.4 + hash(e, sd, 15) * 0.5), l = (o.reach || 14) * (0.4 + hash(e, sd, 17 + deep) * 0.9) * (deep ? 0.5 : 1), x = r[i][0], y = r[i][1]; path([[x, y], [x + Math.cos(an) * l, y + Math.sin(an) * l]], wd * 0.46, deep + 1, 0.95); } };
    path(pts, w, 0, o.taper == null ? 0.8 : o.taper);
    for (const [k, c] of o.cols) for (const [r, W] of all) for (let i = 1; i < r.length; i++) P.line([[r[i - 1][0], r[i - 1][1], 1], [r[i][0], r[i][1], 1]], [Math.max(0.26 * k, W[i - 1] * k), Math.max(0.26 * k, W[i] * k)], c, { out: o.out, fig: o.fig }); };

  // ---------------------------------------------------------------- BLADE 3, THE MOON REAPER: a quiet girl under a blood moon, and her scythe round her head like a second one
  scene('xReaper', [28, 8, 94], P => {
    const HR = ['#1a1428', '#3a3350', '#665f84', '#9c98ba', '#d2d2e6', '#f6f8ff', '#ffffff'], SK = ['#2a0c18', '#56202e', '#96505a', '#d49c98', '#f4d8d0', '#fff6ee'], DR = ['#050308', '#0a070e', '#120e18', '#1e1928', '#363046', '#64607c'], BL = ['#0c1836', '#1e3a6c', '#4478b4', '#8cc0ec', '#d0eeff', '#ffffff'], RB = ['#2a0408', '#640a12', '#a8161c', '#e43c30', '#ff8a68'], GD = ['#2c0f06', '#6c3209', '#b8701a', '#f0b040', '#ffe08a', '#fffbdc'], WT = ['#3a3648', '#76728c', '#b8b8cc', '#eceef6', '#ffffff'];
    const T = (q, k = 1) => turn(q, 0.06, 64, 60, k).map(p => [p[0] - 1, p[1] - 2, ...p.slice(2)]), BLr = BL.map(rgb);
    // the dusk, and the first moon: big, low, the colour of blood
    const mx = 58, my = 48, mr = 47;
    P.back(['#0c0206', '#1c0408', '#36070c', '#5c0c10', '#8c1814', '#bc3018', '#e86428', '#ffae5c'], (x, y) => { const d = Math.hypot(x - mx, y - my), a = fbm(x / 34, y / 7, 41) - 0.5; if (d < mr) return 0.56 + (mr - d < 1.6 ? 0.2 : 0) + clamp((x * -0.4 + y * 0.9 - 26) / 120, -0.1, 0.24) + (fbm(x / 15, y / 15, 44) - 0.5) * 0.3 + (Math.abs(a) < 0.03 && y > 60 ? -0.1 : 0); return 0.36 - (d - mr) / 130 + a * 0.24 + step(74, 100, y) * 0.16; });
    P.glow(mx, my + 10, 80, '#ff4a20', { a: 0.4, bg: 1 }); P.shade(0.5, '#080206', 64, 56);
    P.light = { key: [0.6, -0.4, 0.7], amb: 0.1, pow: 0.8, rim: [-0.9, -0.2], rc: ['#ff7a4a', '#c8281c'], rw: 1.1 };
    // the blade
    const bl = [[36, 5], [52, 0], [74, -1], [98, 6], [117, 23], [129, 45], [131, 66], [127, 84], [119, 98]], bw = [3.4, 6, 9, 11.4, 12.6, 12, 9.4, 5.4, 0.2];
    P.glow(116, 40, 62, '#6cb4ff', { a: 0.55 });
    ribbon(P, bl, bw.map(v => v + 0.9), () => '#0a0a1c', { out: 1 });
    ribbon(P, bl, bw, (t, v, x, y, i, j) => { const g = (noise(v * 9 + 20, t * 5, 7) - 0.5) * 0.1, h = 0.34 + Math.sin(t * 46) * 0.05 + Math.sin(t * 21 + 1) * 0.05; if (v < -0.9) return '#c4e4ff'; if (v < -0.58) return P.ramp(BLr, 0.16 + bell(t, 0.5, 0.3) * 0.24 + (v + 0.9) * 0.3 + g, i, j, 0); if (v < -0.52) return '#0e1c40';
      if (v > h) return P.ramp(BLr, clamp(0.74 + (v - h) * 0.5 + g, 0, 0.999), i, j, 0); return P.ramp(BLr, 0.28 + (v + 0.52) * 0.3 + bell(t, 0.5, 0.2) * 0.2 - step(0.4, 0.7, noise(x / 11, y / 11, 63)) * 0.09 + g, i, j, 0); }, { out: 1 });
    P.fill(S([[39, 3], [32, 5], [24, 13, 1], [33, 12], [40, 9]]), '#0a0a1c', { out: 1 }); P.fill(S([[39, 4], [32, 6], [26, 11.6, 1], [33, 11], [40, 8]]), '#4478b4', { out: 1 }); P.line([[27, 11], [33, 6.4], [39, 4.6]], [0.3, 1, 1], '#b4dcff', { out: 1 });
    // the two long tails, one each side of the shaft
    lock(P, T([[92, 24], [102, 34], [105, 54], [101, 78], [99, 104], [105, 140]]), [5, 7.6, 7.8, 7.2, 6.2, 3], { ramp: ['#120e20', '#282440', '#4a4668', '#78769c', '#b4b8d6', '#e8f0ff'], l: 0.22, fine: 0.7, side: [-1, 0.2], sheen: [[0.22, 0.09, 0.3]], seed: 5, rim: ['#b8dcff', -1, 1.2] });
    lock(P, T([[38, 24], [22, 32], [12, 50], [8, 72], [-2, 96], [-20, 120]]), [5, 9, 10.6, 10, 8, 2], { ramp: ['#160c1c', '#2e2038', '#544660', '#84789a', '#b8b0cc', '#e4e0f0'], l: 0.26, fine: 0.7, side: [-1, 0.16], sheen: [[0.24, 0.08, 0.26]], seed: 9, rim: ['#ff7048', 1, 1.8] });
    P.fur(P.form(T(S(sym([[64, 12], [82, 18], [90, 38], [88, 70], [86, 104, 1], [64, 100]]))), { ramp: HR.slice(0, 4), lit: -0.24, rim: false }), { ramp: HR.slice(0, 4), flow: () => 1.57, len: 24, wide: 2.4, every: 3.2, tone: 0.2, rim: false, mess: 0.04, clump: 0.2 });
    // black dress
    const DRr = DR.map(rgb), cloth = (q, f) => { P.fill(S(q), (x, y, i, j) => P.ramp(DRr, clamp(f(x, y), 0.02, 0.9), i, j, 0)); };
    cloth([[62, 86], [80, 91], [98, 98], [110, 114], [116, 190], [8, 190], [14, 114], [28, 98], [46, 91]], (x, y) => 0.1 + step(60, 104, x) * 0.4 * (1 - step(100, 150, y)) + (Math.sin(x * 0.34 + y * 0.05) > 0.4 ? -0.07 : 0)); P.line([[62, 86], [80, 91], [98, 98], [110, 114], [116, 184]], 1, '#8088a8');
    P.form(T(S(sym([[64, 76], [71, 77], [72, 90], [76, 100], [64, 106]]))), { ramp: SK, lit: -0.26, rim: false });
    // the face: moonlight on one half, the blade's shadow on the other
    const FC = T(S(sym([[64, 24], [77, 28], [84, 40], [84, 55], [82, 64], [78, 74], [70.6, 82], [64, 84.6]]))), fc = P.form(FC, { ramp: SK, puff: 0.5, cast: [0, 5, 0.6], castc: '#1a0610', rim: false, amb: 0.16 });
    const w = (q, c, o) => wash(P, T(S(q)), c, Object.assign({ clip: fc }, o));
    two((f, m) => { w(f([[68, 52], [76, 49], [85, 50], [84, 60], [77, 63.4], [69, 61]]), '#c08088', { how: 'mul', a: 0.7, b: 1.6 }); w(f([[86, 58], [80, 66], [75, 74], [69, 82], [76, 84], [88, 70]]), '#b87078', { how: 'mul', a: 0.6, b: 1.8 }); });
    // nose, mouth, chin
    w([[65, 56], [66.4, 57], [66.6, 64], [65.6, 66], [65, 62]], '#ffffff', { a: 0.55, b: 0.5 });
    w([[64.4, 54], [66, 62], [67.4, 67.4], [65.6, 69], [63.6, 69.2], [64.4, 62]], '#c88c8c', { how: 'mul', a: 0.5, b: 0.8 }); w([[61, 69], [64, 70.4], [67.4, 69], [66.4, 71.4], [62, 71.6]], '#a05060', { how: 'mul', a: 0.75, b: 0.4 }); w([[62.6, 66], [64.4, 65], [65.2, 67], [64, 68.6], [62.6, 68]], '#ffffff', { a: 0.7, b: 0.5 });
    w([[59, 76.2, 1], [62.4, 74.8], [64, 75.3], [65.6, 74.8], [69, 76.2, 1], [64, 77]], '#a83c48', { a: 0.8, b: 0.2 }); w([[60, 76.6], [64, 76.8], [68, 76.6], [66, 79], [62, 79]], '#d0606a', { a: 0.75, b: 0.3 }); P.line(T([[58, 75.7], [60.6, 76.4], [64, 76.9], [67.4, 76.3], [70, 75.5]]), [0.4, 1, 0.4], '#4a1020'); w([[61, 80.4], [64, 81], [67, 80.4], [64, 82]], '#b06870', { how: 'mul', a: 0.6, b: 0.6 });
    w([[20, 10], [66, 10], [69, 40], [66, 52], [65.6, 62], [67, 70], [64.6, 74], [65, 80], [62, 100], [20, 100]], '#5a1c34', { how: 'mul', a: 0.86, b: 0.5 });
    // the eyes, half shut, in no hurry. m: which side; the one in shadow gives its own light
    for (const m of [1, -1]) { const f = q => T(q.map(p => [64 + m * p[0], ...p.slice(1)])), lit = m > 0, sh = f(S([[3.6, 60.6, 1], [7, 58.7], [12, 57.4], [18.2, 57, 1], [15.4, 60.6], [10.6, 61.7], [6.4, 61.6]])), al = P.raster([sh]), ic = f([[10.8, 59.2]])[0];
      wash(P, f(S([[3, 57], [9, 53], [18, 53], [19, 58], [11, 63.6], [4, 62]])), '#6a2040', { how: 'mul', a: 0.55, b: 1.2, clip: fc }); P.fill(sh, lit ? '#e8dfe8' : '#5a3850');
      P.fill(E(ic[0], ic[1], 3.5, 3.7), '#16244a', { clip: al }); P.fill(E(ic[0], ic[1], 2.9, 3.1), lit ? '#5c9cdc' : '#8cd0ff', { clip: al }); P.fill(E(ic[0], ic[1] + 1.1, 2.3, 1.9), lit ? '#c8f0ff' : '#e8fbff', { clip: al }); P.fill(E(ic[0], ic[1], 0.9, 1.3), '#0a1028', { clip: al });
      wash(P, f(S([[3, 55], [18, 53], [18, 58.2], [10, 58.4], [4, 60]])), '#30103a', { how: 'mul', a: lit ? 0.7 : 0.4, b: 0.5, clip: al }); if (!lit) { P.glow(ic[0], ic[1], 11, '#78c4ff', { a: 0.7 }); P.fill(E(ic[0], ic[1], 0.9, 1.2), '#16305c', { clip: al }); } P.fill(E(ic[0] + 1.3, ic[1] - 1, 0.7), '#ffffff', { clip: al });
      P.line(f([[2.8, 61.2], [7, 58.5], [12, 57], [19.4, 56.4]]), [0.7, 1.9, 1.3], '#14060e'); P.line(f([[17, 56.6], [21.4, 54.6]]), [1.3, 0.3], '#14060e'); P.line(f([[7, 62], [10.4, 62.5], [15, 61.2]]), [0.3, 0.6, 0.4], lit ? '#8a4450' : '#3a1020'); P.line(f([[5, 56.8], [10, 54.8], [17, 53.8]]), [0.3, 0.7, 0.3], lit ? '#a8686c' : '#34101e'); }
    // red ribbon, wound round where the tails are tied
    for (const [q, l] of [[[[88, 32], [94, 27], [97, 19]], 0.08], [[[40, 32], [34, 27], [31, 19]], -0.1]]) tube(P, T(q), [2.6, 3, 2.6], { ramp: RB, key: [0.4, -0.5, 0.8], lit: l, flat: 1, cast: [0, 1.4, 0.5], tex: (t, v) => (Math.abs(Math.abs(v + (t - 0.5) * 0.3) - 0.36) < 0.09 ? -0.34 : 0) });
    // the sides, pulled back to the ribbons; a long lock in front of each ear; the fringe, cut straight across
    for (const m of [-1, 1]) P.fur(P.form(T(S([[64, 10], [64 + m * 14, 12], [64 + m * 26, 19], [64 + m * 29, 27, 1], [64 + m * 23, 40], [64 + m * 10, 34]])), { ramp: HR, lit: m > 0 ? -0.08 : -0.2, cast: [0, 1, 0.3], rim: m < 0 ? ['#ff7048'] : false }), { ramp: HR, flow: (x, y) => m > 0 ? 0.42 : Math.PI - 0.3, len: 16, wide: 1.8, every: 2.4, tone: 0.26, clump: 0.2, mess: 0.04, rim: false });
    for (const m of [-1, 1]) lock(P, T([[64 + m * 17, 24], [64 + m * 22, 40], [64 + m * 22.8, 62], [64 + m * 20.6, 80], [64 + m * 21.6, 98]]), [2.4, 4.4, 4.8, 4.4, 2.6], { ramp: HR, l: m > 0 ? 0.52 : 0.24, side: [-m, 0.2], sheen: [[0.3, 0.12, 0.2]], seed: 31 + m, rag: 0.12, cast: [m > 0 ? -1.4 : 1.4, 1.6, 0.5], castc: '#1a0612', rim: m < 0 ? ['#ff7048', 1, 1] : ['#e8f6ff', -1, 0.7] });
    // (under it the hair lies whole; the locks come to points at their own lengths and part over the lit eye. Each: where it ends, how wide, how low, how far it leans, how light)
    P.fur(P.form(T(S([[64, 9], [74, 14], [82, 26], [85.6, 40], [84, 45], [64, 43], [44, 45], [42.4, 40], [46, 26], [54, 14]])), { ramp: HR, lit: -0.2, rim: false, edge: false, cast: [0.3, 4, 0.5], castc: '#1a0612' }), { ramp: HR, flow: (x, y) => 1.57 - (x - 63) * 0.012, len: 18, wide: 1.8, every: 2.6, tone: 0.24, rim: false, mess: 0.04, clump: 0.2 });
    for (const [x, wd, y1, ln, l] of [[43.6, 3.4, 62, -1, 0.2], [84.6, 3.2, 61, 1.4, 0.48], [49.4, 4.6, 55.6, -1.6, 0.26], [78.4, 4.8, 54.4, 2.4, 0.56], [63.6, 4, 57.4, 1.4, 0.36], [56.4, 5, 53.4, -0.6, 0.32], [70.2, 4.6, 53, 2.2, 0.5], [59.8, 2, 58.4, 0.8, 0.46], [74.6, 1.8, 56.6, 2.4, 0.62], [52.6, 1.7, 57, -1.4, 0.36]]) { const u = x - 64; lock(P, T([[64 + u * 0.16, 9.4 + Math.abs(u) * 0.05], [64 + u * 0.8, 23], [64 + u, 38], [64 + u + ln * 0.5, 47], [64 + u + ln * 1.6, y1]]), [1.4, wd * 0.8, wd, wd * 1.02, wd * 0.8, 0.15], { ramp: HR, l, side: [-1, 0.2], sheen: [[0.42, 0.08, 0.36]], seed: 40 + Math.round(x), rag: 0, edge: wd > 2.2 ? '#4a4264' : false, cast: [0.5, 2, 0.5], castc: '#1a0612' }); }
    // her ribbons: wound round the hair, the ends long and loose
    const strip = (q, W, o = {}) => ribbon(P, q, W, (t, v, x, y, i, j) => t > 0.93 && Math.abs(v) < (t - 0.93) * 12 ? null : 1 - Math.abs(v) < 0.16 ? '#2a0408' : P.ramp(RB.map(rgb), clamp(0.46 + (o.l || 0) - v * 0.2 + Math.sin(t * (o.f || 13) + (o.p || 0)) * 0.24), i, j, 0), Object.assign({ cast: [1, 1.4, 0.4], flat: 1 }, o));
    strip(T([[37, 26], [27, 37], [23, 50], [13, 60], [11, 76], [2, 88]]), [1, 2.4, 1.6, 2.7, 1.8, 2.8], { p: 1 }); strip(T([[37, 26], [31, 40], [30, 52], [24, 62], [24, 70]]), [1, 2.2, 1.6, 2.4, 2.2], { p: 3, l: -0.1 });
    strip(T([[92, 27], [98, 40], [97, 54], [102, 66], [99, 82], [103, 94]]), [1, 2.4, 1.6, 2.6, 1.8, 2.6], { l: 0.06 }); strip(T([[92, 27], [92, 40], [95, 50], [92.6, 60]]), [1, 2.1, 1.6, 2.4], { p: 2 });
    // white collar, red ribbon at the neck
    for (const m of [-1, 1]) P.form(T(S([[64 + m * 1, 95, 1], [64 + m * 7, 87.4], [64 + m * 13, 85, 1], [64 + m * 20, 90], [64 + m * 21, 95, 1], [64 + m * 12, 107, 1], [64 + m * 6, 101]])), { ramp: WT, puff: 0.36, lit: m > 0 ? -0.16 : -0.42, cast: [0, 2.4, 0.6], rim: m < 0 ? ['#ff7048'] : false, rw: 0.7 });
    strip(T([[64, 96], [60, 105], [61, 117], [57, 130]]), [1.4, 2.6, 2.2, 3], { l: -0.1 }); strip(T([[64, 96], [68, 105], [68, 114], [73, 124]]), [1.4, 2.6, 2.2, 3], { p: 2 }); P.form(T(G([[61.4, 93.6], [66.4, 93.8], [66, 98.4], [62, 98.2]])), { ramp: RB, rim: false, cast: [0, 1.4, 0.5] });
    // the shaft and its gold socket
    const sf = [[38.4, -12], [33.4, 40], [28.6, 90], [19, 190]], RBr = RB.map(rgb);
    ribbon(P, sf, [2.3, 2.5, 2.7, 3], (t, v, x, y, i, j) => { const wr = (y > 34 && y < 46) || (y > 100 && y < 112); if (v < -0.62) return '#a4ccf4'; if (v > 0.74) return '#e8582e'; if (wr) return P.ramp(RBr, clamp(0.5 - v * 0.34 + (Math.sin((y + v * 1.6) * 2.6) > 0.5 ? -0.3 : 0)), i, j, 0); return P.ramp(DRr, clamp(0.4 - v * 0.44 + (noise(v * 3 + 9, y / 9, 5) - 0.5) * 0.2), i, j, 0); }, { cast: [-2, 2, 0.4], out: 1 });
    P.fill(S([[35.6, -10], [38.4, -24, 1], [41.4, -10], [40.6, -4], [36, -4]]), '#0a0a1c', { out: 1 }); P.fill(S([[36.6, -10], [38.4, -21, 1], [40.4, -10], [40, -5], [36.8, -5]]), '#4478b4', { out: 1 }); P.line([[38.6, -20], [40, -10], [39.6, -5]], [0.2, 0.9, 0.9], '#d0eeff', { out: 1 });
    for (const [y0, y1, w] of [[-3, 11, 4.4], [-5.4, -2.2, 5.2], [9.6, 13, 4.8]]) tube(P, [[38.3 - (y0 + 9) * 0.1, y0], [38.3 - (y1 + 9) * 0.1, y1]], [w, w], { ramp: GD, key: [0.7, -0.2, 0.6], amb: 0.02, rim: ['#ff8a4a', -1, 0, 0.8], cast: [-0.6, 1.4, 0.5], flat: 1, out: 1, tex: (t, v, x, y) => (w === 4.4 && Math.abs(Math.abs(v - 0.05) + Math.abs(t - 0.5) * 1.2 - 0.42) < 0.1 ? -0.34 : 0) });
    // her hand on it, close by her cheek
    const HK = { ramp: SK, key: [0.75, -0.35, 0.56], amb: 0.08, pow: 0.92 };
    cloth([[8, 118], [20, 102], [32, 100], [44, 108], [48, 190], [4, 190]], (x, y) => 0.08 + step(12, 46, x) * 0.34 * (1 - step(110, 150, y))); P.line([[2, 184], [6, 124], [14, 106], [22, 101]], 1.1, '#ff7048'); P.form(S([[17, 101], [26, 97], [37, 98], [40, 103], [38, 108], [26, 107], [16, 108]]), { ramp: WT, lit: -0.14, cast: [0, 2, 0.5], rim: ['#ff7048'], rw: 0.7 });
    fist(P, q => turn(q, 0.2, 29, 88, 0.94), Object.assign({ mul: '#7a2c40', shade: '#2a0c18', edge: '#3a1020', rim: '#ff7048', nail: '#fff6ee', dark: [0.8, 0.6], drop: 0.07 }, HK));
    // ripe wheat in front of her, and one ear of it cut
    const ear = (x, y, a, n, k, o = {}) => { const dx = Math.sin(a), dy = -Math.cos(a), at = (u, v) => [x + dx * u - dy * v, y + dy * u + dx * v], gr = 3.7 * k; for (let i = 1; i < n; i += 2) for (const m of [-1, 1]) P.line([at(i * gr, m * 1.6 * k), at(i * gr + 9 * k, m * 3.4 * k), at(i * gr + (13 + i) * k, m * (5.4 + (n - i) * 0.4) * k)], [0.6 * k, 0.4 * k, 0.15], o.dark ? '#6c2a0c' : m > 0 ? '#f0b040' : '#b06a1c', { fig: 1 });
      for (let i = n; i >= 0; i--) { const u = i * gr, w = k * (1 - i / n * 0.3); for (const m of i === n ? [0] : [-1, 1, 0]) P.form(S([[...at(u - 1.6 * w + (m ? 0 : 1.6), m * 0.8 * w), 1], at(u + 1.2 * w, m * 3 * w + (m ? 0 : 1.5 * w)), at(u + 4.4 * w, m * 3.3 * w + (m ? m * 0.6 : 1.3 * w)), [...at(u + 7.6 * w, m * 2.7 * w), 1], at(u + 4.4 * w, m * 1.1 * w - (m ? 0 : 1.3 * w)), at(u + 1 * w, m * 0.3 * w - (m ? 0 : 1.5 * w))]), { ramp: GD, lit: (o.lit || 0) + (m ? 0 : 0.06), rim: false, edge: '#2c0f06' }); } };
    const stalk = (x0, x, y, a, n, k, o) => { P.line([[x0, 184], [(x0 + x) / 2 + 1, (170 + y) / 2], [x, y]], [2 * k, 1.5 * k], o && o.dark ? '#4a1a0a' : '#a8641c', { fig: 1 }); ear(x, y, a, n, k, o); };
    for (const q of [[-6, -4, 104, -0.1, 5, 1.1], [90, 88, 110, -0.24, 5, 1.05], [116, 118, 118, 0.1, 5, 1.1]]) stalk(...q, { dark: 1, lit: -0.34 });
    for (const q of [[2, 6, 108, 0.16, 5, 1.4], [104, 104, 112, 0.1, 5, 1.4]]) stalk(...q);
    P.line([[118, 98.6], [110, 96], [104, 95]], [1.8, 1.6], '#e0a038', { fig: 1 }); ear(104, 95, -1.3, 5, 1.1); P.glow(119, 97.6, 13, '#c8ecff', { a: 0.9 }); P.line([[110, 102], [119.4, 97.4], [130, 92]], [0.2, 1.3, 0.2], '#ffffff', { out: 1 });
  });

  // ---------------------------------------------------------------- LEAF 3, THE STORM DRUMMER: the top of the beat. He grins, his stick is on the drum, and the lightning is on it too
  scene('xDrummer', [33, 2, 98], P => {
    const HR = ['#0c2420', '#1e4840', '#4a7c70', '#8cb8a4', '#cce4d0', '#fbffee', '#ffffff'], SK = ['#1c0c0c', '#472018', '#884628', '#c88244', '#f6c07c', '#fff2c4'], GD = ['#22100a', '#5c3010', '#a86a1c', '#e8ac38', '#ffe08a', '#fffbdc'], CL = ['#04090a', '#08130f', '#10231e', '#1c3a32', '#30584c'], RD = ['#24060a', '#5c0c12', '#a01c18', '#e0402a', '#ff8c5c'], WD = ['#2a140c', '#5e3418', '#a06a34', '#dcaa64', '#ffe6ac'], RIM = '#54e6a0', CLr = CL.map(rgb);
    const T = q => turn(q, 0.07, 64, 60).map(p => [p[0] - 1, p[1] + 1, ...p.slice(2)]), KEY = [0.78, -0.4, 0.5], cx = 63, cy = 48, rr = 57, hit = [121, 40];
    // the storm: banks of green cloud, torn open where the bolt comes down
    P.back(['#020a0a', '#051614', '#0a2822', '#124034', '#1e6049', '#389068', '#74cc92', '#ccf8c0'], (x, y) => { const wx = x + (noise(x / 22, y / 22, 12) - 0.5) * 22, a = 1 - Math.abs(fbm(wx / 34 + 4, y / 20, 31) - 0.5) * 3.4, b = noise(x / 11, y / 8, 36) - 0.5, d = Math.hypot(x - hit[0], (y - 20) * 0.7); return clamp(0.12 + a * 0.24 + b * 0.16 + 0.42 / (1 + (d / 30) ** 2) - step(76, 120, y) * 0.24, 0, 0.94); });
    P.glow(118, 24, 70, '#d8ffa0', { a: 0.34 }); P.shade(0.45, '#02100c', 74, 52);
    P.light = { key: KEY, amb: 0.1, pow: 0.86, rim: [-0.85, -0.3], rc: [RIM, '#1c8058'], rw: 1 };
    // the gold hoop, a halo behind his head
    const on = (a, r = rr) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r], arc = []; for (let i = 0; i <= 40; i++) arc.push(on(-Math.PI - 0.7 + i / 40 * (Math.PI + 1.4)));
    tube(P, arc, [2.6, 2.6], { ramp: GD, key: KEY, amb: 0.14, cast: [-1, 2, 0.4], out: 1, tex: (t, v) => (Math.abs(v) < 0.14 ? -0.22 : 0) });
    // five drums on it. lit 0..1; each has a red shell, a gold rim with nails in it, and three commas painted on its skin
    const drum = (x, y, r, lit, rot) => { const SKN = lit ? ['#c8741c', '#f0a834', '#ffd868', '#fff2b4', '#ffffff'] : ['#1a1c18', '#3a3c30', '#686450', '#989070', '#c4bc94'], ink = lit ? '#e06a10' : '#201412';
      if (lit) P.glow(x, y, r * 2.7, '#ffd84a', { a: 0.75 * lit }); P.form(E(x, y, r + 2.2), { ramp: RD, puff: 0.5, rim: false, cast: [-1.4, 2, 0.5], out: 1 }); P.form(E(x, y, r), { ramp: GD, puff: 0.4, rim: false, out: 1, lit: lit * 0.12 }); P.fill(E(x, y, r * 0.83), '#22100a', { out: 1 });
      const F = P.form(E(x, y, r * 0.78), { ramp: SKN, puff: 0.16, rim: false, edge: false, lit: lit ? 0.3 : -0.04, out: 1, tex: (u, v) => (noise(u / 3, v / 3, 8) - 0.5) * 0.12 + (lit ? 0.2 - Math.hypot(u - x, v - y) / r * 0.4 : 0) });
      for (let i = 0; i < 3; i++) { const a = rot + i * Math.PI * 2 / 3, p = (b, q) => [x + Math.cos(a + b) * r * q, y + Math.sin(a + b) * r * q]; P.fill(E(...p(0, 0.32), r * 0.19), ink, { clip: F, out: 1 }); ribbon(P, [p(0, 0.34), p(0.5, 0.5), p(1.1, 0.57), p(1.8, 0.58)], [r * 0.18, r * 0.13, r * 0.07, 0.05], () => ink, { out: 1, clip: F }); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; P.fill(E(x + Math.cos(a) * r * 0.91, y + Math.sin(a) * r * 0.91, r * 0.05), '#fff0b0', { out: 1 }); } };
    drum(...on(-2.36), 12, 0, 0.4); drum(...on(-1.62), 12, 0, 1.2); drum(...on(-0.86), 12.6, 0.7, 2); drum(...on(3.2), 14, 0, 0.9);
    // the bolt
    const LC = [[3.4, '#c8700c'], [2.5, '#ffc238'], [1.7, '#fff2a8'], [1, '#ffffff']];
    P.glow(...hit, 60, '#ffe88a', { a: 0.75 }); drum(...hit, 15.4, 1, 0.2);
    bolt(P, [[142, -40], [130, -16], [137, 4], hit], 1.7, { seed: 6, rough: 0.3, forks: 6, reach: 24, taper: 0, grain: 4, cols: LC, out: 1 });

    // hair behind: a cloud blown back off his head
    const lk = (q, W, l, o = {}) => lock(P, T(q), W, Object.assign({ ramp: HR, l, side: [1, 0.24], seed: Math.round(q[1][0] * 3 + q[1][1]), rag: 0.06, fine: 0.7, sheen: [[0.36, 0.12, 0.22]], out: 1, cast: [-0.6, 2, 0.4], castc: '#08201c', edge: '#0c2420' }, o));
    P.fill(T(S([[42, 44], [36, 24], [46, 10], [64, 4], [84, 8], [93, 24], [87, 46], [64, 50]])), '#0e2a26');
    for (const [q, W, l] of [[[[46, 46], [34, 46], [24, 40], [18, 30], [21, 21]], [5, 7.4, 6, 3, 0.2], 0.2], [[[84, 46], [93, 44], [101, 36], [104, 26], [100, 18]], [4, 6.4, 5.4, 3, 0.2], 0.6], [[[46, 36], [32, 32], [24, 22], [25, 10], [33, 5]], [6, 9, 7.6, 4, 0.2], 0.24], [[[82, 34], [95, 27], [101, 15], [98, 5], [90, 2]], [5, 8, 6.6, 3.4, 0.2], 0.66], [[[52, 26], [40, 18], [36, 6], [41, -1], [48, -5]], [6, 9, 8, 4, 0.2], 0.32], [[[76, 24], [85, 14], [85, 2], [79, -5], [71, -6]], [6, 9, 7.6, 4, 0.2], 0.62], [[[64, 24], [60, 12], [58, 2], [63, -7], [70, -8]], [7, 9, 7.6, 3.6, 0.2], 0.5]]) lk(q, W, l, { rim: q[1][0] < 60 ? [RIM, -1, 1] : undefined });

    // shoulders, neck, a dark vest
    const SKF = { ramp: SK, key: KEY, amb: 0.06, pow: 0.9 };
    P.form(S([[64, 82], [82, 87], [102, 94], [122, 104], [136, 124], [140, 190], [-12, 190], [-8, 124], [6, 104], [26, 94], [46, 87]]), Object.assign({ puff: 0.5, creases: [[[[40, 96], [30, 110], [28, 126]], 2, 3], [[[88, 96], [98, 110], [100, 126]], 2, 3]] }, SKF));
    const nk = P.form(S([[44, 66], [84, 66], [85, 86], [92, 96], [64, 108], [36, 96], [43, 86]]), Object.assign({ rim: false, lit: -0.12, creases: [[[[78, 74], [74, 90], [67, 102]], 1.6, 3], [[[50, 74], [54, 90], [61, 102]], 1.6, 3]] }, SKF));
    P.fill(S([[34, 92], [46, 104], [62, 122], [66, 122], [82, 104], [94, 92], [108, 100], [112, 190], [16, 190], [20, 100]]), (x, y, i, j) => P.ramp(CLr, clamp(0.16 + step(40, 104, x) * 0.5 - step(110, 170, y) * 0.3 + Math.sin(x * 0.3 + y * 0.06) * 0.07), i, j, 0));
    const rope = (q, r) => tube(P, q, [r, r], { ramp: RD, key: KEY, amb: 0.08, cast: [-0.6, 2.4, 0.6], rim: [RIM, -0.8, 0.4, 0.6], tex: (t, v, x, y) => { const k = Math.sin(t * 74 + v * 2.2); return k > 0.72 ? -0.36 : k * 0.08; } });
    rope([[30, 88], [40, 99], [54, 108], [66, 110], [78, 107], [90, 98], [99, 88]], 5);

    // ---- the face, from a little below: the bolt lights one half
    for (const m of [-1, 1]) P.form(T(S([[64 + m * 20, 50], [64 + m * 25, 48], [64 + m * 26, 55], [64 + m * 23.6, 64], [64 + m * 20, 65]])), Object.assign({ lit: m < 0 ? -0.3 : 0, creases: [[T([[64 + m * 23.6, 51], [64 + m * 22, 57], [64 + m * 22.6, 62]]), 0.8, 2]] }, SKF));
    const FO = T(S([[64, 24], [78, 27], [85, 38], [85.4, 52], [85, 64], [82.6, 74], [77.4, 82.6], [70, 89.6], [64, 90.8], [58, 89.6], [50.6, 82.6], [45.4, 74], [43, 64], [42.6, 52], [43, 38], [50, 27]])), M = { h: '#fff4cc', l: '#fcc682', m: '#d98e4e', w: '#a8502c', s: '#432420', d: '#1a1816', k: '#120a0c' };
    wash(P, FO.map(p => [p[0] - 2, p[1] + 6]), '#1a0c0c', { a: 0.8, b: 2, clip: nk });
    const fc = P.fill(FO, (x, y) => mix(rgb(M.m), rgb(M.l), step(58, 82, x))), w = (q, c, o) => wash(P, T(S(q)), c, Object.assign({ clip: fc }, o)), wm = (q, c, o) => { w(q, c, o); w(mir(q).reverse(), c, o); }, ln = (q, W, c, o) => P.line(T(q), W, c, Object.assign({ clip: fc }, o));
    // the dark half, with one lit patch on that cheek
    const SH = [[36, 18], [62, 20], [59, 34], [61, 44], [62.4, 52], [60, 60], [57.6, 65.6], [60.6, 69], [59.6, 71], [56, 67.6], [57, 61.6], [55, 59.6], [51.6, 60.4], [51.6, 63.6], [55, 67.6], [58, 72], [60.4, 77], [60, 82], [62.6, 86], [63, 96], [36, 96]];
    w(SH.map(p => [p[0] + 1, p[1]]), M.w, { a: 0.9, b: 1 }); w(SH, M.s, { a: 0.95, b: 0.5 }); w([[36, 20], [50, 26], [48, 50], [46, 60], [47, 72], [54, 86], [50, 96], [34, 90]], M.d, { a: 0.8, b: 2.6 });
    // planes: forehead, cheekbones, jaw
    w([[68, 28], [80, 32], [82, 42], [74, 44], [67, 40]], M.h, { a: 0.6, b: 2 }); w([[72, 59], [80, 56], [85, 58], [82, 65], [75, 65]], M.h, { a: 0.85, b: 1.2 }); w([[80, 68], [87, 62], [86, 76], [78, 86], [74, 86], [79, 78]], M.w, { a: 0.6, b: 1.4 }); w([[67, 84], [73, 84], [72, 89], [66, 90]], M.h, { a: 0.55, b: 1 });
    w([[70, 24], [84, 28], [90, 44], [88, 74], [80, 86], [75, 80], [80, 68], [76, 50]], '#fff0b8', { a: 0.42, b: 2.4 }); w([[84, 40], [88, 40], [87, 76], [80, 84], [83.4, 74], [83, 62]], '#fffbe0', { a: 0.95, b: 0.7 });
    wm([[67, 48], [73, 46.4], [82, 47], [83, 54], [77, 57.6], [69.4, 56.4]], M.w, { a: 0.75, b: 0.9 }); w([[45, 47], [55, 46.4], [61, 48], [58.6, 56.4], [51, 57.6], [45, 54]], M.d, { a: 0.7, b: 0.9 });
    // frown between the brows, nose from below
    ln([[62.4, 45], [62, 48.6]], [0.3, 0.7], M.d); ln([[66.4, 44.6], [66, 48.4]], [0.3, 0.7], M.w); w([[64, 47], [66.4, 48], [67, 56], [68, 62], [66.4, 64.4], [64, 63], [63.6, 55]], M.h, { a: 0.9, b: 0.4 }); w([[67.4, 55], [70, 61], [72, 65.6], [70, 67], [68.6, 63]], M.w, { a: 0.6, b: 0.5 });
    P.fill(T(S([[57.4, 65], [60, 66.2], [64, 67.4], [68.6, 66.2], [71.6, 64.6], [71, 67.4], [67.6, 67.8], [64, 69], [60, 67.8], [57.6, 67.4]])), M.s, { clip: fc }); w([[69, 60.6], [71.6, 62.6], [71.4, 64.6], [69, 64.6]], M.h, { a: 0.6, b: 0.4 });
    for (const x of [60.6, 68]) P.fill(T(E(x, 66.9, 1.7, 0.75)), M.k, { clip: fc });
    // the grin: creases first, then the dark of the mouth, teeth, lips
    ln([[72, 65], [76.6, 67.6], [80, 72], [79.6, 76]], [0.4, 1.1, 1, 0.3], '#8a3c22'); ln([[56, 65], [51.4, 67.6], [48, 72], [48.4, 76]], [0.4, 1.1, 1, 0.3], M.k);
    const mo = P.fill(T(S([[51.6, 70.4, 1], [57, 72], [64, 72.8], [71, 71.6], [78, 68.4, 1], [76, 74.6], [71, 79.4], [64, 81], [57.8, 79.6], [53.4, 75.6]])), '#26080c', { clip: fc });
    P.fill(T(S([[52.6, 71, 1], [57, 72.4], [64, 73.2], [71, 72], [77, 69, 1], [75.4, 73.2], [70.6, 75.6], [64, 76.6], [57.8, 75.8], [54.4, 73.8]])), (x, y) => x < 60.6 ? '#77725e' : '#fffbe6', { clip: mo }); P.fill(T(S([[58, 82], [60.4, 79.2], [65, 78.4], [70, 79], [72, 82], [65, 84]])), (x, y) => x < 60.6 ? '#4a1214' : '#a8342c', { clip: mo });
    for (const [x, y] of [[60.8, 75.6], [64.6, 76], [68.2, 75.6], [71.4, 74.6]]) ln([[x, 72.6], [x - 0.2, y]], [0.16, 0.36], x < 61 ? '#3e382e' : '#d8b888', { clip: mo });
    ln([[50.8, 69.6], [57, 71.8], [64, 72.7], [71, 71.4], [79, 67.4]], [0.5, 0.9, 0.9, 0.9, 0.5], '#30100e'); w([[56, 82], [64, 83.6], [72, 82], [68, 85], [60, 85]], M.w, { a: 0.7, b: 0.5 }); w([[64, 82.4], [71, 81.2], [70, 83], [65, 83.8]], M.h, { a: 0.5, b: 0.3 });
    // eyes: narrowed by the grin, bright
    for (const m of [1, -1]) { const f = q => T(q.map(p => [64 + m * p[0], ...p.slice(1)])), lit = m > 0, sh = f(S([[4.6, 54.4, 1], [8.4, 51.6], [13, 50.4], [17.4, 50.8, 1], [14.4, 53.8], [9.6, 55]])), k = P.fill(sh, lit ? '#fff6dc' : '#7a7c68', { clip: fc }), c = f([[11, 52.6]])[0]; if (!k) continue;
      P.fill(E(...c, 2.6, 2.7), '#4a2408', { clip: k }); P.fill(E(...c, 2.1, 2.2), lit ? '#f0a020' : '#ffc040', { clip: k }); P.fill(E(c[0], c[1] + 0.8, 1.5, 1), '#fff0a0', { clip: k }); P.fill(E(...c, 0.8, 1), '#1c0806', { clip: k }); P.fill(E(c[0] + 1, c[1] - 0.8, 0.6), '#ffffff', { clip: k }); if (!lit) P.glow(...c, 7, '#ffc040', { a: 0.4 });
      P.line(f([[4, 55], [8.4, 51.5], [13, 50.1], [18.6, 50.4]]), [0.6, 1.7, 1.6, 0.4], M.k); P.line(f([[6, 55.4], [10, 55.6], [15, 54]]), [0.3, 0.9, 0.4], lit ? '#6a2c1c' : M.k); P.line(f([[16, 52.6], [20, 51.4]]), [0.6, 0.2], lit ? '#a8502c' : M.k); }
    // red paint under one eye
    P.fill(T(S([[67.4, 57.4, 1], [73, 58.8], [79, 57.6], [87, 52, 1], [84, 59.6], [79, 63.4], [76.4, 69, 1], [74.6, 62.6], [71, 60.6]])), (x, y) => x + y * 0.4 > 103 ? '#a81c16' : '#e0301e', { clip: fc }); w([[82, 52], [88, 50], [86, 60], [81, 62]], '#ff7a48', { a: 0.4, b: 0.7 });
    // white brows, thrown up at the ends
    for (const m of [1, -1]) { const l = m > 0 ? 0.74 : 0.36; lock(P, T([[64 + m * 3.6, 49], [64 + m * 8, 46.4], [64 + m * 14, 43.4], [64 + m * 20, 41.4], [64 + m * 26, 36]]), [1.4, 2.3, 2.2, 1.6, 0.1], { ramp: HR, l, side: [m, 0.2], seed: 3 + m, rag: 0.1, cast: [-0.3, 1.2, 0.6], castc: '#2c1410', edge: '#0c2420' }); }
    ln([[43.4, 62], [45.8, 74], [51, 82.8], [58, 89.6]], [0.3, 1.2, 1.2, 0.3], RIM);
    // hair in front: it springs from the brow in thin roots, and goes up and back
    for (const [q, W, l] of [[[[43.6, 52], [42, 44], [36, 35], [27, 31]], [0.3, 2.6, 3.2, 0.1], 0.2], [[[85, 52], [87, 43], [93, 35], [103, 32]], [0.3, 2.6, 3, 0.1], 0.66], [[[46, 41], [42, 32], [34, 23], [25, 20]], [0.3, 4.4, 4.8, 0.1], 0.24], [[[83, 41], [87, 32], [95, 23], [104, 19]], [0.3, 4.4, 4.8, 0.1], 0.72],
      [[[68, 35], [70, 24], [73, 12], [80, 4], [88, 3]], [0.3, 4, 5.4, 2.8, 0.1], 0.56], [[[72, 34], [75, 23], [82, 12], [82, 2], [76, -3]], [0.3, 4.6, 6, 3.4, 0.1], 0.62], [[[57, 34], [53, 23], [45, 13], [44, 3], [50, -2]], [0.3, 4.6, 6, 3.4, 0.1], 0.32], [[[50, 36], [46, 26], [38, 16], [30, 13], [24, 17]], [0.3, 4.6, 6, 3, 0.1], 0.28], [[[78.6, 36], [83, 26], [91, 15], [99, 11], [105, 14]], [0.3, 4.6, 6, 3, 0.1], 0.72], [[[64.6, 39.6], [64, 27], [60, 14], [62, 4], [70, 0]], [0.3, 5.4, 6.6, 4, 0.1], 0.48]]) lk(q, W, l, { rim: q[0][0] < 50 ? [RIM, -1, 0.8] : undefined, sheen: [[0.42, 0.12, 0.26]], out: 1 });

    // ---- his arms, wrapped at the wrist, and the two sticks
    const HK = Object.assign({ mul: '#a05c40', shade: '#1a0c0c', edge: '#2c1210', rim: RIM, nail: '#fff2c4', drop: 0.03 }, SKF, { ramp: ['#472018', '#884628', '#c07a40', '#e8a862', '#fcd49a', '#fff6d4'], amb: 0.22 });
    for (const [x, y, an, m, to] of [[17, 86, -0.36, 1, 46], [106, 87, 0.33, -1, 47]]) { const k = 1.14, at = q => q.map(p => { const u = (p[0] - 30) * m * k, v = (p[1] - 88) * k, c = Math.cos(an), s = Math.sin(an); return [x + u * c - v * s, y + u * s + v * c, ...p.slice(2)]; }), a = at([[30, 88 - to]])[0], b = at([[30, 112]])[0];
      tube(P, at([[31, 98], [32, 122], [28, 170]]), [9, 11, 17], Object.assign({ cast: [-1, 2, 0.5], rim: [RIM, -1, 0, 0.8] }, SKF)); tube(P, at([[30.6, 101], [31.4, 118]]), [9.6, 11], { ramp: ['#2c342c', '#66705c', '#a8ac8c', '#e8e4c0', '#fffff0'], key: KEY, amb: 0.08, flat: 1, rim: [RIM, -1, 0, 0.8], tex: (t, v) => (Math.sin(t * 18 + v * 1.2) > 0.84 ? -0.3 : 0) });
      tube(P, [b, at([[30, 88]])[0], a], [2.7, 2.7, 3.1], { ramp: WD, key: KEY, amb: 0.12, out: 1, rim: [RIM, -1, 0, 0.6], cast: [-1, 1.6, 0.4], tex: (t, v) => (noise(v * 2 + 7, t * 5, 6) - 0.5) * 0.2 });
      fist(P, at, Object.assign({}, HK, m > 0 ? { dark: [0.95, 0.3], amb: 0.12 } : { dark: [0, 0.9], rim: '#fff6cc' })); }
    // the beat: white where the stick meets the skin
    P.glow(119, 40, 13, '#fffbe0', { a: 1 }); bolt(P, [[119, 44], [104, 52], [96, 46]], 0.7, { seed: 9, rough: 0.3, forks: 2, reach: 10, cols: LC.slice(1), out: 1 }); bolt(P, [[122, 46], [136, 58], [141, 72]], 0.8, { seed: 17, rough: 0.3, forks: 3, reach: 12, cols: LC.slice(1), out: 1 });
    P.sparks(22, ['#ffe08c', '#fff6c0', '#ffc040'], { seed: 12, box: [92, 14, 146, 80], front: 1, len: 2.4 });
  });
})();
