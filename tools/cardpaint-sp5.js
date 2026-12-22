'use strict';
// THE PAINTINGS, special cards, part 5 (2026-12-22): All In, the Dealer's second card. It is won in his second game, and nowhere else. See cardpaint.js for how they are made.
(() => {
  const C = CardPaint, { S, E, fbm, clamp } = C, { scene, gaze } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 0); fn(mir, 1); }, sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse()), arc = half => mir(half).reverse().concat(half);

  // ---------------------------------------------------------------- LEAF 4, ALL IN: the same old man, leaning into the light, and everything he has coming across the table at you
  scene('xAllIn', [10, 0, 108], P => {
    const CT = ['#040706', '#0a110e', '#131d19', '#22302a', '#3c4e46', '#6f8a78'], SK = ['#1c0c0a', '#4a2218', '#96502c', '#dc9050', '#ffc880', '#fff0c4'], WH = ['#1c2426', '#3c4a48', '#728078', '#b4bcaa', '#ece8d0', '#fffcec'];
    // green dark, and the light of the pot coming up from below
    P.back(['#020605', '#06120e', '#0b2219', '#123a29', '#1e5a3e', '#349064', '#66c890', '#c0f8d0'], (x, y) => { const d = Math.hypot((x - 64) / 70, (y - 34) / 66), a = Math.atan2(y - 40, x - 64); return clamp(0.66 - d * 0.52, 0.02) + (Math.cos(a * 14) > 0.5 ? 0.06 : 0) * clamp(1.5 - d) + (fbm(x / 26, y / 20, 211) - 0.5) * 0.16; });
    P.light = { key: [0, 0.78, 0.5], amb: 0.03, pow: 0.96, rim: [0, -1], rc: ['#b8ffd0', '#4cb87c'], rw: 1.5 };
    // shoulders hunched up round the head, arms out to both sides
    P.form(S(sym([[64, 58], [88, 60], [112, 70], [132, 92], [146, 130], [146, 190]])), { ramp: CT, creases: [[[[100, 72], [116, 96], [120, 150]], 3, 5], [[[28, 72], [12, 96], [8, 150]], 3, 5]] });
    two(f => P.form(f(S([[70, 98, 1], [82, 74], [92, 46, 1], [104, 66], [106, 88], [92, 112], [76, 126]])), { ramp: CT, cast: [0, 4, 0.5], lit: 0.04 }));
    // the head, low, so that the brow is what you see
    const k = 1.2, q = p => p.map(a => [64 + (a[0] - 64) * k, 47 + (a[1] - 50) * k, ...a.slice(2)]), z = v => v * k;
    P.form(q(S(sym([[64, 22], [76, 25], [83, 38], [82, 54], [76, 70], [64, 80]]))), { ramp: SK, puff: 0.62, cast: [0, 7, 0.65], bumps: [[64 + 11 * k, 58, z(8), z(4), 6, -0.12], [64 - 11 * k, 58, z(8), z(4), 6, 0.12]], creases: [[q([[79, 58], [73, 66], [73, 74]]), 1.8, 4], [q([[49, 58], [55, 66], [55, 74]]), 1.8, 4], [q([[72, 36], [64, 38], [56, 36]]), 0.8, 1.8]] });
    P.fill(q(S(sym([[64, 48], [69, 46], [83, 43], [82, 54], [73, 58], [67, 55]]))), '#050302', { a: 0.94 }); P.form(q(S(sym([[64, 44], [66.8, 47], [68, 58], [69.6, 63], [64, 66]]))), { ramp: SK, rim: false, lit: 0.04 });
    two((f, m) => P.fur(P.form(f(q(S([[65.6, 48], [75, 42.4], [88, 38, 1], [81, 46], [70, 50.4]]))), { ramp: WH, cast: [0, 2, 0.6] }), { ramp: WH, flow: () => (m ? Math.PI + 0.26 : -0.26), len: 9, wide: 1.9, every: 2.4, rag: 1, tone: 0.16, rim: false }));
    for (const [m, s] of [[1, 1], [-1, -1]]) { const x = 64 + m * 9.7 * k, y = 47 + 2.2 * k; P.glow(x, y, 12, '#3cff90', { a: 0.5, steps: 4 }); gaze(P, x, y, 6.4, -0.16 * s, ['#2ec878', '#8cffb8', '#ffffff'], s); } P.line(q([[80, 36], [77, 48], [79, 62]]), 1.1, '#ffd8a0');
    P.form(q(S(sym([[64, 31, 1], [73, 26], [80, 33], [84, 50], [89, 41], [88, 23], [78, 9], [64, 5]]))), { ramp: WH, puff: 0.72, lit: -0.02, creases: [[q(arc([[64, 7], [67, 17], [66, 29]]).slice(3)), 0.9, 2.2], [q([[70, 8], [76, 17], [79, 30]]), 1, 2.6], [q([[58, 8], [52, 17], [49, 30]]), 1, 2.6], [q([[76, 10], [83, 23], [85, 41]]), 1, 2.6], [q([[52, 10], [45, 23], [43, 41]]), 1, 2.6]] });
    const beard = P.form(q(S(sym([[64, 68], [74, 67], [84, 50], [86, 70], [80, 92], [64, 108, 1]]))), { ramp: WH, cast: [0, 5, 0.6], puff: 0.6 }); P.fur(beard, { ramp: WH, flow: x => 1.57 + (64 - x) * 0.026, len: 18, wide: 2.8, every: 3.2, rag: 1, tone: 0.14, tip: 0.1, clump: 0.3, mess: 0.05, rim: false }); P.line(q(arc([[64, 71.4], [70, 71], [77, 68]])), 1.5, '#1a0c08'); two(f => P.form(f(q(S([[64, 66.4], [72, 66], [82, 71, 1], [72, 71.4], [65, 70.4]]))), { ramp: WH, lit: 0.06, rim: false }));
    // the chips. n of them, standing on y, r wide
    const RED = ['#2a0606', '#6a120e', '#b42c18', '#f0582a', '#ff9a50'], GOLD = ['#4a2008', '#9a5410', '#e09a28', '#ffd060', '#fff2b0'], IVORY = ['#4a3c30', '#968470', '#d8c8a4', '#fff4d4', '#ffffff'], GREEN = ['#04180f', '#0f4028', '#1f7a4c', '#4cc080', '#a8f4c4'], COLS = [RED, GOLD, IVORY, GREEN];
    P.light = { key: [0, -0.5, 0.86], amb: 0.16, pow: 0.84, rim: [0, -1], rc: ['#fff8d8', '#ffd878'], rw: 1 };
    const chip = (x, y, r, R, o = {}) => { const h = r * 0.36, e = r * 0.36, n = 16, side = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; side.push([x + Math.cos(a) * r, y + Math.sin(a) * e]); } for (let i = n; i >= 0; i--) { const a = i / n * Math.PI; side.push([x + Math.cos(a) * r, y - h + Math.sin(a) * e]); }
      const s = P.form(side, { ramp: R, puff: 0.16, cast: [0, 1, 0.6], rim: false, edge: '#0c0605', key: [-0.5, 0.1, 0.62], amb: 0, pow: 0.64, lit: o.lit || 0, out: o.out }); for (const a of [0.5, 1.2, 1.94, 2.64]) { const x0 = x + Math.cos(a - 0.13) * r, x1 = x + Math.cos(a + 0.13) * r, y0 = y + Math.sin(a) * e; P.fill([[x0, y0 - h], [x1, y0 - h], [x1, y0], [x0, y0]], R === IVORY ? '#a8301a' : '#fff0c8', { clip: s, out: o.out }); }
      if (o.top) { const t = P.form(E(x, y - h, r, e), { ramp: R, puff: 0.05, amb: 0.3, pow: 0.36, edge: '#0c0605', lit: o.lit || 0, out: o.out }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; P.fill([[x + Math.cos(a - 0.14) * r, y - h + Math.sin(a - 0.14) * e], [x + Math.cos(a + 0.14) * r, y - h + Math.sin(a + 0.14) * e], [x + Math.cos(a + 0.12) * r * 0.72, y - h + Math.sin(a + 0.12) * e * 0.72], [x + Math.cos(a - 0.12) * r * 0.72, y - h + Math.sin(a - 0.12) * e * 0.72]], R === IVORY ? '#a8301a' : '#fff0c8', { clip: t }); } P.fill(E(x, y - h, r * 0.62, e * 0.62), R[0], { clip: t }); P.fill(E(x, y - h, r * 0.52, e * 0.52), R[3], { clip: t }); P.fill(E(x - r * 0.1, y - h - e * 0.1, r * 0.3, e * 0.22), R[4], { clip: t }); } };
    const stack = (x, y, r, L, o = {}) => L.forEach((c, i) => chip(x + ((i * 7) % 3 - 1) * 0.7, y - i * r * 0.36, r, COLS[c], { ...o, top: i === L.length - 1 }));
    P.glow(64, 106, 60, '#ff9a30', { a: 0.5, steps: 5, ry: 40 });
    stack(26, 118, 12, [0, 2, 0, 1, 3]); stack(102, 118, 12, [3, 1, 2, 0, 1]); stack(45, 116, 12.5, [1, 0, 3, 1, 0, 2]); stack(83, 116, 12.5, [0, 3, 1, 2, 1, 0]);
    // the hands, one round each side of it
    P.light = { key: [0, 0.5, 0.74], amb: 0.1, pow: 0.9, rim: [0, -1], rc: ['#b8ffd0', '#4cb87c'], rw: 1.2 };
    two(f => { P.form(f(S([[150, 84], [132, 84], [118, 94], [114, 108], [120, 122], [150, 134]])), { ramp: CT, cast: [-2, 3, 0.6] }); P.form(f(S([[122, 92], [117, 97], [115, 109], [119, 121], [124, 122], [121, 108]])), { ramp: ['#0a2a1c', '#1a5c3c', '#3c9c68', '#8ce8b0'], rim: false }); P.form(f(S([[120, 95], [108, 92], [100, 98], [101, 112], [110, 120], [121, 118]])), { ramp: SK, cast: [-2, 2, 0.5] });
      for (let i = 0; i < 4; i++) { const y = 95 + i * 6.6; P.form(f(C.L([[110, y - 1], [98 - (i === 1 ? 2 : 0), y - 2.6], [88 + (i === 3 ? 3 : 0), y + 1.6]], [3.8, 3.7, 3])), { ramp: SK, cast: [0, 1.8, 0.6] }); } });
    P.light = { key: [0, -0.5, 0.86], amb: 0.2, pow: 0.84, rim: [0, -1], rc: ['#fff8d8', '#ffd878'], rw: 1 };
    stack(32, 134, 13.5, [2, 0, 1, 3, 1]); stack(96, 134, 13.5, [3, 1, 2, 1, 0]); P.glow(64, 92, 24, '#ffc050', { a: 0.34, steps: 5 }); stack(64, 136, 15, [0, 1, 2, 0, 3, 1, 0, 1], { lit: 0.06 });
    // some of it still in the air
    for (const [x, y, r, c, a] of [[8, 70, 8, 1, -0.5], [121, 62, 8.5, 0, 0.6], [-6, 100, 9, 0, 0.3], [134, 98, 9, 1, -0.4]]) { const pts = (u, v) => E(x, y, u, v, a), R = COLS[c]; P.form(pts(r, r * 0.62).map(p => [p[0] + 1, p[1] + 2.4]), { ramp: R, lit: -0.24, out: 1, rim: false, edge: '#0c0605' }); const t = P.form(pts(r, r * 0.62), { ramp: R, puff: 0.06, amb: 0.5, pow: 0.4, out: 1, edge: '#0c0605' }); for (let i = 0; i < 6; i++) { const b = i / 6 * 6.283, d = E(x + (Math.cos(b) * r * 0.84 * Math.cos(a) - Math.sin(b) * r * 0.52 * Math.sin(a)), y + (Math.cos(b) * r * 0.84 * Math.sin(a) + Math.sin(b) * r * 0.52 * Math.cos(a)), 1.5, 1.2); P.fill(d, '#fff0c8', { clip: t, out: 1 }); } P.fill(pts(r * 0.58, r * 0.35), R[1], { clip: t, out: 1 }); P.fill(pts(r * 0.46, r * 0.27), R[3], { clip: t, out: 1 }); }
    P.sparks(26, ['#ffe0a0', '#ffc858', '#a8f4c4'], { seed: 223, box: [4, -10, 124, 120] }); P.shade(0.6, '#020504', 64, 62);
  });
})();
