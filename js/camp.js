'use strict';
// THE CAMP (v0.24.1): the scene behind a rest stop on the run's map. The user (2026-12-05): "id love if we could
// have an animated scene where the current played characters in the party and resting around a campfire in a
// sort of relaxed, evening, scene with the fire nice and cozy, lighting them up". After the first look: "its nice,
// fix hero's eyes, and make it more more more cozy, lots of detail, this one is a bit boring".
//
// A camp in a clearing off the road at night, painted once at art resolution like the fight's stage (stage.js),
// then lit: a cool moonlit dark everywhere, a warm pool round the fire that breathes with its flicker, and a
// lantern's smaller pool by the tent. The fire is one body (skBlaze, the heat field the hero's fire uses: memory
// fire-style-feedback) on two crossed logs in a ring of stones, a kettle steaming at its edge, smoke going up.
// Round it: a canvas tent with the lantern on its pole, firewood and a hatchet in a chopping block, bedrolls and
// packs, the mage's books and satchel, two mugs, the hero's sheathed sword leaning on his log; wildflowers,
// mushrooms and ferns in the grass, fireflies by the trees, branches hanging into the top of the picture.
// Whoever is in the party sits round the fire, drawn by their own art in a seated pose and lit pixel by pixel by
// it: warm on the side toward it, darker away from it, a cool rim of moonlight on the far edge, a long shadow
// thrown back across the grass. The hero sits on a log to the left, elbows on his knees, looking into the fire;
// the mage on a log to the right, her grimoire open on her lap. A third seat waits behind the fire.

const CAMP = { fire: { x: 320, y: 238 }, zoom: 2.3, M: 8, lantern: { x: 283, y: 208 }, candle: { x: 391, y: 247 } };

