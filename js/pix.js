'use strict';
// Pixel sprites (adapted from the sprite library's pixel/pix.js).
//
// A sprite is rasterised one frame at a time into a colour buffer from parts: hand-drawn pixel maps
// (prArt) and shapes plotted around them (capsules, ellipses, polygons), then outlined in colour and
// kept until its pose changes. All sprite coordinates are art pixels from the sprite's anchor, its feet.

// A crisp one-pixel line on a canvas.
function pxLine(g, ax, ay, bx, by, color) {
  g.fillStyle = color;
  let x0 = Math.round(ax), y0 = Math.round(ay);
  const x1 = Math.round(bx), y1 = Math.round(by), dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, n = 0;
  for (;;) {
    g.fillRect(x0, y0, 1, 1);
    if ((x0 === x1 && y0 === y1) || ++n > 2000) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// ---------------------------------------------------------------- colour

function hexRGB(c) {
  if (typeof c === 'number') return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  let n = HEX_N.get(c);          // (2026-12-30: the same few hundred colors are read over and over while a place is painted)
  if (n === undefined) { let s = c.replace('#', ''); if (s.length === 3) s = s.split('').map(x => x + x).join(''); n = parseInt(s, 16); if (HEX_N.size > 5000) HEX_N.clear(); HEX_N.set(c, n); }
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const HEX_N = new Map();
const packRGB = (r, g, b, a = 255) => (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
const mixRGB = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgbHex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');

// Four tones of one colour, the way a sprite artist builds a ramp: the shadow turns toward plum and
// the light toward cream (or ice, for cool colours), with strong steps between them. sep is the line drawn where a part
// crosses something behind it.
const RAMPS = new Map();
function ramp(c, lit = 0.3, shade = 0.48) {
  const key = c + '|' + lit + '|' + shade;
  let R = RAMPS.get(key);
  if (R) return R;
  const b = hexRGB(c), cool = b[2] > b[0] * 1.08;
  const up = k => mixRGB(b, cool ? [206, 226, 255] : [255, 222, 204], k).map(v => Math.min(255, v + 6));
  const pk = v => packRGB(...v.map(Math.round));
  R = { d: pk(mixRGB(b, [34, 12, 40], shade)), m: pk(b), l: pk(up(lit)), h: pk(up(lit + 0.3)), sep: pk(mixRGB(b, [24, 8, 24], 0.72)), rgb: b };
  RAMPS.set(key, R);
  return R;
}
const solid = c => { const v = packRGB(...hexRGB(c)); return { d: v, m: v, l: v, h: v, sep: v, rgb: hexRGB(c) }; };

// ---------------------------------------------------------------- the rasteriser

// One sprite at a time: colour and part-id buffers with a fixed stride, in art pixels from (ox, oy).
const PR = {
  SW: 440, SH: 440, w: 0, h: 0, ox: 0, oy: 0, cur: 0,
  col: null, id: null, edge: null, lit: null, sheet: null, s32: null,
};
// light from the upper left and toward the viewer
const PLX = -0.52, PLY = -0.6, PLZ = 0.61;

function prBegin(x0, y0, x1, y1) {
  if (!PR.col) {
    PR.col = new Uint32Array(PR.SW * PR.SH); PR.id = new Uint8Array(PR.SW * PR.SH); PR.edge = new Int32Array(PR.SW * PR.SH);
  }
  PR.ox = Math.floor(x0); PR.oy = Math.floor(y0);
  PR.w = clamp(Math.ceil(x1) - PR.ox, 1, PR.SW); PR.h = clamp(Math.ceil(y1) - PR.oy, 1, PR.SH);
  for (let y = 0; y < PR.h; y++) { const o = y * PR.SW; PR.col.fill(0, o, o + PR.w); PR.id.fill(0, o, o + PR.w); }
  PR.cur = 0;
  (PR.nr = PR.nr || new Uint8Array(256)).fill(0);
}
// The current part takes no rim light: thin strands (bristles, crests) would be nothing but rim.
function prNoRim() { PR.nr[PR.cur] = 1; }
function prPart() { PR.cur = PR.cur >= 250 ? 1 : PR.cur + 1; }

function band(nx, ny, flat) {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * flat;
  const l = nx * PLX + ny * PLY + nz * PLZ;
  return l > 0.93 ? 3 : l > 0.68 ? 2 : l > 0.16 ? 1 : 0;
}
function prPut(i, R, b) { PR.col[i] = b === 3 ? R.h : b === 2 ? R.l : b === 1 ? R.m : R.d; PR.id[i] = PR.cur; }
function prSep(i, R) { const o = PR.id[i]; if (o && o !== PR.cur) PR.col[i] = R.sep; }

function prBox(minx, miny, maxx, maxy) {
  return [Math.max(0, Math.floor(minx - PR.ox)), Math.max(0, Math.floor(miny - PR.oy)),
    Math.min(PR.w - 1, Math.ceil(maxx - PR.ox)), Math.min(PR.h - 1, Math.ceil(maxy - PR.oy))];
}

// Tapered capsule from a to b (art pixels), radii ra, rb. flat: 1 round shading, 0 flat.
function prCap(a, b, ra, rb, R, flat = 1) {
  ra = Math.max(ra, 0.5); rb = Math.max(rb, 0.5);
  const ax = a.x - PR.ox, ay = a.y - PR.oy, dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6;
  // The furthest paint is the one-pixel seam. Pixel centres are half a
  // pixel in from the corners, so rounding outwards still covers ties.
  const rm = Math.max(ra, rb) + 1, bx = b.x - PR.ox, by = b.y - PR.oy;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - rm)), x1 = Math.min(PR.w - 1, Math.floor(Math.max(ax, bx) + rm));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - rm)), y1 = Math.min(PR.h - 1, Math.floor(Math.max(ay, by) + rm));
  // On a long diagonal, only the strip within rm of its infinite line
  // can be painted. Project that strip onto each row before testing pixels.
  const SW = PR.SW, diagonal = Math.abs(dx) > 6 && Math.abs(dy) > 6;
  const slope = diagonal ? dx / dy : 0, reach = diagonal ? rm * Math.sqrt(L2) / Math.abs(dy) : 0;
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5, dotY = (py - ay) * dy, centre = ax + (py - ay) * slope;
    const left = diagonal ? Math.max(x0, Math.floor(centre - reach)) : x0;
    const right = diagonal ? Math.min(x1, Math.floor(centre + reach)) : x1;
    for (let x = left; x <= right; x++) {
      const px = x + 0.5;
      let t = ((px - ax) * dx + dotY) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - (ax + dx * t), ey = py - (ay + dy * t), r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
      const i = y * SW + x;
      if (d2 <= r * r) prPut(i, R, band(ex / r, ey / r, flat));
      else if (d2 <= (r + 1) * (r + 1)) prSep(i, R);
    }
  }
}

