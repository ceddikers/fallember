'use strict';
// (v0.56.0) The fields' light engine. The user: "give EVERYTHING that layer of care for the backgrounds, the
// buildings look careless - if anything, can we design a light engine? or at least consider light when designing
// the fields? please give everything its own light" and "they all feel very flat looking at them now".
//
// Every field declares its light once (F.lit): a key light (the sun, the moon, the wound), the sky's light from
// above, the ground's bounce from below, and every lantern, window, fire and crystal in the scene as a point light.
// Set pieces are painted as shapes with surfaces, not as flat colour: each pixel has a normal, and is lit by those
// lights when the field is painted, so a column is round, a stone is bevelled, a mountain has a sunny face and a
// shaded one, and a lantern lights the wall beside it. Then:
//   - shadows: things standing on the floor throw shadows across it, away from the key light;
//   - the floor is laid in perspective: its stones grow toward the camera and their joints run to one far point
//     (the fight plane itself is unchanged, so fighters, shadows and effects sit exactly as before);
//   - wet stone, water and ice reflect what is really above them;
//   - far things sink into the field's haze;
//   - the same lights go to the fight's light map (Light, js/stage.js), so what is painted and what moves agree.
//
// Shading follows the sprite library: tones come from short ramps that shift hue (shadows toward plum, light toward
// cream, or ice in cold places) rather than only darkening; outlines are the neighbour's colour darkened, never black.
//
// Directions: x to the right, y UP (not down the screen), z toward the viewer.