const Camp = {
  bg: null, seats: {},

  // where each member sits: feet (x, y), facing (1 right, -1 left)
  SEATS: {
    hero: { x: 285, y: 247, dir: 1 },
    mage: { x: 357, y: 246, dir: -1 },
    // (v0.47.0) the others, once they have joined in their acts: as they sit at the first campfire (js/campscene.js)
    duelist: { x: 262, y: 254, dir: 1 }, archer: { x: 364, y: 214, dir: -1 }, healer: { x: 408, y: 241, dir: -1 },
  },

  // ---------------------------------------------------------------- the painted camp
  build() {
    const M = CAMP.M, W = AW + M * 2, H = AH + M * 2;
    const img = new ImageData(W, H), P = new Uint32Array(img.data.buffer);
    const put = (x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = typeof c === 'string' ? PK(c) : c; };
    const mixHex = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)).map(Math.round));
    const band = (stops, t) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mixHex(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return PK(stops[stops.length - 1][1]); };
    // a little picture from rows of letters ('.' is empty)
    const pic = (rows, pal, x0, y0, flip) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[flip ? r.length - 1 - i : i]; if (ch !== '.' && pal[ch]) put(x0 + i, y0 + j, pal[ch]); } });
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(lerp(x0, x1, i / n), lerp(y0, y1, i / n), c); };
    const poly = (pts, colAt) => {
      const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
      for (let y = y0; y <= y1; y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + 0.5) !== (by <= y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax)); }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) put(x, y, colAt(x, y));
      }
    };
    const F = CAMP.fire;

    // ---- the night sky: near black at the top to a deep blue over the hills, dithered in bands; stars; the moon
    const SKY = [[0, '#04050c'], [0.4, '#090d22'], [0.75, '#151c42'], [1, '#262c58']];
    const BANDS = 16, sb = []; for (let i = 0; i < BANDS; i++) sb.push(band(SKY, i / (BANDS - 1)));
    for (let y = -M; y < 200; y++) for (let x = -M; x < AW + M; x++) put(x, y, sb[clamp(Math.floor(clamp((y + M - 40) / (170 + M - 40), 0, 1) * (BANDS - 1) + bayer(x, y) * 0.9), 0, BANDS - 1)]);
    // a faint band of the galaxy across the sky, then the stars, thicker in it
    for (let y = -M; y < 175; y++) for (let x = -M; x < AW + M; x++) {
      const gd = Math.abs(y - (40 + x * 0.16)) / 26, inG = gd < 1 ? (1 - gd) : 0;
      if (inG > 0 && bayer(x, y) < inG * 0.3 * (0.5 + 0.5 * hash2(x >> 3, y >> 3, 2))) put(x, y, '#1e2654');
      const h = hash2(x, y, 13), lim = (0.005 + inG * 0.012) * (1 - y / 190);
      if (h < lim) put(x, y, h < lim * 0.2 ? '#f0f2ff' : h < lim * 0.55 ? '#a4aee0' : '#5e68a0');
    }
    for (const [sx, sy] of [[188, 136], [214, 128], [402, 120], [252, 150], [380, 142], [430, 158], [236, 117]]) {
      put(sx, sy, '#ffffff'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(sx + dx, sy + dy, '#7a84c0');
    }
    // thin clouds lit at their edges by the moon
    for (const [cx, cy, w, s] of [[262, 132, 70, 1], [396, 150, 54, 2], [330, 122, 40, 3]]) {
      for (let x = -w / 2; x < w / 2; x++) {
        const u = (x + w / 2) / w, top = Math.round(3 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(u * 13 + s)));
        for (let j = -top; j <= 1; j++) if (bayer(x, j) < 0.7) put(cx + x, cy + j, j === -top ? '#4a5288' : '#232a52');
      }
    }
    // the moon, a crescent lit from the right, high in the gap between the branches
    const mx = 408, my = 128;
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
      const d = Math.hypot(x, y), d2 = Math.hypot(x + 4.2, y + 1.6);
      if (d <= 7.5 && d2 > 6.4) put(mx + x, my + y, d > 6.6 || d2 < 7.2 ? '#c8c2a8' : '#f4eed6');
    }

    // ---- far hills, then the forest: two rows of pines, their right edges catching the moon, a dark undergrowth at
    // their feet so the edge of the clearing isn't a straight line
    const ridge = (base, amp, s, top, low) => {
      for (let x = -M; x < AW + M; x++) {
        const y0 = Math.round(base - amp * (0.55 * Math.sin(x * 0.018 + s) + 0.3 * Math.sin(x * 0.051 + s * 3) + 0.15 * Math.sin(x * 0.12 + s * 5)));
        for (let y = y0; y < 210; y++) put(x, y, bayer(x, y) < (y - y0) / 30 ? low : top);
      }
    };
    ridge(176, 10, 2.3, '#171e3e', '#121836');
    const pine = (cx, base, h, body, lit) => {
      const w = h * 0.36;
      for (let y = 0; y < h; y++) {
        const u = y / h, tier = (u * 5) % 1, half = Math.max(0.5, w * u * (0.62 + 0.38 * tier));
        for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
          if (Math.abs(x) > half + (hash2(cx + x, base - h + y, 5) < 0.3 ? 0.6 : 0)) continue;
          put(cx + x, base - h + y, x > half - 1.2 && y % 3 !== 0 ? lit : body);
        }
      }
    };
    for (let k = 0; k < 56; k++) { const x = -M + k * 12 + hash2(k, 1, 7) * 8; pine(Math.round(x), 198 + Math.round(hash2(k, 2, 7) * 4), 24 + Math.round(hash2(k, 3, 7) * 18), '#0e1428', '#1a2444'); }
    for (let k = 0; k < 34; k++) { const x = -M + k * 20 + hash2(k, 4, 7) * 12; if (Math.abs(x - F.x) < 50) continue; pine(Math.round(x), 206 + Math.round(hash2(k, 5, 7) * 4), 38 + Math.round(hash2(k, 6, 7) * 22), '#080c1a', '#141c34'); }
    for (let x = -M; x < AW + M; x++) {          // the undergrowth: round bushes along the forest's foot
      const top = 200 + Math.round(4 * Math.sin(x * 0.11) + 3 * Math.sin(x * 0.37) + 2 * hash2(x >> 2, 1, 3));
      for (let y = top; y < 212; y++) put(x, y, y === top && hash2(x, 3, 3) < 0.5 ? '#26304a' : hash2(x >> 1, y >> 1, 4) < 0.2 ? '#1a2238' : '#121a2c');
    }

    // ---- the ground: grass painted at full strength (the light map takes it into the night), a road behind the
    // camp, the earth worn bare round the fire, darker toward the front
    const G0 = 210;
    for (let y = G0; y < AH + M; y++) for (let x = -M; x < AW + M; x++) {
      const ex = (x - F.x) / 66, ey = (y - F.y - 3) / 24, e = ex * ex + ey * ey;
      const n = hash2(x >> 1, y, 3), deep = (y - G0) / 130;
      let c = n < 0.45 ? '#506442' : n < 0.8 ? '#465a3a' : n < 0.95 ? '#5e724a' : '#3c4e32';
      const roadY = 214 + 4 * Math.sin(x * 0.012 + 1), rd = Math.abs(y - roadY) / 4.5;   // the road: two wheel ruts
      if (rd < 1 && bayer(x, y) < (1 - rd) * 2.2) c = n < 0.5 ? '#6e5a44' : '#62503c';
      if (e < 1 && bayer(x, y) < (1 - e) * 1.7) c = n < 0.5 ? '#7a5c42' : n < 0.8 ? '#6c5038' : '#86684c';
      put(x, y, mixHex(c, '#2a3424', deep * 0.55));
    }
    // a path worn from the tent's door to the fire, and pebbles scattered on the earth
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, cx = lerp(254, 300, u), cy = lerp(228, 240, u) + Math.sin(u * 3) * 2;
      for (let j = -2; j <= 2; j++) for (let k = -3; k <= 3; k++) if (bayer(Math.round(cx + k), Math.round(cy + j)) < 0.55 - Math.abs(j) * 0.12) put(cx + k, cy + j, hash2(k, j, i) < 0.5 ? '#6e5640' : '#7c6248');
    }
    for (let k = 0; k < 40; k++) {
      const a = hash2(k, 1, 77) * TAU, r = 16 + hash2(k, 2, 77) * 46, x = F.x + Math.cos(a) * r, y = F.y + 3 + Math.sin(a) * r * 0.36;
      put(x, y, '#9a948c'); if (k % 3 === 0) put(x + 1, y, '#6a645e');
    }
    // tufts of grass, blades leaning, lighter at the tips; clover and wildflowers among them
    for (let k = 0; k < 900; k++) {
      const x = Math.round(-M + hash2(k, 1, 9) * (AW + M * 2)), y = Math.round(G0 + 3 + hash2(k, 2, 9) * (AH - G0 + M));
      const ex = (x - F.x) / 64, ey = (y - F.y - 2) / 24; if (ex * ex + ey * ey < 1) continue;
      const h = 2 + Math.round(hash2(k, 3, 9) * 3), lean = hash2(k, 7, 9) < 0.5 ? 1 : -1;
      for (let b = -1; b <= 1; b++) for (let j = 0; j < h - Math.abs(b); j++) put(x + b + (j > 1 ? b * lean : 0), y - j, j === h - Math.abs(b) - 1 ? '#86965e' : j ? '#4c5e3a' : '#36462c');
    }
    const FLOWER = [['#e8ecf6', '#b8bcd0'], ['#8ea4ec', '#5a6cb4'], ['#f0d878', '#b89840'], ['#e898b0', '#a85870']];
    for (let k = 0; k < 140; k++) {
      const x = Math.round(-M + hash2(k, 11, 9) * (AW + M * 2)), y = Math.round(G0 + 4 + hash2(k, 12, 9) * (AH - G0));
      const ex = (x - F.x) / 70, ey = (y - F.y) / 28; if (ex * ex + ey * ey < 1) continue;
      const [a, b] = FLOWER[Math.floor(hash2(k, 13, 9) * 4)];
      put(x, y - 2, a); put(x - 1, y - 2, b); put(x + 1, y - 2, b); put(x, y - 3, b); put(x, y - 1, '#3e5a30'); put(x, y, '#3e5a30');
    }
    // ferns at the forest's edge and round the trunks: fronds arching out, little leaves along them
    const fern = (cx, cy, s) => {
      for (let f = 0; f < 6; f++) {
        const a = -Math.PI / 2 + (f - 2.5) * 0.42, L = 7 + hash2(cx, f, s) * 4;
        for (let i = 0; i < L; i++) {
          const u = i / L, x = cx + Math.cos(a) * i * 1.1, y = cy + Math.sin(a) * i * 0.8 + u * u * 5;
          put(x, y, '#3a5a2e');
          if (i % 2 === 1 && i < L - 1) { put(x - 1, y + 1, '#5c7c40'); put(x + 1, y + 1, '#4a6a36'); }
        }
      }
    };
    for (const [x, y] of [[206, 214], [232, 216], [416, 214], [448, 218], [190, 236], [458, 240], [214, 262], [440, 266]]) fern(x, y, 3);

    // ---- two big trunks framing the camp, near enough to catch the fire, roots spreading, mushrooms at their feet
    const trunk = (cx, w, base) => {
      for (let y = -M; y < base; y++) for (let x = -w; x <= w; x++) {
        const u = (x + w) / (w * 2), groove = hash2(cx + x, y >> 2, 11) < 0.25, knot = hash2(cx + (x >> 1), y >> 3, 12) < 0.04;
        put(cx + x, y, knot ? '#1e1614' : u > 0.74 ? '#6a5240' : groove ? '#2a1e1c' : u > 0.42 ? '#4c3a30' : '#382a24');
      }
      for (let r = 0; r < 4; r++) {        // roots
        const dir = r < 2 ? -1 : 1, len = 7 + r % 2 * 5;
        for (let i = 0; i < len; i++) for (let j = 0; j < 2; j++) put(cx + dir * (w - 1 + i), base - 2 + Math.round(i * 0.25) + j + (r % 2), j ? '#2a1e18' : '#4c3a2c');
      }
    };
    trunk(214, 7, 222); trunk(434, 6, 220);
    const MUSH = { r: '#c03a32', R: '#e8604a', w: '#f0e4d0', s: '#d8c8a8', d: '#6a3a2c' };
    for (const [x, y] of [[221, 222], [225, 223], [204, 223], [428, 221], [442, 222]]) pic(['.rRr.', 'rRwRr', '.dsd.', '..s..'], MUSH, x - 2, y - 4);

    // ---- the road's far side: a waymarker stone
    pic(['.aaa.', 'abbba', 'abcba', 'abbba', 'abbba', 'aaaaa'], { a: '#3a3a48', b: '#6a6a7c', c: '#b04a2a' }, 384, 202);

    // ---- the tent behind the hero: canvas on a ridge pole, its side in shadow away from the fire, the door open on
    // a glimpse of the bedding inside, guy ropes pegged out
    const AX = 252, AY = 190, BL = [234, 226], BR = [270, 226], back = [-12, -5];
    const canvas = (x, y, lit) => { const n = hash2(x >> 1, y >> 2, 51); return lit ? (n < 0.15 ? '#c4ae84' : (x + y) % 7 === 0 ? '#bca67c' : '#dcc89c') : (n < 0.15 ? '#8a7656' : '#a08a64'); };
    poly([[AX + back[0], AY + back[1]], [AX, AY], [BL[0], BL[1]], [BL[0] + back[0], BL[1] + back[1]]], (x, y) => canvas(x, y, false));
    poly([[AX, AY], [BR[0], BR[1]], [BL[0], BL[1]]], (x, y) => canvas(x, y, true));
    poly([[AX, AY + 9], [AX + 6, 226], [AX - 6, 226]], (x, y) => y > 222 ? (x % 3 ? '#7a3a30' : '#5a2a24') : '#1e1416');          // the door
    line(AX, AY + 9, AX - 9, 226, '#a8926c'); line(AX, AY + 9, AX + 9, 226, '#a8926c');         // its flaps folded back
    line(AX, AY, BL[0], BL[1], '#8a7454'); line(AX, AY, BR[0], BR[1], '#f0dcb0');               // the seams catching the light
    line(AX, AY, AX + back[0], AY + back[1], '#6a5a44');
    put(AX, AY - 1, '#4a3424'); put(AX + 1, AY - 2, '#4a3424'); put(AX + back[0], AY + back[1] - 1, '#4a3424');
    line(AX, AY, 278, 232, '#8a7a60'); line(AX + back[0], AY + back[1], 226, 230, '#6a5c48');  // guy ropes
    for (const [x, y] of [[278, 232], [226, 230]]) { put(x, y, '#6a4a30'); put(x, y + 1, '#4a3420'); }
    // the lantern's pole by the tent's door, a hook arm reaching out
    const L = CAMP.lantern;
    for (let y = L.y - 4; y < 232; y++) put(L.x - 3, y, y % 5 === 0 ? '#3a2818' : '#5a4028');
    line(L.x - 3, L.y - 4, L.x, L.y - 4, '#4a3420'); put(L.x, L.y - 3, '#2a2a30');

    // ---- the logs they sit on: bark lit from above, a pale cut end with rings toward the camera, moss on top
    const log = (x0, x1, y, r, endL) => {
      for (let x = x0; x <= x1; x++) for (let j = -r; j <= r; j++) {
        const u = (j + r) / (r * 2), grain = hash2(x >> 1, j, 21) < 0.2, moss = j === -r && hash2(x >> 2, 1, 22) < 0.35;
        put(x, y + j, moss ? '#5a7040' : u < 0.25 ? '#9a7450' : grain ? '#3e2a1e' : u < 0.6 ? '#6e4e34' : '#4e3626');
      }
      const ex = endL ? x0 : x1;
      for (let j = -r; j <= r; j++) for (let i = -2; i <= 2; i++) {
        const d = Math.hypot(i / 2.2, j / r);
        if (d <= 1) put(ex + i, y + j, d > 0.8 ? '#5a3e2a' : d > 0.45 && d < 0.6 ? '#9a7a54' : '#c4a074');
      }
    };
    log(268, 300, 243, 3, true);
    log(345, 370, 242, 3, false);
    // the hero's sword in its scabbard, leaning against the end of his log: black with a line of gold, a steel chape
    // in the grass, the guard and the wrapped grip above the log
    for (let i = 0; i < 22; i++) {
      const x = Math.round(262 - i * 0.28), y = 249 - i;
      put(x, y, '#141418'); put(x + 1, y, i % 4 === 0 ? '#b8862e' : '#24242c'); put(x - 1, y, '#0a0a0e');
    }
    put(262, 250, '#8a8ea4'); put(263, 250, '#c8ccdc');
    for (let i = -3; i <= 3; i++) put(256 + i, 227, i === 0 ? '#ff6a2a' : i > 0 ? '#c8ccdc' : '#6a6e84');
    for (let j = 1; j <= 5; j++) put(256, 227 - j, j % 2 ? '#5a3434' : '#3c2428');
    put(256, 221, '#c8ccdc');

    // ---- firewood stacked by the hero's log, and a hatchet in the chopping block
    for (const [x, y] of [[242, 250], [248, 250], [254, 250], [245, 246], [251, 246], [248, 242]]) {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(i, j); if (d <= 2.4) put(x + i, y + j, d > 1.8 ? '#4a3220' : d > 0.9 ? '#b08858' : '#d4ac74'); }
    }
    for (let j = 0; j < 7; j++) for (let i = -5; i <= 5; i++) {
      if (j === 0 && Math.abs(i) > 4) continue;
      put(232 + i, 246 + j, j === 0 ? (Math.abs(i) < 3 ? '#c4a070' : '#9a7a50') : i > 3 ? '#4a3424' : hash2(i, j, 61) < 0.3 ? '#3a2818' : '#6a4c32');
    }
    line(231, 245, 227, 238, '#6a4a2a'); line(232, 245, 228, 238, '#8a6a3a');      // the hatchet's handle
    pic(['ab..', 'aabb', 'aab.'], { a: '#9aa0b4', b: '#4a4c5a' }, 228, 244);

    // ---- behind the fire: bedrolls, and a pack against a stump; the mage's satchel with books by her log, two mugs
    const roll = (cx, cy, w, col, dark) => {
      for (let x = -w; x <= w; x++) for (let j = -3; j <= 3; j++) {
        if (Math.abs(x) > w - 2 && Math.abs(j) > 2) continue;
        put(cx + x, cy + j, Math.abs(x) === 4 || Math.abs(x) === w - 4 ? '#3a2a1c' : j < -1 ? col[2] : j < 2 ? col[1] : col[0]);
      }
      for (let j = -2; j <= 2; j++) for (let i = 0; i < 2; i++) put(cx + w + i, cy + j, Math.hypot(i, j) < 1.5 ? col[2] : dark);
    };
    roll(300, 224, 11, ['#5a2420', '#8a3a30', '#b05a44'], '#3a1614');
    roll(345, 223, 9, ['#2a3a5a', '#3e5278', '#5a72a0'], '#1a2238');
    pic(['aabbbbbbaa', 'abccccccba', 'bccddddccb'], { a: '#e8e0cc', b: '#d0c4a8', c: '#bcae90', d: '#a89a7c' }, 333, 217);      // its pillow
    pic(['.aa.', 'abba', 'abba', 'aaaa'], { a: '#6a7a8a', b: '#3a4a5a' }, CAMP.candle.x - 2, CAMP.candle.y - 3);              // the candle's jar
    for (let y = 212; y < 226; y++) for (let x = -5; x <= 5; x++) {
      if (y < 214 && Math.abs(x) > 4) continue;
      put(372 + x, y, y < 214 ? (Math.abs(x) < 3 ? '#b08a60' : '#8a6a48') : x > 2 ? '#6a4c34' : '#4a3424');
    }
    pic(['.aaaa.', 'abbbba', 'abccba', 'abbbba', 'adbbda', 'abbbba', 'abbbba', 'aaaaaa'], { a: '#4a321e', b: '#7a5634', c: '#c49a50', d: '#5a3e24' }, 361, 216);
    // her satchel and books: a rose-plum grimoire like her own on top of two plain ones
    pic(['..aaaaaa..', '.abbbbbba.', 'abbbbbbbba', 'abbccbbbba', 'abbbbbbbba', 'aaaaaaaaaa'], { a: '#5a3e5a', b: '#8a6488', c: '#d8b878' }, 380, 242);
    pic(['aaaaaaa', 'bbbbbbb', 'ccccccc', 'ddddddd', 'eeeeeee', 'ddddddd'], { a: '#9a3a6e', b: '#f4e8cc', c: '#2a4a6a', d: '#e8dcc0', e: '#6a4a2a' }, 372, 243);
    put(373, 243, '#f4d27a'); put(378, 243, '#f4d27a');
    for (const [x, y] of [[340, 250], [377, 251]]) pic(['abba.', 'abbac', 'abba.', '.aa..'], { a: '#5a4a44', b: '#8a7a70', c: '#5a4a44' }, x, y - 3);

    // ---- the ring of stones round the fire (the back half; the front half is drawn over the fire), and the flat
    // stone the kettle sits on
    this.stones = [];
    for (let k = 0; k < 11; k++) {
      const a = k / 11 * TAU + 0.2, sx = F.x + Math.cos(a) * 14, sy = F.y + Math.sin(a) * 5, w = 2 + (k % 3 ? 1 : 0);
      this.stones.push({ x: Math.round(sx), y: Math.round(sy), w, front: Math.sin(a) > 0.05 });
    }
    for (const s of this.stones) if (!s.front) for (let j = -2; j <= 0; j++) for (let i = -s.w; i <= s.w; i++) put(s.x + i, s.y + j, j === -2 ? '#a8a2b4' : i > 0 ? '#5a5666' : '#7a7686');

    // ---- branches hanging into the top of the picture from the trunks, leaves in clumps, lit from below
    const leaves = (cx, cy, r, s) => {
      for (let j = -r; j <= r; j++) for (let i = -r * 1.6; i <= r * 1.6; i++) {
        const d = Math.hypot(i / 1.6, j) / r + (hash2(cx + i, cy + j, s) - 0.5) * 0.5;
        if (d > 1) continue;
        const h = hash2((cx + i) >> 1, (cy + j) >> 1, s + 1);
        put(cx + i, cy + j, j > r * 0.45 && h < 0.6 ? '#4a5a2e' : h < 0.3 ? '#1e2c1c' : h < 0.7 ? '#142014' : '#26362a');
      }
    };
    line(214, 150, 300, 118, '#2a1e18'); line(214, 151, 300, 119, '#3a2a20'); line(434, 160, 380, 116, '#2a1e18');
    for (const [x, y, r] of [[236, 134, 9], [262, 124, 10], [292, 112, 9], [208, 148, 8], [226, 112, 9], [252, 104, 8], [420, 138, 9], [400, 120, 8], [446, 152, 9], [440, 120, 10], [380, 106, 7]]) leaves(x, y, r, 71);

    this.bg = document.createElement('canvas'); this.bg.width = W; this.bg.height = H;
    this.bg.getContext('2d').putImageData(img, 0, 0);
  },

  // the fire's strength now, flickering about 12 times a second (hashed, so it is the same every time)
  flick(t) {
    // calm (the user, v0.24.1: "fire could be a little calmer"): a slow breath of light, eased between steps
    // four times a second, not a jitter twelve times
    const u = t * 4, k = Math.floor(u), f = u - k, e = f * f * (3 - 2 * f), a = lerp(hash2(k, 3, 17), hash2(k + 1, 3, 17), e);
    return 0.9 + 0.04 * a + 0.04 * Math.sin(t * 0.9);
  },

  // ---------------------------------------------------------------- the light
  // The scene is multiplied by a light map: the night's ambient (cool and dim), the fire's warm pool, round and on
  // the ground, and the lantern's; the sky above the trees is left as painted.
  light(g, t, I) {
    if (!this.lc) { this.lc = document.createElement('canvas'); this.lc.width = Math.ceil(Lens.W / 4); this.lc.height = Math.ceil(Lens.H / 4); this.lg = this.lc.getContext('2d', { alpha: false }); }
    const q = this.lg, k = APX / 4, F = CAMP.fire, L = CAMP.lantern;
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    const sky = q.createLinearGradient(0, 0, 0, this.lc.height), yk = y => clamp((y * APX + LPAD) / Lens.H, 0, 1);
    sky.addColorStop(0, '#ffffff'); sky.addColorStop(yk(176), '#ffffff'); sky.addColorStop(yk(212), 'rgb(78,88,146)'); sky.addColorStop(1, 'rgb(58,64,112)');
    q.fillStyle = sky; q.fillRect(0, 0, this.lc.width, this.lc.height);
    q.globalCompositeOperation = 'lighter';
    q.setTransform(k, 0, 0, k, LPAD / 4, LPAD / 4);
    const blob = (x, y, r, ry, col, a) => { q.globalAlpha = Math.min(1, a); q.drawImage(Light.grad(col), x - r, y - r * ry, r * 2, r * 2 * ry); };
    blob(F.x, F.y + 2, 150 * (0.94 + 0.06 * I), 0.42, [255, 160, 80], 0.95 * I);
    blob(F.x, F.y - 14, 96 * (0.95 + 0.05 * I), 1, [255, 172, 96], 0.75 * I);
    blob(F.x, F.y + 1, 34, 0.5, [255, 210, 150], 0.6 * I);
    const lf = 0.93 + 0.07 * Math.sin(t * 7.1) * Math.sin(t * 2.9);
    blob(L.x, L.y + 2, 46, 1, [255, 196, 120], 0.55 * lf); blob(L.x, 230, 40, 0.4, [255, 190, 110], 0.4 * lf);
    const C = CAMP.candle;
    if (this.hasCampGear('mage')) blob(C.x, C.y - 3, 20, 1, [255, 190, 110], 0.4 * lf);
    // Light from the lantern staff falls across the medicine bag.
    if (this.titleParty && this.seatOf('healer')) blob(415, 237, 33, 0.72, [255, 208, 137], 0.78 * lf);
    if (this.seatOf('mage')) blob(this.SEATS.mage.x - 6, this.SEATS.mage.y - 9, 18, 1, [150, 190, 255], 0.16 + 0.04 * Math.sin(t * 1.7));
    q.globalAlpha = 1;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true;
    g.drawImage(this.lc, 0, 0, this.lc.width * 4, this.lc.height * 4);
    g.restore();
  },

  // is this member at the fire now
  seatOf(kind) { return kind === 'hero' || (typeof Run !== 'undefined' && Run.s && (Run.s.party || []).some(p => p.kind === kind)); },
  // Story camps keep their set dressing. The title packs for the active save.
  hasCampGear(kind) { return !this.titleParty || this.seatOf(kind); },

  // ---------------------------------------------------------------- the party, seated
  // the poses: the hero's is a Gravecaller pose (js/hero-gc.js), the mage's her own channels with sit on
  pose(kind, t) {
    if (kind === 'hero') {
      const { pz, stn } = GC;
      // on the log (his hips 7 up, its top), his feet in front of him, leaning forward with his forearms on his
      // knees and his hands loose together between them, looking into the fire. The shoulders hardly tip, so the
      // head is never tipped over a row (that broke his eyes in the first draft).
      const q = { st: stn(7, -1, 0.8, 0, [7, -3], [8, 3]), crouch: 0, leanF: 0.22, twist: 0, hR: { f: 11, s: 2, u: 63 }, hL: { f: 11, s: -2, u: 62 }, bYaw: 0, bPitch: 0 };
      const p = gcFlat(pz(q), { face: 1, lunge: 0 });
      // breathing: the shoulders rise and fall with the hands, about every 3.4 s
      const br = Math.sin(t * TAU / 3.4);
      p.stt += br * 0.3; p.hRu += br * 0.8; p.hLu += br * 0.8;
      if (this.titleParty) return p;
      // now and then he rubs his hands together over the fire's warmth
      const R = t % 9.7;
      if (R > 3 && R < 4.6) { const k = Math.sin((R - 3) * 18); p.hRs += k * 1.5; p.hLs -= k * 1.5; p.hRu += 1; p.hLu += 1; }
      return p;
    }
    // (v0.47.0) the duelist on the grass, his rapier laid behind him; the archer on the ground, knees up, the bow on
    // her shoulder; the healer kneeling by her lantern staff. Each breathes in their own time.
    const br = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);
    if (kind === 'duelist') { const p = castPose({ drop: 11, ff: 9, fb: 4, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 }); p.drop += br(2); return p; }
    if (kind === 'archer') { const p = castPose({ drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 }); p.drop += br(1); return p; }
    if (kind === 'healer') { const p = castPose(HEAL_POSES.idle); Object.assign(p, { drop: 8, rHy: -24, rEy: -21, rEx: 4, lHy: -18, lEy: -22, lHx: 5, ff: 4, glow: 0.4, lean: 0, tip: 0 }); p.drop += br(4); return p; }
    if (kind === 'mage') {
      // the grimoire open on her lap, her head bent over it; a page turns every seven seconds; now and then she
      // looks up into the fire
      const p = Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15,
        bx: 6, by: -14, bo: 1, br: -30, bf: 0, drop: 0, lean: 1, tip: 10, look: 0, glow: 0.35, palm: 0, sb: 0 });
      const q = Math.floor(t * 10) / 10;
      p.drop += Math.floor(q * 10) % 34 < 17 ? 0 : 1;
      p.glow = 0.3 + 0.08 * Math.sin(t * 1.7);
      if (this.titleParty) return p;
      const T = t % 7.1;
      if (T < 0.7) p.bf = T / 0.7;
      const U = t % 13.7;
      if (U > 9 && U < 11.6) { const k = Math.sin(Math.PI * clamp((U - 9) / 2.6, 0, 1)); p.tip = 10 - 14 * k; p.look = k > 0.5 ? 1 : 0; }
      // (v0.45.0) saying her piece at the fire (js/camptalk.js): her head up from the book
      if (typeof CampTalk !== 'undefined') {
        const up = CampTalk.attention('mage');
        p.tip = lerp(p.tip, -2, up);
        if (up > 0.25) p.look = 1;
      }
      return p;
    }
    return null;
  },

  // a member's sprite now (kept, and redrawn only when its frame changes), facing the way the seat faces
  sprite(kind, t) {
    const S = this.seats[kind] = this.seats[kind] || { v: { x: 0, y: 0, lift: 0, art: ART[kind === 'hero' ? 'heroGC' : kind] }, st: {}, m: {} };
    let p = this.pose(kind, t); if (!p) return null;
    if (this.replies?.length) p = CampScene.friendPose(p, this.replies.find(b => b.who === kind));
    const mask = kind === 'duelist' && typeof CampTalk !== 'undefined' && CampTalk.mask;
    if (mask) {
      // Lift the far hand to the cheek. Change the head under cover of
      // the hand, then hold the mask out during Celestia's reply.
      const age = App.wall - mask.at, touch = CampScene.ev(age, 0, 0.21, 0.16, 0.32);
      p.lHx += 3 * (age >= 0.16 ? mask.bare : !mask.bare) * (1 - touch);
      p.lHy -= 9 * touch;
      p.lEy -= 4 * touch;
      p.tip -= 5 * touch;
    }
    if (kind !== 'hero' && kind !== 'mage' && typeof CampTalk !== 'undefined') p.tip = (p.tip || 0) - 2 * CampTalk.attention(kind);          // (v0.49.0) whoever talks lifts their head
    if (this.lesson) this.lesson.pose(kind, p);
    const supper = this.supper?.seats[kind] && this.supper;
    if (supper) supper.pose(kind, p);
    const acting = this.play?.seats[kind];
    if (acting) this.play.pose(kind, p);
    const A = S.v.art;
    let key;
    if (A.live) {
      S.v.campGrip = !!acting?.grip;
      const live = A.live(S.v, p, t, false);
      // his sword is set down against the log; every 11 s or so he glances across at her for a moment (the head a
      // step round, held), then back into the fire
      live.f.sheathed = 'down';
      const T = t % 11.3, glance = this.titleParty ? p.glance : (T > 6 && T < 7.9) || (typeof CampTalk !== 'undefined' && CampTalk.attention('hero') > 0.4);
      if (!acting) live.f.dH = glance ? (live.f.dB + 7) % 8 : live.f.dB;
      key = live.key + (glance ? 'g' : '');
      // drawn with darker eyes: the fire's warm light pushed his red irises into a red smear (the user: "fix hero's
      // eyes"), so here they are a deep red that reads as eyes catching the light
      // seated, his coat's tails would splay out flat along the ground and read as him lying down: gathered
      // in, they fall short over the log behind him
      const J = Object.assign({}, live.J);
      for (const nm of ['tailL', 'tailR']) if (J[nm]) { const a0 = J[nm][0]; J[nm] = J[nm].map(q => { const o = {}; for (const k in q) o[k] = typeof q[k] === 'number' ? a0[k] + (q[k] - a0[k]) * 0.4 : q[k]; return o; }); }
      if (key !== S.key) GC.hunterFrame(S.st, J, CAMP_HERO_PAL(), live.f, { rim: '#ffd6a8' });
    } else {
      const cloth = View.clothOf(S.v, p, t);
      key = Object.values(p).map(n => Math.round(n * 4)).join() + (cloth ? '|' + cloth.key : '');
      const bare = kind === 'duelist' && (supper?.callback || (!!mask && (App.wall - mask.at >= 0.16 ? mask.bare : !mask.bare)));
      if (bare) key += '|bare';
      const maskHand = bare && !supper?.maskDown;
      if (supper) key += maskHand ? '|mask' : '|supper';
      if (acting) key += '|acting';
      if (key !== S.key) A.draw(p, S.st, { cloth, bare, maskHand, noBlade: !!supper || !!acting, firelight: true, restingRapier: !!this.titleParty });
    }
    if (key !== S.key) { S.key = key; S.flip = null; }
    if (this.seatFacing(kind) < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; }
    return S.st;
  },
  seatFacing(kind) {
    if (this.play?.seats[kind]) return this.play.seats[kind].dir;
    if (this.lesson) return this.lesson.seats[kind]?.dir ?? (kind === 'mage' && this.lesson.turned ? 1 : this.SEATS[kind].dir);
    const pair = typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.kind === 'talk' && CampTalk.pair;
    if (pair && pair.includes(kind)) {
      const other = pair.find(k => k !== kind);
      const dx = this.SEATS[other].x - this.SEATS[kind].x;
      if (Math.abs(dx) > 12) return Math.sign(dx);
    }
    return this.SEATS[kind].dir;
  },

  // Small demonstrations at the fire. The painting at the end of the
  // bond still gets the full move. All coordinates are in camp space.
  bondEffect({ kind, at }) {
    const t = App.wall - at;
    if (t < 0 || t > 2.4) return;
    const M = this.SEATS.mage, A = this.SEATS.hero, D = this.SEATS.duelist, T = this.SEATS.archer;
    Lens.chunky(q => {
      q.save();
      const dot = (x, y, color, w = 1) => {
        q.fillStyle = color; q.fillRect(Math.round(x), Math.round(y), w, 1);
      };
      const ice = '#99e8ff', white = '#fffce0', gold = '#ffb050';
      q.globalAlpha = CampScene.ev(t, 0, 1.52, 0.12, 0.88);
      if (kind === 'splash') {
        // First a bead under the kettle, then the reflected fire comes
        // round the rim. Keep the opening in the middle clear.
        for (let i = 0; i < 24; i++) {
          const a = t * 6 - i * 0.18, r = 2 + 8 * smooth(clamp(t / 0.7, 0, 1));
          dot(341 + r * Math.cos(a), 246 + 0.33 * r * Math.sin(a) - 4 * t, i % 6 === 0 ? gold : i % 3 ? ice : white);
        }
      } else if (kind === 'zap' || kind === 'storm') {
        // Tess sits almost directly behind Sophie. Route the arc around
        // the open side of the book, clear of Sophie's face.
        const to = kind === 'zap' ? A : T;
        const x0 = M.x + this.seatFacing('mage') * (kind === 'zap' ? 7 : 14);
        const x1 = to.x + this.seatFacing(kind === 'zap' ? 'hero' : 'archer') * (kind === 'zap' ? 8 : 17);
        const y0 = M.y - 15, y1 = to.y - 16;
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
        q.globalAlpha *= 1 - smooth(clamp((t - 0.48) / 0.45, 0, 1));
        for (let i = 0; i <= n * Math.min(1, t * 4); i++) {
          const u = i / n, jitter = Math.sin(u * Math.PI) * (Math.sin(31 * u + Math.floor(t * 12)) * 1.7 - 4);
          const x = lerp(x0, x1, u), y = lerp(y0, y1, u) + jitter;
          dot(x, y + 1, '#957fff'); dot(x, y, i % 4 ? white : ice);
        }
      } else if (kind === 'glow') {
        for (let i = 0; i < 12; i++) {
          const a = t * 4 + i * 2.4, h = (t * 8 + i * 3.7) % 13;
          dot(A.x + 9 + Math.sin(a) * h * 0.45, A.y - 13 - h, i % 3 ? gold : white);
        }
      } else if (kind === 'skate' || kind === 'frost') {
        const ramp = kind === 'frost', dir = this.seatFacing('duelist');
        for (let i = 0; i < Math.min(24, t * 25); i++) {
          const y = D.y - (ramp ? i * i / 46 : Math.sin(i / 6) * 2);
          dot(D.x + dir * (6 + i), y, i % 4 ? ice : white);
        }
      }
      q.restore();
    });
  },

  // The whole scene through the lens, framed close (zoomed 2) with the fire a little right of the middle of the
  // screen, clear of the run's side panel, the title above and the two choices below.
  draw(ctx, t) {
    // At the stop, frame everyone below the two rows of choices and to the right
    // of the party panel. Illustrated conversations keep their own cameras.
    const choosing = App.screen === 'run' && RunUI.mode === 'rest' && RunUI.hubOn?.();
    const wide = choosing && typeof Camp5 !== 'undefined' && Camp5.rival();
    const F = CAMP.fire, S = choosing ? { x: wide ? 846 : 806, y: 474 } : { x: 806, y: 438 }, f0 = Lens.focus;
    const times = typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.supper;
    const play = typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.play;
    const lesson = typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.lesson;
    if (!!(times || play || lesson) !== !!(this.supper || this.play || this.lesson) && typeof introSnap === 'function') {
      this.dissolve = { image: introSnap(), at: t };
    }
    this.supper = times ? new CampSupper(times, t) : null;
    this.play = play || null;
    if (this.play) {
      this.play.hear(App.wall, (App.wall - CampTalk.lt0) * CampTalk.CPS);
      this.play.frame(t);
    }
    this.lesson = lesson ? new FrostLesson(lesson, t) : null;
    const focus = this.lesson?.focus || 0, z = lerp(choosing ? (wide ? 1.76 : 2.06) : CAMP.zoom, 3.85, focus);
    Cam.zoom = z; Cam.ox = S.x - VW / 2 - (F.x * APX - VW / 2) * z; Cam.oy = S.y - VH / 2 - ((F.y - 12) * APX - VH / 2) * z;
    if (focus) {
      Cam.ox = lerp(Cam.ox, -(380 * APX - VW / 2) * z, focus);
      Cam.oy = lerp(Cam.oy, -(228 * APX - VH / 2) * z, focus);
    }
    if (this.supper || this.play) {
      const { x, y, zoom } = (this.supper || this.play).camera;
      Cam.zoom = zoom;
      Cam.ox = -(x * APX - VW / 2) * zoom;
      Cam.oy = -(y * APX - VH / 2) * zoom;
    }
    Lens.focus = 470;
    const g = Lens.begin(); this.render(g, t); Lens.end(ctx, { tilt: 0.5 });
    Lens.focus = f0;
    if (this.dissolve) {
      const { image, at } = this.dissolve;
      if (!image || t - at >= 0.32) this.dissolve = null;
      else {
        ctx.save(); ctx.resetTransform(); ctx.globalAlpha = 1 - smooth((t - at) / 0.32);
        ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
      }
    }
  },

  // ---------------------------------------------------------------- one frame
  render(g, t) {
    if (!this.bg) this.build();
    const F = CAMP.fire, I = this.flick(t) * (1 - 0.38 * (this.low || 0)), L = CAMP.lantern;          // (Camp.low: the fire burning down while the party rests, js/restscene.js)
    g.drawImage(this.bg, -CAMP.M, -CAMP.M);
    this.light(g, t, I);
    // who sits round the fire, and their sprites
    // Only the two friends are still up for these private conversations.
    const alone = this.play && ['sidegate', 'halfprice'].includes(this.play.id);
    const kinds = this.titleParty || (alone ? this.play.cast : ['hero'].concat(typeof Run !== 'undefined' && Run.s ? (Run.s.party || []).map(p => p.kind) : []).filter(k => this.SEATS[k]));
    this.replies = this.titleParty || typeof CampTalk === 'undefined' ? [] : CampTalk.listenerBeats();
    if (!this.titleParty && typeof CampTalk !== 'undefined' && CampTalk.bond && CampTalk.speaker() === 'duelist') {
      const bare = CampTalk.lines[CampTalk.i].who === 'duelistBare';
      if (bare !== !!CampTalk.mask?.bare) CampTalk.mask = { at: App.wall, bare };
    }
    const sit = kinds.map(k => ({ k, seat: this.play?.seats[k] || this.supper?.seats[k] || this.lesson?.seats[k] || this.SEATS[k], st: this.sprite(k, t) })).filter(s => s.st).sort((a, b) => a.seat.y - b.seat.y);
    // their shadows, thrown away from the fire across the grass, swaying with it
    for (const s of sit) {
      const dx = s.seat.x - F.x, sway = 1 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      sprShadow(g, s.st, s.seat.x, s.seat.y, Math.sign(dx) * 0.95 * sway, 0.16, 0.5);
    }
    // the lantern, the fire with its kettle and smoke, then the party
    Lens.chunky(q => { this.drawStars(q, t); this.drawLantern(q, t); this.drawFire(q, t, I); this.drawKettle(q, t, I); this.drawFish(q, t, I); this.drawCandle(q, t); });
    for (const s of sit) {
      // The joint rig resolves the two siblings' reach while drawing.
      // Read from the unflipped sprite and reflect around the actor's feet.
      if (this.play && s.seat.grip && (s.k === 'hero' || s.k === 'sister')) {
        const h = this.seats[s.k].st.handAt;
        if (h) s.seat.wrist = { x: s.seat.x + s.seat.dir * h.x, y: s.seat.y + h.y };
      }
      const light = this.play ? (this.play.seats[s.k] ? 1 : 0.6) : this.lesson && s.k === 'healer' ? 1 + 1.18 * this.lesson.focus : 1;
      if (this.titleParty) s.st.fireRim = this.rimLight[s.k] || 0;
      campSprite(g, s.st, s.seat.x, s.seat.y, I * light * (this.seatLight?.[s.k] || 1));
    }
    if (this.lesson) this.lesson.draw(g);
    if (this.supper) this.supper.draw();
    if (this.play) this.play.draw();
    else if (!this.titleParty && typeof CampTalk !== 'undefined' && CampTalk.effect) this.bondEffect(CampTalk.effect);
    if (this.replies.length) {
      const actors = sit.map(s => ({ k: s.k, at: { ...s.seat, dir: this.seatFacing(s.k) } }));
      for (const mark of CampScene.friendMarks(this.replies, actors)) CampScene.drawReaction(mark);
    }
    // fireflies drifting by the trees and over the grass, glowing and going dark
    const flies = [];
    for (let i = 0; i < 12 && !this.away; i++) {          // (away: a camp out of the woods, js/camp4.js)
      const cx = [214, 230, 434, 420, 200, 446, 250, 400, 380, 270, 226, 440][i], cy = [200, 222, 204, 226, 230, 236, 206, 210, 196, 200, 250, 254][i];
      const x = cx + Math.sin(t * (0.21 + 0.03 * i) + i * 2.1) * 14 + Math.sin(t * 0.53 + i) * 4, y = cy + Math.sin(t * (0.17 + 0.02 * i) + i) * 7;
      const lit = Math.max(0, Math.sin(t * (0.9 + 0.13 * i) + i * 1.7));
      if (lit > 0.15) flies.push({ x: Math.round(x), y: Math.round(y), a: lit });
    }
    Lens.chunky(q => {
      for (const f of flies) {
        q.fillStyle = f.a > 0.6 ? '#f4ffb0' : '#b8d070'; q.fillRect(f.x, f.y, 1, 1);
        if (f.a > 0.75) { q.fillStyle = '#6a8a3a'; q.fillRect(f.x - 1, f.y, 1, 1); q.fillRect(f.x + 1, f.y, 1, 1); q.fillRect(f.x, f.y - 1, 1, 1); q.fillRect(f.x, f.y + 1, 1, 1); }
      }
    });
    // soft glow over it all, for the lens's bloom
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); };
    blob(F.x, F.y - 12, this.play ? 31 : 42, [255, 140, 60], 0.32 * I); blob(F.x, F.y - 6, 14, [255, 210, 140], 0.32 * I);
    blob(L.x, L.y + 2, 12, [255, 200, 120], 0.35); blob(L.x, L.y + 2, 4, [255, 230, 180], 0.3);
    if (this.hasCampGear('mage')) blob(CAMP.candle.x, CAMP.candle.y - 3, 6, [255, 200, 120], 0.3);
    if (this.seatOf('mage')) blob(this.SEATS.mage.x - 6, this.SEATS.mage.y - 10, 8, [160, 200, 255], 0.07 + 0.03 * Math.sin(t * 1.7));
    if (!this.away) blob(this.moonX ?? 408, this.moonY ?? 128, 20, [150, 160, 220], 0.12);
    for (const f of flies) blob(f.x, f.y, 5, [200, 255, 120], 0.22 * f.a);
    g.restore();
    // grass close to the camera, dark against the light, framing the bottom
    if (!this.away) Lens.chunky(q => {
      for (let k = 0; k < 110; k++) {
        const x = Math.round(150 + hash2(k, 1, 31) * 340), base = 300, h = 8 + Math.round(hash2(k, 2, 31) * 14), lean = (hash2(k, 3, 31) - 0.5) * 0.8 + 0.12 * Math.sin(t * 0.8 + k);
        q.fillStyle = hash2(k, 4, 31) < 0.5 ? '#0a0e10' : '#10161a';
        for (let j = 0; j < h; j++) q.fillRect(Math.round(x + lean * j), base - j, j < h - 3 ? 2 : 1, 1);
      }
    });
  },

  // a few stars that twinkle, each in its own time
  drawStars(q, t) {
    for (let i = 0; i < 14; i++) {
      const x = 200 + Math.round(hash2(i, 1, 81) * 250), y = 110 + Math.round(hash2(i, 2, 81) * 60), k = Math.sin(t * (1.1 + hash2(i, 3, 81) * 1.6) + i * 2.3);
      if (k < 0.3) continue;
      q.fillStyle = k > 0.85 ? '#ffffff' : '#9aa4d8'; q.fillRect(x, y, 1, 1);
      if (k > 0.92) { q.fillStyle = '#4a5490'; q.fillRect(x - 1, y, 1, 1); q.fillRect(x + 1, y, 1, 1); q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1); }
    }
  },

  // two fish roasting on sticks pushed into the earth at the fire's front edge, leaning over the heat; their
  // skins catch the firelight, a drip of fat now and then
  drawFish(q, t, I) {
    const F = CAMP.fire;
    for (const [bx, by, lean, s] of [[F.x - 19, F.y + 6, 0.4, 0], [F.x + 15, F.y + 7, -0.3, 1]]) {
      if (s && this.titleParty?.length === 1) continue;
      for (let i = 0; i < 16; i++) { const x = Math.round(bx + lean * i), y = by - i; q.fillStyle = i < 2 ? '#3a2a1c' : '#7a5a34'; q.fillRect(x, y, 1, 1); }
      const tx = Math.round(bx + lean * 11), ty = by - 11, d = lean > 0 ? 1 : -1;
      const FISH = ['..aaa..', '.abbca.', 'abbbbcd', '.abbca.', '..aaa..'];
      const pal = { a: '#2a1810', b: I > 0.93 ? '#b8743c' : '#a4642e', c: '#d8a868', d: '#3a2416' };
      FISH.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { q.fillStyle = pal[r[i]]; q.fillRect(tx + (d > 0 ? i - 3 : 3 - i), ty + j - 2, 1, 1); } });
      q.fillStyle = '#1a1010'; q.fillRect(tx + d * 2, ty - 1, 1, 1);            // an eye
      const dp = (t * 0.7 + s * 0.5) % 1;
      if (dp < 0.25) { q.fillStyle = '#ffe2a0'; q.fillRect(tx, ty + 3 + Math.round(dp * 16), 1, 1); }
    }
  },

  // the candle in its jar by her books: a small flame that leans and steadies
  drawCandle(q, t) {
    if (!this.hasCampGear('mage')) return;
    const { x, y } = CAMP.candle, lean = Math.round(Math.sin(t * 1.9) * Math.sin(t * 4.3) * 0.8);
    q.fillStyle = '#f0e6d0'; q.fillRect(x - 1, y - 2, 2, 2);
    q.fillStyle = '#ffb050'; q.fillRect(x + lean, y - 4, 1, 2);
    q.fillStyle = '#fff4d0'; q.fillRect(x, y - 3, 1, 1);
  },

  // the lantern on its hook: an iron cap and frame, glass glowing round a small steady flame
  drawLantern(q, t) {
    const { x, y } = CAMP.lantern, f = Math.floor(t * 10) % 7 === 0;
    const px = (i, j, c) => { q.fillStyle = c; q.fillRect(x + i, y + j, 1, 1); };
    for (let i = -1; i <= 1; i++) px(i, -2, '#2a2a30');
    px(0, -3, '#3a3a44');
    for (let j = -1; j <= 4; j++) { px(-2, j, '#2a2a30'); px(2, j, '#2a2a30'); }
    for (let j = -1; j <= 4; j++) for (let i = -1; i <= 1; i++) px(i, j, j === 2 && i === 0 ? '#fff4d0' : j >= 1 && j <= 3 && i === 0 ? (f ? '#ffd890' : '#ffe8b0') : '#e8b060');
    for (let i = -2; i <= 2; i++) px(i, 5, '#2a2a30');
  },

  drawFire(q, t, I) {
    const F = CAMP.fire, fk = Math.floor(t * 4);
    // the bed of embers under the logs: reds that glow and fade
    for (let x = -10; x <= 10; x++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(x) > 10 - Math.abs(j) * 3) continue;
      const h = hash2(x, j + fk * 3, 41);
      q.fillStyle = h < 0.2 ? '#ffc050' : h < 0.55 ? '#e0481c' : h < 0.85 ? '#9a2018' : '#4a0c10';
      q.fillRect(F.x + x, F.y + j, 1, 1);
    }
    // two logs crossed in the fire, charred black with cracks of heat
    const logLine = (x0, y0, x1, y1, s) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)), hot = hash2(i, s + (fk >> 2), 43);
        q.fillStyle = '#1e1210'; q.fillRect(x, y - 1, 1, 3);
        q.fillStyle = hot < 0.3 ? '#ff8a2e' : hot < 0.45 ? '#ffc050' : '#3a2018'; q.fillRect(x, y, 1, 1);
        q.fillStyle = '#5a3a2a'; q.fillRect(x, y - 1, 1, 1);
      }
    };
    logLine(F.x - 12, F.y + 1, F.x + 9, F.y - 3, 1);
    logLine(F.x - 9, F.y - 3, F.x + 12, F.y + 1, 2);
    // On the title the ember passes over the logs before they catch.
    if (!this.unlit) this.drawFlames(q, t, F, I);
    // the front stones, lit hot from the fire behind them
    for (const s of this.stones) if (s.front) for (let j = -2; j <= 0; j++) for (let i = -s.w; i <= s.w; i++) {
      q.fillStyle = j === -2 ? '#e8b080' : j === -1 ? '#a8684a' : '#5a3430'; q.fillRect(s.x + i, s.y + j, 1, 1);
    }
  },

  drawFlames(q, t, F, I) {
    // smoke going up from above the flames, thinning and drifting, drawn first so the flames stand in front
    for (let k = 0; k < 9; k++) {
      const ph = (t * 0.11 + k / 9) % 1, cy = F.y - 40 - ph * 70, cx = F.x + Math.sin(ph * 4 + k) * 5 + ph * 16, r = 2 + ph * 7;
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        const d = Math.hypot(i, j) / r; if (d > 1) continue;
        const x = Math.round(cx + i), y = Math.round(cy + j);
        if (bayer(x, y) < (1 - d) * (1 - ph) * 0.42) { q.fillStyle = ph < 0.3 ? '#5a5464' : '#3e3c52'; q.fillRect(x, y, 1, 1); }
      }
    }
    // the flames: one body of heat rising off the logs, wispy at the top (skBlaze)
    // Give the title's one-off flare headroom without clipping its tips.
    const H = this.titleParty ? 95 : 53, W = 52, x0 = F.x - 26, y0 = F.y + 1 - H, seedT = Math.floor(t * 2);
    const length = 30 * (0.97 + 0.05 * I) * (1 - 0.45 * (this.low || 0)) + 46 * (this.flare || 0);
    skBlaze(q, x0, y0, W, H, (x, y) => {
      const dy = F.y - y;
      if (dy < -1 || dy > 5) return 0;
      const dx = (x - F.x) / ((10 - dy * 0.9) * (1 - 0.3 * (this.low || 0)));          // (2026-12-15) a rest lets it burn low (js/restscene.js)
      if (Math.abs(dx) >= 1) return 0;
      return (1 - dx * dx) * (0.9 + 0.1 * hash2(x >> 1, seedT, 45)) * (0.95 + 0.05 * I);
    }, { len: length, wind: 0.02 * Math.sin(t * 0.5) + 0.006 * Math.sin(t * 1.3), seed: 7, t: t * 0.55, wisp: 0.6, minCool: 1 });
    // a few sparks lifting off the top and going out (sparks, not flames: the fire stays one body)
    for (let i = 0; i < 4; i++) {
      const life = 2.6 + hash2(i, 1, 47) * 1.6, c = Math.floor((t + hash2(i, 2, 47) * life) / life), ph = ((t + hash2(i, 2, 47) * life) % life) / life;
      if (hash2(i, c, 48) > 0.45 || ph > 0.8) continue;
      const x = Math.round(F.x + (hash2(i, c, 49) - 0.5) * 12 + Math.sin(ph * 5 + i) * 4 + ph * 6), y = Math.round(F.y - 26 - ph * 54);
      q.fillStyle = ph < 0.25 ? '#ffe2a0' : ph < 0.55 ? '#ff9a3a' : '#c0401c'; q.fillRect(x, y, 1, 1);
    }
  },

  // the kettle on its flat stone at the edge of the fire, lit warm on the side toward it, steam curling from the spout
  drawKettle(q, t, I) {
    const x = 341, y = 245, hot = I > 0.95;
    const K = ['..eee...', '.e...e..', 'aaaaaa..', 'abbbcca.', 'abbbccad', 'abbbccadd', 'abbbcca..', '.aaaaa...', 'ssssssss.'];
    const pal = { a: '#1a1418', b: '#3a3038', c: hot ? '#c47a4a' : '#a8643c', d: '#2a2228', e: '#4a4048', s: '#6a6470' };
    K.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { q.fillStyle = pal[r[i]]; q.fillRect(x + i - 4, y + j - 8, 1, 1); } });
    for (let k = 0; k < 5; k++) {
      const ph = (t * 0.5 + k / 5) % 1, sx = x + 5 + ph * 6 + Math.sin(ph * 6 + k) * 2, sy = y - 4 - ph * 16;
      if (bayer(Math.round(sx), Math.round(sy)) < (1 - ph) * 0.8) { q.fillStyle = ph < 0.4 ? '#d8d4e0' : '#8a8898'; q.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
    }
  },
};

