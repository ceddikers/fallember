'use strict';
// (v0.39.0) The seven fields still to build from docs/plan/done/11-fields.md. The user: "go ahead and build all the
// designs!" Same rules as js/fields.js: one floor plane, a quiet mid-light fight band, haze in the back, a dark
// blurred front, one or two warm lights, and the wound in every outdoor sky.

// Lays a colour over what is painted there, a of the way (for light shafts and glows that should be smooth, not
// dithered into specks). Light quantised to 4 steps so it still sits as pixel art.
function fieldBlend(c, x, y, rgb, a) {
  x = Math.round(x) + c.M; y = Math.round(y) + c.M;
  if (x < 0 || y < 0 || x >= c.W || y >= c.H || a <= 0) return;
  const i = y * c.W + x, v = c.P[i], k = Math.round(clamp(a, 0, 1) * 4) / 4;
  if (!k) return;
  c.P[i] = packRGB(Math.round((v & 255) + (rgb[0] - (v & 255)) * k), Math.round((v >> 8 & 255) + (rgb[1] - (v >> 8 & 255)) * k), Math.round((v >> 16 & 255) + (rgb[2] - (v >> 16 & 255)) * k));
}
// A floor of noisy tones, lifted toward the middle where the fight is (lift), darker toward the edges and front.
function fieldFloorNoise(c, tones, lift = 16, seed = 0) {
  for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const mid = 1 - clamp(Math.hypot((x - 320) / 290, (y - FIGHT_Y) / 80), 0, 1);
    const base = tones[Math.floor(hash2((x >> 3) + seed, y >> 2, 43) * tones.length)];
    let k = 1 + (hash2(x >> 2, y >> 1, 41 + seed) - 0.5) * 0.08;
    if (hash2(x, y, 45 + seed) < 0.035) k = 0.85; else if (hash2(x, y, 47 + seed) < 0.02) k = 1.12;
    c.put(x, y, fTone(base, k * (1 - Math.max(0, (y - 330) / 160)), mid * lift));
  }
}
// A crack in the ground: a jagged walk from (x, y), dark with a lit lip, or glowing (hot) for the ash fields.
function fieldCrack(c, x, y, len, dir, seed, hot, lip = '#c8d8ee', dark = '#1e2232') {
  let px = x, py = y;
  for (let i = 0; i < len; i++) {
    const a = dir + (hash2(i >> 2, seed, 201) - 0.5) * 1.6;
    px += Math.cos(a) * 1.4; py += Math.sin(a) * 0.5;
    if (hot) {
      c.put(px, py, PK(i % 9 < 6 ? '#ffb040' : '#e86a28'));
      c.put(px, py - 1, PK('#8a2a18')); c.put(px, py + 1, PK('#5a1a14'));
      if (hash2(i, seed, 203) < 0.25) c.put(px + 1, py, PK('#ffd890'));
    } else { c.put(px, py, PK(dark)); c.put(px, py + 1, PK(lip)); }
    if (hash2(i, seed, 205) < 0.04) fieldCrack(c, px, py, len >> 2, a + (hash2(i, seed, 207) < 0.5 ? 0.9 : -0.9), seed + i, hot, lip, dark);
  }
}
// A bare tree: a trunk with crooked branches. col dark body, lit edge on the side the light comes from.
function fieldBareTree(c, x, base, h, col, lit, seed, glow) {
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round(3.5 * (1 - j / h) + 1)), bend = Math.round(Math.sin(j * 0.07 + seed) * 3);
    for (let i = -w; i <= w; i++) c.put(x + i + bend, base - j, PK(i === w ? lit : col));
    if (glow && hash2(j >> 2, seed, 211) < 0.18 && j % 4 < 2) c.put(x + bend, base - j, PK('#e86a28'));
  }
  for (let b = 0; b < 5; b++) {
    const by = base - Math.round(h * (0.4 + 0.12 * b)), dir = (b + seed) % 2 ? 1 : -1, L = Math.round(h * (0.35 - b * 0.05));
    let bx = x + Math.round(Math.sin(by * 0.07 + seed) * 3), yy = by;
    for (let i = 0; i < L; i++) {
      bx += dir; if (i % 3 === 0) yy -= 1; if (hash2(i, b + seed, 213) < 0.15) yy -= 1;
      c.put(bx, yy, PK(col)); if (i < L * 0.5) c.put(bx, yy + 1, PK(col));
      if (i === Math.round(L * 0.6)) for (let k = 1; k < L * 0.4; k++) c.put(bx + dir * Math.round(k * 0.5), yy - k, PK(col));
    }
  }
}
// A shard of crystal: a tall six-sided point, leaning by lean, lit on one face.
function fieldCrystal(c, x, base, h, w, lean) {
  for (let j = 0; j < h; j++) {
    const u = j / h, ww = u > 0.78 ? w * (1 - u) / 0.22 : w, cx = x + lean * j;
    for (let i = Math.round(-ww); i <= Math.round(ww); i++) {
      const f = (i + ww) / (2 * ww + 0.01);
      const col = Math.abs(i) < 1 && u < 0.85 ? '#d8fff8' : f < 0.35 ? '#7ae0d8' : f < 0.7 ? '#2a9a94' : '#14585a';
      c.put(Math.round(cx + i), base - j, PK(col));
    }
  }
  for (let i = -w - 1; i <= w + 1; i++) c.put(x + i, base, PK('#0e3436'));
}
// A floating island of rock: a flat top (grass or stone), a jagged point hanging under it, rim-lit from (lx).
// (v0.56.0) A waterfall, painted as one body of water and not as stripes. The user: "can we make that waterfall look
// more polished and not just a bunch of rectangles". The curtain is a rounded sheet: shaded like a cylinder with the
// light from the left, made of strands that wander a little as they fall and break into long streaks, a bright lip
// where the water rolls over the edge, darker water drawn in where it thins at the sides. Flowing water ends in a
// cloud of spray and foam; frozen water swells into a glassy mound at its foot and hangs icicles from its lip.
// o: x (centre), top, bot, w0 (half width at the top), w1 (at the bottom), frozen, seed, lean (drift of the centre)
function fieldFall(c, o) {
  const { x: cx0, top, bot, w0, w1, frozen, seed = 1, lean = 0 } = o;
  const R = frozen ? ['#22305a', '#34467a', '#4e66a0', '#7a94c8', '#a8c0e8', '#d4e4fa', '#ffffff']
                   : ['#2a3260', '#3e4a80', '#5a6aa4', '#8496d0', '#b4c4f0', '#dce6ff', '#ffffff'];
  const H = bot - top;
  for (let y = top; y < bot; y++) {
    const v = (y - top) / H, cx = cx0 + lean * v, hw = w0 + (w1 - w0) * Math.pow(v, 1.6);
    // the lip: the sheet bulges out a little over the edge, then falls straight
    const lip = Math.max(0, 1 - (y - top) / 5);
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw; if (Math.abs(u) > 1) continue;
      // ragged sides: the sheet frays where it thins
      if (Math.abs(u) > 0.82 && hash2(x, y >> 1, 901 + seed) < (Math.abs(u) - 0.82) * 4) continue;
      // strands: each column of water has its own brightness, which drifts sideways a touch as it falls
      const sx = x + Math.sin(y * 0.045 + x * 0.21 + seed) * 1.4;
      const strand = 0.5 + 0.5 * Math.sin(sx * 1.3 + seed) * Math.cos(sx * 0.47 + seed * 2);
      const streak = hash2(Math.round(sx), Math.floor((y + hash2(Math.round(sx), 0, 903) * 40) / (frozen ? 14 : 9)), 905 + seed);
      // the round of the sheet, lit from the left
      const round = Math.sqrt(1 - u * u), light = round * 0.75 + (-u) * 0.25;
      let k = 0.12 + light * 0.55 + strand * 0.3 + (streak - 0.5) * 0.35 + lip * 0.5;
      const sheen = Math.max(0, 1 - Math.abs(u + 0.42) / 0.16);          // the light caught down the left of the curtain
      k += sheen * (0.35 + 0.25 * Math.sin(y * 0.2 + seed));
      if (frozen) k += Math.sin(y * 0.33 + x * 0.8) * 0.06;          // the ice's rippled skin
      if (Math.abs(u) > 0.88) k -= 0.25;
      let col = R[clamp(Math.floor(k * 6 + bayer(x, y) * 0.9), 0, 6)];
      if (lip > 0.3 && Math.abs(u) < 0.9) col = lip > 0.7 ? R[6] : R[5];
      c.put(x, y, PK(col));
    }
  }
  const cxB = cx0 + lean;
  if (!frozen) {
    // the foot: foam boiling out sideways, and spray thinning into the air above it
    for (let y = -14; y <= 4; y++) for (let x = -w1 * 2.2; x <= w1 * 2.2; x++) {
      const d = Math.hypot(x / (w1 * 2.2), (y + 3) / (y < 0 ? 14 : 5)); if (d > 1) continue;
      const k = (1 - d) * (y < -4 ? 0.7 : 1.1);
      if (bayer(cxB + x, bot + y) < k) c.put(cxB + x, bot + y, PK(hash2(cxB + x, bot + y, 907) < 0.4 ? '#ffffff' : d < 0.5 ? '#e4ecff' : '#b0c0e8'));
    }
  } else {
    // the foot: the ice piled up in a glassy mound, bulging, a cold highlight on its left shoulder
    for (let y = -10; y <= 3; y++) for (let x = -w1 * 1.7; x <= w1 * 1.7; x++) {
      const bump = 1 + 0.18 * Math.sin(x * 0.5 + seed), d = Math.hypot(x / (w1 * 1.7), (y - 3) / (13 * bump)); if (d > 1 || y > 3) continue;
      const lit = -x / (w1 * 1.7) * 0.4 + (1 - d) * 0.6;
      c.put(cxB + x, bot + y, PK(d > 0.9 ? R[1] : lit > 0.62 ? R[6] : lit > 0.45 ? R[5] : lit > 0.25 ? R[4] : R[3]));
    }
    // icicles from the lip, long and short, each a tapering spike with a light edge
    for (let i = -w0; i <= w0; i += 2) {
      if (hash2(i, seed, 909) < 0.3) continue;
      const L = 3 + Math.floor(hash2(i, seed, 911) * 12), x = Math.round(cx0 + i);
      for (let j = 0; j < L; j++) { const w = (1 - j / L) * 1.6; c.put(x, top + 2 + j, PK(j > L - 2 ? R[6] : R[4])); if (w > 1) c.put(x + 1, top + 2 + j, PK(R[2])); }
    }
  }
}
function fieldIsland(c, cx, top, w, depth, lx, far) {
  const k = far ? 0.75 : 1;
  for (let i = -w; i <= w; i++) {
    const u = i / w, under = Math.round(depth * Math.pow(1 - u * u, 0.8) * (0.7 + 0.3 * hash2(i >> 2, cx, 221)));
    const toLight = Math.sign(lx - cx) === Math.sign(i) ? Math.abs(u) : 0;
    for (let j = 0; j <= under; j++) {
      let col = j < 3 ? (far ? '#8a8a6a' : '#7a9a5a') : j / depth < 0.5 ? '#4a3e56' : '#2a2238';
      if (j >= 3 && toLight > 0.8) col = far ? '#c8a888' : '#f0d8a8';
      else if (j >= 3 && hash2(i >> 1, j >> 2, 223) < 0.08) col = '#2a2436';
      else if (j >= 3 && bayer(cx + i, top + j) < j / depth - 0.3) col = '#1e1a2a';
      c.put(cx + i, top + j, far ? fMix(col, '#a87a90', 0.45) : PK(col));
    }
    if (hash2(i, cx, 225) < 0.3 * k) c.put(cx + i, top - 1, PK('#9aba6a'));
  }
}

