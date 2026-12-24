'use strict';
// THE KEEPER, drawn (area 5 act 3's boss, plan 77 section 5.3; the first look was tools/area5looks/keeper.js, and this is that body with its fixed numbers turned into pose numbers). Sixty-five, tall, stooped
// from doorways, with the legs of a mountain goat. A white uniform jacket with one button wrong, a blue cap, round spectacles that catch the light and hide his eyes, elastic bands on his sleeves, slippers so as
// not to scratch the brass, his keys, a yellow duster. He fights with the winding crank: an iron handle taller than he is with a brass socket on one end. Every name starts with kpr. The brush is a5-kit.js.
//
// Pose words (pixels from the floor under him, x+ toward the party; degrees, 0 at the party, -90 up):
//   hx hy his hips     cx cy cl  the middle of his chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted (fft fbt: up on its toes)     tip  his head's nod
//   rx ry lx ly  the near and the far hand     er el  which way the elbows bend     two  the far hand's on the crank too, this far along it from the near one (0: it's free)
//   wa wk  which way the crank's brass end points, and how far along it the near hand is     cs  which side its handle sticks out     dst  the duster in his far hand     wind  how far the cloth is blown back
//   cr  0 the crank's in his hands, 1 it's on his back, 2 it's in the ring in the floor and he's turning it (gx gy: where the grip is), 3 it isn't with him
//   cup  1 a cup in his near hand, 2 the kettle in the far one as well     cap  0 it's in his far hand     sp  0 his spectacles are in his far hand, 2 two pairs     sit  sitting

