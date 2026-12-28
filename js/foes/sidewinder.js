'use strict';
// THE SIDEWINDER (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with sdw.
//
// It has no joints to put anywhere. Its body's a line: SDW_N + 1 points in the place itself, [across the stage, stage y of the ground under it, how high], from the tip of its tail to where its head joins on. Everything else is worked out from that:
//   sdwCoil(o)         the line when it's at home: round and round on the sand, and the front of it up in an S. o: the numbers of a pose
//   sdwLong(...)       the line when it's lying there stretched out
//   sdwWalk(T, q)      the line when it's going along a track T, as far as q. All of it goes where its head has been
//   sdwBody(B, Q, o)   paints that line into B, with real scales, bands, a belly. The back's always uppermost, as far as it can be
//   sdwHead(...)       its head, in the round, and sdwInk colors all of it: the sun's behind it on the right, as everywhere on this beach
// At home it's an ordinary sprite. When it goes anywhere it's drawn on the stage itself, in lanes, so there can be one of you between two loops of it (sidewinder-fx.js).
const SDW_N = 120, SDW_L = 492, SDW_DS = SDW_L / SDW_N, SDW_SA = 0.36, SDW_CA = 0.93;
const SDW_R = ['#1c0e2a', '#34182f', '#5a2f3c', '#8c5448', '#bc8058', '#e0ac78', '#f8d49c', '#ffecc4', '#fffbe8'].map(PK), SDW_S = ['#0c0618', '#180a24', '#2a1230', '#421e34', '#64303a', '#8c4c44', '#bc7c54', '#ecb87c', '#fff0c0'].map(PK), SDW_B = ['#2a1836', '#54304a', '#83545a', '#b07e6c', '#d4a684', '#eccaa0', '#fce4bc', '#fff8dc'].map(PK), SDW_M = ['#1c0620', '#440c30', '#7c2444', '#b4505c', '#e08c88', '#f8bcac', '#ffe0d0', '#fff6ee'].map(PK), SDW_F = ['#4c3048', '#8c6470', '#c8a08c', '#f0d4ac', '#fff4d8', '#ffffff'].map(PK), SDW_FB = ['#4c3048', '#7c5460', '#b08878', '#d4b494', '#ecd4ac', '#fce8c4'].map(PK), SDW_FA = ['#4c3048', '#7c4030', '#b06c2c', '#d89838', '#f0bc4c', '#fce08c'].map(PK);
const SDW_SAND = ['#33264c', '#54406a', '#80607a', '#b08484', '#dcac90', '#f8d0a4', '#ffecc8', '#fffbe8'], SDW_EYE = [67, 4.6, 19.6];
const sdwSm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// how thick it is there: 0 the tip of its tail, 1 behind its head
const sdwGirth = k => (k < 0.3 ? 0.7 + 10.7 * Math.pow(k / 0.3, 0.74) : k < 0.7 ? 11.4 + 1.1 * Math.sin((k - 0.3) / 0.4 * Math.PI) : 11.4 - 4.5 * Math.pow((k - 0.7) / 0.3, 1.5));

