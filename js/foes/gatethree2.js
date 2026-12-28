'use strict';
// THE THREE AT THE GATE, from half on (area 6 act 2's boss; docs/plan/83-area-6-again.md section 8; 2026-12-26): the two doors, the light that comes between them, and how the sword's kept busy while they wait. The moves
// are in gatethree2-moves.js, what happens round them in gatethree2-fx.js. Names of its own start with ygt.
//
// THE DOORS. Two slabs of violet stone, thirty meters each, a sun cut across the pair of them and laid with old gold: half on each, and it's only whole when they're shut. Dawn's behind them, so it's their inside
// edges that are bright. They're painted a few milliseconds at a time while the fight's starting (ygtWarm), so nothing stops when they come. ygtGate(F, t) says where they are:
//   { l, r where their edges are, y the line they stand on, up how far out of the ground 0 to 1, k how nearly shut, flow how much sand's coming off the top, jx a tremble, shade how dark it is outside the light }
const YGT_DW = 344, YGT_DH = 424, YGT_SUN = 128, YGT_BD = 17, YGT_ST = ['#0c0a1c', '#181430', '#261e42', '#3a2c54', '#544066', '#785a74', '#ac8080', '#f0bc98', '#fff0d0'].map(PK), YGT_SC = ['#4c3a5c', '#8c6474', '#c8947c', '#f4c49c', '#fff0d4'].map(PK), YGT_AU = ['#2c1830', '#5c3438', '#a06444', '#e0a45c', '#ffe4a4'].map(PK), YGT_DK = '#3c2a68';
const YGT_DR = { c: [], sand: [], shade: [], glow: null, floor: null, heap: [], step: 0, gen: null };
const ygtPk = (R, v, x, y) => R[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, R.length - 1)];
// one pixel of a door: e from its inside edge, y from its top. sd: 0 the left one, 1 the right one
function ygtDoorPx(e, y, sd, X) {
  const s0 = 721 + sd * 9, h = YGT_DH - 1 - y, n = flbNoise(e / 5, y / 5, s0), tp = 2 + 7 * flbNoise(e / 23, 1, s0 + 4); if (y < tp) return 0; if (y < 12 + 5 * flbNoise(e / 9, 3, s0 + 5)) return ygtPk(YGT_SC, 1.4 + 2 * n + 1.6 * Math.exp(-(y - tp) / 3) + 1.2 * Math.exp(-e / 40), X, y);
  const n2 = flbNoise(e / 21, y / 28, s0 + 1), jt = y % 58, dk = h < 46 ? (46 - h) / 40 : 0;
  // the edge it meets the other one with: a lit face, a band of gold teeth down it, a groove
  if (e < 4) return ygtPk(YGT_ST, 6.7 + 1.5 * n - (jt < 1.6 ? 2 : 0) - dk * 0.8, X, y);
  if (e < YGT_BD - 2) { const z = Math.abs((y % 24) - 12) * 0.72, d = e - 5 - z; if (Math.abs(d) < 1.3) return ygtPk(YGT_AU, 2.7 + 1.3 * n - dk + (d < 0 ? 0.6 : -0.4), X, y); return ygtPk(YGT_ST, 4.9 + 1.2 * n - e * 0.12 - (jt < 1.6 ? 1.7 : 0) + (d < 0 ? 0.7 : -0.5) - dk, X, y); }
  if (e < YGT_BD) return ygtPk(YGT_ST, 0.5 + 0.7 * n, X, y);
  let v = 1.15 + 1.25 * n + 1.35 * n2 + 2.3 * Math.exp(-(e - YGT_BD) / 26) + 0.5 * Math.exp(-(e - YGT_BD) / 120), g = 0; const dy = h - YGT_SUN, r = Math.hypot(e, dy), a = Math.atan2(dy, e), lt = Math.exp(-e / 74);
  const ring = (q, w, au) => { const d = r - q; if (Math.abs(d) < w) { if (au) { g = 1; v = 1.2 + 2.5 * lt + 1.1 * n + (d < 0 ? 0.5 : -0.5); } else v += d < 0 ? 1.7 : -1.5; } else if (d > 0 && d < w + 1.6) v -= 1.1; };
  if (r < 58) { v += 1.0 + (r > 50 ? -1.5 : 0); if (r < 44) v += 0.5 * Math.cos(r / 3.2); } ring(61, 2.6, 1); ring(80, 1.5);
  if (r > 90 && r < 164) { const N = 30, kk = ((a / Math.PI + 1) * N / 2 + 0.5) % 1, i = Math.floor((a / Math.PI + 1) * N / 2 + 0.5), R1 = i & 1 ? 128 : 160, w = 0.35 * (1 - (r - 90) / (R1 - 88)); if (r < R1) { const q = Math.abs(kk - 0.5); if (q < w * 0.34) { g = 1; v = 1.0 + 2.4 * lt + 1.1 * n; } else if (q < w) v += kk < 0.5 ? 1.5 : 0.3; else if (q < w + 0.05) v -= 1.5; } }
  ring(174, 2.4); if (r > 186) { const row = Math.floor(y / 58), jv = (e + 41 * row) % 88; if (jt < 1.5) v -= 1.5; else if (jt < 2.8) v += 0.8; if (jv < 1.4) v -= 1.3; else if (jv < 2.6) v += 0.5; } else if (jt < 1.4 && !g && hash2(e >> 3, y >> 4, s0) > 0.3) v -= 1;
  if (hash2(e >> 1, y >> 2, s0 + 2) > 0.972) v -= 1.3; const cr = Math.abs(e - (sd ? 150 : 98) - 0.42 * (y - 200) - 13 * (flbNoise(y / 17, 5, s0 + 6) - 0.5)); if (y > 130 && y < 330 && cr < 1) v -= 1.9; else if (y > 130 && y < 330 && cr < 2) v += 0.6;
  return ygtPk(g ? YGT_AU : YGT_ST, v - dk, X, y);
}
// a few milliseconds of it at a time, line by line, while they're coming in. true when it's all there
function* ygtWarmUp(D) {
  const mk = (w, h, px) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const im = new ImageData(w, h); return { P: new Uint32Array(im.data.buffer), end: () => { c.getContext('2d').putImageData(im, 0, 0); return c; } }; }, W = YGT_DW, H = YGT_DH;
  for (let sd = 0; sd < 2; sd++) { const o = mk(W, H); for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) o.P[y * W + x] = ygtDoorPx(sd ? x : W - 1 - x, y, sd, x); yield; } D.c[sd] = o.end(); yield; }          // the doors
  // what runs off the tops of them: three lots, each on top of the last, that go round and round. (Only the first of them runs over the gold, and only that one's the color of the light: with all three it was one white stripe)
  const SH = 320; for (let q = 0; q < 3; q++) for (let sd = 0; sd < 2; sd++) { const o = mk(W, SH), P = o.P; for (let x = 0; x < W; x++) { if (!(x & 3)) yield; const e = sd ? x : W - 1 - x, c = flbNoise(e / 7, 3, 731 + sd), lo = [0.7, 0.6, 0.5][q], hi = [2, 0.7, 0.6][q]; if (c < lo || c >= hi || (q && e < YGT_BD - 1 && hash2(e, q, 738) > 0.2)) continue; const f = hash2(e, 2, 732), L = SH / Math.round(SH / (8 + 15 * f)), hv = 0.34 + 0.5 * (c - lo) / 0.14; for (let y = 0; y < SH; y++) { const s = hash2(e, Math.floor((y + 70 * f) / L) % Math.round(SH / L), 733 + q); if (s < 1 - hv) continue; P[y * W + x] = ygtPk(YGT_SC, 0.5 + (q ? 1.55 : 2.5) * Math.exp(-e / 30) + 0.5 * Math.exp(-e / 140) + 1.7 * (s - 0.5), x, y); } } (D.sand[q] || (D.sand[q] = []))[sd] = o.end(); yield; }
  // the dark outside the light: straight down the edge of a door, and from the ground on opening out toward you. And the light that comes between them
  const SW = 460, up = 300, dn = 190, [r, g, b] = hexRGB(YGT_DK); for (let sd = 0; sd < 2; sd++) { const o = mk(SW, up + dn), P = o.P; for (let y = 0; y < up + dn; y++) { for (let x = 0; x < SW; x++) { const e = sd ? x : SW - 1 - x, d = Math.max(0, y - up), z = e - d * 0.3 - 2, k = clamp((z + 7 * (flbNoise(x / 9, y / 3, 741) - 0.5)) / 22, 0, 1); if (k * 1.02 > bayer(x, y)) P[y * SW + x] = (r | g << 8 | b << 16 | 255 << 24) >>> 0; } yield; } D.shade[sd] = o.end(); yield; } D.sup = up;
  { const W2 = 520, H2 = 156, o = mk(W2, H2), P = o.P, T = ['#3c1c40', '#743650', '#b85c5c', '#f49c78', '#ffdca8'].map(PK); for (let y = 0; y < H2; y++) { for (let x = 0; x < W2; x++) { const dx = x - W2 / 2, far = Math.exp(-y / 62), n1 = flbNoise(x / 34, y / 1.7, 755), n2 = flbNoise(x / 9, y / 1.1, 756), col = Math.exp(-Math.pow(dx / (34 + 0.34 * y), 2)), v = 0.5 + 2.1 * far * (0.55 + 0.7 * n1) + (n1 > 0.56 ? 0.9 : 0) + 2.6 * col * (n2 > 0.46 - 0.2 * far ? 1 : 0.18) * (0.5 + 0.6 * far) + (n2 > 0.8 ? 0.9 : 0), i = Math.floor(v + bayer(x, y) * 0.98) - 1; if (i >= 0) P[y * W2 + x] = T[Math.min(4, i)]; } yield; } D.floor = o.end(); yield; }
  { const GW = 380, GH = 240, o = mk(GW, GH), P = o.P, T = ['#5c2c50', '#9c4c5c', '#e08468', '#ffc890'].map(PK); for (let y = 0; y < GH; y++) { for (let x = 0; x < GW; x++) { const dx = (x - GW / 2) / 190, dy = (y - 160) / (y > 160 ? 80 : 150), c = 0.8 * flbNoise(x / 60, y / 6, 751) + 0.2 * flbNoise(x / 17, y / 3, 752), v = 4.3 * Math.exp(-(dx * dx * 2.2 + dy * dy * 1.9)) + 1.1 * (c - 0.5); const i = Math.floor(v + bayer(x, y) * 0.98) - 1; if (i >= 0) P[y * GW + x] = T[Math.min(3, i)]; } yield; } D.glow = o.end(); }
}
// ms: how long it may take over it this time. (A fight that starts from half on has them there at once)
function ygtWarm(ms = 3) { const D = YGT_DR; if (D.step > 3) return true; const G = D.gen || (D.gen = ygtWarmUp(D)), t0 = performance.now(); do { if (G.next().done) { D.step = 4; D.gen = null; return true; } } while (performance.now() - t0 < ms); return false; }