const FL = {
  L: null,          // the light of the field being painted (F.lit, filled in)
  sh: null,         // the shadow mask over the canvas (0 lit .. 1 in shadow), for the floor
  c: null,

  // Starts painting a field: its light, and an empty shadow mask.
  begin(c, lit) {
    const n = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    this.c = c;
    this.L = {
      key: { dir: n(lit.key.dir), col: lit.key.col, k: lit.key.k ?? 1 },
      sky: lit.sky, ground: lit.ground, amb: lit.amb ?? 1,
      pts: (lit.points || []).map(p => ({ z: 14, k: 1, ...p })),
      haze: lit.haze || [120, 120, 160], shadowCol: lit.shadowCol || [30, 20, 50], shadowVec: lit.shadowVec || [0.5, 0.5], tint: lit.tint ?? 0.55,
      shadowA: lit.shadowA ?? 0.5, shadowFrom: lit.shadowFrom || null,
    };
    this.sh = new Float32Array(c.W * c.H);
    this.om = new Uint8Array(c.W * c.H);          // which pixels are solid things (reflections leave them alone)
    this.L.glint = lit.glint || null;
  },

  // paints with some of the light changed (clouds lit from below by a sun under them, say)
  with(over, fn) { const keep = this.L; this.L = { ...keep, ...over, key: over.key ? { ...keep.key, ...over.key, dir: (d => { const l = Math.hypot(...d) || 1; return d.map(q => q / l); })(over.key.dir || keep.key.dir) } : keep.key }; try { fn(); } finally { this.L = keep; } },

  // ---- the light at a point of a surface: an [r, g, b] multiplier, about 1 for "well lit"
  // n: the surface's normal; x, y: where it is on the screen; o.shadow: 0..1 how much the key light is blocked
  light(n, x, y, o = {}) {
    const L = this.L, up = n[1];
    let r = 0, g = 0, b = 0;
    const s = 0.5 + 0.5 * up, gr = 0.5 - 0.5 * up;
    r += (L.sky[0] * s + L.ground[0] * gr) / 255 * L.amb; g += (L.sky[1] * s + L.ground[1] * gr) / 255 * L.amb; b += (L.sky[2] * s + L.ground[2] * gr) / 255 * L.amb;
    const kd = Math.max(0, n[0] * L.key.dir[0] + n[1] * L.key.dir[1] + n[2] * L.key.dir[2]) * L.key.k * (1 - (o.shadow || 0));
    r += L.key.col[0] / 255 * kd; g += L.key.col[1] / 255 * kd; b += L.key.col[2] / 255 * kd;
    // the key light's glint on a wet or glassy floor: a column of reflected light running from the light toward the
    // viewer, widening as it comes (the sun on wet paving)
    if (o.flat && L.glint && o.wet) {
      const G = L.glint, w = G.w + Math.max(0, y - G.y) * G.s, gk = Math.exp(-Math.pow((x - G.x) / w, 2)) * G.k * o.wet * (0.6 + 0.4 * Math.max(0, n[1]));
      r += L.key.col[0] / 255 * gk; g += L.key.col[1] / 255 * gk; b += L.key.col[2] / 255 * gk;
    }
    // (2026-12-30: most lights are too far off to reach, told by the distance across or down alone. A third of what the light cost was measuring how far)
    const flat = o.flat, pts = L.pts;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], pr = p.r, dx = p.x - x; if (dx > pr || dx < -pr) continue;
      const dy = ((flat ? (p.fy ?? Math.max(p.y, FLOOR_TOP + 4)) : p.y) - y) * (flat ? 2.4 : 1); if (dy > pr || dy < -pr || dx * dx + dy * dy > pr * pr * 1.000001) continue;
      const d = Math.hypot(dx, dy);
      if (d > pr) continue;
      const f = Math.pow(1 - d / pr, 2) * p.k, l = Math.hypot(dx, -(p.y - y), p.z) || 1;
      const nd = Math.max(0, (n[0] * dx + n[1] * (y - p.y) + n[2] * p.z) / l) * 0.8 + 0.2;
      r += p.col[0] / 255 * f * nd; g += p.col[1] / 255 * f * nd; b += p.col[2] / 255 * f * nd;
    }
    return [r, g, b];
  },

  // ---- a tone from a material's ramp for that light, dithered, tinted by the light's colour
  // R: a ramp (FL.ramp), lt: the light, depth: 0 near .. 1 far (haze), o.ao: 0..1 darkening (contact, crevices)
  tone(R, lt, x, y, o = {}) {
    const I = (lt[0] * 0.3 + lt[1] * 0.45 + lt[2] * 0.25) * (1 - (o.ao || 0) * 0.6), n = R.length;
    const v = clamp(I / 1.25 * (n - 1) + (o.bias || 0) + (bayer(x, y) - 0.5) * 0.7, 0, n - 1);
    const base = R[Math.round(v)], T = this.L.tint * (o.tint ?? 1), m = Math.max(0.05, I);
    let rr = base[0] * (1 - T + T * lt[0] / m), gg = base[1] * (1 - T + T * lt[1] / m), bb = base[2] * (1 - T + T * lt[2] / m);
    const d = o.depth || 0;
    if (d > 0) { const h = this.L.haze, k = d * d * 0.85; rr += (h[0] - rr) * k; gg += (h[1] - gg) * k; bb += (h[2] - bb) * k; }
    return packRGB(clamp(Math.round(rr), 0, 255), clamp(Math.round(gg), 0, 255), clamp(Math.round(bb), 0, 255));
  },

  // paints one pixel of a surface
  px(x, y, R, n, o = {}) {
    if (!o.noMark) { const c = this.c, X = Math.round(x) + c.M, Y = Math.round(y) + c.M; if (X >= 0 && Y >= 0 && X < c.W && Y < c.H) this.om[Y * c.W + X] = 1; }
    if (o.emit) { this.c.put(x, y, PK(o.emit)); return; }
    this.c.put(x, y, this.tone(R, this.light(n, x, y, o), x, y, o));
  },

  // ---- ramps: seven tones of one material, hue-shifted. base: the material's middle colour.
  // o.cold: light toward ice, not cream; o.sat: how much the shadows go toward plum
  ramp(base, o = {}) {
    const b = hexRGB(base), sh = hexRGB(o.shadow || '#2a1838'), li = hexRGB(o.cold ? '#eef4ff' : o.light || '#fff2d8'), N = 7, out = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), v = 0.32 + t * 1.05;
      let c = b.map(q => q * v);
      c = mixRGB(c, sh, Math.pow(1 - t, 2) * (o.sat ?? 0.45));
      c = mixRGB(c, li, Math.pow(t, 2.2) * (o.glow ?? 0.32));
      out.push(c.map(q => clamp(Math.round(q), 0, 255)));
    }
    return out;
  },

  // ---- reading back what is painted (for reflections and shading over)
  get(x, y) { const c = this.c; x = Math.round(x) + c.M; y = Math.round(y) + c.M; if (x < 0 || y < 0 || x >= c.W || y >= c.H) return null; const v = c.P[y * c.W + x]; return [v & 255, v >> 8 & 255, v >> 16 & 255]; },
  mark(x, y) { const c = this.c, X = Math.round(x) + c.M, Y = Math.round(y) + c.M; if (X >= 0 && Y >= 0 && X < c.W && Y < c.H) this.om[Y * c.W + X] = 1; },
  put(x, y, col) { this.c.put(x, y, col); this.mark(x, y); },
  blend(x, y, rgb, a) { if (typeof fieldShade === 'function') fieldShade(this.c, x, y, a, rgb); },
};