// ---------------------------------------------------------------- the sheet it's painted on: how near, which part, which way it faces, and what color
function sdwSheet(W, H, ox, oy) { const N = W * H; return { W, H, ox, oy, Z: new Float32Array(N).fill(-1e9), id: new Uint8Array(N), sg: new Int16Array(N), nx: new Float32Array(N), ny: new Float32Array(N), tt: new Float32Array(N), col: new Uint32Array(N), x0: W, y0: H, x1: -1, y1: -1 }; }
function sdwClear(B) { if (B.x1 >= 0) for (let y = B.y0; y <= B.y1; y++) { const o = y * B.W; B.Z.fill(-1e9, o + B.x0, o + B.x1 + 1); B.id.fill(0, o + B.x0, o + B.x1 + 1); B.col.fill(0, o + B.x0, o + B.x1 + 1); } B.x0 = B.W; B.y0 = B.H; B.x1 = B.y1 = -1; }
// one piece: from a to b, as it's seen (x, y, how near), so thick at each end
function sdwCap(B, ax, ay, az, bx, by, bz, r0, r1, id, sg) {
  const { W, H, Z } = B; ax -= B.ox; bx -= B.ox; ay -= B.oy; by -= B.oy; const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey || 1e-6, m = Math.max(r0, r1), x0 = Math.max(0, Math.floor(Math.min(ax, bx) - m)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + m)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - m)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + m)); if (x1 < x0 || y1 < y0) return;
  if (x0 < B.x0) B.x0 = x0; if (x1 > B.x1) B.x1 = x1; if (y0 < B.y0) B.y0 = y0; if (y1 > B.y1) B.y1 = y1; const dz = bz - az, dr = r1 - r0;
  for (let y = y0; y <= y1; y++) { const Y = y + 0.5 - ay; for (let x = x0; x <= x1; x++) { const X = x + 0.5 - ax; let t = (X * ex + Y * ey) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = r0 + dr * t, p = X - ex * t, q = Y - ey * t, d = r * r - p * p - q * q; if (d <= 0) continue; const z = az + dz * t + Math.sqrt(d), i = y * W + x; if (z <= Z[i]) continue; Z[i] = z; B.id[i] = id; B.sg[i] = sg; B.tt[i] = t; B.nx[i] = p / r; B.ny[i] = q / r; } }
}
// as it's seen: x across, y down the screen, z toward us. For a place (d in stage pixels) and for a direction (d in its own)
const sdwAt = (x, d, h) => [x, d - SDW_CA * h, d * 2.583 + SDW_SA * h], sdwDir = (x, d, h) => [x, SDW_SA * d - SDW_CA * h, SDW_CA * d + SDW_SA * h], sdwDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sdwUnit = v => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; }, sdwX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------------------------------------------------------------- its head. a ahead from where the neck joins, b up, c toward its left. ps: where it's pointing (0 the party, 90 us), dip: nose down, roll: the top of it toward its left, gape: the jaw, k: how big (1 is 130 long)
function sdwHead(o) {
  const cs = Math.cos(o.ps * D2R), sn = Math.sin(o.ps * D2R), cp = Math.cos(o.dip * D2R), sp = Math.sin(o.dip * D2R), cr = Math.cos((o.roll || 0) * D2R), sr = Math.sin((o.roll || 0) * D2R), f = sdwDir(-cs * cp, sn * cp, -sp), u0 = sdwDir(-cs * sp, sn * sp, cp), c0 = sdwDir(sn, cs, 0), u = u0.map((v, i) => v * cr + c0[i] * sr), c = c0.map((v, i) => v * cr - u0[i] * sr), K = o.k, O = o.at, cg = Math.cos(o.gape * D2R), sg = Math.sin(o.gape * D2R), PV = [8, -9];
  const jaw = (a, b) => [PV[0] + (a - PV[0]) * cg + (b - PV[1]) * sg, PV[1] - (a - PV[0]) * sg + (b - PV[1]) * cg], unjaw = (a, b) => [PV[0] + (a - PV[0]) * cg - (b - PV[1]) * sg, PV[1] + (a - PV[0]) * sg + (b - PV[1]) * cg];
  const at = (a, b, z = 0) => [0, 1, 2].map(i => O[i] + K * (a * f[i] + b * u[i] + z * c[i])), J = (a, b, z = 0) => at(...jaw(a, b), z), L = [], cap = (tag, fn, ...P) => { for (let i = 1; i < P.length; i++) L.push([fn(P[i - 1][0], P[i - 1][1], P[i - 1][2]), fn(P[i][0], P[i][1], P[i][2]), P[i - 1][3] * K, P[i][3] * K, tag]); };
  cap(1, at, [-4, 1, 0, 17], [26, 4, 0, 18], [54, 5, 0, 16.5], [88, 1.6, 0, 11.6], [104, -0.6, 0, 9]); for (const s of [1, -1]) { cap(1, at, [0, -2, 15 * s, 13], [18, -1, 23 * s, 14.4], [40, 0.6, 20.5 * s, 13.6], [66, 0.6, 14 * s, 11.4], [94, -1, 7.4 * s, 8.6]); cap(1, at, [50, 12.6, 17.6 * s, 5.2], [66, 13, 17.4 * s, 5.6], [80, 9.4, 13.4 * s, 4.6], [102, 4.4, 7 * s, 4]); cap(6, at, [66.5, 4.6, 19.4 * s, 8.8], [67, 4.6, 19.6 * s, 8.8]); }
  if (!o.nojaw) for (const s of [1, -1]) cap(2, J, [6, -14, 19 * s, 7.4], [34, -15, 18 * s, 7.4], [66, -13, 12 * s, 6.4], [97, -10, 4.4 * s, 5.4]); if (!o.nojaw) cap(2, J, [10, -17, 0, 8], [50, -16.6, 0, 8], [90, -13.4, 0, 6]); if (o.gape > 8 && !o.nojaw) for (const s of [1, -1]) cap(8, at, [14, -7, 21 * s, 5], [...jaw(16, -13), 19 * s, 5]);
  const hf = Math.max(1, 0.55 / K); for (const s of [1, -1]) { cap(3, at, [63, 14.6, 18.6 * s, 7], [63, 22, 21 * s, 5.4 * hf], [60, 32, 23.6 * s, 3.4 * hf], [55, 42, 25 * s, 1.1 * hf]); if (o.gape > 8 && !o.nofang) { cap(5, at, [91, -6, 7.6 * s, 5], [93.6, -13, 8.2 * s, 4.4], [94, -18, 8.4 * s, 3.4]); cap(4, at, [94, -14, 8.6 * s, 3.7 * hf], [95, -26, 9 * s, 3.3 * hf], [93, -38, 9 * s, 2.6 * hf], [87.6, -49, 8.8 * s, 1.7 * hf], [81, -57, 8.4 * s, 0.8 * hf]); } }
  return { L, at, unjaw, f, u, c, uj: u.map((v, i) => v * cg + f[i] * sg), k: K, gape: o.gape, tip: at(114, -4), eye: at(...SDW_EYE), inv: (x, y, z) => { const q = [(x - O[0]) / K, (y - O[1]) / K, (z - O[2]) / K]; return [sdwDot(q, f), sdwDot(q, u), sdwDot(q, c)]; } };
}
// a skin of keeled scales: s along, t across, each w by h. How much lighter or darker here
const sdwScale = (s, t, w, h) => { const R = Math.floor(t / h), q = t / h - R - 0.5, S = s / w + (R & 1) * 0.5, p = S - Math.floor(S) - 0.5, d = Math.abs(q) * 1.9 + Math.pow(Math.max(0, p + 0.12) * 1.7, 2) + Math.pow(Math.max(0, -p - 0.3) * 3, 2); return d > 0.92 ? -1.15 : Math.abs(q) < 0.13 && p > -0.34 && p < 0.3 ? 1.05 : q < 0 ? 0.3 : -0.25; };

