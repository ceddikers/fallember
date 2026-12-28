'use strict';
// THE WAKE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects and sounds. Names of its own start with wke.
//
//   wkeWork, wkeN8        a noise that tiles, painted a bit at a time before anything needs it. All the water here is made out of it, column by column, thirty times a second
//   wkeWall               one column of a wall of sea: white along the top, green under that, black at the bottom, and all of it going up
//   wkeCurt               one column of what goes up where two walls meet
//   wkeTrench             the sea open behind her: the far wall, the floor, the near wall, and how they shut
//   wkeCrest              one of her own waves, catching up with her
//   wkeDeep               SHUT: looking down the middle of it to where the sun is
const WKE_PL = ['#010509', '#031018', '#062430', '#0c4450', '#1c6c70', '#40a090', '#90d8b4', '#ecfce0', '#ffffff'], WKE_W5 = ['#0a3440', '#2c8088', '#90d0bc', '#ecfce4', '#ffffff'], WKE_T5 = ['#1c7078', '#60b4a4', '#b8e8cc', '#fff4d8', '#ffffff'];
const wkeA = (L, a) => new Uint32Array(L.map((c, i) => ((PK(c) & 0xffffff) | Math.round(255 * (i > 6 ? Math.max(a, 0.97) : a)) << 24) >>> 0)), WKE_C1 = wkeA(WKE_PL, 1), WKE_C8 = wkeA(WKE_PL, 0.86);
const WKE_BY = new Uint8Array(16); for (let i = 0; i < 16; i++) WKE_BY[i] = Math.floor(bayer(i & 3, i >> 2) * 15.7);
const wkeCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced', WKE_J = { N: null, g: null, B: {} };
// ---------------------------------------------------------------- the noise: 256 by 256, and it joins up with itself on every side
function* wkeNoiseG() {
  const N = new Uint8Array(65536), F = new Float32Array(65536), O = [[8, 0.5], [16, 0.28], [32, 0.15], [64, 0.07]]; let lo = 9, hi = 0;
  for (const [n, a] of O) { const G = new Float32Array(n * n); for (let i = 0; i < G.length; i++) G[i] = hash2(i % n, Math.floor(i / n), 8800 + n); const st = 256 / n; for (let y = 0; y < 256; y++) { const fy = y / st, iy = Math.floor(fy), ky = smooth(fy - iy), r0 = iy * n, r1 = ((iy + 1) % n) * n; for (let x = 0; x < 256; x++) { const fx = x / st, ix = Math.floor(fx), kx = smooth(fx - ix), x1 = (ix + 1) % n; F[y << 8 | x] += a * lerp(lerp(G[r0 + ix], G[r0 + x1], kx), lerp(G[r1 + ix], G[r1 + x1], kx), ky); } if (!(y & 31)) yield; } }
  for (let i = 0; i < 65536; i++) { if (F[i] < lo) lo = F[i]; if (F[i] > hi) hi = F[i]; } yield; for (let i = 0; i < 65536; i++) { const k = (F[i] - lo) / (hi - lo); N[i] = Math.round(255 * clamp(0.5 + (k - 0.5) * 1.35, 0, 1)); } return N;
}
function wkeWork(all) { if (WKE_J.N && WKE_FR.L.length >= WKE_FR.n) return; const t0 = performance.now(); while (all || performance.now() - t0 < 2.4) { if (!WKE_J.N) { const g = WKE_J.g || (WKE_J.g = wkeNoiseG()), r = g.next(); if (r.done) WKE_J.N = r.value; } else if (WKE_FR.L.length < WKE_FR.n) { wkeFrontShoot(WKE_FR.L.length); if (!all) return; } else return; } }
const wkeN8 = () => { if (!WKE_J.N) { const g = WKE_J.g || (WKE_J.g = wkeNoiseG()); let r; do r = g.next(); while (!r.done); WKE_J.N = r.value; } return WKE_J.N; };
// a picture to paint into, kept from one frame to the next. B.at: when it was last painted, so nothing's painted more than thirty times a second
function wkeBuf(id, w, h) { let B = WKE_J.B[id]; if (!B || B.w !== w || B.h !== h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); B = WKE_J.B[id] = { c, g, im, px: new Uint32Array(im.data.buffer), w, h, at: -9, F: null }; } return B; }
const wkeStale = (B, key, t) => { const q = Math.floor(t * 30 + 1e-4); if (B.key === key && B.q === q) return false; B.key = key; B.q = q; return true; };
const wkePut = B => B.g.putImageData(B.im, 0, 0);
// ---------------------------------------------------------------- one column of a wall. X: which one, in the buffer. top, foot: buffer lines. u: where along the wall it is. fl: how far up the water's got. sun: how much light's in it. lip: how thick the white along the top is. r: 0-1, how rough the top is
const WKE_LP = new Float32Array(64); for (let i = 0; i < 64; i++) WKE_LP[i] = Math.exp(-i / 11);
function wkeWall(B, N, X, top, foot, u, fl, sun, lip, C, rag = 0) {
  const y0 = Math.floor(top), H = foot - top, y1 = Math.min(B.h, Math.floor(foot)); if (H < 1.5 || y0 >= B.h || X < 0 || X >= B.w) return; const px = B.px, W = B.w, ui = Math.floor(u), a1 = ui & 255, sc = 1 / H, vs = Math.min(1, 90 / H) * 1.2, white = lip * (0.4 + N[((ui * 3) & 255) | (fl * 2 & 255) << 8] / 160), f1 = Math.floor(fl), f2 = Math.floor(fl * 1.7), ls = Math.min(1, H / 34);
  for (let y = Math.max(0, y0); y < y1; y++) {
    const d = y - y0; if (rag && y1 - y < rag && (y1 - y) * 255 < rag * N[((y * 3) & 255) << 8 | ((ui * 4) & 255)]) continue; const v = d * sc, e = Math.floor(d * vs), n1 = N[((e + f1) & 255) << 8 | ((a1 * 3 + (e >> 1)) & 255)], n2 = N[((e * 2 + f2) & 255) << 8 | ((a1 * 7 + e) & 255)];
    let q = d < white ? 122 : 14 + n1 * 0.17 + (n2 - 128) * 0.1 + (d < 64 ? WKE_LP[d] : 0) * 72 * sun * ls + (1 - v) * 22 * sun - 19 * v + (n2 > 176 ? (n2 - 176) * 0.55 * (1.1 - v) * (0.4 + sun) : 0); if (!rag && y1 - y < 5) q += 62 * (1 - (y1 - y) / 5) * n1 / 150; q += WKE_BY[(y & 3) << 2 | (X & 3)]; px[y * W + X] = C[q < 0 ? 0 : q > 143 ? 8 : q >> 4 > 8 ? 8 : q >> 4];
  }
}
// ---------------------------------------------------------------- the shape of white water, seen from the side: lumps of it, each round on top, no two the same size, with a light side and a dark side
// P.h: how high, 0 to 1. P.s: how light. o.gap: about how far apart they are, o.lo: the lowest there is
function wkeProf(sd, gap = 21, lo = 0.3) {
  const id = sd + ':' + gap + ':' + lo, K = WKE_J.P || (WKE_J.P = {}); if (K[id]) return K[id]; const n = 760, P = { h: new Float32Array(n), s: new Float32Array(n), z: new Float32Array(n), n }; for (let i = 0; i < n; i++) P.h[i] = lo * (0.8 + 0.4 * hash2(i >> 2, 1, sd + 8900));
  for (let x = -20, i = 0; x < n + 20; i++) { const h = k => hash2(i, k, sd + 8900), w = gap * (0.75 + 1.15 * h(1)), H = lo + (1 - lo) * Math.pow(h(2), 0.8) * (i % 3 === 1 ? 1 : 0.72), ln = (h(3) - 0.5) * 0.7; for (let X = Math.max(0, Math.ceil(x - w)); X < Math.min(n, x + w); X++) { const z = (X - x) / w, q = Math.pow(1 - z * z, 0.5) * H * (1 + ln * z * 0.5); if (q > P.h[X]) { P.h[X] = q; P.s[X] = 0.5 * z + 0.9 * (h(4) - 0.5); P.z[X] = z + 0.6 * (h(6) - 0.5); } } x += gap * (0.55 + 0.9 * h(5)); }
  return (K[id] = P);
}
const wkeRd = (A, n, x) => { const f = Math.floor(x), i = ((f % n) + n) % n; return lerp(A[i], A[(i + 1) % n], x - f); }, wkePr = (P, x) => wkeRd(P.h, P.n, x), wkePs = (P, x) => wkeRd(P.s, P.n, x), wkePz = (P, x) => P.z[((Math.floor(x) % P.n) + P.n) % P.n];
// ---------------------------------------------------------------- one column of what's thrown up where they meet. e: seconds since. h: how high this column gets. sh: how light it is (-1 to 1)
// It's white, and it's full of air: solid at the bottom, and the further up the more of it's come away from the rest. Every lump of it opens like a fan. z: which way it's leaning here (-1 to 1). It goes up, stops, and comes down in pieces, from the top
function wkeCurt(B, N, X, foot, h, u, e, C, dark = 0, sh = 0, z = 0, wh = 0) {
  if (X < 0 || X >= B.w || e > 1.1) return; const up = e < 0.1 ? 0.72 + 0.28 * Math.pow(Math.max(0, e) / 0.1, 0.7) : 1 - 0.2 * Math.pow((e - 0.1) / 0.6, 2), H = h * up * 1.12; if (H < 2) return; const k = clamp((e - 0.1) / 0.85, 0, 1), W = B.w, px = B.px, y0 = Math.floor(foot - H), a = Math.floor(u), fall = Math.floor(e < 0.16 ? e * 700 : 112 - 300 * (e - 0.16) * (0.5 + 1.3 * e)), ft = Math.min(B.h, foot + N[(a * 6 + 70) & 255] / 42 - 2), ln = z * 0.32, hot = wh && e < 0.2 ? 74 * Math.exp(-Math.max(0, e) / 0.045) : 0;
  for (let y = Math.max(0, y0); y < ft; y++) {
    const d = y - y0, v = d / H, U = u - ln * (H - d), n = N[((Math.floor(d * 0.8) + fall) & 255) << 8 | ((U * 3) & 255)], n2 = N[((Math.floor(d * 2.2) + fall * 2) & 255) << 8 | ((U * 9) & 255)], m = n * 0.62 + n2 * 0.38, tp = v < 0.6 ? (0.6 - v) / 0.6 : 0, cl = 236 * Math.pow(tp, 1.25) + 330 * k * (0.62 + 0.75 * (1 - v)) - 30 * (1 - tp); if (m < cl) continue;
    let q = 98 + sh * 14 + (n - 128) * 0.24 + (n2 - 128) * 0.2 + 16 * tp - 34 * v * v * (1 - 0.6 * k) - 34 * k - dark + hot; q += WKE_BY[(y & 3) << 2 | (X & 3)]; px[y * W + X] = C[q < 0 ? 0 : q >> 4 > 8 ? 8 : q >> 4];
  }
}
// one burst of it, by itself. x, y: where it comes up. T: when. w: how wide, h: how high, sd: which
function wkeBurst(x, y, T, w, h, sd, Y = y + 3) {
  const F0 = View.F, BW = Math.ceil(w) + 4, BH = Math.ceil(h * 1.2) + 10, P = wkeProf(60 + sd, 40, 0.6); sfkStand(T, 1.1, Y, (q, e, t) => { if (View.F !== F0) return; const N = wkeN8(), B = wkeBuf('bu' + sd, BW, BH); if (wkeStale(B, 'bu' + sd + T, t)) { B.px.fill(0); for (let X = 0; X < BW; X++) { const u = (X - BW / 2) / (BW / 2); if (Math.abs(u) < 1) wkeCurt(B, N, X, BH - 4, h * Math.min(1, Math.pow((e + 0.016) / 0.13, 0.7)) * Math.pow(1 - u * u, 0.6) * wkePr(P, X + 100), X + 40 * sd, e, WKE_C1, 0, wkePs(P, X + 100), wkePz(P, X + 100)); } wkePut(B); } q.imageSmoothingEnabled = false; q.drawImage(B.c, Math.round(x - BW / 2), Math.round(y - BH + 4)); });
}
// ---------------------------------------------------------------- the sea, open behind her
// everything about it at s seconds in. x: a column of the stage. Gives the two walls (their feet and how high) and, once it's shut there, how long ago
const WKE_LX = 210, WKE_TW = 0.25, WKE_ZIP = 1500;
function wkeAt(S, x, s, M) {
  wkeN8();
  const d = clamp((x - M.ax) / WKE_LX, 0, 1.12); M.d = d; if (d <= 0) { M.on = false; return M; } M.on = true; const w = Math.pow(d, 0.62) * M.op, hs = 158 * Math.pow(d, 1.12) * M.op * (1 + 0.045 * Math.sin(x / 34 + s * 2.1) + 0.02 * Math.sin(x / 13 - s * 4));
  for (let i = 0; i < 2; i++) { const T = M.T[i] + (M.X[i] - x) / WKE_ZIP, j = 0.014 * (WKE_J.N[(x * 0.9 + 50 * i) & 255 | 0x4000] / 128 - 1) * clamp(Math.abs(x - M.X[i]) / 40, 0, 1), e = s - T, yi = lerp(S.yc + (i ? 2 : -2), M.y[i], Math.pow(clamp(d / 0.3, 0, 1), 0.92)), k = Math.pow(clamp(1 + e / WKE_TW, 0, 1), 2.1); M.w[i] = smooth(clamp(1 + (e - j) / 0.085, 0, 1)); M.e[i] = e - j; M.f[i] = lerp(yi + (i ? 1 : -1) * (1 + 5 * Math.min(1, d * 9) + (i ? 32 : 30) * w), yi + (i ? 2 : -2), k); M.h[i] = (i ? hs * 0.2 + 5 * d : hs) * (1 + 0.34 * k) + (i ? hs * 0.95 * k : 0); M.h[i] *= 1 - 0.36 * M.w[i]; }
  return M;
}
// the bits and pieces a trench needs, once for each act
function wkeTrM(v, a, s) {
  const S = a.sf, M = S.M || (S.M = { e: [0, 0], w: [0, 0], f: [0, 0], h: [0, 0], y: [0, 0], X: [0, 0], T: [0, 0] }), of = i => { const b = a.blows.find(q => q.def.wkeW === i || q.def.wkeW === 2) || a.blows[0]; return b; };
  for (let i = 0; i < 2; i++) { const b = of(i), g = b && (b.tgt || b.sfkFor), u = g && (g.u || g); M.T[i] = b ? b.L - a.t0 : 9; M.X[i] = u ? u.x : 260; M.y[i] = S.k === 'past' ? (u ? u.y : S.yc) + 3 : u ? u.y + 3 : S.yc; if (S.k === 'side' && S.hw < 6) M.y[i] = S.yc + 3; }
  if (S.k === 'side' && S.hw >= 6 && M.y[0] > M.y[1]) M.y[0] = M.y[1] = (M.y[0] + M.y[1]) / 2; M.op = clamp((s - 0.35) / 0.5, 0, 1); M.ax = S.hx != null ? S.hx + 13 : v.x + 13; return M;
}
// anybody else out there is behind the far wall while it stands: none of them shows below its foot. foot(x): where that is, or null
function wkeCover(v, t, foot) { for (const o of View.vis) if (o !== v && o.u.side === 'enemy' && !o.u.down) { const y = foot(o.x); if (y != null) { o.clipY = y - 2; o.wkeCov = t; } } }
function wkeTrench(v, a, t0) {
  const S = a.sf, u = v.u, F0 = View.F, Z = Math.max(...S.T), life = Z + 1.35, now = t => t - t0, x1 = AW + 8, BW = 656, BH = 384, OY = -20, live = t => View.F === F0;
  const P0 = wkeProf(1, 17, 0.12), P1 = wkeProf(3 + (Math.floor(t0 * 7) & 7), 46, 0.66), P2 = wkeProf(12 + (Math.floor(t0 * 11) & 7), 42, 0.66), run = (q, t, part) => {
    if (!live(t)) return; const s = now(t), N = wkeN8(), M = wkeTrM(v, a, s), B = wkeBuf('tr' + part, BW, BH); if (part === 1) wkeCover(v, t, x => (wkeAt(S, x, s, M), M.on && M.h[0] > 26 && M.e[0] < 0 ? M.f[0] : null));
    if (wkeStale(B, 'tr' + part + t0, t)) {
      B.px.fill(0); const fl = s * 118, C = WKE_C8; for (let X = 0; X < BW; X++) {
        const x = X - 8; wkeAt(S, x, s, M); if (!M.on) continue; const eb = M.e[0], en = M.e[1], bub = wkePr(P0, x * 1.25 + s * 34) * (2 + 11 * M.d), sun = 0.35 + 0.85 * Math.exp(-(x - M.ax) / 170), uu = x * 0.5 + 6 * Math.sin(x / 40);
        if (part === 0 && eb < 0) wkeWall(B, N, X, M.f[0] - M.h[0] - bub - OY, M.f[0] - OY, uu, fl, sun + 0.9 * M.w[0], 2 + bub * 0.62 + 70 * M.w[0] * M.w[0], C);
        if (part === 1) {          // what's left on the boards in between, black, with light on it
          const y0 = eb < 0 ? M.f[0] : M.y[0] - 4, y1 = en < 0 ? M.f[1] : M.y[1] + 4, ee = Math.max(eb, en), wet = Math.min(eb, en) >= 0 ? clamp(1 - (ee - 0.2) / 0.8, 0, 1) : 1; if (wet <= 0) continue;
          for (let y = Math.floor(y0); y < y1; y++) { const Y = y - OY; if (Y < 0 || Y >= BH) continue; const n = N[((y * 5 + 40) & 255) << 8 | ((X * 0.9 + s * 70) & 255)], m = N[((y * 9) & 255) << 8 | ((X * 1.6 - s * 40) & 255)]; if (n > 255 * wet) continue; const g = y - y0, h = y1 - y; let q2 = 8 + n * 0.12 + (m > 168 ? (m - 168) * 0.6 : 0) + 42 * Math.exp(-g / 3) + 34 * Math.exp(-h / 3) + 40 * Math.exp(-(x - M.ax) / 24); if (eb > 0 || en > 0) q2 += 40 * (n > 128 ? 1 : 0) * wet; q2 += WKE_BY[(Y & 3) << 2 | (X & 3)]; B.px[Y * BW + X] = C[clamp(q2 >> 4, 0, 8)]; }
        }
        if (part === 2 && en < 0) wkeWall(B, N, X, M.f[1] - M.h[1] - bub * 0.7 - OY, M.f[1] + 5 + 62 * Math.pow(Math.min(1, M.d * 1.5), 0.8) - OY, uu + 40, fl, sun * 0.9 + 0.9 * M.w[1], 1.8 + bub * 0.5 + 60 * M.w[1] * M.w[1], C, 4 + 34 * Math.min(1, M.d * 1.5));
        // where it's shut already
        const both = S.k === 'past', hl = Math.pow(clamp((x - M.ax + 6) / 52, 0, 1), 0.6); if (part === 3 && eb >= 0) wkeCurt(B, N, X, M.y[0] - 4 - OY, (both ? 194 : 158) * hl * Math.min(1, 0.4 + M.d) * wkePr(P1, x), x, eb, C, both ? 6 : 0, wkePs(P1, x), wkePz(P1, x), 1); if (part === 4 && en >= 0) wkeCurt(B, N, X, M.y[1] - 4 - OY, 152 * hl * Math.min(1, 0.4 + M.d) * wkePr(P2, x), x + 40, en, C, 0, wkePs(P2, x), wkePz(P2, x), 1);
        if (part === 5 && eb >= 0) wkeCurt(B, N, X, M.y[0] + 9 - OY, 44 * hl * wkePr(P2, x + 60), x + 90, eb, C, 0, wkePs(P2, x + 60), wkePz(P2, x + 60), 1); if (part === 6 && en >= 0) wkeCurt(B, N, X, M.y[1] + 9 - OY, 44 * hl * wkePr(P1, x + 60), x + 140, en, C, 0, wkePs(P1, x + 60), wkePz(P1, x + 60), 1);
      } wkePut(B);
    }
    if (part === 0 && typeof FLEET !== 'undefined') { wkeAt(S, FLEET.sun[0], s, M); FLEET.hush = { F: F0, t, k: M.on ? clamp((M.h[0] + FLEET.sun[1] - M.f[0] + 14) / 40, 0, 1) : 0 }; }
    q.imageSmoothingEnabled = false; q.drawImage(B.c, -8, OY);
  };
  const on = (part, y, z0 = 0, z1 = life) => sfkStand(t0 + z0, z1 - z0, y, (q, s, t) => run(q, t, part)), M0 = wkeTrM(v, a, 0), yb = Math.min(M0.y[0], S.yc), yn = Math.max(M0.y[1], S.yc);
  on(1, -1.7e5, 0.3); on(0, yb - 22, 0.3, Z + 0.3); on(3, M0.y[0] - 4, S.T[0] - 0.3); on(5, M0.y[0] + 6, S.T[0] - 0.3); on(2, yn + 13, 0.3, Z + 0.3); if (S.k !== 'past') { on(4, M0.y[1] - 4, S.T[0] - 0.3); on(6, M0.y[1] + 6, S.T[0] - 0.3); }
}
// the tops of the walls, blowing off
function wkeSpume(v, a, t0, z1) { const S = a.sf, F0 = View.F; sfkStand(t0 + 0.4, z1 - 0.4, 4e5, (q, z, t) => { if (View.F !== F0) return; const s = t - t0, M = wkeTrM(v, a, s); for (let i = 0; i < 90; i++) { const h = k => hash2(i, k, 8811), L = 0.35 + 0.5 * h(1), p = (s / L + h(2)) % 1, x = lerp(M.ax, AW + 10, Math.pow(h(3), 0.8)); wkeAt(S, x, s, M); if (!M.on || M.e[0] > 0) continue; const X = x + (10 + 40 * h(4)) * p, y = M.f[0] - M.h[0] - 2 - (8 + 26 * h(5)) * Math.sin(Math.PI * Math.min(1, p * 0.9)) * (0.3 + M.d); if (h(6) < p * 0.7) continue; q.fillStyle = h(7) > 0.5 ? '#ffffff' : h(7) > 0.25 ? '#ffe8b8' : '#7cccb4'; q.fillRect(Math.round(X), Math.round(y), h(8) > 0.8 ? 2 : 1, 1); } }); }

