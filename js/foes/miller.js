'use strict';
// THE MILLSTONE MAN (area 1 act 1, plan 19): how he is drawn, how he moves, his effects and sounds. His moves and kit
// are in js/foes/miller-moves.js. Look C ("the Old Miller") from docs/look/foes/millstone-looks.png.
//
// Drawn the Bell Wardens' way (js/foes/warden.js), mirrored to face the party (fl 1: x+ is toward the party; fl 0 he
// has turned his back on them, and x+ is away from them).
//  - HIM: short and wide, old, a long white beard, a soft rust cap; a grey smock under a flour-white apron, white with
//    flour all over. Clogs.
//  - THE STONE: a millstone strapped on his back like a shell, wider than he is, iron-banded, straps over his shoulders.
//  - THE BAR: an iron pry-bar he leans on like a cane.
//
// Pose channels (cast.js's, plus):
//   ba    the bar's angle from his near hand (degrees, 0 toward the party, 90 down)
//   bw    0 the bar in his hand, 1 the bar wedged on the floor as a lever (the Seesaw), its angle la about ML_FUL
//   la    the lever's angle (positive: his end up, the tip down under them)
//   sk    1 a flour sack in his far hand, hanging at sa degrees from it
//   air   up off the floor (cast.js)

const ML = { hip: 18, sh: 12, headUp: 28, thigh: 9, shin: 9, arm: [9, 9], pal: {
  2: '#6a6470', 3: '#a8a2ac', 4: '#dcd8de', 5: '#ffffff', w: '#dcd8de', W: '#ffffff', c: '#6a2412', C: '#b04a22',
  a: '#6a3e2c', s: '#a8705a', S: '#d49e80', e: '#100a08', i: '#f08a4a',
  r: '#121216', R: '#262630', t: '#3e4050', T: '#5c6072', k: '#3a2416', K: '#5e3c24', o: '#6a2412', O: '#b04a22',
} };
ML.head = [
  '.....cCCCCc.....',
  '...cCCCCCCCCc...',
  '..cCCCCCCCCCCc..',
  '..ccccccccccccc.',
  '..34aSSSSSSSSs..',
  '.344SS33SS333s..',
  '.344SSSeSSSSeS..',
  '.344SSSiSSSSiSs.',
  '.3445SSSSSSSSSs.',
  '.34445SSSSSSsS..',
  '..34455444444...',
  '..344554545454..',
  '...3445454545...',
  '...344545454....',
  '....3444444.....',
  '.....33443......',
];
ML.torso = [
  '....RtTTTTtR....',
  '..RRtTTTTTTtRR..',
  '.RtTTTTTTTTTTtR.',
  'RtTTTwWWWWwTTTtR',
  'RtTTwWWWWWWwTTtR',
  'RtTTwWWWWWWwTTtR',
  'RtTTwWWWWWWwTTtR',
  'RttTwWWWWWWwTttR',
  'RttTwWWWWWWwTttR',
  '.ooOoOoOoOoOoOo.',
  'RttwWWWWWWWWwttR',
  'RttwWWWWWWWWwttR',
  '.RtwWWWWWWWWwtR.',
];
ML.ramps = {
  stone: ['#1c1c20', '#3a3a40', '#62605e', '#9a968c'],
  stoneF: ['#141416', '#2a2a2e', '#46464a', '#6e6c66'],
  wood: ['#24160c', '#4a3020', '#7a5434', '#a8804e'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  flour: ['#6a6470', '#a8a2ac', '#dcd8de', '#ffffff'],
  clog: ['#24160c', '#4a3020', '#7a5434', '#a8804e'],
  skin: ['#6a3e2c', '#a8705a', '#d49e80', '#f0c4a4'],
  skinF: ['#52301e', '#8a5a46', '#b0806a', '#d0a48c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
  sack: ['#4a3c24', '#8a7448', '#c8b48a', '#ece0c4'],
};
const ML_R = 16, ML_BAR = [6, 22], ML_FUL = { x: 26, y: -4 }, ML_ARM = [20, 10];
const ML_FLOUR = ['#ffffff', '#f4f0f4', '#dcd8de', '#a8a2ac', '#6a6470'];

function mlRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: short old steps, a little bob
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph);
    q.ff = lerp(p.ff, 2 + 6 * s, go); q.fb = lerp(p.fb, -2 - 6 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, Math.cos(ph)) * 2; q.fby = (p.fby || 0) + go * Math.max(0, -Math.cos(ph)) * 2;
    q.drop = p.drop + go * (1 - Math.abs(Math.cos(ph))) * 1;
  }
  const G = castRig(ML, q);
  G.p = q;
  G.sR = { x: G.sR.x - 1, y: G.sR.y }; G.sL = { x: G.sL.x + 1, y: G.sL.y };
  // the bar: in his hand, or wedged as a lever, or between
  const at = castAt(G.hand, p.ba), bw = clamp(p.bw || 0, 0, 1), la = (p.la || 0) * D2R, u = { x: Math.cos(la), y: Math.sin(la) };
  const A0 = at(-ML_BAR[0]), B0 = at(ML_BAR[1]);
  const A1 = { x: ML_FUL.x - u.x * ML_ARM[0], y: ML_FUL.y - u.y * ML_ARM[0] }, B1 = { x: ML_FUL.x + u.x * ML_ARM[1], y: ML_FUL.y + u.y * ML_ARM[1] };
  // (the lever lies on the floor, whatever his body does)
  G.barA = { x: lerp(A0.x, A1.x, bw), y: lerp(A0.y, A1.y, bw) };
  G.barB = { x: lerp(B0.x, B1.x, bw), y: lerp(B0.y, B1.y, bw) };
  G.stone = { x: -9 + G.lean * 0.7, y: G.hipY - 9 };
  G.elR = bwElbow(G.sR, G.hand, ML.arm[0], ML.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, ML.arm[0], ML.arm[1]);
  return G;
}
// the millstone, face-on: its far rim, its face, the iron band, the furrows dressed into it, the hub
function mlStone(c, R) {
  const ring = (r, dx = 0, dy = 0) => { const pts = []; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU; pts.push({ x: c.x + dx + Math.cos(t) * r, y: c.y + dy + Math.sin(t) * r }); } return pts; };
  prPart(); prPoly(ring(ML_R, -1.5, 1), R.stoneF, 0.6);
  prPart(); prPoly(ring(ML_R), R.stone, 0.72);
  const band = ring(ML_R - 1.6);
  for (let i = 0; i < band.length; i++) prDot(band[i], i % 3 ? R.rust.l : R.rust.m);
  for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + 0.3; prLine({ x: c.x + Math.cos(t) * 4, y: c.y + Math.sin(t) * 4 }, { x: c.x + Math.cos(t + 0.4) * (ML_R - 4), y: c.y + Math.sin(t + 0.4) * (ML_R - 4) }, R.stone.d, true); }
  prPart(); prEll(c, 2.6, 2.6, R.wood, 0.5);
}
function mlBar(G, R) { prPart(); prCap(G.barA, G.barB, 1.1, 0.9, R.rust); prPart(); prCap({ x: lerp(G.barA.x, G.barB.x, 0.92), y: lerp(G.barA.y, G.barB.y, 0.92) }, G.barB, 1.3, 0.6, R.iron); }
function mlSack(G, p, R) {
  const at = castAt(G.handL, p.sa || 90), n = at(3), b = at(8);
  prPart(); prCap(G.handL, n, 1, 1.2, R.sack);
  prPart(); prEll(b, 4.2, 4.2, R.sack, 0.6);
  prDot({ x: b.x - 1, y: b.y - 2 }, R.sack.l);
}

