'use strict';
// (v0.36.0) The fields a fight can be in (docs/plan/done/11-fields.md). The user: "can we also get various backgrounds
// suited for various fields? the shell monster being in town is a bit weird no?"
//
// Every field keeps the same floor plane (FLOOR_TOP, FIGHT_Y), so fighters, shadows and effects sit the same way in
// all of them. What changes is everything behind and under them, the light and the air. Rules for every field:
//   - the fight band (the floor round FIGHT_Y) is mid-light and quiet, so dark monsters and bright effects read on it;
//     the detail goes to the edges and the back;
//   - far things are paler and bluer (haze), near things darker and warmer, and a blurred silhouette in front;
//   - one or two warm light sources the fighters can be rim-lit by;
//   - outdoors, the burning wound in the sky is always somewhere above: the goal of the climb, bigger as you go.

// A canvas to paint a field on, at art resolution with the stage's margin.
function fieldCanvas() {
  const M = Stage.M, W = AW + M * 2, H = AH + M * 2;
  const img = new ImageData(W, H), P = new Uint32Array(img.data.buffer);
  const put = (x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = c; };
  const fill = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const done = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(img, 0, 0); return c; };
  return { M, W, H, P, put, fill, done };
}
const fMix = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)).map(Math.round));
const fTone = (hex, k, lift = 0) => packRGB(...hexRGB(hex).map(v => Math.round(clamp((v + lift) * k, 0, 255))));

// A sky in dithered bands: stops [[0..1, hex], ...] from y0 to y1.
function fieldSky(c, stops, y0, y1, bands = 20) {
  const at = t => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return fMix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return PK(stops[stops.length - 1][1]); };
  const B = []; for (let i = 0; i < bands; i++) B.push(at(i / (bands - 1)));
  for (let y = y0; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const t = clamp((y - y0) / (y1 - y0), 0, 1);
    c.put(x, y, B[clamp(Math.floor(t * (bands - 1) + bayer(x, y) * 0.9), 0, bands - 1)]);
  }
}
// A ridge of mountains, top colour fading to the low colour toward its foot. sharp: peaks, not hills.
function fieldRidge(c, base, amp, s, top, low, yEnd, sharp = 0, fade = 26) {
  for (let x = -c.M; x < AW + c.M; x++) {
    const w = 0.55 * Math.sin(x * 0.021 + s) + 0.3 * Math.sin(x * 0.057 + s * 3) + 0.15 * Math.sin(x * 0.13 + s * 5);
    const pk = sharp ? sharp * (1 - Math.abs(Math.sin(x * 0.034 + s * 2))) * (0.6 + 0.4 * Math.sin(x * 0.011 + s)) : 0;
    const y0 = Math.round(base - amp * (w + pk) - (hash2(x >> 2, s, 3) < 0.5 ? 1 : 0));
    for (let y = y0; y < yEnd; y++) c.put(x, y, bayer(x, y) < (y - y0) / fade ? PK(low) : PK(top));
  }
}
// A band of mist laid over what is there: dithered, thickest at its middle.
function fieldMist(c, y0, y1, hex, dens = 0.5) {
  const col = PK(hex);
  for (let y = y0; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const k = Math.sin(Math.PI * (y - y0) / (y1 - y0)) * dens * (0.7 + 0.3 * Math.sin(x * 0.02 + y * 0.3));
    if (bayer(x, y) < k) c.put(x, y, col);
  }
}
// The wound in the sky: a burning tear, white at its heart, with a dim red glow round it. size 1 is area 1's.
// (v0.89.1, plan 43, sheet C15) Redrawn after the user's sheet: a long tear lying across the sky (no longer a slash
// standing up), pinched to points at both ends that trail off in thin red lines; a pale gold heart in knots along its
// middle; round it a ragged crimson rim of flame licks, each lick swept out toward the nearer end, a few of them long.
// The same place and about the same reach as before (80 long at size 1). Each one is noted (fieldWound.rec, kept by
// Stage.use with its field) so it can be made to breathe each frame (WoundLive, below).
function fieldWound(c, cx, cy, size, glowCol = '#8a3448') {
  const R = 70 * size, Lh = 40 * size, Hc = 2.6 * size + 0.6, Hr = 7.5 * size + 1.5, tilt = -0.07, ct = Math.cos(tilt), st = Math.sin(tilt);
  // the dim glow round it, wider than tall like the tear
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x / 1.25, y * 1.35);
    if (d < R && bayer(cx + x, cy + y) < Math.pow(1 - d / R, 2.2) * 0.3) c.put(cx + x, cy + y, PK(glowCol));
  }
  const sp = Math.max(2.5, 5 * size);          // how far apart the licks of the rim stand
  const HEART = ['#fff8e4', '#ffeaa4', '#ffc062'], RIM = ['#ffa040', '#f04a20', '#c81a1c', '#82101a'];
  const X = Math.ceil(Lh * 1.25 + 2), Y = Math.ceil(Hc + Hr * 2.4 + 3), on = new Uint8Array((X * 2 + 1) * (Y * 2 + 1));          // (on: which pixels are the tear's own)
  for (let y = -Y; y <= Y; y++) for (let x = -X; x <= X; x++) {
    const s = x * ct + y * st, v = -x * st + y * ct, k = s / Lh, side = v < 0 ? 0 : 1, av = Math.abs(v);
    let col = null;
    if (Math.abs(k) < 1) {
      const e = 1 - k * k;
      const hc = Hc * Math.pow(e, 1.3) * (0.72 + 0.28 * Math.sin(s * 0.33 / Math.max(0.5, size) + 1.3));          // the heart, in knots
      // the licks: a sawtooth whose points sweep out toward the nearer end; now and then a long one
      const idx = Math.floor((s + Lh * 2) / sp), f = (s + Lh * 2) / sp - idx, tri = k > 0 ? 1 - f : f;
      const long = hash2(idx, side, 709) < 0.22 ? 2.4 : 1, hh = (0.35 + hash2(idx, side, 707) * 1.1) * long;
      const ho = hc + Hr * Math.pow(e, 0.8) * (0.4 + 0.7 * hh * Math.pow(tri, 1.4));
      if (av < hc) { const a = av / Math.max(0.4, hc); col = a < 0.38 ? HEART[0] : a < 0.72 ? HEART[1] : HEART[2]; }
      else if (av < ho) {
        const b = (av - hc) / Math.max(0.5, ho - hc);
        if (!(b > 0.86 && bayer(cx + x, cy + y) > 0.55)) col = b < 0.14 ? RIM[0] : b < 0.36 ? RIM[1] : b < 0.66 ? RIM[2] : RIM[3];
      }
    } else if (Math.abs(k) < 1.22 && av < 0.9 - (Math.abs(k) - 1) * 2.5 && bayer(cx + x, cy + y) < 1.3 - Math.abs(k)) col = (Math.abs(k) < 1.1 ? RIM[2] : RIM[3]);          // the thin red lines it trails
    if (col) { c.put(cx + x, cy + y, PK(col)); on[(y + Y) * (X * 2 + 1) + x + X] = 1; }
  }
  if (fieldWound.rec) fieldWound.rec.push({ cx, cy, size, X, Y, on });
}
fieldWound.rec = null;

