'use strict';
// His portraits, for the turn order and the Arena's screens (docs/plan/87-arena-stone-fire-sky.md 2.4): by day, and in the dark once he's round the sun. Painted from his own drawing (js/foes/ar-blacksun.js) the first time each is needed.
//   blxFace(late) -> a 140 by 144 canvas. The face is where ART.arBlacksun.face says
function blxFace(late) {
  const c = document.createElement('canvas'); c.width = 140; c.height = 144; const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  const G = late ? { x: 470, y: 160, a: 158, jaw: 26, eye: 1, sg: -1, z: 40 } : { x: 472, y: 162, a: 170, jaw: 8, eye: 1, sg: -1, z: 40 }, sun = { x: 380, y: 60 };
  q.translate(-404, -88); blxPaint(q, { S: blxLie('G', { t: 1 }, G), h: G, hn: { x: 700, y: 420 }, hf: { x: 700, y: 420 }, dark: late ? 0.4 : 0, sun, sunK: late ? 0.6 : 0.3, heat: 1.05, glow: late ? 0.9 : 0.3, climb: late ? 1 : 0.6 }, 0.12); BLX_WAS = null; return c;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arBlacksun) {
  const P = [null, null]; let was = 0; const now = () => { const F = typeof App !== 'undefined' && App.screen === 'fight' && typeof View !== 'undefined' ? View.F : null, u = F && blxOf(F), k = u && u.arHalf && !u.arBig ? 1 : 0; if (k !== was) { was = k; if (typeof View !== 'undefined') View.stripAt = null; } return k; };
  Object.defineProperty(Portraits.cache, 'arBlacksun', { configurable: true, enumerable: true, get() { const k = now(); return P[k] || (P[k] = { c: blxFace(k), w: 140, h: 144, ox: 0, oy: 0 }); }, set() { /* it paints its own */ } });
}