// Simon and Celestia's bonds and the later chin callback share the patch of
// grass in front of the fire. Keep the regular camp seats untouched.
class CampSupper {
  constructor(times, t) {
    this.t = t;
    const age = k => t - (times[k] ?? Infinity);
    const rise = (k, start, d) => smooth((age(k) - start) / d);
    const pulse = (k, a, d) => rise(k, a, d * 0.45) - rise(k, a + d * 0.45, d * 0.55);
    const meal = times.bring != null, voice = times.listen != null;
    const walk = meal ? 1 - rise('bring', 0.12, 1.27) : 0;
    const back = rise('back', 0.27, 1.05) - rise('closer', 0, 1) - rise('return', 0, 1);
    this.seats = {
      duelist: { x: 305 - 24 * back, y: 272, dir: 1 },
      healer: { x: 330 + 32 * walk, y: 271 - 12 * walk, dir: -1 },
    };
    this.camera = { x: 317 + 10 * walk - 13 * back, y: 258 - 6 * walk - (voice ? 1 : 0), zoom: 4.7 - 0.65 * walk - 0.55 * back };
    this.walk = walk;
    this.kneel = meal ? rise('bring', 1.2, 0.6) : 1;
    this.back = back;
    this.voice = voice;
    this.sit = voice ? rise('collect', 0, 0.65) : 1;
    this.callback = times.call != null;
    this.maskDown = this.callback || age('off') >= 0.71;
    this.lower = pulse('off', 0.3, 0.84);
    this.offer = rise('offer', 0, 0.63);
    this.take = rise('take', 0.12, 0.7);
    this.sip = rise('eat', 0.25, 0.5) - rise('eat', 1.04, 0.4);
    this.shy = pulse('admit', 0, 0.7);
    this.nod = pulse('promise', 0, 0.48) + pulse('agree', 0, 0.43);
    this.point = pulse('caught', 0.04, 0.85) + pulse('chin', 0.1, 0.77);
    this.wipe = pulse('wipe', 0.06, 0.78);
    this.spill = (this.callback || age('eat') > 0.97) && age('wipe') < 0.41;
    this.reach = rise('collect', 0.11, 0.43);
    this.collect = rise('collect', 0.46, 0.52);
    // Both rigs reach for one point. The rim stays level as she kneels.
    const H = this.seats.healer;
    if (meal) {
      this.bowl = {
        x: H.x - 8 - 5 * this.offer - 5 * this.take - 3 * this.sip,
        y: H.y - 20 + 7 * this.kneel - 2 * this.offer + 3 * this.take - 6 * this.sip,
      };
    } else if (voice) {
      this.bowl = { x: 323 - 9 * this.collect, y: 269 - 4 * this.collect - 5 * Math.sin(Math.PI * this.collect) };
    }
  }
  pose(k, p) {
    const seat = this.seats[k], simon = k === 'duelist';
    const stride = simon ? this.back : this.walk;
    if (simon ? this.voice : this.kneel < 1) {
      const sit = simon ? this.sit : this.kneel;
      p.drop *= sit;
      p.ff = lerp(3, p.ff, sit); p.fb = lerp(-3, p.fb, sit);
      CampScene.castWalk(p, -stride * (simon ? 24 : 34), Math.sqrt(Math.max(0, Math.sin(stride * Math.PI))));
    }
    if (simon) {
      p.tip += 9 * this.shy + 6 * this.sip;
      p.lean += 3 * this.offer - this.take + 4 * this.collect;
      p.lHy += 8 * this.lower;
      if (this.voice) {
        p.rHy -= 4 * (1 - this.sit);
        p.lHy -= 2 * (1 - this.sit);
      }
    } else {
      p.tip += 8 * this.nod - 4 * this.point;
      p.lean += 2 * (this.offer - this.take) + 3 * this.collect;
      p.rHx = 4; p.rHy = -16 - 13 * this.point; p.rEy = -18 - 4 * this.point;
    }
    const reach = this.voice ? this.reach : simon ? this.offer : 1 - this.take;
    if (this.bowl && reach) this.hold(p, seat, reach);
    if (simon && this.wipe) {
      p.rHx = lerp(p.rHx, 3, this.wipe); p.rHy = lerp(p.rHy, -27, this.wipe);
      p.rEy = lerp(p.rEy, -21, this.wipe);
    }
    if (simon) {
      const G = duelRig(p);
      this.chin = { x: seat.x + G.headX + 9, y: seat.y + G.headY + 14 };
    }
  }
  hold(p, seat, reach) {
    const x = (this.bowl.x - seat.x) * seat.dir - Math.round(p.lean) * 0.6;
    const y = this.bowl.y - seat.y - Math.round(p.drop);
    for (const arm of ['r', 'l']) {
      const near = arm === 'r';
      p[arm + 'Hx'] = lerp(p[arm + 'Hx'], x + (near ? -3 : 1), reach);
      p[arm + 'Hy'] = lerp(p[arm + 'Hy'], y + (near ? 2 : 3), reach);
      p[arm + 'Ex'] = lerp(p[arm + 'Ex'], x * 0.45 - (near ? 3 : 0), reach);
      p[arm + 'Ey'] = lerp(p[arm + 'Ey'], (y - 15) * 0.5, reach);
    }
  }
  draw() {
    Lens.chunky(q => {
      const dot = (x, y, c, w = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, 1); };
      if (this.maskDown) {
        dot(311, 270, '#271732', 7); dot(312, 269, '#c6a5b5', 5);
        dot(312, 270, '#795283', 4); dot(314, 270, '#fff2ca');
      }
      const bowl = (x, y, full) => {
        dot(x - 4, y, '#311b25', 9); dot(x - 4, y + 1, '#d78653', 9);
        dot(x - 3, y + 2, '#a7553f', 7); dot(x - 2, y + 3, '#542638', 5);
        dot(x - 3, y, full ? '#ffbe54' : '#61333c', 7); dot(x - 3, y + 1, '#ffe7a5', 2);
        if (full) for (let i = 0; i < 2; i++) {
          const a = (this.t * 0.87 + i * 0.5) % 1;
          q.globalAlpha = 0.55 * Math.sin(a * Math.PI);
          dot(x - 2 + i * 3 + Math.sin(7 * a), y - 2 - 6 * a, '#ffefcc');
        }
        q.globalAlpha = 1;
      };
      q.save();
      if (this.spill && this.chin) {
        dot(this.chin.x, this.chin.y, '#ac4b22', 2);
        dot(this.chin.x, this.chin.y + 1, '#ffd071');
      }
      if (this.voice) bowl(314, 269, false);
      if (this.callback) bowl(317, 267, false);
      if (this.bowl) bowl(this.bowl.x, this.bowl.y, !this.voice);
      q.restore();
    });
  }
}