// (v0.89.1, plan 43, sheet C15) The wound alive: it breathes slowly, its light bleeding off it into the sky, its rim
// flickering like the flame it is, and now and then a few embers drip from its lower lip, cooling as they fall. It
// works from the field's finished picture, so only what shows of the tear moves (a cloud, a lid or a storm laid over
// it keeps it hidden). The very big one at the Torn Sky has its own (FLB_ANIM.tornsky) and is left alone.
const WoundLive = {
  // the visible tear of each wound in this field, read once off the painted picture
  of() {
    const c = typeof Stage !== 'undefined' && Stage.field && Stage.cache[Stage.field];
    if (!c || !c.wounds || !Stage.bg) return null;
    if (c.wl) return c.wl;
    const M = Stage.M, out = [];
    for (const w of c.wounds) {
      if (w.size >= 3) continue;
      const x0 = Math.round(w.cx - w.X), y0 = Math.round(w.cy - w.Y), W = w.X * 2 + 1, H = w.Y * 2 + 1;
      let D;
      try { D = Stage.bg.getContext('2d').getImageData(x0 + M, y0 + M, W, H).data; } catch (e) { continue; }
      const heart = document.createElement('canvas'), rim = document.createElement('canvas');
      heart.width = rim.width = W; heart.height = rim.height = H;
      const hi = heart.getContext('2d').createImageData(W, H), ri = rim.getContext('2d').createImageData(W, H), lip = [];
      const kind = i => { if (w.on && !w.on[i >> 2]) return 0; const r = D[i], g = D[i + 1], b = D[i + 2]; return r > 225 && g > 140 ? 2 : r > 70 && r > g * 1.6 && r > b * 1.3 ? 1 : 0; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4, k = kind(i); if (!k) continue;
        const T = k === 2 ? hi : ri; T.data[i] = D[i]; T.data[i + 1] = D[i + 1]; T.data[i + 2] = D[i + 2]; T.data[i + 3] = 255;
        if (y > H / 2 && (y === H - 1 || !kind(i + W * 4))) lip.push([x0 + x, y0 + y]);          // the lower lip, where embers drip from
      }
      heart.getContext('2d').putImageData(hi, 0, 0); rim.getContext('2d').putImageData(ri, 0, 0);
      out.push({ w, x0, y0, heart, rim, lip, s: w.cx * 0.013 + w.cy * 0.07 });
    }
    return (c.wl = out);
  },
  // its breath: a slow swell (about five seconds), and every so often a deeper one
  breath(t, s) { const b = 0.5 + 0.5 * Math.sin(t * 1.21 + s); return b * b * (3 - 2 * b) * 0.8 + 0.6 * bump(((t + s * 3) % 13) / 13, 0.5, 0.1); },
  // embers dripping off the lower lip, behind the fighters (lit with the field)
  back(q, t) {
    const L = this.of(); if (!L) return;
    for (const o of L) {
      if (!o.lip.length) continue;
      const S = o.w.size, n = Math.round(2 + 3 * S), fall = 10 + 18 * S, deep = this.breath(t, o.s) > 0.9 ? 1 : 0;
      for (let i = 0; i < n + deep * 2; i++) {
        const P = 2.4 + hash2(i, 1, 1701) * 2.2, z = t / P + hash2(i, 2, 1701), cyc = Math.floor(z), ph = z - cyc;
        const src = o.lip[Math.floor(hash2(i, cyc, 1703) * o.lip.length)];
        const y = src[1] + 1 + Math.pow(ph, 1.5) * fall * (0.6 + 0.6 * hash2(i, cyc, 1705)), x = src[0] + Math.sin(ph * 3 + i) * 1.2 + ph * 3;
        const heat = 1 - ph, a = ph < 0.06 ? ph / 0.06 : ph > 0.8 ? (1 - ph) / 0.2 : 1;
        if (typeof faEmber === 'function') faEmber(q, x, y, 0.3, 1, heat * 0.9, a);
      }
    }
  },
  // the light: the heart swelling brighter, the rim flickering, light bleeding off into the sky round it
  glow(g, t) {
    const L = this.of(); if (!L) return;
    for (const o of L) {
      const S = o.w.size, b = this.breath(t, o.s), fl = 0.85 + 0.15 * Math.sin(t * 7.3 + o.s) * Math.sin(t * 4.1 + o.s * 2);
      g.save(); g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.04 + 0.13 * b; g.drawImage(o.heart, o.x0, o.y0);
      g.globalAlpha = (0.05 + 0.12 * b) * fl; g.drawImage(o.rim, o.x0 + (Math.sin(t * 5.3 + o.s) > 0.6 ? 1 : 0), o.y0 - (Math.sin(t * 3.7 + o.s) > 0.7 ? 1 : 0));
      g.restore();
      const rx = 64 * S + 10, ry = 22 * S + 6;
      g.globalAlpha = Math.min(1, 0.015 + 0.03 * b); g.drawImage(Light.grad([255, 110, 80]), o.w.cx - rx, o.w.cy - ry, rx * 2, ry * 2);
      g.globalAlpha = Math.min(1, 0.015 + 0.035 * b); g.drawImage(Light.grad([255, 220, 160]), o.w.cx - rx * 0.4, o.w.cy - ry * 0.3, rx * 0.8, ry * 0.6);
      g.globalAlpha = 1;
    }
  },
};
// Long flat clouds, lit from below in the given colours.
function fieldClouds(c, list, lit, mid, dark) {
  for (const [cx, cy, w, h, s] of list) for (let x = -w / 2; x < w / 2; x++) {
    const u = (x + w / 2) / w, lump = 0.55 + 0.45 * Math.sin(u * 19 + s) * Math.sin(u * 7 + s * 2);
    const top = Math.round(h * Math.sin(Math.PI * u) * (0.5 + 0.5 * lump)), low = Math.round(2 * Math.sin(Math.PI * u));
    for (let j = -top; j <= low; j++) {
      const k = (j + top) / (top + low + 1);
      c.put(Math.round(cx + x), cy + j, PK(k > 0.72 ? lit : k > 0.4 ? (bayer(x, j) < 0.5 ? mid : dark) : dark));
    }
  }
}
// The lantern the court uses, on a crooked post: warm glass in dark iron.
function fieldLantern(c, lx, ly) {
  const L = ['..iii..', '.iiiii.', '.igGgi.', 'igGWGgi', 'igGWGgi', 'igGGGgi', '.igGgi.', '.iiiii.', '..iii..', '...i...'];
  const C = { i: PK('#231d30'), g: PK('#c97c34'), G: PK('#e2a650'), W: PK('#f0cc88') };
  L.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) c.put(lx - 3 + i, ly + j, C[ch]); }));
}
function fieldPost(c, x, top, bot, lean, arm, col = '#4a3428', lit = '#8a6448') {
  for (let y = top; y < bot; y++) { const xx = x + Math.round(lean * (bot - y) / (bot - top)); c.put(xx, y, PK(col)); c.put(xx + 1, y, PK(col)); c.put(xx + 2, y, PK(y % 7 === 0 ? col : lit)); }
  const xt = x + lean;
  for (let i = 0; i <= Math.abs(arm); i++) { c.put(xt + Math.sign(arm) * i, top, PK(col)); c.put(xt + Math.sign(arm) * i, top + 1, PK(col)); }
  for (let y = top + 2; y < top + 6; y++) if (y % 2) c.put(xt + arm, y, PK('#3a3248'));
}
// Silhouettes along the bottom edge, which the lens blurs: tufts of grass, rocks, weed.
function fieldFront(c, kind) {
  const W = c.W, H = c.H, f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer);
  const dark = (typeof FRONT_DARK !== 'undefined' && FRONT_DARK[kind]) || (kind === 'tide' ? ['#0f1a20', '#142228', '#2a4a44'] : ['#16141e', '#1e1a26', '#3d4a3a']);          // (v0.39.0: more kinds, js/fields2.js)
  for (let x = 0; x < W; x++) {
    const edge = Math.min(x, W - 1 - x) / (W / 2), n = hash2(x >> 1, 0, 111);
    let tall = Math.round((1 - edge) * (1 - edge) * 30 * (0.35 + n) + (hash2(x, 1, 113) < 0.12 ? 6 : 0));
    // a rock or two in the corners
    const rk = Math.max(0, 1 - Math.abs(x - 40) / 46) * 26 + Math.max(0, 1 - Math.abs(x - (W - 60)) / 52) * 30;
    const rock = Math.round(Math.sqrt(Math.max(0, rk)) * 4.2);
    for (let j = 0; j < rock; j++) Q[(H - 1 - j) * W + x] = PK(j > rock - 2 ? dark[2] : dark[0]);
    const lean = Math.round((hash2(x >> 2, 2, 115) - 0.5) * 6);
    for (let j = 0; j < tall; j++) {
      const xx = x + Math.round(lean * j / Math.max(1, tall)), yy = H - 1 - j - Math.round(rock * 0.8);
      if (xx >= 0 && xx < W && yy >= 0) Q[yy * W + xx] = j > tall - 3 ? PK(dark[2]) : PK(hash2(x, j, 117) < 0.5 ? dark[0] : dark[1]);
    }
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(f, 0, 0); return cv;
}

