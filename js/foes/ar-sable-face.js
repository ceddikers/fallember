'use strict';
// Their portrait, for the turn order and the Arena's screens: the two of them back to back, out of their own drawings (made the first time it's asked for)
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arSable) {
  const make = () => {
    const c = document.createElement('canvas'); c.width = 80; c.height = 72; const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
    for (const [wh, x, y, left] of [[1, 47, 57, false], [0, 34, 59, true]]) { const st = {}; ckDraw(Object.assign({}, ART.arSable.poses.ckStill, { wh, nb: 1, nf: 1, bk: 0 }), st, {}); q.save(); q.translate(x, y); if (left) q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); }
    return { c, w: 80, h: 72, ox: 0, oy: 0 };
  };
  const put = st => Object.defineProperty(Portraits.cache, 'arSable', { value: st, writable: true, configurable: true, enumerable: true });
  Object.defineProperty(Portraits.cache, 'arSable', { configurable: true, enumerable: true, get() { const st = make(); put(st); return st; }, set: put });
  ART.arSable.face = { x: 40, y: 24 };
}
