'use strict';
// RIME SPIRAL (Sophie and Simon), staged again on the pair kit (docs/plan/89-pair-moves-storm.md). A fight on skates that draws a rose, and the rose. He swings in
// and takes her hand. They skate: her ice takes hold of the enemies' feet, and every pass after that puts more of it on them; he cuts, she's swung out on his hand
// and a ridge of ice goes up through them, she's lifted and throws lances out of her book, she's thrown, turns three times and comes down in a ring of blades.
// Seen from above, what their skates have cut is a rose with the enemies in its heart. Its lines get up off the ice as walls, lean in and grow glass between them: it
// closes, the outside first. He hangs upside down over the middle of it, the lance grows on his rapier, and nothing moves. The stab, nothing, a click, and one thin
// crack goes off over the ice. From miles up the crack draws a rose too, each round bigger than the last, and the frozen sea opens along it in plates, lit from under
// the water. Then it goes, from the outside in; the two of them come down the last of it, weaving, with it breaking up behind them, and off the lip. The small one
// goes last. After that there's black water, one floe, the northern lights in the water, and he holds out a hand.
// ---------------------------------------------------------------- ice with a shape
// Petals, ribbons and shards are real solid things made of flat faces, so they can be seen from anywhere. Everything goes into one sheet that keeps, for every
// pixel, how light it is (V), how near (Z), how much of it hides what's behind (A) and whose colour it is (K: 0 hers, the inside of a petal; 1 his, the outside;
// 2 the sky's green on it)
const RZ_ICE = ['#040817', '#081430', '#0e2552', '#173f7c', '#2a66a8', '#4a8cc0', '#8cc6e0', '#e6f8fe'], RZ_VIO = ['#07061a', '#120f3a', '#221f68', '#383696', '#5656c0', '#8082de', '#b6baf6', '#f0f2ff'], RZ_SKY = ['#041018', '#08222e', '#0e3c48', '#176060', '#2a8c7c', '#52bca0', '#a4e8c8', '#f0fff4'];
const RZ_CU = 7, RZ_NV = 10, RZ_N = RZ_CU * (RZ_NV + 1), RZ_KEEL = 0.2, RZ_US = [-1, -0.62, -RZ_KEEL, 0, RZ_KEEL, 0.62, 1], RZ_RIBS = 5;
const RZ = {
  W: AW + 16, H: AH + 16, V: null, x0: 0, y0: 0, x1: 0, y1: 0, S: new Float32Array(RZ_N * 8), Q: new Float32Array(400 * 8),
  // (two big pictures that are each spread over frames can't share the sheet they're worked out on: o.bank says which one)
  B: [], use(n) { this.B[this.b || 0] = [this.V, this.Z, this.A, this.K]; const b = this.B[this.b = n] || []; [this.V, this.Z, this.A, this.K] = [b[0] || null, b[1], b[2], b[3]]; },
  open(x0 = -8, y0 = -8, x1 = AW + 8, y1 = AH + 8) {
    const n = this.W * this.H; if (!this.V) { this.V = new Float32Array(n); this.Z = new Float32Array(n); this.A = new Float32Array(n); this.K = new Uint8Array(n); }
    this.x0 = clamp(Math.floor(x0) + 8, 0, this.W); this.y0 = clamp(Math.floor(y0) + 8, 0, this.H); this.x1 = clamp(Math.ceil(x1) + 8, 0, this.W); this.y1 = clamp(Math.ceil(y1) + 8, 0, this.H);
    for (let y = this.y0; y < this.y1; y++) { const a = y * this.W + this.x0, b = y * this.W + this.x1; this.A.fill(0, a, b); this.Z.fill(-1e9, a, b); } return this;
  },
  // the camera: { x, y: where the middle of the floor is on the stage, p: how far down it looks (radians), d: how far off, z: size, a: how far it has gone
  // round (radians) }
  cam(C) { this.C = C; this.ya = C.a || 0; this.ca = Math.cos(this.ya); this.sa = Math.sin(this.ya); this.h = C.h || 0; this.cp = Math.cos(C.p); this.sp = Math.sin(C.p); return this; },
  // a point of the world (x right, y up, z towards us) into S at n: where on the sheet, how near, and as the camera sees it
  put(S, n, x, y, z, u = 0, r = 0) { if (this.ya) { const X = x * this.ca + z * this.sa; z = z * this.ca - x * this.sa; x = X; } y -= this.h; const C = this.C, Y = y * this.cp - z * this.sp, D = z * this.cp + y * this.sp, s = C.z * C.d / Math.max(40, C.d - D), o = n * 8; S[o] = C.x + x * s + 8; S[o + 1] = C.y - Y * s + 8; S[o + 2] = D; S[o + 3] = x; S[o + 4] = Y; S[o + 5] = u; S[o + 6] = r; S[o + 7] = s; },
  // one face: three corners of S, its light t, its colour k, how solid it is a. M: a petal still growing, which asks per pixel (see grow)
  // (fr: 4 or 12 while a piece is put in that stands behind everybody, or in front of everybody, as a whole: see fronts below)
  fr: 0,
  face(S, a, b, c, t, k, al, M) {
    k |= this.fr; const W = this.W, A = a * 8, B = b * 8, C = c * 8, ax = S[A], ay = S[A + 1], bx = S[B], by = S[B + 1], cx = S[C], cy = S[C + 1], det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (det > -0.25 && det < 0.25) return;
    const yA = Math.max(this.y0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yB = Math.min(this.y1 - 1, Math.floor(Math.max(ay, by, cy) - 0.5)); if (yB < yA) return;
    const i = 1 / det, x1 = (bx - ax) * i, y1 = (by - ay) * i, x2 = (cx - ax) * i, y2 = (cy - ay) * i, az = S[A + 2], zb = S[B + 2] - az, zc = S[C + 2] - az, zx = zb * y2 - zc * y1, zy = zc * x1 - zb * x2, V = this.V, Z = this.Z, AA = this.A, K = this.K, X0 = this.x0, X1 = this.x1 - 1;
    let ua = 0, ra = 0, ux = 0, uy = 0, rx = 0, ry = 0; if (M) { ua = S[A + 5]; ra = S[A + 6]; const ub = S[B + 5] - ua, uc = S[C + 5] - ua, rb = S[B + 6] - ra, rc = S[C + 6] - ra; ux = ub * y2 - uc * y1; uy = uc * x1 - ub * x2; rx = rb * y2 - rc * y1; ry = rc * x1 - rb * x2; }
    for (let y = yA; y <= yB; y++) {
      const Y = y + 0.5; let l = 1e9, r = -1e9, x; if ((ay <= Y) !== (by <= Y)) { x = ax + (Y - ay) / (by - ay) * (bx - ax); if (x < l) l = x; if (x > r) r = x; } if ((by <= Y) !== (cy <= Y)) { x = bx + (Y - by) / (cy - by) * (cx - bx); if (x < l) l = x; if (x > r) r = x; } if ((cy <= Y) !== (ay <= Y)) { x = cx + (Y - cy) / (ay - cy) * (ax - cx); if (x < l) l = x; if (x > r) r = x; }
      let xA = Math.ceil(l - 0.5), xB = Math.floor(r - 0.5); if (xA < X0) xA = X0; if (xB > X1) xB = X1; if (xB < xA) continue; const dx = xA + 0.5 - ax, dy = Y - ay; let z = az + dx * zx + dy * zy, u = ua + dx * ux + dy * uy, w = ra + dx * rx + dy * ry;
      let o = y * W + xA; const e = y * W + xB;
      if (!M && al >= 1) { for (; o <= e; o++, z += zx) if (z >= Z[o]) { V[o] = t; Z[o] = z; K[o] = k; AA[o] = 1; } else if (AA[o] < 0.97) { V[o] = V[o] * AA[o] + t * (1 - AA[o]); AA[o] = 1; } continue; }
      for (; o <= e; o++, z += zx, u += ux, w += rx) {
        const h = AA[o], near = z >= Z[o]; if (!near && h > 0.97) continue; let t1 = t; if (M) { t1 = M.at(u, w, t); if (t1 < -8) continue; }
        if (near) { V[o] = h > 0 && al < 1 ? t1 * al + V[o] * (1 - al) : t1; Z[o] = z; if (al > 0.5 || h <= 0) K[o] = k; } else V[o] = V[o] * h + t1 * (1 - h); AA[o] = 1 - (1 - h) * (1 - al);
      }
    }
  },
  // a line on the ice from knot a to knot b, w thick, hidden by whatever is nearer
  line(S, a, b, w, t, k = 0, lift = 3) { k |= this.fr; const A = a * 8, B = b * 8, dx = S[B] - S[A], dy = S[B + 1] - S[A + 1], n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1)), W = this.W, h = w / 2; if (n > 900) return; for (let i = 0; i <= n; i++) { const e = i / n, x = S[A] + dx * e, y = S[A + 1] + dy * e, z = S[A + 2] + (S[B + 2] - S[A + 2]) * e + lift; for (let j = Math.round(y - h), jj = j + w; j < jj; j++) for (let c = Math.round(x - h), cc = c + w; c < cc; c++) { if (c < this.x0 || c >= this.x1 || j < this.y0 || j >= this.y1) continue; const o = j * W + c; if (z < this.Z[o]) continue; this.V[o] = t; this.K[o] = k; if (this.A[o] < 0.95) this.A[o] = 1; } } },
  // the light on a face, from its three corners as the camera sees them. Gives [light, 0 inside / 1 outside]
  light(S, a, b, c, flat = 0) {
    const A = a * 8, B = b * 8, C = c * 8, x1 = S[B + 3] - S[A + 3], y1 = S[B + 4] - S[A + 4], z1 = S[B + 2] - S[A + 2], x2 = S[C + 3] - S[A + 3], y2 = S[C + 4] - S[A + 4], z2 = S[C + 2] - S[A + 2]; let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l; const out = nz > 0 ? 1 : 0; if (!out) { nx = -nx; ny = -ny; nz = -nz; }
    const d = Math.max(0, nx * -0.55 + ny * 0.7 + nz * 0.45), b2 = Math.max(0, nx * 0.8 + ny * -0.1 + nz * 0.2), h = nx * -0.3 + ny * 0.4 + nz * 0.866; this.lt = 0.1 + 0.6 * d * d + 0.1 * b2 + 0.1 * Math.max(0, -ny) + (h > 0.975 ? 0.26 : 0) * (1 - flat); this.out = out; this.ny = ny;
  },
  // done: a dark line and a soft step of shade where one thing stands in front of another, and the light in eight tones
  close(q, o = {}) {
    const W = this.W, x0 = this.x0, x1 = this.x1, y0 = this.y0, y1 = this.y1, w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return; const B = o.to || this.out0(), D = B.D, V = this.V, Z = this.Z, A = this.A, K = this.K, R = o.R || [Duo.ramp(RZ_ICE), Duo.ramp(RZ_VIO), Duo.ramp(RZ_SKY)], gap = o.gap || 8, mul = o.mul == null ? 1 : o.mul, lift = o.lift || 0, s = o.wide || 2, up = W * s, far = W * (s * 3);
    const R0 = new Uint32Array(24); for (let i = 0; i < 24; i++) R0[i] = (R[i >> 3] || R[0])[i & 7];
    for (let y = y0; y < y1; y++) { const iy = y >= y0 + s * 3 && y < y1 - s; for (let x = x0, i = y * W + x0; x < x1; x++, i++) {
      const a = A[i]; if (a <= 0.02) { D[i] = 0; continue; } let v = V[i] * mul + lift; if (iy && v < 0.8) { const z = Z[i] + gap; if (Z[i + up] > z || Z[i - up] > z || Z[i - s] > z || Z[i + s] > z) v = v * 0.38 - 0.02; else if (Z[i - far] > z + 4) v *= 0.72; }
      const n = v <= 0 ? 0 : v >= 1 ? 7 : (v * 8) | 0, c = R0[((K[i] & 3) << 3) | n]; D[i] = a > 0.9 ? c : ((c & 0xffffff) | ((a > 0.7 ? 205 : 150) << 24)) >>> 0; } }
    for (let n = 0; n < (o.fronts || []).length; n++) { const F = o.fronts[n], E = F.D, c = this.C, cp = this.cp, sp = this.sp, cz = c.z * c.d, thr = o.fz[n] || 0; for (let y = y0; y < y1; y++) { const Y = (c.y + 8 - y) / cz; for (let x = x0, i = y * W + x0; x < x1; x++, i++) { const z = Z[i], f = K[i] >> 2; E[i] = D[i] && (f ? f > 1 : z * cp - Y * (c.d - z) * sp > thr) ? D[i] : 0; } } F.g.putImageData(F.im, 0, 0, x0, y0, w, h); }
    B.g.putImageData(B.im, 0, 0, x0, y0, w, h); if (q) q.drawImage(B.c, x0, y0, w, h, x0 - 8, y0 - 8, w, h); return B;
  },
  // (half: how many copies to keep of only what stands nearer than fz[n], to lay over somebody who is in the middle of it)
  // a picture of ice that changes hz times a second and is kept in between, like Duo.cel. box: the part of the stage it can cover; paint(Tq) puts the faces in
  show(q, name, T, hz, box, paint, o = {}) {
    const E = this.S1[name] || (this.S1[name] = { k: NaN, s: this.sheet(), f: null }), k = Math.floor(T * hz + (o.ph || 0) + 1e-6), id = box.join() + (o.id || '');
    const cut = o.split && (o.now && E.now !== o.now || !(Math.abs(T - E.T) < 0.045)); E.now = o.now; E.T = T; if (cut) { E.todo = null; E.k = NaN; } // (the picture jumps here, or frames were missed: all of it at once)
    if (o.bank) this.use(o.bank); if (E.todo && E.todo.length) E.todo.shift()(); else if (E.k !== k || E.id !== id) {
      const soft = o.split && !cut && E.id === id, t = cut ? T : (k - (o.ph || 0)) / hz + (soft ? (paint.length > 1 ? 2 : 1) * STEP : 0); this.open(box[0], box[1], box[2], box[3]); const b = [this.x0, this.y0, this.x1, this.y1];
      if (o.half) { E.f = E.f || []; while (E.f.length < o.half) E.f.push(this.sheet()); } const c = Object.assign({ to: E.s, fronts: o.half ? E.f.slice(0, o.half) : null }, o, o.half ? { fz: typeof o.fz === 'function' ? o.fz(t) : o.fz } : {}), end = C => { this.cam(C); [this.x0, this.y0, this.x1, this.y1] = b; this.close(null, c); E.b = [b[0], b[1], b[2] - b[0], b[3] - b[1]]; };
      // (a big one is spread over frames: half of it, the other half, then its colours)
      if (soft) { paint(t, 0); const C = this.C; E.todo = [() => end(C)]; if (paint.length > 1) E.todo.unshift(() => { [this.x0, this.y0, this.x1, this.y1] = b; paint(t, 1); }); } else { paint(t); end(this.C); } E.k = k; E.id = id;
    }
    if (o.bank) this.use(0); if (q) this.lay(q, E.s, E.b, o.a); return E;
  }, S1: {},
  lay(q, s, b, a = 1) { if (b[2] <= 0 || b[3] <= 0) return; if (a < 1) { q.save(); q.globalAlpha *= a; } q.drawImage(s.c, b[0], b[1], b[2], b[3], b[0] - 8, b[1] - 8, b[2], b[3]); if (a < 1) q.restore(); },
  // where a point of the world is on the stage: [x, y, how big things are there, how near]
  pt(x, y, z) { if (this.ya) { const X = x * this.ca + z * this.sa; z = z * this.ca - x * this.sa; x = X; } y -= this.h; const C = this.C, Y = y * this.cp - z * this.sp, D = z * this.cp + y * this.sp, s = C.z * C.d / Math.max(40, C.d - D); return [C.x + x * s, C.y - Y * s, s, D]; },
  sheet() { const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(this.W, this.H); return { c, g, im, D: new Uint32Array(im.data.buffer) }; },
  out0() { return this._o || (this._o = this.sheet()); },
};

// ---------------------------------------------------------------- the rose
// Five rounds of petals, the heart first. n: how many; rb: how far out its foot is; lip: how far out it reaches while it's still a drawing on the ice, wf: half as
// wide as that; L, W: how long and half as wide once it stands; cup: how hollow, dr: how far its shoulders drop, tp: its point; op: the way it leans when it stands,
// from its foot to its lip, at the places RZ_VS (degrees: 0 flat out, 90 straight up, less than 0 curling down again)
const RZ_VS = [0, 0.16, 0.36, 0.58, 0.78, 0.9, 1];
const RZ_ROUND = [
  { n: 5, rb: 62, lip: 104, wf: 58, L: 92, W: 50, cup: 0.75, dr: 0.16, tp: 0.05, op: [70, 84, 95, 101, 104, 102, 94] },
  { n: 6, rb: 72, lip: 134, wf: 62, L: 112, W: 58, cup: 0.8, dr: 0.15, tp: 0.05, op: [58, 72, 86, 94, 92, 74, 48] },
  { n: 7, rb: 82, lip: 168, wf: 68, L: 132, W: 66, cup: 0.86, dr: 0.15, tp: 0.06, op: [44, 58, 72, 82, 76, 44, 2] },
  { n: 8, rb: 90, lip: 208, wf: 74, L: 152, W: 78, cup: 0.98, dr: 0.17, tp: 0.07, op: [27, 40, 55, 62, 46, 8, -34] },
  { n: 9, rb: 96, lip: 254, wf: 80, L: 174, W: 92, cup: 1.15, dr: 0.2, tp: 0.09, op: [4, 14, 28, 35, 18, -18, -52] }];
const RZ_PET = []; RZ_ROUND.forEach((R, l) => { for (let k = 0; k < R.n; k++) RZ_PET.push({ l, k, R, a: (k + [0.5, 0.1, 0.6, 0.15, 0.03][l]) / R.n * TAU + (hash2(l, k, 5) - 0.5) * 0.1, s: 0.96 + 0.08 * hash2(l, k, 6), id: RZ_PET.length }); });
const rzCurve = (K, v) => { let i = 0; while (i < K.length - 2 && v > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return lerp(a[1], b[1], clamp((v - a[0]) / (b[0] - a[0]), 0, 1)); };
RZ_ROUND.forEach(R => { R.oc = R.op.map((a, i) => [RZ_VS[i], a]); });
const RZ_PN = 28, rzPR = new Float32Array(RZ_PN + 4), rzPY = new Float32Array(RZ_PN + 4), rzPC = new Float32Array(RZ_PN + 4), rzPS = new Float32Array(RZ_PN + 4), rzPK = new Float32Array(RZ_PN + 4);
// The net of one petal into P (x, y, z of every knot). e: { k: 0 a drawing on the ice .. 1 standing (a little more: thrown back), up: its lip bent by that much
// more, sz: the size of the whole rose, y: how high its foot is }
function rzNet(p, P, e) {
  const R = p.R, l = p.l, S0 = e.sz || 1, k = e.k == null ? 1 : e.k, k1 = clamp(k, 0, 1), sz = S0 * lerp(1, p.s, k1), L = lerp(R.lip - R.rb, R.L, smooth(k1)) * sz, W = lerp(R.wf, R.W, k1) * sz, n = RZ_PN, dv = 1 / n; let r = R.rb * S0, y = 1 + (4 - l) * 0.5 + (e.y || 0);
  for (let i = 0; i <= n + 3; i++) { const v = i * dv, kv = clamp(k * 1.35 - 0.35 * v, 0, 1.25), th = (rzCurve(R.oc, v) * kv + (e.up || 0) * v * (l ? 1 : 0.25)) * D2R, c = Math.cos(th), s = Math.sin(th); rzPR[i] = r; rzPY[i] = y; rzPC[i] = c; rzPS[i] = s; rzPK[i] = kv; r += c * L * dv; y += s * L * dv; if (r < 1.2) r = 1.2; }
  const ov = 9 * sz * k1, sp = p.a + (e.spin || 0);
  for (let j = 0; j <= RZ_NV; j++) for (let i = 0; i < RZ_CU; i++) {
    const inn = i > 0 && i < RZ_CU - 1 && j > 0 && j < RZ_NV, m0 = Math.abs(RZ_US[i]), u = RZ_US[i] + (inn && m0 > RZ_KEEL + 0.01 ? (hash2(i, j, p.id + 31) - 0.5) * 0.05 : 0), m = Math.abs(u), rr = j / RZ_NV + (inn && m0 > RZ_KEEL + 0.01 ? (hash2(i, j, p.id + 57) - 0.5) * 0.02 : 0), lipf = 1 - (R.dr + 0.2 * (1 - k1)) * m ** 2.2 + (R.tp + 0.13 * (1 - k1)) * Math.max(0, 1 - m / 0.55), v = lipf * (0.34 * m + (1 - 0.34 * m) * rr);
    const g = clamp(v / dv, 0, n + 2.99), g0 = g | 0, f = g - g0, rad = rzPR[g0] + (rzPR[g0 + 1] - rzPR[g0]) * f, yy = rzPY[g0] + (rzPY[g0 + 1] - rzPY[g0]) * f, c = rzPC[g0] + (rzPC[g0 + 1] - rzPC[g0]) * f, s = rzPS[g0] + (rzPS[g0 + 1] - rzPS[g0]) * f, q = Math.min(1, rzPK[g0] + (rzPK[g0 + 1] - rzPK[g0]) * f);
    const wd = W * (0.26 + 0.74 * Math.sin(Math.min(1, v / 0.62) * Math.PI / 2) ** 1.1) * (v > 0.62 ? 1 - 0.2 * ((v - 0.62) / 0.38) ** 2 : 1), a = u * wd, cu = q / (R.cup * W) + 1e-4, ph = clamp(a * cu, -2.9, 2.9), ta = Math.sin(ph) / cu, roll = Math.max(0, m - 0.5) * smooth(clamp((v - 0.42) / 0.45, 0, 1)) * q * (l ? 18 + l * 5 : 5) * sz;
    const d = (1 - Math.cos(ph)) / cu - ov * u - roll + k1 * sz * ((j & 1 ? 1.5 : -1.2) * (m0 < 0.01 ? 0.3 : 1) * (j < RZ_NV ? 1 : 0.4) + (m0 < 0.01 ? -5 : m0 < 0.3 ? -2 : 0)), R1 = rad - s * d, Y1 = yy + c * d, ca = Math.cos(sp), sa = Math.sin(sp), N = (j * RZ_CU + i) * 3; P[N] = sa * R1 + ca * ta; P[N + 1] = Y1; P[N + 2] = ca * R1 - sa * ta;
  }
  return P;
}
// A petal while it's still being made: its edge is there from the start, then veins of ice grow in from the edge, then glass closes between them. at(u, r, t) says
// how light a spot of it is, or that it isn't there yet. rib, glass: how far, 0 .. 1; bare: how bright the veins still are
const rzGrow = { rib: 0, glass: 0, sd: 0, bare: 1, H: new Float32Array(8), set(id) { this.sd = id; for (let n = 0; n < 8; n++) this.H[n] = 0.3 * hash2(n, id, 3); }, at(u, r, t) {
  const m = u < 0 ? -u : u, i = 1 - m; if (m > 0.9 || r > 0.94) return 0.9 - 0.12 * (1 - this.bare); const f = r * RZ_RIBS, k = Math.round(f), d = f > k ? f - k : k - f, g = this.rib * 1.12;
  if (k > 0 && d < 0.13 && i < g) return i > g - 0.1 && g < 1.05 ? 0.96 : t + 0.34 * this.bare; if (m < 0.06 && r > 1 - g) return t + 0.3 * this.bare;
  const s = this.glass * 1.5 - this.H[Math.floor(f) & 7] + 0.12 * Duo.nz(r * 40, m * 6 + this.sd); if (i < s) return i > s - 0.08 && this.glass < 0.98 ? 0.86 : t + 0.1 * this.bare; return -9;
} };
function rzPetal(P, p, o = {}) {
  const S = RZ.S, U = RZ_CU; for (let j = 0; j <= RZ_NV; j++) for (let i = 0; i < U; i++) { const n = j * U + i; RZ.put(S, n, P[n * 3], P[n * 3 + 1], P[n * 3 + 2], RZ_US[i], j / RZ_NV); }
  const add = o.add || 0, i0 = o.ribbon ? 2 : 0, i1 = o.ribbon ? 4 : U - 1, M = o.grow || null, sd = p.id, dp = o.deep == null ? 1 : o.deep, J1 = o.cut == null ? RZ_NV : Math.min(RZ_NV, Math.ceil(RZ_NV * o.cut)), tn = o.thin == null ? 0.2 : o.thin, kin = o.kin == null ? (p.l < 2 ? 1 : 0) : o.kin;
  for (let j = 0; j < J1; j++) for (let i = i0; i < i1; i++) {
    const a = j * U + i, b = a + 1, c = a + U, d = c + 1, fl = (i < 3) !== ((j & 1) === 1), v = (j + 0.5) / RZ_NV, lip = j === RZ_NV - 1 || i === 0 || i === U - 2; RZ.light(S, a, b, c, 1); const l0 = RZ.lt, o0 = RZ.out; RZ.light(S, d, c, b, 1); const l1 = RZ.lt;
    for (let h = 0; h < 2; h++) {
      const out = h ? RZ.out : o0; let t = ((l0 + l1) * 0.5 - 0.1) * 1.22 + (hash2(i * 2 + h, j, sd + 7) - 0.5) * 0.05;
      if (fl) { if (h) { t += 0.03; } else t -= 0.03; } else t += h ? -0.03 : 0.03;
      t = out ? lerp(t, 0.07 + t * (0.8 + 0.5 * v), dp) : lerp(t, -0.04 + (t + 0.1) * (0.16 + 1.1 * smooth(clamp(v * 1.3 - 0.12, 0, 1))), dp); if (lip && v > 0.4) t += 0.1; t = Math.min(0.87, t + add);
      const tri = fl ? (h ? [a, d, c] : [a, b, d]) : (h ? [b, d, c] : [a, b, c]); const edge = !M && !o.ribbon && j === RZ_NV - 1 && tn > 0; if (edge) t = Math.min(0.62, t * 0.9); RZ.face(S, tri[0], tri[1], tri[2], t < 0.02 ? 0.02 : t, out || kin ? 1 : 0, edge ? 1 - tn : 1, M); }
  }
  // its edge: thick clear ice, light all the way along the lip
  if (o.ribbon) { const t = 0.86 + add; for (let j = 0; j < J1; j++) for (const i of [2, 4]) RZ.line(S, j * U + i, j * U + U + i, 1, i === 2 ? t : t - 0.3, 1, 2); return; }
  if (M && M.rib < 0.95) return; const rim = o.rim == null ? 0.88 : o.rim, w = s => s > (o.big || 1.12) ? 2 : 1; for (let i = 0; i < U - 1; i++) { const n = RZ_NV * U + i; RZ.line(S, n, n + 1, w(S[n * 8 + 7]), rim - (i > 2 ? 0.16 : 0)); } for (let j = 3; j < RZ_NV; j++) { const n = j * U, m = n + U - 1; RZ.line(S, n, n + U, 1, rim * (0.36 + 0.055 * j)); RZ.line(S, m, m + U, w(S[m * 8 + 7]), rim * (0.5 + 0.05 * j)); }
}

// ---------------------------------------------------------------- ribbons, crystals, splinters
// A ribbon he has cut: solid ice, a sharp ridge down its middle, one side of it in the light. L: [x, y, z, wx, wy, wz] down its length (the middle and half its
// width), rg: how far the ridge stands out. o: k (whose colour), add, teeth (points of frost along its lower edge), cut (0 .. 1: how much of it is there yet)
function rzBand(L, rg, o = {}) {
  const S = RZ.Q, n = L.length, cut = o.cut == null ? 1 : o.cut, m = clamp(Math.ceil(n * cut), 2, n), add = o.add || 0;
  for (let i = 0; i < m; i++) { const p = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; let nx = ty * p[5] - tz * p[4], ny = tz * p[3] - tx * p[5], nz = tx * p[4] - ty * p[3]; const l = Math.hypot(nx, ny, nz) || 1, w = Math.hypot(p[3], p[4], p[5]), k = Math.min(rg, w * 0.8) / l; nx *= k; ny *= k; nz *= k; const j = (hash2(i, o.seed || 1, 21) - 0.5) * 0.24; RZ.put(S, i * 3, p[0] - p[3] * (1 + j), p[1] - p[4] * (1 + j), p[2] - p[5] * (1 + j)); RZ.put(S, i * 3 + 1, p[0] + nx + p[3] * 0.16, p[1] + ny + p[4] * 0.16, p[2] + nz + p[5] * 0.16); RZ.put(S, i * 3 + 2, p[0] + p[3] * (1 - j), p[1] + p[4] * (1 - j), p[2] + p[5] * (1 - j)); }
  for (let i = 0; i < m - 1; i++) { const a = i * 3, hot = o.hot ? o.hot * Math.max(0, 1 - (m - 2 - i) / 7) : 0; for (const [A, B, C, h] of [[a, a + 1, a + 3, 0], [a + 1, a + 4, a + 3, 1], [a + 1, a + 2, a + 4, 2], [a + 2, a + 5, a + 4, 3]]) { RZ.light(S, A, B, C, 0.4); RZ.face(S, A, B, C, Math.max(0.03, RZ.lt * 1.05 + (hash2(i * 4 + h, o.seed || 1, 22) - 0.5) * (o.jag || 0.09) + add + hot + (o.gl ? o.gl * Math.max(0, 1 - i / 3.4) : 0)), o.k == null ? RZ.out : o.k, 1); } }
  const e = 0.8 + add; for (let i = 0; i < m - 1; i++) { RZ.line(S, i * 3, i * 3 + 3, 1, e, o.k || 0, 2); if (i % 3) RZ.line(S, i * 3 + 2, i * 3 + 5, 1, e * 0.6, o.k || 0, 2); }
  if (o.teeth) for (let i = 1; i < m - 1; i++) { const p = L[i], f = Math.sin(i / (n - 1) * Math.PI), h = o.teeth * f * (0.35 + 0.9 * hash2(i, o.seed || 1, 23)); if (h < 2.5) continue; const s = p[4] < 0 ? 1 : -1, x = p[0] + p[3] * s * 0.8, y = p[1] + p[4] * s * 0.8, z = p[2] + p[5] * s * 0.8, w = 2.2 + h * 0.13; RZ.put(S, 390, x - w, y, z); RZ.put(S, 391, x + w, y, z); RZ.put(S, 392, x + (hash2(i, 3, 24) - 0.5) * 3, y - h, z); RZ.put(S, 393, x, y, z + w); RZ.face(S, 390, 393, 392, 0.62 + add, 0, 1); RZ.face(S, 393, 391, 392, 0.2 + add, 0, 1); }
}
// A crystal: from (x, y, z), pointing along (dx, dy, dz), r thick, five sides and a point
function rzSpike(x, y, z, dx, dy, dz, r, seed, o = {}) {
  const S = RZ.Q, l = Math.hypot(dx, dy, dz) || 1, ax = dx / l, ay = dy / l, az = dz / l; let bx = -ay, by = ax, bz = 0; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl; if (bl < 0.01) { bx = 1; by = 0; } const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, n = 5, sh = 0.62 + 0.16 * hash2(seed, 1, 25), a0 = hash2(seed, 2, 25) * TAU, add = o.add || 0;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r, q = 0.86 + 0.16 * hash2(seed, i, 26), v = sh + 0.1 * (hash2(seed, i, 27) - 0.5); RZ.put(S, i, x + bx * c * 0.72 + cx * s * 0.72, y + by * c * 0.72 + cy * s * 0.72, z + bz * c * 0.72 + cz * s * 0.72); RZ.put(S, n + i, x + dx * v + (bx * c + cx * s) * q, y + dy * v + (by * c + cy * s) * q, z + dz * v + (bz * c + cz * s) * q); }
  RZ.put(S, 2 * n, x + dx, y + dy, z + dz); for (let i = 0; i < n; i++) { const j = (i + 1) % n; RZ.light(S, i, j, n + i); const t = RZ.lt + add; RZ.face(S, i, j, n + j, t * 0.55, o.k || 0, 1); RZ.face(S, i, n + j, n + i, t * 0.8, o.k || 0, 1); RZ.light(S, n + i, n + j, 2 * n); RZ.face(S, n + i, n + j, 2 * n, RZ.lt * 1.15 + 0.08 + add, o.k || 0, 1); }
  for (let i = 0; i < n; i++) RZ.line(S, n + i, 2 * n, 1, 0.8 + add, o.k || 0, 1);
}
// A splinter of petal: a long kite with a ridge, at (x, y, z), s big, turned by a, b, c
function rzShard(x, y, z, s, a, b, c, seed, o = {}) {
  const S = RZ.Q, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c), w = s * (0.3 + 0.2 * hash2(seed, 1, 28)), m = s * (0.1 + 0.5 * hash2(seed, 2, 28)), P = [[0, s, 0], [w, m, -s * 0.1], [w * 0.7, -s * 0.35, -s * 0.06], [0, -s * (0.7 + 0.3 * hash2(seed, 3, 28)), 0], [-w * 0.8, -s * 0.2, -s * 0.08], [-w * 0.9, m * 0.8, -s * 0.05], [w * 0.12, m * 0.45, s * 0.24]];
  for (let i = 0; i < 7; i++) { const [X, Y, Z] = P[i], x1 = X * cc - Y * sc, y1 = X * sc + Y * cc, y2 = y1 * cb - Z * sb, z2 = y1 * sb + Z * cb; RZ.put(S, i, x + x1 * ca + z2 * sa, y + y2, z - x1 * sa + z2 * ca); }
  const k = o.k == null ? (hash2(seed, 5, 28) > 0.66 ? 1 : 0) : o.k, al = o.al || 1; for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; RZ.light(S, i, j, 6); RZ.face(S, i, j, 6, Math.max(0.05, RZ.lt * 1.1 + (o.add || 0) + (hash2(seed, i, 29) - 0.5) * 0.1), k, al); } for (let i = 0; i < 6; i++) RZ.line(S, i, (i + 1) % 6, S[i * 8 + 7] > 1.7 ? 2 : 1, i < 3 ? 0.9 : 0.6, k, 1);
}