// The front silhouettes come in more kinds now.
const FRONT_DARK = {
  tide: ['#0f1a20', '#142228', '#2a4a44'], court: ['#141228', '#1c1a34', '#3a4a5a'], road: ['#16122a', '#1e1a32', '#4a3a5a'], grass: ['#16141e', '#1e1a26', '#3d4a3a'], forest: ['#0e1812', '#142018', '#3a5a3a'],
  snow: ['#1a2236', '#222c44', '#8a9ab8'], abbey: ['#141018', '#1c1620', '#3a3040'], rock: ['#0c0a10', '#14121a', '#2a2834'],
  ash: ['#0c0808', '#140e0e', '#4a1e16'], void: ['#14101c', '#1c1626', '#4a3a5a'],
};

FIELDS.shrine = {
  // The Wayside Shrine: the stone shrine on the cliff road at sunset, where the mage was found. A gold sunset,
  // prayer cords strung with cloth strips, stone lanterns, worn steps, frost still clinging where she fought.
  name: 'The Wayside Shrine', lanterns: [{ x: 160, y: 160 }, { x: 480, y: 160 }], sun: { x: 486, y: 150 }, sunCol: [255, 200, 120], amb: [0.66, 0.56, 0.56],
  lights: [{ x: 250, y: 196, r: 90, ry: 0.6, col: [150, 190, 255], a: 0.16 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    fieldSky(c, [[0, '#1e1a3a'], [0.32, '#4a2f5a'], [0.58, '#a8505a'], [0.78, '#e88a50'], [0.92, '#f4b860'], [1, '#f8d488']], -c.M, 176);
    fieldWound(c, 150, 60, 0.9);
    // the sun going down on the right, a pale disc with a haze round it
    for (let y = -30; y <= 30; y++) for (let x = -40; x <= 40; x++) {
      const d = Math.hypot(x, y * 1.2);
      if (d < 11) put(486 + x, 150 + y, PK(d < 8 ? '#fff6dc' : '#ffe2a0'));
      else if (d < 40 && bayer(486 + x, 150 + y) < Math.pow(1 - d / 40, 1.6) * 0.8) put(486 + x, 150 + y, PK('#fcd090'));
    }
    fieldClouds(c, [[60, 92, 110, 6, 1], [300, 46, 120, 6, 2], [560, 96, 150, 8, 3], [240, 118, 170, 6, 4], [420, 132, 90, 4, 5]], '#ffd08a', '#c0706a', '#7a4060');
    fieldRidge(c, 166, 20, 2.1, '#a8607a', '#d08a7a', 182, 0.9, 26);
    fieldMist(c, 156, 176, '#f0b088', 0.4);
    fieldRidge(c, 182, 9, 4.4, '#5e3450', '#764060', 199, 0.5, 18);
    // ---- the shrine: a stone house under a wide curved roof, on a raised base, a dark doorway in its middle
    const L = 230, R = 410;
    for (let y = 168; y < 188; y++) for (let x = L - 10; x < R + 10; x++) {
      let col = (x - L + 10 + (y > 177 ? 11 : 0)) % 22 === 0 || y === 177 ? '#4e4250' : '#7a6c76';
      if (y === 168) col = '#c8a088'; else if (y === 187) col = '#3a2e3a';
      put(x, y, PK(col));
    }
    for (let y = 108; y < 168; y++) for (let x = L; x < R; x++) {
      const row = Math.floor((y - 108) / 8), brick = (x - L + (row % 2) * 9) % 18;
      let col = brick === 0 || (y - 108) % 8 === 0 ? '#5a4c5a' : hash2(x >> 2, row, 231) < 0.5 ? '#8a7a82' : '#82727c';
      if (x > R - 4) col = '#4a3e4c';          // its shaded right side
      put(x, y, PK(col));
    }
    // pillars at the corners and either side of the door, lit on their right by the sun
    for (const px of [L, 292, 340, R - 10]) for (let y = 108; y < 168; y++) for (let i = 0; i < 10; i++) {
      put(px + i, y, PK(i === 0 ? '#3e3240' : i > 7 ? '#d8b098' : y < 112 || y > 163 ? '#6a5a66' : '#a8949a'));
    }
    // the doorway: dark, with a faint warm glow where a candle still burns inside
    for (let y = 120; y < 168; y++) for (let x = 302; x < 340; x++) {
      const arch = y < 132 && Math.hypot(x - 320.5, (y - 132) * 1.2) > 18.5;
      if (arch) continue;
      const g = Math.max(0, 1 - Math.hypot((x - 320) / 16, (y - 166) / 22));
      put(x, y, bayer(x, y) < g * 0.8 ? PK(g > 0.6 ? '#5a3228' : '#3a2026') : PK('#140e18'));
    }
    // the roof: tile rows, a sun-caught ridge, eaves that curl up at their tips
    for (let x = L - 16; x < R + 16; x++) {
      const u = (x - 320) / 106, top = Math.round(82 + 20 * Math.pow(Math.abs(u), 1.5)), bot = Math.round(110 - 7 * Math.pow(Math.abs(u), 7));
      for (let y = top; y <= bot; y++) {
        let col = (y - top) % 4 === 0 ? '#261c2e' : (x >> 2) % 2 ? '#3a2e44' : '#342840';
        if (y === top) col = '#e0a070'; else if (y === top + 1) col = '#8a5a5a';
        if (bot - y < 2) col = '#1a1220';
        put(x, y, PK(col));
      }
    }
    for (const fx of [270, 370]) for (let j = 0; j < 6; j++) { put(fx, 80 - j, PK('#2a2030')); put(fx + 1, 80 - j, PK(j > 3 ? '#e0a070' : '#3a2e44')); }
    // the worn steps up to the door
    for (let s = 0; s < 3; s++) {
      const y0 = 186 + s * 4, x0 = 288 - s * 7, x1 = 352 + s * 7;
      for (let y = y0; y < y0 + 4; y++) for (let x = x0; x < x1; x++) put(x, y, PK(y === y0 ? '#d0b0a0' : y === y0 + 3 ? '#4a3c48' : fMix('#8a7a80', '#a8969a', 1 - Math.abs(x - 320) / 50)));
    }
    // the prayer cord: a thick rope across the front under the eaves, and two more out to posts, all hung with
    // small cloth strips
    const STRIP = ['#ece4dc', '#c04450', '#e8b450', '#ece4dc', '#5a7ac0'];
    const cord = (x0, y0, x1, y1, sag, thick) => {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag);
        put(x, y, PK('#c8a470')); if (thick) { put(x, y + 1, PK('#8a6a48')); if ((x >> 1) % 3 === 0) put(x, y, PK('#e8c890')); }
        if ((x - x0) % 9 === 4) FIELDS.shrine.strips.push({ x, y: y + (thick ? 1 : 0), len: 5 + Math.floor(hash2(x, 1, 233) * 4), col: STRIP[Math.floor(x / 9) % STRIP.length] });          // (v0.40.0: they flutter, js/fields-anim.js)
      }
    };
    FIELDS.shrine.strips = [];
    cord(L, 114, R, 114, 6, true);
    fieldPost(c, 62, 118, 198, -2, 0); fieldPost(c, 578, 118, 198, 2, 0);
    cord(62, 119, L - 14, 108, 14, false); cord(R + 14, 108, 580, 119, 14, false);
    // the stone lanterns on each side: base, shaft, a fire box with its window lit, a wide cap
    const stoneLantern = lx => {
      const B = 198;
      for (const [w, y0, h, kind] of [[22, B - 6, 6, 'b'], [8, B - 30, 24, 's'], [18, B - 34, 4, 'b'], [14, B - 46, 12, 'f'], [26, B - 52, 6, 'c'], [6, B - 57, 5, 'k']]) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const x = lx - (w >> 1) + i, y = y0 + j;
          let col = i === w - 1 ? '#4a3e4c' : j === 0 ? '#c8a8a0' : '#8a7c84';
          if (kind === 'c') col = j === 0 ? '#d0a890' : j < 3 ? '#6a5a66' : '#3e3240';
          if (kind === 'f' && i > 2 && i < w - 3 && j > 2 && j < h - 2) col = j < 6 ? '#ffe2a0' : '#e8a050';
          put(x, y, PK(col));
        }
      }
    };
    stoneLantern(160); stoneLantern(480);
    // ---- the plaza: big swept stone squares, a carved ring round the middle
    const PAV = ['#a08e86', '#988680', '#a8968c', '#92807c'];
    for (let y = FLOOR_TOP; y < AH + c.M; y++) {
      const r = Math.floor((y - FLOOR_TOP) / 18), off = (r % 2) * 20;
      for (let x = -c.M; x < AW + c.M; x++) {
        const cx = Math.floor((x + off + 400) / 40), mid = 1 - clamp(Math.hypot((x - 320) / 280, (y - FIGHT_Y) / 80), 0, 1);
        let k = 1 + (hash2(x >> 2, y >> 1, 241) - 0.5) * 0.07;
        if ((y - FLOOR_TOP) % 18 === 0) k = 1.14; else if ((y - FLOOR_TOP) % 18 === 17 || (x + off + 400) % 40 === 39) k = 0.66;
        else if (hash2(x, y, 243) < 0.03) k = 0.88;
        put(x, y, fTone(PAV[Math.floor(hash2(cx, r, 245) * PAV.length)], k * (1 - Math.max(0, (y - 330) / 170)), mid * 14));
      }
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#4a3a44'));
    for (let a = 0; a < 1600; a++) {
      const t = a / 1600 * Math.PI * 2, x = Math.round(320 + Math.cos(t) * 232), y = Math.round(FIGHT_Y + 4 + Math.sin(t) * 60);
      put(x, y, PK('#6a5a5e')); put(x, y + 1, PK('#c8b4a8'));
      if (a % 200 === 0) for (let j = -3; j <= 3; j++) put(x + Math.round(Math.cos(t) * j), y + Math.round(Math.sin(t) * j * 0.3), PK('#6a5a5e'));
    }
    // frost where she fought: on the steps' left, under the left lantern, in patches at the back of the plaza
    // (v0.40.0) rime laid softly over the stone, thickest at its heart, with a few crystals catching the light
    for (const [fx, fy, rx, ry] of [[276, 192, 26, 6], [160, 202, 30, 6], [214, 214, 40, 7], [96, 236, 30, 6]]) {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        const d = Math.hypot(x / rx, y / ry) + (hash2(fx + x >> 2, fy + y >> 1, 247) - 0.5) * 0.3;
        if (d < 1) put(fx + x, fy + y, fMix(PAV[1], '#d8e6f4', 0.25 + 0.6 * (1 - d)));
      }
      for (let i = 0; i < 6; i++) { const x = fx + (hash2(fx, i, 249) - 0.5) * rx, y = fy + (hash2(fy, i, 249) - 0.5) * ry * 0.8; put(x, y, PK('#ffffff')); put(x + 1, y, PK('#e8f2fc')); }
    }
    for (let i = 0; i < 9; i++) { const ix = 222 + i * 5 + Math.floor(hash2(i, 0, 251) * 3), len = 2 + Math.floor(hash2(i, 1, 251) * 5); for (let j = 0; j < len; j++) put(ix, 111 + j, PK(j < len - 1 ? '#c8daee' : '#f4faff')); }
    // pebbles and leaves at the plaza's edges
    for (let i = 0; i < 160; i++) {
      const x = Math.floor(hash2(i, 1, 253) * (AW + 16)) - 8, y = FLOOR_TOP + 4 + Math.floor(hash2(i, 2, 253) * (AH - FLOOR_TOP));
      const mid = 1 - clamp(Math.hypot((x - 320) / 250, (y - FIGHT_Y) / 70), 0, 1);
      if (hash2(i, 3, 253) < mid) continue;
      put(x, y, PK(hash2(i, 4, 253) < 0.5 ? '#c8783a' : '#8a4a30')); put(x + 1, y, PK('#6a3a28'));
    }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'shrine');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'grass');
  },
};

