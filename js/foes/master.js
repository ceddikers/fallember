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

const MASTER_K = Object.assign({}, KEEPER_MASTER, { chars: null, R: null, st: null });
const MASTER_LOOK = ['SE', 'E', 'S'];
const mtrP = o => Object.assign({ rEf: 2.6, rEs: 5.2, rEu: 15.6, rHf: 5.2, rHs: 1.4, rHu: 18.6, lEf: 2.4, lEs: -4.6, lEu: 16.4, lHf: 5.4, lHs: 0.2, lHu: 19.6,
  dip: 0, pa: -1.62, pl: 21, look: 0, ff: 0, fb: 0, drop: 0, slx: 0, jy: 0, fl: 1 }, o);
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

// his legs: the town picture split down the middle; each half leans by rows so its foot lands at dx
function masterLegs(ch, ff, fb, drop) {
  const rows = MASTER_K.legs.SE, n = rows.length, y0 = -15 + drop;
  for (const [c0, c1, dx] of [[0, 8, fb], [8, 16, ff]]) {
    rows.forEach((row, j) => {
      const k = j / (n - 1), off = Math.round(dx * k * k), part = row.slice(c0, c1);
      // (bent knees: the upper rows sit lower with the hips, the feet stay on the floor)
      const y = Math.round(y0 + j * (n - drop) / n);
      prPart(); prArt(['.'.repeat(c0) + part], ch, -8 + off, y);
    });
  }
}

ART.master = {
  rest: 'lean', facing: 'left', poses: MASTER_POSES, mass: 0.8, stride: 14, hitY: 26, hitX: 4, front: 6, tall: 46, face: { x: 4, y: -36 },
  shoulder: p => ({ x: 4, y: -28 }),
  hurt: (h, p) => ({ dip: p.dip - 1, look: 2 }),
  idle(p, t) { p.dip += Math.floor(t * 10) % 32 < 16 ? 0 : -1; },
  draw(p, st, o = {}) {
    const K = MASTER_K, ch = keeperChars(K), R = K.R, H = KEEP.hip, C = KEEP.SC, TILT = KEEP.TILT;
    const drop = Math.round(p.drop), lift = -Math.round(p.dip) - drop + Math.round(p.jy || 0), sx = Math.round(p.slx || 0);
    const Q = ([fw, sd, u]) => ({ x: sx + C * fw - C * sd, y: (C * fw + C * sd) * TILT - u - lift });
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
    masterLegs(ch, Math.round(p.ff) + sx, Math.round(p.fb) + sx, drop);
    K.torso.SE.forEach((row, j) => { prPart(); prArt([row], ch, sx - row.length / 2, -(H + KEEP.chest) + j - (j < 8 ? lift : j < 9 ? Math.min(0, -lift) : drop)); });
    prPart();
    const hv = K.head[look] || K.head.SE;
    prArt(hv, ch, sx - 8 + (look === 'E' ? 1 : look === 'S' ? -1 : 0), -(H + 24) - lift);
    // the near arm and the sword (KEEPER_MASTER.draw.front, with the angle and length as channels)
    const h = arm([p.rEf, p.rEs, p.rEu], [p.rHf, p.rHs, p.rHu], 1), a = p.pa, L = p.pl;
    const tip = { x: h.x + Math.cos(a) * L, y: h.y - Math.sin(a) * L }, butt = { x: h.x - Math.cos(a) * 2.6, y: h.y + Math.sin(a) * 2.6 };
    prPart(); prCap(butt, tip, 1.1, 0.8, R.wood);
    prPart(); prCap(butt, { x: h.x + Math.cos(a) * 3, y: h.y - Math.sin(a) * 3 }, 1.1, 1.1, R.fore);
    prPart(); prEll({ x: h.x + Math.cos(a) * 3.6, y: h.y - Math.sin(a) * 3.6 }, 1.6, 1.6, R.wood);
    prPart(); prEll(h, 1.3, 1.2, R.hand);
    const hl = Q([p.lHf, p.lHs, p.lHu]); if (Math.hypot(hl.x - h.x, hl.y - h.y) < 4) { prPart(); prEll(hl, 1.3, 1.2, R.hand); }
    return sprKeep(st, true, o.tint, '#ffd6a8');
  },
};
KITS.master = { name: 'The Master', art: 'master', boss: true, hp: 30000, stats: { str: 80, mag: 40, def: 26, res: 26, spd: 30 }, stagger: 60, moves: [] };
