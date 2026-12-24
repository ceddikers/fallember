'use strict';
// AREA 5'S WIDE PICTURES (docs/plan/76-area-5.md section 5; 2026-12-24): what its scenes look out at, drawn in code and moving. js/area5-story.js puts people in front of them.
//   A5V.calm(q, t)            a sea with no wind on it: every star twice                       A5V.mini(q, x, y, h, o)   their boat, small, with its lamp in the water
//   A5V.dusk(q, t)            out of the harbor mouth in the evening                           A5V.skips(q, t, s)        the boat going over it like a stone off a pond
//   A5V.sky(q, t, o)          the sea and sky behind the deck, turning, or in a storm          A5V.eye(q, t, s)          from straight above: what is under them
//   A5V.city(q, t, k, o)      a line of light that turns out to be a thousand boats            A5V.undone(q, t, s)       the same town from above, coming apart like a flower
//   A5V.sweep(q, t, s)        from the lamp room: the light goes round once                    A5V.drawing()             the charcoal drawing of all seven of them
// Everything here is in the stage's own pixels. Pictures that take a moment to paint are painted once (A5V.warm) and kept.

const A5V = {
  C: {},
  px(q, x, y, w, h, c) { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); },
  // a picture painted pixel by pixel, once: f(x, y) gives a color number (0xAABBGGRR), from -M to the far edge
  make(id, W, H, f, M = 20) { if (this.C[id]) return this.C[id]; const cv = document.createElement('canvas'); cv.width = W + 2 * M; cv.height = H + 2 * M; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height), P = new Uint32Array(im.data.buffer); for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) P[y * cv.width + x] = f(x - M, y - M); g.putImageData(im, 0, 0); this.C[id] = cv; return cv; },
  on(q, cv, x = 0, y = 0, M = 20) { q.drawImage(cv, Math.round(x - M), Math.round(y - M)); },
  // one of a list of colors by a number between them, dithered
  pick(L, v, x, y, k = 0.8) { return L[clamp(Math.round(v + (bayer(x, y) - 0.5) * k), 0, L.length - 1)]; },
  // a lamp's light on the dark round it: dots, thinner and thinner, never a ring
  lamp(q, x, y, r, a = 1, c = ['#ff9c38', '#ffc870', '#ffe8b0']) {
    r = Math.max(2, Math.round(r)); const id = 'lamp' + r + c[0]; let cv = this.C[id];
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = r * 2 + 1; const g = cv.getContext('2d'); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d >= 1) continue; const v = Math.pow(1 - d, 1.7), n = Math.floor(v * 7 + bayer(i + 64, j + 64)); if (n < 1) continue; g.globalAlpha = Math.min(0.62, n * 0.075); g.fillStyle = v > 0.62 ? c[2] : v > 0.26 ? c[1] : c[0]; g.fillRect(i + r, j + r, 1, 1); } this.C[id] = cv; }
    const s0 = q.globalAlpha; q.globalAlpha = s0 * a; q.drawImage(cv, Math.round(x) - r, Math.round(y) - r); q.globalAlpha = s0;
  },
  // the sky by itself, as wide as it's asked for, and the same at both ends: dark blue, the pale band of stars, all of them, and the one they keep seeing (at o.star)
  strip(id, W, H, o = {}) {
    const S = OSEA.sky.map(PK), nz = (x, y, w, h, s) => { const k = clamp((x - W * 0.75) / (W * 0.25), 0, 1); return lerp(flbNoise(x / w, y / h, s), flbNoise((x - W) / w, y / h, s), k); };
    return this.make(id, W, H, (x, y) => { const k = clamp(y / H, 0, 1), b = y - (H * 0.5 + H * 0.3 * Math.sin(x / W * TAU)), m = Math.exp(-b * b / (H * H * 0.035)) * clamp(nz(x, y, 30, 14, 41) * 2.2 - 0.7, 0, 1); return this.pick(S, 0.4 + 5.4 * Math.pow(k, 1.8) + 2.2 * m + (nz(x, y, 60, 26, 43) - 0.5) * 1.2, x, y); }, 0);
  },
  stars(id, W, H, n, o = {}) {
    if (this.C[id]) return this.C[id]; const cv = this.strip(id, W, H, o), g = cv.getContext('2d');
    for (let i = 0; i < n; i++) { const x = Math.floor(hash2(i, 1, 6101) * W), y = Math.floor(Math.pow(hash2(i, 2, 6101), 1.1) * (H - 3)), h = hash2(i, 3, 6101); g.fillStyle = h > 0.965 ? '#f4f8ff' : h > 0.8 ? '#b4c8e8' : h > 0.45 ? '#7c94c0' : '#54699a'; g.fillRect(x, y, 1, 1); if (h > 0.985) { g.fillStyle = '#7c94c0'; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1); } }
    if (o.star) { const [x, y] = o.star; for (let r = 1; r < 7; r++) { g.fillStyle = r < 2 ? '#fff6d8' : r < 4 ? '#e4c890' : '#6c6878'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(x + i * r, y + j * r, 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 3, 3);
      // the one next to it that looks like a dog: two ears, a back, four legs, a tail
      for (const [i, j] of [[15, -3], [18, -4], [16, -1], [20, 0], [24, 0], [28, -1], [31, -4], [17, 4], [21, 4], [25, 4], [28, 4]]) { g.fillStyle = '#dcE8ff'; g.fillRect(x + i, y + j, 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(x + 16, y - 1, 2, 2); }
    return cv;
  },

  // ================================================================ a sea with no wind on it
  HZ: 168,
  calm(q, t, o = {}) {
    const HZ = this.HZ, S = this.stars('calm', AW + 40, HZ + 20, 760), k = o.dark || 0;
    q.drawImage(S, -20, -20);
    // the water: the sky again, upside down, a row at a time, each sliding a little on its own
    for (let y = 0; y < AH + 20 - HZ; y++) { const sy = HZ + 19 - Math.round(y * 0.96) - 1; if (sy < 0) break; const d = y / 190, sw = (o.sway == null ? 1 : o.sway) * d * (2.2 * Math.sin(y * 0.55 - t * 1.5) + 1.4 * Math.sin(y * 0.19 + t * 0.9)); q.drawImage(S, 0, sy, S.width, 1, Math.round(-20 + sw), HZ + y, S.width, 1); }
    q.globalAlpha = 0.34; q.fillStyle = '#020618'; q.fillRect(-20, HZ, AW + 40, AH + 40 - HZ); q.globalAlpha = 1;
    this.px(q, -20, HZ - 1, AW + 40, 1, '#2c4c70'); this.px(q, -20, HZ, AW + 40, 1, '#101c34'); for (let i = 0; i < 60; i++) { const a = Math.sin(t * (0.6 + hash2(i, 1, 9)) + i); if (a < 0.4) continue; this.px(q, hash2(i, 2, 9) * AW, HZ + 2 + Math.pow(hash2(i, 3, 9), 2) * 150, 3 + 10 * hash2(i, 4, 9), 1, '#2c4870'); }
    if (k > 0) { q.globalAlpha = k; q.fillStyle = '#02030a'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1; }
  },
  // their boat, h pixels tall. o.flip, o.tilt (degrees), o.water: 1 its reflection too, o.y0 where the water is, o.sink
  scaled(h, set) {
    const s = Math.max(0.06, h / 160), parts = typeof Boat !== 'undefined' ? Boat.parts().slice() : [], id = 'mini' + s.toFixed(2) + set + parts.join(); if (this.C[id]) return this.C[id]; const P = Boat.pic({ parts, set }), w = Math.max(2, Math.round(P.w * s)), H = Math.max(2, Math.round(P.h * s)), cv = document.createElement('canvas'); cv.width = w; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(P.c, 0, 0, w, H);
    const im = g.getImageData(0, 0, w, H), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 84 ? 255 : 0; g.putImageData(im, 0, 0); return (this.C[id] = { c: cv, w, h: H, s, water: Math.round(P.water * s) });
  },
  mini(q, x, y, h, t, o = {}) {
    if (typeof Boat === 'undefined') return; const B = this.scaled(h, o.set == null ? 1 : o.set), a = (o.tilt || 0) * D2R, bob = o.bob == null ? 1 : o.bob, yy = y + bob * h * 0.012 * Math.sin(t * 1.3), lift = o.lift || 0;
    if (o.water !== 0 && lift < h) { q.save(); q.globalAlpha *= 0.42 * (1 - lift / h); for (let j = 0; j < B.water; j += 1) { const sy = B.water - 1 - j; q.drawImage(B.c, 0, sy, B.w, 1, Math.round(x - B.w / 2 + (0.4 + j * 0.03) * Math.sin(j * 0.7 - t * 2.4)), Math.round(y + lift * 0.5 + j * 0.8 + 1), B.w, 1); } q.restore(); }
    if (o.lamp !== 0) { this.lamp(q, x - 3 * B.s, yy - lift - h * 0.5, h * 0.62, (o.lamp || 1) * (0.9 + 0.1 * Math.sin(t * 9)) * (h > 30 ? 0.62 : 1)); }
    q.save(); q.translate(Math.round(x), Math.round(yy - lift)); if (a) q.rotate(a); if (o.flip) q.scale(-1, 1); const cut = o.sink || 0; q.drawImage(B.c, 0, 0, B.w, Math.min(B.h, B.water + 1 + Math.round(lift)), -Math.round(B.w / 2), -B.water + cut, B.w, Math.min(B.h, B.water + 1 + Math.round(lift))); q.restore();
  },

  // ================================================================ out of the harbor, in the evening
  dusk(q, t) {
    const HZ = 150, SK = ['#0c1230', '#141c44', '#232a5c', '#3a3a74', '#5c4a88', '#8a5c90', '#bc7488', '#e89878', '#ffc480', '#ffe4a8'].map(PK), LA = ['#0a1024', '#111a34', '#1a2644', '#28365a'].map(PK), W = AW;
    const land = (x, s) => { const a = s ? x - 430 : 176 - x; return a <= 0 ? -1 : Math.min(56, Math.pow(a, 0.72) * 1.3) + 5 * flbNoise(x / 13, 3, 61 + s) + 9 * flbNoise(x / 37, 5, 63 + s); };
    const cv = this.make('dusk', AW, AH, (x, y) => {
      if (y < HZ) { const L0 = land(x, 0), L1 = land(x, 1), h = Math.max(L0, L1), d = HZ - y; if (h > 0 && d < h) { const e = h - d; return this.pick(LA, 0.4 + 2.2 * Math.exp(-e / 5) + 1.4 * (flbNoise(x / 6, y / 4, 65) - 0.5), x, y); }
        const c = clamp(flbNoise(x / 90, y / 9, 67) * 1.7 - 0.8, 0, 1) * clamp((y - 30) / 70, 0, 1); if (y < 90 && hash2(x, y, 69) < 0.0022 * (1 - y / 90)) return PK('#c8d4f4'); return this.pick(SK, 8.9 * Math.pow(clamp((y + 20) / (HZ + 20), 0, 1), 1.9) * (1 - 0.1 * Math.abs(x - 320) / 320) - 1.3 * c, x, y); }
      const d = (y - HZ) / (AH - HZ), sun = Math.exp(-Math.pow((x - 320) / (60 + 150 * d), 2)), n = flbNoise(x / (12 + 60 * d), y / (1.4 + 5 * d), 71), v = 7.6 - 8 * Math.pow(d, 0.42) + 2.4 * sun * (1 - d * 0.5) + (n - 0.5) * 3.4, dk = land(x, 0) > 0 || land(x, 1) > 0 ? Math.exp(-(y - HZ) / 16) * 3 : 0; return this.pick(SK, v - dk, x, y);
    });
    this.on(q, cv);
    for (let i = 0; i < 90; i++) { const d = Math.pow(hash2(i, 1, 73), 1.6), y = HZ + 2 + d * 110, x = ((hash2(i, 2, 73) * 720 + t * (4 + 12 * d)) % 720) - 40, a = Math.sin(t * 1.7 + i * 2.3); if (a < 0.1) continue; this.px(q, x, y, 4 + 22 * d, 1, Math.abs(x - 320) < 40 + 120 * d ? '#ffdca0' : '#6c5c98'); }
    // the two ends of the harbor wall, each with a lamp, and everybody who lives there out on the left one
    for (const [x0, x1, s] of [[-20, 168, 1], [444, AW + 20, -1]]) { this.px(q, x0, 148, x1 - x0, 12, '#1c2440'); this.px(q, x0, 148, x1 - x0, 1, '#d89880'); for (let x = x0; x < x1; x += 9) this.px(q, x, 150 + (x % 2) * 5, 1, 5, '#111830'); const lx = s > 0 ? x1 - 6 : x0 + 6; this.px(q, lx, 124, 2, 24, '#1c2440'); this.lamp(q, lx + 1, 123, 16); this.px(q, lx - 1, 121, 4, 5, '#ffe8b0'); }
    for (let i = 0; i < 46; i++) { const x = -6 + i * 3.6 + 2 * hash2(i, 1, 75), h = 7 + Math.round(3 * hash2(i, 2, 75)), c = ['#5c3c54', '#3c4c74', '#74584c', '#44586c'][i % 4], w = Math.sin(t * (6 + 3 * hash2(i, 4, 75)) + i * 1.7), up = this.waving || 0; this.px(q, x, 148 - h, 3, h, c); this.px(q, x, 148 - h - 2, 3, 2, '#d89c78'); if (up > hash2(i, 5, 75)) { this.px(q, x + (w > 0 ? 3 : -1), 148 - h - 4, 1, 4, c); if (i % 5 === 0) this.px(q, x + (w > 0 ? 3 : -1), 148 - h - 6, 2, 2, '#ffe0a0'); } }
  },
  // the boat, s seconds after the push: four skips, each smaller, and then a light a long way off
  SKIP: [[-40, 246, 128, 0], [178, 226, 92, 0.55], [330, 196, 58, 1.12], [402, 174, 32, 1.62], [420, 160, 17, 2.05], [404, 153, 9, 2.9]],
  skips(q, t, s) {
    const K = this.SKIP, n = K.length;
    // each place it came down: an open ring getting wider, and the water that jumped up
    for (let i = 1; i < n - 1; i++) { const [x, y, h, at] = K[i], u = s - at; if (u < 0 || u > 2.6) continue; const r = h * (0.35 + 0.9 * Math.pow(u, 0.55)), a = Math.max(0, 1 - u / 2.6); q.globalAlpha = a; for (let j = 0; j < 40; j++) { const g = j / 40 * TAU; if (hash2(j, i, 77) < 0.25) continue; this.px(q, x + Math.cos(g) * r, y + Math.sin(g) * r * 0.22, 2 + h * 0.03, 1, j % 3 ? '#ffd8b0' : '#ffffff'); } if (u < 0.6) for (let j = 0; j < 26; j++) { const p = hash2(j, 1, 79 + i) - 0.5, v = 0.5 + hash2(j, 2, 79 + i), f = u / 0.6; this.px(q, x + p * h * (0.5 + f), y - h * v * 0.7 * (f - f * f) * 2, Math.max(1, h * 0.035), Math.max(1, h * 0.05), j % 3 ? '#ffeedd' : '#c89cb4'); } q.globalAlpha = 1; }
    let i = 0; while (i < n - 2 && s >= K[i + 1][3]) i++; const a = K[i], b = K[i + 1], u = clamp((s - a[3]) / (b[3] - a[3]), 0, 1), h = lerp(a[2], b[2], u), hop = i < n - 2 ? Math.sin(Math.PI * u) * h * 0.55 : 0;
    this.mini(q, lerp(a[0], b[0], u), lerp(a[1], b[1], i < n - 2 ? u : 1 - Math.pow(1 - u, 2)), h, t, { lift: hop, tilt: i < n - 2 ? (u - 0.5) * 26 : 0, bob: i < n - 2 ? 0 : 1, flip: false });
  },

  // ================================================================ behind the deck
  // o.pan: how far round the boat has turned (in pixels of sky); o.calm: no swell; o.storm 0..1; o.gap: how near the lighthouse is (0..1), only ever seen as a hole in the lightning; o.low: the boat is that many pixels higher than usual
  sky(q, t, o = {}) {
    const F = FIELDS.opensea, HZ = OSEA.hz + (o.low || 0), W = 1500, st = o.storm || 0, S = this.stars('round', W, 150, 1500, { star: [360, 66] }), pan = ((o.pan || 0) % W + W) % W;
    const M = Stage.M || 20;
    q.save(); q.beginPath(); q.rect(-40, -M, AW + 80, 214 + M); q.clip();
    for (const x of [-pan - 40, W - pan - 40]) if (x < AW + 40 && x + W > -40) { q.drawImage(S, Math.round(x), HZ - 150); }
    if (HZ - 150 > -M) this.px(q, -40, -M, AW + 80, HZ - 150 + M, OSEA.sky[0]);
    if (st < 1) {
      // glass, with the sky in it
      for (let y = 0; y < 214 - HZ; y++) { const sy = 149 - Math.round(y * 1.15); if (sy < 0) break; const sw = 1.6 * Math.sin(y * 0.6 - t * 1.4) * (y / 40); for (const x of [-pan - 40, W - pan - 40]) if (x < AW + 40 && x + W > -40) q.drawImage(S, 0, sy, W, 1, Math.round(x + sw), HZ + y, W, 1); }
      q.globalAlpha = 0.42; q.fillStyle = '#020618'; q.fillRect(-40, HZ, AW + 80, 100); q.globalAlpha = 1; this.px(q, -40, HZ, AW + 80, 1, '#35597c');
    }
    if (st > 0) this.storm(q, t, HZ, st, o.gap || 0);
    if (!o.calm && F.tiles) F.tiles.forEach((T, i) => { const w = OS_SW[i].w, off = Math.round((((t * OS_SW[i].s * (1 + st * 4) + (o.pan || 0) * (1.1 + i * 0.35)) % w) + w) % w), up = Math.round((1.6 * (i + 1) * 0.6 + st * (5 + 5 * i)) * Math.sin(t * (0.7 + st * 0.9) + i * 1.4)) + (o.low || 0) - Math.round(st * 6 * i); for (let x = -40 - ((off + w - 40) % w); x < AW + 40; x += w) q.drawImage(T.cv, Math.round(x), T.top + up); });
    if (o.city != null) this.city(q, t, o.city, { hz: HZ, clip: 214 });
    q.restore(); return true;
  },
  // lightning: when, how bright. The clouds light up from inside, everywhere but where something is standing in front of them
  flash(t) { const n = Math.floor(t / 1.7), a = t - n * 1.7 - 0.9 * hash2(n, 1, 6201); if (a < 0) return 0; const f = Math.exp(-a * 7) + (a > 0.16 ? 0.8 * Math.exp(-(a - 0.16) * 9) : 0); return clamp(f, 0, 1); },
  storm(q, t, HZ, k, gap) {
    const S = ['#04050c', '#080b16', '#0e1422', '#172032', '#243148', '#374a66'].map(PK), Lt = ['#3a4c74', '#5c74a4', '#8ca8d4', '#c4d8f4', '#f0f8ff', '#ffffff'].map(PK), n = (x, y) => 0.6 * flbNoise(x / 60, y / 20, 6211) + 0.4 * flbNoise(x / 22, y / 9, 6213), W = 900, wrap = (x, y) => lerp(n(x, y), n(x - W, y), clamp((x - W * 0.7) / (W * 0.3), 0, 1));
    const A = this.make('stormA', W, 170, (x, y) => this.pick(S, 1 + 5 * (wrap(x, y) - 0.3) + 1.4 * (y / 170), x, y), 0), B = this.make('stormB', W, 170, (x, y) => this.pick(Lt, 7 * (wrap(x, y) - 0.34) + 1.2 * (y / 170), x, y), 0), off = (t * 34) % W, f = this.flash(t);
    q.globalAlpha = k; for (const x of [-off - 40, W - off - 40]) q.drawImage(A, Math.round(x), HZ - 150); if (f > 0.03) { q.globalAlpha = k * f; for (const x of [-off - 40, W - off - 40]) q.drawImage(B, Math.round(x), HZ - 150); }
    // what's in the way: straight sides, very tall, getting wider. It's only there when there's lightning behind it
    if (gap > 0 && f > 0.03) { const w = 8 + 74 * Math.pow(gap, 1.7), h = 60 + 260 * gap, x = 500 - 60 * gap; q.globalAlpha = Math.min(1, f * 1.6); for (let y = 0; y < h; y++) { const u = y / h, ww = w * (1 - 0.34 * u), yy = HZ + 4 - y; if (yy < -24) break; this.px(q, x - ww / 2, yy, ww, 1, '#05060c'); } const top = HZ + 4 - h; if (top > -20) { this.px(q, x - w * 0.42, top, w * 0.84, 3, '#05060c'); this.px(q, x - w * 0.26, top - 12, w * 0.52, 12, '#05060c'); this.px(q, x - w * 0.3, top - 15, w * 0.6, 4, '#05060c'); } }
    q.globalAlpha = k; this.px(q, -40, HZ, AW + 80, 100, '#070a14'); q.globalAlpha = 1;
  },
  rain(q, t, k = 1) { q.fillStyle = '#9cb8d4'; for (let i = 0; i < 150 * k; i++) { const v = 420 + 240 * hash2(i, 1, 6221), x = ((hash2(i, 2, 6221) * 820 - t * v * 0.7) % 820 + 820) % 820 - 80, y = ((hash2(i, 3, 6221) * 440 + t * v) % 440) - 40; q.globalAlpha = 0.16 + 0.2 * hash2(i, 4, 6221); for (let j = 0; j < 6; j++) q.fillRect(Math.round(x + j * 0.7), Math.round(y - j * 2), 1, 2); } q.globalAlpha = 1; },

  // ================================================================ from straight above: what is under them
  // s: seconds since it began. It comes in from the left, goes on and on, stops, and opens
  eye(q, t, s) {
    const D = ['#02060e', '#040a16', '#07111f', '#0b1a2c', '#11263a'].map(PK), cv = this.make('deep', AW, AH, (x, y) => this.pick(D, 1.2 + 2.6 * (0.6 * flbNoise(x / 50, y / 26, 6301) + 0.4 * flbNoise(x / 15, y / 8, 6303) - 0.3), x, y)); this.on(q, cv);
    const cx = 320, cy = 178, glow = smooth(clamp(s / 2.2, 0, 1)), op = smooth(clamp((s - 2.9) / 1.1, 0, 1)), R = 150, bl = s > 6.2 ? Math.max(0, 1 - Math.abs(s - 6.4) / 0.16) : 0, lid = op * (1 - bl), T = 0.5 + 0.5 * Math.sin(t * 0.8);
    // the side of it: as long as the picture, paler along the middle, with folds, old lines and things growing on it. It comes in from the left
    const G = ['#062c30', '#0c4a48', '#157064', '#289c80', '#58ccA0', '#a4f0c4', '#e4ffe4'], front = -160 + 1000 * glow, SD = ['#03141a', '#062a2e', '#0a3e3e', '#105650', '#187064', '#2a907a', '#4cb490'].map(PK);
    const side = this.make('side', AW, AH, (x, y) => { const v = (y - cy) / (150 + 9 * Math.sin(x * 0.011)), w = 1 - v * v; if (w <= 0 || (w < 0.12 && bayer(x, y) > w * 8)) return 0; const fold = Math.pow(0.5 + 0.5 * Math.sin((y - cy) * 0.42 + 2.4 * Math.sin(x * 0.012)), 5) * clamp((y - cy - 40) / 60, 0, 1), sc = flbNoise(x / 34 + 9, y / 3, 6309) > 0.79 ? 1.6 : 0, spot = flbNoise(x / 5, y / 5, 6311) > 0.8 && Math.abs(v) > 0.36 ? 1.8 : 0; return this.pick(SD, 0.3 + 4.2 * Math.pow(w, 1.5) + 2.2 * (flbNoise(x / 46, y / 17, 6313) - 0.5) + 1.2 * (flbNoise(x / 9, y / 5, 6315) - 0.5) - 1.7 * fold + sc + spot, x, y, 1); });
    { const x1 = clamp(front, -20, AW + 20); q.globalAlpha = 0.92 * glow; if (x1 > -20) q.drawImage(side, 0, 0, x1 + 20, AH + 40, -20, -20, x1 + 20, AH + 40); for (let i = 0; i < 11 && x1 < AW + 20; i++) { q.globalAlpha = 0.92 * glow * (1 - (i + 1) / 12); q.drawImage(side, x1 + 20 + i * 7, 0, 7, AH + 40, x1 + i * 7, -20, 7, AH + 40); } q.globalAlpha = 1; }
    // the eye
    if (op > 0.01) {
      const look = 5 * Math.sin(s * 0.9), H = 88 * lid;
      for (let y = -Math.ceil(H); y <= H; y++) { const e = Math.sqrt(Math.max(0, 1 - (y / Math.max(1, H)) ** 2)), w = R * Math.pow(e, 0.72); const Y = cy + y; this.px(q, cx - w, Y, w * 2, 1, '#0c4a48'); }
      for (let y = -Math.ceil(H); y <= H; y += 1) { const lim = R * Math.pow(Math.sqrt(Math.max(0, 1 - (y / Math.max(1, H)) ** 2)), 0.72); for (let x = -Math.ceil(lim); x < lim; x += 2) { const X = x - look, d = Math.hypot(X, y * 1.02), a = Math.atan2(y, X), st = 0.5 + 0.5 * Math.sin(a * 46 + 3 * Math.sin(a * 11)); let c = null; if (d < 26 + 5 * T) c = '#010408'; else if (d < 30 + 5 * T) c = '#063430'; else if (d < 78) c = G[clamp(Math.round(5.6 - (d - 34) / 16 + st * 1.5 + (bayer(x >> 1, y) - 0.5)), 1, 6)]; else if (d < 84) c = '#04201f'; else c = (bayer(x >> 1, y) < 0.5 - (d - 84) / 120) ? '#0e5450' : '#0a3a3a'; q.fillStyle = c; q.fillRect(cx + x, cy + y, 2, 1); } }
      // the light of their lamp, very small, in the middle of it
      this.px(q, cx - 12, cy - 13, 3, 3, '#ffd890'); this.px(q, cx - 11, cy - 12, 1, 1, '#ffffff'); this.px(q, cx - R * 0.99, cy, 2, 1, '#e4ffe4');
      // the lids: a thick dark edge above, a thin light one below
      for (let x = -R - 8; x <= R + 8; x += 1) { const m = clamp(1 - Math.abs(x) / (R + 9), 0, 1), e2 = 16 * Math.pow(m, 0.5); if (Math.abs(x) <= R + 8) for (const [o, a] of [[1, 0.5], [1.9, 0.28]]) { const e0 = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / (R + 9), 2.78)), 0.5) * (H + e2 * o); if (bayer(x, 1) < a * 1.5) { this.px(q, cx + x, cy - e0, 1, 2, '#0a3a38'); this.px(q, cx + x, cy - e0 - 2, 1, 1, '#3a9c82'); this.px(q, cx + x, cy + e0 * 0.94, 1, 2, '#0a3a38'); } } if (Math.abs(x) > R) continue; const e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / R, 2.78)), 0.5) * H; this.px(q, cx + x, cy - e - 3, 1, 4, '#031416'); this.px(q, cx + x, cy - e - 5, 1, 2, '#1c6c60'); this.px(q, cx + x, cy + e, 1, 2, '#0a2c2c'); this.px(q, cx + x, cy + e + 2, 1, 1, '#3cae8c'); }
    }
    // light moving on the top of the water, and the boat, from above
    for (let i = 0; i < 120; i++) { const x = ((hash2(i, 1, 6307) * 700 + t * 7) % 700) - 30, y = hash2(i, 2, 6307) * AH, a = Math.sin(t * 1.4 + i * 1.9); if (a < 0.2) continue; q.globalAlpha = 0.3 * a; this.px(q, x, y, 5 + 12 * hash2(i, 3, 6307), 1, y > cy - 90 && y < cy + 90 ? '#7cdcb8' : '#24485c'); } q.globalAlpha = 1;
    this.above(q, cx + 2 * Math.sin(t * 0.6), cy + 1.5 * Math.sin(t * 0.9), 1, 0, t);
  },
  // the boat from above: x, y its middle, k how big, a which way it points (degrees)
  above(q, x, y, k, a, t) {
    q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(a * D2R); const L = 38 * k, W = 12 * k, W0 = u => W * Math.pow(Math.max(0, u < 0 ? 1 - Math.pow(-u, 6) * 0.35 : 1 - Math.pow(u, 2.6)), 0.8); this.lamp(q, 0, 0, 58 * k, 0.9);
    for (let i = -Math.round(L); i <= L; i++) { const w = W0(i / L); q.fillStyle = '#16304c'; q.fillRect(i, Math.round(-w - 2 * k), 1, Math.round(2 * w + 4 * k)); q.fillStyle = '#a87648'; q.fillRect(i, Math.round(-w - k), 1, Math.round(2 * w + 2 * k)); q.fillStyle = (Math.floor(i / 7) & 1) ? '#c8925c' : '#b88050'; q.fillRect(i, Math.round(-w), 1, Math.round(2 * w)); } q.fillStyle = '#7c4c30'; for (let j = -2; j <= 2; j++) q.fillRect(Math.round(-L * 0.8), Math.round(j * 4.4 * k), Math.round(L * 1.5), 1);
    q.fillStyle = '#e8dcc0'; q.fillRect(Math.round(-24 * k), Math.round(-2 * k), Math.round(26 * k), Math.max(1, Math.round(4 * k))); q.fillStyle = '#8c5c38'; q.fillRect(Math.round(-26 * k), 0, Math.round(32 * k), 1); q.fillStyle = '#5c3c28'; q.fillRect(Math.round(2 * k), Math.round(-2 * k), Math.max(1, Math.round(4 * k)), Math.max(1, Math.round(4 * k)));
    // their heads: white, red, black, dark green, purple, gold, pale violet
    [['#eef2f8', 14, -5], ['#c8a8f0', 20, 3], ['#c86c54', 9, 6], ['#302840', -10, -7], ['#4c3424', 25, -2], ['#5c4478', -4, 7], ['#f4c848', -18, 6]].forEach(([c, hx, hy]) => { q.fillStyle = '#1c1420'; q.fillRect(Math.round(hx * k - 1.5), Math.round(hy * k - 1), 4, 4); q.fillStyle = c; q.fillRect(Math.round(hx * k - 1.5), Math.round(hy * k - 1.5), 3, 3); });
    q.fillStyle = '#ffe8b0'; q.fillRect(-2, -2, 4, 4); q.fillStyle = '#ffffff'; q.fillRect(-1, -1, 2, 2); q.restore();
  },

  // ================================================================ a thousand lamps
  // k 0: a line of light on the edge of the sea; k 1: they're in the middle of it. The same boats every time, in a real place, so they pass each other properly
  town() {
    if (this.T) return this.T; const L = []; for (let i = 0; i < 620; i++) { const a = hash2(i, 1, 6401) * TAU, r = Math.pow(hash2(i, 2, 6401), 0.6); L.push({ x: Math.cos(a) * r * 2700, z: 1400 + Math.sin(a) * r * 1350, c: Math.floor(hash2(i, 3, 6401) * 6), h: 0.7 + 0.7 * hash2(i, 4, 6401), s: hash2(i, 5, 6401), i, l: ['#ffd070', '#ffb050', '#ffe4a0', '#ff8c50', '#f0ffd0'][Math.floor(hash2(i, 6, 6401) * 5)] }); } L.sort((a, b) => b.z - a.z); return (this.T = L);
  },
  SAIL: [['#b04030', '#e0684c', '#6c2424'], ['#c08430', '#f0b850', '#7c4c1c'], ['#3c5c98', '#6490cc', '#24345c'], ['#d0c0a0', '#f8ecd0', '#8c7c68'], ['#a8583c', '#d88858', '#643028'], ['#4c7c6c', '#7cb494', '#2c4c48']],
  city(q, t, k, o = {}) {
    const hz = o.hz || this.HZ, e = Math.pow(clamp(k, 0, 1), 0.62), D = 15000 * Math.pow(0.012, e), f = 640, up = 40 + 26 * e, B = o.clip || AH + 20;
    // their light on the sky above them
    { const w = 2700 * f / (D + 1400), H = 16 + 50 * e; for (let j = 0; j < H; j++) { q.globalAlpha = 0.24 * Math.pow(1 - j / H, 1.6); q.fillStyle = j < H * 0.3 ? '#ffa860' : '#b0587c'; const ww = Math.min(AW, w * (1 + 0.25 * j / H)) * Math.sqrt(1 - 0.4 * j / H); q.fillRect(Math.round(320 - ww), hz - j, Math.round(ww * 2), 1); } q.globalAlpha = 1; }
    for (const b of this.town()) {
      const d = D + b.z; if (d < 60) continue; const s = f / d, x = 320 + b.x * s, y = hz + up * s * 1.9; if (x < -80 || x > AW + 80) continue; const bob = Math.sin(t * (0.8 + 0.5 * b.s) + b.i) * Math.min(2, s * 3), fl = 0.8 + 0.2 * Math.sin(t * (5 + 4 * b.s) + b.i * 3);
      if (s < 0.1) { q.globalAlpha = fl * clamp(0.35 + s * 7, 0, 1); this.px(q, x, y - 1 - 14 * s, 1, 1, b.l); if (y + 2 < B) { q.globalAlpha *= 0.5; this.px(q, x, y + 1, 1, 1 + 12 * s, b.l); } continue; }
      const w = 62 * s * b.h, H = 92 * s * b.h, C = this.SAIL[b.c], Y = y + bob; if (y - H > B) continue;
      q.globalAlpha = 0.9; for (let j = 0; j < 4 + 26 * s; j += 2) if (Y + j < B && Math.sin(j * 1.3 - t * 3 + b.i) > -0.4) { q.globalAlpha = 0.5 * (1 - j / (5 + 26 * s)); this.px(q, x - 1 + 1.4 * Math.sin(j + t * 2 + b.i), Y + j, 2 + 3 * s, 1, b.l); } q.globalAlpha = 1;
      const hh = Math.max(2, 13 * s * b.h); for (let j = 0; j < hh; j++) { const u = j / hh, ww = w * (0.5 - 0.13 * u); this.px(q, x - ww, Y - hh + j, ww * 2, 1, j < 1 ? '#c88c54' : u < 0.55 ? C[2] : '#17162a'); }
      const mx = x - w * 0.05, top = Y - H; this.px(q, mx, top, Math.max(1, s * 2), H - hh, '#4a3428'); for (let j = 0; j < H * 0.78; j++) { const u = j / (H * 0.78), ww = w * 0.46 * u; const yy = top + 2 + j; if (yy > B) break; const v = u + (bayer(b.i & 3, j) - 0.5) * 0.3; this.px(q, mx - ww, yy, ww, 1, v > 0.84 ? C[1] : v > 0.52 ? C[0] : C[2]); if (s > 0.2) { this.px(q, mx + 1, yy, ww * 0.6, 1, v > 0.7 ? C[0] : C[2]); if (s > 0.3 && Math.floor(u * 9) % 3 === 2 && (u * 9) % 1 < 0.2) this.px(q, mx - ww, yy, ww * 1.6, 1, '#1c1a2c'); } } if (s < 0.3) { q.globalAlpha = 0.62 * (1 - s / 0.3); for (let j = 0; j < H * 0.8; j++) { const ww = w * 0.46 * j / (H * 0.78); this.px(q, mx - ww, top + 2 + j, ww * 1.6 + 1, 1, '#141a34'); } q.globalAlpha = 1; }
      const lx = x + w * 0.24, ly = Y - hh - 6 * s; if (s > 0.16) this.lamp(q, lx, ly, 6 + 26 * s, fl); this.px(q, lx - s, ly - s, 1 + 3 * s, 1 + 4 * s, b.l); if (s > 0.35) this.px(q, lx, ly, 1 + s, 1 + s, '#ffffff');
    }
    q.globalAlpha = 1;
  },

  // ================================================================ the same town, from above, coming undone
  // s: seconds since the last rope was cut
  // the town going home, from the water: every boat its own way out past them, lamps up. s: how long it has been going
  leaving(q, t, s) {
    this.calm(q, t, { sway: 0.6 }); const HZ = this.HZ, L = [];
    for (let i = 0; i < 46; i++) { const H = j => hash2(i, j, 6521), d = 0.05 + 0.95 * Math.pow(H(1), 1.6), side = i % 2 ? 1 : -1; L.push({ i, d, side, x: 320 + side * (24 + 330 * H(2) + s * (8 + 34 * d) * (0.5 + H(3))), y: HZ + 2 + 150 * d * d * 0.62, c: this.SAIL[i % 6], z: 0.16 + 1.15 * d }); }
    L.sort((a, b) => a.y - b.y); let done = false;
    for (const b of L) {
      if (!done && b.y > 214) { done = true; this.mini(q, 320, 214, 66, t); } const up = 0.5 + 0.5 * Math.sin(t * 1.2 + b.i), w = 34 * b.z, h = 52 * b.z, Y = b.y + up * 1.4 * b.z, X = b.x; if (X < -50 || X > AW + 50) continue; const [c0, c1, c2] = b.c, r = Math.max(1, b.z);
      for (let j = 0; j < h * 0.55; j += r) { const v = Math.sin(t * 3 + j * 0.4 + b.i) * 1.5 * b.z, k = 1 - j / (h * 0.55); q.globalAlpha = 0.34 * k; this.px(q, X - w * 0.42 * k + v, Y + 2 + j, w * 0.84 * k, r, j % (3 * r) < r ? c1 : c2); } q.globalAlpha = 1;
      for (let j = 0; j < 8 * b.z; j++) this.px(q, X - w / 2 + j * 0.8, Y - 8 * b.z + j, w - j * 1.6, 1, j < 1.5 * b.z ? '#e8b880' : j < 4 * b.z ? '#8c5434' : '#4c2c28'); this.px(q, X - r / 2, Y - h, r, h - 7 * b.z, '#4c2c28');
      for (let j = 0; j < h * 0.74; j++) { const ww = j * 0.44 * (1 + 0.06 * Math.sin(t * 1.7 + b.i)); this.px(q, X - r / 2 - b.side * (b.side > 0 ? ww : 0) + (b.side > 0 ? 0 : r), Y - h + 1 + j, ww, 1, j % Math.max(3, Math.round(7 * b.z)) < 1 ? c2 : c0); this.px(q, b.side > 0 ? X - r / 2 - ww * 0.35 : X + r, Y - h + 1 + j, ww * 0.35, 1, c1); this.px(q, b.side > 0 ? X + r / 2 : X - r / 2 - ww * 0.5, Y - h + 4 + j, ww * 0.5, 1, c2); }
      const ly = Y - 11 * b.z, lx = X + b.side * w * 0.36; this.lamp(q, lx, ly, 6 + 15 * b.z, 0.9); this.px(q, lx - r, ly - r, r * 2, r * 2, '#fff4cc'); for (let j = 2; j < 16 * b.z; j += 2) { q.globalAlpha = 0.6 * (1 - j / (16 * b.z)); this.px(q, lx - 2 * b.z + Math.sin(t * 4 + j) * b.z, Y + 1 + j, 4 * b.z, 1, '#ffc870'); } q.globalAlpha = 1;
    }
    if (!done) this.mini(q, 320, 214, 66, t);
  },
  undone(q, t, s) {
    const D = ['#02040a', '#040812', '#070e1c', '#0b1628'].map(PK), cv = this.make('black', AW, AH, (x, y) => this.pick(D, 0.8 + 2.4 * (0.6 * flbNoise(x / 44, y / 24, 6501) + 0.4 * flbNoise(x / 13, y / 7, 6503) - 0.28), x, y)); this.on(q, cv);
    for (let i = 0; i < 160; i++) { const a = Math.sin(t * (0.5 + hash2(i, 3, 6505)) + i); if (a < 0.3) continue; q.globalAlpha = 0.6 * a; this.px(q, hash2(i, 1, 6505) * AW, hash2(i, 2, 6505) * AH, 1 + (i % 3), 1, '#3c5a84'); } q.globalAlpha = 1;
    const N = 340, GA = 2.39996, cx = 320, cy = 168, P = [], go = Math.max(0, s), zoom = 1 - 0.3 * smooth(clamp(go / 7, 0, 1));
    for (let i = 0; i < N; i++) { const a = i * GA, r = 8.6 * Math.sqrt(i + 1.4), at = 0.25 + r / 160 * 1.5, u = Math.max(0, go - at), pet = 0.5 + 0.5 * Math.cos(a * 7 + 0.4), out = r * (0.16 + 1.5 * Math.pow(pet, 1.6)) * 0.34 * Math.pow(u, 1.3) + 3 * u + 0.5 * u * u * u, turn = 0.16 * (1 - Math.exp(-u * 0.7)) + 0.02 * u, A = a + turn, RR = (r + out) * zoom; P.push({ x: cx + Math.cos(A) * RR, y: cy + Math.sin(A) * RR * 0.86, a: A, u, at, i, pet, r }); }
    // the ropes: each goes in its own moment, from the middle out, and jumps as it does
    for (const [step, col] of [[8, '#8c7048'], [13, '#6c5840']]) for (let i = 0; i + step < N; i++) { const a = P[i], b = P[i + step], v = go - a.at; if (v > 0.3) continue; q.globalAlpha = v > 0 ? 1 - v / 0.3 : 0.75; const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.4)); for (let j = 1; j < n; j++) { const k = j / n, w = v > 0 ? 3 * Math.sin(k * 9 + i) * (v / 0.3) : 0; this.px(q, lerp(a.x, b.x, k), lerp(a.y, b.y, k) + w, 1, 1, v > 0 ? '#ffe8b0' : col); } } q.globalAlpha = 1;
    for (const b of P) { if (b.u > 0.05) { const L = Math.min(34, 6 + 10 * b.u); for (let j = 3; j < L; j += 2) { q.globalAlpha = 0.5 * (1 - j / L); this.px(q, b.x - Math.cos(b.a) * j * 0.9, b.y - Math.sin(b.a) * j * 0.8, 1, 1, '#7ca0c4'); } } }
    q.globalAlpha = 1;
    for (const b of P) { if (b.x < -20 || b.x > AW + 20 || b.y < -20 || b.y > AH + 20) continue; const C = this.SAIL[b.i % 6], face = lerp(b.a + 1.57 * (b.i % 2 ? 1 : 0), b.a, clamp(b.u * 1.4, 0, 1)), c = Math.cos(face), sn = Math.sin(face), l = 3.6 + (b.i % 3); for (let j = -l; j <= l; j += 0.8) { const w = (1 - Math.pow(Math.abs(j) / l, 2.2)) * 1.7 + 0.5; for (let v = -w; v <= w; v += 0.9) this.px(q, b.x + c * j - sn * v, b.y + sn * j + c * v, 1, 1, Math.abs(v) > w - 0.9 ? '#3c2c2c' : '#a47448'); } for (let j = -2; j <= 1.4; j += 0.8) { this.px(q, b.x + c * j - sn * 0.6, b.y + sn * j + c * 0.6, 1, 2, C[0]); } this.px(q, b.x + c * 0.4, b.y + sn * 0.4, 1, 1, C[1]); }
    for (const b of P) { if (b.x < -20 || b.x > AW + 20 || b.y < -20 || b.y > AH + 20) continue; const f = 0.85 + 0.15 * Math.sin(t * 7 + b.i * 2), up = clamp(b.u * 2, 0, 1); this.lamp(q, b.x + 1, b.y - 1, 8 + 5 * up, 0.7 * f, ['#ff8c30', '#ffb050', '#ffe4a0']); this.px(q, b.x + 1, b.y - 1, 1 + (b.i % 3 === 0 ? 1 : 0), 1, '#fff4cc'); }
    // theirs, out of the middle, going its own way: up
    if (go > 0) { const u = Math.max(0, go - 0.5), y = cy - 12 * u - 9 * u * u; if (y > -60) { for (let j = 0; j < 60; j += 2) { q.globalAlpha = 0.6 * (1 - j / 60) * Math.min(1, u); this.px(q, cx - j * 0.24, y + 12 + j, 1, 2, '#a8c8e0'); this.px(q, cx + j * 0.24, y + 12 + j, 1, 2, '#a8c8e0'); } q.globalAlpha = 1; this.above(q, cx, y, 0.42, -90, t); } } else this.above(q, cx, cy, 0.42, -90, t);
  },

  // ================================================================ the light goes round, once
  // a strip of sea all the way round the tower, 2600 wide, painted twice: as it is, and in the light
  PAN: 2600, SEEN: { boats: 330, raft: 760, adm: 1130, whale: 1470, far: 1800, beach: 2230 },
  seas() {
    const W = 1300, HZ = 130, SK = ['#02030a', '#040614', '#060a1c', '#0a1026', '#101a36', '#182848'].map(PK), DK = ['#02040a', '#050912', '#09101e', '#0e192c', '#15263e'].map(PK), LT = ['#0e2c40', '#174a60', '#2a7488', '#50a4ac', '#90d4cc', '#d8f8ec', '#ffffff'].map(PK), LS = ['#1c2c4c', '#30486c', '#50708c', '#80a4ac', '#b4d0c8'].map(PK), nz = (x, y, w, h, s) => lerp(flbNoise(x / w, y / h, s), flbNoise((x - W) / w, y / h, s), clamp((x - W * 0.78) / (W * 0.22), 0, 1));
    const wave = (x, y) => { const d = (y - HZ) / (AH - HZ); return 0.62 * nz(x, y, 10 + 70 * d, 1.3 + 7 * d, 6601) + 0.38 * nz(x, y, 5 + 26 * d, 1 + 3.4 * d, 6603); }, crest = (x, y) => { const d = (y - HZ) / (AH - HZ), v = nz(x, y, 26 + 120 * d, 1.6 + 5 * d, 6605); return Math.abs(v - 0.5) < 0.018 + 0.01 * d ? 1 : 0; };
    const A = this.make('seaD', W, AH, (x, y) => { if (y < HZ) { const h = hash2(x, y, 6607); if (h < 0.0036 && y < HZ - 6) return PK(h < 0.0008 ? '#dce8ff' : h < 0.002 ? '#8ca4cc' : '#54688c'); return this.pick(SK, 0.6 + 3.8 * Math.pow(clamp((y + 20) / (HZ + 20), 0, 1), 2) + (nz(x, y, 70, 24, 6609) - 0.5) * 1.6, x, y); } return this.pick(DK, 2.8 - 2.2 * Math.pow((y - HZ) / (AH - HZ), 0.5) + 2.6 * (wave(x, y) - 0.5) + crest(x, y), x, y); }, 0);
    const B = this.make('seaL', W, AH, (x, y) => { if (y < HZ) return this.pick(LS, 0.4 + 3.4 * Math.pow(clamp((y + 20) / (HZ + 20), 0, 1), 3) + (nz(x, y, 70, 24, 6609) - 0.5) * 1.4, x, y); const d = (y - HZ) / (AH - HZ); return this.pick(LT, 3.6 - 2.2 * Math.pow(d, 0.7) + 4.6 * (wave(x, y) - 0.5) + 2.4 * crest(x, y), x, y); }, 0);
    return { A, B, W, HZ };
  },
  // s: seconds since the push; u: where round it has got to. The light starts slowly, runs, and slows down over the beach
  turnAt(s) { const T = 13, k = clamp(s / T, 0, 1); return k < 0.16 ? 0.5 * k * k / 0.16 : k < 0.6 ? 0.08 + (k - 0.16) * 1.42 : 0.7048 + 0.2952 * (1 - Math.pow(1 - (k - 0.6) / 0.4, 2.1)); },
  sweep(q, t, s) {
    const S = this.seas(), HZ = S.HZ, u = this.turnAt(s), at = 60 + (this.SEEN.beach - 60) * u, cam = at - 320, on = clamp(s / 0.5, 0, 1), W = S.W, off = ((cam % W) + W) % W, lay = (g, cv) => { for (const x of [-off, W - off]) if (x < AW + 20 && x + W > -20) g.drawImage(cv, Math.round(x), 0); };
    q.fillStyle = '#02030a'; q.fillRect(-20, -20, AW + 40, AH + 40); lay(q, S.A); q.drawImage(S.A, 0, 0, W, 1, -20, -20, AW + 40, 20);
    // the bar of light: from behind us, out over the water to the edge of the sea. Its sides are broken up, not ruled
    const mk = k => { const c = this[k] = this[k] || document.createElement('canvas'); if (c.width !== AW) { c.width = AW; c.height = AH; } return c; }, L = mk('lit'), Mk = mk('mask'), fresh = !this.masked; this.masked = true; const g = Mk.getContext('2d'); g.fillStyle = '#ffffff';
    const half = y => y >= HZ ? 74 + 236 * Math.pow((y - HZ) / (AH - HZ), 0.8) : 74 + (HZ - y) * 0.16, B4 = y => (y >= HZ ? 1 : Math.pow(clamp((y - 8) / (HZ - 8), 0, 1), 1.6));
    if (fresh) for (let y = 0; y < AH; y++) { const w = half(y), e = 5 + 0.08 * w; if (y >= HZ) { g.fillRect(Math.round(320 - w), y, Math.round(2 * w), 1); for (let j = 0; j < e * 2; j++) { const a = 1 - j / (e * 2); if (bayer(j, y) < a) { g.fillRect(Math.round(320 - w - j), y, 1, 1); g.fillRect(Math.round(320 + w + j), y, 1, 1); } } } else { const k = B4(y); for (let x = Math.round(320 - w - e); x < 320 + w + e; x++) { const a = k * clamp((w + e - Math.abs(x - 320)) / e, 0, 1); if (bayer(x, y) < a) g.fillRect(x, y, 1, 1); } } }
    { const l = L.getContext('2d'); l.globalCompositeOperation = 'source-over'; lay(l, S.B); l.globalCompositeOperation = 'destination-in'; l.drawImage(Mk, 0, 0); } q.globalAlpha = on; q.drawImage(L, 0, 0); q.globalAlpha = 1;
    this.out(q, t, s, cam, at, HZ, on);
    // the brightest part, close to; it breathes with the turning
    for (let y = HZ; y < AH; y += 2) { const d = (y - HZ) / (AH - HZ), w = 22 + 74 * d; q.globalAlpha = on * (0.1 + 0.12 * (1 - d)); q.fillStyle = '#fffbe4'; const j = 6 * Math.sin(y * 0.8 - t * 4) * d; q.fillRect(Math.round(320 - w + j), y, Math.round(2 * w), 1); } q.globalAlpha = 1;
  },
  // who's out there. Each lifts its own lamp as the light goes over
  out(q, t, s, cam, at, HZ, on) {
    const X = x => Math.round(x - cam), K = x => on * clamp(1.35 - Math.abs(x - at) / 210, 0, 1), px = (...a) => this.px(q, ...a), boat = (x, y, z, c, i) => { const w = 30 * z, h = 46 * z, sx = X(x), k = K(x), C = this.SAIL[c], b = Math.sin(t * 1.1 + i) * z; if (sx < -60 || sx > AW + 60) return; const Y = y + b; for (let j = 0; j < 7 * z; j++) px(sx - w / 2 + j * 0.7 * z, Y - 7 * z + j, w - j * 1.4 * z, 1, k > 0.5 ? (j < 2 ? '#f0d0a0' : '#a8704c') : '#1c2034'); px(sx - 1, Y - h, Math.max(1, z), h - 6 * z, k > 0.5 ? '#c89868' : '#1c2034'); for (let j = 0; j < h * 0.7; j++) { const ww = j * 0.42; px(sx - 1 - ww, Y - h + 2 + j, ww, 1, k > 0.5 ? C[1] : k > 0.15 ? C[2] : '#171a2c'); if (z > 0.8) px(sx + z, Y - h + 2 + j, ww * 0.5, 1, k > 0.5 ? C[0] : '#141728'); } const up = smooth(clamp(k * 1.6 - 0.5, 0, 1)), ly = Y - 9 * z - 9 * z * up; this.lamp(q, sx + w * 0.34, ly, 5 + 9 * z * (0.6 + up), 0.8); px(sx + w * 0.34 - 1, ly - 1, 1 + z, 1 + z * 1.4, '#fff0b8'); if (up > 0.1) px(sx + w * 0.34, ly + 1, 1, Y - 7 * z - ly, '#5c4840'); for (let j = 1; j < 10 * z; j += 2) { q.globalAlpha = 0.5 * (1 - j / 10 / z); px(sx + w * 0.34 - 1 + Math.sin(j + t * 3), Y + j, 2, 1, '#ffd890'); } q.globalAlpha = 1; };
    const N = this.SEEN;
    for (let i = 0; i < 9; i++) boat(N.boats - 150 + i * 42 + 16 * hash2(i, 1, 6611), HZ + 12 + 90 * Math.pow(hash2(i, 2, 6611), 1.4), 0.5 + 1.0 * Math.pow(hash2(i, 2, 6611), 1.4), i % 6, i);
    // the Raft, still coming apart
    { const L = this.C.raftL = this.C.raftL || Array.from({ length: 74 }, (_, i) => [N.raft - 190 + 380 * hash2(i, 1, 6613), HZ + 5 + 74 * Math.pow(hash2(i, 2, 6613), 1.7), i]).sort((a, b) => a[1] - b[1]); for (const [x, y, i] of L) boat(x, y, 0.36 + (y - HZ) / 80, i % 6, i); }
    // two warships, side by side, very straight
    for (const [dx, hull, trim, flag] of [[-58, ['#c03828', '#701c1c'], '#ffd070', '#ff6048'], [58, ['#2c58b8', '#182c68'], '#fff0c0', '#6ca4ff']]) { const x = X(N.adm + dx), k = K(N.adm + dx); if (x < -90 || x > AW + 90) continue; const Y = HZ + 58 + Math.sin(t * 0.7 + dx) * 1.2, li = k > 0.4; for (let j = 0; j < 26; j++) px(x - 46 + j * 0.5, Y - 26 + j, 92 - j, 1, li ? (j < 3 ? trim : j % 9 < 2 ? hull[1] : hull[0]) : '#141828'); for (let i = 0; i < 7; i++) px(x - 36 + i * 11, Y - 16, 4, 4, li ? '#ffe0a0' : '#5c4030'); for (const m of [-26, 2, 28]) { px(x + m, Y - 92 + Math.abs(m) * 0.4, 2, 68, li ? '#b88858' : '#141828'); for (const [yy, ww] of [[-84, 9], [-66, 12], [-46, 14]]) for (let j = 0; j < 14; j++) px(x + m - ww + 1 + Math.sin(j * 0.22) * 2, Y + yy + Math.abs(m) * 0.4 + j, ww * 2, 1, li ? (j < 2 ? '#fff8e4' : j > 11 ? '#b8a88c' : '#ece0c4') : '#1a1f34'); } px(x + 3, Y - 99, 13 + 2 * Math.sin(t * 5), 7, li ? flag : '#1c2034'); this.lamp(q, x - 44, Y - 34 - 6 * k, 14, 0.9); px(x - 45, Y - 36 - 6 * k, 3, 4, '#fff0b8'); }
    // the Whaler, standing on his door; and the whale next to him, for once
    { const x = X(N.whale), k = K(N.whale), li = k > 0.4; if (x > -190 && x < AW + 190) { const Y = HZ + 64, br = Math.sin(t * 0.9) * 1.5; for (let i = -84; i <= 62; i++) { const v = (i + 84) / 146, h = 34 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.8) + br; for (let j = 0; j < h; j++) px(x + i, Y - j, 1, 1, li ? (j > h - 2 ? '#e4fcf4' : j > h * 0.62 ? '#7cacbc' : (hash2(i >> 2, j >> 1, 6615) < 0.12 ? '#8cbcc4' : '#3c6c84')) : (j > h - 1.5 ? '#20304c' : '#0c1424')); } for (let i = 0; i < 5; i++) px(x - 62 + i, Y - 13, 1, 3, li ? '#04141c' : '#0c1424'); px(x - 61, Y - 13, 1, 1, '#d8ffe8'); // its tail, up
          for (const d of [-1, 1]) for (let j = 0; j < 22; j++) { const w = 6 * Math.sin(Math.PI * Math.min(1, j / 22 + 0.12)); px(x + 78 + d * j, Y - 40 - 12 * Math.sin(j / 22 * 1.9) + br, 1, w, li ? '#5c92a4' : '#101a2c'); } for (let j = 0; j < 40; j++) px(x + 60 + j * 0.45, Y - j + br, 9 - j * 0.12, 1, li ? '#4c8096' : '#0e1626');
          const dx = x - 116, dy = Y + 6 + Math.sin(t * 1.4) * 1.4; for (let j = 0; j < 5; j++) px(dx - 20, dy + j, 40, 1, li ? (j < 1 ? '#f0cc94' : '#9c6840') : '#1a1a28'); px(dx - 4, dy - 22, 9, 15, li ? '#d8a040' : '#1a1a28'); px(dx - 3, dy - 8, 3, 8, li ? '#4c5c74' : '#141828'); px(dx + 2, dy - 8, 3, 8, li ? '#4c5c74' : '#141828'); px(dx - 3, dy - 30, 7, 8, li ? '#e8b088' : '#1a1a28'); px(dx - 4, dy - 26, 9, 6, li ? '#f0f0e8' : '#1a1f30'); px(dx - 7, dy - 33, 15, 3, li ? '#c8a860' : '#1a1a28'); const up = 10 * smooth(clamp(k * 1.6 - 0.5, 0, 1)); px(dx + 9, dy - 40, 1, 40, li ? '#d8c090' : '#1a1a28'); this.lamp(q, dx - 10, dy - 20 - up, 14, 0.9); px(dx - 11, dy - 22 - up, 3, 4, '#fff0b8'); for (let j = 0; j < 9; j++) px(dx - 10 + j * 0.8, dy - 18 - up + j * 0.6, 1, 1, li ? '#d8a040' : '#1a1a28'); } }
    // past all of them there's nothing for a long time. Then a line of white, and hills
    { const x = X(N.beach); for (let i = -330; i <= 330; i++) { const sx = x + i; if (sx < -20 || sx > AW + 20) continue; const k = on * clamp(1.5 - Math.abs(i) / 190, 0, 1), e = Math.pow(clamp(1 - Math.abs(i) / 330, 0, 1), 0.6), h = 4 + e * (13 + 9 * flbNoise(i / 40 + 20, 2, 6617) + 4 * flbNoise(i / 11 + 20, 3, 6619)); const far = smooth(clamp((k - 0.1) * 1.4, 0, 1)); q.globalAlpha = 0.25 + 0.75 * far; for (let j = 0; j < h; j++) px(sx, HZ - 1 - j, 1, 1, far > 0.3 ? (j > h - 2 ? '#dcecc8' : bayer(sx, j) < 0.4 + j / h * 0.4 ? '#7c9c8c' : '#547c7c') : '#0a1220'); if (e > 0.1) { px(sx, HZ, 1, 2, far > 0.3 ? '#fff4d8' : '#141c2c'); if (far > 0.3) { px(sx, HZ + 2 + Math.round(Math.sin(i * 0.12 + t * 1.6)), 1, 1, '#ffffff'); if (hash2(i >> 1, Math.floor(t * 3), 6621) < 0.4) px(sx, HZ + 4, 1, 1, '#e4fcf4'); } } } q.globalAlpha = 1;
      // and between them and it, somebody rowing
      const rx = X(N.beach) - 34 - Math.max(0, s - 12) * 1.6, ry = HZ + 17, st = Math.sin(t * 2.4), k = K(N.beach); if (k > 0.05 || s > 11) { this.lamp(q, rx + 7, ry - 6, 15, 1, ['#8cc8ff', '#ffd890', '#ffffff']); for (let j = 0; j < 4; j++) px(rx - 10 + j, ry - 3 + j, 20 - j * 2, 1, j ? '#8c6844' : '#f0d8a8'); px(rx - 2 - st, ry - 9, 4, 6, '#343c5c'); px(rx - 1.6 - st, ry - 12, 3, 3, '#f0f0f4'); for (let j = 0; j < 10; j++) px(rx - 1 - j * 0.9 * st - 2, ry - 4 + j * 0.62, 1, 1, '#d8c090'); px(rx + 6, ry - 8, 2, 4, '#ffffff'); px(rx + 6, ry - 4, 1, 2, '#6c5c50'); for (let j = 1; j < 13; j += 2) { q.globalAlpha = 0.6 * (1 - j / 13); px(rx + 6 + Math.sin(j * 1.3 + t * 3), ry + 2 + j, 2, 1, '#ffe8b0'); } q.globalAlpha = 1; } }
  },
};
A5V.warm = function (L) { for (const f of L) try { f(); } catch (e) { console.warn('a5v', e); } };

