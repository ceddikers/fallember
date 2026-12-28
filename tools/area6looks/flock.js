'use strict';
// THE FLOCK (act 1). Ten thousand starlings with one mind. It makes itself into what it needs. Names start with flk.
{
  // the shape it's in: one bird, coming down with its feet first
  const parts = [
    // the wing on this side, up and out, its last feathers apart
    [[222, 92], [206, 62], [178, 38], [140, 20], [96, 10], [50, 8], [2, 18, 1], [-4, 26, 1], [30, 28], [-8, 40, 1], [-8, 48, 1], [36, 42], [4, 60, 1], [8, 67, 1], [48, 54], [24, 76, 1], [32, 80, 1], [66, 62], [54, 84, 1], [64, 85, 1], [92, 68], [124, 76], [156, 82], [184, 94], [208, 112]],
    // the far one
    [[220, 92], [232, 58], [258, 30], [296, 10], [340, -4], [420, -18], [430, 6, 1], [386, 14], [424, 26, 1], [418, 34, 1], [372, 30], [402, 50, 1], [392, 56, 1], [350, 44], [370, 70, 1], [360, 74, 1], [326, 56], [336, 80, 1], [326, 82, 1], [298, 70], [276, 86], [258, 106]],
    // its body, and its tail spread out behind to stop itself
    [[204, 92], [222, 82], [244, 92], [260, 110], [276, 124], [316, 132, 1], [310, 140, 1], [288, 136], [316, 150, 1], [306, 156, 1], [282, 144], [302, 168, 1], [290, 170, 1], [270, 148], [276, 176, 1], [264, 174, 1], [254, 146], [232, 138], [212, 124], [200, 108]],
    // its head: low, the beak hooked
    [[214, 88], [198, 84], [184, 84], [170, 88], [160, 96], [151, 100], [143, 108], [142, 120, 1], [150, 114], [160, 114], [170, 118], [184, 122], [204, 124], [220, 116]],
    // and its feet, out in front
    [[214, 118], [198, 128], [184, 136], [170, 136], [150, 130, 1], [160, 140], [140, 142, 1], [157, 147], [142, 156, 1], [164, 153], [160, 165, 1], [174, 150], [190, 146], [208, 140], [226, 130]],
    [[232, 128], [218, 142], [206, 152], [192, 154], [174, 150, 1], [182, 159], [164, 163, 1], [180, 166], [168, 177, 1], [188, 171], [186, 183, 1], [198, 167], [212, 162], [228, 152], [242, 138]],
  ];
  A6.flock = { act: 1, tier: 'common', name: 'The Flock', finish: { bloom: 0.8, vig: 0.3 }, draw(S) {
    const g = S.g; a6Sea(g, { light: 1.5, rough: 0.7, boats: 34, hz: 150, sx: 330 });
    // the sky it's in is a good deal lighter than the rest of the night
    { const SK = a6R(['#0c1838', '#142450', '#1f3468', '#34487c', '#58608c', '#8c7494', '#c08c90', '#eca888', '#fcce94', '#ffeab8', '#fffae0']), im = a6Img((x, y) => { if (y > 150) return 0; const n = Math.exp(-Math.pow((x - 330) / 190, 2)), k = clamp(y / 150, 0, 1), c = flbNoise(x / 70, y / 7, 501) * 0.6 + flbNoise(x / 22, y / 3.4, 502) * 0.36; let v = 1.3 + 3.6 * Math.pow(k, 1.2) + 5.2 * n * Math.pow(k, 1.9) + (c > 0.55 ? (c - 0.55) * 9 * (0.4 + k) : 0); return a6Pick(SK, v, x, y); }); g.drawImage(im, 0, 0); }
    for (const [x, sc] of [[14, 0.3], [60, 0.18], [96, 0.24], [246, 0.17], [298, 0.21], [352, 0.32], [388, 0.19]]) { const y = 152 + 30 * (sc - 0.17) / 0.16; a6Ship(g, x, y, sc, { rim: x > 220 ? '#8c6458' : '#28305c', lamps: 0, sail: ['#04060f', '#080c1c', '#0e1430', '#1a2348'] }); if (x > 220) { a6Px(g, x - 6 * sc * 4, y - 3, '#ffd884', 2, 2); a6Px(g, x + 5 * sc * 4, y - 4, '#fff0c0', 2, 2); for (let k = 2; k < 12; k += 2) a6Px(g, x - 6 * sc * 4 + (hash2(k, x, 5) - 0.5) * 3, y + k, '#d89850', 2, 1); } }
    const [m, mq] = a6Cv(400, 225); mq.fillStyle = '#fff'; for (const L of parts) a6Poly(mq, a5Sp(L, 7).map(v => [v.x, v.y]), () => '#ffffff'); const M = mq.getImageData(0, 0, 400, 225).data, on = (x, y) => (x >= 0 && y >= 0 && x < 400 && y < 225 ? M[((y | 0) * 400 + (x | 0)) * 4 + 3] > 0 : 0), [b1, bq] = a6Cv(400, 225); bq.imageSmoothingEnabled = true; bq.filter = 'blur(9px)'; bq.drawImage(m, 0, 0); const B = bq.getImageData(0, 0, 400, 225).data, soft = (x, y) => B[((clamp(y, 0, 224) | 0) * 400 + (clamp(x, 0, 399) | 0)) * 4 + 3] / 255;
    // everything under it's gone dark, one lamp at a time
    { const sh = g.createRadialGradient(130, 200, 20, 130, 200, 200); sh.addColorStop(0, 'rgba(2,3,12,0.6)'); sh.addColorStop(0.7, 'rgba(2,3,12,0.34)'); sh.addColorStop(1, 'rgba(2,3,12,0)'); g.fillStyle = sh; g.fillRect(0, 150, 400, 75); }
    a6Deck(g, { x: 162, y: 190, lamp: 0 }); a6Put(g, a6Rim(a6Hero('heroGC', 'guard'), '#ffc890', 1, 0, { w: 1, dim: 0.5 }), 76, 215, { right: true });
    // ten thousand of them. Which way they go: along the wings, out from its chest, and round it at the edges
    const dir = (x, y) => { const dx = x - 222, dy = y - 96, wing = (Math.abs(dx) > 22 && y < 92 - 0.1 * Math.abs(dx)), a = wing ? Math.atan2(dy * 0.7 - 6 + 0.0012 * dx * dx * 0.2, dx) : Math.atan2(dy + 30, dx * 1.6 - 12); return a + 0.9 * (flbNoise(x / 24, y / 18, 521) - 0.5); }, C = ['#010208', '#03040c', '#060815', '#0d1024', '#1c1c3a'], tick = (x, y, a, l, c) => { const n = Math.max(1, Math.round(l)); g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(Math.round(x + Math.cos(a) * (i - n / 2)), Math.round(y + Math.sin(a) * (i - n / 2)), 1, 1); };
    for (let i = 0; i < 34000; i++) { const x = hash2(i, 1, 531) * 408 - 4, y = hash2(i, 2, 531) * 186 - 4, k = soft(x, y), inn = on(x, y); if (k < 0.004) continue; const wv = flbNoise(x / 15 + y / 40, (y - Math.abs(x - 222) * 0.3) / 7, 532), core = x > 138 && x < 262 && y > 82 ? 0.4 : 0, p = inn ? 0.36 + 0.9 * wv + core + 0.5 * Math.max(0, 1 - Math.abs(k - 0.56) * 5) : 0.16 * Math.pow(k, 1.7) * (0.4 + wv); if (hash2(i, 3, 531) > p) continue; const a = dir(x, y), e = inn && (!on(x + 2, y + 1) || !on(x + 1, y + 3)), h = hash2(i, 4, 531); tick(x, y, a, inn ? 2 + 2.6 * h : 1 + 1.6 * h, e && h > 0.55 && x > 150 ? (h > 0.8 ? '#f0a878' : '#8c5468') : C[Math.floor(h * h * 5 * (inn ? 1 : 0.7))]); }
    for (let i = 0; i < 500; i++) { const a = hash2(i, 5, 541) * TAU, r = 30 + 190 * Math.pow(hash2(i, 6, 541), 0.7), x = 206 + Math.cos(a) * r * 1.2, y = 84 + Math.sin(a) * r * 0.62; if (y > 182 || on(x, y)) continue; tick(x, y, a + 1.4, 1 + 1.8 * hash2(i, 7, 541), hash2(i, 8, 541) > 0.4 ? '#05060f' : '#242444'); }
    // where its eye is there aren't any
    a6Px(g, 166, 96, '#04050c', 9, 1); a6Px(g, 167, 97, '#ffb070', 6, 2); a6Px(g, 168, 97, '#fff4d0', 3, 1); a6Glow(g, 170, 98, 9, '#ff9c50', 0.4);
  } };
}
