'use strict';
// THE EIGHT (area 5 act 1, plan 77), their body. The look is the approved drawing's (tools/area5looks/elites1.js). Eight of the same man is a lot of paint, so each piece of one is painted once per way
// it can be held (egtCel: legs, back, arms, oar, boat, her) and kept, and a picture of all of them is those pieces laid over each other: egtPut lines one up, egtLay puts them down.
const EGT = {
  plum: a5R(['#1c0a24', '#3c1444', '#682468', '#983c8c', '#cc74b4', '#f4bcdc']), cream: a5R(['#5c4a50', '#94807c', '#ccbca4', '#f0e4c4', '#fffcec', '#ffffff']), skin: a5R(['#4c1c18', '#8c4430', '#c87850', '#f0a878', '#ffd8ac', '#fff0d4']), hair: a5R(['#0c0608', '#24100c', '#4c2414', '#844420', '#c47838']), stache: a5R(['#24100c', '#4c2414', '#7c401c', '#b06c34']), hull: a5R(['#200a08', '#4c1a10', '#84341a', '#bc5c28', '#e89448', '#ffd48c']), oarF: a5R(['#1c100c', '#402818', '#684428', '#8c643c', '#b08c5c']), plait: a5R(['#5c3008', '#b06818', '#f0a834', '#ffdc7c']),
};
const EGT_CELS = new Map(), egtQn = (v, s) => Math.round(v / s) * s, egtX = i => -94 + i * 23.4, EGT_HIP = -27;
function egtCel(key, box, paint, o = {}) {
  let c = EGT_CELS.get(key); if (c) return c; prBegin(...box); paint(); a5Light({ k: o.k ?? 0.9 }); const { SW, w, h, col, id, nr } = PR; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (col[y * SW + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; } const W = x1 - x0 + 1, H = y1 - y0 + 1, C = new Uint32Array(W * H), f = new Uint8Array(W * H), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && col[y * SW + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + x0, Y = y + y0, i = Y * SW + X; if (!(C[y * W + x] = col[i])) continue; f[y * W + x] = (nr[id[i]] ? 1 : 0) | (!on(X - 1, Y) || !on(X + 1, Y) || !on(X, Y - 1) || !on(X, Y + 1) ? 2 : 0); }
  if (EGT_CELS.size > 1400) EGT_CELS.clear(); EGT_CELS.set(key, c = { x0: PR.ox + x0, y0: PR.oy + y0, w: W, h: H, c: C, f }); return c;
}
let EGT_Q = [];
// line one up: its own nought at x, y; rot degrees about it, sy how tall it is (1 as painted, -1 upside down), n: which of them it belongs to (a line goes round it where it crosses somebody else)
const egtPut = (cel, x, y, rot = 0, sy = 1, n = 0) => EGT_Q.push([cel, x, y, rot, sy, n]);
let EGT_OWN = null;
function egtLay(box) {
  prBegin(...box); const { SW, w, h, ox, oy, col, id } = PR; if (!EGT_OWN || EGT_OWN.length < SW * PR.SH) EGT_OWN = new Uint8Array(SW * PR.SH); const own = EGT_OWN; for (let y = 0; y < h; y++) own.fill(0, y * SW, y * SW + w);
  const dark = c => (c & 0xff000000 | ((c >> 16 & 255) * 0.42) << 16 | ((c >> 8 & 255) * 0.36) << 8 | (c & 255) * 0.42) >>> 0;
  for (const [e, x, y, rot, sy, n] of EGT_Q) {
    prPart(); const p0 = PR.cur; prPart(); prNoRim(); const p1 = PR.cur, put = (X, Y, k) => { if (X < 0 || Y < 0 || X >= w || Y >= h) return; const i = Y * SW + X, f = e.f[k]; col[i] = f & 2 && id[i] && own[i] !== n && !(f & 1) ? dark(e.c[k]) : e.c[k]; id[i] = f & 1 ? p1 : p0; own[i] = n; };
    if (!rot && sy === 1) { const X0 = Math.round(x) + e.x0 - ox, Y0 = Math.round(y) + e.y0 - oy; for (let j = 0, k = 0; j < e.h; j++) for (let i = 0; i < e.w; i++, k++) if (e.c[k]) put(X0 + i, Y0 + j, k); continue; }
    if (Math.abs(sy) < 0.08) continue; const C = Math.cos(rot * D2R), S = Math.sin(rot * D2R); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [i, j] of [[e.x0, e.y0], [e.x0 + e.w, e.y0], [e.x0, e.y0 + e.h], [e.x0 + e.w, e.y0 + e.h]]) { const X = i * C - j * sy * S, Y = i * S + j * sy * C; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); }
    for (let Y = Math.floor(b); Y <= d; Y++) for (let X = Math.floor(a); X <= c; X++) { const u = X + 0.5, v = Y + 0.5, i = Math.floor(u * C + v * S - e.x0), j = Math.floor((-u * S + v * C) / sy - e.y0); if (i < 0 || j < 0 || i >= e.w || j >= e.h) continue; const k = j * e.w + i; if (e.c[k]) put(Math.round(x) + X - ox, Math.round(y) + Y - oy, k); }
  }
  EGT_Q = [];
}
// ---------------------------------------------------------------- the pieces of a man, his hip at nought
const egtStripe = C => a5Recol(EGT.cream, (X, Y) => { const v = -(X - C.o.x) * C.s + (Y - C.o.y) * C.c - 0.012 * (X - C.o.x) ** 2; return ((Math.floor((v + 100) / 3.7)) & 1) ? EGT.plum : null; });
const egtChest = ln => { const a = ln * D2R, c = Math.cos(a), s = Math.sin(a); return clbFrame({ x: -1 - 3 * c + 23 * s, y: -1 - 3 * s - 23 * c }, -9 + ln); };
const EGT_EYES = ['calm', 'shut', 'open'], EGT_FACE = { a: '#6c2c20', s: '#b4643c', S: '#eca070', T: '#ffd4a4', b: '#8c4c24', k: '#24100c', i: '#1c0c0c', w: '#fff', q: '#f08060' };
// back arm, body, head
const egtBack = (ln, hx, hy, ht, ey) => egtCel(`B${ln},${hx},${hy},${ht},${ey}`, [-60, -92, 60, 12], () => {
  const R = EGT, C = egtChest(ln), hd = C(3.4 + ht * 0.09, -23 + Math.abs(ht) * 0.05), F = clbFrame(hd, ht), hh = (a, b) => F(a, b), sL = C(9, -9.6), [eL, hL] = a5Ik(sL, { x: hx + (hy < -48 ? 6 : 0.8), y: hy - 7 }, 12, 11, hy < -48 ? 1 : 1);
  a5eArm(sL, eL, hL, 4.8, R.skin, { amb: 0.02 }); a5Mass([['p', a5Sp([C(-9, -13), C(-13, -5), C(-12, 8), { x: -11, y: 0 }, { x: 8, y: 0 }, C(11.6, 7), C(13, -5), C(9, -13), C(0, -15)], 6), 12, 0.85]], R.cream, { dir: 0.1, len: 7, wid: 2, grain: 0.08, amb: 0.16, gain: 0.62, at: { x: -1, y: -3 }, folds: [{ p: [C(-9, 9), C(0, 12), C(9, 9)], w: 3, d: 0.18 }, { p: [C(2, -6), C(9, -3), C(12, -5)], w: 3, d: 0.2 }] }); egtStripe(C);
  a5Mass([['c', C(0, -13), hh(-1, 4), 5.6, 5]], R.skin, { grain: 0, amb: 0.04 }); a5Mass([['c', hh(-3.4, -3), hh(-1, -4.6), 6.6, 6.2]], R.hair, { dir: 0.3, len: 7, wid: 1, grain: 0.3, amb: 0.16 }); a5eFace(hd, a5Pal(EGT_FACE), EGT_EYES[ey] || 'calm', ht); a5Mass([['c', hh(-6, -5), hh(1.6, -7.6), 2.6, 2.4], ['c', hh(3.4, -7.4), hh(7, -5.8), 2, 1.4]], R.hair, { dir: 0.4, len: 6, wid: 1, grain: 0.3, amb: 0.22 }); a5Mass([['c', hh(-6.6, -1), hh(-6, 2), 1.4, 1]], R.hair, { grain: 0.2, amb: 0.1 });
  a5Mass([...a5Lock([hh(4.6, 2), hh(2.4, 2.6), hh(0.6, 4), hh(0, 6)], 1.6, 0.7, 4), ...a5Lock([hh(4.6, 2), hh(6.4, 2.6), hh(7.6, 4), hh(7.4, 6)], 1.5, 0.7, 4)], R.stache, { dir: 1.3, len: 4, wid: 1, grain: 0.2, amb: 0.1, soft: 0, k: 2 });
});
// hands and the front arm: over the oar
const egtFront = (ln, hx, hy) => egtCel(`F${ln},${hx},${hy}`, [-60, -92, 60, 12], () => {
  const R = EGT, C = egtChest(ln), sL = C(9, -9.6), hL = a5Ik(sL, { x: hx + (hy < -48 ? 6 : 0.8), y: hy - 7 }, 12, 11, 1)[1], sR = C(-8.6, -9), [eR, hR] = a5Ik(sR, { x: hx - (hy < -48 ? 14 : 0), y: hy }, 13.6, 13.2, hy < -48 ? -1 : 1);
  for (const q of [hL, hR]) { a5Mass([['c', clbOff(q, -2.4, 0), clbOff(q, 2, 0.4), 3, 3]], R.skin, { grain: 0, amb: 0.2 }); for (const k of [-1.6, 0.4]) a5Ln([clbOff(q, -2, k), clbOff(q, 3, k + 0.3)], R.skin.t[1], false); }
  a5eArm(sR, eR, hR, 5.8, R.skin, { amb: 0.18 }); a5Mass([['c', C(-9, -12), C(-9.4, -5), 5.2, 5.8]], R.cream, { grain: 0, amb: 0.2, soft: 1 }); egtStripe(C);
});
// f: where the foot is, u: how far off the ground, d: how much lower the hip's got
const egtLegC = (f, u, d, far) => egtCel(`L${f},${u},${d},${far ? 1 : 0}`, [-40, -14, 44, 34], () => {
  const R = EGT, a = { x: f, y: 23 - u - d }, h = { x: far ? 4 : 1, y: 2 }, k = clbBend(h, a, 12.4, 11.6, -1), t = clamp(u * 6, -20, 60) * (f > 14 ? 0 : 1); a5Mass([['c', h, k, 5, 4.2], ['c', k, clbMix(k, a, 0.4), 4.2, 4.4], ['c', clbMix(k, a, 0.4), a, 4.4, 2.6]], R.skin, { dir: 1.5, len: 5, grain: 0.1, amb: far ? -0.06 : 0.12 }); a5Mass([['c', { x: h.x - 2, y: -1 }, clbMix(h, k, 0.62), 6.4, 5.6]], R.plum, { grain: 0.08, dir: 1.5, amb: far ? -0.04 : 0.14 });
  a5Mass([['c', clbMix(k, a, 0.5), a, 4, 2.8]], R.cream, { grain: 0.1, amb: far ? -0.04 : 0.14 }); { const m = clbMix(k, a, 0.62), n = clbMix(k, a, 0.76); a5Recol(R.cream, (X, Y) => { const L = ((X - k.x) * (a.x - k.x) + (Y - k.y) * (a.y - k.y)) / ((a.x - k.x) ** 2 + (a.y - k.y) ** 2 || 1); return L > 0.6 && L < 0.78 ? R.plum : null; }); void m; void n; }
  const F = clbFrame(a, t); a5Mass([['c', F(-1.8, 1.6), F(5.6, 2.2), 2.4, 2]], R.plum, { grain: 0, amb: far ? 0 : 0.16 }); a5Mass([['c', F(-3, 3.8), F(7, 3.9), 0.7, 0.7]], R.cream, { grain: 0, soft: 0, amb: far ? 0 : 0.2 });
}, { k: 0.7 });
// the oar, from the hands: a degrees, L to the end of the blade
function egtOarArt(h, a, L, far, z = 1) {
  const u = castAt(h, a), W = far ? EGT.oarF : A5EWD; a5Mass([['c', u(-12 * z), u(L - 16 * z), 1.5 * z, 1.2 * z]], W, { dir: a * D2R, len: 14, wid: 1, grain: 0.18, amb: 0.2 }); a5Mass([['p', a5Sp([a5ePt(u(L - 19 * z, -1.4 * z)), a5ePt(u(L - 12 * z, -4.8 * z)), a5ePt(u(L + 5 * z, -5.8 * z), 1), a5ePt(u(L + 6 * z, 4.6 * z), 1), a5ePt(u(L - 10 * z, 3.6 * z)), a5ePt(u(L - 18 * z, 1.4 * z))], 5), 2.4 * z, 0.6]], EGT.cream, { dir: a * D2R, len: 9, wid: 1.6, grain: 0.1, amb: far ? 0.06 : 0.28, gain: 0.5 });
  a5Recol(EGT.cream, (x, y) => { const k = (x - h.x) * Math.cos(a * D2R) + (y - h.y) * Math.sin(a * D2R), v = Math.abs((y - h.y) * Math.cos(a * D2R) - (x - h.x) * Math.sin(a * D2R)), m = (k - L + v * 0.8) / z; return m > 1 || (m < -4 && m > -9) ? EGT.plum : null; });
}
const egtOarC = (a, L, far) => { a = ((egtQn(a, 4) % 360) + 360) % 360; L = clamp(egtQn(L, 5), 30, 130); const R = L + 14; return egtCel(`O${a},${L},${far ? 1 : 0}`, [-R, -R, R, R], () => egtOarArt({ x: 0, y: 0 }, a, L, far), { k: 0.6 }); };
// the boat, its middle at nought
const egtHull = () => egtCel('H', [-140, -20, 144, 20], () => {
  const R = EGT, m = P => P.map(([x, y, c]) => [x, y + 29, c]); a5Mass([['p', a5Sp(m([[-134, -39, 1], [-104, -32], [-40, -30], [40, -30], [100, -32], [138, -40, 1], [122, -26], [92, -20], [0, -18], [-92, -20], [-120, -26]]), 8), 8, 0.8]], R.hull, { dir: 0, len: 34, wid: 1.6, grain: 0.24, amb: 0.16 }); a5Ln(m([[-132, -38], [-104, -31], [-40, -29], [40, -29], [100, -31], [136, -39]]), R.cream.t[4]); a5Ln(m([[-130, -37], [-104, -30], [-40, -28], [40, -28], [100, -30], [134, -38]]), R.cream.t[3]); a5Ln(m([[-116, -26], [-60, -22], [0, -21], [60, -22], [116, -26]]), R.hull.t[4]);
  for (let i = 0; i < 8; i++) { const x = egtX(i) + 12; a5Mass([['c', [x, 0], [x + 3, -5], 1.1, 1.1], ['c', [x + 3, -5], [x + 7, 0], 1.1, 0.9]], A5EBR, { grain: 0, soft: 0, amb: 0.24 }); }
});
// her. k: 0 megaphone up, 1 both arms in the air, 2 pointing, 3 arm back to throw, 4 hands on hips. a: which way it points, m: she's still got it, w: how far through a step
const egtMega = (h, a) => { const u = castAt(h, a), M = EGT.cream; a5Mass([['c', u(0), u(5), 1.6, 2.2], ['c', u(5), u(17), 2.4, 8.6]], M, { dir: a * D2R, len: 8, wid: 1.6, grain: 0.06, amb: 0.2 }); a5Recol(M, (x, y) => { const k = (x - h.x) * Math.cos(a * D2R) + (y - h.y) * Math.sin(a * D2R); return k > 14 && k < 19 ? EGT.plum : null; }); prPart(); for (let g = 0; g < 360; g += 5) for (let r = 0; r <= 1; r += 0.12) prDot(u(17 + Math.cos(g * D2R) * 2.6 * r, Math.sin(g * D2R) * 9.4 * r), PK(r > 0.86 ? '#fffcec' : r > 0.5 ? '#5c4a50' : '#241820')); };
const egtCox = (k, a, m, w, sit) => egtCel(`C${k},${a},${m},${w},${sit}`, [-44, -62, 48, 8], () => {
  const R = EGT, d = sit ? 6 : 0, f = (x, y) => ({ x, y: y + d }), s = w ? 5 * Math.sin(w / 4 * Math.PI) : 0;
  for (const [x, z, g] of [[2.6, 0, -s], [-2.4, 0.12, s]]) { const e = sit ? { x: x + 9, y: -1 } : { x: x + 0.4 + g, y: -1.6 - (w && g > 0 ? 2 : 0) }; a5Mass([['c', f(x, -8), sit ? { x: x + 7, y: -4 } : clbMix(f(x, -8), e, 0.5), 2.2, 2], ['c', sit ? { x: x + 7, y: -4 } : clbMix(f(x, -8), e, 0.5), e, 2, 1.8]], R.cream, { grain: 0, amb: z }); a5Mass([['c', clbOff(e, -0.4, 1.2), clbOff(e, 2.6, 1.6), 1.5, 1.2]], R.hair, { grain: 0, amb: 0.1 }); }
  const farH = k === 1 ? f(8, -42) : k === 4 ? f(8, -9) : f(7.4, -18); if (k) a5Mass([['c', f(4, -18), k === 4 ? f(10, -14) : clbMix(f(4, -18), farH, 0.5), 2, 1.8], ['c', k === 4 ? f(10, -14) : clbMix(f(4, -18), farH, 0.5), farH, 1.8, 1.5]], R.plum, { grain: 0, amb: 0.04 }); if (k === 1) a5Mass([['c', farH, clbOff(farH, 0.6, -1), 1.8, 1.6]], R.skin, { grain: 0, amb: 0.1 });
  a5Mass([['p', a5Sp([a5ePt(f(-3.6, -21)), a5ePt(f(-6.4, -14)), a5ePt(f(-6, -5), 1), a5ePt(f(0, -4)), a5ePt(f(6, -5), 1), a5ePt(f(5.6, -14)), a5ePt(f(3.6, -21))], 5), 5, 0.8]], R.plum, { grain: 0.1, dir: 1.5, amb: 0.24 }); a5Ln([f(1.6, -20), f(1.8, -5)], R.cream.t[4]); a5Dot(f(3.4, -12).x, f(3.4, -12).y, A5EBR.t[3]); a5Dot(f(3.4, -9).x, f(3.4, -9).y, A5EBR.t[3]);
  a5Mass([['c', f(0.4, -26.4), f(1.4, -26.4), 5.6, 5.4]], R.skin, { grain: 0, amb: 0.24 }); for (const [x, y] of [[0.6, -27], [4.6, -27], [0.6, -26], [4.6, -26]]) a5Dot(f(x, y).x, f(x, y).y, PK('#1c0c0c')); a5Mass([['c', f(-3.6, -24), f(-5.6, -19), 2, 1.4]], R.plait, { grain: 0.2, dir: 1.4, amb: 0.2 }); a5Mass([['p', a5Sp([a5ePt(f(-6, -29.4), 1), a5ePt(f(-5.6, -34)), a5ePt(f(0, -37)), a5ePt(f(6, -34)), a5ePt(f(6.6, -29.6), 1)], 5), 4, 0.8]], R.plum, { grain: 0, amb: 0.2 }); a5Mass([['c', f(3, -29.6), f(10, -29), 1.2, 0.9]], R.cream, { grain: 0, amb: 0.3 }); a5eGlow(f(0, -37), 1.6, A5EBR);
  if (k === 0 && m) egtMega(f(6, -22.6), a); const H = k === 0 ? f(7.4, -20.8) : k === 1 ? f(-7, -41) : k === 2 ? f(12, -20) : k === 3 ? f(-12, -28) : f(-8, -9), E = k === 0 ? f(-1, -12.6) : k === 1 ? f(-9, -28) : k === 2 ? f(3, -15) : k === 3 ? f(-12, -18) : f(-11, -14); if (k > 1 && k < 4 && m) egtMega(H, a);
  a5Mass([['c', f(-4.6, -17), E, 2.4, 2], ['c', E, H, 2, 1.6]], R.plum, { grain: 0, amb: 0.3 }); a5Mass([['c', H, clbOff(H, 1.6, -0.6), 1.8, 1.6]], R.skin, { grain: 0, amb: 0.3 });
});
// ---------------------------------------------------------------- how they hold themselves. ln: lean, ht: head, mx my: hands (from the hip), oa ol: the oar, ox: every other one the other way, sg: the back ones ahead of the front ones, am: how much the oars go where they're aimed;
// rw: how many of them haven't done it yet (the back one's first), dy: knees, sit: legs over the side, bh hf: the boat up, and turned over; cr: a heap, fd: flat on their faces, out: the two at the front have got out; cx cy: where she is, ck ca cm cs: what she's doing
const EGT_B = Object.assign({}, EDG_STAND, { lean: 0, tip: 0, drop: 0, ln: 0, ht: 0, ey: 0, mx: 12.6, my: -17, oa: -105, ol: 82, ox: 0, sg: 0, am: 0, dy: 0, sit: 0, bh: 0, hf: 1, cr: 0, fd: 0, out: 0, cx: 113, cy: -33, ck: 0, ca: -16, cm: 1, cs: 0, wb: 0, tgx: 0, tgy: 0, hs: 0, tl: 0, jp: 0, no: 0, of: 0, sp: 0, rw: 0, c1: 0, c2: 0, c3: 0, c4: 0 }), egtCk = (p, k) => { for (let i = 1; i < 5; i++) p['c' + i] = i === k ? 1 : 0; return p; }, egtCkOf = p => { let b = 0, m = 1 - p.c1 - p.c2 - p.c3 - p.c4; for (let i = 1; i < 5; i++) if (p['c' + i] > m) { m = p['c' + i]; b = i; } return b; }, EGT_POSES = { idle: Object.assign({}, EGT_B) };
{
  const W = (n, o, b) => (EGT_POSES[n] = Object.assign({}, b ? EGT_POSES[b] : EGT_B, o));
  W('guard', { ln: -7, ox: 34, oa: -92, mx: 10, my: -20, ht: -4, dy: 3, ck: 4 }); W('hurt', { ln: -20, ht: -14, ey: 1, oa: -128, sg: 14, mx: 14, my: -26, ck: 1 }); W('daze', { ln: 6, ht: 14, ey: 1, oa: -96, dy: 5, wb: 1, ck: 4 }); W('call', { ca: -34, ln: -3, ht: -6, oa: -100, ey: 2 }); W('up', { ln: -9, ht: -8, mx: 13, my: -27, oa: -98 });
  // Pull: right back over their shoulders, and over
  W('pl0', { ln: -17, ht: -10, mx: 4, my: -33, oa: -142, ol: 88, sg: 16, dy: 3, ck: 2, ca: 4 }); W('pl0b', { ln: -21, oa: -149, sg: 22, my: -34 }, 'pl0'); W('pl1', { ln: -26, oa: -160, sg: 26, my: -36, dy: 5, ca: -50 }, 'pl0'); W('pl2', { ln: 30, ht: 14, mx: 17, my: -9, oa: 36, ol: 96, sg: 0, am: 1, dy: 6, ck: 1, cy: -66, of: 1 }); W('pl3', { ln: 26, ht: 10, oa: 32, ck: 2, ca: 24, cy: -33 }, 'pl2');
  // Feather: the whole lot swung round flat, behind them, past you (in front of them), and low; then on round, and back
  W('fe00', { ln: -8, oa: -150, mx: 6, my: -20, ck: 0 }); W('fe0', { ln: -15, ht: 6, oa: -186, ol: 78, mx: 0, my: -13, dy: 5, ck: 2, ca: 24, of: 1 }); W('fe0b', { ln: -19, oa: -192, dy: 7 }, 'fe0'); W('feM', { ln: 4, oa: -266, ol: 40, mx: 9, my: -9, dy: 8 }, 'fe0'); W('feL', { ln: 22, ht: 12, oa: -340, ol: 100, mx: 16, my: -8, am: 1, tl: 1, dy: 8, ck: 2, ca: 30 }); W('feP', { ln: 14, oa: -374, ol: 74, mx: 14, my: -16, am: 0, dy: 4, ca: -10 }, 'feL'); W('feB', { ln: -12, ht: -4, oa: -432, ol: 80, mx: 8, my: -29, am: 0, dy: 2, ck: 2, ca: -40 }); W('feB2', { ln: -18, oa: -442, my: -32 }, 'feB'); W('feH', { ln: 20, ht: 6, oa: -356, ol: 100, mx: 17, my: -17, am: 1, tl: 2, dy: 3, ck: 1, cy: -62 }, 'fe0'); W('feQ', { ln: 24, oa: -336, ol: 70, am: 0, my: -12, ck: 2, ca: 20, cy: -33 }, 'feH');
  // rowing, and not rowing
  W('ro0', { ln: 27, ht: -12, mx: 19, my: -11, oa: 138, ol: 74, dy: 8, ck: 0, ca: -8, of: 1 }); W('ro1', { ln: -22, ht: 2, mx: 3, my: -16, oa: 44, ol: 78, dy: 2, ck: 0, ca: -34, of: 1 }); W('ez', { ln: -9, ht: -5, mx: 9, my: -14, oa: 171, ol: 72, ey: 1, dy: 0, ck: 4, sg: 5, of: 1 });
  // the pair
  W('pt', { ln: -6, ht: -8, out: 1, ck: 2, ca: 10, ey: 2 }); W('ptB', { ln: 3, ht: 8, out: 1, ck: 2, ca: 4 }); W('ptC', { ln: -8, ht: -10, out: 1, ck: 2, ca: -30, ey: 2 }); W('ptD', { ln: 9, ht: 16, out: 1, ck: 2, ca: 18, ey: 1 });
  // Shoulders: hands to the boat, up, over
  const S = { no: 1, cx: 150, cy: 0, ck: 1 }; W('sh0', Object.assign({}, S, { ln: 20, ht: 16, mx: 12, my: 0, dy: 10, ck: 0, ca: -20 })); W('sh1', Object.assign({}, S, { ln: -6, mx: 12, my: -24, bh: 22, dy: 2 })); W('sh2', Object.assign({}, S, { ln: -3, ht: -12, mx: 2, my: -62, bh: 62, ey: 2 })); W('sh2b', { hf: -1, bh: 64, ht: -4, ck: 2, ca: 10 }, 'sh2'); W('sh2c', { hf: -1, bh: 59, dy: 4, ln: 3, ck: 2, ca: -24 }, 'sh2'); W('sh3', { hf: -1, bh: 74, my: -64, dy: 0, ln: -8, ck: 1 }, 'sh2'); W('sh4', Object.assign({}, S, { hf: -1, ln: 34, ht: 20, mx: 14, my: -4, bh: -10, dy: 11, ck: 2, ca: 30 })); W('sh4b', { hf: -1, ln: -10, ht: -10, mx: 8, my: -10, bh: -13, dy: -16, sit: 1, ck: 4 }, 'sh4'); W('sh5', { hf: -1, ln: 5, ht: 6, mx: 9, my: -4, bh: -15, dy: 3, sit: 1, ey: 1, ck: 4 }, 'sh4'); W('sh5b', { ln: -4, ht: -4, dy: 1 }, 'sh5'); W('sh0b', { hf: -1, bh: -12 }, 'sh0'); W('sh1b', { hf: -1, bh: 30, my: -30 }, 'sh1');
  // ONE MORE MILE
  W('th0', { ck: 0, ca: 8, ht: 10 }); W('th0b', { ck: 3, ca: -140, ht: 6 }); W('th1', { ck: 1, cm: 0, ht: -16, ey: 2, ln: -8, oa: -112 }); W('ho', { ln: 14, mx: 12, my: -14, bh: 12, no: 0, oa: -60, ol: 70, ck: 1, cm: 0, cx: 113, cy: -45, dy: 0, ey: 2 }); W('hoB', { ln: 18, dy: -6, bh: 14, cy: -47 }, 'ho'); W('gone', { ln: -4, ht: -14, mx: 6, my: -60, no: 1, ck: 1, cm: 0, ey: 1, hid: 1 }); W('ye', { ln: -10, ht: -18, mx: 1, my: -60, no: 1, ck: 1, cm: 0, ey: 1 }); W('fl0', { ln: -4, ht: -14, mx: 6, my: -60, no: 1, ck: 1, cm: 0, ey: 1, fd: 0.06 }); W('fl1', { fd: 0.35 }, 'fl0'); W('flop', { ln: 0, ht: 8, mx: 16, my: -54, no: 1, ck: 1, cm: 0, ey: 1, fd: 1, bh: -16, cx: 120, cy: -20 }); W('flopB', { bh: -10, dy: -5 }, 'flop'); W('getup', { ln: 26, ht: 18, mx: 14, my: 2, dy: 11, no: 1, cm: 0, ck: 4, ey: 1 });
  // (2026-12-24) it gathers: oars up one after another, and then the whole boat goes up and comes down on the deck, higher every time. 'bd1' is what it comes down in, 'bt' how far up it gets
  W('oz', { ck: 0, ca: 172, rw: 8, ln: -7, ht: -10, mx: 9, my: -36, oa: -90, ol: 86, ey: 2 }); for (let i = 0; i < 8; i++) W('uz' + i, { rw: 7 - i }, 'oz'); { const T = (n, h, o) => W(n, Object.assign({ ln: -9, ht: -12, mx: 9, my: -34 - h * 0.35, oa: -92, ol: 86, bh: h, cy: -33 - h, dy: -Math.round(h * 0.16), ck: 1, ey: 2 }, o || {})); T('bt0', 9); T('bt1', 14); T('bt2', 20); T('bt3', 26); T('bt4', 38, { dy: -8, ln: -13, my: -48 }); T('bt5', 41, { dy: -8, ln: -16, my: -50, oa: -98 }); }
  W('bd1', { ln: 9, ht: 12, mx: 12, my: -12, oa: -90, ox: 13, ol: 84, bh: -13, cy: -19, dy: 9, ck: 2, ca: 20, ey: 1 }); W('bd2', { ox: -13 }, 'bd1');
  // how it ends: oars down, one of them goes over, and then they all do
  W('fa0', { ln: 12, ht: 16, ey: 1, oa: -78, mx: 8, my: -10, dy: 4, ck: 4 }); W('fa1', { ln: 4, ht: 24, dy: 7, oa: -70, ck: 1 }, 'fa0'); W('fa2', { cr: 1, ln: 4, ht: 6, ey: 1, mx: 8, my: -8, dy: 0, ck: 1 }); W('fa3', { ck: 4, cy: -21 }, 'fa2'); W('fa4', { cs: 1, cm: 0 }, 'fa3'); W('mch', { oa: -142, ol: 82, mx: 6, my: -29, ht: -6, ck: 0, ca: -10 }); W('hlt', { oa: -88, my: -20, dy: 3, ln: 4, ck: 4 });
  for (const n in EGT_POSES) { const p = EGT_POSES[n]; if (p.hid == null) p.hid = 0; egtCk(p, p.ck); delete p.ck; }          // (which of the five things she's doing: never a bit of two of them)
}
const EGT_LIE = [0.1, 0.92, 0.42, 1.02, 0.22, 0.72, 0, 0.56], EGT_FALL = [-74, -92, -60, -101, -80, -68, -96, -84], EGT_LOOSE = [-150, -38, -104, 14, -66, -172, -22, -128], EGT_SIDE = [-8, 3, -5, 6, -4, 5, -2, 4];
function egtPaint(p) {
  const k01 = v => clamp(v, 0, 1), sh = p.hs || 0, wg = p.wg || 0, w1 = p.wk * TAU; let far = [], near = [];
  for (let i = 0; i < 8; i++) {
    if (p.out > 0.5 && i > 5) continue; const cr = p.cr > 0.01 ? smooth(k01(p.cr * 1.7 - 0.7 * (7 - i) / 7)) : 0, fd = p.fd > 0.01 ? smooth(k01(p.fd * 1.4 - 0.4 * (7 - i) / 7)) : 0, wob = p.wb > 0.01 ? p.wb * Math.sin((p.wt || 0) * 1.7 + i * 1.9) : 0, late = i === 2 ? p.lt || 0 : 0;
    const rw = p.rw > 0.01 ? 1 - clamp(p.rw - (7 - i), 0, 1) : 1, up = rw < 1 ? rw + 0.24 * Math.sin(rw * Math.PI) : 1, ln = egtQn(p.ln * up + 7 * wob, 5), ht = egtQn(p.ht * up + (p.hd || 0) + 14 * late + 8 * wob, 6), ey = cr > 0.3 ? 1 : late > 0.5 ? 2 : Math.round(p.ey), mx = egtQn(lerp(EGT_B.mx, p.mx, up), 3), my = egtQn(lerp(EGT_B.my, p.my, up) + wob * 3 - 4 * cr, 3), d = egtQn(p.dy * (1 - cr), 2);
    const x = egtX(i) + EGT_SIDE[i] * cr + (fd > 0 ? 8 * fd : 0), y = EGT_HIP + d + (cr > 0 ? 20 * cr - 24 * Math.sin(cr * Math.PI) : 0) + 19 * fd - fd * p.sp * EGT_LIE[i], rot = cr > 0 || fd > 0 ? egtQn(EGT_FALL[i] * cr + 84 * fd, 6) : 0;
    // legs: standing, walking (in step, naturally), or hanging over the side
    const st = p.sit > 0.5, a = w1 + (i & 1 ? 0.25 : 0), leg = (q, back) => { let f = q ? -6 : 8, u = q ? 3 : 0; if (st) { f = q ? 15 : 17; u = 5; } else if (cr > 0.2 || fd > 0.2) { f = q ? 2 : 6; u = 2; } else if (wg > 0.05) { const s = Math.sin(a + (q ? Math.PI : 0)), c = Math.cos(a + (q ? Math.PI : 0)); f = lerp(f, 2 + 11 * s, wg); u = lerp(u, 6 * Math.max(0, c), wg); } if (d < -2 && !st) { f = q ? -8 : 4; u -= d; } return egtLegC(egtQn(f, 2), egtQn(st ? 7 : u, 2), st ? 0 : d, back); };
    far.push([leg(true, true), x, y, rot, 1, i + 1]);
    const oar = () => {
      if (p.no > 0.5 && cr < 0.05) return; let oa = lerp(EGT_B.oa, p.oa, up) + (i & 1 ? p.ox : -p.ox) + p.sg * (3.5 - i) / 3.5 + 7 * wob - 9 * late, ol = p.ol; if (p.am > 0.01) { let tx = p.tgx + (i - 6) * 3, ty = p.tgy + (i - 6) * 3, X = tx - (x + mx), Y = ty - (y + my), D = Math.hypot(X, Y); if (D > 130) { X = 84; Y = (p.tl > 1.5 ? -26 : 6) - (y + my) - 4; D = Math.hypot(X, Y); } let g = Math.atan2(Y, X) / D2R; g += 360 * Math.round((oa - g) / 360); oa = lerp(oa, g, p.am); ol = lerp(ol, clamp(D, 34, 130), p.am); }
      if (cr > 0) { oa = lerp(oa + 360 * Math.round((EGT_LOOSE[i] - oa) / 360) * 0, EGT_LOOSE[i], cr); ol = lerp(ol, 76, cr); if (p.no > 0.5) ol = 76; } EGT_Q.push([egtOarC(oa, ol, i & 1), x + (rot ? -my * Math.sin(-rot * D2R) + mx * Math.cos(rot * D2R) : mx), y + (rot ? mx * Math.sin(rot * D2R) + my * Math.cos(rot * D2R) : my), 0, 1, i + 1]);
    };
    const man = { x, y, rot, i, B: egtBack(ln, mx, my, ht, ey), F: egtFront(ln, mx, my), oar }; near.push([leg(false, false), x, y, rot, 1, i + 1]); far[far.length - 1].man = man;
  }
  const arms = m => { m.oar(); egtPut(m.F, m.x, m.y, m.rot, 1, m.i + 1); }; for (const f of far) EGT_Q.push(f); for (const f of far) { const m = f.man; egtPut(m.B, m.x, m.y, m.rot, 1, m.i + 1); if (p.of < 0.5) arms(m); }
  const late = () => { if (p.of >= 0.5) for (const f of far) arms(f.man); }, boat = () => egtPut(egtHull(), sh, -29 - p.bh + (p.cr > 0 ? 13 * k01(p.cr * 1.6) : 0) - p.sp * 0.5 * k01(p.fd), p.cr > 0.01 ? -2 * k01(p.cr * 2) : p.fd > 0.4 ? 4 * k01(p.fd * 2 - 0.8) : 0, p.hf >= 0.99 ? 1 : p.hf, 9); if (p.sit > 0.5) { boat(); for (const f of near) EGT_Q.push(f); } else { for (const f of near) EGT_Q.push(f); boat(); } late();
  const onG = p.cy > -4, cw = onG && (wg > 0.2 || p.cj > 0.5) ? 1 + Math.floor((p.wk * 2 % 1 + 1) % 1 * 7) : 0; egtPut(egtCox(egtCkOf(p), egtQn(p.ca, 6), p.cm > 0.5 && !p.lost ? 1 : 0, cw, p.cs > 0.5 ? 1 : 0), p.cx + sh, p.cy - (p.jp || 0) - p.sp * 0.5 * k01(p.fd), 0, 1, 10);
  egtLay([-208, -180, 214, 20]);
}
a5Art('theeight', EGT_POSES, egtPaint, { dark: true, piv: 40, hitY: 48, hitX: 102, stride: 34, smooth: { hold: { ln: 0.5, mx: 0.4 } },
  live(p, q, k, v, t) {
    // they breathe together. Every so often the third man's late, and she points the thing at him
    const b = Math.sin(q * 1.6); p.my += 1.6 * b * k; p.ln += 2.4 * Math.sin(q * 1.6 - 0.5) * k; p.oa += 2.6 * b * k; const c = q % 9.5, B = (a, z, d = 0.22) => smooth(clamp((c - a) / d, 0, 1)) * (1 - smooth(clamp((c - z) / d, 0, 1))) * k, look = B(2, 3.4), tick = B(5.2, 6.4), tell = B(6.2, 7.8); p.ht += 14 * look; p.ca += 5 * Math.sin(q * 5) * k; if (look > 0.5) p.ey = 2; p.lt = tick; if (tell > 0.5) { egtCk(p, 0); p.ca = 172; } p.jp = 3 * Math.abs(Math.sin(q * 6)) * tell; if (q % 4.1 < 0.14 && k > 0.4) p.ey = 1; void v; void t;
  },
  state(v, p, t, a) {
    p.wt = t; const F = View.F; if (!F) return; if (v.u.egtLost) p.lost = 1;
    if (typeof lnAt === 'function' && F.ln && F.ln.on) { const s = lnAt(F, t); p.hs = clamp(-(v.flip ? 1 : -1) * s * 90, -9, 9) * (p.no > 0.5 ? 0 : 1); if (!a) p.ln = clamp(p.ln + p.hs * 0.7, -40, 40); }          // (the deck leans, and the boat slides in their hands)
    if (a && a.sf && (a.sf.pull || a.sf.fea)) { const g = View.of((a.blows[Math.min(a.bi, a.blows.length - 1)] || {}).tgt || a.target), G = a.done ? View.of(a.blows[a.blows.length - 1].tgt) || g : g; if (G) { const d = p.fl > 0.5 ? -1 : 1; p.tgx = (G.u.x - v.x) * d; p.tgy = G.u.y - v.y - (p.tl > 1.5 ? 34 : p.tl > 0.5 ? 7 : 22) - (p.dz || 0) * 0; } }
    if (a && a.sf && a.sf.low) p.sp = a.sf.sp; if (a && a.sf && a.sf.low && t - a.t0 > 0.5) { v.u.egtLost = true; p.lost = 1; }
    const C = v.egtCr; if (C != null && t >= C && t < C + 1.9 && !a && !v.u.down) { const s = t - C; p.cr = s < 0.32 ? easeOut(s / 0.32) : s < 1.24 ? 1 - 0.03 * Math.abs(Math.sin(s * 9)) * Math.exp(-(s - 0.32) * 4) : 1 - smooth(clamp((s - 1.24) / 0.5, 0, 1)); egtCk(p, s < 0.7 ? 1 : 4); p.jp = 9 * Math.abs(Math.sin(s * 8)) * (s > 0.3 && s < 1.3 ? 1 : 0); }
    if (v.egtPst) v.egtPst(p, t);
  },
  art: { tall: 100, wide: 132, front: 104, hitX: 90, mass: 1.6, face: { x: 74, y: -66 }, hurt: (q, p) => Object.assign({ ln: (p.ln || 0) - 12 }, 'ht' in p ? { ht: p.ht - 8 } : {}) } });
