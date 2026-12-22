'use strict';
// THE PAINTINGS, new plain cards, part 2 (2026-12-22): Lamp-tail and Brazier Bearer (Cup), Cairn and Hollow Mail (Stone). See cardpaint.js for how they are made.
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp } = C, { scene, turn, scales, grit, tooth, cracks, HOT, gaze } = C.T;
  const along = (a, t) => { const q = C.curve(a, false), i = Math.max(0, Math.min(q.length - 2, Math.floor(t * (q.length - 1)))), b = q[i + 1]; return [q[i][0], q[i][1], Math.atan2(b[1] - q[i][1], b[0] - q[i][0])]; };
  // a limb along points, a width at each, with round ends (CardPaint.L folds its ends over themselves, which shows on something as thick as a finger)
  const L = (pts, w) => { if (typeof w === 'number') w = [w, w]; const c = C.curve(pts, false), n = c.length, l = [], r = [], cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const T = cum[n - 1] || 1, wa = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); };
    for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = wa(cum[i] / T), x = (b[1] - a[1]) / m * q, y = -(b[0] - a[0]) / m * q; l.push([c[i][0] + x, c[i][1] + y]); r.push([c[i][0] - x, c[i][1] - y]); }
    const cap = (i, j, q) => { const d = Math.atan2(c[i][1] - c[j][1], c[i][0] - c[j][0]), o = []; for (let k = 1; k < 10; k++) { const t = d - Math.PI / 2 + k / 10 * Math.PI; o.push([c[i][0] + Math.cos(t) * q, c[i][1] + Math.sin(t) * q]); } return o; };
    return [...l, ...(w[w.length - 1] > 0.8 ? cap(n - 1, n - 2, w[w.length - 1]) : []), ...r.reverse(), ...(w[0] > 0.8 ? cap(0, 1, w[0]) : [])]; };
  // a fan of skin on bones: from b out to each tip, the hem hollowed between them
  const fan = (P, b, tips, o, bone) => { const pts = [[b[0], b[1], 1]]; tips.forEach((t, i) => { pts.push([t[0], t[1], 1]); const n = tips[i + 1]; if (n) { const mx = (t[0] + n[0]) / 2, my = (t[1] + n[1]) / 2; pts.push([mx + (b[0] - mx) * (o.hem || 0.16), my + (b[1] - my) * (o.hem || 0.16)]); } }); P.form(S(pts), o); for (const t of tips) P.form(L([[b[0], b[1]], [(b[0] + t[0]) / 2 + (o.bow || 0) * (t[1] - b[1]), (b[1] + t[1]) / 2 - (o.bow || 0) * (t[0] - b[0])], [t[0], t[1]]], [o.bw || 1.7, (o.bw || 1.7) * 0.7, 0.4]), { ramp: bone, out: o.out, rw: 0.8 }); };

  // ---------------------------------------------------------------- CUP 2, LAMP-TAIL: it brings its own light round to see you by
  scene('cLamp', [17, 11, 94], P => {
    const B = ['#04060b', '#090e16', '#111b26', '#1f2c34', '#4a4234', '#a87436', '#ffce74'], FN = ['#1c0b0e', '#441a10', '#7c3410', '#b45616', '#e08826', '#ffc864'], LX = 92, LY = 40;
    P.back(['#120a0d', '#28130f', '#4c2510', '#7e4412', '#b46a1a', '#e29a30', '#ffc866', '#ffeeb4'], (x, y) => { const d = Math.hypot(x - LX, (y - LY) * 1.05); return 0.95 - d / 126 + (fbm(x / 40, y / 11, 23) - 0.5) * 0.3; });
    // the others, far off, each with its own lamp
    for (const [x, y, k, m, c] of [[70, 17, 0.9, 1, '#a4641e'], [107, 104, 1.05, -1, '#5e2e12'], [109, 60, 0.6, -1, '#a8661e']]) { const q = a => a.map(p => [x + p[0] * k * m, y + p[1] * k, ...p.slice(2)]); for (const t of [[-9, -5], [-10, 1], [-8, 6]]) P.line(q([[-1, 1], t]), 0.7 * k, c); P.fill(S(q([[-1, 1, 1], [-9, -5, 1], [-8, -2], [-10, 1, 1], [-8, 3], [-8, 6, 1]])), c, { fig: 0, a: 0.7 }); P.line(q([[3, 2], [-2, 4], [-3, 10], [3, 14], [10, 9], [10, -2], [5, -7], [3.4, -4]]), [3.4 * k, 3.6 * k, 3 * k, 1.8 * k, 1.2 * k, 0.6], c); P.fill(S(q([[-3, 0], [1, -1], [7, 3, 1], [1, 5], [-3, 5]])), c, { fig: 0 }); const l = q([[3.6, -2.6]])[0]; P.glow(l[0], l[1], 13 * k, '#ffc060', { a: 0.8, steps: 3 }); P.fill(E(l[0], l[1], 2.3 * k), '#ffe49c', { fig: 0 }); P.fill(E(l[0], l[1], 1.4 * k), '#ffffff', { fig: 0 }); }
    P.light = { key: [0.62, -0.5, 0.5], amb: 0.02, pow: 0.78, rim: [0.7, -0.7], rc: ['#fff2c0', '#ffb040'], rw: 1.4 };
    const lights = (a, n, r0, r1, t0, t1, o = {}) => { for (let i = 0; i < n; i++) { const p = along(a, t0 + (t1 - t0) * i / (n - 1)), r = r0 + (r1 - r0) * i / (n - 1); P.glow(p[0], p[1], r * 4.4, '#ffa030', { a: 0.6, steps: 3, on: 1 }); P.fill(E(p[0], p[1], r * 1.3, r * 0.9, p[2]), '#ffc048', o); P.fill(E(p[0], p[1], r * 0.8, r * 0.5, p[2]), '#fffbe0', o); } };
    // the tail: down under everything, up the far side, over the top, and the lamp let down in front of its face
    const TL = [[60, 176], [98, 150], [115, 112], [121, 66], [117, 22], [106, -8], [90, -14], [82, -2], [86, 14], [LX, 28]], TW = [20, 15, 11, 8.6, 6.6, 5, 3.8, 3, 2.4, 1.8];
    P.form(L(TL, TW), { ramp: B, out: 1, puff: 0.9 }); lights(TL, 9, 1.9, 0.9, 0.34, 0.9, { out: 1 });
    // fins, the light coming through them
    const fin = (b, tips, o = {}) => fan(P, b, tips, Object.assign({ ramp: FN, puff: 0.25, amb: 0, pow: 0.2, rim: ['#ffdc88', '#f0a838'], rw: 0.7, out: 1, tex: (x, y) => clamp(0.9 - Math.hypot(x - LX, y - LY) / 160 - 0.2 * clamp(1 - Math.hypot(x - 42, y - 72) / 46)) + (noise(x / 3, y / 6, 7) - 0.5) * 0.14 }, o), B);
    fin([44, 66], [[-4, 30], [10, 4], [30, -10], [48, 2], [62, 26]]);
    // the neck, coming up out of the coil
    const warm = k => (x, y) => clamp(0.34 - Math.hypot(x - LX, y - LY) / 150) * k, NK = [[80, 190], [40, 158], [26, 122], [34, 94], [50, 76]], neck = P.form(L(NK, [30, 28, 23, 20, 18]), { ramp: B, cast: [4, 4, 0.5], puff: 0.9, lit: -0.16 });
    lights(NK, 5, 2.4, 1.8, 0.34, 0.86);
    fin([40, 80], [[-13, 50], [-14, 72], [-11, 94], [2, 114], [20, 122]], { cast: [2, 4, 0.5] });
    // the head: long and flat, shut on its teeth
    P.form(S([[40, 88], [56, 93], [74, 93], [90, 91], [98, 92], [97, 97], [84, 101], [66, 105], [48, 104], [34, 94]]), { ramp: B, cast: [1, 4, 0.6], lit: -0.05 });
    for (const [a, w] of [[[[92, 97], [96, 108], [90, 120], [94, 132]], 1.4], [[[84, 101], [84, 112], [76, 122]], 1.2]]) P.line(a, [w, w * 0.7, 0.4], '#e29a30');
    P.fill(S([[44, 86], [70, 88], [98, 87], [98, 93], [74, 95], [50, 94]]), '#1c0a08');
    for (const [x, h] of [[94, 8], [86, 6], [77, 9], [68, 6], [60, 7]]) tooth(P, x, 94, 1.4, x + 1.6, 94 - h);
    const head = P.form(S([[24, 78], [30, 62], [44, 54], [58, 53], [70, 58], [82, 67], [93, 75], [102, 81], [102.6, 87], [92, 89], [76, 88], [62, 90], [50, 97], [38, 104], [26, 96]]), { ramp: B, key: [0.5, -0.76, 0.42], puff: 0.72, lit: 0.05, tex: warm(1.1), cast: [2, 5, 0.6], bumps: [[60, 60, 16, 4, 4, 0.5], [46, 84, 12, 12, 4], [88, 80, 12, 4, 3, 0.6]], creases: [[[[97, 84], [80, 81], [64, 84], [52, 93]], 0.9, 2.4], [[[42, 62], [34, 78], [40, 98]], 1.6, 3.6], [[[36, 66], [29, 80], [32, 96]], 1, 2.4]] });
    for (const [x, h] of [[96, 8], [89, 11], [81, 7], [73, 10], [65, 6]]) tooth(P, x, 87.6, 1.6, x - 1, 87.6 + h);
    P.fill(E(95, 80, 1.5, 0.9, 0.7), '#04060b');
    P.fill(S([[50, 66], [60, 62], [74, 68], [78, 74], [66, 76], [54, 73]]), '#04060b', { a: 0.8 }); gaze(P, 66, 70.4, 6.8, 0.36, ['#ff8a20', '#ffd040', '#fffbe0'], -1);
    lights([[60, 82], [53, 85], [48, 91]], 3, 1.7, 1.2, 0, 1);
    // the lamp
    P.glow(LX, LY, P.tiny ? 34 : 46, '#ffb040', { a: 0.7, steps: 6 }); P.glow(LX, LY, 20, '#ffe8a0', { a: 0.8, steps: 4 });
    P.form(E(LX, LY, 10.4, 11), { ramp: ['#d87818', '#ffa830', '#ffcc58', '#fff0a8', '#fffdf0'], key: [0, 0, 1], amb: 0, pow: 1, rim: false, edge: '#b05c14', puff: 0.9 });
    P.fill(S([[LX, LY - 9, 1], [LX + 4.6, LY], [LX + 2.4, LY + 7], [LX - 2.4, LY + 7], [LX - 4.6, LY]]), '#ffffff');
    for (const k of [-1, 0, 1]) P.form(L([[LX, 27], [LX + k * 10, 32], [LX + k * 11, 40 + Math.abs(k) * 2 - (1 - Math.abs(k)) * 7]], [2, 1.6, 0.4]), { ramp: B });
    P.sparks(P.tiny ? 8 : 34, ['#fff0b8', '#ffc048'], { seed: 52, box: [-6, -10, 134, 124] }); P.shade(0.5, '#0c0507', 70, 58);
  });

  // ---------------------------------------------------------------- CUP 3, BRAZIER BEARER: he carries the fire so the small ones need not
  scene('cFire', [20, 14, 90], P => {
    const SC = ['#09070a', '#141015', '#231b20', '#3c2c2e', '#6e4634', '#c07c3c', '#ffd27c'], CL = ['#20100e', '#4a2618', '#844c2c', '#c4824a', '#f0bc78', '#fff0c4'], IR = ['#07060a', '#121016', '#231f26', '#3e343a', '#76564a', '#d89458'], WR = ['#1a0f0c', '#3a2318', '#6a4428', '#a87440', '#e8b46c'], FR = ['#7a1a08', '#c43c0c', '#f0701a', '#ffa232', '#ffd36a', '#fff6cc'], FX = 97;
    P.back(['#140a0c', '#2a110d', '#50210e', '#844012', '#ba691c', '#e89a34', '#ffc864', '#fff2c0'], (x, y) => { const d = Math.hypot((x - FX) * 0.9, y - 44); return 0.96 - d / 122 + (fbm(x / 36, y / 12, 37) - 0.5) * 0.26; });
    P.ridge(x => 96 - noise(x / 12, 1, 9) * 16, '#50210e', { fade: ['#ba691c', 40] });
    P.light = { key: [0.85, -0.12, 0.5], amb: 0.03, pow: 0.78, rim: [0.95, -0.3], rc: ['#fff2c0', '#ff9a30'], rw: 1.6 };
    // shoulders like a hill, sewn over with shed scales
    const mantle = P.form(S([[-16, 190], [-14, 122], [-4, 98], [16, 84], [44, 80], [72, 86], [98, 98], [116, 116], [130, 190]]), { ramp: SC, puff: 0.7, tex: scales(11, 0.2, 0.1) });
    // the hood, and the clay face in it
    P.form(S([[40, 8], [56, 10], [70, 22], [77, 42], [76, 64], [68, 86], [50, 98], [28, 95], [14, 80], [8, 58], [11, 34], [23, 16]]), { ramp: SC, puff: 0.7, cast: [0, 6, 0.6], tex: scales(8.4, 0.2, -0.12) });
    P.fill(S([[46, 24], [62, 26], [72, 40], [73, 62], [64, 84], [50, 90], [35, 82], [27, 62], [29, 40]]), '#060405');
    const mask = P.form(S([[48, 28], [61, 30], [69, 42], [70, 56], [66, 72], [57, 84], [48, 86], [38, 79], [31, 63], [32, 44], [38, 33]]), { ramp: CL, puff: 0.7, bumps: [[59, 62, 5, 13, 4], [50, 48, 16, 4, 4, 0.04]], key: [0.8, 0.05, 0.6], lit: 0.06, tex: (x, y) => clamp((x - 44) / 90, 0, 0.3) + (Math.abs(x - 55.5 - (y - 40) * 0.05) < 2.6 && y < 53 ? -0.3 : 0), creases: [[[[40, 66], [45, 73], [45, 80]], 1.2, 1.7], [[[66, 66], [63.6, 73], [62, 80]], 1.1, 1.5], [[[36, 40, 1], [40, 44, 1], [38, 48, 1], [42, 52]], 0.6, 2.4]] });
    P.fill(S([[31, 54], [44, 51.6], [58, 51.4], [70, 53], [69, 60.6], [58, 60], [44, 60.6], [32, 62]]), '#070304', { clip: mask });
    gaze(P, 46, 56.4, 5.6, 0.12, ['#ff7a2a', '#ffb040', '#fff6d8'], -1); gaze(P, 63, 56, 4.6, -0.1, ['#ff7a2a', '#ffb040', '#fff6d8'], 1);
    for (const [x, h] of [[49, 5], [53.4, 6], [57.8, 5.4]]) P.line([[x, 74], [x, 74 + h]], 1.4, '#140807');
    // the iron
    const top = 78, bw = 32; P.glow(FX, 60, 70, '#ff8a28', { a: 0.5, steps: 6 });
    P.form(E(FX, top, bw + 1, 7), { ramp: IR, rim: false }); P.fill(E(FX, top - 0.5, bw - 2, 5), '#ff8a28'); P.fill(E(FX, top, bw - 8, 3.4), '#ffd36a');
    // the fire
    const fl = P.form(S([[72, 79], [74, 66], [82, 52], [83, 34, 1], [89, 42], [91, 18], [88, -4, 1], [98, 6], [102, -28, 1], [109, 0], [112, 18], [120, 4, 1], [121, 30], [125, 42], [132, 34, 1], [129, 58], [125, 79], [98, 83]]), { ramp: FR, out: 1, lit: 0.05, rim: false, edge: '#a82c0a', amb: 0.2, pow: 0.4, key: [0, 0.3, 1] });
    P.fur(fl, { ramp: FR, flow: (x, y) => -1.57 + (x - FX) * 0.012 + Math.sin(y / 9 + x / 14) * 0.24, len: 22, wide: 4.4, every: 4.4, rag: 1, tone: 0.24, tip: -0.2, clump: 0.5, mess: 0.08, out: 1, order: (x, y) => -y, rim: false });
    const tongue = (k, dy) => S([[FX - 21 * k, 81], [FX - 21 * k, 72], [FX - 15 * k, 80 - 24 * k], [FX - 12 * k, 78 - 44 * k, 1], [FX - 6 * k, 78 - 34 * k], [FX - 1 * k, 78 - 52 * k], [FX + 4 * k, 78 - 78 * k, 1], [FX + 8 * k, 78 - 48 * k], [FX + 11 * k, 78 - 36 * k], [FX + 17 * k, 78 - 52 * k, 1], [FX + 20 * k, 78 - 24 * k], [FX + 22 * k, 72], [FX + 21 * k, 81]]);
    for (const [k, r, e] of [[1.08, ['#f0701a', '#ffa232', '#ffc04a', '#ffd36a'], 4.4], [0.72, ['#ffb03c', '#ffd36a', '#ffe896', '#fff6cc'], 3.6]]) P.fur(P.form(tongue(k), { ramp: r, rim: false, edge: false, amb: 0.3, pow: 0.4, key: [0, 0.2, 1] }), { ramp: r, flow: (x, y) => -1.57 + (x - FX) * 0.012 + Math.sin(y / 8 + x / 11) * 0.2, len: 16, wide: 3.6, every: e, rag: 1, tone: 0.3, tip: -0.1, clump: 0.4, mess: 0.06, order: (x, y) => -y, rim: false }); P.fill(tongue(0.42), '#fffdf0');
    // the pot: a deep round basket of iron, the coals showing through its sides
    const pot = P.form(S([[FX - bw - 1, top], [FX - 16, top + 4.6], [FX, top + 6], [FX + 16, top + 4.6], [FX + bw + 1, top], [FX + bw - 1, top + 16], [FX + 20, top + 32], [FX, top + 39], [FX - 20, top + 32], [FX - bw + 1, top + 16]]), { ramp: IR, cast: [-3, 5, 0.6], out: 1, key: [-0.3, -0.7, 0.6], rim: false });
    for (let i = -3; i < 4; i++) { const x = FX + Math.sin(i * 0.36) * 30, w = 2.9 * Math.cos(i * 0.36), a = L([[x, top + 13.5 - i * i * 0.3], [FX + (x - FX) * 0.9, top + 25 - i * i * 0.5]], [w, w * 0.8]); P.glow(x, top + 19, 9, '#ff7a20', { a: 0.5, steps: 3, on: 1 }); P.fill(a, '#c43c0c', { clip: pot }); P.fill(L([[x, top + 14.5 - i * i * 0.3], [FX + (x - FX) * 0.9, top + 24 - i * i * 0.5]], [w * 0.62, w * 0.5]), i % 2 ? '#ffa232' : '#ffd36a', { clip: pot }); }
    P.form(S([[FX - bw - 3, top - 3, 1], [FX - 17, top + 2.4], [FX, top + 4], [FX + 17, top + 2.4], [FX + bw + 3, top - 3, 1], [FX + bw + 2, top + 4, 1], [FX + 17, top + 9], [FX, top + 10.6], [FX - 17, top + 9], [FX - bw - 2, top + 4, 1]]), { ramp: IR, out: 1, cast: [0, 3, 0.6], rim: ['#ffd36a', '#f0701a'], key: [0, -0.9, 0.5] });
    for (let i = -3; i < 4; i++) P.fill(E(FX + i * 9.6, top + 6.9 - i * i * 0.5, 1.4), '#d89458');
    // the arm round it, wrapped to the fingers
    const arm = [[-6, 134], [22, 126], [48, 118], [66, 108]]; P.form(L(arm, [17, 14, 10, 7.4]), { ramp: WR, cast: [0, 5, 0.6], creases: [0, 1, 2, 3, 4, 5].map(i => { const p = along(arm, 0.3 + i * 0.12), w = 14 - i * 1.4; return [[[p[0] - 4, p[1] - w], [p[0] + 3, p[1]], [p[0] + 1, p[1] + w]], 0.9, 2.6]; }) });
    for (let i = 0; i < 4; i++) P.form(L([[64 + i * 1, 101 + i * 5.4], [74 + i, 98 + i * 5.4], [82 + i * 1.4, 101 + i * 5.2]], [3.6, 3.4, 2.6]), { ramp: WR, cast: [0, 2, 0.6], rim: false }); P.form(L([[62, 104], [66, 94], [72, 88]], [4, 3.6, 2.8]), { ramp: WR, cast: [1, 2, 0.5], rim: false });
    P.sparks(P.tiny ? 10 : 46, ['#fff6cc', '#ffc048', '#ff8a30'], { seed: 63, box: [-6, -26, 140, 100] }); P.shade(0.5, '#0c0506', 72, 56);
  });

  // ---------------------------------------------------------------- STONE 2, CAIRN: somebody piled it up to mark the way. It has been looking for them since
  scene('sCairn', [18, 12, 92], P => {
    const ST = ['#07090f', '#10151e', '#1e2632', '#333e4d', '#566474', '#8896a4', '#c8d6de'], FS = ['#4c6478', '#86a2b4', '#c4dae4', '#f4fcff'], MO = ['#090e0e', '#111a18', '#1c2a26', '#2e4036', '#4c624e'], BL = ['#2c6cc8', '#8cc8ff', '#ffffff'];
    P.back(['#07090f', '#0e121c', '#192130', '#2a3546', '#465466', '#74838f', '#aebcc4', '#e8f0f0'], (x, y) => { const d = Math.hypot((x - 64) / 70, (y - 34) / 64); return clamp(0.98 - d * 0.62, 0.08) + (fbm(x / 40, y / 10, 131) - 0.5) * 0.36; });
    P.ridge(x => 86 - Math.max(0, 40 - Math.abs(x - 8) * 0.9) - noise(x / 6, 1, 5) * 6 - Math.max(0, 34 - Math.abs(x - 122)) * 0.9, '#2a3546', { lit: '#74838f', lw: 1, fade: ['#465466', 50] });
    // the others, out on the ridges, and awake
    const small = (x, y, k) => { let v = y; for (const [w, h] of [[9, 4], [7, 3.4], [7.6, 3.6], [5, 3], [3, 2.4]]) { P.fill(E(x + (hash(w * 3, x, 3) - 0.5) * 3 * k, v - h * k, w * k, h * k * 0.92), '#10151e', { fig: 0 }); v -= h * 1.9 * k; if (w === 7.6) for (const s of [-2.6, 2.6]) P.fill(E(x + s * k, v + 0.6 * k, 1.1 * k, 0.7 * k), '#8cc8ff', { fig: 0 }); } };
    small(8, 104, 0.95); small(120, 105, 1.05); P.mist(70, 124, '#74838f', 0.5, { bg: 1, seed: 8 });
    P.light = { key: [-0.35, -0.82, 0.45], amb: 0.05, pow: 0.78, rim: [-0.3, -0.95], rc: ['#f4fcff', '#a0b4c0'], rw: 1.5 };
    // a stone: hard corners, a flat top that takes the light, layers along it, a crack or two
    const stone = (pts, sd, o = {}) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const w = x1 - x0, h = y1 - y0, sl = o.sl || 0, cr = [];
      for (let i = 0; i < (o.n || 3); i++) { const y = y0 + h * (0.42 + i * 0.2), a = x0 + w * (0.05 + hash(i, sd, 1) * 0.55), b = a + w * (0.16 + hash(i, sd, 2) * 0.26), c = (a + b) / 2; cr.push([[[a, y + (a - x0 - w / 2) * sl], [c, y + (hash(i, sd, 3) - 0.5) * 4 + (c - x0 - w / 2) * sl], [b, y + (b - x0 - w / 2) * sl]], 0.8, 2.4]); }
      for (let i = 0; i < (o.k == null ? 2 : o.k); i++) { const x = x0 + w * (0.2 + hash(i, sd, 4) * 0.6); const g = hash(i, sd, 7) > 0.5 ? 1 : -1; cr.push([[[x, y0 + 1, 1], [x + g * h * 0.24, y0 + h * 0.26, 1], [x + g * h * 0.1, y0 + h * 0.46, 1], [x + g * h * 0.5, y0 + h * 0.7]], 0.6, 2.2]); }
      return P.form(S(pts.map(p => [p[0], p[1], p[2] == null ? 1 : p[2]])), Object.assign({ ramp: ST, puff: 0.55, cast: [0, 5, 0.72], castc: '#04060b', creases: cr, soft: 0.16, tex: (x, y) => { const f = (y - y0 - (x - x0 - w / 2) * sl) / h, t = (o.tb || 0.26) + (noise(x / 7, sd, 4) - 0.5) * (o.tb || 0.26) * 0.9; return (f < t ? 0.16 : -0.05) + (noise(x / 9 + sd, y / 3.4, sd) - 0.5) * 0.2; } }, o)); };
    const lamp = (x, y, r, a) => P.glow(x, y, r, BL[0], { a, steps: 4, on: 1 });
    P.fill(S([[30, 46], [98, 46], [104, 64], [98, 84], [88, 110], [42, 110], [32, 84], [24, 64]]), '#04060a');
    // from the ground up
    stone([[-16, 118], [4, 106], [34, 101], [66, 104], [96, 100], [126, 106], [144, 120], [144, 190], [-16, 190]], 5, { n: 5, k: 3, tb: 0.07 });
    stone([[24, 90], [40, 85], [66, 86], [90, 84], [104, 89], [108, 97], [98, 106], [72, 109], [44, 108], [26, 102], [20, 96]], 7, { n: 2 });
    stone([[12, 66], [26, 62], [44, 66], [54, 74], [52, 83], [36, 87], [18, 84], [9, 76]], 11, { n: 2, k: 1 }); stone([[116, 65], [102, 61], [86, 66], [75, 73], [76, 83], [92, 87], [110, 83], [120, 74]], 13, { n: 2, k: 1 });
    stone([[58, 56], [70, 55], [75, 66], [78, 78], [72, 86], [58, 87], [51, 80], [54, 68]], 17, { n: 2, k: 1, lit: 0.06 });
    // the brow: the heaviest one, hanging out over the eyes
    stone([[2, 44], [14, 34], [36, 28], [66, 31], [94, 27], [116, 32], [126, 42], [120, 52], [98, 57], [76, 63], [64, 66], [52, 63], [30, 58], [8, 53]], 33, { n: 3, k: 3, puff: 0.65, lit: 0.03 });
    stone([[32, 10], [52, 5], [78, 8], [98, 14], [99, 24], [84, 31], [54, 33], [34, 29], [27, 19]], 23, { sl: 0.08, n: 2 });
    stone([[48, -8], [62, -18], [80, -20], [90, -11], [88, 1], [72, 8], [54, 6], [45, 0]], 29, { sl: -0.12, n: 2, k: 1, out: 1 });
    // frost hanging off the brow, moss in the joints
    for (const [x, y, l] of [[14, 56, 7], [20, 57, 12], [25, 58, 6], [104, 56, 8], [109, 55, 13], [114, 54, 6], [40, 33, 5], [45, 34, 8], [90, 29, 6], [94, 26.6, 9]]) P.form(S([[x - 1.6, y - 2, 1], [x + 1.6, y - 2, 1], [x + 0.5, y + l * 0.5], [x, y + l, 1], [x - 0.5, y + l * 0.5]]), { ramp: FS, rim: false, edge: false });
    for (const m of [[[50, 5], [70, 9], [88, 3]], [[34, 30], [56, 34], [84, 31]], [[30, 87], [44, 89], [58, 88]], [[72, 87], [90, 88], [102, 87]], [[30, 106], [60, 110], [98, 106]]]) P.fur(P.form(L(m, [1, 2.4, 1]), { ramp: MO, rim: false, hide: 1, lit: 0.1 }), { ramp: MO, flow: () => 1.57, len: x => 2 + noise(x / 4, 3, 8) * 8, wide: 2, every: 1.3, rag: 1, tone: 0.8, tip: 0.1, mess: 0.1, clump: 0.2, rim: false, where: (x, y) => (noise(x / 9, y / 9, 12) > 0.42 ? 1 : 0) });
    // its eyes, back in the gap
    for (const [x, m] of [[38, -1], [90, 1]]) { lamp(x, 62, 26, 0.55); gaze(P, x, 62.4, 7.4, m * -0.18, BL, m); }
    P.shade(0.5, '#05070c', 64, 54);
  });

  // ---------------------------------------------------------------- STONE 4, HOLLOW MAIL: the iron remembers standing; there is nothing in it but smoke
  // smoke along a line, thick to nothing: pushed about by slow noise, streaked the way it goes, its edge worn thin
  const wisp = (P, a, w, R, o = {}) => { const q = C.curve(a, false), n = q.length, sd = o.sd || 1, wa = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); }; P.fill(L(a, w.map(v => v * 1.3 + 5)), (x0, y0, i, j, was) => {
      const x = x0 + (fbm(x0 / 13, y0 / 13, sd) - 0.5) * 15, y = y0 + (fbm(x0 / 13 + 9, y0 / 13, sd + 4) - 0.5) * 15; let b = 1e9, k = 0; for (let e = 0; e < n; e++) { const d = (q[e][0] - x) ** 2 + (q[e][1] - y) ** 2; if (d < b) { b = d; k = e; } }
      const A = q[Math.max(0, k - 1)], B = q[Math.min(n - 1, k + 1)], m = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, r = wa(k / (n - 1)), u = ((x - q[k][0]) * (B[1] - A[1]) - (y - q[k][1]) * (B[0] - A[0])) / m / r, st = fbm(x / 7 + sd, y / 7, sd + 2) - 0.5, D = (1 - Math.sqrt(b) / r) * 1.45 + st * 1.1; if (D < 0.04) return null;
      const c = P.ramp(R, clamp(0.12 + Math.min(D, 1.1) * 0.42 + st * 0.9 - u * 0.14 + (o.lit || 0)), i, j, 0), al = clamp(D * 1.7), off = x0 < 0 || y0 < 0 || x0 > 128; return off ? (al < 0.5 ? null : c) : C.mix(was, c, al * al * (3 - 2 * al)); }, { out: o.out || 0 }); };
  scene('sMail', [18, 8, 92], P => {
    const PL = ['#06070b', '#0d0f15', '#181b23', '#2a2f3a', '#4a515e', '#88909c', '#dde4e8'], BR = ['#1c120c', '#46301c', '#86643a', '#d0a868', '#fff0c8'], SM = ['#1e2533', '#333e50', '#506076', '#7a8c9e', '#a8bac6', '#dce8ee'].map(C.rgb), CO = ['#5c98c0', '#bce4f4', '#ffffff'];
    P.back(['#090a10', '#12141d', '#1f232f', '#333a48', '#535c6a', '#828c96', '#b8c0c2', '#eef2ec'], (x, y) => { const d = Math.hypot((x - 50) / 66, (y - 40) / 62); return clamp(0.94 - d * 0.58, 0.08) + (fbm(x / 30, y / 14, 151) - 0.5) * 0.32; });
    P.light = { key: [-0.5, -0.66, 0.5], amb: 0.03, pow: 0.76, rim: [-0.5, -0.85], rc: ['#f8fcfa', '#a4b0b8'], rw: 1.5 };
    const h = (p, k = 0.94) => turn(p, -0.13, 62, 46, k);
    // the breast plate and its ring, open and empty
    P.form(S([[-6, 190], [0, 140], [16, 120], [34, 110], [92, 110], [112, 120], [126, 140], [134, 190]]), { ramp: PL });
    P.form(E(64, 108, 34, 9), { ramp: PL, cast: [0, 3, 0.5] }); P.form(E(64, 106.6, 32, 7.4), { ramp: BR, rim: ['#fff0c8'] }); P.fill(E(64, 106.6, 29, 5.8), '#05060a'); P.glow(64, 106, 30, CO[0], { a: 0.7, steps: 4, ry: 8 });
    // what stands in it
    wisp(P, [[80, 108], [98, 102], [110, 106], [126, 92]], [6, 6, 5, 2], SM, { sd: 5 }); wisp(P, [[46, 108], [30, 102], [18, 106], [2, 92]], [6, 6, 5, 2], SM, { sd: 6 });
    // the shoulders, hung in the air beside it
    for (const [m, a, dx, dy] of [[0, -0.22, 2, 0], [1, 0.02, 0, 3]]) { for (const d of [20, 10, 0]) { const f = q => { const t = turn(q, a, 16, 98).map(p => [p[0] + dx + d * 0.6, p[1] + dy, ...p.slice(2)]); return m ? t.map(p => [128 - p[0], ...p.slice(1)]).reverse() : t; }; P.form(f(S([[-12, 106 + d], [-8, 88 + d], [8, 78 + d * 0.96], [26, 80 + d], [36, 92 + d], [34, 104 + d, 1], [14, 100 + d], [-10, 112 + d, 1]])), { ramp: PL, out: 1, cast: [0, 4, 0.6], puff: 0.7 }); P.line(f([[34, 103 + d], [14, 99 + d], [-10, 111 + d]]), 1.5, BR[2 + (d ? 0 : 1)], { out: 1 }); } }
    // the helm: a great iron pail of a thing, tipped, so you can see up into it
    P.form(h(S([[29, 82, 1], [30, 90], [44, 98], [66, 101], [88, 97], [99, 88], [99, 80, 1]])), { ramp: PL, cast: [0, 6, 0.6] }); P.fill(h(E(64, 86, 32.4, 11)), '#04050a'); P.glow(62, 88, 32, CO[0], { a: 1, steps: 5, ry: 14 }); wisp(P, [[60, 84], [66, 94], [60, 102], [64, 112]], [13, 17, 17, 24], SM, { sd: 3, lit: 0.06 });
    const helm = P.form(h(S([[36, 8, 1], [50, 4], [78, 4], [93, 9, 1], [98, 26], [102, 44], [101, 64], [98.6, 86, 1], [88, 79], [64, 75.6], [40, 79], [29.4, 86, 1], [27, 64], [26, 44], [30, 26]])), { ramp: PL, puff: 0.7, cast: [0, 4, 0.6], creases: [[h([[30, 25], [58, 29], [98, 25]]), 0.8, 2.4], [h([[78, 54], [82, 78]]), 0.8, 2.4]] });
    P.form(h(S([[36, 8, 1], [50, 3.6], [78, 3.6], [93, 9, 1], [80, 13], [50, 13]])), { ramp: PL, lit: 0.12, rim: false });
    // brass, crosswise over its face
    P.form(h(S([[25.6, 38, 1], [56, 43], [102, 37, 1], [102.6, 53, 1], [56, 60], [25.8, 54, 1]])), { ramp: BR, cast: [0, 2, 0.6], puff: 0.3, rim: ['#fff0c8'] }); P.form(h(S([[50, 12, 1], [60, 12, 1], [60.6, 40], [61, 76, 1], [51, 76.6, 1], [50.6, 40]])), { ramp: BR, cast: [1, 2, 0.6], puff: 0.4, rim: ['#fff0c8'] });
    for (const [x, y] of [[55, 17], [55.4, 27], [55.6, 36], [55.8, 65], [56, 72], [29, 41.6], [28.6, 52], [98, 41.6], [98.6, 50.6]]) P.fill(h(E(x, y, 1.3)), '#fff0c8');
    // the crown of it, burnt through, and the smoke going up out of there
    const gap = h(S([[70, 7, 1], [77, 10, 1], [83, 6, 1], [92, 12, 1], [97, 22, 1], [93, 27, 1], [94, 34, 1], [86, 29, 1], [80, 31, 1], [78, 22, 1], [71, 17, 1]])); P.fill(gap, '#04050a'); P.line(h([[70, 7, 1], [71, 17, 1], [78, 22, 1], [80, 31, 1], [86, 29, 1], [94, 34, 1]]), 0.8, '#88909c'); P.glow(...h([[86, 19]])[0], 18, CO[0], { a: 0.7, steps: 4 });
    wisp(P, [...h([[84, 24]]), [97, 8], [103, -6], [116, -13], [133, -24]], [7, 13, 13, 10, 2], SM, { sd: 11, out: 1 }); wisp(P, [...h([[82, 16]]), [80, -2], [88, -16], [82, -34]], [5, 9, 8, 2], SM, { sd: 14, out: 1 });
    // the sight of it: nobody
    for (const [q, cx] of [[[[30, 44.2, 1], [50, 47.4, 1], [50, 54.6, 1], [30, 51, 1]], 44], [[[61.4, 47.4, 1], [95, 42.8, 1], [95.4, 49.6, 1], [61.6, 54.6, 1]], 72]]) { const c = h([[cx, 50]])[0]; P.fill(h(G(q)), (x, y, i, j) => P.ramp(['#04050a', '#0a141e', '#1c3c50', '#4884a4', '#9cd0e4', '#ecfaff'].map(C.rgb), clamp(1 - Math.abs(x - c[0]) / 19) * 0.84 + (fbm(x / 4, y / 4, 8) - 0.5) * 0.5, i, j, 0)); P.glow(c[0], c[1], 24, CO[0], { a: 0.5, steps: 5, ry: 14 }); }
    wisp(P, h([[40, 49], [30, 41], [21, 42], [12, 37], [10, 24]], 1), [2.6, 5, 7, 6, 2], SM, { sd: 21, lit: 0.1 }); wisp(P, h([[78, 48], [92, 40], [104, 42], [112, 28], [122, 26]], 1), [2.6, 5, 7, 6, 2], SM, { sd: 23, lit: 0.08 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) for (const p of [[35 + i * 5, 63 + r * 5 + i * 0.6], [68 + i * 5.4, 64 + r * 5 - i * 0.7]]) { P.fill(h(E(p[0] - 0.3, p[1] - 0.4, 1.7, 1.9)), '#4a515e'); P.fill(h(E(p[0], p[1], 1.3, 1.6)), '#04050a'); }
    P.shade(0.5, '#05060a', 62, 56);
  });
})();