// ---------------------------------------------------------------- his poses
const ML_BASE = Object.assign({}, CAST_BASE, { fl: 1, ba: 80, bw: 0, la: 17, sk: 0, sa: 90, go: 0, gait: 0, run: 0, glow: 0 });
const mlT = (hx, hy, ba, o = {}) => Object.assign({}, ML_BASE, { rHx: hx, rHy: hy, ba, lHx: -3, lHy: -21, ff: 5, fb: -5, lean: 1, tip: 4 }, o);
const ML_POSES = (function () {
  const P = {};
  // leaning on his bar like a cane, a little bent under the stone
  P.idle = mlT(10, -20, 80, { drop: 1 });
  P.home = P.idle;
  P.walk1 = mlT(11, -20, 72, { adv: 0.45, go: 1, run: 1, lean: 2 });
  P.walk2 = mlT(11, -20, 88, { adv: 0.86, go: 1, run: 1, lean: 2 });
  P.back1 = mlT(10, -20, 84, { adv: 0.45, go: 1, run: 1 });

  // ---- Back Drop: his back turned to them (fl 0: x+ away from them), shuffling backwards, then the hop and the crash
  const bd = (adv, o) => mlT(6, -20, -78, Object.assign({ fl: 0, adv, lHx: 7, lHy: -24, lean: 4, tip: 8, ff: 5, fb: -4, drop: 2 }, o));
  P.bdTurn = bd(0.74, {});
  P.bdLift = bd(0.76, { fb: -9, fby: 3, drop: 1, lean: 3 });
  P.bdClack1 = bd(0.8, { ff: 4, fb: -5, drop: 3 });
  P.bdLift2 = bd(0.82, { fb: -9, fby: 3, drop: 1, lean: 3 });
  P.bdClack2 = bd(0.86, { ff: 4, fb: -5, drop: 3 });
  P.bdLift3 = bd(0.88, { fb: -9, fby: 3, drop: 1, lean: 3 });
  P.bdClack3 = bd(0.92, { ff: 4, fb: -5, drop: 3 });
  P.bdCrouch = bd(0.93, { drop: 7, lean: 7, tip: 14, ff: 6, fb: -6, rHy: -18, lHy: -22 });
  P.bdAir = bd(0.97, { air: 15, drop: 0, lean: 11, tip: 16, ff: 4, ffy: 5, fb: -3, fby: 5, rHx: 12, rHy: -24, lHx: 10, lHy: -26 });
  P.bdLand = bd(1, { air: 0, drop: 7, lean: 12, tip: 18, ff: 8, fb: -7, rHx: 14, rHy: -12, lHx: 12, lHy: -12, ba: 4 });
  P.bdLandF = bd(1, { air: 0, drop: 8, lean: 13, tip: 20, ff: 8, fb: -7, rHx: 15, rHy: -10, lHx: 13, lHy: -10, ba: 4 });
  // wobbling like a turtle on its back, then up
  P.bdWob1 = bd(1, { drop: 6, lean: 8, tip: -6, ff: 9, fb: -4, rHx: 16, rHy: -10, lHx: 4, lHy: -26, ba: 4 });
  P.bdWob2 = bd(1, { drop: 6, lean: 14, tip: 10, ff: 6, fb: -8, rHx: 14, rHy: -8, lHx: 14, lHy: -12, ba: 4 });
  P.bdUp = bd(1, { drop: 2, lean: 3, tip: 2, ff: 5, fb: -5, rHx: 10, rHy: -20, ba: 80 });
  P.bdBack = mlT(10, -20, 80, { adv: 1, drop: 1, lean: -1, tip: -4 });

  // ---- Seesaw (36 off): the bar jammed under their feet, then a lever he stands on
  P.lvSet = mlT(10, -17, 22, { adv: 1, lHx: 6, lHy: -18, lean: 3, ff: 7, fb: -5 });
  P.lvCock = mlT(4, -18, 22, { adv: 1, lHx: 0, lHy: -19, lean: -1, ff: 6, fb: -6, drop: 1 });
  P.lvJab = mlT(16, -14, 24, { adv: 1, lHx: 12, lHy: -15, lean: 6, tip: 8, ff: 9, fb: -5, drop: 2 });
  P.lvJabF = mlT(15, -14, 24, { adv: 1, lHx: 11, lHy: -15, lean: 6, tip: 8, ff: 9, fb: -5, drop: 3 });
  // he lets go of it, wedged: his end up off the floor
  P.lvLet = mlT(10, -18, 24, { adv: 1, bw: 1, la: 17, lHx: 6, lHy: -18, lean: 2, ff: 4, fb: -4, drop: 2 });
  P.lvHop = mlT(14, -30, 24, { adv: 1, bw: 1, la: 17, lHx: -6, lHy: -28, air: 10, ff: 7, ffy: 3, fb: 3, fby: 3, drop: 0, lean: 0, tip: -4 });
  // up on it, arms out for balance (his feet on its end, 7 up)
  const on = (la, air, o) => mlT(16, -26, 24, Object.assign({ adv: 1, bw: 1, la, lHx: -8, lHy: -24, air, ff: 8, fb: 4, lean: 1, tip: 2 }, o));
  P.lvOn = on(17, 8, { drop: 1 });
  P.lvUp = on(19, 10, { drop: 0, rHy: -30, lHy: -29, tip: -2 });
  P.lvB1 = on(3, 2, { drop: 5, rHy: -20, lHy: -19, tip: 8 });
  P.lvB2 = on(2, 1, { drop: 6, rHy: -19, lHy: -18, tip: 10 });
  P.lvHigh = on(19, 16, { drop: 0, rHx: 14, rHy: -34, lHx: -4, lHy: -34, ffy: 2, fby: 2, tip: -6 });
  // the whole of him dropped on it, stone and all: his end down, the tip up under them
  P.lvPop = on(-10, 0, { drop: 7, lean: 3, tip: 10, rHx: 12, rHy: -14, lHx: -2, lHy: -14 });
  P.lvPopB = on(-4, 5, { drop: 1, lean: 0, tip: -8, rHx: 13, rHy: -27, lHx: -4, lHy: -27, ffy: 2 });          // (the bar throws him up again off it)
  P.lvPopF = on(-10, 0, { drop: 8, lean: 3, tip: 12, rHx: 12, rHy: -13, lHx: -2, lHy: -13 });
  P.lvOff = mlT(12, -18, 24, { adv: 1, bw: 1, la: 8, lHx: 4, lHy: -20, ff: 1, fb: -7, drop: 2, lean: -1 });
  P.lvGrab = mlT(16, -10, 26, { adv: 1, bw: 0.3, la: 8, lHx: 10, lHy: -12, ff: 6, fb: -6, drop: 6, lean: 6, tip: 12 });
  P.lvCane = mlT(10, -20, 80, { adv: 1, drop: 1 });

  // ---- Flour Sack (at home): the sack pulled from behind the stone, whirled overhead by its neck, lobbed
  // (v0.89.1, plan 43) the sack is heavy and he is small: it drags him round with it
  P.flReach = mlT(10, -20, 80, { lHx: -13, lHy: -27, lean: -5, tip: -12, drop: 2, ff: 6, ffy: 2, fb: -7 });
  P.flPull = mlT(10, -20, 80, { lHx: -2, lHy: -21, sk: 1, sa: 100, lean: 4, tip: 10, drop: 3, ff: 8, fb: -4 });
  P.flHeft = mlT(10, -18, 80, { lHx: 4, lHy: -15, sk: 1, sa: 84, lean: 5, tip: 14, drop: 6, ff: 8, fb: -6 });
  P.flW1 = mlT(10, -21, 80, { lHx: -2, lHy: -37, sk: 1, sa: -100, lean: 2, tip: -8, drop: -1, ff: 5, fb: -5, fby: 2 });
  P.flW2 = mlT(10, -20, 80, { lHx: -8, lHy: -33, sk: 1, sa: 180, lean: -5, tip: -14, drop: 2, ff: 4, ffy: 4, fb: -8 });
  P.flW3 = mlT(10, -19, 80, { lHx: -2, lHy: -34, sk: 1, sa: 100, lean: -3, tip: -6, drop: 4, ff: 8, fb: -7 });
  P.flW4 = mlT(10, -20, 80, { lHx: 2, lHy: -37, sk: 1, sa: 10, lean: -2, tip: -10, drop: 0, ff: 7, ffy: 4, fb: -7 });
  P.flThrow = mlT(10, -19, 80, { lHx: 13, lHy: -30, sk: 0, lean: 7, tip: -4, ff: 12, fb: -6, drop: 4 });
  P.flGive = mlT(13, -18, 70, { lHx: 17, lHy: -21, sk: 0, lean: 11, tip: 12, ff: 12, fb: -2, fby: 7, drop: 3 });          // (he goes after it, the stone on his back tipping him up)
  P.flThrowF = mlT(10, -20, 80, { lHx: 10, lHy: -24, sk: 0, lean: -2, tip: -6, ff: 11, fb: -7, drop: 4 });
  P.flWatch = mlT(10, -21, 80, { lHx: 4, lHy: -33, lean: 2, tip: -14, drop: -1, ff: 7, fb: -5, fby: 2 });
  P.flWatch2 = mlT(10, -20, 80, { lHx: 1, lHy: -29, lean: -3, tip: 2, drop: 3, ff: 7, fb: -6 });          // (it landed: he rocks back on his heels)
  P.flDust1 = mlT(10, -20, 80, { lHx: 3, lHy: -16, lean: 1, tip: 6, drop: 1 });
  P.flDust2 = mlT(10, -20, 80, { lHx: 0, lHy: -22, lean: 1, tip: 6, drop: 1 });

  // ---- Turn the Stone (at home): his back to them, two knocks on it, a peek over his shoulder
  P.tsSet = mlT(10, -20, 80, { drop: 2, ff: 6, fb: -6 });
  const ts = o => mlT(10, -20, 80, Object.assign({ fl: 0, ff: 7, fb: -7, drop: 3, lean: 2, tip: 6, lHx: -4, lHy: -22 }, o));
  P.tsTurn = ts({ drop: 6, lean: 6, tip: 12, ff: 9, fb: -8 });          // (the stone swings round after him and sits him down)
  P.tsUp = ts({});
  P.tsKnockA = ts({ lHx: -6, lHy: -37, tip: 0, drop: 1, lean: 0, ffy: 2 });
  P.tsKnock = ts({ lHx: -9, lHy: -29, tip: 10, drop: 5, lean: 4 });
  P.tsPeek = ts({ lHx: -2, lHy: -22, tip: -14, lean: 1, drop: 6 });
  P.tsPeekU = ts({ lHx: -3, lHy: -24, tip: -20, lean: -2, drop: 0, fby: 2 });          // (up on his toes to see over it, and down behind it again)
  P.tsPeek2 = ts({ lHx: -2, lHy: -21, tip: -8, lean: 3, drop: 6 });

  // down: sat down hard on the stone
  P.down = mlT(14, -10, 30, { ff: 10, ffy: 1, fb: 6, drop: 9, lean: -5, tip: 16 });
  return P;
})();