// Only the first Sophie / Celestia bond. The two actors sit to the right
// of the fire. Time each action from the line that prompted it, including
// when the player stops reading for a while or reveals a line instantly.
class FrostLesson {
  constructor(times, t) {
    this.t = t;
    // In the close two-shot Tess's boots used to meet Sophie's head.
    this.seats = { archer: { x: 331, y: 210, dir: 1 } };
    const age = k => t - (times[k] ?? Infinity);
    const rise = (k, a, d) => smooth(clamp((age(k) - a) / d, 0, 1));
    const pulse = (k, a, d) => rise(k, a, d * 0.4) - rise(k, a + d * 0.4, d * 0.6);
    this.focus = rise('snow', 0, 1.55) - rise('low', 0.57, 1.3);
    this.turned = age('snow') >= 0.52 && age('low') < 1.25;
    this.turn = pulse('snow', 0.34, 0.45) + pulse('low', 1.07, 0.45);
    this.offer = rise('flake', 0, 0.43) - rise('deal', 0, 0.55)
      + rise('show', 0, 0.5) - rise('freeze', 0, 0.48);
    this.flake = rise('flake', 0.17, 0.66) - rise('deal', 0, 0.36)
      + rise('show', 0.21, 0.74) - rise('freeze', 0, 0.3);
    this.pitch = rise('pitch', 0, 0.39) - rise('high', 0.12, 0.41)
      + rise('swap', 0.16, 0.42) - rise('again', 0, 0.35) + pulse('low', 0, 0.8);
    this.voice = 0.55 * pulse('sing', 0, 0.45) + pulse('sing', 0.45, 0.65)
      + 0.55 * pulse('duet', 0, 0.45) + pulse('duet', 0.45, 0.82);
    this.harmony = pulse('duet', 0.44, 0.94);
    this.shy = rise('laugh', 0, 0.26) - rise('swap', 0.12, 0.44);
    this.copy = rise('palm', 0.15, 0.49) - rise('listen', 0, 0.48);
    this.sing = age('sing'); this.duet = age('duet');
    this.demo = age('show'); this.tryIt = age('copy');
    this.blow = pulse('show', 0.18, 0.86);
    this.follow = pulse('copy', 0, 0.82);
    this.tug = pulse('stuck', 0.13, 0.47) + 0.7 * pulse('stuck', 0.62, 0.41);
    this.lean = rise('help', 0, 0.45) - rise('thaw', 0.91, 0.51);
    this.chuckle = pulse('giggle', 0, 0.35) + 0.68 * pulse('giggle', 0.33, 0.38)
      + 0.45 * pulse('giggle', 0.74, 0.4) + 0.6 * pulse('steady', 0, 0.36);
    this.catchLaugh = pulse('steady', 0.21, 0.33) + 0.7 * pulse('steady', 0.51, 0.34);
    this.free = rise('thaw', 0.79, 0.26);
    this.frost = rise('freeze', 0.28, 0.61) - this.free;
    this.gather = rise('copy', 0.36, 0.35) - rise('freeze', 0.14, 0.34);
    this.thaw = age('thaw');
    this.moveStaff = rise('snow', 0.12, 0.93) - rise('low', 0.88, 0.84);
    this.nod = pulse('please', 0.08, 0.45) + pulse('listen', 0.09, 0.43);
    this.push = pulse('thaw', 0.34, 0.68);
    this.surprise = pulse('what', 0, 0.46);
    this.hush = rise('freeze', 0.32, 0.38) - rise('help', 0, 0.28);
    this.sleeve = rise('freeze', 0.06, 0.39) - rise('thaw', 0.84, 0.35);
  }
  pose(kind, p) {
    const arm = (w, ex, ey, x, y) => {
      p.lEx = lerp(p.lEx, ex, w); p.lEy = lerp(p.lEy, ey, w);
      p.lHx = lerp(p.lHx, x, w); p.lHy = lerp(p.lHy, y, w);
    };
    if (kind === 'mage') {
      // Tuck the book in for the turn. Lift it off her knee again to
      // lean across and warm the stuck cuff with her free hand.
      const turn = this.turn, reach = this.lean;
      p.bx = lerp(p.bx, 0, turn) - 5 * reach;
      p.by -= 4 * turn + 3 * reach + 7 * this.shy; p.br += 28 * turn - 12 * reach + 20 * this.shy;
      p.rHy -= 7 * this.shy;
      p.bo = 1 - 0.8 * turn; p.bf *= 1 - this.focus;
      if (turn > 0.58) p.look = 2;
      else if (this.turned) p.look = 1;
      p.tip = lerp(p.tip, 0, this.focus * 0.74) + 11 * turn - 13 * this.voice
        + 10 * reach - 8 * this.surprise + 6 * this.hush;
      p.drop += 1.5 * turn + 2 * reach - this.voice;
      p.lean += 2 * this.offer + 5 * reach - 3 * this.hush - 2 * this.surprise + 2 * this.push;
      p.tip += 9 * this.push + 10 * this.shy + 8 * this.blow + 9 * this.catchLaugh;
      p.drop += 1.7 * this.catchLaugh;
      p.lean += this.blow - 2 * this.shy;
      arm(this.offer, 10, -17, 16, -24);
      arm(this.shy, 6, -19, 9, -22);
      p.palm = Math.max(this.flake, reach * 0.6);
      arm(reach, 12, -18, 19 + 2 * this.push, -19);
      const rig = mageRig(p);
      this.hand = rig.handL;
      this.sophie = { x: rig.headX + 15, y: rig.headY + 14 };
    } else if (kind === 'healer') {
      // Keep the staff planted in the other hand. Conduct, try the spell
      // too low, then test the sleeve twice before laughing at herself.
      p.lean += 2 * this.offer + 2 * this.copy - 3 * this.tug + this.chuckle;
      p.tip += 6 * this.offer - 6 * this.voice + 14 * this.sleeve - 8 * this.chuckle;
      p.drop += this.chuckle * 1.6 - this.tug;
      // Put the lantern on her outside, leaving her free arm visible.
      const carry = Math.sin(Math.PI * this.moveStaff);
      p.rHx = lerp(p.rHx, -9 - p.lean * 0.6, this.moveStaff);
      p.rEx -= 10 * this.moveStaff; p.rHy -= 4 * carry;
      p.wa -= 10 * this.moveStaff; p.pull += 0.55 * carry;
      p.tip += 9 * this.nod - 9 * this.harmony + 12 * this.follow;
      p.lean += 2 * this.follow;
      arm(this.pitch, 9, -18, 15, -22 - 6 * this.voice);
      arm(this.copy, 9, -16, 15, -20 + this.sleeve * 3 - this.free * 6 - 3 * this.follow);
      // The shoulder moves under tension but the frozen cuff stays low.
      p.lHx += 2 * this.tug; p.lHy += this.tug;
      const rig = healRig(p);
      this.celestia = { x: rig.headX + 13, y: rig.headY + 14 };
      this.cuff = rig.handL;
      this.knee = rig.front.K;
    }
  }
  draw(g) {
    if (!this.hand || !this.cuff) return;
    const t = this.t, M = Camp.SEATS.mage, H = Camp.SEATS.healer;
    const mx = M.x + this.hand.x, my = M.y + this.hand.y;
    const hx = H.x - this.cuff.x, hy = H.y + this.cuff.y;
    const kx = H.x - this.knee.x, ky = H.y + this.knee.y;
    const flake = this.flake, frost = this.frost, thaw = this.thaw;
    const chips = thaw >= 0.87 && thaw < 1.49;
    if (this.sing < 1.15 || this.duet < 1.51 || this.demo < 0.91 || this.tryIt < 0.82) {
      Lens.chunky(q => {
        q.save();
        // On the retry the second voice enters just behind the first.
        const note = (age, x, y, dir, color) => {
          if (age < 0 || age > 0.91) return;
          q.globalAlpha = Math.min(1, age * 8, (0.91 - age) * 4);
          x = Math.round(x + dir * (4 + 11 * age));
          y = Math.round(y - 11 * age);
          q.fillStyle = color;
          q.fillRect(x, y, 3, 2); q.fillRect(x + 2, y - 5, 1, 6); q.fillRect(x + 3, y - 5, 2, 2);
        };
        note(this.sing - 0.19, M.x + 8, M.y - 23, 1, '#ffd2a0');
        note(this.duet - 0.1, M.x + 8, M.y - 23, 1, '#ffd2a0');
        note(this.duet - 0.55, H.x - 9, H.y - 20, -1, '#bdeeff');
        const breath = (age, x, y, endX, endY) => {
          q.fillStyle = '#d3f5ff';
          for (let i = 0; i < 6; i++) {
            const u = (age - 0.055 * i) / 0.46;
            if (u < 0 || u > 1) continue;
            q.globalAlpha = 0.75 * Math.sin(u * Math.PI);
            q.fillRect(Math.round(lerp(x, endX, u)), Math.round(lerp(y, endY, u) + Math.sin(i * 2 + 4 * u)), 2, 1);
          }
        };
        breath(this.demo - 0.14, M.x + this.sophie.x, M.y + this.sophie.y, mx, my - 3);
        breath(this.tryIt, H.x - this.celestia.x, H.y + this.celestia.y, hx, hy - 2);
        q.restore();
      });
    }
    // Cool light from the magic falls across the hands, not the text box.
    g.save(); g.globalCompositeOperation = 'lighter';
    const glow = (x, y, a) => {
      if (!a) return;
      g.globalAlpha = 0.57 * a;
      g.drawImage(Light.grad([65, 197, 255]), x - 16, y - 16, 32, 32);
    };
    glow(mx, my - 6, flake); glow(hx, hy, this.gather + frost * 0.68);
    glow(kx, ky, frost * 0.36);
    g.restore();
    Lens.chunky(q => {
      q.save();
      const ice = '#88dffc', light = '#efffff', blue = '#3b81cf';
      const dot = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
      const star = (x, y) => {
        for (const d of [-1, 1]) { dot(x + d, y, ice); dot(x, y + d, ice); }
        dot(x, y, light);
      };
      if (flake > 0) {
        const x = mx + 1, y = my - 2 - flake * 6 + Math.sin(3 * t);
        // Six crystalline branches grow out from a single fleck.
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + 0.2 * Math.sin(t * 2);
          const u = Math.cos(a), v = Math.sin(a);
          for (let j = 1; j <= 6 * flake; j++) {
            dot(x + j * u, y + j * v + 1, blue);
            dot(x + j * u, y + j * v, j === 5 ? ice : light);
            if (j === 4) for (const s of [-1, 1]) dot(x + j * u + v * s, y + j * v - u * s, ice);
          }
        }
        star(x, y);
        for (let i = 0; i < 10; i++) {
          const a = t * 1.9 + i * 2.4, r = (8 + i % 4) * flake;
          const dx = x + Math.cos(a) * r, dy = y + Math.sin(a) * r;
          if (Math.sin(3 * t + i * 1.7) > 0.94) star(dx, dy);
          else dot(dx, dy, i % 2 ? ice : light);
        }
      }
      if (this.gather > 0) {
        star(hx, hy - 3 * this.gather);
        dot(hx + 2, hy, ice); dot(hx - 3, hy - 1, light);
      }
      if (frost > 0) {
        // Branch from the fingertips across the cuff to the knee.
        for (let i = 0; i <= 12 * frost; i++) {
          const u = i / 12, x = lerp(hx, kx, u), y = lerp(hy, ky, u);
          const w = 1 + (i * 7 % 3);
          for (let j = -w; j <= w; j++) dot(x + j, y, j === -w ? light : (j + i) % 3 ? ice : blue);
          if (i % 4 === 2) star(x + w, y - 1);
        }
      }
      if (this.lean > 0.6 && frost) {
        // Warm sparks travel from Sophie's fingertips to the frozen cuff.
        for (let i = 0; i < 6; i++) {
          const u = (t * 2 + i / 6) % 1, y = lerp(my, hy, u) - 3 * Math.sin(u * Math.PI);
          dot(lerp(mx, hx, u), y, i % 2 ? '#ffb35e' : '#fff8bc');
        }
      }
      if (chips) {
        const u = (thaw - 0.87) / 0.62;
        q.globalAlpha = 1 - u * u;
        for (let i = 0; i < 9; i++) dot(kx + (i - 4) * 4 * u, ky - 4 + 22 * u * u - (7 + i % 3 * 5) * u, i % 2 ? light : ice);
      }
      q.restore();
    });
  }
}

