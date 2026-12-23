'use strict';
// THE TWO ADMIRALS, first look (area 5 act 2's boss, docs/plan/77-area-5-enemies.md section 4). The brush is tools/area5looks/kit.js. Names start with adm (both), adr, adb.
//   The Admiral of the Red: six foot three and thin as a mast, a long red coat, white breeches, an enormous hat worn sideways, and a telescope in five
//   sections of which the last is a blade.
//   The Admiral of the Blue: as wide as he's tall, a blue coat, medals down to his knees, an enormous hat worn front to back, and his ship's wheel.
//
// Pose words (pixels from the floor under them, x+ toward the party; angles in degrees, 0 at the party, -90 up):
//   hx hy  hips     cx cy cl  the middle of the chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted     tip  the head's nod
//   rx ry lx ly  the near and the far hand     er el  which way the elbows bend     sx  the near shoulder carried forward     wind  how far the cloth is blown back
//   Red: ta  which way the telescope points   ex  how far it is pulled out, 0 shut to 1     lh  the far hand open
//   Blue: wx wy wr  the wheel: its hub, and its turn     spin  1: it is a saw     tuck  his near fist is on his hip

const ADM = {
  red: a5R(['#18040a', '#380812', '#66101e', '#9c1a28', '#d43a38', '#ff8468', '#ffe0b8']), redF: a5R(['#10030a', '#26060e', '#460b18', '#6e1420', '#982830', '#c8564c']),
  blue: a5R(['#050820', '#0a143c', '#122466', '#1e3c98', '#3868cc', '#80aef6', '#e4f0ff']), blueF: a5R(['#040618', '#080e2c', '#0e1a4a', '#162c70', '#284c9c', '#4c78c8']),
  white: a5R(['#242c48', '#4c5a80', '#8494b8', '#c0cce0', '#f0f4fa', '#ffffff']), whiteF: a5R(['#1a2038', '#38445f', '#5c6a8c', '#8c9ab8', '#bcc8dc']), cream: a5R(['#4c3828', '#8c6c4c', '#c8a878', '#f0dcac', '#fffae0']),
  gold: a5R(['#341804', '#74420c', '#b87c1c', '#ecb83c', '#ffeca0', '#ffffff']), boot: a5R(['#05050b', '#0e0f19', '#1e2132', '#3a4160', '#7886b0', '#d8e4f8']), hat: a5R(['#06060e', '#10111c', '#1e2032', '#343950', '#5c6688', '#a4b0d0']),
  hair: a5R(['#34384c', '#686e88', '#a4acc4', '#dce2ee', '#ffffff']), skinR: a5R(['#2c120e', '#562a1e', '#844832', '#b06c4a', '#d89c70', '#fccc9c']), skinB: a5R(['#5a2420', '#9c5444', '#d48c70', '#f4b898', '#ffdcbc']),
  steel: a5R(['#0c1220', '#263650', '#4c6888', '#84a8c4', '#cce4f0', '#ffffff']), wood: a5R(['#1c0a06', '#3e180c', '#6a2e14', '#9c4c20', '#cc7c3c', '#f4bc78']), leather: a5R(['#10060a', '#2a1016', '#4c1e22', '#7c3a34', '#b46c50']),
  ribs: [['#4c0814', '#b01c2c', '#f05048', '#ffb498'], ['#102c6c', '#2c5cc4', '#74acf8', '#d8ecff'], ['#0c3c2c', '#1c7c54', '#58c088', '#c8f4d0'], ['#5c3008', '#c07c18', '#f8c848', '#fff4b8'], ['#4c5470', '#a0a8c0', '#e8ecf8', '#ffffff'], ['#3c1050', '#7c3098', '#bc74d4', '#f0ccff']].map(a5R),
};
const ADR_POSES = {
  idle: { hx: -1, hy: -45, cx: -1, cy: -64, cl: -4, ff: 9, ffu: 0, fb: -5, fbu: 0, tip: 0, rx: 18, ry: -56, lx: -15, ly: -50, er: 1, el: 1, sx: -7, ta: 75, ex: 0.42, lh: 0, wind: 0.5, thrust: 0, tm: 0 },
  extend: { hx: 12, hy: -29, cx: 23, cy: -45, cl: 25, ff: 40, ffu: 0, fb: -25, fbu: 1, tip: 6, rx: 59, ry: -56, lx: -15, ly: -66, er: 1, el: -1, sx: 1, ta: -3, ex: 1, lh: 1, wind: 1.6, thrust: 1, tm: 2 },
};
const ADB_POSES = {
  idle: { hx: 0, hy: -23, cx: -1, cy: -42, cl: -3, ff: 10, ffu: 0, fb: -11, fbu: 0, tip: 0, rx: -17, ry: -25, lx: 34, ly: -57, er: 1, el: 1, sx: -19, wx: 44, wy: -33, wr: 0, spin: 0, tuck: 1, wind: 0.3, tm: 0 },
  saw: { hx: 1, hy: -25, cx: 7, cy: -44, cl: 16, ff: 27, ffu: 7, fb: -15, fbu: 0, tip: 6, rx: 38.6, ry: -50, lx: 46, ly: -39, er: 1, el: -1, sx: -6, wx: 59, wy: -42, wr: 14, spin: 1, tuck: 0, wind: 1.3, tm: 2 },
};
const ADR_FACE = a5Pal({ h: '#34384c', H: '#686e88', J: '#a4acc4', N: '#eef2fa', a: '#3c1a14', s: '#74402c', S: '#b07050', T: '#e4a87c', k: '#0c0608', w: '#fcf4e8', i: '#e8a030', b: '#7c3428' });
const ADR_ROWS = [
  '..hHJJHhhhhhhh....',
  '.hHJNJHhasSSSSSs..',
  '.hJNJHhasSSSSSSSs.',
  'hHJNHhaasShhSSShh.',
  'hHJHhaasShSSSSSSh.',
  '.hHJhaasSSSSSSSSS.',
  '.hHhaaSSkkkkSSkkkT',
  '..hHaaSSSikkSSikST',
  '..hhaassSSSSSTSSS.',
  '...haassbbSSSTTSs.',
  '....aaassbSSSTTs..',
  '....aaassSSSSSSs..',
  '.....aaassSSSSs...',
  '......aaasssss....'];
