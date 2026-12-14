'use strict';
// THE SECRET BOSS's last form, round four (plan 51). The user on round three (nobody-quiet.js): "Can we get some other ideas? and i dont really want
// his hair to change". So these are drawn over the sprite the fight uses (nobDraw): same hair, same height, same coat, and one thing different in each.
//  nrA · COLLAR DOWN: you see his whole face for the first time, and he is enjoying this.
//  nrB · BOTH HANDS: they have been in his pockets all fight. They come out, and they are black to the elbow.
//  nrC · HALF OF HIM: a crack from his hair to his boot. One side is the same as ever; the other is the metal.
//  nrD · THE REFLECTION: the road is wet black, and the one standing upside down in it is holding the blade.
//  nrE · THREE BLADES: coat shut, hands in pockets. The three shapes hang in the air round him, points down.
//  nrF · INK: he is a drawing. Flat black, a few lines of shine, one eye.
// Needs nobody-full.js, nobody-moves.js and nobody.js first.
const NR_HUE = NB_HUE, nrOff = (x, y) => Math.floor(y - PR.oy) * PR.SW + Math.floor(x - PR.ox);
const nrLum = c => (c & 255) * 0.35 + (c >> 8 & 255) * 0.45 + (c >> 16 & 255) * 0.2;
// run fn over every pixel of the body (not the dots and streaks): fn(i, x, y) in art pixels from his feet
function nrEach(fn) { for (let y = 0; y < PR.h; y++) for (let x = 0, i = y * PR.SW; x < PR.w; x++, i++) if (PR.col[i]) fn(i, x + PR.ox, y + PR.oy); }
// nobDraw with a last step of my own, before the outline goes on
function nrWith(p, st, o, fn) { const keep = sprKeep; sprKeep = function (...a) { sprKeep = keep; fn(nobBar(p, nobRig(p)), NOB.R, st, a); return keep.apply(this, a); }; try { nobDraw(p, st, o); } finally { sprKeep = keep; } }
function nrLook(k, name, pose, fn) {
  const P = Object.assign({}, NOB_BASE, { bo: 1, ey: 2, tip: 0 }, pose); KITS[k] = Object.assign({}, KITS.nobody, { art: k, name });
  ART[k] = { rest: 'idle', mirror: true, poses: { idle: P, guard: P, home: P }, mass: 1, hitY: 26, hitX: 5, front: 5, tall: 50, wide: 34, face: { x: 1, y: -40 }, draw: (p, st, o = {}) => nrWith(Object.assign({}, P), st, o, fn) };
}
const nrArm = (s, e, h, R, ph) => { const m = saiMix(s, e, 0.75); prPart(); prCap(m, e, 1.9, 1.7, R.coatF); nbOil(0.8, ph); prPart(); prCap(e, h, 1.8, 1.4, R.coatF); nbOil(1, ph + 0.3); prLine(saiOff(e, -0.8, -0.6), saiOff(h, -0.8, -0.8), R.coat.h, true); const q = castAt(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R); prPart(); prEll(h, 1.6, 1.5, R.coatF); for (const f of [-24, 0, 24]) { const z = castAt(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R + f); prPart(); prNoRim(); prLine(z(1), z(3.8), NB_HUE[(f + 48) / 24][2]); } };

nrLook('nrA', 'Collar down', { co: 0, tip: 4, lean: -1 }, (G, R) => {
  // the collar folded down flat on his shoulders, and under it a jaw and a grin
  const h = (a, b) => nobOnHead(G, a, b); nrEach((i, x, y) => { const dx = x - G.neck.x, dy = y - G.neck.y; if (dy > -6.4 && dy < 3 && dx > -7 && dx < 7) PR.col[i] = 0; });
  const hx = Math.round(G.neck.x), hy = Math.round(G.neck.y); prPart(); prCap(h(8, 14), h(7.6, 18), 1.8, 2, R.skin); prPart(); prPoly([h(4, 16), h(12, 16), h(13, 20), h(3, 20)], R.coat, 0.4); prPart(); prArtRot(NOB.look, NOB.ch, hx - 8, hy - 16, G.ha, hx, hy);
  for (const [a, b] of [[9.4, 13.4], [10.4, 13.6], [11.4, 13.2], [12.2, 12.4]]) prDot(h(a, b), R.mouth.d);
  for (const s of [-1, 1]) { const c = h(8 + s * 3.4, 17.4); prPart(); prPoly([saiOff(c, -s * 2.6, -2), saiOff(c, s * 2.4, -1), saiOff(c, s * 3.6, 2.6), saiOff(c, -s * 0.4, 2)], R.coat, 0.5); prLine(saiOff(c, -s * 2.6, -2), saiOff(c, s * 2.4, -1), R.coat.h, true); }
});

