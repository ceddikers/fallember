'use strict';
// His portrait, for the turn order and the Arena's screens: him from the chest up in front of the moon, out of his own drawing (made the first time it's asked for)
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arSixshot) {
  const make = () => {
    const W = 72, H = 72, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const X = 41, Y = 24, R = 15.5;
    // the moon, with its six holes round a seventh
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - X, dy = y - Y, d = Math.hypot(dx, dy); if (d > R) continue; let v = 0.62 - 0.012 * (dx + dy) - (d > R - 1.6 ? 0.2 : 0);
      for (let i = 0; i < 7; i++) { const a = i * TAU / 6 + 0.26, hx = i < 6 ? 8.6 * Math.cos(a) : 0, hy = i < 6 ? 8.6 * Math.sin(a) : 0, e = Math.hypot(dx - hx, dy - hy); if (e < 2.5) v = 0.3 + (dx - hx + dy - hy > 1.4 ? 0.16 : 0); }
      q.fillStyle = v > 0.68 ? '#e8f2ff' : v > 0.5 ? '#bccde4' : v > 0.38 ? '#8ba0c0' : '#5f7699'; q.fillRect(x, y, 1, 1);
    }
    const st = {}, p = Object.assign({}, ART.arSixshot.poses.home, { tip: 2, lean: 1 }); stcDraw(p, st, { t: 0 }); q.save(); q.translate(36, 62); q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
    return { c, w: W, h: H, ox: 0, oy: 0 };
  };
  const put = st => Object.defineProperty(Portraits.cache, 'arSixshot', { value: st, writable: true, configurable: true, enumerable: true });
  Object.defineProperty(Portraits.cache, 'arSixshot', { configurable: true, enumerable: true, get() { const st = make(); put(st); return st; }, set: put });
  ART.arSixshot.face = { x: 40, y: 23 };
}
