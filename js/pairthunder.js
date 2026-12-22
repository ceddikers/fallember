'use strict';
// THUNDERLINE (v0.73.0; remade v0.74.0), the mage and the archer: their pair move (plan 28), led from the mage's side.
// It plays as a scene on the Storm Ridge (painted here), through js/pairscene.js, with effects of its own here, every
// one drawn for this move.
// v0.74.0, the user: "these two archer ones need full remakes ... its just.. shooting arrows". So the archer no longer
// stands and shoots: the mage's lightning goes into her, and she moves as lightning.
// The idea: the mage hits the archer with her storm on purpose, and the archer uses it.
// The WOW moment: a pillar of lightning comes down onto the archer's raised bow and stays there, and she holds it; then
// she turns and swings it through every one of them like a whip.
//
//   the pose       she raises her book and the clouds over her turn; the archer holds her bow up over her head.
//   the call       a bolt out of the clouds into the archer's bow. Lightning crawls all over her.
//   as lightning   she is gone and back in three flashes, one at each of them, a zigzag of lightning where she went:
//                  a swing of the bow, the string crackling, across the first; over the second, upside down, an
//                  arrow straight down into it; low behind the third, the bow swept up through it. Then back.
//   the trail      the zigzags she left hang in the air; the mage snaps her book shut and they all go off at once.
//   the pillar     the archer holds her bow up flat over her head and the mage calls the storm down onto it: a pillar
//                  of lightning as wide as a tree, poured into the bow, the ground cracking round her feet.
//   the whip       she turns and swings: the pillar comes away from the sky with her bow, and she sweeps it across
//                  the whole field and through all of them. White, then black.
//   the line       the mage draws a line of lightning along the ground under all of them. The archer jumps high over
//                  them, aims straight down and shoots the line. A wall of lightning goes up the whole length of it.
//                  Black flash. Each one's next turn comes later (Shocked).
//   after          smoke off them, the rain going on, small sparks crawling over the grass and dying; she lands by the
//                  mage, her bowstring still humming.

const TL = {
  pose: 4.1, call: 4.75,
  steps: [5.38, 6.02, 6.6], hits: [5.5, 6.15, 6.8], back: 7.12, snap: 7.5,
  up: 7.95, gather: 8.2, bolt: 8.75, swing: 9.48, lash: 9.62, shocks: [9.82, 10.02],
  seam: 10.45, seamGo: 0.35, jump: 10.9, aim: 11.22, loose: 11.45, pop: 11.53, land: 12.15,
  after: 12.2, home: 13.3, finish: 14.5,
};
const TL_BOLT = ['#141c44', '#3a5ab0', '#8ab8ff', '#d8ecff', '#ffffff'];          // her storm: white, a pale blue edge
const TL_GREEN = ['#0e2408', '#2e6a1c', '#7ac84a', '#d8f8c0', '#ffffff'];          // the archer's
const TL_WIND = 5.5;          // the rain's slant: art px across for every 10 down (it blows from the left)
const TL_BACK = [282, 290];          // where the archer comes back to, in front of the mage

