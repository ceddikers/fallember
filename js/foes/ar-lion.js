'use strict';
// THE LION AND THE MAN: the lion's body, its braid and the man (docs/plan/87-arena-stone-fire-sky.md 2.5). Moves: ar-lion-moves.js. What they do in each of them: ar-lion-fx.js and ar-lion-up.js. The place: js/fields-arena-grass.js.
//
// THE LION is bones in three directions with about fifty round shapes run together over them, worked out again for every picture: it can be turned any way, and its feet stay where they stand. World: x to our right, h up, z toward us (a floor row of the stage is LMN_KZ of a z).
//   LMN_REST    the numbers it's made of. x y where the middle of it stands · z how far off the ground it is · hh how high its middle is over its feet (100 standing, 34 lying) · th which way it faces (PI our left, PI / 2 us) · ph its front up · ro rolled onto its right side
//               be curled to its left · ar its back arched up · np ny its neck up, to its left · hp hy hr its head the same · tu td its tail up, and to its left · br breathing in · ey its eyes open · sq how big its eyes glow
//   its feet    a front left, b front right, c hind left, d hind right: aw 1: the foot's at ax ay (floor row) az (how high). aq 1: it's where af ah as say, from its own shoulder or hip (in a leap, lying on its side). Otherwise the feet look after themselves (lmnFeet)
//   lmnBones(P, feet)  every joint · lmnLion(B, R, o) paints it into B (lmnBuf)
const LMN_KZ = 0.36, LMN_KY = 0.94, LMN_LS = 62, LMN_HS = 1.14;
const lmnFrame = (th, ph, ro) => { const ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph), cr = Math.cos(ro), sr = Math.sin(ro), F = [ct * cp, sp, st * cp], l = [st, 0, -ct], u = [F[1] * l[2] - F[2] * l[1], F[2] * l[0] - F[0] * l[2], F[0] * l[1] - F[1] * l[0]]; return { F, L: [l[0] * cr + u[0] * sr, l[1] * cr + u[1] * sr, l[2] * cr + u[2] * sr], U: [u[0] * cr - l[0] * sr, u[1] * cr - l[1] * sr, u[2] * cr - l[2] * sr] }; };
const lmnP = (O, M, f, h, s) => [O[0] + M.F[0] * f + M.U[0] * h + M.L[0] * s, O[1] + M.F[1] * f + M.U[1] * h + M.L[1] * s, O[2] + M.F[2] * f + M.U[2] * h + M.L[2] * s], lmnMx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], lmnD = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), lmnN = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// a point of the world on the stage. y0: the floor row z is counted from
const lmnXY = (p, y0) => ({ x: p[0], y: y0 - p[1] * LMN_KY + p[2] * LMN_KZ, z: p[1] * LMN_KZ + p[2] * LMN_KY });
// two bones from A to C, l1 and l2 long, bending toward pole
function lmnIk(A, C, l1, l2, pole) {
  let d = lmnD(A, C); const D = lmnN([C[0] - A[0], C[1] - A[1], C[2] - A[2]]); if (d > (l1 + l2) * 0.995) { d = (l1 + l2) * 0.995; C = [A[0] + D[0] * d, A[1] + D[1] * d, A[2] + D[2] * d]; } if (d < Math.abs(l1 - l2) + 3) { d = Math.abs(l1 - l2) + 3; C = [A[0] + D[0] * d, A[1] + D[1] * d, A[2] + D[2] * d]; }
  const k = pole[0] * D[0] + pole[1] * D[1] + pole[2] * D[2], q = lmnN([pole[0] - D[0] * k, pole[1] - D[1] * k, pole[2] - D[2] * k]), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return { B: [A[0] + D[0] * a + q[0] * h, A[1] + D[1] * a + q[1] * h, A[2] + D[2] * a + q[2] * h], C };
}
const LMN_REST = { x: 523, y: 292, z: 0, hh: 98, th: Math.PI - 0.2, ph: 0, ro: 0, be: 0, ar: 0, np: 0.42, ny: 0, hp: -0.5, hy: 0, hr: 0, tu: -0.5, td: 0, br: 0, ey: 1, sq: 1, sl: 0, sr: 0, gone: 0, dim: 0, wet: 0 };
// where each foot stands when it's just standing (ahead of the middle, to its left)
const LMN_FT = { a: [66, 17], b: [54, -17], c: [-60, 17], d: [-72, -17] };
// every joint of it. feet: { a: [x, h, z, up 0..1 (off the ground: the paw hangs), ex 0..1 (stretched out)] ... } in the world, z from the row P.y
function lmnBase(P) {
  const M = lmnFrame(P.th, P.ph, P.ro), O = [P.x, P.z + P.hh, 0], R = { P, O, M, y0: P.y }, at = u => { const q = u * u; return lmnP(O, M, u * LMN_LS, -(P.ar / 4) * LMN_LS * q, (P.be / 4) * LMN_LS * q); };
  R.at = at; R.Mc = lmnFrame(P.th - P.be / 2, P.ph - P.ar / 2, P.ro); R.Mp = lmnFrame(P.th + P.be / 2, P.ph + P.ar / 2, P.ro); R.Mm = M; R.C = at(1); R.H = at(-1); R.S = at(0); return R;
}
function lmnBones(P, feet) {
  const R = lmnBase(P);
  // neck and head
  const thn = P.th - P.be / 2 - P.ny, phn = P.ph - P.ar / 2 + P.np; R.Mn = lmnFrame(thn, phn, P.ro + P.hr * 0.4); R.nk = lmnP(R.C, R.Mc, 6, 10, 0); R.hd = lmnP(R.nk, R.Mn, 44, 4, 0); R.Mh = lmnFrame(thn - P.hy, phn + P.hp, P.ro + P.hr); R.neck = { A: lmnP(R.hd, R.Mn, -5, 0, 0), B: lmnP(R.C, R.Mc, -4, 2, 0), u: 0.7 }; R.nape = lmnP(lmnMx(R.neck.A, R.neck.B, 0.7), R.Mn, 0, 20, 0);
  // legs
  R.leg = {}; for (const n of 'abcd') {
    const front = n < 'c', s = n === 'a' || n === 'c' ? 1 : -1, Mb = front ? R.Mc : R.Mp, q = feet[n], fd = [Mb.F[0], 0, Mb.F[2]], fl = Math.hypot(fd[0], fd[2]) || 1; fd[0] /= fl; fd[2] /= fl; let foot = [q[0], q[1], q[2]]; const up = q[3] || 0, ex = q[4] || 0;
    if (front) {
      const base = lmnP(R.C, Mb, 0, 0, 17 * s), ff = (foot[0] - base[0]) * Mb.F[0] + (foot[1] - base[1]) * Mb.F[1] + (foot[2] - base[2]) * Mb.F[2], slide = clamp(0.2 * ff, -13, 15), lift = clamp((P.hh < 96 ? (96 - P.hh) * 0.3 : 0) * (1 - up) + 9 * up + (n === 'a' ? P.sl : P.sr), -8, 20), S = lmnP(R.C, Mb, slide, lift - 2, 17 * s);
      const d = lmnN([foot[0] - S[0], foot[1] - S[1], foot[2] - S[2]]), wp = [foot[0] - fd[0] * (5 - 14 * up), foot[1] + 21 - 3 * up, foot[2] - fd[2] * (5 - 14 * up)], we = [foot[0] - d[0] * 21, foot[1] - d[1] * 21 + 3, foot[2] - d[2] * 21], K = lmnIk(S, lmnMx(wp, we, ex), 38.5, 41, [-Mb.F[0] + Mb.L[0] * 0.14 * s, -Mb.F[1] + 0.1, -Mb.F[2] + Mb.L[2] * 0.14 * s]); const W = K.C, off = lmnMx(wp, we, ex), t = [foot[0] + W[0] - off[0], foot[1] + W[1] - off[1], foot[2] + W[2] - off[2]];
      R.leg[n] = { front, s, S, E: K.B, W, F: t, up, ex, fd, Mb };
    } else {
      const S = lmnP(R.H, Mb, 0, 0, 13 * s), d = lmnN([foot[0] - S[0], foot[1] - S[1], foot[2] - S[2]]), wp = [foot[0] - fd[0] * (10 + 8 * up), foot[1] + 31 - 4 * up, foot[2] - fd[2] * (10 + 8 * up)], we = [foot[0] - d[0] * 33, foot[1] - d[1] * 33 + 2, foot[2] - d[2] * 33], off = lmnMx(wp, we, ex), K = lmnIk(S, off, 43, 43, [Mb.F[0] + Mb.L[0] * 0.2 * s, Mb.F[1], Mb.F[2] + Mb.L[2] * 0.2 * s]), W = K.C, t = [foot[0] + W[0] - off[0], foot[1] + W[1] - off[1], foot[2] + W[2] - off[2]];
      R.leg[n] = { front, s, S, E: K.B, W, F: t, up, ex, fd, Mb };
    }
  }
  return R;
}
// ================================================================ painting it
let LMN_KIT = null;
const lmnKit = () => LMN_KIT || (LMN_KIT = {
  coat: arRamp(['#030306', '#08080d', '#0f0e15', '#17151f', '#221f2b', '#302c3a', '#443e4c', '#5f5763', '#867b84']), hair: arRamp(['#080507', '#120b0c', '#1e1212', '#2e1c19', '#432a22', '#5c3c2e', '#7a533c', '#9c704f', '#c49a70']), rim: arRamp(['#3a140c', '#7a2c10', '#c05418', '#ec8428', '#ffb858', '#ffe8ac']), warm: arRamp(['#060306', '#0f0709', '#1b0d0d', '#2b1512', '#421f17', '#5e2e1e']),
  gold: arRamp(['#2c2230', '#4c3a40', '#7c6450', '#b89a68', '#f0dc9c', '#fffbe8']),
  nose: arRamp(['#020204', '#07060a', '#121016', '#2a2630', '#6a6474', '#c4bcc4']), ear: arRamp(['#0a0608', '#1a1012', '#2e1c1c', '#4a302a', '#6e4a3c', '#8c6450']), claw: arRamp(['#3a3028', '#7c6c58', '#c4b498', '#f4ead0']), robe: arRamp(['#09080d', '#14111a', '#221e2b', '#342e3f', '#4b4356', '#6a6074', '#938899']), skin: arRamp(['#170c0a', '#361e17', '#5e3725', '#8c573a', '#b88057', '#dcae82', '#f4d4ac']),
  n: (() => { const N = new Float32Array(128 * 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) N[j * 128 + i] = arN(i / 6.5, j / 1.7, 871) * 0.6 + arN(i / 2.6, j / 1.1, 872) * 0.4 - 0.5; return N; })(),
});
// a picture of its own for something made of round shapes. Z how near, I which shape
function lmnBuf(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); return { c, g, im, W, H, P: new Uint32Array(im.data.buffer), Z: new Float32Array(W * H).fill(-1e9), I: new Uint8Array(W * H), ox: 0, oy: 0, b: [0, 0, 0, 0] }; }
// the shapes: an egg in frame M at (f, h, s) from O, or a bone with flesh on it from p to q. k: how softly it runs into what's there. m: 0 coat, 1 hair, 2 nose, 3 ear, 4 paw
const lmnEgg = (L, y0, O, M, f, h, s, rf, rh, rs, k, m = 0) => { const p = lmnXY(lmnP(O, M, f, h, s), y0), ax = v => [v[0], -LMN_KY * v[1] + LMN_KZ * v[2], LMN_KZ * v[1] + LMN_KY * v[2]], A = ax(M.F), B = ax(M.U), C = ax(M.L), a = 1 / (rf * rf), b = 1 / (rh * rh), c = 1 / (rs * rs); L.push({ e: 1, x: p.x, y: p.y, z: p.z, q11: A[0] * A[0] * a + B[0] * B[0] * b + C[0] * C[0] * c, q12: A[0] * A[1] * a + B[0] * B[1] * b + C[0] * C[1] * c, q22: A[1] * A[1] * a + B[1] * B[1] * b + C[1] * C[1] * c, q13: A[0] * A[2] * a + B[0] * B[2] * b + C[0] * C[2] * c, q23: A[1] * A[2] * a + B[1] * B[2] * b + C[1] * C[2] * c, q33: A[2] * A[2] * a + B[2] * B[2] * b + C[2] * C[2] * c, hx: Math.sqrt(rf * rf * A[0] * A[0] + rh * rh * B[0] * B[0] + rs * rs * C[0] * C[0]), hy: Math.sqrt(rf * rf * A[1] * A[1] + rh * rh * B[1] * B[1] + rs * rs * C[1] * C[1]), k, m, tx: A[0], ty: A[1] }); };
const lmnCone = (L, y0, p, q, r0, r1, k, m = 0) => { const a = lmnXY(p, y0), b = lmnXY(q, y0), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-3; L.push({ e: 0, x: a.x, y: a.y, z: a.z, dx, dy, dz: b.z - a.z, r0, r1, k, m, tx: dx / l, ty: dy / l }); };
function lmnFill(B, L) {
  const { Z, I, W, H } = B, OX = B.ox, OY = B.oy; let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  for (let n = 0; n < L.length; n++) {
    const s = L[n]; let x0, y0, x1, y1; if (s.e) { x0 = s.x - s.hx; x1 = s.x + s.hx; y0 = s.y - s.hy; y1 = s.y + s.hy; } else { x0 = Math.min(s.x - s.r0, s.x + s.dx - s.r1); x1 = Math.max(s.x + s.r0, s.x + s.dx + s.r1); y0 = Math.min(s.y - s.r0, s.y + s.dy - s.r1); y1 = Math.max(s.y + s.r0, s.y + s.dy + s.r1); }
    x0 = Math.max(1, Math.floor(x0 - OX)); y0 = Math.max(1, Math.floor(y0 - OY)); x1 = Math.min(W - 2, Math.ceil(x1 - OX)); y1 = Math.min(H - 2, Math.ceil(y1 - OY)); if (x1 < x0 || y1 < y0) continue; if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; const k = s.k, k4 = 0.25 / Math.max(0.01, k);
    if (s.e) {
      const ia = 1 / s.q33; for (let j = y0; j <= y1; j++) { const dy = j + OY + 0.5 - s.y, c0 = s.q22 * dy * dy - 1, b0 = s.q23 * dy; for (let i = x0; i <= x1; i++) { const dx = i + OX + 0.5 - s.x, b = s.q13 * dx + b0, c = s.q11 * dx * dx + 2 * s.q12 * dx * dy + c0, D = b * b - s.q33 * c; if (D < 0) continue; const z = s.z + (Math.sqrt(D) - b) * ia, o = j * W + i, w = Z[o]; if (z > w) { if (w > z - k) { const h = k - z + w; Z[o] = z + h * h * k4; } else Z[o] = z; I[o] = n + 1; } else if (z > w - k) { const h = k - w + z; Z[o] = w + h * h * k4; } } }
    } else {
      const l2 = s.dx * s.dx + s.dy * s.dy, L3 = Math.sqrt(l2 + s.dz * s.dz) || 1e-3, sp = s.dz / L3, cp = Math.sqrt(l2) / L3, il = l2 > 0.01 ? 1 / l2 : 0, sl = Math.sqrt(l2) || 1, dr = s.r1 - s.r0, nose = cp < 0.35 ? (sp > 0 ? 1 : 0) : -1;
      for (let j = y0; j <= y1; j++) { const dy = j + OY + 0.5 - s.y; for (let i = x0; i <= x1; i++) {
        const dx = i + OX + 0.5 - s.x; let t = (dx * s.dx + dy * s.dy) * il; t = t < 0 ? 0 : t > 1 ? 1 : t; if (nose >= 0) t = nose; let ex = dx - s.dx * t, ey = dy - s.dy * t, r = s.r0 + dr * t, d = r * r - ex * ex - ey * ey; if (d < 0) { if (nose < 0) continue; let hit = false; for (let q = 1; q <= 3; q++) { t = nose ? 1 - q / 3 : q / 3; ex = dx - s.dx * t; ey = dy - s.dy * t; r = s.r0 + dr * t; d = r * r - ex * ex - ey * ey; if (d >= 0) { hit = true; break; } } if (!hit) continue; }
        else if (nose < 0 && (sp > 0.12 || sp < -0.12)) { let u = t + Math.sqrt(d) * sp / (sl * cp + 1e-6) * cp; u = u < 0 ? 0 : u > 1 ? 1 : u; const gx = dx - s.dx * u, gy = dy - s.dy * u, r2 = s.r0 + dr * u, d2 = r2 * r2 - gx * gx - gy * gy; if (d2 >= 0 && s.dz * u + Math.sqrt(d2) > s.dz * t + Math.sqrt(d)) { t = u; d = d2; } }
        const z = s.z + s.dz * t + Math.sqrt(d), o = j * W + i, w = Z[o]; if (z > w) { if (w > z - k) { const h = k - z + w; Z[o] = z + h * h * k4; } else Z[o] = z; I[o] = n + 1; } else if (z > w - k) { const h = k - w + z; Z[o] = w + h * h * k4; }
      } }
    }
  }
  B.b = [bx0, by0, bx1 + 1, by1 + 1];
}
// lit: a hard edge of firelight from behind and above, the cold of the sky on what faces us, a little red from the ground under it. o.flash 0..1, o.rim how strong the fire behind it is, o.v lighter or darker
const LMN_FL = lmnN([-0.52, -0.5, 0.69]), LMN_RL = lmnN([0.42, -0.86, 0]), LMN_HV = lmnN([LMN_FL[0], LMN_FL[1], LMN_FL[2] + 1]);
function lmnLight(B, L, o = {}) {
  const K = lmnKit(), { Z, I, W, P } = B, [x0, y0, x1, y1] = B.b, N = K.n, RM = [K.coat, K.hair, K.nose, K.ear, K.coat, K.robe, K.skin], rimK = o.rim ?? 1, base = o.v || 0, fl0 = o.flash || 0, dim = o.dim || 0, rx = o.rimX ?? LMN_RL[0], ry = o.rimY ?? LMN_RL[1], wide = o.rimW ?? 3, GL = o.glow || null;
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
    const o1 = j * W + i, id = I[o1]; if (!id) continue; const z = Z[o1], zl = Z[o1 - 1], zr = Z[o1 + 1], zu = Z[o1 - W], zd = Z[o1 + W], T = 7, okl = z - zl < T && zl - z < T, okr = z - zr < T && zr - z < T, oku = z - zu < T && zu - z < T, okd = z - zd < T && zd - z < T;
    let gx = okl && okr ? (zr - zl) / 2 : okl ? z - zl : okr ? zr - z : 0, gy = oku && okd ? (zd - zu) / 2 : oku ? z - zu : okd ? zd - z : 0; if (!okl && okr && gx < 2.4) gx = 2.4; else if (!okr && okl && gx > -2.4) gx = -2.4; if (!oku && okd && gy < 2.4) gy = 2.4; else if (!okd && oku && gy > -2.4) gy = -2.4;
    const l = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * l, ny = -gy * l, nz = l, s = L[id - 1], R = RM[s.m], X = i + B.ox, Y = j + B.oy, by = AR_BY[(Y & 7) * 8 + (X & 7)];
    // how much of it is open to the air: in a fold it's dark
    let oc = 0; { const a = Z[o1 - 5 > 0 ? o1 - 5 : 0] - z, b = Z[o1 + 5] - z, c = j > 5 ? Z[o1 - 5 * W] - z : 0, d = j + 5 < B.H ? Z[o1 + 5 * W] - z : 0; if (a > 1.5) oc += Math.min(9, a); if (b > 1.5) oc += Math.min(9, b); if (c > 1.5) oc += Math.min(9, c); if (d > 1.5) oc += Math.min(9, d); }
    const fill = Math.max(0, nx * LMN_FL[0] + ny * LMN_FL[1] + nz * LMN_FL[2]), sp = Math.max(0, nx * LMN_HV[0] + ny * LMN_HV[1] + nz * LMN_HV[2]), sp4 = sp * sp * sp * sp, spec = sp4 * sp4 * sp4 * sp4;
    const px = X - (s.ux ?? s.x), py = Y - (s.uy ?? s.y), u = px * s.tx + py * s.ty, w = -px * s.ty + py * s.tx, tx = N[(((w + 640) * 1.15) & 63) * 128 + (((u + 640) * 0.5) & 127)];
    let v = base + (s.m === 1 ? 0.6 + 3.3 * fill * fill + 1.2 * spec + 3.4 * tx : s.m === 2 ? 0.4 + 1.4 * fill + 4 * spec : s.m === 3 ? 0.2 + 3 * fill + 1.2 * tx : s.m === 5 ? 0.5 + 4.4 * fill * fill + 0.6 * tx : s.m === 6 ? 0.5 + 3.5 * fill * fill + 1.3 * spec : (s.m === 4 ? 1.1 : 0.5) + 3.1 * fill * fill + 2.6 * spec + 1.5 * tx) - 0.12 * oc; if (s.m === 0 || s.m === 4) v += 0.5 * Math.max(0, nx) + 0.3;
    // the fire behind it: only where it turns away from us, on top
    const rl = nx * rx + ny * ry; let rk = 0; if (oc < 9 && nx > -0.5 && ny < 0.3) { const a = Z[o1 - W], b = wide > 1 ? Z[o1 - 2 * W + 1] : z, d = wide > 2 ? Z[o1 - 3 * W + 1] : z, g = Z[o1 + 1], zc = z - 9; if (a < zc || b < zc || d < zc || g < zc) { const st = q => (q < -1e8 ? 1 : q < zc ? 0.55 * Math.min(1, (z - q) / 26) : 0); let q = Math.max(st(a), 0.74 * st(b), 0.46 * st(d)); if (nx > 0.2) q = Math.max(q, 0.8 * st(g) * Math.min(1, nx * 2)); rk = rimK * q * (0.55 + 0.6 * Math.max(0, rl)) * (1 - oc / 11); } }
    let fl = fl0; if (fl > 0 && o.fr) { const d = Math.hypot(X - o.fx, Y - o.fy) / o.fr; fl *= d < 1 ? Math.min(1, 1.6 * (1 - d)) : 0; }
    let hot = 0; if (GL) for (let k = 0; k < GL.length; k++) { const g = GL[k], dx = g.x - X, dy = g.y - Y, dz = (g.z || 0) - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > g.r * g.r) continue; const d = Math.sqrt(d2) + 1e-3; hot += g.k * Math.max(0, 0.1 + (nx * dx + ny * dy + nz * dz) / d) * (1 - d / g.r) * (1 - d / g.r); } if (hot > 0) v += 3 * Math.min(1.2, hot); if (fl > 0) v += 5.5 * fl;
    let c; if (hot > 0.42 && (s.m === 0 || s.m === 4) && hot * 4 - 1.6 + by > 0) { const q = hot * 4 - 1.6 + by, R2 = K.gold; c = R2[q >= 4 ? 4 : q | 0]; } else if (rk > 0.12) { const q = -0.2 + 5.4 * Math.min(1, rk) + 0.8 * tx + by - 1.6 * dim, R2 = K.rim; c = q < 0 ? R[Math.max(0, Math.min(R.length - 1, (v + by) | 0))] : R2[q >= 5 ? 5 : q | 0]; }
    else if (ny > 0.3 && s.m !== 2 && fill < 0.42) { const q = 0.2 + 3.4 * (ny - 0.2) * (o.under ?? 0.8) + 0.9 * tx - 0.12 * oc + by, R2 = K.warm; c = R2[q <= 0 ? 0 : q >= 5 ? 5 : q | 0]; } else { const q = v + by, n = R.length - 1; c = R[q <= 0 ? 0 : q >= n ? n : q | 0]; }
    P[o1] = c;
  }
}
const lmnClear = B => { const [x0, y0, x1, y1] = B.b; for (let j = y0; j < y1; j++) { const a = j * B.W + x0, b = j * B.W + x1; B.P.fill(0, a, b); B.Z.fill(-1e9, a, b); B.I.fill(0, a, b); } };
// the picture as it is now goes on its canvas (was: where the last one was)
const lmnDown = (B, was) => { const x0 = Math.min(was[2] ? was[0] : 1e9, B.b[0]), y0 = Math.min(was[2] ? was[1] : 1e9, B.b[1]), x1 = Math.max(was[2], B.b[2]), y1 = Math.max(was[3], B.b[3]); if (x1 > x0 && y1 > y0) B.g.putImageData(B.im, 0, 0, x0, y0, x1 - x0, y1 - y0); };
// a dot on it, if nothing's in front of it there
const lmnDot = (B, x, y, z, c, near = 4) => { x = Math.floor(x) - B.ox; y = Math.floor(y) - B.oy; if (x < 1 || y < 1 || x >= B.W - 1 || y >= B.H - 1) return; const o = y * B.W + x; if (B.Z[o] > z + near) return; if (x < B.b[0]) B.b[0] = x; if (y < B.b[1]) B.b[1] = y; if (x >= B.b[2]) B.b[2] = x + 1; if (y >= B.b[3]) B.b[3] = y + 1; B.P[o] = c; if (z > B.Z[o]) B.Z[o] = z; if (!B.I[o]) B.I[o] = 1; };
// one lock of hair through points of the world
function lmnLock(B, y0, pts, w, R, v, near = 4, tip = 1.5) {
  const S = pts.map(p => lmnXY(p, y0)), n = S.length - 1, N = R.length - 1; let D = 0; const l = []; for (let i = 0; i < n; i++) { l.push(Math.hypot(S[i + 1].x - S[i].x, S[i + 1].y - S[i].y)); D += l[i]; } if (D < 1.5) return; let run = 0;
  for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1], m = Math.max(1, Math.ceil(l[i] * 1.3)), nx = -(b.y - a.y) / (l[i] || 1), ny = (b.x - a.x) / (l[i] || 1); for (let k = 0; k < m; k++) { const f = k / m, u = (run + l[i] * f) / D, h = w * (1 - Math.pow(u, tip)) + 0.3, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f, H = Math.ceil(h - 0.5); for (let j = -H; j <= H; j++) { const e = H ? j / H : 0, lt = ny * e < 0 ? 1 : -1, q = v + (H ? lt * Math.abs(e) * 1.3 : 0.5) - (u < 0.14 ? 1.2 * (1 - u / 0.14) : 0); lmnDot(B, x + nx * j, y + ny * j, z + (H ? 1 - Math.abs(e) : 1), R[q <= 0 ? 0 : q >= N ? N : Math.round(q)], near); } } run += l[i]; }
}
// ================================================================ the braid
// LMN_LONG px of it from the nape to the cord, LMN_NEAR of that always out. The rest is coils in his hand till he lets go of them
const LMN_NEAR = 122, LMN_LONG = 382, LMN_SEG = 9.55, LMN_LET = { s: 40, m: 110, l: 260 }, LMN_AT = [16, 52, 96, 150, 214];          // (LMN_AT: where the five rings sit)
const lmnThick = s => (0.85 + 12.4 * Math.exp(-s / 64)) * (s < 14 ? 0.8 + 0.2 * s / 14 : 1);
// pts [[x, h, z, s how far along it] ...] painted into B. y0 as for the bones. o.near how far behind what's there it may be, o.from o.to only this much of it (px along), o.loose 0..1 the rings are off and it's coming undone, o.rings which of them are on
function lmnBraid(B, y0, pts, o = {}) {
  const K = lmnKit(), HR = K.hair, N = K.n, near = o.near ?? 0.5, n = pts.length - 1, S = pts.map(p => { const q = lmnXY(p, y0); q.s = p[3]; return q; }), BR = lmnBrz(), lo = o.loose || 0, RG = o.rings || [], v0 = o.v || 0; let ph = 0, run = 0;
  for (let i = 0; i < n; i++) {
    const a = S[i], b = S[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 0.02) continue; const m = Math.max(1, Math.ceil(l * 1.5)), p = S[Math.max(0, i - 1)], q = S[Math.min(n, i + 2)], t0 = Math.atan2(b.y - p.y, b.x - p.x); let t1 = Math.atan2(q.y - a.y, q.x - a.x); while (t1 - t0 > Math.PI) t1 -= Math.PI * 2; while (t1 - t0 < -Math.PI) t1 += Math.PI * 2;
    for (let k = 0; k < m; k++) {
      const f = k / m, sx = a.s + (b.s - a.s) * f, r0 = lmnThick(sx) * (o.thk ? o.thk(sx) : 1); ph += (b.s - a.s) / m / (1.55 * r0 + 1.2); run += l / m; if (sx < (o.from ?? -1) || sx > (o.to ?? 1e9)) continue; const cx = a.x + dx * f, cy = a.y + dy * f, cz = a.z + (b.z - a.z) * f, th = t0 + (t1 - t0) * f, nx = -Math.sin(th), ny = Math.cos(th), up = ny > 0 ? -1 : 1; let rg = -1, rd = 0; for (let j = 0; j < 5; j++) if (RG[j] !== 0) { const d = (sx - LMN_AT[j]) / (2.6 + 0.22 * r0); if (d > -1 && d < 1) { rg = j; rd = d; } }
      const r = rg >= 0 ? r0 * 1.1 + 1.3 : r0 * (1 + 0.24 * lo * (0.6 + 0.5 * Math.sin(ph * 2.1))), H = Math.ceil(r); for (let j = -H; j <= H; j++) {
        const e = j / r; if (e < -1 || e > 1) continue; const nz = Math.sqrt(1 - e * e), x = cx + nx * j, y = cy + ny * j, z = cz + r * nz, X = Math.floor(x) - B.ox, Y = Math.floor(y) - B.oy; if (X < 1 || Y < 1 || X >= B.W - 1 || Y >= B.H - 1) continue; const w = Y * B.W + X; if (B.Z[w] > z + near) continue;
        const by = AR_BY[((Y + B.oy) & 7) * 8 + ((X + B.ox) & 7)], top = -ny * e, fill = clamp(0.5 * nz - 0.62 * ny * e - 0.42 * nx * e, 0, 1); let c;
        if (rg >= 0) { const g = 0.8 + 3.2 * fill * fill + 2.6 * Math.pow(clamp(1 - Math.abs(e * up + 0.42) * 2.2, 0, 1), 2) + (Math.abs(rd) > 0.62 ? -1.1 : 0.4) + 0.8 * (hash2(rg * 5 + (j >> 1), (sx * 0.8) | 0, 883) - 0.5) + by; c = BR[g <= 0 ? 0 : g >= 5 ? 5 : g | 0]; }
        else {
          // three strands over and under each other: two rows of lobes, leaning in to the middle
          const sd = e < 0 ? 0 : 0.5, ae = Math.abs(e), g0 = ph + sd + 0.62 * ae, fr = g0 - Math.floor(g0), id = Math.floor(g0) * 2 + (e < 0 ? 0 : 1), bump = Math.sin(Math.PI * Math.min(1, fr * 1.12)), gap = fr < 0.13 || fr > 0.95, st = N[((id * 7 + ((ae * r * 1.6) | 0)) & 63) * 128 + ((fr * r * 5 + id * 31) & 127)];
          let v = v0 + 1.4 + 3.6 * fill * (0.5 + 0.62 * bump) + 1.1 * (bump - 0.5) + 2 * st - (ae < 0.13 ? 0.9 : 0); if (gap && r > 2.2) v -= 2.4 * (1 - lo * 0.6); if (r < 2.6) v = 3.4 + 2.2 * fill; if (r < 1.3) v = 5.2;
          if (ae > (r > 6 ? 0.88 : 0.8) && top > 0.42 && r > 2.2 && !gap) { const q = 0.7 + 2.9 * (top - 0.3) + 0.8 * bump + by; c = K.rim[clamp(q | 0, 0, 5)]; } else { if (ae > 0.86 && r > 2) v -= 1.5; v += by; c = HR[v <= 0 ? 0 : v >= 8 ? 8 : v | 0]; }
        }
        if (X < B.b[0]) B.b[0] = X; if (Y < B.b[1]) B.b[1] = Y; if (X >= B.b[2]) B.b[2] = X + 1; if (Y >= B.b[3]) B.b[3] = Y + 1; B.P[w] = c; B.Z[w] = z; if (!B.I[w]) B.I[w] = 1;
      }
    }
  } void run;
}
let LMN_BRZ = null; const lmnBrz = () => LMN_BRZ || (LMN_BRZ = arRamp(['#1c0f08', '#4a2a10', '#875218', '#c48a30', '#f0c050', '#fff0b0']));
function lmnLion(B, R, o = {}) {
  const was = B.b.slice(); lmnClear(B); const { P, y0 } = R, L = [], E = (O, M, f, h, s, a, b, c, k, m) => lmnEgg(L, y0, O, M, f, h, s, a, b, c, k, m), C = (p, q, a, b, k, m) => lmnCone(L, y0, p, q, a, b, k, m), br = P.br || 0, K = lmnKit(); B.ox = Math.round(o.x ?? P.x - B.W / 2); B.oy = Math.round(o.y ?? P.y - P.z - B.H * 0.68);
  const far = n => { const l = R.leg[n], a = lmnXY(l.S, 0).z; return a; };
  // ---- the trunk
  const { C: Ch, H: Hp, S: Mi, Mc, Mp, Mm } = R; E(Ch, Mc, -28, -6, 0, 46, 32 + br, 24 + br * 1.4, 22); E(Ch, Mc, -2, -1, 0, 32, 29, 21, 22); E(Ch, Mc, 14, -8, 0, 17, 25, 18, 12);          // (ribs, shoulders, the front of its chest)
  E(Mi, Mm, -8, 0.5, 0, 54, 26 + br * 0.6, 20.5, 26); E(Hp, Mp, 20, 1, 0, 40, 24, 18.5, 26); E(Hp, Mp, -2, -1, 0, 28, 24.5, 20, 20); E(Hp, Mp, -16, 3, 0, 15, 17, 15, 10);          // (belly, loin, hips, rump)
  // ---- legs, the further ones first
  for (const n of Object.keys(R.leg).sort((p, q) => far(p) - far(q))) {
    const l = R.leg[n], M = l.Mb, s = l.s; if (l.front) {
      const up = lmnFrame(0, 0, 0); void up; const sc = lmnP(l.S, M, -7, 15, 1 * s); C(sc, l.S, 13.5, 16, 7); E(l.S, M, 1, -3, 2.5 * s, 16, 20, 10.5, 7); const tr = lmnP(lmnMx(l.S, l.E, 0.62), M, -5, 1, 0); C(l.S, l.E, 14.5, 10.2, 5); C(lmnP(l.S, M, -10, -4, 0), tr, 10.5, 9.4, 6);          // (shoulder blade, shoulder, upper arm, the big muscle behind it)
      const m1 = lmnMx(l.E, l.W, 0.34); C(l.E, m1, 10.4, 9.8, 5); C(m1, l.W, 9.6, 6.5, 5); C(l.W, lmnP(l.F, M, 0, 7 * (1 - l.ex), 0), 6.7, 7.4, 4);
    } else {
      C(l.S, l.E, 22, 12.4, 8); E(lmnMx(l.S, l.E, 0.34), M, -7, 1, 1.5 * s, 18, 24, 11.5, 8); const m1 = lmnMx(l.E, l.W, 0.32); C(l.E, m1, 12.2, 10.4, 5); C(m1, l.W, 10.2, 6.3, 4); C(l.W, lmnP(l.F, M, 0, 6 * (1 - l.ex), 0), 6.3, 6.4, 4);          // (haunch, thigh, shank, hock)
    }
    // the paw: flat on the ground, hanging, or thrown out ahead with its toes apart
    const d = lmnN([l.F[0] - l.W[0], l.F[1] - l.W[1], l.F[2] - l.W[2]]), fd = lmnN(lmnMx(lmnMx(l.fd, [l.fd[0] * 0.5, -0.85, l.fd[2] * 0.5], l.up * (1 - l.ex)), d, l.ex)), sd = lmnN([M.L[0], 0.001, M.L[2]]), pu = lmnN([fd[1] * sd[2] - fd[2] * sd[1], fd[2] * sd[0] - fd[0] * sd[2], fd[0] * sd[1] - fd[1] * sd[0]]), Mw = { F: fd, L: sd, U: pu[1] < 0 && l.ex < 0.5 ? pu.map(q => -q) : pu }, hu = l.front ? 1.16 : 1.04, sp = 1 + 0.35 * (l.sp || 0); l.Mw = Mw;
    E(l.F, Mw, 0, 6.6 * hu, 0, 11 * hu, 6.6 * hu, 9 * hu, 4, 4); for (const q of [-1.5, -0.5, 0.5, 1.5]) E(l.F, Mw, (9 - Math.abs(q) * 1.7) * hu, 5 * hu, q * 4.5 * hu * sp, 5.2 * hu, 4.9 * hu, 3.1 * hu, 0.9, 4);
  }
  // ---- its tail
  const T = R.tail || []; for (let i = 0; i < T.length - 1; i++) C(T[i], T[i + 1], lerp(5.6, 2.5, i / (T.length - 1)), lerp(5.6, 2.5, (i + 1) / (T.length - 1)), 2.5); const te = T.length;
  // ---- neck and head
  const { hd, Mn, Mh, nk } = R; C(lmnP(Ch, Mc, -2, 2, 0), lmnP(hd, Mn, -8, -1, 0), 25, 18.5, 9, 1); E(nk, Mn, 12, -9, 0, 25, 20, 17, 8, 1);
  const hs = LMN_HS, G = (f, h, s, a, b, c, k, m) => E(hd, Mh, f * hs, h * hs, s * hs, a * hs, b * hs, c * hs, k, m); G(0, 4, 0, 17, 14.5, 14, 7); for (const s of [1, -1]) { G(10.5, 9, 6 * s, 7.5, 4.8, 5.6, 3); G(1, -5, 8.5 * s, 12.5, 11, 7.4, 5); G(24.5, -5, 4.6 * s, 7.8, 6.8, 5.6, 2.4); }
  C(lmnP(hd, Mh, 6 * hs, 7 * hs, 0), lmnP(hd, Mh, 28 * hs, 2.8 * hs, 0), 7.6 * hs, 5.6 * hs, 4); G(18, -4, 0, 13.5, 8.8, 8.6, 4); G(19, -12.4, 0, 9.4, 6, 6.8, 2); G(31.6, 1.8, 0, 3.2, 3.2, 5, 1, 2);
  for (const s of [1, -1]) { const er = P.er || 0; G(-5 - 5 * er, 17 - 4 * er, 10.8 * s, 3.6, 7.2, 6.4, 1.6, 0); G(-2.6 - 5 * er, 17.2 - 4 * er, 11.4 * s, 2.4, 5, 4.4, 0.6, 3); } void te;
  { const m = lmnXY(R.O, y0), d = lmnXY(lmnP(R.O, R.M, 60, 0, 0), y0), l = Math.hypot(d.x - m.x, d.y - m.y) || 1; for (let i = 0; i < 6; i++) { L[i].ux = m.x; L[i].uy = m.y; L[i].tx = l < 14 ? 1 : (d.x - m.x) / l; L[i].ty = l < 14 ? 0 : (d.y - m.y) / l; } }
  lmnFill(B, L); lmnLight(B, L, o); lmnTrim(B, R, o, K); if (o.also) o.also(B); lmnDown(B, was); return B;
}
// everything that's finer than a muscle: its mane combed back into the braid, scars, eyes, whiskers of hair under its chin, the end of its tail, claws
const LMN_SCAR = [['C', [[-30, 14, 26], [-22, 4, 27], [-10, -4, 26], [-2, -14, 24]]], ['C', [[-36, 4, 25], [-29, -5, 26], [-20, -11, 26]]], ['H', [[10, 12, 18], [4, 2, 20], [0, -10, 19]]], ['H', [[18, 8, 18], [13, -2, 19]]], ['C', [[-30, 14, -26], [-22, 4, -27], [-10, -4, -26], [-2, -14, -24]]]];
function lmnTrim(B, R, o, K) {
  const { hd, Mh, Mn, Mc, C: Ch, H: Hp, Mp, P, y0 } = R, HR = K.hair, t = o.t || 0, fl = o.flash > 0.5, v0 = (o.v || 0), H = (i, j) => hash2(i, j, 881);
  // the mane: combed back from round its face, and up from its chest, all of it to where the braid starts
  const { A: Na, B: Nb, u: ur } = R.neck, hairAt = (u, a, r) => { const c = lmnMx(Na, Nb, u); return lmnP(c, Mn, 0, Math.cos(a) * r, Math.sin(a) * r); }; for (let i = 0; i < 104; i++) {
    const low = i >= 66, a0 = low ? Math.PI + (H(i, 1) - 0.5) * 3.5 : (i / 66 - 0.5) * Math.PI * 2 + 0.14 * (H(i, 1) - 0.5), A0 = a0 > Math.PI ? a0 - Math.PI * 2 : a0, c = Math.cos(A0), u0 = low ? 0.5 + 0.62 * H(i, 2) : -0.02 + 0.3 * H(i, 2) * (c > 0 ? 1 : 0.7), r0 = low ? 25 : 18.5 + 7 * u0, L = [];
    for (let j = 0; j <= 5; j++) { const w = j / 5; L.push(hairAt(lerp(u0, ur, w), A0 * (1 - Math.pow(w, 1.5)), lerp(r0, 21, w) + (5 + 2 * H(i, 3)) * Math.sin(Math.PI * w))); } lmnLock(B, y0, L, 2.3 + 1.4 * H(i, 4), HR, 1.7 + 1.5 * (c * 0.5 + 0.4) + 1.9 * (H(i, 5) - 0.5) + v0, 9, 3);
  }
  // (what didn't make it into the braid: a ruff on its chest, a beard, elbows, the line of its belly)
  const wisp = (O, M, f, h, s, df, dh, ds, len, w, i, v = 2) => { const p = lmnP(O, M, f, h, s), sw = 1.6 * Math.sin(t * 1.5 + i * 1.7), e = lmnP(p, M, df * len, dh * len, ds * len + sw * 0.4), m = lmnP(lmnMx(p, e, 0.5), M, -len * 0.1, len * 0.08, 0); lmnLock(B, y0, [p, m, e], w, HR, v + 1.5 * (H(i, 6) - 0.5) + v0, 6, 1.3); };
  for (let i = 0; i < 44; i++) { const s = (H(i, 11) - 0.5) * 30, f = 27 - 30 * H(i, 12); wisp(Ch, Mc, f, -14 - 13 * H(i, 13), s, -0.2, -1, s * 0.01, 10 + 12 * H(i, 14) * (1 - Math.abs(f - 14) / 30), 2.6, i, 1.5); } for (let i = 0; i < 13; i++) wisp(hd, Mh, 14 + 12 * H(i, 15), -16.5, (H(i, 16) - 0.5) * 10, -0.25, -1, 0, 9 + 6 * H(i, 17), 1.7, i + 40, 1.7);
  for (let i = 0; i < 16; i++) wisp(Hp, Mp, 24 + i * 5.4, -19 - 4 * Math.sin(i / 15 * 3), (i % 3 - 1) * 7, -0.35, -1, 0, 7 + 5 * H(i, 18), 1.5, i + 60, 1);
  for (const n of 'ab') { const l = R.leg[n]; for (let i = 0; i < 5; i++) wisp(l.E, l.Mb, -7 - i, 2 - i * 3, 0, -0.7, -0.75, 0, 8, 1.5, i + 80, 0.9); }
  // the end of its tail
  const T = R.tail; if (T && T.length > 2) { const e = T[T.length - 1], q = T[T.length - 3], d = lmnN([e[0] - q[0], e[1] - q[1], e[2] - q[2]]); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 3.2, p = [e[0] - d[0] * 5 + Math.cos(a) * r, e[1] - d[1] * 5 + Math.sin(a) * r, e[2] - d[2] * 5 + Math.sin(a) * r], L1 = 13 + 7 * H(i, 21); lmnLock(B, y0, [p, [p[0] + d[0] * L1 * 0.5 + Math.cos(a) * 3, p[1] + d[1] * L1 * 0.5 + Math.sin(a) * 3, p[2] + d[2] * L1 * 0.5], [p[0] + d[0] * L1, p[1] + d[1] * L1 - 2, p[2] + d[2] * L1]], 2.4, HR, 1.2 + 1.4 * H(i, 22) + v0, 9, 1.4); } }
  // scars, old and pale
  if (!fl) for (const [w, L] of LMN_SCAR) { const O = w === 'C' ? Ch : Hp, M = w === 'C' ? Mc : Mp; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 14; k++) { const u = k / 14, p = lmnXY(lmnP(O, M, lerp(L[i][0], L[i + 1][0], u), lerp(L[i][1], L[i + 1][1], u), lerp(L[i][2], L[i + 1][2], u)), y0), X = Math.floor(p.x) - B.ox, Y = Math.floor(p.y) - B.oy; if (X < 1 || Y < 1 || X >= B.W - 1 || Y >= B.H - 1) continue; const j = Y * B.W + X; if (!B.I[j] || Math.abs(B.Z[j] - p.z) > 7) continue; B.P[j] = HR[4 + ((i + k) & 1 ? 1 : 0)]; } }
  // its eyes: amber, and there in the dark before anything else is
  for (const s of [1, -1]) { const c = lmnP(hd, Mh, 16.4 * LMN_HS, 5.6 * LMN_HS, 8.3 * LMN_HS * s), q = lmnXY(c, y0), face = Mh.L[2] * s * LMN_KY + Mh.L[1] * s * LMN_KZ, fwd = Mh.F[2] * LMN_KY + Mh.F[1] * LMN_KZ; if (face + fwd * 0.9 < 0.06) continue; const op = clamp(P.ey, 0, 1), f = lmnXY(lmnP(c, Mh, 3, -0.6, 0), y0), b = lmnXY(lmnP(c, Mh, -3, 0.5, 0), y0), n = Math.max(2, Math.ceil(Math.hypot(f.x - b.x, f.y - b.y))); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(b.x, f.x, u), y = lerp(b.y, f.y, u); lmnDot(B, x, y - 1, q.z + 3, PK('#030205'), 9); if (op > 0.3) { lmnDot(B, x, y, q.z + 3, PK(u > 0.35 && u < 0.75 ? '#fff0a8' : '#ffb028'), 9); if (op > 0.7 && u > 0.2 && u < 0.9) lmnDot(B, x, y + 1, q.z + 3, PK('#d87818'), 9); } else lmnDot(B, x, y, q.z + 3, PK('#3a2a26'), 9); } }
  // claws, when they're out
  for (const n of 'abcd') { const l = R.leg[n]; if (!(l.cl > 0.1)) continue; for (const q of [-1.5, -0.5, 0.5, 1.5]) lmnLock(B, y0, [lmnP(l.F, l.Mw, 12 - Math.abs(q) * 1.7, 5, q * 5.4), lmnP(l.F, l.Mw, 16 - Math.abs(q) * 1.7, 4, q * 5.8), lmnP(l.F, l.Mw, 18 + 7 * l.cl - Math.abs(q) * 1.7, -1.5 * l.cl, q * 6.4)], 1.9, K.claw, 3, 20, 1.5); }
}
// ================================================================ the man
// About forty pixels of him, made the same way, so the same fires light both of them and he can be turned any way too. A shaved head, a long plain dark robe tied with the end of the braid, bare feet.
//   x y z th  where he stands, off the ground, which way he faces · hh how high his hips are (21 standing, 9 on one knee) · le bent forward (radians) · si to his left · tw his shoulders turned from his hips, to his left · np ny his head down (-), turned
//   rf rh rs  his right hand: ahead, up and to his left of the middle of his chest. rw 1: it's at rx ry (floor row) rz (up) on the stage instead · lf lh ls lw lx ly lz the left one
//   kn 0..1 down on his right knee · fl how far his robe swings out (a turn) · ey his eyes open
const LMN_MAN = { x: 384, y: 304, z: 0, th: Math.PI, hh: 21, le: 0.02, si: 0, tw: 0, np: 0, ny: 0, rf: 4, rh: -9.5, rs: -6.5, rw: 0, rx: 0, ry: 0, rz: 0, lf: 5, lh: -8, ls: 6.5, lw: 0, lx: 0, ly: 0, lz: 0, kn: 0, fl: 0, wd: 0, tk: 0, ey: 1, gone: 0, br: 0, hot: 0, lit: 0, dim: 0, row: 0, bl: 0, bt: 0, bp: 0.6, bs: 0, bw: 2.2 };
const LMN_MFT = { a: [1.5, 3.6], b: [-1.5, -3.6] };
function lmnManBones(P, feet) {
  const y0 = P.y, Mh = lmnFrame(P.th, 0, 0), Mc = lmnFrame(P.th - P.tw, -P.le, P.si), H = [P.x, P.z + P.hh, 0], C = lmnP(H, lmnFrame(P.th - P.tw * 0.5, -P.le, P.si), 0.4, 12.2 + 0.3 * P.br, 0), N = lmnP(C, Mc, 0.2, 5, 0), Mk = lmnFrame(P.th - P.tw - P.ny, P.np - P.le * 0.45, P.si * 0.4), K = lmnP(N, Mk, 0.9, 4.6, 0), R = { P, y0, Mh, Mc, Mk, H, C, N, K, arm: {}, leg: {} };
  for (const [n, s] of [['r', -1], ['l', 1]]) {
    const S = lmnP(C, Mc, 0, 3.2, 5.2 * s), w = P[n + 'w'], own = lmnP(C, Mc, P[n + 'f'], P[n + 'h'], P[n + 's']), T = w > 0.001 ? lmnMx(own, [P[n + 'x'], P[n + 'z'], (P[n + 'y'] - y0) / LMN_KZ], w) : own, k = lmnIk(S, T, 8.8, 8.8, lmnN([-Mc.F[0] * 0.6 + Mc.L[0] * 0.5 * s, -0.8, -Mc.F[2] * 0.6 + Mc.L[2] * 0.5 * s])); R.arm[n] = { S, E: k.B, W: k.C, s };
  }
  for (const n of 'ab') { const s = n === 'a' ? 1 : -1, q = feet[n], S = lmnP(H, Mh, 0, 0, 2.6 * s), kneel = s < 0 ? P.kn : 0; let F = [q[0], q[1], q[2]]; if (kneel > 0) F = lmnMx(F, lmnP([P.x, P.z + 1.5, 0], Mh, -11, 0, -3.4), kneel); const k = lmnIk(S, [F[0], F[1] + 1.6, F[2]], 11.2, 10.4, [Mh.F[0], 0.25 - 0.9 * kneel, Mh.F[2]]); R.leg[n] = { S, E: k.B, W: k.C, F: [k.C[0], k.C[1] - 1.6, k.C[2]], s, up: q[3] || 0 }; }
  return R;
}
// the hem of his robe: points round it that hang after him. They move once a picture
const LMN_HEM = 18;
function lmnHem(S, R, dt) {
  const { P, Mh, H } = R, L = S.hem || (S.hem = []), drop = P.hh + P.z - 2.6, low = P.z > 1 ? Math.min(drop, 19) : drop; for (let i = 0; i < LMN_HEM; i++) {
    const a = i / LMN_HEM * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let rf = 6.4 + 5.5 * P.fl, rs = 7 + 5.5 * P.fl; for (const n of 'ab') { const f = R.leg[n].F, d = [f[0] - H[0], 0, f[2] - H[2]], u = d[0] * Mh.F[0] + d[2] * Mh.F[2], v = d[0] * Mh.L[0] + d[2] * Mh.L[2]; const o = u * c + v * s; if (o > 0) { const m = Math.hypot(u, v), al = m > 0.1 ? o / m : 0; if (al > 0.6) { rf = Math.max(rf, Math.min(15, m + 3.4) * (al - 0.1)); rs = Math.max(rs, Math.min(15, m + 3.4) * (al - 0.1)); } } }
    const g = lmnP(H, Mh, c * rf, -low * (1 - 0.35 * P.fl), s * rs); g[1] = Math.max(0.6, g[1]); g[2] += (P.y - (S.hemY ?? P.y)) * 0; const row = P.y + g[2] * LMN_KZ, q = L[i]; if (!q || dt > 0.2 || Math.hypot(q.x - g[0], q.y - row) > 46) { L[i] = { x: g[0], y: row, h: g[1], vx: 0, vy: 0, vh: 0 }; continue; }
    const k = 190, d = 17; q.vx += ((g[0] - q.x) * k - q.vx * d) * dt; q.vy += ((row - q.y) * k - q.vy * d) * dt; q.vh += ((g[1] - q.h) * k - q.vh * d) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.h = Math.max(0.5, q.h + q.vh * dt);
  } return L;
}
function lmnMan(B, R, hem, o = {}) {
  const was = B.b.slice(), K = lmnKit(); lmnClear(B); const { P, y0, Mc, Mk, C: Ch, H, N, K: Hd } = R, L = [], E = (O, M, f, h, s, a, b, c, k, m) => lmnEgg(L, y0, O, M, f, h, s, a, b, c, k, m), C = (p, q, a, b, k, m) => lmnCone(L, y0, p, q, a, b, k, m); B.ox = Math.round(P.x - B.W / 2); B.oy = Math.round(P.y - P.z * LMN_KY - B.H * 0.72);
  for (const n of 'ab') { const l = R.leg[n]; C(l.S, l.E, 3.4, 2.5, 1, 5); C(l.E, l.W, 2.2, 1.6, 0.6, 6); const f = lmnP(l.F, R.Mh, 4.6, -1.2 * l.up, 0); C([l.F[0], l.F[1] + 1.7, l.F[2]], [f[0], Math.max(0.9, f[1] + 1), f[2]], 1.8, 1.5, 0.6, 6); }
  E(H, R.Mh, 0, 1.5, 0, 4.2, 4.6, 5, 2, 5); E(Ch, Mc, 0.2, -4, 0, 3.8, 6, 5, 3, 5); E(Ch, Mc, 0.3, 0.6, 0, 4.1, 5.2, 5.9, 3, 5); C(lmnP(Ch, Mc, 0, 3.6, -3.6), lmnP(Ch, Mc, 0, 3.6, 3.6), 2.6, 2.6, 2, 5);          // (hips, belly, chest, shoulders)
  for (const n of 'rl') { const a = R.arm[n], m = lmnMx(a.E, a.W, 0.8), dn = [m[0], m[1] - 1.7, m[2]]; C(a.S, a.E, 2.9, 2.6, 1.5, 5); C(a.E, m, 2.7, 2.9, 1, 5); C(lmnMx(a.E, a.W, 0.35), dn, 2.4, 2.7, 1, 5); C(m, a.W, 1.5, 1.35, 0.4, 6); E(a.W, Mc, 0, 0, 0, 1.9, 1.9, 1.9, 0.4, 6); }
  C(lmnP(N, Mk, 0, -1.4, 0), lmnP(N, Mk, 0.5, 2, 0), 2.3, 2, 1, 6); E(Hd, Mk, -0.6, 0.6, 0, 4.7, 4.9, 4.1, 1, 6); E(Hd, Mk, 1.6, -2.3, 0, 3.1, 2.7, 2.8, 1, 6); for (const s of [1, -1]) E(Hd, Mk, -0.5, -0.4, 4.1 * s, 1.3, 1.7, 0.9, 0.3, 6);          // (neck, skull, jaw, ears)
  lmnFill(B, L);
  // the skirt of his robe: a ring at his belt, a ring of points at the hem, and the folds between them
  { const id = L.length + 1, wm = lmnP(H, R.Mh, 0, 3, 0); L.push({ e: 1, x: P.x, y: P.y, z: 0, m: 5, tx: 0, ty: 1, k: 0 }); const NA = 96, NV = 30, { Z, I, W } = B; for (let i = 0; i < NA; i++) {
    const a = i / NA * LMN_HEM, i0 = Math.floor(a) % LMN_HEM, i1 = (i0 + 1) % LMN_HEM, f = a - Math.floor(a), p = hem[i0], q = hem[i1], hx = p.x + (q.x - p.x) * f, hy = p.y + (q.y - p.y) * f, hh = p.h + (q.h - p.h) * f, an = i / NA * Math.PI * 2, w = lmnP(wm, R.Mh, Math.cos(an) * 3.7, 0, Math.sin(an) * 4.5), hz = (hy - y0) / LMN_KZ, fold = Math.cos(an * 9 + 0.8) * 0.9 + Math.cos(an * 4 + 2) * 0.5; for (let j = 0; j <= NV; j++) {
      const v = j / NV, b = Math.pow(v, 0.82), bw = 1.6 * Math.sin(Math.PI * v) * (1 - P.fl * 0.5), ox = hx - P.x, oz = hz, ol = Math.hypot(ox, oz) || 1, k = fold * v; const X = w[0] + (hx - w[0]) * b + ox / ol * (bw + k), Hh = w[1] + (hh - w[1]) * v, Zz = w[2] + (hz - w[2]) * b + oz / ol * (bw + k), sx = Math.floor(X) - B.ox, sy = Math.floor(y0 - Hh * LMN_KY + Zz * LMN_KZ) - B.oy, z = Hh * LMN_KZ + Zz * LMN_KY; if (sx < 1 || sy < 1 || sx >= W - 1 || sy >= B.H - 1) continue; const o1 = sy * W + sx; if (Z[o1] < z) { Z[o1] = z; I[o1] = id; if (sx < B.b[0]) B.b[0] = sx; if (sy < B.b[1]) B.b[1] = sy; if (sx >= B.b[2]) B.b[2] = sx + 1; if (sy >= B.b[3]) B.b[3] = sy + 1; }
    } } }
  lmnLight(B, L, Object.assign({ under: 0.5 }, o));
  // the fine things: the cord round his middle, his brow and eyes, his ears' shadow
  const dot = (p, c, near = 2.5) => { const q = lmnXY(p, y0); lmnDot(B, q.x, q.y, q.z + 0.6, c, near); }, fl = o.flash > 0.5; if (!fl) {
    const bl = lmnP(H, R.Mh, 0, 3.2, 0); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; dot(lmnP(bl, R.Mh, Math.cos(a) * 4.5, 0.5 * Math.sin(a * 2), Math.sin(a) * 5.3), K.hair[i % 3 ? 5 : 7]); } for (const s of [0.6, -0.5]) for (let j = 0; j < 7; j++) dot(lmnP(bl, R.Mh, 5.1 + j * 0.22, -1 - j * 1.1, s * (1 + j * 0.3)), K.hair[j % 2 ? 5 : 6]);
    const op = P.ey > 0.4; for (const s of [1, -1]) { for (let j = 0; j < 3; j++) dot(lmnP(Hd, Mk, 4.2, 0.9 - (j === 2 ? 0.4 : 0), s * (0.8 + j * 0.9)), PK('#2a1510')); dot(lmnP(Hd, Mk, 4.2, -0.3, 1.7 * s), PK(op ? (P.hot > 0.5 ? '#ffe9a0' : '#f0dcc0') : '#4a2a1e')); if (op) dot(lmnP(Hd, Mk, 4.4, -0.3, 1 * s), PK('#140a08')); } dot(lmnP(Hd, Mk, 5, -0.9, 0), PK('#d8a478')); dot(lmnP(Hd, Mk, 5.2, -1.7, 0), PK('#b88057')); for (const s of [1, -1]) { dot(lmnP(Hd, Mk, -0.4, 0.4, 4.9 * s), PK('#8c573a')); dot(lmnP(Hd, Mk, -0.4, -0.8, 4.9 * s), PK('#5e3725')); }          // (brow, eyes, nose)
    // the mark the cord left
    if (o.mark) { const a = R.arm.l, d = lmnN([a.W[0] - a.E[0], a.W[1] - a.E[1], a.W[2] - a.E[2]]), c = lmnMx(a.W, a.E, 0.24), q = lmnXY(c, y0); void d; for (let i = -2; i <= 2; i++) lmnDot(B, q.x + i * 0.8, q.y + 0.3 * i, q.z + 3, PK(Math.abs(i) < 2 ? '#fffbe6' : '#ffd878'), 6); }
  }
  if (o.also) o.also(B);
  // a dark line round all of him
  { const { I, W, P: PX, Z } = B, [x0, y1, x1, y2] = B.b, c = PK(o.line || '#050307'), add = []; for (let j = Math.max(1, y1 - 1); j < Math.min(B.H - 1, y2 + 1); j++) for (let i = Math.max(1, x0 - 1); i < Math.min(W - 1, x1 + 1); i++) { const q = j * W + i; if (!I[q] && (I[q - 1] || I[q + 1] || I[q - W] || I[q + W])) add.push(q); } for (const q of add) { PX[q] = c; I[q] = 1; Z[q] = 1e3; } B.b = [Math.max(0, x0 - 1), Math.max(0, y1 - 1), Math.min(W, x1 + 1), Math.min(B.H, y2 + 1)]; }
  lmnDown(B, was); return B;
}
// ================================================================ the two of them, as they are right now
// v.lmS: { P the lion's numbers, Q the man's, R its bones, V his, ft its feet, mf his, rp the braid, out how much of it is let out ... }, worked out once a picture (lmnNow)
// More numbers of the lion's: lw 1: in a leap, lp how far through it (0 off the ground, 1 down again) · gal 1: it gallops · and for each foot A B C D (a b c d): Aw 1: it's at Ax, floor row Ay, Az up · Aq 1: it's Af ahead, Ah up, As out from its own shoulder · Au the paw hangs · Ae it's stretched out
const LMN_LNUM = Object.assign({}, LMN_REST, { lw: 0, lp: 0, gal: 0, er: 0, stiff: 0, tang: 0, loose: 0, row: 0, sc: 1 }); for (const n of 'ABCD') for (const k of 'wxyzqfhsue') LMN_LNUM[n + k] = 0;
const lmnAt = (n, x, y, z, u = 0, e = 0) => ({ [n + 'w']: 1, [n + 'x']: x, [n + 'y']: y, [n + 'z']: z, [n + 'u']: u, [n + 'e']: e }), lmnRel = (n, f, h, s, u = 0, e = 0) => ({ [n + 'q']: 1, [n + 'f']: f, [n + 'h']: h, [n + 's']: s, [n + 'u']: u, [n + 'e']: e }), lmnFree = (...L) => { const o = {}; for (const n of L) { o[n + 'w'] = 0; o[n + 'q'] = 0; o[n + 'u'] = 0; o[n + 'e'] = 0; } return o; };
const LMN_LEAP = [[[0, 14, -46, 0.9, 0], [0.28, 58, -24, 0.4, 0.8], [0.68, 68, -40, 0.1, 1], [1, 46, -92, 0, 0.5]], [[0, -48, -86, 0, 0.8], [0.28, -86, -40, 0.4, 1], [0.68, -20, -52, 0.9, 0.1], [1, 16, -78, 0.4, 0]]];
const lmnLeapAt = (n, k) => { const L = LMN_LEAP[n < 'c' ? 0 : 1]; k = clamp(k, 0, 1); let i = 1; while (i < 3 && L[i][0] < k) i++; const a = L[i - 1], b = L[i], u = smooth((k - a[0]) / (b[0] - a[0])), o = a.map((q, j) => lerp(q, b[j], u)); o[1] += n === 'b' ? 7 : n === 'd' ? -9 : 0; o[2] += n === 'b' ? 5 : 0; return o; };
const LMN_OFFS = [{ c: 0, a: 0.25, d: 0.5, b: 0.75 }, { c: 0, d: 0.13, a: 0.5, b: 0.62 }];
// one foot: on the ground it stays where it is. want: where it ought to be by now, D: { go moving, p how far through its stride, duty, sd, lx ly how far ahead to put it, near, lift }
function lmnStep(q, want, D, dt, busy) {
  if (q.sw == null) { const far = Math.hypot(want.x - q.x, (want.y - q.y) / LMN_KZ); if (D.go ? (D.p > D.duty && q.p <= D.duty) || far > D.near * 6 : far > D.near && (!busy || far > D.near * 3)) { q.sw = 0; q.fx = q.x; q.fy = q.y; q.fh = q.h; q.sd = D.go ? D.sd : D.still; } }
  if (q.sw != null) { q.sw += dt / q.sd; const k = Math.min(1, q.sw), e = smooth(k); q.x = lerp(q.fx, want.x + D.lx, e); q.y = lerp(q.fy, want.y + D.ly, e); q.h = lerp(q.fh, 0, e) + D.lift * Math.sin(Math.PI * k); q.u = 0.9 * Math.sin(Math.PI * k); if (k >= 1) { q.sw = null; q.h = 0; q.u = 0; q.on = true; } } q.p = D.p;
}
function lmnFeet(S, P, dt) {
  const M = lmnFrame(P.th, 0, 0), G = S.ft || (S.ft = {}), out = {}, ok = dt > 0 && S.lx != null, dx = ok ? P.x - S.lx : 0, dy = ok ? P.y - S.ly : 0, sc = P.sc || 1, raw = ok ? Math.hypot(dx, dy / LMN_KZ) / dt / sc : 0, jump = raw > 2900, f = 1 - Math.exp(-dt * 16); S.sp = lerp(S.sp || 0, Math.min(620, raw), f); S.vx = lerp(S.vx || 0, ok ? dx / dt : 0, f); S.vy = lerp(S.vy || 0, ok ? dy / dt : 0, f); S.lx = P.x; S.ly = P.y;
  const gal = P.gal > 0.5, go = S.sp > 30 && P.z < 4, stride = clamp(112 + S.sp * 0.36, 128, 260) * (gal ? 1.1 : 1), duty = clamp(0.66 - S.sp * 0.0008, 0.32, 0.64); if (go) S.ph = (S.ph || 0) + S.sp * dt / stride; const ld = go ? Math.min(0.3, duty * stride / S.sp * 0.5) : 0, B = lmnBase(P); let busy = 0; for (const n of 'abcd') if (G[n] && G[n].sw != null) busy++;
  for (const n of 'abcd') {
    const ff = LMN_FT[n][0] * sc, fs = LMN_FT[n][1] * sc, w = { x: P.x + M.F[0] * ff + M.L[0] * fs, y: P.y + (M.F[2] * ff + M.L[2] * fs) * LMN_KZ }; let q = G[n]; if (!q || jump || dt > 0.3) q = G[n] = { x: w.x, y: w.y, h: 0, u: 0, sw: null, p: 0, ov: 0 }; const h = ((S.ph || 0) + LMN_OFFS[gal ? 1 : 0][n]) % 1, N = n.toUpperCase(), ov = Math.max(P.lw, P[N + 'q'], P[N + 'w']);
    if (ov <= 0.01 && q.ov > 0.01) { q.ov = 0; q.sw = 0; q.fx = q.x; q.fy = q.y; q.fh = q.h; q.sd = 0.2; } if (ov <= 0.01) { const was = q.sw; lmnStep(q, w, { go, p: h, duty, sd: clamp((1 - duty) * stride / Math.max(40, S.sp), 0.13, 0.46), still: 0.27, lx: clamp(S.vx * ld, -70, 70), ly: clamp(S.vy * ld, -26, 26), near: 13, lift: (go ? 9 + S.sp * 0.04 : 9) * sc }, dt, busy); if (was == null && q.sw != null) busy++; if (q.on) { q.on = false; S.down = { n, t: S.t, x: q.x, y: q.y, sp: S.sp }; } }
    let X = q.x, Y = q.y, H = q.h, U = q.u, E = 0; const sd = n === 'a' || n === 'c' ? 1 : -1, rel = (ah, up, out2, uu, ee, k) => { if (k <= 0) return; const c = n < 'c' ? lmnP(B.C, B.Mc, ah, up, (17 + out2) * sd) : lmnP(B.H, B.Mp, ah, up, (13 + out2) * sd); X = lerp(X, P.x + (c[0] - P.x) * sc, k); H = lerp(H, Math.max(0, c[1] * sc), k); Y = lerp(Y, P.y + c[2] * sc * LMN_KZ, k); U = lerp(U, uu, k); E = lerp(E, ee, k); };
    if (P.lw > 0) { const L = lmnLeapAt(n, P.lp); rel(L[1], L[2], 0, L[3], L[4], P.lw); } rel(P[N + 'f'], P[N + 'h'], P[N + 's'], P[N + 'u'], P[N + 'e'], P[N + 'q']); { const k = P[N + 'w']; if (k > 0) { X = lerp(X, P[N + 'x'], k); Y = lerp(Y, P[N + 'y'], k); H = lerp(H, P[N + 'z'], k); U = lerp(U, P[N + 'u'], k); E = lerp(E, P[N + 'e'], k); } }
    if (ov > 0.01) { if (ov < q.ov - 1e-5 || ov > 0.995) { q.x = X; q.y = Y; q.h = H; q.u = U; q.sw = null; } q.ov = ov; } out[n] = [P.x + (X - P.x) / sc, H / sc, (Y - P.y) / LMN_KZ / sc, U, E];
  } return out;
}
function lmnManFeet(S, Q, dt) {
  const M = lmnFrame(Q.th, 0, 0), G = S.mf || (S.mf = {}), out = {}, ok = dt > 0 && S.mx != null, dx = ok ? Q.x - S.mx : 0, dy = ok ? Q.y - S.my : 0, raw = ok ? Math.hypot(dx, dy / LMN_KZ) / dt : 0, f = 1 - Math.exp(-dt * 20); S.ms = lerp(S.ms || 0, Math.min(520, raw), f); S.mvx = lerp(S.mvx || 0, ok ? dx / dt : 0, f); S.mvy = lerp(S.mvy || 0, ok ? dy / dt : 0, f); S.mx = Q.x; S.my = Q.y;
  const air = Q.z > 2, go = S.ms > 9 && !air, stride = clamp(24 + S.ms * 0.16, 26, 66), duty = clamp(0.6 - S.ms * 0.0012, 0.3, 0.6); if (go) S.mp = (S.mp || 0) + S.ms * dt / stride; const ld = go ? duty * stride / S.ms * 0.5 : 0; let busy = 0; for (const n of 'ab') if (G[n] && G[n].sw != null) busy++;
  for (const n of 'ab') {
    const [ff, fs] = LMN_MFT[n], w = { x: Q.x + M.F[0] * (ff + Q.wd * (n === 'a' ? 5 : -5)) + M.L[0] * fs, y: Q.y + (M.F[2] * (ff + Q.wd * (n === 'a' ? 5 : -5)) + M.L[2] * fs) * LMN_KZ }; let q = G[n]; if (!q || dt > 0.3 || raw > 2600) q = G[n] = { x: w.x, y: w.y, h: 0, u: 0, sw: null, p: 0 };
    if (air) { q.x = w.x; q.y = w.y; q.h = Q.z; q.sw = 1; q.sd = 0.1; q.fx = w.x; q.fy = w.y; q.fh = 0; q.air = true; const tk = n === 'a' ? 1 : 0.5; out[n] = [w.x - M.F[0] * 5 * tk * Q.tk, Q.z + 5 * tk * Q.tk, (w.y - Q.y) / LMN_KZ - M.F[2] * 5 * tk * Q.tk, 0.5]; continue; }
    if (q.air) { q.air = false; q.sw = null; q.h = 0; q.x = w.x; q.y = w.y; S.mdown = { t: S.t, x: q.x, y: q.y, n }; }
    lmnStep(q, w, { go, p: ((S.mp || 0) + (n === 'a' ? 0 : 0.5)) % 1, duty, sd: clamp((1 - duty) * stride / Math.max(20, S.ms), 0.09, 0.34), still: 0.16, lx: S.mvx * ld, ly: S.mvy * ld, near: 4, lift: 2.4 + S.ms * 0.012 }, dt, busy); if (q.on) { q.on = false; S.mdown = { t: S.t, x: q.x, y: q.y, n }; } out[n] = [q.x, q.h, (q.y - Q.y) / LMN_KZ, q.u];
  } return out;
}
// its tail hangs from its hips, and every bit of it is a little later than the one before
const LMN_TLC = [0.1, -0.15, -0.42, -0.6, -0.56, -0.3, 0.1, 0.5, 0.75];
function lmnTailNow(S, R, P, dt, t) {
  const n = LMN_TLC.length, A = S.ta || (S.ta = new Float32Array(n).fill(-9)), Y = S.tb || (S.tb = new Float32Array(n)), dth = S.tth == null || dt <= 0 ? 0 : clamp((P.th - S.tth) / dt, -9, 9); S.tth = P.th; let p = lmnP(R.H, R.Mp, -27, 9, 0); const out = [p]; for (let i = 0; i < n; i++) {
    const a = P.tu + LMN_TLC[i] * (1 - 0.6 * P.stiff) + 0.1 * Math.sin(t * 1.5 - i * 0.7), y = P.td + (0.12 + 0.05 * i) * Math.sin(t * 1.15 - i * 0.55) + clamp(dth * 0.05 * (i + 1), -1.3, 1.3), k = 1 - Math.exp(-dt * (20 - 1.6 * i)); if (A[i] < -8) { A[i] = a; Y[i] = y; } A[i] += (a - A[i]) * k; Y[i] += (y - Y[i]) * k; const c = Math.cos(A[i]); p = lmnP(p, R.Mp, -10 * c * Math.cos(Y[i]), 10 * Math.sin(A[i]), 10 * c * Math.sin(Y[i])); if (p[1] < 3) p[1] = 3; out.push(p); } return out;
}
// ---------------------------------------------------------------- the braid, as a rope: it hangs, it drags, it's pulled tight. Points { x, h, z (a floor row over LMN_KZ) }, LMN_SEG of it from one to the next
const LMN_RN = Math.round(LMN_LONG / LMN_SEG);
const lmnPush = (p, A, B, r) => { const dx = B[0] - A[0], dh = B[1] - A[1], dz = B[2] - A[2], l2 = dx * dx + dh * dh + dz * dz || 1; let k = ((p.x - A[0]) * dx + (p.h - A[1]) * dh + (p.z - A[2]) * dz) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k; const x = p.x - A[0] - dx * k, h = p.h - A[1] - dh * k, z = p.z - A[2] - dz * k, d = Math.sqrt(x * x + h * h + z * z) || 0.01; if (d < r) { const q = (r - d) / d; p.x += x * q; p.h += h * q; p.z += z * q; } };
// the coils, lying on the ground by his feet: n points, the way they'll be when they get there
const lmnCoil = (x, y, n, i) => { const a = i / 9.2 * Math.PI * 2 + 0.6, r = 13 + 0.28 * i + 2 * Math.sin(i * 1.7); return { x: x + Math.cos(a) * r + 3 * Math.sin(i * 0.9), z: y / LMN_KZ + Math.sin(a) * r * 1.35 }; };
// S.out: how much of it is out. D: { nape, hand [x, h, row], R its bones (they're in the way), drop: { n0 the first point that falls, x y where, k 0..1 how far down } }
function lmnRope(S, D, dt) {
  const N = S.rp || (S.rp = []), m = clamp(S.out / LMN_SEG, 3, LMN_RN), last = Math.floor(m), hand = { x: D.hand[0], h: D.hand[1], z: D.hand[2] / LMN_KZ }, a = D.nape, y0 = D.R.y0 / LMN_KZ, root = { x: a[0], h: a[1], z: a[2] + y0 }, fresh = !N.length || dt > 0.3 || (S.rx != null && Math.hypot(root.x - S.rx, root.z - S.rz) > 190); S.rx = root.x; S.rz = root.z;
  if (fresh) { N.length = 0; for (let i = 0; i <= last; i++) { const u = i / m, x = lerp(root.x, hand.x, u), h = Math.max(1.5, lerp(root.h, hand.h, u) - 4 * u * (1 - u) * 22), z = lerp(root.z, hand.z, u) + 10 * Math.sin(u * Math.PI); N.push({ x, h, z, ox: x, oh: h, oz: z }); } } while (N.length > last + 1) N.pop(); while (N.length < last + 1) N.push({ x: hand.x, h: hand.h, z: hand.z, ox: hand.x, oh: hand.h, oz: hand.z, kin: 1 });
  if (D.drop && D.drop.k < 1) { const { n0, x, y, k } = D.drop; for (let i = Math.max(1, n0); i < N.length; i++) { const p = N[i], j = i - n0, c = lmnCoil(x, y, 0, j), w = j / 6.2 * Math.PI * 2, sx = hand.x + 6 * Math.sin(w), sh = hand.h - 11 * (1 - Math.cos(w)), u = smooth(k); p.x = lerp(sx, c.x, u); p.z = lerp(hand.z, c.z, u); p.h = Math.max(lmnThick(i * LMN_SEG), sh * (1 - k * k)); p.ox = p.x; p.oh = p.h; p.oz = p.z; p.kin = 2; } } else for (const p of N) p.kin = 0;
  if (dt <= 0) return N; const st = Math.min(8, Math.max(1, Math.round(dt * 120))), h1 = dt / st, g = 760 * h1 * h1, nk = D.R.neck, w = q => [q[0], q[1], q[2] + y0], A = w(nk.A), B = w(D.R.C), H = w(D.R.H), n = N.length - 1, rest = Math.max(1, S.out - n * LMN_SEG), body = !D.free;
  for (let q = 0; q < st; q++) {
    for (let i = 1; i <= n; i++) { const p = N[i]; if (p.kin === 2) continue; const gr = p.h <= lmnThick(i * LMN_SEG) * 1.05 + 0.2, d = gr ? 0.72 : 0.988, vx = clamp((p.x - p.ox) * d, -9, 9), vh = clamp((p.h - p.oh) * 0.988, -9, 9), vz = clamp((p.z - p.oz) * d, -9, 9); p.ox = p.x; p.oh = p.h; p.oz = p.z; p.x += vx; p.h += vh - g; p.z += vz; }
    for (let it = 0; it < 9; it++) {
      const r = N[0]; r.x = r.ox = root.x; r.h = r.oh = root.h; r.z = r.oz = root.z;
      for (let i = 0; i < n; i++) { const p = N[i], c = N[i + 1], dx = c.x - p.x, dh = c.h - p.h, dz = c.z - p.z, l = Math.sqrt(dx * dx + dh * dh + dz * dz) || 0.01, mn = i < 9 ? LMN_SEG * 0.94 : 0; if (l > LMN_SEG || l < mn) { const e = (l - (l > LMN_SEG ? LMN_SEG : mn)) / l, wa = i === 0 || p.kin === 2 ? 0 : c.kin === 2 ? 1 : 0.5, wb = c.kin === 2 ? 0 : 1 - wa; p.x += dx * e * wa; p.h += dh * e * wa; p.z += dz * e * wa; c.x -= dx * e * wb; c.h -= dh * e * wb; c.z -= dz * e * wb; } }
      for (let i = 0; i < Math.min(9, n - 1); i++) { const p = N[i], c = N[i + 2], dx = c.x - p.x, dh = c.h - p.h, dz = c.z - p.z, l = Math.sqrt(dx * dx + dh * dh + dz * dz) || 0.01, mn = LMN_SEG * (1.86 - 0.03 * i); if (l < mn) { const e = (l - mn) / l * 0.5, wa = i ? 0.5 : 0; p.x += dx * e * wa; p.h += dh * e * wa; p.z += dz * e * wa; c.x -= dx * e * (1 - wa); c.h -= dh * e * (1 - wa); c.z -= dz * e * (1 - wa); } }
      { const p = N[n], dx = hand.x - p.x, dh = hand.h - p.h, dz = hand.z - p.z, l = Math.sqrt(dx * dx + dh * dh + dz * dz) || 0.01; if (l > rest && p.kin !== 2) { const e = (l - rest) / l; p.x += dx * e; p.h += dh * e; p.z += dz * e; } }
      for (let i = 1; i <= n; i++) { const p = N[i], r2 = lmnThick(i * LMN_SEG); if (p.h < r2) p.h = r2; if (body && i > 1 && i < 26 && p.kin !== 2) { lmnPush(p, A, B, 19 + r2 * 0.8); lmnPush(p, B, H, 25 + r2 * 0.6); } }
    }
  } return N;
}
// the way through its points, smooth, as lmnBraid wants it. z from the row y0
function lmnRopePts(N, hand, y0, out) { const P = N.map((p, i) => [p.x, p.h, p.z - y0 / LMN_KZ, i * LMN_SEG]); if (hand) P.push([hand[0], hand[1], (hand[2] - y0) / LMN_KZ, out]); const L = [], n = P.length - 1; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; for (const u of [0, 0.5]) L.push(b.map((q, k) => (k === 3 ? lerp(q, c[3], u) : 0.5 * (2 * q + (c[k] - a[k]) * u + (2 * a[k] - 5 * q + 4 * c[k] - d[k]) * u * u + (3 * q - a[k] - 3 * c[k] + d[k]) * u * u * u)))); } L.push(P[n]); return L; }
// ================================================================ now
// LMN_KEYS[id](lm, v, a) -> { L keys for the lion, M for him (arPose), out(s) how much more of the braid is let out, drops [[when it's on the ground, how much more], ...], wire(s, S) the braid's shape while it's pulled tight, tick(S, s, t) }. Where: ar-lion-fx.js and ar-lion-up.js
// LMN_SCENE(v, t) -> { id, s } its arrival and its fall
const LMN_KEYS = {}, LMN_X2 = 396, LMN_Y2 = 298, LMN_END = [447, 1.4, 304];
let LMN_SCENE = () => null;
// keys are read in the order of their times, so they can be written down in any order
const lmnSorted = K => { if (K) for (const c of ['L', 'M']) if (K[c]) K[c].sort((a, b) => a[0] - b[0]); return K; };
const lmnV = () => { const F = typeof View !== 'undefined' && View.F, u = F && lmnOf(F); return u ? View.of(u) : null; }, lmnMine = v => { const F = View.F, a = F && F.act; return a && a.actor === v.u && a.sf && a.sf.lm ? a : null; };
// the second half, for the eye: from when the cord comes off his wrist
const lmnLate = (v, t) => { const a = lmnMine(v); if (a && a.sf.lm.id === 'knot') return arS(v, a, t) >= LMN_KNOT.slip; return !!v.u.arHalf; };
// somebody's coming at him: 1 while its paw is in the way
function lmnGuard(v, t) { const F = View.F, a = F && F.act; if (!a || a.actor.side !== 'hero' || !a.blows) return 0; let p = 1e9, q = -1e9; for (const b of a.blows) if ((b.tgt || a.target) === v.u && b.L != null) { p = Math.min(p, b.L); q = Math.max(q, b.L); } return p > 1e8 ? 0 : smooth(clamp((t - p + 0.5) / 0.3, 0, 1)) * (1 - smooth(clamp((t - q - 0.55) / 0.4, 0, 1))); }
const lmnHit = (v, t, d) => { const F = View.F; return v.hit && (!(F.act && F.act.actor === v.u) || (F.act.done && v.hit.t0 > F.act.lastL)) ? clamp(1 - (t - v.hit.t0) / d, 0, 1) : 0; }, lmnDaze = (v, t) => (v.dazeT != null && t >= v.dazeT ? smooth(clamp((t - v.dazeT) / 0.4, 0, 1)) : v.rise ? 1 - smooth(clamp((t - v.rise.t0) / 0.45, 0, 1)) : 0);
const lmnMixP = (P, D, k) => { if (k > 0) for (const c in D) P[c] = lerp(P[c], D[c], k); return P; };
// the lion, when nothing's going on. First half: up, over him. Second half: lying behind him, looking at him
const LMN_SHD = Object.assign({ x: 486, hh: 91, np: -0.02, hp: -0.3, ph: -0.05, ny: -0.1 }, lmnAt('A', 368, 302, 0)), LMN_TNG = Object.assign({ x: 512, hh: 62, ph: -0.32, np: -0.2, hp: 0.1, tu: 0.1 }, lmnRel('A', 4, -28, 2, 0.2, 0.2), lmnRel('B', -12, -26, 0, 0.4, 0)), LMN_TN2 = Object.assign({ x: 516, hh: 41, ph: -0.12, np: -0.16, hp: 0.04, tu: -0.2 }, lmnRel('C', 22, -31, 9, 0, 0.3), lmnRel('D', 8, -31, 10, 0, 0.3)), LMN_LIE = Object.assign({ loose: 1, x: 548, y: 264, hh: 36, th: Math.PI - 0.3, np: 0.62, hp: -0.7, tu: -0.32 }, lmnRel('A', 58, -33, 0, 0, 1), lmnRel('B', 50, -33, 0, 0, 1), lmnRel('C', 16, -31, 9, 0, 0.35), lmnRel('D', 8, -31, 9, 0, 0.35)), LMN_PIN = Object.assign({ x: 528, y: 280, hh: 76, th: Math.PI - 0.12, ph: -0.16, np: -0.12, hp: -0.42, ny: -0.1, tu: 0.12 }, lmnAt('A', 428, 291, 15, 0, 0.15)), LMN_DZ1 = { hh: 84, np: -0.5, hp: -0.1, ey: 0.4, ph: -0.12, x: 530 };
function lmnRestL(t, w) {
  const v = w.v, P = Object.assign({}, LMN_LNUM), tn = (w.turn || 0) * Math.PI * 2, late = lmnLate(v, t), br = Math.sin(t * 1.25); P.br = 1.5 * br; if (late) Object.assign(P, LMN_LIE); const lk = Math.floor(t / 2.9), k = smooth(clamp((t - lk * 2.9) / 0.5, 0, 1)), at = n => (hash2(n, 5, 881) < 0.42 ? -0.28 : 0.26 * (hash2(n, 6, 881) - 0.3)), yy = lerp(at(lk - 1), at(lk), k);
  P.np += 0.025 * Math.sin(t * 1.25 - 0.7); P.ny += late ? 0.12 * yy : yy; P.hy += late ? 0.1 * yy : 0.5 * yy; if (yy < -0.12 && !late) { P.hp -= 0.16 * k; } P.tu += 0.08 * Math.sin(t * 0.8); P.td += 0.3 * Math.sin(t * 0.9); P.er = 0.5 * bump(t % 5.3, 0.2, 0.3); { const w2 = t % 4.7; if (w2 < 0.13) P.ey = 0.1; }
  const g = w.sh = late ? 0 : lmnGuard(v, t); if (g > 0) lmnMixP(P, LMN_SHD, g); const tie = v.u.lmTie, o = tie ? smooth(clamp((t - (v.arOpT ?? -9)) / 0.4, 0, 1)) : 0; if (o > 0) { lmnMixP(P, tie === 'paw' ? LMN_PIN : LMN_TNG, o); if (tie === 'braid') { lmnMixP(P, LMN_TN2, smooth(clamp((t - (v.arOpT ?? -9) - 0.7) / 0.6, 0, 1))); const q = Math.sin(t * 7.4) * bump(t % 2.3, 0.1, 0.7); P.ro += 0.1 * q * o; P.np += 0.24 * Math.max(0, q) * o; P.x += 5 * q * o; } else { P.np -= 0.05 * Math.max(0, br) * o; } }
  P.th += tn; const d = lmnDaze(v, t); if (d > 0 && !late) lmnMixP(P, LMN_DZ1, d * (1 - o)); const h = lmnHit(v, t, 0.3); if (h > 0 && !late) { P.x += 7 * h * h; P.np += 0.12 * h; P.hp -= 0.16 * h; if (g > 0.5) { P.Ax += 7 * h; } } if (o > 0 && tie === 'braid') P.tang = o; return P;
}
// and the man
const LMN_MX = 376, LMN_MY = 309, LMN_MHOLD = { x: LMN_MX, y: LMN_MY, th: Math.PI - 0.2, lf: -8.5, lh: -5.5, ls: 7, rf: 1.5, rh: -11.5, rs: -6.5 }, LMN_MFREE = { x: LMN_X2, y: LMN_Y2, th: Math.PI + 0.3, lf: 3, lh: -10, ls: 7.5, rf: 5, rh: -8.5, rs: -7.5, le: 0.05 }, LMN_MPIN = { kn: 1, hh: 10, le: 0.95, rf: 10, rh: -13, rs: -6, lf: 10, lh: -12, ls: 6, np: 0.5, x: LMN_X2 - 1 };
function lmnRestM(t, w) {
  const v = w.v, late = lmnLate(v, t), Q = Object.assign({}, LMN_MAN, late ? LMN_MFREE : LMN_MHOLD), br = Math.sin(t * 1.6); Q.br = br; Q.rh += 0.25 * br; Q.lh += 0.2 * br; Q.ny = 0.16 * Math.sin(t * 0.5); if (t % 3.9 < 0.12) Q.ey = 0; if (late) Q.rh += 0.4 * Math.sin(t * 1.1);
  if (late) { const o = v.u.lmTie === 'paw' ? smooth(clamp((t - (v.arOpT ?? -9)) / 0.16, 0, 1)) : 0; if (o > 0) { lmnMixP(Q, LMN_MPIN, o); Q.le += 0.05 * Math.sin(t * 6) * bump(t % 1.9, 0.1, 0.5); } const d = lmnDaze(v, t); if (d > 0) lmnMixP(Q, { kn: 1, hh: 10.5, le: 0.45, np: -0.5, rf: 7, rh: -14, lf: 6, lh: -9 }, d * (1 - o)); const h = lmnHit(v, t, 0.34); if (h > 0) { Q.x += 5 * h * h; Q.le -= 0.42 * h; Q.np -= 0.3 * h; Q.rf += 5 * h; Q.rs -= 4 * h; Q.ls += 4 * h; Q.fl += 0.35 * h; } } return Q;
}
// everything about the two of them at t. Worked out once a picture, and in small steps if a lot of time went by
function lmnNow(v, t) {
  const S = v.lmS || (v.lmS = { L: { v }, M: { v }, t: null, out: 0, F: null }); if (S.F !== View.F) { S.F = View.F; S.t = null; S.L = { v }; S.M = { v }; S.rp = null; S.lx = S.mx = null; S.ft = S.mf = null; S.ta = null; S.hem = null; S.foot = []; S.down = S.mdown = null; } if (S.t === t) return S;
  let dt = S.t == null ? 1 : t - S.t; const cut = dt < -1e-6 || dt > 0.3; if (cut) { S.lx = S.mx = null; S.ft = S.mf = null; S.rp = null; S.hem = null; S.L.arS = S.M.arS = null; dt = 0; } S.t = t; S.dt = dt; S.down = null; S.mdown = null;
  let a = lmnMine(v), sc = LMN_SCENE(v, t); if (sc && sc.id === 'fall') a = null; else if (a) sc = null; let K = null, s = 0, id = null; if (a) { const lm = a.sf.lm; id = lm.id; if (lm.T.length && lm.who.length <= a.blows.length && lm.who.some((q, i) => a.blows[i].tgt && a.blows[i].tgt !== q)) { lm.who = lm.who.map((q, i) => a.blows[i].tgt || q); lm.K = undefined; if (S.L.arS) S.L.arS.src = null; if (S.M.arS) S.M.arS.src = null; } if (lm.K === undefined) lm.K = lmnSorted(LMN_KEYS[id] ? LMN_KEYS[id](lm, v, a) : null); K = lm.K; s = arS(v, a, t); const Z = lm.T.length ? lm.T[lm.T.length - 1] + 0.16 : 1e9; if (a.done && s > Z && !v.u.arHalf && a.blows.every(b => b.grade === 'clean')) { const w = s - Z; s = Z + (w < 0.7 ? w * 0.2 : 0.14 + (w - 0.7) * 1.3); } } else if (sc) { id = sc.id; s = sc.s; if (!S.scK || S.scI !== id) { S.scK = lmnSorted(LMN_KEYS[id] ? LMN_KEYS[id](null, v, null) : null); S.scI = id; } K = S.scK; }
  S.id = id; S.s = s; S.K = K; S.lm = a ? a.sf.lm : null; if (K && K.turn && s >= K.turn[0] && S.trn !== K) { S.trn = K; S.L.turn = (S.L.turn || 0) + K.turn[1]; } S.L.u = S.M.u = null; const o = { in: K && K.in != null ? K.in : 0.2, out: K && K.end != null ? K.end : 0.45, key: id || 'rest', s }, P = arPose(S.L, t, lmnRestL, K && K.L, o), Q = arPose(S.M, t, lmnRestM, K && K.M, o); if (P.tang == null) P.tang = 0;
  if (K && K.live) K.live(P, Q, s, S, t); S.P = P; S.Q = Q; S.late = lmnLate(v, t);
  S.R = lmnBones(P, lmnFeet(S, P, dt)); S.R.tail = lmnTailNow(S, S.R, P, dt, t); S.V = lmnManBones(Q, lmnManFeet(S, Q, dt)); lmnHem(S, S.V, Math.min(0.05, dt)); if (cut) for (let i = 0; i < 6; i++) lmnHem(S, S.V, 0.03);
  // the braid
  const base = LMN_NEAR, D = K && K.drops || []; let out = 0, drop = null; for (const [T, px] of D) { if (s >= T - 0.17) { if (s < T) { drop = { n0: Math.floor((base + out) / LMN_SEG), k: (s - T + 0.17) / 0.17, x: Q.x + (K.dx ?? 13), y: Q.y + 3 }; } out += px; } } if (K && K.back != null && s > K.back) out *= 1 - smooth(clamp((s - K.back) / (K.bd || 0.7), 0, 1)); if (!K && S.gave > 0) { S.gave = Math.max(0, S.gave - dt * 420); out = S.gave; } else S.gave = out; S.lo = clamp((S.lo ?? (S.late ? 1 : 0)) + (S.late ? dt * 1.5 : -dt * 3), 0, 1); S.out = base + out + 56 * S.lo; S.tied = K && K.tied ? K.tied(s) : !S.late;
  const h = S.V.arm.l.W, hand = S.tied ? [h[0], h[1], Q.y + h[2] * LMN_KZ] : S.end || (S.end = LMN_END.slice()); if (S.tied) S.end = null; S.hand = hand;
  const wire = K && K.wire ? K.wire(s, S) : null, big = P.sc || 1, np = S.R.nape; S.nape = [P.x + (np[0] - P.x) * big, np[1] * big, np[2] * big]; if (!S.tied && S.end) { const e = S.end, n = S.nape, dx = n[0] - e[0], dh = n[1] - e[1], dz = (P.y - e[2]) / LMN_KZ + n[2], l = Math.hypot(dx, dh, dz), far = S.out * 0.97; if (l > far) { const k = (l - far) / l; e[0] += dx * k; e[1] = Math.max(1.4, e[1] + dh * k); e[2] += dz * k * LMN_KZ; } else if (e[1] > 1.4 && !(K && K.holds && K.holds(s))) e[1] = Math.max(1.4, e[1] - dt * 160); } const DD = { nape: S.nape, hand, R: S.R, drop, free: P.ro > 0.7 || Math.abs(big - 1) > 0.02 }; if (wire && wire.k > 0) { lmnRope(S, DD, dt); const N = S.rp, n = N.length; for (let i = 0; i < n; i++) { const w = wire.at(Math.min(1, i * LMN_SEG / S.out), S), p = N[i]; p.x = lerp(p.x, w[0], wire.k); p.h = lerp(p.h, w[1], wire.k); p.z = lerp(p.z, w[2] / LMN_KZ, wire.k); p.ox = lerp(p.ox, p.x, wire.k); p.oh = lerp(p.oh, p.h, wire.k); p.oz = lerp(p.oz, p.z, wire.k); } } else { lmnRope(S, DD, dt); if (cut || !dt) for (let i = 0; i < 40; i++) lmnRope(S, Object.assign({}, DD, { drop: null }), 1 / 60); }
  { const c = S.R.C, k = P.sc || 1; S.at = a && a.done && !v.u.arHalf && Math.abs(P.x - LMN_REST.x) > 60 ? [P.x + (c[0] - P.x) * k - 8, P.y - c[1] * LMN_KY * k + c[2] * LMN_KZ * k + 12] : null; }
  S.pts = lmnRopePts(S.rp, S.tied || S.end ? hand : null, P.y, S.out); S.runs = lmnRuns(S); if (K && K.tick) K.tick(S, s, t, v); if (typeof lmnEach === 'function') lmnEach(v, S, t); return S;
}
// which bits of the braid go where: -1 with the lion (it may be behind it), 0 to 3 between the fighters' floor lines
const LMN_BAND = [247.4, 288.4, 329.4, 420];
function lmnRuns(S) { const { P, pts } = S, out = []; let cur = null; for (let i = 0; i < pts.length; i++) { const p = pts[i], row = P.y + p[2] * LMN_KZ, near = P.gone < 1 && Math.abs(p[0] - P.x) < 170 && row < P.y + 16 && row > P.y - 70, b = near ? -1 : row <= LMN_BAND[0] ? 0 : row <= LMN_BAND[1] ? 1 : row <= LMN_BAND[2] ? 2 : 3; if (!cur || cur.b !== b) { if (cur) cur.to = p[3]; cur = { b, from: p[3], to: p[3] }; out.push(cur); } else cur.to = p[3]; } return out; }
const lmnThk = (S, s) => { const sc = S.P.sc || 1; return sc === 1 ? 1 : lerp(sc, 1, clamp(s / S.out, 0, 1)); };
const lmnRings = (S, v) => { const o = S.K && S.K.rings ? S.K.rings(S.s, S) : null; if (o) return o; const n = S.late ? 5 : S.ringN ?? (v.u.lmRings || 0); return [0, 1, 2, 3, 4].map(i => (i < 5 - n ? 1 : 0)); };
const lmnShow = (q, B, px, py, k = 1) => { const [x0, y0, x1, y1] = B.b, w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return; if (Math.abs(k - 1) < 0.012) { q.drawImage(B.c, x0, y0, w, h, B.ox + x0, B.oy + y0, w, h); return; } q.imageSmoothingEnabled = false; q.drawImage(B.c, x0, y0, w, h, Math.round(px + (B.ox + x0 - px) * k), Math.round(py + (B.oy + y0 - py) * k), Math.round(w * k), Math.round(h * k)); };
// the coils he's still holding, and the cord round his wrist
function lmnLoops(B, S) {
  const { Q, V } = S, w = V.arm.l.W, left = LMN_LONG - S.out, n = left / 62; if (n > 0.15) { const L = [], m = Math.ceil(n * 9), M = V.Mh; for (let i = 0; i <= m; i++) { const u = i / m * n, a = u * Math.PI * 2, j = Math.floor(u), rx = 5 + 1.3 * (j % 3), rh = 7.5 + 1.7 * ((j * 2) % 3); L.push(lmnP(w, M, rx * Math.sin(a) - 1.2 * (j % 2), -rh * (1 - Math.cos(a)) + 1, 0.6 + 0.8 * u).concat(S.out + u * 62)); } lmnBraid(B, Q.y, L, { near: 3, v: 0.6 }); }
}
// (while it only stands or lies there breathing, the lion is painted every second frame: it's the big part of the work. He's painted every time)
const LMN_BIG = { one: 1, knot: 1, fall: 1, walk: 1, come: 1 };
function lmnPaint(v, S, t) {
  if (S.pt === t) return; S.pt = t; const { P, Q, R, V } = S, fl = lmnHit(v, t, 0.13), rings = lmnRings(S, v), G = S.glow || null, GL = S.glowL || null, calm = S.LB && (S.late ? !LMN_BIG[S.id] : !S.id) && t - (v.arOpT ?? -9) > 1.2 && !(lmnHit(v, t, 0.5) > 0), wait = calm && t > S.lp && t - S.lp < 0.026; if (P.gone < 0.99 && !wait) { S.lp = t; const B = S.LB || (S.LB = lmnBuf(470, 350)); lmnLion(B, R, { t, v: -4.4 * P.dim, dim: P.dim, rim: 1 - 0.8 * P.dim, flash: S.late ? 0 : 0.62 * fl, fx: S.at ? P.x + (S.at[0] - P.x) / (P.sc || 1) : 374, fy: S.at ? P.y + (S.at[1] - P.y) / (P.sc || 1) : 262, fr: 84, glow: GL, also: b => { const sc = P.sc || 1, pts = Math.abs(sc - 1) < 0.012 ? S.pts : S.pts.map(p => [P.x + (p[0] - P.x) / sc, p[1] / sc, p[2] / sc, p[3]]); for (const r of S.runs) if (r.b < 0) lmnBraid(b, P.y, pts, { from: r.from, to: r.to + 0.01, near: 5, rings, loose: P.loose || 0, v: -4 * P.dim, thk: s => lmnThk(S, s) / sc }); if (P.tang > 0.03) lmnTangle(b, S, P.tang, rings); } }); }
  if (Q.gone < 0.99) { const B = S.MB || (S.MB = lmnBuf(150, 170)); lmnMan(B, V, S.hem, { t, rimW: 1, v: (Q.lit || 0) - 4 * (Q.dim || 0), rim: 1 - 0.7 * (Q.dim || 0), flash: S.late ? fl : 0, glow: G, mark: S.late || S.id === 'fall', also: b => { if (S.tied) lmnLoops(b, S); } }); }
}
// (with two rings off, the loose hair's round its front legs)
function lmnTangle(B, S, k, rings) { const { R, P } = S, a = R.leg.a, b = R.leg.b; void rings; for (let j = 0; j < 4; j++) { const u = 0.2 + 0.24 * j, p = lmnMx(a.E, a.F, u), q = lmnMx(b.E, b.F, u), c = lmnMx(p, q, 0.5), rx = Math.hypot(p[0] - q[0], p[2] - q[2]) / 2 + 12, an = Math.atan2(p[2] - q[2], p[0] - q[0]), L = [], n = Math.ceil(17 * k); for (let i = 0; i <= n; i++) { const w = i / 16 * Math.PI * 2 + j * 1.9, x = Math.cos(w) * rx, z = Math.sin(w) * 14; L.push([c[0] + x * Math.cos(an) - z * Math.sin(an), Math.max(2, c[1] + 6 * Math.sin(w * 1.5 + j) + 2 * Math.cos(w)), c[2] + x * Math.sin(an) + z * Math.cos(an), 60 + 24 * j + i * 6]); } if (n > 2) lmnBraid(B, P.y, L, { near: 2, loose: 0.9, rings: [0, 0, 0, 0, 0] }); } }
function lmnBandDraw(q, v, t, i) { const S = lmnNow(v, t); let any = false; for (const r of S.runs) if (r.b === i) any = true; if (!any) return; const B = LMN_RB.b || (LMN_RB.b = lmnBuf(660, 420)), was = B.b.slice(); lmnClear(B); B.b = [B.W, B.H, 0, 0]; B.ox = -10; B.oy = -30; for (const r of S.runs) if (r.b === i) lmnBraid(B, S.P.y, S.pts, { from: r.from, to: r.to + 0.01, near: 4, rings: lmnRings(S, v), loose: S.P.loose || 0, v: -3 * S.P.dim + (S.wireK || 0), thk: s => lmnThk(S, s) }); if (B.b[2] <= B.b[0]) B.b = [0, 0, 0, 0]; lmnDown(B, was); lmnShow(q, B); }
const LMN_RB = {};
// what they put on the ground under them: a shadow away from the fires
function lmnUnder(q, t) {
  const v = lmnV(); if (!v) return; const S = lmnNow(v, View.F.t), { P, Q, R } = S, row = []; const el = (x, y, rx, ry, k) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const e = 1 - (j * j) / (ry * ry); if (e <= 0) continue; const w = rx * Math.sqrt(e), Y = Math.round(y + j), r = row[Y] || (row[Y] = []); r.push([x - w, x + w, k]); } };
  if (typeof lmnGround === 'function') lmnGround(q, v, S, S.t); if (P.gone < 0.5) { const sc = P.sc || 1, up = Math.max(0, P.z), k = sc / (1 + up * 0.012), g = (p, rx, ry) => el(P.x + (p[0] - P.x) * sc - 3, P.y + p[2] * LMN_KZ * sc + 3, rx * k, ry * k, 1); const lo = clamp((100 - P.hh) / 70, 0, 1); for (let i = 0; i <= 6; i++) { const p = lmnMx(R.C, R.H, i / 6); g(p, 29 + 7 * lo, 9 + 3 * lo); } for (const n of 'abcd') { const l = R.leg[n]; if (l.F[1] < 12) el(P.x + (l.F[0] - P.x) * sc - 1, P.y + l.F[2] * LMN_KZ * sc + 1, 13 * sc, 4 * sc, 1); } }
  q.fillStyle = `rgba(4,3,6,${0.5 * (1 - 0.5 * P.dim)})`; for (const y in row) { const L = row[y].sort((a, b) => a[0] - b[0]); let x0 = L[0][0], x1 = L[0][1]; const put = () => q.fillRect(Math.round(x0), +y, Math.max(1, Math.round(x1) - Math.round(x0)), 1); for (const [a, b] of L) { if (a > x1 + 1) { put(); x0 = a; x1 = b; } else if (b > x1) x1 = b; } put(); }
  if (Q.gone < 0.5) { row.length = 0; const k = 1 / (1 + Q.z * 0.03); el(Q.x, Q.y + 1, 10 * k, 3.4 * k, 1); q.fillStyle = 'rgba(4,3,6,0.5)'; for (const y in row) for (const [a, b] of row[y]) q.fillRect(Math.round(a), +y, Math.round(b) - Math.round(a), 1); }
}
if (typeof a5Art === 'function' && typeof View !== 'undefined') {
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  const A = a5Art('arLion', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 28, hitX: 5, smooth: { hold: {} }, state: v => { v.shK = 0; }, art: { tall: 60, wide: 60, front: 26, mass: 3, camTall: 270, planted: true, blurK: () => 0, face: { x: 54, y: 84, size: 70 }, hurt: () => ({}) } }), late = () => { const v = lmnV(); return !v || !!v.u.arHalf; };
  // (where a hit on it lands: on the paw it puts in the way, or on its shoulder if it's still out among you)
  Object.defineProperty(A, 'hitX', { get: () => { const v = lmnV(); return late() ? LMN_X - LMN_X2 + 5 : v.lmS && v.lmS.at ? v.u.x - v.lmS.at[0] : 50; }, configurable: true }); Object.defineProperty(A, 'hitY', { get: () => { const v = lmnV(); return late() ? 288 - LMN_Y2 + 23 : v.lmS && v.lmS.at ? v.u.y - v.lmS.at[1] : 28; }, configurable: true });
  const rs0 = View.reset; View.reset = function () {
    const r = rs0.apply(this, arguments), u = this.F && lmnOf(this.F); LMNW.see = u ? lmnSee : null; LMNW.under = u ? lmnUnder : null; if (!u) return r; const v = this.of(u);
    sfkProp(v, '!lmnL', () => { const S = lmnNow(v, View.F.t); return S.P.row || S.P.y + 2; }, (q, t) => { const S = lmnNow(v, t); if (S.P.gone > 0.98) return; lmnPaint(v, S, t); lmnShow(q, S.LB, S.P.x, S.P.y, S.P.sc || 1); });
    sfkProp(v, '!lmnM', () => { const S = lmnNow(v, View.F.t); return S.Q.row || S.Q.y + 0.3; }, (q, t) => { const S = lmnNow(v, t); if (S.Q.gone > 0.98) return; lmnPaint(v, S, t); lmnShow(q, S.MB); });
    for (let i = 0; i < 4; i++) sfkProp(v, '!lmnR' + i, () => LMN_BAND[i], (q, t) => lmnBandDraw(q, v, t, i)); return r;
  };
}
// what the fires see: where he is, and how much of the white gold is still theirs
function lmnSee(t) { const v = lmnV(); if (!v) return { x: 376, y: 300 }; const S = lmnNow(v, View.F.t), e = typeof lmnFires === 'function' ? lmnFires(v, S, t) : null; return Object.assign({ x: S.Q.x, y: S.Q.y, dull: S.late ? 1 : 0 }, e); }
