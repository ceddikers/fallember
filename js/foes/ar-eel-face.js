'use strict';
// THE CLOUD EEL: its portrait for the turn order and the Arena's screens (docs/plan/87-arena-stone-fire-sky.md 3.2). Painted from its own head (js/foes/ar-eel.js) the first time it's needed. The face is where ART.arEel.face says
function aelFace() {
  const c = document.createElement('canvas'); c.width = 140; c.height = 144; const q = c.getContext('2d'), B = arBuf(180, 180), k = 0.66; B.begin(-20, -20);
  const S = aelRun([[158, 214, 32, 0], [160, 160, 31, -4], [150, 112, 28, -8], [128, 84, 25, -14], [104, 82, 22, -20]], 6); aelTube(B, S, { key: AEL_KL, side: 1 }); aelFins(B, S, aelMeasure(S), { key: AEL_KL, side: 1, h: 1.7, fold: 0.7, t: 1 });
  aelHead(B, 102, 82, { a: 0.03, k, fr: 0.75, eye: 1.25, g: 0, t: 1.2, key: AEL_KL, z: 6, v: 0.3 }); aelInk(B, AEL_INK); B.end(q); return c;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arEel) {
  let P = null; ART.arEel.face = { x: 72, y: 72, size: 92 };
  Object.defineProperty(Portraits.cache, 'arEel', { configurable: true, enumerable: true, get() { return P || (P = { c: aelFace(), w: 140, h: 144, ox: 0, oy: 0 }); }, set() { /* it paints its own */ } });
}
