'use strict';
// (v0.56.0) The street on the light engine (js/fieldlight.js). The user, of the backgrounds: they "feel very flat",
// "the buildings look careless", "give everything its own light and redesign them so every set piece has care put
// into it". The fields came first; this is the town.
//
// It replaces Street.build (js/street.js) and keeps everything the rest of the game reads from it: the three layers
// and their sizes, the terraces and their steps, every door where it was, the buildings that stand forward, the
// well (and the parts of it that hide the hero), and the lamps, smokes and coals the street lights and draws live.
//
// Light: the Yard's sunset. The sun sits low on the sea behind the street, so every edge toward it is rimmed, the
// tops of things take the sky, and the house fronts face away from it: each lamp, lit door and window warms its own
// patch of wall and street. Shadows fall toward the camera; the gaps between the houses (and the two arches) let the
// sun through onto the paving. A place with no keeper stays dark: shutters closed, lantern out, no light of its own.
//
// Painting coordinates: x along the street, y on the screen (a layer's row less its margin). A height from
// js/street.js goes through Y(v) = v + DY - LIFT, LIFT being its building's terrace less how far forward it stands.

const flsN = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const flsMix = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)).map(Math.round));
// smooth value noise (0..1)
function flsNoise(x, y, s = 1) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, e = t => t * t * (3 - 2 * t);
  const a = hash2(xi, yi, 2301 + s), b = hash2(xi + 1, yi, 2301 + s), c = hash2(xi, yi + 1, 2301 + s), d = hash2(xi + 1, yi + 1, 2301 + s);
  return (a + (b - a) * e(fx)) * (1 - e(fy)) + (c + (d - c) * e(fx)) * e(fy);
}

// ---------------------------------------------------------------- the canvas and the wide versions of the engine's sweeps

// A layer to paint on: FL's canvas ({ put, M, W, H, P }), as wide as the layer; x0..x1 the x it covers
function flsLayer(w, h, M) {
  const img = new ImageData(w, h), P = new Uint32Array(img.data.buffer);
  const put = (x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < w && y < h) P[y * w + x] = c; };
  const fill = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) put(x + i, y + j, c); };
  const done = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(img, 0, 0); return cv; };
  return { M, W: w, H: h, P, put, fill, done, x0: -M, x1: w - M };
}
const flsIdx = (x, y) => { const c = FL.c, X = Math.round(x) + c.M, Y = Math.round(y) + c.M; return X >= 0 && Y >= 0 && X < c.W && Y < c.H ? Y * c.W + X : -1; };
// leaves a pixel empty (the far layer shows through it)
function flsClear(x, y) { const i = flsIdx(x, y); if (i >= 0) { FL.c.P[i] = 0; FL.om[i] = 0; } }
// only the lights near x0..x1 (painting is quicker, and nothing changes: the rest are out of reach)
let flsAll = [];
function flsZone(x0, x1) { FL.L.pts = flsAll.filter(p => p.x + p.r >= x0 && p.x - p.r <= x1); }

function flsSky(stops, y0, y1, glow) {
  const c = FL.c, at = t => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return flsMix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return PK(stops[stops.length - 1][1]); };
  const N = 22, B = []; for (let i = 0; i < N; i++) B.push(at(i / (N - 1)));
  for (let y = y0; y < y1; y++) for (let x = c.x0; x < c.x1; x++) c.put(x, y, B[clamp(Math.floor(clamp((y - y0) / (y1 - y0), 0, 1) * (N - 1) + bayer(x, y) * 0.9), 0, N - 1)]);
  if (glow) for (let y = y0; y < y1; y++) for (let x = c.x0; x < c.x1; x++) {
    const d = Math.hypot((x - glow.x) / glow.rx, (y - glow.y) / glow.ry); if (d > 1) continue;
    if (bayer(x, y) < Math.pow(1 - d, 1.6) * glow.a) c.put(x, y, PK(d < glow.core ? glow.c2 : glow.c1));
  }
}
// flMountains across the whole layer
function flsMountains(crest, yEnd, R, o = {}) {
  const s = o.seed || 1, c = FL.c;
  for (let x = c.x0; x < c.x1; x++) {
    const y0 = Math.round(crest(x)); if (y0 >= yEnd) continue;
    for (let y = y0; y < yEnd; y++) {
      const dy = y - y0, g = Math.sin((x + dy * (0.6 + 0.4 * Math.sin(x * 0.013 + s))) * (0.09 + 0.03 * Math.sin(x * 0.007 + s * 2)) + s) + 0.5 * Math.sin((x - dy * 0.8) * 0.21 + s * 3);
      const slope = (crest(x + 2) - crest(x - 2)) / 4;
      FL.px(x, y, R, flsN([clamp(-slope * 1.4, -1, 1) * Math.max(0, 1 - dy / 30) + g * 0.55, 0.45 - dy / 120, 0.7]), { depth: o.depth });
    }
    if (o.rim && hash2(x >> 1, s, 765) < o.rim) c.put(x, y0, PK(o.rimCol || '#ffe0c0'));
  }
}
function flsMist(y0, y1, hex, dens) {
  const c = FL.c, col = PK(hex);
  for (let y = y0; y < y1; y++) for (let x = c.x0; x < c.x1; x++) if (bayer(x, y) < Math.sin(Math.PI * (y - y0) / (y1 - y0)) * dens * (0.7 + 0.3 * Math.sin(x * 0.02 + y * 0.3))) c.put(x, y, col);
}
// flRim across the whole layer, from a direction (screen x, y: the sun is up and to the right)
function flsRim(dir, col, a, y0, y1) {
  const c = FL.c, out = new Uint32Array(c.P), l = Math.hypot(dir[0], dir[1]), dx = Math.round(dir[0] / l * 1.5), dy = Math.round(dir[1] / l * 1.5);
  for (let y = y0; y < y1; y++) for (let x = c.x0; x < c.x1; x++) {
    const i = (y + c.M) * c.W + x + c.M; if (!FL.om[i]) continue;
    const X = x + dx + c.M, Y = y + dy + c.M; if (X < 0 || Y < 0 || X >= c.W || Y >= c.H || FL.om[Y * c.W + X]) continue;
    const v = c.P[i];
    out[i] = packRGB(Math.round((v & 255) + (col[0] - (v & 255)) * a), Math.round((v >> 8 & 255) + (col[1] - (v >> 8 & 255)) * a), Math.round((v >> 16 & 255) + (col[2] - (v >> 16 & 255)) * a));
  }
  c.P.set(out);
}
// a shadow on the street from something standing at x0..x1 with its foot on row y: dragged toward the camera and a
// little left (the sun is behind and to the right), fading as it goes
function flsShadow(x0, x1, y, len, a = 1, vec = [-0.5, 1]) {
  const c = FL.c;
  for (let t = 0; t <= len; t += 0.5) {
    const k = 1 - t / len, yy = Math.round(y + vec[1] * t), w = (x1 - x0) * (0.92 + 0.08 * k), xs = x0 + vec[0] * t;
    for (let x = Math.floor(xs); x <= xs + w; x++) { const i = flsIdx(x, yy); if (i >= 0) FL.sh[i] = Math.max(FL.sh[i], a * (0.12 + 0.88 * Math.pow(k, 0.7))); }
  }
}
function flsShadowsApply(mask) {
  const c = FL.c, col = FL.L.shadowCol, A = FL.L.shadowA;
  for (let i = 0; i < mask.length; i++) if (mask[i] && FL.sh[i] > 0.01) fieldShade(c, i % c.W - c.M, Math.floor(i / c.W) - c.M, FL.sh[i] * A, col);
}
// each light's colour laid into the street below it
function flsPools(mask) {
  const c = FL.c;
  for (const p of flsAll) {
    if (p.pool === false) continue;
    const rx = p.r * 0.75, ry = p.r * 0.2;
    for (let y = Math.floor(p.fy - ry); y <= p.fy + ry; y++) for (let x = Math.floor(p.x - rx); x <= p.x + rx; x++) {
      const i = flsIdx(x, y), d = Math.hypot((x - p.x) / rx, (y - p.fy) / ry); if (i < 0 || !mask[i] || d >= 1) continue;
      fieldShade(c, x, y, 0.2 * p.k * Math.pow(1 - d, 1.5), p.col);
    }
  }
}
// the dark where something stands on the street
function flsContact(cx, y, w, a = 0.55) { for (let i = -Math.ceil(w / 2) - 1; i <= Math.ceil(w / 2) + 1; i++) { fieldShade(FL.c, cx + i, y, a, [24, 14, 30]); fieldShade(FL.c, cx + i, y + 1, a * 0.5, [24, 14, 30]); } }

// the street's flagstones: where each row starts (in depth along the street), and where each slab of a row starts
const FLS_ROWS = []; for (let v = 0, i = 0; v < 400; i++) { FLS_ROWS.push(v); v += 8 + Math.floor(hash2(i, 3, 2601) * 8); } FLS_ROWS.push(1e9);
function flsRowAt(v) { let i = 0; while (FLS_ROWS[i + 1] <= v) i++; return i; }
const FLS_COLS = [];
function flsColAt(row, x) {
  let C = FLS_COLS[row];
  if (!C) { C = FLS_COLS[row] = []; for (let x0 = -40 - Math.floor(hash2(row, 1, 2603) * 30), i = 0; x0 < 1700; i++) { const w = 14 + Math.floor(hash2(i, row, 2605) * 28); C.push([x0, i, w]); x0 += w; } }
  let lo = 0, hi = C.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (C[mid][0] <= x) lo = mid; else hi = mid - 1; }
  return C[lo];
}

// ---------------------------------------------------------------- set pieces

