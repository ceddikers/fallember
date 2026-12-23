'use strict';
// THE SQUARE, WHOLE (2026-12-24): where the Juggler is met and fought in area 4's harbour town. js/fields-square.js paints the piece of it that fell
// through the wound: broken off along the front, one house cut open, embers for stars. Here it is where it belongs. The paving goes on, there are
// two houses where that one was, and over the quay is the rest of the harbour, with the hill behind the roofs (js/fields-town.js: it has moved again).

const SQ_WHOLE = {
  sky(c) {
    const { put } = c, HZ = 182, P = TWN_SKY.map(PK), N = TWN_N, n = (X, Y) => 0.62 * flbNoise(X / 88 + Y / 30, Y / 9, 4601) + 0.38 * flbNoise(X / 34, Y / 5, 4603);
    for (let y = -c.M; y < 214; y++) for (let x = -c.M; x < AW + c.M; x++) {          // (night, warmer low down over the harbour; thin cloud lit from below; a few stars)
      const k = clamp(y / HZ, 0, 1), cl = n(x, y), un = n(x, y + 3), th = clamp((cl - 0.54) * 6, 0, 1), v = 0.6 + 5.4 * Math.pow(k, 1.9) + 2.2 * Math.exp(-Math.pow((x - 296) / 120, 2)) * Math.pow(k, 3) + th * 0.5 + (th > 0.05 && un < cl - 0.016 ? 1.7 * k + 0.4 : 0) + (bayer(x, y) - 0.5) * 0.9;
      put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]);
      if (th <= 0 && y < 120) { const h = hash2(x, y, 4605); if (h > 0.9978) { put(x, y, PK(hash2(x, y, 4607) < 0.5 ? '#c8d0f0' : '#8088c0')); if (h > 0.9998) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, PK('#6c78b4')); } }
    }
    // the hill behind the roofs
    const HL = N('Hill', '#34406c'); for (let x = 226; x < 372; x++) { const u = (x - 302) / 72, h = 58 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.6) + 8 * Math.exp(-Math.pow((u + 0.4) / 0.15, 2)) + 5 * Math.exp(-Math.pow((u - 0.5) / 0.12, 2)); for (let y = HZ - 26 - h; y < HZ; y++) { const q = (y - HZ + 26 + h) / (h + 26); FL.px(x, y, HL, [u * 0.7, 0.3 - q * 0.8, 0.7], { depth: 0.55, bias: -0.8 + q * 0.7 + Math.sin(q * 9 + u * 3) * 0.3 }); } }
    // the far side of the harbour, small, with its windows lit
    const W = ['#4a6488', '#966066', '#a07e54', '#5c7c70', '#6c5a84'].map((b, i) => N('Far' + i, b)), RF = N('Slate', '#3c4470');
    for (let i = 0; i < 13; i++) {
      const w = 11 + (i % 3), h = 18 + 18 * hash2(i, 1, 4611), gb = 6 + 4 * hash2(i, 2, 4611), R = W[Math.floor(hash2(i, 3, 4611) * 5)], base = HZ + 18, cx = 222 + i * 12.4 + w / 2;
      for (let j = 0; j < h + gb; j++) { const hw = j < h ? w / 2 : w / 2 * (1 - (j - h) / gb); for (let k = -hw; k < hw; k++) FL.px(cx + k, base - j, j >= h ? RF : R, [k / w, j >= h ? 0.5 : -0.2, 0.8], { depth: 0.42, bias: j >= h ? -0.2 : 0.4 - j / h * 1.5 }); }
      for (let a = 0; a < 2; a++) for (let j = 6; j < h - 2; j += 8) if (hash2(i * 2 + a, j, 4613) < 0.72) { const X = Math.round(cx - 3 + a * 4), Y = Math.round(base - j); for (let q = 0; q < 3; q++) for (let p = 0; p < 2; p++) put(X + p, Y - q, PK(q === 2 ? '#fff0c0' : '#f0b05c')); }
    }
    for (let y = HZ - 16; y < HZ + 34; y++) for (let x = 222; x < 372; x++) { const k = clamp((y - HZ + 16) / 40, 0, 1); if (bayer(x, y) < 0.5 * k) fieldShade(c, x, y, 0.45, [255, 214, 140]); }          // (the light coming up out of the harbour)
  },
  // where the other one is cut open: a tall thin house and a wide one with a shop under it
  houses(house, W) {
    house([566, 46, 62, 38], W[3], { brick: true, win: [[573, 104, 9, 15, 'lit', 1], [593, 104, 9, 15, 'dark'], [573, 136, 9, 16, 'dark'], [593, 136, 9, 16, 'lit', 2], [584, 74, 8, 10, 'lit']], band: [128], door: [582, 14, 29], doorR: W[1] });
    house([612, 66, 84, 32], W[1], { win: [[620, 122, 9, 14, 'lit'], [638, 122, 9, 14, 'lit', 1], [620, 160, 13, 19, 'lit', 1], [640, 160, 13, 19, 'lit']], band: [146] });
  },
};
FIELDS.townsquare = {
  ...FIELDS.nightsquare, name: 'The Square', sunCol: [214, 210, 240], amb: [0.6, 0.6, 0.78],
  lit: { ...FIELDS.nightsquare.lit, key: { dir: [-0.35, 0.6, 0.45], col: [158, 168, 228], k: 0.42 }, sky: [82, 96, 160], ground: [96, 72, 88], haze: [52, 60, 104], shadowCol: [12, 12, 42] },
  paint(S) { sqPaint(S, FIELDS.townsquare, SQ_WHOLE); },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.townsquare = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.townsquare = {
  back(q, t) {
    for (let i = 0; i < 22; i++) { const T = 5 + hash2(i, 1, 4621) * 5, u = ((t + hash2(i, 2, 4621) * T) % T) / T, x = 240 + hash2(i, 3, 4621) * 104 + 5 * Math.sin(t * 0.6 + i), y = 196 - u * (30 + 60 * hash2(i, 4, 4621)); q.globalAlpha = 0.8 * Math.sin(Math.PI * Math.min(1, u * 1.1)); faPx(q, x, y, i % 3 ? '#ffdf9c' : '#fffbe4'); } q.globalAlpha = 1;          // (dust going up out of the harbour, lit)
    sqLamps().forEach(([x, y], i) => { const f = Math.sin(t * (1.3 + hash2(i, 1, 2873)) + i * 2.1); if (f > 0.55) { faPx(q, x, y + 2, '#ffffff'); faPx(q, x, y + 3, '#ffffff'); } });
    for (const [i, x, y, w, h] of [[0, 80, 84, 9, 15], [1, 124, 112, 9, 14], [2, 26, 112, 9, 15], [3, 80, 120, 9, 16], [4, 620, 122, 9, 14]]) { const T = 17 + i * 5, u = ((t + i * 6.3) % T) / 2.6; if (u > 1) continue; const X = lerp(x - 4, x + w + 4, u); q.fillStyle = 'rgba(70,28,24,0.75)'; for (let j = 4; j < h; j++) { const r = j < 8 ? 2 : 3, a = Math.max(x, X - r), b = Math.min(x + w, X + r); if (b > a && j !== 6) q.fillRect(Math.round(a), y + j, Math.round(b - a), 1); } }          // (somebody going past behind a window)
  },
  front(q, t) { faAsh(q, t, { seed: 4623, n: 5, near: 0.3, wind: 2, fall: -3, y0: 40, y1: AH, embers: 0 }); },
  glow: FIELD_ANIM.nightsquare.glow,
};