// ---------------------------------------------------------------- the line, onto the sheet. Q: { x, d, h: Float32Array(SDW_N + 1) }. o: gr how thick (1), u0 how far the skin has slid along, bk which way its back leans when it's upright (1: away from the party on the left), roll: turned over onto its back (1), clip: false paints what's under the sand too, sk: where to keep its workings, from, to: only those pieces (0 first, it works everything out then)
const SDW_UP = sdwDir(0, 0, 1), SDW_SK = { D: [], S: [], r: new Float32Array(SDW_N + 1) };
function sdwBody(B, Q, o = {}) {
  const n = SDW_N, K = o.sk || SDW_SK, gr = o.gr || 1, i0 = o.from || 0; if (!i0) { K.P = []; for (let i = 0; i <= n; i++) K.P.push(sdwAt(Q.x[i], Q.d[i], Q.h[i])); } const P = K.P, bk = o.bk == null ? 1 : o.bk, ro = (o.roll || 0) * Math.PI;
  if (!i0) for (let i = 0; i <= n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], T = sdwUnit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), V = [SDW_UP[0] + 0.62 * bk, SDW_UP[1], SDW_UP[2] + 0.42], q = sdwDot(V, T); let D = sdwUnit([V[0] - q * T[0], V[1] - q * T[1], V[2] - q * T[2]]), S = sdwX(T, D);
    if (ro) { const c = Math.cos(ro * Math.min(1, 1.6 * Math.sin(i / n * 2.6 + 0.3))), s = Math.sin(ro * Math.min(1, 1.6 * Math.sin(i / n * 2.6 + 0.3))), D1 = D.map((v, j) => v * c + S[j] * s); S = S.map((v, j) => v * c - D[j] * s); D = D1; } K.D[i] = D; K.S[i] = S; K.r[i] = sdwGirth(i / n) * gr * (o.fat ? o.fat(i / n) : 1);
  }
  for (let i = i0; i < Math.min(n, o.to || n); i++) { const r = Math.max(K.r[i], K.r[i + 1]); if (r < 0.4 || Q.h[i] < -r - 1 && Q.h[i + 1] < -r - 1) continue; sdwCap(B, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], K.r[i], K.r[i + 1], 9, i); }
}
const sdwHeadOn = (B, HD, i0 = 0, i1 = 1e9) => { for (const [a, b, r0, r1, tag] of HD.L.slice(i0, i1)) sdwCap(B, a[0], a[1], a[2], b[0], b[1], b[2], r0, r1, tag, 0); };
// what color it is, every pixel of it. o: u0, clip, wink: its eyes are shut, ds: how far apart the points of its line are, us: how much bigger its pattern is, y0, y1: only those lines of the sheet
function sdwInk(B, HD, o = {}) {
  const { W, H, Z, id, sg, tt, nx, ny, col } = B, K = o.sk || SDW_SK, clip = o.clip !== false, T = 5, u0 = o.u0 || 0, k = HD ? HD.k : 1, Kd = K.D, Ks = K.S, st = Math.max(1, Math.round(k * 1.2)), rb = o.rb || null, hi = o.hi || null, eyeSl = Math.max(1.5, 0.62 / k), ds = o.ds || SDW_DS, us = o.us || 1, sw = us > 1.5 ? 7.6 : 4.6, sh = us > 1.5 ? 5.6 : 3.5, hw = k > 1.2 ? 4.4 : k > 0.7 ? 5.4 : 9, hh = k > 1.2 ? 3.8 : k > 0.7 ? 4.6 : 8; let R, v, tint;
  for (let y = Math.max(0, B.y0, o.y0 == null ? 0 : o.y0); y <= Math.min(H - 1, B.y1, o.y1 == null ? H : o.y1); y++) for (let x = B.x0, i = y * W + x; x <= B.x1; x++, i++) {
    const z = Z[i]; if (z < -1e8) continue; const X = x + B.ox, Y = y + B.oy; if (clip) { const h = -SDW_CA * (Y + 0.5) + SDW_SA * z; if (h < (hi ? hi(X, 0.1303 * Y + 0.3367 * z) : 0) + 0.4 + 1.6 * (hash2(X, Y >> 1, 77) - 0.5)) { col[i] = 0; continue; } }
    const a = nx[i], b = ny[i], c = Math.sqrt(Math.max(0, 1 - a * a - b * b)), zl = x ? Z[i - st] : -1e9, zr = x < W - 1 ? Z[i + st] : -1e9, zu = y >= st ? Z[i - W * st] : -1e9, zd = y < H - st ? Z[i + W * st] : -1e9, far = z - T, near = z + T, id1 = id[i];
    const sun = Math.max(0, a * 0.66 - b * 0.62 - 0.1 * c), sky = Math.max(0, -a * 0.42 - b * 0.6 + 0.66 * c), out = zl < far || zr < far || zu < far || zd < far, rim = out && (zr < far || zu < far) && a * 0.7 - b * 0.7 > 0.1 ? 1 : 0, und = zl > near || zr > near || zu > near || zd > near ? 1 : (x > 2 && Z[i - 3] > near) || Z[i + 3] > near || (y > 3 && Z[i - W * 3] > near) || (y < H - 4 && Z[i + W * 3] > near) ? 0.5 : 0;
    R = SDW_R; v = 0.5 + 3.4 * sun + 2.9 * Math.pow(sky, 1.6) + rim * 2.2 - (out && !rim ? 0.8 : 0) - 1.5 * und; tint = 0.26 * Math.max(0, sky - sun * 1.4) * (a < 0 ? 1 : 0.5);
    if (id1 === 9) {
      const j = sg[i], t = tt[i], D = Kd[j], E = Kd[j + 1], S = Ks[j], S2 = Ks[j + 1], w = a * lerp(D[0], E[0], t) + b * lerp(D[1], E[1], t) + c * lerp(D[2], E[2], t), s = a * lerp(S[0], S2[0], t) + b * lerp(S[1], S2[1], t) + c * lerp(S[2], S2[2], t), ph = Math.atan2(s, w), r = lerp(K.r[j], K.r[j + 1], t), u = (j + t) * ds + u0 + (rb ? rb(j) : 0), ub = u / us, n = (flbNoise(ub / 7 + 40, ph * 1.6 + 9, 601) - 0.5) * 4, U = (((ub + n) / 27) % 1 + 1) % 1, q = Math.abs(U - 0.5), sd = w > -0.08 ? 0.3 - q - 0.12 * Math.pow(Math.max(0, 0.5 - w), 2) : -1, U2 = (U + 0.5) % 1, sp = 0.15 - Math.hypot(U2 - 0.5, (w + 0.34) * 0.75);
      if (w < -0.52) { R = SDW_B; tint *= 0.4; v += 1.5 + (((ub / 4.4) % 1 + 1) % 1 > 0.76 ? -1.2 : 0.2); } else { const e = Math.max(sd, sp); if (e > 0) R = SDW_S; if (e > 0 && e < 0.05) v -= 0.7; else if (e > 0.12) v += 0.35; else if (e < 0 && e > -0.06) v += 0.6; v += 0.72 * sdwScale(u, ph * r, sw, sh); }
    } else {
      const [A, Bb, C] = HD.inv(X + 0.5, Y + 0.5, z), n = flbNoise(A / 8, (Bb + C) / 7, 602), side = Math.abs(C), sc = k > 0.7 ? 0.85 : 0.5;
      if (id1 === 6) { const du = A - SDW_EYE[0], dv = Bb - SDW_EYE[1], d = Math.hypot(du, dv), an = Math.atan2(dv, du); if (o.wink) { R = SDW_S; v -= Math.abs(dv) < 0.7 / k ? 1.6 : 0; } else if (d < 7.6) { col[i] = d > 7.6 - 0.8 / Math.min(1, k * 1.4) && k > 0.7 ? PK('#1c0a14') : Math.abs(du) < eyeSl * Math.sqrt(Math.max(0, 1 - Math.pow(dv / 7.4, 2))) ? PK('#0c0410') : dv > 4.2 ? PK('#c47c28') : d > 5.6 ? PK('#e89c34') : hash2(Math.round(an * 7), 1, 631) > 0.55 ? PK(d > 3.4 ? '#f8c850' : '#fff0b0') : PK(d > 3.4 ? '#ffdc7c' : '#fff8d4'); continue; } else { R = SDW_S; v -= 0.4; } }
      else if (id1 === 2) { const [ja, jb] = HD.unjaw(A, Bb), rc = ja < 34 ? 19 : ja < 66 ? lerp(19, 13, (ja - 34) / 32) : lerp(13, 5, (ja - 66) / 31), up = a * HD.uj[0] + b * HD.uj[1] + c * HD.uj[2]; if (HD.gape > 8 && (jb > -9.6 || (up > 0.02 && side < rc + 1.5))) { R = SDW_M; const gl = Math.hypot((ja - 50) / 9, C / 4.4), tg = side < 1.1 && ja > 60; v = v * 0.66 + 1.9 - 2.8 * (1 - sdwSm(6, 58, ja)) + (jb > -9.4 ? 0.9 : 0) + (gl < 0.55 ? -3 : gl < 1 ? 1.4 : 0) + (tg ? -0.9 : 0); tint = 0; } else { R = SDW_B; const q = (ja + 3) / 9 - Math.floor((ja + 3) / 9); v += jb > -15 ? (q < 0.14 ? -1.4 : 0.3) + (jb < -14 ? -1 : 0) : 0.4 * sdwScale(ja, jb * 1.4 + C * 0.6, 7, 5); v -= 0.3; } }
      else if (id1 === 8) { R = SDW_M; v = 0.6 + v * 0.45 + (Math.abs(((Bb + A * 0.4) / 5) % 1) < 0.24 ? -0.7 : 0.2); tint = 0; }
      else if (id1 === 4) { R = k < 1.2 ? SDW_F : Bb < -37 + 3 * (n - 0.5) ? SDW_FA : SDW_FB; v = (k < 1.2 ? 2.2 : 1.7) + 2.6 * sky + 1.6 * sun - (a > 0.35 ? 1.3 : 0) + (k < 1.2 && Bb < -44 ? 0.7 : 0); tint = 0; }
      else if (id1 === 5) { R = SDW_M; v = 1.6 + 3 * sky + 2 * sun - (c < 0.4 ? 1.2 : 0); tint = 0; }
      else if (id1 === 3) { v = 0.9 + 3.6 * sky + 3.8 * sun + (Math.abs((Bb / (k > 0.7 ? 4.4 : 9)) % 1 - 0.5) > 0.36 ? -1 : 0.4) + (Bb > 27 ? 0.8 : 0) - (c < 0.36 ? 0.8 : 0); }
      else if (Bb < -7.4 && A > 6 && HD.gape > 8) { R = SDW_M; v = 1.4 + v * 0.55 + 1.4 * sdwSm(20, 90, A) - 2.2 * (1 - sdwSm(4, 46, A)) + (Math.abs((A / 7) % 1 - 0.5) > 0.42 ? -0.6 : 0); tint = 0; }
      else {
        const ang = Math.atan2(side, Bb + 6), band = 5.4 - Math.abs(Bb - (4.4 - (62 - A) * 0.12)) + 3 * (n - 0.5), pit = Math.hypot((A - 88) * 0.9, Bb + 1.2), nos = Math.hypot(A - 103, (Bb - 2.6) * 1.2), ed = Math.hypot(A - SDW_EYE[0], Bb - SDW_EYE[1]);
        if (Bb < 0.4 && Bb > -7.6 && A > 14 && side > 5) { R = SDW_B; const q = A / 8.6 - Math.floor(A / 8.6); v += (q < 0.14 ? -1.5 : 0.4) + (Bb > -0.6 ? -1.1 : 0) + (Bb < -6 ? 0.7 : 0); } else { if (band > 0 && A < 60 && A > -30 && side > 8) { R = SDW_S; v -= 0.5; if (band < 1) v -= 0.6; } else if (band > -1.8 && A < 60 && side > 8) v += 0.9; else if (side < 9 && A < 46 && n > 0.56) R = SDW_S; v += sc * sdwScale(A, ang * 24, hw, hh); if (id1 === 1 && ed > 8.6 && ed < 13.4 && side > 10) { const q = Math.atan2(Bb - SDW_EYE[1], A - SDW_EYE[0]) * 2.1; v += Math.abs(q - Math.round(q)) < 0.13 ? -1.2 : 0.7; } }
        if (side > 6) { if (pit < Math.max(2.7, 0.8 / k)) { col[i] = SDW_S[0]; continue; } if (pit < 4.4) v += 1.5; if (nos < Math.max(1.7, 0.6 / k)) { col[i] = SDW_S[0]; continue; } if (nos < 2.8) v += 1; }
      }
    }
    v += (bayer(X, Y) - 0.5) * 0.5 + 0.5; let p = R[v < 0 ? 0 : v >= R.length ? R.length - 1 : v | 0]; if (tint > 0.05 && !rim) { const r = p & 255, g = (p >> 8) & 255, l = (p >> 16) & 255; p = packRGB(r + (124 - r) * tint | 0, g + (104 - g) * tint | 0, l + (192 - l) * tint | 0); } col[i] = p;
  }
}