FIELDS.mistpine = {
  // Mistpine Hollow. (v0.56.0) Painted again after the user's pictures of the rival and the duelist on the mountain
  // road (docs/look/cutscenes/rival-road, rival-after, duelist-join): a violet dusk going pink and gold where the sun
  // sits between the peaks, a sea of mist in the valleys, pine slopes, temple halls with lit windows on a cliff and a
  // waterfall under them, a rope fence along the road, a stone lantern, mossy boulders, red maple, and the old cobbled
  // road itself catching the last warm light.
  name: 'Mistpine Hollow', lanterns: [{ x: 588, y: 160 }], sun: { x: 470, y: 96 }, sunCol: [255, 190, 150], amb: [0.6, 0.54, 0.7],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    fieldSky(c, [[0, '#24264e'], [0.25, '#3e3a6e'], [0.5, '#7a5a92'], [0.72, '#c87a9a'], [0.88, '#f0a090'], [1, '#f8d098']], -c.M, 130);
    // small dappled clouds, pink and gold underneath, as in the pictures
    for (let i = 0; i < 70; i++) {
      const cx = hash2(i, 1, 801) * (AW + 40) - 20, cy = 6 + hash2(i, 2, 801) * 70, w = 10 + hash2(i, 3, 801) * 26, h = 2 + hash2(i, 4, 801) * 3;
      for (let x = -w / 2; x < w / 2; x++) { const u = (x + w / 2) / w, top = Math.round(h * Math.sin(Math.PI * u)); for (let j = -top; j <= 1; j++) {
        const lit = cy > 45 ? (j > -1 ? '#f8c098' : '#e09098') : (j > -1 ? '#c87a9c' : '#6a5486');
        put(Math.round(cx + x), Math.round(cy + j), PK(j > -1 || bayer(x, j) < 0.3 ? lit : cy > 45 ? '#a86a90' : '#4e4478'));
      } }
    }
    fieldWound(c, 190, 44, 0.9, '#6a3a5a');
    // the sun low between two peaks, and its glow on the sky round it
    for (let y = -40; y <= 40; y++) for (let x = -60; x <= 60; x++) { const d = Math.hypot(x, y * 1.4); if (d < 60 && bayer(470 + x, 96 + y) < Math.pow(1 - d / 60, 2) * 0.6) put(470 + x, 96 + y, PK('#ffd8a0')); }
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (Math.hypot(x, y) < 7.5) put(470 + x, 96 + y, PK(Math.hypot(x, y) < 5 ? '#fff6dc' : '#ffe0a8'));
    // the far peaks, sharp, violet, their sunward edges lit pink
    const peaks = (base, amp, s, col, rim, yEnd) => {
      fieldRidge(c, base, amp, s, col, col, yEnd, 1.2, 40);
      for (let x = -c.M; x < AW + c.M; x++) for (let y = 0; y < yEnd; y++) { const i = (y + c.M) * c.W + x + c.M; if (c.P[i] === PK(col)) { const lit = x < 470 ? 0.7 : 0.3; for (let j = 0; j < 2; j++) if (hash2(x >> 1, j, 803 + s) < lit) put(x, y + j, PK(rim)); break; } }
    };
    peaks(112, 24, 1.4, '#6a5a8e', '#d890a8', 150);
    fieldMist(c, 96, 136, '#c0a8c8', 0.5);
    peaks(128, 18, 4.2, '#4e4a7a', '#a8789c', 160);
    fieldMist(c, 116, 152, '#b8aacc', 0.62);
    // the cliff with the temple halls on it and the waterfall falling from under them into the mist
    for (let y = 92; y < 176; y++) { const w = 46 + Math.round(Math.sin(y * 0.11) * 4 + (y - 92) * 0.25); for (let x = 382 - (w >> 1); x < 382 + (w >> 1); x++) {
      const band = Math.floor((y + x * 0.4) / 7), n = hash2(x >> 1, y >> 1, 805);
      let col = ['#4a4670', '#544e7a', '#463f68'][band % 3];
      if (x > 382 + (w >> 1) - 3) col = '#8a7aa0'; else if (n < 0.08) col = '#34304e';
      if (hash2(x >> 2, y >> 2, 807) < 0.18) col = hash2(x, y, 809) < 0.5 ? '#3a4a4a' : '#4a5a4e';
      put(x, y, PK(col));
    } }
    const hall = (hx, hy, w) => {          // a temple hall: stone base, red-brown posts, lit windows, a curved dark roof
      for (let y = hy; y < hy + 9; y++) for (let x = hx; x < hx + w; x++) put(x, y, PK(y === hy + 8 ? '#3a3050' : (x - hx) % 6 < 1 ? '#5a2a2a' : (y > hy + 2 && y < hy + 7 && (x - hx) % 6 > 1) ? (hash2(x, y, 811) < 0.2 ? '#ffe8a0' : '#f0b860') : '#6a3a34'));
      for (let j = 0; j < 6; j++) { const over = 4 + j, curl = j < 2 ? 2 : 0; for (let x = hx - over; x < hx + w + over; x++) { const edge = x < hx - over + 2 || x > hx + w + over - 3; put(x, hy - 1 - j + (edge && j === 0 ? -curl : 0), PK(j === 0 ? '#5a5070' : j < 3 ? '#2e2840' : '#3a3450')); } }
      for (let x = hx + (w >> 1) - 1; x < hx + (w >> 1) + 2; x++) put(x, hy - 8, PK('#c8a050'));
    };
    hall(360, 92, 26); hall(394, 112, 16); hall(352, 132, 14);
    fieldFall(c, { x: 409, top: 120, bot: 172, w0: 4, w1: 7, seed: 5, lean: 1 });
    fieldFall(c, { x: 365, top: 146, bot: 172, w0: 3, w1: 4, seed: 6 });
    fieldMist(c, 150, 186, '#c8bcd8', 0.6);
    // pine slopes coming down on both sides, the pines as dark spires with a cool rim
    const pine = (px, base, h, far) => {
      const dark = far ? '#3e4266' : '#263040', mid = far ? '#4a4e72' : '#30404c', rim = far ? '#7a7aa0' : '#5a6a7a';
      for (let y = 0; y < h; y++) { const u = y / h, w = Math.round(u * h * 0.32 * (0.85 + 0.15 * Math.sin(y * 1.7)) * ((y % 5) < 2 ? 0.8 : 1)); for (let x = -w; x <= w; x++) put(px + x, base - h + y, PK(x === w && !far ? rim : x > w * 0.4 ? mid : dark)); }
      for (let y = 0; y < 4; y++) put(px, base + y, PK('#2a2030'));
    };
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash2(i, 1, 821) * AW), side = x < 300 ? 1 - x / 300 : x > 470 ? (x - 470) / 170 : 0; if (side <= 0.05) continue; const base = 176 - side * 40 + hash2(i, 2, 821) * 8; pine(x, Math.round(base), Math.round(14 + hash2(i, 3, 821) * 10), true); }
    // the slopes under them
    for (let x = -c.M; x < AW + c.M; x++) { const side = x < 300 ? 1 - x / 300 : x > 470 ? (x - 470) / 170 : 0, top = Math.round(180 - side * 40); for (let y = top; y < 199; y++) put(x, y, PK(bayer(x, y) < (y - top) / 30 ? '#38334e' : '#423c5e')); }
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, 1, 823) * AW), side = x < 260 ? 1 - x / 260 : x > 500 ? (x - 500) / 140 : 0; if (side <= 0.1) continue; pine(x, Math.round(198 - side * 26 + hash2(i, 2, 823) * 6), Math.round(26 + side * 30 + hash2(i, 3, 823) * 14), false); }
    // the road's rope fence along the back, posts with rope sagging between
    for (let k = 0; k < 9; k++) { const x = 300 + k * 26, top = 172 + k * 0.8;
      for (let y = Math.round(top); y < 200; y++) for (let i = 0; i < 4; i++) put(x + i, y, PK(y < top + 2 ? '#a88a62' : i === 0 ? '#3a2a20' : i === 3 ? '#8a6a48' : '#5a4232'));
      if (k < 8) for (const ry of [178, 188]) for (let i = 4; i < 26; i++) { const u = (i - 4) / 22; put(x + i, Math.round(ry + k * 0.8 + Math.sin(Math.PI * u) * 3), PK('#7a6248')); put(x + i, Math.round(ry + k * 0.8 + Math.sin(Math.PI * u) * 3) + 1, PK('#4a3a2e')); } }
    // the stone lantern on the right, moss on its cap, its window lit
    { const lx = 588; const tier = (y0, h, w, col) => { for (let y = y0; y < y0 + h; y++) for (let x = -w; x <= w; x++) put(lx + x, y, PK(x === -w ? '#b8b0c8' : x > w - 2 ? '#4a4660' : y === y0 ? '#a8a0bc' : col)); };
      tier(188, 10, 8, '#7a7490'); tier(176, 12, 3, '#6e6886'); tier(170, 6, 9, '#8a84a0');
      tier(156, 14, 7, '#7a7490'); for (let y = 159; y < 167; y++) for (let x = -4; x <= 4; x++) put(lx + x, y, PK(Math.abs(x) < 2 && y > 160 ? '#fff0c0' : x === 0 || y === 163 ? '#5a3a2a' : '#f0b860'));
      for (let j = 0; j < 6; j++) for (let x = -11 + j; x <= 11 - j; x++) put(lx + x, 155 - j, PK(j === 0 ? '#5a5470' : hash2(x, j, 825) < 0.5 ? '#6a8a4a' : '#8a84a0'));
      put(lx, 148, PK('#8a84a0')); put(lx, 147, PK('#a8a0bc'));
    }
    // mossy lavender boulders at the road's edges
    const boulder = (bx, by, w, h, s) => { for (let y = -h; y <= 0; y++) for (let x = -w; x <= w; x++) {
      const e = Math.hypot(x / w, (y + h * 0.1) / h) + (hash2(x + bx >> 2, y >> 2, 827 + s) - 0.5) * 0.15; if (e > 1) continue;
      const lit = -x / w * 0.5 - y / h * 0.6;
      let col = lit > 0.5 ? '#aca2c4' : lit > 0.15 ? '#8a80a6' : lit > -0.2 ? '#6c6288' : '#4e4468';
      if (y < -h * 0.45 && hash2(x + bx >> 1, y >> 1, 829 + s) < 0.55) col = hash2(x, y, 831) < 0.5 ? '#7a9a4a' : '#5a7a3e';
      if (e > 0.94) col = y < -h * 0.3 ? '#c0b8d4' : '#342e4a';
      put(bx + x, by + y, PK(col));
    } };
    boulder(30, 204, 30, 24, 1); boulder(82, 202, 16, 12, 2); boulder(540, 202, 22, 16, 3); boulder(620, 206, 26, 28, 4);
    // red maple: branches in from the top right, a red shrub at the left foot
    const leaf = (x, y, s) => { const col = ['#e04a3a', '#c8303a', '#f07040', '#a82a3a', '#f0a040'][s % 5]; for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, -1], [2, -1], [0, -2], [-1, 1], [1, 1]]) put(x + dx, y + dy, PK(dx === 0 && dy === 0 ? '#7a2030' : col)); };
    { let bx = AW + c.M, by = 4; for (let i = 0; i < 150; i++) { bx -= 1; by += hash2(i >> 3, 2, 833) < 0.5 ? 0.12 : 0.3; put(bx, by, PK('#2a1a1e')); put(bx, by + 1, PK('#4a3030')); } }
    for (let k = 0; k < 16; k++) { const u = k / 15, cx = AW + 4 - u * 168, cy = 6 + u * 30 + hash2(k, 2, 835) * 18, R = 14 - u * 6;
      for (let i = 0; i < 40; i++) { const an = hash2(k, i, 837) * 6.28, r = Math.sqrt(hash2(i, k, 839)) * R; leaf(Math.round(cx + Math.cos(an) * r * 1.3), Math.round(cy + Math.sin(an) * r * 0.8), (k + i) % 5); } }
    for (let i = 0; i < 60; i++) { const an = hash2(i, 1, 841) * Math.PI, r = Math.sqrt(hash2(i, 2, 841)) * 18; leaf(Math.round(124 + Math.cos(an) * r * 1.4), Math.round(200 - Math.sin(an) * r), i % 5); }
    // ---- the floor: the old cobbled road, rounded stones in lavender grey, moss and grass in the gaps at its edges,
    // the warm light lying along the stones' tops toward the sun
    // (cells round jittered points: each pixel belongs to the nearest point's stone, and where two stones nearly
    // tie it is the gap between them; the stones grow a little toward the camera)
    const CS = ['#8a8098', '#7e7690', '#968ca6', '#847a94', '#9086a0'], GW = 22, GH = 12;
    const pt = (gx, gy) => [gx * GW + (gy % 2 ? GW / 2 : 0) + (hash2(gx, gy, 843) - 0.5) * GW * 0.6, FLOOR_TOP + gy * GH + (hash2(gy, gx, 845) - 0.5) * GH * 0.5];
    for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const gy0 = Math.round((y - FLOOR_TOP) / GH), gx0 = Math.round(x / GW);
      let d1 = 1e9, d2 = 1e9, best = null;
      for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) {
        const [px, py] = pt(gx, gy), d = Math.hypot(x - px, (y - py) * 1.7);
        if (d < d1) { d2 = d1; d1 = d; best = [gx, gy, px, py]; } else if (d < d2) d2 = d;
      }
      const mid = 1 - clamp(Math.hypot((x - 320) / 280, (y - FIGHT_Y) / 80), 0, 1), shade = 1 - Math.max(0, (y - 320) / 200);
      if (d2 - d1 < 1.8) {          // the gap: dark earth, moss and grass at the road's edges
        put(x, y, PK(mid < 0.45 && hash2(x, y, 853) < 0.5 - mid ? (hash2(x, y, 855) < 0.5 ? '#5a7a44' : '#7a9a50') : '#3a3448'));
        continue;
      }
      const [gx, gy, px, py] = best, base = CS[Math.floor(hash2(gx, gy, 847) * CS.length)], dy = (y - py) / GH;
      let k = (1 - dy * 0.35) * shade;
      if (d2 - d1 < 3.2 && y > py) k *= 0.8;          // the stone's lower lip in its own shadow
      if (hash2(x, y, 849) < 0.07) k *= 0.9;
      let col = fTone(base, k, mid * 10);
      const warm = clamp(1 - Math.abs(px - 330) / 210, 0, 1) * clamp(1 - (py - FLOOR_TOP) / 130, 0, 1);
      if (dy < -0.15 && d2 - d1 > 3 && hash2(x >> 1, gy, 851) < 0.2 + warm * 0.55) col = fMix('#c8b0b0', '#f4d4ac', warm);
      put(x, y, col);
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#2a2438'));
    // fallen maple leaves and small pink flowers at the road's edges
    for (let i = 0; i < 30; i++) { const x = Math.floor(hash2(i, 1, 859) * AW), y = 206 + Math.floor(hash2(i, 2, 859) * 150); if (Math.abs(x - 320) < 200 && Math.abs(y - FIGHT_Y) < 50) continue; leaf(x, y, i); }
    for (const [x, y] of [[20, 336], [40, 344], [600, 330], [624, 340], [12, 300]]) { for (let a = 0; a < 5; a++) put(x + Math.round(Math.cos(a * 1.26) * 2), y + Math.round(Math.sin(a * 1.26) * 2), PK('#f0a0c0')); put(x, y, PK('#f8e080')); }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mistpine');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'road');
  },
};