// ---------------------------------------------------------------- the materials every field shares
const MAT = {};
function matGet(name, base, o) { return MAT[name] || (MAT[name] = FL.ramp(base, o)); }

// ---------------------------------------------------------------- shapes

// A rounded mass (a boulder, a bush, a cloud): an ellipse whose normal bulges out of the screen, with lumps.
// o: depth, lumps (0..1), moss (a ramp laid on what faces up), snow (likewise, more of it), seed, ao (at the foot)
function flRock(cx, cy, rx, ry, R, o = {}) {
  const s = o.seed || 1, lump = o.lumps ?? 0.5;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const wob = 1 + lump * 0.16 * (Math.sin(Math.atan2(v, u) * 5 + s) + 0.6 * Math.sin(Math.atan2(v, u) * 11 + s * 3));
    const d2 = (u * u + v * v) / (wob * wob); if (d2 > 1) continue;
    if (o.flatBase && v > 0.55) continue;
    // facets: the normal bent by a lumpy noise so the stone reads as planes, not a ball
    const fx = (hash2(Math.floor((x + s * 13) / 5), Math.floor(y / 4), 701 + s) - 0.5) * lump * 0.9, fy = (hash2(Math.floor(x / 5), Math.floor((y + s * 7) / 4), 703 + s) - 0.5) * lump * 0.7;
    let n = [u + fx, -v + fy, Math.sqrt(Math.max(0.02, 1 - d2)) * 0.8]; const l = Math.hypot(...n); n = n.map(q => q / l);
    let RR = R;
    if (o.snow && n[1] > 0.25 - hash2(x >> 1, y >> 1, 705) * 0.25) RR = o.snow;
    else if (o.moss && n[1] > 0.45 - hash2(x >> 1, y >> 1, 707) * 0.35) RR = o.moss;
    const edge = d2 > 0.86 ? 0.35 : 0;
    FL.px(x, y, RR, n, { depth: o.depth, ao: (v > 0.5 ? (v - 0.5) * (o.ao ?? 0.9) : 0) + edge * (n[1] < 0 ? 1 : 0.2) });
  }
}

// A round column standing from base to top: lit round, with o.bands (y offsets from the top that are a band of
// o.bandR, e.g. gold), o.flutes, a wider foot and cap, o.broken (a jagged top), o.ivy
function flColumn(cx, top, base, r, R, o = {}) {
  const s = o.seed || 1;
  const prof = y => { const t = y - top, b = base - y; return r + (t < 4 ? 2 : t < 6 ? 1 : 0) * (o.cap === false ? 0 : 1) + (b < 5 ? 2 : b < 8 ? 1 : 0); };
  for (let y = top; y < base; y++) {
    const w = prof(y), jag = o.broken && y - top < o.broken ? Math.round((hash2(cx, y, 711 + s) - 0.3) * o.broken * 1.5) : 0;
    for (let x = -w; x <= w; x++) {
      if (o.broken && y - top < o.broken && Math.abs(x + jag) > w * (y - top + 1) / (o.broken + 1) + hash2(x, y, 713) * 3) continue;
      const u = x / (w + 0.5), flute = o.flutes ? Math.sin(u * o.flutes * Math.PI) * 0.18 : 0;
      let n = [u + flute, (y - top < 3 && o.cap !== false) ? 0.7 : 0, Math.sqrt(Math.max(0, 1 - u * u))]; const l = Math.hypot(...n); n = n.map(q => q / l);
      let RR = R;
      const band = o.bands && o.bands.some(b => y - top >= b && y - top < b + (o.bandW || 2));
      if (band) RR = o.bandR;
      if ((y - top) % (o.course || 18) === 0 && !band && y - top > 4) { FL.px(cx + x, y, R, n, { depth: o.depth, ao: 0.6 }); continue; }
      FL.px(cx + x, y, RR, n, { depth: o.depth, ao: (base - y < 3 ? 0.5 : 0) + (Math.abs(u) > 0.92 ? 0.25 : 0) });
    }
  }
  if (o.ivy) flIvy(cx - r, top + (o.broken || 0), r * 2, Math.round((base - top) * (o.ivy || 0.5)), o.ivyR || MAT.ivy, s, o.depth);
}

