'use strict';
// THE RINGER (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What he does, what it looks like and what it sounds like. Names of his own start with rgr.
//
//   RGR_BELL, rgrBuild, rgrWave, rgrShow   a bell, a pixel at a time. There's only as much of it as the sound's got to
//   rgrAir                                 the sky goes away from where it was hit, in rings, and takes the clouds with it
//   rgrFall, FX_KINDS.rgrPrint             a beat on its way down, and what it does to whoever's under it
//   rgrMetal, rgrSkyShow                   THE SKY: the inside of one, with the clouds cast into it. Its lip's the horizon
//   rgrBack                                all of that, once a picture, behind everybody
//   rgrPlay                                the sounds, the shaking, what flies
const rgrPal = L => Uint32Array.from(L.map(PK)), RGR_HOT = ['#8c3c14', '#f08428', '#ffc85c', '#fff0b0', '#ffffff'], RGR_OLD = ['#4c3428', '#a87838', '#dcac50', '#fce498', '#ffffff'], RGR_GRN = ['#102a34', '#2c6460', '#6ca488', '#c0e4b0', '#fffce0'], RGR_GRS = ['#2c7450', '#4c9450', '#84b858', '#e0e87c', '#fffcd0'], RGR_WOOD = ['#402014', '#744022', '#a86c38', '#dca860', '#ffe4a8'];
const RGR_BZ = rgrPal(['#0a0814', '#1a1322', '#30222a', '#4c342c', '#745030', '#a87838', '#dcac50', '#fce498', '#ffffff']), RGR_VG = rgrPal(['#08141e', '#102a34', '#1e4a4c', '#3a746a', '#6ca488', '#b0d8a8', '#ecf8cc', '#ffffff', '#ffffff']), RGR_SK = rgrPal(['#060c20', '#0c2040', '#163c68', '#285f8c', '#4c90ac', '#8cc4c4', '#d4ecc8', '#fff8dc', '#ffffff']);
const rgrK = (a, b, s) => clamp((s - a) / (b - a), 0, 1), rgrS = (a, b, s) => smooth(rgrK(a, b, s)), RGC = { F: null, lv: 0, stop: -9 };
// ================================================================ A BELL
const RGM = { K: null }, RGR_GL = ['10101 11111 00100 11111 00100 01010', '01110 10101 11111 10101 00100 11011', '11111 00001 11101 10101 11101 00111', '00100 11111 10101 11011 01110 10001', '11011 01010 11111 00100 11111 10101', '10001 11111 01010 11111 01110 00100', '01010 11111 10001 11111 00100 11100', '11100 10111 11101 00101 11111 10010'].map(g => g.split(' '));          // (nobody can read it)
// z how big. mode 0: it hangs, and you can see up into it. 1: it stands on the grass, the near side of it. 2: the far side of that, from inside. hx, hy: where it's struck, from the middle of its lip. up: how much of it is painted
const RGR_BELL = { one: { z: 1.3, mode: 0, hx: 118, hy: -37, up: 172 }, low: { z: 1.15, mode: 0, hx: 104, hy: -33, up: 168, dk: 0.55 }, high: { z: 0.5, mode: 0, hx: -44, hy: -17, up: 142, dk: -0.4 }, back: { z: 1, mode: 2, hx: 72, hy: -128, up: 190 }, front: { z: 1, mode: 1, hx: 72, hy: -128, up: 218 }, wall: { z: 3.6, mode: 1, hx: -380, hy: -20, up: 300, kp: 0.44, b: 96 }, h1: { z: 0.6, mode: 1, hx: 0, hy: 0, up: 96, hit: 1 }, h2: { z: 0.5, mode: 1, hx: 0, hy: 0, up: 82, hit: 1 }, h3: { z: 0.4, mode: 1, hx: 0, hy: 0, up: 68, hit: 1 } };
function* rgrBuild(n) {
  const B = RGR_BELL[n], { z, mode } = B, KP = B.kp || 0.177, b = B.b || 124, RY = 13 * z, Q = 0.3, hw = e => { const u = clamp(e / (200 * z), 0, 0.96); return z * (101 + 7 * Math.exp(-u * 26) - 20 * u - 74 * Math.pow(u, 7)); };
  const W0 = Math.ceil(hw(0)) + 1, H1 = mode === 0 ? Math.ceil(RY) + 1 : Math.ceil(KP * b) + 1, TOP = mode === 1 ? -(186 * z * (1 + KP) - KP * b) : -(186 * z * (1 + Q) + RY), W = 2 * W0 + 1, H = B.up + H1, N = W * H, T = new Uint8Array(N), K = new Float32Array(N), D = new Uint16Array(N), J = new Float32Array(N), Y = new Float32Array(N);
  const surf = (x, y) => { let e = Math.max(0, -y), th = 0; for (let i = 0; i < 5; i++) { const s = x / hw(e); if (Math.abs(s) > 1) { if (i > 2) return null; e = Math.max(0, e - 8 * z); continue; } th = Math.asin(s); const c = Math.cos(th); e = mode === 0 ? -(y + c * RY) / (1 + c * Q) : mode === 1 ? (c * KP * b - y) / (1 + c * KP) : (-c * KP * b - y) / (1 - c * KP); } return Math.abs(x / hw(e)) > 1 || e > 186 * z ? null : { th, e }; };
  const S0 = surf(B.hx - Math.sign(B.hx) * 5 * z, B.hy) || { th: B.hx > 0 ? 1.2 : -1.2, e: 30 * z }, bump = (q, w) => { q /= w; const a = Math.abs(q); return a < 1 ? (q < -0.25 ? 1.5 : q > 0.45 ? -1.1 : 0.7) : a < 1.5 ? -0.8 : 0; }, fine = z > 0.8, big = n === 'wall';
  for (let j = 0; j < H; j++) {
    const y = j - B.up; for (let x = -W0; x <= W0; x++) {
      const i = j * W + x + W0, by = bayer(x + 900, y + 900), s = surf(x, y), nz = flbNoise(x / 9 + 60, y / 9 + 60, 1421) - 0.5; Y[i] = by; J[i] = nz * 0.66 - by * 0.9 - 0.04;
      if (!s || s.e < 0) {
        // the floor of the one you're in, and what the others hang by
        if (mode === 2 && y > -KP * b && Math.pow(x / hw(0), 2) + Math.pow(y / (KP * b), 2) < 1) { T[i] = 3; continue; } if (mode < 2 && y < TOP + 5 * z) { const q = Math.hypot(x / (15 * z), (y - TOP) / (17 * z)); if (q < 1 && q > 0.5) { T[i] = 1; J[i] += 0.3; D[i] = Math.min(511, Math.hypot(B.hx - x, B.hy - y)); K[i] = 2.6 + 3 * (x / (15 * z)) * (q > 0.75 ? 1 : -1) + (q > 0.88 ? 1 : 0); } continue; } if (mode) continue; const a = x / hw(0), q = y / RY; if (a * a + q * q > 1 || q < -Math.sqrt(Math.max(0, 1 - a * a))) continue; const edge = Math.sqrt(1 - a * a) - q, st = flbNoise(x / 3 + 60, y / 9 + 60, 1433); T[i] = 1; J[i] -= 0.16; D[i] = Math.min(511, Math.hypot((Math.asin(clamp(a, -1, 1)) * 0.9 - S0.th) * 100 * z, S0.e * 0.92)); K[i] = edge < 0.2 ? 5.2 + 1.7 * a : edge < 0.34 ? 1.2 : 0.5 + 2.4 * Math.max(0, a - 0.2) + 1.2 * (st - 0.5); continue; }
      const { th } = s, e = s.e / z, A = th * 100, d = Math.hypot((th - S0.th) * 100 * z, (s.e - S0.e) * 0.92), n2 = flbNoise(A / 2.4 + 90, e / 2.4 + 9, 1432); D[i] = Math.min(511, d);
      if (mode === 2) { T[i] = 1; J[i] += 0.6; let k = 0.3 + 0.7 * (n2 - 0.5) + 1.5 * Math.exp(-e / 9) + 1.1 * Math.pow(clamp(-Math.sin(th) * 0.94 + 0.12, 0, 1), 1.5) * (0.4 + 0.6 * Math.exp(-e / 90)); if (e < 2.4) k += 2; for (const c of [-118, -56, 6, 68, 130]) k += 0.55 * bump(-(A - c), 1.8); for (const c of [24, 70, 146]) k += 0.55 * bump(-(e - c), 1.8); K[i] = k; continue; }
      const n1 = big ? 0.5 * flbNoise(A / 4 + 90, e / 15 + 9, 1431) + 0.32 * flbNoise(A / 1.3 + 90, e / 6 + 9, 1434) + 0.18 * flbNoise(x / 3 + 90, y / 5 + 90, 1435) : flbNoise(A / 5 + 90, e / 17 + 9, 1431); let k = 1.35 + 2.5 * Math.pow(clamp(Math.sin(th) * 0.92 + 0.2, 0, 1), 1.6) + 1.1 * (n2 - 0.5) + 0.5 * Math.cos(th) - (B.dk || 0), green = n1 > 0.56 - 0.1 * (e < 26 ? 1 : 0);
      if (e < 12) { k += e > 9.4 ? 2.2 : e < 2.2 ? 1.7 : e < 4 ? -0.8 : 0.5 + (((A + 400) % 13) < 1.6 ? -1.5 : 0.4 * Math.sin(((A + 400) % 13) / 13 * Math.PI)); green = green && n1 > 0.62; } k += bump(-(e - 19), 1.8) + bump(-(e - 66), 2) + bump(-(e - 146), 2.4) + (fine ? bump(-(e - 24), 1.4) + bump(-(e - 72), 1.6) : 0);
      if (e > 26 && e < 146) for (const c of [-118, -56, 6, 68, 130]) k += fine ? bump(-(A - c - 3), 1.5) + bump(-(A - c + 3), 1.5) : bump(-(A - c), 2.4);
      if (e > 78 && e < 140) { const c = ((A + 400 + 25) % 62) - 31; if (Math.abs(c) < 24) { const kx = ((c + 24) % 12) - 6, ky = ((e - 78) % 12.4) - 6.2, r = Math.hypot(kx, ky); if (r < 4.6) { k += 0.8 + 2.4 * (kx * 0.8 - ky * 0.5) / 4.6 + (r < 1.6 ? 1 : 0); green = false; } else if (r < 6.2) k -= 1; } }
      if (big) {
        // up close: three lines of writing as tall as you are, waves along the bottom, and what's run down it in the rain
        const pc = ((A + 930 + 56) % 62) - 31; if (e > 30 && e < 62 && Math.abs(pc) > 3 && Math.abs(pc) < 27) { const q = pc > 0 ? pc - 4.4 : pc + 26.6, cx = Math.floor(q / 11.4), cy = Math.floor((e - 30.6) / 10.6), gx = Math.floor((q - cx * 11.4 - 0.7) / 1.7), gy = Math.floor((e - 30.6 - cy * 10.6 - 0.6) / 1.5), G = RGR_GL[Math.floor(hash2(cx + (pc > 0 ? 6 : 0) + 13 * Math.floor((A + 986) / 62), cy, 1543) * 8)], on = (a, b) => (a >= 0 && a < 5 && b >= 0 && b < 6 && G[5 - b][a] === '1' ? 1 : 0); if (q >= 0 && cx < 2 && cy >= 0 && cy < 3) { if (on(gx, gy)) { const l = !on(Math.floor((q - cx * 11.4 - 0.2) / 1.7), Math.floor((e - 30.6 - cy * 10.6 - 0.1) / 1.5)); k += l ? 2.6 : 1.5; green = false; } else if (on(Math.floor((q - cx * 11.4 - 1.5) / 1.7), Math.floor((e - 30.6 - cy * 10.6 + 0.2) / 1.5))) k -= 1.5; } }
        k += 0.9 * (flbNoise(x / 2.2 + 90, y / 2.2 + 90, 1436) - 0.5) + 0.7 * (flbNoise(A * 1.6 + 90, e / 30 + 9, 1437) - 0.5); if (e < 9.4 && e > 4) { const rr = Math.hypot(((A + 900) % 13) - 6.5, (e - 3.6) * 1.1); k += Math.abs((rr % 2.6) - 1.3) < 0.45 ? 1.2 : 0; }
      }
      const dd = d / z; if (dd < 25 && n !== 'wall') { const a = Math.atan2(s.e - S0.e, (th - S0.th) * 100 * z), pe = Math.abs(Math.sin(a * 4)); if (dd > 10 && dd < 12 + 11 * pe) k += dd > 9.6 + 11 * pe ? -1.2 : 1.1; else if (dd < 10) k += 0.8; }
      if (x >= hw(s.e) - 2) k += 2; if (green && dd > 26) { T[i] = 2; k -= 0.5; } else T[i] = 1;
      // the near side of the one you're under has a hole in it, or you'd see nothing
      if (n === 'front') { const o = Math.hypot((x + 6) / 56, (y + 30) / 74) + 0.5 * nz + 0.16 * (n2 - 0.5), f = clamp((e - 8) / 5, 0, 1); J[i] -= 6 * clamp((1.03 - o) / 0.09, 0, 1) * f; if (o > 1 && o < 1.1 && f > 0) k += 2.6 * (1.1 - o) / 0.1; }
      // one of the hits: the bottom of one, open in front, and it goes from the top
      if (B.hit) { const o = Math.hypot(x / (50 * z), (y + 34 * z) / (96 * z)) + 0.34 * nz, f = clamp((s.e - 12 * z) / 3, 0, 1); D[i] = 0; k = Math.min(5.2, 0.7 + 0.86 * k); J[i] += 0.6 * Math.sin(th * 8.6 + 0.6) - s.e / (84 * z); J[i] -= 6 * clamp((1.02 - o) / 0.1, 0, 1) * f; if (o > 1 && o < 1.1 && f > 0) k += 1.4; }
      K[i] = k;
    } if (j % 3 === 2) yield 0;
  }
  B.M = { W, H, N, T, K, D, J, Y, W0, up: B.up }; return 1;
}
// what's still to be painted before anybody needs it, a little at a time, from when the fight starts
const RGR_TODO = ['h1', 'h2', 'h3', 'one', 'low', 'high', 'back', 'front', 'metal', 'wall'], RGJ = { i: 0, g: null }, rgrGen = n => (n === 'metal' ? rgrMetal() : rgrBuild(n)), rgrDone = n => (n === 'metal' ? !!RGM.K : !!RGR_BELL[n].M);
function rgrWork(ms) { const t0 = performance.now(); while (RGJ.i < RGR_TODO.length) { const n = RGR_TODO[RGJ.i]; if (rgrDone(n)) { RGJ.i++; RGJ.g = null; continue; } if (!RGJ.g) RGJ.g = rgrGen(n); if (RGJ.g.next().done) { RGJ.g = null; RGJ.i++; } if (performance.now() - t0 > ms) return; } }
const rgrNeed = n => { if (!rgrDone(n)) { const g = rgrGen(n); while (!g.next().done); } return n === 'metal' ? RGM : RGR_BELL[n].M; };
// how much of it there is d away from where it was hit (P), and how bright (L). H: every time it's sounded, [when, how hard]. low: what there is of it anyway, heat: how hot the spot is
const RGW = { P: new Float32Array(512), L: new Float32Array(512) };
function rgrWave(t, H, o = {}) {
  const { P, L } = RGW, z = o.z || 1, c = o.c || 950, tau = o.tau || 0.8, low = o.low || 0, ht = o.heat || 0, go = rgrCalm() ? 0 : 40;
  for (let d = 0; d < 512; d++) { let e = o.all ? low : 0, l = 0; for (const [T, A] of H) { const x = t - T - d / c; if (x < 0) continue; const q = A * (x < 0.07 ? 1.16 : Math.exp(-(x - 0.07) / tau)); if (q > e) e = q; if (low > e) e = low; if (x < 0.4) l += A * 2.3 * Math.exp(-x / 0.045); } const D = d / z, w = Math.sin((D - go * t) / 7.4); P[d] = e < 0.03 ? -9 : (1.62 * e - (D / 172) * (1.3 - 0.45 * Math.min(1, e)) + (0.12 + D / 240) * w * 1.15 - 0.5) * 2.2 + 0.5; L[d] = l + 2.7 * Math.exp(-D / 20) * ht + (w > 0.72 ? 1.5 * Math.exp(-D / 190) + 0.5 : w < -0.6 ? -0.7 : 0); }
}
const rgrPad = M => { if (!M.c) { M.c = document.createElement('canvas'); M.c.width = M.W; M.c.height = M.H; M.g = M.c.getContext('2d', { willReadFrequently: true }); M.I = M.g.createImageData(M.W, M.H); M.O = new Uint32Array(M.I.data.buffer); } return M; };
function rgrShow(n, more = 0, floor = 0) {
  const M = rgrPad(rgrNeed(n)), { N, T, K, D, J, Y, O } = M, { P, L } = RGW, B1 = RGR_BZ, B2 = RGR_VG;
  for (let i = 0; i < N; i++) { const ty = T[i]; if (!ty) continue; if (ty === 3) { O[i] = Y[i] < floor ? B1[0] : 0; continue; } const d = D[i], q = P[d] + J[i]; if (q < 0) { O[i] = 0; continue; } const k = K[i] + L[d] + more + (q < 0.4 ? 1.5 : 0) + Y[i] * 0.98, c = k < 0 ? 0 : k > 8 ? 8 : k | 0; O[i] = ty === 2 ? B2[c] : B1[c]; }
  M.g.putImageData(M.I, 0, 0); return M;
}
const rgrPut = (g, M, x, y, k = 1) => { g.globalAlpha = k; g.drawImage(M.c, Math.round(x) - M.W0, Math.round(y) - M.up); g.globalAlpha = 1; };
// the edge of it, in several places at once
function rgrShiver(g, n, x0, y0, t, A, age = 9) {
  if (A < 0.05 || rgrCalm()) return; const hx0 = x0 + RGR_BELL[n].hx, z = RGR_BELL[n].z, up = RGR_BELL[n].up, tk = Math.floor(t * 24), hw = e => { const u = clamp(e / (200 * z), 0, 0.96); return z * (101 + 7 * Math.exp(-u * 26) - 20 * u - 74 * Math.pow(u, 7)); };
  for (let k = 4; k >= 1; k--) for (const sd of [-1, 1]) for (let e = 6; e < up; e += 6 + 3 * k) { const r = m => hash2(Math.round(e), m + k * 5, tk + sd); if (r(1) > A * (1.05 - 0.17 * k)) continue; const l = 3 + Math.round(9 * r(2)), x = x0 + sd * (hw(e) + k * 5 * (0.5 + 0.6 * A) + 1.5 * r(3)); if (Math.abs(x - hx0) > age * 700) continue; g.globalAlpha = (0.95 - 0.17 * k) * Math.min(1, 0.4 + A); g.fillStyle = sd > 0 ? (k < 3 ? '#fff0b8' : '#ffffff') : k < 3 ? '#4c3048' : '#8ca8dc'; g.fillRect(Math.round(x), Math.round(y0 - e), k < 2 ? 2 : 1, l); } g.globalAlpha = 1;
}
// ================================================================ THE AIR
const RGA = { D: null, key: '' };
function rgrSrc() { const D0 = Stage.cache.duneslate; if (!D0 || !D0.bg) return null; if (RGA.of !== D0.bg) { const c = document.createElement('canvas'), W = c.width = D0.bg.width, H = c.height = D0.bg.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(D0.bg, 0, 0); RGA.of = D0.bg; RGA.W = W; RGA.H = H; RGA.D = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); RGA.key = ''; } return RGA.W === AW + 2 * Stage.M ? RGA : null; }
function rgrAir(C, hx, hy, H, t) {
  const Z = rgrSrc(); if (!Z) return; const W = Z.W, M = Stage.M, key = Math.round(hx) + '.' + Math.round(hy), now = H.filter(q => t >= q[0] && t < q[0] + 2.4); if (!now.length) return;
  if (Z.key !== key) { let y1 = 0; for (let x = 0; x < AW; x += 4) y1 = Math.max(y1, duneHill(x)); const h = Math.ceil(y1) + M, N = W * h; Z.key = key; Z.h = h; Z.R = new Uint16Array(N); Z.ux = new Int8Array(N); Z.uy = new Int8Array(N); Z.ed = new Int16Array(W); for (let x = 0; x < W; x++) Z.ed[x] = Math.floor(duneHill(x - M)) + M - 1; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < W; x++, i++) { const dx = x - M - hx, dy = y - M - hy, r = Math.hypot(dx, dy) || 1; Z.R[i] = y > Z.ed[x] ? 1200 : r; Z.ux[i] = dx / r * 127; Z.uy[i] = dy / r * 127; } if (!Z.c || Z.c.height !== h) { Z.c = document.createElement('canvas'); Z.c.width = W; Z.c.height = h; Z.g = Z.c.getContext('2d', { willReadFrequently: true }); Z.I = Z.g.createImageData(W, h); Z.O = new Uint32Array(Z.I.data.buffer); } Z.k = new Float32Array(1300); Z.tn = new Float32Array(1300); }
  const { k, tn, R, ux, uy, O, D, ed } = Z; let far = 0; for (let r = 0; r < 1200; r++) { let a = 0, b = 0; for (const [T, A] of now) { const f = 560 * (t - T), q = f - r; if (q < 0 || q > 330) continue; const v = A * Math.exp(-q / 190) * Math.exp(-(t - T) / 1.0) * clamp(q / 10, 0, 1), p = q / 7.2; a += v * Math.sin(p); b += v * Math.cos(p); if (r > far) far = r; } k[r] = 5 * a / 127; tn[r] = Math.abs(b) < 0.1 ? 0 : b * (1 - 0.5 * r / 700); }
  const N = O.length; for (let i = 0; i < N; i++) { const r = R[i], q = k[r]; if (r > far || (q > -0.004 && q < 0.004)) { O[i] = 0; continue; } let x = i % W + Math.round(ux[i] * q), y = (i / W | 0) + Math.round(uy[i] * q); x = x < 0 ? 0 : x >= W ? W - 1 : x; y = y < 0 ? 0 : y > ed[x] ? ed[x] : y; let c = D[y * W + x]; const b = tn[r]; if (b > 0.16) { if (BAYER4[((i / W | 0) & 3) * 4 + (i % W & 3)] < b * 26) c = c - ((c >>> 2) & 0x3f3f3f) + 0x3f3f3f; } else if (b < -0.16 && BAYER4[((i / W | 0) & 3) * 4 + (i % W & 3)] < -b * 26) c = c - ((c >>> 2) & 0x3f3f3f) + 0x20120e; O[i] = c | 0xff000000; }
  Z.g.putImageData(Z.I, 0, 0); C.g.drawImage(Z.c, -M, -M);
}
// the grass, all of it: it lies down when one of them goes over it. RGG: [when it starts, where from (x), how fast, how hard, how long it stays down]
const RGG = { F: null, L: [] }, rgrLay = (T, x, sp, A, st = 0.5) => { const F = View.F; if (RGG.F !== F) { RGG.F = F; RGG.L = []; } RGG.L = RGG.L.filter(e => e.T + 4 > F.t); RGG.L.push({ T, x, sp, A, st }); };
if (typeof DUNE !== 'undefined' && !DUNE.rgr) { DUNE.rgr = true; const w0 = DUNE.wave; DUNE.wave = function (x, y, t) { let w = w0.apply(this, arguments); if (RGG.L.length && typeof View !== 'undefined' && RGG.F === View.F) for (const e of RGG.L) { const u = t - e.T - Math.abs(x - e.x) / e.sp; if (u <= 0) continue; w += e.A * (u < 0.09 ? u / 0.09 : Math.exp(-Math.max(0, u - 0.09 - e.st) * 3.2)); } return w; }; }
// pressed flat in a star round somebody
function rgrPress(x, y, T, R, sd, k = 1) { sfkStand(T, 1.5, -5.5e4, (q, s) => { const o = clamp(s / 0.06, 0, 1) * (1 - smooth(clamp((s - 0.7) / 0.8, 0, 1))); for (let i = 0; i < 84 * k; i++) { const h = m => hash2(i, m, sd + 71), a = (i / (84 * k)) * TAU + 0.5 * h(1), r = R * (0.34 + 0.8 * h(2)), L = (6 + 9 * h(3)) * o, c = Math.cos(a), n = Math.sin(a) * 0.34, C = h(4) > 0.62 ? ['#6c9468', '#d8d480', '#fff8c0'] : ['#1c4c58', '#40786c', '#94b070']; for (let j = 0; j < L; j++) { q.fillStyle = C[j < L * 0.4 ? 0 : j < L * 0.78 ? 1 : 2]; q.fillRect(Math.round(x + c * (r + j)), Math.round(y + n * (r + j) - 0.18 * j * h(5)), 1, 1); } } }); }
// where the end of it hits: white, and it goes both ways round the metal
function rgrSpark(x, y, T, s = 1, sd = 0, m = 1) {
  sfkStand(T, 0.42, 4.9e5, (q, u) => {
    const p = bxPop(u, 0.05), f = clamp((u - 0.1) / 0.32, 0, 1); for (let i = 0; i < 24; i++) { const h = k => hash2(i, k, 1491 + sd), a = (i / 24) * TAU + 0.5 * (h(1) - 0.5), l = (12 + 40 * h(2) * h(2)) * (Math.abs(Math.sin(a)) > 0.7 ? 1.6 : 0.8) * s * p, c = Math.cos(a), n = Math.sin(a); for (let j = 4 + l * f; j < l; j++) { q.fillStyle = j < l * 0.4 ? '#ffffff' : j < l * 0.7 ? '#ffe08c' : '#ff9434'; q.fillRect(Math.round(x + c * j), Math.round(y + n * j), j < l * 0.3 ? 2 : 1, j < l * 0.3 ? 2 : 1); } }
    for (const [d, sg] of [[-1, 1], [1, -1]]) hrBlade(q, [0, 1, 2, 3, 4, 5, 6].map(i => { const k = i / 6; return [x + m * (6 - (d < 0 ? 17 : 4) * k * k * s - 9 * u), y + d * (5 + (d < 0 ? 66 : 32) * k * p) * s, (7 * Math.sin(Math.PI * clamp(0.2 + 0.8 * k, 0, 1)) + 0.5) * s]; }), RGR_HOT, 0.1 + 0.95 * f, 1495 + d + sd, { side: sg * m, bits: 9 });
  });
  a6Toss(x + 4 * m, y, T, Math.round(26 * s), RGR_WOOD, { a: m > 0 ? 0 : 180, fan: 170, sp: 210 * s, w: 6, h: 14, g: 380, len: 4, life: 0.9, seed: 97 + sd }); a6Toss(x, y, T, Math.round(16 * s), RGR_HOT, { a: m > 0 ? -20 : 200, fan: 300, sp: 240 * s, w: 4, h: 4, g: 200, life: 0.5, seed: 98 + sd });
}
// ================================================================ A BEAT
// from the mouth of it down to somebody. k 0 to 1, A how hard
function rgrFall(q, x0, y0, w0, x1, y1, k, A, T, sd) {
  const yAt = u => (u < 0.86 ? lerp(y0, y1 - 54, Math.pow(Math.max(0, u) / 0.86, 1.45)) : lerp(y1 - 54, y1, (u - 0.86) / 0.14));
  for (const [lag, wd, dim] of [[0.15, 0.62, 0.34], [0, 1, 0]]) {
    const u = k - lag; if (u <= 0.02) continue; const z = Math.pow(u, 1.45), cx = lerp(x0, x1, smooth(u)), cy = yAt(u), w = lerp(w0, 48, Math.pow(u, 0.75)), h = w * lerp(0.13, 0.27, z), pts = []; for (let i = 0; i <= 18; i++) { const a = (6 + 168 * i / 18) * D2R; pts.push([cx + Math.cos(a) * w, cy + Math.sin(a) * h, (4.6 + 9 * u) * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.92 * i / 18, 0, 1)), 0.6) * wd * (0.55 + 0.45 * A)]); }
    hrBlade(q, pts, T, 0.05 + dim + 0.25 * (1 - A), sd + Math.round(lag * 40), { side: 1 });
  }
  for (let i = 0; i < 9; i++) { const h = m => hash2(i, m, sd + 31), s = -0.92 + 1.84 * (i + 0.5 * h(1)) / 8.5, z = Math.pow(k, 1.45), w = lerp(w0, 46, Math.pow(k, 0.75)), xa = lerp(x0, x1, smooth(k)) + s * w, ya = yAt(k) + Math.sqrt(1 - s * s) * w * 0.24 * z - 4, l = (26 + 40 * h(2)) * Math.sin(Math.PI * clamp(k * 0.9 + 0.05, 0, 1)); for (let j = 0; j < l; j++) { if (hash2(j >> 2, i, sd) < 0.2 + 0.7 * j / l) continue; q.fillStyle = j < l * 0.3 ? T[3] : j < l * 0.65 ? T[2] : T[1]; q.fillRect(Math.round(xa + (x0 + s * w0 - xa) * j / Math.max(30, ya - y0) * 0.9), Math.round(ya - j), 1, 1); } }
}
// one that comes across from somewhere, and not down: the front of a ring, and it's getting bigger
function rgrFly(q, x0, y0, x1, y1, k, A, T, sd) {
  const an = Math.atan2(y1 - y0 + 60 * (k - 0.5), x1 - x0); for (const [lag, wd, dim] of [[0.24, 0.5, 0.42], [0.12, 0.75, 0.2], [0, 1, 0]]) { const u = k - lag; if (u <= 0.02) continue; const e = Math.pow(u, 1.25), cx = lerp(x0, x1, e), cy = lerp(y0, y1, e) - 34 * Math.sin(Math.PI * e), R = lerp(20, 44, e), P = []; for (let i = 0; i <= 16; i++) { const z = i / 16, a = an + (z - 0.5) * 2.5, w = (2.6 + 8 * u) * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.92 * z, 0, 1)), 0.7) * wd; P.push([cx + (Math.cos(a) - 1) * R * 0.62, cy + Math.sin(a) * R, w]); } hrBlade(q, P, T, 0.04 + dim + 0.2 * (1 - A), sd + Math.round(lag * 50), { side: -1 }); }
}
// what one leaves: the bottom of a bell, come down round them, and it goes from the top
FX_KINDS.rgrPrint = (q, e, u, dt) => {
  const p = bxPop(dt, 0.045), f = bxFade(u, 0.2), n = e.R > 50 ? 'h1' : e.R > 40 ? 'h2' : 'h3', x = e.x, y = (e.fy != null ? e.fy : e.y + 20) + 1, sd = e.seed || 3, T = e.T || RGR_HOT, R = RGR_BELL[n].z * 104; RGW.P.fill(2.2 * (1 - f) - 0.75 * f + 0.4 * Math.sin(dt * 46) * Math.exp(-dt * 7) * (rgrCalm() ? 0 : 1)); RGW.L.fill(4.2 * Math.exp(-dt / 0.05)); const M = rgrShow(n), up = dt < 0.05 ? -16 * (1 - dt / 0.05) : 0, sh = rgrCalm() ? 0 : 2.4 * Math.sin(dt * 88) * Math.exp(-dt * 11); rgrPut(q, M, x + sh, y + up);
  // and it's driven into the ground
  const P = []; for (let i = 0; i <= 24; i++) { const z = i / 24, a = (4 + 172 * z) * D2R, k = 1 + 0.2 * u; P.push([x + Math.cos(a) * R * p * k, y + 1 + Math.sin(a) * R * 0.22 * p * k, (1.4 + 4.4 * Math.pow(Math.sin(Math.PI * clamp(0.03 + 0.94 * z, 0, 1)), 0.8)) * (1 - 0.4 * u)]); } hrBlade(q, P, T, clamp(f * 1.15, 0, 1), sd, { side: 1, bits: 12 });
  for (let i = 0; i < 12; i++) { const h = m => hash2(i, m, sd + 7), a = (-6 + 192 * (i + 0.8 * h(1)) / 12) * D2R, c = Math.cos(a), n1 = Math.sin(a) * 0.25, l = R * (0.3 + 0.5 * h(2)) * p, r0 = R * (1.02 + 0.5 * u); hrStroke(q, [[x + c * r0, y + 2 + n1 * r0, 2.2 * (1 - f)], [x + c * (r0 + l * 0.6), y + 1 + n1 * (r0 + l * 0.6) - 5 * h(3), 1.4 * (1 - f)], [x + c * (r0 + l), y + n1 * (r0 + l) - 11 * h(3), 0.4]], i % 3 ? T : RGR_GRS, clamp(0.06 + f * 1.1 + 0.2 * h(4), 0, 1), sd + i * 3); }
};
// pushed down: that's all it does, but it does it to everybody
FX_KINDS.rgrCrush = (q, e, u, dt) => {
  const p = bxPop(dt, 0.04), f = bxFade(u, 0.24), T = e.T || RGR_HOT, R = e.R * p, x = e.x, y = (e.fy != null ? e.fy : e.y + 20), sd = e.seed || 3, P = []; for (let i = 0; i <= 18; i++) { const z = i / 18, a = (2 + 176 * z) * D2R; P.push([x + Math.cos(a) * R * (1 + 0.4 * u), y - 1 + Math.sin(a) * R * 0.26 * (1 + 0.4 * u), (1.6 + 7.5 * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.92 * z, 0, 1)), 0.8)) * (1 - 0.4 * u)]); } hrBlade(q, P, T, f, sd, { side: 1, bits: 8 });
  for (let i = 0; i < 14; i++) { const h = m => hash2(i, m, sd + 7), a = (-14 + 208 * (i + 0.8 * h(1)) / 14) * D2R, c = Math.cos(a), n = Math.sin(a) * 0.27, r0 = R * (1.1 + 0.6 * u), l = R * (0.3 + 0.5 * h(2)); hrStroke(q, [[x + c * r0, y + n * r0, 2.4 * (1 - f)], [x + c * (r0 + l * 0.6), y + n * (r0 + l * 0.6) - 3 * h(3), 1.5 * (1 - f)], [x + c * (r0 + l), y + n * (r0 + l) - 8 * h(3), 0.4]], i % 3 ? T : RGR_GRS, clamp(0.06 + f * 1.1 + 0.2 * h(4), 0, 1), sd + i * 3); }
};
// the end of a tree, in the middle of somebody: wood, straight through and out the other side
FX_KINDS.rgrButt = (q, e, u, dt) => {
  const p = bxPop(dt, 0.04), f = bxFade(u, 0.22), R = e.R * p, x = e.x, y = e.y, sd = e.seed || 3, W = ['#744022', '#c0803c', '#ffd078', '#fff0c0', '#ffffff'];
  for (const [d, sg] of [[-1, -1], [1, 1]]) { const P = []; for (let i = 0; i <= 14; i++) { const z = i / 14, a = (d < 0 ? 200 + 88 * z : 160 - 88 * z) * D2R; P.push([x + 12 + Math.cos(a) * R * (0.62 + 0.24 * z) - 14 * u, y + Math.sin(a) * R * (0.5 + 0.3 * z), (2 + 13 * Math.pow(Math.sin(Math.PI * clamp(0.05 + 0.9 * z, 0, 1)), 0.7)) * (1 - 0.3 * u)]); } hrBlade(q, P, W, f, sd + d, { side: sg, bits: 7 }); }
  for (let i = 0; i < 9; i++) { const h = m => hash2(i, m, sd + 5), o = (i - 4) * 3.6 + 2 * h(1), l = R * (0.7 + 0.8 * h(2)) * (1 - 0.35 * Math.abs(i - 4) / 4); hrStroke(q, [[x - 2 - 26 * u, y + o, 2.6], [x - l * 0.5 - 30 * u, y + o * 1.5, 2], [x - l - 34 * u, y + o * 2.1, 0.4]], i % 3 ? W : RGR_WOOD, clamp(f * 1.1 + 0.16 * h(3), 0, 1), sd + 20 + i); }
};
// the edge of the sky, going through them from underneath
FX_KINDS.rgrScoop = (q, e, u, dt) => {
  const p = bxPop(dt, 0.05), f = bxFade(u, 0.24), R = e.R * p * (1 + 0.3 * u), x = e.x - 30 * u, y = (e.fy != null ? e.fy : e.y + 20) - 22, sd = e.seed || 3; for (const [k, T, w] of [[1, RGR_HOT, 1]]) { const P = []; for (let i = 0; i <= 26; i++) { const z = i / 26, a = (14 + 214 * z) * D2R; P.push([x + Math.cos(a) * R * k, y + Math.sin(a) * R * 0.42 * k - 10 * z * k, (3 + 20 * Math.pow(Math.sin(Math.PI * clamp(0.03 + 0.92 * z, 0, 1)), 0.8)) * w * (1 - 0.3 * u)]); } hrBlade(q, P, T, clamp(f + (k < 1 ? 0.12 : 0), 0, 1), sd + Math.round(k * 9), { side: 1, bits: 12 }); }
};
// ================================================================ THE SKY
function* rgrMetal() {
  const Z = rgrSrc(), M = Stage.M, W = AW + 2 * M, H = DUNE.hz + M, N = W * H, K = new Float32Array(N), T = new Uint8Array(N), D = new Uint16Array(N), E = new Uint8Array(N), J = new Float32Array(N), Y = new Float32Array(N), HX = RGR_TOP[0] - RGR_AT.tD[0], HY = FIGHT_Y + RGR_TOP[1] - RGR_AT.tD[1], SX = DUNE.sun[0], lum = Z ? new Float32Array(N) : null; if (Z) for (let i = 0; i < N; i++) { const c = Z.D[i]; lum[i] = ((c & 255) * 0.3 + (c >> 8 & 255) * 0.59 + (c >> 16 & 255) * 0.11) / 255; }
  const bump = (q, w) => { q /= w; const a = Math.abs(q); return a < 1 ? (q < -0.25 ? 1.5 : q > 0.45 ? -1.1 : 0.7) : a < 1.5 ? -0.8 : 0; };
  for (let j = 0; j < H; j++) {
    const y = j - M; for (let X = 0; X < W; X++) {
      const x = X - M, i = j * W + X, dx = (x - 320) / 320, h = DUNE.hz - y, e = h / (1 + 0.42 * dx * dx), A = dx * (1 + h / 230) * 300, by = bayer(x + 900, y + 900), n1 = flbNoise(A / 9 + 90, e / 26 + 9, 1531), n2 = flbNoise(A / 2.6 + 90, e / 2.6 + 9, 1532); let k = 1.7 + 0.9 * (n2 - 0.5), green = n1 > 0.34; E[i] = clamp(Math.round(e), 0, 255); { const dx1 = x - HX, dy1 = y - HY; D[i] = Math.max(0, Math.hypot(dx1, dy1) + 34 * (flbNoise(x / 16 + 90, y / 16 + 90, 1522) - 0.5) + 9 * Math.sin(Math.atan2(dy1, dx1) * 14)); } Y[i] = by; J[i] = (flbNoise(x / 11 + 60, y / 11 + 60, 1521) - 0.5) * 0.9 - by * 0.7;
      // the clouds are cast in it
      if (lum && y > -M + 2 && y < DUNE.hz - 14 && X > 3 && X < W - 3) { const a = lum[i - 2 * W + 2], b = lum[i + 2 * W - 2]; k += clamp((a - b) * 16, -1.5, 1.9) + 1.2 * clamp((lum[i] - 0.55) * 3, -0.4, 1); }
      for (const [c, w, s] of [[-262, 11, 1.1], [-150, 26, 1.7], [-44, 7, 0.9], [34, 5, 1.2], [112, 30, 1.6], [196, 9, 1.4], [262, 38, 2.1]]) k += s * Math.exp(-Math.pow((A - c - 0.06 * h) / w, 2)); k += 2.7 * Math.exp(-e / 17) * (0.5 + 0.9 * Math.exp(-Math.pow((x - SX) / 190, 2))) + 1.2 * Math.exp(-Math.pow((x - SX) / 120, 2) - e / 90);
      if (e < 10) { k += e > 8 ? 1.9 : e < 2 ? 2.4 : 0.3 + (((A + 900) % 15) < 1.8 ? -1.5 : 0.7 * Math.sin(((A + 900) % 15) / 15 * Math.PI)); green = false; } let st = bump(-(e - 15), 1.8) + bump(-(e - 20.4), 1.3) + bump(-(e - 70), 2) + bump(-(e - 75.6), 1.5) + bump(-(e - 122), 2) + bump(-(e - 127.6), 1.5); const pc = ((A + 930) % 124) - 62; if (e > 23) st += bump(-(pc - 3.4), 1.6) + bump(-(pc + 3.4), 1.6); if (st) { k += st; if (st > 0.6) green = false; }
      // the writing, three lines of it to a panel
      if (e > 81 && e < 117 && Math.abs(pc) > 9) { const q = pc > 0 ? pc - 9 : pc + 62, cx = Math.floor(q / 8.8), cy = Math.floor((e - 81) / 12), gx = Math.floor(q - cx * 8.8 - 1.4), gy = Math.floor((e - 81 - cy * 12) / 1.6); if (cx < 6 && gx >= 0 && gx < 6 && gy >= 0 && gy < 6) { const id = Math.floor(hash2(cx + (pc > 0 ? 6 : 0) + 13 * Math.floor((A + 930) / 124), cy, 1541) * 8), G = RGR_GL[id], on = (a, b) => (a >= 0 && a < 5 && b >= 0 && b < 6 && G[5 - b][a] === '1' ? 1 : 0); if (on(gx, gy)) { k += 2.1; green = false; } else if (on(gx - 1, gy) || on(gx, gy + 1)) k -= 1.5; } }
      if (e > 133) { const c = Math.abs(pc); if (c > 9 && c < 57) { const kx = ((c - 9) % 16) - 8, ky = ((e - 133) % 16) - 8, r = Math.hypot(kx, ky); if (r < 6) { k += 0.9 + 2.5 * (kx * (pc < 0 ? -0.8 : 0.8) - ky * 0.5) / 6 + (r < 2 ? 1.1 : 0); green = false; } else if (r < 7.8) k -= 1.1; } }
      T[i] = green ? 2 : 1; K[i] = k - (green ? 0.1 : 0.3);
    } if (j % 2) yield 0;
  }
  Object.assign(RGM, { W, H, N, T, D, E, J, Y, W0: M, up: M }); RGM.K = K; return 1;
}
// how much of it there is: S's times in seconds. A beat's a line of light that goes down it, from the top to the bottom, and it's gone past the bottom when it gets to you
const RGR_BT_DN = 0.44, rgrPow = i => [1, 0.86, 0.74, 0.63, 0.53][i] || 0.5;
function rgrSkyShow(C, S, s) {
  const M = rgrPad(rgrNeed('metal')), { N, T, K, D, E, J, Y, O } = M, B1 = RGR_BZ, B2 = RGR_SK, P = RGW.P, L = RGW.L, LE = M.LE || (M.LE = new Float32Array(256)), end = S.T[4]; if (s < S.TS) return 0;
  let on = 1 - rgrS(end + 0.2, end + 1.3, s) + (rgrCalm() ? 0.86 * rgrS(S.TF - 0.7, S.TF - 0.1, s) : 0); if (s > S.TF) on *= rgrCalm() ? 1 - rgrS(S.TF + 0.15, S.TF + 0.8, s) : 1 - rgrS(S.TF + 0.1, S.TF + 0.4, s); if (on <= 0.02) return 0; const hot = Math.exp(-(s - S.TS) * 1.4), go = rgrCalm() ? 0 : 30;
  for (let d = 0; d < 512; d++) { const x = s - S.TS - d / 640, w = Math.sin((d - go * s) / 13); P[d] = x < 0 ? -9 : x < 0.1 ? 2 : (on - 0.5) * 3.4 + 0.75 + w * (0.5 - 0.42 * on); L[d] = x < 0 ? 0 : 3.4 * Math.exp(-x / 0.06) + 3 * Math.exp(-d / 26) * hot + (w > 0.8 ? 0.5 : 0); }
  LE.fill(0); S.T.concat(rgrCalm() ? [S.TF] : []).forEach((Tj, j) => { const b = s - (Tj - RGR_BT_DN); if (b < 0 || b > 0.62) return; const A = j > 4 ? 1.2 : rgrPow(j), eb = lerp(236, -30, b / 0.36); for (let e = 0; e < 256; e++) { const q = e - eb; if (q < -14) continue; LE[e] += A * (q < 0 ? 3.9 * Math.exp(-q * q / 30) : 3.9 * Math.exp(-q / 9) - 1.6 * Math.exp(-Math.pow((q - 26) / 13, 2)) + 1.3 * Math.exp(-Math.pow((q - 48) / 7, 2))); } });
  for (let i = 0; i < N; i++) { const d = D[i] > 511 ? 511 : D[i], q = P[d] + J[i]; if (q < 0) { O[i] = 0; continue; } const k = K[i] + L[d] + LE[E[i]] + (q < 0.22 ? 1.2 : 0) + Y[i] * 0.98, c = k < 0 ? 0 : k > 8 ? 8 : k | 0; O[i] = T[i] === 2 ? B2[c] : B1[c]; }
  M.g.putImageData(M.I, 0, 0); C.g.drawImage(M.c, -M.W0, -M.up); return on;
}
// the sea, when one of them gets down to it. And what gets in under the edge: a thin hard line of day
function rgrSea(g, S, s, on) {
  const HZ = DUNE.hz, fl = S.T.reduce((m, Tj, j) => { const b = s - (Tj - 0.1); return b > 0 && b < 0.5 ? Math.max(m, rgrPow(j) * Math.exp(-b / 0.12)) : m; }, 0); g.globalAlpha = clamp(on * 1.3, 0, 1); for (let x = -8; x < AW + 8; x += 2) { const n = hash2(x >> 2, Math.floor(s * 9), 1551), w = 1 + (fl > 0.1 ? Math.round(3.4 * fl * (0.5 + 0.5 * n)) : 0); g.fillStyle = '#fff4c4'; g.fillRect(x, HZ - w + 1, 2, w); if (n > 0.35 || fl > 0.2) { g.fillStyle = '#ffffff'; g.fillRect(x, HZ, 2, 1); } } g.globalAlpha = 1;
  S.T.forEach((Tj, j) => { const b = s - (Tj - 0.1); if (b < 0 || b > 0.7) return; const A = rgrPow(j); for (let x = -8; x < AW + 8; x += 3) { const h = m => hash2(x, m, 1561 + j), y0 = HZ + 3 + Math.floor(5 * h(1)) * 7, edge = duneHill(x) - 2; if (y0 > edge) continue; const d = 0.05 * h(2) + (y0 - HZ) * 0.002, z = (b - d) / (0.26 + 0.24 * h(3)); if (z < 0 || z > 1) continue; const up = (6 + 22 * h(4) * h(5)) * A * (0.6 + (y0 - HZ) / 60) * 4 * z * (1 - z), l = Math.max(1, Math.round(up * 0.55)); g.fillStyle = z < 0.5 ? '#ffffff' : '#a8d0e8'; g.fillRect(x, Math.round(y0 - up), h(6) > 0.7 ? 2 : 1, l); g.fillStyle = '#4c80b4'; g.fillRect(x, Math.round(y0 - up + l), 1, 2); } });
}
// THE EDGE OF IT. One bell, the outside of it, and it's on its way through. x: where its near edge is
const RGR_LIP = 262;
function rgrWallAt(S, s) { const u = S.TF - s; return u > 0 ? 262 + 470 * Math.pow(u / 0.62, 1.55) : 262 + 1180 * u; }
function rgrWall(g, S, s) {
  if (rgrCalm() || s < S.TF - 0.75 || s > S.TF + 0.92) return; const M = rgrPad(rgrNeed('wall')); if (!M.on) { for (let i = 0; i < 512; i++) { RGW.P[i] = 9; RGW.L[i] = 0; } rgrShow('wall'); M.on = true; } const X = rgrWallAt(S, s), a = clamp((X - 262) / 900, -1, 1), x = X + M.W0, y = RGR_LIP - 34 * a * a; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-0.16 * a); g.drawImage(M.c, -M.W0, -M.up); g.fillStyle = '#0a0814'; g.fillRect(-M.W0 + 30, -M.up - 200, M.W - 60, 201);
  // it's going too fast to see
  if (s > S.TF - 0.3) { const f = rgrK(S.TF - 0.3, S.TF, s); for (let i = 0; i < 46; i++) { const h = k => hash2(i, k, Math.floor(s * 30) + 1571), yy = -M.up + (M.up + 30) * h(1), xx = -M.W0 + M.W * h(2), l = (50 + 190 * h(3)) * f; g.fillStyle = h(4) > 0.7 ? '#fce498' : h(4) > 0.35 ? '#a87838' : '#1a1322'; g.fillRect(xx, yy, l, 1); } }
  g.restore();
}
// ================================================================ ALL OF IT, BEHIND EVERYBODY
const rgrHome = u => [u.x - 251, u.y - 132];          // (where the one that's still ringing hangs)
function rgrBack(C, s0, t) {
  const F = C.F, u = rgrIt(F), v = u && View.of(u), g = C.g; if (!v) return; rgrWork(3.4); const dt = clamp(t - (RGC.t || t), 0, 0.1); RGC.t = t; if (F.act && F.act.actor === u && F.act.sf) RGC.a = F.act; const a = RGC.a && RGC.a.F0 !== false ? RGC.a : null, S = a && a.sf, s = a ? t - a.t0 : 0, cur = F.act && F.act.actor === u ? S && S.m : null;
  if (S && S.m === 'one' && s > 0 && s < S.T[S.n - 1] + 3) { RGC.H = [[a.t0 + S.TS, 1.05]].concat(S.T.map((T, i) => [a.t0 + T - 0.36, [0.86, 0.72, 0.6, 0.5, 0.42][i]])); RGC.hot = a.t0 + S.TS; }
  const want = u.rgrN && !u.down && (!cur || cur === 'one' || cur === 'lost') ? 1 : 0; RGC.lv = clamp(RGC.lv + (want - RGC.lv) * Math.min(1, dt * (want ? 2.2 : 5)), 0, 1); if (t - RGC.stop < 1.2) RGC.lv = 0;
  // the one that hangs there
  const H = RGC.H || [], live = H.some(q => t >= q[0] && t < q[0] + 3.2); if (live) rgrAir(C, u.x - 133, u.y - 169, H, t);
  if ((live || RGC.lv > 0.03) && t - RGC.stop > 0) {
    const [cx, cy] = rgrHome(u), last = H.reduce((m, q) => (t >= q[0] ? Math.max(m, q[0]) : m), -9), A = last > 0 ? Math.exp(-(t - last) * 6) : 0, ph = ((((t - (RGC.hot || 0)) % 1.9) + 1.9) % 1.9) / 1.9, low = RGC.lv * (0.19 + 0.12 * Math.exp(-ph * 4)), k = live ? 1 : 0.72; const jx = rgrCalm() ? 0 : 2.6 * A * Math.sin(t * 84);
    if (live || !RGC.at || t - RGC.at > 0.07) { rgrWave(t, H.filter(q => t >= q[0]).concat(RGC.lv > 0.1 && !live ? [[t - ph * 1.9, 0.38 * RGC.lv]] : []), { z: 1.3, low, all: !live, heat: last > 0 ? clamp(0.25 + Math.exp(-(t - last) * 2.4), 0, 1) : 0.3, tau: 0.62 }); rgrShow('one'); RGC.at = t; } const M = RGR_BELL.one.M; if (M && M.c) { rgrShiver(g, 'one', cx, cy, t, live ? A * 0.9 + 0.16 : 0.12 * RGC.lv, t - (RGC.hot || 0)); rgrPut(g, M, cx + jx, cy, live ? 1 : lerp(1, k, 1 - RGC.lv)); }
  }
  // between turns it's mostly over the top of the picture: every time it swings, the grass under it says so
  if (!live && !cur && RGC.lv > 0.3) { const n = Math.floor((t - RGC.hot) / 1.9); if (n !== RGC.bt) { RGC.bt = n; rgrLay(t, rgrHome(u)[0], 330, 0.62 * RGC.lv, 0.06); } }
  // what he touches when he gets here: a bit of the side of one
  if (RGC.T && t - RGC.T.t < 1.5) { rgrWave(t, [[RGC.T.t, 0.66]], { z: 1.3, heat: 0.5 * Math.exp(-(t - RGC.T.t) * 3), tau: 0.5, c: 420 }); const M = rgrShow('one'); rgrShiver(g, 'one', RGC.T.x, RGC.T.y, t, 0.5 * Math.exp(-(t - RGC.T.t) * 3), (t - RGC.T.t) * 0.6); rgrPut(g, M, RGC.T.x, RGC.T.y); }
  // you stopped it: it comes down like dust off a shelf
  if (RGC.stop > 0 && t - RGC.stop < 0.95 && RGR_BELL.one.M && RGR_BELL.one.M.c) { const [cx, cy] = rgrHome(u), M = RGR_BELL.one.M, q = t - RGC.stop; for (let x = 0; x < M.W; x += 5) { const h = m => hash2(x, m, 1581), d = q - 0.05 - 0.16 * h(1); g.globalAlpha = clamp(1 - Math.max(0, d) / (0.4 + 0.3 * h(2)), 0, 1); if (g.globalAlpha <= 0) continue; g.drawImage(M.c, x, 0, 5, M.H, Math.round(cx) - M.W0 + x, Math.round(cy) - M.up + (d > 0 ? Math.round((340 + 420 * h(3)) * d * d) : 0), 5, M.H); } g.globalAlpha = 1; }
  if (!S) return;
  if (S.m === 'two') for (const [n, T1, [hx, hy], w] of [['low', S.S1, S.h1, 1], ['high', S.S2, S.h2, 0]]) {
    const H2 = [[T1, 1.05]].concat(S.L.filter(q => q[0] === w).map((q, i) => [q[1] - 0.36, 0.86 - 0.14 * i])), z1 = S.T[3] + 1.4; if (s < T1 || s > z1) continue; const B = RGR_BELL[n], cx = hx - B.hx, cy = hy - B.hy, last = H2.reduce((m, q) => (s >= q[0] ? Math.max(m, q[0]) : m), T1), A = Math.exp(-(s - last) * 6); if (w) rgrAir(C, hx, hy, H2.map(q => [q[0] + a.t0, q[1]]), t);
    rgrWave(s, H2, { z: B.z, low: 0.34 * (1 - rgrS(S.T[3] + 0.2, z1, s)), heat: clamp(0.2 + Math.exp(-(s - T1) * 2.4), 0, 1), tau: w ? 0.75 : 0.5 }); const M = rgrShow(n); rgrShiver(g, n, cx, cy, t, A * 0.9 + 0.14, s - T1); rgrPut(g, M, cx + (rgrCalm() ? 0 : (w ? 2.4 : 1.6) * A * Math.sin(s * (w ? 74 : 120))), cy);
  }
  if (S.m === 'sky' && s > S.TS - 0.02 && s < S.TF + 1.6) rgrSkyBack(C, S, s, t);
}
function rgrSkyBack(C, S, s, t) {
  const g = C.g, sl = rgrCalm() ? 0 : 34 * rgrS(S.sw, S.TF - 1.0, s) - 150 * Math.pow(rgrK(S.TF - 1.0, S.TF, s), 3); if (s > S.sw && s < S.TF && sl) a6Rows(C, () => sl, { h: DUNE.hz + 8, y0: -8, y1: DUNE.hz }); if (s < S.TS + 1.6) rgrAir(C, S.hx, S.hy, [[t - s + S.TS, 1.3]], t); const on = rgrSkyShow(C, S, s); if (on > 0.02) rgrSea(g, S, s, on * rgrS(S.TS + 0.3, S.TS + 0.7, s)); if (on > 0.05) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5 * on * rgrS(S.TS + 0.1, S.TS + 0.6, s); g.fillStyle = '#7c94c0'; g.fillRect(-8, DUNE.hz + 1, AW + 16, AH); g.restore(); }
  const sh = rgrCalm() ? 0 : rgrS(S.TF - 1.05, S.TF - 0.2, s) * (1 - rgrS(S.TF + 0.4, S.TF + 0.85, s)); if (sh > 0) { const cx = rgrWallAt(S, s) + (RGR_BELL.wall.M ? RGR_BELL.wall.M.W0 : 390); g.save(); g.beginPath(); g.moveTo(-10, AH + 10); for (let x = -10; x <= AW + 10; x += 6) g.lineTo(x, duneHill(x) - 5); g.lineTo(AW + 10, AH + 10); g.clip(); g.translate(cx, RGR_LIP + 26); g.scale(1, 0.24); const R1 = g.createRadialGradient(0, 0, 330, 0, 0, 620); R1.addColorStop(0, 'rgba(8,10,34,' + 0.62 * sh + ')'); R1.addColorStop(0.45, 'rgba(8,12,36,' + 0.44 * sh + ')'); R1.addColorStop(1, 'rgba(8,16,40,0)'); g.fillStyle = R1; g.fillRect(-640, -900, 1280, 1800); g.restore(); }
}
// it goes on ringing, he's stopped, there's another fight: whatever he's doing, this knows
function rgrEach(v, p, F, t, a) {
  if (!F || typeof a6Pic !== 'function') return; if (RGC.F !== F) { Object.assign(RGC, { F, lv: 0, stop: -9, H: null, T: null, a: null, at: 0, t: null, hot: 0, bt: null }); a6Pic(-1, 1e9, 'back', rgrBack, { z: -1 }); }
}
if (typeof View !== 'undefined') {
  const ev0 = fightEmit; fightEmit = function (F, type, o) { const r = ev0.apply(this, arguments); if (type === 'rgrStop' && o && o.out && View.F === F) { RGC.stop = F.t; const u = o.unit, [cx, cy] = rgrHome(u); Sfx.play('rgrStopS'); { const v = View.of(u); View.num(u, v ? v.x - 4 : null, v ? v.u.y - 122 : 0, 'THE BELL STOPS', 'haste', F.t + 0.12); } for (let i = 0; i < 4; i++) a6Toss(u.x - 96 + 52 * i, u.y - 116 - 16 * (i % 2), F.t + 0.03 + 0.05 * i, 10, i % 2 ? RGR_GRN : RGR_OLD, { sp: 40, fan: 360, w: 46, h: 40, g: 520, life: 0.95, floor: u.y + 6, y: 4.6e5, seed: 71 + i }); for (let i = 0; i < 5; i++) a6Toss(cx - 100 + 50 * i, cy - 40 - 20 * (i % 2), F.t + 0.05 + 0.03 * i, 12, i % 2 ? RGR_OLD : RGR_GRN, { sp: 60, fan: 360, w: 50, h: 90, g: 460, life: 0.9, y: -6e4, seed: 61 + i }); } return r; };
}
// ================================================================ HE COMES, AND HE GOES
const RGR_CM = { len: 3.5, sit: 2.0, tap: 2.62 };
ARRIVE.ringer = { len: RGR_CM.len, there: true, keys: [[0, 'cA', 0], [0.26, 'cB', 0.26], [0.54, 'cA', 0.28], [0.82, 'cB', 0.28], [1.1, 'cA', 0.28], [1.38, 'cB', 0.28], [1.66, 'cS', 0.28], [RGR_CM.sit + 0.06, 'sA', 0.34], [RGR_CM.sit + 0.4, 'idle', 0.3], [RGR_CM.tap - 0.05, 'iB', 0.2, 'in'], [RGR_CM.tap + 0.3, 'li', 0.3], [3.2, 'li', 0], [RGR_CM.len, 'idle', 0.28]], at: (v, s) => { const k = 1 - smooth(clamp(s / 1.66, 0, 1)); return { dx: Math.round(40 * k), dy: Math.round(-45 * k), alpha: 1 }; }, cues: [
  ...[0.26, 0.54, 0.82, 1.1, 1.38, 1.66].map((T, i) => [T, (V, v, t) => { Sfx.play('rgrStep', 0, { g: 0.6 + 0.07 * i }); a6Toss(v.x + 6, v.y + 2, t, 6, RGR_GRS, { sp: 80, fan: 100, w: 14, y: v.y + 3, floor: v.y + 5, len: 3, seed: 3 + i }); }]), [RGR_CM.sit, () => Sfx.play('rgrRope', 0)],
  // it touches something. There's something there
  [RGR_CM.tap, (V, v, t) => { Sfx.play('rgrTing', 0); const e = v.rgrT || { x: v.x - 100, y: v.y - 48 }; RGC.T = { t, x: e.x - 118, y: e.y + 37 }; rgrLay(t + 0.05, e.x, 420, 0.7, 0.1); }]] };
