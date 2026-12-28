'use strict';
// (v0.56.0) The camp painted on the light engine (js/fieldlight.js), after the user: "give EVERYTHING that layer of
// care ... give everything its own light". Same clearing, same places for everyone, same calm fire as the approved
// camp (js/camp.js, v0.24.1); what changes is that every piece is a lit shape now.
//
// The night itself is still laid on by the camp's light map each frame (Camp.light), so this bake is painted at
// "full strength", as the old one was: here the light gives form, not darkness. The fire is the light that shapes
// everything (each log, trunk, stone and tent face turned toward it is the bright one), the moon high on the right
// rims the edges that face it in cold blue, and the lantern by the tent shapes what is near it.

Camp.build = function () {
  const M = CAMP.M, W = AW + M * 2, H = AH + M * 2, F = CAMP.fire, LT = CAMP.lantern;
  const mage = this.hasCampGear('mage'), archer = this.hasCampGear('archer');
  const img = new ImageData(W, H), P = new Uint32Array(img.data.buffer);
  const put = (x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = typeof c === 'string' ? PK(c) : c; };
  const c = { M, W, H, P, put, fill: (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); } };
  const mixHex = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)).map(Math.round));
  const band = (stops, t) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mixHex(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return PK(stops[stops.length - 1][1]); };
  const pic = (rows, pal, x0, y0) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch !== '.' && pal[ch]) put(x0 + i, y0 + j, pal[ch]); } });
  const line = (x0, y0, x1, y1, fn) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) fn(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), i / n); };
  const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, e = t => t * t * (3 - 2 * t), h = (a, b) => hash2(a, b, 2401 + s); return (h(xi, yi) + (h(xi + 1, yi) - h(xi, yi)) * e(fx)) * (1 - e(fy)) + (h(xi, yi + 1) + (h(xi + 1, yi + 1) - h(xi, yi + 1)) * e(fx)) * e(fy); };
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };

  FL.begin(c, {
    key: { dir: [0.55, 0.55, -0.2], col: [200, 214, 255], k: 0.35 },          // the moon, high on the right
    sky: [196, 200, 222], ground: [176, 156, 140], amb: 0.78, tint: 0.35,
    haze: [30, 38, 80], shadowCol: [14, 16, 40], shadowA: 0.45, shadowFrom: [F.x, F.y - 10],
    points: [
      { x: F.x, y: F.y - 8, r: 190, col: [255, 196, 140], k: 0.85, z: 10 },
      { x: LT.x, y: LT.y, r: 60, col: [255, 210, 150], k: 0.45, z: 8 },
      { x: CAMP.candle.x, y: CAMP.candle.y - 3, r: 24, col: [255, 210, 150], k: mage ? 0.3 : 0, z: 4 },
    ],
  });
  const R = (n, b, o) => matGet('cp' + n, b, o);
  const BARK = R('Bark', '#5a4232', { light: '#ffd8a8', shadow: '#1a1018' }), WOOD = R('Wood', '#7a5a3c', { light: '#ffe0b0', shadow: '#24141a' });
  const PINE = R('Pine', '#101a2e', { cold: true, shadow: '#060814' }), PINEF = R('PineF', '#141e3a', { cold: true, shadow: '#080a1c' });
  const HILL = R('Hill', '#1c2446', { cold: true, shadow: '#080a1c' }), BUSH = R('Bush', '#2a3a3e', { light: '#c0d8a0', shadow: '#0a1018' });
  const GRASS = [R('Grass1', '#566a44', { light: '#f0f0b0' }), R('Grass2', '#4a5e3c', { light: '#f0f0b0' }), R('Grass3', '#62764c', { light: '#f0f0b0' })];
  const EARTH = R('Earth', '#7a5c42', { light: '#ffe0b8' }), ROAD = R('Road', '#6a5640', { light: '#ffe0b8' }), STONE = R('Stone', '#8a8494', { light: '#ffe8d0' });
  const CANVAS = R('Canvas', '#a8926e', { light: '#fff0d0', shadow: '#3a2a30' }), LEAF = R('Leaf', '#22301e', { light: '#c8d890', shadow: '#060a08' }), FERN = R('Fern', '#3e5c30', { light: '#e0f0a0' });
  const RED = R('Red', '#8a3a30', { shadow: '#2a0c14' }), BLUE = R('Blue', '#3e5278', { shadow: '#0c1430' }), MOSS = R('Moss', '#5a7040', { light: '#f0f0b0' });

  // ---- the night sky (as the approved camp: dithered bands, the galaxy, stars, thin clouds, the crescent moon)
  const SKY = [[0, '#04050c'], [0.4, '#090d22'], [0.75, '#151c42'], [1, '#262c58']];
  const BANDS = 16, sb = []; for (let i = 0; i < BANDS; i++) sb.push(band(SKY, i / (BANDS - 1)));
  for (let y = -M; y < 200; y++) for (let x = -M; x < AW + M; x++) put(x, y, sb[clamp(Math.floor(clamp((y + M - 40) / (170 + M - 40), 0, 1) * (BANDS - 1) + bayer(x, y) * 0.9), 0, BANDS - 1)]);
  for (let y = -M; y < 175; y++) for (let x = -M; x < AW + M; x++) {
    const gd = Math.abs(y - (40 + x * 0.16)) / 26, inG = gd < 1 ? (1 - gd) : 0;
    if (inG > 0 && bayer(x, y) < inG * 0.3 * (0.5 + 0.5 * hash2(x >> 3, y >> 3, 2))) put(x, y, '#1e2654');
    const h = hash2(x, y, 13), lim = (0.005 + inG * 0.012) * (1 - y / 190);
    if (h < lim) put(x, y, h < lim * 0.2 ? '#f0f2ff' : h < lim * 0.55 ? '#a4aee0' : '#5e68a0');
  }
  for (const [sx, sy] of [[188, 136], [214, 128], [402, 120], [252, 150], [380, 142], [430, 158], [236, 117]]) { put(sx, sy, '#ffffff'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(sx + dx, sy + dy, '#7a84c0'); }
  // the wound, small and far off between the trees, as in every sky outside
  if (!this.titleParty && typeof fieldWound === 'function') fieldWound(c, 372, 146, 0.22, '#2a1028');
  for (const [cx, cy, w, s] of [[262, 132, 70, 1], [396, 150, 54, 2], [330, 122, 40, 3]]) for (let x = -w / 2; x < w / 2; x++) {
    const u = (x + w / 2) / w, top = Math.round(3 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(u * 13 + s)));
    for (let j = -top; j <= 1; j++) if (bayer(x, j) < 0.7) put(cx + x, cy + j, j === -top ? '#4a5288' : '#232a52');
  }
  { const mx = this.moonX ?? 408, my = this.moonY ?? 128; for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x, y), d2 = Math.hypot(x + 4.2, y + 1.6); if (d <= 7.5 && d2 > 6.4) put(mx + x, my + y, d > 6.6 || d2 < 7.2 ? '#c8c2a8' : '#f4eed6'); } }

  // ---- far hills, then the forest: pines in two rows, each tier lit on top and on its moon side
  flMountains(x => 176 - 10 * (0.55 * Math.sin(x * 0.018 + 2.3) + 0.3 * Math.sin(x * 0.051 + 6.9) + 0.15 * Math.sin(x * 0.12 + 11.5)), 212, HILL, { depth: 0.4, seed: 21 });
  for (let k = 0; k < 56; k++) { const x = -M + k * 12 + hash2(k, 1, 7) * 8; flPine(Math.round(x), 198 + Math.round(hash2(k, 2, 7) * 4), 24 + Math.round(hash2(k, 3, 7) * 18), PINEF, { depth: 0.35, wide: 0.36, trunk: BARK }); }
  for (let k = 0; k < 34; k++) { const x = -M + k * 20 + hash2(k, 4, 7) * 12; if (Math.abs(x - F.x) < 50) continue; flPine(Math.round(x), 206 + Math.round(hash2(k, 5, 7) * 4), 38 + Math.round(hash2(k, 6, 7) * 22), PINE, { depth: 0.12, wide: 0.36, trunk: BARK }); }
  // the undergrowth: round bushes along the forest's foot, so the clearing's edge is never a straight line
  { const cl = []; for (let x = -M; x < AW + M; x += 7) cl.push([x + hash2(x, 1, 2403) * 4, 205 + Math.sin(x * 0.11) * 3 + hash2(x, 2, 2403) * 3, 4 + hash2(x, 3, 2403) * 3]); flCrown(cl, BUSH, { depth: 0.08 }); }

  // ---- the ground: grass (a rolling lawn, each patch tilted a little), the road behind with its two ruts, the earth
  // worn bare round the fire; laid as a floor so the fire's light falls across it
  const G0 = 210;
  for (let y = G0; y < AH + M; y++) for (let x = -M; x < AW + M; x++) {
    const ex = (x - F.x) / 66, ey = (y - F.y - 3) / 24, e = ex * ex + ey * ey, n1 = noise(x * 0.05, y * 0.12, 1), n2 = noise(x * 0.3, y * 0.6, 2);
    const roadY = 214 + 4 * Math.sin(x * 0.012 + 1), rd = Math.abs(y - roadY) / 4.5;
    let RR = GRASS[n1 < 0.4 ? 1 : n1 < 0.7 ? 0 : 2], bias = (n2 - 0.5) * 1.2;
    if (rd < 1 && bayer(x, y) < (1 - rd) * 2.2) { RR = ROAD; bias = -0.3 + (Math.abs(rd - 0.5) < 0.2 ? -0.6 : 0); }
    if (e < 1 && bayer(x, y) < (1 - e) * 1.7) { RR = EARTH; bias = (n2 - 0.5) * 0.8; }
    FL.px(x, y, RR, nrm([(n1 - 0.5) * 0.6, 1, 0.35 + (n2 - 0.5) * 0.4]), { flat: true, noMark: true, bias, ao: Math.max(0, (y - 300) / 120) * 0.5 });
  }
  // a path worn from the tent's door to the fire; pebbles round the fire, each a tiny lit stone
  for (let i = 0; i <= 30; i++) {
    const u = i / 30, cx = lerp(254, 300, u), cy = lerp(228, 240, u) + Math.sin(u * 3) * 2;
    for (let j = -2; j <= 2; j++) for (let k = -3; k <= 3; k++) if (bayer(Math.round(cx + k), Math.round(cy + j)) < 0.55 - Math.abs(j) * 0.12) FL.px(cx + k, cy + j, EARTH, [0, 1, 0.3], { flat: true, noMark: true, bias: 0.3 });
  }
  for (let k = 0; k < 40; k++) {
    const a = hash2(k, 1, 77) * TAU, r = 16 + hash2(k, 2, 77) * 46, x = Math.round(F.x + Math.cos(a) * r), y = Math.round(F.y + 3 + Math.sin(a) * r * 0.36);
    FL.px(x, y, STONE, nrm([(F.x - x) * 0.02, 0.8, 0.5]), { bias: 0.5 }); FL.px(x + 1, y, STONE, [0.6, 0.2, 0.7], { ao: 0.4 });
  }
  // tufts of grass: blades leaning, lit at their tips; wildflowers among them
  for (let k = 0; k < 900; k++) {
    const x = Math.round(-M + hash2(k, 1, 9) * (AW + M * 2)), y = Math.round(G0 + 3 + hash2(k, 2, 9) * (AH - G0 + M));
    const ex = (x - F.x) / 64, ey = (y - F.y - 2) / 24; if (ex * ex + ey * ey < 1) continue;
    const h = 2 + Math.round(hash2(k, 3, 9) * 3), lean = hash2(k, 7, 9) < 0.5 ? 1 : -1;
    for (let b = -1; b <= 1; b++) for (let j = 0; j < h - Math.abs(b); j++) { const tip = j === h - Math.abs(b) - 1; FL.px(x + b + (j > 1 ? b * lean : 0), y - j, GRASS[2], [b * 0.5, tip ? 0.9 : 0.2, 0.6], { bias: tip ? 0.8 : j ? -0.4 : -1.2, noMark: true }); }
  }
  const FLOWER = [['#e8ecf6', '#b8bcd0'], ['#8ea4ec', '#5a6cb4'], ['#f0d878', '#b89840'], ['#e898b0', '#a85870']];
  for (let k = 0; k < 140; k++) {
    const x = Math.round(-M + hash2(k, 11, 9) * (AW + M * 2)), y = Math.round(G0 + 4 + hash2(k, 12, 9) * (AH - G0));
    const ex = (x - F.x) / 70, ey = (y - F.y) / 28; if (ex * ex + ey * ey < 1) continue;
    const [a, b] = FLOWER[Math.floor(hash2(k, 13, 9) * 4)];
    put(x, y - 2, a); put(x - 1, y - 2, b); put(x + 1, y - 2, b); put(x, y - 3, b); put(x, y - 1, '#3e5a30'); put(x, y, '#3e5a30');
  }
  // ferns: fronds arching out, each leaflet turned to the light
  for (const [cx, cy] of [[206, 214], [232, 216], [416, 214], [448, 218], [190, 236], [458, 240], [214, 262], [440, 266]]) for (let f = 0; f < 6; f++) {
    const a = -Math.PI / 2 + (f - 2.5) * 0.42, L = 7 + hash2(cx, f, 3) * 4;
    for (let i = 0; i < L; i++) {
      const u = i / L, x = cx + Math.cos(a) * i * 1.1, y = cy + Math.sin(a) * i * 0.8 + u * u * 5;
      FL.px(x, y, FERN, [Math.cos(a) * 0.4, 0.5, 0.7], { bias: -0.6 });
      if (i % 2 === 1 && i < L - 1) { FL.px(x - 1, y + 1, FERN, [-0.6, 0.6, 0.5]); FL.px(x + 1, y + 1, FERN, [0.6, 0.6, 0.5]); }
    }
  }

  // ---- the two big trunks framing the camp: round, bark in deep grooves, the side toward the fire warm, the
  // side toward the moon rimmed; roots spreading out over the ground; mushrooms at their feet
  const trunk = (cx, w, base) => {
    for (let y = -M; y < base; y++) for (let x = -w; x <= w; x++) {
      const u = x / (w + 0.5), groove = noise((cx + x) * 0.6, y * 0.08, 5) < 0.32, knot = hash2(cx + (x >> 1), y >> 3, 12) < 0.04;
      FL.px(cx + x, y, BARK, nrm([u, 0, Math.sqrt(Math.max(0.05, 1 - u * u))]), { ao: groove ? 0.7 : knot ? 0.9 : 0, bias: groove ? -1.4 : 0 });
    }
    for (let r = 0; r < 4; r++) {
      const dir = r < 2 ? -1 : 1, len = 7 + r % 2 * 5;
      for (let i = 0; i < len; i++) for (let j = 0; j < 2; j++) FL.px(cx + dir * (w - 1 + i), base - 2 + Math.round(i * 0.25) + j + (r % 2), BARK, [dir * 0.3, j ? -0.4 : 0.8, 0.6], { ao: j ? 0.5 : 0 });
    }
  };
  trunk(214, 7, 222); trunk(434, 6, 220);
  const MUSH = { r: '#c03a32', R: '#e8604a', w: '#f0e4d0', s: '#d8c8a8', d: '#6a3a2c' };
  for (const [x, y] of [[221, 222], [225, 223], [204, 223], [428, 221], [442, 222]]) pic(['.rRr.', 'rRwRr', '.dsd.', '..s..'], MUSH, x - 2, y - 4);
  // the waymarker stone across the road, an old ember mark cut in it
  flBox(384, 203, 5, 5, STONE, { topH: 1 }); put(386, 205, '#b04a2a');

  const P0 = P.slice();          // (2026-12-24, js/camp4.js: the place, before their things are put down in it)
  // ---- the tent behind the hero: two canvas faces on a ridge pole (the one toward the fire bright, the far side in
  // its own shade), its door open on dark, guy ropes pegged out
  const AX = 252, AY = 190, BL = [234, 226], BR = [270, 226], back = [-12, -5];
  const poly = (pts, fn) => {
    const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + 0.5) !== (by <= y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) fn(x, y);
    }
  };
  poly([[AX + back[0], AY + back[1]], [AX, AY], [BL[0], BL[1]], [BL[0] + back[0], BL[1] + back[1]]], (x, y) => FL.px(x, y, CANVAS, [-0.8, 0.4, 0.3], { bias: (hash2(x >> 1, y >> 2, 51) < 0.15 ? -0.5 : 0) - 0.3 }));
  poly([[AX, AY], [BR[0], BR[1]], [BL[0], BL[1]]], (x, y) => { const sag = Math.sin(((x - BL[0]) / (BR[0] - BL[0])) * Math.PI * 3) * 0.12; FL.px(x, y, CANVAS, nrm([0.25 + sag, 0.35, 0.9]), { bias: (x + y) % 7 === 0 ? -0.4 : 0 }); });
  poly([[AX, AY + 9], [AX + 6, 226], [AX - 6, 226]], (x, y) => y > 222 ? FL.px(x, y, RED, [0, 0.4, 0.9]) : FL.put(x, y, PK('#1e1416')));
  line(AX, AY + 9, AX - 9, 226, (x, y) => FL.px(x, y, CANVAS, [-0.4, 0.2, 0.9], { bias: 0.4 })); line(AX, AY + 9, AX + 9, 226, (x, y) => FL.px(x, y, CANVAS, [0.5, 0.2, 0.9], { bias: 0.6 }));
  line(AX, AY, BL[0], BL[1], (x, y) => FL.px(x, y, CANVAS, [-0.5, 0.5, 0.5], { bias: -0.6 })); line(AX, AY, BR[0], BR[1], (x, y) => FL.px(x, y, CANVAS, [0.4, 0.7, 0.6], { bias: 1.2 }));
  line(AX, AY, AX + back[0], AY + back[1], (x, y) => FL.px(x, y, WOOD, [0, 0.8, 0.5]));
  put(AX, AY - 1, '#4a3424'); put(AX + 1, AY - 2, '#4a3424'); put(AX + back[0], AY + back[1] - 1, '#4a3424');
  line(AX, AY, 278, 232, (x, y) => FL.px(x, y, CANVAS, [0, 0.6, 0.7], { bias: -1 })); line(AX + back[0], AY + back[1], 226, 230, (x, y) => FL.px(x, y, CANVAS, [0, 0.6, 0.7], { bias: -1.5 }));
  for (const [x, y] of [[278, 232], [226, 230]]) { FL.px(x, y, WOOD, [0, 0.8, 0.5]); FL.px(x, y + 1, WOOD, [0, -0.5, 0.6], { ao: 0.5 }); }
  flShadow(232, 270, 228, 14, 0.5, [-0.4, -0.3]);
  // the lantern's pole by the tent's door, its hook arm reaching out
  for (let y = LT.y - 4; y < 232; y++) FL.px(LT.x - 3, y, WOOD, [0.5, 0, 0.8], { ao: y % 5 === 0 ? 0.5 : 0 });
  line(LT.x - 3, LT.y - 4, LT.x, LT.y - 4, (x, y) => FL.px(x, y, WOOD, [0, 0.8, 0.5])); put(LT.x, LT.y - 3, '#2a2a30');

  // ---- the logs they sit on: round, the bark's top and the fire side lit, moss along the top, a pale cut end with
  // its rings toward the camera
  const log = (x0, x1, y, r, endL) => {
    for (let x = x0; x <= x1; x++) for (let j = -r; j <= r; j++) {
      const v = j / (r + 0.5), grain = hash2(x >> 1, j, 21) < 0.2, moss = j === -r && hash2(x >> 2, 1, 22) < 0.35;
      FL.px(x, y + j, moss ? MOSS : BARK, nrm([0, -v, Math.sqrt(Math.max(0.05, 1 - v * v))]), { ao: grain ? 0.6 : 0, bias: grain ? -1 : 0 });
    }
    const ex = endL ? x0 : x1;
    for (let j = -r; j <= r; j++) for (let i = -2; i <= 2; i++) {
      const d = Math.hypot(i / 2.2, j / r); if (d > 1) continue;
      FL.px(ex + i, y + j, WOOD, [endL ? -0.6 : 0.6, 0, 0.8], { bias: d > 0.8 ? -1.6 : d > 0.45 && d < 0.6 ? -0.5 : 0.8 });
    }
    flShadow(x0, x1, y + r + 1, 10, 0.55);
  };
  log(268, 300, 243, 3, true);
  if (mage) log(345, 370, 242, 3, false);
  // the hero's sword in its scabbard, leaning on the end of his log
  for (let i = 0; i < 22; i++) { const x = Math.round(262 - i * 0.28), y = 249 - i; put(x, y, '#141418'); put(x + 1, y, i % 4 === 0 ? '#b8862e' : '#24242c'); put(x - 1, y, '#0a0a0e'); }
  put(262, 250, '#8a8ea4'); put(263, 250, '#c8ccdc');
  for (let i = -3; i <= 3; i++) put(256 + i, 227, i === 0 ? '#ff6a2a' : i > 0 ? '#c8ccdc' : '#6a6e84');
  for (let j = 1; j <= 5; j++) put(256, 227 - j, j % 2 ? '#5a3434' : '#3c2428');
  put(256, 221, '#c8ccdc');

  // ---- firewood stacked by his log (each log end a lit disc with rings), the chopping block and its hatchet
  for (const [x, y] of [[242, 250], [248, 250], [254, 250], [245, 246], [251, 246], [248, 242]]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const d = Math.hypot(i, j); if (d > 2.4) continue;
    FL.px(x + i, y + j, WOOD, nrm([i * 0.25, -j * 0.25, 1]), { bias: d > 1.8 ? -1.8 : d > 0.9 ? 0.3 : 1 });
  }
  flBox(227, 247, 11, 6, WOOD, { topH: 1, topR: R('Cut', '#c4a070', { light: '#fff0c8' }) });
  line(231, 245, 227, 238, (x, y) => FL.px(x, y, WOOD, [-0.3, 0.3, 0.9]));
  pic(['ab..', 'aabb', 'aab.'], { a: '#9aa0b4', b: '#4a4c5a' }, 228, 244);

  // ---- behind the fire: two bedrolls (rolled cylinders, the fire side lit), a pillow, the candle in its jar, a
  // crate, a pack; the mage's satchel and books by her log; two mugs
  const roll = (cx, cy, w, RR) => {
    for (let x = -w; x <= w; x++) for (let j = -3; j <= 3; j++) {
      if (Math.abs(x) > w - 2 && Math.abs(j) > 2) continue;
      const v = j / 3.5, strap = Math.abs(x) === 4 || Math.abs(x) === w - 4;
      FL.px(cx + x, cy + j, strap ? WOOD : RR, nrm([0, -v, Math.sqrt(Math.max(0.05, 1 - v * v))]), { bias: strap ? -1.2 : 0 });
    }
    for (let j = -2; j <= 2; j++) for (let i = 0; i < 2; i++) FL.px(cx + w + i, cy + j, RR, [0.8, -j * 0.2, 0.5], { bias: Math.hypot(i, j) < 1.5 ? 0.4 : -1.4 });
  };
  roll(300, 224, 11, RED);
  if (mage) {
    roll(345, 223, 9, BLUE);
    pic(['aabbbbbbaa', 'abccccccba', 'bccddddccb'], { a: '#e8e0cc', b: '#d0c4a8', c: '#bcae90', d: '#a89a7c' }, 333, 217);
    pic(['.aa.', 'abba', 'abba', 'aaaa'], { a: '#6a7a8a', b: '#3a4a5a' }, CAMP.candle.x - 2, CAMP.candle.y - 3);
  }
  if (archer) {
    flBox(367, 214, 11, 12, WOOD, { topH: 2, aoAt: (x, y) => (x - 367) % 4 === 0 ? 0.5 : 0 });
    pic(['.aaaa.', 'abbbba', 'abccba', 'abbbba', 'adbbda', 'abbbba', 'abbbba', 'aaaaaa'], { a: '#4a321e', b: '#7a5634', c: '#c49a50', d: '#5a3e24' }, 361, 216);
  }
  if (mage) {
    pic(['..aaaaaa..', '.abbbbbba.', 'abbbbbbbba', 'abbccbbbba', 'abbbbbbbba', 'aaaaaaaaaa'], { a: '#5a3e5a', b: '#8a6488', c: '#d8b878' }, 380, 242);
    pic(['aaaaaaa', 'bbbbbbb', 'ccccccc', 'ddddddd', 'eeeeeee', 'ddddddd'], { a: '#9a3a6e', b: '#f4e8cc', c: '#2a4a6a', d: '#e8dcc0', e: '#6a4a2a' }, 372, 243);
    put(373, 243, '#f4d27a'); put(378, 243, '#f4d27a');
  }
  const mug = (x, y) => pic(['abba.', 'abbac', 'abba.', '.aa..'], { a: '#5a4a44', b: '#8a7a70', c: '#5a4a44' }, x, y - 3);
  mug(340, 250);
  if (mage) mug(377, 251);

  // Personal effects on the title, in the same light and behind the seated sprites.
  if (this.titleParty && this.seatOf('duelist')) {
    // A violet travelling roll and a pair of cuffed fencing gloves.
    flShadow(274, 295, 259, 5, 0.5);
    roll(283, 255, 10, R('Violet', '#8956ac', { light: '#ffc599', shadow: '#271636' }));
    const leather = { a: '#301c30', b: '#693845', c: '#ad6951', d: '#fbd17b' };
    for (const x of [290, 295]) pic(['acbba','addda','accba','acbba','ababa','.a.a.'], leather, x, x === 290 ? 254 : 253);
  }
  if (this.titleParty && archer) {
    // Three feathered arrows in a leather quiver against the crate.
    flShadow(378, 385, 227, 7, 0.5);
    for (const [i, h] of [[0, 17], [1, 21], [2, 19]]) {
      const tx = 380 + i * 4, ty = 225 - h;
      line(380 + i, 220, tx, ty, (x, y) => put(x, y, '#e5b76d'));
      pic(['a.a','bab','bcb','.c.'], { a: '#ffd395', b: '#bb4a29', c: '#f7dfb7' }, tx - 1, ty);
    }
    pic(['.abbbbbba','.acdddca.','.adcccca.','.aebbcba.','aebbcba..','aebbcba..','aebbca...','acddda...','.aaaa....'],
      { a: '#36212a', b: '#864230', c: '#ba6741', d: '#f8cd73', e: '#d58e47' }, 377, 218);
  }
  if (this.titleParty && this.seatOf('healer')) {
    // A clasped medicine bag and two corked bottles by the lantern staff.
    flShadow(411, 433, 247, 7, 0.6);
    pic(['....aaaaa....','...ab...ba...','.aaaaaaaaaaa.','addddddddddda','adcccccccccba','adcccdddcccba','acbbbdedbbbba','abbbbdedbbbba','abccbdddbccba','abccbbbbbccba','aaaaaaaaaaaaa'],
      { a: '#38283e', b: '#3f6e70', c: '#74bda3', d: '#ffd67e', e: '#fff2c0' }, 418, 235);
    for (const x of [411, 416]) pic(['.aa.','.bb.','bccb','bdcb','bceb','.bb.'],
      { a: '#df9c56', b: '#8fabcc', c: x === 411 ? '#8af6d2' : '#ed7688', d: '#fffee6', e: '#5e5988' }, x, x === 411 ? 240 : 242);
  }

  // ---- the ring of stones round the fire (the back half here; the front half is drawn over the fire by Camp):
  // each stone a little lit dome, its face toward the fire the bright one
  this.stones = [];
  for (let k = 0; k < 11; k++) {
    const a = k / 11 * TAU + 0.2, sx = F.x + Math.cos(a) * 14, sy = F.y + Math.sin(a) * 5, w = 2 + (k % 3 ? 1 : 0);
    this.stones.push({ x: Math.round(sx), y: Math.round(sy), w, front: Math.sin(a) > 0.05 });
  }
  for (const s of this.stones) if (!s.front) for (let j = -2; j <= 0; j++) for (let i = -s.w; i <= s.w; i++) FL.px(s.x + i, s.y + j, STONE, nrm([i / (s.w + 1) - (s.x - F.x) * 0.03, j === -2 ? 0.8 : 0, 0.7]), { ao: j === 0 ? 0.3 : 0 });

  // (their things alone, for a camp somewhere else)
  { const im = new ImageData(W, H), Q = new Uint32Array(im.data.buffer); for (let i = 0; i < Q.length; i++) if (P[i] !== P0[i]) Q[i] = P[i]; const cv = this.things = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(im, 0, 0); }
  // ---- branches reaching into the top of the picture from the trunks, leaves in clumps lit from under by the fire
  for (const [x0, y0, x1, y1, t] of [[214, 150, 300, 118, 2], [434, 160, 380, 116, 2]]) line(x0, y0, x1, y1, (x, y, u) => { for (let j = 0; j < t; j++) FL.px(x, y + j, BARK, [0, j ? -0.8 : 0.6, 0.6]); });
  flCrown([[236, 134, 9], [262, 124, 10], [292, 112, 9], [208, 148, 8], [226, 112, 9], [252, 104, 8], [420, 138, 9], [400, 120, 8], [446, 152, 9], [440, 120, 10], [380, 106, 7]], LEAF);

  // ---- the moon catches the far edges of everything; shadows thrown away from the fire
  flRim([408, 128], [150, 170, 230], 0.35, { y0: -M, y1: AH + M, fade: 420 });
  flShadow(205, 222, 222, 16, 0.5, [-0.5, -0.2]); flShadow(428, 440, 220, 16, 0.5, [0.5, -0.2]);
  flShadowsApply();

  this.bg = document.createElement('canvas'); this.bg.width = W; this.bg.height = H;
  this.bg.getContext('2d').putImageData(img, 0, 0);
};
