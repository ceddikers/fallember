'use strict';
// UP THE KNIGHT, ALL OF THEM AT ONCE (2026-12-28, docs/plan/89-pair-moves-storm.md, "All of Us, fourth version"). The user: "i really want all of us to be less
// like tagging out and the others waiting, and more like everyone doing their own thing/little partners with each other. i want it to be fluid, natural, and fun".
// The knight gets up out of the fire with nothing on, and they dress it on the way up, from its boots to the hand its sword is in, in one shot:
//   Simon skates round its legs and the armor freezes up under his skates. Ash runs up the other one, and they change legs in the air
//   Sophie flies round it on her water, and where the water has been there is a cloak. Tess rides behind her
//   Celestia swings through under its hand, throws Tess over its head, and Tess shoots the wings into its back
//   Ash opens its eyes on the way past, falls, and cuts its chest open; Celestia puts the lantern in
// Everybody's way up is one list of places on the knight (OFK.WAY, in the pixels of its picture 'tall'). OFK.cam is where the picture is looked at. The places
// they are at on the stage, how they lean, what they leave behind and how far their part of the knight has got all come out of those.
//   dress, tall           the way up, and the fire going up the blade

const OFK = {
  LEN: { dress: 3.95, tall: 0.95 }, CLASH: 1.0, CLASP: 2.6, EYES: 2.1, CHEST: 2.84, WING: 2.95, LAMP: 3.32, HOOK: [489, 530],
  // [seconds, x, y, 1 in front of it .. -1 behind it]
  WAY: {
    duelist: [[0, 140, 842, 1], [0.15, 226, 815, 0.2], [0.27, 272, 796, 1], [0.39, 316, 770, 0], [0.5, 266, 748, -1], [0.61, 216, 722, 0], [0.74, 268, 690, 1], [0.87, 322, 655, 0.6], [1, 352, 626, 1], [1.16, 420, 585, 0.6], [1.29, 446, 556, 0], [1.42, 360, 528, -1], [1.55, 258, 506, 0], [1.7, 320, 480, 1], [1.86, 408, 444, 0.6], [2.02, 446, 406, 0.4], [2.16, 400, 372, 0.4], [2.31, 330, 384, -1], [2.46, 262, 380, 0], [2.62, 214, 418, 1], [2.78, 178, 428, 1], [2.94, 190, 376, 1], [3.1, 214, 332, 1], [3.95, 214, 332, 1]],
    hero: [[0, 520, 842, 1], [0.12, 462, 818, 0.5], [0.3, 450, 768, 0.5], [0.5, 443, 706, 0.5], [0.68, 446, 654, 0.5], [0.84, 404, 638, 1], [1, 334, 622, 1], [1.14, 282, 592, 1], [1.3, 236, 548, 0.5], [1.5, 240, 498, 0.5], [1.7, 250, 452, 0.6], [1.9, 266, 408, 1], [2.05, 300, 358, 1], [2.2, 344, 304, 1], [2.38, 372, 262, 1], [2.55, 360, 292, 1], [2.72, 338, 376, 1], [2.84, 330, 446, 1], [2.94, 306, 474, 1], [3.3, 300, 472, 1], [3.36, 290, 456, 1], [3.6, 236, 370, 1], [3.82, 196, 338, 1], [3.95, 196, 338, 1]],
    healer: [[0, 610, 842, 1], [0.12, 588, 802, 1], [0.34, 540, 772, 1], [0.55, 470, 764, 1], [0.78, 376, 722, 1], [0.94, 344, 694, 1], [1.1, 376, 722, 1], [1.32, 476, 764, 1], [1.52, 548, 706, 1], [1.68, 568, 622, 1], [1.82, 546, 544, 1], [1.96, 506, 494, 1], [2.1, 456, 446, 1], [2.24, 418, 392, 1], [2.36, 412, 382, 1], [3.14, 412, 382, 1], [3.32, 404, 386, 1], [3.5, 400, 384, 1], [3.68, 330, 330, 1], [3.84, 262, 330, 1], [3.95, 262, 330, 1]],
    mage: [[0, 50, 838, 1], [0.15, 92, 816, 0.5], [0.5, 330, 796, 1], [0.8, 520, 742, 0], [1.13, 340, 690, -1], [1.42, 146, 640, 0], [1.74, 320, 572, 1], [2, 506, 502, 0], [2.2, 330, 446, -1], [2.36, 184, 416, 0.4], [2.54, 222, 372, 1], [2.75, 244, 352, 1], [3.3, 246, 356, 1], [3.7, 240, 326, 1], [3.95, 240, 326, 1]],
    archer: [[0, 90, 842, 1], [0.3, 204, 778, 0.5], [0.55, 330, 742, 1], [0.8, 206, 690, 0.5], [1.05, 332, 640, 1], [1.3, 232, 562, 0.5], [1.6, 424, 508, 0.5], [2, 498, 506, 0.2], [2.14, 474, 440, 1], [2.28, 440, 358, 1], [2.42, 402, 306, 1], [2.6, 356, 244, 1], [2.76, 326, 226, 1], [2.88, 320, 232, 1], [3.02, 300, 246, 1], [3.3, 232, 252, 1], [3.6, 196, 296, 1], [3.85, 176, 340, 1], [3.95, 176, 340, 1]],
  },
  CAM: [[0, 336, 806], [0.15, 330, 792], [0.6, 330, 735], [1, 330, 655], [1.5, 334, 560], [2, 336, 455], [2.4, 334, 350], [2.7, 328, 286], [2.95, 322, 310], [3.2, 332, 408], [3.45, 326, 398], [3.95, 262, 344]],
  // how far up it the armor has got, and the cloak
  ICE: [[0, 880], [0.15, 818], [0.39, 768], [0.61, 720], [0.87, 652], [1.29, 554], [1.55, 502], [1.86, 440], [2.16, 366], [2.46, 262]], SILK: [[0, 930], [0.42, 872], [0.8, 762], [1.13, 708], [1.42, 656], [1.74, 586], [2, 516], [2.36, 432], [2.6, 340]],
  // a place on one of those lists at t, going through every one of them without a corner
  on(L, t, n = 3) {
    if (t <= L[0][0]) return L[0].slice(1); const m = L.length - 1; if (t >= L[m][0]) return L[m].slice(1); let i = 0; while (L[i + 1][0] <= t) i++; const a = L[i], b = L[i + 1], p = L[Math.max(0, i - 1)], z = L[Math.min(m, i + 2)], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u, r = [];
    for (let j = 1; j <= n; j++) { const m0 = i ? (b[j] - p[j]) / (b[0] - p[0]) * d : b[j] - a[j], m1 = i + 1 < m ? (z[j] - a[j]) / (z[0] - a[0]) * d : 0; r.push((2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1); } return r;
  },
  // where one of them is on it. (Tess is on the water behind Sophie until she jumps off it)
  spot(k, t, W) { if (k === 'archer' && W.includes('mage')) { const g = smooth(clamp((t - 1.86) / 0.16, 0, 1)), a = this.on(this.WAY.mage, t - 0.125), b = this.on(this.WAY.archer, t); return [lerp(a[0], b[0], g), lerp(a[1] - 3, b[1], g), lerp(a[2], b[2], g)]; } return this.on(this.WAY[k], t); },
  cam(t) { return this.on(this.CAM, t, 2); },
  at(t) { const c = this.cam(t); return [Math.round(320 - c[0]), Math.round(180 - c[1])]; },
  // which way each of them leans as they go up: along the way they're going
  LEAN: { duelist: [[0.06, 2.5, 0.92]], hero: [[0.06, 0.74, 1], [1.12, 1.98, 1]], archer: [], mage: [[0, 3, 0.42]], healer: [[1.86, 2.2, 0.6]] },
  paths(P, C, W) {
    const n = Math.ceil(this.LEN.dress * 30); for (const k of W) {
      const w = k === 'hero' ? 'actor' : k; let f = false; for (let i = 0; i <= n; i++) { const t = Math.min(i / 30, this.LEN.dress - 0.002), a = this.spot(k, t, W), b = this.spot(k, t + 0.03, W), c = this.cam(t); if (Math.abs(b[0] - a[0]) > 1.6) f = b[0] < a[0]; if (k === 'healer' && t > 2.2 && t < 3.6 || k === 'hero' && t > 2.3 && t < 2.92) f = true; if ((k === 'hero' || k === 'duelist' || k === 'mage') && t > 3.7) f = false; P[w].push([C.dress + t, a[0] + 320 - c[0], a[1] + 180 - c[1], i ? 'lin' : 'cut', 0, f]); }
    }
  },
  turns(L, C, W) {
    for (const k of W) {
      const w = k === 'hero' ? 'actor' : k, A = L[w] || (L[w] = []), g = t => { for (const [a, b, m] of this.LEAN[k]) if (t >= a && t <= b) { const p = this.spot(k, t - 0.03, W), z = this.spot(k, t + 0.03, W), e = smooth(clamp((t - a) / 0.08, 0, 1)) * smooth(clamp((b - t) / 0.08, 0, 1)); return Math.atan2(z[1] - p[1], Math.max(6, Math.abs(z[0] - p[0]))) / D2R * m * e; } return 0; }; let a = g(0);
      for (let t = 0; t < 3.1; t += 0.05) { const b = g(t + 0.05); if (a || b) A.push([C.dress + t, C.dress + t + 0.05, a, b, k === 'mage' ? 14 : 5]); a = b; }
      if (k === 'archer') A.push([C.dress + 2.4, C.dress + 2.74, 0, 176, 24], [C.dress + 2.74, C.dress + 2.94, 176, 184, 24], [C.dress + 2.94, C.dress + 3.2, 184, 360, 24]); if (k === 'healer') { const sw = t => { const p = this.on(this.WAY.healer, t); return clamp((p[0] - this.HOOK[0]) * -0.3, -44, 44) * (Math.abs(p[0] - this.HOOK[0]) > 0 ? 1 : 0); }; for (let t = 0.12; t < 1.8; t += 0.06) A.push([C.dress + t, C.dress + t + 0.06, sw(t), sw(t + 0.06), 30]); }
    }
  },
  poses(P, C, W) {
    const c = C.dress, h = k => W.includes(k), cyc = (k, L, a, b, s) => { for (let t = a, i = 0; t < b; t += s, i++) P[k].push([c + t, L[i % L.length], s * 0.5]); };
    P.actor.push([c, 'xfRun0', 0.01]); cyc('actor', ['xfRun0', 'xfRun1', 'xfRun2', 'xfRun3'], 0.06, 0.74, 0.07); P.actor.push([c + 0.78, 'cfSpring', 0.05], [c + 0.9, 'fnReLoad', 0.05], [c + 0.98, 'fnReS', 0.03, 'in']); cyc('actor', ['xfRun1', 'xfRun2', 'xfRun3', 'xfRun0'], 1.14, 1.84, 0.07); P.actor.push([c + 1.88, 'cfSpring', 0.06], [c + 1.98, 'fnQsLoad', 0.06], [c + 2.08, 'fnQsS', 0.03, 'in'], [c + 2.36, 'ulHang', 0.14], [c + 2.6, 'ulCall', 0.14], [c + 2.77, 'ulSlam', 0.05, 'in'], [c + 2.98, 'kneel', 0.08], [c + 3.34, 'cfFly', 0.05], [c + 3.76, 'kneel', 0.06]);
    if (h('duelist')) { cyc('duelist', ['xfSkate0', 'xfSkate1', 'xfSkate2', 'xfSkate1'], 0, 0.84, 0.12); P.duelist.push([c + 0.88, 'cfJabPrep', 0.06], [c + 0.98, 'cfJab', 0.03, 'in']); cyc('duelist', ['xfSkate1', 'xfSkate2', 'xfSkate1', 'xfSkate0'], 1.12, 2.44, 0.12); P.duelist.push([c + 2.5, 'fcCarve', 0.08], [c + 2.7, 'cfSweep', 0.08], [c + 2.9, 'axCr', 0.08], [c + 3.08, 'fcStop', 0.07], [c + 3.3, 'gl', 0.14]); }
    if (h('mage')) { cyc('mage', ['rtRideA', 'rtRideB', 'rtRideC', 'rtRideB'], 0, 2.4, 0.2); P.mage.push([c + 2.44, 'stormUp', 0.1], [c + 2.56, 'stormDown', 0.05, 'in'], [c + 2.86, 'rtRideB', 0.14], [c + 3.2, 'wishHold', 0.14], [c + 3.6, 'rtRideA', 0.12]); }
    if (h('archer')) { for (const t of [0.24, 0.72, 1.24, 1.66]) P.archer.push([c + t - 0.22, 'pfCrouch', 0.06], [c + t - 0.12, 'pfFull', 0.07], [c + t, 'pfLoose', 0.02]); P.archer.push([c + 1.84, 'pfCrouch', 0.06], [c + 1.98, 'trReach', 0.08], [c + 2.44, 'ofuUp', 0.08], [c + 2.6, 'ofuOpen', 0.1], [c + 2.7, 'ofuFull', 0.08], [c + 2.86, 'ofuLoose', 0.02], [c + 3.16, 'pfCrouch', 0.14], [c + 3.72, 'full', 0.12]); }
    if (h('healer')) { P.healer.push([c, 'raise', 0.01], [c + 0.2, 'dz', 0.12], [c + 0.86, 'hop', 0.1], [c + 1.04, 'dz', 0.12], [c + 1.72, 'hop', 0.08], [c + 1.94, 'dkU', 0.06], [c + 2.08, 'hop', 0.06], [c + 2.22, 'cmCoil', 0.06], [c + 2.32, 'cmThrow', 0.05, 'in']); cyc('healer', ['cmSpinA', 'cmSpinB'], 2.46, 3.06, 0.1); P.healer.push([c + 3.08, 'cmWind', 0.06], [c + 3.2, 'cmThrow', 0.05, 'in'], [c + 3.32, 'cmFollow', 0.05], [c + 3.52, 'dz', 0.1], [c + 3.84, 'raise', 0.08]); }
  },
  shots(L, C) { const c = C.dress, z = () => [320, 180]; L.push([c, z, 1.75, 0, 0], [c + 0.1, z, 1.3, 0.5, 0], [c + 1.92, z, 1.42, 0.5, 0.02], [c + 2.42, z, 1.12, 0.24, 0], [c + this.WING, z, 1.03, 0.12, 0], [c + 3.12, z, 1.85, 0.16, 0], [c + this.LAMP + 0.02, z, 1.2, 0.3, 0.02], [C.tall, z, 1.5, 0, 0], [C.tall + 0.1, z, 1.02, 0.6, 0]); },

  noise(C, W, s, k) {
    const c = C.dress, h = w => W.includes(w); s(c, 'ofuBurst'); s(c + 0.02, 'gWhoosh'); k(c, 5, 0.3); for (let i = 0; i < 6; i++) s(c + 0.12 + i * 0.2 + 0.05 * hash2(i, 1, 3841), 'dash'); if (h('duelist')) { s(c + 0.05, 'skate'); s(c + 0.5, 'fgCrack'); s(c + 1.05, 'skate'); s(c + 1.5, 'fgCrack'); s(c + 2.05, 'fgCrash'); s(c + this.CLASH, 'guardClean'); k(c + this.CLASH, 4, 0.18); } s(c + 0.3, 'flare'); s(c + 1.2, 'flare');
    if (h('mage')) { s(c + 0.1, 'storm'); s(c + 0.95, 'gWind'); s(c + 1.7, 'gWhoosh'); s(c + this.CLASP, 'gWind'); s(c + this.CLASP + 0.01, 'csLock'); } if (h('archer')) { for (const t of [0.24, 0.72, 1.24, 1.66]) s(c + t, 'twang'); s(c + 2.36, 'dash'); s(c + this.WING - 0.09, 'twang'); s(c + this.WING, 'ofuWings'); k(c + this.WING, 7, 0.35); }
    s(c + this.EYES, 'ignite'); k(c + this.EYES, 3, 0.16); s(c + this.CHEST - 0.05, 'dash'); s(c + this.CHEST, 'fgCrash'); k(c + this.CHEST, 6, 0.24); if (h('healer')) { s(c + 0.06, 'gWhoosh'); s(c + 1.0, 'gWhoosh'); s(c + 2.5, 'gWhoosh'); s(c + 2.85, 'gWhoosh'); s(c + this.LAMP, 'bellHit', 4); s(c + this.LAMP + 0.02, 'flare'); s(c + this.LAMP + 0.05, 'flBurst'); k(c + this.LAMP, 10, 0.45); } s(C.tall, 'ignite'); s(C.tall + 0.05, 'flare');
  },

  // ---------------------------------------------------------------- the knight, as far as they've got with it
  parts(W) { return ['duelist', 'mage', 'archer', 'healer'].filter(k => W.includes(k)); },
  plan(add, W) {
    const N = { duelist: 'armor', mage: 'cloak', archer: 'wings', healer: 'lantern' }, L = this.parts(W); for (let n = 0; n <= L.length; n++) { const skip = { armor: true, cloak: true, wings: true, lantern: true, sword: true }; for (const k of L.slice(0, n)) delete skip[N[k]]; for (let f = 0; f < 2; f++) add('dress', n * 2 + f, 'tall', 0, { ph: f / 2 }, skip); }
    const all = { body: true, armor: true, cloak: true, lantern: true, sword: true, wings: true }; if (W.includes('mage')) add('cape', 0, 'tall', 0, {}, Object.assign({}, all, { cloak: false })); if (W.includes('archer')) add('plume', 0, 'tall', 0, {}, Object.assign({}, all, { wings: false })); add('steel', 0, 'tall', 0, { cold: { sword: 1 } });
  },
  FLAT: { ice: ['#7a54cc', '#c8aaff', '#ffffff'], silk: ['#2e7ccc', '#8ed0ff', '#ffffff'], leaf: ['#2a8a52', '#9ce870', '#f4ffd8'], gold: ['#e8842c', '#ffd070', '#fff8dc'] },
  // (worked out ahead of when they're needed: OFS.ahead)
  ahead(W) { const n = this.parts(W).length * 2, L = []; const f = (key, R) => R.forEach(c => L.push(() => { const e = Knight.get(key); if (e && e.c) Knight.flat(e, c); })); if (W.includes('duelist')) f('dress:2', this.FLAT.ice); if (W.includes('mage')) f('cape:0', this.FLAT.silk); if (W.includes('archer')) f('plume:0', this.FLAT.leaf); if (W.includes('healer')) f('dress:' + n, this.FLAT.gold.slice(0, 2)); L.push(() => this.solid(0, 0)); L.push(() => this.relief()); return L; },
  // how light each spot of the bare rock is, -1 where there is none: what the fire on Ash catches as he goes past it
  relief() {
    const e = Knight.get('dress:0'); if (!e || !e.c) return null; if (e.relief === undefined) { const c = document.createElement('canvas'), w = c.width = Math.round(e.w), h = c.height = Math.round(e.h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(e.c, 0, 0, e.w, e.h, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, A = new Int16Array(w * h), ex = Math.round(e.x), ey = Math.round(e.y); for (let i = 0; i < w * h; i++) A[i] = D[i * 4 + 3] > 120 ? Math.round(D[i * 4] * 0.3 + D[i * 4 + 1] * 0.55 + D[i * 4 + 2] * 0.15) : -1; e.relief = { at: (x, y) => { x -= ex; y -= ey; return x >= 0 && y >= 0 && x < w && y < h ? A[y * w + x] : -1; } }; }
    return e.relief;
  },
  // is there any of it at (x, y) of its picture? Looked up in a small copy of it, made once
  solid(x, y) {
    const e = Knight.get('dress:2') || Knight.get('dress:0'); if (!e || !e.c) return false; if (e.small === undefined) { const c = document.createElement('canvas'), w = 164, h = 250; c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(e.c, 0, 0, e.w, e.h, e.x / 4, e.y / 4, e.w / 4, e.h / 4); const D = g.getImageData(0, 0, w, h).data; e.small = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) e.small[i] = D[i * 4 + 3] > 120 ? 1 : 0; }
    const X = Math.floor(x / 4), Y = Math.floor(y / 4); return X >= 0 && Y >= 0 && X < 164 && Y < 250 && !!e.small[Y * 164 + X];
  },
  clip(q, f) { q.save(); q.beginPath(); f(q); q.clip(); },
  // everything under a line across it: y(x), up a bit
  under(q, ox, oy, y, up) { q.moveTo(ox - 10, oy + 1100); for (let x = 0; x <= 660; x += 3) q.lineTo(ox + x, oy + y(x) - up(x)); q.lineTo(ox + 670, oy + 1100); q.closePath(); },
  knight(q, T, C, W, ox, oy) {
    const u = T - C.dress, L = this.parts(W), f = Math.floor(T * 9) % 2, put = n => { for (let j = n; j >= 0; j--) if (Knight.draw(q, 'dress:' + (j * 2 + f), ox, oy) || Knight.draw(q, 'dress:' + j * 2, ox, oy)) return; }, has = k => W.includes(k), num = k => L.indexOf(k) + 1, flat = (key, c, clip) => { this.clip(q, clip); Knight.draw(q, key, ox, oy, 1, c); q.restore(); };
    const ice = has('duelist') ? this.on(this.ICE, u, 1)[0] : 0, sx = has('duelist') ? this.spot('duelist', u, W)[0] : 0, iy = x => ice + 0.24 * Math.abs(x - sx), spike = x => { let m = 0; for (const [w, o, k] of [[31, 3, 44], [17, 5, 24], [9, 7, 12]]) { const i = Math.floor(x / w), v = x / w - i, c = 0.2 + 0.6 * hash2(i, o, 3821), h = k * (0.15 + 0.85 * hash2(i, o + 1, 3821) ** 1.5); m = Math.max(m, h * (v < c ? v / c : (1 - v) / (1 - c))); } return m; };
    const silk = has('mage') ? this.on(this.SILK, u, 1)[0] : 0, wv = x => silk + 13 * Math.sin(x * 0.024 + T * 7) + 6 * Math.sin(x * 0.061 - T * 11);
    const w = has('archer') ? u - this.WING : -1, wr = 250 * easeOut(clamp(w / 0.3, 0, 1)), wx = ox + 323, wy = oy + 428, fan = (g, r, k) => { for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, R = r + (i % 2 ? k : 0) * (0.5 + hash2(i, 5, 3823)); g.lineTo(wx + Math.cos(a) * R, wy + Math.sin(a) * R); } g.closePath(); };
    // the edge each part is growing at, white, then in its own color; then what's behind that edge
    if (has('mage') && u < this.CLASP + 0.1) { // the water it comes out of is Sophie's: it runs all the way along the edge of it
      const y = silk, a = Math.max(6, 326 - clamp((y - 330) * 0.7, 60, 330)), b = Math.min(652, 330 + clamp((y - 330) * 0.62, 56, 326)), Q = []; for (let i = 0; i <= 44; i++) { const x = lerp(a, b, i / 44); Q.push([x + ox, wv(x) + oy - 2]); } flat('cape:0', this.FLAT.silk[1], g => this.under(g, ox, oy, wv, () => 3)); if (b - a > 60 && y < 868) this.sheet(q, T, Q, 15, this.SEA, 21); }
    if (w >= 0 && w < 0.45) { flat('plume:0', this.FLAT.leaf[0], g => fan(g, wr + 16, 26)); flat('plume:0', this.FLAT.leaf[1], g => fan(g, wr + 7, 20)); flat('plume:0', this.FLAT.leaf[2], g => fan(g, wr, 14)); }
    const lamp = has('healer') && u >= this.LAMP; if (lamp) { put(num('healer')); this.lightUp(q, u - this.LAMP, ox, oy, 'dress:' + L.length * 2); return; } if (w > 0.3) { put(num('archer')); return; } if (has('mage') && u > this.CLASP + 0.05 && w < 0) { put(num('mage')); return; }
    put(0); if (has('duelist')) { if (u > 2.5) put(1); else { const k = this.FLAT.ice; flat('dress:2', k[0], g => this.under(g, ox, oy, iy, x => spike(x) * 0.7 + 4)); flat('dress:2', k[1], g => this.under(g, ox, oy, iy, x => spike(x) * 0.5)); this.crystals(q, ox, oy, iy, sx); flat('dress:2', k[2], g => this.under(g, ox, oy, iy, x => spike(x) * 0.3 - 3)); this.clip(q, g => this.under(g, ox, oy, iy, x => spike(x) * 0.3 - 7)); put(1); q.restore(); } }
    if (has('mage')) { if (u > this.CLASP + 0.05) put(num('mage')); else { this.clip(q, g => this.under(g, ox, oy, wv, () => -3)); put(num('mage')); q.restore(); } } if (w >= 0) { this.clip(q, g => fan(g, wr - 4, 10)); put(num('archer')); q.restore(); }
  },
  // the crystals along the edge of the ice, before it's plate: each of them its own size, the biggest nearest to him
  crystals(q, ox, oy, iy, sx) { for (let i = 0; i < 74; i++) { const h = j => hash2(i, j, 3851), x = 6 + i * 8.8 + 7 * (h(1) - 0.5), y = iy(x) + 6; if (!this.solid(x, y) || !this.solid(x, y - 9)) continue; const l = (9 + 22 * h(2) ** 1.7) * (1 + 0.9 * Math.exp(-(((x - sx) / 60) ** 2))) * (0.75 + 0.5 * Duo.nz(y * 0.045, i * 3)), a = -Math.PI / 2 + (h(3) - 0.5) * 0.9; OFF.shard(q, ox + x + Math.cos(a) * l, oy + y + Math.sin(a) * l, a, l); } },
  // the lantern's light going out over it from the inside
  lightUp(q, e, ox, oy, key) {
    if (e > 0.5) return; this.FLAT.gold.slice(0, 2).forEach((c, i) => { const a = Math.round((1 - e / [0.45, 0.14][i]) * [3, 4][i]) / 8; if (a <= 0) return; q.save(); q.globalAlpha = a; Knight.draw(q, key, ox, oy, 1, c); q.restore(); });
  },
  // a sheet of water along P (oldest first), w half as wide: streaks of it, each running along at its own speed
  SEA: ['#061028', '#0e2658', '#184a94', '#2e7ccc', '#66b4f0', '#b4e4ff', '#ffffff'],
  // the way one of them has come in the last while, on the stage. side: only where they were in front of it (1) or behind it (-1)
  past(k, t, W, ox, oy, len, dt, side, h) { const L = []; let P = []; for (let s = Math.max(0, t - len); s <= t + 1e-4; s += dt) { const p = this.spot(k, s, W), z = p[2] >= 0 ? 1 : -1; if (z === side) P.push([p[0] + ox, p[1] + oy - h]); else if (P.length) { L.push(P); P = []; } } if (P.length) L.push(P); return L.filter(p => p.length > 3); },
  trails(q, T, C, W, ox, oy, side) {
    const u = T - C.dress, h = k => W.includes(k); if (h('mage')) { const a = clamp((2.75 - u) / 0.2, 0, 1); if (a > 0) this.past('mage', u, W, ox, oy, 0.62 * a, 0.02, side, 2).forEach((P, i) => { this.sheet(q, T, P, 15, this.SEA, i + (side > 0 ? 3 : 8)); for (let j = 0; j < 14; j++) { const g = n => hash2(j, n + i, 3829), o = P[Math.floor(g(1) * (P.length - 1))], d = (T * 1.6 + g(2)) % 1; Duo.rect(q, o[0] + (g(3) - 0.5) * 30, o[1] - 14 * Math.sin(d * 3) * g(4) + 30 * d * d + 6, 2, 2, d < 0.5 ? '#b4e4ff' : '#66b4f0'); } }); }
    if (h('duelist') && u < 3) this.past('duelist', u, W, ox, oy, 0.44, 0.024, side, 4).forEach(P => OFF.trail(q, T, 'duelist', P, 0.95)); if (u < 1.95 || u > 3.36) this.past('hero', u, W, ox, oy, 0.36, 0.024, side, 6).forEach(P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X) - 26, y0 = Math.min(...Y) - 54; OFF.trail(q, T, 'hero', P, 0.9, 'ofkF', x0, y0, Math.max(...X) + 26 - x0, Math.max(...Y) + 20 - y0); });
    if (side > 0 && (u < 1.95 || u > 2.7)) { const p = this.spot('hero', u, W), cx = p[0], cy = p[1] - 14, F = Duo.ramp(['#300f10', '#641f12', '#a84318', '#e87c28', '#ffc060']), R = this.relief(), ice = h('duelist') ? this.on(this.ICE, u, 1)[0] : 9999, sx = h('duelist') ? this.spot('duelist', u, W)[0] : 0; if (R) Duo.cel(q, 'ofkLt', T, 20, p[0] + ox - 84, p[1] + oy - 98, 168, 168, (x, y, t) => {
      const X = Math.round(x - ox), Y = Math.round(y - oy), a = R.at(X, Y); if (a < 0 || a > 104 || Y > ice + 0.24 * Math.abs(X - sx) - 30 - 14 * Duo.nz(X * 0.1, 7)) return 0; const dx = cx - X, dy = (cy - Y) * 0.9, d = Math.hypot(dx, dy), v = 1 - d / 82; if (v <= 0) return 0; const k = v + 0.7 * (Duo.nz(X * 0.09, Y * 0.09 + t * 2.4) - 0.5); if (k < 0.16) return 0; const m = d < 1 ? 0 : 1 / d, e = R.at(Math.round(X + dx * m * 2), Math.round(Y + dy * m * 2)), g = e < a - 7 ? 1 : R.at(Math.round(X + dx * m * 5), Math.round(Y + dy * m * 5)) < a - 7 ? 0.45 : 0, l = k * 1.9 + g * 1.7 + Math.min(1.6, a / 46) - 1.1; return l < 0.55 ? 0 : F[clamp(Math.floor(l), 0, 4)];
    }); }
    if (h('archer') && u > 2 && side > 0) this.past('archer', u, W, ox, oy, 0.34, 0.024, side, 22).forEach(P => OFF.trail(q, T, 'archer', P, 1));
  },
  sky(q, T, S, C, W, cy) {
    const up = 820 - cy; q.drawImage(ofuTallSky(), -8, Math.round(-276 + up * 0.38)); q.drawImage(ofuBelt(), -8, Math.round(-330 + up * 0.9)); void S; void C; void W;
    if (up < 260) { const g = Math.round(180 - cy + 838 - 288 - 4); q.save(); q.translate(0, g); q.drawImage(ofuLowPic(), -8, -8); Duo.rect(q, -9, 358, AW + 18, 200, '#060810'); ofuLowGlow(q, T, 320, 250, 0.9); q.restore(); }
  },
};