// what goes up round one of them: a tall one behind, and a low one in front. at(): where they are. bl(): which blow
function wkeRound(id, at, bl, sd, h) {
  const F0 = View.F, BW = 180, PA = wkeProf(20 + sd, 40, 0.6), PB = wkeProf(30 + sd, 30, 0.5), T = bl().L; for (const [n, H, dy, Y] of [[0, h, -3, -3], [1, 46, 10, 7]]) sfkStand(T, 1.15, () => at()[1] + Y, (q, z, t) => {
    if (View.F !== F0) return; const e = t - bl().L; if (e < 0) return; const [tx, ty] = at(), BH = Math.ceil(H * 1.14) + 12, N = wkeN8(), B = wkeBuf('rd' + id + n, BW, BH); if (wkeStale(B, 'rd' + id + T, t)) { B.px.fill(0); const P = n ? PB : PA; for (let X = 0; X < BW; X++) { const x = Math.floor(tx) - BW / 2 + X, u = (X - BW / 2 + 5) / (BW / 2 - 4); if (Math.abs(u) < 1) wkeCurt(B, N, X, BH - 4, H * Math.pow(1 - u * u, 0.6) * wkePr(P, x), x + 77 * sd + 50 * n, e, WKE_C8, 0, wkePs(P, x), wkePz(P, x)); } wkePut(B); } q.imageSmoothingEnabled = false; q.drawImage(B.c, Math.floor(tx) - BW / 2, Math.floor(ty + dy) - BH + 4);
  });
}
// ---------------------------------------------------------------- one of her own waves, going by her. It stands up as it comes to whoever it's for, and breaks on them
// T: when it breaks, x y: where. n: which one
function wkeCrest(a, i, t0, big) {
  const F0 = View.F, RUN = 1.02, bl = () => a.blows[i], BW = 330, BH = 210, PF = wkeProf(1, 17, 0.12), at = () => { const b = bl(), g = b && (b.tgt || b.sfkFor), u = g && (g.u || g); return u ? [u.x, u.y] : [250, 288]; }; const T0 = a.blows[i].L;
  wkeRound('c' + i, at, bl, i, 176);
  sfkStand(T0 - RUN, RUN + 0.05, () => at()[1] + 7, (q, z, t) => {
    if (View.F !== F0 || t >= bl().L) return; const [tx, ty] = at(), e = t - bl().L, N = wkeN8(), B = wkeBuf('cr' + i, BW, BH), k = clamp(1 + e / RUN, 0, 1), cx = e < 0 ? tx + 6 + (AW + 60 - tx) * (1 - k) * (0.86 + 0.14 * (1 - k)) : tx, H = big * (26 + 26 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) + 88 * Math.pow(clamp((k - 0.62) / 0.38, 0, 1), 1.5)), ox = Math.floor(cx) - 110, oy = Math.floor(ty + 12 - BH);
    if (wkeStale(B, 'cr' + i + t0, t)) {
      B.px.fill(0); for (let X = 0; X < BW; X++) {
        const x = ox + X, u = x - cx, ft = BH - 1; {
          // steep in front, and a long back to it
          const r = 1 + 0.1 * Math.sin(x / 9 + t * 7) + 0.06 * Math.sin(x / 4 - t * 11), h = u < -9 ? 0 : u < 0 ? H * Math.pow(1 + u / 9, 0.5) : H * Math.exp(-Math.pow(u / (70 + 40 * (1 - k)), 1.25)); const bb = wkePr(PF, x * 1.2 + t * 60) * Math.min(12, h * 0.16); if (h > 2.5) wkeWall(B, N, X, ft - h * r - bb, ft, x * 0.6 + 30 * i, t * 150, 1.05 - 0.4 * clamp(u / 90, 0, 1), 1.6 + bb * 0.7 + 2 * k, WKE_C8, 5);
          // the top of it, coming over in front
          const cu = clamp((k - 0.55) / 0.45, 0, 1); if (cu > 0 && u < 2 && u > -30 * cu - 4) { const w = (u - 2) / (-30 * cu - 6), y0 = ft - H * r * (1.02 - 0.42 * w * w), ln = (10 + 26 * cu * (1 - w)) * (0.6 + 0.8 * N[((X * 9) & 255) << 8 | (t * 200 & 255)] / 255); for (let y = Math.max(0, Math.floor(y0)); y < Math.min(BH, y0 + ln); y++) { const d = (y - y0) / ln, n = N[((y * 4 - t * 420) & 255) << 8 | ((X * 11) & 255)]; if (n < 255 * (d * 0.95 - 0.12)) continue; const qv = 128 - 58 * d + (n - 128) * 0.14 + WKE_BY[(y & 3) << 2 | (X & 3)]; B.px[y * BW + X] = WKE_C1[clamp(qv >> 4, 0, 8)]; } }
        }
      } wkePut(B);
    }
    q.imageSmoothingEnabled = false; q.drawImage(B.c, ox, oy);
  });
  // the white it leaves on the way
  sfkStand(T0 - RUN, RUN + 0.8, -1.65e5, (q, z, t) => { if (View.F !== F0) return; const [tx, ty] = at(), e = t - bl().L, k = clamp(1 + e / RUN, 0, 1), cx = tx + (AW + 60 - tx) * (1 - k); for (let j = 0; j < 90; j++) { const h = m => hash2(j, m, 8830 + i), x = cx + 6 + 210 * Math.pow(h(1), 1.3), g = clamp((x - cx) / 210, 0, 1) + Math.max(0, e) * 1.2; if (x > AW + 10 || h(2) < g) continue; q.fillStyle = g < 0.3 ? '#ffffff' : g < 0.6 ? '#b8e8cc' : '#5ca89c'; q.fillRect(Math.round(x), Math.round(ty + 3 + 10 * (h(3) - 0.5)), 2 + Math.round(7 * h(4) * (1 - g)), 1); } });
}