FIELDS.mere = {
  // The Frozen Mere: a frozen lake in a bowl of snowy peaks under a pale moon. The ice holds the sky.
  name: 'The Frozen Mere', lanterns: [], sun: { x: 130, y: 44 }, sunCol: [180, 205, 255], amb: [0.46, 0.53, 0.72],
  lights: [{ x: 320, y: 250, r: 220, ry: 0.4, col: [150, 190, 255], a: 0.22 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    const SKY = [[0, '#070a1a'], [0.4, '#101a36'], [0.75, '#22325a'], [1, '#4a5a82']];
    fieldSky(c, SKY, -c.M, 176);
    // stars: sparse, single pixels, never a busy field
    for (let i = 0; i < 70; i++) { const x = Math.floor(hash2(i, 1, 301) * AW), y = Math.floor(hash2(i, 2, 301) * 120) - 4; put(x, y, PK(hash2(i, 3, 301) < 0.2 ? '#ffffff' : '#9aaad0')); }
    // the moon, with a soft ring of haze
    for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) {
      const d = Math.hypot(x, y);
      if (d < 12) put(130 + x, 44 + y, PK(hash2(x >> 1, y >> 1, 303) < 0.2 && d < 10 ? '#c8d0e0' : x + y > 8 ? '#d8e0ee' : '#f0f4fa'));
      else if (d < 40 && bayer(130 + x, 44 + y) < Math.pow(1 - d / 40, 2) * 0.7) put(130 + x, 44 + y, PK('#3a4c7a'));
    }
    fieldWound(c, 476, 52, 0.85, '#5a2a40');
    fieldClouds(c, [[470, 56, 170, 6, 1], [520, 46, 100, 4, 2], [250, 80, 140, 5, 3]], '#5a6a96', '#2e3a64', '#22305a');
    // the bowl of snow peaks: snow on the tops, dark rock going down
    const peaks = (base, amp, s, snow, rock, yEnd, sharp) => {
      for (let x = -c.M; x < AW + c.M; x++) {
        const w = 0.5 * Math.sin(x * 0.021 + s) + 0.3 * Math.sin(x * 0.057 + s * 3) + 0.2 * Math.sin(x * 0.13 + s * 5);
        const pk = sharp * (1 - Math.abs(Math.sin(x * (0.026 + 0.012 * Math.sin(x * 0.007 + s)) + s * 2))) * (0.55 + 0.45 * Math.sin(x * 0.017 + s * 4));
        const y0 = Math.round(base - amp * (w + pk) - (hash2(x >> 1, s, 304) < 0.4 ? 1 : 0));
        for (let y = y0; y < yEnd; y++) {
          const depth = y - y0, sn = depth < 6 + 8 * hash2(x >> 2, s, 305) || (depth < 22 && hash2(x >> 1, y >> 2, 307) < 0.3 - depth / 80);
          const lit = Math.sin(x * 0.034 + s * 2) > 0;          // the moon is on the left: left faces bright
          put(x, y, PK(sn ? (lit ? snow[0] : snow[1]) : bayer(x, y) < depth / 50 ? rock[1] : rock[0]));
        }
      }
    };
    peaks(150, 30, 1.4, ['#c8d4ec', '#8a9cc4'], ['#3a4870', '#2a3658'], 180, 1.1);
    fieldMist(c, 150, 176, '#5a6c9a', 0.35);
    peaks(170, 16, 3.9, ['#dae4f4', '#9aaad0'], ['#26304e', '#1c2440'], 199, 0.7);
    // (v0.56.0) the snowy pine forest round the far shore, in the blue fog (the user's mist picture)
    const spine = (px, base, h, far) => {
      for (let y = 0; y < h; y++) { const v = y / h, tier = (y % 6) / 6, w = Math.round(v * h * 0.3 * (0.75 + 0.25 * tier));
        for (let x = -w; x <= w; x++) { const snow = tier < 0.34 && x < w * 0.6 && hash2(px + x, y, 345) < 0.8; put(px + x, base - h + y, PK(snow ? (far ? '#9aaad0' : '#e4ecfa') : far ? (x > 0 ? '#2a3660' : '#34406a') : (x > w * 0.3 ? '#141c34' : '#1c2640'))); } }
    };
    for (let i = 0; i < 46; i++) { const x = Math.floor(hash2(i, 1, 347) * 560); spine(x, 186 + Math.floor(hash2(i, 2, 347) * 6), 16 + Math.floor(hash2(i, 3, 347) * 12), true); }
    fieldMist(c, 166, 196, '#6a7cac', 0.45);
    for (let i = 0; i < 22; i++) { const x = Math.floor(hash2(i, 1, 349) * 540); if (x > 150 && x < 470 && hash2(i, 4, 349) < 0.6) continue; spine(x, 199, 24 + Math.floor(hash2(i, 3, 349) * 20), false); }
    // (v0.56.0, after the user's picture of the bearer's sword) a ruin on a cliff on the right, its water frozen as it
    // fell down three ledges: the cliff in tiers, snow on every ledge, the falls painted as bodies of ice (fieldFall)
    const cliffX = y => Math.round(536 + Math.sin(y * 0.06) * 5 + (y < 60 ? (60 - y) * 0.5 : 0) - (y > 110 ? 8 : 0) - (y > 156 ? 10 : 0));
    for (let y = 30; y < 199; y++) for (let x = cliffX(y); x < AW + c.M; x++) {
      const band = Math.floor((y + x * 0.3) / 8), n = hash2(x >> 1, y >> 1, 309), e = x - cliffX(y);
      let col = ['#232c4a', '#1e2642', '#28304e'][band % 3];
      if (e < 2) col = '#6a7aa4'; else if (e < 4) col = '#3a4670'; else if (n < 0.07) col = '#141a30';
      if (hash2(x >> 2, y >> 1, 321) < 0.07) col = '#4a5a84';          // frost in the cracks
      put(x, y, PK(col));
    }
    // the ledges: a lip of rock with snow lying deep on it, overhanging a touch
    for (const ly of [58, 110, 156]) for (let x = cliffX(ly) - 6; x < AW + c.M; x++) {
      const d = 3 + Math.round(2 * Math.sin(x * 0.2 + ly) + hash2(x >> 1, ly, 323) * 2);
      for (let j = -d; j < 3; j++) put(x, ly + j, PK(j < -d + 2 ? '#f4f8ff' : j < 0 ? (x < 580 ? '#d4e0f4' : '#b0c0e0') : '#1a2038'));
      if (hash2(x, ly, 325) < 0.35) for (let j = 0; j < 2 + Math.floor(hash2(x, ly, 327) * 6); j++) put(x, ly + 3 + j, PK(j === 0 ? '#c8dcf4' : '#8aa4d0'));          // icicles under it
    }
    fieldFall(c, { x: 596, top: 58, bot: 110, w0: 9, w1: 13, frozen: true, seed: 1, lean: -2 });
    fieldFall(c, { x: 588, top: 110, bot: 156, w0: 13, w1: 19, frozen: true, seed: 2, lean: -3 });
    fieldFall(c, { x: 578, top: 156, bot: 198, w0: 18, w1: 28, frozen: true, seed: 3, lean: -2 });
    fieldFall(c, { x: 622, top: 112, bot: 156, w0: 4, w1: 6, frozen: true, seed: 4 });
    // the ruin above: two broken piers and an arch, snow on every top
    for (let y = 8; y < 56; y++) for (let x = 556; x < AW + c.M; x++) {
      const inArch = (Math.hypot((x - 600) / 18, (y - 30) / 20) < 1 && y > 10) || (Math.abs(x - 600) < 18 && y >= 30), broke = x < 570 && y < 26 + (x - 556);
      if (inArch || broke) continue;
      const row = Math.floor(y / 7), bx = (x + (row % 2 ? 5 : 0)) % 10;
      let col = hash2((x + (row % 2 ? 5 : 0)) / 10 | 0, row, 329) < 0.5 ? '#5a6488' : '#4e587c';
      if (y % 7 === 0 || bx === 0) col = '#2e3656';
      if (x < 558 || (Math.abs(x - 600) < 20 && Math.abs(x - 600) > 17)) col = '#8a9ac0';
      put(x, y, PK(col));
    }
    for (let x = 554; x < AW + c.M; x++) { const top = x < 570 ? 26 + (x - 556) - 2 : 8; for (let j = 0; j < 3; j++) put(x, top - 2 + j, PK(j ? '#d4e0f4' : '#f4f8ff')); }
    // the ice reaching back to the far shore
    for (let y = 176; y < 199; y++) for (let x = -c.M; x < cliffX(y); x++) put(x, y, PK(bayer(x, y) < (y - 176) / 23 ? '#5a6e98' : '#4a5a86'));
    // (v0.56.0) the old arches on the left, as in the pictures: stone gone blue with frost, snow on them, icicles
    for (const [ax, w, h, s] of [[-8, 74, 150, 1], [92, 44, 96, 2]]) {
      const top = 199 - h;
      for (let y = top; y < 199; y++) for (let x = ax; x < ax + w; x++) {
        const u = (x - ax) / w, arch = Math.abs(u - 0.5) < 0.32 && (y > top + 22 + Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.5) / 0.32, 2)))) * 18));
        if (arch) continue;
        const row = Math.floor(y / 8), bx = (x + (row % 2 ? 6 : 0)) % 12;
        let col = hash2((x + (row % 2 ? 6 : 0)) / 12 | 0, row, 331 + s) < 0.5 ? '#5a6890' : '#66749a';
        if (y % 8 === 0 || bx === 0) col = '#34406a';
        if (x === ax || x === ax + 1) col = '#a8b8dc';          // the moonlit side
        if (hash2(x >> 1, y >> 2, 333) < 0.08) col = '#c8d8f0';          // frost
        put(x, y, PK(col));
      }
      for (let x = ax - 2; x < ax + w + 2; x++) { const d = 2 + Math.round(hash2(x >> 1, s, 335) * 3); for (let j = 0; j < d; j++) put(x, top - d + j + 1, PK(j < 2 ? '#f4f8ff' : '#c8d4ec')); if (hash2(x, s, 337) < 0.4) for (let j = 0; j < 2 + Math.floor(hash2(x, s, 339) * 8); j++) put(x, top + 1 + j, PK(j ? '#9ab4dc' : '#e0ecff')); }
      // icicles inside the arch's curve
      for (let x = ax + Math.round(w * 0.2); x < ax + Math.round(w * 0.8); x += 2) { const u = (x - ax) / w, ay = top + 22 + Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.5) / 0.32, 2)))) * 18); if (hash2(x, s, 341) < 0.6) for (let j = 0; j < 2 + Math.floor(hash2(x, s, 343) * 7); j++) put(x, ay + 1 + j, PK(j ? '#9ab4dc' : '#e0ecff')); }
    }
    // dead reeds standing out of the ice
    for (let i = 0; i < 46; i++) {
      const left = i < 24, x = left ? 130 + Math.floor(hash2(i, 1, 311) * 70) : 470 + Math.floor(hash2(i, 1, 311) * 60);
      const base = 200 + Math.floor(hash2(i, 2, 311) * 10), h = 10 + Math.floor(hash2(i, 3, 311) * 14), lean = (hash2(i, 4, 311) - 0.5) * 0.3;
      for (let j = 0; j < h; j++) put(x + Math.round(lean * j), base - j, PK(j > h - 3 ? '#8a7a5a' : '#4a4436'));
    }
    // ---- the ice: it holds the sky behind the fighters, the moon's streak in it, cracks running across
    for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const mid = 1 - clamp(Math.hypot((x - 320) / 290, (y - FIGHT_Y) / 80), 0, 1), back = clamp(1 - (y - FLOOR_TOP) / 46, 0, 1);
      let col = fMix('#5a72a0', '#7a92bc', mid + (hash2(x >> 3, y >> 2, 313) - 0.5) * 0.1);
      if (back > 0 && bayer(x, y) < back * 0.8) col = fMix('#3a4a7a', '#22325a', back);
      const moon = 1 - Math.abs(x - 130) / (8 + (y - FLOOR_TOP) * 0.2);
      if (moon > 0 && y < 260 && bayer(x, y) < moon * (1 - (y - FLOOR_TOP) / 62)) col = PK('#c8d4ee');
      if (hash2(x >> 1, y, 315) < 0.012) col = PK('#a8bce0');
      put(x, y, col);
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#c8d4ec'));
    // (v0.56.0) the ice's crack network, as in the pictures: plates meeting in pale lines, faint behind the fighters
    { const GW = 44, GH = 18, pt = (gx, gy) => [gx * GW + (gy % 2 ? GW / 2 : 0) + (hash2(gx, gy, 351) - 0.5) * GW * 0.7, FLOOR_TOP + gy * GH + (hash2(gy, gx, 353) - 0.5) * GH * 0.6];
      for (let y = FLOOR_TOP + 4; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
        const gy0 = Math.round((y - FLOOR_TOP) / GH), gx0 = Math.round(x / GW); let d1 = 1e9, d2 = 1e9;
        for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) { const [px, py] = pt(gx, gy), d = Math.hypot(x - px, (y - py) * 2.2); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
        if (d2 - d1 > 1.2) continue;
        const mid = 1 - clamp(Math.hypot((x - 320) / 260, (y - FIGHT_Y) / 70), 0, 1);
        if (hash2(x, y, 355) < 0.55 - mid * 0.5) put(x, y, PK(mid > 0.5 ? '#8aa2cc' : '#c8daf4'));
      } }
    for (const [x, y, len, dir, s] of [[40, 230, 120, 0.1, 1], [470, 216, 90, 0.3, 2], [200, 330, 150, -0.1, 3], [560, 300, 70, 2.8, 4], [300, 214, 60, 0, 5]]) fieldCrack(c, x, y, len, dir, s, false);
    // snow drifts along the edges and front corners
    for (let x = -c.M; x < AW + c.M; x++) {
      const side = Math.max(0, 1 - Math.min(x + 8, AW + 8 - x) / 130);
      const h = Math.round(side * side * 60 + Math.sin(x * 0.05) * 4 * side);
      for (let j = 0; j < h; j++) { const y = AH + c.M - 1 - j - Math.round(side * 40); put(x, y, PK(j > h - 3 ? '#f0f6ff' : j > h - 10 ? '#d0dcee' : '#a8b8d4')); }
    }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mere');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'snow');
  },
};

