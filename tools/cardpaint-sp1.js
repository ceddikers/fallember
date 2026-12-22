'use strict';
// THE CARD PICTURES of the boss and elite cards, part 1 of 4 (2026-12-22): see cardpaint.js for how a picture is made.
// The user on the old ones: "some cards that arent focused on a face are a bit blurry, make sure the cards are easy to understand". So each of these is one big
// thing, cropped close (a face, a helm, a pair of hands), dark, with one light in it.
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp } = C, { scene, turn, grit, tooth, gaze } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 0); fn(mir, 1); };
  const sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse());          // (the right half of a thing, top to bottom)
  const arc = half => mir(half).reverse().concat(half);          // (an open line, from the middle outward on both sides)
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // a limb along points with a width at each (as C.L, with its ends rounded cleanly: these cards show a lot of finger ends)
  const L = (pts, w) => { if (typeof w === 'number') w = [w, w]; const c = C.curve(pts, false), cum = [0], n = c.length; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const W = i => { const f = cum[i] / (cum[n - 1] || 1) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(f)); return w[k] + (w[k + 1] - w[k]) * (f - k); }, dir = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, l = [], r = [];
    for (let i = 0; i < n; i++) { const a = dir(i), q = W(i); l.push([c[i][0] + Math.sin(a) * q, c[i][1] - Math.cos(a) * q]); r.push([c[i][0] - Math.sin(a) * q, c[i][1] + Math.cos(a) * q]); }
    const cap = (p, a, q) => q < 0.8 ? [] : Array.from({ length: 9 }, (_, k) => { const t = a - Math.PI / 2 + (k + 1) / 10 * Math.PI; return [p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q]; });
    return [...l, ...cap(c[n - 1], dir(n - 1), W(n - 1)), ...r.reverse(), ...cap(c[0], dir(0) + Math.PI, W(0))]; };
  // a line of light all the way round a dark thing (painted first; the thing covers its inner half)
  const halo = (P, o, c, w = 1.6) => P.line(o.filter((_, i) => i % 3 === 0).concat([o[0]]), w, c);
  // an armoured finger: plates along a line of joints, the root first, each lapping over the next. o.at: where the light is, so that every plate turns its lit side to it
  const finger = (P, pts, w, o) => { const n = pts.length - 1, W = i => w[0] + (w[1] - w[0]) * i / n; for (let i = n - 1; i >= 0; i--) { const a = lerp(pts[i], pts[i + 1], i ? -0.1 : 0), b = lerp(pts[i], pts[i + 1], 1.06), m = lerp(a, b, 0.5), q = Object.assign({}, o); if (o.at) { const dx = o.at[0] - m[0], dy = o.at[1] - m[1], d = Math.hypot(dx, dy) || 1; q.key = [dx / d * 0.85, dy / d * 0.85, 0.5]; q.rim = [dx / d, dy / d]; }
    P.form(L([a, m, b], i === n - 1 ? [W(i) * 1.04, W(i) * 0.98, W(i + 1) * 0.62] : [W(i) * 1.08, W(i) * 0.94, W(i + 1) * 1.02]), q);
    if (o.lip && !P.tiny && i < n - 1) { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), e = lerp(a, b, 0.96), r = W(i + 1) * 1.1, u = [-Math.sin(t) * r, Math.cos(t) * r], v = [Math.cos(t) * r * 0.8, Math.sin(t) * r * 0.8]; P.form(L([[e[0] + u[0], e[1] + u[1]], [e[0] + v[0], e[1] + v[1]], [e[0] - u[0], e[1] - u[1]]], [1.3, 1.7, 1.3]), Object.assign({}, q, { cast: [0, 1, 0.5], ramp: o.lip })); const g = lerp(a, b, 0.66); P.fill(E(g[0], g[1], 1), o.lip[4]); } } };

  // ---------------------------------------------------------------- KEYSTONE (Stone), the Shell Beast: a wall that has a face
  scene('xMason', [20, 34, 88], P => {
    const SH = ['#0a0c0e', '#15181b', '#262b2e', '#3f4646', '#646b66', '#969a8a', '#d2d2bc'], FL = ['#080a09', '#121715', '#20291f', '#35432f', '#566548', '#879068', '#c4c898'], BK = ['#12110e', '#292720', '#4c483a', '#807860', '#b8ac88', '#ece2c0'], GR = ['#2c9a3c', '#86f068', '#f0ffd0'], CX = 64, CY = 102;
    P.back(['#070b0a', '#0e1713', '#182a20', '#284632', '#44704a', '#78a868', '#bcdc98'], (x, y) => 0.8 - Math.hypot(x - 64, y - 20) / 104 + (fbm(x / 30, y / 10, 21) - 0.5) * 0.24);
    P.light = { key: [-0.3, -0.7, 0.62], amb: 0.06, pow: 0.78, rim: [0, -1], rc: ['#eef4d0', '#a8b48c'], rw: 1.3 };
    const T = (q, a) => turn(q.map(p => [CX + p[0], CY - p[1], ...p.slice(2)]), a, CX, CY);
    // the shell, a hill of tiles: each row laps over the one under it, and the light of the beast shows in the laps
    const dome = E(64, CY, 88, 88); halo(P, dome, '#a8b48c', 1.6); P.form(dome, { ramp: SH.slice(0, 4), puff: 0.3, rim: false });
    for (const [R, w, off] of [[66, 15.4, 0.5], [82, 19, 0]]) for (let k = 4; k >= 0; k--) for (const m of k || off ? [1, -1] : [1]) { const a = (k + off) * w * 1.94 / R * m; if (Math.abs(a) > 1.7) continue;
      const q = g => S(T([[-w * 1.02, R + 10], [0, R + 12], [w * 1.02, R + 10], [w + g, R - 2], [w * 0.62 + g * 0.6, R - 9 - g], [0, R - 13 - g * 1.2, 1], [-w * 0.62 - g * 0.6, R - 9 - g], [-w - g, R - 2]], a)); P.fill(q(2.4), '#1c5a28'); P.fill(q(1.7), GR[0]); P.fill(q(0.9), GR[1]);
      P.form(q(0), { ramp: SH, puff: 0.4, lit: -0.04, rim: false, edge: '#0a0c0e', creases: [[T([[-w * 0.6, R - 1], [0, R - 6], [w * 0.6, R - 1]], a), 0.8, 2], [T([[-w * 0.6, R + 5], [0, R + 1], [w * 0.6, R + 5]], a), 0.7, 1.4]], tex: grit(5, 0.1, 4 + k) }); }
    // its front rim: an arch of blocks, and the keystone
    P.fill(E(64, CY, 61.5, 61.5), GR[0]); P.glow(64, 50, 60, '#58e060', { a: 0.55 }); P.fill(E(64, CY, 43, 43), '#050706');
    for (let k = 4; k >= 0; k--) for (const m of k ? [1, -1] : [1]) { const a = k * 0.4 * m + (k ? 0.03 * m : 0), h = k ? 0 : 4, n = k ? 0.178 : 0.2, A = r => [Math.sin(n) * r, Math.cos(n) * r], o = A(60 + h), i = A(42 - h);
      P.form(S(T([[-o[0], o[1], 1], [0, 61 + h], [o[0], o[1], 1], [i[0], i[1], 1], [0, 42 - h], [-i[0], i[1], 1]], a)), { ramp: SH, puff: 0.5, lit: k ? 0.04 : 0.1, rim: ['#eef4d0'], rw: 0.9, cast: [0, 3, 0.5], tex: grit(4, 0.12, 9 + k) }); }
    // neck and shoulders, in folds
    P.form(S(sym([[64, 74], [92, 80], [108, 96], [122, 118], [130, 190]])), { ramp: FL, puff: 0.6, rim: false, lit: -0.1, creases: [[[[104, 94], [106, 114], [98, 140]], 2, 4], [[[24, 94], [22, 114], [30, 140]], 2, 4]] });
    // the lower jaw, then the skull: broad, flat, old
    P.form(S(sym([[64, 100], [82, 98], [97, 92], [94, 106], [82, 116], [64, 120]])), { ramp: BK, cast: [0, 5, 0.6], puff: 0.6, lit: -0.12, rim: false });
    const head = P.form(S(sym([[64, 54], [82, 55], [98, 62], [107, 75], [105, 90], [94, 97], [64, 100]])), { ramp: FL, puff: 0.6, cast: [0, 6, 0.65], bumps: [[94, 68, 12, 6, 6, 0.5], [34, 68, 12, 6, 6, -0.5], [98, 86, 8, 7, 4], [30, 86, 8, 7, 4]], creases: [[[[58, 57], [56, 66], [64, 74]], 0.8, 2], [[[70, 57], [72, 66], [64, 74]], 0.8, 2], [[[72, 66], [84, 63], [92, 58]], 0.8, 2], [[[56, 66], [44, 63], [36, 58]], 0.8, 2]] });
    P.form(S(sym([[64, 74], [73, 77], [80, 84], [92, 87], [105, 83, 1], [102, 92], [92, 97], [80, 99], [72, 102], [64, 112, 1]])), { ramp: BK, puff: 0.66, cast: [0, 5, 0.65], rim: false, bumps: [[64, 88, 5, 16, 4]], creases: [[[[86, 88], [84, 96]], 0.7, 1.6], [[[42, 88], [44, 96]], 0.7, 1.6]] });
    P.line(arc([[64, 113], [71, 103.4], [80, 100], [92, 98], [104, 91]]), 1.7, '#050605'); two(f => P.fill(f(E(67.6, 80.6, 1.7, 1.1, 0.5)), '#080806'));
    // the eyes: small, deep, burning
    two(f => { P.fill(f(S([[77, 79], [83, 71], [98, 68, 1], [96, 78], [87, 82]])), '#050706', { a: 0.92 }); P.form(f(L([[74, 72], [86, 65], [102, 65]], [2.4, 3.8, 2])), { ramp: FL, cast: [0, 3, 0.6], rim: false, lit: 0.06 }); });
    gaze(P, 87.4, 75, 5, -0.24, GR, 1); gaze(P, 40.6, 75, 5, 0.24, GR, -1);
    P.shade(0.55, '#040807', 64, 66);
  });

  // ---------------------------------------------------------------- WHET EDGE (Blade), the Ember Smith: his face by the light of what he has just made
  scene('xGrinder', [24, 14, 80], P => {
    const HD = ['#070405', '#110a0b', '#1f1314', '#36201c', '#5c3426', '#a05a30', '#f0a050'], SK = ['#100707', '#241010', '#4a1c12', '#8a3a18', '#d87028', '#ffb45c', '#ffe8b4'], BD = ['#0c0606', '#1e0e0c', '#40190f', '#7e3214', '#cc6420', '#ffa848', '#ffe6a8'], GV = ['#0a0607', '#1a0f0e', '#33201a', '#5a3626', '#96582e', '#e89a4c'];
    P.back(['#0a0405', '#180809', '#2e0d0b', '#50160e', '#842410', '#c44418', '#f47c28', '#ffc060'], (x, y) => { const d = Math.hypot((x - 78) / 1.15, y - 62); return 0.72 - d / 92 + (fbm(x / 34, y / 14, 31) - 0.5) * 0.26; });
    P.light = { key: [0.22, 0.78, 0.56], amb: 0.02, pow: 0.84, rim: [0.75, 0.6], rc: ['#ffd890', '#f07a28'], rw: 1.2 };
    P.form(S([[-8, 190], [-4, 118], [18, 92], [44, 80], [84, 80], [110, 90], [132, 116], [136, 190]]), { ramp: HD, puff: 0.6, lit: -0.04, creases: [[[[96, 92], [104, 130]], 2, 4], [[[32, 92], [26, 130]], 2, 4]] });
    // the hood, heavy leather
    P.form(S([[62, 4], [80, 9], [94, 28], [98, 52], [94, 74], [82, 92], [62, 96], [42, 92], [31, 74], [28, 52], [32, 28], [45, 9]]), { ramp: HD, puff: 0.8, cast: [0, 5, 0.5], key: [0.75, 0.35, 0.55], lit: 0.08, rim: [1, 0.1], rw: 1.5, creases: [[[[82, 14], [89, 40], [86, 70]], 1.8, 3.4], [[[42, 14], [36, 40], [39, 70]], 1.8, 3.4]] });
    P.fill(S([[62, 15], [76, 20], [85, 36], [86, 56], [80, 78], [62, 86], [45, 78], [39, 56], [40, 36], [49, 20]]), '#060304');
    // the face: every plane that looks down has the light on it
    P.form(S([[62, 22], [74, 25], [81, 37], [81, 54], [76, 68], [62, 76], [49, 68], [43, 54], [43, 37], [50, 25]]), { ramp: SK, puff: 0.55, rim: false, lit: -0.06, bumps: [[74, 58, 7, 4, 5, 0.4], [50, 58, 7, 4, 5, -0.4], [72, 41, 9, 3.4, 5, -0.2], [52, 41, 9, 3.4, 5, 0.2]], creases: [[[[61, 38], [60, 43]], 0.8, 2], [[[64, 38], [65, 43]], 0.8, 2]], tex: (x, y) => (y - 50) / 110 });
    P.fill(S([[62, 48], [68, 45], [80, 42], [79, 50], [71, 53], [62, 51], [53, 53], [45, 50], [44, 42], [56, 45]]), '#0c0506', { a: 0.85 });
    P.form(S([[62, 42], [65, 46], [66.4, 56], [68.6, 61], [66, 64], [62, 65], [58, 64], [55.4, 61], [57.6, 56], [59, 46]]), { ramp: SK, puff: 0.9, rim: false, cast: [0, -2, 0.3], lit: 0.06 }); P.fill(E(59.4, 62.8, 1.1, 0.7), '#4a1c12'); P.fill(E(64.6, 62.8, 1.1, 0.7), '#4a1c12');
    for (const m of [1, -1]) P.fur(P.form(S([[62 + m * 3, 46], [62 + m * 11, 41], [62 + m * 21, 39, 1], [62 + m * 16, 45], [62 + m * 8, 48.6]]), { ramp: BD, lit: -0.05, rim: false }), { ramp: BD, flow: () => (m < 0 ? Math.PI + 0.2 : -0.2), len: 8, wide: 1.8, every: 2.2, rag: 1, tone: 0.2, rim: false });
    gaze(P, 71.4, 49, 4.6, -0.14, ['#ff7a20', '#ffd070', '#fffdf0'], 1); gaze(P, 52.6, 49, 4.6, 0.14, ['#ff7a20', '#ffd070', '#fffdf0'], -1);
    // the beard, taking fire from below
    const bd = P.form(S([[62, 63], [72, 63], [81, 54], [84, 70], [80, 86], [72, 100], [62, 110], [52, 100], [44, 86], [40, 70], [43, 54], [52, 63]]), { ramp: BD, puff: 0.5, cast: [0, 3, 0.4], rim: false, tex: (x, y) => { const v = Math.abs((x - 18) * 0.456 + (y - 103) * 0.89); return clamp(0.4 - Math.max(0, v - 7) / 15, -0.34); } });
    P.fur(bd, { ramp: BD, flow: x => 1.57 + (62 - x) * 0.022, len: 18, wide: 3, every: 3.4, rag: 1, tone: 0.16, tip: 0.18, clump: 0.4, mess: 0.08, rim: false });
    for (const m of [1, -1]) P.fur(P.form(S([[62, 65.6], [62 + m * 7, 65], [62 + m * 15, 70], [62 + m * 19, 80, 1], [62 + m * 9, 76], [62 + m * 1, 72]]), { ramp: BD, lit: 0.3, rim: false, cast: [0, 1, 0.4] }), { ramp: BD, flow: () => (m < 0 ? Math.PI - 0.75 : 0.75), len: 11, wide: 2, every: 2.4, rag: 1, tone: 0.2, tip: 0.2, rim: false });
    // the blade, white from the fire
    const a = [18, 103], d = [0.89, -0.456], nn = [0.456, 0.89], at = (t, v) => [a[0] + d[0] * t + nn[0] * v, a[1] + d[1] * t + nn[1] * v], bl = (k, e) => G([at(6, -6.6 * k), at(96, -6 * k), at(116 + e, 1), at(94, 7.2 * k), at(6, 7 * k)]);
    P.glow(...at(66, 0), 74, '#ff8a30', { a: 0.6, ry: 52 }); P.fill(bl(1.24, 2), '#a02c10'); P.fill(bl(1.08, 1), '#ff8a30'); P.fill(bl(0.92, 0), (x, y) => { const t = (x - a[0]) * d[0] + (y - a[1]) * d[1], v = (x - a[0]) * nn[0] + (y - a[1]) * nn[1]; return t < 20 ? '#ff9c3c' : t < 32 ? '#ffc258' : v < -0.6 ? '#ffe49a' : v < 0.8 ? '#ffcf70' : '#fffdf0'; });
    // the fist that has it
    P.form(L([at(-26, 0), at(-4, 0)], [3.4, 3.4]), { ramp: GV.slice(0, 4) });
    P.form(S([[-14, 150], [-10, 112], [2, 96], [22, 92], [36, 100], [34, 122], [22, 150]]), { ramp: GV, puff: 0.7, rim: false, lit: -0.06 });
    P.form(S([at(-10, -10), at(8, -12), at(26, -10), at(28, 4), at(20, 14), at(0, 15), at(-12, 8)]), { ramp: GV, cast: [2, 3, 0.5], key: [0.6, -0.5, 0.6], rim: false });
    for (let i = 0; i < 4; i++) P.form(L([at(-5 + i * 8.4, -9), at(-4 + i * 8.4, 0), at(-6 + i * 8.4, 10)], [3.9, 4.6, 3.6]), { ramp: GV, cast: [1, 1.4, 0.6], key: [0.8, -0.2, 0.55], rim: [0.9, -0.4], rw: 0.9 });
    P.form(L([at(4, 14), at(14, 9), at(26, 6)], [5, 4.6, 3.4]), { ramp: GV, cast: [1, -1.6, 0.5], key: [0.7, -0.4, 0.55], rim: [0.9, -0.4], rw: 0.9 });
    P.sparks(26, ['#fff0b8', '#ffb040', '#ff7a2a'], { seed: 5, len: 5, ang: -1.2, mess: 0.8, box: [84, 6, 128, 64] }); P.shade(0.5, '#0a0304', 62, 58);
  });

  // ---------------------------------------------------------------- FROZEN BEARER (Stone): the cold has got into the armour and is looking out
  scene('xBearer', [22, 8, 86], P => {
    const IR = ['#070a10', '#101722', '#1d2937', '#314352', '#516a7a', '#86a2ae', '#c8dee2'], IC = ['#22485a', '#3e7488', '#6ea6b4', '#a8d4d8', '#dcf4f0', '#ffffff'], CY = ['#48b8e0', '#b0f0ff', '#ffffff'];
    P.back(['#070b12', '#0f1a26', '#1b2e3c', '#2f4c5a', '#50747f', '#84a8ac', '#bcd6d2', '#eefaf4'], (x, y) => { const d = Math.hypot(x - 68, (y - 42) * 0.94); return 0.98 - d / 86 + (fbm(x / 26 + y / 50, y / 16, 41) - 0.5) * 0.26; });
    P.light = { key: [-0.35, -0.7, 0.6], amb: 0.05, pow: 0.76, rim: [-0.6, -0.8], rc: ['#ffffff', '#a8d4d8'], rw: 1.3 };
    // shoulders like two hills under snow
    P.form(S([[-10, 190], [-8, 110], [20, 84], [68, 76], [116, 82], [138, 104], [142, 190]]), { ramp: IR, puff: 0.5 });
    for (const [x, m] of [[118, 1], [16, -1]]) { const f = q => q.map(p => [x + p[0] * m, ...p.slice(1)]); for (const [a, b] of [[[-6, 74], [2, 46]], [[8, 78], [22, 56]]]) P.form(f(L([a, lerp(a, b, 0.5), b], [5, 3.2, 0.4])), { ramp: IC }); P.form(f(S([[-24, 96], [-18, 78], [0, 70], [18, 80], [26, 104], [10, 116], [-14, 112]])), { ramp: IR, cast: [0, 4, 0.6], puff: 0.8 }); P.fill(f(S([[-19, 80], [0, 69], [19, 80], [22, 90], [16, 88], [12, 98, 1], [8, 87], [0, 84], [-3, 94, 1], [-8, 85], [-16, 89]])), '#c4e4e4'); P.fill(f(S([[-15, 78], [0, 70.4], [15, 79], [0, 77]])), '#ffffff'); }
    // icicles off the jaw (behind its rim), then the helm
    const o = 4, H = q => q.map(p => [p[0] + o, ...p.slice(1)]);
    for (const [x, y, w, l] of [[42, 80, 3, 20], [49, 88, 3.6, 24], [57, 93, 3.4, 16], [64, 95, 4, 28], [72, 93, 3.2, 17], [80, 88, 3.8, 26], [87, 80, 2.8, 16]]) tooth(P, x + o, y - 4, w, x + o, y + l, { ramp: IC, edge: '#22485a', cast: [1, 2, 0.4] });
    P.form(H(S(sym([[64, 8], [79, 11], [91, 22], [96, 42], [95, 64], [88, 82], [76, 93], [64, 97]]))), { ramp: IR, puff: 0.62, cast: [0, 6, 0.6], creases: [[H([[92, 62], [80, 66], [72, 74], [70, 92]]), 1, 3], [H([[36, 62], [48, 66], [56, 74], [58, 92]]), 1, 3]] });
    // the dark behind the bars, and what lives there
    P.fill(H(S(sym([[64, 50], [72, 49], [94, 42], [93, 53], [80, 59], [68, 59], [64, 57]]))), '#04060a');
    for (const m of [1, -1]) gaze(P, 64 + o + m * 14, 52.5, 6.4, -0.2 * m, CY, m);
    P.form(H(S(sym([[64, 26], [68, 32], [69, 62], [71, 84], [64, 97]]))), { ramp: IR, cast: [0, 3, 0.5], puff: 0.7 });
    for (const m of [1, -1]) { P.form(H(L([[64 + m * 4, 46], [64 + m * 16, 44], [64 + m * 33, 36]], [2.6, 3.2, 2.4])), { ramp: IR, cast: [0, 3, 0.6] }); for (let i = 0; i < 3; i++) P.line(H([[64 + m * (13 + i * 6.4), 71 - i * 1.4], [64 + m * (12.4 + i * 5.6), 83 - i * 3]]), 1.8, '#04060a'); }
    for (const [x, y, w, tx, ty] of [[88, 26, 5, 112, 8], [40, 26, 5, 16, 8], [80, 18, 4.6, 96, -6], [48, 18, 4.6, 32, -6], [92, 36, 4, 110, 26], [36, 36, 4, 18, 26]]) tooth(P, x + o, y, w, tx + o, ty, { ramp: IC, edge: '#22485a', cast: [1, 3, 0.4], key: [-0.4, -0.6, 0.7] });
    // snow and ice on the crown of it, run down and frozen
    P.form(H(S([[34, 32], [38, 20], [49, 10], [64, 5], [79, 10], [90, 20], [95, 33], [91, 31], [89, 43, 1], [85, 30], [79, 27], [76, 36, 1], [72, 26], [64, 27], [60, 39, 1], [55, 27], [49, 28], [45, 41, 1], [42, 30], [38, 31]])), { ramp: IC, puff: 0.6, cast: [0, 2.4, 0.5], edge: '#3e7488', rim: ['#ffffff'] });
    // the hand
    const HR = { ramp: IR, cast: [1.6, 2, 0.55], rw: 1 }, pal = [30, 122];
    P.form(S([[8, 128], [10, 110], [22, 102], [40, 102], [50, 112], [50, 130], [44, 190], [12, 190]]), { ramp: IR, cast: [4, 4, 0.6], puff: 0.6 });
    finger(P, [[40, 124], [57, 113], [62, 95]], [7.6, 5], HR);
    finger(P, [[12, 112], [4, 98], [0, 84], [2, 74]], [5.4, 4], HR); finger(P, [[21, 106], [16, 89], [14, 74], [18, 63]], [5.8, 4.2], HR); finger(P, [[31, 104], [30, 86], [30, 70], [34, 59]], [6, 4.4], HR); finger(P, [[42, 106], [44, 90], [46, 76], [51, 67]], [5.8, 4.2], HR);
    for (const [x, y, a] of [[62, 94, 0.1], [2, 73, 0.2], [18, 62, 0.3], [34, 58, 0.3], [51, 66, 0.4]]) P.form(turn(S([[x - 3.6, y + 4], [x - 2.4, y - 5], [x, y - 13, 1], [x + 2.4, y - 5], [x + 3.6, y + 4]]), a, x, y), { ramp: IC, edge: '#22485a' });
    P.sparks(40, ['#ffffff', '#c4e4e4'], { seed: 43, len: 4, ang: 2.4, mess: 0.2, box: [-10, 0, 138, 130] }); P.shade(0.5, '#05080e', 66, 60);
  });

  // ---------------------------------------------------------------- BLACK SUN (Blade): it stands where the sun was
  scene('xSun', [18, 12, 92], P => {
    const BK = ['#050304', '#0b0708', '#160d10', '#261619', '#472426', '#8a4430', '#e08a3c'], GO = ['#3a1808', '#7a3a0c', '#c47a1c', '#f4b83c', '#ffe48c', '#fffbe0'];
    P.back(['#0a0205', '#1c040a', '#38080e', '#5e0e12', '#8e1a14', '#c4341a', '#f4702a', '#ffc060'], (x, y) => { const dx = x - 64, dy = y - 54, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (d < 40) return 0.3 + d / 40 * 0.3; const k = Math.round(a / (Math.PI / 16)), r = Math.abs(a - k * Math.PI / 16) * d, l = k % 2 ? 78 : 130; return (r < (k % 2 ? 0.8 : 1.3) * (1 - (d - 40) / l) ? 0.98 - (d - 40) / 160 : 0.5 - (d - 40) / 130); });
    P.glow(64, 54, 66, '#ff6a20', { a: 0.5 }); for (const [r, c] of [[44, '#c4341a'], [43, '#ff8a30'], [41.8, '#ffd070'], [40.6, '#fffbe0']]) P.fill(E(64, 54, r), c, { fig: 0 }); P.fill(E(64, 54, 37.6), (x, y) => { const d = Math.hypot(x - 64, y - 54); return d > 36.4 ? '#ffb850' : d > 34 ? '#8e1a14' : d > 27 ? '#5e0e12' : '#420a10'; }, { fig: 0 });
    P.light = { key: [0, -0.75, 0.5], amb: 0.03, pow: 0.66, rim: [0, -1], rc: ['#ffe48c', '#f07028'], rw: 1.2 };
    // shoulders, and a broad collar in gold
    P.form(S(sym([[64, 88], [88, 94], [112, 104], [130, 126], [138, 190]])), { ramp: BK, puff: 0.6 });
    for (const [r, h, R] of [[1.0, 0, BK], [0.86, -3, GO], [0.72, -5, BK], [0.6, -7, GO]]) P.form(S(sym([[64, 84 + h], [64 + 34 * r, 88 + h], [64 + 46 * r, 100 + h], [64 + 34 * r, 118 * 1 - (1 - r) * 34], [64, 128 - (1 - r) * 40]])), { ramp: R, puff: 0.2, cast: [0, 2, 0.5], rw: 0.8 });
    // ears: two black blades across the ring
    const HL = '#f4a838', hs = S(sym([[64, 28], [74, 30], [82, 40], [83, 52], [77, 62], [72.6, 74], [71, 86], [68, 93], [64, 95]]));
    two(f => { halo(P, f(S([[68, 38], [70, 24], [80, 6, 1], [87, 24], [86, 48]])), HL); halo(P, f(S([[80, 40], [89, 52], [92, 74], [90, 100], [80, 106], [74, 84]])), HL); });
    two((f, m) => { P.form(f(S([[68, 38], [70, 24], [80, 6, 1], [87, 24], [86, 48]])), { ramp: BK, rim: false }); P.form(f(S([[73, 36], [75, 25], [80, 13, 1], [83, 26], [81, 42]])), { ramp: ['#1a0608', '#420a10', '#8e1a14', '#d84a20'], rim: false }); });
    // the head-cloth down each side, banded
    two((f, m) => P.form(f(S([[80, 40], [89, 52], [92, 74], [90, 100], [80, 106], [74, 84]])), { ramp: BK, cast: [0, 3, 0.5], rim: false, creases: [0, 1, 2, 3, 4, 5].map(i => [f([[74, 58 + i * 8], [84, 56 + i * 8], [93, 57 + i * 8]]), 0.8, 2.4]) }));
    // the head: brow, long muzzle, nose
    P.form(hs, { ramp: BK, puff: 0.6, cast: [0, 6, 0.6], rim: false, bumps: [[64, 70, 4.4, 28, 5], [78, 46, 7, 4, 4, 0.5], [50, 46, 7, 4, 4, -0.5]], creases: [[[[77, 58], [71, 68], [70, 82]], 1.5, 2.6], [[[51, 58], [57, 68], [58, 82]], 1.5, 2.6]] });
    P.form(S(sym([[64, 82], [69, 82.6], [70.4, 87], [67, 91], [64, 92]])), { ramp: ['#050304', '#160d10', '#472426', '#c47a4c'], puff: 0.8, rim: false }); two(f => P.fill(f(E(67.6, 87, 1.2, 0.9, -0.4)), '#030202'));
    // gold: a band at the brow, the painted lines of its eyes
    P.fill(S(sym([[64, 33, 1], [67, 40], [64, 47, 1]])), '#f4b83c'); P.fill(S(sym([[64, 36, 1], [65.3, 40], [64, 44, 1]])), '#fffbe0');
    two(f => { P.fill(f(S([[68, 56], [74, 49], [84, 45], [82, 53], [74, 58]])), '#030202'); P.line(f([[70, 58], [76, 60], [84, 55], [90, 48]]), [0.6, 1.2, 0.4], '#c47a1c'); });
    gaze(P, 75.6, 52.6, 5.4, -0.4, ['#f0a020', '#ffdc60', '#fffbe0'], 1); gaze(P, 52.4, 52.6, 5.4, 0.4, ['#f0a020', '#ffdc60', '#fffbe0'], -1);
    P.shade(0.6, '#080103', 64, 56);
  });

  // ---------------------------------------------------------------- GIANT'S HANDS (Stone): shut round the one thing worth keeping
  scene('xHands', [14, 18, 100], P => {
    const IR = ['#08080b', '#151418', '#28252b', '#463d3e', '#745c4c', '#bc8c5c', '#ffd896'], at = [64, 70];
    P.back(['#07060a', '#100d11', '#1e1718', '#34221c', '#583420', '#905428', '#d88c38', '#ffd070'], (x, y) => 0.98 - Math.hypot(x - 64, y - 66) / 82 + (fbm(x / 26, y / 20, 51) - 0.5) * 0.16);
    P.light = { key: [0, -0.4, 0.8], amb: 0.02, pow: 0.86, rim: [0, 1], rc: ['#fff0c0', '#ffa848'], rw: 1.2 };
    const FO = { ramp: IR, at, cast: [0, 2, 0.55], lip: ['#0e0a0a', '#2c1a16', '#5a3020', '#a05c30', '#ecac60', '#fff0c0'] };
    P.glow(64, 70, 62, '#ff9a38', { a: 0.6 });
    // each hand: forefinger outermost, little finger at the middle, all bent in over the light. The palms are plated, the cuffs flare below them
    two(f => { finger(P, f([[57, 94], [51, 78], [50, 62], [57, 51]]), [7, 5], FO); finger(P, f([[48, 92], [40, 69], [41, 46], [55, 33]]), [8, 5.8], FO); finger(P, f([[38, 94], [26, 70], [26, 42], [42, 23]]), [8.8, 6.2], FO); finger(P, f([[27, 98], [13, 80], [9, 55], [21, 36]]), [9, 6.2], FO); });
    P.fill(S(sym([[64, 88], [84, 92], [108, 96], [128, 104], [140, 190]])), '#060508');
    two((f, m) => { const K = { ramp: IR, key: [m ? -0.35 : 0.35, -0.85, 0.42], rim: [0, -1], cast: [0, 3, 0.5], rw: 1 };
      P.form(f(S([[16, 122], [20, 106], [36, 98], [56, 97], [61, 106], [58, 122]])), Object.assign({}, K, { puff: 0.5, lit: -0.12, rim: false }));
      // the thumb lies across in front, the last thing in the light's way
      finger(P, f([[2, 122], [20, 105], [36, 97], [53, 93]]), [12.4, 6.4], Object.assign({}, FO, { cast: [0, 4, 0.6] }));
      // a cuff, flared, riveted
      P.form(f(S([[-6, 190], [0, 136], [12, 121, 1], [58, 119, 1], [60, 136], [56, 190]])), Object.assign({}, K, { puff: 0.4 })); P.form(f(L([[8, 124], [34, 119], [60, 121]], [3.4, 3.8, 3.4])), Object.assign({}, K, { lit: 0.1 })); for (let i = 0; i < 5; i++) P.fill(f(E(14 + i * 10.4, 121.6 - Math.sin(i / 4 * Math.PI) * 1.6, 1.3)), '#ffd896'); });
    P.glow(64, 74, 38, '#ffc060', { a: 0.9 }); P.fill(S([[66, 46, 1], [69, 58], [75, 68], [74, 80], [68, 86], [60, 86], [54, 80], [54, 70], [59, 62], [61, 66], [64, 58]]), '#ff9a38'); P.fill(S([[66, 54, 1], [68, 64], [72, 72], [71, 80], [66, 84.4], [61, 84], [57, 78], [58, 71], [61, 72], [64, 65]]), '#ffd878'); P.fill(S([[65.4, 64, 1], [67, 72], [68.4, 77], [66, 82.6], [62.4, 82], [61, 77], [63.4, 73]]), '#fffdf0');
    P.shade(0.6, '#060407', 64, 66);
  });

  // ---------------------------------------------------------------- HUNTER (Leaf): the last thing the weak one sees
  scene('xHunter', [16, 16, 96], P => {
    const FE = ['#04090c', '#0a161b', '#13282e', '#204246', '#386a68', '#689e94', '#b8e0cc'], HN = ['#14120f', '#322c22', '#62563c', '#a08c5c', '#dcc88c', '#fff6d0'], LG = ['#0a0c0c', '#1a1e1c', '#343a32', '#5c5c44', '#948a5c', '#d8cc90'];
    P.back(['#061013', '#0c2024', '#17383c', '#2a5a5a', '#4c8c82', '#84c0a8', '#c4ecd0', '#f4fff0'], (x, y) => 0.94 - Math.hypot(x - 64, (y - 40) * 1.1) / 88 + (fbm(x / 30 + y / 60, y / 12, 61) - 0.5) * 0.32);
    P.light = { key: [-0.2, -0.75, 0.6], amb: 0.05, pow: 0.76, rim: [0, -1], rc: ['#f4fff0', '#8cd0b4'], rw: 1.3 };
    // wings, filling the top of the card
    two((f, m) => { const w = P.form(f(S([[56, 62], [72, 34], [92, 14], [112, 2], [146, -8], [148, 60], [130, 58], [126, 74, 1], [112, 62], [106, 80, 1], [94, 66], [84, 82, 1], [72, 74]])), { ramp: FE, puff: 0.3, lit: -0.05, tex: (x, y) => -clamp((y - 40) / 160) }); P.fur(w, { ramp: FE, flow: (x, y) => Math.atan2(y + 6, (x - 64) * 0.62), len: 26, wide: 5, every: 6, rag: 1, tone: 0.2, tip: 0.16, clump: 0.2, mess: 0.06, order: (x, y) => y });
      P.form(f(L([[60, 58], [78, 32], [100, 14], [140, 0]], [8, 7, 6, 4])), { ramp: FE, cast: [0, 5, 0.5] }); });
    // breast, coming on
    const br = P.form(S(sym([[64, 50], [82, 58], [90, 80], [84, 108], [64, 124]])), { ramp: FE, puff: 0.7, cast: [0, 4, 0.5] }); P.fur(br, { ramp: FE, flow: x => 1.57 + (64 - x) * 0.02, len: 12, wide: 3.4, every: 3.8, rag: 1, tone: 0.2, tip: 0.16, clump: 0.3, mess: 0.08 });
    // the head
    two(f => { P.form(f(L([[74, 32], [88, 24], [96, 10], [94, -4]], [5, 4.2, 2.8, 0.4])), { ramp: HN, cast: [0, 2, 0.4] }); });
    const hd = P.form(S(sym([[64, 22], [76, 25], [86, 36], [87, 50], [78, 62], [64, 68]])), { ramp: FE, puff: 0.65, cast: [0, 6, 0.6], bumps: [[78, 38, 11, 5, 6, 0.4], [50, 38, 11, 5, 6, -0.4]] }); P.fur(hd, { ramp: FE, flow: (x, y) => Math.atan2(y - 58, x - 64), len: 10, wide: 2.4, every: 3, rag: 1, tone: 0.18, tip: 0.2, clump: 0.3, mess: 0.08, order: (x, y) => Math.hypot(x - 64, y - 58), rim: false });
    P.form(S(sym([[64, 62], [72, 62], [72, 72], [64, 78]])), { ramp: HN.slice(0, 4), rim: false }); P.form(S(sym([[64, 42], [70, 45], [75, 54], [76, 62, 1], [70, 64], [67, 70], [64, 82, 1]])), { ramp: HN, puff: 0.8, cast: [0, 4, 0.6], bumps: [[64, 56, 3, 12, 3]], creases: [[[[74, 61], [69, 63], [66, 70]], 0.8, 2], [[[54, 61], [59, 63], [62, 70]], 0.8, 2]] }); two(f => P.fill(f(E(68, 53, 1.2, 2, -0.4)), '#0a0806'));
    two(f => { P.fill(f(S([[69, 49], [75, 42], [88, 38, 1], [86, 47], [77, 52]])), '#030607', { a: 0.94 }); P.form(f(L([[67, 44], [77, 37], [90, 34]], [2, 3.2, 1.2])), { ramp: FE, cast: [0, 2, 0.6] }); });
    gaze(P, 78, 45, 6.2, -0.34, ['#ffb010', '#ffe840', '#fffde0'], 1); P.line([[45, 47.6], [51, 44.8], [57, 48]], 1.1, '#7a9088'); P.line([[45, 38], [50, 46], [54, 55]], [0.5, 1.5, 0.4], '#c8b0a0');          // (the other eye: shut, and the scar that shut it)
    // the feet, thrown forward, open
    two((f, m) => { P.form(f(L([[80, 86], [88, 90], [95, 98]], [6, 6, 6])), { ramp: LG, cast: [0, 3, 0.5] }); P.fur(P.form(f(S([[72, 72], [88, 74], [94, 84], [90, 93], [80, 94], [70, 88]])), { ramp: FE, cast: [0, 3, 0.5], rim: false }), { ramp: FE, flow: () => (m ? Math.PI - 0.9 : 0.9), len: 12, wide: 3, every: 3.4, rag: 1, tone: 0.2, tip: 0.2, clump: 0.3, mess: 0.1, rim: false });
      const cx = 95, cy = 98; for (const [a, l] of [[2.0, 12], [-0.1, 17], [-1.15, 19], [-2.25, 17]]) { const e = [cx + Math.cos(a) * l, cy + Math.sin(a) * l], b = a + (a > 1 ? 0.6 : a < -2 ? 0.7 : a < -1 ? -0.5 : -0.7), t = [e[0] + Math.cos(b) * 16, e[1] + Math.sin(b) * 16], md = lerp(e, t, 0.5), k = a > 1 || a < -2 ? -3 : 3; P.form(f(L([e, [md[0] + Math.sin(b) * k, md[1] - Math.cos(b) * k], t], [4.2, 3.2, 0.4])), { ramp: HN, cast: [0, 2, 0.4], edge: '#14120f' }); P.form(f(L([[cx, cy], lerp([cx, cy], e, 0.6), e], [5, 5.4, 5])), { ramp: LG, cast: [0, 2, 0.5], creases: [0.4, 0.65, 0.9].map(q => { const p = lerp([cx, cy], e, q); return [f([[p[0] - Math.sin(a) * 5, p[1] + Math.cos(a) * 5], [p[0] + Math.sin(a) * 5, p[1] - Math.cos(a) * 5]]), 0.7, 2]; }) }); }
      P.form(f(E(cx, cy, 7.4, 6.6)), { ramp: LG, cast: [0, 2, 0.4] }); });
    for (let i = 0; i < 46; i++) { const x = hash(i, 1, 63) * 150 - 6, y = hash(i, 2, 63) * 130; if (Math.hypot(x - 64, y - 48) < 30) continue; P.line([[x, y], [x - 4, y + 9 + hash(i, 3, 63) * 6]], 0.6, '#d4f4e0', { a: 0.55 }); }
    P.shade(0.5, '#030a0c', 64, 58);
  });

  // ---------------------------------------------------------------- STRANGER (Stone): lost, and still carrying a light home
  scene('xStranger', [23, 13, 92], P => {
    const HD = ['#060608', '#0e0e12', '#1a1a20', '#2c2b32', '#4a464a', '#84766a', '#dcb878'], SK = ['#141118', '#2a242e', '#504450', '#8a7068', '#c49c7c', '#f0cc9c', '#fff0cc'], HR = ['#16161d', '#2c2c36', '#504e58', '#868084', '#c4b8a8', '#ffeccc'], GO = ['#0c0a0a', '#241c18', '#4a3826', '#a07838', '#f0c878'];
    P.back(['#050507', '#0b0b0f', '#15141a', '#25232a', '#403a3c', '#6e5c4c', '#b48c54', '#f0c878'], (x, y) => Math.max(0.34 - Math.hypot(x - 10, y - 40) / 260, 0.66 - Math.hypot(x - 100, y - 74) / 92) + (fbm(x / 30, y / 12, 71) - 0.5) * 0.2);
    P.light = { key: [0.88, 0.14, 0.4], amb: 0.02, pow: 0.86, rim: [1, 0.1], rc: ['#ffe8b0', '#d8963c'], rw: 1.2 };
    P.form(S([[-8, 190], [-4, 118], [20, 96], [54, 84], [92, 94], [116, 116], [126, 190]]), { ramp: HD, puff: 0.6, creases: [[[[30, 100], [24, 140]], 2.4, 4], [[[52, 104], [50, 150]], 2.4, 4], [[[78, 104], [82, 150]], 2.4, 4]] });
    // the hood
    P.form(S([[52, 4], [70, 10], [84, 27], [89, 50], [87, 76], [79, 96], [52, 104], [25, 98], [14, 78], [11, 50], [18, 26], [33, 10]]), { ramp: HD, puff: 0.7, cast: [0, 5, 0.5], creases: [[[[68, 14], [78, 36], [78, 66]], 1.6, 3], [[[34, 15], [23, 40], [23, 72]], 1.6, 3]] });
    P.fill(S([[52, 15], [66, 20], [76, 34], [79, 54], [75, 80], [52, 96], [29, 80], [24, 54], [28, 34], [38, 20]]), '#040406');
    // the hair behind, the face, half of it in the light
    const hb = P.form(S([[52, 18], [67, 23], [75, 40], [77, 66], [79, 98], [72, 124, 1], [52, 106], [34, 124, 1], [26, 98], [28, 66], [30, 40], [38, 23]]), { ramp: HR, puff: 0.4, rim: false, lit: -0.1 }); P.fur(hb, { ramp: HR, flow: x => 1.57 + (52 - x) * 0.006, len: 26, wide: 3, every: 3.6, tone: 0.16, tip: 0.06, clump: 0.3, mess: 0.04, rim: false });
    P.form(S([[52, 22], [63, 25], [70, 36], [71, 52], [68, 66], [61, 78], [52, 83], [43, 78], [36, 66], [33, 52], [34, 36], [41, 25]]), { ramp: SK, puff: 0.8, rim: false, edge: '#141118', cast: [0, 5, 0.6], bumps: [[52, 38, 16, 4, 2]], creases: [[[[68, 58], [64, 64], [62.4, 70]], 1.8, 0.8], [[[59, 61], [61.4, 65]], 0.8, 0.8], [[[46, 32], [54, 31], [62, 33]], 0.6, 0.7]] });
    // eyes set deep: one plain in the light, one only a glint
    P.fill(S([[56, 46], [62, 42.6], [70, 44.4], [68.6, 50], [62, 52], [56, 50]]), '#5a3428', { a: 0.6 }); P.fill(S([[48, 45], [42, 41.6], [34, 43.6], [35, 50], [42, 53], [48, 50]]), '#08070a', { a: 0.85 });
    P.fill(S([[56.8, 48.8, 1], [62, 46.4], [67.8, 47.8, 1], [62.4, 50]]), '#f4dcb4'); P.fill(S([[60.4, 46.6], [64.4, 46.6], [64.2, 49.2], [62.4, 50], [60.6, 49.2]]), '#6a3a14'); P.fill(E(62.4, 47.9, 0.9, 1), '#0a0608'); P.dot(63.4, 47.3, '#fffbe0'); P.fill(S([[55.6, 48.4, 1], [61.6, 44], [69.4, 46.6, 1], [67.6, 48], [62, 46.8], [57, 49.2]]), '#2a1614'); P.line([[57.4, 51], [62.6, 52], [67.4, 49.8]], 0.7, '#8a5a48');
    P.glow(42, 47.6, 6, '#d89a3c', { a: 0.4 }); P.fill(S([[37, 47.8, 1], [42, 46.4], [46.6, 48.6, 1], [42, 49.6]]), '#8a5c28'); P.fill(E(42, 47.9, 1.3, 1.2), '#ffd078');
    for (const [q, c] of [[[[55, 43.6], [61, 39.6], [71, 43]], '#c4b8a8'], [[[49, 43.6], [43, 39.6], [33, 43]], '#3a3a44']]) P.line(q, [1.6, 2.8, 0.7], c);
    // the nose: a lit side and a shadow, no outline
    P.fill(S([[52, 42], [53, 50], [53, 60, 1], [47, 61.6], [47.6, 57], [50, 50]]), '#141118', { a: 0.7 }); P.fill(S([[52.6, 40], [55, 47], [56, 55], [58.6, 60], [56, 62.6], [52.4, 63], [52.4, 54]]), '#f0cc9c'); P.fill(S([[53, 44], [54.2, 50], [55, 57], [53, 58]]), '#fff0cc'); P.line([[47.6, 62], [52, 63.8], [58, 61.6]], 0.9, '#3a2224');
    // a short beard, a quiet mouth
    const bd = P.form(S([[52, 66], [60, 65.6], [66, 68], [70, 56], [69, 72], [63, 84], [52, 92, 1], [41, 84], [35, 72], [34, 56], [38, 68], [44, 65.6]]), { ramp: HR, puff: 0.7, rim: false, cast: [0, 3, 0.4], edge: false }); P.fur(bd, { ramp: HR, flow: x => 1.57 + (52 - x) * 0.03, len: 9, wide: 1.7, every: 2.1, rag: 1, tone: 0.16, tip: 0.1, clump: 0.3, mess: 0.08, rim: false }); P.line([[45, 71], [52, 70.2], [59, 71]], 1.2, '#1a1014'); P.line([[49, 73.6], [52, 74], [56, 73.4]], 0.9, '#8a7068');
    for (const [pts, l] of [[[[52, 18], [62, 20], [71, 32], [74, 54], [76, 82], [73, 116, 1], [68, 88], [69.6, 60], [66, 40]], 0], [[[52, 18], [42, 20], [33, 32], [30, 54], [28, 82], [31, 116, 1], [36, 88], [34.4, 60], [38, 40]], -0.02]]) P.fur(P.form(S(pts), { ramp: HR, puff: 0.8, lit: l, cast: [0, 2, 0.5] }), { ramp: HR, flow: (x, y) => (y < 36 ? (x > 52 ? 0.9 : 2.2) : 1.55), len: 24, wide: 2.2, every: 2.6, tone: 0.14, tip: 0.06, clump: 0.3, mess: 0.04, rim: false });
    // the arm up, and the lantern hung from the hand, close by the cheek
    const lx = 97; P.form(S([[98, 190], [100, 116], [100, 80], [98, 56], [106, 50], [116, 60], [126, 88], [136, 130], [136, 190]]), { ramp: HD, puff: 0.7, key: [-0.7, 0.1, 0.5], rim: false, edge: false, cast: [-3, 2, 0.5], tex: (x, y) => -clamp((y - 88) / 34) * 0.6, creases: [[[[112, 66], [118, 96], [118, 130]], 2, 4]] });
    P.glow(lx, 80, 58, '#ffb040', { a: 0.62 });
    P.line([[lx - 6, 64], [lx - 5, 55], [lx, 51], [lx + 5, 55], [lx + 6, 64]], 1.6, '#1a1210');
    P.form(G([[lx - 9, 72], [lx + 9, 72], [lx + 5, 63], [lx - 5, 63]]), { ramp: GO, rim: [0, 1], cast: [0, 2, 0.4] }); P.fill(G([[lx - 9.6, 72], [lx + 9.6, 72], [lx + 11.4, 98], [lx - 11.4, 98]]), '#ffc050'); P.fill(G([[lx - 7, 74], [lx + 7, 74], [lx + 8.6, 96], [lx - 8.6, 96]]), '#ffe08a'); P.fill(S([[lx, 75, 1], [lx + 4.4, 85], [lx + 3.4, 93], [lx, 95], [lx - 3.4, 93], [lx - 4.4, 85]]), '#fffdf0'); for (const m of [1, -1]) P.line([[lx + 9.4 * m, 72], [lx + 11.2 * m, 98]], 1.9, '#1a1210'); P.form(G([[lx - 13, 97], [lx + 13, 97], [lx + 10, 103], [lx - 10, 103]]), { ramp: GO, rim: [0, -1] });
    for (let i = 0; i < 4; i++) P.form(L([[lx - 7.4 + i * 4.8, 47 + Math.abs(i - 1.5) * 0.7], [lx - 7.8 + i * 4.8, 52], [lx - 6.8 + i * 4.8, 57 - Math.abs(i - 1.5) * 0.8]], [2.5, 2.8, 2.2]), { ramp: SK, key: [-0.2, 0.75, 0.6], rim: false, cast: [0.6, 1, 0.5], lit: 0.04 });
    P.sparks(12, ['#ffe08a', '#f0b040'], { seed: 73, box: [84, 60, 126, 110] }); P.shade(0.55, '#040406', 66, 60);
  });

  // ---------------------------------------------------------------- INK MASTER (Blade): what is painted now happens later
  scene('xInk', [28, 8, 98], P => {
    const JK = ['#07080c', '#0f1219', '#1b202c', '#2f3848', '#525e70', '#8a94a0'], SK = ['#3a2220', '#6e4436', '#a87254', '#d8a47c', '#f4d0a4', '#fff0d0'], ST = ['#3a2410', '#6a4418', '#a07428', '#cca044', '#ecd07c', '#fff4c4'], HR = ['#040406', '#0a0b10', '#13151d', '#212533', '#3c4458'], INK = '#0b0a0e', cx = 72;
    P.back(['#8c7450', '#b09468', '#cdb488', '#e2cfa6', '#efe2c2', '#f8f0da'], (x, y) => 1.02 - Math.hypot(x - 66, (y - 48) * 0.9) / 122 + (fbm(x / 22, y / 22, 81) - 0.5) * 0.16);
    P.light = { key: [-0.4, -0.7, 0.6], amb: 0.12, pow: 0.78, rim: [-0.5, -0.8], rc: ['#fff4c4', '#ecd07c'], rw: 1 };
    // the dragon, in a few loaded strokes: out of the brush, up the side, over his head
    const ink = { fig: 0 }, bd = [[16, 96], [5, 84], [7, 64], [20, 46], [40, 28], [62, 17], [82, 17], [96, 24]], q = C.curve(bd, false), dry = (pts, W, sd) => { for (let k = 0; k < 4; k++) { const v = (k / 3 - 0.5) * 1.1 * W, a = 0.2 + hash(k, sd, 1) * 0.4, b = a + 0.2 + hash(k, sd, 2) * 0.3, s = pts.slice(Math.floor(a * pts.length), Math.floor(b * pts.length)).map((p, i, r) => { const n = r[Math.min(r.length - 1, i + 1)], c = r[Math.max(0, i - 1)], d = Math.hypot(n[0] - c[0], n[1] - c[1]) || 1; return [p[0] + (n[1] - c[1]) / d * v, p[1] - (n[0] - c[0]) / d * v]; }).filter((_, i) => i % 4 === 0); if (s.length > 2) P.line(s, [0.2, 0.8, 0.2], '#5a5248', { a: 0.75 }); } };
    P.fill(L(bd, [1.4, 4, 6.4, 8, 8.6, 8, 7.4, 6.6]), INK, ink); dry(q, 8, 3);
    for (let i = 3; i < 15; i++) { const k = Math.floor(i / 15 * q.length), p = q[k], r = q[Math.min(q.length - 1, k + 2)], a = Math.atan2(r[1] - p[1], r[0] - p[0]) - 1.57, w = 5 + Math.min(4, i * 0.6); P.fill(S([[p[0] + Math.cos(a - 0.7) * w, p[1] + Math.sin(a - 0.7) * w], [p[0] + Math.cos(a - 0.6) * (w + 9), p[1] + Math.sin(a - 0.6) * (w + 9), 1], [p[0] + Math.cos(a + 0.6) * w, p[1] + Math.sin(a + 0.6) * w]]), INK, ink); }
    // its head
    P.fill(L([[92, 22], [100, 12], [96, 2]], [3, 2, 0.3]), INK, ink); P.fill(L([[98, 22], [108, 14], [108, 4]], [2.6, 1.8, 0.3]), INK, ink);
    P.fill(S([[86, 14], [98, 16], [108, 21], [116, 28], [124, 32], [127, 37], [122, 40], [114, 38], [107, 36, 1], [104, 40], [96, 40], [86, 34]]), INK, ink); P.fill(S([[92, 36], [101, 40], [108, 44], [117, 50, 1], [112, 51], [102, 49], [92, 43]]), INK, ink);
    for (const [x, y, tx, ty] of [[121, 39, 120, 45], [115, 37.6, 113.6, 43], [109, 36, 107.6, 41]]) P.fill(G([[x - 1.5, y - 0.6], [x + 1.5, y], [tx, ty]]), INK, ink);
    P.line([[123, 38], [128, 46], [124, 56]], [1, 0.8, 0.3], INK); P.line([[96, 44], [90, 50], [94, 57]], [1.8, 1.2, 0.3], INK); P.fill(S([[100, 27, 1], [104, 25.4], [109, 28.6, 1], [104, 29.4]]), '#f8f0da', ink); P.fill(E(105.4, 27.4, 1.1), '#c83420', ink);
    for (const [x, y, r] of [[30, 20, 1.6], [44, 14, 1], [24, 30, 0.9], [120, 60, 1.4], [116, 66, 0.8]]) P.fill(E(x, y, r), INK, ink);
    // the seal, already on the page
    P.fill(G([[107, 74], [122, 74.6], [121.6, 90], [106.6, 89.4]]), '#b82c1c', ink); for (const l of [[[110, 78], [118.6, 78]], [[114.4, 78], [114.4, 86]], [[110, 82], [110, 86.4], [118.6, 86.4], [118.6, 82]]]) P.line(l, 1.1, '#f4dcc0');
    // him: black coat, black hair, the hat pulled low
    P.form(S([[cx - 66, 190], [cx - 60, 124], [cx - 40, 106], [cx - 14, 94], [cx + 14, 94], [cx + 40, 106], [cx + 58, 124], [cx + 64, 190]]), { ramp: JK, puff: 0.6, pow: 0.46, amb: 0.02, creases: [[[[cx - 34, 112], [cx - 38, 150]], 2, 4], [[[cx + 34, 112], [cx + 38, 150]], 2, 4]] });
    const hb = P.form(S([[cx - 20, 58], [cx + 20, 58], [cx + 24, 84], [cx + 22, 112, 1], [cx + 10, 100], [cx - 10, 100], [cx - 22, 116, 1], [cx - 24, 84]]), { ramp: HR, puff: 0.5, rim: false }); P.fur(hb, { ramp: HR, flow: () => 1.57, len: 22, wide: 2.6, every: 3.2, rag: 1, tone: 0.2, clump: 0.3, mess: 0.05, rim: false });
    P.form(L([[cx, 86], [cx, 102]], [8, 9]), { ramp: SK, lit: -0.3, rim: false });
    P.form(S([[cx, 48], [cx + 13, 52], [cx + 17, 64], [cx + 15, 78], [cx + 8, 88], [cx, 92.6], [cx - 8, 88], [cx - 15, 78], [cx - 17, 64], [cx - 13, 52]]), { ramp: SK, puff: 0.7, rim: false, cast: [0, 5, 0.5], tex: (x, y) => (y < 68 ? -0.42 : y < 72 ? -0.24 : 0) });
    P.fill(S([[cx - 1, 72], [cx + 1.4, 76], [cx + 3, 79.4], [cx, 80.6], [cx - 3, 79.4]]), '#a87254'); P.line([[cx - 2.6, 80], [cx, 80.8], [cx + 2.8, 79.8]], 0.8, '#6e4436'); P.line([[cx - 5.6, 85], [cx, 84.6], [cx + 5.6, 85.4]], 1, '#4a1c1c'); P.line([[cx - 2.4, 87.6], [cx + 2.6, 87.6]], 0.7, '#a87254');
    for (const m of [1, -1]) { P.fill(S([[cx + m * 3.4, 71.4, 1], [cx + m * 8, 67.6], [cx + m * 14, 68, 1], [cx + m * 9, 72.6]]), '#0b0a0e'); P.fill(E(cx + m * 8.2, 70, 1.9, 1.5), '#f0e0b8'); P.dot(cx + m * 8.6, 69.8, '#c83420'); }
    P.line([[cx + 10, 75], [cx + 12, 81]], [2, 0.6], INK);          // (ink on the cheek)
    for (const [a, w] of [[[[cx - 17, 58], [cx - 19, 80], [cx - 15, 104]], 3.4], [[[cx + 17, 58], [cx + 20, 80], [cx + 17, 100]], 3.4]]) P.form(L(a, [w, w, 0.4]), { ramp: HR, rim: false, cast: [1, 1, 0.4] });
    // the hat
    P.form(S([[cx - 52, 64], [cx - 26, 54], [cx, 50], [cx + 26, 54], [cx + 52, 64], [cx + 26, 71], [cx, 73], [cx - 26, 71]]), { ramp: ['#1a0f0a', '#2e1c10', '#4a2e16'], rim: false, cast: [0, 3, 0.5] });
    const ht = P.form(S([[cx - 54, 65, 1], [cx - 30, 50], [cx - 7, 34], [cx, 31], [cx + 7, 34], [cx + 30, 50], [cx + 54, 65, 1], [cx + 28, 66], [cx, 67.4], [cx - 28, 66]]), { ramp: ST, puff: 0.7, lit: 0.02 }); for (let i = -6; i <= 6; i++) P.line([[cx + i * 0.8, 33], [cx + i * 4.4, 49], [cx + i * 8.6, 67]], [0.3, 0.8, 1], '#5a3814', { clip: ht, a: 0.8 }); for (const [y, k] of [[41, 0.2], [50, 0.5], [59, 0.8]]) P.line([[cx - 60 * k, y + 5], [cx, y], [cx + 60 * k, y + 5]], 0.7, '#5a3814', { clip: ht, a: 0.7 }); P.line([[cx - 53, 65.4], [cx - 28, 66.6], [cx, 68], [cx + 28, 66.6], [cx + 53, 65.4]], 1.4, '#3a2410');
    // the brush, held up across: its wet point is where the dragon begins
    const br = [[104, 118], [62, 107], [30, 99]]; P.form(L(br, [2.3, 2.5, 2.6]), { ramp: ['#1a0c08', '#4a2010', '#8c4420', '#cc7a3c'], cast: [0, 3, 0.5] }); P.form(L([[36, 100.6], [27, 98.2]], [3.2, 3.4]), { ramp: ST }); P.fill(S([[28, 94.6], [18, 92], [5, 95, 1], [16, 101], [27, 102]]), INK);
    P.form(S([[68, 146], [72, 122], [80, 112], [98, 116], [104, 130], [104, 160], [70, 160]]), { ramp: JK, cast: [0, -2, 0.3], puff: 0.6, pow: 0.6 });
    P.form(S([[72, 104], [84, 103], [97, 108], [97, 119], [86, 121], [74, 117]]), { ramp: SK, rim: false, cast: [0, 2, 0.4] }); for (let i = 3; i >= 0; i--) P.form(L([[76 + i * 5.6, 104 + i * 1.5], [73.6 + i * 5.6, 109 + i * 1.5], [75 + i * 5.6, 115 + i * 1.3]], [2.8, 3.1, 2.6]), { ramp: SK, rim: false, cast: [1, 1, 0.45], lit: 0.06 }); P.form(L([[72, 113], [66, 110], [58, 105]], [3.4, 3, 2.3]), { ramp: SK, rim: false, cast: [0, 2, 0.4] });
    P.shade(0.42, '#5a3c20', 66, 60);
  });

  // ---------------------------------------------------------------- SABLE (Blade): the cut is already behind you
  scene('xSable', [22, 14, 84], P => {
    const CT = ['#040306', '#0a090e', '#15131c', '#25222f', '#423c52', '#7c7098', '#d4c8f0'], SK = ['#241d30', '#463a52', '#786a80', '#ac9cac', '#d8ccd0', '#f4ece8', '#ffffff'], HR = ['#2c2740', '#565072', '#9088a8', '#c8c2d8', '#eeeaf4', '#ffffff'], VI = ['#8a48ff', '#dcc0ff', '#ffffff'];
    P.back(['#06030c', '#0e0718', '#1a0e2c', '#2c1848', '#46246e', '#7038a8', '#a86ce0', '#e0c0ff'], (x, y) => 0.62 - Math.abs((x - 64) + (y - 52) * 0.42) / 90 - Math.abs(y - 50) / 300 + (fbm(x / 22, y / 30, 91) - 0.5) * 0.2);
    // the rift: torn from one top corner down past the other shoulder
    const rp = (t, h) => [116 - 120 * t + 0.763 * h, -14 + 142 * t + 0.645 * h], rf = k => { const W = (t, j) => Math.max(0.2, 25 * Math.pow(Math.sin(Math.PI * t), 0.9) * j + k * Math.min(1, Math.sin(Math.PI * t) * 3)), J = [0.9, 0.6, 1.2, 0.66, 1.16, 0.8, 1.2, 0.7, 1.24, 0.6, 1.1, 0.7], a = J.map((j, i) => rp((i + 0.4) / 12, -W((i + 0.4) / 12, j))), b = J.map((j, i) => rp((i + 0.7) / 12, W((i + 0.7) / 12, J[(i + 1) % 12]))); return G([rp(-0.02, 0), ...a, rp(1.02, 0), ...b.reverse()]); };
    P.glow(66, 50, 80, '#8a48ff', { a: 0.7 }); P.fill(rf(2.6), '#3c1684', { fig: 0 }); P.fill(rf(0.6), '#6a30cc', { fig: 0 }); P.fill(rf(-2.4), '#9c5cf4', { fig: 0 }); P.fill(rf(-7), '#d0a8ff', { fig: 0 }); P.fill(rf(-11), '#ffffff', { fig: 0 });
    for (const [x, y, r, q] of [[121, 44, 4, 0.4], [112, 58, 2.6, 1.2], [20, 40, 3.6, 2], [12, 54, 2.4, 0.2], [30, 28, 2, 1.6], [122, 66, 1.8, 0.3]]) { P.fill(turn(G([[x - r * 1.5, y], [x, y - r * 0.7], [x + r * 1.7, y + r * 0.2], [x - r * 0.2, y + r * 0.7]]), q, x, y), '#8a48e8', { fig: 0 }); P.fill(turn(G([[x - r * 0.9, y], [x, y - r * 0.4], [x + r, y + r * 0.1], [x - r * 0.1, y + r * 0.4]]), q, x, y), '#f0e0ff', { fig: 0 }); }          // (bits of the world, come loose)
    P.light = { key: [-0.35, -0.5, 0.78], amb: 0.08, pow: 0.82, rim: [0.8, -0.5], rc: ['#ffffff', '#b884ff'], rw: 1.2 };
    P.form(S(sym([[64, 82], [90, 92], [114, 102], [130, 126], [138, 190]])), { ramp: CT, puff: 0.6, pow: 0.5, amb: 0, creases: [[[[96, 100], [104, 140]], 2, 4], [[[32, 100], [24, 140]], 2, 4]] });
    // hair down behind, the face, a black collar up to the jaw
    const hb = P.form(S(sym([[64, 12], [82, 17], [93, 34], [94, 60], [98, 88], [92, 112, 1], [82, 96], [64, 92]])), { ramp: HR, puff: 0.5, lit: -0.24 }); P.fur(hb, { ramp: HR, flow: x => 1.57 + (64 - x) * 0.006, len: 26, wide: 3, every: 3.6, rag: 1, tone: 0.16, clump: 0.3, mess: 0.04, rim: false });
    P.form(L([[64, 82], [64, 98]], [9, 11]), { ramp: SK, lit: -0.34, rim: false, edge: false });
    P.form(S(sym([[64, 22], [77, 26], [84, 40], [83, 56], [77, 70], [70, 80], [64, 84]])), { ramp: SK, puff: 0.66, rim: false, cast: [0, 6, 0.6], tex: (x, y) => -clamp((y - 56) / 16) * clamp((Math.abs(x - 64) - 9) / 8) * 0.3 });
    // eyes: long, cold, lined in black
    for (const m of [1, -1]) { const x = 64 + m * 10.6; P.fill(S([[x - m * 7, 53], [x - m * 1, 47.4], [x + m * 8, 46], [x + m * 7, 52], [x + m * 1, 55.4]]), '#1a1226', { a: 0.85 }); P.line([[x - m * 7.4, 46], [x + m * 1, 42.4], [x + m * 9, 41.6]], [0.8, 1.8, 0.5], '#6a6284'); gaze(P, x, 51, 5, -0.12 * m, VI, m); P.line([[x - m * 6.4, 52.6], [x - m * 0.6, 48.4], [x + m * 7.6, 47.8]], [0.8, 1.5, 0.6], '#0a0710'); }
    P.line(arc([[64, 66], [67.4, 65.6], [68.6, 63.4]]), 0.9, '#786a80'); P.line(arc([[64, 73.6], [68, 72.8], [71.6, 73.6]]), 1.2, '#4a2a48'); P.line(arc([[64, 76.4], [67, 76]]), 0.8, '#786a80');
    two((f, m) => { P.form(f(S([[64, 104], [70, 92], [78, 78], [87, 66, 1], [93, 82], [92, 100], [84, 120], [64, 128]])), { ramp: CT, cast: [0, 3, 0.5], rim: false, pow: 0.42, amb: 0 }); P.line(f([[66, 100], [70.6, 91.6], [78.4, 78], [87, 66]]), 1.3, '#e6dcf8'); });
    // the front of her hair, one lock of it down over an eye
    for (const [pts, l] of [[[[62, 11], [48, 13], [37, 27], [33, 48], [34, 74], [30, 98, 1], [42, 78], [42, 56], [47, 38], [60, 22]], 0.06], [[[60, 10], [78, 12], [91, 26], [95, 48], [94, 74], [99, 96, 1], [87, 80], [86, 58], [80, 40], [68, 24]], 0], [[[59, 11], [72, 14], [81, 28], [84, 46], [80, 66], [73, 80, 1], [74, 60], [71, 42], [63, 26]], 0.08]]) P.fur(P.form(S(pts), { ramp: HR, puff: 0.8, lit: l - 0.2, cast: [1, 3, 0.5] }), { ramp: HR, flow: (x, y) => 1.57 + (x > 62 ? -1 : 1) * clamp((44 - y) / 34) * 0.9, len: 22, wide: 2.4, every: 2.8, tone: 0.14, tip: 0.06, clump: 0.3, mess: 0.04, rim: false });
    // the blade, upright, black, white along both its edges: it parts the face
    P.fill(S([[61.4, 126, 1], [60.8, 20], [64, 2, 1], [67.2, 20], [66.6, 126, 1]]), '#05040a'); P.glow(64, 40, 26, '#a868ff', { a: 0.3 });
    P.fill(G([[60.4, 112], [60.4, 20], [64, 2], [67.6, 20], [67.6, 112]]), '#ffffff'); P.fill(G([[61.7, 112], [61.7, 21], [64, 8], [66.3, 21], [66.3, 112]]), '#0a0812'); P.line([[64, 16], [64, 110]], 0.7, '#5a4c80');
    P.form(L([[50, 111], [64, 109.6], [78, 111]], [2.2, 3, 2.2]), { ramp: CT, rim: [0, -1], cast: [0, 3, 0.5] }); for (let i = 0; i < 4; i++) P.form(L([[56, 118 + i * 6], [64, 116 + i * 6], [72, 118 + i * 6]], [3, 3.4, 3]), { ramp: CT, rim: [0, -1], cast: [0, 2, 0.5], lit: 0.05 });
    P.shade(0.5, '#050208', 64, 58);
  });
})();