ART.miller = {
  rest: 'idle', facing: 'left', poses: ML_POSES, mass: 1.8, stride: 14, stepSfx: 'mlStep',
  hitY: 30, hitX: 6, front: 5, tall: 54, face: { x: -3, y: -42 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10, drop: p.drop + 1 }),
  // Standing by: leaning on the bar, breathing slow. Now and then he straightens his back under the stone with a wince;
  // once in a while he taps flour off his sleeve.
  idle(p, t, id) {
    castBreath(p, t, id);
    const T = (t + id * 2.3) % 9.6;
    if (T > 2 && T < 3.6) { const k = castBump(T, 2, 3.6, 0.4, 0.5); p.lean -= 3 * k; p.tip -= 10 * k; p.drop -= k; }
    else if (T > 6 && T < 7.4) { const k = castBump(T, 6, 7.4, 0.3, 0.4); p.lHx += 10 * k; p.lHy += 4 * k + Math.sin((T - 6) * 22) * 1.5 * k; p.tip += 6 * k; }
  },
  hitFx(v, t, dir, k, c) { Fx.kind('mlPuff', { x: c.x, y: c.y, n: 5, r: 8, t0: t, life: 0.7, seed: Math.round(t * 31) & 255 }); },
  draw(p, st, o = {}) {
    const ch = castRamps(ML), R = ML.R, G = mlRig(p);
    prBegin(-80, -110, 90, 16);
    const stone = () => mlStone(G.stone, R);
    const sack = p.sk > 0.5;
    stone();
    if (sack) mlSack(G, p, R);
    castArm(G.sL, G.elL, G.handL, R.flour, R.skinF, 2.2);
    for (const L of [G.back, G.front]) castLeg(L, R.flour, R.clog, { r: 2.3 });
    castTorso(ML, G, ML.torso, ch);
    for (const s of [G.sR, G.sL]) { prPart(); prCap({ x: s.x, y: s.y - 1 }, { x: G.stone.x + 4, y: G.stone.y + 6 }, 0.8, 0.8, R.leather); }
    castHead(ML, G, ML.head, ch, p.tip);
    mlBar(G, R);
    castArm(G.sR, G.elR, G.hand, R.flour, R.skin, 2.3);
    sprKeep(st, true, o.tint, '#fff0d8');
  },
};
smoothArt(ART.miller, { hold: { lean: 0.5, drop: 0.5, tip: 2 } });