const KPR = {
  white: a5R(['#1e2844', '#3e4e74', '#7284aa', '#a8b8d2', '#dce4f0', '#fffdf4']), whiteF: a5R(['#161e36', '#2c3a5c', '#4c5e84', '#7686a8', '#a4b2cc']), navy: a5R(['#060814', '#0e1428', '#1a2444', '#2c3c68', '#4c649c', '#90acdc']), navyF: a5R(['#04060e', '#0a0e1e', '#121a32', '#1e2a4c', '#30406c']),
  cap: a5R(['#0a1230', '#162658', '#264488', '#3c6cc0', '#74a4ec', '#d4e8ff']), skin: a5R(['#4c2824', '#8c5444', '#c48468', '#e8b490', '#ffdcb8']), hair: a5R(['#3c4460', '#7480a0', '#b4c0d8', '#ecf0f8', '#ffffff']),
  iron: a5R(['#080a12', '#181c2c', '#30384e', '#54607c', '#94a4c0', '#e8f0fc']), brass: a5R(['#341a04', '#74440c', '#b8801c', '#f0bc3c', '#ffeca4', '#ffffff']), wood: a5R(['#200c08', '#4c2010', '#803c1c', '#b86c34', '#ecac64']),
  slip: a5R(['#2c0610', '#641420', '#a82834', '#e0504c', '#ffa07c']), fleece: a5R(['#5c5048', '#a4907c', '#dccab0', '#fff4e0']), dust: a5R(['#5c3808', '#a8700c', '#e8ac24', '#ffdc64', '#fff8c0']), band: a5R(['#0c0a12', '#241c28', '#48303c', '#80505c']),
};
const KPR_POSES = {}; {
  const I = Object.assign({}, EDG_STAND, { hx: -6, hy: -52, cx: 1, cy: -70, cl: 19, ff: 11, ffu: 0, fft: 0, fb: -11, fbu: 0, fbt: 0, nx: 4, ny: -7, tip: 4, rx: 35, ry: -69, lx: 35, ly: -50, er: 1, el: 1, two: 0, wa: 87, wk: -11, cs: -1, dst: 1, wind: 0.3, cr: 0, gx: 35, gy: -72, cup: 0, cap: 1, sp: 1, sit: 0 });
  const P = KPR_POSES, W = (n, o, f = I) => (P[n] = Object.assign({}, f, o)), B = Object.assign({}, I, { cl: 10, dst: 0, cs: 1 }), D = (n, o, f = B) => W(n, o, f), N = Object.assign({}, B, { cr: 1, cl: 14 });
  W('idle', {}); D('guard', { hx: -3, hy: -47, cx: 3, cy: -66, cl: 12, ff: 19, fb: -17, rx: 12, ry: -58, wa: -46, wk: -18, two: 17, tip: 2 });
  D('hurt', { hx: -5, hy: -47, cx: -9, cy: -65, cl: -14, ff: 17, ffu: 5, fb: -10, tip: -12, rx: 6, ry: -82, wa: -116, wk: -6, lx: 20, ly: -76, wind: 0.8 }); D('daze', { hx: -6, hy: -45, cx: 6, cy: -61, cl: 36, ff: 15, fb: -15, tip: 20, rx: 33, ry: -56, wa: 88, wk: 1, two: -12, cs: -1 });
  // ---- having people in
  W('talk', { cl: 15, lx: 32, ly: -70, dst: 0, tip: 0, wa: 88 }); W('wipe', { cl: 30, cx: 7, cy: -66, hx: -8, lx: 42, ly: -44, tip: 14, rx: 34 }); D('show', { rx: 24, ry: -60, lx: 30, ly: -80, tip: 8 }, N); D('read', { rx: 23, ry: -74, lx: 31, ly: -74, tip: 14, sp: 2, cl: 18 }, N); D('capOff', { cap: 0, rx: 16, ry: -58, lx: 24, ly: -56, tip: 12, cl: 20 }, N);
  D('sit', { hx: -8, hy: -20, cx: -2, cy: -38, cl: 16, ff: 26, fb: 14, rx: 20, ry: -30, lx: 24, ly: -30, tip: 6, sit: 1, wind: 0, cs: -1 }, N); D('sitW', { rx: 14, ry: -44, lx: 19, ly: -43, sp: 0, dst: 0, tip: 16, cl: 20 }, P.sit); D('sitW2', { lx: 22, ly: -47 }, P.sitW); D('sitL', { rx: 16, ry: -36, lx: 24, ly: -60, sp: 0, tip: 4, cl: 8 }, P.sit);
  // ---- winding: both hands on the grip, and round it goes
  D('wd1', { cr: 2, gx: 49, gy: -72, cl: 34, cx: 12, cy: -65, hx: 0, hy: -48, ff: 17, fb: -19, fbt: 4, tip: 4, wind: 0.6 }); D('wd2', { gx: 35, gy: -66, cl: 28, cx: 6, cy: -62, hy: -45, hx: -4 }, P.wd1); D('wd3', { gx: 21, gy: -72, cl: 9, cx: -2, cy: -66, hx: -9, hy: -48, tip: 8 }, P.wd1); D('wd4', { gx: 35, gy: -78, cl: 18, cx: 4, cy: -70, hx: -4, hy: -51 }, P.wd1); D('wind', {}, P.wd1);
  D('bkA', { gx: 26, gy: -74, cl: -4, cx: -5, cy: -67, hx: -8, hy: -50, ff: 12, ffu: 26, fb: -10, tip: 6 }, P.wd1); D('bkB', { gx: 24, gy: -74, cl: -14, cx: -10, cy: -66, hx: -9, hy: -49, ff: 32, ffu: 6, fb: -13, tip: 8, wind: 1 }, P.wd1);
  // ---- Crank: low and behind him, up off the floor, right over, and down
  D('crA', { cs: -1, hx: -8, hy: -43, cx: -6, cy: -60, cl: 0, ff: 22, fb: -20, rx: -13, ry: -46, wa: 148, wk: -34, two: -10, tip: 4 }); D('crA2', { hx: -11, cx: -11, cl: -7, rx: -18, ry: -49, wa: 160, ffu: 4, tip: 6 }, P.crA); D('crB', { hx: 10, hy: -40, cx: 18, cy: -56, cl: 24, ff: 36, fb: -23, fbt: 8, rx: 42, ry: -41, wa: 23, wk: -34, two: 13, wind: 1.3, tip: 6 });
  D('crC', { hx: 9, hy: -45, cx: 15, cy: -64, cl: 6, ff: 33, fb: -17, fbt: 7, rx: 42, ry: -76, wa: -54, wk: -34, two: 14, tip: -10, wind: 1.4 }); D('crC2', { hx: 0, hy: -47, cx: 2, cy: -67, cl: -6, ff: 28, fb: -15, rx: 18, ry: -96, wa: -106, wk: -34, two: -10, tip: -8, wind: 0.6 }); D('crD', { hx: 10, hy: -38, cx: 21, cy: -53, cl: 34, ff: 37, fb: -25, fbt: 9, rx: 45, ry: -38, wa: 24, wk: -34, two: 12, wind: 1.5, tip: 8 }); D('crE', { hy: -36, cy: -50, cl: 40, rx: 42, ry: -34, wa: 28, wind: 0.8 }, P.crD);
  D('crF', { hx: 14, cx: 26, cl: 36, rx: 50, ry: -48, wa: 9, ff: 42, fb: -28 }, P.crD); D('crG', { hx: -1, hy: -47, cx: 5, cy: -65, cl: 14, ff: 18, fb: -14, rx: 25, ry: -66, wa: -28, wk: -24, two: 15, tip: 6 });
  D('ovA', { hx: -6, hy: -46, cx: -5, cy: -65, cl: -7, ff: 20, fb: -16, rx: 6, ry: -97, wa: -132, wk: -34, two: -9, tip: 4 }); D('ovA2', { hx: -10, hy: -45, cx: -10, cl: -15, rx: 0, ry: -99, wa: -152, ffu: 6, tip: 8 }, P.ovA);
  D('swA', { cs: -1, hx: -4, hy: -44, cx: -2, cy: -61, cl: 8, ff: 24, ffu: 6, fb: -22, fbu: 8, rx: -10, ry: -58, wa: 170, wk: -34, two: -9, wind: 1 }); D('swB', { rx: 43, ry: -46, wa: 18, cl: 28 }, P.crB); D('swC', { hx: 12, hy: -42, cx: 19, cy: -58, cl: 20, ff: 30, fb: -26, fbu: 8, rx: 34, ry: -78, wa: -78, wk: -34, two: 12, wind: 1.6 });
  // ---- running, with it over his shoulder: goat's legs
  D('rn1', { cs: -1, hx: 0, hy: -45, cx: 8, cy: -62, cl: 31, ff: 30, ffu: 8, fb: -28, fbu: 16, rx: -4, ry: -62, er: 1, wa: 172, wk: -8, lx: -6, ly: -44, el: -1, wind: 1.3, tip: 0 }); D('rn2', { hy: -42, ff: 9, ffu: 0, fb: -16, fbu: 28, lx: 8, ly: -46 }, P.rn1); D('rn3', { ff: -28, ffu: 16, fb: 30, fbu: 8, lx: 30, ly: -58, el: 1 }, P.rn1); D('rn4', { hy: -42, ff: -16, ffu: 28, fb: 9, fbu: 0, lx: 14, ly: -48 }, P.rn1); D('rnE', { cs: -1, hx: -4, hy: -40, cx: -8, cy: -57, cl: -12, ff: 28, fb: -10, rx: -12, ry: -64, wa: 176, wk: -8, lx: 20, ly: -74, wind: -0.4 });
  D('kkA', { cs: -1, hx: 0, hy: -48, cx: -5, cy: -65, cl: -8, ff: 16, ffu: 36, fb: -8, fbu: 12, rx: -22, ry: -64, wa: 176, wk: -8, lx: 14, ly: -76, wind: 1 }); D('kkB', { cs: -1, hx: -2, hy: -49, cx: -14, cy: -62, cl: -34, ff: 48, ffu: 24, fb: -12, fbu: 24, rx: -30, ry: -60, wa: 186, wk: -8, lx: -4, ly: -88, tip: 10, wind: 1.6 }); D('kkB2', { ff: 46, ffu: 32, cl: -42, cy: -60, cx: -17, fb: -6, fbu: 14, ly: -80 }, P.kkB); D('kkC', { cs: -1, hx: 2, hy: -40, cx: 6, cy: -57, cl: 18, ff: 24, fb: -16, rx: -10, ry: -56, wa: 174, wk: -8, lx: 22, ly: -58, wind: 0.8 });
  // ---- Brass Polish: a rub and a flash
  W('poA', { cl: 16, cs: 1, rx: 14, ry: -56, wa: -24, wk: -14, two: 26, tip: 12 }); W('poB', { two: 38, cl: 20, tip: 12 }, P.poA); W('poC', { cl: 6, hy: -50, two: 46, wa: -44, rx: 12, ry: -60, tip: -4 }, P.poA); D('poD', { hx: -9, hy: -43, cx: -11, cy: -61, cl: -6, ff: 20, fb: -18, rx: -22, ry: -60, wa: 2, wk: -34, two: 17, tip: 4 }); D('poT', { hx: 14, hy: -38, cx: 25, cy: -52, cl: 36, ff: 41, fb: -29, fbt: 9, rx: 48, ry: -42, wa: 16, wk: -35, two: 10, wind: 1.6, tip: 6 });
  // ---- the chain, and the banister
  D('chA', { cr: 2, gx: 22, gy: -74, hy: -51, cl: -2, cx: 0, cy: -70, lx: 22, ly: -108, tip: -14 }); D('chB', { cr: 2, gx: 24, gy: -70, hy: -40, cl: 30, cx: 8, cy: -56, lx: 34, ly: -40, ff: 20, fb: -20, tip: 8, wind: 0.8 }); D('slA', { sit: 1, hx: 0, hy: -5, cx: 2, cy: -25, cl: 8, ff: 24, ffu: -16, fb: 14, fbu: -20, rx: 14, ry: -14, wa: 177, wk: -8, two: -17, tip: 6, wind: -1.2 }); D('slB', { cx: -5, cl: -12, rx: 4, ry: -17, wa: 173, tip: 12, ff: 28, ffu: -8 }, P.slA);
  D('jpA', { hx: 0, hy: -48, cx: 4, cy: -66, cl: 14, ff: 16, ffu: 18, fb: -8, fbu: 20, rx: 12, ry: -86, wa: -160, wk: -10, two: -14, wind: 1 }); D('ldA', { hx: -2, hy: -32, cx: 6, cy: -48, cl: 30, ff: 20, fb: -20, fbt: 4, rx: 28, ry: -46, wa: 60, wk: 4, two: -14, tip: 6, wind: 0.8 });
  // ---- A Cup of Tea
  D('teA', { cup: 2, rx: 25, ry: -62, lx: 34, ly: -58, tip: 6 }, N); D('teP', { cup: 3, rx: 27, ry: -54, lx: 35, ly: -78, tip: 14 }, N); D('teD', { cup: 2, rx: 20, ry: -84, lx: 28, ly: -52, tip: -10, cl: 6 }, N); D('teO', { cup: 2, rx: 42, ry: -62, lx: 24, ly: -54, tip: 8, cl: 24, cx: 6 }, N);
  // ---- up at the top
  D('puA', { hx: -4, hy: -45, cx: 6, cy: -61, cl: 30, ff: 18, fb: -24, fbt: 5, rx: 36, ry: -74, lx: 40, ly: -84, tip: 0 }, N); D('puB', { hx: 8, hy: -40, cx: 20, cy: -55, cl: 40, ff: 30, fb: -32, fbt: 9, rx: 50, ry: -72, lx: 54, ly: -80, wind: 0.8 }, P.puA); D('dgA', { cs: -1, hx: 2, hy: -43, cx: 9, cy: -59, cl: 32, ff: 28, ffu: 4, fb: -26, fbu: 8, rx: -17, ry: -46, wa: 151, wk: -34, two: 0, lx: 30, ly: -60, wind: 1.3 }); D('dgC', { hy: -41, ff: 8, fb: -6, fbu: 14, ffu: 0, lx: 6, ly: -48, el: -1 }, P.dgA); D('dgB', { hx: 4, cx: 9, cl: 16, cy: -60, rx: -6, ry: -44, wa: 118, two: -9, ff: 32, fb: -20 }, P.dgA);
  D('drA', { rx: 40, ry: -62, lx: 36, ly: -58, cl: 26, cx: 6 }, N); D('drB', { hx: -8, hy: -44, cx: -10, cy: -61, cl: -14, ff: 20, ffu: 3, fb: -18, rx: 18, ry: -60, lx: 22, ly: -58, wind: -1.6, tip: 10 }, N); D('stA', { hx: -6, hy: -42, cx: 10, cy: -54, cl: 48, ff: 20, fb: -18, fbt: 4, rx: 40, ry: -58, wa: 80, wk: -2, cs: -1, lx: 24, ly: -78, tip: 4, wind: -1.8 }); D('stB', { hx: -4, hy: -44, ff: 2, fb: -4, fbu: 6, rx: 36, wa: 88, wind: -2.2 }, P.stA);
  W('awe', { cl: 2, cx: -1, cy: -71, hx: -4, hy: -52, tip: -16, dst: 0, rx: 33, ry: -58, wk: -1, lx: 12, ly: -46, wind: 0 }); D('spA', { sp: 0, rx: 15, ry: -62, lx: 21, ly: -61, tip: 12, cl: 16, dst: 0 }, N); D('spB', { lx: 24, ly: -66 }, P.spA); D('caA', { cl: 2, cx: -2, tip: -8, lx: 24, ly: -96, rx: 33, ry: -60, wa: 88, wk: -3, cs: -1 }); D('caB', { lx: 27, ly: -94, tip: 4, cl: 6 }, P.caA); D('cnA', { rx: 20, ry: -104, lx: 22, ly: -92, cl: -2, cx: 0, tip: -4 }, N); D('cnB', { ff: 22, ffu: 14, fb: 2, fbu: 10, hy: -54, cx: 6, cy: -73, cl: 8 }, P.cnA); D('slpA', { hx: 2, hy: -40, cx: 14, cy: -55, cl: 46, ff: 32, fb: -18, rx: 40, ry: -38, lx: 46, ly: -44, tip: 14, wind: 1 }, N); P.slpA.cr = 3; D('hang', { rx: 4, ry: -108, lx: 12, ly: -106, hx: -6, hy: -56, cx: 0, cy: -74, cl: -8, ff: 4, ffu: 6, fb: -20, fbu: 14, wind: 2.4, tip: 4 }, N);
}
const KPR_FACE = a5Pal({ h: '#3c4460', H: '#7480a0', J: '#b4c0d8', N: '#ffffff', a: '#5c3028', s: '#a86850', S: '#dca080', T: '#ffd4ac', b: '#cc7c64', q: '#f0a88c' });
const KPR_ROWS = [
  '..HJJhasSSSSSSSs....',
  '.HJNJhasSSSSSSSSs...',
  '.HJNJhaSJNNNJSJNNN..',
  '.HJJNhaSSJJJSSSJJS..',
  '.hJNJhasSSSSSSSSSS..',
  '.hHJNJaaSSSSSSSTSSs.',
  '.hHJNJasSSSSSSSTTSSs',
  '..hJNNJasSSSSSSTTTSS',
  '..hHJNJasbqSSSbbTTTs',
  '...hJNJasSSJNNJbbbs.',
  '...hHJJasJNNNNNNNNJ.',
  '....hhasJNNNNNNNNNNJ',
  '.....aasJNNJJhJJNNNJ',
  '.....aasJJhssSSshJJh',
  '......aasSSSSSSSs...',
  '.......aassSSSSs....',
  '.........aasss......'];