MOVES.thunderline = (function () {
  const B = [];
  // the call: the bolt into her bow (the mage's track rides on it)
  B.push({ at: TL.call, input: 'auto', beat: true, wt: 0, tlCall: true,
    keys: [[-0.3, 'stormUp', 0.08], [0, 'stormDown', 0.04, 'in'], [0.2, 'stormDownF', 0.1, 'out'], [0.6, 'hold', 0.2]] });
  // as lightning: three blows of hers, one on each of them
  TL.hits.forEach((at, k) => B.push({ at, input: 'auto', partner: true, hop: k, wt: 4, str: 0.75, mag: 0.25, el: 'storm', tlStep: k, keys: [] }));
  // the trail going off: hers, on all of them
  B.push({ at: TL.snap + 0.05, input: 'auto', hop: 0, all: true, wt: 5, mag: 0.8, el: 'storm', tlBurst: true,
    keys: [[-0.35, 'boltPull', 0.08], [-0.05, 'boltC', 0.04, 'in'], [0.15, 'boltB', 0.08, 'out'], [0.5, 'hold', 0.2]] });
  // the pillar: hers, into the archer's bow
  B.push({ at: TL.bolt, input: 'auto', beat: true, wt: 0, tlPillar: true,
    keys: [[TL.up - TL.bolt, 'gather', 0.12], [TL.gather - TL.bolt, 'stormUp', 0.14], [-0.3, 'wishCall', 0.14], [0, 'stormDown', 0.04, 'in'], [0.3, 'stormDownF', 0.12, 'out'], [0.6, 'hold', 0.2]] });
  // the whip: the archer's, through all of them; and the field still crackling after it
  B.push({ at: TL.lash, input: 'auto', partner: true, hop: 0, all: true, wt: 9, str: 1.1, mag: 0.5, el: 'storm', tlLash: true, keys: [] });
  TL.shocks.forEach((at, j) => B.push({ at, input: 'auto', hop: 0, all: true, wt: 2, mag: 0.3, el: 'storm', tlShock: j, keys: [] }));
  // the line: hers, drawn under all of them; the archer's shot onto it; the wall
  B.push({ at: TL.seam + TL.seamGo, input: 'auto', hop: 0, all: true, wt: 2, mag: 0.3, el: 'storm', tlSeam: true,
    keys: [[-0.5, 'boltPull', 0.1], [-0.35, 'boltC', 0.05, 'in'], [-0.1, 'boltB', 0.15, 'out'], [0.25, 'hold', 0.15]] });
  B.push({ at: TL.pop, input: 'auto', partner: true, hop: 0, all: true, wt: 10, str: 0.9, mag: 1.0, el: 'storm', reap: 1, pushAll: 0.7, tlPop: true,          // (v0.87.3: was 0.4)
    
    keys: [[TL.aim - TL.pop, 'stormUp', 0.12], [-0.02, 'stormDown', 0.04, 'in'], [0.25, 'stormDownF', 0.12, 'out'], [TL.after - TL.pop + 0.5, 'settle', 0.35], [TL.home - TL.pop, 'ready', 0.2]] });
  return {
    name: 'Thunderline', who: 'mage', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, charged: true, el: 'storm', hops: true,
    hint: 'With Tess. Deals massive damage across all enemies. Press the keys while you both charge up.',
    note: "Delays every enemy's next turn. Uses up all Marks: the last hit deals +100% damage for each. Once per fight. Uses both full ultimate rings and Tess's turn. Both must be in the front three.",
    lead: [[0.14, 'gather', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [TL.pose - 0.25, 'gather', 0.1], [TL.pose, 'stormUp', 0.05, 'in'], [TL.pose + 0.4, 'wishCall', 0.15]],
    blows: B,
    tail: [[TL.finish - TL.pop - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'archer', area: 'stormridge', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: TL.finish,
      place: { actor: [234, 292], partner: [196, 282] },
      lines: [[2.5, 'archer', 'Hit me with it.', 0.8], [3.3, 'mage', "Don't let go.", 0.7]],
      title: [TL.pose + 0.05, [['THUNDER', 'mage'], ['LINE', 'archer']], 1.0],
      slow: [[TL.hits[1] - 0.04, 0.14, 0.45], [TL.bolt - 0.02, 0.26, 0.4], [TL.lash - 0.03, 0.32, 0.33], [TL.pop - 0.02, 0.24, 0.3]],
      cutins: [[TL.up - 0.2, 'archer', 0.42, { y: 46, side: -1 }], [TL.seam - 0.25, 'mage', 0.42, { y: 250, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [TL.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [TL.pose + 0.35, 'pair', 1.8, 0.3, 0.02, { dy: -34 }],          // the clouds turning over her; the bolt into the bow
        [TL.steps[0] - 0.12, 'foes', 1.35, 0.15, 0.03],          // as lightning
        [TL.steps[2] - 0.08, 'foes', 1.45, 0.12, 0.03, { dx: 20 }],
        [TL.back - 0.02, 'wide', 1.1, 0.2, 0.01],          // back; the trail hanging over the field
        [TL.snap - 0.04, 'wide', 1.05, 0.06, 0.02, { dx: 30 }],
        [TL.up - 0.05, 'partnerUp', 2.0, 0.3, 0.03],          // the bow up over her head
        [TL.gather + 0.05, 'partner', 1.25, 0.4, 0.01, { dy: -70 }],          // the storm over her
        [TL.bolt - 0.02, 'partner', 1.45, 0.04, 0.05, { dy: -46 }],          // the pillar
        [TL.swing - 0.02, 'wide', 1.02, 0.08, 0.015, { dx: 40 }],          // the whip, across the field
        [TL.shocks[1], 'foes', 1.3, 0.3, 0.02],
        [TL.seam - 0.1, 'wide', 1.1, 0.25, 0.01, { dx: 30 }],          // the line drawn under them
        [TL.jump + 0.1, 'air', 1.3, 0.25, 0.02, { dy: -20 }],          // her jump over them
        [TL.pop - 0.02, 'wide', 1.02, 0.05, 0.015, { dx: 40, dy: -24 }],          // the wall
        [TL.pop + 0.4, 'foes', 1.3, 0.3, 0.02],
        [TL.land + 0.1, 'pair', 2.3, 0.5, 0.03],
        [TL.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [TL.hits[0], 'speed', 0.2, { at: 'foes', col: '#d8ecff', a: 0.3 }],
        [TL.snap + 0.05, 'speed', 0.3, { at: 'foes', col: '#d8ecff', a: 0.35 }],
        [TL.bolt, 'speed', 0.4, { at: 'partner', col: '#d8ecff', a: 0.4 }],
        [TL.lash, 'impact', 0.08, { at: 'foes' }], [TL.lash + 0.08, 'speed', 0.6, { at: 'foes', col: '#d8ecff' }],
        [TL.pop, 'impact', 0.07, { at: 'foes' }], [TL.pop + 0.07, 'speed', 0.6, { at: 'foes', col: '#d8ecff' }],
      ],
      path(A) {
        const M = A.home.actor, P = A.home.partner, n = A.n, f = k => A.foe(k);
        // as lightning: at each of them in a flash (in front of the first; over the second; low behind the third),
        // then back in front of the mage
        const [x0, y0] = f(0), [x1, y1] = f(1), [x2, y2] = f(2), [mx, my] = A.mid();
        const ar = [[0, P[0], P[1], 'cut', 0, false], [TL.steps[0] - 0.02, P[0], P[1], 'cut', 0, false]];
        ar.push([TL.steps[0], x0 - 34, y0 + 2, 'cut', 0, false], [TL.hits[0] + 0.1, x0 - 26, y0 + 2, 'out', 0, false]);
        ar.push([TL.steps[1], x1 - 6, y1, 'cut', n > 1 ? 52 : 60, false], [TL.hits[1] + 0.2, x1 - 2, y1, 'out', 62, false]);
        ar.push([TL.steps[2], x2 + 40, y2 + 4, 'cut', 0, true], [TL.hits[2] + 0.04, x2 + 22, y2 + 4, 'out', 0, true]);
        ar.push([TL.back, TL_BACK[0], TL_BACK[1], 'cut', 0, false]);
        // the whip: turned round for a moment as she spins into it
        ar.push([TL.swing - 0.1, TL_BACK[0], TL_BACK[1], 'cut', 0, true], [TL.swing + 0.04, TL_BACK[0] + 4, TL_BACK[1], 'out', 0, false]);
        // the line: up high over the middle of them; held; down by the mage
        ar.push([TL.jump, TL_BACK[0] + 4, TL_BACK[1], 'cut', 0, false], [TL.aim, mx - 30, my - 2, 'out', 118, false], [TL.loose + 0.12, mx - 24, my - 2, 'lin', 124, false]);
        ar.push([TL.land, M[0] + 40, M[1] - 2, 'in', 0, false]);
        ar.push([TL.home, M[0] + 40, M[1] - 2, 'cut', 0, false], [TL.home + 0.45, P[0], P[1], 'io', 0, false]);
        return { actor: [[0, M[0], M[1], 'cut', 0, false]], partner: ar };
      },
      // the archer's own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3],
        // the call: bow up over her head to take it
        [TL.pose + 0.1, 'tlRodUp', 0.2], [TL.call, 'tlRodHold', 0.03, 'in'], [TL.call + 0.3, 'ready', 0.2],
        // as lightning: the swing; upside down over the second, shooting down; low, sweeping up
        [TL.steps[0], 'tlSwA', 0.02], [TL.hits[0], 'tlSwB', 0.04, 'in'], [TL.hits[0] + 0.2, 'tlSwBF', 0.1, 'out'],
        [TL.steps[1], 'tlFlipDraw', 0.02], [TL.hits[1] - 0.02, 'tlFlipLoose', 0.03, 'in'], [TL.hits[1] + 0.15, 'tlFlipOut', 0.1, 'out'],
        [TL.steps[2], 'tlLowA', 0.02], [TL.hits[2], 'tlLowB', 0.04, 'in'], [TL.hits[2] + 0.18, 'tlLowBF', 0.1, 'out'],
        [TL.back, 'braced', 0.02], [TL.back + 0.3, 'ready', 0.2],
        // the pillar: bow flat over her head, then holding it, sunk on her legs
        [TL.up, 'tlRodUp', 0.2], [TL.bolt, 'tlRodHold', 0.03, 'in'],
        // the whip
        [TL.swing - 0.1, 'tlSwA', 0.08], [TL.lash - 0.01, 'tlLashB', 0.03, 'in'], [TL.lash + 0.25, 'tlSwBF', 0.12, 'out'], [TL.shocks[1] + 0.2, 'ready', 0.2],
        // the line: up, aiming straight down; tucked as she falls; landing
        [TL.jump - 0.05, 'hop', 0.06], [TL.aim - 0.12, 'tlDownDraw', 0.1], [TL.loose, 'tlDownLoose', 0.03, 'in'], [TL.loose + 0.2, 'hop', 0.15],
        [TL.land - 0.04, 'braced', 0.04, 'in'], [TL.land + 0.3, 'ready', 0.2], [TL.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => ThunderFx.act(V, a, t, due),
      land: (V, e) => ThunderFx.land(V, e),
    },
  };
})();
PAIR_MOVES['mage+archer'] = 'thunderline';
// hers: the bow flat over her head (to take the lightning), sunk under it; the bow swung back over her shoulder and
// swept through; upside down in the air, aiming down; low with the bow behind her, swept up; aiming straight down
if (typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES;
  P.tlRodUp = castPose({ ff: 6, fb: -6, drop: 2, lean: -2, tip: -10, lEx: 6, lEy: -31, lHx: 4, lHy: -38, wa: -90, pull: 0, wk: 0, rEx: -6, rEy: -30, rHx: -4, rHy: -37, glow: 0.6 });
  P.tlRodHold = castPose(Object.assign({}, P.tlRodUp, { ff: 9, fb: -9, drop: 6, lean: -3, tip: -12, lHy: -36, rHy: -35, glow: 1 }));
  P.tlSwA = castPose({ ff: 5, fb: -8, drop: 3, lean: -5, tip: -8, lEx: -2, lEy: -27, lHx: -7, lHy: -31, wa: -150, pull: 0, wk: 0, rEx: -8, rEy: -25, rHx: -11, rHy: -28, glow: 0.8 });
  P.tlSwB = castPose({ ff: 11, fb: -6, drop: 5, lean: 7, tip: 10, lEx: 9, lEy: -20, lHx: 16, lHy: -17, wa: 25, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -10, rHy: -22, glow: 1 });
  P.tlSwBF = castPose(Object.assign({}, P.tlSwB, { lean: 5, tip: 8, lHx: 14, lHy: -12, wa: 62, glow: 0.4 }));
  P.tlLashB = castPose(Object.assign({}, P.tlSwB, { ff: 13, fb: -8, drop: 7, lean: 9, tip: 12, lHx: 17, lHy: -18, wa: 15, glow: 1 }));
  // (upside down: the roll turns her whole body, so 'up' in her own frame aims straight down)
  P.tlFlipDraw = castPose(archAim(4, -31, -90, 1, { ff: 3, fb: -5, lean: -2, tip: -10, roll: -174, glow: 1 }));
  P.tlFlipLoose = castPose({ ff: 3, fb: -5, lean: -2, tip: -10, roll: -182, lEx: 4, lEy: -30, lHx: 5, lHy: -36, wa: -90, pull: 0, wk: 0, rEx: -6, rEy: -21, rHx: -8, rHy: -16, glow: 0.8 });
  P.tlFlipOut = castPose(Object.assign({}, P.tlFlipLoose, { roll: -250, glow: 0.3 }));
  P.tlLowA = castPose({ ff: 10, fb: -10, drop: 9, lean: 7, tip: 12, lEx: -5, lEy: -13, lHx: -10, lHy: -9, wa: 150, pull: 0, wk: 0, rEx: -5, rEy: -16, rHx: -2, rHy: -12, glow: 0.8 });
  P.tlLowB = castPose({ ff: 7, fb: -6, drop: 2, lean: -4, tip: -10, lEx: 8, lEy: -28, lHx: 12, lHy: -33, wa: -62, pull: 0, wk: 0, rEx: -7, rEy: -22, rHx: -11, rHy: -19, glow: 1 });
  P.tlLowBF = castPose(Object.assign({}, P.tlLowB, { lHx: 9, lHy: -36, wa: -82, glow: 0.4 }));
  P.tlDownDraw = castPose(archAim(8, -18, 82, 1, { ff: 4, fb: -6, lean: 5, tip: 16, glow: 1 }));
  P.tlDownLoose = castPose({ ff: 4, fb: -6, lean: 4, tip: 16, lEx: 6, lEy: -17, lHx: 9, lHy: -13, wa: 84, pull: 0, wk: 0, rEx: -7, rEy: -26, rHx: -10, rHy: -30, glow: 0.8 });
}

// ---------------------------------------------------------------- what it looks like
// lightning, as a jagged path: from x0, y0 to x1, y1, split in halves 5 times, each middle pushed out to the side
// (rough: how far, as a share of the half's length); the same seed draws the same bolt
function tlPath(x0, y0, x1, y1, seed, rough = 0.22, depth = 5) {
  let P = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) {
    const N = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay), o = (hash2(d * 64 + i, seed, 2301) - 0.5) * 2 * rough * L;
      N.push([(ax + bx) / 2 - (by - ay) / (L || 1) * o, (ay + by) / 2 + (bx - ax) / (L || 1) * o], P[i]);
    }
    P = N;
  }
  return P;
}
// a path drawn in pixels: an edge in pale blue, a core in white (w: the core's width), up to share k of its length
function tlStroke(q, P, w, k = 1, cols = TL_BOLT, alpha = 1) {
  const n = Math.max(1, Math.round((P.length - 1) * k));
  const run = (wd, col, al) => {
    q.globalAlpha = alpha * al; q.fillStyle = col;
    for (let i = 1; i <= n; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let s = 0; s < L; s++) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; q.fillRect(Math.round(x - wd / 2), Math.round(y - wd / 2), wd, wd); }
    }
  };
  if (w > 1) run(w + 2, cols[2], 0.55);
  run(w + (w > 1 ? 0 : 1), cols[3], w > 1 ? 1 : 0.7);
  if (w > 1) run(Math.max(1, w - 1), cols[4], 1);
  else run(1, cols[4], 1);
  q.globalAlpha = 1;
}
// a bolt with branches off it (fresh each 1/30 s)
function tlForked(q, x0, y0, x1, y1, seed, t, o = {}) {
  const s = seed + Math.floor(t * 30) * 7, P = tlPath(x0, y0, x1, y1, s, o.rough || 0.2);
  tlStroke(q, P, o.w || 2, o.k == null ? 1 : o.k, o.cols || TL_BOLT, o.a == null ? 1 : o.a);
  const nb = o.branches == null ? 4 : o.branches;
  for (let b = 0; b < nb; b++) {
    const i = 3 + Math.floor(hash2(b, s, 2302) * (P.length - 6)); if (o.k != null && i > (P.length - 1) * o.k) continue;
    const [bx, by] = P[i], L = Math.hypot(x1 - x0, y1 - y0) * (0.12 + 0.18 * hash2(b, s, 2303)), an = Math.atan2(y1 - y0, x1 - x0) + (hash2(b, s, 2304) < 0.5 ? -1 : 1) * (0.4 + 0.6 * hash2(b, s, 2305));
    tlStroke(q, tlPath(bx, by, bx + Math.cos(an) * L, by + Math.sin(an) * L, s + b * 13, 0.3, 3), 1, 1, o.cols || TL_BOLT, (o.a == null ? 1 : o.a) * 0.8);
  }
  return P;
}
// a bolt's flicker: full on, a dip, on again, then gone (d: seconds since it struck)
const tlFlick = (d, life) => d < 0 || d > life ? 0 : d < 0.05 ? 1 : d < 0.08 ? 0.25 : d < 0.13 ? 1 : Math.max(0, 1 - (d - 0.13) / (life - 0.13));
// a soft added glow
function tlGlow(q, x, y, r, col, a) {
  if (a <= 0.01) return;
  q.save(); q.globalCompositeOperation = 'lighter';
  for (let s = 0; s < 4; s++) { q.globalAlpha = a * 0.08; q.fillStyle = s === 3 ? '#ffffff' : col; q.beginPath(); q.arc(Math.round(x), Math.round(y), r * (1 - s * 0.22), 0, TAU); q.fill(); }
  q.restore();
}

const ThunderFx = {
  flashes: [], fl: 0, flT: -9, stand: 0, nodes: [],
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  bowOf(V, a) { const v = V.of(a.partner); return v ? V.bladeAt(v) : { x: a.partner.x + 10, y: a.partner.y - 24 }; },
  bookOf(V, a) { const v = V.of(a.actor); return v ? V.bladeAt(v) : { x: a.actor.x + 10, y: a.actor.y - 30 }; },
  // the archer's middle at T, on her path (art pixels)
  her(a, T) { const o = this.at(a.partner, T); return { x: o.x, y: o.y - (o.up || 0) - 22 }; },
  // the bow held flat over her head: its middle, from her pose this frame
  overhead(V, a) { const v = V.of(a.partner); if (!v) return { x: a.partner.x, y: a.partner.y - 40 }; return { x: v.x + 1, y: v.y + (v.lift || 0) - 38 }; },
  // the floor line under them all (where the line is drawn)
  floorY(V, S) { const es = this.foes(V, S); return es.length ? Math.max(...es.map(u => u.y)) + 2 : 300; },
  // the whole field lit for a frame (the rain too)
  strike(T, a = 1) { this.flashes.push({ T, a }); },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), A = S ? PairScene.api(S) : null, at = k => T0 + TL[k];
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi);
    const [mx, my] = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: the sky over her turning; rain off the archer's bow
    if (due('tl-pose', at('pose'))) {
      const T = at('pose'); this.flashes = []; this.nodes = [];
      Sfx.play('storm', T - t); Sfx.play('gust', T - t + 0.1); Sfx.play('csLock', T - t + 0.05);
      Fx.kind('tlSky', { a, T0, t0: T, life: TL.finish - TL.pose + 0.5, gx: TL_BACK[0] + 12, seed: 3 });
      Fx.kind('tlDrip', { a, t0: T, life: 1.1, seed: 6 });
      const bk = this.bookOf(V, a);
      Fx.kind('tlSpark', { x: bk.x, y: bk.y, t0: T, life: 0.5, R: 22, seed: 7 });
      this.strike(T + 0.35, 0.5);
    }
    // ---- the call: out of the clouds over the mage into the archer's bow; lightning all over her after
    if (due('tl-call', at('call') - 0.04)) {
      const T = at('call') - 0.04, hv = V.of(a.actor), bw = this.overhead(V, a);
      Sfx.play('rvThunder', T - t); Sfx.play('crack', T - t + 0.02); Sfx.play('csBolt', T - t + 0.1);
      Fx.kind('tlStrike', { x0: (hv ? hv.x : a.actor.x) + 14, y0: 40, x1: bw.x, y1: bw.y, gy: a.partner.y, t0: T, life: 0.45, seed: 40 });
      Fx.kind('tlCharged', { a, T0, t0: T + 0.04, life: TL.after - TL.call, seed: 41 });
      V.lights.push({ x: bw.x, y: bw.y, r: 200, col: [190, 210, 255], a: 0.55, t0: T, life: 0.3 });
      this.strike(T, 0.8);
      V.shake = { t0: T, amp: 4 };
    }
    // ---- as lightning: a zigzag of lightning from where she was to where she is; what she does there
    TL.steps.forEach((s, k) => {
      if (!due('tl-st' + k, T0 + s - 0.02)) return;
      const T = T0 + s - 0.02, p0 = this.her(a, T - 0.03), p1 = this.her(a, T + 0.03);
      Sfx.play('rvZap', T - t); Sfx.play('brBlink', T - t);
      if (!this.nodes.length) { this.nodes.push(p0); Fx.kind('tlTrail', { a, T0, t0: T, life: TL.snap - TL.steps[0] + 0.55, seed: 55 }); }
      this.nodes.push(p1);
      Fx.kind('tlBlink', { x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y, t0: T, life: 0.22, seed: 50 + k });
      this.strike(T, 0.35);
    });
    if (due('tl-back', at('back') - 0.02)) {
      const T = at('back') - 0.02, p0 = this.her(a, T - 0.03), p1 = this.her(a, T + 0.03);
      Sfx.play('rvZap', T - t); Sfx.play('brBlink', T - t);
      this.nodes.push(p1);
      Fx.kind('tlBlink', { x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y, t0: T, life: 0.22, seed: 54 });
    }
    a.blows.forEach(b => {
      const d = b.def; if (d.tlStep == null || !live(b) || !due('tl-h' + b.i, b.L - 0.06)) return;
      const T = b.L - 0.06, k = d.tlStep, u = this.foeOf(S, a, d.hop), c = this.hitOf(V, u), o = this.at(a.partner, T + 0.06), hp = { x: o.x, y: o.y - (o.up || 0) - 22 };
      if (k === 0) { Sfx.play('windC', T - t); Sfx.play('rvShock', T - t + 0.05); Fx.kind('tlArc', { x: hp.x + 4, y: hp.y - 2, R: 30, a0: -150, a1: 40, t0: T, go: 0.1, life: 0.32, seed: 60 }); }
      if (k === 1) { Sfx.play('twang', T - t); Sfx.play('crack', T - t + 0.06); Fx.kind('tlSpike', { x0: hp.x, y0: hp.y + 10, u, t0: T, fly: 0.05, life: 0.4, seed: 61 }); }
      if (k === 2) { Sfx.play('windB', T - t); Sfx.play('rvShock', T - t + 0.04); Fx.kind('tlArc', { x: hp.x - 2, y: hp.y + 4, R: 30, a0: 150, a1: 300, flip: true, t0: T, go: 0.1, life: 0.32, seed: 62 }); Fx.kind('tlRise', { x: c.x, y: c.y, gy: u.y, t0: T + 0.06, life: 0.45, seed: 63 }); }
      V.shake = { t0: T + 0.06, amp: 3 };
    });
    // ---- the trail: her book snapped shut and every zigzag she left goes off at once
    if (due('tl-snap', at('snap'))) {
      const T = at('snap'), bk = this.bookOf(V, a);
      Sfx.play('ultBoom', T - t + 0.04); Sfx.play('rvThunder', T - t + 0.05); Sfx.play('crack', T - t + 0.06);
      a.tlSnapT = T + 0.05;
      Fx.kind('tlSpark', { x: bk.x, y: bk.y, t0: T, life: 0.35, R: 20, seed: 64 });
      HeroFx.flashes.push({ t0: T + 0.05, life: 0.05, col: '#e8f0ff', a: 0.25 });
      V.lights.push({ x: mx, y: my - 30, r: 300, col: [200, 215, 255], a: 0.35, t0: T + 0.05, life: 0.3 });
      this.strike(T + 0.05, 1);
      V.shake = { t0: T + 0.06, amp: 6 };
    }
    // ---- the pillar: the storm gathering over the archer, then down onto the bow over her head, held there
    if (due('tl-up', at('up'))) { const T = at('up'); Sfx.play('storm', T - t); Sfx.play('gRumble', at('gather') - t + 0.2); Sfx.play('charge', at('gather') - t); }
    if (due('tl-pillar', at('bolt') - 0.03)) {
      const T = at('bolt') - 0.03;
      Sfx.play('ultBoom', T - t); Sfx.play('rvThunder', T - t); Sfx.play('huThunder', T - t + 0.08); Sfx.play('storm', T - t + 0.3);
      Fx.kind('tlPillar', { a, T0, t0: T, life: TL.swing - TL.bolt + 0.1, seed: 70 });
      Fx.kind('tlCracks', { a, T0, t0: T + 0.05, life: TL.lash - TL.bolt + 0.5, seed: 71 });
      HeroFx.flashes.push({ t0: T, life: 0.06, col: '#ffffff', a: 0.3 });
      V.lights.push({ follow: V.of(a.partner), r: 260, col: [200, 215, 255], a: 0.35, t0: T, life: TL.swing - TL.bolt });
      this.strike(T, 1); this.strike(T + 0.28, 0.6); this.strike(T + 0.55, 0.5);
      V.shake = { t0: T + 0.02, amp: 6 };
    }
    // ---- the whip: the pillar swung off the sky and through all of them
    if (due('tl-lash', at('swing'))) {
      const T = at('swing'), o = this.at(a.partner, at('lash'));
      Sfx.play('windC', T - t); Sfx.play('ultBoom', at('lash') - t); Sfx.play('crack', at('lash') - t + 0.02); Sfx.play('rvThunder', at('lash') - t + 0.08); Sfx.play('huThunder', at('lash') - t + 0.2);
      Fx.kind('tlLash', { a, x: o.x + 4, y: o.y - 30, gy: this.floorY(V, S), t0: T, go: TL.lash - TL.swing + 0.06, life: 0.95, seed: 80 });
      HeroFx.flashes.push({ t0: at('lash'), life: 0.06, col: '#ffffff', a: 0.5 });
      V.lights.push({ x: mx, y: my - 30, r: 420, col: [210, 225, 255], a: 0.7, t0: at('lash'), life: 0.5 });
      this.strike(at('lash'), 1); this.strike(at('lash') + 0.3, 0.6);
      V.shake = { t0: at('lash') + 0.02, amp: 9 };
    }
    // ---- the line: drawn along the ground from her feet under all of them; the archer's shot down onto it; the wall
    if (due('tl-seam', at('seam'))) {
      const T = at('seam'), hv = V.of(a.actor);
      Sfx.play('rvShock', T - t); Sfx.play('windC', T - t + 0.05); Sfx.play('csBolt', T - t + 0.1);
      a.tlSeam = Fx.kind('tlSeam', { a, T0, x0: (hv ? hv.x : a.actor.x) + 10, x1: AW + 40, y: this.floorY(V, S), t0: T, go: TL.seamGo, life: TL.pop - TL.seam + 0.2, seed: 90 });
    }
    if (due('tl-loose', at('loose') - 0.02)) {
      const T = at('loose') - 0.02, p = this.her(a, T), gy = this.floorY(V, S);
      Sfx.play('twang', T - t); Sfx.play('windC', T - t);
      Fx.kind('tlDrop', { x0: p.x + 2, y0: p.y + 14, x1: p.x + 6, y1: gy, t0: T, fly: TL.pop - TL.loose - 0.01, life: 0.3, seed: 91 });
    }
    if (due('tl-pop', at('pop') - 0.02)) {
      const T = at('pop') - 0.02, es = this.foes(V, S), gy = this.floorY(V, S), sm = a.tlSeam;
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('rvThunder', T - t + 0.04); Sfx.play('huThunder', T - t + 0.12);
      Fx.kind('tlWall', { x0: sm ? sm.x0 + 30 : 280, x1: AW + 40, gy, hit: this.her(a, T).x + 6, t0: T, life: 0.75, seed: 92 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e8f0ff', a: 0.2 });
      V.lights.push({ x: mx, y: gy - 60, r: 400, col: [210, 225, 255], a: 0.4, t0: T, life: 0.5 });
      V.shake = { t0: T, amp: 9 };
      this.strike(T, 0.55); this.strike(T + 0.25, 0.35);
      for (const u of es) Fx.kind('tlSmoke', { u, t0: T + 0.35, life: 2.2, seed: 120 + u.id });
      Fx.kind('tlScorch', { x: mx, y: gy, t0: T + 0.1, life: TL.finish - TL.pop, seed: 131 });
      Fx.kind('tlCrawl', { x: mx, y: my, t0: T + 0.3, life: 2.0, seed: 130 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    if (!hit) return;
    const u = a.target, c = this.hitOf(V, u), all = [u, ...(e.splash || []).map(s => s.unit)].filter(Boolean);
    if (d.tlStep != null) { Fx.kind('tlZap', { x: c.x, y: c.y, t0: T, life: 0.28, R: 20, big: true, cols: d.tlStep === 1 ? TL_GREEN : TL_BOLT, seed: 140 + b.i }); return; }
    if (d.tlBurst || d.tlShock != null || d.tlSeam) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('tlZap', { x: cw.x + (hash2(b.i, w.id, 2312) - 0.5) * 14, y: cw.y + (hash2(w.id, b.i, 2312) - 0.5) * 14, t0: T, life: 0.22, R: d.tlBurst ? 20 : 12, big: !!d.tlBurst, seed: 150 + b.i + w.id }); } return; }
    if (d.tlLash || d.tlPop) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('tlZap', { x: cw.x, y: cw.y, t0: T, life: 0.32, R: 28, big: true, seed: 170 + w.id }); } return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.74.0) the remade Thunderline's own
  // lightning all over the archer once the bolt has gone into her: little arcs jumping over her body and off her bow,
  // a pale blue glow on her, sparks dripping off her; stronger while she holds the pillar
  tlCharged(q, e, u, dt, t) {
    const a = e.a, v = View.of(a.partner); if (!v) return;
    const T = e.t0 + dt, fr = Math.floor(t * 30), x = v.x, y = v.y + (v.lift || 0);
    const pil = T >= e.T0 + TL.bolt && T < e.T0 + TL.lash + 0.1 ? 1 : 0, gone = smooth(clamp((T - (e.T0 + TL.pop + 0.4)) / 0.4, 0, 1));
    const k = (0.65 + 0.35 * pil) * (1 - gone) * smooth(clamp(dt / 0.15, 0, 1));
    if (k <= 0.02) return;
    tlGlow(q, x, y - 22, 16 + 8 * pil, '#6a8ad8', k * 0.7);
    const n = 3 + 3 * pil;
    for (let i = 0; i < n; i++) {
      if (hash2(i, fr, e.seed) < 0.3) continue;
      const a0 = hash2(i, fr + 1, e.seed) * TAU, a1 = a0 + 0.8 + hash2(i, fr + 2, e.seed) * 1.4, r = 9 + 5 * hash2(i, fr + 3, e.seed);
      const ax = x + Math.cos(a0) * r * 0.6, ay = y - 22 + Math.sin(a0) * r * 1.3, bx = x + Math.cos(a1) * r * 0.6, by = y - 22 + Math.sin(a1) * r * 1.3;
      tlStroke(q, tlPath(ax, ay, bx, by, fr * 7 + i + e.seed, 0.4, 3), 1, 1, TL_BOLT, k);
    }
    for (let i = 0; i < 6; i++) { const ph = (dt * 1.8 + hash2(i, 1, e.seed)) % 1; q.globalAlpha = k * (1 - ph); q.fillStyle = i % 2 ? '#ffffff' : TL_BOLT[3]; q.fillRect(Math.round(x - 8 + hash2(i, 2, e.seed) * 16), Math.round(y - 30 + ph * 30), 1, 1); }
    q.globalAlpha = 1;
  },
  // her blink: she goes as lightning, a zigzag from where she was to where she is, white then blue, gone in a flicker
  tlBlink(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    tlGlow(q, e.x1, e.y1, 22, '#8ab8ff', f);
    tlGlow(q, e.x0, e.y0, 14, '#8ab8ff', f * 0.6);
    const P = tlPath(e.x0, e.y0, e.x1, e.y1, e.seed, 0.32, 4);
    tlStroke(q, P, 3, Math.min(1, dt / 0.03), TL_BOLT, f);
    tlStroke(q, tlPath(e.x0, e.y0 + 6, e.x1, e.y1 + 6, e.seed + 9, 0.25, 4), 1, 1, TL_GREEN, f * 0.8);
  },
  // the zigzags she left, hanging in the air and crackling, thin and flickering; with the mage's snap every one of them
  // goes off at once, thick and white, and is gone
  tlTrail(q, e, u, dt, t) {
    const a = e.a, N = ThunderFx.nodes, T = e.t0 + dt, fr = Math.floor(t * 30);
    if (N.length < 2) return;
    const sn = a.tlSnapT, go = sn && T >= sn ? T - sn : -1;
    if (go > 0.45) return;
    for (let i = 1; i < N.length; i++) {
      const A = N[i - 1], B = N[i];
      if (go < 0) {
        if (hash2(i, fr, e.seed) < 0.25) continue;
        tlStroke(q, tlPath(A.x, A.y, B.x, B.y, fr * 3 + i + e.seed, 0.3, 4), 1, 1, TL_BOLT, 0.55 + 0.3 * Math.sin(t * 40 + i));
      } else {
        const f = tlFlick(go, 0.45);
        tlGlow(q, (A.x + B.x) / 2, (A.y + B.y) / 2, 18, '#8ab8ff', f * 0.5);
        tlForked(q, A.x, A.y, B.x, B.y, e.seed + i * 11, t, { w: 3, a: f, branches: 3, rough: 0.28 });
      }
    }
  },
  // a swing of her bow with the lightning on it: an arc of lightning following the bow round, from a0 to a1 degrees
  // (flip: the other way round), with a crackling edge, fading behind it
  tlArc(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), fade = dt < e.go ? 1 : Math.max(0, 1 - (dt - e.go) / (e.life - e.go)); if (fade <= 0) return;
    const a0 = e.a0 * D2R, a1 = lerp(e.a0, e.a1, easeOut(k)) * D2R, fr = Math.floor(t * 30), n = 24, P = [];
    for (let i = 0; i <= n; i++) { const an = lerp(a0, a1, i / n), r = e.R * (0.85 + 0.15 * Math.sin(i / n * Math.PI)); P.push([e.x + Math.cos(an) * r, e.y + Math.sin(an) * r]); }
    // the band it sweeps, faint and blue
    for (let i = 0; i <= n; i++) { const [px, py] = P[i], lag = i / n; for (let s = 0; s < 9; s++) { const rr = 1 - s / 9; q.globalAlpha = fade * 0.35 * lag * rr; q.fillStyle = TL_BOLT[2]; q.fillRect(Math.round(e.x + (px - e.x) * (1 - s * 0.05)), Math.round(e.y + (py - e.y) * (1 - s * 0.05)), 1, 1); } }
    q.globalAlpha = 1;
    let pts = [];
    for (let i = 1; i <= n; i++) pts = pts.concat(tlPath(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], fr * 5 + i + e.seed, 0.35, 2).slice(i > 1 ? 1 : 0));
    tlStroke(q, pts, 2, 1, TL_BOLT, fade);
    const hd = P[n];
    if (k < 1) tlGlow(q, hd[0], hd[1], 16, '#8ab8ff', 1);
  },
  // over the second of them, upside down: an arrow straight down into it, lightning after it into the ground
  tlSpike(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = ThunderFx.hitOf(View, e.u), k = clamp(dt / e.fly, 0, 1), hy = lerp(e.y0, c.y, k);
    for (let s = 0; s < hy - e.y0; s++) { q.globalAlpha = k < 1 ? 1 - s / (hy - e.y0 + 1) * 0.6 : Math.max(0, 1 - (dt - e.fly) / 0.2); q.fillStyle = s > hy - e.y0 - 4 ? '#ffffff' : s % 2 ? TL_GREEN[3] : TL_BOLT[3]; q.fillRect(Math.round(lerp(e.x0, c.x, s / Math.max(1, hy - e.y0))), Math.round(e.y0 + s), 1, 1); }
    q.globalAlpha = 1;
    if (k < 1) return;
    const d = dt - e.fly, f = tlFlick(d, e.life - e.fly);
    tlGlow(q, c.x, c.y, 28, '#8ab8ff', f);
    tlForked(q, c.x, c.y, c.x + (hash2(1, e.seed, 2380) - 0.5) * 10, e.u.y + 2, e.seed, t, { w: 3, a: f, branches: 3, rough: 0.3 });
    const R = 6 + 30 * easeOut(clamp(d / 0.3, 0, 1));
    for (let i = 0; i < 36; i++) { if (hash2(i, 1, e.seed) < d / 0.35) continue; const an = i / 36 * TAU; q.fillStyle = i % 3 ? TL_BOLT[3] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(e.u.y + 2 + Math.sin(an) * R * 0.25), 1, 1); }
  },
  // low behind the third, the bow swept up through it: bolts thrown straight up off it, sparks after
  tlRise(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    for (let j = 0; j < 4; j++) {
      const x = e.x + (j - 1.5) * 7, L = 40 + 30 * hash2(j, 1, e.seed), k = Math.min(1, dt / 0.06);
      tlStroke(q, tlPath(x, e.gy, x + (hash2(j, 2, e.seed) - 0.5) * 16, e.gy - L * 1.6 * k, e.seed + j * 7 + Math.floor(t * 30), 0.25, 4), j % 2 ? 1 : 2, 1, TL_BOLT, f);
    }
    tlGlow(q, e.x, e.y, 24, '#8ab8ff', f);
  },
  // the pillar: a bolt as wide as a tree straight down out of the storm onto the bow over her head, and held there:
  // flickering, branching, its core white; a ball of lightning round the bow where it lands
  tlPillar(q, e, u, dt, t) {
    const a = e.a, B = ThunderFx.overhead(View, a), T = e.t0 + dt, fr = Math.floor(t * 30);
    const open = Math.min(1, dt / 0.05) * (T > e.T0 + TL.swing ? 1 - clamp((T - (e.T0 + TL.swing)) / 0.08, 0, 1) : 1);
    if (open <= 0.01) return;
    const f = dt < 0.05 ? 1 : dt < 0.08 ? 0.5 : 0.85 + 0.15 * Math.sin(t * 50);
    const W = 17 * (dt < 0.1 ? 1.4 - dt * 4 : 1) * (0.9 + 0.1 * Math.sin(t * 37)), top = -70, gy = B.y;
    const P = tlPath(B.x + 18, top, B.x, gy, e.seed + fr * 3, 0.05, 5), cxAt = y => { for (let i = 1; i < P.length; i++) if (P[i][1] >= y) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; return ax + (bx - ax) * (y - ay) / Math.max(0.01, by - ay); } return B.x; };
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.045 * open * f; q.fillStyle = '#6a8ad8'; for (let y = top; y < gy; y += 6) { const cx = cxAt(y), w = W * (1.6 + s * 0.7); q.fillRect(Math.round(cx - w), y, Math.round(w * 2), 6); } }
    q.restore();
    for (let y = top; y < gy; y++) {
      const cx = cxAt(y), wob = 0.8 + 0.3 * flbNoise(y * 0.08 - t * 20, fr, e.seed), hw = W / 2 * wob * open * (y > gy - 16 ? 1 - (y - gy + 16) / 16 * 0.55 : 1);
      q.globalAlpha = f; q.fillStyle = TL_BOLT[2]; q.fillRect(Math.round(cx - hw), y, Math.round(hw * 2), 1);
      q.fillStyle = TL_BOLT[3]; q.fillRect(Math.round(cx - hw * 0.72), y, Math.round(hw * 1.44), 1);
      q.fillStyle = '#ffffff'; q.fillRect(Math.round(cx - hw * 0.42), y, Math.max(1, Math.round(hw * 0.84)), 1);
    }
    q.globalAlpha = 1;
    for (let b = 0; b < 6; b++) {
      const y = top + (gy - top) * (0.1 + 0.75 * hash2(b, fr, e.seed)), cx = cxAt(y), s = hash2(b, fr + 1, e.seed) < 0.5 ? -1 : 1, L = 26 + 50 * hash2(b, fr + 2, e.seed);
      tlStroke(q, tlPath(cx + s * W / 2, y, cx + s * (W / 2 + L), y + L * 0.5, fr * 11 + b, 0.3, 4), 1, 1, TL_BOLT, open * f);
    }
    // the ball of it round the bow, and arcs off it down her arms to the ground
    tlGlow(q, B.x, B.y, 20, '#8ab8ff', open * 0.7);
    for (let i = 0; i < 5; i++) { const an = hash2(i, fr, e.seed + 1) * TAU, r = 12 + 8 * hash2(i, fr + 4, e.seed); tlStroke(q, tlPath(B.x, B.y, B.x + Math.cos(an) * r * 1.4, B.y + Math.sin(an) * r * 0.7, fr * 13 + i, 0.4, 3), 1, 1, TL_BOLT, open); }
    for (const s of [-1, 1]) if (hash2(s + 3, fr, e.seed) < 0.6) tlStroke(q, tlPath(B.x + s * 6, B.y + 4, B.x + s * (10 + 8 * hash2(s, fr, e.seed)), a.partner.y + 1, fr * 17 + s, 0.3, 4), 1, 1, TL_BOLT, open * 0.9);
  },
  // the ground under her while she holds it: cracks running out from her feet, blue light in them, a flat ring of wind
  tlCracks(q, e, u, dt, t) {
    const a = e.a, v = View.of(a.partner); if (!v) return;
    const T = e.t0 + dt, x = v.x, y = a.partner.y + 1, run = easeOut(clamp(dt / 0.6, 0, 1)), fade = 1 - smooth(clamp((T - (e.T0 + TL.lash + 0.1)) / 0.4, 0, 1));
    for (let c = 0; c < 8; c++) {
      const an = c / 8 * TAU + hash2(c, 1, e.seed) * 0.5, L = (22 + 26 * hash2(c, 2, e.seed)) * run, P = tlPath(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L * 0.25, e.seed + c, 0.3, 3);
      tlStroke(q, P, 1, 1, ['#06070c', '#06070c', '#3a5ab0', '#8ab8ff', '#d8ecff'], fade * (0.6 + 0.4 * Math.sin(t * 30 + c)));
    }
    const R = 10 + ((dt * 90) % 60);
    for (let i = 0; i < 48; i++) { const an = i / 48 * TAU; q.globalAlpha = fade * 0.5 * (1 - (R - 10) / 60); q.fillStyle = '#d8ecff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.22), 1, 1); }
    q.globalAlpha = 1;
  },
  // THE WHIP: the pillar torn off the sky with her bow and swung across the field: a great bolt out of her bow, its
  // far end sweeping from straight up over and down through all of them, bending back behind its own swing; a fan of
  // blue light left in the air where it swept, and forks thrown off the end
  tlLash(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), fade = dt < e.go + 0.12 ? 1 : Math.max(0, 1 - (dt - e.go - 0.12) / (e.life - e.go - 0.12)); if (fade <= 0) return;
    const fr = Math.floor(t * 30), L = 420, th0 = -96 * D2R, th1 = 14 * D2R, th = lerp(th0, th1, easeIn(k) * 0.3 + k * 0.7);
    // the fan of light where it has been
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.07 * fade; q.fillStyle = s ? '#6a8ad8' : '#d8ecff'; q.beginPath(); q.moveTo(e.x, e.y); q.arc(e.x, e.y, L * (1 - s * 0.18), th0, th); q.closePath(); q.fill(); }
    q.restore();
    // the whip itself: from her bow out along th, curved back against the swing
    const n = 8, P = [];
    for (let i = 0; i <= n; i++) { const s = i / n, an = th - (dt < e.go ? 0.5 * s * s : 0.15 * s * s * fade), r = L * s; P.push([e.x + Math.cos(an) * r, e.y + Math.sin(an) * r]); }
    let pts = [];
    for (let i = 1; i <= n; i++) pts = pts.concat(tlPath(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], fr * 7 + i + e.seed, 0.2, 3).slice(i > 1 ? 1 : 0));
    tlStroke(q, pts, dt < e.go + 0.1 ? 5 : 3, 1, TL_BOLT, fade);
    tlStroke(q, tlPath(e.x, e.y, P[n][0], P[n][1], fr * 13 + e.seed, 0.1, 5), 1, 1, TL_BOLT, fade * 0.8);
    // forks thrown off the end and off the length of it
    for (let b = 0; b < 8; b++) {
      const i = 2 + Math.floor(hash2(b, fr, e.seed) * (n - 2)), [bx, by] = P[i], an = th + Math.PI / 2 * (hash2(b, fr + 1, e.seed) < 0.5 ? -1 : 1) * (0.5 + 0.5 * hash2(b, fr + 2, e.seed)), ll = 20 + 40 * hash2(b, fr + 3, e.seed);
      tlStroke(q, tlPath(bx, by, bx + Math.cos(an) * ll, by + Math.sin(an) * ll, fr * 11 + b, 0.3, 3), 1, 1, TL_BOLT, fade * 0.85);
    }
    tlGlow(q, e.x, e.y, 26, '#8ab8ff', fade);
    // where it meets the ground after the swing, a long scar of blue along the floor
    if (k >= 1) { const g = fade; for (let x = Math.round(e.x + 60); x < AW + 20; x += 2) { const nn = flbNoise(x * 0.07, 5, e.seed); if (nn < 0.4) continue; q.globalAlpha = g * 0.8; q.fillStyle = nn > 0.7 ? '#ffffff' : TL_BOLT[3]; q.fillRect(x, Math.round(e.gy - 2 + (nn - 0.5) * 6), 2, 1); } q.globalAlpha = 1; }
  },
  // the line she draws along the ground: lightning running out from her feet under all of them, then lying there
  // crackling, sparks hopping up off it, until the wall goes up
  tlSeam(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), xe = lerp(e.x0, e.x1, easeOut(k)), fr = Math.floor(t * 30);
    q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.1; q.fillStyle = '#6a8ad8'; q.fillRect(e.x0, e.y - 5, xe - e.x0, 10); q.restore();
    tlStroke(q, tlPath(e.x0, e.y, xe, e.y, fr * 3 + e.seed, 0.06, 6), 2, 1, TL_BOLT, 0.95);
    if (k < 1) tlGlow(q, xe, e.y, 18, '#8ab8ff', 1);
    for (let i = 0; i < 10; i++) { if (hash2(i, fr, e.seed) < 0.5) continue; const x = lerp(e.x0, xe, hash2(i, fr + 1, e.seed)); tlStroke(q, tlPath(x, e.y, x + (hash2(i, fr + 2, e.seed) - 0.5) * 10, e.y - 6 - 12 * hash2(i, fr + 3, e.seed), fr * 7 + i, 0.4, 2), 1, 1, TL_BOLT, 0.8); }
  },
  // the archer's shot straight down onto the line: one white bolt with her green round it
  tlDrop(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1), hy = lerp(e.y0, e.y1, k), fade = k < 1 ? 1 : Math.max(0, 1 - (dt - e.fly) / (e.life - e.fly)); if (fade <= 0) return;
    const P = tlPath(e.x0, e.y0, lerp(e.x0, e.x1, k), hy, e.seed + Math.floor(t * 30), 0.08, 4);
    tlStroke(q, P, 3, 1, TL_BOLT, fade);
    tlStroke(q, tlPath(e.x0 + 2, e.y0, lerp(e.x0, e.x1, k) + 2, hy, e.seed + 5, 0.1, 4), 1, 1, TL_GREEN, fade);
    tlGlow(q, lerp(e.x0, e.x1, k), hy, 20, '#8ab8ff', fade);
  },
  // THE WALL: up off the whole length of the line at once, from where her shot hit outward both ways: bolt after bolt
  // straight up into the sky, thick, a sheet of blue light between them, the ground blazing white under it
  tlWall(q, e, u, dt, t) {
    const fr = Math.floor(t * 30), n = 16, W = e.x1 - e.x0;
    q.save(); q.globalCompositeOperation = 'lighter';
    const sheet = tlFlick(dt, e.life);
    // the sheet: soft columns of blue between the bolts, fading out at both ends of the line (no hard edge)
    for (let x = Math.round(e.x0); x < e.x1; x += 4) { const ed = Math.min(1, (x - e.x0) / 80, (e.x1 - x) / 80); q.globalAlpha = 0.05 * sheet * ed * (0.6 + 0.4 * flbNoise(x * 0.05, fr, e.seed)); q.fillStyle = '#6a8ad8'; q.fillRect(x, e.gy - 120, 4, 120); }
    q.restore();
    for (let i = 0; i < n; i++) {
      const x = e.x0 + (i + 0.5) / n * W + (hash2(i, 1, e.seed) - 0.5) * 10, d = dt - Math.abs(x - e.hit) / 900, f = tlFlick(d, e.life - 0.1); if (f <= 0) continue;
      const k = Math.min(1, d / 0.05);
      tlGlow(q, x, e.gy - 10, 14, '#8ab8ff', f * 0.6);
      tlForked(q, x, e.gy, x + (hash2(i, 2, e.seed) - 0.5) * 40, e.gy - (e.gy + 60) * k, e.seed + i * 19, t, { w: i % 3 ? 2 : 4, a: f, branches: 2, rough: 0.12 });
    }
    // the ground blazing under it
    const g = sheet;
    for (let x = Math.round(e.x0); x < e.x1; x += 1) { q.globalAlpha = g * (0.6 + 0.4 * flbNoise(x * 0.1, fr, e.seed)); q.fillStyle = x % 3 ? '#ffffff' : TL_BOLT[3]; q.fillRect(x, Math.round(e.gy), 1, 2); }
    q.globalAlpha = 1;
  },

  // ---- (v0.73.0, kept)
  // ---- (v0.73.0) Thunderline's own
  // the storm over the whole scene: each strike lights everything for a frame (and the rain, through ThunderFx.fl);
  // the clouds over her turning as she lifts the book, then pulling together over the archer's arrow, glowing from
  // inside; the grass standing up under it
  tlSky(q, e, u, dt, t) {
    const T = e.t0 + dt, F = ThunderFx;
    let fl = 0;
    for (const f of F.flashes) fl = Math.max(fl, f.a * tlFlick(T - f.T, 0.32));
    F.fl = fl; F.flT = t;
    F.stand = smooth(clamp((T - (e.T0 + TL.gather)) / 0.45, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + TL.bolt + 0.4)) / 0.5, 0, 1)));
    // the turning clouds: small over her at the pose, great over the arrow at the gather
    const hv = View.of(e.a.actor), p0 = smooth(clamp(dt / 0.4, 0, 1)) * (1 - smooth(clamp((dt - 1.4) / 0.6, 0, 1)));
    const gs = smooth(clamp((T - (e.T0 + TL.up + 0.15)) / 0.7, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + TL.swing)) / 0.7, 0, 1)));
    const glow = smooth(clamp((T - (e.T0 + TL.gather)) / 0.5, 0, 1)) * (T < e.T0 + TL.swing ? 1 : 0);
    const swirl = (cx, cy, R, k, spin, gl) => {
      if (k <= 0.01) return;
      for (let i = 0; i < 48; i++) {
        const f = i / 48, an = f * TAU * 2.2 + spin + hash2(i, 1, e.seed) * 0.5, r = R * (0.15 + 0.85 * f) * k, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.34, rr = (4 + 9 * f) * (0.6 + 0.4 * k);
        q.globalAlpha = 0.8 * k; q.fillStyle = i % 3 ? '#0c0e18' : '#151826'; q.beginPath(); q.ellipse(Math.round(x), Math.round(y), rr * 1.4, rr * 0.7, 0, 0, TAU); q.fill();
      }
      // the arms of it: lit streaks of cloud winding in to the middle, pale, blue as it glows from inside
      for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 140; j++) {
        const f = 0.12 + 0.88 * j / 140, an = spin + arm * TAU / 3 + f * 5.2, r = R * f * k, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.34;
        if (hash2(j, arm, e.seed) < 0.25) continue;
        q.globalAlpha = k * (0.35 + 0.5 * (1 - f)); q.fillStyle = gl > 0.3 && j % 3 === 0 ? '#8ab8ff' : f < 0.5 ? '#5a6488' : '#3a4060';
        q.fillRect(Math.round(x), Math.round(y), 2, 1);
      }
      q.globalAlpha = 1;
      if (gl > 0) {
        // glowing from inside, flickering
        for (let i = 0; i < 7; i++) { const an = i * 1.7 + t * 0.5, r = R * 0.5 * k * hash2(i, 3, e.seed), on = Math.sin(t * 23 + i * 5) > 0.2 ? 1 : 0.4; tlGlow(q, cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.34, 16 + 10 * gl, '#6a8ad8', gl * on); }
        tlGlow(q, cx, cy, 30 * gl + 10, '#8ab8ff', gl * (0.8 + 0.2 * Math.sin(t * 31)));
      }
    };
    if (hv) swirl(hv.x + 10, 52, 80, p0, -t * 2.2, 0);
    swirl(e.gx, 58, 190, gs, -t * 3.2 - (T - e.T0) * 1.5, glow);
    // the field lit by the strike: everything washed pale for a frame
    if (fl > 0.02) {
      q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.2 * fl; q.fillStyle = '#b8ccff';
      q.fillRect(-LPAD - 40, -LPAD - 40, AW + LPAD * 2 + 80, AH + LPAD * 2 + 80); q.restore();
    }
  },
  // rain running off her bow as she draws
  tlDrip(q, e, u, dt, t) {
    const v = View.of(e.a.partner); if (!v) return;
    const bw = View.bladeAt(v);
    for (let i = 0; i < 10; i++) {
      const ph = ((dt * 1.6 + hash2(i, 1, e.seed)) % 1), x = bw.x - 6 + hash2(i, 2, e.seed) * 10, y = bw.y + 4 + ph * 30;
      q.globalAlpha = (1 - ph) * (1 - u * 0.5); q.fillStyle = i % 3 ? '#a8c0e8' : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    q.globalAlpha = 1;
  },
  // a spark of light thrown out (her book, the archer's bow): a ring of little bolts
  tlSpark(q, e, u) {
    const C = e.cols || TL_BOLT, R = e.R * easeOut(u);
    if (u < 0.4) tlGlow(q, e.x, e.y, e.R * 0.6, C[2], (0.4 - u) * 2);
    for (let i = 0; i < 6; i++) {
      const an = i / 6 * TAU + e.seed, r0 = R * 0.35;
      tlStroke(q, tlPath(e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0, e.x + Math.cos(an) * R, e.y + Math.sin(an) * R, e.seed * 7 + i + Math.floor(u * 8), 0.35, 2), 1, 1, C, 1 - u);
    }
  },
  // a bolt out of the clouds onto an arrow and on down through them to the ground: forked, white, the ground lit
  // where it lands
  tlStrike(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    const k = Math.min(1, dt / 0.04);
    tlGlow(q, e.x1, e.y1, 30, '#8ab8ff', f);
    tlForked(q, e.x0, e.y0, e.x1, e.y1, e.seed, t, { w: 3, k, a: f, branches: 5 });
    if (k >= 1) {
      tlForked(q, e.x1, e.y1, e.x1 + (hash2(1, e.seed, 2340) - 0.5) * 12, e.gy, e.seed + 1, t, { w: 2, a: f, branches: 1, rough: 0.3 });
      // splash on the ground: a flat ring of sparks
      const R = 8 + 26 * easeOut(clamp(dt / 0.3, 0, 1));
      for (let i = 0; i < 30; i++) { if (hash2(i, 1, e.seed) < dt / e.life) continue; const an = i / 30 * TAU; q.fillStyle = i % 3 ? TL_BOLT[3] : '#ffffff'; q.fillRect(Math.round(e.x1 + Math.cos(an) * R), Math.round(e.gy + Math.sin(an) * R * 0.25), 1, 1); }
    }
  },
  // a short bolt from one place to another (the web jumping to a new arrow)
  tlBolt(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    tlGlow(q, e.x1, e.y1, 18, '#8ab8ff', f * 0.8);
    tlForked(q, e.x0, e.y0, e.x1, e.y1, e.seed, t, { w: e.w || 2, k: Math.min(1, dt / 0.05), a: f, branches: 2, rough: 0.28 });
  },
  // where it landed: the grass burnt black in a ring, embers of blue light in it, slowly gone
  tlScorch(q, e, u, dt, t) {
    const k = smooth(clamp(dt / 0.2, 0, 1)) * (1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)));
    for (let i = 0; i < 140; i++) {
      const an = hash2(i, 1, e.seed) * TAU, r = Math.sqrt(hash2(i, 2, e.seed)) * 46, x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.22;
      q.globalAlpha = 0.6 * k * (1 - r / 52); q.fillStyle = '#06070c'; q.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
    for (let i = 0; i < 12; i++) { if (Math.sin(t * 9 + i * 2.3) < 0.3) continue; const an = hash2(i, 3, e.seed) * TAU, r = hash2(i, 4, e.seed) * 36; q.globalAlpha = k * (1 - u); q.fillStyle = i % 2 ? TL_BOLT[3] : TL_BOLT[2]; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * 0.22), 1, 1); }
    q.globalAlpha = 1;
  },
  // a hit: a cross of white, little bolts thrown out from it
  tlZap(q, e, u, dt, t) {
    const C = e.cols || TL_BOLT, r = e.R * (1 - easeIn(u)), fr = Math.floor(t * 30);
    if (e.big) tlGlow(q, e.x, e.y, e.R, C[2], 1 - u);
    for (let j = -Math.round(r); j <= Math.round(r); j++) { const f = 1 - Math.abs(j) / Math.max(1, r); q.fillStyle = f > 0.6 ? '#ffffff' : f > 0.3 ? C[3] : C[2]; q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j * 0.8), 1, 1); }
    const nb = e.big ? 6 : 4;
    for (let i = 0; i < nb; i++) { const an = hash2(i, fr, e.seed) * TAU, L = e.R * (0.6 + 0.8 * hash2(i, fr + 1, e.seed)) * (0.4 + u); tlStroke(q, tlPath(e.x, e.y, e.x + Math.cos(an) * L, e.y + Math.sin(an) * L, fr * 7 + i + e.seed, 0.4, 3), 1, 1, C, 1 - u); }
  },
  // smoke off them after, blown along by the wind, the rain through it
  tlSmoke(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = ThunderFx.hitOf(View, e.u);
    for (let i = 0; i < 16; i++) {
      const ph = ((dt * 0.55 + hash2(i, 1, e.seed)) % 1), x = c.x + (hash2(i, 2, e.seed) - 0.5) * 18 + ph * 34, y = c.y + 6 - ph * 46, r = 2 + ph * 7;
      q.globalAlpha = 0.35 * Math.sin(ph * Math.PI) * (1 - smooth(clamp((u - 0.6) / 0.4, 0, 1))); q.fillStyle = i % 3 ? '#4a4c58' : '#6a6c78';
      q.beginPath(); q.arc(Math.round(x), Math.round(y), r, 0, TAU); q.fill();
    }
    q.globalAlpha = 1;
  },
  // small sparks crawling over the wet grass round them, dying one by one
  tlCrawl(q, e, u, dt, t) {
    for (let i = 0; i < 14; i++) {
      const die = 0.25 + 0.75 * hash2(i, 1, e.seed); if (u > die) continue;
      const x0 = e.x + (hash2(i, 2, e.seed) - 0.5) * 220, y0 = e.y + (hash2(i, 3, e.seed) - 0.5) * 30, x = x0 + Math.sin(t * 3 + i) * 8, fr = Math.floor(t * 20);
      if (hash2(i, fr, e.seed) < 0.35) continue;
      tlStroke(q, tlPath(x, y0, x + 5 + 4 * hash2(i, fr, 2370), y0 - 1 + 2 * hash2(fr, i, 2370), fr + i, 0.5, 2), 1, 1, TL_BOLT, 1 - u / die);
    }
  },
});

