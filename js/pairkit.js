'use strict';
// THE PAIR KIT (2026-12-26, docs/plan/89-pair-moves-storm.md). What the pair moves and the team move are built out of. The user: "make them look and
// feel super cool and unique with effects that don't look out of place and look perfectly sculpted for the fight", after the Naruto Storm team ultimates.
//
// A move built on it is a film written as plain functions of its own time T (seconds from the scene's start, the same clock as m.pair's shots). Nothing
// is spawned and forgotten: every picture can be drawn from T alone, so it can be scrubbed, filmed and slowed. A move says:
//   Duo.move('firestorm', { blows, pair: { area, portAt, finish, shots, lines, title, slow, ..., kit: { ... } } })
// and pair.kit holds:
//   setup(S, api, J)      worked out once, on arrival. Returns { actor: keys, partner: keys }, the paths of the two of them. J throws the enemies about
//   poses                 { actor: [[T, pose, in, ease], ...], partner: [...] }
//   turns                 { actor: [[T0, T1, from, to, piv, ease], ...], partner }     whole-body rolls, in degrees
//   back, floor, front, over (q, T, S)     drawn behind everyone (over the field), on the floor, over the fighters, over everything
//   mid                   [{ y(T, S), draw(q, T, S) }]     drawn among the fighters, at the floor line y
//   sets                  [[T0, T1], ...]     while back() paints a place of its own over the field: the field's front, lights and shadows are off
//   sharp                 [[T0, T1], ...]     no depth blur (a far shot, an ink frame)
//   stops                 [[T, real seconds], ...]     everything holds on a hit
//   ink                   [[T, { at(S), tones: [paper, ink, accent], art(q, k, S) }], ...]     three drawings, a 24th of a second each
//   sil                   [[T0, T1, 'actor' | 'partner' | 'foes' | 'all', colour, rim], ...]     flat shapes against a backdrop
//   trails                [[T0, T1, 'actor' | 'partner', ramp, seconds long], ...]     what the blade leaves, from where the blade really was
//   ghosts                [[T0, T1, 'actor' | 'partner'], ...]     afterimages
//   hides(who, T)         who: 'actor', 'partner' or an enemy's number: true while they are out of sight
//   lit(T, v)             { shade, rimL, rimR } while the light on them is the scene's own
//   dark(T)               true while the enemies' own lights are out (lanterns, lit eyes): for a scene that paints over them, or paints them itself
//   shakes, snd, lights   [[T, amp, len], ...]  [[T, sound, options], ...]  [[T, x, y, r, [r, g, b], a, life], ...] (x a function: (S) => [x, y])
//   glow(T, S)            [[x, y, r, [r, g, b], a], ...]     light for as long as something burns
//   punch                 [[T, how much, how long], ...]     the camera jumps in on a hit and settles
//   most                  4             how many enemies there's room for (of a boss with more bodies, the picked one and the biggest)
//   prep                  [fn, ...]     pictures painted ahead, one at a time, while the keys at the start are being pressed
//   tick(S, T, V)
// Enemies hold at 1 HP until the last blow, so the ending always plays. Everything is whole pixels in short ramps; noise is hashed, never random.

