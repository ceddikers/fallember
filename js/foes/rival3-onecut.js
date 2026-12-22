'use strict';
// (2026-12-22) ONE CUT, WON CLEAN. The last blow of the Rival's third duel, staged in six beats (One-Cut-Finale-Plan.txt):
//   1. the camera down at sword height, him settling into his stance, a thin gold light running along Ash's blade
//   2. one beat of ink: the two of them black on ivory, only the crossing blades in colour
//   3. the swing travels, lower left to upper right, a torn brushstroke that rips the storm open round the moon, then
//      thins to a hairline across it
//   4. half a second of nothing: the rain hangs, no music. Ash lowers his sword, and it clicks
//   5. the click splits the moon: the upper half slides, molten gold in the gap; the wind of it takes splinters off the
//      boards and throws the rain sideways, and the thunder comes late
//   6. the Rival's blade dips, his fingers loosen, his knee hits the wet boards. The split moon lies in the puddle until
//      the ripples get to it, and the rain comes back
// Only how it looks and sounds, and how long the fight waits before it ends. The guard, its window, the draw, the loss and
// every number are as they were (js/foes/rival3-moves.js). Reduced motion: no flash, no camera, no slowed clock; the moon
// opens and parts gently. ?boost=old in the address plays it as it was (js/boost.js).
const OCW = {
  ink: 0.034, swing: [0.034, 0.3], sky: [0.1, 0.5], thin: [0.3, 0.62], lower: 0.98, click: 1.2, split: [1.27, 2.05],          // (seconds after the blades cross, on the fight's clock)
  dip: 2.3, loose: 2.72, knee: 3.25, rain: 3.7, end: 5.4, shut: 6.4,
  X: 320, moon: { x: 470, y: 126, r: 74 }, lx: 464, ly: 148, m: 0.8,          // the moon, and the line through it (up m for each 1 across)
  box: { x: 292, y: -10, w: 356, h: 224 },          // the piece of sky it tears open
  slide: 44, gap: 9,
};
const OneCut = {
  on() { return typeof BOOST === 'undefined' || BOOST; },
  calm() { return Settings.motion === 'reduced'; },
  // the won cut this fight is in, or ended on
  of(F) { const a = F && (F.act || F.lastAct); return a && a.ocw != null ? a : null; },
  s(F) { const a = this.of(F); return a ? F.t - a.ocw : -1; },
  tail: [[2.3, 'ocHold', 0.6], [2.62, 'ocDip', 0.3], [2.98, 'ocLoose', 0.3], [3.25, 'ocKnee', 0.2, 'in'], [3.9, 'ocKnee2', 0.5]],

  // ---------------------------------------------------------------- the clock, the camera, the dark
  rate(a, t) {
    const s = t - a.ocw; if (a.ocw == null || s < 0 || this.calm()) return 1;
    return s < OCW.ink ? 0.2 : s < 0.28 ? 0.46 : s < 0.44 ? lerp(0.46, 1, smooth((s - 0.28) / 0.16)) : s > OCW.knee && s < OCW.knee + 0.3 ? 0.6 : 1;
  },
  // [seconds, where]: the run up to the cut (all of it the same whichever way it goes), then the win
  lead(h, r, uy, L, C) {
    const W = { x: AW / 2, y: AH / 2 + 10, z: 1.05 }, him = { x: r.x - 8, y: uy - 24, z: 2.35 }, him2 = { x: r.x - 10, y: uy - 23, z: 2.6 }, ash = { x: h.x + 8, y: uy - 25, z: 2.6 }, ash2 = { x: h.x + 8, y: uy - 22, z: 3.05 };
    return [[0.4, null], [1.4, W], [2.5, W], [3.0, him], [3.4, him2], [3.8, ash], [L - 0.36, ash2], [L - 0.13, C]];
  },
  cam(r, uy, L, duel) {
    const w = { x: 338, y: 190, z: 1.06 }, w2 = { x: 352, y: 184, z: 1.1 }, w3 = { x: 356, y: 180, z: 1.13 }, p = { x: 366, y: 172, z: 1.19 }, n = { x: r.x - 22, y: uy - 20, z: 2.35 }, n2 = { x: r.x - 26, y: uy - 15, z: 2.6 };
    return [[L, duel], [L + 0.05, duel], [L + 0.32, w], [L + 0.62, w2], [L + OCW.click + 0.05, w3], [L + 1.4, p], [L + 2.12, p], [L + 2.6, n], [L + 4.6, n2], [L + OCW.end - 0.5, n2], [L + OCW.end + 0.2, w], [99, w]];
  },
  // reduced motion: one slow step back, so the whole moon is in the picture
  still(c, s) { const k = smooth(s / 1.4) * (1 - smooth((s - OCW.end + 0.6) / 1.2)); return { x: lerp(c.x, 338, k), y: lerp(c.y, 190, k), z: lerp(c.z, 1.06, k) }; },
  dark(s) { return this.calm() || s < 0 ? 0 : s < 0.1 ? 0.5 : lerp(0.5, 0.16, smooth((s - 0.1) / 0.3)); },

  // ---------------------------------------------------------------- Ash: the swing held at the end of it, then the blade let down
  body(p, s) {
    if (typeof ashPose === 'undefined' || typeof gcFlat === 'undefined') return p;
    const P = this.P || (this.P = {
      held: gcFlat(ashPose([12, 7, 6], [18, -5, 0, 4], [27, -2, 92], [-0.12, 0.72], -0.62, [-6, 14, 66]), { adv: 0, air: 0 }),
      down: gcFlat(ashPose([3, 13, 2], [10, -8], [17, 9, 50], [-0.16, -0.86], -0.2, [-3, -11, 50]), { adv: 0, air: 0 }) });
    const k = smooth((s - 0.1) / 0.22); if (k <= 0) return p;
    let o = poseMix(p, P.held, k);
    const d = clamp((s - OCW.lower) / (OCW.click - OCW.lower), 0, 1), j = bump(s, OCW.click, 0.14);
    if (d > 0) o = poseMix(o, P.down, d * d);
    o.bPitch += 0.09 * j; o.adv = 0; o.leanF += 0.02 * Math.sin(s * 2.6) * k; return o;
  },

  // ---------------------------------------------------------------- the span under it
  span(S, t) {
    const a = this.of(View.F); if (!a || this.calm()) return; const s = t - a.ocw, d = s - OCW.split[0]; if (d < 0) return;
    S.bob += 7 * Math.exp(-d * 4) * Math.cos(d * 19); S.tilt += 5 * Math.exp(-d * 3) * Math.sin(d * 13);
    if (!a.ocwSwing) { a.ocwSwing = true; for (let i = 0; i < S.n; i++) S.swing[i] = t + Math.abs(S.x(i) - OCW.X) / 900; }
  },

  // ---------------------------------------------------------------- the sky torn open, and the moon in it. One canvas, painted again only while something in it moves
  prep() {
    if (this.N) return; const B = OCW.box, M = OCW.moon, n = B.w * B.h, N = this.N = new Float32Array(n), Z = this.Z = new Uint8Array(n), R = M.r, Q = this.moonT = new Uint8Array((2 * R + 1) ** 2).fill(255);
    for (let j = 0; j < B.h; j++) for (let i = 0; i < B.w; i++) { N[j * B.w + i] = 0.8 * flbNoise(i / 44, j / 27, 8101) + 0.2 * flbNoise(i / 13, j / 8, 8103) - 0.5; const h = hash2(i, j, 8105); Z[j * B.w + i] = h < 0.0016 ? 2 : h < 0.006 ? 1 : 0; }
    const holes = [[-22, -20, 13], [18, -30, 9], [30, 8, 12], [-34, 14, 8], [4, 34, 11], [-8, 6, 6], [40, -14, 6], [-46, -8, 6], [20, 48, 6]];
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x, y) / R; if (d > 1) continue;
      let v = 3.15 - 1.5 * Math.pow(d, 5) - 0.55 * (x + y) / R; const sea = flbNoise(x / 25 + 9, y / 19 + 4, 8107) * 0.7 + flbNoise(x / 9, y / 8, 8109) * 0.3; if (sea > 0.52) v -= 0.6 + 2.6 * (sea - 0.52);
      for (const [hx, hy, hr] of holes) { const q = Math.hypot(x - hx, y - hy) / hr; if (q < 1) v += (q > 0.76 ? 0.75 : -0.5) * ((x - hx) + (y - hy) > 0 ? 1 : -0.6); }
      Q[(y + R) * (2 * R + 1) + x + R] = clamp(Math.round(v + (bayer(x & 3, y & 3) - 0.5) * 0.9), 0, 4);
    }
    const c = this.c = document.createElement('canvas'); c.width = B.w; c.height = B.h; this.g = c.getContext('2d'); this.img = this.g.createImageData(B.w, B.h); this.px = new Uint32Array(this.img.data.buffer);
    this.K = { moon: ['#4a2a3a', '#7e4c46', '#b0764e', '#cf9c62', '#e2bd82'].map(PK), sky: ['#090b1e', '#101432', '#1d1e46', '#352a54', '#543c58'].map(PK), rim: ['#8a7078', '#5e5474', '#414268', '#2c3356'].map(PK), star: ['#6f7cb0', '#dfe4f6'].map(PK), seam: ['#fff0c4', '#ffb23c', '#e0561c', '#4a1016', '#180610'].map(PK) };
  },
  // how it stands s seconds in: opening by, how far the upper half has slid, how wide the gap is
  at(s) {
    const calm = this.calm(), S0 = OCW.split[0], shut = smooth((s - OCW.shut) / 2.6), n = calm ? smooth((s - S0) / 1.6) : 0, u = clamp((s - S0) / (OCW.split[1] - S0), 0, 1), slip = calm ? n : 0.08 * easeOut(clamp(u / 0.12, 0, 1)) + 0.92 * smooth((u - 0.16) / 0.84);
    return { s, shut, slide: Math.round(OCW.slide * (calm ? 0.5 : 1) * slip), gap: OCW.gap * (calm ? n : easeOut(clamp(u / 0.3, 0, 1))) };
  },
  paint(o) {
    const key = [Math.min(o.s, 0.9).toFixed(3), o.shut.toFixed(2), o.slide, o.gap.toFixed(1)].join(); if (key === this.key) return; this.key = key;
    const { x: bx, y: by, w, h } = OCW.box, M = OCW.moon, R = M.r, D = 2 * R + 1, m = OCW.m, c = 1 / Math.hypot(1, m), si = m * c, K = this.K, P = this.px, N = this.N, Z = this.Z, calm = this.calm(), hair = o.s > 0.24;
    const sx = -c * o.slide, sy = si * o.slide;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i, x = bx + i, y = by + j, ex = x - OCW.lx, ey = y - OCW.ly, u = ex * c - ey * si, dn = -(ey * c + ex * si);          // (along the cut, up to the right; and above it)
      const k = easeOut(clamp((o.s - OCW.sky[0] - (u + 180) / 360 * 0.14) / (calm ? 0.9 : 0.34), 0, 1)) * (1 - o.shut), e = Math.hypot(u / 192, (dn - 12) / 122) + N[n] * 0.62 - k * 1.0 + (i < 54 ? 0.9 * (1 - i / 54) ** 2 : 0);          // (the last: it closes before the side of the canvas, so no straight edge shows)
      if (e > 0 || k <= 0.02) { P[n] = k > 0.02 && e < 0.3 && bayer(x, y) > e / 0.3 - 0.1 ? K.rim[Math.min(3, Math.floor(e / 0.06 + (bayer(y, x) - 0.5) * 0.9 + 0.3))] : 0; continue; }
      const g = o.gap * Math.sqrt(Math.max(0, 1 - Math.abs(u) / 178));
      if (g > 0.6 && dn >= 0 && dn <= g) { const lo = dn, up = g - dn; P[n] = lo < 1.1 ? K.seam[0] : lo < 2.1 ? K.seam[1] : up < 1.1 ? K.seam[1] : up < 2 ? K.seam[2] : lo < 3.4 ? K.seam[3] : K.seam[4]; continue; }
      if (hair && g <= 0.6 && Math.abs(dn) < 0.62 && Math.abs(u) < 170) { P[n] = K.seam[Math.abs(u) < 96 ? 0 : 1]; continue; }
      let X = x, Y = y; if (dn > 0 && o.slide) { X = x - sx + si * g; Y = y - sy + c * g; }
      const px = Math.round(X - M.x), py = Math.round(Y - M.y), q = px * px + py * py;
      if (q <= R * R) { const v = Q255(this.moonT[(py + R) * D + px + R]); if (v >= 0) { P[n] = K.moon[v]; continue; } }
      const d = Math.sqrt(q) - R, a = Math.round(clamp(4.1 - d / 15 + (bayer(x, y) - 0.5) * 0.9, 0, 4)), z = d > 14 ? Z[n] : 0; P[n] = z ? K.star[z - 1] : K.sky[a];
    }
    this.g.putImageData(this.img, 0, 0);
  },
  // drawn behind the bridge, its posts and its chains
  sky(q) {
    const a = this.of(View.F); if (!a) return; const s = View.F.t - a.ocw; if (s < OCW.sky[0] || s > OCW.shut + 2.7) return;
    this.prep(); const o = this.at(s); this.paint(o); q.drawImage(this.c, OCW.box.x, OCW.box.y);
    // what runs out of the gap: molten drops, and pieces of the moon
    const d = s - OCW.split[0]; if (d <= 0 || d > 2.6 || this.calm()) return; const c = 1 / Math.hypot(1, OCW.m), si = OCW.m * c, T = ['#fff0c4', '#ffb23c', '#e0561c', '#8a2418'];
    for (let i = 0; i < 44; i++) {
      const H = k => hash2(i, k, 8111), b = d - 0.08 - H(1) * 1.1; if (b < 0 || b > 1.1) continue; const u = (H(2) - 0.5) * 132, x = OCW.lx + u * c - (8 + 14 * H(3)) * b, y = OCW.ly - u * si + 6 * b + (70 + 50 * H(4)) * b * b, l = 1 + Math.round(5 * b * H(5)), k = Math.min(3, Math.floor(b * 3.2)); if (y > 214) continue;
      q.fillStyle = T[k]; q.fillRect(Math.round(x), Math.round(y - l), i % 4 ? 1 : 2, l + 1);
    }
  },

  // ---------------------------------------------------------------- the rain: it runs down, hangs, is thrown sideways, and falls again
  rain(q, wall) {
    const s = this.s(View.F), R = this.R || (this.R = { t: wall, at: wall, x: 0 }), dt = clamp(wall - R.at, 0, 0.1); if (R.t0 == null || s < R.s0) { R.t = wall; R.t0 = 1; } R.at = wall; R.s0 = s;
    const calm = this.calm(), stop = calm ? 0 : smooth((s - 0.08) / 0.4) * (1 - smooth((s - 2.5) / 0.9)); R.t += dt * (1 - stop);
    const hush = stop, blow = calm ? 0 : s - OCW.split[0], n = Math.round(46 + 90 * smooth((s - 0.2) / 0.4));
    for (let i = 0; i < n; i++) {
      const H = k => hash2(i, k, 2209), u = (R.t * (1 + H(1)) * 1.4 + H(2)) % 1; let x = H(3) * (AW + 120) - u * 80, y = -20 + u * (AH + 40), l = 7, k = 0;
      const b = blow - Math.abs(x - OCW.X) / 1100;
      if (b > 0 && s < 2.5) { k = easeOut(clamp(b / 0.55, 0, 1)); const d = x < OCW.X ? -1 : 1, z = 250 * k * (0.6 + 0.8 * H(4)), w = Math.round(3 + 26 * (1 - k)); if (k > 0.97) continue; q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? '#8c9ccc' : '#e6ecff'; for (let j = 0; j < w; j++) q.fillRect(Math.round(x + d * (z - j)), Math.round(y - 10 * k + j * 0.12), 1, 1); q.globalAlpha = 1; continue; }
      if (s > 2.0 && s < 2.5) continue;
      const far = s >= 2.5 ? smooth((s - 2.5) / 0.6) : 1; q.globalAlpha = far; q.fillStyle = i % 4 ? 'rgba(140,160,208,0.4)' : 'rgba(214,226,255,0.55)'; l = Math.round(lerp(7, 3, hush));
      for (let j = 0; j < l; j++) q.fillRect(Math.round(x + j * 0.22), Math.round(y + j), 1, 1);
      if (hush > 0.6) { q.fillStyle = i % 3 ? '#a8b6de' : '#f2f5ff'; q.fillRect(Math.round(x + 0.6), Math.round(y + l), i % 5 ? 1 : 2, 1); } q.globalAlpha = 1;
    }
  },

  // ---------------------------------------------------------------- one beat of ink
  frame(g, V, a) {
    const v = V.of(a.actor), h = V.of(a.target); if (!v || !h) return; const y = a.actor.y, X = OCW.X, I = '#0d0812', L = [];
    g.save(); g.fillStyle = '#b3a37e'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
    // the paper: one wash of the swing to come, and the boards as a dry brush of ink
    g.fillStyle = '#9a8864'; for (let i = 0; i < 150; i++) { const k = i / 150, r = hash2(i >> 1, 1, 8121), x = X - 130 + 260 * k, w = 26 * Math.sin(Math.PI * Math.pow(k, 0.7)) * (0.7 + 0.5 * r); g.fillRect(Math.round(x), Math.round(y - 6 - 74 * k * k - w), 2, Math.round(w * 1.7)); }
    g.fillStyle = I; for (let r = 0; r < 10; r++) for (let i = 0; i < 26; i++) { const H = k => hash2(i, r * 7 + k, 8123); if (H(1) > 0.94 - r * 0.075) continue; g.fillRect(Math.round(X - 150 + i * 12 + 7 * H(2)), y + 1 + r, Math.round(6 + 10 * H(3)), 1); }
    for (let i = 0; i < 34; i++) { const H = k => hash2(i, k, 8125), A = -0.5 - 2.2 * H(1), d = 18 + 62 * H(2) * H(2), s = H(3) < 0.2 ? 3 : H(3) < 0.55 ? 2 : 1; g.fillRect(Math.round(X + Math.cos(A) * d), Math.round(y - 30 + Math.sin(A) * d * 0.7), s, s); }
    for (const [o, x] of [[v, X + 25], [h, X - 25]]) { const m = Object.create(o); m.x = x; if (typeof mrlSil === 'function') mrlSil(g, m, I, 1); if (o.art.edge && o.p) { const E = o.art.edge(o.p), d = o.flip ? -1 : 1; L.push(E.map(e => ({ x: x + d * e.x, y: o.y + (o.lift || 0) + e.y }))); } }
    // the blades, the only colour in it
    const blade = ([p, q], T, k) => { const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, ex = q.x + dx / l * k, ey = q.y + dy / l * k, nx = -dy / l, ny = dx / l; for (const [w, c] of T) { g.fillStyle = c; g.beginPath(); g.moveTo(p.x - nx * w, p.y - ny * w); g.lineTo(lerp(p.x, ex, 0.55) - nx * w, lerp(p.y, ey, 0.55) - ny * w); g.lineTo(ex, ey); g.lineTo(lerp(p.x, ex, 0.55) + nx * w, lerp(p.y, ey, 0.55) + ny * w); g.lineTo(p.x + nx * w, p.y + ny * w); g.fill(); } };
    const up = (E, d, r) => [{ x: X - d * 17, y: E[0].y + 3 }, { x: X + d * 27, y: E[0].y - r }];          // (each point past the other's, so they cross over the middle)
    if (L[0]) blade(up(L[0], -1, 21), [[4, '#6a3c08'], [2.6, '#c8861c'], [0.9, '#f0cc70']], 6); if (L[1]) blade(up(L[1], 1, 17), [[3.4, '#4a0614'], [2.2, '#b81a26'], [0.8, '#e88a78']], 6);
    g.restore();
  },

  // ---------------------------------------------------------------- when each thing happens
  cross(V, a, t, { shake, snd }) {
    a.ocw = t; const y = a.actor.y; if (!this.calm() && typeof PressFeel !== 'undefined') PressFeel.blows = [];          // (the ink is the flash of contact)
    Fx.list = Fx.list.filter(e => e.type !== 'rv3PassSky' && e.name !== 'rv3PassSky'); snd('ocInk', t); snd('rv3Pass', t);
    Fx.kind('ocStroke', { y, floor: true, t0: t + OCW.swing[0], life: 0.62, seed: 5 }); if (!this.calm()) shake(t + OCW.ink, 4, 0.2);
    Fx.sparks({ x: OCW.X, y: y - 34, dx: 1, dy: -0.6, n: 26, speed: 250, t0: t + OCW.ink, tones: RV3_FIRE }); Fx.sparks({ x: OCW.X, y: y - 34, dx: -1, dy: -0.3, n: 14, speed: 200, t0: t + OCW.ink, tones: RV_TONES });
  },
  fx(V, a, t, due, { light, shake, snd }) {
    if (t < a.ocw + 0.16) Fx.list = Fx.list.filter(e => e.t0 < a.ocw - 0.3 || !['star', 'cut', 'burst', 'ring', 'flare'].includes(e.type));          // (a clean block's own stars would stand in front of it)
    const T = a.ocw, u = a.actor, y = u.y, v = V.of(u), h = V.of(a.target), at = (k, s, f) => { if (due('ocw' + k, T + s)) f(T + s); }, calm = this.calm(), B = v.rvBlade, X = o => (v.flip ? v.x - o.x : v.x + o.x);
    at('sw', OCW.ink, s => { snd('ocSwing', s); light(OCW.X, y - 40, 60, 0.2, s, 0.3, [255, 150, 90]); });
    at('ck', OCW.click, s => { snd('ocClick', s); const b = V.bladeAt(h); Fx.kind('ocGlint', { x: b.x, y: b.y + 4, t0: s, life: 0.26 }); });
    at('sp', OCW.split[0], s => { snd('ocSplit', s); snd('ocGust', s + 0.04); light(OCW.lx - 50, OCW.ly + 44, 60, 0.22, s, 0.6, [255, 150, 60]); if (calm) return; shake(s, 6, 0.42); Fx.kind('ocWave', { x: OCW.X, y, t0: s, life: 1.25, seed: 9 }); Fx.kind('ocGust', { x: OCW.X, y, floor: true, t0: s, life: 0.7, seed: 3 }); });
    at('th', OCW.split[0] + 0.42, s => { snd('rvThunder', s); snd('rvBoom', s + 0.03); if (!calm) { shake(s, 3, 0.5); BridgeSky.flash(s, 150, 0.8); } });
    at('ds', OCW.split[1] - 0.05, s => { if (!calm) shake(s, 2.4, 0.2, { down: true }); snd('ocRest', s); });
    at('pd', 1.9, s => Fx.kind('ocPuddle', { x: v.x - 32, y: y + 7, kx: v.x - 3, knee: OCW.knee - 1.9, floor: true, t0: s, life: 7, seed: 2 }));
    at('go', OCW.dip + 0.1, s => { if (B) Fx.kind('rv3Out', { x0: X(B.a), y0: v.y + v.lift + B.a.y, x1: X(B.b), y1: v.y + v.lift + B.b.y, t0: s, life: 2.2 }); snd('rv3Gone', s); });
    at('ls', OCW.loose + 0.22, s => { snd('ocTip', s); if (B) Fx.sparks({ x: X(B.b), y: y - 1, dx: -0.4, dy: -1, n: 5, speed: 70, t0: s, tones: RV_TONES }); });
    at('kn', OCW.knee, s => { snd('ocSplash', s); snd('rvLand', s); Fx.kind('ocSplash', { x: v.x - 3, y: y + 1, t0: s, life: 0.75, seed: 4 }); if (!calm) shake(s, 2.2, 0.18, { down: true }); });
    for (let i = 0; i < 4; i++) at('rn' + i, OCW.rain + i * 1.2, s => Sfx.play('cnRain', Math.max(0, s - t), { g: 0.8 + 0.2 * i }));
  },
};
const Q255 = v => (v === 255 ? -1 : v);