// ---------------------------------------------------------------- effects
const mlPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// A puff of flour: soft round clouds that swell, drift up and thin out
FX_KINDS.mlPuff = (q, e, u) => {
  const n = e.n || 6;
  for (let i = 0; i < n; i++) {
    const a = hash2(i, 1, e.seed) * TAU, d = (e.r || 10) * (0.4 + 0.6 * hash2(i, 2, e.seed)) * easeOut(Math.min(1, u * 1.6));
    const cx = e.x + Math.cos(a) * d, cy = e.y + Math.sin(a) * d * 0.6 - u * 8 * hash2(i, 3, e.seed), r = (2 + 3 * hash2(i, 4, e.seed)) * (0.6 + u);
    const al = (1 - u) * (1 - u);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const dd = (x * x + y * y) / (r * r);
      if (dd > 1 || hash2(Math.round(cx + x), Math.round(cy + y), i) > al * 1.3 - dd * 0.4) continue;
      mlPx(q, cx + x, cy + y, ML_FLOUR[dd < 0.3 ? 0 : dd < 0.7 ? 1 : 2]);
    }
  }
};
// The sack in the air: a lumpy bag on a high lob, turning, a little flour trailing out of its neck
FX_KINDS.mlSackFly = (q, e, u) => {
  const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u) - Math.sin(u * Math.PI) * e.h, a = u * 9;
  const S = ML.ramps.sack;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    const rx = dx * Math.cos(a) - dy * Math.sin(a), ry = dx * Math.sin(a) + dy * Math.cos(a);
    if (rx * rx / 18 + ry * ry / 22 > 1) continue;
    const edge = rx * rx / 18 + ry * ry / 22 > 0.7;
    mlPx(q, x + dx, y + dy, edge ? S[0] : rx + ry < -2 ? S[3] : rx + ry < 2 ? S[2] : S[1]);
  }
  const nx = x + Math.cos(a - 1.57) * 6, ny = y + Math.sin(a - 1.57) * 6;
  mlPx(q, nx, ny, S[0]); mlPx(q, nx + 1, ny, S[1]);
  for (let i = 1; i < 7; i++) if (u - i * 0.025 > 0) { const uu = u - i * 0.025; mlPx(q, lerp(e.x0, e.x1, uu) + hash2(i, 5, 3) * 3, lerp(e.y0, e.y1, uu) - Math.sin(uu * Math.PI) * e.h + 2, ML_FLOUR[Math.min(4, 1 + (i >> 1))]); }
};

function mlStageAt(av, pose, f, x, y) {
  const G = mlRig(Object.assign({}, ML_POSES[pose])), pt = f(G);
  return { x: x - pt.x, y: (y == null ? av.y : y) + pt.y };
}