// ---------------------------------------------------------------- the frozen sea, wherever it's seen from
const RZ_SN = ['#0c1c42', '#17346a', '#2a5490', '#4a7fb6', '#7cb0d2', '#b4d8e8'], RZ_NIGHT = ['#050818', '#080e26', '#0c1636', '#122048', '#1a2e5e'], RZ_AU = ['#0c2c44', '#124a5c', '#1a6c70', '#2c9484', '#58c09a'], RZ_AV = ['#141a4a', '#241f68', '#3a2c88', '#5640a4'], RZ_FL = ['#040716', '#060b20', '#0a122e', '#0f1c42', '#16305e', '#22487c'];
// the night over it: stars, and curtains of light hanging in folds
function rzNight() { return Duo.still('rzNight', 1300, 330, (put, D, W, H) => {
  const N = Duo.ramp(RZ_NIGHT), A = Duo.ramp(RZ_AU), V = Duo.ramp(RZ_AV); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = Duo.tone(N, 0.05 + 0.75 * (y / H) ** 1.6 + (Duo.nz(x * 0.01, y * 0.03) - 0.5) * 0.12, x, y, 0.7);
  for (let i = 0; i < 440; i++) { const x = hash2(i, 1, 601) * W, y = hash2(i, 2, 601) * H * 0.9, b = hash2(i, 3, 601); put(x, y, Duo.hex(b > 0.9 ? '#cfe6f4' : b > 0.6 ? '#6a86b8' : '#34497c')); if (b > 0.965) { put(x + 1, y, Duo.hex('#6a86b8')); put(x - 1, y, Duo.hex('#6a86b8')); put(x, y - 1, Duo.hex('#6a86b8')); put(x, y + 1, Duo.hex('#6a86b8')); } }
  for (const [y0, am, f, h, s, c] of [[150, 40, 0.011, 150, 3, V], [196, 34, 0.0085, 170, 1, A], [262, 20, 0.014, 96, 7, A]]) for (let x = 0; x < W; x++) {
    const fold = Math.sin(x * f + s) + 0.5 * Math.sin(x * f * 2.3 + s * 2), d = Math.abs(Math.cos(x * f + s) + 1.15 * Math.cos(x * f * 2.3 + s * 2)), b = y0 + fold * am + 5 * Duo.nz(x * 0.09, s), st = 0.55 + 0.45 * Duo.nz(x * 0.22, s * 3) + 0.25 * (Duo.nz(x * 0.6, s) - 0.5), g = (0.45 + 0.55 / (0.55 + d)) * st * smooth(clamp(Duo.nz(x * 0.006 + s, 4) * 2.4 - 0.5, 0, 1)), hh = h * (0.5 + 0.6 * Duo.nz(x * 0.05, s + 9));
    for (let y = Math.max(0, Math.floor(b - hh)); y < Math.min(H, b + 5); y++) { const u = (b - y) / hh, v = u < 0 ? (1 + u * hh / 5) * 0.8 : (1 - u) ** 1.5 * (u < 0.06 ? 1 : 0.86), k = v * g * 1.25; if (k > 0.13 + 0.1 * bayer(x, y)) put(x, y, Duo.tone(c, k, x, y, 0.7)); }
  }
}); }
// The sky down to the horizon hy, and the far ridge of pressed-up ice on it. cx: how far the camera has turned
function rzSky(q, hy, cx = 0, T = 0, dn = 0) {
  if (hy < -8) return; const N = rzNight(), h = Math.min(330, Math.ceil(hy) + 9); q.drawImage(N, clamp(Math.round(52 + cx + T * 1.2), 0, 640), 330 - h - dn, 656, h, -8, Math.ceil(hy) - h, 656, h); if (hy + 9 > 338) return;
  for (let l = 0; l < 2; l++) for (let i = 0; i < 26; i++) { const x = -40 + i * 28 + hash2(i, l, 611) * 24, H = (4 + 17 * hash2(i, l, 612) ** 2) * (l ? 0.7 : 1.1), w = 12 + 22 * hash2(i, l, 613), px = x + (hash2(i, l, 614) - 0.5) * w * 0.8; Duo.poly(q, [[x - w, hy + 1], [px, hy - H], [x + w, hy + 1]], l ? '#0d1d44' : '#0a1534'); Duo.poly(q, [[x - w, hy + 1], [px, hy - H], [x - w * 0.12, hy + 1]], l ? '#1c3c70' : '#122a56'); }
}
// the sky's own light again on top of it, for when it ought to burn
function rzLift(g, hy, cx, T, k, dn = 0) { const h = Math.min(330, Math.ceil(hy) + 9); if (h < 10) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= k; g.drawImage(rzNight(), clamp(Math.round(52 + cx + T * 1.2), 0, 640), 330 - h - dn, 656, h - 6, -8, Math.ceil(hy) - h, 656, h - 6); g.restore(); }
// The ice: rows going back to the horizon, the sky lying in it upside down, plates of it pressed together, and the grooves he has cut. C: the camera
function rzIce(q, C, T, o = {}) {
  RZ.cam(C); const hy = C.y - C.z * C.d * Math.tan(C.p), y0 = Math.max(-8, Math.ceil(hy)); q.fillStyle = RZ_FL[1]; q.fillRect(-8, y0, AW + 16, AH + 9 - y0); const far = C.p < 0.5;
  for (let y = y0; y < AH + 8; y++) { const s = 1 - clamp((y - hy) / 150, 0, 1), t = far ? 0.5 + 0.42 * s ** 2.2 : 0.34 + 0.0006 * y; q.fillStyle = RZ_FL[clamp(Math.floor(t * 5 + (y & 1 ? 0.24 : -0.24)), 0, 4)]; q.fillRect(-8, y, AW + 16, 1); }
  if (hy > -8) { const N = rzNight(); q.save(); q.globalAlpha *= 0.42; for (let y = y0; y < Math.min(AH + 8, y0 + 190); y += 2) { const u = y - hy, sy = clamp(Math.round(329 - (o.dn || 0) - u * 1.25), 0, 328), j = Math.round((Duo.nz(u * 0.23, 3 + T * 0.5) - 0.5) * (4 + u * 0.12)); q.drawImage(N, clamp(Math.round(52 + (o.cx || 0) + T * 1.2) + j, 0, 644), sy, 656, 1, -8, y, 656, 2); } q.restore(); }
  const pr = (x, z) => { const p = RZ.pt(x, 0, z); return [p[0], p[1]]; }, zm = Math.min(520, (C.d - 130) / Math.max(0.2, Math.cos(C.p)));
  if (!rzIce.P) { rzIce.P = []; for (let j = 0; j < 9; j++) for (let i = -7; i < 7; i++) { const g = (a, b) => [(a + (hash2(a, b, 621) - 0.5) * 0.75 + (b & 1) * 0.5) * 150, -950 + (b + (hash2(a, b, 622) - 0.5) * 0.7) * 165]; rzIce.P.push([[g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)], hash2(i, j, 623), i, j]); } }
  for (const [P, h] of rzIce.P) { if (P.some(p => p[1] > zm)) continue; const Q = P.map(p => pr(p[0], p[1])); if (Q.every(p => p[0] < -8) || Q.every(p => p[0] > AW + 8) || Q.every(p => p[1] > AH + 8)) continue; if (h > 0.55 || h < 0.2) { q.save(); q.globalAlpha *= 0.45; Duo.poly(q, Q, h > 0.85 ? '#1c3c70' : h > 0.55 ? '#122a56' : '#040716'); q.restore(); } const a = Q[0], b = Q[1], c = Q[3]; for (const [u, v, e] of [[a, b, 1], [a, c, 2]]) { if (hash2(P[0][0] | 0, e, 624) < 0.4) continue; const w = u[1] > hy + 60 ? 1.5 : 0.8; Duo.poly(q, [[u[0], u[1] - w * 0.6], [v[0], v[1] - 0.4], [v[0] + 0.4, v[1] + 0.6], [u[0] + w, u[1] + w * 0.6]], hash2(P[0][0] | 0, e, 625) > 0.6 ? '#22487c' : '#16305e'); } }
}
// the groove he has skated round the middle, from angle a0 to a1, r(a) out from it, w wide


// ---------------------------------------------------------------- the clock of it
// in: he skates in; stop: he's beside her; out: the fight. grab: the ice takes their feet; cut: his first pass; swing: he has her by the hand; ridge: her ice goes
// through them; lift: she's up; lance: from up there; toss: she's thrown; under: he cuts beneath her; land; race: his last cuts; cross: both through the middle;
// top: seen from above; meet: the drawing closes; page: it gets up; laps: he goes round, a round of petals up behind him each time; hang, dive, stab;
// click, crack; high: miles up; ring: each round of it drawn; open: the sea opens; full: all of it; fall: and down again, the outside first; ride: the two of them come down the last of it; slam: it's down; alone: only the small one left; burst; after; finish
const RT = { in: 1.6, stop: 2.92, out: 4.1, grab: [4.92, 5.04, 5.16], cut: [5.44, 5.6, 5.76], take: 6.3, swing: 6.46, ridge: [6.78, 7.24, 7.7], gather: 7.98, lift: 8.2, held: 8.46, lance: [8.7, 8.96, 9.2], toss: 9.5, under: [9.8, 9.98, 10.16], land: 10.52, race: [10.88, 10.99, 11.1], cross: 11.38, top: 11.46, back: 11.94, meet: 12.46, page: 12.8, laps: [13, 13.86, 14.5, 15, 15.38, 15.68], hang: 16.62, dive: 17.86, stab: 18.1, click: 19.06, high: 19.7, ring: [20.02, 20.3, 20.56, 20.8, 21.04], open: 21.6, full: 23.9, fall: 24.85, ride: 26, slam: 27.28, alone: 27.88, burst: 28.66, after: 29.66, finish: 31.86 };
const rzE = (a, b, T) => clamp((T - a) / (b - a), 0, 1), rzS = (a, b, T) => smooth(rzE(a, b, T));
// opened with some weight: slow to start, past where it stops, and back
const rzFling = k => k <= 0 ? 0 : k >= 1 ? 1 : smooth(Math.min(1, k * 1.3)) + 0.075 * Math.sin(clamp((k - 0.4) / 0.6, 0, 1) * Math.PI);
// a camera's way through its keys [T, x, y, how far down it looks, how far off, size, how high up it looks, how far round it has gone]: smooth, without stopping at each one, never past one
function rzWay(K) {
  const D = K.map((b, i) => { const a = K[i - 1], c = K[i + 1]; return b.map((v, n) => { if (!n || !a || !c) return 0; const u = (v - a[n]) / (b[0] - a[0]), w = (c[n] - v) / (c[0] - b[0]); return u * w <= 0 ? 0 : 2 * u * w / (u + w); }); });
  return T => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= T) i++; const a = K[i], b = K[i + 1], d = b[0] - a[0], u = clamp((T - a[0]) / d, 0, 1), u2 = u * u, u3 = u2 * u, m = n => (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * d * D[i][n] + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * d * D[i + 1][n]; return { x: m(1), y: m(2), p: m(3), d: m(4), z: m(5), h: m(6), a: m(7) }; };
}
const rzAt = (C, x, y, z) => { if (C.a) { const c = Math.cos(C.a), s = Math.sin(C.a), X = x * c + z * s; z = z * c - x * s; x = X; } y -= C.h || 0; const cp = Math.cos(C.p), sp = Math.sin(C.p), D = z * cp + y * sp, s = C.z * C.d / Math.max(40, C.d - D); return [C.x + x * s, C.y - (y * cp - z * sp) * s, s, D]; };
const RZ_NET = RZ_PET.map(() => new Float32Array(RZ_N * 3));
// ---------------------------------------------------------------- small ice
// Bits of ice flying off a hit: flat two-sided splinters. dt since it broke. o: n, v (speed), size, dir (-1 .. 1), g, life
function rzBits(q, x, y, dt, seed, o = {}) {
  if (dt < 0 || dt > (o.life || 0.6)) return; const n = o.n || 9, v = o.v || 210, g = o.g == null ? 520 : o.g, L = o.life || 0.6, C = ['#0e2552', '#2a66a8', '#6ab4da', '#d4f0f8'], V = ['#221650', '#5656c0', '#8082de', '#e0e4ff'];
  for (let i = 0; i < n; i++) { const a = hash2(i, seed, 641) * TAU, s = v * (0.35 + 0.8 * hash2(i, seed, 642)), e = (1 - Math.exp(-dt * 5)) / 5, X = x + (Math.cos(a) + (o.dir || 0) * 0.8) * s * e * 2, Y = y + (Math.sin(a) * 0.8 - 0.35) * s * e * 2 + g * dt * dt * 0.5, z = (o.size || 6) * (0.4 + 0.9 * hash2(i, seed, 643) ** 1.5) * (1 - smooth(dt / L) * 0.7), r = a + dt * 9 * (i % 2 ? 1 : -1), c = Math.cos(r), k = Math.sin(r), P = (u, w) => [X + c * u - k * w, Y + k * u + c * w], R = i % 4 === 3 ? V : C; if (z < 0.8) continue; Duo.poly(q, [P(-z, 0), P(0, -z * 0.42), P(z * 1.3, 0)], R[2 + (i % 2)]); Duo.poly(q, [P(-z, 0), P(z * 1.3, 0), P(0, z * 0.42)], R[i % 3 ? 1 : 0]); }
}
// a hit: crystals shot out of the place, the way the blow went (dir -1 .. 1, 0 for straight up), all of different lengths, gone again in a fifth of a second
function rzFrost(q, x, y, dt, s, seed, vio, dir = 0, kind = 0) {
  if (dt < 0 || dt > 0.22) return; const k = dt < 0.05 ? 0.5 + 0.5 * dt / 0.05 : 1, u = rzE(0.06, 0.22, dt), th = -Math.PI / 2 + dir * 1.25, R = vio ? ['#221650', '#38308c', '#5656c0', '#c4c8fa'] : ['#0e2552', '#1d4f92', '#3a7ab4', '#b8e0f0'], L = [];
  const n0 = kind === 2 ? 12 : 8; for (let i = 0; i < n0; i++) { const f = (i - (n0 - 1) / 2) / ((n0 - 1) / 2), h1 = hash2(i, seed, 651) - 0.5, h2 = hash2(i, seed, 652); let a, l; if (kind === 1) { a = -0.5 - 0.75 * (i / 7) + h1 * 0.3; if (dir < 0) a = Math.PI - a; l = s * (1.35 - 0.8 * i / 7) * (0.6 + 0.6 * h2); } else if (kind === 2) { const u = Math.abs(f), sd = Math.sign(f); a = -Math.PI / 2 + sd * (0.35 + 0.85 * u) + h1 * 0.34; l = s * (1.1 - 0.35 * u) * (0.45 + 0.9 * h2); } else { a = th + f * 1.35 + h1 * 0.35; l = s * (1.25 - 0.75 * Math.abs(f)) * (0.6 + 0.65 * h2); } L.push([l, a, i]); } L.sort((a, b) => a[0] - b[0]);
  for (const [l0, a, i] of L) { const l = l0 * k, b = l * u * 0.95 + 2, e = l * (1 + u * 0.25), w = (2.2 + s * 0.13 * (0.6 + 0.7 * hash2(i, seed, 653))) * (1 - u * 0.75), m = lerp(b, e, 0.62), c = Math.cos(a), d = Math.sin(a), P = (r, v) => [x + c * r - d * v, y + d * r + c * v], n = P(m, w * 0.2), up = d * 0.6 - c * 0.3 < 0; if (w < 0.8) continue; Duo.poly(q, [P(b, -w * 0.5), P(m, -w), P(e, 0), n], R[c > 0 ? 3 : 1]); Duo.poly(q, [P(b, w * 0.5), P(m, w), P(e, 0), n], R[c > 0 ? 1 : 3]); Duo.poly(q, [P(b, -w * 0.5), n, P(b, w * 0.5)], R[2]); Duo.poly(q, [P(b, -w * 0.5), P(b, w * 0.5), P(b - w * 0.4, 0)], R[0]); }
}
// snow thrown up: solid puffs. k: 0 .. 1 how far it has gone
function rzPuff(q, x, y, r, k, seed, o = {}) {
  if (k <= 0 || k >= 1) return; const B = [], n = (o.n || 8) * (o.full ? 3 : 2), e = 1 - (1 - k) ** 2.6, sq = o.sq || 0.24, g = k < 0.2 ? 0.5 + 2.5 * k : 1 - (k - 0.2) * 1.2; for (let i = 0; i < n; i++) { const f = hash2(i, seed, 663) ** 1.6; if (o.full) { const a = (i + hash2(i, seed, 661)) / n * TAU, d = r * e * (0.86 + 0.24 * hash2(i, seed, 662)), z = r * (0.035 + 0.055 * f) * g; B.push([x + Math.cos(a) * d, y + Math.sin(a) * d * sq - z * 0.4 - r * 0.12 * hash2(i, seed, 664) * Math.sin(k * Math.PI), z, Math.sin(a) * 30]); } else { const u = hash2(i, seed, 661), z = r * (0.07 + 0.1 * f) * g; B.push([x + ((o.dir || 0) * (0.15 + u) + (u - 0.5) * 0.5) * r * e, y - z * 0.6 - r * 0.42 * hash2(i, seed, 664) * e * (1 - 0.4 * u), z, i]); } }
  Duo.billow(q, B, RZ_SN, { rough: o.eat ? 0.34 : 0.24, seed, light: [-0.4, -0.8, 0.4], line: 1, eat: o.eat ? smooth(clamp((k - 0.16) / 0.62, 0, 1)) : 0 });
}
// one flake of snow, six arms, stopped in the air
function rzFlake(q, x, y, s, c) { const r = (a, b, w, h) => q.fillRect(Math.round(x) + a, Math.round(y) + b, w, h); q.fillStyle = c; if (s < 1) { r(0, 0, 1, 1); return; } if (s < 2) { r(-1, 0, 3, 1); r(0, -1, 1, 3); return; } r(-3, 0, 7, 1); r(0, -3, 1, 7); r(-2, -2, 1, 1); r(2, -2, 1, 1); r(-2, 2, 1, 1); r(2, 2, 1, 1); if (s > 2.5) { r(-5, 0, 1, 1); r(5, 0, 1, 1); r(0, -5, 1, 1); r(0, 5, 1, 1); r(-1, -4, 3, 1); r(-1, 4, 3, 1); r(-4, -1, 1, 3); r(4, -1, 1, 3); } }

// ---------------------------------------------------------------- the start: seen from straight above, on black ice
const RZ_TOP = { x: 320, y: 206, p: 1.02, d: 900, z: 1 };
const rzSpin = T => { const k = rzE(RT.in - 0.15, RT.stop, T); return { a: 2.6 + (k * 0.6 + k * k * 0.4) * TAU * 2.35, r: lerp(320, 25, 1 - (1 - k) ** 1.45) }; };
const rzEdge = (g, P, c) => { for (let j = 1; j < P.length; j++) { const u = P[j - 1], v = P[j]; Duo.poly(g, Math.abs(v[0] - u[0]) > Math.abs(v[1] - u[1]) ? [[u[0], u[1] - 0.6], [v[0], v[1] - 0.6], [v[0], v[1] + 0.8], [u[0], u[1] + 0.8]] : [[u[0] - 0.6, u[1]], [v[0] - 0.6, v[1]], [v[0] + 0.8, v[1]], [u[0] + 0.8, u[1]]], c); } };
// one round of frost petals on the ice, seen from above, at t. (Over ones already there it's painted in the other order, so that it goes under them)
const rzRos = { n: 0, t: 0 }, rzPaper = () => { const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; const g = c.getContext('2d'); g.translate(8, 8); return { c, g }; };
function rzRosN(g, l, t, C) {
  RZ.cam(C || RZ_TOP); const F = [[0.2, 0.5], [0.48, 1], [0.72, 0.86], [0.88, 0.46]], n = 5 + l * 2, r0 = 6 + l * 27, len = 54 + l * 9, under = t > 90; for (let i = 0; i < n; i++) {
    const h = 0.1 * hash2(i, l, 671), k0 = rzE(RT.stop - 0.05 + l * 0.12 + h, RT.stop + 0.26 + l * 0.12 + h, t); if (k0 <= 0) continue; const k = 1 - (1 - k0) ** 2.2, a = (i + (l & 1) * 0.5) / n * TAU + l * 0.35 + 0.3, sa = Math.sin(a), ca = Math.cos(a), W = (r0 + len * 0.55) * Math.PI / n * 1.02, P = (u, w) => { const r = r0 + len * u * k, x = w * W * (0.35 + 0.65 * k), p = RZ.pt(sa * r + ca * x, 0, ca * r - sa * x); return [p[0], p[1]]; }, L = F.map(f => P(f[0], -f[1])), Q = F.map(f => P(f[0], f[1])), b = P(0, 0), tp = P(1, 0), m = P(0.46, 0), lt = Math.sin(a - 0.9) > 0, hot = 1 - rzE(0.5, 1, k0), C = lt ? ['#123066', '#1d4f92', '#0a1c44', '#123a74'] : ['#0a1c44', '#123a74', '#123066', '#1d4f92'];
    const D = [() => Duo.poly(g, [b, ...L, tp, ...Q.slice().reverse()].map(p => [p[0] + 1, p[1] + 3]), '#040817'), () => { Duo.poly(g, [b, L[0], L[1], m], C[0]); Duo.poly(g, [m, L[1], L[2], L[3], tp], hot > 0.3 ? '#2a66a8' : C[1]); Duo.poly(g, [b, Q[0], Q[1], m], C[2]); Duo.poly(g, [m, Q[1], Q[2], Q[3], tp], hot > 0.3 ? '#4a8cc0' : C[3]); }, () => { rzEdge(g, [m, tp], '#3a7ab4'); rzEdge(g, [...L, tp], hot > 0 ? '#e6f8fe' : l % 2 ? '#8082de' : '#6aaed4'); rzEdge(g, [Q[1], Q[2], Q[3], tp], hot > 0 ? '#e6f8fe' : l % 2 ? '#5656c0' : '#3a7ab4'); }]; if (under) D.reverse(); for (const f of D) f();
  }
}
const RZ_BK = {}; function rzBack(n) { let e = RZ_BK[n]; if (e) return e; e = RZ_BK[n] = rzPaper(); rzIce(e.g, RZ_TOP, 0); return e; }          // (the ice under it, painted once)
function rzStance(q, T) {
  q.drawImage(rzBack('top').c, -8, -8); RZ.cam(RZ_TOP);
  // frost going out over the ice from where they stand, one round of petals after another, the shape of what's coming
  Duo.cel(q, 'rzRos', T, 20, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const done = l => RT.stop + 0.36 + l * 0.12, K = rzRos; if (!K.c) K.c = rzPaper(); if (t < K.t) K.n = 0; K.t = t; if (!K.n) { K.n = 0; K.c.g.clearRect(0, 0, AW + 16, AH + 16); } while (K.n < 6 && t > done(K.n)) { K.c.g.save(); K.c.g.globalCompositeOperation = 'destination-over'; rzRosN(K.c.g, K.n, 99); K.c.g.restore(); K.n++; } for (let l = 5; l >= K.n; l--) rzRosN(g, l, t); g.drawImage(K.c.c, -8, -8); } });
  // the groove his skate is cutting
  const e = rzSpin(T).a, s0 = 2.6, L = []; for (let t = RT.in - 0.15; t < Math.min(T, RT.stop); t += 0.014) { const s = rzSpin(t); L.push([RZ.pt(Math.sin(s.a) * s.r, 0, Math.cos(s.a) * s.r), RZ.pt(Math.sin(s.a) * (s.r + 2.4), 0, Math.cos(s.a) * (s.r + 2.4)), t]); }
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], hot = T - a[2] < 0.2; Duo.poly(q, [[a[0][0], a[0][1] + 1], [b[0][0], b[0][1] + 1], [b[1][0], b[1][1] + 3], [a[1][0], a[1][1] + 3]], '#040817'); Duo.poly(q, [[a[0][0], a[0][1] - 0.5], [b[0][0], b[0][1] - 0.5], [b[1][0], b[1][1] + 1], [a[1][0], a[1][1] + 1]], hot ? '#eefcff' : '#6ab4da'); }
  // snow off the edge
  for (let i = 0; i < 70; i++) { const t0 = RT.in + (i + hash2(i, 1, 672)) / 70 * (RT.stop - RT.in), d = T - t0; if (d < 0 || d > 0.5) continue; const s = rzSpin(t0), o = s.r + 6 + 60 * (1 - Math.exp(-d * 5)) * (0.4 + hash2(i, 2, 672)), p = RZ.pt(Math.sin(s.a + 0.2 * d) * o, 40 * d * hash2(i, 3, 672), Math.cos(s.a + 0.2 * d) * o), z = d < 0.25 ? 3 : 2; Duo.rect(q, p[0], p[1], z, z, i % 3 ? '#a2d6ea' : '#eefcff'); }
  if (T > RT.stop - 0.06) rzPuff(q, 300, 217, 58, rzE(RT.stop - 0.06, RT.stop + 0.6, T), 3, { dir: -0.7 });
}

// ---------------------------------------------------------------- the two of them on skates
// Her drawing only knows two ways to stand. On the ice her legs are drawn here: one foot under her on a blade of her own ice, the other wherever the pose puts it,
// and a skirt that swings and opens out. A pose asks for it with rzL: 1, and says rzfx, rzfy the foot she skates on (from under her, and up), rzbx, rzby the free one,
// rzfl how far the skirt flies out (0 .. 1), rzsw which way it's blown
const RZ_LEGS = new Map();
function rzLegs(p) {
  const G = mageRig(p), key = [p.rzfx, p.rzfy, p.rzbx, p.rzby, p.rzfl * 6, p.rzsw, G.body, G.Lh].map(n => Math.round(n)).join(); let e = RZ_LEGS.get(key); if (e) return e; if (RZ_LEGS.size > 90) RZ_LEGS.clear();
  const W = 64, x0 = -32 + (G.lunge ? 1 : 0), H = G.Lh + 10, M = Array.from({ length: H }, () => new Array(W).fill('.')), put = (x, y, c) => { const X = Math.round(x) - x0, Y = Math.round(y) + G.Lh; if (X >= 0 && X < W && Y >= 0 && Y < H) M[Y][X] = c; };
  // a leg: from the hip to the foot, bent at the knee, a cream stocking, then the boot, then the blade under it
  const leg = (hx, fx, fy, far) => {
    const hy = -13 + G.body, F = [fx, -3 - fy], dx = F[0] - hx, dy = F[1] - hy, L = clamp(Math.hypot(dx, dy) * 0.515, 7.4, 10.5), d = Math.min(Math.hypot(dx, dy), L * 2 - 0.05), a = Math.atan2(dy, dx), b = Math.acos(clamp(d / (2 * L), -1, 1)), K = [hx + Math.cos(a - b) * L, hy + Math.sin(a - b) * L], fr = [hx + Math.cos(a) * d, hy + Math.sin(a) * d];
    const cap = (A, B, r, C) => { const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) * 2) + 1, l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l, s = nx + ny < 0 ? 1 : -1; for (let i = 0; i <= n; i++) for (let w = -r; w <= r + 0.01; w += 0.5) { const u = w / r * s; put(A[0] + (B[0] - A[0]) * i / n + nx * w, A[1] + (B[1] - A[1]) * i / n + ny * w, C[u > 0.35 ? 2 : u < -0.35 ? 0 : 1]); } };
    const st = far ? ['q', 'q', 'r'] : ['q', 'r', 't'], bt = far ? ['o', 'o', 'O'] : ['o', 'O', 'Q'], c = [lerp(K[0], fr[0], 0.3), lerp(K[1], fr[1], 0.3)]; cap([hx, hy], K, 1.7, st); cap(K, c, 1.6, st); cap(c, fr, 1.6, bt); cap([lerp(K[0], fr[0], 0.34), lerp(K[1], fr[1], 0.34)], [lerp(K[0], fr[0], 0.42), lerp(K[1], fr[1], 0.42)], 1.8, ['q', 't', 'v']);
    // the foot points on along the shin when the leg is out behind her, flat when she stands on it
    const l = Math.hypot(fr[0] - K[0], fr[1] - K[1]) || 1, up = fy > 3 || fy < 0, tx = up ? (fr[0] - K[0]) / l : 1, ty = up ? (fr[1] - K[1]) / l : 0, nx = up ? ty * (tx < 0 ? 1 : -1) : 0, ny = up ? -tx * (tx < 0 ? 1 : -1) : 1; cap([fr[0] - tx * 0.6, fr[1] - ty * 0.6], [fr[0] + tx * 2.6, fr[1] + ty * 2.6], 1.2, bt);
    for (let i = -2.5; i <= 4; i += 0.5) { put(fr[0] + tx * i + nx * 2, fr[1] + ty * i + ny * 2, 'z'); put(fr[0] + tx * i + nx * 3, fr[1] + ty * i + ny * 3, i > 3 ? 'z' : 'Z'); }
  };
  leg(-1.5, p.rzbx, p.rzby, true); leg(1.5, p.rzfx, p.rzfy, false);
  // the skirt over them: it lies along the free leg, and opens like a bell when she turns
  const fl = clamp(p.rzfl, 0, 1), sw = p.rzsw, y0 = -15, hem = -5.5 - 4 * fl + Math.min(0, G.body - 3) * 0, up = clamp(p.rzby * 0.55, 0, 6), back = clamp(-p.rzbx * 0.42, 0, 9), hw = 8 + 6 * fl, pat = 'ccCDDddgrtvgddCc';
  for (let y = y0; y <= 0; y++) { const t = (y - y0) / (hem - y0), k = Math.max(0, Math.min(t, 1.35)) ** 1.15, xl = lerp(-6, -hw - back * (up > 1 ? 1 : 0.3), k) + sw * k, xr = lerp(6, hw, k) + sw * k * 0.7; for (let x = Math.ceil(xl); x <= Math.floor(xr); x++) { const u = (x - xl) / Math.max(1, xr - xl), yb = hem - (u < 0.45 ? up * (1 - u / 0.45) : 0) + (fl > 0.5 ? Math.round(Math.sin(u * 14 + sw) * 0.9) : 0), d = y - yb; if (d > 1.5) continue; let c = pat[Math.min(15, Math.floor(u * 16))]; if (d > 0.5) c = 'qrtvtrt'[(x + 70) % 7]; else if (d > -0.5) c = 'G'; else if (fl > 0.25 && (Math.floor(u * 9 + sw * 0.3) & 1) && c !== 'v' && c !== 't') c = c === 'D' ? 'd' : c === 'd' ? 'C' : c === 'C' ? 'c' : c; put(x, y, c); } }
  e = M.map(r => r.join('')); RZ_LEGS.set(key, e); return e;
}
(function () {
  const A = ART.mage, was = A.draw, MP = A.poses, sk = (n, o) => { MP[n] = Object.assign({}, MP.idle, { rzL: 1, rzfx: 1, rzfy: 0, rzbx: -4, rzby: 1, rzfl: 0.3, rzsw: 0, sb: 1, bx: -5, by: -16, br: 80, bo: 0, look: 1 }, o); };
  A.draw = function (p, st, o) { if (!(p.rzL > 0.5)) return was.apply(this, arguments); const L = MAGE.legs, a = L.stand, b = L.lunge, ch = mageChars(); if (!ch.z) { ch.z = PK('#4a8cc0'); ch.Z = PK('#d4f0f8'); } L.stand = L.lunge = rzLegs(p); try { return was.apply(this, arguments); } finally { L.stand = a; L.lunge = b; } };
  // pushing off and riding it, one foot and the other; low with a hand on the ice; swung out on his hand; taken in; held up over his head; turning in the air; coming
  // down on one foot; out of it, long; and standing with the book open
  sk('rzhA', { drop: 4, lean: 5, tip: 4, rEx: -9, rEy: -19, rHx: -15, rHy: -17, lEx: 8, lEy: -20, lHx: 15, lHy: -20, rzfx: 4, rzbx: -20, rzby: 6, rzfl: 0.3, rzsw: -3 });
  sk('rzhB', { drop: 3, lean: 4, tip: 2, rEx: 5, rEy: -18, rHx: 11, rHy: -19, lEx: -7, lEy: -20, lHx: -13, lHy: -19, rzfx: 0, rzbx: -11, rzby: 2, rzfl: 0.2, rzsw: -4 });
  sk('rzhLow', { drop: 6, lean: 5, tip: 6, rEx: -8, rEy: -14, rHx: -14, rHy: -6, lEx: 8, lEy: -21, lHx: 14, lHy: -24, rzfx: 6, rzbx: -19, rzby: 3, rzfl: 0.45, rzsw: -4, palm: 1, glow: 1 });
  sk('rzhOut', { drop: 0, lean: -3, tip: -18, rEx: -1, rEy: -33, rHx: 2, rHy: -44, lEx: -10, lEy: -20, lHx: -18, lHy: -19, rzfx: 2, rzfy: -5, rzbx: -5, rzby: 0, rzfl: 0.9, rzsw: 3, look: 0 });
  sk('rzhIn', { drop: 2, lean: 3, tip: 4, rEx: 4, rEy: -18, rHx: 10, rHy: -20, lEx: 7, lEy: -18, lHx: 11, lHy: -23, rzfx: 2, rzbx: -7, rzby: 3, rzfl: 0.4, rzsw: -2 });
  sk('rzhCr', { drop: 7, lean: 4, tip: 6, rEx: 4, rEy: -17, rHx: 10, rHy: -18, lEx: 7, lEy: -17, lHx: 11, lHy: -20, rzfx: 3, rzbx: -5, rzby: 0, rzfl: 0.2 });
  sk('rzhUp', { drop: 0, lean: 1, tip: -10, sb: 0, bo: 1, bx: 2, by: -47, br: 0, rEx: -7, rEy: -30, rHx: -4, rHy: -42, lEx: 8, lEy: -31, lHx: 8, lHy: -43, rzfx: 2, rzfy: -4, rzbx: -21, rzby: 9, rzfl: 0.7, rzsw: -3, glow: 1, palm: 1, look: 0 });
  sk('rzhUp2', { drop: 0, lean: 3, tip: -4, sb: 0, bo: 1, bx: 7, by: -43, br: 14, rEx: -2, rEy: -30, rHx: 3, rHy: -38, lEx: 11, lEy: -27, lHx: 18, lHy: -31, rzfx: 2, rzfy: -4, rzbx: -22, rzby: 12, rzfl: 0.9, rzsw: -5, glow: 1, palm: 1, look: 1 });
  sk('rzhT1', { drop: 0, lean: 0, tip: 0, rEx: -4, rEy: -16, rHx: 1, rHy: -21, lEx: 5, lEy: -17, lHx: 0, lHy: -22, rzfx: 0, rzfy: -5, rzbx: 2, rzby: -2, rzfl: 1, rzsw: 0, look: 2 }); sk('rzhT2', { drop: 0, lean: 1, tip: 0, rEx: -4, rEy: -16, rHx: 2, rHy: -21, lEx: 5, lEy: -17, lHx: 3, lHy: -22, rzfx: 1, rzfy: -5, rzbx: -1, rzby: -2, rzfl: 1, rzsw: -2, look: 1 });
  sk('rzhDn', { drop: 8, lean: 2, tip: 8, rEx: -8, rEy: -24, rHx: -16, rHy: -28, lEx: 9, lEy: -24, lHx: 16, lHy: -29, rzfx: 2, rzbx: -14, rzby: 5, rzfl: 1, rzsw: 0, look: 1 }); sk('rzhLand', { drop: 4, lean: 5, tip: -6, rEx: -8, rEy: -23, rHx: -16, rHy: -25, lEx: 9, lEy: -23, lHx: 17, lHy: -25, rzfx: 1, rzbx: -23, rzby: 13, rzfl: 0.6, rzsw: -4, look: 1 });
  sk('rzhHand', { drop: 0, lean: 2, tip: 2, rEx: -4, rEy: -15, rHx: -3, rHy: -10, lEx: 9, lEy: -20, lHx: 17, lHy: -21, rzfx: 2, rzbx: -4, rzby: 0, rzfl: 0.2, rzsw: -1, look: 0 });
  sk('rzhCall', { drop: 2, lean: 2, tip: -4, sb: 0, bo: 1, bx: 7, by: -20, br: 8, rEx: -3, rEy: -14, rHx: 3, rHy: -15, lEx: 9, lEy: -28, lHx: 14, lHy: -38, rzfx: 3, rzbx: -7, rzby: 1, rzfl: 0.35, rzsw: -2, glow: 1, palm: 1, look: 0 });
  // bringing the petals up: her hand down by the ice, and thrown up with them; both arms out wide; her hands brought together as it shuts, and held there while she looks up
  sk('rzhC1', { drop: 5, lean: 5, tip: 6, sb: 0, bo: 1, bx: -4, by: -22, br: -8, rEx: -6, rEy: -15, rHx: -8, rHy: -18, lEx: 10, lEy: -17, lHx: 17, lHy: -10, rzfx: 5, rzbx: -9, rzby: 1, rzfl: 0.4, rzsw: -3, glow: 1, palm: 1, look: 1 });
  sk('rzhC2', { drop: 0, lean: 0, tip: -12, sb: 0, bo: 1, bx: -4, by: -24, br: -14, rEx: -6, rEy: -17, rHx: -8, rHy: -20, lEx: 9, lEy: -30, lHx: 13, lHy: -42, rzfx: 2, rzfy: 0, rzbx: -9, rzby: 4, rzfl: 0.6, rzsw: 2, glow: 1, palm: 1, look: 0 });
  sk('rzhC3', { drop: 2, lean: 1, tip: -10, sb: 0, bo: 1, bx: 3, by: -44, br: 0, rEx: -9, rEy: -24, rHx: -17, rHy: -29, lEx: 10, lEy: -24, lHx: 18, lHy: -30, rzfx: 4, rzbx: -8, rzby: 0, rzfl: 0.6, rzsw: 0, glow: 1, palm: 1, look: 0 });
  sk('rzhC4', { drop: 1, lean: 2, tip: -8, sb: 0, bo: 1, bx: 5, by: -44, br: 0, rEx: -1, rEy: -27, rHx: 7, rHy: -31, lEx: 10, lEy: -26, lHx: 10, lHy: -32, rzfx: 3, rzbx: -6, rzby: 1, rzfl: 0.3, rzsw: 0, glow: 1, palm: 1, look: 0 });
  sk('rzhC5', { drop: 1, lean: 0, tip: -16, sb: 0, bo: 1, bx: 6, by: -38, br: 0, rEx: -2, rEy: -18, rHx: 5, rHy: -23, lEx: 7, lEy: -18, lHx: 8, lHy: -24, rzfx: 2, rzbx: -5, rzby: 0, rzfl: 0.2, rzsw: 0, glow: 1, palm: 1, look: 0 });
  // his: pushing off, and the other foot; the long low edge with the blade behind him, the cut out of it and where it ends; down on one knee over his edge with her
  // hand in his; both of them close; under her as she goes up; holding her there; letting her go; the long edge after
  const DP = ART.duelist.poses, st = (n, o) => { DP[n] = Object.assign({}, DP.idle, { adv: 1, air: 0 }, o); };
  st('rzA', { drop: 4, lean: 6, tip: 5, ff: 7, fb: -14, fby: 7, rEx: -9, rEy: -20, rHx: -15, rHy: -16, wa: 170, lEx: 7, lEy: -21, lHx: 14, lHy: -22 }); st('rzB', { drop: 3, lean: 5, tip: 3, ff: 2, fb: -9, fby: 3, rEx: -7, rEy: -17, rHx: -13, rHy: -13, wa: 162, lEx: 4, lEy: -17, lHx: 10, lHy: -15 });
  st('rzLow', { drop: 8, lean: 8, tip: 6, ff: 9, fb: -13, fby: 5, rEx: -9, rEy: -21, rHx: -14, rHy: -23, wa: 186, lEx: 8, lEy: -20, lHx: 14, lHy: -17 }); st('rzCut', { drop: 9, lean: 8, tip: 8, ff: 11, fb: -13, fby: 6, rEx: 5, rEy: -17, rHx: 13, rHy: -13, wa: 6, lEx: -8, lEy: -22, lHx: -14, lHy: -25 }); st('rzCutF', { drop: 7, lean: 6, tip: 2, ff: 9, fb: -14, fby: 8, rEx: 8, rEy: -24, rHx: 13, rHy: -31, wa: -62, lEx: -8, lEy: -20, lHx: -14, lHy: -18 });
  st('rzUpC', { drop: 8, lean: 6, tip: 6, ff: 10, fb: -12, fby: 4, rEx: -6, rEy: -14, rHx: -11, rHy: -7, wa: 150, lEx: 8, lEy: -21, lHx: 14, lHy: -21 });
  st('rzPiv', { drop: 8, lean: -3, tip: -2, ff: 9, fb: -5, rEx: -8, rEy: -21, rHx: -14, rHy: -25, wa: 205, lEx: 8, lEy: -27, lHx: 16, lHy: -28 }); st('rzPivB', { drop: 7, lean: -2, tip: 0, ff: 6, fb: -7, rEx: -8, rEy: -21, rHx: -13, rHy: -26, wa: 215, lEx: 6, lEy: -24, lHx: 9, lHy: -31 });
  st('rzIn', { drop: 3, lean: 2, tip: 2, ff: 5, fb: -6, rEx: -7, rEy: -17, rHx: -12, rHy: -14, wa: 165, lEx: 7, lEy: -18, lHx: 13, lHy: -18 }); st('rzLiftA', { drop: 8, lean: 4, tip: -6, ff: 6, fb: -6, rEx: -7, rEy: -17, rHx: -12, rHy: -13, wa: 160, lEx: 8, lEy: -20, lHx: 13, lHy: -23 });
  st('rzHold', { drop: 1, lean: 0, tip: -10, ff: 4, fb: -5, rEx: -8, rEy: -20, rHx: -14, rHy: -17, wa: 172, lEx: 5, lEy: -33, lHx: 3, lHy: -42 }); st('rzHold2', { drop: 2, lean: 1, tip: -8, ff: 5, fb: -8, fby: 3, rEx: -8, rEy: -21, rHx: -14, rHy: -20, wa: 184, lEx: 5, lEy: -33, lHx: 3, lHy: -41 });
  st('rzToss', { drop: 0, lean: 4, tip: -14, ff: 6, fb: -8, fby: 6, rEx: -8, rEy: -20, rHx: -14, rHy: -19, wa: 176, lEx: 8, lEy: -34, lHx: 13, lHy: -43 }); st('rzWide', { drop: 3, lean: 7, tip: -6, ff: 3, fb: -18, fby: 13, rEx: -8, rEy: -24, rHx: -15, rHy: -27, wa: 196, lEx: 9, lEy: -24, lHx: 17, lHy: -27 });
  st('rzRest', { drop: 5, lean: 3, tip: 14, ff: 7, fb: -6, rEx: 5, rEy: -15, rHx: 8, rHy: -11, wa: 88, lEx: -4, lEy: -14, lHx: -1, lHy: -8 });
  // up on the ice, over the heart of it, down it, and after
  st('rzRise', { air: 26, ff: 2, fb: -3, fby: 7, ffy: 3, rEx: 5, rEy: -24, rHx: 7, rHy: -31, lEx: -7, lEy: -19, lHx: -4, lHy: -13, wa: -88, lean: -1, tip: -8 }); st('rzDive', { air: 26, ff: 1, fb: -2, fby: 6, ffy: 2, rEx: 5, rEy: -17, rHx: 4, rHy: -9, lEx: -7, lEy: -19, lHx: -4, lHy: -13, wa: 89, lean: 1, tip: 8 });
  st('rzCock', { air: 26, ff: 4, fb: -4, fby: 11, ffy: 8, rEx: 7, rEy: -24, rHx: 4, rHy: -21, lEx: -5, lEy: -24, lHx: 2, lHy: -23, wa: 89, lean: -2, tip: -6 }); st('rzDeep', { air: 26, ff: 6, fb: -5, drop: 7, lean: 2, tip: 8, rEx: 5, rEy: -14, rHx: 4, rHy: -4, lEx: -7, lEy: -19, lHx: -4, lHy: -13, wa: 89 });
  // on the back of the one he's hit, low, both hands on it, leaning on it
  st('rzPlant', { air: 26, ff: 8, fb: -9, drop: 8, lean: 1, tip: 10, rEx: 6, rEy: -19, rHx: 5, rHy: -19, lEx: -5, lEy: -19, lHx: 2, lHy: -23, wa: 89 }); st('rzPlant2', { air: 26, ff: 7, fb: -8, drop: 5, lean: 1, tip: 4, rEx: 6, rEy: -19, rHx: 5, rHy: -21, lEx: -5, lEy: -19, lHx: 2, lHy: -25, wa: 89 });
  st('rzBook', { adv: 0, ff: 5, fb: -5, drop: 1, lean: 3, tip: 3, rEx: -6, rEy: -17, rHx: -10, rHy: -12, lEx: 7, lEy: -17, lHx: 14, lHy: -16, wa: 128 }); st('rzHand', { adv: 0, ff: 5, fb: -4, drop: 1, lean: 4, tip: 5, rEx: -6, rEy: -17, rHx: -9, rHy: -11, lEx: 8, lEy: -20, lHx: 16, lHy: -21, wa: 118 }); st('rzBack', { adv: 0, ff: 2, fb: -2, rEx: 3, rEy: -16, rHx: 6, rHy: -13, lEx: -7, lEy: -18, lHx: -4, lHy: -13, wa: 70 });
  st('rzPull', { ff: 5, fb: -6, drop: 2, lean: -2, tip: 2, rEx: -6, rEy: -17, rHx: -10, rHy: -12, lEx: 6, lEy: -20, lHx: 11, lHy: -21, wa: 122 });
})();
(function () {
  const DP = ART.duelist.poses, st = (n, o) => { DP[n] = Object.assign({}, DP.idle, { adv: 1, air: 0 }, o); };
  // going over in the air, and hanging upside down with the sword held out past his head
  st('rzTuck', { air: 26, drop: 2, lean: 3, tip: 10, ff: 5, ffy: 9, fb: -2, fby: 10, rEx: 6, rEy: -18, rHx: 9, rHy: -13, lEx: 5, lEy: -17, lHx: 8, lHy: -11, wa: 40 });
  st('rzHang', { air: 26, ff: 1, fb: -4, fby: 10, ffy: 1, rEx: 4, rEy: -34, rHx: 4, rHy: -43, lEx: -6, lEy: -30, lHx: 1, lHy: -40, wa: -89, lean: 0, tip: 4 }); st('rzHang2', { air: 26, ff: 3, fb: -5, fby: 13, ffy: 7, drop: 1, rEx: 7, rEy: -30, rHx: 4, rHy: -34, lEx: -7, lEy: -28, lHx: 1, lHy: -31, wa: -89, lean: -1, tip: 10 });
})();