// Ivy hanging down from a top edge: strands with leaves that catch the light
function flIvy(x0, y0, w, len, R, seed = 1, depth = 0) {
  for (let k = 0; k < Math.max(2, w / 3); k++) {
    const sx = x0 + Math.floor(hash2(k, seed, 721) * w), L = Math.floor(len * (0.3 + 0.7 * hash2(k, seed, 723)));
    for (let j = 0; j < L; j++) {
      const xx = sx + Math.round(Math.sin(j * 0.25 + k) * 1.3);
      FL.px(xx, y0 + j, R, [0, 0, 1], { depth, bias: -1.5 });
      if (hash2(j, sx, 725) < 0.55) { const side = hash2(j, k, 727) < 0.5 ? -1 : 1; FL.px(xx + side, y0 + j, R, [side * 0.6, 0.5, 0.6], { depth }); }
    }
  }
}

// A wall of separate stones, each bevelled (its edges turn toward their own sides) so it catches the light along
// its top and the side facing the light. o: course (row height), len (stone length), mortarR, depth, moss, wet,
// seed, skip(x, y) (an opening: return true to leave a pixel)
function flMasonry(x0, y0, w, h, R, o = {}) {
  const H = o.course || 8, W = o.len || 14, s = o.seed || 1;
  for (let y = y0; y < y0 + h; y++) {
    const row = Math.floor((y - y0) / H), ry = (y - y0) % H, off = (row % 2) * (W >> 1) + Math.floor(hash2(row, s, 731) * 4);
    for (let x = x0; x < x0 + w; x++) {
      if (o.skip && o.skip(x, y)) continue;
      const col = Math.floor((x - x0 + off) / W), rx = (x - x0 + off) % W, sw = W - (hash2(col, row, 733 + s) < 0.25 ? 3 : 0);
      if (ry === H - 1 || rx === 0 || rx >= sw) { FL.px(x, y, o.mortarR || R, [0, 0, 1], { depth: o.depth, bias: -2.2, ao: 0.6 }); continue; }
      // the bevel: near an edge the face turns toward that edge
      const bt = ry < 2 ? 0.7 : ry > H - 3 ? -0.6 : 0, bl = rx < 2 ? -0.6 : rx > sw - 3 ? 0.6 : 0;
      const pit = hash2(x, y, 735 + s) < 0.05 ? 0.25 : 0;
      let n = [bl + (hash2(col, row, 737) - 0.5) * 0.3, bt + (hash2(row, col, 739) - 0.5) * 0.2, 1]; const l = Math.hypot(...n); n = n.map(q => q / l);
      let RR = R;
      if (o.moss && (hash2(x >> 1, y >> 1, 741 + s) < o.moss * (ry < 3 ? 1.6 : 0.4))) RR = MAT.moss;
      FL.px(x, y, RR, n, { depth: o.depth, ao: pit + (o.aoAt ? o.aoAt(x, y) : 0), bias: (hash2(col, row, 743 + s) - 0.5) * 1.2 });
    }
  }
}

// A round arch opening, for flMasonry's skip: true inside the opening
const flArchHole = (cx, springY, r, footY) => (x, y) => (y >= springY && y < footY && Math.abs(x - cx) < r) || (y < springY && Math.hypot(x - cx, (y - springY) * 1.05) < r);
// The arch's ring of wedge stones round its opening, lit like the rest
function flArchRing(cx, springY, r, R, o = {}) {
  const t = o.thick || 6;
  for (let y = Math.floor(springY - r - t); y <= springY; y++) for (let x = Math.floor(cx - r - t); x <= cx + r + t; x++) {
    const d = Math.hypot(x - cx, (y - springY) * 1.05); if (d < r || d > r + t) continue;
    const a = Math.atan2(springY - y, x - cx), wedge = Math.floor(a / (Math.PI / (o.n || 9))), ka = (a / (Math.PI / (o.n || 9))) % 1;
    if (ka < 0.08) { FL.px(x, y, o.mortarR || R, [0, 0, 1], { depth: o.depth, bias: -2, ao: 0.5 }); continue; }
    const rad = (d - r) / t, nn = [Math.cos(a) * (rad < 0.3 ? -0.5 : rad > 0.7 ? 0.5 : 0), Math.sin(a) * (rad < 0.3 ? -0.5 : rad > 0.7 ? 0.5 : 0), 1];
    const l = Math.hypot(...nn);
    FL.px(x, y, R, nn.map(q => q / l), { depth: o.depth, bias: (hash2(wedge, 1, 751) - 0.5) });
  }
}

