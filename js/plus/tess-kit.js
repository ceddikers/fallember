'use strict';
// WHAT TESS SHOOTS (2026-12-29, docs/plan/91-every-move-again-tess.md). An arrow is an arrow: an iron head, a wooden shaft lit from above, three feathers; and it stays in what it hit. Something wild comes
// along with it: roots, leaves, wind, birds. Wood, leaves and feathers are solid (put), with a light side and a dark side; wind and light are what SiSheet draws (js/plus/simon-line.js).
//   TeL.sheet(q, B => { B.arrow(...); B.leaf(...); B.branch(...); B.band(...); })
const TeL = {
  L: ['#0c1c08', '#1d3d12', '#3a6c1e', '#66a22e', '#a2cf4a', '#dcf08e', '#fffff0'], W: ['#1a0d07', '#3a2012', '#643a1e', '#94602f', '#c48f4e', '#ecc88a', '#fff2cf'],
  A: ['#10282c', '#235058', '#43898c', '#78b8ae', '#b2e0ce', '#e0f8ea', '#ffffff'], H: ['#22040c', '#560a20', '#9c1736', '#dc3450', '#ff7a70', '#ffc8a8', '#fff6e6'],
  I: ['#10141c', '#2a3444', '#4c5c74', '#7c90aa', '#aec0d4', '#dfeaf4', '#ffffff'], B: ['#1c1008', '#4a2a10', '#8a4e14', '#d08420', '#ffb83c', '#ffe08c', '#fffbe0'],
  F: ['#1c0f08', '#44260f', '#7a4a1e', '#b07a38', '#dcae6a', '#f4dcae', '#fffaf0'], K: ['#2e241a', '#6e5a42', '#a8926e', '#d6c29a', '#efe2c2', '#fbf4e2', '#ffffff'],
  S: ['#0c1a3a', '#1c4478', '#3480a8', '#6cc4c4', '#b4f0d2', '#ecfff0', '#ffffff'], R: ['#2a0c08', '#6a1c12', '#a8361c', '#d8602c', '#f49a54', '#fcd09a', '#fff4e0'],
  // wind: some thin bands side by side along P, from .. to of it. n how many, gap between them, W how wide each is, k how alive, side as in band
  gust(B, P, from, to, o = {}) { const n = o.n || 4, m = P.length - 1; for (let j = 0; j < n; j++) { const c = (j - (n - 1) / 2) * (o.gap || 7), h = hash2(j, o.seed || 1, 31), Q = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = i / m, w = c * (o.taper ? 0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, s * 1.1)) : 1) + Math.sin(s * 7 + j * 2 + (o.t || 0) * 9) * 1.6; return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w, p[2] == null ? 1 : p[2]]; }), d = (h - 0.5) * 0.14; B.band(Q, (o.W || 3.2) * (0.6 + 0.8 * h), o.R || TeL.A, { from: clamp(from + d, 0, 1), to: clamp(to + d * 0.6, 0, 1), side: o.side || 0, k: (o.k == null ? 1 : o.k) * (0.7 + 0.3 * h), sheer: o.sheer == null ? 0.34 : o.sheer, edge: j < n / 2 ? -1 : 1, seed: j * 5, peak: o.peak || 0.7 }); } },
  // a coil round a line from one place to another
  // a shard out of whatever bursts (SiL.thorn, js/plus/simon-line.js). C: a ramp from Duo.ramp
  thorn(B, x, y, a, l0, l1, w, C, dim = 0, top = 5) { SiL.thorn(x, y, a, l0, l1, w, dim, top, (X, Y, i) => B.put(X, Y, C[i], 1)); },
  helix(x0, y0, x1, y1, r0, r1, turns, ph, n = 70) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / L, ty = (y1 - y0) / L, P = []; for (let i = 0; i <= n; i++) { const s = i / n, a = ph + s * turns * TAU, r = lerp(r0, r1, s), c = Math.cos(a), z = Math.sin(a); P.push([lerp(x0, x1, s) - ty * c * r + tx * z * r * 0.28, lerp(y0, y1, s) + tx * c * r + ty * z * r * 0.28, z || 1e-6]); } return P; },
  s01: SiL.s01, out: SiL.out, k01: SiL.k01, _B: [], _d: 0,
  sheet(q, f) {
    const M = 48, W = AW + M * 2, H = AH + M * 2, d = this._d++; let B = this._B[d]; if (!B) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); B = this._B[d] = new TeSheet(c, g, W, H, M); }
    try { B.x0 = W; B.y0 = H; B.x1 = B.y1 = -1; f(B); B.show(q); } finally { this._d--; }
  },
};
const teArrowPatterns = [];
class TeSheet extends SiSheet {
  // one solid pixel, over whatever is there. z: how bright a light has to be to show over it (0 .. 1)
  put(x, y, c, z = 0.45) { const X = Math.round(x) + this.M, Y = Math.round(y) + this.M; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const p = Y * this.W + X; this.D[p] = c; this.Z[p] = z; if (X < this.x0) this.x0 = X; if (X > this.x1) this.x1 = X; if (Y < this.y0) this.y0 = Y; if (Y > this.y1) this.y1 = Y; }
  // AN ARROW, its point at (x, y), pointing along a (radians). sc: how big (1: 27 long). R: the color of its feathers. o.half 1 or -1: only that side of it (one that was split down the middle)
  arrow(x, y, a, o = {}) {
    const k = o.sc || 1, len = (o.len || 27) * k, ca = Math.cos(a), sa = Math.sin(a), W = Duo.ramp(o.W || TeL.W), I = Duo.ramp(o.I || TeL.I), F = Duo.ramp(o.R || TeL.L), up = Math.abs(ca) > 0.3 ? (ca > 0 ? -1 : 1) : (sa > 0 ? 1 : -1), hf = o.half || 0, bend = o.bend || 0;
    // Rain can draw 57 full-size arrows at once. Four patterns cover both
    // lighting directions with the point exposed or buried. Cache local
    // samples only. Position, bend, angle and colours still change each frame.
    const ramps = [W, F, I];
    if (k === 1 && len === 27 && !hf && !o.bare) {
      const key = (up > 0 ? 2 : 0) + (o.noHead ? 1 : 0);
      let dots = teArrowPatterns[key];
      if (!dots) {
        const values = [];
        this.arrowSamples(k, len, up, o, (u, v, part, index, z) => values.push(u, v, (u / len) ** 2, part, index, z));
        dots = teArrowPatterns[key] = Float64Array.from(values);
      }
      for (let i = 0; i < dots.length; i += 6) {
        const u = dots[i], v = dots[i + 1] + (bend ? bend * dots[i + 2] : 0);
        this.put(x - ca * u - sa * v, y - sa * u + ca * v, ramps[dots[i + 3]][dots[i + 4]], dots[i + 5]);
      }
      return;
    }
    this.arrowSamples(k, len, up, o, (u, v, part, index, z) => {
      if (hf && v * hf < -0.2) return;
      const b = bend ? bend * (u / len) ** 2 : 0;
      this.put(x - ca * u - sa * (v + b), y - sa * u + ca * (v + b), ramps[part][index], z);
    });
  }
  arrowSamples(k, len, up, o, P) {
    const h1 = 7 * k, f0 = len - 9.5 * k, f1 = len - 1.2 * k, st = k > 1.6 ? 0.6 : 0.5;
    const sw = Math.max(0.5, 0.95 * (k - 1) + 0.5);
    for (let u = h1 * 0.5; u <= len; u += st) { for (let v = -sw - 1; v <= sw + 1; v += st) { const e = v * up, i = Math.abs(v) > sw ? 0 : k < 1.4 ? (e > -0.2 ? 5 : 3) : clamp(Math.round(2.6 + 2.6 * e / sw - 0.8 * (Duo.nz(u * 0.2, v * 0.4 + 3) - 0.5) * 2), 1, 6); P(u, v, 0, i, 0.5); } }
    if (!o.bare) for (let u = f0; u <= f1; u += st) { const h = 3.1 * k * Math.pow((u - f0) / (f1 - f0), 0.75); for (let v = -h; v <= h; v += st) { if (Math.abs(v) < sw * 0.8 || u > f1 - (h - Math.abs(v)) * 0.5) continue; const e = v * up, bar = ((u + Math.abs(v)) / (1.7 * k)) % 2 < 0.7; P(u, v, 1, Math.abs(v) > h - 0.9 ? 1 : e > 0 ? (bar ? 4 : 5) : bar ? 2 : 3, 0.6); } }
    if (!o.noHead) for (let u = 0; u <= h1; u += st) { const h = u < h1 * 0.8 ? 0.35 + u * 0.44 : (h1 - u) / (h1 * 0.2) * 0.35 * h1 + 0.4; for (let v = -h - 0.8; v <= h + 0.8; v += st) { const e = v * up; P(u, v, 2, Math.abs(v) > h ? 0 : u < 1.4 * k ? 6 : Math.abs(v) < 0.45 * k ? 2 : e > 0 ? 5 : 3, 0.7); } }
  }
  // the air behind an arrow: three hairs of it, from (x0, y0) to (x1, y1), that drift apart and break up. dt since it went by there
  wake(x0, y0, x1, y1, dt, o = {}) {
    const life = o.life || 0.42, k = dt / life; if (k >= 1) return; const C = Duo.ramp(o.R || TeL.A), L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = o.n || 3, w = o.w || 1, sd = o.seed || 1;
    for (let j = 0; j < n; j++) { const s0 = n > 1 ? j / (n - 1) * 2 - 1 : 0, a = clamp(k * 1.15 - 0.1 * Math.abs(s0), 0, 1); for (let d = L * a; d <= L; d += 0.8) { const s = d / L, off = s0 * w * (2.2 + 9 * k) * Math.sin(Math.PI * Math.min(1, s * 1.04)) + Math.sin(s * 9 + j * 2 + sd) * 1.6 * k, v = (0.3 + 0.62 * s) * (1 - k) * (s0 ? 0.8 : 1.1); if (hash2(d >> 2, j + sd, 17) < k * 1.1) continue; this.dot(x0 + (x1 - x0) * s + nx * off, y0 + (y1 - y0) * s + ny * off, v, C); } }
  }
  // A LEAF: s half its length, a which way it points, f how it's turned to us (1 flat on, 0 edge on, under 0 its back)
  leaf(x, y, s, a, f, R, z = 0.5) {
    const C = Duo.ramp(R || TeL.L), ca = Math.cos(a), sa = Math.sin(a), w = s * 0.62 * Math.abs(f), bk = f < 0 ? 1 : 0; if (s < 1.6) { this.put(x, y, C[4 - bk], z); return; } const st = 0.6;
    for (let u = -s; u <= s * 1.25; u += st) { if (u > s) { this.put(x - ca * u, y - sa * u, C[2], z); continue; } const h = Math.max(0.2, w * Math.pow(Math.max(0, 1 - (u / s) ** 2), 0.7) * (1 - 0.28 * u / s) ); for (let v = -h; v <= h; v += st) { const e = -(ca * v) - (sa * v) * -0.6, m = Math.abs(v) < 0.4 && w > 1.4, vein = w > 3 && ((u * 0.9 + Math.abs(v)) % 3) < 0.7; this.put(x - ca * u - sa * v * 1, y - sa * u + ca * v, C[clamp((m ? 5 : Math.abs(v) > h - 0.7 && w > 2 ? 2 : e > 0 ? 4 : 3) - bk - (vein && !m ? 1 : 0), 0, 6)], z); } }
  }
  // leaves thrown about: n of them from (x, y), dt since. a: which way (degrees), fan, v how fast, g how they fall (they flutter). floor: they stay on it
  fling(x, y, dt, n, o = {}) {
    const life = o.life || 1.1; if (dt < 0 || dt >= life) return; const sd = o.seed || 1, a0 = (o.a == null ? -90 : o.a), fan = o.fan == null ? 360 : o.fan, V0 = o.v || 150, g = o.g == null ? 130 : o.g, dr = o.drag || 3.4;
    for (let i = 0; i < n; i++) { const h = hash2(i, sd, 61), h2 = hash2(i, sd, 62), h3 = hash2(i, sd, 63), h4 = hash2(i, sd, 64), a = (a0 + (h - 0.5) * fan) * D2R, v = V0 * (0.35 + 0.9 * h2), e = (1 - Math.exp(-dr * dt)) / dr, wob = Math.sin(dt * (6 + 5 * h3) + 6 * h4) * 7 * Math.min(1, dt * 2), X = x + (h3 - 0.5) * (o.w || 8) + Math.cos(a) * v * e + wob, fl = o.floor == null ? 1e9 : o.floor + (h4 - 0.5) * 12; let Y = y + (h4 - 0.5) * (o.h || 8) + Math.sin(a) * v * e + g * (dt - e) * 0.42; const on = Y >= fl; if (on) Y = fl; const k = dt / life; if (k > 0.72 && hash2(i, sd, 65) < (k - 0.72) / 0.28) continue; this.leaf(X, Y, (o.s || 4) * (0.6 + 0.6 * h4), a + dt * (3 + 9 * h2) * (h > 0.5 ? 1 : -1) * (on ? 0 : 1), on ? 0.45 : Math.cos(dt * (7 + 6 * h3) + 5 * h), i % 4 === 3 && o.R2 ? o.R2 : o.R); }
  }
  // pieces of something: splinters of wood, chips of stone
  chips(x, y, dt, n, o = {}) {
    const life = o.life || 0.7; if (dt < 0 || dt >= life) return; const C = Duo.ramp(o.R || TeL.W), sd = o.seed || 1, a0 = o.a == null ? -90 : o.a, fan = o.fan == null ? 360 : o.fan, g = o.g == null ? 520 : o.g, V0 = o.v || 200;
    for (let i = 0; i < n; i++) { const h = hash2(i, sd, 51), h2 = hash2(i, sd, 52), h3 = hash2(i, sd, 53), h4 = hash2(i, sd, 54), a = (a0 + (h - 0.5) * fan) * D2R, v = V0 * (0.3 + 0.95 * h2), k = dt / life; let X = x + Math.cos(a) * v * dt + (h4 - 0.5) * (o.w || 6), Y = y + Math.sin(a) * v * dt + g * dt * dt / 2 + (h3 - 0.5) * (o.h || 6); const fl = o.floor == null ? 1e9 : o.floor + (h3 - 0.5) * 10; if (Y > fl) Y = fl; const s = (o.s || 3.4) * (0.45 + 0.85 * h3) * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1), t = a + dt * 14 * (h - 0.5) * (Y >= fl ? 0 : 1), ca = Math.cos(t), sa = Math.sin(t), b = s * (o.fat || 0.34); for (let u = -s; u <= s; u += 0.6) for (let w = -b * (1 - Math.abs(u) / s * 0.7); w <= b; w += 0.6) this.put(x * 0 + X + ca * u - sa * w, Y + sa * u + ca * w, C[w < 0 ? 5 - (i % 2) : 2 + (i % 2)], 0.5); }
  }
  // A BRANCH or a root: along P ([x, y, z]; SiL.curve makes them), w0 thick where it starts, w1 at its end, k how much of it has grown. side: only what's behind (-1) or in front (1). thorn: how long they are
  branch(P, w0, w1, o = {}) {
    const n = P.length - 1, k = o.k == null ? 1 : o.k; if (k <= 0.01 || n < 1) return; const C = Duo.ramp(o.R || TeL.W), sd = o.seed || 1, side = o.side || 0, eat = o.eat || 0, len = []; let L = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); len.push(d); L += d; }
    const N = Math.ceil(L * 1.5); let i = 0, d0 = 0; const th = o.thorn || 0, sp = o.space || 13;
    for (let j = 0; j <= N * Math.min(1, k); j++) {
      const s = j / N, d = s * L; while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; } const m = len[i] ? clamp((d - d0) / len[i], 0, 1) : 0, A = P[i], Q = P[i + 1], z = lerp(A[2] == null ? 1 : A[2], Q[2] == null ? 1 : Q[2], m); if (side && z * side < 0) continue; if (eat > 0 && Duo.nz(d * 0.09 + sd, 7) < eat * 1.2 - 0.1) continue;
      const x = lerp(A[0], Q[0], m), y = lerp(A[1], Q[1], m), l = len[i] || 1, nx = -(Q[1] - A[1]) / l, ny = (Q[0] - A[0]) / l, tip = Math.min(1, (k - s) * L / (w0 * 2.6 + 3)), hw = Math.max(0.6, lerp(w0, w1, Math.pow(s, 0.8)) * tip * (0.9 + 0.2 * Duo.nz(d * 0.08 + sd, 2))), lit = nx * -0.45 + ny * -0.85, far = z < 0 ? 1 : 0;
      for (let v = -hw - 0.9; v <= hw + 0.9; v += 0.6) { const e = v / hw, X = x + nx * v, Y = y + ny * v; if (Math.abs(e) > 1) { this.put(X, Y, C[0], 0.5); continue; } const g = Duo.nz(d * 0.05 + sd * 3, e * 1.1 + 6) - 0.5, b = 2.9 + 2.3 * e * lit + 2.6 * g - far * 1.1 - (Math.abs(e) > 0.8 && e * lit < 0 ? 0.9 : 0); this.put(X, Y, C[clamp(Math.round(b), 1, 5)], 0.55); }
      if (th && Math.floor(d / sp) !== Math.floor((d - L / N) / sp) && s > 0.06 && s < k - 0.03) { const u = Math.floor(d / sp) % 2 ? 1 : -1, tx = (Q[0] - A[0]) / l, ty = (Q[1] - A[1]) / l, H = th * (0.7 + 0.5 * hash2(d | 0, sd, 9)) * tip; for (let q = 0; q <= H; q += 0.5) for (let w = -(1 - q / H) * H * 0.3; w <= (1 - q / H) * H * 0.3; w += 0.5) this.put(x + nx * u * (hw + q) + tx * (w + q * 0.45), y + ny * u * (hw + q) + ty * (w + q * 0.45), C[q > H * 0.6 ? 5 : w * u < 0 ? 4 : 2], 0.6); }
      if (o.leaf && Math.floor(d / (o.each || 10)) !== Math.floor((d - L / N) / (o.each || 10)) && s > (o.bareTo || 0.12)) { const r = Math.floor(d / (o.each || 10)), u = r % 2 ? 1 : -1, gk = clamp((k - s) * 5, 0, 1); if (gk > 0.05) { const a = Math.atan2(ny * u, nx * u) + (hash2(r, sd, 12) - 0.5) * 1.1; this.leaf(x + nx * u * (hw + o.leaf * gk * 0.9), y + ny * u * (hw + o.leaf * gk * 0.9), o.leaf * gk * (0.75 + 0.5 * hash2(r, sd, 13)), a + Math.PI, 0.8 * (0.7 + 0.3 * Math.sin((o.t || 0) * 3 + r)), o.LR || TeL.L); } }
    }
  }
  // ONE FEATHER from its root to its tip, w half its width. bar: dark bars across it (a hawk's). lit: brighter or darker by so much
  vane(x0, y0, x1, y1, w, R, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; const C = Duo.ramp(R || TeL.F), tx = (x1 - x0) / L, ty = (y1 - y0) / L, nx = -ty, ny = tx, li = o.lit || 0, bend = o.bend || 0, bar = o.bar || 0, up = ny < 0 || (Math.abs(ny) < 0.1 && nx < 0) ? 1 : -1;
    for (let d = 0; d <= L; d += 0.65) { const s = d / L, h = w * (s < 0.14 ? 0.4 + s * 4.3 : s > 0.72 ? Math.sqrt(Math.max(0, 1 - ((s - 0.72) / 0.28) ** 2)) : 1), b = bend * s * s; for (let v = -h; v <= h; v += 0.65) { const e = v * up, B = bar && (d + Math.abs(v) * 0.8) % bar < bar * 0.36, i = Math.abs(v) < 0.4 ? 5 : v > h - 0.75 ? 1 : (e > 0 ? 4 : 3) - (B ? 2 : 0) + (s > 0.86 ? -1 : 0); this.put(x0 + tx * d + nx * (v + b), y0 + ty * d + ny * (v + b), C[clamp(Math.round(i + li), 0, 6)], 0.55); } }
  }
  // A HAWK, its breast at (x, y), s how big (1: about 110 across with its wings open), d which way it's going. o: up (degrees the near wing is raised; the far one a little more), fold 0 .. 1, tilt
  // (degrees the body points down), claw 0 .. 1 (its feet thrown out in front), tail 0 .. 1 (how far it's spread). R: its color. o.k: how much of it is there (it comes apart into feathers)
  hawk(x, y, s, d, o = {}) {
    const R = o.R || TeL.F, C = Duo.ramp(R), K = Duo.ramp(TeL.K), G = Duo.ramp(TeL.B), ti = (o.tilt || 0) * D2R, ca = Math.cos(ti), sa = Math.sin(ti), T = (u, v) => [x + d * (u * ca - v * sa) * s, y + (u * sa + v * ca) * s], fold = o.fold || 0, eat = o.eat || 0, gone = i => eat > 0 && hash2(i, 5, 88) < eat;
    const wing = (up, lit, far) => {          // shoulder, elbow, wrist; the long feathers fan out from the wrist, the short ones hang from the arm
      const a = -(up) * D2R, sh = [far ? 8 : 3, -4], e0 = [sh[0] - 13 * Math.cos(a * 0.8 + 0.3), sh[1] + 13 * Math.sin(a * 0.8 - 0.1)], reach = 1 - 0.55 * fold, w0 = [e0[0] + 15 * reach * Math.cos(-0.5 + (1 - reach)) * 0.4, e0[1] + 17 * reach * Math.sin(a) - 1], ang = Math.atan2(Math.sin(a), (far ? 0.12 : -0.35) - fold * 1.4), q = 8;
      for (let i = 0; i < q; i++) { const k = i / (q - 1), n = 40 + i + (far ? 20 : 0); if (gone(n)) continue; const b = ang + (k - 0.12) * (1.25 - 0.95 * fold) * (up >= 0 ? -1 : 1), l = (37 - 11 * k * k) * (1 - 0.1 * fold), r = [lerp(w0[0], e0[0], k * 0.4), lerp(w0[1], e0[1], k * 0.4)], p = T(r[0], r[1]), z = T(r[0] + Math.cos(b) * l, r[1] + Math.sin(b) * l); this.vane(p[0], p[1], z[0], z[1], 2.5 * s, R, { bar: 7 * s, lit: lit - (i % 2 ? 0.5 : 0), bend: 3 * s * (up >= 0 ? 1 : -1) * d }); }
      for (let i = 0; i < 7; i++) { const k = i / 6, n = 60 + i + (far ? 20 : 0); if (gone(n)) continue; const r = [lerp(e0[0] + (w0[0] - e0[0]) * 0.4, sh[0], k), lerp(e0[1] + (w0[1] - e0[1]) * 0.4, sh[1], k)], b = Math.PI - 0.1 + (up >= 0 ? 0.55 : -0.5) * (1 - k * 0.7), l = 21 - 5 * k, p = T(r[0], r[1]), z = T(r[0] + Math.cos(b) * l, r[1] - Math.sin(b) * l * (up >= 0 ? 0.6 : 1)); this.vane(p[0], p[1], z[0], z[1], 2.6 * s, R, { bar: 6 * s, lit: lit - (i % 2 ? 0.4 : 0) }); }
      const arm = [sh, e0, w0].map(c => T(c[0], c[1])); for (let j = 0; j < 2; j++) for (let k = 0; k <= 1; k += 0.05) { const X = lerp(arm[j][0], arm[j + 1][0], k), Y = lerp(arm[j][1], arm[j + 1][1], k), r = (j ? 3 - 1.2 * k : 3.6 - 0.6 * k) * s; for (let v = -r; v <= r; v += 0.7) for (let u = -r; u <= r; u += 0.7) if (u * u + v * v < r * r) this.put(X + u, Y + v, C[clamp(Math.round(3.4 + lit - v / r * 1.4 + ((X + u + (Y + v) * 2 | 0) % 4 === 0 ? -1 : 0)), 1, 5)], 0.55); }
    };
    wing((o.up || 0) + 12, -1.2, true);
    // the tail, fanned
    const sp = o.tail == null ? 0.6 : o.tail; for (let i = 0; i < 6; i++) { if (gone(i)) continue; const b = Math.PI + (i / 5 - 0.5) * (0.35 + 1.1 * sp), p = T(-9, 1), z = T(-9 + Math.cos(b) * 24, 1 + Math.sin(b) * 24); this.vane(p[0], p[1], z[0], z[1], 2.6 * s, R, { bar: 6 * s, lit: i % 2 ? -0.3 : -0.8 }); }
    // the body: pale in front with dark streaks; the head, its hooked beak, its eye
    const E = (cx, cy, rx, ry, f) => { for (let v = -ry; v <= ry; v += 0.6) for (let u = -rx; u <= rx; u += 0.6) { const e = (u / rx) ** 2 + (v / ry) ** 2; if (e <= 1) { const p = T(cx + u, cy + v), c = f(u / rx, v / ry, e); if (c) this.put(p[0], p[1], c, 0.6); } } };
    if (!(eat > 0.7)) { E(0, 0, 13, 7, (u, v, e) => (e > 0.86 ? C[1] : v > -0.15 ? K[clamp(Math.round(4 - v * 1.6 - (((u * 9 | 0) + (v * 7 | 0)) % 3 === 0 ? 2 : 0)), 1, 5)] : C[clamp(Math.round(3 - v), 1, 5)])); E(14, -4, 6, 5.4, (u, v, e) => (e > 0.84 ? C[1] : v > 0.25 ? K[4] : C[v < -0.4 ? 4 : 3]));
      for (let i = 0; i < 6; i += 0.5) for (let v = -2.2 + i * 0.34; v <= 1.6 - i * 0.12; v += 0.5) { const p = T(19 + i, -3.4 + v + i * i * 0.09); this.put(p[0], p[1], G[i > 4 ? 1 : v < -0.4 ? 5 : 3], 0.7); } const ey = T(16.5, -5.4); this.put(ey[0], ey[1], G[5], 0.8); this.put(ey[0] - d, ey[1], G[4], 0.8); this.put(ey[0], ey[1] - 1, C[0], 0.8); this.put(ey[0] - d, ey[1] - 1, C[0], 0.8); }
    // its feet
    const cl = o.claw || 0; if (cl > 0.05 && !(eat > 0.6)) for (const j of [-3, 4]) { const h = T(1 + j, 4), f = T(7 + j + 6 * cl, 7 + 9 * cl); for (let k = 0; k <= 1; k += 0.018) { const r = (k < 0.62 ? 3.4 - 2.6 * k : 1.3) * s; for (let v = -r; v <= r; v += 0.6) this.put(lerp(h[0], f[0], k) + v, lerp(h[1], f[1], k), k < 0.62 ? K[clamp(Math.round(3.4 - v / r * 1.4 - ((k * 40 + v | 0) % 5 === 0 ? 1.4 : 0)), 1, 5)] : G[v < 0 ? 5 : 3], 0.6); } for (let c = -1; c <= 1; c++) for (let k = 0; k <= 1; k += 0.05) { const a = ti + 0.9 + c * 0.6, r = 8 * k * s, bd = 3 * k * k * s; this.put(f[0] + d * (Math.cos(a) * r - bd * 0.5), f[1] + Math.sin(a) * r + bd * 0.2, G[k > 0.62 ? 0 : 4], 0.7); this.put(f[0] + d * (Math.cos(a) * r - bd * 0.5) + 1, f[1] + Math.sin(a) * r + bd * 0.2, G[k > 0.62 ? 1 : 3], 0.7); } }
    wing(o.up || 0, 0, false);
  }
  // A SMALL BIRD (one of her arrows with its wings open): up: how its wings are held, -1 .. 1
  bird(x, y, s, a, d, up, R = TeL.L) {
    const C = Duo.ramp(R), ca = Math.cos(a), sa = Math.sin(a), T = (u, v) => [x + (u * ca - v * d * sa) * s, y + (u * sa + v * d * ca) * s], F = (r, z, w, l) => { const p = T(r[0], r[1]), q = T(z[0], z[1]); this.vane(p[0], p[1], q[0], q[1], w * s, R, { lit: l }); };
    F([-3, 0], [-13, 1.5], 1.7, -0.6); F([-3, -0.6], [-13, -2], 1.7, 0); for (let i = 0; i < 4; i++) F([1 - i, -1], [-3 - 4 * i + 3, -1 - up * (13 - 2.4 * i)], 1.7, -1); for (let u = -5; u <= 6; u += 0.5) for (let v = -3; v <= 3; v += 0.5) if ((u / 6) ** 2 + (v / 2.9) ** 2 < 1) { const p = T(u, v); this.put(p[0], p[1], C[v > 0.6 ? 5 : v < -1.4 ? 3 : 4], 0.6); }
    for (let u = -2.6; u <= 2.6; u += 0.5) for (let v = -2.4; v <= 2.4; v += 0.5) if (u * u + v * v < 6) { const p = T(6.4 + u, -1.4 + v); this.put(p[0], p[1], C[v > 0.8 ? 5 : 4], 0.6); } for (let i = 0; i < 3.4; i += 0.5) { const p = T(8.6 + i, -1); this.put(p[0], p[1], Duo.ramp(TeL.B)[4], 0.7); } { const p = T(7.2, -2); this.put(p[0], p[1], C[0], 0.8); }
    for (let i = 0; i < 5; i++) F([2 - i * 1.2, -0.4], [-2.4 - 3.4 * i + 3, -0.4 - up * (15 - 2.2 * i)], 1.9, i % 2 ? 0 : 0.6);
  }
}