// ================================================================ WHERE THEY ARE
const YGT_BASE_G = { l: YGT_GT.l, r: YGT_GT.r, y: YGT_GT.y, up: 1, k: 0, flow: 0.1, jx: 0, shade: 0.1, gone: 0 };
function ygtGate(F, t) {
  if (!F || !F.ygtHalf) return null; if (F.ygG && F.ygG.t === t) return F.ygG; const a = ygtActNow(F, t), m = a && a.sf && a.sf.kd && a.sf.kd.m, s = a ? ygtT(a, t) : 0, was = F.ygG; let G;
  if (m === 'shut') {          // up, and in, and that's as far as they go
    const q = YGT_SD; if (s < q.up - 0.02) return null; const up = clamp((s - q.up) / (q.top - q.up), 0, 1), z = clamp((s - q.in) / (q.shut - q.in), 0, 1), k = Math.pow(z, 1.8), U = Math.pow(up, 0.82) * smooth(clamp(up / 0.08, 0, 1)), shk = s < q.top ? 1 : s > q.in && s < q.shut ? 1 : s < q.shut + 0.4 && s >= q.shut ? 1 - (s - q.shut) / 0.4 : 0;
    G = { l: lerp(YGT_GT.l - 52, YGT_GT.l, k), r: lerp(YGT_GT.r + 52, YGT_GT.r, k), y: YGT_GT.y, up: U, k: 0, flow: s < q.shut + 0.2 ? clamp((s - q.up) / 0.5, 0, 1) : Math.max(0.1, 1 - (s - q.shut - 0.2) / 1.6), jx: shk, shade: 0.1 * U, dawn: smooth(clamp((s - q.up) / 1.4, 0, 1)) };
  } else if (m === 'today') {
    const J = a.sf.kd, E = ygtEdge(J, s), nw = J.sh.find(([x, d, k]) => k > 0 && s >= x && s < x + d), T6 = J.shut, h = s - T6, end = J.sh[J.sh.length - 1], op = s > end[0]; let fl = 0.1 + 0.32 * smooth(clamp((s - 3.35) / 0.7, 0, 1)) + (nw ? 0.34 : 0); if (h > -0.42 && !op) fl = 1; if (op) fl = lerp(1, 0.1, clamp((s - end[0]) / 1.6, 0, 1));
    G = { l: E.l, r: E.r, y: E.y, up: 1, k: E.k, flow: fl, lid: h < -0.05 ? 0 : h < 0.04 ? (h + 0.05) / 0.09 : Math.pow(clamp(1 - (h - 0.04) / 1.7, 0, 1), 1.3), jx: nw ? 0.7 : h >= 0 && !op ? Math.max(0.35, 1 - h / 0.5) : op && s < end[0] + end[1] ? 0.5 : 0, shade: 0.1 + (0.5 + 0.22 * clamp((E.k - J.near) / (1 - J.near), 0, 1)) * smooth(clamp((s - 3.2) / 2.2, 0, 1)) * (op ? 1 - smooth(clamp((s - end[0]) / end[1], 0, 1)) : 1) };
  } else { G = Object.assign({}, YGT_BASE_G); if (was && was.t < t && t - was.t < 0.5) for (const c of ['l', 'r', 'y', 'flow', 'shade']) G[c] = was[c] + (G[c] - was[c]) * (1 - Math.exp(-(t - was.t) * 3.2)); }
  // the last of them sits down, and it opens
  if (F.ygOpenT != null && t > F.ygOpenT) { const z = clamp((t - F.ygOpenT) / 3.4, 0, 1), k = smooth(z); G.l = lerp(YGT_GT.l, -26, k); G.r = lerp(YGT_GT.r, AW + 26, k); G.flow = Math.max(G.flow, 0.6 * Math.sin(Math.PI * z)); G.jx = z < 1 && z > 0 ? 0.5 : 0; G.shade = 0.1 * (1 - k); G.gone = k; }
  G.t = t; if (G.dawn == null) G.dawn = 1; G.gone = G.gone || 0; G.lid = G.lid || 0; return (F.ygG = G);
}