const FIELDS = {
  // The Yard: the stone duelling court above the sea, where the master teaches (lessons, spars, the golem).
  yard: { name: 'The Yard', lanterns: [{ x: 119, y: 127 }, { x: 521, y: 127 }], sun: { x: 334, y: 152 }, amb: [0.62, 0.57, 0.68] },

  // The Cliff Road: area 1's fights. A ledge path on the mountain at dusk; the valley and the endless peaks behind,
  // mist between the ridges, a rock face rising on the left, a rope fence on the drop, two lanterns on posts, and
  // the wound burning high on the right.
  cliff: {
    name: 'The Cliff Road', lanterns: [{ x: 104, y: 120 }, { x: 548, y: 124 }], sun: { x: 486, y: 40 }, sunCol: [255, 150, 110], amb: [0.6, 0.53, 0.64],
    paint(S) {
      const c = fieldCanvas(), { put, fill } = c;
      fieldSky(c, [[0, '#171632'], [0.32, '#2e2752'], [0.58, '#64406a'], [0.8, '#b0605e'], [0.93, '#e09468'], [1, '#eeb07a']], -c.M, 168);
      fieldWound(c, 486, 40, 1);
      fieldClouds(c, [[110, 54, 140, 8, 1], [300, 38, 100, 6, 2], [560, 82, 120, 7, 3], [230, 96, 150, 8, 4], [420, 118, 120, 6, 5], [40, 122, 80, 5, 6]], '#e4906e', '#9a5a72', '#6a4466');
      // the endless peaks: far and pale, then nearer and darker, with mist lying between
      fieldRidge(c, 150, 26, 1.2, '#7a5a86', '#a87a8e', 172, 1.1, 30);
      fieldMist(c, 142, 164, '#c69aa4', 0.45);
      fieldRidge(c, 164, 18, 3.7, '#4c3a66', '#6e4e74', 178, 0.9, 22);
      fieldMist(c, 160, 180, '#a87a94', 0.4);
      fieldRidge(c, 178, 10, 5.3, '#33294c', '#46365c', 199, 0.6, 18);
      // the rock face on the left, rising out of frame: strata, lit on its right by the sunset
      const faceX = y => Math.round(150 - Math.pow(Math.max(0, 198 - y) / 198, 0.7) * 140 + Math.sin(y * 0.11) * 6 + (hash2(y >> 2, 1, 7) - 0.5) * 4);
      for (let y = -c.M; y < 199; y++) {
        const xe = faceX(y);
        for (let x = -c.M; x <= xe; x++) {
          const sy = y + Math.sin(x * 0.05) * 6 + x * 0.18, band = Math.floor(sy / 9), inB = sy - band * 9, n = hash2(x >> 1, y >> 1, 13);
          // chunky strata: each band a block, lit along its top ledge, shadowed under it, cracked into slabs
          const slab = Math.floor((x + band * 17) / (18 + (band & 3) * 6));
          let col = ['#3c3048', '#463854', '#3a2e44', '#4e4058'][(band + slab) & 3];
          if (inB < 1.2) col = hash2(slab, band, 15) < 0.75 ? '#8a6476' : '#6e5068'; else if (inB > 7.8) col = '#241c2e';
          else if ((x + band * 17) % (18 + (band & 3) * 6) === 0) col = '#2a2234';
          if (xe - x < 3) col = xe - x < 1 ? '#d08a72' : '#9a6466';
          else if (n < 0.06) col = '#2a2234'; else if (n > 0.95) col = '#6a5470';
          put(x, y, PK(col));
        }
      }
      // tufts of grass clinging to the face's ledges
      for (let y = 20; y < 196; y += 13) { const xe = faceX(y); for (let i = 0; i < 6; i++) if (hash2(y, i, 17) < 0.7) { put(xe - i, y, PK('#5a7a4a')); put(xe - i, y + 1, PK('#3c5640')); } }
      // pines on the far ledge to the right, wind-bent, dark against the haze
      for (const [px, py, h] of [[600, 196, 46], [628, 197, 58], [572, 197, 30], [462, 196, 22], [480, 196, 28]]) {
        for (let j = 0; j < h; j++) {
          const u = j / h, w = Math.round((1 - u) * h * 0.3 * (0.75 + 0.25 * ((j >> 2) % 2))), bend = Math.round(u * u * 5);
          for (let i = -w; i <= w; i++) put(px + i + bend, py - j, PK(i === w ? '#4a3a52' : '#221c30'));
        }
        fill(px, py - 4, 2, 4, PK('#2a2030'));
      }
      // the lip of the path: grass along the drop, and a rope fence on wooden posts
      for (let x = -c.M; x < AW + c.M; x++) {
        const h = 3 + Math.round(hash2(x, 0, 21) * 3);
        for (let y = 198 - h; y < 199; y++) put(x, y, PK(y === 198 - h ? '#6a8a52' : hash2(x, y, 5) < 0.3 ? '#455e40' : '#33483a'));
      }
      const posts = [176, 262, 352, 444];
      for (const px of posts) { for (let y = 176; y < 200; y++) { put(px, y, PK('#3a281e')); put(px + 1, y, PK('#5e4230')); put(px + 2, y, PK('#3a281e')); } fill(px - 1, 175, 5, 2, PK('#6e5038')); }
      for (let k = 0; k < posts.length - 1; k++) for (let x = posts[k] + 2; x < posts[k + 1]; x++) {
        const u = (x - posts[k]) / (posts[k + 1] - posts[k]);
        put(x, 180 + Math.round(Math.sin(Math.PI * u) * 5), PK('#9a7a58')); put(x, 189 + Math.round(Math.sin(Math.PI * u) * 3), PK('#7e6248'));
      }
      // the two lantern posts
      fieldPost(c, 96, 112, 200, -2, 8); fieldLantern(c, 104, 120);
      fieldPost(c, 556, 116, 200, 2, -6); fieldLantern(c, 552, 124);
      // a cairn of stacked stones by the right post: a waymarker on the road
      for (const [sx, sy, w, h] of [[586, 192, 18, 7], [589, 186, 12, 6], [591, 181, 8, 5]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const e = Math.abs(i - w / 2) / (w / 2), rim = j === 0 ? 1.25 : j === h - 1 ? 0.6 : i > w - 3 ? 1.15 : 1;
        if (e < 1 - (j === 0 || j === h - 1 ? 0.15 : 0)) put(sx + i, sy + j, fTone('#7a7086', rim));
      }
      // ---- the road: packed earth, paler and smoother where people walk and fight, gravel and grass at its edges
      const EARTH = ['#8c7064', '#82685c', '#96786a', '#7a6056'];
      for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
        const mid = 1 - clamp(Math.hypot((x - 320) / 290, (y - FIGHT_Y) / 80), 0, 1), lift = mid * 16;
        const n = hash2(x >> 2, y >> 1, 41), base = EARTH[Math.floor(hash2(x >> 3, y >> 2, 43) * EARTH.length)];
        let k = 1 + (n - 0.5) * 0.08;
        if (hash2(x, y, 45) < 0.035) k = 0.84; else if (hash2(x, y, 47) < 0.02) k = 1.12;
        // two old ruts along the road
        const r1 = Math.abs(y - (246 + Math.sin(x * 0.012) * 4)), r2 = Math.abs(y - (320 + Math.sin(x * 0.009 + 2) * 5));
        if (r1 < 2.5 || r2 < 3) k *= 0.9 + 0.04 * Math.min(r1, r2);
        put(x, y, fTone(base, k, lift));
      }
      fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#3e2e3a'));
      // pebbles: lit on top, shadowed under
      for (let i = 0; i < 260; i++) {
        const x = Math.floor(hash2(i, 1, 51) * (AW + 16)) - 8, y = FLOOR_TOP + 4 + Math.floor(hash2(i, 2, 51) * (AH - FLOOR_TOP));
        const mid = 1 - clamp(Math.hypot((x - 320) / 260, (y - FIGHT_Y) / 70), 0, 1);
        if (hash2(i, 3, 51) < mid * 0.8) continue;
        const w = 2 + Math.floor(hash2(i, 4, 51) * 3);
        for (let j = 0; j < w; j++) { put(x + j, y, PK('#b89c8a')); put(x + j, y + 1, PK('#6a5450')); }
        put(x + w, y + 1, PK('#4a3a3e'));
      }
      // grass creeping in from the sides and the front
      for (let x = -c.M; x < AW + c.M; x++) {
        const side = Math.max(0, 1 - Math.min(x + 8, AW + 8 - x) / 120);
        for (let y = FLOOR_TOP + 2; y < AH + c.M; y++) {
          const front = Math.max(0, (y - 330) / 40), k = Math.max(side, front) * (0.6 + 0.4 * hash2(x >> 2, y >> 2, 61));
          if (hash2(x, y >> 1, 63) < k * 0.5) put(x, y, PK(hash2(x, y, 65) < 0.4 ? '#6a8a52' : hash2(x, y, 66) < 0.5 ? '#4a6844' : '#3a5440'));
        }
      }
      if (typeof fieldFinish === 'function') fieldFinish(c, 'cliff');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'grass');
    },
  },

  // The Drowned Court: the Shell Beast's lair, area 1's boss. (v0.56.0) Painted again after the user's pictures of the
  // stranger at the court (docs/look/cutscenes/stranger-steps, -help, -gone): a violet dusk with pink-lit clouds, blue
  // mountains in mist, an old aqueduct far out on calm water that glitters, great pearly shells standing in the shallows,
  // lavender columns banded in gold and hung with ivy, stone stairs on the right with the water running down every step,
  // a paper lantern at their foot, red maple over the court and its leaves on the water.
  tidecourt: {
    name: 'The Drowned Court', lanterns: [{ x: 128, y: 118 }, { x: 512, y: 128 }], sun: { x: 300, y: 150 }, sunCol: [255, 170, 190], amb: [0.55, 0.53, 0.7],
    paint(S) {
      const c = fieldCanvas(), { put, fill } = c;
      fieldSky(c, [[0, '#14162e'], [0.3, '#22244a'], [0.55, '#36366a'], [0.76, '#5e5488'], [0.9, '#a8708e'], [1, '#e0a0a0']], -c.M, 152);
      // stars in the high violet
      for (let i = 0; i < 90; i++) { const x = Math.floor(hash2(i, 1, 701) * AW), y = Math.floor(hash2(i, 2, 701) * 70); put(x, y, PK(hash2(i, 3, 701) < 0.25 ? '#f0f0ff' : '#8a8ac0')); }
      fieldWound(c, 268, 58, 0.8, '#5a3458');
      // clouds in long torn banks, indigo, their undersides lit pink by the last of the sun
      for (const [cx, cy, w, h, s] of [[90, 40, 240, 20, 1], [420, 26, 280, 24, 2], [600, 70, 200, 18, 3], [230, 92, 300, 14, 4], [500, 110, 220, 10, 5], [60, 118, 160, 8, 6]]) {
        for (let x = -w / 2; x < w / 2; x++) {
          const u = (x + w / 2) / w, lump = 0.5 + 0.5 * Math.sin(u * 15 + s) * Math.sin(u * 6 + s * 2);
          const top = Math.round(h * Math.sin(Math.PI * u) * (0.4 + 0.6 * lump)), low = Math.round(4 * Math.sin(Math.PI * u) * (0.5 + 0.5 * Math.sin(u * 21 + s)));
          for (let j = -top; j <= low; j++) {
            const k = (j + top) / (top + low + 1), lit = cy > 80 ? ['#f0b0a8', '#d8889a'] : ['#c87898', '#9a5a88'];
            const col = k > 0.86 ? lit[0] : k > 0.7 ? (bayer(x, j) < 0.5 ? lit[1] : '#5a4a7a') : k > 0.4 ? (bayer(x, j) < 0.5 ? '#3a3a62' : '#343458') : '#2a2a4e';
            put(Math.round(cx + x), cy + j, PK(col));
          }
        }
      }
      // blue mountains far off, sharp, with mist lying in their feet
      fieldRidge(c, 124, 18, 2.2, '#56528a', '#625e90', 152, 1.1, 20);
      // snow-lit rims on the peaks: the first pixel of the ridge's top that the pink catches
      for (let x = -c.M; x < AW + c.M; x++) for (let y = 70; y < 140; y++) { const i = (y + c.M) * c.W + x + c.M; if (c.P[i] === PK('#56528a')) { if (hash2(x >> 1, 0, 703) < 0.6) put(x, y, PK('#b08aac')); break; } }
      fieldRidge(c, 140, 9, 5.1, '#3e3e6c', '#4a4878', 152, 0, 14);
      fieldMist(c, 128, 152, '#8a84b4', 0.55);
      // the old aqueduct far out on the water, hazy: piers and round arches, one span broken
      for (let x = 150; x < 430; x++) {
        const p = (x - 150) % 32, pier = p < 6, arch = !pier && Math.sqrt(Math.max(0, 1 - Math.pow((p - 19) / 13, 2))), broke = x > 300 && x < 340;
        const top = 124, archTop = top + 7 + Math.round((1 - arch) * 12);
        for (let y = top; y < 158; y++) {
          if (broke && y < 150) continue;
          if (!pier && y > archTop) continue;
          put(x, y, PK(y <= top + 1 ? '#b09ac0' : pier && p < 2 ? '#8a80b0' : (y - top) % 9 === 0 ? '#3a3866' : pier && p > 4 ? '#3e3c6a' : '#4a4878'));
        }
      }
      // the water to the horizon: calm, blue, the pink of the sky laid on it near, light in broken lines
      for (let y = 150; y < 192; y++) for (let x = -c.M; x < AW + c.M; x++) {
        const t = (y - 150) / 42;
        let col = fMix('#5a5c96', '#26305a', t);
        const dx = Math.abs(x - 300), reach = 40 + (y - 150) * 3;
        if (dx < reach && hash2(x >> 1, y, 7) < 0.38 - dx / reach * 0.32 - t * 0.12) col = PK(hash2(x >> 1, y, 9) < 0.5 ? '#e0a0b0' : '#a87898');
        else if (hash2(x >> 3, y, 11) < 0.06 + t * 0.05) col = PK(hash2(x, y, 12) < 0.5 ? '#8aa4e8' : '#6a80c8');
        put(x, y, col);
      }
      // the great shells standing in the shallows: pearly fans, ribbed, lavender in shadow and near white where lit
      const shell = (cx, base, r, tilt, sunk, s) => {
        for (let y = -r; y <= 0; y++) for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y * 1.08), an = Math.atan2(-y, x * Math.cos(tilt) + 0.0001);
          if (d > r || base + y > base - sunk + r * 0.1 && y > -sunk) continue;
          if (d > r - 2 && hash2(Math.round(an * 9), s, 705) < 0.3) continue;          // the lip chipped here and there
          const rib = Math.abs(Math.sin(an * 7.5 + s)), lit = (x / r) * -0.5 + 0.5 - y / r * 0.3;
          let col = rib < 0.18 ? '#5e5888' : lit > 0.75 ? '#ece8fa' : lit > 0.5 ? '#c8c2e8' : lit > 0.25 ? '#9c94c8' : '#7a72a8';
          if (d > r - 1.5) col = '#f4f0ff';
          else if (rib > 0.92 && lit > 0.4) col = '#f0e8f8';
          else if (d > r * 0.55 && d < r * 0.6 && hash2(Math.round(an * 20), s, 707) < 0.5) col = '#c8a868';          // a thin gold line across the ribs
          put(cx + x, base + y, PK(col));
        }
        // the hinge, and its reflection broken in the water under it
        for (let i = -3; i <= 3; i++) put(cx + i, base, PK('#4e4878'));
        for (let j = 1; j < 6; j++) for (let x = -r * 0.8; x < r * 0.8; x++) if (hash2(cx + x >> 1, base + j, 709) < 0.35 - j * 0.05) put(cx + x, base + j, PK('#9a94c8'));
      };
      shell(236, 186, 34, 0.3, 5, 1); shell(326, 190, 22, -0.4, 4, 2); shell(104, 190, 16, 0.6, 6, 3); shell(420, 188, 27, -0.2, 5, 4);
      // the columns: lavender stone banded in gold, the near one tall and running off the top, ivy hanging from them
      const column = (x0, base, w, h, broke, far) => {
        const st = far ? ['#6a6890', '#727098', '#625e88'] : ['#8e8aac', '#9a96b8', '#7e7aa0'];
        const top = base - h;
        for (let y = top; y < base; y++) {
          const jag = y - top < 4 ? Math.round((hash2(x0, y, 19) - 0.3) * broke) : 0;
          for (let i = jag; i < w - (y - top < 3 ? Math.round(hash2(x0, y, 21) * broke) : 0); i++) {
            let col = st[(i * 3 >> 2) % 3];
            if (i >= w - 2) col = far ? '#4e4a74' : '#5a5680'; else if (i < 2) col = far ? '#8a86ac' : '#c4c0dc';
            if ((y - top) % 22 === 0) col = far ? '#55527c' : '#6a6690';
            const band = (y - top) % 44;
            if (!far && (band === 6 || band === 7 || band === 9)) col = i < 2 ? '#f0d890' : i >= w - 2 ? '#8a6a3a' : '#c8a050';
            if (base - y < 8) col = hash2(i, y, 23) < 0.5 ? '#3e5a5a' : '#4a6a5e';
            put(x0 + i, y, PK(col));
          }
          // a fluted groove down the middle
          if (!far && w > 10 && (y - top) % 44 > 10 && hash2(y, x0, 711) < 0.8) put(x0 + Math.floor(w / 2), y, PK('#6e6a92'));
        }
        for (let i = -2; i < w + 2; i++) if (hash2(i, x0, 25) < 0.7) put(x0 + i, base, PK('#d8e0f4'));
        // ivy: strands down from the top, leaves in clumps
        if (!far) for (let k = 0; k < w / 3; k++) {
          const sx = x0 + Math.floor(hash2(k, x0, 713) * w), L = 10 + Math.floor(hash2(k, x0, 715) * h * 0.5);
          for (let j = 0; j < L; j++) { const xx = sx + Math.round(Math.sin(j * 0.3 + k) * 1.2); put(xx, top + j, PK('#2e4a36')); if (hash2(j, sx, 717) < 0.45) put(xx + (hash2(j, k, 719) < 0.5 ? -1 : 1), top + j, PK(hash2(j, sx, 721) < 0.4 ? '#7a9a4a' : '#4a6a3e')); }
        }
      };
      column(214, 172, 8, 40, 4, true); column(392, 168, 7, 30, 3, true);
      column(40, 192, 18, 210, 0, false); column(160, 190, 16, 64, 8, false); column(462, 188, 14, 84, 5, false);
      // ---- the stairs on the right, climbing out of the water to a broken arch: the water runs down every step
      const SX = 486, STEP_W = 14, STEP_H = 7, N = 13;
      // the ruined arch at the top, and the wall it stands on
      for (let y = -c.M; y < 120; y++) for (let x = 560; x < AW + c.M; x++) {
        const inArch = Math.hypot((x - 610) / 22, (y - 70) / 30) < 1 && y > 40 || (Math.abs(x - 610) < 22 && y >= 70);
        if (inArch) { if (y > 30) put(x, y, hash2(x, y, 761) < 0.01 ? PK('#e0e0ff') : fMix('#3a3a6a', '#8a6a98', (y - 40) / 80)); continue; }
        const row = Math.floor(y / 9), off = row % 2 ? 7 : 0, bx = (x + off) % 14, n = hash2((x + off) / 14 | 0, row, 723);
        let col = n < 0.33 ? '#8a86aa' : n < 0.66 ? '#7e7aa0' : '#948fb2';
        if (y % 9 === 0 || bx === 0) col = '#55527a';
        if (x < 563) col = '#c0bcd8';
        if (hash2(x >> 1, y >> 2, 725) < 0.12) col = hash2(x, y, 727) < 0.5 ? '#4a6a3e' : '#6a8a4a';
        put(x, y, PK(col));
      }
      for (let k = 0; k < 14; k++) { const sx = 560 + Math.floor(hash2(k, 1, 729) * 80), L = 10 + Math.floor(hash2(k, 2, 729) * 40); for (let j = 0; j < L; j++) { put(sx, 40 + j, PK('#2e4a36')); if (j % 2) put(sx + (k % 2 ? 1 : -1), 40 + j, PK(hash2(j, k, 731) < 0.4 ? '#8aaa5a' : '#4a6a3e')); } }
      for (let i = 0; i < N; i++) {
        const x = SX + i * STEP_W, y = 196 - (i + 1) * STEP_H;
        for (let yy = y; yy < 198; yy++) for (let xx = x; xx < AW + c.M; xx++) {
          const face = yy - y;
          let col;
          if (face < 2) col = face === 0 ? '#e0dcf2' : '#b8b4d4';          // the tread's lit edge
          else if (face < STEP_H) {          // the riser, with the water sheeting down it
            const fall = hash2(xx, Math.floor((yy - xx * 0.1) / 2), 733);
            col = fall < 0.36 ? '#c4d6fa' : fall < 0.56 ? '#94aae4' : hash2(xx >> 1, yy, 735) < 0.5 ? '#7a78a6' : '#6e6c9a';
          } else col = xx - x < 2 ? '#5a5884' : '#66638e';
          put(xx, yy, PK(col));
        }
        // foam where the water falls off each tread
        for (let xx = x; xx < Math.min(AW + c.M, x + STEP_W * (N - i)); xx++) if (hash2(xx, i, 737) < 0.6) put(xx, y + 2, PK('#eef4ff'));
        // moss creeping along the treads' back corners
        for (let xx = x; xx < x + 4; xx++) if (hash2(xx, i, 739) < 0.7) put(xx, y + 1, PK('#5a7a46'));
      }
      // the stairs' side wall facing the court, its stones and the water spilling over its edge
      for (let y = 100; y < 198; y++) { const edge = SX + Math.max(0, Math.floor((196 - y) / STEP_H) - 1) * STEP_W; for (let x = SX - 6; x < edge; x++) {
        if (y < 196 - Math.floor((x - SX + 6) / STEP_W + 1) * STEP_H) continue;
        const row = Math.floor(y / 8), n = hash2((x + (row % 2 ? 6 : 0)) / 12 | 0, row, 741);
        put(x, y, PK(y % 8 === 0 || (x + (row % 2 ? 6 : 0)) % 12 === 0 ? '#45426c' : n < 0.5 ? '#6a6694' : '#74709c'));
      } }
      // the water from the stairs pooling at their foot
      for (let x = SX - 10; x < AW + c.M; x++) for (let y = 188; y < 198; y++) if (hash2(x >> 1, y, 743) < 0.5) put(x, y, PK(hash2(x, y, 745) < 0.3 ? '#dce8ff' : '#8aa0d8'));
      // the court's broken back edge: blocks with the tide lapping in over them, foam along the line
      for (let x = -c.M; x < SX - 10; x += 22) {
        const sunk = hash2(x, 0, 37) < 0.3, h = sunk ? 4 : 8;
        for (let j = 0; j < h; j++) for (let i = 0; i < 21; i++) put(x + i, 198 - h + j, fTone('#8e8aa8', j === 0 ? 1.2 : i === 20 || j === h - 1 ? 0.6 : 1));
      }
      for (let x = -c.M; x < SX - 10; x++) { const y = 189 + Math.round(Math.sin(x * 0.07) * 1.5); if (hash2(x >> 1, 1, 39) < 0.8) put(x, y, PK('#e4eaff')); if (hash2(x, 2, 39) < 0.5) put(x, y + 1, PK('#a8b4e0')); }
      // the lanterns: the court's iron one on the left, and the stranger's kind on the right, paper on a wooden post
      fieldPost(c, 120, 110, 192, -1, 8, '#22223a', '#4a4866'); fieldLantern(c, 128, 118);
      for (let y = 116; y < 196; y++) { put(500, y, PK('#3a2a24')); put(501, y, PK('#3a2a24')); put(502, y, PK(y % 9 ? '#6a4a34' : '#3a2a24')); }
      for (let i = 0; i < 14; i++) { put(500 + i, 116, PK('#3a2a24')); put(500 + i, 117, PK('#6a4a34')); }
      put(512, 118, PK('#2a1e1a')); put(512, 119, PK('#2a1e1a'));
      for (let y = 0; y < 15; y++) for (let x = -6; x <= 6; x++) {
        const e = Math.hypot(x / 6.2, (y - 7) / 7.6); if (e > 1) continue;
        let col = e > 0.82 ? '#c8803a' : (y % 4 === 1) ? '#d89a4a' : e < 0.45 ? '#fff0c0' : '#f4c878';
        if (y < 2 || y > 12) col = '#3a2a24';
        put(512 + x, 120 + y, PK(col));
      }
      for (let j = 0; j < 6; j++) put(512, 135 + j, PK(j < 2 ? '#3a2a24' : '#b83a3a'));          // the red tassel
      // red maple over the court from the top left, as in the pictures
      const leaf = (x, y, s, a) => { const col = ['#e04a3a', '#c8303a', '#f07040', '#a82a3a'][s % 4]; for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, -1], [2, -1], [0, -2], [-1, 1], [1, 1]]) if (!(a && (dx === -2 || dx === 2))) put(x + dx, y + dy, PK(dx === 0 && dy === 0 ? '#7a2030' : col)); };
      { let bx = -c.M, by = 6; for (let i = 0; i < 150; i++) { bx += 1; by += hash2(i >> 3, 1, 747) < 0.5 ? 0.15 : 0.32; put(bx, by, PK('#2a1a1e')); put(bx, by + 1, PK('#3e2a2a')); if (i % 18 === 9) { let tx = bx, ty = by; for (let j = 0; j < 20; j++) { tx += 0.6; ty += 0.8; put(tx, ty, PK('#2a1a1e')); } } } }
      for (let k = 0; k < 16; k++) { const u = k / 15, cx = -4 + u * 168 + (hash2(k, 1, 749) - 0.5) * 16, cy = 6 + u * 30 + hash2(k, 2, 749) * 18, R = 14 - u * 6;
        for (let i = 0; i < 40; i++) { const an = hash2(k, i, 753) * 6.28, r = Math.sqrt(hash2(i, k, 755)) * R, x = cx + Math.cos(an) * r * 1.3, y = cy + Math.sin(an) * r * 0.8; leaf(Math.round(x), Math.round(y), (k + i) % 4 + (y > cy + R * 0.3 ? 1 : 0), hash2(i, k, 757) < 0.4); } }
      // ---- the floor: wet lavender flagstones holding the sky, brightest in the middle where the light pools
      const FLAG = ['#8e8aa6', '#827e9c', '#9894b0', '#7a7694', '#8a86a2'];
      const SW = 32, SD = 20;
      for (let r = 0; FLOOR_TOP + 2 + r * SD < AH + c.M; r++) {
        const y = FLOOR_TOP + 2 + r * SD, off = (r % 2 ? -SW / 2 : 0) + Math.round((hash2(r, 0, 71) - 0.5) * 8);
        for (let x = -SW * 2 + off; x < AW + SW; x += SW) {
          const base = FLAG[Math.floor(hash2(x, r, 73) * FLAG.length)];
          const mid = 1 - clamp(Math.hypot((x + SW / 2 - 320) / 250, (y + SD / 2 - FIGHT_Y) / 70), 0, 1), lift = mid * 16;
          for (let j = 0; j < SD; j++) for (let i = 0; i < SW; i++) {
            let k = 1;
            if (j === 0) k = 1.16; else if (j === SD - 1 || i === SW - 1) k = 0.58; else if (i === 0) k = 0.86;
            else if (hash2(x + i, y + j, 77) < 0.05) k = 0.86;
            else if (hash2((x + i) >> 1, r, 79) < 0.12 && j > 2 && j < SD - 3) k = 1.1;          // the wet sheen
            put(x + i, y + j, fTone(base, k, lift));
          }
          // moss in the joints, away from the middle
          if (mid < 0.55) for (let i = 0; i < SW; i++) if (hash2(x + i, r, 81) < 0.55 - mid) {
            put(x + i, y + SD - 1, PK(hash2(x + i, r, 83) < 0.5 ? '#3e5a44' : '#5a7a4a'));
            if (hash2(x + i, r, 85) < 0.35) put(x + i, y + SD - 2, PK('#7a9a5a'));
          }
        }
      }
      fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#2e2c48'));
      // pools: the violet sky again, darker, a bright edge where the light catches them, a glint of the sunset
      for (const [px, py, rx, ry] of [[70, 236, 34, 7], [586, 252, 40, 8], [120, 344, 60, 12], [520, 350, 70, 13], [330, 214, 22, 4]]) {
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
          const d = Math.hypot(x / rx, y / ry) + (hash2(px + x >> 2, py + y >> 1, 93) - 0.5) * 0.12;
          if (d > 1) continue;
          const col = d > 0.86 ? (y < 0 ? '#c8c4ec' : '#3a3860') : y < -ry * 0.3 ? '#55528a' : hash2(x >> 1, y, 95) < 0.1 ? '#d8a0b0' : '#3e3c6e';
          put(px + x, py + y, PK(col));
        }
      }
      // red leaves fallen on the stones and floating in the pools, at the edges
      for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, 1, 751) * AW), y = 206 + Math.floor(hash2(i, 2, 751) * 150); if (Math.abs(x - 320) < 210 && Math.abs(y - FIGHT_Y) < 46) continue; leaf(x, y, i, hash2(i, 3, 751) < 0.5); }
      // broken shell pieces at the front corners
      for (const [x, y, w, s] of [[18, 330, 22, 1], [598, 318, 26, 2]]) for (let j = 0; j < w * 0.5; j++) for (let i = 0; i < w; i++) {
        const e = Math.hypot((i - w / 2) / (w / 2), (j - w * 0.5) / (w * 0.5)); if (e > 1 || j > w * 0.45) continue;
        put(x + i, y + j, PK(Math.abs(Math.sin(i * 0.9 + s)) < 0.2 ? '#6a6496' : j < 2 ? '#f4f0ff' : i > w * 0.6 ? '#9a94c8' : '#d4ceee'));
      }
      if (typeof fieldFinish === 'function') fieldFinish(c, 'tidecourt');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'court');
    },
  },
};
FIELDS.yard.paint = S => S.build();

// Which field a fight is in: its own, or by what kind of fight it is.
function fieldFor(def, runKind) {
  if (def && def.field) return def.field;
  if (runKind === 'lesson') return 'yard';
  const kinds = ((def && def.enemies) || []).map(e => e.kind);
  if (kinds.some(k => KITS[k] && KITS[k].boss)) return 'tidecourt';
  if (runKind === 'elite') return 'shrine';          // (v0.39.0) area 1's elites fight at the Wayside Shrine
  if (kinds.length && kinds.every(k => k === 'golem')) return 'yard';
  if (def && def.with) return 'yard';          // a spar with one of the roster
  return 'cliff';
}
