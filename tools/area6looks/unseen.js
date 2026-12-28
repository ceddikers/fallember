'use strict';
// THE UNSEEN (act 2). You only know where he is by what he's walked on, and by what sticks. Half a swordsman, all of it sand, at the end of a very long step.
// His shadow's all there. The blade is a glint. Names start with uns.
{
const W = A6W, H = A6H, UNS = { s: a5R(['#1c1636', '#3c2c50', '#6c4c66', '#a47878', '#d8a88c', '#f8d8ac', '#fff4d4']), d: a5R(['#1c1636', '#30244a', '#543c5c', '#805c6c', '#b08480']), k: a5R(['#2c2040', '#604860', '#a87c78', '#e4b490', '#ffe8c0', '#fffaea']) };
const UNS_G = ['#33264c', '#5c4262', '#8c6278', '#c08c84', '#e8b890', '#fcdcac', '#fff2d0', '#fffdf4'], UNS_A = 20, UNS_TIP = [170, -17];
const unsPx = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, unsSm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
function unsPaint(blade) {
  const R = UNS, p = { hx: -6, hy: -33, cx: 13, cy: -50, cl: 34, ff: 36, fb: -58, fbu: 5, tip: -8, rx: 42, ry: -64, lx: 57, ly: -58.4, er: 1, el: 1 }, G = a5eRig(p, { sw: 10, sy: -9, ua: 17.4, fa: 17, th: 26, ca: 26, hw: 4, nk: -16.5, hd: -10.5 }), { C, h, hd } = G, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), sw = castAt({ x: 57, y: -58.4 }, UNS_A), P = L => a5Sp(L.map(q => (Array.isArray(q) ? q : a5ePt(q))), 6);
  // what flies behind: the ends of the cloth round his eyes, his hair, the tails of the coat
  a5Ribbon([Q(-7, -2), Q(-20, -9), Q(-34, -5), Q(-50, -14), Q(-66, -9)], 2.6, R.k, { twist: 7, W: u => 1 - 0.3 * u }); a5Ribbon([Q(-7, 0), Q(-18, -1), Q(-30, 6), Q(-46, 2)], 2.2, R.s, { twist: 5, ph: 1 });
  a5Mass([['p', P([h(-6, -8), h(-20, -16), h(-40, -13), [-68, -48, 1], [-52, -40], [-62, -34, 1], h(-30, 4), h(-8, 3)]), 6, 0.6]], R.d, { dir: 0.16, len: 16, grain: 0.3, folds: [{ p: [h(-10, -5), h(-30, -8), h(-52, -13)], w: 3, d: 0.3 }] });
  // the scabbard, up behind him
  a5Mass([['c', h(6, 0), h(-46, -26), 2.5, 2.1]], R.s, { dir: 0.46, len: 14, grain: 0.1, amb: 0.1 }); a5Mass([['c', h(-41, -23.5), h(-46, -26), 2.9, 2.7]], R.k, { grain: 0, amb: 0.2 });
  // far leg is the front one: a great deal of cloth, blown back against it
  a5Foot(G.aF, R.k, 1.2, 0); a5Mass([['c', G.kF, G.aF, 4.6, 2.9]], R.k, { grain: 0.1, amb: 0.04 }); a5Mass([['p', P([h(2, -6), h(18, -8), a5ePt(clbOff(G.kF, 4, -8)), a5ePt(clbOff(G.kF, 9, 2)), a5ePt(clbOff(G.aF, 5, -6), 1), a5ePt(clbOff(G.aF, -6, -1), 1), a5ePt(clbOff(G.aF, -20, -4), 1), a5ePt(clbOff(G.kF, -14, 12)), h(4, 9)]), 9, 0.75]], R.s, { dir: (x, y) => (y < -26 ? 0.2 : 1.7), len: 13, wid: 1.6, grain: 0.24, amb: 0.06, folds: [{ p: [h(6, -2), a5ePt(clbOff(G.kF, 0, 0)), a5ePt(clbOff(G.aF, 1, -6))], w: 4, d: 0.3 }, { p: [h(4, 4), a5ePt(clbOff(G.kF, -8, 8)), a5ePt(clbOff(G.aF, -10, -4))], w: 4, d: 0.3 }] });
  // the back leg, straight, all the way out
  a5Foot(G.aB, R.k, 1.2, 38); a5Mass([['c', G.kB, G.aB, 4.6, 2.9]], R.k, { grain: 0.1, amb: 0.04 }); a5Mass([['p', P([h(6, -8), h(-10, -7), a5ePt(clbOff(G.kB, -2, -12)), a5ePt(clbOff(G.aB, -10, -15), 1), a5ePt(clbOff(G.aB, 2, 0), 1), a5ePt(clbOff(G.aB, 12, 3), 1), a5ePt(clbOff(G.kB, 6, 13)), h(4, 9)]), 9, 0.75]], R.s, { dir: -0.5, len: 15, wid: 1.6, grain: 0.24, amb: 0.1, folds: [{ p: [h(-2, 0), a5ePt(G.kB), a5ePt(clbOff(G.aB, 0, -5))], w: 4, d: 0.32 }, { p: [h(0, 6), a5ePt(clbOff(G.kB, 4, 8)), a5ePt(clbOff(G.aB, 8, 0))], w: 3, d: 0.26 }] });
  // far arm, body, collar, belt
  a5eSleeve(G.sL, G.eL, G.hL, 5.4, R.s, { k: 0.5, cuff: R.k }); a5Mass([['c', clbMix(G.eL, G.hL, 0.5), G.hL, 3.2, 2.6]], R.k, { dir: 0.2, len: 5, grain: 0.14 }); a5Palm(G.hL, UNS_A, R.k, 1.05);
  a5Mass([['p', P([C(-4, -13), C(-12, -9), C(-13, 2), h(-9, -7), h(-7, 3), h(9, 2), C(10, 8), C(13, -2), C(9, -11), C(3, -14)]), 9, 0.9]], R.s, { dir: 1.0, len: 11, grain: 0.18, amb: 0.1, folds: [{ p: [C(-8, -8), C(2, 0), C(6, 10)], w: 3, d: 0.3 }, { p: [C(8, -10), C(3, 0), C(-4, 9)], w: 3, d: 0.3 }] }); a5Mass([['c', C(-3, -13), C(5, 1), 2, 1.6]], R.k, { grain: 0.1, amb: 0.2 }); a5Mass([['p', [h(-10, -9), h(9, -11), h(11, -2), h(-9, 3)], 3, 0.8]], R.k, { dir: 0, len: 8, grain: 0.3, amb: 0.1, folds: [{ p: [h(-10, -3), h(10, -6)], w: 1.8, d: 0.3 }] });
  // his head: cloth round the eyes, hair bound up short
  a5Mass([['c', C(1, -11), Q(-1, 5), 3.6, 3.4]], R.d, { grain: 0 }); a5Mass([['c', Q(-4, -3), Q(1, -5), 7, 6.6], ...a5Lock([Q(-8, -8), Q(-16, -14), Q(-27, -12), Q(-36, -18)], 3.4, 0.5), ...a5Lock([Q(-8, -5), Q(-17, -8), Q(-26, -4)], 2.8, 0.5)], R.d, { dir: 2.9, len: 8, wid: 1.1, grain: 0.44, amb: 0.1 });
  a5eFace(hd, a5Pal({ a: '#604860', s: '#a47878', S: '#d8a88c', T: '#fce0b4', b: '#a47878', k: '#6c4c66', i: '#fff4d4', w: '#fff4d4', q: '#c08c80' }), 'none', 8); a5Mass([['c', Q(-8, -2.4), Q(0, -1.4), 2.4, 2.6], ['c', Q(0, -1.4), Q(6.6, 0.4), 2.6, 2.2]], R.k, { dir: 0.16, len: 6, wid: 1, grain: 0.2, amb: 0.16 });
  // near arm, hilt
  a5eSleeve(G.sR, G.eR, G.hR, 6, R.s, { k: 0.5, cuff: R.k, m: { amb: 0.18 } }); a5Mass([['c', clbMix(G.eR, G.hR, 0.5), G.hR, 3.5, 2.8]], R.k, { dir: 0.1, len: 5, grain: 0.14, amb: 0.2 }); a5Palm(G.hR, UNS_A, R.k, 1.1);
  a5Mass([['c', sw(-24), sw(8), 1.7, 1.7]], R.d, { grain: 0.3 }); for (let i = -22; i < 7; i += 4) a5Ln([sw(i, -1.6), sw(i + 2.4, 1.6)], R.k.t[3]); a5Mass([['c', sw(9.4, -4.4), sw(9.4, 4.4), 1.5, 1.5]], R.k, { grain: 0, amb: 0.2 }); a5Grip(G.hL, UNS_A, R.k, 1.05, 1, 1); a5Grip(G.hR, UNS_A, R.k, 1.1, 1, 1);
  if (blade) a5Mass([['p', [sw(10, -2), sw(70, -2.6), sw(112, -1.6), sw(121, 0.8), sw(110, 1.4), sw(60, 1.6), sw(10, 1.9)], 1.4, 0.7]], R.k, { grain: 0 });
}
const unsFig = b => a6Fig([-84, -100, 184, 14], () => unsPaint(b), { act: 2, line: false, lit: { dim: 0, wash: 0.5 } });
// how much sand there is on him at a point of him (0 none, 1 thick): on what met it first. The rest of him isn't there
function unsHeld(x, y) {
  const n = flbNoise(x / 13 + 5, y / 11, 311) * 0.7 + flbNoise(x / 4.5, y / 4.5, 312) * 0.3, hole = (cx, cy, rx, ry) => 1 - unsSm(0.45, 1.25, Math.hypot((x - cx) / rx, (y - cy) / ry)); let v = 0.72 + 0.42 * unsSm(4, 40, x) - 0.46 * unsSm(-12, -70, x);
  v -= 1.1 * hole(-3, -42, 14, 11) + 0.95 * hole(-28, -31, 17, 12) + 0.6 * hole(12, -24, 9, 8); v += 0.75 * hole(-54, -8, 17, 12) + 0.8 * hole(25, -76, 17, 13) + 0.5 * hole(12, -62, 12, 8) + 0.6 * hole(32, -14, 15, 16) + 0.5 * hole(46, -60, 16, 9);
  return unsSm(0.34, 0.62, v + 1.15 * (n - 0.5));
}
// him, out of grains, looking left with his feet at X, Y
function unsGrains(g, st, X, Y) {
  const c = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data, on = (i, j) => i >= 0 && j >= 0 && i < st.w && j < st.h && c[(j * st.w + i) * 4 + 3] > 100, L = [];
  for (let j = 0; j < st.h; j++) for (let i = 0; i < st.w; i++) { if (!on(i, j)) continue; const k = (j * st.w + i) * 4, x = i + st.ox, y = j + st.oy, lum = (c[k] * 0.3 + c[k + 1] * 0.59 + c[k + 2] * 0.11) / 255, h = z => hash2(i, j, z + 320), a = unsHeld(x, y), edge = !on(i - 1, j) || !on(i, j - 1) || !on(i + 1, j) || !on(i, j + 1), sun = !on(i - 1, j) ? 1 : !on(i - 2, j) ? 0.5 : !on(i, j - 1) ? 0.4 : 0, d = a > 0.97 ? 0.95 : a > 0.02 ? 0.12 + 0.7 * a : 0; const q = Math.max(d, edge ? 0.2 : 0.018);
    if (h(1) > q) continue; const v = -0.7 + 8.2 * Math.pow(lum, 1.05) + 2.2 * sun + (h(2) - 0.5) * 1.5, w = 1 - a; L.push([v, X - x + w * (h(3) - 0.35) * 5, Y + y + w * (h(4) - 0.5) * 4]);
    if (a > 0.04 && a < 0.9 && h(5) < 0.07 || a > 0.3 && !on(i - 1, j) && h(5) < 0.12) { const n = 3 + 26 * h(6) * h(6), dr = 0.1 + 0.3 * h(7); for (let z = 0; z < n; z++) L.push([v - 2.6 * z / n, X - x + 1 + z, Y + y + dr * z * z / 26 - 1.6 * Math.sin(z / 9 + h(8) * 6)]); } }
  L.sort((a, b) => a[0] - b[0]); for (const [v, x, y] of L) unsPx(g, x, y, UNS_G[clamp(Math.floor(v), 0, 7)]);
}
// sand thrown up by a foot: jets of it, thick at the bottom, torn at the top, with the sun coming through the edges
function unsBurst(g, X, Y, n, o) {
  const L = [], J = o.jets || 13; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, o.seed), j = Math.floor(h(1) * J), z0 = (h(2) - 0.5) * (0.35 + 0.65 * h(3)) * (o.fine ? 0.8 : 1), u = (j + 0.5 + z0) / J, a = lerp(o.a0, o.a1, u) * D2R, sp = o.v * (0.45 + 0.65 * hash2(j, 7, o.seed)) * (0.6 + 0.45 * h(4)), t = 0.05 + 0.95 * Math.pow(h(5), 0.75), dt = (0.03 + 0.08 * h(6)) * (o.fine ? 0.4 : 1), thin = Math.pow(Math.min(1, Math.abs(z0) * 2.3), 2), c = 0.02 + 0.3 * h(7) + (o.lit ?? 1) * (0.62 * thin * t * (0.2 + 0.8 * h(8)) + 0.4 * Math.pow(t, 3.4)); for (let z = 0; z <= 1; z += 0.14) { const T = t + dt * z; L.push([c, X + Math.cos(a) * sp * T * (o.sx || 1), Y - Math.sin(a) * sp * T + (o.g ?? 30) * T * T]); } }
  L.sort((p, q) => p[0] - q[0]); for (const [c, x, y] of L) if (y < Y + 3) unsPx(g, x, y, UNS_G[clamp(Math.floor(0.2 + 7.4 * c), 0, 7)], c < 0.4 ? 2 : 1);
}
A6.unseen = { act: 2, tier: 'common', name: 'The Unseen', finish: { bloom: 0.4, vig: 0.42, th: 232 }, fig: () => unsFig(true), draw(S) {
  const g = S.g, X = 274, Y = 168, st = unsFig(false), all = unsFig(true), tip = [X - UNS_TIP[0], Y + UNS_TIP[1]]; a6Beach(g, { hz: 66, wet: 0, light: 1, gate: 0, sea: 14 });
  { const SD = a6R(['#33264c', '#54406a', '#7c5878', '#a87880', '#d09c88', '#f0c09c', '#fcdcb4', '#fff0d0']), edge = x => 66 + 14 + 5 * Math.sin(x * 0.02 + 1) + 2 * Math.sin(x * 0.06) - clamp((x - 180) / 60, 0, 1) * 30; g.drawImage(a6Img((x, y) => { const d = y - 66; if (d < 2 || y <= edge(x)) return 0; const z = 46 / (d + 4), v = Math.log(d + 4) * 15, wx = (x - 200) * z / 14 + 20, n1 = flbNoise(wx * 0.9 + 4, v * 0.32, 361) * 0.7 + flbNoise(wx * 2.4, v * 0.8, 362) * 0.3, rp = Math.sin(v * 3.4 + 7 * flbNoise(wx * 1.1, v * 0.42, 363)), sun = Math.exp(-Math.pow((x - 330) / 210, 2)), wetl = clamp(1 - (y - edge(x)) / 9, 0, 1); return a6Pick(SD, 2.5 + 2.5 * sun * (1 - d / 260) + 2.6 * (n1 - 0.5) + 0.55 * rp * unsSm(0.42, 0.7, n1) + 0.9 * (flbNoise(x / 2.4, y / 1.7, 364) - 0.5) - 1.6 * wetl - 0.9 * unsSm(90, 170, d) * (1 - x / 500), x, y); }), 0, 0); a6Bits(g, 90, (i, h) => { const y = 84 + 140 * Math.pow(h(1), 0.8), k = (y - 60) / 160; return { x: W * h(2), y, c: h(3) > 0.5 ? '#fff0d0' : '#54406a', w: 1 + 2 * k * h(4) }; }, 365); }
  // where he's run from: the gate, in nine steps. The sand from the last few hasn't come down yet
  const ST = [[250, 77, 0.16], [262, 82, 0.2], [256, 88, 0.27], [276, 95, 0.35], [274, 105, 0.46], [304, 118, 0.6], [318, 138, 0.8]]; ST.forEach(([x, y, k], i) => { a6Poly(g, a5Sp([[x - 13 * k, y], [x, y - 4 * k], [x + 13 * k, y - 1 * k], [x + 9 * k, y + 4 * k], [x - 6 * k, y + 4.6 * k]], 5).map(q => [q.x, q.y]), (a, b, u, v) => (v > 0.7 ? '#f8dcb8' : '#33264c')); unsBurst(g, x + 2, y, 60 + 420 * k * k, { a0: 100, a1: 24, v: (14 + 78 * k) * (0.55 + 0.09 * i), jets: 7, seed: 340 + i, g: 8 + 26 * k }); });
  // his shadow. That's all there
  a6Shadow(g, all, X, Y, { len: 1.05, flat: -0.58, a: 0.8, col: '#2a1a50' });
  // the step he's on
  unsBurst(g, X + 62, Y + 1, 9000, { a0: 116, a1: 20, v: 232, jets: 13, seed: 351, g: 62, sx: 0.92, fine: 1 });
  a6Bits(g, 420, (i, h) => { const a = h(1) * 6.283, r = 8 + 26 * h(2); return { x: X + 58 + Math.cos(a) * r * 1.5, y: Y + 2 + Math.sin(a) * r * 0.24, c: UNS_G[1 + Math.floor(6 * h(3))], w: 1 + 3 * h(4) }; }, 352);
  unsGrains(g, st, X, Y);
  a6Bits(g, 90, (i, h) => ({ x: X - 38 - 26 * h(1), y: Y + 1 - 13 * h(1) * h(2), c: UNS_G[1 + Math.floor(6.9 * h(3))], w: 1 + 2 * h(4) }), 353);
  // the blade: you see it where it catches the sun, and where the grains run back along it
  { const A = (180 - UNS_A) * D2R, ux = Math.cos(A), uy = Math.sin(A), at = (s, o) => [tip[0] - ux * s + uy * o, tip[1] - uy * s - ux * o], L = []; for (let i = 0; i < 120; i++) { const h = k => hash2(i, k, 354), sd = h(1) > 0.42 ? 1 : -1, s = 14 + Math.pow(h(2), 0.6) * 100, off = 1.6 + 1.6 * h(3) + (h(6) > 0.6 ? 8 * h(7) * s / 90 : 0), l = 2 + 8 * h(4); L.push([h(5), s, off * sd, l]); } L.sort((a, b) => a[0] - b[0]); for (const [c, s, o, l] of L) for (let z = 0; z < l; z++) unsPx(g, ...at(s + z, o * (1 + z * 0.03)), UNS_G[clamp(Math.floor(2 + 6 * c), 0, 7)]);
    for (let s = 0; s < 116; s += 0.5) { const k = s < 12 ? 1 : s > 26 && s < 66 ? 1 : s > 72 && s < 78 ? 0.6 : s > 90 && s < 106 ? 0.7 : 0.16; if (k < 0.5 && hash2(Math.floor(s / 2), 1, 355) > 0.4) continue; const q = at(s, 0); unsPx(g, q[0], q[1] + 1, k > 0.5 ? '#5c3c60' : '#a07474'); unsPx(g, q[0], q[1], k > 0.5 ? '#ffffff' : '#e8c0a0'); if (s > 32 && s < 58) unsPx(g, ...at(s, -1), '#ffffff'); }
    for (const [a, l] of [[-UNS_A, 15], [90 - UNS_A, 10], [270 - UNS_A, 8], [180 - UNS_A, 7]]) for (let z = 0; z < l; z++) unsPx(g, tip[0] + Math.cos(a * D2R + Math.PI) * z, tip[1] - Math.sin(a * D2R + Math.PI) * z, z < l * 0.6 ? '#ffffff' : '#ffe0b0'); a6Glow(g, tip[0], tip[1], 18, '#fff0d8', 0.7); a6Glow(g, ...at(45, 0), 16, '#fff0d8', 0.4); }
  a6Put(g, a6Rim(a6Hero('heroGC', 'guard'), '#ffe0b0', 0.9, -0.3, { w: 2, dim: 0.1 }), 84, 202, { right: true });
} };
}
