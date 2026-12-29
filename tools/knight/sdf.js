// The knight of the team move (plan 89): the shapes it's carved from and the renderer that turns them into pixels.
// Everything here runs once, on this machine, when the knight is baked (node tools/knight/bake.js). Nothing of it ships.
// A shape is { mat, id, c:[x,y,z], br, d(x,y,z), m(x,y,z,nx,ny,nz,out) }: c and br are a ball round it, d the distance to it,
// m what the surface is made of there: out[0] material, out[1] added to the light (in steps), out[2] aux 0..255.
'use strict';
const P = new Uint8Array(512); { let s = 20261226; const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = (s >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, sm = k => k * k * (3 - 2 * k), step = (a, b, x) => sm(clamp((x - a) / (b - a), 0, 1));
const hash = (i, j = 0, k = 0) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), a = X & 255, b = Y & 255, c = Z & 255;
  const A = P[a] + b, B = P[(a + 1) & 255] + b, AA = P[A & 255] + c, AB = P[(A + 1) & 255] + c, BA = P[B & 255] + c, BB = P[(B + 1) & 255] + c;
  const l = (p, q, k) => p + (q - p) * k;
  return l(l(l(P[AA & 255], P[BA & 255], u), l(P[AB & 255], P[BB & 255], u), v), l(l(P[(AA + 1) & 255], P[(BA + 1) & 255], u), l(P[(AB + 1) & 255], P[(BB + 1) & 255], u), v), w) / 255;
}
const fbm = (x, y, z, o = 3) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); t += a; a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 3.1; z = z * 2.03 + 7.9; } return s / t; };
// vectors
const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] };
// a frame: { o: origin, x, y, z: axes }. at(F, p): local to world. basis(y, near): axes round a direction
const at = (F, p) => [F.o[0] + F.x[0] * p[0] + F.y[0] * p[1] + F.z[0] * p[2], F.o[1] + F.x[1] * p[0] + F.y[1] * p[1] + F.z[1] * p[2], F.o[2] + F.x[2] * p[0] + F.y[2] * p[1] + F.z[2] * p[2]];
const dir = (F, p) => V.sub(at(F, p), F.o);
const basis = (y, near = [0, 0, 1]) => { y = V.norm(y); let x = V.cross(y, near); if (V.len(x) < 1e-4) x = V.cross(y, [1, 0, 0.1]); x = V.norm(x); return { x, y, z: V.cross(x, y) }; };
// turns, in degrees: yaw about y (left to right), pitch about x (positive leans back), roll about z
function turn(F, yaw = 0, pitch = 0, roll = 0) { const r = Math.PI / 180, R = (a, b, k) => { const c = Math.cos(k * r), s = Math.sin(k * r); return [V.add(V.mul(a, c), V.mul(b, s)), V.add(V.mul(b, c), V.mul(a, -s))]; }; let { o, x, y, z } = F; if (yaw) [z, x] = R(z, x, yaw); if (pitch) [z, y] = R(z, y, pitch); if (roll) [x, y] = R(x, y, roll); return { o, x, y, z }; }
const move = (F, p) => ({ o: at(F, p), x: F.x, y: F.y, z: F.z });
const world = o => ({ o: o || [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
const smax = (a, b, k) => { const h = clamp(0.5 + 0.5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h); };

// ---- shapes
let ID = 1; const M = {};          // materials are named in model.js
// a shape in a frame: fn(x, y, z) in its own axes
function local(F, br, mat, fn, m, c) { const { o, x, y, z } = F, s = { mat, id: ID++, c: c ? at(F, c) : o, br, F }; s.d = (X, Y, Z) => { X -= o[0]; Y -= o[1]; Z -= o[2]; return fn(X * x[0] + Y * x[1] + Z * x[2], X * y[0] + Y * y[1] + Z * y[2], X * z[0] + Y * z[1] + Z * z[2]); };
  s.m = m ? (X, Y, Z, nx, ny, nz, out) => { X -= o[0]; Y -= o[1]; Z -= o[2]; out[0] = mat; m(X * x[0] + Y * x[1] + Z * x[2], X * y[0] + Y * y[1] + Z * y[2], X * z[0] + Y * z[1] + Z * z[2], out, nx * x[0] + ny * x[1] + nz * x[2], nx * y[0] + ny * y[1] + nz * y[2], nx * z[0] + ny * z[1] + nz * z[2]); } : (X, Y, Z, nx, ny, nz, out) => { out[0] = mat; }; return s; }
// a burnt log from a to b: bark in plates, cracks with embers down in them, cut ends with rings
function log(a, b, r, o = {}) {
  const L = V.len(V.sub(b, a)), F = Object.assign({ o: a }, basis(V.sub(b, a), o.near || [0.3, 0.2, 1])), seed = o.seed != null ? o.seed : ID * 7.31, r2 = o.r2 != null ? o.r2 : r * 0.92, heat = o.heat != null ? o.heat : 0.5, mat = o.mat || M.bark, bump = o.bump != null ? o.bump : 1, bend = o.bend || 0, fq = o.fq || 1;
  const crack = (x, y, z) => { const l = Math.hypot(x, z) || 1, s = 3.1 / Math.sqrt(r) * fq, n = noise(x / l * r * s * 1.7 + seed, y * s * 0.42 + seed, z / l * r * s * 1.7), n2 = noise(x / l * r * s * 3 + seed, y * s * 1.5, z / l * r * s * 3 + seed); return Math.min(Math.abs(n * 2 - 1) * 3.4, Math.abs(n2 * 2 - 1) * 2.2 + 0.25, 1); };
  return local(F, L / 2 + r * 1.2 + Math.abs(bend), mat, (x, y, z) => { const u = y / L; if (bend) x -= bend * 4 * u * (1 - u); const R = lerp(r, r2, clamp(u, 0, 1)), rad = Math.hypot(x, z), dx = rad - R + 0.03, dy = Math.abs(y - L / 2) - L / 2 + 0.03; let d = Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - 0.03; if (d < 0.12 && dy < 0.02) d += (1 - crack(x, y, z)) * 0.045 * bump * Math.min(1, r * 4) - 0.01; return d * 0.85; },
    (x, y, z, out, nx, ny, nz) => { if (bend) { const u = y / L; x -= bend * 4 * u * (1 - u); } if (Math.abs(ny) > 0.72 && (y < 0.04 || y > L - 0.04)) { const rad = Math.hypot(x, z) / r, rg = rad * 4.2 + noise(x * 5 / r, z * 5 / r, seed) * 0.9; out[0] = M.cut; out[1] = (rg % 1 < 0.34 ? -1.6 : 0) - (rad > 0.84 ? 2 : 0); if (rad < 0.3 && heat > 0.3) { out[0] = M.ember; out[2] = 200 * (1 - rad); } return; }
      const k = crack(x, y, z); if (k < 0.3) { const h = noise(x * 1.9 + seed, y * 0.9 + seed, z * 1.9) + heat - 0.72; if (h > 0) { out[0] = M.ember; out[2] = clamp(h * 300 + (0.3 - k) * 260, 20, 235); } else out[1] = -2; } else out[1] = (noise(x * 9, y * 2.4, z * 9 + seed) - 0.5) * 1.5; }, [0, L / 2, 0]);
}
// a ring stone: a ball with flats knocked off it
function stone(F, s, o = {}) {
  const seed = Math.round(o.seed != null ? o.seed : ID * 13), n = o.n || 11, N = [], R = Math.max(...s); for (let i = 0; i < n; i++) { const a = i * 2.39996 + hash(seed, i) * 0.9, y = 1 - 2 * (i + 0.5) / n + (hash(seed, i, 2) - 0.5) * 0.25, q = Math.sqrt(Math.max(0, 1 - y * y)); N.push([Math.cos(a) * q, y, Math.sin(a) * q, 0.68 + 0.24 * hash(seed, i, 3)]); }
  const mn = Math.min(...s);
  return local(F, R * 1.05, o.mat || M.stone, (x, y, z) => { x /= s[0]; y /= s[1]; z /= s[2]; let d = Math.hypot(x, y, z) - 1; for (const p of N) d = smax(d, x * p[0] + y * p[1] + z * p[2] - p[3], 0.05); return d * mn * 0.92; },
    (x, y, z, out) => { const v = noise(x * 6 / R + seed, y * 6 / R, z * 6 / R); out[1] = v > 0.68 ? 0.8 : v < 0.3 ? -0.8 : 0; const c = Math.abs(noise(x * 2.6 / R + seed, y * 2.6 / R + 9, z * 2.6 / R) * 2 - 1); if (c < 0.05) { out[1] = -2.6; if (o.heat) { out[0] = M.ember; out[2] = 170; } } });
}
// a crystal plate: many flats, its corners lit. N: list of [nx, ny, nz, h] in its frame
function gem(F, br, mat, edge, N, o = {}) {
  const Q = N.map(p => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l, p[3]]; }), rd = o.round || 0.012, grow = o.grow;
  return local(F, br, mat, (x, y, z) => { let d = -1e9; for (const p of Q) { const e = x * p[0] + y * p[1] + z * p[2] - p[3]; if (e > d) d = e; } return d - rd; },
    (x, y, z, out) => { let a = -1e9, b = -1e9; for (const p of Q) { const e = x * p[0] + y * p[1] + z * p[2] - p[3]; if (e > a) { b = a; a = e; } else if (e > b) b = e; } if (a - b < (o.trim || 0.035)) { out[0] = edge; out[1] = 1; } else { const v = noise(x * 2.2 + F.o[0] * 3, y * 2.2 + x, z * 2.2); out[1] = (v > 0.62 ? 1 : 0) - (o.dark || 0); } if (grow) out[2] = grow(x, y, z); }, o.c);
}
// a ball stretched along its axes
function ball(F, s, mat, m, bump) { const mn = Math.min(...s), R = Math.max(...s); return local(F, R * 1.05 + (bump ? 0.2 : 0), mat, (x, y, z) => { const k0 = Math.hypot(x / s[0], y / s[1], z / s[2]), k1 = Math.hypot(x / (s[0] * s[0]), y / (s[1] * s[1]), z / (s[2] * s[2])) || 1e-6; let d = k0 * (k0 - 1) / k1; if (bump && d < 0.3) d += bump(x, y, z); return d * (bump ? 0.7 : 0.95); }, m); }
// a round bar from a to b
function bar(a, b, r, mat, m, r2) { const L = V.len(V.sub(b, a)), F = Object.assign({ o: a }, basis(V.sub(b, a))); r2 = r2 == null ? r : r2; return local(F, L / 2 + Math.max(r, r2), mat, (x, y, z) => { const t = clamp(y / L, 0, 1); return (Math.hypot(x, y - t * L, z) - lerp(r, r2, t)) * 0.95; }, m, [0, L / 2, 0]); }
// a hoop round y: radius R, a flat band half as tall as h
function hoop(F, R, h, th, mat, m) { return local(F, Math.hypot(R + th, h), mat, (x, y, z) => { const a = Math.abs(Math.hypot(x, z) - R) - th, b = Math.abs(y) - h; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.01; }, m); }
// a rib: part of an ellipse round y, from the back round to a0 degrees off the front. side 1 or -1. droop: how far its front end hangs
function rib(F, sx, sz, r, side, a0, droop, seed) { const A = Math.PI - a0 * Math.PI / 180, sv = (sx + sz) / 2; return local(F, Math.max(sx, sz) + r * 2 + Math.abs(droop), M.bark, (x, y, z) => { x *= side; let a = Math.atan2(x / sx, -z / sz); if (a < -0.25) a = z > 0 ? A : -0.1; a = clamp(a, -0.1, A); const ex = Math.sin(a) * sx, ez = -Math.cos(a) * sz, k = a / A, ey = -droop * k * k, w = r * (1.12 - 0.42 * k * k) * (0.86 + 0.28 * noise(a * 4 + seed, seed, 1)); return (Math.hypot(x - ex, y - ey, z - ez) - w) * 0.8; },
    (x, y, z, out) => { const v = Math.abs(noise(x * 5 + seed, y * 9, z * 5) * 2 - 1); if (v < 0.14) { const h = noise(x * 2 + seed, y * 2, z * 2); if (h > 0.42) { out[0] = M.ember; out[2] = 120 + 200 * (h - 0.42); } else out[1] = -1.5; } else out[1] = (noise(x * 8 + seed, y * 12, z * 8) - 0.5) * 1.4; }); }

// ---- the picture
// cam: { o, yaw, pitch, f (pixels), W, H, cx, cy, cyl }. cyl: rows are angles, so a tall picture can be scrolled like a tilt of the head
function camera(c) { const r = Math.PI / 180, F = turn(world(c.o), c.yaw || 0, 0, 0), fw = V.mul(F.z, -1), rt = F.x, up = [0, 1, 0], cx = c.cx != null ? c.cx : c.W / 2, cy = c.cy != null ? c.cy : c.H / 2, p0 = (c.pitch || 0) * r;
  const cp = Math.cos(p0), sp = Math.sin(p0), f2 = [fw[0] * cp, sp, fw[2] * cp], u2 = [-fw[0] * sp, cp, -fw[2] * sp];
  const ray = c.cyl ? (x, y) => { const a = p0 + (cy - y) / c.f, u = (x - cx) / c.f, ca = Math.cos(a), sa = Math.sin(a), l = Math.hypot(1, u); return [(fw[0] * ca + rt[0] * u) / l, sa / l, (fw[2] * ca + rt[2] * u) / l]; } : (x, y) => { const u = (x - cx) / c.f, v = (cy - y) / c.f, l = Math.hypot(1, u, v); return [(f2[0] + rt[0] * u + u2[0] * v) / l, (f2[1] + u2[1] * v) / l, (f2[2] + rt[2] * u + u2[2] * v) / l]; };
  const project = p => { const q = V.sub(p, c.o), X = V.dot(q, rt); if (c.cyl) { const Z = V.dot(q, fw), a = Math.atan2(q[1], Z), D = Math.hypot(Z, q[1]); return [cx + X / D * c.f, cy - (a - p0) * c.f, D]; } const Z = V.dot(q, f2); return [cx + X / Z * c.f, cy - V.dot(q, u2) / Z * c.f, Z]; };
  return { ray, project, o: c.o, f: c.f, W: c.W, H: c.H, fw: f2, rt, up: u2 }; }
// shade rows y0..y1 of a list of shapes. all: shapes that throw shade on it. L: { key:[x,y,z], rim:[x,y,z], fires:[[x,y,z,strength,reach]] }
function render(list, all, cam, L, y0, y1) {
  const W = cam.W, h = y1 - y0, T = 16, mat = new Uint8Array(W * h), sh = new Uint8Array(W * h), wm = new Uint8Array(W * h), aux = new Uint8Array(W * h), dep = new Float32Array(W * h).fill(1e9), ids = new Uint16Array(W * h), rim = new Uint8Array(W * h), out = [0, 0, 0], key = V.norm(L.key), rm = V.norm(L.rim);
  const near = (li, x, y, z, best) => { for (let i = 0; i < li.length; i++) { const s = li[i], dx = x - s.c[0], dy = y - s.c[1], dz = z - s.c[2], b = best + s.br; if (dx * dx + dy * dy + dz * dz > b * b && best + s.br > 0) continue; const d = s.d(x, y, z); if (d < best) best = d; } return best; };
  for (let ty = 0; ty < h; ty += T) for (let tx = 0; tx < W; tx += T) {
    const rc = cam.ray(tx + T / 2, y0 + ty + T / 2), re = cam.ray(tx, y0 + ty), sp = Math.hypot(rc[0] - re[0], rc[1] - re[1], rc[2] - re[2]) * 1.15, li = []; let t0 = 1e9, t1 = 0;
    for (const s of list) { const q = V.sub(s.c, cam.o), t = V.dot(q, rc), D = V.len(q); if (t < -s.br) continue; const off = Math.sqrt(Math.max(0, D * D - t * t)); if (off > s.br + sp * D * 1.05 + 0.02) continue; li.push(s); t0 = Math.min(t0, D - s.br); t1 = Math.max(t1, D + s.br); }
    if (!li.length) continue; t0 = Math.max(0.05, t0);
    for (let yy = ty; yy < Math.min(h, ty + T); yy++) for (let xx = tx; xx < Math.min(W, tx + T); xx++) {
      const r = cam.ray(xx + 0.5, y0 + yy + 0.5); let t = t0, hit = null, px, py, pz, eps = 0.0006;
      for (let n = 0; n < 150 && t < t1; n++) { px = cam.o[0] + r[0] * t; py = cam.o[1] + r[1] * t; pz = cam.o[2] + r[2] * t; let best = 1e9, bs = null; for (let i = 0; i < li.length; i++) { const s = li[i], dx = px - s.c[0], dy = py - s.c[1], dz = pz - s.c[2], b = best + s.br; if (dx * dx + dy * dy + dz * dz > b * b && b > 0) continue; const d = s.d(px, py, pz); if (d < best) { best = d; bs = s; } } if (L.floor != null && best < L.floor - py) best = Math.max(best, Math.min(0.4, L.floor - py)); if (best < Math.max(eps, 0.0007 * t)) { hit = bs; break; } t += Math.max(best * 0.9, 0.001 * t * 0.5); }
      if (!hit) continue; const i = yy * W + xx, e = Math.max(0.004, 0.0009 * t), D = (x, y, z) => near(li, x, y, z, 1e9), a1 = D(px + e, py - e, pz - e), a2 = D(px - e, py - e, pz + e), a3 = D(px - e, py + e, pz - e), a4 = D(px + e, py + e, pz + e);
      let nx = a1 - a2 - a3 + a4, ny = -a1 - a2 + a3 + a4, nz = -a1 + a2 - a3 + a4; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      out[0] = hit.mat; out[1] = 0; out[2] = 0; hit.m(px, py, pz, nx, ny, nz, out); let ao = 0; for (let k = 1; k <= 4; k++) { const q = 0.09 * k * k * 0.8; ao += Math.max(0, q - near(all, px + nx * q, py + ny * q, pz + nz * q, q)) / q * (0.42 - 0.07 * k); } ao = clamp(1 - ao, 0, 1);
      const kd = nx * key[0] + ny * key[1] + nz * key[2]; let sd = 1; if (kd > 0) { let s = 0.06; for (let k = 0; k < 14 && s < 5; k++) { const q = near(all, px + key[0] * s + nx * 0.02, py + key[1] * s + ny * 0.02, pz + key[2] * s + nz * 0.02, 1); if (q < 0.004) { sd = 0; break; } sd = Math.min(sd, 7 * q / s); s += Math.max(q, 0.05); } }
      let v = 0.13 + 0.12 * (ny * 0.5 + 0.5) + Math.max(0, kd) * 0.72 * sd; v *= 0.35 + 0.65 * ao;
      let w = 0; for (const f of L.fires) { const dx = f[0] - px, dy = f[1] - py, dz = f[2] - pz, D2 = Math.hypot(dx, dy, dz), c = (nx * dx + ny * dy + nz * dz) / D2; w += Math.max(0, c * 0.85 + 0.15) * f[3] / (1 + (D2 / f[4]) ** 2); } w *= 0.3 + 0.7 * ao;
      const fr = 1 + (nx * r[0] + ny * r[1] + nz * r[2]), rr = Math.max(0, nx * rm[0] + ny * rm[1] + nz * rm[2]) * Math.pow(fr, 1.6);
      mat[i] = out[0]; sh[i] = clamp(Math.floor(v * 8 + out[1] * 0.8 + 0.2), 0, 7); wm[i] = clamp(Math.floor(w * 4 + out[1] * 0.25), 0, 3); aux[i] = clamp(out[2], 0, 255); dep[i] = t; ids[i] = hit.id; rim[i] = rr > 0.3 ? 1 : 0;
    }
  }
  return { mat, sh, wm, aux, dep, ids, rim };
}
module.exports = { P, clamp, lerp, sm, step, hash, noise, fbm, V, at, dir, basis, turn, move, world, smax, M, local, log, stone, gem, ball, bar, hoop, rib, camera, render, resetId: () => { ID = 1; }, nextId: () => ID++ };