// ================================================================ SHUT
const WKE_VP = [430, 158], WKE_SD = Math.atan2(130, -205), WKE_LF = Math.atan2(0.24, -1), WKE_RF = Math.atan2(1, 1.05), WKE_FAR = [0.16, 0.28, 0.45], WKE_G1 = wkeA(['#020810', '#06182a', '#10303c', '#3c4c44', '#8c6c44', '#d0944c', '#f8c878', '#ffecb8', '#fffbe8'], 1);
// where she is, how big. s: seconds in
const wkeShe = s => { const q = WKE_FV; if (s < q.w1) { const k = clamp((s - q.w0) / (q.w1 - q.w0), 0, 1); return q.s0 * Math.pow(1 / q.s0, Math.pow(k, 1.16)); } return Math.pow(q.s1, Math.pow((s - q.w1) / (q.out - q.w1), 1.05)); };
// how far open it is. Z: when it all comes together
const wkeOpen = (s, Z) => clamp((s - 0.66) / 0.62, 0, 1) < 1 ? smooth(clamp((s - 0.66) / 0.62, 0, 1)) : 1 - Math.pow(clamp((s - Z + 0.44) / 0.44, 0, 1), 2.6);
// front: only the two walls, over the top of everybody. The boat's on the bottom of it: where the deck is, only the light on the wet boards is painted
function wkeDeep(g, a, s, Z, front) {
  const S = a.sf, N = wkeN8(), BW = 656, BH = 376, B = wkeBuf(front ? 'dpF' : 'dp', BW, BH), [vx, vy] = WKE_VP, VX = vx + 8, VY = vy + 8, o = wkeOpen(s, Z), aL = lerp(WKE_SD, WKE_LF, o), aR = lerp(WKE_SD, WKE_RF, o), rise = Math.pow(clamp((s - 0.7) / (WKE_FV.w1 - 0.7), 0, 1), 1.25), last = clamp((s - Z + 0.44) / 0.44, 0, 1), hL = 0.05 + 0.41 * rise + 0.3 * last, hR = 0.08 + 1.1 * rise, C = WKE_C1, G = WKE_G1, fl = s * 70, PF = wkeProf(1, 17, 0.12);
  if (wkeStale(B, 'dp' + front + a.t0, s + 50)) {
    B.px.fill(0); const px = B.px, T = a.blows.filter(b => b.def.wkeS < 3).map(b => b.L - a.t0); let L = 1; for (let i = 0; i < T.length; i++) L -= 0.27 * clamp((s - T[i] + 0.42) / 0.12, 0, 1); S.L = L; const dk = y => (y >= FLEET.base + 8 ? FLEET.edge(y - 8) + 14 : -99);
    // the floor, a line at a time: the sun's all the way down it
    const mL = -Math.cos(aL) / Math.max(1e-4, Math.sin(aL)), mR = Math.cos(aR) / Math.max(1e-4, Math.sin(aR));
    if (!front) for (let y = VY; y < BH; y++) { const dy = y - VY + 1, x0 = Math.max(0, Math.floor(VX - dy * mL)), x1 = Math.min(BW, Math.ceil(VX + dy * mR)), lg = Math.floor(62 * Math.log(dy + 3) - s * 30) & 255, ed = dk(y); for (let x = x0; x < x1; x++) { const w = (x - VX) / dy, deck = x < ed, n = N[lg << 8 | (Math.floor(w * 46 + 300) & 255)], n2 = N[((lg * 3) & 255) << 8 | (Math.floor(w * 120 + 900) & 255)], p = Math.exp(-Math.pow((w + 1.05) / 0.66, 2)), by = WKE_BY[(y & 3) << 2 | (x & 3)]; let q = 6 + n * 0.1 + L * p * (30 + (n2 > 132 ? 62 : 0) * (0.45 + 0.55 * Math.exp(-dy / 110))) + 56 * L * Math.exp(-dy / 9) + (n2 > 214 ? 16 : 0) + by; if (deck && q < 82) continue; px[y * BW + x] = (p * L * 17 > by ? G : C)[q < 0 ? 0 : q >> 4 > 8 ? 8 : q >> 4]; } }
    // the walls, with the foam going along the top of them, bigger the nearer it is
    const tL = Math.tan(aL), side = (X, top, foot, dist, u0) => { const lu = 60 * Math.log(dist + 7) - s * 34 + u0, z = Math.min(1.5, dist / 210), bb = wkePr(PF, lu * 1.3 + 400) * 15 * z; wkeWall(B, N, X, top - bb, foot, lu * 0.72, fl * 0.5 + dist * 0.12, (0.2 + 1.05 * Math.exp(-dist / 130)) * (0.25 + 0.75 * L) * (front ? 0.45 : 1), 0.8 + bb * 0.62, C); };
    for (let X = 0; X < BW; X++) {
      const dx = VX - X, w = 1 + 0.025 * Math.sin(dx * 0.036 + s * 2.6) + 0.012 * Math.sin(dx * 0.09 - s * 4); if (dx > 0) { const ft = VY + dx * -tL, tp = VY - dx * hL * w - 1; side(X, tp, Math.min(BH + 90, !front && X < 344 ? Math.min(ft, 218) : ft), dx, 0); }
      if (aR < Math.PI / 2) { if (dx <= 0) { const D = -dx + 1, ft = Math.min(BH + 200, VY + D * Math.tan(aR)); side(X, VY - D * hR * w - 1, ft, D, 90); } } else if (dx <= 0) side(X, VY + dx * hR * w - 1, BH + 160, -dx + 1, 90); else { const y0 = VY + dx * -Math.tan(aR); if (y0 < BH) side(X, y0, BH + 160, dx, 90); }
    }
    // the far end of it, shut: nearer every time
    if (!front) for (let i = 0; i < T.length; i++) {
      const e = s - T[i] + 0.42; if (e < -0.16) continue; const z = WKE_FAR[i], k = Math.pow(clamp(1 + e / 0.16, 0, 1), 2), yf = VY + 130 * z, xl = VX - 130 * z / Math.max(0.05, -tL), xr = VX + 130 * z * mR, xm = lerp(xl, xr, 0.6), top0 = VY - (VX - xl) * hL, top1 = VY - (xr - VX) * hR, sc = 0.4 + z, PC = wkeProf(40 + i, 44, 0.6), glow = e < 0 ? 0.2 : Math.exp(-e * 4);
      for (let X = Math.max(0, Math.floor(xl)); X < Math.min(BW, xr); X++) { const u = (X - xl) / (xr - xl); const gp = X < xm ? lerp(xl, xm, k) - X : X - lerp(xr, xm, k); if (gp < 0) continue; const sl = k >= 1 ? 1 : Math.pow(clamp(gp / (60 * sc), 0, 1), 0.6); const bb = wkePr(PF, X / sc + s * 26 + 90 * i) * 11 * sc * Math.min(1, u * 8, (1 - u) * 8), mk = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.6), tp = lerp(lerp(top0, top1, u), yf, 0.14 * mk) + 5 * z * Math.sin(X / (40 * z + 8) + i + s * 1.4); wkeWall(B, N, X, lerp(yf, tp - bb, sl), yf + 3 + 5 * z * Math.sin(u * 9 + s * 2), X * (0.9 - z * 0.5) + i * 70, fl + 40 * i, clamp((0.2 + 0.25 * mk + 1.4 * glow) * (0.35 + L * 0.6), 0, 1.6), 1 + bb * 0.6, C); if (e > 0 && e < 1) wkeCurt(B, N, X, yf + 4, (yf - top0) * 1.3 * Math.pow(Math.max(0, 1 - Math.pow((X - xm) / (0.4 * (xr - xl)), 2)), 0.6) * wkePr(PC, X / sc), X, e, C, 10 * i, wkePs(PC, X / sc), wkePz(PC, X / sc)); }
    }
    wkePut(B);
  }
  g.imageSmoothingEnabled = false; g.drawImage(B.c, -8, -8);
}
// the deck they're standing on, by itself
function wkeDeck(C) { const D = Stage.cache[Stage.field]; if (!D || !D.bg || typeof FLEET === 'undefined' || !/^fleet/.test(String(Stage.field))) return; const E = [[-20, FLEET.base - 1]]; for (let y = FLEET.base - 1; y <= AH + 12; y += 3) E.push([FLEET.edge(y) + 7, y]); E.push([-20, AH + 12]); a6In(C, E, g => g.drawImage(D.bg, -Stage.M, -Stage.M)); }
// everything that's in the air when it's shut on all of you. e: seconds since
const wkeTop = new Float32Array(656);
// what's left of it, running off over the boards
function wkeFoam(g, a, e) {
  const N = wkeN8(), BW = 640, BH = 154, B = wkeBuf('foam', BW, BH); if (wkeStale(B, 'fo' + a.t0, e + 50)) {
    B.px.fill(0); const px = B.px, cut = e < 0.5 ? lerp(250, 118, clamp((e - 0.12) / 0.3, 0, 1)) : lerp(118, 262, Math.pow(clamp((e - 0.5) / 1.5, 0, 1), 0.8)), run = 150 * e;
    for (let y = 0; y < BH; y++) { const z = 0.55 + y / 150, r1 = ((y * 2.1 / z + 40) & 255) << 8, r2 = ((y * 5.2 / z + 9) & 255) << 8; for (let x = 0; x < BW; x++) { const u = (x - 320) / z, n = N[r1 | ((u * 0.5 - run * 0.5) & 255)] * 0.6 + N[r2 | ((u * 1.7 - run * 1.7) & 255)] * 0.4; if (n < cut) continue; const q = 74 + (n - cut) * 1.1 + WKE_BY[(y & 3) << 2 | (x & 3)]; px[y * BW + x] = WKE_C8[q >> 4 > 8 ? 8 : q >> 4]; } } wkePut(B);
  } g.imageSmoothingEnabled = false; g.drawImage(B.c, 0, 206);
}
function wkeAll(g, a, e) {
  const N = wkeN8(), BW = 656, BH = 376, B = wkeBuf('all', BW, BH); if (wkeStale(B, 'al' + a.t0, e + 50)) {
    B.px.fill(0); const px = B.px, c = Math.cos(WKE_SD), sn = Math.sin(WKE_SD), VX = WKE_VP[0] + 8, VY = WKE_VP[1] + 8, k = clamp((e - 0.12) / 1.05, 0, 1), dn = Math.floor(e < 0.2 ? e * 560 : 112 - (e - 0.2) * (190 + 260 * (e - 0.2))), wd = 40 + 900 * Math.min(e, 0.3), hot = Math.exp(-e * 3.2);
    // each column of it lets go when it does, and then it drops
    const top = wkeTop, sk = clamp((e - 0.1) / 0.3, 0, 1), dn2 = Math.floor(e * 90 + 200 * e * e); for (let x = 0; x < BW; x++) { const l = 0.12 + 0.42 * N[(30 << 8) | ((x * 0.4) & 255)] / 255 + 0.025 * N[(90 << 8) | ((x * 5.3) & 255)] / 255, q = Math.max(0, e - l); top[x] = q ? 980 * q * q : -99; }
    for (let y = 0; y < BH; y++) {
      const r1 = ((y * 0.34 + dn) & 255) << 8, r2 = ((y * 1.1 + dn * 2) & 255) << 8, r3 = ((y * 3.7 + dn * 5) & 255) << 8, s1 = ((y * 0.07 - dn2 * 0.3) & 255) << 8, s2 = ((y * 0.42 - dn2 * 1.6) & 255) << 8, s3 = ((y * 0.3 - dn2 * 1.3 + 77) & 255) << 8, dy = y - VY, sw = 9 * Math.sin(y / 60) * (1 - sk);
      for (let x = 0; x < BW; x++) {
        const n = N[r1 | ((x * 1.3 + sw) & 255)], n2 = N[r2 | ((x * 3.3) & 255)], n3 = N[r3 | ((x * 7.7) & 255)], st = sk ? N[s1 | ((x * 2.1) & 255)] * 0.4 + N[s2 | ((x * 9.7) & 255)] * 0.6 : 128, ab = top[x] - y; if (ab > 120 || st < 172 * k - 6 || (ab > -150 && N[s2 | ((x * 9.7) & 255)] * 0.5 + N[s3 | ((x * 4.3 + 31) & 255)] * 0.5 < 196 * Math.pow((ab + 150) / 270, 0.55) * (0.5 + 0.5 * sk))) continue;
        const ed = Math.max(0, 1 - Math.abs((x - VX) * sn - dy * c) / wd); let q = 34 + n * 0.2 * (1 - 0.5 * sk) + (n2 - 128) * 0.22 * (1 - 0.6 * sk) + (n3 - 128) * 0.12 + (st - 118) * 0.5 * sk + 14 * sk + 48 * ed * hot + (ab > -150 ? sk * Math.min(12, (ab + 150) * 0.1) : 0) + 10 * k + WKE_BY[(y & 3) << 2 | (x & 3)]; px[y * BW + x] = WKE_C8[q < 0 ? 0 : q >> 4 > 8 ? 8 : q >> 4];
      }
    } wkePut(B);
  } g.imageSmoothingEnabled = false; g.drawImage(B.c, -8, -8);
}
function wkeSun(g, s, L) { const [x, y] = WKE_VP, k = clamp((s - 0.75) / 0.7, 0, 1) * L; if (k <= 0.02) return; g.save(); g.globalCompositeOperation = 'screen'; for (const [r, c, A] of [[150, '#7c3c1c', 0.34], [84, '#c86c2c', 0.4], [40, '#ffb464', 0.6], [15, '#fff0c8', 1]]) { const R = r * (0.6 + 0.4 * k), G = g.createRadialGradient(x, y - 2, 0, x, y - 2, R); const [a, b, d] = hexRGB(c); G.addColorStop(0, `rgba(${a},${b},${d},${A * k})`); G.addColorStop(1, `rgba(${a},${b},${d},0)`); g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R); } g.restore(); }
function wkeShutFx(v, a, X, due) {
  const S = a.sf, t0 = a.t0, Z = S.T[3], F0 = View.F, ok = () => View.F === F0, calm = wkeCalm(), Q = WKE_FV; for (let i = 0; i < WKE_FR.n; i++) if (!WKE_FR.L[i]) wkeFrontShoot(i);
  X.play('wkeUp', t0 + 0.24); X.play('wkeOpen', t0 + 0.6, { d: 3.4, g: 1.2 }); a6Toss(v.u.x, v.u.y - 20, t0 + 0.42, 46, WKE_W5, { sp: 210, fan: 150, w: 40, len: 6, seed: 5 });
  // the water comes up over her
  wkeBurst(v.u.x + 6, v.u.y + 8, t0 + 0.4, 150, 172, 1, v.u.y + 8); wkeBurst(v.u.x - 30, v.u.y + 11, t0 + 0.32, 90, 90, 2, v.u.y + 9);
  a6Pic(t0 + 0.62, Z + 0.16 - 0.62, 'back', (C, z) => { const s = z + 0.62, k = clamp((s - 0.62) / 0.34, 0, 1), g = C.g; a6All(C, 'rgba(4,10,20,' + (0.62 * k).toFixed(3) + ')'); const L = S.L == null ? 1 : S.L, B = FIELDS[Stage.field]; if (typeof FLEET !== 'undefined') FLEET.hush = { F: F0, t: View.F.t, k }; wkeSun(g, s, L); wkeDeck(C); g.globalAlpha = clamp((s - 0.6) / 0.2, 0, 1); wkeDeep(g, a, s, Z, 0); g.globalAlpha = 1; wkeSun(g, s, L * 0.55); if (B && B.boat) g.drawImage(B.boat, -Stage.M, -Stage.M); a6Tone(C, '#04101c', 0.5 * k * (1.12 - 0.8 * L), null); });
  // her
  sfkStand(t0 + Q.w0, Q.out - Q.w0, () => WKE_VP[1] + 130 * wkeShe(View.F.t - t0) + 0.5, (q, z, t) => {
    if (!ok()) return; const s = t - t0, k = wkeShe(s), x = WKE_VP[0] - 205 * k, y = WKE_VP[1] + 130 * k, i = Math.floor((s - Q.w0) * 1.5 * WKE_FR.n) % WKE_FR.n, E = wkeFrontAt(i, k); if (!E) return; q.imageSmoothingEnabled = false; q.globalAlpha = clamp((s - Q.w0) / 0.3, 0, 1);
    for (let j = 0; j < 9; j++) { const h = hash2(j, Math.floor(s * 8), 8850), w = (6 + 26 * h) * k; q.fillStyle = j < 3 ? '#ffe0a4' : j < 6 ? '#58a898' : '#1c5c64'; q.fillRect(Math.round(x - w / 2 + 10 * k * (h - 0.5)), Math.round(y + (j + 1) * 1.7 * k), Math.max(1, Math.round(w)), 1); }
    q.drawImage(E.c, Math.round(x + E.ox * E.k), Math.round(y + E.oy * E.k), Math.max(1, Math.round(E.w * E.k)), Math.max(1, Math.round(E.h * E.k))); q.globalAlpha = 1;
  });
  for (let s = Q.w0 + 0.16, n = 0; s < Q.out - 0.1; s += 1 / 3, n++) X.play('wkeStep', t0 + s, { g: 0.12 + 0.9 * Math.min(1, wkeShe(s)), k: n % 2 ? 1 : 0.92 });
  // she goes through the middle of you, and the air comes with her
  X.play('wkeBy', t0 + Q.w1 - 0.1); X.play('wkeHush', t0 + Q.out - 0.1, { d: S.T[0] - Q.out + 0.2 });
  sfkStand(t0 + Q.w1 - 0.2, 1.2, 4.2e5, (q, z) => { if (!ok()) return; for (let i = 0; i < 44; i++) { const h = m => hash2(i, m, 8860), p = z / 0.55 - 0.7 * h(1); if (p <= 0 || p >= 1) continue; const r = 40 + 420 * p * (0.5 + 0.5 * h(2)), an = WKE_SD + (h(3) - 0.5) * 0.9, x = WKE_VP[0] + Math.cos(an) * r, y = WKE_VP[1] + Math.sin(an) * r, l = 5 + 20 * p * h(4); q.fillStyle = h(5) > 0.6 ? '#fff4d8' : h(5) > 0.3 ? '#90d8b4' : '#3c8c88'; for (let j = 0; j < l; j++) q.fillRect(Math.round(x + Math.cos(an) * j), Math.round(y + Math.sin(an) * j), 1, 1); } });
  // it shuts from the far end, and what's in it has to go somewhere
  a.blows.forEach((b, i) => { if (b.def.wkeS > 2) return; const R0 = WKE_FAR[b.def.wkeS], C0 = 0.42; X.play('wkeFar', b.L - C0, { k: 0.8 + 0.12 * i, g: 0.55 + 0.2 * i }); if (!calm) X.shake(b.L - C0, 2 + i, 0.24); wkeBore(a, b, i, R0, C0, F0); X.play('wkeRush', b.L - C0 + 0.02, { k: 1 + 0.08 * i }); });
  X.play('wkeLean', t0 + Z - 0.62); sfkStand(t0 + Z - 0.36, 0.44, 4.6e5, (q, z, t) => { if (!ok()) return; q.globalAlpha = clamp(z / 0.12, 0, 1); wkeDeep(q, a, t - t0, Z, 1); q.globalAlpha = 1; });
  X.play('wkeAll', t0 + Z); X.shake(t0 + Z, calm ? 0 : 11, 0.7); sfkStand(t0 + Z, 1.3, 196, (q, e) => { if (ok()) wkeAll(q, a, e); }); sfkStand(t0 + Z + 0.12, 1.9, 195, (q, e) => { if (ok()) wkeFoam(q, a, e + 0.12); }); sfkStand(t0 + Z, 1.3, 4.7e5, (q, e) => { if (!ok()) return; q.globalAlpha = lerp(1, 0.46, clamp((e - 0.05) / 0.14, 0, 1)); wkeAll(q, a, e); q.globalAlpha = 1; });
  // and it runs off the boards
  X.play('wkeDrain', t0 + Z + 0.7); sfkStand(t0 + Z + 0.3, 2.3, -1.6e5, (q, z) => { if (!ok()) return; for (let i = 0; i < 260; i++) { const h = m => hash2(i, m, 8870), l = 0.7 + 1.5 * h(1); if (z > l) continue; const y = 212 + 148 * h(2), x = -10 + 660 * h(3) + 70 * z * z * (h(4) - 0.3), w = 4 + 26 * h(5) * (1 - z / l); q.fillStyle = h(6) > 0.72 - 0.3 * (1 - z / l) ? '#ecfce4' : h(6) > 0.3 ? '#5ca89c' : '#1c5c64'; q.fillRect(Math.round(x), Math.round(y), Math.round(w), h(7) > 0.7 && z < 0.7 ? 2 : 1); } });
}
// one of the three. It comes along the floor of it, bigger and bigger, and stands up in front of whoever it's for
function wkeBore(a, b, i, z0, C0, F0) {
  const at = () => { const g = b.tgt || b.sfkFor, u = g && (g.u || g); return u ? [u.x, u.y] : [250, 288]; }, S0 = [WKE_VP[0] - 90 * z0, WKE_VP[1] + 130 * z0], BW = 230, BH = 220;
  const PF = wkeProf(1, 17, 0.12); wkeRound('b' + i, at, () => b, 4 + i, 184);
  sfkStand(b.L - C0, C0 + 0.05, () => { const [, y] = at(), k = Math.pow(clamp(1 + (View.F.t - b.L) / C0, 0, 1), 1.5); return lerp(S0[1], y + 8, k); }, (q, z, t) => {
    if (View.F !== F0 || t >= b.L) return; const [tx, ty] = at(), e = t - b.L, k = Math.pow(clamp(1 + e / C0, 0, 1), 1.5), sc = lerp(z0, 1, k), cx = lerp(S0[0], tx, k), fy = lerp(S0[1], ty + 9, k), N = wkeN8(), B = wkeBuf('bo' + i, BW, BH), ox = Math.floor(cx) - 115, oy = Math.floor(fy) - BH + 6;
    if (wkeStale(B, 'bo' + i + a.t0, t)) {
      B.px.fill(0); const w0 = 74 * sc + 8, H = 88 * sc * (0.6 + 0.5 * k); for (let X = 0; X < BW; X++) { const x = ox + X; { const u = (x - cx) / w0; if (Math.abs(u) >= 1) continue; const env = Math.pow(1 - u * u, 0.8), bb = wkePr(PF, (x - cx) / sc * 1.1 + 300 + t * 90 * Math.sign(u + 0.2)) * 26 * sc * env, h = H * env * (0.8 + 0.2 * Math.sin((x - cx) / (16 * sc) + i * 2 + t * 9)); wkeWall(B, N, X, BH - 8 - h - bb, BH - 3 - 9 * u * u, x * 0.8 + 33 * i, t * 260, 1.1, 2 + bb * 0.72 + 5 * sc, WKE_C1, 7 * sc + 2); } } wkePut(B); }
    q.imageSmoothingEnabled = false; q.drawImage(B.c, ox, oy);
  });
  // what's behind it on the floor: one sheet of it, torn, all the way back
  sfkStand(b.L - C0, C0 + 0.7, -1.55e5, (q, z, t) => {
    if (View.F !== F0) return; const [tx, ty] = at(), e = t - b.L, k = Math.pow(clamp(1 + e / C0, 0, 1), 1.5), y1 = lerp(S0[1], ty + 8, k), N = wkeN8(), fd = clamp(e / 0.62, 0, 1);
    for (let y = Math.floor(S0[1]); y < y1; y++) { const p = (y - S0[1]) / Math.max(1, ty + 8 - S0[1]), sc = lerp(z0, 1, p), x0 = lerp(S0[0], tx, p), w = 46 * sc * (0.5 + 0.7 * p / Math.max(0.05, k)); let run = null, r0 = 0; for (let x = Math.floor(x0 - w); x <= x0 + w + 1; x++) { const u = Math.abs(x - x0) / w, n = N[((Math.floor(y * 3 / sc) - Math.floor(t * 420)) & 255) << 8 | (Math.floor((x - x0) / sc * 3 + 60 * i) & 255)] / 255, d = n - (0.2 + 0.5 * u * u + 0.75 * fd + 0.4 * (1 - p / Math.max(0.05, k))), c = d > 0.3 ? '#ffffff' : d > 0.16 ? '#c0ecd0' : d > 0.05 ? '#5cb0a0' : d > 0 ? '#246c70' : null; if (c !== run || x > x0 + w) { if (run) { q.fillStyle = run; q.fillRect(r0, y, x - r0, 1); } run = c; r0 = x; } } }
  });
}