const RGR_FA = { len: 4.4, k1: 0.5, k2: 1.1 };
FALL.ringer = { len: RGR_FA.len, lie: 0.2, at: () => ({ dx: 0, dy: 0 }), keys: [[0, 'hurt', 0.05, 'out'], [0.36, 'hurt', 0], [RGR_FA.k1 + 0.24, 'kA', 0.36, 'in'], [0.96, 'kA', 0], [RGR_FA.k2 + 0.3, 'kB', 0.36, 'in'], [1.9, 'kB', 0], [2.5, 'kC', 0.6], [2.8, 'kC', 0], [3.4, 'kD', 0.6], [RGR_FA.len, 'kD', 0]], cues: [
  [0.72, (V, v, t) => { Sfx.play('rgrStep', 0, { g: 1.2 }); a6Toss(v.x, v.y + 2, t, 14, RGR_GRS, { sp: 120, fan: 150, w: 34, y: v.y + 3, floor: v.y + 5, len: 4, seed: 21 }); }], [1.34, (V, v, t) => { Sfx.play('rgrDrop', 0); for (const d of [-1, 1]) a6Toss(v.x + 60 * d, v.y + 2, t, 14, RGR_GRS, { sp: 130, fan: 130, w: 60, y: v.y + 3, floor: v.y + 5, len: 4, seed: 23 + d }); if (!rgrCalm()) { V.shakeT0 = t; V.shakeA = 4; } }], [2.7, () => Sfx.play('rgrLast', 0)]] };