function kprRig(p) {
  let { ff, fb, ffu, fbu } = p, hy = p.hy; if (p.wg > 0.05 && !(p.sit > 0.5)) { const a = p.wk0 * TAU, g = p.wg; ff = lerp(ff, 19 * Math.cos(a), g); fb = lerp(fb, -19 * Math.cos(a), g); ffu = lerp(ffu, 10 * Math.max(0, -Math.sin(a)), g); fbu = lerp(fbu, 10 * Math.max(0, Math.sin(a)), g); hy += 2 * Math.abs(Math.cos(a)) * g; }
  const C = clbFrame({ x: p.cx, y: p.cy + hy - p.hy }, p.cl), G = { C, H: { x: p.hx, y: hy } }, L = (hx, f, u) => a5Ik([p.hx + hx, hy], [f, -4 - u], 25, 25.4, -1); [G.kF, G.aF] = L(2, ff, ffu + p.fft); [G.kB, G.aB] = L(-2, fb, fbu + p.fbt);
  G.sR = C(-6.5, -9); G.sL = C(8, -9); let R = [p.rx, p.ry], Q = [p.lx, p.ly]; if (p.cr > 1.5 && p.cr < 2.5) { R = [p.gx, p.gy]; if (p.lx === KPR_POSES.wd1.lx && p.ly === KPR_POSES.wd1.ly) Q = [p.gx + 1, p.gy + 6]; }
  [G.eR, G.hR] = a5Ik(G.sR, R, 18.5, 18, p.er > 0 ? 1 : -1); G.w = castAt(G.hR, p.wa); G.K = k => k - p.wk; if (Math.abs(p.two) > 3 && p.cr < 0.5) { const q = G.w(p.two); Q = [q.x, q.y]; } [G.eL, G.hL] = a5Ik(G.sL, Q, 17.5, 17, p.el > 0 ? 1 : -1); G.n = C(2, -14); G.hd = { x: G.n.x + p.nx, y: G.n.y + p.ny };
  if (p.cr > 1.5 && p.cr < 2.5) { G.w = castAt({ x: KPR_SOCK, y: -17 }, 90); G.K = k => k; } else if (p.cr > 0.5 && p.cr < 1.5) { const st = p.sit > 0.5; G.w = castAt(C(-9, -2), st ? -84 : -62 + p.cl); G.K = k => k + (st ? 20 : 0); } G.tip = G.w(G.K(57)); return G;
}
// the crank. Its shaft from the bend at one end to the brass socket at the other; past the bend an arm, and on the arm a wooden grip that turns
function kprCrank(p, G) {
  const inn = p.cr > 1.5 && p.cr < 2.5, u = G.w, K = G.K, R = KPR, s = inn ? (Math.abs(p.gx - KPR_SOCK) < 3 ? 0.14 : -(p.gx - KPR_SOCK) / 21) : p.cs, g = Math.atan2(u(1).y - u(0).y, u(1).x - u(0).x), a = K(-45), b = inn ? 8 : K(46), z = 21 * s;
  a5Mass([['c', u(a - 1, z), u(a - 19, z), 2.7, 3.2]], R.wood, { dir: g, len: 7, wid: 1.2, grain: 0.24, amb: 0.2, seed: 3 }); a5Mass([['c', u(a - 20.5, z), u(a - 21, z), 2.5, 2.3]], R.brass, { grain: 0, amb: 0.2 }); a5Mass([['c', u(a - 1.4, z - 2.4), u(a - 1.4, z + 2.4), 1.4, 1.4]], R.brass, { grain: 0, amb: 0.2 });
  a5Mass([['c', u(a, 0), u(a, z), 3.4, 2.7]], R.iron, { dir: g + 1.57, len: 9, grain: 0.2, amb: 0.12, gain: 0.66, seed: 5 }); a5Mass([['c', u(a, 0), u(b, 0), 2.3, 2.5]], R.iron, { dir: g, len: 13, wid: 1.1, grain: 0.24, amb: 0.12, gain: 0.68, seed: 2, at: u(0) });
  a5Mass([['c', u(a, 0), u(a, 0), 4.7, 4.7]], R.iron, { grain: 0.1, amb: 0.14, gain: 0.66 }); prPart(); prEll(u(a, 0), 1.9, 1.9, R.brass); prPart(); prEll(u(a, z), 2, 2, R.brass);
  for (const k of inn ? [-32] : [-32, 26, 30]) a5Mass([['c', u(K(k), -3), u(K(k), 3), 1.25, 1.25]], R.brass, { grain: 0, amb: 0.18 }); if (inn) return;
  a5Mass([['c', u(b - 1, 0), u(b + 4, 0), 3.4, 4.8], ['c', u(b + 4, 0), u(b + 10, 0), 5.2, 5.0]], R.brass, { dir: g + 1.4, len: 4, grain: 0.1, amb: 0.14, gain: 0.7 }); a5Mass([['c', u(b + 1.4, -4.4), u(b + 1.4, 4.4), 1.2, 1.2]], R.brass, { grain: 0, amb: 0.3 }); a5Mass([['c', u(b + 12.6, -4.6), u(b + 12.6, 4.6), 1.9, 1.9]], R.brass, { grain: 0, amb: 0.24 }); a5Ln([u(b + 13.8, -2.4), u(b + 13.8, 2.4)], R.brass.t[0], false); a5Ln([u(b + 5, 1.8), u(b + 11, 1.8)], R.brass.t[1], false);
}
const kprSleeve = (s, e, h, M, r, o = {}) => {
  if (o.rag) { a5Mass([['c', s, e, r * 0.8, r * 0.62], ['c', e, h, r * 0.6, r * 0.46]], KPR.skin, { grain: 0.1, amb: o.amb ?? 0.14 }); a5Mass([['c', s, clbMix(s, e, 0.5), r, r * 1.02]], M, { dir: 1, len: 5, grain: 0.2, amb: o.amb ?? 0.14 }); return; }
  a5Mass([['c', s, e, r, r * 0.92], ['c', e, clbMix(e, h, 0.76), r * 0.92, r * 0.72]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.12, at: s, seed: o.seed || 3, amb: o.amb ?? 0.14, folds: [{ p: [clbOff(clbMix(s, e, 0.84), -r, 0), clbOff(e, r * 0.7, 1)], w: 2.8, d: 0.24, sp: false }, { p: [clbOff(clbMix(e, h, 0.34), -r, -1), clbOff(clbMix(e, h, 0.44), r * 0.5, 1)], w: 2.4, d: 0.2, sp: false }] });
  { const g = Math.atan2(e.y - s.y, e.x - s.x) / D2R, u = castAt(clbMix(s, e, 0.42), g); for (const [k, c] of [[-0.6, KPR.slip.t[1]], [0.3, KPR.slip.t[2]]]) a5Ln([u(k, -r * 0.9), u(k + 0.8, 0), u(k, r * 0.9)], c, false); }          // (the elastic band)
  const u = castAt(clbMix(e, h, 0.72), Math.atan2(h.y - e.y, h.x - e.x) / D2R), w = r * 0.78; a5Mass([['c', u(0, -w), u(0, w), 2.1, 2.1]], M, { grain: 0, amb: 0.26 }); a5Ln([u(2, -w), u(2, w)], KPR.cap.t[2], false); prDot(u(-0.4, 0), KPR.brass.t[4]);
};
const kprSlipper = (a, far, up, s = 1.16, bare = false) => { const f = clbFrame({ x: a.x, y: a.y }, up * 6), R = KPR; if (bare) { a5Mass([['c', f(-2.6 * s, 1.6), f(0, 1.6), 2.3 * s, 2.3 * s], ['c', f(0, 1.6), f(7.4 * s, 2.4), 2.3 * s, 1.7 * s]], R.skin, { grain: 0.06, amb: 0.2 }); return; } a5Mass([['c', f(-2.6 * s, 2), f(0, 1.6), 2.5 * s, 2.6 * s], ['c', f(0, 1.6), f(8 * s, 2.2), 2.7 * s, 2.2 * s]], R.slip, { grain: 0.12, dir: 0.3, len: 4, amb: far ? 0.12 : 0.22 }); a5Mass([['c', f(-2.8 * s, -0.8), f(3 * s, -0.6), 1.4, 1.5]], R.fleece, { grain: 0.4, len: 2, wid: 1, amb: far ? 0.16 : 0.3 }); a5Mass([['c', f(-4 * s, 4), f(9 * s, 4), 0.8, 0.8]], R.fleece, { grain: 0, soft: 0, amb: 0.02 }); };
function kprCap(p, G) {
  const f = clbFrame({ x: G.hd.x, y: G.hd.y }, p.tip - 5), R = KPR;
  a5Mass([['p', a5Sp([f(-11, -8), f(-14.4, -12.4), f(-11, -17), f(-1, -19), f(8, -18.2), f(13.6, -14.4), f(11.6, -8.4)], 6), 6, 0.85]], R.cap, { dir: 0.3, len: 9, wid: 1.8, grain: 0.16, amb: 0.14, at: f(0, 0), folds: [{ p: [f(-12, -12), f(-2, -12.4), f(9, -12.6)], w: 3.4, d: 0.22, end: 0.2 }, { p: [f(-3, -18), f(-7, -13)], w: 3, d: 0.18 }] }); a5Ln([f(-13, -13.6), f(-9, -16.6), f(0, -18), f(8, -17.2)], R.cap.t[4]);
  a5Mass([['p', a5Sp([f(-11.6, -10), f(0, -10.8), f(12, -10), f(12, -5.6), f(0, -6.4), f(-11.4, -5.4)], 5), 3, 0.7]], R.navy, { grain: 0.06, amb: 0.1 }); a5Ln([f(-11, -6.4), f(0, -7.2), f(11.4, -6.4)], R.brass.t[3]);
  a5Mass([['p', a5Sp([f(3, -7), f(12, -7), f(20, -3.4), f(21, -1.4), f(12, -3), f(3, -4)], 5), 2, 0.6]], R.navy, { grain: 0, amb: 0.1, gain: 0.8 }); a5Ln([f(8, -5.8), f(14, -5), f(19, -2.6)], R.navy.t[5]);
  { const q = f(6.4, -10.6); a5Mass([['c', clbOff(q, 0, -1), clbOff(q, 0, 1.2), 2.6, 2.2]], R.brass, { grain: 0, amb: 0.24 }); prDot(clbOff(q, 0, -0.4), R.brass.t[5]); prDot(clbOff(q, 0, 1), R.brass.t[1]); prDot(clbOff(q, -1, 1), R.brass.t[1]); }
}
// two round lenses with the lamp in them (at: where they are when they aren't on him)
function kprSpecs(p, G, at, hot) {
  const f = clbFrame(at || { x: G.hd.x, y: G.hd.y }, at ? 20 : Math.round(p.tip / 6) * 6), B = KPR.brass.t, C = ['#7cc4e4', '#c8f0fc', '#ffffff', '#fff0bc'].map(PK); for (const [x, r] of [[0.6, 3.1], [7.4, 2.7]]) { const c = f(x, 0.2); prPart(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d > r + 0.75) continue; prDot({ x: c.x + i, y: c.y + j }, d > r - 0.25 ? B[i + j > 1 ? 1 : 0] : hot ? C[d < 1.3 ? 2 : 3] : i - j > 1.6 ? C[3] : i - j > -1.2 ? C[2] : i - j > -2.6 ? C[1] : C[0]); } } prPart(); prDot(f(3.6, -0.4), B[1]); if (!at) prLine(f(-3, -0.4), f(-8.4, -1.4), B[1]);
}
const KPR_CHINA = a5R(['#4c5c84', '#94a8cc', '#dce8f4', '#ffffff', '#ffffff']), KPR_COP = a5R(['#30100a', '#7c3018', '#c8603c', '#f4a46c', '#ffe0b8']), KPR_TEA = a5R(['#5c2408', '#a85418', '#e09040']);
function kprCup(q) { a5Mass([['p', a5Sp([clbOff(q, -4.4, -3), clbOff(q, 4.6, -3), clbOff(q, 3.8, 1.6), clbOff(q, 1.6, 3.6), clbOff(q, -1.4, 3.6), clbOff(q, -3.6, 1.6)], 4), 2.4, 0.7]], KPR_CHINA, { grain: 0, amb: 0.34 }); a5Ln([clbOff(q, -4, -1), clbOff(q, 0, -0.4), clbOff(q, 4.4, -1)], KPR.cap.t[3]); a5Ln([clbOff(q, -3.6, -3), clbOff(q, 3.8, -3)], KPR_TEA.t[1], false); a5Ln([clbOff(q, 4.6, -1.8), clbOff(q, 7, -0.6), clbOff(q, 4.2, 1.6)], KPR_CHINA.t[2]); a5Ln([clbOff(q, -4.6, 4.6), clbOff(q, 5, 4.6)], KPR_CHINA.t[2], false); }
function kprKettle(q, a) { const f = clbFrame(clbOff(q, 0, 9), a), R = KPR_COP; a5Mass([['c', f(5, 1), f(13, -5), 2.2, 1.3]], R, { grain: 0, amb: 0.2 }); a5Mass([['p', a5Sp([f(-6, -4.6), f(0, -7), f(6, -4.6), f(8, 2), f(5.4, 6), f(-5.4, 6), f(-8, 2)], 5), 4.4, 0.85]], R, { grain: 0.1, dir: 1.2, len: 4, amb: 0.16 }); prPart(); prEll(f(0, -7.6), 1.4, 1.2, KPR.brass); a5Ln([f(-6, -4), f(-5, -10), f(0, -12), f(5, -10), f(6, -4)], KPR.iron.t[2]); }
function kprPaint(p0) {
  let p = p0; const G = kprRig(p), R = KPR, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [q.x, q.y, c]; p = Object.assign({}, p); const sit = p.sit > 0.5, rag = p.rag > 0.5, cr = Math.round(p.cr), cup = Math.round(p.cup), low = cr === 0 && (p.two > 3 || p.two < -3 ? 1 : 0); prBegin(-134, -196, 152, 34); if (cr === 1) kprCrank(p, G);
  // the back of the jacket, the far arm, his legs
  kprSleeve(G.sL, G.eL, G.hL, R.whiteF, 5, { amb: 0.12, rag });
  for (const [hx, k, a, far, up] of [[2, G.kF, G.aF, 1, 0], [-2, G.kB, G.aB, 0, p.fbt]]) { kprSlipper(a, far, up, 1.16, rag && !!far); a5Limb(h(hx, -1), k, a, 5.8, 4.3, 3.1, far ? R.navyF : R.navy, { amb: far ? 0.1 : 0.14, seed: far ? 2 : 6, len: 14, folds: [{ p: [h(hx + 2, 4), clbOff(clbMix(h(hx, 0), k, 0.7), 1.5, 0), clbOff(k, 2, 2)], w: 2.8, d: 0.22 }, { p: [clbOff(k, -4, 1), clbOff(k, 2, 0)], w: 2.6, d: 0.24, sp: false }, { p: [clbOff(k, 1, 4), clbOff(clbMix(k, a, 0.7), 0.6, 0), clbOff(a, 1, -2)], w: 2.4, d: 0.2 }] }); const u = castAt(a, Math.atan2(a.y - k.y, a.x - k.x) / D2R); a5Mass([['c', u(-3.4, -3.2), u(-3.4, 3.4), 1.6, 1.6]], far ? R.navyF : R.navy, { grain: 0, amb: 0.2 }); }
  // the jacket: white, buttoned one hole out, so that one side of it hangs lower
  const hemB = h(-11 - 5 * W, 18 - 3 * W), hemF = h(10.4, 9.5);
  a5Mass([['p', a5Sp([C(-1, -15), C(-9, -12), C(-13, -3), C(-11.6, 7), pt(h(-9.4, -3)), pt(h(-11.4 - 3 * W, 6 - W)), pt(hemB, 1), pt(h(0, 16.6)), pt(h(5.4, 15), 1), pt(h(5.8, 10), 1), pt(hemF, 1), pt(h(10, -2)), C(12, 8), C(14, -1), C(12, -9), C(7, -14)], 6), 9, 0.86]], R.white, {
    dir: (x, y) => (y > G.H.y - 3 ? 1.9 : 1.75), len: 12, wid: 2.0, grain: 0.12, amb: 0.2, gain: 0.6, at: G.H, seed: 4,
    folds: [{ p: [C(-12, 3), C(-4, 9), C(6, 8)], w: 4, d: 0.26 }, { p: [C(-10, 9), C(-2, 13), h(6, -4)], w: 3.4, d: 0.24 }, { p: [h(-6, 0), h(-8 - 2 * W, 6), h(-8 - 4 * W, 12)], w: 3.6, d: 0.3, end: 0.2 }, { p: [h(0, 0), h(-1 - W, 11)], w: 3, d: 0.24, end: 0.3 }, { p: [C(8.4, 1), C(1, -3), C(-5, -9)], w: 3, d: 0.26 }, { p: [C(8.6, 4), C(3, 2)], w: 2.4, d: 0.2 }] });
  // the front edge, its brass buttons, and the one that is in the wrong hole
  a5Ln([C(8, -13), C(9.4, -6), C(8.6, 2), C(7.4, 9), h(5.2, 0), h(5.2, 14)], R.white.t[1]); a5Ln([h(-10 - 4.4 * W, 16 - 2.8 * W), h(0, 15), h(4.8, 13.8)], R.cap.t[2]); a5Ln([h(6.2, 9), h(9.6, 8.2)], R.cap.t[2]);
  [[7, -10], [7.6, -4.6], [5.0, 1.2], [6.4, 6.6]].forEach(([x, y], i) => { const q = C(x, y); prPart(); prEll(q, 1.35, 1.35, R.brass); if (i === 2) { prLine(clbOff(q, 1.6, -0.4), clbOff(q, 4, -1.4), R.white.t[0]); } }); { const q = h(3.4, 4.4); prPart(); prEll(q, 1.35, 1.35, R.brass); a5Ln([C(10.4, 0), C(12, 0.4)], R.white.t[0], false); }
  // the belt, the keys on their ring, a watch chain across him
  { const b = [h(-10, -2.6), h(-1, -0.6), h(9.4, -2.6)]; for (let i = 0; i < 2; i++) a5Mass([['c', b[i], b[i + 1], 1.9, 1.9]], R.band, { grain: 0.1, amb: 0.16 }); const q = h(5.6, -1.8); prPart(); prEll(q, 2.3, 1.9, R.brass); prDot(q, R.band.t[0]);
    const k = h(-6.4 - W, 3); prPart(); for (let i = 0; i < 16; i++) { const g = i / 16 * TAU; prDot({ x: k.x + Math.cos(g) * 3.1, y: k.y + Math.sin(g) * 3.1 }, R.brass.t[Math.cos(g) > 0 ? 4 : 2]); } for (const [a, l, M] of [[74, 8, R.brass], [98, 10, R.iron], [124, 8, R.brass]]) { const u = castAt({ x: k.x, y: k.y + 2.4 }, a + 14 * W); prPart(); prCap(u(0), u(l), 0.85, 0.75, M); prPart(); prCap(u(l - 1, 0), u(l - 1, 2.2), 0.8, 0.8, M); } }
  // his collar, his face, the spectacles, the cap
  const N = G.n; a5Mass([['p', a5Sp([clbOff(N, -7, 5), clbOff(N, -8.4, -3), clbOff(N, -1, -4), clbOff(N, 8, -2), clbOff(N, 9, 4), clbOff(N, 2, 6)], 5), 3.6, 0.8]], R.white, { grain: 0.08, amb: 0.2, dir: 0.2 }); a5Ln([clbOff(N, -7.6, -2), clbOff(N, 0, -1.4), clbOff(N, 7, -0.4)], R.cap.t[2]);
  a5Map(KPR_ROWS, KPR_FACE, G.hd.x, G.hd.y, 9, 5, p.tip); if (p.sp > 0.5) kprSpecs(p, G, null, p.hot > 0.5); if (p.sp > 1.5) kprSpecs(p, G, clbFrame({ x: G.hd.x, y: G.hd.y }, p.tip)(0, -6), false); if (p.cap > 0.5) kprCap(p, G); else a5Mass([['p', a5Sp([clbOff(G.hd, -10, -5), clbOff(G.hd, -8, -11), clbOff(G.hd, 0, -13.4), clbOff(G.hd, 8, -10), clbOff(G.hd, 9.4, -5)], 5), 4, 0.8]], R.hair, { dir: 0.4, len: 6, grain: 0.26, amb: 0.2 });
  // the crank, and his hands on it (or whatever's in them instead)
  const back = p.two < -3, both = cr === 0 && Math.abs(p.two) > 3; if (cr === 0) { a5Palm(G.hR, p.wa, R.skin, 0.96, both ? 1 : -1); if (both) a5Palm(G.hL, p.wa, R.skin, 0.92, 1); kprCrank(p, G); } if (cr === 2) kprCrank(p, G); void back; void low; void sit;
  if (cup) { kprCup(clbOff(G.hR, 4, -2)); if (cup > 1) kprKettle(G.hL, cup > 2 ? 48 : 4); if (cup > 2) { const q = clbOff(G.hR, 4, -5); a5Ln([clbOff(q, 1, 0), clbOff(q, 1.4, -12)], KPR_TEA.t[2], false); a5Ln([clbOff(q, 0, 0), clbOff(q, 0.4, -10)], KPR_TEA.t[1], false); } }
  if (p.cap < 0.5) kprCap(Object.assign({}, p, { tip: 26 }), { hd: clbOff(G.hL, 0, 12) }); if (p.sp < 0.5) kprSpecs(p, G, clbOff(G.hL, -2, 1), false);
  if (p.dst > 0.5) { const q = G.hL, D = R.dust; a5Mass([['p', a5Sp([clbOff(q, -5, -4), clbOff(q, 1, -6), clbOff(q, 6, -3), clbOff(q, 6.4, 4), pt(clbOff(q, 9, 13), 1), clbOff(q, 3, 10), pt(clbOff(q, -1, 16), 1), clbOff(q, -4, 8), clbOff(q, -6, 2)], 5), 4, 0.8]], D, { dir: 1.5, len: 6, grain: 0.2, amb: 0.16, folds: [{ p: [clbOff(q, 4, 0), clbOff(q, 4, 9)], w: 3, d: 0.3 }, { p: [clbOff(q, -2, 0), clbOff(q, -1, 12)], w: 3, d: 0.26 }] }); a5Grip(clbOff(q, -0.6, -1), p.wa, R.skin, 0.9, -1, 0); } else a5Grip(G.hL, both ? p.wa : cr === 2 ? 90 : 60, R.skin, 0.92, 1, 1);
  a5Grip(G.hR, cr === 0 ? p.wa : cr === 2 ? 90 : 60, R.skin, 0.98, both ? 1 : -1, 1); kprSleeve(G.sR, G.eR, G.hR, R.white, 5.6, { seed: 8, amb: 0.36, rag }); return G;
}
// ---------------------------------------------------------------- on the stage
a5Art('keeper', KPR_POSES, kprPaint, { rim: '#bcdcff', piv: 46, hitY: 58, stride: 46, smooth: { hold: { tip: 0.8 } },
  live(p, q, k) {
    if (p.cr > 0.5 || p.sit > 0.5) { p.cy += 0.7 * Math.sin(q * 1.5) * k; return; }
    // he wipes the shaft, up and down; now and then he stops and has a look at it, and breathes on it, and does that bit again
    const z = q % 10.5, b = (a, c) => smooth(clamp((z - a) / 0.4, 0, 1)) * (1 - smooth(clamp((z - c) / 0.4, 0, 1))), look = b(5.4, 7.2) * k, wipe = (1 - look) * k; p.cy += 0.8 * Math.sin(q * 1.5) * k; p.ry += 0.5 * Math.sin(q * 1.5) * k; p.ly += (7 * Math.sin(q * 3.1) + 3) * wipe; p.lx += 0.8 * Math.sin(q * 3.1) * wipe; p.tip += 9 * look; p.cl += 5 * look; p.cx += 2 * look; p.lx += 4 * look; p.ly -= 13 * look;
  },
  state(v, p, t, a) {
    const F = View.F, u = v.u, S = a && a.sf, s = S ? t - a.t0 : 0; p.wk0 = p.wk; p.wk = p.wkn != null ? p.wkn : p.wk; if (v.kprF !== F) { v.kprF = F; v.kprWd = null; v.kprRag = false; }
    for (const n of ['cr', 'cup', 'cap', 'sp', 'dst', 'sit']) p[n] = Math.round(p[n]);
    // what he does after every turn: into the ring in the floor, twice round
    if (!S && v.kprWd != null && t < v.kprWd + 0.95 && !u.down) { const z = t - v.kprWd, k = smooth(clamp(z / 0.16, 0, 1)) * (1 - smooth(clamp((z - 0.78) / 0.17, 0, 1))), i = Math.floor(z / 0.075), A = KPR_POSES['wd' + (1 + i % 4)], B = KPR_POSES['wd' + (1 + (i + 1) % 4)], f = (z / 0.075) % 1; for (const n in A) if (typeof p[n] === 'number' && typeof A[n] === 'number' && !['fl', 'wk0', 'wg', 'roll', 'hid', 'dz'].includes(n)) p[n] = n === 'cr' ? (k > 0.5 ? 2 : p.cr) : ['cup', 'dst', 'cap', 'sp', 'cs'].includes(n) ? (k > 0.5 ? A[n] : p[n]) : lerp(p[n], lerp(A[n], B[n], f), k); }
    if (S && S.roll) { let r = 0; for (const [x, y, d] of S.roll) r += d * smooth(clamp((s - x) / 0.09, 0, 1)) * (1 - smooth(clamp((s - y) / 0.09, 0, 1))); p.roll = 34 * r * (p.fl > 0.5 ? -1 : 1) * (r < 0 && p.fl > 0.5 ? 1 : 1); }
    if (S && S.hid) for (const [x, y] of S.hid) if (s >= x && s < y) v.alpha = 0; if (S && S.ult && s > S.off) v.kprRag = s > S.back; p.rag = v.kprRag ? 1 : 0; p.hot = S && a.blows.some(b => Math.abs(b.L - t) < 0.14) ? 1 : 0;
    const G = kprRig(p); v.kprE = jgWorld(v, p, G.tip); v.kprH = jgWorld(v, p, G.hR); v.kprL = jgWorld(v, p, G.hL); v.kprHd = jgWorld(v, p, G.hd); v.kprT = jgWorld(v, p, G.w(G.K(-45))); v.kprFt = jgWorld(v, p, G.aF); v.kprP = p; if (v.kprFx) v.kprFx(v, p, t, a, s);
  },
  art: { tall: 122, wide: 60, front: 30, mass: 1.6, camTall: 138, face: { x: 14, y: -92, size: 34 }, hitX: 4, hurt: (h, p) => ({ cl: p.cl - 14, cx: p.cx - 7, hx: p.hx - 3, tip: p.tip - 14, ry: p.ry - 4, ffu: p.ffu + 3 }) } });
