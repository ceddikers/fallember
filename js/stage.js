'use strict';
// The stage: a side-view diorama painted once at art resolution, then lit.
//
// This first stage is a stand-in so the fights have somewhere to happen: a stone duelling court on a
// hill above the sea at sunset. The floor is tilted toward the camera with no perspective (a stone is
// 24 wide and 15 deep), so sprites and their shadows sit on it the same way anywhere.

const Stage = {
  M: 8,                      // margin round the art, for camera shake
  bg: null, front: null, lanterns: [{ x: 119, y: 127 }, { x: 521, y: 127 }], sun: { x: 334, y: 152 },
  field: null, cache: {},    // (v0.36.0) which field the fight is in (FIELDS, js/fields.js), and each one painted once

  // (v0.57.1) Paints one field not painted yet, then puts back the one in use. A field takes 0.2-0.3 s to paint the
  // first time, which stalled the way into a fight in a new place. Returns false when all are painted.
  // (2026-12-13) Called by js/fieldwork.js, and only behind closed doors: it stops the game while it paints.
  warmOne(id = typeof FIELDS === 'undefined' ? null : Object.keys(FIELDS).find(k => !this.cache[k])) {
    if (!id) return false;
    const prev = this.field;
    this.field = null; this.use(id);
    if (prev) { this.field = null; this.use(prev); }
    return true;
  },

  // (v0.36.0) Sets the stage to a field: its picture, its lights, its air.
  use(id) {
    if (typeof FIELDS === 'undefined' || !FIELDS[id]) id = 'yard';
    if (this.field === id && this.bg) return;
    const F = typeof FIELDS !== 'undefined' ? FIELDS[id] : null;
    this.field = id;
    let c = this.cache[id];
    if (!c && this.later) { this.bg = this.front = null; if (F) { this.lanterns = F.lanterns || []; this.sun = F.sun; Light.amb = F.amb; Light.sunCol = F.sunCol || null; Light.extra = F.lights || null; } return; }          // (2026-12-30) the page opens on a fight nobody sees, under the title: its place isn't painted until it's drawn
    if (!c) {
      if (typeof fieldWound === 'function') fieldWound.rec = [];          // (v0.89.1, plan 43) the wounds it paints, to bring to life (WoundLive, js/fields.js)
      if (F && F.paint) F.paint(this); else this.build();
      c = this.cache[id] = { bg: this.bg, front: this.front, wounds: typeof fieldWound === 'function' ? fieldWound.rec : null };
      if (typeof fieldWound === 'function') fieldWound.rec = null;
    }
    // (v0.56.0) after painting: the light-engine fields declare their lanterns and pools as they paint
    if (F) { this.lanterns = F.lanterns || []; this.sun = F.sun; Light.amb = F.amb; Light.sunCol = F.sunCol || null; Light.extra = F.lights || null; }
    this.bg = c.bg; this.front = c.front;
  },

  // The Yard: the first stage, a stone duelling court on a hill above the sea at sunset (FIELDS.yard).
  build() {
    const M = this.M, W = AW + M * 2, H = AH + M * 2;
    const img = new ImageData(W, H), P = new Uint32Array(img.data.buffer);
    const put = (x, y, c) => { x += M; y += M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = c; };
    const fill = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
    const mixHex = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), k).map(Math.round));

    // ---- sky: deep blue down to peach, in dithered bands
    const SKY = [[0, '#1c2a56'], [0.3, '#2f4a86'], [0.55, '#6a65a2'], [0.74, '#c07f84'], [0.9, '#eaa878'], [1, '#f2c088']];
    const skyAt = t => { for (let i = 1; i < SKY.length; i++) if (t <= SKY[i][0]) return mixHex(SKY[i - 1][1], SKY[i][1], (t - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0])); return PK(SKY[SKY.length - 1][1]); };
    const BANDS = 18, band = []; for (let i = 0; i < BANDS; i++) band.push(skyAt(i / (BANDS - 1)));
    for (let y = -M; y < 170; y++) for (let x = -M; x < AW + M; x++) {
      const t = clamp((y + M) / (168 + M), 0, 1);
      put(x, y, band[clamp(Math.floor(t * (BANDS - 1) + bayer(x, y) * 0.9), 0, BANDS - 1)]);
    }
    // the sun, low over the sea; kept well below white so the bloom doesn't burn it out
    const sun = this.sun;
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) {
      const d = Math.hypot(x, y);
      if (d <= 12.5) put(sun.x + x, sun.y + y, PK(d < 9 ? '#eccf92' : '#e6b880'));
      else if (d <= 17 && bayer(x, y) < (17 - d) / 6) put(sun.x + x, sun.y + y, PK('#e2ac80'));
    }
    // long flat clouds, lit from below
    for (const [cx, cy, w, h, s] of [[90, 46, 120, 9, 1], [300, 30, 90, 7, 2], [520, 58, 150, 11, 3], [210, 86, 100, 7, 4], [420, 104, 130, 8, 5], [40, 112, 70, 6, 6], [610, 96, 80, 6, 7]]) {
      for (let x = -w / 2; x < w / 2; x++) {
        const u = (x + w / 2) / w, lump = 0.55 + 0.45 * Math.sin(u * 19 + s) * Math.sin(u * 7 + s * 2);
        const top = Math.round(h * Math.sin(Math.PI * u) * (0.5 + 0.5 * lump)), low = Math.round(2 * Math.sin(Math.PI * u));
        for (let j = -top; j <= low; j++) {
          const k = (j + top) / (top + low + 1);
          const c = k > 0.72 ? '#f0b488' : k > 0.4 ? (bayer(x, j) < 0.5 ? '#d2909a' : '#c2849a') : cy < 70 ? '#7d76aa' : '#9a7fa6';
          put(Math.round(cx + x), cy + j, PK(c));
        }
      }
    }
    // two ridges of far mountains, paler toward their feet
    const ridge = (base, amp, s, top, low) => {
      for (let x = -M; x < AW + M; x++) {
        const y0 = Math.round(base - amp * (0.55 * Math.sin(x * 0.021 + s) + 0.3 * Math.sin(x * 0.057 + s * 3) + 0.15 * Math.sin(x * 0.13 + s * 5)) - (hash2(x >> 2, s, 3) < 0.5 ? 1 : 0));
        for (let y = y0; y < 164; y++) put(x, y, bayer(x, y) < (y - y0) / 26 ? PK(low) : PK(top));
      }
    };
    ridge(140, 13, 1.7, '#62669c', '#9080a8');
    ridge(153, 8, 4.1, '#454a7a', '#6a6492');
    // the sea, with the sun's path on it
    for (let y = 162; y < 176; y++) for (let x = -M; x < AW + M; x++) {
      let c = PK(y < 165 ? '#4a639a' : y < 170 ? '#3a5288' : '#2e4274');
      const dx = Math.abs(x - sun.x), reach = 10 + (y - 162) * 2.2;
      if (dx < reach && hash2(x >> 1, y, 7) < 0.62 - dx / reach * 0.5) c = PK(hash2(x >> 1, y, 9) < 0.4 ? '#f6dca0' : '#e8a47c');
      else if (hash2(x >> 2, y, 11) < 0.06) c = PK('#6f86b8');
      put(x, y, c);
    }
    // the cliff's grassy edge behind the wall
    for (let x = -M; x < AW + M; x++) {
      const h = 3 + Math.round(hash2(x, 0, 21) * 2.4);
      for (let y = 177 - h; y < 180; y++) put(x, y, PK(y === 177 - h ? '#5a8a54' : hash2(x, y, 5) < 0.3 ? '#3f6a48' : '#2f5240'));
    }

    // ---- the parapet: separate stones, each lit on its own
    const STONE = ['#8d86a2', '#837c98', '#978fab', '#7a738f'];
    const stone = (x, y, w, h, s, lift = 0) => {
      const base = hexRGB(STONE[Math.floor(hash2(x, y, s) * STONE.length)]).map(v => v + lift);
      const tone = k => packRGB(...base.map(v => Math.round(clamp(v * k, 0, 255))));
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let c = tone(1);
        if (j === 0) c = tone(1.22); else if (j === h - 1 || i === w - 1) c = tone(0.62); else if (i === 0) c = tone(0.84);
        else if (hash2(x + i, y + j, s + 3) < 0.07) c = tone(0.84);
        put(x + i, y + j, c);
      }
    };
    const gone = x => (x > 236 && x < 276) || (x > 392 && x < 420);      // where the top course has fallen
    for (let r = 0; r < 3; r++) {
      const y = 178 + r * 7, off = r % 2 ? -12 : 0;
      for (let x = -24 + off; x < AW + 24; x += 24) { if (r === 0 && gone(x + 12)) continue; stone(x, y, 24, 7, 40 + r, r === 0 ? 14 : 0); }
    }
    fill(-M, 199, AW + M * 2, 1, PK('#2b2540'));
    // moss and ivy spilling over the top
    for (let x = -M; x < AW + M; x++) {
      const n = hash2(x >> 3, 2, 31);
      if (n < 0.45) continue;
      const len = Math.round((n - 0.45) * 22 * hash2(x, 4, 33));
      for (let j = 0; j < len; j++) put(x, (gone(x) ? 185 : 178) + j - 1, PK(j === 0 ? '#74a860' : hash2(x, j, 35) < 0.5 ? '#4f7f4c' : '#3a6444'));
    }

    // ---- two pillars with hanging lanterns
    const pillar = (px, side) => {
      for (let y = 104; y < 199; y += 12) stone(px, y, 20, 12, 60 + px, 6);
      stone(px - 3, 98, 26, 7, 61, 22);
      for (let y = 105; y < 199; y++) put(px + 19, y, PK(hash2(px, y, 63) < 0.7 ? '#f0b890' : '#c89a8c'));    // the sun catches its right edge
      // iron bracket and chain toward the middle of the court
      const bx = side > 0 ? px + 20 : px - 1, lx = this.lanterns[side > 0 ? 0 : 1].x;
      for (let x = Math.min(bx, lx); x <= Math.max(bx, lx); x++) put(x, 110, PK('#231d30'));
      for (let i = 1; i < 6; i++) put(bx + side * i, 110 + i, PK('#231d30'));
      for (let y = 111; y < 121; y++) if (y % 2) put(lx, y, PK('#3a3248'));
      // the lantern: dark iron round warm glass
      const L = ['..iii..', '.iiiii.', '.igGgi.', 'igGWGgi', 'igGWGgi', 'igGGGgi', '.igGgi.', '.iiiii.', '..iii..', '...i...'];
      const C = { i: PK('#231d30'), g: PK('#c97c34'), G: PK('#e2a650'), W: PK('#f0cc88') };
      L.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) put(lx - 3 + i, 121 + j, C[ch]); }));
    };
    pillar(82, 1); pillar(538, -1);
    // a plain cloth banner on the left pillar
    for (let j = 0; j < 34; j++) for (let i = 0; i < 12; i++) {
      if (j > 28 && Math.abs(i - 5.5) < (j - 28)) continue;
      const fold = (i + (j >> 3)) % 5 === 0;
      put(86 + i, 112 + j, PK(i === 0 || i === 11 ? '#d9b25c' : j === 0 ? '#9c7a3c' : fold ? '#1d4a5c' : (j % 9 === 4 ? '#d9b25c' : '#2a6478')));
    }

    // ---- the floor: flagstones, worn pale in the middle where people fight
    const FLAG = ['#a0949a', '#958990', '#a99da2', '#8b8088', '#9a8f96'];