// ================================================================ what each one looks like
ART.wake.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, v = V.of(a.actor); if (!S || !v) return; const t0 = a.t0, calm = wkeCalm();
  if (due('on', t0)) {
    if (S.k === 'past' || S.k === 'side') {
      wkeTrench(v, a, t0); wkeSpume(v, a, t0, Math.max(...S.T)); X.play('wkeOpen', t0 + 0.4, { d: Math.max(...S.T) - 0.5 }); for (let i = 0; i < 9; i++) X.play('wkeStep', t0 + 0.5 + i / 3, { g: 0.55, k: i % 2 ? 1 : 0.92 });
      S.T.forEach((T, i) => X.play('wkeLean', t0 + T - 0.3, { k: 1 + 0.14 * i }));
    } else if (S.k === 'stop') {
      S.M = null; wkeStopSea(v, a, t0); X.play('wkeOpen', t0 + 0.4, { d: S.ts }); for (let i = 0; 0.5 + i / 3 < S.ts; i++) X.play('wkeStep', t0 + 0.5 + i / 3, { g: 0.55, k: i % 2 ? 1 : 0.92 }); X.play('wkeStep', t0 + S.ts, { g: 0.8, k: 0.8 }); X.play('wkeHush', t0 + S.ts, { d: 0.5 }); a.blows.forEach((b, i) => { wkeCrest(a, i, t0, 1); X.play('wkeRush', b.L - 0.9, { k: 0.8 + 0.1 * i, L: 0.9 }); });
    } else wkeShutFx(v, a, X, due);
  }
  if (S.k !== 'shut' && a.t0 + (S.z || 9) < t) S.hx = S.hx == null ? v.x : S.hx; else if (S.k === 'past' || S.k === 'side') S.hx = v.x < 640 && t - t0 < S.z ? null : S.hx;
  a.blows.forEach((b, i) => X.hit(i, (h, x, y, out, tv) => {
    if (h.def.wkeS === 3) return; X.play(S.k === 'shut' ? 'wkeHit' : 'wkeClap', h.L, { k: 1 + 0.06 * i, g: S.k === 'past' ? 1.15 : 1 }); X.shake(h.L, calm ? 0 : S.k === 'past' ? 7 : 5, 0.32); a6Toss(tv.u.x, tv.u.y - 26, h.L, 40, WKE_W5, { sp: 270, fan: 150, w: 60, len: 7, seed: 11 + i, floor: tv.u.y + 6 }); a6Toss(tv.u.x, tv.u.y + 4, h.L + 0.02, 22, WKE_T5, { sp: 190, fan: 170, w: 90, seed: 31 + i, floor: tv.u.y + 8, life: 0.7 });
  }));
  if (S.k !== 'shut' && S.z != null && due('back', t0 + S.z + 0.1)) for (let i = 0; i < 4; i++) X.play('wkeStep', t0 + S.z + 0.2 + i / 3, { g: 0.4, k: i % 2 ? 1 : 0.92 });
};
// what's behind her when she stops: it falls in, and there it comes
function wkeStopSea(v, a, t0) {
  const S = a.sf, F0 = View.F, BW = 656, BH = 384, OY = -20, y = S.yc, part = (p, Y) => sfkStand(t0 + 0.3, S.ts + 0.5, Y, (q, z, t) => {
    if (View.F !== F0) return; const s = t - t0, B = wkeBuf('st' + p, BW, BH), N = wkeN8(), sink = smooth(clamp((s - S.ts) / 0.55, 0, 1)), op = clamp((s - 0.35) / 0.5, 0, 1) * (1 - sink); if (op <= 0.02) return;
    if (wkeStale(B, 'st' + p + t0, t)) { B.px.fill(0); const ax = Math.max(S.xs, v.x) + 13; for (let X = 0; X < BW; X++) { const x = X - 8, d = clamp((x - ax) / WKE_LX, 0, 1.12); if (d <= 0) continue; const w = Math.pow(d, 0.62) * (0.4 + 0.6 * op), h = 158 * Math.pow(d, 1.12) * op * (1 + 0.09 * Math.sin(x / 21 + s * 2.4)), sun = 0.35 + 0.85 * Math.exp(-(x - ax) / 170); if (p) wkeWall(B, N, X, y + 6 + 32 * w - h * 0.22 - 4 * d - OY, y + 6 + 32 * w + 5 + 58 * op * Math.pow(Math.min(1, d * 1.6), 0.8) - OY, x * 0.5 + 40, s * 118, sun * 0.9, 1.8 + 2 * d, WKE_C8, 4 + 32 * Math.min(1, d * 1.5)); else { wkeWall(B, N, X, y - 6 - 30 * w - h - OY, y - 6 - 30 * w - OY, x * 0.5, s * 118, sun, 2.2 + 3 * d, WKE_C8); for (let yy = Math.floor(y - 6 - 30 * w); yy < y + 6 + 32 * w; yy++) { const Y2 = yy - OY; if (Y2 < 0 || Y2 >= BH) continue; const n = N[((yy * 5 + 40) & 255) << 8 | ((X * 0.9 + s * 70) & 255)]; if (n < 200 * sink) continue; const q2 = 8 + n * 0.13 + 40 * Math.exp(-(x - ax) / 24) + (n > 190 ? 16 : 0) + WKE_BY[(Y2 & 3) << 2 | (X & 3)]; B.px[Y2 * BW + X] = WKE_C8[clamp(q2 >> 4, 0, 8)]; } } } wkePut(B); }
    q.imageSmoothingEnabled = false; q.drawImage(B.c, -8, OY);
  }); part(0, y - 34); part(1, y + 13);
  sfkStand(t0 + 0.3, S.ts + 0.2, -1.7e5, (q, z, t) => { if (View.F !== F0) return; const s = t - t0, ax = Math.max(S.xs, v.x) + 13, op = clamp((s - 0.35) / 0.5, 0, 1) * (1 - smooth(clamp((s - S.ts) / 0.55, 0, 1))); wkeCover(v, t, x => { const d = clamp((x - ax) / WKE_LX, 0, 1.12); return d > 0 && 158 * Math.pow(d, 1.12) * op > 26 ? y - 6 - 30 * Math.pow(d, 0.62) * (0.4 + 0.6 * op) : null; }); });
  const Z = S.T[2]; Sfx.play('wkeDrain', Math.max(0, t0 + Z + 0.5 - F0.t), { g: 1.3 }); sfkStand(t0 + Z + 0.4, 1.5, -1.6e5, (q, z) => { if (View.F !== F0) return; const k = Math.min(1, z / 0.3) * (1 - clamp((z - 0.9) / 0.6, 0, 1)); for (let i = 0; i < 300; i++) { const h = m => hash2(i, m, 8895); if (h(1) > k) continue; const Y = 226 + 132 * h(2), g = (h(3) + z * (0.42 + 0.3 * h(4))) % 1, x = 110 + 560 * g, w = (3 + 24 * h(5) * h(5)) * k; q.fillStyle = h(6) > 0.6 ? '#ecfce4' : h(6) > 0.25 ? '#78c0b0' : '#2c7078'; q.fillRect(Math.round(x - w), Math.round(Y + 2 * Math.sin(z * 5 + i)), Math.round(w), h(7) > 0.75 ? 2 : 1); } });
}
ART.wake.cineCam = (V, a, t, c) => { const S = a.sf; if (!S || wkeCalm()) return null; return se5Frame(V, a, t, c, 0, AW, { z: 1, up: 112, ease: 3, stay: S.k === 'shut' ? 2.4 : 1.7 }); };