// ================================================================ the whale's nose, coming up under them. (x, y): the top of it; k 0..1 how far out of the water; w how wide
A5V.nose = function (q, x, y, HZ, t, o = {}) {
  const W = 330, H = 210, R = ['#040c18', '#081828', '#0e283c', '#164056', '#205c70', '#34808c', '#5cacac', '#a4dcd0'].map(PK), M = 0;
  const cv = this.make('nose', W, H, (i, j) => {
    const X = (i - 150) / 150, top = i < 150 ? 4 + 150 * Math.pow(Math.abs(X), 2.7) : 4 + 86 * Math.pow((i - 150) / 180, 1.7); if (j < top + 1.6 * (flbNoise(i / 9, 3, 6701) - 0.5)) return 0; const d = j - top, jaw = 74 + 0.16 * (i - 60) + 12 * Math.sin(i * 0.013), g = d > 118 && i > 40 ? Math.pow(0.5 + 0.5 * Math.sin(j * 0.5 - i * 0.03), 4) * 2 : 0;
    let v = 5.2 - 3.6 * Math.pow(clamp(d / 170, 0, 1), 0.6) + 1.7 * (flbNoise(i / 30, j / 16, 6703) - 0.5) + 1.2 * (flbNoise(i / 7, j / 5, 6705) - 0.5) - g; if (d < 2.5) v += 2.4; if (Math.abs(j - jaw) < 2 && i > 34) v = 0; if (Math.abs(j - jaw - 3) < 1.4 && i > 34) v += 1.6; if (flbNoise(i / 4, j / 4, 6707) > 0.84 && d < 60) v += 2.6; const scar = Math.abs((i - 90) * 0.5 - (j - 40)) < 1.2 && i > 80 && i < 128; if (scar) v += 2.4; return this.pick(R, v, i, j);
  }, M);
  q.save(); q.beginPath(); q.rect(-40, -40, AW + 80, HZ + 40); q.clip(); q.drawImage(cv, Math.round(x - 150), Math.round(y));
  // its eye, and the light in it
  const ex = Math.round(x + 74), ey = Math.round(y + 34), op = o.shut ? 1 : 6; this.lamp(q, ex, ey, 26, 0.9, ['#30a080', '#58cca0', '#c8ffe0']); for (let j = -op; j <= op; j++) { const w = 9 * Math.sqrt(Math.max(0, 1 - (j / (op + 0.6)) ** 2)); this.px(q, ex - w, ey + j, w * 2, 1, '#58cca0'); } if (!o.shut) { this.px(q, ex - 4, ey - 4, 6, 9, '#04201f'); this.px(q, ex - 3, ey - 3, 2, 2, '#ffffff'); } this.px(q, ex - 11, ey - op - 2, 22, 1, '#a4dcd0');
  // water still running off it
  for (let i = 0; i < 46; i++) { const u = (t * (0.9 + hash2(i, 1, 6711)) + hash2(i, 2, 6711)) % 1, X = x - 128 + 290 * hash2(i, 3, 6711), y0 = y + 6 + 150 * Math.pow(Math.abs((X - x) / 150), 2.7); q.globalAlpha = 0.8 * (1 - u) * (o.wet == null ? 1 : o.wet); this.px(q, X, y0 + 120 * u * u, 1, 5 + 6 * u, i % 3 ? '#a4dcd0' : '#ffffff'); } q.globalAlpha = 1; q.restore();
  // and the sea round it, pushed up white
  for (let i = -160; i < 190; i += 2) { const n = Math.sin(i * 0.2 + t * 3) + Math.sin(i * 0.071 - t * 2); if (x + i < -20 || n < -0.8) continue; this.px(q, x + i, HZ - 1 + n, 3, 2, n > 0.7 ? '#ffffff' : '#a4dcd0'); if (n > 0.4) this.px(q, x + i, HZ + 4 + n * 2, 4, 1, '#5c9cb0'); }
};
// a man on a door, small. li: how lit he is; s how big
A5V.door = function (q, x, y, t, o = {}) {
  const px = (a, b, w, h, c) => this.px(q, x + a, y + b, w, h, c); for (let j = 0; j < 5; j++) px(-20, j, 40, 1, j < 1 ? '#f0cc94' : j < 4 ? '#9c6840' : '#5c3828'); px(-8, 1, 6, 2, '#6c4428'); px(4, 1, 6, 2, '#6c4428'); px(14, 1, 2, 1, '#ffe08c');
  const row = o.row ? Math.sin(t * 7) : 0; px(-3, -8, 3, 8, '#4c5c74'); px(2, -8, 3, 8, '#38445c'); px(-4 + row, -22, 9, 15, '#d8a040'); px(-4 + row, -22, 3, 15, '#f4cc68'); px(-3 + row * 1.6, -30, 7, 8, '#e8b088'); px(-4 + row * 1.6, -26, 9, 6, '#f0f0e8'); px(-7 + row * 1.6, -33, 15, 3, '#c8a860'); px(-4 + row * 1.6, -36, 9, 3, '#e8cc84');
  if (o.row) { for (let j = 0; j < 22; j++) px(6 + row * 3 + j * 0.3 * (1 + row), -16 + j, 1, 1, '#d8c090'); } else { for (let j = 0; j < 40; j++) px(9, -40 + j, 1, 1, '#d8c090'); px(8, -46, 3, 7, '#dce8f4'); }
  this.lamp(q, x - 12, y - 14, 16, 0.9); px(-13, -16, 3, 4, '#fff0b8'); for (let j = 0; j < 9; j += 2) px(-16 + Math.sin(j + t * 3) * 2, 6 + j, 6, 1, '#ffd890');
};