// ================================================================ THE CAMERA
ART.ringer.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || !S.m || S.m === 'lost') return null; const u = a.actor, s = t - a.t0; if (S.m === 'sky') { const k = rgrS(1.6, 2.6, s) * (1 - rgrS(S.TF + 1.5, S.TF + 2.5, s)); return k <= 0 ? null : { z: lerp(c.z, 1, k), x: lerp(c.x, AW / 2, k), y: lerp(c.y, AH / 2, k) }; }
  if (S.m === 'under') return sfkFrame(V, a, t, c, S.g.x - 150, S.g.x + 250, { z: 1.45, y: S.g.y + 24, up: 108, ease: 3, from: 0.3, stay: 0.8 }); if (S.m === 'beam') return sfkFrame(V, a, t, c, S.g.x - 100, Math.min(AW, S.st + 74), { z: 1.6, y: S.g.y + 20, up: 70, ease: 4.5, from: 0.3, stay: 0.6 });
  const k = rgrS(0.1, 0.9, s) * (a.done ? 1 - rgrS(0.5, 1.2, t - a.lastL) : 1); return k <= 0 || rgrCalm() ? null : { z: lerp(c.z, 1.02, k), x: lerp(c.x, AW / 2, k), y: lerp(c.y, 178, k) };
};
// ================================================================ WHAT GOES WITH IT
const rgrStepsAt = (X, L, av) => L.forEach((T, i) => X.at('st' + i, X.T0 + T, T1 => { X.play('rgrStep', T1); const x = av.x, y = av.y; a6Toss(x + 4, y + 2, T1, 7, RGR_GRS, { sp: 90, fan: 110, w: 16, y: y + 3, floor: y + 5, len: 3, seed: 5 + i }); }));
// the wind off the end of it
const rgrWhoosh = (av, T0, T1, w = 7, back) => a5Streak(T0, T1, () => (back ? av.rgrE : av.rgrT), { T: ['#3c4c70', '#7c94b8', '#c8dcec', '#ffffff', '#ffffff'], w, len: 0.16, hot: 0, y: 4.6e5 });
function rgrPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, { T0, play, at, shake, light, av } = X; if (!S || !S.m || !av) return; const u = a.actor, Bl = a.blows, hot = (x, y, r, T, k = 0.4) => light(x, y, r, T, k, 0.3, [255, 206, 120]);
  // a beat from under one of them: x0 y0 the middle of its mouth, w0 how wide
  const beat = (i, x0, y0, w0, A, T, f, fly) => {
    X.pre(i, 0.36, 'f', (b, T1) => { play('rgrBeat', T1, { f, g: A }); const v0 = X.tv(b); sfkStand(T1, 0.36, 4.7e5, (q, s) => { const v = v0 || X.tv(b); if (v && fly) rgrFly(q, x0, y0, v.u.x + 8, v.u.y - 22, clamp(s / 0.36, 0, 1), A, T, 11 + i * 7); else if (v) rgrFall(q, clamp(v.u.x, x0 - w0 * 0.5, x0 + w0 * 0.5), y0, w0 * 0.62, v.u.x, v.u.y - 2, clamp(s / 0.36, 0, 1), A, T, 11 + i * 7); }); });
    X.hit(i, (b, x, y, no, v) => { const n = i === Bl.length - 1; play(no ? 'rgrMiss' : 'rgrHitS', b.L, { g: 0.7 + 0.4 * A, f }); shake(b.L, no ? 2 : 2.6 + 4.4 * A, 0.24); rgrPress(v.u.x, v.u.y + 2, b.L - 0.02, 26 + 14 * A, 3 + i, no ? 0.6 : 1); rgrLay(b.L - 0.02, v.u.x, 900, 0.9 * A, 0.12); if (no) return; hot(x, y, 80 + 30 * A, b.L, 0.3 + 0.2 * A); for (const d of [-1, 1]) a6Toss(v.u.x + 10 * d, v.u.y + 2, b.L, Math.round(6 + 9 * A), RGR_GRS, { sp: 170 * (0.6 + 0.5 * A), a: d < 0 ? -146 : -34, fan: 60, w: 18, y: v.u.y + 4, floor: v.u.y + 6, len: 5, seed: 13 + i * 2 + d }); });
  };
  if (S.m === 'one') {
    const [cx, cy] = rgrHome(u), TS = T0 + S.TS; rgrStepsAt(X, [0.5], av); at('c', T0 + 0.7, T => play('rgrCreak', T, { L: 0.5 })); at('w', TS - 0.2, T => { play('rgrSwing', T); rgrWhoosh(av, TS - 0.12, TS); });
    at('g', TS, T => { play('rgrGong', T, { f: 92 }); rgrSpark(S.hx, S.hy, T, 1); shake(T, 7, 0.3); hot(S.hx, S.hy, 150, T, 0.55); rgrLay(T, cx, 700, 0.8, 0.1); }); at('l', TS + 0.27, T => { play('rgrStep', T, { g: 1.3 }); a6Toss(av.x, av.y + 2, T, 12, RGR_GRS, { sp: 130, fan: 140, w: 40, y: av.y + 3, floor: av.y + 5, len: 4, seed: 9 }); });
    Bl.forEach((b, i) => beat(i, cx, cy + 6, 135, [1, 0.82, 0.68, 0.56, 0.46][b.def.rgrI] || 0.5, i > 1 ? RGR_OLD : RGR_HOT, 92)); return;
  }
  if (S.m === 'two') {
    rgrStepsAt(X, [0.44, 0.64, 0.84, S.T[3] + 0.6, S.T[3] + 0.8], av); at('c', T0 + 0.86, T => play('rgrCreak', T, { L: 0.36 })); [[S.S1, S.h1, 73.4, 1, 'low'], [S.S2, S.h2, 185, 0.72, 'high']].forEach(([T1, [hx, hy], f, k, n], j) => { at('w' + j, T0 + T1 - 0.2, T => { play('rgrSwing', T, { k: j ? 1.3 : 1 }); rgrWhoosh(av, T0 + T1 - (j ? 0.16 : 0.12), T0 + T1, 7, j); }); at('g' + j, T0 + T1, T => { play('rgrGong', T, { f, g: j ? 0.8 : 1 }); rgrSpark(hx, hy, T, k, 7 * j, j ? -1 : 1); shake(T, j ? 4 : 7, 0.28); hot(hx, hy, j ? 90 : 140, T, 0.5); if (!j) rgrLay(T, hx - 100, 700, 0.7, 0.1); }); });
    Bl.forEach((b, i) => { const w = b.def.rgrW, [hx, hy] = w ? S.h1 : S.h2, B = RGR_BELL[w ? 'low' : 'high']; beat(i, hx - B.hx, hy - B.hy + 5, 104 * B.z, w ? 0.95 : 0.6, w ? RGR_HOT : ['#8c6820', '#dcb84c', '#fcec9c', '#ffffe0', '#ffffff'], w ? 73.4 : 185, !w); }); return;
  }
  if (S.m === 'under') {
    const g = S.g, TS = T0 + S.TS, Z = S.T[S.n - 1], B = RGR_BELL; rgrStepsAt(X, [0.36, 0.54, 0.72, 0.9, Z + 0.6, Z + 0.8, Z + 1.0], av); at('c', T0 + 1.0, T => play('rgrCreak', T, { L: 0.34 })); at('w', TS - 0.18, T => { play('rgrSwing', T); rgrWhoosh(av, TS - 0.11, TS); });
    at('g', TS, T => {
      play('rgrGong', T, { f: 110, dull: true }); rgrSpark(S.hx, S.hy, T, 0.9, 3); shake(T, 6, 0.28); hot(S.hx, S.hy, 120, T, 0.5); rgrPress(g.x, g.y + 4, T, 96, 31, 1.6); rgrLay(T, g.x, 900, 0.9, 0.2); const H = [[S.TS, 1.05]].concat(S.T.map((q, i) => [q - 0.3, 0.92 - 0.13 * i])), L = Z - S.TS + 1.2, wave = s => { const q = s + S.TS, off = 1 - rgrS(Z + 0.15, Z + 0.9, q); rgrWave(q, H.map(([a0, b0]) => [a0, b0 * (0.35 + 0.65 * off)]), { z: 1, low: 1.02 * off, heat: clamp(0.3 + Math.exp(-s * 2), 0, 1) * off, tau: 0.8 }); const l = H.reduce((m, e) => (q >= e[0] ? e[0] : m), S.TS); return rgrCalm() ? 0 : 2.2 * Math.exp(-(q - l) * 6) * Math.sin(q * 90); };
      // the far side of it, and what light there is in there; and the near side
      sfkStand(T, L, g.y - 0.6, (q, s) => { const j = wave(s), M = rgrShow('back', 0, 0.56 * rgrS(0, 0.12, s) * (1 - rgrS(L - 1.0, L - 0.4, s))), cx = g.x + j, cy = g.y + 8; q.drawImage(M.c, Math.round(cx) - M.W0, Math.round(cy) - M.up); }); sfkStand(T, L, g.y + 0.6, (q, s) => { const j = wave(s), M = rgrShow('front'), cx = g.x + j, cy = g.y + 8; q.drawImage(M.c, Math.round(cx) - M.W0, Math.round(cy) - M.up); rgrShiver(q, 'front', cx, cy, s, 0.2 + 0.7 * Math.abs(j) / 2.2, s); });
    });
    Bl.forEach((b, i) => {
      const A = [1, 0.86, 0.7, 0.6][i] || 0.6; X.pre(i, 0.3, 'f', (bb, T) => { play('rgrBeat', T, { f: 110, g: A, dull: true }); sfkStand(T, 0.3, g.y + 0.4, (q, s) => { const k = clamp(s / 0.3, 0, 1), z = Math.pow(k, 1.7), w = lerp(88, 22, z), h = lerp(120, 34, z); for (const d of [-1, 1]) { const P = []; for (let j = 0; j <= 10; j++) { const e = j / 10; P.push([g.x + d * w * Math.cos((e - 0.5) * 1.9), g.y - 24 - h * (e - 0.5), (3 + 7 * k) * Math.sin(Math.PI * clamp(0.06 + 0.88 * e, 0, 1)) * (0.6 + 0.4 * A)]); } hrBlade(q, P, i > 1 ? RGR_OLD : RGR_HOT, 0.08 + 0.2 * (1 - A), 17 + i * 5 + d, { side: d }); } }); });
      X.hit(i, (e, x, y, no) => { play(no ? 'rgrMiss' : 'rgrHitS', b.L, { g: 0.8 + 0.35 * A, f: 110 }); shake(b.L, no ? 2.4 : 3.4 + 4 * A, 0.28); hot(g.x, g.y - 24, 110, b.L, 0.5); rgrPress(g.x, g.y + 3, b.L, 34, 41 + i); });
    }); return;
  }
  if (S.m === 'beam') {
    const go = T0 + S.go, T1 = T0 + S.T[0], g = S.g; rgrStepsAt(X, [0.4, 0.56, 0.72, 0.88, 1.04, S.T[0] + 0.8, S.T[0] + 1.0, S.T[0] + 1.18], av); at('r', T0 + 0.1, T => play('rgrRope', T)); at('c', T0 + 1.08, T => play('rgrCreak', T, { L: 0.3 + S.go - 1.36 })); X.pre(0, 0.2, 'w', (b, T) => { play('rgrSwing', T, { k: 0.8, g: 1.2 }); rgrWhoosh(av, go, T1, 9); });
    X.pre(0, 0.15, 'd', (b, T) => { a6Toss(av.x + 30, av.y + 3, T, 16, RGR_GRS, { sp: 200, a: -28, fan: 50, w: 20, y: av.y + 4, floor: av.y + 6, len: 5, seed: 51 }); shake(T, 2, 0.12); });
    X.hit(0, (b, x, y, no) => { play(no ? 'rgrMiss' : 'rgrRam', b.L); shake(b.L, no ? 3 : 10, 0.34); if (no) return; hot(x, y, 110, b.L, 0.5); a6Toss(x + 6, y, b.L, 26, RGR_WOOD, { a: 180, fan: 170, sp: 280, w: 6, h: 14, g: 460, len: 5, life: 0.8, seed: 53 }); rgrLay(b.L, g.x, 1100, 1.1, 0.1); for (const d of [-1, 1]) a6Toss(g.x - 6, g.y + 3, b.L, 12, RGR_GRS, { sp: 240, a: d < 0 ? 196 : -20, fan: 40, w: 20, y: g.y + 4, floor: g.y + 6, len: 6, seed: 55 + d }); }); return;
  }
  if (S.m === 'lost') { for (const [k, z, w] of [['k', 0.62, 1], ['k2', 1.26, 0.94]]) at(k, T0 + z, T => { const x = av.x - 26; play('rgrKnock', T, { k: w }); shake(T, 1.6, 0.12); rgrLay(T, x, 300, 0.5 * w, 0.1); rgrPress(x, u.y + 1, T, 26, 61, 0.5); }); return; }
  if (S.m === 'sky') rgrSkyPlay(V, a, X, S);
}
ART.ringer.actFx = rgrPlay;
// a beat, when it's got down as far as the grass: the edge of the light, from one side of the picture to the other
function rgrEdge(q, s, A, T, sd) {
  const u = s / 0.2, f = clamp((s - 0.2) / 0.18, 0, 1), y = 168 + 122 * Math.pow(u, 1.5), k = clamp((y - 160) / 150, 0, 1.3), at = x => { const c = (x - 320) / 334; return y + 46 * k * (1 - c * c) - 30 * k; };
  for (const [lag, w, d] of [[24, 0.4, 0.46], [0, 1, 0]]) { const P = []; for (let i = 0; i <= 34; i++) { const x = -14 + 668 * i / 34; P.push([x, at(x) - lag * k, (5 + 19 * k * (0.5 + 0.5 * A)) * w * (0.55 + 0.45 * Math.sin(Math.PI * i / 34)) * (0.84 + 0.32 * hash2(i, 3, sd))]); } hrBlade(q, P, T, clamp(d + 0.04 + f + 0.2 * (1 - A), 0, 1), sd + lag, { side: 1, bits: 34 }); }
  // and what's behind it, still coming down
  for (let i = 0; i < 74; i++) { const h = m => hash2(i, m, sd + 41), x = 640 * (i + h(1)) / 74, l = (16 + 74 * h(2) * h(2)) * k * (0.5 + 0.6 * A) * (1 - f), y0 = at(x) - 7 * k; for (let j = 0; j < l; j++) { if (hash2(j >> 2, i, sd) < 0.12 + 0.8 * j / l) continue; q.fillStyle = j < l * 0.2 ? T[4] : j < l * 0.5 ? T[3] : j < l * 0.75 ? T[2] : T[1]; q.fillRect(Math.round(x), Math.round(y0 - j), 1, 1); } }
}
function rgrSkyPlay(V, a, X, S) {
  const { T0, play, at, shake, light, av } = X, u = a.actor, Bl = a.blows, TS = T0 + S.TS, TF = T0 + S.TF, R = S.R0, H0 = Bl.length / 6; rgrStepsAt(X, [0.46, 0.72, 0.98, 1.24, 1.5, 1.76], av);
  [[S.s1, 0.8, 1], [S.s2, 1.1, 1.6]].forEach(([T1, g, A], i) => { at('c' + i, T0 + T1 - 0.7, T => play('rgrCreak', T, { L: 0.5 })); at('w' + i, T0 + T1 - 0.22, T => { play('rgrSwing', T, { k: 0.9 - 0.1 * i, g }); rgrWhoosh(av, T0 + T1 - 0.18, T0 + T1 + 0.04, 6 + 2 * i); }); at('g' + i, T0 + T1 - 0.02, T => { rgrLay(T, 620, 900, A * 0.8, 0.05); shake(T, 1.6 + i, 0.16); }); });
  at('b', T0 + 3.8, T => play('rgrCreak', T, { L: 1.3, g: 1.5 })); at('w', TS - 0.24, T => { play('rgrSwing', T, { k: 0.66, g: 1.6 }); rgrWhoosh(av, TS - 0.15, TS, 11); });
  at('G', TS, T => { play('rgrSkyS', T); rgrSpark(S.hx, S.hy, T, 1.5, 5); shake(T, 12, 0.6); light(S.hx, S.hy, 170, T, 0.3, 0.4, [255, 214, 140]); rgrLay(T + 0.1, 640, 1000, 2.2, 0.5); });
  // everything shakes, from the top to the bottom
  S.T.forEach((Tj, i) => { const T1 = T0 + Tj, A = rgrPow(i); at('d' + i, T1 - RGR_BT_DN, T => { play('rgrDown', T, { g: A, i }); rgrLay(T + 0.36, 320, 5000, 1.9 * A, 0.16); if (!rgrCalm()) a6Pic(T, 0.72, 'all', (C, s) => { const y0 = lerp(-20, 400, s / 0.55), k = 7 * A; a6Rows(C, y => { const q = (y0 - y) / 24; return q < -0.4 || q > 3.2 ? 0 : k * Math.exp(-q * 0.9) * clamp((q + 0.4) * 2.5, 0, 1) * Math.sin(q * 7); }, { h: 2 }); }); }); });
  Bl.forEach((b, i) => {
    const D = b.def, e = D.rgrEnd, j = D.rgrI, A = e ? 1.3 : rgrPow(j); if (!e && i === Math.round(j * H0)) X.pre(i, 0.2, 'f', (bb, T) => { sfkStand(T, 0.38, 4.7e5, (q, s) => rgrEdge(q, s, A, j > 2 ? RGR_OLD : RGR_HOT, 71 + j * 5)); for (let z = 0; z < 7; z++) a6Toss(40 + 92 * z, 262 + 30 * hash2(z, j, 7), T + 0.17, Math.round(4 + 7 * A), RGR_GRS, { sp: 120 + 90 * A, fan: 110, w: 90, h: 50, g: 420, len: 5, life: 0.6, floor: 340, seed: 200 + j * 9 + z }); });
    X.hit(i, (bb, x, y, no, v) => { const first = i === Math.round(i / H0) * H0; if (e) return; if (first || H0 < 1) { play('rgrHitS', b.L, { g: 0.6 + 0.4 * A, f: 65 }); shake(b.L, 2 + 5 * A, 0.3); } rgrPress(v.u.x, v.u.y + 2, b.L - 0.02, 30 + 16 * A, 81 + i, no ? 0.6 : 1.1); if (!no) light(x, y, 70, b.L, 0.3, 0.2, [255, 214, 140]); });
  });
  at('q', T0 + S.sw, T => play('rgrBackS', T, { L: S.TF - S.sw })); at('q2', TF - 0.7, T => { play('rgrComing', T, { L: 0.7 }); rgrLay(T + 0.1, 700, 900, 2.6, 0.9); for (let i = 0; i < 6; i++) a6Toss(AW + 10, 230 + 20 * i, T + 0.08 * i, 9, RGR_GRS, { sp: 340, a: 184, fan: 26, w: 30, h: 30, g: 40, len: 6, life: 1.0, seed: 90 + i }); });
  at('W', TF - 0.76, T => sfkStand(T, 1.7, FIGHT_Y + RGR_TOP[1] + 11, (q, s, t) => rgrWall(q, S, t - T0)));
  at('E', TF, T => {
    play('rgrLip', T); shake(T, 15, 0.7); light(R.cx, R.cy - 20, 300, T, 0.6, 0.4, [255, 220, 150]); for (let i = 0; i < 9; i++) { const x = 420 - 46 * i, y = 262 + 40 * Math.sin((i + 1) / 10 * Math.PI) + 12 * (i % 2); a6Toss(x, y, T - 0.05 + 0.03 * i, 16, i % 3 ? RGR_GRS : ['#1c1624', '#3c2c30', '#6c5040', '#a88058', '#e8cc90'], { sp: 330, a: 210, fan: 80, w: 40, h: 8, g: 520, len: 7, life: 0.9, floor: y + 40, seed: 100 + i }); }
    // the line of it through the grass, right to left, and everybody's in it
    sfkStand(T - 0.02, 0.6, 4.65e5, (q, s) => { const o = clamp(s / 0.16, 0, 1), f = clamp((s - 0.14) / 0.46, 0, 1), P = []; for (let i = 0; i <= 30; i++) { const z = i / 30; if (z > o) break; const x = lerp(470, 60, z); P.push([x - 40 * s, 250 + 78 * Math.sin(Math.PI * clamp((470 - x) / 440, 0, 1)) - 30 * s, 26 * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.92 * z, 0, 1)), 0.7)]); } if (P.length > 2) hrBlade(q, P, RGR_HOT, 0.04 + f, 121, { side: 1, bits: 22 }); });
    for (const h of R.H) { rgrPress(h.x, h.y + 3, T, 40, 131 + h.id, 1.2); }
  });
  at('y', TF + 0.9, T => play('rgrRest', T)); at('k', TF + 1.5, T => play('rgrLark', T));
}
// ================================================================ WHAT IT SOUNDS LIKE: old bronze, wood, rope, and the air after it
Object.assign(SOUNDS, {
  // two of every note, not quite the same: that's what makes a bell go round and round
  rgrGong(S, t, o = {}) { const f = o.f || 92, g = o.g || 1, L = f > 150 ? 2.6 : 4.2, d = o.dull; S.thump(t, { f0: f * 2.2, f1: f * 0.5, dur: 0.32, gain: 1.0 * g }); S.noise(t, 0.09, { filter: 'bandpass', f0: d ? 700 : 1500, f1: 420, q: 0.8, gain: 0.6 * g, attack: 0.001 }); for (const [m, a, l] of [[1, 0.3, 1], [2.02, 0.2, 0.8], [2.76, 0.12, 0.6], [4.1, d ? 0.02 : 0.07, 0.42], [5.43, d ? 0.01 : 0.05, 0.3]]) { S.tone(t, L * l, { type: 'sine', f0: f * m, f1: f * m * 0.998, gain: a * g, attack: 0.003 }); S.tone(t, L * l, { type: 'sine', f0: f * m + 1.9, f1: f * m + 1.9, gain: a * 0.8 * g, attack: 0.003 }); } },
  rgrBeat(S, t, o = {}) { const f = o.f || 92, g = o.g || 1; S.noise(t, 0.36, { filter: 'lowpass', f0: 160, f1: 900 * (f > 150 ? 1.6 : 1), q: 0.8, gain: 0.5 * g, attack: 0.32 }); S.tone(t, 0.5, { type: 'sine', f0: f, f1: f, gain: 0.3 * g, attack: 0.3 }); S.tone(t, 0.42, { type: 'triangle', f0: f * 2.02, f1: f * 2.02, gain: 0.12 * g, attack: 0.3 }); },
  rgrHitS(S, t, o = {}) { const g = o.g || 1, f = o.f || 92; S.thump(t, { f0: 150, f1: 34, dur: 0.26, gain: 0.95 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1700, f1: 200, q: 0.7, gain: 0.55 * g, attack: 0.002 }); S.tone(t, 0.9, { type: 'sine', f0: f * 2.02, f1: f * 2, gain: 0.16 * g, attack: 0.003 }); S.tone(t, 0.7, { type: 'sine', f0: f * 2.76, f1: f * 2.75, gain: 0.08 * g, attack: 0.003 }); S.debris(t + 0.02, 16, 0.3, 1400, 4600, 0.05 * g); },
  rgrMiss(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 1300, f1: 260, q: 0.8, gain: 0.3, peak: 0.3 }); },
  rgrCreak(S, t, o = {}) { const L = o.L || 0.5, g = o.g || 1; S.scrape(t, { dur: L, f0: 190, f1: 330, gain: 1.2 * g, flutter: 26, peak: 0.8 }); S.scrape(t + L * 0.3, { dur: L * 0.6, f0: 520, f1: 700, gain: 0.45 * g, flutter: 14, peak: 0.7 }); },
  rgrRope(S, t) { S.scrape(t, { dur: 0.34, f0: 700, f1: 420, gain: 0.16, flutter: 30, peak: 0.3 }); S.thump(t + 0.2, { f0: 160, f1: 80, dur: 0.12, gain: 0.34 }); },
  rgrSwing(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.28, f0: 160 * k, fp: 900 * k, f1: 200 * k, q: 0.7, gain: 0.6 * g, peak: 0.7 }); S.noise(t, 0.24, { filter: 'lowpass', f0: 300 * k, f1: 110, q: 0.8, gain: 0.5 * g, attack: 0.16 }); },
  rgrStep(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 92, f1: 40, dur: 0.14, gain: 0.5 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 2100, f1: 900, q: 0.7, gain: 0.13 * g, attack: 0.02 }); },
  rgrRam(S, t) { S.thump(t, { f0: 170, f1: 34, dur: 0.34, gain: 1.2 }); S.burst(t, { dur: 0.03, f: 620, q: 1.4, gain: 0.8 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 2200, f1: 260, q: 0.6, gain: 0.7, attack: 0.001 }); S.debris(t + 0.02, 26, 0.4, 700, 2600, 0.12); S.tone(t, 0.3, { type: 'triangle', f0: 196, f1: 150, gain: 0.26, attack: 0.002 }); },
  rgrKnock(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.02, f: 640 * k, q: 6, gain: 0.6 }); S.tone(t, 0.12, { type: 'triangle', f0: 310 * k, f1: 270 * k, gain: 0.2, attack: 0.002 }); },
  rgrTing(S, t) { S.burst(t, { dur: 0.016, f: 900, q: 4, gain: 0.3 }); for (const [m, a] of [[1, 0.1], [2.02, 0.06], [2.76, 0.03]]) { S.tone(t, 1.6, { type: 'sine', f0: 110 * m, f1: 110 * m, gain: a, attack: 0.004 }); S.tone(t, 1.6, { type: 'sine', f0: 110 * m + 2, f1: 110 * m + 2, gain: a * 0.8, attack: 0.004 }); } },
  rgrStopS(S, t) { S.burst(t, { dur: 0.05, f: 420, q: 2, gain: 0.8 }); S.tone(t, 0.16, { type: 'triangle', f0: 186, f1: 92, gain: 0.36, attack: 0.002 }); S.scrape(t, { dur: 0.3, f0: 1600, f1: 300, gain: 0.24, flutter: 50, peak: 0.08 }); S.debris(t + 0.05, 46, 0.8, 1200, 5200, 0.1); },
  rgrDrop(S, t) { S.thump(t, { f0: 120, f1: 36, dur: 0.3, gain: 0.9 }); S.burst(t, { dur: 0.03, f: 380, q: 2, gain: 0.5 }); S.burst(t + 0.13, { dur: 0.025, f: 450, q: 2, gain: 0.28 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 200, q: 0.6, gain: 0.3, attack: 0.01 }); },
  rgrLast(S, t) { for (const [m, a] of [[1, 0.12], [2.02, 0.05]]) { S.tone(t, 2.2, { type: 'sine', f0: 92 * m, f1: 91 * m, gain: a, attack: 0.4 }); S.tone(t, 2.2, { type: 'sine', f0: 92 * m + 1.4, f1: 91 * m + 1.4, gain: a * 0.8, attack: 0.4 }); } },
  rgrSkyS(S, t) { for (const [d, a, k] of [[0, 1, 1], [0.05, 0.8, 0.7]]) S.thump(t + d, { f0: 130 * k, f1: 20, dur: 0.9, gain: 1.25 * a }); S.noise(t, 0.12, { filter: 'bandpass', f0: 2400, f1: 700, q: 0.7, gain: 0.8, attack: 0.001 }); S.noise(t + 0.02, 1.6, { filter: 'lowpass', f0: 2600, f1: 120, q: 0.6, gain: 0.6, attack: 0.01 }); for (const [m, a, l] of [[1, 0.3, 6], [1.5, 0.12, 5], [2.02, 0.2, 4.6], [2.76, 0.13, 3.6], [4.1, 0.08, 2.4], [5.43, 0.06, 1.8], [8.2, 0.03, 1.1]]) { S.tone(t, l, { type: 'sine', f0: 55 * m, f1: 54.8 * m, gain: a, attack: 0.004 }); S.tone(t, l, { type: 'sine', f0: 55 * m + 1.3, f1: 54.8 * m + 1.3, gain: a * 0.85, attack: 0.004 }); } },
  rgrDown(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.46, { filter: 'lowpass', f0: 2600, f1: 140, q: 0.8, gain: 0.55 * g, attack: 0.36 }); S.tone(t, 0.46, { type: 'sine', f0: 110, f1: 55, gain: 0.34 * g, attack: 0.34 }); S.tone(t + 0.42, 1.0, { type: 'sine', f0: 55, f1: 55, gain: 0.4 * g, attack: 0.01 }); S.tone(t + 0.42, 0.9, { type: 'sine', f0: 111, f1: 110, gain: 0.2 * g, attack: 0.01 }); },
  rgrBackS(S, t, o = {}) { const L = o.L || 2; S.tone(t, L, { type: 'sine', f0: 41, f1: 55, gain: 0.26, attack: L * 0.8 }); S.tone(t, L, { type: 'sine', f0: 42.4, f1: 56.4, gain: 0.22, attack: L * 0.8 }); for (let i = 0; i < 4; i++) S.tone(t + 0.2 + i * 0.19, 0.08, { type: 'sine', f0: 3100 + 300 * (i % 2), f1: 3500, gain: 0.018, attack: 0.02 }); },
  rgrComing(S, t, o = {}) { const L = o.L || 0.7; S.noise(t, L + 0.04, { filter: 'lowpass', f0: 90, f1: 1900, q: 0.8, gain: 1.0, attack: L * 0.96 }); S.scrape(t, { dur: L, f0: 120, f1: 460, gain: 0.34, flutter: 16, peak: 0.95 }); },
  rgrLip(S, t) { for (const [d, a, k] of [[0, 1, 1], [0.04, 0.9, 0.7], [0.11, 0.7, 1.2]]) S.thump(t + d, { f0: 126 * k, f1: 17, dur: 1.1, gain: 1.3 * a }); S.noise(t, 0.08, { filter: 'highpass', f0: 1400, f1: 800, q: 0.5, gain: 0.7, attack: 0.001 }); S.noise(t + 0.02, 1.5, { filter: 'lowpass', f0: 2000, f1: 80, q: 0.7, gain: 0.95, attack: 0.004 }); S.debris(t + 0.05, 50, 1.1, 700, 4200, 0.12); for (const [m, a, l] of [[1, 0.36, 5], [2.02, 0.22, 4], [2.76, 0.14, 3], [4.1, 0.07, 2]]) { S.tone(t, l, { type: 'sine', f0: 49 * m, f1: 48.8 * m, gain: a, attack: 0.004 }); S.tone(t, l, { type: 'sine', f0: 49 * m + 1.1, f1: 48.8 * m + 1.1, gain: a * 0.85, attack: 0.004 }); } },
  rgrRest(S, t) { S.thump(t, { f0: 130, f1: 70, dur: 0.14, gain: 0.4 }); S.scrape(t, { dur: 0.3, f0: 500, f1: 360, gain: 0.1, flutter: 24, peak: 0.3 }); },
  rgrLark(S, t) { [2637, 3136, 2793, 3322, 2960, 3136, 2489].forEach((f, i) => S.tone(t + i * 0.105, 0.09, { type: 'sine', f0: f * 0.93, f1: f * 0.98, gain: 0.13, attack: 0.015 })); },
});
