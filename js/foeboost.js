'use strict';
// (2026-12-22) The enemies' hits, one big shape each, the way the party's were done (js/boost.js; the user on those: "wow
// they look amazing"). A heavy blow that got through used to end in the same red star whoever threw it, and a light one
// in nothing. Now each move opens a shape of its own at its hit, in its enemy's colours, behind whoever it lands on.
//   - Nothing here changes a move's timing or damage: it only listens (View.touched, View.enemyLands).
//   - Taken: full size, as it touches them. Blocked: smaller, and thrown back at the one who struck. Dodged: nothing.
//   - Whole pixels, short ramps, hashed noise only. ?boost=old in the address shows the hits as they were.
// The drawing tools (bxStroke, bxShard, bxChips, bxPop, bxFade, bxKeep, bxTri, bxBlaze) are js/boost.js's.

// ---- colours: five tones, dark to light. Wide shapes are filled with the middle three (pale and wide burns out).
// These shapes are thousands of single pixels. EnPaint stands in for the canvas while one is drawn: it keeps the pixels in a
// block of its own and lays them down in one go, which is several times quicker. What it can't keep it passes straight on.
const EnPaint = (() => {
  const W = 360, H = 320, seen = new Map(); let c = null, g, img, buf, q, ox, oy, x0, y0, x1, y1, any = false, col = '', u = 0, al = 1, base = 1, raw = 0;
  const hex = s => { let v = seen.get(s); if (v === undefined) { v = /^#[0-9a-f]{6}$/i.test(s) ? (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0 : 0; seen.set(s, v); } return v; };
  const flush = () => {
    if (!any) return; any = false; const w = x1 - x0 + 1, h = y1 - y0 + 1, sm = q.imageSmoothingEnabled; g.putImageData(img, 0, 0, x0, y0, w, h);
    q.imageSmoothingEnabled = false; q.globalAlpha = base; q.drawImage(c, x0, y0, w, h, ox + x0, oy + y0, w, h); q.imageSmoothingEnabled = sm; for (let y = y0; y <= y1; y++) buf.fill(0, y * W + x0, y * W + x1 + 1); x0 = W; y0 = H; x1 = y1 = -1;
  };
  const P = {
    get fillStyle() { return col; }, set fillStyle(v) { if (v !== col) { col = v; u = typeof v === 'string' ? hex(v) : 0; } }, get globalAlpha() { return al; }, set globalAlpha(v) { al = v; },
    fillRect(x, y, w, h) {
      const a = x - ox, b = y - oy;
      if (raw || !u || al !== base || a < 0 || b < 0 || a + w > W || b + h > H || (a | 0) !== a || (b | 0) !== b || (w | 0) !== w || (h | 0) !== h) { flush(); q.globalAlpha = al; q.fillStyle = col; q.fillRect(x, y, w, h); return; }
      if (w < 1 || h < 1) return; for (let j = b; j < b + h; j++) for (let i = a; i < a + w; i++) buf[j * W + i] = u;
      any = true; if (a < x0) x0 = a; if (b < y0) y0 = b; if (a + w - 1 > x1) x1 = a + w - 1; if (b + h - 1 > y1) y1 = b + h - 1;
    },
  };
  for (const k of ['save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'clip', 'fill', 'stroke', 'drawImage', 'putImageData', 'clearRect', 'createLinearGradient', 'createRadialGradient'])
    P[k] = (...z) => { flush(); if (k === 'save') raw++; else if (k === 'restore') raw = Math.max(0, raw - 1); q.globalAlpha = al; if (col) q.fillStyle = col; const r = q[k](...z); if (k === 'restore') al = q.globalAlpha; return r; };
  for (const k of ['strokeStyle', 'lineWidth', 'lineCap', 'globalCompositeOperation', 'imageSmoothingEnabled', 'filter']) Object.defineProperty(P, k, { get: () => q[k], set: v => { flush(); q[k] = v; } });
  return {
    wrap(fn) {
      return function (q0, e, k, dt, t) {
        if (q0 === P || typeof document === 'undefined') return fn.call(this, q0, e, k, dt, t);
        if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true }); img = g.createImageData(W, H); buf = new Uint32Array(img.data.buffer); x0 = W; y0 = H; x1 = y1 = -1; }
        q = q0; ox = Math.round(e.x) - W / 2; oy = Math.round(e.y) - H / 2; base = al = q.globalAlpha; raw = 0; col = ''; u = 0;
        try { fn.call(this, P, e, k, dt, t); } finally { flush(); q.globalAlpha = base; }
      };
    },
  };
})();
const EN = {
  iron: ['#0c0a10', '#2c2834', '#565064', '#8a849c', '#d4cce0'],
  earth: ['#18110d', '#3a2a1e', '#665040', '#96795e', '#dcc4a4'], stone: ['#16161c', '#3a3a48', '#6a6a7c', '#a4a4b4', '#ececf4'], bone: ['#241a16', '#5e4a3c', '#a08a70', '#dccaa8', '#fff8e4'],
  blood: ['#22040c', '#5e0f1e', '#a82436', '#ee6a6a', '#ffe0d8'], dusk: ['#0c0818', '#2a1c4c', '#523a8c', '#9a7ad8', '#e8dcff'], brine: ['#04161c', '#0c4048', '#1c8078', '#58d0b8', '#dcfff4'],
  mist: ['#1a2230', '#3c4c64', '#6c84a0', '#b0c8dc', '#f4fbff'], moss: ['#0c1a10', '#204028', '#3f7440', '#86b868', '#e4f8c0'], lamp: ['#2c1408', '#6c3c14', '#b06c20', '#eeb048', '#fff2c0'],
  ash: ['#16120f', '#3c3430', '#6e625a', '#a89a8e', '#ece4da'], coal: ['#1a0a0a', '#4c1a12', '#9a3a18', '#ea8434', '#ffe6a8'], storm: ['#120c28', '#30307a', '#5a62c8', '#a0b8ff', '#f4f8ff'],
  gold: ['#2c1a08', '#6e4a12', '#b4821e', '#f0c848', '#fff6cc'], frost: ['#0c1c30', '#24507c', '#4a90c0', '#a0daf4', '#f6feff'], ink: ['#06060a', '#14141e', '#2a2a3a', '#54546a', '#c8c8d8'],
  rust: ['#1c0e0a', '#4e2616', '#8c4a24', '#cc8648', '#ffe2b4'], void: ['#08040e', '#24103c', '#50207c', '#a050d8', '#f4d8ff'], moon: ['#10142c', '#34406c', '#6c80b0', '#c0d0ee', '#ffffff'],
  rose: ['#280c1c', '#6c2440', '#b04c70', '#f098b0', '#ffeaf0'], sea: ['#061424', '#123c60', '#246c9c', '#64b4dc', '#e4faff'], jade: ['#06180e', '#14482c', '#288654', '#70d094', '#e4ffe8'],
  gun: ['#181410', '#44382c', '#86705a', '#ccb490', '#fff4d8'], sun: ['#30100a', '#8a3010', '#d86c18', '#ffba40', '#fff4c8'], bronze: ['#18120e', '#40301f', '#74583a', '#aa8c5e', '#f4e0b4'],
};
// a filled shape given as corners; col(x, y): its colour there, or null
function enPoly(q, P, col) { for (let i = 1; i < P.length - 1; i++) bxTri(q, P[0][0], P[0][1], P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], col); }
// a lump of rock, turning: n sides, one face lit
function enRock(q, x, y, r, a, T, fade, seed) {
  if (r < 1) return; const n = 6, P = []; for (let i = 0; i < n; i++) { const b = a + i / n * TAU, d = r * (0.72 + 0.42 * hash2(i, seed, 3)); P.push([x + Math.cos(b) * d, y + Math.sin(b) * d]); }
  enPoly(q, P, (X, Y) => !bxKeep(X, Y, fade, seed) ? null : (X - x) * 0.6 + (Y - y) < -r * 0.25 ? T[3] : (X - x) * 0.6 + (Y - y) < r * 0.3 ? T[2] : T[1]);
}
// a flight feather: narrow where it grows, broad and round at its end, dark along its edge, a pale tip
function enQuill(q, x, y, a, L, W, bend, T, fade, seed) {
  const c = Math.cos(a), s = Math.sin(a), m = Math.ceil(W + Math.abs(bend) * L + 2), x0 = Math.round(x), y0 = Math.round(y), slit = 0.45 + 0.35 * hash2(seed, 3, 1), i0 = Math.floor(Math.min(0, L * c)) - m, i1 = Math.ceil(Math.max(0, L * c)) + m, j0 = Math.floor(Math.min(0, L * s)) - m, j1 = Math.ceil(Math.max(0, L * s)) + m;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const l = i * c + j * s; if (l < 0 || l > L) continue; const k = l / L, d = -i * s + j * c - bend * L * k * k, w = W * (k > 0.8 ? Math.sqrt(Math.max(0, 1 - ((k - 0.8) / 0.2) ** 2)) : 0.35 + 0.65 * Math.min(1, k / 0.55)), o = Math.abs(d); if (o > w || !bxKeep(x0 + i, y0 + j, fade, seed)) continue;
    if (d > w * 0.35 && Math.abs(k - slit - (o / W) * 0.05) < 0.012) continue;
    fxPx(q, x0 + i, y0 + j, o > w - 1 || l > L - 1.2 ? T[0] : o < 0.7 && k < 0.9 ? T[3] : k > 0.84 ? T[3] : d < 0 ? T[2] : T[1]);
  }
}
// a puff: a round of smoke, dust or ash, lit from above
function enPuff(q, x, y, r, T, fade, seed) {
  r = Math.round(r); if (r < 1) return; x = Math.round(x); y = Math.round(y);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) + 1.6 * (hash2(x + i >> 1, y + j >> 1, seed) - 0.5); if (d > r || !bxKeep(x + i, y + j, fade, seed)) continue; const l = (-j - i * 0.4) / r; fxPx(q, x + i, y + j, l > 0.62 ? T[3] : l > -0.1 ? T[2] : T[1]); }
}

