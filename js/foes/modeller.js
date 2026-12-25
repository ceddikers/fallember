'use strict';
// THE MODEL MAKER, drawn (area 5 act 2's optional boss, plan 77 section 6.2; the first look was tools/area5looks/modelmaker.js, and this is that body with its fixed numbers turned
// into pose numbers). Neat, about forty, in a clean white coat with tiny drawers sewn all over it; a headband with seven lenses that click down one after another; tweezers as long as swords.
// Once everybody's in the bottle she's outside it, and what's in here with you is whichever tool she has come in down the neck with (p.gt). Every name starts with mdl. The brush is a5-kit.js.
//
// Pose words (pixels from the floor under her, x+ toward the party; degrees, 0 at the party, -90 up):
//   hx hy hips     cx cy cl  the middle of her chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted     tip  the head's nod
//   rx ry lx ly  the near and far hand     er el  which way the elbows bend     ta tb  which way the near and the far tweezers point (tw2 1: a pair in that hand too)     to  how far they're open
//   it  what's in the near hand: 0 the tweezers, 1 a sanding block (both hands), 2 a brush, 3 the big lens, 4 a key, 5 nothing     bt  the bottle in the far hand, and how big     dn  how many lenses are down     wind  the coat blown back
//   gt  1 the tweezers, 2 the brush, 3 the block, 4 the lens, 5 the thread, all as big as trees: the end of it is at gx gy, go is how far it's open. nkx nky: where the neck of the bottle is
//   ck  1: the cork, from the inside, and ckx how far it's been pushed out