// a chain of capsules through pts with radii rs
function prChain(pts, rs, R, flat = 1) {
  for (let i = 0; i < pts.length - 1; i++) prCap(pts[i], pts[i + 1], rs[i], rs[i + 1], R, flat);
}

function prEll(c, rx, ry, R, flat = 1) {
  rx = Math.max(rx, 0.5); ry = Math.max(ry, 0.5);
  const cx = c.x - PR.ox, cy = c.y - PR.oy;
  const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(PR.w - 1, Math.floor(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(PR.h - 1, Math.floor(cy + ry + 1));
  const SW = PR.SW;
  for (let y = y0; y <= y1; y++) {
    const ny = (y + 0.5 - cy) / ry, oy = (y + 0.5 - cy) / (ry + 1);
    if (oy < -1 || oy > 1) continue;
    for (let x = x0; x <= x1; x++) {
      const nx = (x + 0.5 - cx) / rx, i = y * SW + x;
      if (nx * nx + ny * ny <= 1) prPut(i, R, band(nx, ny, flat));
      else { const ox = (x + 0.5 - cx) / (rx + 1); if (ox * ox + oy * oy <= 1) prSep(i, R); }
    }
  }
}

// Filled polygon, shaded as if it bulged out from its middle (bulge 0 is flat).
let PRE = new Float64Array(64 * 8), PRX = new Float64Array(64), PRN = new Int32Array(64);          // (its edges, where they cross a row, and those that pass near it)
function prPoly(pts, R, bulge = 0.8) {
  const n = pts.length;
  if (n < 3) return;
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9, cx = 0, cy = 0;
  for (const p of pts) { minx = Math.min(minx, p.x); maxx = Math.max(maxx, p.x); miny = Math.min(miny, p.y); maxy = Math.max(maxy, p.y); cx += p.x; cy += p.y; }
  cx /= n; cy /= n;
  const hx = Math.max(1, (maxx - minx) / 2), hy = Math.max(1, (maxy - miny) / 2);
  const [x0, y0, x1, y1] = prBox(minx - 1.5, miny - 1.5, maxx + 1.5, maxy + 1.5);
  if (!(x1 >= x0 && y1 >= y0)) return;
  const SW = PR.SW, ox = PR.ox, oy = PR.oy, col = PR.col, id = PR.id, cur = PR.cur, Rd = R.d, Rm = R.m, Rl = R.l, Rh = R.h, sep = R.sep;
  if (PRX.length < n) { PRE = new Float64Array(n * 16); PRX = new Float64Array(n * 2); PRN = new Int32Array(n * 2); }
  const E = PRE, X = PRX, N = PRN;
  for (let e = 0, j = n - 1; e < n; j = e++) { const a = pts[e], b = pts[j], q = e * 8, ex = b.x - a.x, ey = b.y - a.y; E[q] = a.x; E[q + 1] = a.y; E[q + 2] = b.y; E[q + 3] = ex; E[q + 4] = ey; E[q + 5] = ex * ex + ey * ey || 1e-6; E[q + 6] = Math.min(a.y, b.y) - 1.01; E[q + 7] = Math.max(a.y, b.y) + 1.01; }
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5 + oy, row = y * SW, ny = clamp((py - cy) / hy, -1, 1) * bulge * 0.75, n2 = ny * ny;
    let nc = 0, nn = -1;
    for (let q = 0; q < n * 8; q += 8) if ((E[q + 1] > py) !== (E[q + 2] > py)) X[nc++] = E[q + 3] * (py - E[q + 1]) / E[q + 4] + E[q];
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 + ox, i = row + x;
      let inside = false;
      for (let k = 0; k < nc; k++) if (px < X[k]) inside = !inside;
      if (inside) {
        const nx = clamp((px - cx) / hx, -1, 1) * bulge * 0.75, z = 1 - nx * nx - n2, l = nx * PLX + ny * PLY + (z > 0 ? Math.sqrt(z) : 0) * PLZ;
        col[i] = l > 0.93 ? Rh : l > 0.68 ? Rl : l > 0.16 ? Rm : Rd; id[i] = cur;
      } else if (id[i] && id[i] !== cur) {
        // the dark line only matters over another part: a dot no more than one away from an edge
        if (nn < 0) { nn = 0; for (let q = 0; q < n * 8; q += 8) if (py >= E[q + 6] && py <= E[q + 7]) N[nn++] = q; }
        for (let k = 0; k < nn; k++) {
          const q = N[k], ex = E[q + 3], ey = E[q + 4], ax = px - E[q], ay = py - E[q + 1];
          let t = (ax * ex + ay * ey) / E[q + 5]; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = ax - ex * t, qy = ay - ey * t;
          if (qx * qx + qy * qy <= 1) { col[i] = sep; break; }
        }
      }
    }
  }
}

