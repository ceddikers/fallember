'use strict';
// THE PAINTINGS (2026-12-22): one scene per card, made with tools/cardpaint.js. Each keeps what makes its monster that monster (its sprite in js/foes) and
// is caught at one moment, close, lit from one place. Suits are told by the light: Blade burns red, Cup is gold, Leaf is a green wood, Stone is cold and grey.
(() => {
  const C = CardPaint, { S, G, E, L, M, SCENES, noise, fbm, hash, mix, rgb, clamp } = C;
  const scene = (id, small, paint) => (SCENES[id] = { small, paint });
  const turn = (pts, a, cx, cy, k = 1) => pts.map(p => { const x = (p[0] - cx) * k, y = (p[1] - cy) * k, c = Math.cos(a), s = Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c, ...p.slice(2)]; });
  // stone: cells with their own lean to the light, and dark joints between
  const rock = (n, sd = 1, dp = 0.2) => (x, y) => { const i = Math.floor(x / n), j = Math.floor(y / n); let a = 9, b = 9, id = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const d = Math.hypot((i + u + hash(i + u, j + v, sd)) * n - x, (j + v + hash(i + u, j + v, sd + 1)) * n - y) / n; if (d < a) { b = a; a = d; id = hash(i + u, j + v, sd + 2); } else if (d < b) b = d; } return (id - 0.5) * dp + (b - a < 0.09 ? -dp * 1.1 : b - a < 0.17 ? dp * 0.35 : 0); };
  const grit = (n, dp, sd = 3) => (x, y) => (noise(x / n, y / n, sd) - 0.5) * dp;

  // ---------------------------------------------------------------- BLADE 3, ASHWALKER: the hat brim hides his eyes; the coals he carries light him from below
  scene('b3', [22, 4, 84], P => {
    const HT = ['#0c0709', '#160d0f', '#241517', '#38211f', '#573229', '#7d4a34'], SK = ['#1c0c0c', '#3c1812', '#6e2c18', '#a84e24', '#dc8238', '#ffc062'], CL = ['#08060a', '#100b10', '#1b1218', '#2a1a20', '#40262a'], RD = ['#2a0808', '#4e0e0c', '#861c12', '#c03a18', '#ee6a24', '#ffb04a'];
    P.back(['#12070a', '#210a0c', '#3a0f0e', '#5e1810', '#8e2814', '#c4441a', '#ea7428', '#ffb04a'], (x, y) => { const g = clamp(1 - Math.hypot((x - 82) / 70, (y - 92) / 62)); return 0.08 + g * 0.62 + (fbm(x / 46 + 3, y / 13, 4) - 0.5) * 0.42 * (0.5 + g); });
    P.ridge(x => 98 + Math.sin(x * 0.07) * 5 + noise(x / 5, 1, 3) * 5, '#5a1610', { lit: '#ffb04a', lw: 1.2 });
    P.ridge(x => 108 + Math.sin(x * 0.05 + 2) * 6 + noise(x / 4, 4, 3) * 4, '#260a0c', { lit: '#c4441a' });
    P.sparks(44, ['#5e4a48', '#8a706a', '#b89c90'], { box: [-10, -20, 138, 128], seed: 5 });
    P.light = { key: [-0.35, 0.72, 0.6], amb: 0.06, pow: 0.86, rim: [0.85, -0.3], rc: ['#ffb04a', '#c4441a'], rw: 1.4 };
    // the cloak
    const cloak = P.form(S([[-6, 190], [0, 140], [14, 112], [36, 98], [64, 94], [92, 98], [114, 112], [128, 142], [134, 190]]), { ramp: CL, creases: [[[[30, 104], [24, 140], [20, 184]], 3, 5], [[[48, 108], [46, 150], [50, 184]], 3, 5], [[[92, 106], [98, 140], [100, 184]], 3, 5], [[[110, 120], [116, 150], [118, 184]], 2.5, 4]] });
    // his neck cloth, wound twice
    P.form(S([[38, 98], [44, 86], [64, 84], [86, 86], [92, 98], [86, 110], [64, 115], [44, 110]]), { ramp: RD.slice(0, 5), cast: [0, 5, 0.6], creases: [[[[40, 98], [54, 104], [74, 103], [91, 95]], 1.6, 3.5], [[[44, 90], [60, 95], [82, 92]], 1.3, 2.6], [[[48, 108], [62, 111], [80, 107]], 1.2, 2]] });
    // the face: only the lower half takes the light
    P.form(S([[46, 56], [64, 52], [84, 56], [86, 70], [82, 82], [74, 91], [65, 95], [56, 91], [49, 82], [45, 70]]), { ramp: SK, puff: 0.7, cast: [0, 3, 0.5], rim: false,
      bumps: [[64, 74, 4.2, 9, 5], [55, 77, 6, 5, 2.4], [75, 77, 6, 5, 2.4], [65, 91, 7, 4.5, 3.4], [64, 83.5, 7, 2.4, 1.6]], creases: [[[[57, 79], [53, 84], [54, 88]], 1, 1.8], [[[73, 79], [77, 84], [76, 88]], 1, 1.8]], tex: (x, y) => (y < 71 ? -0.55 : y < 74 ? -0.2 : 0) + (Math.abs(y - 72) < 2 ? 0 : 0) });
    P.line([[57, 86.2], [61, 85.4], [65, 86], [69, 85.4], [73, 86.4]], 0.9, '#3c1812'); P.line([[60, 88.6], [65, 89.4], [70, 88.6]], 0.7, '#6e2c18');
    P.fur(P.form(S([[50, 85], [57, 89], [65, 90], [74, 89], [81, 85], [77, 96], [70, 101], [65, 103], [59, 101], [53, 96]]), { ramp: ['#1a1010', '#3a2420', '#6a4236', '#a06a50', '#d8a078'], hide: 1, lit: 0.05 }), { ramp: ['#160c0e', '#2e1c1a', '#5a382e', '#946048', '#d09a70'], flow: (x, y) => 1.57 + (65 - x) * 0.03, len: 7, wide: 1, every: 1.7, rag: 1, tone: 0.35, rim: false });
    // eyes in the shade of the brim: two coals
    for (const [x, d] of [[55, 1], [75, -1]]) { P.fill(G([[x - 5, 68.4], [x + 5, 68], [x + 4, 71.4], [x - 4, 71.6]]), '#12070a'); P.fill(E(x + d, 69.8, 1.9, 1.3), '#ea7428'); P.dot(x + d, 69.6, '#fff2cc'); }
    // the hat: a wide tired brim and a tall bent crown, out through the top of the card
    P.form(S([[38, 50], [42, 22], [44, -4], [52, -15], [64, -11], [78, -18], [88, -6], [88, 22], [94, 48], [66, 54]]), { ramp: HT, out: 1, amb: 0.12, key: [0.7, 0.1, 0.6], tex: grit(5, 0.14), creases: [[[[62, -12], [66, 4], [63, 20]], 3.4, 6], [[[80, 0], [74, 16], [78, 34]], 2, 3]] });
    P.form(L([[39, 42], [64, 49], [93, 41]], [4, 4.4, 4]), { ramp: RD.slice(0, 4), key: [0.7, 0.1, 0.6], rim: ['#ea7428'], puff: 0.6 });
    P.form(S([[-12, 62], [6, 47], [34, 42], [64, 48], [94, 40], [122, 44], [141, 57], [124, 59], [96, 62], [66, 69], [36, 65], [8, 66]]), { ramp: HT, out: 1, amb: 0.1, cast: [0, 4, 0.65], key: [0.5, 0.35, 0.6], puff: 0.6, tex: grit(6, 0.16), bumps: [[64, 56, 30, 8, 3]], creases: [[[[2, 57], [30, 53], [64, 59], [98, 51], [128, 52]], 1.4, 1.6]] });
    // nicks burnt out of the brim, still glowing
    for (const [x, y] of [[18, 65], [101, 61], [44, 67]]) { P.fill(E(x, y, 3, 1.7), '#1a0a0c'); P.line([[x - 3, y - 1], [x, y - 2.2], [x + 3, y - 1]], 0.8, '#ea7428'); }
    // the coals, held up in a cage of iron, close to us
    P.glow(24, 108, 48, '#ff7a2a', { a: 0.55, steps: 6 });
    { const ch = rock(6.5, 31, 0), bed = E(24, 110, 17, 18);
      P.form(bed, { ramp: ['#1c0a0a', '#3a100c', '#7a1c10', '#c4441a', '#ff8a30', '#ffd070', '#fff6d8'], key: [0, 0.5, 0.8], amb: 0.12, pow: 0.34, rim: false, puff: 0.9, soft: 0.05, tex: (x, y) => (ch(x, y) < 0 ? 0.62 : (noise(x / 6, y / 6, 8) - 0.5) * 0.5) + (y - 110) * 0.008 }); }
    for (const k of [-14, -5, 5, 14]) P.line([[24, 90], [24 + k * 1.3, 101], [24 + k * 1.3, 119], [24, 130]], 1.7, '#12070a'); P.line([[7, 103], [24, 107], [41, 103]], 1.6, '#12070a'); P.line([[7, 118], [24, 122], [41, 118]], 1.6, '#12070a'); P.form(E(24, 91, 7, 3.4), { ramp: HT }); P.form(E(24, 130, 8, 4), { ramp: HT });
    P.line([[24, 90], [24, 84]], 1.6, '#12070a'); P.form(L([[17, 84], [24, 81], [31, 84]], [1.4, 1.6, 1.4]), { ramp: HT, rim: ['#ea7428'] });
    // his fist on the handle, the sleeve coming up from his side
    P.form(S([[44, 128], [36, 110], [36, 92], [44, 84], [54, 92], [58, 112], [58, 130]]), { ramp: CL, cast: [2, 3, 0.5], rim: ['#c4441a'], rimm: 0 });
    { const GL = ['#0c0709', '#1c1012', '#3a1c18', '#6e321e', '#b4552a', '#ee8a3a'];
      P.form(S([[27, 78], [40, 76], [48, 84], [46, 94], [36, 96], [27, 92]]), { ramp: GL, cast: [1, 2, 0.5], rim: false });
      for (let i = 0; i < 4; i++) P.form(L([[34 - i * 4.4, 77 + i * 0.5], [31.5 - i * 4.4, 83 + i * 0.4], [34 - i * 4.4, 89 + i * 0.2]], [2.5, 2.8, 2.3]), { ramp: GL, cast: [0.8, 0.8, 0.5], rim: false, lit: 0.06 }); }
    P.sparks(30, ['#ffe09a', '#ffb04a', '#ea7428'], { box: [0, 20, 70, 124], seed: 9 });
    P.shade(0.6, '#0c0508', 58, 70);
  });

  // ---------------------------------------------------------------- LEAF 4, FOGFANG: out of the mist, low, already on you
  scene('l4', [16, 14, 88], P => {
    const FU = ['#070d0e', '#0e191a', '#1a2a2b', '#2c4342', '#486360', '#72908a', '#abc6ba'], T = -0.16, f = q => turn(q, T, 60, 74), GR = ['#e8fff0', '#7affc4'];
    P.back(['#07130f', '#0b1f18', '#123226', '#1d4b3a', '#33705a', '#5f9f84', '#9cd2b4', '#dcf6de'], (x, y) => { const d = Math.hypot((x - 84) / 58, (y - 24) / 50); return clamp(0.96 - d * 0.62, 0.1) + (fbm(x / 30, y / 16, 2) - 0.5) * 0.24; });
    const trunk = (x, wd, c, l) => { P.fill(G([[x - wd, -32], [x + wd, -32], [x + wd * 1.2, 90], [x + wd * 1.7, 190], [x - wd * 1.6, 190], [x - wd * 1.1, 90]]), c, { fig: 0 }); if (l) P.line([[x + wd * 0.7, -32], [x + wd * 0.8, 60], [x + wd * 1.1, 130]], 1, l); };
    trunk(100, 3, '#33705a'); trunk(56, 2.6, '#2a604c'); trunk(120, 5, '#1d4b3a', '#33705a'); trunk(38, 4.4, '#184032', '#2a604c'); trunk(4, 9, '#0b1f18', '#1d4b3a');
    P.mist(30, 120, '#9cd2b4', 0.55, { seed: 3 });
    P.light = { key: [0.35, -0.75, 0.55], amb: 0.1, pow: 0.74, rim: [0.75, -0.7], rc: ['#dcf6de', '#7fc4a0'], rw: 1.5 };
    // the shoulders behind the head, hackles up
    const back = P.form(S([[30, 190], [26, 140], [34, 96], [52, 58], [74, 34], [98, 34], [116, 58], [128, 96], [138, 190]]), { ramp: FU.slice(0, 6), lit: -0.04, bumps: [[104, 84, 20, 30, 9, 0.3], [70, 80, 14, 34, 5, 0.4]] });
    P.fur(back, { ramp: FU, flow: (x, y) => Math.atan2(y - 150, x - 62) * (y < 60 ? 1 : 0) + (y >= 60 ? 1.2 + (x - 80) * -0.006 : 0), len: (x, y) => (y < 62 ? 16 : 12), wide: 2.8, every: 3.4, rag: 1, tone: 0.2, clump: 1, mess: 0.12, order: (x, y) => (y < 60 ? -y + 200 : y) });
    // the near paw, coming down
    P.fur(P.form(L([[104, 96], [108, 122], [102, 146], [98, 168]], [15, 12, 9, 10]), { ramp: FU, cast: [-4, 3, 0.5] }), { ramp: FU, flow: () => 1.75, len: 9, wide: 1.6, every: 3, rag: 1 });
    // ears laid back
    for (const [q, z] of [[[[78, 44], [96, 22], [106, 14, 1], [104, 34], [92, 54]], 1], [[[40, 46], [28, 26], [22, 12, 1], [38, 24], [54, 40]], 0]]) { const e = P.form(S(f(q)), { ramp: FU, cast: [0, 3, 0.4] }); P.fur(e, { ramp: FU, flow: () => (z ? -0.9 : -2.1), len: 7, wide: 1.2, every: 2.4, rag: 1, tone: 0.3 }); P.fill(S(f(z ? [[82, 44], [96, 27], [102, 20, 1], [99, 34], [91, 48]] : [[42, 43], [32, 28], [26, 18, 1], [37, 28], [48, 39]])), '#0a1213', { a: 0.75 }); }
    // the ruff round its jaw
    const ruff = P.form(S(f([[24, 58], [36, 46], [62, 40], [88, 46], [100, 60], [102, 84], [92, 108], [74, 124], [60, 130], [44, 122], [28, 104], [20, 80]])), { ramp: FU, cast: [2, 8, 0.6], lit: -0.02 });
    P.fur(ruff, { ramp: FU, flow: (x, y) => Math.atan2(y - 74, x - 58) + (y > 74 ? (x < 58 ? -0.35 : 0.35) : 0), len: 15, wide: 2.8, every: 3.4, rag: 1, tone: 0.2, tip: 0.12, clump: 1.1, mess: 0.1, order: (x, y) => Math.hypot(x - 58, y - 74) });
    // the open mouth and the lower jaw
    P.form(S(f([[44, 98], [50, 118], [56, 128], [64, 129], [72, 126], [76, 114], [80, 98]])), { ramp: FU, cast: [0, 5, 0.6], bumps: [[63, 124, 7, 5, 3]] });
    const maw = P.fill(S(f([[42, 88], [62, 94], [82, 88], [80, 104], [73, 117], [63, 121], [53, 117], [45, 104]])), (x, y) => (noise(x / 3, y / 3, 3) > 0.5 ? '#2a0a12' : '#1c070d'));
    P.form(S(f([[53, 116], [56, 104], [63, 100], [71, 104], [73, 115], [64, 119]])), { ramp: ['#4a1020', '#7c2032', '#b03c48', '#e07870'], creases: [[f([[63, 102], [63.6, 117]]), 1, 2]], rim: false, clip: maw });
    const fang = (x, y, wd, h, lean = 0) => P.form(G(f([[x - wd, y], [x + wd, y], [x + lean, y + h]])), { ramp: ['#b8b48c', '#ece6c4', '#fffdf0', '#ffffff'], edge: '#8a8460', key: [0.4, -0.3, 0.8], rim: false });
    fang(53, 120, 2.8, -14, -1.4); fang(72.5, 119, 2.8, -14, 1.4); for (const x of [58, 62.8, 67.5]) fang(x, 122, 1.9, -6);
    // the skull and muzzle
    const head = P.form(S(f([[62, 34], [78, 38], [90, 50], [93, 64], [86, 74], [82, 84], [82, 94], [76, 99], [63, 97], [49, 99], [42, 94], [42, 84], [38, 74], [31, 64], [34, 50], [46, 38]])), { ramp: FU, cast: [0, 5, 0.7], puff: 0.7, lit: 0.05,
      bumps: [[...f([[62, 76]])[0], 9, 26, 9, T], [...f([[45, 55]])[0], 11, 5, 5, T + 0.45], [...f([[79, 55]])[0], 11, 5, 5, T - 0.45], [...f([[49, 88]])[0], 8, 8, 6], [...f([[75, 88]])[0], 8, 8, 6], [...f([[62, 44]])[0], 9, 8, 3]],
      creases: [[f([[62, 38], [62, 58]]), 1.4, 2.2], [f([[36, 62], [48, 68], [54, 76]]), 2.4, 4.4], [f([[88, 62], [76, 68], [70, 76]]), 2.4, 4.4], [f([[52, 74], [58, 71], [66, 71], [72, 74]]), 0.9, 1.8], [f([[52, 79], [58, 76], [66, 76], [72, 79]]), 0.9, 1.8], [f([[62, 86], [62, 97]]), 1, 2]] });
    P.fur(head, { ramp: FU, flow: (x, y) => Math.atan2(y - 92, x - 61), len: 7, wide: 1.5, every: 2.6, tone: 0.14, tip: 0.08, clump: 0.8, mess: 0.12, order: (x, y) => Math.hypot(x - 61, y - 92), where: (x, y) => (Math.hypot(x - 61, y - 92) < 17 ? 0.25 : 1), rag: 1, rim: false });
    for (const [x, h] of [[46.5, 19], [77.5, 19]]) fang(x, 93, 3.8, h, x < 62 ? 1.6 : -1.6); for (const [x, h] of [[53.5, 8], [58.5, 6.5], [65.5, 6.5], [70.5, 8]]) fang(x, 95, 2.3, h);
    // the lip over the teeth, the nose
    P.line(f([[41, 88], [46, 96], [54, 96], [62, 93], [70, 96], [78, 96], [83, 88]]), 1.6, '#0a0f10');
    P.form(S(f([[53, 80], [62, 77], [71, 80], [71, 86], [66, 91], [62, 92], [58, 91], [53, 86]])), { ramp: ['#040708', '#0b1112', '#1a2526', '#3c5250', '#8fb0a4'], rim: false, key: [0.2, -0.9, 0.5], creases: [[f([[62, 86], [62, 92]]), 0.7, 1.2]] });
    P.fill(E(...f([[57.4, 86]])[0], 1.8, 1.3), '#010303'); P.fill(E(...f([[66.6, 86]])[0], 1.8, 1.3), '#010303');
    // the eyes
    for (const d of [-1, 1]) { const e = q => G(f(q.map(([x, y]) => [62 + d * x, y]))), c = f([[62 + d * 16.5, 63.2]])[0]; P.fill(e([[8, 66.5], [15, 59], [25, 57], [24, 65], [15, 69]]), '#040a0a'); P.glow(c[0], c[1], 13, '#3cffb0', { a: 0.6, steps: 4 }); P.fill(e([[10, 66], [16, 61], [23, 59.5], [21.5, 64.5], [15, 67]]), GR[1]); P.fill(e([[13.5, 65], [17, 62], [21, 61.4], [19, 64.4]]), GR[0]); P.fill(E(c[0], c[1], 0.9, 2.1, T), '#04201a'); }
    // whiskers of breath and mist along the ground
    P.mist(96, 150, '#7fb89a', 0.62, { seed: 7 }); P.glow(48, 116, 16, '#cdeedd', { a: 0.3, steps: 3, ry: 8 });
    P.sparks(16, ['#dcf6de', '#7fc4a0'], { seed: 4 });
    P.shade(0.62, '#030a08', 66, 62);
  });

  // ---------------------------------------------------------------- STONE 5, SPARRING GOLEM: it throws the first punch at you
  scene('s5', [10, 6, 96], P => {
    const ST = ['#14131a', '#24222a', '#3a373e', '#565254', '#7a746e', '#a39b8c', '#d0c6ae'], MO = ['#1a2414', '#2c3c1c', '#48602a', '#6e8a3c', '#9ab45a'], HO = ['#fff2cc', '#ffc062', '#ff7a2a'], R = rock(11, 4, 0.24), R2 = rock(8, 9, 0.2);
    P.back(['#16141c', '#23212b', '#36343f', '#504e58', '#747079', '#9d978f', '#c9bfa8', '#eee4c6'], (x, y) => { const d = Math.hypot((x - 92) / 74, (y - 18) / 66); return clamp(0.98 - d * 0.7, 0.06) + (fbm(x / 34, y / 14, 11) - 0.5) * 0.26; });
    // a quarry: cut steps going back
    const step = (a, b, n, sd) => x => a + Math.floor(hash(Math.floor((x + 40) / n), 3, sd) * 4) * b;
    P.ridge(step(56, 6, 15, 3), '#6c6870', { lit: '#c9bfa8', lw: 1.2, fade: ['#8d8890', 40] }); P.ridge(step(82, 7, 21, 8), '#403d48', { lit: '#747079', lw: 1.2, fade: ['#504e58', 40] });
    P.mist(70, 130, '#a39b8c', 0.5, { seed: 5 });
    P.light = { key: [0.45, -0.72, 0.52], amb: 0.1, pow: 0.8, rim: [0.7, -0.7], rc: ['#fff6da', '#d8ccae'], rw: 1.4 };
    // the body, far side to near
    P.form(S([[50, 60], [40, 72], [34, 96], [40, 118], [54, 116], [62, 90]]), { ramp: ST.slice(0, 5), tex: R });
    const body = P.form(S([[46, 190], [44, 130], [46, 84], [58, 58], [84, 44], [112, 50], [128, 70], [134, 110], [134, 190]]), { ramp: ST, puff: 0.8, tex: R, bumps: [[92, 82, 30, 18, 8, -0.1], [88, 128, 26, 26, 6]], creases: [[[[60, 92], [84, 102], [122, 94]], 2.4, 5], [[[92, 62], [90, 96]], 2, 3]] });
    // the far shoulder, moss on its top
    const sh = P.form(S([[92, 54], [104, 40], [122, 40], [138, 54], [140, 80], [126, 92], [106, 86], [94, 72]]), { ramp: ST, tex: R2, cast: [-3, 5, 0.6] });
    // its head, low between the shoulders, one lit slot for eyes
    const head = P.form(S([[60, 36], [64, 20], [74, 9], [90, 6], [103, 13], [109, 28], [108, 44], [102, 58], [92, 65], [74, 65], [64, 56]]), { ramp: ST, tex: R2, cast: [0, 6, 0.65], bumps: [[84, 32, 26, 6, 9, -0.05], [82, 55, 17, 7, 7], [66, 46, 6, 8, 3], [102, 45, 6, 8, 3]], creases: [[[[63, 40], [84, 42], [107, 38]], 3, 7], [[[70, 50], [83, 51.5], [98, 49]], 1.2, 3], [[[90, 8], [86, 20], [90, 30]], 1, 3]] });
    P.glow(82, 40, 20, HO[2], { a: 0.5, steps: 4 }); for (const [x, y] of [[74, 40], [92, 39.4]]) { P.fill(G([[x - 6, y - 2], [x + 6, y - 1.6], [x + 4.6, y + 2.2], [x - 4.6, y + 1.8]]), HO[2]); P.fill(G([[x - 4, y - 1], [x + 4, y - 0.8], [x + 3, y + 1.2], [x - 3, y + 1]]), HO[0]); }
    for (const [F, y0] of [[head, 20], [sh, 58]]) P.fur(F, { ramp: MO, flow: (x, y) => 1.4, len: 5, wide: 1.6, every: 2.2, rag: 1, tone: 0.5, where: (x, y) => clamp((y0 - y) / 12 + (noise(x / 6, y / 6, 3) - 0.35)), rim: ['#dcec9a'] });
    // the rune in its chest, lit through the stone
    P.glow(92, 104, 30, HO[2], { a: 0.42, steps: 5 }); for (const [wd, c] of [[4.4, '#8a2c10'], [2.8, HO[2]], [1.4, HO[0]]]) { P.line([[92, 88], [92, 122]], wd, c); P.line([[82, 94], [92, 102], [102, 94]], wd, c); P.line([[84, 114], [92, 108], [100, 114]], wd, c); }
    // the iron band it is chained with
    P.form(L([[42, 74], [80, 80], [134, 66]], [3.6, 3.8, 3.6]), { ramp: ['#0e0c12', '#1e1c26', '#3a3a48', '#6e7080', '#b4b6c0'], cast: [0, 3, 0.6], puff: 0.6 }); for (let i = 0; i < 7; i++) P.fill(E(50 + i * 13, 75.4 + (i < 3 ? i * 1.7 : 5 - (i - 2) * 2.4), 1.5), '#b4b6c0');
    // the arm comes straight at us: a short dark forearm and a fist as big as its chest
    P.form(S([[52, 78], [70, 84], [72, 110], [60, 128], [40, 118], [36, 92]]), { ramp: ST.slice(0, 5), tex: R, cast: [5, 4, 0.6] });
    const FK = rock(17, 21, 0.12);
    P.form(S([[0, 104], [4, 90], [16, 82], [40, 80], [56, 84], [65, 96], [66, 114], [58, 130], [40, 138], [18, 136], [4, 124]]), { ramp: ST, tex: FK, cast: [7, 7, 0.65], out: 1, puff: 0.5 });
    // four fingers folded over: the flat of each joint toward us, knuckles catching the light on top
    [[-1, 80, 16, 36], [14, 75, 17, 40], [30, 74, 17, 40], [46, 79, 16, 35]].forEach(([x, y, wd, ht], i) => {
      P.form(S([[x + 1, y + 6], [x + 5, y], [x + wd - 5, y - 1], [x + wd - 1, y + 5], [x + wd, y + ht - 5], [x + wd - 4, y + ht], [x + 4, y + ht + 1], [x, y + ht - 4]]), { ramp: ST, tex: FK, cast: [2, 3, 0.6], out: 1, puff: 0.75, lit: 0.08 - i * 0.01, creases: [[[[x + 1, y + 13], [x + wd / 2, y + 15], [x + wd - 1, y + 13]], 1.2, 3]], bumps: [[x + wd / 2, y + 6, wd / 2, 6, 3]] }); });
    P.form(S([[8, 118], [22, 108], [44, 107], [58, 112], [60, 122], [50, 129], [30, 131], [14, 129]]), { ramp: ST, tex: R2, cast: [1, 5, 0.65], lit: 0.12, puff: 0.7, creases: [[[[41, 108], [43, 129]], 1.2, 3]], bumps: [[50, 118, 9, 8, 3]] });
    // knocked-off chips and dust, thrown toward us
    for (const [x, y, r, a] of [[14, 60, 4, 0.4], [30, 52, 2.6, 1], [4, 72, 3, 2], [46, 60, 2, 0.2], [66, 124, 3, 0.7], [-6, 88, 3.4, 1.2], [22, 40, 1.8, 0]]) P.form(turn(G([[x - r, y - r * 0.6], [x + r * 0.4, y - r], [x + r, y + r * 0.3], [x - r * 0.2, y + r]]), a, x, y), { ramp: ST, out: 1, puff: 1.4 });
    for (const [a, b] of [[[8, 66], [2, 54]], [[24, 64], [22, 48]], [[40, 64], [44, 50]], [[60, 78], [68, 68]]]) P.line([a, b], [1.6, 0.4], '#eee4c6');
    P.sparks(30, ['#d0c6ae', '#a39b8c', '#fff6da'], { seed: 14, box: [-6, 30, 90, 130] });
    P.shade(0.62, '#0a0810', 66, 64);
  });
})();