FIELDS.abbey = {
  // The Lantern Abbey: a ruined abbey's great hall at night, its roof gone, hundreds of small lanterns still hung.
  // Tall broken windows of coloured glass, pillars, a bell in a broken tower, candle niches, a worn tiled floor.
  name: 'The Lantern Abbey', lanterns: [{ x: 152, y: 98 }, { x: 488, y: 98 }], sun: { x: 320, y: 40 }, sunCol: [255, 120, 110], amb: [0.5, 0.46, 0.6],
  lights: [{ x: 166, y: 150, r: 90, col: [200, 90, 100], a: 0.2 }, { x: 474, y: 150, r: 90, col: [90, 130, 230], a: 0.2 }, { x: 320, y: 120, r: 120, col: [255, 200, 120], a: 0.25 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    fieldSky(c, [[0, '#0c0a1c'], [0.6, '#1e1a36'], [1, '#2e2648']], -c.M, 120);
    for (let i = 0; i < 30; i++) put(Math.floor(hash2(i, 1, 321) * AW), Math.floor(hash2(i, 2, 321) * 60), PK('#8a8ab0'));
    fieldWound(c, 320, 34, 1);
    // the back wall: dark blocks, its top broken where the roof fell
    const wallTop = x => Math.round(44 + Math.sin(x * 0.05) * 8 + (hash2(x >> 3, 0, 323) - 0.5) * 14 + (x < 120 ? -26 : 0));
    for (let x = -c.M; x < AW + c.M; x++) for (let y = wallTop(x); y < 199; y++) {
      const row = Math.floor(y / 9), b = (x + (row % 2) * 12) % 24;
      put(x, y, PK(y === wallTop(x) ? '#6a5a76' : b === 0 || y % 9 === 0 ? '#241e2e' : hash2(x >> 3, row, 325) < 0.5 ? '#3a3246' : '#342c40'));
    }
    // three tall pointed windows of coloured glass, some panes gone to the night
    const GLASS = ['#8a2a3a', '#2a4a8a', '#c8a040', '#2a6a4a', '#6a3a8a'];
    for (const wx of [166, 320, 474]) {
      for (let y = 58; y < 176; y++) for (let x = wx - 22; x <= wx + 22; x++) {
        const arch = y < 80 && Math.hypot(Math.abs(x - wx) + 14, (y - 80)) > 36; if (arch) continue;
        const edge = Math.abs(x - wx) > 19 || y > 172 || (y < 80 && Math.hypot(Math.abs(x - wx) + 14, y - 80) > 33);
        if (edge) { put(x, y, PK(x > wx ? '#1a1622' : '#5a4e66')); continue; }
        const lead = (x - wx + 30) % 10 === 0 || (y - 58) % 12 === 0 || x === wx;
        const pane = Math.floor((x - wx + 30) / 10) * 7 + Math.floor((y - 58) / 12), broken = hash2(pane, wx, 327) < 0.22;
        put(x, y, PK(lead ? '#14101a' : broken ? (y < 120 ? '#1e1a36' : '#2a2448') : bayer(x, y) < 0.18 ? '#e8d8b0' : GLASS[Math.floor(hash2(pane, wx, 329) * GLASS.length)]));
      }
    }
    // candle niches between the windows
    for (const nx of [243, 397, 88, 552]) for (let y = 130; y < 150; y++) for (let x = nx - 5; x <= nx + 5; x++) {
      if (y < 135 && Math.hypot(x - nx, y - 135) > 5) continue;
      const fl = Math.abs(x - nx) < 1.5 && y > 139 && y < 145;
      put(x, y, PK(fl ? (y < 141 ? '#ffe8a8' : '#f0a040') : y > 146 ? '#6a5a5a' : bayer(x, y) < Math.max(0, 1 - Math.hypot(x - nx, y - 143) / 6) ? '#6a3a28' : '#140e16'));
    }
    // the bell, in a broken arch at top left
    for (let y = 0; y < 60; y++) for (let x = 30; x < 112; x++) {
      const inA = Math.hypot(x - 71, (y - 34) * 0.9) < 28 && y < 58, wall = Math.hypot(x - 71, (y - 34) * 0.9) < 36;
      if (!wall || (inA && y > 6)) continue;
      if (y < 4 && hash2(x >> 2, 0, 331) < 0.4) continue;
      put(x, y, PK(x > 104 ? '#241e2e' : '#4a405a'));
    }
    for (let y = 14; y < 44; y++) { const w = Math.round(4 + Math.pow((y - 14) / 30, 2) * 10); for (let x = -w; x <= w; x++) put(71 + x, y, PK(x < -w * 0.4 ? '#e8c070' : x < w * 0.3 ? '#a8803a' : '#5a4020')); }
    for (let y = 6; y < 14; y++) put(71, y, PK('#2a2230'));
    // pillars before the wall, two of them broken off
    for (const [px, top] of [[54, 60], [226, -c.M], [406, 82], [586, -c.M]]) {
      for (let y = top; y < 199; y++) for (let i = 0; i < 22; i++) {
        const jag = y - top < 5 && top > 0 && hash2(i, px, 333) < 0.5;
        if (jag) continue;
        put(px + i - 11, y, PK(i < 2 ? '#2a2432' : i > 17 ? '#8a7a94' : (i * 3 >> 2) % 3 === 0 ? '#4e4460' : '#5a4e6a'));
      }
      for (let i = -3; i < 25; i++) for (let j = 0; j < 6; j++) put(px + i - 11, 192 + j, PK(j === 0 ? '#8a7a94' : '#3a3246'));
    }
    // strings of small lanterns sagging between the pillars, and across the hall
    const string = (x0, y0, x1, y1, sag) => {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag);
        put(x, y, PK('#3a3040'));
        if ((x - x0) % 11 === 5) { FIELDS.abbey.lamps.push({ x, y }); put(x, y + 1, PK('#3a3040')); for (let j = 2; j < 6; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, PK(j === 2 || j === 5 ? '#6a3a20' : i === 0 ? '#ffe8a8' : '#f0a040')); }
      }
    };
    FIELDS.abbey.lamps = [];
    string(-c.M, 70, 226, 74, 26); string(226, 60, 406, 84, 30); string(406, 84, 586, 60, 30); string(586, 62, AW + c.M, 70, 16);
    string(54, 100, 226, 96, 20); string(406, 100, 586, 104, 22); string(150, 40, 490, 40, 70);
    // ---- the floor: old tiles in a worn pattern, rubble and a torn rug at the edges
    for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const mid = 1 - clamp(Math.hypot((x - 320) / 290, (y - FIGHT_Y) / 80), 0, 1);
      const tx = Math.floor((x + 400) / 16), ty = Math.floor((y - FLOOR_TOP) / 10), dark = (tx + ty) % 2;
      const border = (x + 400) % 16 === 0 || (y - FLOOR_TOP) % 10 === 0;
      let col = border ? '#4e4246' : dark ? '#76666a' : '#867672';
      if (!border && (tx % 6 === 0 && ty % 4 === 0)) col = mid > 0.4 ? '#7e6660' : '#8a5a4a';          // a few red tiles in the pattern
      let k = 1 + (hash2(x >> 2, y >> 1, 335) - 0.5) * 0.08; if (hash2(x, y, 337) < 0.03) k = 0.8;
      put(x, y, fTone(col, k * (1 - Math.max(0, (y - 330) / 160)), mid * 16));
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#241e2a'));
    // the torn rug at the front left
    for (let y = 318; y < 352; y++) for (let x = 20; x < 150; x++) {
      if (x > 150 - (y - 318) * 1.5 + hash2(y, 0, 339) * 8) continue;
      put(x, y, PK((x + y) % 13 === 0 ? '#c8a050' : y === 318 || y === 351 ? '#4a1e22' : hash2(x >> 2, y >> 2, 341) < 0.5 ? '#7a2a30' : '#6a2228'));
    }
    // rubble along the edges: fallen blocks, lit on top
    for (let i = 0; i < 40; i++) {
      const left = i % 2, x = left ? Math.floor(hash2(i, 1, 343) * 110) - 6 : 534 + Math.floor(hash2(i, 1, 343) * 110), y = 206 + Math.floor(hash2(i, 2, 343) * 140);
      const w = 4 + Math.floor(hash2(i, 3, 343) * 8), h = 3 + Math.floor(hash2(i, 4, 343) * 5);
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) put(x + k, y + j, PK(j === 0 ? '#8a7a94' : k === w - 1 || j === h - 1 ? '#2a2432' : '#5a4e6a'));
    }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'abbey');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'abbey');
  },
};