// the hero's colours at the camp: his own, with the eyes darkened
const CAMP_HERO_PAL = () => typeof Fits !== 'undefined' && Fits.worn('hero') ? CAMP.heroFit || (CAMP.heroFit = Object.assign({}, FIT_HERO.get(), { eye: '#120e16', iris: '#6a1a22', longCoat: false, scarfEnds: [[1.2, 0.3, 0.8]], chars: undefined, R: undefined })) : CAMP.heroPal || (CAMP.heroPal = Object.assign({}, GCH.pal, { eye: '#120e16', iris: '#6a1a22', scarfEnds: [[1.2, 0.3, 0.8], [-0.8, 0.42, 0.95]] }));

// (2026-12-30) A sprite whose dots are looked at again every time it's painted is kept in the computer's own memory: fetched back from the graphics card, everything
// waited for the card to finish what it was doing, once for each of the people round the fire.
function sprNear(st) {
  st.near = true; const c = document.createElement('canvas'), c0 = st.c; c.width = c0 ? c0.width : 300; c.height = c0 ? c0.height : 150;
  st.c = c; st.g = c.getContext('2d', { willReadFrequently: true }); if (c0) st.g.drawImage(c0, 0, 0);
}

// A kept sprite turned to face the other way (all four of its panels flipped, the two rims swapped).
function sprFlip(st, out) {
  const { w, h } = st;
  if (out.near && !st.near) sprNear(st);
  if (!out.c) { out.c = document.createElement('canvas'); out.g = out.c.getContext('2d'); }
  if (out.c.width < w * 4 || out.c.height < h) { out.c.width = w * 4 + 20; out.c.height = h + 10; }
  const q = out.g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, out.c.width, out.c.height);
  for (const [from, to] of [[0, 0], [1, 1], [2, 3], [3, 2]]) {
    q.save(); q.translate(to * w + w, 0); q.scale(-1, 1); q.drawImage(st.c, from * w, 0, w, h, 0, 0, w, h); q.restore();
  }
  out.w = w; out.h = h; out.ox = -(st.ox + w) + 1; out.oy = st.oy; out.drawn = (out.drawn || 0) + 1;
  return true;
}