const SW = 32, SD = 20;
    for (let r = 0; FLOOR_TOP + 2 + r * SD < AH + M; r++) {
      const y = FLOOR_TOP + 2 + r * SD, off = (r % 2 ? -SW / 2 : 0) + Math.round((hash2(r, 0, 71) - 0.5) * 8);
      for (let x = -SW * 2 + off; x < AW + SW; x += SW) {
        const w = SW, base = hexRGB(FLAG[Math.floor(hash2(x, r, 73) * FLAG.length)]);
        const mid = 1 - clamp(Math.hypot((x + SW / 2 - 320) / 250, (y + SD / 2 - FIGHT_Y) / 70), 0, 1), lift = mid * 14;
        const tone = k => packRGB(...base.map(v => Math.round(clamp((v + lift) * k, 0, 255))));
        for (let j = 0; j < SD; j++) for (let i = 0; i < w; i++) {
          let c = tone(1);
          if (j === 0) c = tone(1.14); else if (j === SD - 1 || i === w - 1) c = tone(0.62); else if (i === 0 || j === 1 && hash2(x + i, y, 75) < 0.3) c = tone(0.88);
          else if (hash2(x + i, y + j, 77) < 0.05) c = tone(0.86);
          else if (hash2(x + i, y + j, 79) < 0.018) c = tone(1.12);
          put(x + i, y + j, c);
        }
        // moss in the joints, away from the middle
        if (mid < 0.5) for (let i = 0; i < w; i++) if (hash2(x + i, r, 81) < 0.5 - mid) {
          put(x + i, y + SD - 1, PK(hash2(x + i, r, 83) < 0.5 ? '#4f7f4c' : '#3a6444'));
          if (hash2(x + i, r, 85) < 0.3) put(x + i, y + SD - 2, PK('#74a860'));
        }
      }
    }
    fill(-M, FLOOR_TOP, AW + M * 2, 2, PK('#3a3350'));      // the shadow where the wall meets the floor
    // the duelling ring: a band of paler stone set into the floor, worn through in places
    for (let a = 0; a < 2000; a++) {
      const th = a / 2000 * TAU, x = Math.round(320 + Math.cos(th) * 150), y = Math.round(FIGHT_Y - 2 + Math.sin(th) * 54);
      if (hash2(Math.floor(a / 23), 1, 91) < 0.16 || y <= FLOOR_TOP + 2) continue;
      put(x, y, PK('#c4b8b4')); put(x, y + 1, PK('#665a66'));
      if (hash2(a >> 2, 2, 93) < 0.5) put(x, y - 1, PK('#b4a8a8'));
    }
    // a few cracks
    for (const [cx, cy, s] of [[150, 246, 1], [402, 322, 2], [520, 232, 3], [262, 338, 4]]) {
      let x = cx, y = cy;
      for (let i = 0; i < 26; i++) { put(x, y, PK('#4a4050')); put(x, y - 1, PK('#b0a4a8')); x += hash2(i, s, 95) < 0.72 ? 1 : 0; y += hash2(i, s, 97) < 0.4 ? 1 : hash2(i, s, 99) < 0.2 ? -1 : 0; }
    }

    this.bg = document.createElement('canvas'); this.bg.width = W; this.bg.height = H;
    this.bg.getContext('2d').putImageData(img, 0, 0);

    // ---- the front edge: grass in silhouette, which the lens blurs
    this.front = document.createElement('canvas'); this.front.width = W; this.front.height = H;
    const f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer);
    for (let x = 0; x < W; x++) {
      const edge = Math.min(x, W - 1 - x) / (W / 2), n = hash2(x >> 1, 0, 111), tall = Math.round((1 - edge) * (1 - edge) * 34 * (0.35 + n) + (hash2(x, 1, 113) < 0.12 ? 7 : 0));
      const lean = Math.round((hash2(x >> 2, 2, 115) - 0.5) * 6);
      for (let j = 0; j < tall; j++) {
        const xx = x + Math.round(lean * j / Math.max(1, tall)), yy = H - 1 - j;
        if (xx >= 0 && xx < W) Q[yy * W + xx] = j > tall - 3 ? PK('#3d5c4a') : PK(hash2(x, j, 117) < 0.5 ? '#16232a' : '#1d2f30');
      }
    }
    this.front.getContext('2d').putImageData(f, 0, 0);
  },

  draw(g) {
    if (!this.bg) this.use(this.field || 'yard');
    g.imageSmoothingEnabled = false;
    g.drawImage(this.bg, -this.M, -this.M); this.drewN = (this.drewN || 0) + 1;
    // (v0.40.0) the field's moving parts behind the fighters (js/fields-anim.js)
    const A = typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM[this.field], t = App.wall || 0;
    if (A) { if (A.tick) A.tick(t); if (A.under) A.under(g, t); if (A.back) Lens.chunky(q => A.back(q, t)); }
    if (typeof WoundLive !== 'undefined' && WoundLive.of()?.length) Lens.chunky(q => WoundLive.back(q, t));          // (v0.89.1, plan 43) embers dripping off the wound
  },
  drawFront(g) {
    const A = typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM[this.field], t = App.wall || 0;
    if (A && A.glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; A.glow(g, t); g.restore(); }
    if (typeof WoundLive !== 'undefined' && WoundLive.of()?.length) { g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; WoundLive.glow(g, t); g.restore(); }          // (v0.89.1, plan 43) the wound breathing
    if (A && A.front) Lens.chunky(q => A.front(q, t));
    g.imageSmoothingEnabled = false; const ln = typeof Stir !== 'undefined' && App.screen === 'fight' ? Stir.lean(t) : 0;          // (plan 79: a blow leans the near grass, js/stir.js)
    if (Math.abs(ln) > 0.002) { g.save(); g.transform(1, 0, -ln, 1, ln * (AH + 4), 0); g.drawImage(this.frontCut(), -this.M, -this.M); g.restore(); } else g.drawImage(this.frontCut(), -this.M, -this.M);
  },
  // (2026-12-21) The near grass and rocks, see-through where a fighter is behind them, so nobody is lost under the
  // scenery at the edge of the stage (the user: Simon "gets blocked by the terrain ... when he pops out the other end").
  frontCut() {
    const src = this.front, V = typeof View !== 'undefined' ? View : null;
    if (!src || !V || !V.vis || !V.F) return src;
    const M = this.M, holes = this.frontHoles || (this.frontHoles = []);
    let count = 0, changed = src !== this.frontSource;
    for (const v of V.vis) {
      if (!v || !v.u || (v.fallT != null && v.u.side === 'enemy')) continue;
      const x = v.x + M, top = v.y - (v.lift || 0) - 56 + M, bot = v.y + 8 + M;
      if (x < -30 || x > src.width + 30 || bot < src.height - 70) continue;          // (the front only rises 70 at most)
      const y = (top + bot) / 2, ry = (bot - top) / 2 + 8, old = holes[count];
      if (!old || old.x !== x || old.y !== y || old.ry !== ry) {
        holes[count] = { x, y, rx: 30, ry }; changed = true;
      }
      count++;
    }
    if (!count) return src;
    // Only the static foreground is masked here. Wind and animated scenery
    // are still drawn every frame, even when the fighters haven't moved.
    let c = this.frontC;
    if (!changed && count === holes.length && c && c.width === src.width && c.height === src.height) return c;
    holes.length = count;
    this.frontSource = src;
    if (!c || c.width !== src.width || c.height !== src.height) { c = this.frontC = document.createElement('canvas'); c.width = src.width; c.height = src.height; }
    const q = c.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(src, 0, 0);
    q.globalCompositeOperation = 'destination-out';
    for (const h of holes) {
      q.setTransform(h.rx, 0, 0, h.ry, h.x, h.y);
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, 'rgba(0,0,0,0.8)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = gr; q.fillRect(-1, -1, 2, 2);
    }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over';
    return c;
  },
};

