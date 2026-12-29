'use strict';
// THE CUT INTO THE SUNSET (2026-12-27, docs/plan/89-pair-moves-storm.md, "All of Us, third version"). The user: "i liked the slice into the sunset from
// before. i want it to be even more intense". What the knight's blow does to the country, seen from behind it: the blade lies across the land all the way to
// the sea, sinks into it, and leaves a line. The line opens from here to the edge of the world. The night over it was one sheet, and it comes apart and folds
// away to both sides of the sun that was behind it. Then the sea runs down the cut, and the cut is a river of light from the sun to where they stand.
//   One place: country() is its shape, once, with its colours by night and at sunset. Everything else is laid over that.
//   e is seconds since the cut. A point of the line is known by its d, how many pixels below the horizon it is: 133 at the knight's hands, 0 at the horizon.
// OFS.overBack (js/team-end.js) puts it together.

const OFD = {
  vx: 478, vy: 128, sx: 255, sy: 261, UP: 78, W: AW + 16, SKY: 0.8,          // SKY: how far to the left the cut in the sky leans, for each pixel up
  lineX(d) { return this.vx - 1.6767 * d; },
  // when the cut gets to the place d pixels under the horizon: at one speed along the ground, so it looks slower and slower
  reach(d) { return this.GO + 0.44 * clamp((Math.max(5, d) ** -0.6 - 0.0531) / 0.3275, 0, 1); }, GO: 0.24, FAR: 0.68,
  // when the sea gets there, coming the other way
  SEA0: 1.75, SEA1: 3.05, sea(d) { return this.SEA0 + (this.SEA1 - this.SEA0) * clamp(d / 133, 0, 1) ** 0.62; },
  kept(name, f) { return ofuKept[name] || (ofuKept[name] = f.call(this)); },

  // ---------------------------------------------------------------- the country: sea, headlands, hills, woods, rivers
  Y0: 92,          // (its pictures start at this row: the headlands stand up over the horizon)
  shape() {
    return this.kept('ofdShape', () => {
      const W = this.W, H = AH + 8 - this.Y0, K = new Uint8Array(W * H), V = new Float32Array(W * H), hz = this.vy - this.Y0, top = new Int16Array(W).fill(hz);
      const hill = (X, z) => Duo.fbm(X * 0.021 + 4, z * 0.03 + 9) + 0.35 * Duo.nz(X * 0.06 + 31, z * 0.085);
      for (let x = 0; x < W; x++) { const X = x - 8, l = clamp((214 - X) / 200, 0, 1), r = clamp((X - 566) / 80, 0, 1), h = l ** 0.7 * (7 + 23 * Duo.nz(X * 0.017 + 3, 1.5) + 7 * Duo.nz(X * 0.06, 4.5) + 2 * Duo.nz(X * 0.2, 6)) + r ** 0.8 * (4 + 14 * Duo.nz(X * 0.03 + 8, 2.5) + 4 * Duo.nz(X * 0.11, 9)); if (h > 1.5) top[x] = Math.round(hz - h); }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, X0 = x - 8, d = y - hz + 1.2; if (y < top[x]) continue;
        if (y < hz) { const e = y - top[x], g = Duo.nz(X0 * 0.09 - y * 0.12, y * 0.13); K[i] = 1; V[i] = e < 1 ? 1 : 0.1 + 0.42 * g + 0.018 * e; continue; }
        const z = 9400 / d, X = (X0 - this.vx) * z / 210, coast = 13 + 15 * Duo.fbm(X0 * 0.0125 + 2, 3.3) + 5 * Duo.nz(X0 * 0.05, 8) - 16 * clamp((214 - X0) / 150, 0, 1) - 15 * clamp((X0 - 580) / 60, 0, 1);
        if (d < coast) { K[i] = 2; V[i] = Duo.nz(X0 * 0.035, d * 1.3) * 0.6 + Duo.nz(X0 * 0.12 + 9, d * 2.6) * 0.4; if (coast - d < 1 && Duo.nz(X0 * 0.22, 5) > 0.35) { K[i] = 3; V[i] = 1; } continue; }
        const rv = Math.abs(X + 95 + 70 * Math.sin(z * 0.021) + 30 * Math.sin(z * 0.05 + 1)) - 2.6 - 2 * Math.sin(z * 0.04), rv2 = Math.abs(X - 150 - 60 * Math.sin(z * 0.017 + 2)) - 2.2; if (rv < 0 || rv2 < 0) { K[i] = 3; V[i] = 0.25 + 0.6 * Duo.nz(X * 0.2, z * 0.5); continue; }
        // a hill is dark on the side we see. The light is behind it, so what shines is where it stops and falls away
        const a = hill(X, z), b = hill(X, z + 5 + d * 0.02), dz = (a - b), n = Duo.fbm(X * 0.03 + 60, z * 0.04), wood = n > 0.56 && d > 5;
        if (wood) { const tw = Duo.nz(X0 * 0.38, y * 0.55), nu = Duo.fbm((X0 - this.vx) * (9400 / (d - 1.6)) / 210 * 0.03 + 60, 9400 / (d - 1.6) * 0.04); K[i] = 5; V[i] = nu <= 0.56 ? 1 : tw > 0.72 ? 0.66 : 0.12 + 0.36 * tw; continue; }
        const fz = Math.floor((z + 7 * Math.sin(X * 0.05)) / 13), fw = 16 + 15 * hash2(fz, 3, 3397), fx = Math.floor((X + 30 * hash2(fz, 1, 3397) + z * 0.12) / fw), farm = d < 74 && Duo.fbm(X * 0.017 + 9, z * 0.02) > 0.48 ? 0.2 * hash2(fx, fz, 3395) - 0.08 : 0;
        K[i] = 4; V[i] = clamp(0.3 + (0.7 + 2.9 * clamp((d - 12) / 74, 0, 1)) * dz + 0.13 * (Duo.nz(X0 * 0.3, y * 0.7) - 0.5) + farm * clamp((d - 30) / 40, 0, 1) + 0.3 * Math.exp(-(d - coast) / 15), 0, 1);
      }
      return { K, V, W, H, top };
    });
  },
  paint(name, R) {
    return this.kept(name, () => {
      const { K, V, W, H } = this.shape(), P = R.map(r => r && Duo.ramp(r)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer), hz = this.vy - this.Y0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, k = K[i]; if (!k) continue; const C = P[k], n = C.length; let v = V[i] * n; if (k !== 1) v += (bayer(x, y) - 0.5) * 0.7; if (name === 'ofdDay' && k !== 2) { const dx = x - 8 - this.vx, dy = y - hz; v += 1.3 * Math.exp(-(dx * dx) / 26000 - dy / 60) - 0.9 * clamp(dy / 230, 0, 1); } if (name === 'ofdDay' && k === 2) { const dx = Math.abs(x - 8 - this.vx); v = v * 0.55 + 2.6 * Math.exp(-dx / 120) + 0.4 - 0.05 * (y - hz); } D[i] = C[clamp(Math.floor(v), 0, n - 1)]; }
      g.putImageData(im, 0, 0); return { c, D };
    });
  },
  dark() { return this.paint('ofdNight', [null, ['#080b1a', '#0d1226', '#141b34', '#1e2848', '#38487a'], ['#0b1530', '#10203f', '#182d54', '#25406e', '#40629a'], ['#1c3058', '#34508a', '#5c7cb8', '#a0bce4'], ['#060b13', '#0a131c', '#0f1d26', '#162a30', '#213a3e', '#33524e'], ['#04080e', '#071017', '#0c1a1f', '#14282c', '#24403e']]); },
  day() { return this.paint('ofdDay', [null, ['#3c1430', '#561c36', '#7a2a3a', '#a8443a', '#f0904a'], ['#6e1c3c', '#a02e3c', '#cc4c34', '#ea7830', '#f8a444', '#ffcc70'], ['#e07838', '#f8a448', '#ffc868', '#ffe6a0'], ['#1c0e20', '#2e1428', '#4a1e2c', '#74302e', '#a84e30', '#dc8038', '#ffbc5c'], ['#140a18', '#220e1e', '#381626', '#6a2a2a', '#e88c40']]); },
  // the land as the light has it now: everything beyond the front of it is in the sunset. It comes from the horizon, in t seconds
  lightT: [0.78, 2.0],
  land(T, e) {
    const [a, b] = this.lightT; if (e <= a) return this.dark().c; if (e >= b) return this.day().c; const M = this.mix || (this.mix = {}), k = Math.floor(T * 24); if (!M.c) { M.c = document.createElement('canvas'); M.c.width = this.W; M.c.height = AH + 8 - this.Y0; M.g = M.c.getContext('2d'); M.im = M.g.createImageData(M.c.width, M.c.height); M.D = new Uint32Array(M.im.data.buffer); }
    if (M.k !== k) {
      M.k = k; const W = this.W, H = M.c.height, N = this.dark().D, Y = this.day().D, hz = this.vy - this.Y0, u = clamp((e - a) / (b - a), 0, 1), fr = -14 + 300 * u ** 1.7, wide = 0.06 + 0.5 * (1 - u) * Math.min(1, u * 4);
      for (let y = 0; y < H; y++) { const d = Math.max(0, y - hz); for (let x = 0; x < W; x++) { const i = y * W + x; if (!Y[i]) { M.D[i] = 0; continue; } const v = (fr - d - Math.abs(x - 8 - this.vx) * wide + 26 * (Duo.nz(x * 0.045, y * 0.1) - 0.5)) / (8 + d * 0.22); M.D[i] = v > 1 || (v > 0 && bayer(x, y) < v) ? Y[i] : N[i]; } } M.g.putImageData(M.im, 0, 0);
    } return M.c;
  },

  // ---------------------------------------------------------------- the two skies
  // a roof of cloud going away to the same place the line does. How thick it is at (x, h over the horizon), and how much of that is toward the sun
  roof(x, h, sd, vx = this.vx) { const z = 4200 / (h + 1.6), X = (x - vx) * z / 210; const n = Duo.fbm(X * 0.03 + sd, z * 0.045 + sd * 0.7) * 0.72 + Duo.nz(X * 0.11 + sd, z * 0.15) * 0.28; if (h > 44) return n; const k = clamp((h - 12) / 32, 0, 1), b = Duo.fbm(x * 0.009 + sd, h * 0.1 + sd) * 0.8 + 0.09; return b + (n - b) * k; },
  sky(name, H, f) { return this.kept(name, () => { const W = this.W, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = f(x - 8, y - this.UP); g.putImageData(im, 0, 0); return c; }); },
  nightPx(x, y, S, M, C) {
    const h = this.vy - y, n = this.roof(x, h, 7), b = (bayer(x, y) - 0.5) * 0.6; if (n > 0.47) { const lit = n - this.roof(x + 3, h + 3 + h * 0.03, 7); return C[clamp(Math.floor((n - 0.47) * 13 + lit * 16 + 0.7 + b), 0, C.length - 1)]; }
    return ofuSkyPx(x, y + 74, clamp(1 - h / 250, 0, 1), S, M);
  },
  night() { return this.kept('ofdSkN', () => { const S = Duo.ramp(OFU_SKY), M = Duo.ramp(OFU_MILK), C = Duo.ramp(['#080c1e', '#0e142c', '#161e40', '#222d58', '#344476']); return this.sky('ofdSkN0', this.vy + this.UP + 2, (x, y) => this.nightPx(x, y, S, M, C)); }); },
  // half of the night, s: which side of the cut. Its edge is torn, and the light is already in it
  tear(h) { return this.vx - this.SKY * h + (h * 0.2 + 2) * (Duo.nz(h * 0.055 + 3, 4) - 0.5) + (h * 0.07) * (Duo.nz(h * 0.21, 9) - 0.5); },
  sheet(s) {
    return this.kept('ofdSh' + s, () => {
      const N = this.night(), W = N.width, H = N.height, src = new Uint32Array(N.getContext('2d').getImageData(0, 0, W, H).data.buffer), F = Duo.ramp(['#1e1030', '#3e1838', '#7a2838', '#c04c34', '#f08c40', '#ffcc78', '#fff0c0']);
      return this.sky('ofdSh0' + s, H, (x, y) => { const h = this.vy - y; if (h < 0) return 0; const d = s * (x + 0.5 - this.tear(h)); if (d < 0) return 0; const u = 1 + h * 0.012; if (d < 1.1 * u) return F[6]; if (d < 2.4 * u) return F[5]; const p = src[(y + this.UP) * W + x + 8], L = ((p & 255) + (p >> 8 & 255) + (p >> 16 & 255)) / 765, w = 1 - d / ((16 + h * 0.36) * (0.55 + 0.9 * Duo.nz(h * 0.07, 3 + s))); if (w > 0 && bayer(x, y + 200) < w * 1.2) return F[clamp(Math.floor(0.3 + 3.6 * w * w + 3.4 * L), 0, 5)]; return p; });
    });
  },
  // what was behind it
  dusk(name = 'ofdSkD', vx = this.vx, vy = this.vy, heaps = [[-30, 120, 118, 82, 5, [0.85, 0.3, 0.3]], [566, 670, 122, 58, 11, [-0.9, 0.15, 0.25]]]) {
    return this.kept(name, () => {
      const S = Duo.ramp(['#1a1440', '#2a1850', '#481e5c', '#742858', '#a4344e', '#d04c3a', '#ec7430', '#f89c3c', '#fcc058']), K = Duo.ramp(['#341640', '#5a1e4a', '#8c2c48', '#c44838', '#f07c38', '#ffb454', '#ffdc90']), c = this.sky(name + '0', vy + this.UP + 2, (x, y) => {
        const h = vy - y, dx = x - vx, u = clamp(h / 206, 0, 1), g = Math.exp(-Math.sqrt(dx * dx * 0.32 + h * h * 1.5) / 74), b = (bayer(x, y) - 0.5) * 0.8, base = 7.1 * (1 - u) ** 1.15 - 0.0042 * Math.abs(dx) + 3 * g;
        // long bars of cloud low down, then the roof of it over that, each with its under side lit
        const bar = Duo.fbm(x * 0.0085 + 3, h * 0.085 + 1) - 0.53 - 0.0016 * Math.max(0, h - 46); if (h < 92 && h > 5 && bar > 0) { const lo = Duo.fbm(x * 0.0085 + 3, (h - 4) * 0.085 + 1) - 0.53 - 0.0016 * Math.max(0, h - 50), lit = lo < 0 ? 1 : 0; return K[clamp(Math.floor(1.1 + lit * 2.8 + 2.5 * g - bar * 8 + b * 0.7), 0, 6)]; }
        if (h > 24) { const n = this.roof(x, h, 3, vx), m = n - 0.5 + 0.1 * Math.exp(-h / 40); if (m > 0) { const lit = n - this.roof(x + (vx - x) * 0.03, h * 0.955 - 1.5, 3, vx); return K[clamp(Math.floor(1.4 + lit * 34 - m * 5 + 2.4 * g + 1.3 * Math.exp(-h / 90) + b), 0, 6)]; } }
        if (u > 0.62 && hash2(x, y, 3621) < 0.007 * (u - 0.62) / 0.38) return 0xffffe4d8; return S[clamp(Math.floor(base + b), 0, 8)];
      });
      // two heaps of cloud standing at the ends of it, one side of each on fire
      const g = c.getContext('2d'); g.save(); g.translate(8, this.UP); const heap = (x0, x1, y0, h, sd, light) => { const B = []; for (let i = 0; i < 42; i++) { const u = hash2(i, 1, sd), k = hash2(i, 2, sd), pk = Math.sin(Math.PI * clamp(0.08 + 0.84 * u, 0, 1)) ** 0.8 * (0.55 + 0.45 * Duo.nz(u * 5, sd)); B.push([lerp(x0, x1, u), y0 - h * pk * k, (9 + 17 * hash2(i, 3, sd)) * (1.1 - 0.5 * k), 12 * (1 - k)]); } Duo.billow(g, B, ['#2c1440', '#4a1c4c', '#74284c', '#a83e44', '#e0703c', '#ffae58'], { light, rough: 0.32, seed: sd, lift: -0.14, line: 1, floor: y0 + 4 }); };
      const seen = Duo.seen; Duo.seen = () => [-8, -8, AW + 8, AH + 8]; try { for (const a of heaps) heap(...a); } finally { Duo.seen = seen; }
      // haze along the foot of it all
      const im = g.getImageData(0, 0, c.width, c.height), D = new Uint32Array(im.data.buffer), Z = Duo.ramp(['#c84438', '#ec7434', '#fca448', '#ffcc68']); for (let y = 0; y < c.height; y++) { const h = vy + this.UP - y; if (h > 26) continue; for (let x = 0; x < c.width; x++) { const v = (1 - h / 24) * (0.5 + 0.9 * Math.exp(-Math.abs(x - 8 - vx) / 170)) + 0.3 * (Duo.nz(x * 0.02, h * 0.3) - 0.5); if (v > 0.2 + 0.7 * bayer(x, y)) D[y * c.width + x] = Z[clamp(Math.floor(v * 3.6 - 0.4), 0, 3)]; } } g.putImageData(im, 0, 0); g.restore(); return c;
    });
  },
  sun() { return this.kept('ofdSun', () => { const S = Duo.ramp(['#f08c34', '#f8ac44', '#fcc458', '#ffdc80']), c = document.createElement('canvas'); c.width = c.height = 110; const g = c.getContext('2d'), im = g.createImageData(110, 110), D = new Uint32Array(im.data.buffer); for (let y = 0; y < 110; y++) for (let x = 0; x < 110; x++) { const d = Math.hypot(x - 54.5, y - 54.5); if (d > 43) continue; D[y * 110 + x] = S[d > 41.6 ? 0 : d > 38 ? 1 : d > 27 + 5 * bayer(x, y) ? 2 : 3]; } g.putImageData(im, 0, 0); return c; }); },
  // the sun going down behind it, with a few bars of cloud across it
  ball(q, T, e) { const y = this.vy - 13 + 9 * clamp(e / 4, 0, 1), c = this.sun(); q.drawImage(c, this.vx - 55, Math.round(y) - 55); [[-19, 46, 22, 1.5], [1, 118, -12, 2.2]].forEach(([dy, w, dx, h], i) => { const x = this.vx + dx + (i % 2 ? -1 : 1) * e * 1.6, Y = Math.round(y + dy); Duo.poly(q, [[x - w / 2, Y], [x - w * 0.18, Y - h], [x + w * 0.24, Y - h * 0.7], [x + w / 2, Y + 0.5], [x + w * 0.16, Y + h], [x - w * 0.28, Y + h]], i ? '#b83c36' : '#e0703c'); }); void T; },
  // How far each half of the night has gone, h over the horizon: a crack of light, a gap, and then all the way off, the top of it first
  gap(e, h) { if (e < 0) return 0; const t = e - this.FAR, a = t < 0 ? 0 : easeOut(clamp(t / 0.16, 0, 1)), b = clamp((t - 0.14) / 1.15, 0, 1); return 0.6 + h * 0.006 + a * (5 + 0.09 * h) + 700 * b ** 2.5 + h * 1.5 * b * b; },
  halves(q, e) {
    if (e > this.FAR + 1.3) return; const A = this.sheet(-1), B = this.sheet(1), W = this.W, H = A.height;
    for (let r = 0; r < H;) { const h = Math.max(0, H - 2 - r), n = h > 90 ? 2 : 1, s = Math.round(this.gap(e, h)); if (s < W) { q.drawImage(A, 0, r, W, n, -8 - s, r - this.UP, W, n); q.drawImage(B, 0, r, W, n, -8 + s, r - this.UP, W, n); } r += n; }
  },
  glint(q, T, k) {          // the sun on the sea, under it
    for (let i = 0; i < 46; i++) { const f = Math.floor(T * 7 + i * 0.37), d = 1.5 + 21 * hash2(i, 1, 3631), w = (4 + d * 1.5) * (0.5 + 0.8 * hash2(i, f, 3633)), x = this.vx + (hash2(i, f, 3635) - 0.5) * (22 + d * 4.4), v = hash2(i, f, 3637); if (v > k || !this.isSea(x, this.vy + d)) continue; Duo.rect(q, x - w / 2, this.vy + d, w, 1, v < 0.3 ? '#fff0b8' : '#ffc860'); }
  },
  isSea(x, y) { const S = this.shape(), i = (Math.round(y) - this.Y0) * S.W + Math.round(x) + 8; return S.K[i] === 2; },

  // ---------------------------------------------------------------- the line, and the land opening along it
  // half as wide as the gap is at d. k: how far it's open
  half(d, k) { if (d > 136) return 0; const end = clamp((137 - d) / 46, 0, 1) ** 0.8; return k * d * 0.27 * end * (0.82 + 0.3 * Duo.nz(900 / (d + 3) * 0.5, 6)) + (k > 0 && d < 40 ? 0.7 : 0); },
  open(e, d) { if (e < 0) return 0; const a = e - this.reach(d); return 0.13 * easeOut(clamp(e / 0.16, 0, 1)) + (a < 0 ? 0 : 0.87 * easeOut(clamp(a / 0.3, 0, 1))); },
  wall(y, s) { const d = y - this.vy; return 3 * (Duo.nz(1400 / (d + 6), 3 + s * 7) - 0.5) * Math.min(1, d / 24); },
  // both halves of the land, each pushed off its own way. c: a picture of the land
  split(q, c, e) {
    const W = this.W, y1 = this.sy + 5, hz = this.vy - this.Y0; q.drawImage(c, 0, 0, W, hz, -8, this.Y0, W, hz); q.drawImage(c, 0, y1 - this.Y0, W, c.height - y1 + this.Y0, -8, y1, W, c.height - y1 + this.Y0);
    for (let y = this.vy; y < y1; y++) { const d = y - this.vy + 0.5, x = this.lineX(d) + 8, h = this.half(d, this.open(e, d)), r = y - this.Y0; if (h < 0.5) { q.drawImage(c, 0, r, W, 1, -8, y, W, 1); continue; } const a = Math.round(h + this.wall(y, 0)), b = Math.round(h + this.wall(y, 1)), X = Math.round(x); q.drawImage(c, 0, r, X, 1, -8 - a, y, X, 1); q.drawImage(c, X, r, W - X, 1, X - 8 + b, y, W - X, 1); }
  },
  // what is down in it: its far wall, the fire at the bottom, and then the sea coming in
  deep(q, T, e) {
    const F = Duo.ramp(OFU_R.fire), RK = Duo.ramp(['#0c0610', '#1c0c14', '#34141a', '#5c2420', '#94442a']), S = Duo.ramp(['#4c1a34', '#8c2c38', '#cc5230', '#f08434', '#ffb850', '#fff0c0']), { vx, vy } = this, x0 = this.lineX(133) - 46, dim = clamp((e - 1) / 1.6, 0, 1);
    Duo.cel(q, 'ofdDeep', T, 20, x0, vy, vx - x0 + 14, 140, (x, y, t) => {
      const d = y - vy + 0.5, te = t - T + e, h = this.half(d, this.open(te, d)); if (h < 0.4) return 0; const u = (x + 0.5 - this.lineX(d)) / (h + 3); if (u < -1.2 || u > 1.2) return 0; const z = 900 / (d + 2), wet = te - this.sea(d);
      // the near side of it hangs over; the far wall is what we see down to the bottom
      const bed = -0.12 + 0.14 * (Duo.nz(z * 1.7, 5) - 0.5); if (u < bed && d > 9) { const s = (bed - u) / (1 + bed), st = Duo.nz(z * 2.4 + 3, s * 5) * 0.6 + Duo.nz(z * 7, s * 13) * 0.4, warm = (1 - s) * (1.8 - dim); if (wet > 0.05 && s < 0.34) return S[clamp(Math.floor(1.2 + 3 * st), 0, 4)]; return RK[clamp(Math.floor(s * 2 + st * 1.8 + warm * 1.1 - 0.7 + (s > 0.93 ? 1.4 : 0) + (bayer(x, y) - 0.5) * 0.5), 0, 4)]; }
      if (wet > 0) { if (wet < 0.035 + 0.05 * Duo.nz(x * 0.2, t * 9)) return S[5]; const r = Duo.nz(z * 3 + t * 5, u * 3 + 9) * 0.6 + Duo.nz(z * 9 + t * 11, u * 6) * 0.4; const cr = Math.sin(z * 2.6 + t * 7 + 2.4 * Duo.nz(z * 1.1, u * 2 + 5)), sun = 1 - Math.min(1, Math.abs(u - 0.12) * 1.5); if (u > 0.9 && r > 0.44) return S[4]; return S[clamp(Math.floor(0.5 + r * 3.1 + 1.5 * sun + (cr > 0.72 ? 1.3 : cr < -0.6 ? -0.8 : 0) + Math.max(0, 0.22 - wet) * 6 + (bayer(x, y) - 0.5) * 0.5), 0, 5)]; }
      const n = Duo.nz(x * 0.07 + 3, y * 0.06 + t * 3.2) * 0.6 + Duo.nz(x * 0.17, y * 0.14 + t * 6) * 0.4; return F[clamp(Math.floor(2.4 + n * 3.8 - Math.abs(u - 0.4) * 1.4 - dim * 1.9), 0, 6)];
    }, { ph: 0.5 });
  },
  // the line itself, before anything has opened: u how far along it has got. A crack, wide where it's near and where the land gave, and next to nothing between
  thread(q, u, w = 1) { if (u <= 0) return; const x1 = lerp(this.sx, this.vx, u), y1 = lerp(this.sy, this.vy, u), n = Math.round(Math.abs(x1 - this.sx)), L = []; for (let i = 0; i <= n; i++) { const k = i / Math.max(1, n), s = 1 - k * u, b = Duo.nz(i * 0.075, 3), g = (0.4 + 7.5 * s ** 1.4) * w, a = g * b * b * (0.5 + Duo.nz(i * 0.3, 11)), c = g * b * b * (0.5 + Duo.nz(i * 0.27, 23)); L.push([Math.round(lerp(this.sx, x1, k)), Math.round(lerp(this.sy, y1, k)), Math.round(a), Math.round(c), b]); }
    for (const [x, y, a, c] of L) Duo.rect(q, x, y - a - 1, 1, a + c + 3, '#5a1a12'); for (const [x, y, a, c] of L) Duo.rect(q, x, y - a, 1, a + c + 1, '#f0742a'); for (const [x, y, a, c, b] of L) { if (a + c > 1) Duo.rect(q, x, y - (a >> 1), 1, (a >> 1) + (c >> 1) + 1, '#ffc060'); if (b > 0.42) Duo.rect(q, x, y, 1, 1, '#fff6d8'); } },
  // what's burning down there, on the country either side of it: k how strong
  lit(q, T, k) {
    if (k <= 0.02) return; const S = this.shape(), F = Duo.ramp(['#2a1418', '#54201a', '#8c361a', '#cc601e', '#ffa044']), { vx, vy, sx, sy, Y0 } = this, x0 = sx - 84; Duo.cel(q, 'ofdLit', T, 15, x0, vy + 3, vx - x0 + 10, sy - vy + 4, (x, y, t) => { const d = y - vy + 0.5, a = Math.abs(x + 0.5 - this.lineX(d)) / (d * 0.5 + 2.5); if (a >= 1) return 0; const j = (y - Y0) * S.W + x + 8, v = (1 - a) ** 1.4 * k * (0.3 + 1.25 * S.V[j]) + 0.3 * (Duo.nz(x * 0.13, y * 0.26 + t * 1.7) - 0.5) * (1 - a); return v < 0.12 + 0.3 * bayer(x, y) ? 0 : F[clamp(Math.floor(v * 5.4 - 0.5), 0, 4)]; });
  },
  // the cut has got to the edge of the world, and what was behind it runs out along the water both ways. g: seconds since
  brim(q, g) {
    if (g <= 0 || g > 0.62) return; const { vx, vy } = this, L = 150 * easeOut(clamp(g / 0.3, 0, 1)), k = 1 - smooth(clamp((g - 0.22) / 0.4, 0, 1)); for (let x = -Math.round(L); x <= L; x++) { const u = 1 - Math.abs(x) / Math.max(1, L), z = u * k * (0.1 + 1.5 * Duo.nz(x * 0.07, 3 + Math.floor(g * 14) * 0.15)); if (z < 0.24 + 0.24 * (1 - u)) continue; const h = 1 + Math.round(4.6 * z * u * u); Duo.rect(q, vx + x, vy - (h >> 1) - 1, 1, h, z > 0.5 ? '#fff4cc' : z > 0.3 ? '#ffc460' : '#e8763a'); }
    for (let i = 0; i < 44; i++) { const h = j => hash2(i, j, 3639), s = i % 2 ? 1 : -1, d = 1 + 15 * h(1) ** 1.5, x = vx + s * L * h(2) * (0.35 + 0.65 * h(3)), w = (4 + d) * (0.5 + h(4)) * k; if (w < 1.5 || !this.isSea(x, vy + d)) continue; Duo.rect(q, x - w / 2, vy + d, w, 1, h(5) < 0.4 ? '#fff0b8' : '#ffb850'); }
  },
  skyThread(q, u) {
    if (u <= 0) return; const n = Math.round((this.vy + this.UP) * u), L = []; for (let h = 0; h < n; h++) { const e = Math.min(1, (n - h) / 26), b = Duo.nz(h * 0.09, 5), g = (2.4 + h * 0.034) * (0.25 + 1.5 * b * b) * e; L.push([Math.round(this.tear(h)), this.vy - h, Math.round(g * (0.4 + Duo.nz(h * 0.31, 13))), Math.round(g * (0.4 + Duo.nz(h * 0.27, 29))), b * e]); }
    // where it splits off to the side and gets nowhere
    for (let i = 0; i < 9; i++) { const f = k => hash2(i, k, 3643), h = Math.round(6 + (i + f(1)) / 9 * 190); if (h > n - 6) continue; const s = i % 2 ? 1 : -1, l = 7 + 15 * f(2); let x = L[h][0], y = L[h][1]; for (let j = 0; j < l; j++) { const w = j < l * 0.4 ? 2 : 1; Duo.rect(q, x, y, w, 1, j < l * 0.5 ? '#f0843a' : '#a83c2a'); x += s * (f(3) > 0.4 || j % 2 ? 1 : 0); y -= hash2(i * 31 + j, 5, 3643) < 0.62 ? 1 : 0; } }
    for (const [x, y, a, c] of L) Duo.rect(q, x - a - 1, y, a + c + 3, 1, '#7c2a2c'); for (const [x, y, a, c, b] of L) { Duo.rect(q, x - a, y, a + c + 1, 1, '#f0742a'); if (a + c > 1) Duo.rect(q, x - (a * 0.6 | 0), y, (a * 0.6 | 0) + (c * 0.6 | 0) + 1, 1, '#ffb850'); if (b > 0.3) Duo.rect(q, x - (a * 0.3 | 0), y, (a * 0.3 | 0) + (c * 0.3 | 0) + 1, 1, '#fff0c8'); }
  },

  // ---------------------------------------------------------------- the fire that runs along it
  run(q, T, e) {
    if (e < this.GO || e > 1.85) return; const F = Duo.ramp(OFU_R.fire), { vx, vy, sx, sy, UP } = this, x0 = sx - 26, m = (sy - vy) / (vx - sx);
    Duo.cel(q, 'ofdRun', T, 24, x0, -8, vx - x0 + 8, 286, (x, y, t) => {
      const d = Math.max(0.6, (vx - x) * m), te = t - T + e, a = te - this.reach(Math.min(133, d)); if (a < 0 || a > 1.05) return 0; const up = easeOut(clamp(a / 0.1, 0, 1)) * (1 - 0.8 * smooth(clamp((a - 0.1) / 0.75, 0, 1))), fade = clamp((a - 0.3) / 0.7, 0, 1), z = 900 / (d + 3), big = 0.5 + 0.8 * Duo.nz(z * 0.42 + 3, 6 + t * 0.6), k = d / 133, H = (d * (1.7 - 0.62 * smooth(clamp((k - 0.45) / 0.5, 0, 1))) * up * clamp((143 - d) / 24, 0, 1) ** 0.6 + 4) * big, ft = (vy + d - y) / (30 * k + 3), v = (vy + d - y) / H, r = ft; if (ft < -0.34 * Duo.nz(z * 1.3, 11 + t * 1.5) * Math.min(1, 9 * k) - 0.03 || v > 1.35) return 0;
      const wr = (Duo.nz(r * 0.45 + t * 3.4, z * 0.4 + 7) - 0.5) * Math.min(0.9, 0.4 + r * 0.14), n = Duo.nz(z * 1.9 + wr * 1.1, r * 0.55 + t * 5.5) * 0.58 + Duo.nz(z * 4.3 + wr * 1.8, r * 1.2 + t * 9) * 0.42, g = 1.2 - (v > 0 ? v * 1.04 : -ft * 2.6) + (n - 0.5) * (0.7 + 1.9 * Math.max(0, v)) - fade * 0.95 - 0.36 * clamp(1 - Math.abs(ft - 0.05) / 0.3, 0, 1) * Duo.nz(z * 2.3 + 5, ft * 2 + t * 3); if (g < 0.14) return 0; return F[clamp(Math.floor((g - 0.14) * 6.6 + (bayer(x, y) - 0.5) * 0.3 - fade * 1.4), 0, v < 0.34 && ft > 0.12 && a < 0.2 && n > 0.5 ? 6 : 5)];
    });
    for (let i = 0; i < 54; i++) { const h = hash2(i, 1, 3571), d = 133 * (1 - h ** 1.25), k = d / 133, t = e - this.reach(d) - 0.02; if (t < 0 || k < 0.05) continue; const f = i % 2 ? 1 : -1, x = this.lineX(d) + f * (26 + 150 * hash2(i, 2, 3571)) * k * (1 - Math.exp(-t * 2.4)), y = vy + d - (210 + 190 * hash2(i, 3, 3571)) * k * t + 210 * k * t * t; if (y > vy + d + 34 * k) continue; Duo.chunk(q, x, y, (3 + 11 * hash2(i, 4, 3571) ** 1.4) * k, i + t * 5 * f, t < 0.35 ? ['#1a0608', '#5a1a14', '#a83c1c', '#e87c34', '#ffc868'] : ['#0c0610', '#22101a', '#401c22', '#74342a', '#c06c3c'], i + 70); } void UP; void sx;
  },
  // ---------------------------------------------------------------- the enemies, in the way of it
  spots(n) { return n < 2 ? [0.4] : n < 3 ? [0.34, 0.58] : n < 4 ? [0.3, 0.5, 0.655] : Array.from({ length: n }, (_, i) => 0.28 + 0.46 * i / (n - 1)); },
  // each of them as a flat shape, whole, and as the two halves the cut makes of it: { all, L, R, k, x, y, h }
  shapes(S) {
    const M = S.mem, F = M.duskF || (M.duskF = []); S.foes.forEach((u, i) => { if (F[i] === undefined) F[i] = this.shapeOf(S, i); }); return F;
  },
  shapeOf(S, i) {
      const J = S.J, P = this.spots(J.n), v = View.of(S.foes[i]); if (!v || !v.st || v.alpha === 0) return null; const L = J.L[i], d = (1 - P[i]) * 133, k = Math.min(1, 96 / L.tall) * d / 133 * 0.95, w = 280, h = 200, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, one = mk(), g1 = one.getContext('2d', { willReadFrequently: true }); OFE.fallen(g1, S, i, w / 2, h - 20, k, L.lie || (i % 2 ? -9 : 8), '#07050c', '#ff9440');          // (down, where they've been thrown)
      let x0 = w, x1 = 0, y0 = h, y1 = 0, mx = 0, mn = 0; const B = new Uint32Array(g1.getImageData(0, 0, w, h).data.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (B[y * w + x] >>> 24 > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; mx += x; mn++; } if (x1 <= x0) return null; mx = mx / mn + 0.5;          // (the cut goes through the thick of the body, whatever staff or string sticks out of it)
      const all = mk(), g = all.getContext('2d', { willReadFrequently: true }); g.drawImage(one, Math.round(w / 2 - mx), h - 19 - y1); const A = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), H = Duo.ramp(['#8a2c18', '#f07c2c', '#ffc868', '#fff4d0']), tall = Math.max(8, y1 - y0),
        // where the cut goes through it: up over its back and away with the line, and no straighter than anything that size comes apart
        kink = y => { const s = y / Math.max(3, 9 * k) + i * 7, a = Math.floor(s), f = s - a, z = m => (hash2(m, i, 4327) - 0.5) * 11 * k; return Math.round(lerp(z(a), z(a + 1), clamp(f * 2.6 - 0.8, 0, 1))); },          // (and by steps: it runs along what it's made of, then jumps across)
        cut = y => { const v = (h - 20 - y) / tall; return w / 2 + tall * (0.2 * (v - 0.5) + 0.26 * (v * v - 0.33)) + 9 * k * (Duo.nz(y * 0.1 / Math.max(0.35, k), i * 3 + 5) - 0.5) + kink(y); }, vein = (x, y) => Math.abs(Duo.nz(x * 0.1 / Math.max(0.4, k) + i * 5, y * 0.13 / Math.max(0.4, k)) - 0.5), IN = Duo.ramp(['#1c080c', '#3a1012', '#6e2016', '#b04a1e', '#ec8a34', '#ffc870']),
        paint = f => { const c = mk(), q = c.getContext('2d'), im = q.createImageData(w, h), D = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) { const X = cut(y), v = clamp((h - 20 - y) / tall, 0, 1); for (let x = 0; x < w; x++) { const p = A[y * w + x]; if (p >>> 24 >= 90) D[y * w + x] = f(x + 0.5 - X, v, x, y, p); } } q.putImageData(im, 0, 0); return c; },
        // before it opens: a crack with the fire in it, wide where it's deep, and thin ones off it
        seam = paint((m, v, x, y) => { const a = Math.abs(m), t = (0.4 + 3.2 * k * Math.sin(Math.PI * clamp(v * 0.9 + 0.08, 0, 1)) ** 0.7) * (0.1 + 1.7 * Duo.nz(y * 0.3 + 0.12 * m, i + 21)); if (a < t * 0.34) return H[3]; if (a < t) return H[2]; if (a < t + 1.2) return H[0]; const r = 24 * k, V = vein(x, y); return a < r && V < 0.06 * (1 - a / r) + 0.004 ? H[a < r * 0.3 && V < 0.02 ? 2 : a < r * 0.6 ? 1 : 0] : 0; }),
        // and after: the near one shows no more than the edge of it, the far one what it was cut through
        half = s => paint((m, v, x, y, p) => { m *= s; if (m < 0) return 0; const n = Duo.nz(x * 0.23, y * 0.2 + i * 3); if (s < 0) { const e = 0.8 + 4.4 * k * Math.max(0, n - 0.22) * (0.5 + Math.sin(Math.PI * clamp(v, 0, 1))); if (m < e) return H[n < 0.34 ? 0 : m < e * 0.35 && n > 0.55 ? 3 : m < e * 0.7 ? 2 : 1]; const r = 15 * k; return m < r && vein(x, y) < 0.07 * (1 - m / r) ? H[m < r * 0.4 ? 1 : 0] : p; } const f = (3 + 13 * Math.sin(Math.PI * clamp(v * 0.94 + 0.04, 0, 1)) ** 0.6) * k * (0.8 + 0.4 * Duo.nz(y * 0.21, i + 9)); if (m < 1) return H[n < 0.32 ? 1 : n < 0.5 ? 2 : 3]; if (m > f) return m < f + 1 ? H[0] : p; const e = m / f; return IN[clamp(Math.floor(4.7 - e * 3.7 + (n - 0.5) * 3.6 + (vein(x, y) < 0.03 ? 1.2 : 0) + (bayer(x, y) - 0.5) * 0.5), 0, 5)]; });
      return { all, seam, L: half(-1), R: half(1), d, k, x: this.lineX(d), y: this.vy + d, h: y1 - y0 };
  },
  foes(q, T, S, C, e, l) {
    const n = S.foes.length, P = this.shapes(S), cx = 140, cy = 180; for (let i = n - 1; i >= 0; i--) {
      const f = P[i]; if (!f) continue; if (e < 0) {
        // thrown down the length of the blade: over and over, down on it, once more off it, and there they lie
        const d = T - C.over + 0.03 - 0.05 * i, z = clamp(d / 0.24, 0, 1), b = clamp((d - 0.24) / 0.17, 0, 1), k = Math.max(0.3, f.k); if (d <= 0) continue; const X = f.x - 100 * (1 - z) * k, Y = f.y - (130 * (1 - z * z) + 11 * Math.sin(Math.PI * b)) * k, r = (i % 2 ? 1 : -1) * (3.4 * (1 - z) + 0.16 * Math.sin(Math.PI * b)); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(X), Math.round(Y - f.h / 2)); q.rotate(r); q.drawImage(f.all, -cx, -cy + Math.round(f.h / 2)); q.restore();
        if (z >= 1 && d < 0.75) Duo.debris(q, f.x, f.y, d - 0.24, OFU_COALS, { n: 10, spread: 120 * k, h: 44 * k, size: 6 * k, seed: i + 4, g: 420 }); const u = clamp((l - 0.06 - 0.05 * i) / 0.1, 0, 1), y0 = Math.round(f.y - f.h / 2) - cy + Math.round(f.h / 2), n = Math.round((f.h + 4) * u); if (n > 0) { q.imageSmoothingEnabled = false; q.drawImage(f.seam, 0, cy + 2 - n, 280, n, Math.round(f.x) - cx, y0 + cy + 2 - n, 280, n); } continue; }
      // the two halves of it slide on each other, the way the blade went; then the fire comes up through the middle and takes them
      const b = Math.max(0, e - this.reach(f.d)); if (b > 0.8) continue; const t0 = clamp(e / 0.34, 0, 1) ** 1.5 + 0.5 * clamp((e - 0.34) / 0.5, 0, 1), t = easeOut(clamp(b / 0.5, 0, 1)), gone = clamp((b - 0.3) / 0.45, 0, 1); for (const side of [-1, 1]) {
        const o = ((side < 0 ? -11 : 13) * t0 + side * 74 * t) * f.k, up = ((side < 0 ? -4 : 7) * t0 + 150 * b - 210 * b * b) * f.k, r = side * ((side < 0 ? 0.16 : 0.07) * t0 + 1.5 * b); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(f.x + o), Math.round(f.y - up)); q.rotate(r); if (gone > 0) q.globalAlpha = Math.ceil((1 - gone) * 4) / 4; q.drawImage(side < 0 ? f.L : f.R, -cx, -cy); q.restore();
        for (let j = 0; j < 20; j++) { const h = hash2(j, i * 2 + side, 3653), c = b - 0.06 - 0.45 * h; if (c < 0 || c > 0.7) continue; Duo.rect(q, f.x + o + side * hash2(j, i + 5, 3653) * 34 * f.k + 8 * Math.sin(c * 5 + j), f.y - up - f.h * hash2(j, i + 9, 3653) - 90 * c * f.k, h > 0.6 ? 2 : 1, h > 0.6 ? 2 : 1, OFU_R.fire[c < 0.15 ? 6 : c < 0.4 ? 5 : 3]); }
      }
    }
  },
  // where the sea meets the fire: steam, and the front of the water
  steam(q, T, e) {
    const u = clamp((e - this.SEA0) / (this.SEA1 - this.SEA0), 0, 1), f = clamp((e - this.SEA1) / 0.7, 0, 1); if (u <= 0 || f >= 1) return; const B = []; for (let i = 0; i < 26; i++) { const h = hash2(i, 1, 3641), t0 = this.SEA0 + (this.SEA1 - this.SEA0) * h, a = e - t0; if (a < 0 || a > 0.9) continue; const d = 133 * h ** 1.6, k = 0.12 + d / 133; B.push([this.lineX(d) + (hash2(i, 2, 3641) - 0.5) * 34 * k + 16 * a * k, this.vy + d - (12 + 60 * a) * k, (6 + 20 * a) * k * (0.7 + 0.6 * hash2(i, 3, 3641)), 6 * hash2(i, 4, 3641)]); } if (!B.length) return;
    Duo.cel(q, 'ofdStm', T, 15, 230, 60, 270, 220, null, { paint: (g, t) => Duo.billow(g, B, ['#6a2c44', '#98444a', '#d0744c', '#f8ac60', '#ffdc9c'], { light: [0.8, -0.4, 0.3], rough: 0.4, seed: 3, eat: 0.34 + 0.6 * f, line: null, t: t * 0.4 }) });
  },
  // ---------------------------------------------------------------- the same evening from the hill: the sun going down behind it, over the sea
  EV: { x: 250, y: 212 },
  eve(q, T, d) {
    const { x, y } = this.EV, sy = y - 20 + 7 * d; q.drawImage(this.dusk('ofdEv', x, y, [[486, 660, 206, 74, 5, [-0.9, 0.25, 0.3]], [-40, 60, 208, 52, 11, [0.9, 0.2, 0.3]]]), -8, -this.UP); if (d > 0.9) { q.globalAlpha = Math.ceil(clamp((d - 0.9) / 1.2, 0, 1) * 4) / 4; ofuTwinkle(q, T, 104); q.globalAlpha = 1; }
    q.save(); q.beginPath(); q.rect(-9, -9, AW + 18, y + 9); q.clip(); q.drawImage(this.sun(), x - 55, Math.round(sy) - 55); q.restore(); q.drawImage(this.eveSea(), -8, y);
    for (let i = 0; i < 40; i++) { const f = Math.floor(T * 7 + i * 0.37), k = 1 + 24 * hash2(i, 1, 3661), w = (5 + k * 1.4) * (0.5 + 0.8 * hash2(i, f, 3663)), X = x + (hash2(i, f, 3665) - 0.5) * (30 + k * 3.4), v = hash2(i, f, 3667); if (v > 0.75) continue; Duo.rect(q, X - w / 2, y + k, w, 1, v < 0.26 ? '#fff0b8' : '#ffc860'); }
  },
  eveSea() { return this.kept('ofdEvS', () => { const W = this.W, H = 40, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer), S = Duo.ramp(['#5e1a3c', '#8c2838', '#bc4234', '#e4682e', '#f89a40', '#ffc868']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = Math.abs(x - 8 - this.EV.x), n = Duo.nz(x * 0.035, y * 1.3) * 0.6 + Duo.nz(x * 0.12 + 9, y * 2.6) * 0.4; D[y * W + x] = S[clamp(Math.floor(n * 2.8 + 3 * Math.exp(-dx / 110) + 0.5 - 0.03 * y + (bayer(x, y) - 0.5) * 0.7), 0, 5)]; } g.putImageData(im, 0, 0); return c; }); },
  // birds, up off the shore
  birds(q, e) { const t = e - 2.6; if (t < 0) return; for (let i = 0; i < 11; i++) { const h = j => hash2(i, j, 3645), x = 520 - 60 * h(1) - (18 + 10 * h(2)) * t * 1.6 + 14 * h(3), y = 100 - 26 * h(4) - 7 * t - 4 * i * 0.6, f = Math.floor(t * (6 + 2 * h(5)) + h(6) * 4) % 4, w = i % 3 ? 2 : 3, up = [2, 0, -1, 0][f]; Duo.rect(q, x, y, 1, 1, '#2a0e22'); for (let j = 1; j <= w; j++) { Duo.rect(q, x - j, y - Math.round(up * j / w), 1, 1, '#2a0e22'); Duo.rect(q, x + j, y - Math.round(up * j / w), 1, 1, '#2a0e22'); } } },
};