// ================================================================ always there
// two lines in the water, from her heels back, for as long as she's walking
function wkeEach(v, F, t) {
  wkeWork(); if (typeof sfkProp === 'function') sfkProp(v, 'wkeV', () => v.u.y - 0.8, (q, tt) => {
    const g = v.wkG || 0; if (g < 0.04 || v.alpha <= 0 || v.u.down) return; const A = F.act; if (A && A.actor === v.u && A.sf && (A.sf.k !== 'shut' && tt - A.t0 < (A.sf.z || 9))) return; const y = v.y + 1, x = v.x + 9; for (const sd of [-1, 1]) for (let i = 0; i < 34; i++) { const h = m => hash2(i, m, 8890 + sd), p = (i + ((tt * 2.2 + h(1)) % 1)) / 34, X = x + 118 * p, Y = y + sd * (1 + 17 * p); if (h(2) < p * 0.86 || p > g) continue; q.fillStyle = p < 0.3 ? '#ffffff' : p < 0.6 ? '#c8ece0' : '#6cb0b0'; q.fillRect(Math.round(X), Math.round(Y), 2 + Math.round(5 * h(3) * (1 - p)), 1); }
  });
}
// ================================================================ how she comes, and how she goes
// she's just walking. She stops because you're in the way
ARRIVE.wake = { len: 2.3, there: false, cam: { z: 0.24, dx: -20, dy: -12 }, keys: [[0, 'w', 0], [1.72, 'w', 0], [2.3, 'idle', 0.5]], at: (v, s) => ({ dx: 1.0 * 152 * Math.max(0, 1.62 - s) + 16 * Math.pow(1 - clamp((s - 1.5) / 0.4, 0, 1), 2) - 0, dy: 0 }), cues: [0.1, 0.43, 0.76, 1.1, 1.43, 1.76].map((z, i) => [z, () => Sfx.play('wkeStep', 0, { g: 0.6, k: i % 2 ? 1 : 0.92 })]) };
// she goes on walking, down, as if there were stairs. She doesn't look round
FALL.wake = { len: 3.4, lie: 0, at: (v, s) => ({ dx: -10 * clamp(s / 0.4, 0, 1) - 46 * clamp((s - 0.8) / 2, 0, 1), dy: 124 * Math.pow(clamp((s - 0.85) / 2.1, 0, 1), 1.25) }), keys: [[0, 'hurt', 0.05, 'out'], [0.3, 'hurt', 0], [0.75, 'd1', 0.42], [1.15, 'd2', 0.4], [1.55, 'd1', 0.4], [1.95, 'd2', 0.4], [2.4, 'd1', 0.4], [3.4, 'd1', 0]], cues: [
  [0.75, () => Sfx.play('wkeStep', 0, { g: 0.8 })], [1.15, () => Sfx.play('wkeStep', 0, { g: 0.7, k: 0.92 })], [1.55, () => Sfx.play('wkeStep', 0, { g: 0.6 })], [1.95, () => Sfx.play('wkeStep', 0, { g: 0.45, k: 0.9 })], [2.3, (V, v, t) => { const F0 = V.F, x = v.u.x - 40, y = v.u.y + 2; Sfx.play('wkeClap', 0.5, { g: 0.45, k: 1.3 }); void F0; wkeBurst(x, y + 2, t + 0.5, 84, 66, 3); }]] };