nrLook('nrB', 'Both hands', { pk: 0, pl: 0, rHx: -10, rHy: -19, lHx: 11, lHy: -20, tip: -2, ff: 7, fb: -6 }, (G, R) => { nrArm(G.sL, G.elL, G.handL, R, 0.9); nrArm(G.sR, G.elR, G.hand, R, 0.2); });

// the metal's side of him: every tone of cloth and skin becomes black, and the lit ones take the shine
function nrMetal(i, x, y, hot = 1) { const l = nrLum(PR.col[i]), v = x * 0.05 + y * 0.085 + 0.35 * Math.sin(y * 0.2 + x * 0.1), H = NR_HUE[((Math.floor(v) % 6) + 6) % 6]; PR.col[i] = l > 150 ? H[1] : l > 84 ? H[2] : l > 60 * hot ? H[0] : l > 22 ? NB_INK2 : NB_INK; }
nrLook('nrC', 'Half of him', { tip: 2 }, G => {
  const bx = y => G.x + 1.5 + (y < G.neck.y ? 2.5 : 0) + [0, 1, 2, 1, -1, -2, -1, 0, 1, -1][((Math.floor(y / 2) % 10) + 10) % 10] * 0.8; nrEach((i, x, y) => { if (x < bx(y) - 0.5) nrMetal(i, x, y, 0.8); });
  nrEach((i, x, y) => { const d = x - Math.floor(bx(y)); if (d === 0 && y < -13) PR.col[i] = PK('#f4fffb'); });
});

nrLook('nrD', 'The reflection', { tip: 6, ey: 0 }, (G, R) => {
  const M = new Uint32Array(PR.col), I = PR.id.slice(), A = { ox: PR.ox, oy: PR.oy, SW: PR.SW, w: PR.w, h: PR.h }, stU = {}, P = Object.assign({}, NOB_BASE, { bo: 1, ey: 2, tip: -6, pk: 0, rHx: 12, rHy: -32, ff: 9, fb: -8, lean: 1 }); let U;
  nrWith(P, stU, {}, (g, r) => { nbBlade(g.hand, 20, 44, 2.8, NBW.R, { up: 1, butt: 8 }); prPart(); prEll(g.hand, 1.7, 1.6, r.skin); U = new Uint32Array(PR.col); });
  prBegin(-150, -190, 150, 60); PR.col.set(M); PR.id.set(I);
  const rx = 62, ry = 17, cy = 13;
  for (let y = 0; y <= cy + ry; y++) for (let x = -rx; x <= rx; x++) {
    const a = Math.atan2((y - cy) / ry, x / rx), d = Math.hypot(x / rx, (y - cy) / ry), e = 0.9 + 0.06 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 11 + 2); if (d > e) continue; const i = nrOff(x, y - 2); if (PR.col[i]) continue;
    const c = U[nrOff(x + Math.round(0.8 * Math.sin(y * 0.9)), -1 - y / 0.56)] || 0, l = c ? nrLum(c) : 0; let z = PK('#0b0a14');
    if (c) z = l > 120 ? PK('#e8fff6') : l > 70 ? PK('#7c9cc8') : l > 40 ? PK('#465a8c') : l > 24 ? PK('#2c3560') : PK('#1c2244'); if (d > e - 0.05) z = NR_HUE[((Math.floor(a * 1.6) % 6) + 6) % 6][d > e - 0.025 ? 2 : 1];
    PR.col[i] = z; PR.id[i] = SMEAR;
  }
});

nrLook('nrE', 'Three blades', { tip: 2, ey: 2 }, () => {
  const C = new Uint32Array(PR.col), I = PR.id.slice(); const put = []; const one = (H, a, L, W, o) => { const b = new Uint32Array(PR.col); nbBlade(H, a, L, W, NBW.R, o); put.push(b); };
  one({ x: -25, y: -58 }, 94, 46, 2.8, { butt: 9 }); one({ x: -42, y: -50 }, 99, 42, 4.2, { style: 1, butt: 8 }); one({ x: 24, y: -60 }, 86, 40, 5.4, { style: 2, butt: 9 });
  for (let i = 0; i < C.length; i++) if (C[i]) { PR.col[i] = C[i]; PR.id[i] = I[i]; }
});

nrLook('nrF', 'Ink', { tip: 2, ey: 2, cl: 0.25 }, G => {
  const eye = []; nrEach((i, x, y) => { if (PR.col[i] === PK('#58e8b4') || PR.col[i] === PK('#f0fff8')) eye.push([i, PR.col[i]]); }); const L = new Float32Array(PR.col.length); nrEach(i => { L[i] = nrLum(PR.col[i]); });
  nrEach((i, x, y) => { const l = L[i], skin = y < G.neck.y - 1 && l > 110, H = NR_HUE[((Math.floor(y * 0.09 + x * 0.05) % 6) + 6) % 6]; PR.col[i] = skin ? NB_INK2 : l > 84 ? H[2] : NB_INK; }); for (const [i, c] of eye) PR.col[i] = PK('#f0fff8');
});