Object.assign(OFS, {
  dressBack(q, T, S, C, W) {
    const u = T - C.dress, [ox, oy] = OFK.at(u), cy = 180 - oy; OFK.sky(q, T, S, C, W, cy); ofuSparks(q, T * 1.3 + u * 0.4, 40, 3551, { speed: 130 }); OFK.trails(q, T, C, W, ox, oy, -1); if (W.includes('healer')) this.lampRound(q, T, C, ox, oy, false); OFK.knight(q, T, C, W, ox, oy); OFK.trails(q, T, C, W, ox, oy, 1);
  },
  // Celestia's lantern, going round over her head and then into the middle of it
  lampAt(u, ox, oy) { const hx = 408 + ox, hy = 338 + oy; if (u < OFK.LAMP - 0.17) { const g = clamp((u - 2.4) / 0.3, 0, 1), a = -1.2 - 13 * (u - 2.4) - 5 * (u - 2.4) ** 2; return [hx + Math.cos(a) * 96 * g, hy - 12 + Math.sin(a) * 30 * g, 0.3 + 0.34 * g + 0.12 * Math.sin(a) * g, Math.cos(a) * 0.9, Math.sin(a)]; } const v = easeIn(clamp((u - OFK.LAMP + 0.17) / 0.17, 0, 1)); return [lerp(hx + 74, 333 + ox, v), lerp(hy - 44, 418 + oy, v) - 34 * Math.sin(Math.PI * v), lerp(0.9, 0.52, v), lerp(1.1, 0, v), 1]; },
  lampRound(q, T, C, ox, oy, front) { const u = T - C.dress; if (u < 2.4 || u >= OFK.LAMP) return; const L = this.lampAt(u, ox, oy); if ((L[4] > 0) !== front) return; const hx = 402 + ox, hy = 336 + oy; OFF.cable(q, v => [lerp(hx, L[0], v), lerp(hy, L[1] - 40 * L[2], v) + 6 * Math.sin(v * Math.PI)], 1, Math.hypot(L[0] - hx, L[1] - 40 * L[2] - hy), 5, Duo.ramp && OFF.GOLD); ofuLamp(q, L[0], L[1], L[2], L[3], T); },
  dressFront(q, T, S, C, W) {
    const u = T - C.dress, [ox, oy] = OFK.at(u), h = k => W.includes(k), X = x => x + ox, Y = y => y + oy;
    // whoever is round the back of it
    for (const k of W) { const p = OFK.spot(k, u, W); if (p[2] >= 0) continue; const x = X(p[0]), y = Y(p[1]); OFK.clip(q, g => g.rect(Math.round(x) - 46, Math.round(y) - 62, 92, 76)); OFK.knight(q, T, C, W, ox, oy); q.restore(); }
    if (u < 0.5) Duo.debris(q, X(330), Y(842), u, OFU_ROCKY, { n: 26, spread: 420, h: 90, size: 6, seed: 9 });
    // Celestia's chain, round its thumb
    if (h('healer')) { const p = OFK.spot('healer', u, W), g = clamp((u - 0.02) / 0.1, 0, 1), a = clamp((u - 1.8) / 0.14, 0, 1); if (u > 0.02 && a < 1) { const x0 = X(OFK.HOOK[0]), y0 = Y(OFK.HOOK[1]), x1 = X(p[0]) + 6, y1 = Y(p[1]) - 44; OFF.cable(q, v => [lerp(x1, x0, v), lerp(y1, y0, v) + 10 * Math.sin(v * Math.PI) * (u < 0.3 ? 1 : 0.3)], g * (1 - a), Math.hypot(x1 - x0, y1 - y0), 5.5, OFF.GOLD); } this.lampRound(q, T, C, ox, oy, true); }
    if (h('duelist')) { const d = u - OFK.CLASH; if (d >= 0 && d < 0.5) OFF.clang(q, X(343), Y(594), d, OFU_R.fire); if (d >= 0 && d < 0.7) OFF.splinter(q, X(350), Y(600), d, 26, 41, 6); }
    if (h('archer')) for (const [t, x, y] of [[0.24, 268, 660], [0.72, 402, 640], [1.24, 280, 500], [1.66, 398, 410]]) { const d = u - t; if (d < 0 || d > 0.42) continue; const o = OFK.spot('archer', t, W), a = clamp(d / 0.1, 0, 1); OFF.stroke(q, X(o[0]), Y(o[1] - 26), X(x), Y(y), 5, OFU_R.archer, a, clamp((d - 0.08) / 0.3, 0, 1)); }
    // both ends of the cloak pulled tight on its shoulders
    if (h('mage')) { const d = u - OFK.CLASP; if (d > -0.02 && d < 0.34) for (const [x, y] of [[268, 388], [390, 392]]) OFF.clang(q, X(x), Y(y), Math.max(0, d) * 1.4, OFK.SEA); }
    { const d = u - OFK.EYES + 0.05; if (d > 0 && d < 0.4) OFF.stroke(q, X(286), Y(392), X(384), Y(286), 9, OFU_R.fire, clamp(d / 0.1, 0, 1), clamp((d - 0.1) / 0.28, 0, 1)); const e = u - OFK.EYES - 0.06; if (e > 0 && e < 0.6) Duo.cel(q, 'ofkEy', T, 30, X(296), Y(286), 74, 64, null, { paint: (g, t) => Duo.blaze(g, [[X(322), Y(337), 4.5, X(310), Y(334), 3, 1], [X(341), Y(338), 4.5, X(353), Y(335), 3, 1]], X(296), Y(286), 74, 64, 30 * (1 - e / 0.6), t, 23, {}) }); }
    { const d = u - OFK.CHEST + 0.06; if (d > 0 && d < 0.42) OFF.stroke(q, X(342), Y(352), X(324), Y(484), 13, OFU_R.fire, clamp(d / 0.08, 0, 1), clamp((d - 0.1) / 0.3, 0, 1)); const e = u - OFK.CHEST; if (e > 0 && e < 0.8) Duo.debris(q, X(330), Y(432), e, ['#160a34', '#3a2078', '#7a54cc', '#c8aaff', '#ffffff'], { n: 22, spread: 210, h: 90, size: 6, seed: 14, g: 520 }); }
    if (h('archer')) { const t0 = OFK.WING - 0.09, d = u - t0; if (d > 0 && d < 0.4) { const o = OFK.spot('archer', t0, W); OFF.stroke(q, X(o[0]), Y(o[1] + 6), X(323), Y(424), 11, OFU_R.archer, clamp(d / 0.09, 0, 1), clamp((d - 0.09) / 0.26, 0, 1)); } const e = u - OFK.WING; if (e > 0 && e < 0.95) for (let i = 0; i < 44; i++) { const g = n => hash2(i, n, 3833), a = -Math.PI * g(1), r = 70 + 330 * (1 - Math.exp(-e * 5)) * (0.35 + 0.65 * g(2)), x = X(323) + Math.cos(a) * r, y = Y(400) + Math.sin(a) * r * 0.75 + 130 * e * e, b = a * 3 + e * 9 * (i % 2 ? 1 : -1), l = (5 + 5 * g(3)) * (1 - 0.6 * e); Duo.poly(q, [[x + Math.cos(b) * l, y + Math.sin(b) * l], [x - Math.sin(b) * l * 0.36, y + Math.cos(b) * l * 0.36], [x - Math.cos(b) * l, y - Math.sin(b) * l], [x + Math.sin(b) * l * 0.36, y - Math.cos(b) * l * 0.36]], OFU_R.archer[2 + i % 4]); } }
    if (h('healer')) { const e = u - OFK.LAMP; if (e >= 0 && e < 0.7) {
      // the fire that was in there, blown out through its ribs
      const F = []; for (let i = 0; i < 11; i++) { const g = n => hash2(i, n, 3837), a = g(1) * TAU, r = (44 + 118 * g(2) ** 1.6) * easeOut(clamp(e / 0.12, 0, 1)), z = (1 - clamp((e - 0.1) / 0.42, 0, 1)) * (3.5 + 5 * g(3)); if (z > 1) F.push([X(332) + Math.cos(a) * 26, Y(420) + Math.sin(a) * 26, z, X(332) + Math.cos(a) * r, Y(420) + Math.sin(a) * r * 0.8, z * 0.3, 0.86]); } if (F.length) Duo.cel(q, 'ofkBl', T, 30, X(332) - 170, Y(420) - 160, 340, 290, null, { paint: (g, t) => Duo.blaze(g, F, X(332) - 170, Y(420) - 160, 340, 290, 40 * (1 - e), t, 31, {}) }); ofuLamp(q, X(333), Y(418), 0.52, 0, T); for (let i = 0; i < 40; i++) { const g = n => hash2(i, n, 3835), a = TAU * g(1), v = 120 + 260 * g(2), k = 1 - Math.exp(-e * 4), l = 2 + 5 * g(3) * (1 - e); if (e > 0.25 + 0.45 * g(4)) continue; const x = X(332) + Math.cos(a) * v * k, y = Y(420) + Math.sin(a) * v * k * 0.8 + 120 * e * e; Duo.poly(q, [[x + Math.cos(a) * l * 2, y + Math.sin(a) * l * 2], [x - Math.sin(a) * l * 0.4, y + Math.cos(a) * l * 0.4], [x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.sin(a) * l * 0.4, y - Math.cos(a) * l * 0.4]], OFU_R.fire[e < 0.15 ? 6 : 5 - i % 2]); } } }
  },

  // ---------------------------------------------------------------- the fire going up its sword, and the picture with it
  tallBack(q, T, S, C, W) {
    const d = T - C.tall, k = smooth(clamp((d - 0.02) / 0.62, 0, 1)), v = easeOut(clamp((d - 0.72) / 0.23, 0, 1)), cx = lerp(214, 224, k), cy = lerp(322, 116, k) + 8 * v, ox = Math.round(320 - cx), oy = Math.round(180 - cy), A = Knight.at('tall', 0) || { hilt: [209, 332], tip: [104, 40] }; OFK.sky(q, T, S, C, W, cy); ofuSparks(q, T * 1.3 + k * 0.6, 40, 3551, { speed: 130 });
    const [hx, hy] = A.hilt, [tx, ty] = A.tip, L = Math.hypot(tx - hx, ty - hy), c = (tx - hx) / L, s = (ty - hy) / L, f = lerp(-20, L + 30, easeIn(clamp(d / 0.6, 0, 1)) * 0.5 + 0.5 * clamp(d / 0.6, 0, 1)), P = (l, w) => [hx + ox + c * l - s * w, hy + oy + s * l + c * w];
    if (!Knight.draw(q, 'steel:0', ox, oy)) ofuKn(q, 'tall', 0, ox, oy); OFK.clip(q, g => { for (let i = 0; i <= 20; i++) { const w = -70 + 7 * i, p = P(f + 16 * (Duo.nz(i * 0.7, T * 14) - 0.5), w); if (i) g.lineTo(...p); else g.moveTo(...p); } g.lineTo(...P(-400, 700)); g.lineTo(...P(-400, -700)); g.closePath(); }); ofuKn(q, 'tall', Math.floor(T * 12) % 4, ox, oy); q.restore();
    this.tiny(q, S, W, [[hx + ox - 40, hy + oy - 1, 'ready'], [hx + ox - 24, hy + oy - 7, 'ready'], [hx + ox + 14, hy + oy - 20, 'ready', true, -1], [hx + ox + 30, hy + oy - 27, 'ready', true, -1], [hx + ox + 44, hy + oy - 33, 'ready', true, -1]], 0.46);
    if (f < L + 26) { const a = P(Math.max(0, f - 74), 0), b = P(Math.min(L, f), 0), x0 = Math.max(-8, Math.min(a[0], b[0]) - 60), y0 = Math.max(-8, b[1] - 70), x1 = Math.max(a[0], b[0]) + 60, y1 = Math.min(AH + 8, a[1] + 30); if (y1 - y0 > 8) Duo.cel(q, 'ofkUp', T, 30, x0, y0, x1 - x0, y1 - y0, null, { paint: (g, t) => Duo.blaze(g, [[a[0], a[1], 9, b[0], b[1], 15, 1], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), 13, b[0], b[1], 11, 1]], x0, y0, x1 - x0, y1 - y0, 44, t, 9, {}) }); }
    OFE.leap(q, 'ofkLp', T, tx + ox + c * 4, ty + oy + s * 4, d - 0.55, 0.6, 14, Math.atan2(s, c));
  },
});
