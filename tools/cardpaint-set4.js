'use strict';
// THE PAINTINGS, second pass (2026-12-22). The user on the first: "i like the designs but could they be less ugly and more cool". So the same monsters,
// with no big noses, no gaping grins and no mud: sleek outlines, bodies mostly dark, faces in shadow with the eyes burning in it, one strong light behind.
(() => {
  const C = CardPaint, { S, G, E, L, noise, fbm, hash, clamp } = C, { scene, turn, grit, scales, tooth, cracks, HOT, gaze } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 0); fn(mir, 1); };
  const sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse());          // (the right half of a thing, top to bottom)
  const arc = half => mir(half).reverse().concat(half);          // (an open line, from the middle outward on both sides)
  const AMBER = ['#ff7a2a', '#ffb040', '#fff6d8'], HORN = ['#0e0a0c', '#241a1a', '#4a3832', '#86705a', '#c8b088', '#fff0cc'], IRON = ['#0a0a10', '#181820', '#2c2c38', '#4a4a5a', '#7c7c8c', '#c4c2c8'];
  const ridges = (a, n, w) => { const q = C.curve(a, false); return Array.from({ length: n }, (_, i) => { const p = q[Math.floor((i + 1) / (n + 2) * q.length)], r = q[Math.min(q.length - 1, Math.floor((i + 1) / (n + 2) * q.length) + 2)], t = Math.atan2(r[1] - p[1], r[0] - p[0]) + 1.57; return [[[p[0] - Math.cos(t) * w, p[1] - Math.sin(t) * w], [p[0] + Math.cos(t) * w, p[1] + Math.sin(t) * w]], 0.7, 2]; }); };

  // ---------------------------------------------------------------- BLADE 2, ASH JACKAL: black against the sun
  scene('b2', [2, -8, 100], P => {
    const BK = ['#070507', '#100b0e', '#1d1416', '#33201e', '#5a3226', '#96532e', '#e09048'];
    P.back(['#1c0608', '#3e0c0c', '#701812', '#a82c14', '#dc501c', '#ff8430', '#ffba58', '#fff0b8'], (x, y) => { const d = Math.hypot(x - 54, y - 42); if (d < 45) return d < 42.5 ? (y > 62 && Math.floor(y / 3) % 3 === 0 ? '#ffba58' : '#fff0b8') : '#ffba58'; return 0.74 - (d - 45) / 96 + (fbm(x / 44, y / 8, 25) - 0.5) * 0.3; });
    P.ridge(x => 104 + noise(x / 9, 1, 8) * 10, '#4e100e', { fade: ['#a82c14', 30] });
    P.light = { key: [-0.75, -0.5, 0.42], amb: 0.02, pow: 0.72, rim: [-0.95, -0.3], rc: ['#fff0b8', '#ff8a30'], rw: 1.8 };
    P.form(S([[62, 36], [58, 8], [62, -20, 1], [76, 6], [80, 34]]), { ramp: BK, out: 1 });
    // the long neck, mane blown back
    const neck = P.form(S([[70, 74], [62, 98], [48, 126], [40, 190], [142, 190], [140, 128], [124, 88], [108, 54], [92, 34], [76, 46]]), { ramp: BK, puff: 0.6 });
    P.fur(neck, { ramp: BK, flow: (x, y) => 1.2 - (x - 60) * 0.008, len: 20, wide: 3.6, every: 4.4, rag: 1, tone: 0.16, tip: 0.2, clump: 0.5, mess: 0.12 });
    const ear = P.form(S([[74, 42], [74, 8], [88, -28, 1], [98, 4], [98, 44]]), { ramp: BK, out: 1, cast: [-3, 3, 0.5] }); P.form(S([[79, 36], [80, 10], [88, -14, 1], [92, 8], [90, 36]]), { ramp: ['#1a0808', '#4a1410', '#8e2c18', '#d85a28'], rim: false, out: 1 });
    // the head: one clean wedge, ear to nose
    P.form(S([[62, 66], [44, 68], [26, 70], [16, 70], [18, 76], [32, 80], [50, 82], [66, 88], [78, 80]]), { ramp: BK, cast: [2, 4, 0.5] });
    const head = P.form(S([[98, 48], [90, 32], [76, 27], [62, 32], [50, 42], [34, 49], [18, 54], [8, 58], [6, 64], [10, 69], [26, 69], [44, 69], [58, 72], [70, 82], [88, 78]]), { ramp: BK, puff: 0.7, cast: [2, 6, 0.6], bumps: [[64, 38, 12, 4, 4, -0.5], [78, 60, 15, 13, 5], [30, 57, 20, 4, 3, -0.2]], creases: [[[[46, 52], [54, 58], [52, 66]], 1.4, 2.4], [[[24, 60], [34, 57], [42, 59]], 0.9, 1.8], [[[28, 64], [38, 61], [46, 64]], 0.9, 1.8]] });
    P.fur(head, { ramp: BK, flow: (x, y) => 0.3 + (y - 50) * 0.022, len: 14, wide: 2.8, every: 4, rag: 1, tone: 0.16, tip: 0.24, clump: 0.6, mess: 0.1, order: x => x, where: x => clamp((x - 62) / 12), rim: false });
    P.fill(S([[13, 55], [7, 57], [3, 62], [6, 67], [12, 66], [16, 61]]), '#050305'); P.dot(6, 59, '#ff8a30');
    // lips drawn back over the teeth, no more than that
    P.fill(S([[12, 68], [28, 68.4], [46, 68], [58, 72], [46, 74], [28, 73.4], [16, 72]]), '#2a0608'); for (const [x, h] of [[17, 10], [24, 4], [30, 4], [36, 4.4], [42, 5], [48, 5]]) tooth(P, x, 68, h > 8 ? 2.1 : 1.7, x + 0.6, 68 + h); tooth(P, 22, 74, 1.8, 21, 66);
    gaze(P, 58, 50, 8, 0.32, AMBER, -1);
    P.sparks(46, HOT.slice(0, 4), { seed: 17, len: 5, ang: -0.3, mess: 0.4, box: [-10, -10, 134, 130] }); P.shade(0.5, '#120406', 56, 54);
  });

  // ---------------------------------------------------------------- CUP 3, WHITE STAG: the sun comes up in its antlers
  scene('c3', [18, -4, 92], P => {
    const W = ['#241c38', '#3e3558', '#665c80', '#988ea6', '#ccc4c8', '#f6eedc', '#ffffff'], AN = ['#2a120a', '#5c2c10', '#a05c1a', '#e09a30', '#ffd070', '#fff6d0'];
    P.back(['#2c1024', '#54202a', '#8a3a26', '#c4661e', '#f09a30', '#ffc860', '#ffe8a4', '#fffbe0'], (x, y) => { const dx = x - 64, dy = y - 26, d = Math.hypot(dx, dy); if (d < 31) return d < 28.6 ? '#fffbe0' : '#ffe8a4'; const a = Math.atan2(dy, dx), r = Math.cos(a * 16) > 0.35 ? 0.09 : 0; return 0.82 - (d - 31) / 118 + r * clamp(1.4 - d / 90) + (fbm(x / 40, y / 10, 21) - 0.5) * 0.14; });
    P.ridge(x => 98 - Math.abs(((x + 30) % 40) - 20) * 0.7 - noise(x / 4, 1, 5) * 4, '#6e2c24', { fade: ['#c4661e', 30] }); P.mist(88, 124, '#ffc860', 0.4, { bg: 1, seed: 5 });
    P.light = { key: [-0.35, -0.5, 0.8], amb: 0.1, pow: 0.8, rim: [0, -1], rc: ['#fffbe0', '#ffd878'], rw: 1.6 };
    // antlers: a lyre of gold, tines like flames
    two((f, m) => { const T = (a, w) => P.form(f(L(a, w)), { ramp: AN, out: 1, cast: [m ? -1 : 1, 2, 0.4] });
      T([[72, 28], [84, 14], [104, 10], [120, -6], [120, -27]], [4.4, 4, 3.6, 2.6, 0.4]); T([[84, 14], [84, -4], [92, -20]], [3, 2.4, 0.4]); T([[100, 11], [102, -8], [110, -26]], [2.8, 2.2, 0.4]); T([[112, 3], [128, -2], [140, -14]], [2.6, 1.8, 0.4]); T([[78, 22], [94, 28], [106, 22]], [2.6, 1.8, 0.4]); T([[74, 26], [70, 12], [74, 0]], [2.2, 1.6, 0.4]); });
    // chest and mane, a cold blue shadow with the light only on its edges
    const WD = ['#160e26', '#2a2040', '#463860', '#6c5c82', '#a294a8', '#dcccc4', '#fffbe8'];
    const body = P.form(S(sym([[64, 60], [76, 66], [84, 88], [104, 104], [130, 120], [142, 190]])), { ramp: WD, puff: 0.5, amb: 0, pow: 0.66 }); P.fur(body, { ramp: WD, flow: x => 1.57 + (64 - x) * 0.02, len: 24, wide: 4.4, every: 5, rag: 1, tone: 0.16, tip: 0.12, clump: 0.3, mess: 0.06 });
    P.fur(P.form(S(sym([[64, 70], [78, 74], [84, 96], [76, 122], [64, 140, 1]])), { ramp: W, cast: [0, 4, 0.4], lit: -0.1 }), { ramp: W, flow: x => 1.57 + (64 - x) * 0.024, len: 22, wide: 3.6, every: 4.4, rag: 1, tone: 0.16, tip: 0.1, clump: 0.3, mess: 0.05 });
    two((f, m) => { P.form(f(S([[76, 40], [88, 27], [104, 20], [116, 20, 1], [108, 33], [94, 44], [80, 50]])), { ramp: W, cast: [0, 2, 0.4] }); P.fill(f(S([[84, 41], [93, 31], [109, 23.6, 1], [102, 33], [92, 41]])), '#6a4458'); });
    // the head: long, fine-boned, the light down one side of it
    P.form(S(sym([[64, 24], [74, 27], [80, 36], [81, 46], [77, 58], [73, 72], [72.6, 86], [72, 94], [68, 101], [64, 103]])), { ramp: W, puff: 0.75, cast: [0, 7, 0.65], bumps: [[64, 60, 4, 36, 4], [77, 42, 6, 4, 4, 0.5], [51, 42, 6, 4, 4, -0.5]], creases: [[[[77, 56], [71, 68], [70, 84]], 1.6, 2.2], [[[51, 56], [57, 68], [58, 84]], 1.6, 2.2]] });
    P.form(S(sym([[64, 88], [70, 88], [72, 93], [68, 99], [64, 101]])), { ramp: ['#120c1c', '#221a32', '#443a58', '#7c7090', '#c4bccc'], puff: 0.8, rim: false }); two(f => P.fill(f(E(68.4, 93, 1.7, 1.2, -0.4)), '#08050c')); P.line([[64, 96], [64, 101]], 0.8, '#08050c'); P.line(arc([[64, 101], [68, 103.4], [72, 98]]), 0.8, '#3e3558');
    two(f => P.fill(f(S([[68, 53], [73, 46], [82, 43], [81, 51], [74, 55]])), '#2a1c3c', { a: 0.85 })); gaze(P, 75, 49.6, 5.4, -0.42, ['#e07818', '#ffc040', '#fffbe0'], 1); gaze(P, 53, 49.6, 5.4, 0.42, ['#e07818', '#ffc040', '#fffbe0'], -1);
    // the mark on its brow
    P.glow(64, 38, 14, '#ffc860', { a: 0.6, steps: 4 }); P.fill(S([[64, 28, 1], [67.4, 38], [64, 48, 1], [60.6, 38]]), '#ffc860'); P.fill(S([[64, 32, 1], [65.6, 38], [64, 44, 1], [62.4, 38]]), '#fffbe0');
    P.sparks(40, ['#fffbe0', '#ffd070'], { seed: 27, box: [-12, -24, 140, 120] }); P.shade(0.5, '#1c0a1c', 64, 50);
  });

  // ---------------------------------------------------------------- CUP 2, GLEANER: no face under the hood, only the light he took with him
  scene('c2', [16, 2, 96], P => {
    const HD = ['#060a08', '#0d1410', '#18241a', '#2a3c28', '#48603a', '#7e8c4c', '#d8c468'], WH = ['#4a240a', '#96561a', '#e0982c', '#ffd060', '#fff6c8'], ST = ['#14141c', '#30323e', '#5e626e', '#a0a4a8', '#e8e4d8', '#ffffff'];
    P.back(['#120a0c', '#2a1410', '#4e2612', '#844014', '#bc661a', '#ec9830', '#ffcc68', '#fff2c0'], (x, y) => { const d = Math.hypot(x - 64, y - 40); return 0.84 - d / 104 + (fbm(x / 44, y / 9, 45) - 0.5) * 0.28; });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 44; i++) { const x = -12 + i * 3.6 + hash(i, r, 7) * 3, y = 104 + r * 12, h = 14 + r * 4 + hash(i, r, 8) * 6, l = (hash(i, r, 9) - 0.3) * 6, c = ['#844014', '#54260e', '#2e140c'][r]; P.line([[x, y + 10], [x + l * 0.4, y - h * 0.5], [x + l, y - h]], 0.8, c); P.fill(E(x + l, y - h, 1.1, 3.2, 0.3), c, { fig: 0 }); }
    P.light = { key: [-0.45, 0.35, 0.82], amb: 0.02, pow: 0.74, rim: [0, -1], rc: ['#ffe8a0', '#ffa030'], rw: 1.6 };
    // the sheaf on his back stands up behind him like a crown
    for (let i = 0; i < 27; i++) { const a = -Math.PI / 2 + (i - 13) * 0.105 + (hash(i, 1, 4) - 0.5) * 0.05, l = 66 + hash(i, 2, 4) * 14 + (i % 2) * 6, x = 64 + Math.cos(a) * l * 0.92, y = 56 + Math.sin(a) * l, o = { out: 1, fig: 1 }; P.line([[64 + (i - 13) * 0.8, 70], [(64 + x) / 2, (62 + y) / 2], [x, y]], [1.6, 1.1], i % 2 ? '#96561a' : '#e0982c', o); for (let k = 0; k < 5; k++) { const t = 1 - k * 0.055, px = 64 + (x - 64) * t, py = 56 + (y - 56) * t, s = k % 2 ? 1 : -1; P.fill(E(px + Math.cos(a + 1.57) * s * 1.3, py + Math.sin(a + 1.57) * s * 1.3, 1.5, 3, a + 1.57 + s * 0.35), WH[2 + ((i + k) % 3)], o); } P.line([[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], 0.5, '#fff6c8', o); }
    // cloak: two great dark wings of cloth
    P.form(S(sym([[64, 66], [84, 72], [106, 84], [126, 106], [138, 140], [142, 190]])), { ramp: HD, creases: [[[[84, 84], [98, 118], [102, 184]], 3, 5], [[[44, 84], [30, 118], [26, 184]], 3, 5], [[[72, 100], [76, 184]], 3, 5], [[[56, 100], [52, 184]], 3, 5], [[[108, 92], [120, 130]], 2, 4], [[[20, 92], [8, 130]], 2, 4]] });
    two(f => { for (let i = 0; i < 3; i++) P.form(f(S([[74 + i * 13, 82 + i * 5], [90 + i * 13, 82 + i * 7], [94 + i * 13, 100 + i * 8, 1], [84 + i * 13, 96 + i * 7], [78 + i * 12, 103 + i * 7, 1]])), { ramp: HD, cast: [0, 3, 0.5] }); });
    // the hood, a point at the brow
    P.form(S(sym([[64, 6, 1], [78, 15], [90, 36], [94, 60], [86, 80], [64, 92]])), { ramp: HD, cast: [0, 6, 0.6], creases: [[[[74, 20], [84, 42], [82, 70]], 2, 3.4], [[[54, 20], [44, 42], [46, 70]], 2, 3.4], [[[64, 8], [64, 22]], 1, 2]] });
    P.fill(S(sym([[64, 22, 1], [75, 32], [81, 50], [77, 68], [64, 80]])), '#050304'); P.line(arc([[64, 22], [75, 32], [81, 50], [77, 68]]), 1.3, '#7e8c4c');
    P.form(S(sym([[64, 58], [73, 60], [76, 68], [71, 86], [64, 108, 1]])), { ramp: ['#1a1012', '#4a3430', '#94704e', '#e0b878', '#fff2c8'], hide: 1 }); P.fur(P.form(S(sym([[64, 58], [73, 60], [76, 68], [71, 86], [64, 108, 1]])), { ramp: ['#1a1012', '#4a3430', '#94704e', '#e0b878', '#fff2c8'], cast: [0, 4, 0.5] }), { ramp: ['#1a1012', '#4a3430', '#94704e', '#e0b878', '#fff2c8'], flow: x => 1.57 + (64 - x) * 0.03, len: 18, wide: 2.4, every: 2.8, rag: 1, tone: 0.16, tip: 0.1, clump: 0.5, rim: false });
    gaze(P, 72, 48, 6, -0.24, AMBER, 1); gaze(P, 56, 48, 6, 0.24, AMBER, -1);
    // the sickle, up out of the card
    P.form(L([[100, 128], [106, 98], [108, 74]], [3, 3, 2.8]), { ramp: ['#160a06', '#3a1e0e', '#7a4418', '#c88434'], cast: [2, 2, 0.4] }); P.form(S([[104, 78, 1], [122, 68], [134, 42], [128, 10], [104, -14, 1], [116, 14], [119, 40], [112, 60], [103, 70, 1]]), { ramp: ST, out: 1, puff: 0.5, cast: [-2, 3, 0.4], rim: ['#ffffff', '#ffd070'], creases: [[[[110, 68], [124, 46], [122, 16]], 0.9, 2.4]] });
    for (let i = 0; i < 4; i++) P.form(L([[97, 92 + i * 5], [106, 90 + i * 5], [113, 94 + i * 5]], [2.6, 3.2, 2.4]), { ramp: HD.slice(0, 6), cast: [0, 1.5, 0.5], rim: false });
    // the fire he carries low, in the other hand
    P.glow(22, 100, 54, '#ff9a30', { a: 0.55, steps: 6 }); P.line([[26, 78], [14, 92]], 1, '#0c0808'); P.line([[26, 78], [34, 92]], 1, '#0c0808'); P.fill(S([[12, 96], [15, 84], [13, 74, 1], [21, 82], [24, 66, 1], [30, 82], [35, 76, 1], [34, 96]]), '#ff8a30'); P.fill(S([[16, 96], [19, 86], [24, 74, 1], [28, 86], [31, 96]]), '#ffd070'); P.fill(S([[20, 96], [23, 84, 1], [27, 96]]), '#fffbe0'); P.form(S([[8, 94], [23, 97], [39, 94], [33, 107], [23, 110], [13, 107]]), { ramp: ['#0c0808', '#241614', '#5a3018', '#c87830'], rim: false }); for (const x of [15, 23, 31]) P.line([[x, 97], [x + (23 - x) * 0.2, 107]], 1, '#ff8a30');
    P.sparks(50, ['#fff6c8', '#ffc048', '#ff8a30'], { seed: 61, box: [-12, -24, 138, 116] }); P.shade(0.55, '#0c0506', 62, 54);
  });

  // ---------------------------------------------------------------- CUP 4, MILLSTONE MAN: a smith's saint, the hot wheel for a halo
  scene('c4', [18, 2, 92], P => {
    const ST = ['#0e0b0d', '#1c171a', '#322a2c', '#524644', '#806c5c', '#c0a07c', '#f4dcac'], SK = ['#2a100e', '#64301e', '#a85a34', '#e08c50', '#ffc080', '#ffe8b8'], WB = ['#2a2430', '#5c5058', '#988a8c', '#ccc0b4', '#f4ead8', '#fffdf0'], RD = ['#2e0808', '#6e160e', '#b83414', '#ee6a20', '#ffa840', '#fff0a8'], CL = ['#080608', '#120d10', '#221a1c', '#3a2c2a', '#5e4638', '#9a7048'];
    P.back(['#1c0a0c', '#3c140e', '#6c2a10', '#a44a14', '#d8741e', '#ffa838', '#ffd478', '#fff6cc'], (x, y) => 0.86 - Math.hypot(x - 64, y - 42) / 112 + (fbm(x / 40, y / 10, 71) - 0.5) * 0.24);
    P.light = { key: [0, -0.8, 0.5], amb: 0.03, pow: 0.74, rim: [0, -1], rc: ['#fff6cc', '#ff9a30'], rw: 1.6 };
    P.glow(64, 44, 88, '#ff8a30', { a: 0.6, steps: 6, bg: 1 });
    P.form(E(64, 44, 71, 68), { ramp: ST, puff: 0.12, out: 1, tex: (x, y) => { const a = Math.atan2(y - 44, x - 64), d = Math.hypot(x - 64, (y - 44) * 1.04), g = (a / (Math.PI * 2) * 14 + d * 0.012 + 20) % 1; return (g < 0.07 && d < 58 ? -0.4 : g < 0.13 && d < 58 ? 0.14 : 0) + (d > 57 && d < 60 ? -0.42 : 0) - (d < 57 ? 0.06 : 0) + (noise(x / 3, y / 3, 5) - 0.5) * 0.1; } });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.22, x = 64 + Math.cos(a) * 65, y = 44 + Math.sin(a) * 62; if (y > 118) continue; const R = q => turn(q, a + 1.57, x, y), rn = [[[x - 3, y - 3], [x - 3, y + 3], [x + 3, y - 3], [x + 3, y + 3]], [[x - 3, y + 3], [x, y - 3], [x + 3, y + 3]], [[x - 3, y - 2], [x + 3, y - 2], [x, y + 3]]][i % 3]; P.glow(x, y, 9, '#ff7a2a', { a: 0.5, steps: 3, on: 1 }); P.line(R(rn), 2.2, HOT[3], { out: 1 }); P.line(R(rn), 1, HOT[1], { out: 1 }); }
    // the shoulders: dark hide and a fur mantle
    P.form(S(sym([[64, 80], [92, 86], [118, 100], [136, 130], [142, 190]])), { ramp: CL }); const fm = P.form(S(sym([[64, 86], [90, 82], [114, 92], [134, 116], [128, 134], [104, 120], [84, 116], [64, 126]])), { ramp: CL, cast: [0, 4, 0.5] }); P.fur(fm, { ramp: CL, flow: x => 1.57 + (64 - x) * 0.014, len: 16, wide: 3.4, every: 4, rag: 1, tone: 0.2, tip: 0.24, clump: 0.4 });
    // the face: cut, not dough. Brow down over the eyes
    P.form(S(sym([[64, 24], [78, 28], [85, 42], [84, 58], [78, 74], [64, 82]])), { ramp: SK, puff: 0.6, cast: [0, 6, 0.6], bumps: [[76, 60, 6, 3, 4, 0.5], [52, 60, 6, 3, 4, -0.5]], creases: [[[[80, 58], [74, 66], [74, 74]], 1.8, 3.4], [[[48, 58], [54, 66], [54, 74]], 1.8, 3.4], [[[56, 36], [64, 38], [72, 36]], 0.8, 1.4]] });
    P.fill(S(sym([[64, 48], [70, 47], [83, 43], [82, 53], [74, 57], [68, 55], [64, 53]])), '#140708', { a: 0.85 }); P.form(S(sym([[64, 44], [67, 46], [68, 58], [70, 64], [64, 67]])), { ramp: SK, cast: [0, 3, 0.4], rim: false });
    two((f, m) => { P.fur(P.form(f(S([[66, 47], [76, 42], [88, 37, 1], [84, 45], [72, 50]])), { ramp: RD, lit: 0.05, cast: [0, 2, 0.5] }), { ramp: RD, flow: () => (m ? Math.PI + 0.4 : -0.4), len: 9, wide: 2, every: 2.4, rag: 1, tone: 0.2, rim: false }); });
    gaze(P, 74, 51.5, 5.4, -0.2, AMBER, 1); gaze(P, 54, 51.5, 5.4, 0.2, AMBER, -1);
    // hair like the fire it stands in
    const hair = P.form(S(sym([[64, 22, 1], [72, 27], [82, 33], [88, 48], [94, 32], [98, 14, 1], [88, 12], [86, -8, 1], [76, 2], [70, -20, 1], [64, -6]])), { ramp: RD, out: 1, lit: 0.05 }); P.fur(hair, { ramp: RD, flow: (x, y) => -1.57 + (x - 64) * 0.022, len: 20, wide: 3.6, every: 4, rag: 1, tone: 0.2, tip: 0.26, clump: 0.4, mess: 0.08, out: 1, order: (x, y) => -y });
    // the beard, plaited, ringed in gold
    const bd = P.form(S(sym([[64, 68], [76, 66], [85, 56], [88, 76], [82, 96], [74, 116], [64, 124]])), { ramp: WB, cast: [0, 6, 0.6], puff: 0.6 }); P.fur(bd, { ramp: WB, flow: x => 1.57 + (64 - x) * 0.018, len: 22, wide: 3.8, every: 4.2, rag: 1, tone: 0.16, tip: 0.1, clump: 0.3, mess: 0.06 });
    two((f, m) => { P.fur(P.form(f(S([[64, 68], [74, 68], [86, 78, 1], [76, 78], [66, 74]])), { ramp: WB, lit: 0.12, cast: [0, 2, 0.4] }), { ramp: WB, flow: () => (m ? Math.PI - 0.5 : 0.5), len: 14, wide: 2.6, every: 3, rag: 1, tone: 0.12, rim: false }); });
    for (const [x, y, w, h] of [[64, 104, 9, 4], [82, 92, 5, 3], [46, 92, 5, 3]]) { P.form(S([[x - w * 0.7, y + h, 1], [x - w * 1.1, y + h + 12], [x, y + h + 26, 1], [x + w * 1.1, y + h + 12], [x + w * 0.7, y + h, 1]]), { ramp: WB, cast: [0, 3, 0.5], creases: [[[[x - w * 0.3, y + h], [x - w * 0.3, y + h + 16]], 0.8, 2.4], [[[x + w * 0.3, y + h], [x + w * 0.3, y + h + 16]], 0.8, 2.4]] }); P.form(S([[x - w - 1, y - h, 1], [x, y - h + 1.4], [x + w + 1, y - h, 1], [x + w, y + h, 1], [x, y + h + 1.4], [x - w, y + h, 1]]), { ramp: ['#5c2c0e', '#a8641a', '#f0b040', '#fff4c0'], cast: [0, 3, 0.5], rim: ['#fff4c0'], creases: [[[[x - w, y], [x, y + 1.4], [x + w, y]], 0.7, 2.6]] }); }
    P.sparks(56, HOT.slice(0, 3), { seed: 73, box: [-12, -28, 140, 112] }); P.shade(0.5, '#140608', 64, 52);
  });

  // ---------------------------------------------------------------- LEAF 3, TUSKER: straight at you, back on fire
  scene('l3', [8, 0, 112], P => {
    const FU = ['#080506', '#120b0b', '#211413', '#38201a', '#5c3424', '#945a34', '#dca058'], HK = ['#380a08', '#841a0c', '#d04416', '#ff8428', '#ffc858', '#fff8d0'], IV = ['#2e2018', '#6a523a', '#b09468', '#ead8a8', '#fffbe8', '#ffffff'], SN = ['#0e0708', '#24110f', '#46231c', '#7a4030', '#b87858'];
    P.back(['#050d08', '#0b1c10', '#15331c', '#26562c', '#46803c', '#80b050', '#ccdc80', '#fbfcd0'], (x, y) => { const d = Math.hypot((x - 64) / 58, (y - 18) / 70); return clamp(1 - d * 0.62, 0.08) + (fbm(x / 16, y / 16, 91) - 0.5) * 0.24; });
    for (const [x, w, c] of [[4, 7, '#0b1c10'], [26, 4, '#15331c'], [104, 4, '#15331c'], [122, 8, '#0b1c10'], [40, 2.4, '#26562c'], [92, 2.4, '#26562c']]) P.fill(G([[x - w, -32], [x + w, -32], [x + w * 1.4, 140], [x - w * 1.4, 140]]), c, { fig: 0 });
    P.light = { key: [0, -0.8, 0.5], amb: 0.02, pow: 0.74, rim: [0, -1], rc: ['#fbfcd0', '#c8b050'], rw: 1.7 };
    const body = P.form(S(sym([[64, 6], [90, 14], [114, 40], [130, 80], [138, 130], [140, 190]])), { ramp: FU, puff: 0.6 }); P.fur(body, { ramp: FU, flow: x => 1.57 + (64 - x) * 0.018, len: 20, wide: 3.8, every: 4.6, rag: 1, tone: 0.16, tip: 0.18, clump: 0.5, mess: 0.12 });
    // the hackles, alight, from the shoulders to the brow
    P.glow(64, 6, 54, '#ff8428', { a: 0.5, steps: 6 }); const mane = P.form(S(sym([[64, -22, 1], [72, -8], [82, -14, 1], [86, 6], [98, 6, 1], [92, 26], [80, 42], [64, 50]])), { ramp: HK, out: 1, lit: 0.06 }); P.fur(mane, { ramp: HK, flow: x => -1.57 + (x - 64) * 0.026, len: 22, wide: 3.8, every: 4, rag: 1, tone: 0.2, tip: 0.24, clump: 0.4, mess: 0.1, out: 1, order: (x, y) => -y });
    two((f, m) => { P.form(f(S([[80, 40], [92, 26], [110, 16, 1], [106, 36], [90, 50]])), { ramp: FU, cast: [0, 3, 0.4] }); P.fill(f(S([[87, 40], [95, 30], [105, 23, 1], [101, 35], [91, 45]])), '#4a1812'); });
    // the head: a black wedge, plated at the brow
    const head = P.form(S(sym([[64, 34], [78, 34], [91, 46], [90, 64], [82, 80], [79, 100], [72, 112], [64, 114]])), { ramp: FU, puff: 0.6, cast: [0, 8, 0.7], bumps: [[78, 50, 11, 5, 6, 0.45], [50, 50, 11, 5, 6, -0.45], [64, 72, 6, 26, 5]], creases: [[[[76, 70], [72, 82], [74, 94]], 2, 3.4], [[[52, 70], [56, 82], [54, 94]], 2, 3.4], [[[60, 58], [64, 62], [68, 58]], 1, 2.4]] });
    P.fur(head, { ramp: FU, flow: (x, y) => Math.atan2(y - 104, x - 64) * 1, len: 12, wide: 2.8, every: 3.8, rag: 1, tone: 0.14, tip: 0.2, clump: 0.4, where: (x, y) => clamp((62 - y) / 14 + Math.max(0, Math.abs(x - 64) - 15) / 8), order: (x, y) => -Math.hypot(x - 64, y - 104) * -1, rim: false });
    P.form(S(sym([[64, 94], [74, 95], [78, 103], [73, 112], [64, 115]])), { ramp: SN, puff: 0.6, cast: [0, 4, 0.5], rim: ['#ffd8a8'] }); two(f => P.fill(f(E(69.4, 104, 2.6, 3.4, -0.3)), '#050203'));
    gaze(P, 80, 60, 7, -0.42, ['#ff5a1c', '#ffa030', '#fff6d8'], 1); gaze(P, 48, 60, 7, 0.42, ['#ff5a1c', '#ffa030', '#fff6d8'], -1);
    // the tusks, sweeping wide, past the edges
    two((f, m) => { const a = [[76, 108], [94, 112], [114, 98], [126, 70], [120, 38]], b = [[72, 112], [84, 104], [90, 88]]; P.form(f(L(b, [4, 3.4, 0.4])), { ramp: IV, cast: [0, 2, 0.4] }); P.form(f(L(a, [6, 8, 7, 4.8, 0.4])), { ramp: IV, out: 1, cast: [m ? -2 : 2, 5, 0.6], rim: ['#ffffff', '#fff0b8'], creases: ridges(f(a), 5, 6).slice(0, 3) }); const g = f([[103, 107]])[0]; P.form(turn(G([[g[0] - 3, g[1] - 9], [g[0] + 3, g[1] - 9], [g[0] + 3, g[1] + 9], [g[0] - 3, g[1] + 9]]), m ? 0.42 : -0.42, g[0], g[1]), { ramp: ['#2a1a10', '#6a4418', '#c88a30', '#ffe090'], rim: ['#fff0b8'], cast: [0, 2, 0.4] }); });
    P.mist(108, 144, '#b8a860', 0.55, { seed: 12 }); for (let i = 0; i < 26; i++) { const a = -2.9 + hash(i, 1, 14) * 2.7, d = 14 + hash(i, 2, 14) * 54, r = 0.7 + hash(i, 3, 14) * 1.7; P.fill(E(64 + Math.cos(a) * d * 1.3, 132 + Math.sin(a) * d * 0.4, r, r * 0.8, a), i % 3 ? '#120b0b' : '#5c3424'); }
    P.sparks(60, HOT.slice(0, 4), { seed: 97, box: [-10, -28, 138, 112] }); P.shade(0.55, '#040a06', 64, 54);
  });

  // ---------------------------------------------------------------- LEAF 5, EMBER WHELP: small yet, and already holding itself like the big one
  scene('l5', [8, 0, 108], P => {
    const DR = ['#0a080b', '#161116', '#271d22', '#432e30', '#6e4840', '#a87452', '#ecc488'], HN = ['#140e10', '#3a2c2a', '#7c6652', '#c8b088', '#fff4d4'], MB = ['#2e0a0a', '#6a180e', '#b43a16', '#f0742a', '#ffb850', '#fff0b0'];
    P.back(['#04100b', '#0a2016', '#143a26', '#236040', '#3e8c5c', '#74bc80', '#bce8a4', '#f8ffd4'], (x, y) => { const d = Math.hypot((x - 64) / 56, (y - 30) / 60); return clamp(0.98 - d * 0.6, 0.08) + (fbm(x / 15, y / 15, 111) - 0.5) * 0.28; });
    for (const [x, w, c] of [[8, 7, '#0a2016'], [28, 3.4, '#143a26'], [116, 7, '#0a2016'], [96, 3, '#143a26']]) P.fill(G([[x - w, -32], [x + w, -32], [x + w * 1.4, 140], [x - w * 1.4, 140]]), c, { fig: 0 });
    P.light = { key: [-0.35, -0.7, 0.55], amb: 0.03, pow: 0.76, rim: [0.2, -1], rc: ['#f8ffd4', '#a8d880'], rw: 1.6 };
    // wings thrown up, the light through them
    const wing = (pts, bones, k) => { P.form(S(pts), { ramp: MB, out: 1, puff: 0.3, rim: false, amb: 0, pow: 0.3, tex: (x, y) => clamp(0.74 - Math.hypot(x - 68, y - 66) / 116) * k + (noise(x / 4, y / 6, 6) - 0.5) * 0.14 }); for (const b of bones) P.form(L(b, [3.6, 2.2, 0.5]), { ramp: DR, out: 1, rw: 1, cast: [1, 2, 0.4] }); };
    wing([[66, 92], [50, 58], [40, 20], [28, -18, 1], [20, 8], [-4, 8, 1], [8, 34], [-8, 54, 1], [18, 62], [18, 80, 1], [44, 84]], [[[62, 84], [42, 34], [28, -17]], [[50, 54], [24, 26], [-3, 9]], [[54, 64], [26, 56], [-7, 54]], [[58, 74], [36, 74], [18, 79]]], 0.8);
    wing([[80, 92], [84, 56], [96, 18], [110, -22, 1], [116, 6], [138, 0, 1], [128, 30], [143, 48, 1], [120, 60], [124, 80, 1], [102, 88]], [[[82, 86], [94, 34], [110, -21]], [[90, 54], [112, 24], [137, 1]], [[88, 66], [116, 52], [142, 48]], [[86, 78], [106, 76], [123, 79]]], 1);
    // chest: the fire shows through its plates
    P.form(L([[96, 128], [122, 122], [130, 100], [120, 88]], [8, 6, 3.6, 0.6]), { ramp: DR }); const body = P.form(S([[38, 190], [42, 134], [54, 108], [72, 92], [92, 98], [104, 126], [110, 190]]), { ramp: DR, puff: 0.7, tex: scales(7, 0.1) }); P.form(S([[42, 190], [46, 138], [56, 112], [68, 100], [74, 116], [68, 146], [66, 190]]), { ramp: MB, rim: false, amb: 0.2, creases: [0, 1, 2, 3, 4, 5].map(i => [[[44, 116 + i * 8], [58, 119 + i * 8], [74, 113 + i * 8]], 1.1, 3]) });
    // the neck, an S, spined
    const sp = [[92, 104], [96, 80], [86, 54], [70, 40]], q = C.curve(sp, false); for (let i = 0; i < 8; i++) { const p = q[Math.floor((i + 0.3) / 8 * q.length)], a = -0.1 - i * 0.13; P.form(L([[p[0], p[1]], [p[0] + Math.cos(a) * 11, p[1] + Math.sin(a) * 11 - 2], [p[0] + Math.cos(a) * 18, p[1] + Math.sin(a) * 18 - 7]], [3.2, 2, 0.4]), { ramp: HN }); }
    const nk = P.form(L([[78, 118], [88, 84], [80, 58], [66, 46]], [16, 11.5, 9.5, 10]), { ramp: DR, tex: scales(5, 0.12), cast: [2, 4, 0.5] }); cracks(P, [[[80, 74], [86, 82], [82, 92]], [[84, 60], [80, 68]]], nk, 0.9);
    // the head: a blade, horns laid back along it
    P.form(L([[66, 34], [82, 20], [102, 14], [118, 2]], [4, 3.4, 2.2, 0.4]), { ramp: HN, out: 1 }); P.glow(20, 58, 40, '#ff8a30', { a: 0.6, steps: 6 });
    P.fill(S([[52, 55], [30, 56], [18, 56], [6, 52, 1], [4, 60], [-8, 64, 1], [6, 68], [20, 65], [44, 64], [58, 62]]), '#ff8a30'); P.fill(S([[52, 56], [30, 58], [14, 57, 1], [10, 62], [22, 63], [46, 62]]), '#ffe08a'); P.form(S([[70, 58], [56, 60], [40, 63], [24, 65], [22, 69], [34, 72], [52, 71], [70, 68]]), { ramp: DR, cast: [2, 3, 0.5] });
    const head = P.form(S([[82, 52], [78, 36], [66, 28], [54, 31], [42, 39], [26, 44], [14, 50], [14, 56], [28, 57], [44, 56], [56, 59], [68, 66], [80, 62]]), { ramp: DR, puff: 0.7, cast: [2, 5, 0.6], bumps: [[58, 36, 12, 4, 5, -0.5], [70, 52, 9, 9, 4]], creases: [[[[34, 49], [46, 48], [56, 52]], 1.2, 2.4]] }); cracks(P, [[[70, 38], [68, 46], [74, 52]]], head, 0.8);
    P.form(L([[72, 38], [90, 30], [108, 32], [124, 24]], [4.8, 4, 2.6, 0.4]), { ramp: HN, cast: [1, 4, 0.5] }); P.form(L([[76, 54], [88, 52], [98, 46]], [3.4, 2.2, 0.4]), { ramp: HN, cast: [0, 2, 0.4] });
    for (const [x, h] of [[19, 7], [26, 4], [33, 4.4], [40, 4], [47, 5]]) tooth(P, x, 56, 1.7, x + 0.6, 56 + h); P.fill(E(18, 50, 1.4, 0.9, 0.4), '#050304');
    gaze(P, 55, 43, 6.4, 0.42, ['#ff8a20', '#ffd040', '#fffbe0'], -1);
    P.sparks(50, HOT.slice(0, 3), { seed: 115, box: [-14, -10, 120, 110] }); P.shade(0.52, '#030c08', 62, 56);
  });

  // ---------------------------------------------------------------- STONE 4, ROAD OGRE: the moon behind him, and what is left of his face in the dark of the helm
  scene('s4', [18, 2, 92], P => {
    const GR = ['#080c0a', '#101a14', '#1c2e20', '#30492c', '#54703c', '#8aa054', '#dce89c'];
    P.back(['#0a0a12', '#14141e', '#22222e', '#383844', '#5a5862', '#8c8686', '#c4b8a4', '#fbf2d8'], (x, y) => { const d = Math.hypot(x - 64, y - 34); if (d < 44) return d < 42 ? (noise(x / 8, y / 8, 2) > 0.64 ? '#c4b8a4' : '#fbf2d8') : '#c4b8a4'; return 0.64 - (d - 44) / 116 + (fbm(x / 36, y / 10, 141) - 0.5) * 0.3; });
    P.ridge(x => 100 - Math.floor(hash(Math.floor((x + 40) / 15), 3, 7) * 4) * 6, '#1c1c28'); P.mist(84, 124, '#8c8686', 0.4, { bg: 1, seed: 14 });
    P.light = { key: [0, -0.85, 0.45], amb: 0.03, pow: 0.72, rim: [0, -1], rc: ['#fffbe8', '#b8b4a0'], rw: 1.8 };
    P.form(S(sym([[64, 70], [94, 74], [120, 90], [138, 120], [142, 190]])), { ramp: GR, puff: 0.7, bumps: [[86, 132, 20, 16, 7], [42, 132, 20, 16, 7]], creases: [[[[64, 112], [64, 160]], 2, 4]] });
    // iron on both shoulders, spiked
    two((f, m) => { for (const [a, b] of [[[104, 80], [112, 56]], [[118, 88], [134, 66]]]) P.form(f(L([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [6, 3.6, 0.4])), { ramp: IRON, out: 1 }); P.form(f(S([[86, 92], [96, 78], [114, 76], [132, 92], [138, 118], [124, 124], [104, 112]])), { ramp: IRON, cast: [0, 5, 0.6], creases: [[f([[92, 98], [110, 94], [130, 108]]), 1, 3.4]] }); });
    for (let i = 0; i < 9; i++) { const x = 28 + i * 9, y = 104 + Math.sin(i / 8 * Math.PI) * 14; P.form(E(x, y, 5.2, 3.6, (i - 4) * -0.16 + (i % 2) * 0.5), { ramp: IRON, cast: [0, 2, 0.6], rim: ['#c4c2c8'] }); P.fill(E(x, y, 2, 1), '#0a0a10'); }
    // horns, wide, ridged, out of the card on both sides
    two((f, m) => { const a = [[84, 18], [108, 20], [128, 6], [130, -24]]; P.form(f(L(a, [8.4, 8, 5.4, 0.5])), { ramp: HORN, out: 1, cast: [0, 3, 0.4], creases: ridges(f(a), 6, 8).slice(0, 5) }); });
    // the jaw, set
    const head = P.form(S(sym([[64, 20], [84, 26], [94, 46], [95, 68], [90, 86], [78, 99], [64, 102]])), { ramp: GR, puff: 0.6, cast: [0, 8, 0.65], bumps: [[84, 72, 8, 6, 5, 0.4], [44, 72, 8, 6, 5, -0.4], [64, 94, 15, 7, 6]], creases: [[[[82, 74], [77, 84], [80, 92]], 1.6, 3], [[[46, 74], [51, 84], [48, 92]], 1.6, 3]] });
    two(f => { for (const [a, w] of [[[[86, 64], [84, 78], [80, 94]], 3.4], [[[92, 62], [92, 72], [89, 84]], 2]]) P.line(f(a), w, '#a82a18', { a: 0.85, clip: head }); });
    P.fill(S(sym([[64, 46], [80, 46], [93, 44], [92, 62], [80, 67], [64, 62]])), '#050506', { a: 0.94, clip: head });
    P.line(arc([[64, 83], [74, 84], [84, 88]]), 1.8, '#080605'); for (const x of [56, 60.6, 67.4, 72]) tooth(P, x, 87, 1.9, x, 82.4);
    tooth(P, 80, 91, 4.6, 87, 62, { b: 3, ramp: HORN.slice(2), edge: '#241a1a', cast: [1, 3, 0.5] }); tooth(P, 48, 91, 4.6, 41, 62, { b: -3, ramp: HORN.slice(2), edge: '#241a1a', cast: [-1, 3, 0.5] }); two(f => P.form(f(G([[77.4, 79], [87.4, 81], [86.8, 85], [76.8, 83]])), { ramp: ['#5c2c0e', '#c08024', '#ffd060', '#fff4c0'], rim: false }));
    // the helm, and the bar of it down between his eyes
    P.form(S(sym([[64, 0, 1], [78, 4], [91, 18], [97, 42], [96, 60, 1], [88, 52], [76, 51], [70, 57], [69, 72], [64, 79, 1]])), { ramp: IRON, cast: [0, 5, 0.7], puff: 0.6, creases: [[[[64, 2], [64, 48]], 1.2, -3], [[[78, 6], [84, 28], [84, 48]], 0.9, 3], [[[50, 6], [44, 28], [44, 48]], 0.9, 3]] }); P.line(arc([[64, 76], [68, 70], [69, 57], [76, 50], [88, 51], [95, 58]]), 1.2, '#c4c2c8'); for (const [x, y] of [[91, 44], [80, 42], [48, 42], [37, 44], [64, 58], [64, 66]]) P.fill(E(x, y, 1.3), '#c4c2c8');
    P.form(S(sym([[64, -16, 1], [68, -4], [67, 26], [64, 40, 1]])), { ramp: IRON, out: 1, cast: [0, 2, 0.5] });
    gaze(P, 80, 58.5, 6, -0.2, ['#ff4a1c', '#ff9030', '#fff0b8'], 1); gaze(P, 48, 58.5, 6, 0.2, ['#ff4a1c', '#ff9030', '#fff0b8'], -1);
    P.sparks(20, ['#fbf2d8', '#c4b8a4'], { seed: 143 }); P.shade(0.55, '#06060a', 64, 52);
  });

  // ---------------------------------------------------------------- CUP 3, THE OLD HAND: he has already seen yours
  scene('xDealer', [16, 8, 96], P => {
    const CT = ['#070608', '#100e13', '#1d1a21', '#312c35', '#544c54', '#988478'], SK = ['#2c1410', '#6a3422', '#b46a40', '#e8a068', '#ffd098', '#fff0cc'], WH = ['#2e2c38', '#5a5662', '#94909a', '#c8c4c0', '#f0eadc', '#fffcf0'], FE = ['#04100b', '#0a2218', '#14402c', '#22643f', '#5aa47a'];
    P.back(['#070406', '#120a0a', '#26140e', '#4a2a12', '#845018', '#c88628', '#ffc858', '#fff4c4'], (x, y) => { const c = Math.abs(x - 64) < 16 + (y + 20) * 0.5 ? 0.15 : 0, d = Math.hypot((x - 64) / 78, (y - 6) / 84); return clamp(0.7 - d * 0.6, 0.02) + c * clamp(1.4 - d) + (fbm(x / 24, y / 24, 161) - 0.5) * 0.12; });
    for (const s of [[[90, 70], [106, 48], [94, 28], [110, 6], [102, -30]], [[92, 70], [116, 52], [108, 30], [124, 10], [118, -12]]]) for (const [w, a] of [[8, 0.14], [3.6, 0.22], [1.2, 0.5]]) P.line(s, [w * 0.2, w, w * 0.8], '#ffe0a0', { a });
    P.light = { key: [-0.2, -0.72, 0.66], amb: 0.08, pow: 0.8, rim: [0, -1], rc: ['#fff4c4', '#ffb040'], rw: 1.6 };
    P.form(S(sym([[64, 74], [92, 82], [118, 98], [136, 128], [142, 190]])), { ramp: CT, creases: [[[[104, 96], [112, 130], [112, 184]], 3, 5], [[[24, 96], [16, 130], [16, 184]], 3, 5]] }); P.form(S(sym([[64, 86], [74, 90], [72, 190]])), { ramp: FE, rim: false });
    two(f => P.form(f(S([[70, 104, 1], [80, 82], [88, 58, 1], [98, 74], [100, 92], [88, 112], [74, 134]])), { ramp: CT, cast: [0, 4, 0.5], lit: 0.05 }));          // (a high collar)
    // the face: lean, cut by the lamp, the eyes left in the dark under the brow
    P.form(S(sym([[64, 22], [76, 25], [83, 38], [82, 54], [76, 70], [64, 80]])), { ramp: SK, puff: 0.6, cast: [0, 7, 0.65], bumps: [[74, 43, 8, 3, 6, -0.12], [54, 43, 8, 3, 6, 0.12], [77, 58, 5, 3, 4, 0.5], [51, 58, 5, 3, 4, -0.5]], creases: [[[[79, 58], [73, 66], [73, 74]], 1.6, 3.6], [[[49, 58], [55, 66], [55, 74]], 1.6, 3.6]] });
    P.fill(S(sym([[64, 49], [69, 48], [81, 46], [80, 54], [73, 57], [67, 55]])), '#0c0506', { a: 0.9 }); P.form(S(sym([[64, 44], [66.6, 47], [67.4, 58], [68.6, 63], [64, 66]])), { ramp: SK, cast: [0, 3, 0.4], rim: false });
    two((f, m) => P.fur(P.form(f(S([[66, 47], [75, 43], [86, 41, 1], [80, 47], [70, 49]])), { ramp: WH, lit: 0.1, cast: [0, 2, 0.5] }), { ramp: WH, flow: () => (m ? Math.PI + 0.2 : -0.2), len: 8, wide: 1.8, every: 2.2, rag: 1, tone: 0.16, rim: false }));
    gaze(P, 73.5, 52, 5, -0.12, ['#3cb878', '#8cf0b0', '#ffffff'], 1); gaze(P, 54.5, 52, 5, 0.12, ['#3cb878', '#8cf0b0', '#ffffff'], -1); P.line([[80, 38], [77, 48], [79, 62]], 0.9, '#ffc890');          // (and an old cut through one of them)
    // silver hair, swept straight back from a point
    const hair = P.form(S(sym([[64, 30, 1], [73, 25], [80, 32], [84, 50], [88.4, 40], [87, 24], [78, 11], [64, 7]])), { ramp: WH, puff: 0.7, creases: [[arc([[64, 9], [67, 18], [66, 28]]).slice(3), 0.8, 2], [[[70, 10], [76, 18], [79, 30]], 0.9, 2.4], [[[58, 10], [52, 18], [49, 30]], 0.9, 2.4], [[[76, 12], [83, 24], [85, 40]], 0.9, 2.4], [[[52, 12], [45, 24], [43, 40]], 0.9, 2.4]] });
    const beard = P.form(S(sym([[64, 68], [74, 67], [83, 50], [84, 68], [76, 84], [64, 98, 1]])), { ramp: WH, cast: [0, 5, 0.6], puff: 0.6 }); P.fur(beard, { ramp: WH, flow: x => 1.57 + (64 - x) * 0.03, len: 16, wide: 2.6, every: 3, rag: 1, tone: 0.14, tip: 0.06, clump: 0.3, mess: 0.05 }); P.line(arc([[64, 71.6], [70, 72], [76, 74]]), 1.2, '#241014'); two((f, m) => P.form(f(S([[64, 67], [72, 67], [81, 76, 1], [72, 72.6], [65, 71]])), { ramp: WH, lit: 0.14, rim: false }));
    P.line([[72, 73], [82, 76], [88, 79]], 1.7, '#0c0708'); P.form(S([[85, 69], [94, 68], [96, 79], [91, 84], [86, 81]]), { ramp: ['#120807', '#3c1a0e', '#843c18', '#d88038'], cast: [1, 2, 0.4] }); P.fill(E(89.6, 69, 3.8, 1.4), '#ff8a30'); P.fill(E(89.6, 68.8, 2, 0.8), '#fff0b0'); P.glow(90, 68, 13, '#ff8a30', { a: 0.6, steps: 3 });
    // the fan: five cards, one of them lit from inside
    const suits = ['#c8401c', '#2f7a50', '#e8a030', '#6e6470', '#a8301a'], order = [0, 4, 1, 3, 2]; P.glow(64, 100, 44, '#ffb040', { a: 0.4, steps: 5 });
    for (const i of order) { const a = (i - 2) * 0.32, hot = i === 2, r = hot ? 66 : 58, cx = 64, cy = 164, o = (x, y) => { const c = Math.cos(a), s = Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c]; }, bx = (w, t, b) => G([o(-w, -r + t), o(w, -r + t), o(w, -r + b), o(-w, -r + b)]);
      const cd = P.form(bx(12, 0, 38), { ramp: hot ? ['#e8a030', '#ffd878', '#fff4c4', '#ffffff'] : ['#5a4c44', '#a89880', '#e4d8bc', '#fffaec'], puff: 0.06, cast: [0, 3, 0.6], amb: 0.4, edge: '#1a1010', rw: 0.8 }); P.fill(bx(10, 2, 36), '#120b0e', { clip: cd }); P.fill(bx(9, 3, 35), suits[i], { clip: cd }); P.fill(bx(9, 3, 9), '#120b0e', { clip: cd, a: 0.25 });
      const p = o(0, -r + 17), D = k => turn(S([[p[0], p[1] - 7 * k, 1], [p[0] + 5 * k, p[1]], [p[0], p[1] + 7 * k, 1], [p[0] - 5 * k, p[1]]]), a, p[0], p[1]); if (hot) P.glow(p[0], p[1], 20, '#fff0b8', { a: 0.7, steps: 5 }); P.fill(D(1), '#120b0e'); P.fill(D(0.72), hot ? '#fffbe0' : '#e4d8bc'); }
    two(f => { for (let i = 0; i < 4; i++) P.form(f(L([[96 - i * 3, 138 + i * 5], [84 - i * 2, 134 + i * 5], [76 - i, 138 + i * 5]], [3.4, 3.6, 3])), { ramp: SK, cast: [0, 2, 0.5], rim: false }); });
    P.form(S(sym([[64, -21], [80, -18], [98, -3], [64, 0]])), { ramp: ['#04100b', '#14402c', '#2c7a54', '#7cd09a'], out: 1, rim: ['#ffc858'] }); P.line([[64, -20], [64, -30]], 1.6, '#8a5a28', { out: 1 }); P.fill(E(64, -0.8, 34, 2.2), '#ffc858'); P.fill(E(64, -0.4, 22, 1.8), '#fffbe0'); P.glow(64, 0, 50, '#ffd070', { a: 0.36, steps: 5, ry: 30 });
    P.sparks(24, ['#ffe0a0', '#ffc858'], { seed: 167, box: [10, 0, 118, 110] }); P.shade(0.6, '#070405', 64, 60);
  });
})();