// A box seen from the front and a little above: a front face and a top face (o.topH tall), each its own normal.
// For steps, blocks, plinths, crates. o: topR (a different top), depth, bevel
function flBox(x0, y0, w, h, R, o = {}) {
  const th = o.topH ?? 3;
  for (let y = y0 - th; y < y0; y++) for (let x = x0; x < x0 + w; x++) FL.px(x, y, o.topR || R, [0, 0.9, 0.45], { depth: o.depth, ao: o.topAo });
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const e = x - x0 < 1 ? [-0.5, 0, 1] : x0 + w - x <= 1 ? [0.5, 0, 1] : y - y0 < 1 ? [0, 0.6, 1] : [0, 0, 1];
    const l = Math.hypot(...e);
    FL.px(x, y, R, e.map(q => q / l), { depth: o.depth, ao: (y0 + h - y < 3 ? 0.4 : 0) + (o.aoAt ? o.aoAt(x, y) : 0) });
  }
}

// A mountain range shaded by slope: its crest from crest(x), and inside it ridges that branch down from the peaks,
// each with a face toward the key light and one away. o: depth, snow (ramp for the high faces), snowLine, seed, rim
function flMountains(crest, yEnd, R, o = {}) {
  const s = o.seed || 1, c = FL.c;
  for (let x = -c.M; x < AW + c.M; x++) {
    const y0 = Math.round(crest(x));
    for (let y = Math.max(y0, -c.M); y < yEnd; y++) {
      const dy = y - y0;
      // a gully pattern: ridges that run down and outward from the crest, so faces alternate
      const g = Math.sin((x + dy * (0.6 + 0.4 * Math.sin(x * 0.013 + s))) * (0.09 + 0.03 * Math.sin(x * 0.007 + s * 2)) + s) + 0.5 * Math.sin((x - dy * 0.8) * 0.21 + s * 3);
      const slope = (crest(x + 2) - crest(x - 2)) / 4;
      let n = [clamp(-slope * 1.4, -1, 1) * Math.max(0, 1 - dy / 30) + g * 0.55, 0.45 - dy / 120, 0.7]; const l = Math.hypot(...n); n = n.map(q => q / l);
      let RR = R;
      if (o.snow && (dy < (o.snowLine || 8) + hash2(x >> 2, s, 761) * 6 || (dy < (o.snowLine || 8) * 2.5 && g > 0.6 && hash2(x >> 1, y >> 1, 763) < 0.7))) RR = o.snow;
      FL.px(x, y, RR, n, { depth: (o.depth || 0) + Math.min(0.12, dy / 400) * 0, ao: o.footAo ? Math.max(0, (y - (yEnd - 10)) / 10) * 0.5 : 0 });
    }
    // the rim the key light catches along the crest
    if (o.rim && hash2(x >> 1, s, 765) < o.rim) c.put(x, y0, PK(o.rimCol || '#ffe0c0'));
  }
}

// A conifer: tiers of needle masses, each tier lit on its top and the key light's side, snow on the tiers if given
function flPine(px, base, h, R, o = {}) {
  const tiers = Math.max(3, Math.round(h / 7));
  for (let y = 0; y < h; y++) {
    const v = y / h, ti = Math.floor(v * tiers), tv = v * tiers - ti, w = Math.round((0.12 + v * 0.88) * h * (o.wide || 0.3) * (0.55 + 0.45 * tv));
    for (let x = -w; x <= w; x++) {
      if (Math.abs(x) === w && hash2(x, y, 771 + px) < 0.5) continue;          // ragged needle edge
      const u = x / (w + 0.5);
      let n = [u * 0.8, 0.8 - tv * 1.2, 0.6]; const l = Math.hypot(...n); n = n.map(q => q / l);
      let RR = R;
      if (o.snow && tv < 0.35 && hash2(px + x, y, 773) < 0.75) RR = o.snow;
      FL.px(px + x, base - h + y, RR, n, { depth: o.depth, ao: tv > 0.8 ? 0.4 : 0 });
    }
  }
  for (let y = 0; y < Math.max(2, h * 0.08); y++) FL.px(px, base + y, o.trunk || MAT.bark, [0, 0, 1], { depth: o.depth, bias: -1 });
}

