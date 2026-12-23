'use strict';
// THE SAND RAY (area 4 act 1, plan 75), drawn. Its moves: sandray-moves.js.
//
// It's the one enemy here with no bones, so it isn't built out of limbs: it's a sheet. A real one, in three dimensions (a grid of points bent like a wing, turned any
// way up, lit, and cut off wherever it goes under the sand), so it can bank, roll right over and show you the white of its belly without a single drawing of it.
// Slate blue with electric spots and a row of thorns; the belly like the inside of an oyster; a tail as long as the rest of it with a bone barb near the end. And
// tied on behind that, an old red and white fishing float with a bell in it, from whoever tried last.
const RYA_TOP = ['#070d18', '#101c2e', '#1c3048', '#2c4864', '#446884', '#6c94a4', '#a4c4c4', '#e0f0e4'].map(PK), RYA_BEL = ['#2c343c', '#54606a', '#868c8c', '#b8b8ac', '#dcd8c8', '#f4f0e0', '#fffef4', '#ffffff'].map(PK);
const RYA_C = { s: PK('#3cc8f4'), S: PK('#b8f8ff'), r: PK('#0c1830'), th: PK('#f0e4c0'), g: PK('#b87c80'), g2: PK('#7c5058'), ed: PK('#7cb4c4'), eb: PK('#0a0a10'), ey: PK('#f8c83c'), eh: PK('#fff4b0'), wet: PK('#b8e8d4'), wet2: PK('#4c8478'), snd: PK('#20302f') };
const RYA_R = { tail: WNDR(['#0c1626', '#1e3450', '#3c6080', '#7ca8b4']), ring: WNDR(['#6c8088', '#b4c8c8', '#ecf8f0', '#ffffff']), barb: WNDR(['#6c5c40', '#c0ac7c', '#f0e4c0', '#ffffff']), mound: WNDR(['#141c22', '#28363a', '#48585a', '#7c8474']) };
const RYA_W = [[-1, 0.1], [-0.86, 0.26], [-0.6, 0.56], [-0.3, 0.86], [0, 1], [0.2, 0.97], [0.45, 0.74], [0.7, 0.42], [0.88, 0.17], [1, 0.02]], RYA_SPAN = 60, RYA_LEN = 36, RYA_U = 18, RYA_V = 12;
const ryaW = u => { let i = 0; while (i < RYA_W.length - 2 && u > RYA_W[i + 1][0]) i++; const A = RYA_W[i], B = RYA_W[i + 1]; return lerp(A[1], B[1], clamp((u - A[0]) / (B[0] - A[0]), 0, 1)); };
// bx h: its middle, across and off the sand (less than nothing: under it); yw pt rl: turned (nose towards us), nose up, rolled (near wing up); wa wb: how far up the wings
// go and how much more towards the tips; wd: the near one more than the far one; cv: its whole length bent; wv: how much they ripple; ph: where the ripple is;
// ta tc ts tl: the tail, up, curling up as it goes, to the side, to the side as it goes; ey: its eyes stick up; lid; md: a hump of sand over it; gz: how high it's flying
const RYA_B = Object.assign({}, EDG_STAND, { bx: 0, h: -9, yw: 14, pt: 0, rl: 0, wa: -8, wb: 84, wd: 0, cv: 0, wv: 5, ph: 0, ta: 14, tc: 7, ts: 0, tl: 0, ey: 1, lid: 0, md: 1, gz: 0, shk: 0, lk: 0, lean: 0, tip: 0, drop: 0 });
const RYA_POSES = (() => {
  const P = {}, W = (n, o, from) => { P[n] = Object.assign({}, from ? P[from] : RYA_B, o); };
  W('idle', {}); W('guard', { h: -14, wb: 70, ey: 1.2, ta: 40, tc: 6, wv: 2, yw: 8, wa: -4 }); W('hurt', { h: 5, wa: 26, wb: 44, pt: 16, ta: 60, tc: 11, lid: 1, md: 0.6, wv: 12 }); W('daze', { h: 1, wa: -4, wb: 20, pt: 4, ta: 4, tc: 2, lid: 1, md: 0.4 });
  W('un', { h: -40, wa: -10, wb: 0, md: 1, ta: 2, tc: 1, ey: 0.6 }); W('bk', { h: 7, rl: 180, wa: -6, wb: -34, yw: 10, ta: -10, tc: -8, md: 0, wv: 8 });
  W('bkR', { h: 10, rl: 96, wa: 24, wb: 30, ta: -30 }, 'bk'); W('bkF', { h: 5, wa: 6, wb: -8, ta: 0, tc: -2 }, 'bk');
  // under it goes (a wriggle, and the sand closes), and up again a bit at a time
  W('dvA', { h: 13, pt: -16, wa: 34, wb: 26, md: 0.2, ta: 24, tc: 5, ey: 1 }); W('dvB', { h: -6, pt: -34, wa: -8, wb: 6, md: 0.5, ta: 46, tc: 2 }); W('dvC', { h: -38, pt: -12, wa: -18, wb: 0, md: 1, ta: 30, tc: 0 }); W('upA', { h: -18, wa: 8, wb: 60, md: 1, ta: 4, tc: 4 });
  // Breach: an arrow going up, a kite at the top, a plate coming down
  W('brA', { h: 0, pt: 80, yw: 30, rl: -20, wa: -58, wb: -16, md: 0, ta: 0, tc: -2, wv: 0, cv: 0 }); W('brB', { h: 0, pt: 62, yw: 34, rl: -34, wa: 8, wb: 34, md: 0, ta: -10, tc: -5, wv: 6, cv: 14 }); W('brC', { h: 0, pt: 16, yw: 20, rl: 0, wa: 44, wb: 22, md: 0, ta: -14, tc: -4, wv: 8, cv: -6 });
  W('slW', { h: 0, pt: 12, yw: 24, wa: 58, wb: 6, md: 0, ta: 26, tc: 4, wv: 3, cv: -14 }); W('slH', { h: 3, pt: 0, yw: 24, wa: -6, wb: 0, md: 0, ta: 0, tc: 0, wv: 0, lid: 1 }); W('slB', { h: 12, pt: 5, yw: 22, wa: 20, wb: 30, md: 0, ta: 10, tc: 7, wv: 6 });
  // the Tail: nearly all of it is under, and what isn't has gone up like a cobra
  W('tlS', { h: -13, wb: 60, ta: 84, tc: -3, md: 1, yw: 0, ey: 0.9 }, 'idle'); W('tlA', { h: -9, ta: 46, tc: -7, ts: -66, tl: -4, shk: 0, wb: 70, yw: -8 }, 'tlS'); W('tlB', { ta: 44, tc: -7.4, ts: 8, tl: 1, h: -9, yw: 6, wb: 70 }, 'tlS'); W('tlC', { ta: 42, tc: -6, ts: 62, tl: 6, h: -9, yw: 12, wb: 70 }, 'tlS');
  W('thA', { ta: 92, tc: 7, h: -9, wb: 80, wa: 10, pt: -8, yw: 0 }, 'tlS'); W('thB', { ta: 74, tc: -12, h: -12, wb: 50, wa: 0, pt: 6, yw: 0 }, 'tlS'); W('thC', { ta: 52, tc: -11, h: -12, wb: 26 }, 'thB');
  // round somebody, on its side; and skimming
  W('ciA', { h: 11, rl: 46, wa: 10, wb: 26, md: 0, ta: 0, tc: 1, tl: 3, wv: 6, yw: 0, cv: 4 }); W('ciB', { rl: 62, wa: 26, wb: 34, h: 13 }, 'ciA'); W('ciC', { rl: 30, wa: -30, wb: -14, h: 12, lid: 0 }, 'ciA'); W('ciD', { h: 8, rl: 0, pt: 14, wa: 40, wb: 34, yw: 0, md: 0, ta: 30, tc: 6 }, 'ciA');
  W('glA', { h: 17, pt: 8, wa: 30, wb: 26, rl: 0, yw: 6, md: 0, ta: 4, tc: 1, wv: 5 }); W('glB', { h: 13, pt: 0, wa: -4, wb: 4, rl: -38, yw: 4, md: 0, ta: 2, tc: 1, wv: 2 }); W('glC', { rl: 38 }, 'glB'); W('glD', { h: 18, pt: 16, wa: 34, wb: 30, rl: 0 }, 'glA');
  // how it goes
  W('fa1', { h: 0, pt: 34, yw: 26, wa: 36, wb: 40, md: 0, ta: -20, tc: 7, lid: 1, wv: 14 }); W('fa2', { h: 5, pt: 3, yw: 22, wa: 2, wb: 10, md: 0, ta: 6, tc: 4, wv: 4 }); W('fa3', { wa: 30, wb: 34, h: 9, pt: 8, ta: 30, tc: 5 }, 'fa2'); W('fa4', { h: 2, wa: -2, wb: 0, pt: 0, ta: 0, tc: 0, wv: 0, lid: 1 }, 'fa2'); W('fa5', { h: -2, md: 0.6 }, 'fa4');
  return P;
})();
// a point of its own (x forward, y towards us, z up) as it lies now: where that is on the picture (sx sy), how near us (d), how far over the sand (z)
function ryaTurn(p) {
  const cr = Math.cos(p.rl * D2R), sr = Math.sin(p.rl * D2R), cp = Math.cos((p.pt + p.lean * 0.4) * D2R), sp = Math.sin((p.pt + p.lean * 0.4) * D2R), cw = Math.cos(p.yw * D2R), sw = Math.sin(p.yw * D2R), sh = p.shk ? (hash2(p.tm, 7, 3) - 0.5) * 2.4 * p.shk : 0;
  return (x, y, z) => { const y1 = y * cr - z * sr, z1 = y * sr + z * cr, x2 = x * cp - z1 * sp, z2 = x * sp + z1 * cp, X = x2 * cw - y1 * sw, Y = x2 * sw + y1 * cw, Z = z2 + p.h - p.drop; return { x: p.bx + sh + X, y: -Z * 0.9 + Y * 0.42, d: Y * 0.9 + z2 * 0.42, z: Z + p.gz, Y }; };
}
const RYA_TN = 13, RYA_TL = 7.4;
// the tail's points, root to tip
function ryaTail(p) { const T = ryaTurn(p), L = []; let x = -RYA_LEN * 0.94, y = 0, z = 0.5; for (let i = 0; i <= RYA_TN; i++) { L.push(T(x, y, z)); const a = (p.ta + p.tc * i + 2.4 * Math.sin(p.ph * 0.7 - i * 0.55) * (p.wv * 0.12 + 0.3)) * D2R, s = (p.ts + p.tl * i + p.sw * 0.5 + 3 * Math.sin(p.ph * 0.5 - i * 0.5)) * D2R; x -= Math.cos(a) * Math.cos(s) * RYA_TL; y += Math.cos(a) * Math.sin(s) * RYA_TL; z += Math.sin(a) * RYA_TL; } return L; }
// the sheet. Everything goes into a list of points, then triangles, nearest wins
const RYA_Z = { d: new Float32Array(0), k: null, l: null, u: null, v: null, z: null };
function ryaSheet(p) {
  const T = ryaTurn(p), NU = RYA_U, NV = RYA_V, row = NV * 2 + 1, G = [[], []]; let cx = 0, cz = 0; const mid = [], du = 2 * RYA_LEN / NU;
  { let x = 0, z = 0; for (let i = 0; i <= NU; i++) { const u = -1 + 2 * i / NU, a = p.cv * u * D2R; mid.push([x, z, a]); x += Math.cos(a) * du; z += Math.sin(a) * du; } const c = mid[NU >> 1]; cx = c[0]; cz = c[1]; }
  for (let i = 0; i <= NU; i++) {
    const u = -1 + 2 * i / NU, w = ryaW(u) * RYA_SPAN, dl = w / NV, [mx, mz, a] = mid[i], ca = Math.cos(a), sa = Math.sin(a), prof = Math.pow(Math.max(0, Math.sin(Math.PI * clamp((u + 1.06) / 2.1, 0, 1))), 0.75);
    for (let s = -1; s <= 1; s += 2) { let y = 0, z = 0; for (let j = 0; j <= NV; j++) {
      const v = j / NV, q = 1 - v * v, eg = Math.exp(-(((u - 0.5) / 0.15) ** 2) - ((v * w - 8.5) / 3.4) ** 2), up = 10 * prof * Math.pow(q, 1.4) + 4.4 * p.ey * eg + 1.2 * Math.exp(-((v * w / 1.6) ** 2)) * prof, dn = 4.4 * prof * Math.pow(q, 1.2), sx = -9 * v * v * (0.4 + 0.6 * ryaW(u)), id = NV + s * j;
      const put = (g, zz) => { const zt = z + zz; G[g][i * row + id] = T(mx - cx + sx - sa * zt, y, mz - cz + ca * zt); }; if (j || s < 0) { put(0, up); put(1, -dn); }
      const th = (p.wa + s * p.wd + p.wb * v + p.wv * Math.sin(p.ph + u * 2.8 - v * 2.2) * (0.3 + v)) * D2R; y += Math.cos(th) * dl * s; z += Math.sin(th) * dl;
    } }
  }
  // draw it
  const W = PR.w, H = PR.h, n = W * H, B = RYA_Z; if (B.d.length < n) { B.d = new Float32Array(n); B.k = new Int8Array(n); B.l = new Float32Array(n); B.u = new Float32Array(n); B.v = new Float32Array(n); B.z = new Float32Array(n); }
  B.d.fill(-1e9, 0, n); B.k.fill(-1, 0, n);
  const NL = [0.34, 0.3, 0.88];
  for (let g = 0; g < 2; g++) {
    const V = G[g], LT = new Float32Array(V.length), at = (i, j) => V[clamp(i, 0, NU) * row + clamp(j, 0, row - 1)];
    // (how each point faces: from its neighbours. X across, Y towards us, Z up, put back from the picture)
    for (let i = 0; i <= NU; i++) for (let j = 0; j < row; j++) { const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), d = at(i, j - 1), ax = a.x - b.x, ay = a.Y - b.Y, az = a.z - b.z, bx = c.x - d.x, by = c.Y - d.Y, bz = c.z - d.z; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const m = (g ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1); nx *= m; ny *= m; nz *= m; LT[i * row + j] = nx * NL[0] + ny * NL[1] + nz * NL[2]; }
    const tri = (a, b, c, ia, ib, ic, ua, ub, uc, va, vb, vc) => {
      const ax = a.x - PR.ox, ay = a.y - PR.oy, bx = b.x - PR.ox, by = b.y - PR.oy, cx2 = c.x - PR.ox, cy = c.y - PR.oy, D = (bx - ax) * (cy - ay) - (cx2 - ax) * (by - ay); if (Math.abs(D) < 1e-4) return;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx2) - 0.5)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx2))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, e1 = ((X - ax) * (cy - ay) - (cx2 - ax) * (Y - ay)) / D, e2 = ((bx - ax) * (Y - ay) - (X - ax) * (by - ay)) / D, e0 = 1 - e1 - e2; if (e0 < -0.02 || e1 < -0.02 || e2 < -0.02) continue; const i = y * W + x, d = a.d * e0 + b.d * e1 + c.d * e2; if (d <= B.d[i]) continue; const z = a.z * e0 + b.z * e1 + c.z * e2; if (z < 0) continue; B.d[i] = d; B.k[i] = g; B.z[i] = z; B.l[i] = LT[ia] * e0 + LT[ib] * e1 + LT[ic] * e2; B.u[i] = ua * e0 + ub * e1 + uc * e2; B.v[i] = va * e0 + vb * e1 + vc * e2; }
    };
    for (let i = 0; i < NU; i++) for (let j = 0; j < row - 1; j++) { const A = i * row + j, C = A + row, u0 = -1 + 2 * i / NU, u1 = u0 + 2 / NU, v0 = j / NV - 1, v1 = v0 + 1 / NV; tri(V[A], V[A + 1], V[C], A, A + 1, C, u0, u0, u1, v0, v1, v0); tri(V[A + 1], V[C + 1], V[C], A + 1, C + 1, C, u0, u1, u1, v1, v1, v0); }
  }
  prPart(); const N = RYA_TOP.length, cell = 9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, g = B.k[i]; if (g < 0) continue; const u = B.u[i], v = B.v[i], av = Math.abs(v), w = ryaW(u), X = u * RYA_LEN, Y = v * w * RYA_SPAN, l = B.l[i]; let t = 0.3 + 0.44 * l, c = null, dk = 0;
    for (const j of [i - 1, i + 1, i - W, i + W]) if (B.k[j] >= 0 && B.d[j] > B.d[i] + 5) dk = 1;
    if (!g) {
      t += (hash2(Math.floor(X / 3), Math.floor(Y / 3), 5) - 0.5) * 0.12 - (av > 0.6 ? 0.05 : 0); if (dk) t -= 0.24;
      const gx = Math.floor(X / cell), gy = Math.floor(Y / cell); for (let a = -1; a <= 1 && !c; a++) for (let b = -1; b <= 1; b++) { const h = k => hash2(gx + a, gy + b, k + 20); if (h(1) < 0.3) continue; const ox = (gx + a + 0.25 + 0.5 * h(2)) * cell, oy = (gy + b + 0.25 + 0.5 * h(3)) * cell, r = Math.hypot(X - ox, Y - oy), R = 1.3 + 1.5 * h(4); if (r < R) { c = l > 0.1 && Math.hypot(X - ox - 0.6, Y - oy + 0.6) < R * 0.5 ? RYA_C.S : RYA_C.s; break; } if (r < R + 1.5) t -= 0.13; }
      if (av < 0.07 && Math.abs(Y) < 1.3 && u < 0.36 && u > -0.96) { const s = ((X + 60) % 5); c = s < 1.8 ? RYA_C.th : null; if (!c) t -= 0.15; } if (av > 0.955 && u > -0.8 && u < 0.8) c = RYA_C.ed;
    } else {
      t = 0.34 + 0.42 * l + (dk ? -0.24 : 0) + (hash2(Math.floor(X / 4), Math.floor(Y / 4), 9) - 0.5) * 0.06; if (av > 0.87 + 0.05 * Math.sin(X * 0.9) && av < 2) { t -= 0.3; }
      if (Math.abs(Y) > 6 && Math.abs(Y) < 13.5 && u > -0.02 && u < 0.46) { const s = (X - Math.abs(Y) * 0.34 + 40) % 3.6; if (s < 1.1) c = RYA_C.g; else if (s < 1.9) t -= 0.05; } if (Math.abs(Math.abs(Y) - 5) < 0.9 && u > 0.62 && u < 0.7) c = RYA_C.g2; if (Math.abs(Y) < 0.8 && u < -0.1) t -= 0.1;
    }
    const T = g ? RYA_BEL : RYA_TOP, z = B.z[i]; if (!c) c = T[clamp(Math.floor(t * N), 0, N - 1)]; if (z < 0.8) c = hash2(x + PR.ox, Math.floor(p.ph), 3) > 0.45 ? RYA_C.wet : RYA_C.wet2; else if (z < 2.2 && hash2(x + PR.ox, y, 8) > 0.5) c = RYA_C.snd;
    const o = y * PR.SW + x; PR.col[o] = c; PR.id[o] = PR.cur;
  }
  // its eyes, up on their bumps, if this side of it is towards us
  for (const s of [-1, 1]) { const e = T(RYA_LEN * 0.53 - 1, s * 8.4 * (1 - 0.1 * Math.abs(p.wa) / 60), 10.6 + 4 * p.ey), x = Math.round(e.x - PR.ox), y = Math.round(e.y - PR.oy), i = y * W + x; if (x < 3 || y < 3 || x > W - 4 || y > H - 4 || e.z < 0.5) continue; let see = false; for (const [a, b] of [[0, 0], [0, 1], [0, 2]]) { const j = i + b * W + a; if (B.k[j] === 0 && Math.abs(B.d[j] - e.d) < 7) see = true; } if (!see) continue;
    const px = (a, b, c) => { const o = (y + b) * PR.SW + x + a; PR.col[o] = c; PR.id[o] = PR.cur; }; if (p.lid > 0.5) { for (let a = -2; a <= 2; a++) { px(a, 0, RYA_C.eb); px(a, -1, RYA_TOP[5]); } continue; } for (let a = -2; a <= 2; a++) for (let b = -2; b <= 1; b++) { if (Math.abs(a) === 2 && (b === -2 || b === 1)) continue; px(a, b, b === -2 ? RYA_TOP[5] : a === Math.round(p.lk) + 1 ? RYA_C.eb : b === -1 ? RYA_C.eh : RYA_C.ey); } px(-2, -1, RYA_TOP[1]); px(2, 0, RYA_TOP[1]); }
}
function ryaDraw(p, st) {
  const R = RYA_R; prBegin(-125, -120 - Math.max(0, Math.round(p.h)), 125, 66); const T = ryaTail(p), near = T[7].Y > T[0].Y + 5;
  // the hump of sand on top of it
  if (p.md > 0.05) { const m = p.md, y = 3; prPart(); for (let i = 0; i < 5; i++) prEll({ x: p.bx + (i - 2) * 13 - 2, y: y + (i % 2) * 3 }, 21, (5 + 3 * (1 - Math.abs(i - 2) / 2)) * m, R.mound); for (let i = 0; i < 16; i++) { const a = hash2(i, 3, 2) * 90 - 45, q = { x: p.bx + a, y: y - 4 + 9 * hash2(i, 4, 2) }; prLine(q, clbOff(q, 4 + 5 * hash2(i, 5, 2), 0), R.mound[i % 3 ? 'd' : 'l'], true); } }
  const tail = () => {
    let run = []; const w = i => lerp(4, 1.1, Math.pow(i / RYA_TN, 0.7)), out = () => { if (run.length > 1) { prPart(); prChain(run.map(i => T[i]), run.map(w), R.tail); for (const i of run) { if (i < RYA_TN && i % 2 === 0 && run.includes(i + 1)) prLine(clbOff(T[i], 0, -w(i) * 0.4), clbOff(T[i + 1], 0, -w(i) * 0.4), R.tail.h, true); if (i >= 10 && i % 2) { prPart(); prChain([clbMix(T[i], T[i - 1], 0.35), T[i]], [w(i) + 0.4, w(i) + 0.4], R.ring); } } } run = []; };
    for (let i = 0; i <= RYA_TN; i++) { if (T[i].z > -1) run.push(i); else out(); } out();
    if (T[7].z > 0 && T[6].z > 0) { const a = Math.atan2(T[8].y - T[6].y, T[8].x - T[6].x) / D2R, u = castAt(T[7], a - 26 * (Math.cos(a * D2R) > 0 ? 1 : -1)); prPart(); prPoly([u(-1, -1.8), u(12, 0), u(-1, 1.8)], R.barb, 0.8); for (const k of [2, 5, 8]) clbSpeck(u(k, 1.6), R.barb.d, 0, true); }
  };
  if (!near) tail(); ryaSheet(p); if (near) tail(); a4Lit('shore');
}
sfkArt('sandray', RYA_POSES, ryaDraw, { rim: '#d8fff4', piv: 12, hitY: 14, stride: 60, smooth: { hold: { pt: 0.5, wa: 0.4 } }, wants: v => v.u.ryaBk, wantPose: () => 'bk',
  live(p, q, k, v, t, M) {
    p.wa += 3 * Math.sin(q * 1.3) * k; p.wb += 7 * Math.sin(q * 0.8 + 1) * k; p.ta += 7 * Math.sin(q * 0.9) * k; p.tc += 2 * Math.sin(q * 0.6 + 2) * k; p.yw += 7 * Math.sin(q * 0.33) * k; p.h += 1.4 * Math.sin(q * 1.1) * k; p.lk = Math.round(1.3 * Math.sin(q * 0.45)); if (q % 4.4 < 0.16) p.lid = 1; void t;
    if (v) { v.ryaM = M ? M.want : 1; v.ryaFl = M && M.want > 0; }
  },
  state(v, p, t, a) {
    const S = a && a.sf, s = a ? t - a.t0 : 0; p.gz = -(v.lift || 0); p.ph = t * 5.2; if (!a && v.ryaZ) p.h += v.ryaZ; if (!a && !v.u.down && v.u.ryaBk && v.ryaM < 0.98) { const B = RYA_POSES.bk; for (const n in B) if (typeof B[n] === 'number' && !['fl', 'tm', 'sw', 'wk', 'wg', 'ph', 'gz'].includes(n)) p[n] = B[n]; }
    if (v.u.ryaBk && !a && !v.u.down) { const z = Math.floor(t * 0.6) % 3 === 2 ? 0.2 : 1; p.wa += 30 * Math.sin(t * 9) * z; p.wb += 16 * Math.sin(t * 9 - 1) * z; p.rl += 9 * Math.sin(t * 4.6) * z; p.ta += 26 * Math.sin(t * 6) * z; p.h += 2.4 * Math.max(0, Math.sin(t * 9)) * z; }
    if (S && S.roll) for (const [f, e, n, c] of S.roll) if (s > f) p[c || 'rl'] += n * (s >= e ? 1 : smooth((s - f) / (e - f)));
    if (S && S.orb) { const O = S.orb, k = clamp((s - O.t0) / 0.2, 0, 1) * clamp((O.t1 + 0.3 - s) / 0.24, 0, 1); if (k > 0) { const d = ryaAng(O, s + 0.02) - ryaAng(O, s - 0.02), A = ryaAng(O, s), hx = -Math.sin(A) * O.rx * d, hy = Math.cos(A) * O.ry * d * 2.4; let w = Math.atan2(hy, hx) / D2R; if (v.flip) w = 180 - w; p.yw = lerp(p.yw, w, k); } }
  },
  art: { tall: 40, wide: 90, front: 34, mass: 1.2, face: { x: 20, y: -16 }, hitX: 4, hurt: (h, p) => ({ h: p.h + 7, wa: p.wa + 20, pt: p.pt + 9, lid: 1, ta: p.ta + 30 }) } });
// where on the ring it is at s (O: K, a list of [time, how far round in radians])
function ryaAng(O, s) { const K = O.K; let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; return lerp(A[1], B[1], (s - A[0]) / (B[0] - A[0])); }