// ================================================================ DRAWN
const ygtJit = (G, t, sd) => (G.jx > 0 && !(typeof Settings !== 'undefined' && Settings.motion === 'reduced') ? Math.round(1.3 * G.jx * Math.sin(t * 71 + sd * 2)) : 0);
// the light first: it comes between them, and lies along the ground. Everything either side of it's dark
function ygtLight(C, F, t) {
  const G = ygtGate(F, t), D = YGT_DR; if (!G || D.step < 4) return; const g = C.g, l = Math.round(G.l), r = Math.round(G.r), y = Math.round(G.y), w = r - l, dn = G.dawn * (1 - 0.55 * G.gone), sq = clamp(1 - w / 300, 0, 1), lid = G.lid, lit = dn * (1 - 0.7 * lid);
  g.save(); g.beginPath(); g.rect(l, -LPAD, w, y + LPAD); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = lit * (0.5 + 0.32 * sq); g.drawImage(D.glow, Math.round((l + r) / 2 - 190 + (G.gone ? 0 : 12)), y - 240);
  // what's coming down between them once they've met
  if (lid > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.86 * lid; g.fillStyle = '#4c3068'; g.fillRect(l, -LPAD, w, y + LPAD); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3; i++) { const H = 320, off = Math.floor((t * (430 + 90 * i)) % H); g.globalAlpha = Math.min(1, lid * 1.5) * [0.95, 0.8, 0.6][i]; for (let Y = -LPAD - H + off; Y < y; Y += H) g.drawImage(D.sand[i][1], 46 + i * 61, 0, w, H, l, Y, w, H); } } g.restore();
  // (what the sun does to wet sand)
  g.save(); g.beginPath(); g.moveTo(l, y); g.lineTo(r, y); g.lineTo(r + 0.3 * 150, y + 150); g.lineTo(l - 0.3 * 150, y + 150); g.closePath(); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = lit * (0.42 + 0.3 * sq); g.drawImage(D.floor, Math.round((l + r) / 2) - 260, y); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.86 * G.dawn * (1 - G.gone); const S = D.shade; g.beginPath(); g.rect(-LPAD, y, AW + 2 * LPAD, AH + LPAD - y); g.clip(); g.drawImage(S[0], l - 460, y - D.sup); g.drawImage(S[1], r, y - D.sup); g.restore();
}
// and it comes in over whoever's standing in it too
function ygtDim(C, F, t) { const G = ygtGate(F, t), D = YGT_DR; if (!G || D.step < 4 || G.shade < 0.02) return; const g = C.g; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(0.9, G.shade * 1.25) * G.dawn; g.drawImage(D.shade[0], Math.round(G.l) - 460 - 62, Math.round(G.y) - D.sup); g.drawImage(D.shade[1], Math.round(G.r) + 62, Math.round(G.y) - D.sup); g.restore(); }
function ygtDoors(q, F, t) {
  const G = ygtGate(F, t), D = YGT_DR; if (!G || D.step < 4) return; const y = Math.round(G.y), top = Math.round(y - YGT_DH * G.up), SH = 320; q.save(); q.beginPath(); q.rect(-60, -60, AW + 120, y + 60 + 1); q.clip(); q.imageSmoothingEnabled = false;
  for (let sd = 0; sd < 2; sd++) {
    const X = (sd ? Math.round(G.r) : Math.round(G.l) - YGT_DW) + ygtJit(G, t, sd); if (X > AW + 30 || X + YGT_DW < -30) continue; q.globalAlpha = 1; q.drawImage(D.c[sd], X, top);
    // what's running down it, the first of it slowest
    for (let i = 0; i < 3; i++) { const al = clamp(G.flow * 3 - i, 0, 1); if (al <= 0.03) continue; const off = Math.floor((t * (186 + 58 * i)) % SH); q.globalAlpha = 0.45 + 0.5 * al; q.save(); q.beginPath(); q.rect(X, Math.max(-40, top + 8), YGT_DW, y - Math.max(-40, top + 8) + 1); q.clip(); for (let Y = Math.max(-40, top + 8) - SH + off; Y < y; Y += SH) q.drawImage(D.sand[i][sd], X, Y); q.restore(); }
  }
  q.restore();
  // a line of it along the bottom, heaped, and jumping where it lands
  for (let sd = 0; sd < 2; sd++) {
    const x0 = sd ? Math.round(G.r) : Math.round(G.l), d = sd ? 1 : -1, j = ygtJit(G, t, sd), hp = D.heap[sd] || (D.heap[sd] = ygtHeap(sd)); q.drawImage(hp, sd ? x0 + j : x0 + j - 299, y - 9);
    if (G.flow > 0.12) { const n = Math.round(46 * G.flow), z = Math.floor(t * 24); for (let i = 0; i < n; i++) { const h = k => hash2(i, k + z * 7, 771 + sd), e = 200 * Math.pow(h(1), 1.6), x = x0 + d * e + j; q.fillStyle = YGT_SCH[h(3) > 0.6 ? 4 : h(3) > 0.25 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(y - 1 - 11 * G.flow * h(2) * h(4)), h(5) > 0.7 ? 2 : 1, 1); } }
  }
}
const ygtHeap = sd => { const c = document.createElement('canvas'); c.width = 300; c.height = 12; const g = c.getContext('2d'); for (let e = 0; e < 300; e++) { const x = sd ? e : 299 - e, h = 2 + 4 * flbNoise(e / 11, sd, 761) + 3 * Math.exp(-e / 26); for (let i = -1; i < h; i++) { g.fillStyle = YGT_SCH[clamp(Math.floor(0.4 + 2.6 * Math.exp(-e / 60) + (h - i < 1.4 ? 1.3 : 0) + bayer(x, i & 3)), 0, 4)]; g.fillRect(x, 10 - i, 1, 1); } } return c; };
const YGT_SCH = ['#4c3a5c', '#8c6474', '#c8947c', '#f4c49c', '#fff0d4'];
// put up once a fight, and again if the stage has been cleared
function ygtGateOn(F) {
  const V = View; if (!F || !F.ygtOn) return; if (F.ygtHalf) ygtWarm(1e9); else if (F.ygWm !== F.t) { F.ygWm = F.t; ygtWarm(); } if (!F.ygtHalf) return; if (!(V.props || []).some(o => o.ygtGt && o.F === F)) (V.props = V.props || []).push({ F, ygtGt: 1, t0: -1e9, t1: 1e9, y: tt => { const G = ygtGate(F, tt); return G ? G.y : 0; }, draw: (q, tt) => ygtDoors(q, F, tt) });
  if (F.ygPics && A6P.L.includes(F.ygPics)) return; F.ygPics = a6Pic(-1e9, 2e9, 'back', (C, s, t) => ygtLight(C, F, t), { z: -5 }); a6Pic(-1e9, 2e9, 'all', (C, s, t) => ygtDim(C, F, t), { z: -5 });
}

