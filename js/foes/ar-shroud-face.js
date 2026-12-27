'use strict';
// His portrait, for the turn order and the Arena's screens: him in front, and the giant's face over his shoulder, looking the same way. Out of their own drawings, made the first time it's asked for. Loads after ar-shroud-hooks.js
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arShroud) {
  const make = () => {
    const W = 84, H = 76, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W; c.height = H; q.imageSmoothingEnabled = false;
    // the sky behind: dark at the top, the first light at the bottom
    const K = ['#0c0f24', '#141a38', '#22264e', '#3a2f62', '#63406f', '#9c5a78']; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { q.fillStyle = K[clamp(Math.floor(y / H * 6 + (bayer(x, y) - 0.5) * 1.1), 0, 5)]; q.fillRect(x, y, 1, 1); }
    // the giant, with a sky of its own to be cut out of (the place may not be painted yet)
    const row = L => { const P = L.map(h => PK(h)), A = new Uint32Array(656 * 376); for (let y = 40; y < 200; y++) for (let x = 290; x < 460; x++) { const h = hash2(x, y, 9490); A[y * 656 + x] = h > 0.985 ? PK('#ffffff') : P[clamp(Math.floor((y - 62) / 100 * P.length + (bayer(x, y) - 0.5) * 1.2), 0, P.length - 1)]; } return A; };
    const sky = { a: row(['#1a2a66', '#26408a', '#3c559e', '#694a8c', '#a85678']), b: row(['#0e1538', '#141f4e', '#22265e', '#402a5c', '#6a385c']), c: row(['#33539c', '#4c74bc', '#7084c8', '#a06cac', '#d8808c']) }, R = nigGiant(NIG_NOQ, { g: Object.assign({}, NGP.stand, { hs: 0.92 }), sky, T: 0, key: '', eye: 1.1 }); NGM.key = null;
    q.drawImage(NGM.c, Math.round(26 - R.J.eye[0] - 8), Math.round(19 - R.J.eye[1] - 8));
    // him
    const st = {}, p = Object.assign({}, NIG_POSES.idle, { eye: 1.6, pa: 170, sf: 0 }); nigDraw(p, st, { t: 0 }); const X = 49, Y = 106, put = (g, dx, dy) => { q.save(); q.translate(X + dx, Y + dy); q.scale(-1, 1); q.drawImage(g, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); }, e = document.createElement('canvas'); e.width = st.w; e.height = st.h; const g = e.getContext('2d'); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffc4c0'; g.fillRect(0, 0, st.w, st.h);
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0]]) put(e, dx, dy); put(st.c, 0, 0);
    // (twice as large, so it fills the frame on the round's page)
    const big = document.createElement('canvas'), b = big.getContext('2d'); big.width = W * 2; big.height = H * 2; b.imageSmoothingEnabled = false; b.drawImage(c, 0, 0, W * 2, H * 2); return { c: big, w: W * 2, h: H * 2, ox: 0, oy: 0 };
  };
  const put = st => Object.defineProperty(Portraits.cache, 'arShroud', { value: st, writable: true, configurable: true, enumerable: true });
  Object.defineProperty(Portraits.cache, 'arShroud', { configurable: true, enumerable: true, get() { const st = make(); put(st); return st; }, set: put });
  ART.arShroud.face = { x: 98, y: 80, size: 112 };
}
