'use strict';
// THE MODEL MAKER, first look (area 5 act 2's secret boss, docs/plan/77-area-5-enemies.md section 6.2): neat, about forty, in a clean white coat with tiny drawers sewn all
// over it. A headband with seven lenses on arms that click down one after another. Tweezers as long as swords. A paintbrush with one hair behind her ear. The one
// colour she has is bottle glass, and the light that comes through it. The brush is kit.js and cloth.js. Every name starts with mdl.
//
// Pose words (pixels from the floor under her, x+ toward the party; degrees, 0 at the party, -90 up):
//   hx hy hips     cx cy cl  the middle of her chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted     tip  the head's nod
//   rx ry lx ly  the near and far hand     er el  which way the elbows bend     ta tb  which way the near and the far tweezers point   (tb 0: the far pair's on her back and she has a bottle in that hand)
//   to  how far they're open     dn  how many lenses are down     wind  how far the coat is blown back     pull  1: the thread, and what's on the end of it

const MDL = {
  white: a5R(['#1c3040', '#3c5c6c', '#7498a4', '#b0ccd0', '#e4f2ec', '#ffffff']), whiteF: a5R(['#14242f', '#2c4654', '#54747f', '#84a4a8', '#b4ccc8']), glass: a5R(['#062c30', '#0c5450', '#1c8c78', '#48c8a0', '#a8f8d0', '#ffffff']), lens: a5R(['#0c4c50', '#1c8c84', '#4cd0b4', '#a4fce0', '#f0fffc', '#ffffff']),
  brass: a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']), steel: a5R(['#0c1826', '#2c4458', '#6088a0', '#a4ccd8', '#ecfcff', '#ffffff']), skin: a5R(['#1c0c0c', '#401e18', '#6c3828', '#98563a', '#c48454', '#eebc84']), hair: a5R(['#080c18', '#141e34', '#263a58', '#46688c', '#8cbcd4']),
  black: a5R(['#04060a', '#0c121a', '#1c2832', '#384c5c', '#7898a4']), wood: a5R(['#1c0c08', '#442010', '#783c1c', '#b06c34', '#e8b068']), sail: a5R(['#1c5054', '#4c8c84', '#94c0a4', '#dce4c0', '#fffcdc', '#ffffff']), hull: a5R(['#140a0c', '#34181a', '#60302a', '#98583c', '#d89c60']), cork: a5R(['#5c3820', '#a87448', '#dcb07c', '#fce4b8']), lamp: a5R(['#c06818', '#ffc040', '#fff4a8', '#ffffff']),
};
const MDL_POSES = {
  idle: { hx: -1, hy: -43, cx: 0, cy: -62, cl: 0, ff: 7, ffu: 0, fb: -7, fbu: 0, tip: 12, rx: -15, ry: -47, lx: 25, ly: -48, er: 1, el: 1, ta: 103, tb: 0, to: 0.4, dn: 1, wind: 0, pull: 0, tm: 0 },
  masts: { hx: -25, hy: -42, cx: -27, cy: -61, cl: -9, ff: -10, ffu: 0, fb: -38, fbu: 5, tip: -6, rx: 1, ry: -76, lx: -51, ly: -52, er: 1, el: 1, ta: -62, tb: 158, to: 0, dn: 2, wind: 1, pull: 1, tm: 2 },
};
const MDL_FACE = a5Pal({ h: '#0c1220', H: '#182438', J: '#304864', a: '#3c1c14', s: '#804630', S: '#b06c48', T: '#e4a876', k: '#080608', w: '#f4fff4', i: '#40d8a8', b: '#80402c' });
const MDL_ROWS = [
  '..hhHHHHHhh....',
  '.hHHJJJHHHHhh..',
  '.hHJJHHHhsSSSs.',
  'hHHHHhasSSSSSSs',
  'hHHHhasSShhSShh',
  'hHHhaaSSSSSSSSS',
  '.hhsasSkkkSSkkS',
  '.hhSsaSSikSSikT',
  '..haaasSSSSTSST',
  '..haaabSSSSTTSs',
  '...aaassSSSTTs.',
  '....aaasSSSSSs.',
  '....aaaassSSs..',
  '.....aaaasss...'];

function mdlRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }; [G.kF, G.aF] = a5Ik([p.hx + 3, p.hy], [p.ff, -4 - p.ffu], 20, 20, -1); [G.kB, G.aB] = a5Ik([p.hx - 3, p.hy], [p.fb, -4 - p.fbu], 20, 20, -1); G.sR = C(-8.5, -8); G.sL = C(8.5, -8.6); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 17, 16.4, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 16.4, 16, p.el); G.n = C(0.4, -12.6); G.hd = { x: G.n.x + 2 + p.tip * 0.06, y: G.n.y - 8.4 }; return G; }
// two blades joined at the butt: tweezers as long as a sword
function mdlTweez(h, a, L, o) { const u = castAt(h, a), R = MDL.steel; for (const s of [-1, 1]) { const mid = v => (v < 0 ? 2.2 * (1 + v / 15) + 0.4 : (2.4 + (3 + o * 3) * Math.sin(Math.PI * clamp(v / L, 0, 1) * 0.9)) * (1 - 0.55 * v / L) - 0.3 * v / L + o * 2 * v / L), wd = v => (v < 0 ? 1.6 : lerp(2.1, 0.7, Math.pow(v / L, 1.3))), A = [], B = [], M = []; for (let v = -15; v <= L; v += 3) { const w = wd(v), m = s * mid(v); A.push(u(v, m - w)); B.unshift(u(v, m + w)); M.push(u(v, m - w * 0.3)); } A.push(u(L + 1.6, s * mid(L))); a5Mass([['p', A.concat(B), 2, 0.3]], R, { grain: 0, soft: 0, amb: s < 0 ? 0.3 : 0.06, gain: 0.3, tone: (x, y) => 0 }); a5Ln(M, R.t[s < 0 ? 5 : 4], false); } a5Mass([['c', u(-16), u(-13), 2.2, 2.4]], MDL.brass, { grain: 0, amb: 0.24 }); for (const k of [-4, -1.6, 0.8]) a5Ln([u(k, -3), u(k, 3)], R.t[1], false); }
// a lens in its ring; big: an eye behind it
function mdlLens(c, r, ang, eye) {
  const R = MDL; a5Mass([['c', c, c, r + 1.3, r + 1.3]], R.brass, { grain: 0, amb: 0.14 }); prPart(); const C = R.lens.t; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d > r - 0.1) continue; const v = i * 0.6 - j * 0.8; prDot({ x: c.x + i, y: c.y + j }, eye ? C[d > r - 1.4 ? 2 : 4] : Math.abs(v - r * 0.42) < 0.75 ? C[5] : Math.abs(v - r * 0.42 - 1.9) < 0.5 ? C[4] : d > r - 1.3 && v < 0 ? C[3] : v > -r * 0.1 ? C[1] : C[0]); }
  if (eye) { const E = ['#0c5c50', '#24b890', '#04100e', '#ffffff'].map(PK); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i - 0.6, j); if (d < 3.1) prDot({ x: c.x + i, y: c.y + j }, E[d < 1.5 ? 2 : d < 2.4 ? 1 : 0]); } prDot(clbOff(c, 2, -1.4), E[3]); prDot(clbOff(c, 1, -1.4), E[3]); for (let i = -r + 1; i < r - 1; i++) prDot({ x: c.x + i, y: c.y - Math.sqrt(Math.max(0, (r - 1) ** 2 - i * i)) * 0.62 }, MDL.skin.t[1]); }
}
// drawers, sewn on: n across, m down; F says where a point is on the cloth, at(u, v) the way back
function mdlDrawers(A, F, at, n, m, miss) {
  const dark = new Map(), lite = new Map(), T = A.t; T.forEach((c, i) => { dark.set(c >>> 0, T[Math.max(0, i - 2)]); lite.set(c >>> 0, T[Math.min(T.length - 1, i + 1)]); });
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const X = x + PR.ox + 0.5, Y = y + PR.oy + 0.5, [u, v] = F(X, Y), [u1] = F(X + 1, Y), [, v1] = F(X, Y + 1), a = Math.floor(u * n) !== Math.floor(u1 * n), b = Math.floor(v * m) !== Math.floor(v1 * m); if (v < 0 || v > 1) continue; if (a || b) PR.col[i] = dark.get(PR.col[i] >>> 0) || PR.col[i]; else { const [, v0] = F(X, Y - 1); if (Math.floor(v0 * m) !== Math.floor(v * m)) PR.col[i] = lite.get(PR.col[i] >>> 0) || PR.col[i]; } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (miss && miss(i, j)) continue; const q = at((i + 0.5) / n, (j + 0.55) / m); a5Dot(q.x, q.y, MDL.brass.t[3]); a5Dot(q.x, q.y + 1, MDL.brass.t[1]); a5Dot(q.x + 1, q.y, MDL.brass.t[2]); }
}
const mdlQuad = (a, b, c, d) => { [a, b, c, d] = [a, b, c, d].map(a5P); return (u, v) => ({ x: lerp(lerp(a.x, b.x, u), lerp(c.x, d.x, u), v), y: lerp(lerp(a.y, b.y, u), lerp(c.y, d.y, u), v) }); };
// one drawer pulled out, with something in it
function mdlOpen(q, w, kind) { const R = MDL; if (kind === 1) { a5Mass([['c', clbOff(q, 0, -1), clbOff(q, 0, -9), 0.7, 0.6]], R.wood, { grain: 0, soft: 0 }); a5Mass([['p', [clbOff(q, 0.6, -9), clbOff(q, 5, -6.4), clbOff(q, 0.6, -4)], 1.6, 0.5]], R.sail, { grain: 0, soft: 0, amb: 0.3 }); } else if (kind === 2) { a5Mass([['c', clbOff(q, 0, -2.6), clbOff(q, 0, -4.4), 1.9, 1.7]], R.glass, { grain: 0, soft: 0, amb: 0.3 }); } else { prPart(); prEll(clbOff(q, 0, -2.6), 1.8, 1.8, R.lamp); } a5Mass([['p', [clbOff(q, -w, -1.4), clbOff(q, w, -1.8), clbOff(q, w, 2.6), clbOff(q, -w, 3)], 2, 0.5]], R.white, { grain: 0, soft: 0, amb: 0.34 }); a5Ln([clbOff(q, -w, -1.2), clbOff(q, w - 1, -1.6)], R.white.t[1], false); prDot(clbOff(q, 0, 0.8), R.brass.t[3]); prDot(clbOff(q, 0, 1.8), R.brass.t[1]); }
// a ship, from its keel up. c: the middle of its waterline, s: how big, a: how far over, up: how much of it is out
function mdlShip(c, s, a, up, o = {}) {
  const R = MDL, g = clbFrame({ x: c.x, y: c.y + (1 - up) * 84 * s }, a), f = (x, y) => g(x * s, y * s), pt = (x, y, k) => { const q = f(x, y); return [q.x, q.y, k]; }, line = (A, B, c0) => { prPart(); prNoRim(); prLine(A, B, c0); }, sn = o.snap ?? 1;
  for (const [x, h] of [[-15, 52], [-1, 76], [14, 62]]) a5Mass([['c', f(x, -6), f(x + 1, -h), 1.25 * s, 0.7 * s]], R.wood, { grain: 0.1, dir: 1.5, amb: 0.14 }); a5Mass([['c', f(20, -12), f(40, -21), 1.2 * s, 0.6]], R.wood, { grain: 0, amb: 0.2 }); for (const [A, B] of [[f(40, -21), f(15, -60)], [f(15, -60), f(0, -74)], [f(0, -74), f(-14, -51)], [f(-14, -51), f(-24, -13)]]) line(A, B, R.wood.t[3]);
  const sail = (x, y0, y1, w, b, i) => { const P = [pt(x - w, y0, 1), pt(x, y0 - 0.6), pt(x + w, y0, 1), pt(x + w * 1.1 + b, (y0 + y1) / 2), pt(x + w * 1.12, y1, 1), pt(x + b * 0.6, y1 - 2.4), pt(x - w * 1.12, y1, 1), pt(x - w * 0.8 + b * 0.8, (y0 + y1) / 2)]; a5Mass([['p', a5Sp(P, 5), 5 * s, 0.8]], R.sail, { dir: 0.1, len: 8, wid: 1.6 * s, grain: 0.12, amb: 0.1 + 0.05 * (i % 3), folds: [{ p: [f(x - w * 0.4, y0 + 1), f(x - w * 0.4 + b, (y0 + y1) / 2), f(x - w * 0.5, y1 - 1)], w: 3 * s, d: 0.16, end: 0 }] }); a5Mass([['c', f(x - w - 1, y0 - 0.6), f(x + w + 1, y0 - 0.6), 0.8 * s, 0.8 * s]], R.wood, { grain: 0, soft: 0, amb: 0.2 }); };
  sail(-15, -48, -34, 7, 4 * sn, 1); sail(-15, -32, -15, 8.4, 5 * sn, 2); sail(14, -58, -44, 7, 5 * sn, 0); sail(14, -42, -22, 9.4, 6.4 * sn, 1); sail(-1, -71, -56, 7, 5 * sn, 2); sail(-1, -54, -38, 9.6, 6.4 * sn, 0); sail(-1, -36, -15, 11.6, 7.4 * sn, 1);
  a5Mass([['p', a5Sp([pt(20, -12, 1), pt(38, -19.6, 1), pt(17, -44, 1), pt(24, -26)], 5), 4 * s, 0.6]], R.sail, { grain: 0.1, dir: 1, amb: 0.22 }); for (const [x, y] of [[0, -76], [15, -62], [-14, -52]]) a5Ribbon([f(x, y), f(x - 5, y - 2.6), f(x - 10, y + 0.6), f(x - 16, y - 2)], 1.5 * s, R.glass, { twist: 1.6, norim: false });
  a5Mass([['p', a5Sp([pt(-28, -17, 1), pt(-20, -14), pt(-10, -9.6), pt(8, -8.6), pt(20, -12), pt(29, -17, 1), pt(24, -6), pt(16, 3), pt(0, 6), pt(-16, 5), pt(-25, -2)], 6), 8 * s, 0.8]], R.hull, { dir: 0.08, len: 14, wid: 1.6, grain: 0.28, amb: 0.14, folds: [{ p: [f(-25, -9), f(-8, -3.6), f(10, -3), f(25, -10)], w: 2.2, d: 0.34, end: 0 }] }); a5Ln([f(-27, -16), f(-19, -13), f(-9, -8.6), f(8, -7.6), f(20, -11), f(28, -16)], R.brass.t[3]); a5Ln([f(-24, -5), f(-8, -0.4), f(10, 0), f(23, -5)], R.glass.t[3]);
  for (const [x, y] of [[-22, -10], [-17, -8], [-9, -5.6], [-2, -4.8], [5, -4.6], [12, -5.6]]) { const q = f(x, y); a5Dot(q.x, q.y, R.lamp.t[2]); a5Dot(q.x + 1, q.y, R.lamp.t[1]); if (s > 0.8) { a5Dot(q.x, q.y + 1, R.lamp.t[1]); a5Dot(q.x + 1, q.y + 1, R.lamp.t[1]); } }
  { const q = f(-27, -22); a5Mass([['c', f(-26, -17), q, 0.7, 0.7]], R.brass, { grain: 0 }); if (s > 0.3) { prPart(); prNoRim(); prEll(q, 2.2 * s, 2.4 * s, R.lamp); } }
}
// a bottle on its side with a ship in it, and the ship's lamp lit
function mdlBottle(c, a, s = 1) {
  const u = castAt(c, a), R = MDL; a5Mass([['c', u(18 * s), u(25 * s), 2.7 * s, 2.7 * s]], R.cork, { grain: 0.24, dir: 1, len: 2, amb: 0.2 });
  a5Mass([['c', u(-13 * s), u(7 * s), 10.4 * s, 10.4 * s], ['c', u(7 * s), u(15 * s), 8 * s, 3.4 * s], ['c', u(13 * s), u(20 * s), 3.4 * s, 3.4 * s]], R.glass, { grain: 0, amb: -0.04, gain: 0.4, sep: R.glass.t[0] }); a5Mass([['c', u(20.4 * s, -3.6 * s), u(20.4 * s, 3.6 * s), 1.2, 1.2]], R.glass, { grain: 0, amb: 0.34 });
  a5Mass([['p', a5Sp([u(-22 * s, 3.4 * s), u(-14 * s, 2.4 * s), u(-6 * s, 4 * s), u(3 * s, 2.6 * s), u(12 * s, 3.4 * s), u(8 * s, 7.4 * s), u(-2 * s, 9.4 * s), u(-14 * s, 9.2 * s)], 5), 3, 0.6]], A5SEA, { grain: 0.24, dir: a * D2R, len: 5, wid: 1.2, amb: 0.3 });
  mdlShip(u(-3.6 * s, 4.4 * s), 0.17 * s, a, 1, { snap: 1 }); { const q = u(-9.4 * s, 0); prPart(); prNoRim(); prDot(q, R.lamp.t[2]); prDot(clbOff(q, 1, 0), R.lamp.t[1]); prDot(clbOff(q, 0, 1), R.lamp.t[1]); prDot(clbOff(q, -1, 0), R.lamp.t[1]); prDot(clbOff(q, 0, -1), R.lamp.t[1]); }
  prPart(); prNoRim(); const L = (A, B, c0) => prLine(u(A[0] * s, A[1] * s), u(B[0] * s, B[1] * s), c0); L([-19, -7], [-13, -8.6], R.glass.t[5]); L([-19, -6], [-14, -7.4], R.glass.t[4]); L([6, -7.6], [13, -3.8], R.glass.t[5]); L([6, -6.6], [10, -4.6], R.glass.t[4]); L([-21, -5], [-22, 1], R.glass.t[4]); L([-10, 9.4], [4, 9.4], R.glass.t[3]);
}
function mdlPaint(p) {
  const G = mdlRig(p), R = MDL, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [a5P(q).x, a5P(q).y, c]; if (p.pull) prBegin(-104, -152, 170, 26); else prBegin(-56, -126, 62, 24); const tw = castAt(G.hR, p.ta), end = tw(48); if (p.pull) mdlFleet(end);
  if (!p.tb) mdlTweez(C(-12, -4), 62, 30, 0); else { a5Palm(G.hL, p.tb, R.skin, 0.84, 1); mdlTweez(G.hL, p.tb, 46, 1); a5Grip(G.hL, p.tb, R.skin, 0.84, 1, 1); }
  const sleeve = (s, e, h0, far) => { const M = far ? R.whiteF : R.white; a5Mass([['c', s, e, 5, 4.5], ['c', e, clbMix(e, h0, 0.8), 4.5, 4]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.1, amb: far ? 0.2 : 0.24, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.84), -4.6, 0), clbOff(e, 3, 1)], w: 2.8, d: 0.24, sp: false }, { p: [clbOff(clbMix(e, h0, 0.34), -4.4, -1), clbOff(clbMix(e, h0, 0.44), 2, 1)], w: 2.4, d: 0.18, sp: false }] }); const u = castAt(clbMix(e, h0, 0.76), Math.atan2(h0.y - e.y, h0.x - e.x) / D2R); a5Mass([['c', u(0, -4), u(0, 4), 1.8, 1.8]], M, { grain: 0, amb: 0.34 }); a5Ln([u(1, -4.6), u(1, 4.6)], R.glass.t[2], false); };
  if (p.tb) sleeve(G.sL, G.eL, G.hL, true);
  // legs: neat black stockings, neat black shoes
  for (const [hx, k, a, far] of [[3, G.kF, G.aF, 1], [-3, G.kB, G.aB, 0]]) { const t = far ? 0 : p.fbu * 5; const f = clbFrame({ x: a.x, y: a.y }, t); a5Mass([['c', f(-2, 1.4), f(1, 1), 2.4, 2.4], ['c', f(1, 1.2), f(7.6, 2.4), 2.2, 1.4]], R.black, { grain: 0, amb: far ? 0.1 : 0.2, gain: 0.7 }); a5Mass([['c', f(-3.4, 3.4), f(-2, 3.4), 1.1, 1.1]], R.black, { grain: 0 }); a5Limb(h(hx, 2), k, a, 5, 3.6, 2.2, R.black, { amb: far ? 0.02 : 0.1, gain: 0.7 }); a5Ln([f(-2, -1.6), f(2.6, -1)], R.glass.t[3], false); }
  // the coat: stiff, white, and nothing but drawers
  const q = [C(-12, 4), C(11, 4), h(-23 - 13 * W, 30 - 7 * W), h(20 - 9 * W, 31 - 2 * W)];
  a5Mass([['p', a5Sp([h(-6, -4), pt(h(-15 - 9 * W, 31 - 5 * W), 1), h(4 - 6 * W, 33 - 3 * W), pt(h(19 - 4 * W, 31 - W), 1), h(9, -4)], 5), 6, 0.6]], R.whiteF, { dir: 1.5, amb: -0.04, grain: 0.1 });
  a5Mass([['p', a5Sp([C(-1, -14), C(-9, -12), C(-12.4, -6), C(-11, 3), h(-9.6, -4), h(-14 - 5 * W, 12 - W), pt(q[2], 1), h(-9 - 9 * W, 34 - 5 * W), h(5 - 8 * W, 35 - 4 * W), pt(q[3], 1), h(14 - 4 * W, 10), h(9, -5), C(11, 3), C(12, -6), C(9, -12), C(3, -14)], 6), 13, 0.8]], R.white, { dir: 1.55, len: 12, wid: 2.2, grain: 0.07, amb: 0.2, gain: 0.58, at: G.H, seed: 4, folds: [{ p: [h(-5, 2), h(-9 - 5 * W, 16), h(-14 - 9 * W, 32 - 6 * W)], w: 4, d: 0.2, end: 0.1 }, { p: [h(4, 2), h(6 - 4 * W, 16), h(8 - 8 * W, 33 - 4 * W)], w: 4, d: 0.2, end: 0.1 }] });
  { const lo = [h(-10, -4), h(9.4, -5), q[2], q[3]], F = a5Uv(...lo), at = mdlQuad(...lo), F2 = a5Uv(C(-11, -10), C(11, -10), C(-10, 13), C(10, 13)), A2 = mdlQuad(C(-11, -10), C(11, -10), C(-10, 13), C(10, 13)), id = PR.cur; const by = (x, y) => { const [u, v] = F(x, y); return v > 0.02 ? [u, v] : (() => { const [a, b] = F2(x, y); return [a * 0.8 + 10, b * 0.571 + 20]; })(); };
    mdlDrawers(R.white, (x, y) => { const [u, v] = F(x, y); return v > 0.03 ? [u, v] : [0, -1]; }, at, 5, 5); PR.cur = id; mdlDrawers(R.white, (x, y) => { const [, w] = F(x, y); return w > 0.03 ? [0, -1] : F2(x, y); }, A2, 4, 4); G.at = at; G.A2 = A2; }
  a5Ln([C(3, -13), C(4, 0), h(3, -2), h(4 - 4 * W, 14), h(5 - 8 * W, 34 - 4 * W)], R.white.t[1]); { const a = h(-10, -4), b = h(9.6, -5); a5Mass([['c', a, clbMix(a, b, 0.5), 1.8, 1.9], ['c', clbMix(a, b, 0.5), b, 1.9, 1.8]], R.glass, { grain: 0.16, dir: 0, len: 5, amb: 0.06 }); const z = clbMix(a, b, 0.72); prPart(); prEll(z, 2, 1.9, R.brass); }
  mdlOpen(G.at(0.1, 0.3), 3.4, 1); mdlOpen(G.at(0.7, 0.51), 3.8, 3); mdlOpen(G.at(0.3, 0.72), 4.2, 2); mdlOpen(G.A2(0.86, 0.66), 2.8, 2);
  // collar, head, the bun, the brush, the band and its lenses
  const N = G.n, H = G.hd, hh = (x, y) => ({ x: H.x + x, y: H.y + y }); a5Mass([['c', clbOff(N, 0.4, 0), clbOff(H, -1, 4), 3.4, 3.2]], R.skin, { grain: 0, amb: 0 }); a5Mass([['p', a5Sp([pt(clbOff(N, -7, 3)), pt(clbOff(N, -7, -4), 1), clbOff(N, 0, -2), pt(clbOff(N, 6.6, -3), 1), clbOff(N, 7, 3), clbOff(N, 1, 5)], 5), 3, 0.8]], R.white, { grain: 0, amb: 0.3 }); a5Ln([clbOff(N, -6.4, -3), clbOff(N, 0, -1), clbOff(N, 6, -2)], R.glass.t[2]);
  a5Mass([['c', hh(-9, -1), hh(-10, 1), 5, 4.8]], R.hair, { dir: (x, y) => Math.atan2(y - H.y, x - H.x + 9) + 1.4, len: 7, wid: 1.1, grain: 0.3, amb: 0.16 });
  const up = [[-172, 17, 3.6], [-147, 19, 4.4], [-121, 21, 5], [-95, 22, 5.4], [-68, 21, 5], [-42, 19, 4.4]], o = hh(0, -5.6), D = R.brass; for (const [a, l, r] of p.dn > 1 ? up.slice(0, 5) : up) { const u = castAt(o, a + p.tip); a5Mass([['c', u(6), u(l - r), 0.9, 0.8]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(u(l), r, a); }
  a5Map(MDL_ROWS, MDL_FACE, H.x, H.y, 8, 7, p.tip); a5Mass([['c', hh(-9, -5), hh(-3, -6.6), 1.7, 1.8], ['c', hh(-3, -6.6), hh(6.4, -5.2), 1.8, 1.7]], R.black, { grain: 0, amb: 0.14 }); prPart(); prEll(hh(1, -6.4), 1.8, 1.8, D);
  { const b = castAt(hh(-6, -1.6), -160); a5Mass([['c', b(1), b(12), 0.9, 1.1]], R.wood, { grain: 0, soft: 0, amb: 0.3 }); a5Mass([['c', b(12), b(14), 1.3, 1]], R.steel, { grain: 0, soft: 0, amb: 0.3 }); prPart(); prNoRim(); prLine(b(15), b(22, 2), R.glass.t[4]); }
  { const c = hh(9.6, 0.4); a5Mass([['c', hh(5, -5.4), hh(9, -7), 0.9, 0.9], ['c', hh(9, -7), clbOff(c, 0, -5), 0.9, 0.9]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(c, 5, 0, true); if (p.dn > 1) { const d = hh(20.6, -3.4); a5Mass([['c', hh(9, -7), hh(18, -9.4), 0.8, 0.8], ['c', hh(18, -9.4), clbOff(d, 0, -4), 0.8, 0.8]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(d, 3.8, 0); } }
  // her hands
  if (!p.tb) { sleeve(G.sL, G.eL, G.hL, true); a5Palm(clbOff(G.hL, 0, 1), 0, R.skin, 0.96, -1); mdlBottle({ x: G.hL.x + 6, y: G.hL.y - 13 }, -7, 1.1); a5Mass([0, 1, 2, 3].map(i => ['c', clbOff(G.hL, 0.4 + i * 2.5, 0.4 - i * 0.2), clbOff(G.hL, 1.4 + i * 2.7, -4.6 + Math.abs(i - 1.4) * 0.8), 1.5, 1.2]), R.skin, { grain: 0, soft: 0, amb: 0.36 }); for (let i = 0; i < 3; i++) a5Ln([clbOff(G.hL, 1.9 + i * 2.5, 0), clbOff(G.hL, 2.6 + i * 2.6, -3)], R.skin.t[1], false); }
  a5Palm(G.hR, p.ta, R.skin, 0.9, p.pull ? 1 : -1); mdlTweez(G.hR, p.ta, 48, p.to); a5Grip(G.hR, p.ta, R.skin, 0.9, p.pull ? 1 : -1, 1); sleeve(G.sR, G.eR, G.hR, false); return G;
}
// Up With the Masts: one thread, and three ships that were lying folded flat under the floor
function mdlFleet(e) {
  const T = ['#ffffff', '#dcfff0', '#7cf4c4', '#28b48c', '#0c6458', '#06383c'].map(PK), S = [[33, 0.56, -6, 1, 0.9], [71, 0.82, 3, 1, 1], [124, 1.04, 8, 1, 1.15]];
  // light up out of the gaps they come through
  for (const [x, s, a] of S) for (let i = 0; i < 9; i++) { const g = -90 + a + (i - 4) * 11, l = (52 + 40 * hash2(i, x, 3)) * s * (1 - Math.abs(i - 4) * 0.13), w = 4.4 * s, q = castAt({ x: x + (i - 4) * 5.4 * s, y: 2 }, g); for (let k = 0; k < l; k += 0.7) for (let v = -w * (1 - k / l); v <= w * (1 - k / l); v += 0.6) { const z = q(k, v); a5Sm(z.x, z.y, T[clamp(Math.floor(1.6 + k / l * 3.6 + Math.abs(v) / w), 1, 5)]); } }
  for (const [x, s, a, up, sn] of S) mdlShip({ x, y: -8 * s }, s, a, up, { snap: sn }); const cut = Math.floor(3 - PR.oy); for (let y = cut; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; PR.col[i] = 0; PR.id[i] = 0; }
  // the floor broken open: boards on end, splinters, bottle-green light along the crack
  for (const [x, s] of S) { for (let i = 0; i < 7; i++) { const v = (i - 3) / 3, q = { x: x + v * 29 * s, y: 3 }, g = -90 + v * 58 + 14 * (hash2(i, x, 5) - 0.5), l = (3 + (Math.abs(v) > 0.6 ? 9 : 4) * hash2(i, x, 6)) * s, u = castAt(q, g); a5Mass([['p', [u(0, -2.6 * s), u(l, -2.2 * s), u(l + 2 * s, 0.6), u(l - 1.6, 2.2 * s), u(0, 2.6 * s)], 1.6, 0.6]], MDL.wood, { dir: g * D2R, len: 7, wid: 1, grain: 0.34, amb: 0.2, soft: 0 }); } for (let i = 0; i < 26; i++) { const a = hash2(i, x, 8), b = hash2(i, x, 9), X = x + (a - 0.5) * 84 * s, Y = -2 - b * b * 58 * s; for (let k = 0; k < 2 + 2 * a; k++) a5Sm(X + k * (a - 0.5) * 2, Y - k, i % 3 ? MDL.wood.t[3 + (i & 1)] : T[1]); } for (let k = -34 * s; k <= 34 * s; k++) { a5Sm(x + k, 4, T[Math.abs(k) < 22 * s ? 0 : 2], true); a5Sm(x + k, 5, T[Math.abs(k) < 15 * s ? 1 : 3], true); if (Math.abs(k) < 24 * s) a5Sm(x + k, 6, T[4]); } }
  // the thread, tight, from her tweezers to the top of every mast
  let a0 = e; for (const [x, s, a, up] of S) { const g = clbFrame({ x, y: -8 * s + (1 - up) * 84 * s }, a), b = g(0, -77 * s); prPart(); prNoRim(); prLine(a0, b, T[0]); for (const [d, l] of [[0, 5], [90, 5], [180, 5], [-90, 5]]) { const q = castAt(b, d); for (let k = 0; k < l; k++) a5Sm(q(k).x, q(k).y, T[k < 3 ? 0 : 2], true); } a0 = b; }
}
A5.modelmaker = { name: 'The Model Maker', move: 'Up With the Masts', poses: MDL_POSES, hit: 'masts', draw(p, st) { mdlPaint(p); a5Light(); sprKeep(st, true, null); return st; } };