const Duo = {
  // ---------------------------------------------------------------- the scene
  live() { const S = PairScene.S; return S && S.ported && S.K ? S : null; },
  T(t) { const S = this.live(); return S ? t - S.t0 : -1; },
  calm() { return Settings.motion === 'reduced'; },
  in(L, T) { if (L) for (const w of L) if (T >= w[0] && T < w[1]) return w; return null; },
  // a move put on the kit: what it has here takes the place of what it had
  move(id, o) {
    const m = MOVES[id] || (MOVES[id] = {}); Object.assign(m, { ownClock: false, qte: null, restaged: true }, o); delete m.qte; if (o.ownClock == null) delete m.ownClock;
    if (m.pair && m.blows) m.blows = m.blows.map(b => b.input === 'press' ? Object.assign({}, b, { input: 'auto' }) : b);          // (2026-12-27, the user: "just the qte at the start and then watching them is fine")
    if (m.pair) { if (!m.pair.keys) m.pair.keys = [[0, 'idle', 0.01]]; psTimes(m.pair); }
    return m;
  },
  who(S, u) { return u === S.a.actor ? 'actor' : S.a.partner && u === S.a.partner ? 'partner' : S.mates ? S.mates[S.mateU.indexOf(u)] || null : null; },
  start(S) {
    const K = S.K = S.P.kit; S.J = new DuoJuggle(S); S.done = new Set(); S.mem = {};
    const api = Object.assign(PairScene.api(S), { S, J: S.J, u: { actor: S.a.actor, partner: S.a.partner } }); S.api = api;
    S.path = K.setup ? K.setup(S, api, S.J) || {} : {};
    S.track = {}; for (const w in K.poses || {}) this.trackOf(S, w);
    if (K.prep && !S.a.duoPrep) S.a.duoPrep = 0; if (K.prep) while (S.a.duoPrep < K.prep.length) K.prep[S.a.duoPrep++]();
  },
  trackOf(S, w) { const P = S.K.poses[w], L = typeof P === 'function' ? P(S) : P, K = L.map(k => ({ t: k[0], pose: k[1], in: k[2] == null ? 0.12 : k[2], ease: k[3] })).sort((a, b) => a.t - b.t); K.move = S.a.move; return (S.track[w] = K); },

  // ---------------------------------------------------------------- where the two of them are, and how they stand
  // keys: [T, x, y, ease, up, flip]. ease: how they got there from the key before: lin, in, out, io, inb, outb, cut; arc60 (a jump 60 high on the
  // way), fall (even across, dropping faster and faster), rise (even across, slowing as they go up)
  walk(K, T) {
    if (!K || !K.length) return null; if (T <= K[0][0]) { const A = K[0]; return { x: A[1], y: A[2], up: A[4] || 0, flip: A[5] == null ? null : A[5], v: 0 }; }
    let i = 0; while (i < K.length - 1 && K[i + 1][0] <= T) i++;
    const A = K[i], B = K[i + 1]; if (!B) return { x: A[1], y: A[2], up: A[4] || 0, flip: A[5] == null ? null : A[5], v: 0 };
    const u = clamp((T - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[3] || 'lin', ua = A[4] || 0, ub = B[4] || 0; let k = u, up;
    if (e.startsWith('arc')) up = lerp(ua, ub, u) + 4 * +e.slice(3) * u * (1 - u);
    else if (e === 'fall') up = lerp(ua, ub, u * u); else if (e === 'rise') up = lerp(ua, ub, 1 - (1 - u) * (1 - u));
    else { k = (psEase[e] || psEase.lin)(u); up = lerp(ua, ub, k); }
    return { x: lerp(A[1], B[1], k), y: lerp(A[2], B[2], k), up, flip: A[5] == null ? null : A[5], v: Math.hypot(B[1] - A[1], ub - ua) / Math.max(0.01, B[0] - A[0]) };
  },
  at(S, w, T) { return this.walk(S.path[w], T); },
  pose(S, w, T, A) {
    const K = S.track[w]; let p; if (K) p = Object.assign({}, poseAt(K, A.poses, A.rest || 'idle', T)); else p = Object.assign({}, A.poses[A.rest || 'idle']);
    const R = S.K.turns && S.K.turns[w]; if (R) for (const r of R) if (T >= r[0] && T < r[1]) { const u = (T - r[0]) / (r[1] - r[0]); p.roll = (p.roll || 0) + lerp(r[2], r[3], (psEase[r[5]] || psEase.lin)(u)); p.piv = r[4] || 24; }
    return p;
  },
  // the blade's grip and point on the stage at T, or null: [[x, y], [x, y]]
  blade(S, w, T) {
    const u = w === 'actor' ? S.a.actor : w === 'partner' ? S.a.partner : S.mateU[S.mates.indexOf(w)], v = u && View.of(u); if (!v || !v.art.edge) return null;
    const p = this.pose(S, w, T, v.art), o = this.at(S, w, T); if (!o) return null; const e = v.art.edge(p), a = e[0], b = e[e.length - 1], f = o.flip ? -1 : 1, r = (p.roll || 0) * D2R, pv = p.piv || 20, jy = p.jy || 0;
    return [a, b].map(c => { let x = c.x, y = c.y; if (r) { const X = x, Y = y + pv, co = Math.cos(r), si = Math.sin(r); x = X * co - Y * si; y = X * si + Y * co - pv; } return [o.x + f * x, o.y - o.up - jy + y]; });
  },

  // ---------------------------------------------------------------- colours, noise
  hex(c, a = 255) { const k = c + a; let v = this._hx.get(k); if (v === undefined) { v = ((a << 24) | (parseInt(c.slice(5, 7), 16) << 16) | (parseInt(c.slice(3, 5), 16) << 8) | parseInt(c.slice(1, 3), 16)) >>> 0; this._hx.set(k, v); } return v; }, _hx: new Map(),
  ramp(R) { let v = this._rm.get(R); if (!v) { v = Uint32Array.from(R, c => this.hex(c)); this._rm.set(R, v); } return v; }, _rm: new WeakMap(),
  // smooth noise, 0 .. 1, repeating every 64, looked up in a picture of it made once (16 steps to a cell): cheap enough for a whole tornado
  nz(x, y) { return (this._nz || this.mkNoise())[(((y * 16) & 1023) << 10) | ((x * 16) & 1023)] * 0.00392156862745098; },
  mkNoise() {
    if (this._nz) return this._nz; const G = new Float32Array(4096), N = new Uint8Array(1048576), X = new Float32Array(16); for (let i = 0; i < 4096; i++) G[i] = hash2(i & 63, i >> 6, 8901); for (let i = 0; i < 16; i++) { const f = i / 16; X[i] = f * f * (3 - 2 * f); }
    for (let y = 0; y < 1024; y++) { const a = (y >> 4) << 6, b = (((y >> 4) + 1) & 63) << 6, fy = X[y & 15]; for (let c = 0; c < 64; c++) { const r = (c + 1) & 63, l0 = G[a + c] + (G[b + c] - G[a + c]) * fy, l1 = G[a + r] + (G[b + r] - G[a + r]) * fy; for (let k = 0; k < 16; k++) N[(y << 10) | (c << 4) | k] = (l0 + (l1 - l0) * X[k]) * 255.99; } }
    return (this._nz = N);
  },
  asin(u) { return this._as[(u + 1) * 512 | 0]; }, _as: Float32Array.from({ length: 1026 }, (_, i) => Math.asin(Math.min(1, Math.max(-1, i / 512 - 1)))),
  fbm(x, y) { return this.nz(x, y) * 0.6 + this.nz(x * 2.1 + 17, y * 2.1 + 5) * 0.28 + this.nz(x * 4.3 + 3, y * 4.3 + 41) * 0.12; },
  // a value 0 .. 1 as a tone of a ramp, its steps broken up by an ordered dither (d: how much, 0 for hard steps)
  tone(R, v, x, y, d = 0.6) { const n = R.length, k = v * n + (bayer(x, y) - 0.5) * d; return R[k < 0 ? 0 : k >= n ? n - 1 : k | 0]; },

  // ---------------------------------------------------------------- pixels
  // W x H pixels at (x0, y0), each fn(x, y) in stage pixels gives a packed colour, or 0 for none
  raster(q, x0, y0, W, H, fn, fill) {
    x0 = Math.round(x0); y0 = Math.round(y0); W = Math.round(W); H = Math.round(H);
    const L = -8, X0 = Math.max(L, x0), Y0 = Math.max(L, y0), X1 = Math.min(AW + 8, x0 + W), Y1 = Math.min(AH + 8, y0 + H), w = X1 - X0, h = Y1 - Y0; if (w <= 0 || h <= 0) return;
    const B = this.buf(w, h), D = B.D, bw = B.w;
    if (!fn) fill(D, bw, X0, Y0, w, h);
    else for (let y = 0; y < h; y++) { const r = y * bw; for (let x = 0; x < w; x++) D[r + x] = fn(X0 + x, Y0 + y); }
    B.g.putImageData(B.im, 0, 0, 0, 0, w, h); q.drawImage(B.c, 0, 0, w, h, X0, Y0, w, h);
  },
  buf(w, h) { const k = w > 340 || h > 200 ? 'big' : 'small', W = k === 'big' ? AW + 16 : 340, H = k === 'big' ? AH + 16 : 200; let B = this['_' + k]; if (!B) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(W, H); B = this['_' + k] = { c, g, im, D: new Uint32Array(im.data.buffer), w: W, h: H }; } return B; },
  // a picture painted once: W x H, paint(put(x, y, packed), D, W, H). Kept under a name
  still(name, W, H, paint) { let c = this._st[name]; if (c) return c; c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer); paint((x, y, k) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) D[y * W + x] = k; }, D, W, H); g.putImageData(im, 0, 0); return (this._st[name] = c); }, _st: {},
  rect(q, x, y, w, h, c) { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  // a filled polygon, a row at a time: no soft edges
  poly(q, P, c) {
    let a = 1e9, b = -1e9; for (const p of P) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; } a = Math.max(-9, Math.ceil(a - 0.5)); b = Math.min(AH + 9, Math.floor(b - 0.5)); q.fillStyle = c; const n = P.length;
    for (let y = a; y <= b; y++) { const Y = y + 0.5, X = []; for (let i = 0; i < n; i++) { const p = P[i], r = P[(i + 1) % n]; if ((p[1] <= Y) !== (r[1] <= Y)) X.push(p[0] + (Y - p[1]) / (r[1] - p[1]) * (r[0] - p[0])); } X.sort((m, k) => m - k); for (let i = 0; i + 1 < X.length; i += 2) { const x0 = Math.round(X[i]), x1 = Math.round(X[i + 1]); if (x1 > x0) q.fillRect(x0, y, x1 - x0, 1); } }
  },
  // a stroke of the brush for ink frames: thick where it's pressed, dry and split at its end. (x0, y0) thick end
  brush(q, x0, y0, x1, y1, w, c, seed) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; q.fillStyle = c;
    for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) { const f = Math.abs(j) / (w + 0.5), len = (1 - f * f * 0.55) * (0.72 + 0.28 * hash2(j, seed, 3)), dry = 0.45 + 0.4 * hash2(j, seed, 4); for (let s = 0; s < L * len; s++) { const k = s / L, th = 1 - k * 0.72; if (f > th) break; if (k > dry && hash2(s >> 3, j, seed + 5) < (k - dry) * 1.7) continue; q.fillRect(Math.round(x0 + (x1 - x0) * k + nx * j), Math.round(y0 + (y1 - y0) * k + ny * j), 2, 2); } }
  },

  // ---------------------------------------------------------------- solid things
  // Smoke, cloud, foam or fire as solid lumps with a light side: balls [x, y, r, depth], ramp dark to light. o: light [x, y, z] (where the light is),
  // rough (how torn the edge is), eat (0 .. 1: how much of it has gone, from the thin places in), seed, t, line (the outline's tone, null for none)
  billow(q, balls, R, o = {}) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of balls) { const r = b[2] * 1.25 + 1; if (b[0] - r < x0) x0 = b[0] - r; if (b[1] - r < y0) y0 = b[1] - r; if (b[0] + r > x1) x1 = b[0] + r; if (b[1] + r > y1) y1 = b[1] + r; }
    x0 = Math.max(-8, Math.floor(x0)); y0 = Math.max(-8, Math.floor(y0)); x1 = Math.min(AW + 8, Math.ceil(x1)); y1 = Math.min(o.floor == null ? AH + 8 : o.floor, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w <= 2 || h <= 2) return;
    const n = w * h; let Z = this._z, V = this._v; if (!Z || Z.length < n) { Z = this._z = new Float32Array(n + 4096); V = this._v = new Float32Array(n + 4096); } Z.fill(-1e9, 0, n);
    const C = this.ramp(R), N = C.length, li = o.light || [-0.5, -0.75, 0.45], ll = Math.hypot(li[0], li[1], li[2]), lx = li[0] / ll, ly = li[1] / ll, lz = li[2] / ll, rough = o.rough == null ? 0.22 : o.rough, eat = o.eat || 0, sd = o.seed || 0, dr = o.t ? o.t * 3 : 0;
    for (let bi = 0; bi < balls.length; bi++) {
      const b = balls[bi], bx = b[0], by = b[1], r = b[2], bz = b[3] || 0; if (r < 1) continue; const R1 = r * (1 + rough), a = Math.max(x0, Math.floor(bx - R1)), c = Math.min(x1, Math.ceil(bx + R1)), e = Math.max(y0, Math.floor(by - R1)), f = Math.min(y1, Math.ceil(by + R1));
      for (let y = e; y < f; y++) { const dy = y + 0.5 - by; for (let x = a; x < c; x++) {
        const dx = x + 0.5 - bx, k = 1 + rough * (this.nz(x * 0.16 + bi * 7 + sd, y * 0.16 - dr) * 2 - 1), rr = r * k, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue;
        const dz = Math.sqrt(rr * rr - d2), z = bz + dz, i = (y - y0) * w + x - x0; if (z > Z[i]) { Z[i] = z; V[i] = (dx * lx + dy * ly + dz * lz) / rr; } } }
    }
    const B = this.buf(w, h), D = B.D, bw = B.w, line = o.line === undefined ? 0 : o.line, lift = o.lift || 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, z = Z[i], j = y * bw + x; if (z < -1e8) { D[j] = 0; continue; }
      if (eat > 0 && this.nz((x + x0) * 0.11 + sd, (y + y0) * 0.11 + 9 - dr) < eat * 1.15 - 0.08) { D[j] = 0; continue; }
      const out = x === 0 || y === 0 || x === w - 1 || y === h - 1 || Z[i - 1] < -1e8 || Z[i + 1] < -1e8 || Z[i - w] < -1e8 || Z[i + w] < -1e8, crease = !out && (Z[i - w] - z > 5 || Z[i - 1] - z > 7 || Z[i + 1] - z > 7);
      if (out && line != null) { D[j] = C[line]; continue; } let k = Math.floor((V[i] * 0.5 + 0.5 + lift) * N + (bayer(x + x0, y + y0) - 0.5) * 0.35); if (crease) k -= 1; D[j] = C[k < 0 ? 0 : k >= N ? N - 1 : k];
    }
    B.g.putImageData(B.im, 0, 0, 0, 0, w, h); q.drawImage(B.c, 0, 0, w, h, x0, y0, w, h);
  },
  // one broken piece of something: a lump with a lit top, a front and a dark side, turned by a (radians). s: half its size
  chunk(q, x, y, s, a, R, seed) {
    const n = 5 + (hash2(seed, 1, 31) * 3 | 0), P = []; for (let i = 0; i < n; i++) { const b = a + i / n * TAU + (hash2(seed, i, 32) - 0.5) * 0.5, r = s * (0.72 + 0.42 * hash2(seed, i, 33)); P.push([x + Math.cos(b) * r, y + Math.sin(b) * r * 0.86]); }
    this.poly(q, P.map(p => [p[0], p[1] + Math.max(1, s * 0.3)]), R[0]); this.poly(q, P, R[2]); const c = [x - s * 0.12, y - s * 0.18];
    for (let i = 0; i < n; i++) { const p = P[i], r = P[(i + 1) % n], mx = (p[0] + r[0]) / 2 - x, my = (p[1] + r[1]) / 2 - y, l = (-mx * 0.5 - my * 0.86) / (s || 1); if (l > 0.45) this.poly(q, [p, r, c], R[4] || R[3]); else if (l > 0.05) this.poly(q, [p, r, c], R[3]); else if (l < -0.4) this.poly(q, [p, r, c], R[1]); }
  },
  // A rock flying: r big, turned by a, in the colours R (5 or more, dark to light): broken faces with cracks between them, the side toward the light (lx, ly) always lit.
  // i: which one of six. Kept in eight turns and a few sizes; under 6 it's a chunk
  rock(q, x, y, r, a, R, i = 0, lx = -0.42, ly = -0.9) {
    if (x < -r - 12 || x > AW + r + 12 || y < -r - 12 || y > AH + r + 12) return; if (r < 6) return this.chunk(q, x, y, r, a, R, i); const Z = [7, 10, 14, 20, 28, 40, 56, 80], s = Z.reduce((b, z) => (Math.abs(z - r) < Math.abs(b - r) ? z : b), 7), st = Math.round(a / (TAU / 8)), n = ((st % 8) + 8) % 8, m = i % 6, W = Math.ceil(s * 2.6), key = 'dkRock' + R[1] + R[R.length - 1] + '_' + m + '_' + s + '_' + n + '_' + Math.round(lx * 4) + '_' + Math.round(ly * 4);
    const c = this.still(key, W, W, put => { const K = this.ramp(R), t = R.length - 1, o = W / 2, C = Math.cos(n * TAU / 8), N = Math.sin(n * TAU / 8), F = Array.from({ length: 9 }, (_, j) => { const b = j / 9 * TAU + 0.5 * hash2(m, j, 841), d = j % 3 ? 0.72 : 0.3; return [Math.cos(b) * d, Math.sin(b) * d]; });
      for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const X = (px - o) / s, Y = (py - o) / s, u = X * C + Y * N, v = -X * N + Y * C, b = Math.atan2(v, u), d = Math.hypot(u, v) - 0.86 - 0.2 * Math.cos(b * 2 + m) - 0.1 * Math.cos(b * 5 + m * 2) - 0.14 * (this.nz(u * 2 + m * 7 + 20, v * 2 + 20) - 0.5); if (d > 0) continue; let p = 9, p2 = 9, f = null; for (const g of F) { const e = Math.hypot(u - g[0], v - g[1]) + 0.1 * (this.nz(u * 6 + 30, v * 6 + 30) - 0.5); if (e < p) { p2 = p; p = e; f = g; } else if (e < p2) p2 = e; }
        const fx = f[0] * C - f[1] * N, fy = f[0] * N + f[1] * C, l = fx * lx + fy * ly, h = Math.hypot(X, Y) || 1, edge = (X * lx + Y * ly) / h; let g = 0.42 + 0.5 * l + 0.26 * (this.nz(u * 5 + 40, v * 9 + 40) - 0.5) + (p2 - p < 1.4 / s ? -0.3 : p2 - p < 2.6 / s && l > 0 ? 0.16 : 0); if (d > -1.5 / s) g = edge > 0.3 ? 0.99 : edge < -0.2 ? 0 : 0.14; put(px, py, K[clamp(Math.floor(g * (t + 1) + (bayer(px, py) - 0.5) * 0.6), 0, t)]); } });
    const e = Math.round((a - st * TAU / 8) / (TAU / 48)) * TAU / 48, z = r / s; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (e) q.rotate(e); if (Math.abs(z - 1) > 0.06) q.scale(z, z); q.drawImage(c, -Math.round(W / 2), -Math.round(W / 2)); q.restore();
  },
  // pieces of the floor thrown up at (x, y) dt seconds ago, falling back, bouncing once and lying there. o: n, spread, h, size, seed, dir, g, stay
  debris(q, x, y, dt, R, o = {}) {
    if (dt < 0) return; const n = o.n || 14, sp = o.spread || 90, h = o.h || 70, z = o.size || 5, sd = o.seed || 1, g = o.g || 420, D = [];
    for (let i = 0; i < n; i++) { const s = z * (0.35 + 0.9 * hash2(i, sd, 41) ** 1.6), a = (hash2(i, sd, 42) - 0.5) * 2, H = h * (0.3 + 0.7 * hash2(i, sd, 43)) * (1 - 0.35 * Math.abs(a)), vu = Math.sqrt(2 * g * H), tf = 2 * vu / g, vx = sp * a / tf * (0.7 + 0.6 * hash2(i, sd, 44)) + (o.dir || 0) * 60 * hash2(i, sd, 46), dy = (hash2(i, sd, 45) - 0.4) * 16; let u, X, r;
      if (dt < tf) { u = vu * dt - g * dt * dt / 2; X = x + vx * dt; r = dt * 9 * (a > 0 ? 1 : -1); } else { const d = dt - tf, vb = vu * 0.28, tb = 2 * vb / g; u = d < tb ? vb * d - g * d * d / 2 : 0; X = x + vx * tf + vx * 0.35 * Math.min(d, tb); r = tf * 9 * (a > 0 ? 1 : -1) + Math.min(d, tb) * 4; } if (o.stay != null && dt > tf + o.stay * (0.6 + 0.6 * hash2(i, sd, 47))) continue; D.push([X, y + dy * Math.min(1, dt / tf), u, s, r, i]); }
    D.sort((a, b) => a[1] - b[1]); for (const d of D) this.chunk(q, d[0], d[1] - d[2] - d[3] * 0.4, d[3], Math.round(d[4] * 4) / 4, R, d[5] + sd * 50);
  },
  // the floor broken at (x, y): slabs round it tilted up out of the ground, k 0 .. 1 how far they've come. r: how far out
  rupture(q, x, y, r, k, R, seed, o = {}) {
    if (k <= 0) return; const n = o.n || 22, L = [], hot = o.hot || 0, HR = o.fire || R; for (let i = 0; i < n; i++) { const a = i / n * TAU + (hash2(i, seed, 51) - 0.5) * 0.3, d = r * (0.62 + 0.4 * hash2(i, seed, 52)); L.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.34, a, r * (0.09 + 0.13 * hash2(i, seed, 53) ** 1.3), i]); } L.sort((a, b) => a[1] - b[1]);
    this.poly(q, Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [x + Math.cos(a) * r * 0.74 * k * (0.8 + 0.4 * hash2(i, seed, 54)), y + Math.sin(a) * r * 0.26 * k * (0.8 + 0.4 * hash2(i, seed, 55))]; }), R[0]);
    for (const [X, Y, a, s, i] of L) {
      const c = Math.cos(a), t = Math.sin(a), H = s * (1.1 + 0.9 * hash2(i, seed, 56)) * k * (1 - 0.4 * Math.max(0, t)), wx = (-t * 0.9 + (hash2(i, seed, 57) - 0.5) * 0.4) * s + (Math.abs(t) < 0.35 ? s * 0.35 : 0), wy = c * s * 0.32, ox = c * s * 0.6, oy = t * s * 0.2, j1 = hash2(i, seed, 58) * 0.3, inner = t < 0.1;
      const A = [X - wx, Y - wy], B = [X + wx, Y + wy], C1 = [X + wx * 0.72 + ox, Y + wy * 0.8 + oy - H * (1 - j1)], D1 = [X - wx * 0.8 + ox, Y - wy * 0.85 + oy - H], M1 = [X + ox * 0.98 + wx * 0.1, Y + oy - H * (0.86 + 0.24 * hash2(i, seed, 59))]; const face = inner && hot > 0.25 ? HR[1] : R[inner ? 2 : 1];
      this.poly(q, [A, B, C1, M1, D1], face); if (inner && hot > 0.25) this.poly(q, [A, B, [lerp(B[0], C1[0], 0.45), lerp(B[1], C1[1], 0.45)], [lerp(A[0], D1[0], 0.3), lerp(A[1], D1[1], 0.3)]], HR[2]); this.poly(q, [M1, C1, B], R[inner ? 1 : 0]);
      const th = 2 + s * 0.16; this.poly(q, [D1, M1, [M1[0] + c * th, M1[1] + 1 + th * 0.3], [D1[0] + c * th, D1[1] + 1 + th * 0.3]], R[3]); this.poly(q, [M1, C1, [C1[0] + c * th, C1[1] + 1 + th * 0.3], [M1[0] + c * th, M1[1] + 1 + th * 0.3]], R[3]); fxLine(q, Math.round(D1[0]), Math.round(D1[1]), Math.round(M1[0]), Math.round(M1[1]), R[4] || R[3]);
      const m = lerp(0.2, 0.7, hash2(i, seed, 60)); fxLine(q, Math.round(lerp(A[0], B[0], m)), Math.round(lerp(A[1], B[1], m)), Math.round(lerp(D1[0], C1[0], m * 0.8 + 0.1)), Math.round(lerp(D1[1], C1[1], 0.5) + H * 0.4), R[0]);
    }
  },
  // the shadow under someone off the floor
  shadow(q, x, y, up, w = 15) { const r = w * (1 - clamp(up / 260, 0, 0.55)); if (up < 3) return; for (let j = -4; j <= 4; j++) { const n = Math.round(r * Math.sqrt(1 - (j / 4.6) ** 2)); for (let i = -n; i <= n; i++) if (up < 70 || bayer(Math.round(x + i), Math.round(y + j)) > 0.35) this.rect(q, x + i, y + j, 1, 1, '#0a0614'); } },
  // bands of the world going past behind a chase: T, the way it goes (radians), ramp (its first tone fills the frame), how many, how fast
  rush(q, T, a, R, o = {}) {
    this.rect(q, -9, -9, AW + 18, AH + 18, R[0]); const ca = Math.cos(a), sa = Math.sin(a), n = o.n || 60, sp = o.speed || 1500, sd = o.seed || 1, m = R.length - 1;
    for (let i = 0; i < n; i++) { const z = i / n, L = 260 + 620 * hash2(i, sd, 62), ci = Math.min(m - 1, Math.floor(hash2(i, sd, 66) ** 1.7 * m)); let w = (2 + 11 * hash2(i, sd, 63) ** 2.2) * (0.6 + z * 0.8) * (1 - 0.8 * ci / m), v = sp * (0.55 + 0.9 * z), P = 900 + L, d = (hash2(i, sd, 61) - 0.5) * 760, s = ((hash2(i, sd, 65) * P - T * v) % P + P) % P - P / 2, x = AW / 2 - sa * d + ca * s, y = AH / 2 + ca * d + sa * s, c = R[1 + ci]; if (ci > m - 3) w = Math.min(w, 5 + 3 * hash2(i, sd, 67)); this.poly(q, [[x - ca * L / 2, y - sa * L / 2], [x - sa * w - ca * L * 0.1, y + ca * w - sa * L * 0.1], [x + ca * L / 2, y + sa * L / 2], [x + sa * w * 0.7 + ca * L * 0.12, y - ca * w * 0.7 + sa * L * 0.12]], c); }
  },
  // what a blade leaves: the ground it really covered in the last d seconds, a solid sheet, hot at the edge that's leading
  trail(q, S, w, T, R, d = 0.1, from = 0) {
    const n = 22, L = []; for (let i = 0; i <= n; i++) { const e = this.blade(S, w, T - d * i / n); if (e) L.push(e); } if (L.length < 3) return; let go = 0; for (let i = 1; i < L.length; i++) go += Math.hypot(L[i][1][0] - L[i - 1][1][0], L[i][1][1] - L[i - 1][1][1]); if (go < 12) return;
    const f = Math.floor(T * 24), cutAt = i => { const u = i / n; return clamp(from + (1 - from) * (0.3 + 0.68 * u ** 0.8) + (hash2(i, f, 66) - 0.5) * 0.2 * (0.3 + u), 0, 0.98); }, pt = (e, k) => [lerp(e[0][0], e[1][0], k), lerp(e[0][1], e[1][1], k)];
    for (let i = L.length - 1; i > 0; i--) { const a = L[i - 1], b = L[i], u = (i - 0.5) / n, ca = cutAt(i - 1), cb = cutAt(i), t = u < 0.16 ? 3 : u < 0.4 ? 2 : u < 0.72 ? 1 : 0; this.poly(q, [pt(a, ca), a[1], b[1], pt(b, cb)], R[t]); this.poly(q, [pt(a, lerp(ca, 1, 0.45)), a[1], b[1], pt(b, lerp(cb, 1, 0.45))], R[Math.min(4, t + 1)]); if (u < 0.5) this.poly(q, [pt(a, lerp(ca, 1, 0.8)), a[1], b[1], pt(b, lerp(cb, 1, 0.8))], R[4]); }
  },

  // what the camera can see just now, in steps of 48 so a slow pan doesn't change it: nothing outside it is worth painting
  seen() { const c = View.camNow, z = c && c.z; if (!z || z < 1.05) return [-8, -8, AW + 8, AH + 8]; const hw = AW / 2 / z, hh = AH / 2 / z, x = clamp(c.x, hw, AW - hw), y = clamp(c.y, hh, AH - hh), g = 48; return [Math.max(-8, Math.floor((x - hw - 14) / g) * g), Math.max(-8, Math.floor((y - hh - 6) / g) * g), Math.min(AW + 8, Math.ceil((x + hw + 14) / g) * g), Math.min(AH + 8, Math.ceil((y + hh + 6) / g) * g)]; },
  // a picture that changes hz times a second (12 to 30, as drawn frames do) and is kept in between. fn(x, y, Tq) as in raster; paint(q, Tq) if o.paint. o.ph: 0 .. 1, so two big ones don't change on the same frame
  cel(q, name, T, hz, x0, y0, W, H, fn, o = {}) {
    const E = this.seen().map((v, i) => i < 2 ? Math.floor(v / 40) * 40 : Math.ceil(v / 40) * 40), X1 = Math.min(E[2], Math.round(x0 + W)), Y1 = Math.min(E[3], Math.round(y0 + H)); x0 = Math.max(E[0], Math.round(x0)); y0 = Math.max(E[1], Math.round(y0)); const w = X1 - x0, h = Y1 - y0; if (w <= 0 || h <= 0) return;
    const k = Math.floor(T * hz + (o.ph || 0) + 1e-6), L = this._cel; let e = L.get(name); if (!e) { e = { c: document.createElement('canvas') }; L.set(name, e); if (L.size > 24) L.delete(L.keys().next().value); }
    if (e.k !== k || e.x !== x0 || e.y !== y0 || e.w !== w || e.h !== h) { if (e.c.width < w || e.c.height < h) { e.c.width = Math.max(e.c.width, w); e.c.height = Math.max(e.c.height, h); } const g = e.c.getContext('2d'); g.clearRect(0, 0, e.c.width, e.c.height); g.save(); g.translate(-x0, -y0); const Tq = (k - (o.ph || 0)) / hz; if (o.paint) o.paint(g, Tq); else { const f = (x, y) => fn(x, y, Tq); this.raster(g, x0, y0, w, h, f); } g.restore(); Object.assign(e, { k, x: x0, y: y0, w, h }); }
    q.drawImage(e.c, 0, 0, w, h, x0, y0, w, h);
  }, _cel: new Map(),
  // bxBlaze, pixel for pixel, for a wide fire made of many pieces: each 16 px of it only looks at the pieces that reach it
  blaze(q, segs, x0, y0, W, H, len, t, seed, o) {
    const X = Math.round(x0), n = (Math.round(W) >> 4) + 2, B = Array.from({ length: n }, () => []);
    for (const [ax, ay, r0, bx, by, r1, I] of segs) { const s = { ax, ay, dx: bx - ax, dy: by - ay, L: Math.max(0.01, (bx - ax) ** 2 + (by - ay) ** 2), r0, r1, I, x0: Math.min(ax - r0, bx - r1), x1: Math.max(ax + r0, bx + r1), y0: Math.min(ay - r0, by - r1), y1: Math.max(ay + r0, by + r1) }; for (let b = Math.max(0, Math.floor((s.x0 - X) / 16)); b <= Math.min(n - 1, Math.floor((s.x1 - X) / 16)); b++) B[b].push(s); }
    skBlaze(q, X, Math.round(y0), Math.round(W), Math.round(H), (x, y) => {
      const S = B[(x - X) >> 4]; let h = 0; for (let i = 0; i < S.length; i++) { const s = S[i]; if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue; const k = clamp(((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.L, 0, 1), r = Math.max(0.6, s.r0 + (s.r1 - s.r0) * k), u = x - s.ax - s.dx * k, v = y - s.ay - s.dy * k, d = (u * u + v * v) / (r * r); if (d < 1) h = Math.max(h, s.I * (1 - d) * 1.2); } return h;
    }, Object.assign({ len, seed, t, c01: 1, wisp: 0.7 }, o));
  },
  // the points of a bolt from a to b, broken at uneven places
  jag(x0, y0, x1, y1, seed, j = 0.16) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 15)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1), P = [[x0, y0]]; for (let i = 1; i < n; i++) { const k = (i + (hash2(i, seed, 81) - 0.5) * 0.7) / n, d = (hash2(i, seed, 82) - 0.5) * 2 * Math.min(L * j, 15 + L * 0.03) * (i % 2 ? 1 : -1) * 0.8; P.push([x0 + (x1 - x0) * k + nx * d, y0 + (y1 - y0) * k + ny * d]); } P.push([x1, y1]); return P; },
  // Lightning along points: a channel that kinks big and small, pinched and swollen, branches that lean the way it's going and split again, all of it coming
  // to a point. White only in the thick of it, the colour out at the ends. o: w, R (5 tones), forks, seed, taper, gone (0 .. 1: it breaks up and goes out), tip (how much of it, 0 .. 1, it takes to get to its full width)
  bolt(q, P, o = {}) {
    const R = o.R || BX_VIO, w = o.w || 5, tp = o.taper == null ? 0.55 : o.taper, sd = o.seed || 1, gone = o.gone || 0; if (P.length < 2 || w <= 0) return; const L = [];
    const kink = (A, s0) => { for (let r = 0; r < 3; r++) { const N = [A[0]]; for (let i = 1; i < A.length; i++) { const a = A[i - 1], b = A[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 7) { const m = 0.36 + 0.28 * hash2(i, s0, 90 + r), k = (hash2(i, s0, 94 + r) - 0.5) * Math.min(13, d * 0.5); N.push([a[0] + (b[0] - a[0]) * m - (b[1] - a[1]) / d * k, a[1] + (b[1] - a[1]) * m + (b[0] - a[0]) / d * k]); } N.push(b); } A = N; } return A; };
    const add = (A, w0, w1, lev, s0) => {
      A = kink(A, s0); const n = A.length - 1; L.push({ P: A.map((p, i) => [p[0], p[1], Math.max(0.6, lerp(w0, w1, (i / n) ** 0.85) * (0.62 + 0.72 * hash2(i, s0, 97)) * (o.tip && !lev ? Math.min(1, i / n / o.tip) : 1))]), lev });
      if (lev > 1 || !o.forks) return; const m = lev ? 1 : Math.max(2, Math.round(n * o.forks * 0.34));
      for (let b = 0; b < m; b++) { const at = lev ? 0.4 + 0.3 * hash2(b, s0, 98) : (b + 0.15 + 0.7 * hash2(b, s0, 98)) / m * 0.94, i = clamp(Math.floor(at * n), 1, n - 1), a = A[i], e = A[Math.min(n, i + 4)], z = A[Math.max(0, i - 2)], side = lev ? (hash2(b, s0, 99) < 0.5 ? -1 : 1) : (b + (sd & 1)) % 2 ? 1 : -1, an = Math.atan2(e[1] - z[1], e[0] - z[0]) + side * (0.42 + 0.5 * hash2(b, s0, 100)), wb = Math.max(1, lerp(w0, w1, at) * (lev ? 0.6 : 0.52) * (o.tip && !lev ? Math.min(1, at / o.tip) : 1)), len = (lev ? 9 : 16) + (lev ? 15 : 52) * hash2(b, s0, 101) ** 1.4 * Math.min(1.8, 0.5 + w0 / 7), be = side * (hash2(b, s0, 102) - 0.75) * 0.8, B = [[a[0], a[1]]]; let x = a[0], y = a[1]; for (let k = 1; k <= 3; k++) { const c = an + be * k / 3; x += Math.cos(c) * len / 3; y += Math.sin(c) * len / 3; B.push([x, y]); } add(B, wb, 0.6, lev + 1, s0 * 5 + b * 3 + 1); }
    };
    add(P, w, w * (1 - tp), 0, sd); const run = (S, k, m, col, from, to) => {          // one tone of it: k times as wide, m wider, from .. to along it
      const A = S.P, n = A.length - 1; q.fillStyle = col; for (let i = Math.floor(n * from); i < Math.min(n, Math.ceil(n * to)); i++) { if (gone && hash2(i >> 1, sd + S.lev * 7, 103) < gone * 1.25 - 0.12) continue; const a = A[i], b = A[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], N = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), v = Math.abs(dy) >= Math.abs(dx); for (let j = 0; j <= N; j++) { const u = j / N, W = Math.round((a[2] + (b[2] - a[2]) * u) * k * (1 - gone * 0.6) + m); if (W < 1) continue; const x = Math.round(a[0] + dx * u - (v ? W / 2 : 0)), y = Math.round(a[1] + dy * u - (v ? 0 : W / 2)); q.fillRect(x, y, v ? W : 1, v ? 1 : W); } }
    };
    for (const S of L) if (S.lev < 2) run(S, 1, S.lev ? 1.6 : 2.6, R[1], 0, S.lev ? 0.7 : 1); for (const S of L) run(S, 1, 0, S.lev > 1 ? R[2] : R[S.lev ? 2 : 3], 0, 1); for (const S of L) if (S.lev === 1) run(S, 0.8, 0, R[3], 0, 0.62); if (gone < 0.5) { for (const S of L) if (S.lev === 1) run(S, 0.42, 0, R[4], 0, 0.34); run(L[0], 0.5, 0, R[4], 0, tp > 0.3 ? 0.9 : 1); }
  },
  // a lot of it at once, worked out once for each new shape of it and kept between: fn(q, t)
  storm(q, name, T, hz, fn) { this.cel(q, name, T, hz, -8, -8, AW + 16, AH + 16, null, { paint: fn }); },
  // it running over something: n short arcs that jump from place to place round (x, y), rx and ry its size
  crackle(q, T, x, y, rx, ry, n, o = {}) { const f = Math.floor(T * (o.hz || 15)), sd = o.seed || 1; for (let i = 0; i < n; i++) { if (hash2(f, i, sd + 60) > 0.8) continue; const a = TAU * hash2(f, i, sd + 61), b = a + (hash2(f, i, sd + 62) < 0.5 ? -1 : 1) * (0.7 + 1.1 * hash2(f, i, sd + 63)), P = []; for (let k = 0; k <= 4; k++) { const c = lerp(a, b, k / 4), r = 0.82 + 0.4 * Math.sin(k / 4 * Math.PI) * hash2(f, i, sd + 64); P.push([x + Math.cos(c) * rx * r, y + Math.sin(c) * ry * r]); } this.bolt(q, P, { w: (o.w || 3) * (0.6 + 0.7 * hash2(f, i, sd + 65)), R: o.R, forks: o.forks == null ? 0.3 : o.forks, seed: f * 7 + i + sd, taper: 0.8 }); } },
  // light falling on the ground round (x, y): steps of a colour, the ground showing through, its edge broken up
  pool(q, x, y, r, R, a = 1, sq = 0.3) {
    const n = R.length, C = R.map((c, i) => this.hex(c, Math.round(255 * (0.2 + 0.42 * (i + 1) / n))));
    // A stationary glow changes strength every frame. Raster visits the same
    // clipped pixels in order. Keep both terms separate for the dither thresholds.
    const w = r * 2, h = w * sq, count = Math.round(w) * Math.round(h);
    const keep = count >= 1024 && count <= 65536 && w > 0 && h > 0;
    const last = this._pool, reuse = keep && last && last.x === x && last.y === y && last.r === r && last.sq === sq;
    let data = last && last.data, i = 0;
    if (keep && !reuse) {
      if (!data || data.length < count * 2) data = new Float64Array(Math.min(131072, count * 2 + 8192));
      this._pool = { x, y, r, sq, data };
    }
    // Work a row at a time. The vertical distance and noise coordinate
    // stay fixed across the row, even for a moving light.
    this.raster(q, x - r, y - r * sq, w, h, null, (D, stride, x0, y0, width, height) => {
      for (let row = 0; row < height; row++) {
        const Y = y0 + row, dy = (Y - y) / sq, ny = Y * 0.13, base = row * stride;
        for (let col = 0; col < width; col++) {
          const X = x0 + col;
          let falloff, noise;
          if (reuse) { falloff = data[i++]; noise = data[i++]; }
          else {
            falloff = 1 - Math.hypot(X - x, dy) / r;
            noise = (this.nz(X * 0.06, ny) - 0.5) * 0.22;
            if (keep) { data[i++] = falloff; data[i++] = noise; }
          }
          const v = falloff * a + noise * a;
          if (v <= 0.03) { D[base + col] = 0; continue; }
          const k = v * n + (bayer(X, Y) - 0.5) * 0.9;
          D[base + col] = k < 0 ? 0 : C[Math.min(n - 1, k | 0)];
        }
      }
    });
  },
  // the place's own painted floor (or sky), read once: where test(r, g, b, x, y) is true. m.has(x, y)
  mask(name, test, y0 = FLOOR_TOP) { const k = Stage.field + name; let m = this._mk[k]; if (m) return m; const c = Stage.bg, M = Stage.M, W = c.width, H = c.height, D = c.getContext('2d').getImageData(0, 0, W, H).data, B = new Uint8Array(W * H); for (let y = Math.max(0, y0 + M); y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (test(D[i], D[i + 1], D[i + 2], x - M, y - M)) B[y * W + x] = 1; } return (this._mk[k] = m = { B, W, H, M, has: (x, y) => { x += M; y += M; return x >= 0 && y >= 0 && x < W && y < H && B[y * W + x] === 1; } }); }, _mk: {},

  // ---------------------------------------------------------------- the fighters' own pictures
  // a kept sprite (v.st) drawn at (x, y): col: as a flat shape in one colour
  blit(q, st, x, y, o = {}) {
    if (!st || !st.w) return; let c = st.c, sx = 0; if (o.col) { c = this.tinted(st, o.col); } const w = st.w, h = st.h, k = (st.sc || 1) * (o.sc || 1), ox = st.ox * (o.sc || 1), oy = st.oy * (o.sc || 1); q.save(); q.imageSmoothingEnabled = false; if (o.alpha != null) q.globalAlpha *= o.alpha;
    q.translate(Math.round(x), Math.round(y)); if (o.roll) { const pv = (o.piv || 20) * (o.sc || 1); q.translate(0, -pv); if (o.flip) q.scale(-1, 1); q.rotate(o.roll); q.translate(0, pv); } else if (o.flip) q.scale(-1, 1); q.drawImage(c, sx, 0, w, h, ox, oy, w * k, h * k); q.restore();
  },
  tinted(st, col) { const T = st._tn || (st._tn = {}), k = st.drawn; let e = T[col]; if (!e) { e = T[col] = { c: document.createElement('canvas'), k: -1 }; } if (e.k !== k || e.c.width < st.w || e.c.height < st.h) { if (e.c.width < st.w || e.c.height < st.h) { e.c.width = st.w; e.c.height = st.h; } const g = e.c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, e.c.width, e.c.height); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, e.c.width, e.c.height); e.k = k; } return e.c; },
  // someone as they are now, as a flat shape
  shape(q, v, col, o = {}) { if (!v || !v.st || v.alpha === 0) return; this.blit(q, v.st, v.x + (o.dx || 0), v.y + (v.lift || 0) + (o.dy || 0), { col, flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv, alpha: o.alpha }); },
  // one of the party in a pose of theirs, kept: for copies and for small figures far away. tint: { color, a }
  poseSt(v, pose, tint) { const A = v.art, L = v._pst || (v._pst = {}), k = pose + (tint ? tint.color + tint.a : '') + (typeof Looks !== 'undefined' ? Looks.key(v.u.kind) : ''); if (L[k]) return L[k]; const p = typeof pose === 'string' ? A.poses[pose] || A.poses[A.rest || 'idle'] : pose, st = L[k] = {}; const c = { x: v.x, y: v.y, lift: v.lift }; A.draw(Object.assign({}, p), st, { tint: tint || null, live: A.live && A.liveStill ? A.liveStill(p) : null }); Object.assign(v, c); return st; },
  // a small figure for a far shot, h pixels tall from a pose about 50 tall: a flat shape with its light side picked out
  figure(q, v, pose, x, y, sc, col, rim, flip, side = 1) {
    const st = this.poseSt(v, pose), k = 'fig' + sc + col + (rim || '') + side; let e = st[k];
    if (!e) { const w = Math.ceil(st.w * sc * (st.sc || 1)) + 2, h = Math.ceil(st.h * sc * (st.sc || 1)) + 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(st.c, 0, 0, st.w, st.h, 1, 1, w - 2, h - 2); const im = g.getImageData(0, 0, w, h), D = new Uint32Array(im.data.buffer), S = new Uint8Array(w * h); for (let i = 0; i < D.length; i++) S[i] = D[i] >>> 24 > 100 ? 1 : 0; const A = this.hex(col), B = this.hex(rim || col); for (let y1 = 0; y1 < h; y1++) for (let x1 = 0; x1 < w; x1++) { const i = y1 * w + x1; D[i] = !S[i] ? 0 : y1 === 0 || !S[i - w] || (side && !S[i + side]) ? B : A; } g.putImageData(im, 0, 0); e = st[k] = { c, ox: st.ox * sc - 1, oy: st.oy * sc - 1 }; }
    q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.drawImage(e.c, Math.round(e.ox), Math.round(e.oy)); q.restore();
  },

  // ---------------------------------------------------------------- the ink frames
  // Three drawings of a 24th of a second: ink on paper, paper on ink, ink on the accent. Everyone in them is the shape they really are.
  ink(q, k, S, o) {
    const [paper, ink, acc] = o.tones, bg = [paper, ink, acc][k], fg = [ink, paper, ink][k], ac = [acc, acc, paper][k], [cx, cy] = o.at ? o.at(S) : [S.api.mid()[0], FIGHT_Y - 40]; this.rect(q, -9, -9, AW + 18, AH + 18, bg);
    const n = o.n || 15; for (let i = 0; i < n; i++) { const a = i / n * TAU + hash2(i, k, 71) * 0.4 + k * 0.2, r0 = 46 + 60 * hash2(i, k, 72), r1 = 420; this.brush(q, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.7, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7, 4 + 11 * hash2(i, k, 73), fg, i * 7 + k * 31); }
    if (o.art) o.art(q, k, S, ac, fg, bg); for (const v of View.vis) if (!PairScene.hides(v.u) && v.alpha !== 0) { this.shape(q, v, bg, { dx: -1, dy: -1 }); this.shape(q, v, fg); } if (o.top) o.top(q, k, S, ac, fg, bg);
  },

  // ---------------------------------------------------------------- every frame
  tick(V, t) {
    const a = V.F && V.F.act; if (a && a.move.pair && a.move.pair.kit && a.pc && t < a.t0) { const P = a.move.pair.kit.prep; if (P) { a.duoPrep = a.duoPrep || 0; a.duoN = (a.duoN || 0) + 1; if (a.duoN % 4 === 0 && a.duoPrep < P.length) P[a.duoPrep++](); } }
    const S = this.live(); if (!S) return; const T = t - S.t0, K = S.K, due = (L, k, f) => { if (L) L.forEach((e, i) => { const id = k + i; if (T >= e[0] && !S.done.has(id)) { S.done.add(id); if (T < e[0] + 0.35) f(e, Math.max(0, e[0] - T)); } }); };
    due(K.snd, 's', e => { if (typeof SOUNDS === 'undefined' || SOUNDS[e[1]]) Sfx.play(e[1], 0, e[2]); else if (typeof location !== 'undefined' && /film|debug/.test(location.href)) console.warn('no sound: ' + e[1]); });
    due(K.shakes, 'k', e => { if (!this.calm()) V.shake = { t0: t, amp: e[1], dir: e[3] || 0, len: e[2] || 0.3, down: !e[3] }; });
    due(K.lights, 'l', e => { const f = typeof e[1] === 'function', p = f ? e[1](S) : [e[1], e[2]], o = f ? 2 : 3; V.lights.push({ x: p[0], y: p[1], r: e[o], col: e[o + 1], a: e[o + 2], t0: t, life: e[o + 3] }); });
    if (K.glow) for (const l of K.glow(T, S) || []) V.lights.push({ x: l[0], y: l[1], r: l[2], col: l[3], a: l[4], t0: t, life: 0.05 });
    if (K.tick) K.tick(S, T, V);
  },
  // how fast the clock goes: a stop on a hit is one step of the fight held for that long, an ink frame three of a 24th
  rate(t) { const S = this.live(); if (!S) return 1; const T = t - S.t0; if (S.K.ink && !this.calm()) for (const e of S.K.ink) if (T >= e[0] && T < e[0] + STEP * 3) return STEP / (e[1].hold || 1 / 24); if (S.K.stops) for (const e of S.K.stops) if (T >= e[0] && T < e[0] + STEP) return STEP / Math.max(STEP, e[1]); return 1; },
  inkNow(S, T) { if (this.calm() || !S.K.ink) return null; for (const e of S.K.ink) if (T >= e[0] && T < e[0] + STEP * 3) return { k: Math.min(2, Math.floor((T - e[0]) / STEP + 1e-4)), o: e[1] }; return null; },
  draw(layer, g, t) { const S = this.live(); if (!S) return; const T = t - S.t0, f = S.K[layer]; if (T < 0 || t > PairScene.backAt(S) + PS_CLOSE) return; if (f) Lens.chunky(q => f(q, T, S)); },
};