FIELDS.mine = {
  // Hollowdeep Mine: a cavern in an old mine, lit by glowing crystal veins and one hanging lamp. Timber props,
  // a track running off into the dark, a broken cart, a winch. The only field with no sky and no wound.
  name: 'Hollowdeep Mine', lanterns: [{ x: 320, y: 96 }], sun: { x: 320, y: 96 }, sunCol: [255, 190, 120], amb: [0.34, 0.42, 0.48],
  lights: [{ x: 78, y: 130, r: 120, col: [90, 230, 220], a: 0.42 }, { x: 572, y: 118, r: 120, col: [90, 230, 220], a: 0.42 }, { x: 604, y: 252, r: 60, col: [90, 230, 220], a: 0.3 }, { x: 28, y: 240, r: 60, col: [90, 230, 220], a: 0.3 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    // the cavern: rock in big lumps, darkest overhead, lighter toward the floor
    for (let y = -c.M; y < 199; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const t = clamp((y + c.M) / 206, 0, 1), lump = Math.sin(x * 0.07 + Math.sin(y * 0.05) * 2) * Math.sin(y * 0.09 + x * 0.02);
      let col = fMix('#0c0a12', '#2e2a36', t * 0.9 + lump * 0.08);
      if (lump > 0.75) col = fMix('#1a1820', '#3e3a48', t); else if (hash2(x >> 1, y >> 1, 351) < 0.04) col = PK('#08070c');
      put(x, y, col);
    }
    // the tunnel going off into the dark, the track running into it
    for (let y = 112; y < 199; y++) for (let x = 262; x < 378; x++) {
      if (y < 140 && Math.hypot((x - 320) / 58, (y - 140) / 28) > 1) continue;
      const d = Math.min(x - 262, 377 - x, y - 112);
      put(x, y, PK(d < 3 ? '#1e1a24' : bayer(x, y) < (y - 150) / 120 ? '#141218' : '#060508'));
    }
    for (let y = 172; y < 199; y++) { const u = (y - 172) / 26; put(Math.round(312 - u * 14), y, PK('#5a5a66')); put(Math.round(328 + u * 14), y, PK('#5a5a66')); if (y % 4 === 0) for (let x = Math.round(310 - u * 16); x < 330 + u * 16; x++) put(x, y + 1, PK('#2a2018')); }
    // the timber frame round the tunnel mouth
    const beam = (x, y, w, h, vert) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, PK((vert ? i : j) === 0 ? '#9a7450' : (vert ? i === w - 1 : j === h - 1) ? '#2a1c14' : (vert ? j : i) % 9 === 0 ? '#3e2a1c' : '#5e4430')); };
    beam(250, 104, 8, 95, true); beam(382, 104, 8, 95, true); beam(242, 98, 156, 8, false);
    beam(150, 92, 7, 107, true); beam(486, 92, 7, 107, true); beam(144, 86, 30, 7, false); beam(466, 86, 30, 7, false);
    // the hanging lamp on its chain
    // (v0.40.0) the hanging lamp swings on its chain: drawn each frame (js/fields-anim.js)
    // crystal veins: clusters on both walls and in the floor's corners
    for (const [x, b, h, w, l] of [[56, 172, 52, 6, -0.18], [74, 176, 72, 7, 0.04], [94, 170, 40, 5, 0.28], [40, 128, 30, 4, -0.4], [104, 116, 34, 4, 0.32], [556, 166, 62, 7, -0.12], [578, 172, 46, 6, 0.2], [596, 126, 38, 5, 0.36], [544, 110, 28, 4, -0.3], [614, 176, 34, 5, 0.1]]) fieldCrystal(c, x, b, h, w, l);
    // a broken cart tipped on its side on the right, and a winch on the left
    for (let y = 172; y < 198; y++) for (let x = 500; x < 542; x++) { const band = (x - 500) % 14 < 2 || y === 172 || y === 197; put(x, y, PK(band ? '#2a2a32' : (y - 172) % 6 === 0 ? '#3a2c22' : '#5a4434')); }
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y); if (d < 9 && (d > 7 || Math.abs(x) < 1 || Math.abs(y) < 1)) put(530 + x, 186 + y, PK(d > 8 ? '#5a5a66' : '#2a2a32')); }
    for (let y = 150; y < 198; y++) { put(176, y, PK('#3e2a1c')); put(177, y, PK('#5e4430')); put(212, y, PK('#3e2a1c')); put(213, y, PK('#5e4430')); }
    for (let y = 158; y < 172; y++) for (let x = 178; x < 212; x++) put(x, y, PK((x - 178) % 3 === 0 ? '#8a7a5a' : y === 158 ? '#7a5a3e' : '#4a3424'));
    for (let y = 172; y < 198; y++) put(196 + Math.round(Math.sin(y * 0.3)), y, PK('#8a7a5a'));
    // ---- the floor: rough rock and gravel, the rails crossing behind the fighters
    fieldFloorNoise(c, ['#4e4854', '#46404c', '#56505c', '#4a4250'], 18, 7);
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#14121a'));
    for (let i = 0; i < 700; i++) {
      const x = Math.floor(hash2(i, 1, 353) * (AW + 16)) - 8, y = FLOOR_TOP + 3 + Math.floor(hash2(i, 2, 353) * (AH - FLOOR_TOP + 6));
      put(x, y, PK('#7a7484')); put(x + 1, y, PK('#6a6474')); put(x, y + 1, PK('#2a2632'));
    }
    for (let x = -c.M; x < AW + c.M; x++) {
      if ((x + 200) % 12 < 4) for (let y = 203; y < 217; y++) put(x, y, PK(y === 203 ? '#6a5040' : '#3a2a20'));
      for (const ry of [205, 213]) { put(x, ry, PK('#9a9aa8')); put(x, ry + 1, PK('#3a3a44')); }
    }
    for (const [x, b, h, w, l] of [[18, 252, 22, 3, 0.2], [30, 256, 14, 2, -0.3], [606, 266, 24, 3, -0.2], [620, 262, 14, 2, 0.3]]) fieldCrystal(c, x, b, h, w, l);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mine');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'rock');
  },
};