function prDot(p, color) {
  const x = Math.floor(p.x - PR.ox), y = Math.floor(p.y - PR.oy);
  if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return;
  PR.col[y * PR.SW + x] = color; PR.id[y * PR.SW + x] = PR.cur;
}

function prLine(a, b, color, only = false) {
  let x0 = Math.floor(a.x - PR.ox), y0 = Math.floor(a.y - PR.oy);
  const x1 = Math.floor(b.x - PR.ox), y1 = Math.floor(b.y - PR.oy), dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, n = 0;
  for (;;) {
    if (x0 >= 0 && y0 >= 0 && x0 < PR.w && y0 < PR.h) {
      const i = y0 * PR.SW + x0;
      // only: draw only over this part (a seam or a highlight on it)
      if (!only || PR.id[i] === PR.cur) { PR.col[i] = color; PR.id[i] = PR.cur; }
    }
    if ((x0 === x1 && y0 === y1) || ++n > 600) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// A smear: the area a moving edge swept, drawn into the sprite on the frames of a fast swing (the way
// a sprite artist draws one in-between instead of many). segAt(s) gives the edge [a, b] at s, from 0
// (where the swing began) to 1 (where it is now); tail (0..1) is how much of the old end has cleared.
// tones: [leading edge, light, body, trailing]. Smear pixels carry the part id SMEAR: they get no
// outline, no cast shadow and no rim light, and the trailing end is ragged.
const SMEAR = 255;
function prSweep(segAt, tail, tones, seed = 1) {
  // the oldest quarter of the swing is never drawn: the smear trails the blade, it doesn't fill the arc
  const N = 28, s0 = Math.max(0.25, clamp(tail, 0, 1));
  if (s0 > 0.96) return;
  const S = [];
  for (let i = 0; i <= N; i++) { const s = s0 + (1 - s0) * i / N; S.push({ s, seg: segAt(s) }); }
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  for (const { seg } of S) for (const p of seg) { minx = Math.min(minx, p.x); maxx = Math.max(maxx, p.x); miny = Math.min(miny, p.y); maxy = Math.max(maxy, p.y); }
  const [x0, y0, x1, y1] = prBox(minx - 1, miny - 1, maxx + 1, maxy + 1), C = tones.map(c => (typeof c === 'number' ? c : PK(c)));
  if (x1 < x0 || y1 < y0) return;          // (plan 33: a cut wholly off the screen, high in the air under a zoomed camera)
  const SW = PR.SW, best = new Float32Array((x1 - x0 + 1) * (y1 - y0 + 1)).fill(-1), along = new Float32Array(best.length);
  // each strip between two neighbouring edges: mark the pixels inside it with how new and how far out
  for (let i = 0; i < N; i++) {
    const [a0, b0] = S[i].seg, [a1, b1] = S[i + 1].seg, q = [a0, b0, b1, a1];
    const bx0 = Math.max(x0, Math.floor(Math.min(a0.x, b0.x, a1.x, b1.x) - PR.ox)), bx1 = Math.min(x1, Math.ceil(Math.max(a0.x, b0.x, a1.x, b1.x) - PR.ox));
    const by0 = Math.max(y0, Math.floor(Math.min(a0.y, b0.y, a1.y, b1.y) - PR.oy)), by1 = Math.min(y1, Math.ceil(Math.max(a0.y, b0.y, a1.y, b1.y) - PR.oy));
    for (let y = by0; y <= by1; y++) {
      const py = y + 0.5 + PR.oy;
      for (let x = bx0; x <= bx1; x++) {
        const px = x + 0.5 + PR.ox;
        let inside = false;
        for (let m = 0, n = 3; m < 4; n = m++) { const A = q[m], B = q[n]; if ((A.y > py) !== (B.y > py) && px < (B.x - A.x) * (py - A.y) / (B.y - A.y) + A.x) inside = !inside; }
        if (!inside) continue;
        const j = (y - y0) * (x1 - x0 + 1) + (x - x0), s = (i + 0.5) / N;
        if (s > best[j]) {
          best[j] = s;
          const dx = b0.x - a0.x, dy = b0.y - a0.y;
          along[j] = clamp(((px - a0.x) * dx + (py - a0.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        }
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const j = (y - y0) * (x1 - x0 + 1) + (x - x0), k = best[j];
      if (k < 0) continue;
      const i = y * SW + x;
      if (PR.col[i] && PR.id[i] !== SMEAR) continue;                    // the body and blade stay on top
      // only the outer part of the edge's path (where the tip goes) is drawn; the inner rim and the old
      // end are torn, not speckled; the tip's path and the newest part are brightest
      const r = (k - s0) / (1 - s0), al = along[j], hx = x + PR.ox, hy = y + PR.oy;
      if (al < 0.42 - r * 0.12) continue;
      if (al < 0.56 && hash2(hx >> 1, hy >> 1, seed + 3) < 0.55) continue;
      if (r < 0.22 && hash2(hx >> 1, hy, seed) < (0.22 - r) * 5) continue;
      const t = r > 0.94 || (al > 0.94 && r > 0.6) ? 0 : (r > 0.78 && al > 0.62) || al > 0.88 ? 1 : r > 0.3 ? 2 : 3;
      PR.col[i] = C[t]; PR.id[i] = SMEAR;
    }
  }
}

// Fur, feathers or scales: re-tones the current part's pixels in strands that flow at angle ang (screen
// radians, or a function of the pixel), so a shaded shape becomes clumps with dark roots and lit tips.
// o: len (strand length), wid (strand width), seed, accent (a packed colour laid on some strands, the
// way a dark monster carries one saturated colour), share (of strands that carry it), x0 y0 x1 y1 (art box).
function prStrokes(R, ang, o = {}) {
  const len = o.len || 6, wid = o.wid || 2, seed = o.seed || 1, id = o.id || PR.cur, B = [R.d, R.m, R.l, R.h], cl = o.clump ?? 0.22;
  const [x0, y0, x1, y1] = prBox(o.x0 ?? PR.ox, o.y0 ?? PR.oy, o.x1 ?? PR.ox + PR.w, o.y1 ?? PR.oy + PR.h);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * PR.SW + x;
      if (PR.id[i] !== id) continue;
      const band = B.indexOf(PR.col[i]);
      if (band < 0) continue;                          // seams and details drawn over the part stay
      const px = x + PR.ox, py = y + PR.oy, a = typeof ang === 'function' ? ang(px, py) : ang;
      const c = Math.cos(a), s = Math.sin(a), u = px * c + py * s, v = -px * s + py * c;
      // strands come in clumps three wide: a dark parting between clumps, tips slanted into chevrons,
      // a dark root and a lit tip on each, so the fur reads as locks rather than noise
      const gw = wid * 3, grp = Math.floor(v / gw), wi = v / gw - grp;
      const off = hash2(grp, 7, seed) * len + Math.abs(wi - 0.5) * len * 0.7, k = (((u + off) % len) + len) % len / len;
      const lane = grp, clump = Math.floor((u + off) / len);
      let b = band + (k > 0.8 && band > 0 ? 1 : 0) - (k < 0.14 || wi < 0.16 ? 1 : 0) - (hash2(grp, clump, seed + 1) < cl ? 1 : 0);
      b = b < 0 ? 0 : b > 3 ? 3 : b;
      PR.col[i] = o.accent && k > 0.62 && hash2(lane, clump, seed + 2) < (o.share || 0.12) && band > 1 ? o.accent : B[b];
    }
  }
}

// The box that holds the sprite's pixels, with room for its outline.
function prCrop() {
  const { w, h, SW, col } = PR;
  // Keep each row's extent for the rim and outline. A raised weapon can
  // make the overall box much wider than most of the body.
  if (!PR.left) { PR.left = new Int16Array(PR.SH); PR.right = new Int16Array(PR.SH); }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    // Only the first and last painted pixels can extend the box.
    const row = y * SW;
    let left = 0, right = w - 1;
    while (left < w && !col[row + left]) left++;
    PR.left[y] = left;
    if (left === w) { PR.right[y] = -1; continue; }
    while (right > left && !col[row + right]) right--;
    PR.right[y] = right;
    if (left < x0) x0 = left; if (right > x1) x1 = right;
    if (y < y0) y0 = y; y1 = y;
  }
  PR.b = x1 < 0 ? [0, 0, 0, 0] : [Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(w - 1, x1 + 1), Math.min(h - 1, y1 + 1)];
  return PR.b;
}

// A one-pixel line around the whole silhouette, coloured rather than black: each pixel takes the
// colour of the part it borders, darkened, a little less on the side the light comes from.
function prOutline(cropped = false) {
  const { w, h, SW, col, edge, id } = PR, [bx0, by0, bx1, by1] = PR.b;
  const cn = j => (id[j] === SMEAR ? 0 : col[j]);
  let n = 0;
  if (!PR.ecol) PR.ecol = new Uint32Array(PR.SW * PR.SH);
  for (let y = by0; y <= by1; y++) {
    // The outline reaches one pixel sideways or vertically. Include the
    // neighbouring rows even where the current row is entirely empty.
    let left = bx0, right = bx1;
    if (cropped) {          // Some callers set their own PR.b without running prCrop.
      left = PR.left[y] - 1; right = PR.right[y] + 1;
      if (y > by0) { left = Math.min(left, PR.left[y - 1]); right = Math.max(right, PR.right[y - 1]); }
      if (y < by1) { left = Math.min(left, PR.left[y + 1]); right = Math.max(right, PR.right[y + 1]); }
      left = Math.max(bx0, left); right = Math.min(bx1, right);
    }
    for (let x = left; x <= right; x++) {
      const i = y * SW + x;
      if (col[i]) continue;
      const L = x > 0 ? cn(i - 1) : 0, Rt = x < w - 1 ? cn(i + 1) : 0, U = y > 0 ? cn(i - SW) : 0, D = y < h - 1 ? cn(i + SW) : 0;
      const c = D || Rt || L || U;
      if (!c) continue;
      const k = (D || Rt) && !U && !L ? 0.7 : 0.8;
      PR.ecol[n] = packRGB((c & 255) * (1 - k) + 26 * k, ((c >> 8) & 255) * (1 - k) + 10 * k, ((c >> 16) & 255) * (1 - k) + 18 * k);
      edge[n++] = i;
    }
  }
  for (let k = 0; k < n; k++) col[edge[k]] = PR.ecol[k];
}

// Wash every pixel toward one colour (hit flash, the shade of a spawning body).
function prTint(rgb, a, box) {
  a = clamp(a, 0, 1);
  const { w, h, SW, col } = PR;
  const [x0, y0, x1, y1] = box || [0, 0, w - 1, h - 1];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * SW + x, c = col[i];
      if (!c) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      col[i] = packRGB(r + (rgb[0] - r) * a, g + (rgb[1] - g) * a, b + (rgb[2] - b) * a);
    }
  }
}

// Stamps a hand-drawn map turned by ang degrees (clockwise: the top tips forward) about the pixel
// (pvx, pvy). The turn is made of three shears that move whole rows and columns, so every pixel of the
// drawing lands somewhere, none are lost or blurred, and the art stays crisp.
function prArtRot(rows, pal, x, y, ang, pvx, pvy) {
  if (!ang) { prArt(rows, pal, x, y); return; }
  const a = ang * D2R, t = -Math.tan(a / 2), s = Math.sin(a), X = Math.round(x), Y = Math.round(y), PX = Math.round(pvx), PY = Math.round(pvy);
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i]];
      if (c === undefined) continue;
      const dx = X + i - PX, dy = Y + j - PY;
      const x1 = dx + Math.round(t * dy), y1 = dy + Math.round(s * x1), x2 = x1 + Math.round(t * y1);
      const px = PX + x2 - PR.ox, py = PY + y1 - PR.oy;
      if (px < 0 || py < 0 || px >= PR.w || py >= PR.h) continue;
      PR.col[py * PR.SW + px] = c; PR.id[py * PR.SW + px] = PR.cur;
    }
  }
}

