'use strict';
// SIMON'S LINES (2026-12-29, docs/plan/91-every-move-again-simon.md). Everything he does is a line: long, thin, white in the middle, violet at its edge. A line he has
// cut HANGS where he cut it; when it goes it breaks up into diamonds along its length, and they fall. When he turns, the sword leaves a ribbon that goes ROUND people.
// Everything is drawn onto one sheet at a time, so where two lines cross it's brighter, not messier:
//   SiL.sheet(q, P => { P.needle(...); P.star(...); P.band(...); })
const SiL = {
  V: ['#1b0c33', '#371873', '#6a34cf', '#a074ff', '#d2b8ff', '#f3eaff', '#ffffff'], G: ['#1f0c30', '#6a2c58', '#c47a1c', '#f0b03c', '#ffdc84', '#fff3c4', '#ffffff'],
  R: ['#240611', '#5c0c24', '#a81a34', '#e2424a', '#ff8d78', '#ffd2bc', '#fff4ea'], I: ['#101c3c', '#24487c', '#4a88c4', '#86c4ea', '#c0e8fa', '#ecfbff', '#ffffff'],
  // what color blow i's line is: gold when it left a gold Mark
  col: (S, i) => { const b = S.a.blows[i]; return b && b.perfect && b.def.mark ? SiL.G : SiL.V; },
  // how long since the lines began to let go (under 0: they haven't): just after the extra hit, or wait seconds after the last one that landed
  go(S, T, wait = 0.42) { if (S.x) return T - S.x - 0.05; if (S.outAt == null && !(S.a.bi >= S.n)) return -1; const l = Math.max(0, ...S.t.filter((t, i) => S.g[i] > 0)); return T - l - wait; },
  s01: x => smooth(clamp(x, 0, 1)), out: x => 1 - (1 - clamp(x, 0, 1)) ** 3, k01: (t, a, b) => clamp((t - a) / (b - a), 0, 1),
  // gold for as many of n as there were gold Marks' share, violet for the rest
  // A SHARD, for whatever bursts: cut like a stone, a lit side, a dark side and a bright ridge. a: which way it points (radians), from l0 to l1 out of (x, y), w half its width.
  // dim 0..1: it goes dark and is hollowed out from the middle, in dots. f(X, Y, i): puts step i of a ramp there, top: the lightest it may use
  thorn(x, y, a, l0, l1, w, dim, top, f) {
    const c = Math.cos(a), s = Math.sin(a), up = -c * 0.5 - s, L = l1 - l0, lit = s * 0.5 - c > 0 ? 1 : -1; if (L < 2 || w < 0.4) return;
    for (let u = 0; u <= L; u += 0.62) { const e = u / L, W = w * (e < 0.24 ? 0.36 + 0.64 * (e / 0.24) : 1 - (e - 0.24) / 0.76), go = 1 - dim * (1.35 - e); for (let v = -W; v <= W; v += 0.62) { const X = x + c * (l0 + u) - s * v, Y = y + s * (l0 + u) + c * v, n = v / Math.max(0.6, W); if (go < 1 && bayer(X, Y) > go) continue; const side = n * lit > 0.12 ? 3.7 : n * lit < -0.12 ? 1.9 : 5.4; f(X, Y, clamp(Math.round(side + 0.7 * up - 1.1 * e - (Math.abs(n) > 0.78 ? 0.9 : 0) - 0.8 * dim + (bayer(X, Y) - 0.5) * 0.9), 0, top)); } }
  },
  tone(S, i, n) { return S.marks && i < Math.round(n * S.gold / S.marks) ? this.G : this.V; },
  _B: [], _d: 0,
  sheet(q, f) {
    const M = 48, W = AW + M * 2, H = AH + M * 2, d = this._d++; let B = this._B[d]; if (!B) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); B = this._B[d] = new SiSheet(c, g, W, H, M); }
    try { B.x0 = W; B.y0 = H; B.x1 = B.y1 = -1; f(B); B.show(q); } finally { this._d--; }
  },
  // points for a band: round somebody at height y (a0, a1 in degrees: 0 faces us, 90 to the right, 180 behind them), rising to y1 on the way if it's given
  round(x, y, rx, ry, a0, a1, o = {}) { const n = o.n || Math.max(12, Math.ceil(Math.abs(a1 - a0) / 7)), P = [], y1 = o.y1 == null ? y : o.y1, r1 = o.r1 == null ? rx : o.r1; for (let i = 0; i <= n; i++) { const k = i / n, a = lerp(a0, a1, k) * D2R, r = lerp(rx, r1, k), z = Math.cos(a), X = Math.sin(a) * r; P.push([x + X, lerp(y, y1, k) + z * ry * r / rx + X * (o.tilt || 0), z]); } return P; },
  // through three or more places, smoothly
  curve(L, n = 40) { const P = [], m = L.length - 1; for (let i = 0; i <= n; i++) { const u = i / n * m, j = Math.min(m - 1, Math.floor(u)), t = u - j, a = L[Math.max(0, j - 1)], b = L[j], c = L[j + 1], d = L[Math.min(m, j + 2)], f = k => 0.5 * (2 * (b[k] || 0) + ((c[k] || 0) - (a[k] || 0)) * t + (2 * (a[k] || 0) - 5 * (b[k] || 0) + 4 * (c[k] || 0) - (d[k] || 0)) * t * t + (3 * (b[k] || 0) - (a[k] || 0) - 3 * (c[k] || 0) + (d[k] || 0)) * t * t * t); P.push([f(0), f(1), f(2) || 1e-6]); } return P; },
  // a line through (x, y): a its angle in degrees (0 level, 90 upright), L how long each way (or [back, on]), d which way it went
  thru(x, y, a, L, d = 1, w = 3, R) { const c = Math.cos(a * D2R) * d, s = Math.sin(a * D2R), b = Array.isArray(L) ? L : [L, L]; return { x0: x - c * b[0], y0: y - s * b[0], x1: x + c * b[1], y1: y + s * b[1], w, R }; },
  // one of him made of violet light, clear, standing in a pose: k how strong
  ghost(q, S, pose, x, y, k, o = {}) { if (k <= 0.03) return; const st = Duo.poseSt(S.v || S.actor || View.of(S.a.actor), pose), R = o.R || this.V, m = o.m || [R[0], R[1], R[2], R[3], R[4]]; const e = o.rim == null ? R[5] : o.rim; if (e) Duo.blit(q, st, x + (o.flip ? 1 : -1), y, { col: e, flip: o.flip, roll: o.roll, piv: o.piv, alpha: k * 0.8, sc: o.sc }); Duo.blit(q, DuoFoe.made(st, m), x, y, { flip: o.flip, roll: o.roll, piv: o.piv, alpha: k * (o.solid ? 1 : 0.72), sc: o.sc }); },
  // where a cut went through somebody: a thin bright line across their own body through (x, y) (from their feet), at angle a in degrees. k 1 just now .. 0 gone
  wound(q, v, x, y, a, k, R = this.V, w = 2.2) { if (k <= 0 || !v || !v.st) return; const C = Duo.ramp(R), A = a * D2R * (v.flip ? -1 : 1), ca = Math.cos(A), sa = Math.sin(A), X0 = v.flip ? -x : x, W = w * (0.3 + 0.7 * k); AF.onBody(q, v, (X, Y) => { const d = Math.abs(-(X - X0) * sa + (Y - y) * ca); if (d > W + 2.2 * k) return 0; if (d > W) return k > 0.45 && bayer(X, Y) < 0.5 ? C[2] : 0; return C[clamp(3 + (1 - d / W) * 3.4 * k | 0, 2, 6)]; }); },
};
class SiSheet {
  constructor(c, g, W, H, M) { this.c = c; this.g = g; this.W = W; this.H = H; this.M = M; this.im = g.createImageData(W, H); this.D = new Uint32Array(this.im.data.buffer); this.Z = new Float32Array(W * H); }
  dot(x, y, v, C) { const X = Math.round(x) + this.M, Y = Math.round(y) + this.M; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return; const p = Y * this.W + X; if (v <= this.Z[p]) return; this.Z[p] = v; this.D[p] = C[v >= 1 ? 6 : v < 0 ? 0 : v * 7 | 0]; if (X < this.x0) this.x0 = X; if (X > this.x1) this.x1 = X; if (Y < this.y0) this.y0 = Y; if (Y > this.y1) this.y1 = Y; }
  show(q) { const { x0, y0, x1, y1, W } = this; if (x1 < 0) return; const w = x1 - x0 + 1, h = y1 - y0 + 1; this.g.putImageData(this.im, 0, 0, x0, y0, w, h); q.drawImage(this.c, x0, y0, w, h, x0 - this.M, y0 - this.M, w, h); for (let y = y0; y <= y1; y++) { this.D.fill(0, y * W + x0, y * W + x1 + 1); this.Z.fill(0, y * W + x0, y * W + x1 + 1); } }
  // A NEEDLE. w: half its width at its thickest (peak: how far along that is). from, to: how much of it there is. v: how bright. ends 'both' are thin
  needle(x0, y0, x1, y1, w, R, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return; const C = Duo.ramp(R || SiL.V), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, from = Math.max(0, o.from || 0), to = Math.min(1, o.to == null ? 1 : o.to), pk = o.peak || 0.5, br = o.v == null ? 1 : o.v, N = Math.ceil(L * 1.3), ex = o.ex || 0.8; if (to <= from || br <= 0.02) return;
    for (let i = Math.floor(from * N); i <= to * N; i++) {
      const s = i / N; if (s < from) continue; const f = s < pk ? s / pk : (1 - s) / (1 - pk), pr = Math.pow(Math.max(0, f), ex), hw = w * pr, x = lerp(x0, x1, s), y = lerp(y0, y1, s), e = br * (0.42 + 0.58 * Math.min(1, pr * 1.7)); if (o.gap && o.gap(s)) continue;
      if (o.dark !== 0 && hw > 0.55) for (const u of [hw + 0.8, -hw - 0.8]) this.dot(x + nx * u, y + ny * u, 0.05, C); if (hw < 0.75) { this.dot(x, y, e * (0.55 + 0.45 * hw / 0.75), C); continue; } const M = Math.ceil(hw * 1.5); for (let j = -M; j <= M; j++) { const u = j / 1.5; if (Math.abs(u) > hw) continue; const a = Math.abs(u) / hw; this.dot(x + nx * u, y + ny * u, e * (1 - 0.62 * a * a - 0.06), C); }
    }
  }
  // A LINE THAT HANGS: L is { x0, y0, x1, y1, w, R }, dt seconds since it was cut (it's drawn from its start to its end in a blink, thick, then thins to a thread that
  // glints), go: seconds since it began to break up (under 0: it hasn't). o.life: how long that takes, o.fall: how hard they drop, o.fly: how far apart they go
  hang(L, dt, go = -1, o = {}) {
    if (dt < 0) return; const R = L.R || SiL.V, life = o.life || 0.6, sd = o.seed || 1; if (go >= life) return; const W = Math.hypot(L.x1 - L.x0, L.y1 - L.y0) || 1;
    if (go < 0) { const th = 0.3 + 0.7 * Math.exp(-dt * 11), to = clamp(dt / (o.draw || 0.05), 0.06, 1); this.needle(L.x0, L.y0, L.x1, L.y1, L.w * th, R, { to, v: 0.74 + 0.26 * Math.exp(-dt * 8), peak: L.peak, from: o.from || 0 }); if (dt > 0.12) { const g = ((dt * 1.5 + sd * 0.37) % 1.6) - 0.3; if (g > 0 && g < 1) this.needle(L.x0, L.y0, L.x1, L.y1, L.w * 0.62, R, { from: g - 0.07, to: g + 0.07, v: 1, peak: L.peak }); } return; }
    const n = Math.max(4, Math.round(W / (o.each || 8))), ca = (L.x1 - L.x0) / W, sa = (L.y1 - L.y0) / W, C = Duo.ramp(R), k = go / life;
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, h = hash2(i, sd, 71), h2 = hash2(i, sd, 72), h3 = hash2(i, sd, 73), late = 0.16 * h3, q = clamp((go - late * life) / (life * (0.62 + 0.38 * h)), 0, 1); if (q >= 1) continue; const e = 1 - (1 - q) ** 2, side = (h2 - 0.5) * 2, fly = (o.fly == null ? 14 : o.fly) * e, x = lerp(L.x0, L.x1, s) - sa * side * fly + ca * (h - 0.5) * fly * 0.9, y = lerp(L.y0, L.y1, s) + ca * side * fly * 0.8 + (o.fall == null ? 34 : o.fall) * q * q * (0.6 + h), f = Math.min(1, Math.min(s, 1 - s) * 4 + 0.35); this.dia(x, y, (W / n * 0.62 + 1.5) * f * (1 - 0.55 * q), Math.max(0.9, L.w * 0.7) * (1 - 0.6 * q), Math.atan2(sa, ca) + (h - 0.5) * 5 * q, C, 0.95 - 0.5 * q); }
  }
  // a diamond: a half its length, b half its width, one side of it lit
  dia(x, y, a, b, ang, C, v = 0.9) { if (a < 0.5) return; if (typeof C[0] === 'string') C = Duo.ramp(C); const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.ceil(Math.max(a, b)); if (r <= 1) { this.dot(x, y, v, C); return; } for (let Y = -r; Y <= r; Y++) for (let X = -r; X <= r; X++) { const u = X * ca + Y * sa, w = -X * sa + Y * ca, d = Math.abs(u) / a + Math.abs(w) / Math.max(0.7, b); if (d > 1) continue; this.dot(x + X, y + Y, v * (w < 0 ? 1 : 0.62) * (d > 0.72 && a > 3 ? 0.8 : 1), C); } }
  // the four-pointed star: r how far its long points go, k how alive (0 .. 1)
  star(x, y, r, k, R, o = {}) { if (k <= 0.02) return; const a = (o.a || 0) * D2R, C = R || SiL.V; for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, l = r * k * (i % 2 ? (o.tall || 1) : 1); this.arm(x, y, t, l, clamp(r * 0.075, 1.1, 3.6) * (0.5 + 0.5 * k), C); } if (r > 12) for (let i = 0; i < 4; i++) this.arm(x, y, a + (i + 0.5) * Math.PI / 2, r * 0.3 * k, clamp(r * 0.05, 0.8, 2), C); this.dia(x, y, clamp(r * 0.1, 1.5, 4), clamp(r * 0.1, 1.5, 4), 0, C, 1); }
  arm(x, y, t, l, w, R) { const C = Duo.ramp(R), N = Math.ceil(l * 1.3), ca = Math.cos(t), sa = Math.sin(t); for (let i = 0; i <= N; i++) { const s = i / N, hw = w * (1 - s) ** 2.4, d = s * l, v = 1 - 0.5 * s; if (hw < 0.6) { this.dot(x + ca * d, y + sa * d, v * (0.8 - 0.3 * s), C); continue; } for (let j = -Math.ceil(hw * 1.5); j <= hw * 1.5; j++) { const u = j / 1.5; this.dot(x + ca * d - sa * u, y + sa * d + ca * u, v * (1 - 0.5 * Math.abs(u) / hw), C); } } }
  // A RIBBON along pts [x, y, z]: z over 0 is the near side, under 0 the far side (side: draw only that half). W: half its width at its widest. o.vert: its width goes up
  // and down (a turn seen from the side) instead of across the way it goes. from, to: how much of it there is; the end at `to` is where the sword is just now. sheer: 0 .. 1 how much you
  // see through it. edge: which edge is the bright one (1 or -1). k: how alive
  band(pts, W, R, o = {}) {
    const n = pts.length - 1, from = o.from || 0, to = o.to == null ? 1 : o.to, side = o.side || 0, k = o.k == null ? 1 : o.k; if (n < 1 || to - from < 0.01 || k <= 0.03) return; const C = Duo.ramp(R || SiL.V), edge = o.edge || -1, sh = o.sheer == null ? 0.45 : o.sheer, pk = o.peak || 0.72, len = []; let L = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); len.push(d); L += d; }
    // (round a bend its outer edge is longer than its middle: the way across it turns with the bend, and it's drawn closer together there, so there are no gaps along that edge)
    const V = [], T = [], K = []; for (let i = 0; i < n; i++) V.push(Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])); const da = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }; for (let i = 0; i <= n; i++) { const d = i && i < n ? da(V[i - 1], V[i]) : 0; T.push(Math.abs(d) < 0.7 ? d / 2 : 0); }
    for (let i = 0; i < n; i++) { const b = (Math.abs(T[i]) + Math.abs(T[i + 1])) * W / (len[i] || 1); K.push(b < 0.25 ? 1 : b < 0.8 ? 2 : 3); }
    const N = Math.ceil(L * 1.35); let i = 0, d0 = 0; for (let s = Math.max(0, Math.floor(from * N)); s <= Math.min(1, to) * N; s += 1 / K[i]) {
      const u = s / N, d = u * L; if (u < from) continue; while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; } const m = len[i] ? clamp((d - d0) / len[i], 0, 1) : 0, A = pts[i], B = pts[i + 1], z = lerp(A[2] == null ? 1 : A[2], B[2] == null ? 1 : B[2], m); if (side && z * side < 0) continue;
      const x = lerp(A[0], B[0], m), y = lerp(A[1], B[1], m), f = (u - from) / (to - from), pr = o.flat ? Math.min(1, f * 5, (1 - f) * 5) : f < pk ? Math.pow(f / pk, 0.8) : Math.pow(Math.max(0, 1 - (f - pk) / (1 - pk)), 0.55), hw = W * pr * (0.72 + 0.28 * (z + 1) / 2) * (0.35 + 0.65 * k), lit = (0.62 + 0.38 * (z + 1) / 2) * (0.5 + 0.5 * f) * k, an = V[i] - T[i] * (1 - m) + T[i + 1] * m, nx = o.vert ? 0 : -Math.sin(an), ny = o.vert ? 1 : Math.cos(an);
      if (hw < 0.8) { this.dot(x, y, lit * 0.8, C); continue; } const M = Math.ceil(hw * 1.4); for (let j = -M; j <= M; j++) { const w = j / 1.4 / hw; if (Math.abs(w) > 1) continue; const X = x + nx * w * hw, Y = y + ny * w * hw, e = w * edge; if (e > 1 - 1.5 / hw) { this.dot(X, Y, Math.min(1, lit * 1.12), C); continue; } const g = (e + 1) / 2, st = Duo.nz(d * 0.03 + (o.seed || 0), w * 2.2 + 5), v = lit * (0.12 + 0.62 * g * g + (st - 0.5) * 0.36); if (v < 0.05 || bayer(Math.round(X), Math.round(Y)) < sh * (1.15 - g)) continue; this.dot(X, Y, v, C); }
    }
  }
  // A CUT STANDING OPEN: L as in hang, w half how far open it is. Dark in it, and light along its two edges
  slit(L, w, o = {}) {
    const R = L.R || SiL.V, C = Duo.ramp(R), W = Math.hypot(L.x1 - L.x0, L.y1 - L.y0) || 1, nx = -(L.y1 - L.y0) / W, ny = (L.x1 - L.x0) / W, N = Math.ceil(W * 1.3), v = o.v == null ? 1 : o.v; if (w < 0.9) { this.needle(L.x0, L.y0, L.x1, L.y1, Math.max(w, 0.6), R, { v }); return; }
    for (let i = 0; i <= N; i++) { const s = i / N, m = Math.sin(Math.PI * s) ** 1.4, hw = w * m, x = lerp(L.x0, L.x1, s), y = lerp(L.y0, L.y1, s); if (hw < 1.2) { this.dot(x, y, v * (0.5 + 0.4 * m), C); continue; } for (let u = -hw; u <= hw; u += 0.6) { const e = hw - Math.abs(u); this.dot(x + nx * u, y + ny * u, e < 1.3 ? v : e < 2.4 ? v * 0.55 : Math.max(0.03, 0.26 * v * (1 - e / 6)), C); } }
  }
  // A BLADE OF ICE standing on (x, y): h tall, w half its width, leaning lean (its point is lean * h along). It has a light face, a dark face and a bright edge between them, and it covers what's
  // behind it (the others on the sheet are light and don't). k: how far up it has come. eat 0 .. 1: how much of it has gone
  crystal(x, y, h, w, lean, R, o = {}) {
    const k = o.k == null ? 1 : o.k, H = h * k; if (H < 3) return; const C = Duo.ramp(R || SiL.I), d = lean < 0 ? -1 : 1, sd = o.seed || 1, ri = -0.3 + 0.45 * hash2(sd, 3, 5), n = Math.ceil(H), br = o.v == null ? 1 : o.v, eat = o.eat || 0, Ws = this.W;
    for (let j = 0; j <= n; j++) {
      const s = j / n, cx = x + lean * H * Math.pow(s, 1.7), Y = Math.round(y - H * s) + this.M, hw = w * Math.pow(1 - s, 0.62) * (s < 0.12 ? 0.84 + 1.3 * s : 1) * (0.5 + 0.5 * k); if (Y < 0 || Y >= this.H) continue; const a = Math.round(cx - hw), e = Math.round(cx + hw), N = Math.max(1, e - a);
      for (let X = a; X <= e; X++) {
        const u = ((X - a) / N * 2 - 1) * d, P = X + this.M; if (P < 0 || P >= Ws) continue; if (eat > 0 && Duo.nz(X * 0.16 + sd, (Y - this.M) * 0.16) < eat * 1.15 - 0.08) continue; if (s < 0.1 && bayer(X, Y) > s * 9 + 0.15) continue;
        const cr = Duo.nz(u * 1.6 + sd * 3, s * H * 0.045 + sd), v = X === (d > 0 ? e : a) || s > 0.93 ? 1 : Math.abs(u - ri) * N < 2 ? 0.88 : u > ri ? 0.46 + 0.3 * s + (cr > 0.6 ? 0.2 : 0) : X === (d > 0 ? a : e) ? 0.02 : 0.2 + 0.22 * s + (cr > 0.64 ? 0.2 : 0), q = v * br, p = Y * Ws + P; this.D[p] = C[q >= 1 ? 6 : q * 7 | 0]; this.Z[p] = Math.max(0.3, q * 0.7); if (P < this.x0) this.x0 = P; if (P > this.x1) this.x1 = P; if (Y < this.y0) this.y0 = Y; if (Y > this.y1) this.y1 = Y;
      }
    }
  }
  // A TEAR: ragged, dark inside, its two edges bright. Through (x, y) at angle a (degrees), L long each way, w half its width at the middle. hot: how bright its edges are
  tear(x, y, a, L, w, R, o = {}) {
    if (L < 2 || w < 0.3) return; const C = Duo.ramp(R), ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), N = Math.ceil(L * 2.6), sd = o.seed || 1, hot = o.hot == null ? 1 : o.hot, sh = o.shut || 0;
    for (let i = 0; i <= N; i++) { const s = i / N * 2 - 1, d = s * L, m = Math.pow(1 - Math.abs(s) ** 2.1, 0.8), j = (Duo.nz(d * 0.19 + sd * 7, 3) - 0.5) * 2, j2 = (Duo.nz(d * 0.42 + sd * 3, 9) - 0.5) * 2, off = (Duo.nz(d * 0.09 + sd, 21) - 0.5) * 7, up = w * m * (0.78 + 0.5 * j) * (1 - sh), dn = w * m * (0.78 + 0.5 * j2) * (1 - sh);
      for (let u = -dn - 1.6; u <= up + 1.6; u += 0.6) { const e = u > 0 ? up - u : dn + u, X = x + ca * d - sa * (u + off), Y = y + sa * d + ca * (u + off); if (e < 0) this.dot(X, Y, hot * (0.62 + 0.2 * m), C); else if (e < 1.5) this.dot(X, Y, hot * (0.8 + 0.2 * m), C); else { const st = Duo.nz(u * 0.55 + sd, d * 0.07); this.dot(X, Y, Math.max(0.02, (st > 0.62 ? 0.3 : 0.06) + hot * 0.34 * Math.max(0, 1 - e / 5)), C); } } }
  }
  // drops thrown out both ways, across the way the cut went (angle a): dt since
  drops(x, y, a, dt, n, R, o = {}) { const life = o.life || 0.6; if (dt < 0 || dt > life) return; const C = Duo.ramp(R), g = o.g || 460, L = o.L || 30; for (let i = 0; i < n; i++) { const h = hash2(i, o.seed || 1, 91), h2 = hash2(i, o.seed || 1, 92), h3 = hash2(i, o.seed || 1, 93), s = i % 2 ? 1 : -1, k = (h2 - 0.5) * 2 * L, v = (o.v || 170) * (0.3 + 0.9 * h), b = a * D2R + s * Math.PI / 2 + (h3 - 0.5) * 0.7, X = x + Math.cos(a * D2R) * k + Math.cos(b) * v * dt, Y = y + Math.sin(a * D2R) * k + Math.sin(b) * v * dt + g * dt * dt / 2, r = (o.s || 4.4) * (0.4 + 0.8 * h3) * (1 - dt / life); this.dia(X, Y, r * 1.5, r * 0.5, Math.atan2(Math.sin(b) * v + g * dt, Math.cos(b) * v), C, 0.9 - 0.45 * dt / life); } }
  // a small light that comes and goes: r 1 to 4
  glint(x, y, r, v, R) { const C = Duo.ramp(R || SiL.V); this.dot(x, y, v, C); for (let i = 1; i <= r; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) this.dot(x + a, y + b, v * (1 - i / (r + 1)) * 0.9, C); }
  // thrown up low along the floor, as off a skate: from (x, y), d which way, dt since, n how many, o.up how high, o.far how far
  spray(x, y, d, dt, n, R, o = {}) { const life = o.life || 0.55; if (dt < 0 || dt > life) return; const C = Duo.ramp(R || SiL.V), g = o.g || 520; for (let i = 0; i < n; i++) { const h = hash2(i, o.seed || 1, 81), h2 = hash2(i, o.seed || 1, 82), h3 = hash2(i, o.seed || 1, 83), t = dt - 0.05 * h3, vx = d * (o.far || 110) * (0.25 + 0.95 * h), vy = -(o.up || 90) * (0.3 + 0.9 * h2) * (1 - 0.35 * h); if (t < 0) continue; const X = x + vx * t, Y = y + vy * t + g * t * t / 2; if (Y > y + 3 + h3 * 5) continue; const s = (o.s || 3.4) * (0.5 + h2) * (1 - t / life); this.dia(X, Y, s, s * 0.42, Math.atan2(vy + g * t, vx), C, 0.95 - 0.4 * t / life); } }
}
