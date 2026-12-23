'use strict';
// THE PAINTINGS, special cards, part 9 (2026-12-23): the two secret bosses of area 4 that fight fair, the Climber and the Juggler. See cardpaint.js for how they are made.
// Both are people, so both are a face first. A face here is one skin form with its shadows cut over it as clean shapes (one light, one edge to every shadow), and the hair is locks:
// each lock is its own tapering form, combed along its own line.
(() => {
  const C = CardPaint, { S, G, E, noise, fbm, hash, clamp } = C, { scene, turn, grit, rock } = C.T;
  // a limb with a round end to it, a width at each of its points
  const TB = (pts, w) => { if (typeof w === 'number') w = [w, w]; const c = C.curve(pts, false), n = c.length, l = [], rr = [], at = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); }, dir = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
    for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), q = at(i / (n - 1)); l.push([c[i][0] + dy * q, c[i][1] - dx * q]); rr.push([c[i][0] - dy * q, c[i][1] + dx * q]); }
    const cap = (i, s, q) => { if (q < 0.5) return []; const [dx, dy] = dir(i), o = []; for (let k = 1; k < 9; k++) { const t = k / 9 * Math.PI, a = Math.cos(t) * s, b = Math.sin(t) * s; o.push([c[i][0] + q * (dy * a + dx * b), c[i][1] + q * (-dx * a + dy * b)]); } return o; };
    return [...l, ...cap(n - 1, 1, w[w.length - 1]), ...rr.reverse(), ...cap(0, -1, w[0])]; };
  // which way a line runs, at its nearest place to (x, y)
  const runs = pts => { const c = C.curve(pts, false), a = c.map((p, i) => { const q = c[Math.min(c.length - 1, i + 1)], o = c[Math.max(0, i - 1)]; return Math.atan2(q[1] - o[1], q[0] - o[0]); }); return (x, y) => { let b = 1e9, k = 0; for (let i = 0; i < c.length; i++) { const d = (c[i][0] - x) ** 2 + (c[i][1] - y) ** 2; if (d < b) { b = d; k = i; } } return a[k]; }; };
  // one lock of hair: a tapering form, then strokes combed along it. o as for a form; o.comb: how long the strokes are (0: none)
  const lock = (P, pts, w, ramp, o = {}) => { const F = P.form(TB(pts, w), Object.assign({ ramp, puff: 0.8, soft: 0.04 }, o)); if (F && o.comb !== 0 && !P.tiny) P.fur(F, { ramp, flow: runs(pts), len: o.comb || 9, wide: o.wide || 1.1, every: o.every || 1.8, tone: 0.2, tip: 0.06, clump: 0.16, mess: 0.05, rim: false, seed: o.seed || 3, out: o.out, order: o.order || [0, 1] }); return F; };

  // dark toward the edges. What breaks out of the card stays as bright inside it as outside, so that no seam shows
  const dim = (P, am, c, cx, cy) => { const q = C.rgb(c), { w, h, col, out } = P, r = [0, 1, 2]; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const k = b * w + a; if (out[k]) continue; const x = (P.ux(a) - cx) / 64, y = (P.uy(b) - cy) / 70, t = clamp((x * x * 0.6 + y * y * 0.62 - 0.38) * 1.5) * am; if (t > 0) for (const e of r) col[k * 3 + e] += (q[e] - col[k * 3 + e]) * t; } };

  // ---------------------------------------------------------------- CUP 3, THE CLIMBER: up over the edge at sunrise, one bandaged hand first, and the whole ridiculous pack coming up behind
  scene('xClimber', [8, 14, 88], P => {
    const SK = ['#38130f', '#7a3524', '#b9653f', '#e79f68', '#fbcf98', '#fff0cc'], HR = ['#4a220c', '#8a4a14', '#c98526', '#f0ba48', '#ffe28a', '#fffbdc'], GR = ['#0a2110', '#16481a', '#2c7a20', '#58b42c', '#a2e654', '#eeffb4'], PK = ['#140907', '#24120c', '#3c2013', '#5e341c', '#8c5230', '#cc8a48'], RD = ['#220609', '#4c0d12', '#86201e', '#b83a2c', '#e87048', '#ffc090'], OC = ['#2a1206', '#54280c', '#8a4a14', '#bc741e', '#eaa83c', '#ffe08a'], BN = ['#4a3226', '#7c5c46', '#b4926c', '#e0c898', '#fff0cc', '#ffffff'], CL = ['#0b080c', '#161015', '#261b1f', '#3e2c2c', '#644538', '#a87c50'], RK = ['#0e080c', '#1a1014', '#2c1c1f', '#46302c', '#6e4a38', '#c08850'], IR = ['#0b0b10', '#181a22', '#2c303c', '#4a5260', '#808a90', '#e8dcc0'], TC = ['#30100a', '#6a2814', '#a84a20', '#dc7a36', '#ffb468'], GD = ['#3a1c0a', '#7a4414', '#c08024', '#f0b848', '#ffe698', '#fffbe0'];
    const SX = 33, SY = 47;          // (where the sun is)
    P.back(['#5a220a', '#86390f', '#b45c16', '#dc8620', '#f6ac38', '#ffcc5c', '#ffe690', '#fffbe0'], (x, y) => { const d = Math.hypot(x - SX, y - SY), st = fbm(x / 30 + 2, y / 3, 63) + clamp((y - SY - 4) / 22) * 0.2; if (d < 25 && st < 0.62) return d < 20 ? '#fffef4' : '#fff6cc'; const ray = Math.sin(Math.atan2(y - SY, x - SX) * 15 + 0.6) > 0.3 ? 0.08 * clamp(1.7 - d / 80) : 0; return 0.82 - Math.max(0, d - 25) / 112 + ray + (fbm(x / 34, y / 6, 61) - 0.5) * 0.18; });
    P.glow(SX, SY, 56, '#ffc040', { a: 0.22, bg: 1 });
    P.ridge(x => 74 + Math.abs(((x + 6) % 40) - 20) * 0.7 + noise(x / 5, 1, 5) * 5, '#c06a20', { lit: '#ffe8a0', lw: 0.8 });
    P.light = { key: [-0.62, -0.5, 0.6], amb: 0.05, pow: 0.86, rim: [-0.85, -0.5], rc: ['#fff6cc', '#ffc24c'], rw: 1.3 };

    // ---- the pack. A tower of it, leaning after them, dark, with the sun down one side
    const pk = q => turn(q, 0.09, 84, 90), pin = (x, y) => pk([[x, y]])[0];
    P.form(TB([[119, 90], [122, 30], [124, -30]], [1.7, 1.5, 1.2]), { ramp: PK, out: 1, lit: 0.1 });          // (the pole, and the long green leaf off the end of it)
    const leaf = [[122, -30], [130, -36], [140, -32], [146, -19], [149, -3]]; P.form(TB(leaf, [1.4, 5.4, 6, 4.4, 0.3]), { ramp: GR, out: 1, puff: 0.6, creases: [[leaf, 0.6, 2]], rim: ['#fdffd8', '#d8ff88'] });
    P.form(E(121, 80, 12, 11), { ramp: IR, cast: [2, 3, 0.4] }); P.form(TB([[111, 71], [121, 68], [132, 71]], [1.6, 2, 1.6]), { ramp: IR, lit: 0.06 });
    const body = pk(S([[46, 92], [44, 50], [47, 26], [56, 17], [98, 16], [112, 24], [118, 50], [118, 92], [80, 100]])); P.form(body, { ramp: PK, puff: 0.5, lit: -0.06, tex: grit(1.4, 0.05), creases: [[pk([[104, 22], [109, 50], [108, 88]]), 1, 2.4]] });
    P.form(pk(S([[88, 58, 1], [116, 56, 1], [118, 82], [112, 90], [92, 90], [86, 80]])), { ramp: PK, puff: 0.5, lit: 0.04, tex: grit(1.4, 0.05), cast: [1, 2, 0.5] });          // (a pocket)
    P.form(pk(S([[50, 44], [50, 22], [60, 14], [98, 13], [112, 21], [117, 42], [102, 50], [84, 47], [66, 50]])), { ramp: PK, puff: 0.6, lit: -0.04, tex: grit(1.4, 0.05), cast: [0, 3, 0.65], creases: [[pk([[52, 41], [66, 46], [84, 43], [102, 46], [115, 38]]), 0.5, 1.4]] });
    for (const x of [62, 97]) { P.form(pk(G([[x - 2.6, 12], [x + 2.6, 12], [x + 3, 68], [x - 3, 68]])), { ramp: CL, puff: 0.5, cast: [1.4, 1, 0.5] }); P.form(pk(G([[x - 4.2, 33], [x + 4.2, 33], [x + 4.2, 40], [x - 4.2, 40]])), { ramp: GD, puff: 0.5, cast: [1, 1.4, 0.5] }); P.fill(pk(G([[x - 2.3, 34.8], [x + 2.3, 34.8], [x + 2.3, 38.2], [x - 2.3, 38.2]])), CL[0]); }
    // the blanket, rolled and strapped across the top
    const roll = P.form(pk(TB([[41, 6], [82, 4], [122, 6]], [9.4, 9.8, 9.4])), { ramp: RD, puff: 0.95, cast: [0, 4, 0.6], out: 1, creases: [[pk([[43, 10], [80, 9], [112, 11]]), 0.6, 1.4], [pk([[46, 0], [82, -2.6], [112, 0]]), 0.5, 1.2]] });
    for (const [x, w, c] of [[50, 1.6, '#e8b860'], [53.6, 0.8, '#e8b860'], [73, 1.6, '#e8b860'], [76.6, 0.8, '#e8b860'], [87, 0.8, '#e8b860'], [90.6, 1.6, '#e8b860'], [110, 0.8, '#e8b860'], [113.6, 1.6, '#e8b860']]) P.fill(pk(TB([[x + 1, -8], [x - 0.6, 5], [x + 1, 18]], [w, w, w])), c, { clip: roll, a: 0.5, out: 1 });
    for (const x of [62, 99]) P.form(pk(TB([[x - 1, -5], [x + 1, 4], [x, 14]], [2.2, 2.4, 2.2])), { ramp: CL, puff: 0.6, out: 1, lit: 0.04 });
    { const [x, y] = pin(40, 6); P.form(E(x, y, 5.6, 9.2, 0.1), { ramp: RD, lit: 0.12, puff: 0.5, out: 1 }); P.line([[x - 0.4, y - 6.4], [x - 3, y], [x, y + 5.4], [x + 2.6, y + 1], [x, y - 3], [x - 1, y + 1]], 0.9, RD[1]); }
    // the sprout, in its flowerpot, doing well
    { const q = p => p.map(a => [a[0] + 16, a[1] - 2, ...a.slice(2)]); P.form(q(S([[78, -9, 1], [93, -8, 1], [91, 5, 1], [81, 4, 1]])), { ramp: TC, out: 1, cast: [1, 2, 0.5] }); P.form(q(TB([[77, -10], [94, -8.6]], 2.2)), { ramp: TC, out: 1, lit: 0.06 });
      for (const [a, w, l] of [[[[85, -10], [77, -17], [69, -20]], [1.4, 3, 0.3], 0.02], [[[86, -10], [94, -17], [101, -20]], [1.4, 3, 0.3], -0.06], [[[85, -10], [82, -23], [77, -33]], [1.6, 3.6, 0.3], 0.06], [[[86, -10], [89, -25], [92, -37]], [1.6, 3.6, 0.3], 0]]) P.form(q(TB(a, w)), { ramp: GR, out: 1, lit: l, creases: [[q(a), 0.5, 1.4]], rim: ['#fdffd8', '#d8ff88'] }); }
    // what hangs off it: three charms, and the lantern, still lit
    for (const [x, y, l, c] of [[104, 30, 5, ['#0a1a44', '#1c4c9c', '#4c9ce8', '#d0f0ff']], [112, 28, 7, ['#3a0610', '#8c1420', '#e8443c', '#ffd0a8']]]) { P.line([[x, y - 4], [x + 1.4, y + l]], 0.6, GD[2]); P.form(S([[x + 1.4, y + l - 1, 1], [x + 4.8, y + l + 4], [x + 2, y + l + 9.4], [x - 1.4, y + l + 4.4]]), { ramp: c, rim: false }); P.fill(E(x + 0.8, y + l + 3.4, 0.8, 1.2), '#ffffff'); }
    { const x = 107, y = 62; P.glow(x, y, 30, '#ff9c30', { a: 0.75 }); P.line([[x + 2, y - 22], [x, y - 12]], 0.9, IR[4]); P.form(TB([[x - 5, y - 8], [x, y - 13], [x + 5, y - 8]], [0.8, 0.9, 0.8]), { ramp: IR, lit: 0.1 }); P.form(S([[x - 7, y - 6, 1], [x - 3, y - 10], [x + 3, y - 10], [x + 7, y - 6, 1]]), { ramp: IR, lit: 0.05 }); P.fill(G([[x - 6, y - 6], [x + 6, y - 6], [x + 5, y + 8], [x - 5, y + 8]]), '#ffb040'); P.fill(S([[x, y - 5, 1], [x + 3.4, y + 2], [x, y + 7], [x - 3.4, y + 2]]), '#fffbe0'); P.line([[x, y - 6], [x, y + 8]], 0.7, IR[1]); P.line([[x - 6, y - 6], [x - 5, y + 8]], 1, IR[1]); P.line([[x + 6, y - 6], [x + 5, y + 8]], 1, IR[1]); P.form(G([[x - 7, y + 8], [x + 7, y + 8], [x + 6, y + 11], [x - 6, y + 11]]), { ramp: IR }); }

    // ---- the arm they are hauling with, elbow up, the poncho over it like a wing
    { const F = P.form(S([[52, 96], [46, 80], [30, 62], [10, 48], [-6, 40], [-30, 40], [-30, 78], [-6, 66], [14, 76], [30, 98]]), { ramp: OC, puff: 0.5, lit: -0.1, creases: [[[[46, 88], [26, 65], [-4, 50]], 1.4, 3.4], [[[38, 92], [20, 72], [-4, 60]], 1.4, 3.4]] });
      const e = C.curve([[-20, 71], [-6, 63], [15, 73], [31, 95]], false), z = []; for (let i = 0; i < e.length; i += 3) z.push([e[i][0] + (i % 2 ? 1.6 : -0.6), e[i][1] - (i % 2 ? 6.4 : 3)]); for (let i = 0; i + 1 < z.length; i++) P.line([z[i], z[i + 1]], 1.1, '#f4dca0', { clip: F }); }

    // ---- the body: scarf ends out behind, the poncho, the pack straps
    const GS = (p, cr, l = 0, o = {}) => P.form(p, Object.assign({ ramp: GR, rim: ['#d8f47c', '#8cd848'], rw: 0.7, puff: 0.55, lit: l, cast: [0, 3, 0.5], creases: cr.map(c => [c, 1, 3]) }, o));
    GS(S([[76, 94], [94, 92], [108, 96], [124, 90], [144, 96, 1], [134, 99], [147, 108, 1], [126, 107], [108, 110], [88, 106]]), [[[82, 99], [106, 103], [132, 98]]], -0.2, { out: 1 });
    GS(S([[76, 88], [92, 84], [108, 87], [124, 78], [149, 78, 1], [138, 85], [150, 92, 1], [128, 93], [110, 99], [90, 101]]), [[[82, 94], [106, 93], [134, 85]], [[96, 97], [112, 95], [126, 89]]], -0.06, { out: 1 });
    P.form(S([[24, 100], [36, 90], [84, 88], [100, 96], [112, 108], [116, 130], [16, 130]]), { ramp: OC, puff: 0.5, lit: -0.2 });

    // ---- the head. (Drawn with the lit side to the right, then turned over)
    const K = 0.97, FX = 64, FY = 60, T = pts => turn(pts.map(p => [FX - p[0] * K, p[1] * K + FY, ...p.slice(2)]), 0.08, FX, FY), t1 = (x, y) => T([[x, y]])[0];
    const hrm = { rim: ['#ffeeb0', '#ffd468'], rw: 0.6 };
    // hair at the back, then the neck
    for (const [a, w, l] of [[[[-12, -14], [-24, 2], [-28, 14], [-38, 20]], [6, 7, 4, 0.2], -0.3], [[[-14, -20], [-26, -8], [-34, 2], [-46, 4]], [6, 7, 4, 0.2], -0.26], [[[14, -12], [23, 4], [23, 14], [18, 23]], [6, 5, 3, 0.2], -0.04]]) lock(P, T(a), w, HR, { lit: l, ...hrm });
    P.form(T(S([[-10, 18], [12, 18], [16, 40], [-14, 40]])), { ramp: SK, lit: -0.4, rim: false });
    P.form(T(S([[20, -3], [25, -5], [27, 1], [25, 8], [20.6, 11]])), { ramp: SK, cast: [0, 1, 0.3] }); P.line(T([[22, -1.6], [25, -1], [23.4, 5]]), 0.8, SK[2]);
    const face = T(S([[0, -30], [15, -27], [21.4, -12], [21.8, 0], [19.6, 8], [14.4, 17], [5.6, 24.4], [-2, 26.6], [-6.4, 24.8], [-12.6, 17.6], [-17.8, 8.6], [-19.6, 4], [-18.4, -0.6], [-19.8, -6], [-19.6, -14], [-14, -26]]));
    const fc = P.form(face, { ramp: SK, puff: 0.3, amb: 0.42, pow: 0.56, rim: false, soft: 0.02, edge: '#38130f' }), on = { clip: fc };
    const cut = (pts, c, a = 1) => P.fill(T(S(pts)), c, { clip: fc, a });
    // the side away from the sun, all one shadow: brow, the side of the nose, the far cheek but for one patch of light, the jaw
    cut([[-22, -34], [-6, -34], [-5, -12], [-4, -4, 1], [-2.2, 2], [-3, 7], [-5.4, 10.4, 1], [-8, 13], [-9.6, 18], [-7, 22], [-5, 28], [-16, 30], [-24, 10]], SK[2]);
    cut([[-22, -34], [-15, -34], [-14, -8], [-16.6, 0], [-16.4, 7], [-12.6, 15], [-8, 22], [-6, 30], [-20, 32], [-26, 0]], SK[1], 0.55);
    cut([[-15.6, 4.4, 1], [-8.4, 4.8], [-7.6, 7.6, 1], [-10.4, 11.4, 1], [-14, 8.4]], SK[3]);
    // the near side: one soft shadow along the jaw, a rose of cold and sun over the cheeks
    cut([[22, 3], [18, 7], [13, 13.4], [7, 19.6], [1, 23.6], [-4, 24.4], [-2, 30], [18, 26], [26, 12]], '#dc8a56', 0.85);
    cut([[3.6, 6], [9, 4.4], [15.6, 5.4], [14, 9.6], [8, 10.8], [4, 9.4]], '#e8784c', 0.4);
    // sockets
    cut([[0.6, -4.6], [6, -7.4], [15, -7.6], [19, -4.6], [18, 1], [14, 3.4], [5, 3.8], [1.4, 1.4]], '#c8784a', 0.85);
    cut([[-5.4, -4.4], [-9.6, -7], [-16, -7], [-18.6, -3], [-16.6, 2.4], [-11, 3.6], [-6, 1.6]], SK[1], 0.85);
    // the nose: its lit side, its end, its shadow
    cut([[-2.6, -3, 1], [0.2, -2.4], [1, 3], [1.6, 7.4], [-0.4, 9], [-3, 8.4], [-2.4, 3]], SK[4]);
    cut([[1.6, 7.6], [1, 9.4], [-1.4, 10.2], [-4.8, 9.6], [-2.6, 8.8], [0, 9]], SK[1], 0.9); P.fill(E(...t1(-1.2, 7.4), 1, 0.8), SK[5], on);
    // eyes. m: which way is out; k: how wide it is seen
    const eye = (x, y, m, k, dk) => { const q = pts => T(turn(pts, -0.1, 0, 0).map(p => [x + p[0] * m * k, y + p[1], ...p.slice(2)])), hole = [[-5, 1.5, 1], [-2, -1], [1.6, -2], [5.6, -1.9, 1], [4.4, 1], [1, 2.2], [-2.4, 2.2]], op = P.raster([q(S(hole))]), i = q([[0.6, -0.3]])[0], r = 2.8;
      P.fill(q(S(hole)), dk ? '#b89078' : '#f6e4cc'); if (!op) return;
      P.fill(E(i[0], i[1], r * Math.min(1, k + 0.06), r), '#0c2a14', { clip: op }); P.fill(E(i[0], i[1] + 0.3, r * 0.8 * k, r * 0.8), dk ? '#2c7a20' : '#3c9a28', { clip: op }); P.fill(E(i[0], i[1] + 1.2, r * 0.62 * k, r * 0.5), dk ? '#6cc838' : '#b0f868', { clip: op }); P.fill(E(i[0], i[1], r * 0.38, r * 0.44), '#041008', { clip: op });
      P.fill(q(S([[-5, 1.5, 1], [-2, -1], [1.6, -2], [5.6, -1.9, 1], [2, -0.7], [-2, 0.2]])), '#3a1a14', { clip: op, a: 0.6 });
      P.fill(E(i[0] - 1.1, i[1] - 0.8, 0.85), '#ffffff', { clip: op });
      P.fill(q(S([[-5.8, 2.2, 1], [-2.4, -1.4], [1.6, -2.9], [6, -2.8], [7.6, -3.4, 1], [6.4, -1.4], [4.6, -1.5], [1.4, -1.3], [-1.9, -0.3]])), '#200c0a'); P.line(q([[-2, 2.7], [1.4, 2.9], [4.6, 1.5]]), [0.3, 0.7, 0.3], SK[1]); P.line(q([[-3, -3.6], [1.6, -4.8], [6.6, -4.5]]), [0.3, 0.7, 0.3], SK[1]); };
    eye(9.4, 0, 1, 1, 0); eye(-11.4, 0.2, -1, 0.8, 1);
    // brows, low and hard
    P.fill(T(S([[0.6, -3.2, 1], [1.6, -6.6], [9, -9.8], [19, -12, 1], [11.4, -7], [4, -4.2]])), HR[1]); P.fill(T(S([[2, -6, 1], [9, -9.2], [17, -11.4, 1], [9.6, -7.6]])), HR[2]); P.fill(T(S([[-5, -3.4, 1], [-5.8, -6.6], [-11, -9.4], [-18.4, -10.8, 1], [-12.4, -6.6]])), HR[0]);
    // the mouth: shut, one corner up
    P.line(T([[-7.4, 16.8], [-4.4, 16.9], [-0.6, 17], [4, 15.6], [8, 12.8]]), [0.4, 1.1, 1.2, 1.1, 0.5], '#5a2016', on); P.line(T([[-3.6, 19.6], [-0.8, 20], [2, 19.2]]), [0.2, 1, 0.2], SK[2], on);
    // the plaster across the nose, and what the mountain did
    { const p = T(S([[-8.6, 3.4, 1], [-5, 2.4], [-1.8, 1], [2.4, 1.4], [7.6, 2.2, 1], [8, 6.4, 1], [3.4, 6], [-0.4, 5.4], [-4, 6.8], [-8.2, 7.4, 1]])); P.fill(p.map(q => [q[0], q[1] + 0.9]), SK[1], { clip: fc, a: 0.7 }); const b = P.fill(p, '#f2d6a4', on); if (b) { P.fill(T(S([[-10, 1], [-2.4, 0], [-1.8, 4], [-3.4, 9], [-10, 9]])), '#a87450', { clip: b }); P.fill(T(S([[-1.8, 0.6], [2, 1], [2.4, 6.6], [-0.4, 6]])), '#fff4d4', { clip: b }); for (const [x, y] of [[5.6, 3.4], [5.8, 5], [-6.2, 4], [-6.2, 5.8]]) P.fill(E(...t1(x, y), 0.42), '#a87450', { clip: b }); } }
    P.line(T([[11.4, 8.4], [15.4, 12.6]]), [0.3, 0.9, 0.3], '#a8281c', on); P.line(T([[13.6, 7.8], [16.6, 11]]), [0.3, 0.7, 0.3], '#a8281c', on); 
    P.line(T([[21, -4], [21.2, 2], [19, 8.4], [14, 17], [8, 22.4]]), [0.4, 1.3, 1, 0.3], '#fff4d2', on);

    // the hair in front: one cut, wind-torn shape, combed out from the crown, then the locks over the brow
    P.fill(T(S([[-20, -30], [0, -34], [22, -28], [22, -10], [15, -14], [9, -11], [3, -14], [-3, -8], [-8, -14], [-14, -9], [-20, -12]])), SK[1], { clip: fc, a: 0.75 });
    const cr = t1(4, -22), spike = (a, l, w, b, d) => { const q = (r, t) => [4 + Math.cos(t) * r, -20 + Math.sin(t) * r]; return [[q(8, a), q(16 + l * 0.35, a + b * 0.3), q(18 + l * 0.75, a + b * 0.7), q(19 + l, a + b)], [w * 0.8, w, w * 0.6, 0.15], d]; };
    // (angles go round the crown: 0 is the sunny side, -1.57 straight up, -3.1 the way the wind blows)
    for (const [a, w, l] of [spike(0.5, 7, 5, 0.12, 0), spike(-2.9, 16, 6, -0.2, -0.22), spike(-3.3, 12, 6, -0.24, -0.26), spike(-0.05, 7, 5, -0.1, 0.04), spike(-2.45, 14, 6, -0.24, -0.14), spike(-0.6, 8, 5, -0.24, 0.06), spike(-1.95, 13, 5.6, -0.3, -0.06), spike(-1.1, 9, 5, -0.34, 0.06), spike(-1.5, 12, 5.4, -0.36, 0.04)]) lock(P, T(a), w, HR, { lit: l, ...hrm, comb: 6, wide: 0.8, every: 1.5 });
    const cap = P.form(T(S([[21, 6], [24.4, -8], [22, -22], [13, -31], [2, -34], [-10, -31.4], [-20, -23], [-24, -10], [-22, 4], [-19.6, -10], [-12, -24], [2, -27], [14, -23]])), { ramp: HR, puff: 0.8, rim: false, edge: false, tex: (x, y) => -0.5 * clamp((y - 38 - Math.abs(x - 64) * 0.4) / 8) });
    if (!P.tiny) P.fur(cap, { ramp: HR, flow: (x, y) => Math.atan2(y - cr[1], x - cr[0]), len: 9, wide: 1.1, every: 1.8, tone: 0.2, tip: 0.05, clump: 0.2, mess: 0.06, rim: false, order: (x, y) => -Math.hypot(x - cr[0], y - cr[1]) });
    const cs = { ...hrm, cast: [-0.4, 2, 0.45], castc: '#4a220c' };
    for (const [a, w, l] of [[[[-6, -31], [-17, -24], [-22, -12], [-23, 0], [-18, 11]], [0.8, 5, 5, 3.6, 0.15], -0.2], [[[-1, -32], [-12, -26], [-17, -14], [-16, -3]], [0.8, 4.6, 3.6, 0.15], -0.12], [[[10, -31], [19, -24], [22.6, -12], [22, 2]], [0.8, 5, 3.6, 0.15], 0.04], [[[8, -32], [14, -23], [15, -14], [12.6, -8]], [0.8, 5, 3.2, 0.15], 0.06], [[[5, -33], [6, -23], [3, -13], [-3.4, -4]], [0.8, 5.4, 4, 0.15], 0.06], [[[2, -33], [-4, -24], [-8, -16], [-10.4, -9]], [0.8, 4, 2.6, 0.15], -0.02], [[[14, -29], [21, -20], [26, -12], [27, -6]], [0.8, 4, 2.4, 0.15], 0.04], [[[-3, -32], [-9, -25], [-13.4, -17], [-14.4, -9]], [0.8, 3.6, 2.4, 0.15], -0.14], [[[11, -32], [10.6, -24], [8, -17], [5.4, -12]], [0.8, 3.4, 2.4, 0.15], 0.1]]) lock(P, T(a), w, HR, { lit: l, ...cs });

    P.glow(106, 64, 32, '#ff9c30', { a: 0.4, on: 1 });

    // ---- the scarf, wound up to the chin
    GS(S([[36, 100], [38, 90], [46, 86], [56, 92], [70, 94], [84, 87], [94, 84], [98, 92], [94, 104], [80, 112], [60, 114], [44, 110]]), [[[40, 95], [54, 101], [74, 102], [94, 91]], [[44, 104], [62, 108], [82, 105]], [[60, 97], [74, 98], [86, 92]]], 0);

    // ---- the rock, and the hand on it
    P.fill(G([[-24, 121], [152, 121], [152, 195], [-24, 195]]), RK[1]);
    P.form(S([[-24, 91, 1], [4, 88], [18, 91, 1], [46, 93], [60, 98, 1], [82, 96], [102, 100, 1], [124, 96, 1], [152, 99, 1], [152, 127, 1], [-24, 127, 1]]), { ramp: RK, puff: 0.24, tex: grit(3, 0.1), lit: -0.04, creases: [[[[62, 99], [68, 109], [60, 121]], 0.8, 2.6], [[[104, 101], [100, 111], [108, 123]], 0.8, 2.6], [[[30, 107], [48, 111], [66, 108]], 0.7, 2]] });
    // the forearm: a sleeve pushed up, then the wrapping, then the hand
    P.form(TB([[-24, 17], [-10, 37], [3, 53]], [13, 11.6, 10.6]), { ramp: CL.slice(1).concat('#e8b060'), cast: [2, 3, 0.5], creases: [[[[-20, 45], [-8, 37], [-2, 27]], 0.8, 2.4]] });
    P.form(TB([[0, 49], [10, 59], [19, 70]], [8.6, 8, 7.6]), { ramp: BN, lit: -0.06, cast: [1, 3, 0.5], puff: 0.8, creases: [[[[-4, 60], [6, 55], [13, 47]], 0.6, 1.8], [[[1, 66], [11, 60.6], [18, 52]], 0.6, 1.8], [[[6, 72], [16, 66.4], [23, 58]], 0.6, 1.8]] });
    P.form(TB([[-8.6, 58], [1, 52], [10.6, 41.6]], [2.4, 3, 2.4]), { ramp: CL.slice(1).concat('#e8b060'), cast: [1, 1.6, 0.6], lit: 0.06 });
    P.fill(S([[-8, 103], [-2, 87], [40, 85], [58, 93], [62, 99, 1], [50, 99], [46, 106, 1], [38, 101], [33, 108, 1], [26, 102], [19, 107, 1], [12, 101], [2, 107, 1]]), '#080406', { a: 0.6 });
    P.light = { key: [-0.46, -0.76, 0.42], amb: 0.06, pow: 0.9, rim: [-0.7, -0.7], rc: ['#fff6cc', '#ffc24c'], rw: 1 };
    const seg = (a, b, w, o = {}) => P.form(TB([a, b], w), Object.assign({ ramp: SK, cast: [1.2, 1.6, 0.6], soft: 0.03 }, o)), nail = (x, y, a, k = 1) => { P.fill(turn(S([[x - 2.2 * k, y - 1.2], [x, y - 2.2], [x + 2.2 * k, y - 1.2], [x + 2 * k, y + 2], [x, y + 2.8], [x - 2 * k, y + 2]]), a, x, y), SK[1]); P.fill(turn(S([[x - 1.7 * k, y - 0.7], [x, y - 1.5], [x + 1.7 * k, y - 0.7], [x + 1.6 * k, y + 1.6], [x, y + 2.2], [x - 1.6 * k, y + 1.6]]), a, x, y), '#d08c60'); P.fill(turn(S([[x - 1.6 * k, y - 0.6], [x - 0.4, y - 1.4], [x - 0.5, y + 1.7], [x - 1.5 * k, y + 1.4]]), a, x, y), '#f2c092'); };
    seg([36, 75], [45.6, 82.6], [6, 4.8]); seg([45.6, 82.6], [51, 90.6], [4.6, 3.4], { lit: -0.06 }); nail(50, 94.6, -0.6);          // (thumb)
    P.form(S([[10, 67], [18, 61.4], [27, 62], [36, 69], [40, 77], [34, 83], [8, 83], [2, 77]]), { ramp: SK, cast: [0, 3, 0.5], puff: 0.6, rim: false });
    for (const [a, b, c, d, w] of [[[8, 76.6], [2.6, 83.6], [0.4, 90.4], [0, 94.6], 0.9], [[16.6, 74.6], [12.2, 83], [11, 91.4], [10.8, 96], 1], [[26, 74], [24, 83], [23.6, 92.4], [23.6, 97.4], 1.04], [[34.6, 75.6], [35.8, 84], [36.4, 92], [36.6, 96.4], 1]]) {
      seg(c, d, [4 * w, 3.5 * w], { lit: -0.08 }); seg(b, c, [4.7 * w, 4 * w], { lit: -0.02 }); seg(a, b, [5 * w, 5 * w], { lit: 0.02 });
      P.line([[b[0] - 2.8, b[1] + 1.4], [b[0], b[1] + 2.6], [b[0] + 2.8, b[1] + 1.4]], [0.3, 0.7, 0.3], SK[1]); P.line([[b[0] - 2.2, b[1] - 0.8], [b[0], b[1] - 0.2], [b[0] + 2.2, b[1] - 0.8]], [0.3, 0.6, 0.3], SK[2]); nail(d[0], d[1] - 0.4, 0, 0.95 * w); }
    // the wrapping round the palm, three turns of it, and one round a finger
    for (const [p, w] of [[[[7.6, 69.6], [19, 64.4], [33, 68.4]], 3], [[[4.6, 74], [19, 68.4], [37.4, 73.6]], 3], [[[2.4, 78.6], [18, 72.4], [39.6, 78]], 3]]) P.form(TB(p, [w * 0.8, w, w * 0.8]), { ramp: BN, cast: [0, 1.4, 0.55], puff: 0.45, rw: 0.7 });
    P.form(TB([[7.6, 88.6], [11.4, 87.4], [15.4, 88.6]], [2.6, 3, 2.6]), { ramp: BN, cast: [0, 1.4, 0.5], puff: 0.45, rw: 0.7 });

    P.sparks(26, ['#fff6cc', '#ffd468', '#ffffff'], { seed: 91, box: [0, 0, 128, 90] });
    dim(P, 0.55, '#1c0a06', 60, 54);
  });

  // ---------------------------------------------------------------- CUP 1, THE JUGGLER: footlights from below, a ring of dangerous things hanging in the air over her, and she is not looking at any of them. She is looking at you
  scene('xJuggler', [25, 15, 100], P => {
    const SK = ['#22090c', '#4c1d17', '#8a4324', '#c97a3a', '#f4b45e', '#ffe6a6'], HR = ['#0e0618', '#241040', '#432072', '#6c38ac', '#a468dc', '#ecc0ff'], CR = ['#2a0610', '#6a1020', '#b42a34', '#f0524a', '#ff9074', '#ffe0c0'], CL = ['#07050c', '#100c18', '#1d1628', '#30243c', '#5a3c48', '#b87848'], IR = ['#10141e', '#2c3444', '#5c6a80', '#a4b4c4', '#e8f0f0', '#ffffff'], WD = ['#140a08', '#32180e', '#5c2e16', '#8e5024', '#c88440', '#ffd488'], PL = ['#3c3440', '#7c6c70', '#bca894', '#ecdcb8', '#fff8e4', '#ffffff'];
    const CX = 62, CY = 76, R = 59, at = (d, r = R) => [CX + Math.cos(d * Math.PI / 180) * r, CY + Math.sin(d * Math.PI / 180) * r];
    // the curtain, and one hard spot on it
    P.back(['#08040c', '#14080f', '#280e10', '#481a10', '#7e3612', '#bc661a', '#eea236', '#ffdc7e'], (x, y) => { const d = Math.hypot(x - 63, y - 62), f = Math.sin(x / 3.6 + Math.sin(y / 26 + x / 17) * 0.8), g = (f > 0.35 ? 0.06 : f < -0.5 ? -0.07 : 0); if (d < 38) return clamp(0.96 - d / 170 + g * 0.9 + (y - 58) / 420, 0.1); return clamp(0.12 + (d < 40 ? 0.3 : 0) + clamp((y - 30) / 90) * 0.42 + g * (0.6 + y / 90), 0.01); });
    P.glow(64, 122, 90, '#ff9a30', { a: 0.5, ry: 50 });
    P.light = { key: [-0.4, 0.66, 0.6], amb: 0.03, pow: 0.86, rim: [0.8, 0.45], rc: ['#ffd8a0', '#ff7a58'], rw: 0.9 };

    // the hot trails: where everything has just been
    const trail = (a, b, w) => { const p = k => { const o = []; for (let i = 0; i <= 8; i++) o.push(at(a + (b - a) * i / 8, R + Math.sin(i / 8 * 3.14) * 1.5 * k)); return o; }; P.fill(TB(p(1), [0.1, w * 1.5, w * 1.9]), '#c0303a', { a: 0.4, fig: 0, out: 1 }); P.fill(TB(p(0), [0.1, w * 0.9, w * 1.25]), '#ff5648', { a: 0.95, fig: 0, out: 1 }); P.fill(TB(p(-1), [0.05, w * 0.25, w * 0.55]), '#ffe2b8', { fig: 0, out: 1 }); };
    trail(158, 188, 1.7); trail(206, 236, 1.5); trail(252, 286, 1.6); trail(298, 322, 1.5);

    // the tail of her hair, one great whip of it
    const tail = [[70, 38], [86, 35], [101, 45], [108, 65], [104, 85], [113, 97], [130, 94], [147, 78]]; lock(P, [[104, 70], [100, 86], [104, 100], [116, 110]], [4, 6, 4, 0.2], HR, { lit: -0.12, comb: 14 }); lock(P, tail, [4, 8, 9.6, 10, 9, 7, 4, 0.2], HR, { out: 1, lit: 0.02, comb: 22, wide: 1.8, every: 2.6, cast: [1, 3, 0.5] });
    P.form(TB([[82, 44], [84.6, 38], [84.6, 33]], [2.4, 2.8, 2.2]), { ramp: CR, rim: false, cast: [2, 0, 0.5] });

    // shoulders, and the dark cloth wound up her neck
    P.form(S([[12, 126], [28, 108], [50, 99], [76, 99], [98, 107], [114, 124], [120, 200], [6, 200]]), { ramp: CL, puff: 0.6, creases: [[[[40, 106], [62, 116], [90, 106]], 1.2, 3]] });

    // ---- the head
    const FX = 62, FY = 67, K = 1.02, T = p => turn(p.map(q => [q[0] + FX, q[1] + FY, ...q.slice(2)]), -0.09, FX, FY, K), t1 = (x, y) => T([[x, y]])[0];
    P.form(T(S([[-19, -10], [-16, -24], [-6, -32], [8, -32], [18, -25], [22, -10], [20, 6], [14, 14], [-14, 12]])), { ramp: HR, puff: 0.7, lit: -0.12 });
    P.form(T(S([[-7, 14], [12, 14], [13, 34], [-9, 34]])), { ramp: SK, lit: -0.1, rim: false });
    const fc = P.form(T(S([[0, -28], [13, -25], [18.4, -12], [18, 0], [16.4, 7.6], [11, 16.6], [3.6, 23.6], [-2.6, 25.4], [-6.4, 23.8], [-12, 16], [-16, 7], [-17, 0], [-17, -12], [-12, -25]])), { ramp: SK, puff: 0.3, amb: 0.3, pow: 0.5, rim: false, soft: 0.02, cast: [0, 4, 0.5] }), on = { clip: fc }, cut = (p, c, a = 1) => P.fill(T(S(p)), c, { clip: fc, a });
    // the light comes from under her: brow and temple go dark, the cheekbones throw their shadow up
    cut([[-20, -30], [20, -30], [20, -8], [8, -7], [-3, -5], [-10, -8], [-20, -6]], SK[2]); cut([[22, -30], [11, -30], [12.6, -8], [15, 0], [13, 6], [9.6, 11, 1], [10.6, 15], [6, 21], [2, 27], [18, 24], [26, 0]], SK[2]); cut([[24, -30], [15, -28], [16, -6], [16.6, 2], [14.6, 8], [12.4, 13], [8, 20], [18, 22], [28, 0]], SK[1], 0.8);
    cut([[-20, -30], [22, -30], [20, -15], [4, -14], [-8, -14], [-19, -13]], SK[1], 0.85);
    cut([[-14, 14.6], [-9, 13], [-5, 18.6], [0, 19.4], [6, 17], [3, 24], [-3, 26.6], [-8, 24]], SK[4], 0.8); cut([[-15.6, 6], [-10, 5.4], [-7.6, 9], [-9.6, 13], [-14, 11]], SK[4], 0.8); cut([[3, 6.4], [8, 4.8], [12, 6], [9.4, 10.6], [5, 11]], SK[4], 0.65);
    // sockets, nose
    cut([[0.6, -4.6], [6, -7], [13, -7], [16, -3.6], [14, 1.6], [6, 3.6], [1.4, 1.6]], SK[1], 0.9); cut([[-5.6, -4.4], [-9, -6.6], [-14, -6.4], [-17, -2.4], [-15, 2.2], [-10, 3.4], [-6, 1.6]], SK[1], 0.8);
    cut([[-3, -5], [0, -4], [0.6, 1], [1.6, 6.4], [0.4, 8.6], [-2.6, 6], [-2.4, 0]], SK[2]); cut([[-5, -5], [-2.8, -5], [-2.4, 1], [-2.6, 6.4], [-5, 7.4], [-4.6, 1]], SK[4]); cut([[-5.2, 7.2], [-2.6, 6.6], [0.6, 8], [-1.4, 8.8], [-4, 8.6]], SK[5], 0.7); P.line(T([[-4.8, 8.8], [-2.4, 9.3], [0.2, 8.8], [1.4, 7.4]]), [0.3, 0.8, 0.8, 0.3], SK[1], on);
    // eyes
    const eye = (x, y, m, k) => { const q = p => T(turn(p, -0.12, 0, 0).map(a => [x + a[0] * m * k, y + a[1], ...a.slice(2)])), hole = [[-4.8, 1.8, 1], [-2, -0.6], [1.6, -1.5], [5.6, -1.7, 1], [4.2, 1.2], [1, 2.3], [-2.4, 2.4]], op = P.raster([q(S(hole))]), i = q([[0.7, 0]])[0], r = 2.6; P.fill(q(S(hole)), '#f4dcb8'); if (!op) return;
      P.fill(E(i[0], i[1], r * k, r), '#3c1004', { clip: op }); P.fill(E(i[0], i[1] + 0.3, r * 0.82 * k, r * 0.84), '#d06a10', { clip: op }); P.fill(E(i[0], i[1] + 1, r * 0.66 * k, r * 0.56), '#ffd048', { clip: op }); P.fill(E(i[0], i[1], r * 0.36, r * 0.44), '#0c0204', { clip: op }); P.fill(q(S([[-4.8, 1.8, 1], [-2, -0.6], [1.6, -1.5], [5.6, -1.7, 1], [2, -0.4], [-2, 0.6]])), '#2a0c10', { clip: op, a: 0.6 }); P.fill(E(i[0] - 1, i[1] + 0.9, 0.7), '#ffffff', { clip: op });
      P.fill(q(S([[-5.8, 2.6, 1], [-2.4, -1.2], [1.6, -2.6], [6, -2.8], [10.4, -5.4, 1], [7.4, -1.6], [5, -1], [1.4, -0.9], [-1.9, 0.1]])), '#12050a'); P.line(q([[-2.4, 2.9], [1.4, 2.9], [5, 1.2]]), [0.3, 0.8, 0.4], '#12050a'); P.line(q([[-2, -3.6], [2, -4.8], [7, -4.8]]), [0.3, 0.8, 0.3], '#f0524a'); };
    eye(7.8, 0, 1, 1); eye(-10, 0.2, -1, 0.84);
    P.fill(T(S([[1, -5.4, 1], [1.8, -7.6], [8, -10.8], [17, -12.4, 1], [10, -8.4], [4, -6]])), HR[0]); P.fill(T(S([[-5.4, -5.2, 1], [-6, -7.4], [-11, -9.6], [-17, -9.6, 1], [-11.6, -7.4]])), HR[0]);
    for (const [x, k] of [[8.6, 1], [-10.6, 0.8]]) P.fill(T(S([[x, 3.8, 1], [x + 1.2 * k, 6], [x, 10, 1], [x - 1.2 * k, 6]])), '#f0524a', on);          // (stage paint: a coral tear under each eye)
    // the half-smile
    P.fill(T(S([[-9, 14.6, 1], [-5, 13.4], [-3.2, 14], [-1, 13.2], [3, 13], [7.4, 11, 1], [3, 15], [-3, 15.6]])), '#7e2028', on); P.fill(T(S([[-7.4, 15], [-3, 15.2], [2.6, 14.4], [4.4, 13.6], [1.6, 17.4], [-3, 18.2], [-6, 17]])), '#e0604c', on); P.fill(T(S([[-5, 16.6], [-2, 16.8], [1, 16], [-1, 17.6], [-4, 17.6]])), '#ffb488', on); P.line(T([[-9.2, 14.6], [-5, 15], [-2, 15.2], [3, 14.2], [8, 10.6]]), [0.5, 0.9, 1, 0.9, 0.5], '#2a060c', on); 
    P.line(T([[-15.6, 7], [-11.8, 15.4], [-6.4, 23], [-2.6, 24.8], [3, 23]]), [0.3, 1, 1.2, 0.4], SK[5], on);

    // hair: the cap of it pulled up to the band, and the short front of it loose
    P.fill(T(S([[-19, -30], [18, -30], [18, -12], [11, -13], [5, -9], [-1, -14], [-6, -9], [-11, -13], [-16, -5]])), SK[0], { clip: fc, a: 0.55 });
    const cs = { rim: false, cast: [0, 1.6, 0.4], comb: 10, wide: 1.4, every: 2.2 };
    for (const [a, w, l] of [[[[6, -36], [-9, -35], [-19.4, -25], [-21, -8], [-18, 8]], [2, 6, 5.4, 3.4, 0.15], 0], [[[4, -36.4], [19, -32.4], [23, -14], [21.6, 0], [19, 12]], [2, 6, 5, 3.2, 0.15], -0.06], [[[8, -35], [12, -28], [16, -18], [14.6, -8]], [2, 5.4, 4, 0.15], 0.02], [[[7, -35], [-4, -31], [-12, -21], [-14.6, -8]], [2, 5.4, 4, 0.15], 0.06], [[[8, -35], [6, -28], [8, -18], [5, -7]], [2, 5, 4, 0.15], 0.06], [[[7, -35], [0, -29], [-3, -19], [-7, -7]], [2, 5.4, 4, 0.15], 0.1]]) lock(P, T(a), w, HR, { lit: l, ...cs });
    // the collar, in front of the chin's shadow
    for (const [p, w, l] of [[[[40, 104], [60, 111], [86, 103]], 5, -0.1], [[[44, 97], [60, 103], [82, 96]], 5, 0], [[[48, 92], [62, 96.6], [78, 91]], 4, 0.06]]) P.form(TB(p, [w * 0.8, w, w * 0.8]), { ramp: CL, puff: 0.7, lit: l, cast: [0, 2, 0.5] });

    // ---- the things in the air
    // a torch, end over end
    { const [x, y] = [3, 55], a = 2.2, q = p => turn(p.map(z => [z[0] + x, z[1] + y, ...z.slice(2)]), a - Math.PI / 2, x, y); P.glow(...q([[0, -9]])[0], 34, '#ff8a28', { a: 0.8 });
      P.form(q(TB([[0, 2], [0, 24]], [2.4, 1.9])), { ramp: WD, out: 1 }); P.form(q(TB([[0, -5], [0, 4]], [4, 3.2])), { ramp: CR, out: 1, creases: [[q([[-4, -1], [4, 1]]), 0.6, 1.6], [q([[-4, 2.4], [4, 4]]), 0.6, 1.6]] });
      for (const [k, c] of [[1, '#a82810'], [0.84, '#f2641c'], [0.64, '#ffb038'], [0.4, '#fff4c0']]) P.fill(q(S([[0, 1], [-6.4, -5], [-5.6, -12], [-10, -19, 1], [-3, -17], [-1, -27, 1], [3, -18], [8, -21, 1], [6, -11], [6.6, -4]].map(z => [z[0] * k, z[1] * k - (1 - k) * 4, ...z.slice(2)]))), c, { out: 1 }); }
    // a plate, showing its edge
    { const [x, y] = at(243), a = -0.5; P.form(E(x, y, 12.6, 6.4, a), { ramp: PL, puff: 0.3, lit: 0.06 }); P.fill(E(x, y + 0.2, 9.2, 4.3, a), '#c8b498'); P.fill(E(x + 0.2, y - 0.2, 8.6, 3.8, a), '#f0e0c0'); const rg = E(x, y, 10.9, 5.3, a); P.line(rg.concat([rg[0]]), 0.8, '#d8423c'); P.line([[x - 9, y + 7.4], [x - 1, y + 5.6], [x + 6, y + 1.6]], [0.2, 1, 0.2], '#ffffff'); }
    // a ball
    { const [x, y] = [90, 24.6], b = P.form(E(x, y, 7), { ramp: CR, lit: 0.06 }); P.fill(turn(S([[x - 9, y - 1.6], [x, y + 1.4], [x + 9, y - 1.6], [x + 9, y + 2.2], [x, y + 5], [x - 9, y + 2.2]]), 0.5, x, y), '#fff0d0', { clip: b }); P.fill(E(x - 2.4, y + 4.4, 1.6, 1), '#ffffff', { clip: b }); }
    // the knife: what you should be looking at
    { const [x, y] = [120, 44], a = 2.5, q = p => turn(p.map(z => [z[0] + x, z[1] + y, ...z.slice(2)]), a, x, y); P.form(q(TB([[0, 9], [0, 22]], [2.4, 2.8])), { ramp: WD, out: 1 }); P.form(q(TB([[-5, 8], [5, 8]], 1.5)), { ramp: ['#3a1c0a', '#a86a1c', '#f0c050', '#fffbe0'], out: 1 });
      const o = [[-3.2, 7, 1], [-3.6, -8], [0.6, -25, 1], [4, -8], [3.2, 7, 1]], b = P.form(q(S(o)), { ramp: IR, out: 1, puff: 0.3, rim: false }); P.fill(q(S([[0.6, -25, 1], [4, -8], [3.2, 7, 1], [0.4, 7, 1]])), '#4c5a70', { clip: b, out: 1 }); P.fill(q(S([[0.6, -25, 1], [-3.6, -8], [-3.2, 7, 1], [0.4, 7, 1]])), '#f6faf4', { clip: b, out: 1 });
      const g = q([[-1, -12]])[0]; P.glow(...g, 16, '#fff0d0', { a: 0.8 }); P.fill(turn(G([[g[0] - 11, g[1]], [g[0] - 1, g[1] - 0.9], [g[0], g[1] - 11], [g[0] + 1, g[1] - 0.9], [g[0] + 11, g[1]], [g[0] + 1, g[1] + 0.9], [g[0], g[1] + 11], [g[0] - 1, g[1] + 0.9]]), 0.2, ...g), '#ffffff', { out: 1 }); }

    // ---- her hands, too quick to see
    for (const [p, w, c, a] of [[[[-8, 104], [4, 92], [18, 88], [32, 94]], 5, '#6a1020', 0.5], [[[-6, 101], [5, 90], [18, 86], [30, 91]], 2.4, '#c97a3a', 0.6], [[[-2, 101], [8, 93], [19, 90.6], [30, 95]], 1.4, '#ffe6a6', 0.7]]) P.fill(TB(p, [0.1, w, w * 0.9, 0.1]), c, { a });
    { const X = 4, Y = 8, g = p => p.map(q => [q[0] + X, q[1] + Y, ...q.slice(2)]), J = { ramp: SK, lit: 0.04, cast: [1, 1.4, 0.6], rim: false, soft: 0.03 };
      P.form(g(TB([[56, 186], [38, 138], [24, 104]], [13, 9, 5.4])), { ramp: CR, cast: [2, 2, 0.5], creases: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [g([[14 + i * 2, 104 + i * 5], [25 + i * 2.4, 107 + i * 5], [40 + i * 2.8, 101 + i * 5]]), 0.7, 2]) });
      P.form(g(TB([[21, 96], [27, 91], [28.6, 84.6], [27.4, 80.6]], [3.4, 3, 2.6, 2])), J);
      P.form(g(S([[19, 104], [12, 97], [10, 90], [14, 86], [22, 88], [27, 95], [28, 103]])), { ...J, puff: 0.6 });
      for (const [a, w] of [[[[20.6, 91], [20.4, 82], [18, 75], [18.4, 71]], 2.8], [[[17, 90], [15.6, 80], [12, 72.6], [11.8, 69]], 2.9], [[[13.6, 91], [11, 82], [6.6, 75.4], [6, 72]], 2.8], [[[11.8, 94], [7.4, 87.4], [2.4, 82.6], [1.4, 79.6]], 2.5]]) { P.form(g(TB(a, [w * 1.1, w * 1.04, w * 0.96, w * 0.66])), J); }
      P.fill(g(S([[14, 97], [19, 93], [24, 97], [22, 102], [17, 102]])), SK[4], { a: 0.4 }); }
    P.sparks(22, ['#ffe0a0', '#ffb040', '#ff8a60'], { seed: 17, box: [0, 26, 128, 100] });
    dim(P, 0.6, '#08030a', 62, 60);
  });
})();
