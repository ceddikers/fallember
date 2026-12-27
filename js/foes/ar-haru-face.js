'use strict';
// His portrait, for the turn order and the Arena's screens: him under a flowering bough at dusk, with half a hat down his back, out of his own drawing (made the first time it's asked for)
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arHaru) {
  const make = () => {
    const W = 72, H = 72, c = hrCv(W, H), q = c.getContext('2d'); q.imageSmoothingEnabled = false; const K = ['#33286e', '#4e3a8c', '#7a4c9c', '#b0609c', '#e08898', '#f8b89c'];
    // the sky going down from blue to pink behind him, in broken rows, and clouds
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / H * 5.4 + (hash2(x >> 2, y, 201) - 0.5) * 0.7 + 0.5 * Math.sin(x * 0.09 + y * 0.31) * (y > 34 ? 1 : 0.3); q.fillStyle = K[clamp(Math.floor(v), 0, 5)]; q.fillRect(x, y, 1, 1); }
    for (let i = 0; i < 7; i++) { const x = -6 + 14 * i, y = 52 + 5 * hash2(i, 1, 203), r = 9 + 5 * hash2(i, 2, 203); for (let Y = -r; Y <= r; Y++) for (let X = -r; X <= r; X++) { if (X * X + Y * Y > r * r) continue; const l = (-Y * 0.8 - X * 0.5) / r; q.fillStyle = l > 0.55 ? '#ffd8c8' : l > 0.15 ? '#e8a4bc' : l > -0.3 ? '#b47cb4' : '#8460a4'; q.fillRect(Math.round(x + X), Math.round(y + Y), 1, 1); } }
    // the bough over him
    for (let i = 0; i < 80; i++) { const x = i, y = 9 + 4 * Math.sin(i * 0.07) - i * 0.06, w = 5 - i * 0.03; q.fillStyle = '#241634'; q.fillRect(x, Math.round(y - w / 2), 1, Math.ceil(w)); q.fillStyle = i % 9 < 5 ? '#8a4a58' : '#5a3050'; q.fillRect(x, Math.round(y - w / 2), 1, 1); }
    for (let i = 0; i < 30; i++) { const h = k => hash2(i, k, 205); chyBlossom(q, 74 * h(1), 1 + 17 * h(2) * (0.5 + 0.5 * Math.abs(h(1) - 0.5) * 2), i, h(3) > 0.35 ? 1 : 0); }
    const st = {}, p = Object.assign({}, CHY_POSES.home, { tip: 0, lean: 0 }); chyDraw(p, st, { t: 0 }); q.save(); q.translate(CHY_FACE.x, CHY_FACE.y); q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
    for (let i = 0; i < 7; i++) { const h = k => hash2(i, k, 207); chyPet(q, 6 + 60 * h(1), 24 + 44 * h(2), 16 * h(3), h(4) > 0.5 ? 2 : 1); }
    return { c, w: W, h: H, ox: 0, oy: 0 };
  };
  const put = st => Object.defineProperty(Portraits.cache, 'arHaru', { value: st, writable: true, configurable: true, enumerable: true });
  Object.defineProperty(Portraits.cache, 'arHaru', { configurable: true, enumerable: true, get() { const st = make(); put(st); return st; }, set: put });
  ART.arHaru.face = { x: 35, y: 24 };
}
const CHY_FACE = { x: 34, y: 70 };