// ---------------------------------------------------------------- on the ice: what's round them
// where the camera is, by the scene's clock. The fight: low, going slowly round the enemies. m.ox: where they stand on the stage
const rzFw = rzWay([[RT.out, 0, 262, 0.13, 900, 1, 0, -0.5], [5.1, 0, 262, 0.135, 900, 1, 0, -0.16], [6.2, 0, 262, 0.145, 900, 1, 0, 0.16], [7.24, 0, 262, 0.17, 900, 1, 0, 0], [RT.held, 0, 262, 0.125, 900, 1, 0, -0.3], [RT.toss, 0, 262, 0.125, 900, 1, 0, -0.16], [RT.land, 0, 262, 0.17, 900, 1, 0, 0.4], [RT.top, 0, 262, 0.24, 900, 1, 0, 0.8], [99, 0, 262, 0.24, 900, 1, 0, 0.8]]);
const rzQ = T => Math.floor(T * 24 + 1e-4) / 24, rzFc = (T, S) => { const C = rzFw(rzQ(T)); C.x = S.mem.ox; return C; };
// blocks of ice pushed up out of the sea a good way off, all the way round: they go past behind everything as the camera turns
const RZ_HUM = Array.from({ length: 34 }, (_, i) => { const a = (i + 0.7 * hash2(i, 1, 901)) / 34 * TAU, r = 430 + 620 * hash2(i, 2, 901) ** 0.8; return [Math.sin(a) * r, Math.cos(a) * r, 16 + 40 * hash2(i, 3, 901) ** 1.6, 18 + 40 * hash2(i, 4, 901), i]; });
function rzHum(g, C) {
  const L = RZ_HUM.map(h => [rzAt(C, h[0], 0, h[1]), h]).filter(e => e[0][3] < 260 && e[0][0] > -90 && e[0][0] < AW + 90).sort((a, b) => a[0][3] - b[0][3]);
  for (const [p, h] of L) { const s = p[2] * 1.25, far = clamp((-p[3] - 100) / 900, 0, 1), c = far > 0.6 ? ['#0d1d44', '#122a56', '#1c3c70', '#2a5490'] : far > 0.25 ? ['#0c1a3e', '#143060', '#22487c', '#3a6ca4'] : ['#081430', '#143060', '#2a5490', '#5a94c0']; for (let k = 0; k < 3; k++) { const x = p[0] + (k - 1) * h[3] * 0.62 * s, w = h[3] * s * (0.5 + 0.3 * hash2(h[4], k, 902)), H = h[2] * s * (k === 1 ? 1 : 0.6) * (0.8 + 0.4 * hash2(h[4], k, 903)), t = x + (hash2(h[4], k, 904) - 0.5) * w * 1.1, y = p[1] + 1; Duo.poly(g, [[x - w, y], [t - w * 0.36, y - H * 0.86], [t + w * 0.2, y - H], [x + w * 0.9, y]], c[0]); Duo.poly(g, [[x - w, y], [t - w * 0.36, y - H * 0.86], [t + w * 0.05, y - H * 0.72], [x + w * 0.1, y]], c[2]); Duo.poly(g, [[t - w * 0.36, y - H * 0.86], [t + w * 0.2, y - H], [t + w * 0.05, y - H * 0.72]], c[3]); Duo.poly(g, [[t + w * 0.05, y - H * 0.72], [t + w * 0.2, y - H], [x + w * 0.9, y], [x + w * 0.1, y]], c[1]); } }
}
// snow blown along over the ice: long thin tongues of it, low down, the near ones quicker
function rzDrift(q, C, T, n = 16, al = 1, z0 = -420, z1 = 200) {
  for (let i = 0; i < n; i++) { const z = lerp(z0, z1, hash2(i, 1, 911)), v = 90 + 120 * hash2(i, 2, 911), L = 60 + 120 * hash2(i, 3, 911), x = ((hash2(i, 4, 911) * 1500 + T * v) % 1500) - 750, p = rzAt(C, 0, 0, z), s = p[2]; if (p[1] < 40) continue; const X = C.x + x * s, y = p[1], P = [], Q = []; if (X > AW + 40 || X + L * s < -40) continue; for (let k = 0; k <= 7; k++) { const u = k / 7, h = Math.sin(u * Math.PI) ** 0.7 * (2.4 + 3 * hash2(i, 5, 911)) * s * (0.7 + 0.5 * Duo.nz(u * 3 + T * 2, i)); P.push([X + u * L * s, y - h]); Q.push([X + u * L * s, y + h * 0.35]); } Duo.poly(q, [...P, ...Q.reverse()], z > 0 ? (al < 1 ? '#1c3c70' : '#2a5490') : '#1c3c70'); if (z > -120) Duo.poly(q, [...P.slice(1, 6), ...P.slice(1, 6).reverse().map(a => [a[0], a[1] + 1.2])], '#5a94c0'); }
}
// the lines their skates have left, from their tracks over the ice. m.trk: one list for each of them of [t, x, z], null where they were in the air
function rzTracks(g, C, T, S) {
  for (const L of S.mem.trk) { let a = null; for (const p of L) { if (!p) { a = null; continue; } if (p[0] > T) break; const b = rzAt(C, p[1], 0, p[2]), d = T - p[0]; if (a && b[3] < 420 && (a[0] > -20 || b[0] > -20) && (a[0] < AW + 20 || b[0] < AW + 20)) { rzEdge(g, [[a[0], a[1] + 1.2], [b[0], b[1] + 1.2]], '#050a1e'); rzEdge(g, [a, b], d < 0.16 ? '#f0fcff' : d < 0.5 ? '#9cd8ee' : '#4a8cc0'); } a = b; } }
}
function rzIceField(q, T, S) { Duo.cel(q, 'rzFi', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const C = rzFc(t + 0.001, S), hy = C.y - C.z * C.d * Math.tan(C.p); const cx = 330 + C.a * 190; rzSky(g, hy, cx, t, 66); rzLift(g, hy, cx, t, 0.45, 66); rzIce(g, C, t, { cx, dn: 40 }); rzHum(g, C); rzTracks(g, C, t, S); } }); }

// ---------------------------------------------------------------- crystals, cuts
// One crystal, flat on the picture: from (x, y), to its tip (dx, dy) away, w wide; the side to the left in the light. k: how far it has grown
function rzCrys(q, x, y, dx, dy, w, k = 1, o = {}) {
  if (k <= 0.03) return; dx *= k; dy *= k; w *= 0.55 + 0.45 * Math.min(1, k); const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, P = (v, s) => [x + ux * l * v - uy * w * s, y + uy * l * v + ux * w * s], up = uy < 0 ? 1 : -1, a = -0.5 * up, b = 0.5 * up, C = o.c || ['#081430', '#173f7c', '#2a66a8', '#6ab4da', '#d4f0f8'], sh = o.sh || 0.68;
  Duo.poly(q, [P(-0.04, a * 1.5), P(sh, a * 1.6), P(1.07, 0), P(sh, b * 1.6), P(-0.04, b * 1.5)], C[0]); Duo.poly(q, [P(0, a * 0.8), P(sh, a), P(sh * 1.02, a * 0.05), P(0, a * 0.05)], C[3]); Duo.poly(q, [P(0, a * 0.05), P(sh * 1.02, a * 0.05), P(sh, b), P(0, b * 0.8)], C[1]); Duo.poly(q, [P(sh, a), P(1, 0), P(sh * 1.02, a * 0.05)], C[4]); Duo.poly(q, [P(sh * 1.02, a * 0.05), P(1, 0), P(sh, b)], C[2]);
  if (w > 5) Duo.poly(q, [P(0.02, a * 0.8), P(sh, a), P(sh, a * 0.7), P(0.02, a * 0.55)], C[4]);
}
const rzGrowK = (t0, T, d = 0.14) => { const k = rzE(t0, t0 + d, T); return k <= 0 ? 0 : 1 - (1 - k) ** 3 + 0.16 * Math.sin(k * Math.PI); };
// a cut: one long low edge of light through them, thick in the middle, gone from the back
function rzSlash(q, x, y, d, L, ang, dir, C = RZ_CUT) {
  if (d < 0 || d > 0.2) return; const k = rzE(0, 0.05, d), u = rzS(0.05, 0.2, d), c = Math.cos(ang) * dir, s = Math.sin(ang), a = lerp(-0.62, 0.5, u), b = lerp(-0.4, 0.62, k), W = 11 * (1 - u * 0.75), P = (v, w) => { const h = w * Math.sin(clamp((v + 0.62) / 1.24, 0, 1) * Math.PI) ** 0.8, bow = -9 * (1 - (v / 0.62) ** 2); return [x + c * v * L - s * h, y + s * v * L + bow + h]; };
  for (const [f, col] of [[1, C[0]], [0.72, C[2]], [0.34, C[4]]]) { const A = [], B = []; for (let i = 0; i <= 10; i++) { const v = lerp(a, b, i / 10); A.push(P(v, -W * 0.5 * f)); B.push(P(v, W * 0.5 * f)); } Duo.poly(q, [...A, ...B.reverse()], col); }
}

// ---------------------------------------------------------------- the enemies, frozen where they stand
const RZ_COLD = ['#12305e', '#255a94', '#3f86bc', '#66b2d8', '#93d3ea', '#c2ecf6', '#eefcff'];
// An enemy with the frost up to L of its height (0 .. 1): below that it's ice, a skin of it round the outside, a bright ragged edge where it's still climbing
function rzCold(st, L, seed, o = {}) {
  const k = Math.round(L * 44); if (k <= 0) return st; return DuoFoe.kept(st, 'rz' + k, () => {
    const B = DuoFoe.px(st), W = st.w, H = st.h, w = W + 4, h = H + 4, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer), b = B.im.data, S0 = new Uint32Array(b.buffer), sc = st.sc || 1, foot = Math.min(H, Math.round(-st.oy / sc) + 2), at = foot - k / 44 * foot * 1.04, hx = c => Duo.hex(c), E = [hx('#e6f8fe'), hx('#8cc6e0'), hx('#0a1a3e'), hx('#4a8cc0')], R = Duo.ramp(RZ_COLD), n = RZ_COLD.length, E1 = new Float32Array(w), Y = new Uint8Array(W * H); let lo = 255, hi = 1;
    for (let i = 0; i < Y.length; i++) if (b[i * 4 + 3] > 60) { const v = (b[i * 4] * 77 + b[i * 4 + 1] * 150 + b[i * 4 + 2] * 29) >> 8; Y[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; } const kk = 1 / Math.max(24, hi - lo);
    for (let x = 0; x < w; x++) E1[x] = at + (Duo.nz(x * 0.16, seed) - 0.5) * 13 + (hash2(x >> 1, seed, 921) - 0.5) * 4;
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && S0[y * W + x] >>> 24 > 60;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - 2, y1 = y - 2, i = y * w + x, d = y1 - E1[x]; if (on(X, y1)) { const o = y1 * W + X; D[i] = k >= 44 || d > 0 ? (k < 44 && d < 1.6 ? E[0] : k < 44 && d < 3.2 ? E[1] : R[Math.min(n - 1, Math.floor(((Y[o] - lo) * kk) ** 0.72 * n * 0.96))]) : S0[o]; continue; } if (k < 44 && d < 1) continue; const l = on(X + 1, y1) || on(X, y1 + 1), r = on(X - 1, y1) || on(X, y1 - 1); if (l) D[i] = on(X + 1, y1) && (y1 & 3) || on(X, y1 + 1) ? E[1] : E[0]; else if (r) D[i] = E[3]; else if (on(X + 2, y1) || on(X - 2, y1) || on(X, y1 + 2)) D[i] = E[2]; }
    g.putImageData(im, 0, 0); return { c, w, h, ox: st.ox - 2 * sc, oy: st.oy - 2 * sc, sc: st.sc, drawn: 0 };
  });
}
// how high the frost has got on enemy i, by the scene's clock: another step each time the two of them go by
const rzHigh = (S, i, T) => { let L = 0; for (const [t, v] of S.mem.F[i].up) if (T >= t) L = lerp(L, v, 1 - (1 - rzE(t, t + 0.16, T)) ** 3); return L; };
// an enemy, held to the ice by its feet: it pulls at it, it takes each blow leaning, less and less as the frost climbs
const rzLean = (S, i, T) => { const f = S.mem.F[i], L = rzHigh(S, i, T), g = T - f.t, w = S.J.of(i).w; let r = 0; if (g > 0) r += 15 * Math.exp(-g * 5) * Math.cos(g * 15) * -1; for (const h of f.hit) { const d = T - h[0]; if (d > 0 && d < 0.9) r += h[1] * (1 - 0.72 * L) * Math.exp(-d * 6.5) * Math.sin(Math.min(1, d * 11) * 1.57) * Math.cos(d * 13); } if (g > 0.25 && L < 0.8) r += 2.6 * (1 - L) * Math.sin(T * 9 + i * 2.1) * Math.max(0, Math.sin(T * 3.1 + i * 1.7)); return r * w; };
function rzFoe(q, S, i, T, x, y, o = {}) {          // (o.roll: thrown over that far on top of what it does itself)
  const v = View.of(S.foes[i]), F = S.mem.F[i]; if (!v || !v.st || !v.st.w) return; const L = o.L == null ? rzHigh(S, i, T) : o.L, sc = o.sc || 1, w = F.w, r = rzLean(S, i, T) + (o.roll || 0), n = 11, K = [], big = clamp(w / 34, 0.8, 1.7), low = clamp(S.J.of(i).tall / 74, 0.42, 1);
  // the ice standing up round its feet: more of it, and taller, every time
  if (!o.bare) for (let k = 0; k < n; k++) { const u = (k + 0.5) / n * 2 - 1, h = hash2(k, i, 931), z = hash2(k, i, 932) > 0.42 ? 1 : -1, st = k % 3, t0 = F.up[Math.min(st, F.up.length - 1)][0], g = rzGrowK(t0 + 0.03 * h, T); if (g <= 0) continue; const H = (9 + 11 * h + st * 6 + 26 * Math.max(0, L - 0.2) * (0.5 + h)) * big * (z > 0 ? low * low : 1); K.push([z, x + u * w * 1.05 * sc, y + (z > 0 ? 3 : -4) * sc, u * H * 0.5 * sc, -H * sc, (6 + 4 * h) * big * sc, g]); }
  for (const c of K) if (c[0] < 0) rzCrys(q, c[1], c[2], c[3], c[4], c[5], c[6], { c: ['#050a1e', '#0e2552', '#173f7c', '#2a66a8', '#6ab4da'] });
  const tk = Math.floor(T * 14 + i * 0.37); if (!F.ck || F.ck.tk !== tk || F.ck.sc !== sc) F.ck = { tk, sc, st: rzCold(v.st, L, i + 3) }; // (a new picture of it fourteen times a second is plenty)
  Duo.blit(q, F.ck.st, x, y, { roll: r * D2R, piv: 1, sc, flip: v.flip });
  for (const c of K) if (c[0] > 0) rzCrys(q, c[1], c[2], c[3], c[4], c[5], c[6]);
}

// ---------------------------------------------------------------- her ice in the fight, solid: the ridge her hand draws, the ring of blades she lands in
// Each of them stands behind the enemy it's next to or in front of it. As we go round, some change sides: then it goes down on the one side and comes up again on the other. Worked out once: when, and
// which side from then on. (rzSide: 4 behind, 12 in front)
function rzSides(S) {
  const m = S.mem, st = m.ice.map(s => ({ on: null })); m.ice.forEach(s => { s.cr = []; }); for (let t = m.ice[0].t; t < RT.top; t += 1 / 30) {
    const C = rzFc(t, S), cp = Math.cos(C.p), F = m.F.map((f, i) => { const p = rzAt(C, f.x, 0, f.z); return [m.on(i, t)[0], p[3] / cp, f.w]; }); m.ice.forEach((s, k) => { if (t < s.t - 1 / 30 || s.lance) return; const p = rzAt(C, s.x, 0, s.z), z = p[3] / cp, e = st[k]; let b = null; for (const f of F) { const d = Math.abs(p[0] - f[0]); if (d < f[2] * 1.8 + 8 && (!b || d < b[0])) b = [d, f[1]]; } const z1 = b ? b[1] : 6, on = e.on == null ? z > z1 : e.on ? z > z1 - 4 : z > z1 + 4; if (on !== e.on) { s.cr.push([t, on, e.on != null && !!b]); e.on = on; } });
  }
}
const rzSide = (s, t) => { if (s.lance) return [12, 1]; let on = false, k = 1; for (const [t0, o, vis] of s.cr || []) { if (t >= t0) { on = o; if (vis) k = Math.min(k, rzGrowK(t0, t, 0.18)); } else { if (vis) k = Math.min(k, 1 - rzS(t0 - 0.12, t0, t)); break; } } return [on ? 12 : 4, on ? k * (s.i < 80 ? 0.5 : 0.66) : k]; };          // (what's in front of them stays low: they're to be seen over it)
function rzMade(S, C, t) {
  const m = S.mem; RZ.cam(C); for (const s of m.ice) { const [fr, k1] = rzSide(s, t), k = (s.lance ? (t >= s.t ? 1 : 0) : rzGrowK(s.t, t, 0.16)) * k1; if (k <= 0.02) continue; RZ.fr = fr; rzSpike(s.x, 0, s.z, s.dx * k, s.h * k, s.dz * k, s.r * (0.5 + 0.5 * k), s.i, { add: 0.3 * (1 - rzE(s.t, s.t + 0.25, t)) + (s.a || 0), k: s.k || 0 }); } RZ.fr = 0; for (const w of m.wave) rzWave(w, t);
}
// The third time round she draws it up behind the nearest of them as high as it'll go: the lake itself, stood up, bending over at the top, and stopped there. The two of them going
// through the middle breaks it. w: { t, x, z: the middle of its foot, ax, az: along it, nx, nz: the way it leans, L: half as long, H: how high }
const RZ_WV = [[0.3, 0], [0.08, 0.14], [-0.06, 0.32], [-0.12, 0.52], [-0.08, 0.72], [0.06, 0.89], [0.27, 1], [0.5, 1.0], [0.69, 0.9], [0.78, 0.74]];
function rzWave(w, t) {
  const d = t - RT.cross, Q = RZ.Q, n = 14, m = RZ_WV.length; if (t < w.t || d > 0.7) return;
  // (it stands behind them, all of it, the way we see it at first. Once we've gone round the end of it, whatever's nearer is in front)
  const over = t < RT.land - 0.03; RZ.fr = over ? 4 : 0;
  if (d > 0) { for (let i = 0; i < 34; i++) { const h = k => hash2(i, k, w.s + 1010), u = h(1) * 2 - 1, v = h(2), p = RZ_WV[Math.min(m - 1, Math.floor(v * m))], H = w.H * (1 - 0.7 * Math.abs(u) ** 2.4), e = d * (0.7 + 0.6 * h(3)), o = p[0] * H, y = p[1] * H + (30 + 130 * h(4)) * e - 330 * e * e; if (y < 1) continue; rzShard(w.x + w.ax * u * w.L * (1 + 1.1 * e) + w.nx * (o + 150 * e * (h(5) - 0.2)), y, w.z + w.az * u * w.L * (1 + 1.1 * e) + w.nz * (o + 150 * e * (h(5) - 0.2)), (5 + 13 * h(6)) * (1 - 0.5 * smooth(d / 0.7)), h(7) * TAU + e * 6, h(8) * 6 + e * 5, h(9) * 6 + e * 4, i, { add: 0.12 }); } return; }
  const tip = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, j = hash2(i, w.s, 1011), k = rzGrowK(w.t + 0.1 * (1 - (u + 1) / 2), t, 0.2), H = w.H * (1 - 0.6 * Math.abs(u) ** 2.4) * (0.8 + 0.36 * j) * k; for (let a = 0; a < m; a++) { const [o, y] = RZ_WV[a], g = a > 4 ? o * (0.3 + 0.7 * k ** 3) : o, O = (g + (a ? 0.13 : 0.3) * (hash2(i, a, w.s + 1013) - 0.5)) * H, Y = (y + 0.05 * (hash2(i, a, w.s + 1017) - 0.5)) * H, z = u + 0.09 * (hash2(a, i, w.s + 1014) - 0.5), X = w.x + w.ax * z * w.L + w.nx * O, Z = w.z + w.az * z * w.L + w.nz * O; RZ.put(Q, i * m + a, X, a ? Math.max(0, Y) : 0, Z); if (a === m - 1) tip.push([X, Y, Z, H, k]); } }
  const add = 0.34 * (1 - rzE(w.t, w.t + 0.3, t)); for (let i = 0; i < n - 1; i++) for (let a = 0; a < m - 1; a++) { const A = i * m + a, B = A + m, h = hash2(i, a, w.s + 1015), F = (h > 0.5 ? [[A, B, A + 1], [B, B + 1, A + 1]] : [[A, B, B + 1], [A, B + 1, A + 1]]); F.forEach((f, q) => { RZ.light(Q, f[0], f[1], f[2], 1); const hol = RZ.out ? 1 : 0; RZ.face(Q, f[0], f[1], f[2], clamp(RZ.lt * [0.55, 0.65, 0.78, 0.9, 1, 1.05, 1.1, 1.1, 1][a] + (hash2(i * 2 + q, a, w.s + 1016) - 0.5) * 0.2 + add + 0.03 * a - 0.02, 0.03, 0.84), h > 0.88 ? 1 : 0, 1); }); }
  for (let i = 0; i < n - 1; i++) { RZ.line(Q, i * m + 7, i * m + 7 + m, 1, 0.92, 0, 3); if (i % 3 === 1) for (let a = 2; a < 7; a++) RZ.line(Q, i * m + a, i * m + a + 1, 1, 0.24 + 0.05 * a, 0, 2); }
  // its foam, stopped too: claws of ice all along the lip, reaching over and down
  // (thick at the root, and the root well inside the lip: they're the end of the wave, bent over, in the same light as the back of it)
  tip.forEach((p, i) => { const h = j => hash2(i, j, w.s + 1018), l = p[3] * (0.2 + 0.2 * h(1)) * (i & 1 ? 1 : 0.7) * p[4]; if (l < 3) return; const e = (h(2) - 0.5) * 0.5, R = clamp(l * 0.3, 4, 9.5), P = []; for (let j = 0; j <= 5; j++) { const v = j / 5, o = lerp(-0.3, 1, v), dn = 0.16 * p[3] * (1 - v) ** 2 - l * 0.95 * v * v, q = R * (j ? (1 - v) ** 0.7 + 0.03 : 1.15); P.push([p[0] + (w.nx * o * 0.8 + w.ax * e * v) * l, p[1] + dn, p[2] + (w.nz * o * 0.8 + w.az * e * v) * l, w.ax * q, q * 0.25, w.az * q]); } rzBand(P, R * 0.75, { seed: 300 + i, add: 0.3 + 0.12 * (i & 1) + add, k: 0 }); }); RZ.fr = 0;
}
// what a blow leaves in the ice: it's cracked right out from there, and it stands up in plates round the place. In the world, so it stays put
function rzMark(q, C, k, T) {
  const d = T - k.t; if (d < 0) return; const g = 1 - (1 - rzE(0, 0.09, d)) ** 2, n = k.n || 9, at = (a, r) => rzAt(C, k.x + Math.cos(a) * r, 0, k.z + Math.sin(a) * r), hot = d < 0.12; for (let i = 0; i < n; i++) { const h = j => hash2(i, j, k.s + 1020), a0 = (i + 0.7 * h(1)) / n * TAU, L = k.r * (0.55 + 0.6 * h(2)) * g, P = []; let a = a0; for (let j = 0; j <= 5; j++) { const p = at(a, 4 + L * j / 5); P.push(p); a += (h(j + 3) - 0.5) * 0.42; } const W = j => (2.6 - 0.42 * j) * (k.r > 70 ? 1.4 : 1); for (let j = 0; j < 5; j++) { const p = P[j], b = P[j + 1], w0 = W(j) * 0.6, w1 = W(j + 1) * 0.6; Duo.poly(q, [[p[0], p[1] - w0 - 0.9], [b[0], b[1] - w1 - 0.9], [b[0], b[1] + w1], [p[0], p[1] + w0]], hot ? '#eafaff' : '#5aa6d0'); if (!hot) Duo.poly(q, [[p[0], p[1] - w0], [b[0], b[1] - w1 * 0.8], [b[0], b[1] + w1], [p[0], p[1] + w0 + 0.6]], '#040a20'); if (j === 2 && h(9) > 0.4) { const e = at(a0 + (h(10) - 0.5) * 1.5, 4 + L * 0.75); Duo.poly(q, [[p[0], p[1] - 0.8], [e[0], e[1]], [p[0], p[1] + 0.8]], hot ? '#eafaff' : '#1d4f92'); } } }
}
function rzPlates(q, C, k, T, near) {          // near: the ones this side of it
  const d = T - k.t; if (d < 0 || !k.p) return; const E = d < 1.2 ? 1 : 1; for (let i = 0; i < k.p; i++) { const h = j => hash2(i, j, k.s + 1030), a = (i + 0.5 * h(1)) / k.p * TAU, z = Math.sin(a); if ((z > 0) !== near) continue; const g = rzGrowK(k.t + 0.02 * h(2), T, 0.11) * E, r = k.r * (0.26 + 0.16 * h(3)), p = rzAt(C, k.x + Math.cos(a) * r, 0, k.z + z * r), l = k.r * (0.2 + 0.2 * h(4)); rzCrys(q, p[0], p[1] + 1, Math.cos(a) * l * 0.95, -l * (0.45 + 0.4 * h(5)), l * (0.5 + 0.2 * h(6)), g, { sh: 0.42 + 0.3 * h(7), c: near ? null : ['#050a1e', '#0e2552', '#173f7c', '#2a66a8', '#6ab4da'] }); }
}
function rzMadeShow(q, T, S) { const m = S.mem; if (!m.ice.length || T < m.ice[0].t) return null; const E = Duo.seen(); return RZ.show(q, 'fld', T, 24, [E[0], Math.max(-8, E[1]), E[2], Math.min(AH + 8, E[3])], t => rzMade(S, rzFc(t + 0.001, S), t), { half: 1, fz: [6] }); }

