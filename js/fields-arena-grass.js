'use strict';
// THE ARENA, FIRE, ROUND 5: THE BURNED GRASS (docs/plan/87, 2.5). A plain that burned, after dark. The burned places are lines, as wide as one person, wandering about: somebody walked there. Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.argrass   one black tree, low hills, smoke lit from below, and two white lines on the horizon
//   LMNF.fires       the low fires in the grass: [x, y, how wide, how hot]. Every one of them leans toward a man (LMNW.see)
//   LMNW.see(t)      set by the fight: { x, y where he is, dull 0..1 the white gold has gone out of them, out(x, y) 0..1 how far a fire there has gone out, cold 0..1 how dark the plain is, burn(x) 0..1 how high the far hills are burning there }
//   LMNW.under(q, t) set by the fight: what's on the ground, under everybody
const LMNF = { hz: 198, fires: [[30, 262, 20, 1], [84, 322, 25, 1], [150, 218, 12, 0.9], [22, 208, 8, 0.8], [318, 212, 10, 0.9], [332, 348, 27, 1], [252, 203, 7, 0.8], [414, 207, 9, 0.9], [494, 354, 28, 1], [566, 213, 12, 1], [610, 334, 26, 1], [628, 252, 18, 1], [470, 203, 8, 0.9], [520, 207, 9, 0.9]] };
const LMNW = { see: null, under: null, now: null };
// how big things are on the ground at the screen's row y (1 at the very front), and the far ridge's edge
const lmnS = y => clamp((y - 170) / 190, 0.02, 1.2), lmnHill = x => 187 + 5 * Math.sin(x / 61 + 1.2) + 3.4 * Math.sin(x / 23 + 0.4) + 1.6 * Math.sin(x / 9) - 13 * Math.exp(-Math.pow((x - 610) / 90, 2)) - 9 * Math.exp(-Math.pow((x - 30) / 70, 2)) + 5 * Math.exp(-Math.pow((x - 262) / 90, 2));
{
  const SKY = arRamp(['#04050b', '#07070f', '#0b0a15', '#110e1b', '#191221', '#231726', '#311c2a', '#43222a', '#5a2a28', '#763525', '#944524', '#b35c28', '#cf7a34', '#e59c4a']), HILL = arRamp(['#06060b', '#0a090f', '#100c13', '#181017', '#22151a', '#301c1e', '#432622']);
  const EARTH = arRamp(['#070609', '#0c0a0d', '#131014', '#1c161a', '#271d20', '#352628', '#463131', '#5a3f3a', '#735146', '#8f6750']), ASH = arRamp(['#0d090b', '#161013', '#231a1d', '#33272a', '#46383a', '#5b4b4b', '#746361', '#8f7d79']), BLADE = arRamp(['#050407', '#0a080b', '#120e11', '#1c1518', '#2a1e1f', '#3e2a28', '#5a3a30', '#7e4e36', '#a8683c', '#d08a46']);
  const TREE = arRamp(['#020204', '#050407', '#09070b', '#120d12', '#231619', '#4a2820', '#8c4826', '#d07832']);
  // the lines he walked, on the screen
  const WALK = [[[-20, 320], [66, 302], [148, 314], [236, 288], [318, 298], [396, 309], [474, 292], [560, 306], [664, 288]], [[128, 199], [134, 206], [112, 214], [148, 228], [226, 236], [298, 222], [352, 236], [332, 262], [366, 286], [396, 309]], [[664, 224], [592, 214], [524, 226], [470, 213], [416, 221], [352, 236]], [[-20, 236], [48, 250], [108, 239], [152, 262], [126, 290], [148, 314], [198, 341], [288, 347], [356, 330], [428, 350], [520, 337], [604, 360], [664, 350]], [[238, 199], [262, 203], [234, 209], [288, 215], [298, 222]], [[560, 306], [606, 266], [560, 240], [592, 214]], [[420, 199], [398, 204], [436, 209], [470, 213]]];
  const X0 = -8, Y0 = -8, W = AW + 16, H = AH + 16;
  const glow = x => 0.3 + 0.9 * Math.exp(-Math.pow((x - 505) / 165, 2)) + 0.5 * Math.exp(-Math.pow((x - 86) / 100, 2));          // (where the far fires are)
  // warm: with the fires' light on everything, or without it
  function plain(warm, M) {
    const c = arPaint(W, H, 8, 8), g1 = warm ? 1 : 0.2;
    // ---- the sky: smoke, heaped up, lit from under it
    const D = (x, y) => { const wx = 26 * (arN2(x / 90, y / 40, 811) - 0.5), wy = 18 * (arN2(x / 70 + 9, y / 34, 812) - 0.5); return 0.6 * arN((x + wx) / 78, (y + wy) / 30, 813) + 0.27 * arN((x + wx * 1.6) / 31, (y + wy) / 13, 814) + 0.13 * arN(x / 12, y / 6, 815); };
    for (let y = Y0; y < 200; y++) for (let x = X0; x < AW + 8; x++) {
      const d = D(x, y), lo = D(x, y + 5), h = clamp((198 - y) / 198, 0, 1), G = glow(x) * g1, body = smooth(clamp((d - 0.36) / 0.3, 0, 1)), un = clamp((d - lo) * 5.2, -1, 1);
      const near = Math.exp(-h * 2.5), v = 1.4 + 2.1 * (1 - h) + G * near * (3.2 + 4.4 * body) + G * Math.exp(-h * 1.05) * (5.4 * Math.max(0, un) * body + 1.1 * body) - 2 * Math.max(0, -un) * body * (0.4 + G) - Math.max(0, 1 - G) * 0.6; c.put(x, y, arPick(SKY, v, x, y));
    }
    // ---- two white lines, a long way off
    arHorizon(c, 168, 352, 190, 2, { soft: '#a89890' });
    // ---- the hills
    for (let x = X0; x < AW + 8; x++) { const a = lmnHill(x) - 6 + 2 * Math.sin(x / 37 + 3), b = lmnHill(x + 160) * 0.35 + 126 + 1.2 * arN(x / 5, 1, 816); for (let y = Math.round(a); y < 201; y++) if (!(x > 140 && x < 370 && y < 193)) c.put(x, y, arPick(HILL, 2.4 + 2.2 * glow(x) * g1 - (y - a) * 0.12 + (y - a < 1.2 ? 1.6 * glow(x) * g1 : 0), x, y)); for (let y = Math.round(b); y < 201; y++) c.put(x, y, arPick(HILL, 0.8 + 1.5 * glow(x) * g1 * clamp(1 - (y - b) / 5, 0, 1), x, y)); }
    // ---- the ground: where the light of each fire gets to
    const lit = (x, y) => { let l = 0; for (const [fx, fy, w, k] of LMNF.fires) { const r = 20 + w * 3.4, a = (x - fx) / r, b = (y - fy) / (r * 0.44); const d = a * a + b * b; if (d < 6) l += k * Math.exp(-d); } return Math.min(1.5, l) * g1; };
    const L = new Float32Array(W * H); for (let y = 196; y < AH + 8; y++) for (let x = X0; x < AW + 8; x++) L[(y - Y0) * W + x - X0] = lit(x, y); const lt = (x, y) => L[clamp(Math.round(y) - Y0, 0, H - 1) * W + clamp(Math.round(x) - X0, 0, W - 1)];
    for (let y = 198; y < AH + 8; y++) for (let x = X0; x < AW + 8; x++) {
      const s = lmnS(y), u = (x - 320) / s, v = 60 / s, n = arN2(u / 60, v / 9, 821) - 0.5, f = arN(x / (2 + 6 * s), y / (1 + 1.6 * s), 822) - 0.5, far = Math.exp(-(y - 198) / 15) * glow(x) * g1, m = M[(y - Y0) * W + x - X0], l = lt(x, y);
      if (m < 1) {          // (burned right down: black, a little ash along the middle, and an edge that's still going in places)
        const e = smooth(clamp((0.86 - m) / 0.5, 0, 1)), q = arN(x / (3 + 9 * s), y / (1 + 2.6 * s), 823) - 0.5, ru = arN(u / 11, v / 1.5, 824) - 0.5, em = arN(u / 26, v / 2.2, 826), hot = warm ? clamp((em - 0.5) / 0.22, 0, 1) * smooth(clamp((m - 0.62) / 0.3, 0, 1)) : 0;
        if (hot > 0.12 && bayer(x, y) < hot * 1.2) c.put(x, y, PK(m > 0.9 && hot > 0.75 ? (em > 0.76 ? '#ffc060' : '#f07a28') : hot > 0.5 ? '#b0421a' : '#5e2016')); else c.put(x, y, arPick(ASH, 1.35 * e * (0.5 + 1.8 * q) + 1.2 * ru * e + 0.9 * l + 0.4 * far, x, y)); }
      else c.put(x, y, arPick(EARTH, 2.8 + 2.4 * n + 1.5 * f + 2.7 * l + 1.1 * far - 1.1 * clamp((y - 290) / 70, 0, 1) - 1.5 * smooth(clamp((1.45 - m) / 0.45, 0, 1)), x, y));
    }
    // ---- what's left of the grass: burned short, in clumps, all of it bent the way the fire went
    const T = []; for (let i = 0; i < 5200; i++) { const h = j => hash2(i, j, 831), y = 199 + 166 * Math.pow(h(1), 0.72), x = X0 + W * h(2), s = lmnS(y), u = (x - 320) / s, cl = arN2(u / 34, 60 / s / 5, 832); if (cl < 0.4 + 0.24 * h(3) || (s < 0.26 && h(6) < 0.5)) continue; const m = M[clamp(Math.round(y) - Y0, 0, H - 1) * W + clamp(Math.round(x) - X0, 0, W - 1)]; if (m < 1.12) continue; T.push([x, y, s, h(4), h(5), cl, i]); } T.sort((p, q) => p[1] - q[1]);
    for (const [x, y, s, a, b, cl, i] of T) {
      const l = lt(x, y), hh = (2 + 11 * s) * (0.5 + 0.75 * a) * (0.6 + cl * 0.7), n = 2 + Math.round(2 * s + b * 2); for (let k = 0; k < n; k++) { const H = j => hash2(i * 7 + k, j, 833), ln = 0.34 + 0.7 * (H(1) - 0.45), bx = x + (k - n / 2) * (0.8 + 1.6 * s), cu = (H(2) - 0.3) * 0.7, hk = hh * (0.6 + 0.5 * H(3)), st = Math.max(2, Math.round(hk)); for (let j = 0; j <= st; j++) { const z = j / st, X = bx + (ln * z + cu * z * z) * hk * 0.75, Y = y - hk * z * (1 - 0.18 * cu * z); c.put(X, Y, arPick(BLADE, 0.5 + 2.7 * z + (0.5 + 3.1 * z) * l + 1.2 * (H(4) - 0.5) + 1.2 * z * Math.exp(-(y - 198) / 12) * glow(x) * g1, X, Y)); if (s > 0.66 && z < 0.5) c.put(X + 1, Y, arPick(BLADE, 0.2 + 1.4 * z + 1.5 * l, X, Y)); } }
    }
    return c;
  }
  // a smooth way through a few points
  function way(P, n) { const out = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const s = i / n * m, k = Math.min(m - 1, Math.floor(s)), u = s - k, L = [P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(m, k + 2)]], f = j => { const [a, b, c, d] = L.map(q => q[j]); return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); }; out.push({ x: f(0), y: f(1) }); } return out; }
  // how far off the nearest line he walked is, in its own half widths (under 1: on it)
  function walked() {
    const M = new Float32Array(W * H).fill(9); for (const P of WALK) { const S = way(P, P.length * 26); let k = 0; for (const p of S) { k++; const s = lmnS(p.y), r = 11.5 * s * (0.86 + 0.3 * arN(k / 9, 1, 841)) + 1.1, ry = r * 0.46 + 0.6, R = 2.2; for (let y = Math.max(198, Math.floor(p.y - ry * R)); y <= Math.min(AH + 7, p.y + ry * R); y++) for (let x = Math.max(X0, Math.floor(p.x - r * R)); x <= Math.min(AW + 7, p.x + r * R); x++) { const d = Math.hypot((x - p.x) / r, (y - p.y) / ry) + 0.34 * (arN(x / 4, y / 2, 842) - 0.5), j = (y - Y0) * W + x - X0; if (d < M[j]) M[j] = d; } } } return M;
  }
  // ---- one black tree. It burned from the inside
  function tree(c, warm) {
    const limb = (x, y, a, len, w, d, sd) => {
      const n = Math.max(4, Math.round(len / 3)); let A = a, X = x, Y = y; const kids = []; for (let i = 0; i <= n; i++) {
        const u = i / n, r = w * (1 - 0.62 * u) * (d === 0 ? 1 + 0.9 * Math.pow(1 - u, 7) : 1); for (let j = -Math.ceil(r + 1); j <= r + 1; j++) for (let g = -2; g <= 2; g++) { const px = X - Math.sin(A) * j + Math.cos(A) * g, py = Y + Math.cos(A) * j + Math.sin(A) * g, e = j / Math.max(0.7, r); if (Math.abs(j) > r + 0.3) continue; const nx = -Math.sin(A) * e, ny = Math.cos(A) * e, ridge = d < 2 ? arN(j / 1.7 + 30, i / 3, sd) - 0.5 : 0, li = Math.max(0, nx * 0.75 + ny * 0.5); let v = 0.9 + 1.4 * ridge + (warm ? 4.6 : 1.1) * Math.pow(li, 1.6) * clamp(0.35 + (py - 60) / 190, 0.3, 1); c.put(px, py, arPick(TREE, v, Math.round(px), Math.round(py))); }
        A += (hash2(i, 1, sd) - 0.5) * (d === 0 ? 0.1 : 0.34) + (d > 0 ? -0.02 * Math.cos(A) : 0); X += Math.cos(A) * len / n; Y += Math.sin(A) * len / n; if (d < 4 && i > n * (d === 0 ? 0.42 : 0.22) && hash2(i, 2, sd) < (d === 0 ? 0.42 : 0.36)) kids.push([X, Y, A, r, u, i]);
      }
      if (d < 4) for (const [kx, ky, ka, r, u, i] of kids) { const sg = hash2(i, 3, sd) < 0.5 ? -1 : 1; limb(kx, ky, ka + sg * (0.5 + 0.55 * hash2(i, 4, sd)), len * (0.62 - 0.2 * u) * (0.7 + 0.5 * hash2(i, 5, sd)), Math.max(0.5, r * 0.62), d + 1, sd * 3 + i * 7 + 1); }
    };
    limb(93, 219, -1.5, 112, 7.4, 0, 5);          // (roots, and the hollow with the last of the fire in it)
    for (const [dx, a, l] of [[-7, 2.75, 15], [6, 0.3, 17], [-2, 2.2, 9], [3, 0.8, 9]]) limb(93 + dx * 0.6, 216, a, l, 2.6, 4, 41 + dx);
    if (warm) for (let i = 0; i < 26; i++) { const u = i / 25, w = 2.1 * Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.7 + 0.5 * hash2(i, 1, 77)), cx = 94.5 + 1.4 * Math.sin(i / 4), cy = 206 - i * 1.1; for (let j = -Math.ceil(w); j <= w; j++) { const e = Math.abs(j) / Math.max(0.6, w); c.put(cx + j, cy, PK(e < 0.45 ? '#ffb050' : e < 0.85 ? '#d85a20' : '#6a2014')); } }
  }
  // smoke going by in front of all that, a strip that joins up with itself: under it's lit, over it's dark
  function drift() {
    const w = 720, h = 84, c = arPaint(w, h, 0, 0), R = arRamp(['#0c0910', '#140e16', '#20141c', '#321b20', '#4c2622', '#703624', '#964c28']); const n2 = (x, y, s) => { const k = x / w; return arN(x / 46, y / 15, s) * (1 - smooth(clamp((k - 0.8) / 0.2, 0, 1))) + arN((x - w) / 46, y / 15, s) * smooth(clamp((k - 0.8) / 0.2, 0, 1)); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.sin(Math.PI * clamp(y / h, 0, 1)), d = 0.68 * n2(x, y, 851) + 0.32 * n2(x * 1, y * 2.1, 852), k = clamp((d * (0.4 + 0.75 * e) - 0.42) / 0.26, 0, 1); if (k <= 0 || bayer(x, y) > k * 0.86) continue; c.put(x, y, arPick(R, 0.6 + 3.6 * Math.pow(y / h, 1.6) * (0.5 + k) + 1.2 * (n2(x, y + 3, 851) < n2(x, y - 1, 851) ? 1 : 0), x, y)); } return c.done();
  }
  // right in front: grass that didn't burn all the way down, in both corners
  function near() {
    const c = arPaint(W, H, 8, 8), T = []; for (let i = 0; i < 260; i++) { const h = j => hash2(i, j, 861), x = X0 + W * h(1), e = Math.pow(Math.abs(x - 330) / 336, 2.2); if (LMNF.fires.some(q => q[1] > 316 && Math.abs(q[0] - x) < q[2] + 12)) continue; T.push([x, AH + 10 - 3 * h(2), (9 + 46 * e) * (0.55 + 0.65 * h(3)), i]); } T.sort((p, q) => q[2] - p[2]);
    for (const [x, y, len, i] of T) for (let k = 0; k < 4; k++) { const h = j => hash2(i * 5 + k, j, 862), ln = 0.18 + 0.5 * (h(1) - 0.35), cu = 0.5 * h(2), L = len * (0.7 + 0.45 * h(3)), st = Math.ceil(L), bx = x + (k - 1.5) * 2.2; for (let j = 0; j <= st; j++) { const z = j / st, X = bx + (ln * z + cu * z * z) * L * 0.7, Y = y - L * z * (1 - 0.2 * cu * z), wd = 1.5 * (1 - z); for (let g = 0; g <= wd; g++) c.put(X + g, Y, arPick(BLADE, 0.4 + 0.9 * h(4) + (g >= Math.floor(wd) ? 3.2 * Math.pow(z, 1.3) * glow(X) : 0), X, Y)); } }
    return c;
  }
  FIELDS.argrass = { name: 'The Burned Grass', sun: { x: 500, y: 150 }, sunCol: [255, 150, 84], amb: [0.94, 0.86, 0.9], lights: [{ x: 500, y: 214, r: 270, col: [255, 140, 70], a: 0.3 }, { x: 60, y: 270, r: 170, col: [255, 130, 60], a: 0.24 }, { x: 330, y: 330, r: 190, col: [255, 140, 70], a: 0.2 }], paint(ST) { const M = walked(), a = plain(true, M), b = plain(false, M), tr = [true, false].map(k => { const p = arPaint(190, 200, 0, -40); tree(p, k); return p.done(); }), on = (c, k) => { c.getContext('2d').drawImage(tr[k], 8, 48); return c; }; ST.bg = on(a.done(), 0); ST.front = near().done(); this.parts = { cold: on(b.done(), 1), drift: drift(), tree: tr[0] }; } };
}
// ---------------------------------------------------------------- what moves
{
  // the same fire three ways: white gold at its heart, plain, and nearly out. Painted 12 times a second into little pictures of their own
  const HOT = [[0.86, '#fffdf0', 1], [0.66, '#fff0b8', 1], [0.48, '#ffc860', 1], [0.33, '#f08a30', 0.95], [0.2, '#a83c18', 0.8], [0.11, '#4a1410', 0.5]], DULL = [[0.92, '#e87a34', 1], [0.7, '#c4481e', 1], [0.5, '#96301a', 1], [0.33, '#6a2016', 0.92], [0.2, '#421410', 0.75], [0.11, '#220a0c', 0.5]];
  const C = [], hex = (a, b, k) => { const f = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map(i => Math.round(lerp(f(a, i), f(b, i), k)).toString(16).padStart(2, '0')).join(''); }; const PAL = [0, 0.25, 0.5, 0.75, 1].map(k => { let P = null; return () => P || (P = blazePal(HOT.map(([h, c, a], i) => [h, hex(c, DULL[i][1], k), a]))); });
  // one low fire: (x, y) the ground under the middle of it, w how wide, lean how far its tips go over (px a row), k how big it still is
  function low(i, x, y, w, lean, dull, k, t) {
    const n = Math.floor(t * 12 + i * 0.37), e = C[i] || (C[i] = { n: -1 }), h = Math.round(w * 1.7 + 14), PW = Math.round(w * 2 + 44), key = n + '|' + Math.round(k * 12) + '|' + Math.round(dull * 4) + '|' + Math.round(lean * 6); if (!e.c) { e.c = document.createElement('canvas'); e.c.width = PW; e.c.height = h + 6; e.g = e.c.getContext('2d'); } if (e.key === key) return e; e.key = key; e.g.clearRect(0, 0, PW, h + 6);
    // (a few tongues of it standing on one bed of heat, each as tall as it is just now. skBlaze only adds the wisps)
    const cx = PW / 2, by = h + 1, hw = w * 0.5 * (0.35 + 0.65 * k), G = [[-0.8, 0.34], [-0.36, 0.78], [0.12, 1], [0.52, 0.62], [0.9, 0.28]].map(([a, b], j) => { const H = w * 1.02 * b * k * (0.68 + 0.62 * hash2(n >> 1, j, 71 + i)) + 2; return [cx + a * hw, H, hw * (0.2 + 0.13 * b) + 0.8, lean * 1.5 * H + (hash2(n, j, 72 + i) - 0.5) * 2.4]; });
    skBlaze(e.g, 0, 0, PW, h + 6, (px, py) => { let v = 0; const up = by - py; for (const [X, H, r, go] of G) { const z = up / H; if (z < -0.25 || z > 1) continue; const u = Math.max(0, z), R = r * Math.pow(1 - u, 0.72) + 0.5, d = Math.abs(px - X - go * u * u) / R; if (d < 1) v = Math.max(v, (1 - 0.55 * d * d) * (1 - 0.5 * u) * (z < 0 ? 1 + z * 3 : 1)); } return v * Math.min(1, k * 1.3); }, { len: (w * 0.5 + 6) * k, wind: lean, seed: 5 + i * 3, t: n / 12, wisp: 0.85, minCool: 0.3, pal: PAL[clamp(Math.round(dull * 4), 0, 4)]() });
    e.x = PW / 2; e.y = by; return e;
  }
  LMNF.low = low;
  FIELD_ANIM.argrass = {
    back(q, t) {
      const K = FIELDS.argrass.parts; if (!K) return; const S = LMNW.now = (LMNW.see && LMNW.see(t)) || { x: 376, y: 300 }; q.imageSmoothingEnabled = false;
      if (K.drift) { const w = K.drift.width; for (const [y, sp, a] of [[58, 5, 0.34], [108, 8, 0.5]]) { const o = ((t * sp) % w + w) % w; q.globalAlpha = a * (1 - 0.7 * (S.cold || 0)); q.save(); q.beginPath(); q.rect(-20, -20, 700, 205); q.clip(); q.drawImage(K.drift, Math.round(-o - 8), y); q.drawImage(K.drift, Math.round(w - o - 8), y); q.restore(); q.globalAlpha = 1; } q.drawImage(K.tree, 0, 40); }
      if (S.cold > 0.01) { q.globalAlpha = Math.min(1, S.cold); q.drawImage(K.cold, -8, -8); q.globalAlpha = 1; }
      if (S.burn) LMNF.hills(q, t, S.burn);
      for (let i = 0; i < LMNF.fires.length; i++) { const [x, y, w, k] = LMNF.fires[i], o = S.out ? S.out(x, y) : 0, z = k * (1 - o); if (z < 0.06) continue; const dx = S.x - x, lean = clamp(dx / 110, -1, 1) * 0.36, e = low(i, x, y, w, lean, S.dull || 0, z, t); q.drawImage(e.c, Math.round(x - e.x), Math.round(y - e.y)); }
      if (LMNW.under) LMNW.under(q, t, S);
    },
  };
  // fire along the tops of the far hills: burn(x) how high it is there, 0 to 1
  LMNF.hills = (q, t, burn) => {
    const e = LMNF.hc || (LMNF.hc = (() => { const c = document.createElement('canvas'); c.width = 672; c.height = 62; return { c, g: c.getContext('2d') }; })()), n = Math.floor(t * 12); if (e.n !== n || e.b !== burn) { e.n = n; e.b = burn; e.g.clearRect(0, 0, 672, 62); const B = []; for (let i = 0; i < 336; i++) B.push(burn(i * 2 - 16) * (0.62 + 0.55 * arN(i / 9, t * 0.7, 861))); if (B.some(v => v > 0.02)) skBlaze(e.g, 0, 0, 672, 62, (px, py) => { const b = B[clamp(px >> 1, 0, 335)]; if (b < 0.02) return 0; const y = lmnHill(px - 16) - 142, d = (py - y) / 4.4; return d < -0.6 || d > 1.2 ? 0 : Math.min(1, b * 1.15) * (1 - 0.32 * Math.abs(d)); }, { len: 26, wind: 0.1, seed: 9, t: n / 12, wisp: 0.7, minCool: 0.2, pal: PAL[0]() }); } q.drawImage(e.c, -16, 142);
  };
}
if (typeof AR_BARE !== 'undefined') AR_BARE.add('argrass');