// Fire uses the same million noise samples as the pair moves. Build them once
// while the browser is idle during loading. nz() still works on an early hit.
if (typeof requestIdleCallback === 'function') requestIdleCallback(() => Duo.mkNoise());

// ---------------------------------------------------------------- the enemies, thrown about
// Each has a list of what happens to it, in order; each one starts from wherever the one before had got it to. A huge one moves less and doesn't tumble.
class DuoJuggle {
  constructor(S) {
    this.S = S; this.n = S.foes.length;
    this.L = S.foes.map(u => { const v = View.of(u), A = v.art, st = v.st || {}, tall = A.tall || (st.h || 50), K = KITS[u.kind] || {}, big = tall > 150 || (K.boss && tall > 110) ? 0.2 : tall > 96 || K.boss ? 0.45 : tall > 74 ? 0.8 : 1; return { u, v, x: u.x, y: u.y, w: big, tall: Math.min(tall, 150), hy: A.hitY || 25, lie: st.w && st.w > st.h * 1.12 ? 0 : -84, piv: Math.round(Math.min(tall * 0.45, 40)), seg: [{ t0: -99, k: 'rest', x: u.x, y: u.y, up: 0, roll: 0 }] }; });
  }
  i(k) { return ((k % this.n) + this.n) % this.n; }
  of(k) { return this.L[this.i(k)]; }
  each(f) { for (let i = 0; i < this.n; i++) f(i, this.L[i]); }
  add(k, T, s) { const o = this.of(k), G = o.seg; while (G.length > 1 && G[G.length - 1].t0 > T - 1e-6) G.pop(); const a = this.at(k, T), h = Object.assign({ t0: T, x: a.x, y: a.y, up: a.up, roll: a.roll }, s); G.push(h); return this; }
  // up in the air: h higher in t seconds (or top: up to that height off the floor), then falling. dx, dy: how far it goes by the time it's at the top. spin: degrees over the way up
  pop(k, T, o = {}) { const w = this.of(k).w, t = o.t || 0.4, h = o.top != null ? Math.max(12 * w, o.top * w - this.at(k, T).up) : (o.h == null ? 70 : o.h) * w; return this.add(k, T, { k: 'fly', vu: 2 * h / t, g: 2 * h / (t * t) * (o.fall || 1), vx: (o.dx || 0) * w / t, vy: (o.dy || 0) * w / t, vr: w < 0.7 ? 0 : (o.spin == null ? 200 : o.spin) / t, rock: w < 0.7 ? 14 : 0, hit: true }); }
  // hit along to a place (x, up) in t seconds, and through it. o: x, y, up, t, spin, ease ('out' slows as it gets there, 'in' is a slam), then: 'hang' stays there
  to(k, T, o) { const L = this.of(k), a = this.at(k, T), w = L.w, x = o.x == null ? a.x : w < 1 ? lerp(L.x, o.x, w) : o.x, up = (o.up || 0) * (o.up > 0 ? w : 1); return this.add(k, T, { k: 'go', t1: T + (o.t || 0.2), x1: x, y1: o.y == null ? L.y : o.y, up1: up, roll1: a.roll + (w < 0.7 ? 0 : o.spin || 0), ease: o.ease || 'out', arc: (o.arc || 0) * w, then: o.then || (up > 0 ? 'fall' : 'bounce'), hit: o.hit !== false, rock: w < 0.7 ? 10 : 0 }); }
  slam(k, T, o = {}) { return this.to(k, T, Object.assign({ up: 0, t: 0.12, ease: 'in', spin: 60 }, o)); }
  // carried by something: f(T, o) gives { x, y, up, roll, hurt }, from T on
  carry(k, T, f) { return this.add(k, T, { k: 'fn', f, hit: true }); }
  hang(k, T) { return this.add(k, T, { k: 'hang', hit: false }); }
  // back on its feet where it is (t: how long that takes), or back at its own place (home: true)
  stand(k, T, t = 0.4, home) { const L = this.of(k), a = this.at(k, T); return this.add(k, T, { k: 'go', t1: T + t, x1: home ? L.x : a.x, y1: L.y, up1: 0, roll1: Math.round(a.roll / 360) * 360, ease: 'io', arc: 0, then: 'rest', hit: false }); }
  lieTo(L, r) { const b = L.lie; return Math.round((r - b) / 360) * 360 + b; }
  seg(L, s, T) {
    const d = T - s.t0;
    if (s.k === 'rest') return { x: s.x, y: s.y, up: s.up, roll: s.roll, air: false };
    if (s.k === 'hang') return { x: s.x, y: s.y, up: s.up + 2 * Math.sin(d * 3), roll: s.roll + 3 * Math.sin(d * 2.1), air: true };
    if (s.k === 'fn') { const o = s.f(T, this.L.indexOf(L)); return { x: o.x == null ? s.x : o.x, y: o.y == null ? L.y : o.y, up: o.up || 0, roll: L.w < 0.7 ? clamp(o.roll || 0, -10, 10) : o.roll || 0, air: o.air !== false, hurt: o.hurt }; }
    if (s.k === 'go') {
      const D = s.t1 - s.t0; if (d < D) { const u = d / D, e = (psEase[s.ease] || psEase.lin)(u); return { x: lerp(s.x, s.x1, e), y: lerp(s.y, s.y1, e), up: Math.max(0, lerp(s.up, s.up1, e) + 4 * s.arc * u * (1 - u)), roll: lerp(s.roll, s.roll1, e) + (s.rock ? s.rock * Math.sin(u * 3) * -1 : 0), air: true }; }
      const q = d - D; if (s.then === 'hang') return { x: s.x1, y: s.y1, up: s.up1 + 2 * Math.sin(q * 3), roll: s.roll1 + 3 * Math.sin(q * 2.1), air: true };
      if (s.then === 'rest') return { x: s.x1, y: s.y1, up: s.up1, roll: s.roll1, air: false };
      const vx = clamp((s.x1 - s.x) / D * (s.ease === 'in' ? 0.35 : 0.2), -120, 120); return this.fall(L, { x: s.x1, y: s.y1, up: s.up1, roll: s.roll1, vu: s.then === 'bounce' ? 150 * Math.sqrt(L.w) : 0, vx, g: 620, vr: L.w < 0.7 ? 0 : 90 * Math.sign(s.roll1 - s.roll || 1) }, q);
    }
    return this.fall(L, s, d);
  }
  // a body in the air: up and over, down, one bounce, a slide, and still
  fall(L, s, d) {
    const g = s.g || 620, vu = s.vu || 0, up0 = s.up, disc = Math.sqrt(vu * vu + 2 * g * up0), tf = (vu + disc) / g, vy = s.vy || 0; if (d < tf) return { x: s.x + s.vx * d, y: s.y + vy * d, up: up0 + vu * d - g * d * d / 2, roll: s.roll + (s.vr || 0) * d + (s.rock ? s.rock * -Math.sin(Math.min(1, d / tf) * Math.PI) : 0), air: true };
    const hitV = g * tf - vu, vb = Math.min(170, hitV * 0.3), gb = 700, tb = vb > 45 ? 2 * vb / gb : 0, e = d - tf, X = s.x + s.vx * tf, Y = s.y + vy * tf, R = s.roll + (s.vr || 0) * tf, lie = L.w < 0.7 ? 0 : this.lieTo(L, R), k = smooth(clamp(e / Math.max(0.12, tb), 0, 1)), sl = s.vx * 0.4 * (tb + 0.18 * (1 - Math.exp(-Math.max(0, e - tb) * 6)));
    return { x: X + (e < tb ? s.vx * 0.4 * e : sl), y: Y, up: e < tb ? vb * e - gb * e * e / 2 : 0, roll: lerp(R, lie, k), air: e < tb, down: e >= tb };
  }
  at(k, T) {
    const L = this.of(k), G = L.seg; let i = G.length - 1; while (i > 0 && G[i].t0 > T) i--; const o = this.seg(L, G[i], T); o.x = clamp(o.x, 26, AW - 22); let h = o.hurt; if (h == null) { if (o.air || o.down) h = 1; else { h = 0; for (let j = i; j >= 0; j--) if (G[j].hit) { h = 1 - smooth(clamp((T - G[j].t0 - 0.2) / 0.3, 0, 1)); break; } } } o.hurt = h; o.cy = o.y - o.up - L.hy; o.i = this.i(k); return o;
  }
  // the middle of its body at T, to aim at
  body(k, T) { const o = this.at(k, T); return [o.x, o.cy]; }
}