// ---------------------------------------------------------------- the two of them
// one of the party as they are this moment, on the ice: leaning into the turn they're in. ro: turned by that many degrees more
function rzWho(q, S, w, T, o = {}) {
  const v = View.of(S.a[w]), a = Duo.at(S, w, T); if (!v || !v.st || !a) return; const m = S.mem, own = m.roll[w](T), x = o.x == null ? a.x : o.x, y = o.y == null ? a.y - (a.up || 0) : o.y, f = !!a.flip; let lean = 0; if (own == null) { const h = 0.07, A = Duo.at(S, w, T - h), B = Duo.at(S, w, T + h), ac = (A.x + B.x - 2 * a.x) / (h * h); lean = clamp(ac / 5200, -0.42, 0.42) * (a.up > 4 ? 0 : 1) * (f ? -1 : 1); } else lean = own * D2R;
  const rl = (v.p && v.p.roll ? v.p.roll * D2R : 0) + lean; if (o.ghost) return Duo.blit(q, v.st, x, y, { flip: f, roll: rl, piv: o.piv || 1, col: o.ghost, alpha: o.al });
  sprDraw(q, v.st, x, y, { flip: f, roll: rl || 0, piv: o.piv || 1, rimL: 0.6, rimR: 0.22 });
}
// their light lying on the ice under them, upside down and broken
function rzMirror(q, S, w, T) { const v = View.of(S.a[w]), a = Duo.at(S, w, T); if (!v || !v.st || !a || a.y > 330) return; q.save(); q.globalAlpha *= 0.26 * (1 - clamp((a.up || 0) / 120, 0, 0.8)); q.translate(Math.round(a.x), Math.round(a.y + (a.up || 0) * 0.6 + 1)); q.scale(a.flip ? -1 : 1, -0.62); q.imageSmoothingEnabled = false; q.drawImage(v.st.c, 0, 0, v.st.w, v.st.h, v.st.ox, v.st.oy, v.st.w, v.st.h); q.restore(); }
// what comes off their blades: ice in a low fan behind each of them, more of it the harder they turn
function rzSpray(q, S, w, T) {
  const P = S.path[w]; for (let i = 0; i < 26; i++) { const t0 = Math.floor(T * 40) / 40 - i * 0.025 / 2 - 0.004 * i, d = T - t0; if (t0 < RT.out + 0.02 || d > 0.34) continue; const a = Duo.walk(P, t0), b = Duo.walk(P, t0 - 0.05), c = Duo.walk(P, t0 + 0.05); if ((a.up || 0) > 3) continue; const vx = (c.x - b.x) / 0.1, vy = (c.y - b.y) / 0.1, sp = Math.hypot(vx, vy); if (sp < 90) continue; const ac = Math.abs(c.x + b.x - 2 * a.x) / 0.0025, n = ac > 2600 ? 2 : 1; for (let k = 0; k < n; k++) { const h = hash2(i + Math.floor(T * 40) * 7, k, 941), g = hash2(i + Math.floor(T * 40) * 7, k, 942), x = a.x + (vx * 0.22 - Math.sign(c.x + b.x - 2 * a.x) * 70 * h * n) * d * 1.6, y = a.y - 40 * g * d * n + 150 * d * d + (g - 0.5) * 6, z = d < 0.12 ? 2 : 1; Duo.rect(q, x - z, y - 1, z + (h > 0.7 ? 1 : 0), z, h > 0.6 ? '#f0fcff' : '#8cc6e0'); } }
}
// the hits: the cut or the ice that did it, and what it knocked off
function rzHits(q, T, S) {
  for (const h of S.mem.hits) { const d = T - h.t; if (d < 0 || d > 0.6) continue; const e = S.mem.on(h.i, T), y = e[1] - h.y; if (h.ice) { if (h.s) rzFrost(q, e[0], e[1] - 4, d, h.s, h.n, false, h.fan || 0, h.kind || 0); if (h.puff) rzPuff(q, e[0], e[1] + 3, h.puff, d / 0.55, h.n, { dir: h.pd || 0, full: h.full, sq: 0.26, eat: 1 }); } else rzSlash(q, e[0], y, d, h.L || 118, h.a || -0.05, h.dir || 1); rzBits(q, e[0], y, d, h.n, { n: h.s > 40 ? 15 : 10, v: 160 + h.s * 2.2, size: h.s * 0.17, dir: (h.dir || 0) * 0.8 }); }
}
function rzCrack(p, T) {
  const S = RZ.S, k = rzE(RT.stab + p.l * 0.018, RT.stab + 0.07 + p.l * 0.04, T) * RZ_NV, hot = 1 - 0.75 * clamp((T - RT.stab - 0.1) / 0.4, 0, 1); if (k <= 0) return;
  const at = (r, f) => { const j = Math.min(RZ_NV - 1, r | 0), i = clamp(f | 0, 0, RZ_CU - 2), u = r - j, v = f - i, a = (j * RZ_CU + i) * 8, b = a + RZ_CU * 8, m = n => lerp(lerp(S[a + n], S[a + 8 + n], v), lerp(S[b + n], S[b + 8 + n], v), u); return [m(0), m(1), m(2), m(7)]; };
  const M = [], r0 = p.l ? 1 : 3; let f = 2.4 + 1.2 * hash2(1, p.id, 691); for (let n = 0; r0 + n * 0.55 < Math.min(k, RZ_NV - 0.3); n++) { const r = r0 + n * 0.55; M.push(Object.assign(at(r, f), { r, f })); f = clamp(f + (n % 2 ? 1 : -1) * (0.25 + 0.9 * hash2(n, p.id, 692)) + 0.3 * (hash2(2, p.id, 692) - 0.5), 0.5, 5.4); }
  const w = p.l > 2 ? 15 : 11; for (let n = 2; n < M.length - 1; n++) { if (hash2(n, p.id, 693) < 0.72) continue; const d = M[n].f > M[n - 1].f ? 1 : -1, B = [M[n]]; for (let q = 1; q < 4; q++) { const r = M[n].r + q * (0.3 + 0.3 * hash2(q, p.id + n, 694)), g = M[n].f + d * q * (0.45 + 0.4 * hash2(q, p.id + n, 695)); if (r > k || r > RZ_NV || g < 0 || g > RZ_CU - 1) break; B.push(at(r, g)); } rzSplit(B, w * 0.5 * (1 - n / 16), hot); }
  rzSplit(M, w, hot);
}
// one split in the ice, along the points P: a dark lip, clear ice inside it, and the light coming through the middle
function rzSplit(P, w0, hot) {
  const Q = RZ.Q, n = P.length; if (n < 2) return; const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
  for (const [ad, mu, t, up] of [[2.2, 1, 0.02, 4], [0, 1, 0.5 + 0.3 * hot, 5], [-0.8, 0.5, 0.8 + 0.19 * hot, 6]]) {
    for (let i = 0; i < n; i++) { const h = Math.max(ad > 0 ? 1.4 : 0.6, w0 * (1 - 0.85 * i / (n - 1)) * mu * P[i][3] * 0.5 * (i % 2 ? 1.15 : 0.8) + ad); for (const s of [0, 1]) { const o = (320 + i * 2 + s) * 8; Q[o] = P[i][0] + N[i][0] * h * (s ? 1 : -1); Q[o + 1] = P[i][1] + N[i][1] * h * (s ? 1 : -1); Q[o + 2] = P[i][2] + up; } }
    for (let i = 0; i < n - 1; i++) { const a = 320 + i * 2; RZ.face(Q, a, a + 1, a + 2, t, 0, 1); RZ.face(Q, a + 1, a + 3, a + 2, t, 0, 1); }
  }
}
// Up there the snow in the air comes to his sword, sharp piece after sharp piece from the hilt down, and by the time he goes it's a lance of ice as long as four of him
const RZ_LN = 9, RZ_LL = 122, rzLw = v => (v < 0.1 ? lerp(4, 15, v / 0.1) : v < 0.24 ? lerp(15, 9.5, (v - 0.1) / 0.14) : 9.5 * (1 - (v - 0.24) / 0.76) ** 0.9);
function rzLance(q, T, S) {
  const e = Duo.blade(S, 'partner', Math.floor(T * 60) / 60); if (!e) return; const [a, b] = e, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, P = (v, w) => [a[0] + ux * (3 + v * RZ_LL) - uy * w, a[1] + uy * (3 + v * RZ_LL) + ux * w], t0 = RT.hang - 0.02, fall = T > RT.dive, k = Math.floor(T * 24);
  Duo.poly(q, [P(-0.02, 1.5), P(0.2, 0.6), P(0.2, -0.6), P(-0.02, -1.5)], '#e6f8fe');
  for (let i = RZ_LN - 1; i >= 0; i--) for (const s of [-1, 1]) {
    const ti = t0 + 0.1 + i * 0.034 + (s > 0 ? 0.017 : 0), d = T - ti, v0 = i / RZ_LN - 0.03, v1 = Math.min(1, (i + 1) / RZ_LN + 0.03 + 0.03 * hash2(i, s + 2, 731)), vm = (v0 + v1) / 2, j0 = 0.85 + 0.35 * hash2(i, s + 3, 732), w0 = rzLw(Math.max(0, v0)) * j0, w1 = rzLw(v1) * (0.5 + 0.3 * hash2(i, s + 4, 732)); if (d < -0.3) continue;
    // still on its way: from out in the dark, curving in, turning over, quicker and quicker
    const g = clamp(1 + d / 0.3, 0, 1), u = 1 - g * g * g, an = i < 4 ? 0.25 + 2.6 * hash2(i, s + 5, 733) : hash2(i, s + 5, 733) * TAU, R = 150 + 70 * hash2(i, s + 6, 733), c = P(vm, 0), ox = (Math.cos(an + u * 1.6) * R) * u, oy = (Math.sin(an + u * 1.6) * R * 0.62 - 20) * u, ro = u * 7 * s, cs = Math.cos(ro), sn = Math.sin(ro), z = 1 - 0.35 * u;
    const M = L => L.map(p => { const x = (p[0] - c[0]) * z, y = (p[1] - c[1]) * z; return [c[0] + ox + x * cs - y * sn, c[1] + oy + x * sn + y * cs]; }), sp = fall ? Math.sin(T * 46 + i * 0.5) : 0, m0 = w0 * 0.3 * sp, m1 = w1 * 0.3 * sp, lit = (s > 0) === (sp <= 0.2), fl = d > 0 && d < 0.07;
    Duo.poly(q, M([P(v0, s * -0.5 + m0), P(v0 + 0.02, s * (w0 + 1.4)), P(v1 - 0.03, s * (w1 + 1.4)), P(v1 + 0.02, m1)]), '#07061a');
    Duo.poly(q, M([P(v0, m0), P(v0 + 0.02, s * w0), P(v1 - 0.03, s * w1), P(v1, m1)]), fl ? '#f0f2ff' : lit ? '#6ab4da' : '#383696'); if (fl) continue;
    Duo.poly(q, M([P(v0 + 0.01, s * w0 * 0.5 + m0 * 0.5), P(v0 + 0.02, s * w0), P(v1 - 0.03, s * w1), P(v1 - 0.04, s * w1 * 0.55 + m1 * 0.5)]), lit ? '#b4e4f4' : '#5656c0');
    if (lit) Duo.poly(q, M([P(v0 + 0.02, s * w0), P(v0 + 0.02, s * (w0 - 1.6)), P(v1 - 0.03, s * (w1 - 1.2)), P(v1 - 0.03, s * w1)]), '#f0fcff');
    if (d < 0 && u > 0.04) Duo.poly(q, [[c[0] + ox, c[1] + oy], [c[0] + ox * 1.16 + oy * 0.05, c[1] + oy * 1.16 - ox * 0.05], [c[0] + ox * 1.1 - oy * 0.04, c[1] + oy * 1.1 + ox * 0.04]], '#2a66a8');
  }
  // all of it there: the light goes down it, once
  const g = (T - RT.hang - 0.36) / 0.12; if (g > 0 && g < 1.15) { const v = g - 0.1, w = rzLw(clamp(v, 0, 1)); Duo.poly(q, [P(clamp(v - 0.09, 0, 1), -w), P(clamp(v + 0.02, 0, 1), -w), P(clamp(v + 0.1, 0, 1), w), P(clamp(v - 0.01, 0, 1), w)], '#ffffff'); }
  // cold coming off it as it falls
  if (fall) for (let i = 0; i < 12; i++) { const v = hash2(i, k, 734), s = i % 2 ? 1 : -1, p = P(v, s * (rzLw(v) + 2)), L = 10 + 26 * hash2(i, k, 735); Duo.poly(q, [[p[0], p[1]], [p[0] + s * 2, p[1] - 2], [p[0] + s * (3 + 3 * hash2(i, k, 736)), p[1] - L]], i % 3 ? '#8082de' : '#d4f0f8'); }
}

// ---------------------------------------------------------------- the fight, put together
function rzFight(q, T, S) {
  if (T > RT.top - 0.07) rzMadeT(null, RT.top, S);
  const m = S.mem, C = rzFc(T, S); rzIceField(q, T, S); for (const k of m.marks) rzMark(q, C, k, T); rzDrift(q, C, T, 9, 0.6); for (const w of ['actor', 'partner']) rzMirror(q, S, w, T);
  const E = rzMadeShow(q, T, S), yF = rzAt(C, 0, 0, 0)[1] + 1, L = []; S.foes.forEach((u, i) => { const e = m.on(i, T); let sl = 0; for (const h of m.hits) if (h.sl && h.i === i) { const d = T - h.t; if (d > 0) sl += 15 * (1 - Math.exp(-d * 16)) * Math.exp(-d * 3.4) * S.J.of(i).w; } L.push([Math.min(e[1], yF - 0.5 + e[1] * 1e-4), () => rzFoe(q, S, i, T, e[0] + sl, e[1])]); });
  const him = Duo.at(S, 'partner', T), she = Duo.at(S, 'actor', T), held = T > RT.gather + 0.1 && T < RT.toss; for (const w of ['partner', 'actor']) { const a = w === 'actor' ? she : him; L.push([a.y + (held && w === 'actor' ? 0.5 : 0), () => { if (w === 'actor') rzTwirl(q, S, T, she, -1); if (!Duo.calm() && Duo.in(m.fast, T)) for (let k = 3; k > 0; k--) { const b = Duo.at(S, w, T - k * 0.028); if (Math.hypot(b.x - a.x, (b.up || 0) - (a.up || 0)) > 5) rzWho(q, S, w, T, { x: b.x, y: b.y - (b.up || 0), ghost: w === 'actor' ? ['#2a66a8', '#1d4f92', '#123066'][k - 1] : ['#38308c', '#2a2470', '#1c184c'][k - 1], al: 0.75 - 0.15 * k }); } rzWho(q, S, w, T); if (w === 'actor') rzTwirl(q, S, T, she, 1); }]); }
  L.sort((a, b) => a[0] - b[0]); let f = false; for (const k of m.marks) if (k.p) { const y = rzAt(C, k.x, 0, k.z)[1]; L.push([Math.min(y - 5, yF - 0.02), () => rzPlates(q, C, k, T, false)], [y + 1, () => rzPlates(q, C, k, T, true)]); } L.sort((a, b) => a[0] - b[0]); for (const [y, d] of L) { if (!f && y > yF) { f = true; if (E && E.f && E.b) RZ.lay(q, E.f[0], E.b); } d(); } if (!f && E && E.f && E.b) RZ.lay(q, E.f[0], E.b);
  rzSpray(q, S, 'partner', T); rzSpray(q, S, 'actor', T); rzDrift(q, C, T * 1.4, 4, 1, 190, 330);
  { const d = T - RT.cross; if (d > -0.02) { rzSlash(q, m.ox, 236, d, 470, 0.27, -1, ['#0e2c60', '#1d4f92', '#2a7ab8', '#7cd0ec', '#eafaff']); rzSlash(q, m.ox, 230, d, 500, -0.24, 1); } }
  // the lances: out of the open book, across, and in
  // each grows out of the pages over her head, point first, longer and thicker, with frost standing out round the root of it; then it goes, all of it at once, sharp at both ends
  RT.lance.forEach((t, k) => {
    const d = T - t; if (d < -0.3 || d > 0) return; const i = S.J.i(2 - k), e = m.on(i, T), h = View.of(S.foes[i]).art.hitY || 25, a = Duo.at(S, 'actor', T), x0 = a.x + 9, y0 = a.y - (a.up || 0) - 55, x1 = e[0] - 8, y1 = e[1] - h, c = rzE(-0.3, -0.12, d), g = 1 - (1 - c) ** 2.2, u = rzE(-0.1, 0, d) ** 1.3, an = Math.atan2(y1 - y0, x1 - x0), cs = Math.cos(an), sn = Math.sin(an), L = 104 * g, w = 5 + 10 * g, x = lerp(x0, x1 - cs * 82, u), y = lerp(y0, y1 - sn * 82, u); if (L < 3) return;
    if (u > 0) { const l = 150 * Math.min(1, u * 2.4); Duo.poly(q, [[x - cs * l, y - sn * l], [x - sn * 5, y + cs * 5], [x + sn * 5, y - cs * 5]], '#2a66a8'); rzCrys(q, x, y, -cs * 15, -sn * 15, w * 0.8, 1, { sh: 0.3 }); }
    rzCrys(q, x, y, cs * L, sn * L, w, 1, { sh: 0.6 }); if (u <= 0) for (let j = 0; j < 5; j++) { const b = an + (j - 2) * 0.62 + 0.2 * (hash2(j, k, 1421) - 0.5), l = (9 + 11 * hash2(j, k, 1422)) * rzE(0.06 * j, 0.5 + 0.06 * j, c); if (j !== 2 && l > 2) rzCrys(q, x, y, Math.cos(b) * l, Math.sin(b) * l, 4.5, 1); }
  });
  rzHits(q, T, S);
}
// snow going round her when she turns: two bands of it winding round, and flakes thrown off the outside. s: -1 the far side of her, 1 the near
function rzTwirl(q, S, T, a, s) {
  const W = S.mem.twirl.find(w => T >= w[0] && T < w[1] + 0.3); if (!W) return; const k = rzE(W[0], W[0] + 0.15, T) * (1 - rzE(W[1] - 0.05, W[1] + 0.3, T)), cx = a.x, cy = a.y - (a.up || 0) - 20, th = (T - W[0]) * W[2]; if (k <= 0) return;
  for (let b = 0; b < 2; b++) { let p = null; for (let i = 0; i <= 26; i++) { const u = i / 26, an = th - u * 5.2 + b * Math.PI, z = Math.sin(an), r = (15 + 26 * u) * (0.6 + 0.4 * k) * W[3], h = lerp(-22, 24, u) * W[3] + z * 5, n = [cx + Math.cos(an) * r, cy + h, z, (1 - u) * 4.6 * k * W[3]]; if (p && (z + p[2]) * s > 0 && n[3] > 0.6) { Duo.poly(q, [[p[0], p[1] - p[3]], [n[0], n[1] - n[3]], [n[0], n[1] + n[3] * 0.7], [p[0], p[1] + p[3] * 0.7]], s > 0 ? '#8cc6e0' : '#1d4f92'); if (s > 0) Duo.poly(q, [[p[0], p[1] - p[3]], [n[0], n[1] - n[3]], [n[0], n[1] - n[3] * 0.2], [p[0], p[1] - p[3] * 0.2]], '#f0fcff'); } p = n; } }
  if (s < 0) return; const P = S.path.actor; for (let i = 0; i < 46; i++) { const t0 = W[0] + (i + hash2(i, 1, 951)) / 46 * (W[1] - W[0]), d = T - t0; if (d < 0 || d > 0.6) continue; const o = Duo.walk(P, t0), an = (t0 - W[0]) * W[2] + i * 2.4, r = 12 + 95 * W[3] * (1 - Math.exp(-d * 4)), x = o.x + Math.cos(an) * r, y = o.y - (o.up || 0) - 14 - 20 * hash2(i, 2, 951) + Math.sin(an) * r * 0.3 + 90 * d * d; rzFlake(q, x, y, d < 0.3 ? 2 : 1, i % 3 ? '#b8e0f0' : '#f0fcff'); }
}

// ---------------------------------------------------------------- from above: what they've drawn
// one of any picture of theirs or an enemy's, drawn down to size once
function rzTiny(q, st, sc, x, y, flip) {
  const e = DuoFoe.kept(st, 'tiny' + sc, () => { const w = Math.ceil(st.w * sc * (st.sc || 1)) + 2, h = Math.ceil(st.h * sc * (st.sc || 1)) + 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(st.c, 0, 0, st.w, st.h, 1, 1, w - 2, h - 2); const im = g.getImageData(0, 0, w, h), D = new Uint32Array(im.data.buffer), A = new Uint8Array(w * h); for (let i = 0; i < D.length; i++) { A[i] = D[i] >>> 24 > 90 ? 1 : 0; D[i] = A[i] ? (D[i] | 0xff000000) >>> 0 : 0; } for (let i = 0; i < D.length; i++) if (!A[i] && (A[i - 1] || A[i + 1] || A[i - w] || A[i + w])) D[i] = 0xff170804; g.putImageData(im, 0, 0); return { c, ox: st.ox * sc - 1, oy: st.oy * sc - 1 }; });
  q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.drawImage(e.c, Math.round(e.ox), Math.round(e.oy)); q.restore();
}
const rzWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// the rose, flat on the ice: every petal of it a line, the inner ones lying over the outer. see(l, a): whether round l has been drawn at the angle a yet
function rzLines(g, C, T, S, see, hot) {
  const m = S.mem; if (!m.flat) m.flat = RZ_PET.map(p => { const P = rzNet(p, new Float32Array(RZ_N * 3), { k: 0, sz: m.sz, spin: m.a0 }), L = [], at = (j, i) => { const n = (j * RZ_CU + i) * 3; L.push([P[n], P[n + 2]]); }; for (let j = 1; j < RZ_NV; j++) at(j, 0); for (let i = 0; i < RZ_CU; i++) at(RZ_NV, i); for (let j = RZ_NV - 1; j > 0; j--) at(j, RZ_CU - 1); return L.map(b => [b[0], b[1], rzWrap(Math.atan2(b[0], b[1]) - m.a0)]); }); if (!g) return;
  for (let l = 4; l >= 0; l--) RZ_PET.forEach(p => { if (p.l !== l) return; const F = m.flat[p.id], Q = F.map(b => rzAt(C, b[0], 0, b[1])), n = Q.length, all = F.every(b => see(l, b[2])); if (Q.every(b => b[0] < -8) || Q.every(b => b[0] > AW + 8)) return; if (all) { Duo.poly(g, Q, l & 1 ? '#0d1a3e' : '#0b1634'); Duo.poly(g, Q.slice(n >> 1), l & 1 ? '#122352' : '#0f1d46'); } const h = hot ? hot(l, p) : 0; for (let i = 1; i < n; i++) { if (!see(l, F[i][2]) || !see(l, F[i - 1][2])) continue; { const a = Q[i - 1], b = Q[i], w = 2.2 * a[2]; Duo.poly(g, [[a[0], a[1] - w], [b[0], b[1] - w], [b[0], b[1] + w], [a[0], a[1] + w]], h > 0.2 ? '#1f78b0' : '#123c78'); } rzEdge(g, [Q[i - 1], Q[i]], h > 0.6 ? '#f0fcff' : h > 0.2 ? '#b8e4f4' : l < 2 ? '#8082de' : '#6ab4da'); } });
}
const rzTopCam = rzWay([[RT.top, 320, 192, 0.92, 900, 0.62, 0, 0.8], [RT.back, 320, 188, 1.02, 900, 0.56, 0, 1.0], [RT.meet, 320, 186, 1.08, 900, 0.5, 0, 1.22], [RT.page, 320, 186, 1.1, 900, 0.49, 0, 1.32]]);
// the two of them going round it, one each way: past each other at the back, and they meet where they started. k: 0 .. 1 .. 2, the half of it they're on
const rzRound = T => { const k = clamp((T - RT.cross) / (RT.back - RT.cross), 0, 1) + clamp((T - RT.back) / (RT.meet - RT.back), 0, 1); const a = k < 1 ? k * Math.PI : (2 - k) * Math.PI, at = s => (k < 1 ? rzRim(3, s * a) : lerp(rzRim(3, s * a), rzRim(4, s * a), smooth(clamp((k - 1) * 4, 0, 1)))); return { k, a, at }; };
// where either of them is on the stage, seen from up there: s 1 him, -1 her
const rzHead = (S, T, s) => { const m = S.mem, C = rzTopCam(rzQ(T)), R = rzRound(T), a = s * R.a + m.a0, r = R.at(s) * m.sz; return rzAt(C, Math.sin(a) * r, 0, Math.cos(a) * r); };
// the drawing, spot by spot: whose line it is, how far round, how near it (as rzMap keeps the big one)
const RZ_SR = 330; let rzMapS = null;
function rzSketch() {
  const m = { sz: 1, a0: rzA0() }, S = { mem: m }, n = RZ_MW, M = rzMapS = { id: new Uint8Array(n * n), v: new Uint8Array(n * n), e: new Uint8Array(n * n), s: new Int8Array(n * n) }, q = n / 2 / RZ_SR; rzLines(null, RZ_TOP, 0, S, null);
  for (let l = 4; l >= 0; l--) for (const p of RZ_PET) { if (p.l !== l) continue; const L = m.flat[p.id].map(b => [b[0] / m.sz * q + n / 2, b[1] / m.sz * q + n / 2]), k = L.length, pa = rzWrap(p.a); let y0 = n, y1 = 0; for (const b of L) { y0 = Math.min(y0, b[1]); y1 = Math.max(y1, b[1]); } for (let y = Math.max(1, Math.ceil(y0)); y < Math.min(n - 1, y1); y++) { const X = []; for (let i = 0; i < k; i++) { const a = L[i], b = L[(i + 1) % k]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let j = 0; j + 1 < X.length; j += 2) for (let x = Math.max(1, Math.ceil(X[j])); x < Math.min(n - 1, X[j + 1]); x++) { const o = y * n + x, wx = (x - n / 2) / q, wz = (y - n / 2) / q, a = Math.abs(rzWrap(Math.atan2(wx, wz) - m.a0)) / Math.PI, r = Math.hypot(wx, wz), da = rzWrap(Math.atan2(wx, wz) - m.a0 - pa); M.id[o] = p.id + 1; M.v[o] = 255 * (l === 4 ? 1 - a : a); M.s[o] = 127 * clamp((da > 0 ? -0.24 : 0.2) + 0.9 * (r / (RZ_ROUND[l].lip) - 0.75), -1, 1); } } }
  // how far out the edge of a round is, all the way round it: that's the way they go
  for (const l of [3, 4]) { const R = new Float32Array(180); for (const p of RZ_PET) { if (p.l !== l) continue; const L = m.flat[p.id], k = L.length; for (let i = 0; i < k; i++) for (let u = 0; u < 1; u += 0.1) { const a = L[i], b = L[(i + 1) % k], x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), n = Math.floor((rzWrap(Math.atan2(x, z) - m.a0) + Math.PI) / TAU * 180) % 180; R[n] = Math.max(R[n], Math.hypot(x, z)); } } rzRims[l] = R.map((v, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += R[(i + j + 180) % 180]; return s / 7; }); }
  rzNear(M);
}
const rzRims = {}, rzRim = (l, a) => { const R = rzRims[l]; if (!R) return 230; const f = ((a + Math.PI) / TAU * 180 + 360) % 180, i = Math.floor(f); return lerp(R[i], R[(i + 1) % 180], f - i); };
const rzTops = { rev: new Float32Array(64), gone: new Uint8Array(64), heat: 0, wet: 0, glow: 0, mr: 1 };
const rzMadeT = (q, T, S) => RZ.show(q, 'abv', T, 24, [120, 60, 520, 320], t => rzMade(S, rzTopCam(t + 0.001), t), { bank: 3 });
function rzAbove(q, T, S) {
  const m = S.mem, C = rzTopCam(rzQ(T)), R = rzRound(T), at = (a, r) => rzAt(C, Math.sin(a + m.a0) * r * m.sz, 0, Math.cos(a + m.a0) * r * m.sz);
  Duo.cel(q, 'rzAb', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const c = rzTopCam(t + 0.001), hot = T > RT.meet - 0.05 ? l => { const d = t - RT.meet - (4 - l) * 0.055; return d > 0 && d < 0.13 ? 1 : d > 0 ? 0.4 : 0; } : null; const o = rzTops, k = rzRound(t).k; o.sh = 0.42 + 0.75 * rzS(RT.meet, RT.meet + 0.3, t); o.map = rzMapS; o.mr = RZ_SR * m.sz; o.heart = (62 * m.sz) ** 2; for (const p of RZ_PET) { const h = hot ? hot(p.l) : 0; o.rev[p.id + 1] = p.l < 3 ? 1.4 : p.l === 3 ? (k < 1 ? k * 0.8 : 1.4) : k > 1 ? (k - 1) * 0.8 * (k >= 2 ? 2 : 1) : 0; } o.heat = hot ? [4, 3, 2, 1, 0].reduce((s, n) => Math.max(s, hot(n)), 0) * 0.9 : 0; rzFloor(g, c, t, o); } });
  rzMadeT(q, T, S);
  S.foes.map((u, i) => i).sort((a, b) => rzAt(C, m.F[a].x, 0, m.F[a].z)[1] - rzAt(C, m.F[b].x, 0, m.F[b].z)[1]).forEach(i => { const v = View.of(S.foes[i]), F = m.F[i], p = rzAt(C, F.x, 0, F.z); if (v.st && v.st.w) rzTiny(q, rzCold(v.st, rzHigh(S, i, T), i + 3), Math.round(C.z * 10) / 10, p[0], p[1]); });
  RZ.lay(q, RZ.S1.abv.s, RZ.S1.abv.b, 0.5);
  // the heads of the two lines: him to the right of it, her to the left, and the snow they throw
  for (const s of [1, -1]) { const w = s > 0 ? 'partner' : 'actor', v = View.of(S.a[w]), D = s, dn = T > RT.meet, e = dn ? 1 - Math.exp(-(T - RT.meet) * 7) : 0, a = dn ? s * (0.02 + 0.05 * e) : D * R.a, p = at(a, R.at(D) + (dn ? 6 : 2)), b = at(D * rzRound(T - 0.04).a, rzRound(T - 0.04).at(D)), fl = dn ? s > 0 : p[0] < b[0]; if (!dn) for (let i = 0; i < 64; i++) { const t0 = T - i * 0.0055, r = rzRound(t0), c = at(D * r.a, r.at(D) + (hash2(i, Math.floor(T * 30), 963) - 0.4) * 9 + 46 * (1 - Math.exp(-i * 0.045)) * hash2(i, Math.floor(T * 30), 961)); Duo.rect(q, c[0] - 1, c[1] - 3 * hash2(i, 2, 961), i < 26 ? 3 : i < 46 ? 2 : 1, i < 26 ? 2 : 1, i % 3 ? '#a2d6ea' : '#f0fcff'); } if (!dn) { let W = []; for (let i = 0; i < 9; i++) { const t0 = T - i * 0.016, r = rzRound(t0); if (t0 < RT.cross) break; W.push(at(D * r.a, r.at(D))); } for (const [w, c] of [[9, '#1f78b0'], [5, '#a8ecf8'], [2, '#f4feff']]) for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], u = w * (1 - (i - 1) / 9) * 0.5, v = w * (1 - i / 9) * 0.5; Duo.poly(q, [[a[0] - u, a[1] - u * 0.6], [a[0] + u, a[1] + u * 0.6], [b[0] + v, b[1] + v * 0.6], [b[0] - v, b[1] - v * 0.6]], c); Duo.poly(q, [[a[0] - u, a[1] + u * 0.6], [a[0] + u, a[1] - u * 0.6], [b[0] + v, b[1] - v * 0.6], [b[0] - v, b[1] + v * 0.6]], c); } } Duo.rect(q, p[0] - 8, p[1], 16, 2, '#040716'); rzSmall(q, v, dn ? (s > 0 ? (e < 0.8 ? 'dsSkid' : 'rzBack') : e < 0.8 ? 'rzhLand' : 'rzhIn') : s > 0 ? (Math.floor(T * 6) & 1 ? 'rzA' : 'rzLow') : (Math.floor(T * 6) & 1 ? 'rzhA' : 'rzhLow'), p[0], p[1], 0.65, fl); }
  if (T > RT.meet) { const p = at(0, rzRim(4, 0)); rzPuff(q, p[0], p[1] + 2, 44, rzE(RT.meet, RT.meet + 0.5, T), 5, { full: true, n: 8, sq: 0.4 }); }
}