const ADB_FACE = a5Pal({ h: '#4c5068', H: '#8a90a8', J: '#c4cad8', N: '#ffffff', a: '#742c24', s: '#b46450', S: '#e09c7c', T: '#ffcca4', k: '#100808', w: '#fff8ec', i: '#3c8cd8', b: '#d06048', B: '#e87858', q: '#ffb890' });
const ADB_ROWS = [
  '...hHJJhassSSSSSSSs....',
  '..hHJNJhasSSSSSSSSSs...',
  '..hJNJHasSSSSSSSSSSSs..',
  '.hHJNJHasHJJJSSSSJJJHs.',
  '.hJNJHhaSJNNNJSSJNNNJs.',
  '.hJNNJhaSSkkkkSSkkkSSs.',
  'hHJNNJHaSSSikkSTSikSSs.',
  'hHJNNNJHsbbSSSbBqSSbbs.',
  'hHJNNNNJHbbSSSBBqqSbs..',
  '.hHJNNNNNJSSSSbBBBSs...',
  '.hHJJNNNNNNJSSSbbSSJJh.',
  '..hHJJNNNNNNNJJNNNNNNJh',
  '..hhHJJNNNNNNNNNNNNNNNJ',
  '...hhHHJJNNNNNNJNNNNJJh',
  '....hhhHHJJNNJHhHJJHhh.',
  '......hhhHHHHh..hhhh...'];

// ---------------------------------------------------------------- what they both have
const admSleeve = (s, e, h, M, r, o = {}) => { a5Mass([['c', s, e, r, r * 0.86], ['c', e, clbMix(e, h, 0.74), r * 0.86, r * 0.74]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 9, wid: 1.6, grain: 0.14, at: s, seed: o.seed || 3, amb: o.amb ?? 0.13, folds: [{ p: [clbOff(clbMix(s, e, 0.8), -r, 0), clbOff(e, r * 0.8, 1)], w: 2.6, d: 0.26, sp: false }, { p: [clbOff(clbMix(e, h, 0.3), -r, -1), clbOff(clbMix(e, h, 0.4), r * 0.6, 1)], w: 2.4, d: 0.18, sp: false }] }); const g = Math.atan2(h.y - e.y, h.x - e.x) / D2R, u = castAt(clbMix(e, h, 0.68), g), w = r * 0.92; a5Mass([['c', u(0, -w), u(0, w), 2.7, 2.7]], M, { grain: 0.1, amb: 0.24 }); a5Mass([['c', u(3, -w), u(3, w), 1, 1]], ADM.gold, { grain: 0, amb: 0.26 }); a5Mass([['c', u(4.8, -w * 0.7), u(4.8, w * 0.7), 1.2, 1.2]], ADM.white, { grain: 0, amb: 0.3 }); prDot(u(-0.5, -w * 0.4), ADM.gold.t[4]); prDot(u(-0.5, w * 0.3), ADM.gold.t[3]); };
// a gold shoulder with its fringe, swinging
function admEpaulette(c, a, s, sw = 0) { const f = clbFrame(c, a), G = ADM.gold; for (let i = 0; i < 7; i++) { const x = (-6 + i * 2) * s, l = (6.4 - Math.abs(i - 3) * 0.5) * s; a5Mass([['c', f(x, 1), f(x * 1.12 - sw, l), 0.95, 0.8]], G, { grain: 0, soft: 0, amb: 0.1 + 0.16 * (i % 2) }); } a5Mass([['p', a5Sp([f(-7.4 * s, 1.6 * s), f(-5.4 * s, -2.4 * s), f(0, -3.6 * s), f(5.6 * s, -2.2 * s), f(7.4 * s, 1.8 * s), f(0, 3 * s)], 5), 3, 0.8]], G, { grain: 0.14, dir: 1.2, len: 3, wid: 1, amb: 0.22 }); a5Ln([f(-5 * s, 0.4), f(0, -1.6 * s), f(5 * s, 0.4)], G.t[1]); }
const admFoot = (a, R, far, s = 1) => { a5Mass([['c', [a.x - 2 * s, a.y + 0.4], [a.x + 1.4 * s, a.y - 0.2], 2.5 * s, 2.5 * s], ['c', [a.x, a.y + 0.6], [a.x + 8.4 * s, a.y + 1.5], 2.2 * s, 1.5 * s]], R, { grain: 0, amb: far ? 0.08 : 0.16, gain: 0.7 }); a5Mass([['c', [a.x - 3.2 * s, a.y + 2.6], [a.x - 1.4 * s, a.y + 2.6], 1.1, 1.1]], R, { grain: 0, amb: 0 }); };

