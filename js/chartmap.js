'use strict';
// AREA 5'S MAP IS A SEA CHART (docs/plan/76-area-5.md, "The map"; 2026-12-24). It used to be drawn fresh every night, off the light, so what the Harbour Master hands over is a blank one.
// The sheet is there from the start: the paper, its folds, the lines off the compass. The sea itself is inked in round each stop as they reach it, with Tess's notes beside it.
// js/run.js drawMap calls runChart(g, { M, s, cx, XY, T, wk }) once, before the roads. Nothing here is needed anywhere else.
const CHART = { pics: {}, W: 0,
  INK: ['#33476e', '#4c6592', '#7690bc', '#a9bfe0', '#e2ecff'], RED: '#e08a6a',
  NOTES: {
    13: ['SIMON SICK HERE', 'NOT A ROCK', 'WHALE. BIG', 'NO WIND', 'HAT WENT IN HERE', 'TOO DEEP', 'STARS ON FISH', 'ASH ASLEEP AT WHEEL', 'LEFT A BIT', 'WHO PACKED THIS', 'RIVAL SICK HERE', 'STILL SEA'],
    14: ['NICE BREAD', 'ANOTHER CAT', 'WRONG BOAT', 'DON\'T BUY THIS', 'LOST SOPHIE', 'FOUND SOPHIE', 'GOOSE', 'LOUD', 'SMELLS OF PAINT', 'OWED ONE HAT', 'SIMON DANCED', 'BRIDGE. SORT OF'],
    15: ['SLIPPERY', 'PUFFINS', 'STAIRS', 'MORE STAIRS', 'ONE CUP', 'BOOTS OFF', 'DON\'T LOOK DOWN', 'STILL STAIRS', 'VERY CLEAN', 'WINDY', 'WHO LIVES HERE', 'NO LIGHT'],
  },
};
{
  const W2 = (n, a, b, c) => { const x = Math.floor(a), y = Math.floor(b), u = a - x, v = b - y, s = q => q * q * (3 - 2 * q), h = (i, j) => hash2(x + i, y + j, n + c); return lerp(lerp(h(0, 0), h(1, 0), s(u)), lerp(h(0, 1), h(1, 1), s(u)), s(v)); };
  const deep = (seed, x, y) => 0.62 * W2(seed, x / 46, y / 46, 1) + 0.28 * W2(seed, x / 21, y / 21, 2) + 0.1 * W2(seed, x / 9, y / 9, 3);
  const words = (g, s, x, y, col) => { g.fillStyle = col; [...s].forEach((ch, n) => { const b = ch === "'" ? '010010000000000' : ch === '.' ? '000000000000010' : A5S_ABC[ch]; if (b) for (let k = 0; k < 15; k++) if (b[k] === '1') g.fillRect(x + n * 4 + k % 3, y + Math.floor(k / 3), 1, 1); }); };
  const cvOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // the paper: a dark blue sheet, folded in eight, a border, and the lines off two compasses
  const paper = (W, H, seed) => {
    const c = cvOf(W, H), g = c.getContext('2d'), P = ['#0d1326', '#10182e', '#141e38', '#192542']; for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = W2(seed, x / 60, y / 40, 9) * 2.2 + hash2(x, y, seed + 5) * 0.9; g.fillStyle = P[clamp(Math.floor(v), 0, 3)]; g.fillRect(x, y, 2, 1); }
    for (let x = 101; x < W; x += 101) for (let y = 0; y < H; y++) { g.fillStyle = 'rgba(4,6,16,0.5)'; g.fillRect(x, y, 1, 1); g.fillStyle = 'rgba(120,146,200,0.12)'; g.fillRect(x + 1, y, 1, 1); } g.fillStyle = 'rgba(4,6,16,0.45)'; g.fillRect(0, H / 2 | 0, W, 1); g.fillStyle = 'rgba(120,146,200,0.1)'; g.fillRect(0, (H / 2 | 0) + 1, W, 1);
    g.fillStyle = 'rgba(118,144,188,0.17)'; for (const [X, Y] of [[W * 0.3, H * 0.82], [W * 0.78, H * 0.2]]) for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.1; for (let d = 16; d < W; d += i % 2 ? 4 : 1) { const x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d; if (x < 0 || y < 0 || x > W || y > H) break; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    for (const [y, h] of [[2, 1], [6, 1], [H - 7, 1], [H - 3, 1]]) { g.fillStyle = 'rgba(118,144,188,0.5)'; g.fillRect(0, y, W, h); } for (let x = 0; x < W; x += 24) { g.fillStyle = x % 48 ? 'rgba(118,144,188,0.45)' : 'rgba(118,144,188,0.12)'; g.fillRect(x, 3, 24, 3); g.fillRect(x, H - 6, 24, 3); }
    return c;
  };
  const rose = (g, X, Y, r, I) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - TAU / 4, L = i % 2 ? r * 0.55 : r; for (let d = 0; d < L; d++) { const w = Math.round((1 - d / L) * (i % 2 ? 1.6 : 2.6)); for (let k = -w; k <= w; k++) { g.fillStyle = k < 0 ? I[1] : I[3]; g.fillRect(Math.round(X + Math.cos(a) * d - Math.sin(a) * k), Math.round(Y + Math.sin(a) * d + Math.cos(a) * k), 1, 1); } } } g.fillStyle = CHART.RED; g.fillRect(X - 1, Y - r - 5, 3, 1); g.fillRect(X, Y - r - 7, 1, 4); g.fillRect(X - 1, Y - 1, 3, 3); };
  const ship = (g, x, y, f, I, s = 1) => { const p = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(f > 0 ? x + a * s : x - (a + w) * s), Math.round(y + b * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); }; p(-5, 0, 11, 1, I[4]); p(-4, 1, 9, 1, I[2]); p(-3, 2, 6, 1, I[1]); p(0, -8, 1, 8, I[3]); p(1, -7, 3, 1, I[3]); p(1, -6, 4, 1, I[3]); p(1, -5, 5, 1, I[2]); p(1, -4, 5, 1, I[2]); p(-3, -5, 3, 1, I[2]); p(-4, -4, 4, 1, I[2]); p(-4, -3, 4, 1, I[1]); };
  const whale = (g, x, y, I) => { const R = ['..............##..##', '...............####.', '....######......##..', '..##########...##...', '.################...', '#.#############.....', '################....', '.##.##########......', '...########.........'], C = { '#': I[2] }; R.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') { g.fillStyle = j > 6 ? I[1] : j < 4 ? I[3] : C[q]; g.fillRect(x + i, y + j, 1, 1); } })); g.fillStyle = I[4]; g.fillRect(x + 4, y - 4, 1, 4); g.fillRect(x + 2, y - 5, 2, 1); g.fillRect(x + 5, y - 5, 2, 1); g.fillStyle = '#0d1326'; g.fillRect(x + 3, y + 5, 1, 1); };
  // the sea as it is once somebody has been there
  const inked = (W, H, act, seed) => {
    const c = cvOf(W, H), g = c.getContext('2d'), I = CHART.INK, land = act === 13 ? 0.76 : act === 14 ? 0.8 : 0.66, LV = [0.3, 0.38, 0.46, 0.54, 0.62], D = new Float32Array((W + 2) * (H + 2)); for (let y = 0; y < H + 2; y++) for (let x = 0; x < W + 2; x++) D[y * (W + 2) + x] = deep(seed, x, y) + (act === 15 ? 0.32 * Math.max(0, x / W - 0.55) : 0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = D[y * (W + 2) + x], r = D[y * (W + 2) + x + 1], d = D[(y + 1) * (W + 2) + x];
      if (q > land) { g.fillStyle = (q - land) < 0.012 ? I[4] : (x + y) % 5 === 0 ? '#3a4a5e' : '#24304a'; g.fillRect(x, y, 1, 1); continue; } if (q > land - 0.03 && (x + y * 2) % 4 === 0) { g.fillStyle = I[1]; g.fillRect(x, y, 1, 1); }
      for (let i = 0; i < LV.length; i++) if ((q < LV[i]) !== (r < LV[i]) || (q < LV[i]) !== (d < LV[i])) { if (i % 2 && (x + y) % 3 === 0) break; g.fillStyle = I[i > 2 ? 1 : 0]; g.fillRect(x, y, 1, 1); break; } }
    const Q = (i, k) => hash2(i, k, seed + 40);
    // how deep it is, here and there
    for (let i = 0; i < W * H / 1500; i++) { const x = Math.round(Q(i, 1) * W), y = 14 + Math.round(Q(i, 2) * (H - 30)), q = D[y * (W + 2) + Math.min(W, x)]; if (q > land - 0.05) continue; const n = String(Math.round((0.86 - q) * 130)); g.fillStyle = I[1]; let k = 0; for (const ch of n) { const b = { 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110' }[ch]; for (let j = 0; j < 15; j++) if (b[j] === '1') g.fillRect(x + k * 4 + j % 3, y + Math.floor(j / 3), 1, 1); k++; } }
    if (act === 13) { whale(g, Math.round(W * 0.42), 44, I); whale(g, Math.round(W * 0.7), H - 56, I); for (let i = 0; i < 26; i++) { const x = Math.round(Q(i, 5) * W), y = 16 + Math.round(Q(i, 6) * (H - 40)); g.fillStyle = I[2]; for (const [a, b] of [[0, 1], [1, 0], [2, 0], [3, 1], [4, 1], [5, 0], [6, 0], [7, 1]]) g.fillRect(x + a, y + b, 1, 1); } }
    if (act === 14) { for (let i = 0; i < 74; i++) { const x = Math.round(Q(i, 5) * W), y = 22 + Math.round(Q(i, 6) * (H - 44)); if (i % 2) { const j = i - 1, X = Q(j, 5) * W, Y = 22 + Q(j, 6) * (H - 44), n = Math.hypot(X - x, Y - y); if (n < 90) for (let d = 0; d < n; d += 3) { g.fillStyle = I[1]; g.fillRect(Math.round(lerp(x, X, d / n)), Math.round(lerp(y, Y, d / n) + 4 * Math.sin(d / n * Math.PI)), 1, 1); } } ship(g, x, y, Q(i, 7) > 0.5 ? 1 : -1, I, 0.8 + 0.7 * Q(i, 8)); } }
    if (act === 15) { const X = W - 46, Y = MAP_CY - MAPV.y; for (let r = 22; r < 300; r += 26) for (let a = 0; a < TAU; a += 1.3 / r) { const x = Math.round(X + Math.cos(a) * r), y = Math.round(Y + Math.sin(a) * r); if (x >= 0 && x < W && Math.floor(a * r / 5) % 2) { g.fillStyle = I[r < 60 ? 2 : 1]; g.fillRect(x, y, 1, 1); } } for (let i = 0; i < 9; i++) { const a = Math.PI * (0.62 + 0.095 * i); for (let d = 26; d < 230; d += 2) { g.fillStyle = I[0]; g.fillRect(Math.round(X + Math.cos(a) * d), Math.round(Y - Math.sin(a) * d + 2 * Math.sin(a) * d * (i > 4 ? 1 : 0)), 1, 1); } } }
    rose(g, Math.round(W * 0.3), Math.round(H * 0.82), 15, I); rose(g, Math.round(W * 0.78), Math.round(H * 0.2), 12, I); return c;
  };
  // the edge of what's been drawn: ragged, as it was done on somebody's knees
  const span = (seed, R) => { const L = []; for (let y = -R; y <= R; y++) { const w = Math.sqrt(Math.max(0, R * R - y * y)), j = 5 * W2(seed, y / 5, 0.5, 21) + 3 * hash2(y, 3, seed); L.push([y, Math.max(0, w - j), Math.max(0, w - 5 * W2(seed, y / 5, 7.5, 22) - 3 * hash2(y, 4, seed))]); } return L; };
  const stamp = (g, src, x, y, R, seed) => { for (const [dy, a, b] of span(seed, Math.round(R))) { const Y = Math.round(y + dy), X = Math.max(0, Math.round(x - a)), w = Math.min(src.width - X, Math.round(a + b)); if (Y < 0 || Y >= src.height || w <= 0) continue; g.drawImage(src, X, Y, w, 1, X, Y, w, 1); } };
  const REACH = 62;
  // Tess's note under a stop they've left, on two short lines so it keeps to its own column
  const wrap = s => { const L = ['']; for (const w of s.split(' ')) { const l = L[L.length - 1]; if (l && l.length + 1 + w.length > 10) L.push(w); else L[L.length - 1] = l ? l + ' ' + w : w; } return L; };
  const note = (g, act, i, x, y, k, H) => {
    const N = CHART.NOTES[act], L = wrap(N[i % N.length]), low = y + 34 > H - 10, Y = Math.round(low ? y - 20 - 7 * L.length : y + 19); let n = Math.round(L.join('').length * k);
    L.forEach((l, r) => { const q = l.slice(0, Math.max(0, n)); n -= l.length; if (!q) return; const X = Math.max(3, Math.round(x - l.length * 2)); g.fillStyle = 'rgba(13,19,38,0.78)'; g.fillRect(X - 2, Y + r * 7 - 1, q.length * 4 + 3, 7); words(g, q, X, Y + r * 7, CHART.RED); });
  };
  CHART.draw = function (g, o) {
    const { M, s, cx, XY, T, wk } = o, W = Math.max(MAPV.w, Math.ceil(mapW(M))), H = MAPV.h, seed = (s.seed % 9000) + s.act * 17, key = seed + ':' + W, P = this.pics.key === key ? this.pics : (this.pics = { key, paper: paper(W, H, seed), sea: inked(W, H, s.act, seed), done: '' });
    // where they have been: kept, until there's one more
    const been = s.path.filter(id => M.nodes[id] && !(T && T.n.id === id)), st = XY(null), id = been.join(); if (P.done !== id || !P.cv) { P.cv = P.cv || cvOf(W, H); P.done = id; const q = P.cv.getContext('2d'); q.clearRect(0, 0, W, H); q.drawImage(P.paper, 0, 0); stamp(q, P.sea, st.x, st.y - MAPV.y, 44, seed); been.forEach((n, i) => { const p = XY(M.nodes[n]); stamp(q, P.sea, p.x, p.y - MAPV.y, REACH, seed + i); }); been.forEach((n, i) => { if (i === been.length - 1) return; const p = XY(M.nodes[n]); note(q, s.act, i + (seed % 5), p.x, p.y - MAPV.y, 1, H); }); }
    const sx = clamp(Math.round(cx), 0, Math.max(0, W - MAPV.w)); g.drawImage(P.cv, sx, 0, MAPV.w, H, MAPV.x, MAPV.y, MAPV.w, H);
    // the last one, or the one they're on the way to: drawn as it's watched
    if (T && wk > 0.35) { const p = XY(T.n), k = smooth(clamp((wk - 0.35) / 0.65, 0, 1)); g.save(); g.beginPath(); g.rect(MAPV.x, MAPV.y, MAPV.w, H); g.clip(); g.translate(MAPV.x - sx, MAPV.y); stamp(g, P.sea, p.x, p.y - MAPV.y, REACH * k, seed + been.length); g.restore(); }
    // and what she writes about the one they're leaving
    if (T && been.length) { const p = XY(M.nodes[been[been.length - 1]]); g.save(); g.beginPath(); g.rect(MAPV.x, MAPV.y, MAPV.w, H); g.clip(); g.translate(MAPV.x - sx, MAPV.y); note(g, s.act, been.length - 1 + (seed % 5), p.x, p.y - MAPV.y, clamp((wk - 0.1) / 0.7, 0, 1), H); g.restore(); }
  };
}
const runChart = (g, o) => { if (o.s && o.s.act >= 13 && o.s.act <= 15) CHART.draw(g, o); };