// ================================================================ THE SWORD DOESN'T COME DOWN. From half on whoever's got it keeps it going up out of one hand and into it again while they wait
const YGT_TS = { every: 2.6, up: 0.86, h: 92 };
const ygtTossK = (F, t) => { const T = F.ygTs; if (!T || t < T.t0 || t >= T.t0 + YGT_TS.up) return -1; return (t - T.t0) / YGT_TS.up; };
// (whoever's got it is standing about: is it time?)
function ygtTossTick(v, p, t) {
  const F = View.F; if (!F.ygtHalf || !F.ygt || F.ygt.st !== 'held' || F.ygt.who !== v.u || F.act || F.over || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) { if (F.ygt && F.ygt.who === v.u) F.ygTw = t; return; } const Y = F.ygtFly; if (Y && t < Y.tc + 0.3) { F.ygTw = t; return; }
  const T = F.ygTs; if (!T || t > T.t0 + YGT_TS.up) { if (F.ygTw == null || F.ygTw > t) F.ygTw = t; if (t - Math.max(F.ygTw, T ? T.t0 + YGT_TS.up : 0) > YGT_TS.every - YGT_TS.up) { F.ygTs = { t0: t, u: v.u }; F.ygTw = t; Sfx.play('ygtWhir', 0, { L: YGT_TS.up, n: 5, g: 0.5 }); Sfx.play('ygtCatch', YGT_TS.up, { g: 0.4 }); } else { const w = t - Math.max(F.ygTw, T ? T.t0 + YGT_TS.up : 0) - (YGT_TS.every - YGT_TS.up) + 0.3; if (w > 0) { const z = Math.sin(Math.PI * 0.5 * clamp(w / 0.3, 0, 1)); p.ry += 9 * z; p.hy += 2 * z; p.cy += 2.4 * z; } } }
  const k = ygtTossK(F, t), J = F.ygTs; if (J && J.u === v.u) { const s = t - J.t0, u = clamp(1 - s / 0.24, 0, 1), c = s - YGT_TS.up; if (s < 0.24) { p.ry -= 16 * Math.sin(Math.PI * Math.min(1, (0.24 - s) / 0.24 + 0.24)); void u; } if (k >= 0.06) { p.op = 1; p.tip -= 7 * Math.sin(Math.PI * k); } if (c >= 0 && c < 0.26) { const z = Math.sin(Math.PI * c / 0.26); p.ry += 8 * z; p.hy += 1.6 * z; p.cy += 2 * z; } }
}
{
  const s0 = ygtSwordAt; ygtSwordAt = function (F, t) {
    if (F.ygC && F.ygC.t === t) return F.ygC.S; let S = s0(F, t); const T = F.ygTs; if (!T) return S;
    // it's still up there when something starts: it's in their hand a moment later, not at once
    if (S && S.held === T.u) {
      const k = ygtTossK(F, t); if (k >= 0) { const len = S.len ?? 1, cx = S.x + Math.cos(S.a * D2R) * YGT_CM * len, cy = S.y + Math.sin(S.a * D2R) * YGT_CM * len, turn = S.d > 0 ? -360 : 360, an = S.a + turn * k, up = 4 * YGT_TS.h * k * (1 - k); S = { x: cx - Math.cos(an * D2R) * YGT_CM, y: cy - up - Math.sin(an * D2R) * YGT_CM, a: an, len: lerp(len, 1, Math.min(1, 5 * Math.min(k, 1 - k))), dep: S.dep + 0.03, fly: true, toss: true, v: null, floor: 1e9 }; }
    } else if (S && !S.fly && t < T.t0 + YGT_TS.up) F.ygTs = null; F.ygC = { t, S }; F.ygWas = S; return S;
  };
}
