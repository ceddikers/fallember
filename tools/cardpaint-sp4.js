'use strict';
// THE CARD PICTURES of the boss and elite cards, part 4 of 4 (2026-12-22): see cardpaint.js for how a picture is made.
// Each is one head, close, with one light. Skiff Man, Sleeper, Surveyor, Sweeper, Drake, Brood Tamer, Thunder Knight, Two Who Stayed.
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp } = C, { scene, turn, grit, tooth, HOT, gaze } = C.T;
  const mir = (pts, cx = 64) => pts.map(p => [2 * cx - p[0], ...p.slice(1)]), two = (fn, cx = 64) => { fn(q => q, 0); fn(q => mir(q, cx), 1); };
  const sym = (half, cx = 64) => half.concat(mir(half.filter(p => p[0] !== cx), cx).reverse());          // (the right half of a thing, top to bottom)
  const arc = (half, cx = 64) => mir(half, cx).reverse().concat(half);          // (an open line, from the middle outward on both sides)
  // a limb with a round end at both ends (fingers, horns, chain: C.L leaves a notch at its first end)
  const L = (pts, w) => { if (typeof w === 'number') w = [w, w]; const c = C.curve(pts, false), n = c.length, cum = [0], l = [], q = []; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const T = cum[n - 1] || 1, wa = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); }, dir = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, to = (i, a, r) => [c[i][0] + Math.cos(a) * r, c[i][1] + Math.sin(a) * r];
    for (let i = 0; i < n; i++) { const a = dir(i), r = wa(cum[i] / T); l.push(to(i, a - Math.PI / 2, r)); q.push(to(i, a + Math.PI / 2, r)); }
    const cap = (i, a, r) => (r > 0.6 ? [1, 2, 3, 4, 5, 6, 7].map(k => to(i, a + k / 8 * Math.PI, r)) : []); return [...l, ...cap(n - 1, dir(n - 1) - Math.PI / 2, wa(1)), ...q.reverse(), ...cap(0, dir(0) + Math.PI / 2, wa(0))]; };
  const AMBER = ['#ff7a2a', '#ffb040', '#fff6d8'], IRON = ['#08080d', '#13131b', '#24242f', '#3e3e4c', '#6a6a7a', '#b4b2ba'];
  const at = (pts, t) => { const q = C.curve(pts, false), i = Math.min(q.length - 2, Math.floor(t * (q.length - 1))); return [q[i][0], q[i][1], Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0])]; };          // (a place along a line, and which way it runs there)

  // ---------------------------------------------------------------- SKIFF MAN: he looks at you from under the hat, and there is room in the boat
  scene('xSkiff', [24, 16, 88], P => {
    const ST = ['#150f08', '#2e2210', '#584318', '#8e6e2c', '#c8a450', '#f4e09a'], SK = ['#140a0a', '#341a14', '#683824', '#a8643a', '#e09c5c', '#ffd898'], WB = ['#18262c', '#34494f', '#647e80', '#a0b4ae', '#dce4d0', '#fffbe8'], CL = ['#03080a', '#071318', '#0d2028', '#17343c', '#285256', '#4e8680'], X = 54;
    P.back(['#03090c', '#061418', '#0b242a', '#123a40', '#1f5a5c', '#3a8480', '#7cb8a4', '#d8f0cc'], (x, y) => {
      const d = Math.hypot(x - 44, y - 40); if (y < 88 && d < 33) return d < 31 ? (noise(x / 8, y / 8, 2) > 0.66 ? '#b8dcc0' : '#eefadc') : '#a8d4bc';
      if (y >= 88) { const m = Math.abs(x - 44) < 10 + (y - 88) * 0.5 + noise(y / 1.6, x / 12, 4) * 18 - 9, w = Math.abs(x - 101) < 7 + noise(y / 1.6, x / 9, 6) * 12 - 6; if (w && hash(Math.floor(y / 2.2), 5, 5) > 0.3) return hash(Math.floor(y / 2.2), 6, 5) > 0.5 ? '#b8702a' : '#6e4a24'; return (m && hash(Math.floor(y / 2), 3, 5) > 0.25 ? 0.66 : 0.24) + (noise(x / 14, y / 1.7, 3) - 0.5) * 0.24 - (y - 88) / 260; }
      return 0.6 - (d - 33) / 150 + (fbm(x / 40, y / 8, 31) - 0.5) * 0.3; });
    for (let i = 0; i < 60; i++) { const x = -20 + i * 3, h = 88 - (84 - noise(x / 11, 2, 7) * 11); P.fill(G([[x, 88 - h - 4], [x + 3, 88 - (88 - (84 - noise((x + 3) / 11, 2, 7) * 11)) - 4], [x + 3, 88], [x, 88]]), '#0b242a', { fig: 0 }); }
    P.light = { key: [0.75, 0.2, 0.6], amb: 0.05, pow: 0.8, rim: [-0.7, -0.7], rc: ['#eefadc', '#7cb8a4'], rw: 1.4 };
    // the reed cape
    const cape = P.form(S([[X, 78], [76, 84], [94, 98], [106, 122], [112, 190], [-14, 190], [-2, 122], [14, 98], [32, 84]]), { ramp: CL, puff: 0.6 }); P.fur(cape, { ramp: CL, flow: x => 1.57 + (X - x) * 0.012, len: 24, wide: 3, every: 4.2, rag: 1, tone: 0.2, tip: 0.16, clump: 0.4, mess: 0.1 });
    // the face, under the brim
    P.form(S(sym([[X, 46], [68, 48], [74, 60], [72, 74], [66, 86], [X, 90]], X)), { ramp: SK, puff: 0.6, cast: [0, 6, 0.6], rim: false, bumps: [[66, 71, 6, 4, 4, 0.4], [42, 71, 6, 4, 4, -0.4]], creases: [[[[70, 68], [64, 74], [63, 80]], 1.4, 3], [[[38, 68], [44, 74], [45, 80]], 1.4, 3], [[[68, 65], [72, 67], [73, 71]], 0.8, 2]] });
    P.fill(S(sym([[X, 48], [70, 48], [75, 58], [73, 66], [64, 69], [57, 65], [X, 64]], X)), '#0a0608', { a: 0.86 });
    P.form(S(sym([[X, 58], [57, 62], [58, 70], [59.4, 75], [X, 78]], X)), { ramp: SK, cast: [-1, 3, 0.4], rim: false });
    // beard down to his belt
    const bd = P.form(S(sym([[X, 78], [66, 76], [74, 62], [77, 80], [74, 104], [66, 128], [X, 146, 1]], X)), { ramp: WB, cast: [-2, 5, 0.6], puff: 0.6 }); P.fur(bd, { ramp: WB, flow: x => 1.57 + (X - x) * 0.016, len: 24, wide: 3.4, every: 3.8, rag: 1, tone: 0.16, tip: 0.1, clump: 0.35, mess: 0.06, rim: false });
    P.line(arc([[X, 81], [58, 81.4], [62, 83]], X), 1.4, '#140a0a'); two((f, m) => P.fur(P.form(f(S([[X, 76], [62, 76], [74, 88, 1], [64, 86], [X + 1, 80]])), { ramp: WB, lit: 0.12, cast: [0, 2, 0.4], rim: false }), { ramp: WB, flow: () => (m ? Math.PI - 0.7 : 0.7), len: 13, wide: 2.2, every: 2.6, rag: 1, tone: 0.12, rim: false }), X);
    // the hat: one great cone of reeds, bound twice
    const ha = (x, y) => Math.atan2(y - 6, x - X), hat = P.form(S([[X, 14, 1], [70, 29], [86, 42], [103, 51, 1], [84, 55.4], [X, 57.4], [24, 55.4], [3, 51, 1], [22, 42], [38, 29]]), { ramp: ST, puff: 0.5, cast: [0, 7, 0.75], key: [0.6, -0.1, 0.7], amb: 0.1, pow: 0.7, tex: (x, y) => { const a = ha(x, y), d = (y - 14) - Math.abs(x - X) * 0.1; return Math.sin(a * 46 + noise(x / 9, y / 9, 3) * 2) * 0.1 + (noise(a * 30, d / 14, 8) - 0.5) * 0.2 + (y > 53.4 - Math.abs(x - X) * 0.04 ? -0.14 : 0); } });
    for (const k of [0.36, 0.7]) P.line([[X - 50 * k, 14 + 38 * k + 1], [X - 25 * k, 14 + 42 * k + 1], [X, 14 + 44 * k + 1], [X + 25 * k, 14 + 42 * k + 1], [X + 50 * k, 14 + 38 * k + 1]], 1.1, '#2e2210', { clip: hat });
    if (!P.tiny) for (let i = 0; i < 22; i++) { const x = 8 + i * 4.3 + hash(i, 1, 4) * 2, y = 56.6 - Math.pow(Math.abs(x - X) / 50, 2) * 5; if (Math.abs(Math.abs(x - X) - 10) < 6) continue; P.line([[x, y - 1], [x + (x - X) * 0.05, y + 1.5 + hash(i, 2, 4) * 2.4]], 0.7, i % 3 ? '#584318' : '#8e6e2c', { fig: 1 }); }
    gaze(P, 63.8, 63.6, 5, -0.12, AMBER, 1); gaze(P, 44.2, 63.6, 5, 0.12, AMBER, -1);
    // the pole and his hand on it, the lantern off its peg
    const BM = ['#0e0a06', '#2a1c0c', '#543a18', '#8e6830', '#d0a458']; P.form(L([[106, -10], [103, 60], [98, 190]], [3.2, 3.4, 3.8]), { ramp: BM, cast: [-2, 2, 0.4], key: [-0.3, 0, 0.9], creases: [[[[100, 26], [110, 26]], 0.7, 2], [[[97, 94], [107, 94]], 0.7, 2]] });
    P.glow(102, 65, 52, '#ff9c30', { a: 0.6, steps: 6 });
    P.line([[105, 37], [98, 38], [99, 44], [102, 49]], 1.2, '#1a120a');
    { const x = 102, y = 65; P.form(S([[x - 6, y - 14], [x, y - 17], [x + 6, y - 14], [x + 10, y - 6], [x + 11, y + 2], [x + 9, y + 9], [x + 6, y + 13], [x, y + 14], [x - 6, y + 13], [x - 9, y + 9], [x - 11, y + 2], [x - 10, y - 6]]), { ramp: ['#c06018', '#f09028', '#ffc048', '#ffe48c', '#fffbe0'], key: [0, 0.1, 1], amb: 0, pow: 1, rim: false, edge: '#8a4410', puff: 0.8 });
      for (const r of [-8, 0, 8]) P.line([[x - 10 + Math.abs(r) * 0.2, y + r], [x, y + r + 1.4], [x + 10 - Math.abs(r) * 0.2, y + r]], 0.8, '#c06018'); P.form(S([[x - 7, y - 13, 1], [x - 5, y - 17], [x + 5, y - 17], [x + 7, y - 13, 1], [x, y - 11.6]]), { ramp: BM, rim: false }); P.form(S([[x - 7, y + 11, 1], [x, y + 12.6], [x + 7, y + 11, 1], [x + 5, y + 15], [x - 5, y + 15]]), { ramp: BM, rim: false }); P.line([[x, y + 15], [x, y + 23]], 1.6, '#a83a18'); }
    P.form(S([[58, 124], [74, 101], [92, 93], [99, 99], [96, 116], [84, 140]]), { ramp: CL, cast: [0, 4, 0.5], creases: [[[[78, 109], [88, 111], [94, 107]], 1.4, 3]] });
    P.form(S([[92, 90], [100, 87], [106, 92], [106, 108], [98, 112], [92, 106]]), { ramp: SK, rim: false, cast: [-1, 2, 0.5] }); for (let i = 0; i < 4; i++) P.form(L([[106, 91 + i * 5], [101, 90 + i * 5], [95.6, 92.4 + i * 5]], [2.4, 2.8, 2.3]), { ramp: SK, cast: [0, 1.2, 0.6], rim: false, lit: 0.04 });
    P.shade(0.55, '#020709', 58, 60);
  });

  // ---------------------------------------------------------------- SLEEPER: as big as the hill it was taken for, and its eye is not shut any more
  scene('xSleeper', [6, 18, 88], P => {
    const FU = ['#080608', '#120d0f', '#211a1b', '#392c29', '#5a4438', '#866851', '#bfa283'], HL = ['#09070a', '#110d12', '#1c161b', '#2c2327', '#43363a'], EY = ['#e07a10', '#ffc030', '#fffbd0'];
    P.back(['#0c0a12', '#171420', '#262232', '#3a3546', '#585062', '#84787e', '#b8a89c', '#f4ead0'], (x, y) => { const d = Math.hypot(x - 42, y - 38); if (d < 27) return d < 25.4 ? (noise(x / 5, y / 5, 12) > 0.68 ? '#9a8d82' : '#aa9c8e') : '#7c7076'; return 0.62 - (d - 27) / 120 + (fbm(x / 38, y / 9, 41) - 0.5) * 0.3; });
    // the wood, and how small it is
    for (const [n, y, h0, c, sd] of [[24, 62, 6, '#4a4252', 3], [22, 70, 8, '#241f2c', 6]]) { P.fill(G([[-30, y], [160, y], [160, 190], [-30, 190]]), c, { fig: 0 }); for (let i = 0; i < n; i++) { const x = -6 + (i + hash(i, 1, sd) * 0.7) * 142 / n, h = h0 * (0.8 + hash(i, 2, sd) * 0.6); for (let k = 0; k < 4; k++) P.fill(G([[x, y - h + k * h / 4], [x + 1 + k * h * 0.09, y - h + (k + 1.7) * h / 4], [x - 1 - k * h * 0.09, y - h + (k + 1.7) * h / 4]]), c, { fig: 0 }); } }
    P.light = { key: [-0.5, -0.72, 0.5], amb: 0.06, pow: 0.78, rim: [-0.35, -0.95], rc: ['#fff6e0', '#b8a89c'], rw: 1.5 };
    // its back, going up out of the picture
    const hill = P.form(S([[60, 190], [64, 70], [84, 40], [104, 22], [128, 12], [160, 8], [160, 190]]), { ramp: HL, puff: 0.4 }); P.fur(hill, { ramp: HL, flow: () => 0.9, len: 16, wide: 3.4, every: 4.6, rag: 1, tone: 0.12, tip: 0.1, clump: 0.4, rim: false });
    // the far ear, the near paw
    P.fur(P.form(S([[72, 46], [78, 30], [92, 20], [110, 18, 1], [100, 30], [92, 46]]), { ramp: HL, rim: ['#b8a89c'] }), { ramp: HL, flow: () => -0.5, len: 8, wide: 2, every: 3, tone: 0.1, rim: false });
    const leg = P.form(S([[-6, 112], [6, 102], [30, 99], [70, 100], [110, 98], [150, 108], [150, 190], [-14, 190], [-14, 124]]), { ramp: FU, puff: 0.6, lit: -0.12 }); P.fur(leg, { ramp: FU, flow: () => Math.PI - 0.2, len: 10, wide: 2.4, every: 3.4, rag: 1, tone: 0.12, tip: 0.06, clump: 0.3, mess: 0.08, rim: false, order: x => -x });
    for (const [x, y] of [[46, 110], [32, 109], [18, 110], [4, 113]]) { const t = P.form(S([[x - 8, y + 2], [x - 4, y - 5], [x + 4, y - 5], [x + 8.4, y + 1], [x + 8, y + 10], [x, y + 14], [x - 8, y + 10]]), { ramp: FU, cast: [2, 2, 0.6], castc: '#050406', rim: ['#b8a89c'] }); P.fur(t, { ramp: FU, flow: () => 1.7, len: 6, wide: 2, every: 2.8, rag: 1, tone: 0.1, tip: 0.04, clump: 0.3, mess: 0.1, rim: false });
      P.form(S([[x - 4, y + 8, 1], [x - 0.6, y + 4.4], [x + 3, y + 8, 1], [x + 1.6, y + 15], [x - 3, y + 23, 1], [x - 4.4, y + 15]]), { ramp: ['#1a1418', '#443a3c', '#8a7a74', '#d8c8b0', '#fff6e0'], cast: [1, 1, 0.5], rim: false, puff: 1.2 }); }
    // the lower jaw, let go in sleep; a tooth or two shows
    P.fur(P.form(S([[13, 90], [30, 92], [60, 92], [78, 88], [80, 100], [56, 107], [30, 108], [15, 104]]), { ramp: FU, lit: -0.02, key: [-0.4, 0.2, 0.9], rim: false, cast: [0, 4, 0.7], castc: '#030203' }), { ramp: FU, flow: () => 0.24, len: 6, wide: 1.8, every: 2.6, rag: 1, tone: 0.12, tip: 0.06, clump: 0.3, mess: 0.08, rim: false, order: x => x });
    P.fill(S([[8, 88], [30, 90], [56, 90], [70, 82], [62, 94], [34, 97], [14, 96]]), '#0a0507');
    // the head: one long heavy wedge, laid down
    const head = P.form(S([[5, 84], [7, 76], [18, 70], [32, 66], [44, 59], [54, 48], [68, 39], [86, 38], [102, 48], [110, 68], [104, 88], [88, 98], [74, 92], [60, 91.6], [44, 94], [26, 94.6], [10, 92.6]]), { ramp: FU, puff: 0.7, cast: [3, 7, 0.75], castc: '#030203', bumps: [[62, 51, 16, 6, 6, -0.62], [84, 76, 17, 15, 6], [24, 86, 18, 8, 4, 0.06]], creases: [[[[30, 74], [40, 74], [50, 80]], 1.6, 2.6], [[[66, 80], [66, 88], [60, 92]], 1.4, 2.4], [[[20, 74], [26, 79]], 0.9, 1.6], [[[25, 72], [31, 77]], 0.9, 1.6]] });
    P.fur(head, { ramp: FU, flow: (x, y) => (x < 48 ? Math.atan2(y - 78, x + 8) * 0.8 : 0.1 + (y - 56) * 0.024 - (y < 52 ? 0.5 : 0)), len: x => (x < 46 ? 5 : 5 + (x - 46) * 0.16), wide: 2, every: 2.8, rag: 1, tone: 0.12, tip: 0.1, clump: 0.36, mess: 0.08, order: x => x });
    // nose, and the lip that folds over it
    P.form(S([[3, 82], [5, 75], [12, 72], [18, 73.6], [18, 79], [12, 85], [6, 87.6]]), { ramp: ['#040304', '#0e0a0b', '#231b1c', '#50423e', '#a08e7e'], rim: false, cast: [1, 1, 0.5] }); P.fill(S([[6, 81], [10, 78], [15, 78.4], [12, 82], [8, 84]]), '#010101');
    const TE = { ramp: ['#5c4a3c', '#a89478', '#e4d4b0', '#fff8e4'] }; for (const [x, y, w, h] of [[15, 92, 2.8, 14], [24, 93.6, 1.7, 5], [31, 94, 1.7, 4.6], [38, 94, 1.8, 5], [46, 93.4, 2.2, 7]]) tooth(P, x, y, w, x + 1.4, y + h, TE);
    P.line([[5, 90], [14, 93.6], [28, 95], [44, 94.4], [58, 92], [68, 85]], [1, 1.9, 1.9, 1.7, 0.6], '#080506');
    // the near ear, laid back along its neck, torn once
    { const e = P.form(S([[78, 46], [88, 34], [102, 31], [112, 36, 1], [112, 42, 1], [120, 44], [127, 60], [128, 84, 1], [119, 72], [108, 62], [94, 58], [82, 56]]), { ramp: FU, cast: [2, 6, 0.75], castc: '#030203', lit: 0.04 }); P.fur(e, { ramp: FU, flow: (x, y) => 0.16 + (x - 88) * 0.026, len: 10, wide: 2, every: 2.8, rag: 1, tone: 0.12, tip: 0.06, clump: 0.24, mess: 0.06 }); P.form(S([[92, 52], [102, 47], [112, 52], [120, 62], [125, 77, 1], [114, 63], [103, 57]]), { ramp: ['#070405', '#110a0c', '#22161a', '#3a2a2c'], rim: false, puff: 0.4 }); }
    // the eye, just coming open
    P.fill(S([[41, 74.6, 1], [52, 65], [64, 59], [80, 56, 1], [75, 66], [63, 73.6], [52, 76.4]]), '#060304'); P.glow(61, 67, 40, '#ffa020', { a: 0.7, steps: 5 });
    { const lens = P.fill(S([[44.6, 73.6, 1], [54, 67], [65, 62.4], [77.6, 58.8, 1], [72, 65.6], [62, 71.8], [52, 74.6]]), EY[0]); P.fill(S([[49, 72.6, 1], [56, 67.8], [65, 63.8], [74.4, 60.8, 1], [70, 65.2], [62, 70.2], [54, 72.8]]), EY[1]); P.fill(S([[54, 70.8, 1], [59, 67.8], [65, 65], [71, 62.6, 1], [68, 65.2], [61.6, 69]]), EY[2]); P.fill(E(62, 67.4, 1.5, 6.4, 0.3), '#1a0804', { clip: lens }); }
    { const lid = P.form(S([[39, 75, 1], [48, 63.6], [60, 55], [76, 50.6], [86, 53.6, 1], [78, 58.6], [65, 62.6], [53, 68]]), { ramp: FU, cast: [0.6, 1.6, 0.6], castc: '#1a0804', rim: false, edge: '#060304', lit: 0.02 }); if (!P.tiny) P.fur(lid, { ramp: FU, flow: () => -0.42, len: 5, wide: 1.5, every: 2.4, tone: 0.1, tip: 0.04, clump: 0.2, mess: 0.06, rim: false }); }
    P.line([[40, 75], [53, 67.8], [65, 62.4], [82, 56.6]], [1.2, 2.2, 2.2, 0.8], '#030203'); P.line([[47, 78], [60, 76.4], [73, 69.6]], [0.4, 1.3, 0.4], '#120d0f');
    P.mist(84, 104, '#b8a89c', 0.3, { seed: 8, bg: 1 }); P.shade(0.5, '#08060a', 62, 64);
  });

  // ---------------------------------------------------------------- SURVEYOR: she counts the empty places; you are standing in one
  scene('xSurveyor', [18, 20, 86], P => {
    const NV = ['#05070f', '#0a0f1e', '#131c36', '#203054', '#3a5280', '#7290b4'], SK = ['#2a1212', '#5c2e22', '#9c5c3c', '#d89460', '#f8c890', '#fff0cc'], BR = ['#2a1408', '#5e3410', '#a86c1c', '#e4ac3c', '#ffe08a', '#fffbe0'], GV = ['#2a2230', '#5c4e58', '#988888', '#d0c0ac', '#f4e8d0', '#fffdf4'], HR = ['#080609', '#130e13', '#261a20', '#4a3034', '#8a5a48'], X = 74;
    P.back(['#1c0c14', '#3c141a', '#702418', '#aa4618', '#de7a24', '#ffae48', '#ffd888', '#fff8d8'], (x, y) => { const d = Math.hypot(x - 72, y - 48); if (d < 37) return d < 34.6 ? '#fff4c8' : '#ffd888'; return 0.82 - (d - 37) / 112 + (fbm(x / 46, y / 7, 51) - 0.5) * 0.3; });
    P.ridge(x => 92 - noise(x / 14, 2, 5) * 10, '#702418', { fade: ['#aa4618', 26] }); P.ridge(x => 104 - noise(x / 8, 2, 9) * 6, '#3c141a');
    P.light = { key: [-0.55, -0.1, 0.8], amb: 0.06, pow: 0.8, rim: [0.8, -0.6], rc: ['#fff4c8', '#ffae48'], rw: 1.5 };
    // the rod, banded
    P.form(G([[112, -20], [119, -20], [117, 190], [110, 190]]), { ramp: ['#8a7870', '#c8b8a8', '#f4e8d4', '#fffdf4'], puff: 0.8 }); for (let i = 0; i < 9; i++) P.fill(G([[108, -14 + i * 24], [121, -14 + i * 24], [121, -2 + i * 24], [108, -2 + i * 24]]), (x, y) => (x < 113.6 ? '#7a1812' : x < 116.4 ? '#c8301c' : '#f06a3c'), { clip: P.raster([G([[112.6, -20], [118.6, -20], [116.6, 190], [110.6, 190]])]) });
    // coat, shoulders squared
    P.form(S(sym([[X, 84], [92, 90], [112, 98], [128, 112], [136, 190]], X)), { ramp: NV, creases: [[[[96, 104], [100, 140], [98, 184]], 2.6, 4], [[[52, 104], [48, 140], [50, 184]], 2.6, 4]] }); two(g => { P.form(g(S([[92, 90], [108, 92], [124, 102], [122, 110], [106, 102], [92, 98]])), { ramp: BR, cast: [0, 4, 0.6] }); for (let i = 0; i < 7; i++) P.line(g([[104 + i * 3.4, 102 + i * 1.3], [104.6 + i * 3.4, 111 + i * 1.3]]), 1.5, i % 2 ? '#a86c1c' : '#e4ac3c', { fig: 1 }); }, X);
    // hair drawn back, neck, then the face
    P.form(S([[88, 58], [94, 55], [101, 57], [105, 65], [102, 74], [94, 77], [86, 73]]), { ramp: HR, rim: ['#ffd888', '#a85a2c'], creases: [[[[89, 62], [97, 61], [102, 66]], 0.9, 2.2], [[[89, 68], [97, 68], [100, 72]], 0.9, 2.2]] }); P.form(S(sym([[X, 34], [90, 38], [93.4, 52], [92, 64], [87, 74], [X, 78]], X)), { ramp: HR, rim: ['#ffae48'], creases: [[[[88, 48], [90, 58], [90, 66]], 0.8, 2]] }); P.form(L([[X, 74], [X, 96]], [10, 12]), { ramp: SK.slice(0, 4), rim: false, lit: -0.1 });
    P.form(S(sym([[X, 38], [85, 41], [88, 54], [86.4, 66], [80.8, 77.4], [77, 84], [X, 85.2]], X)), { ramp: SK, puff: 0.55, rim: false, cast: [0, 6, 0.6], bumps: [[X, 82, 5, 4, 2]] });
    P.fill(S(sym([[X, 44], [88, 45], [88, 53], [80, 55.4], [X, 53]], X)), '#2a1212', { a: 0.6 });          // (the cap's shade)
    P.form(S(sym([[X, 50], [76, 53], [76.6, 63], [78.2, 67.4], [X, 69.6]], X)), { ramp: SK, cast: [2, 2, 0.35], rim: false, puff: 0.8 }); P.fill(E(76.6, 68.6, 1, 0.6), '#2a1212'); P.fill(E(71.4, 68.6, 1, 0.6), '#2a1212');
    P.line([[69, 75.4], [72, 74.8], [X, 75.2], [76, 74.8], [79.4, 75.6]], 1.2, '#5c1c1a'); P.fill(S([[69.6, 75.4, 1], [72.4, 73.4], [74, 74], [75.6, 73.4], [78.6, 75.4, 1], [74, 75.2]]), '#8a2c28'); P.fill(S([[70.4, 76, 1], [74, 75.9], [78, 76, 1], [74, 79]]), '#c25c4c'); P.line([[72, 80.8], [76, 80.8]], 0.7, '#9c5c3c');
    // the eye that is on you
    P.fill(S([[77.4, 58.4, 1], [80.4, 55.8], [84.4, 55.6], [87.4, 57.2, 1], [84.4, 59.8], [80.4, 60]]), '#f8ead0'); P.fill(E(82.2, 57.6, 2.1, 2.3), '#2c5a7a'); P.fill(E(82.2, 57.6, 1, 1.1), '#05070f'); P.dot(81.6, 56.8, '#ffffff'); P.line([[76.8, 58.8], [80.4, 55.6], [84.4, 55], [88.6, 55.8]], [1, 2, 1], '#130608'); P.line([[86.4, 56], [89.6, 53.8]], [1.2, 0.4], '#130608'); P.line([[79, 60.6], [82.6, 61.2], [86, 60]], 0.6, '#5c2e22'); P.line([[76.6, 53.2], [81, 50.6], [88, 50.8]], [1.8, 1.6, 0.6], '#1a0d10');
    // the high collar, piped in brass
    two(g => { P.form(g(S([[X, 104, 1], [79, 92], [87, 76, 1], [95, 82], [97, 96], [88, 108], [X, 116]])), { ramp: NV, cast: [0, 4, 0.5], lit: 0.04 }); P.line(g([[X + 0.6, 103.6], [79.4, 92], [87, 76.6]]), 1.4, '#e4ac3c'); P.fill(g(E(90, 92, 1.8)), '#ffe08a'); }, X);
    // the cap
    P.form(S(sym([[X, 13], [90, 15], [102, 23], [99, 31], [93, 38], [X, 37]], X)), { ramp: NV, cast: [0, 2, 0.5], puff: 0.6 }); P.form(S(sym([[X, 32], [92, 34], [93.4, 43], [X, 41]], X)), { ramp: NV.slice(0, 5), rim: false }); two(g => { P.line(g([[X, 41], [93.4, 42.8]]), 1.6, '#e4ac3c'); }, X); P.line(arc([[X, 33], [92, 34.8]], X), 0.9, '#a86c1c');
    P.form(S(sym([[X, 40.6], [88, 41.6], [94, 44], [88, 48.4], [X, 50]], X)), { ramp: ['#030408', '#080a12', '#151a2a', '#38425c', '#90a0b8'], cast: [0, 2.4, 0.5], key: [-0.3, -0.8, 0.5] }); P.form(S([[X, 23, 1], [79, 29], [X, 36, 1], [69, 29]]), { ramp: BR, rim: false, cast: [0, 1, 0.5] }); P.fill(S([[X, 26, 1], [76, 29], [X, 32.4, 1], [72, 29]]), '#fffbe0');
    // the glass, held level at you
    const ax = [[66, 57.6], [29, 73]], p = t => [ax[0][0] + (ax[1][0] - ax[0][0]) * t, ax[0][1] + (ax[1][1] - ax[0][1]) * t], tube = (a, b, w1, w2, o = {}) => P.form(L([p(a), p(b)], [w1, w2]), Object.assign({ ramp: BR, cast: [0, 5, 0.55], rim: false, key: [-0.1, -0.8, 0.5] }, o));
    tube(-0.02, 0.12, 5.2, 5.2, { ramp: NV }); tube(0.1, 0.4, 5.4, 6); tube(0.36, 0.72, 7.4, 8); tube(0.62, 0.7, 9.2, 9.2); tube(0.7, 0.98, 9.4, 11.6); tube(0.86, 0.91, 12, 12.2);
    { const [x, y] = p(1.03), r = -0.42; P.glow(x, y, 34, '#ffc860', { a: 0.5, steps: 5 }); P.form(E(x, y, 11.6, 14.4, r), { ramp: BR, rim: ['#fffbe0'], puff: 0.6, cast: [0, 3, 0.5] }); P.fill(E(x - 0.4, y, 9, 11.6, r), '#1a0c10'); const gl = P.fill(E(x - 0.6, y, 8, 10.6, r), (a, b) => { const v = (b - y) * 0.8 + (a - x) * 0.3; return v < -5 ? '#ffd070' : v < -2.4 ? '#f09030' : v < 1.4 ? '#7a3a2a' : v < 5 ? '#1c3456' : '#0a1428'; }); P.fill(S([[x - 6.4, y - 1], [x - 3, y - 8], [x + 2, y - 8.4], [x - 2, y - 4.4]]), '#fffbe0', { clip: gl }); P.fill(E(x + 3, y + 5.4, 1.8, 1.2, -0.6), '#8ab4d0', { clip: gl });
      for (const [a, l] of [[0, 15], [1.57, 15], [0.78, 7], [2.35, 7]]) P.line([[x - 3 - Math.cos(a) * l, y - 5 - Math.sin(a) * l], [x - 3, y - 5], [x - 3 + Math.cos(a) * l, y - 5 + Math.sin(a) * l]], [0.2, l > 9 ? 1.6 : 1, 0.2], '#fffbe0'); }
    // her gloved hand under it: four fingers over the brass
    P.form(S([[34, 130], [36, 108], [46, 96], [60, 98], [66, 112], [66, 190], [34, 190]]), { ramp: NV, cast: [3, 4, 0.5] }); P.form(S([[36, 106], [48, 100], [64, 104], [64, 111], [48, 108], [36, 113]]), { ramp: BR, rim: false, cast: [0, 2, 0.5] });
    P.form(S([[43, 104], [42, 94], [45, 84], [53, 78], [62, 80], [64, 92], [60, 104]]), { ramp: GV, rim: false, cast: [2, 3, 0.5] }); for (let i = 0; i < 4; i++) { const [x, y] = p(0.56 - i * 0.115); P.form(L([[x + 5, y + 14 - i * 0.6], [x + 1.6, y + 4], [x - 1.8, y - 5 + i * 0.7], [x - 0.4, y - 8.4 + i]], [2.4, 2.7, 2.5, 1.8]), { ramp: GV, cast: [1.6, 0.6, 0.5], rim: false, creases: [[[[x - 1.6, y + 5], [x + 4, y + 3.4]], 0.6, 1.4]] }); }
    P.shade(0.5, '#14060c', 66, 58);
  });

  // ---------------------------------------------------------------- SWEEPER: one stroke, all of them
  scene('xSweeper', [20, 20, 84], P => {
    const SK = ['#1a0a0a', '#45201a', '#84442a', '#c4743e', '#f0ac64', '#ffe0a0'], RD = ['#1c0408', '#420a0e', '#7c1814', '#b8301c', '#e8582a', '#ff9a50'], CL = ['#0a0608', '#170d10', '#2a171a', '#442624', '#6c3c30', '#a86444'], WH = ['#2c2224', '#5c4a48', '#988478', '#d0bca4', '#f4e8d0', '#fffdf0'], TW = ['#140a06', '#321a0c', '#643a18', '#a46a2c', '#e0ac5c'], X = 62, T = 0.1, f = q => turn(q, T, X, 60), p1 = (x, y) => f([[x, y]])[0];
    P.back(['#160609', '#300c0e', '#5a1612', '#8e2a16', '#c84a1c', '#f47e2c', '#ffb85c', '#ffeab0'], (x, y) => { const d = Math.hypot((x - 58) / 1.05, y - 56); const r = Math.abs(d - 50); return clamp(0.66 - r / 58, 0.1) + (fbm(x / 34, y / 12, 61) - 0.5) * 0.26 - (y > 100 ? (y - 100) / 160 : 0); });
    P.light = { key: [-0.6, 0.45, 0.66], amb: 0.06, pow: 0.82, rim: [-0.6, -0.8], rc: ['#ffeab0', '#ff8a30'], rw: 1.5 };
    // his bent back, higher than his head at the far side
    P.form(S([[-8, 190], [0, 120], [16, 88], [36, 66], [58, 42], [84, 32], [108, 42], [124, 70], [134, 120], [138, 190]]), { ramp: CL, puff: 0.6, creases: [[[[92, 40], [104, 72], [108, 120]], 2.6, 4.4], [[[80, 44], [92, 84], [92, 130]], 2.6, 4.4], [[[30, 84], [26, 110], [30, 140]], 2.4, 4]] });
    // the tail of the scarf blown out behind, then the face
    P.form(S(f([[82, 44], [96, 40], [110, 48], [122, 44, 1], [116, 56], [100, 56], [86, 54]])), { ramp: RD, cast: [0, 4, 0.5], creases: [[f([[86, 48], [100, 48], [116, 50]]), 1, 2.4]] }); P.form(S(f([[82, 48], [94, 54], [102, 68], [112, 72, 1], [100, 78], [88, 66], [80, 56]])), { ramp: RD, cast: [0, 4, 0.5] });
    P.form(S(f(sym([[X, 34], [76, 37], [82, 50], [81, 62], [76, 74], [70, 84], [X, 88]], X))), { ramp: SK, puff: 0.6, cast: [0, 7, 0.65], rim: false, bumps: [[...p1(74, 64), 6, 4, 4.4, T + 0.5], [...p1(50, 64), 6, 4, 4.4, T - 0.5], [...p1(X, 82), 7, 5, 3], [...p1(72, 50), 9, 3, 4, T - 0.1], [...p1(52, 50), 9, 3, 4, T + 0.1]],
      creases: [[f([[77, 64], [71, 70], [70, 79]]), 1.4, 3.4], [f([[47, 64], [53, 70], [54, 79]]), 1.4, 3.4], [f([[79, 58], [82, 62]]), 0.7, 2], [f([[45, 58], [42, 62]]), 0.7, 2], [f([[80, 68], [76, 74], [75, 80]]), 0.8, 2], [f([[44, 68], [48, 74], [49, 80]]), 0.8, 2]] });
    P.fill(S(f(sym([[X, 55], [68, 52], [79, 51], [78, 59], [71, 62], [66, 60]], X))), '#120607', { a: 0.85 }); P.form(S(f(sym([[X, 50], [65, 54], [66, 63], [68, 69], [X, 72.4]], X))), { ramp: SK, cast: [1, 3, 0.4], rim: false });
    two((g, m) => { P.fur(P.form(f(g(S([[64, 54], [72, 49], [84, 48, 1], [78, 54], [70, 56]]))), { ramp: WH, lit: 0.06, cast: [0, 2, 0.5], rim: false }), { ramp: WH, flow: () => (m ? Math.PI + 0.1 : -0.1), len: 8, wide: 1.7, every: 2.1, rag: 1, tone: 0.2, rim: false }); }, X); { const a = p1(71, 58.2), b = p1(53, 58.2); gaze(P, a[0], a[1], 4.4, T - 0.06, AMBER, 1); gaze(P, b[0], b[1], 4.4, T + 0.06, AMBER, -1); }
    P.line(f([[55, 78], [59, 76.6], [X, 77.2], [65, 76.6], [69, 78]]), 1.3, '#240c0c'); if (!P.tiny) P.fur(P.form(S(f(sym([[X, 80], [70, 79], [76, 74], [73, 85], [X, 92]], X))), { ramp: WH, hide: 1, lit: -0.1 }), { ramp: WH, flow: x => 1.57 + (X - x) * 0.03, len: 6, wide: 0.9, every: 2.2, rag: 1, tone: 0.3, rim: false }); else P.fill(S(f(sym([[X, 82], [70, 80], [74, 77], [71, 86], [X, 91]], X))), '#988478', { a: 0.7 });
    // the headscarf, tied hard across the brow
    P.form(S(f(sym([[X, 20], [76, 23], [85, 34], [86, 48], [82, 52, 1], [76, 45], [X, 42.6]], X))), { ramp: RD, cast: [0, 3, 0.6], puff: 0.7, creases: [[f([[84, 44], [72, 36], [56, 34]]), 1.2, 3], [f([[84, 40], [74, 28], [62, 25]]), 1.1, 2.6], [f([[38, 42], [46, 30], [54, 26]]), 1, 2.4]] }); P.form(S(f([[80, 40], [88, 38], [92, 45], [88, 52], [81, 50]])), { ramp: RD, cast: [0, 2, 0.5], creases: [[f([[82, 45], [90, 45]]), 0.8, 2]] });
    // the broom across everything
    const hd = [[128, 22], [104, 52], [58, 104]]; P.form(L(hd, [2.8, 3, 3.4]), { ramp: TW, cast: [2, 5, 0.55] });
    P.form(S([[84, 150], [90, 116], [104, 92], [116, 84], [126, 96], [126, 130], [118, 160]]), { ramp: CL, cast: [-3, 4, 0.5] });          // (his sleeve)
    P.glow(12, 98, 56, '#ff8a30', { a: 0.6, steps: 6 });
    const HD = S([[62, 98], [52, 88], [30, 84], [4, 88, 1], [-6, 100, 1], [-2, 112, 1], [6, 124, 1], [30, 122], [50, 116], [60, 108]]), bh = P.form(HD, { ramp: TW, cast: [2, 6, 0.6] }); P.fur(bh, { ramp: TW, flow: (x, y) => Math.PI + (y - 102) * -0.012 * (x - 20) / 40 - 0.05, len: 26, wide: 1.5, every: 2.2, rag: 1, tone: 0.34, tip: 0.24, clump: 0.6, mess: 0.24, order: x => -x });
    { const NK = P.raster([HD, L(hd, [2.8, 3, 3.4])]); for (const [a, b] of [[[50, 82], [55, 122]], [[43, 80], [47, 124]]]) P.line([a, [(a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2], b], 2.6, '#1c0408', { clip: NK }), P.line([a, [(a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2], b], 1.4, '#b8301c', { clip: NK }); }
    for (let i = 0; i < 26; i++) { const y = 86 + i * 1.5, x = 8 + hash(i, 1, 12) * 10, l = 14 + hash(i, 2, 12) * 12, b = (y - 104) * 0.02; P.line([[x, y], [x - l * 0.6, y + b * l * 0.5], [x - l, y + b * l]], [1.3, 0.5], TW[1 + (i % 3)], { fig: 1 }); P.line([[x - l * 0.7, y + b * l * 0.6], [x - l, y + b * l]], [1.1, 0.5], HOT[i % 3 + 1]); }
    for (const [t, k] of [[0.62, 0], [0.36, 1]]) { const [x, y] = at(hd, t); P.form(E(x + 2, y + 2, 8, 7, 0.8), { ramp: SK, cast: [0, 4, 0.5], rim: false }); for (let i = 0; i < 4; i++) { const [u, v] = at(hd, t - 0.075 + i * 0.045); P.form(L([[u + 5, v + 4], [u - 1, v - 1.6], [u - 4.6, v - 2.6]].map(q => [q[0], q[1] + 0.6]), [2.2, 2.6, 2]), { ramp: SK, cast: [0, 1.4, 0.55], rim: false, lit: 0.05 }); } }
    // leaves off the end of it, burning, all the way round him
    const leaf = (x, y, r, a, c) => { const q = k => turn(S([[x - r * k, y, 1], [x - r * 0.2 * k, y - r * 0.5 * k], [x + r * 1.1 * k, y - r * 0.1 * k, 1], [x - r * 0.1 * k, y + r * 0.52 * k]]), a, x, y); if (!P.tiny) P.glow(x, y, r * 2.4, '#ff8a30', { a: 0.5, steps: 3 }); P.fill(q(1.12), '#3a0c0a'); P.fill(q(1), HOT[c + 1]); P.fill(q(0.62), HOT[c]); P.line([[x - r * 0.9 * Math.cos(a), y - r * 0.9 * Math.sin(a)], [x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a)]], 0.5, HOT[Math.max(0, c - 1)]); };
    const sw = [[12, 88], [8, 64], [15, 40], [32, 22], [60, 13], [90, 17], [112, 34]]; for (let i = 0; i < (P.tiny ? 15 : 26); i++) { const t = Math.pow((i + 0.4) / (P.tiny ? 15 : 26), 1.1), [x, y, a] = at(sw, t), o = (hash(i, 1, 8) - 0.5) * 16 * (0.4 + t), r = (9 - t * 5.4) * (0.75 + hash(i, 2, 8) * 0.5); leaf(x + Math.sin(a) * o, y - Math.cos(a) * o, r, a + (hash(i, 3, 8) - 0.5) * 2, i % 3); }
    P.shade(0.5, '#120406', 60, 62);
  });

  // ---------------------------------------------------------------- DRAKE: the collar is still on. The chain is not
  scene('xDrake', [28, 16, 84], P => {
    const BK = ['#050407', '#0d0b10', '#1a171e', '#2e2a34', '#504a56', '#8c828a', '#e0d0c4'], HN = ['#0c090b', '#241c1e', '#54443e', '#9a846c', '#e0cca4', '#fff6dc'], FI = ['#4a0c08', '#a82c10', '#f06a1c', '#ffb040', '#fff0a8'], T = -0.34, f = q => turn(q, T, 58, 56);
    P.back(['#12030a', '#280710', '#4e0e16', '#80181a', '#b42c1c', '#e2562a', '#ff9450'], (x, y) => { const d = Math.hypot((x - 84) / 74, (y - 64) / 62); return clamp(0.84 - d * 0.62, 0.05) + (fbm(x / 40, y / 9, 71) - 0.5) * 0.34; });
    P.light = { key: [0.7, 0.25, 0.6], amb: 0.03, pow: 0.76, rim: [0.2, -0.95], rc: ['#ffd8a0', '#e2562a'], rw: 1.4 };
    const plate = (q, o = {}) => P.form(S(q), Object.assign({ ramp: BK, puff: 0.45, cast: [1, 2.6, 0.6] }, o));
    // the far horn, the neck, its plates like the back of a gauntlet
    P.form(L(f([[48, 32], [32, 21], [18, 6]]), [4.4, 3.2, 0.4]), { ramp: HN.slice(0, 4), cast: [0, 2, 0.3] });
    P.form(L([[42, 56], [30, 80], [30, 118], [40, 190]], [17, 20, 27, 40]), { ramp: BK, puff: 0.7 });
    for (let i = 0; i < 6; i++) { const y = 60 + i * 13, x = 24 - i * 2.4; plate([[x + 16, y - 6], [x - 4, y - 8], [x - 16, y + 2], [x - 26, y + 14, 1], [x - 10, y + 13], [x + 4, y + 16], [x + 14, y + 12]]); }
    P.form(S([[42, 66], [58, 70], [66, 82], [70, 100], [75, 130], [80, 190], [44, 190], [42, 124], [38, 92]]), { ramp: ['#1c0608', '#45100c', '#7e2212', '#bc441a', '#ee8434'], puff: 0.6, cast: [0, 3, 0.6], rim: false, creases: [0, 1, 2, 3, 4, 5, 6, 7].map(k => [[[36, 78 + k * 9], [54 + k * 0.6, 83 + k * 9], [72 + k, 76 + k * 9]], 1.2, 3]) });
    // inside the mouth: the furnace
    P.fill(S(f([[48, 52], [70, 52], [92, 53], [104, 56], [96, 84], [84, 84], [66, 78], [48, 68]])), (x, y) => { const d = Math.hypot(x - 64, (y - 62) * 1.2) + (noise(x / 5, y / 5, 5) - 0.5) * 3; return d < 9 ? '#fffbe0' : d < 14 ? '#ffe08a' : d < 20 ? '#ffb040' : d < 26 ? '#f06a1c' : d < 32 ? '#a82c10' : null; });
    P.form(S(f([[56, 72], [66, 69], [80, 76], [92, 80, 1], [84, 84], [68, 82], [56, 78]])), { ramp: FI, rim: false, cast: [0, 1, 0.4], creases: [[f([[62, 73], [74, 77], [88, 81]]), 0.7, 2]] });          // (the tongue)
    P.fill(S(f([[56, 60], [70, 60], [82, 56], [98, 59, 1], [88, 63], [102, 68, 1], [86, 69], [92, 75, 1], [76, 71], [62, 70]])), '#ffb040'); P.fill(S(f([[56, 61], [68, 62], [80, 59], [90, 61, 1], [80, 65], [88, 68.6, 1], [74, 68], [60, 68]])), '#fff0a8'); P.fill(S(f([[56, 62], [66, 63.4], [76, 62.6, 1], [70, 66], [58, 67]])), '#ffffff');
    const TE = { ramp: ['#8a6848', '#d8bc8c', '#fff0c8', '#ffffff'] };
    // the lower jaw, seen from beneath
    for (const [x, y, h] of [[70, 80, 6], [78, 84, 7], [86, 87.4, 6]]) tooth(P, ...f([[x, y]])[0], 1.9, ...f([[x + 2, y - h]])[0], TE);
    plate(f([[40, 60], [50, 68], [64, 78], [80, 86], [96, 91], [101, 96, 1], [94, 100], [76, 98], [58, 91], [44, 80]]), { puff: 0.6, creases: [[f([[52, 78], [70, 88], [92, 95]]), 1, 2.6]] }); plate(f([[44, 68], [58, 78], [62, 92], [48, 88], [40, 78]])); plate(f([[62, 82], [78, 89], [80, 99, 1], [66, 95]]), { cast: [1, 1.6, 0.5] }); tooth(P, ...f([[95, 92]])[0], 2.8, ...f([[99, 76]])[0], TE); for (const [x, y] of [[84, 99], [68, 95]]) P.form(L(f([[x, y - 2], [x - 5, y + 9]]), [2.8, 0.4]), { ramp: BK });
    // the skull: plates laid one over the next from the nose back
    P.form(S(f([[34, 48], [40, 32], [54, 26], [68, 32], [84, 40], [100, 43], [110, 49, 1], [108, 56], [96, 58], [80, 56], [66, 58], [56, 64], [44, 66]])), { ramp: BK, puff: 0.7, cast: [1, 4, 0.55] });
    plate(f([[82, 38], [98, 41], [111, 48, 1], [109, 55], [98, 57, 1], [92, 49], [84, 46]])); plate(f([[66, 32], [84, 39], [94, 47, 1], [86, 56, 1], [74, 50], [66, 44]])); plate(f([[36, 58], [44, 46], [58, 50], [66, 58, 1], [54, 66], [42, 68]]), { cast: [1, 3, 0.6] }); plate(f([[48, 26], [60, 27], [74, 38], [82, 47, 1], [70, 45], [58, 41], [44, 40]]), { cast: [1, 4, 0.7], lit: 0.04 });
    P.fill(E(...f([[104, 48.6]])[0], 2, 1.2, T + 0.5), '#020102');
    for (const [x, y, h] of [[106, 56, 8], [99, 57.4, 13], [91, 57, 6], [84, 56.6, 7], [77, 56.6, 6]]) tooth(P, ...f([[x, y - 1]])[0], h > 10 ? 2.8 : 2, ...f([[x - 1.6, y + h]])[0], TE);
    // horns: straight, back along the skull like two spears
    P.form(L(f([[52, 37], [32, 27], [11, 15]]), [6, 4.4, 0.4]), { ramp: HN, cast: [1, 5, 0.6], puff: 0.9, creases: [0.12, 0.24, 0.36, 0.48].map(t => { const [x, y, a] = at(f([[52, 37], [32, 27], [11, 15]]), t); return [[[x - Math.sin(a) * 6, y + Math.cos(a) * 6], [x + Math.sin(a) * 6, y - Math.cos(a) * 6]], 0.7, 2]; }) }); P.form(L(f([[42, 52], [24, 47], [6, 46]]), [3.6, 2.4, 0.4]), { ramp: HN, cast: [0, 3, 0.5] }); P.form(L(f([[42, 62], [28, 62], [16, 65]]), [3, 2, 0.4]), { ramp: HN, cast: [0, 3, 0.5] });
    { const e = f([[63, 43.6]])[0]; gaze(P, e[0], e[1], 6.6, T + 0.44, ['#ff5a1c', '#ffb030', '#fffbd0'], -1); }
    P.glow(80, 58, 50, '#ff7a20', { a: 0.4, steps: 5 });
    // the collar, and what is left of the chain
    P.form(L([[4, 88], [26, 99], [50, 97], [66, 86]], [6.4, 7, 7, 6.2]), { ramp: IRON, cast: [0, 5, 0.7], puff: 0.6, creases: [[[[6, 84], [27, 94.6], [50, 92.6], [63, 82.6]], 0.6, 1.8], [[[6, 92], [27, 103.4], [51, 101.4], [67, 90]], 0.6, 1.8]] }); for (const [x, y] of [[14, 93.6], [27, 99], [40, 99], [62, 89]]) P.fill(E(x, y, 1.8), '#b4b2ba');
    const link = (x, y, a, side) => P.form(side ? L([[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], [2, 2]) : E(x, y, 7, 4.6, a), Object.assign({ ramp: IRON, cast: [1, 2, 0.5], rim: ['#ffd8a0', '#b4b2ba'], rw: 1 }, side ? {} : { cut: E(x, y, 4, 1.8, a) }));
    link(54, 100, 1.2, 0); link(61, 106, 0.4, 1); link(70, 108, 0.1, 0); link(79, 107, -0.3, 1); link(87, 102, -0.6, 0); link(94, 96.4, -0.7, 1); P.form(L([[97, 96], [96, 90], [101, 87], [106, 89]], [1.8, 2, 2, 1.4]), { ramp: IRON, rim: ['#ffd8a0'], cast: [1, 2, 0.4] }); P.form(L([[112, 82], [117, 78], [121, 82], [119, 87]], [1.4, 2, 2, 1.6]), { ramp: IRON, rim: ['#ffd8a0'] });
    for (const [a, l] of [[-0.9, 9], [-0.2, 10], [0.5, 7], [-1.7, 6]]) P.line([[109 + Math.cos(a) * 3, 87 + Math.sin(a) * 3], [109 + Math.cos(a) * l, 87 + Math.sin(a) * l]], [1, 0.3], '#ffe08a');
    P.shade(0.5, '#0c0206', 66, 60);
  });

  // ---------------------------------------------------------------- BROOD TAMER: they mind the skull, and the fire
  scene('xTamer', [22, 18, 84], P => {
    const BN = ['#1c1210', '#3e2c22', '#76583c', '#b4946a', '#e4cc9c', '#fff6dc'], SK = ['#240e0c', '#5a2a1e', '#9c5838', '#d8905c', '#f8c48c', '#ffeec8'], RD = ['#0e0306', '#22060a', '#440c10', '#741a16', '#ac3420', '#e46c38'], LE = ['#0a0607', '#170d0e', '#2a1816', '#46291f', '#74482c', '#b88444'];
    P.back(['#120608', '#260a0c', '#44120e', '#6e2210', '#a44214', '#dc7a20', '#ffb848', '#ffe89c'], (x, y) => { const d = Math.hypot(x - 64, y - 54); return clamp(0.7 - Math.abs(d - 46) / 62, 0.06) + (fbm(x / 30, y / 20, 81) - 0.5) * 0.2; });
    P.light = { key: [0, -0.7, 0.66], amb: 0.05, pow: 0.78, rim: [0, -1], rc: ['#fff6c8', '#ffa030'], rw: 1.5 };
    // the whip, one loop of it behind the head, burning
    { const loop = []; for (let i = 0; i <= 44; i++) { const a = 1.05 - i / 44 * Math.PI * 2 * 0.97, r = 46 + i * 0.08; loop.push([64 + Math.cos(a) * r * 1.02, 56 + Math.sin(a) * r * 0.98]); } P.glow(64, 56, 72, '#ff7a20', { a: 0.4, steps: 5, bg: 1 });
      const N = P.tiny ? 26 : 44; for (const [k, c] of [[1, '#d8481a'], [0.72, '#ff8a28'], [0.42, '#ffd060']]) for (let i = 0; i < N; i++) { const [x, y] = at(loop, (i + 0.5) / N), a = Math.atan2(y - 56, x - 64), h = (9 + hash(i, 1, 6) * 9) * k * (P.tiny ? 1.1 : 1), w = (4.4 + hash(i, 2, 6) * 2) * k, b = a - 0.55, u = [-Math.sin(a), Math.cos(a)]; P.fill(S([[x + u[0] * w, y + u[1] * w], [x + Math.cos(a) * h * 0.55 + u[0] * w * 0.2, y + Math.sin(a) * h * 0.55 + u[1] * w * 0.2], [x + Math.cos(b) * h, y + Math.sin(b) * h, 1], [x - u[0] * w, y - u[1] * w], [x - Math.cos(a) * 2 * k, y - Math.sin(a) * 2 * k]]), c, { fig: 0 }); }
      const lead = [[86, 95], [102, 98], [112, 106], [112, 122]], tail = [[108, 72], [116, 58], [124, 46], [119, 34], [125, 24]]; for (const [w, c] of [[8, '#d8481a'], [5.4, '#ff8a28']]) P.line(tail, [w, w * 0.8, w * 0.5, w * 0.2], c); for (const l of [loop, lead]) { P.line(l, 4.4, '#ffb040'); P.line(l, 2.4, '#fff4c0'); } P.line(tail, [4.4, 3, 1], '#ffd060'); P.line(tail, [2.2, 1.4, 0.4], '#fff4c0'); }
    // the mane down both sides, hide and scale on the shoulders
    P.form(S(sym([[64, 86], [90, 92], [116, 104], [134, 130], [142, 190]])), { ramp: LE, tex: C.T.scales(8, 0.14), creases: [[[[96, 100], [104, 130], [104, 184]], 2.6, 4], [[[32, 100], [24, 130], [24, 184]], 2.6, 4]] });
    two((g, m) => { const h = P.form(g(S([[72, 34], [90, 46], [98, 70], [100, 96], [108, 124], [100, 150], [84, 128], [76, 100], [74, 70]])), { ramp: RD, cast: [m ? -2 : 2, 5, 0.6] }); P.fur(h, { ramp: RD, flow: (x, y) => 1.57 + (m ? 1 : -1) * (0.12 + Math.sin(y * 0.06) * 0.22), len: 26, wide: 3.4, every: 4, rag: 1, tone: 0.2, tip: 0.16, clump: 0.4, mess: 0.08 }); });
    // the neck, and what shows of her face: a jaw that does not move
    P.form(L([[64, 84], [64, 112]], [10, 13]), { ramp: SK.slice(0, 4), lit: -0.14, rim: false }); P.form(S(sym([[64, 58], [80, 62], [81.6, 76], [77, 90], [70, 98.6], [64, 100]])), { ramp: SK, puff: 0.55, rim: false, cast: [0, 6, 0.65], key: [0, 0.2, 0.98], pow: 0.72, bumps: [[64, 95, 7, 5, 3], [77, 80, 5, 4, 2, 0.4], [51, 80, 5, 4, 2, -0.4]], creases: [[[[79, 84], [74, 89], [72, 95]], 1.2, 1.6], [[[49, 84], [54, 89], [56, 95]], 1.2, 1.6]] });
    P.line(arc([[64, 87.4], [66.6, 86.8], [73, 87.8]]), 1.3, '#3a0c0c'); P.fill(S(sym([[64, 85], [66.4, 84.2], [71.4, 87, 1], [64, 87]])), '#9c2c20'); P.fill(S(sym([[64, 88, 1], [70.6, 88.2, 1], [66.6, 91], [64, 91.4]])), '#c44a30'); P.line(arc([[64, 93.6], [66.6, 93.2]]), 0.8, '#9c5838');
    two(g => { P.fill(g(S([[74, 78], [82.4, 73], [82, 80], [76, 84, 1]])), '#8c1c14', { a: 0.85 }); });          // (a stripe of paint on each cheek)
    // horns
    two((g, m) => { const a = [[82, 34], [98, 34], [112, 24], [116, 6]]; P.form(g(L(a, [7, 6.4, 4.4, 0.4])), { ramp: BN, cast: [0, 4, 0.5], creases: [0.12, 0.24, 0.36, 0.5, 0.63].map(t => { const [x, y, b] = at(a, t); return [g([[x - Math.sin(b) * 8, y + Math.cos(b) * 8], [x + Math.sin(b) * 8, y - Math.cos(b) * 8]]), 0.8, 2.4]; }) }); });
    // the skull, down over her eyes
    P.form(S(sym([[64, 21], [75, 23], [87, 31], [93, 43], [96, 55, 1], [91, 63], [84, 62], [80, 70, 1], [74, 73], [70, 78], [64, 79]])), { ramp: BN, puff: 0.55, cast: [0, 6, 0.75], bumps: [[79, 42, 13, 4, 6, -0.34], [49, 42, 13, 4, 6, 0.34], [64, 58, 6, 18, 4], [90, 56, 7, 3.6, 3, 0.4], [38, 56, 7, 3.6, 3, -0.4]], creases: [[[[64, 23], [63, 30], [65, 37]], 0.7, 2.4], [[[76, 25], [79, 31], [76, 35]], 0.6, 1.8], [[[72, 58], [75, 64], [73, 71]], 1.2, 2.4], [[[56, 58], [53, 64], [55, 71]], 1.2, 2.4]] });
    two(g => { P.fill(g(S([[69, 54], [71, 50, 1], [80, 45], [90, 41.6, 1], [91, 49], [86, 56], [78, 59], [71, 58]])), '#080304'); P.fill(g(S([[65.2, 62, 1], [68.4, 66], [68.6, 71], [65.4, 72]])), '#120708'); });
    gaze(P, 79.4, 50.6, 5.6, -0.24, ['#ff7a1c', '#ffc040', '#fffbe0'], 1); gaze(P, 48.6, 50.6, 5.6, 0.24, ['#ff7a1c', '#ffc040', '#fffbe0'], -1);
    // its teeth, hung round her mouth
    two(g => { for (const [x, y, w, tx, ty] of [[66.4, 77.4, 1.6, 66, 82], [70.4, 76, 1.7, 70.4, 82], [75, 72.6, 2.8, 77, 86], [80.6, 68, 1.9, 82.6, 76], [85.4, 62.6, 1.8, 87.4, 70]]) { const a = g([[x, y]])[0], b = g([[tx, ty]])[0]; tooth(P, a[0], a[1], w, b[0], b[1], { ramp: BN.slice(2), cast: [0, 1.6, 0.5], edge: '#3e2c22' }); } });
    // gold at the throat
    P.form(S(sym([[64, 104], [76, 101], [88, 95], [90, 101], [78, 109], [64, 113]])), { ramp: ['#3a1a08', '#8a5414', '#d89c30', '#ffe08a', '#fffbe0'], cast: [0, 3, 0.6] }); two(g => { for (const x of [70, 78]) P.form(g(L([[x, 109 - (x - 70) * 0.3], [x + 1, 121 - (x - 70) * 0.3]], [2.2, 0.4])), { ramp: BN, cast: [0, 2, 0.5] }); }); P.form(L([[64, 111], [64, 126]], [2.6, 0.4]), { ramp: BN });
    P.shade(0.5, '#0e0406', 64, 60);
  });

  // ---------------------------------------------------------------- THUNDER KNIGHT: the flash has come; the rest is on its way down
  scene('xKnight', [22, 20, 84], P => {
    const PL = ['#05070b', '#0c1017', '#182029', '#2a3644', '#4a5c6e', '#8498a8', '#dcecf4'], BL = ['#3c78d8', '#a4d8ff', '#ffffff'];
    P.back(['#06080e', '#0d131e', '#182334', '#283a50', '#40586f', '#688498', '#a0bcc8', '#ecfaff'], (x, y) => { const d = Math.hypot((x - 84) / 72, (y - 26) / 66); return clamp(0.86 - d * 0.56, 0.08) + (fbm(x / 34, y / 13, 91) - 0.5) * 0.4; });
    const bolt = (pts, k, o = {}) => { for (const [w, c, a] of [[4.6, '#2c5cb0', 0.5], [2.8, BL[1], 0.8], [1.4, BL[2], 1]]) P.line(pts.map(p => [p[0], p[1], 1]), w * k, c, Object.assign({ a }, o)); };
    if (!P.tiny) P.sparks(70, ['#688498', '#40586f'], { seed: 93, len: 16, ang: 1.9, mess: 0.06, a: 0.6 });
    P.light = { key: [0.35, -0.8, 0.5], amb: 0.05, pow: 0.78, rim: [0.35, -0.95], rc: ['#ffffff', '#88c0f0'], rw: 1.6 };
    // shoulders like doors
    P.form(S(sym([[64, 84], [96, 92], [126, 104], [140, 190]])), { ramp: PL }); const pd = []; two((g, m) => { for (const [dy, k] of [[22, 1.1], [11, 1.05], [0, 1]]) pd.push(P.form(g(S([[84, 92 + dy], [92, 78 + dy], [108, 72 + dy], [124, 76 + dy], [138, 92 + dy], [142, 108 + dy], [122, 104 + dy * 1.02], [102, 102 + dy]])), { ramp: PL, cast: [0, 4, 0.6], puff: 0.6 })); });
    // the gorget and the helm: a bell of iron, a keel down the front
    P.form(S(sym([[64, 80], [84, 80], [94, 92], [88, 106], [64, 112]])), { ramp: PL, cast: [0, 4, 0.6], creases: [[arc([[64, 97], [78, 95], [91, 89]]), 1, 3]] });
    const helm = P.form(S(sym([[64, 26], [76, 29], [87, 39], [91, 54], [91, 68], [86, 79], [75, 88], [64, 94, 1]])), { ramp: PL, puff: 0.65, cast: [0, 7, 0.7], creases: [[[[64, 58], [64, 96]], 1.6, -4], [[[82, 64], [79, 78], [70, 90]], 0.9, 2.4], [[[46, 64], [49, 78], [58, 90]], 0.9, 2.4]] });
    P.form(S(sym([[64, 45], [80, 41.6], [93, 37, 1], [94.6, 47], [80, 51], [64, 55.6, 1]])), { ramp: PL, cast: [0, 2, 0.6], puff: 0.7, lit: 0.05 }); two(g => { for (const [x, y] of [[71, 48.6], [80.4, 46], [89.6, 42.6]]) P.fill(g(E(x, y, 1.4)), '#8498a8'); });          // (the brow band)
    // one slit
    P.fill(S(sym([[64, 57, 1], [80, 52.4], [92, 48.4, 1], [90, 57], [79, 61], [64, 65.4, 1]])), '#020307'); P.glow(64, 58, 44, BL[0], { a: 0.75, steps: 6, ry: 22 }); P.fill(S(sym([[64, 59.4, 1], [79, 54.8], [89.6, 51, 1], [87.4, 55.4], [78, 59], [64, 63.4, 1]])), BL[1]); P.fill(S(sym([[64, 60.4, 1], [77, 56.4], [86, 53.4, 1], [76, 58.2], [64, 62.2, 1]])), '#ffffff');
    two(g => { for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r > 1 ? 1 : 0); i++) P.fill(g(E(70 + i * 4.8, 70 + r * 5 - i * 1.4, 1.2, 1.5)), '#030408'); });
    // the crest: an iron blade, and the bolt in it
    P.form(S(sym([[64, 16, 1], [67.4, 26], [68, 42], [64, 52, 1]])), { ramp: PL, cast: [0, 2, 0.5] });
    P.glow(66, 22, 46, BL[1], { a: 0.6, steps: 5 }); bolt([[118, -18], [104, -2], [110, 3], [90, 9], [95, 15], [79, 15], [82, 21], [64, 24]], 1.5); bolt([[110, 3], [121, 14], [117, 19], [127, 32]], 0.7); bolt([[95, 15], [104, 24], [101, 29], [108, 40]], 0.55); bolt([[90, 9], [80, 4], [76, -8]], 0.6);
    // and running down over him
    for (const [p, k] of [[[[65, 24], [72, 30], [70, 34], [79, 39], [78, 43]], 0.7], [[[63, 25], [56, 31], [58, 35], [47, 41], [44, 50]], 0.9], [[[58, 35], [64, 40]], 0.5], [[[44, 58], [40, 64], [44, 69], [38, 77], [27, 80], [23, 88], [10, 90]], 0.9], [[[44, 69], [50, 76], [48, 82]], 0.55], [[[27, 80], [20, 77], [14, 80]], 0.5], [[[88, 58], [85, 66], [89, 70], [84, 78]], 0.7], [[[89, 70], [97, 80], [104, 79], [110, 88], [120, 90]], 0.9], [[[104, 79], [112, 76]], 0.5]]) bolt(p, k);
    // the sword before him, point down
    P.form(G([[56, 120], [72, 120], [71, 190], [57, 190]]), { ramp: ['#1c2630', '#4a5c6e', '#98aebc', '#e4f4fa', '#ffffff'], cast: [0, 0, 0], creases: [[[[64, 118], [64, 190]], 2, 3]] }); P.form(L([[64, 100], [64, 118]], [4.4, 4.8]), { ramp: ['#0a0808', '#1e1614', '#3e2c24', '#6e5038'], cast: [0, 4, 0.6], creases: [0, 1, 2, 3, 4].map(i => [[[58, 100 + i * 3.6], [70, 103 + i * 3.6]], 0.6, 2]) }); P.form(E(64, 97, 7, 6.6), { ramp: PL, cast: [0, 3, 0.6] }); P.fill(E(64, 97, 3), BL[1]); P.fill(E(64, 97, 1.5), '#ffffff');
    P.form(S(sym([[64, 112], [84, 111.6], [101, 108, 1], [105, 114], [101, 121, 1], [84, 119], [64, 120]])), { ramp: PL, cast: [0, 4, 0.6] });
    P.shade(0.5, '#04060a', 66, 58);
  });

  // ---------------------------------------------------------------- TWO WHO STAYED: everyone else has gone. There is one light left, so they share it
  scene('xTwo', [19, 8, 90], P => {
    const OR = { sk: ['#2a0c08', '#6a2410', '#b44e1c', '#ee8a38', '#ffc478', '#fff0c8'], cl: ['#120606', '#260c08', '#48180c', '#7c3012', '#b8541c', '#f09040'], hr: ['#180806', '#3c140a', '#742c10', '#b8581c', '#f0a04c'], rc: ['#fff0c0', '#ffa848'] };
    const BU = { sk: ['#0a1024', '#1c3058', '#3a6094', '#74a4cc', '#b8dcec', '#f4fcff'], cl: ['#05070f', '#0a1122', '#14213e', '#223a64', '#3c6498', '#7cacd4'], hr: ['#0a0f20', '#1c2c4e', '#40608c', '#84acc8', '#dcf0f8'], rc: ['#f0fbff', '#88c0ec'] };
    P.back(['#07060a', '#0e0b10', '#1c1518', '#352522', '#5e4030', '#9a6c40', '#dca860', '#fff0c4'], (x, y) => { const d = Math.hypot((x - 64) * 1.25, (y - 78) * 0.8), m = Math.hypot(x - 64, y - 48); if (d > 40 && m < 57) return m > 55 ? '#4c4048' : noise(x / 10, y / 10, 3) > 0.62 ? '#322a32' : '#3a3139'; return Math.max(m < 57 ? 0.34 : 0, clamp(0.74 - d / 76, 0.05)) + (fbm(x / 30, y / 24, 101) - 0.5) * 0.12; });
    const one = (R, g, m) => { const sx = m ? -1 : 1, F = q => g(turn(q.map(p => [p[0] + 60.2, p[1] + 31, ...p.slice(2)]), 0.38, 63.6, 42));          // (a head looking right, bowed until the brow touches)
      P.light = { key: [0.6 * sx, 0.45, 0.62], amb: 0.05, pow: 0.82, rim: [0.8 * sx, 0.5], rc: R.rc, rw: 1.3 };
      P.form(g(S([[36, 82], [16, 88], [-8, 104], [-20, 190], [66, 190], [64, 122], [56, 104], [48, 92]])), { ramp: R.cl, creases: [[g([[20, 94], [14, 120], [18, 180]]), 2.6, 4.4], [g([[36, 96], [36, 124], [42, 180]]), 2.6, 4.4]], rim: false });
      P.form(g(S([[54, 25], [48, 15], [35, 11], [19, 17], [8, 33], [3, 58], [3, 82], [14, 98], [34, 100], [44, 88], [40, 60]])), { ramp: R.cl, rim: [R.cl[4]], cast: [0, 5, 0.5], creases: [[g([[44, 16], [24, 34], [16, 64], [18, 90]]), 2, 3.6], [g([[34, 14], [14, 40], [8, 72]]), 1.6, 3]] });
      P.fill(g(S([[55, 28], [44, 21], [32, 31], [26, 52], [28, 74], [38, 92], [50, 86], [52, 50]])), R.cl[0]);
      P.form(g(L([[40, 66], [34, 98]], [10, 13])), { ramp: R.sk.slice(0, 4), lit: -0.14, rim: false });
      P.form(S(F([[-16, -8], [-5, -4], [1.4, 2.4], [3.2, 9], [3.3, 13.4], [1.6, 17.2], [3.8, 21.6], [7.2, 26.8], [7.8, 29], [6, 30.8], [3.2, 31.8], [4.6, 34.2], [4.7, 36.2], [2.8, 37.6, 1], [4.4, 39.6], [3.9, 41.8], [1.8, 43.6], [3.2, 46.8], [2.4, 50.4], [-2, 52.4], [-10, 50.6], [-20, 43], [-26, 32], [-28, 12]])), { ramp: R.sk, puff: 0.5, cast: [0, 5, 0.6], creases: [[F([[-9, 17], [-4, 16], [0, 17.4]]), 1.4, 1.2]] });
      // the shut eye, the brow over it, the mouth
      P.form(S(F([[-9.4, 21], [-6, 17.6], [-1.6, 18.4], [-0.4, 21.4], [-4.6, 23]])), { ramp: R.sk, rim: false, edge: false, lit: 0.02 }); P.line(F([[-10.4, 20.6], [-7, 23], [-3, 23.4], [0, 21.4]]), [0.7, 1.6, 0.8], R.sk[0]); for (const x of [-8.4, -5.6, -3]) P.line(F([[x, 22.8], [x + 0.8, 25.4]]), 0.6, R.sk[0]);
      P.line(F([[-11, 14.6], [-6, 11.6], [0.6, 13.2]]), [0.6, 1.8, 1], R.hr[0]); P.line(F([[2.8, 37.7], [-0.6, 38], [-2.6, 39]]), 0.9, R.sk[0]); P.fill(E(...F([[3.6, 30.2]])[0], 1.1, 0.6, sx * 0.2), R.sk[0]);
      // hair, then the edge of the hood over it
      if (m) { for (const [a, w] of [[[[-14, -8], [-20, 8], [-22, 26], [-20, 44], [-24, 62]], 4], [[[-6, -6], [-14, 4], [-17, 20], [-16, 38], [-20, 56]], 3.2], [[[-1, -3], [-9, 3], [-13, 13], [-13, 26], [-16, 38]], 2]]) P.form(L(F(a), [0.5, w, w * 0.8, 0.4]), { ramp: R.hr, cast: [0, 2, 0.4], rim: false, creases: [[F(a), 0.5, 1.2]] }); }
      else { P.fur(P.form(S(F([[-1, -3], [-9, 2], [-14, 11], [-16, 24], [-18, 38], [-28, 44], [-30, 6], [-14, -9]])), { ramp: R.hr, rim: false, cast: [0, 2, 0.4] }), { ramp: R.hr, flow: () => 2.3, len: 9, wide: 1.8, every: 2.4, rag: 1, tone: 0.2, rim: false }); P.fur(P.form(S(F([[3, 45], [2.6, 51], [-2, 53.6], [-11, 52], [-20, 44], [-24, 34], [-18, 36], [-9, 44], [-2, 46.4]])), { ramp: R.hr, rim: false }), { ramp: R.hr, flow: () => 1.4, len: 5, wide: 1.3, every: 1.9, rag: 1, tone: 0.24, rim: false }); }
      P.form(g(L([[54, 23], [45, 19], [34, 28], [27, 48], [27, 70], [34, 88], [46, 99]], [0.6, 3.6, 4.4, 4.6, 4.6, 4.2, 3])), { ramp: R.cl, rim: [R.rc[1]], cast: [m ? -2 : 2, 3, 0.55], lit: 0.05 }); };
    one(OR, q => q, 0); one(BU, q => mir(q), 1);
    // the light, and four hands round it
    P.glow(64, 88, 48, '#ffe0a0', { a: 0.6, steps: 6 });
    two((g0, m) => { const g = pts => g0(pts.map(p => [p[0], p[1] - 8, ...p.slice(2)])), R = m ? BU : OR, sx = m ? -1 : 1; P.light = { key: [0.5 * sx, -0.7, 0.5], amb: 0.06, pow: 0.84, rim: [0.5 * sx, -0.8], rc: R.rc, rw: 1.2 }; P.form(g(S([[8, 140], [20, 118], [36, 108], [44, 114], [42, 134], [30, 160]])), { ramp: R.cl, rim: [R.cl[4]], cast: [2, 3, 0.5], creases: [[g([[24, 120], [34, 122], [42, 118]]), 1.4, 3]] }); P.form(g(S([[36, 110], [44, 102], [54, 104], [58, 114], [54, 124], [42, 126]])), { ramp: R.sk, rim: false, cast: [0, 3, 0.5] }); for (let i = 3; i >= 0; i--) P.form(g(L([[45, 107 + i * 4.6], [54, 104.6 + i * 4.8], [62.6 - i * 0.5, 104 + i * 4.8]], [2.6, 2.9, 2])), { ramp: R.sk, cast: [0, 1.4, 0.55], rim: false, lit: 0.08 - i * 0.03 }); P.form(g(L([[45, 106], [51, 100], [57, 97.6]], [2.8, 2.7, 1.9])), { ramp: R.sk, rim: false, cast: [0, 2, 0.5], lit: 0.12 }); });
    P.glow(64, 88, 20, '#fff0c0', { a: 0.9, steps: 5 }); P.fill(S(sym([[64, 76, 1], [66.4, 84], [70, 88.6], [66.6, 92], [64, 95, 1]])), '#ffe08a'); P.fill(S(sym([[64, 80, 1], [65.6, 86], [67.4, 89], [64, 93]])), '#ffffff'); for (const [a, l] of [[0, 15], [1.57, 13]]) P.line([[64 - Math.cos(a) * l, 88 - Math.sin(a) * l], [64, 88], [64 + Math.cos(a) * l, 88 + Math.sin(a) * l]], [0.2, 1.2, 0.2], '#fffbe0');
    P.shade(0.5, '#050409', 64, 64);
  });
})();