// ---------------------------------------------------------------- it gets up
// He skates it, three times round: outside it on the ice, then along the tops of the petals that have just got up, then higher and further in, along the third round of them. What he's
// been past gets up behind him, the outside first, and by the end it's two rounds deep. When each time round starts; where he pushes off (radians from its front); and when each petal gets up
const RZ_LOOP = [RT.laps[0], 13.92, 14.84, RT.laps[5]], RZ_OFF = 0.11, RZ_BEGIN = [RT.laps[0], RZ_LOOP[1], 14.22, 14.9, 15.1];
const RZ_UP = 0.8, RZ_WHEN = RZ_PET.map(p => { const a = ((p.a % TAU) + TAU) % TAU, n = 4 - p.l, z = [RZ_LOOP[1], RZ_LOOP[2], 15.06, 15.62, 15.74][n]; return n ? lerp(RZ_BEGIN[n], z, a / TAU) : lerp(RZ_BEGIN[0], z, clamp((a - RZ_OFF) / (TAU - RZ_OFF), 0, 1) ** 0.87); });
const rzForm = (p, T) => { const d = T - RT.stab, e = Math.max(0, d - 0.02 - p.l * 0.03); return { k: rzFling(rzE(RZ_WHEN[p.id], RZ_WHEN[p.id] + RZ_UP, T)), up: d > 0 ? -40 * Math.exp(-e * 5) * Math.sin(e * 17) : 0 }; };
const rzBuildCam = rzWay([[RT.page, 320, 238, 0.12, 900, 1, 0, 0], [13.9, 320, 246, 0.18, 900, 0.95, 0, -0.22], [14.9, 320, 254, 0.29, 900, 0.92, 0, -0.5], [RT.laps[5], 320, 266, 0.4, 880, 0.88, 0, -0.76], [16.3, 320, 280, 0.3, 850, 0.86, 0, -0.92], [RT.hang + 0.05, 320, 288, 0.19, 820, 0.86, 0, -1.02], [RT.dive, 320, 288, 0.22, 800, 0.88, 0, -1.3], [RT.stab, 320, 262, 0.44, 820, 0.94, 0, -1.36], [RT.stab + 0.4, 320, 256, 0.42, 860, 0.92, 0, -1.4], [RT.click - 0.06, 320, 246, 0.33, 900, 0.94, 0, -1.55], [19.36, 90, 262, 0.17, 900, 0.96, 0, -1.6], [RT.high, -30, 266, 0.15, 900, 0.96, 0, -1.62], [99, -30, 266, 0.15, 900, 0.96, 0, -1.62]]);
const rzRoseCam = (T, S) => { const C = rzBuildCam(rzQ(T)); C.a -= S.mem.a0; C.z /= Math.max(1, S.mem.sz * 0.96); return C; };
// the top of round l of it at the angle a, at T, however far up that round has got: [how far out, how high]
const rzCrP = new Float32Array(RZ_N * 3);
function rzCrest(m, l, a, T) {
  let R = RZ_ROUND[l].rb * m.sz, Y = 0; for (const p of RZ_PET) { if (p.l !== l || Math.abs(rzWrap(p.a - a)) > 1.1) continue; rzNet(p, rzCrP, Object.assign({ sz: m.sz, spin: 0 }, rzForm(p, T))); for (let j = 3; j <= RZ_NV; j++) { let b = null; for (let i = 0; i < RZ_CU; i++) { const n = (j * RZ_CU + i) * 3, x = rzCrP[n], z = rzCrP[n + 2], c = [rzWrap(Math.atan2(x, z) - a), Math.hypot(x, z), rzCrP[n + 1]]; if (b && (b[0] <= 0) !== (c[0] <= 0) && Math.abs(b[0] - c[0]) < 1.5) { const u = -b[0] / (c[0] - b[0]), y = lerp(b[2], c[2], u); if (y > Y) { Y = y; R = lerp(b[1], c[1], u); } } b = c; } } }
  return [R, Y];
}
// him, going round it: the angle, how far out, how high. Worked out once, every step of it
function rzRunMade(m) {
  const L = [], ice = 268 * m.sz, at = T => { const n = T < RZ_LOOP[1] ? 0 : T < RZ_LOOP[2] ? 1 : 2, f = rzE(RZ_LOOP[n], RZ_LOOP[n + 1], T), a = n ? f * TAU : lerp(RZ_OFF, TAU, f ** 1.15), on = [[ice, 0], null, null][n] || rzCrest(m, n === 1 ? 4 : 2, a, T), k = n < 2 ? rzS([0.8, 0.8][n], 1, f) : 0; if (k <= 0) return [a, on[0], on[1]]; const to = rzCrest(m, n ? 2 : 4, 0, T); return [a, lerp(on[0], to[0], k), lerp(on[1], to[1], k) + 15 * m.sz * Math.sin(k * Math.PI)]; };
  for (let i = 0, T = RT.laps[0]; T <= RT.laps[5] + STEP / 2; T += STEP, i++) L.push(at(Math.min(T, RT.laps[5]))); return L.map((e, i) => { let r = 0, y = 0, n = 0; for (let j = -5; j <= 5; j++) { const b = L[i + j]; if (!b) continue; const w = 6 - Math.abs(j); r += b[1] * w; y += b[2] * w; n += w; } return [e[0], r / n, y / n]; });
}
const rzRunner = (T, S) => { const L = S.mem.run, f = clamp((T - RT.laps[0]) / STEP, 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), a = L[i], b = L[i + 1], u = f - i, d = b[0] - a[0]; return { a: a[0] + (d < -3 ? d + TAU : d) * u, r: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u) }; };
// which way round to us that is: more than 0 on this side of the middle
const rzRunZ = (T, S, C) => { const R = rzRunner(T, S); return Math.cos(R.a + S.mem.a0 + C.a) * R.r; };
// where an enemy is while the rose shuts: the petals push them together, and the one in the middle ends up under his point
const rzIn = (S, i, T) => { const F = S.mem.F[i], k = rzS(RT.laps[3], RT.laps[5] + 0.7, T); return [lerp(F.x, F.rx, k), lerp(F.z, F.rz, k)]; };
// the blow, on each of them: the one he hits is driven down into the ice, the others jump with it, come down and stay as they fall. { x, up, roll }
function rzJolt(S, i, T) {
  const m = S.mem, e = T - RT.stab - STEP * 3; if (e <= 0) return { x: 0, up: 0, roll: 0 }; const w = lerp(0.35, 1, S.J.of(i).w), sd = m.F[i].rs || 0; if (i === m.mid) return { x: 2.4 * Math.sin(e * 75) * Math.exp(-e * 8), up: -7 * w * (1 - Math.exp(-e * 22)) + 3 * Math.exp(-e * 9) * Math.sin(e * 34), roll: 4 * w * (1 - Math.exp(-e * 9)) * (hash2(i, 1, 1401) > 0.5 ? 1 : -1) };
  const a = clamp(e / 0.3, 0, 1), b = clamp((e - 0.3) / 0.16, 0, 1); return { x: sd * 7 * w * (1 - Math.exp(-e * 8)), up: w * (22 * Math.sin(a * Math.PI) + 5 * Math.sin(b * Math.PI)), roll: sd * w * (13 * Math.sin(Math.min(1, e / 0.42) * Math.PI) + 9 * rzS(0.1, 0.44, e)) };
}
// how high its back is over the middle of its feet
const rzBackH = st => (st && st.c && st.w ? DuoFoe.kept(st, 'rztop', () => { const b = DuoFoe.px(st).im.data, sc = st.sc || 1, x0 = clamp(Math.round(-st.ox / sc), 2, st.w - 3); for (let y = 0; y < st.h; y++) for (let x = x0 - 2; x <= x0 + 2; x++) if (b[(y * st.w + x) * 4 + 3] > 90) return Math.max(8, -(st.oy + y * sc)); return 40; }) : 40);
const rzPerchH = (S, i) => Math.min(108, rzBackH((S.J.of(i).v || {}).st));
// the wall a line becomes on its way up. P: its petal, still flat; h: how high; cut: how much of the line has got up, from its foot
function rzWall(P, h, cut, p) {
  const S = RZ.Q, L = []; for (let j = 1; j <= RZ_NV; j++) L.push([j, 0]); for (let i = 1; i < RZ_CU - 1; i++) L.push([RZ_NV, i]); for (let j = RZ_NV; j > 0; j--) L.push([j, RZ_CU - 1]); const n = L.length, half = n / 2, sa = Math.sin(p.a), ca = Math.cos(p.a);
  L.forEach(([j, i], k) => { const N = (j * RZ_CU + i) * 3, u = Math.abs(k - half) / half, g = clamp((cut * 1.4 - (1 - u)) / 0.4, 0, 1), H = h * g * (0.75 + 0.5 * hash2(k, p.id, 971)), x = P[N], z = P[N + 2]; RZ.put(S, k * 2, x, 0, z); RZ.put(S, k * 2 + 1, x - (x * 0.05) * g, H, z - (z * 0.05) * g); });
  for (let k = 0; k < n - 1; k++) { const a = k * 2; RZ.light(S, a, a + 2, a + 1, 0.5); const t = Math.min(0.7, RZ.lt * 0.95 + 0.06 + 0.1 * (hash2(k, p.id, 972) - 0.5)); RZ.face(S, a, a + 2, a + 1, t, RZ.out, 1); RZ.face(S, a + 2, a + 3, a + 1, t + 0.06, RZ.out, 1); RZ.line(S, a + 1, a + 3, 2, 0.93, 0, 2); }
}
// her ice, standing round them: it goes down into the rose as the last of it shuts
const rzMoundK = T => 1 - rzS(RT.laps[3] + 0.1, RT.laps[4] + 0.3, T);
function rzMound(T, S) { const g = rzMoundK(T); if (g > 0.05) for (const s of S.mem.ice) { const e = rzSide(s, RT.top - 0.01), k = g * (e[0] > 4 && !s.lance ? e[1] : 1); rzSpike(s.x, 0, s.z, s.dx * k, s.h * k, s.dz * k, s.r * g, s.i, { k: s.k || 0 }); } }
function rzWhole(T, C, S, part, ink) {
  const m = S.mem, e = { sz: m.sz, spin: m.a0 }; RZ.cam(C);
  if (!part) rzMound(T, S);
  // (the nearest first: what they hide needn't be worked out)
  const by = RZ_PET.map(p => [Math.cos(p.a + m.a0 + C.a) * (0.4 + p.l), p]).sort((a, b) => b[0] - a[0]), mid = by.length >> 1; for (const [, p] of part == null ? by : part ? by.slice(mid) : by.slice(0, mid)) {
    const P = RZ_NET[p.id], t0 = RZ_WHEN[p.id], d = T - t0; if (d < -0.24) continue; const w = rzE(-0.24, 0.06, d), q = Object.assign({}, p, { a: p.a + m.a0 });
    if (d < 0.36) { rzNet(p, P, Object.assign({ k: 0 }, e)); rzWall(P, 26 * Math.sin(Math.min(1, w) * Math.PI / 2) * (1 - rzS(0.1, 0.36, d)), w, q); } if (d <= 0) continue;
    const F = rzForm(p, T); rzNet(p, P, Object.assign({}, e, F)); const G = rzGrow; G.set(p.id); G.rib = rzE(0.04, 0.42, d); G.glass = rzE(0.26, 0.86, d); G.bare = 1 - rzS(0.8, 1.15, d);
    rzPetal(P, p, G.glass >= 1 && G.bare <= 0 ? { rim: 0.8, add: (p.l < 2 ? 0.06 : 0) + rzFlare(p, T) } : { grow: G, add: 0.12 * (1 - rzE(0.1, 0.8, d)) }); if (T > RT.stab) rzCrack(p, T);
  }
  if (T > RT.stab && !part) rzChips(T, S);
}
const rzFlare = (p, T) => { const d = T - RT.stab; return d > 0 ? 0.5 * Math.exp(-(((d - 0.03 - p.l * 0.045) / 0.06) ** 2)) + 0.05 * Math.min(1, d * 6) * (1 - rzE(0.3, 0.8, d)) : 0; };
// what his sword knocks out of the heart: big splinters, up and out and down again
const RZ_CHIP = Array.from({ length: 40 }, (_, i) => ({ a: i * 2.39996, v: 120 + 360 * hash2(i, 1, 851), up: 160 + 560 * hash2(i, 2, 851) ** 0.8, L: 18 + 46 * hash2(i, 3, 851) ** 1.4, w: 5 + 8 * hash2(i, 4, 851), sp: (hash2(i, 5, 851) - 0.5) * 16, i }));
function rzChips(T, S) { const d = T - RT.stab - 0.02; if (d <= 0) return; for (const b of RZ_CHIP) { const y = 14 + b.up * d - 660 * d * d; if (y < -20) continue; const r = 6 + b.v * d, s = Math.sin(b.a), c = Math.cos(b.a), t = 1.2 + b.sp * d, ex = Math.cos(t) * s, ey = Math.sin(t), ez = Math.cos(t) * c, P = []; for (let k = 0; k <= 4; k++) { const v = (k / 4 - 0.42) * b.L, q = b.w * [0.12, 0.85, 1, 0.6, 0.05][k]; P.push([s * r + ex * v, y + ey * v, c * r + ez * v, c * q, 0, -s * q]); } rzBand(P, b.w * 0.5, { k: b.i % 3 ? 0 : 1, seed: 300 + b.i, add: 0.14 }); } }
// the petal she stands on, the first one up, and where that puts her on the stage
const RZ_HERS = RZ_PET.filter(p => p.l === 4).reduce((a, b) => Math.abs(rzWrap(b.a)) < Math.abs(rzWrap(a.a)) ? b : a), rzHerP = new Float32Array(RZ_N * 3);
function rzPerch(T, S, C) { const m = S.mem, F = rzForm(RZ_HERS, rzQ(T)); rzNet(RZ_HERS, rzHerP, Object.assign({ sz: m.sz, spin: m.a0 }, F)); const n = (6 * RZ_CU + 3) * 3, k = Math.min(1, F.k); return rzAt(C, lerp(Math.sin(m.a0) * 268 * m.sz, rzHerP[n], smooth(k)), rzHerP[n + 1], lerp(Math.cos(m.a0) * 268 * m.sz, rzHerP[n + 2], smooth(k))); }
function rzRise(q, T, S) {
  const m = S.mem, C = rzRoseCam(T, S), run = T < RT.laps[5], hz = run ? rzRunZ(T, S, C) : 0, sc = C.z > 0.97 ? 1 : C.z;
  Duo.cel(q, 'rzBd', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const c = rzRoseCam(t + 0.001, S), hy = c.y - c.z * c.d * Math.tan(c.p); const cx = 330 + c.a * 150; rzSky(g, hy, cx, t, 66); if (hy > 20) rzLift(g, hy, cx, t, 0.6, 66); rzIce(g, c, t, { cx }); rzHum(g, c); rzLines(g, c, t, S, () => true, (l, p) => clamp(1 - Math.abs(t - RZ_WHEN[p.id] + 0.1) / 0.16, 0, 1)); if (t > RT.click) rzSeam(g, c, t, S); } });
  const E = RZ.show(q, 'rose', T, 24, [-8, -8, AW + 8, AH + 8], (t, part) => rzWhole(t, rzRoseCam(t + 0.001, S), S, part), { half: 2, split: true, now: T >= RT.stab ? 1 : 0, gap: 7, fz: t => [t < RT.laps[5] ? rzRunZ(t, S, rzRoseCam(t + 0.001, S)) + 8 : 0, 34 * m.sz] });
  // the enemies in the heart of it, him wherever he is in it, and what stands in front of each of them
  const place = S.foes.map((u, i) => { const [x, z] = rzIn(S, i, T), p = rzAt(C, x, 0, z), j = rzJolt(S, i, T); return { x: p[0] + j.x * sc, y: p[1] - j.up * sc, z: p[3], roll: j.roll }; });
  const foes = () => S.foes.map((u, i) => i).sort((a, b) => place[a].z - place[b].z).forEach(i => { const p = place[i]; rzFoe(q, S, i, T, p.x, p.y, { sc, roll: p.roll, bare: T > RT.laps[5] + 0.3 }); }), shut = rzS(RT.laps[4] + 0.2, RT.laps[5] + 0.7, T);
  // the petals in front of them are ice: they're seen through it all along, once it's there, whoever goes by outside
  const cover = () => { if (E.f) RZ.lay(q, E.f[1], E.b, lerp(1, T > RT.stab ? 0.46 : 0.62, shut)); const k = Math.round(rzE(RT.laps[0] + 0.3, RT.laps[1], T) * 6) / 6; if (k > 0) S.foes.forEach((u, i) => { const v = View.of(u), p = place[i]; if (v && v.st && v.st.w && v.st.h * (v.st.sc || 1) < 190) Duo.blit(q, rzCold(v.st, rzHigh(S, i, T), i + 3), p.x, p.y, { roll: (rzLean(S, i, T) + p.roll) * D2R, piv: 1, sc, flip: v.flip, alpha: 0.46 * k }); }); }, him = () => { if (T < RT.laps[0] || T > RT.stab && T < RT.stab + STEP * 3) return; rzHim(q, S, T, C); };
  if (run && hz < 0) { him(); if (E.f) RZ.lay(q, E.f[0], E.b); foes(); cover(); } else { foes(); cover(); if (T < RT.stab || T > RT.stab + STEP * 3) rzStuck(q, T, S, C, place[m.mid]); him(); }
  if (T < RT.click + 0.1) { const p = rzPerch(T, S, C); sprDraw(q, View.of(S.a.actor).st, p[0], p[1], { flip: false, rimL: 0.7, rimR: 0.3 }); }
  if (T < RT.laps[0]) { const p = rzPerch(T, S, C); sprDraw(q, View.of(S.a.partner).st, p[0] + 30, p[1], { flip: false, rimL: 0.7, rimR: 0.3 }); }
  rzStillSnow(q, T, S, C);
  if (T >= RT.stab) { const h = rzAt(C, 0, 8, 0); rzBits(q, h[0], h[1], T - RT.stab, 77, { n: 20, size: 8, v: 260, life: 0.6 }); }
}
// the lance: over him while it comes together, and into the one under him, as far as its back; what's past that is inside it. It stays there
function rzStuck(q, T, S, C, p) {
  if (T <= RT.hang - 0.35 || !p) return; const sc = C.z > 0.97 ? 1 : C.z, y = p.y - rzPerchH(S, S.mem.mid) * sc + 3; q.save(); q.beginPath(); q.rect(-9, -9, AW + 18, y + 9); q.clip(); rzLance(q, T, S); q.restore(); const d = T - RT.stab; if (d < 0) return;
  // the ice that has come up out of it round the wound
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7 * 2 - 1, h = hash2(i, 1, 1411); rzCrys(q, p.x + u * 17 * sc, y + 3 + 3 * Math.abs(u), u * (13 + 9 * h) * sc, -(11 + 15 * h) * sc, 5 + 4 * h, rzGrowK(RT.stab + 0.05 + 0.02 * i, T)); }
}
// him in it: skating the lines, then up, then upside down over the middle of it, then down
function rzHim(q, S, T, C) {
  const v = View.of(S.a.partner), a = Duo.at(S, 'partner', T); if (!v || !v.st || !a) return; const run = T < RT.laps[5], rl = v.p && v.p.roll ? v.p.roll * D2R : 0; let lean = 0; const t1 = RT.laps[0] + 0.001; if (run && T - 0.05 > t1) { const h = 0.05, A = Duo.at(S, 'partner', T - h), B = Duo.at(S, 'partner', T + h); lean = clamp((A.x + B.x - 2 * a.x) / (h * h) / 9000, -0.5, 0.5) * (a.flip ? -1 : 1); }
  if (!Duo.calm() && (run || T > RT.dive && T < RT.stab)) for (let k = 4; k > 0; k--) { if (run && T - k * 0.022 < t1) continue; const b = Duo.at(S, 'partner', T - k * 0.022); Duo.blit(q, v.st, b.x, b.y - (b.up || 0), { flip: a.flip, roll: rl + lean, piv: v.p && v.p.roll ? v.p.piv : 1, col: ['#38308c', '#2a2470', '#1c184c', '#120f3a'][k - 1], alpha: 0.8 - 0.14 * k }); }
  // the groove he leaves, along the ice and along the tops of the petals, and the snow off it
  if (run) { const P = S.path.partner, W = [], n = 10, w0 = t => { const b = Duo.walk(P, Math.max(t1, t)); return [b.x, b.y - (b.up || 0)]; }; for (let i = 0; i < n; i++) W.push(w0(T - i * 0.022)); for (const [w, c] of [[11, '#123c78'], [7, '#1f78b0'], [4, '#4cb4d8'], [2.2, '#f4feff']]) for (let i = 1; i < n; i++) { const a = W[i - 1], b = W[i], u = w * (1 - (i - 1) / n), v = w * (1 - i / n); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.3) continue; Duo.poly(q, [[a[0], a[1] - u * 0.7], [b[0], b[1] - v * 0.7], [b[0], b[1] + v * 0.35], [a[0], a[1] + u * 0.35]], c); } for (let i = 0; i < 46; i++) { const d = i * 0.009, b = w0(T - d), h = hash2(i, Math.floor(T * 30), 981); if (T - d < t1) break; Duo.rect(q, b[0] + (h - 0.5) * 30 * d * 6, b[1] - 40 * hash2(i, Math.floor(T * 30), 982) * Math.min(1, d * 6), i < 16 ? 4 : 2, i < 16 ? 3 : 2, i % 3 ? '#8cc6e0' : '#f0fcff'); } }
  sprDraw(q, v.st, a.x, a.y - (a.up || 0), { flip: !!a.flip, roll: rl + lean, piv: v.p && v.p.roll ? v.p.piv : 1, rimL: 0.85, rimR: 0.7 });
}
// snow in the air: it falls while it all goes up, and then it stops, every flake where it is, and only the camera goes on
function rzStillSnow(q, T, S, C) {
  const slow = T < RT.hang - 0.2 ? T : RT.hang - 0.2 + 0.09 * (1 - Math.exp(-(T - RT.hang + 0.2) * 9)), t = T < RT.stab ? slow : slow + (T - RT.stab) * 0.6, k = rzS(RT.page + 0.3, RT.page + 1.2, T);
  for (let i = 0; i < 130; i++) { if (hash2(i, 1, 991) > k) continue; const a = hash2(i, 2, 991) * TAU, r = 60 + 330 * Math.sqrt(hash2(i, 3, 991)), z = hash2(i, 5, 991), y = 330 - ((hash2(i, 4, 991) * 340 + t * (46 + 50 * z)) % 340), blow = T > RT.stab ? 190 * (1 - Math.exp(-(T - RT.stab) * 5)) * Math.exp(-y / 200) : 0, p = rzAt(C, Math.sin(a) * (r + blow), y, Math.cos(a) * (r + blow)); if (p[0] < -6 || p[0] > AW + 6 || p[1] < 0 || p[1] > AH) continue; rzFlake(q, p[0], p[1], p[2] * (0.5 + 2.1 * z), p[3] > 60 ? '#eefcff' : p[3] > -120 ? '#a2d6ea' : '#4a8cc0'); }
}
// The one crack: from the foot of it, over the ice, off the edge of the picture
const RZ_SEAM = Array.from({ length: 46 }, (_, i) => { const u = i / 45; return [150 + 860 * u, (hash2(i, 1, 995) - 0.5) * 30 * Math.min(1, u * 6) + 30 * Math.sin(u * 5), i % 2 ? 1 : 0.6]; });
function rzSeam(g, C, T, S) {
  const k = rzE(RT.click + 0.04, RT.high - 0.04, T) ** 1.5, m = S.mem, A = 1.36 - C.a, sa = Math.sin(A), ca = Math.cos(A), P = [], n = 45 * k; for (let i = 0; i <= n; i++) { const e = RZ_SEAM[i], r = e[0] * m.sz, p = rzAt(C, sa * r + ca * e[1], 0, ca * r - sa * e[1]); P.push([p[0], p[1], p[2], e[2]]); } if (P.length < 2) return;
  if (k < 1) { const e = P[P.length - 1]; for (let i = 0; i < 12; i++) { const h = hash2(i, Math.floor(T * 24), 996), a = -0.3 - 2.4 * hash2(i, Math.floor(T * 24), 997), r = (4 + 26 * h) * e[2]; Duo.rect(g, e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r * 0.8, h > 0.6 ? 2 : 1, 2, i % 3 ? '#8cc6e0' : '#f0fcff'); } }
  // light on the ice each side of it, then the black lip, the blue, and the white in the middle
  for (const [w, c] of [[34, '#0f2350'], [20, '#163c78'], [10, '#1f5fa0'], [5, '#040816'], [3.4, '#4cb4d8'], [1.6, '#f0fcff']]) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], f = w > 5 ? Math.min(1, (P.length - i) / 5) : 1, ya = w * 0.3 * a[2] * f * (w > 5 ? 1 : a[3]), yb = w * 0.3 * b[2] * f * (w > 5 ? 1 : b[3]), xa = w * a[2] * f * 0.5, xb = w * b[2] * f * 0.5; Duo.poly(g, [[a[0] - xa, a[1]], [a[0], a[1] - ya - 0.5], [b[0], b[1] - yb - 0.5], [b[0] + xb, b[1]], [b[0], b[1] + yb + 0.5], [a[0], a[1] + ya + 0.5]], c); }
}
// The bud goes off: blades of ice out of the one point, in every direction, as wide as the sky. They stop, and then they come apart and go past us
const RZ_NOVA = Array.from({ length: 76 }, (_, i) => { const y = 1 - (i + 0.5) / 76 * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, h = hash2(i, 1, 801); return { d: [Math.sin(a) * r, y, Math.cos(a) * r], L: 190 + 330 * h ** 1.2 + (i % 5 === 0 ? 210 : 0), w: 30 + 30 * hash2(i, 2, 801), r: hash2(i, 3, 801) * TAU, i, sp: (hash2(i, 4, 801) - 0.5) * 5, v: 260 + 620 * hash2(i, 5, 801) }; });
const RZ_HOLD = 0.34;
function rzBlade(b, e, cy, cz) {
  const g = 1 - (1 - Math.min(1, e / 0.13)) ** 3, f = Math.max(0, e - RZ_HOLD), cp = RZ.cp, sp = RZ.sp, [dx, dy, dz] = b.d, to = Math.max(0, dz * cp + dy * sp), L = b.L * g * (1 + 0.07 * Math.min(1, e / RZ_HOLD)) * (1 - 0.45 * to * to), o = f > 0 ? (b.v + 120) * (f + 5.5 * f * f) : 0, w = b.w * (0.4 + 0.6 * g), h = Math.hypot(dx, dy) || 1, ax = dy / h, ay = -dx / h, bx = -dz * ay, by = dz * ax, bz = dx * ay - dy * ax, c = Math.cos(b.r), k = Math.sin(b.r), sx = ax * c + bx * k, sy = ay * c + by * k, sz = bz * k, nx = dy * sz - dz * sy, ny = dz * sx - dx * sz, nz = dx * sy - dy * sx;
  // (once it's loose it turns end over end about its own middle)
  const t = f * b.sp, ct = Math.cos(t), st = Math.sin(t), Ex = dx * ct + nx * st, Ey = dy * ct + ny * st, Ez = dz * ct + nz * st, r = 6 + o + L * 0.5, near = 0.82 * o * to, mx = dx * r, my = cy + dy * r - 160 * f * f - near * sp, mz = cz + dz * r - near * cp; // (the ones coming our way go out past the sides of the picture, not into our faces) if (mz * cp + (my - RZ.h) * sp > RZ.C.d - lerp(110, 360, rzE(0.22, 0.5, f))) return;
  if (to > 0.68) return; const P = []; for (let i = 0; i <= 7; i++) { const u = i / 7, q = w * (u < 0.42 ? 0.2 + 0.8 * Math.sin(u / 0.42 * Math.PI / 2) : Math.max(0.03, 1 - ((u - 0.42) / 0.58) ** 1.5)), v = (u - 0.5) * L; P.push([mx + Ex * v, my + Ey * v, mz + Ez * v, sx * q, sy * q, sz * q]); } rzBand(P, w * 0.42, { jag: 0.17, k: b.i % 3 === 0 ? 1 : 0, seed: 100 + b.i, add: b.i & 1 ? 0.16 : 0.07, gl: 0.6 * Math.max(0.3, 1 - f * 1.3) });
}
function rzNova(T) { const e = T - RT.burst; if (e < 0) return; for (const b of RZ_NOVA) rzBlade(b, e, 40, 0); }
// ---------------------------------------------------------------- the far shot
// one of the two of them very small, in their own colours: a pose drawn down to size once
function rzSmall(q, v, pose, x, y, sc, flip) {
  const st = Duo.poseSt(v, pose), k = 'rz' + sc; let e = st[k]; if (!e) { const w = Math.ceil(st.w * sc * (st.sc || 1)) + 2, h = Math.ceil(st.h * sc * (st.sc || 1)) + 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(st.c, 0, 0, st.w, st.h, 1, 1, w - 2, h - 2); const im = g.getImageData(0, 0, w, h), D = new Uint32Array(im.data.buffer), A = new Uint8Array(w * h); for (let i = 0; i < D.length; i++) { A[i] = D[i] >>> 24 > 90 ? 1 : 0; D[i] = A[i] ? (D[i] | 0xff000000) >>> 0 : 0; } for (let i = 0; i < D.length; i++) if (!A[i] && (A[i - 1] || A[i + 1] || A[i - w] || A[i + w])) D[i] = 0xff170804; g.putImageData(im, 0, 0); e = st[k] = { c, ox: st.ox * sc - 1, oy: st.oy * sc - 1 }; }
  q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.drawImage(e.c, Math.round(e.ox), Math.round(e.oy)); q.restore();
}
// the ink: the rose cut in lines, and the crack going out through every petal of it
const RZ_CUT = ['#221650', '#38277c', '#5656c0', '#b6baf6', '#f0f2ff'];
const RZ_INK = [['#0a1440', '#0a1440', '#0a1440', '#0a1440', '#5a62cc', '#5a62cc', '#0a1440', '#eaf6fc'], ['#eaf6fc', '#0a1440', '#0a1440', '#0a1440', '#0a1440', '#5a62cc', '#5a62cc', '#eaf6fc'], ['#0a1440', '#0a1440', '#0a1440', '#5a62cc', '#5a62cc', '#eaf6fc', '#eaf6fc', '#eaf6fc']];
function rzInk(q, k, S) { const f = k * STEP + RT.stab + 0.14, R = Duo.ramp(RZ_INK[k]); RZ.show(q, 'ink' + k, 0, 1, [-8, -8, AW + 8, AH + 8], () => rzWhole(f, rzRoseCam(RT.stab + 0.02, S), S), { R: [R, R, R], wide: 2 }); }

