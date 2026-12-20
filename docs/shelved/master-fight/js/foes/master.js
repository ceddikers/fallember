'use strict';
// THE MASTER's body in a fight (plan 53, step 2). The user: "can't we just use the same model". So this is his town
// sprite (js/keepers.js KEEPER_MASTER): the same head, torso, legs, colours and wooden sword, drawn the same way as
// in the yard and the scenes (scenes-a.js masterSprite). Only two things are added for a fight:
//  - the legs can move: the leg picture is split into its two legs, and each leans from the hip to where its foot is
//    (ff, fb: pixels toward the party or back), so he can step, lunge and set his feet without being redrawn;
//  - the pose channels are flat numbers, so the fight can ease between them.
// Drawn facing +x (his three-quarter view, toward the party side); the stage shows him mirrored, as every foe.
//
// Channels: rEf rEs rEu, rHf rHs rHu  the near (sword) arm's elbow and hand in the chest's frame [forward, side, up]
//           lEf lEs lEu, lHf lHs lHu  the other arm          dip  the upper body lowered (a bend; under 0 stands tall)
//           pa  the sword's angle on screen (radians, 0 toward the party, -1.6 straight down)   pl its length
//           look  0 three-quarters, 1 side on, 2 to the front          ff fb  the front and back foot, pixels
//           drop  the whole of him lower (knees bent)          slx  slid along the floor          jy  off the floor
//           yg  how young (plan 53 section 0: 0 as he is, 1 and 2 on the way back, 3 at the pass)
//           sw  the sword in his hand: 0 the wooden one, 1 none, 2 the steel one          sh  1: the steel one in its sheath

const MASTER_K = Object.assign({}, KEEPER_MASTER, { chars: null, R: null, st: null });
const MASTER_LOOK = ['SE', 'E', 'S'];
// (plan 53 section 0) younger by stages: the beard shorter, then gone; the hair greying back to black
const MASTER_AGES = (() => {
  const H0 = KEEPER_MASTER.head, cut = (h, rows) => { const o = {}; for (const k in h) { o[k] = h[k].slice(); for (const [j, r] of rows(k)) o[k][j] = r; } return o; };
  const blank = '................';
  const h1 = cut(H0, k => [[16, blank], [17, blank]]);
  const jaw = k => k === 'S' ? ['.....aSSSSSSa...', '......aaSSaa....', '........aa......'] : k === 'E' ? ['.......aasSSSS..', '........aasSs...', '.........aa.....'] : ['......aasSSSS...', '.......aasSs....', '........aa......'];
  const h2 = cut(H0, k => [[13, jaw(k)[0].replace(/S/g, 'i').replace('aai', 'aaS')], [14, jaw(k)[1]], [15, jaw(k)[2]], [16, blank], [17, blank]]);
  const h3 = cut(H0, k => [[13, jaw(k)[0]], [14, jaw(k)[1]], [15, jaw(k)[2]], [16, blank], [17, blank]]);
  const P0 = KEEPER_MASTER.pal;
  return [
    { head: H0, pal: P0 },
    { head: h1, pal: Object.assign({}, P0, { 1: '#4a4650', 2: '#6e6a76', 3: '#9a96a2', 4: '#c4c0cc', 5: '#e0dee6' }) },
    { head: h2, pal: Object.assign({}, P0, { 1: '#26222a', 2: '#3a3440', 3: '#56505e', 4: '#746c7c', 5: '#948a9c' }) },
    { head: h3, pal: Object.assign({}, P0, { 1: '#0e0a10', 2: '#1c1620', 3: '#2c2430', 4: '#463c4c', 5: '#62566a', w: '#8a2a20' }) },
  ];
})();
// (the ones who held the pass with him, plan 53: their own hair, on his young body) hu 1 brown, 2 red, 3 grey-blond, 4 sandy
const MASTER_HAIR = [null,
  { 1: '#2a1a10', 2: '#4a2e1a', 3: '#6a4428', 4: '#8a5e3a', 5: '#a87a50', w: '#2a2230' },
  { 1: '#3a1410', 2: '#5e2218', 3: '#82341e', 4: '#a84c2a', 5: '#c86a3c', w: '#2a2230' },
  { 1: '#4a4636', 2: '#6e6a52', 3: '#948e6e', 4: '#b8b08c', 5: '#d6cea8', w: '#2a2230' },
  { 1: '#3a2c16', 2: '#5e4826', 3: '#82663a', 4: '#a68850', 5: '#c8a86a', w: '#2a2230' }];
const MASTER_STEEL = { blade: ['#3e424c', '#7e8490', '#c4cad4', '#f4f6fa'], iron: ['#141216', '#2a2630', '#4a4452', '#6a6474'], lac: ['#0a0608', '#1e1216', '#3a2228', '#5a3a40'] };
const mtrP = o => Object.assign({ rEf: 2.6, rEs: 5.2, rEu: 15.6, rHf: 5.2, rHs: 1.4, rHu: 18.6, lEf: 2.4, lEs: -4.6, lEu: 16.4, lHf: 5.4, lHs: 0.2, lHu: 19.6,
  dip: 0, pa: -1.62, pl: 21, look: 0, ff: 0, fb: 0, drop: 0, slx: 0, jy: 0, lean: 0, hx: 0, ffy: 0, fby: 0, fl: 1, yg: 0, sw: 0, sh: 0, hu: 0, bk: 0 }, o);