// A leafy crown (maple, oak): clumps, each a small lit ball of leaves, so the crown has a sunny side and an inside.
// clumps: [[x, y, r], ...]. o: leaf (a pixel pattern of leaves) on
function flCrown(clumps, R, o = {}) {
  for (const [cx, cy, r] of clumps) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) {
    const u = (x - cx) / (r * 1.2), v = (y - cy) / r, d = u * u + v * v;
    const ragged = hash2(x, y, 781) * 0.35; if (d > 1 - ragged * (d > 0.6 ? 1 : 0)) continue;
    if (hash2(x >> 1, y >> 1, 783) < 0.08 && d > 0.4) continue;          // holes the sky shows through
    let n = [u, -v, Math.sqrt(Math.max(0.05, 1 - d))]; const l = Math.hypot(...n); n = n.map(q => q / l);
    FL.px(x, y, R, n, { depth: o.depth, bias: (hash2(x >> 1, y, 785) - 0.5) * 1.6 });
  }
}

// A sky painted from the key light: brightest round the light, dithered bands, no flat fill.
function flSky(c, stops, y0, y1, glow) {
  fieldSky(c, stops, y0, y1);
  if (glow) for (let y = y0; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const d = Math.hypot((x - glow.x) / glow.rx, (y - glow.y) / glow.ry); if (d > 1) continue;
    if (bayer(x, y) < Math.pow(1 - d, 1.6) * glow.a) c.put(x, y, PK(d < glow.core ? glow.c2 : glow.c1));
  }
}

// Clouds as lit volumes: puffs of rounded masses, lit on the key light's side and from below by the horizon glow.
// list: [[cx, cy, w, h, seed], ...]
function flClouds(list, R, o = {}) {
  for (const [cx, cy, w, h, s] of list) {
    const puffs = Math.max(3, Math.round(w / (h * 1.2)));
    for (let i = 0; i < puffs; i++) {
      const u = i / (puffs - 1) - 0.5, pr = h * (0.6 + 0.5 * Math.cos(u * Math.PI)) * (0.8 + 0.4 * hash2(i, s, 791));
      const px = cx + u * w, py = cy - pr * 0.35 + (hash2(s, i, 793) - 0.5) * h * 0.3;
      for (let y = Math.floor(py - pr); y <= py + pr * 0.5; y++) for (let x = Math.floor(px - pr * 1.6); x <= px + pr * 1.6; x++) {
        const a = (x - px) / (pr * 1.6), b = (y - py) / pr, d = a * a + b * b; if (d > 1) continue;
        if (d > 0.7 && bayer(x, y) < (d - 0.7) / 0.3) continue;          // soft, dithered edges
        let n = [a, -b * 0.8 - (o.under || 0) * (b > 0 ? 1 : 0), Math.sqrt(Math.max(0.05, 1 - d))]; const l = Math.hypot(...n); n = n.map(q => q / l);
        FL.px(x, y, R, n, { depth: o.depth, tint: 1.2 });
      }
    }
  }
}

// ---------------------------------------------------------------- the floor

// Lays the floor in perspective. stone(u, v) gives, for a point of the floor plane (u across in floor units, v from
// the back edge toward the viewer), what is there: { R (ramp), n (normal), ao, bias } or null to leave the pixel.
// o.vp: the far point the joints run to (x); o.near, o.far: scale of the floor at the front and back
function flFloor(stone, o = {}) {
  const c = FL.c, vp = o.vp ?? 320, far = o.far ?? 0.55, near = o.near ?? 1.5, y0 = FLOOR_TOP, y1 = AH + c.M;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0), sc = far + (near - far) * t;
    // v: depth along the floor; integral of 1/scale, so rows grow toward the camera
    const v = (Math.log(far + (near - far) * t) - Math.log(far)) / (near - far) * (y1 - y0);
    for (let x = -c.M; x < AW + c.M; x++) {
      const u = (x - vp) / sc;
      const s = stone(u, v, x, y, sc); if (!s) continue;
      FL.px(x, y, s.R, s.n || [0, 1, 0.3], { flat: true, noMark: true, wet: o.wet ?? 0, ao: s.ao || 0, bias: s.bias, depth: s.depth });
    }
  }
}