// ---------------------------------------------------------------- the camera's moves over the pictures, and the rest of what happens when
const RZ_SHOTS = (() => {
  const at = (w, T) => S => Duo.at(S, w, T), him = (A, T) => Duo.at(A.S, 'partner', T), her = (A, T) => Duo.at(A.S, 'actor', T), ox = A => A.S.mem.ox, c = clamp;
  return [
    [RT.out, A => [ox(A) - 88, 206], 1.22, 0], [4.3, A => [ox(A) - 76, 210], 1.4, 0.45], [4.84, A => [A.S.mem.on(0, 5)[0] - 34, 226], 1.95, 0.2, -0.02], [5.12, A => [ox(A) + 6, 226], 1.86, 0.26, 0.02], [RT.cut[0] - 0.14, (A, T) => [him(A, T).x + 14, 227], 2.15, 0.16, 0.05], [5.98, (A, T) => [c(him(A, T).x - 34, ox(A) - 40, 500), 220], 1.72, 0.3],
    [RT.swing, (A, T) => [lerp(ox(A), him(A, T).x, 0.8), 229], 2.0, 0.24, 0.04], [RT.ridge[1] - 0.14, (A, T) => [lerp(ox(A), him(A, T).x, 0.7), 218], 1.72, 0.2, -0.02], [RT.ridge[2] - 0.16, A => [A.S.mem.on(0, RT.ridge[2])[0] + 12, 196], 1.44, 0.18, -0.05], [RT.ridge[2] + 0.16, A => [A.S.mem.on(0, RT.ridge[2])[0] - 4, 200], 1.6, 0.4], [RT.lift - 0.04, A => [ox(A) - 138, 205], 1.95, 0.22], [RT.lance[0] - 0.16, A => [ox(A) - 40, 203], 1.46, 0.14, 0.03], [RT.lance[1] - 0.1, A => [ox(A) - 48, 210], 1.6, 0.12], [RT.lance[2] - 0.12, A => [A.S.mem.on(0, 9.2)[0] - 34, 214], 1.92, 0.1, 0.04], [RT.toss - 0.02, (A, T) => [c(lerp(ox(A) + 6, (her(A, T).x + him(A, T).x) / 2, 0.5), 278, 440), 180], 1.18, 0.2], [RT.land - 0.05, A => [ox(A) + 116, 218], 1.92, 0.09, 0.04], [RT.land + 0.16, A => [ox(A) + 50, 208], 1.45, 0.24], [RT.race[0] - 0.12, (A, T) => [c(him(A, T).x, ox(A) - 110, ox(A) + 130), 222], 1.85, 0.14, -0.03], [RT.cross - 0.16, A => [ox(A), 226], 1.55, 0.18, 0.05],
    [RT.top, (A, T) => { const h = rzHead(A.S, T, 1); return [c(h[0] - 30, 170, 470), c(h[1] - 10, 100, 260)]; }, 2, 0], [RT.back - 0.16, () => [320, 182], 1.08, 0.5], [RT.meet + 0.06, () => [320, 184], 1.16, 0.34, 0.02],
    [RT.page, () => [320, 214], 1.5, 0], [RT.page + 0.06, (A, T) => [320 + 40 * rzS(RT.page + 0.06, RT.page + 0.32, T) * clamp((him(A, Math.max(T, RT.laps[0] + 0.01)).x - 320) / 200, -1, 1), 204], 1.13, 0.28], [RT.laps[1], () => [320, 192], 1.12, 0.6], [RT.laps[3], () => [320, 184], 1.02, 0.7], [RT.laps[5], () => [320, 178], 1.04, 0.3], [RT.hang - 0.3, (A, T) => { const h = him(A, T); return [320, c(h.y - (h.up || 0) - 48 + 50, 108, 200)]; }, 1.9, 0.5, 0.05], [RT.dive - 0.02, () => [320, 196], 1.12, 0.24],
    [RT.stab + 0.06, () => [320, 206], 1.2, 0.1], [RT.stab + 0.4, () => [320, 214], 1.34, 0.7, 0.03], [RT.click - 0.02, () => [330, 226], 1.24, 0.1], [RT.click + 0.1, () => [324, 216], 1.1, 0.4],
    [RT.high, () => [320, 186], 1.06, 0], [RT.open, () => [320, 186], 1.12, 0.2], [RT.open + 0.5, () => [320, 182], 1.0, 0.9], [RT.full, () => [320, 180], 1.06, 1.0, 0.03], [RT.ride, () => [336, 190], 1.6, 0], [RT.ride + 0.1, () => [324, 186], 1.14, 0.6], [RT.ride + 0.78, () => [330, 204], 1.32, 0.4], [RT.slam - 0.05, () => [336, 192], 1.12, 0.2, 0.03], [RT.slam + 0.3, () => [318, 200], 1.26, 0.34], [RT.alone, () => [320, 206], 1.34, 0], [RT.alone + 0.2, () => [318, 200], 1.22, 0.5], [RT.burst - 0.02, () => [320, 180], 1.0, 0.16], [RT.after - 0.3, () => [318, 182], 1.0, 0.5], [RT.after + 0.5, () => [308, 200], 1.2, 1.3, 0.02],
  ];
})();
const RZ_POSE = { actor: [], partner: [] }, RZ_INKS = [], RZ_SHAKE = [], RZ_PUNCH = [], RZ_SND = [], RZ_PREP = [], rzInkAhead = () => {};
// ---------------------------------------------------------------- the real one, miles wide
// The whole sea in plates, five rounds of them, out from the small one: how many, how far out they hang, how long, how far up they come (degrees), half their width.
// What's a mile here is a step there: the small rose is thirteen across in this
const RZ_SEA = [{ n: 6, rb: 16, L: 100, f: 82, w: 36 }, { n: 7, rb: 34, L: 136, f: 75, w: 54 }, { n: 8, rb: 60, L: 158, f: 66, w: 70 }, { n: 10, rb: 95, L: 156, f: 56, w: 73 }, { n: 11, rb: 138, L: 152, f: 43, w: 84 }], RZ_TINY = 0.05;
const RZ_FIELD = []; RZ_SEA.forEach((R, r) => { for (let i = 0; i < R.n; i++) RZ_FIELD.push({ r, i, id: RZ_FIELD.length, R, a: (i + 0.5 * (r & 1) + 0.24 * (hash2(i, r, 1101) - 0.5)) / R.n * TAU + r * 0.37, L: R.L * (0.94 + 0.12 * hash2(i, r, 1102)), w: R.w * (0.94 + 0.12 * hash2(i, r, 1103)), f: (R.f + 7 * (hash2(i, r, 1104) - 0.5)) * D2R, tip: (hash2(i, r, 1105) - 0.5) * 0.36, h: hash2(i, r, 1106) }); });
// how wide it is at v of the way out, on the side sd (-1, 1): broken straight, corner to corner
const RZ_PRO = [0.6, 0.84, 1, 0.99, 0.74, 0.2]; function rzWide(p, v, sd) { const x = clamp(v, 0, 1) * 5, i = Math.min(4, Math.floor(x)), g = n => RZ_PRO[n] * (n ? 1 + 0.16 * (hash2(p.id * 2 + (sd > 0 ? 1 : 0), n, 1107) - 0.5) : 1), f = x - i; return p.w * lerp(g(i), g(i + 1), f); }
// where all of them lie on the flat ice: for every spot whose it is, how far out along it, how near a crack, light or dark
const RZ_MW = 512, RZ_MR = 312; let rzMapD = null;
function rzMap(r) {
  const n = RZ_MW, M = rzMapD || (rzMapD = { id: new Uint8Array(n * n), v: new Uint8Array(n * n), e: new Uint8Array(n * n), s: new Int8Array(n * n) }), q = n / 2 / RZ_MR;
  if (r >= 0) { for (const p of RZ_FIELD) { if (p.r !== r) continue; const sa = Math.sin(p.a), ca = Math.cos(p.a), cx = sa * (p.R.rb + p.L / 2), cz = ca * (p.R.rb + p.L / 2), H = Math.hypot(p.L / 2, p.w) * 1.1; for (let j = Math.max(0, Math.floor((cz - H) * q + n / 2)); j < Math.min(n, (cz + H) * q + n / 2); j++) for (let i = Math.max(0, Math.floor((cx - H) * q + n / 2)); i < Math.min(n, (cx + H) * q + n / 2); i++) { const x = (i - n / 2) / q, z = (j - n / 2) / q, t = x * ca - z * sa, v = (x * sa + z * ca - p.R.rb + 6) / (p.L + 6); if (v < 0 || v > 1) continue; const W = rzWide(p, v - p.tip * 0.12 * t / p.w * v, t); if (Math.abs(t) > W) continue; const o = j * n + i, u = t / W; M.id[o] = p.id + 1; M.v[o] = v * 255; M.s[o] = 127 * clamp(0.3 * (u > 0 ? -0.6 : 0.6) + 0.5 * (v - 0.55) + 0.25 * (p.h - 0.5), -1, 1); } } return; }
  rzNear(M);
}
// how near a line every spot of a map is
function rzNear(M) {
  const n = RZ_MW, A = new Uint8Array(n * n); for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i, k = M.id[o]; if ((k || M.id[o + 1] || M.id[o + n]) && (M.id[o + 1] !== k || M.id[o + n] !== k)) A[o] = 6; }
  for (let s = 5; s > 0; s--) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i; if (!A[o] && (A[o - 1] === s + 1 || A[o + 1] === s + 1 || A[o - n] === s + 1 || A[o + n] === s + 1)) A[o] = s; } M.e.set(A);
}
// ice from high up: plates of it with cracks between them, and snow lying (256 across, and it goes round); and the wet side of it, in streaks
let rzTexI = null, rzTexT = null, rzTexU = null;
function rzTexs(k) {
  if (k === 0) { const n = 256, D = rzTexI = new Float32Array(n * n), P = Array.from({ length: 46 }, (_, i) => [hash2(i, 1, 1111) * n, hash2(i, 2, 1111) * n, hash2(i, 3, 1111)]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 1e9, b = 1e9, c = 0; const X = x + 7 * (Duo.nz(x * 0.125, y * 0.125) - 0.5), Y = y + 7 * (Duo.nz(x * 0.125 + 20, y * 0.125) - 0.5); for (const p of P) { let dx = Math.abs(X - p[0]), dy = Math.abs(Y - p[1]); if (dx > 128) dx = 256 - dx; if (dy > 128) dy = 256 - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; c = p[2]; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a), s = Duo.nz(x * 0.25, y * 0.25) * 0.6 + Duo.nz(x * 0.5, y * 0.5) * 0.4; D[y * n + x] = (c - 0.5) * 0.34 + (s - 0.5) * 0.5 + (e < 1.3 ? -0.34 : e < 2.8 ? 0.2 : 0); } }
  if (k === 1) { const n = 128, D = rzTexT = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * 2 & 255) * 256 + (x * 2 & 255); D[y * n + x] = rzTexI[o] * 0.8 + (Duo.nz(x * 0.5, y * 0.25) > 0.6 ? 0.12 : 0); } }
  if (k === 2) { const n = 128, D = rzTexU = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = Duo.nz(x * 0.5, y * 0.125 * 0.5), f = Duo.nz(x, y * 0.125 + 9), b = Duo.nz(x * 0.125, y * 0.5 + 3); D[y * n + x] = (s - 0.5) * 0.5 + (f > 0.7 ? 0.2 : 0) + (b > 0.66 ? -0.16 : 0); } }
}
// one face of a plate: three corners of S (5, 6: where on the picture of ice; 7: how high over the water). t: its light, k: whose colour, tx the ice on it, am how much of it,
// gl: the light that comes up at it out of the water, up to H high. Nothing of it below the water
// mix: spot by spot, part of it (mix.m, 0 .. 1) in another colour and light: a plate going over from the one it had lying flat to the one it has standing
RZ.slab = function (S, a, b, c, t, k, tx, am, gl, H, wl, fo = 1.6, mix = null) {
  const W = this.W, A = a * 8, B = b * 8, C = c * 8, ax = S[A], ay = S[A + 1], bx = S[B], by = S[B + 1], cx = S[C], cy = S[C + 1], det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (det > -0.25 && det < 0.25) return;
  const yA = Math.max(this.y0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yB = Math.min(this.y1 - 1, Math.floor(Math.max(ay, by, cy) - 0.5)); if (yB < yA) return; const i = 1 / det, x1 = (bx - ax) * i, y1 = (by - ay) * i, x2 = (cx - ax) * i, y2 = (cy - ay) * i, g = n => { const o = S[A + n], q = S[B + n] - o, r = S[C + n] - o; return [o, q * y2 - r * y1, r * x1 - q * x2]; };
  const [z0, zx, zy] = g(2), [u0, ux, uy] = g(5), [v0, vx, vy] = g(6), [h0, hx, hy] = g(7), V = this.V, Z = this.Z, AA = this.A, K = this.K, X0 = this.x0, X1 = this.x1 - 1, hi = 1 / H;
  for (let y = yA; y <= yB; y++) {
    const Y = y + 0.5; let l = 1e9, r = -1e9, x; if ((ay <= Y) !== (by <= Y)) { x = ax + (Y - ay) / (by - ay) * (bx - ax); if (x < l) l = x; if (x > r) r = x; } if ((by <= Y) !== (cy <= Y)) { x = bx + (Y - by) / (cy - by) * (cx - bx); if (x < l) l = x; if (x > r) r = x; } if ((cy <= Y) !== (ay <= Y)) { x = cx + (Y - cy) / (ay - cy) * (ax - cx); if (x < l) l = x; if (x > r) r = x; }
    let xA = Math.ceil(l - 0.5), xB = Math.floor(r - 0.5); if (xA < X0) xA = X0; if (xB > X1) xB = X1; if (xB < xA) continue; const dx = xA + 0.5 - ax, dy = Y - ay; let z = z0 + dx * zx + dy * zy, u = u0 + dx * ux + dy * uy, v = v0 + dx * vx + dy * vy, h = h0 + dx * hx + dy * hy, o = y * W + xA; const e = y * W + xB;
    for (; o <= e; o++, z += zx, u += ux, v += vx, h += hx) { if (z < Z[o] || h < wl) continue; const f = 1 - h * hi, mx = mix && bayer(o - y * W, y) < mix.m; V[o] = h < wl + fo ? 0.86 : (mx ? mix.t : t) + (mx ? mix.tx : tx)[((v & 127) << 7) | (u & 127)] * am + (f > 0 ? (mx ? mix.gl : gl) * f * f : 0); Z[o] = z; K[o] = mx ? mix.k : k; AA[o] = 1; }
  }
};
// How each plate stands at T: up: 0 flat .. 1 all the way up, sink: how far it has gone under
const rzUpAt = p => RT.open + 0.04 + p.r * 0.27 + 0.16 * hash2(p.id, 1, 1121), rzDownAt = p => RT.fall + (4 - p.r) * 0.27 + 0.14 * hash2(p.id, 2, 1121), RZ_DROP = 0.46;
function rzStand(p, T) { const a = rzE(rzUpAt(p), rzUpAt(p) + 1.25, T), d = T - rzDownAt(p), b = d > 0 ? Math.min(1, d / RZ_DROP) : 0, e = d - RZ_DROP; return { up: rzFling(a) * (1 - b ** 2.2) - (e > 0 ? 0.05 * Math.min(1, e * 6) : 0) + (a > 0.9 && b <= 0 ? 0.012 * Math.sin(T * 2.2 + p.id) : 0), sink: e > 0 ? 90 * e * e + 14 * e : 0 }; }
// one plate, solid: snow and cracks on the face of it that was the top, the other wet and lit from below, and as thick as a cliff
const RZ_PU = 4, RZ_PV = 7;
function rzPlate(p, s, T) {
  const S = RZ.Q, sa = Math.sin(p.a), ca = Math.cos(p.a), nu = RZ_PU + 1, B = nu * (RZ_PV + 1); let r = p.R.rb, y = 1.4 - s.sink; const tn = p.id * 37, k = s.up;
  for (let j = 0; j <= RZ_PV; j++) { const v = j / RZ_PV, e = p.f * k * (1.2 - 0.62 * v * v * (p.r < 2 ? 0.6 : 1)); if (j) { r += Math.cos(e) * p.L / RZ_PV; y += Math.sin(e) * p.L / RZ_PV; } const nr = -Math.sin(e), ny = Math.cos(e), th = lerp(11, 5.5, v) * (0.8 + 0.1 * p.r), cu = Math.min(1.3, Math.max(0, k)) * 0.85 / (2 * Math.max(46, r)); for (let i = 0; i < nu; i++) { const u = i / RZ_PU * 2 - 1, x = u * rzWide(p, v, u), c = x * x * cu, R = r + nr * c - Math.abs(u) * (j === RZ_PV ? 0 : 0), Y = y + ny * c + (j === RZ_PV ? 6 * p.tip * u : 0), X = x; for (let b = 0; b < 2; b++) { const o = b * B + j * nu + i, rr = R - nr * th * b, yy = Y - ny * th * b; RZ.put(S, o, rr * sa + X * ca, yy, rr * ca - X * sa); S[o * 8 + 5] = x * 0.9 + tn; S[o * 8 + 6] = v * p.L * 0.9 + p.id * 53 - (b ? T * 30 : 0); S[o * 8 + 7] = yy; } } }
  const g = (T < RT.fall ? 1 : 1 - 0.35 * rzS(RT.fall, RT.ride, T)) * rzS(0, 0.25, k), uk = (p.id * 7 + p.r) % 5 < 2 ? 1 : 2, dk = lerp(0.7, 1, rzS(0.02, 0.4, k)) * (T > RT.fall ? lerp(0.6, 1, clamp(k, 0, 1)) : 1), hot = 0.55 * (1 - rzS(0.02, 0.3, k)), F = (a, b, c, t0, kk, tx, am, gl, H, li, mx) => { RZ.light(S, a, b, c, 0.8); if (!RZ.out) return; if (mx) mx.t = (mx.flat ? 0.26 + 0.12 * (1 - (a % B) / B) : t0 + RZ.lt * li) + (mx.flat ? t0 - 0.06 : 0); RZ.slab(S, a, b, c, t0 + RZ.lt * li, kk, tx, am, gl, H, -0.4, k > 0.12 ? 1.8 : 0, mx); };
  // it comes up in the colour it had lying there, and that goes out of it as it tilts; the light that's let out in the middle then lies on the inside of the inner ones
  const m0 = T < RT.fall ? 1 - rzS(0.05, 0.42, k) : 0, m1 = p.r < 2 ? rzS(0.42, 0.74, k) * (1 - rzS(RT.fall + 0.9, RT.fall + 1.3, T)) : 0, mix = m0 > 0.02 ? { k: uk, m: m0, t: 0, tx: rzTexT, gl: 0.3 * g, flat: true } : m1 > 0.02 ? { k: 3 - uk, m: m1, t: 0, tx: rzTexU, gl: 0.7 * g } : null, tx = rzTexT, H = 92 + 60 * m1;
  for (let j = 0; j < RZ_PV; j++) for (let i = 0; i < RZ_PU; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1, n = (hash2(p.id * 40 + j * 5 + i, 1, 1122) - 0.5) * 0.07; F(a, c, b, 0.06 + n, 0, tx, 0.3 * dk, 0.3 * g, H, 0.8 * dk, mix); F(b, c, d, 0.06 - n, 0, tx, 0.3 * dk, 0.3 * g, H, 0.8 * dk, mix); const A = a + B, D = d + B; F(A, b + B, c + B, 0.17 + n, uk, rzTexU, 0.34, 0.6 * g, 118, 0.42); F(b + B, D, c + B, 0.17 - n, uk, rzTexU, 0.34, 0.6 * g, 118, 0.42); }
  const E = (a, b) => { F(a, a + B, b, 0.34 + hot, 0, rzTexU, 0.3, 0.3 * g, 60, 0.6); F(b, a + B, b + B, 0.3 + hot, 0, rzTexU, 0.3, 0.3 * g, 60, 0.6); }; for (let j = 0; j < RZ_PV; j++) { E(j * nu, (j + 1) * nu); E((j + 1) * nu + RZ_PU, j * nu + RZ_PU); } for (let i = 0; i < RZ_PU; i++) { E(RZ_PV * nu + i, RZ_PV * nu + i + 1); RZ.line(S, RZ_PV * nu + i, RZ_PV * nu + i + 1, 1, 0.92, 0, 2); }
}
// The flat of it, spot by spot: ice with the drawing in it, or black water with the light coming up. o: rev[] how far each plate's crack has run, gone[] whether that round is
// up and off the water, wet: how far out it's water whatever was there, glow
const RZ_FLR = ['#060a1c', '#091532', '#0f244c', '#173a6c', '#24568e', '#3c7cac', '#64a4c8'], RZ_CRK = ['#0a2450', '#103c70', '#1b5f90', '#3a8cb6', '#96d6ea', '#f4feff'], RZ_WET = ['#02040c', '#040a18', '#071426', '#0a2438'], RZ_WGR = ['#0a3440', '#12605c', '#2a9c80', '#7ce0b4'], RZ_WVI = ['#1c1854', '#38308c', '#6058c8', '#a8a4f0'];
let rzFlS = null; function rzFloor(g, C, T, o) {
  const s = rzFlS || (rzFlS = RZ.sheet()), W = RZ.W, H = RZ.H, D = s.D, F = Duo.ramp(RZ_FLR), K = Duo.ramp(RZ_CRK), We = Duo.ramp(RZ_WET), Gr = Duo.ramp(RZ_WGR), Vi = Duo.ramp(RZ_WVI), cp = Math.cos(C.p), sp = Math.sin(C.p), ca = Math.cos(C.a || 0), sa = Math.sin(C.a || 0), h = -(C.h || 0), zd = C.z * C.d, hy = C.y - zd * Math.tan(C.p), y0 = Math.max(0, Math.ceil(hy) + 8), M = o.map || rzMapD, n = RZ_MW, mq = n / 2 / (o.mr || RZ_MR), TX = rzTexI, wr = T * 14; D.fill(0, 0, y0 * W);
  for (let y = y0; y < H; y++) {
    const q = (C.y + 8 - y) / zd, Z = (q * (C.d - h * sp) - h * cp) / (q * cp - sp), sc = zd / Math.max(20, C.d - Z * cp - h * sp), fog = clamp(1 - (y - 8 - hy) / 130, 0, 1), l = Math.log2(sc), k = Math.floor(l), f = l - k, F0 = 2 ** k, F1 = F0 * 2, am = clamp(sc * 1.1, 0.25, 1) * (1 - fog * 0.7), base = 0.3 + 0.24 * fog * fog, X = (-8 - C.x) / sc, dX = 1 / sc; let x = X * ca - Z * sa, z = X * sa + Z * ca; const dx = dX * ca, dz = dX * sa; let p = y * W;
    for (let i = 0; i < W; i++, p++, x += dx, z += dz) {
      const mi = (x * mq + 256) | 0, mj = (z * mq + 256) | 0, r2 = x * x + z * z; let id = 0, m = 0; if (mi > 0 && mj > 0 && mi < n && mj < n) { m = mj * n + mi; id = M.id[m]; } const by = (bayer(i, y) - 0.5) * 0.6;
      if (id && o.gone[id] || r2 < o.wet * o.wet) { const rp = TX[(((z * 1.7 + wr) & 255) << 8) | ((x * 0.8 + wr * 0.4) & 255)] + TX[(((z * 3.1 - wr) & 255) << 8) | ((x * 1.3) & 255)], w = o.glow * Math.max(0, 1 - Math.sqrt(r2) / 330) + rp * 0.5; if (w > 0.62) { const R = TX[(((z * 0.35 + 40) & 255) << 8) | ((x * 0.35) & 255)] > 0 ? Gr : Vi, c = (w - 0.62) * 7 + by; D[p] = R[c < 0 ? 0 : c > 3 ? 3 : c | 0]; } else { const c = (0.3 + rp * 0.6 + w * 0.6) * 4 + by; D[p] = We[c < 0 ? 0 : c > 3 ? 3 : c | 0]; } continue; }
      let t = base + am * (TX[((z * F0 & 255) << 8) | (x * F0 & 255)] * (1 - f) + TX[((z * F1 & 255) << 8) | (x * F1 & 255)] * f);
      if (o.heart && r2 < o.heart) t += 0.2 + 0.1 * am * TX[((z * 2 & 255) << 8) | (x * 2 & 255)];
      if (id) { const rv = o.rev[id]; if (rv > 0) { const v = M.v[m] / 255, on = rv * 1.25 - v; if (on > 0) { t += M.s[m] / 127 * (o.sh || 0.42) * Math.min(1, on * 4); const e = M.e[m]; if (e) { const hot = on < 0.22 ? 1.35 : 1, c = (e / 6 * 5 - 1.2) * hot + o.heat + by; if (c >= 0) { D[p] = K[c > 5 ? 5 : c | 0]; continue; } } if (o.under > 0) { const L = o.lit[id]; if (L > 0) { const w = TX[(((z * 0.8 - wr * 0.5) & 255) << 8) | ((x * 0.8 + wr * 0.3) & 255)], c = L * (0.9 + 1.5 * (1 - v) + 0.24 * e + 1.3 * w + 1.1 * M.s[m] / 127) - 0.35 + by; if (c >= 0) { D[p] = (rzUk[id] ? Vi : Gr)[c > 3 ? 3 : c | 0]; continue; } } } } } }
      const c = t * 7 + by; D[p] = F[c < 0 ? 0 : c > 6 ? 6 : c | 0];
    }
  }
  s.g.putImageData(s.im, 0, 0, 0, y0, W, H - y0); g.drawImage(s.c, 0, y0, W, H - y0, -8, y0 - 8, W, H - y0); return hy;
}
const rzFs = { rev: new Float32Array(64), lit: new Float32Array(64), gone: new Uint8Array(64), heat: 0, wet: 0, glow: 0, under: 1 }, rzUk = Uint8Array.from({ length: 64 }, (_, n) => { const p = RZ_FIELD[n - 1]; return p && (p.id * 7 + p.r) % 5 < 2 ? 1 : 0; });          // (lit: the light let in under each plate once it's drawn; whose colour)
function rzState(T) { const o = rzFs; for (const p of RZ_FIELD) { const t0 = RT.ring[p.r] + 0.2 * Math.abs(rzWrap(p.a - 1.05)) / Math.PI; o.rev[p.id + 1] = rzE(t0, t0 + 0.3, T); o.lit[p.id + 1] = (0.62 + 0.12 * Math.sin(T * 5 + p.id)) * rzS(t0 + 0.2, t0 + 0.62, T) + 0.5 * rzS(RT.open - 0.24, RT.open + 0.05, T); o.gone[p.id + 1] = T > rzUpAt(p) + 0.03 ? 1 : 0; } o.heat = 0.5 * rzS(21.2, RT.open, T) + 0.5 * rzS(RT.open, RT.open + 0.4, T); o.glow = (0.5 + 0.42 * rzS(RT.open, RT.full, T)) * (1 - 0.5 * rzS(RT.fall, RT.ride + 0.5, T)); o.wet = T > RT.fall ? 330 * rzE(RT.fall, RT.fall + 0.01, T) : 0; return o; }
// the camera over it: from right down on the small one, up and up; then down and round to where it stands against the sky
const rzHighW = rzWay([[RT.high, 320, 190, 1.2, 900, 2.5, 0, -1.6], [20.0, 320, 188, 1.2, 900, 0.9, 0, -1.52], [20.3, 320, 186, 1.2, 900, 0.1, 0, -1.44], [21.1, 320, 184, 1.2, 900, -0.56, 0, -1.3], [RT.open, 320, 184, 1.19, 900, -0.62, 0, -1.22], [22.2, 320, 200, 0.98, 860, -0.48, 0, -1.0], [22.9, 320, 226, 0.62, 700, -0.22, 0, -0.62], [23.4, 320, 238, 0.52, 640, -0.08, 0, -0.32], [RT.full, 320, 230, 0.44, 580, 0.0, 0, -0.04], [24.5, 320, 240, 0.32, 545, 0.07, 0, 0.18], [RT.fall + 0.1, 320, 250, 0.25, 530, 0.08, 0, 0.34], [25.4, 320, 252, 0.29, 540, 0.02, 0, 0.5], [RT.ride + 0.05, 320, 246, 0.36, 540, 0.0, 0, 0.7]]);
const rzHighC = T => { const C = rzHighW(T); C.z = Math.exp(C.z); return C; };
// Water thrown up: columns of it, all of them that stand together one solid thing with ragged edges, a light side and a dark. rzPlume puts one into L (k: 0 .. 1 of
// its life), rzFoam draws what has been put there
const RZ_FOAM = ['#0a1a3e', '#143464', '#21558c', '#3a80b0', '#6cb0d0', '#b4deec'];
function rzPlume(L, x, y, h, w, k, seed) {
  if (k <= 0 || k >= 1) return; const up = k < 0.32 ? 1 - (1 - k / 0.32) ** 2.4 : 1 - ((k - 0.32) / 0.68) ** 1.8, H = h * up, thin = 1 - 0.55 * Math.max(0, k - 0.3), n = clamp(Math.ceil(h / w * 1.5), 3, 9); if (H < 2) return; const lean = (hash2(seed, 1, 1132) - 0.5) * 0.5;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = hash2(i, seed, 1133), hd = u > 0.62 ? 1 + 0.5 * (u - 0.62) / 0.38 : 1; L.b.push([x + lean * H * u + (a - 0.5) * w * 0.7 * (0.4 + u + k), y - H * u, w * (0.62 - 0.3 * u) * hd * (0.8 + 0.4 * hash2(i, seed, 1134)) * thin * (k < 0.1 ? 0.5 + 5 * k : 1), i]); }
  for (let i = 0; i < 5; i++) { const s = i / 4 * 2 - 1, r = w * (0.34 + 0.16 * hash2(i, seed, 1139)) * Math.min(1, k * 6) * (1 - 0.7 * k); L.b.push([x + s * w * (0.6 + 1.1 * k), y - r * 0.3, r, 12]); }
  const m = Math.round(9 + w * 0.6); for (let i = 0; i < m; i++) { const a = hash2(i, seed, 1135) - 0.5, d = k * 1.05 - 0.12 * hash2(i, seed, 1136); if (d <= 0) continue; const X = x + lean * H * 0.7 + a * w * (0.9 + 5.5 * d), Y = y - h * (0.8 + 0.8 * hash2(i, seed, 1137)) * 3.7 * d * (1 - d), z = w > 20 && i % 4 === 0 ? 3 : w > 9 && i % 2 ? 2 : 1; if (Y < y) L.d.push([X, Y, z, i]); }
}
const rzFoamL = () => ({ b: [], d: [] });
function rzFoam(q, L, seed = 0, R = RZ_FOAM, fl = 340) { if (L.b.length) Duo.billow(q, L.b, R, { rough: 0.42, seed, light: [-0.55, -0.7, 0.42], line: 1, floor: fl }); for (const [x, y, z, i] of L.d) Duo.rect(q, x, y, z, z + (i & 1), i % 3 ? R[4] : R[5]); }
// the plates' own water: where they tear out, and where they come down
const RZ_PLM = (() => { const L = []; for (const p of RZ_FIELD) { for (let i = 0; i < 2; i++) L.push({ t: rzUpAt(p) + 0.05 + 0.1 * i, r: p.R.rb + p.L * (0.94 - 0.2 * i), a: p.a + (i - 0.5) * 0.34, h: 16 + 12 * p.h, w: 12, d: 0.6, s: p.id * 3 + i }); for (let i = 0; i < 3; i++) L.push({ t: rzDownAt(p) + RZ_DROP - 0.03 + 0.05 * i, r: p.R.rb + p.L * (0.98 - 0.1 * i), a: p.a + (i - 1) * 0.42 * p.w / (p.R.rb + p.L), h: 46 + 44 * hash2(p.id, i, 1141), w: 17 + 7 * p.r * 0.5, d: 1.0, s: 200 + p.id * 3 + i }); } return L; })();
function rzPlumes(q, C, T, side) { const L = []; for (const e of RZ_PLM) { const d = (T - e.t) / e.d; if (d <= 0 || d >= 1) continue; const p = rzAt(C, Math.sin(e.a) * e.r, 0, Math.cos(e.a) * e.r); if ((p[3] > 0 ? 1 : -1) !== side || p[2] <= 0 || p[0] < -60 || p[0] > AW + 60) continue; L.push([p, e, d]); } const O = rzFoamL(); for (const [p, e, d] of L) { const n = O.b.length; rzPlume(O, p[0], p[1], e.h * p[2] * Math.cos(C.p), e.w * p[2], d, e.s); for (let i = n; i < O.b.length; i++) O.b[i][3] += p[3]; } rzFoam(q, O, side + 2, RZ_FOAM, AH + 8); }
// blocks torn off as they come up, turning over in the air
const RZ_BLK = Array.from({ length: 70 }, (_, i) => { const p = RZ_FIELD[Math.floor(hash2(i, 1, 1151) * RZ_FIELD.length)], dn = i % 2; return { t: dn ? rzDownAt(p) + RZ_DROP - 0.04 : rzUpAt(p) + 0.04, a: p.a + (hash2(i, 2, 1151) - 0.5) * 0.7, r: p.R.rb + p.L * (0.6 + 0.4 * hash2(i, 3, 1151)), v: 80 + 90 * hash2(i, 4, 1151), o: (hash2(i, 5, 1151) - 0.3) * 60, s: 3 + 8 * hash2(i, 6, 1151) ** 2, i }; });
function rzBlocks(T) { for (const b of RZ_BLK) { const d = T - b.t; if (d <= 0) continue; let y = b.v * d - 95 * d * d; const d1 = b.v / 95; if (y < -6 && !(b.i & 1)) continue; const r = b.r + b.o * Math.min(d, d1); if (d > d1) { rzShard(Math.sin(b.a) * r, 0.8 + 0.6 * Math.sin(T * 3 + b.i), Math.cos(b.a) * r, b.s, b.i, 1.5, b.i, b.i, { k: 0 }); continue; } rzShard(Math.sin(b.a) * r, y, Math.cos(b.a) * r, b.s, b.i + d * 3, b.i * 2 + d * 4, d * 2, b.i, { k: 0, add: 0.05 }); } }
const RZ_GI = ['#050a1e', '#0b1c46', '#16386e', '#26588e', '#3f7fb0', '#6aa8cc', '#a4d2e6', '#eefaff'], RZ_GV = ['#07061c', '#15114a', '#2a2274', '#443a9c', '#6459c4', '#8f88e4', '#c4c2f8', '#f4f4ff'], RZ_GG = ['#031016', '#06262e', '#0b4448', '#127062', '#22a080', '#58cca0', '#aef0cc', '#f4fff6'];
let rzGR = null; const rzGRamp = () => rzGR || (rzGR = [Duo.ramp(RZ_GI), Duo.ramp(RZ_GV), Duo.ramp(RZ_GG)]);
function rzSeaSky(g, C, T, k = 0.5) { const hy = C.y - C.z * C.d * Math.tan(C.p), cx = 260 + (C.a || 0) * 210; if (hy < -8) return; rzSky(g, hy, cx, T, 78); if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= k; const h = Math.min(330, Math.ceil(hy) + 9); g.drawImage(rzNight(), clamp(Math.round(52 + cx + T * 1.2), 0, 640), 330 - h - 78, 656, h - 6, -8, Math.ceil(hy) - h, 656, h - 6); g.restore(); } }
// the light out of the middle of it, going up like a curtain till it's one with the ones in the sky
function rzBeam(q, C, T) {
  const k = rzS(22.7, 23.7, T) * (1 - rzS(RT.fall + 0.1, RT.fall + 0.7, T)); if (k <= 0) return; const s = C.z, p = rzAt(C, 0, 60, 0), W = Math.round(230 * s), y1 = Math.round(p[1] + 30), y0 = -8, cx = Math.round(p[0]); if (y1 < 10) return;
  Duo.cel(q, 'rzBm', T, 16, cx - W, y0, W * 2, y1 - y0, null, { paint: (g, t) => { const G = RZ_WGR.map(c => Duo.hex(c, 205)), V = RZ_WVI.map(c => Duo.hex(c, 205)); const W2 = W >> 1, H2 = (y1 - y0) >> 1, sm = rzBeam.c || (rzBeam.c = document.createElement('canvas')); if (sm.width < W2 * 2 || sm.height < H2) { sm.width = W2 * 2 + 8; sm.height = H2 + 40; } const sg = sm.getContext('2d'); sg.clearRect(0, 0, sm.width, sm.height); Duo.raster(sg, 0, 0, W2 * 2, H2, (X, Y) => { const x = cx - W2 * 2 + X * 2, y = y0 + Y * 2, u = (x - cx) / W, h = (y1 - y) / (y1 - y0), sw = u + 0.1 * Math.sin(h * 4 + t * 1.3) * (0.4 + h), f = Math.sin(sw * 7 + 1.2 * Math.sin(sw * 5 + t * 0.6)), d = 0.5 + 0.5 / (0.35 + Math.abs(f)), st = 0.7 + 0.4 * Duo.nz(sw * 26 + 32, 3 + t * 0.4), e = Math.max(0, 1 - (Math.abs(u) / (0.45 + 0.55 * h)) ** 2) ** 1.4, v = k * d * st * e * (1 - 0.3 * h) * 1.5; if (v < 0.4 + 0.22 * bayer(X, Y)) return 0; const R = Duo.nz(sw * 7 + 20, 7) + 0.25 * h > 0.62 ? V : G, c = (v - 0.3) * 4.4 + (bayer(X, Y) - 0.5) * 0.7; return R[c < 0 ? 0 : c > 3 ? 3 : c | 0]; }); g.save(); g.imageSmoothingEnabled = false; g.drawImage(sm, 0, 0, W2 * 2, H2, cx - W2 * 2, y0, W2 * 4, H2 * 2); g.restore(); } });
}
// the two of them from out here, small, a white line behind each: hand in hand out from the small one, round and round it while the drawing spreads, onto one of the great petals before
// it goes up, up into the air on the lip of it, and then down the inside of it as it goes over
let rzLeadP = null; const rzLead = () => rzLeadP || (rzLeadP = (() => { const D = rzHighC(RT.ride - 0.4), L = RZ_FIELD.filter(f => f.r === 2).map(f => [rzAt(D, Math.sin(f.a) * 120, 0, Math.cos(f.a) * 120), f]), k = L.filter(a => a[0][3] < 40 && a[0][0] < 330).sort((a, b) => a[0][0] - b[0][0]); return (k[0] || L[0])[1]; })());
const rzOnPlate = (p, T, v, x) => { const s = rzStand(p, T); let r = p.R.rb, y = 1.4 - s.sink, e = 0; for (let j = 1; j <= RZ_PV; j++) { const w = j / RZ_PV, f = clamp((v - w) * RZ_PV + 1, 0, 1); if (f <= 0) break; e = p.f * s.up * (1.2 - 0.62 * w * w * (p.r < 2 ? 0.6 : 1)); r += Math.cos(e) * p.L / RZ_PV * f; y += Math.sin(e) * p.L / RZ_PV * f; } r -= Math.sin(e) * 4; y += Math.cos(e) * 4; const sa = Math.sin(p.a), ca = Math.cos(p.a); return [r * sa + x * ca, y, r * ca - x * sa]; };
function rzSparks(q, C, T, S) {
  const p = rzLead(), t0 = RT.fall + 0.34, tr = rzUpAt(p); if (T < RT.high || T > RT.ride) return;
  // where one of them is at t (sd 1 him, -1 her, a little behind and holding his hand)
  const at = (t, sd) => {
    if (t < RT.open) { const u = clamp((t - RT.high - (sd > 0 ? 0 : 0.05)) / (RT.open - RT.high), 0, 1), r1 = p.R.rb + p.L * 0.97, a = p.a - (1 - u) * TAU * 1.61, r = 17 * (r1 / 17) ** (u ** 0.9) + (sd > 0 ? 0 : -3); return rzAt(C, Math.sin(a) * r, 3, Math.cos(a) * r); }
    const u = clamp((t - t0) / (RT.ride - t0), 0, 1), x = lerp(16 * Math.sin((t - RT.open) * 1.5) + lerp(sd > 0 ? 0 : -50, sd > 0 ? 13 : -13, rzS(RT.open, RT.open + 0.4, t)), sd * (10 + 12 * Math.sin(u * 9 + (sd > 0 ? 0 : 0.6))), Math.min(1, u * 4)), P = rzOnPlate(p, u > 0 ? t : T, u > 0 ? lerp(0.98, 0.1, u ** 1.3) : 0.98, x); return rzAt(C, P[0], P[1], P[2]);
  };
  const sc = T < RT.high + 0.24 ? 0.65 : 0.52, n = T < RT.open ? 15 : 9; for (const sd of [-1, 1]) {
    const H = at(T, sd), Q = Array.from({ length: n }, (_, i) => at(Math.max(RT.high, T - i * 0.026), sd)), b = at(T - 0.04, sd), him = sd > 0, fl = Math.abs(H[0] - b[0]) < 0.4 ? sd > 0 && T > RT.open : H[0] < b[0], w = T < RT.open ? 1.5 : 1.1;
    for (const [m, col] of [[w + 1, '#081430'], [w, '#e6f8fe']]) for (let i = 0; i < n - 1; i++) { const a = Q[i], b = Q[i + 1], z = m * (1 - i / n), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.2) continue; const nx = -(b[1] - a[1]) / l * z, ny = (b[0] - a[0]) / l * z; Duo.poly(q, [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], col); }
    const st = Math.floor(T * 4.5) & 1, up = T > tr - 0.05 && T < tr + 0.55, ps = T < RT.open ? (him ? (st ? 'rzA' : 'rzLow') : st ? 'rzhA' : 'rzhLow') : T > t0 || up ? (him ? 'rzLow' : 'rzhLow') : him ? 'rzWide' : 'rzhLand'; rzSmall(q, View.of(S.a[him ? 'partner' : 'actor']), ps, H[0], H[1] + 3, sc, fl);
  }
}
function rzGiant(q, T, S) {
  const C = rzHighC(rzQ(T));
  Duo.cel(q, 'rzGi', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const c = rzHighC(t + 0.001); rzSeaSky(g, c, t, 0.6); rzFloor(g, c, t, rzState(t)); } });
  if (T < RT.open + 0.3) rzPip(q, C, T, S); if (T < RT.open) rzSparks(q, C, T, S);
  if (T >= RT.open) { rzBeam(q, C, T); rzPlumes(q, C, T, -1); RZ.show(q, 'gia', T, 24, [-8, -8, AW + 8, AH + 8], (t, part) => { const c = rzHighC(t + 0.001); RZ.cam(c); const L = RZ_FIELD.map(p => [Math.cos(p.a + c.a) * (p.R.rb + 60), p]).sort((a, b) => b[0] - a[0]), m = L.length >> 1; for (const [, p] of part == null ? L : part ? L.slice(m) : L.slice(0, m)) { const s = rzStand(p, t); if (s.sink > 30 || t < rzUpAt(p)) continue; rzPlate(p, s, t); } if (!part) rzBlocks(t); }, { split: true, gap: 5, R: rzGRamp() }); rzSparks(q, C, T, S); rzPlumes(q, C, T, 1); }
  if (T > RT.ride - 0.1) (T < RT.ride - 0.05 ? rzSlide : rzTowers)(null, RT.ride);
  // the first crack coming in from the small one, and the snow the camera goes up through
  if (T < RT.open) for (let i = 0; i < 40; i++) { const a = hash2(i, 1, 1161) * TAU, v = 60 + 240 * hash2(i, 2, 1161), e = 1 - rzS(20.2, RT.open, T), d = ((hash2(i, 3, 1161) + (T - RT.high) * 0.9) % 1), r = 330 * (1 - d); rzFlake(q, 320 + Math.cos(a) * r, 184 + Math.sin(a) * r * 0.7, (1 - d) * 3.4 * e, '#a2d6ea'); }
}
const rzA0 = () => -rzFw(RT.cross).a;
// the small one from right above it, painted once and drawn smaller and smaller
function rzPip(q, C, T, S) {
  const E = RZ.S1.pip; if (!E || !E.s) return; const p = rzAt(C, 0, 0, 0), k = C.z / (0.62 / RZ_TINY), w = Math.round(656 * k), h = Math.round(376 * k); if (w < 6) { Duo.rect(q, p[0] - 2, p[1] - 1, 4, 3, '#a8ecf8'); return; } q.save(); q.imageSmoothingEnabled = k < 0.9; q.imageSmoothingQuality = 'high'; q.drawImage(E.s.c, Math.round(p[0] - w * 328 / 656), Math.round(p[1] - h * 196 / 376), w, h); q.restore();
}
RZ_PREP.push(() => rzSketch(), ...[4, 3, 2, 1, 0, -1].map(r => () => rzMap(r)), ...[0, 1, 2].map(k => () => rzTexs(k)), () => { const E = RZ.S1.pip || (RZ.S1.pip = { k: NaN, s: RZ.sheet() }); RZ.open(); RZ.cam({ x: 320, y: 188, p: 1.2, d: 900, z: 0.62, a: -1.6 - rzA0() }); for (const p of RZ_PET) { const P = RZ_NET[p.id]; rzNet(p, P, { k: 1, sz: 1, spin: rzA0() }); rzPetal(P, p, { rim: 0.88 }); } RZ.close(null, { to: E.s, gap: 7 }); }, ...['gia', 'gib', 'gis', 'lon', 'nov', 'rai', 'inkb0', 'inkb1', 'inkb2'].map(n => () => { if (!RZ.S1[n]) RZ.S1[n] = { k: NaN, s: RZ.sheet(), f: n === 'lon' ? [RZ.sheet()] : null }; }));
// ---------------------------------------------------------------- down the last of it
// The two of them come down one of the great petals while it goes over: a long slope, steep at the top, turned up at the lip, its far side standing over them like a
// wave. They weave across each other down it, it breaks to pieces behind them, and they leave it by the lip as it hits the water
const RZ_RL = 250, RZ_RS = 16, RZ_RD = 7, RZ_RZ = 46, RZ_RW = [0.62, 0.86, 1, 1.04, 0.98, 0.8, 0.56];
const rzRideU = T => rzE(RT.ride, RT.slam, T), rzRideA = T => lerp(57, 22, rzS(RT.ride - 0.1, RT.slam + 0.05, T)) * D2R - 0.2 * rzE(RT.slam, RT.slam + 0.4, T);
// a point of it: s down it (0 .. RZ_RL), d across (-1 the far side, 1 the near), up: how far over the ice. The lip comes down to the water, and under
const rzBowl = (s, a) => { const n = 10, h = s / n; let x = 0, y = 0; for (let i = 0; i < n; i++) { const e = a * (1 - 1.32 * ((i + 0.5) * h / RZ_RL) ** 1.6); x += Math.cos(e) * h; y -= Math.sin(e) * h; } return [x, y, a * (1 - 1.32 * (s / RZ_RL) ** 1.6)]; };
function rzSlope(s, d, T, up = 0) {
  const a = rzRideA(T), L = rzBowl(RZ_RL, a), p = rzBowl(s, a), h = T - RT.slam, y0 = 34 * (1 - rzRideU(T) ** 1.6) + 5 - (h > 0 ? 120 * h * h : 0), v = s / RZ_RL * 6, i = Math.min(5, Math.floor(v)), w = RZ_RZ * lerp(RZ_RW[i], RZ_RW[i + 1], v - i), c = (d < 0 ? 30 * d * d * (1 - 0.5 * s / RZ_RL) : 5 * d * d) + up;
  return [p[0] - 120 + Math.sin(p[2]) * c, p[1] - L[1] + y0 + Math.cos(p[2]) * c, 52 + d * w];
}
// where either of them is on it at T: s, d. Side 1 him, -1 her: she's a step behind, and always on the other side of the slope
const rzRideS = T => { const u = rzRideU(T); return lerp(16, RZ_RL - 3, 0.3 * u + 0.7 * u ** 1.6); };
const rzRideD = (T, k) => { const u = rzRideU(T); return k * Math.sin(u * 8.6 + 0.12) * 0.64 * (0.45 + 0.55 * Math.min(1, u * 2.4)) * (1 - u ** 5) - 0.14; };
const rzLeap = (e, k) => { const P = rzSlope(RZ_RL - 3, k > 0 ? 0.05 : -0.3, RT.slam); return [P[0] + 205 * e + (k > 0 ? 6 : -9), P[1] + 212 * e - 372 * e * e, P[2]]; };
function rzRider(T, k) { const e = T - RT.slam - (k > 0 ? 0 : 0.03); if (e > 0) return rzLeap(e, k); const t = T - (k > 0 ? 0 : 0.03), s = rzRideS(t) - (k > 0 ? 0 : 11); return rzSlope(Math.max(2, s), rzRideD(t, k), T); }
// the camera goes with them: looking down the drop at first, level with the water by the time they jump
const rzRideK = rzWay([[RT.ride, 330, 206, 0.36, 430, 2.5, 0, 1.86], [RT.ride + 0.5, 322, 206, 0.3, 430, 2.2, 0, 2.02], [RT.slam - 0.2, 314, 212, 0.21, 430, 2.05, 0, 2.16], [RT.slam, 312, 212, 0.13, 430, 2.05, 0, 2.21], [RT.slam + 0.2, 306, 222, 0.045, 430, 2.0, 0, 2.27], [RT.alone, 300, 226, 0.05, 430, 2.05, 0, 2.34]]);
const RZ_YAW = 2.02;
function rzRideC(t) {
  const C = rzRideK(t), e = Math.max(0, t - RT.slam), p = e > 0 ? rzLeap(e, 1) : rzSlope(rzRideS(t), -0.1, t), g = C.a; C.h = e > 0 ? lerp(rzSlope(RZ_RL - 3, -0.1, RT.slam)[1], p[1], 0.45) : p[1]; C.tx = C.x; C.a = g; return rzAim(C, p);
}
// (put the point p of the slope over the place on the stage the camera wants it)
function rzAim(C, p) { const a = C.a - RZ_YAW, q = rzAt({ x: 0, y: 0, p: C.p, d: C.d, z: C.z, a, h: C.h }, p[0], C.h, p[2]); C.x = C.tx - q[0]; C.y = C.y - q[1]; return C; }
const rzRideL = C => Object.assign({}, C, { a: C.a - RZ_YAW });
// when each piece of it breaks off: the break runs down it behind them, and up it from the lip once that has hit
let rzRidB = null; function rzRideB() { if (rzRidB) return rzRidB; const B = rzRidB = new Float32Array(RZ_RS * RZ_RD); for (let j = 0; j < RZ_RS; j++) for (let i = 0; i < RZ_RD; i++) { const s = (j + 0.5) / RZ_RS * RZ_RL, o = 26 * (hash2(j, i, 1301) - 0.5) - 10 * Math.cos(i * 1.9); let t = RT.ride - 0.5; while (t < RT.slam && rzBreakS(t) + o < s) t += 0.012; B[j * RZ_RD + i] = t < RT.slam ? t : RT.slam + 0.02 + 0.8 * (1 - s / RZ_RL) + 0.05 * hash2(i, j, 1302); } return B; }
const rzBreakS = T => rzRideS(T) - lerp(44, 60, rzRideU(T)) - 60 * (1 - rzE(RT.ride - 0.5, RT.ride + 0.1, T));
// The slope itself, solid: its corners once, then every piece still in it; then the ones that have come away, each one its own block turning over
function rzRideM(t, part) {
  const S = RZ.Q, nu = RZ_RD + 1, N = nu * (RZ_RS + 1), B = rzRideB(), tx = rzTexT, lo = 0.05 + 0.17 * (1 - rzE(0, 0.7, rzRideU(t))), ok = (j, i) => j >= 0 && i >= 0 && j < RZ_RS && i < RZ_RD && t < B[j * RZ_RD + i];
  if (part !== 1) {
    for (let j = 0; j <= RZ_RS; j++) for (let i = 0; i < nu; i++) { const s = j / RZ_RS * RZ_RL, d = 1 - 2 * i / RZ_RD, e = j === RZ_RS ? 9 * (hash2(i, 3, 1303) - 0.7) : 0, r = i === 0 || i === RZ_RD ? 1 + 0.1 * (hash2(j, i, 1304) - 0.5) : 1; for (let b = 0; b < 2; b++) { const P = rzSlope(s + e, d * r, t, 2.6 * (hash2(j, i, 1310) - 0.55) * (Math.abs(d) < 0.95 ? 1 : 0.3) - b * (9 + 5 * hash2(j, 4, 1303))), o = b * N + j * nu + i; RZ.put(S, o, P[0], P[1], P[2]); S[o * 8 + 5] = s * 0.8; S[o * 8 + 6] = d * 46; S[o * 8 + 7] = P[1]; } }
    const F = (a, b, c, t0, k, T, am, gl, li) => { RZ.light(S, a, b, c, 0.8); if (!RZ.out) return; RZ.slab(S, a, b, c, t0 + RZ.lt * li, k, T, am, gl, 90, -0.4, 1.8); };
    for (let j = 0; j < RZ_RS; j++) for (let i = 0; i < RZ_RD; i++) { if (!ok(j, i)) continue; const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1, n = (hash2(j * 9 + i, 1, 1305) - 0.5) * 0.12, k = 0; F(a, c, b, lo + n, k, tx, 0.34, 0.12, 0.92); F(b, c, d, lo - n * 0.6, k, tx, 0.34, 0.12, 0.92); const u = (j >> 1) % 5 < 2 ? 1 : 2, e = (p, q) => { F(p, p + N, q, 0.24, u, rzTexU, 0.34, 0.42, 0.5); F(q, p + N, q + N, 0.2, u, rzTexU, 0.34, 0.42, 0.5); RZ.line(S, p, q, 1, 0.93, 0, 2); }; if (!ok(j, i - 1)) e(a, c); if (!ok(j, i + 1)) e(d, b); if (!ok(j - 1, i)) e(b, a); if (!ok(j + 1, i)) e(c, d); }
    // the two lines they leave in it, crossing and crossing again
    for (const w of [0, 1]) for (const k of [-1, 1]) { let p = 0; for (let i = 0; i < 46; i++) { const t0 = Math.min(t, RT.slam) - i * 0.016 - (k > 0 ? 0 : 0.03), s = rzRideS(t0) - (k > 0 ? 0 : 11); if (t0 < RT.ride - 0.3 || s < 0 || s < rzBreakS(t) + 8 || t > RT.slam + 0.1) break; const P = rzSlope(s, rzRideD(t0, k), t, 0.4), o = 300 + (i & 1); RZ.put(S, o, P[0], P[1], P[2]); if (p) RZ.line(S, p, o, w ? 2 : 5, w ? 0.96 : 0.24, 0, w ? 5 : 3); p = o; } }
  }
  if (part !== 0) for (let j = 0; j < RZ_RS; j++) for (let i = 0; i < RZ_RD; i++) {
    const tb = B[j * RZ_RD + i], e = t - tb; if (e < 0 || e > 0.8 || t < RT.ride) continue; const h = n => hash2(j * 9 + i, n, 1306), s0 = j / RZ_RS * RZ_RL, s1 = (j + 1) / RZ_RS * RZ_RL, d0 = 1 - 2 * i / RZ_RD, d1 = d0 - 2 / RZ_RD, late = tb > RT.slam, C8 = [], th = 6 + 5 * h(1), jg = n => 0.78 + 0.42 * hash2(j * 9 + i, n % 4, 1311), tri = h(8) > 0.5 ? Math.floor(h(9) * 4) : -1, cu = [s0, d0, s0, d1, s1, d1, s1, d0]; let cx = 0, cy = 0, cz = 0; for (let b = 0; b < 2; b++) for (let q = 0; q < 4; q++) { const P = rzSlope(cu[q * 2], cu[q * 2 + 1], tb, -b * th); C8.push(P); cx += P[0] / 8; cy += P[1] / 8; cz += P[2] / 8; }
    const vx = (late ? 60 : 26) * (h(2) - 0.35), vy = (late ? 130 : 62) + 80 * h(3), vz = 60 * (h(4) - 0.5), y = vy * e - 190 * e * e, an = e * (4 + 6 * h(5)) * (h(6) > 0.5 ? 1 : -1), ca = Math.cos(an), sa = Math.sin(an), az = h(7) * 3.1, kx = Math.cos(az), kz = Math.sin(az), g = 0.93 - 0.3 * e; if (cy + y < -14) continue;
    C8.forEach((P, n) => { const G = g * (n % 4 === tri ? 0.18 : jg(n)); let x = (P[0] - cx) * G, Y = (P[1] - cy) * G, z = (P[2] - cz) * G; const dt = (kx * x + kz * z) * (1 - ca), X = x * ca - kz * Y * sa + kx * dt, Y2 = Y * ca + (kz * x - kx * z) * sa, Z = z * ca + kx * Y * sa + kz * dt; RZ.put(S, n, cx + X + vx * e, cy + Y2 + y, cz + Z + vz * e); });
    const q4 = (a, b, c, d, t0, k) => { RZ.light(S, a, b, c, 0.6); if (!RZ.out) return; const v = Math.max(0.05, t0 + 0.05 + RZ.lt * 0.98); RZ.face(S, a, b, c, v, k, 1); RZ.face(S, a, c, d, v - 0.03, k, 1); RZ.line(S, a, b, 1, Math.min(0.92, v + 0.3), k, 1); RZ.line(S, b, c, 1, Math.min(0.92, v + 0.2), k, 1); }, u = (j >> 1) % 5 < 2 ? 1 : 2; q4(0, 3, 2, 1, 0.12, 0); q4(4, 5, 6, 7, 0.0, h(10) > 0.4 ? u : 0); q4(0, 1, 5, 4, 0.02, 0); q4(1, 2, 6, 5, 0.02, 0); q4(2, 3, 7, 6, 0.02, 0); q4(3, 0, 4, 7, 0.02, 0);
  }
}
const RZ_POW = ['#0c1c48', '#163a70', '#245c94', '#3f86b6', '#74b4d4', '#b8deec'];
// (each of these is a lot of work the first time: it's done in the last moments of the shot before, see rzGiant)
const rzTowers = (q, T) => {RZ.show(q, 'gib', T, 24, [-8, -8, AW + 8, AH + 8], (t, part) => { const c = rzRideC(t + 0.001); RZ.cam(c); let n = 0; for (const p of RZ_FIELD) { const D = Math.cos(p.a + c.a) * (p.R.rb + 40); if (D > -30 || p.r < 1) continue; n++; if (part != null && (n & 1) !== part) continue; const t0 = RT.ride - 0.1 + (4 - p.r) * 0.3 + 0.24 * p.h, k = rzE(t0, t0 + 0.8, t); rzPlate(p, { up: 1 - k ** 2, sink: k >= 1 ? 40 * (t - t0 - 0.8) : 0 }, t); } }, { split: true, bank: 2, gap: 6, R: rzGRamp(), mul: 0.74 }); };
const rzSlide = (q, T) => {RZ.show(q, 'gis', T, 24, [-8, -8, AW + 8, AH + 8], (t, part) => { RZ.cam(rzRideL(rzRideC(t + 0.001))); if (part == null) rzRideM(t); else rzRideM(t, part); }, { split: true, bank: 1, gap: 5, R: rzGRamp() }); };
function rzRiding(q, T, S) {
  if (T > RT.alone - 0.05) rzOnly(null, RT.alone, S);
  const t1 = rzQ(T), C = rzRideC(t1), L = rzRideL(C), e = T - RT.slam, pt = p => rzAt(L, p[0], p[1], p[2]);
  // behind them: the sky, black water with the light coming up through it, and the other petals, tall as towers, going over
  Duo.cel(q, 'rzRb', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const c = rzRideC(t + 0.001); rzSeaSky(g, c, t, 0.7); const w = rzS(RT.slam - 0.42, RT.slam + 0.12, t), sea = () => rzWater(g, c.y - c.z * c.d * Math.tan(c.p), t, 330 + c.a * 90, 0.5); if (w >= 1) { sea(); return; } const o = rzState(t); o.wet = 2000; o.glow = 0.8; rzFloor(g, c, t, o); if (w > 0) { g.save(); g.globalAlpha *= w; sea(); g.restore(); } } });
  rzTowers(q, T);
  const Fb = rzFoamL(); for (let i = 0; i < 11; i++) { const t0 = RT.ride - 0.2 + i * 0.17, d = (T - t0) / 0.95; if (d <= 0 || d >= 1) continue; const a = Math.PI - C.a + (hash2(i, 1, 1201) - 0.5) * 1.5, p = rzAt(C, Math.sin(a) * 215, 0, Math.cos(a) * 215); if (p[0] < -40 || p[0] > AW + 40) continue; rzPlume(Fb, p[0], p[1] + 8, 120 + 60 * hash2(i, 2, 1201), 26, d, 40 + i); } rzFoam(q, Fb, 3, ['#0a1a3e', '#12305f', '#1c4a82', '#2f6ea2', '#5298c0', '#98d0e4']);
  // the wave the lip throws up when it hits: the far half of it, over the slope the near half
  const wave = side => { if (e < -0.02) return; const F = rzFoamL(); for (let i = 0; i < 9; i++) { const z = (i - 4) / 4 * 74 * side, a = Math.abs(i - 4) / 4; if (side > 0 ? i < 6 : i < 4) continue; const P = rzSlope(RZ_RL, 0, RT.slam), p = pt([P[0] + 8 - 34 * a * a, 0, P[2] + z]); rzPlume(F, p[0], p[1] + 4, (side > 0 ? 58 : 236 - 60 * a) * (0.8 + 0.4 * hash2(i, 2, 1307)) * p[2] / 2, 40, (e + 0.03 - 0.05 * a) / 0.9, 120 + i * side); } for (let i = 0; i < 5; i++) { const P = rzSlope(RZ_RL * (0.2 + 0.18 * i), 0, RT.slam + 0.3), p = pt([P[0], 0, P[2] + (side > 0 ? 44 : -44)]); rzPlume(F, p[0], p[1] + 4, (side > 0 ? 60 : 120) * p[2] / 2, 34, (e - 0.1 - 0.05 * (4 - i)) / 0.9, 140 + i * side); } rzFoam(q, F, 5 + side); };
  wave(-1);
  rzSlide(q, T);
  // the snow and the powder of the ice coming down after them
  if (e < 0.5) { const A = []; for (let i = 0; i < 64; i++) { const t0 = RT.ride - 0.42 + i * 0.026, d = T - t0; if (d < 0 || d > 0.52 || t0 > RT.slam) continue; const h = n => hash2(i, n, 1308), P = rzSlope(Math.max(0, rzBreakS(t0) - 6 + 16 * h(1)), 1.7 * h(2) - 0.85, t0), k = d / 0.52, p = pt([P[0] + 60 * d * (0.4 + h(3)), P[1] + 6 + 46 * d * (0.3 + h(4)), P[2] + (h(5) - 0.5) * 30 * d]); A.push([p[0], p[1], (5 + 11 * h(6) ** 1.5) * (0.35 + 1.1 * Math.min(1, k * 2.4)) * (1 - k ** 2.4), p[3]]); } if (A.length) Duo.billow(q, A, RZ_POW, { rough: 0.4, seed: 31, light: [-0.5, -0.75, 0.42], line: 1 }); }
  // the snow their blades throw, away from the way they turn
  for (const k of [-1, 1]) { const A = []; for (let i = 0; i < 16; i++) { const t0 = Math.floor(T * 60) / 60 - i * 0.016, d = T - t0; if (t0 < RT.ride || t0 > RT.slam) continue; const v = (rzRideD(t0 + 0.01, k) - rzRideD(t0 - 0.01, k)) / 0.02, P = rzSlope(Math.max(0, rzRideS(t0) - (k > 0 ? 0 : 11)), rzRideD(t0, k), T), hh = hash2(Math.round(t0 * 60), k + 3, 1309), p = pt([P[0] - 50 * d, P[1] + 95 * d * (0.5 + hh) - 210 * d * d, P[2] + Math.sign(v) * Math.min(1, Math.abs(v) / 4) * 90 * d * (0.5 + hh)]); A.push([p[0], p[1] - 1, (2 + 4.5 * hh) * (0.6 + 4 * d) * (1 - d / 0.27), p[3]]); if (i % 2) Duo.rect(q, p[0] + 20 * (hh - 0.5), p[1] - 14 * hh, d < 0.12 ? 3 : 2, 2, hh > 0.5 ? '#eefaff' : '#a4d2e6'); } if (A.length) Duo.billow(q, A, RZ_POW, { rough: 0.3, seed: 33 + k, light: [-0.4, -0.8, 0.4], line: 1 }); }
  // the floe they come down on, out ahead
  if (e > -0.8) { const P = rzLeap(RT.alone - RT.slam, 1), p = pt([P[0] - 4, 0, P[2]]); if (p[0] < AW + 140) rzFloe(q, p[0], p[1] + 2, 112, 1, 10); }
  // the two of them, the nearer one last
  const vH = View.of(S.a.partner), vS = View.of(S.a.actor), R = [[1, vH], [-1, vS]].map(([k, v]) => [rzRider(t1, k), k, v]).sort((a, b) => a[0][2] - b[0][2]);
  for (const [P, k, v] of R) {
    const p = pt(P); let roll = 0, flip = false, piv = 1, up = 0;
    if (e <= 0) { const a = pt(rzRider(t1 - 0.02, k)), s = rzRideS(t1) - (k > 0 ? 0 : 11), d = rzRideD(t1, k), f = pt(rzSlope(s + 4, d, t1)), b = pt(rzSlope(Math.max(0, s - 4), d, t1)); roll = Math.atan2(f[1] - b[1], f[0] - b[0]) + clamp((p[1] - a[1]) * 0, -0.2, 0.2); }
    else if (k > 0) { roll = -TAU * smooth(clamp((e - 0.06) / 0.4, 0, 1)); piv = 20; } else { const n = Math.floor(Math.max(0, e - 0.05) / 0.055); flip = e < 0.46 && n % 2 === 1; }
    if (e > 0) Duo.rect(q, p[0] - 10 + 6 * e, pt([P[0], 0, P[2]])[1], 20, 2, '#0a2438'); else Duo.rect(q, p[0] - 8, p[1], 16, 2, '#081430');
    sprDraw(q, v.st, p[0], p[1] - up, { flip, roll, piv, rimL: 0.75, rimR: 0.6 });
    if (e > 0 && k < 0) for (let i = 0; i < 22; i++) { const d = ((i * 0.618 + T * 2.2) % 1), a = i * 2.4 + T * 9, r = 8 + 34 * d; rzFlake(q, p[0] + Math.cos(a) * r - 40 * d, p[1] - 22 + Math.sin(a) * r * 0.4 + 16 * d, 2.4 * (1 - d), '#d4f0f8'); }
  }
  wave(1);
}