ART.miller.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), strike = V.strikeAt(a), id = a.id;
  const puff = (x, y, T, n, r, seed) => Fx.kind('mlPuff', { x, y, n, r, t0: T, life: 0.9, seed });
  // Back Drop: a clack and a puff of flour off his heels each step back
  if (id === 'mlDrop') for (const [k, T] of [['c1', 1.5], ['c2', 1.9], ['c3', 2.3]]) if (due(k, a.t0 + T)) {
    const x = lerp(a.actor.x, strike.x, ML_POSES.bdClack1.adv) - dir * 6;
    Sfx.play('mlClack', a.t0 + T - t); puff(x, strike.y - 2, a.t0 + T, 3, 5, k.charCodeAt(1));
  }
  // Seesaw: the bounces creak
  if (id === 'mlLever' && a.blows[1] && live(1)) for (const [k, T] of [['b1', -0.5], ['b2', -0.28]]) if (due(k, a.blows[1].L + T)) Sfx.play('mlCreak', a.blows[1].L + T - t);
  // Turn the Stone: two knocks on the stone, a puff of flour off it
  if (id === 'mlTurn') for (const [k, T] of [['k1', 0.96], ['k2', 1.26]]) if (due(k, a.t0 + T)) { Sfx.play('mlKnock', a.t0 + T - t); puff(a.actor.x - dir * 10, a.actor.y - 30, a.t0 + T, 3, 6, 40 + k.length); }
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    if (b.def.drop && due('land', L)) {
      // the stone comes down on them: the floor jumps, flour everywhere
      const c = { x: tv.x + dir * 2, y: tv.y - 18 };
      puff(c.x, c.y, L, 9, 16, 61); puff(strike.x, strike.y - 4, L + 0.02, 6, 20, 63);
      Fx.ring({ x: strike.x, y: strike.y + 1, r0: 6, r1: 54, ry: 0.28, t0: L, life: 0.42, tones: ML_FLOUR.slice(0, 3) });
      for (const dd of [-1, 1]) Fx.dust({ x: strike.x + dd * 12, y: strike.y, dir: dd, n: 7, t0: L });
      if (FX_KINDS.sqGrit) Fx.kind('sqGrit', { x: c.x, y: tv.y, n: 10, dir, t0: L, life: 0.6, seed: 67 });
      V.shake = { t0: L, amp: 6 }; Sfx.play('mlCrash', L - t);
    }
    if (b.def.lever === 1 && due('jam', L)) {
      Fx.sparks({ x: tv.x + dir * 2, y: tv.y - 2, dx: -dir, dy: -0.5, n: 6, speed: 90, t0: L, tones: ['#fff4dc', '#f08a4a', '#6a2412'] });
      Fx.dust({ x: tv.x, y: tv.y, dir: -dir, n: 3, t0: L });
    }
    if (b.def.lever === 2 && due('pop', L)) {
      // his end slammed down: his own puff of flour, and the tip snapping up under them
      puff(strike.x - dir * 2, strike.y - 4, L, 6, 12, 71);
      Fx.star({ x: tv.x + dir * 2, y: tv.y - 6, t0: L, size: 6 });
      Fx.sparks({ x: tv.x + dir * 2, y: tv.y - 6, dx: 0, dy: -1, n: 10, speed: 140, t0: L, tones: ['#ffffff', '#f08a4a', '#6a2412'] });
      Fx.dust({ x: tv.x - 6, y: tv.y, dir: -1, n: 4, t0: L }); Fx.dust({ x: tv.x + 6, y: tv.y, dir: 1, n: 4, t0: L });
      V.shake = { t0: L, amp: 4 };
    }
    if (b.def.flour) {
      const T0 = L - 0.56;
      if (due('fly', T0)) {
        const c = mlStageAt(av, 'flThrow', G => G.handL, a.actor.x, a.actor.y);
        Fx.kind('mlSackFly', { x0: c.x, y0: c.y, x1: tv.x + dir * 2, y1: tv.y - 20, h: 54, t0: T0, life: 0.56 });
        Sfx.play('sqWhoosh', T0 - t);
      }
      if (due('poof', L)) {
        // it bursts: a big cloud of flour that hangs over them a while
        const c = { x: tv.x + dir * 2, y: tv.y - 20 };
        // (v0.89.1, plan 43: gone off them quickly, and what hangs about hangs round their feet)
        Fx.kind('mlPuff', { x: c.x, y: c.y, n: 8, r: 20, t0: L, life: 0.3, seed: 81 }); Fx.kind('mlPuff', { x: c.x, y: a.target.y - 2, n: 10, r: 24, t0: L + 0.1, life: 1.2, seed: 83 });
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 8, speed: 70, t0: L, tones: ML.ramps.sack.slice().reverse() });
        Sfx.play('mlPoof', L - t);
      }
    }
  });
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // wooden clogs on stone
  mlStep(S, t) { S.burst(t, { dur: 0.025, f: 1400, q: 3, gain: 0.07 }); S.thump(t, { f0: 160, f1: 90, dur: 0.05, gain: 0.05 }); },
  mlClack(S, t) { S.burst(t, { dur: 0.03, f: 1600, q: 4, gain: 0.16 }); S.burst(t + 0.005, { dur: 0.04, f: 700, q: 3, gain: 0.1 }); S.thump(t, { f0: 200, f1: 110, dur: 0.06, gain: 0.08 }); },
  mlHop(S, t) { S.swish(t, { dur: 0.3, f0: 150, fp: 420, f1: 300, q: 0.9, gain: 0.08, peak: 0.6 }); },
  // the stone landing on them: a deep crunch and settling grit
  mlCrash(S, t) { S.thump(t, { f0: 90, f1: 34, dur: 0.4, gain: 0.38 }); S.burst(t, { dur: 0.3, f: 900, f1: 160, type: 'lowpass', gain: 0.24 }); S.debris(t + 0.05, 7, 0.45, 800, 2400, 0.035); S.noise(t + 0.06, 0.5, { filter: 'lowpass', f0: 1200, f1: 300, q: 0.7, gain: 0.05 }); },
  // iron scraping in under their feet
  mlJam(S, t) { S.scrape(t - 0.06, { dur: 0.14, f0: 1800, f1: 2600, q: 3, gain: 0.06, flutter: 60, peak: 0.6 }); S.burst(t, { dur: 0.03, f: 2400, q: 3, gain: 0.12 }); },
  mlCreak(S, t) { S.tone(t, 0.14, { type: 'sawtooth', f0: 220, f1: 160, gain: 0.03, attack: 0.02 }); S.thump(t, { f0: 140, f1: 80, dur: 0.08, gain: 0.08 }); },
  mlPop(S, t) { S.thump(t, { f0: 120, f1: 50, dur: 0.2, gain: 0.3 }); S.burst(t, { dur: 0.04, f: 2200, q: 2, gain: 0.16 }); S.tone(t + 0.02, 0.2, { type: 'triangle', f0: 320, f1: 520, gain: 0.04, attack: 0.01 }); },
  mlThrow(S, t) { S.swish(t, { dur: 0.3, f0: 220, fp: 700, f1: 420, q: 0.9, gain: 0.08, peak: 0.7 }); },
  // the sack bursting: a soft thump and a hiss of flour
  mlPoof(S, t) { S.thump(t, { f0: 110, f1: 60, dur: 0.12, gain: 0.2 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 2600, f1: 1200, q: 0.8, gain: 0.09 }); },
  // knuckles on stone
  mlKnock(S, t) { S.thump(t, { f0: 260, f1: 140, dur: 0.06, gain: 0.14 }); S.burst(t, { dur: 0.02, f: 1900, q: 3, gain: 0.06 }); },
});
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.miller = { slant: 0, line: '#14100c', drop: '#6a6470', fill: ['#ffffff', '#ffffff', '#ece6ee', '#a8a2ac', '#3e4050'] };