// ================================================================ THE DRAWING: all of them, in charcoal on brown paper. Kept once it's drawn (Bank.story.a5Draw is who was in it)
// kinds: who's here, from the left. Made from their own sprites, so it's them: their shapes rubbed in with the side of the stick, then the dark lines on top
A5V.drawing = function (kinds) {
  const id = 'draw' + kinds.join(); if (this.C[id]) return this.C[id]; const W = 192, H = 122, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const q = tmp.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false;
  const X0 = { rival: [100, 1], duelist: [103, 1], mage: [110, 1], hero: [106, 1], sister: [112, -1], archer: [104, -1], healer: [100, -1] }, row = ['rival', 'duelist', 'mage', 'hero', 'sister', 'archer', 'healer'].filter(k => kinds.includes(k)), gap = 23, at = {}; row.forEach((k, i) => { at[k] = [Math.round(W / 2 + (i - (row.length - 1) / 2) * gap), X0[k][0], X0[k][1]]; }); const lay = row.slice().sort((a, b) => at[a][1] - at[b][1]);
  const id0 = new Uint8Array(W * H); let n = 0; const lum = new Float32Array(W * H).fill(-1);
  for (const k of lay) { const st = {}; try { this.still(k, st); } catch (e) { continue; } if (!st.w) continue; const [x, y, d] = at[k]; q.clearRect(0, 0, W, H); let S = st; if (d < 0) { S = {}; sprFlip(st, S); } sprDraw(q, S, x, y, { shade: 0, rimL: 0, rimR: 0 }); const D = q.getImageData(0, 0, W, H).data; n++; for (let i = 0; i < W * H; i++) if (D[i * 4 + 3] > 120) { id0[i] = n; lum[i] = (D[i * 4] * 0.35 + D[i * 4 + 1] * 0.5 + D[i * 4 + 2] * 0.15) / 255; } }
  const im = g.createImageData(W, H), P = new Uint32Array(im.data.buffer), PA = ['#8c6440', '#a87c50', '#c09664', '#d0aa78', '#dcbc8c', '#e8cc9c'].map(PK), INK5 = ['#14100f', '#2a2220', '#4a3a30', '#6c5440', '#8e7252'].map(PK), CH = PK('#f8ecd0');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = Math.min(x, y, W - 1 - x, H - 1 - y), torn = e < 2.2 * flbNoise((x + y) / 7, (x - y) / 7, 6801); if (torn) { P[i] = 0; continue; } let c = this.pick(PA, 3.4 + 2.2 * (flbNoise(x / 26, y / 18, 6803) - 0.5) + 1.4 * (hash2(x, y, 6805) - 0.5) - (e < 5 ? 1.2 : 0), x, y);
    const L = lum[i], stroke = (x * 0.7 + y + 2 * Math.sin(x * 0.2)) % 4; if (L >= 0) { const v = L + (hash2(x, y, 6807) - 0.5) * 0.16; if (v < 0.17) c = INK5[0]; else if (v < 0.3) c = stroke < 3.1 ? INK5[1] : INK5[2]; else if (v < 0.46) c = stroke < 1.9 ? INK5[2] : PA[2]; else if (v < 0.62) c = stroke < 1 ? INK5[3] : PA[4]; else if (v > 0.86) c = CH; else c = PA[5]; } else { const up = i - W, near = (x > 0 && lum[i - 1] >= 0) || (x < W - 1 && lum[i + 1] >= 0) || (up >= 0 && lum[up] >= 0) || (y < H - 1 && lum[i + W] >= 0); if (near && hash2(x, y, 6809) < 0.9) c = INK5[0]; else { const sm = flbNoise(x / 20, y / 12, 6811) * clamp(1 - Math.abs(y - 72) / 48, 0, 1); if (sm > 0.36 && stroke < 1.4) c = INK5[4]; } }
    if (L >= 0 && ((x < W - 1 && id0[i + 1] && id0[i + 1] !== id0[i]) || (y < H - 1 && id0[i + W] && id0[i + W] !== id0[i]))) c = INK5[0]; P[i] = c;
  }
  g.putImageData(im, 0, 0); const ln = (x0, y0, x1, y1, c) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); g.fillStyle = c; for (let j = 0; j <= m; j++) if (hash2(j, Math.round(x0 + y0), 6813) < 0.86) g.fillRect(Math.round(lerp(x0, x1, j / m)), Math.round(lerp(y0, y1, j / m) + Math.sin(j * 0.07) * 1.2), 1, 1); };
  // the planks they're on, a string of lamps over them, two masts behind, and her mark in the corner
  for (const y of [101, 107, 114]) ln(9, y, W - 10, y + 1, 'rgba(42,34,32,0.6)'); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 9; i++) { const x = 12 + i * 21, y = 14 + 9 * Math.sin((i / 8) * Math.PI); if (i < 8) ln(x, y, x + 21, 14 + 9 * Math.sin(((i + 1) / 8) * Math.PI), '#4a3a30'); g.fillStyle = '#2a2220'; g.fillRect(x - 2, y, 5, 7); g.fillStyle = '#f8ecd0'; g.fillRect(x - 1, y + 1, 3, 5); }
  for (const [x, i, j] of [[W - 26, 0, 0], [W - 23, 3, 0], [W - 20, 6, 0]]) { g.fillStyle = '#2a2220'; g.fillRect(x, H - 14 + (i % 2), 2, 5 - j); g.fillRect(x - 1, H - 12, 4, 1); }
  return (this.C[id] = cv);
};
// one of them, standing still, for the drawing. Ash's eyes are shut and happy in it, which is what gives him away
A5V.still = function (k, st) {
  if (k === 'hero' && typeof A4S !== 'undefined' && A4S.Base) { const o = Object.create(A4S.Base); Object.assign(o, { seats: {}, P: {}, S: [], E: [], C: [], LINES: [], W: { hero: [[0, 100, 100]] }, OTHERS: [], kinds: ['hero'], face: null, heroDo: null, ways: null }); let r = null; for (let i = 0; i < 40; i++) r = o.heroSprite(i / 30); if (r) { Object.assign(st, r); return st; } }
  if (k === 'sister') { const A = ART.sister, v = { x: 0, y: 0, lift: 0, u: { id: 9, side: 'hero', kind: 'sister' } }, p = Object.assign({}, A.poses.idle); let L = null; for (let i = 0; i < 12; i++) L = A.live(v, p, i / 12, null, null); return A.draw(p, st, { live: L }); }
  const A = ART[k === 'hero' ? 'heroGC' : k], p = Object.assign({}, A.poses[k === 'rival' ? 'poseA' : 'idle'] || A.poses.idle), v = { x: 0, y: 0, lift: 0, art: A, u: { id: 0, kind: k, side: 'hero' } }; let L = null; if (A.live) for (let i = 0; i < 12; i++) L = A.live(v, p, i / 12, null, null); return A.draw(p, st, L ? { live: L } : {});
};