// one cut stone, bevelled toward its own edges
function flsStone(x0, y0, w, h, R, o = {}) {
  const b0 = o.bias ?? (hash2(x0, y0, 2341) - 0.5) * 1.1;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const ry = y - y0, rx = x - x0, bt = ry < 1 ? 0.75 : ry >= h - 1 ? -0.55 : 0, bl = rx < 1 ? -0.6 : rx >= w - 1 ? 0.6 : 0;
    FL.px(x, y, R, flsN([bl + (hash2(x >> 2, y >> 2, 2343) - 0.5) * 0.2, bt, 1]), { bias: b0 + (hash2(x, y, 2345) < 0.06 ? -0.8 : 0), ao: o.ao || 0, depth: o.depth });
  }
}
// a squared timber, bevelled, with grain
function flsBeam(x0, y0, w, h, R, o = {}) {
  const vert = h > w, s = o.seed || (x0 * 7 + y0);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const a = vert ? (w > 1 ? (x - x0) / (w - 1) * 2 - 1 : 0) : (h > 1 ? (y - y0) / (h - 1) * 2 - 1 : 0);
    const along = vert ? y : x, across = vert ? x - x0 : y - y0;
    const grain = Math.sin(along * 0.21 + across * 2.1 + hash2(across, s, 2311) * 5) * 0.3 + (hash2(across, Math.floor(along / 6), 2313 + s) - 0.5) * 0.5;
    FL.px(x, y, R, vert ? flsN([a * 0.7, 0, 1]) : flsN([0, -a * 0.75, 1]), { bias: grain + (o.bias || 0), ao: o.aoAt ? o.aoAt(x, y) : 0, depth: o.depth });
  }
}
// a diagonal brace, th thick
function flsBrace(x0, y0, x1, y1, R, th = 3) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) for (let k = 0; k < th; k++) {
    const a = k / (th - 1) * 2 - 1;
    FL.px(Math.round(lerp(x0, x1, i / n)) + k, Math.round(lerp(y0, y1, i / n)), R, flsN([a * 0.7, 0, 1]), { bias: (hash2(i >> 2, k, 2351) - 0.5) * 0.6 });
  }
}
// upright boards: each with a bevel, a gap at its side, grain; o.nails: rows with a nail head on every board
function flsBoards(x0, y0, w, h, R, o = {}) {
  const bw = o.bw || 5, s = o.seed || 1;
  for (let x = x0; x < x0 + w; x++) {
    const bi = Math.floor((x - x0) / bw), bx = (x - x0) % bw, tilt = (hash2(bi, s, 2321) - 0.5) * 0.3, b0 = (hash2(bi, s, 2323) - 0.5) * 1.1 + (o.bias || 0);
    for (let y = y0; y < y0 + h; y++) {
      if (o.skip && o.skip(x, y)) continue;
      if (bx === bw - 1) { FL.px(x, y, R, [0, 0, 1], { bias: -2.6, ao: 0.4, depth: o.depth }); continue; }
      const grain = Math.sin(y * 0.33 + bi * 1.7 + Math.sin(y * 0.05 + bi) * 2) * 0.3 + (hash2(bx, Math.floor(y / 5) + bi * 31, 2325) - 0.5) * 0.4;
      const foot = o.weather ? Math.max(0, (y - (y0 + h - 8)) / 8) * 0.8 : 0, knot = hash2(bi, Math.floor(y / 9), 2327 + s) < 0.04 && bx === 2;
      FL.px(x, y, R, flsN([bx === 0 ? -0.55 : bx === bw - 2 ? 0.45 : tilt, 0, 1]), { bias: b0 + grain - foot - (knot ? 1.4 : 0), ao: o.aoAt ? o.aoAt(x, y) : 0, depth: o.depth });
    }
    if (o.nails) for (const ny of o.nails) if (bx === 1) FL.px(x, ny, MAT.iron, [0.3, 0.6, 0.8], { bias: 1 });
  }
}
// plaster: a softly uneven face, in shade under its eave, stained where the roof drips, damp at its foot
function flsPlaster(x0, y0, w, h, R, o = {}) {
  const s = o.seed || 1, eave = o.eave ?? 6;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const j = y - y0, nx = (flsNoise(x * 0.22, y * 0.22, s) - 0.5) * 0.55, ny = (flsNoise(x * 0.22 + 9, y * 0.22, s + 1) - 0.5) * 0.45;
    let ao = (j < eave ? (1 - j / eave) * 0.75 : 0) + (j > h - 6 ? (j - (h - 6)) / 6 * 0.25 : 0), bias = (hash2(x, y, 2333 + s) < 0.05 ? -0.5 : 0);
    if (hash2(x >> 1, s, 2335) < 0.07 && j < 4 + hash2(x >> 1, 1, 2337 + s) * 18) bias -= 0.7;          // a stain run down from the roof
    FL.px(x, y, R, flsN([nx, ny, 1]), { ao: ao + (o.aoAt ? o.aoAt(x, y) : 0), bias: bias + (o.bias || 0) });
  }
  // where the plaster has fallen: the stone under it, with a broken lip of plaster round the hole
  if (o.patch) { const [px, py, rx, ry] = o.patch;
    for (let y = py - ry; y <= py + ry; y++) for (let x = px - rx; x <= px + rx; x++) {
      const d = Math.hypot((x - px) / rx, (y - py) / ry) + (hash2(x >> 1, y >> 1, 2339) - 0.5) * 0.35; if (d > 1) continue;
      if (d > 0.82) { FL.px(x, y, R, flsN([(x - px) / rx * 0.6, -(y - py) / ry * 0.6, 1]), { bias: 0.6 }); continue; }
      const row = Math.floor((y - py + 40) / 3), joint = (y - py + 40) % 3 === 0 || (x + row * 3) % 6 === 0;
      FL.px(x, y, o.patchR, [0, joint ? 0 : 0.4, 1], { bias: joint ? -2 : (hash2(x >> 1, row, 2340) - 0.5), ao: 0.3 });
    } }
}
// A roof seen from the street: courses of tiles (o.kind clay: round barrel tiles; slate: flat stones; shingle: wood),
// each course lit on its face with a shadow under the lip of the one above; the hips at its ends, a ridge, the eave.
// x0..x0+w at the eave (row y), h tall; it narrows by o.inset a row toward the ridge
function flsRoof(x0, y, w, h, R, o = {}) {
  const kind = o.kind || 'clay', rh = kind === 'shingle' ? 3 : 4, inset = o.inset ?? 0.5, s = o.seed || 1, tw0 = kind === 'clay' ? 5 : 6;
  for (let j = 0; j < h; j++) {
    const yy = y - 1 - j, ins = Math.round(j * inset), a = x0 + ins, b = x0 + w - ins, course = Math.floor(j / rh), rj = j % rh, off = (course % 2) * (tw0 >> 1) + Math.floor(hash2(course, s, 2361) * 3);
    for (let x = a; x < b; x++) {
      const hipL = x - a < 3, hipR = b - 1 - x < 3;
      let tw = tw0; if (kind === 'shingle') tw = 3 + Math.floor(hash2(Math.floor((x + off) / 4), course, 2363 + s) * 3);
      const ti = Math.floor((x - x0 + off) / tw), u = ((x - x0 + off) % tw) / (tw - 1) * 2 - 1, tb = (hash2(ti, course, 2365 + s) - 0.5) * (kind === 'slate' ? 1.2 : 0.9);
      let n, bias = tb, ao = 0, RR = R;
      if (hipL || hipR) { n = flsN([hipL ? -0.7 : 0.75, 0.55, 0.45]); bias = (x === a || x === b - 1) ? 1.1 : tb * 0.5; if (rj === rh - 1) ao = 0.25; }
      else if (rj === 0) { n = flsN([kind === 'clay' ? u * 0.5 : 0, -0.15, 1]); bias += 0.3; }          // the lip, facing us
      else if (rj === rh - 1) { n = flsN([0, 0.5, 0.8]); ao = 0.55; }                                // under the lip above
      else { n = flsN([kind === 'clay' ? u * 0.75 : (hash2(ti, course, 2367) - 0.5) * 0.3, 0.75, 0.6]); if (kind !== 'clay' && (x - x0 + off) % tw === tw - 1) { bias -= 1.6; ao = 0.3; } }
      if (kind === 'clay' && Math.abs(u) > 0.95 && !hipL && !hipR) ao += 0.35;
      if (o.moss && rj && !hipL && !hipR && flsNoise(x * 0.15, j * 0.3, s) > 0.7 && hash2(x, j, 2369) < 0.6) RR = MAT.moss;
      FL.px(x, yy, RR, n, { bias, ao, depth: o.depth });
    }
  }
  // the ridge: capping tiles along the top
  const top = y - h, ins = Math.round((h - 1) * inset);
  for (let x = x0 + ins - 1; x <= x0 + w - ins; x++) { FL.px(x, top - 1, R, [0, 1, 0.45], { bias: 1.2, depth: o.depth }); FL.px(x, top, R, [0, 0.3, 1], { bias: (x & 3) === 0 ? -1.2 : 0.2, depth: o.depth }); }
  // the eave: a fascia board with its lit edge, and the deep shade under it
  for (let x = x0 - 1; x <= x0 + w; x++) { FL.px(x, y, o.fascia || MAT.wood, [0, 0.8, 0.6], { bias: 0.4 }); FL.px(x, y + 1, o.fascia || MAT.wood, [0, -0.3, 1], { bias: -0.6 }); }
}
// An opening with a round or a flat head: a function, true inside it
const flsOpening = (cx, base, w, h, flat) => (x, y) => {
  if (x < cx - w / 2 || x >= cx + w / 2 || y >= base || y < base - h) return false;
  if (flat) return true;
  const r = w / 2, cy = base - h + r;
  return y + 0.5 >= cy || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r;
};
// The warm inside of a lit doorway: brightest low in the middle, where the fire or the lamp is
const FLS_GLOW = ['#f6dca0', '#f0c078', '#e09a4c', '#b86c34', '#7c4428', '#4a2a22', '#2c1c1e'];
// A doorway. o: state 'lit' | 'shut' | 'through'; flat (a flat head); fw (the surround's width); frame 'stone' |
// 'timber'; R (the surround's stone or wood); inside(x, y) (a colour over the glow, or 0); through(x, y) (paints what
// is seen through it itself: return true to leave the pixel empty); dark (how far the glow is dimmed); step
function flsDoor(cx, base, w, h, o = {}) {
  const fw = o.fw ?? 3, inn = flsOpening(cx, base, w, h, o.flat), out = flsOpening(cx, base, w + fw * 2, h + fw, o.flat), r = w / 2, cyA = base - h + r, R = o.R;
  const nV = Math.max(7, Math.round(Math.PI * (r + fw / 2) / 5)) | 1;
  for (let y = base - h - fw; y < base; y++) for (let x = Math.floor(cx - w / 2 - fw); x < cx + w / 2 + fw; x++) {
    if (inn(x, y)) {
      if (o.state === 'through') { if (o.through(x, y)) flsClear(x, y); continue; }
      if (o.state === 'lit') {
        const ins = o.inside && o.inside(x, y);
        if (ins) { FL.px(x, y, R, [0, 0, 1], { emit: ins }); continue; }
        const d = Math.hypot((x + 0.5 - cx) / (w * 0.6), (base - y) / (h * 0.95));
        let k = clamp(Math.floor(d * 6.4 + bayer(x, y) * 0.9 - 0.3) + (o.dark || 0), 0, 6);
        if (!inn(x - 2, y) && !inn(x - 1, y - 2)) k = Math.max(0, k - 1);          // the left reveal takes the light inside
        else if (!inn(x + 2, y)) k = Math.min(6, k + 1);
        FL.px(x, y, R, [0, 0, 1], { emit: FLS_GLOW[k] });
        continue;
      }
      // shut: upright planks, two iron straps, studs; a dark line where it meets the frame
      const pi = Math.floor((x - cx + 64) / 4), px = (x - cx + 64) % 4, edge = !inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1);
      const b1 = base - Math.round(h * 0.28), b2 = base - Math.round(h * 0.68);
      if (edge || (w >= 30 && (x === cx || x === cx - 1))) { FL.px(x, y, MAT.wood, [0, 0, 1], { bias: -3, ao: 0.6 }); continue; }
      if (y === b1 || y === b2 || y === b1 + 1 || y === b2 + 1) { FL.px(x, y, MAT.iron, [0, y === b1 || y === b2 ? 0.7 : -0.4, 0.8], { bias: (x & 3) === 1 && (y === b1 || y === b2) ? 1.4 : 0 }); continue; }
      FL.px(x, y, o.wood || MAT.wood, flsN([px === 0 ? -0.5 : px === 3 ? 0 : 0.1, 0, 1]), { bias: px === 3 ? -2 : (hash2(pi, cx, 2371) - 0.5) * 1 - 0.4, ao: 0.15 });
    } else if (out(x, y)) {
      if (o.frame === 'timber') {
        const l = !out(x - 1, y), t = !out(x, y - 1), rr = !out(x + 1, y);
        FL.px(x, y, R, flsN([l ? -0.6 : rr ? 0.6 : 0, t ? 0.7 : 0, 1]), { bias: (hash2(x, y >> 2, 2373) - 0.5) * 0.6 });
        continue;
      }
      // a stone surround: wedge stones round the head (a keystone at the top), blocks down the sides
      const round = !o.flat && y + 0.5 < cyA;
      if (round) {
        const a = Math.atan2(cyA - y - 0.5, x + 0.5 - cx), f = a / (Math.PI / nV), seg = Math.floor(f), rad = (Math.hypot(x + 0.5 - cx, y + 0.5 - cyA) - r) / fw;
        if (f - seg < 0.12 && seg > 0) { FL.px(x, y, R, [0, 0, 1], { bias: -2.2, ao: 0.5 }); continue; }
        const k = rad < 0.3 ? -0.55 : rad > 0.72 ? 0.55 : 0;
        FL.px(x, y, R, flsN([Math.cos(a) * k, Math.sin(a) * k, 1]), { bias: (seg === (nV >> 1) ? 0.8 : 0) + (hash2(seg, cx, 2375) - 0.5) * 0.8 });
      } else {
        const left = x < cx, seg = Math.floor((base - y) / 7), jy = (base - y) % 7 === 0, wide = seg % 2 === 0;
        const ox = left ? cx - w / 2 - x : x - (cx + w / 2 - 1);          // 1 at the opening's side .. fw at the outside
        if (jy || (!wide && ox > fw - 1 && false)) { FL.px(x, y, R, [0, 0, 1], { bias: -2, ao: 0.5 }); continue; }
        const e = ox <= 1 ? (left ? 0.5 : -0.5) : ox >= fw ? (left ? -0.55 : 0.55) : 0;
        FL.px(x, y, R, flsN([e, (base - y) % 7 === 6 ? 0.6 : 0, 1]), { bias: (hash2(seg, x < cx ? 1 : 2, 2377 + cx) - 0.5) * 0.9 });
      }
    }
  }
  if (o.state === 'shut') { const rx = w >= 30 ? cx + 3 : cx + Math.round(w / 4), ry = base - Math.round(h * 0.47); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if ((i !== 1 || j === 0 || j === 3) && !(i === 1 && j === 3)) FL.px(rx - 1 + i, ry + j, MAT.iron, flsN([i - 1, j === 0 ? 0.8 : 0, 1]), { bias: 0.8 }); }
  if (o.step !== false) flBox(Math.floor(cx - w / 2 - fw - 3), base + 2, w + fw * 2 + 6, 2, o.stepR || R, { topH: 2 });
  return inn;
}
// A window: glass (lit: warm, the room's light behind leaded panes; dark: holding the evening sky; shut: shutters),
// a bevelled surround that follows its shape, a sill. o: R (the surround), shape(i, j), panes, curtain, box (a flower box)
function flsWindow(x, y, w, h, state, o = {}) {
  const shape = o.shape || (() => true), inn = (xx, yy) => xx >= x && xx < x + w && yy >= y && yy < y + h && shape(xx - x, yy - y);
  const cx = x + w / 2, cy = y + h / 2, mul = w >= 8 ? Math.floor(w / 2) : -1, tr = Math.round(h * 0.42);
  for (let yy = y - 3; yy < y + h + 1; yy++) for (let xx = x - 2; xx < x + w + 2; xx++) {
    const i = xx - x, j = yy - y;
    if (inn(xx, yy)) {
      if (state === 'shut') {
        const leaf = i < w / 2 ? 0 : 1, bx = (leaf ? i - Math.ceil(w / 2) : i) % 3, mid = i === Math.floor(w / 2) - (w % 2 ? 0 : 1) + leaf * 0;
        const zb = Math.abs(j - (h - 2) + (leaf ? w - 1 - i : i) * (h - 4) / Math.max(1, w / 2 - 1)) < 1.1 && j > 1 && j < h - 2;
        if (i === Math.floor(w / 2) || (w % 2 === 0 && i === w / 2 - 1 && false)) { FL.px(xx, yy, MAT.wood, [0, 0, 1], { bias: -3 }); continue; }
        if (j === 2 || j === h - 3) { FL.px(xx, yy, MAT.iron, [0, 0.6, 0.8], { bias: (i === 0 || i === w - 1) ? 1 : 0 }); continue; }
        FL.px(xx, yy, o.wood || MAT.wood, flsN([bx === 0 ? -0.5 : 0.2, zb ? 0.6 : 0, 1]), { bias: (zb ? 0.8 : 0) + (bx === 2 ? -1.6 : 0) + (hash2(i, leaf, 2381 + x) - 0.5) * 0.6 });
        continue;
      }
      const bar = i === mul || j === tr || (o.panes && (i % 4 === 0 || j % 5 === 0) && i > 0 && j > 0);
      if (state === 'lit') {
        if (bar) { FL.px(xx, yy, MAT.wood, [0, 0, 1], { emit: '#5a2c1c' }); continue; }
        if (o.curtain && (i < 2 || i >= w - 2)) { FL.px(xx, yy, MAT.wood, [0, 0, 1], { emit: j < 2 ? '#5a1c22' : (i === 1 || i === w - 2) ? '#a8483a' : '#7a2a2c' }); continue; }
        const d = Math.hypot((i + 0.5 - w / 2) / w, (j - h * 0.66) / h);
        FL.px(xx, yy, MAT.wood, [0, 0, 1], { emit: ['#fff4d0', '#f8d890', '#f0b860', '#d88a40', '#a85a2c'][clamp(Math.floor(d * 5.2 + bayer(xx, yy) * 0.8), 0, 4)] });
        continue;
      }
      if (bar) { FL.px(xx, yy, o.wood || MAT.wood, [0, 0, 1], { bias: -0.6 }); continue; }
      // dark glass: the sky in it, lighter at the top, a sheen across
      const t = j / h, sheen = ((i + j * 0.7 + x) % (w + 7)) < 2;
      FL.px(xx, yy, MAT.wood, [0, 0, 1], { emit: sheen && t < 0.7 ? '#6a76aa' : t < 0.3 ? '#3e4a7c' : t < 0.65 ? '#2a3058' : '#1a1c36' });
      continue;
    }
    // the surround: any pixel within two of the glass, its face turned away from the opening
    let near = false; for (let q = -2; q <= 2 && !near; q++) for (let p = -2; p <= 2; p++) if (inn(xx + p, yy + q)) { near = true; break; }
    if (!near) continue;
    const ox = xx + 0.5 - cx, oy = yy + 0.5 - cy, l = Math.hypot(ox / w, oy / h) || 1, f = [-1, 1].some(p => inn(xx + p, yy) || inn(xx, yy + p)) ? -0.45 : 0.55;
    FL.px(xx, yy, o.R || MAT.wood, flsN([ox / w / l * f, -oy / h / l * f, 1]), { bias: (hash2(xx >> 2, yy >> 2, 2383) - 0.5) * 0.6 });
  }
  // the sill
  flBox(x - 3, y + h + 3, w + 6, 2, o.sillR || o.R || MAT.wood, { topH: 2 });
  // a flower box under it: lit boards, leaves spilling over, flowers
  if (o.box) {
    flBox(x - 2, y + h + 6, w + 4, 4, MAT.wood, { topH: 0 });
    const cl = []; for (let i = 0; i < w + 2; i += 3) cl.push([x - 1 + i, y + h + 5 + hash2(i, x, 2385) * 1.5, 2.2]);
    flCrown(cl, o.leaf);
    for (let i = 0; i < w + 2; i++) if (hash2(i, x, 2387) < 0.42) { const fx = x - 1 + i, fy = y + h + 3 + Math.floor(hash2(i, x, 2389) * 3); FL.px(fx, fy, o.box[Math.floor(hash2(i, 1, 2391) * o.box.length)], [0, 0.6, 0.8], { bias: 0.8 }); }
  }
}
// an iron lantern: a little roofed cage, its glass lit (or dark and holding the sky). (x, y): the flame
function flsLantern(x, y, lit, o = {}) {
  for (let j = -9; j <= 6; j++) for (let i = -5; i <= 5; i++) {
    const roof = j < -5 && Math.abs(i) <= (j + 9) * 1.4, cap = j >= 5 && Math.abs(i) <= 3, cage = j >= -5 && j < 5 && Math.abs(i) <= 4;
    if (!roof && !cap && !cage) continue;
    if (roof || cap) { FL.px(x + i, y + j, MAT.iron, flsN([i * 0.15, roof ? 0.7 : -0.6, 0.6]), { depth: o.depth, bias: roof && j === -6 ? 1 : 0 }); continue; }
    const bar = Math.abs(i) === 4 || i === 0 || j === -5 || j === 4;
    if (bar) FL.px(x + i, y + j, MAT.iron, flsN([Math.sign(i) * 0.5, 0, 1]), { depth: o.depth });
    else if (lit) FL.px(x + i, y + j, MAT.iron, [0, 0, 1], { emit: Math.hypot(i, j * 0.8) < 2.2 ? '#fff4c8' : Math.abs(i) === 3 || j === 3 ? '#e89848' : '#f8b858' });
    else FL.px(x + i, y + j, o.glass, flsN([i * 0.15, -j * 0.1, 1]), { bias: (i + j + 9) % 6 === 0 ? 1.4 : -0.6 });
  }
  for (let j = -12; j < -9; j++) FL.px(x, y + j, MAT.iron, [0, 0, 1], { depth: o.depth });
}
// A board hung from an iron arm, its sign painted in gold (faded on a place with no keeper)
const FLS_ICON = {
  anvil: ['........', '########', '.######.', '...##...', '...##...', '..####..', '.######.'],
  crate: ['########', '#.#..#.#', '#..##..#', '#..##..#', '#.#..#.#', '########', '........'],
  swords: ['#......#', '.#....#.', '..#..#..', '...##...', '..#..#..', '##....##', '.#....#.'],
  book: ['........', '###..###', '#..##..#', '#..##..#', '#..##..#', '########', '........'],
  flame: ['...#....', '...##...', '..###.#.', '.####.#.', '.######.', '.######.', '..####..'],
  hide: ['#.####.#', '########', '.######.', '.######.', '.######.', '########', '#.#..#.#'],
  cup: ['########', '#.####.#', '#.####.#', '.######.', '...##...', '...##...', '.######.'],
};
function flsSign(x, y, icon, side, dull, R, paint) {
  for (let i = 0; i <= 14; i++) { FL.px(x + side * i, y, MAT.iron, [0, 0.8, 0.6]); }
  for (let i = 1; i <= 4; i++) FL.px(x + side * i, y + 5 - i, MAT.iron, [0, 0.3, 0.9]);
  FL.px(x + side * 15, y - 1, MAT.iron, [0, 0.8, 0.6], { bias: 1 });
  const bx = side > 0 ? x + 3 : x - 14;
  for (const cx of [bx + 1, bx + 10]) { FL.px(cx, y + 1, MAT.iron, [0, 0, 1], { bias: 0.6 }); FL.px(cx, y + 2, MAT.iron, [0, 0, 1], { bias: -0.6 }); }
  for (let j = 0; j < 11; j++) for (let i = 0; i < 12; i++) {
    const rim = i === 0 || i === 11 || j === 0 || j === 10;
    FL.px(bx + i, y + 3 + j, R, flsN([i === 0 ? -0.6 : i === 11 ? 0.6 : 0, j === 0 ? 0.8 : j === 10 ? -0.6 : 0, 1]), { bias: rim ? 0.5 : (hash2(i, j >> 1, 2393 + x) - 0.5) * 0.5 - 0.6 });
  }
  FLS_ICON[icon].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') FL.px(bx + 2 + i, y + 5 + j, dull ? paint : MAT.gold, [0.15, 0.45, 0.88], { bias: dull ? -0.4 : 1.2 }); }));
}
// A banner hung from a rod: cloth in soft folds, a swallowtail, a gold edge and the town's ember on it
function flsBanner(x, y, w, h, R, trim) {
  for (let i = -1; i <= w; i++) FL.px(x + i, y - 1, MAT.iron, [0, 0.8, 0.6], { bias: i === -1 || i === w ? 1 : 0 });
  const tail = h - 6;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (j > tail && Math.abs(i - (w - 1) / 2) < (j - tail)) continue;
    const fold = Math.sin(i / w * Math.PI * 2.6 + 0.4 + j * 0.02), edge = i === 0 || i === w - 1 || j === 1;
    const em = j >= 9 && j < 16 && i >= 2 && i < 10 && FLS_ICON.flame[j - 9][i - 2] === '#';
    FL.px(x + i, y + j, edge || em ? trim : R, flsN([fold * 0.65, j === 0 ? 0.6 : 0, 1]), { bias: fold * 0.4 + (em ? 0.8 : 0), ao: j > tail - 2 ? 0.15 : 0 });
  }
}
// a barrel: staves round, iron hoops, its lid seen from a little above
function flsBarrel(bx, base, h = 13, rw = 5) {
  const top = base - h;
  for (let y = top; y < base; y++) {
    const v = (y - top) / h, w = rw + Math.round(Math.sin(Math.PI * v) * 1.2);
    for (let x = -w; x <= w; x++) {
      const u = x / (w + 0.6), hoop = y === top + 2 || y === base - 3 || y === top + Math.round(h / 2);
      FL.px(bx + x, y, hoop ? MAT.iron : MAT.wood, [u, 0, Math.sqrt(Math.max(0.1, 1 - u * u))], { bias: (x + 40) % 3 === 0 && !hoop ? -0.9 : 0, ao: base - y < 2 ? 0.4 : 0 });
    }
  }
  for (let x = -rw + 1; x <= rw - 1; x++) { FL.px(bx + x, top - 1, MAT.wood, [0, 1, 0.3], { bias: Math.abs(x) === rw - 1 ? 0.8 : -0.4 }); FL.px(bx + x, top - 2, MAT.wood, [0, 1, 0.3], { bias: 0.8 }); }
}
// a crate: lit top, slatted front with its brace, nails at the corners
function flsCrate(x0, base, w, h, R) {
  flBox(x0, base - h, w, h, R, { topH: 2 });
  for (let y = base - h; y < base; y++) for (let x = x0; x < x0 + w; x++) {
    const j = y - (base - h), i = x - x0, frame = i < 2 || i >= w - 2 || j < 2 || j >= h - 2;
    if (frame) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) FL.px(x, y, MAT.iron, [0, 0.5, 0.9], { bias: 1 }); else if (i === 1 || j === 1 || i === w - 2 || j === h - 2) FL.px(x, y, R, [0, 0, 1], { bias: -1.4 }); continue; }
    const diag = Math.abs((i - 2) / (w - 4) - (1 - (j - 2) / (h - 4))) * (w - 4) < 1.3;
    if (diag) { FL.px(x, y, R, flsN([0.3, 0.4, 1]), { bias: 0.9 }); continue; }
    if (j % 3 === 0) FL.px(x, y, R, [0, 0, 1], { bias: -1.8, ao: 0.3 });
  }
}
function flsSack(cx, base, R, s) {
  flRock(cx, base - 4.5, 5, 4.8, R, { lumps: 0.6, seed: s, flatBase: true, ao: 0.5 });
  for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) FL.px(cx + i + (j === 0 ? 1 : 0), base - 10 - j, R, flsN([i * 0.6, 0.5, 0.8]), { bias: j === 1 ? -1 : 0.4 });
}
// a picture of rows of letters, each letter a material; every row rounded like a turned thing (o.top: letters that
// face up)
function flsArt(rows, cx, base, map) {
  const x0 = Math.round(cx - rows[0].length / 2), y0 = base - rows.length;
  rows.forEach((row, j) => {
    const i0 = row.search(/[^.]/), i1 = row.length - 1 - [...row].reverse().join('').search(/[^.]/), mid = (i0 + i1) / 2, half = Math.max(1, (i1 - i0) / 2);
    [...row].forEach((ch, i) => {
      const m = map[ch]; if (!m) return;
      const u = clamp((i - mid) / (half + 0.5), -0.95, 0.95);
      FL.px(x0 + i, y0 + j, m.R, m.top ? [0, 1, 0.35] : flsN([u * 0.8, m.ny || 0, Math.sqrt(1 - u * u)]), { bias: m.bias || 0, ao: m.ao || 0 });
    });
  });
}
// a tree behind the wall: a round trunk and a crown of lit clumps
function flsTree(cx, cy, r, trunkTo, LEAF, o = {}) {
  for (let y = cy; y < trunkTo; y++) for (let x = -2; x <= 2; x++) FL.px(cx + x, y, MAT.bark, flsN([x / 2.6, 0, Math.sqrt(1 - (x / 2.6) ** 2)]), { depth: o.depth, bias: (hash2(x, y >> 1, 2401) - 0.5) * 0.8, ao: trunkTo - y < 3 ? 0.4 : 0 });
  for (const [dx, len] of [[-1, r * 0.6], [1, r * 0.7]]) for (let i = 0; i < len; i++) FL.px(cx + dx * i, cy + r * 0.25 - i * 0.7, MAT.bark, [dx * 0.4, 0.5, 0.8], { depth: o.depth });
  const cl = [[0, 0, r], [-r * 0.62, r * 0.28, r * 0.6], [r * 0.62, r * 0.22, r * 0.62], [-r * 0.28, -r * 0.5, r * 0.6], [r * 0.32, -r * 0.46, r * 0.55]];
  flCrown(cl.map(([x, y, rr]) => [cx + x, cy + y, rr * 0.85]), LEAF, { depth: o.depth });
}