// ---------------------------------------------------------------- finished sprites

// Stamps hand-drawn pixel art: rows of characters, pal maps a character to a packed colour.
// (x, y) is where the art's top-left pixel goes. flip mirrors it left to right.
function prArt(rows, pal, x, y, flip = false) {
  x = Math.round(x) - PR.ox; y = Math.round(y) - PR.oy;
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j], n = row.length, py = y + j;
    if (py < 0 || py >= PR.h) continue;
    for (let i = 0; i < n; i++) {
      const c = pal[row[flip ? n - 1 - i : i]], px = x + i;
      if (c === undefined || px < 0 || px >= PR.w) continue;
      PR.col[py * PR.SW + px] = c; PR.id[py * PR.SW + px] = PR.cur;
    }
  }
}

// A hand-drawn map whose rows slide sideways by slide(j) whole pixels: a body bending from the waist
// (the rows above the belt slide further the higher they are), as Gravecaller's hunter bends.
function prArtBend(rows, pal, x, y, slide) {
  for (let j = 0; j < rows.length; j++) prArt([rows[j]], pal, x + slide(j), y + j);
}

// Keeps the sprite just rasterised. The store's canvas holds four panels side by side: the sprite,
// its dark silhouette (shade and cast shadows), and the lit edge of its left and right sides (the
// rim). Positions are relative to the sprite's anchor, its feet.
const SIL = packRGB(9, 6, 20);
function sprKeep(st, outline, tint, rim = '#ffffff') {
  const { SW, col } = PR, [x0, y0, x1, y1] = prCrop(), w = x1 - x0 + 1, h = y1 - y0 + 1, W4 = w * 4;
  if (!PR.sheet || PR.sheet.width < W4 || PR.sheet.height < h) {
    PR.sheet = new ImageData(Math.max(W4, PR.sheet ? PR.sheet.width : 400), Math.max(h, PR.sheet ? PR.sheet.height : 200));
    PR.s32 = new Uint32Array(PR.sheet.data.buffer);
  }
  const out = PR.s32, ST = PR.sheet.width, rc = packRGB(...hexRGB(rim));
  // Rim light follows the unoutlined sprite. Paint its two strips directly
  // on the sheet so the colour pass never has to copy a full temporary mask.
  const { id, nr } = PR;
  for (let y = 0; y < h; y++) {
    const o = (y + y0) * SW + x0, end = PR.right[y + y0] - x0;
    const left = y * ST + w * 2;
    out.fill(0, left, left + 2 * w);
    for (let x = PR.left[y + y0] - x0; x <= end; x++) {
      if (!col[o + x] || id[o + x] === SMEAR || nr[id[o + x]]) continue;
      const up = y === 0 || !col[o + x - SW];
      if (x === 0 || !col[o + x - 1] || (up && x < w / 2)) out[left + x] = rc;
      if (x === w - 1 || !col[o + x + 1] || (up && x >= w / 2)) out[left + w + x] = rc;
    }
  }
  if (tint && tint.in && tint.a > 0) prTint(hexRGB(tint.color), tint.a, PR.b);          // (2026-12-13: in, only the body: its outline stays dark, or it looks like fog)
  if (outline) prOutline(true);
  if (tint && !tint.in && tint.a > 0) prTint(hexRGB(tint.color), tint.a, PR.b);
  for (let y = 0; y < h; y++) {
    const o = (y + y0) * SW + x0, d = y * ST;
    for (let x = 0; x < w; x++) {
      const c = col[o + x];
      out[d + x] = c;
      out[d + w + x] = c && id[o + x] !== SMEAR ? SIL : 0;
    }
  }
  if (!st.c) { st.c = document.createElement('canvas'); st.g = st.c.getContext('2d'); }
  if (st.c.width < W4 || st.c.height < h) { st.c.width = Math.max(st.c.width, W4 + 40); st.c.height = Math.max(st.c.height, h + 10); }
  st.g.clearRect(0, 0, st.c.width, st.c.height);
  st.g.putImageData(PR.sheet, 0, 0, 0, 0, W4, h);
  st.w = w; st.h = h; st.ox = PR.ox + x0; st.oy = PR.oy + y0;
  st.drawn = (st.drawn || 0) + 1;
  return st;
}