// ---------------------------------------------------------------- hooks
(function () {
  const S = () => Duo.live(), tk = PairScene.tick, port = PairScene.port, pos = PairScene.posAt, hides = PairScene.hides, back = PairScene.back;
  PairScene.port = function (V) { port.call(this, V); const s = this.S; if (s && s.ported && s.P.kit) { if (typeof DuoPhoto !== 'undefined') DuoPhoto.on(s); Duo.start(s); V.cam0 = null; } };
  PairScene.back = function (V) { const s = this.S; if (s && s.K) { s.K0 = s.K; s.K = null; } if (typeof DuoPhoto !== 'undefined') DuoPhoto.off(); return back.call(this, V); };
  PairScene.tick = function (V, t) { const r = tk.call(this, V, t); Duo.tick(V, t); return r; };
  const ap = PairScene.api; PairScene.api = function (s) { return (s && s.K && s.api) || ap.call(this, s); };
  const cm = PairScene.camera; PairScene.camera = function (t, V) { const c = cm.apply(this, arguments), s = S(); if (c && s && s.K.punch && !Duo.calm()) for (const p of s.K.punch) { const d = t - s.t0 - p[0]; if (d >= 0 && d < p[2]) c.z *= 1 + p[1] * (1 - d / p[2]) ** 2; } return c; };
  PairScene.posAt = function (u, t) {
    const s = this.S; if (!s || !s.K || !s.ported) return pos.call(this, u, t); const T = t - s.t0, w = Duo.who(s, u); let o = null, f = null;
    if (w) { o = Duo.at(s, w, T); f = o && o.flip; } else { const i = s.foes.indexOf(u); if (i < 0) return null; o = s.J.at(i, T); } return o ? { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up || 0), flip: f } : null;
  };
  PairScene.hides = function (u) { if (hides.call(this, u)) return true; const s = this.S; if (!s || !s.K || !s.ported || !s.K.hides) return false; const w = Duo.who(s, u); return !!s.K.hides(w || s.foes.indexOf(u), this.now - s.t0, s); };

  const po = View.poseOf, fk = View.flinchOf, rc = View.recoilOf, gh = View.ghostsOf, hl = View.heroLands, dr = View.draw, df = View.drawFx, r0 = View.rate0, sk = View.sharpK;
  View.poseOf = function (v, t) {
    const s = S(); if (!s) return po.apply(this, arguments); const T = t - s.t0, w = Duo.who(s, v.u);
    if (w && !v.u.down) { v.wsPx = 0; const p = Duo.pose(s, w, Math.floor(T * 60 + 1e-6) / 60, v.art); if ('beat' in p) p.beat = 0; if ('sway' in p) p.sway = Math.floor(t * 6) % 12; v.stanceNow = Object.assign({}, p); v.stance = null; v.brDrawn = Object.assign({}, p); v.p = p; return { p, dx: 0, dy: 0, dz: 0, smear: null }; }
    const r = v.art.photo ? v.art.base(t) : po.apply(this, arguments), i = s.foes.indexOf(v.u); if (r && v.wsPx > 0) { r.dy = (r.dy || 0) - v.wsPx; v.wsPx = 0; v.clipY = null; }          // (whoever was stuck in wet sand isn't here: they'd be cut off at the row they had on the beach)
    if (i < 0 || !r || !r.p) return r; const o = s.J.at(i, T), L = s.J.L[i]; let roll = o.roll; if (v.fallT !== null && t >= v.fallT) roll *= 1 - smooth(clamp((t - v.fallT) / 0.25, 0, 1));
    r.dx = 0; if (o.up > 0) r.dy = v.art.floats ? r.dy : 0; if (Math.abs(roll) > 0.5) { r.p = Object.assign({}, r.p, { roll: (r.p.roll || 0) + Math.round(roll / 5) * 5, piv: L.piv }); } return r;
  };
  View.flinchOf = function (v, t) { const s = S(), i = s ? s.foes.indexOf(v.u) : -1; if (i < 0) return fk.apply(this, arguments); return v.art.hurt && !(v.fallT !== null && t >= v.fallT) ? (v.hit || (v.hit = { t0: -9, amp: 0, dir: 1, fl: 0 }), s.J.at(i, t - s.t0).hurt) : 0; };
  View.recoilOf = function (v, t) { const s = S(); return s && s.foes.includes(v.u) ? null : rc.apply(this, arguments); };
  View.ghostsOf = function (v, t) {
    const s = S(); if (!s) return gh.apply(this, arguments); const T = t - s.t0, w = Duo.who(s, v.u); if (!w || !s.K.ghosts || Duo.calm()) return []; const W = s.K.ghosts.find(g => g[2] === w && T >= g[0] && T < g[1] + 0.12); if (!W) return []; const now = Duo.at(s, w, T), out = [];
    for (let k = 1; k <= 3; k++) { const q = T - k * (W[3] || 0.045); if (q < W[0] || q > W[1]) continue; const o = Duo.at(s, w, q), p = Duo.pose(s, w, Math.floor(q * 30) / 30, v.art); if (Math.hypot(o.x - now.x, o.up - now.up) < 7) continue; p.flip = !!o.flip; p.turn = p.roll || 0; p.air = (p.piv || 24) - 24; if ('beat' in p) p.beat = 0; p.sway = 0; out.push({ k, p, x: Math.round(o.x), y: Math.round(o.y - o.up) }); } return out;
  };
  // a hit in one of these scenes is counted and heard as ever; what it looks like is the scene's own
  View.heroLands = function (e) {
    const s = S(); if (!s || !e.act || e.act !== s.a) return hl.apply(this, arguments); const n = Fx.list.length, l = this.lights.length, f = HeroFx.flashes.length, sh = this.shake, pn = this.punch, k = Object.assign({}, this.of(s.a.actor)).kick, sp = Sfx.play, quiet = e.blow.def.quiet;
    try { if (quiet) Sfx.play = () => {}; return hl.apply(this, arguments); } finally { Sfx.play = sp; Fx.list.length = Math.min(Fx.list.length, n); this.lights.length = Math.min(this.lights.length, l); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, f); this.shake = sh; this.punch = pn; this.warp = null; const v = this.of(s.a.actor); if (v) { v.kick = k || null; v.glide = null; } }
  };
  View.rate0 = function (t) { return r0.apply(this, arguments) * Duo.rate(t); };
  if (sk) View.sharpK = function (t) { const s = S(); if (s && (Duo.in(s.K.sharp, t - s.t0) || Duo.in(s.K.sets, t - s.t0) || Duo.inkNow(s, t - s.t0))) return 0; return sk.apply(this, arguments); };
  const unseen = p => p._uns || (p._uns = Object.create(p, { unseen: { value: true }, t0: { get: () => 1e9, set(v) { p.t0 = v; } }, t1: { get: () => p.t1, set(v) { p.t1 = v; } }, draw: { get: () => () => {}, set(v) { p.draw = v; } }, y: { get: () => () => 1e9, set(v) { p.y = v; } } }));
  View.draw = function (g, t) {
    const s = S(); if (!s) return dr.apply(this, arguments); const T = t - s.t0, K = s.K, set = Duo.in(K.sets, T), keep = (this.props || []).filter(p => !p.duo);
    // (what an enemy has standing about, a flag, a boat or a planted sword, stays where the fight was)
    // They're still on the list, but there's nothing of them to see: some look every picture whether their chair's there, and put another one out if it isn't
    this.props = (K.mid || []).map(m => ({ F: this.F, duo: true, t0: -1, t1: 1e9, y: () => m.y(T, s), draw: q => m.draw(q, T, s) })).concat(keep.map(unseen));
    for (const v of this.vis) if (set) v.shK = 0; else if (v.shK === 0 && v.duoSh) v.shK = null; for (const v of this.vis) v.duoSh = !!set;
    try { return dr.apply(this, arguments); } finally { const more = this.props.filter(p => !p.duo && !p.unseen && !keep.includes(p)); this.props = more.length ? keep.concat(more) : keep; }
  };
  View.drawFx = function (q, t) {
    const s = S(); if (!s || !Duo.in(s.K.sets, t - s.t0)) df.apply(this, arguments); if (!s) return; const T = t - s.t0, K = s.K; if (K.trails) for (const w of K.trails) if (T >= w[0] && T < w[1]) Duo.trail(q, s, w[2], T, w[3], w[4], w[5]);
    if (K.sil) for (const w of K.sil) if (T >= w[0] && T < w[1]) for (const v of this.vis) { if (PairScene.hides(v.u)) continue; const k = Duo.who(s, v.u), en = !k; if (w[2] === 'all' || (w[2] === 'foes' ? en : w[2] === 'party' ? !en : w[2] === k)) { if (w[4]) Duo.shape(q, v, w[4], { dx: w[5] == null ? 1 : w[5], dy: -1 }); Duo.shape(q, v, w[3]); } }
    if (K.front && t <= PairScene.backAt(s) + PS_CLOSE) K.front(q, T, s);
  };
  if (typeof PairFx !== 'undefined') for (const n of ['act', 'land']) { const f = PairFx[n]; if (f) PairFx[n] = function (V, a) { const m = n === 'land' ? a.act && a.act.move : a.move; if (m && m.pair && m.pair.kit) return; return f.apply(this, arguments); }; }
  const hb = HeroFx.drawBack, hf = HeroFx.drawFlash, sf = Stage.drawFront, fd = Fx.drawFloor, lg = Light.glow, la = Light.at;
  HeroFx.drawBack = function (g, t) { const r = hb.apply(this, arguments), s = S(); if (s && typeof Stir !== 'undefined' && Stir.L.length && Duo.in(s.K.sets, t - s.t0)) Stir.L.length = 0; Duo.draw('back', g, t); return r; };          // (a painted place has none of the bits a blow kicks up off the fight's own floor)
  Fx.drawFloor = function (q, t) { const r = fd.apply(this, arguments), s = S(); if (s) { const T = t - s.t0; if (s.K.floor) s.K.floor(q, T, s); if (!Duo.in(s.K.sets, T)) for (const v of View.vis) if (!PairScene.hides(v.u)) { const o = PairScene.posAt(v.u, t); if (o && o.up > 8) Duo.shadow(q, o.x, o.y, o.up, v.u.side === 'enemy' ? 19 : 13); } } return r; };
  HeroFx.drawFlash = function (g, t) { const r = hf.apply(this, arguments), s = S(); if (s) { const T = t - s.t0; Duo.draw('over', g, t); const k = Duo.inkNow(s, T); if (k) Lens.chunky(q => Duo.ink(q, k.k, s, k.o)); } return r; };
  Stage.drawFront = function (g) { const s = S(); if (s && View.F && Duo.in(s.K.sets, View.F.t - s.t0)) return; return sf.apply(this, arguments); };
  Light.glow = function (g, extra) { const s = S(); if (!s || !View.F || !Duo.in(s.K.sets, View.F.t - s.t0)) return lg.apply(this, arguments); const L = Stage.lanterns, u = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -900, y: -900 }; try { return lg.apply(this, arguments); } finally { Stage.lanterns = L; Stage.sun = u; } };
  { const gl = View.glows; View.glows = function (t) { const s = S(); if (!s || !s.K.dark || !s.K.dark(t - s.t0)) return gl.apply(this, arguments); const all = this.vis; this.vis = all.filter(v => v.u.side !== 'enemy'); try { return gl.apply(this, arguments); } finally { this.vis = all; } }; }
  Light.at = function (x) { const o = la.apply(this, arguments), s = S(); if (s && s.K.lit && View.F) { const n = s.K.lit(View.F.t - s.t0, x); if (n) Object.assign(o, n); } return o; };
  // the fight's own stars, cross-cuts and rings stay out of it: every hit in here has its own drawing
  for (const n of ['star', 'cut', 'burst', 'slash', 'ring']) { const f = Fx[n]; if (f) Fx[n] = function () { if (S() && View.F && View.F.act === S().a) return; return f.apply(this, arguments); }; }
  { const f = Fx.dust; if (f) Fx.dust = function () { const s = S(); if (s && View.F && Duo.in(s.K.sets, View.F.t - s.t0 + 0.3)) return; return f.apply(this, arguments); }; }          // (nor the dust off anyone's feet over a painted place)
  for (const n of ['draw', 'drawOver']) { const f = Fx[n]; if (f) Fx[n] = function () { const s = S(); if (s && View.F && Duo.in(s.K.sets, View.F.t - s.t0)) return; return f.apply(this, arguments); }; }
  // a fence, an easel, a flag, a boat or a tide somebody has with them stays where the fight was: once it's begun, all of a move is somewhere else
  const away = f => function () { if (S()) return; return f.apply(this, arguments); };
  if (typeof sixFence === 'function') sixFence = away(sixFence); if (typeof ikEasel === 'function') ikEasel = away(ikEasel); if (typeof bnrDraw === 'function') bnrDraw = away(bnrDraw); if (typeof bnrBoat === 'function') bnrBoat = away(bnrBoat); if (typeof sb2DrawTide === 'function') sb2DrawTide = away(sb2DrawTide);
  if (typeof asoSkyDraw === 'function') asoSkyDraw = away(asoSkyDraw); if (typeof saiSkyDraw === 'function') saiSkyDraw = away(saiSkyDraw); if (typeof hndInBack === 'function') hndInBack = away(hndInBack); if (typeof ftpDraw === 'function') ftpDraw = away(ftpDraw);          // (their skies, and footprints)
  if (typeof a6PicRun === 'function') a6PicRun = away(a6PicRun);          // (and what the last area's fighters lay over the whole picture: prints, the tide round a foot, gulls, a line in the sand)
  // an enemy that takes the fight somewhere else (the Lamp Keeper's tower, anybody's second half) does it once everyone's back; and ???'s sky stays over the fight it's falling through
  const us = Stage.use; Stage.use = function (id) { const s = S(); if (s && this.field && App.screen === 'fight' && View.F && View.F.act === s.a) { s.field = id; return; } return us.apply(this, arguments); };
  const noSky = f => function () { const F = S() && View.F, k = F && F.nobSky; if (!k) return f.apply(this, arguments); F.nobSky = null; try { return f.apply(this, arguments); } finally { F.nobSky = k; } };
  Stage.draw = noSky(Stage.draw); Stage.drawFront = noSky(Stage.drawFront); if (Light.apply) Light.apply = noSky(Light.apply);
  // nobody falls before the last blow
  const fh = fightHurt; fightHurt = function (F, u, dmg) { const s = PairScene.S; if (s && s.P.kit && F.act === s.a && u.side === 'enemy' && u.hp > 0 && dmg >= u.hp && s.a.bi < s.a.blows.length - 1) dmg = Math.max(0, u.hp - 1); return fh.call(this, F, u, dmg); };
})();