// Flagstones for flFloor: irregular slabs in rows, each bevelled, some split. Returns a stone(u, v) function.
// o: w, h (slab size in floor units), R (ramps to choose from), joint (ramp), moss, seed, worn (x where it is worn
// paler: the middle), wet
function flFlags(o) {
  const W0 = o.w || 34, H = o.h || 16, s = o.seed || 1, Rs = o.R;
  return (u, v, x, y, sc) => {
    const row = Math.floor(v / H), rv = v - row * H, W = W0 * (0.7 + 0.6 * hash2(row, s, 817)), off = hash2(row, s, 801) * W;
    const col = Math.floor((u + off) / W), ru = u + off - col * W;
    // a split slab: two halves
    const split = hash2(col, row, 803 + s) < 0.25, cut = W * (0.35 + hash2(row, col, 805) * 0.3);
    const jw = 1.2 / sc;
    const inJoint = rv < jw || ru < jw || (split && Math.abs(ru - cut) < jw * 0.8);
    const mid = 1 - clamp(Math.hypot((x - 320) / 270, (y - FIGHT_Y) / 75), 0, 1);
    if (inJoint) {
      if (o.moss && mid < 0.5 && hash2(x, y, 807) < (0.5 - mid) * o.moss) return { R: MAT.moss, n: [0, 1, 0.3] };
      return { R: o.joint || Rs[0], n: [0, 1, 0.2], bias: -2.5, ao: 0.5 };
    }
    const part = split && ru > cut ? 1 : 0, id = col * 7 + part * 3 + row * 13;
    const R = Rs[Math.floor(hash2(id, row, 809 + s) * Rs.length)];
    // bevel toward the slab's own edges, and a tilt per slab (old paving is never flat)
    const e0 = rv < jw + 1.6 / sc ? 0.6 : (H - rv) < 1.8 / sc ? -0.5 : 0, e1 = ru < jw + 1.6 / sc ? -0.45 : 0;
    const n = [e1 + (hash2(id, 1, 811) - 0.5) * 0.4, 1, 0.35 + e0 + (hash2(id, 2, 811) - 0.5) * 0.35];
    const l = Math.hypot(...n);
    const pit = hash2(Math.floor(u * 2), Math.floor(v * 2), 813 + s) < 0.04 ? 0.3 : 0;
    return { R, n: n.map(q => q / l), ao: pit, bias: (hash2(id, 3, 815) - 0.5) * 1.1 + (o.worn ? mid * o.worn : 0) };
  };
}

// ---------------------------------------------------------------- shadows, reflections, haze

// A shadow thrown on the floor by something standing at (x0..x1) on floor row y, h tall: the footprint dragged
// along the field's shadow direction, soft at its far end. a: how dark
function flShadow(x0, x1, y, h, a = 1, vec) {
  const L = FL.L, [sx, sy] = vec || (L.shadowFrom ? flShadowDir((x0 + x1) / 2, y) : L.shadowVec), len = h, c = FL.c;
  for (let t = 0; t <= len; t += 0.5) {
    const k = 1 - t / len, yy = y + sy * t, w = (x1 - x0) * (0.9 + 0.2 * k);
    if (yy < FLOOR_TOP) continue;
    for (let x = Math.floor(x0 + sx * t); x <= x0 + sx * t + w; x++) {
      const i = (Math.round(yy) + c.M) * c.W + x + c.M; if (i < 0 || i >= FL.sh.length) continue;
      FL.sh[i] = Math.max(FL.sh[i], a * (0.35 + 0.65 * k));
    }
  }
}
// When the key light is a low sun on the horizon (lit.shadowFrom: [x, y]), every shadow points away from it, so
// they fan out across the floor as they do at sunset
function flShadowDir(x, y) { const [lx, ly] = FL.L.shadowFrom, dx = x - lx, dy = Math.max(30, y - ly), l = Math.hypot(dx, dy); return [dx / l * 0.9, dy / l * 0.75]; }
// Lays the shadow mask on the floor as a dithered, hue-shifted darkening (after the floor is painted)
function flShadowsApply() {
  const c = FL.c, col = FL.L.shadowCol;
  for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const v = FL.sh[(y + c.M) * c.W + x + c.M]; if (v > 0.01) fieldShade(c, x, y, v * FL.L.shadowA, col);
  }
}