// ---------------------------------------------------------------- lines
const sdwLine = () => ({ x: new Float32Array(SDW_N + 1), d: new Float32Array(SDW_N + 1), h: new Float32Array(SDW_N + 1) });
// a track: points [x, d, h], close together, and how far along it each of them is (in the snake's own pixels, so a stage pixel toward us is nearly three)
function sdwTrack(P) { const n = P.length, C = new Float32Array(n); for (let i = 1; i < n; i++) C[i] = C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) / SDW_SA, P[i][2] - P[i - 1][2]); return { P, C, L: C[n - 1] }; }
// a smooth way through a few points, step pixels at a time
function sdwCurve(P, step = 5) { const out = [], g = i => P[clamp(i, 0, P.length - 1)], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < P.length - 1; i++) { const a = g(i), b = g(i + 1), m = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], (b[1] - a[1]) / SDW_SA, b[2] - a[2]) / step)); for (let j = 0; j < m; j++) out.push([0, 1, 2].map(k => cr(g(i - 1)[k], a[k], b[k], g(i + 2)[k], j / m))); } out.push(P[P.length - 1].slice()); return out; }
// the last SDW_L of a track, up to q. What there isn't any of goes straight on, back out of the end of it
function sdwWalk(T, q, Q = sdwLine(), len = SDW_L) {
  const { P, C } = T; let j = P.length - 1; for (let i = SDW_N; i >= 0; i--) { const s = q - (SDW_N - i) * len / SDW_N; while (j > 1 && C[j - 1] > s) j--; const a = P[j - 1], b = P[j], k = (s - C[j - 1]) / (C[j] - C[j - 1] || 1), t = s < 0 ? k : Math.min(k, 1 + 0 * k); Q.x[i] = lerp(a[0], b[0], t); Q.d[i] = lerp(a[1], b[1], t); Q.h[i] = lerp(a[2], b[2], t); } return Q;
}
const sdwMix = (A, B, k, Q = sdwLine()) => { for (let i = 0; i <= SDW_N; i++) { const e = typeof k === 'function' ? k(i / SDW_N) : k; Q.x[i] = lerp(A.x[i], B.x[i], e); Q.d[i] = lerp(A.d[i], B.d[i], e); Q.h[i] = lerp(A.h[i], B.h[i], e); } return Q; };
// round and round, and up. p: the numbers of a pose (n1 to n4: where its neck goes, forward, toward us, up; the last is where its head joins on), x, d: where, m: 1 it faces the party on the left
function sdwCoilTrack(p, x, d, m) {
  const G = [], sq = p.sq, N = 40; for (let i = 0; i < N; i++) { const k = i / (N - 1), th = (-430 + 730 * k) * D2R, R = lerp(70, 30, Math.pow(k, 0.9)) * sq; G.push([x + Math.cos(th) * R * m, d + Math.sin(th) * R * SDW_SA, 10.6 + 10 * sdwSm(0.56, 0.94, k)]); }
  const g = (a, b, h) => [x - a * m, d + b * SDW_SA, h]; return sdwTrack(sdwCurve(G.concat([g(p.n1f, p.n1d, p.n1h), g(p.n2f, p.n2d, p.n2h), g(p.n3f, p.n3d, p.n3h), g(p.n4f, p.n4d, p.n4h)]), 5));
}
// stretched out on the sand, in a long lazy S
function sdwLongTrack(p, x, d, m) { const G = []; for (let i = 0; i <= 14; i++) { const k = i / 14; G.push([x + lerp(150, -66, k) * m, d + 4 + 12.5 * Math.sin(k * 9.4 + 0.4) * (1 - 0.35 * k), 8.6]); } return sdwTrack(sdwCurve(G, 5)); }
function sdwRest(p, x, d, m, Q = sdwLine()) { const o = clamp(p.o || 0, 0, 1); if (o < 1) { const T = sdwCoilTrack(p, x, d, m); sdwWalk(T, T.L, Q); } if (o > 0) { const T = sdwLongTrack(p, x, d, m), A = sdwWalk(T, T.L); if (o >= 1) return A; sdwMix(Q, A, o, Q); } return Q; }