const MASTER_POSES = {
  // as in town: both hands on the end of the grip, the point planted before him
  lean: mtrP({}),
  // a low guard: the sword's point up at the party, feet set apart
  ready: mtrP({ rEf: 3.6, rEs: 4.2, rEu: 15, rHf: 7.2, rHs: 1.6, rHu: 16.2, lEf: 3.6, lEs: -3.4, lEu: 15.4, lHf: 7.0, lHs: -0.4, lHu: 16.8, dip: 1, pa: 0.42, ff: 4, fb: -3, drop: 1 }),
  // up over his head, the sword laid back behind him
  raise: mtrP({ rEf: 1.6, rEs: 4.4, rEu: 21, rHf: 1.2, rHs: 2, rHu: 27, lEf: 1.6, lEs: -3.4, lEu: 21, lHf: 1.2, lHs: 0.2, lHu: 27.6, dip: -1, pa: 2.5, ff: 2, fb: -2 }),
  // the cut landed: down through, the body over the front foot
  cut: mtrP({ rEf: 6, rEs: 3, rEu: 16, rHf: 9.4, rHs: 1, rHu: 14, lEf: 6, lEs: -2.4, lEu: 16.4, lHf: 9.2, lHs: -0.6, lHu: 14.6, dip: 2, pa: -0.18, ff: 8, fb: -6, drop: 2 }),
  // hit: rocked back, the sword swung out wide, side on
  hurt: mtrP({ rEf: 0, rEs: 5.6, rEu: 15, rHf: -1, rHs: 6, rHu: 12, lEf: 1, lEs: -5, lEu: 15.6, lHf: 2, lHs: -6, lHu: 13, dip: -1, pa: -2.4, look: 2, ff: 1, fb: -4 }),
};
// (plan 53 step 3) the poses his moves go through. A guard to step from, the two halves of a walking step, the low cut,
// the light tap of Footwork, the point of Who's tired?, the flick of Pick it up, and the slow first form.
Object.assign(MASTER_POSES, {
  stepA: Object.assign({}, MASTER_POSES.ready, { ff: 7, fb: -5, drop: 0, dip: 0 }),
  stepB: Object.assign({}, MASTER_POSES.ready, { ff: -2, fb: 4, drop: 1, dip: 1 }),
  // the sword taken back low behind him, the weight on the back foot
  lowBack: mtrP({ rEf: 0.6, rEs: 5, rEu: 14.4, rHf: -1.6, rHs: 4, rHu: 12.6, lEf: 0.8, lEs: -3.2, lEu: 14.6, lHf: -1.2, lHs: 2.4, lHu: 13.2, dip: 1, pa: -2.8, ff: 4, fb: -5, drop: 2 }),
  // and swept through low, level, out past them
  lowCut: mtrP({ rEf: 6.4, rEs: 2.6, rEu: 14.6, rHf: 9.6, rHs: 0.4, rHu: 13.4, lEf: 6, lEs: -2.2, lEu: 15, lHf: 9.4, lHs: -0.8, lHu: 13.8, dip: 2, pa: -0.08, ff: 7, fb: -5, drop: 3 }),
  // Footwork: the sword held up and in, short; then a tap, a flick of the wrists
  tapBack: mtrP({ rEf: 3, rEs: 4.2, rEu: 17.6, rHf: 4.2, rHs: 2, rHu: 21, lEf: 3, lEs: -3, lEu: 17.6, lHf: 4.2, lHs: 0.2, lHu: 21.6, dip: 0, pa: 1.1, ff: 5, fb: -2 }),
  tap: mtrP({ rEf: 6, rEs: 2.6, rEu: 17, rHf: 9, rHs: 0.6, rHu: 18, lEf: 5.6, lEs: -2.4, lEu: 17.4, lHf: 8.6, lHs: -0.6, lHu: 18.6, dip: 1, pa: 0.12, ff: 6, fb: -3 }),
  // Who's tired?: side on, the sword out at arm's length pointing, the other hand behind his back
  point: mtrP({ rEf: 5.6, rEs: 3, rEu: 19, rHf: 10.4, rHs: 0.6, rHu: 20, lEf: -1.6, lEs: -4.6, lEu: 14.6, lHf: -3.4, lHs: -1, lHu: 12.4, dip: -1, pa: 0.02, look: 1, ff: 4, fb: -4 }),
  // a thrust off the point, the front foot out
  jab: mtrP({ rEf: 7, rEs: 2.4, rEu: 17.6, rHf: 12, rHs: 0.4, rHu: 17.6, lEf: -1.6, lEs: -4.6, lEu: 14.6, lHf: -3.4, lHs: -1, lHu: 12.4, dip: 2, pa: -0.02, look: 1, ff: 10, fb: -6, drop: 2 }),
  // Pick it up: the point down and under, then flicked up hard
  flickBack: mtrP({ rEf: 5, rEs: 3, rEu: 14.6, rHf: 7.6, rHs: 1, rHu: 13.4, lEf: 4.6, lEs: -2.4, lEu: 15, lHf: 7.2, lHs: -0.4, lHu: 14, dip: 2, pa: -0.7, ff: 6, fb: -4, drop: 2 }),
  flick: mtrP({ rEf: 5, rEs: 3, rEu: 18.6, rHf: 7.4, rHs: 1, rHu: 22.6, lEf: 4.6, lEs: -2.4, lEu: 19, lHf: 7, lHs: -0.4, lHu: 23.4, dip: -1, pa: 1.35, ff: 6, fb: -3 }),
  // The First Form: raised straight up, tall and very still, then down
  formUp: mtrP({ rEf: 2.4, rEs: 3.6, rEu: 23, rHf: 3.4, rHs: 1.4, rHu: 29, lEf: 2.4, lEs: -2.6, lEu: 23, lHf: 3.4, lHs: -0.2, lHu: 29.4, dip: -2, pa: 1.62, ff: 3, fb: -3 }),
  formDown: mtrP({ rEf: 6.4, rEs: 2.6, rEu: 16.4, rHf: 9.4, rHs: 0.8, rHu: 15.4, lEf: 6, lEs: -2, lEu: 16.8, lHf: 9.2, lHs: -0.4, lHu: 16, dip: 2, pa: -0.3, ff: 8, fb: -5, drop: 2 }),
  // the end of the fight: the sword lowered, point on the floor beside him, standing straight
  lower: mtrP({ rEf: 1.4, rEs: 5.6, rEu: 15, rHf: 2.6, rHs: 6.6, rHu: 12.6, lEf: -0.6, lEs: -5, lEu: 15, lHf: 0.6, lHs: -5.4, lHu: 12.4, dip: -1, pa: -1.9, ff: 0, fb: 0 }),
});
MASTER_POSES.home = MASTER_POSES.lean;
// adv: how far from his place to the one he goes for (0 at home, 1 there). The steps in, the steps back, and every strike pose at 1.
{
  const P = MASTER_POSES, at = (k, adv) => Object.assign({}, P[k], { adv });
  for (const k of ['raise', 'cut', 'lowBack', 'lowCut', 'tapBack', 'tap', 'jab', 'flickBack', 'flick', 'formUp', 'formDown']) P[k].adv = 1;
  Object.assign(P, { readyF: at('ready', 1), pointF: at('point', 1), lowerF: at('lower', 1), stepAF: at('stepA', 1), stepBF: at('stepB', 1),
    stepB2: at('stepB', 0.62), stepA2: at('stepA', 0.3) });
  P.stepA.adv = 0.35; P.stepB.adv = 0.7;
}

// His legs: the town picture split down the middle; each half leans by rows so its foot lands where the pose puts it.
// (2026-12-18, the user: "why cant we get ink master level animations". Jointed legs were tried and turned down by me:
// at his size, under the wide trousers, they read as a man kneeling. What his body lacked was everything above the feet:
// it could not lean, and it could not put its weight over one foot. New channels:)
//   lean  the shoulders and head forward of the hips, pixels (the torso picture is sheared by rows; the arms go with it)
//   hx    the hips carried forward of where he stands, pixels: the feet stay on their spots, so his weight rides from
//         the back foot to the front one       ffy fby  the front and the back foot lifted off the floor (a step)
function masterLegs(ch, sx, hx, ff, fb, drop, ffy, fby) {
  const rows = MASTER_K.legs.SE, n = rows.length, y0 = -15 + drop;
  for (const [c0, c1, dx, up] of [[0, 8, fb - hx, fby], [8, 16, ff - hx, ffy]]) {
    rows.forEach((row, j) => {
      const k = j / (n - 1), off = Math.round(dx * k * k), part = row.slice(c0, c1);
      // (bent knees: the upper rows sit lower with the hips, the feet stay on the floor; a lifted foot shortens its half)
      const y = Math.round(y0 + j * (n - drop - up) / n);
      prPart(); prArt(['.'.repeat(c0) + part], ch, sx + hx - 8 + off, y);
    });
  }
}