const MDL = {
  sand: a5R(['#2c1408', '#6c3818', '#a4602c', '#cc8c4c', '#f0c484']), hairB: a5R(['#1c100c', '#4c3024', '#84583c', '#bc9060', '#ecd0a0']),
  white: a5R(['#1c3040', '#3c5c6c', '#7498a4', '#b0ccd0', '#e4f2ec', '#ffffff']), whiteF: a5R(['#14242f', '#2c4654', '#54747f', '#84a4a8', '#b4ccc8']), glass: a5R(['#062c30', '#0c5450', '#1c8c78', '#48c8a0', '#a8f8d0', '#ffffff']), lens: a5R(['#0c4c50', '#1c8c84', '#4cd0b4', '#a4fce0', '#f0fffc', '#ffffff']),
  brass: a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']), steel: a5R(['#0c1826', '#2c4458', '#6088a0', '#a4ccd8', '#ecfcff', '#ffffff']), skin: a5R(['#1c0c0c', '#401e18', '#6c3828', '#98563a', '#c48454', '#eebc84']), hair: a5R(['#080c18', '#141e34', '#263a58', '#46688c', '#8cbcd4']),
  black: a5R(['#04060a', '#0c121a', '#1c2832', '#384c5c', '#7898a4']), wood: a5R(['#1c0c08', '#442010', '#783c1c', '#b06c34', '#e8b068']), sail: a5R(['#1c5054', '#4c8c84', '#94c0a4', '#dce4c0', '#fffcdc', '#ffffff']), hull: a5R(['#140a0c', '#34181a', '#60302a', '#98583c', '#d89c60']), cork: a5R(['#5c3820', '#a87448', '#dcb07c', '#fce4b8']), lamp: a5R(['#c06818', '#ffc040', '#fff4a8', '#ffffff']),
};
const MDL_POSES = {}; {
  const I = Object.assign({}, EDG_STAND, { hx: -1, hy: -43, cx: 0, cy: -62, cl: 0, ff: 7, ffu: 0, fb: -7, fbu: 0, tip: 12, rx: -15, ry: -47, lx: 25, ly: -48, er: 1, el: 1, ta: 103, tb: 0, tw2: 0, to: 0.4, it: 0, bt: 1, dn: 1, wind: 0, gt: 0, gx: 0, gy: -4, go: 0, ga: 0, nkx: -126, nky: -184, ck: 0, ckx: 0, blk: 0, ox: 0, sit: 0 });
  const P = MDL_POSES, W = (n, o, f = I) => (P[n] = Object.assign({}, f, o)), B = Object.assign({}, I, { bt: 0, lx: 18, ly: -58 }), D = (n, o, f = B) => W(n, o, f);
  W('idle', {}); W('peer', { lx: 21, ly: -62, tip: 5, dn: 2, cl: 2 }); W('proud', { lx: 28, ly: -54, tip: 16, cl: 4, cx: 2 }); D('guard', { hx: -5, hy: -38, cx: -5, cy: -56, cl: -4, ff: 14, fb: -16, rx: 13, ry: -66, ta: -58, lx: 9, ly: -60, tb: -116, tw2: 1, to: 0.2, tip: 6, dn: 2 });
  D('hurt', { hx: -4, hy: -40, cx: -10, cy: -57, cl: -18, ff: 14, ffu: 4, fb: -10, tip: -14, rx: -24, ry: -66, ta: -150, lx: 12, ly: -80, wind: 0.4, dn: 3, blk: 1 }); D('daze', { hx: -3, hy: -32, cx: 3, cy: -49, cl: 16, ff: 15, fb: -14, tip: 18, it: 5, rx: 14, ry: -66, lx: -4, ly: -36, el: -1, dn: 3, blk: 1 });
  // ---- the shop's: at work, a finger up, talking, thinking, looking at them, holding a bottle out
  D('work', { cl: 14, cx: 5, cy: -60, tip: 20, rx: 24, ry: -53, ta: 34, to: 0.2, lx: 20, ly: -44, bt: 0.8, dn: 3 }); D('shh', { it: 5, rx: -10, ry: -46, lx: 14, ly: -73, tip: 6, cl: -2, dn: 2 }); D('talk', { it: 5, rx: 9, ry: -52, lx: 27, ly: -57, tip: 8, dn: 1 }); D('look', { it: 5, rx: 10, ry: -80, lx: 14, ly: -50, tip: 14, cl: 9, cx: 4, dn: 3 }); D('hold', { it: 5, rx: 26, ry: -52, lx: 34, ly: -56, bt: 1, tip: 8, cl: 7, cx: 3, dn: 2 });
  D('sit', { hx: -8, hy: -14, cx: -5, cy: -32, cl: 4, ff: 24, fb: 16, tip: 18, it: 5, rx: 14, ry: -18, lx: 20, ly: -20, dn: 1, sit: 1 }); D('sitT', { tip: 4, lx: 24, ly: -34 }, P.sit); D('sitW', { tip: -4, lx: 14, ly: -56 }, P.sit);
  // ---- click, click: the lenses come down
  W('clA', { tip: 18, dn: 2, ly: -44, cl: 3 }); W('clB', { tip: 12, dn: 3, ly: -46, cl: 5, cx: 2, bt: 0.6 }); D('clC', { tip: 14, dn: 4, cl: 6, cx: 3, rx: 6, ry: -52, ta: 40, lx: 14, ly: -52 });
  // ---- Tweezers: elbow back and a tremble, all the way out, shut
  D('run', { cl: 9, cx: 3, cy: -61, rx: 14, ry: -66, ta: -72, lx: 12, ly: -50, wind: 0.6, dn: 2, tip: 10 }); D('tzS', { cl: 6, cx: 2, rx: -12, ry: -66, ta: -30, to: 0.7, lx: 24, ly: -60, dn: 3 }); D('tzR', { hx: -7, hy: -39, cx: -11, cy: -57, cl: -13, ff: 18, fb: -14, rx: -30, ry: -72, ta: -18, to: 1.2, lx: 26, ly: -64, dn: 3, tip: 10 }); D('tzR2', { cx: -14, cl: -17, rx: -34, ry: -75, to: 1.5, ffu: 4, hx: -9 }, P.tzR);
  D('tzO', { hx: 6, hy: -38, cx: 12, cy: -55, cl: 17, ff: 28, ffu: 2, fb: -20, fbu: 4, rx: 24, ry: -64, ta: 5, to: 1.7, lx: -14, ly: -58, el: -1, dn: 3, wind: 0.7 }); D('tzC', { hx: 10, hy: -29, cx: 21, cy: -43, cl: 40, ff: 36, fb: -24, fbu: 5, rx: 43, ry: -33, ta: 13, to: -0.5, lx: -16, ly: -60, el: -1, dn: 3, wind: 1, tip: 6 });
  D('tzL', { hx: 0, hy: -42, cx: 1, cy: -61, cl: -3, ff: 14, fb: -12, rx: 25, ry: -80, ta: -34, to: -0.4, lx: 20, ly: -46, dn: 3, tip: 2 }); D('tzD', { cl: 4, cx: 4, rx: 30, ry: -82, ta: -12, to: -0.4, lx: 22, ly: -50, dn: 3, tip: 8 }, P.tzL); D('tzP', { cl: 7, cx: 5, rx: 32, ry: -76, ta: 6, to: 1.2, lx: 14, ly: -66, dn: 2, tip: 14 }, P.tzL);
  // ---- Sandpaper: down on one knee, both hands on the block; along the grain, and she blows the dust off
  D('saK', { hx: -4, hy: -26, cx: 5, cy: -42, cl: 24, ff: 20, fb: -22, fbu: 0, it: 1, rx: 24, ry: -40, lx: 30, ly: -38, tip: 10, dn: 2 }); D('saA', { cx: -1, cl: 12, hx: -8, rx: 14, ry: -38, lx: 21, ly: -36 }, P.saK); D('saB', { hx: 2, hy: -27, cx: 15, cy: -40, cl: 38, rx: 42, ry: -30, lx: 47, ly: -29, wind: 0.5, tip: 12 }, P.saK); D('saC', { hx: 0, cx: 12, cl: 32, rx: 38, ry: -44, lx: 44, ly: -43, tip: 8 }, P.saK); D('saD', { hx: -7, cx: 3, cy: -41, cl: 21, rx: 19, ry: -27, lx: 26, ly: -26, tip: 14 }, P.saK);
  D('saE', { hx: -2, hy: -40, cx: 1, cy: -59, cl: 3, ff: 12, fb: -10, it: 1, rx: 20, ry: -62, lx: 26, ly: -60, tip: 8, dn: 3 }); D('saF', { cl: 14, cx: 7, tip: 20, rx: 23, ry: -58, lx: 29, ly: -56 }, P.saE);
  // ---- Glue: into a drawer with the brush, one line of it backward along the floor, and then she waits, and has a look at it, and waits
  D('glA', { it: 2, rx: 6, ry: -40, ta: 80, lx: 9, ly: -46, tip: 22, cl: 5, dn: 2 }); D('glB', { it: 2, hx: -4, hy: -30, cx: 9, cy: -43, cl: 40, ff: 18, fb: -18, rx: 34, ry: -24, ta: 58, lx: -12, ly: -46, el: -1, tip: 16, dn: 3, wind: 0.5 }); D('glW', { it: 2, rx: -6, ry: -44, ta: 118, lx: 13, ly: -70, tip: 12, cl: -2, dn: 2 }); D('glF', { hx: -5, hy: -40, cx: -7, cy: -58, cl: -10, ff: 16, fb: -13, rx: -20, ry: -84, ta: -66, to: 0, lx: 26, ly: -62, dn: 3 }); D('glC', { hx: 7, hy: -36, cx: 15, cy: -52, cl: 24, ff: 27, fb: -20, fbu: 4, rx: 32, ry: -50, ta: 30, to: 0, lx: -14, ly: -60, el: -1, wind: 0.8, dn: 3 });
  // ---- Up With the Masts: she finds the end of it on the floor, and up it comes
  D('msA', { hx: -4, hy: -26, cx: 7, cy: -41, cl: 32, ff: 18, fb: -20, rx: 28, ry: -26, ta: 46, to: 0.2, lx: 8, ly: -40, tip: 20, dn: 3 }); D('msB', { hx: -6, hy: -32, cx: 0, cy: -49, cl: 12, ff: 20, fb: -18, rx: 27, ry: -44, ta: 10, to: -0.4, lx: -8, ly: -46, el: -1, tb: 150, tw2: 1, dn: 2, tip: 12 }); D('msP', { hx: -8, hy: -42, cx: -11, cy: -61, cl: -11, ff: 15, fb: -20, fbu: 5, tip: -8, rx: 13, ry: -78, lx: -34, ly: -52, el: 1, ta: -64, tb: 158, tw2: 1, to: -0.4, dn: 2, wind: 1 }); D('msR', { hx: -4, hy: -38, cx: -3, cy: -56, cl: 2, rx: 22, ry: -62, ta: -28, lx: -26, ly: -50, wind: 0.6, fbu: 0 }, P.msP);
  // ---- Waterline: a breath, all the way in, and she lets none of it out
  D('wlA', { hy: -44, cx: -3, cy: -65, cl: -7, it: 2, rx: 16, ry: -84, ta: -78, lx: 12, ly: -52, tip: -2, dn: 4 }); D('wlB', { hx: 4, hy: -33, cx: 14, cy: -48, cl: 32, ff: 20, fb: -17, it: 2, rx: 41, ry: -34, ta: 14, lx: -12, ly: -50, el: -1, tip: 10, dn: 4, wind: 0.5 }); D('wlC', { hy: -39, cx: 2, cy: -56, cl: 10, it: 2, rx: 2, ry: -40, ta: 60, lx: 10, ly: -38, tip: 22, dn: 1 });
  // ---- Fleet: down with a key, round and round, off you go; and then her hands together under her chin
  D('flA', { hx: -4, hy: -25, cx: 5, cy: -40, cl: 28, ff: 18, fb: -20, it: 4, rx: 28, ry: -24, ta: 20, lx: 34, ly: -18, tip: 18, dn: 2 }); D('flA2', { rx: 26, ry: -31, ta: -40, cl: 24 }, P.flA); D('flB', { hx: 0, cx: 12, cl: 40, it: 5, rx: 42, ry: -14, lx: 40, ly: -20, tip: 14 }, P.flA); D('flC', { it: 5, rx: 15, ry: -66, lx: 17, ly: -67, tip: 10, cl: 5, cx: 3, dn: 1, fbu: 0 });
  // ---- A Closer Look
  D('lkA', { it: 3, rx: 24, ry: -72, ta: -72, lx: 12, ly: -48, dn: 2, tip: 8 }); D('lkB', { it: 3, rx: 23, ry: -73, ta: -78, cl: 9, cx: 5, tip: 14, lx: 10, ly: -46, dn: 4 }); D('lkC', { it: 3, hx: 3, cx: 10, cy: -59, cl: 16, ff: 18, rx: 33, ry: -66, ta: -70, lx: -12, ly: -50, el: -1, tip: 12, dn: 4, wind: 0.5 });
  // ---- THE BOTTLE: both pairs up; out, up, in; and the last of them put away
  D('bgA', { hx: -3, hy: -40, cx: -4, cy: -59, cl: -6, ff: 13, fb: -13, rx: 12, ry: -92, ta: -62, lx: -8, ly: -88, el: -1, tb: -118, tw2: 1, to: 1.2, tip: 4, dn: 4, wind: 0.6 }); D('bgB', { hx: 3, cx: 5, cl: 9, rx: 26, ry: -78, ta: -24, to: 1.7, tb: -140 }, P.bgA); D('bgC', { hx: 7, hy: -36, cx: 14, cy: -53, cl: 20, ff: 24, fb: -18, rx: 36, ry: -58, ta: 4, to: -0.5, lx: -20, ly: -74, tb: -150, tw2: 1, dn: 4, wind: 1 }, P.bgA); D('bgD', { cl: -2, cx: 0, rx: 26, ry: -84, ta: -40, to: -0.4, tb: -120 }, P.bgA); D('bgE', { it: 5, tw2: 0, rx: 25, ry: -60, lx: 31, ly: -62, bt: 1.2, tip: 14, cl: 7, cx: 3, dn: 4, wind: 0, el: 1 }, P.bgA);
  // ---- in the bottle: tweezers, open, up, shut, holding something; the block, going left and right; the brush; the lens; the thread
  const G = (n, o) => W(n, Object.assign({ gt: 1, bt: 0 }, o)); G('gTw', { gy: -34, go: 0.5 }); G('gTwO', { gy: -6, go: 1.5 }); G('gTwU', { gy: -10, go: 1.8 }); G('gTwC', { gy: -20, go: 0.1 }); G('gTwH', { gy: -6, go: 0.24 }); G('gSa', { gt: 3, gy: 0 }); G('gSaL', { gt: 3, gy: 0, ga: -7 }); G('gSaR', { gt: 3, gy: 0, ga: 7 });
  G('gBr', { gt: 2, gy: -30 }); G('gBrU', { gt: 2, gy: -8, ga: -10 }); G('gBrD', { gt: 2, gy: 0, go: 1 }); G('gBrS', { gt: 2, gy: 0, go: 1.4, ga: 14 }); G('gLe', { gt: 4, gy: -84 }); G('gLe2', { gt: 4, gy: -72 }); G('gTh', { gt: 5, gy: -20 }); G('gTh2', { gt: 5, gy: -8 }); G('gTh3', { gt: 5, gy: -60 }); G('gNo', { gt: 6 }); W('cork', { ck: 1, bt: 0 });
}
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
function mdlRig(p) {
  let { ff, fb, ffu, fbu } = p, hy = p.hy; if (p.wg > 0.05 && !(p.sit > 0.5)) { const a = p.wk * TAU, g = p.wg; ff = lerp(ff, 15 * Math.cos(a), g); fb = lerp(fb, -15 * Math.cos(a), g); ffu = lerp(ffu, 9 * Math.max(0, -Math.sin(a)), g); fbu = lerp(fbu, 9 * Math.max(0, Math.sin(a)), g); hy += 1.6 * Math.abs(Math.cos(a)) * g; }
  const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: hy } }; G.uB = fbu; [G.kF, G.aF] = a5Ik([p.hx + 3, hy], [ff, -4 - ffu], 20, 20, -1); [G.kB, G.aB] = a5Ik([p.hx - 3, hy], [fb, -4 - fbu], 20, 20, -1); G.sR = C(-8.5, -8); G.sL = C(8.5, -8.6); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 17, 16.4, p.er > 0 ? 1 : -1); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 16.4, 16, p.el > 0 ? 1 : -1); G.n = C(0.4, -12.6); G.hd = { x: G.n.x + 2 + p.tip * 0.06, y: G.n.y - 8.4 }; G.w = castAt(G.hR, p.ta); G.w2 = castAt(G.hL, p.tb); return G;
}
// two blades joined at the butt: tweezers as long as a sword
function mdlTweez(h, a, L, o) { const u = castAt(h, a), R = MDL.steel; for (const s of [-1, 1]) { const mid = v => (v < 0 ? 2.2 * (1 + v / 15) + 0.4 : (2.4 + (3 + o * 3) * Math.sin(Math.PI * clamp(v / L, 0, 1) * 0.9)) * (1 - 0.55 * v / L) - 0.3 * v / L + o * 2 * v / L), wd = v => (v < 0 ? 1.6 : lerp(2.1, 0.7, Math.pow(v / L, 1.3))), A = [], B = [], M = []; for (let v = -15; v <= L; v += 3) { const w = wd(v), m = s * mid(v); A.push(u(v, m - w)); B.unshift(u(v, m + w)); M.push(u(v, m - w * 0.3)); } A.push(u(L + 1.6, s * mid(L))); a5Mass([['p', A.concat(B), 2, 0.3]], R, { grain: 0, soft: 0, amb: s < 0 ? 0.3 : 0.06, gain: 0.3, tone: (x, y) => 0 }); a5Ln(M, R.t[s < 0 ? 5 : 4], false); } a5Mass([['c', u(-16), u(-13), 2.2, 2.4]], MDL.brass, { grain: 0, amb: 0.24 }); for (const k of [-4, -1.6, 0.8]) a5Ln([u(k, -3), u(k, 3)], R.t[1], false); }
// a lens in its ring; big: an eye behind it
function mdlLens(c, r, ang, eye) {
  const R = MDL; a5Mass([['c', c, c, r + 1.3, r + 1.3]], R.brass, { grain: 0, amb: 0.14 }); prPart(); const C = R.lens.t; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d > r - 0.1) continue; const v = i * 0.6 - j * 0.8; prDot({ x: c.x + i, y: c.y + j }, eye ? C[d > r - 1.4 ? 2 : 4] : Math.abs(v - r * 0.42) < 0.75 ? C[5] : Math.abs(v - r * 0.42 - 1.9) < 0.5 ? C[4] : d > r - 1.3 && v < 0 ? C[3] : v > -r * 0.1 ? C[1] : C[0]); }
  if (eye) { const E = ['#0c5c50', '#24b890', '#04100e', '#ffffff'].map(PK); if (eye === 2) { for (let k = -3; k <= 3; k++) { prDot({ x: c.x + k, y: c.y + k }, E[3]); prDot({ x: c.x + k, y: c.y - k }, E[3]); } return; } for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i - 0.6, j); if (d < 3.1) prDot({ x: c.x + i, y: c.y + j }, E[d < 1.5 ? 2 : d < 2.4 ? 1 : 0]); } prDot(clbOff(c, 2, -1.4), E[3]); prDot(clbOff(c, 1, -1.4), E[3]); for (let i = -r + 1; i < r - 1; i++) prDot({ x: c.x + i, y: c.y - Math.sqrt(Math.max(0, (r - 1) ** 2 - i * i)) * 0.62 }, MDL.skin.t[1]); }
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
function mdlBottle(c, a, s = 1, empty = false) {
  const u = castAt(c, a), R = MDL; if (empty !== 2) a5Mass([['c', u(18 * s), u(25 * s), 2.7 * s, 2.7 * s]], R.cork, { grain: 0.24, dir: 1, len: 2, amb: 0.2 });
  a5Mass([['c', u(-13 * s), u(7 * s), 10.4 * s, 10.4 * s], ['c', u(7 * s), u(15 * s), 8 * s, 3.4 * s], ['c', u(13 * s), u(20 * s), 3.4 * s, 3.4 * s]], R.glass, { grain: 0, amb: -0.04, gain: 0.4, sep: R.glass.t[0] }); a5Mass([['c', u(20.4 * s, -3.6 * s), u(20.4 * s, 3.6 * s), 1.2, 1.2]], R.glass, { grain: 0, amb: 0.34 });
  a5Mass([['p', a5Sp([u(-22 * s, 3.4 * s), u(-14 * s, 2.4 * s), u(-6 * s, 4 * s), u(3 * s, 2.6 * s), u(12 * s, 3.4 * s), u(8 * s, 7.4 * s), u(-2 * s, 9.4 * s), u(-14 * s, 9.2 * s)], 5), 3, 0.6]], A5SEA, { grain: 0.24, dir: a * D2R, len: 5, wid: 1.2, amb: 0.3 });
  if (!empty) mdlShip(u(-3.6 * s, 4.4 * s), 0.17 * s, a, 1, { snap: 1 }); if (!empty) { const q = u(-9.4 * s, 0); prPart(); prNoRim(); prDot(q, R.lamp.t[2]); prDot(clbOff(q, 1, 0), R.lamp.t[1]); prDot(clbOff(q, 0, 1), R.lamp.t[1]); prDot(clbOff(q, -1, 0), R.lamp.t[1]); prDot(clbOff(q, 0, -1), R.lamp.t[1]); }
  prPart(); prNoRim(); const L = (A, B, c0) => prLine(u(A[0] * s, A[1] * s), u(B[0] * s, B[1] * s), c0); L([-19, -7], [-13, -8.6], R.glass.t[5]); L([-19, -6], [-14, -7.4], R.glass.t[4]); L([6, -7.6], [13, -3.8], R.glass.t[5]); L([6, -6.6], [10, -4.6], R.glass.t[4]); L([-21, -5], [-22, 1], R.glass.t[4]); L([-10, 9.4], [4, 9.4], R.glass.t[3]);
}
function mdlHerself(p) {
  const G = mdlRig(p), R = MDL, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [a5P(q).x, a5P(q).y, c]; const tw2 = p.tw2 > 0.5, bt = p.bt > 0.3 ? p.bt : 0, it = Math.round(p.it), sit = p.sit > 0.5; prBegin(-92, -146, 104, 26);
  if (!tw2 && !sit) mdlTweez(C(-12, -4), 62, 30, 0); if (tw2) { a5Palm(G.hL, p.tb, R.skin, 0.84, 1); mdlTweez(G.hL, p.tb, 46, 0.6); a5Grip(G.hL, p.tb, R.skin, 0.84, 1, 1); }
  const sleeve = (s, e, h0, far) => { const M = far ? R.whiteF : R.white; a5Mass([['c', s, e, 5, 4.5], ['c', e, clbMix(e, h0, 0.8), 4.5, 4]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.1, amb: far ? 0.2 : 0.24, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.84), -4.6, 0), clbOff(e, 3, 1)], w: 2.8, d: 0.24, sp: false }, { p: [clbOff(clbMix(e, h0, 0.34), -4.4, -1), clbOff(clbMix(e, h0, 0.44), 2, 1)], w: 2.4, d: 0.18, sp: false }] }); const u = castAt(clbMix(e, h0, 0.76), Math.atan2(h0.y - e.y, h0.x - e.x) / D2R); a5Mass([['c', u(0, -4), u(0, 4), 1.8, 1.8]], M, { grain: 0, amb: 0.34 }); a5Ln([u(1, -4.6), u(1, 4.6)], R.glass.t[2], false); };
  if (!bt) { sleeve(G.sL, G.eL, G.hL, true); if (!tw2) a5Hand(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R, R.skin, 0.84); }
  // legs: neat black stockings, neat black shoes
  for (const [hx, k, a, far] of [[3, G.kF, G.aF, 1], [-3, G.kB, G.aB, 0]]) { const t = far ? -p.ffu * 2 : p.fbu * 5; const f = clbFrame({ x: a.x, y: a.y }, t); a5Mass([['c', f(-2, 1.4), f(1, 1), 2.4, 2.4], ['c', f(1, 1.2), f(7.6, 2.4), 2.2, 1.4]], R.black, { grain: 0, amb: far ? 0.1 : 0.2, gain: 0.7 }); a5Mass([['c', f(-3.4, 3.4), f(-2, 3.4), 1.1, 1.1]], R.black, { grain: 0 }); a5Limb(h(hx, 2), k, a, 5, 3.6, 2.2, R.black, { amb: far ? 0.02 : 0.1, gain: 0.7 }); a5Ln([f(-2, -1.6), f(2.6, -1)], R.glass.t[3], false); }
  // the coat: stiff, white, and nothing but drawers. (kl: how much of its length there is room for, when she's down on a knee)
  const kl = clamp((-G.H.y - 4) / 38, 0.24, 1), h1 = h; const hc = (x, y) => h1(x + (y > 10 ? (1 - kl) * (x < 0 ? -9 : 12) : 0), y > 0 ? y * kl : y); const q = [C(-12, 4), C(11, 4), hc(-23 - 13 * W, 30 - 7 * W), hc(20 - 9 * W, 31 - 2 * W)];
  a5Mass([['p', a5Sp([hc(-6, -4), pt(hc(-15 - 9 * W, 31 - 5 * W), 1), hc(4 - 6 * W, 33 - 3 * W), pt(hc(19 - 4 * W, 31 - W), 1), hc(9, -4)], 5), 6, 0.6]], R.whiteF, { dir: 1.5, amb: -0.04, grain: 0.1 });
  a5Mass([['p', a5Sp([C(-1, -14), C(-9, -12), C(-12.4, -6), C(-11, 3), hc(-9.6, -4), hc(-14 - 5 * W, 12 - W), pt(q[2], 1), hc(-9 - 9 * W, 34 - 5 * W), hc(5 - 8 * W, 35 - 4 * W), pt(q[3], 1), hc(14 - 4 * W, 10), hc(9, -5), C(11, 3), C(12, -6), C(9, -12), C(3, -14)], 6), 13, 0.8]], R.white, { dir: 1.55, len: 12, wid: 2.2, grain: 0.07, amb: 0.2, gain: 0.58, at: G.H, seed: 4, folds: [{ p: [hc(-5, 2), hc(-9 - 5 * W, 16), hc(-14 - 9 * W, 32 - 6 * W)], w: 4, d: 0.2, end: 0.1 }, { p: [hc(4, 2), hc(6 - 4 * W, 16), hc(8 - 8 * W, 33 - 4 * W)], w: 4, d: 0.2, end: 0.1 }] });
  { const lo = [hc(-10, -4), hc(9.4, -5), q[2], q[3]], F = a5Uv(...lo), at = mdlQuad(...lo), F2 = a5Uv(C(-11, -10), C(11, -10), C(-10, 13), C(10, 13)), A2 = mdlQuad(C(-11, -10), C(11, -10), C(-10, 13), C(10, 13)), id = PR.cur; const by = (x, y) => { const [u, v] = F(x, y); return v > 0.02 ? [u, v] : (() => { const [a, b] = F2(x, y); return [a * 0.8 + 10, b * 0.571 + 20]; })(); };
    mdlDrawers(R.white, (x, y) => { const [u, v] = F(x, y); return v > 0.03 ? [u, v] : [0, -1]; }, at, 5, 5); PR.cur = id; mdlDrawers(R.white, (x, y) => { const [, w] = F(x, y); return w > 0.03 ? [0, -1] : F2(x, y); }, A2, 4, 4); G.at = at; G.A2 = A2; }
  a5Ln([C(3, -13), C(4, 0), hc(3, -2), hc(4 - 4 * W, 14), hc(5 - 8 * W, 34 - 4 * W)], R.white.t[1]); { const a = hc(-10, -4), b = hc(9.6, -5); a5Mass([['c', a, clbMix(a, b, 0.5), 1.8, 1.9], ['c', clbMix(a, b, 0.5), b, 1.9, 1.8]], R.glass, { grain: 0.16, dir: 0, len: 5, amb: 0.06 }); const z = clbMix(a, b, 0.72); prPart(); prEll(z, 2, 1.9, R.brass); }
  mdlOpen(G.at(0.1, 0.3), 3.4, 1); mdlOpen(G.at(0.7, 0.51), 3.8, 3); mdlOpen(G.at(0.3, 0.72), 4.2, 2); mdlOpen(G.A2(0.86, 0.66), 2.8, 2);
  // collar, head, the bun, the brush, the band and its lenses
  const N = G.n, H = G.hd, hh = (x, y) => ({ x: H.x + x, y: H.y + y }); a5Mass([['c', clbOff(N, 0.4, 0), clbOff(H, -1, 4), 3.4, 3.2]], R.skin, { grain: 0, amb: 0 }); a5Mass([['p', a5Sp([pt(clbOff(N, -7, 3)), pt(clbOff(N, -7, -4), 1), clbOff(N, 0, -2), pt(clbOff(N, 6.6, -3), 1), clbOff(N, 7, 3), clbOff(N, 1, 5)], 5), 3, 0.8]], R.white, { grain: 0, amb: 0.3 }); a5Ln([clbOff(N, -6.4, -3), clbOff(N, 0, -1), clbOff(N, 6, -2)], R.glass.t[2]);
  a5Mass([['c', hh(-9, -1), hh(-10, 1), 5, 4.8]], R.hair, { dir: (x, y) => Math.atan2(y - H.y, x - H.x + 9) + 1.4, len: 7, wid: 1.1, grain: 0.3, amb: 0.16 });
  const up = [[-172, 17, 3.6], [-147, 19, 4.4], [-121, 21, 5], [-95, 22, 5.4], [-68, 21, 5], [-42, 19, 4.4]], o = hh(0, -5.6), D = R.brass; for (const [a, l, r] of up.slice(0, clamp(7 - Math.round(p.dn), 3, 6))) { const u = castAt(o, a + p.tip); a5Mass([['c', u(6), u(l - r), 0.9, 0.8]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(u(l), r, a); }
  a5Map(MDL_ROWS, MDL_FACE, H.x, H.y, 8, 7, p.tip); a5Mass([['c', hh(-9, -5), hh(-3, -6.6), 1.7, 1.8], ['c', hh(-3, -6.6), hh(6.4, -5.2), 1.8, 1.7]], R.black, { grain: 0, amb: 0.14 }); prPart(); prEll(hh(1, -6.4), 1.8, 1.8, D);
  { const b = castAt(hh(-6, -1.6), -160); a5Mass([['c', b(1), b(12), 0.9, 1.1]], R.wood, { grain: 0, soft: 0, amb: 0.3 }); a5Mass([['c', b(12), b(14), 1.3, 1]], R.steel, { grain: 0, soft: 0, amb: 0.3 }); prPart(); prNoRim(); prLine(b(15), b(22, 2), R.glass.t[4]); }
  { const c = hh(9.6, 0.4); a5Mass([['c', hh(5, -5.4), hh(9, -7), 0.9, 0.9], ['c', hh(9, -7), clbOff(c, 0, -5), 0.9, 0.9]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(c, 5, 0, p.blk > 0.5 ? 2 : 1); if (p.dn > 1.5) { const d = hh(20.6, -3.4); a5Mass([['c', hh(9, -7), hh(18, -9.4), 0.8, 0.8], ['c', hh(18, -9.4), clbOff(d, 0, -4), 0.8, 0.8]], D, { grain: 0, soft: 0, amb: 0.2 }); mdlLens(d, 3.8, 0); } if (p.dn > 2.5) mdlLens(hh(27.6, -6.8), 3.4, 0); if (p.dn > 3.5) mdlLens(hh(34, -10), 3, 0); }
  // her hands, and what's in them
  if (bt) { sleeve(G.sL, G.eL, G.hL, true); a5Palm(clbOff(G.hL, 0, 1), 0, R.skin, 0.96, -1); mdlBottle({ x: G.hL.x + 6, y: G.hL.y - 13 * bt }, -7, 1.1 * bt); a5Mass([0, 1, 2, 3].map(i => ['c', clbOff(G.hL, 0.4 + i * 2.5, 0.4 - i * 0.2), clbOff(G.hL, 1.4 + i * 2.7, -4.6 + Math.abs(i - 1.4) * 0.8), 1.5, 1.2]), R.skin, { grain: 0, soft: 0, amb: 0.36 }); for (let i = 0; i < 3; i++) a5Ln([clbOff(G.hL, 1.9 + i * 2.5, 0), clbOff(G.hL, 2.6 + i * 2.6, -3)], R.skin.t[1], false); }
  const flip = p.ta < -90 ? 1 : -1; if (it === 5) { sleeve(G.sR, G.eR, G.hR, false); a5Hand(G.hR, Math.atan2(G.hR.y - G.eR.y, G.hR.x - G.eR.x) / D2R, R.skin, 0.96); }
  else if (it === 1) { const m = clbMix(G.hR, G.hL, 0.5), g = p.cl * 0.5 - 6, f = clbFrame({ x: m.x + 2, y: m.y + 5 }, g); mdlBlockBody(f, 0.42); for (const w of [G.hL, G.hR]) { a5Mass([0, 1, 2].map(i => ['c', clbOff(w, -1 + i * 2.6, -3), clbOff(w, 0.4 + i * 2.6, 1.6), 1.5, 1.2]), R.skin, { grain: 0, soft: 0, amb: 0.3 }); } sleeve(G.sR, G.eR, G.hR, false); }
  else { a5Palm(G.hR, p.ta, R.skin, 0.9, flip); if (it === 0) mdlTweez(G.hR, p.ta, 48, p.to); else if (it === 2) mdlBrush(G.w, 30, 0.42, 0, 0); else if (it === 3) { const c = G.w(24); a5Mass([['c', G.w(-9), G.w(10), 1.9, 1.7]], R.wood, { grain: 0.1, amb: 0.2 }); a5Mass([['c', G.w(9), G.w(12), 2, 1.6]], R.brass, { grain: 0, amb: 0.2 }); mdlEye(c, 12, p.blk > 0.5); } else if (it === 4) mdlKey(G.w); a5Grip(G.hR, p.ta, R.skin, 0.9, flip, 1); sleeve(G.sR, G.eR, G.hR, false); }
  return G;
}

// ---------------------------------------------------------------- what else she holds
// a brush: a green lacquered handle, a gold collar, and hair with paint in it. w: where along it (0 the end of the hair is L away), k: how big, c: which paint, sp: how splayed
const MDL_PAINT = [['#4c0c18', '#981c28', '#dc4038', '#ff8c6c'], ['#5c5044', '#a89880', '#e8dcc0', '#ffffff'], ['#083838', '#147068', '#34b49c', '#a4f0d4']];
function mdlBrush(w, L, k, c, sp) {
  const R = MDL, n = 22 * k, s = 9 * k * (1 + 0.7 * sp), P = MDL_PAINT[c % 3].map(PK), C = { t: [P[0], P[0], P[1], P[2], P[3], P[3]] };
  a5Mass([['c', w(-L * 0.9), w(L - n - 16 * k), 3.2 * k, 5 * k]], R.glass, { grain: 0, soft: 0, amb: 0.2, gain: 0.7 }); a5Ln([w(-L * 0.8, -1.6 * k), w(L - n - 20 * k, -2.6 * k)], R.glass.t[5], false); a5Mass([['p', [w(L - n - 18 * k, -5.4 * k), w(L - n, -7 * k), w(L - n, 7 * k), w(L - n - 18 * k, 5.4 * k)], 3 * k, 0.8]], R.brass, { grain: 0, amb: 0.16 });
  for (const j of [0.3, 0.55]) a5Ln([w(L - n - 18 * k * j, -6 * k), w(L - n - 18 * k * j, 6 * k)], R.brass.t[1], false); const a = Math.atan2(w(1).y - w(0).y, w(1).x - w(0).x);
  a5Mass([['p', a5Sp([w(L - n, -7 * k), w(L - n * 0.5, -s), w(L - 2 * k, -s * (0.35 + 0.6 * sp)), w(L + 2 * k), w(L - 2 * k, s * (0.35 + 0.6 * sp)), w(L - n * 0.5, s), w(L - n, 7 * k)], 5), 5 * k, 0.7]], R.hairB, { dir: a, len: 9 * k, wid: 1.1, grain: 0.44, amb: 0.1 }); a5Mass([['p', a5Sp([w(L - n * 0.55, -s * 0.9), w(L - 2 * k, -s * (0.35 + 0.6 * sp)), w(L + 3 * k), w(L - 2 * k, s * (0.35 + 0.6 * sp)), w(L - n * 0.42, s * 0.9), w(L - n * 0.7)], 5), 4 * k, 0.7]], C, { dir: a, len: 8 * k, wid: 1.2, grain: 0.36, amb: 0.2 });
}
// a block with sandpaper round it. f: a frame with 0,0 in the middle of the side that does the work
function mdlBlockBody(f, k) {
  const R = MDL, W = 50 * k, H = 38 * k, D = 11 * k; a5Mass([['p', [f(-W, -H * 0.4), f(-W, -H), f(W, -H), f(W, -H * 0.4)], 2.4 * k + 0.8, 0.3]], R.wood, { dir: 0.02, len: 26 * k, wid: 1.6, grain: 0.34, amb: 0.12 }); a5Mass([['p', [f(-W, -H), f(-W + D, -H - D), f(W + D, -H - D), f(W, -H)], 1.4, 0.3]], R.wood, { dir: 0.02, len: 26 * k, wid: 1.5, grain: 0.3, amb: 0.4 });
  a5Mass([['p', [f(W, -H), f(W + D, -H - D), f(W + D, -D * 0.8), f(W, 0)], 1.4, 0.3]], R.wood, { dir: 1.5, len: 12 * k, grain: 0.3, amb: -0.1, gain: 0.4 }); a5Mass([['p', [f(-W - 1.4 * k, 0), f(-W - 1.4 * k, -H * 0.62), f(W + 1.4 * k, -H * 0.62), f(W + 1.4 * k, 0)], 2.2 * k + 0.6, 0.4]], R.sand, { dir: 0.7, len: 1.4, wid: 1, grain: 0.75, amb: 0.06, seed: 5 }); a5Mass([['p', [f(W + 1.4 * k, 0), f(W + 1.4 * k, -H * 0.62), f(W + D, -H * 0.62 - D * 0.8), f(W + D, -D * 0.8)], 1.2, 0.3]], R.sand, { len: 1.4, wid: 1, grain: 0.7, amb: -0.2, seed: 7 }); a5Ln([f(-W, -H * 0.62), f(W + 1.4 * k, -H * 0.62)], R.sand.t[4], false);
  if (k > 0.7) for (let i = 0; i < 9; i++) { const x = -W + 8 + i * 11.4; a5Ln([f(x, -H + 2), f(x + 3, -H * 0.66)], R.wood.t[1], false); }
}
function mdlKey(w) { const R = MDL.brass; a5Mass([['c', w(2), w(13), 1.2, 1.2]], R, { grain: 0, soft: 0, amb: 0.2 }); for (const s of [-1, 1]) { const c = w(17, s * 3.2); a5Mass([['c', c, c, 3.6, 3.6]], R, { grain: 0, soft: 0, amb: 0.2 }); prPart(); prNoRim(); prEll(c, 1.6, 1.6, MDL.black); } }
// a lens with her eye in it. x: her eyes are shut. l, u: which way it's looking
function mdlEye(c, r, shut, l = 0.5, u = 0) {
  const R = MDL, E = ['#04100e', '#0a4a40', '#18806c', '#30c89c', '#a4f8d4', '#ffffff', '#e8f0e4', '#a8bcb4', '#b06c48', '#804630', '#3c1c14'].map(PK), G = R.lens.t; a5Mass([['c', c, c, r + 3, r + 3]], R.brass, { grain: 0, amb: 0.12, gain: 0.7 }); prPart(); const n = Math.ceil(r), ix = l * r * 0.2, iy = u * r * 0.2 + r * 0.05, ir = r * 0.44;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const d = Math.hypot(i, j); if (d > r) continue; const lx = i / r, up = -0.52 + 0.5 * lx * lx, dn = 0.56 - 0.5 * lx * lx, y = j / r; let k; if (shut ? Math.abs(y - 0.12 + 0.3 * lx * lx) < 0.06 : 0) k = E[10]; else if (shut || y < up || y > dn) k = E[y < up - 0.24 || y > dn + 0.24 ? 9 : 8]; else { const e = Math.hypot(i - ix, j - iy); if (Math.abs(y - up) < 1.6 / r) k = E[10]; else if (e < ir * 0.46) k = E[0]; else if (e < ir) { const a = Math.atan2(j - iy, i - ix), z = hash2(Math.round(a * 7), 3, 8801); k = E[e > ir * 0.86 ? 1 : z > 0.62 ? 4 : z > 0.3 ? 3 : 2]; } else k = E[y < up + 0.2 || d > r * 0.84 ? 7 : 6]; }
    if (d > r - 1.4 && i - j < 0) k = G[1]; else if (Math.abs(i * 0.6 - j * 0.8 - r * 0.62) < Math.max(0.7, r * 0.05) && d < r * 0.86) k = E[5]; prDot({ x: c.x + i, y: c.y + j }, k);
  }
  if (!shut) for (const [a, b, w] of [[-0.24, -0.28, 0.1], [-0.1, -0.34, 0.06]]) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i / r - l * 0.2 - a, j / r - u * 0.2 - b) < w) prDot({ x: c.x + i, y: c.y + j }, E[5]);
}

