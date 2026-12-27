'use strict';
// THE BLACK PEACOCK: its portrait, for the turn order and the Arena's screens (docs/plan/88-arena-salt-glass-last.md 5.5). Its own head and neck out of ar-peacock.js, three times as big, and one eye of its tail behind them, lit. Painted the first time it's asked for. What the turn order shows of it: ART.arPeacock.face
function pckFace() {
  const c = document.createElement('canvas'); c.width = 140; c.height = 144; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < 140 && y < 144) { q.fillStyle = pckCssOf(v); q.fillRect(x, y, 1, 1); } };
  q.fillStyle = '#05080f'; q.fillRect(0, 0, 140, 144);
  // the tail behind it: two that are shut, and the one that's looking at you
  pckEyeAt(put, 20, 24, 15, -0.5, { k: 'shut', seed: 4 }); pckEyeAt(put, 124, 118, 17, 0.5, { k: 'shut', seed: 7 }); pckEyeAt(put, 95, 41, 37, 0.1, { k: 'lit', slit: 0.62, open: 1, lx: -0.7, ly: 0.4, seed: 2 });
  const P = Object.assign({}, PCK_REST, { x: 0, y: 400, sc: 3, hy: -30, hp: -9, cr: 0.35, hk: 0.45 }), R = pckBones(P), B = arBuf(260, 260); pckLit(R, {}); const x = Math.round(R.H[0]) - 53, y = Math.round(pckSy(R.H)) - 77; B.begin(x - 60, y - 60); pckNeck(B, R, { v: 0.7 }); pckHead(B, R, { v: 0.7 }); pckInk(B, 1); B.end(); q.save(); q.translate(-x, -y); B.show(q); q.restore(); return c;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arPeacock) {
  const set = st => Object.defineProperty(Portraits.cache, 'arPeacock', { value: st, writable: true, configurable: true, enumerable: true }); Object.defineProperty(Portraits.cache, 'arPeacock', { configurable: true, enumerable: true, get() { const st = { c: pckFace(), w: 140, h: 144, ox: 0, oy: 0 }; set(st); return st; }, set }); ART.arPeacock.face = { x: 71, y: 62, size: 108 };
}