// A seated member lit by the fire, pixel by pixel: the night's cool dark everywhere; the fire's warmth falling
// off with distance, strongest on the side of the body toward it and brightest on that edge; a cool rim of
// moonlight on the far edge. The light comes in fixed steps, so the pixels stay crisp.
function campSprite(g, st, x, y, I) {
  if (!st.w) return;
  if (!st.near) sprNear(st);
  const { w, h } = st, F = CAMP.fire;
  if (st.litSrc !== st.drawn) { st.litSrc = st.drawn; st.px = (st.g || st.c.getContext('2d')).getImageData(0, 0, w * 4, h).data; }
  const L = st.lit = st.lit || { c: document.createElement('canvas') };
  if (L.c.width < w || L.c.height < h) { L.c.width = w + 20; L.c.height = h + 10; L.g = null; }
  L.g = L.g || L.c.getContext('2d');
  // (2026-12-30: everyone round the fire, dot by dot, in every picture: plain numbers instead of a list for each dot, and how far each dot is from the
  // fire is only worked out again when they have moved)
  const out = L.g.createImageData(w, h), o = out.data, s = st.px, W4 = w * 4, side = Math.sign(F.x - x), toward = (side > 0 ? 3 : 2) * w * 4 + 3, away = (side > 0 ? 2 : 3) * w * 4 + 3, rimK = st.fireRim, X = x + st.ox, Y = y + st.oy;
  let D = L.D; if (!D || D.length < w * h || L.X !== X || L.Y !== Y || L.W !== w || L.H !== h || L.fx !== F.x || L.fy !== F.y) { D = L.D = D && D.length >= w * h ? D : new Float64Array(w * h + 400); D.fill(-1); L.X = X; L.Y = Y; L.W = w; L.H = h; L.fx = F.x; L.fy = F.y; }
  for (let i = 0; i < w; i++) {
    const across = clamp(((i + 0.5) / w - 0.5) * 2 * side, -1, 1), wx = X + i, lit = 0.62 + 0.38 * across;
    for (let j = 0, a = i * 4, n = i; j < h; j++, a += W4 * 4, n += w) {
      if (!s[a + 3]) continue;
      if (D[n] < 0) { const d = Math.hypot(F.x - wx, (F.y - 10 - (Y + j)) * 1.15); D[n] = Math.pow(clamp(1 - d / 120, 0, 1), 1.2) * 1.6; }
      const fall = D[n] * I, near = s[a + toward] > 0, moon = !near && s[a + away] > 0 ? 0.22 : 0, k = Math.round((fall * lit + (near ? fall * 0.7 : 0)) * 8) / 8;
      let r = s[a] * (0.32 + k) + moon * 60, v = s[a + 1] * (0.36 + 0.66 * k) + moon * 70, b = s[a + 2] * (0.58 + 0.38 * k) + moon * 120; const mx = Math.max(r, v, b);
      // A little reflected light on dark hair and cloth along the fire-facing contour.
      if (near && rimK) { const rim = rimK * (1 - Math.min(1, mx / 185)); r += rim; v += rim * 0.47; b += rim * 0.16; }
      // pale cloth and pages near the fire would burn to flat white (her book was a white blob): over a knee the
      // colour is pulled down whole, so it keeps its hue and its shading
      const sc = mx > 200 ? (200 + (mx - 200) * 0.35) / mx : 1, q = n * 4;
      o[q] = r * sc; o[q + 1] = v * sc; o[q + 2] = b * sc; o[q + 3] = 255;
    }
  }
  L.g.putImageData(out, 0, 0);
  const M = g.getTransform(), kk = M.a;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.drawImage(L.c, 0, 0, w, h, M.e + (Math.round(x) + st.ox) * kk, M.f + (Math.round(y) + st.oy) * kk, w * kk, h * kk);
  g.restore();
}