// ---------------------------------------------------------------- as big as trees. E: the end of it that does the work; it comes in down the neck of the bottle
// where the end of the tool stops being drawn here and the rest of it, up to the neck, starts (modeller-fx.js draws that): { x, y, a, w }
function mdlJoint(p) {
  const E = { x: p.gx, y: p.gy }, gt = Math.round(p.gt); if (gt === 1 || gt === 5) { const a = Math.atan2(p.nky - E.y, p.nkx - E.x) / D2R, L = Math.min(gt === 5 ? 46 : 104, Math.hypot(p.nky - E.y, p.nkx - E.x)), q = castAt(E, a)(L); return { x: q.x, y: q.y, a, L, E, gt }; }
  if (gt === 2) { const a = -104 + p.ga, q = castAt(E, a)(92); return { x: q.x, y: q.y, a, L: 92, E, gt }; } if (gt === 3) { const f = clbFrame(E, p.ga), t = f(-6, -46), a = Math.atan2(p.nky - t.y, p.nkx - t.x) / D2R, q = castAt(t, a)(70); return { x: q.x, y: q.y, a, L: 70, E, T: t, f, gt }; }
  if (gt === 4) { const a = -128 + p.ga, q = castAt(E, a)(62); return { x: q.x, y: q.y, a, L: 62, E, gt }; } return null;
}
function mdlBigTweez(E, a, L, o, back) {
  const u = castAt(E, a), R = MDL.steel; for (const s of back ? [-1] : [-1, 1]) { const mid = v => (o * 13 + 0.6) * (1 - v / 150) + 8 * Math.pow(v / 104, 0.8), wd = v => 1.7 + 6.4 * Math.pow(v / 104, 0.8), A = [], B = [], M = [], N = []; for (let v = 0; v <= L; v += 6) { const m = s * mid(v), w = wd(v); A.push(u(v, m - w)); B.unshift(u(v, m + w)); M.push(u(v, m - w * 0.45)); N.push(u(v, m + w * 0.55)); }
    a5Mass([['p', A.concat(B), 3, 0.45]], R, { grain: 0.05, dir: a * D2R, len: 20, wid: 1.3, soft: 0, amb: s < 0 ? 0.26 : 0.02, gain: 0.42 }); a5Ln(M, R.t[s < 0 ? 5 : 4], false); a5Ln(N, R.t[1], false); for (let v = 58; v < Math.min(L, 96); v += 5) { const m = s * mid(v), w = wd(v); a5Ln([u(v, m - w * 0.7), u(v + 2, m + w * 0.7)], R.t[0], false); a5Ln([u(v + 1, m - w * 0.7), u(v + 3, m + w * 0.7)], R.t[4], false); } for (let v = 3; v < 15; v += 3) { const m = s * (mid(v) - wd(v) * 0.9); a5Dot(u(v, m).x, u(v, m).y, R.t[1]); } }
}
function mdlTool(p) {
  const J = mdlJoint(p), R = MDL; prBegin(-128, -200, 128, 26); if (!J) return; const E = J.E;
  if (J.gt === 1) mdlBigTweez(E, J.a, J.L, p.go);
  else if (J.gt === 2) { const w = castAt(E, J.a); mdlBrush((v, s = 0) => w(56 - v, -s), 56, 1, Math.round(p.ox || 0), p.go); }
  else if (J.gt === 3) { mdlBlockBody(J.f, 1); mdlBigTweez(J.T, J.a, J.L, 0.5); }
  else if (J.gt === 4) mdlEye(E, 34, p.blk > 0.5, clamp(p.go, -1, 1) || 0.4, 0.3);
  else if (J.gt === 5) { const w = castAt(E, J.a); a5Mass([['c', w(8), w(J.L), 1.6, 2]], R.steel, { grain: 0, soft: 0, amb: 0.2 }); const P = []; for (let i = 0; i <= 9; i++) { const a = -0.4 + i / 9 * 4.4; P.push(w(4 + 7 * Math.cos(a), 6 - 7 * Math.sin(a) - 0)); } a5Ribbon(P, 1.7, R.steel, { twist: 0, W: u => 1 - 0.4 * u }); }
}
// the cork, from in here: a wall of glass going round it, and the end of it as big as a door. ckx: how far it has been knocked out
function mdlCork(p) {
  const R = MDL, k = p.ckx; prBegin(-92, -112, 60, 26); a5Mass([['c', { x: -80, y: -88 }, { x: 14, y: -88 }, 9, 9], ['c', { x: 14, y: -88 }, { x: 24, y: -98 }, 9, 6]], R.glass, { grain: 0, amb: 0.1 }); a5Mass([['p', a5Sp([[-74 - k, -78], [2 - k, -80], [10 - k, -60], [13 - k, -39], [10 - k, -18], [2 - k, 2], [-74 - k, 0]], 5), 9, 0.7]], R.cork, { grain: 0.4, dir: 0.4, len: 3, wid: 2.4, amb: 0, gain: 0.7, seed: 3 });
  a5Mass([['p', a5Sp([[1 - k, -78], [8 - k, -70], [13 - k, -39], [8 - k, -8], [1 - k, 1], [-6 - k, -10], [-10 - k, -39], [-6 - k, -68]], 6), 6, 0.55]], R.cork, { grain: 0.46, dir: 1.2, len: 3, wid: 2.6, amb: 0.22, seed: 8 }); for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 8811), a = h(1) * TAU, r = Math.sqrt(h(2)), q = { x: 1.5 - k + Math.cos(a) * r * 9, y: -39 + Math.sin(a) * r * 34 }; a5Dot(q.x, q.y, R.cork.t[0]); a5Dot(q.x + 1, q.y, R.cork.t[h(3) > 0.5 ? 1 : 4]); if (h(4) > 0.6) a5Dot(q.x, q.y + 1, R.cork.t[0]); }
  a5Mass([['c', { x: -80, y: 9 }, { x: 16, y: 9 }, 9, 9], ['c', { x: 16, y: 9 }, { x: 26, y: 16 }, 9, 6]], R.glass, { grain: 0, amb: 0.02 }); a5Ln([[-76, -93], [12, -93], [22, -101]], R.glass.t[5], false); a5Ln([[-76, 4], [14, 4]], R.glass.t[5], false); a5Ln([[-60, 13], [10, 13]], R.glass.t[3], false);
}
function mdlPaint(p) { if (p.ck > 0.5) return mdlCork(p); if (p.gt > 0.5) return mdlTool(p); mdlHerself(p); }

