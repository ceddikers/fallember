'use strict';
// THE OUTRIDER, AT FULL GALLOP: her portrait, for the turn order and the Arena's screens (docs/plan/87-arena-stone-fire-sky.md 2.1). On the stage her whole head is fourteen pixels, so this is a head of its own: the same helmet, bigger, with the mail done up over her chin against the smoke. Made the first time it's asked for
//   galFace() -> a 140 by 144 canvas. Her eyes are where ART.arOutrider.face says
const galBustF = (() => {
  const run = L => y => { if (y <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (y < L[i][0]) return lerp(L[i - 1][1], L[i][1], smooth((y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
  const nose = run([[-9, -17], [-4, -17.8], [0, -15.8], [3.5, -17.6], [8.6, -23.2], [10.4, -22], [12, -18.6], [15, -18.4]]), chin = run([[4, -20], [9, -23.4], [14, -21.6], [20, -19.4], [27, -15], [33, -9], [38, -7]]);
  return (x, y) => {
    let R = -1, z = 0, v = 0; const put = (r, h, w) => { if (R < 0 || h > z) { R = r; z = h; v = w; } };
    // her face, from the brow down to the mail
    if (y > -9 && y < 15) { const f = nose(y); if (x > f && x < 7) { const e = clamp((x - f) / 19, 0, 1), sk = Math.hypot((x + 12) / 6.4, (y + 0.4) / 3.6); put(0, 17 * Math.sqrt(1 - (1 - e) * (1 - e)) + (sk < 1 ? -1.6 * (1 - sk) : 0) + 1.6 * Math.exp(-Math.pow((x + 7) / 6, 2) - Math.pow((y - 6) / 4, 2)), -0.2 - 2.4 * smooth(clamp((1.5 - y) / 5.5, 0, 1)) - 0.7 * smooth(clamp((x + 5) / 9, 0, 1))); } }
    // the mail: rows of rings, with a strip of brass along the top of it
    const top = 8.8 - 0.3 * (x + 20); if (y > top && y < 38) { const c = chin(y); if (x > c && x < 13) { const e = clamp((x - c) / 20, 0, 1), r = Math.floor(y / 3), p = galMod(x + (r & 1) * 1.6, 3.2) - 1.6, q = galMod(y, 3) - 1.5, h = 18.6 * Math.sqrt(1 - (1 - e) * (1 - e)) + 1.4; if (y < top + 2.6) put(2, h + 1, -0.4); else put(1, h + (p * p + q * q < 1.3 ? -0.9 : 0), p * p + q * q < 1 ? -2.2 : 0.3); } }
    // plates down the side of her neck, one row over the next
    if (x > -3 + 0.16 * y && x < 24 + 0.3 * y && y > -8 && y < 27) { const e = (x - 11 - 0.22 * y) / 15, h = 19 * Math.sqrt(Math.max(0, 1 - e * e)) + 3, q = galMod(y + 3, 8.4), c = galMod(x + (Math.floor((y + 3) / 8.4) & 1) * 3.6, 7.2); if (x < 0.4 + 0.16 * y) put(2, h, 0); else put(1, h + 1.6 * q / 8.4, -0.6 + (q < 1.4 ? 1.5 : q > 7.2 ? -2.2 : 0) + (c < 0.9 ? -1.5 : 0)); }
    // the helmet: a round cap in ribs, a brass band above her eyes, and a ridge along the top, swept back
    const dm = Math.hypot((x - 3.4) / 25, (y + 5.4) / 27); if (dm < 1 && y < -2) { const h = 25 * Math.sqrt(1 - dm * dm) + 1; if (y > -8.6) { const rv = Math.hypot(galMod(x + 1, 7.4) - 3.7, y + 5.3); put(2, h + 2.4 + (rv < 1.5 ? 1 : 0), y > -3.4 ? -1.6 : rv < 1.5 ? 1.4 : 0); } else { const a = galMod(Math.atan2(y + 5.4, x - 3.4) * 15, 8.6) - 4.3; put(1, h + (Math.abs(a) < 0.9 ? 1.1 : 0), -0.7 + (Math.abs(a) < 0.9 ? 1 : Math.abs(a) < 1.8 ? -1.5 : 0)); } }
    // (higher and higher toward the back, and it ends in a point behind her)
    { const g = Math.atan2(-(y + 5.4), x - 3.4), k = (2.35 - g) / 2.1, up = k > 0 && k < 1 ? 0.03 + 0.3 * Math.pow(k, 1.5) : 0; if (up && dm >= 0.97 && dm < 1 + up) put(1, 3.4 - 6 * (dm - 1), dm > 1 + up - 0.05 ? 1.7 : galMod(g * 26 + dm * 9, 5.6) < 1.1 ? -1.9 : -0.5); }
    return R < 0 ? null : [z, R, v];
  };
})();
function galFace() {
  const c = document.createElement('canvas'), K = galKit(), B = arBuf(140, 144), hx = 66, hy = 72; c.width = 140; c.height = 144; B.begin(0, 0);
  // her flag, out behind her on the wind: one long sweep of it, with its pale edge and the horseshoe
  { const n = 380, C = []; let x = 22, y = 20, a = 0.14; for (let i = 0; i <= n; i++) { const u = i / n; C.push([x, y, a, u]); a = 0.1 + 0.34 * Math.sin(u * 7.4 + 0.5); x += Math.cos(a) * 0.363; y += Math.sin(a) * 0.363; } for (const [X, Y, g, u] of C) { const nx = -Math.sin(g), ny = Math.cos(g), w = 5 + 17 * smooth(clamp(u / 0.3, 0, 1)), f = Math.sin(u * 15 + 0.8); for (let j = -w; j <= w; j += 0.6) { const e = w - Math.abs(j), H = Math.hypot((u - 0.72) * 138, j * 1.02); let v = 2.9 + 1.7 * f - 0.8 * (j / w); if (e < 2.6) v = 5.6 + 0.8 * f; else if (H > 6.4 && H < 10.6 && !((u - 0.72) > 0.03 && Math.abs(j) < 5.4)) v = 6.2 + 0.5 * f; else if (e < 3.6) v -= 1.6; B.dot(X + nx * j, Y + ny * j, K.blue[clamp(Math.round(v), 0, 7)], -200 + u); } } }
  // the lance it's on, and her braid
  { const x0 = 9, y0 = 150, x1 = 25, y1 = -4, L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L; for (let d = 0; d < L; d += 0.6) for (let k = -2.4; k <= 2.4; k += 0.6) { const b = galMod(d, 40) < 4; B.dot(x0 + dx * d - dy * k, y0 + dy * d + dx * k, (b ? K.brass : K.wood)[clamp(Math.round((k < -1.2 ? 5 : k > 1.2 ? 1.2 : 3.6 - 0.6 * k) - (b ? 0 : 0.7 * (hash2(Math.floor(d / 2), 3, 81) > 0.6 ? 1 : 0))), 0, 6)], -150); } }
  for (let s = 0; s < 3; s++) { const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([hx + 21 + 62 * u, hy + 24 + s * 2.6 - 20 * u + 9 * Math.sin(u * 5.2 + s * 0.7) * u]); } arStrand(B, P, 4.2 - s * 0.6, K.hair, 4.2 - s * 0.9, -60 - s, 1.7); }
  // shoulders, and the plate over the near one
  const S = { k: 6, amb: 0.08 }; galSoft(B, [[hx - 13, 128, hx - 12, 160, 22, 26, 0], [hx + 6, 124, hx + 14, 160, 26, 32, 0]], Object.assign({ R: K.plate, z: -40, v: -1, look: (x, y) => { const q = galMod(y - 0.18 * x, 9); return q < 1.6 ? 1.2 : q > 7.6 ? -2 : 0; } }, S));
  galSoft(B, [[hx + 25, 128, hx + 30, 142, 25, 27, 4]], Object.assign({ R: K.plate, z: -20, v: -0.8, look: (x, y) => { const d = Math.hypot(x - hx - 22, (y - 104) * 0.92), q = galMod(d, 10.5); if (q < 1.8) { GAL_M = K.brass; return -0.2; } return q > 9.2 ? -2.2 : q > 5 && q < 6.4 && galMod(Math.atan2(y - 104, x - hx - 22) * 34, 9) < 1.6 ? 1.8 : 0; } }, S));
  // the fur round her neck
  galSoft(B, [[hx - 24, 110, hx + 30, 104, 9.5, 11, 0]], Object.assign({ R: K.fur, z: 0, v: -1, look: (x, y) => 2.4 * (arN(x / 2.4, y / 5, 77) - 0.5) }, S)); for (let i = 0; i < 46; i++) { const u = i / 45, bx = hx - 33 + 73 * u, by = 106 - 5 * u + 5 * (hash2(i, 1, 78) - 0.5), g = lerp(2.3, 0.7, u) + 0.5 * (hash2(i, 2, 78) - 0.5), l = 13 + 8 * hash2(i, 3, 78), P = []; for (let k = 0; k <= 4; k++) P.push([bx + Math.cos(g - 0.08 * k) * l * k / 4, by + Math.sin(g - 0.08 * k) * l * k / 4]); arStrand(B, P, 2.6, K.fur, 3.4 + 2.6 * hash2(i, 4, 78) - 1.6 * u, 14 + (i % 3)); }
  // her head, looking to our left
  arCarved(B, arSculpt('galBust', 66, 84, 28, 41, galBustF), hx, hy, { a: 0.03, R: [K.skin, K.plate, K.brass], z: 30, key: GAL_LT, amb: 0.1, gain: 0.94 });
  // her eye: narrow, under the brass. The iris is the blue of the flag
  { const X = hx - 13, Y = hy + 1, L = ['k', '#120a0e', 'd', '#3a1c1a', 'w', '#d8c8bc', 'i', '#2f7ae0', 'b', '#123a86', 'h', '#f4fbff', 's', '#8c4e3c'], C = {}; for (let i = 0; i < L.length; i += 2) C[L[i]] = PK(L[i + 1]); [
    '..dddddddd..', 'kkkkkkkkkkkk', '.kwbbikkkkk.', '.dwbhiwwwd..', '..dwbbwwd...', '...ssssss...'].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (C[r[i]]) B.put(X - 4 + i, Y - 2 + j, C[r[i]]); }); }
  galEdge(B, 0.16); B.end(c.getContext('2d')); return c;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arOutrider) {
  const put = st => Object.defineProperty(Portraits.cache, 'arOutrider', { value: st, writable: true, configurable: true, enumerable: true }); Object.defineProperty(Portraits.cache, 'arOutrider', { configurable: true, enumerable: true, get() { const st = { c: galFace(), w: 140, h: 144, ox: 0, oy: 0 }; put(st); return st; }, set: put }); ART.arOutrider.face = { x: 62, y: 70, size: 66 };
}
