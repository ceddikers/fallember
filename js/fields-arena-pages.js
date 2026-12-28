'use strict';
// THE PAGE (Margin, Light round 3): you're standing in a comic. Three panels with black between them: rooftops up top, the crossing you're on, and the next street over. She stands in the gap. arpages the first page, arpagesdark the next one (everything's the other way round, and the sky's magenta), arpagesend the first one again with a hole torn in it and a real morning behind. The painting worker loads it too. Names start with mgp.
{
  const X8 = 8, PA = [[-8, -8], [397, -8], [387, 194], [-8, 194]], PB = [[-8, 202], [386, 202], [379, 341], [-8, 341]], PC = [[520, -8], [648, -8], [648, 341], [507, 341]], PD = [[-8, 349], [230, 349], [226, 368], [-8, 368]], PE = [[238, 349], [648, 349], [648, 368], [234, 368]];
  const inQ = (P, x, y) => { let k = true; for (let i = 0; i < 4 && k; i++) { const a = P[i], b = P[(i + 1) % 4]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) k = false; } return k; };
  // the dots they print grey with. v: how dark, 0 to 1
  const tone = (x, y, v, s = 4) => { const u = (x + y) * 0.7071 / s, w = (x - y) * 0.7071 / s, a = u - Math.floor(u) - 0.5, b = w - Math.floor(w) - 0.5; return a * a + b * b < v * 0.371; };
  // the street, how light it is at every dot (0 black, 1 white)
  function scene() {
    const W = 656, H = 376, V = new Float32Array(W * H), S = new Uint8Array(W * H), set = (x, y, v) => { x = Math.round(x) + X8; y = Math.round(y) + X8; if (x >= 0 && y >= 0 && x < W && y < H) { V[y * W + x] = v; S[y * W + x] = 1; } }, box = (x0, y0, x1, y1, v) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, v); };
    const line = (x0, y0, x1, y1, v, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) set(lerp(x0, x1, i / n) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? k : 0), lerp(y0, y1, i / n) + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : k), v); };
    // sky: darker the higher up, long thin clouds, and lines that all run at one place
    for (let y = -8; y < 202; y++) for (let x = -8; x < 648; x++) { const c = axfF(x / 70 + y * 0.012, y / 9, 1201, 3), d = Math.hypot(x - 236, (y - 168) * 1.3), an = (Math.atan2((y - 168) * 1.3, x - 236) / TAU + 1) * 150, i = Math.floor(an), f = Math.abs(an - i - 0.5) * 2, h = hash2(i % 150, 1, 1203); let v = 0.16 + 0.62 * Math.pow(clamp(y / 196, 0, 1), 1.3); if (c > 0.6 && y > 24) v = Math.min(1, v + 0.4); if (d > 118 + 170 * h && f < 0.16 + 0.5 * h * clamp((d - 150) / 260, 0, 1)) v = 0; set(x, y, v); }
    // roofs a long way off, then nearer ones, black with their windows on
    for (let i = -1; i < 40; i++) { const x = i * 17 - 6, h = 22 + 40 * hash2(i, 1, 1205) * (0.4 + 0.6 * Math.min(1, Math.abs(x - 240) / 150)); box(x, Math.round(202 - h), x + 17, 202, 0.42); for (let y = 206 - h; y < 198; y += 5) for (let k = 3; k < 15; k += 4) if (hash2(i * 7 + k, y | 0, 1207) > 0.5) box(x + k, Math.round(y), x + k + 2, Math.round(y) + 2, 1); }
    for (const [x, w, h, s] of [[-8, 44, 132, 1], [38, 34, 92, 2], [74, 42, 66, 3], [118, 26, 42, 4], [318, 30, 60, 5], [350, 40, 104, 6], [500, 52, 150, 7], [556, 40, 98, 8], [600, 54, 184, 9]]) { const y0 = 202 - h; box(x, y0, x + w, 202, 0); line(x, y0, x, 202, 1); line(x, y0, x + w, y0, 1); for (let y = y0 + 7; y < 198; y += 8) for (let k = 5; k < w - 5; k += 7) { const o = hash2(k + s * 31, y, 1209); if (o > 0.56) box(x + k, y, x + k + 4, y + 5, o > 0.7 ? 1 : 0.55); } if (s % 3 === 1) { line(x + w * 0.6, y0 - 22, x + w * 0.6, y0, 0, 2); line(x + w * 0.6 - 7, y0 - 15, x + w * 0.6 + 8, y0 - 15, 0); } if (s % 3 === 0) { box(x + 8, y0 - 12, x + 24, y0, 0); line(x + 8, y0 - 12, x + 24, y0 - 12, 1); } }
    // poles and wires
    const pole = (x, y0, y1, k) => { box(x - 2 * k, y0, x + 2 * k, y1, 0); line(x - 2 * k, y0, x - 2 * k, y1, 1); for (const [o, l] of [[8, 18], [18, 13]]) { box(x - l * k, y0 + o * k, x + l * k, y0 + o * k + 2 * k, 0); line(x - l * k, y0 + o * k - 1, x + l * k, y0 + o * k - 1, 1); for (const s of [-1, -0.55, 0.55, 1]) box(Math.round(x + s * (l - 2) * k) - 1, y0 + o * k - 4 * k, Math.round(x + s * (l - 2) * k) + k, y0 + o * k, 0); } box(x + 2 * k, y0 + 24 * k, x + 8 * k, y0 + 34 * k, 0); line(x + 8 * k, y0 + 24 * k, x + 8 * k, y0 + 34 * k, 1); };
    const wire = (x0, y0, x1, y1, s) => { const n = Math.abs(x1 - x0); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + s * 4 * u * (1 - u); set(x, y - 1, 1); set(x, y, 0); } };
    for (const [a, b, c, d, s] of [[-8, 60, 166, 90, 12], [-8, 70, 182, 90, 16], [-8, 84, 170, 100, 14], [166, 90, 580, 46, 26], [182, 90, 600, 46, 30], [170, 100, 584, 64, 30], [580, 46, 660, 34, 5], [600, 46, 660, 40, 5]]) wire(a, b, c, d, s); pole(174, 84, 202, 1); pole(590, 40, 341, 2);
    // the street: a crossing, a kerb, black at the bottom
    for (let y = 202; y < 368; y++) for (let x = -8; x < 648; x++) { const d = (y - 150) / 138, u = (x - 268) / d, n = axfF(x / (9 + 5 * d), y / 3, 1211, 2); let v = 0.36 + 0.14 * n; if (y > 246 && y < 312 && ((u / 38) % 1 + 1) % 1 < 0.52) v = n > 0.66 ? 0.6 : 0.96; if (y === 246 || y === 312) v = 0; if (y < 213) v = y < 206 ? 0.7 : 0.1; if (y === 213) v = 1; if (y > 312) v = Math.max(0, 0.36 - (y - 312) / 70); if (n > 0.76) v *= 0.3; set(x, y, v); }
    return { V, S, W, H };
  }
  let KEPT = null;
  const place = o => function (g, W, H) {
    const { V } = KEPT || (KEPT = scene()), neg = !!o.dark, INK = PK('#050507'), GAP = neg ? PK('#b9b3a8') : INK, PAPER = ['#a7a198', '#b9b3a8'].map(PK), DK = [PK('#050507'), PK('#101016')], MAG = ['#5c0838', '#94105c', '#d01878'].map(PK), P = [PA, PB, PC, PD, PE];
    const hole = o.end ? (x, y) => { const a = Math.atan2(y - 78, (x - 214) * 0.62), r = Math.hypot((x - 214) * 0.62, y - 78), e = 84 + 18 * axfN(a * 5 + 20, 1, 1221) + 9 * axfN(a * 17 + 60, 2, 1223); return r - e; } : null, SKY = o.end ? axfR(['#2c5cb0', '#4080cc', '#64a4e0', '#94c8ec', '#c8e0ec', '#fce4c4', '#ffc890']) : null, CL = o.end ? axfR(['#e8a888', '#f8d0b0', '#fff0dc', '#ffffff']) : null;
    g.drawImage(axfImg(W, H, (x, y) => {
      if (hole && y < 196 && x < 396) { const e = hole(x, y); if (e < 0) { const c = axfF(x / 46, y / 15 + 3, 1231, 4), v = y / 196 * 5.4; return c > 0.54 ? axfPick(CL, clamp((c - 0.54) * 16 + (y < 90 ? 0.4 : 0), 0, 3), x, y) : axfPick(SKY, v, x, y); } if (e < 5 + 3 * axfN(x / 5, y / 5, 1225)) return PK(e < 1.2 ? '#8c8478' : '#ece6da'); if (e < 11 && tone(x, y, 0.5, 3)) return INK; }
      let k = -1; for (let i = 0; i < 5; i++) if (inQ(P[i], x, y)) { k = i; break; } if (k < 0) return GAP;
      const v = V[(y + X8) * W + x + X8], low = clamp((y - 296) / 60, 0, 1); let ink = v < 0.06 ? 1 : v > 0.94 ? 0 : tone(x, y, 1 - v, k === 1 ? 5 : 4) ? 1 : 0; if (k === 1 && !neg && tone(x + 2, y + 1, low * 0.9, 4)) ink = 1; if (k > 2) ink = tone(x, y, 0.5, 4) ? 1 : 0;
      if (!neg) return ink ? INK : PAPER[v > 0.94 ? 1 : 0];
      if (k === 1) return v > 0.94 ? (tone(x, y, 0.5, 3) ? PK('#8c867e') : DK[1]) : ink ? DK[0] : v < 0.5 ? DK[1] : PK('#4c4850'); return v > 0.94 ? PK('#c8c2b6') : ink ? DK[0] : y < 150 ? MAG[v > 0.62 ? 2 : v > 0.4 ? 1 : 0] : MAG[2];
    }, X8, X8), 0, 0);
    // the edges of the panels
    for (const Q of P) for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4]; axfLn(g, a[0] + X8, a[1] + X8, b[0] + X8, b[1] + X8, neg ? '#050507' : '#e4ded2', 1); }
  };
  axfPlace('arpages', { name: 'The Page', sun: { x: 236, y: -320 }, sunCol: [236, 232, 224], amb: [1, 1, 1], paint: place({}) });
  axfPlace('arpagesdark', { name: 'The Next Page', sun: { x: 236, y: -320 }, sunCol: [255, 150, 206], amb: [1.02, 0.97, 1.01], paint: place({ dark: 1 }) });
  axfPlace('arpagesend', { name: 'The Page', sun: { x: 214, y: 90 }, sunCol: [255, 226, 190], amb: [1.02, 1.01, 1], paint: place({ end: 1 }) });
}