// ---------------------------------------------------------------- the Red
function adrRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }, L = (hx, f, u) => a5Ik([p.hx + hx, p.hy], [f, -4 - u], 21.6, 21.4, -1); [G.kF, G.aF] = L(1.8, p.ff, p.ffu); [G.kB, G.aB] = L(-1.6, p.fb, p.fbu); G.sR = C(p.sx, -7.5); G.sL = C(7, -8.5); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 17.4, 17, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 17, 16.6, p.el); G.n = C(0.6, -12.5); G.hd = { x: G.n.x + 1.4 + p.tip * 0.1, y: G.n.y - 9.6 }; return G; }
// the telescope: five sections, each thinner than the last; the last is the blade. Returns where its point is
function adrScope(h, ang, ex) {
  const u = castAt(h, ang), L = ADM.leather, B = ADM.gold, S = ADM.steel, D = [21, lerp(3, 20, ex), lerp(2, 18, ex), lerp(2, 16, ex)], R = [3.7, 2.9, 2.3, 1.8]; let k = -7; const at = []; let e = k; D.forEach(d => { at.push(e); e += d; });
  const bl = lerp(9, 31, ex), P = [[0, -1.5], [bl * 0.2, -2.7], [bl * 0.55, -2.1], [bl, 0], [bl * 0.55, 2.1], [bl * 0.2, 2.7], [0, 1.5]].map(([a, b], i) => { const q = u(e + a, b); return [q.x, q.y, i === 3 ? 1 : 0]; }), n = u(0, -1), up = (n.x - h.x) * A5L.x + (n.y - h.y) * A5L.y > 0 ? -1 : 1, o0 = u(0);
  a5Mass([['p', a5Sp(P, 4), 2.4, 0.6]], S, { grain: 0, soft: 0, amb: 0.2, tone: (x, y) => { const q = ((x + 0.5 - o0.x) * (n.x - o0.x) + (y + 0.5 - o0.y) * (n.y - o0.y)) * -up; return q > 0.2 ? -0.16 : 0.26; } }); a5Ln([u(e + 1), u(e + bl - 3)], S.t[1], false);
  for (let i = 3; i >= 0; i--) { a5Mass([['c', u(at[i] + R[i] * 0.4), u(at[i] + D[i] - R[i] * 0.4), R[i], R[i] * 0.97]], i ? B : L, { grain: i ? 0.05 : 0.2, dir: ang * D2R + 1.2, len: 3, wid: 1.6, amb: 0.1, gain: 0.72 }); if (i) a5Ln([u(at[i] + 2, R[i] * 0.45 * up), u(at[i] + D[i] - 1, R[i] * 0.45 * up)], B.t[5], false); for (const [q, w] of i ? [[D[i] - 1.2, 0.35]] : [[1, 0.7], [D[i] - 1.6, 0.8]]) { a5Mass([['c', u(at[i] + q, -R[i] + 0.3 - w * 0.4), u(at[i] + q, R[i] - 0.3 + w * 0.4), 1, 1]], B, { grain: 0, amb: 0.2 }); } }
  return u(e + bl);
}
// the hat, worn sideways: it stands up like a fan, black, edged with gold, a red cockade and three plumes
function adrHat(p, G) {
  const f = clbFrame({ x: G.hd.x - 0.6, y: G.hd.y - 5 }, p.tip * 0.6 - 7), R = ADM.hat, W = p.wind;
  for (const [i, x, l, a] of [[0, -3, 25, 212], [1, -1, 22, 236], [2, 1, 17, 258]]) { const o = f(x, -14), P = [o]; for (let j = 1; j <= 5; j++) { const v = j / 5, g = (a + p.tip - 34 * v * v - 8 * W * v + 5 * Math.sin(p.tm + i)) * D2R; const q = P[P.length - 1]; P.push({ x: q.x + Math.cos(g) * l / 5, y: q.y + Math.sin(g) * l / 5 }); } a5Mass(a5Sp(P, 3, true).slice(0, -1).map((q, k, A) => ['c', q, A[Math.min(A.length - 1, k + 1)], 1.6 + 2.6 * Math.sin(Math.PI * clamp(k / A.length * 0.9 + 0.1, 0, 1)), 1.4 + 2.2 * Math.sin(Math.PI * clamp(k / A.length * 0.9 + 0.16, 0, 1))]), i === 1 ? ADM.red : ADM.white, { dir: (a + 60) * D2R, len: 5, wid: 1.1, grain: 0.36, amb: 0.14, seed: i + 2 }); }
  const P = [[-29, 1.5, 1], [-22, -8], [-13, -15.4], [-1, -18.6], [11, -15.4], [20, -7.4], [26, 2.4, 1], [15, 1.4], [0, -1], [-15, 0.6]].map(([x, y, c]) => { const q = f(x, y); return [q.x, q.y, c]; });
  a5Mass([['p', a5Sp(P, 6), 7, 0.75]], R, { dir: (x, y) => Math.atan2(y - f(0, 9).y, x - f(0, 9).x), len: 7, wid: 1.6, grain: 0.16, amb: 0.1, gain: 0.62, at: f(0, 0), folds: [{ p: [f(-23, -2), f(-10, -9), f(0, -11)], w: 4, d: 0.24, end: 0.3 }, { p: [f(20, -1), f(10, -7), f(3, -9)], w: 3, d: 0.2 }] });
  const edge = a5Sp([f(-28, 1), f(-21.4, -7.4), f(-12.6, -14.4), f(-1, -17.6), f(10.6, -14.4), f(19.4, -6.8), f(25, 1.8)], 8, true); for (let i = 1; i < edge.length; i++) prLine(edge[i - 1], edge[i], ADM.gold.t[i % 5 < 2 ? 4 : i % 5 < 4 ? 3 : 2], true); a5Ln([f(-26, 0.8), f(-14, -0.4), f(0, -1.8), f(14, 0.2), f(23, 1.6)], ADM.gold.t[2]);
  a5Mass([['c', f(1, -9.4), f(1, -9.4), 4.1, 4.1]], ADM.red, { grain: 0.24, dir: 0.8, len: 2, amb: 0.2 }); a5Mass([['c', f(1, -9.4), f(1, -9.4), 1.7, 1.7]], ADM.gold, { grain: 0, amb: 0.4 }); a5Mass([['c', f(1.4, -6), f(3.4, -0.6), 1, 1]], ADM.gold, { grain: 0, amb: 0.3 });
  for (const x of [-28.4, 25]) { const q = f(x, 2.4); for (const d of [-1.3, 0, 1.3]) a5Mass([['c', q, [q.x + d - W, q.y + 5], 0.8, 0.7]], ADM.gold, { grain: 0, soft: 0, amb: 0.2 + 0.1 * d }); a5Mass([['c', q, q, 1.6, 1.6]], ADM.gold, { grain: 0, amb: 0.4 }); }
}
function adrPaint(p, begin = true) {
  const G = adrRig(p), R = ADM, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [q.x, q.y, c]; if (begin) prBegin(-84, -140, p.thrust ? 208 : 84, 22); const sw = Math.sin(p.tm) * 1.4;
  if (p.thrust) adrClicks(p, G);
  // the plait down her back
  { const w = p.thrust ? 0.85 : W, o = { x: G.hd.x - 7, y: G.hd.y + 5 }, P = [o, [o.x - 5 - 3 * w, o.y + 6 - 2 * w], [o.x - 7 - 9 * w, o.y + 15 - 5 * w], [o.x - 6 - 15 * w, o.y + 25 - 9 * w], [o.x - 7 - 21 * w, o.y + 34 - 11 * w]], S = clbAlong(a5Sp(P, 6, true), 3.6); S.forEach((q, i) => { const r = 2.7 - 0.12 * i; a5Mass([['c', [q.x - 0.8, q.y - 0.7], [q.x + 0.9, q.y + 0.9], r, r * 0.8]], R.hair, { grain: 0.2, dir: i % 2 ? 0.6 : 2.4, len: 3, wid: 1, amb: 0.14 }); }); const e = S[S.length - 1], g = S[S.length - 3]; a5Mass([['c', g, clbOff(g, 0.5, 0.5), 2.2, 2.2]], R.redF, { grain: 0, amb: 0.4 }); a5Mass([['c', e, clbOff(e, -2 - 2 * W, 3), 1.8, 0.6]], R.hair, { grain: 0.2, dir: 1.8 }); }
  // the far tail of the coat: its lining is cream and gold
  const tail = (dx, k, M, o) => { const a = h(-6 + dx, -5), e1 = h(-15 - 25 * W * k + dx, 37 - 17 * W * k + sw), e2 = h(-3 - 20 * W * k + dx, 40 - 14 * W * k); return a5Mass([['p', a5Sp([pt(a), pt(h(-9 + dx - 6 * W * k, 12)), pt(e1, 1), pt(clbOff(clbMix(e1, e2, 0.5), 0, 1.4)), pt(e2, 1), pt(h(1 + dx - 9 * W * k, 18 - 2 * W)), pt(h(6 + dx, -4))], 6), 6, 0.75]], M, Object.assign({ dir: Math.atan2(38 - 16 * W * k, -10 - 22 * W * k), len: 15, wid: 1.9, grain: 0.17, at: G.H, folds: [{ p: [h(-3 + dx, 1), h(-6 + dx - 7 * W * k, 16), clbMix(e1, e2, 0.4)], w: 4, d: 0.32, end: 0.2 }, { p: [h(2 + dx, 2), h(0 + dx - 8 * W * k, 15), clbMix(e1, e2, 0.8)], w: 3.4, d: 0.26, end: 0.3 }] }, o)), [a, e1, e2]; };
  tail(7, 0.72, R.redF, { amb: 0.06, seed: 6 });
  if (!p.lh) admSleeve(G.sL, G.eL, G.hL, R.redF, 4.4, { amb: 0.08 });
  // her legs: white breeches, black boots over the knee with a turned top
  for (const [hx, k, a, far] of [[1.8, G.kF, G.aF, 1], [-1.6, G.kB, G.aB, 0]]) { const t = castAt(k, Math.atan2(a.y - k.y, a.x - k.x) / D2R), th = Math.atan2(k.y - G.H.y, k.x - G.H.x - hx) / D2R, q = castAt(k, th); admFoot(a, R.boot, far, 0.95); a5Limb(h(hx, -1), clbMix(h(hx, -1), k, 0.55), k, 5.2, 4.6, 3.8, far ? R.whiteF : R.white, { amb: far ? 0.2 : 0.26, seed: 4, folds: [{ p: [clbOff(h(hx, 2), 3, 0), clbOff(clbMix(h(hx, 0), k, 0.6), 1, 0)], w: 3, d: 0.16 }] }); a5Limb(t(4), t(11), a, 4.0, 3.9, 2.7, R.boot, { amb: far ? 0.04 : 0.12, gain: 0.72, grain: 0.1, seed: 3, folds: [{ p: [clbOff(t(16), -3, -1), clbOff(t(17), 3, 1)], w: 2.4, d: 0.24, sp: false }] }); a5Mass([['c', t(3.4, -4), t(3.4, 4), 2.1, 2.3]], R.boot, { grain: 0, amb: far ? 0.1 : 0.22 }); a5Ln([t(2, -4), t(2, 4)], R.gold.t[far ? 2 : 3], false); }
  if (p.lh) { admSleeve(G.sL, G.eL, G.hL, R.redF, 4.4, { amb: 0.1 }); a5Hand(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R - 10, R.white, 0.82); }
  // waistcoat and neckcloth, then the coat over them, cut away from her waist to its tails
  a5Mass([['p', a5Sp([C(-2, -12), C(7, -11), C(9.4, -2), h(8, -2), h(8.6, 4, 1), h(3, 5), h(-3, 3)], 6), 6, 0.7]], R.cream, { dir: 1.5, len: 7, wid: 2, grain: 0.14, amb: 0.14, folds: [{ p: [C(5.4, -8), C(6.4, 2), h(5, 4)], w: 2.4, d: 0.2, end: 0.2 }] }); for (const y of [-3, 2, 7, 12]) prDot(C(6.6, y), R.gold.t[3]);
  const [ta, e1, e2] = tail(0, 1, R.red, { amb: 0.13, seed: 2 }); a5Ln([h(5, -2), h(1 - 9 * W, 18 - 2 * W), clbOff(e2, -0.6, -1.4), clbOff(e1, 1, -1)], R.gold.t[3]);
  a5Mass([['p', a5Sp([C(-6, -12.5), C(-11, -9), C(-11.4, -1), C(-8.6, 9), h(-8, -3), pt(h(-7, 2)), pt(h(6.4, -2), 1), C(4.4, 6), C(6, -1), C(4.6, -7), pt(C(2, -12.6), 1)], 6), 6, 0.86]], R.red, { dir: 1.55, len: 10, wid: 1.8, grain: 0.15, amb: 0.13, at: p, seed: 5, folds: [{ p: [C(-10, 4), C(-4, 8), C(3, 8)], w: 3.4, d: 0.24 }, { p: [C(-9, 10), C(-3, 11), h(5, -3)], w: 2.6, d: 0.2 }] });
  { const e = [C(2.4, -12), C(5, -7), C(6, -1), C(4.6, 6), h(6, -2.4)]; a5Mass([['p', a5Sp([C(-1.6, -12.4), C(2.6, -12), C(5.8, -5.4), pt(C(3.4, 0.6), 1), C(-0.4, -5)], 5), 2, 0.6]], R.red, { grain: 0.1, amb: 0.26 }); a5Ln(e, R.gold.t[4]); a5Ln(e.map(q => clbOff(q, -1, 0)), R.gold.t[2]); for (const y of [2, 6, 10]) { prPart(); prEll(C(1.6, y), 1.15, 1.15, R.gold); } }
  { const a = h(-8, -4), b = h(7, -3); a5Mass([['c', a, b, 1.9, 1.8]], R.gold, { grain: 0.3, dir: 1, len: 2, wid: 1, amb: 0.16 }); }
  // the neckcloth, her face, the hat
  a5Mass([['p', a5Sp([clbOff(G.n, -5, 2), clbOff(G.n, -4.4, -4), clbOff(G.n, 4.6, -4), clbOff(G.n, 6, 1), clbOff(G.n, 7.4, 8), clbOff(G.n, 3.6, 10.6), clbOff(G.n, 0.6, 4)], 5), 3, 0.7]], R.white, { grain: 0.16, dir: 1.2, len: 3, amb: 0.26, folds: [{ p: [clbOff(G.n, -4, 0), clbOff(G.n, 5, -0.6)], w: 2, d: 0.24, sp: false }, { p: [clbOff(G.n, 4, 1), clbOff(G.n, 5, 8)], w: 2, d: 0.26, sp: false }] }); a5Mass([['p', a5Sp([clbOff(G.n, -6.6, 4), clbOff(G.n, -6.8, -4.6), clbOff(G.n, -2.6, -2.6), clbOff(G.n, 0.6, 3)], 4), 2.4, 0.7]], R.red, { grain: 0.1, amb: 0.18 }); a5Ln([clbOff(G.n, -6.4, -4), clbOff(G.n, -2.6, -2), clbOff(G.n, 0.2, 2.4)], R.gold.t[3], false);
  a5Map(ADR_ROWS, ADR_FACE, G.hd.x, G.hd.y, 9, 7, p.tip); prDot({ x: G.hd.x - 5, y: G.hd.y + 4 }, R.gold.t[4]); adrHat(p, G);
  // the arm with the telescope
  a5Palm(G.hR, p.ta, R.white, 0.92, p.thrust ? 1 : -1); const T = adrScope(G.hR, p.ta, p.ex); a5Grip(G.hR, p.ta, R.white, 0.92, p.thrust ? 1 : -1, 1); admSleeve(G.sR, G.eR, G.hR, R.red, 4.9, { seed: 8 }); admEpaulette(C(p.sx - 1, -11), p.cl + (p.thrust ? 14 : -4), 0.86, W); return G;
}
// Extend: click, click, click. Three bows of air, each further out and wider, and the point at the end of the last
function adrClicks(p, G) {
  const u = castAt(G.hR, p.ta), T = ['#ffffff', '#ffe4c4', '#ff9470', '#dc3838', '#7c1424']; [[52, 17, 6.5], [82, 25, 8], [110, 34, 9.5]].forEach(([k, r, w], i) => { const c = u(k - r * 0.7); a5Arc(c, r, w, p.ta - 72, p.ta + 4, T, { full: 0.94, seed: i + 3, sq: 0.98 }); a5Arc(c, r, w, p.ta + 72, p.ta - 4, T, { full: 0.94, seed: i + 5, sq: 0.98 }); });
  for (const [o, a, b, c] of [[-7, 14, 58, 2], [6, 20, 74, 3], [-10, 40, 92, 3], [9, 60, 104, 2], [-4, 88, 118, 1]]) for (let k = a; k < b; k++) { const q = u(k, o); a5Sm(q.x, q.y, PK(T[c])); }
  const e = u(-7 + 21 + 20 + 18 + 16 + 31 + 2); for (const [a, l] of [[0, 20], [90, 13], [-90, 13], [45, 6], [-45, 6], [135, 6], [-135, 6]]) { const q = castAt(e, a + p.ta); for (let k = 0; k < l; k++) for (let s = -1.6 * (1 - k / l); s <= 1.6 * (1 - k / l); s += 0.6) { const z = q(k, s); a5Sm(z.x, z.y, PK(T[k < l * 0.5 ? 0 : k < l * 0.8 ? 1 : 2])); } }
}
A5.admiralred = { name: 'The Admiral of the Red', move: 'Extend', poses: ADR_POSES, hit: 'extend', draw(p, st) { adrPaint(p); a5Light(); sprKeep(st, true, null); return st; } };

