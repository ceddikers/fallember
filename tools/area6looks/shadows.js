'use strict';
// YOUR OWN SHADOWS (act 3, elite). The light's so strong at the top that the party's shadows have got up. Flat black, a thin gold edge, still joined to their owners' feet: the legs are lying along the grass, and from the knees up they've peeled off it and stood.
// Ash's is bent over him with the sword point down. Simon's is one straight line out of the sun, back foot to point, coming at the same spot. Sophie's has her hand out and the book open over it. No faces. Everything's in this block: no names outside it.
{
  const W = 400, H = 225, SX = 338, SY = 82, hill = x => 178 - 48 * Math.pow(clamp(x / 400, 0, 1), 1.15) + 4 * Math.sin(x * 0.021 + 0.6);
  // one flat shape, whole pixels, out of limbs, locks and outlines
  function shape(paint) {
    const [c, g] = a6Cv(W, H); g.fillStyle = '#fff'; const X = q => q.x ?? q[0], Y = q => q.y ?? q[1], poly = P => { g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q)))); g.closePath(); g.fill(); };
    const cap = (a, b, r, q = r) => { const [ax, ay] = a, [bx, by] = b, n = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1; for (let i = 0; i <= n; i++) { const k = i / n; g.beginPath(); g.arc(lerp(ax, bx, k), lerp(ay, by, k), Math.max(0.5, lerp(r, q, k)), 0, TAU); g.fill(); } };
    const lock = (P, w, tip = 0.4) => { for (const [, a, b, r, q] of a5Lock(P, w, tip, 8)) cap([a.x, a.y], [b.x, b.y], r, q); }, sp = (P, n = 8) => poly(a5Sp(P, n)), line = (P, w) => { for (let i = 1; i < P.length; i++) cap(P[i - 1], P[i], w[i - 1], w[i]); };
    // a limb that swells and thins like one: joints and how thick at each
    const limb = (P, R) => { const S = a5Sp(P, 10, true), n = S.length - 1; for (let i = 0; i < n; i++) { const z = i / n * (P.length - 1), j = Math.min(P.length - 2, Math.floor(z)), f = z - j, r = lerp(R[j], R[j + 1], f) + 0.11 * Math.min(R[j], R[j + 1]) * Math.sin(Math.PI * Math.pow(f, 0.8)); cap([S[i].x, S[i].y], [S[i + 1].x, S[i + 1].y], r, r); } };
    // a strip of cloth: a line, half its width at each point, and a torn end
    const band = (P, w, tear = 1) => { const S = a5Sp(P, 8, true), n = S.length - 1, A = [], B = []; let dx = 1, dy = 0; for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, z = i / n * (P.length - 1), j = Math.min(P.length - 2, Math.floor(z)), r = lerp(w[j], w[j + 1], smooth(z - j)); dx = (b.x - a.x) / L; dy = (b.y - a.y) / L; A.push([S[i].x - dy * r, S[i].y + dx * r]); B.push([S[i].x + dy * r, S[i].y - dx * r]); } const e = S[n], r = w[w.length - 1], q = (k, s) => [e.x + dx * k - dy * s * r, e.y + dy * k + dx * s * r]; poly([...A, ...(tear ? [q(3, 0.9), q(-2, 0.5), q(1.5, 0.15), q(-5, -0.25), q(4, -0.8)] : []), ...B.reverse()]); };
    paint({ g, poly, cap, lock, sp, line, limb, band }); const D = g.getImageData(0, 0, W, H).data, M = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] > 118 ? 1 : 0; return M;
  }
  const at = (o, a) => { const u = castAt({ x: o[0], y: o[1] }, a); return (k, s = 0) => { const p = u(k, s); return [p.x, p.y]; }; };
  const ASH = [256, 213], SOPH = [108, 207], SIM = [374, 205];
  // ---------------------------------------------------------------- Ash's
  const ashS = ({ g, cap, lock, sp, poly, limb, band, line }) => {
    g.translate(-12, 2);
    limb([[265, 209], [234, 208], [202, 203], [174, 188], [154, 156]], [1.5, 2.4, 4.6, 8.8, 14]); limb([[271, 208], [246, 201], [218, 191], [193, 174], [170, 150]], [1.5, 2.4, 4.4, 8.4, 14]);
    sp([[143, 164], [146, 142], [139, 118], [138, 98], [152, 81], [171, 77], [181, 86], [182, 106], [171, 134], [182, 156], [164, 168]]);
    // the coat, blown back off the hip
    sp([[150, 126], [128, 136], [110, 134], [84, 140, 1], [103, 147], [92, 154, 1], [112, 156], [96, 168, 1], [118, 166], [114, 178, 1], [138, 168], [160, 160]]); sp([[176, 134], [190, 146], [198, 160, 1], [186, 158], [184, 168, 1], [168, 158]]);
    band([[156, 80], [139, 70], [130, 52], [113, 44], [100, 24], [74, 20]], [6, 6.6, 3, 7.4, 3.2, 7]); band([[158, 76], [142, 58], [138, 38], [124, 24], [118, 4]], [5, 5.4, 2.4, 5.4, 3]); cap([151, 80], [174, 76], 7, 6);
    // the head, looking down at him
    sp([[158, 40], [157, 54], [162, 66], [172, 73], [183, 74.4], [188.6, 71, 1], [188, 66, 1], [190, 63, 1], [189.4, 60.6, 1], [195.6, 58, 1], [190.6, 49.6], [191, 41], [184, 30], [168, 28]]);
    for (const [P, w] of [[[[186, 40], [180, 26], [168, 14], [150, 7]], 8], [[[180, 42], [170, 25], [156, 18], [135, 16]], 8.4], [[[174, 44], [160, 33], [146, 30], [125, 34]], 8], [[[188, 38], [186, 24], [178, 11], [170, -2]], 6.6], [[[190, 38], [194, 24], [191, 13], [186, 3]], 5], [[[168, 50], [154, 44], [143, 45], [126, 50]], 6.6], [[[190, 40], [199, 32], [202, 24], [203, 15]], 3.6], [[[187, 38], [195, 37], [200, 41], [202, 48]], 3.2]]) lock(P, w);
    // both arms out in front of him, and the sword
    limb([[153, 97], [191, 107], [230, 71]], [11.4, 7.6, 4]); limb([[170, 88], [203, 84], [226, 53]], [10, 6.8, 3.8]); cap([229, 70], [231.4, 64], 5.2, 4.8); cap([225, 53], [226.6, 47], 4.8, 4.6); poly([[212, 80], [222, 83], [226, 75], [218, 71]]); poly([[212, 62], [221, 67], [227, 59], [219, 56]]);
    const q = at([231, 70], 73.5), w = 5.6; poly([q(3, -w), q(40, -w - 0.4), q(66, -w), q(82, -w + 1.8), q(97, 0.6), q(84, w - 0.6), q(73, w), q(71, w - 2, 1), q(68, w + 0.3), q(3, w)]); poly([q(-1.6, -13), q(1, -14), q(4.6, -5), q(4.6, 5), q(1, 13), q(-2, 12), q(-1.4, 0)]); line([q(-40), q(2)], [2.2, 2.4]); cap(q(-41), q(-41), 3.8);
  };
  // ---------------------------------------------------------------- Sophie's
  const sophS = ({ cap, lock, sp, limb, band, poly }) => {
    limb([[105, 207], [84, 205], [66, 198], [53, 180], [44, 154]], [1.2, 1.9, 3.2, 5, 6.4]); limb([[111, 206], [90, 200], [75, 190], [64, 174], [58, 152]], [1.2, 1.9, 3.2, 5, 6.4]);
    sp([[41, 120], [30, 138], [6, 150, 1], [20, 152], [14, 164, 1], [30, 158], [37, 169, 1], [47, 160], [60, 168, 1], [65, 158], [80, 158, 1], [68, 140], [60, 120]]); sp([[39, 98], [43, 111], [40, 123], [60, 123], [60, 111], [67, 99], [55, 92]]);
    // the bow at her back, and its ends
    sp([[43, 118], [32, 104], [17, 101, 1], [21, 113], [38, 123]]); sp([[42, 121], [28, 119], [13, 127, 1], [27, 131], [43, 127]]); band([[41, 122], [28, 134], [16, 134], [2, 142]], [1.8, 2.4, 1.2, 2.8]);
    cap([53, 95], [57, 86], 4.2, 3.8); sp([[45, 66], [45, 78], [51, 88], [59, 92.6], [66, 92], [70, 87.4, 1], [69.4, 84, 1], [73.4, 80.6, 1], [70.4, 75], [70.6, 67], [64, 57], [52, 57]]);
    // the hair: a fringe, and one long tail of it gone out on the wind, tied up with a ribbon
    for (const [P, w] of [[[[46, 62], [30, 60], [18, 74], [4, 74], [-10, 88]], 9.6], [[[46, 68], [34, 74], [26, 90], [12, 96], [2, 108]], 6.6], [[[48, 60], [32, 52], [16, 58], [-4, 58]], 5], [[[60, 58], [70, 59], [74, 65], [74, 74]], 3.6], [[[50, 78], [44, 88], [47, 98], [42, 108]], 3]]) lock(P, w);
    sp([[42, 56], [30, 40], [14, 38, 1], [21, 52], [38, 62]]); sp([[44, 56], [40, 38], [52, 24, 1], [55, 40], [50, 57]]); band([[42, 56], [26, 34], [12, 30], [-4, 16]], [1.6, 2.4, 1.2, 2.8], 0); cap([44, 57], [46, 56], 3.2);
    // her arm, the wide sleeve hanging off it, the palm up, and the book open over it with its pages going
    limb([[62, 102], [78, 107], [95, 93]], [6, 5, 2.6]); sp([[72, 102], [86, 95], [95, 92], [98, 100], [93, 121, 1], [88, 113], [81, 116, 1], [76, 110], [68, 110]]); cap([96, 92], [99, 89], 2.8, 3.4); for (const [a, l] of [[-122, 10], [-98, 13], [-78, 13], [-56, 12], [-10, 8]]) { const u = at([99, 88], a), v = at(u(l * 0.55), a + 14); cap(u(1), u(l * 0.55), 1.6, 1.3); cap(u(l * 0.55), v(l * 0.5), 1.2, 0.5); }
    limb([[42, 102], [32, 112], [22, 106]], [5, 3.6, 2]);
    poly([[78, 60], [86, 53], [94, 62], [103, 53], [114, 57], [113, 72], [103, 68], [95, 77], [86, 70], [78, 74]]); for (const [x, y, a, s] of [[92, 41, -34, 4.2], [80, 40, 18, 3.6], [104, 40, 24, 3.4], [84, 27, -50, 3]]) { const u = at([x, y], a); poly([u(-s, -s * 0.6), u(s, -s * 0.7), u(s * 0.9, s * 0.5), u(-s * 0.8, s * 0.7)]); }
  };
  // ---------------------------------------------------------------- Simon's: gliding in off one foot, everything he's got behind the point
  const simS = ({ cap, lock, sp, poly, line, limb, band }) => {
    limb([[371, 205], [352, 204], [338, 196], [331, 177], [335, 152], [346, 124]], [1.2, 1.8, 2.6, 3.8, 6.8, 10.4]); limb([[349, 121], [372, 108], [394, 82]], [10.6, 6.8, 3.4]); limb([[393, 83], [402, 75], [412, 74]], [3.4, 2.8, 1]); poly([[380, 88], [393, 76], [399, 82], [388, 97]]);
    sp([[356, 112], [342, 100], [330, 78], [318, 70], [308, 76], [308, 90], [318, 104], [328, 120], [342, 132], [358, 128]]); band([[348, 122], [360, 133], [361, 149], [376, 163], [390, 164]], [5.6, 6, 3, 4, 0.5], 0); band([[344, 126], [349, 140], [345, 155], [354, 170]], [5, 5, 2.6, 0.5], 0);
    cap([314, 78], [308, 68], 4.6, 4.4); sp([[313, 53], [305, 48], [296, 51], [291.4, 58], [291.8, 63.4, 1], [286.6, 67.4, 1], [290.6, 69.6, 1], [291, 74.4, 1], [297, 78], [306, 75], [313, 67]]);
    sp([[300, 51], [291, 37, 1], [306, 45]]); sp([[306, 48], [310, 31, 1], [317, 51]]); for (const [P, w] of [[[[304, 50], [293, 48], [285, 54], [282, 65]], 3.8], [[[308, 54], [297, 57], [293, 65], [289, 75]], 2.4], [[[312, 54], [321, 51], [324, 44], [332, 40]], 3.4], [[[312, 60], [322, 60], [327, 55], [335, 55]], 2.8]]) lock(P, w);
    // the plait, swung right round
    lock([[312, 66], [326, 62], [342, 70], [356, 68], [370, 76], [384, 70]], 3, 1); for (const p of [[322, 63], [332, 65], [342, 70], [352, 69], [362, 71], [372, 76]]) cap(p, p, 3.1);
    // the arm behind him for balance, the arm in front, the thin sword with wings on its guard
    limb([[322, 80], [338, 54], [334, 26]], [6, 4.4, 2.4]); cap([334, 26], [330, 21], 2.8, 2.8); for (const [a, l] of [[-168, 10], [-140, 12], [-116, 11], [-60, 8]]) { const u = at([330, 21], a); cap(u(1), u(l), 1.4, 0.5); }
    limb([[312, 86], [304, 106], [290, 119]], [6.6, 4.8, 3]); poly([[298, 108], [303, 113], [294, 122], [287, 116]]); cap([290, 119], [288, 121], 3.8, 3.6); const q = at([287, 122], 121); poly([q(0, -2.2), q(20, -1.7), q(50, 0), q(20, 1.6), q(0, 2.2)]); line([q(-10), q(2)], [1.8, 1.8]); for (const [a, l] of [[34, 14], [208, 14], [62, 11], [180, 11]]) { const u = at([288, 121], a), v = at(u(l * 0.55), a < 121 ? a + 38 : a - 38); line([u(0), u(l * 0.55), v(l * 0.6)], [1.6, 1.5, 0.5]); }
  };
  // one of them put into the picture. far: how much light's between us and it. [x0, x1, y0]: where it's still lying on the grass
  function stand(g, paint, sd, far, [x0, x1, y0]) {
    const M = shape(paint), G = g.getImageData(0, 0, W, H).data, on = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? M[y * W + x] : 0), off = (x, y) => x < 0 || x >= W || y < 0, BK = far ? a6R(['#0b0c1e', '#12152f', '#1b2042', '#2c335e']) : a6R(['#020206', '#080a16', '#10142a', '#222a4a']);
    // it comes away behind them in strands, the way the light's blowing
    for (let y = 2; y < 190; y++) for (let x = 1; x < W; x++) { if (!on(x, y) || on(x - 1, y) || !on(x + 13, y)) continue; const nb = flbNoise(y * 0.13 + x * 0.05, 5.5, sd), L = Math.max(0, nb - 0.48) * 58 * (0.4 + 0.6 * hash2(y, x >> 3, sd + 1)); for (let j = 1; j < L; j++) { const z = j / L, Y = Math.round(y - j * 0.26 - 2.4 * z * Math.sin(j * 0.16 + y)), X = x - j; if (on(X, Y)) break; if (hash2(X >> 1, y, sd + 2) < z * 0.86 - 0.1) continue; a6Px(g, X, Y, z > 0.6 ? '#3c3860' : far ? '#12142e' : '#060710'); } }
    g.drawImage(a6Img((x, y) => {
      if (!on(x, y)) return 0; let nx = 0, ny = 0, e = 9; for (let r = 1; r <= 2; r++) { for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) { const X = Math.round(x + u * r), Y = Math.round(y + v * r); if (!on(X, Y) && !off(X, Y)) { nx += u; ny += v; if (e > r) e = r; } } if (e < 9) break; }
      const i = (y * W + x) * 4, lie = y > y0 ? clamp((x - x0) / (x1 - x0), 0, 1) : 0, dx = SX - x, dy = SY - y, D = Math.hypot(dx, dy) || 1, n = Math.hypot(nx, ny) || 1, f = (nx * dx + ny * dy) / n / D, hot = Math.exp(-D / 62), h = hash2((x + y) / 4 | 0, (y - x) / 6 | 0, sd + 5);
      if (e === 1 && lie < 0.6) { if (f > 0 && h > 0.04) return PK(hot > 0.4 ? '#fffbe0' : f > 0.5 ? '#ffe9a0' : '#f4bc54'); if (f > -0.55 && h > 0.16) return PK(hot > 0.4 ? '#ffdc80' : '#b87c3c'); if (h > 0.55) return PK('#54405c'); } else if (e === 2 && f > 0.2) { if (hot > 0.44) return PK('#ffdc80'); if (h > 0.4) return PK(f > 0.6 ? '#5c4030' : '#2c2028'); }
      // the grass it was lying on is still in it, less the further it's got off it
      const a = x + y * 0.55, s = hash2(Math.floor(a / 2), Math.floor((y + 7 * hash2(Math.floor(a / 2), 1, sd)) / 9), sd + 7), up = clamp((y - 110) / 90, 0, 1), c = a6Pick(BK, 0.15 + (s > 0.84 ? 2.5 : s > 0.55 ? 1.2 : 0.1) * (0.16 + 0.84 * up), x, y); return lie > bayer(x, y) * 0.8 + 0.1 ? packRGB(G[i] * 0.26, G[i + 1] * 0.27, G[i + 2] * 0.44) : c;
    }), 0, 0);
  }
  A6.shadows = { act: 3, tier: 'elite', name: 'Your Own Shadows', fig: () => { const [c, g] = a6Cv(W, H); stand(g, ashS, 37, 0, [190, 240, 176]); return [{ c, w: W, h: H, ox: -200, oy: -206 }]; }, finish: { bloom: 0.8, vig: 0.34, th: 205 }, draw(S) {
    const g = S.g; a6Dune(g, { sx: SX, sy: SY + 36, light: 1.15, wind: 1.3, hill, hz: 148 });
    // the light coming past them
    g.drawImage(a6Img((x, y) => { const a = Math.atan2(y - SY, x - SX), d = Math.hypot(x - SX, y - SY); if (y > hill(x) || d < 16) return 0; const r = flbNoise(a * 7 + 40, 3.3, 41), k = clamp((r - 0.6) * 9, 0, 1) * Math.exp(-d / 230) * 1.15; return k > bayer(x, y) + 0.08 ? PK('#fff2bc') : 0; }), 0, 0);
    // and every blade of grass's
    for (let i = 0; i < 150; i++) { const x = 400 * hash2(i, 1, 71), y = 160 + 66 * hash2(i, 2, 71), n = 5 + 11 * hash2(i, 3, 71) * (y / 200), b = 0.35 + 0.5 * hash2(i, 4, 71); if (y < hill(x) + 6) continue; for (let j = 0; j < n; j++) { const z = j / n; a6Px(g, x - j * b * (0.4 + z), y - j, z > 0.75 ? (hash2(i, 5, 71) > 0.7 ? '#c89850' : '#2c3058') : '#05060e', z < 0.4 && n > 10 ? 2 : 1, 1); } }
    stand(g, sophS, 11, 1, [58, 92, 184]); stand(g, simS, 23, 0, [338, 362, 184]); stand(g, ashS, 37, 0, [176, 232, 176]);
    for (const [k, p, q] of [['mage', 'braced', SOPH], ['duelist', 'braced', SIM], ['heroGC', 'guard', ASH]]) a6Put(g, a6Rim(a6Hero(k, p, 3), '#ffeaa0', -1, -0.3, { w: 2, dim: 0.1, to: '#1c1438' }), q[0], q[1]);
    a6Tuft(g, 92, 126, 210, { h: 7, seed: 3 }); a6Tuft(g, 240, 274, 216, { h: 7, seed: 4 }); a6Tuft(g, 358, 392, 208, { h: 7, seed: 5 });
  } };
}