// ================================================================ The Storm Ridge (mage + archer: Thunderline)
// A grass ridge high up, in a storm. One idea: the sky is hers (black clouds low and rolling, lit from inside, bolts
// far off) and the grass is the archer's (long, green, flattened by the wind, all of it leaning one way). The wound
// shows red through a tear in the clouds. Rain blows across everything from the left.
const SR = { wound: [146, 44], ground: 206 };
function srSky(x, y) {
  let c = mixRGB([12, 14, 24], [40, 44, 62], clamp(y / 210, 0, 1));
  // low cloud: rolls of it, lit pale underneath, darker above
  const n = flbNoise(x * 0.008 + y * 0.004, y * 0.035, 2401), m = flbNoise(x * 0.02, y * 0.06, 2402);
  const roll = Math.sin(y * 0.11 + n * 5), lit = clamp((roll - 0.5) * 2, 0, 1) * (0.6 + 0.4 * m);
  c = mixRGB(c, [62, 68, 92], lit * 0.6 * clamp(1 - y / 200, 0.3, 1));
  if (roll < -0.6) c = mixRGB(c, [6, 7, 12], 0.4);
  // the tear where the wound shows through
  const d = Math.hypot((x - SR.wound[0]) / 1.5, y - SR.wound[1]);
  if (d < 110) c = mixRGB(c, [110, 26, 40], 0.55 * Math.pow(1 - d / 110, 1.8));
  // a far-off bolt's glow in one cloud
  const g = Math.hypot((x - 520) / 2, y - 70);
  if (g < 60) c = mixRGB(c, [90, 100, 150], 0.3 * Math.pow(1 - g / 60, 2));
  return c;
}
// the ridge's crest line, and the far ridges'
const srCrest = x => SR.ground + 6 * Math.sin(x * 0.009 + 0.6) + 3 * (flbNoise(x * 0.03, 0, 2403) - 0.5) * 2;
const srFar = (x, k) => 150 + k * 26 + 18 * Math.sin(x * (0.006 + k * 0.004) + k * 2) + 10 * (flbNoise(x * 0.02, k, 2404) - 0.5) * 2;
FIELDS.stormridge = {
  name: 'The Storm Ridge', sun: { x: SR.wound[0], y: SR.wound[1] }, sunCol: [200, 210, 255], amb: [0.56, 0.6, 0.74], lanterns: [],
  lights: [
    { x: SR.wound[0], y: SR.wound[1] + 20, r: 220, col: [255, 90, 100], a: 0.08 },
    { x: 320, y: 120, r: 380, ry: 0.5, col: [150, 170, 230], a: 0.06 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = SR.ground;
    for (let y = -c.M; y < G + 20; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, srSky(x, y), 5);
    fieldWound(c, SR.wound[0], SR.wound[1], 0.8, '#5a1424');
    // far ridges, one behind the other, paler with distance; rain hanging over them in sheets
    for (let k = 0; k < 3; k++) {
      const col = mixRGB([46, 50, 72], [20, 24, 34], k / 2);
      for (let x = -c.M; x < AW + c.M; x++) for (let y = Math.round(srFar(x, k)); y < G + 20; y++) {
        let cc = col; if (y - srFar(x, k) < 1.5) cc = mixRGB(cc, [90, 96, 130], 0.5);
        if (flbNoise(x * 0.05 + y * 0.02, k, 2405) > 0.62) cc = mixRGB(cc, [60, 64, 90], 0.3);          // a sheet of rain over it
        pf2Px(c, x, y, cc, 4);
      }
    }
    // the ridge: long grass, all leaning right in the wind; darker toward the front; stones in it; a worn path
    for (let y = G - 10; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const cr = srCrest(x); if (y < cr) continue;
      const dep = clamp((y - cr) / (AH - G), 0, 1), blade = flbNoise((x - y * 0.6) * 0.25, y * 0.5, 2406), fine = hash2(x, y, 2407);
      let col = mixRGB([62, 88, 62], [16, 26, 22], Math.pow(dep, 0.6));
      if (blade > 0.6) col = mixRGB(col, [96, 128, 84], 0.35 * (1 - dep));          // a blade catching the light
      else if (blade < 0.3) col = mixRGB(col, [8, 12, 12], 0.4);
      const path = Math.max(0, 1 - Math.abs(y - 290) / 26) * (0.7 + 0.3 * flbNoise(x * 0.03, 1, 2408));
      col = mixRGB(col, [54, 60, 56], 0.45 * path);
      if (fine < 0.01) col = mixRGB(col, [150, 170, 200], 0.4);          // a raindrop on a blade
      if (y - cr < 1.5) col = [110, 130, 110];
      pf2Px(c, x, y, col, 6);
    }
    // stones in the grass, wet on top
    for (let i = 0; i < 18; i++) {
      const sx = Math.round(hash2(i, 1, 2409) * AW), sy = Math.round(G + 14 + hash2(i, 2, 2409) * (AH - G - 14)), r = 3 + Math.round(hash2(i, 3, 2409) * (sy > 300 ? 9 : 5));
      if (sy > 266 && sy < 308 && sx > 160 && sx < 600) continue;          // not where they stand
      for (let yy = -r; yy <= 0; yy++) for (let xx = -r * 1.4; xx <= r * 1.4; xx++) if ((xx / 1.4) ** 2 + yy * yy < r * r) pf2Px(c, sx + xx, sy + yy, yy < -r * 0.6 ? [120, 128, 150] : xx > r * 0.6 ? [30, 32, 40] : [64, 66, 80], 4);
    }
    // long grass tufts along the crest and the front, combed right by the wind
    for (let i = 0; i < 90; i++) {
      const fx = Math.round(hash2(i, 1, 2410) * (AW + 40) - 20), front = i < 50, fy = Math.round(front ? AH - 2 - hash2(i, 2, 2410) * 26 : srCrest(fx) + 2 + hash2(i, 2, 2410) * 6);
      for (let f = 0; f < 5; f++) {
        const L = (front ? 12 : 6) + 8 * hash2(i, f, 2411);
        for (let s = 0; s < L; s++) { const k = s / L, x = fx + f * 2 - 4 + s * 0.4 + k * k * L * 0.9, y = fy - s * 0.8 + k * k * 3; pf2Px(c, x, y, k > 0.75 ? [120, 150, 100] : front ? [24, 40, 28] : [70, 96, 66], 3); }
      }
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.stormridge = {
  back(q, t) {
    // clouds rolling along, and bolts far off over the ridges now and then
    faSlide(q, faBand('srCloud', 900, 24, '#1a1c2c', 0.5, 61), 10, 9, t, 0.6);
    faSlide(q, faBand('srCloud2', 1000, 20, '#2a2e44', 0.35, 63), 50, 14, t, 0.5);
    const n = Math.floor(t / 1.9), ph = t - n * 1.9;
    if (ph < 0.22 && hash2(n, 1, 2420) < 0.8) {
      const x = 60 + hash2(n, 2, 2420) * 520, y1 = 150 + hash2(n, 3, 2420) * 30, f = tlFlick(ph, 0.22);
      tlGlow(q, x, 70, 50, '#4a5a98', f * 0.8);
      tlStroke(q, tlPath(x + (hash2(n, 4, 2420) - 0.5) * 40, 40, x, y1, n * 7, 0.25, 4), 1, 1, ['#141c44', '#3a5ab0', '#6a88c8', '#a8c0ee', '#d8e4ff'], f * 0.7);
    }
  },
  front(q, t) {
    const F = typeof ThunderFx !== 'undefined' ? ThunderFx : null, fl = F && Math.abs(t - F.flT) < 0.1 ? F.fl : 0, st = F && Math.abs(t - F.flT) < 0.1 ? F.stand : 0;
    // grass along the front, bent right by the wind, standing up as the storm gathers
    for (let i = 0; i < 60; i++) {
      const fx = hash2(i, 1, 2430) * (AW + 40) - 20, fy = AH + 2 - hash2(i, 2, 2430) * 8, L = 14 + 10 * hash2(i, 3, 2430), bend = (1 - st) * (0.9 + 0.25 * Math.sin(t * 4 + i)) + st * 0.08 * Math.sin(t * 9 + i);
      for (let s = 0; s < L; s++) { const k = s / L, x = fx + bend * k * k * L * 0.9, y = fy - s * (1 - bend * 0.35 * k); q.fillStyle = k > 0.7 ? (fl > 0.3 ? '#c8e0c0' : '#4a6a48') : '#142218'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    // rain, blown across from the left; white with every strike
    q.globalAlpha = 0.32 + 0.5 * fl; q.fillStyle = fl > 0.3 ? '#e8f0ff' : '#8a9ac0';
    for (let i = 0; i < 170; i++) {
      const sp = 520 + 200 * hash2(i, 1, 2431), y = ((hash2(i, 2, 2431) * (AH + 60) + t * sp) % (AH + 60)) - 30, x = ((hash2(i, 3, 2431) * (AW + 200) + (y + 30) * TL_WIND / 10) % (AW + 200)) - 100;
      for (let s = 0; s < 7; s++) q.fillRect(Math.round(x - s * TL_WIND / 10), Math.round(y - s), 1, 1);
    }
    q.globalAlpha = 1;
  },
  glow(g, t) {
    faBlob(g, SR.wound[0], SR.wound[1], 80, [255, 90, 100], 0.1 + 0.03 * Math.sin(t * 0.9));
  },
};