FIELDS.steppe = {
  // The Ashfall Steppe: high on the mountain, where the land is burnt black and the wound fills the sky. Charred
  // trees, glowing cracks, a watchtower burnt hollow. The heat is one soft haze over the ground, never specks.
  name: 'The Ashfall Steppe', lanterns: [], sun: { x: 330, y: 60 }, sunCol: [255, 110, 80], amb: [0.6, 0.42, 0.4],
  lights: [{ x: 110, y: 330, r: 90, col: [255, 120, 50], a: 0.32 }, { x: 548, y: 320, r: 90, col: [255, 120, 50], a: 0.32 }, { x: 476, y: 170, r: 50, col: [255, 120, 50], a: 0.3 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    fieldSky(c, [[0, '#0c0608'], [0.4, '#2a0e12'], [0.75, '#5a1a1a'], [1, '#8a3020']], -c.M, 190);
    fieldWound(c, 330, 66, 2.2, '#a03a30');
    // smoke drifting across in long dark banks
    for (const [cx, cy, w, h] of [[120, 120, 300, 14], [470, 104, 260, 12], [300, 150, 360, 10], [600, 140, 160, 8]]) {
      for (let y = -h; y <= h; y++) for (let x = -w / 2; x < w / 2; x++) {
        const k = (1 - Math.abs(y) / h) * Math.sin(Math.PI * (x + w / 2) / w) * (0.6 + 0.4 * Math.sin(x * 0.05 + y * 0.3));
        if (bayer(cx + x, cy + y) < k * 0.7) put(cx + x, cy + y, PK(y < -h * 0.4 ? '#4a2020' : '#1e1012'));
      }
    }
    // black peaks, their tops caught red by the wound
    const peaks = (base, amp, s, col, rim, yEnd) => {
      for (let x = -c.M; x < AW + c.M; x++) {
        const w = 0.55 * Math.sin(x * 0.023 + s) + 0.3 * Math.sin(x * 0.061 + s * 3), pk = (1 - Math.abs(Math.sin(x * 0.036 + s * 2)));
        const y0 = Math.round(base - amp * (w + pk));
        for (let y = y0; y < yEnd; y++) put(x, y, PK(y - y0 < 1 ? rim : y - y0 < 3 && hash2(x, y, 361) < 0.5 ? rim : col));
      }
    };
    peaks(168, 28, 1.7, '#22121a', '#7a2a22', 186); peaks(184, 14, 4.2, '#140a0e', '#5a2018', 199);
    // the watchtower, burnt hollow: charred posts and braces, its platform broken, embers glowing inside
    for (const px of [452, 494]) for (let y = 100; y < 198; y++) { put(px + Math.round((198 - y) * (px < 470 ? 0.06 : -0.06)), y, PK('#140c0c')); put(px + 1 + Math.round((198 - y) * (px < 470 ? 0.06 : -0.06)), y, PK(hash2(y >> 2, px, 363) < 0.15 ? '#c8502a' : '#2a1614')); }
    for (const [y0, y1] of [[190, 140], [140, 190], [140, 104]]) for (let i = 0; i <= 40; i++) put(454 + i, Math.round(y0 + (y1 - y0) * i / 40), PK('#1a0e0e'));
    for (let x = 444; x < 486; x++) if (hash2(x >> 2, 0, 365) < 0.7) { put(x, 100, PK('#2a1614')); put(x, 101, PK('#140c0c')); }
    for (let y = 150; y < 196; y++) for (let x = 460; x < 490; x++) { const g = Math.max(0, 1 - Math.hypot((x - 475) / 16, (y - 190) / 30)); if (bayer(x, y) < g * 0.6) put(x, y, PK(g > 0.6 ? '#c8502a' : '#6a2016')); }
    // charred trees
    fieldBareTree(c, 60, 198, 84, '#120a0a', '#4a1e16', 1, true); fieldBareTree(c, 132, 196, 56, '#120a0a', '#4a1e16', 2, true);
    fieldBareTree(c, 568, 198, 70, '#120a0a', '#4a1e16', 3, true); fieldBareTree(c, 612, 197, 94, '#120a0a', '#4a1e16', 4, true);
    // ---- the floor: black ash and cinder, paler grey ash in the middle where the fight is, glowing cracks
    for (let y = FLOOR_TOP; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const mid = 1 - clamp(Math.hypot((x - 320) / 300, (y - FIGHT_Y) / 84), 0, 1);
      let col = fMix('#241c1e', '#5e5250', mid * 1.1 + (hash2(x >> 3, y >> 2, 367) - 0.5) * 0.16);
      if (hash2(x >> 1, y, 369) < 0.012) col = PK('#1a1416'); else if (hash2(x >> 1, y, 371) < 0.006) col = PK('#6a5a56');
      put(x, y, col);
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#0c0808'));
    for (const [x, y, len, dir, s] of [[20, 320, 140, -0.1, 1], [60, 236, 70, 0.2, 2], [520, 330, 130, 3.0, 3], [600, 230, 60, 3.3, 4], [180, 350, 80, 0.1, 5], [440, 352, 90, -0.05, 6]]) fieldCrack(c, x, y, len, dir, s, true);
    // the heat: one soft haze of orange lying low over the ground, and glowing at the horizon
    for (let y = 150; y < 210; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = Math.sin(Math.PI * (y - 150) / 60) * 0.22 * (0.6 + 0.4 * Math.sin(x * 0.03 + y * 0.1));
      if (bayer(x, y) < k) put(x, y, PK('#a8401e'));
    }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'steppe');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'ash');
  },
};

FIELDS.tornsky = {
  // The Torn Sky: the end of the climb. Broken islands of the mountain floating at the edge of the wound, which
  // fills the sky white-gold; chains hanging into nothing, a ruined stair going up, a floating stone platform.
  name: 'The Torn Sky', lanterns: [], sun: { x: 320, y: 90 }, sunCol: [255, 240, 200], amb: [0.62, 0.58, 0.66],
  lights: [{ x: 320, y: 100, r: 260, col: [255, 230, 180], a: 0.45 }, { x: 40, y: 200, r: 110, col: [255, 220, 170], a: 0.25 }, { x: 600, y: 200, r: 110, col: [255, 220, 170], a: 0.25 }],
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c;
    // the sky: violet at the edges, burning to white-gold at the heart of the wound
    const STOPS = ['#ffeec8', '#f4c488', '#e09068', '#b4607a', '#84467a', '#56346e', '#34245a', '#221a40', '#18142e'];
    for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const d = Math.pow(Math.hypot((x - 320) / 1.5, (y - 92)) / 230, 0.85) + (bayer(x, y) - 0.5) * 0.05;
      put(x, y, PK(STOPS[clamp(Math.floor(d * STOPS.length), 0, STOPS.length - 1)]));
    }
    // the tear itself: a ragged rift down the middle of the sky
    for (let y = -c.M; y < 186; y++) {
      const u = (y - 80) / 110, w = Math.max(0, 34 * (1 - u * u)) + Math.sin(y * 0.6) * 3 + (hash2(y >> 1, 0, 381) - 0.5) * 6, cx = 320 + Math.sin(y * 0.04) * 10;
      for (let x = Math.floor(-w - 4); x <= w + 4; x++) {
        const a = Math.abs(x) / Math.max(1, w);
        const col = a < 0.35 ? '#ffffff' : a < 0.6 ? '#fff6e2' : a < 0.82 ? HY.hot[0] : a < 1 ? HY.hot[1] : HY.hot[2];
        if (a >= 1 && bayer(cx + x, y) > 0.6) continue;
        put(cx + x, y, PK(col));
      }
    }
    // (v0.40.0) the torn clouds turn slowly into the wound: drawn each frame (js/fields-anim.js)
    // floating islands, far ones small and hazy, all rim-lit on the side toward the wound
    fieldIsland(c, 210, 64, 14, 22, 320, true); fieldIsland(c, 452, 150, 18, 26, 320, true);
    fieldIsland(c, 84, 118, 46, 62, 320, false); fieldIsland(c, 556, 88, 38, 56, 320, false);
    // chains hanging from the left island into nothing
    for (const cx of [70, 98]) for (let y = 150; y < 260; y++) { const link = (y - 150) % 6; if (link === 5) continue; const w = link === 0 || link === 4 ? 1 : 2; put(cx - w, y, PK('#3a3046')); put(cx + w, y, PK(cx > 90 ? '#c8a888' : '#5a4e66')); }
    // the ruined stair climbing up on the right, breaking off in the air
    for (let s = 0; s < 9; s++) {
      const x0 = 520 + s * 13, y0 = 192 - s * 11;
      if (s === 6) continue;
      for (let j = 0; j < 11 + (s < 3 ? 6 : 0); j++) for (let i = 0; i < 16; i++) put(x0 + i, y0 + j, PK(j === 0 ? '#fff0d0' : i < 2 ? '#f0d0a8' : i > 13 ? '#2a2236' : j > 8 ? '#3a3046' : '#6a5e7a'));
    }
    // ---- the platform: pale stone floating in the light, its front edge broken off into open sky
    const edge = x => Math.round(346 + Math.sin(x * 0.05) * 5 + (hash2(x >> 3, 0, 383) - 0.5) * 12 + Math.max(0, Math.abs(x - 320) - 260) * 0.6);
    for (let x = -c.M; x < AW + c.M; x++) {
      const e = edge(x);
      for (let y = FLOOR_TOP; y < Math.min(e, AH + c.M); y++) {
        const mid = 1 - clamp(Math.hypot((x - 320) / 290, (y - FIGHT_Y) / 80), 0, 1);
        const r = Math.floor((y - FLOOR_TOP) / 22), seam = (y - FLOOR_TOP) % 22 === 0 || (x + (r % 2) * 18 + 400) % 36 === 0;
        let k = seam ? 0.7 : 1 + (hash2(x >> 2, y >> 1, 385) - 0.5) * 0.08;
        if ((y - FLOOR_TOP) % 22 === 1) k = 1.12;
        put(x, y, fTone(hash2((x + 400) / 36 | 0, r, 387) < 0.5 ? '#8a8094' : '#827890', k, mid * 18));
      }
      for (let j = 0; j < 14; j++) { const y = e + j; if (y < AH + c.M) put(x, y, PK(j < 2 ? '#c8b8b0' : j < 8 ? '#3a3046' : '#241c34')); }
    }
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 2, PK('#f0d8b8'));
    if (typeof fieldFinish === 'function') fieldFinish(c, 'tornsky');          // (v0.40.0)
      S.bg = c.done(); S.front = fieldFront(c, 'void');
  },
};

