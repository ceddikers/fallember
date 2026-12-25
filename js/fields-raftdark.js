'use strict';
// AREA 5 ACT 2, LAMPS OUT (2026-12-25, docs/plan/82, sections 2a and 3.1). Two fields, one place:
//   FIELDS.raftdark   the canal on the Raft at night with every lamp out: black water, a thousand dark boats, more stars than anybody's ever seen, and one light, at the left edge: her
//   FIELDS.raftsalt   the same place a minute after Brack has dropped his sword in it: it's all gone white and flat, and the sky is under your feet
// RDK holds where things are, for js/foes/brack*.js: hz the water line at the far end, moon.
const RDK = { hz: 158, base: 206, moon: [404, 50, 17] };
// the town with no lights on: boat on boat, roof on roof, masts. n: which row (0 far away, 1 nearer, 2 the two sides of the canal). Gives how high it is at x and what is there
function rdkTown(n) {
  const W = AW + 60, T = new Uint8Array(W * 260), at = (x, y) => (Math.round(259 - (RDK.hz + [0, 3, 7][n] - y))) * W + Math.round(x) + 30, S = 7300 + n * 31, set = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x < -30 || x >= AW + 30) return; const i = at(x, y); if (i >= 0 && i < T.length && !(T[i] && v > 3 && v !== 5)) T[i] = v; };
  const hi = x => { const d = Math.abs(x - 320); return n === 0 ? 8 + 5 * Math.sin(x * 0.03) + (d < 46 ? -4 : 0) : n === 1 ? (d < 78 ? 0 : 8 + Math.pow(d - 78, 0.8) * 0.4) : d < 168 ? 0 : 16 + Math.pow(d - 168, 0.9) * 0.86; };
  let i = 0; for (let x = -34; x < AW + 34; i++) {
    const h = k => hash2(i, k, S), w = [9, 16, 30][n] * (0.7 + 0.8 * h(1)), H = hi(x + w / 2); if (H < 3) { x += w * 0.6; continue; } const base = RDK.hz + [0, 3, 7][n], fl = Math.max(4, H * (0.55 + 0.6 * h(2))), hull = [3, 6, 13][n];
    // a hull, round at both ends
    for (let X = -2; X <= w + 2; X++) { const e = Math.abs(X - w / 2) / (w / 2 + 2), up = Math.round([0.5, 1.6, 5][n] * Math.pow(e, 4)); for (let y = -up; y < hull; y++) if (e < 0.7 + 0.3 * Math.sqrt(1 - Math.max(0, y) / hull)) set(x + X, base - (hull - y), 1); }
    // rooms on top of it, each one its own size, and a roof
    let y = base - hull, x0 = x + 1, x1 = x + w - 1, r = 0; while (y > base - hull - fl && r < 6) { const rh = [4, 7, 15][n] * (0.8 + 0.5 * h(10 + r)); for (let j = 0; j < rh; j++) for (let X = x0; X <= x1; X++) set(X, y - j, 2 + (r & 1)); if (n) for (let X = x0 + 3; X < x1 - 3; X += [0, 5, 10][n]) if (hash2(Math.round(X), r + i * 9, S) < 0.62) for (let j = 0; j < [0, 3, 6][n]; j++) for (let q = 0; q < [0, 2, 4][n]; q++) set(X + q, y - rh * 0.34 - j, 5); y -= rh; const d = (x1 - x0) * 0.12 * h(20 + r); x0 += d * (h(30 + r) < 0.5 ? 1 : 0.2); x1 -= d * (h(30 + r) < 0.5 ? 0.2 : 1); r++; }
    { const c = (x0 + x1) / 2, hw = (x1 - x0) / 2 + [1, 2, 4][n], g = h(3), rh = hw * (g < 0.5 ? 0.86 : g < 0.8 ? 0.66 : 0.5), lean = (h(9) - 0.5) * 0.7; for (let j = 0; j < rh; j++) { const z = j / rh, k = g < 0.5 ? 1 - z : g < 0.8 ? (z < 0.5 ? 1 - z * 0.44 : (1 - z) * 1.56) : Math.sqrt(1 - z * z); for (let X = -hw * k; X <= hw * k; X++) set(c + X + lean * hw * z * (g < 0.8 ? 1 : 0), y - j, 8); } if (h(4) < 0.6) { const cx = c + hw * (h(4) < 0.3 ? -0.42 : 0.4), cw = [1, 2, 5][n], ch = [3, 6, 13][n]; for (let j = 0; j < ch; j++) for (let q = 0; q < cw + (j > ch - 3 && n ? 2 : 0); q++) set(cx + q - (j > ch - 3 && n ? 1 : 0), y - rh * 0.4 - j, 3); } }
    // a mast, its yards, a sail tied up on it, and the lines down from the top
    if (h(5) < 0.62) { const mx = x + w * (0.2 + 0.6 * h(6)), mh = fl + [10, 24, 62][n] * (0.7 + 0.6 * h(7)), top = base - hull - mh, th = [1, 1, 3][n]; for (let Y = top; Y < base - 4; Y++) for (let q = 0; q < th; q++) set(mx + q, Y, 4); for (const [k, l] of [[0.12, 0.3], [0.36, 0.46]]) { const L = mh * l * 0.62, Y = top + mh * k; for (let q = -L; q <= L; q++) { set(mx + q, Y + Math.abs(q) * 0.06, 4); if (Math.abs(q) < L * 0.86) for (let z = 1; z < [1, 2, 5][n] * (0.8 + 0.4 * Math.sin(q * 0.9)); z++) set(mx + q, Y + z + Math.abs(q) * 0.06, 6); } } for (const s of [-1, 1]) { const L = mh * 0.42, n2 = Math.ceil(mh); for (let q = 0; q < n2; q++) set(mx + s * L * q / n2, top + mh * 0.96 * q / n2, 7); } }
    x += w + [1, 2, 5][n] * (0.6 + h(8) * 1.6);
  }
  return { get: (x, y) => { x = Math.round(x) + 30; y = Math.round(259 - (RDK.hz + [0, 3, 7][n] - y)); return x < 0 || x >= W || y < 0 || y > 259 ? 0 : T[y * W + x]; } };
}
// the sky: a cold black, the long pale band of it going over the town, and all of them
function rdkSky(salt, bare) {
  const P = (salt ? ['#02041a', '#050926', '#091238', '#0e1c4c', '#162c66', '#234484', '#3a64a4', '#6494c8'] : ['#02040f', '#04081a', '#070e26', '#0b1634', '#112145', '#1a3058', '#28456e', '#3c5f88']).map(PK), [mx, my, mr] = RDK.moon;
  return (x, y) => {
    const k = clamp((y + 8) / (RDK.hz + 8), 0, 1), b = (y - 20) - (150 - x * 0.34) + 34 * (flbNoise(x / 60, y / 60, 7401) - 0.5), m = Math.exp(-b * b / 1700), n = flbNoise(x / 17, y / 12, 7403), rift = Math.exp(-Math.pow(b - 5 - 10 * (n - 0.5), 2) / 60), dm = Math.hypot(x - mx, y - my);
    if (dm < mr && !bare) { const cr = flbNoise(x / 6, y / 6, 7411), lim = Math.hypot(x - mx + 3, y - my + 3) / mr; return PK(cr > 0.66 ? '#a8bcd8' : lim > 0.92 ? '#b8cce8' : cr > 0.5 ? '#cfdcf0' : '#e8f0fc'); }
    const st = hash2(x, y, 7405), dens = 0.0035 + 0.02 * m * clamp(n * 1.8 - 0.4, 0, 1); if (st < dens && dm > mr + 9) { const h = hash2(x, y, 7407); return PK(h > 0.9 ? '#ffffff' : h > 0.7 ? '#d4e4ff' : h > 0.4 ? '#8ca8dc' : '#5870a8'); }
    let v = 0.2 + 3.6 * Math.pow(k, 2.2) + 2.6 * m * clamp(n * 1.7 - 0.36, 0, 1) - 1.7 * rift * m + (bare ? 1.2 : 3.4 * Math.exp(-(dm - mr) / 15)) * (dm < mr ? 0.4 : 1) + 1.1 * Math.exp(-Math.max(0, dm - mr) / 60) + 1.5 * Math.exp(-Math.pow((y - RDK.hz) / 26, 2)); return P[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, 7)];
  };
}
function rdkPaint(S, salt) {
  const F = salt ? FIELDS.raftsalt : FIELDS.raftdark, c = fieldCanvas(), { put } = c, { hz, base } = RDK, M = c.M; flMats(); FL.begin(c, F.lit); const xs = f => { for (let x = -M; x < AW + M; x++) f(x); }, sky = rdkSky(salt), sky2 = rdkSky(salt, true), T = [0, 1, 2].map(rdkTown), [mx] = RDK.moon;
  // what is over the water at a point: used for the picture and for what the water gives back
  const C = salt ? [['#132450', '#1a3060', '#4468a4'], ['#0c1840', '#152854', '#6c98d4'], ['#080f2c', '#101e48', '#a4c8f4']] : [['#142650', '#1a3060', '#345890'], ['#0c1a3a', '#122650', '#4470a4'], ['#081028', '#0e1c3e', '#5c8cc4']], win = salt ? ['#0a1638', '#070e28', '#050a1c'] : ['#0a142c', '#060c1e', '#03060f'], MD = salt ? ['#2c4c88', '#345c9c', '#3c68ac'] : ['#20406c', '#20406c', '#22406e'], sol = v => v && (v < 5 || v === 8), FR = salt ? ['#2c4880', '#3c60a0', '#5480bc'] : null;
  const over = (x, y, S2) => {
    for (let n = 2; n >= 0; n--) { const v = T[n].get(x, y); if (!v) continue; const toM = x < mx ? 1 : -1, edge = !T[n].get(x, y - 1), side = !T[n].get(x + toM, y) || T[n].get(x + toM, y) === 7, K = C[n]; if (v === 7) return PK(salt ? FR[n] : K[1]); if (v === 5) { const gt = (X, Y) => T[n].get(X, Y) === 5; if (!gt(x, y + 1)) return PK(MD[n]); if (n === 2 && !gt(x, y - 2) && gt(x, y - 1)) return PK(K[0]); return PK(n && hash2(x >> 2, y >> 3, 7429) > 0.86 && !gt(x + toM, y) ? K[2] : win[n]); }
      // the moon only gets the tops of things, and the sides turned to it, and less of those the further down you go
      const low = clamp((y - (hz - [14, 34, 92][n])) / [14, 34, 92][n], 0, 1); if (edge || side && hash2(x, y >> 1, 7) < 0.85 - 0.6 * low) return PK(K[2]); if (v === 6) return PK(salt ? (hash2(x >> 1, y, 9) < 0.5 ? K[2] : FR[n]) : K[1]);
      // salt lies on whatever's flat, and hangs off it
      if (salt) { let up = 1; while (up < 5 && T[n].get(x, y - up)) up++; const th = 1 + n * 0.8 + 1.4 * flbNoise(x / 5, n, 7423); if (up <= th) return PK(up < th * 0.6 ? K[2] : FR[n]); const h = hash2(x >> 1, n, 7425); if (h > 0.7) { let u = 1; const L = (3 + 9 * hash2(x >> 1, n, 7427)) * (0.4 + 0.4 * n); while (u < L && sol(T[n].get(x, y - u))) u++; if (u < L && !sol(T[n].get(x, y - u - 1)) || (h > 0.88 && v === 1 && y - (hz + [0, 3, 7][n] - [3, 6, 13][n]) < L * 0.6)) return PK(FR[n]); } }
      const ph = [2, 3, 4][n], ln = y % ph === 0, rw = Math.floor(y / ph), lt = 0.34 * (1 - low);
      if (v === 8) { const w = [3, 4, 7][n], X = x + (rw & 1) * (w >> 1), g = hash2(Math.floor(X / w), rw, 7421); return PK(ln || X % w === 0 ? K[0] : g + lt > 0.78 ? MD[n] : K[1]); } // shingles
      if (v === 1) return PK(ln ? win[n] : y - (hz + [0, 3, 7][n] - [3, 6, 13][n]) < 2 + n ? MD[n] : K[0]); // the side of a boat
      { const w = [6, 11, 19][n], g = hash2(Math.floor((x + rw * 7) / w), rw, 7423 + v); return PK(ln ? win[n] : (x + rw * 7) % w === 0 ? win[n] : g + lt > 0.72 ? K[1] : K[0]); } } // boards
    return (S2 ? sky2 : sky)(x, y); };
  for (let y = -M; y < hz + 8; y++) xs(x => put(x, y, over(x, y)));
  // ---- the water under it, black and quite still; or the salt, with the whole sky in it
  const G = new Map(), up = (x, y) => { const k = (Math.round(x) + 40) * 1000 + Math.round(y) + 20; let v = G.get(k); if (v === undefined) G.set(k, v = over(Math.round(x), Math.round(y), true)); return v; };
  for (let y = hz + 1; y < AH + M; y++) { const d = y - hz, sw = salt ? 0 : (flbNoise(y / 2.1, 3, 7431) - 0.5) * (2 + d * 0.09); xs(x => {
    if (T[2].get(x, y) && y < hz + 8) return; const sy = hz + 7 - (y - hz) * (salt ? 0.78 : 0.86), j = salt ? 0 : (flbNoise(x / 26, y / 1.6, 7433) - 0.5) * (1 + d * 0.05); let v = sy < -M ? sky2(x, -M) : up(clamp(x + sw + j, -30, AW + 29), sy); put(x, y, v); fieldShade(c, x, y, salt ? 0.3 + 0.2 * clamp(d / 200, 0, 1) : 0.46 + 0.16 * clamp(d / 160, 0, 1), salt ? [10, 20, 56] : [2, 5, 14]);
    // the moon's way over it to you, in pieces
    { const r = (x - mx) / ((salt ? 7 : 5) + d * (salt ? 0.17 : 0.3)), a = Math.exp(-r * r) * (salt ? 1 - d / 260 : 1), n = flbNoise(x / (4 + d * 0.05), y / (1.1 + d * 0.012), 7437) + 0.24 * (hash2(x >> 1, y, 7439) - 0.5), z = a * (0.5 + 0.9 * n); if (z > 0.62) put(x, y, PK(z > 0.98 ? '#dceaff' : z > 0.82 ? '#8cb0ec' : z > 0.7 ? '#4c74bc' : '#2c4c8c')); }
    if (!salt && flbNoise(x / 30, y / 1.5, 7435) > 0.74 && hash2(x >> 2, y, 7) < 0.4) put(x, y, PK(d < 40 ? '#1c3254' : '#142642')); }); }
  if (salt) rdkCrust(c, xs); else rdkBoards(c, xs);
  fieldFinish(c, salt ? 'raftsalt' : 'raftdark'); for (let y = -M; y < AH + M; y++) xs(x => { const d = Math.hypot((x - 300) / 440, (y - 215) / 262), a = clamp((d - 0.72) * 0.9, 0, 0.5); if (a > 0.03) fieldShade(c, x, y, a, [2, 4, 14]); });
  flToStage(F); F.lanterns = []; F.feet = [];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
// the pontoon: boards on barrels, tied up in the middle of the canal, wet
function rdkBoards(c, xs) {
  const base = RDK.base, { put } = c, N = (n, b, q = {}) => matGet('rdk' + n, b, q), WD = N('Wood', '#5c5468', { light: '#ffe8c0' }), WD2 = N('Wood2', '#4c485e', { light: '#ffe8c0' }), WD3 = N('Wood3', '#706478', { light: '#ffe8c0' }), BLK = N('Black', '#1c1e2e', { cold: true }), IRON = N('Iron', '#3c4458', { cold: true }), ROPE = N('Rope', '#8c8088', { light: '#fff0cc' });
  const sc = y => 0.62 + 1.1 * clamp((y - base) / 154, 0, 1.1), rowOf = v => Math.log(0.5 + 1.35 * clamp((v - 206) / 168, 0, 1.1)) * 11.6;
  for (let y = base; y < AH + c.M; y++) { const v = rowOf(y), rw = Math.floor(v), ln = Math.floor(rowOf(y - 1)) !== rw, s = sc(y), e0 = 84 - (y - base) * 0.92 + 5 * (hash2(rw, 1, 7441) - 0.5) * s, e1 = 556 + (y - base) * 0.92 + 5 * (hash2(rw, 2, 7441) - 0.5) * s; xs(x => {
    if (x < e0 || x > e1) { const g = Math.min(Math.abs(x - e0), Math.abs(x - e1)); if (g < 15 * s && g > 0) { const u = ((y + (x < 320 ? 0 : 9)) / (22 * s)) % 1, r = Math.sin(u * Math.PI); if (g < 13 * s * r) FL.px(x, y, g < 2 ? BLK : Math.floor(g / 3 / s) % 2 ? WD2 : WD, [x < 320 ? -0.7 : 0.7, 0.4 - g / 20, 0.5], { bias: -0.9 + (u < 0.12 || u > 0.88 ? -1 : 0) }); } return; }
    if (ln) { put(x, y, PK('#05070f')); return; } const X = (x - 320) / s + 900 + hash2(rw, 4, 7443) * 130, W = 118, col = Math.floor(X / W), fx = X - col * W, id = hash2(col, rw, 7445), seam = fx < 1.2 / s, peg = (Math.abs(fx - 6) < 1 / s || Math.abs(fx - W + 6) < 1 / s) && Math.abs(v - rw - 0.5) < 0.13, gr = flbNoise(X / 30, rw * 7 + (v - rw) * 3, 7447), wet = flbNoise(x / 58, y / 9, 7449), near = Math.min(x - e0, e1 - x);
    FL.px(x, y, id < 0.42 ? WD : id < 0.74 ? WD2 : WD3, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.5 + (seam ? -1.7 : 0) + (peg ? 1.4 : 0) + (id - 0.5) * 0.9 + (gr - 0.5) * 1.3 + (near < 4 * s ? 1.2 : 0) });
    // where it's wet the stars are in it
    if (wet > 0.62) { fieldShade(c, x, y, clamp((wet - 0.6) * 2.4, 0, 0.62), [10, 22, 52]); if (hash2(x, y, 7451) < 0.006) put(x, y, PK('#a8c4f4')); } }); }
  for (const [X, Y, x1, y1] of [[100, 214, 40, 172], [540, 214, 600, 172], [52, 262, -10, 200], [588, 262, 650, 200]]) { for (let k = 0; k <= 1; k += 0.006) { const x = lerp(X, x1, k), y = lerp(Y - 8, y1, k) + 11 * 4 * k * (1 - k); for (let j = 0; j < 2; j++) FL.px(x, y + j, ROPE, [0, 0.6 - j, 0.6], { bias: Math.floor(k * 60) % 3 === 0 ? -1 : 0.2 }); } const s = sc(Y); fieldPool(c, X, Y + 3 * s, 11 * s, 3 * s, [3, 4, 12], 0.6); for (let j = -13 * s; j < 3 * s; j++) for (let i = -4 * s; i <= 4 * s; i++) FL.px(X + i, Y + j, IRON, [i / 5 / s, j < -11 * s ? 1 : 0, 0.6], { bias: j < -11 * s ? 0.8 : 0 }); }
}
// the crust: salt dries in tiles with raised white edges. Far off they run together into one white line
const rdkCell = (x, y) => { const d = y - RDK.hz + 5, z = 96 / d, u = (x - 320) * z / 34 + 50, v = z * 4.6 + 20, iu = Math.floor(u), iv = Math.floor(v); let a = 9, b = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = iu + i, Y = iv + j, q = Math.hypot(X + 0.5 + 0.72 * (hash2(X, Y, 7461) - 0.5) - u, (Y + 0.5 + 0.72 * (hash2(X, Y, 7463) - 0.5) - v)); if (q < a) { b = a; a = q; id = hash2(X, Y, 7465); } else if (q < b) b = q; } return [b - a, id, z]; };
function rdkCrust(c, xs) {
  const { put } = c, hz = RDK.hz, [mx] = RDK.moon, W = ['#1a2c5c', '#284480', '#4066a8', '#6890cc', '#9cc0ee', '#dcecff'].map(PK), WM = ['#3a3450', '#5c5068', '#8c7884', '#bca49c', '#e4d0bc', '#fff0d8'].map(PK), DK = PK('#0a1434');
  // how lit it is where you are: the moon down the middle of it, and her lamp on the left
  const lit = (x, y) => { const d = y - hz, r = (x - mx) / (26 + d * 0.62); return 0.85 * Math.exp(-r * r); }, lamp = (x, y) => Math.exp(-Math.hypot(x + 6, (y - 238) * 1.5) / 74);
  for (let y = hz + 9; y < AH + c.M; y++) xs(x => {
    const [e, id, z] = rdkCell(x, y), d = y - hz, px = z * 0.03, gone = flbNoise(x / 40, y / 13, 7467), w = 0.022 + 0.085 * gone * gone, up = rdkCell(x, y + 1.4)[0], far = clamp(1 - d / 30, 0, 1), L = lit(x, y), lp = lamp(x, y), T = lp > 0.3 + 0.24 * bayer(x, y) ? WM : W, q = Math.max(L, lp * 1.1);
    if (far > 0 && bayer(x, y) < far * 0.5) { put(x, y, T[hash2(x >> 2, y, 7469) < 0.3 + 0.4 * q ? 2 : 1]); return; }
    if (e < w + px * 0.5) { const top = up > e; put(x, y, T[clamp(Math.floor((top ? 2.5 : 0.7) + 2.3 * q + 1.2 * (gone - 0.5) - e / w * 1.1 + (hash2(x, y, 7471) - 0.5)), 0, 5)]); return; }
    if (e < w + px * 0.5 + 0.03 && up < e) { put(x, y, DK); return; }
    // frost on some of the tiles, thickest at the edges
    const fr = clamp(1 - (e - w) / (0.08 + 0.36 * id), 0, 1) * (0.2 + 0.8 * id); if (hash2(x, y, 7473) < fr * 0.34) put(x, y, T[clamp(Math.floor((hash2(x, y, 7475) < 0.7 ? 0.6 : 1.6) + 1.9 * q), 0, 5)]); });
  // what stood up out of it: splinters, in bunches, along the cracks. None where the fight is
  const spl = (x, y, a, L, w, b) => { const ca = Math.cos(a), sa = Math.sin(a), T = lamp(x, y) > 0.34 ? WM : W; for (let s = 0; s <= L; s += 0.6) { const k = s / L, h = w * (k < 0.3 ? 0.7 + k : (1 - k) / 0.7); for (let j = -h; j <= h; j += 0.6) { const X = Math.round(x + ca * s - sa * j), Y = Math.round(y + sa * s + ca * j), rt = -sa * j > 0, e = Math.abs(j) > h - 0.9; put(X, Y, T[clamp(Math.round((rt === x < mx ? (e ? 4.6 : 3) : e ? 0.4 : 1.2) + b - 1.6 * (1 - k)), 0, 5)]); } } };
  const B = []; for (let i = 0; i < 150; i++) { const h = k => hash2(i, k, 7487), y = hz + 14 + 190 * Math.pow(h(1), 1.25), x = -20 + (AW + 40) * h(2), s = (y - hz) / 90; if (y > 200 && x > 90 - (y - 200) * 0.3 && x < 566 + (y - 200) * 0.2) continue; if (y <= 200 && Math.abs(x - mx) < 20 && h(3) < 0.7) continue; B.push([x, y, s, i]); }
  B.sort((a, b) => a[1] - b[1]); for (const [x, y, s, i] of B) { const h = k => hash2(i, k, 7489), n = 2 + Math.floor(4 * h(1)); fieldPool(c, x, y + 1, 13 * s, 3 * s, [3, 7, 26], 0.5); for (let j = 0; j < n; j++) spl(x + (h(j + 3) - 0.5) * 15 * s, y + 2 * h(j + 9) * s, -Math.PI / 2 + 0.9 * (h(j + 15) - 0.5), (7 + 25 * h(j + 21) * h(j + 27)) * s, (1.2 + 1.7 * h(j + 33)) * s, 0.5 + 0.8 * lit(x, y)); }
  // things it had hold of when it went: a post each side, thick with it, and what's grown up round the foot of them
  const N = matGet('rdkSalt', '#8cacdc', { light: '#eef6ff' });
  for (const [X, Y, s] of [[70, 222, 1], [566, 216, 0.9], [26, 262, 1.3], [612, 254, 1.2]]) { fieldPool(c, X, Y + 2, 15 * s, 4 * s, [4, 10, 34], 0.6); for (let j = -18 * s; j < 3 * s; j++) { const w = (4 + 2.4 * flbNoise(j / 2.4, X, 7477) + (j > -2 ? 3 : 0)) * s; for (let i = -w; i <= w; i++) FL.px(X + i, Y + j, N, [i / w * 0.9, j < -15 * s ? 1 : 0.1, 0.5], { bias: -0.7 + (hash2((X + i) >> 1, (Y + j) >> 1, 7) - 0.5) * 0.9 }); } for (let j = 0; j < 9; j++) { const h = k => hash2(j, X + k, 7497); spl(X + (h(1) - 0.5) * 20 * s, Y + 4 * s * h(2), -Math.PI / 2 + 1.1 * (h(3) - 0.5), (7 + 15 * h(4)) * s, (1.4 + 1.2 * h(5)) * s, 0.9); } }
}
{
  // her: the only lamp there is. She's just off the boards, on the left
  const HER = { x: 8, y: 178, fy: 246, r: 420, col: [255, 226, 178], k: 1.7, z: 60 }, lit = o => Object.assign({ key: { dir: [0.4, 0.8, 0.45], col: [150, 186, 255], k: 0.34 }, sky: [70, 92, 150], ground: [44, 52, 88], amb: 0.52, tint: 0.5, haze: [14, 24, 50], shadowCol: [3, 5, 18], shadowA: 0.5, shadowFrom: [8, 150], points: [HER] }, o);
  FIELDS.raftdark = { name: 'The Raft, Lamps Out', sun: { x: RDK.moon[0], y: RDK.moon[1] }, sunCol: [96, 120, 180], amb: [0.6, 0.64, 0.82], lanterns: [], paint: S => rdkPaint(S, false), lit: lit({ amb: 0.62 }), lights: [{ x: 60, y: 240, r: 330, ry: 0.6, col: [255, 214, 160], a: 0.62 }, { x: 330, y: 270, r: 330, ry: 0.42, col: [140, 172, 240], a: 0.3 }] };
  FIELDS.raftsalt = { name: 'Low Tide', sun: { x: RDK.moon[0], y: RDK.moon[1] }, sunCol: [130, 160, 220], amb: [0.62, 0.68, 0.86], lanterns: [], paint: S => rdkPaint(S, true), lit: lit({ amb: 0.66, sky: [96, 128, 200], ground: [84, 112, 180], haze: [20, 36, 84], shadowCol: [14, 24, 60], shadowA: 0.4 }), lights: [{ x: 60, y: 240, r: 260, ry: 0.6, col: [255, 220, 176], a: 0.26 }, { x: 350, y: 262, r: 320, ry: 0.42, col: [150, 190, 255], a: 0.16 }] };
  if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.raftdark = null; FIELD_DETAIL.raftsalt = null; }
  if (typeof FIELD_ANIM !== 'undefined') {
    const [mx, my, mr] = RDK.moon, twinkle = (q, t, n, flip) => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 7491), x = Math.round(h(1) * AW), y = Math.round(h(2) * 104), a = Math.sin(t * (0.8 + 1.8 * h(3)) + i * 2.1); if (a < 0.62 || Math.hypot(x - mx, y - my) < mr + 6) continue; q.fillStyle = a > 0.92 ? '#ffffff' : '#a8c4f8'; q.fillRect(x, y, 1, 1); if (a > 0.96) { q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); } } if (flip) for (let i = 0; i < 40; i++) { const h = k => hash2(i, k, 7493), x = Math.round(h(1) * AW), y = Math.round(212 + h(2) * 146), a = Math.sin(t * (0.7 + 1.6 * h(3)) + i * 1.7); if (a < 0.7) continue; q.fillStyle = a > 0.93 ? '#ffffff' : '#b8d0ff'; q.fillRect(x, y, 1, 1); if (a > 0.96) { q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); } } };
    FIELD_ANIM.raftdark = {
      back(q, t) {
        twinkle(q, t, 60, false);
        // the moon on the water, in pieces, and each piece on its way somewhere
        for (let i = 0; i < 34; i++) { const h = k => hash2(i, k, 7495), y = 163 + Math.pow(h(1), 1.3) * 42, d = (y - 158) / 48, x = mx + (h(2) - 0.5) * (12 + 46 * d) + 3 * Math.sin(t * 0.9 + i), a = Math.sin(t * (1.1 + h(3)) + i * 2); if (a < 0) continue; q.fillStyle = a > 0.7 ? '#dce8ff' : '#6c8cc0'; q.fillRect(Math.round(x), Math.round(y), 2 + Math.round(5 * d * h(4)), 1); }
        // a line knocking on a mast somewhere, and the near water going up and down
        for (let i = 0; i < 26; i++) { const h = k => hash2(i, k, 7497), s = i & 1 ? 1 : -1, y = 214 + 140 * h(1), x = 320 + s * (246 + (y - 206) * 0.92 + 70 * h(2)), a = Math.sin(t * (0.9 + h(3)) + i); if (a < 0.4) continue; q.fillStyle = s < 0 ? '#c89c64' : '#34588c'; q.fillRect(Math.round(x + 2 * Math.sin(t + i)), Math.round(y), 2 + (i % 5), 1); }
      },
      glow(g, t) { const f = 0.94 + 0.06 * Math.sin(t * 3.1) * Math.sin(t * 1.7); faBlob(g, 2, 214, 46, [255, 236, 196], 0.5 * f); faBlob(g, 2, 218, 150, [255, 206, 140], 0.17 * f); faBlob(g, mx, my, 44, [170, 200, 255], 0.2); },
    };
    FIELD_ANIM.raftsalt = {
      back(q, t) { twinkle(q, t, 80, true); // salt in the air: it never settles
        for (let i = 0; i < 40; i++) { const h = k => hash2(i, k, 7499), x = ((h(1) * 700 - t * (5 + 9 * h(2))) % 700 + 700) % 700 - 30, y = 120 + h(3) * 230 + 5 * Math.sin(t * 0.7 + i); if (Math.sin(t * 2 + i * 3) < -0.2) continue; q.fillStyle = h(4) > 0.6 ? '#ffffff' : '#a8c0ec'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } },
      glow(g, t) { const f = 0.95 + 0.05 * Math.sin(t * 3.1) * Math.sin(t * 1.7); faBlob(g, 2, 214, 36, [255, 236, 196], 0.3 * f); faBlob(g, 2, 218, 90, [255, 214, 156], 0.06 * f); faBlob(g, mx, my, 50, [190, 214, 255], 0.22); },
    };
  }
}
