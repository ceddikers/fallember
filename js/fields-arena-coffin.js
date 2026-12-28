'use strict';
// THE ARENA, IRON, ROUND 3: WHERE THE GIANTS ARE KEPT. Loads after fields-arena-people.js. Names start with mwf.
//   FIELDS.arcoffin      night, a black wet floor, and coffins standing in rows as far as you can see. The ones at the back are as high as the sky. All of them shut
//   FIELDS.arcoffinopen  from the half on: the lids are off, and it's green inside
//   FIELDS.arcoffinend   after the big move: shut again, and it's getting light behind them
const MWF = { hz: 198 };
{
  const SK = axfR(['#010302', '#040806', '#08110c', '#0f1c14', '#182c1c', '#284624', '#44701f', '#7cac2c', '#c4ec68', '#f4ffc8']), WD = axfR(['#020403', '#060b09', '#0c1511', '#15231b', '#213629', '#35543c', '#567c50']), IN = axfR(['#030604', '#0a160c', '#163014', '#2c5a18', '#5c9820', '#a8dc3c', '#ecffa4']), DN = axfR(['#0a1210', '#16221e', '#26362e', '#3e5246', '#60745e', '#8c9c7c', '#c0c49c', '#ece4c0']);
  // the outline of a coffin that's h high, leaning by a degrees. 0, 0 is the middle of its foot
  const shape = (x, y, h, a = 0, k = 1) => { const c = Math.cos((a - 90) * D2R), z = Math.sin((a - 90) * D2R), w = h * 0.275 * k, b = h * (1 - k) * 0.12; return [[b, -w * 0.62], [h * 0.775, -w], [h - b, -w * 0.52], [h - b, w * 0.52], [h * 0.775, w], [b, w * 0.62]].map(([p, s]) => [x + c * p - z * s, y + z * p + c * s]); };
  // one of them. li: how light it is (it's farther off, so there's more of the sky's color on it), op: its lid's off, rim: the light along its edges
  const box = (g, x, y, h, a, li, op, sd, o = {}) => {
    const P = shape(x, y, h, a), R = o.R || WD, c = Math.cos(a * D2R), s = Math.sin(a * D2R), pl = Math.max(2, h * 0.075); axfPoly(g, P.map(([X, Y]) => [X + h * 0.05, Y + h * 0.015]), () => R[clamp(Math.round(li) - 1, 0, R.length - 1)]);
    axfPoly(g, P, (X, Y) => { const dx = X - x, dy = Y - y, u = dx * c + dy * s, v = (-dy * c + dx * s) / h, p = Math.floor((u + 400) / pl), gr = axfN(u / 1.7 + p * 5, v * h / 22, 1501 + sd) - 0.5, e = ((u + 400) % pl) < 1 && h > 34 ? -1 : 0, b = h > 26 && [0.16, 0.5, 0.82].some(z => Math.abs(v - z) < 0.022 + 0.6 / h) ? 1.5 : 0; return axfPick(R, li + 1.5 * gr + e + b + 0.9 * (u / (h * 0.28)) + (o.haze ? o.haze * (1 - v) * 2.4 : 0), X, Y); });
    if (op) { const Q = shape(x, y - h * 0.015, h, a, 0.8); axfPoly(g, Q, (X, Y) => { const v = (y - Y) / h, d = Math.abs(X - x) / (h * 0.21), n = axfN(X / (h * 0.09), Y / (h * 0.2), 1503 + sd); return axfPick(IN, 0.3 + op * 4.6 * Math.exp(-Math.pow((v - 0.45) / 0.4, 2)) * Math.pow(clamp(1 - d, 0, 1), 0.7) * (0.45 + 0.8 * n), X, Y); }); for (let i = 0; i < 6; i++) if (h > 20) axfLn(g, ...Q[i], ...Q[(i + 1) % 6], i > 2 ? '#94c83c' : '#3c6420'); }
    if (o.rim) for (let i = 2; i < 5; i++) axfLn(g, ...P[i], ...P[i + 1], o.rim, h > 90 ? 2 : 1); if (o.rimL) for (let i = 0; i < 2; i++) axfLn(g, ...P[i], ...P[i + 1], o.rimL);
  };
  // the lid that's come off one, lying on the floor in front of it
  const flat = (g, x, y, h, li, sd) => axfPoly(g, [[x - h * 0.42, y + h * 0.05], [x - h * 0.2, y - h * 0.09], [x + h * 0.5, y - h * 0.06], [x + h * 0.36, y + h * 0.09]], (X, Y) => axfPick(WD, li + 1.6 * (axfN(X / 9, Y / 1.4, 1505 + sd) - 0.5) + (Y < y - h * 0.05 ? 1.4 : 0), X, Y));
  // [x, how high, lean, how far off (0 the farthest)]. The first ones are the giants'
  const BIG = [[96, 176, -1.5], [214, 206, 1], [338, 168, -0.6], [476, 224, 0.8], [598, 184, -1.2], [14, 214, 1.4]], ROWS = [[7, 0.5, 60, 0], [12, 2, 40, 1], [21, 5, 26, 2], [36, 10, 15, 3]];
  const NEAR = [[30, 238, 92, -5], [104, 222, 62, 4], [626, 246, 108, 5], [566, 224, 64, -4], [152, 212, 44, -3], [518, 212, 42, 3]];
  const paint = o => function (g, W, H) {
    const hz = MWF.hz + 8, S = o.dawn ? DN : SK; g.drawImage(axfImg(W, H, (x, y) => { const e = clamp(y / hz, 0, 1), m = axfF(x / 90 + 3, y / 26, 1507, 4), l = Math.exp(-Math.pow((y - hz) / 58, 2)), c = Math.exp(-Math.pow((x - (o.dawn ? 420 : 300)) / 260, 2)), s = hash2(x, y, 1509); if (!o.dawn && s < 0.0008 && y < 120) return PK('#9cc070'); return axfPick(S, 0.4 + 0.6 * e + (o.dawn ? 4.6 : o.open ? 4.4 : 4.3) * l * (0.35 + 0.75 * c) * (0.6 + 0.7 * m) + (m > 0.5 ? (m - 0.5) * 9 * (0.3 + e) : 0), x, y); }), 0, 0);
    const col = () => {
      for (const [x, h, a] of BIG) box(g, x + 8, hz + 3, h, a, o.dawn ? 1.7 : 1.1, o.open ? 0.62 : 0, x, { haze: o.dawn ? 0.8 : 0.5, R: o.dawn ? DN : WD, rim: o.dawn ? '#8c9c7c' : o.open ? '#4c7828' : '#2c4824' });
      // (the haze between them and the others)
      g.drawImage(axfImg(W, 70, (x, y) => { const k = Math.pow(y / 70, 1.6) * (0.5 + 0.6 * axfF(x / 50, y / 12, 1511)); const c = (o.dawn ? DN : SK)[o.dawn ? 5 : 5]; return bayer(x & 7, y & 7) < k * 0.8 ? c : 0; }), 0, hz - 68);
      for (const [h0, dy, n, z] of ROWS) for (let i = 0; i < n; i++) { const r = m => hash2(i, m, 1513 + z), x = -10 + (W + 20) * (i + r(1) * 0.8) / n, h = h0 * (0.8 + 0.5 * r(2)); if (z > 2 && x > 200 && x < 520) continue; box(g, x, hz + dy, h, (r(3) - 0.5) * 10, (o.dawn ? 3 : 3.2) - z * 0.7, o.open && r(4) > 0.35 ? 0.8 : 0, i + z * 50, { R: o.dawn ? DN : WD, rim: z > 0 ? (o.dawn ? '#8c9c7c' : ['', '#5c8834', '#4c7430', '#3c6028'][z]) : null }); }
      for (const [x, y, h, a] of NEAR) box(g, x + 8, y + 8, h, a, o.dawn ? 1.5 : 1.3, o.open ? 0.9 : 0, x, { R: o.dawn ? DN : WD, rim: o.dawn ? '#a0a884' : '#4c7830', rimL: '#1c2c20' });
    }; col(); axfMirror(g, hz, { dim: o.dawn ? 0.46 : 0.42, far: 0.46, to: o.dawn ? '#0a1210' : '#020403', wob: 6 }); col();
    if (o.open) for (const [x, y, h] of NEAR) { flat(g, x + 8 + (x < 300 ? 34 : -34), y + 14, h * 0.8, 2.4, x); axfGlow(g, x + 8, y + 8 - h * 0.45, Math.round(h * 0.6), '#7cc028', 0.4); }
    // wet: short light strokes in the floor
    g.fillStyle = o.dawn ? '#8c9c7c' : '#5c9030'; for (let i = 0; i < 70; i++) { const r = m => hash2(i, m, 1517), y = hz + 6 + (H - hz - 8) * Math.pow(r(1), 1.4), w = 4 + 26 * r(2) * (y - hz) / 130; g.globalAlpha = 0.1 + 0.2 * r(3); g.fillRect(Math.round(W * r(4) - w / 2), Math.round(y), Math.round(w), 1); } g.globalAlpha = 1;
  };
  axfPlace('arcoffin', { name: 'Where the Giants Are Kept', sun: { x: 300, y: 190 }, sunCol: [214, 255, 140], amb: [0.92, 1, 0.94], paint: paint({}) });
  axfPlace('arcoffinopen', { name: 'All the Lids Off', sun: { x: 300, y: 190 }, sunCol: [220, 255, 130], amb: [0.94, 1.03, 0.92], paint: paint({ open: 1 }) });
  axfPlace('arcoffinend', { name: 'Shut Again', sun: { x: 420, y: 186 }, sunCol: [255, 246, 208], amb: [1, 1, 0.98], paint: paint({ dawn: 1 }) });
}