// ---------------------------------------------------------------- the street, painted

const flsFlatBuild = Street.build;
Street.build = function () {
  if (typeof FL === 'undefined' || typeof fieldShade !== 'function' || typeof flCrown !== 'function') return flsFlatBuild.call(this);
  const t0 = performance.now();
  const S = STREET, M = S.M, DY = S.DY, H = AH + M * 2 + DY, B = S.B, lamps = this.lamps = [], smokes = this.smokes = [];
  const open = {}; for (const P of STREET_PLACES) open[P.id] = townOpen(P.id);
  open.tannery = !!open.arena;          // (plan 86) the Arena is in the old Tannery
  this.state = this.doors();
  let LIFT = 0;
  const Y = v => v + DY - LIFT, at = x => { LIFT = streetG(x) - streetF(x); };
  const gy = x => B + DY - streetG(x);          // the street's back edge at x, on the screen

  // ---- materials (each a hue-shifted ramp)
  matGet('moss', '#5a7a44', { light: '#f0f0b0' }); matGet('ivy', '#3e6a3a', { light: '#e0f0a0' });
  matGet('bark', '#4a3428'); matGet('wood', '#6a4a32'); matGet('iron', '#3a3a4a', { cold: true }); matGet('gold', '#c8963a', { light: '#fff4c0', glow: 0.5 });
  const m = (n, b, o) => matGet('st' + n, b, o);
  const WALL = m('Wall', '#9a8890', { light: '#ffe8c8' }), WALLD = m('WallD', '#6a5a6a'), WALL2 = m('Wall2', '#8a7a86', { light: '#ffe8c8' });
  const ARC = m('Arc', '#6a688c', { light: '#f4e8ff', shadow: '#1c1434' }), ARCL = m('ArcL', '#8c88a8', { light: '#fff0e0' });
  const SLATE = m('Slate', '#4a5080', { light: '#d8d0f0', shadow: '#181430' }), CLAY = m('Clay', '#a65a4a', { light: '#ffd8b0', shadow: '#3a1428' });
  const SHING = m('Shing', '#7a6050', { light: '#ffe0b8', shadow: '#24141c' });
  const BOARD = m('Board', '#7c5a40', { light: '#ffe0b0' }), BOARD2 = m('Board2', '#6a4a38', { light: '#ffd8a8' }), DOOR = m('Door', '#6e4632', { light: '#ffd8a8', shadow: '#24101c' });
  const TIMB = m('Timber', '#4a3434', { light: '#e8c0a0', shadow: '#1a0c18' }), ROPE = m('Rope', '#c8a470', { light: '#fff0c0' });
  const PLAST = m('Plaster', '#c8a68e', { light: '#fff0d8' }), PLAST2 = m('Plaster2', '#a88c86', { light: '#ffe8d8' });
  const RUBB = m('Rubble', '#8a7a80', { light: '#ffe4c8' }), BRICK = m('Brick', '#9a5a4a', { light: '#ffd0a8', shadow: '#2a1020' });
  const FORGE = m('Forge', '#5e5868', { light: '#ffd8b8', shadow: '#16101e' }), SOOT = m('Soot', '#3a3440', { shadow: '#100a14' });
  const GATE = m('Gate', '#a69cb2', { light: '#fff0dc' }), GATED = m('GateD', '#7a7088');
  const FLAG = [m('Flag1', '#8e7e8a', { light: '#ffe4c4' }), m('Flag2', '#83737f', { light: '#ffe4c4' }), m('Flag3', '#9a8a92', { light: '#ffe4c4' }), m('Flag4', '#88788a', { light: '#ffe0cc' })];
  const JOINT = m('Joint', '#4a3c4e'), TREAD = m('Tread', '#94848e', { light: '#ffe8d0' }), SETT = m('Sett', '#b4a6a6', { light: '#fff0dc' }), CURB = m('Curb', '#8c7c88', { light: '#ffe8d0' });
  const CLOTHR = m('ClothR', '#b84a44', { light: '#ffd8b0', shadow: '#3a0c20' }), CLOTHC = m('ClothC', '#d8c8a8', { light: '#fff8e8' }), CANVAS = m('Canvas', '#a89880', { light: '#fff4e0' });
  const DULLR = m('DullR', '#8a5450', { light: '#f0d8c0' }), DULLC = m('DullC', '#b4a890', { light: '#f8f0e0' });
  const TEAL = m('Teal', '#2a6478', { light: '#c8f0f0', shadow: '#0c1a2a' }), TRIM = m('Trim', '#c8a050', { light: '#fff4c0', glow: 0.5 }), PAINT = m('Paint', '#9a8a6c');
  const LEAF = m('Leaf', '#4a7048', { light: '#f0e8a0', shadow: '#142028' }), STRAW = m('Straw', '#c8a050', { light: '#fff0b0' }), SACK = m('Sack', '#b09a76', { light: '#fff4d8' });
  const GLASS = m('Glass', '#3a4470', { cold: true, glow: 0.6 }), HIDE = m('Hide', '#b08a6a', { light: '#fff0d8' }), WATER = m('Water', '#2e3e6e', { cold: true, glow: 0.7 });
  const GRASS = m('Grass', '#5a6e44', { light: '#f0e8a0' }), EARTH = m('Earth', '#8a6a5a', { light: '#ffe0b8' }), VELVET = m('Velvet', '#3a2a4a', { light: '#c8a8e0' });
  const FLOWERS = [m('FlowR', '#d84a50', { light: '#fff0d0' }), m('FlowY', '#e8b440', { light: '#fff8d0' }), m('FlowP', '#d070a8', { light: '#fff0f0' })];

  // ================================================================ far away: sky, sun, the wound, the coast, the sea
  // (painted as it is seen: y on the screen. The sun sits on the sea at Street.sun.)
  const FW = AW + Math.ceil((S.W - AW) * S.FAR), sun = { x: this.sun.x, y: this.sun.y + DY }, HZ = sun.y + 2;
  let c = flsLayer(FW + M * 2, H, M);
  FL.begin(c, {
    key: { dir: [0.05, 0.3, -0.6], col: [255, 200, 140], k: 1.0 }, sky: [110, 110, 170], ground: [130, 100, 100], amb: 0.95, tint: 0.5,
    haze: [200, 150, 160], glint: { x: sun.x, y: sun.y, w: 10, s: 0.6, k: 0.6 },
    points: [{ x: sun.x, y: sun.y, r: 260, col: [255, 180, 130], k: 0.5, z: -80 }],
  });
  flsAll = FL.L.pts;
  flsSky([[0, '#1c2a56'], [0.3, '#2f4a86'], [0.55, '#6a65a2'], [0.74, '#c07f84'], [0.9, '#eaa878'], [1, '#f2c088']], -M, HZ,
    { x: sun.x, y: sun.y, rx: 190, ry: 76, a: 0.55, core: 0.25, c1: '#f0b080', c2: '#ffe4b0' });
  for (let i = 0; i < 46; i++) { const x = Math.floor(hash2(i, 1, 2501) * FW), y = Math.floor(hash2(i, 2, 2501) * 50) - 6; c.put(x, y, PK(hash2(i, 3, 2501) < 0.3 ? '#e0e4ff' : '#8a94c8')); }
  const CLOUD = matGet('stCloud', '#9a7fa6', { light: '#ffc890', glow: 0.6, shadow: '#3a2a5a' });
  FL.with({ key: { dir: [0, -0.8, -0.3], col: [255, 190, 140], k: 1.25 }, sky: [70, 80, 140] }, () => {
    flClouds([[80, 44, 150, 9, 1], [270, 28, 110, 7, 2], [430, 70, 170, 10, 3], [180, 96, 130, 8, 4], [380, 122, 150, 8, 5], [30, 128, 90, 6, 6], [620, 104, 110, 7, 7], [720, 36, 130, 9, 8], [740, 136, 100, 7, 9], [600, 150, 120, 5, 10], [120, 160, 140, 5, 11]], CLOUD, { depth: 0.15 });
  });
  // the wound, high over the sea, where every way out of town leads
  fieldWound(c, 520, 52, 0.85);
  // the sun on the sea's edge
  for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d < 12.5 && sun.y + y < HZ) c.put(sun.x + x, sun.y + y, PK(d < 8 ? '#fff0c8' : '#f8d498')); }
  // the coast: headlands both ways, hazy, rimmed by the sun; an island far out
  const HEAD = matGet('stHead', '#5a4a6a', { light: '#ffc8a0' }), HEAD2 = matGet('stHead2', '#6e5a7a', { light: '#ffc8a8' });
  flsMountains(x => x < 220 ? HZ - 30 + Math.pow(x / 220, 2) * 28 + 4 * Math.sin(x * 0.08) - 6 * Math.sin(x * 0.023) : x > 560 ? HZ - 4 - Math.pow((x - 560) / 215, 1.1) * 34 + 3 * Math.sin(x * 0.1) - 5 * Math.sin(x * 0.031) : 999, HZ + 2, HEAD2, { depth: 0.55, rim: 0.4, rimCol: '#ffc8a0', seed: 11 });
  flsMountains(x => Math.abs(x - 300) < 40 ? HZ - 7 * Math.pow(1 - Math.abs(x - 300) / 40, 0.6) - 2 * Math.sin(x * 0.3) : 999, HZ + 1, HEAD2, { depth: 0.7, rim: 0.5, rimCol: '#ffd0a8', seed: 12 });
  flsMist(HZ - 14, HZ + 2, '#e8a890', 0.35);
  // the sea: from the horizon toward the cliff, darker as it comes; the sun's path laid on it, broken by swell
  const SEA = matGet('stSea', '#3a4a82', { light: '#ffd8b0', glow: 0.6 });
  for (let y = HZ; y < HZ + 34; y++) for (let x = c.x0; x < c.x1; x++) {
    const k = (y - HZ) / 34, swell = Math.sin(x * 0.12 + y * 1.7) * 0.5 + Math.sin(x * 0.05 - y * 0.9) * 0.5;
    FL.px(x, y, SEA, [swell * 0.25, 1, 0.3 + swell * 0.2], { flat: true, wet: 1, noMark: true, bias: -0.6 - k * 0.8, depth: 0.25 * (1 - k) });
  }
  c.fill(c.x0, HZ, c.x1 - c.x0, 1, PK('#f0b890'));
  // headlands come down to the water on the left, a cliff foot on the right
  flsMountains(x => x < 120 ? HZ + 4 - (120 - x) * 0.12 + 2 * Math.sin(x * 0.2) : 999, HZ + 34, HEAD, { depth: 0.3, rim: 0.3, rimCol: '#f0b898', seed: 13 });
  c.fill(c.x0, HZ + 34, c.x1 - c.x0, H - HZ - 34, PK('#2b2540'));
  this.far = c.done();

  // ================================================================ the street itself
  c = flsLayer(S.W + M * 2, H, M);
  // ---- every light in it, once: the lanterns, the lit doors and windows, the forge's fire
  const pts = [];
  const LAMP = [255, 188, 112], ROOM = [255, 172, 98];
  const pt = (x, y, o) => pts.push({ x, y, r: 80, col: LAMP, k: 0.95, z: 10, ...o });
  // (x, y as in js/street.js; ax: the building it hangs on)
  const lan = (x, y, ax, lit) => { if (!lit) return; at(ax); pt(x, Y(y + 4), { fy: gy(x) + 20 }); };
  lan(88, 178, 122, open.yard); lan(156, 178, 122, open.yard); lan(279, 182, 300, open.archive);
  lan(431, 176, 480, open.store); lan(529, 176, 480, open.store); lan(668, 186, 690, open.hearth);
  lan(864, 174, 905, open.forge); lan(946, 174, 905, open.forge); lan(1070, 180, 1085, open.tannery);
  lan(1262, 187, 1235, open.stall); lan(1382, 176, 1420, open.gate); lan(1458, 176, 1420, open.gate);
  lan(583, B - 59, 574, true); lan(1011, B - 59, 1002, true);
  const room = (x, y, ax, o) => { at(ax); pt(x, Y(y), { col: ROOM, z: 16, fy: gy(x) + 16, ...o }); };
  if (open.archive) { room(300, B - 22, 300, { r: 70, k: 0.8 }); room(267, 164, 300, { r: 40, k: 0.5, pool: false }); room(300, 134, 300, { r: 44, k: 0.5, pool: false }); }
  if (open.store) room(480, B - 24, 480, { r: 104, k: 0.95 });
  if (open.hearth) { room(690, B - 20, 690, { r: 92, k: 1 }); for (const wx of [620, 648, 734, 762]) room(wx, 200, 690, { r: 46, k: 0.55, pool: false }); room(672, 150, 690, { r: 34, k: 0.45, pool: false }); room(690, 114, 690, { r: 30, k: 0.4, pool: false }); }
  if (open.forge) room(913, B - 18, 905, { r: 150, k: 1.25, col: [255, 130, 52], z: 20 });
  if (open.tannery) { room(1085, B - 20, 1085, { r: 70, k: 0.8 }); room(1046, 195, 1085, { r: 40, k: 0.5, pool: false }); room(1126, 195, 1085, { r: 40, k: 0.5, pool: false }); }
  FL.begin(c, {
    key: { dir: [0.5, 0.32, -0.5], col: [255, 196, 140], k: 1.05 },
    sky: [118, 112, 176], ground: [136, 104, 104], amb: 1.0, tint: 0.5,
    haze: [200, 150, 160], shadowCol: [34, 24, 58], shadowA: 0.55, glint: null, points: pts,
  });
  flsAll = FL.L.pts;
  const floor = new Uint8Array(c.W * c.H);
  // the lights' positions are fixed; their y for the floor is set (fy) so the pools lie in front of what they hang on

  // ---- behind everything: trees over the cliff wall, and the low wall along the cliff's edge
  for (const [tx, ty, tr, tt] of [[44, 126, 30, B - 60], [380, 160, 22, B - 18], [1312, 148, 30, B - 18], [1014, 170, 17, B - 18]]) { at(tx); LIFT = streetG(tx); flsZone(tx - 60, tx + 60); flsTree(tx, Y(ty), tr, Y(tt), LEAF, { depth: 0.12 }); }
  for (let x0 = c.x0; x0 < c.x1;) {
    const g0 = streetG(x0); let x1 = x0 + 1; while (x1 < c.x1 && streetG(x1) === g0) x1++;
    LIFT = g0; flsZone(x0, x1);
    flMasonry(x0, Y(B - 18), x1 - x0, 18, WALL2, { course: 6, len: 17, seed: 40 + g0, aoAt: (x, y) => y > Y(B) - 3 ? 0.4 : 0, moss: 0.08 });
    for (let x = x0; x < x1; x++) for (let j = 0; j < 4; j++) FL.px(x, Y(B - 22) + j, WALL, [0, j < 2 ? 0.9 : j === 2 ? 0.2 : -0.5, 0.6], { bias: (j === 0 ? 0.8 : 0) + ((x + 3) % 23 === 0 ? -2 : 0) + (hash2(x >> 3, 1, 2511) - 0.5) * 0.6 });
    // weeds along the top and down the face
    for (let x = x0; x < x1; x++) { const n = flsNoise(x * 0.12, g0, 3); if (n < 0.55) continue; const len = Math.round((n - 0.55) * 30 * hash2(x, 4, 2513)); for (let j = 0; j < len; j++) FL.px(x + (j > 2 ? Math.round(Math.sin(j * 0.6 + x) * 0.6) : 0), Y(B - 22) + j - 1, j < 2 ? GRASS : MAT.ivy, [0.3, 0.5, 0.8], { bias: j === 0 ? 1 : -0.3 }); }
    x0 = x1;
  }
  LIFT = 0;

  const W = STREET_WELL, wellY = S.Y + W.d + DY - streetG(W.x);
  // ---- the shadows that will lie on the street (laid down before the paving is painted)
  const SH = (x0, x1, ax, len, a) => { at(ax); flsShadow(x0, x1, Y(B), len, a); };
  const sh0 = (x0, x1, fy, len, a) => flsShadow(x0, x1, fy, len, a);
  SH(-M, 99, 122, 30, 0.85); SH(145, 245, 122, 30, 0.85);                      // the town wall; the arch lets the sun through
  SH(245, 355, 300, 38, 0.9); SH(399, 561, 480, 32, 0.85); SH(595, 785, 690, 34, 0.9);
  SH(825, 985, 905, 30, 0.9); SH(1020, 1150, 1085, 28, 0.85); SH(1345, 1395, 1420, 40, 0.9); SH(1445, S.W + M, 1420, 36, 0.9);
  SH(1200, 1270, 1235, 18, 0.6);                                                  // under the stall's awning
  for (let x0 = c.x0; x0 < c.x1; x0 += 40) { LIFT = streetG(x0 + 20); sh0(x0, x0 + 40, gy(x0 + 20), 7, 0.5); }   // the low wall
  for (const [x, ax] of [[574, 574], [1002, 1002]]) { at(ax); sh0(x, x + 2, Y(B) + 5, 40, 0.7); }
  for (const [tx, tr] of [[380, 22], [1312, 30], [1014, 17]]) { LIFT = streetG(tx); sh0(tx - tr, tx + tr, gy(tx), 12, 0.35); }
  // what stands on the street: the dummy, barrels, crates, the bench, the pots, the anvil, the trough, the frames
  const PS = (x0, x1, ax, yb, len, a) => { at(ax); flsShadow(x0, x1, Y(yb), len, a); };
  PS(24, 36, 122, B + 8, 18, 0.6); PS(206, 218, 122, B + 4, 14, 0.6); PS(529, 555, 480, B + 9, 14, 0.6); PS(412, 436, 480, B + 9, 12, 0.55); PS(517, 527, 480, B + 8, 8, 0.5);
  PS(608, 634, 690, B + 10, 8, 0.5); PS(664, 672, 690, B + 6, 8, 0.4); PS(708, 716, 690, B + 6, 8, 0.4);
  PS(840, 860, 905, B + 9, 12, 0.6); PS(948, 974, 905, B + 9, 10, 0.5); PS(1171, 1193, 1085, B + 1, 14, 0.45); PS(1156, 1178, 1085, B + 9, 16, 0.45);
  PS(1502, 1528, 1508, B + 8, 14, 0.6);
  LIFT = streetG(W.x); flsShadow(W.x - 22, W.x + 24, wellY - 2, 14, 0.7);

  // ---- the street: flagstones in light perspective (rows grow toward the camera), a kerb and a gutter along the
  // back, worn pale and calm where people walk; three flights of long steps; a ring of setts round the well
  const crack = new Set();
  for (const [cx, cy, s] of [[210, 262, 1], [560, 330, 2], [770, 248, 3], [1130, 334, 4], [1232, 300, 5], [990, 326, 6], [80, 330, 7], [1450, 310, 8]]) {
    let x = cx, y = cy + DY - streetG(cx);
    for (let i = 0; i < 30; i++) { crack.add(x + ',' + y); x += hash2(i, s, 95) < 0.72 ? 1 : 0; y += hash2(i, s, 97) < 0.4 ? 1 : hash2(i, s, 99) < 0.2 ? -1 : 0; }
  }
  const floorAt = (x, y) => {
    const g = streetG(x), yy = y - (B + DY - g);
    if (yy < 2) return { R: JOINT, n: [0, 1, 0.2], bias: -2, ao: 0.6 };
    // the kerb: long stones, a lit top and a front edge
    if (yy < 6) { const k = Math.floor((x + 7) / 26), kx = (x + 7) % 26; if (kx === 0) return { R: JOINT, n: [0, 1, 0.2], bias: -2 }; return { R: CURB, n: yy === 5 ? [0, 0.1, 1] : flsN([kx === 1 ? -0.5 : kx === 25 ? 0.5 : 0, 1, 0.3]), bias: (yy === 2 ? 0.8 : 0) + (hash2(k, g, 2521) - 0.5) * 0.8, ao: yy === 5 ? 0.3 : 0 }; }
    // the gutter: a shallow channel, damp, catching a line of sky
    if (yy < 9) return { R: JOINT, n: yy === 6 ? [0, -0.3, 1] : yy === 7 ? [0, 1, 0.2] : [0, 0.6, 0.8], bias: yy === 7 ? (hash2(x >> 1, 1, 2523) < 0.35 ? 1.6 : -0.6) : -1.2, ao: yy === 6 ? 0.5 : 0 };
    const t = (yy - 9) / 150, sc = 0.55 + 1.1 * t, v = Math.log(sc / 0.55) / 1.1 * 150, jw = 1.1 / sc;
    const walk = S.Y + DY - g - 4, calm = 1 - clamp(Math.abs(y - walk) / 44, 0, 1);
    if (crack.has(x + ',' + y)) return { R: JOINT, n: [0, 1, 0.2], bias: -1.6 };
    if (crack.has(x + ',' + (y + 1))) return { R: FLAG[0], n: [0, 1, 0.5], bias: 1 };
    // the setts round the well
    if (W.x - 80 < x && x < W.x + 80) for (const [RX, RY, wid, n] of [[72, 24, 0.1, 46], [34, 11.5, 0.2, 22]]) {
      const ex = (x - W.x) / RX, ey = (y - (wellY - 2)) / RY, e = Math.hypot(ex, ey);
      if (e > 1 || e < 1 - wid) continue;
      const a = (Math.atan2(ey, ex) / TAU + 1) % 1 * n, si = Math.floor(a), f = a - si;
      if (f < 0.12 || e < 1 - wid + 0.025 || e > 0.985) return { R: JOINT, n: [0, 1, 0.2], bias: -1.8 };
      return { R: SETT, n: flsN([ex * 0.3 + (f < 0.3 ? -0.3 : f > 0.8 ? 0.3 : 0), 1, 0.3 + ey * 0.4]), bias: (hash2(si, n, 2525) - 0.5) * 1.1 + 0.2 };
    }
    // a flight of steps: long treads running back from the camera, their noses lit on the sun's side
    const st = STREET_STEPS.find(q => x >= q[0] && x < q[1]);
    if (st) {
      const gl = streetG(x - 1), gr = streetG(x + 1), nt = Math.floor((x - st[0]) / st[4]), LEN = 26, off = hash2(nt, st[0], 61) * LEN, r = Math.floor((v + off) / LEN), j = v + off - r * LEN;
      if (j < jw || (x - st[0]) % st[4] === 0 && g > gl) return { R: JOINT, n: [0, 1, 0.2], bias: -1.6 };
      let n = [0, 1, 0.3], bias = (hash2(nt, r, 2527) - 0.5) * 0.8 + calm * 0.4, ao = 0;
      if (g > gl) { n = [-0.4, 0.9, 0.3]; bias -= 0.2; }
      else if (g > gr) { n = [0.45, 0.9, 0.3]; bias += 0.5; }
      if (g < gl) ao = 0.5; else if (g < gr) ao = 0.25;
      return { R: TREAD, n: flsN(n), bias, ao };
    }
    if (streetG(x - 1) > g) return { R: FLAG[0], n: [0, 1, 0.3], ao: 0.45 };
    // cobbles: rounded setts of uneven size packed in rows (smaller toward the back, as the rows are), each domed and
    // lit on top and on the sun's side; worn nearly flat where people walk
    const GW = 13, GH = 8, pt = (gx, gq) => [gx * GW + (gq % 2 ? GW / 2 : 0) + (hash2(gx, gq, 2611) - 0.5) * GW * 0.55, gq * GH + (hash2(gq, gx, 2613) - 0.5) * GH * 0.45];
    const gq0 = Math.round(v / GH), gx0 = Math.round(x / GW);
    let d1 = 1e9, d2 = 1e9, best = null;
    for (let gq = gq0 - 1; gq <= gq0 + 1; gq++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) { const [px, py] = pt(gx, gq), d = Math.hypot(x - px, (v - py) * 1.5 * sc); if (d < d1) { d2 = d1; d1 = d; best = [gx, gq, px, py]; } else if (d < d2) d2 = d; }
    const gap = d2 - d1;
    if (gap < 1.4) {
      if (calm < 0.4 && hash2(x, y, 2539) < (0.45 - calm) * 1.1) return { R: MAT.moss, n: [0, 1, 0.5], bias: 0.6 };
      return { R: JOINT, n: [0, 1, 0.2], bias: -2.3 + calm * 1.6, ao: 0.45 * (1 - calm) };
    }
    const [gx, gq, px, py] = best, R = FLAG[Math.floor(hash2(gx, gq, 2615) * FLAG.length)], q = 1 - calm * 0.75;
    const du = (x - px) / (GW * 0.55), dv = (v - py) / (GH * 0.55), dome = Math.min(1, gap / 4.5);
    const n = flsN([du * 0.75 * q, 1 - Math.min(0.9, (du * du + dv * dv) * 0.5 * q), 0.28 - dv * 0.9 * q]);
    return { R, n, ao: gap < 2.6 ? 0.3 * q : 0, bias: ((hash2(gx, gq, 2617) - 0.5) * 1.3 + (dome - 1) * 0.5) * q + calm * 0.8 - 0.3 + (flsNoise(x * 0.06, v * 0.12, 9) - 0.5) * 0.7 };
  };
  for (let xs = c.x0; xs < c.x1; xs += 48) {
    flsZone(xs, xs + 48);
    for (let x = xs; x < Math.min(xs + 48, c.x1); x++) for (let y = gy(x); y < c.H - c.M; y++) {
      const s = floorAt(x, y);
      FL.px(x, y, s.R, s.n, { flat: true, noMark: true, ao: s.ao || 0, bias: s.bias || 0 });
      floor[(y + c.M) * c.W + x + c.M] = 1;
    }
  }
  flsShadowsApply(floor);
  // the paving darkens toward the camera, and where it meets the walls at the back
  for (let x = c.x0; x < c.x1; x++) for (let y = gy(x); y < c.H - c.M; y++) {
    const yy = y - gy(x), a = (y > 320 ? 0.3 * (y - 320) / 48 : 0) + (yy < 14 ? 0.3 * Math.pow(1 - yy / 14, 1.6) : 0);
    if (a > 0) fieldShade(c, x, y, a, [16, 10, 24]);
  }
  flsPools(floor);
  // (a step's riser, seen end on where the terraces meet the wall: in shade on the far side from the sun)
  for (let x = c.x0 + 1; x < c.x1; x++) { const g = streetG(x), gl = streetG(x - 1); if (g === gl) continue; const up = g > gl; flsZone(x - 10, x + 10); for (let y = B + DY - Math.max(g, gl); y < B + DY - Math.min(g, gl) + 2; y++) FL.px(up ? x - 1 : x, y, TREAD, [up ? -0.8 : 0.8, 0, 0.6], { bias: up ? -1 : 0.8 }); }

  // ---- what is painted on each building, as street.js lays them out
  const wallLantern = (lx, y, side, lit) => {          // y: the top of the lantern as street.js has it
    const fy = Y(y + 4), wx = lx + side * 7;
    for (let i = 0; i <= 7; i++) { FL.px(lx + side * i, fy - 14, MAT.iron, [0, 0.8, 0.6], { bias: 0.4 }); FL.px(lx + side * i, fy - 13, MAT.iron, [0, -0.5, 0.7]); }
    for (let i = 2; i <= 6; i++) FL.px(lx + side * i, fy - 13 + (i - 1), MAT.iron, [side * -0.3, 0.4, 0.8]);
    FL.px(lx - side, fy - 15, MAT.iron, [0, 0.8, 0.6], { bias: 1 }); FL.px(lx - side * 2, fy - 14, MAT.iron, [0, 0.3, 0.8]);
    for (let j = -16; j <= -6; j++) for (let i = 0; i < 2; i++) FL.px(wx + side * i, fy + j, MAT.iron, [side * (i ? 0.4 : -0.2), j === -16 ? 0.8 : 0, 1], { bias: j === -16 ? 0.8 : 0 });
    flsLantern(lx, fy, lit, { glass: GLASS });
    lamps.push({ x: lx, y: y + 4 - LIFT, gy: B - LIFT, lit });
  };
  const sign = (x, y, icon, side, dull) => flsSign(x, Y(y), icon, side, dull, BOARD2, PAINT);

  // ================================ the Yard: the town wall, battlemented, a round arch through it to the court
  at(122); flsZone(-M - 40, 290);
  {
    const sp = Y(B - 35), hole = flArchHole(122, sp, 23, Y(B) + 1), GW = Y(152);
    flMasonry(-M, GW, 245 + M, Y(B) - GW, WALL, { course: 9, len: 19, seed: 11, moss: 0.05, skip: hole, aoAt: (x, y) => (y > Y(B) - 3 ? 0.4 : 0) + (y < GW + 3 ? 0.25 : 0) });
    // a string course, then the parapet and its merlons, each with a lit top
    for (let x = -M - 1; x < 247; x++) for (let j = 0; j < 4; j++) FL.px(x, GW - 4 + j, WALL, [0, j === 0 ? 0.9 : j === 3 ? -0.7 : 0.1, 0.7], { bias: (j === 0 ? 0.9 : 0) + ((x + 5) % 19 === 0 ? -2 : 0) });
    for (let x = -M + 2; x + 9 <= 245; x += 17) flBox(x, GW - 11, 10, 7, WALL, { topH: 2 });
    flArchRing(122, sp, 23, ARCL, { thick: 7, n: 11 });
    flBox(117, sp - 31, 10, 7, ARCL, { topH: 0 });            // the keystone, standing proud
    for (const ix of [92, 145]) flBox(ix, sp + 1, 8, 3, WALL, { topH: 2 });
    // through the arch: the court beyond, warm in the sun; its far rail against the sea and sky
    const cg = Y(B - 22);
    flsDoor(122, Y(B), 46, 58, { state: 'through', fw: 0, step: false, R: WALL, through: (x, y) => {
      if (!hole(x, y)) return false;
      if (x < 104) { FL.px(x, y, WALL2, [0.85, 0, 0.5], { bias: (y % 9 === 0 || (x === 103)) ? -1.6 : 0.2 }); return false; }      // the arch's depth: its left side in the sun
      if (y < cg - 6) return true;
      if (y < cg) { const post = (x + 2) % 7 < 3, rail = y < cg - 4; if (!post && !rail) return true; FL.px(x, y, WALL, [post && !rail ? ((x + 2) % 7 - 1) * 0.6 : 0, rail ? 0.8 : 0, 0.7], { depth: 0.3 }); return false; }
      FL.px(x, y, FLAG[(x >> 3) % 3], [0, 1, 0.4], { depth: 0.3, bias: ((y - cg) % 5 === 0 || (x + (y - cg) * 2) % 13 === 0) ? -1.6 : 0.4 }); return false;
    } });
    // a straw dummy in the court
    for (let y = cg - 22; y < cg + 6; y++) FL.px(134, y, MAT.wood, [0.4, 0, 0.9], { depth: 0.3 });
    for (let x = 126; x <= 142; x++) FL.px(x, cg - 15, MAT.wood, [0, 0.7, 0.7], { depth: 0.3 });
    flRock(134, cg - 9, 4.5, 6, STRAW, { lumps: 0.8, seed: 41, depth: 0.3 }); flRock(134, cg - 19, 3, 3, STRAW, { lumps: 0.7, seed: 42, depth: 0.3 });
    wallLantern(88, 178, 1, open.yard); wallLantern(156, 178, -1, open.yard);
    flsBanner(186, Y(162), 12, 34, TEAL, TRIM);
    sign(60, 170, 'swords', -1, false);
    // a training dummy at the wall's foot, and a barrel
    const dg = Y(B + 8), dx = 30;
    for (let y = dg - 30; y < dg; y++) for (let i = 0; i < 3; i++) FL.px(dx - 1 + i, y, MAT.wood, [i === 0 ? -0.6 : i === 2 ? 0.6 : 0, 0, 0.8], { ao: dg - y < 3 ? 0.4 : 0 });
    for (let x = -10; x <= 10; x++) for (let j = 0; j < 2; j++) FL.px(dx + x, dg - 22 + j, MAT.wood, [0, j ? -0.6 : 0.8, 0.7], { bias: Math.abs(x) === 10 ? 0.8 : 0 });
    flRock(dx, dg - 15, 5.5, 8, STRAW, { lumps: 0.9, seed: 31 }); flRock(dx, dg - 27, 3.6, 3.6, STRAW, { lumps: 0.8, seed: 32 });
    for (let x = -5; x <= 5; x++) { FL.px(dx + x, dg - 18, ROPE, [0, 0.2, 1], { bias: -0.6 }); FL.px(dx + x, dg - 11, ROPE, [0, 0.2, 1], { bias: -0.6 }); }
    for (let j = 0; j < 4; j++) for (let x = -4; x <= 4; x++) if (hash2(x, j, 2551) < 0.85) FL.px(dx + x + (j > 1 ? 1 : 0), dg - 24 + j, CLOTHR, [x * 0.1, 0.3, 0.9]);
    flsContact(dx, dg, 6);
    flsBarrel(212, Y(B + 4)); flsContact(212, Y(B + 4), 12);
  }

  // ================================ the Archive: tall, of dark dressed stone; a steep slate roof and a little bell
  // turret; a rose window over a narrow door. Dark until the scholar comes: then the door stands open on the shelves.
  at(300); flsZone(200, 400);
  {
    const top = Y(104), base = Y(B);
    flMasonry(245, top, 110, base - top, ARC, { course: 7, len: 15, seed: 21, aoAt: (x, y) => (y < top + 5 ? 0.5 : 0) + (y > base - 3 ? 0.3 : 0) });
    // quoins: long and short blocks at the corners, paler
    for (let k = 0; k * 7 < base - top; k++) for (const [qx, side] of [[245, 1], [355, -1]]) { const w = k % 2 ? 6 : 10; flsStone(side > 0 ? qx : qx - w, top + k * 7, w, 7, ARCL); }
    // a plinth along the foot, a string course under the rose
    flBox(243, base - 8, 114, 8, ARCL, { topH: 2 }); flBox(243, Y(121), 114, 2, ARCL, { topH: 2 });
    // the cornice under the eave: a row of small corbels
    for (let x = 246; x < 355; x += 5) flsStone(x, top + 2, 3, 3, ARCL, { bias: 0.4 });
    flsRoof(238, top, 124, 34, SLATE, { kind: 'slate', inset: 0.42, seed: 22 });
    // the bell turret on the ridge: posts, the bell in its shade, a spire and a gold finial
    { const tx = 300, ty = top - 34;
      flBox(tx - 7, ty, 14, 3, ARCL, { topH: 2 });
      for (const px of [tx - 6, tx + 4]) flsBeam(px, ty - 11, 2, 11, ARCL);
      for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) <= 1 + (j > 3 ? 1 : 0)) FL.px(tx + i, ty - 9 + j, MAT.gold, flsN([i * 0.5, 0.2, 0.8]), { bias: -1.4 });
      for (let j = 0; j < 12; j++) for (let i = -8 + Math.round(j * 0.66); i <= 8 - Math.round(j * 0.66); i++) FL.px(tx + i, ty - 12 - j, SLATE, flsN([i * 0.12 + (i > 0 ? 0.4 : -0.4), 0.5, 0.6]), { bias: (j % 3 === 0 ? -0.8 : 0) });
      for (let j = 0; j < 5; j++) FL.px(tx, ty - 24 - j, MAT.gold, [j === 2 ? 0 : 0.4, 0.6, 0.7], { bias: j === 2 ? 1.2 : 0.4 });
      FL.px(tx - 1, ty - 26, MAT.gold, [-0.5, 0.5, 0.7]); FL.px(tx + 1, ty - 26, MAT.gold, [0.5, 0.5, 0.7]); }
    // the rose window: a ring of stone, six lights of tracery, the glass lit or holding the dusk
    { const rx = 300, ry = Y(134);
      for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
        const d = Math.hypot(x + 0.5, y + 0.5); if (d > 10) continue;
        const a = Math.atan2(y + 0.5, x + 0.5), spoke = Math.abs(Math.sin(a * 3)) < 0.22 && d > 2.5, hub = d < 2.5;
        if (d > 7.5) { const k = (d - 7.5) / 2.5; FL.px(rx + x, ry + y, ARCL, flsN([Math.cos(a) * (k > 0.5 ? 0.5 : -0.5), -Math.sin(a) * (k > 0.5 ? 0.5 : -0.5), 1]), { bias: Math.floor((a + 4) * 2.5) % 2 ? 0.3 : -0.3 }); continue; }
        if (spoke || hub) { FL.px(rx + x, ry + y, ARCL, [0, 0, 1], { bias: hub ? 0.6 : -0.2 }); continue; }
        if (open.archive) FL.px(rx + x, ry + y, ARCL, [0, 0, 1], { emit: d < 3.8 + bayer(x, y) ? '#f8e0a8' : d < 5.6 + bayer(x, y) ? '#f0c078' : (Math.floor(a * 3 / Math.PI + 6) % 2 ? '#e2a650' : '#c87838') });
        else FL.px(rx + x, ry + y, ARCL, [0, 0, 1], { emit: y < -2 ? '#3e4a7c' : x + y < 2 ? '#2a3058' : '#1c1e36' });
      } }
    // two tall lancets with pointed heads
    const lancet = (i, j) => j >= 4 || Math.abs(i - 3.5) <= j * 1.1 - 0.3;
    flsWindow(263, Y(150), 8, 28, open.archive ? 'lit' : 'dark', { R: ARCL, shape: lancet, sillR: ARCL });
    flsWindow(329, Y(150), 8, 28, 'dark', { R: ARCL, shape: lancet, sillR: ARCL });
    const SPINE = ['#7c4428', '#8a3a30', '#3e5a4a', '#5a4a6a', '#a8682a', '#6a3e28'];
    flsDoor(300, base, 22, 46, open.archive ? { state: 'lit', dark: 1, R: ARCL, wood: DOOR, inside: (x, y) => {
      const j = base - 3 - y, row = Math.floor(j / 9), k = j - row * 9;
      if (j < 0 || row > 3 || Math.abs(x - 300) > 8) return 0;
      if (k === 0) return '#3a2420';
      const b = Math.floor((x - 292 + row * 3) / 2), tall = 4 + Math.floor(hash2(b, row, 47) * 4);
      return k <= tall ? (k === tall ? '#c88048' : SPINE[Math.floor(hash2(b, row, 49) * SPINE.length)]) : 0;
    } } : { state: 'shut', R: ARCL, wood: DOOR });
    wallLantern(279, 182, 1, open.archive);
    sign(338, 190, 'book', 1, !open.archive);
    // ivy up the left corner, thickest at the foot
    for (let k = 0; k < 9; k++) { const y0 = top + 6 + k * 12; flIvy(245, y0, 16 - k, 10 + Math.floor(hash2(k, 2, 2553) * 14), MAT.ivy, k + 3); }
    flCrown([[248, base - 14, 6], [254, base - 6, 5], [246, base - 30, 4]], MAT.ivy);
  }

  // ================================ the Storehouse: a timber barn, gable on to the street, a hoist at the peak; its
  // great doors thrown open on the stores
  at(480); flsZone(380, 580);
  {
    const base = Y(B), wt = Y(150), apex = Y(100);
    flsBoards(405, wt, 150, base - wt - 6, BOARD, { bw: 6, seed: 31, weather: true, nails: [wt + 4, base - 12] });
    flMasonry(403, base - 6, 154, 6, RUBB, { course: 3, len: 8, seed: 32 });
    // the gable: boards in the triangle under the roof, a shade under the eaves
    flsBoards(398, apex, 164, wt - apex, BOARD2, { bw: 5, seed: 33, aoAt: (x, y) => 0.15 + (y - apex < 8 ? 0.3 : 0), skip: (x, y) => Math.abs(x + 0.5 - 480) > (y - apex) * 1.62 });
    // the roof's two edges: barge boards and a row of tiles over them, the right one in the sun
    for (let y = apex - 4; y < wt + 3; y++) {
      const hw = (y - apex) * 1.62;
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) {
        const x = Math.round(480 + s * (hw + 4 - k)); if (y < apex && k < 2) continue;
        const tile = k < 4;
        FL.px(x, y, tile ? CLAY : MAT.wood, flsN([s * (tile ? 0.6 : 0.3), tile ? 0.7 : 0.2, 0.6]), { bias: tile ? ((y + (s > 0 ? 0 : 2)) % 4 === 0 ? -1.2 : 0.2) + (k === 0 ? 0.8 : 0) : (k === 4 ? 0.8 : -0.6), ao: k === 6 ? 0.4 : 0 });
      }
    }
    // corner posts and the tie beam
    flsBeam(405, wt, 4, base - wt - 6, TIMB); flsBeam(551, wt, 4, base - wt - 6, TIMB); flsBeam(401, wt - 3, 158, 4, TIMB);
    // the loft hatch, and the hoist beam over it with its rope and hook
    flsBeam(470, Y(117), 20, 2, TIMB); flsBeam(470, Y(139), 20, 2, TIMB); flsBeam(470, Y(119), 2, 20, TIMB); flsBeam(488, Y(119), 2, 20, TIMB);
    flsBoards(472, Y(119), 16, 20, DOOR, { bw: 4, seed: 34, bias: -0.4 }); for (let x = 472; x < 488; x++) FL.px(x, Y(128), MAT.iron, [0, 0.6, 0.8]);
    flsBeam(476, Y(104), 8, 5, TIMB);
    for (let j = 0; j < 14; j++) FL.px(480, Y(109) + j, ROPE, [0.3, 0, 1], { bias: j % 2 ? 0.6 : -0.4 });
    for (const [i, j] of [[-1, 0], [1, 0], [0, 1], [-1, -1], [1, -2]]) FL.px(480 + i, Y(123) + j, MAT.iron, [i * 0.5, 0.4, 0.8], { bias: 0.6 });
    // the doors open on the stores: crates stacked in the lamplight
    flsDoor(480, base, 48, 54, { state: open.store ? 'lit' : 'shut', flat: true, frame: 'timber', fw: 3, R: TIMB, wood: DOOR, step: false, inside: (x, y) => {
      const c1 = x < 470 && y >= base - 25 && x >= 458, c2 = x >= 492 && y >= base - 35;
      if (!c1 && !c2) return 0;
      const top = y === (c1 ? base - 25 : base - 35) || (c2 && y === base - 18), seam = c1 ? x === 469 || x === 463 : x === 492 || x === 498;
      return top ? '#b87440' : seam ? '#3c2420' : '#6a3e28';
    } });
    if (open.store) for (const lx of [441, 507]) { flsBoards(lx, base - 54, 12, 54, DOOR, { bw: 4, seed: lx }); for (const by of [base - 42, base - 16]) for (let x = lx; x < lx + 12; x++) { FL.px(x, by, MAT.iron, [0, 0.7, 0.7], { bias: 0.6 }); FL.px(x, by + 1, MAT.iron, [0, -0.4, 0.8]); } for (let y = base - 54; y < base; y++) FL.px(lx + (lx < 480 ? 0 : 11), y, DOOR, [0, 0, 1], { bias: -2.5 }); }
    wallLantern(431, 176, 1, open.store); wallLantern(529, 176, -1, open.store);
    sign(420, 160, 'crate', -1, !open.store);
    // the stores outside: crates, sacks, a barrel
    flsCrate(530, Y(B + 3), 12, 11, BOARD); flsCrate(542, Y(B + 9), 12, 11, BOARD2); flsCrate(535, Y(B - 8), 11, 10, BOARD2);
    flsContact(536, Y(B + 3), 12); flsContact(548, Y(B + 9), 12);
    flsSack(522, Y(B + 8), SACK, 5); flsContact(522, Y(B + 8), 9); flsBarrel(418, Y(B + 5)); flsContact(418, Y(B + 5), 12); flsSack(430, Y(B + 9), SACK, 6); flsContact(430, Y(B + 9), 9);
  }

  // ================================ the lamp posts
  const lampPost = x => {
    at(x); flsZone(x - 90, x + 100); const g = Y(B);
    flBox(x - 3, g + 4, 8, 3, CURB, { topH: 2 });
    for (let y = Y(B - 70); y < g + 2; y++) for (let i = 0; i < 3; i++) FL.px(x + i, y, MAT.iron, flsN([(i - 1) * 0.75, 0, 1]), { bias: y === Y(B - 70) ? 1 : 0 });
    for (const ry of [Y(B - 44), Y(B - 6), g]) for (let i = -1; i <= 3; i++) { FL.px(x + i, ry, MAT.iron, [0, 0.8, 0.6], { bias: 0.6 }); FL.px(x + i, ry + 1, MAT.iron, [i < 1 ? -0.5 : 0.5, -0.3, 0.8]); }
    for (let i = 0; i <= 11; i++) { FL.px(x + 1 + i, Y(B - 68), MAT.iron, [0, 0.8, 0.6], { bias: 0.5 }); FL.px(x + 1 + i, Y(B - 67), MAT.iron, [0, -0.5, 0.7]); }
    for (let i = 1; i <= 5; i++) FL.px(x + 1 + i, Y(B - 67) + 6 - i, MAT.iron, [0.3, 0.4, 0.8]);
    FL.px(x + 12, Y(B - 69), MAT.iron, [0.5, 0.6, 0.6], { bias: 1 });
    flsLantern(x + 9, Y(B - 55), true, { glass: GLASS });
    lamps.push({ x: x + 9, y: B - 55 - LIFT, gy: B - LIFT, lit: true });
    flsContact(x + 1, g + 6, 7);
  };
  lampPost(574);

  // ================================ the Hearth: the inn. Stone below, a jettied plaster floor above in a dark timber
  // frame, a big clay roof with a dormer and a brick chimney; flower boxes under the lit windows. Its fire is lit from
  // the start (v0.11.0): most rooms upstairs are dark all the same: the town is nearly empty.
  at(690); flsZone(560, 820);
  {
    const lit = open.hearth, base = Y(B);
    flMasonry(598, Y(178), 184, base - Y(178), RUBB, { course: 6, len: 11, seed: 41, aoAt: (x, y) => (y < Y(178) + 5 ? 0.55 * (1 - (y - Y(178)) / 5) : 0) + (y > base - 3 ? 0.3 : 0) });
    for (const qx of [598, 776]) for (let k = 0; k * 8 < base - Y(178); k++) flsStone(qx, Y(178) + k * 8, 6, 8, CURB);
    flsPlaster(595, Y(128), 190, 48, PLAST, { seed: 42, eave: 7, patch: [748, Y(160), 6, 4], patchR: BRICK });
    // the frame: plates, posts, braces, and the joists' ends under the jetty
    flsBeam(593, Y(128) + 2, 194, 3, TIMB); flsBeam(593, Y(174), 194, 4, TIMB);
    for (const px of [595, 626, 657, 688, 720, 751, 782]) flsBeam(px, Y(131), 3, 43, TIMB);
    flsBrace(598, Y(171), 622, Y(132), TIMB); flsBrace(777, Y(171), 753, Y(132), TIMB);
    for (let x = 597; x < 784; x += 7) flsBeam(x, Y(178), 3, 2, TIMB);
    // the roof, its dormer over the door, the chimney
    flsRoof(587, Y(128), 206, 34, CLAY, { kind: 'clay', inset: 0.45, seed: 43, moss: true });
    { const dx = 690, dt = Y(106);
      flsPlaster(680, dt, 20, 16, PLAST, { seed: 44, eave: 3 });
      flsWindow(686, dt + 3, 8, 9, lit ? 'lit' : 'dark', { R: TIMB });
      for (let j = 0; j < 9; j++) for (let i = -13 + j; i <= 13 - j; i++) FL.px(dx + i, dt - j, CLAY, flsN([i < 0 ? -0.6 : 0.6, 0.6, 0.5]), { bias: (Math.abs(i) >= 12 - j ? 1 : 0) + ((dt - j + (i < 0 ? 0 : 2)) % 3 === 0 ? -1 : 0) });
      for (let i = -13; i <= 13; i++) FL.px(dx + i, dt + 1, CLAY, [0, -0.6, 0.6], { ao: 0.5 }); }
    flMasonry(742, Y(70), 18, Y(104) - Y(70), BRICK, { course: 3, len: 6, seed: 45, aoAt: (x, y) => y > Y(100) ? 0.4 : 0 });
    flBox(740, Y(70), 22, 3, CURB, { topH: 2 });
    for (const px of [745, 754]) { for (let y = Y(70) - 6; y < Y(70) - 2; y++) for (let i = 0; i < 4; i++) FL.px(px + i, y, BRICK, flsN([(i - 1.5) * 0.5, 0, 1]), { bias: 0.4 }); for (let i = 0; i < 4; i++) FL.px(px + i, Y(70) - 7, SOOT, [0, 1, 0.3]); }
    if (lit) smokes.push({ x: 751, y: 66 - LIFT });
    // the upper windows (one room lit), with flower boxes; the lower ones lit for the guests, or shuttered
    for (const wx of [634, 665, 697, 728]) flsWindow(wx, Y(140), 14, 20, lit && wx === 665 ? 'lit' : 'dark', { R: TIMB, curtain: true, box: wx === 634 || wx === 728 || (lit && wx === 665) ? FLOWERS : null, leaf: LEAF });
    flsDoor(690, base, 26, 44, lit ? { state: 'lit', R: CURB, wood: DOOR, inside: (x, y) => {
      if (y >= base - 13 && y < base - 11 && x >= 686) return '#3a2420';
      if (y >= base - 11 && (x === 688 || x === 700)) return '#2c1c1e';
      if (y >= base - 7 && y < base - 6 && x < 686) return '#3a2420';
      return 0;
    } } : { state: 'shut', R: CURB, wood: DOOR });
    for (const wx of [612, 640, 726, 754]) flsWindow(wx, Y(190), 16, 20, lit ? 'lit' : 'shut', { R: CURB, sillR: CURB, panes: true, wood: DOOR });
    wallLantern(668, 186, 1, lit);
    sign(712, 168, 'flame', 1, !lit);
    // a bench under the windows, pots of flowers by the door
    { const bx = 608, by = Y(B + 4);
      for (const lx of [bx + 2, bx + 22]) flsBeam(lx, by, 2, 6, MAT.wood);
      flBox(bx, by, 26, 2, MAT.wood, { topH: 2 }); flsContact(bx + 13, by + 6, 24, 0.4); }
    for (const px of [668, 712]) { const pb = Y(B + 6); flRock(px, pb - 3, 4, 3.5, BRICK, { lumps: 0.3, seed: px, flatBase: true }); flCrown([[px - 2, pb - 8, 3], [px + 2, pb - 9, 3], [px, pb - 11, 2.5]], LEAF); for (let i = 0; i < 6; i++) FL.px(px - 3 + Math.floor(hash2(i, px, 2561) * 7), pb - 12 + Math.floor(hash2(i, px, 2563) * 6), FLOWERS[i % 3], [0, 0.6, 0.8], { bias: 0.8 }); flsContact(px, pb, 7); }
  }

  // the well in the plaza: a drum of stone, a coping round its mouth, two posts, a windlass, a little clay roof
  LIFT = streetG(W.x); flsZone(W.x - 120, W.x + 120);
  {
    const wy = wellY, cx = W.x, ry0 = wy - 15, RX = 19.5, RY = 5, WST = m('WellSt', '#8c7e8e', { light: '#ffe8d0' });
    for (let i = -19; i <= 19; i++) {
      const u = i / RX, bot = Math.round(wy - 6 + Math.sqrt(Math.max(0, 1 - u * u)) * RY);
      for (let y = ry0; y <= bot; y++) {
        const row = Math.floor((y - ry0) / 4), jx = (i + 40 + (row % 2) * 4) % 8, joint = (y - ry0) % 4 === 3 || jx === 0;
        FL.px(cx + i, y, WST, flsN([u, (y - ry0) % 4 === 0 ? 0.45 : 0, Math.sqrt(Math.max(0.05, 1 - u * u))]), { bias: joint ? -2 : (hash2(row, Math.floor((i + 40 + (row % 2) * 4) / 8), 2571) - 0.5) * 0.8, ao: joint ? 0.3 : bot - y < 2 ? 0.5 : 0 });
      }
    }
    for (let y = ry0 - 6; y <= ry0 + 6; y++) for (let i = -20; i <= 20; i++) {
      const e = Math.hypot(i / (RX + 0.5), (y - ry0) / (RY + 0.5)), e2 = Math.hypot(i / (RX - 4), (y - ry0 + 0.5) / (RY - 1.5));
      if (e > 1) continue;
      if (e2 <= 1) { if (y - ry0 < -1) FL.px(cx + i, y, WST, [0, -0.2, 1], { bias: -2.4, ao: 0.5 }); else FL.px(cx + i, y, WATER, [0, 1, 0.2], { emit: hash2(i, y, 95) < 0.14 ? '#6f86b8' : e2 > 0.8 ? '#151a30' : '#1c2440' }); continue; }
      const a = Math.atan2(y - ry0, i / 4), joint = Math.floor((a + 4) * 3.2) !== Math.floor((a + 4 + 0.08) * 3.2);
      const lip = y - ry0 > 0 && e > 0.84;
      FL.px(cx + i, y, WST, lip ? flsN([i / RX * 0.4, 0.15, 1]) : flsN([i / RX * 0.3, 1, 0.3]), { bias: joint ? -1.6 : lip ? 0 : 0.6 });
    }
    for (const px of [-18, 16]) flsBeam(cx + px, ry0 - 25, 3, 26, TIMB);
    for (let y = ry0 - 19; y < ry0 - 16; y++) for (let x = cx - 15; x <= cx + 15; x++) { const r = y - (ry0 - 18), rope = Math.abs(x - cx + 1) < 5; FL.px(x, y, rope ? ROPE : MAT.wood, [0, -r * 0.75, 1], { bias: rope ? ((x + y) % 3 === 0 ? -1 : 0.6) : 0 }); }
    for (let j = 0; j < 5; j++) FL.px(cx + 19, ry0 - 20 + j, MAT.iron, [0.4, 0, 1]); for (let i = 16; i <= 19; i++) FL.px(cx + i, ry0 - 20, MAT.iron, [0, 0.8, 0.6]); FL.px(cx + 20, ry0 - 16, MAT.iron, [0.5, 0, 1], { bias: 1 });
    for (let j = 0; j < 7; j++) FL.px(cx - 1, ry0 - 16 + j, ROPE, [0.3, 0, 1], { bias: j % 2 ? 0.6 : -0.3 });
    for (let y = ry0 - 9; y < ry0 - 4; y++) for (let x = -3; x <= 2; x++) { const u = (x + 0.5) / 3; FL.px(cx + x, y, y === ry0 - 7 ? MAT.iron : MAT.wood, [u, 0, Math.sqrt(Math.max(0.1, 1 - u * u))], { bias: y === ry0 - 9 ? 0.8 : 0 }); }
    for (let j = 0; j < 12; j++) {
      const half = 13 + j, y = ry0 - 37 + j;
      for (let i = -half; i <= half; i++) {
        const hip = Math.abs(i) > half - 2, rj = j % 3, u = ((i + 60 + (Math.floor(j / 3) % 2) * 2) % 5) / 4 * 2 - 1;
        if (j === 11) { FL.px(cx + i, y, CLAY, [0, -0.8, 0.5], { ao: 0.6 }); continue; }
        FL.px(cx + i, y, CLAY, hip ? flsN([Math.sign(i) * 0.7, 0.55, 0.45]) : rj === 0 ? flsN([u * 0.4, -0.1, 1]) : flsN([u * 0.7, 0.75, 0.6]), { bias: j === 0 ? 1.2 : hip && Math.abs(i) === half ? 0.9 : 0, ao: rj === 2 && !hip ? 0.4 : 0 });
      }
    }
    flsContact(cx, wy - 1, 34, 0.5);
    this.well = { x: W.x, y: wy - DY, cover: [[-25, -53, 51, 12], [-18, -41, 3, 22], [16, -41, 3, 22], [-15, -35, 31, 3], [-4, -36, 7, 15], [-20, -22, 41, 22]] };
  }

  // ================================ the Forge: rough dark stone, a heavy slate roof, a great sooty arch open on the
  // hearth; the fire's light on everything in front of it
  at(905); flsZone(800, 1010);
  {
    const base = Y(B), fcx = 905, sp = base - 22;
    flMasonry(830, Y(150), 150, base - Y(150), FORGE, { course: 8, len: 12, seed: 51, moss: 0.04, aoAt: (x, y) => (y > base - 3 ? 0.35 : 0) + (Math.hypot((x - fcx) / 42, (y - sp + 12) / 30) < 1 ? 0.25 : 0) });
    // soot breathed up the wall from the arch
    for (let y = Y(150); y < sp; y++) for (let x = fcx - 34; x < fcx + 34; x++) { const d = Math.hypot((x - fcx) / 34, (sp - y) / 40); if (d < 1 && bayer(x, y) < (1 - d) * 0.6) fieldShade(c, x, y, 0.35, [20, 14, 22]); }
    for (const qx of [830, 974]) for (let k = 0; k * 8 < base - Y(150); k++) flsStone(qx, Y(150) + k * 8, 6, 8, FORGE, { bias: 0.6 });
    flMasonry(944, Y(82), 24, Y(128) - Y(82), FORGE, { course: 6, len: 8, seed: 52 }); flBox(941, Y(82), 30, 4, CURB, { topH: 3 });
    for (let y = Y(82) - 3; y < Y(82) + 2; y++) for (let x = 947; x < 965; x++) if (y < Y(82) - 1) FL.px(x, y, SOOT, [0, 1, 0.3], { bias: -1.5 });
    flsRoof(823, Y(150), 164, 28, SLATE, { kind: 'slate', inset: 0.5, seed: 54 });
    // the arch open on the forge, the inside lit by its fire
    const inn = flsDoor(fcx, base, 60, 52, { state: open.forge ? 'lit' : 'shut', dark: 2, fw: 5, R: FORGE, wood: DOOR, step: false });
    if (open.forge) FL.with({ sky: [24, 16, 24], ground: [40, 20, 16], key: { k: 0 } }, () => {
      // the back wall, the hood over the hearth, the hearth itself, the tools and the bellows: all lit from the fire
      flMasonry(fcx - 30, base - 52, 60, 52, FORGE, { course: 7, len: 10, seed: 55, skip: (x, y) => !inn(x, y) });
      const hx = fcx + 8;
      for (let y = base - 50; y < base - 20; y++) { const hw = 6 + Math.max(0, (y - (base - 34))) * 0.6; for (let x = Math.round(hx - hw); x <= hx + hw; x++) if (inn(x, y)) FL.px(x, y, BRICK, flsN([(x - hx) / (hw + 1) * 0.7, -0.4, 1]), { bias: (y - base) % 3 === 0 ? -1.4 : 0 }); }
      flBox(hx - 13, base - 16, 27, 15, BRICK, { topH: 2 });
      for (const [tx, len] of [[fcx - 22, 12], [fcx - 17, 8], [fcx - 12, 14]]) { for (let y = base - 44; y < base - 44 + len; y++) FL.px(tx, y, MAT.iron, [0.4, 0, 1]); for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) FL.px(tx + i, base - 44 + len + j, MAT.iron, flsN([i * 0.6, j === 0 ? 0.6 : 0, 1])); }
      for (let x = fcx - 25; x <= fcx - 9; x++) FL.px(x, base - 45, MAT.wood, [0, 0.6, 0.8]);
      for (let y = base - 22; y < base - 12; y++) for (let x = hx + 15; x < hx + 15 + Math.round((y - (base - 22)) * 0.9) + 2; x++) if (inn(x, y)) FL.px(x, y, HIDE, flsN([-0.5, 0.3, 1]), { bias: (y % 3 === 0) ? -1 : 0 });
    });
    this.coals = { x: fcx + 8, y: B - 18 - LIFT };
    smokes.push({ x: 956, y: 78 - LIFT });
    wallLantern(864, 174, 1, open.forge); wallLantern(946, 174, -1, open.forge);
    sign(968, 160, 'anvil', -1, !open.forge);
    // the anvil on its stump, the quench trough
    const ab = Y(B + 9);
    flsArt(['......hhhhhhhhhhhhhh..', 'hhhAAAAAAAAAAAAAAAAAAa', '.aaAAAAAAAAAAAAAAAAAa.', '...aaaAAAAAAAAAAAaa...', '.......aAAAAAAa.......', '.......aAAAAAAa.......', '......aAAAAAAAAa......', '.....aAAAAAAAAAAa.....', '....aaaaaaaaaaaaaa....', '.....TTTTTTTTTTTT.....', '.....WWWWWWWWWWWW.....', '.....WWWWWWWWWWWW.....', '.....WWWWWWWWWWWW.....', '.....WWWWWWWWWWWW.....', '......dddddddddd......'],
      850, ab, { h: { R: MAT.iron, top: true, bias: 1 }, A: { R: MAT.iron }, a: { R: MAT.iron, bias: -1 }, T: { R: MAT.wood, top: true }, W: { R: MAT.bark }, d: { R: MAT.bark, ao: 0.5 } });
    flsContact(850, ab, 12);
    { const tx = 948, tb = Y(B + 9); flBox(tx, tb - 8, 26, 8, MAT.wood, { topH: 2 }); for (let x = tx + 2; x < tx + 24; x++) for (let j = 0; j < 2; j++) FL.px(x, tb - 10 + j, WATER, [0, 1, 0.2], { emit: j === 0 && hash2(x, 1, 2581) < 0.3 ? '#8fa4d0' : j === 0 ? '#3e5488' : '#2a3a5a' }); for (let x = tx; x < tx + 26; x++) FL.px(x, tb - 4, MAT.iron, [0, 0.6, 0.8], { bias: 0.4 }); flsContact(tx + 13, tb, 26); }
    lamps.push({ x: fcx, y: B - 20 - LIFT, gy: B - LIFT, lit: !!open.forge, door: 46, k: 1.3 });
  }
  lampPost(1002);

  // ================================ the Tannery: plaster in a timber frame under a wooden shingle roof; shuttered
  // until the armourer is back, its drying frames standing in the gap
  at(1085); flsZone(990, 1200);
  {
    const lit = open.tannery, base = Y(B);
    flsPlaster(1025, Y(162), 120, base - Y(162) - 6, PLAST2, { seed: 61, eave: 6 });
    flMasonry(1023, base - 6, 124, 6, RUBB, { course: 3, len: 9, seed: 62 });
    flsBeam(1023, Y(162) + 2, 124, 3, TIMB); flsBeam(1023, Y(198), 124, 3, TIMB);
    for (const px of [1025, 1062, 1106, 1142]) flsBeam(px, Y(165), 3, base - Y(165) - 6, TIMB);
    flsBrace(1028, Y(197), 1058, Y(166), TIMB); flsBrace(1138, Y(197), 1110, Y(166), TIMB);
    flsRoof(1018, Y(162), 134, 24, SHING, { kind: 'shingle', inset: 0.5, seed: 63 });
    flsDoor(1085, base, 22, 42, { state: lit ? 'lit' : 'shut', flat: true, frame: 'timber', R: TIMB, wood: DOOR, inside: (x, y) => (Math.abs(x - 1080) < 3 && y > base - 34 && y < base - 16 ? '#6a3e28' : 0) });
    flsWindow(1038, Y(186), 16, 18, lit ? 'lit' : 'shut', { R: TIMB, wood: DOOR }); flsWindow(1118, Y(186), 16, 18, lit ? 'lit' : 'shut', { R: TIMB, wood: DOOR });
    wallLantern(1070, 180, 1, lit);
    sign(1109, 166, lit ? 'cup' : 'hide', 1, !lit);
    // the drying frames: posts, rails, and a hide laced on the nearer one
    const frame = (x, b, hide) => {
      for (const px of [x, x + 20]) { flsBeam(px, b - 28, 2, 28, MAT.wood); flsContact(px + 1, b, 3); }
      flsBeam(x - 1, b - 28, 24, 2, MAT.wood); flsBeam(x, b - 8, 22, 1, MAT.wood);
      // (plan 86) the Arena's: what people came with, hung up where the hides were. A longsword, an axe, a round shield
      if (hide && lit) {
        const st = (px, y0, y1, R, n, bias) => { for (let y = y0; y < y1; y++) FL.px(px, y, R, n, { bias: bias || 0 }); };
        st(x + 4, b - 25, b - 20, MAT.wood, [0.4, 0, 0.9]); for (let i = 1; i <= 7; i++) FL.px(x + i, b - 20, MAT.gold, [0, 0.6, 0.8]); st(x + 4, b - 19, b - 4, MAT.iron, [-0.6, 0.1, 0.8], 1.8); st(x + 5, b - 19, b - 5, MAT.iron, [0.6, 0.1, 0.8], 0.4);
        st(x + 11, b - 25, b - 3, MAT.wood, [0.3, 0, 0.9]); [2, 3, 4, 5, 5, 4, 3, 2].forEach((w, j) => { for (let i = 1; i <= w; i++) FL.px(x + 11 + i, b - 24 + j, MAT.iron, flsN([0.5, 0.2, 1]), { bias: i === w ? 2.2 : 0.4 }); });
        for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d <= 6.2) FL.px(x + 18 + i, b - 6 + j, d > 5 ? MAT.iron : d < 1.6 ? MAT.gold : TEAL, flsN([i / 8, -j / 8, 1]), { bias: d > 5 ? 0.8 : 0 }); }
      } else if (hide) for (let j = 0; j < 16; j++) for (let i = 0; i < 14; i++) {
        const e = Math.min(i, 13 - i) + Math.min(j, 15 - j) * 0.9 + hash2(i, j, 65) * 1.2; if (e < 1.4) { if ((i + j) % 4 === 0) FL.px(x + 4 + i, b - 25 + j, ROPE, [0, 0, 1]); continue; }
        FL.px(x + 4 + i, b - 25 + j, HIDE, flsN([(i - 6.5) / 9, -(j - 7.5) / 10, 1]), { bias: e < 2.6 ? -1 : (hash2(i >> 1, j >> 1, 67) - 0.5) * 0.8 });
      }
    };
    frame(1171, Y(B + 1), false); frame(1156, Y(B + 9), true);
  }

  // ================================ the Charm-maker's stall: two posts, a striped awning, a counter. Dark: the awning
  // faded and the counter covered over. Open: the cloth off, charms laid out and hung on a line, the lantern lit.
  at(1235); flsZone(1150, 1320);
  {
    const lit = open.stall, base = Y(B), RED = lit ? CLOTHR : DULLR, CRM = lit ? CLOTHC : DULLC;
    for (const px of [1203, 1264]) { for (let y = Y(170); y < Y(228); y++) for (let i = 0; i < 3; i++) FL.px(px + i, y, MAT.wood, flsN([(i - 1) * 0.75, 0, 1]), { ao: Y(228) - y < 3 ? 0.4 : 0 }); flsContact(px + 1, Y(228), 4); }
    for (let x = 1197; x < 1273; x++) FL.px(x, Y(165), MAT.wood, [0, 0.8, 0.6], { bias: 0.6 });
    for (let i = 0; i < 80; i++) {
      const x = 1195 + i, sag = Math.round(Math.sin(i / 79 * Math.PI) * 3), red = Math.floor(i / 7) % 2 === 0, u = (i % 7) / 6 * 2 - 1, len = 13 + (i % 7 === 3 ? 2 : i % 7 === 2 || i % 7 === 4 ? 1 : 0);
      for (let j = 0; j < len; j++) FL.px(x, Y(166) + sag + j, red ? RED : CRM, flsN([u * 0.45, j === 0 ? 0.8 : 0.55 - j * 0.04, 0.8]), { bias: (j === 0 ? 0.8 : 0) + (j >= len - 2 ? -1 : 0) });
      FL.px(x, Y(166) + sag + len, red ? RED : CRM, [0, -0.6, 0.6], { ao: 0.7 });
    }
    flsBoards(1208, Y(206), 54, Y(228) - Y(206), BOARD, { bw: 6, seed: 71, weather: true });
    flBox(1205, Y(206), 60, 2, BOARD, { topH: 2 });
    if (!lit) {
      // a canvas cover thrown over the counter, tied, its folds catching the last light
      for (let i = 0; i < 60; i++) {
        const x = 1205 + i, drop = 10 + Math.round(Math.sin(i * 0.5) * 1.5 + hash2(i >> 2, 1, 73) * 3), fold = Math.sin(i * 0.5);
        for (let j = -3; j < drop; j++) FL.px(x, Y(203) + j, CANVAS, flsN([fold * 0.5, j < 0 ? 0.9 : 0.1, 0.9]), { bias: j === -3 ? 0.8 : j === drop - 1 ? -1 : 0 });
      }
      for (let i = 0; i < 60; i += 2) FL.px(1205 + i, Y(204), ROPE, [0, 0.4, 0.9], { bias: -0.6 });
      for (let j = 0; j < 5; j++) FL.px(1235, Y(180) + j, ROPE, [0, 0, 1]);
      for (const [i, j] of [[0, 0], [-1, 1], [1, 1], [0, 2]]) FL.px(1235 + i, Y(185) + j, MAT.gold, [i * 0.5, 0.5, 0.8], { bias: -0.6 });
    } else {
      // a dark cloth along the counter, the charms laid on it; a line of charms hung under the awning
      for (let x = 1211; x < 1259; x++) for (let j = 0; j < 2; j++) FL.px(x, Y(202) + j, VELVET, [0, j ? 0.2 : 0.9, 0.6]);
      const GEM = [['#ffd27a', '#c8943c'], ['#7ad0c8', '#3a8a8c'], ['#ff8a6a', '#b8483c'], ['#e8e0ff', '#9a8cc8'], ['#ffd27a', '#c8943c'], ['#a8e08a', '#4f8a54']];
      const gem = (x, y, g) => { FL.px(x, y, GLASS, [0, 0, 1], { emit: g[0] }); FL.px(x - 1, y + 1, GLASS, [0, 0, 1], { emit: g[1] }); FL.px(x + 1, y + 1, GLASS, [0, 0, 1], { emit: g[1] }); FL.px(x, y + 1, GLASS, [0, 0, 1], { emit: g[0] }); FL.px(x, y + 2, GLASS, [0, 0, 1], { emit: g[1] }); };
      GEM.forEach((g, i) => gem(1215 + i * 8, Y(199), g));
      for (let i = 0; i < 56; i++) FL.px(1207 + i, Y(181) + Math.round(Math.sin(i / 55 * Math.PI) * 2), ROPE, [0, 0.5, 0.8]);
      [[1213, 4, 0], [1221, 7, 1], [1229, 5, 3], [1238, 8, 2], [1246, 5, 5], [1254, 7, 1]].forEach(([x, len, k]) => {
        const y0 = Y(182) + Math.round(Math.sin((x - 1207) / 55 * Math.PI) * 2);
        for (let j = 0; j < len; j++) FL.px(x, y0 + j, ROPE, [0.3, 0, 1], { bias: -0.5 });
        gem(x, y0 + len, GEM[k]); FL.px(x, y0 + len, GLASS, [0, 0, 1], { emit: '#fff6dc' });
      });
    }
    flsLantern(1262, Y(191), lit, { glass: GLASS });
    lamps.push({ x: 1262, y: 191 - LIFT, gy: B - LIFT, lit });
  }

  // ================================ the Gate: two towers on a battered foot, machicolations under their battlements,
  // a deep round arch with the portcullis drawn up into it, and the road out beyond, in the sun
  at(1420); flsZone(1300, S.W + M);
  {
    const base = Y(B), gcx = 1420, sp = base - 49;
    for (const [tx, tw] of [[1345, 46], [1449, 46]]) {
      flMasonry(tx, Y(92), tw, base - Y(92), GATE, { course: 9, len: 16, seed: tx, moss: 0.04, aoAt: (x, y) => y > base - 3 ? 0.35 : 0 });
      flBox(tx - 2, base - 10, tw + 4, 10, GATE, { topH: 3 });
      // the battlements stand out on corbels: a shade under them
      for (let x = tx - 3; x < tx + tw + 3; x++) for (let j = 0; j < 10; j++) FL.px(x, Y(82) + j, GATE, [0, j === 0 ? 0.9 : j === 9 ? -0.7 : 0, 1], { bias: (j === 0 ? 0.8 : 0) + ((x + 4) % 16 === 0 && j > 0 ? -2 : 0) });
      for (let x = tx - 1; x < tx + tw; x += 6) flsStone(x, Y(92), 3, 4, GATED, { bias: 0.2 });
      for (let x = tx - 3; x < tx + tw + 3; x++) for (let j = 0; j < 3; j++) fieldShade(c, x, Y(92) + j, j === 0 ? 0.35 : 0.2, [24, 16, 36]);
      for (let x = tx - 3; x + 9 <= tx + tw + 3; x += 14) flBox(x, Y(82) - 1, 9, 8, GATE, { topH: 2 });
      // an arrow slit and a banner on each
      const sx = tx + 23;
      for (let y = Y(100); y < Y(113); y++) for (let i = -2; i <= 2; i++) FL.px(sx + i, y, GATED, flsN([i * 0.5, 0, 1]), Math.abs(i) < 1 ? { emit: '#1c1a2c' } : { bias: 0.5 });
      flsBanner(sx - 6, Y(124), 12, 34, TEAL, TRIM);
    }
    flMasonry(1391, Y(122), 58, base - Y(122), GATE, { course: 9, len: 16, seed: 83, aoAt: (x, y) => (x < 1394 || x > 1445 ? 0.35 : 0) });
    for (let x = 1391; x < 1449; x++) for (let j = 0; j < 4; j++) FL.px(x, Y(118) + j, GATE, [0, j === 0 ? 0.9 : j === 3 ? -0.6 : 0, 0.8], { bias: j === 0 ? 0.8 : 0 });
    for (let x = 1393; x + 9 <= 1449; x += 14) flBox(x, Y(118) - 1, 9, 7, GATE, { topH: 2 });
    flArchRing(gcx, sp, 25, ARCL, { thick: 6, n: 11 }); flBox(gcx - 4, sp - 32, 8, 7, ARCL, { topH: 0 });
    // through the arch: the arch's own depth on its left, in the sun; then the road out, green hills, the sky
    const hg = base - 18;
    const hole = flArchHole(gcx, sp, 25, base + 1), inn = flsDoor(gcx, base, 50, 74, { state: 'through', fw: 0, step: false, R: GATE, through: (x, y) => {
      if (!hole(x, y)) return false;
      if (x < gcx - 19) { FL.px(x, y, GATED, [0.85, 0, 0.5], { bias: ((base - y) % 9 === 0 || x === gcx - 20) ? -1.6 : 0.4 }); return false; }
      if (y < hg - 4 + Math.round(3 * Math.sin((x - gcx) * 0.12))) return true;
      const hw = 5 + (y - hg) * 1.2, dx = Math.abs(x + 0.5 - gcx - 2);
      if (y >= hg && dx < hw) { FL.px(x, y, EARTH, [0, 1, 0.3], { depth: 0.35, bias: ((y + (x >> 3)) % 5 === 0 ? -1 : 0.4) }); return false; }
      FL.px(x, y, GRASS, flsN([(hash2(x, y, 2591) - 0.5) * 0.6, 0.8, 0.5]), { depth: 0.35, bias: y < hg ? 0.6 : 0 }); return false;
    } });
    // the portcullis, drawn up: its bars and teeth hang in the head of the arch
    for (let bx = gcx - 21; bx <= gcx + 21; bx += 7) for (let y = base - 76; y < base - 46; y++) for (let i = 0; i < 2; i++) if (inn(bx + i, y)) FL.px(bx + i, y, MAT.iron, [i ? 0.6 : -0.4, 0, 1], { bias: y >= base - 48 ? -0.4 : 0 });
    for (const ry of [base - 60, base - 69]) for (let x = gcx - 25; x < gcx + 25; x++) if (inn(x, ry)) { FL.px(x, ry, MAT.iron, [0, 0.8, 0.6], { bias: 0.4 }); FL.px(x, ry + 1, MAT.iron, [0, -0.6, 0.7]); }
    wallLantern(1382, 176, -1, open.gate); wallLantern(1458, 176, 1, open.gate);
    // the town wall going on along the cliff
    flMasonry(1495, Y(152), S.W + M - 1495, base - Y(152), WALL, { course: 9, len: 19, seed: 87, aoAt: (x, y) => y > base - 3 ? 0.4 : 0 });
    for (let x = 1495; x < S.W + M; x++) for (let j = 0; j < 4; j++) FL.px(x, Y(148) + j, WALL, [0, j === 0 ? 0.9 : j === 3 ? -0.7 : 0.1, 0.7], { bias: j === 0 ? 0.9 : 0 });
    for (let x = 1500; x + 9 <= S.W + M; x += 17) flBox(x, Y(141), 10, 7, WALL, { topH: 2 });
    at(1508);
    flsBarrel(1508, Y(B + 5)); flsContact(1508, Y(B + 5), 12); flsCrate(1516, Y(B + 8), 12, 11, BOARD2); flsContact(1522, Y(B + 8), 12);
  }
  LIFT = 0;

  // the sunset rims every edge that faces it
  flsZone(c.x0, c.x1);
  flsRim([0.75, -0.66], [255, 206, 160], 0.6, -M, c.H - M);
  this.mid = c.done();

  // ================================================================ in front of the camera: grass, which the lens blurs
  const GW = AW + Math.ceil((S.W - AW) * S.FRONT);
  c = flsLayer(GW + M * 2, H, M);
  for (let x = -M; x < GW + M; x++) {
    const clump = Math.max(0, Math.sin(x * 0.011 + 1) * Math.sin(x * 0.027 + 2)), n = hash2(x >> 1, 0, 111);
    const tall = Math.round(clump * clump * 40 * (0.35 + n) + 2 + n * 4 + (hash2(x, 1, 113) < 0.1 ? 6 : 0)), lean = Math.round((hash2(x >> 2, 2, 115) - 0.5) * 6);
    for (let j = 0; j < tall; j++) c.put(x + Math.round(lean * j / Math.max(1, tall)), AH + M - 1 - j, PK(j > tall - 3 ? '#3d5c4a' : hash2(x, j, 117) < 0.5 ? '#16232a' : '#1d2f30'));
  }
  this.front = c.done();
  this.buildMs = Math.round(performance.now() - t0);
};

// (2026-12-30) js/fieldwork.js has it painted ahead, off to the side. Taken if it's the street as it is now
{
  const b0 = Street.build;
  Street.build = function () { const R = this.ready; this.ready = null; if (R && R.state === this.doors()) { Object.assign(this, R); return; } return b0.apply(this, arguments); };
}