// The scene above a line, mirrored into a surface below it (still water, wet stone, ice). o: a (how much),
// ripple (pixels of sway), tint ([r,g,b] the surface's own colour), y0, y1 (the surface), x0, x1, mask(x, y)
function flReflect(line, y0, y1, o = {}) {
  const c = FL.c, a = o.a ?? 0.5, tint = o.tint || [40, 50, 80], x0 = o.x0 ?? -c.M, x1 = o.x1 ?? AW + c.M;
  const src = new Uint32Array(c.P);          // read from what was there before
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (o.mask && !o.mask(x, y)) continue;
    if (FL.om[(y + c.M) * c.W + x + c.M]) continue;          // something solid stands here: it is not the surface
    const d = y - line, sy = line - d * (o.squash || 1), sx = x + Math.round(Math.sin(y * 0.7 + x * 0.05) * (o.ripple || 0) * Math.min(1, d / 30));
    const X = sx + c.M, Y = Math.round(sy) + c.M; if (X < 0 || Y < 0 || X >= c.W || Y >= c.H) continue;
    const r = src[Y * c.W + X], here = src[(y + c.M) * c.W + x + c.M];
    const k = a * Math.max(0, 1 - d / (o.fade || 200));
    if (bayer(x, y) > k * 1.6) continue;
    const mix = (q, sh) => Math.round(((r >> sh & 255) * 0.7 + tint[sh / 8] * 0.3) * k + (here >> sh & 255) * (1 - k));
    c.P[(y + c.M) * c.W + x + c.M] = packRGB(mix(0, 0), mix(8, 8), mix(16, 16));
  }
}

// The rim: every solid thing's edge that faces a light behind it catches that light in a thin line, the way
// things are outlined against a sunset (or a fire, or the moon). from: [x, y] where the light is (or a direction
// [dx, dy] with dir: true); col; a (0..1); y0, y1: the band of the picture to do; w: how thick (1 or 2)
function flRim(from, col, a, o = {}) {
  const c = FL.c, y0 = o.y0 ?? -c.M, y1 = o.y1 ?? FLOOR_TOP, out = new Uint32Array(c.P), w = o.w || 1;
  for (let y = y0; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const i = (y + c.M) * c.W + x + c.M; if (!FL.om[i]) continue;
    let dx, dy; if (o.dir) [dx, dy] = from; else { dx = from[0] - x; dy = from[1] - y; }
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    let edge = 0;
    for (let k = 1; k <= w; k++) { const X = Math.round(x + dx * k * 1.5) + c.M, Y = Math.round(y + dy * k * 1.5) + c.M; if (X < 0 || Y < 0 || X >= c.W || Y >= c.H || !FL.om[Y * c.W + X]) { edge = 1 - (k - 1) / w; break; } }
    if (!edge) continue;
    const v = c.P[i], k = a * edge * (o.fade ? Math.max(0, 1 - Math.hypot(from[0] - x, from[1] - y) / o.fade) : 1); if (k <= 0) continue;
    out[i] = packRGB(Math.round((v & 255) + (col[0] - (v & 255)) * k), Math.round((v >> 8 & 255) + (col[1] - (v >> 8 & 255)) * k), Math.round((v >> 16 & 255) + (col[2] - (v >> 16 & 255)) * k));
  }
  c.P.set(out);
}

// The light pools of the field's point lights laid onto the floor (soft, coloured): baked so the floor itself shows
// where each lantern stands
function flPools() {
  for (const p of FL.L.pts) if (p.pool !== false && p.y > 100) fieldPool(FL.c, p.x, Math.max(FLOOR_TOP + 10, p.y + (p.poolDy ?? 40)), p.r * 0.7, p.r * 0.16, p.col, 0.16 * p.k);
}

// (2026-12-22) Holds the brightest paint down, rows y0 to y1: past `top` a colour keeps only `k` of what it has over it, its hue the
// same. A fight adds light and bloom on top of the painting, so a floor painted near white burns out in one.
function flKnee(y0, y1, top, k) {
  const c = FL.c; for (let y = Math.max(-c.M, y0); y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const i = (y + c.M) * c.W + x + c.M, v = c.P[i], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, m = Math.max(r, g, b); if (m <= top) continue;
    const s = (top + (m - top) * k) / m; c.P[i] = packRGB(Math.round(r * s), Math.round(g * s), Math.round(b * s));
  }
}

// After painting: the field's lights go to the fight's light map (lanterns flicker and rim the fighters; the rest
// are pools), so the light that was painted and the light that moves agree.
function flToStage(F) {
  const P = F.lit.points || [];
  F.lanterns = P.filter(p => p.flame).map(p => ({ x: p.x, y: p.y }));
  F.lights = P.filter(p => !p.flame && p.stage !== false).map(p => ({ x: p.x, y: p.y, r: p.r * 1.2, col: p.col, a: Math.min(0.6, 0.3 * p.k) }));
}