Object.assign(FX_KINDS, {
  // Claws: long rakes torn through the air behind them, thick where they bite, drawn out to points. a: which way they were
  // dragged (radians, down is positive); n rakes; bend
  enClaw(q, e, u, dt) {
    const T = e.T, n = e.n || 4, a = e.a == null ? 0.85 : e.a, dx = Math.cos(a) * e.dir, dy = Math.sin(a), nx = -Math.sin(a) * e.dir, ny = Math.cos(a), fade = bxFade(u, 0.6);
    for (let i = 0; i < n; i++) {
      const m = i - (n - 1) / 2, d = dt - 0.014 * i, g = easeOut(clamp(d / 0.075, 0, 1)), gone = 0.9 * smooth((u - 0.4) / 0.6), L = e.R * (1.05 - 0.13 * Math.abs(m)), off = m * e.R * (0.27 + 0.05 * u), pts = [];
      if (d <= 0) continue;
      for (let s = 0; s <= 14; s++) { const k = s / 14; if (k > g + 0.01 || k < gone) continue; const c = (k - 0.46) * 2 * L, bow = (e.bend == null ? 0.24 : e.bend) * e.R * (1 - (2 * k - 1) ** 2); pts.push([e.x + dx * c + nx * (off - bow), e.y + dy * c + ny * (off - bow), Math.max(0.3, e.R * 0.105 * Math.min(1, (k - gone) * 7) * Math.pow(1 - k, 0.62) * (1 - 0.4 * u))]); }
      if (pts.length > 1) bxStroke(q, pts, T, fade, e.seed + i, 0.8);
    }
    bxChips(q, e.x, e.y, Math.atan2(dy, dx), 1.1, 14, e.R * 0.3, e.R * 1.25, dt - 0.05, 0.42, T, e.seed + 9);
  },
  // Weight: slabs of the floor stand up all round where it came down, leaning out, and fall back. half: a wedge of them
  // only on the far side (a charge)
  enSlab(q, e, u, dt) {
    const T = e.T, n = e.n || 7, fade = bxFade(u, 0.74), sink = smooth((u - 0.5) / 0.5), ord = []; for (let i = 0; i < n; i++) ord.push(i); ord.sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2));
    for (let i = 0; i < 6; i++) { const m = i / 2.5 - 1; enPuff(q, e.x + m * e.R * (0.9 + 0.7 * easeOut(u)), e.y - 3 - 7 * u - 4 * hash2(i, e.seed, 8), e.R * 0.2 * bxPop(dt, 0.1) * (1 - 0.35 * u), [T[0], T[0], T[1], T[2], T[3]], bxFade(u, 0.3), e.seed + i); }
    for (const i of ord) {
      const m = i / (n - 1) * 2 - 1, mm = e.half ? (m + 1) / 2 * e.dir : m, g = bxPop(dt - 0.03 * Math.abs(mm), 0.075) * (1 - sink), H = e.R * (1.02 - 0.42 * Math.abs(mm)) * (0.7 + 0.5 * hash2(i, e.seed, 1)) * g, W = e.R * (0.2 + 0.11 * hash2(i, e.seed, 2)), lean = mm * 0.85 + 0.2 * (hash2(i, e.seed, 3) - 0.5); if (H < 2) continue;
      const bx = e.x + mm * e.R * 0.98, by = e.y + 2 - 3 * Math.abs(mm), cx = Math.sin(lean), cy = -Math.cos(lean), j = 0.62 + 0.3 * hash2(i, e.seed, 4), j2 = 1.5 - j, at = (w, h) => [bx + w * W + cx * H * h, by + cy * H * h], P = [at(-1, 0), at(-1.02, 0.45), at(-0.72, j), at(-0.1 + 0.3 * hash2(i, e.seed, 9), 1), at(0.6, j2 * 0.94), at(0.98, 0.5 * j2), at(1, 0)];
      enPoly(q, P, (x, y) => { if (!bxKeep(x, y, fade, e.seed)) return null; const up = (by - y) / H, side = (x - bx - cx * (by - y)) / W, vein = Math.abs(side - 0.1 - 0.3 * Math.sin(up * 5 + i)) < 0.07; return vein ? T[0] : side < -0.74 + 0.2 * up ? T[3] : up > 0.8 && side < 0.2 ? T[3] : hash2(Math.floor(x / 4 + y * 0.3), Math.floor(y / 3), e.seed) < 0.12 ? T[1] : side < 0.12 ? T[2] : T[1]; });
      bxStroke(q, [[...P[2], 0.6], [...P[3], 0.8], [...P[4], 0.4]], [T[2], T[3], T[3], T[4], T[4]], fade, e.seed + i, 1);
    }
    for (let i = 0; i < 9; i++) { const v = 0.6 + 0.6 * hash2(i, e.seed, 5), m = (hash2(i, e.seed, 6) * 2 - 1) * (e.half ? 0.5 : 1) + (e.half ? 0.5 * e.dir : 0), y = e.y - 4 - 190 * v * dt + 360 * dt * dt; if (y < e.y + 2 && dt > 0) enRock(q, e.x + m * e.R * (0.5 + 2.4 * dt), y, 2 + 3 * hash2(i, e.seed, 7), dt * 9 + i, T, fade, e.seed + i); }
  },
  // A fist, a head, a hammer: the air behind them breaks like a wall. One ragged burst of splinters, all joined where the
  // blow went in, no two alike and longest the way it was swung; it holds for a breath, then every splinter comes away
  enCrack(q, e, u, dt) {
    const T = e.T, n = (e.n || 10) + 3, g = bxPop(dt, 0.06), go = Math.max(0, dt - 0.1), fade = bxFade(u, 0.46), out = 1 - Math.exp(-go * 4.5), R = e.R, to = e.dir > 0 ? 0.12 : Math.PI - 0.12, W = [], S = []; let sum = 0;
    for (let i = 0; i < n; i++) { const w = 0.45 + 1.3 * hash2(i, e.seed, 1); W.push(w); sum += w; }
    for (let i = 0, a = e.seed * 1.7; i < n; i++) {
      const w = W[i] / sum * TAU, h = hash2(i, e.seed, 2), m = a + w * (0.36 + 0.28 * hash2(i, e.seed, 3)), way = 0.5 + 0.5 * Math.cos(m - to); S.push({ a, b: a + w, m, h, i, L: R * (0.5 + 0.42 * way + (i % 2 ? 0.34 : 0) + 0.3 * h) * g }); a += w;
    }
    S.sort((p, o) => p.L - o.L);          // (the long ones last, over the others)
    for (const { a, b, m, h, i, L } of S) {
      const h2 = hash2(i, e.seed, 4), sp = R * out * (0.22 + 0.5 * h), tn = out * (h2 - 0.5) * 0.7, ct = Math.cos(tn), st = Math.sin(tn), ox = Math.round(e.x + Math.cos(m) * sp), oy = Math.round(e.y + Math.sin(m) * sp * 0.94 + go * go * 70 * (0.3 + h));
      const P = [[m, 2], [a - 0.02, L * (0.36 + 0.12 * h2)], [a + (m - a) * 0.62, L * (0.56 + 0.1 * h)], [m + (h2 - 0.5) * 0.1, L], [b - (b - m) * 0.55, L * (0.5 + 0.14 * h2)], [b + 0.02, L * (0.33 + 0.12 * h)]].map(([d, r]) => { const x = Math.cos(d) * r, y = Math.sin(d) * r * 0.94; return [ox + x * ct - y * st, oy + x * st + y * ct]; });
      const gone = clamp(fade * 1.35 - 0.35 * h, 0, 1), keep = c => (x, y) => (bxKeep(x, y, gone, e.seed) ? c : null), up = Math.sin(m + tn), l = -up * 0.8 - Math.cos(m + tn) * e.dir * 0.4, near = Math.cos(m + tn) >= 0, lit = near ? [0, 1, 2, 3] : [0, 3, 4, 5], dim = near ? [0, 3, 4, 5] : [0, 1, 2, 3];          // (its two faces: the upper one takes the light)
      enPoly(q, dim.map(k => P[k]), keep(l > 0.35 ? T[1] : T[0])); enPoly(q, lit.map(k => P[k]), keep(l > 0.1 ? T[2] : T[1]));
      const rim = lit.slice(1).map(k => P[k]).sort((p, o) => Math.hypot(p[0] - ox, p[1] - oy) - Math.hypot(o[0] - ox, o[1] - oy)); for (let k = 0; k < rim.length - 1; k++) { const [p, o] = [rim[k], rim[k + 1]], c = Math.max(1, Math.ceil(Math.max(Math.abs(o[0] - p[0]), Math.abs(o[1] - p[1])))); for (let j = 0; j <= c; j++) { const x = Math.round(lerp(p[0], o[0], j / c)), y = Math.round(lerp(p[1], o[1], j / c)); if (bxKeep(x, y, gone, e.seed)) fxPx(q, x, y, l > -0.2 || k === 1 ? T[4] : T[3]); } }
    }
    for (let i = 0; i < 9; i++) {          // (and what flew off it first)
      const a = to + (hash2(i, e.seed, 21) - 0.5) * 4.4, v = R * (0.75 + 1.05 * hash2(i, e.seed, 22) * easeOut(clamp(dt / 0.4, 0, 1))) * g, z = R * (0.05 + 0.07 * hash2(i, e.seed, 23)), r = i + dt * (9 * hash2(i, e.seed, 24) - 4.5), x = e.x + Math.cos(a) * v, y = e.y + Math.sin(a) * v * 0.94 + 110 * dt * dt, c = keepT => (X, Y) => (bxKeep(X, Y, bxFade(u, 0.5), e.seed) ? keepT : null), p = [0, 2.3, 3.9].map((d, k) => [x + Math.cos(r + d) * z * (k ? 1 : 1.9), y + Math.sin(r + d) * z * (k ? 1 : 1.9)]);
      enPoly(q, p, c(T[3])); enPoly(q, p.map(([X, Y]) => [X + 0.8, Y + 1]), c(T[1]));
    }
    bxChips(q, e.x, e.y, to, 3.6, 16, 8, R * 1.4, dt - 0.02, 0.42, T, e.seed + 7, 70);
  },
  // Horns, tusks, a head thrown up: two great curves of it hook up and over behind them
  enGore(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.1, 0, 1)), fade = bxFade(u, 0.55), rise = 14 * smooth(u), N = e.n || 2;
    for (let h = 0; h < N; h++) {
      const pts = [], k0 = 0.8 * smooth((u - 0.45) / 0.55), sc = 1 - 0.24 * h, ox = -h * e.R * 0.34 * e.dir;
      for (let i = 0; i <= 18; i++) { const k = i / 18; if (k > g + 0.01 || k < k0) continue; const a = 2.0 - 2.75 * k; pts.push([e.x + ox + e.dir * (Math.cos(a) * e.R * 0.95 * sc - e.R * 0.1), e.y + e.R * 0.02 + Math.sin(a) * e.R * 1.0 * sc - rise - e.R * 0.3 * k, Math.max(0.3, e.R * 0.15 * sc * Math.pow(1 - k, 0.55) * Math.min(1, (k - k0) * 6 + 0.25))]); }
      if (pts.length > 1) bxStroke(q, pts, [T[0], T[1], T[2], T[3], T[3]], fade, e.seed + h, 0.5);
      if (pts.length > 1) bxStroke(q, pts.map(p => [p[0] - e.dir * p[2] * 0.45, p[1], p[2] * 0.16]), [T[4], T[4], T[4], T[4], T[4]], fade, e.seed + h, 1);          // (its lit edge)
    }
    for (let i = 0; i < 10; i++) { const v = 0.5 + 0.6 * hash2(i, e.seed, 5), x = e.x + e.dir * (hash2(i, e.seed, 6) - 0.25) * (20 + 130 * dt), y = e.fy - 2 - 230 * v * dt + 400 * dt * dt; if (y < e.fy + 2) enRock(q, x, y, 1.6 + 2.8 * hash2(i, e.seed, 7), dt * 10 + i, e.D || EN.earth, bxFade(u, 0.7), e.seed + i); }
  },
  // A thrust, a sting, a shot: a needle straight through them, and the air it pushed standing out round it in hoops that
  // widen as they go
  enPierce(q, e, u, dt) {
    const T = e.T, n = e.n || 3, g = easeOut(clamp(dt / 0.06, 0, 1)), fade = bxFade(u, 0.5), a = e.a || 0, ca = Math.cos(a) * e.dir, sa = Math.sin(a), L = e.R * 1.7 * g, from = L * smooth((u - 0.25) / 0.75), y0 = e.y; e = Math.abs(sa) > 0.8 ? Object.assign({}, e, { x: e.x - ca * e.R * 1.05, y: y0 - sa * e.R * 1.05 }) : e;          // (steep: it starts above them, or below, and goes through)
    for (const front of [false, true]) {
      for (let i = 0; i < n; i++) {
        const d = dt - 0.03 * i, k = clamp(d / 0.4, 0, 1); if (d <= 0 || k >= 1) continue; const at = e.R * (0.32 + 0.42 * i) + e.R * 0.34 * easeOut(k), ry = e.R * (0.62 - 0.13 * i) * (0.45 + 0.55 * easeOut(Math.min(1, k * 2.2))), rx = ry * 0.36, w = 3.4 * (1 - k) * (1 - 0.15 * i), cx = e.x + ca * at, cy = e.y + sa * at, m = Math.ceil(ry * 3);
        for (let s = 0; s <= m; s++) { const th = (s / m + 0.25) * Math.PI + (front ? Math.PI : 0), X0 = Math.cos(th + Math.PI / 4) * rx, Y0 = Math.sin(th + Math.PI / 4) * ry; for (let j = 0; j <= w; j++) { const f = 1 + j / ry, x = Math.round(cx + (X0 * f) * ca - Y0 * f * sa), y = Math.round(cy + (X0 * f) * sa * e.dir + Y0 * f * Math.abs(ca)); if (bxKeep(x, y, k > 0.6 ? (k - 0.6) / 0.4 : 0, e.seed)) fxPx(q, x, y, j < 1 ? T[4] : j < w - 1 ? T[3] : T[2]); } }
      }
      if (!front) bxStroke(q, [[e.x - ca * e.R * 0.25 + ca * from, e.y - sa * e.R * 0.25 + sa * from, 0.4], [e.x + ca * Math.max(from, L * 0.4), e.y + sa * Math.max(from, L * 0.4), e.R * 0.1 * (1 - u)], [e.x + ca * (L + 26 * u), e.y + sa * (L + 26 * u), 0.3]], T, fade, e.seed, 1);
    }
    bxChips(q, e.x, e.y, Math.atan2(sa, ca), 0.8, 14, 8, e.R * 1.7, dt - 0.02, 0.36, T, e.seed + 3, 20);
  },
  // A blade: the cut itself left standing in the air, one great crescent, brushed along its length, that comes apart down
  // its middle as the two halves of it slide away. a: the way it was cut (radians); w: how thick
  enCut(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.07, 0, 1)), go = Math.max(0, dt - 0.13), sp = e.R * 0.42 * (1 - Math.exp(-go * 5)), fade = bxFade(u, 0.5), a = e.a == null ? -0.6 : e.a, dx = Math.cos(a) * e.dir, dy = Math.sin(a), nx = -Math.sin(a) * e.dir * (e.flip ? -1 : 1), ny = Math.cos(a) * (e.flip ? -1 : 1), L = e.R * 1.25, n = Math.ceil(L * 2.6), W = e.R * (e.w || 0.34), M = Math.ceil(W * 1.3);
    for (let s = 0; s <= n; s++) {
      const k = s / n; if (k > g) break; const c = (k * 2 - 1) * L, arc = -e.R * 0.5 * (1 - (2 * k - 1) ** 2), w = W * Math.pow(Math.sin(Math.PI * clamp(k, 0.001, 0.999)), 0.85);
      for (let j = 0; j <= M; j++) {
        const f = j / M, half = f < 0.42 ? -1 : 1, d = arc + f * w + half * sp * 0.5, sl = half * sp * 0.6, X = Math.round(e.x + dx * (c + sl) + nx * d), Y = Math.round(e.y + dy * (c + sl) + ny * d); if (f * w > w || !bxKeep(X, Y, fade, e.seed)) continue;
        const br = hash2(Math.floor(f * 9), Math.floor(k * 7 + f * 3), e.seed); if (f > 0.72 && br < (f - 0.6) * 1.7) continue;          // (its inner edge frays like a dry brush)
        fxPx(q, X, Y, f < 0.1 ? T[4] : f < 0.24 ? T[3] : go && Math.abs(f - 0.42) < 0.06 ? T[4] : br < 0.28 ? T[1] : f < 0.62 ? T[2] : T[1]);
      }
    }
    bxChips(q, e.x + dx * L * 0.4, e.y + dy * L * 0.4, Math.atan2(dy, dx), 0.9, 12, 4, e.R * 1.1, dt - 0.05, 0.36, T, e.seed + 5);
  },
  // Fire: arms of it wheel out of the blow, all the one way, like a sun cut out of paper
  enFire(q, e, u, dt, t) {
    const n = e.n || 5, g = easeOut(clamp(dt / 0.12, 0, 1)), die = 1 - smooth((u - 0.35) / 0.65), segs = [], R = e.R, rot = e.dir * (0.4 + 1.5 * easeOut(clamp(dt / 0.6, 0, 1))); if (die <= 0.02) return;
    for (let i = 0; i < n; i++) { let px = e.x, py = e.y; for (let s = 1; s <= 4; s++) { const k = s / 4, a = i / n * TAU + rot + e.dir * 1.25 * k, r = R * (0.12 + 0.92 * k) * g * (1 + 0.1 * Math.sin(i * 2.3)), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.9; segs.push([px, py, R * 0.17 * (1.12 - k * 0.8), x, y, Math.max(1.2, R * 0.17 * (0.9 - k * 0.8)), 0.98 * die]); px = x; py = y; } }
    bxBlaze(q, segs, e.x - R * 1.4, e.y - R * 1.6, R * 2.8, R * 2.8, 9, t, e.seed, Object.assign({ wisp: 0.55, minCool: 0.3 }, e.P ? { pal: e.P } : null));
    bxChips(q, e.x, e.y, -Math.PI / 2, 4.4, 14, R * 0.4, R * 1.1, dt - 0.06, 0.6, e.C || BX_FIRE, e.seed + 2, -20);
  },
  // A pillar of flame straight up out of the floor under them, swaying, open at the top like a flower
  enFlare(q, e, u, dt, t) {
    const g = easeOut(clamp(dt / 0.1, 0, 1)), die = 1 - smooth((u - 0.35) / 0.65), R = e.R, segs = [], H = R * 1.7 * g; if (die <= 0.02) return;
    for (let i = 0; i < 5; i++) { const k0 = i / 5, k1 = (i + 1) / 5, sw = k => 5 * Math.sin(k * 4 + dt * 9) * k; segs.push([e.x + sw(k0), e.y - H * 0.62 * k0, R * 0.24 * (1 - 0.35 * k0) * (0.4 + 0.6 * die), e.x + sw(k1), e.y - H * 0.62 * k1, R * 0.24 * (1 - 0.35 * k1) * (0.4 + 0.6 * die), 1.02 * die]); }
    for (let i = 0; i < 5; i++) { const m = i / 2 - 1, x = e.x + 5 * Math.sin(4 + dt * 9), y = e.y - H * 0.6; segs.push([x, y, R * 0.13, x + m * R * 0.72, y - H * (0.34 - 0.22 * m * m), 1.4, 0.95 * die]); segs.push([e.x, e.y - 2, R * 0.13, e.x + m * R * 0.85, e.y - 3 - 7 * (1 - m * m), 1.4, 0.8 * die]); }
    bxBlaze(q, segs, e.x - R * 1.3, e.y - R * 2.3, R * 2.6, R * 2.3 + 6, 11, t, e.seed, Object.assign({ wisp: 0.6, minCool: 0.25 }, e.P ? { pal: e.P } : null));
    bxChips(q, e.x, e.y - R * 0.5, -Math.PI / 2, 2, 16, 8, R * 1.5, dt - 0.04, 0.7, e.C || BX_FIRE, e.seed + 2, -10);
  },
  // Water: a body of it is thrown up round them in fat tongues that bend over outward, foam along their tops, a bead
  // leaving every tip; then its own weight pulls it down again
  enSplash(q, e, u, dt) {
    const T = e.T, R = e.R, n = 7, rise = easeOut(clamp(dt / 0.15, 0, 1)), sag = smooth((dt - 0.2) / 0.42), fade = bxFade(u, 0.7), hw = Math.ceil(R * 1.75), hh = Math.ceil(R * 1.6), w = hw * 2 + 1, M = new Uint8Array(w * (hh + 8)), tips = [];
    const disc = (x, y, r) => { const r2 = r * r; for (let j = Math.max(-hh, Math.ceil(y - r)); j <= Math.min(6, y + r); j++) for (let i = Math.max(-hw, Math.ceil(x - r)); i <= Math.min(hw, x + r); i++) if ((i - x) ** 2 + (j - y) ** 2 <= r2) M[(j + hh) * w + i + hw] = 1; };
    for (let i = 0; i < n; i++) {
      const m = (i / (n - 1) * 2 - 1) + 0.16 * (hash2(i, e.seed, 1) - 0.5), h = R * (0.82 + 0.5 * hash2(i, e.seed, 2)) * (1 - 0.3 * m * m) * rise * (1 - 0.72 * sag), th = R * (0.15 + 0.05 * hash2(i, e.seed, 3)) * (1 - 0.35 * sag), c = 18; let x = 0, y = 0;
      for (let k = 0; k <= c; k++) { const v = k / c; x = m * R * (0.5 + (0.3 + 0.5 * rise + 0.18 * sag) * Math.pow(v, 1.7)); y = -h * (1 - (1 - v) ** 1.9) + h * 0.34 * Math.abs(m) * v ** 5; disc(x, y, Math.max(1, th * (1 - 0.72 * v) + (v > 0.9 ? th * 0.22 : 0))); }
      tips.push([x, y, m, i]);
    }
    for (let i = -hw; i <= hw; i++) { const k = i / (R * (0.62 + 0.16 * rise)); if (Math.abs(k) < 1) { const h = R * (0.3 + 0.05 * Math.sin(i * 0.5 + dt * 16)) * rise * (1 - 0.6 * sag) * Math.sqrt(1 - k * k); for (let j = Math.ceil(-h); j <= 4 * Math.sqrt(1 - k * k); j++) M[(j + hh) * w + i + hw] = 1; } }          // (the wall of it at the bottom)
    const at = (i, j) => (i < -hw || i > hw || j < -hh || j > 6 ? 0 : M[(j + hh) * w + i + hw]), X0 = Math.round(e.x), Y0 = Math.round(e.y);
    for (let j = -hh; j <= 6; j++) for (let i = -hw; i <= hw; i++) {
      if (!M[(j + hh) * w + i + hw] || !bxKeep(X0 + i, Y0 + j, fade, e.seed)) continue; const top = !at(i, j - 1) || !at(i + (i < 0 ? 1 : -1), j - 1), side = !at(i - 1, j) || !at(i + 1, j), foam = !at(i, j - 3) || !at(i, j - 2), run = hash2((i - Math.round(j * i / R * 0.4)) >> 1, Math.floor(j / 7 + dt * 14), e.seed);
      fxPx(q, X0 + i, Y0 + j, top ? T[4] : foam && run < 0.7 ? T[3] : side ? T[1] : run < 0.16 ? T[3] : j > -R * 0.12 || run > 0.86 ? T[1] : T[2]);
    }
    const drop = (x, y, r) => { x = Math.round(x); y = Math.round(y); for (let c = -r; c <= r; c++) for (let d = -r; d <= r; d++) if (c * c + d * d <= r * r + 0.5) fxPx(q, x + d, y + c, c + d < -r * 0.3 ? T[4] : c + d > r * 0.7 ? T[1] : T[3]); };
    for (const [x, , m, i] of tips) { const d = dt - 0.13; if (d <= 0) continue; const y = -R * (0.86 + 0.42 * hash2(i, e.seed, 2)) * (1 - 0.3 * m * m) - 95 * d + 330 * d * d; if (y < 3) drop(e.x + x + m * 95 * d, e.y + y, 2 + Math.round(1.4 * hash2(i, e.seed, 6))); }
    for (let i = 0; i < 16; i++) { const m = hash2(i, e.seed, 7) * 2 - 1, v = 120 + 130 * hash2(i, e.seed, 8), y = -R * 0.3 - v * dt + 340 * dt * dt; if (y < 3 && dt > 0.03) drop(e.x + m * R * (0.55 + 2 * dt), e.y + y, hash2(i, e.seed, 9) < 0.4 ? 1 : 0); }
  },
  // Ice: long crystals shoot out from behind them on every side but down, clear faced, and shatter one after another
  enIce(q, e, u, dt) {
    const T = e.T, n = e.n || 9;
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4].filter(i => i < n)) { const m = i / (n - 1) * 2 - 1, d = dt - 0.018 * Math.abs(m) * 3, brk = clamp((u - 0.42 - 0.03 * i) / 0.34, 0, 1), a = -Math.PI / 2 + m * 1.85, L = e.R * (1.3 - 0.34 * Math.abs(m)) * (0.72 + 0.42 * hash2(i, e.seed, 1)) * bxPop(d, 0.07); if (L < 3) continue; const ox = Math.cos(a) * 4, oy = Math.sin(a) * 4 + 40 * brk * brk; bxShard(q, e.x + ox, e.y + oy, a, L, e.R * (0.13 + 0.05 * hash2(i, e.seed, 2)), T, brk, e.seed + i); bxShard(q, e.x + ox, e.y + oy, a + 0.34 * (i % 2 ? 1 : -1), L * 0.52, e.R * 0.075, T, brk, e.seed + i + 30); }
    for (let i = 0; i < 16; i++) { const a = hash2(i, e.seed, 5) * TAU, d = e.R * (0.5 + 0.9 * hash2(i, e.seed, 6)) * (0.6 + 0.6 * easeOut(u)), s = Math.round(2.4 * bump(clamp((dt - 0.1 - 0.02 * i) / 0.3, 0, 1))); if (s > 0) pfSpark(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d + 16 * u * u, s, s + 1, T); }
  },
  // Lightning: it goes to ground through them. A tree of it stands up behind them, branch out of branch, strikes, dies
  // down and strikes again
  enBolt(q, e, u, dt) {
    const pal = e.pal || TR_EL, lv = trLvl(dt, 0.75), re = Math.floor(dt * 22) >= 3 ? 1 : 0, R = e.R; if (lv <= 0) return;
    const root = [e.x, e.fy], top = [e.x + e.dir * R * 0.15, e.fy - R * 1.15], sd = e.seed * 7 + re;
    trBoltDraw(q, root[0], root[1], top[0], top[1], sd, lv, 0, { pal, forks: 0.35, floorY: e.fy + 2 });
    for (let i = 0; i < (e.n || 6); i++) { const k = 0.32 + 0.12 * i, s = i % 2 ? 1 : -1, x = lerp(root[0], top[0], Math.min(1, k)), y = lerp(root[1], top[1], Math.min(1, k)), a = -Math.PI / 2 + s * (1.05 - 0.13 * i + 0.3 * (hash2(i, sd, 1) - 0.5)), L = R * (0.95 - 0.05 * i); trBoltDraw(q, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, sd + 13 * i, Math.max(1, lv - (i > 3 ? 1 : 0)), 0, { pal, forks: 0.45 }); }
    for (const s of [-1, 1]) trBoltDraw(q, e.x, e.fy + 1, e.x + s * R * 1.05, e.fy + 2, sd + 60 + s, Math.max(1, lv - 1), 0, { pal, thin: true, forks: 0.4, floorY: e.fy + 3 });
  },
  // Wind: three scrolls of it roll out behind them one over another, the way old prints draw a gale, and unwind
  enGust(q, e, u, dt) {
    const T = e.T, R = e.R, un = smooth((u - 0.42) / 0.58), fade = bxFade(u, 0.7), S = [[0.34, -0.5, 0.62, 0], [0.62, 0.12, 0.8, 0.03], [0.2, 0.62, 0.5, 0.06]];
    S.forEach(([ox, oy, sz, late], i) => {
      const d = dt - late, g = easeOut(clamp(d / 0.17, 0, 1)); if (d <= 0) return; const cx = e.x + e.dir * R * (ox + 0.75 * easeOut(u)), cy = e.y + R * oy, pts = [], r0 = R * sz * 0.62, N = 34;
      for (let s = 0; s <= N; s++) { const k = s / N; if (k > g + 0.01 || k < un * 0.95) continue; let x, y, w; if (k < 0.4) { const f = k / 0.4; x = cx - e.dir * R * 1.5 * (1 - f); y = cy + r0 * (1 - 0.25 * Math.sin(f * Math.PI)); w = 0.4 + 0.75 * f; } else { const f = (k - 0.4) / 0.6, a = Math.PI / 2 - f * 5.4, r = r0 * (1 - 0.74 * f); x = cx + e.dir * Math.cos(a) * r; y = cy + Math.sin(a) * r; w = 1.15 - 0.8 * f; } pts.push([x, y, Math.max(0.4, R * 0.15 * sz * w * Math.min(1, (k - un * 0.95) * 9 + 0.2))]); }
      if (pts.length > 1) bxStroke(q, pts, T, fade, e.seed + i, 0.6);
    });
    bxChips(q, e.x, e.y, e.dir > 0 ? 0 : Math.PI, 0.7, 12, 10, R * 2, dt - 0.03, 0.42, T, e.seed + 4, 0);
  },
  // Dust, ash, smoke: a cloud of it bursts out low behind them and rolls up on itself
  enCloud(q, e, u, dt) {
    const T = e.T, g = bxPop(dt, 0.12), R = e.R, thin = smooth((u - 0.3) / 0.7), B = [], w = Math.ceil(R * 1.75), h = Math.ceil(R * 1.6);
    for (let i = 0; i < 15; i++) { const a = Math.PI + (i % 8) / 7 * Math.PI, d = R * (i < 8 ? 0.92 : 0.46) * (0.8 + 0.42 * easeOut(u)) * g, r = R * (0.3 + 0.16 * hash2(i, e.seed, 1)) * g; B.push([Math.cos(a) * d * 1.08, -4 + Math.sin(a) * d * 0.78 - 12 * u, r]); }
    const H = (x, y) => { let v = 0; for (const [bx, by, r] of B) { const d = ((x - bx) ** 2 + (y - by) ** 2) / (r * r * 1.5); if (d < 1) v += (1 - d) * (1 - d); } return v; }, cx = Math.round(e.x), cy = Math.round(e.y);
    const near = B.map(([x, y, r]) => [x, y, (r * 1.225 + 10) ** 2]);
    for (let j = -h; j <= 3; j++) for (let i = -w; i <= w; i++) {
      let ok = false; for (const [x, y, d] of near) if ((i - x) ** 2 + (j - y) ** 2 < d) { ok = true; break; } if (!ok) continue;
      const n = flbNoise(i / 8 + e.seed, j / 8 + dt * 4, 4) - 0.5, n2 = flbNoise(i / 3.4 + 7, j / 3.4 + dt * 6, e.seed + 1) - 0.5, X = i + n * 11 + n2 * 4, Y = j + n * 9 + n2 * 4, v = H(X, Y), need = 0.3 + thin * (0.5 + 0.9 * flbNoise(i / 6 + 3, j / 6 - dt * 4, e.seed)); if (v < need) continue;
      const b = bayer(cx + i, cy + j) - 0.5; if (v < need + 0.16 && b * 0.32 + 0.16 > v - need) continue;          // (its edge is thin)
      const lit = (v - H(X - 3, Y - 5)) * 1.5 + 0.42 - (j + h * 0.3) / h * 0.35 + n2 * 0.55 + b * 0.22; fxPx(q, cx + i, cy + j, lit > 0.95 ? T[3] : lit > 0.45 ? T[2] : lit > 0.05 ? T[1] : T[0]);
    }
    if (e.C) bxChips(q, e.x, e.y - R * 0.3, -Math.PI / 2, 3, 16, 10, R * 1.4, dt - 0.02, 0.6, e.C, e.seed + 8, 30);
  },
  // Ink, tar, poison, mud: it bursts on them into a blot with arms, and the arms run
  enBlot(q, e, u, dt) {
    const T = e.T, g = bxPop(dt, 0.07), R = e.R, fade = bxFade(u, 0.62), M = Math.ceil(R * 1.25);
    const rim = e.rim || (e.rim = Array.from({ length: 721 }, (_, i) => { const a = (i - 360) / 360 * Math.PI, arm = Math.pow(0.5 + 0.5 * Math.sin(a * 7 + e.seed + 1.4 * Math.sin(a * 3)), 5); return 0.44 + 0.13 * flbNoise(a * 2.1 + 9, e.seed, 3) + 0.56 * arm * (0.6 + 0.5 * flbNoise(a * 1.7 + 4, e.seed, 5)); }));          // (its edge, worked out once)
    for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) { const d = Math.hypot(i, j); if (d > R * g * 1.25) continue; const r = R * g * rim[Math.round((Math.atan2(j, i) / Math.PI + 1) * 360)]; if (d > r) continue; const X = Math.round(e.x + i), Y = Math.round(e.y + j); if (!bxKeep(X, Y, fade, e.seed)) continue; const m = r - d; fxPx(q, X, Y, m < 1.4 ? T[3] : m < 3 && i * 0.5 + j < 0 ? T[2] : (i + R * 0.18) ** 2 + (j + R * 0.2) ** 2 < R * R * 0.012 ? T[4] : m < 7 ? T[1] : T[0]); }
    for (let i = 0; i < 9; i++) { const x = Math.round(e.x + (hash2(i, e.seed, 1) * 2 - 1) * R * 0.62), y0 = e.y + R * 0.2 * hash2(i, e.seed, 2), L = Math.min(R * 0.95, 120 * Math.max(0, dt - 0.08) ** 1.6) * (0.4 + 0.6 * hash2(i, e.seed, 3)); for (let j = 0; j < L; j++) for (let b = 0; b < 2; b++) if (bxKeep(x + b, Math.round(y0 + j), fade, 2)) fxPx(q, x + b, Math.round(y0 + j), j > L - 3 ? T[2] : T[1]); }
    for (let i = 0; i < 12; i++) { const a = hash2(i, e.seed, 5) * TAU, d = R * (0.7 + 0.8 * easeOut(clamp(dt / 0.24, 0, 1)) * hash2(i, e.seed, 6)), r = 1 + 2.4 * hash2(i, e.seed, 7); for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) if (b * b + c * c <= r * r) { const X = Math.round(e.x + Math.cos(a) * d + b), Y = Math.round(e.y + Math.sin(a) * d + 60 * dt * dt + c); if (bxKeep(X, Y, fade, 4)) fxPx(q, X, Y, b + c < -r * 0.4 ? T[3] : T[1]); } }
  },
  // Sound: a bell, a drum, a cry. Broken rings of it go out from them, thick and thin by turns, the air shaking inside
  enToll(q, e, u, dt) {
    const T = e.T, R = e.R, n = e.n || 4;
    for (let r = 0; r < n; r++) { const d = dt - 0.055 * r, k = d / 0.5; if (k <= 0 || k >= 1) continue; const rr = R * (0.35 + 1.0 * easeOut(k)), w = (r % 2 ? 2 : 4.6) * (1 - k), m = Math.ceil(rr * 7), sh = Math.sin(d * 70) * 1.6 * (1 - k); for (let s = 0; s < m; s++) { const a = s / m * TAU, seg = Math.floor(s / m * 10 + r * 0.5), f = (s / m * 10 + r * 0.5) % 1; if (f > 0.76 || hash2(seg, r, e.seed) < 0.12) continue; const W = w * Math.sin(Math.PI * f / 0.76); for (let j = 0; j <= W; j++) { const X = Math.round(e.x + Math.cos(a) * (rr - j) + sh), Y = Math.round(e.y + Math.sin(a) * (rr - j) * (e.flat || 0.9)); if (bxKeep(X, Y, k > 0.7 ? (k - 0.7) / 0.3 : 0, 3)) fxPx(q, X, Y, j < 1 ? T[4] : j < W * 0.6 ? T[3] : T[2]); } } }
  },
  // Chains: a loop of them snaps tight round them, and bursts link by link
  enChain(q, e, u, dt) {
    const T = e.T, n = e.mk === 'bead' ? 18 : 12, tight = easeOut(clamp(dt / 0.1, 0, 1)), go = Math.max(0, dt - 0.16), fade = bxFade(u, 0.55), R = e.R * (1.5 - 0.5 * tight), bead = e.mk === 'bead', rx = e.R * (bead ? 0.14 : 0.25), link = (X, Y, b, flat) => {
      if (bead) { const r = Math.round(rx * (flat ? 1 : 0.72)); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / (r + 0.3); if (d > 1 || !bxKeep(Math.round(X) + i, Math.round(Y) + j, fade, 3)) continue; const l = (-j - i * 0.5) / r; fxPx(q, Math.round(X) + i, Math.round(Y) + j, d > 0.8 ? T[0] : l > 0.65 && d < 0.6 ? T[4] : l > 0.2 ? T[3] : l > -0.5 ? T[2] : T[1]); } return; }
      const c = Math.cos(b), s = Math.sin(b), m = Math.ceil(rx) + 2, ry = flat ? rx * 0.66 : 2.8;
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const lx = i * c + j * s, ly = -i * s + j * c, d = Math.hypot(lx / rx, ly / ry), hole = flat ? Math.hypot(lx / (rx - 5), ly / Math.max(1, ry - 4.5)) : 2; if (d > 1 || hole < 1) continue; const x = Math.round(X + i), y = Math.round(Y + j); if (!bxKeep(x, y, fade, 3)) continue; const l = (-j - i * 0.4) / m, rim = Math.hypot(lx / (rx - 1.2), ly / (ry - 1.2)) > 1 || (flat && Math.hypot(lx / (rx - 3.8), ly / Math.max(1, ry - 3.3)) < 1); fxPx(q, x, y, rim ? T[0] : l > 0.42 ? T[4] : l > 0 ? T[3] : l > -0.45 ? T[2] : T[1]); }
    };
    if (e.mk === 'rope') {          // (three turns of rope pulled tight, then they spring off)
      for (let c = 0; c < 3; c++) { const y0 = e.y + (c - 1) * e.R * 0.34 + (c - 1) * go * 60 + 90 * go * go, A = R * (0.72 - 0.06 * Math.abs(c - 1)) + go * e.R * 1.6, B = A * 0.24, N = Math.ceil(A * 5), tilt = (c - 1) * 0.16 + (c % 2 ? 0.1 : -0.1); for (let i = 0; i < N; i++) { const a = i / N * TAU, x = e.x + Math.cos(a) * A, y = y0 + Math.sin(a) * B + Math.cos(a) * A * tilt; for (let j = -3; j <= 3; j++) { const X = Math.round(x), Y = Math.round(y) + j; if (!bxKeep(X, Y, fade, 3)) continue; const tw = ((a * A * 0.26 + j * 0.45) % 2 + 2) % 2; fxPx(q, X, Y, Math.abs(j) === 3 ? T[0] : tw < 0.45 ? T[1] : j < 0 ? T[3] : T[2]); } } }
      bxChips(q, e.x, e.y, 0, 6.28, 14, e.R * 0.6, e.R * 1.2, dt - 0.1, 0.36, T, e.seed + 2, 80); return;
    }
    for (const pass of [0, 1]) for (const [ry, tilt] of [[0.34, 0.5], [0.34, -0.5]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + tilt * 2 + dt * 1.2, x0 = Math.cos(a) * R, y0 = Math.sin(a) * R * ry; if ((i % 2) !== pass) continue; const x = x0 * Math.cos(tilt) - y0 * Math.sin(tilt), y = x0 * Math.sin(tilt) + y0 * Math.cos(tilt), H = hash2(i, e.seed + tilt * 9, 1), fly = e.R * 1.1 * (1 - Math.exp(-go * 4)) * (0.5 + 0.8 * H), l = Math.hypot(x, y) || 1, tx = -Math.sin(a), ty = Math.cos(a) * ry; link(e.x + x + x / l * fly, e.y + y + y / l * fly + 110 * go * go, Math.atan2(tx * Math.sin(tilt) + ty * Math.cos(tilt), tx * Math.cos(tilt) - ty * Math.sin(tilt)) + go * (H - 0.5) * 22, i % 2 === 0); }
    bxChips(q, e.x, e.y, 0, 6.28, 14, e.R * 0.6, e.R, go, 0.36, T, e.seed + 5);
  },
  // Feathered wings: a pair spreads behind them, long flight feathers over short ones, beats once, and the feathers come loose
  enPlume(q, e, u, dt) {
    const T = e.T, fade = bxFade(u, 0.6), go = Math.max(0, dt - 0.18), beat = Math.sin(Math.min(1, dt / 0.22) * Math.PI) * 0.28;
    for (const side of [-1, 1]) for (const lay of [0, 1]) { const n = lay ? 5 : 7; for (let i = n - 1; i >= 0; i--) {
      const k = i / (n - 1), h = hash2(i + lay * 20, e.seed + side, 1), g = bxPop(dt - 0.015 * i, 0.1), up = 1.25 - 1.75 * k - beat * (1 - 0.4 * k), a = side > 0 ? -up : Math.PI + up, L = e.R * (lay ? 0.62 : 1.16 - 0.42 * k) * g, r = e.R * (0.16 + 0.3 * (1 - k)) * g, fl = e.R * 0.9 * (1 - Math.exp(-go * 2.4)) * (0.2 + h);
      if (L < 5) continue; enQuill(q, e.x + side * (4 + r * 0.8) + Math.cos(a) * fl + 5 * Math.sin(go * 7 + i) * Math.min(1, go * 4), e.y - 6 - r * 0.7 + Math.sin(a) * fl + 40 * go * go * (0.5 + h), a + side * go * (h - 0.3) * 1.6, L, e.R * (lay ? 0.12 : 0.115), side * 0.16, lay ? [T[0], T[1], T[2], T[3], T[4]] : [T[0], T[0], T[1], T[2], T[3]], fade, e.seed + i); } }
  },
  // Wings: a pair opens at their back, wide and marked with eyes (a moth's), or in long fingers of skin (a dusk beast's)
  enWings(q, e, u, dt) {
    const T = e.T, open = bxPop(dt, 0.11), beat = Math.sin(clamp((dt - 0.14) / 0.32, 0, 1) * Math.PI), fade = bxFade(u, 0.5), R = e.R, skin = e.skin;
    for (const s of [-1, 1]) {
      const F = skin ? [[1.12, -0.95], [1.42, -0.3], [1.2, 0.3], [0.72, 0.66], [0.14, 0.55]] : null, M = Math.ceil(R * 1.5);
      if (skin) {
        const J = F.map(([x, y]) => [e.x + s * R * x * open * (1 - 0.18 * beat), e.y + R * (y + 0.5 * beat * (x > 0.6 ? 1 : 0.3)) * open]), O = [e.x + s * 2, e.y - R * 0.14], E = [e.x + s * R * 0.5 * open, e.y - R * (0.72 - 0.4 * beat) * open];
        for (let i = 0; i < J.length - 1; i++) { const mid = [(J[i][0] + J[i + 1][0]) / 2 * 0.8 + O[0] * 0.2, (J[i][1] + J[i + 1][1]) / 2 * 0.8 + O[1] * 0.2], c = (x, y) => (bxKeep(x, y, fade, e.seed) ? (hash2(x >> 1, y >> 1, 3) < 0.14 ? T[1] : i % 2 ? T[1] : T[2]) : null); const H = i < 2 ? E : O; bxTri(q, H[0], H[1], J[i][0], J[i][1], mid[0], mid[1], c); bxTri(q, H[0], H[1], mid[0], mid[1], J[i + 1][0], J[i + 1][1], c); bxTri(q, O[0], O[1], E[0], E[1], J[Math.min(i + 1, 2)][0], J[Math.min(i + 1, 2)][1], c); }
        J.forEach((p, i) => { const H = i < 3 ? E : O; bxStroke(q, [[H[0], H[1], 2], [(H[0] + p[0]) / 2, (H[1] + p[1]) / 2 - 2, 1.6], [p[0], p[1], 0.4]], T, fade, e.seed + i, 0.9); }); bxStroke(q, [[O[0], O[1], 3], [E[0], E[1], 2.6]], T, fade, e.seed, 0.8);
      } else for (const [cx, cy, rx, ry, rot] of [[0.62, -0.42, 0.66, 0.46, -0.5], [0.46, 0.36, 0.44, 0.36, 0.6]]) {
        const X0 = e.x + s * R * cx * open * (1 - 0.3 * beat), Y0 = e.y + R * cy * open, W = R * rx * open * (1 - 0.3 * beat), H = R * ry * open, cr = Math.cos(rot), sr = Math.sin(rot);
        for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) { const lx = (i * cr + j * sr) / W, ly = (-i * sr + j * cr) / H, a = Math.atan2(ly, lx), d = Math.hypot(lx, ly) * (1 + 0.05 * Math.sin(a * 11)) * (lx < 0 ? 1.12 : 1); if (d > 1) continue; const X = Math.round(X0 + s * i), Y = Math.round(Y0 + j); if (!bxKeep(X, Y, fade, e.seed)) continue; const ed = Math.hypot(lx - 0.22, ly), eye = ed < 0.4; fxPx(q, X, Y, d > 0.92 ? T[3] : eye ? (ed < 0.13 ? T[4] : ed < 0.25 ? T[0] : ed < 0.33 ? T[4] : T[3]) : Math.abs(((a + 3.2) * 4) % 1 - 0.5) < 0.09 ? T[1] : d > 0.72 ? T[1] : T[2]); }
      }
    }
    for (let i = 0; i < 16; i++) { const a = hash2(i, e.seed, 1) * TAU, d = R * (0.4 + 0.9 * easeOut(u)) * (0.4 + hash2(i, e.seed, 2)), x = Math.round(e.x + Math.cos(a) * d + 3 * Math.sin(dt * 8 + i)), y = Math.round(e.y + Math.sin(a) * d + 18 * u); if (bxKeep(i, 3, bxFade(u, 0.4), e.seed)) { fxPx(q, x, y, T[4]); fxPx(q, x + 1, y, T[3]); fxPx(q, x, y + 1, T[3]); } }
  },
});