// ================================================================ the effects. Whole pixels
// the swing: one brushstroke from the lower left, through the crossing, up into the sky. White along its middle, gold, then
// a torn crimson edge, dry where the brush ran out; gold threads peel off it. Then it goes, thick to nothing, from its tail
function ocAt(k) { const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k; return [a * 40 + b * 291 + c * 650, a * 330 + b * 349 - c * 20]; }
FX_KINDS.ocStroke = (q, e, u, dt) => {
  const calm = OneCut.calm(), go = calm ? smooth(dt / 0.5) : easeOut(clamp(dt / (OCW.swing[1] - OCW.swing[0]), 0, 1)), off = smooth((dt - 0.2) / 0.38), n = 330, T = ['#ffe6b4', '#e08c34', '#c23a1c', '#94142a', '#4a0a20'];
  for (let i = Math.floor(n * off * 0.9); i < n * go; i++) {
    const k = i / n, [x, y] = ocAt(k), [x2, y2] = ocAt(k + 0.004), l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l;
    const w = (calm ? 5 : 15) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + k * 0.86)), 0.8) * Math.min(1, (go - k) * 9 + 0.12) * (1 - 0.93 * off), dry = 0.3 + 0.75 * Math.pow(1 - Math.min(1, k * 1.9), 2) + 0.55 * off;
    for (let j = -w * 1.15; j <= w; j += 1.3) {
      const f = Math.abs(j + w * 0.12) / Math.max(0.6, w), row = Math.round(j / 1.6 + 40), hair = 0.6 * hash2(row, 1, e.seed) + 0.4 * hash2(row, Math.floor((i + 40 * hash2(row, 3, e.seed)) / 52), e.seed + 1); if (f > 0.24 && hair < dry * (0.35 + 0.75 * f)) continue; if (f > 0.86 && hash2(i >> 1, Math.round(j), e.seed + 2) < 0.45) continue;
      q.fillStyle = T[f < 0.13 ? 0 : f < 0.27 ? 1 : f < 0.5 ? 2 : f < 0.84 ? 3 : 4]; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 2, 2);
    }
  }
  // the threads: long, thin, bending away from it as they cool
  if (!calm) for (let i = 0; i < 30; i++) {
    const H = k => hash2(i, k, 8131), k0 = 0.06 + 0.8 * H(1), b = dt - k0 * 0.2; if (b < 0 || b > 0.52) continue; const s = i % 2 ? 1 : -1, len = 0.05 + 0.1 * H(2); q.globalAlpha = b > 0.36 ? 0.5 : 1; let p = null;
    for (let j = 0; j <= 7; j++) { const g = j / 7, [x, y] = ocAt(k0 + len * g), o = s * (7 + (18 + 46 * H(3)) * easeOut(b / 0.52) * (1 - g) * (1 - g)), P = [Math.round(x - o * 0.62), Math.round(y - o * 0.78)]; if (p) fxLine(q, p[0], p[1], P[0], P[1], b < 0.14 ? '#fff0c0' : b < 0.32 ? '#f0b040' : '#a85a24'); p = P; } q.globalAlpha = 1;
  }
  if (go < 1 && !calm) { const [x, y] = ocAt(go); pfSpark(q, x, y, 12, 9, ['#c01c2c', '#f2652a', '#ffc860', '#fff3d2', '#ffffff']); }
};
// the gold light running along Ash's blade before it, hilt to point
FX_KINDS.ocGleam = (q, e, u) => {
  const v = e.v; if (!v || !v.p || !v.art.edge) return; const [a, b] = v.art.edge(v.p), d = v.flip ? -1 : 1, k = smooth(u / 0.8), X = f => v.x + d * lerp(a.x, b.x, f), Y = f => v.y + (v.lift || 0) + lerp(a.y, b.y, f) - 1;
  for (let i = 0; i <= 30; i++) { const f = i / 30, w = Math.max(0, 1 - Math.abs(f - k) / 0.42) * (f > k ? 0.4 : 1); if (w > 0.12) fxPx(q, Math.round(X(f)), Math.round(Y(f)), w > 0.8 ? '#fff6d6' : w > 0.45 ? '#ffc860' : '#c07a28'); }
  const s = Math.round(1 + 4 * Math.sin(Math.PI * clamp((u - 0.62) / 0.38, 0, 1))); if (u > 0.62) { const x = Math.round(X(1)), y = Math.round(Y(1)); for (let i = -s; i <= s; i++) { fxPx(q, x + i, y, i ? '#ffd890' : '#ffffff'); fxPx(q, x, y + i, i ? '#ffd890' : '#ffffff'); } }
};
FX_KINDS.ocGlint = (q, e, u) => { const s = Math.round(7 * (1 - u)), x = Math.round(e.x), y = Math.round(e.y); for (let i = -s; i <= s; i++) { fxPx(q, x + i, y, Math.abs(i) < 2 ? '#ffffff' : '#ffe2a0'); if (Math.abs(i) < s * 0.6) fxPx(q, x, y + i, Math.abs(i) < 2 ? '#ffffff' : '#ffe2a0'); } };
// the wind of the moon coming apart: a low wall of spray running out both ways along the boards
FX_KINDS.ocGust = (q, e, u, dt) => {
  const R = 350 * easeOut(u), fade = 1 - smooth((u - 0.5) / 0.5);
  for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const H = k => hash2(i, k + (s > 0 ? 9 : 0), 8141), z = H(1) * 2 - 1, r = R - H(2) * H(2) * 70, x = e.x + s * r, y = e.y + 10 + z * 44, h = (4 + 20 * H(3)) * (1 - (R - r) / 80) * (0.5 + 0.5 * fade); if (bayer(i, Math.floor(dt * 30)) > fade) continue; q.fillStyle = i % 4 === 0 ? '#c8d2ee' : i % 2 ? '#7382ac' : '#48547e'; for (let j = 0; j < h; j++) q.fillRect(Math.round(x - s * j * 0.5), Math.round(y - j), 1, 1); }
};
// splinters off the boards as it goes by under them
FX_KINDS.ocWave = (q, e, u, dt) => {
  for (let i = 0; i < 84; i++) {
    const H = k => hash2(i, k, 8143), s = i % 2 ? 1 : -1, r = 20 + 300 * H(1), b = dt - 0.7 * (1 - Math.sqrt(1 - Math.min(0.98, r / 350))), life = 0.45 + 0.35 * H(2); if (b < 0 || b > life) continue;
    const up = 90 + 110 * H(3), x = e.x + s * (r + (110 + 90 * H(4)) * b), y0 = e.y + 8 + (H(5) * 2 - 1) * 42, y = y0 - up * b + 260 * b * b; if (y > y0 + 2) continue; const a = b * (7 + 9 * H(6)) * s + i, l = 2 + 7 * H(7) * H(7), c = Math.cos(a), z = Math.sin(a) * 0.7;
    fxLine(q, Math.round(x - c * l), Math.round(y - z * l), Math.round(x + c * l), Math.round(y + z * l), H(8) < 0.25 ? '#c79a72' : H(8) < 0.65 ? '#7e5a4c' : '#4a3644'); if (l > 5) fxLine(q, Math.round(x - c * l), Math.round(y - z * l) + 1, Math.round(x + c * l * 0.5), Math.round(y + z * l * 0.5) + 1, '#33242e');
  }
};
// the puddle he kneels in, and the split moon lying in it until the ripples get there
FX_KINDS.ocPuddle = (q, e, u, dt) => {
  const rx = 58, ry = 11, on = smooth(dt / 0.5) * (1 - smooth((u - 0.86) / 0.14)), k = dt - e.knee, R = k > 0 ? 92 * easeOut(clamp(k / 1.9, 0, 1)) : -1, calm = OneCut.calm(), S = OneCut.px, B = OCW.box, C = OneCut.wet = OneCut.wet || new Map();
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2) * (0.92 + 0.16 * hash2(j, 1, 8151)));
    for (let i = -w; i <= w; i++) {
      const x = Math.round(e.x + i), y = Math.round(e.y + j); if (bayer(x, y) > on) continue;
      const dx = x - e.kx, d = Math.hypot(dx, (y - e.y + 4) * 3.4), wave = R > 0 && d < R ? Math.sin((R - d) * 0.5) * Math.exp(-(R - d) / 34) : 0, past = R > 0 && d < R ? clamp((R - d) / 26, 0, 1) : 0;
      let c = j === -ry || i === -w || i === w ? '#3e4a72' : j < -ry + 3 ? '#1c2444' : '#141a34'; if (wave > 0.42) c = '#8c9ac4'; else if (wave < -0.5) c = '#0c1024';
      // the hole in the sky and the cut moon in it, upside down and flat, broken up where the ripples have been
      const X = Math.round(OCW.moon.x - 14 + (i + 22 + (calm ? 0 : wave * 6)) * 4.2) - B.x, Y = Math.round(OCW.moon.y + 8 - j * 9.4) - B.y, v = S && X >= 0 && Y >= 0 && X < B.w && Y < B.h ? S[Y * B.w + X] : 0;
      if (v && Math.abs(wave) < 0.42 && (past < 0.35 || hash2(Math.floor((x + dt * 14) / 3), y, 8153) > past * 1.1)) { let w = C.get(v); if (!w) C.set(v, w = '#' + [v & 255, (v >> 8) & 255, (v >> 16) & 255].map((n, k) => Math.round(Math.min(255, n * 0.86 + [4, 8, 22][k])).toString(16).padStart(2, '0')).join('')); c = w; }
      q.fillStyle = c; q.fillRect(x, y, 1, 1);
    }
  }
};
// his knee in it
FX_KINDS.ocSplash = (q, e, u, dt) => {
  for (let i = 0; i < 40; i++) { const H = k => hash2(i, k, 8161), a = -Math.PI * (0.08 + 0.84 * H(1)), v = 44 + 74 * H(2), b = dt - 0.03 * H(3), x = e.x + Math.cos(a) * v * b * 1.25, y = e.y + Math.sin(a) * v * b + 240 * b * b; if (b < 0 || y > e.y + 6) continue; const l = b < 0.12 ? 3 : i % 3 ? 1 : 2; q.fillStyle = i % 4 === 0 ? '#f2f5ff' : i % 2 ? '#a8b6de' : '#6a7ab0'; q.fillRect(Math.round(x), Math.round(y - l), 1, l + 1); if (i % 5 === 0) q.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
  // the sheet of it, up and out, in the first moment
  if (dt < 0.2) { const k = easeOut(dt / 0.2), h = 13 * Math.sin(Math.PI * Math.min(1, dt / 0.24)); for (let i = -14; i <= 14; i++) { const f = i / 14, y = e.y + 2 - h * (0.4 + 0.6 * Math.abs(f)) * (0.6 + 0.5 * hash2(i, 1, 8163)); q.fillStyle = Math.abs(i) % 3 ? '#8c9ccc' : '#dfe6fb'; q.fillRect(Math.round(e.x + f * 20 * k), Math.round(y), 1, Math.max(1, Math.round(h * 0.3))); } }
};

// ================================================================ into the game
if (typeof View !== 'undefined' && typeof BridgeSpan !== 'undefined' && !BridgeSpan.ocw) {
  BridgeSpan.ocw = true;
  // two poses of his between the cut and his knee: the blade sinking, then hanging from a hand that has let go of it
  if (typeof RV_POSES_ALL !== 'undefined') {
    const P = RV_POSES_ALL;
    P.ocDip = Object.assign({}, P.ocHold, { ff: 13, fb: -12, drop: 7, lean: 3, tip: 13, rEx: 5, rEy: -18, rHx: 11, rHy: -16, wa: 26, lEx: -3, lEy: -16, lHx: -6, lHy: -11, fire: 0.2 });
    P.ocLoose = Object.assign({}, P.ocHold, { ff: 11, fb: -11, drop: 9, lean: 6, tip: 19, rEx: 4, rEy: -16, rHx: 7, rHy: -10, wa: 58, lEx: 0, lEy: -15, lHx: 1, lHy: -8, fire: 0.05 });
  }
  const dr0 = BridgeSpan.draw; BridgeSpan.draw = function (q, t, storm) { if (storm) OneCut.sky(q); return dr0.call(this, q, t, storm); };
  const A = FIELD_ANIM.bridgestorm, tk0 = A.tick, fr0 = A.front;
  A.tick = function (t) { tk0.call(this, t); const s = OneCut.s(View.F); if (s < OCW.sky[0]) return; const k = smooth((s - OCW.sky[0]) / 0.5) * (1 - smooth((s - OCW.shut) / 2.4)); Light.extra.push({ x: OCW.moon.x, y: OCW.moon.y, r: 210, col: [255, 226, 184], a: 0.95 * k }, { x: 430, y: 290, r: 260, ry: 0.42, col: [255, 214, 160], a: 0.4 * k }); };
  A.front = function (q, t) {
    if (!OneCut.of(View.F)) return fr0.call(this, q, t);
    OneCut.rain(q, t); flbDrift(q, flbHaze('brStorm3', 640, 160, '#1a2138', 0.5, 2211, 80), t * 90, 0, 0.45, 318, AH + 10);
  };
  // the storm holds its own lightning until it's done
  const on0 = BridgeSky.on; BridgeSky.on = function (t) { const s = OneCut.s(View.F); if (s < 0 || s > OCW.shut + 2) return on0.call(this, t); const f = BridgeSpan.now(); return this.asked.filter(a => f >= a.at && f < a.at + 0.6).map(a => [a.x, 60, this.env(f - a.at) * a.k]); };
  const im0 = View.drawImpact; View.drawImpact = function (g, t) { im0.call(this, g, t); const a = OneCut.of(this.F); if (a && !OneCut.calm() && t - a.ocw >= 0 && t - a.ocw < OCW.ink) OneCut.frame(g, this, a); };
  // no music from the cut until the fight is over
  if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = View.F, k = d0.call(this); return App.screen !== 'run' && F && F.act && F.act.ocw != null ? 0 : k; }; }
}
Object.assign(SOUNDS, {
  ocInk(S, t) { S.burst(t, { dur: 0.05, f: 1100, q: 0.6, gain: 0.5 }); S.thump(t, { f0: 150, f1: 28, dur: 0.4, gain: 0.7 }); S.ring(t, { f: 1318, dur: 0.7, gain: 0.06, parts: [1, 2.41, 3.87] }); },
  ocSwing(S, t) { S.swish(t, { dur: 0.8, f0: 420, fp: 5200, f1: 1500, q: 1.1, gain: 0.34, peak: 0.45 }); S.swish(t + 0.12, { dur: 0.9, f0: 180, fp: 900, f1: 240, q: 0.6, gain: 0.22, peak: 0.4 }); },
  ocClick(S, t) { S.burst(t, { dur: 0.008, f: 6200, q: 3, gain: 0.24 }); S.ring(t, { f: 3136, dur: 0.6, gain: 0.04, parts: [1, 1.51, 2.7] }); S.burst(t + 0.045, { dur: 0.006, f: 4200, q: 3, gain: 0.1 }); },
  ocSplit(S, t) { S.ring(t, { f: 2349, dur: 1.4, gain: 0.05, parts: [1, 1.5, 2.02, 3.1] }); S.scrape(t + 0.04, { dur: 0.8, f0: 620, f1: 170, q: 0.8, gain: 0.16, flutter: 17, peak: 0.4 }); S.thump(t, { f0: 84, f1: 24, dur: 1.0, gain: 0.7 }); S.ring(t, { f: 98, dur: 2.2, gain: 0.09, parts: [1, 2.02, 2.98] }); },
  ocGust(S, t) { S.swish(t, { dur: 1.0, f0: 220, fp: 1500, f1: 300, q: 0.55, gain: 0.3, peak: 0.25 }); for (let i = 0; i < 9; i++) S.burst(t + 0.06 + i * 0.05, { dur: 0.014, f: 900 + 260 * (i * 7 % 5), q: 2, gain: 0.09 }); },
  ocRest(S, t) { S.thump(t, { f0: 60, f1: 26, dur: 0.6, gain: 0.45 }); S.scrape(t, { dur: 0.2, f0: 260, f1: 140, q: 0.9, gain: 0.08, flutter: 14, peak: 0.2 }); },
  ocTip(S, t) { S.burst(t, { dur: 0.01, f: 3600, q: 2.4, gain: 0.12 }); S.ring(t, { f: 740, dur: 0.7, gain: 0.05, parts: [1, 2.41, 3.9] }); },
  ocSplash(S, t) { S.thump(t, { f0: 120, f1: 44, dur: 0.16, gain: 0.4 }); S.burst(t, { dur: 0.3, f: 2200, f1: 700, q: 0.6, gain: 0.24 }); S.drop(t + 0.09, 880, 0.05); S.drop(t + 0.2, 1240, 0.035); S.drop(t + 0.36, 1020, 0.03); },
});
