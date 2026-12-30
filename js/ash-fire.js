'use strict';
// ASH'S FIRE (2026-12-28, docs/plan/91-every-move-again-ash.md). The user, on his older moves: "make sure they look like they fit in this game, some moves
// don't cover the enemy when they should", and "yeah i dont like it looking like a sticker". So every fire of his is drawn with the pieces in here:
//   - it goes ROUND them: a far half behind the enemy, a near half in front, one body (ring, blast, a ribbon with depth)
//   - it has a white-hot heart and dark ends, no outline (the Firestorm's own colours, which the user approved)
//   - it lights them: their edges, the heat up their body, the floor under it (AF.put does the last three by itself)
//   - it's never still, and it leaves by burning out, not by fading
// A move says what it looks like and AF.put stands it in the fight, in the right order:
//   AF.put(V, { t0, life, u, back(q, T), front(q, T), floor(q, T), light: { x, y, r, a(T) }, heat(T) })          T: seconds since t0
const AF = {
  ORG: ['#1e060e', '#4c0c14', '#94201a', '#d8461a', '#ff8426', '#ffc058', '#fff0bc'], RED: ['#1a040c', '#4a0814', '#8e1420', '#cc2c22', '#f45a34', '#ff9c5c', '#ffe4bc'],
  pal() { return typeof rsWorn === 'function' && rsWorn() ? this.RED : this.ORG; },
  s01: x => smooth(clamp(x, 0, 1)), out: x => 1 - (1 - clamp(x, 0, 1)) ** 3, in2: x => clamp(x, 0, 1) ** 2, ramp01: (t, a, b) => clamp((t - a) / (b - a), 0, 1),
  // grows fast, lives, burns out: 0 .. 1 .. 0
  life(T, up, from, to) { return this.out(T / up) * (1 - this.s01((T - from) / (to - from))); },
  tone(C, z, x, y) { const k = (z + (bayer(x, y) - 0.5) * 0.09) * 7 | 0; return C[k < 0 ? 0 : k > 6 ? 6 : k]; },

  // FIRE STANDING ROUND SOMEBODY: one body of it on the floor in a ring, seen as the ring it is. side: -1 the far half (goes behind them), 1 the near half.
  // o: x, y the middle of it on the floor; rx how wide, ry how deep; h how tall; k how alive (0 .. 1); near how tall the near half is next to the far one;
  // spin turns a second, taper how much it draws in as it rises (under 0: opens), lean, seed, gaps how much you can see through the near half
  ring(q, name, T, side, o) {
    const k = o.k == null ? 1 : o.k; if (k <= 0.02) return; const C = Duo.ramp(o.R || this.pal()), nr = side > 0, rx = o.rx, ry = o.ry == null ? rx * 0.27 : o.ry, h = o.h, H = h * (nr ? (o.near == null ? 0.6 : o.near) : 1) * (0.35 + 0.65 * k), tp = o.taper == null ? 0.3 : o.taper, sd = o.seed || 0, sp = (o.spin || 0) * TAU, lean = o.lean || 0, wide = rx * (1 + Math.max(0, -tp)) + Math.abs(lean) * h + 8, gap = nr ? 0.16 + (o.gaps || 0) : 0.05, ax = rx / 26;
    Duo.cel(q, name + side, T, o.hz || 24, o.x - wide, o.y - H * 1.34 - ry, wide * 2, H * 1.34 + ry * 2 + 3, (x, y, t) => {
      const v0 = o.y - y, g = clamp(v0 / h, 0, 1.3), w = rx * (1 - tp * g), sw = (Duo.nz(v0 * 0.045 + sd, t * 2.4) - 0.5) * 16 * g; let u = (x + 0.5 - o.x - lean * h * g * g - sw) / w; u *= 1.06 + 0.26 * (Duo.nz(v0 * 0.1 + (u > 0 ? 40 : 7), t * 6 + sd) - 0.5); if (u <= -1 || u >= 1) return 0;
      const cs = Math.sqrt(1 - u * u), v = v0 + side * ry * cs; if (v < 0) return 0; const A = (nr ? Duo.asin(u) : 3.1416 - Duo.asin(u)) * ax - sp * ax * t + v * (o.twist || 0), hh = H * (0.42 + 0.95 * Duo.nz(A * 1.5 + sd, t * 1.5 + 3)), f = v / hh; if (f > 1.3) return 0;
      const n1 = Duo.nz(A * 2.6 + sd, v * 0.034 - t * 3.6), n2 = Duo.nz(A * 6.2 + sd + 9, v * 0.085 - t * 6.4), z = 0.8 + 0.16 * cs - 0.98 * Math.pow(f, 1.1) + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.62 - (1 - k) * 0.75 + (v < 3 ? -0.12 : 0); if (z < gap) return 0;
      return AF.tone(C, nr ? z * 0.98 : z * 0.84, x, y);
    }, { ph: nr ? 0 : 0.5 });
  },

  // FIRE GOING OFF: out from (x, y), r far, dt since it went. a: which way (radians), wide: how much of a circle (PI all round). side: -1 all of it, behind
  // them; 1 only what comes round in front: low, and at its edges. floor: nothing under this line. life: when it's out
  blast(q, name, T, side, o) {
    const dt = o.dt, L = o.life || 0.6; if (dt < 0 || dt >= L) return; const C = Duo.ramp(o.R || this.pal()), sd = o.seed || 0, go = 1 - Math.exp(-dt / (o.fast || 0.055)), die = clamp((dt - L * 0.16) / (L * 0.84), 0, 1), R = o.r * (0.2 + 0.8 * go) * (1 + 0.16 * die), all = (o.wide == null ? 4 : o.wide) >= PIx, wd = o.wide || PIx, a0 = o.a || 0, nr = side > 0, sq = o.sq || 1, fl = o.floor == null ? 1e9 : o.floor, rise = 26 * die * die, rs = R / 60;
    Duo.cel(q, name + side, T, dt < 0.12 ? 60 : 24, o.x - R * 1.3, o.y - R * 1.3 * sq - rise * 1.6, R * 2.6, Math.min(R * 2.6 * sq + rise * 1.6, fl - o.y + R * 1.3 * sq + rise * 1.6), (x, y) => {
      const dx = x + 0.5 - o.x, dy = (y + 0.5 - o.y + rise * 0.8) / sq, d = Math.hypot(dx, dy); let th = Math.atan2(dy, dx), off = th - a0; if (off > PIx) off -= TAU; else if (off < -PIx) off += TAU; const e = all ? 0 : Math.abs(off) / wd; if (e > 1) return 0;
      const ca = dx / (d || 1) * 1.15 * rs + 20, sa = dy / (d || 1) * 1.15 * rs + 20, Rt = R * (0.66 + 0.6 * Duo.nz(ca * 1.6 + sd, sa * 1.6 + dt * 1.2)) * (all ? 1 : 1 - 0.55 * e * e), u = d / Rt; if (u > 1.12) return 0;          // (it bulges: some of it goes further than the rest)
      const Y = y + dt * 74, n1 = Duo.nz(x * 0.04 + sd + dx * 0.004 * die, Y * 0.036 + sd), n2 = Duo.nz(x * 0.11 + sd + 9, Y * 0.07 + dt * 3), n3 = Duo.nz(x * 0.26 + sd, Y * 0.17 + dt * 5); let z = 1.12 - 0.84 * u ** 1.6 + (n1 - 0.5) * 1.0 + (n2 - 0.5) * 0.85 + (n3 - 0.5) * 0.34 - (all ? 0 : 0.5 * e ** 3);
      if (die > 0) z -= die * 0.95 + (n1 * 0.6 + n2 * 0.4 < die * 0.86 - 0.12 ? 9 : 0);          // (it goes out in holes that open and join, and what's left goes up)
      if (nr) { const up = (o.y + (o.low == null ? 6 : o.low) - y) / (R * 0.5); z -= clamp(up, -0.2, 1) * 0.95 + 0.12; } if (z < 0.08) return 0; return AF.tone(C, z * (nr ? 0.98 : 0.88), x, y);
    }, { ph: nr ? 0 : 0.5 });
  },

  // A CUT, MADE OF FIRE, along pts [x, y, z?]: z over 0 in front of them, under 0 behind (side picks which half is drawn; none: all). W half its width at its
  // thickest. from, to: how much of it there is. hot: which edge is white (1 or -1). age: seconds since the blow, and it burns away: thinner, torn, its
  // fire going up off it. licks: how tall that fire gets
  swipe(q, name, T, pts, W, o = {}) {
    const n = pts.length - 1, from = o.from || 0, to = o.to == null ? 1 : o.to, age = o.age || 0, eat = clamp(age / (o.life || 0.45), 0, 1), side = o.side || 0; if (n < 1 || to - from < 0.02 || eat >= 1 || W < 0.6) return;
    const C = Duo.ramp(o.R || this.pal()), sd = o.seed || 0, hot = o.hot || 1, lick = (o.licks == null ? 10 : o.licks) * (0.4 + 0.9 * this.s01(age / 0.16)), pk = o.peak || 0.62, len = []; let L = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); len.push(d); L += d; } for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    x0 = Math.max(-12, Math.floor(x0 - W - 3)); x1 = Math.min(AW + 12, Math.ceil(x1 + W + 3)); y0 = Math.max(-60, Math.floor(y0 - W - lick * 1.7 - 3)); y1 = Math.min(AH + 12, Math.ceil(y1 + W + 3)); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
    const sz = w * h, N = Math.ceil(L * 1.5), thin = 1 - 0.75 * eat;
    let H = this._H; if (!H || H.length < sz) H = this._H = new Float32Array(sz + 6000);
    H.fill(-9, 0, sz);
    // During the first few frames of a sweep only a short section has been
    // reached. Flames rise straight up from it, never into adjacent columns.
    let left = w, right = -1, top = h, bottom = -1, i = 0, d0 = 0; for (let s = 0; s <= N; s++) {
      const k = s / N, d = k * L; if (k < from || k > to) continue; while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; } const m = len[i] ? (d - d0) / len[i] : 0, A = pts[i], B = pts[i + 1], z = lerp(A[2] || 0, B[2] || 0, m); if (side && z * side < 0) continue;
      const x = lerp(A[0], B[0], m), y = lerp(A[1], B[1], m), nx = -(B[1] - A[1]) / (len[i] || 1), ny = (B[0] - A[0]) / (len[i] || 1), f = (k - from) / (to - from), sh = f < pk ? (f / pk) ** 0.9 : Math.pow(1 - (f - pk) / (1 - pk), 0.6), hw = Math.max(0.6, W * sh * thin * (0.86 + 0.28 * Duo.nz(d * 0.06 + sd, T * 3)));
      const M = Math.ceil(hw * 1.7), u = d * 0.045 + sd - T * 5;
      for (let j = -M; j <= M; j++) {
        const v = j / 1.7, a = v / hw; if (a < -1 || a > 1) continue;
        const X = Math.round(x + nx * v) - x0, Y = Math.round(y + ny * v) - y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const q0 = Y * w + X, e = a * hot, st = Duo.nz(u, v * 0.42 + 9), val = 0.62 + 0.42 * e + (st - 0.5) * 0.75 + (f > 0.86 ? 0.14 : 0) - (1 - f) * 0.24 - eat * 0.55 + (hw < 1.6 ? 0.3 : 0);
        if (val > H[q0]) {
          H[q0] = val;
          if (X < left) left = X;
          if (X > right) right = X;
          if (Y < top) top = Y;
          if (Y > bottom) bottom = Y;
        }
      }
    }
    if (right < 0 && q.globalCompositeOperation === 'source-over') return;
    // Each pixel is visited once, bottom up. Anything above the -9 sentinel
    // when we reach it came from the cut, so no second mask is needed.
    const up = Math.round(lick * 1.7), B2 = Duo.buf(w, h), D = B2.D, bw = B2.w;
    if (up > 1) top = Math.max(0, top - up);
    if (up > 1) for (let x = left; x <= right; x++) {
      let src = -1, sv = 0;
      for (let y = bottom; y >= top; y--) {
        const p = y * w + x;
        if (H[p] > -9) { src = y; sv = H[p]; continue; }
        if (src < 0) continue;
        const r = src - y; if (r > up) { src = -1; continue; }
        const X = x + x0, Y = y + y0, nn = Duo.nz(X * 0.11 + sd, Y * 0.055 + T * 5.2), l = lick * (0.25 + 1.5 * nn), f = r / Math.max(1, l);
        if (f >= 1.2) continue;
        const val = Math.min(0.8, sv) * 0.86 - 0.1 - f * 0.72 + (Duo.nz(X * 0.24 + 5, Y * 0.1 + T * 8) - 0.5) * 0.5;
        if (val > 0.05) H[p] = val;
      }
    }
    // Keep the original draw rectangle, including its transparent margin.
    D.fill(0, 0, (h - 1) * bw + w);
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) { const z = H[y * w + x]; D[y * bw + x] = z < 0.02 || (eat > 0.2 && Duo.nz((x + x0) * 0.12 + sd, (y + y0) * 0.12 + 7) < (eat - 0.2) * 1.05) ? 0 : AF.tone(C, z, x + x0, y + y0); }
    B2.g.putImageData(B2.im, 0, 0, 0, 0, w, h); q.drawImage(B2.c, 0, 0, w, h, x0, y0, w, h);
  },
  // points for a swipe: a straight one with some bow; one round a body (a level cut that goes in front of them and behind them), from angle a0 to a1 in
  // degrees (0 is the side it faces us: 0 front, 180 behind, -90 its left); and a coil going up them
  line(a, b, bow = 0, n = 18, za = 0, zb = za) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, P = []; for (let i = 0; i <= n; i++) { const s = i / n, h = 4 * s * (1 - s) * bow; P.push([lerp(a[0], b[0], s) + nx * h, lerp(a[1], b[1], s) + ny * h, lerp(za, zb, s)]); } return P; },
  round(x, y, rx, ry, a0, a1, tilt = 0, n = 30) { const P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) * D2R, X = Math.sin(a) * rx, z = Math.cos(a); P.push([x + X, y + z * ry + X * tilt, z || 1e-6]); } return P; },
  coil(x, y0, y1, r0, r1, a0, turns, sq = 0.3, n = 60) { const P = []; for (let i = 0; i <= n; i++) { const k = i / n, a = a0 * D2R + k * turns * TAU, r = lerp(r0, r1, k), z = Math.cos(a); P.push([x + Math.sin(a) * r, lerp(y0, y1, k) + z * r * sq, z || 1e-6]); } return P; },

  // SOMEBODY'S OWN SHAPE, PAINTED: fn(x, y) in art pixels from their feet, the way they're drawn, gives a packed colour (it can be see-through) or 0
  _c: null,
  onBody(q, v, fn, box) {
    const st = v && v.st; if (!st || !st.w || v.alpha === 0) return; const w = st.w, h = st.h, fx = v.flip ? -1 : 1, sc = st.sc || 1; let c = this._c; if (!c) c = this._c = document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w + 8); c.height = Math.max(c.height, h + 8); } const g = c.getContext('2d', { willReadFrequently: true });
    const B = box || [-1e4, -1e4, 1e4, 1e4], bx = fx < 0 ? [-B[2], -B[0]] : [B[0], B[2]], x0 = clamp(Math.floor((bx[0] - st.ox) / sc), 0, w), x1 = clamp(Math.ceil((bx[1] - st.ox) / sc) + 1, 0, w), y0 = clamp(Math.floor((B[1] - st.oy) / sc), 0, h), y1 = clamp(Math.ceil((B[3] - st.oy) / sc) + 1, 0, h), bw = x1 - x0, bh = y1 - y0; if (bw < 1 || bh < 1) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height);
    // The same enemy can get several overlays on one hit. Keep one pixel buffer
    // sized to the scratch canvas, uploading only the area painted this time.
    let im = this._bodyImage;
    if (!im || im.width < bw || im.height < bh) {
      im = this._bodyImage = g.createImageData(c.width, c.height);
      this._bodyPixels = new Uint32Array(im.data.buffer);
    }
    const D = this._bodyPixels;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) D[y * im.width + x] = fn(((x + x0) * sc + st.ox) * fx, (y + y0) * sc + st.oy);
    g.putImageData(im, x0, y0, 0, 0, bw, bh);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(st.c, x0, y0, bw, bh, x0, y0, bw, bh); g.globalCompositeOperation = 'source-over';
    Duo.blit(q, { c, w, h, ox: st.ox, oy: st.oy, sc }, v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });
  },
  // the light of a fire on their body: from the feet up, k how much (0 .. 1), h how far up it gets. They stay the colour they are; it's light, not paint
  heat(q, v, k, h) {
    if (k <= 0.03) return;
    const st = v.st || {}, H = h || (st.h || 50) * (st.sc || 1) * 0.72, R = this.pal(), P = [[2, 56], [3, 70], [4, 78], [5, 84]].map(([i, a]) => Duo.hex(R[i], a));
    const intensity = Math.min(1, k) * 0.94;
    // The dither only subtracts light, so the rows above this height stay clear.
    this.onBody(q, v, (x, y) => {
      const a = intensity + y / H - bayer(x, y) * 0.24;
      return a <= 0 ? 0 : P[Math.min(3, a * 3.6 | 0)];
    }, H > 0 ? [-1e4, -H * intensity - 1, 1e4, 1e4] : null);
  },
  // where a cut went through them: a line of light in their own body through (x, y) (from their feet), at angle a, that cools. k: 1 just now, 0 gone. w: how wide it's hot
  wound(q, v, x, y, a, k, w = 7) { if (k <= 0) return; const C = Duo.ramp(this.pal()), ca = Math.cos(a), sa = Math.sin(a), W = w * (0.35 + 0.65 * k), R = [C[2], C[3], C[4], C[5], C[6]]; this.onBody(q, v, (X, Y) => { const d = Math.abs(-(X - x) * sa + (Y - y) * ca) + (Duo.nz(X * 0.2, Y * 0.2) - 0.5) * 2.4; if (d > W) return 0; const z = (1 - d / W) * (0.4 + 0.75 * k); if (z < 0.22 && bayer(X, Y) > z * 4) return 0; return R[Math.min(4, z * 5 | 0)]; }); },

  // THE FLOOR: the light of a fire on it (r how far, a how strong), and what a fire leaves on it (black, with the last of it glowing in the cracks)
  pool(q, x, y, r, a = 1, sq = 0.27) { if (a > 0.04 && r > 4) Duo.pool(q, x, y, r, this.pal() === this.RED ? ['#4a0814', '#8e1420', '#cc2c22', '#f45a34'] : ['#4c0c14', '#94201a', '#d8461a', '#ff8426'], a, sq); },
  scorch(q, x, y, r, dt, life, seed = 1, sq = 0.3) {
    if (dt < 0 || dt > life) return; const C = Duo.ramp(this.pal()), gone = this.s01((dt - life * 0.6) / (life * 0.4)), hot = Math.max(0, 1 - dt / (life * 0.6)), K = [Duo.hex('#140a10', 200), Duo.hex('#1c0e14', 150)], R = r * this.out(dt / 0.12);
    Duo.raster(q, x - R, y - R * sq, R * 2, R * 2 * sq, (X, Y) => { const dx = X + 0.5 - x, dy = (Y + 0.5 - y) / sq, d = Math.hypot(dx, dy) / R, n = Duo.nz(X * 0.1 + seed, Y * 0.24), e = d + (n - 0.5) * 0.6; if (e > 0.92 || bayer(X, Y) < gone) return 0; const c = Math.abs(Duo.nz(X * 0.085 + seed * 3, Y * 0.2 + 5) - 0.5) * 2, w = 0.16 * hot * (1.1 - d); if (c < w) return C[clamp(2 + (1 - c / w) * 4 * hot | 0, 2, 6)]; if (c < w + 0.07 * hot) return C[1]; return e > 0.7 ? K[1] : K[0]; });
  },

  // ---------------------------------------------------------------- standing it in the fight
  O: [],          // whoever is making a fire stands in front of it: { who, y, t0, t1 }
  L: [],          // lights on people just now: { x, r, a(t), t0, t1 }
  // t0: when it begins, life: how long; u: who it's round (back goes behind them, front in front of them and behind whoever stands nearer to us; over: true puts
  // front over everybody). light: { x, y, r, a } (a a number or a function of T): it lights the floor, the air and everyone near. heat: how lit up u's body is
  put(V, o) {
    const u = o.u, y = o.y == null ? (u ? u.y : FIGHT_Y) : o.y, F = V.F, t0 = o.t0, n = o.life; if (o.back) Fx.kind('afBack', { o, hitBehind: u, t0, life: n }); if (o.floor) Fx.kind('afFloor', { o, t0, life: n });
    const a = F && F.act, who = o.who || (a && a.actor), by = who && u && who !== u && Math.abs(V.of(who) ? V.of(who).x - u.x : 999) < 170;
    if (o.front || o.heat) { if (o.over || !F) Fx.kind('afFront', { o, t0, life: n }); else if (by) { AF.O.push({ who, y: y + 1.2, t0, t1: t0 + n }); Fx.kind('afFront', { o, hitBehind: who, t0, life: n }); } else { V.props = V.props || []; V.props.push({ F, af: true, t0, t1: t0 + n, y: () => y + 1.2, draw: (q, t) => AF.front(q, o, t - t0) }); } }
    if (o.light) { const l = o.light, a = typeof l.a === 'function' ? l.a : () => l.a; AF.L.push({ x: l.x, r: l.r * 1.5, a, t0, t1: t0 + n, o }); Fx.kind('afGlow', { l, a, t0, life: n }); }
    return o;
  },
  front(q, o, T) { if (o.heat && o.u && !o.u.down) { const v = View.of(o.u), k = o.heat(T); if (v && k > 0.03) AF.heat(q, v, k, o.heatH); } if (o.front) o.front(q, T); },
};
const PIx = Math.PI;
if (typeof FX_KINDS !== 'undefined') {
  FX_KINDS.afBack = (q, e, u, dt) => e.o.back(q, dt); FX_KINDS.afFloor = (q, e, u, dt) => e.o.floor(q, dt); FX_KINDS.afFront = (q, e, u, dt) => AF.front(q, e.o, dt); FX_FLOOR.add('afFloor');
  FX_KINDS.afGlow = (q, e, u, dt, t) => { const a = e.a(dt); if (a > 0.01 && typeof View !== 'undefined') View.lights.push({ x: e.l.x, y: e.l.y, r: e.l.r, col: AF.pal() === AF.RED ? [255, 90, 60] : [255, 128, 54], a: a * 0.26, t0: t, life: 0.05 }); };
  const dr0 = View.draw; View.draw = function (q, t) { if (AF.O.length) { AF.O = AF.O.filter(o => t < o.t1 && t > o.t0 - 3); for (const o of AF.O) { const v = t >= o.t0 && this.of(o.who); if (v && v.y <= o.y) v.ord = { t, y: Math.max(o.y, v.ord && v.ord.t === t ? v.ord.y : -1) }; } } return dr0.apply(this, arguments); };
  // everyone near a fire has it on the side it's on; whoever is in it has it on both
  const at0 = Light.at; Light.at = function (x) {
    const r = at0.apply(this, arguments), F = View.F; if (!F || !AF.L.length) return r; const t = F.t; AF.L = AF.L.filter(l => t < l.t1 && t > l.t0 - 3);
    for (const l of AF.L) { if (t < l.t0) continue; const d = l.x - x, k = clamp(1 - Math.abs(d) / (l.r * 1.3), 0, 1) * l.a(t - l.t0); if (k <= 0.02) continue; const mid = clamp(1 - Math.abs(d) / 26, 0, 1); r.rimL = Math.min(1.1, (r.rimL || 0) + k * (d < 0 ? 1 : mid * 0.9)); r.rimR = Math.min(1.1, (r.rimR || 0) + k * (d >= 0 ? 1 : mid * 0.9)); r.shade = Math.max(0, (r.shade || 0) - 0.18 * k * (1 - mid)); }
    return r;
  };
}