// (2026-12-19, from the user's seven reference sheets, docs/look/foes/master/refs) His legs, jointed, in wide trousers
// gathered at the ankle, bare ankles, sandals. A leg whose foot is ahead of the hips bends its knee forward, one whose
// foot is behind them bends it back, so a wide stance opens into the sheets' "A" and a lunge has a long back leg.
// hip: where the legs hang from. fx: the foot on the floor, from where he stands. up: that foot lifted.
const MASTER_LEG = { thigh: 7, shin: 7.2 };
function masterLegAt(hip, fx, up, fy) {
  // (a foot planted further off than the leg is long: the leg is drawn long and straight to it, as the sheets' lunges are)
  const F = { x: fx, y: fy - 2 - up }, dx = F.x - hip.x, dy = F.y - hip.y, D0 = Math.hypot(dx, dy), st = clamp(D0 / (MASTER_LEG.thigh + MASTER_LEG.shin - 0.05), 1, 1.7), L1 = MASTER_LEG.thigh * st, L2 = MASTER_LEG.shin * st, D = Math.min(D0, L1 + L2 - 0.05);
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), side = clamp(dx / 3 + 0.35, -1, 1);
  const K = { x: hip.x + Math.cos(a - k * side) * L1, y: hip.y + Math.sin(a - k * side) * L1 };
  const u = Math.hypot(F.x - K.x, F.y - K.y) || 1, Fr = { x: K.x + (F.x - K.x) / u * Math.min(u, L2), y: K.y + (F.y - K.y) / u * Math.min(u, L2) };
  return { H: hip, K, F: Fr };
}
function masterLeg(L, W, far, R) {
  const mx = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }), A = mx(L.K, L.F, 0.62);
  prPart(); prCap(A, L.F, 1.1, 1.0, R.hand);
  prPart(); prCap({ x: L.F.x - 1.6, y: L.F.y + 1 }, { x: L.F.x + 2.8, y: L.F.y + 1.1 }, 1.0, 0.9, R.sandal); prDot({ x: L.F.x + 0.6, y: L.F.y - 0.2 }, R.sandal.h);
  prPart(); prChain([{ x: L.H.x, y: L.H.y + 1 }, L.K, A], [3.3, 4.1, 2.5], W);
  if (typeof prStrokes === 'function') prStrokes(W, Math.PI / 2, { len: 7, wid: 1, seed: far ? 6 : 5, clump: 0.25 });
  prPart(); prCap({ x: A.x - 1.9, y: A.y }, { x: A.x + 1.9, y: A.y }, 0.8, 0.8, far ? R.hakF : R.hak);
}