// the colours of the floor under them: five tones off its own middle, found once a field (the slabs are made of it)
const enFloorTones = () => {
  const id = Stage.field || '-', C = enFloorTones.got || (enFloorTones.got = {}); if (C[id]) return C[id]; let c = [104, 84, 72];
  try { const M = Stage.M, z = document.createElement('canvas'); z.width = 16; z.height = 6; const x = z.getContext('2d', { willReadFrequently: true }); x.drawImage(Stage.bg, M + 90, M + 226, AW - 180, 96, 0, 0, 16, 6); const d = x.getImageData(0, 0, 16, 6).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } if (n) c = [r / n, g / n, b / n]; } catch (e) { /* the plain brown */ }
  const l = Math.max(24, (c[0] + c[1] + c[2]) / 3, Math.max(...c) * 0.62), lift = clamp(92 / l, 0.8, 1.9) * (Math.max(...c) > (c[0] + c[1] + c[2]) / 3 * 1.55 ? 0.62 : 1), tone = (k, w) => '#' + c.map(v => Math.round(clamp(lerp(v * lift * k, 255, w), 0, 255)).toString(16).padStart(2, '0')).join('');
  return (C[id] = [tone(0.22, 0), tone(0.55, 0), tone(0.95, 0.02), tone(1.4, 0.08), tone(1.5, 0.5)]);
};
// ---- which move opens which shape
// FOE_SHAPES[move] is [shape, options] for every blow of it, or a list of those, one for each blow that lands (the last
// one is used for any more), or a function (V, o) of its own (the bosses: js/foeboost-boss.js). T: the enemy's colours.
// options: y: 'mid' (their middle, the usual place), 'floor' (their feet); R: its size (48 is a fighter's height); life
const FOE_SHAPES = {}, FOE_TONES = {};
// EN_COUNT: these keep one shape for the whole move
const EN_COUNT = new Set(['enFlake', 'enClock', 'enCylinder', 'enTomoe']);
const EN_FLOOR = new Set(['enSlab', 'enSplash', 'enFlare', 'enCloud']), EN_LIFE = { enClaw: 0.55, enSlab: 0.85, enCrack: 0.62, enGore: 0.72, enPierce: 0.5, enCut: 0.6, enFire: 0.78, enFlare: 0.85, enSplash: 0.8, enIce: 0.85, enBolt: 0.55, enGust: 0.72, enCloud: 0.85, enBlot: 0.95, enToll: 0.72, enChain: 0.72, enWings: 0.7, enPlume: 0.8, enWhorl: 0.64, enFlake: 0.58, enClock: 0.56, enCylinder: 0.52, enSeal: 0.7, enCards: 0.9, enDice: 0.95, enShoe: 0.62, enCoins: 0.9, enHand: 0.68, enEclipse: 0.76, enTomoe: 0.52, enFan: 0.72, enAntlers: 0.85, enAnchor: 0.9, enEnso: 0.95 };
const FoeBoost = {
  quiet: [],
  // the gold star and the ring on the floor many enemies' own moves add to every blow: not next to a shape (Fx.add asks)
  dull(o) { return (o.type === 'star' || o.type === 'burst' || o.type === 'krFloorRing') && this.quiet.some(z => o.t0 > z.t - 0.03 && o.t0 < z.t + 0.14 && Math.abs(o.x - z.x) < 38 && Math.abs((o.y || 0) - z.y) < 60); },
  on(a) { return BOOST && a && a.actor.side === 'enemy' && FOE_SHAPES[a.id]; },
  real(b) { return b && b.def && !b.def.beat && b.input === 'guard'; },
  // View.touched: it is in them and nobody has answered it yet. The shape opens now, with the flash and the pose of the hit
  touch(V, a, b) { if (this.on(a) && this.real(b)) this.open(V, a, b, b.tgt || a.target, b.L, 'hit'); },
  // View.enemyLands: it is settled
  land(V, e) {
    const a = e.act, b = e.blow, g = e.grade, ok = g === 'clean' || g === 'good'; if (!this.on(a) || !this.real(b)) return;
    const u = b.tgt || a.target, late = b.enFx;
    if (ok || (e.warded && !e.dmg)) {          // (a block just in time: what had begun to open is turned back with the blow)
      if (late) { Fx.list = Fx.list.filter(q => !late.includes(q)); b.enFx = null; if (b.enBack) b.enBack(); for (const q of Fx.list) if (q.life0 && q.t0 === e.t) q.life = q.life0; }
      this.quiet = this.quiet.filter(z => z.b !== b);
      if (b.key === 'dodge') return;
      this.open(V, a, b, u, e.t, g === 'good' ? 'good' : 'clean');
      return;
    }
    if (!late) this.open(V, a, b, u, e.t, 'hit');
    // the red star every heavy blow shared goes; the sparks stay, behind them
    Fx.list = Fx.list.filter(q => !(q.type === 'burst' && q.t0 >= e.t - 0.01 && q.t0 <= e.t + 0.01 && q.tones && q.tones[5] === '#6a1424'));
    for (const q of Fx.list) if (q.type === 'sparks' && q.t0 === e.t && q.tones && q.tones[2] === '#b8283a') q.hitBehind = u;
  },
  open(V, a, b, u, t, g) {
    const hv = u && V.of(u), av = V.of(a.actor); if (!hv || !av) return;
    const S = FOE_SHAPES[a.id], hits = a.blows.filter(q => this.real(q)), i = hits.indexOf(b), last = i === hits.length - 1, W = blowWeight(b.def, av.art.mass || 1), D = V.dirOf(a.actor), dx = u.x - av.x, side = Math.abs(dx) > 14 ? Math.sign(dx) : D;
    // a blow on the way to the last is smaller; so is one that was blocked, and it goes back the way it came
    const k = (last || hits.length < 2 || b.def.wt > 9 ? 1 : 0.7) * (0.84 + 0.2 * Math.min(1.2, W)) * (g === 'hit' ? 1 : g === 'good' ? 0.74 : 0.6), before = Fx.list.length, T = FOE_TONES[a.actor.kind] || EN.blood;
    const c = V.contactAt(a), off = (b.tgt || a.target) === a.target && (c.moved || Math.hypot(c.x - u.x, c.y - u.y + (hv.art.hitY || 25)) > 40), at = off ? { x: c.x, y: c.y, fy: c.y + (hv.art.hitY || 25) } : { x: u.x, y: u.y - (hv.art.hitY || 25), fy: u.y + 1 };
    const o = { a, b, u, t, g, k, i, n: hits.length, last, W, T, side, dir: g === 'hit' || g === 'good' ? side : -side, x: at.x, y: at.y, fy: at.fy, seed: 23 + i * 7 + (u.id || 0) * 3, foe: av,
      put: (kind, p = {}) => { if (kind === 'enSlab' && !p.own) p = Object.assign({}, p, { T: enFloorTones() }); const R = (p.R || 46) * k, fl = p.y === 'floor' || (p.y == null && EN_FLOOR.has(kind)); return Fx.kind(kind, Object.assign({ hitBehind: u, x: o.x, fy: o.fy, dir: o.dir, seed: o.seed, t0: t, T, life: EN_LIFE[kind] || 0.7 }, p, { R, y: (fl ? o.fy : o.y) + (typeof p.y === 'number' ? p.y : 0) + (p.dy || 0), life: (p.life || EN_LIFE[kind] || 0.7) * (last ? 1 : 0.86) * (g === 'clean' ? 0.8 : 1) })); } };
    // one shape for the whole move, that every blow adds to (hits: when each of them came; end: the last one's time)
    o.count = (kind, p = {}) => {
      const mine = hits.filter(q => (q.tgt || a.target) === u), j = mine.indexOf(b), end = j === mine.length - 1, A = a.enOne || (a.enOne = {}), was = A[u.id], full = p.life || EN_LIFE[kind] || 0.7;
      const live = was && was.type === kind && Fx.list.includes(was) && !was.end;
      if (g !== 'hit') { const q = o.put(kind, Object.assign({}, p, { life: full })); q.hits = [t]; q.of = 1; q.end = t; return q; }
      if (live) { const old = { life: was.life }; was.hits.push(t); was.x = o.x; was.fy = o.fy; was.y = was.dyy + (p.y === 'floor' ? o.fy : o.y); if (end) was.end = t; was.life = t - was.t0 + (end ? full : mine[j + 1].L - t + 0.6); b.enBack = () => { was.hits.pop(); was.end = 0; was.life = old.life; if (end) { was.end = t; was.life = t - was.t0 + full; } }; return was; }
      const q = o.put(kind, p); q.R = (p.R || 46) * (0.84 + 0.2 * Math.min(1.2, W)); q.dyy = q.y - (p.y === 'floor' ? o.fy : o.y); q.hits = [t]; q.of = mine.length - j; q.end = end ? t : 0; q.life = end ? full : mine[j + 1].L - t + 0.6; A[u.id] = q; return q;
    };
    if (g === 'hit') { this.quiet = this.quiet.filter(z => z.t > t - 1 && z.t < t + 1); this.quiet.push({ t, x: o.x, y: o.y, b }); for (const q of Fx.list) if (!q.life0 && this.dull(q)) { q.life0 = q.life; q.life = 0.0001; } }
    if (typeof S === 'function') S(V, o);
    else { const one = Array.isArray(S[0]) ? S[last && hits.length < S.length ? S.length - 1 : Math.min(i, S.length - 1)] : S;          // (fewer blows than shapes, when the party is small: the last still gets the last)
      if (one && one[0]) (EN_COUNT.has(one[0]) ? o.count : o.put)(one[0], one[1]); }
    if (g === 'hit') { b.enFx = Fx.list.slice(before); const c = T[3], n = [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)); V.lights.push({ x: o.x, y: o.y, r: 40 + 20 * k, col: n, a: 0.12 + 0.05 * W, t0: t, life: 0.24 }); }
  },
};

