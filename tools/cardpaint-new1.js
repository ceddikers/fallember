'use strict';
// THE PAINTINGS of the new plain cards, part 1 of 2 (2026-12-22): Cold Blades, Cinder Picker, Coal Toad, Thunder Ram. See cardpaint.js for how a picture is made.
// Who they are comes from the road (docs/look/foes, js/foes/coldblades.js, cinderpicker.js, coaltoad.js, ram.js); here each is brought close and faces you.
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp } = C, { scene, turn, tooth, gaze } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 0); fn(mir, 1); };
  const sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse());          // (the right half of a thing, top to bottom)
  const arc = half => mir(half).reverse().concat(half);          // (an open line, from the middle outward on both sides)
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // a limb along points with a width at each, its ends rounded cleanly
  const L = (pts, w) => { if (typeof w === 'number') w = [w, w]; const c = C.curve(pts, false), cum = [0], n = c.length; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const W = i => { const f = cum[i] / (cum[n - 1] || 1) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(f)); return w[k] + (w[k + 1] - w[k]) * (f - k); }, dir = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, l = [], r = [];
    for (let i = 0; i < n; i++) { const a = dir(i), q = W(i); l.push([c[i][0] + Math.sin(a) * q, c[i][1] - Math.cos(a) * q]); r.push([c[i][0] - Math.sin(a) * q, c[i][1] + Math.cos(a) * q]); }
    const cap = (p, a, q) => q < 0.8 ? [] : Array.from({ length: 9 }, (_, k) => { const t = a - Math.PI / 2 + (k + 1) / 10 * Math.PI; return [p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q]; });
    return [...l, ...cap(c[n - 1], dir(n - 1), W(n - 1)), ...r.reverse(), ...cap(c[0], dir(0) + Math.PI, W(0))]; };
  // a point of light with four long rays
  const star = (P, x, y, r, c = '#ffffff', o = {}) => { const k = r * 0.13; P.fill(G([[x, y - r], [x + k, y - k], [x + r * 0.7, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r * 0.7, y], [x - k, y - k]]), c, o); };
  // broken ground: which plate a point is on, and how far it is from the crack round it (0: in the crack)
  const cell = (x, y, n, sd) => { const i = Math.floor(x / n), j = Math.floor(y / n); let a = 9, b = 9, id = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const d = Math.hypot((i + u + 0.12 + hash(i + u, j + v, sd) * 0.76) * n - x, (j + v + 0.12 + hash(i + u, j + v, sd + 1) * 0.76) * n - y) / n; if (d < a) { b = a; a = d; id = hash(i + u, j + v, sd + 2); } else if (d < b) b = d; } return [b - a, id]; };

  // ---------------------------------------------------------------- BLADE 2, COLD BLADES: nobody is holding them
  scene('bCold', [16, -8, 96], P => {
    const ST = ['#050a16', '#0c1a30', '#173250', '#2c587c', '#5a94b8', '#a8d8ea', '#f0fdff'], GD = ['#1a0c08', '#442410', '#86501a', '#c88c30', '#f4d078', '#fff6cc'], WD = ['#0c0708', '#22120e', '#43241a', '#744430', '#a87450'], OG = ['#120a0a', '#2e1a10', '#5c3a18', '#8e6428', '#c89c4c', '#f4dc94'];
    P.back(['#1c060a', '#420c0e', '#761812', '#ae2e16', '#dc5420', '#f88434', '#ffbc64', '#ffeab0'], (x, y) => 0.98 - Math.hypot((x - 64) / 92, (y - 62) / 84) * 0.82 + (fbm(x / 46, y / 7, 25) - 0.5) * 0.36);
    P.ridge(x => 106 + noise(x / 12, 1, 8) * 9, '#4a100e', { fade: ['#9c2814', 26] });
    P.light = { key: [-0.6, -0.4, 0.7], amb: 0.06, pow: 0.8, rim: [0.9, -0.3], rc: ['#ffd890', '#f88434'], rw: 1 };
    // one old sword. (x, y): the middle of its guard; a: the way it hangs (0 straight down, plus: its point to the left); k its size; ln how long; w0, w1 half its width at the guard and near the point; lit
    const sword = (x, y, a, k, { ln = 72, w0 = 7, w1 = 7.6, lit = 0, cut = [], tip = 0, q = 0, gem = 0 } = {}) => { const HL = gem ? GD : OG;
      const c = Math.cos(a), s = Math.sin(a), f = pts => pts.map(p => [x + (p[0] * c - p[1] * s) * k, y + (p[0] * s + p[1] * c) * k, ...p.slice(2)]), inv = (X, Y) => { const dx = (X - x) / k, dy = (Y - y) / k; return [dx * c + dy * s, -dx * s + dy * c]; };
      const sh = ln * 0.8, W = v => v < sh ? w0 + (w1 - w0) * v / sh : w1 * (ln - v) / (ln - sh), ends = tip ? [[w1, ln * 0.72], [w1 * 0.3, ln * 0.8], [-w1 * 0.1, ln * 0.74], [-w1, ln * 0.87]] : [[w1, sh], [w1 * 0.62, ln * 0.9], [0, ln], [-w1 * 0.62, ln * 0.9], [-w1, sh]];
      const bl = P.form(f(G([[-w0, 0], [w0, 0], ...ends])), { ramp: ST, out: 1, puff: 0.02, amb: 0, pow: 0, cast: [3, 4, 0.45], cut: cut.map(([side, v, d, h]) => f(G([[side * (W(v) + 2), v - h], [side * (W(v) - d), v], [side * (W(v) + 2), v + h * 0.7]]))), rw: 0.9 * Math.min(1, k), soft: 0.02,
        tex: (X, Y) => { const [u, v] = inv(X, Y), e = W(v) - Math.abs(u), L1 = u < 0, g = w0 * 0.26; if (e < 1.7) return (L1 ? 0.92 : 0.5) + lit; if (Math.abs(u) < g && v < ln * 0.66) return (L1 ? 0.08 : 0.46) + lit * 0.5; const st = Math.sin((v + u * 1.3) * 0.13 + x * 0.3); return (L1 ? 0.56 : 0.2) + (st > 0.55 ? 0.13 : st < -0.7 ? -0.1 : 0) + (hash(Math.floor((v + u * 0.5) * 1.1), Math.floor(u / 5) + 9, 3) > 0.93 ? -0.09 : 0) - v / ln * 0.05 + lit; } });
      // the grip, the pommel, the guard
      P.form(f(L([[0, -2], [0, -12], [0, -21]], [2.7, 3, 2.3])), { ramp: WD, out: 1, cast: [1, 2, 0.4], creases: P.tiny && k < 1 ? [] : [0, 1, 2, 3, 4].map(i => [f([[-3, -5 - i * 3.6], [3, -7 - i * 3.6]]), 0.5 * k, 1.8]) }); P.form(f(E(0, -24, 4, 3.8)), { ramp: HL, out: 1, cast: [0, 1.5, 0.5] });
      P.form(f(L(q ? [[-15, 5], [-8, 1], [0, 0], [8, 1], [15, 5]] : [[-17, -4], [-9, 0], [0, 0.6], [9, 0], [17, -4]], [1.6, 2.6, 3.4, 2.6, 1.6])), { ramp: HL, out: 1, cast: [1, 3, 0.55] }); two2(f, q ? 5 : -4, q ? 15 : 17, k, HL);
      P.form(f(S([[-5, -3], [0, -4.6], [5, -3], [4.4, 3], [0, 6.4, 1], [-4.4, 3]])), { ramp: HL, out: 1, cast: [0, 1, 0.4] }); if (gem) { P.fill(f(S([[0, -3, 1], [2.4, 0.4], [0, 4, 1], [-2.4, 0.4]])), '#2c587c'); P.fill(f(S([[0, -2, 1], [1.4, 0.4], [0, 2.8, 1], [-1.4, 0.4]])), '#d8f8ff'); }
      return { f, bl };
    };
    const two2 = (f, v, u, k, GD) => { for (const s of [-1, 1]) P.form(f(E(u * s, v, 2)), { ramp: GD, out: 1 }); };
    // four behind, opened like a wing on either side of the first
    sword(12, 49, 0.46, 0.78, { ln: 64, w0: 6.4, w1: 7, cut: [[1, 30, 3, 3.4], [-1, 44, 2.4, 3]], lit: -0.1, q: 1 });
    sword(117, 47, -0.48, 0.78, { ln: 66, w0: 6.4, w1: 7, cut: [[-1, 38, 3, 3.4]], lit: -0.12 });
    sword(39, 19, 0.25, 0.98, { ln: 78, w0: 6.6, w1: 7.4, cut: [[-1, 36, 3.2, 3.6], [1, 56, 2.6, 3]], lit: -0.04 });
    sword(94, 15, -0.23, 1, { ln: 82, w0: 7.4, w1: 8, tip: 1, cut: [[1, 30, 2.4, 3]], lit: -0.06, q: 1 });
    // and the great one, coming down at you
    const A = sword(67, 14, 0.05, 1.4, { ln: 70.5, w0: 9.4, w1: 14.2, gem: 1, lit: 0.04, cut: [[1, 24, 4.4, 4], [1, 33, 2.2, 2.4], [-1, 50, 4, 4], [1, 52, 5, 4.6], [-1, 14, 2, 2.4]] });
    P.line(A.f([[-0.3, 8], [-0.3, 47]]), [1.6, 0.6], '#d8f8ff'); P.glow(...A.f([[0, 30]])[0], 26, '#4ab0f0', { a: 0.4, steps: 5 });
    const g = A.f([[-10.6, 41]])[0]; P.glow(g[0], g[1], 17, '#a8e8ff', { a: 0.75, steps: 4 }); star(P, g[0], g[1], 11);
    if (!P.tiny) for (let i = 0; i < 15; i++) { const x = hash(i, 1, 9) * 128, y = 84 + hash(i, 2, 9) * 34; P.line([[x, y], [x, y + 2 + hash(i, 3, 9) * 5]], 0.6, i % 3 ? '#5ab4dc' : '#d8f8ff', { a: 0.8 }); }
    P.shade(0.5, '#14040a', 64, 56);
  });

  // ---------------------------------------------------------------- BLADE 3, CINDER PICKER: she goes for what is already burning
  scene('bPick', [16, 4, 96], P => {
    const RD = ['#1c0508', '#460c0c', '#821c14', '#c43c22', '#f07038', '#ffb878'], SK = ['#0e0607', '#260f0d', '#4c2214', '#8c4a22', '#d88440', '#ffd08c'], WR = ['#120a0c', '#2a1716', '#54302a', '#935a34', '#dc9a54', '#ffe0a0'], GL = ['#0e0709', '#26120f', '#4e281a', '#8a4e28', '#d08c46', '#ffd890'], CL = ['#080608', '#140e11', '#281a1a', '#4a2e22', '#8a5430', '#dc9450'], IR = ['#08080c', '#16161e', '#2c2c38', '#50505e', '#90909c', '#e0dcd8'], HOT = ['#fffbe0', '#ffd860', '#ff9630', '#d84c18', '#80200e', '#2c0c0a'];
    P.back(['#12050a', '#2a0a0e', '#521010', '#8a2214', '#c6441c', '#f07c30', '#ffbc68'], (x, y) => 0.8 - Math.hypot((x - 84) / 88, (y - 66) / 72) * 0.72 + (fbm(x / 40, y / 8, 35) - 0.5) * 0.36);
    P.ridge(x => 92 + noise(x / 14, 1, 8) * 12, '#2e0a0c', { fade: ['#64160f', 24] });
    P.light = { key: [-0.55, 0.62, 0.5], amb: 0.02, pow: 0.82, rim: [0.75, -0.65], rc: ['#ffbc68', '#d84c18'], rw: 1.4 };
    // the ends of her kerchief, blown out past the card
    P.form(S([[96, 32], [112, 20], [126, 18], [142, 6, 1], [134, 24], [118, 34], [100, 42]]), { ramp: RD, out: 1, creases: [[[[100, 36], [118, 26], [136, 14]], 0.9, 2.4]] }); P.form(S([[98, 36], [114, 36], [126, 42], [141, 38, 1], [130, 52], [114, 50], [98, 44]]), { ramp: RD, out: 1, cast: [0, 2, 0.4], creases: [[[[102, 41], [118, 43], [134, 42]], 0.9, 2.4]] });
    const H = q => turn(q, 0.05, 72, 54, 1.13), SH = ['#1e120e', '#4c3022', '#8c603a', '#cc9654', '#ffd898', '#fff4d0'], up = [0.42, 0.9];
    // shoulders, hunched up round her ears: a dark vest, a pale sleeve
    P.form(S([[70, 74], [98, 74], [122, 84], [138, 106], [144, 190], [-10, 190], [2, 112], [22, 92], [46, 82]]), { ramp: CL, creases: [[[[36, 92], [40, 112], [36, 140]], 2, 4]] });
    P.form(S([[106, 80], [122, 82], [138, 96], [146, 128], [146, 190], [118, 190], [104, 130], [98, 100]]), { ramp: SH, lit: -0.1, cast: [-3, 2, 0.4], creases: [[[[112, 92], [120, 112], [136, 120]], 1.4, 3], [[[108, 104], [116, 122], [132, 132]], 1.4, 3], [[[128, 90], [134, 104], [140, 118]], 1.2, 2.6]] });
    // the head: only a strip of it to be seen, and that in shadow
    P.form(H(S([[46, 34], [44, 50], [50, 66], [62, 78], [82, 78], [96, 62], [100, 40], [78, 30], [58, 28]])), { ramp: SK, puff: 0.6, cast: [2, 6, 0.6], rim: false });
    P.fill(H(S([[45, 38], [60, 36], [80, 37], [99, 40], [97, 52], [82, 55], [66, 54], [58, 58], [47, 55]])), '#080304', { a: 0.86 });
    P.form(H(S([[50, 82], [64, 92], [82, 90], [99, 72], [109, 80], [107, 98], [88, 108], [62, 106], [44, 95]])), { ramp: WR, cast: [0, 5, 0.6], lit: -0.06, creases: [[H([[52, 92], [70, 101], [90, 97], [105, 84]]), 1.3, 3.2], [H([[62, 97], [80, 105], [100, 96]]), 1, 2.4]] });
    P.form(H(S([[44, 59], [51, 56], [58, 50.6], [64, 55.6], [80, 57], [98, 47], [102, 60], [97, 76], [84, 88], [66, 95, 1], [54, 86], [46, 74]])), { ramp: WR, puff: 0.75, cast: [0, 5, 0.6], bumps: [[57, 60, 9, 13, 3.4, 0.12]], creases: [[H([[60, 61], [72, 66], [98, 53]]), 1.1, 2.8], [H([[59, 67], [72, 77], [92, 76]]), 1.3, 3.2], [H([[56, 71], [61, 82], [68, 90]]), 1.1, 3], [H([[49, 62], [50, 70], [54, 79]]), 0.9, 2.2]] });
    P.form(H(S([[43, 42], [42, 28], [52, 14], [70, 7], [88, 11], [101, 24], [104, 40], [98, 47], [82, 40], [62, 37], [50, 39]])), { ramp: RD, puff: 0.7, cast: [0, 4, 0.6], lit: 0.02, creases: [[H([[60, 14], [78, 15], [98, 34]]), 1, 2.6], [H([[74, 9], [88, 17], [101, 34]]), 0.9, 2.2], [H([[88, 38], [94, 40], [100, 40]]), 0.9, 2]] });
    // goggles, pushed up out of the way
    P.line(H([[43, 33], [54, 24], [68, 21], [86, 24], [102, 36]]), 4.4, '#0c0708'); P.line(H([[43, 32], [54, 23], [68, 20], [86, 23], [102, 35]]), 1, '#5a3422');
    for (const [x, y, rx, ry, t] of [[55, 25, 7.4, 7.8, -0.12], [76, 23, 9.4, 8.6, 0.1]]) { const c = H([[x, y]])[0]; P.form(E(c[0], c[1], rx * 1.13, ry * 1.13, t), { ramp: ['#1c0e08', '#4a2810', '#92561c', '#d89838', '#ffe290'], cast: [0, 3, 0.6] }); P.form(E(c[0], c[1], rx * 0.8, ry * 0.8, t), { ramp: ['#07060a', '#120e14', '#241a20', '#4c2820', '#b8501c'], rim: false, puff: 0.7 }); P.line([[c[0] - rx * 0.5, c[1] - ry * 0.1], [c[0] - rx * 0.3, c[1] + ry * 0.44], [c[0] + rx * 0.2, c[1] + ry * 0.56]], [0.4, 1.3, 0.4], '#ffb050'); }
    P.form(H(S([[96, 33], [103, 29], [109, 35], [106, 45], [98, 46], [93, 40]])), { ramp: RD, cast: [0, 2, 0.5] });
    { const n = H([[78, 47.4], [54, 48.6]]); gaze(P, n[0][0], n[0][1], 7, -0.18, ['#ff7a2a', '#ffb040', '#fff6d8'], 1); gaze(P, n[1][0], n[1][1], 5.4, 0.28, ['#ff7a2a', '#ffb040', '#fff6d8'], -1); }
    // the pan, its handle up over her shoulder and off the card; her glove on it
    P.form(L([[138, 132], [126, 112], [113, 90]], [10, 8.4, 7.4]), { ramp: SH, cast: [-2, 3, 0.5], creases: [[[[116, 118], [128, 114], [138, 118]], 1, 2.4]] }); P.form(L([[116, 98], [111, 86], [108, 80]], [8.6, 9, 8]), { ramp: GL, cast: [0, 2, 0.5] });
    P.form(L([[62, 101], [100, 83], [142, 62]], [2.8, 3, 3.4]), { ramp: ['#1c0c06', '#48240f', '#844a20', '#c88040', '#ffc878'], out: 1, cast: [1, 4, 0.6] });
    for (let i = 3; i >= 0; i--) { const x = 98 + i * 6.2, y = 84.4 - i * 3.1, k = i === 3 ? 0.86 : 1; P.form(L([[x - up[0] * 8 + 3, y - up[1] * 7 * k], [x - 3.2, y - 2], [x + 0.4, y + up[1] * 7 * k]], [3.4 * k, 4.2 * k, 3.4 * k]), { ramp: GL, cast: [-1, 1.8, 0.55], rw: 0.8, lit: 0.06 }); }
    P.glow(34, 80, 66, '#ff8a30', { a: 0.55, steps: 6 });
    P.form(S([[-6, 92], [34, 86], [74, 92], [68, 108], [54, 120], [34, 124], [14, 120], [0, 108]]), { ramp: IR, out: 1, cast: [3, 4, 0.6], key: [0.1, -0.5, 0.6], pow: 0.6, rim: false, creases: [[[[0, 100], [34, 107], [68, 100]], 0.7, 2]] }); P.fill(E(34, 92, 40, 8), '#ffb850', { out: 1 }); P.fill(E(34, 91.6, 38.4, 6.8), '#2a0c0a', { out: 1 });
    // the heap, and the one she was after
    const HT = ['#4a120a', '#8e2409', '#d84a12', '#f88424', '#ffb848', '#ffe48c', '#fffbe4'].map(C.rgb);
    const coal = (pt, cx, cy, r, sd, k) => { const F = P.form(G(pt), { ramp: ['#4a120a', '#8e2409'], rim: false, edge: '#3a0c08', cast: [0, 2, 0.4], castc: '#3a0c08' }); P.fill(G(pt), (u, v) => { const [e, id] = cell(u + 40, v, r * 0.62, sd), d = Math.hypot((u - cx) / r, (v - cy) / r), q = k - d * 0.72 + (id - 0.5) * 0.26 + (e < 0.12 ? 0.2 : 0); return HT[Math.floor(clamp(q, 0, 0.999) * 7)]; }, { clip: F, a: 0.96 }); return F; };
    const lump = (x, y, r, sd, k) => coal(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + sd, q = r * (0.78 + hash(i, sd, 3) * 0.42); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86]; }), x, y - r * 0.2, r, sd, k);
    for (const [x, y, r, k] of [[3, 91, 7, 0.72], [65, 91, 7, 0.72], [15, 88, 9, 0.82], [56, 88, 9, 0.82], [25, 93, 7, 0.86], [46, 94, 7, 0.86], [9, 96, 4.6, 0.7], [60, 97, 4.6, 0.7]]) lump(x, y, r, Math.round(x + 9), k);
    P.glow(36, 74, 44, '#ffa838', { a: 0.5, steps: 5 });
    for (const [q, c] of [[[[25, 70], [23, 60], [28, 48, 1], [30, 58], [35, 52], [38, 38, 1], [41, 54], [46, 56, 1], [48, 68], [37, 76]], '#f07020'], [[[29, 70], [28, 62], [32, 57], [37, 48, 1], [40, 60], [44, 66], [37, 76]], '#ffb848']]) P.fill(S(q), c, { a: 0.9 });
    coal([[20, 80], [24, 69], [33, 63], [43, 65], [51, 73], [52, 84], [44, 92], [31, 93], [23, 89]], 36, 77, 16.5, 6, 1.06);
    P.sparks(34, ['#fffbe0', '#ffd860', '#ff9630'], { seed: 77, box: [-12, -10, 120, 84] }); P.shade(0.5, '#100406', 58, 62);
  });

  // ---------------------------------------------------------------- LEAF 2, COAL TOAD: a heap of black crust, till it opens its eyes
  scene('lToad', [12, 14, 104], P => {
    const CR = ['#050706', '#0c100e', '#171d1a', '#28322c', '#43544a', '#74907c', '#c8ecc4'], BG = ['#1c0c0a', '#3c120a', '#7a220c', '#c04a12', '#f28424', '#ffb848', '#ffe490'], GO = ['#4a2004', '#9c5a0c', '#e4a01c', '#ffd84c', '#fff8c8'];
    P.back(['#030c09', '#071c15', '#0e3426', '#1a543c', '#2f7c56', '#5cac74', '#a4dc94', '#f0ffd0'], (x, y) => clamp(1.02 - Math.hypot((x - 64) / 82, (y - 12) / 62) * 0.72, 0.06) + (fbm(x / 18, y / 18, 31) - 0.5) * 0.24);
    // ferns, hanging over it from both sides
    const fern = (pts, w, c) => { const q = C.curve(pts, false), n = q.length; P.line(pts, [1.6, 0.6], c); for (let i = 3; i < n; i += 3) { const t = i / n, a = Math.atan2(q[i][1] - q[i - 2][1], q[i][0] - q[i - 2][0]), l = w * Math.sin(Math.min(1, t * 1.6 + 0.2) * 1.57) * (1.08 - t); for (const s of [-1, 1]) { const b = a + s * 1.1, e = [q[i][0] + Math.cos(b) * l, q[i][1] + Math.sin(b) * l], m = lerp(q[i], e, 0.45), k = 1.5; P.fill(S([[...q[i], 1], [m[0] - Math.sin(b) * k, m[1] + Math.cos(b) * k], [...e, 1], [m[0] + Math.sin(b) * k, m[1] - Math.cos(b) * k]]), c, { fig: 0 }); } } };
    fern([[-14, 50], [6, 10], [34, -10], [44, -14]], 17, '#1a543c'); fern([[142, 46], [124, 8], [96, -12], [84, -16]], 17, '#1a543c'); fern([[-20, 70], [-6, 30], [18, 8], [34, 14]], 18, '#071c15'); fern([[148, 74], [134, 32], [112, 10], [96, 16]], 18, '#071c15');
    P.light = { key: [0, -0.8, 0.5], amb: 0.03, pow: 0.76, rim: [0, -1], rc: ['#f0ffd0', '#8cd890'], rw: 1.6 };
    const warm = (x, y) => clamp(1.25 - Math.abs(y - (76 + ((x - 64) / 64) ** 2 * 16)) / 34), plates = (F, n, sd, k = 1) => P.fill(E(64, 80, 100, 110), (x, y) => { const [e] = cell(x + noise(x / 7, y / 7, 4) * 4, y, n, sd), h = warm(x, y) * k + (noise(x / 16, y / 16, 7) - 0.5) * 0.7; if (e > 0.2 || (Math.hypot((x - 64) / 17, (y - 46) / 17) < 1 && n > 14)) return null; if (e < 0.055 + h * 0.03 && h > 0.72) return '#ffd870'; if (e < 0.11 && h > 0.5) return '#f07820'; if (e < 0.15 && h > 0.3) return '#a83410'; return e < 0.17 ? '#050706' : null; }, { clip: F, fig: 1 });
    const hide = (n, sd, dp) => (x, y) => { const [e, id] = cell(x + noise(x / 7, y / 7, 4) * 4, y, n, sd); return (id - 0.5) * dp + (e < 0.32 ? 0.1 : 0); };
    // the bulk of it behind
    const back = P.form(S(sym([[64, 34], [96, 34], [122, 48], [142, 78], [148, 120], [148, 190]])), { ramp: CR, puff: 0.5, tex: hide(16, 21, 0.3) }); plates(back, 16, 21, 0.45);
    // the throat: thin as a lamp's paper
    P.glow(64, 104, 80, '#ff8a28', { a: 0.3, steps: 6 }); const bag = P.form(S(sym([[64, 72], [98, 78], [118, 90], [122, 108], [108, 132], [64, 146]])), { ramp: BG, puff: 0.5, amb: 0, pow: 0.1, rim: false, edge: '#5c1408', tex: (x, y) => 0.96 - Math.hypot((x - 64) / 56, (y - 104) / 32) * 0.74 + (noise(x / 9, y / 7, 8) - 0.5) * 0.08 });
    two(f => { for (const v of [[[118, 98], [102, 100], [90, 96], [80, 99]], [[102, 100], [94, 108], [84, 109]], [[112, 118], [98, 116], [86, 120]], [[100, 80], [94, 90], [84, 90]]]) P.line(f(v), [1.6, 0.9, 0.4], '#5c180a', { clip: bag, a: 0.7 }); });
    P.form(S(sym([[64, 76], [92, 75], [116, 82], [132, 91], [128, 97], [110, 89.6], [90, 82.4], [64, 83.4]])), { ramp: CR, cast: [0, 5, 0.45], castc: '#8a2408', rim: ['#74907c'], rw: 0.8, tex: hide(11, 61, 0.3) }); P.line(arc([[64, 83.8], [90, 82.8], [110, 90], [127, 97.4]]), 1, '#ffb848');
    // its hands, planted
    two((f, m) => { const arm = P.form(f(L([[134, 84], [128, 104], [112, 118]], [13, 11, 8])), { ramp: CR, cast: [m ? 2 : -2, 4, 0.5], tex: hide(12, 31, 0.3) }); plates(arm, 12, 31, 0.9); for (const [x, y] of [[88, 122], [97, 127], [108, 130]]) P.form(f(L([[114, 116], [(114 + x) / 2, (112 + y) / 2], [x, y]], [5, 4, 4.4])), { ramp: CR, cast: [0, 2, 0.5] }); });
    // the head: all brow and mouth
    const head = P.form(S(sym([[64, 40], [78, 38], [96, 34], [114, 44], [128, 62], [137, 84], [131, 93], [116, 84], [92, 77], [64, 78]])), { ramp: CR, puff: 0.55, cast: [0, 7, 0.55], castc: '#3a0c08', bumps: [[64, 62, 22, 12, 5], [112, 66, 14, 10, 5, 0.5], [16, 66, 14, 10, 5, -0.5]], tex: hide(15, 41, 0.3) }); plates(head, 15, 41);
    P.line(arc([[64, 77.4], [92, 76.4], [116, 83.4], [132, 92.4]]), P.tiny ? 2.6 : 2, '#ffb848'); P.line(arc([[64, 75.6], [92, 74.6], [116, 81.6], [133, 91]]), 1.8, '#050706'); two(f => { P.fill(f(S([[67, 59.4], [70.4, 55.8], [74.6, 56.4, 1], [72.4, 60], [69, 61.6]])), '#030403'); P.line(f([[67, 58.4], [70.4, 54.9], [75, 55.6]]), 0.9, '#c8ecc4'); });
    // the eyes, and the heavy lids half down over them
    two((f, m) => {
      const dome = P.form(f(S([[74, 50], [76, 34], [88, 24], [101, 25], [110, 37], [109, 52], [92, 58]])), { ramp: CR, cast: [0, 3, 0.5], tex: hide(9, 51, 0.24) }); const c = f([[92, 42]])[0]; P.fill(E(c[0], c[1], 14.4, 11.6), '#030403');
      const ball = P.form(E(c[0], c[1], 13, 10.4), { ramp: GO, rim: false, puff: 0.5, amb: 0, pow: 0, edge: '#4a2004', tex: (x, y) => 0.96 - Math.hypot((x - c[0]) / 15, (y - c[1] - 2) / 12) * 0.72 + (Math.sin(Math.atan2(y - c[1], x - c[0]) * 22) > 0.4 ? -0.07 : 0) });
      P.form(f(S([[75, 45, 1], [82, 38.6], [96, 33.6], [108, 34, 1], [106, 26], [95, 21.6], [82, 27], [74, 36]])), { ramp: CR, cast: [0, 3, 0.7], lit: 0.04, creases: [[f([[78, 38], [90, 30], [105, 29]]), 0.8, 2]] }); P.glow(c[0], c[1] + 2, 24, '#ffc030', { a: 0.4, steps: 4 });
      P.fill(f(S([[82, 42.6, 1], [92, 39.6], [102, 42, 1], [92, 46.6]])), '#0a0403', { clip: ball }); P.fill(E(c[0] - 4, c[1] - 1.6, 1.4, 1), '#fff8d0', { clip: ball }); });
    P.sparks(36, ['#d8ffc0', '#8cd890', '#ffd870'], { seed: 47, box: [-4, -6, 132, 70] }); P.shade(0.5, '#020806', 64, 60);
  });

  // ---------------------------------------------------------------- LEAF 3, THUNDER RAM: where one of them runs, all of them run
  scene('lRam', [10, -4, 108], P => {
    const WO = ['#040708', '#0a1012', '#141e20', '#223234', '#3c5452', '#6e9084', '#c4ecd0'], HN = ['#0c0e0e', '#232624', '#45443a', '#746c56', '#aea27e', '#e4dcb0', '#fffff0'], FC = ['#06080a', '#101416', '#1e2526', '#343c3a', '#586460', '#94a898', '#e0f8dc'], EL = ['#5a48d0', '#b8a8ff', '#ffffff'];
    P.back(['#030a0c', '#07181b', '#0d2c30', '#174848', '#2a6e66', '#54a48c', '#a4dcb8', '#f0fff0'], (x, y) => clamp(0.96 - Math.hypot((x - 64) / 76, (y - 6) / 74) * 0.7, 0.06) + (fbm(x / 34, y / 12, 91) - 0.5) * 0.42);
    if (!P.tiny) for (let i = 0; i < 60; i++) { const x = hash(i, 1, 63) * 156 - 10, y = hash(i, 2, 63) * 130 - 10; P.line([[x, y], [x - 3, y + 9 + hash(i, 3, 63) * 7]], 0.5, '#8cc8b0', { a: 0.5 }); }
    P.light = { key: [0, -0.8, 0.55], amb: 0.03, pow: 0.78, rim: [0, -1], rc: ['#f0fff4', '#84d0ac'], rw: 1.5 };
    const TL = -0.1, f0 = q => turn(q, TL, 64, 70).map(p => [p[0], p[1] + 5, ...p.slice(2)]), pair = fn => { fn(q => f0(q), 0); fn(q => f0(mir(q)), 1); }, bolt = (pts, k, o = {}) => { for (const [w, c, a] of [[4.4, EL[0], 0.55], [2.5, EL[1], 0.9], [1.2, EL[2], 1]]) P.line(pts.map(p => [p[0], p[1], 1]), o.end ? [w * k, w * k * 0.7, w * k * o.end] : w * k, c, Object.assign({ a }, o)); };
    // the hump of wool over its shoulders
    const body = P.form(S([[64, 34], [90, 44], [112, 74], [132, 100], [146, 130], [146, 190], [-18, 190], [-18, 122], [-2, 90], [18, 66], [38, 44]]), { ramp: WO, puff: 0.5, amb: 0, pow: 0.62 }); P.fur(body, { ramp: WO, flow: (x, y) => Math.atan2(y - 30, x - 64) - 1, len: 13, wide: 3, every: 4.6, bend: 7, rag: 1, tone: 0.16, tip: 0.12, clump: 0.4, mess: 0.5 });
    P.mist(74, 136, '#5cb096', 0.5, { seed: 12 }); P.glow(64, 100, 58, '#4aa088', { a: 0.4, steps: 5 });
    pair((f, m) => P.form(f(S([[80, 62], [92, 66], [106, 78], [112, 92, 1], [98, 88], [84, 78]])), { ramp: FC, cast: [0, 3, 0.5], creases: [[f([[84, 68], [96, 76], [108, 88]]), 1.4, 3]] }));          // (ears)
    // the head: long, Roman-nosed, brought down to hit
    const head = P.form(f0(S(sym([[64, 28], [80, 32], [87, 46], [86, 58], [80, 72], [76, 88], [75, 102], [70, 111], [64, 113]]))), { ramp: FC, puff: 0.6, lit: 0.05, cast: [0, 7, 0.65], bumps: [[64, 78, 9, 36, 7, TL], [66, 107, 9, 7, 2.6]], creases: [[f0([[80, 66], [74, 80], [73, 94]]), 1.8, 3], [f0(mir([[80, 66], [74, 80], [73, 94]])), 1.8, 3]] });
    pair(f => { P.fill(f(S([[66.6, 101], [71, 96.6], [74.4, 97.6], [72.4, 102.4], [68, 104]])), '#020304'); }); P.line(f0([[64, 103], [64, 108]]), 1, '#020304'); P.line(f0(arc([[64, 108], [69, 109.6], [73.4, 106.6]])), 1, '#020304');
    // the horns: a full turn each, and the tip of it round to the front
    const spiral = (n, a0, a1) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + (a1 - a0) * t, r = 29 * (1 - t) ** 0.9 + 6; return [102 + Math.cos(a) * r * 0.96, 40 + Math.sin(a) * r * 1.08]; });
    pair((f, m) => { const c = spiral(18, -3.0, 3.9), W = [12.5, 12.4, 11.8, 11, 9.6, 8, 6, 3.6, 0.6], q = C.curve(c, false), rd = []; for (let i = 1; i < 17; i++) { const t = i / 17.6, k = Math.floor(t * (q.length - 1)), p = q[k], r = q[Math.min(q.length - 1, k + 2)], b = q[Math.max(0, k - 2)], a = Math.atan2(r[1] - b[1], r[0] - b[0]), w = W[Math.min(8, Math.round(t * 8))]; rd.push([f([[p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w], [p[0] + Math.cos(a) * 1.8, p[1] + Math.sin(a) * 1.8], [p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]]), 0.8, 2.6]); }
      P.form(f(L(c, W)), { ramp: HN, out: 1, cast: [m ? 1 : -1, 5, 0.6], creases: rd }); });
    // the wool between them
    const tuft = P.form(f0(S(sym([[64, 14, 1], [72, 20], [80, 30], [76, 42], [70, 48], [64, 54, 1]]))), { ramp: WO, lit: 0.06, cast: [0, 4, 0.5] }); P.fur(tuft, { ramp: WO, flow: (x, y) => Math.atan2(y - 22, (x - 64) * 1.4), len: 9, wide: 3, every: 3.4, bend: 2.6, rag: 1, tone: 0.24, tip: 0.18, clump: 0.6, mess: 0.4 });
    const eL = f0([[49.6, 59]])[0], eR = f0([[78.4, 59]])[0]; for (const [e, s] of [[eR, 1], [eL, -1]]) { P.fill(turn(S([[e[0] - 8 * s, e[1] + 3], [e[0], e[1] - 5], [e[0] + 9 * s, e[1] - 5], [e[0] + 6 * s, e[1] + 4]]), TL, e[0], e[1]), '#040608', { a: 0.85 }); gaze(P, e[0], e[1], 6, -0.36 * s + TL, ['#8a70f0', '#d4c8ff', '#ffffff'], s); }
    // the charge, held between them
    P.glow(64, 6, 66, '#8a78ff', { a: 0.6, steps: 6 }); bolt([[27, 16], [40, 12], [47, 16], [58, 7], [66, 12], [78, 5], [86, 10], [100, 3]], 0.8, { out: 1 }); bolt([[27, 16], [31, 3], [43, 7], [47, -5], [59, 2], [63, -11], [74, 1], [80, -4], [91, 6], [100, 3]], 1.8, { out: 1 });
    for (const [p, k] of [[[[47, -5], [41, -13], [46, -19], [40, -30]], 1.1], [[[63, -11], [70, -18], [68, -24], [75, -30]], 1.1], [[[91, 6], [98, -9], [105, -11], [110, -22]], 1], [[[58, 7], [63, 17], [59, 23], [66, 34]], 0.9], [[[100, 3], [111, 7], [114, 17], [126, 24], [123, 36], [131, 45], [125, 58]], 1.2], [[[114, 17], [105, 25]], 0.7], [[[27, 16], [15, 21], [14, 31], [2, 38], [5, 51], [-1, 60], [6, 72]], 1.2], [[[14, 31], [23, 36]], 0.7]]) bolt(p, k, { out: 1, end: 0.2 });
    P.shade(0.5, '#020709', 64, 56);
  });
})();