const PK = c => packRGB(...hexRGB(c));

// Draws a kept sprite with its anchor at art pixel (x, y). g's transform maps art pixels to the scene.
// o: alpha, shade 0..1 (how far into the dark), rimL / rimR 0..1 (light on each side)
function sprDraw(g, st, x, y, o = {}) {
  const a = o.alpha === undefined ? 1 : o.alpha;
  if (a <= 0 || !st.w) return;
  const M = g.getTransform(), k = M.a;
  let X = M.e + (Math.round(x) + st.ox) * k, Y = M.f + (Math.round(y) + st.oy) * k; const { w, h } = st, kp = k * (st.sc || 1);          // (st.sc: a sprite kept in finer pixels than the party's, as the dragon is)
  g.save();
  // (v0.29.0) flip: mirrored about the anchor (a fighter turned away, or mid-spin); its rims swap sides
  if (o.flip) { g.setTransform(-1, 0, 0, 1, M.e + (Math.round(x) - st.ox) * k, 0); X = 0; } else g.setTransform(1, 0, 0, 1, 0, 0);
  // (plan 17) roll: the whole sprite turned (radians, in its facing's frame: negative tips the head back) about a point
  // piv art pixels above its feet: the archer's backflip
  if (o.roll) {
    const pv = o.piv || 20, s1 = o.flip ? -1 : 1, c = Math.cos(o.roll), sn = Math.sin(o.roll);
    g.setTransform(s1 * c, sn, -s1 * sn, c, M.e + Math.round(x) * k, M.f + (Math.round(y) - pv) * k);
    X = st.ox * k; Y = (st.oy + pv) * k;
  }
  const rL = o.flip ? o.rimR : o.rimL, rR = o.flip ? o.rimL : o.rimR;
  g.imageSmoothingEnabled = false;
  g.globalAlpha = a;
  // (plan 79) breath: above the waist (o.cut art pixels over the feet) it sinks this many art pixels, over the rows just below (js/breath.js)
  const n = o.breath ? Math.max(1, Math.round(o.breath / (st.sc || 1))) : 0, c = n ? Math.round((-st.oy - o.cut) / (st.sc || 1)) : 0, two = n && c > 2 && c + n < h - 2;
  const put = sx => { if (!two) g.drawImage(st.c, sx, 0, w, h, X, Y, w * kp, h * kp); else { g.drawImage(st.c, sx, c + n, w, h - c - n, X, Y + (c + n) * kp, w * kp, (h - c - n) * kp); g.drawImage(st.c, sx, 0, w, c, X, Y + n * kp, w * kp, c * kp); } };
  put(0);
  if (o.shade > 0.01) { g.globalAlpha = a * o.shade; put(w); }
  g.globalCompositeOperation = 'lighter';
  if (rL > 0.02) { g.globalAlpha = a * rL; put(w * 2); }
  if (rR > 0.02) { g.globalAlpha = a * rR; put(w * 3); }
  g.restore();
}