{ const add = Fx.add; Fx.add = function (o) { if (FoeBoost.quiet.length && FoeBoost.dull(o)) { o.life0 = o.life; o.life = 0.0001; } return add.call(this, o); }; }

// ---------------------------------------------------------------- the first area
Object.assign(FOE_TONES, {
  golem: EN.stone, tusker: EN.rust, duskwing: EN.dusk, shellback: EN.moss, rockjaw: EN.earth, fogfang: EN.mist, stag: EN.frost, stalker: EN.mist, moth: EN.lamp, crawler: EN.moss,
  jackal: EN.coal, beetle: EN.rust, ashwalker: EN.ash, smith: EN.coal, rodbearer: EN.storm, pilgrim: EN.earth, gleaner: EN.ash, stormdancer: EN.storm, kite: EN.sea, ram: EN.bone, whelp: EN.coal,
});
Object.assign(FOE_SHAPES, {
  slam: ['enCrack', { R: 54 }], smash: ['enSlab', { R: 50 }], barrage: [['enCrack', { R: 46 }], ['enCrack', { R: 46 }], ['enSlab', { R: 54 }]], gmBarge: ['enSlab', { R: 50, half: true }],
  brSlam: ['enIce', { R: 50, T: EN.frost }], brSmash: ['enIce', { R: 56, T: EN.frost, n: 9 }], brPound: ['enFire', { R: 48 }], brBarrage: [['enCut', { T: EN.frost, a: -0.5 }], ['enCut', { T: EN.frost, a: 0.6, flip: true }], ['enIce', { R: 54, T: EN.frost }]],
  gore: ['enGore', { R: 50, T: EN.bone }], charge: ['enSlab', { R: 46, half: true, T: EN.earth }], rear: ['enSlab', { R: 46, T: EN.earth }], frenzy: ['enGore', { R: 48, T: EN.bone }],
  stGore: ['enGore', { R: 52, T: EN.frost, n: 3 }], stCharge: ['enGust', { R: 50, T: EN.mist }], stFrenzy: [['enCrack', { R: 44, T: EN.frost }], ['enCrack', { R: 44, T: EN.frost }], ['enIce', { R: 54, T: EN.frost }]], tkRip: ['enGore', { R: 50, T: EN.bone }], tkFeint: ['enCrack', { R: 48, T: EN.bone }],
  rake: ['enClaw', { R: 48 }], dive: ['enWings', { R: 38, skin: true, dy: -6 }], flurry: ['enClaw', { R: 46, n: 3 }], huDive: ['enWings', { R: 40, skin: true, dy: -6, T: EN.storm }], huFlurry: [['enClaw', { n: 3, T: EN.storm }], ['enClaw', { n: 3, a: 2.2, T: EN.storm }], ['enBolt', { R: 52 }]], dwSnap: ['enCrack', { R: 46 }],
  shSnap: ['enCrack', { R: 50, T: EN.iron }], shClaw: ['enClaw', { R: 46, n: 3 }],
  rjLunge: ['enCrack', { R: 52 }], rjGrit: ['enCloud', { R: 44 }], rjButt: ['enCrack', { R: 48 }], rjHammer: ['enSlab', { R: 52 }],
  sgRush: ['enAntlers', { R: 48 }], sgHooks: ['enGore', { R: 48, n: 2 }], sgStrike: ['enIce', { R: 48, n: 7 }], sgMist: ['enGust', { R: 48, T: EN.mist }], sg2Rut: ['enAntlers', { R: 54 }],
  msKicks: ['enClaw', { R: 46, n: 3, a: 1.2 }], msLunge: ['enPierce', { R: 50 }], swLunge: ['enPierce', { R: 50 }], lmBuffet: ['enWings', { R: 39 }], lmDust: ['enCloud', { R: 44 }], lmDart: ['enPierce', { R: 44 }],
  ajNip: ['enClaw', { R: 46, n: 2, T: EN.bone, bend: 0.5 }], ajHam: ['enClaw', { R: 46, n: 3 }], ajLeap: ['enClaw', { R: 54, n: 5, a: 1.15 }], ajAsh: ['enCloud', { R: 46, T: EN.ash, C: BX_FIRE }],
  cbHeave: ['enGore', { R: 52, n: 1 }], cbShove: ['enCrack', { R: 46 }], cbFlick: ['enFire', { R: 44, n: 4 }],
  awMatch: ['enFlare', { R: 44 }], awMill: ['enCut', { R: 48 }], awVault: ['enSlab', { R: 46 }], awHook: ['enCut', { R: 46, a: 0.9 }],
  esRhythm: [['enCrack', { R: 46 }], ['enCrack', { R: 46 }], ['enFire', { R: 54, n: 7 }]], esShoes: ['enShoe', { R: 44 }], esRivet: ['enPierce', { R: 44 }], esTongs: ['enCrack', { R: 50 }], esSparks: ['enFire', { R: 44, n: 7 }], esKick: ['enSlab', { R: 48, T: EN.stone }],
  rbWhip: ['enBolt', { R: 48 }], rbSwing: ['enBolt', { R: 56, n: 8 }],
  pgMill: ['enCrack', { R: 46, T: EN.stone }], pgYoke: ['enCut', { R: 48, a: 0.05, w: 0.3 }], pgDrop: ['enSlab', { R: 50 }], pgGrave: ['enSlab', { R: 48, T: EN.stone }],
  glPick: ['enPierce', { R: 44 }], glSpill: ['enCloud', { R: 44 }], glSnatch: ['enChain', { R: 44, T: EN.bronze }], glScatter: ['enCoins', { R: 40, n: 16, T: EN.bronze }], glJab: ['enPierce', { R: 48 }],
  dcStep: ['enFan', { R: 44 }], dcTurn: ['enGust', { R: 50 }], dcNeedle: ['enPierce', { R: 44 }], dcRain: ['enPierce', { R: 42, a: 1.1 }], dcStoop: ['enFan', { R: 46 }], dcThrow: ['enFan', { R: 46, a: 0.4 }], dcClap: ['enFan', { R: 48 }],
  ktGlide: ['enGust', { R: 50 }], ktBolt: ['enBolt', { R: 48 }], ktLash: ['enCut', { R: 46, w: 0.24 }], trButt: ['enCrack', { R: 52 }], trHooks: ['enGore', { R: 48 }],
  ewBite: ['enClaw', { R: 44, n: 2, bend: 0.5 }], ewClaw: ['enClaw', { R: 44, n: 3 }], ewFan: ['enWings', { R: 38, skin: true }],
});
// ---------------------------------------------------------------- the second area
Object.assign(FOE_TONES, { bwtall: EN.gold, bwquick: EN.bronze, slamp: EN.lamp, quarryox: EN.stone, sackhead: EN.stone, miller: EN.bone, ogre: EN.earth, hushowl: EN.dusk, netter: EN.sea, sawyers: EN.gun, kegrunner: EN.coal, swarm: EN.ink, lamplighter: EN.lamp, brazier: EN.coal, coaltoad: EN.coal });
Object.assign(FOE_SHAPES, {
  bwStrike: ['enToll', { R: 52 }], bw2Wrong: ['enToll', { R: 48, n: 5 }], bwSwing: ['enToll', { R: 50 }], bwLeap: ['enSlab', { R: 50 }], slLull: ['enToll', { R: 46, n: 3 }],
  qxSpin: ['enCrack', { R: 50 }], qxDrive: ['enSlab', { R: 52 }], qxButt: ['enCrack', { R: 48 }], qxSplit: ['enSlab', { R: 50 }], sqRoll: ['enSlab', { R: 46, half: true }], sqFling: ['enCrack', { R: 54 }], mlLever: ['enSlab', { R: 48, T: EN.earth }], mlDrop: ['enSlab', { R: 50, T: EN.earth }],
  ogSweep: ['enCrack', { R: 54, T: EN.bone }], ogRang: ['enCut', { R: 50, w: 0.4 }], ogBat: ['enCrack', { R: 50, T: EN.bone }],
  hoCloak: ['enPlume', { R: 42, T: ['#120c0a', '#38281c', '#6a4e34', '#a08058', '#e8d4a8'] }], hoStep: ['enClaw', { R: 46, n: 3, a: 1.3, T: EN.bone }], hoNotYou: ['enClaw', { R: 52, n: 4, T: EN.bone }],
  ntHaul: ['enChain', { R: 46, T: EN.iron }], ntGig: ['enPierce', { R: 50, a: 0.3 }], ntEel: ['enBolt', { R: 48 }], ntCast: ['enSplash', { R: 42 }],
  syCross: ['enClaw', { R: 48, n: 5, a: 0.1, bend: 0.08 }], sySpring: ['enSlab', { R: 48, T: EN.earth }], syTimber: ['enSlab', { R: 50, T: EN.earth }],
  flkHand: ['enWings', { R: 40, skin: true, T: EN.dusk }], flkJaw: ['enBlot', { R: 46, T: EN.dusk }], flkWheel: ['enCut', { R: 48, T: EN.dusk, w: 0.44 }], wickSnuff: ['enCloud', { R: 44, T: EN.ash }], wickHook: ['enCut', { R: 48, a: 0.7 }], wickRules: ['enPierce', { R: 46 }],
  toadStack: ['enCloud', { R: 46, T: EN.ash, C: BX_FIRE }], toadExpress: ['enFire', { R: 46 }], toadTongue: ['enPierce', { R: 52 }], toadCannon: ['enCrack', { R: 52 }],
});
// ---------------------------------------------------------------- the third area
Object.assign(FOE_TONES, {
  stiltwalker: EN.coal, hollowmail: EN.stone, doorman: EN.rust, strider: EN.ash, cairn: EN.storm, cinderpicker: EN.rust, glowmaw: EN.coal, chainwarden: EN.dusk, beadcounter: EN.rose, lamptail: EN.jade, sweeper: EN.earth, ropedman: EN.rust, glutton: EN.coal,
  anchorman: EN.stone, roothanger: EN.jade, titheman: EN.gold, coldblades: EN.frost, chaingang: EN.rust, skiffman: EN.sea, surveyor: EN.blood, diver: EN.bronze, snuffer: EN.ash, cantor: EN.gold, ringwalker: EN.jade, swordplanter: EN.stone, quiet: EN.moon, sleeper: EN.earth, onefell: EN.frost, twostayed: EN.gold,
});
Object.assign(FOE_SHAPES, {
  stiltPole: ['enCrack', { R: 48 }], stiltFeet: ['enShoe', { R: 42 }], stiltShoe: ['enShoe', { R: 48 }], hmailHelm: ['enCrack', { R: 48 }],
  dmanSlam: ['enSlab', { R: 54 }], dmanKnock: ['enCrack', { R: 50 }], dmanRide: ['enSlab', { R: 48 }], strdKick: ['enCrack', { R: 50, T: EN.bone }], strdNeck: ['enCut', { R: 58, w: 0.42, a: 1.35, T: EN.bone }], strdRoll: ['enCloud', { R: 46 }], strdBolt: ['enCrack', { R: 46, T: EN.bone }],
  cnrSkim: ['enCrack', { R: 46, T: EN.stone }], cnrBow: ['enBolt', { R: 52 }], cnrScatter: ['enBolt', { R: 48 }],
  cdrScoop: ['enCloud', { R: 42, C: BX_FIRE }], cdrFling: ['enFire', { R: 44 }], cdrFlat: ['enToll', { R: 46 }], cdrHand: ['enFire', { R: 46, n: 6 }],
  glwSnap: ['enClaw', { R: 46, n: 3, T: EN.bone, bend: 0.4 }], glwGulp: ['enCrack', { R: 50 }], glwBarge: ['enFlare', { R: 44 }],
  cwdLock: ['enChain', { R: 48, T: EN.iron }], cwdYank: ['enChain', { R: 46, T: EN.iron }], cwdSlack: ['enCrack', { R: 48 }], cwdRail: ['enSlab', { R: 52 }], cwdDrop: ['enChain', { R: 50, T: EN.iron }],
  bdcCount: ['enPierce', { R: 44 }], bdcKneel: ['enPierce', { R: 44 }], bdcTell: ['enCut', { R: 46, w: 0.22 }], bdcReckon: ['enChain', { R: 48, mk: 'bead', T: EN.rust }],
  lmtDive: ['enPlume', { R: 41 }], lmtPull: ['enClaw', { R: 48, a: -1.1 }], lmtClip: ['enCut', { R: 48 }], lmtCircle: ['enClaw', { R: 46, n: 3 }], lmtOut: ['enFlare', { R: 46 }],
  swpTidy: ['enCloud', { R: 42 }], swpSwat: ['enClaw', { R: 44, n: 5, a: 1.2, bend: 0.1 }], swpFeet: ['enCloud', { R: 42 }], swpPan: ['enCloud', { R: 44, T: EN.ash, C: BX_FIRE }], swpShove: ['enCrack', { R: 44 }], swpHandle: ['enPierce', { R: 46 }], swpMop: ['enSplash', { R: 44, T: EN.sea }], swpSpring: ['enClaw', { R: 46, n: 5, bend: 0.1 }],
  rmpTie: ['enChain', { R: 48, mk: 'rope', T: EN.earth }], rmpSlack: ['enChain', { R: 46, mk: 'rope', T: EN.earth }], rmpAxes: ['enCut', { R: 46, T: EN.frost }], rmpPeg: ['enPierce', { R: 48, T: EN.stone }], rmpHook: ['enCut', { R: 48, a: 1.1, T: EN.frost }], rmpSwing: ['enCrack', { R: 46 }], rmpBelay: ['enGust', { R: 46 }], rmpDrop: ['enIce', { R: 52, T: EN.frost }], rmpRock: ['enCrack', { R: 46, T: EN.stone }],
  gltSwallow: ['enBlot', { R: 44, T: EN.coal }], gltPaw: ['enClaw', { R: 50 }], gltFlop: ['enSlab', { R: 52, T: EN.stone }], gltLick: ['enBlot', { R: 38, T: EN.blood }], gltRoll: ['enSlab', { R: 50, T: EN.stone }], gltSecond: ['enSlab', { R: 48, T: EN.dusk }],
  ancDrop: ['enAnchor', { R: 40, T: ['#0c0e16', '#262c3c', '#465064', '#7c889c', '#dce6f4'] }], ancHaul: ['enSlab', { R: 46, own: true, T: EN.void }], ancSweep: ['enCut', { R: 50, w: 0.44, a: 0.2 }], ancWeight: ['enCrack', { R: 54 }],
  rtgWhip: ['enCut', { R: 48, w: 0.24 }], rtgDrip: ['enBlot', { R: 38 }], rtgReach: ['enCrack', { R: 48, T: EN.earth }], rtgFall: ['enSlab', { R: 52, T: EN.moss }],
  tthPay: ['enCoins', { R: 38, n: 16 }], tthWeigh: ['enCrack', { R: 48 }], tthShort: ['enCoins', { R: 40, n: 20 }], tthReceipt: ['enCut', { R: 52 }],
  cblFall: ['enCut', { R: 48 }], cblPoint: ['enIce', { R: 46, n: 7 }], cblScatter: ['enPierce', { R: 46 }], cblBoth: ['enCut', { R: 52, a: 0.8 }],
  cgnPick: ['enCrack', { R: 48 }], cgnHeave: ['enCrack', { R: 52 }], cgnTrip: ['enChain', { R: 44, T: EN.iron }], cgnDrag: ['enSlab', { R: 44, half: true, T: EN.earth }], cgnShift: ['enSlab', { R: 48, T: EN.earth }], cgnOwn: ['enSlab', { R: 54, T: EN.earth }],
  skfPole: ['enCrack', { R: 50, T: EN.bronze }], skfAboard: ['enPierce', { R: 48, T: EN.bronze }], skfBail: ['enCrack', { R: 50, T: EN.bronze }], skfMoor: ['enAnchor', { R: 34 }], skfRam: ['enSplash', { R: 52 }], skfCapsize: ['enSplash', { R: 48 }],
  svyMark: ['enPierce', { R: 46 }], svyPlumb: ['enPierce', { R: 46, a: 1.3 }], svyBook: ['enCrack', { R: 46, T: EN.bone }], svyThumb: ['enCut', { R: 50 }], svyMeasure: ['enCut', { R: 48, a: 0.4 }], svyLevel: ['enPierce', { R: 48 }], svyDown: ['enPierce', { R: 44 }],
  dvrBoots: ['enSlab', { R: 50, T: EN.earth }], dvrBubble: ['enSplash', { R: 46, T: EN.sea }], dvrButt: ['enCrack', { R: 54 }], dvrPend: ['enCrack', { R: 48 }], dvrPress: ['enCrack', { R: 46, T: EN.sea }], dvrClaw: ['enClaw', { R: 48, n: 2, bend: 0.5 }], dvrCut: ['enSplash', { R: 48, T: EN.sea }],
  snfReach: ['enPierce', { R: 46 }], snfTrim: ['enCut', { R: 46 }], snfLid: ['enCrack', { R: 50, T: EN.bronze }], ctrStand: ['enCrack', { R: 52, T: EN.bronze }],
  rgwRound: ['enCut', { R: 48 }], rgwCross: ['enCut', { R: 48, a: 1.0 }], rgwReach: ['enClaw', { R: 48 }], rgwStand: ['enIce', { R: 52 }],
  splPlant: ['enSlab', { R: 48 }], splAnother: ['enPierce', { R: 46, a: 1.2 }], splLean: ['enCrack', { R: 48 }], splPull: ['enCut', { R: 54, a: -1.0 }],
  qutStep: ['enPierce', { R: 48, a: 1.2 }], qutStab: ['enPierce', { R: 54 }], qutStill: ['enIce', { R: 54 }], qutTwo: ['enPierce', { R: 48, a: 1.0 }], qutGone: ['enIce', { R: 48 }],
  slpEar: ['enGust', { R: 48 }], slpFoot: ['enSlab', { R: 50 }], slpSigh: ['enGust', { R: 46, T: EN.mist }], slpWide: ['enSlab', { R: 48 }], slpLeap: ['enSlab', { R: 53 }], slpBox: ['enCrack', { R: 48, T: EN.bone }], slpDrum: ['enSlab', { R: 46 }], slpBoth: ['enCrack', { R: 58, T: EN.bone }], slpDown: ['enSlab', { R: 50 }],
  oflHeroChain: ['enCut', { R: 48 }], oflQuickSlash: ['enCut', { R: 48, a: 0.5 }], oflRisingEmber: ['enFlare', { R: 46 }], oflHeartfire: ['enPierce', { R: 54 }], oflCinderWheel: ['enFire', { R: 48, n: 6 }], oflSearBrand: ['enCrack', { R: 48, T: EN.coal }], oflBlazingRush: ['enCut', { R: 48, a: 0.1, w: 0.42 }], oflFirst: ['enIce', { R: 58 }],
  twsHand: ['enCut', { R: 50, w: 0.4 }], twsStep: ['enCut', { R: 48, a: 0.7 }], twsCatch: ['enIce', { R: 54, T: EN.frost }], twsWait: ['enFlare', { R: 46 }], twsYours: ['enPierce', { R: 48 }], twsDance: ['enCut', { R: 48, w: 0.4 }],
});