ART.master = {
  clothFlip: true,
  // his sash's two tails, and the loose hair off his topknot: they trail every move and settle a moment late
  cloth(p, t) {
    const drop = Math.round(p.drop), lift = -Math.round(p.dip) - drop + Math.round(p.jy || 0), sx = Math.round(p.slx || 0) + Math.round(p.hx || 0), lean = p.lean || 0;
    const by = -(KEEP.hip + KEEP.chest) + 8 - lift, fwd = clamp(lean / 6, -1, 1), hx = sx + Math.round(lean * 1.1), hy = -(KEEP.hip + 24) - lift;
    return {
      sash1: { at: { x: sx - 5 + lean * 0.25, y: by + 1 }, dir: 162 + 14 * fwd, n: 4, seg: 2.2, droop: 0.4, K: 11, Z: 0.34, wave: 5, wf: 2.3, bend: 70, front: 10 },
      sash2: { at: { x: sx - 5 + lean * 0.25, y: by + 2 }, dir: 140 + 12 * fwd, n: 4, seg: 1.9, droop: 0.5, K: 13, Z: 0.38, wave: 4, wf: 2.9, bend: 70, front: 10 },
      knot: { at: { x: hx - 2, y: hy + 2 }, dir: 172 + 14 * fwd, n: 5, seg: 1.7, droop: 0.45, K: 14, Z: 0.36, wave: 7, wf: 3.1, bend: 80, front: 8 },
    };
  },
  rest: 'lean', facing: 'left', poses: MASTER_POSES, mass: 0.8, stride: 14, hitY: 26, hitX: 4, front: 6, tall: 46, face: { x: 4, y: -36 },
  shoulder: p => ({ x: 4, y: -28 }),
  hurt: (h, p) => ({ dip: p.dip - 1, look: 2 }),
  idle(p, t) { p.dip += Math.floor(t * 10) % 32 < 16 ? 0 : -1; },
  draw(p, st, o = {}) {
    const ai = clamp(Math.round(p.yg || 0), 0, 3), hu = clamp(Math.round(p.hu || 0), 0, MASTER_HAIR.length - 1), age = MASTER_AGES[ai], ak = ai + '|' + hu;
    if (MASTER_K.ak !== ak) { MASTER_K.ak = ak; MASTER_K.head = age.head; MASTER_K.pal = hu ? Object.assign({}, age.pal, MASTER_HAIR[hu]) : age.pal; MASTER_K.chars = null; MASTER_K.R = null; }
    const K = MASTER_K, ch = keeperChars(K), R = K.R, H = KEEP.hip, C = KEEP.SC, TILT = KEEP.TILT;
    if (!MASTER_K.RS) { MASTER_K.RS = {}; for (const k in MASTER_STEEL) { const [d, m, l, h] = MASTER_STEEL[k]; MASTER_K.RS[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; } }
    if (MASTER_K.rk !== ak) { MASTER_K.rk = ak; const mk = (d, m, l, h) => ({ d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }), pl = K.pal;
      Object.assign(R, { hak: mk('#0a0c0c', '#202828', '#34403e', '#56625e'), hakF: mk('#060808', '#141a1a', '#222c2a', '#3a4644'), sash: mk('#3a2810', '#6a4a1a', '#b07c2a', '#e0b050'),
        sandal: mk('#221c1a', '#463c38', '#6a5c54', '#8e8076'), hair: mk(pl[1], pl[2], pl[3], pl[5]) }); }
    const CL = o.cloth || clothRest(ART.master.cloth(p, 0));
    const RS = MASTER_K.RS, sw = Math.round(p.sw || 0), young = Math.round(p.yg || 0) >= 3;
    const drop = Math.round(p.drop), lift = -Math.round(p.dip) - drop + Math.round(p.jy || 0), sx0 = Math.round(p.slx || 0), hxx = Math.round(p.hx || 0), sx = sx0 + hxx, lean = p.lean || 0, lA = Math.round(lean * 0.9);
    const Q = ([fw, sd, u]) => ({ x: sx + lA + C * fw - C * sd, y: (C * fw + C * sd) * TILT - u - lift });
    prBegin(-60, -80, 60, 24);
    const arm = (E, Hd, s) => {
      const s0 = [0, s * K.sh, H + 5.6], A = Q(s0), e = Q(E), h = Q(Hd), [w0, w1, w2, w3] = K.armW;
      prPart(); prCap(A, e, w0, w1, R.sleeve); prEll({ x: A.x, y: A.y - 0.4 }, w0 + 0.4, w0, R.sleeve);
      prPart(); prCap(e, h, w2, w3, R.fore);
      prPart(); prEll(h, 1.35, 1.25, R.hand);
      return h;
    };
    const look = MASTER_LOOK[Math.round(clamp(p.look, 0, 2))];
    arm([p.lEf, p.lEs, p.lEu], [p.lHf, p.lHs, p.lHu], -1);
    { const jy = -Math.round(p.jy || 0), hipY = -15 + drop + jy, bk = masterLegAt({ x: sx - 1.6, y: hipY }, sx0 + Math.round(p.fb) - 1, Math.round(p.fby || 0), jy), fr = masterLegAt({ x: sx + 1.6, y: hipY }, sx0 + Math.round(p.ff) + 1, Math.round(p.ffy || 0), jy);
      masterLeg(bk, R.hakF, true, R);
      for (const c of [CL.sash1, CL.sash2]) if (c) { prPart(); prNoRim(); prChain(c, [0.9, 0.9, 0.8, 0.7, 0.6].slice(0, c.length), R.sash); }
      masterLeg(fr, R.hak, false, R); }
    K.torso.SE.forEach((row, j) => { prPart(); prArt([row], ch, sx - row.length / 2 + Math.round(lean * clamp((11 - j) / 11, 0, 1)), -(H + KEEP.chest) + j - (j < 8 ? lift : j < 9 ? Math.min(0, -lift) : drop)); });
    // (plan 53 section 0) at the pass: a black sheath through his sash on the left hip, the hilt forward when the sword is in it
    const beltY = -(H + KEEP.chest) + 8 - lift;
    if (young) {
      prPart(); prCap({ x: sx + 5, y: beltY + 1 }, { x: sx - 17, y: beltY + 8 }, 1.3, 1.1, RS.lac);
      prPart(); prEll({ x: sx - 17, y: beltY + 8 }, 1.1, 1.1, RS.iron);
      if (p.sh > 0.5) { prPart(); prCap({ x: sx + 4, y: beltY + 1 }, { x: sx + 10, y: beltY - 2 }, 1.1, 1.1, R.fore); prPart(); prEll({ x: sx + 4, y: beltY + 1 }, 1.7, 1.7, RS.iron); }
    }
    prPart();
    const hv = K.head[look] || K.head.SE;
    prArt(hv, ch, sx - 8 + Math.round(lean * 1.1) + (look === 'E' ? 1 : look === 'S' ? -1 : 0), -(H + 24) - lift + Math.round(Math.abs(lean) * 0.18));
    if (CL.knot) { prPart(); prNoRim(); prChain(CL.knot, [0.9, 0.8, 0.7, 0.6, 0.5], R.hair); for (let i = 1; i < CL.knot.length; i += 2) prDot(CL.knot[i], R.hair.h); }
    // the near arm and the sword (KEEPER_MASTER.draw.front, with the angle and length as channels)
    const h = arm([p.rEf, p.rEs, p.rEu], [p.rHf, p.rHs, p.rHu], 1), a = p.pa, L = Math.min(p.pl, m64Floor(Object.assign({}, p)).pl);          // (the floor rule on every frame, a reached key too: no one-frame long blade)
    const tip = { x: h.x + Math.cos(a) * L, y: h.y - Math.sin(a) * L }, butt = { x: h.x - Math.cos(a) * 2.6, y: h.y + Math.sin(a) * 2.6 };
    if (sw === 0) {
      prPart(); prCap(butt, tip, 1.1, 0.8, R.wood);
      prPart(); prCap(butt, { x: h.x + Math.cos(a) * 3, y: h.y - Math.sin(a) * 3 }, 1.1, 1.1, R.fore);
      prPart(); prEll({ x: h.x + Math.cos(a) * 3.6, y: h.y - Math.sin(a) * 3.6 }, 1.6, 1.6, R.wood);
    } else if (sw === 2 && !(p.sh > 0.5)) {          // the steel one: longer, thin, a dark square guard
      const T2 = { x: h.x + Math.cos(a) * (L + 4), y: h.y - Math.sin(a) * (L + 4) };
      prPart(); prCap({ x: h.x + Math.cos(a) * 3.4, y: h.y - Math.sin(a) * 3.4 }, T2, 0.9, 0.5, RS.blade);
      prPart(); prCap(butt, { x: h.x + Math.cos(a) * 3, y: h.y - Math.sin(a) * 3 }, 1.1, 1.1, R.fore);
      prPart(); prEll({ x: h.x + Math.cos(a) * 3.4, y: h.y - Math.sin(a) * 3.4 }, 1.7, 1.7, RS.iron);
    }
    prPart(); prEll(h, 1.3, 1.2, R.hand);
    const hl = Q([p.lHf, p.lHs, p.lHu]); if (Math.hypot(hl.x - h.x, hl.y - h.y) < 4) { prPart(); prEll(hl, 1.3, 1.2, R.hand); }
    return sprKeep(st, true, o.tint, '#ffd6a8');
  },
};
KITS.master = { name: 'The Master', art: 'master', boss: true, hp: 30000, stats: { str: 80, mag: 40, def: 26, res: 26, spd: 30 }, stagger: 60, moves: [] };

// ---------------------------------------------------------------- (plan 64) the three stances and the moves they go through
// Moved here from tools/master64.html (step 1, approved 2026-12-17), with the three fixes asked for: the ash flame has a
// darker rim and more height so it reads beside his white hair; in Hip the sword lies back and down along his hip with the
// off hand over it there, so it reads as sheathed; the flashes keep the old body further behind the young one
// (master64-fx.js). Every pose of his new fight is named m64...; the moves are in js/foes/master64-moves.js.
{
  const P = MASTER_POSES, W = (b, o) => Object.assign({}, P[b] || b, o);
  // the three waiting poses. Low: standing tall, the sword in one hand, the point a hand above the boards
  P.m64Low = mtrP({ rEf: 2.2, rEs: 6.0, rEu: 15.4, rHf: 4.4, rHs: 6.2, rHu: 12.8, lEf: 0.8, lEs: -5.2, lEu: 15.2, lHf: 3.4, lHs: -1.8, lHu: 14.8, dip: -1, pa: -0.4, ff: 2, fb: -2 });
  // Hip: side on and sunk, the sword laid back and down along his left hip, the right hand on the grip at the sash and the
  // left hand just behind it, over the wood where a sheath's mouth would be
  P.m64Hip = mtrP({ rEf: 3.0, rEs: 2.6, rEu: 15.6, rHf: 4.2, rHs: 0, rHu: 16.5, lEf: -0.6, lEs: -4.6, lEu: 15, lHf: -1.57, lHs: -1.2, lHu: 12.15, dip: 2, pa: -2.75, look: 1, ff: 7, fb: -5, drop: 2 });
  // High: both hands over his head, the sword laid back, feet set apart (the flame on it: masterFlame)
  P.m64High = mtrP({ rEf: 2.8, rEs: 4.8, rEu: 22, rHf: 2.4, rHs: 1.8, rHu: 27.2, lEf: 2.8, lEs: -3.8, lEu: 22, lHf: 2.4, lHs: 0, lHu: 27.8, dip: -1, pa: 2.25, ff: 5, fb: -4, drop: 1 });
  // the two halves of a step in each stance (the arms and sword stay as they are; the feet and the weight move)
  P.m64LowA = W('m64Low', { ff: 10, fb: -7, dip: 0, drop: 2 }); P.m64LowB = W('m64Low', { ff: -3, fb: 6, dip: 0, drop: 2 });
  P.m64HipA = W('m64Hip', { ff: 10, fb: -7, drop: 2 }); P.m64HipB = W('m64Hip', { ff: -2, fb: 6, drop: 3 });
  P.m64HighA = W('m64High', { ff: 10, fb: -7, drop: 2 }); P.m64HighB = W('m64High', { ff: -3, fb: 6, drop: 2 });
  // ---- Low
  // Rising Cut: the point put down on the boards in front of him, knees bent; then up through, the arm thrown high
  P.m64RcLoad = mtrP({ rEf: 4.4, rEs: 4.6, rEu: 13.2, rHf: 8.6, rHs: 3.4, rHu: 9.6, lEf: 0.6, lEs: -5, lEu: 14.6, lHf: 2.8, lHs: -2.4, lHu: 13.6, dip: 3, pa: -1.05, ff: 8, fb: -5, drop: 3 });
  P.m64RcCut = mtrP({ rEf: 6.4, rEs: 2.6, rEu: 21, rHf: 9.4, rHs: 1.2, rHu: 25.4, lEf: -0.4, lEs: -5, lEu: 15.4, lHf: -1.6, lHs: -2.6, lHu: 13.4, dip: -2, pa: 1.2, ff: 11, fb: -6, drop: 0 });
  P.m64RcHold = W('m64RcCut', { rHu: 26.6, rHf: 7.6, pa: 1.62, dip: -1, ff: 10, fb: -5 });
  // Three Doors: high (raised, then down at head height), low (back low, then swept at the shins), middle (drawn back side
  // on, then straight in)
  P.m64TdUp = mtrP({ rEf: 2.6, rEs: 4.6, rEu: 21.6, rHf: 2.6, rHs: 2.4, rHu: 27.6, lEf: 0.6, lEs: -5, lEu: 15, lHf: 2.4, lHs: -2.2, lHu: 14.2, dip: -1, pa: 2.1, ff: 6, fb: -3 });
  P.m64TdHigh = mtrP({ rEf: 6.2, rEs: 3, rEu: 18.6, rHf: 10.2, rHs: 1, rHu: 19.4, lEf: 0.6, lEs: -5, lEu: 15, lHf: 2.4, lHs: -2.2, lHu: 14.2, dip: 1, pa: -0.08, ff: 9, fb: -5, drop: 1 });
  P.m64TdLowB = mtrP({ rEf: 0.4, rEs: 5.4, rEu: 14.2, rHf: -1.8, rHs: 4.6, rHu: 11.6, lEf: 1, lEs: -4.6, lEu: 15, lHf: 3.6, lHs: -1.4, lHu: 15.2, dip: 2, pa: -2.75, ff: 6, fb: -5, drop: 3 });
  P.m64TdLow = mtrP({ rEf: 6.6, rEs: 2.8, rEu: 13.8, rHf: 10.4, rHs: 0.6, rHu: 11.4, lEf: 1, lEs: -4.6, lEu: 15, lHf: 3.6, lHs: -1.4, lHu: 15.2, dip: 3, pa: -0.5, ff: 10, fb: -6, drop: 4 });
  P.m64TdMidB = mtrP({ rEf: 0.6, rEs: 4.8, rEu: 17, rHf: 0.4, rHs: 2.6, rHu: 17.6, lEf: 4.4, lEs: -3, lEu: 17.2, lHf: 7.8, lHs: -0.6, lHu: 17.8, dip: 0, pa: 0.04, look: 1, ff: 5, fb: -5, drop: 1 });
  P.m64TdMid = mtrP({ rEf: 7.4, rEs: 2.4, rEu: 17.4, rHf: 12.6, rHs: 0.4, rHu: 17.4, lEf: -1.6, lEs: -4.8, lEu: 14.6, lHf: -3.6, lHs: -1, lHu: 12.6, dip: 2, pa: -0.02, look: 1, ff: 12, fb: -7, drop: 2 });
  // Down the Row: the sword trailed low behind him as he walks, then brought round flat as he passes each of them
  P.m64DrTrail = W('m64Low', { rEf: 0.8, rEs: 5.6, rEu: 14.6, rHf: -0.6, rHs: 5.4, rHu: 12.2, pa: -2.95, ff: 6, fb: -4 });
  P.m64DrCut = mtrP({ rEf: 6, rEs: 2.8, rEu: 16, rHf: 10.4, rHs: 0.4, rHu: 15.6, lEf: 0.4, lEs: -5, lEu: 15, lHf: 2.2, lHs: -2.4, lHu: 14, dip: 1, pa: 0.32, ff: 8, fb: -3, drop: 1, look: 1 });
  P.m64DrPast = W('m64DrCut', { pa: 0.9, rHf: 8.6, rHu: 18.6, ff: 2, fb: 4, look: 0 });
  // First Cut: both hands up by the right shoulder, the sword upright; then a long step and down across, the weight all
  // forward; held there while the line opens
  P.m64FcSet = mtrP({ rEf: 2.2, rEs: 5.6, rEu: 19.6, rHf: 3.2, rHs: 3.8, rHu: 23.4, lEf: 2.8, lEs: -2.6, lEu: 19.4, lHf: 3.4, lHs: 2.4, lHu: 21.8, dip: 0, pa: 1.75, ff: 4, fb: -4, drop: 1 });
  P.m64FcCut = mtrP({ rEf: 7, rEs: 2.4, rEu: 16, rHf: 11.2, rHs: 0.6, rHu: 14.6, lEf: 6.6, lEs: -1.8, lEu: 16.2, lHf: 10.6, lHs: -0.4, lHu: 15.2, dip: 3, pa: -0.52, ff: 14, fb: -9, drop: 4 });
  P.m64FcHold = W('m64FcCut', { pa: -0.66, rHu: 14, lHu: 14.6, dip: 2, drop: 3 });
  // ---- Hip (a draw: the right hand takes the sword off the hip and out in one line; the left hand stays where the sheath is)
  P.m64HdCut = mtrP({ rEf: 7, rEs: 2.6, rEu: 19.4, rHf: 12, rHs: 0.6, rHu: 20.6, lEf: -0.8, lEs: -4.6, lEu: 15, lHf: -1.6, lHs: -1.6, lHu: 12.6, dip: 1, pa: 0.62, look: 1, ff: 11, fb: -7, drop: 2 });
  P.m64HdFol = W('m64HdCut', { rHf: 10, rHu: 23.6, pa: 1.12, dip: 0 });
  // the draw the other way: a back-hand cut, down and across
  P.m64HbCut = mtrP({ rEf: 6.4, rEs: 3.4, rEu: 18, rHf: 11, rHs: 2.4, rHu: 15.2, lEf: -0.8, lEs: -4.6, lEu: 15, lHf: -1.6, lHs: -1.6, lHu: 12.6, dip: 2, pa: -0.42, look: 2, ff: 9, fb: -6, drop: 3 });
  P.m64HbFol = W('m64HbCut', { rHf: 8.4, rHu: 13.2, pa: -0.9 });
  // the run of Crossing: bent low, the hand on the grip, going flat out
  P.m64HrunA = W('m64Hip', { ff: 12, fb: -8, dip: 4, drop: 3 }); P.m64HrunB = W('m64Hip', { ff: 2, fb: 6, dip: 4, drop: 2 });
  // weapons locked at the guards: both hands on the grip, the sword upright across his face, leaning in; and leaning harder
  P.m64Lock = mtrP({ rEf: 6, rEs: 3, rEu: 19.6, rHf: 9.6, rHs: 1.4, rHu: 20.6, lEf: 5.4, lEs: -2.2, lEu: 19.6, lHf: 9.2, lHs: -0.2, lHu: 21.2, dip: 3, pa: 1.35, ff: 9, fb: -7, drop: 2 });
  P.m64LockIn = W('m64Lock', { rHf: 10.8, lHf: 10.4, dip: 4, ff: 11, fb: -9, drop: 3, pa: 1.2 });
  // thrown off the lock (a clash he lost): rocked back, the sword knocked up and out
  P.m64Thrown = mtrP({ rEf: 1.4, rEs: 5.2, rEu: 20, rHf: 0.6, rHs: 4.6, rHu: 24, lEf: 1, lEs: -5, lEu: 15, lHf: 2.6, lHs: -4.4, lHu: 13.4, dip: -3, pa: 2.5, look: 2, ff: 1, fb: -6, drop: 0 });
  // Long Draw: lower still, very still; then out at the far side, the sword out level, side on
  P.m64LdStill = W('m64Hip', { dip: 4, drop: 4, ff: 9, fb: -7 });
  P.m64LdOut = mtrP({ rEf: 7.4, rEs: 2.2, rEu: 17.6, rHf: 12.8, rHs: 0.4, rHu: 17.6, lEf: -0.8, lEs: -4.6, lEu: 15, lHf: -1.6, lHs: -1.6, lHu: 12.6, dip: 3, pa: 0.08, look: 1, ff: 13, fb: -9, drop: 4 });
  // ---- High (both hands: from overhead straight down, or the flat sweep from the shoulder)
  P.m64FaUp = W('m64High', { rHu: 29, lHu: 29.6, rHf: 1.6, lHf: 1.6, pa: 2.62, dip: -2, ff: 6, fb: -4, drop: 0 });
  P.m64FaCut = mtrP({ rEf: 6.8, rEs: 2.6, rEu: 16.4, rHf: 10.4, rHs: 0.8, rHu: 14.4, lEf: 6.4, lEs: -2, lEu: 16.8, lHf: 10, lHs: -0.6, lHu: 15, dip: 3, pa: -0.62, ff: 10, fb: -6, drop: 3 });
  P.m64FaHold = W('m64FaCut', { pa: -0.8, rHu: 13.6, lHu: 14.2, dip: 2 });
  P.m64ArLoad = mtrP({ rEf: 0.6, rEs: 5.4, rEu: 21, rHf: -0.6, rHs: 3.6, rHu: 22.6, lEf: 0.8, lEs: -2.2, lEu: 21, lHf: -0.4, lHs: 1.6, lHu: 23, dip: 0, pa: 2.95, look: 1, ff: 7, fb: -5, drop: 2 });
  P.m64ArCut = mtrP({ rEf: 7.2, rEs: 2.6, rEu: 19.6, rHf: 12, rHs: 0.6, rHu: 19.6, lEf: 6.8, lEs: -2, lEu: 19.8, lHf: 11.6, lHs: -0.6, lHu: 20, dip: 2, pa: 0.06, look: 1, ff: 11, fb: -7, drop: 3 });
  P.m64ArFol = W('m64ArCut', { rHf: 8.4, rHs: -2, rHu: 20.6, lHf: 8, lHs: -3.6, pa: -0.5, look: 2 });
  // Kindling: the sword held upright before his face in both hands
  P.m64Kindle = mtrP({ rEf: 4.6, rEs: 3.2, rEu: 18.4, rHf: 6.8, rHs: 1.4, rHu: 19.4, lEf: 4.4, lEs: -2.2, lEu: 18.6, lHf: 6.6, lHs: -0.2, lHu: 20.4, dip: -1, pa: 1.57, ff: 3, fb: -3, drop: 0 });
  // ---- every stance: his Guard broken (the sword knocked out wide, a step back); Come Here (the sword lowered, side on to
  // the one he calls); the end (the sword lowered, point on the floor)
  P.m64Open = mtrP({ rEf: -0.6, rEs: 6, rEu: 16, rHf: -2.6, rHs: 7.6, rHu: 15.4, lEf: 1.4, lEs: -5, lEu: 15.4, lHf: 2.8, lHs: -4.6, lHu: 13.6, dip: -2, pa: -2.5, look: 2, ff: -1, fb: -6, drop: 1 });
  P.m64Call = mtrP({ rEf: 1.6, rEs: 5.4, rEu: 15.2, rHf: 2.8, rHs: 6.2, rHu: 12.6, lEf: -0.6, lEs: -5, lEu: 15, lHf: 0.4, lHs: -5.2, lHu: 12.6, dip: -1, pa: -1.72, look: 0, ff: 1, fb: -1 });
  P.m64Lower = W('lower', {});
  // where a strike pose stands: at the one he goes for (adv 1)
  for (const k of ['m64RcLoad', 'm64RcCut', 'm64RcHold', 'm64TdUp', 'm64TdHigh', 'm64TdLowB', 'm64TdLow', 'm64TdMidB', 'm64TdMid', 'm64DrCut', 'm64DrPast', 'm64FcCut', 'm64FcHold',
    'm64HdCut', 'm64HdFol', 'm64HbCut', 'm64HbFol', 'm64Lock', 'm64LockIn', 'm64Thrown', 'm64FaUp', 'm64FaCut', 'm64FaHold', 'm64ArLoad', 'm64ArCut', 'm64ArFol']) P[k].adv = 1;
  for (const k of ['m64Low', 'm64Hip', 'm64High', 'm64Call', 'm64DrTrail', 'm64FcSet', 'm64Kindle']) P[k + 'F'] = W(k, { adv: 1 });
  P.m64OpenF = W('m64Open', { adv: 0.86 });
  // the walk home after a break, the sword still out wide
  P.m64OpenA = W('m64Open', { ff: 3, fb: -4, dip: -1 }); P.m64OpenB = W('m64Open', { ff: -2, fb: -2, dip: 0, drop: 1 });
  // hit while his Guard stands: no flinch, the flat of the sword brought across in front of him (ART.master.hurt, master64-fx.js)
  P.m64Turn = mtrP({ rEf: 5.2, rEs: 1.6, rEu: 18, rHf: 8.4, rHs: -1, rHu: 18.6, lEf: 0.8, lEs: -5, lEu: 15.2, lHf: 3, lHs: -2, lHu: 14.6, pa: 1.95, look: 0 });
  // ---- (2026-12-18) his weight in every pose. Until now every one of these stood bolt upright over the middle of his feet
  // and only the arms and the feet differed, so a wind-up and a hit had the same body. Each is given where his hips are
  // over his feet (hx: back on the back foot to gather, over the front one to hit) and how far his shoulders are ahead
  // of his hips (lean), and a few a longer back leg. The feet's spots on the floor are as they were.
  const WT = {
    // (2026-12-19, from the reference sheets) wide feet, knees out; a lunge is a long straight back leg, not a squat
    m64Low: { lean: 4, hx: 1, ff: 7, fb: -7, drop: 3, dip: 1 }, m64Hip: { lean: 3, hx: -2, ff: 8, fb: -8, drop: 3 }, m64High: { lean: -1, hx: 0, ff: 7, fb: -7, drop: 2 },
    m64RcLoad: { lean: 6, hx: -3, ff: 9, fb: -8, drop: 6 }, m64RcCut: { lean: 3, hx: 5, ff: 10, fb: -11, drop: 3 }, m64RcHold: { lean: -1, hx: 2, ff: 6, fb: -6, drop: 1 },
    m64TdUp: { lean: -3, hx: -3, ff: 7, fb: -7, drop: 2 }, m64TdHigh: { lean: 6, hx: 5, ff: 10, fb: -10, drop: 3 }, m64TdLowB: { lean: 2, hx: -2 }, m64TdLow: { lean: 8, hx: 5, ff: 10, fb: -10, drop: 5, pa: -0.28, rHu: 10.6 },
    m64TdMidB: { lean: -3, hx: -4, fb: -8, ff: 7, drop: 3 }, m64TdMid: { lean: 7, hx: 7, ff: 12, fb: -13, drop: 3 },
    m64DrTrail: { lean: 3, hx: 1 }, m64DrCut: { lean: 5, hx: 4, ff: 10, fb: -9, drop: 3 }, m64DrPast: { lean: 2, hx: 2 },
    m64FcSet: { lean: -2, hx: -3 }, m64FcCut: { lean: 8, hx: 6, ff: 12, fb: -13, drop: 3 }, m64FcHold: { lean: 7, hx: 6, ff: 12, fb: -13, drop: 3 },
    m64HdCut: { lean: 5, hx: 5, ff: 10, fb: -10, drop: 3 }, m64HdFol: { lean: 3, hx: 5, ff: 10, fb: -9, drop: 2 }, m64HbCut: { lean: 6, hx: 4, ff: 10, fb: -10, drop: 3 }, m64HbFol: { lean: 5, hx: 3, ff: 9, fb: -9, drop: 2 },
    m64HrunA: { lean: 8, hx: 3 }, m64HrunB: { lean: 8, hx: 3 },
    m64Lock: { lean: 1, hx: -1, pa: 1.5, rHf: 8.4, lHf: 8, drop: 3, dip: 1, ff: 8, fb: -8 }, m64LockIn: { lean: 8, hx: 6, fb: -15, ff: 11, drop: 4, dip: 3, pa: 1.2, rHf: 11.6, lHf: 11.2 }, m64Thrown: { lean: -6, hx: -4 },
    m64LdStill: { lean: 6, hx: -2, ff: 9, fb: -8, drop: 6, dip: 3 }, m64LdOut: { lean: 8, hx: 7, ff: 13, fb: -15, drop: 4, dip: 2 },
    m64FaUp: { lean: -3, hx: -3, ff: 7, fb: -7, drop: 2 }, m64FaCut: { lean: 7, hx: 5, ff: 10, fb: -10, drop: 4 }, m64FaHold: { lean: 8, hx: 5, ff: 10, fb: -10, drop: 5 },
    m64ArLoad: { lean: -2, hx: -3 }, m64ArCut: { lean: 6, hx: 5, ff: 10, fb: -10, drop: 3 }, m64ArFol: { lean: 4, hx: 4, ff: 9, fb: -9, drop: 3 },
    m64Open: { lean: -4, hx: -3 }, m64Turn: { lean: -1 },
  };
  // (2026-12-18) after a draw that carried him past them he doesn't stay frozen in the lunge: he rises out of it, slowly,
  // the sword coming down to his side, and the cut opens as he gets there
  P.m64LdRise = W('m64LdOut', { drop: 1, dip: 1, ff: 7, fb: -6, pa: -0.62, rHf: 8.2, rHs: 1.6, rHu: 14.6, rEf: 4.2, rEu: 16.6, lHf: 0.6, lHu: 13.6, look: 0 }); P.m64LdRise.lean = 1; P.m64LdRise.hx = 1;
  for (const k in WT) for (const n of [k, k + 'F', k + 'A', k + 'B']) if (P[n]) Object.assign(P[n], n === k ? WT[k] : { lean: WT[k].lean || 0, hx: WT[k].hx || 0 });
  // every pose says where it stands (0: at home). A blend only moves the channels the pose it starts from has, so without
  // this his first step out of a stance stayed at home and then jumped a whole stride in one frame.
  for (const k in P) if (/^m64/.test(k) && P[k].adv == null) P[k].adv = 0;
  // Rising Cut's contact: the blade level and in front, rising through them (m64RcCut, straight up, is its follow-through)
  P.m64RcHit = W('m64RcCut', { pa: 0.3, rHf: 10.6, rHs: 1.6, rHu: 18.2, rEf: 6.2, rEu: 18, dip: 0, drop: 1, ff: 11, fb: -6 });
  // the point never goes into the boards (the user's rule for every swing): lifted to the floor, the hand where it is
  for (const k in P) if (/^m64/.test(k)) m64Lift(P[k]);
}
// The point at or above the floor (the user's rule for every swing): a blade that would go into the boards is drawn
// shorter, as if it pointed at the camera or away (a low cut round the body seen nearly from the side), never turned
// about, so a sweep stays one smooth motion. Its angle is left alone.
// A drawn pose with its point in the boards: the blade turned up about the hand until the point rests on them, pointing
// the same way (in front or behind), so it stays a whole blade
function m64Lift(p) {
  const s = masterSwordAt(p), L = Math.hypot(s.tx - s.hx, s.ty - s.hy); if (!L || s.ty <= -1) return p;
  const a = Math.asin(clamp((s.hy + 1) / L, -1, 1));
  let pa = Math.cos(p.pa) >= 0 ? a : Math.PI - a;
  while (pa - p.pa > Math.PI) pa -= Math.PI * 2; while (p.pa - pa > Math.PI) pa += Math.PI * 2;
  p.pa = pa; return p;
}
function m64Floor(p) {
  const s = masterSwordAt(p), sn = Math.sin(p.pa); if (s.ty <= -1 || sn >= -0.01) return p;
  const extra = Math.round(p.sw || 0) === 2 ? 4 : 0, L = (s.hy + 1) / sn;
  p.pl = Math.min(p.pl, Math.max(2, L - extra, p.pl * (1 + sn)));          // (2026-12-18) never shorter than its slant allows: a hand near the boards no longer shrinks it to a stub that snaps back as it levels
  return p;
}
// (plan 64, motion pass 2026-12-18) every cut gets five drawings: gathered, the top, the blade in them, through, spent.
// The top and through are made from the two drawn ones: the top is a little way from gathered toward the cut, the
// hands held back (the body has started, the point hasn't); through carries on past contact (the point most, the body
// least), never with the point into the boards. m64CutPoses('m64RcLoad', 'm64RcCut') -> ['m64RcCut_top', 'm64RcCut_thr'].
function m64CutPoses(g, c) {
  const P = MASTER_POSES, top = c + '_top', thr = c + '_thr';
  if (P[top]) return [top, thr];
  const G = P[g], C = P[c], o1 = {}, o2 = {}, body = /^(dip|drop|ff|fb|slx|jy|lean|hx|ffy|fby)$/, hand = /^[rl][EH][fsu]$/;
  for (const k in C) {
    const a = G[k] == null ? C[k] : G[k], b = C[k];
    if (k === 'adv' || k === 'look' || k === 'yg' || k === 'sw' || k === 'sh' || k === 'hu' || k === 'pl') { o1[k] = b; o2[k] = b; continue; }
    const w1 = body.test(k) ? 0.45 : hand.test(k) ? 0.22 : k === 'pa' ? 0.12 : 0.3, w2 = body.test(k) ? 0.12 : hand.test(k) ? 0.28 : k === 'pa' ? 0.4 : 0.2;
    o1[k] = a + (b - a) * w1; o2[k] = b + (b - a) * w2;
  }
  o1.adv = C.adv; o2.adv = C.adv;
  m64Lift(o1); m64Lift(o2);
  for (let n = 0; n < 4 && masterSwordAt(o2).ty > -1; n++) { o2.pa = (o2.pa + C.pa) / 2; for (const k in o2) if (hand.test(k)) o2[k] = (o2[k] + C[k]) / 2; }
  P[top] = o1; P[thr] = o2;
  return [top, thr];
}
// How his poses blend in his moves: in order, foot and hips first, then the hands, then the point (the hands catch up,
// the point whips through), and the hands travel on an arc round the shoulder, not a straight line from pose to pose.
// A walk's steps keep one speed over the ground (ease 'walk'; 'walk0' starts from still, 'walkN' comes to rest).
{
  const P = MASTER_POSES, SH = { f: 0, u: 24 }, body = /^(dip|drop|ff|fb|slx|jy|lean|hx|ffy|fby)$/, ang = (f, u) => Math.atan2(u - SH.u, f - SH.f);
  const E = (e, u) => (e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'lin' ? u : u * u * (3 - 2 * u));
  P._all = true;
  P._blend = function (cur, to, u, k) {
    if (!/^m64/.test(k.pose)) return null;
    const walk = /^walk/.test(k.ease || ''), out = {};
    const e = walk ? 'smooth' : k.ease, uB = E(e, clamp(u * 1.3, 0, 1)), uH = E(e, clamp((u - 0.08) / 0.92, 0, 1)), uP = E(e, clamp((u - 0.16) / 0.84, 0, 1));
    const uA = !walk ? E(e, u) : k.ease === 'walk0' ? u * u * (2 - u) : k.ease === 'walkN' ? 1 - (1 - u) * (1 - u) * (1 + u) : u;          // (each meets the steady pace at the joining step)
    for (const c in cur) {
      const a = cur[c], b = to[c] == null ? a : to[c];
      out[c] = c === 'adv' ? a + (b - a) * uA : walk ? a + (b - a) * E('smooth', u) : body.test(c) ? a + (b - a) * uB : c === 'pa' ? a + (b - a) * uP : a + (b - a) * uH;
    }
    // the arc: each hand and elbow's forward/up pair goes round the shoulder (radius and angle blended, the short way)
    if (!walk) for (const s of ['rH', 'lH', 'rE', 'lE']) {
      const f0 = cur[s + 'f'], u0 = cur[s + 'u'], f1 = to[s + 'f'], u1 = to[s + 'u']; if (f0 == null || f1 == null) continue;
      const r0 = Math.hypot(f0 - SH.f, u0 - SH.u), r1 = Math.hypot(f1 - SH.f, u1 - SH.u); if (r0 < 3 || r1 < 3) continue;
      const a0 = ang(f0, u0); let da = ang(f1, u1) - a0; da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const w = uH, r = r0 + (r1 - r0) * w, A = a0 + da * w;
      out[s + 'f'] = SH.f + Math.cos(A) * r; out[s + 'u'] = SH.u + Math.sin(A) * r;
    }
    // (2026-12-18) a real step: the foot that travels this pace comes off the boards in the middle of it, his body
    // rises over the standing leg and his shoulders roll a little toward the step
    if (walk) {
      const h = Math.sin(Math.PI * clamp(u, 0, 1)), dF = (to.ff || 0) - (cur.ff || 0), dB = (to.fb || 0) - (cur.fb || 0);
      if (Math.abs(dF) >= Math.abs(dB)) out.ffy = (out.ffy || 0) + h * 3; else out.fby = (out.fby || 0) + h * 3;
      out.drop = (out.drop || 0) - h * 1.2; out.lean = (out.lean || 0) + h * 1.2; out.hx = (out.hx || 0) + h * (dF > 0 ? 1.5 : -0.5);
    }
    return m64Floor(out);
  };
}
// Where his sword is, in his own frame (as ART.master.draw puts it): the hand and the point
function masterSwordAt(p) {
  const C = KEEP.SC, drop = Math.round(p.drop), lift = -Math.round(p.dip) - drop + Math.round(p.jy || 0), sx = Math.round(p.slx || 0) + Math.round(p.hx || 0) + Math.round((p.lean || 0) * 0.9);
  const hx = sx + C * p.rHf - C * p.rHs, hy = (C * p.rHf + C * p.rHs) * KEEP.TILT - p.rHu - lift, L = p.pl + (Math.round(p.sw || 0) === 2 ? 4 : 0);
  return { hx, hy, tx: hx + Math.cos(p.pa) * L, ty: hy - Math.sin(p.pa) * L };
}
// (plan 64) the flame on the wood: one thin body of fire along the edge of the sword and nowhere else, rising off it
// (skBlaze, the game's fire). Ash-pale now; gold in the flashes, when he was young. (X, Y): his feet on the stage, art
// pixels; d: -1 drawn facing left (as he stands), 1 facing right. Drawn behind the sword.
const MASTER_ASH = blazePal([[0.9, '#ffffff', 1], [0.72, '#ecebf4', 1], [0.54, '#bcb7ca', 1], [0.36, '#837d94', 0.95], [0.22, '#4b4658', 0.85], [0.12, '#221e28', 0.7]]);
const MASTER_GOLD = blazePal([[0.9, '#fffbe8', 1], [0.74, '#ffea96', 1], [0.56, '#ffc840', 1], [0.4, '#f09a20', 1], [0.26, '#b86414', 0.85], [0.14, '#6a3008', 0.5]]);
function masterFlame(q, X, Y, p, o = {}) {
  const s = masterSwordAt(p), d = o.d || -1, len = o.len || 22, from = o.from == null ? 0.2 : o.from;
  const ax = X + d * (s.hx + (s.tx - s.hx) * from), ay = Y + s.hy + (s.ty - s.hy) * from, bx = X + d * s.tx, by = Y + s.ty, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
  const x0 = Math.floor(Math.min(ax, bx)) - 10, x1 = Math.ceil(Math.max(ax, bx)) + 10, y0 = Math.floor(Math.min(ay, by)) - len - 14, y1 = Math.ceil(Math.max(ay, by)) + 3;
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    const k = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1), dd = Math.hypot(x - ax - dx * k, y + 2 - ay - dy * k);
    return dd < (o.w || 2.1) ? (o.heat == null ? 1 : o.heat) : 0;
  }, { len, wind: o.wind == null ? 0.04 : o.wind, seed: o.seed || 3, t: o.t || 0, pal: o.gold ? MASTER_GOLD : MASTER_ASH, wisp: o.wisp == null ? 0.35 : o.wisp, minCool: 0.06 });
}
