'use strict';
// THE WHALER, first look (area 5 act 1's boss, docs/plan/77-area-5-enemies.md section 2): fifty, broad, a waxed blue coat too heavy for him with its collar up to his
// eyes, a wide hat tied on with string, trousers rolled, bare feet. He rides an old cabin door like a surfer. His harpoon is as tall as he is, with a blade
// like a leaf and nine years of ribbon round the neck of it. The brush is tools/area5looks/kit.js. Every name starts with whl.
//
// Pose words (pixels from the middle of the floor under him, x+ toward the party; angles in degrees, 0 at the party, -90 up):
//   dx dy da   the door: where its middle is and how far its nose is down     hx hy  his hips      cx cy cl   the middle of his chest, and its lean
//   ff fb fbu  his feet, along the door from its middle; the back heel up     nx ny  his head's place off his chest's top     tip  its nod
//   rx ry  his near hand      lx ly  his far hand     wa wk  the harpoon: which way it points, and how far along it his hand is (0 the middle)
//   fly   it has left his hand by this much           wind  how hard the coat, hair and ribbons are blown back        thr  1: the throw's own shapes
//   er el  which way his elbows bend                  tm    the clock for what blows about

const WHL = {
  coat: a5R(['#050a18', '#0a1630', '#10264a', '#173a68', '#24588e', '#4c92c8', '#bfe6fa']), coatF: a5R(['#040814', '#08122a', '#0f2244', '#183a66', '#2a5a8c', '#4c86b4']),
  lining: a5R(['#2a1008', '#5c2a10', '#944c1c', '#c87c34', '#ecb468']), fleece: a5R(['#4c3a30', '#84684c', '#bc9c70', '#e8d0a0', '#fff4d4']),
  hat: a5R(['#0e080c', '#22161a', '#3c2826', '#604238', '#8c6650', '#c49c74']), hair: a5R(['#1e1c26', '#46434e', '#77747c', '#b0aeb0', '#eae6e0']),
  skin: a5R(['#3c1a14', '#74402a', '#a86440', '#d08c5c', '#f0b884', '#ffe0b4']), pants: a5R(['#0c0a12', '#1c1820', '#322a32', '#504448', '#7c6c68']),
  wood: a5R(['#1a0c08', '#381c10', '#5c321a', '#884e28', '#b87a40', '#e8b470']), ash: a5R(['#2a1810', '#5a3820', '#8c6034', '#c09054', '#ecc888']), brass: a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']),
  steel: a5R(['#0c1220', '#22324a', '#446080', '#7ca0bc', '#c4e0ec', '#ffffff']), glass: a5R(['#04101c', '#0a2434', '#144458', '#2c7888', '#8cdcd8']), rope: a5R(['#38200e', '#78501f', '#b88840', '#e8c480', '#fff0c4']), bone: a5R(['#6c5848', '#b0987c', '#e4d4b4', '#fffcec']),
  rib: [['#4c0814', '#a01828', '#e43c3c', '#ff8c70', '#ffd4b8'], ['#5c4838', '#a88c6c', '#e4cca0', '#fff4d4', '#ffffff'], ['#5c3008', '#b06818', '#f0a834', '#ffdc7c', '#fff8cc'], ['#5c1830', '#b04860', '#f08898', '#ffc4c4', '#fff0ec'], ['#7c1420', '#c43038', '#f8685c', '#ffb498', '#ffe8d8']].map(a5R),
};
const WHL_POSES = {
  idle: { dx: -9, dy: -15, da: -5, hx: -4, hy: -55, cx: -6, cy: -73, cl: -6, ff: 28, fb: -15, fbu: 0, nx: 3, ny: -9, tip: 0, rx: -34, ry: -70, lx: 21, ly: -58, wa: -97, wk: 7, fly: 0, wind: 1, thr: 0, er: -1, el: 1, tm: 0 },
  throw: { dx: -10, dy: -19, da: 7, hx: 5, hy: -53, cx: 17, cy: -69, cl: 27, ff: 30, fb: -24, fbu: 5, nx: 4, ny: -7, tip: 6, rx: 45, ry: -74, lx: -17, ly: -62, wa: 5, wk: -8, fly: 42, wind: 1.7, thr: 1, er: 1, el: -1, tm: 2 },
};
const WHL_FACE = a5Pal({ h: '#1e1c26', H: '#46434e', J: '#8c8890', N: '#c8c4c4', a: '#5a2c1c', s: '#a05c3a', S: '#d08c5c', T: '#f4c08c', k: '#120a0e', w: '#f4ecdc', i: '#6cd0e8', b: '#b06844' });
const WHL_ROWS = [
  'hHHaaaaaaaaaaaa..',
  'hHJHaasssssssssa.',
  'HJHhasJJsssssJJs.',
  'HJHhassNNJsJNNss.',
  'hHhhasSkkkSkkkSss',
  'hHhaasSSikSSikSSs',
  'hHhaassbSSSTbSSTs',
  '.hhaasSbbSSTbbSTs',
  '.hhaaSSSSSTTTSSs.',
  '..haasSbSSSTTSbs.',
  '..aaassSSbSSSbSs.',
  '...aasssSSSSSss..'];