// ---------------------------------------------------------------- (v0.40.0) the finishing pass
// The user: "can we try to make the enviornments you made with as much love as the chars and boon icons?" Each field
// gets, after its painting: its own extra details (FIELD_DETAIL), contact shadow where the floor meets the back,
// shadows under what stands on the floor, and the colour of its lights laid into the floor round them, so the ground
// is lit by what is on it and not only by the light map.
function fieldShade(c, x, y, a, rgb) {          // a dithered blend, a of the way to rgb (smooth, no banding)
  x = Math.round(x) + c.M; y = Math.round(y) + c.M;
  if (x < 0 || y < 0 || x >= c.W || y >= c.H || a <= 0) return;
  const k = Math.floor(clamp(a, 0, 1) * 8 + bayer(x, y)) / 8; if (k <= 0) return;
  const i = y * c.W + x, v = c.P[i];
  c.P[i] = packRGB(Math.round((v & 255) + (rgb[0] - (v & 255)) * k), Math.round((v >> 8 & 255) + (rgb[1] - (v >> 8 & 255)) * k), Math.round((v >> 16 & 255) + (rgb[2] - (v >> 16 & 255)) * k));
}
function fieldPool(c, cx, cy, rx, ry, rgb, a) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d < 1) fieldShade(c, cx + x, cy + y, a * Math.pow(1 - d, 1.5), rgb); }
}
function fieldFinish(c, id) {
  const F = FIELDS[id], D = typeof FIELD_DETAIL !== 'undefined' && FIELD_DETAIL[id];
  if (D) D(c);
  // contact shadow along the floor's back edge
  for (let y = FLOOR_TOP; y < FLOOR_TOP + 16; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, 0.42 * Math.pow(1 - (y - FLOOR_TOP) / 16, 1.6), [12, 8, 14]);
  // the lights' colour laid into the floor below them
  for (const l of F.lanterns || []) fieldPool(c, l.x, FLOOR_TOP + 18, 74, 16, [255, 196, 130], 0.22);
  for (const l of F.pools || []) fieldPool(c, l[0], l[1], l[2], l[3], l[4], l[5]);
  // shadows under what stands on the floor
  for (const s of F.feet || []) fieldPool(c, s[0], s[1], s[2], s[3], [10, 8, 14], s[4] || 0.5);
  // the front of the floor falls into shade toward the camera
  for (let y = 312; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, 0.3 * (y - 312) / 56, [10, 8, 16]);
}

const FIELD_DETAIL = {
  cliff(c) {
    // moss and lichen on the rock face's ledges, the cairn and the post feet set in grass
    for (let i = 0; i < 160; i++) { const y = 10 + Math.floor(hash2(i, 1, 601) * 186), x = 150 - Math.pow(Math.max(0, 198 - y) / 198, 0.7) * 140 - hash2(i, 2, 601) * 30; if (hash2(i, 3, 601) < 0.6) c.put(x, y, PK(hash2(i, 4, 601) < 0.5 ? '#6a7a4a' : '#8a8a5a')); }
  },
  shrine(c) {
    // weathering: dark streaks run down the walls from the eaves, moss at the foot of the walls, cracks in the stone
    for (let x = 232; x < 408; x++) { if (hash2(x >> 1, 0, 611) < 0.3) { const L = 6 + Math.floor(hash2(x, 1, 611) * 30); for (let j = 0; j < L; j++) fieldShade(c, x, 110 + j, 0.4 * (1 - j / L), [40, 30, 44]); } }
    for (let x = 222; x < 418; x++) { const h = Math.floor(hash2(x >> 1, 2, 611) * 5); for (let j = 0; j < h; j++) c.put(x, 167 - j, PK(j === h - 1 ? '#7a9a5a' : '#4a6a42')); }
    for (const [x, y, L] of [[258, 126, 18], [372, 140, 14], [236, 150, 10]]) { let px = x; for (let j = 0; j < L; j++) { px += hash2(j, x, 613) < 0.3 ? 1 : hash2(j, x, 613) > 0.7 ? -1 : 0; c.put(px, y + j, PK('#3e3240')); } }
    // an offering box on the top step, and an incense burner by the steps (its smoke rises in the animated layer)
    for (let y = 176; y < 186; y++) for (let x = 309; x < 331; x++) c.put(x, y, PK(y === 176 ? '#c8905a' : (x - 309) % 4 === 0 ? '#3a2418' : y > 183 ? '#4a2c1c' : '#7a4a2a'));
    for (let y = 186; y < 196; y++) { const w = y < 189 ? 6 : 3; for (let x = -w; x <= w; x++) c.put(270 + x, y, PK(y === 186 ? '#c8a050' : x > w - 2 ? '#3a2a1a' : '#8a6a38')); }
    // the pavers' edges bevelled: a lit lip along the top-left, a dark one bottom-right (painted already); grass in the joints at the sides
    for (let y = FLOOR_TOP + 17; y < AH; y += 18) for (let x = -8; x < AW + 8; x++) { const side = Math.abs(x - 320) > 230; if (side && hash2(x, y, 615) < 0.4) c.put(x, y, PK(hash2(x, y, 617) < 0.5 ? '#5a7a44' : '#7a9a5a')); }
    FIELDS.shrine.feet = [[160, 198, 16, 3, 0.55], [480, 198, 16, 3, 0.55], [320, 198, 44, 4, 0.4], [62, 198, 6, 2], [578, 198, 6, 2]];
  },
  mistpine(c) {
    // (v0.56.0) the shadows under the boulders, the lantern and the fence posts
    FIELDS.mistpine.feet = [[30, 204, 32, 4, 0.5], [82, 202, 18, 3], [540, 202, 24, 3], [620, 206, 28, 4, 0.5], [588, 199, 12, 3]];
  },
  mere(c) {
    // bubbles frozen in the ice at its edges: pale rings, and the ice's deep blue showing through clear patches
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash2(i, 1, 631) * AW), y = 214 + Math.floor(hash2(i, 2, 631) * 130); if (Math.abs(x - 320) < 220 && Math.abs(y - FIGHT_Y) < 40) continue; const r = 1 + Math.floor(hash2(i, 3, 631) * 2); for (let a = 0; a < 10; a++) c.put(x + Math.cos(a * 0.63) * r, y + Math.sin(a * 0.63) * r * 0.6, PK('#c8d8f0')); }
    for (const [x, y, rx, ry] of [[200, 240, 40, 6], [470, 330, 50, 8]]) fieldPool(c, x, y, rx, ry, [40, 60, 110], 0.4);
    FIELDS.mere.pools = [[320, 260, 200, 40, [170, 200, 255], 0.12]];
    FIELDS.mere.feet = [[74, 204, 46, 4, 0.45]];
  },
  abbey(c) {
    // the coloured light from the windows laid on the floor, cracks and missing tiles, a fallen chandelier
    FIELDS.abbey.pools = [[214, 236, 50, 10, [220, 90, 110], 0.22], [368, 240, 50, 10, [240, 210, 150], 0.22], [522, 236, 50, 10, [100, 140, 240], 0.22]];
    for (const [x, y, len, dir, s] of [[60, 260, 70, 0.1, 11], [520, 300, 80, 3.0, 12], [200, 336, 60, -0.1, 13]]) fieldCrack(c, x, y, len, dir, s, false, '#9a8a86', '#2a2026');
    for (const [x, y] of [[96, 268], [544, 312], [168, 326]]) for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) c.put(x + i, y + j, PK(j === 0 ? '#1a1418' : hash2(i, j, 641) < 0.3 ? '#4a3e44' : '#2a2228'));
    for (let a = 0; a < 80; a++) { const an = a / 80 * Math.PI * 2, x = 590 + Math.cos(an) * 26, y = 318 + Math.sin(an) * 7; c.put(x, y, PK('#2a2228')); c.put(x, y - 1, PK(Math.sin(an) < 0 ? '#8a7a6a' : '#4a3e3a')); if (a % 10 === 0) { c.put(x, y - 2, PK('#e8dcc0')); c.put(x, y - 3, PK('#e8dcc0')); } }
    FIELDS.abbey.feet = [[54, 198, 18, 3], [226, 198, 18, 3], [406, 198, 18, 3], [586, 198, 18, 3]];
  },
  mine(c) {
    // the crystals' light on the wet floor below them, puddles holding it, ore lumps, a pickaxe against the beam
    FIELDS.mine.pools = [[70, 210, 70, 14, [90, 230, 220], 0.3], [576, 210, 70, 14, [90, 230, 220], 0.3], [24, 262, 30, 8, [90, 230, 220], 0.3], [612, 270, 30, 8, [90, 230, 220], 0.3]];
    for (const [x, y, rx, ry] of [[110, 236, 26, 4], [520, 246, 30, 5], [200, 330, 40, 6]]) for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1) c.put(x + i, y + j, PK(d > 0.85 ? (j < 0 ? '#5a6a7a' : '#1a1820') : hash2(i >> 1, j, 651) < 0.12 ? '#4ac0b8' : '#22262e')); }
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, 1, 653) * AW), y = 220 + Math.floor(hash2(i, 2, 653) * 130); if (Math.abs(x - 320) < 220 && Math.abs(y - FIGHT_Y) < 40) continue; c.put(x, y, PK('#2a2632')); c.put(x + 1, y, PK('#5a5464')); c.put(x, y - 1, PK(hash2(i, 3, 653) < 0.3 ? '#c8a050' : '#6a6474')); }
    for (let j = 0; j < 40; j++) { c.put(146 - Math.round(j * 0.25), 196 - j, PK('#6a4a30')); }
    for (let i = -6; i <= 6; i++) c.put(136 + i, 157 + Math.round(Math.abs(i) * 0.4), PK(i < 0 ? '#9a9aa8' : '#5a5a66'));
    FIELDS.mine.feet = [[254, 199, 8, 2], [386, 199, 8, 2], [153, 199, 8, 2], [490, 199, 8, 2], [520, 199, 24, 3]];
  },
  steppe(c) {
    // bones of something large half sunk in the ash at the left, a burnt cart wheel at the right, charred stumps
    for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { const x = 40 + i * 7 + Math.round(Math.sin(j * 0.2) * 3), y = 300 - Math.round(Math.sin(Math.PI * j / 14) * 10) + j * 0; c.put(x + j * 0.3, y - j * 0.6, PK(j > 11 ? '#8a7a70' : '#c8b8a8')); }
    for (let a = 0; a < 60; a++) { const an = a / 60 * Math.PI * 2; c.put(580 + Math.cos(an) * 12, 300 + Math.sin(an) * 12, PK('#1a1010')); if (a % 10 === 0) for (let r = 0; r < 12; r++) c.put(580 + Math.cos(an) * r, 300 + Math.sin(an) * r, PK('#241414')); }
    for (const [x, h] of [[200, 8], [430, 6], [610, 10]]) for (let j = 0; j < h; j++) for (let i = 0; i < 6; i++) c.put(x + i, 216 - j, PK(j === h - 1 && i > 1 && i < 4 ? '#c8502a' : '#140c0c'));
    FIELDS.steppe.feet = [[60, 199, 10, 2], [132, 197, 8, 2], [568, 199, 10, 2], [612, 198, 10, 2], [472, 199, 30, 3]];
  },
  tornsky(c) {
    // grass and small pale flowers in the platform's cracks at its edges, a broken pillar stub on each side
    for (let i = 0; i < 120; i++) { const x = Math.floor(hash2(i, 1, 661) * AW), y = FLOOR_TOP + 4 + Math.floor(hash2(i, 2, 661) * 140); if (Math.abs(x - 320) < 230) continue; c.put(x, y, PK('#7a9a5a')); c.put(x, y - 1, PK(hash2(i, 3, 661) < 0.3 ? '#fff0f0' : '#5a7a44')); }
    for (const [x, h] of [[36, 46], [596, 32]]) for (let j = 0; j < h; j++) for (let i = 0; i < 18; i++) { if (j > h - 5 && hash2(i, x, 663) < 0.5) continue; c.put(x + i, 220 - j, PK(i < 2 ? '#fff0d0' : i > 15 ? '#2a2236' : (i >> 2) % 2 ? '#7a6e8a' : '#6a5e7a')); }
    FIELDS.tornsky.feet = [[45, 221, 14, 3], [605, 221, 14, 3]];
  },
};