// ---------------------------------------------------------------- light

// The stage is painted at full brightness and then darkened by a soft light map: an ambient colour
// plus pools of colour. Sprites are lit on their own so they always read: darker away from light, a
// bright rim on the side the light is on, and a shadow thrown across the floor.
const Light = {
  list: [], amb: [0.62, 0.57, 0.68], c: null, g: null, grads: {}, Q: 4,

  // Called once a frame. t: seconds, for the lanterns' flicker. extra: lights added by effects.
  build(t, extra = []) {
    const L = this.list = [], fl = s => 0.9 + 0.1 * Math.sin(t * 9 + s) * Math.sin(t * 5.3 + s * 2);
    for (const [i, l] of Stage.lanterns.entries()) {
      L.push({ x: l.x, y: l.y + 2, r: 120 * fl(i), col: [255, 190, 110], a: 0.75 * fl(i), side: true });
      L.push({ x: l.x, y: FLOOR_TOP + 22, r: 150, ry: 0.42, col: [255, 180, 110], a: 0.4 * fl(i) });
    }
    L.push({ x: Stage.sun.x, y: Stage.sun.y, r: 240, col: this.sunCol || [255, 200, 150], a: 0.3 });
    if (this.extra) for (const e of this.extra) L.push(e);          // (v0.36.0) a field's own lights
    L.push({ x: 320, y: FIGHT_Y - 4, r: 290, ry: 0.4, col: [255, 226, 200], a: 0.5 });      // the court's own pool of light
    for (const e of extra) L.push(e);
  },

  grad(col) {
    const key = col.map(v => Math.round(v / 8)).join();
    let c = this.grads[key];
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let i = 0; i <= 8; i++) { const u = i / 8, v = Math.pow(1 - u, 1.7) * (1 - u * 0.15); gr.addColorStop(u, `rgba(${col.map(Math.round).join()},${v.toFixed(3)})`); }
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      this.grads[key] = c;
    }
    return c;
  },

  // Multiplies the light map onto the scene drawn so far. g counts in art pixels.
  apply(g) {
    if (!this.c) {
      this.c = document.createElement('canvas');
      this.c.width = Math.ceil(Lens.W / this.Q); this.c.height = Math.ceil(Lens.H / this.Q);
      this.g = this.c.getContext('2d', { alpha: false });
    }
    const q = this.g, k = APX / this.Q;
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    q.fillStyle = `rgb(${this.amb.map(v => Math.round(v * 255)).join()})`;
    q.fillRect(0, 0, this.c.width, this.c.height);
    // A fully lit field already has a solid white map. Keep it for effects
    // that read Light.c, but multiplying the opaque scene by it changes nothing.
    if (g === Lens.g && this.amb[0] === 1 && this.amb[1] === 1 && this.amb[2] === 1) {
      // grad shares nearby colours, so preserve the first colour in each bucket.
      for (const l of this.list) this.grad(l.col);
      return;
    }
    q.globalCompositeOperation = 'lighter';
    q.setTransform(k, 0, 0, k, LPAD / this.Q, LPAD / this.Q);
    for (const l of this.list) {
      q.globalAlpha = Math.min(1, l.a);
      const ry = l.ry || 1;
      q.drawImage(this.grad(l.col), l.x - l.r, l.y - l.r * ry, l.r * 2, l.r * 2 * ry);
    }
    q.globalAlpha = 1;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.imageSmoothingEnabled = true;
    g.drawImage(this.c, 0, 0, this.c.width * this.Q, this.c.height * this.Q);
    g.restore();
  },

  // Soft glow added on top: the lanterns, the sun, and anything an effect lights up.
  glow(g, extra = []) {
    g.save();
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(this.grad(col), x - r, y - r, r * 2, r * 2); };
    for (const l of Stage.lanterns) { blob(l.x, l.y + 4, 24, [255, 170, 80], 0.32); blob(l.x, l.y + 4, 8, [255, 210, 140], 0.3); }
    blob(Stage.sun.x, Stage.sun.y, 60, this.sunCol || [255, 180, 120], 0.16);
    for (const e of extra) blob(e.x, e.y, e.r, e.col, e.a);
    g.restore();
  },

  // How a sprite standing at art x is lit: shade 0..1, rims on its left and right, and its shadow.
  at(x) {
    let v = 0.5, L = 0.14, R = 0.14;                // the low sun behind the court rims both sides a little
    for (const l of Stage.lanterns) {
      const dx = l.x - x, k = clamp(1 - Math.abs(dx) / 230, 0, 1);
      v += k * 0.3;
      if (dx < 0) L += k * 0.45; else R += k * 0.45;
    }
    v += clamp(1 - Math.abs(x - 320) / 300, 0, 1) * 0.22;
    return { shade: clamp((1 - v) * 0.7, 0, 0.6), rimL: Math.min(0.5, L), rimR: Math.min(0.55, R), sx: clamp((x - Stage.sun.x) / 320, -1, 1) * 0.5, sy: 0.34, sh: 0.34 };
  },
};
