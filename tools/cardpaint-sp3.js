'use strict';
// THE CARD PICTURES of the boss and elite cards, part 3 of 4 (2026-12-22): see cardpaint.js for how a picture is made.
// Each of these was a small figure standing in the middle of a place. Now each is one big thing, close: a mask, a helmet, a mouth, a fist.
(() => {
  const C = CardPaint, { S, G, E, L, noise, fbm, hash, clamp } = C, { scene, turn, grit, scales, tooth, cracks, HOT, gaze } = C.T;
  const mir = pts => pts.map(p => [128 - p[0], ...p.slice(1)]), two = fn => { fn(q => q, 0, 1); fn(mir, 1, -1); };
  const sym = half => half.concat(mir(half.filter(p => p[0] !== 64)).reverse());          // (the right half of a thing, top to bottom)
  const arc = half => mir(half).reverse().concat(half);          // (an open line, from the middle outward on both sides)
  const AMBER = ['#ff7a2a', '#ffb040', '#fff6d8'];
  const along = (a, t) => { const q = C.curve(a, false), i = Math.min(q.length - 2, Math.floor(t * (q.length - 1))); return [q[i][0], q[i][1], Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0])]; };          // (a place on a line, and which way it runs)

  // a limb with a round end to it (fingers): like L, the ends closed properly
  const TB = (pts, w) => { const c = C.curve(pts, false), n = c.length, l = [], rr = [], at = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); }, dir = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
    for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), q = at(i / (n - 1)); l.push([c[i][0] + dy * q, c[i][1] - dx * q]); rr.push([c[i][0] - dy * q, c[i][1] + dx * q]); }
    const cap = (i, s, q) => { const [dx, dy] = dir(i), o = []; for (let k = 1; k < 9; k++) { const t = k / 9 * Math.PI, a = Math.cos(t) * s, b = Math.sin(t) * s; o.push([c[i][0] + q * (dy * a + dx * b), c[i][1] + q * (-dx * a + dy * b)]); } return o; };
    return [...l, ...cap(n - 1, 1, w[w.length - 1]), ...rr.reverse(), ...cap(0, -1, w[0])]; };

  // ---------------------------------------------------------------- LEAF, STORM DANCER: the mask is still, and everything round it is moving
  scene('xDancer', [22, 12, 84], P => {
    const BK = ['#05080e', '#0b121c', '#15212e', '#243646', '#3c586a', '#6c94a0', '#c0e4d4'], MK = ['#1c2c38', '#3c5a62', '#6c948c', '#a4c8ac', '#d8f0cc', '#f8fff0'], ST = ['#101a26', '#2c4254', '#5c7c8c', '#a0c4c4', '#e4faec', '#ffffff'], WG = ['#122836', '#1f4450', '#33686a', '#54928a', '#8cc8a8', '#d4f8cc'];
    P.back(['#060b13', '#0a131e', '#12202e', '#1e3444', '#33565e', '#609484', '#acdcb0', '#f0ffdc'], (x, y) => { const dx = x - 64, dy = (y - 50) * 1.05, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return clamp(1.16 - d / 62, 0.2 - d / 900) + (noise(d / 6, a * 1.4 + d / 40 + 9, 31) - 0.5) * 0.2; });
    P.light = { key: [0, -0.7, 0.6], amb: 0.06, pow: 0.78, rim: [0, -1], rc: ['#f4ffe4', '#9cd8b0'], rw: 1.3 };
    // two pairs of thin wings, to the corners
    two((f, m) => { const wing = (pts, spar, tail, veins, l) => { P.form(f(S(pts)), { ramp: WG, puff: 0.12, amb: 0.06, pow: 0.12, rim: false, edge: '#0a141f', cast: [0, 3, 0.4], tex: (x, y) => clamp(l - Math.hypot(x - 64, y - 74) / 190) });
        for (const v of veins) P.line(f(v), [P.tiny ? 1.5 : 1.1, 0.5], '#17323e'); P.line(f(tail), [0.8, 1.2, 0.6], '#d4f8cc'); P.form(f(L(spar, [2.8, 2.1, 0.5])), { ramp: ST, rim: false }); };
      wing([[72, 98], [98, 90], [122, 88], [146, 92, 1], [130, 106], [106, 112], [84, 108]], [[72, 98], [98, 90], [122, 88], [145, 92]], [[145, 92], [130, 106], [106, 112], [84, 108]], [[[84, 99], [106, 97], [138, 95]], [[86, 104], [106, 104], [126, 104]]], 0.72);
      wing([[74, 84], [88, 46], [106, 14], [132, -18, 1], [138, 10], [128, 40], [110, 64], [88, 86]], [[74, 84], [88, 46], [106, 14], [131, -17]], [[131, -17], [138, 10], [128, 40], [110, 64], [88, 86]], [[[84, 70], [102, 34], [132, -2]], [[88, 78], [108, 46], [135, 18]], [[96, 34], [104, 40], [111, 58]], [[108, 14], [118, 22], [128, 36]]], 0.86); });
    // the wind behind the head
    const ring = (rx, ry, rot, a0, a1, cy = 62) => Array.from({ length: 17 }, (_, i) => { const a = a0 + (a1 - a0) * i / 16, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [64 + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)]; });
    const wind = (pts, w, al = 0.8) => { P.line(pts, [0.3, w, w * 0.7, 0.3], '#9cd8b0', { a: al * 0.5 }); P.line(pts, [0.2, w * 0.42, 0.2], '#f4ffe4', { a: al }); };
    // shoulders, and a dark hood drawn tight
    P.form(S(sym([[64, 96], [86, 104], [108, 116], [126, 140], [134, 190]])), { ramp: BK, creases: [[[[80, 106], [92, 130], [94, 184]], 3, 5], [[[48, 106], [36, 130], [34, 184]], 3, 5]] });
    P.form(S(sym([[64, 16], [82, 21], [95, 38], [97, 64], [90, 88], [78, 106], [64, 112]])), { ramp: BK, cast: [0, 5, 0.6], creases: [[[[88, 34], [93, 60], [86, 92]], 1.4, 3], [[[40, 34], [35, 60], [42, 92]], 1.4, 3]] });
    // the mask
    const mk = P.form(S(sym([[64, 27], [77, 30], [87, 41], [90, 56], [85, 68], [80, 78], [73, 91], [64, 101, 1]])), { ramp: MK, puff: 0.55, cast: [0, 5, 0.6], bumps: [[78, 71, 8, 5, 4, 0.6], [50, 71, 8, 5, 4, -0.6], [64, 64, 4, 20, 5]], creases: [[[[82, 71], [76, 79], [74, 88]], 1.2, 2.4], [[[46, 71], [52, 79], [54, 88]], 1.2, 2.4]] });
    two(f => { P.fill(f(S([[67, 62], [74, 55], [89, 47, 1], [87, 58], [78, 66], [70, 66]])), '#050a10', { clip: mk }); P.fill(f(S([[87, 70, 1], [79, 74], [72, 77, 1], [80, 71]])), '#1f7a5c', { clip: mk }); P.fill(f(S([[84, 77, 1], [77, 81], [71, 83, 1], [77, 78.4]])), '#1f7a5c', { clip: mk }); });
    two(f => P.form(f(S([[66, 60, 1], [70, 50], [82, 42], [98, 33, 1], [91, 46], [78, 52], [70, 58]])), { ramp: MK, lit: 0.1, cast: [0, 2.5, 0.6] }));
    P.form(S(sym([[64, 8, 1], [68, 24], [68.5, 44], [66, 62], [64, 72, 1]])), { ramp: MK, lit: 0.06, cast: [0, 3, 0.5], creases: [[[[64, 12], [64, 60]], 0.8, -1.6]] });
    P.fill(S(sym([[64, 84, 1], [69, 82.4], [77, 87, 1], [70, 87], [64, 87.6]])), '#0a1218', { clip: mk }); two(f => { for (const [x, h] of [[66.4, 2.6], [70.6, 4.6]]) { const q = f([[x, 83]])[0]; tooth(P, q[0], q[1], 1.3, q[0], q[1] + h); } });
    gaze(P, 78, 58, 5.6, -0.42, ['#28c890', '#a0ffd0', '#ffffff'], 1); gaze(P, 50, 58, 5.6, 0.42, ['#28c890', '#a0ffd0', '#ffffff'], -1);
    // two blades crossed under the chin, and the wind going round
    two((f, m) => { P.form(f(S([[30, 138, 1], [56, 116], [84, 99], [104, 79], [115, 54, 1], [113, 82], [93, 107], [64, 124], [34, 144, 1]])), { ramp: ST, puff: 0.5, cast: [0, 4, 0.6], rim: ['#ffffff', '#c0f0d0'], creases: [[f([[46, 129], [76, 110], [102, 86], [112, 64]]), 0.8, 2]] }); });
    wind(ring(66, 25, -0.16, 0.35, 2.7, 84), 4.4, 0.8); wind(ring(58, 20, 0.12, 0.3, 2.3, 96), 3, 0.7);
    P.shade(0.55, '#04080e', 64, 58);
  });

  // ---------------------------------------------------------------- STONE, DIVER: a lamp-lit window, far down, and somebody in it
  scene('xDiver', [18, 16, 92], P => {
    const BR = ['#0e0908', '#22150e', '#432a14', '#73491a', '#ae7a2c', '#e2b858', '#fff0bc'], IR = ['#06090f', '#0e1620', '#1a2836', '#304656', '#587888', '#a0c8c8'];
    P.back(['#02050a', '#050c16', '#091726', '#0f273a', '#184054', '#2a6674', '#58989a', '#b4e4d0'], (x, y) => { const d = Math.hypot((x - 64) / 74, (y + 4) / 104), a = Math.atan2(x - 64, y + 60); return 0.86 - d * 0.7 + (Math.sin(a * 34) > 0.3 ? 0.09 : 0) * clamp(1.4 - d) + (fbm(x / 30, y / 14, 61) - 0.5) * 0.12; });
    P.light = { key: [-0.3, -0.75, 0.6], amb: 0.04, pow: 0.82, rim: [0, -1], rc: ['#d8fce8', '#5cb0ac'], rw: 1.5 };
    // the air hose, going up
    { const a = [[98, 30], [116, 22], [120, 4], [112, -20]]; P.form(L(a, [6, 5.4, 5, 5]), { ramp: IR, creases: Array.from({ length: 11 }, (_, i) => { const p = along(a, (i + 1) / 12), t = p[2] + 1.57; return [[[p[0] - Math.cos(t) * 5, p[1] - Math.sin(t) * 5], [p[0] + Math.cos(t) * 5, p[1] + Math.sin(t) * 5]], 0.7, 2.4]; }) }); P.form(E(98, 31, 8, 7, 0.6), { ramp: BR, cast: [0, 3, 0.5] }); }
    // canvas suit, brass corselet, the straps with their lead
    P.form(S(sym([[64, 96], [98, 104], [124, 120], [138, 150], [142, 190]])), { ramp: IR, creases: [[[[108, 118], [116, 150], [114, 184]], 3, 5], [[[20, 118], [12, 150], [14, 184]], 3, 5]] });
    P.form(S(sym([[64, 98], [90, 100], [108, 108], [112, 124], [100, 142], [64, 150]])), { ramp: BR, cast: [0, 5, 0.6], lit: -0.06 });
    two(f => { P.form(f(S([[84, 102], [97, 104], [108, 118], [112, 190], [94, 190], [92, 124]])), { ramp: ['#0a0808', '#1c1210', '#3a221a', '#6a4028', '#a87048'], cast: [0, 3, 0.6] }); P.form(f(G([[90, 128], [112, 126], [114, 146], [92, 148]])), { ramp: IR, puff: 0.5, cast: [0, 3, 0.6] }); });
    // the helmet
    const hm = P.form(S(sym([[64, 14], [86, 19], [103, 35], [109, 58], [106, 82], [95, 99], [64, 106]])), { ramp: BR, puff: 0.8, cast: [0, 6, 0.7], creases: [[[[88, 22], [99, 44], [99, 86]], 0.8, 2.6], [[[40, 22], [29, 44], [29, 86]], 0.8, 2.6]] });
    P.form(S(sym([[64, 101], [88, 97], [100, 92], [103, 99], [92, 107], [64, 112]])), { ramp: BR, cast: [0, 4, 0.6], creases: [[arc([[64, 107], [88, 103], [101, 96]]), 0.7, 2]] });
    if (!P.tiny) for (const x of [74, 85, 95]) two(f => { const q = f([[x, 106 - (x - 64) * 0.09 - (x > 90 ? 3 : 0)]])[0]; P.form(E(q[0], q[1], 1.9), { ramp: BR, lit: 0.2, rim: false }); });
    // the little windows, barred
    const LIT = (cx, cy, r, k = 1) => (x, y) => { const d = Math.hypot(x - cx, y - cy) / r; return d < 0.4 * k ? '#ffc860' : d < 0.7 * k ? '#f08a2c' : d < 0.95 * k ? '#a8481a' : '#4c1c10'; };
    two(f => { const [[x, y]] = f([[104, 62]]), g = E(x, y, 6.4, 12); P.form(E(x, y, 9.6, 16.5), { ramp: BR, cast: [0, 3, 0.5], lit: 0.04 }); const R = P.fill(g, LIT(x, y, 11, 0.8)); for (const k of [-6, 0, 6]) P.line([[x - 8, y + k], [x + 8, y + k]], 1.5, '#1a0e0a', { clip: R }); P.line([[x, y - 13], [x, y + 13]], 1.5, '#1a0e0a', { clip: R }); });
    P.form(S(sym([[64, 17], [76, 19], [81, 26], [76, 33], [64, 35]])), { ramp: BR, cast: [0, 2, 0.5] }); { const R = P.fill(S(sym([[64, 20], [73, 21.6], [77, 26], [73, 30.4], [64, 32]])), LIT(64, 26, 12, 0.9)); for (const x of [56, 64, 72]) P.line([[x, 18], [x, 34]], 1.5, '#1a0e0a', { clip: R }); P.line([[50, 26], [78, 26]], 1.4, '#1a0e0a', { clip: R }); }
    // the front window, and who is in it
    P.glow(64, 67, 58, '#ff8a30', { a: 0.4, steps: 5 });
    P.form(E(64, 67, 32, 32), { ramp: BR, puff: 0.35, cast: [0, 5, 0.65], lit: 0.06 });
    P.fill(E(64, 67, 23.6), '#0e0706'); const gl = P.fill(E(64, 67, 22), (x, y) => { const d = Math.hypot(x - 64, (y - 72) * 0.95) / 26, q = ['#ffe8a0', '#ffc254', '#fb9430', '#d8611e', '#98381a', '#5a2012']; return q[Math.min(5, Math.floor(clamp(d + (noise(x / 5, y / 5, 4) - 0.5) * 0.06, 0, 0.99) * 6))]; });
    P.fill(S(sym([[64, 50], [73, 53], [77.5, 62], [76, 74], [72, 82], [80, 90], [64, 96]])), '#1e0a08', { clip: gl });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26; P.form(E(64 + Math.cos(a) * 27.8, 67 + Math.sin(a) * 27.8, 2.4), { ramp: BR, lit: 0.18, cast: [0.4, 1, 0.6], rim: ['#fff0bc'], rw: 0.7 }); }
    gaze(P, 71.4, 66, 5, -0.2, ['#ff8a2a', '#ffe09a', '#ffffff'], 1); gaze(P, 56.6, 66, 5, 0.2, ['#ff8a2a', '#ffe09a', '#ffffff'], -1);
    P.line(E(64, 67, 19, 19).slice(21, 29), [0.5, 2, 0.5], '#fff4cc', { a: 0.75 }); P.line(E(64, 67, 15.6, 15.6).slice(23, 27), [0.4, 1.1, 0.4], '#fff4cc', { a: 0.6 });
    // bubbles
    for (const [x, y, r] of [[12, 44, 4], [18, 30, 2.4], [8, 24, 3], [14, 12, 2], [118, 52, 3], [122, 40, 2], [115, 36, 1.4], [10, 64, 2]]) { P.fill(E(x, y, r), '#58989a', { fig: 0 }); P.fill(E(x, y, r * 0.78), '#0f273a', { fig: 0 }); P.fill(E(x - r * 0.3, y - r * 0.35, r * 0.3), '#e4fff0', { fig: 0 }); }
    P.shade(0.5, '#02050a', 64, 62);
  });

  // ---------------------------------------------------------------- LEAF, CLOUD EEL: what the thunder was
  scene('xEel', [4, 14, 100], P => {
    const B = ['#04070d', '#0a1320', '#122338', '#1e3c54', '#366480', '#70a8b0', '#d4f8e4'], IN = ['#04070c', '#081420', '#10303c', '#1f5c60', '#54a89c'], TH = ['#7cb0a8', '#c8ecd4', '#f4fff0', '#ffffff'];
    P.back(['#060a12', '#0c1420', '#162333', '#23384a', '#375868', '#5a8a90', '#9cd0bc', '#ecffe4'], (x, y) => { const d = Math.hypot((x - 58) / 66, (y - 40) / 50); return clamp(1.02 - d * 0.66, 0.1) + (fbm(x / 19, y / 13, 71) - 0.5) * 0.38; });
    P.light = { key: [-0.4, -0.7, 0.58], amb: 0.04, pow: 0.78, rim: [-0.4, -0.9], rc: ['#ecffe4', '#78c8b8'], rw: 1.4 };
    const lights = (a, n, r0, r1, t0 = 0, t1 = 1) => { for (let i = 0; i < n; i++) { const p = along(a, t0 + (t1 - t0) * i / (n - 1)), r = r0 + (r1 - r0) * i / (n - 1); P.glow(p[0], p[1], r * 5, '#5cf0d0', { a: 0.6, steps: 3 }); P.fill(E(p[0], p[1], r * 1.3, r, p[2]), '#7cf8d8'); P.fill(E(p[0], p[1], r * 0.8, r * 0.6, p[2]), '#ffffff'); } };
    // the body: back from the head, up, and over the top of it into the cloud. The fin runs all the way along the outside
    const bd = [[84, 92], [112, 96], [132, 74], [128, 42], [104, 24], [74, 21], [46, 12], [20, -8]], wd = [20, 21, 18, 15, 12, 10, 8, 5], q = C.curve(bd, false), N = q.length;
    { const out = [], inn = []; for (let i = Math.floor(N * 0.5); i < N; i += 2) { const t = i / N, a = q[Math.max(0, i - 2)], b = q[Math.min(N - 1, i + 2)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / m, ny = -(b[0] - a[0]) / m, f = t * 7, k = Math.min(6, Math.floor(f)), w = wd[k] + (wd[k + 1] - wd[k]) * (f - k), h = w + (5 + 4 * Math.abs(Math.sin(i * 0.34))) * (1 - t * 0.5); out.push([q[i][0] - nx * -h, q[i][1] - ny * -h]); inn.push([q[i][0] + nx * w * 0.5, q[i][1] + ny * w * 0.5]); } P.form(out.concat(inn.reverse()), { ramp: IN, puff: 0.3, rim: ['#a0f4d8', '#54a89c'], rw: 0.8, lit: 0.05 }); }
    P.form(L(bd, wd), { ramp: B, puff: 0.85, tex: grit(5, 0.08) }); lights(bd.slice(1), 9, 2.8, 1.1, 0.0, 0.8);
    P.mist(-20, 34, '#23384a', 0.8, { seed: 6 });
    // the head, thrown forward out of all that. h: everything on it, a little smaller and tipped down
    const h = (p, k = 0.9) => turn(p, -0.03, 4, 116, k), T = (x, y, tx, ty, w, b) => { const [a, c] = h([[x, y], [tx, ty]]); tooth(P, a[0], a[1], w, c[0], c[1], { b, ramp: TH }); }, el = (x, y, a, b, r) => { const p = h([[x, y]])[0]; return E(p[0], p[1], a * 0.9, b * 0.9, r - 0.03); };
    P.form(h(S([[92, 74], [72, 88], [48, 104], [30, 112], [18, 113], [17, 121], [30, 128], [52, 128], [76, 120], [98, 104]])), { ramp: B, cast: [2, 5, 0.6] });
    P.fill(h(S([[14, 68], [34, 70], [58, 72], [84, 78], [80, 88], [56, 102], [36, 111], [22, 113], [28, 92]])), (x, y) => { const d = Math.hypot(x - 74, y - 86); return IN[clamp(Math.floor((d < 40 ? (40 - d) / 40 : 0) * 4.8 + (noise(x / 5, y / 5, 7) - 0.5) * 0.4), 0, 4)]; });
    for (const [x, y, l] of [[74, 92, 6], [66, 96.6, 9], [58, 101, 8], [49, 105.6, 13], [41, 109, 9], [33, 112, 17], [25, 113.6, 11]]) T(x, y, x - 4, y - l, 1.7, -1.2);
    P.form(h(S([[56, 39], [66, 28], [74, 24], [80, 23], [87, 19.6], [94, 22.6], [101, 24], [106, 30], [113, 35], [115, 43], [121, 50], [120, 60], [122, 70], [112, 78], [90, 56]])), { ramp: IN, puff: 0.3, lit: 0.12, rim: ['#a0f4d8', '#54a89c'], creases: [[[68, 30], [73, 40]], [[78, 26], [82, 38]], [[89, 23], [91, 38]], [[100, 27], [98, 42]], [[108, 35], [103, 48]], [[115, 47], [106, 57]], [[119, 60], [108, 66]]].map(c => [h(c), 0.8, 2]) });
    P.form(h(S([[108, 66], [102, 44], [84, 32], [64, 34], [46, 43], [30, 48], [15, 51], [7, 58], [8, 67], [18, 71], [36, 71], [56, 74], [74, 82], [90, 92], [104, 84]])), { ramp: B, puff: 0.8, cast: [3, 6, 0.65], bumps: [h([[68, 42]]).map(p => [...p, 20, 6, 5, -0.35])[0], h([[24, 56]]).map(p => [...p, 13, 5, 3, -0.2])[0], h([[88, 66]]).map(p => [...p, 13, 14, 5])[0]], creases: [[h([[14, 64], [32, 64], [52, 67], [74, 77]]), 0.9, 2.2], [h([[92, 52], [97, 62], [95, 74]]), 1.3, 3]] });
    for (const [x, y, l] of [[13, 70, 17], [19.6, 71, 9], [27, 71, 20], [35, 71.6, 10], [43, 72.6, 15], [51, 74, 9], [59, 76, 11], [67, 79.6, 7], [74, 83, 5]]) T(x, y, x + 2.4, y + l, 1.8, 1.2);
    P.fill(el(13, 56, 1.8, 1, -0.4), '#04070d'); P.fill(el(20, 53, 1.4, 0.9, -0.4), '#04070d');
    // blind, and bright
    { const [[x, y]] = h([[46, 53]]); P.fill(el(46, 53, 9, 7, -0.2), '#05080e'); P.glow(x, y, 24, '#5cf0d0', { a: 0.8, steps: 4 }); P.fill(el(46, 53, 6.8, 5.2, -0.2), '#5cf0d0'); P.fill(el(46, 52.8, 5.6, 4.2, -0.2), '#c8ffe8'); P.fill(el(45.6, 52.6, 3.8, 2.8, -0.2), '#ffffff'); P.line(h([[35, 52], [43, 45.6], [55, 48]]), [0.6, 2.2, 0.6], '#0a1320'); }
    lights(h([[62, 61], [74, 63], [86, 66]]), 3, 1.6, 2.1);
    P.shade(0.55, '#04070d', 60, 60);
  });

  // ---------------------------------------------------------------- CUP, GLUTTON: there is a furnace at the bottom of him, and it is never full
  scene('xGlutton', [13, 13, 102], P => {
    const HD = ['#070505', '#100a09', '#1d120e', '#321e16', '#553420', '#8e5c32', '#dca464'], IV = ['#7a4c2c', '#cca068', '#fff0c4', '#ffffff'];
    P.back(['#120808', '#28120c', '#4a2010', '#783612', '#ac5a18', '#e08c28', '#ffc458', '#fff0b0'], (x, y) => 0.98 - Math.hypot((x - 64) / 92, (y - 34) / 70) * 0.62 + (fbm(x / 26, y / 12, 91) - 0.5) * 0.24);
    P.light = { key: [0, -0.8, 0.55], amb: 0.02, pow: 0.66, rim: [0, -1], rc: ['#ffe098', '#e09030'], rw: 1.6 };
    // the head: there is not much of it that is not mouth
    P.form(S(sym([[64, 19], [78, 15], [96, 18], [111, 33], [122, 56], [130, 92], [134, 190]])), { ramp: HD, puff: 0.6, tex: grit(6, 0.1), bumps: [[83, 25, 13, 5, 6, 0.3], [45, 25, 13, 5, 6, -0.3]], creases: [[arc([[64, 27], [69, 25], [73, 20]]), 1, 2.4], [[[104, 36], [116, 58], [121, 84]], 1.3, 3], [[[24, 36], [12, 58], [7, 84]], 1.3, 3]] });
    // lips, puckered out
    P.form(S(sym([[64, 41], [88, 43], [109, 57], [119, 83], [112, 110], [92, 127], [64, 133]])), { ramp: HD, puff: 0.6, lit: 0.02, cast: [0, -3, 0.4], creases: Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2 + 0.1; return [[[64 + Math.cos(a) * 48, 87 + Math.sin(a) * 41], [64 + Math.cos(a) * 55, 87 + Math.sin(a) * 47]], 0.8, 2]; }) });
    // down the throat: ribs, and the fire under them
    P.fill(E(64, 87, 47, 40.6), (x, y) => { const d = Math.hypot((x - 64) / 47, (y - 90) / 43), n = noise(x / 6, y / 6, 3) * 0.05, k = d + n, rib = (k * 6.4) % 1 < 0.32 ? 1 : 0, c = ['#fffbe0', '#ffe080', '#ffb03c', '#f07820', '#b84418', '#742010', '#3c100c', '#1c0808']; return c[Math.floor(clamp(k * 1.06 + rib * 0.1, 0, 0.99) * 8)]; });
    const row = (n, rx, ry, len, w, o, off = 0) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2 - Math.PI / 2, k = len(a, i), c = Math.cos(a), s = Math.sin(a), x = 64 + c * rx, y = 87 + s * ry; tooth(P, x, y, w * (0.86 + hash(i, n, 6) * 0.3), x - c * k + (hash(i, n, 7) - 0.5) * 3, y - s * k * 0.94, o); } };
    row(16, 37, 31, (a, i) => 6 + hash(i, 2, 5) * 4, 2.6, { ramp: ['#4a1a0e', '#8a3c18', '#cc7830', '#ffc070'], edge: '#1c0808' }, 0.5);
    // the next one, going down
    { const a = 0.3, cx = 65, cy = 82, o = (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)], bx = (w, h) => G([o(-w, -h), o(w, -h), o(w, h), o(-w, h)]);
      P.glow(cx, cy + 6, 40, '#ffe080', { a: 0.6, steps: 4 }); const cd = P.form(bx(14.5, 20.5), { ramp: ['#8a6448', '#d8bc90', '#fff4d4', '#fffdf0'], puff: 0.06, amb: 0.5, edge: '#1a0a08', rim: ['#ffffff'], rw: 1 }); P.fill(bx(12, 18), '#120a0c', { clip: cd }); P.fill(bx(10.6, 16.6), '#8c2416', { clip: cd });
      const D = k => turn(S([[cx, cy - 11 * k, 1], [cx + 8 * k, cy], [cx, cy + 11 * k, 1], [cx - 8 * k, cy]]), a, cx, cy); P.fill(D(1.12), '#2a0a0a'); P.fill(D(0.86), '#ffe8b0'); }
    P.form(S([[42, 130], [44, 114], [50, 104], [60, 98], [70, 99], [80, 105], [84, 114], [86, 130]]), { ramp: ['#2c0808', '#641610', '#a83420', '#e4683c', '#ffb478'], cast: [0, -2, 0.4], rim: ['#ffe0a0', '#ffa04c'], creases: [[[[65, 102], [64, 128]], 1.4, 3]] });
    // gums, and the teeth all the way round
    P.form(S(sym([[64, 45], [87, 47], [107, 60], [115.6, 85], [108, 108], [90, 123], [64, 128]])), { ramp: ['#1a0606', '#40100c', '#782414', '#b8481c', '#f08838'], cut: E(64, 87, 43.6, 37), puff: 0.8, rim: false });
    row(17, 44.6, 38, (a, i) => 12 + hash(i, 3, 5) * 6 + (Math.sin(a) < -0.6 ? 4 : 0), 4.4, { ramp: IV, edge: '#2c0e08', cast: [0, 2, 0.5] });
    // eyes: small, close, and only for that
    for (const [x, d] of [[81, 1], [47, -1]]) { P.fill(S([[x - d * 10, 36], [x - d * 5, 28], [x + d * 5, 26], [x + d * 11, 30], [x + d * 5, 36.6], [x - d * 4, 38]]), '#050303'); gaze(P, x, 32.4, 5.8, d * -0.2, ['#ff8a20', '#ffd040', '#fffbe0'], d); }
    P.shade(0.5, '#0a0504', 64, 72);
  });

  // ---------------------------------------------------------------- STONE, HOARD KEEPER: it does not sleep, it counts
  scene('xHoard', [16, 28, 96], P => {
    const IR = ['#07070a', '#101116', '#1c1e24', '#2c2f34', '#464846', '#7c7664', '#d0be8c'], SK = ['#080606', '#150f0c', '#291c14', '#46301c', '#745022', '#b88230', '#ffd468'], GD = ['#4a2408', '#8c5012', '#cc8a20', '#f4c044', '#ffe898', '#fffbe0'], CW = ['#241810', '#5c4630', '#a88858', '#ecd098', '#fffbe0'];
    P.back(['#060507', '#120d0a', '#261a10', '#463014', '#704e1a', '#a07424', '#d4a040', '#fbd878'], (x, y) => { const d = Math.hypot((x - 64) / 82, (y - 34) / 66); return 0.86 - d * 0.56 + (fbm(x / 24, y / 16, 101) - 0.5) * 0.24; });
    // the shell: plates round its front edge, and a spike on every one
    P.light = { key: [0, -0.75, 0.6], amb: 0.03, pow: 0.62, rim: [0, -1], rc: ['#f0dca0', '#7c7664'], rw: 1.2 };
    const at = (a, r) => [64 + Math.cos(a) * 66 * r, 88 + Math.sin(a) * 68 * r];
    P.form(S(sym([[64, 14], [90, 19], [114, 36], [130, 66], [136, 100], [136, 190]])), { ramp: IR, puff: 0.4 });
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, w = 0.168; P.form(S([[...at(a - 0.12, 0.98), 1], at(a - 0.05, 1.1), [...at(a, 1.27), 1], at(a + 0.05, 1.1), [...at(a + 0.12, 0.98), 1]]), { ramp: ['#141014', '#383230', '#7c7060', '#c8b88c', '#fff0c0'], rim: false }); P.form(G([at(a - w, 1.04), at(a - w * 0.4, 1.09), at(a + w * 0.4, 1.09), at(a + w, 1.04), at(a + w * 0.92, 0.76), at(a - w * 0.92, 0.76)]), { ramp: IR, puff: 0.7, cast: [0, 3, 0.5], creases: [[[at(a - w * 0.6, 0.95), at(a + w * 0.6, 0.95)], 0.8, 1.8], [[at(a - w * 0.6, 0.86), at(a + w * 0.6, 0.86)], 0.8, 1.8]] }); }
    P.fill(S([at(-3.3, 0.78), at(-2.9, 0.78), at(-2.4, 0.78), at(-1.9, 0.78), at(-1.57, 0.78), at(-1.24, 0.78), at(-0.74, 0.78), at(-0.24, 0.78), at(0.16, 0.78), [112, 120], [16, 120]]), '#060405');
    // the head, out from under the edge of it, with the gold shining up into its face
    P.glow(64, 116, 74, '#ffb030', { a: 0.36, steps: 6 });
    P.light = { key: [0, 0.86, 0.5], amb: 0.03, pow: 0.82, rim: [0, 1], rc: ['#fff0a8', '#e8a030'], rw: 1.2 };
    P.form(S(sym([[64, 58], [84, 60], [94, 74], [94, 100], [84, 120], [64, 124]])), { ramp: SK, lit: -0.1, creases: [[arc([[64, 98], [84, 95], [96, 84]]), 1.4, 3], [arc([[64, 105], [82, 103], [95, 94]]), 1.4, 3]], rim: false });
    P.form(S(sym([[64, 74], [80, 72], [90, 72], [87, 85], [77, 94], [64, 98]])), { ramp: SK, cast: [0, 3, 0.5] });
    const hd = P.form(S(sym([[64, 44], [78, 45], [92, 52], [98, 63], [93, 74], [82, 81], [72, 86], [64, 97, 1]])), { ramp: SK, puff: 0.7, cast: [0, 4, 0.6], tex: (x, y) => (P.tiny ? 0 : scales(6, 0.13)(x, y) * clamp((Math.abs(x - 64) - 8) / 10 + (54 - y) / 10)), bumps: [[80, 55, 11, 5, 5, 0.35], [48, 55, 11, 5, 5, -0.35], [64, 74, 9, 9, 4]], creases: [[[[66, 89], [73, 80], [84, 76], [94, 68]], 0.9, 2.8], [[[62, 89], [55, 80], [44, 76], [34, 68]], 0.9, 2.8], [[[64, 46], [64, 58]], 1, 2]] });
    two(f => { P.fill(f(E(67.6, 72, 1.5, 1, 0.5)), '#070506'); P.fill(f(S([[71, 64], [77, 57], [93, 53, 1], [92, 63], [82, 67.6], [74, 68]])), '#060404', { clip: hd }); P.form(f(S([[69, 60, 1], [77, 51], [90, 47.6], [102, 49, 1], [93, 55.4], [80, 57.4]])), { ramp: SK, lit: 0.02, cast: [0, 1.5, 0.5] }); });
    gaze(P, 82, 61.6, 6, -0.24, ['#ff9a20', '#ffd850', '#fffde0'], 1); gaze(P, 46, 61.6, 6, 0.24, ['#ff9a20', '#ffd850', '#fffde0'], -1);
    // the heap: coins, the far ones first
    P.glow(64, 118, 60, '#ffb830', { a: 0.6, steps: 6 }); P.fill(S(sym([[64, 95], [86, 99], [110, 108], [134, 116], [134, 190], [64, 190]])), '#5a3008');
    P.light = { key: [-0.25, -0.75, 0.6], amb: 0.2, pow: 0.72, rim: [0, -1], rc: ['#fffbe0', '#ffd868'], rw: 0.8 };
    const n = P.tiny ? 5 : 8; for (let r = 0; r < n; r++) for (let i = 0; i < 18 - r; i++) { const R = 5 + r * 0.6 + (P.tiny ? 1.6 : 0), x = -4 + (i + hash(i, r, 5) * 0.7 + (r & 1) * 0.5) * (136 / (17 - r)), top = 97 + Math.pow(Math.abs(x - 64) / 64, 1.5) * 17, y = top + r * (P.tiny ? 8 : 5.4) + (hash(i, r, 6) - 0.5) * 4, up = hash(i, r, 7), t = (hash(i, r, 8) - 0.5) * 0.9, ry = up > 0.82 ? R * 0.85 : R * 0.48; P.fill(E(x, y + 1.8, R, ry, t), '#6a3a0c'); P.form(E(x, y, R, ry, t), { ramp: GD, puff: 0.25, lit: (hash(i, r, 9) - 0.6) * 0.34 - r * 0.02, edge: '#5a3008', cast: [0, 1.4, 0.4], castc: '#3a1c06' }); if (!P.tiny) P.form(E(x, y, R * 0.62, ry * 0.62, t), { ramp: GD, puff: 0.2, lit: -0.16, rim: false, edge: '#b0741a' }); }
    // its hands round it
    P.light = { key: [0, -0.3, 0.9], amb: 0.02, pow: 0.62, rim: [0, 1], rc: ['#fff0a8', '#e8a030'], rw: 1 };
    two((f, m, d) => { const FG = [[[8, 104], [14, 113], [14, 128]], [[14, 99], [27, 107], [29, 122]], [[17, 92], [37, 99], [42, 114]], [[18, 85], [44, 88], [53, 103]]];
      P.form(f(L([[-16, 72], [4, 80], [20, 94]], [18, 15, 12])), { ramp: SK, cast: [d * 3, 4, 0.6], tex: P.tiny ? null : scales(7, 0.14), rim: ['#7c7664'] });
      for (const a of FG) { P.form(f(TB([a[0], [(a[0][0] + a[1][0]) / 2 + 1, (a[0][1] + a[1][1]) / 2 - 2], a[1]], [5.6, 6.6, 5])), { ramp: SK, cast: [d, 3, 0.6], rim: false, lit: 0.08, key: [0, -0.5, 0.8], pow: 0.72 }); const x = a[1][0], y = a[1][1], [tx, ty] = a[2]; P.form(f(S([[x - 3.6, y + 2.6, 1], [x - 1, y - 4], [x + 4, y - 2, 1], [(x + tx) / 2 + 4.4, (y + ty) / 2 - 1], [tx, ty, 1], [(x + tx) / 2 - 2, (y + ty) / 2 + 1]])), { ramp: CW, cast: [d, 3, 0.6], rim: false, key: [0.2 * d, -0.4, 0.8], amb: 0.2, pow: 0.8 }); } });
    P.shade(0.55, '#050406', 64, 74);
  });

  // ---------------------------------------------------------------- BLADE, SCALED LANCER: you see the point first
  scene('xLancer', [7, 16, 94], P => {
    const BZ = ['#0e0706', '#24100a', '#4a2010', '#7c3c18', '#b4662a', '#e8a458', '#ffe4ac'], RD = ['#260608', '#5c100c', '#9c2210', '#dc4a18', '#ff8a34', '#ffdc90'], IR = ['#0a0708', '#1a1012', '#30201e', '#54382c', '#8c6240', '#d8a868'];
    const g = q => turn(q, 0.05, 64, 60).map(p => [p[0] + 9, p[1], ...p.slice(2)]);
    P.back(['#1a0608', '#380a0c', '#641410', '#962414', '#c8421a', '#f0742a', '#ffb050', '#ffe8a8'], (x, y) => { const d = Math.hypot((x - 70) / 74, (y - 42) / 62); return 0.92 - d * 0.6 + (fbm(x / 40, y / 9, 111) - 0.5) * 0.28; });
    P.light = { key: [-0.55, -0.3, 0.72], amb: 0.03, pow: 0.76, rim: [0.2, -1], rc: ['#ffe8b0', '#ff9a40'], rw: 1.5 };
    // the crest: long blades of it, streaming back
    for (const [a, w] of [[[[88, 40], [110, 38], [130, 48], [142, 66]], 6], [[[84, 32], [108, 24], [130, 30], [146, 46]], 6.6], [[[80, 26], [104, 12], [128, 12], [148, 24]], 7], [[[76, 24], [96, 4], [118, -4], [142, -2]], 7], [[[74, 22], [84, 2], [100, -12], [120, -20]], 6.6]]) P.form(L(a, [w * 0.7, w, w * 0.8, 0.3]), { ramp: RD, cast: [0, 3, 0.5], creases: [[a, 0.7, 2.2]], rim: ['#ffdc90', '#ff8a34'] });
    // shoulders in scale
    P.form(S([[40, 100], [74, 92], [104, 92], [130, 104], [144, 130], [144, 190], [-10, 190], [-6, 140], [14, 112]]), { ramp: BZ, tex: scales(9, 0.14), lit: -0.16, puff: 0.7 });
    // the helm
    two(f => { for (const [a, w] of [[[[84, 78], [100, 80], [112, 92]], 5], [[[88, 64], [106, 58], [122, 62]], 5.4], [[[88, 48], [106, 34], [120, 14]], 6]]) P.form(g(f(L(a, [w, w * 0.8, 0.4]))), { ramp: BZ, cast: [0, 3, 0.5], creases: [[g(f(a)), 0.7, 1.6]] }); });
    const hm = P.form(g(S(sym([[64, 14], [80, 18], [92, 32], [96, 52], [92, 70], [82, 88], [64, 104, 1]]))), { ramp: BZ, puff: 0.65, cast: [0, 6, 0.6], tex: (x, y) => scales(7.4, 0.2)(x, y) });
    // brow, slit, and the plate over the mouth
    P.fill(g(S(sym([[64, 56], [78, 53], [95, 47, 1], [92, 62], [78, 68], [64, 67]]))), '#070405', { clip: hm });
    P.form(g(S(sym([[64, 67, 1], [74, 66], [90, 61, 1], [88, 74], [79, 89], [64, 106, 1]]))), { ramp: BZ, puff: 0.55, cast: [0, 2, 0.4], creases: [[g([[64, 67], [64, 104]]), 1, -3], [g([[76, 72], [80, 82]]), 0.8, 2.6], [g([[71, 76], [74, 90]]), 0.8, 2.6], [g([[52, 72], [48, 82]]), 0.8, 2.6], [g([[57, 76], [54, 90]]), 0.8, 2.6]] });
    P.form(g(S(sym([[64, 6, 1], [70, 18], [72, 38], [80, 44], [97, 38, 1], [94, 49], [78, 54], [69, 55], [64, 68, 1]]))), { ramp: BZ, lit: 0.06, cast: [0, 2, 0.6], creases: [[g([[64, 10], [64, 62]]), 0.9, -2.6]] });
    gaze(P, ...g([[79, 60]])[0], 7.4, -0.2, ['#ff5a1c', '#ffa838', '#fffbe0'], 1); gaze(P, ...g([[49, 60]])[0], 7.4, 0.3, ['#ff5a1c', '#ffa838', '#fffbe0'], -1);
    // his hand, far back; and the lance, all of it coming here
    const T = [5, 111], an = Math.atan2(-29, 82), v = (u, w) => [T[0] + Math.cos(an) * u - Math.sin(an) * w, T[1] + Math.sin(an) * u + Math.cos(an) * w];
    P.form(L([[144, 124], [130, 102], [114, 80]], [15, 13, 10]), { ramp: BZ, tex: scales(6, 0.16), cast: [-2, 3, 0.5], lit: -0.06 }); P.form(L([v(136, 0), v(70, 0)], [2.6, 6]), { ramp: IR, cast: [0, 4, 0.6], rim: false });
    P.form(TB([v(104, 7), v(114, 9), v(124, 7)], [4, 5, 4]), { ramp: IR, cast: [0, 2, 0.5], rim: false }); for (let i = 0; i < 4; i++) P.form(TB([v(105 + i * 5.4, 6), v(104.6 + i * 5.4, 0), v(105 + i * 5.4, -6)], [2.8, 3.1, 2.6]), { ramp: IR, lit: 0.08, cast: [1, 1, 0.5], rim: false });
    P.glow(28, 100, 60, '#ff8a28', { a: 0.55, steps: 6 });
    const edge = [v(0, 0), v(12, -12), v(28, -21), v(45, -25), v(50, -14), v(62, -9), v(80, -7), v(80, 7), v(62, 9), v(50, 15), v(45, 26), v(28, 22), v(12, 12)]; for (const i of [0, 3, 6, 7, 10]) edge[i][2] = 1;
    const HT2 = ['#ffffff', '#fffbe0', '#ffeeb0', '#ffcc60', '#ff9a34', '#d85a1c', '#8c2c12', '#4c140c'].map(C.rgb), heat = k => (x, y) => { const u = (x - T[0]) * Math.cos(an) + (y - T[1]) * Math.sin(an), w = Math.abs(-(x - T[0]) * Math.sin(an) + (y - T[1]) * Math.cos(an)), t = clamp((u - w * (k < 0.1 ? 0 : 0.7)) / 84 + k, 0, 0.999) * 7, i = Math.floor(t), e = clamp((t - i - 0.35) / 0.65); return C.mix(HT2[i], HT2[Math.min(7, i + 1)], e * e * (3 - 2 * e)); };
    const bl = P.form(S(edge), { ramp: ['#8c2c12', '#ff9a34', '#fffbe0'], puff: 0.3, cast: [3, 8, 0.6], rim: false }); P.fill(S(edge), heat(0.02), { clip: bl });
    P.fill(S([v(3, 0), v(14, -9), v(28, -17), v(41, -20.4), v(46, -11), v(60, -6), v(80, -4), v(80, -1), v(34, -2)]), heat(0.12), { clip: bl }); P.fill(S([v(3, 0), v(34, -2), v(80, -1), v(80, 4), v(60, 6), v(46, 11.6), v(41, 21), v(28, 18), v(14, 9)]), heat(0.32), { clip: bl }); P.line([v(0, 0), v(34, -2), v(80, -1)], [0.8, 1.6, 0.8], '#ffffff', { clip: bl });
    P.form(L([v(80, -9), v(82, 0), v(80, 9)], [3.2, 3.8, 3.2]), { ramp: IR, cast: [2, 1, 0.5], rim: false }); P.glow(...T, 40, '#ffb048', { a: 0.75, steps: 5 });
    P.shade(0.5, '#140406', 60, 66);
  });

  // ---------------------------------------------------------------- LEAF, ONE WHO FELL: he has been down there a long time, and he has your face, or theirs
  scene('xFell', [20, 16, 84], P => {
    const night = '#16305a', far = (R, k) => R.map(c => C.mix(C.rgb(c), C.rgb(night), k));
    const IC = ['#12284a', '#28507e', '#4c84b0', '#80b8d6', '#b8e0ee', '#e8faff', '#ffffff'], HR = ['#1e3a5e', '#44749e', '#80b4d2', '#bcdff0', '#eefaff', '#ffffff'], RD = ['#24060e', '#5a0e16', '#9c1c1e', '#da3c2a', '#ff7a4c', '#ffc890'], CL = ['#050a16', '#0a1428', '#142444', '#223c64', '#3c6490'];
    P.back(['#040814', '#081226', '#0f2042', '#1a3862', '#2e6090', '#5c9cc4', '#a4d8ec', '#f0fdff'], (x, y) => { const d = Math.hypot((x - 50) / 66, (y - 40) / 62); return 0.9 - d * 0.62 + (fbm(x / 22, y / 18, 121) - 0.5) * 0.2; });
    P.light = { key: [-0.45, -0.6, 0.66], amb: 0.12, pow: 0.78, rim: [-0.3, -1], rc: ['#ffffff', '#a4e0f4'], rw: 1.2 };
    // the head, made to be drawn twice. k: how far gone it is
    const head = (T, k) => { const I = far(IC, k), H = far(HR, k), rc = far(['#ffffff', '#a4e0f4'], k), dk = far(['#0a1830'], k)[0], bp = (x, y, ...r) => [...T([[x, y]])[0], ...r], cs = k ? null : [0, 4, 0.55];
      const cr = Ls => Ls.map(([l, w = 0.8, d = 2.4]) => [T(l), w, d]);
      // hair at the back, blown the way the scarf is
      P.form(T(S([[40, 24], [30, 44], [32, 62], [22, 84, 1], [38, 78], [38, 96, 1], [50, 84], [80, 84], [88, 98, 1], [94, 80], [110, 88, 1], [102, 68], [120, 66, 1], [103, 50], [98, 28], [70, 14]])), { ramp: H.slice(0, 4), lit: -0.2, rim: rc.slice(1), creases: cr([[[[34, 50], [36, 64], [28, 78]]], [[[96, 46], [98, 62], [106, 80]]], [[[92, 60], [92, 74], [90, 90]]]]) });
      P.form(T(S(sym([[64, 76], [75, 78], [76, 100], [64, 104]]))), { ramp: I, lit: -0.3, rim: false });
      const fc = P.form(T(S(sym([[64, 24], [79, 30], [85, 44], [84, 60], [79.4, 73], [71.6, 84], [64, 87.6]]))), { ramp: I, puff: 0.5, cast: k ? null : [0, 5, 0.6], castc: '#0a1830', rim: false, bumps: [bp(74, 49, 8, 2.6, 2.6), bp(54, 49, 8, 2.6, 2.6), bp(64, 83, 6, 3, 2.4)] });
      P.fill(T(S([[85, 58], [77, 68], [73.4, 78], [69, 85], [80, 76], [86, 66]])), I[2], { clip: fc, a: 0.7 }); P.fill(T(S([[43, 60], [50, 70], [54, 79], [58, 85], [47, 76], [42, 66]])), I[2], { clip: fc, a: 0.45 });
      // the brow, the sockets, the nose, the mouth
      for (const m of [0, 1]) { const f = q => T(m ? mir(q) : q); P.fill(f(S([[67, 55], [73, 51.6], [83, 50.6], [82.6, 58], [75, 61], [68.4, 60]])), I[1], { clip: fc, a: 0.75 });
        P.fill(f(S([[67.8, 58.6, 1], [73, 55], [82.4, 53.6, 1], [78, 59], [72, 60.2]])), dk, { clip: fc }); const e = f([[75, 57]])[0]; if (!k) P.glow(e[0], e[1], 13, '#5cc8ff', { a: 0.8, steps: 4 }); P.fill(f(S([[69.8, 58.4, 1], [74, 55.4], [80, 55, 1], [76.6, 58.4], [73, 59.2]])), far(['#9ce8ff'], k)[0], { clip: fc }); P.fill(E(e[0], e[1], 2.2, 1.6), far(['#ffffff'], k)[0], { clip: fc });
        P.line(f([[67, 58.4], [73, 54.4], [83.4, 53]]), [1, 1.9, 0.7], dk); P.line(f([[66, 54.6], [73, 50], [84.6, 46.4]]), [2.6, 2.6, 0.6], H[1]); }
      P.fill(T(S([[64.6, 54], [66.4, 62], [68.6, 67], [66, 69.4], [63.4, 69.6], [65, 64]])), I[2], { clip: fc, a: 0.85 }); P.fill(T(S([[60.4, 68.6], [64, 70.6], [67.8, 68.4], [66, 70.8], [62, 70.8]])), I[1], { clip: fc }); P.line(T([[62, 56], [62, 63], [61, 67]]), [0.4, 0.9, 0.4], I[5], { clip: fc, a: 0.8 });
      P.line(T([[56.6, 76], [61, 76.4], [64, 77], [67, 76.4], [71.4, 76]]), [0.7, 1.4, 0.7], dk, { clip: fc }); P.line(T([[60.4, 80.2], [64, 80.8], [67.6, 80.2]]), [0.4, 1.2, 0.4], I[2], { clip: fc });
      // the ice in him, split
      if (!k) cracks(P, [T([[85, 62], [79, 65], [80, 70], [75, 74], [76, 81]]), T([[80, 70], [84, 73]]), T([[44, 62], [50, 66], [48, 71], [54, 75]])], fc, 0.7, ['#1c5c9c', '#58b4f0', '#c4f0ff', '#ffffff']);
      // hair, stiff with frost: one cut shape, its points over his brow
      P.form(T(S([[36, 80, 1], [30, 60], [31, 40], [22, 34, 1], [34, 25], [30, 12, 1], [44, 13], [46, 0, 1], [58, 6], [74, 1], [92, -2, 1], [88, 8], [108, 12, 1], [98, 22], [116, 34, 1], [100, 38], [98, 54], [104, 74, 1], [91, 62], [88, 46], [86, 61, 1], [81, 47], [79, 36], [75, 47], [68.4, 57.6, 1], [69, 44], [67, 32], [61, 42], [54, 52.6, 1], [55, 40], [52, 33], [46, 43], [43.6, 55, 1], [42, 64]])), { ramp: H, puff: 0.6, cast: cs, castc: '#12284a', rim: rc,
        creases: cr([[[[58, 9], [42, 22], [37, 42], [36, 68]], 1], [[[64, 14], [56, 24], [53, 33]], 1.1, 3], [[[62, 18], [60, 30], [56, 46]], 0.6, 1.6], [[[70, 11], [70, 22], [67, 32]], 1.1, 3], [[[74, 16], [76, 30], [72, 48]], 0.6, 1.6], [[[76, 9], [82, 22], [80, 37]], 1.1, 3], [[[82, 10], [94, 24], [96, 44], [100, 64]], 1], [[[86, 6], [98, 14], [108, 28]], 0.8], [[[52, 6], [42, 14], [30, 30]], 0.8]]) }); };
    head(q => turn(q, 0.07, 64, 60, 0.92).map(p => [p[0] + 33, p[1] - 2, ...p.slice(2)]), 0.6);
    // his sword, still on his back
    P.form(L([[12, 66], [36, 108]], [2.8, 3.2]), { ramp: CL.concat('#80b8d6') }); P.form(TB([[18, 104], [44, 90]], [2.8, 2.8]), { ramp: HR.slice(0, 5), cast: [0, 3, 0.5] }); P.form(E(11, 64, 4.4, 4.4), { ramp: HR.slice(0, 5) });
    P.form(S(sym([[64, 92], [88, 98], [110, 108], [126, 134], [132, 190]])), { ramp: CL, creases: [[[[92, 104], [100, 134], [100, 184]], 3, 5], [[[36, 104], [28, 134], [28, 184]], 3, 5]] });
    head(q => q, 0);
    // the scarf: the one thing the cold did not get
    const red = (p, cr, l = 0) => P.form(p, { ramp: RD, puff: 0.55, lit: l, cast: [0, 4, 0.6], rim: ['#ffc890', '#ff7a4c'], creases: cr.map(c => [c, 1.1, 3]) });
    red(S([[78, 100], [96, 98], [110, 104], [124, 98], [142, 102, 1], [130, 106], [143, 114, 1], [126, 114], [130, 124, 1], [110, 118], [92, 116]]), [[[84, 107], [108, 111], [132, 110]]], -0.1);
    red(S([[80, 96], [96, 86], [110, 86], [122, 74], [138, 70, 1], [130, 79], [144, 82, 1], [130, 89], [136, 97, 1], [118, 99], [100, 104], [86, 108]]), [[[86, 101], [106, 94], [130, 82]], [[92, 104], [112, 98], [124, 94]]]);
    red(S([[36, 100], [50, 106], [66, 107], [84, 102], [95, 98], [95, 110], [84, 120], [64, 124], [44, 120], [34, 110]]), [[[38, 106], [58, 113], [80, 110], [94, 103]], [[46, 118], [64, 119], [84, 114]]], -0.04);
    red(S([[37, 88], [46, 84], [54, 91], [66, 95], [78, 89], [87, 84], [93, 90], [95, 100], [82, 107], [64, 110], [46, 107], [34, 100]]), [[[39, 93], [56, 101], [74, 100], [92, 92]], [[42, 101], [60, 106], [78, 104]]]);
    P.shade(0.5, '#030612', 62, 58);
  });

  // ---------------------------------------------------------------- CUP, ASH PILGRIM: three lamps to go, and then he can put it down
  scene('xPilgrim', [15, 9, 98], P => {
    const AS = ['#090707', '#141010', '#241d1b', '#3a302a', '#5e4e42', '#94806a', '#d8c4a4'], HT = ['#0c0807', '#1c130e', '#342318', '#573c24', '#886238', '#c49858', '#f8d898'], WD = ['#0a0707', '#18100d', '#2c1c14', '#48301e', '#74502e', '#b08048'];
    P.back(['#100a09', '#201412', '#38241c', '#5a3a28', '#865a38', '#bc864c', '#ecbc78', '#fff0c4'], (x, y) => { const d = Math.hypot((x - 64) / 82, (y - 36) / 60); return 0.98 - d * 0.62 + (fbm(x / 34, y / 10, 131) - 0.5) * 0.24; });
    P.light = { key: [0, -0.7, 0.62], amb: 0.03, pow: 0.7, rim: [0, -1], rc: ['#fff0c4', '#d89c58'], rw: 1.5 };
    // the shoulders of him, wound round and round
    const bd = P.form(S(sym([[64, 74], [90, 78], [116, 88], [136, 108], [146, 140], [146, 190]])), { ramp: AS, puff: 0.7, creases: [[[[74, 82], [100, 92], [130, 116]], 1.2, 3.4], [[[54, 82], [28, 92], [-2, 116]], 1.2, 3.4], [arc([[64, 122], [90, 118], [120, 126]]), 1.2, 3.4], [arc([[64, 134], [90, 130], [120, 138]]), 1.2, 3.4]] });
    // the head in its cloths
    const hd = P.form(S(sym([[64, 40], [82, 44], [88, 58], [87, 72], [81, 86], [72, 96], [64, 99]])), { ramp: AS, puff: 0.7, lit: 0.1, cast: [0, 5, 0.6], rim: false, creases: [[[[41, 82], [60, 88], [87, 78]], 0.9, 3.2], [[[44, 90], [64, 95], [85, 86]], 0.9, 3], [[[46, 76], [60, 82], [76, 80]], 0.8, 2.6]] });
    // the hat, woven, wide as he is
    const wv = (x, y) => { const dx = (x - 64) * 0.62, dy = y - 4, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy), i = Math.floor(r / 3.4), u = a * 9 + (i & 1) * 0.5, q = u - Math.floor(u), v = r / 3.4 - i; return P.tiny ? (i % 4 === 3 ? -0.12 : 0) : (q < 0.1 || v < 0.16 ? -0.16 : q > 0.3 && q < 0.7 ? 0.08 : 0) + (i % 5 === 4 ? -0.1 : 0); };
    P.form(S(sym([[64, 15], [72, 18], [88, 32], [108, 46], [127, 54], [131, 59], [120, 61], [96, 62], [64, 63]])), { ramp: HT, puff: 0.5, cast: [0, 4, 0.7], tex: wv, creases: [[arc([[64, 58], [96, 57], [124, 55]]), 1, 2.6]] });
    P.form(S(sym([[64, 11], [70, 14], [75, 21], [64, 24]])), { ramp: HT, cast: [0, 2, 0.5] });
    P.fill(S(sym([[64, 63], [90, 62], [89, 71], [79, 77], [64, 78.6]])), '#050303', { clip: hd }); P.fill(S(sym([[64, 60], [90, 60], [89, 75], [80, 81], [64, 83]])), '#050303', { clip: hd, a: 0.5 });
    gaze(P, 73, 70, 5.8, -0.16, ['#ff5a1c', '#ffa838', '#fffbe0'], 1); gaze(P, 55, 70, 5.8, 0.16, ['#ff5a1c', '#ffa838', '#fffbe0'], -1);
    // the yoke, and what is burning through it
    const yk = P.form(S(sym([[64, 97], [92, 98], [120, 102], [140, 107], [140, 123], [118, 119], [92, 115], [64, 114]])), { ramp: WD, puff: 0.7, cast: [0, 6, 0.65], tex: (x, y) => (noise(x / 14, y / 1.6, 8) - 0.5) * 0.16 });
    cracks(P, [[[-6, 113], [6, 109], [13, 114], [26, 107], [34, 111]], [[13, 114], [17, 121]], [[134, 113], [122, 110], [113, 114], [102, 107], [94, 111]], [[113, 114], [110, 120]], [[46, 101], [54, 107], [64, 105], [72, 110], [82, 105]], [[54, 107], [52, 113]]], yk, 1.3);
    two(f => { for (const x of [86, 90.6]) P.form(f(S([[x - 2.2, 95.4, 1], [x + 2.2, 95.8, 1], [x + 3, 106], [x + 2, 118, 1], [x - 2.4, 117.6, 1], [x - 1.4, 106]])), { ramp: AS, puff: 0.6, cast: [0, 2, 0.5], rim: false, lit: 0.1 }); });
    // the three flames
    for (const [x, y, k] of [[17, 103, 1.1], [111, 103, 1.1], [64, 99, 0.62]]) { P.glow(x, y - 9 * k, 34 * k, '#ff9a30', { a: 0.6, steps: 5 }); const F = (s, dy) => S([[x - 6 * s, y - 3 - dy], [x - 5 * s, y - 9 * s - dy], [x - 1.5 * s, y - 14 * s], [x - 0.5 * s, y - 22 * s, 1], [x + 4 * s, y - 14 * s], [x + 6 * s, y - 8 * s - dy], [x + 5 * s, y - 2 - dy], [x, y - dy]]); P.fill(F(k, 0), '#f0701c'); P.fill(F(k * 0.72, 0.6), '#ffc048'); P.fill(F(k * 0.42, 1), '#fffbe0'); P.form(S([[x - 8 * k, y - 3], [x, y - 1.4], [x + 8 * k, y - 3], [x + 5 * k, y + 3], [x, y + 4], [x - 5 * k, y + 3]]), { ramp: WD, cast: [0, 2, 0.5], rim: ['#ffc048'] }); }
    P.shade(0.52, '#0a0605', 64, 62);
  });

  // ---------------------------------------------------------------- STONE, ROPED MAN: whatever is on the other end is coming up
  scene('xRoped', [18, 18, 92], P => {
    const SK = ['#1c0f12', '#47262a', '#80483c', '#b87a58', '#e4b088', '#fbe0b8'], JK = ['#080b12', '#111824', '#1e2a3a', '#304254', '#506a7c', '#88a4ac', '#d4e4dc'], GL = ['#120b0a', '#2a1a14', '#4e3222', '#80583a', '#b88a5a', '#ecc48c'], RP = ['#2c1c10', '#6a4a28', '#a88048', '#dcb878', '#fcecbc'], RD = ['#24080c', '#5c1216', '#9c2420', '#d84a30', '#ff8a5c'], FR = ['#241a18', '#54423a', '#8c786a', '#c4b4a0', '#f4ecd8'];
    const rk = C.T.rock(15, 7, 0.24);
    P.back(['#0a0e16', '#141c28', '#233042', '#3a4e62', '#5e7a8c', '#94b0b8', '#cfe2dc', '#fafff4'], (x, y) => { const e = Math.floor((y + 40) / 11), u = (y + 40) / 11 - e, q = i => hash(i, x > 64 ? 3 : 4, 9) * 15, c = Math.abs(x - 64) - 36 - q(e) * (1 - u) - q(e + 1) * u; if (c > 0) return 0.4 - y / 420 + rk(x, y * 0.7) - c / 160; const d = Math.hypot((x - 64) / 60, (y - 36) / 66); return 0.97 - d * 0.42 + (fbm(x / 24, y / 10, 141) - 0.5) * 0.16; });
    P.light = { key: [-0.4, -0.7, 0.6], amb: 0.05, pow: 0.8, rim: [0.1, -1], rc: ['#fafff4', '#a4c0c4'], rw: 1.4 };
    P.form(S([[64, 78], [92, 82], [116, 94], [134, 122], [140, 190], [-12, 190], [-6, 122], [12, 94], [36, 82]]), { ramp: JK, creases: [[[[96, 96], [98, 130], [92, 184]], 2.4, 5], [[[32, 96], [30, 130], [36, 184]], 2.4, 5]] });
    // the hood, fur at its edge
    const hd = P.form(S(sym([[64, 14], [82, 17], [96, 32], [99, 54], [94, 76], [82, 90], [64, 94]])), { ramp: JK, cast: [0, 5, 0.6] }); const fr = P.form(S(sym([[64, 20], [80, 23], [91, 36], [93, 56], [87, 76], [76, 88], [64, 90]])), { ramp: FR, lit: -0.05 }); P.fur(fr, { ramp: FR, flow: (x, y) => Math.atan2(y - 54, x - 64), len: 9, wide: 2.2, every: 2.8, rag: 1, tone: 0.2, tip: 0.2, clump: 0.5, order: (x, y) => Math.hypot(x - 64, y - 54) });
    P.fill(S(sym([[64, 26], [77, 29], [85, 40], [86, 56], [81, 74], [64, 88]])), '#120a0c');
    // a face the wind has been at
    const fc = P.form(S(sym([[64, 28], [77, 31], [83, 42], [83, 56], [80, 69], [73, 82], [64, 86]])), { ramp: SK, puff: 0.55, cast: [0, 3, 0.4], rim: false, bumps: [[74, 48, 9, 3, 4, 0.1], [54, 48, 9, 3, 4, -0.1], [77, 62, 5, 3.4, 4, 0.5], [51, 62, 5, 3.4, 4, -0.5], [64, 82, 7, 3.6, 3]], creases: [[[[71, 62], [76, 69], [76, 77]], 1.2, 2.8], [[[57, 62], [52, 69], [52, 77]], 1.2, 2.8], [[[61, 45], [62, 50]], 0.7, 2], [[[67, 45], [66, 50]], 0.7, 2]] });
    P.fur(P.form(S(sym([[64, 66], [72, 65], [82, 58], [82, 70], [75, 84], [64, 89]])), { ramp: ['#160c0c', '#2e1c1a', '#543832', '#8c6858', '#c8a48c'], lit: -0.08, cut: S(sym([[64, 69], [72, 69], [76, 73], [72, 79], [64, 80]])), rim: false }), { ramp: ['#160c0c', '#2e1c1a', '#543832', '#8c6858', '#c8a48c'], flow: x => 1.57 + (64 - x) * 0.03, len: 6, wide: 1.4, every: 2, tone: 0.2, rim: false });
    two(f => P.fill(f(S([[66.4, 54], [72, 51], [82, 50, 1], [81, 57], [74, 59], [68, 58]])), '#160a0c', { a: 0.85, clip: fc })); P.form(S(sym([[64, 48], [66.6, 51], [67.6, 60], [69.4, 65], [64, 68]])), { ramp: SK, cast: [0, 2.4, 0.4], rim: false });
    // teeth, set
    P.fill(S(sym([[64, 70], [71, 70.8], [77, 76.4, 1], [71, 77.6], [64, 77]])), '#1a0c0c'); P.fill(S(sym([[64, 71], [70, 71.8], [74.4, 75.6, 1], [70, 76.4], [64, 75.8]])), '#dccfb4'); P.line(arc([[64, 73.4], [70, 74], [75, 76]]), 0.9, '#3c2420'); for (const x of [57.6, 60.8, 64, 67.2, 70.4]) P.line([[x, 70.8], [x, 76.6]], 0.6, '#7a5a4a');
    two((f, m) => P.form(f(S([[66.6, 53, 1], [73, 47.4], [84, 45.4, 1], [80, 50], [72, 52.4]])), { ramp: ['#160c0c', '#2e1c1a', '#543832', '#8c6858'], cast: [0, 1.6, 0.5], rim: false })); gaze(P, 74, 54.6, 4.2, -0.1, ['#4c9cc0', '#b0e8f4', '#ffffff'], 1); gaze(P, 54, 54.6, 4.2, 0.1, ['#4c9cc0', '#b0e8f4', '#ffffff'], -1);
    // goggles, pushed up
    P.form(L([[42, 40], [52, 35], [64, 34], [76, 35], [86, 40]], [3.4, 3.6, 3.4, 3.6, 3.4]), { ramp: GL, cast: [0, 3, 0.5] }); two((f, m) => { const [[x, y]] = f([[74.6, 35.4]]); P.form(E(x, y, 9.6, 7.6, m ? -0.12 : 0.12), { ramp: ['#0c0a0c', '#28201e', '#5a4838', '#a88c64', '#f4dca4'], cast: [0, 3, 0.5] }); P.form(E(x, y, 7, 5.2, m ? -0.12 : 0.12), { ramp: ['#120c10', '#3a1c18', '#8c3c1c', '#e08434', '#ffdc90'], puff: 0.4, rim: false, key: [0.2, 0.7, 0.6] }); P.line([[x - 4, y - 1], [x - 1, y - 3.4]], [0.6, 1.4], '#ffffff', { a: 0.9 }); });
    P.form(S([[38, 86], [50, 82], [64, 88], [78, 82], [90, 86], [92, 96], [80, 104], [64, 106], [48, 104], [36, 96]]), { ramp: RD, cast: [0, 5, 0.6], creases: [[[[40, 90], [58, 97], [76, 95], [90, 89]], 1.3, 3], [[[46, 101], [64, 101], [84, 98]], 1.1, 2.4]] });
    // the rope, over his shoulder and down
    const A = [[-16, 46], [18, 72], [46, 90], [80, 110], [96, 134], [100, 196]], rope = (a, w) => { P.form(L(a, [w, w, w]), { ramp: RP, cast: [1, 4, 0.6], puff: 0.8 }); const n = Math.round(C.curve(a, false).length * 1.2 / 4.6); for (let i = 0; i < n; i++) { const p = along(a, (i + 0.5) / n), t = p[2] + 0.75; P.line([[p[0] - Math.cos(t) * w * 1.25, p[1] - Math.sin(t) * w * 1.25], [p[0] + Math.cos(t) * w * 1.25, p[1] + Math.sin(t) * w * 1.25]], [0.5, 1.2, 0.5], '#4a3018'); } }; rope(A, 5);
    // hand over hand
    const fist = (x, y, a, d, arm) => { const o = (u, v) => { const c = Math.cos(a), s = Math.sin(a); return [x + u * c - v * s, y + u * s + v * c]; };          // (u: along the rope; v: across it, the arm on the side d)
      P.form(L(arm, [15, 13, 9.6]), { ramp: JK, cast: [0, 4, 0.6] }); P.form(TB([o(-10, d * 9), o(0, d * 11), o(10, d * 9)], [6, 8, 6]), { ramp: GL, cast: [0, 3, 0.6], rim: false });
      for (let i = 0; i < 4; i++) { const u = -9.6 + i * 6.4, k = i === 0 || i === 3 ? 0.9 : 1; P.form(TB([o(u, d * 8 * k), o(u - 0.6, d * 1), o(u, -d * 6 * k)], [3.5, 3.8, 3.3]), { ramp: GL, cast: [0, 2, 0.6], lit: 0.05, rim: false, creases: [[[o(u - 3, d * 2.4), o(u + 3, d * 2.4)], 0.7, 1.8]] }); }
      P.form(TB([o(-13, d * 8), o(-11.6, d * 1), o(-5, -d * 4.4)], [4, 3.9, 3.2]), { ramp: GL, cast: [0, 2, 0.6], lit: 0.08, rim: false }); };
    fist(84, 111, 0.86, -1, [[140, 116], [122, 108], [100, 98]]);
    fist(44, 89, 0.58, 1, [[-14, 134], [6, 122], [30, 106]]);
    P.shade(0.5, '#070a10', 64, 62);
  });
})();
