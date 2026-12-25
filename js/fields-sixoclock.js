'use strict';
// AREA 6 ACT 1, SIX O'CLOCK (2026-12-25, docs/plan/83, section 5): the last sandbar before the beach. Two fields, one place, and they have to line up to the pixel, because Hester's white hand
// leaves cuts in the first one and it's the second one you see through them (js/foes/hester2-fx.js):
//   FIELDS.sixsea   ten minutes before the sun. The tide's out and the sand's wet, so the whole sky's on the floor too
//   FIELDS.sixday   the same sandbar on a bright day
// SIXO holds where things are: hz the far line of the sea, base where the sand starts, sun where it's going to come up.
const SIXO = { hz: 150, base: 178, sun: [512, 150] };
{
  const NS = ['#0a0f30', '#0f163e', '#161e4e', '#20285e', '#30326e', '#48407c', '#684c84', '#905a86', '#bc6e84', '#e08c84', '#f8b48c', '#ffdca8', '#fff4d0'].map(PK), DS = ['#2460bc', '#2f74d0', '#4088e0', '#569cea', '#70b2f2', '#8cc6f8', '#a8d8fc', '#c4e8ff', '#def4ff', '#f2fbff', '#ffffff'].map(PK);
  const pick = (R, v, x, y) => R[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, R.length - 1)], [sx, sy] = SIXO.sun, hz = SIXO.hz;
  // the clouds are in the same places in both: long and thin and a long way off, and one big one on the left
  const cloud = (x, y) => { const k = clamp(y / hz, 0, 1), a = flbNoise(x / 74 + 9, y / (4 + 5 * (1 - k)), 8101), b = flbNoise(x / 26, y / 3.4, 8103), big = Math.exp(-Math.pow((x - 128) / 118, 2) - Math.pow((y - 92 + 12 * flbNoise(x / 20, 2, 8105)) / 25, 2)); return a * 0.62 + b * 0.24 + 0.52 * big + (k > 0.94 ? -0.2 : 0) - 0.05; };
  const sky = day => (x, y) => {
    const k = clamp((y + 8) / (hz + 8), 0, 1), dx = (x - sx) / 250, near = Math.exp(-dx * dx), d = Math.hypot((x - sx) * 0.8, y - sy), c = cloud(x, y), up = cloud(x, y - 2), dn = cloud(x, y + 2.4);
    if (day) { let v = 0.2 + 7.2 * Math.pow(k, 1.5) + 3.2 * Math.exp(-d / 46); if (c > 0.55) { const t = clamp((c - 0.55) * 7, 0, 1); v = Math.max(v, 7.4 + 2.8 * t + (up < c ? 1 : -0.4) - (dn < c - 0.03 ? 1.9 : 0)); } return pick(DS, v, x, y); }
    let v = 0.3 + 4.4 * Math.pow(k, 1.9) + 6.4 * near * Math.pow(k, 2.4) + 4 * Math.exp(-d / 34); if (c > 0.55) { const t = clamp((c - 0.55) * 8, 0, 1), lit = dn < c - 0.015 ? (1.2 + 4.2 * near) * (0.35 + 0.65 * k) : 0; v = lerp(v, 1.2 + 2.6 * k + 1.6 * near * k, 0.75 * t) + lit; }
    const st = hash2(x, y, 8107); if (c < 0.52 && k < 0.62 && st < 0.0042 * (1 - k / 0.62) * (1 - 0.7 * near)) return PK(hash2(x, y, 8109) > 0.6 ? '#ffffff' : '#a4b8ec'); return pick(NS, v, x, y);
  };
  // the beach, at the right, a long way behind her: dunes with grass on. How high it is at x
  const dune = x => { const k = clamp((x - 386) / 270, 0, 1); return k <= 0 ? 0 : Math.pow(k, 0.8) * (22 + 9 * Math.sin(x * 0.021 + 1) + 5 * Math.sin(x * 0.053)) + 2 * flbNoise(x / 9, 1, 8111); };
  const paint = (S, day) => {
    const F = day ? FIELDS.sixday : FIELDS.sixsea, c = fieldCanvas(), { put } = c, M = c.M, SK = sky(day), xs = f => { for (let x = -M; x < AW + M; x++) f(x); }; flMats(); FL.begin(c, F.lit);
    const DU = (day ? ['#7c7844', '#b0a060', '#dcc488', '#f4e4b0', '#fff8dc'] : ['#141634', '#241f46', '#3c2c56', '#6c4464', '#b46c70']).map(PK), GR = (day ? ['#3c5c30', '#5c8440', '#8cb058'] : ['#0a0c22', '#141430', '#4c3454']).map(PK);
    const over = (x, y) => { const h = dune(x), yy = hz + 2 - y; if (yy < h && yy > -4) { const e = h - yy, n = flbNoise(x / 8, y / 4, 8113) - 0.5, sl = dune(x - 3) - dune(x + 3); return DU[clamp(Math.floor((e < 1.4 ? 3.6 : 1.7) + n * 2 + (sl > 0 ? 0.9 : -0.3) + bayer(x, y) * 0.8), 0, 4)]; } return SK(x, y); };
    for (let y = -M; y < hz + 3; y++) xs(x => put(x, y, over(x, y)));
    // grass along the top of the dunes, all leaning in from the sea
    for (let i = 0; i < 260; i++) { const h = k => hash2(i, k, 8115), x = 420 + 236 * Math.pow(h(1), 0.8), y = hz + 2 - dune(x) * (1 - 0.42 * h(2) * h(2)), L = 3 + 6 * h(3) * clamp((x - 410) / 120, 0.3, 1); for (let j = 0; j < L; j++) put(x + j * j * 0.05 * (0.6 + h(4)), y - j, GR[h(5) > 0.72 ? 2 : h(5) > 0.34 ? 1 : 0]); }
    // boats, a long way out on the left, waiting for the tide. Night: each one's a lamp
    const boats = []; for (let i = 0; i < 26; i++) { const h = k => hash2(i, k, 8117), x = 12 + 330 * Math.pow(h(1), 0.9), w = 2 + 4 * h(2); boats.push([x, w, h(3), h(4)]); const y = hz - 1; for (let j = -w; j <= w; j++) { put(x + j, y, PK(day ? '#3c4c70' : '#080a20')); if (Math.abs(j) < w - 1) put(x + j, y + 1, PK(day ? '#2c3a5c' : '#080a20')); } for (let j = 1; j < 3 + 6 * h(3); j++) put(x, y - j, PK(day ? '#5c6c8c' : '#0c0e28')); if (!day) { put(x + 1, y - 2, PK('#ffe4a8')); put(x, y - 2, PK('#ffb860')); } else if (h(4) > 0.5) for (let j = 1; j < 6; j++) for (let q = 1; q < 6 - j; q++) put(x + q, y - j, PK('#f4f8ff')); }
    // ---- the sea, a strip of it, and then the sand: wet, and flat, and all of the above again upside down in it
    const W = (day ? ['#1c7cac', '#2ca0c4', '#54c0d4', '#a4e8e8', '#ffffff'] : ['#0c1236', '#161c4a', '#2c2c60', '#6c4c7c', '#e0a094']).map(PK), sand = (day ? ['#8c6c48', '#b89464', '#dcbc84', '#f4dca8', '#fff4d0'] : ['#151638', '#262348', '#40325a', '#744c6a', '#c08480']).map(PK);
    const glow = x => Math.exp(-Math.pow((x - sx) / 150, 2)), edge = x => SIXO.base - 6 + 4 * Math.sin(x * 0.013 + 2) + 2.6 * Math.sin(x * 0.037) - clamp((x - 400) / 200, 0, 1) * 17;
    for (let y = hz + 1; y < AH + M; y++) { const d = y - hz, z = 60 / (d + 4), v = Math.log(d + 4) * 17; xs(x => {
      const e = edge(x), wx = (x - 320) * z / 16; if (y < e && y >= hz + 3 - (x > 420 ? 3 : 0)) { const n = flbNoise(wx * 1.4, v * 1.7, 8121), wl = Math.sin(v * 1.5 + 2.6 * flbNoise(x / 60, v / 3, 8123)); let q = 0.8 + 1.4 * n + (wl > 0.8 ? 1.3 : 0) + (day ? 0.7 : 1.9 * glow(x)); if (e - y < 1.6) q = 4; else if (e - y < 4 && n > 0.5) q = 3.4; put(x, y, W[clamp(Math.floor(q + bayer(x, y) * 0.8), 0, 4)]); return; }
      if (y < e) return;
      // how dry it is just here. Dry sand's sand. Wet sand's sky
      const n = flbNoise(wx * 0.3 + 30, v * 0.21, 8125) * 0.78 + flbNoise(wx * 1.3, v * 0.6, 8127) * 0.22, dry = clamp((n - 0.565) * 16, 0, 1), rp = Math.sin(v * 2.3 + 3.2 * flbNoise(wx * 0.5, v * 0.3, 8129)), up = clamp(hz - (d - 6) * 0.7 + 2.2 * (flbNoise(x / 34, y / 1.7, 8131) - 0.5) * (1 + d * 0.03), -M, hz + 2);
      if (dry > bayer(x, y)) { put(x, y, sand[clamp(Math.floor(1.1 + (rp > 0.62 ? (day ? 0.8 : 0.35 + 1.5 * glow(x)) : rp < -0.6 ? -0.5 : 0) + 1.6 * (n - 0.62) * 3 + (day ? 1 : 1.6 * glow(x) * (1 - d / 260)) + bayer(x + 3, y + 1) * 0.8), 0, 4)]); return; }
      put(x, y, over(clamp(Math.round(x + (rp > 0.7 ? 1 : 0)), -M, AW + M - 1), Math.round(up))); fieldShade(c, x, y, day ? 0.2 + 0.1 * clamp(d / 200, 0, 1) : (0.26 + 0.26 * clamp(d / 200, 0, 1)) * (1 - 0.6 * glow(x)), day ? [196, 178, 140] : [12, 14, 44]);
      if (rp > 0.95 && flbNoise(wx, v, 8133) > (day ? 0.42 : 0.72 - 0.34 * glow(x))) put(x, y, (day ? W[3] : sand[3])); if (d < 62 && n > 0.55 && n < 0.565 && flbNoise(x / 7, y / 2, 8134) > (day ? 0.5 : 0.74 - 0.5 * glow(x))) put(x, y, day ? sand[4] : glow(x) > 0.3 ? sand[4] : sand[3]); }); }
    // the boats' lamps, in the wet
    if (!day) for (const [x, w, a, b] of boats) for (let j = 0; j < 9; j++) { const y = edge(x) + 2 + j * (2 + 2 * a); if (hash2(j, w * 9, 8135) < 0.6 - j * 0.05) { put(x + (hash2(j, a * 99, 8137) - 0.5) * 3, y, PK(j < 3 ? '#d8985c' : '#7c5468')); void b; } }
    // shells and bits, and one line of feet, coming down from the beach. They stop where she's standing
    for (let i = 0; i < 90; i++) { const h = k => hash2(i, k, 8139), y = 196 + 162 * Math.pow(h(1), 0.8), x = h(2) * AW, s = 0.6 + (y - 196) / 110; if (y > 214 && y < 330 && x > 110 && x < 560 && h(3) > 0.35) continue; put(x, y, day ? sand[4] : sand[4]); if (s > 0.9) { put(x + 1, y, day ? sand[3] : sand[3]); put(x, y + 1, sand[0]); put(x + 1, y + 1, sand[0]); } if (s > 1.5) { put(x - 1, y, sand[3]); put(x, y - 1, sand[4]); } }
    for (let i = 0; i < 13; i++) { const k = i / 12, x = lerp(636, 492, k) + (i & 1 ? 3 : -3), y = lerp(190, 244, Math.pow(k, 1.3)) + (i & 1 ? 2 : -1), r = 1.6 + 2.2 * k; for (let j = -1; j <= 1; j++) for (let q = -r; q <= r; q++) if (Math.abs(q) + Math.abs(j) < r + 0.4) put(x + q, y + j, j < 1 ? sand[0] : sand[3]); }
    // a post that used to have a rope on it, each side
    const WD = matGet('sixPost' + (day ? 'D' : 'N'), day ? '#8c7c68' : '#3c3454', { light: day ? '#fff4d8' : '#ffc8a0', cold: !day }); for (const [X, Y, s, l] of [[44, 214, 1.1, 0.06], [600, 206, 0.9, -0.05], [22, 268, 1.7, 0.03]]) { fieldPool(c, X - (day ? -3 : 12) * s, Y + 1, 12 * s, 2.4 * s, day ? [120, 90, 60] : [8, 8, 30], 0.5); for (let j = -34 * s; j < 2; j++) for (let i = -3.4 * s; i <= 3.4 * s; i++) FL.px(X + i - j * l, Y + j, WD, [i / 3.6 / s, j < -32 * s ? 1 : 0.1, 0.5], { bias: (flbNoise((X + i) / 1.6, (Y + j) / 9, 8141) - 0.5) * 2 + (j < -32 * s ? 1 : 0) + (j > -9 * s ? -1.1 : 0) }); }
    if (!day) for (let y = -M; y < AH + M; y++) xs(x => { const d = Math.hypot((x - 340) / 460, (y - 200) / 250), a = clamp((d - 0.7) * 0.8, 0, 0.42); if (a > 0.03) fieldShade(c, x, y, a, [6, 6, 26]); });
    flToStage(F); F.lanterns = []; F.feet = []; S.bg = c.done(); S.front = fieldCanvas().done();
  };
  const lit = o => Object.assign({ key: { dir: [0.6, 0.35, 0.5], col: [255, 176, 140], k: 0.42 }, sky: [92, 92, 164], ground: [96, 74, 112], amb: 0.62, tint: 0.5, haze: [44, 34, 74], shadowCol: [8, 8, 34], shadowA: 0.5, shadowFrom: [560, 120], points: [] }, o);
  FIELDS.sixsea = { name: 'The Last Sandbar', sun: { x: sx, y: sy }, sunCol: [255, 170, 130], amb: [0.68, 0.64, 0.86], lanterns: [], paint: S => paint(S, false), lit: lit({}), lights: [{ x: 540, y: 220, r: 330, ry: 0.5, col: [255, 184, 140], a: 0.4 }, { x: 180, y: 260, r: 300, ry: 0.45, col: [130, 130, 230], a: 0.16 }] };
  FIELDS.sixday = { name: 'The Last Sandbar, Daytime', sun: { x: sx, y: 60 }, sunCol: [255, 246, 220], amb: [1, 1, 1], lanterns: [], paint: S => paint(S, true), lit: lit({ key: { dir: [0.4, 0.8, 0.45], col: [255, 248, 226], k: 0.6 }, sky: [180, 214, 255], ground: [236, 214, 170], amb: 0.86, haze: [190, 220, 250], shadowCol: [90, 76, 80], shadowA: 0.34 }), lights: [] };
  if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.sixsea = null; FIELD_DETAIL.sixday = null; }
  if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.sixsea = {
    back(q, t) {
      for (let i = 0; i < 26; i++) { const h = k => hash2(i, k, 8151), x = Math.round(h(1) * 470), y = Math.round(h(2) * 78), a = Math.sin(t * (0.7 + 1.6 * h(3)) + i * 2.1); if (a < 0.7) continue; q.fillStyle = a > 0.93 ? '#ffffff' : '#a4b8ec'; q.fillRect(x, y, 1, 1); }
      // the light where it's coming up, moving on the wet
      for (let i = 0; i < 44; i++) { const h = k => hash2(i, k, 8153), d = h(1), y = 176 + 150 * d * d, x = sx + (h(2) - 0.5) * (40 + 190 * d) + 3 * Math.sin(t * 0.8 + i), a = Math.sin(t * (0.8 + h(3)) + i * 2); if (a < 0.3) continue; q.fillStyle = a > 0.8 ? '#ffe4bc' : '#d88c88'; q.fillRect(Math.round(x), Math.round(y), 2 + Math.round(5 * d * h(4)), 1); }
      // small waves, coming in and not getting far
      for (let i = 0; i < 5; i++) { const u = (t * 0.11 + i * 0.2) % 1, y = 153 + 18 * u; q.globalAlpha = Math.sin(Math.PI * u); q.fillStyle = '#c4a0b8'; for (let x = -4; x < 420; x += 3) if (flbNoise(x / 22 + i * 7, i, 8155) > 0.46) q.fillRect(x, Math.round(y + 1.6 * Math.sin(x * 0.04 + i)), 3, 1); } q.globalAlpha = 1;
    },
    glow(g, t) { const f = 0.95 + 0.05 * Math.sin(t * 0.9); faBlob(g, sx, sy + 2, 40, [255, 220, 170], 0.3 * f); faBlob(g, sx, sy, 130, [255, 150, 120], 0.16 * f); },
  };
}