// ---------------------------------------------------------------- its poses. Forward's toward the party
const SDW_BASE = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, tip: 0, hid: 0, roll: 0, piv: 0, wk: 0, wg: 0, sq: 1, o: 0, n1f: -36, n1d: 4, n1h: 38, n2f: -30, n2d: 14, n2h: 66, n3f: -6, n3d: 18, n3h: 84, n4f: 20, n4d: 20, n4h: 80, ps: 22, dip: 11, rol: -4, gp: 0, tg: 0, wk2: 0, bl: 0 };
const sdwP = o => Object.assign({}, SDW_BASE, o);
const SDW_POSES = {
  idle: sdwP({}), guard: sdwP({ n1f: -34, n1h: 34, n2f: -38, n2h: 58, n3f: -22, n3h: 74, n4f: 0, n4h: 70, dip: 16, sq: 0.94 }),
  hurt: sdwP({ n1f: -34, n1h: 38, n2f: -40, n2h: 66, n3f: -32, n3h: 90, n4f: -14, n4h: 100, dip: -34, sq: 0.9, bl: 1 }), daze: sdwP({ n1f: -30, n1h: 36, n2f: -12, n2h: 54, n3f: 14, n3h: 52, n4f: 34, n4h: 34, dip: 34, sq: 1.05 }),
  cS: sdwP({ n1f: -22, n1h: 34, n1d: 6, n2f: -48, n2d: 8, n2h: 58, n3f: -32, n3h: 86, n4f: -6, n4h: 84, dip: 12, sq: 0.94, gp: 10 }), cT: sdwP({ n1f: -24, n1d: 8, n1h: 38, n2f: -58, n2d: 6, n2h: 54, n3f: -52, n3h: 84, n4f: -24, n4h: 88, dip: 9, sq: 0.9, gp: 30 }), bt: sdwP({ n1f: -10, n1h: 20, n2f: 10, n2h: 24, n3f: 40, n3h: 26, n4f: 70, n4h: 26, dip: 0, gp: 46 }),
  dv: sdwP({ n1f: -22, n1h: 34, n2f: -4, n2d: 14, n2h: 54, n3f: 26, n3d: 18, n3h: 50, n4f: 44, n4d: 20, n4h: 28, dip: 66 }), ps: sdwP({ n1f: -20, n1h: 26, n2f: -6, n2d: 12, n2h: 36, n3f: 20, n3h: 36, n4f: 44, n4h: 30, dip: 8 }), out: sdwP({ o: 1 }),
};