// ---------------------------------------------------------------- the Blue
function adbRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }, L = (hx, f, u) => a5Ik([p.hx + hx, p.hy + 3], [f, -3.6 - u], 11, 11, -1); [G.kF, G.aF] = L(7, p.ff, p.ffu); [G.kB, G.aB] = L(-7, p.fb, p.fbu); G.sR = C(p.sx, -10); G.sL = C(19, -9); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 17, 17, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 16, 16, p.el); G.hd = C(4.5, -26); G.hd.x += p.tip * 0.2; return G; }
// the wheel off his ship: eight spokes that go out past the rim into handles, a brass hub and a brass band let into the wood
function adbWheel(c, r, turn, o = {}) {
  const R = ADM, ring = (a, b, M, q) => { const P = []; for (let i = 0; i <= 48; i++) { const g = i / 48 * TAU; P.push([c.x + Math.cos(g) * a, c.y + Math.sin(g) * a]); } for (let i = 48; i >= 0; i--) { const g = i / 48 * TAU; P.push([c.x + Math.cos(g) * b, c.y + Math.sin(g) * b]); } a5Mass([['p', P, (a - b) / 2, 0.95]], M, q); };
  for (let i = 0; i < 8; i++) { const u = castAt(c, turn + i * 45); a5Mass([['c', u(4), u(r * 0.42), 2.1, 1.5], ['c', u(r * 0.42), u(r * 0.55), 1.5, 2.5], ['c', u(r * 0.55), u(r - 2), 2.5, 1.5]], R.wood, { grain: 0.12, dir: (turn + i * 45) * D2R, amb: 0.14 }); a5Mass([['c', u(r + 2), u(r + 5), 1.4, 1.5], ['c', u(r + 5), u(r + 10.4), 2.5, 2.1]], R.wood, { grain: 0.1, dir: (turn + i * 45) * D2R, amb: 0.2 }); const e = u(r + 11.6); prPart(); prEll(e, 1.4, 1.4, R.gold); }
  ring(r + 2.4, r - 5, R.wood, { grain: 0.24, len: 9, wid: 1.2, dir: (x, y) => Math.atan2(y - c.y, x - c.x) + Math.PI / 2, amb: 0.14, seed: 7 }); const M = R.gold.t; for (let i = 0; i < 150; i++) { const g = i / 150 * TAU, x = c.x + Math.cos(g) * (r - 1.3), y = c.y + Math.sin(g) * (r - 1.3); a5Dot(x, y, M[Math.cos(g) * A5L.x + Math.sin(g) * A5L.y > 0.2 ? 4 : hash2(i >> 2, 1, 2) > 0.5 ? 3 : 2]); } for (let i = 0; i < 8; i++) { const u = castAt(c, turn + i * 45 + 22.5); a5Ln([u(r - 5), u(r + 2.4)], R.wood.t[0], false); prDot(u(r - 1.3, 2.4), R.wood.t[1]); }
  a5Mass([['c', c, c, 6.6, 6.6]], R.wood, { grain: 0.1, amb: 0.2 }); a5Mass([['c', c, c, 4.6, 4.6]], R.gold, { grain: 0.1, dir: 1, amb: 0.18 }); prPart(); prEll(c, 1.7, 1.7, R.leather);
}
function adbHat(p, G) {
  const f = clbFrame({ x: G.hd.x - 0.5, y: G.hd.y - 6.4 }, p.tip * 0.6 + 7), R = ADM.hat, pt = (x, y, c) => { const q = f(x, y); return [q.x, q.y, c]; };
  a5Mass([['p', a5Sp([pt(-15, -1), pt(-17, -9), pt(-9, -15), pt(3, -15.6), pt(12, -11), pt(15, -2)], 6), 8, 0.8]], R, { dir: 0.2, len: 9, wid: 1.6, grain: 0.14, amb: 0.02 });
  a5Mass([['p', a5Sp([pt(-37, -9, 1), pt(-27, -11), pt(-14, -13.6), pt(0, -11.4), pt(13, -8.4), pt(25, -3.6), pt(36, 2.6, 1), pt(24, 2.6), pt(12, 1.4), pt(-2, 1.6), pt(-16, 1.4), pt(-28, -2.6)], 6), 6, 0.8]], R, { dir: 0.16, len: 12, wid: 1.6, grain: 0.16, amb: 0.12, gain: 0.62, at: f(0, 0), folds: [{ p: [f(-30, -7), f(-12, -5), f(6, -3.4), f(26, 0)], w: 3, d: 0.18, end: 0 }] });
  const E = a5Sp([f(-36, -8.4), f(-27, -10.2), f(-14, -12.7), f(0, -10.6), f(13, -7.6), f(25, -2.8), f(34.6, 2.2)], 8, true); for (let i = 1; i < E.length; i++) prLine(E[i - 1], E[i], ADM.gold.t[i % 5 < 2 ? 4 : i % 5 < 4 ? 3 : 2], true); a5Ln([f(-34, -6.6), f(-27, -3.4), f(-15, 0.6), f(0, 0.8), f(14, 0.6), f(32, 2)], ADM.gold.t[2]);
  a5Mass([['c', f(-3, -5.4), f(-3, -5.4), 4.2, 4.2]], ADM.blue, { grain: 0.24, dir: 0.8, len: 2, amb: 0.24 }); a5Mass([['c', f(-3, -5.4), f(-3, -5.4), 1.8, 1.8]], ADM.gold, { grain: 0, amb: 0.4 });
  for (const [x, y] of [[-36.6, -8.4], [35.4, 3]]) { const q = f(x, y); for (const d of [-1.6, 0, 1.6]) a5Mass([['c', q, [q.x + d - p.wind * 1.5, q.y + 7], 0.95, 0.8]], ADM.gold, { grain: 0, soft: 0, amb: 0.2 + 0.08 * d }); a5Mass([['c', q, q, 2, 2]], ADM.gold, { grain: 0, amb: 0.4 }); }
}
function adbPaint(p, begin = true) {
  const G = adbRig(p), R = ADM, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [q.x, q.y, c]; if (begin) prBegin(-62, -128, p.spin ? 134 : 108, 22);
  // the far skirt, the far arm, his legs: white stockings, buckled shoes
  a5Mass([['p', a5Sp([pt(h(-24, -8)), pt(h(-28 - 7 * W, 10 - 2 * W), 1), pt(h(-8, 13)), pt(h(18, 12)), pt(h(25, 7), 1), pt(h(24, -8))], 6), 6, 0.6]], R.blueF, { dir: 1.6, len: 9, grain: 0.18, amb: 0.02 }); if (!p.spin) admSleeve(G.sL, G.eL, G.hL, R.blueF, 6.2, { amb: 0.08 });
  for (const [hx, k, a, far] of [[7, G.kF, G.aF, 1], [-7, G.kB, G.aB, 0]]) { admFoot(a, R.boot, far, 1.12); a5Limb(h(hx, 3), k, a, 7, 5.4, 3.2, far ? R.whiteF : R.white, { amb: far ? 0.14 : 0.2, folds: [{ p: [clbOff(k, -4, 3), clbOff(k, 4, 4)], w: 2, d: 0.2, sp: false }] }); a5Mass([['c', clbOff(k, -4.6, 1), clbOff(k, 4.6, 1.6), 1.2, 1.2]], R.gold, { grain: 0, amb: far ? 0.1 : 0.24 }); const b = { x: a.x + 3.4, y: a.y - 1.4 }; prPart(); prEll(b, 2, 1.7, R.gold); prDot(b, R.boot.t[1]); }
  if (p.spin) admSleeve(G.sL, G.eL, G.hL, R.blueF, 6.2, { amb: 0.08 });
  // the front of him: breeches, a belt, and a waistcoat doing its best
  a5Mass([['c', h(4, 2), h(18, 2), 8, 8]], R.whiteF, { grain: 0.1, dir: 1.5, amb: 0.2, folds: [{ p: [h(11, 3), h(12, 11)], w: 3, d: 0.3 }] });
  a5Mass([['p', a5Sp([C(-6, -17), C(12, -16), C(23, -6), C(27.4, 7), h(25, -1), h(17, 3), h(2, 3), h(-6, 0)], 7), 15, 0.95]], R.cream, { dir: 1.5, len: 9, wid: 2.4, grain: 0.12, amb: 0.12, gain: 0.62, at: G.H, folds: [{ p: [C(20, 3), C(12, 6), C(4, 4)], w: 3.6, d: 0.2 }, { p: [C(21, 12), C(13, 13), C(5, 10)], w: 3.6, d: 0.22 }, { p: [C(16, -9), C(20, 6), h(17, 7)], w: 2, d: 0.2, end: 0 }] }); for (const y of [-6, 0, 6, 12, 18]) { const q = C(17 + 3.4 * Math.sin((y + 8) / 28 * Math.PI), y); prPart(); prEll(clbOff(q, 1.6, 0), 1.5, 1.5, R.gold); }
  { const b = a5Sp([h(-4, 1), h(9, 3.6), h(18, 2.4), h(25.4, -2)], 4, true); a5Mass(b.slice(0, -1).map((q, i) => ['c', q, b[i + 1], 2.3, 2.3]), R.boot, { grain: 0.1, amb: 0.14 }); const q = h(15.6, 2.8); a5Mass([['c', clbOff(q, -2, 0), clbOff(q, 2, -0.4), 2.7, 2.7]], R.gold, { grain: 0, amb: 0.2 }); prDot(q, R.boot.t[1]); prDot(clbOff(q, 1, 0), R.boot.t[1]); prDot(clbOff(q, -1, 0), R.boot.t[1]); }
  a5Mass([['p', a5Sp([pt(C(15, -16), 1), C(24, -10), C(29, 2), C(29.6, 12), pt(h(27, 10), 1), pt(h(23, 9)), C(25.4, 8), C(21, -5)], 6), 4, 0.8]], R.blueF, { dir: 1.5, len: 8, grain: 0.16, amb: 0.14 }); a5Ln([C(15.4, -14.4), C(21, -5), C(25, 7), h(23, 8)], R.gold.t[3]);
  // the coat
  a5Mass([['p', a5Sp([C(-8, -19), C(-20, -14), C(-27, -3), C(-29.4, 8), pt(h(-29 - 4 * W, 2)), pt(h(-31 - 9 * W, 13 - 4 * W), 1), pt(h(-15 - 3 * W, 14.6)), pt(h(-1, 13), 1), pt(h(4, 3)), C(9, 8), C(10, -2), C(8, -11), pt(C(4, -18), 1)], 7), 17, 0.86]], R.blue, { dir: (x, y) => 1.55 + (x - p.cx) * 0.014, len: 12, wid: 2.2, grain: 0.15, amb: 0.12, gain: 0.62, at: G.H, seed: 4, folds: [{ p: [C(8, 6), C(-4, 9), C(-17, 6)], w: 4.4, d: 0.3 }, { p: [C(6, 13), C(-6, 16), C(-18, 14)], w: 4, d: 0.26 }, { p: [h(-12, 0), h(-15 - 2 * W, 7), h(-18 - 5 * W, 13)], w: 4, d: 0.34, end: 0.1 }, { p: [h(-22, -2), h(-25 - 4 * W, 8 - W)], w: 4, d: 0.28 }, { p: [h(-4, 2), h(-6, 12)], w: 3.4, d: 0.28, end: 0.2 }] });
  { const e = [C(4.6, -17), C(8.6, -10), C(10.4, -1), C(9.4, 8), h(4.6, 3), h(-0.6, 12)]; a5Ln(e, R.gold.t[4]); a5Ln(e.map(q => clbOff(q, -1, 0.3)), R.gold.t[2]); a5Ln([h(-30 - 8 * W, 12 - 4 * W), h(-15 - 3 * W, 13.4), h(-2, 12)], R.gold.t[3]); }
  // medals, from his collar-bone to his knees
  { let n = 0; for (const [x, y0, k] of [[4.6, -9, 6], [-0.6, -8, 7], [-5.8, -6, 6]]) for (let i = 0; i < k; i++) { const y = y0 + i * 6.1 + (n % 2), sway = p.spin ? -(i * 0.55) * W * 1.6 : 0, q = y < 16 ? C(x + 3.2 * Math.sin((y + 9) / 30 * Math.PI) * 0.8, y) : (() => { const z = C(x, 16); return { x: z.x, y: z.y + (y - 16) * 0.96 }; })(); q.x += sway; q.y -= p.spin ? i * 0.3 : 0; const T = R.ribs[(n * 5 + i * 2) % 6]; prPart(); for (let v = 0; v < 3; v++) for (let w = -1; w <= 1; w++) prDot({ x: q.x + w, y: q.y + v }, T.t[w === 0 ? 3 : w > 0 ? 2 : 1]); const d = { x: q.x + 0.2 + sway * 0.15, y: q.y + 4.4 }; a5Mass([['c', d, d, 1.95, 1.95]], n % 3 === 1 ? R.white : R.gold, { grain: 0, soft: 0, amb: 0.22 }); prDot({ x: d.x, y: d.y }, n % 3 === 1 ? R.white.t[2] : R.gold.t[n % 2 ? 1 : 2]); n++; } }
  // his collar, his face, the hat
  const N = C(4, -18); a5Mass([['p', a5Sp([clbOff(N, -11, 4), clbOff(N, -11, -7), clbOff(N, 0, -6), clbOff(N, 10, -7), clbOff(N, 11, 2), clbOff(N, 1, 6)], 5), 4, 0.8]], R.white, { grain: 0.14, dir: 1.2, amb: 0.2 }); a5Mass([['p', a5Sp([pt(clbOff(N, -13, 5), 0), pt(clbOff(N, -13.4, -7), 1), clbOff(N, -7, -2), pt(clbOff(N, 1, 5), 1), clbOff(N, -5, 7)], 5), 3, 0.8]], R.blue, { grain: 0.1, amb: 0.24 }); a5Ln([clbOff(N, -12.6, -6), clbOff(N, -6.8, -1.2), clbOff(N, 0.6, 4.8)], R.gold.t[4], false);
  a5Map(ADB_ROWS, ADB_FACE, G.hd.x, G.hd.y, 12, 8, p.tip); adbHat(p, G);
  if (p.spin) adbSaw(p, G); a5Palm(G.hL, p.spin ? 60 : 90, R.white, 1, p.spin ? 1 : -1); adbWheel({ x: p.wx, y: p.wy }, 21.5, p.wr); if (!p.spin) a5Grip(G.hL, 90 + 22, R.white, 1, -1, 1);
  // his near arm
  if (p.tuck) { admSleeve(G.sR, G.eR, G.hR, R.blue, 6.6, { seed: 8, amb: 0.17 }); const h0 = G.hR; a5Mass([['c', clbOff(h0, 0, -1), clbOff(h0, 2.6, 0.6), 3.3, 3]], R.white, { grain: 0, amb: 0.2 }); for (let i = 0; i < 4; i++) a5Mass([['c', clbOff(h0, 1.2, -3 + i * 1.8), clbOff(h0, 4.6, -2.4 + i * 1.8), 1.1, 1]], R.white, { grain: 0, soft: 0, amb: 0.3 }); }
  else { admSleeve(G.sR, G.eR, G.hR, R.blue, 7, { seed: 8 }); const q = castAt(G.hR, Math.atan2(G.hR.y - G.eR.y, G.hR.x - G.eR.x) / D2R)(3.4); a5Palm(q, 112, R.white, 1.1, -1); a5Grip(q, 112, R.white, 1.14, -1, 1); }
  admEpaulette(C(p.sx - 1, -14.6), p.cl - 16 + (p.spin ? 12 : 0), 1.12, W); return G;
}
// Repel Boarders: the wheel goes round so fast that its handles are teeth
function adbSaw(p, G) {
  const c = { x: p.wx, y: p.wy }, T = ['#ffffff', '#d4ecff', '#80b8ff', '#3c70d8', '#1a3484']; for (let i = 0; i < 8; i++) a5Arc(c, 32, 12, p.wr + i * 45 - 52, p.wr + i * 45 + 6, T, { full: 0.9, seed: i + 2, grow: 15 }); for (const [r, w, a] of [[27, 3, 20], [28, 3, 150], [27, 3, 265]]) a5Arc(c, r, w, a, a + 80, T, { full: 0.9, seed: r + a, over: false });
  const F = ['#fff8d0', '#ffd060', '#f88828', '#a83c10'].map(PK), o = { x: c.x + 3, y: -1 }; for (let i = 0; i < 46; i++) { const a = hash2(i, 1, 3), b = hash2(i, 2, 3), g = (-168 + 60 * a) * D2R, d = 6 + 40 * b, x = o.x + Math.cos(g) * d, y = o.y + Math.sin(g) * d + d * d * 0.006; for (let k = 0; k < 3 + 3 * a; k++) a5Sm(x - Math.cos(g) * k, y - Math.sin(g) * k, F[clamp(Math.floor(b * 2.4 + k * 0.5), 0, 3)], y > -6); }
}
A5.admiralblue = { name: 'The Admiral of the Blue', move: 'Repel Boarders', poses: ADB_POSES, hit: 'saw', draw(p, st) { adbPaint(p); a5Light(); sprKeep(st, true, null); return st; } };