function whlRig(p) {
  const G = { D: clbFrame({ x: p.dx, y: p.dy }, p.da), C: clbFrame({ x: p.cx, y: p.cy }, p.cl), H: { x: p.hx, y: p.hy } };
  G.fF = G.D(p.ff, -2.5); G.fB = G.D(p.fb, -4.5); G.fB.y -= p.fbu;          // (the ankles)
  const L = (h, f, s) => a5Ik(h, { x: f.x, y: f.y - 2.6 }, 19.2, 19, s); [G.kF, G.aF] = L({ x: p.hx + 3.5, y: p.hy + 1 }, G.fF, -1); [G.kB, G.aB] = L({ x: p.hx - 3, y: p.hy + 1 }, G.fB, -1);
  G.sR = G.C(-12, -7.5); G.sL = G.C(11, -8.5); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 15.5, 15, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 14.5, 14, p.el);
  G.n = G.C(1.5, -14); G.hd = { x: G.n.x + p.nx, y: G.n.y + p.ny };          // (the middle of his face)
  G.w = castAt({ x: G.hR.x + Math.cos(p.wa * D2R) * p.fly, y: G.hR.y + Math.sin(p.wa * D2R) * p.fly }, p.wa); G.K = k => k - p.wk; return G;
}
function whlDoor(p, G) {
  const D = G.D, R = WHL, z = a5P, q = (x, y) => D(x, y), A = q(-47, 4), B = q(39, 4), C = q(47, -7), E = q(-38, -7), a = p.da * D2R;
  a5Mass([['p', [B, C, q(47, -2), q(39, 9.5)], 3, 0.3]], R.wood, { grain: 0.1, dir: 1.6, amb: 0.02 });
  a5Mass([['p', [A, E, C, B], 2.4, 0.3]], R.wood, { dir: a, len: 26, wid: 1.3, grain: 0.26, amb: 0.26, seed: 6, at: q(0, 0) });
  // its two panels, sunk; the rail between them; a round window in brass
  for (const [x0, x1] of [[-39, -9], [18, 35]]) { const f = (x, y) => q(x + (4 - y) * 0.75, y), P = [f(x0, 1.6), f(x1, 1.6), f(x1, -4.8), f(x0, -4.8)]; a5Ln([P[3], P[2]], R.wood.t[0], false); a5Ln([P[0], P[3]], R.wood.t[0], false); a5Ln([P[0], P[1]], R.wood.t[5], false); a5Ln([P[1], P[2]], R.wood.t[4], false); a5Ln([clbOff(P[3], 1, 1), clbOff(P[2], -1, 1)], R.wood.t[1], false); }
  { const c = q(6, -1.6); prPart(); prEll(c, 9.6, 4.6, R.brass); a5Mass([['p', a5Sp([[c.x - 6.4, c.y], [c.x, c.y - 2.7], [c.x + 6.4, c.y], [c.x, c.y + 2.7]], 5), 2, 0.4]], R.glass, { grain: 0, amb: 0.1 }); a5Ln([[c.x - 3, c.y - 1], [c.x + 1, c.y - 2]], R.glass.t[4], false); }
  a5Mass([['p', [A, B, q(39, 9.5), q(-47, 9.5)], 3, 0.35]], R.wood, { dir: a, len: 30, wid: 1.2, grain: 0.3, amb: 0.02, gain: 0.5, seed: 9, at: q(0, 0) }); a5Ln([A, B], R.wood.t[4], false);
  for (const x of [-34, 26]) { prPart(); prCap(q(x - 3, 6), q(x + 3, 6), 1.2, 1.2, R.brass); }
  prPart(); prCap(q(-18, 2.6), q(-18, 6.6), 1.3, 1.6, R.iron || R.steel); prPart(); prEll(q(-18, 1.6), 2, 1.6, R.brass);
  // the ring in its nose, and the rope that goes down to the whale
  return q(43, 1);
}
function whlWave(p, G, front) {
  const D = G.D, big = p.thr, T = A5SEA, tm = p.tm;
  if (!front) {
    if (big) {          // the wave he throws it from: it stands up behind him and starts to go over
      const P = a5Sp([[-120, 9, 1], [-104, 0], [-96, -20], [-86, -44], [-70, -62], [-50, -67], [-37, -58], [-34, -49, 1], [-45, -53], [-55, -47], [-59, -34], [-52, -20], [-36, -12], [-8, -9], [30, -7], [60, 0], [74, 9, 1]], 7);
      a5Mass([['p', P, 15, 0.62]], T, { dir: (x, y) => x < -30 ? Math.atan2(y + 38, x + 38) + Math.PI / 2 : 0.05, len: 20, wid: 1.5, grain: 0.32, amb: 0.08, gain: 0.5, seed: 5, folds: [{ p: [[-90, 4], [-80, -26], [-64, -47], [-46, -57]], w: 5, d: 0.3, end: 0.2 }, { p: [[-76, 6], [-69, -20], [-58, -44]], w: 5, d: 0.26, end: 0.3 }, { p: [[-58, 6], [-60, -10], [-57, -26]], w: 4, d: 0.24, end: 0.5 }, { p: [[-30, 6], [4, -3], [48, 2]], w: 3, d: 0.18 }] });
      a5Foam([[-88, -40], [-74, -60], [-52, -68], [-38, -60], [-33, -49]], A5FOAM, { r: 3.5, gap: 0.06, seed: 4 }); a5Foam([[-35, -50], [-32, -42], [-35, -34]], A5FOAM, { r: 2.4, gap: 0.3, seed: 8 }); a5Spray({ x: -46, y: -60 }, 60, 70, 34, 5); a5Spray({ x: -28, y: -34 }, 26, 26, 24, 9);
    } else {
      const P = a5Sp([[-84, 9, 1], [-74, 1], [-58, -6], [-30, -10], [6, -13], [38, -14], [52, -9], [66, 1], [80, 9, 1]], 7);
      a5Mass([['p', P, 12, 0.6]], T, { dir: (x, y) => -0.1 + x * 0.004, len: 22, wid: 1.4, grain: 0.3, amb: 0.06, gain: 0.5, seed: 5, folds: [{ p: [[-78, 5], [-40, -3], [10, -5], [50, -3]], w: 4, d: 0.22, end: 0 }] });
    }
    return;
  }
  // the water in front of the door: it breaks along its near edge and where the nose cuts it
  const a = D(-50, 9), b = D(-10, 11), c = D(30, 10), e = D(46, 7);
  a5Mass([['p', a5Sp([[a.x - 22, 11, 1], [a.x - 8, a.y + 3], [a.x + 8, a.y + 1], [b.x, b.y + 1.5], [c.x, c.y + 1], [e.x + 4, e.y + 2], [e.x + 18, e.y + 9], [e.x + 30, 11, 1]], 6), 9, 0.6]], T, { dir: 0.03, len: 17, wid: 1.3, grain: 0.34, amb: 0.1, gain: 0.5, seed: 12, folds: [{ p: [[a.x - 14, 8], [b.x, b.y + 7], [e.x + 14, 8]], w: 3, d: 0.26, end: 0 }] });
  a5Foam([[a.x - 7, a.y + 3], [a.x + 12, a.y + 1.6], [b.x, b.y + 1.6], [c.x, c.y + 1]], A5FOAM, { r: 1.9, gap: 0.26, seed: 3 }); a5Foam([[c.x - 2, c.y + 1], [e.x, e.y], [e.x + 10, e.y + 1], [e.x + 19, e.y + 8]], A5FOAM, { r: big ? 3.6 : 2.9, gap: 0.08, seed: 7 }); a5Spray({ x: e.x + 8, y: e.y }, big ? 34 : 18, 34, big ? 26 : 16, 6);
  for (let i = 0; i < 9; i++) { const x = a.x + 6 + i * 13 + 5 * hash2(i, 1, 2), y = 4 + 5 * hash2(i, 2, 2); a5Sm(x, y, A5FOAM.t[2], true); a5Sm(x + 1, y, A5FOAM.t[3], true); a5Sm(x + 2, y, A5FOAM.t[3], true); a5Sm(x + 3, y, A5FOAM.t[1], true); }
}
// the rope that goes from the door's nose down to the whale, tight, with the water jumping where it goes in
function whlTow(p, N) { const e = { x: N.x + 31, y: 1 }; a5Rope([N, [N.x + 11, N.y + 4], [N.x + 22, lerp(N.y, 1, 0.62)], e], 1.1, WHL.rope); prPart(); prCap(clbOff(N, -1.5, -1.5), clbOff(N, 1.5, 2), 1.8, 1.8, WHL.rope); prPart(); prEll(clbOff(N, -0.5, 0), 1, 1, WHL.brass); a5Foam([[e.x - 5, 2], [e.x, 1], [e.x + 6, 2]], A5FOAM, { r: 1.6, gap: 0 }); a5Spray({ x: e.x + 1, y: 0 }, 12, 14, 11, 3); }
// the harpoon and its ribbons. part 1: what streams behind; part 2: the thing itself
function whlHarpoon(p, G, part) {
  const w = G.w, K = G.K, R = WHL, k0 = K(-44), k1 = K(27), W = p.wind, d = -1;
  if (part === 1) {
    const back = p.thr ? 178 : 172; [[33, 2, 25, 1.7, 2.5], [36, 0, 37, 2.1, 0], [31, 1, 31, 1.8, 1.4], [27, 4, 40, 1.9, 3.6], [23, 3, 24, 1.6, 4.6]].forEach(([k, c, L, wd, ph], i) => { const a = w(K(k)), n = 6, P = [a], dir = (back - (i - 2) * (p.thr ? 5 : 13) + (p.thr ? 4 : 6)) * D2R; for (let j = 1; j <= n; j++) { const u = j / n, wv = Math.sin(ph + u * 5.2 - p.tm) * (p.thr ? 1 + 2.6 * u : 2 + 5 * u); P.push({ x: a.x + Math.cos(dir) * L * u * (0.9 + 0.3 * W) - Math.sin(dir) * wv, y: a.y + Math.sin(dir) * L * u + Math.cos(dir) * wv * -1 + 5 * u * u / W }); } a5Ribbon(P, wd * (p.thr ? 1.5 : 1), R.rib[c], { twist: p.thr ? 3 : 5.5, ph, W: u => 1 - 0.35 * u }); }); return;
  }
  a5Mass([['c', w(k0), w(k1), 1.5, 1.7]], R.ash, { dir: p.wa * D2R, len: 12, wid: 1, grain: 0.3, amb: 0.22, at: w(0), seed: 3 }); prPart(); prCap(w(k0 - 1), w(k0 + 4), 1.8, 1.7, R.steel); prPart(); prCap(w(k0 + 1, -2), w(k0 + 1, 2), 0.9, 0.9, R.brass);
  // the iron: a long neck, two small shoulders and a leaf with a rib down the middle
  a5Mass([['c', w(K(24)), w(K(41)), 2.2, 1.5]], R.steel, { grain: 0, amb: 0.12 }); const e = K(39), leaf = [[0, 0.6], [2, 3.6], [6, 6.0], [11, 6.4], [17, 5.0], [23, 2.9], [29, 0]], up = leaf.map(([k, s]) => w(e + k, -s)), dn = leaf.slice(0, -1).reverse().map(([k, s]) => w(e + k, s)), at = w(e + 12), nx = w(e + 12, -1), lit = (nx.x - at.x) * A5L.x + (nx.y - at.y) * A5L.y > 0 ? -1 : 1;
  a5Mass([['p', a5Sp(up.concat(dn).map((q, i) => (i === 6 ? [q.x, q.y, 1] : q)), 5), 4, 0.7]], R.steel, { grain: 0, soft: 0, amb: 0.16, gain: 0.4, tone: (x, y) => { const s = ((x + 0.5 - at.x) * (nx.x - at.x) + (y + 0.5 - at.y) * (nx.y - at.y)) * -lit; return s > 0.4 ? -0.2 : s > -1 ? 0.1 : 0.32; } }); a5Ln([w(e + 1), w(e + 26)], R.steel.t[1], false); a5Ln([w(e + 3, lit), w(e + 25, lit * 0.6)], R.steel.t[5], false); for (const s of [-1, 1]) { prPart(); prCap(w(e - 1, s * 1), w(e - 4.5, s * 4.6), 1.1, 0.6, R.steel); }
  // nine years of ribbon, wound round and round the neck
  [0, 1, 2, 0, 3, 1, 4, 2, 0].forEach((c, i) => { const k = K(21 + i * 1.9), bulge = 2.9 + 0.8 * Math.sin(i * 1.7); a5Mass([['c', w(k + 0.6, -bulge), w(k - 0.6, bulge), 1.25, 1.25]], R.rib[c], { grain: 0, soft: 0, amb: 0.26 }); }); const kn = w(K(29), 3.4); prPart(); prEll(kn, 2, 1.7, R.rib[0]);
}
function whlHat(p, G) {
  const f = clbFrame({ x: G.hd.x, y: G.hd.y }, p.tip - 3), R = WHL.hat, b = f(0, 0);
  a5Mass([['p', a5Sp([f(-9.5, -7), f(-10.5, -13), f(-7.5, -19), f(-1, -20), f(3, -18.4), f(7.5, -19.4), f(11.4, -14), f(11.6, -7)], 6), 8, 0.9]], R, { dir: 1.35, len: 9, wid: 1.4, grain: 0.18, seed: 4, at: b, folds: [{ p: [f(1.5, -19), f(1.8, -14), f(-1, -10)], w: 4, d: 0.34 }, { p: [f(-6, -17), f(-7, -12)], w: 3, d: 0.2 }] });
  a5Mass([['c', f(-10, -8.6), f(11.6, -8.6), 1.5, 1.5]], WHL.rope, { grain: 0.2, amb: 0.1, dir: 0.6, len: 3, wid: 1 }); { const h = f(8, -9.4); prPart(); prNoRim(); prCap(f(6.4, -9.6), f(8.4, -7.2), 0.9, 0.9, WHL.rope); }
  const w = 1.2 * p.wind;
  a5Mass([['p', a5Sp([f(-25 - w, -8 - w * 1.6), f(-15, -8.4), f(0, -8.8), f(13, -8.4), f(23, -4.2), f(25, -1.6), f(19, -1.4), f(9, -3.2), f(-4, -3.4), f(-15, -4), f(-23 - w, -5.6 - w)], 6), 4, 0.62]], R, { dir: 0.05, len: 13, wid: 1.2, grain: 0.22, amb: 0.17, seed: 8, at: b, folds: [{ p: [f(-19, -6.8), f(-4, -5.6), f(12, -5.6)], w: 2.2, d: 0.16, end: 0 }, { p: [f(15, -7.4), f(18.4, -3)], w: 3, d: 0.26 }] });
}
function whlPaint(p) {
  const G = whlRig(p), R = WHL, C = G.C, H = G.H, W = p.wind, h = (x, y) => ({ x: H.x + x, y: H.y + y }), sw = Math.sin(p.tm) * 1.5; prBegin(p.thr ? -112 : -100, -150, p.thr ? 190 : 92, 26);
  whlWave(p, G, false); const nose = whlDoor(p, G);
  if (p.thr) whlThrow(p, G); if (!p.thr) whlHarpoon(p, G, 1);
  // the far side of the coat: what it is lined with
  { const L = [h(-8, -6), h(8, -5), h(10 - 1.5 * W, 8), [h(5 - 5 * W, 26).x, h(5 - 5 * W, 26).y, 1], h(-5 - 7 * W, 26 - W), [h(-12 - 12 * W, 20 - 3 * W).x, h(-12 - 12 * W, 20 - 3 * W).y, 1], h(-14, 4)]; a5Mass([['p', a5Sp(L, 6), 6, 0.6]], R.coatF, { dir: 1.9, len: 14, wid: 1.8, grain: 0.2, amb: 0.02, gain: 0.5, at: H, folds: [{ p: [h(4, -2), h(2 - W, 12), h(-3 - 4 * W, 24)], w: 4, d: 0.24 }] }); a5Mass([['p', a5Sp([h(8, -4), h(10 - 1.5 * W, 8), [h(5 - 5 * W, 26).x, h(5 - 5 * W, 26).y, 1], h(6 - 1.8 * W, 12), h(5, 0)], 6), 2, 0.5]], R.lining, { dir: 1.8, len: 6, grain: 0.2, amb: 0.1 }); }
  // the far arm
  const arm = (s, e, hd, M, f) => { a5Mass([['c', s, e, 6.6, 6.0], ['c', e, clbMix(e, hd, 0.8), 6.0, 5.4]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.8, grain: 0.14, amb: f ? 0.1 : 0.11, at: s, seed: f ? 3 : 7, folds: [{ p: [clbOff(clbMix(s, e, 0.75), -5, -2), clbMix(s, e, 0.95), clbOff(e, 5, 1)], w: 3, d: 0.26, sp: false }, { p: [clbOff(clbMix(s, e, 0.35), -5, 0), clbOff(clbMix(s, e, 0.62), 3, 1)], w: 3, d: 0.22, sp: false }] }); const u = castAt(clbMix(e, hd, 0.74), Math.atan2(hd.y - e.y, hd.x - e.x) / D2R); a5Mass([['c', u(0, -4.2), u(0, 4.2), 2.6, 2.6]], f ? R.coatF : R.coat, { grain: 0.1, amb: 0.26 }); a5Mass([['c', u(3.4, -3.4), u(3.4, 3.4), 1.3, 1.3]], R.fleece, { grain: 0.3, len: 2, wid: 1, amb: 0.2 }); };
  arm(G.sL, G.eL, G.hL, R.coatF, true);
  if (p.thr) a5Hand(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R, R.skin, 0.95);
  // his legs: rolled trousers, bare shins, bare feet
  for (const [hp, k, a, f, far] of [[h(3.5, 1), G.kF, G.aF, G.fF, 1], [h(-3, 1), G.kB, G.aB, G.fB, 0]]) {
    const m = clbMix(k, a, 0.34), c = clbMix(k, a, 0.42), g = Math.atan2(a.y - k.y, a.x - k.x), n = castAt(c, g / D2R); a5Limb(k, clbMix(k, a, 0.5), a, 3.7, 3.7, 2.1, R.skin, { grain: 0.1, amb: far ? 0.12 : 0.2 }); a5Foot(f, R.skin, 0.98, p.da + (far ? 0 : p.fbu * 5)); a5Limb(hp, k, m, 6.2, 5.0, 4.7, R.pants, { amb: far ? 0.1 : 0.2, seed: far ? 2 : 5, folds: [{ p: [clbOff(k, -4, -3), clbOff(k, 1, 0), clbOff(k, 4, 3)], w: 3, d: 0.28 }] }); a5Mass([['c', n(0, -3.8), n(0, 3.8), 2, 2]], R.pants, { grain: 0.2, amb: 0.36, dir: g + 1.57, len: 4 });
  }
  // the coat: the chest and the near skirt in one, blown back off his legs
  const hem = h(-20 - 14 * W, 25 - 8 * W + sw), hem2 = h(-3 - 7 * W, 27 - 1.5 * W);
  a5Mass([['p', a5Sp([C(-9, -13), C(-17, -9), C(-19, 0), C(-16.5, 9), h(-14, 0), h(-17 - 5 * W, 11 - 2 * W), [hem.x, hem.y, 1], h(-14 - 8 * W, 24 - 3 * W), [hem2.x, hem2.y, 1], h(1 - 1.5 * W, 14), h(5, 3), C(16.5, 12), C(18.5, 2), C(16, -8), C(9, -13)], 6), 10, 0.86]], R.coat, {
    dir: (x, y) => (y > H.y - 2 ? Math.atan2(18, -10 - 9 * W) : 1.5 + (x - p.cx) * 0.012), len: 13, wid: 2.1, grain: 0.17, amb: 0.09, gain: 0.6, at: H, seed: 2,
    folds: [{ p: [C(4, -11), C(6.4, 0), C(5, 12), h(1, 14), h(-4 - 5 * W, 26)], w: 3.4, d: 0.34, end: 0.2 }, { p: [h(-7, 1), h(-12 - 4 * W, 12), h(-18 - 10 * W, 23 - 5 * W)], w: 5, d: 0.36, end: 0.3 }, { p: [h(-1, 2), h(-5 - 2 * W, 13), h(-9 - 7 * W, 25 - 2 * W)], w: 4.4, d: 0.3, end: 0.3 }, { p: [h(-13, -1), h(-18 - 4 * W, 9 - W), h(-20 - 11 * W, 18 - 6 * W)], w: 4, d: 0.28, end: 0.4 }, { p: [C(-17, 3), C(-8, 8), C(1, 8)], w: 4, d: 0.26 }, { p: [C(16, 1), C(11, 6), C(7, 6)], w: 3.4, d: 0.24 }, { p: [C(-6, -11), C(-9, -2)], w: 3, d: 0.2 }] });
  a5Mass([['p', a5Sp([[hem.x, hem.y, 1], h(-14 - 8 * W, 24.4 - 3 * W), [hem2.x, hem2.y, 1], h(-6 - 7 * W, 29 - 1.8 * W), h(-15 - 8 * W, 27.6 - 3.4 * W)], 6), 3, 0.5]], R.lining, { dir: 0.2, len: 5, grain: 0.2, amb: 0.16 }); prPart();
  a5Ln([[hem.x + 1.5, hem.y - 0.5], h(-14 - 8 * W, 22.6 - 3 * W), [hem2.x - 1, hem2.y - 1.4]], R.coat.t[5]);
  // toggles of whalebone, the rope he wears for a belt with its two ends flying, a patch
  for (const y of [-5, 1.5, 8]) { const q = C(8.6 + y * 0.02, y); a5Ln([clbOff(q, -4.5, -0.6), clbOff(q, 4, 0.4)], R.coat.t[0], false); prPart(); prCap(clbOff(q, -2.2, -0.9), clbOff(q, 1.8, 0.8), 1.0, 0.9, R.bone); }
  { const a = h(-15.5, -4.5), b = h(-3, -0.6), c = h(9, -3.4); a5Rope([a, b, c], 1.7, R.rope, 3.4); const k = h(6, -2); a5Rope([k, h(1 - 3 * W, 6), h(-3 - 7 * W, 10 + sw), h(-7 - 10 * W, 9)], 1, R.rope); a5Rope([k, h(3 - 2 * W, 9), h(-2 - 5 * W, 17)], 1, R.rope); prPart(); prEll(k, 2.7, 2.3, R.rope); prDot(k, R.rope.t[0]); }
  // the collar's inside, his hair blowing out behind, his face, the collar's front up to his eyes, the string, the hat
  const N = clbFrame(G.hd, p.cl * 0.4 + p.tip * 0.4), hd = G.hd;
  a5Mass([['p', a5Sp([N(-14, 12), N(-15.5, 1), N(-12, -5), N(-2, -6), N(9, -5), N(14, 0), N(12, 12)], 6), 6, 0.5]], R.fleece, { dir: 1.5, len: 4, wid: 1.6, grain: 0.36, amb: 0.02, gain: 0.46, seed: 3, at: hd });
  for (const [x, y, L, a, s] of [[-7, -3, 17, 176, 1], [-7, 0, 14, 166, 2], [-6, 3, 11, 152, 3], [-8, -5, 12, 188, 4]]) { const o = N(x, y), P = [o]; for (let j = 1; j <= 4; j++) { const u = j / 4, g = (a + 16 * Math.sin(u * 3 + s + p.tm)) * D2R; P.push({ x: o.x + Math.cos(g) * L * u * (0.7 + 0.3 * W), y: o.y + Math.sin(g) * L * u * 0.8 + 2 * u }); } a5Ribbon(P, 2.3, R.hair, { W: u => 1 - 0.8 * u, end: 0, ph: s }); }
  a5Map(WHL_ROWS, WHL_FACE, hd.x, hd.y, 9, 5, p.tip);
  a5Mass([['p', a5Sp([N(-15, 14), N(-16.5, 4), [N(-15.5, -2).x, N(-15.5, -2).y, 1], N(-8, 3.8), N(2, 5.6), N(8, 4.2), [N(14.5, -1).x, N(14.5, -1).y, 1], N(15.5, 6), N(12, 14.5), N(0, 16)], 6), 6, 0.8]], R.coat, { dir: 1.5, len: 8, wid: 1.8, grain: 0.16, amb: 0.12, gain: 0.62, seed: 5, at: hd, folds: [{ p: [N(4.5, 7.6), N(5.4, 11), N(4, 16)], w: 3.4, d: 0.36, end: 0.2 }, { p: [N(-13, 1), N(-8, 8), N(0, 13)], w: 3.6, d: 0.28 }, { p: [N(13, 2), N(10, 8), N(7, 12)], w: 3, d: 0.22 }] });
  a5Ln([N(-14.4, -1), N(-8, 4.4), N(2, 6.2), N(8, 4.8), N(13.6, -0.2)], R.coat.t[5]);
  { const kn = N(3.4, 14); prPart(); prNoRim(); for (const q of [N(-11, -4), N(12, -4)]) prLine(q, kn, R.bone.t[2]); prLine(kn, clbOff(kn, -3 - W, 5), R.bone.t[2]); prLine(kn, clbOff(kn, 1 - W, 6), R.bone.t[1]); prPart(); prEll(kn, 1.4, 1.2, R.bone); }
  whlHat(p, G);
  // the near arm and the harpoon in its fist; in the other, the line, coiled
  if (!p.thr) {
    const c = G.hL, u = castAt(c, 90); for (let i = 0; i < 3; i++) a5Rope(Array.from({ length: 13 }, (_, k) => { const a = k / 12 * TAU - 1.57; return [c.x + 0.6 + (i - 1) * 1.7 + Math.cos(a) * (6 - i * 0.9), c.y + 9.5 + i * 0.8 + Math.sin(a) * (10 - i * 0.6)]; }), 0.95, R.rope); a5Rope([[c.x + 2, c.y + 15], [c.x + 8, c.y + 22], [c.x + 16, c.y + 24], [nose.x - 2, nose.y - 1]], 0.85, R.rope); a5Palm(c, 90, R.skin, 0.98, -1); a5Grip(c, 90, R.skin, 0.98, -1, 1);
    arm(G.sR, G.eR, G.hR, R.coat, false); a5Palm(G.hR, p.wa, R.skin, 1.08, -1); whlHarpoon(p, G, 2); a5Grip(G.hR, p.wa, R.skin, 1.08, -1, 1);
  } else { whlHarpoon(p, G, 2); arm(G.sR, G.eR, G.hR, R.coat, false); a5Hand(G.hR, 8, R.skin, 1.12, [[-20, 6.8], [-6, 8], [8, 7.6], [22, 6], [-58, 5]]); }
  whlWave(p, G, true); whlTow(p, nose); a5Dissolve(1, 11, 5); a5Light();
}
// Morning Throw: the air it goes through, drawn out into one long leaf with the harpoon at the point of it, and the rope singing after
function whlThrow(p, G) {
  const w = G.w, K = G.K, T = A5FOAM.t, S = A5SEA.t, R = WHL;
  for (const [o, u0, u1, c] of [[-7, 0.42, 0.78, 3], [6, 0.5, 0.9, 4], [-11, 0.6, 0.74, 2], [10, 0.34, 0.5, 2]]) for (let u = u0; u < u1; u += 0.004) { const q = w(lerp(K(66), K(-86), u), o); a5Sm(q.x, q.y, T[c]); }
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 260; i++) { const u = i / 259, k = lerp(K(66), K(-86), u), o = (3 + 15 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 1.1)) * s, th = (1 + 5.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1)) * (s < 0 ? 1.15 : 0.85); for (let q = 0; q <= th; q += 0.6) { const z = q / th, st = hash2(Math.floor(q), s + 3, 2); if (u > 0.45 + 0.5 * st) continue; const c = w(k, o - q * s); a5Sm(c.x, c.y, z < 0.26 ? T[4] : z < 0.5 ? T[3] : z < 0.75 ? T[1] : S[4]); } }
  const a = w(K(-44)), n = G.hd; a5Rope([a, [a.x - 5, a.y - 9], [a.x + 7, a.y - 20], [a.x + 19, a.y - 34], [a.x + 9, a.y - 45], [a.x - 7, a.y - 38], [n.x - 3, n.y - 29], [n.x - 20, n.y - 37], [n.x - 37, n.y - 26], [n.x - 43, n.y - 7], [n.x - 49, n.y + 6], [n.x - 61, n.y + 13], [n.x - 70, n.y + 24]], 1.15, R.rope); whlHarpoon(p, G, 1);
}
A5.whaler = { name: 'The Whaler', line: 'Act 1. Fifty, broad, barefoot on an old cabin door.', move: 'Morning Throw', poses: WHL_POSES, hit: 'throw', draw(p, st) { whlPaint(p); sprKeep(st, true, null); return st; } };