// ---------------------------------------------------------------- what she's drawn as just now
// where everybody is: 'shop' or 'in'. Whoever's in the bottle sees it from the inside when it's their turn, and when she shakes it
function mdlWhere(F) { const a = F.act, w = a && a.actor && !a.done ? a.actor : null; if (F.mdlHalf) return 'in'; if (a && a.actor) { if (a.id === 'mdlShake') return 'in'; if (a.actor.mdlIn) return 'in'; if (w) return 'shop'; if (mdlIs(a.actor)) return 'shop'; } return F.turn && F.turn.mdlIn ? 'in' : 'shop'; }
a5Art('modeller', MDL_POSES, mdlPaint, { rim: '#bcf0dc', piv: 40, hitY: 54, stride: 34, smooth: { hold: { tip: 0.8 } },
  live(p, q, k) {
    if (p.gt > 0.5) { p.gy += 3 * Math.sin(q * 1.1) * k; p.gx += 2 * Math.sin(q * 0.7) * k; p.go = Math.max(0, p.go + 0.16 * Math.sin(q * 2.3) * k); return; } if (p.ck > 0.5) return;
    // she looks at the ship in it, gives it a quarter turn, and looks at you over the top
    const s = Math.sin(q * 1.6), z = q % 9; p.cy += 0.8 * s * k; p.ry += 0.8 * s * k; p.ly += 1.1 * Math.sin(q * 1.6 - 0.5) * k; p.ta += 3 * Math.sin(q * 1.1) * k; const b = (a, c) => smooth(clamp((z - a) / 0.35, 0, 1)) * (1 - smooth(clamp((z - c) / 0.35, 0, 1))), e = b(2.6, 4.9) * k, f = b(6.4, 8.2) * k; for (const [K, w] of [['peer', e], ['proud', f]]) if (w > 0) for (const n of ['lx', 'ly', 'tip', 'cl', 'cx']) p[n] = lerp(p[n], MDL_POSES[K][n], w); if (e > 0.5) p.dn = 2;
  },
  state(v, p, t, a) {
    const F = View.F, u = v.u, S = a && a.sf; for (const n of ['it', 'gt', 'tw2']) { const x = p[n], r = Math.round(x), w = v['mdlr_' + n]; if (v['mdl_' + n] == null || (Math.abs(x - r) < 0.002 && w === x)) v['mdl_' + n] = r; v['mdlr_' + n] = x; p[n] = v['mdl_' + n]; } if (v.mdlF !== F) { v.mdlF = F; v.mdlCk = 0; v.mdlWas = null; } const w = View.mdlAt || 'shop';
    if (w === 'in' && !F.mdlHalf) { for (const n in MDL_POSES.cork) if (typeof p[n] === 'number') p[n] = MDL_POSES.cork[n]; v.mdlCk += ((MDL_CORK - (F.mdlCork || 0)) * 13 - v.mdlCk) * 0.2; p.ckx = v.mdlCk; p.roll = 0; v.x = u.x; v.y = u.y; v.lift = 0; v.shK = 0.4; if (a && (a.id === 'mdlShake' || a.id === 'mdlShip')) v.alpha = 0; }
    else if (F.mdlHalf && !u.down) {
      if (S && S.grab && a.done && S.carry) { const g = F.units.find(h => h.id === S.grab), C = g && S.carry(g, t - a.t0, t - a.lastL, a); if (C && C.up) { v.lift = (v.lift || 0) - C.up; v.x -= C.dx || 0; } }
      if (p.gt < 0.5) { const G = MDL_POSES[v.mdlDown ? 'gTwH' : 'gTw']; for (const n in G) if (typeof p[n] === 'number') p[n] = G[n]; }
      v.mdlAway = w === 'in' && t < (v.mdlEyeT ?? -9) + 1.5; p.gt = Math.round(p.gt); v.shK = p.gt === 3 ? 1 : clamp(1 + (v.lift || 0) / 90, 0.15, 0.7); p.nkx = -(MDL_NECK.x - v.x); p.nky = MDL_NECK.y - v.y - (v.lift || 0); p.wg = 0; p.roll = 0; if (S && a.id === 'mdlDab') { const i = a.blows.findIndex(b => t < b.L + 0.24); p.ox = i < 0 ? 2 : i; }
      const J = mdlJoint(p); v.mdlJ = J && jgWorld(v, p, J); v.mdlJa = J ? 180 - J.a : 0; v.mdlE = jgWorld(v, p, { x: p.gx, y: p.gy }); v.mdlTc = p.gt; if (p.gt > 5 || v.mdlAway) v.alpha = 0;
    }
    if (v.mdlFx) v.mdlFx(v, p, t, a, S ? t - a.t0 : 0); if (w !== 'in') { const G = mdlRig(p); v.mdlH = jgWorld(v, p, G.hR); v.mdlHL = jgWorld(v, p, G.hL); v.mdlTp = jgWorld(v, p, G.w(48)); v.mdlTb = jgWorld(v, p, G.w2(46)); v.mdlHd = jgWorld(v, p, G.hd); v.mdlLs = jgWorld(v, p, G.w(24)); }
  },
  art: { tall: 88, wide: 62, front: 26, mass: 1.7, camTall: 118, face: { x: 2, y: -84, size: 34 }, hitX: 2, hurt: (h, p) => (p.gt > 0.5 ? { gx: p.gx - 8, gy: p.gy - 12, ga: p.ga - 10, go: p.go + 0.4 } : p.ck > 0.5 ? { ckx: p.ckx + 6 } : { cl: p.cl - 14, cx: p.cx - 6, hx: p.hx - 3, tip: p.tip - 16, ry: p.ry - 6, ly: p.ly - 8, ta: p.ta - 30, ffu: p.ffu + 3 }) } });