// ---------------------------------------------------------------- where its head's looking, out of where its neck's going
function sdwLook(Q, n = 5) { const i = SDW_N, j = i - n, x = Q.x[i] - Q.x[j], d = (Q.d[i] - Q.d[j]) / SDW_SA, h = Q.h[i] - Q.h[j]; return { ps: Math.atan2(d, -x) / D2R, dip: Math.atan2(-h, Math.hypot(x, d)) / D2R }; }
const sdwTurn = (a, b, k) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return a + d * k; };
// its tongue: out of a shut mouth, forked, and it's never still. len: how far it's out
function sdwTongue(B, HD, len, t) {
  if (len < 1.5) return; const [tx, ty] = HD.tip, f = HD.f, u = HD.u, c = HD.c, m = SDW_S[2], w = Math.sin(t * 34), put = (X, Y, k) => { const x = Math.round(X) - B.ox, y = Math.round(Y) - B.oy; if (x < 1 || y < 1 || x >= B.W - 1 || y >= B.H - 1) return; const i = y * B.W + x; if (B.col[i]) return; B.col[i] = k; B.Z[i] = HD.tip[2]; if (x < B.x0) B.x0 = x; if (x > B.x1) B.x1 = x; if (y < B.y0) B.y0 = y; if (y > B.y1) B.y1 = y; };
  for (let i = 0; i < len; i += 0.6) { const k = i / len, b = 3.2 * w * k * k - 1.4 * k * k; if (k < 0.62) put(tx + f[0] * i + u[0] * b, ty + f[1] * i + u[1] * b, m); else for (const s of [-1, 1]) { const q = (k - 0.62) * len * 0.62 * s; put(tx + f[0] * i + u[0] * (b + q * 0.8) + c[0] * q, ty + f[1] * i + u[1] * (b + q * 0.8) + c[1] * q, k > 0.86 ? SDW_M[3] : m); } }
}
// all of it, onto its sheet. nohead: only a line of it, gt(k) how thick (by how thick it is there anyway). N: { Q, ps, dip, rol, gp, k: how big its head is, u0, roll, fat, tg, sh: how far it's in the shade }
function sdwPaint(B, N) {
  sdwClear(B); const Q = N.Q, n = SDW_N, at = sdwAt(Q.x[n], Q.d[n], Q.h[n]), HD = N.nohead ? null : sdwHead({ at, ps: N.ps, dip: N.dip, roll: N.rol, gape: N.gp, k: N.k || 0.42 }); sdwBody(B, Q, { u0: N.u0, bk: N.bk, roll: N.roll, fat: N.gt || N.fat }); if (HD) sdwHeadOn(B, HD); sdwInk(B, HD, { u0: N.u0, clip: N.clip, rb: N.rb, hi: N.hi, wink: N.wink, ds: N.ds, us: N.us }); if (HD && N.tg > 0.05) sdwTongue(B, HD, 15 * N.tg, N.t || 0);
  const s = N.sh || 0; if (s > 0.01) for (let y = Math.max(0, B.y0); y <= Math.min(B.H - 1, B.y1); y++) for (let i = y * B.W + B.x0, e = y * B.W + B.x1; i <= e; i++) { const p = B.col[i]; if (!p) continue; const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255; B.col[i] = packRGB(r + (9 - r) * s | 0, g + (6 - g) * s | 0, b + (20 - b) * s | 0); } return HD;
}
// the engine wants a picture of it: when it's at home it gets the sheet as it is, and when it's out on the stage it gets nothing (sidewinder-fx.js draws it)
function sdwDraw(p, st, d = {}) {
  const v = st.a5V, S = v && v.sdwS; if (S) S.tint = d.tint || null; if (S && S.on) { st.w = st.h = 0; return st; } let B = S && S.B, fl = p.fl > 0.5;
  if (!B) { B = SDW_LOOSE.B || (SDW_LOOSE.B = sdwSheet(420, 330, -210, -260)); B.ox = -210; B.oy = -260; sdwPaint(B, { Q: sdwRest(p, 0, 0, 1), ps: p.ps, dip: p.dip, rol: p.rol, gp: p.gp }); }
  const x0 = Math.max(B.x0 + B.ox, -200), x1 = Math.min(B.x1 + B.ox, 200), y0 = B.y0 + B.oy, y1 = B.y1 + B.oy; if (x1 < x0 || y1 < y0) { st.w = st.h = 0; return st; } prBegin(fl ? -x1 - 4 : x0 - 3, y0 - 3, fl ? -x0 + 4 : x1 + 4, y1 + 4); PR.cur = 1; const { SW, col, id } = PR; for (let y = y0; y <= y1; y++) { const o = (y - PR.oy) * SW - PR.ox, q = (y - B.oy) * B.W - B.ox; if (y - PR.oy < 0 || y - PR.oy >= PR.h) continue; for (let x = x0; x <= x1; x++) { const c = B.col[q + x]; if (!c) continue; const i = o + (fl ? -x - 1 : x); col[i] = c; id[i] = 1; } }
  return sprKeep(st, false, d.tint, '#000000');
}
const SDW_LOOSE = {};

