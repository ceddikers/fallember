'use strict';
// THE ARENA'S PLACES AND ITS BIG BODIES: PAINTING TOOLS (docs/plan/86 to 88, 2026-12-26). The painting worker loads this too (js/fieldwork.js takes every fields*.js), so anything painted with it
// costs the game nothing while it's being played: a big body's parts are painted along with its place, and handed over with it (FIELDS[id].parts).
//
//   arPaint(w, h, ox, oy)      a picture w by h to paint on. (0, 0) is at (ox, oy) in it. { put, get, w, h, P, done() } done gives a canvas with ox and oy on it
//   arRamp([dark ... light])   colors for arPick and the rest, ready to use
//   arPick(R, v, x, y)         the color v along it (0 is the first), mixed pixel by pixel with the next so there are no hard bands
//   arN(x, y, s)               smooth noise 0..1 · arN2 two sizes of it at once
//   arForm(balls)              a big shape made of balls [x, y, z, rx, ry, rz]: f(x, y) gives { z, nx, ny, nz } of whatever is in front there, or null
//   arLit(n, o)                how light something facing n is, 0..1 (o.key where the light is, o.fill what comes back up from below, o.amb)
//   arLock(c, pts, w, R, v, o) one rope of hair, thick at the root and gone at the tip, light on one side
//   arFur(c, o)                hundreds of them over a form, the ones further up lying on the ones below
//   arRock(c, x0, y0, x1, y1, in(x, y), R, o)   a rock face: slabs that catch the light differently, cracks between them
//   arPine(c, x, y, h, R, o)   a pine tree · arStone(c, x, y, r, R, o) a loose stone · arMoss, arFrost dabs of either on whatever is there already
//   arClouds(c, y0, y1, R, o)  a sea of cloud, from the horizon down to y1
//   arHorizon(c, x0, x1, y, n) the thin white lines a long way off behind every last fight (n of them. The user's plan: 1, 2, 3, 4, and then one as thick as a finger)
const arRamp = L => L.map(PK);
const arPick = (R, v, x, y) => R[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, R.length - 1)];
const arN = (x, y, s) => flbNoise(x, y, s), arN2 = (x, y, s) => 0.66 * flbNoise(x, y, s) + 0.34 * flbNoise(x * 2.3 + 7, y * 2.3 + 3, s + 1);
function arPaint(w, h, ox = 0, oy = 0) {
  const img = new ImageData(w, h), P = new Uint32Array(img.data.buffer);
  const put = (x, y, c) => { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x >= 0 && y >= 0 && x < w && y < h) P[y * w + x] = c; }, get = (x, y) => { x = Math.round(x) + ox; y = Math.round(y) + oy; return x >= 0 && y >= 0 && x < w && y < h ? P[y * w + x] : 0; };
  const done = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(img, 0, 0); return c; };
  return { put, get, w, h, ox, oy, P, img, done };
}
// a dab of col over what's there, a of the way (0..1), pixel by pixel (never outside what's already painted when o is true)
function arOver(c, x, y, col, a, o) { x = Math.round(x); y = Math.round(y); if (o && !(c.get(x, y) >>> 24)) return; if (bayer(x, y) < a) c.put(x, y, col); }
// ---------------------------------------------------------------- big shapes
function arForm(B) {
  return (x, y) => {
    let bz = -1e9, n = null; for (const [cx, cy, cz, rx, ry, rz] of B) { const u = (x - cx) / rx, v = (y - cy) / ry, d = 1 - u * u - v * v; if (d <= 0) continue; const s = Math.sqrt(d), z = cz + rz * s; if (z > bz) { bz = z; const a = u / rx, b = v / ry, e = s / rz, l = Math.hypot(a, b, e) || 1; n = { z, nx: a / l, ny: b / l, nz: e / l }; } } return n;
  };
}
const AR_KEY = (() => { const v = [-0.66, -0.6, 0.45], l = Math.hypot(...v); return v.map(q => q / l); })();
const arLit = (n, o = {}) => { const K = o.key || AR_KEY; return clamp((o.amb ?? 0.1) + (o.gain ?? 0.8) * Math.max(0, n.nx * K[0] + n.ny * K[1] + n.nz * K[2]) + (o.fill ?? 0.12) * Math.max(0, n.ny), 0, 1); };
// ---------------------------------------------------------------- hair
// pts [[x, y] ...] root to tip. w: half as wide as it is at the root. v: how light it is (steps along R). o.side: which side of it the light's on (-1 left, 1 right). o.k: how strongly it's lit on that side. o.tip: 0.5 blunt .. 2 thin
function arLock(c, pts, w, R, v, o = {}) {
  const n = pts.length - 1, sd = (o.seed | 0) + 11, side = o.side || -1, k0 = o.k ?? 1.5, tp = o.tip || 1.3; let D = 0; for (let i = 1; i <= n; i++) D += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (D < 1) return; let run = 0;
  for (let i = 1; i <= n; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay) || 1e-6, nx = -(by - ay) / L, ny = (bx - ax) / L, m = Math.ceil(L * 1.35), sg = nx < 0 ? 1 : -1;          // (sg: j above 0 is always the left of it, whichever way it hangs)
    for (let s = 0; s < m; s++) {
      const z = s / m, u = (run + L * z) / D, ww = Math.max(0.5, w * (1 - Math.pow(u, tp)) * Math.min(1, 0.6 + u * 4)), h = Math.ceil(ww * 1.3), x = ax + (bx - ax) * z, y = ay + (by - ay) * z, root = Math.max(0, 0.22 - u) * 5.5;
      for (let j = -h; j <= h; j++) { const e = h ? j / h : 0, X = Math.round(x + nx * j / 1.3 * sg), Y = Math.round(y + ny * j / 1.3 * sg), st = hash2(j, 3, sd) - 0.5, lt = e * -side; c.put(X, Y, arPick(R, v + k0 * (lt * 0.8 - (lt < -0.55 ? 0.8 : 0)) + st * 1.1 - root + (o.hot && u > 0.12 && u < 0.86 && Math.abs(lt - 0.6) < 0.2 ? o.hot : 0), X, Y)); }
    }
    run += L;
  }
}
// o.box [x0, y0, x1, y1] where they may start · o.form f(x, y) the shape they grow on (null: none there) · o.n how many · o.len, o.w (numbers, or functions of x, y, n) · o.way(x, y, n) -> radians they hang (straight down is PI / 2)
// o.R the ramp · o.lo, o.hi how light the darkest and lightest are · o.bend, o.jag how much each one wanders · o.lit options for arLit · o.skip(x, y) true: none here · o.each(x, y, n, i) options for one of them
// o.cold a second ramp, for hair the sun doesn't reach: the light of the sky on it (o.sky how light that gets) · o.shade(x, y) steps darker or lighter there
function arFur(c, o) {
  const [x0, y0, x1, y1] = o.box, L = [], sd = o.seed || 1, num = (f, ...a) => (typeof f === 'function' ? f(...a) : f); for (let i = 0; i < o.n; i++) { const H = k => hash2(i, k, sd), x = x0 + (x1 - x0) * H(1), y = y0 + (y1 - y0) * H(2), n = o.form(x, y); if (!n || (o.skip && o.skip(x, y))) continue; L.push([x, y, n, i]); }
  L.sort((a, b) => b[1] - a[1]);          // (from the bottom up, so each one lies over the roots of the ones under it)
  for (const [x, y, n, i] of L) {
    const H = k => hash2(i, k, sd), len = num(o.len, x, y, n) * (0.7 + 0.6 * H(3)), w = num(o.w, x, y, n) * (0.7 + 0.6 * H(4)), a0 = num(o.way, x, y, n) + (H(5) - 0.5) * (o.jag ?? 0.3), bend = (o.bend || 0) * (H(6) - 0.5), P = [[x, y]]; let X = x, Y = y, a = a0; const st = 6;
    for (let s = 0; s < st; s++) { a += bend / st + ((o.drop ?? 0.5) * (Math.PI / 2 - a)) / st; X += Math.cos(a) * len / st; Y += Math.sin(a) * len / st; P.push([X, Y]); }
    const l = arLit(n, o.lit), dk = o.shade ? o.shade(x, y) : 0, cold = o.cold && l + (H(8) - 0.5) * 0.16 < (o.dusk ?? 0.2), sk = clamp(0.5 * n.nx - 0.62 * n.ny + 0.5 * n.nz, 0, 1);
    const v = (cold ? lerp(0, o.sky ?? 3, sk) + (H(7) - 0.5) * 0.9 : lerp(o.lo ?? 0, o.hi ?? o.R.length - 2, Math.pow(l, o.pow || 1)) + (H(7) - 0.5) * (o.vary ?? 1.2)) + dk; arLock(c, P, w, cold ? o.cold : o.R, v, Object.assign({ seed: i * 7 + sd, side: cold ? 1 : -1 }, o.lock, o.each ? o.each(x, y, n, i) : null));
  }
}
// ---------------------------------------------------------------- stone
// slabs: every one of them a flat facet with a tilt of its own, lit from the upper left, with a dark line under and between them. o.w, o.h how big · o.lean how the layers run · o.lo o.hi · o.crack how many of the seams are dark · o.cap a lighter top edge
function arRock(c, x0, y0, x1, y1, inside, R, o = {}) {
  const W = o.w || 26, H = o.h || 15, sd = o.seed || 5, ln = o.lean || 0, lo = o.lo ?? 1, hi = o.hi ?? R.length - 2;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (!inside(x, y)) continue; const X = x + 5 * (arN(x / 17, y / 13, sd) - 0.5), Y = y - x * ln + 7 * (arN(x / 23, y / 11, sd + 1) - 0.5); let b = 9, b2 = 9, id = 0, dx = 0, dy = 0;
    const gx = Math.floor(X / W), gy = Math.floor(Y / H); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, px = (cx + 0.5 + 0.8 * (hash2(cx, cy, sd) - 0.5)) * W, py = (cy + 0.5 + 0.8 * (hash2(cx, cy, sd + 1) - 0.5)) * H, u = (X - px) / W, v = (Y - py) / H, d = Math.abs(u) * 0.8 + Math.abs(v) + 0.25 * Math.hypot(u, v); if (d < b) { b2 = b; b = d; id = hash2(cx, cy, sd + 2); dx = u; dy = v; } else if (d < b2) b2 = d; }
    const seam = b2 - b, tilt = (id - 0.5) * 1.6; let v = lerp(lo, hi, 0.42 + 0.26 * tilt - 0.34 * dy - 0.16 * dx + 0.2 * (arN(x / 4, y / 2.4, sd + 4) - 0.5)); if (seam < 0.07 && hash2(Math.floor(id * 97), 3, sd) < (o.crack ?? 0.75)) v = lo - 1.2; else if (seam < 0.15 && dy < -0.2) v += o.cap ?? 1.2; if (o.tone) v += o.tone(x, y); c.put(x, y, arPick(R, v, x, y));
  }
}
function arStone(c, x, y, r, R, o = {}) {          // a loose stone: flat underneath, one lit top and one dark side
  const sd = o.seed || 3, a0 = hash2(sd, 1, 77) * 6; for (let j = -Math.ceil(r); j <= r * 0.8; j++) for (let i = -Math.ceil(r * 1.25); i <= r * 1.25; i++) { const a = Math.atan2(j, i), q = r * (0.86 + 0.13 * Math.sin(a * 3 + a0) + 0.08 * Math.sin(a * 5 + a0 * 2)); if (Math.hypot(i / 1.22, j) > q || j > r * 0.62) continue; const k = (-j * 0.75 - i * 0.5) / r; c.put(x + i, y + j, arPick(R, (o.v ?? 2.2) + 2 * k + 0.9 * (arN((x + i) / 2, (y + j) / 1.6, sd) - 0.5) + (Math.hypot(i / 1.22, j) > q - 1 ? (k > 0.3 ? 1 : -1.3) : 0), i, j)); }
}
function arPine(c, x, y, h, R, o = {}) {          // R dark to light. o.lean which way it's blown · o.snow a ramp for the tops of its branches
  const sd = o.seed || 7, ln = o.lean || 0; for (let j = 0; j < h; j++) { const u = j / h, X = x + ln * u * h; c.put(X, y - j, R[0]); if (h > 24 && u < 0.4) c.put(X + 1, y - j, R[1]); }
  for (let j = Math.round(h * 0.14); j < h + 1; j++) { const u = j / h, rg = (h - j) / (h > 20 ? 5 : 3.4), f = rg - Math.floor(rg), w = h * 0.25 * Math.pow(1 - u, 0.8) * (0.45 + 0.75 * f) * (0.8 + 0.4 * hash2(Math.floor(rg), 2, sd)) + 0.4, X = x + ln * u * h; for (let i = -Math.ceil(w); i <= w; i++) { if (Math.abs(i) > w - hash2(i, j, sd) * 1.6) continue; const e = i / Math.max(1, w); c.put(X + i, y - j + Math.round(Math.abs(e) * w * 0.28), arPick(R, (o.v ?? 1) + 1.5 * (-e * 0.7) + (f < 0.25 ? 1.1 : 0) - (f > 0.8 ? 0.9 : 0) + 0.8 * hash2(i, j, sd + 1), i, j)); if (o.snow && f < 0.2 && hash2(i, j, sd + 2) < 0.7) c.put(X + i, y - j + Math.round(Math.abs(e) * w * 0.28), o.snow); } }
}
// ---------------------------------------------------------------- air
// a sea of cloud seen from above: rows of heaped tops, small and pale at the back, big and shaded at the front. o.sun x: where it's brightest
function arClouds(c, y0, y1, R, o = {}) {
  const sd = o.seed || 21, x0 = -c.M || -8, x1 = AW + (c.M || 8), hi = R.length - 1, rows = o.rows || 7; for (let r = 0; r < rows; r++) {
    const k = r / (rows - 1), y = lerp(y0, y1, Math.pow(k, 1.35)), h = lerp(2.5, o.big || 20, k), w = lerp(26, o.wide || 120, k); for (let x = x0; x < x1; x++) { const q = arN(x / w + r * 3.7, r * 1.9, sd) * 0.66 + arN(x / (w * 0.32) + r * 5.1, r, sd + 1) * 0.34, top = y - h * (q - 0.35) * 1.7, nx = arN((x + 3) / (w * 0.32) + r * 5.1, r, sd + 1) - arN((x - 3) / (w * 0.32) + r * 5.1, r, sd + 1), sn = o.sun != null ? Math.exp(-Math.abs(x - o.sun) / (o.reach || 190)) : 0.3; const end = r === rows - 1 ? (o.end ?? y1 + 40) : lerp(y0, y1, Math.pow((r + 1) / (rows - 1), 1.35)) + 6; for (let Y = Math.round(top); Y < end; Y++) { const d = (Y - top) / (h * 1.5 + 3); c.put(x, Y, arPick(R, hi * (0.93 - 0.3 * k) - d * (1.6 + 1.5 * k) + (d < 0.12 ? 1.1 + sn : 0) + nx * -(o.dir || 1) * 6 * (1 - d * 0.5) + sn * 0.9, x, Y)); } }
  }
}
// heaped cloud, row behind row, every heap a lot of round ones, and each lit from where the sun is. o.big how big the front ones get · o.sun x · o.v how light it all is · o.seed · o.rows · o.end how far down the front row goes
function arCumulus(c, y0, y1, R, o = {}) {
  const sd = o.seed || 23, M = c.M ?? 8, x0 = -M, x1 = (o.w || AW) + M, rows = o.rows || 6, hi = R.length - 1, base = o.v ?? 0, wrap = o.w || 0; const ball = (cx, cy, r, v, sx) => { for (let y = Math.ceil(cy - r); y <= cy + r * 0.7; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) { const u = (x - cx) / r, w = (y - cy) / r, d = u * u + w * w; if (d > 1) continue; const z = Math.sqrt(1 - d), l = Math.max(0, u * sx * 0.72 - w * 0.62 + z * 0.3); if (w > 0.1 && bayer(Math.round(x), Math.round(y)) < (w - 0.1) * 1.5) continue; c.put(x, y, arPick(R, v - 1.5 + 4.6 * Math.pow(l, 1.4) + (d > 0.78 && l > 0.5 ? 0.9 : 0) - (w > 0 ? 1.1 * w : 0), x, y)); } };
  for (let r = 0; r < rows; r++) {
    const k = rows > 1 ? r / (rows - 1) : 1, y = lerp(y0, y1, Math.pow(k, 1.3)), rad = lerp(4, o.big || 26, Math.pow(k, 1.1)), ye = r === rows - 1 ? (o.end ?? y1 + 40) : lerp(y0, y1, Math.pow((r + 1) / (rows - 1), 1.3)) + rad, V = base + hi * (0.62 - 0.16 * k);
    for (let x = x0; x < x1; x++) for (let Y = Math.round(y); Y < ye; Y++) c.put(x, Y, arPick(R, V - 1.3 - 1.8 * clamp((Y - y) / (rad * 2.4 + 6), 0, 1) + 0.9 * (arN2(x / (rad * 1.6), Y / (rad * 0.9), sd + r) - 0.5), x, Y));
    const n = Math.ceil((x1 - x0) / (rad * 0.62)) + 2, L = []; for (let i = -1; i < n; i++) { const H = j => hash2(i * 3 + r * 71, j, sd), up = arN(i * 0.62 / 3.4 + r * 7, 2, sd + 5); L.push([x0 + i * rad * 0.62 + rad * (H(1) - 0.5) * 0.8, y + rad * (0.75 - 1.5 * up), rad * (0.45 + 0.6 * H(2)) * (0.7 + 0.6 * up), H(3)]); } L.sort((a, b) => a[1] - b[1]);
    for (const [cx, cy, q, h] of L) { const sx = clamp(((o.sun ?? 90) - cx) / 160, -1, 1), v = V + 1.5 * Math.exp(-Math.abs(cx - (o.sun ?? 90)) / (o.reach || 170)) + 0.5 * (h - 0.5); for (let j = 0; j < 4; j++) { const a = -Math.PI * (0.14 + 0.24 * j) + (h - 0.5), z = q * (0.34 + 0.2 * hash2(Math.round(cx * 3), j, sd + 7)); ball(cx + Math.cos(a) * q * 0.72, cy + Math.sin(a) * q * 0.72, z, v, sx); } ball(cx, cy, q, v, sx); }
  } void wrap;
}
// one cloud by itself, w wide and h high, flat underneath and thin there. (cx, cy) the middle of its bottom
function arPuff(c, cx, cy, w, h, R, o = {}) {
  const sd = o.seed || 1, hi = R.length - 1, V = (o.v ?? 0) + hi * 0.6, L = []; for (let i = 0; i < (o.n || 26); i++) { const H = j => hash2(i, j, sd), a = (H(1) - 0.5) * 2, top = Math.sqrt(1 - a * a); L.push([cx + a * w * 0.42, cy - h * (0.12 + 0.6 * H(2) * top), h * (0.16 + 0.22 * H(3)) * (0.5 + 0.6 * top), H(4)]); } L.sort((a, b) => a[1] - b[1]);
  for (const [x0, y0, r, q] of L) for (let y = Math.ceil(y0 - r); y <= Math.min(cy, y0 + r); y++) for (let x = Math.ceil(x0 - r); x <= x0 + r; x++) { const u = (x - x0) / r, m = (y - y0) / r, d = u * u + m * m; if (d > 1) continue; const l = Math.max(0, -u * 0.6 - m * 0.66 + Math.sqrt(1 - d) * 0.3), f = (cy - y) / (h * 0.3); if (f < 1 && bayer(Math.round(x), Math.round(y)) > f) continue; c.put(x, y, arPick(R, V - 1.5 + 4.4 * Math.pow(l, 1.4) + 0.5 * (q - 0.5) - (m > 0 ? 1.2 * m : 0), x, y)); }
}
function arHorizon(c, x0, x1, y, n = 1, o = {}) {          // each line whole and white in the middle, gone at the ends. A finger of them (n 5): one, five px thick
  if (globalThis.AR_NOLINES && !o.stay) return;          // (once the Four Lights have fallen they aren't there any more: js/arena.js)
  const W = PK('#ffffff'), S = PK(o.soft || '#ffeec4'); if (n > 4) { for (let x = x0; x < x1; x++) { const e = Math.sin(Math.PI * (x - x0) / (x1 - x0)), h = 2.6 * Math.pow(e, 0.3); for (let j = -Math.ceil(h) - 1; j <= h + 1; j++) if (Math.abs(j) <= h) c.put(x, y + j, W); else if (bayer(x, y + j) < 0.5 * e) c.put(x, y + j, S); } return; }
  for (let i = 0; i < n; i++) { const Y = y - i * 4, m = 14 * i * (i % 2 ? 1 : -1), a = x0 + 12 * i + m, b = x1 - 16 * i + m; for (let x = a; x < b; x++) { const e = Math.min(x - a, b - x) / 26; if (e < 1 && bayer(x, Y) > e) continue; c.put(x, Y, W); if (e > 0.6 && bayer(x, Y + 1) < 0.34) c.put(x, Y + 1, S); } }
}
// where a floor stone is: how light a road slab is at (x, y), as the old roads are laid. id the slab, e 0 in the seam
function arSlabs(x, y, o = {}) {
  const H = o.h || 15, W = o.w || 34, sd = o.seed || 31, r = Math.floor((y - (o.y0 || 198)) / H), fy = (y - (o.y0 || 198)) / H - r, off = (r & 1 ? W / 2 : 0) + 9 * (hash2(r, 1, sd) - 0.5), q = (x + off) / W, i = Math.floor(q), j0 = 0.5 + 0.34 * (hash2(i, r, sd) - 0.5), fx = q - i, L = fx < j0 ? 0 : 1, a = L ? (fx - j0) / (1 - j0) : fx / j0, w = (L ? 1 - j0 : j0) * W; return { id: hash2(i * 2 + L, r, sd + 1), r, n: i * 2 + L, u: a, v: fy, e: Math.min(a * w, (1 - a) * w, fy * H, (1 - fy) * H) };
}
