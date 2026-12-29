'use strict';
// THE WINTERSTOAT (area 3's rare runaway; docs/plan/103-runaways.md). Its body: poses, paint, how it comes in, how it falls. Names of its own start with wsl.
//
// A stoat in its winter coat: white from nose to tail, and the end of the tail black. One long muscle with a foot at each corner. Its rules and what it does with its turns: runaways-moves.js. Drawn facing right.
//   h hp ln   how high its chest and its hips are, and how far apart. Its back's always as long as it is: what's left over goes into the arch of it (sg 1 up, -1 down)
//   nk nl hd  its neck and its nose, down · n. f.  its front feet, from its chest · m. g. its back ones, from its hips: x, y off the ground, a heel up · t0 t1 t2 its tail · fl. fz: its tail fluffed up · ey rn (1 it's running)
const WSL_FUR = rwRamp(['#1c2646', '#3c4c7c', '#6c82b0', '#a2b8d8', '#cfdff0', '#eff7ff', '#ffffff']), WSL_CRM = rwRamp(['#4c4c68', '#8c8c98', '#c8c4b8', '#eee6cc', '#fffbea']), WSL_BLK = rwRamp(['#04040a', '#0b0d18', '#1a1f32', '#343e5c', '#5c6c94']), WSL_PNK = rwRamp(['#2c1824', '#6c3c4c', '#b87c84', '#e8b8b4']);
const WSL_L = { sp: 27, ua: 5.4, fa: 5.4, th: 6.4, sh: 6.6, mt: 4.2 };
function wslRun(p, d) {
  // it bounds: front feet, back feet, and its back does the work
  const k = p.rn; if (!(k > 0.01)) return p; const o = Object.assign({}, p), q = d / 58 * TAU, w = Math.cos(q), m = (n, v) => { o[n] = lerp(o[n], v, k); }, up = x => Math.max(0, x);
  m('ln', 19.5 + 6 * w); m('h', 11.5 + 2.6 * Math.sin(q + 0.6)); m('hp', 12 - 2.8 * Math.sin(q + 0.3)); m('nx', 4 + 9 * w); m('ny', 6 * up(Math.sin(q + 0.5))); m('na', 30 - 40 * w); m('fx', 6 + 9 * Math.cos(q - 0.3)); m('fy', 6 * up(Math.sin(q + 0.2))); m('fa', 30 - 40 * w);
  m('mx', 1 - 10 * w); m('my', 5 * up(-Math.sin(q - 0.3))); m('ma', 40 + 34 * w); m('gx', 3 - 10 * Math.cos(q - 0.3)); m('gy', 5 * up(-Math.sin(q - 0.6))); m('ga', 40 + 34 * w); o.t1 += 7 * Math.sin(q - 1) * k; o.t2 += 10 * Math.sin(q - 1.8) * k; o.nk -= 8 * Math.sin(q) * k; o.hd += 6 * Math.sin(q) * k; return o;
}
function wslRig(p) {
  const P = { x: p.bx - p.ln / 2, y: -p.hp }, C0 = { x: p.bx + p.ln / 2, y: -p.h }, dx = C0.x - P.x, dy = C0.y - P.y, c0 = Math.hypot(dx, dy) || 1, c = clamp(c0, 9, WSL_L.sp * 0.985), ux = dx / c0, uy = dy / c0, C = { x: P.x + ux * c, y: P.y + uy * c }, s = Math.sqrt((WSL_L.sp - c) * 0.375 * c) * p.sg, M = { x: (P.x + C.x) / 2 + uy * 2 * s, y: (P.y + C.y) / 2 - ux * 2 * s };
  const at = k => ({ x: (1 - k) * (1 - k) * P.x + 2 * k * (1 - k) * M.x + k * k * C.x, y: (1 - k) * (1 - k) * P.y + 2 * k * (1 - k) * M.y + k * k * C.y }), S = [0, 0.25, 0.5, 0.75, 1].map(at), B = rwGo(C, p.nk, p.nl);
  const leg = (n, O, l1, l2, mt, sg) => { const a = p[n + 'a'], toe = { x: O.x + p[n + 'x'], y: Math.min(-0.8, -p[n + 'y'] - 0.8) }, hk = rwGo(toe, 180 - a, mt), K = rwBend(O, hk, l1, l2, sg), t = { x: toe.x + K.B.x - hk.x, y: toe.y + K.B.y - hk.y }; return { S: O, E: K.J, W: K.B, F: t, T: rwGo(t, p[n + 'y'] < 0.6 ? 0 : -a * 0.6, 2.4) }; };
  return { P, C, S, B, N: leg('n', { x: C.x - 0.5, y: C.y + 1.4 }, WSL_L.ua, WSL_L.fa, 2, 1), F: leg('f', { x: C.x + 1.5, y: C.y + 1.4 }, WSL_L.ua, WSL_L.fa, 2, 1), M: leg('m', { x: P.x, y: P.y + 1 }, WSL_L.th, WSL_L.sh, WSL_L.mt, -1), G: leg('g', { x: P.x + 2, y: P.y + 1 }, WSL_L.th, WSL_L.sh, WSL_L.mt, -1), T: rwTail(rwGo(P, 190 - Math.atan2(uy, ux) / D2R * 0.5, 4), p.t0, p.t1, p.t2, 8, 3.1, -1.6 + (p.lz || 0)) };
}
function wslBody(p) {
  const G = wslRig(p), { P, C, S, B, N, F, M, T } = G, H = G.G, at = (x, y) => rwAdd(B, rwT(x, y, p.hd)), hm = L => L.map(([a, b, c, d, r, s, z]) => { const A = at(a, b), D = at(c, d); return [A.x, A.y, D.x, D.y, r, s, z || 0]; });
  const fore = (K, z, tone) => ({ m: [[K.S.x, K.S.y, K.E.x, K.E.y, 3, 2.1, 0, 0, 0.45], [K.E.x, K.E.y, K.W.x, K.W.y, 2, 1.5, 0, 0.45, 0.85], [K.W.x, K.W.y, K.T.x, K.T.y, 1.6, 1.4, 0, 0.85, 1]], z, tone, k: 2, hair: 5, len: 2, tuft: 1 }), hind = (K, z, tone) => ({ m: [[K.S.x, K.S.y, K.E.x, K.E.y, 4.6, 2.8, 0, 0, 0.4], [K.E.x, K.E.y, K.W.x, K.W.y, 2.4, 1.6, 0, 0.4, 0.75], [K.W.x, K.W.y, K.F.x, K.F.y, 1.6, 1.4, 0, 0.75, 0.95], [K.F.x, K.F.y, K.T.x, K.T.y, 1.6, 1.3, 0, 0.95, 1]], z, tone, k: 2.4, hair: 10, len: 3, tuft: 1 });
  const fz = 1 + 0.9 * (p.fz || 0), tr = i => (i < 5 ? 1.7 : [2, 2.2, 1.6, 0.5][i - 5]) * (i ? fz : 1), g = [
    hind(H, -8, -0.16), fore(F, -7, -0.16),
    { m: T.slice(1).map((b, i) => [T[i].x, T[i].y, b.x, b.y, tr(i), tr(i + 1), 0, i / 8, (i + 1) / 8]), z: -4, k: 2, hair: 18 + 12 * (p.fz || 0), len: 4, tuft: 2 },
    { m: [[S[0].x, S[0].y, S[1].x, S[1].y, 5.9, 5.3, 0, 0, 0.25], [S[1].x, S[1].y, S[2].x, S[2].y, 5.3, 5.2, 0, 0.25, 0.5], [S[2].x, S[2].y, S[3].x, S[3].y, 5.2, 5.7, 0, 0.5, 0.75], [S[3].x, S[3].y, S[4].x, S[4].y, 5.7, 5.4, 0, 0.75, 1], [C.x, C.y, B.x, B.y, 5, 3.9, 0, 1, 1.4]], z: 0, k: 4, hair: 70, len: 4, fur: -1, tuft: 1 },
    hind(M, 4, 0), fore(N, 5, 0),
    { m: hm([[-1.6, 0, 1, 0, 4.7, 4.4], [1, 0.4, 4.2, 1.2, 3.8, 2.7], [4.2, 1.2, 6, 1.5, 2.7, 1.9], [0, 2, 3, 2.6, 3.2, 2.1]]), z: 6, k: 2.6, hair: 12, len: 2, fur: -1, tuft: 1 },
    { m: hm([[-2.6, -3.6, -3, -4.6, 1.9, 2.1]]), z: 10, k: 1 }, { m: hm([[1, -4, 0.8, -4.8, 1.5, 1.7]]), z: 3, k: 1, tone: -0.1 },
  ];
  a6Sculpt(g, WSL_FUR, (u, v, id, x, y) => { const w = 0.3 * (hash2(x | 0, y | 0, 53) - 0.5); if (id === 2) return u + w * 0.4 > 0.6 ? WSL_BLK : null; if (id === 3) return v + w > 0.5 ? WSL_CRM : null; if (id === 6) { const q = rwT(x - B.x, y - B.y, -p.hd); return q.y + w * 2 > 2 && q.x < 6.4 ? WSL_CRM : null; } if (id === 7) return v * v < 0.4 && u > 0 ? WSL_PNK : null; return null; }, { floor: -1, amb: 0.5 });
  const K = { k: PK('#04050c'), w: PK('#ffffff'), b: PK('#2c3c60'), g: PK('#8ca4c8') };
  rwStamp(at(2.2, -1.2), p.ey > 0.5 ? ['.gg.', 'kkkg', 'kwkk', '.kk.'] : ['....', '....', 'kkkk', '.gg.'], K);
  { const n = at(7.7, 1); prPart(); prNoRim(); prDot({ x: Math.round(n.x), y: Math.round(n.y) }, PK('#241420')); prDot({ x: Math.round(n.x), y: Math.round(n.y) + 1 }, PK('#5c3040')); prDot({ x: Math.round(n.x) - 1, y: Math.round(n.y) }, PK('#7c4858')); }
  return G;
}
const WSL_B = Object.assign({}, EDG_STAND, { bx: 0, h: 12, hp: 12, ln: 23, sg: 1, nk: 46, nl: 8, hd: 4, nx: 1, ny: 0, na: 20, fx: 4, fy: 0, fa: 20, mx: 1, my: 0, ma: 26, gx: 5, gy: 0, ga: 26, t0: 196, t1: -6, t2: -8, fz: 0, ey: 1, rn: 0, lean: 0, tip: 0, drop: 0 }), WSL_POSES = {};
{
  const W = (n, o, m) => { WSL_POSES[n] = Object.assign({}, WSL_B, m && WSL_POSES[m], o); };
  W('idle', {}); W('home', {}); W('guard', { h: 9, hp: 11, nk: 24, hd: 8, nx: 5, fx: 8, t0: 190, fz: 0.4 });
  // its back up like a cat's, and its tail like a brush
  W('arch', { ln: 12, h: 11, hp: 11.5, nk: 20, hd: 24, nx: -1, fx: 2, mx: 1, gx: 4, t0: 150, t1: -10, t2: -14, fz: 1 });
  W('hopU', { ln: 15, h: 15, hp: 13, nk: 40, hd: 12, nx: 5, ny: 7, na: 60, fx: 8, fy: 9, fa: 60, mx: -4, my: 3, ma: 70, gx: -1, gy: 4, ga: 70, t0: 160, t1: 6, t2: 10, fz: 1 });
  W('hopD', { ln: 21, h: 11, hp: 17, nk: 10, hd: 26, nx: 4, ny: 0, na: 10, fx: 8, fy: 2, fa: 20, mx: -7, my: 9, ma: 80, gx: -3, gy: 11, ga: 80, t0: 140, t1: -12, t2: -10, fz: 1 });
  W('twist', { ln: 13, h: 17, hp: 13, sg: -1, nk: 118, hd: -40, nx: 6, ny: 12, na: 40, fx: 9, fy: 15, fa: 50, mx: 6, my: 8, ma: 60, gx: 9, gy: 11, ga: 50, t0: 210, t1: 14, t2: 14, fz: 1 });
  W('low', { h: 7.6, hp: 8.6, ln: 24.5, nk: 12, hd: 4, nx: 6, fx: 9, na: 6, fa: 6, mx: 4, gx: 8, ma: 10, ga: 10, t0: 184, t1: -2, t2: -4 }); W('low2', { h: 6.8, hp: 8, nk: 4, hd: 2, ln: 20 }, 'low');
  W('spring', { h: 19, hp: 11, ln: 24, nk: 44, hd: -4, nx: 10, ny: 14, na: 10, fx: 13, fy: 17, fa: 10, mx: -9, ma: 76, gx: -5, ga: 70, t0: 200, t1: -2, t2: 2 });
  W('ball', { h: 12, hp: 9, ln: 9.5, nk: -34, nl: 6.4, hd: 70, nx: -3, ny: 5, na: 60, fx: 0, fy: 6, fa: 60, mx: 5, my: 3, ma: 40, gx: 8, gy: 4, ga: 40, t0: 230, t1: 26, t2: 26, ey: 0 });
  W('reach', { h: 13, hp: 17, ln: 25, nk: 16, hd: 8, nx: 12, ny: 3, na: 0, fx: 15, fy: 6, fa: 0, mx: -9, my: 12, ma: 80, gx: -6, gy: 14, ga: 80, t0: 168, t1: 6, t2: 8 });
  // up on its back legs, as tall as it gets
  W('up', { h: 33, hp: 11, ln: 5, sg: 0.8, nk: 82, nl: 8.6, hd: -6, nx: 4, ny: 23, na: -50, fx: 6, fy: 24, fa: -50, mx: 4, gx: 8, ma: 6, ga: 6, t0: 196, t1: -4, t2: -12 }); W('upL', { nk: 96, hd: -20, ln: 2 }, 'up'); W('upR', { nk: 66, hd: 8, ln: 8 }, 'up');
  W('dash', { rn: 1, nk: 18, hd: 6, h: 11, hp: 12, ln: 20, t0: 186, t1: 0, t2: 0 });
  W('hurt', { h: 19, hp: 12, ln: 16, sg: 1, nk: 108, hd: -30, nx: 8, ny: 14, na: 10, fx: 11, fy: 17, fa: 10, mx: 2, gx: 7, t0: 214, t1: 8, t2: 12, ey: 0, fz: 0.7 });
  W('daze', { h: 7, hp: 8.6, ln: 26, nk: -4, hd: 20, nx: 7, fx: 11, na: 4, fa: 4, mx: 4, gx: 8, ma: 8, ga: 8, ey: 0, t0: 188, t1: 0, t2: -4 });
  W('lie', { h: 5.6, hp: 6, ln: 29, nk: -10, nl: 7.4, hd: 8, nx: 10, fx: 13, na: 0, fa: 0, mx: -6, ma: 4, gx: -2, ga: 4, ey: 0, t0: 180, t1: 2, t2: 2 });
}
function wslPaint(p, st) { const v = st.a5V, S = v && v.wslS; let q = wslRun(p, S ? S.d : p.ph || 0); if (S) q = Object.assign({}, q, { lz: v.rwZ || 0, t0: q.t0 + S.a * 0.7, t1: q.t1 + S.b * 0.4, t2: q.t2 + S.c * 0.6 }); prBegin(p.bx - 74, -74, p.bx + 56, 8); const G = wslBody(q); if (v) v.wslG = G; }
if (typeof a5Art === 'function') rwArt('winterstoat', WSL_POSES, wslPaint, { piv: 14, hitY: 14, hitX: 2, light: { k: 0.35 }, rim: '#cfe4ff', smooth: { hold: {} },
  live(p, q, k) {
    // it smells the air, it looks at one of you and then another, and it shifts from foot to foot
    const s = x => smooth(clamp(x, 0, 1)), c = ((q % 6.1) + 6.1) % 6.1, a = s(Math.min(c - 1.1, 2.6 - c) / 0.14), b = s(Math.min(c - 3.4, 4.9 - c) / 0.16); p.nk += (26 * a - 16 * b) * k; p.hd += (-14 * a + 10 * b) * k; p.h += (3 * a - 2 * b + 0.3 * Math.sin(q * 6)) * k; p.hp += 0.3 * Math.sin(q * 6 + 1) * k; p.hd += 1.6 * Math.sin(q * 15) * a * k; p.t1 += 3 * Math.sin(q * 1.9) * k; p.t2 += 8 * Math.sin(q * 1.9 - 1) * k; const f = ((q % 2.3) + 2.3) % 2.3; if (f < 0.24) { p.ny += 3 * Math.sin(Math.PI * f / 0.24) * k; } const e = ((q % 3.3) + 3.3) % 3.3; if (e > 3.21) p.ey = 0;
  },
  state(v, p, t) { rwLag(v, t, 'wslS'); },
  art: { mass: 0.6, tall: 34, wide: 58, front: 16, camTall: 52, face: { x: 18, y: -20, size: 22 }, shoulder: () => ({ x: 8, y: -14 }), hurt: (h, p) => ({ h: p.h + 7, nk: p.nk + 50, hd: p.hd - 26, ln: p.ln - 6, ey: 0, fz: 0.8 }) } });