a6Art('sidewinder', 2, SDW_POSES, () => {}, {
  piv: 40, hitY: 46, hitX: 0, hz: 60, stride: 40, rim: '#000000', lit: null, smooth: { hold: { dip: 0.5 } },
  live(p, q, k, v, t) {          // it's never still: it breathes, the coils rub over one another, and its head hangs there, looking
    const a = Math.sin(q * 0.92), b = Math.sin(q * 1.37 + 1), c = Math.sin(q * 0.53 + 2); p.n4f += k * (3.4 * a + 1.6 * c); p.n4h += k * (2.2 * b); p.n4d += k * 4 * c; p.n3f += k * 2 * a; p.n3h += k * 1.8 * b; p.n2f += k * 1.1 * Math.sin(q * 0.92 - 0.5); p.dip += k * (2.4 * b - 1.5); p.ps += k * 5 * c; p.sq += k * 0.012 * Math.sin(q * 1.6);
    const z = (q * 1 + 0.4) % 2.9, n = Math.floor((q + 0.4) / 2.9), w = z < 0.5 ? Math.sin(z / 0.5 * Math.PI) : hash2(n, 1, 701) > 0.5 && z > 0.62 && z < 1 ? Math.sin((z - 0.62) / 0.38 * Math.PI) : 0; p.tg += k * w;
  },
  state(v, p, t, a) { v.shK = 0; p.ht = Math.floor(t * 30) / 4; if (typeof sdwEach === 'function') sdwEach(v, p, View.F, t, a); },
  art: { tall: 94, wide: 116, front: 46, mass: 1.2, camTall: 112, face: { x: 43, y: -68, size: 40 }, draw: sdwDraw, hurt: (q, p) => { const Q = SDW_POSES.hurt, o = {}; for (const k in Q) if (k[0] === 'n' || k === 'dip' || k === 'sq') o[k] = p[k] + (Q[k] - p[k]) * 0.9; return o; } } });