// ---------------------------------------------------------------- the two of them coming down off it
// The plate they're on goes over under them, from steep to flat, and they ride it: him in front with her hand in his, and it breaks up behind them. Then off the end
// ---------------------------------------------------------------- all that's left of it, and after
const rzLoneW = rzWay([[RT.alone, 320, 188, 0.4, 900, 0.5, 0, 0.9], [RT.burst, 320, 190, 0.37, 900, 0.54, 0, 1.02], [RT.after, 320, 200, 0.3, 900, 0.5, 0, 1.12], [99, 320, 200, 0.3, 900, 0.5, 0, 1.14]]), RZ_WA = ['#02040c', '#040816', '#071022', '#0b1a34', '#12284c'];
const rzLoneC = T => { const C = rzLoneW(rzQ(T)); C.z /= Math.max(1, (rzBloomS.m ? rzBloomS.m.sz : 1) * 0.96); return C; };
// black water: the sky upside down in it, broken into slats that shift
function rzWater(g, hy, T, cx, rough = 0) {
  const y0 = Math.ceil(hy), N = rzNight(); g.fillStyle = RZ_WA[0]; g.fillRect(-8, y0, AW + 16, AH + 9 - y0); for (let y = y0; y < AH + 8; y++) { const u = y - hy; g.fillStyle = RZ_WA[u < 5 ? 3 : u < 16 ? 2 : u < 60 ? 1 : 0]; g.fillRect(-8, y, AW + 16, 1); }
  for (let pass = 0; pass < 2; pass++) { g.save(); if (pass) g.globalCompositeOperation = 'lighter'; g.globalAlpha *= pass ? 0.45 : 0.85; for (let y = y0; y < AH + 8; y += 2) { const u = y - hy, sy = clamp(Math.round(326 - u * 1.02), 0, 328), a = (1 + u * 0.035) * (1 + rough * 3), j = Math.round((Duo.nz(u * 0.31 - T * 1.1, 3) - 0.5) * 9 * a + Math.sin(u * 0.5 - T * 4) * a * 0.7); g.drawImage(N, clamp(Math.round(52 + cx + T * 1.2) + j, 0, 644), sy, 656, 1, -8, y, 656, 2); } g.restore(); }
  // the long flat backs of the swell: dark ones, and here and there one with the sky full on it
  for (let i = 0; i < 46; i++) { const v = hash2(i, 1, 1211), u = 4 + 190 * v * v, y = hy + u, s = 0.3 + u / 90, L = (16 + 46 * hash2(i, 2, 1211)) * s, x = ((hash2(i, 3, 1211) * 900 + T * (5 + 9 * s)) % 900) - 130, w = s * (0.7 + 0.5 * Math.sin(T * 1.7 + i)); if (w <= 0.3) continue; Duo.poly(g, [[x - L, y], [x, y - w], [x + L, y], [x, y + w]], i % 4 ? '#050a18' : i % 8 ? '#1a6c70' : '#3a2c88'); }
}
// the floe they stand on: snow on top, a cliff of ice at the edge, green where the water has it
const RZ_FLOE = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, r = 0.86 + 0.2 * hash2(i, 1, 1221); return [Math.sin(a) * r, Math.cos(a) * r]; });
function rzFloe(q, x, y, w, seed = 0, h = 11) {
  const P = RZ_FLOE.map(([a, b], i) => [x + a * w * (0.95 + 0.1 * hash2(i, seed, 1222)), y + b * w * 0.17]), F = P.filter(p => p[1] >= y - w * 0.03).sort((a, b) => a[0] - b[0]), n = F.length; if (n < 3) return; const dn = (p, k) => [p[0] * 1 + (x - p[0]) * 0.03 * k, p[1] + h * k];
  Duo.poly(q, [...F.map(p => dn(p, 1.7)), ...F.slice().reverse()], '#0b4448'); Duo.poly(q, [...F.map(p => dn(p, 1.25)), ...F.slice().reverse()], '#22a080');
  for (let i = 0; i < n - 1; i++) { const a = F[i], b = F[i + 1], c = dn(b, 1), d = dn(a, 1), l = (i % 3) * 0.5; Duo.poly(q, [a, b, c, d], l > 0.9 ? '#0f2650' : l > 0.4 ? '#1c4a80' : '#16386e'); Duo.poly(q, [[a[0], a[1] + h * 0.62], [b[0], b[1] + h * 0.5], c, d], l > 0.9 ? '#127062' : '#1a8474'); }
  Duo.poly(q, P, '#3a72a8'); Duo.poly(q, P.map(p => [x + (p[0] - x) * 0.93 - w * 0.02, y + (p[1] - y) * 0.86 - 1]), '#6aa8cc'); Duo.poly(q, P.map(p => [x + (p[0] - x) * 0.62 - w * 0.16, y + (p[1] - y) * 0.52 - 2]), '#90c4dc'); for (let i = 0; i < n - 1; i++) rzEdge(q, [F[i], F[i + 1]], '#c8ecf6');
  for (let i = 0; i < 4; i++) { const a = x + (hash2(i, seed, 1223) - 0.5) * w * 1.4, b = y + (hash2(i, seed, 1224) - 0.6) * w * 0.16; rzEdge(q, [[a, b], [a + 14, b + 2], [a + 20, b + 5]], '#2a5c94'); }
}
const rzNovaC = t => { const C = Object.assign({}, rzLoneC(t)); C.z = 0.82; C.y += 4; return C; };
const rzJump = T => { const d = T - RT.burst - 0.12; return d < 0 ? 0 : d; };
function rzBloomS(t, part) { const C = rzLoneC(t + 0.001), m = rzBloomS.m, d = t - RT.burst; RZ.cam(C); RZ_PET.forEach((p, i) => { if (part != null && (i & 1) !== part) return; const P = RZ_NET[p.id], k = d > 0 ? 1 + 0.6 * Math.min(1, d * 12) : 1 - 0.05 * rzS(RT.burst - 0.24, RT.burst - 0.02, t); rzNet(p, P, { k, sz: m.sz * (d > 0 ? 1 + 2 * d : 1), spin: m.a0, up: d < 0 ? 0 : 0 }); rzPetal(P, p, { rim: 0.88, add: 0.1 + 0.3 * rzS(RT.burst - 0.4, RT.burst, t) }); }); }
const rzOnly = (q, T, S) => { const m = rzBloomS.m = S.mem; return RZ.show(q, 'lon', T, 24, [60, -8, 580, 330], rzBloomS, { half: 1, split: true, gap: 7, fz: () => [34 * m.sz] }); };
// The sea it throws up doesn't come down again. It goes up all round the place in one great splash, the cold catches it at the top, from the water up, and it stays there: a crown
const RZ_CRW = (() => { const L = [], add = (n, r, h, dh, w, o, sd, off) => { for (let i = 0; i < n; i++) { const a = (i + off + 0.35 * (hash2(i, sd, 1251) - 0.5)) / n * TAU, near = Math.max(0, Math.cos(a + 1.12)), H = hash2(i, sd + 1, 1251); L.push({ a, r, h: (h + dh * H) * (i % 3 === 1 ? 1.24 : 1) * (1 - 0.72 * Math.min(1, near * 1.25)), w, o: o * (1 - 0.7 * Math.min(1, near * 1.25)) * (0.7 + 0.6 * hash2(i, sd + 2, 1251)), tw: (hash2(i, sd + 3, 1251) - 0.5) * 0.4, t: 0.1 * hash2(i, sd + 4, 1251), i: L.length, tip: sd === 1 && near < 0.2 }); } }; add(17, 172, 300, 170, 47, 130, 1, 0); add(13, 128, 170, 120, 44, 60, 11, 0.5); return L; })();
const RZ_CT = [0.1, 0.62, 0.78];          // it goes up from the first of these after the burst to the second, and it's ice at the third
const rzCrownK = (b, d) => { const u = clamp((d - RZ_CT[0] - b.t) / (RZ_CT[1] - RZ_CT[0] - 0.1), 0, 1); return 1 - (1 - u) ** 2.6; };
const rzCrownP = (b, v, k, sz) => { const a = b.a + b.tw * v * v, r = (b.r + 24 * v * k + b.o * k * v ** 2.4) * sz; return [Math.sin(a) * r, b.h * k * (v - 0.16 * v ** 3) * 1.1, Math.cos(a) * r, a]; };
function rzCrown(t, sz) {
  const d = t - RT.burst; for (const b of RZ_CRW) { const k = rzCrownK(b, d); if (k <= 0.03) continue; const P = [], n = 9; for (let i = 0; i <= n; i++) { const v = i / n, p = rzCrownP(b, v, k, sz), w = b.w * sz * (v < 0.16 ? 1 : (1 - (v - 0.16) / 0.84) ** 0.75 * 0.94 + 0.05) * (0.9 + 0.2 * hash2(i, b.i, 1252)); P.push([p[0], p[1], p[2], Math.cos(p[3]) * w, 0, -Math.sin(p[3]) * w]); }
    const fz = clamp((d - RZ_CT[1] - b.t * 0.6) / (RZ_CT[2] - RZ_CT[1]), 0, 1); rzBand(P, b.w * 0.4 * sz, { k: b.i % 5 === 2 ? 1 : 0, seed: 140 + b.i, add: 0.03 + 0.36 * Math.sin(fz * Math.PI) + (b.i & 1 ? 0.07 : 0), gl: 0.3 - 0.16 * clamp((d - 0.8) * 1.6, 0, 1) });
    // drops that had got away from the top of it, frozen on the end of their thread
    if (b.tip) for (let j = 0; j < 2; j++) { const p = rzCrownP(b, 1, k, sz), h = hash2(b.i, j + 8, 1251), L = (16 + 22 * h) * k; rzSpike(p[0] * 0.985, p[1] - 6, p[2] * 0.985, Math.sin(p[3] + (j - 0.5) * 0.9) * L * 0.8, L * (0.9 - 0.7 * j), Math.cos(p[3] + (j - 0.5) * 0.9) * L * 0.8, 3.4 + 2 * h, b.i * 2 + j, { add: 0.1 }); } }
}
function rzCrownShow(q, T, S, C, mid) {
  const d = T - RT.burst, sz = S.mem.sz; if (d < RZ_CT[0]) return mid(); const still = d > RZ_CT[2] + 0.12, E = RZ.show(q || null, 'crn', T, still ? 12 : 24, [-8, -8, AW + 8, 316], t => { RZ.cam(rzLoneC(t + 0.001)); rzCrown(t, sz); }, { half: 1, gap: 6, fz: () => [0] }), b = E && E.b; if (!b) return mid();
  // itself again in the water, broken
  const y0 = Math.round(C.y + 172 * sz * C.z * Math.sin(C.p) * 1.1); q.save(); q.globalAlpha *= 0.34; for (let y = 0; y < 84; y += 3) { const sy = y0 - y * 1.9 + 6, j = Math.round((Duo.nz(y * 0.2 - T * 1.4, 7) - 0.5) * (4 + y * 0.14)); if (sy < b[1] + 2) break; q.drawImage(E.s.c, b[0], Math.round(sy), b[2], 2, b[0] - 8 + j, y0 + y, b[2], 3); } q.restore();
  RZ.lay(q, E.s, b); mid(); if (E.f) RZ.lay(q, E.f[0], b);
  // while it's still water: foam along the top of it
  if (d < RZ_CT[2]) { const L = rzFoamL(), u = clamp((d - RZ_CT[1]) / (RZ_CT[2] - RZ_CT[1]), 0, 1); for (const e of RZ_CRW) { const k = rzCrownK(e, d); if (k < 0.04) continue; for (let i = 0; i < 7; i++) { const v = 1 - i * 0.135, p = rzCrownP(e, v, k, sz), Q = rzAt(C, p[0] + 9 * (hash2(i, e.i, 1253) - 0.5), p[1], p[2]), r = (26 - i * 1.6) * Q[2] * (1 - u) * (0.7 + 0.6 * hash2(i, e.i, 1254)); if (r > 1.2) L.b.push([Q[0], Q[1], r, Q[3] * 0.2]); } for (let i = 0; i < 3; i++) { const p = rzCrownP(e, 1, k, sz), Q = rzAt(C, p[0], p[1], p[2]), h = hash2(i, e.i, 1255); L.d.push([Q[0] + 50 * (h - 0.5) * d, Q[1] - 30 * h * Math.sin(Math.min(1, d) * Math.PI), h > 0.5 ? 3 : 2, i]); } } if (L.b.length) Duo.cel(q, 'rzCrF', T, 24, -8, -8, 656, 324, null, { ph: 0.5, paint: g => rzFoam(g, L, 13) }); }
}
function rzLone(q, T, S) {
  const m = rzBloomS.m = S.mem, C = rzLoneC(T), d = T - RT.burst, hy = C.y - C.z * C.d * Math.tan(C.p), cx = 330 + C.a * 90;
  Duo.cel(q, 'rzLo', T, 24, -8, -8, AW + 16, AH + 16, null, { paint: (g, t) => { const c = rzLoneC(t + 0.001), h = c.y - c.z * c.d * Math.tan(c.p); rzSeaSky(g, Object.assign({}, c, { a: (70 + c.a * 90) / 210 }), t, 0.75); rzWater(g, h, t, 330 + c.a * 90, t > RT.burst ? Math.max(0, 1 - (t - RT.burst) / 1.1) : 0.12 + 0.3 * (1 - rzE(RT.alone, RT.burst, t))); for (let i = 0; i < 9; i++) { const p = rzAt(c, (hash2(i, 1, 1231) - 0.5) * 1500, 0, -260 - 700 * hash2(i, 2, 1231)); if (Math.abs(p[0] - 320) < 90 && t < RT.burst) continue; rzFloe(g, p[0], p[1], (24 + 30 * hash2(i, 3, 1231)) * p[2] * 1.3, i, 5 * p[2]); } } });
  // the small one, by itself in the middle of it, and itself again in the water under it
  if (d < STEP * 3) { const E = rzOnly(null, T, S), b = E.b, s = E.s; if (b) { const y0 = Math.round(C.y + 34 * C.z); q.save(); q.globalAlpha *= 0.4; for (let y = 0; y < 90; y += 3) { const sy = y0 - y * 1.25 + 8, j = Math.round((Duo.nz(y * 0.2 - T * 1.4, 7) - 0.5) * (4 + y * 0.12)); if (sy < b[1]) break; q.drawImage(s.c, b[0], Math.round(sy), b[2], 2, b[0] - 8 + j, y0 + y, b[2], 3); } q.restore(); rzFloe(q, 320, C.y + 20 * C.z, 170 * C.z, 3, 7); RZ.lay(q, s, b); S.foes.forEach((u, i) => { const [x, z] = rzIn(S, i, T), p = rzAt(C, x, 0, z); rzFoe(q, S, i, T, p[0], p[1], { sc: C.z, bare: 1, L: 1.02 }); }); if (E.f) RZ.lay(q, E.f[0], b, 0.55); } }
  else {
    // it goes: rings of it out over the water, blades of ice wider than the sky, and the sea thrown up
    const e = rzJump(T); for (let r = 0; r < 3; r++) { const R = (e - r * 0.13) * 520; if (R <= 0 || R > 380) continue; const al = 1 - R / 430, hh = 26 * al * C.z; let a = null; for (let i = 0; i <= 40; i++) { const f = i / 40 * TAU, p = rzAt(C, Math.sin(f) * R, 0, Math.cos(f) * R), H = hh * p[2] * (0.6 + 0.6 * hash2(i % 40, r, 1232)); if (p[3] > 700) { a = null; continue; } const n = [p[0], p[1], H]; if (a) { Duo.poly(q, [[a[0], a[1] + 2], [a[0], a[1] - a[2]], [n[0], n[1] - n[2]], [n[0], n[1] + 2]], '#0f2650'); Duo.poly(q, [[a[0], a[1] - a[2] * 0.5], [a[0], a[1] - a[2]], [n[0], n[1] - n[2]], [n[0], n[1] - n[2] * 0.5]], '#26588e'); Duo.poly(q, [[a[0], a[1] - a[2]], [n[0], n[1] - n[2]], [n[0], n[1] - n[2] + 1.6], [a[0], a[1] - a[2] + 1.6]], al > 0.45 ? '#a4d2e6' : '#3f7fb0'); } a = n; } }
    const Fl = rzFoamL(); for (let i = 0; i < 8; i++) { const f = i / 8 * TAU + 0.3, p = rzAt(C, Math.sin(f) * 86, 0, Math.cos(f) * 86); rzPlume(Fl, p[0], p[1] + 4, (Math.cos(f) > 0 ? 90 : 190) * (0.7 + 0.5 * hash2(i, 1, 1233)), 44, (d - 0.04 - 0.05 * hash2(i, 2, 1233)) / 1.05, 80 + i); } rzFoam(q, Fl, 9);
    rzCrownShow(q, T, S, C, () => S.foes.map((u, i) => i).sort((a, b) => m.F[a].rz - m.F[b].rz).forEach(i => { const [x, z] = rzIn(S, i, T), p = rzAt(C, x, 0, z); rzFoe(q, S, i, T, p[0], p[1], { sc: C.z, bare: 1, L: 1.02 }); }));
    if (d < 1.2) RZ.show(q, 'nov', T, 24, [-8, -8, AW + 8, AH + 8], t => { RZ.cam(rzNovaC(t + 0.001)); rzNova(t); }, { gap: 6 });
  }
  rzRain(q, T, S, C); rzTwo(q, T, S, C);
}
// what comes down again: pieces of petal turning over, slower and slower, and the first snow
function rzRain(q, T, S, C) {
  const d = T - RT.burst; if (d < 0.35) return; RZ.show(q, 'rai', T, 20, [-8, 20, AW + 8, 330], t => { const e = t - RT.burst - 0.35; RZ.cam({ x: 320, y: 0, p: 0, d: 900, z: 1 }); for (let i = 0; i < 46; i++) { const h = hash2(i, 1, 1241), x = -20 + 680 * hash2(i, 2, 1241), y1 = 196 + 110 * hash2(i, 3, 1241), near = (y1 - 196) / 110, sp = (54 + 40 * h) * (0.7 + 0.6 * near), y = -190 * hash2(i, 4, 1241) + 150 * Math.min(1, e * 1.6) * (1 - near * 0.3) + sp * e, sw = Math.sin(e * 2.1 + i), s = (4 + 9 * h) * (0.6 + 0.8 * near); if (y > y1 || Math.abs(x - 300) < 90 && near > 0.55) continue; rzShard(x + sw * 14, -y, i, s, i + sw * 0.9, 0.7 + sw * 0.7, i * 1.3 + sw * 0.5, i, { add: 0.06 }); } }, { wide: 1 });
  for (let i = 0; i < 60; i++) { const z = hash2(i, 5, 1241), y = ((hash2(i, 6, 1241) * 340 + d * (18 + 26 * z)) % 340), x = ((hash2(i, 7, 1241) * 680 + 14 * Math.sin(T * 0.9 + i) + d * 9) % 680) - 20; rzFlake(q, x, y, 0.4 + 2 * z * z, z > 0.6 ? '#d4f0f8' : '#6aa8cc'); }
}
// The two of them on their floe, with their backs to it. Then he holds out a hand
function rzTwo(q, T, S, C) {
  const e = rzJump(T), k = 1 - Math.exp(-(T - RT.alone) * 6), bob = 1.6 * Math.sin(T * 1.9) + (e > 0.42 ? -13 * Math.exp(-(e - 0.42) * 3.2) * Math.sin((e - 0.42) * 8) : 0) + 5 * Math.exp(-(T - RT.alone) * 8), x = 300, y = 292 + bob, tilt = 0.03 * Math.sin(T * 1.3) + (e > 0.42 ? 0.1 * Math.exp(-(e - 0.42) * 3) * Math.sin((e - 0.42) * 7) : 0);
  q.save(); q.globalAlpha *= 0.5; Duo.poly(q, [[x - 128, y + 16], [x + 128, y + 16], [x + 96, y + 34], [x - 100, y + 34]], '#02040c'); q.restore(); rzFloe(q, x, y + 2, 112, 1, 10);
  const vH = View.of(S.a.partner), vS = View.of(S.a.actor), hx = x + 34 - 44 * (1 - k) + 2, sx = x - 32 - 34 * (1 - k) + 26 * rzS(RT.after + 0.95, RT.after + 1.5, T); for (const [v, X, f] of [[vS, sx, false], [vH, hx, true]]) { Duo.rect(q, X - 11, y + 1, 22, 2, '#26588e'); const fl = T < RT.after + 0.1 ? v === vS : f; sprDraw(q, v.st, X, y + 1 + tilt * (X - x), { flip: v === vS ? fl && T < RT.after - 0.1 : fl, roll: tilt * 0.5, piv: 1, rimL: 0.75, rimR: 0.6 }); }
  if (T < RT.alone + 0.5) for (const X of [sx, hx]) rzPuff(q, X - 6, y + 2, 34, rzE(RT.alone, RT.alone + 0.5, T), 7, { dir: -0.7, n: 8 });
}
function rzInk2(q, k, S) { const R = Duo.ramp(RZ_INK2[k]); RZ.show(q, 'inkb' + k, 0, 1, [-8, -8, AW + 8, AH + 8], () => { RZ.cam(rzNovaC(RT.burst)); rzNova(RT.burst + 0.05 + k * 0.045); }, { R: [R, R, R], wide: 1 }); }
const RZ_INK2 = [['#5a62cc', '#5a62cc', '#5a62cc', '#5a62cc', '#eaf6fc', '#eaf6fc', '#eaf6fc', '#eaf6fc'], ['#0a1440', '#0a1440', '#0a1440', '#5a62cc', '#5a62cc', '#eaf6fc', '#eaf6fc', '#eaf6fc'], ['#eaf6fc', '#eaf6fc', '#5a62cc', '#5a62cc', '#0a1440', '#0a1440', '#0a1440', '#0a1440']];
function rzEnd(q, T, S) { if (T < RT.ride) return rzGiant(q, T, S); if (T < RT.alone) return rzRiding(q, T, S); rzLone(q, T, S); }
RZ_INKS.push([RT.burst, { tones: ['#eaf6fc', '#0a1440', '#5a62cc'], n: -1, at: () => [320, 200], art: rzInk2 }]);
RZ_POSE.actor.push([RT.high, 'rzhIn', 0.01], [RT.ride - 0.05, 'rzhA', 0.01], [RT.ride + 0.3, 'rzhLow', 0.12], [RT.ride + 0.62, 'rzhB', 0.12], [RT.ride + 0.94, 'rzhLow', 0.12], [RT.slam - 0.03, 'rzhLand', 0.08, 'out'], [RT.slam + 0.36, 'rzhDn', 0.12], [RT.alone, 'rzhDn', 0.01], [RT.alone + 0.3, 'rzhIn', 0.24], [RT.after + 0.9, 'rzhIn', 0.1], [RT.after + 1.1, 'rzhA', 0.14], [RT.after + 1.4, 'rzhHand', 0.24, 'out']);
RZ_POSE.partner.push([RT.high, 'rzRest', 0.01], [RT.ride - 0.05, 'rzWide', 0.01], [RT.ride + 0.24, 'rzPiv', 0.12], [RT.ride + 0.6, 'rzLow', 0.12], [RT.ride + 0.96, 'rzPiv', 0.12], [RT.slam - 0.03, 'rzWide', 0.08, 'out'], [RT.slam + 0.42, 'rzPiv', 0.12], [RT.alone, 'dsSkid', 0.01], [RT.alone + 0.3, 'rzBack', 0.22, 'out'], [RT.after + 0.3, 'rzBack', 0.1], [RT.after + 0.62, 'rzHand', 0.3, 'out']);
RZ_SHAKE.push([RT.high, 3, 0.3], ...RT.ring.map((t, i) => [t, 2 + i * 0.5, 0.3]), [RT.open, 8, 0.6], [22.1, 6, 0.6], [22.6, 5, 0.6], [RT.fall + 0.5, 6, 0.4], [RT.ride, 5, 0.9], [RT.slam, 13, 0.6], [RT.burst + STEP * 4, 14, 0.8]);
RZ_PUNCH.push([RT.open, 0.08, 0.4], [RT.slam, 0.1, 0.3], [RT.burst + STEP * 4, 0.16, 0.5]);
RZ_SND.push([RT.high, 'gWhoosh'], ...RT.ring.flatMap((t, i) => [[t, i & 1 ? 'vgCrack' : 'slzCrack'], [t + 0.1, 'cwIceRun'], [t + 0.16, 'epGlassHum']]), [21.4, 'gWind'], [RT.open, 'epCrackBoom'], [RT.open + 0.04, 'mjSlab'], ...[0, 1, 2, 3, 4].flatMap(r => [[RT.open + 0.1 + r * 0.27, 'cwIceBreak'], [RT.open + 0.3 + r * 0.27, 'gPound'], [RT.open + 0.5 + r * 0.27, 'hbPetal']]), [23.0, 'vgBigBloom'], [23.4, 'fbChime'], [RT.full, 'epGlassHum'], [24.4, 'gWind'], [RT.fall, 'slzCrack'], ...[0, 1, 2].flatMap(r => [[RT.fall + 0.45 + r * 0.3, 'hndSlabDn'], [RT.fall + 0.5 + r * 0.3, 'cwIceBreak']]), [RT.ride, 'dnSkate'], [RT.ride + 0.3, 'skate'], [RT.ride + 0.55, 'gWhoosh'], [RT.slam, 'mjSlab'], [RT.slam + 0.03, 'gPound'], [RT.slam + 0.1, 'whoosh'], [RT.alone, 'brSkid'], [RT.alone + 0.3, 'gWind'], [RT.burst - 0.05, 'sixTink'], [RT.burst, 'ultBoom'], [RT.burst + 0.04, 'fgShatter'], [RT.burst + 0.12, 'vgShatter'], [RT.burst + 0.2, 'gWhoosh'], [RT.burst + 0.4, 'hbShatter'], [RT.burst + 0.62, 'cwIceRun'], [RT.burst + 0.76, 'vgCrack'], [RT.burst + 0.8, 'epGlassHum'], [RT.burst + 0.7, 'gWind'], [RT.after, 'fbChime'], [RT.after + 0.6, 'epGlassHum'], [RT.after + 1.0, 'a5Tink']);

