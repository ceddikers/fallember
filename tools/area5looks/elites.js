'use strict';
// AREA 5's NINE ELITES, first looks (docs/plan/77-area-5-enemies.md): what they share. A body with bones, sleeves, boots, and faces in rows of letters. Names start with a5e.
//   a5eRig(p, L)   p: hx hy hips, cx cy cl chest and its lean, ff ffu fb fbu feet, tip nod, rx ry near hand, lx ly far hand, er el elbows
//                  L: sw half the shoulders, sy how high they are in the chest, ua fa upper arm and forearm, th ca thigh and calf, hw half the hips, nk how long a neck
const a5eRig = (p, L = {}) => {
  const o = Object.assign({ sw: 9, sy: -9, ua: 15, fa: 14.6, th: 18, ca: 18, hw: 3, nk: -13, hd: -8 }, L), C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, o, H: { x: p.hx, y: p.hy } };
  [G.kF, G.aF] = a5Ik([p.hx + o.hw, p.hy], [p.ff, -4 - (p.ffu || 0)], o.th, o.ca, -1); [G.kB, G.aB] = a5Ik([p.hx - o.hw, p.hy], [p.fb, -4 - (p.fbu || 0)], o.th, o.ca, -1);
  G.sR = C(-o.sw, o.sy); G.sL = C(o.sw, o.sy - 0.4); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], o.ua, o.fa, p.er || 1); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], o.ua, o.fa, p.el || 1);
  G.n = C(0.6, o.nk); G.hd = { x: G.n.x + 2 + (p.tip || 0) * 0.08, y: G.n.y + o.hd }; G.h = (x, y) => ({ x: p.hx + x, y: p.hy + y }); G.hh = (x, y) => ({ x: G.hd.x + x, y: G.hd.y + y }); return G;
};
const a5ePt = (q, c) => { q = a5P(q); return [q.x, q.y, c]; };
// an arm in cloth, wrinkled at the elbow, with a cuff: how far down the forearm it comes is k
function a5eSleeve(s, e, h, r, R, o = {}) {
  const w = clbMix(e, h, o.k ?? 0.78), r1 = r * (o.r1 ?? 0.9), r2 = r * (o.r2 ?? 0.78); a5Mass([['c', s, e, r, r1], ['c', e, w, r1, r2]], R, Object.assign({ dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.16, amb: 0.16, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.8), -r, 0), clbOff(e, r * 0.7, 1)], w: 2.8, d: 0.26, sp: false }, { p: [clbOff(clbMix(e, w, 0.4), -r, -1), clbOff(clbMix(e, w, 0.55), r * 0.5, 1)], w: 2.4, d: 0.2, sp: false }] }, o.m || {})); if (o.f) o.f();
  if (o.cuff) { const u = castAt(w, Math.atan2(h.y - e.y, h.x - e.x) / D2R); a5Mass([['c', u(0, -r2 * 0.94), u(0, r2 * 0.94), o.cw || 1.7, o.cw || 1.7]], o.cuff, { grain: 0.1, amb: 0.26 }); }
}
// a bare arm with a smith's forearm
const a5eArm = (s, e, h, r, R, o = {}) => a5Mass([['c', s, clbMix(s, e, 0.45), r, r * 1.06], ['c', clbMix(s, e, 0.45), e, r * 1.06, r * 0.72], ['c', e, clbMix(e, h, 0.38), r * 0.8, r * 0.98], ['c', clbMix(e, h, 0.38), h, r * 0.98, r * 0.5]], R, Object.assign({ dir: Math.atan2(h.y - s.y, h.x - s.x), len: 6, wid: 1.4, grain: 0.1, amb: 0.14, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.6), -r * 0.6, 1), clbOff(clbMix(s, e, 0.95), 0, 1)], w: 2.4, d: 0.2 }] }, o));
// a boot: a = the ankle, t = how far its toe points down
function a5eBoot(a, R, o = {}) { a = a5P(a); const s = o.s || 1, f = clbFrame({ x: a.x, y: a.y }, o.t || 0), H = o.h ?? 9; a5Mass([['c', f(-0.6 * s, -H * s), f(-0.4 * s, 0), 3.6 * s, 3.1 * s], ['c', f(-1.8 * s, 0.8 * s), f(5.6 * s, 1.2 * s), 2.9 * s, 2.5 * s]], R, Object.assign({ dir: 1.4, len: 5, wid: 1.2, grain: 0.18, amb: 0.14, folds: [{ p: [f(-3 * s, -2.4 * s), f(2.6 * s, -1.6 * s)], w: 2, d: 0.3, sp: false }] }, o.m || {})); if (o.top) a5Mass([['c', f(-3.4 * s, -H * s - 1), f(3 * s, -H * s - 1), 1.5 * s, 1.5 * s]], o.top, { grain: 0.1, amb: 0.24 }); a5Mass([['c', f(-3.6 * s, 3.5 * s), f(7 * s, 3.6 * s), 0.9, 0.9]], o.sole || R, { grain: 0, soft: 0, amb: -0.06 }); }
const a5eTrouser = (h, k, a, r, R, o = {}) => a5Mass([['c', h, k, r, r * 0.84], ['c', k, clbMix(k, a, o.k ?? 0.8), r * 0.84, r * (o.r2 ?? 0.8)]], R, Object.assign({ dir: 1.5, len: 9, wid: 1.7, grain: 0.2, amb: 0.12, at: h, folds: [{ p: [clbOff(clbMix(h, k, 0.7), -r, 0), clbOff(k, r * 0.7, 1)], w: 2.6, d: 0.24, sp: false }, { p: [clbOff(clbMix(k, a, 0.5), r, 0), clbOff(clbMix(k, a, 0.7), -r * 0.6, 2)], w: 2.6, d: 0.2, sp: false }] }, o.m || {}));
// a face, three quarters on: 15 letters by 13. a shade, s S T skin from dark to light, b brow, k lash, i eye, w its light, q cheek. eyes: 'open', 'shut', 'happy', 'none'
const A5EF = { top: ['....aaSSSSSs...', '...aasSSSSSSSs.', '..aassSSSSSSSSs'], low: ['..aaaqqSSSSTTqs', '...aaasqSSSSTq.', '....aaassSSSSs.', '.....aaassSSs..', '......aaasss...'] };
const A5EE = { open: ['..aasSbbbbSSbbb', '..aasSSkkkSSkkk', '..aassSwikSSwik', '..aassSSSSSTSST'], calm: ['..aasSbbbSSSbbb', '..aasSSSSSSSSSS', '..aassSkkkSSkkk', '..aassSSikSTSik'], shut: ['..aasSbbbSSSbbb', '..aasSSSSSSSSSS', '..aassSSSSSSSSS', '..aassSkkkSTkkk'], happy: ['..aasSbbbSSSbbb', '..aasSSkkSSSkkS', '..aassSkSSkSkSS', '..aassSSSSSTSST'], hard: ['..aasSbbSSSSSbb', '..aasSkkbbSbbkk', '..aassSkkkSSkkk', '..aassSSikSTSik'], none: ['..aasSSSSSSSSSS', '..aasSSSSSSSSSS', '..aassSSSSSSSSS', '..aassSSSSSTSST'] };
const a5eFace = (c, pal, eyes, tip = 0) => a5Map([...A5EF.top, ...A5EE[eyes], '..aaaaSSSSSTTSs', ...A5EF.low], pal, c.x, c.y, 8, 6, tip);
const A5EBR = a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']), A5EST = a5R(['#0c1826', '#2c4458', '#6088a0', '#a4ccd8', '#ecfcff', '#ffffff']), A5EIR = a5R(['#07090f', '#161b26', '#2c3442', '#505c6c', '#8c9cac', '#d0dce4']), A5EWD = a5R(['#1c0c08', '#40200f', '#6c3c1c', '#9c6030', '#cc9050', '#f0c484']), A5EGLOW = a5R(['#c04c10', '#ff9a28', '#ffd860', '#fff8c0', '#ffffff']);
const a5eGlow = (c, r, R = A5EGLOW) => { prPart(); prNoRim(); prEll(c, r, r, R); };
// a spark: four thin arms and a white middle
const a5eSpark = (c, r, T = ['#ffffff', '#fff0a0', '#ffb030', '#e05818']) => { c = a5P(c); const C = T.map(PK); for (let i = 0; i < 8; i++) { const l = r * (i & 1 ? 0.55 : 1), u = castAt(c, i * 45 + 8); for (let k = 0; k < l; k += 0.6) a5Sm(u(k).x, u(k).y, C[clamp(Math.floor(k / l * 4), 0, 3)], true); } for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) a5Sm(c.x + x, c.y + y, C[0], true); };
const a5eDraw = f => (p, st) => { f(p); a5Light(); sprKeep(st, true, null); return st; };
