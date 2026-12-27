'use strict';
// THE PAPER (docs/plan/88-arena-salt-glass-last.md 6.1, The Last, round 1: the Ink Master, 2026-12-27): the brush, the five animals and the place. Everything here is painted the way ink is: a few long strokes that run dry at the end, washes with a dark edge where they dried, and paper left open.
// The painting worker loads this too, so what's in the landscape and what gets up out of it are the same strokes. Rules: js/foes/ar-ink-moves.js. Her: ar-ink.js. Paint in the air: ar-ink-fx.js. The page, and the roll: ar-ink-up.js, ar-ink-big.js. Names start with pap (PAP_).
//
//   papInk(W, H)             a picture made of how much ink is where (D, 0 nothing, 1 bare paper, up to 231 black, 232 to 239 the one drop of red in it, 240 and up the wet shine). begin(x, y), end(q, look), show(q, dx, dy). look: a name in PAP_LOOK
//   papWay(pts, n)           a smooth way through [x, y, half as wide as the brush is there]
//   papStroke(B, way, kind, ink, o)   one stroke. kind: how the brush was loaded (PAP_KIND). o.to: how much of it's been painted yet, 0..1 · o.cut: 1 it takes ink away again (paper through black) · o.shine: 0..1 wet
//   papFill(B, pts, ink)     bare paper (or a flat wash) inside a shape, over whatever was there
//   papTiger, papCarp, papCrane, papSnake, papSun   the animals: (B, P, o), P a set of numbers. PAP_LIE has the ones they lie in the landscape with
const PAP_LOOK = {
  // on white paper: ink
  ink: { T: ['#f3ecdd', '#e0d9cb', '#bfbab2', '#93919a', '#64646f', '#3d3d4a', '#20202b', '#0d0d15'], S: ['#7f8fb0', '#dfe8fa'], A: '#c8281e' },
  // the drop of red on it
  sun: { T: ['#f3ecdd', '#f7d3c2', '#f3a892', '#ea7560', '#dd4a38', '#c92c22', '#a81a18', '#7c0e12'], S: ['#ff9a80', '#fff0e4'], A: '#fff0e4' },
  // on black paper: white, and red
  white: { T: ['#191822', '#2c2b38', '#4c4b5a', '#7b7a88', '#aaa8b0', '#d2cfd0', '#efeae0', '#fffcf2'], S: ['#dfe4f2', '#ffffff'], A: '#e8402a' },
  red: { T: ['#1c1118', '#3a1019', '#64131b', '#8f1a1d', '#bb2820', '#df4028', '#fa6a3c', '#ff9c66'], S: ['#ffc8a0', '#fff6ec'], A: '#ffe6c0' },
}, PAP_STEP = [0, 22, 54, 92, 132, 168, 198, 218], PAP_CACHE = {};
// a look as 256 colors, one for each amount of ink
function papLook(n) { let R = PAP_CACHE[n]; if (R) return R; const K = PAP_LOOK[n], T = K.T.map(PK), S = K.S.map(PK); R = new Uint32Array(256); R.T = T; R.S = S; for (let i = 1; i < 256; i++) { let k = 0; while (k < 7 && i >= PAP_STEP[k + 1]) k++; R[i] = i >= 232 && i < 240 ? PK(K.A) : T[k]; } return (PAP_CACHE[n] = R); }
// how wet it is right now (0..1): the shine that runs along the top edge of a stroke (amounts 240 to 255, each a little further along it). thick: paint laid on so fat that it never stops shining
function papWet(R, t, wet, thick) { const T = thick ? 0.4 : 0.26 * wet; for (let i = 0; i < 16; i++) { const z = ((i / 16 - t * (thick ? 0.55 : 0.3)) % 1 + 1) % 1; R[240 + i] = z < T ? (z > T * 0.3 && z < T * 0.75 ? R.S[1] : R.S[0]) : R.T[thick ? 5 : 7]; } return R; }
function papInk(W, H) {
  const D = new Uint8Array(W * H), B = { D, W, H, ox: 0, oy: 0, x0: W, y0: H, x1: 0, y1: 0, old: null, c: null, cut: null };
  B.begin = (x, y) => { for (let j = B.y0; j < B.y1; j++) D.fill(0, j * W + B.x0, j * W + B.x1); B.old = B.x1 > B.x0 ? [B.x0, B.y0, B.x1, B.y1] : null; B.x0 = W; B.y0 = H; B.x1 = B.y1 = 0; B.ox = Math.round(x); B.oy = Math.round(y); return B; };
  B.box = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0) - B.ox); y0 = Math.max(0, Math.floor(y0) - B.oy); x1 = Math.min(W, Math.ceil(x1) - B.ox); y1 = Math.min(H, Math.ceil(y1) - B.oy); if (x1 <= x0 || y1 <= y0) return false; if (x0 < B.x0) B.x0 = x0; if (y0 < B.y0) B.y0 = y0; if (x1 > B.x1) B.x1 = x1; if (y1 > B.y1) B.y1 = y1; return true; };
  B.put = (x, y, d, over) => { x = Math.round(x) - B.ox; y = Math.round(y) - B.oy; if (x < 0 || y < 0 || x >= W || y >= H || (B.cut && y > B.cut[x])) return; if (x < B.x0) B.x0 = x; if (y < B.y0) B.y0 = y; if (x >= B.x1) B.x1 = x + 1; if (y >= B.y1) B.y1 = y + 1; const i = y * W + x; if (over || d > D[i]) D[i] = d; };
  // into a picture of its own, colored
  B.end = (q, look) => {
    if (!B.c) { B.c = document.createElement('canvas'); B.c.width = W; B.c.height = H; B.g = B.c.getContext('2d'); B.im = new ImageData(W, H); B.P = new Uint32Array(B.im.data.buffer); } const R = typeof look === 'string' || !look ? papLook(look || 'ink') : look, P = B.P, o = B.old, x0 = o ? Math.min(o[0], B.x0) : B.x0, y0 = o ? Math.min(o[1], B.y0) : B.y0, x1 = o ? Math.max(o[2], B.x1) : B.x1, y1 = o ? Math.max(o[3], B.y1) : B.y1;
    if (x1 <= x0) return B; for (let j = y0; j < y1; j++) { const a = j * W; for (let i = a + x0, e = a + x1; i < e; i++) P[i] = R[D[i]]; } B.g.putImageData(B.im, 0, 0, x0, y0, x1 - x0, y1 - y0); if (q) B.show(q); return B;
  };
  B.show = (q, dx = 0, dy = 0) => { if (B.c && B.x1 > B.x0) { const w = B.x1 - B.x0, h = B.y1 - B.y0; q.drawImage(B.c, B.x0, B.y0, w, h, B.ox + B.x0 + Math.round(dx), B.oy + B.y0 + Math.round(dy), w, h); } };
  return B;
}
// ---------------------------------------------------------------- the brush
// run: how far it goes before it runs dry (1: it doesn't) · var: how much that differs from hair to hair · gap: how dry it is to begin with · fr: how long the gaps are (more: shorter) · rag: how ragged its edges are · rim: darker at the edge, where a wash dried · blot: how uneven
const PAP_KIND = {
  wet: { run: 1.3, var: 0.25, gap: 0, fr: 7, rag: 0.1, rim: 0, blot: 0.1 }, full: { run: 0.95, var: 0.5, gap: 0.02, fr: 7, rag: 0.12, rim: 0, blot: 0.16 }, half: { run: 0.62, var: 0.7, gap: 0.08, fr: 8, rag: 0.16, rim: 0, blot: 0.3 },
  dry: { run: 0.3, var: 0.8, gap: 0.2, fr: 9, rag: 0.22, rim: 0, blot: 0.35 }, scrub: { run: 0.12, var: 0.5, gap: 0.34, fr: 13, rag: 0.4, rim: 0, blot: 0.4 }, wash: { run: 1.5, var: 0, gap: 0, fr: 4, rag: 0.12, rim: 0.42, blot: 0.22 }, line: { run: 1.2, var: 0.5, gap: 0.02, fr: 9, rag: 0.05, rim: 0, blot: 0.12 },
}, PAP_TX = {}, PAP_L = 220, PAP_V = 56;
function papTx(kind) {
  let T = PAP_TX[kind]; if (T) return T; const K = PAP_KIND[kind], L = PAP_L, V = PAP_V, sd = 31 + Object.keys(PAP_KIND).indexOf(kind) * 13; T = new Uint8Array(L * V);
  for (let v = 0; v < V; v++) {
    const e = (v + 0.5) / V * 2 - 1, hair = flbNoise(v * 0.42, 3, sd), h2 = hash2(v, 5, sd), run = K.run + K.var * (0.6 * (hair - 0.5) + 0.7 * (h2 - 0.5));
    for (let u = 0; u < L; u++) {
      const a = u / L, wet = 1 - smooth(clamp((a - run + 0.22) / 0.44, 0, 1)), g = 0.7 * flbNoise(a * K.fr, v * 0.58, sd + 2) + 0.3 * flbNoise(a * K.fr * 3.1, v * 1.1, sd + 3); if (g > wet * 1.3 - K.gap * 0.6 + 0.04 + (K.gap ? (1 - K.gap) * 0.25 * wet : 0)) continue;
      const rag = 1 - K.rag * flbNoise(a * 26 + (e > 0 ? 40 : 0), 1, sd + 4) - (h2 - 0.5) * 0.02; if (Math.abs(e) > rag) continue; let d = 1 - K.blot * flbNoise(a * 9, v * 0.12, sd + 5) - 0.12 * (1 - hair); if (g > wet * 1.3 - K.gap * 0.6 - 0.1) d *= 0.72; if (K.rim && Math.abs(e) > rag - 0.12) d *= 1 + K.rim; T[u * V + v] = clamp(Math.round(d * 255), 1, 255);
    }
  }
  return (PAP_TX[kind] = T);
}
// [[x, y, w] ...] -> a smooth line of them, n to each stretch, as one flat list
function papWay(P, n = 8) {
  const m = P.length - 1, out = new Float64Array((m * n + 1) * 3); let k = 0; for (let i = 0; i < m; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; for (let f = 0; f < 3; f++) out[k++] = 0.5 * (2 * b[f] + (c[f] - a[f]) * u + (2 * a[f] - 5 * b[f] + 4 * c[f] - d[f]) * u2 + (3 * b[f] - a[f] - 3 * c[f] + d[f]) * u3); } } for (let f = 0; f < 3; f++) out[k++] = P[m][f]; return out;
}
// o.to o.from: this much of it (where it's already gone it runs to a point) · o.cut: it takes ink away · o.shine: 0..1 how wet it still is: a cold line along its upper edge · o.flip: the other way up, so two strokes don't dry alike · o.lay: over whatever's there instead of into it · o.t: moves the shine along
function papStroke(B, S, kind, ink, o) {
  const T = PAP_TX[kind] || papTx(kind), n = S.length / 3 - 1; if (n < 1) return; let len = 0; const D = B.D, W = B.W, H = B.H, OX = B.ox, OY = B.oy, L = PAP_L, V = PAP_V, to = o && o.to != null ? o.to : 1, from = (o && o.from) || 0, cut = o && o.cut, lay = o && o.lay, sh = (o && o.shine) || 0, flip = o && o.flip ? -1 : 1, sol = kind === 'wet' || kind === 'full', sT = (o && o.t) || 0, CT = B.cut || null, tp = Math.min(0.3, (1 - from) * 0.7); if (to <= from) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i <= n; i++) { const x = S[i * 3], y = S[i * 3 + 1], w = S[i * 3 + 2] + 1; if (x - w < x0) x0 = x - w; if (x + w > x1) x1 = x + w; if (y - w < y0) y0 = y - w; if (y + w > y1) y1 = y + w; if (i) len += Math.hypot(x - S[i * 3 - 3], y - S[i * 3 - 2]); } if (len < 0.5 || !B.box(x0 - 1, y0 - 1, x1 + 2, y1 + 2)) return;
  let run = 0, px = 0, py = 0, has = false; for (let i = 0; i < n; i++) {
    const a = i * 3, ax = S[a], ay = S[a + 1], aw = S[a + 2], bx = S[a + 3], by = S[a + 4], bw = S[a + 5], ex = bx - ax, ey = by - ay, l = Math.sqrt(ex * ex + ey * ey); if (l < 1e-6) continue; const u0 = run / len, u1 = (run + l) / len; run += l; if (u1 < from || u0 > to) continue;
    // the way across it at both ends of this bit, so a bend has no gaps
    let nx0 = -ey / l, ny0 = ex / l, nx1 = nx0, ny1 = ny0; if (has) { nx0 = (px + nx0) / 2; ny0 = (py + ny0) / 2; } if (i < n - 1) { const cx = S[a + 6] - bx, cy = S[a + 7] - by, cl = Math.sqrt(cx * cx + cy * cy) || 1; nx1 = (nx1 - cy / cl) / 2; ny1 = (ny1 + cx / cl) / 2; } px = -ey / l; py = ex / l; has = true;
    const w = Math.max(aw, bw), bend = Math.abs(nx1 - nx0) + Math.abs(ny1 - ny0), q = sol && w > 2.4 ? 1.02 * (Math.abs(ex) + Math.abs(ey)) / l : sol ? 1.05 : 1.13, m = Math.max(1, Math.ceil((l + bend * w) * q));
    for (let s = 0; s < m; s++) {
      const z = s / m, u = u0 + (u1 - u0) * z; if (u < from || u > to) continue; let ww = aw + (bw - aw) * z; if (from > 0 && u - from < tp) ww *= (u - from) / tp; if (to < 1) { const e = (to - u) * len / ww; if (e < 1) ww *= Math.sqrt(e * (2 - e)); } if (ww < 0.25) continue; const nx = (nx0 + (nx1 - nx0) * z) * ww, ny = (ny0 + (ny1 - ny0) * z) * ww, h = Math.max(1, Math.ceil(ww * q)), k = 1 / h, g = sh > 0 && ww > 1.5 ? 240 + (((u * len * 0.02 + sT) % 1) * 16 | 0) : 0, up = ny < 0 ? 1 : -1, g0 = up > 0 ? 0.4 : -0.4 - (sh > 1 ? 2.3 : 1.3) / ww, g1 = up > 0 ? 0.4 + (sh > 1 ? 2.3 : 1.3) / ww : -0.4;
      papRow(D, W, H, CT, T, Math.min(L - 1, (u * L) | 0) * V, ax + ex * z - nx - OX + 0.5, ay + ey * z - ny - OY + 0.5, nx * k, ny * k, 2 * h, flip > 0 ? 0 : V - 0.001, flip * V * 0.5 * k * 0.9999, ink, cut ? 1 : 0, lay ? 1 : 0, g, h * (1 + g0), h * (1 + g1));
    }
  }
}
// one row of hairs across a stroke (x, y at its one edge, dx dy a step). The innermost loop of everything here, so: plain numbers only
function papRow(D, W, H, CT, T, ui, x, y, dx, dy, n, v, dv, ink, cut, lay, g, g0, g1) {
  for (let j = 0; j <= n; j++, x += dx, y += dy, v += dv) {
    const t = T[ui + (v | 0)]; if (t === 0) continue; const X = x | 0, Y = y | 0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (CT !== null && Y > CT[X]) continue; const p = Y * W + X; if (cut === 1) { D[p] = 1; continue; }
    let d = (t * ink) >> 8; if (d > 231) d = 231; if (d < 2) d = 2; if (g !== 0 && j > g0 && j < g1 && t > 110 && d > 104) d = g; if (lay === 1 || d > D[p]) D[p] = d;
  }
}
// inside of a shape [[x, y] ...], flat. o.keep: only where there's nothing yet
function papFill(B, P, ink, o) {
  const n = P.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } if (!B.box(x0, y0, x1 + 1, y1 + 1)) return; const D = B.D, W = B.W, ya = Math.max(0, Math.floor(y0) - B.oy), yb = Math.min(B.H - 1, Math.ceil(y1) - B.oy), X = [], keep = o && o.keep, add = o && o.add, CT = B.cut;
  for (let y = ya; y <= yb; y++) { const Y = y + B.oy + 0.5; X.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j]; if ((a[1] > Y) !== (b[1] > Y)) X.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) { const a = Math.max(0, Math.round(X[i]) - B.ox), b = Math.min(W, Math.round(X[i + 1]) - B.ox); for (let x = a; x < b; x++) { const p = y * W + x; if ((CT && y > CT[x]) || (keep && D[p])) continue; if (add) { if (D[p] < ink) D[p] = ink; } else D[p] = ink; } } }
}
// the outline of something that's thick here and thin there: down one side of a way and back up the other, as a shape for papFill
function papBody(S, k = 1) { const n = S.length / 3, A = [], Z = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, dx = S[b] - S[a], dy = S[b + 1] - S[a + 1], l = Math.hypot(dx, dy) || 1, w = S[i * 3 + 2] * k; A.push([S[i * 3] - dy / l * w, S[i * 3 + 1] + dx / l * w]); Z.push([S[i * 3] + dy / l * w, S[i * 3 + 1] - dx / l * w]); } return A.concat(Z.reverse()); }
// a skin with a pattern on it, wrapped round a way: T { L, V, T, px } T.px: how long one length of the pattern is (0: once over the whole of it). Always over whatever's there. o.to o.from o.ink
function papWrap(B, S, T, o) {
  const n = S.length / 3 - 1, D = B.D, W = B.W, H = B.H, OX = B.ox, OY = B.oy, L = T.L, V = T.V, X = T.T, ink = (o && o.ink) || 255, to = o && o.to != null ? o.to : 1, from = (o && o.from) || 0, dim = (o && o.dim) || 0, CT = B.cut || null, k = (o && o.s) || 1; let len = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i <= n; i++) { const x = S[i * 3], y = S[i * 3 + 1], w = S[i * 3 + 2] + 1; if (x - w < x0) x0 = x - w; if (x + w > x1) x1 = x + w; if (y - w < y0) y0 = y - w; if (y + w > y1) y1 = y + w; if (i) len += Math.hypot(x - S[i * 3 - 3], y - S[i * 3 - 2]); } if (len < 0.5 || !B.box(x0 - 1, y0 - 1, x1 + 2, y1 + 2)) return;
  let run = 0, px = 0, py = 0, has = false; for (let i = 0; i < n; i++) {
    const a = i * 3, ax = S[a], ay = S[a + 1], aw = S[a + 2], bx = S[a + 3], by = S[a + 4], bw = S[a + 5], ex = bx - ax, ey = by - ay, l = Math.sqrt(ex * ex + ey * ey); if (l < 1e-6) continue; const r0 = run; run += l; if (run / len < from) continue; let nx0 = -ey / l, ny0 = ex / l, nx1 = nx0, ny1 = ny0; if (has) { nx0 = (px + nx0) / 2; ny0 = (py + ny0) / 2; } if (i < n - 1) { const cx = S[a + 6] - bx, cy = S[a + 7] - by, cl = Math.sqrt(cx * cx + cy * cy) || 1; nx1 = (nx1 - cy / cl) / 2; ny1 = (ny1 + cx / cl) / 2; } px = -ey / l; py = ex / l; has = true;
    const w = Math.max(aw, bw), bend = Math.abs(nx1 - nx0) + Math.abs(ny1 - ny0), q = 1.02 * (Math.abs(ex) + Math.abs(ey)) / l, m = Math.max(1, Math.ceil((l + bend * w) * q));
    for (let s = 0; s < m; s++) {
      const z = s / m, d = r0 + l * z, u = d / len; if (u < from) continue; const mul = u > to ? dim : 1; if (u > to && !dim) return; const ww = aw + (bw - aw) * z; if (ww < 0.3) continue; const nx = (nx0 + (nx1 - nx0) * z) * ww, ny = (ny0 + (ny1 - ny0) * z) * ww, h = Math.max(1, Math.ceil(ww * q)), g = 1 / h;
      papSkinRow(D, W, H, CT, X, (T.px ? ((d / k / T.px) * L | 0) % L : Math.min(L - 1, (u * L) | 0)) * V, ax + ex * z - nx - OX + 0.5, ay + ey * z - ny - OY + 0.5, nx * g, ny * g, 2 * h, V * 0.5 * g * 0.9999, ink * mul);
    }
  }
}
function papSkinRow(D, W, H, CT, T, ui, x, y, dx, dy, n, dv, ink) {
  let v = 0; for (let j = 0; j <= n; j++, x += dx, y += dy, v += dv) { const X = x | 0, Y = y | 0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (CT !== null && Y > CT[X]) continue; const t = T[ui + (v | 0)]; let q = t; if (t < 232 || t > 239) { q = (t * ink) >> 8; if (q > 231) q = 231; } D[Y * W + X] = q < 1 ? 1 : q; }
}
// ---------------------------------------------------------------- the hand that paints an animal
// Everything about one is in its own px (facing left, y up is less), and the hand puts it where it is: x, y, how big (s), which way round (dir 1: facing left as it's painted, -1: right), turned by a (radians) about (ox, oy).
// h.w: a stroke through points · h.f, h.blob: bare paper inside a shape · h.limb: a leg or a neck: paper inside, a bold line down one side and a broken one down the other
// o.prog: how far she's got with it (0..1): what isn't painted yet is there as a pale line (o.pale of its ink) · o.dark: all of its ink times this · o.shine: wet
function papHand(B, P, o = {}) {
  const s = P.s || 1, d = P.dir || 1, a = P.a || 0, c = Math.cos(a), z = Math.sin(a), ox = P.ox || 0, oy = P.oy || 0, G = o.count || (o.count = { n: 0 }), N = o.N || 130, pg = o.prog, pale = o.pale ?? 0.3, H = { B, s, dark: o.dark || 1, shine: o.shine || 0, o };
  H.at = (x, y) => { const u = x - ox, v = y - oy; return [P.x + d * s * (ox + u * c - v * z), P.y + s * (oy + u * z + v * c)]; };
  H.way = (L, n = 6) => papWay(L.map(p => { const q = H.at(p[0], p[1]); return [q[0], q[1], (p[2] ?? 1) * s]; }), n);
  // (one stroke, wherever it's been worked out)
  H.put = (S, kind, ink, q) => { const n = G.n++, k = ink * H.dark, f = Object.assign({ shine: H.shine, flip: n % 2 }, q); if (pg == null) return papStroke(B, S, kind, Math.min(255, k), f); const e = clamp((pg * (N + 9) - n) / 9, 0, 1); if (e < 1 && pale > 0) papStroke(B, S, kind, Math.max(24, k * pale), Object.assign({}, f, { shine: 0 })); if (e > 0) papStroke(B, S, kind, Math.min(255, k), Object.assign({}, f, { to: e })); };
  H.w = (L, kind, ink, q) => H.put(H.way(L, (q && q.n) || 5), kind, ink, q);
  H.f = (L, ink = 1, q) => papFill(B, L.map(p => H.at(p[0], p[1])), ink, q);
  // a closed shape with soft corners
  H.blob = (L, ink = 1, q) => { const n = L.length, out = []; for (let i = 0; i < n; i++) { const a0 = L[(i + n - 1) % n], b = L[i], c0 = L[(i + 1) % n], e = L[(i + 2) % n]; for (let j = 0; j < 5; j++) { const u = j / 5, u2 = u * u, u3 = u2 * u, g = f => 0.5 * (2 * b[f] + (c0[f] - a0[f]) * u + (2 * a0[f] - 5 * b[f] + 4 * c0[f] - e[f]) * u2 + (3 * b[f] - a0[f] - 3 * c0[f] + e[f]) * u3); out.push(H.at(g(0), g(1))); } } papFill(B, out, ink > 1 && pg != null ? Math.max(20, Math.round(ink * (pg * (N + 9) > G.n ? 1 : pale))) : ink, q); };
  H.dot = (x, y, r, ink) => { const p = H.at(x, y), R = Math.max(0.6, r * s), n = Math.ceil(R), k = ink > 1 && pg != null && pg * (N + 9) <= G.n ? Math.max(20, Math.round((ink > 231 ? 160 : ink) * pale)) : ink; if (!B.box(p[0] - R - 1, p[1] - R - 1, p[0] + R + 2, p[1] + R + 2)) return; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= R * R + 0.3) B.put(p[0] + i, p[1] + j, k, true); };
  // one side of a way: k how far out along how wide it is there (1 its edge), w how fat the line on it is, fattest in the middle
  H.side = (S, k, w, e0 = 0, e1 = 1) => { const n = S.length / 3 - 1, i0 = Math.floor(n * e0), i1 = Math.ceil(n * e1), m = i1 - i0, out = new Float64Array((m + 1) * 3); for (let i = 0; i <= m; i++) { const j = i + i0, a1 = Math.max(0, j - 1) * 3, b1 = Math.min(n, j + 1) * 3, dx = S[b1] - S[a1], dy = S[b1 + 1] - S[a1 + 1], l = Math.hypot(dx, dy) || 1, r = S[j * 3 + 2] * k * d, u = i / m; out[i * 3] = S[j * 3] - dy / l * r; out[i * 3 + 1] = S[j * 3 + 1] + dx / l * r; out[i * 3 + 2] = w * s * (0.12 + 0.95 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.03 + u * 0.97)), 0.6)); } return out; };
  H.limb = (L, q = {}) => { const S = H.way(L, 6); papFill(B, papBody(S), q.fill || 1); if (q.wash) H.put(H.side(S, q.ws ?? 0.45, q.ww || 5, 0, q.we || 1), q.wk || 'half', q.wash, { shine: 0 }); for (const [k, w, ink, kind, e0, e1] of q.e || [[1, 2.2, 235, 'full'], [-1, 1.3, 190, 'half']]) H.put(H.side(S, k, w, e0 || 0, e1 ?? 1), kind || 'full', ink); return S; };
  return H;
}
// two bones from A to C that bend toward side k: where the joint between them is
function papJoint(A, C, l1, l2, k) { const dx = C[0] - A[0], dy = C[1] - A[1], D = Math.min(Math.hypot(dx, dy) || 1, (l1 + l2) * 0.999), a = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), b = Math.atan2(dy, dx) + a * k; return [A[0] + Math.cos(b) * l1, A[1] + Math.sin(b) * l1]; }
// ================================================================ THE TIGER
// sx sy: its shoulder (the hump over it is the highest peak of the mountains) · hx hy: its hip · bk: how much its back humps · hd: [x, y] between its eyes · ha: the way the head's turned · hs: how big that is · f1 f2: the front paws (near, far), b1 b2: the back ones · fa: [near, far] the way the front paws are turned · wr: [near, far] how high the wrists are over them · cl: claws out · tl: its tail from the root · ey: how far open its eyes are · er: ears back
const PAP_TIGER = { x: 0, y: 0, s: 1, dir: 1, sx: -46, sy: -62, hx: 58, hy: -57, bk: 0, hd: [-107, -77], ha: 0, hs: 0.84, f1: [-68, 0], f2: [-30, -6], b1: [72, 0], b2: [34, -6], fa: [0, 0], wr: [15, 15], cl: [0, 0], tl: [[82, -70], [110, -52], [134, -60], [150, -86], [176, -92]], ey: 1, er: 0 };
function papTiger(B, P0, o = {}) {
  const P = Object.assign({}, PAP_TIGER, P0), h = papHand(B, P, o), { sx, sy, hx, hy } = P, [gx, gy] = P.hd, hs = P.hs;
  const paw = (x, y, a, dim, cl) => {
    const c = Math.cos(a), z = Math.sin(a), q = (u, v, w) => [x + u * c - v * z, y + u * z + v * c, w]; h.blob([q(-17, 2), q(-20, -4), q(-14, -12), q(-2, -16), q(10, -11), q(11, 0), q(0, 3)], 1);
    if (cl > 0) for (const [u, v] of [[-19, -4], [-16, 1], [-9, 2.4], [-2, 2.6]]) h.w([q(u, v, 2), q(u - 4 * cl, v + 2.4 * cl, 1.7), q(u - 6.5 * cl, v + 7.5 * cl, 0.4)], 'wet', 255);
    h.w([q(11, -9, 1), q(0, -16, 2.6), q(-13, -13.5, 3), q(-20.5, -5, 2.6), q(-17, 2.4, 1.6)], 'wet', 250 * dim); h.w([q(-18, 2.6, 1.4), q(-5, 3.6, 2.4), q(11, 1, 1)], 'full', 230 * dim); for (const [u, k] of [[-13.5, 1], [-7.5, 1.1], [-1, 0.9]]) h.w([q(u, 1.6, 1.2), q(u - 2.4, -4 * k, 1.7), q(u + 1, -9 * k, 0.5)], 'wet', 235 * dim);
  };
  const front = (px, py, a, dim, dx, wr, cl) => {
    const A = [sx + dx, sy + 2], W = [px + 3 + 10 * Math.sin(a), py - wr * Math.cos(a) - 1], E = papJoint(A, W, 31, 30, 1), M = (z, u = 0) => [lerp(A[0], E[0], z) + u, lerp(A[1], E[1], z)], Q = (z, u = 0) => [lerp(E[0], W[0], z) + u, lerp(E[1], W[1], z)];
    h.limb([[A[0] + 4, A[1] - 12, 20], [A[0], A[1], 20], [...M(0.6), 16.5], [E[0], E[1], 12.4], [...Q(0.55), 11.2], [W[0], W[1], 9.8], [px + 1, py - 8, 10]], dim < 1 ? { fill: 1, wash: 128, ws: 0, ww: 14, wk: 'full', e: [[1, 2.2, 190, 'full', 0.25], [-1, 1.6, 170, 'half', 0.25]] } : { wash: 150, ws: -0.42, ww: 9, wk: 'half', e: [[1, 3.3, 250, 'wet', 0.16], [-1, 2.6, 235, 'half', 0.3]] });
    if (dim === 1) { h.w([[A[0] + 6, A[1] - 27, 1], [A[0] + 21, A[1] - 13, 4], [A[0] + 21, A[1] + 7, 3.6], [A[0] + 12, A[1] + 22, 0.8]], 'full', 245); h.w([[A[0] - 17, A[1] - 15, 0.8], [A[0] - 6, A[1] - 12, 5], [A[0] + 13, A[1] - 17, 0.8]], 'wet', 250); } if (dim === 1) for (const [f, z, l, w] of [[M, 0.06, 17, 5.2], [M, 0.62, 13, 3.8], [Q, 0.06, 10, 3.2], [Q, 0.46, 9, 2.8]]) { const [x, y] = f(z); h.w([[x - l, y - 5, 0.8], [x - l * 0.2, y + 1.6, w], [x + l * 0.75, y - 2, 0.5]], 'wet', 250); } paw(px, py, a, dim < 1 ? 0.8 : 1, cl);
  };
  const back = (px, py, dim, dx) => {
    const A = [hx + dx, hy + 2], K = [px + 11, py - 22], N = papJoint(A, K, 36, 35, 1); h.limb([[A[0] + 4, A[1] - 8, 24], [lerp(A[0], N[0], 0.45), lerp(A[1], N[1], 0.45), 22], [N[0], N[1], 14], [lerp(N[0], K[0], 0.6), lerp(N[1], K[1], 0.6), 9.4], [K[0], K[1], 6.8], [px + 6, py - 10, 7], [px, py - 7, 8]], dim < 1 ? { wash: 128, ws: 0, ww: 14, wk: 'full', e: [[1, 2.2, 190, 'full', 0.3], [-1, 1.6, 170, 'half', 0.3]] } : { wash: 105, ws: -0.45, ww: 9, wk: 'half', e: [[1, 3, 245, 'wet', 0.24], [-1, 3, 235, 'half', 0.12]] });
    if (dim === 1) for (const [z, l, w] of [[-0.02, 23, 5], [0.34, 21, 4.6], [0.68, 16, 3.8], [1, 11, 3]]) { const x = lerp(A[0], N[0], z), y = lerp(A[1], N[1], z); h.w([[x + l, y - 9, 0.8], [x + l * 0.4, y + 1, w], [x - l * 0.5, y - 1, 0.5]], 'wet', 250); } paw(px, py, 0, dim < 1 ? 0.8 : 1, 0);
  };
  back(P.b2[0], P.b2[1], 0.7, -12); front(P.f2[0], P.f2[1], P.fa[1], 0.7, 10, P.wr[1], P.cl[1]);
  // the tail: rings that run together into a black end
  { const T = P.tl, w = [6.5, 6, 5.6, 5.4, 4.6, 3.4], S = h.limb(T.map((p, i) => [p[0], p[1], w[Math.min(i, 5)]]), { e: [[1, 1.8, 235, 'full'], [-1, 1.2, 200, 'half']] }), n = S.length / 3; for (let i = 0; i < 6; i++) { const j = Math.floor((0.2 + 0.09 * i) * (n - 1)) * 3, k = Math.min(S.length - 3, j + 3), dx = S[k] - S[j], dy = S[k + 1] - S[j + 1], l = Math.hypot(dx, dy) || 1, r = S[j + 2]; h.put(papWay([[S[j] - dy / l * r, S[j + 1] + dx / l * r, 1.4 * h.s], [S[j], S[j + 1], (2.6 + (i % 2) * 1.2) * h.s], [S[j] + dy / l * r, S[j + 1] - dx / l * r, 1.4 * h.s]], 4), 'wet', 250); } h.put(S.slice(Math.floor(n * 0.7) * 3), 'full', 255); }
  // the neck goes under the hump
  h.limb([[sx + 26, sy - 4, 26], [sx + 2, sy - 11, 27], [lerp(sx, gx, 0.45), lerp(sy, gy, 0.45) - 4, 26], [gx + 13, gy + 5, 24 * hs + 2]], { wash: 165, ws: -0.4, ww: 11, wk: 'half', e: [[-1, 5, 255, 'wet', 0.2, 0.97], [1, 3, 230, 'dry', 0.3, 0.92]] });
  for (const [z, l, w] of [[0.24, 36, 5.8], [0.48, 32, 5.2], [0.7, 26, 4.4]]) { const x = lerp(sx + 2, gx + 14, z), y = lerp(sy - 8, gy, z); h.w([[x + 6, y - 27, 1.6], [x + 5, y - 27 + l * 0.4, w], [x - 3, y - 27 + l, 0.5]], 'wet', 255); } h.w([[gx + 22, gy + 30, 0.8], [gx + 27, gy + 42, 3.6], [gx + 20, gy + 54, 0.5]], 'half', 240); h.w([[gx + 36, gy + 24, 0.8], [gx + 45, gy + 36, 4.4], [gx + 41, gy + 52, 0.5]], 'half', 240);
  // the body: paper, three great strokes of the side of the brush, a black line along the top of it that doesn't quite hold together, and its stripes
  const wx = sx + 6, wy = sy - 36, rx = hx + 2, ry = hy - 29, bx = (sx + hx) / 2 + 4, by = (wy + ry) / 2 + 13 - P.bk, my = (sy + hy) / 2, bly = my + 29 - P.bk * 0.35; h.blob([[sx - 18, sy + 16], [sx - 17, sy - 8], [wx - 12, wy + 6], [wx + 8, wy + 2], [bx - 18, by - 2], [bx + 10, by], [rx - 10, ry + 1], [rx + 14, ry + 7], [hx + 28, hy - 4], [hx + 24, hy + 18], [hx - 12, hy + 24], [bx, bly], [sx + 12, sy + 34], [sx - 10, sy + 28]], 1);
  h.w([[sx - 20, sy - 14, 2], [wx - 2, wy + 15, 9], [wx + 16, wy + 18, 13], [bx - 4, by + 13, 11], [rx - 8, ry + 14, 13], [hx + 22, hy, 6]], 'half', 172, { shine: 0 }); h.w([[wx + 6, wy + 34, 5], [bx - 6, by + 29, 9], [rx - 14, ry + 34, 8], [hx, hy + 14, 4]], 'dry', 120, { shine: 0 }); h.w([[sx + 8, sy + 30, 3], [bx, bly - 5, 5], [hx - 12, hy + 18, 3]], 'dry', 84, { shine: 0 });
  h.w([[sx - 23, sy - 26, 1.2], [wx - 12, wy + 4, 4.4], [wx + 10, wy + 1.4, 5], [lerp(wx, bx, 0.72), lerp(wy, by, 0.8), 2.4], [bx, by, 0.8]], 'wet', 255); h.w([[bx - 14, by - 1.5, 1], [bx + 12, by, 3.6], [rx - 6, ry + 0.6, 5], [rx + 16, ry + 9, 3.6], [hx + 30, hy + 3, 1]], 'full', 255); h.w([[sx + 14, sy + 34, 0.8], [bx - 6, bly + 1, 2.6], [bx + 24, bly - 2, 2.2], [hx - 14, hy + 24, 0.6]], 'dry', 230);
  for (const [z, l, b, w, fork] of [[0.05, 42, 10, 5.4, 1], [0.19, 25, 6, 3.4, 0], [0.31, 45, 4, 5.8, 1], [0.44, 27, 1, 3.6, 0], [0.55, 45, -3, 5.6, 1], [0.69, 27, -6, 3.8, 0], [0.8, 38, -9, 5.4, 0]]) { const x = lerp(wx, rx + 10, z), y = z < 0.5 ? lerp(wy, by, smooth(z * 2)) : lerp(by, ry, smooth(z * 2 - 1)); h.w([[x - b * 0.2, y - 1, 2], [x + b * 0.35, y + l * 0.3, w], [x + b, y + l * 0.68, w * 0.7], [x + b * 1.7 + 1, y + l, 0.4]], 'wet', 255); if (fork) h.w([[x + b * 0.5 + 5, y + l * 0.42, 0.6], [x + b + 8, y + l * 0.72, w * 0.62], [x + b * 1.4 + 7, y + l * 1.08, 0.4]], 'full', 245); }
  back(P.b1[0], P.b1[1], 1, 0);
  front(P.f1[0], P.f1[1], P.fa[0], 1, 0, P.wr[0], P.cl[0]); papTigerHead(h, P, o); return h;
}
// its head, three quarters round to us: a broad flat skull, the ears laid back, a heavy brow, small eyes and a long broad nose. No mouth
function papTigerHead(h0, P, o) {
  const [gx, gy] = P.hd, k = P.hs, h = papHand(h0.B, Object.assign({}, P, { x: h0.at(gx, gy)[0], y: h0.at(gx, gy)[1], s: P.s * k, a: (P.a || 0) + (P.ha || 0), ox: 0, oy: 0 }), o), er = P.er || 0, e = P.ey ?? 1;
  for (const [x, y, r, t] of [[23, -17, 8.4, 0.5], [-16, -20, 7.2, -0.4]]) { const Y = y + 5 * er, X = x + 3 * er * Math.sign(x); h.blob([[X - r, Y + 7], [X - r * 0.9, Y - r * 0.5], [X + r * t * 0.5, Y - r], [X + r * 0.95, Y - r * 0.3], [X + r * 0.9, Y + 7]], 231); h.w([[X - r * 0.4 * t - 2.4, Y + 6, 0.8], [X - t, Y, 2.4], [X + t * 2, Y - 4, 0.7]], 'half', 60, { lay: true, shine: 0 }); }
  h.blob([[-19, -9], [-13, -19], [1, -23], [17, -18], [27, -6], [31, 10], [26, 25], [14, 34], [0, 38], [-12, 34], [-21, 24], [-24, 10]], 1);
  for (const [x, y, u, v, w] of [[29, 6, 42, 15, 4], [29, 13, 43, 28, 4.6], [26, 20, 37, 40, 4.8], [21, 27, 31, 47, 4.6], [-16, 30, -25, 43, 3.8], [-20, 23, -31, 35, 3.8], [-22, 15, -35, 24, 3.2]]) h.w([[x - (u - x) * 0.15, y - (v - y) * 0.2, 1.4], [lerp(x, u, 0.5) + 1.5, lerp(y, v, 0.5) + 0.5, w], [u, v, 0.5]], 'half', 215 + (x * 7 + 99) % 30);
  // the fur of the jaw runs along it, down to one point under the chin
  h.w([[25, 27, 0.8], [18, 36, 3.8], [6, 43, 3.2], [-3, 49, 0.5]], 'half', 232); h.w([[-19, 28, 0.8], [-15, 36, 3.4], [-8, 42.5, 2.6], [-2, 47, 0.5]], 'half', 225);
  h.w([[17, 4, 3], [25, 12, 7], [20, 24, 5]], 'dry', 110, { shine: 0 }); h.w([[-20, -10, 1], [-12, -20.5, 3], [2, -25, 3.6], [15, -21, 2.4]], 'wet', 250); h.w([[24, -13, 1], [32, 1, 3.4], [32, 15, 1.2]], 'wet', 250); h.w([[-20, -7, 0.8], [-25.5, 6, 2.6], [-23, 20, 1]], 'full', 245);
  // the forehead, and the stripes on its cheeks
  for (const L of [[[-8, -18.5, 0.6], [0, -21, 2.4], [8, -18, 0.6]], [[-12, -12.5, 0.6], [-1, -15.6, 2.8], [10, -12, 0.6]], [[-9, -7, 0.5], [-2, -9.6, 2.2], [5, -7, 0.5]], [[0, -21, 1], [-1, -13, 2], [-2.4, -4, 0.6]], [[14, -20, 1], [17.5, -14, 3], [16, -9, 0.5]], [[23, -15, 1], [24, -9, 2.8], [21, -4, 0.5]], [[-14, -19, 0.8], [-17, -13, 2.4], [-15.5, -9, 0.5]], [[32, -3, 1], [25.5, 3, 3.6], [18.5, 9, 0.5]], [[33, 9, 1], [26, 14, 3.8], [18, 17, 0.5]], [[29, 21, 1], [22.5, 24, 3.2], [16, 25, 0.5]], [[-25, 2, 0.8], [-21.5, 6.5, 2.4], [-18, 9, 0.5]], [[-25, 13, 0.8], [-21, 17, 2.6], [-17, 18.5, 0.5]]]) h.w(L, 'wet', 255);
  // the nose, wrinkled at the top, and the muzzle
  h.w([[1.5, 5, 1.4], [3, 13, 2.4], [1.6, 20, 1.2]], 'half', 150, { shine: 0 }); h.w([[-7.5, 5, 1], [-10, 13, 1.8], [-10, 19, 0.8]], 'half', 150, { shine: 0 }); h.w([[-7, 9.4, 0.5], [-3, 7.8, 1.1], [1.4, 9.4, 0.5]], 'line', 210); h.w([[-7.6, 13, 0.5], [-3.6, 11.6, 0.9], [1, 13, 0.5]], 'line', 190);
  h.blob([[-12, 19.6], [-4.6, 18], [3.4, 19.6], [1.4, 25], [-4.4, 28], [-9.8, 25]], 226); h.dot(-7.6, 20.8, 1.1, 90); h.w([[-4.4, 28, 1.2], [-4.2, 32, 0.6]], 'line', 220); h.w([[3, 23, 0.6], [12, 26, 1.8], [13.5, 32, 1.8], [5, 37, 0.7]], 'half', 175); h.w([[-12, 23, 0.6], [-18.6, 26, 1.6], [-18, 32, 1.5], [-10, 36, 0.6]], 'half', 175);
  for (const [x, y, x1, y1, b] of [[8, 25, 45, 14, -5], [9, 28, 48, 27, -4], [8, 31, 42, 41, -3], [-15, 25, -46, 13, -5], [-16, 28, -50, 27, -4], [-14, 31, -43, 42, -3]]) h.w([[x, y, 0.7], [(x + x1) / 2, (y + y1) / 2 + b, 0.8], [x1, y1, 0.35]], 'line', 225);
  // the eyes, under two black slabs of brow
  if (e > 0.12) { h.blob([[3, 4.4], [8.5, -0.6 * e], [16, -3 * e], [18, 0.4], [12.5, 5.4 * e], [7, 6 * e]], 1); h.dot(10.4, 2.6, 2.6 * Math.min(1, 0.4 + e * 0.6), 235); h.dot(9.6, 3, 1.5, 226); h.blob([[-6.6, 4.4], [-11, -0.4 * e], [-16.6, -2 * e], [-18, 1], [-14, 5 * e], [-9.6, 5.6 * e]], 1); h.dot(-12.2, 2.8, 2.2 * Math.min(1, 0.4 + e * 0.6), 235); h.dot(-12.8, 3.2, 1.3, 226); h.w([[2.4, 5, 0.8], [9.5, 7.2, 1.6], [18.6, 1.4, 0.6]], 'wet', 250); h.w([[-6, 5, 0.7], [-12.6, 6.6, 1.4], [-18.6, 2, 0.5]], 'wet', 250); }
  h.w([[29, -9, 0.8], [19, -5.6, 4.4], [8.6, 0, 4.4], [0.4, 7, 1.2]], 'wet', 255); h.w([[-22.6, -6, 0.8], [-16.6, -3.8, 3.5], [-9.6, 1, 3.4], [-5, 7, 1]], 'wet', 255); return h;
}
// ================================================================ SKINS
// carp: once over the whole of it, the back at the top. snake: a diamond every 64 px, the same on both sides
const PAP_SKIN = {};
function papSkin(n) {
  let S = PAP_SKIN[n]; if (S) return S; if (n === 'carp') {
    const L = 240, V = 46, T = new Uint8Array(L * V); for (let i = 0; i < L; i++) for (let j = 0; j < V; j++) {
      const u = i / L, e = (j + 0.5) / V * 2 - 1, st = flbNoise(j * 0.8, u * 9, 71), low = clamp((e + 0.25) / 0.85, 0, 1); let d = 0;
      if (u < 0.19) { d = 225 * (1 - smooth(clamp((e + 0.75 - 0.5 * Math.min(1, u * 9)) / 0.75, 0, 1))) * (0.8 + 0.3 * st); if (d < 34) d = 0; }
      else if (u < 0.93) { const n = 25, r = 6, y = (e + 1) / 2 * r, row = Math.floor(y), b = y - row - 0.5, x = (u - 0.19) / 0.74 * n + (row % 2) * 0.5, a = x - Math.floor(x), ed = 1 - 2.3 * b * b, k = a > ed ? a - ed : a - ed + 1; d = k > 0.82 || (a > ed && a - ed < 0.1) ? 235 * (1 - low * 0.75) : k < 0.42 ? 165 * (1 - low * 1.35) * (0.75 + 0.5 * st) : 40 * (1 - low * 1.6); if (e < -0.66) d = Math.max(d, 200 + 40 * st); }
      else d = st > 0.42 + low * 0.3 ? 215 : 0; T[i * V + j] = clamp(Math.round(d), 0, 231);
    } S = { L, V, T, px: 0 };
  } else {
    const L = 64, V = 36, T = new Uint8Array(L * V); for (let i = 0; i < L; i++) for (let j = 0; j < V; j++) {
      const u = i / L, e = (j + 0.5) / V * 2 - 1, q = Math.abs(e) * 0.92 + Math.abs(2 * u - 1), h = e * 18, net = ((i + h + 180) % 6.4) < 1.15 || ((i - h + 180) % 6.4) < 1.15; let d = q < 0.2 ? (net ? 190 : 92) : q < 0.74 ? (net ? 140 : 231) : q < 0.93 ? (net ? 66 : 0) : (net ? 185 : 105); if (Math.abs(e) > 0.86) d = 231; T[i * V + j] = d;
    } S = { L, V, T, px: 64 };
  } return (PAP_SKIN[n] = S);
}
// a fan of single strokes of the brush out of one place: fins, tails, feathers. x y, the way it points (radians), how far it opens, n of them, l long (a number, or by how far along the fan 0..1), w fat. bend: curls them
function papFan(h, x, y, a, open, n, l, w, ink, kind, bend = 0, o) { for (let i = 0; i < n; i++) { const z = n > 1 ? i / (n - 1) : 0.5, b = a + (z - 0.5) * open, r = typeof l === 'function' ? l(z) : l, c = Math.cos(b), s = Math.sin(b), k = bend * r * (0.6 + 0.8 * z); h.w([[x, y, w * 0.5], [x + c * r * 0.45 - s * k * 0.3, y + s * r * 0.45 + c * k * 0.3, w], [x + c * r - s * k, y + s * r + c * k, 0.4]], kind || 'half', ink, o); } }
// ================================================================ THE CARP
// sp: [[x, y] ...] from its nose to where the tail starts, in stage px · w: half as thick as it gets · tw: which way the tail is swung · fl: how far the fins are out (0..1)
const PAP_CARP = { sp: [[0, 0], [40, -6], [90, -4], [140, 6], [180, 14]], w: 21, tw: 0, fl: 1 }, PAP_CW = [[0, 0.16], [0.03, 0.42], [0.1, 0.72], [0.2, 0.95], [0.34, 1], [0.5, 0.92], [0.68, 0.66], [0.84, 0.38], [1, 0.27]];
const papAlong = (T, u) => { for (let i = 1; i < T.length; i++) if (u <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (u - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
function papCarp(B, P0, o = {}) {
  const P = Object.assign({}, PAP_CARP, P0), h = papHand(B, { x: 0, y: 0, s: 1 }, o), W = papWay(P.sp.map(p => [p[0], p[1], 1]), 8), n = W.length / 3 - 1, D = new Float64Array(n + 1); for (let i = 1; i <= n; i++) D[i] = D[i - 1] + Math.hypot(W[i * 3] - W[i * 3 - 3], W[i * 3 + 1] - W[i * 3 - 2]); const len = D[n], k = P.w / 21, side = P.dir === -1 ? -1 : 1; for (let i = 0; i <= n; i++) W[i * 3 + 2] = P.w * papAlong(PAP_CW, D[i] / len);
  const at = (u, e) => { let i = 1; while (i < n && D[i] < u * len) i++; const z = clamp((u * len - D[i - 1]) / (D[i] - D[i - 1] || 1), 0, 1), a = (i - 1) * 3, b = i * 3, dx = W[b] - W[a], dy = W[b + 1] - W[a + 1], l = Math.hypot(dx, dy) || 1, r = lerp(W[a + 2], W[b + 2], z) * e; return { x: lerp(W[a], W[b], z) - dy / l * r, y: lerp(W[a + 1], W[b + 1], z) + dx / l * r, a: Math.atan2(dy, dx) }; }, f = P.fl;
  // the fins behind, the tail, the long one on its back
  { const q = at(0.24, 0.7 * side); papFan(h, q.x, q.y, q.a + 1.15 * side, 0.7 * f + 0.2, 5, 34 * k, 3.4 * k, 150, 'half', 0.18 * side); }
  { const q = at(1, 0); for (const [v, l] of [[-1, 1.12], [1, 0.95]]) papFan(h, q.x, q.y, q.a + P.tw + v * 0.5, 0.62, 5, z => (52 + 16 * (v < 0 ? 1 - z : z)) * k * l, 5 * k, 250, 'half', v * -0.14 + P.tw * 0.25); papFan(h, q.x, q.y, q.a + P.tw, 0.4, 3, 34 * k, 4 * k, 235, 'half', P.tw * 0.2); }
  for (let i = 0; i < 10; i++) { const z = i / 9, q = at(0.3 + z * 0.36, -0.86 * side), l = (30 - 17 * z + (i ? 0 : 5)) * k * (0.45 + 0.55 * f), b = q.a - (1.25 - 0.55 * z) * side, c = Math.cos(b), s = Math.sin(b); h.w([[q.x, q.y, 2.4 * k], [q.x + c * l * 0.5, q.y + s * l * 0.5, (i ? 2.6 : 3.4) * k], [q.x + c * l + 7 * k * Math.cos(q.a), q.y + s * l + 7 * k * Math.sin(q.a), 0.5]], i % 3 === 1 ? 'half' : 'full', 245); }
  { const q = at(0.72, 0.8 * side); papFan(h, q.x, q.y, q.a + 0.95 * side, 0.7, 4, 22 * k, 3 * k, 225, 'half', 0.2 * side); }
  papWrap(B, W, side < 0 ? papTurned('carp') : papSkin('carp'), { to: o.prog == null ? 1 : clamp(o.prog * 1.5, 0, 1), dim: 0.34 });
  h.put(h.side(W, -1 * side, 3.8 * k, 0.02, 0.98), 'wet', 255); h.put(h.side(W, 1 * side, 2.6 * k, 0.05, 0.96), 'half', 225);
  // the cheek, the eye, the long whiskers, the fin on this side
  { const a = at(0.2, -0.8 * side), b = at(0.235, 0), c = at(0.19, 0.84 * side); h.w([[a.x, a.y, 1], [b.x, b.y, 3.6 * k], [c.x, c.y, 0.8]], 'wet', 255); const e = at(0.085, -0.3 * side); h.dot(e.x, e.y, 5 * k, 1); h.dot(e.x, e.y, 3.4 * k, 235); h.dot(e.x, e.y, 1.8 * k, 226); const v = at(0.05, -0.72 * side), w = at(0.14, -0.62 * side); h.w([[v.x, v.y, 1], [(v.x + w.x) / 2 + (e.x - v.x) * 0.12, (v.y + w.y) / 2 + (e.y - v.y) * 0.3, 3 * k], [w.x, w.y, 1]], 'wet', 255); }
  for (const [u, l, g, w] of [[0.02, 46, 0.9, 2], [0.045, 34, 1.3, 1.7]]) { const q = at(u, 0.7 * side), b = q.a + Math.PI + g * -side * 0.6, c = Math.cos(b), s = Math.sin(b), t = P.wh || 0; h.w([[q.x, q.y, w * k], [q.x + c * l * 0.4 * k, q.y + s * l * 0.4 * k, w * 0.8 * k], [q.x + (c * 0.8 - s * 0.3 * side) * l * k, q.y + (s * 0.8 + c * 0.3 * side) * l * k + 4 * t, 0.9], [q.x + (c * 0.7 - s * 0.75 * side) * l * k, q.y + (s * 0.7 + c * 0.75 * side) * l * k - 4 * t, 0.35]], 'wet', 250); }
  { const q = at(0.25, 0.46 * side); papFan(h, q.x, q.y, q.a + 0.9 * side, 0.85 * f + 0.15, 6, z => (44 - 14 * z) * k, 4.2 * k, 240, 'half', 0.2 * side); } return { W, at, len };
}
// (the other side of a skin, for one that faces right)
function papTurned(n) { const k = n + '-'; if (PAP_SKIN[k]) return PAP_SKIN[k]; const S = papSkin(n), T = new Uint8Array(S.L * S.V); for (let i = 0; i < S.L; i++) for (let j = 0; j < S.V; j++) T[i * S.V + j] = S.T[i * S.V + S.V - 1 - j]; return (PAP_SKIN[k] = { L: S.L, V: S.V, T, px: S.px }); }
// ================================================================ THE SNAKE
// sp: from the back of its head to the tip of its tail, stage px · w: half as thick as it gets · hd: the way its head points (radians, 0 is left), hk: how big it is
const PAP_SNAKE = { sp: [[0, 0], [60, 10], [120, -10], [200, 10], [300, 0]], w: 17, hd: 0, hk: 1.15 };
function papSnake(B, P0, o = {}) {
  const P = Object.assign({}, PAP_SNAKE, P0), h = papHand(B, { x: 0, y: 0, s: 1 }, o), W = papWay(P.sp.map(p => [p[0], p[1], p[2] ?? 1]), 9), n = W.length / 3 - 1, R = W.slice(); let run = 0, len = 0; for (let i = 1; i <= n; i++) len += Math.hypot(W[i * 3] - W[i * 3 - 3], W[i * 3 + 1] - W[i * 3 - 2]);
  for (let i = 0; i <= n; i++) { if (i) run += Math.hypot(W[i * 3] - W[i * 3 - 3], W[i * 3 + 1] - W[i * 3 - 2]); const u = run / len; W[i * 3 + 2] *= P.w * (u < 0.06 ? 0.72 + 0.28 * smooth(u / 0.06) : u < 0.5 ? 1 : Math.max(0.1, 1 - 0.9 * Math.pow((u - 0.5) / 0.5, 1.5))); }
  // from the tail to the head, a stretch at a time: where it crosses itself the nearer part lies on top
  const C = Math.max(1, Math.round(len / 90)), S = papSkin('snake'), pg = o.prog, k = P.w / 17; for (let c = C - 1; c >= 0; c--) { const i0 = Math.max(0, Math.floor(n * c / C) - 1), i1 = Math.min(n, Math.ceil(n * (c + 1) / C)), part = W.slice(i0 * 3, i1 * 3 + 3); papWrap(B, part, S, { s: k, ink: pg == null ? 255 : pg > (c + 0.5) / C * 0.8 ? 255 : 84 }); const s2 = pg == null || pg > (c + 0.5) / C * 0.8 ? 1 : 0.36; papStroke(B, h.side(part, -1, 2.8 * k), 'full', 250 * s2, { shine: s2 === 1 ? h.shine : 0 }); papStroke(B, h.side(part, 1, 2 * k), 'half', 235 * s2, {}); } void R;
  papSnakeHead(B, P, o); return { W, len };
}
// side on, a little from above: a long flat wedge, a ridge over the eye. No mouth, no tongue
function papSnakeHead(B, P, o) {
  const a = P.sp[0], k = P.hk * P.w / 17, h = papHand(B, { x: a[0], y: a[1], s: k, a: P.dir === -1 ? -P.hd : P.hd, dir: P.dir || 1 }, o); h.blob([[18, -14], [4, -20], [-12, -19], [-30, -12], [-43, -4], [-44, 4], [-33, 10], [-14, 16], [4, 17], [18, 13]], 1);
  h.w([[20, -11, 5], [2, -14, 8], [-18, -11, 7.4], [-36, -3, 4], [-43, 0, 1.6]], 'full', 245); h.w([[22, 1, 2], [4, 3, 3.6], [-9, -1, 1]], 'wet', 255); h.w([[20, 13, 1.4], [2, 17, 3], [-20, 13.6, 2.8], [-38, 7, 2.2], [-45, 1, 1]], 'wet', 250); h.w([[8, 9, 0.8], [-8, 9, 2], [-24, 6, 0.8]], 'dry', 130, { shine: 0 });
  for (const [x, y, w] of [[8, -12, 1.5], [1, -14, 1.7], [-6, -14, 1.4]]) h.w([[x - 3, y - 4, 0.5], [x + 1, y, w], [x - 2, y + 5, 0.5]], 'line', 40, { lay: true, shine: 0 }); h.dot(-36, -0.6, 1.4, 1);
  h.blob([[-10, -3], [-16, -7], [-24, -4.6], [-23, 0], [-16, 1.6]], 1); h.dot(-17.4, -2.6, 3.2, 235); h.w([[-17.4, -6, 0.6], [-17.8, -2.6, 1.1], [-17.4, 0.6, 0.6]], 'wet', 255, { shine: 0 }); h.w([[-3, -8, 1.2], [-13, -9.4, 3.6], [-22, -7.4, 3.6], [-30, -2.6, 1]], 'wet', 255); return h;
}
// ================================================================ THE CRANE
// x y: its middle · a: how it's pitched (0 flying level to the left, down is more) · nk: its neck, from the shoulders to the head · bk: the way the beak points · w1 w2: the wings (near, far) { a: where the arm points (radians, straight up is -PI / 2), sp: spread 0..1, l: how big } · lg: legs, how far they trail · st: how much it's standing on them
const PAP_CRANE = { x: 0, y: 0, s: 1, dir: 1, a: 0, nk: [[-22, -4], [-40, -16], [-58, -18], [-76, -10]], bk: 0.1, w1: { a: -1.9, sp: 1, l: 1 }, w2: { a: -1.2, sp: 1, l: 0.9 }, lg: 1, st: 0 };
function papCrane(B, P0, o = {}) {
  const P = Object.assign({}, PAP_CRANE, P0), h = papHand(B, P, o), wing = (W, dim, rx, ry) => {
    if (W.l <= 0) return; const l = W.l, sp = W.sp, c = Math.cos(W.a), s = Math.sin(W.a), ex = rx + 26 * l * Math.cos(W.a + 0.5 * (1 - sp * 0.6)), ey = ry + 26 * l * Math.sin(W.a + 0.5 * (1 - sp * 0.6)), wx = ex + 30 * l * Math.cos(W.a - 0.24 * sp), wy = ey + 30 * l * Math.sin(W.a - 0.24 * sp), out = W.a + 0.12;
    // the long ones at the end, the black ones nearer in, and what covers the roots of both
    for (let i = 8; i >= 0; i--) { const z = i / 8, b = out + z * (1.5 * sp + 0.12), r = (86 - 30 * z) * l * (0.6 + 0.4 * sp), bx = lerp(wx, ex, z * 0.75), by = lerp(wy, ey, z * 0.75), cx = Math.cos(b), sx = Math.sin(b); h.w([[bx, by, 2.4], [bx + cx * r * 0.45, by + sx * r * 0.45, 5.4 * l], [bx + cx * r - sx * 7 * sp, by + sx * r + cx * 7 * sp, 0.7]], i % 2 ? 'half' : 'full', (z > 0.55 ? 235 : 110 + 60 * z) * dim, { shine: z > 0.55 ? h.shine : 0 }); if (z <= 0.6) h.w([[bx + cx * r * 0.5, by + sx * r * 0.5, 1], [bx + cx * r * 0.8 - sx * 3, by + sx * r * 0.8 + cx * 3, 3.4 * l], [bx + cx * r - sx * 7 * sp, by + sx * r + cx * 7 * sp, 0.4]], 'full', 245 * dim); }
    for (let i = 0; i < 7; i++) { const z = i / 6, bx = lerp(ex, rx + 8, z), by = lerp(ey, ry + 2, z), b = out + 1.62 * sp + 0.14 + z * 0.2, r = (58 - 10 * z) * l, cx = Math.cos(b), sx = Math.sin(b); h.w([[bx, by, 3], [bx + cx * r * 0.5, by + sx * r * 0.5, 6 * l], [bx + cx * r, by + sx * r, 0.8]], i % 3 === 2 ? 'half' : 'wet', 252 * dim); }
    const px = -s, py = c; h.blob([[rx - 7, ry - 2], [lerp(rx, ex, 0.6) - px * 6 * l, lerp(ry, ey, 0.6) - py * 6 * l], [wx - px * 3, wy - py * 3], [wx + c * 8, wy + s * 8], [wx + px * 13 * l, wy + py * 13 * l], [ex + px * 20 * l, ey + py * 20 * l], [rx + px * 22 * l + 4, ry + py * 22 * l]], 1); h.w([[rx - 8, ry + 2, 2], [lerp(rx, ex, 0.6) - px * 6 * l, lerp(ry, ey, 0.6) - py * 6 * l, 3.8], [ex - px * 6 * l, ey - py * 6 * l, 3.4], [wx - px * 3, wy - py * 3, 3], [wx + c * 16, wy + s * 16, 1]], 'wet', 250 * dim);
    for (let i = 0; i < 5; i++) { const z = i / 4, x = lerp(rx + 3, wx, z) + px * 9 * l, y = lerp(ry, wy, z) + py * 9 * l; h.w([[x - px * 5, y - py * 5, 0.6], [x + c * 3, y + s * 3, 2.2], [x + px * 6 + c * 4, y + py * 6 + s * 4, 0.5]], 'dry', 130 * dim, { shine: 0 }); }
  };
  wing(P.w2, 0.72, 4, -8); if (P.lg > 0) for (const [y, k] of [[4, 1], [7, 0.86]]) h.w([[24, y, 1.8], [24 + 34 * P.lg, y + 6, 1.5], [24 + 78 * P.lg * k, y + 3 + 5 * k, 1.7], [24 + 92 * P.lg * k, y + 1, 0.5]], 'full', 245);
  if (P.st > 0) { const dx = Math.sin(P.a), dy = Math.cos(P.a), q = (u, v, w) => [6 + dy * u + dx * v, 8 - dx * u + dy * v, w], k = P.st; for (const [x, g] of [[-3, 0], [6, 5]]) { h.w([q(x, 0, 2.2), q(x + 4 + g, 22 * k, 1.7), q(x + 1, 46 * k, 1.3)], 'full', 245); h.w([q(x + 1, 46 * k, 1.4), q(x - 7, 48 * k, 1), q(x - 11, 47 * k, 0.4)], 'full', 240); } }
  h.w([[20, -2, 2], [36, 4, 5], [54, 12, 1]], 'half', 240); h.w([[18, 2, 2], [34, 11, 5], [48, 22, 1]], 'half', 245); h.blob([[-26, -6], [-14, -14], [6, -14], [24, -7], [34, 3], [20, 12], [-2, 14], [-20, 8]], 1); h.w([[-24, 4, 1], [-8, 13, 3], [12, 13, 3], [32, 4, 0.8]], 'half', 200); h.w([[-6, 6, 2], [10, 5, 5], [26, 1, 1]], 'dry', 90, { shine: 0 });
  const K = P.nk, kx = K[0][0] - K[1][0], ky = K[0][1] - K[1][1], kl = Math.hypot(kx, ky) || 1, S = h.way([[K[0][0] + kx / kl * 15, K[0][1] + ky / kl * 15, 0.8]].concat(K.map((q, i) => [q[0], q[1], [8, 6.4, 5, 4.6][Math.min(3, i)]])), 7); papFill(B, papBody(S, 1.15), 1); h.put(S, 'wet', 250);
  const e = K[K.length - 1], H = papHand(B, Object.assign({}, P, { x: h.at(e[0], e[1])[0], y: h.at(e[0], e[1])[1], a: (P.a || 0) + P.bk, ox: 0, oy: 0 }), o); H.w([[3, -1, 2.4], [-8, -0.6, 3.6], [-22, 1, 2.4], [-42, 3, 0.6]], 'full', 175); H.w([[-8, 1.6, 0.8], [-24, 2.6, 1.6], [-42, 3.4, 0.5]], 'wet', 240); H.blob([[10, -4], [2, -7.6], [-7, -5], [-9, 0], [-4, 5], [6, 5.6]], 1); H.w([[11, 3, 3], [4, 4.6, 3.6], [-5, 3.6, 1]], 'wet', 250); H.blob([[6, -6.6], [0, -9.4], [-7, -6], [-6, -3], [2, -4]], 235); H.dot(-3, -1, 1.7, 226); wing(P.w1, 1, -2, -8); return h;
}
// ================================================================ THE SUN
// a turn and a half of a fat brush, run dry before it's round · dr: how big the drop under it has got (0..1)
function papSun(B, P0, o = {}) {
  const P = Object.assign({ x: 0, y: 0, r: 18, dr: 0, a: 0 }, P0), k = P.r / 20, h = papHand(B, { x: P.x, y: P.y, s: k }, Object.assign({ N: 3 }, o)), L = [], arc = (a, b, r, w, n = 9) => { const Q = []; for (let i = 0; i <= n; i++) { const z = i / n, c = lerp(a, b, z); Q.push([Math.cos(c) * r, Math.sin(c) * r, Math.max(0.3, w * Math.sin(Math.PI * Math.min(1, 0.04 + 0.94 * z)))]); } return Q; };
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = 20 * (1 + 0.03 * Math.sin(a * 3 + 1) + 0.075 * (hash2(i, 4, 9) - 0.5)); L.push([Math.cos(a) * r, Math.sin(a) * r]); }
  // the drop: it hangs by a neck that gets thinner
  if (P.dr > 0) { const d = P.dr, R = (2.5 + 7.5 * Math.min(1, d)), y = 21 + 11 * d + Math.max(0, d - 1) * 16, n = R * lerp(0.95, 0.3, clamp(d - 0.35, 0, 1)); h.blob([[-n * 1.7 - 2, 17], [-n, (19 + y - R) / 2], [-R * 0.86, y - R * 0.3], [-R, y + R * 0.25], [-R * 0.62, y + R * 0.86], [0, y + R * 1.05], [R * 0.62, y + R * 0.86], [R, y + R * 0.25], [R * 0.86, y - R * 0.3], [n, (19 + y - R) / 2], [n * 1.7 + 2, 17]], 168); h.w([[R * 0.62, y - R * 0.2, R * 0.2], [R * 0.66, y + R * 0.4, R * 0.26], [R * 0.1, y + R * 0.82, R * 0.14]], 'wet', 225, { shine: 0 }); h.w([[-R * 0.45, y - R * 0.3, R * 0.1], [-R * 0.6, y + R * 0.2, R * 0.2], [-R * 0.4, y + R * 0.5, R * 0.08]], 'wet', 60, { lay: true, shine: 0 }); }
  h.blob(L, 168); h.w(arc(-0.5, 2.1, 17.8, 2.2), 'full', 225, { shine: 0 }); if (o.shine) h.w(arc(2.2, 3.3, 16.4, 1.5), 'wet', 245); return h;
}
// ================================================================ THE LANDSCAPE
// Where each of them lies while it's only a picture, and the row of the paper the mountains stand behind. Everything's in stage px
const PAP_HZ = 197, PAP_LIE = {
  tiger: { x: 502, y: 238, s: 1.55, hd: [-109, -53], hs: 0.86, ey: 0.75 },
  carp: { sp: [[330, 298], [350, 279], [386, 266], [426, 253], [450, 237]], w: 16.5, tw: -0.5, fl: 0.7 },
  crane: { x: 268, y: 164, s: 0.92, a: 0.42, nk: [[-22, 0], [-42, -7], [-43, -29], [-58, -39]], bk: -0.34, w1: { a: 0, sp: 0, l: 0.9 }, w2: { a: -0.1, sp: 0, l: 0.84 }, lg: 0, st: 1 },
  snake: { sp: [[532, 266, 1], [574, 260, 1], [620, 252, 0.95], [634, 238, 0.8], [602, 226, 0.64], [564, 217, 0.5], [570, 209, 0.38], [608, 203, 0.26], [644, 198, 0.16]], w: 13, hd: -0.16, hk: 1.1 },
  sun: { x: 197, y: 166, r: 16 },
}, PAP_RIVER = [[286, 200, 1.2], [318, 207, 3], [372, 214, 5], [432, 224, 8], [454, 237, 11], [428, 253, 15], [380, 269, 19], [340, 289, 24], [322, 312, 30], [338, 342, 38], [372, 376, 46]], PAP_ROAD = [[648, 196, 1], [606, 203, 2.5], [568, 209, 4], [560, 217, 6], [604, 226, 8], [636, 240, 10], [614, 255, 12], [560, 262, 14], [520, 274, 16], [500, 298, 19], [520, 328, 24], [582, 354, 30], [656, 376, 36]];
const papPlain = (B, o) => papHand(B, { x: 0, y: 0, s: 1 }, o);
// a pine that grows on a ridge, seen from a long way off
function papPine(h, x, y, k, ink) { h.w([[x, y + 1, 0.9 * k], [x - 0.6 * k, y - 6 * k, 1 * k], [x + 0.4 * k, y - 12 * k, 0.5]], 'line', ink); for (const [v, l] of [[3, 5.6], [6, 4.6], [9, 3.4], [12, 2]]) h.w([[x - l * k, y - v * k + 1, 0.4], [x, y - v * k - 0.6 * k, 1.4 * k], [x + l * k * 0.9, y - v * k + 1.4, 0.4]], 'full', ink); }
// a slope: one line along the ridge, the side of the brush under it, and the strokes the rock's made of, which fall away from it and never reach the ground
function papSlope(h, R, ink, sd, o = {}) {
  const S = h.way(R, 8), n = S.length / 3 - 1, side = o.side || 1; h.put(h.side(S.map((v, i) => (i % 3 === 2 ? 10 : v)), side * 1.1, o.w || 13), 'dry', ink * 0.62); h.put(h.side(S, 0, o.line || 3.2), 'full', ink); h.put(h.side(S, side * 1.6, (o.line || 3.2) * 0.8, 0.12, 0.8), 'half', ink * 0.8);
  const m = o.n || 7; for (let i = 0; i < m; i++) { const z = 0.08 + 0.86 * (i + 0.6 * hash2(i, 3, sd)) / m, j = Math.min(n, Math.round(z * n)) * 3, x = S[j], y = S[j + 1], l = (o.l || 46) * (0.55 + 0.7 * hash2(i, 5, sd)) * Math.min(1, (PAP_HZ + 2 - y) / 50), b = (o.lean || 7) * (0.4 + 1.2 * hash2(i, 7, sd)); if (l < 9) continue; h.w([[x, y + 2, 1.4], [x + b * 0.7, y + l * 0.34, 3.4 + 2.6 * hash2(i, 9, sd)], [x + b * 0.5, y + l * 0.68, 3], [x + b * 1.4, y + l, 0.5]], i % 3 === 1 ? 'full' : 'half', ink * (0.72 + 0.4 * hash2(i, 11, sd))); }
}
// how each of them looks as a piece of the country, with nothing of the animal to be seen yet
const PAP_REST = {
  tiger(h) {
    papSlope(h, [[492, 120, 1], [528, 116, 1], [560, 104, 1], [586, 92, 1], [604, 92, 1], [626, 106, 1], [652, 128, 1]], 96, 61, { n: 8, l: 52, lean: 9 }); papSlope(h, [[288, 194, 1], [298, 170, 1], [304, 150, 1], [316, 130, 1], [328, 116, 1], [342, 118, 1], [356, 132, 1], [372, 146, 1]], 118, 23, { n: 7, l: 44, lean: 7 });
    papSlope(h, [[356, 146, 1], [378, 124, 1], [398, 108, 1], [416, 88, 1], [432, 77, 1], [448, 78, 1], [466, 94, 1], [488, 112, 1], [512, 124, 1]], 132, 47, { n: 10, l: 68, lean: 10, w: 17, line: 3.8 }); for (const [x, y, k] of [[309, 146, 0.8], [350, 126, 1], [386, 118, 1.1], [472, 100, 0.9], [482, 107, 1.2], [540, 112, 0.8], [614, 96, 0.9]]) papPine(h, x, y, k, 150);
  },
  carp(h) {
    const S = h.way(PAP_RIVER, 8), n = S.length / 3 - 1; for (const [k, w, a, b, q] of [[1, 2.4, 0, 0.46, 124], [1, 2.8, 0.42, 1, 116], [-1, 2, 0.04, 0.4, 112], [-1, 2.6, 0.37, 0.99, 104]]) h.put(h.side(S, k, w, a, b), 'full', q); for (let i = 0; i < 26; i++) { const z = 0.16 + 0.8 * i / 26, j = Math.floor(z * n), a = j * 3, w = S[a + 2], e = (hash2(i, 3, 5) - 0.5) * 1.35, dx = S[a + 3] - S[a], dy = S[a + 4] - S[a + 1], l = Math.hypot(dx, dy) || 1, x = S[a] - dy / l * w * e, y = S[a + 1] + dx / l * w * e, q = Math.min(w * 0.7, 4 + w * 0.42) * (0.6 + 0.7 * hash2(i, 5, 5)); h.w([[x - q, y + 0.6, 0.5], [x - q * 0.3, y - 0.8, 0.7 + w * 0.05], [x + q * 0.3, y + 0.6, 0.6 + w * 0.04], [x + q, y - 0.4, 0.4]], 'half', 74 + 40 * hash2(i, 7, 5)); }
  },
  crane(h) { for (const [x, y, l, w, k] of [[216, 178, 62, 3.4, 60], [250, 187, 84, 5, 78], [232, 196, 104, 4, 66], [292, 180, 40, 2.6, 56], [276, 203, 88, 2.8, 52]]) h.w([[x - l * 0.55, y + 1, 1], [x - l * 0.2, y - 3, w], [x + l * 0.2, y + 2, w * 0.9], [x + l * 0.6, y - 2, 0.6]], 'half', k); },
  snake(h) { const S = h.way(PAP_ROAD, 8), n = S.length / 3 - 1; h.put(h.side(S, 1, 2), 'half', 112); h.put(h.side(S, -1, 1.7), 'dry', 128); for (let i = 0; i < 15; i++) { const z = 0.3 + 0.66 * i / 15, a = Math.floor(z * n) * 3, w = S[a + 2], dx = S[a + 3] - S[a], dy = S[a + 4] - S[a + 1], l = Math.hypot(dx, dy) || 1, q = 5 + w * 0.5, e = i % 2 ? 0.3 : -0.3, x = S[a] - dy / l * w * e, y = S[a + 1] + dx / l * w * e; h.w([[x - dx / l * q, y - dy / l * q, 0.5], [x, y, 1 + w * 0.03], [x + dx / l * q, y + dy / l * q, 0.4]], 'dry', 92); } },
  sun(h) { papSun(h.B, PAP_LIE.sun, Object.assign({}, h.o, { count: null, dark: 0.36 })); },
};
// the one that's being painted: k, how far she's got (0..1), and what little it does meanwhile (o.t: the clock)
const PAP_ANIMAL = { tiger: papTiger, carp: papCarp, crane: papCrane, snake: papSnake, sun: papSun };
// the mountains stand behind the edge of the plain, and that edge is mist: a ragged one
const papFoot = (() => { let C = null; return () => { if (C) return C; C = new Int16Array(656); for (let x = 0; x < 656; x++) C[x] = PAP_HZ + 8 - 5 * flbNoise(x * 0.06, 2, 9) - 4 * flbNoise(x * 0.35, 5, 9); return C; }; })();
// what's there for good: the far hills, a pine that leans in from the left, reeds, and the plain
function papGround(B, black, o) {
  const h = papPlain(B, o); for (const [L, w, k] of [[[[-10, 176], [30, 160], [70, 150], [104, 158], [150, 176]], 9, 34], [[[90, 178], [128, 160], [160, 152], [200, 166], [236, 184]], 8, 30], [[[214, 176], [250, 156], [280, 148], [304, 158]], 7, 28]]) h.w(L.map((p, i) => [p[0], p[1], i === 0 || i === L.length - 1 ? 1 : w]), 'half', k);
  for (const [x, y, l, w, k] of [[150, 236, 190, 2.4, 34], [470, 246, 120, 2, 30], [96, 306, 160, 3, 36], [232, 346, 150, 2.6, 34], [470, 330, 90, 2.6, 34]]) h.w([[x - l / 2, y, 0.8], [x - l * 0.15, y - 2, w], [x + l * 0.2, y + 1.6, w * 0.8], [x + l / 2, y - 1, 0.5]], 'dry', k);
  // the pine: a trunk that turned round the wind, and what grows on it
  h.w([[-12, 366, 17], [2, 306, 15], [-4, 250, 12], [14, 196, 11], [6, 152, 10], [24, 118, 8], [62, 101, 6], [104, 102, 3.6], [142, 112, 1]], 'half', 205); h.w([[-14, 350, 5], [-9, 300, 5], [-13, 250, 4], [2, 198, 4], [-3, 152, 3.4], [14, 114, 3], [54, 96, 2.4], [96, 98, 1.2]], 'wet', 245); h.w([[10, 190, 5], [34, 176, 4], [56, 180, 2.4], [74, 174, 0.8]], 'half', 220); h.w([[60, 102, 3], [84, 88, 2.2], [104, 86, 0.7]], 'half', 225); h.w([[118, 104, 2], [136, 122, 1.6], [150, 126, 0.5]], 'full', 225);
  for (const [x, y, k, n] of [[34, 106, 1.25, 13], [62, 92, 1.3, 13], [88, 82, 1.1, 11], [108, 84, 1.2, 12], [112, 101, 1.05, 11], [140, 109, 1.15, 12], [154, 125, 0.95, 10], [40, 172, 1.1, 11], [62, 175, 1.1, 11], [80, 172, 0.9, 10], [14, 136, 0.9, 9]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (0.04 + 0.92 * i / (n - 1)) + (hash2(i, x, 3) - 0.5) * 0.16, l = 14 * k * (0.75 + 0.45 * hash2(i, y, 4)); h.w([[x, y, 1.5], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 0.6, 1.5 * k], [x + Math.cos(a) * l, y + Math.sin(a) * l + 1, 0.4]], 'full', 205 + 40 * hash2(i, x + y, 5)); }
  // reeds, near
  for (const [x, a, l, w] of [[612, -20, 82, 2.6], [622, -6, 104, 3], [632, -26, 66, 2.4], [640, 6, 92, 2.6], [600, -34, 52, 2], [648, -14, 120, 3]]) { const c = Math.sin(a * D2R), u = Math.cos(a * D2R); h.w([[x, 372, w], [x + c * l * 0.5 + 2, 372 - u * l * 0.5, w * 0.9], [x + c * l * 1.15 - 4, 372 - u * l, 0.4]], 'full', 225); }
  if (black) for (let i = 0; i < 46; i++) { const x = 660 * hash2(i, 1, 77), y = 190 * hash2(i, 2, 77) - 4, r = 0.7 + 1.5 * Math.pow(hash2(i, 3, 77), 4); h.dot(x, y, r, 90 + 120 * hash2(i, 4, 77)); } else for (const [x, y, k] of [[262, 118, 1], [274, 111, 0.8], [246, 124, 0.7]]) { h.w([[x - 6 * k, y - 2 * k, 0.5], [x - 2.4 * k, y - 2.4 * k, 1.1 * k], [x, y, 0.6]], 'line', 190); h.w([[x, y, 0.6], [x + 2.6 * k, y - 2.8 * k, 1.1 * k], [x + 6 * k, y - 1.4 * k, 0.4]], 'line', 190); }
}
// a page: the plain color of it, and every piece of the country by itself so one of them can get up and leave its place empty
function papPage(ST, black, more) {
  const S = fieldCanvas(), c = PK(black ? '#191822' : '#f3ecdd'), look = black ? 'white' : 'ink', B = papInk(AW + 16, AH + 16), one = (f, lk) => { B.begin(-8, -8); f(B); B.end(null, lk || look); const o = document.createElement('canvas'); o.width = AW + 16; o.height = AH + 16; o.getContext('2d').drawImage(B.c, 0, 0); return o; }, P = {}; S.P.fill(c); ST.bg = S.done(); ST.front = fieldCanvas().done();
  P.base = one(() => papGround(B, black)); if (more) more(P, one, B); for (const k of Object.keys(PAP_REST)) P[k] = one(() => { B.cut = k === 'tiger' ? papFoot() : null; PAP_REST[k](papPlain(B)); B.cut = null; }, k === 'sun' && !black ? 'sun' : look); return P;
}
FIELDS.arpaper = { name: 'On the Paper', sun: 0, sunCol: [255, 250, 238], amb: [1, 1, 1], lit: true, vig: 0.22, paint(ST) { this.parts = papPage(ST, false); } };
FIELDS.arpaperblack = { name: 'Black Paper', sun: 0, sunCol: [236, 240, 255], amb: [1, 1, 1], lit: true, vig: 0.6, paint(ST) { this.parts = papPage(ST, true); } };
// the black page again, once somebody has been through it with a sword: a cut from (x0, y0) to (x1, y1), its edges curled back, and the light that comes in by it
const PAP_CUT = { x0: 356, y0: 76, x1: 240, y1: 218 };
function papCutWay(w) { const C = PAP_CUT, P = []; for (let i = 0; i <= 8; i++) { const z = i / 8; P.push([lerp(C.x0, C.x1, z) + 5 * Math.sin(z * 5), lerp(C.y0, C.y1, z) + 2 * Math.sin(z * 9), w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.03 + z * 0.94)), 0.6)]); } return papWay(P, 6); }
// one lip of a cut (S, a way): how far it's bent up, H at the most, on side sd. Torn, so it runs out into points
function papLip(S, H, sd) { const n = S.length / 3 - 1, A = [], Z = []; for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n, i + 1) * 3, dx = S[b] - S[a], dy = S[b + 1] - S[a + 1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sd, ny = -dx / l * sd, z = i / n, w = S[i * 3 + 2] * 0.8, h = H * Math.pow(Math.sin(Math.PI * clamp(z, 0, 1)), 0.7) * (0.62 + 0.38 * Math.sin(z * (sd > 0 ? 7.3 : 10.7) + sd * 1.7)); A.push([S[i * 3] + nx * w, S[i * 3 + 1] + ny * w]); Z.push([S[i * 3] + nx * (w + h), S[i * 3 + 1] + ny * (w + h)]); } return A.concat(Z.reverse()); }
FIELDS.arpapercut = { name: 'Black Paper, Cut', sun: 0, sunCol: [255, 246, 226], amb: [1, 1, 1], lit: true, vig: 0.6, paint(ST) {
  this.parts = papPage(ST, true, (P, one, B) => {
    const h0 = one, o = document.createElement('canvas'); o.width = AW + 16; o.height = AH + 16; const g = o.getContext('2d'); g.drawImage(P.base, 0, 0); g.translate(8, 8); const S = papCutWay(7), fill = (W, col) => { const L = papBody(W); g.fillStyle = col; g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); };
    void h0; void B; const poly = (Q, c, ox = 0, oy = 0) => { g.fillStyle = c; g.beginPath(); for (const q of Q) g.lineTo(q[0] + ox, q[1] + oy); g.fill(); };
    // a sword's cut: long and thin, with the light of the other side in it. Its two edges stand up a little, gray on the back, and the paper has torn on in one place
    fill(papCutWay(9), '#04030a'); for (const [H, sd, c, e] of [[7, 1, '#5e5866', '#a39a94'], [3.4, -1, '#2c2938', '#4b4656']]) { poly(papLip(S, H + 2, sd), '#04030a', 2, 3); poly(papLip(S, H, sd), c); poly(papLip(S, H * 0.42, sd), e); }
    fill(papCutWay(4.6), '#ffdf9e'); fill(papCutWay(2.6), '#fffdf4');
    for (const [z, dx, dy] of [[0.36, 11, -3]]) { const n = S.length / 3 - 1, k = Math.min(n - 1, Math.floor(z * n)), f = z * n - k, x = lerp(S[k * 3], S[k * 3 + 3], f), y = lerp(S[k * 3 + 1], S[k * 3 + 4], f); poly([[x - 1, y - 2.6], [x + dx, y + dy], [x + 1, y + 2.6]], '#04030a', 1, 1); poly([[x - 1, y - 1.8], [x + dx, y + dy], [x + 1, y + 1.8]], '#ffdf9e'); }
    P.base = o;
  });
} };