// The sprite's silhouette laid over the floor from its feet at art pixel (x, y): (sx, sy) is how far
// the shadow reaches sideways and toward the viewer per pixel of the sprite's height.
function sprShadow(g, st, x, y, sx, sy, alpha) {
  if (!st || !st.w || alpha <= 0.01) return;
  sx = Math.round(sx * 48) / 48; sy = Math.round(sy * 48) / 48;
  const M = g.getTransform(), k = M.a, sc = st.sc || 1, sw = st.w * sc, sh = st.h * sc, top = st.oy, low = st.oy + sh, ox = st.shFlip ? -st.ox - sw : st.ox;          // (shFlip: a mirrored sprite that's all on one side has its shadow on that side too)
  const x0 = Math.floor(ox - Math.max(sx * top, sx * low)) - 1, x1 = Math.ceil(ox + sw - Math.min(sx * top, sx * low)) + 1;
  const y0 = Math.floor(Math.min(-sy * top, -sy * low)) - 1, y1 = Math.ceil(Math.max(-sy * top, -sy * low)) + 1, w = x1 - x0, h = y1 - y0;
  const key = `${st.drawn},${sx},${sy}`, c = st.cast = st.cast || document.createElement('canvas');
  if (st.castKey !== key) {
    st.castKey = key;
    if (c.width < w || c.height < h) { c.width = Math.max(c.width, w + 16); c.height = Math.max(c.height, h + 8); }
    const q = c.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height);
    q.imageSmoothingEnabled = false;
    q.setTransform(1, 0, -sx, -sy, -x0, -y0); if (st.shFlip) q.scale(-1, 1);
    q.drawImage(st.c, st.w, 0, st.w, st.h, st.ox, st.oy, sw, sh);
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  g.globalAlpha = alpha;
  g.drawImage(c, 0, 0, w, h, M.e + (Math.round(x) + x0) * k, M.f + (Math.round(y) + y0) * k, w * k, h * k);
  g.restore();
}