// ---------------------------------------------------------------- her side of it: when it leaves the bow, where from, what it does when it's missed
const TeM = {
  OLD: PtK.old('archer'), FLY: 0.05,
  fin(id, gap, def, o = {}) {
    if (this.OLD || typeof HERO_FIN === 'undefined' || !MOVES[id]) return; HERO_FIN[id] = Object.assign({ who: 'archer', fx: 'none', gap, end: 0.9 }, o); HERO_FIN[id].def = Object.assign({ input: 'auto', wt: 7, wind: -0.1, sfx: 'swish' in SOUNDS ? 'swish' : 'windA', fin: id }, def); const m = MOVES[id], n = m.blows.filter(b => b.input === 'hold').length;
    if (id !== KITS.archer.basic && !/one more hit/i.test(m.note || '')) m.note = (m.note ? m.note + ' ' : '') + (o.note || (n > 1 ? 'Make every shot Clean for one more hit.' : 'Make the shot Clean for one more hit.'));
  },
  P(L) { for (const n in L) ARCH_POSES[n] = Object.assign(castPose(Object.assign({ jy: 0, roll: 0, piv: 20, ha: 0, haA: 0 }, L[n].from ? ARCH_POSES[L[n].from] : ARCH_POSES.idle, L[n], { from: undefined }))); },
  k: SiM.k, y: f => f.y - (f.up || 0) - lerp(24, f.v.art && f.v.art.hitY || 25, 0.5),
  // where her arrow's head is as she's drawn just now
  tip(S) { const v = S.v, p = v.p; if (!p) return [v.x + S.d * 20, v.y - 22]; const c = ART.archer.crystal(p); return [v.x + (v.flip ? -1 : 1) * c.x, v.y + (v.lift || 0) + c.y]; },
  // is the string still back; and when it was let go (on the move's clock), or null. A shot held too long, or let go far too soon, isn't one: that's lost(S, i)
  drawn: b => b.input === 'hold' && b.holdT != null && b.pressT == null && !b.grade && b.over == null,
  ok: b => b.over == null && b.grade !== 'miss' && b.grade !== 'wrong',
  rel(S, i, fly = this.FLY) { const b = S.a.blows[i]; if (!b || this.drawn(b) || !this.ok(b)) return null; const B = PtK.base(S, View.F.t), L = b.L - B; if (S.a.done && !b.grade) return null; return b.pressT != null && b.pressT - B > L - fly ? b.pressT - B : L - fly; },
  lost(S, i) { const b = S.a.blows[i]; if (!b || this.ok(b) || b.input !== 'hold') return null; const B = PtK.base(S, View.F.t); return b.over != null ? b.over - B : b.L - B; },
  // called every frame (tick): remembers where each shot left from, and is heard
  tick(S, T, o = {}) {
    const M = S.mem.sh || (S.mem.sh = {}); S.a.blows.forEach((b, i) => {
      if (b.def.input !== 'hold' && !(o.also || []).includes(i)) return; const m = M[i] || (M[i] = {}); if (m.gone) return; const r = b.def.input === 'hold' ? this.rel(S, i, o.fly) : S.at[i] - (o.fly || this.FLY), l = this.lost(S, i);
      if (l != null && T >= l) { m.gone = 'lost'; m.t = l; m.from = m.from || this.tip(S); S.snd('twang'); S.snd('teFlop', null, 0.1); return; } if (r == null || T < r) { m.from = this.tip(S); return; } m.from = m.from || this.tip(S); m.gone = 'shot'; m.t = r; if (!(o.mute || []).includes(i)) S.snd(o.snd || 'teLoose', o.k == null ? i : o.k);
    });
    if (S.x && !o.noX) { const m = M.x || (M.x = {}); if (!m.gone) { m.from = T < S.x - 0.02 || !m.from ? this.tip(S) : m.from; if (T >= S.x - (o.fly || this.FLY)) { m.gone = 'shot'; m.t = S.x - (o.fly || this.FLY); S.snd(o.xsnd || 'teHeavy'); } } }
  },
  at: (S, i) => (i === 'x' ? S.x : S.at[i]),
  shot(S, i) { const m = S.mem.sh && S.mem.sh[i]; return m && m.gone === 'shot' ? m : null; },
  // the arrow on its way from the bow to [x, y]: drawn while it flies, with the air behind it; and the air a while longer. Gives how far it has got (1: there)
  fly(B, S, i, T, to, o = {}) { const m = this.shot(S, i); if (!m) return 0; const d = T - m.t, f = o.fly || this.FLY, L = clamp(this.at(S, i) - m.t, 0.03, f), k = clamp(d / L, 0, 1), a = Math.atan2(to[1] - m.from[1], to[0] - m.from[0]), x = lerp(m.from[0], to[0], k), y = lerp(m.from[1], to[1], k); B.wake(m.from[0], m.from[1], x, y, Math.max(0, d - L), Object.assign({ seed: i === 'x' ? 9 : i + 1 }, o.wake)); if (k < 1 && d >= 0) B.arrow(x, y, a, o); return k; },
  // one that was no good: it wags, dips, and slides along the floor
  wide(B, S, i, T) {
    const m = S.mem.sh && S.mem.sh[i]; if (!m || m.gone !== 'lost') return; const dt = T - m.t; if (dt < 0 || dt > 1.15) return; const f = S.foe(), x1 = lerp(m.from[0], f.x, m.from[1] < f.y - 90 ? 0.8 : 0.64), y1 = S.tgt.y + 3, F = 0.38, k = Math.min(1, dt / F), pt = s => [lerp(m.from[0], x1, s), lerp(m.from[1], y1, 0.55 * s + 0.45 * s * s * s) + Math.sin(s * 15 + i) * 5 * (1 - s) - 10 * Math.sin(Math.PI * s)];
    if (k < 1) { const p = pt(k), r = pt(Math.max(0, k - 0.05)); B.arrow(p[0], p[1], Math.atan2(p[1] - r[1], p[0] - r[0]) + Math.sin(dt * 48) * 0.34, {}); B.wake(r[0], r[1], p[0], p[1], 0.1, { n: 1 }); return; } const e = dt - F, sl = 20 * (1 - Math.exp(-e * 7)); if (e > 0.55 && Math.floor(e * 26) % 2) return; B.arrow(x1 + S.d * sl, y1, (S.d > 0 ? 0.16 : Math.PI - 0.16) + Math.sin(e * 50) * 0.1 * Math.max(0, 1 - e * 4), {}); B.chips(x1, y1, e, 5, { a: -90 - 30 * S.d, fan: 60, v: 90, s: 1.8, R: TeL.K, life: 0.4 });
  },
  // an arrow standing in somebody: [dx, dy] from their feet, at angle a; it shakes when it goes in, and turns with them
  stuck(B, S, f, dx, dy, a, dt, o = {}) { if (dt < 0) return; const r = (f.v.p && f.v.p.roll || 0) * D2R * (f.v.flip ? -1 : 1), pv = f.v.p && f.v.p.piv || 20, X = dx, Y = dy + pv, c = Math.cos(r), s = Math.sin(r), w = Math.sin(dt * 70) * 0.11 * Math.max(0, 1 - dt / 0.35); B.arrow(f.x + X * c - Y * s, f.y - (f.up || 0) + X * s + Y * c - pv, a + r, Object.assign({ bend: w * 22 }, o)); },
  // THE CAMERA goes with the shot: both of them in the picture while she draws, then over to who was hit as it lands (never back and forth between the two). L: when it lands; o.z, o.az: how close; o.hold: how long it stays
  both(S, T, o = {}) { const f = S.foe(S.tgt), w = Math.abs(f.x - S.x0) + (o.pad || 130), z = clamp(AW / w, 1.05, o.max || 1.9); return [T, lerp(S.x0, S.tgt.x, o.at || 0.48), o.y == null ? lerp(S.y0, S.tgt.y, 0.5) - 28 : o.y, z, o.ease || 'io']; },
  cam(S, L, o = {}) { const X = S.tgt.x, f = S.foe(), x = o.x == null ? X - S.d * 34 : o.x, y = o.y == null ? f.cy - 6 : o.y, t0 = o.t0 == null ? L - 0.62 : o.t0, z = (o.z || 1.2) * 1.86, A = this.both(S, L - 0.16, o.aim); return [[Math.max(0, t0)], A, [L - 0.04, A[1], A[2], A[3] * 1.015, 'lin'], [L + 0.1, x, y, z, 'out'], [L + (o.hold || 0.4), x, y, z * 0.98, 'lin']]; },
  // somebody is high up: her at the left edge, and them left of where the party's names and HP are
  high(S, T, y, z = 1.5, ease = 'io', at = 0.8) { const w = Math.abs(S.tgt.x - S.x0), Z = Math.min(z, AW * 0.8 / Math.max(120, w)); return [T, lerp(S.x0, S.tgt.x, at), y, clamp(Z, 1.1, z), ease]; },
  back: (S, T) => [[T + 0.36]],
  in: (S, i) => S.g[i] !== 0,          // (blow i didn't miss, as far as anybody knows)
  me: (S, J) => J.L.findIndex(L => L.u === S.tgt),
  knock(S, J, i, T, by = 8, back = 0.3) { J.go(i, T, { x: J.of(i).x + S.d * by, t: 0.07, then: 'rest' }); if (back) J.home(i, T + 0.24, back); },
};
