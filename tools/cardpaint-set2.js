'use strict';
// THE PAINTINGS, Blade and Cup (2026-12-22). See cardpaint.js for how they are made, cardpaint-set.js for the first four.
CardPaint.T = (() => {          // (tools shared by the later sets)
  const C = CardPaint, { S, G, E, L, M, noise, hash } = C, HOT = ['#fff6d8', '#ffd070', '#ff8a30', '#c4441a', '#7a1c10'];
  const scene = (id, small, paint) => (C.SCENES[id] = { small, paint });
  const turn = (pts, a, cx, cy, k = 1) => pts.map(p => { const x = (p[0] - cx) * k, y = (p[1] - cy) * k, c = Math.cos(a), s = Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c, ...p.slice(2)]; });
  const rock = (n, sd = 1, dp = 0.2) => (x, y) => { const i = Math.floor(x / n), j = Math.floor(y / n); let a = 9, b = 9, id = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const d = Math.hypot((i + u + hash(i + u, j + v, sd)) * n - x, (j + v + hash(i + u, j + v, sd + 1)) * n - y) / n; if (d < a) { b = a; a = d; id = hash(i + u, j + v, sd + 2); } else if (d < b) b = d; } return (id - 0.5) * dp + (b - a < 0.09 ? -dp * 1.1 : b - a < 0.17 ? dp * 0.35 : 0); };
  const scales = (n, dp = 0.2, a = 0) => (x0, y0) => { const x = x0 * Math.cos(a) + y0 * Math.sin(a), y = -x0 * Math.sin(a) + y0 * Math.cos(a), r = Math.floor(y / (n * 0.7)), fx = x / n + (r & 1) * 0.5, u = fx - Math.floor(fx) - 0.5, v = y / (n * 0.7) - r, e = v - (1 - u * u * 2.6); return e > -0.18 ? -dp : e > -0.45 ? dp * 0.7 : 0; };
  const grit = (n, dp, sd = 3) => (x, y) => (noise(x / n, y / n, sd) - 0.5) * dp;
  // a tooth, by its root's middle, half its width, and its tip
  const tooth = (P, x, y, wd, tx, ty, o = {}) => { const a = Math.atan2(ty - y, tx - x) + Math.PI / 2, dx = Math.cos(a) * wd, dy = Math.sin(a) * wd, b = o.b || 0; return P.form(S([[x - dx, y - dy, 1], [(x - dx + tx) / 2 + b, (y - dy + ty) / 2], [tx, ty, 1], [(x + dx + tx) / 2 + b, (y + dy + ty) / 2], [x + dx, y + dy, 1]]), Object.assign({ ramp: ['#b8a888', '#ece0c0', '#fffaf0', '#ffffff'], edge: wd > 2.6 ? '#8a7458' : false, rim: false, key: [0.2, -0.4, 0.9] }, o)); };
  const cracks = (P, Ls, clip, w = 1, cols = [HOT[4], HOT[3], HOT[2], HOT[1]]) => [2.8, 1.8, 1, 0.45].forEach((k, i) => { for (const l of Ls) P.line(l, [k * w * 0.4, k * w, k * w * 0.4], cols[i], { clip }); });
  const two = (P, fn) => { for (const m of [0, 1]) fn(q => (m ? M(q) : q), m); };          // (both sides of a thing seen from the front)
  // an eye burning in the dark: a slit, hot in the middle, with its light dragged off the outer corner. a: its slant; dir: which way is outward
  const gaze = (P, x, y, w, a, [glow, mid, core], dir) => { const q = k => turn(S([[x - w * k * dir, y + w * 0.16 * k, 1], [x, y - w * 0.36 * k], [x + w * 1.05 * k * dir, y - w * 0.2 * k, 1], [x + w * 0.1 * dir, y + w * 0.36 * k]]), a, x, y);
    P.fill(q(1.3), '#050304'); P.glow(x, y, w * 2.3, glow, { a: 0.62, steps: 4 }); const e = turn([[x + w * 0.7 * dir, y - w * 0.12], [x + w * 1.7 * dir, y - w * 0.5], [x + w * 2.9 * dir, y - w * 1.2]], a, x, y); P.line(e, [w * 0.34, w * 0.2, 0.3], glow, { a: 0.8 }); P.fill(q(1), glow); P.fill(q(0.8), mid); P.fill(q(0.46), core); };
  return { scene, turn, rock, scales, grit, tooth, cracks, two, HOT, gaze };
})();
(() => {
  const C = CardPaint, { S, G, E, L, M, noise, fbm, hash, clamp } = C, { scene, turn, scales, grit, tooth, two, HOT, gaze } = C.T;

  // ---------------------------------------------------------------- BLADE 1, DUSKWING: it folds and falls on you out of the last of the sun
  scene('b1', [20, 24, 88], P => {
    const V = ['#0c0714', '#170d26', '#28183f', '#40285e', '#5f4286', '#8a6cb4', '#bfa4de'], W = ['#1a0818', '#30101f', '#561a24', '#8e2c22', '#cc5224', '#f08a3a'];
    P.back(['#2a0a14', '#4c1018', '#7c1c1a', '#b0341c', '#e05c22', '#ff9440', '#ffc468', '#fff0b8'], (x, y) => { const d = Math.hypot(x - 64, y - 44); if (d < 34) return d < 31.5 ? '#fff0b8' : '#ffc468'; return 0.78 - (d - 34) / 135 + (fbm(x / 44, y / 8, 21) - 0.5) * 0.34; });
    P.ridge(x => 116 - Math.abs(((x + 60) % 34) - 17) * 0.9 - noise(x / 4, 1, 5) * 5, '#5a1418', { fade: ['#b0341c', 40] }); P.ridge(x => 134 - Math.abs(((x + 20) % 46) - 23) * 0.8 - noise(x / 3, 1, 6) * 4, '#2a0a14');
    P.light = { key: [-0.3, -0.5, 0.75], amb: 0.12, pow: 0.72, rim: [0, -1], rc: ['#ffd070', '#ff7a2a'], rw: 1.4 };
    // the tail behind, whipping up to its spade
    P.form(L([[66, 82], [84, 96], [104, 88], [108, 66], [98, 54]], [7, 5, 3.4, 2.2, 1]), { ramp: V }); P.form(S([[98, 58], [88, 48], [92, 36, 1], [101, 42], [110, 38, 1], [108, 52]]), { ramp: V });
    // wings: skin lit through by the sun, long fingers, torn at the hem
    two(P, f => {
      P.form(f(S([[56, 72], [46, 46], [38, 14], [30, -10, 1], [14, -2], [-6, 18, 1], [-4, 40], [-13, 58, 1], [2, 66], [4, 86, 1], [18, 82], [26, 96, 1], [38, 86], [50, 92]])), { ramp: W, out: 1, puff: 0.25, amb: 0.02, pow: 0.2, rim: false, soft: 0.14, creases: [[f([[32, -4], [14, 26], [-2, 38]]), 3, 1.4]], tex: (x, y) => { const d = Math.hypot(x - 64, y - 44); return clamp(1.02 - d / 74, 0, 0.8) + (noise(x / 3, y / 5, 7) - 0.5) * 0.22; } });
      for (const [a, wd] of [[[[33, -8], [14, 8], [-5, 18]], 1.5], [[[34, 0], [8, 30], [-12, 57]], 1.6], [[[37, 10], [18, 48], [4, 85]], 1.6], [[[42, 24], [32, 62], [26, 95]], 1.5]]) P.form(f(L(a, [wd + 0.8, wd, 0.5])), { ramp: V, out: 1, cast: [0.8, 1.2, 0.4], rw: 1 });
      P.form(f(L([[58, 74], [48, 46], [40, 22], [32, -10]], [6.4, 4.4, 3.4, 1.8])), { ramp: V, out: 1, cast: [2, 2, 0.5], tex: scales(4.5, 0.14) }); P.form(f(L([[33, -8], [30, -20], [24, -25]], [1.8, 1.4, 0.4])), { ramp: V, out: 1 }); });
    // the body coming at us, chest plates
    P.form(S([[50, 64], [64, 56], [78, 64], [82, 84], [76, 104], [64, 112], [52, 104], [46, 84]]), { ramp: V, tex: scales(6, 0.2), cast: [0, 3, 0.5] });
    P.form(S([[57, 74], [64, 70], [71, 74], [73, 92], [64, 106], [55, 92]]), { ramp: ['#30101f', '#561a24', '#8e3a30', '#c47048', '#e8a870'], rim: false, creases: [0, 1, 2, 3].map(i => [[[55, 78 + i * 7], [64, 81 + i * 7], [73, 78 + i * 7]], 0.9, 2]) });
    two(P, f => { P.form(f(L([[52, 98], [40, 104], [34, 116]], [5.5, 4, 3])), { ramp: V, cast: [1, 2, 0.4] }); for (const [a, b] of [[26, 124], [32, 128], [39, 127]]) P.form(f(L([[34, 115], [(34 + a) / 2 - 1, 121], [a, b]], [2.4, 1.8, 0.4])), { ramp: ['#170d26', '#5f4286', '#bfa4de', '#fff0d8'] }); });
    // neck and head thrust down and forward, jaws open
    P.form(L([[64, 70], [64, 82], [63, 92]], [11, 10, 10]), { ramp: V, cast: [0, 4, 0.6], tex: scales(5, 0.2) });
    two(P, f => { P.form(f(L([[56, 84], [46, 76], [36, 74], [28, 64]], [3.6, 3, 2, 0.4])), { ramp: ['#1c1420', '#3e3040', '#76606c', '#bca49a', '#f4e2c4'], cast: [1, 3, 0.5] }); P.form(f(L([[54, 92], [46, 90], [38, 92]], [2.6, 1.8, 0.4])), { ramp: V }); });
    P.form(S([[53, 106], [56, 122], [64, 130], [72, 122], [75, 106], [64, 102]]), { ramp: V, cast: [0, 4, 0.5] }); P.fill(S([[54, 102], [57, 116], [64, 123], [71, 116], [74, 102], [64, 98]]), '#2c0610'); P.form(L([[64, 106], [64, 117]], [4, 2.4]), { ramp: ['#7c2032', '#c03c48', '#f08078'], rim: false });
    for (const [x, y, k] of [[56.5, 116, -7], [71.5, 116, -7], [60.5, 120.5, -5], [67.5, 120.5, -5]]) tooth(P, x, y, 1.5, x, y + k);
    P.form(S([[64, 78], [74, 81], [79, 90], [75, 99], [71, 108], [64, 111], [57, 108], [53, 99], [49, 90], [54, 81]]), { ramp: V, cast: [0, 3, 0.7], lit: 0.05, bumps: [[56, 90, 7, 3, 3, 0.5], [72, 90, 7, 3, 3, -0.5], [64, 98, 4, 13, 4]], tex: scales(4, 0.1), creases: [[[[52, 94], [57, 97], [59, 102]], 1.4, 2.6], [[[76, 94], [71, 97], [69, 102]], 1.4, 2.6]] });
    two(P, (f, m) => { gaze(P, m ? 72.6 : 55.4, 95.4, 4, m ? -0.4 : 0.4, ['#ff8a20', '#ffd040', '#fffbe0'], m ? 1 : -1); P.fill(f(E(61.5, 107, 1, 0.8)), '#0c0714'); });
    for (const [x, k] of [[56.5, 11], [71.5, 11], [60.5, 6], [67.5, 6]]) tooth(P, x, 107.5, 1.6, x, 107.5 + k);
    P.sparks(30, ['#ffd070', '#ff8a30', '#fff0b8'], { seed: 31, len: 7, ang: -1.57, mess: 0.2 });
    P.shade(0.55, '#16040c', 64, 62);
  });

  // ---------------------------------------------------------------- BLADE 4, MIRE STALKER: still as a reed until the neck lets go
  scene('b4', [4, 2, 96], P => {
    const B = ['#05070d', '#0b111d', '#142236', '#203852', '#38607e', '#74a2b4', '#dcf0e4'], BK = ['#0a080c', '#1c181c', '#3a3234', '#6e5c50', '#b89c78', '#fff0cc'];
    P.back(['#1e080a', '#3c0e0e', '#661a12', '#983018', '#cc5422', '#f0843a', '#ffb868', '#ffe8b0'], (x, y) => { if (y > 100) { const r = Math.abs(x - 34) < 24 - (y - 100) * 0.1 + noise(y / 1.5, x / 14, 4) * 14 - 7; return (r && hash(Math.floor(y / 2), 3, 5) > 0.2 ? 0.8 : 0.3) - (y - 100) / 140 + (noise(x / 12, y / 1.7, 3) - 0.5) * 0.26; } const d = Math.hypot(x - 34, y - 78); if (d < 26) return d < 24 ? '#ffe8b0' : '#ffb868'; return 0.72 - (d - 26) / 150 + (fbm(x / 50, y / 7, 13) - 0.5) * 0.3; });
    P.ridge(x => (92 - noise(x / 10, 2, 7) * 9 + (Math.abs(x - 34) < 27 ? 20 : 0)), '#6a1c14', { fade: ['#a83a1c', 14] });
    for (let i = 0; i < 22; i++) { const x = -8 + i * 6.7 + hash(i, 1, 6) * 4, h = 34 + hash(i, 2, 6) * 46, l = (hash(i, 3, 6) - 0.5) * 12; P.line([[x, 132], [x + l * 0.4, 132 - h * 0.6], [x + l, 132 - h]], [1.6, 1, 0.5], i % 3 ? '#3a100e' : '#24090a'); if (i % 4 === 0) P.fill(E(x + l * 0.9, 134 - h, 1.6, 5, l * 0.03), '#24090a', { fig: 0 }); }
    P.light = { key: [-0.35, -0.5, 0.75], amb: 0.14, pow: 0.78, rim: [-0.9, 0.3], rc: ['#ffe8b0', '#ff9a48'], rw: 1.4 };
    // the body behind, wings half open
    const wing = P.form(S([[72, 100], [84, 74], [108, 58], [134, 50], [146, 80], [146, 150], [96, 150], [72, 132]]), { ramp: B, puff: 0.5, pow: 0.5, amb: 0.02 });
    P.fur(wing, { ramp: B, flow: (x, y) => 1.9 - (x - 80) * 0.006, len: 24, wide: 4, every: 5, rag: 1, tone: 0.24, tip: 0.1, clump: 0.3, mess: 0.1 });
    // the neck: a great S, wound up
    const neck = P.form(L([[104, 176], [98, 142], [74, 124], [66, 102], [86, 82], [96, 58], [84, 34], [62, 28]], [20, 17, 12.5, 10.5, 9.5, 9, 9, 10]), { ramp: B, cast: [4, 5, 0.6], puff: 0.9 });
    P.fur(neck, { ramp: B, flow: (x, y) => (y < 44 ? 0.6 : y < 80 ? 1.75 : y < 104 ? 2.3 : 1.0), len: 9, wide: 1.8, every: 2.7, rag: 1, tone: 0.18, tip: 0.14, clump: 0.6 });
    P.fur(P.form(S([[56, 104], [70, 96], [80, 118], [100, 136], [98, 160], [76, 150], [60, 130]]), { ramp: B, hide: 1, lit: 0.1 }), { ramp: B, flow: () => 1.9, len: 26, wide: 2.2, every: 5, rag: 1, tone: 0.3, tip: 0.3, clump: 0.5 });
    // plumes off the back of its head, out past the card's edge
    for (const [a, w] of [[[[74, 20], [98, 4], [130, 2]], 3.2], [[[72, 18], [92, -8], [122, -20]], 3], [[[76, 26], [104, 18], [136, 24]], 2.6], [[[68, 16], [80, -12], [100, -27]], 2.4]]) P.form(L(a, [w, w * 0.8, 0.4]), { ramp: B, out: 1, rim: [0.2, -0.9], creases: [[a, 0.6, 1.2]] });
    // the head and the long knife of a beak, coming down at the water
    const head = P.form(S([[86, 30], [80, 16], [66, 10], [50, 14], [38, 26], [32, 38], [44, 46], [60, 48], [76, 44]]), { ramp: B, cast: [2, 5, 0.6], bumps: [[56, 20, 12, 5, 3, -0.6]] });
    P.fur(head, { ramp: B, flow: (x, y) => Math.atan2(y - 40, x - 30), len: 8, wide: 1.6, every: 2.6, tone: 0.16, tip: 0.12, order: x => x, rag: 1, rim: false });
    P.form(S([[44, 40], [36, 46], [20, 66], [6, 90], [-8, 114, 1], [14, 94], [34, 70], [52, 48]]), { ramp: BK.slice(0, 4), cast: [2, 3, 0.4] });
    P.form(S([[48, 24], [34, 32], [18, 52], [2, 82], [-9, 112, 1], [10, 92], [28, 66], [44, 46]]), { ramp: BK, cast: [2, 3, 0.5], creases: [[[[40, 36], [22, 58], [4, 88]], 0.9, 1.8]], rim: false });
    P.line([[46, 44], [28, 65], [8, 93], [-8, 113]], 0.8, '#141012');
    P.fill(S([[62, 22], [52, 24], [42, 34], [48, 37], [60, 32], [68, 26]]), '#101a28', { a: 0.75 }); gaze(P, 54, 29, 6, 0.36, ['#ff7a2a', '#ffb040', '#fff6d8'], 1); P.line([[45, 26], [52, 23.6], [60, 25.6]], 1.3, '#0a1018');
    for (let i = 0; i < 5; i++) P.fill(E(4 + i * 6, 116 + i * 3, 16 + i * 5, 1.1), i % 2 ? '#ff9a48' : '#ffe8b0', { a: 0.5, fig: 0 });
    P.sparks(18, ['#ffe8b0', '#ffb868'], { seed: 41 }); P.shade(0.55, '#12040a', 58, 60);
  });

  // ---------------------------------------------------------------- CUP 1, LANTERN MOTH: a small dark thing carrying all the light there is
  scene('c1', [13, 10, 102], P => {
    const W = ['#140c14', '#241624', '#3a2634', '#5a3e44', '#86644e', '#bc9058', '#f0c878'];
    P.back(['#140c10', '#261410', '#442210', '#6e3a12', '#a05c18', '#d48a28', '#ffc058', '#ffeaa8'], (x, y) => { const d = Math.hypot(x - 64, (y - 92) * 0.95); return 0.86 - d / 118 + (fbm(x / 26, y / 22, 33) - 0.5) * 0.18; });
    for (let i = 0; i < 16; i++) P.glow(hash(i, 1, 9) * 140 - 6, hash(i, 2, 9) * 130 - 6, (1.5 + hash(i, 3, 9) * 5) * 1.8, '#ffb040', { a: 0.4, steps: 2, bg: 1 });
    P.light = { key: [0, 0.75, 0.6], amb: 0.12, pow: 0.7, rim: [0, 1], rc: ['#ffeaa8', '#ffb040'], rw: 1.3 };
    const eye = (f, x, y, r) => { for (const [k, c] of [[1, '#140c14'], [0.84, '#bc6a18'], [0.7, '#ffc048'], [0.52, '#2a1016'], [0.34, '#c43a1c'], [0.16, '#fff0b8']]) { const q = f([[x, y]])[0]; P.fill(E(q[0], q[1], r * k, r * k * 1.08), c); } };
    two(P, (f, m) => {
      // hind wings, lit through; then the great fore wings, past the card's edges
      const hw = P.form(f(S([[60, 66], [42, 70], [20, 82], [10, 102], [18, 120], [34, 128, 1], [42, 118], [54, 104], [60, 86]])), { ramp: W, puff: 0.3, amb: 0.02, pow: 0.4, tex: (x, y) => clamp(0.5 - Math.hypot(x - 64, y - 100) / 90) - (P.tiny ? 0.16 : 0) }); if (!P.tiny) P.fur(hw, { ramp: W, flow: (x, y) => Math.atan2(y - 66, x - 64), len: 12, wide: 1.8, every: 3.2, rag: 1, tone: 0.2, tip: 0.2, clump: 0.5, order: (x, y) => Math.hypot(x - 64, y - 66) }); eye(f, 32, 100, 7);
      const fw = P.form(f(S([[61, 58], [50, 34], [30, 8], [6, -14], [-12, -20, 1], [-13, 6], [-8, 34], [4, 58], [20, 74], [42, 74]])), { ramp: W, puff: 0.3, out: 1, cast: [m ? -2 : 2, 5, 0.6], amb: 0, pow: 0.3, tex: (x, y) => { const d = Math.hypot(x - 64, y - 62), l = Math.hypot(x - 64, y - 104); return clamp(0.5 - l / 110) - (P.tiny ? 0.3 : 0) + (Math.sin(d * 0.36 + noise(x / 9, y / 9, 3) * 4) > 0.5 ? 0.17 : 0) + (d > 78 && d < 82 ? 0.3 : 0); } });
      if (P.tiny) { P.fill(f(S([[61, 58], [50, 34], [30, 8], [6, -14], [-12, -20, 1], [-13, 6], [-8, 34], [4, 58], [20, 74], [42, 74]])), '#1c1020', { a: 0.72 }); P.line(f([[61, 58], [48, 32], [28, 6], [-10, -18]]), 2.2, '#f0c878'); P.line(f([[50, 73], [20, 73], [4, 58], [-8, 34]]), 1.6, '#bc9058'); }
      if (!P.tiny) P.fur(fw, { ramp: W, flow: (x, y) => Math.atan2(y - 62, x - 64), len: 7, wide: 1.4, every: 3.2, tone: 0.12, tip: 0.1, clump: 0.3, out: 1, order: (x, y) => Math.hypot(x - 64, y - 62), where: () => 0.7 });
      for (const e of [[-10, -16], [-11, 14], [-6, 38], [10, 62]]) P.line(f([[58, 58], [(58 + e[0]) / 2 + 3, (58 + e[1]) / 2 - 2], e]), [1.8, 1.1, 0.5], '#1a0f16', { out: e[0] < 0 ? 1 : 0, fig: 1 });
      P.form(f(L([[61, 57], [48, 31], [28, 5], [-10, -18]], [2.6, 2.2, 1.8, 0.6])), { ramp: ['#241624', '#5a3e44', '#bc9058', '#f0c878'], out: 1 }); eye(f, 22, 32, 10.5); });
    // the lantern it carries, brighter than anything on the card
    P.glow(64, 102, P.tiny ? 30 : 46, '#ffb040', { a: 0.6, steps: 7 });
    P.form(L([[64, 66], [64, 80], [64, 92]], [7, 7.5, 6]), { ramp: W, creases: [0, 1, 2, 3].map(i => [[[56, 73 + i * 5], [64, 75 + i * 5], [72, 73 + i * 5]], 0.8, 2]) });
    P.form(S([[56, 92], [64, 88], [72, 92], [77, 103], [72, 115], [64, 120], [56, 115], [51, 103]]), { ramp: ['#b86414', '#e88a20', '#ffb840', '#ffe08a', '#fffbe0'], key: [0, 0.2, 1], amb: 0, pow: 0.98, rim: false, edge: '#c06a18', puff: 0.9 }); for (const k of [-7, 0, 7]) P.line([[64 + k * 0.7, 90], [64 + k * 1.15, 103], [64 + k * 0.6, 118]], 0.9, '#b86414');
    // the thorax in its fur collar, the head, combed feelers
    const th = P.form(S([[52, 48], [64, 42], [76, 48], [78, 60], [72, 71], [64, 74], [56, 71], [50, 60]]), { ramp: W, lit: 0.1, cast: [0, 3, 0.5] }); P.fur(th, { ramp: ['#241624', '#5a3e44', '#94704e', '#d4aa68', '#ffe4a4'], flow: (x, y) => Math.atan2(y - 46, x - 64), len: 8, wide: 1.6, every: 2.3, rag: 1, tone: 0.25, tip: 0.25, order: (x, y) => Math.hypot(x - 64, y - 46) });
    two(P, f => { const a = [[61, 38], [54, 22], [42, 10], [38, -6]], q = C.curve(a, false); P.line(f(a), [1.6, 0.8], '#f0c878'); for (let i = 1; i < 12; i++) { const t = i / 12, p = q[Math.floor(t * (q.length - 1))]; P.line(f([p, [p[0] - 7 * (1 - t * 0.6), p[1] - 3]]), 0.5, '#bc9058'); P.line(f([p, [p[0] + 5 * (1 - t * 0.6), p[1] - 5]]), 0.5, '#bc9058'); } });
    P.form(S([[56, 38], [64, 33], [72, 38], [73, 46], [64, 51], [55, 46]]), { ramp: W }); for (const x of [57.6, 70.4]) { P.fill(E(x, 42.5, 3.4, 4), '#0a0508'); P.dot(x - 1, 41, '#ffeaa8'); P.dot(x + 0.6, 45, '#d08020'); }
    P.sparks(P.tiny ? 8 : 46, ['#fff0b8', '#ffc048', '#ffeaa8'], { seed: 51, box: [-10, 20, 138, 130] });
    P.shade(0.6, '#0e0608', 64, 76);
  });

})();