// ---------------------------------------------------------------- (plan 30) how he comes on, and how he falls
// He comes on backwards: he shuffles in from off the right with his back to them, clog by clog, the stone leading,
// stops, peers over his shoulder, says "hm", and turns round with a little hop that puffs flour off him. He falls onto
// his back, stone and all, and lies on it like a turtle: his arms and clogs wave, he rocks side to side trying to roll
// off it, rocks twice more, slower, and gives up, arms flopping out.
Object.assign(ML_POSES, {
  lfBk: mlT(-10, -20, 96, { fl: 0, go: 1, run: 1, lean: 3, tip: 6, lHx: 6, lHy: -22 }),
  lfBkStop: mlT(-10, -20, 96, { fl: 0, lean: 2, tip: 4, lHx: 6, lHy: -22, drop: 2 }),
  lfPeer: mlT(-10, -20, 96, { fl: 0, lean: 1, tip: -14, lHx: 6, lHy: -22, drop: 1 }),
  lfHop: mlT(4, -22, 88, { fl: 0, air: 4, ff: 3, ffy: 2, fb: -3, fby: 2, lean: 0, tip: 0, lHx: -2, lHy: -22 }),
  lfHopB: mlT(4, -22, 88, { fl: 1, air: 4, ff: 3, ffy: 2, fb: -3, fby: 2, lean: 0, tip: 0, lHx: -2, lHy: -22 }),
  lfLand: mlT(10, -18, 80, { drop: 4, lean: 2, tip: 8, ff: 6, fb: -6 }),
  lfTotter: mlT(16, -26, 30, { ff: 7, fb: -3, drop: 1, lean: -6, tip: -14, lHx: 8, lHy: -30 }),
  lfFlat: mlT(14, -30, 10, { ff: 9, ffy: 6, fb: 4, fby: 8, drop: 4, lean: -2, tip: -10, lHx: 8, lHy: -32, ba: 84 }),
  lfWave1: mlT(18, -34, 70, { ff: 11, ffy: 12, fb: 2, fby: 4, drop: 4, lean: -2, tip: -14, lHx: 2, lHy: -36 }),
  lfWave2: mlT(12, -26, 98, { ff: 5, ffy: 4, fb: 7, fby: 12, drop: 4, lean: -2, tip: -6, lHx: 12, lHy: -28 }),
  lfGiveUp: mlT(4, -14, 92, { ff: 9, ffy: 1, fb: 5, fby: 1, drop: 5, lean: -2, tip: 4, lHx: -8, lHy: -14 }),
});
ARRIVE.miller = {
  len: 1.8,
  keys: [[0, 'lfBk', 0], [0.9, 'lfBk', 0], [1.0, 'lfBkStop', 0.1], [1.18, 'lfPeer', 0.18], [1.32, 'lfPeer', 0], [1.4, 'lfHop', 0.08, 'out'], [1.44, 'lfHopB', 0.04, 'lin'], [1.54, 'lfLand', 0.1, 'in'], [1.8, 'idle', 0.26]],
  at(v, s, p) {
    p.go *= 1 - LIFE.k(s, 0.88, 0.1);
    const E = LIFE.edge(v, 50);
    return { dx: s < 0.94 ? lerp(E, 4, LIFE.k(s, 0, 0.94)) : 4 * (1 - LIFE.eo(s, 0.94, 0.12)), dy: -2 * LIFE.bump(s, 1.38, 0.16) };
  },
  cues: [[1.4, (V, v, t) => { Sfx.play('mlPoof'); Fx.kind('mlPuff', { x: v.u.x, y: v.u.y - 24, n: 6, r: 12, t0: t, life: 0.8, seed: 17 }); }],
    [1.54, (V, v, t) => { Sfx.play('mlStep'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 3, t0: t }); }]],
};
FALL.miller = {
  len: 1.8, lie: 0.6,
  keys: [[0, 'lfTotter', 0], [0.26, 'lfTotter', 0.26], [0.46, 'lfFlat', 0.2, 'in'], [0.62, 'lfWave1', 0.16], [0.78, 'lfWave2', 0.16], [0.94, 'lfWave1', 0.16], [1.1, 'lfWave2', 0.16], [1.28, 'lfWave1', 0.18], [1.5, 'lfGiveUp', 0.22, 'in']],
  at(v, s, p) {
    // over backwards onto the stone (a whole-body turn about his seat), then rocking on it, slower each time
    const over = LIFE.ei(s, 0.22, 0.24), rk = s > 0.5 ? Math.sin((s - 0.5) * 9.4) * 9 * Math.max(0, 1 - (s - 0.5) / 1.1) : 0;
    p.roll = -80 * over + rk; p.piv = 8;
    return { dx: Math.round(10 * over), dy: Math.round(-12 * over + 3 * LIFE.bump(s, 0.46, 0.1)) };
  },
  cues: [[0.46, (V, v, t) => { Sfx.play('mlCrash'); Fx.kind('mlPuff', { x: v.u.x + 14, y: v.u.y - 4, n: 9, r: 18, t0: t, life: 1, seed: 33 }); Fx.dust({ x: v.u.x + 14, y: v.u.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: v.u.x + 14, y: v.u.y, dir: -1, n: 5, t0: t }); LIFE.shake(V, t, 2.5, 0.22); }],
    [0.84, () => Sfx.play('mlCreak')], [1.2, () => Sfx.play('mlCreak')]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Millstone Man's renewal
// Flour. It hangs, it rolls, it shows where everything hit: each clog stamps a ring of it, the stone on his back comes
// down through a white column and leaves its dressed face printed in flour on the floor, the bar's tip throws a fountain
// of it up with the stones, the sack bursts into rags and a cloud that snows down, and turning the stone lights its
// furrows one after another. His cap's rust is the only colour. His old effects stay under these.
{
  const X = A1FX, FL = ['#cfc6bf', '#a1989a', '#6b636e'], SH = ['#ddd5cc', '#aea4a4', '#766d78'], RS = ['#ffe0c0', '#f08a4a', '#b04a22', '#6a2412'], SN = ['#1a1a1e', '#55535a', '#8e8a90', '#f4f0f4'], SACK = ['#2a1e14', '#6e5638', '#a88a5c', '#e0c898'];
  // a ring of flour stamped out along the floor, low, all the way round
  FX_KINDS.a1mlStamp = (q, e, u) => { const n = e.n || 12; for (let i = 0; i < n; i++) { const an = i / n * TAU + e.seed, R = e.r * easeOut(u), h = hash2(i, 1, e.seed); X.puff(q, e.x + Math.cos(an) * R, e.y + Math.sin(an) * R * 0.32 - 2 - u * 4, (2 + e.r * 0.12 * (0.6 + h)) * (0.7 + 0.5 * u), clamp((u - 0.15) / 0.75, 0, 1), FL, e.seed + i); } };
  // flour thrown straight up in a column that mushrooms, rolls over and falls back; behind whoever it stands round, so
  // they are never lost in it (2026-12-12)
  FX_FLOOR.add('a1mlColumn');
  FX_KINDS.a1mlColumn = (q, e, u) => {
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), f = i / e.n, go = easeOut(Math.min(1, u * 1.8)), up = e.h * f * go - 26 * u * u, out = (f * f * e.r + 4) * (h(1) - 0.5) * 2 * go;
      X.puff(q, e.x + out, e.y - 3 - up, (4 + 6 * h(2)) * (0.6 + 0.5 * go), clamp((u - 0.2 - 0.15 * h(3)) / 0.7, 0, 1), SH, e.seed + i); }
  };
  // the stone's face in flour: ring, hub and furrows, pressed on the floor (or, up: shown standing, lit round as it turns)
  const face = (q, x, y, R, ry, a0, T, eat, seed, lit) => {
    X.band(q, x, y, R, 3, 0, 360, ry, 1, T, eat, seed); X.band(q, x, y, R * 0.3, 2.5, 0, 360, ry, 1, T, eat, seed + 1);
    for (let i = 0; i < 8; i++) { if (lit != null && i > lit) continue; const an = a0 + i / 8 * TAU; for (let d = R * 0.36; d < R - 3; d++) { const b = an + (d / R) * 0.5, px = x + Math.cos(b) * d, py = y + Math.sin(b) * d * ry; if (hash2(Math.round(px) >> 1, Math.round(py) >> 1, seed) < eat) continue; q.fillStyle = lit != null && i >= lit - 1 ? T[0] : T[1]; q.fillRect(Math.round(px), Math.round(py), 2, 1); } }
  };
  FX_KINDS.a1mlPrint = (q, e, u, dt) => { X.cracks(q, e, u, dt, ['#ffffff', SN[2]]); face(q, e.x, e.y, e.ring, 0.34, 0.3, [FL[0], FL[1], FL[2]], clamp((u - 0.5) / 0.5, 0, 1), e.seed); };
  FX_FLOOR.add('a1mlPrint');
  FX_KINDS.a1mlFace = (q, e, u) => { const n = u < 0.7 ? u / 0.7 * 9 : 9, flash = u > 0.66 && u < 0.8; face(q, e.x, e.y, e.r + (flash ? 3 : 0), 1, e.dir * u * 0.9, flash ? ['#ffffff', '#ffffff', RS[0]] : [RS[0], RS[1], RS[2]], clamp((u - 0.78) / 0.22, 0, 1), e.seed, n); };
  // the fall: the weight of the stone seen coming, broad streaks of flour drawn down behind it
  FX_KINDS.a1mlFall = (q, e, u) => { for (let i = 0; i < 7; i++) { const f = i / 6 - 0.5, h = hash2(i, 1, e.seed); const x = e.x + f * e.r * 2, y = e.y - 4 - e.h * (1 - u) * (0.3 + 0.5 * h); X.ln(q, x, y - e.h * (0.5 + 0.5 * h), x, y - 8, FL[2], 0.75); X.ln(q, x, y - 12 - 10 * h, x, y, i % 2 ? FL[0] : FL[1], 0.75, i % 3 ? 1 : 2); } };
  // the crash and the pop: blocks of floor knocked up out of the flour
  FX_KINDS.a1mlChunks = (q, e, u, dt) => X.debris(q, e, dt, e.rust ? ['#2a120a', RS[3], RS[2], RS[0]] : SN);
  // the bar's tip: a jab of rust light in under his feet, or (up) whipped through him from below, with the arc it took
  FX_KINDS.a1mlTip = (q, e, u) => {
    const k = clamp((u - 0.3) / 0.7, 0, 1), go = Math.min(1, u * 6);
    if (e.up) { X.band(q, e.x - e.dir * 34, e.y - 4, 40, 8 * (1 - k * 0.5), lerp(20, -78, go), 20, 1, e.dir, u < 0.25 ? ['#ffffff', RS[0], RS[1]] : [RS[0], RS[1], RS[2]], k, e.seed); for (let i = -2; i <= 2; i++) X.shard(q, e.x + i * 5, e.y - 4 - 22 * u, -90 + i * 17, (44 - Math.abs(i) * 10) * go * (1 - k), 6, [null, RS[1], RS[0], '#ffffff']); }
    else for (let i = 0; i < 4; i++) X.shard(q, e.x, e.y, e.dir > 0 ? -12 - i * 26 : 192 + i * 26, (26 - i * 4) * go * (1 - k), 4, [null, RS[2], RS[1], RS[0]]);
  };
  // the sack bursting: rags of it thrown wide and fluttering down
  FX_KINDS.a1mlRags = (q, e, u, dt) => { for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), d = (1 - Math.exp(-dt * 5)) / 5, x = e.x + (h(1) - 0.5) * 300 * d, y = Math.min(e.fy, e.y - 150 * h(2) * d + 34 * dt * dt + Math.sin(dt * 6 + i) * 2), s = 3 + 3 * h(3), w = Math.cos(dt * (5 + 4 * h(4)) + i); if (u > 0.7 && h(5) < (u - 0.7) * 3.4) continue;
      X.poly(q, [[x - s * Math.abs(w) - 1, y - 2], [x + s * Math.abs(w) + 1, y - 3], [x + s * w, y + 3], [x - s * 0.5, y + 2]], SACK[0]); X.poly(q, [[x - s * Math.abs(w), y - 1], [x + s * Math.abs(w), y - 2], [x + s * w * 0.8, y + 2], [x - s * 0.4, y + 1]], w > 0 ? SACK[2] : SACK[1]); } };
  // and the flour snowing out of the cloud after it: soft flakes, each swaying down to the floor
  FX_KINDS.a1mlSnow = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), a = dt - h(1) * 0.5; if (a < 0) continue; const y = e.y + a * (16 + 22 * h(2)), x = e.x + (h(3) - 0.5) * e.r * 2 + Math.sin(a * 2.4 + i) * 3; if (y > e.fy + h(4) * 3 || (u > 0.75 && h(5) < (u - 0.75) * 4)) continue; X.al(q, 0.75); q.fillStyle = i % 3 ? FL[1] : FL[0]; q.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1); } q.globalAlpha = 1; };

  const ax0 = ART.miller.actFx;
  ART.miller.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [255, 244, 232], sd = 500 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.34, t0: T }); } };
    if (id === 'mlDrop') [1.5, 1.9, 2.3].forEach((T, k) => { const x = lerp(a.actor.x, st.x, ML_POSES.bdClack1.adv); put('c' + k, a.t0 + T, 'a1mlStamp', { x, y: st.y, r: 14 + k * 7, n: 9 + k * 2, life: 0.55 }); });
    if (id === 'mlTurn') { put('f', a.t0 + 0.94, 'a1mlFace', { x: a.actor.x + dir * 4, y: a.actor.y - 27, r: 22, life: 1.1 }, 54); [0.96, 1.26].forEach((T, k) => put('k' + k, a.t0 + T, 'a1mlStamp', { x: a.actor.x, y: a.actor.y, r: 18 + k * 8, n: 12, life: 0.6 })); put('g', a.t0 + 1.7, 'a1mlColumn', { x: a.actor.x, y: a.actor.y, r: 12, h: 30, n: 8, life: 0.8 }, 60); }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (b.def.drop) {
        const x = lerp(st.x, c.fx, 0.6); put('f', L - 0.16, 'a1mlFall', { x, y: c.fy - 8, r: 18, h: 46, life: 0.18 });
        put('s', L, 'a1mlStamp', { x, y: c.fy, r: 58, n: 20, life: 0.9 }, 96); put('u', L, 'a1mlColumn', { x: c.fx - dir * 4, y: c.fy, r: 26, h: 56, n: 18, life: 1.1 }); put('d', L, 'a1mlChunks', { x, y: c.fy - 6, n: 14, sp: 120, up: 170, w: 26, size: 6, fy: c.fy + 2, lie: 0.8, life: 1.8, dir: 0 }); put('p', L, 'a1mlPrint', { x, y: c.fy + 2, ring: 25, r: 46, n: 7, hot: 0.4, life: 2.6 });
      }
      if (b.def.lever === 1) { put('j', L, 'a1mlTip', { x: c.x, y: c.fy - 3, life: 0.3 }, 34); put('js', L, 'a1mlStamp', { x: c.fx, y: c.fy, r: 13, n: 8, life: 0.5 }); }
      if (b.def.lever === 2) {
        [-0.5, -0.28].forEach((T, k) => put('b' + k, L + T, 'a1mlStamp', { x: st.x - dir * 4, y: st.y, r: 12 + k * 6, n: 8, life: 0.4 }));
        put('s', L - 0.03, 'a1mlStamp', { x: st.x, y: st.y, r: 30, n: 14, life: 0.7 }); put('t', L, 'a1mlTip', { x: c.fx, y: c.fy, up: true, life: 0.42 }, 62); put('u', L, 'a1mlColumn', { x: c.fx, y: c.fy, r: 13, h: 50, n: 12, life: 0.9 }); put('d', L, 'a1mlChunks', { x: c.fx, y: c.fy - 4, n: 11, sp: 60, up: 230, w: 12, size: 5, fy: c.fy + 2, lie: 0.6, life: 1.8, dir: 0 });
      }
      if (b.def.flour) {
        put('r', L, 'a1mlRags', { x: c.fx, y: c.y - 4, fy: c.fy + 1, life: 1.5 }, 60); for (const h of ['', 'B']) put('o' + h, L, 'a1mlBurst' + h, { x: c.fx, y: c.y - 2, r: 24, life: 0.8, seed: sd + 9 }); put('n', L + 0.15, 'a1mlSnow', { x: c.fx, y: c.y - 22, r: 30, n: 46, fy: c.fy + 2, life: 2.2 }); put('s', L + 0.1, 'a1mlStamp', { x: c.fx, y: c.fy, r: 30, n: 14, life: 1.1 });
      }
    });
  };
  // the burst itself: the cloud blown out from the middle in lobes, white at the heart; the middle opens as they roll away,
  // so he shows again within a fifth of a second (2026-12-12: it hid him for half a second)
  const burst = front => (q, e, u) => { for (let i = 0; i < 18; i++) { const h = j => hash2(i, j, e.seed), an = i * 2.4, go = easeOut(Math.min(1, u * 3)), open = easeOut(clamp((u - 0.1) / 0.5, 0, 1)), d = e.r * (Math.sqrt(i / 18) * go * (1 - open) + (0.95 + 0.35 * h(3)) * open); if ((u < 0.16 || Math.sin(an) > 0.5) !== front) continue; X.puff(q, e.x + Math.cos(an) * d * 1.25, e.y + Math.sin(an) * d * 0.85 + u * 6, (6 + 5 * h(1)) * (0.5 + 0.6 * go) * (1 - 0.3 * u), clamp((u - 0.1 - 0.1 * h(2) - 0.25 * (i / 18)) / 0.45, 0, 1), SH, e.seed + i); } if (front && u < 0.07) for (let i = 0; i < 7; i++) X.shard(q, e.x, e.y, i * 51 + 10, e.r * (0.9 + 0.5 * hash2(i, 4, e.seed)), 6, [null, SH[1], '#ffffff', '#ffffff']); };
  // (from there on only the near side of the ring is in front of him, low; the rest rolls away behind)
  FX_KINDS.a1mlBurst = burst(true); FX_KINDS.a1mlBurstB = burst(false); FX_FLOOR.add('a1mlBurstB');
}