// how it stands in the list: two walls of water, and the gap
if (typeof clbIcons === 'function') clbIcons(A => { A.wkeShuts = { pal: { w: '#ffffff', a: '#90d8b4', b: '#40a090', d: '#1c6c70' }, rows: ['ww...ww', 'aww.wwa', 'baa.aab', 'bba.abb', 'dbb.bbd', 'ddb.bdd', 'ddd.ddd'] }; });

// ================================================================ what you hear
Object.assign(SOUNDS, {
  // a boot in an inch of water
  wkeStep(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 62, dur: 0.07, gain: 0.3 * g }); S.burst(t + 0.006, { dur: 0.02, f: 900 * k, q: 0.9, gain: 0.24 * g }); S.swish(t + 0.01, { dur: 0.13, f0: 1900, fp: 2700 * k, f1: 900, q: 1.1, gain: 0.09 * g, peak: 0.2 }); },
  // the sea coming open behind her, for d seconds. Low, and it doesn't stop
  wkeOpen(S, t, o = {}) { const d = o.d || 2, g = o.g || 1; S.noise(t, d, { filter: 'lowpass', f0: 220, f1: 620, q: 0.7, gain: 0.4 * g, attack: d * 0.6 }); S.noise(t + 0.1, d, { filter: 'bandpass', f0: 900, f1: 2300, q: 0.8, gain: 0.09 * g, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: 41, f1: 58, gain: 0.26 * g, attack: d * 0.5 }); S.tone(t + 0.1, d * 0.95, { type: 'triangle', f0: 82, f1: 98, gain: 0.05 * g, attack: d * 0.6 }); },
  // both of them starting to come in
  wkeLean(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.36, f0: 180 * k, fp: 1500 * k, f1: 1900 * k, q: 0.8, gain: 0.44 * g, peak: 0.92 }); S.tone(t, 0.32, { type: 'sine', f0: 60 * k, f1: 128 * k, gain: 0.24 * g, attack: 0.2 }); },
  wkeClap(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.05, f: 1500 * k, q: 0.5, gain: 0.7 * g }); S.thump(t, { f0: 128 * k, f1: 27, dur: 0.5, gain: 1.0 * g }); S.burst(t + 0.008, { dur: 0.2, f: 380 * k, q: 0.5, gain: 0.7 * g }); S.noise(t + 0.03, 1.0, { filter: 'lowpass', f0: 3200 * k, f1: 300, q: 0.5, gain: 0.4 * g, attack: 0.02 }); S.noise(t + 0.08, 0.7, { filter: 'highpass', f0: 3600, f1: 5200, gain: 0.08 * g, attack: 0.05 }); for (let i = 0; i < 7; i++) S.drop(t + 0.42 + i * 0.075, 1500 - i * 110 + (i % 2) * 240, 0.05 * g); },
  wkeHit(S, t, o = {}) { SOUNDS.wkeClap(S, t, { k: (o.k || 1) * 1.14, g: (o.g || 1) * 0.85 }); },
  // a wave, going by
  wkeRush(S, t, o = {}) { const k = o.k || 1, L = o.L || 0.42, g = o.g || 1; S.swish(t, { dur: L, f0: 260 * k, fp: 2100 * k, f1: 1300 * k, q: 0.7, gain: 0.32 * g, peak: 0.94 }); S.noise(t, L, { filter: 'lowpass', f0: 200, f1: 900 * k, q: 0.6, gain: 0.26 * g, attack: L * 0.8 }); },
  // it's gone up over her
  wkeUp(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 96, f1: 40, dur: 0.3, gain: 0.6 * g }); S.swish(t, { dur: 0.75, f0: 500, fp: 2300, f1: 380, q: 0.6, gain: 0.4 * g, peak: 0.3 }); },
  // she goes by. It's nearly nothing
  wkeBy(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.8, f0: 300, fp: 1100, f1: 200, q: 0.9, gain: 0.26 * g, peak: 0.42 }); S.tone(t, 0.9, { type: 'sine', f0: 92, f1: 61, gain: 0.16 * g, attack: 0.3 }); },
  // everything holding still, for d seconds
  wkeHush(S, t, o = {}) { const d = o.d || 0.8; S.noise(t, d, { filter: 'lowpass', f0: 900, f1: 80, q: 0.8, gain: 0.16, attack: 0.04 }); S.tone(t, d * 1.1, { type: 'sine', f0: 55, f1: 49, gain: 0.18, attack: d * 0.4 }); },
  // a long way off, two walls coming together. The next one isn't as far
  wkeFar(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 84 * k, f1: 24, dur: 0.66, gain: 0.95 * g }); S.burst(t, { dur: 0.16, f: 300 * k, q: 0.5, gain: 0.6 * g }); S.noise(t + 0.02, 0.9, { filter: 'lowpass', f0: 900 * k, f1: 160, q: 0.5, gain: 0.4 * g, attack: 0.03 }); },
  // all of it
  wkeAll(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.09, f: 1300, q: 0.4, gain: 0.9 * g }); S.thump(t, { f0: 150, f1: 20, dur: 1.1, gain: 1.25 * g }); S.thump(t + 0.05, { f0: 74, f1: 24, dur: 1.3, gain: 0.9 * g }); S.noise(t, 2.1, { filter: 'lowpass', f0: 4200, f1: 200, q: 0.5, gain: 0.66 * g, attack: 0.012 }); S.noise(t + 0.1, 1.5, { filter: 'highpass', f0: 2600, f1: 4800, gain: 0.12 * g, attack: 0.1 }); S.tone(t, 1.8, { type: 'sine', f0: 52, f1: 31, gain: 0.4 * g, attack: 0.01 }); },
  wkeDrain(S, t, o = {}) { const g = o.g || 1; S.noise(t, 1.7, { filter: 'bandpass', f0: 1500, f1: 520, q: 0.8, gain: 0.2 * g, attack: 0.3 }); for (let i = 0; i < 12; i++) S.drop(t + 0.3 + i * 0.12, 1500 - i * 60 + (i % 3) * 210, 0.045 * g); },
});