// ---------------------------------------------------------------- the move
(function () {
  const was = MOVES.rimeSpiral, P0 = was.pair, her = (at, o) => Object.assign({ at, input: 'auto', keys: [], el: 'frost' }, o), his = (at, o) => Object.assign({ at, input: 'auto', keys: [], partner: true, mark: 1 }, o), press = (at, o) => her(at, Object.assign({ input: 'press' }, o));
  // a way over the ice through points [t, x, z, up], rounded off like a line cut in it, every 1/dt of a second. (x across the picture, z towards us, from the middle of them)
  const spline = (W, dt = 1 / 30) => { const K = []; for (let i = 0; i < W.length - 1; i++) { const a = W[Math.max(0, i - 1)], b = W[i], c = W[i + 1], d = W[Math.min(W.length - 1, i + 2)], n = Math.max(1, Math.round((c[0] - b[0]) / dt)); for (let k = 0; k < n; k++) { const u = k / n, h = j => { const m0 = (c[j] - a[j]) / (c[0] - a[0] || 1) * (c[0] - b[0]), m1 = (d[j] - b[j]) / (d[0] - b[0] || 1) * (c[0] - b[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[j] + (u3 - u2) * m1; }; K.push([b[0] + (c[0] - b[0]) * u, h(1), h(2), Math.max(0, h(3)), b[4]]); } } const z = W[W.length - 1]; K.push([z[0], z[1], z[2], z[3], z[4]]); return K; };
  const setup = (S, A, J) => {
    const m = S.mem, H = A.home.actor, n = J.n, wd = i => { const v = J.of(i).v, s = v.st || {}; return clamp((s.w || 60) * (s.sc || 1) * 0.3, 14, 62); }, big = Math.max(...S.foes.map((u, i) => wd(i))), sp = n < 2 ? 0 : clamp(big * 2.35, 50, 92);
    m.ox = 356; m.sz = clamp((n < 2 ? big + 26 : sp + big * 0.7) / 62, 0.95, 1.5); m.a0 = -rzFw(RT.cross).a;
    // where each of them is stopped, when, how high the frost gets, and how the blows rock it
    const spot = { 1: [[0, -0]], 2: [[-0.8, 0.14], [0.82, -0.2]], 3: [[-1, 0.34], [0.03, -0.72], [1.03, 0.3]] }[n] || [[-1, 0.3], [0.02, -0.75], [1.03, 0.25], [0.1, 0.8]];
    m.F = S.foes.map((u, i) => { const p = spot[i % spot.length], hv = J.of(i).w < 0.5; return { x: p[0] * sp, z: p[1] * sp, w: wd(i), t: RT.grab[i % 3], run: hv ? 26 : 236 + 34 * i, up: [], hit: [] }; });
    // and where the rose pushes them to while it shuts: one of them right in the middle, the others close on both sides of it (seen from where we'll be when he comes down)
    { const a = rzBuildCam(RT.stab).a - m.a0, c = Math.cos(a), s = Math.sin(a), px = F => F.x * c + F.z * s, by = m.F.map((F, i) => i).sort((i, j) => px(m.F[i]) - px(m.F[j])), k = n % 2 ? n >> 1 : Math.abs(px(m.F[by[n / 2]])) < Math.abs(px(m.F[by[n / 2 - 1]])) ? n / 2 : n / 2 - 1; m.mid = by[k]; by.forEach((i, j) => { const e = j - k, F = m.F[i], x = e ? Math.sign(e) * (0.45 + 0.55 * Math.abs(e)) * sp : 0, z = e ? (e & 1 ? -0.16 : 0.2) * sp * Math.sign(e) : 0; F.rs = Math.sign(e); F.rx = x * c - z * s; F.rz = x * s + z * c; }); }
    m.on = (i, T) => { const F = m.F[i], C = rzFc(T, S), p = rzAt(C, F.x, 0, F.z), d = F.t - T; return [p[0] + (d > 0 ? F.run * d / (F.t - RT.out) : 0), p[1]]; };
    const E = (i, t) => { const F = m.F[J.i(i)], a = rzFw(t).a; return { x: F.x * Math.cos(a) + F.z * Math.sin(a), z: F.z * Math.cos(a) - F.x * Math.sin(a) }; };
    m.hits = []; const hit = (t, i, o) => { i = J.i(i); m.hits.push(Object.assign({ t, i, y: Math.min(J.of(i).hy, 60), s: 36, n: Math.round(t * 100) }, o)); m.F[i].hit.push([t, (o.dir || 0) * (o.deg || 13)]); }, up = (i, t, v) => m.F[J.i(i)].up.push([t, v]);
    J.each(i => up(i, m.F[i].t, 0.13));
    [0, 1, 2].forEach(k => { hit(RT.cut[k], k, { dir: 1, y: 18 + 6 * k, a: -0.06 }); up(k, RT.cut[k], 0.24); hit(RT.ridge[k], 2 - k, { ice: 1, s: [46, 58, 0][k], deg: [15, 15, 24][k], dir: [1, -1, 1][k], fan: [0.6, -0.3, 0][k], kind: [1, 0, 0][k], puff: [40, 60, 120][k], pd: [1, -0.6, 0][k], full: k > 1 }); up(2 - k, RT.ridge[k], 0.4); hit(RT.lance[k], 2 - k, { ice: 1, s: [34, 36, 44][k], dir: 1, deg: 24, kind: 2, puff: 86, full: 1, sl: 1 }); up(2 - k, RT.lance[k], 0.58); hit(RT.under[k], k, { dir: 1, y: 40, a: -0.32, L: 128 }); hit(RT.race[k], 2 - k, { dir: -1, y: 30, a: 0.05, L: 130 }); });
    J.each(i => { up(i, RT.land + 0.06, 0.72); hit(RT.land + 0.03, i, { ice: 1, s: 44, deg: 0, puff: 50 }); hit(RT.cross, i, { dir: 1, y: Math.min(J.of(i).hy, 60) - 6, L: 150, s: 46 }); up(i, RT.cross, 0.86); up(i, RT.laps[4] + 0.2 + 0.1 * i, 1.02); m.F[i].hit.sort((a, b) => a[0] - b[0]); m.F[i].up.sort((a, b) => a[0] - b[0]); });
    J.each(i => { const L = J.of(i), F = m.F[i]; J.carry(i, RT.out - 0.3, T => { const p = m.on(i, Math.max(T, RT.out)); let h = 0; for (const e of F.hit) { const d = T - e[0]; if (d > 0 && d < 0.4) h = Math.max(h, 1 - d / 0.4); } return { x: p[0], y: p[1], up: 0, roll: 0, hurt: h * (1 - 0.6 * rzHigh(S, i, T)) }; }); J.carry(i, RT.after, () => ({ x: L.x, y: L.y, up: 0, roll: 0 })); DuoFoe.act(S, i, F.t + 0.3, 'strike', { lead: F.t + 0.3 - RT.out }).act(S, i, F.t, 'hold').act(S, i, F.t + 0.24, 'wind', { t: 0.7, shake: 1 }).act(S, i, RT.land + 0.12, 'hold'); });
    // the two of them: together down the ice at them, apart round both sides; he takes her by the hand and she goes round him; up over his head; thrown right across
    // them, him cutting underneath; round the back, and through the middle, crossing
    const e = (i, t, dz, dx = 0) => { const p = E(i, t); return [t, p.x + dx, p.z + dz, 0]; }, pv = [[RT.take, 142, 96], [RT.swing, 116, 104], [RT.ridge[1], 0, 112], [RT.ridge[2], -74, 106], [RT.gather, -128, 86]].map(p => [...p, 0]), [T1, T2, T3] = [RT.lift, RT.held, RT.toss];
    const he = [[RT.out, -206, 66, 0], [4.55, -172, 86, 0], [5.0, -140, 102, 0], [5.25, -112, 70, 0], e(0, RT.cut[0], 34), e(1, RT.cut[1], 44), e(2, RT.cut[2], 30), [5.95, 168, 26, 0], [6.1, 192, 46, 0], ...pv, [T1, -166, 62, 0], [T2, -176, 54, 0], [8.9, -168, 52, 0], [T3, -140, 60, 0], [9.62, -112, 66, 0], e(0, RT.under[0], 34), [RT.under[1], E(1, RT.under[1]).x, 78, 0], e(2, RT.under[2], 40), [10.36, 162, 20, 0], [10.56, 212, 14, 0], [10.74, 176, 66, 0], e(2, RT.race[0], 46), [RT.race[1], E(1, RT.race[1]).x, 84, 0], e(0, RT.race[2], 44), [11.2, -148, 34, 0], [RT.cross - 0.08, -104, 74, 0], [RT.cross, -4, 90, 0], [RT.top + 0.06, 130, 52, 0]];
    const sh = [[RT.out, -254, 98, 0], [4.55, -216, 112, 0], [4.95, -180, 84, 0], [5.2, -146, 0, 0], [5.45, -92, -98, 0], [5.7, 30, -122, 0], [5.95, 142, -74, 0], [6.12, 186, 20, 0], [RT.take, 150, 74, 0], [RT.gather, -110, 92, 0], [T1 - 0.06, -152, 64, 2], [T2, -174, 55, 42], [8.9, -166, 53, 43], [T3 - 0.08, -142, 60, 34], [T3, -138, 60, 46], [T3 + 0.3, -62, 40, 122], [10.02, 16, 20, 148], [10.3, 98, 30, 90], [RT.land, 150, 50, 0], [10.72, 204, 66, 0], [10.92, 214, 108, 0], [11.12, 150, 142, 0], [RT.cross, 0, 112, 0], [RT.top + 0.06, -122, 72, 0]];
    const w = spline(he), v = spline(sh), ph = t => -Math.PI / 2 - (t - RT.ridge[1]) / 0.46 * TAU, rad = t => 58 * rzS(RT.take, RT.swing + 0.06, t) * (1 - 0.72 * rzS(RT.gather - 0.12, RT.gather, t)); m.trk = [[], []];
    const put = (K, out, flips, k) => { let f = false; K.forEach((p, i) => { const C = rzFw(p[0]); C.x = m.ox; const c = rzAt(Object.assign({}, C, { a: 0 }), p[1], p[3], p[2]), g = rzAt(Object.assign({}, C, { a: 0 }), p[1], 0, p[2]), N = K[Math.min(K.length - 1, i + 1)], vx = N[1] - p[1]; if (Math.abs(vx) > 1.5) f = vx < 0; const F = flips(p[0]); out.push([p[0], g[0], g[1], 'lin', g[1] - c[1], F == null ? f : F]); const a = C.a; m.trk[k].push(p[3] > 2 ? null : [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)]); }); };
    // round him on the end of his arm
    const g0 = RT.swing - 0.12, g1 = RT.gather + 0.02, hw = t => { let i = 0; while (i < w.length - 2 && w[i + 1][0] <= t) i++; const a = w[i], b = w[i + 1], u = clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }, v2 = v.filter(p => p[0] < g0 || p[0] > g1); for (let t = g0; t < g1; t += 1 / 60) { const c = hw(t), f = ph(t), R = rad(t); v2.push([t, c[0] + Math.cos(f) * R, c[1] + Math.sin(f) * R, 6 * Math.abs(Math.cos(f)) * R / 58]); } v2.sort((a, b) => a[0] - b[0]);
    const spin = (t, a, L) => { if (t < a || t >= L[L.length - 1]) return null; let k = 0; while (L[k] <= t) k++; return k % 2 === 1; }, hold = [T2 - 0.12, 8.5, 8.6, 8.78, 8.87, 9.03, 9.12, 9.3, 9.42], up3 = t => { const d = t - T3 - 0.03; return d < 0 || t > RT.land - 0.1 ? null : (Math.floor(d / 0.073) & 3) > 1; };
    const inSw = t => t > RT.swing - 0.04 && t < g1, pa = [], ac = []; put(w, pa, t => inSw(t) ? Math.cos(ph(t)) < 0 : t > T2 - 0.12 && t < 9.42 ? spin(t, T2 - 0.12, hold) : t > RT.gather && t < T3 + 0.1 ? false : null, 0); put(v2, ac, t => inSw(t) ? Math.cos(ph(t)) < 0 : t > T2 - 0.12 && t < 9.42 ? spin(t, T2 - 0.12, hold) : t > RT.gather && t < T3 ? false : t < T3 ? null : up3(t) != null ? up3(t) : t > RT.land - 0.11 && t < 10.98 ? true : null, 1);
    m.roll = { actor: T => inSw(T) ? -(36 + 36 * Math.abs(Math.cos(ph(T)))) * rzS(g0, RT.swing + 0.08, T) * (1 - rzS(RT.gather - 0.1, RT.gather, T)) : T > T1 && T < T3 ? 0 : T > T3 && T < RT.land ? 9 * Math.sin((T - T3) * 17) : null, partner: T => inSw(T) ? -8 : T > T1 && T < T3 ? 0 : null };
    m.fast = [[RT.cut[0] - 0.2, RT.cut[2] + 0.16], [RT.swing, RT.gather], [RT.under[0] - 0.14, RT.under[2] + 0.16], [RT.race[0] - 0.12, RT.top]]; m.twirl = [[T2 - 0.1, T3 - 0.06, 15, 1], [T3 + 0.04, RT.land, 26, 0.85]];
    // her ice: what her hand draws behind her at the far side of each turn, and the ring she comes down in
    m.ice = []; const back = (t, x, z) => { const a = rzFw(t).a; return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]; }; RT.ridge.forEach((t0, k) => { for (let i = 0; i < 15; i++) { const u = i / 14, t = t0 - 0.115 + 0.23 * u, c = hw(t), f = ph(t), h = hash2(i, k, 1001), R = 84 + 8 * h, [x, z] = back(t, c[0] + Math.cos(f) * R, c[1] + Math.sin(f) * R), [dx, dz] = back(t, Math.cos(f), Math.sin(f)); m.ice.push({ t: t + 0.02, x, z, dx: dx * 15 - dz * 6 * (i % 2 ? 1 : -1), dz: dz * 15, h: (13 + 25 * Math.sin((u * 0.8 + 0.14) * Math.PI)) * (0.75 + 0.5 * h) * [1, 1.6, 1.05][k], r: (5 + 4 * h) * [1, 1.3, 1.2][k], i: i + k * 20, k: i % 4 === 3 ? 1 : 0 }); } });
    // the wave, the lances where they stuck, and what each of them did to the ice
    { const t = RT.ridge[2], p = E(0, t), i0 = J.i(0), W = wd(i0), H = clamp(J.of(i0).tall * 1.42, 84, 168), [x, z] = back(t, p.x - W * 0.5 - H * 0.34, p.z - W * 0.5 - (n < 3 ? 58 : 20)), [ax, az] = back(t, 0.5, -0.87), [nx, nz] = back(t, 0.87, 0.5), [x2, z2] = back(t, p.x + W * 0.5 - H * 0.2, p.z - W * 0.9 - (n < 3 ? 104 : 74)); m.wave = [{ t: t - 0.13, x, z, ax, az, nx, nz, L: W * 1.2 + 40, H: H * 1.08, s: 1 }, { t: t - 0.03, x: x2, z: z2, ax, az, nx, nz, L: W + 30, H: H * 0.7, s: 2 }]; m.marks = [{ t, x: x + nx * 14, z: z + nz * 14, r: 96, n: 12, s: 40 }]; }
    J.each(i => m.marks.push({ t: m.F[i].t, x: m.F[i].x, z: m.F[i].z + 8, r: 34 + m.F[i].w * 0.6, n: 8, s: 41 + i })); RT.lance.forEach((t, k) => { const p = E(2 - k, t), i = J.i(2 - k), one = n < 3 ? [-0.7, 0.5, 0][k] * wd(i) : 0, [x, z] = back(t, p.x - 4 + one, p.z + 12 + 2 * k), [dx, dz] = back(t, -72, 5), L = clamp(J.of(i).tall / 74, 0.8, 1.5); m.ice.push({ t, x, z, dx: dx * L * 1.15, dz: dz * L, h: 74, r: 14, i: 200 + k, k: 0, lance: 1, a: 0.16 }); m.marks.push({ t, x, z, r: 62, n: 10, s: 50 + k, p: 9 }); }); { const [x, z] = back(RT.land, 150, 50); m.marks.push({ t: RT.land, x, z, r: 120, n: 14, s: 60, p: 0 }); }
    const la = back(RT.land, 150, 50), l0 = Math.atan2(la[0], la[1]), RR = 88 * m.sz; for (let i = 0; i < 34; i++) { const f = i / 34 * TAU, h = hash2(i, 9, 1001), a = l0 + f, d = Math.abs(rzWrap(f)) / Math.PI, R = RR + (i % 2 ? 9 : -4); m.ice.push({ t: RT.land + 0.01 + 0.2 * d, x: Math.sin(a) * R, z: Math.cos(a) * R, dx: Math.sin(a) * 14 * (i % 2 ? 1.5 : 0.5), dz: Math.cos(a) * 14 * (i % 2 ? 1.5 : 0.5), h: (i % 2 ? 26 : 46) * (0.75 + 0.5 * h) * (0.9 + 0.2 * m.sz) * (1 - 0.55 * Math.max(0, Math.cos(a + 0.5))), r: 6 + 4 * h, i: 80 + i, k: i % 5 === 2 ? 1 : 0 }); } { const low = Math.min(...S.foes.map((u, i) => S.J.of(i).tall)), k = clamp(low / 74, 0.42, 1) * (S.J.n === 1 ? 0.78 : 1); for (const s of m.ice) { s.h *= k; s.r *= 0.55 + 0.45 * k; } } m.ice.sort((a, b) => a.t - b.t); rzSides(S);

    // before it and after it, on the stage itself
    const a = [[0, H[0], H[1], 'cut', 240, false], [RT.in - 0.1, 320, 214, 'cut', 0, false], [RT.out - 0.002, 320, 214, 'cut', 0, false], ...ac, [RT.top + 0.08, 700, 300, 'cut', 0, false]];
    const p = [[0, 700, 206, 'cut', 0, true]]; for (let t = RT.in - 0.12; t <= RT.stop; t += 1 / 30) { const o = rzSpin(t), g = rzAt(RZ_TOP, Math.sin(o.a) * o.r, 0, Math.cos(o.a) * o.r); p.push([t, g[0], g[1] + (o.r < 60 ? 4 : 0), 'lin', 0, Math.cos(o.a) < 0]); } p.push([RT.stop, 292, 215, 'lin', 0, false], [RT.stop + 0.16, 296, 215, 'out', 0, false], [RT.out - 0.002, 296, 215, 'cut', 0, false], ...pa, [RT.top + 0.08, 700, 300, 'cut', 0, false]);
    // him going round it as it gets up, then up, over, and down through the middle
    m.run = rzRunMade(m); let fl = false, lx = null; const at3 = (t, x, y, z) => rzAt(rzRoseCam(t + 0.001, S), x, y, z), spotR = R => [Math.sin(R.a + m.a0) * R.r, Math.cos(R.a + m.a0) * R.r]; for (let t = RT.laps[0]; t < RT.laps[5]; t += STEP) { const R = rzRunner(t, S), [x, z] = spotR(R), g = at3(t, x, 0, z), c = at3(t, x, R.y, z); if (lx != null && Math.abs(g[0] - lx) > 0.4) fl = g[0] < lx; lx = g[0]; p.push([t, g[0], g[1], 'lin', g[1] - c[1], fl]); }
    // (on the back of the one under him: its feet, and how high it is there)
    const on = t => { const C = rzRoseCam(t + 0.001, S), g = rzAt(C, 0, 0, 0), j = rzJolt(S, m.mid, t), s = C.z > 0.97 ? 1 : C.z; return [g[0] + j.x * s, g[1] - (rzPerchH(S, m.mid) + j.up) * s]; };
    const top = 144 * Math.max(1, m.sz * 0.96), R5 = rzRunner(RT.laps[5], S), [x0, z0] = spotR(R5); for (let t = RT.laps[5]; t < RT.stab - 0.001; t += STEP) { const k = rzE(RT.laps[5], RT.hang, t), h = rzE(RT.hang, RT.dive, t), d = rzE(RT.dive, RT.stab, t), y = k < 1 ? lerp(R5.y, top, 1 - (1 - k) ** 2.4) : top + 8 * smooth(clamp(h * 3 - 2, 0, 1)), g = at3(t, x0 * (1 - k), y, z0 * (1 - k)), e = d ** 1.8, b = on(t); p.push([t, lerp(g[0], b[0], e), 300, 'lin', 300 - (lerp(g[1], b[1] - 22, e) + lerp(27, 48, rzS(0, 0.35, k))), false]); }
    for (let t = RT.stab; t < RT.high; t += STEP) { const b = on(t); p.push([t, b[0], 300, 'lin', 300 - (b[1] + 27), false]); } p.push([RT.high, 700, 300, 'cut', 0, false]);
    return { actor: a, partner: p };
  };
  // his poses while he holds her out: the arm straight out when she's beside him, up when she's past him
  const pivs = []; for (let t = RT.ridge[1] - 0.115 * 7, k = 0; t < RT.gather - 0.05; t += 0.115, k++) if (t > RT.swing - 0.05) pivs.push([t, k % 2 ? 'rzPivB' : 'rzPiv', 0.06]);
  const cuts = (L, a, b, c) => L.flatMap((t, k) => [[t - 0.07, a, 0.05], [t, b, 0.04, 'in'], [t + 0.06, c, 0.04, 'out']]);

  Duo.move('rimeSpiral', {
    noCut: true, dashAt: null, end: 0.9,
    // (one enemy takes 3.0 of her magic and 11.5 of his strength over the whole of it, three take 4.2 and 23.7 between them; the most of it at the very end)
    blows: [
      press(RT.grab[1], { hop: 0, all: true, wt: 4, mag: 0.2 }), ...RT.cut.map((t, k) => his(t, { hop: k, wt: 5, str: 0.6 })), press(RT.ridge[0], { hop: 2, wt: 4, mag: 0.4 }), her(RT.ridge[1], { hop: 1, wt: 4, mag: 0.4 }), her(RT.ridge[2], { hop: 0, wt: 4, mag: 0.4 }),
      press(RT.lance[0], { hop: 2, wt: 5, mag: 0.4 }), her(RT.lance[1], { hop: 1, wt: 5, mag: 0.4 }), her(RT.lance[2], { hop: 0, wt: 5, mag: 0.4 }), ...RT.under.map((t, k) => his(t, { hop: k, wt: 5, str: 0.6 })), press(RT.land + 0.03, { hop: 0, all: true, wt: 8, mag: 0.4 }), ...RT.race.map((t, k) => his(t, { hop: 2 - k, wt: 5, str: 0.6 })),
      his(RT.cross, { hop: 0, all: true, wt: 9, str: 0.5 }), ...[RT.laps[3], RT.laps[4], RT.laps[5] + 0.4].map(t => his(t, { hop: 0, all: true, wt: 3, str: 0.5 })), his(RT.stab, { hop: 0, all: true, wt: 16, str: 1.2, mark: 0 }),
      ...[0, 1, 2, 3, 4].map(k => his(RT.open + 0.3 + k * 0.42, { hop: 0, all: true, wt: 2, str: 0.1, mark: 0, quiet: true })), his(RT.burst, { hop: 0, all: true, wt: 14, str: 0.4, mark: 0, quiet: true }), his(RT.burst + 0.1, { hop: 0, all: true, wt: 18, str: 2.0, mark: 0, quiet: true, reap: 1, inflict: { id: 'frozen', n: 1 } }),
    ],
    pair: Object.assign({}, P0, {
      finish: RT.finish, path: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null, fx: null, land: null, beatLand: null,
      lines: [[2.12, 'mage', 'Ready?', 0.6], [RT.stop + 0.12, 'duelist', 'Build it.', 0.6]],
      title: [RT.stop + 0.2, [['RIME', 'mage'], ['SPIRAL', 'duelist']], 0.95],
      keys: [[0, 'idle', 0.01]],
      slow: [[RT.cut[1] - 0.04, 0.1, 0.5], [9.9, 0.22, 0.45], [RT.cross - 0.05, 0.14, 0.4], [RT.hang + 0.02, 0.36, 0.62], [RT.burst + 0.14, 0.24, 0.42]],
      shots: [
        [1.2, () => [320, 184], 1.12, 0, 0.06], [RT.stop - 0.5, () => [316, 196], 1.7, 0.6, 0.05], [RT.stop + 0.22, () => [318, 186], 1.3, 0.8, -0.02],
        ...RZ_SHOTS,
      ],
      kit: {
        setup, prep: [() => Duo.mkNoise(), () => rzNight(), () => rzBack('top'),  () => { for (const n of ['rose', 'fld', 'abv', 'ink0', 'ink1', 'ink2']) if (!RZ.S1[n]) RZ.S1[n] = { k: NaN, s: RZ.sheet(), f: null }; RZ.S1.rose.f = [RZ.sheet(), RZ.sheet()]; RZ.S1.fld.f = [RZ.sheet()]; }, ...[0, 1, 2].map(k => S => rzInkAhead(k)), ...RZ_PREP, ],
        poses: {
          actor: [[0, 'hop', 0.01], [RT.in - 0.2, 'ready', 0.01], [RT.stop + 0.3, 'wishHold', 0.3], [RT.out, 'rzhB', 0.01], [4.4, 'rzhA', 0.18], [4.68, 'rzhB', 0.18], [4.9, 'rzhLow', 0.14, 'out'], [RT.grab[2] + 0.1, 'rzhLow', 0.1], [5.6, 'rzhA', 0.2], [5.95, 'rzhB', 0.2], [RT.take, 'rzhIn', 0.14], [RT.swing + 0.04, 'rzhOut', 0.14, 'out'], [RT.gather - 0.1, 'rzhOut', 0.1], [RT.gather + 0.04, 'rzhIn', 0.12], [RT.lift - 0.06, 'rzhCr', 0.08], [RT.held - 0.06, 'rzhUp', 0.18, 'out'], ...RT.lance.flatMap(t => [[t - 0.16, 'rzhUp', 0.08], [t - 0.06, 'rzhUp2', 0.07, 'in'], [t + 0.12, 'rzhUp', 0.1, 'out']]), [RT.toss - 0.06, 'rzhCr', 0.1], ...Array.from({ length: 13 }, (_, i) => [RT.toss + 0.06 + i * 0.073, i % 2 ? 'rzhT2' : 'rzhT1', 0.02]), [RT.land - 0.03, 'rzhDn', 0.07], [RT.land + 0.08, 'rzhDn', 0.05], [RT.land + 0.24, 'rzhLand', 0.14, 'out'], [11.0, 'rzhLand', 0.1], [11.14, 'rzhA', 0.12], [RT.cross - 0.03, 'rzhLow', 0.08], [RT.page - 0.14, 'rzhIn', 0.01], [RT.page + 0.02, 'rzhCall', 0.12, 'in'], [RT.laps[0] + 0.08, 'rzhC1', 0.2], [13.4, 'rzhC1', 0.1], [13.62, 'rzhC2', 0.24, 'in'], [13.96, 'rzhC1', 0.22], [14.3, 'rzhC1', 0.1], [14.54, 'rzhC2', 0.24, 'in'], [14.94, 'rzhC3', 0.26, 'out'], [15.5, 'rzhC3', 0.1], [16.06, 'rzhC4', 0.46, 'in'], [RT.hang, 'rzhC4', 0.1], [RT.hang + 0.3, 'rzhC5', 0.3], [RT.dive + 0.04, 'rzhC5', 0.1], [RT.stab + 0.03, 'rzhCr', 0.05], [RT.stab + 0.26, 'rzhCr', 0.1], [RT.stab + 0.6, 'rzhIn', 0.3], ...RZ_POSE.actor],
          partner: [[0, 'gl', 0.01], [RT.stop - 0.12, 'dsSkid', 0.08], [RT.stop + 0.1, 'rzBook', 0.14, 'out'], [RT.out, 'rzB', 0.01], [4.4, 'rzA', 0.18], [4.68, 'rzB', 0.18], [5.0, 'rzA', 0.18], [5.3, 'rzLow', 0.12], ...cuts(RT.cut, 'rzLow', 'rzCut', 'rzCut'), [RT.cut[2] + 0.14, 'rzCutF', 0.08, 'out'], [6.05, 'rzWide', 0.16], [RT.take, 'rzIn', 0.12], ...pivs, [RT.gather + 0.02, 'rzIn', 0.08], [RT.lift - 0.04, 'rzLiftA', 0.1], [RT.held - 0.05, 'rzHold', 0.16, 'out'], [8.95, 'rzHold2', 0.2], [9.3, 'rzHold', 0.15], [RT.toss - 0.05, 'rzLiftA', 0.09], [RT.toss + 0.03, 'rzToss', 0.05, 'in'], [RT.toss + 0.18, 'rzLow', 0.1], ...cuts(RT.under, 'rzUpC', 'rzCutF', 'rzCutF'), [RT.under[2] + 0.2, 'rzWide', 0.1], [10.7, 'rzLow', 0.14], ...cuts(RT.race, 'rzLow', 'rzCut', 'rzCut'), [RT.cross - 0.1, 'rzLow', 0.08], [RT.cross, 'rzCut', 0.04, 'in'], [RT.cross + 0.08, 'rzCutF', 0.06, 'out'],
            [RT.page - 0.14, 'rzBack', 0.01], [RT.laps[0] - 0.04, 'rzLow', 0.1], ...Array.from({ length: 11 }, (_, i) => [RT.laps[0] + 0.12 + i * 0.22, ['rzA', 'rzLow', 'rzB', 'rzWide'][i % 4], 0.14]), [RT.laps[5] - 0.08, 'rzUpC', 0.08], [RT.laps[5], 'rzTuck', 0.01], [RT.hang - 0.2, 'rzTuck', 0.05], [RT.hang - 0.02, 'rzHang', 0.16, 'out'], [RT.dive - 0.02, 'rzHang2', 0.18, 'out'], [RT.dive + 0.05, 'rzHang', 0.05, 'in'], [RT.stab, 'rzPlant', 0.01], [RT.stab + 0.5, 'rzPlant', 0.1], [RT.click - 0.1, 'rzPlant2', 0.4], ...RZ_POSE.partner],
        },
        turns: { partner: [[RT.laps[5], RT.hang, 0, 900, 48, 'out'], [RT.hang, RT.stab, 180, 180, 48]], actor: [] },
        sets: [[RT.in - 0.4, 99]],
        dark: T => T >= RT.top,          // (frozen right through: no lantern burns in there)
        hides: (w, T) => { const e = typeof w === 'number'; if (T < RT.out && T > RT.in - 0.4) return e; if (T >= RT.stab && T < RT.stab + STEP * 3 || T >= RT.burst && T < RT.burst + STEP * 3) return true; return false; },
        stops: [[RT.cut[0], 0.05], [RT.cut[1], 0.05], [RT.cut[2], 0.06], [RT.ridge[0], 0.05], [RT.ridge[1], 0.05], [RT.ridge[2], 0.06], ...RT.lance.map(t => [t, 0.06]), ...RT.under.map(t => [t, 0.05]), [RT.land + 0.03, 0.1], [RT.cross, 0.12]],
        ink: [[RT.stab, { tones: ['#eaf6fc', '#0a1440', '#5a62cc'], n: -1, at: () => [320, 262], art: rzInk }], ...RZ_INKS],
        shakes: [[RT.stop, 3, 0.25, -1], ...RT.grab.map(t => [t, 4, 0.2]), ...RT.cut.map(t => [t, 3, 0.15, 1]), ...RT.ridge.map((t, k) => [t, 4 + k, 0.22]), ...RT.lance.map(t => [t, 5, 0.2, 1]), ...RT.under.map(t => [t, 3, 0.15, 1]), [RT.land + STEP, 9, 0.45], ...RT.race.map(t => [t, 3, 0.12]), [RT.cross, 8, 0.35], [RT.page, 5, 0.4], ...RT.laps.slice(1).map((t, i) => [t, 3 + i * 0.6, 0.4]), [RT.dive, 2, 0.14], [RT.stab + STEP * 4, 11, 0.5], [RT.click, 2, 0.12], ...RZ_SHAKE],
        punch: [[RT.cut[2], 0.07, 0.2], [RT.land + 0.03, 0.12, 0.3], [RT.cross, 0.12, 0.3], [RT.stab + STEP * 4, 0.16, 0.4], ...RZ_PUNCH],
        snd: [[RT.in, 'skate'], [RT.in + 0.5, 'rwSkateS'], [RT.stop - 0.08, 'brSkid'], [RT.stop, 'mgFreeze'], [RT.stop + 0.2, 'sgIceUp'], [RT.out + 0.05, 'dnSkate'], [4.4, 'skate'], [4.68, 'rwSkateS'], ...RT.grab.map(t => [t, 'mgFrostKey']), [RT.grab[1], 'mgFreeze'], ...RT.cut.map(t => [t, 'cwIceHit']), [5.3, 'rwSkateS'], [6.0, 'brSkid'], [RT.swing, 'whoosh'], ...RT.ridge.flatMap(t => [[t - 0.1, 'cwIceRun'], [t, 'sgIceUp'], [t + 0.12, 'whoosh']]), [RT.lift, 'skate'], [RT.held - 0.1, 'gWhoosh'], [RT.held + 0.02, 'pages'], ...RT.lance.flatMap(t => [[t - 0.12, 'lance'], [t, 'mgLanceHit']]), [RT.toss, 'whoosh'], [RT.toss + 0.04, 'gWhoosh'], ...RT.under.map(t => [t, 'cwIceHit']), [RT.land, 'fgShatter'], [RT.land + 0.02, 'sgIceUp'], [RT.land + 0.06, 'mjSlab'], [10.7, 'rwSkateS'], ...RT.race.map(t => [t, 'brBlink']), [RT.cross - 0.06, 'whoosh'], [RT.cross, 'cwIceHit'], [RT.cross + 0.02, 'fgShatter'],
          [RT.top + 0.04, 'dnSkate'], [RT.back, 'rwSkateS'], [RT.meet, 'brSkid'], [RT.meet + 0.06, 'epGlassHum'], [RT.meet + 0.1, 'fbChime'], [RT.page, 'pages'], [RT.page + 0.05, 'sgIceUp'], [RT.page + 0.1, 'epCrackBoom'], ...RT.laps.slice(0, 5).flatMap((t, i) => [[t, i % 2 ? 'skate' : 'rwSkateS'], [t + 0.2, 'sgIceUp'], [t + 0.42, i % 2 ? 'slzIce' : 'vgGlass'], [t + 0.6, 'hbPetal']]), [RT.laps[5], 'gWhoosh'], [RT.laps[5] + 0.4, 'mgFreeze'], [RT.laps[5] + 0.5, 'vgBigBloom'], [RT.hang + 0.02, 'mgFrostCharge'], [RT.hang + 0.1, 'sixTink'], [RT.hang + 0.4, 'mgLanceHit'], [RT.dive - 0.02, 'gWhoosh'], [RT.stab, 'ultBoom'], [RT.stab + 0.03, 'epCrackBoom'], [RT.stab + 0.26, 'vgCrack'], [RT.click, 'sixTink'], [RT.click + 0.04, 'slzCrack'], [RT.click + 0.12, 'cwIceRun'], ...RZ_SND],
        front(q, T, S) { if (T < RT.out) return; if (T < RT.top) return rzFight(q, T, S); if (T < RT.page) return rzAbove(q, T, S); if (T < RT.high) return rzRise(q, T, S); return rzEnd(q, T, S); },
        back(q, T, S) { if (T < RT.out) rzStance(q, T); },
        tick(S, T, V) { if (T > RT.in - 0.4) V.lights.length = 0; },
      },
    }),
  });
})();
