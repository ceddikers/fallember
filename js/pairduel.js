'use strict';
// CROSSFIRE (v0.69.0), the hero and the duelist: their pair move, learned in their third bond talk (js/bonds.js:
// "Can I hold your sword?" ... "Mind if I borrow it?" "Bring it back."). It plays as a scene on the Glass Lake
// (js/pairfields.js), through js/pairscene.js, with effects of its own here (m.pair.fx, m.pair.land).
//
// From the user's notebook page: "3rd member disappears same as others. It's a tag team, the duelist starts masked
// and builds marks while the hero attacks and builds heat. The duelist jumps back to unmask and starts to proc the
// marks but the hero finishes a fire tornado and jumps back to the duelist. The hero passes the duelist his sword
// (that is fully on fire from heat) and the duelist catches it with a sparkle wink and goes ham on the enemy
// (cutscene zooming in) with a special omnislash type move and before he finishes and procs the ability, the hero
// comes jumping back in, the duelist passes him the sword mid jump and the fire jump slash explosion and mark proc
// damage explosion coincide."
//
//   the pose       masked, the duelist salutes; the hero raises his sword. CROSS in the duelist's hand, FIRE in his.
//   tag team       four rounds: the duelist's key (A S D F) blinks him behind an enemy for a thrust that leaves a Mark;
//                  the hero's press runs him in from the front for a cut. His blade heats with every one.
//   the mask       the duelist vaults back over them and takes the mask off; every Mark lights up. Meanwhile the hero
//                  spins up a fire tornado in among them: three presses.
//   the pass       the hero leaps back beside him and throws him the sword, burning end over end. He catches it in a
//                  salute, close up: a wink, a sparkle.
//   the flurry     his key string (Q W E R), then he blinks round them twelve times with the burning sword, quicker and
//                  quicker, each leaving a short trail; one last pass through all of them.
//   together       the hero runs in and leaps; the duelist throws the sword back up to him; he catches it in the air
//                  and comes down. His fire and every Mark go off at the same moment.

const CF = {
  pose: 4.1, tag: [5.3, 6.2, 7.1, 8.0], tagGap: 0.45, vault: 9.1, land: 9.55, bare: 10.3,
  torIn: 10.6, tor: [10.8, 11.35, 11.9], leap: 12.25, toss: 12.88, catch: 13.28, wink: 13.55,
  str: [14.05, 14.3, 14.55, 14.8], fl0: 14.95, coup: 17.25, run: 17.55, jump: 17.95, back: 18.05, grab: 18.4,
  slam: 18.72, proc: 18.76, finish: 20.4,
};
// the twelve cuts of the flurry: each gap shorter than the one before (0.24 s down to 0.12 s)
CF.fl = (function () { const T = [CF.fl0]; for (let i = 1; i < 12; i++) T.push(+(T[i - 1] + 0.24 - 0.12 * (i - 1) / 10).toFixed(3)); return T; })();
// (v0.70.6) camera trick: the two split screens (zooms: the throw across, the throw up). (v0.70.7: the shots from under the ice taken out)
// (v0.70.7) he throws the sword from where the tornado left him, in among them, and leaps back beside the duelist
// after the catch, at CF_HB
const CF_HB = CF.str[0] - 0.1;
// (v0.70.7) smoother: one zoom on both sides (each fighter in the middle of his half, so neither shows twice), the
// second camera still (set where its fighter stands, not following his sprite), and the line sliding in and out with
// the second picture riding on it instead of popping
const CF_SPZ = 2.1, CF_SPZ2 = 2.65;
const CF_SPW = [null, { q0: CF.toss - 0.16, q1: CF.catch - 0.02, lock: CF.toss }, { q0: CF.back - 0.14, q1: CF.grab + 0.1, lock: CF.back }];
const cfSplit = q => q >= CF_SPW[1].q0 && q < CF_SPW[1].q1 ? 1 : q >= CF_SPW[2].q0 && q < CF_SPW[2].q1 ? 2 : 0;
// how far open (0 .. 1) and how far the line has still to slide (interface pixels along its normal)
const cfOpen = (k, q) => { const W = CF_SPW[k]; return smooth((q - W.q0) / 0.14) * (1 - smooth((q - (W.q1 - 0.12)) / 0.12)); };
const cfSlide = (k, q) => (1 - cfOpen(k, q)) * (k === 1 ? AW / 2 + 70 : AH / 2 + 40);
// the dividing line, in the interface's pixels: a point on it and its normal (the second camera is on the normal's side)
const cfLine = k => k === 1 ? { x0: AW / 2 + 40, y0: 0, x1: AW / 2 - 40, y1: AH, nx: AH, ny: 80 } : { x0: 0, y0: AH * 0.58, x1: AW, y1: AH * 0.42, nx: AH * 0.16, ny: AW };
const CF_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];          // his violet, darkest to white
const CF_SPARK = [CF_DUEL[4], CF_DUEL[3], CF_DUEL[2]];
const CF_FIRE = typeof EMB !== 'undefined' ? [EMB[5], EMB[4], EMB[3]] : ['#fff4c0', '#ffc860', '#ff7a2a'];
// his thrusts in the tag team, a different one each round; the hero's cuts, likewise
const CF_THRUST = [['thG', 'th', 'thF'], ['thLoG', 'thLo', 'thLoF'], ['thHiG', 'thHi', 'thHiF'], ['fxG', 'fxT', 'fxT']];
const CF_CUT = [
  [[-0.3, 'dash', 0.08], [-0.15, 'gatherA', 0.13], [0, 'cutA', 0.12, 'in'], [0.14, 'followA', 0.14, 'out'], [0.4, 'cfCheck', 0.2]],
  [[-0.3, 'dash', 0.08], [-0.15, 'gatherB', 0.13], [0, 'cutB', 0.12, 'in'], [0.14, 'followB', 0.14, 'out'], [0.4, 'cfCheck', 0.2]],
  [[-0.3, 'dash', 0.08], [-0.2, 'gatherC', 0.09], [-0.12, 'coilC', 0.08], [0, 'cutC', 0.12, 'in'], [0.14, 'followC', 0.14, 'out'], [0.4, 'cfCheck', 0.2]],
  [[-0.3, 'dash', 0.08], [-0.16, 'qsG', 0.13], [0, 'qsCut', 0.12, 'in'], [0.16, 'qsF', 0.14, 'out'], [0.5, 'settle', 0.2]],
];
// the flurry's poses and where each cut comes from: which side of the enemy (1: behind it), how high off the floor
const cfLead = i => Math.min(0.12, (i ? CF.fl[i] - CF.fl[i - 1] : 0.16) * 0.65);
const CF_PHRASE = [['cfFold', 'cfSweep', 'cfOpen'], ['cfJabPrep', 'cfJab', 'cfJabEnd'],
  ['cfRisePrep', 'cfRiseHit', 'cfRiseEnd'], ['cfJabPrep', 'cfJab', 'cfOpenLow']];
const CF_FLUP = [0, 9, 0, 14, 5, 0, 12, 0, 8, 16, 5, 0];
const CF_FLANG = [-24, 30, -60, 12, 70, -38, 20, -8, 48, -70, 4, 36];

const cfTag = k => [
  // his key: a blink behind the enemy, a thrust that leaves a Mark (on his stats)
  { at: CF.tag[k], input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'brBlink', ult: 'charge', pairRune: k, keys: [] },
  { at: CF.tag[k] + 0.04, input: 'auto', partner: true, from: k * 3, hop: k, wt: 3, str: 0.5, cfMark: k, keys: [] },
  // the hero's press: in from the front, a cut
  { at: CF.tag[k] + CF.tagGap, input: 'press', hop: k, wt: 5, str: 0.7, mag: 0.2, wind: -0.14, sfx: 'windA', cfCut: k, keys: CF_CUT[k] },
];

MOVES.crossfire = {
  name: 'Crossfire', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true,
  hint: "With Simon. His keys, then your cuts, in turns; the tornado; his key string; then your strike from the air.",
  note: "Needs both ultimate rings full, and empties them. Once a fight. Takes Simon's turn too. Both must be in the front three.",
  // the keys: in turns, his over him and the hero's over the hero; the tornado; his string; the strike from the air
  qte: { groups: [[0], [1], [2], [3], [4], [5], [6], [7], [8, 9, 10], [11, 12, 13, 14], [15]] },
  lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [CF.pose, 'ulCall', 0.16, 'out'], [CF.pose + 0.9, 'ready', 0.3]],
  blows: [
    ...cfTag(0), ...cfTag(1), ...cfTag(2), ...cfTag(3),
    // the fire tornado, in among them: two cuts and a whirl that takes all of them
    { at: CF.tor[0], input: 'press', hop: 0, wt: 4, str: 0.5, mag: 0.2, wind: -0.14, sfx: 'windB', cfTor: 0,
      keys: [[-0.55, 'dash', 0.15], [-0.2, 'cfWind', 0.18], [0, 'cfWheel', 0.18, 'in'], [0.18, 'cfThrough', 0.18, 'out']] },
    { at: CF.tor[1], input: 'press', hop: 1, wt: 4, str: 0.5, mag: 0.2, wind: -0.14, sfx: 'windB', cfTor: 1,
      keys: [[-0.21, 'cfPivot', 0.16, 'lin'], [0, 'cfSpin', 0.21, 'lin'], [0.18, 'cfAround', 0.18, 'out']] },
    { at: CF.tor[2], input: 'press', hop: 0, all: true, wt: 8, str: 0.8, mag: 0.3, wind: -0.2, sfx: 'windC', cfTor: 2,
      keys: [[-0.21, 'cfTurn', 0.16, 'lin'], [0, 'cfFinish', 0.21, 'lin'], [0.01, 'cfWheel', 0], [0.2, 'cfCarry', 0.19, 'out'], [0.35, 'cfCheck', 0.14]] },
    // the throw: the burning sword, end over end, to him (no key: it goes with the whirl)
    { at: CF.toss, input: 'auto', from: 14, beat: true, wt: 0, cfToss: true,
      keys: [[-0.23, 'cfPassLoad', 0.26], [0, 'cfPass', 0.19, 'in'], [0.18, 'cfRelease', 0.18, 'out'], [0.59, 'cfWatch', 0.34],
        [CF_HB - CF.toss, 'cfSpring', 0.18], [CF_HB - CF.toss + 0.19, 'cfFly', 0.19, 'out'], [CF_HB - CF.toss + 0.4, 'cfSpring', 0.18], [CF_HB - CF.toss + 0.72, 'cfWatch', 0.26]] },
    // his key string, the burning sword in his hand
    ...CF.str.map((at, i) => ({ at, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'rune', ult: 'charge', pairRune: 4 + i, cfStr: i, keys: [] })),
    // the flurry: twelve blinks round them, on his stats, each as good as the key of the string it follows
    ...CF.fl.map((at, i) => ({ at, input: 'auto', partner: true, from: 16 + (i % 4), hop: i, wt: 2, str: 0.22, el: 'fire', cfFl: i, keys: [] })),
    // his last pass, through all of them
    { at: CF.coup, input: 'auto', partner: true, from: 19, hop: 0, all: true, wt: 4, str: 0.4, el: 'fire', cfCoup: true, keys: [] },
    // the hero's strike from the air, the sword back in his hands, on all of them
    { at: CF.slam, input: 'press', hop: 0, all: true, wt: 18, str: 2.8, mag: 0.6, wind: -0.9, sfx: 'charge', ult: 'fall', burst: true, cfSlam: true, push: { clean: 0.3, good: 0.15 },
      keys: [[CF.run - CF.slam, 'cfSprint', 0.16], [CF.jump - CF.slam - 0.05, 'cfSpring', 0.11], [CF.jump - CF.slam + 0.12, 'cfFly', 0.17, 'out'],
        [CF.grab - CF.slam - 0.1, 'cfReach', 0.18], [CF.grab - CF.slam, 'cfGrab', 0.1], [-0.16, 'cfCrown', 0.16],
        [0, 'cfFall', 0.16, 'in'], [0.19, 'cfKnee', 0.14, 'out'], [0.47, 'cfRecover', 0.2]] },
    // and every Mark on them goes off with it
    { at: CF.proc, input: 'auto', partner: true, from: 33, hop: 0, all: true, wt: 14, str: 2.6, cfProc: true, keys: [] },
  ],
  tail: [[0.75, 'settle', 0.2], [1.05, 'hop', 0.12], [1.35, 'home', 0.25]], end: 0.9,
  pair: { who: 'duelist', weighted: true, partnerBlend: cfPartnerBlend, area: 'glasslake', portAt: 1.05, bannerOut: 1.0, finish: CF.finish, bareAt: CF.bare,
    place: { actor: [250, 292], partner: [190, 280] },
    lines: [[2.5, 'duelist', 'Mind if I borrow it?', 1.0], [3.4, 'hero', 'Bring it back.', 0.6]],
    title: [CF.pose + 0.05, [['CROSS', 'duelist'], ['FIRE', 'hero']], 1.0],
    // (v0.69.1) slow motion on the beats to be seen: the throw, the catch, the sword going back up, the strike
    slow: [[CF.toss - 0.05, 0.42, 0.35], [CF.catch - 0.02, 0.1, 0.12], [CF.back - 0.04, 0.42, 0.35], [CF.slam - 0.03, 0.45, 0.14]],
    // (v0.70.6) a camera trick (js/lens.js): each sword throw on a slanted split screen (the hero throwing on one side,
    // the duelist catching on the other; then the hero in the air above and the duelist throwing up from below)
    lens(q, S, V, c, t) {
      const L = {}, k = cfSplit(q);
      if (k) {
        const D = cfLine(k), z = k === 1 ? CF_SPZ : CF_SPZ2, n = Math.hypot(D.nx, D.ny), sl = cfSlide(k, q), lockT = S.t0 + CF_SPW[k].lock;
        const b = k === 1 ? PairScene.point(V, 'actorUp', z, lockT) : PairScene.point(V, 'partner', z, lockT);
        // Frame the outside shoulders so the sword stays visible across the seam.
        if (k === 1) b.x -= 55 + AW / 4 / z; else b.y -= 24;
        b.x = clamp(b.x, AW / 2 / z - 8, AW + 8 - AW / 2 / z); b.y = Math.min(b.y, AH + 8 - AH / 2 / z);          // the second camera stays on the stage
        b.x -= sl * D.nx / n / z; b.y -= sl * D.ny / n / z;          // its picture rides in on the line
        L.split = { x: b.x, y: b.y, z, nx: D.nx, ny: D.ny, off: D.nx * (D.x0 + D.x1) / 2 + D.ny * (D.y0 + D.y1) / 2 + sl * n };
      }
      return L;
    },
    overlay: (t, q, S) => CrossFx.overlay(t, q, S),
    // (v0.69.1) cut-ins: the duelist's wink as he catches the sword; the hero (v0.70.7) once he has his sword back
    cutins: [[CF.wink - 0.12, 'duelist', 0.8, { y: 46, side: -1, spark: [0.6, 0.42] }], [CF.grab + 0.02, 'hero', 0.25, { y: 46, side: 1 }]],
    // his sword is out of his hands from the throw until he catches it again in the air
    bladeOff: [[CF.toss, CF.grab]],
    // (v0.70.7) and in the duelist's far hand, beside his own rapier, from the catch to the throw back
    heldSword: (q, p) => (q >= CF.catch && q < CF.back ? { ang: p.wb } : null),
    shots: [
      [1.6, 'wide', 1.1, 0, 0.03],
      [2.4, 'pair', 2.0, 0.5, 0.04],
      [CF.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
      [CF.tag[0] - 0.25, 'foes', 1.5, 0.25, 0.02],
      [CF.tag[2] - 0.2, 'foes', 1.75, 0.2, 0.04],
      [CF.vault - 0.05, 'partnerWide', 1.5, 0.25],
      [CF.bare - 0.5, 'faceP', 3.0, 0.15, 0.05],          // the mask comes off, close
      [CF.torIn, 'foes', 1.4, 0.25, 0.02],                // the tornado
      [CF.tor[2] - 0.1, 'foes', 1.65, 0.1, 0.05],
      [CF.leap, 'pair', 1.4, 0.25, 0.02],                 // (v0.70.7) both of them, far apart: the throw
      [CF.toss - 0.16, 'partner', CF_SPZ, 0.14, 0.015, { dx: AW / 4 / CF_SPZ + 40, dy: -9 }],          // (v0.70.6) the split screen: the duelist's side (v0.70.7: eased in)
      [CF.catch - 0.06, 'partner', 3.2, 0.14, 0.05, { dx: 12, dy: 2 }],        // the catch, the wink
      [CF.str[0] - 0.15, 'partner', 2.2, 0.2, 0.04],
      [CF.fl0 - 0.1, 'foes', 1.8, 0.1, 0.12],             // the flurry: the camera keeps pushing in
      [CF.fl[6], 'foes', 2.3, 0.4, 0.14],
      [CF.coup - 0.2, 'foes', 1.4, 0.08],
      [CF.run, 'actor', 1.8, 0.1, 0.03],
      [CF.jump - 0.05, 'actorUp', 1.8, 0.2, 0.04],
      [CF.back - 0.14, 'actorUp', CF_SPZ2, 0.14, 0.03, { dy: 29 }],          // (v0.70.6) the split screen: the hero above (v0.70.7: eased)
      [CF.grab + 0.04, 'actorUp', 2.5, 0.14, 0.08],           // the catch in the air
      [CF.slam - 0.115, 'foes', 1.62, 0.11, 0.02],
      [CF.slam + 0.68, 'wide', 1.15, 0.48],
    ],
    frames: [
      [CF.tag[0], 'speed', 0.25, { at: 'foes', col: '#eadcff', a: 0.35 }],
      [CF.vault, 'speed', 0.3, { at: 'partner', col: '#eadcff', a: 0.3 }],
      [CF.bare, 'speed', 0.4, { at: 'partner', col: '#b88eff', a: 0.4 }],
      [CF.tor[2], 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
      [CF.catch, 'speed', 0.3, { at: 'partner', col: '#ffd890', a: 0.45 }],
      [CF.fl0 - 0.05, 'speed', 0.4, { at: 'foes', col: '#eadcff', a: 0.45 }],
      [CF.fl[8], 'speed', 0.5, { at: 'foes', col: '#ffd890', a: 0.4 }],
      [CF.coup, 'impact', 0.08, { at: 'foes' }],
      [CF.jump, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.4 }],
      [CF.slam, 'impact', 0.04, { at: 'foes' }], [CF.slam + 0.04, 'speed', 0.6, { at: 'foes', col: '#fff0d0' }],
    ],
    path(A) {
      const H = A.home.actor, M = A.home.partner, D = [M[0] + 30, M[1] + 1], hv = [];
      const dv = [[0, M[0], M[1], 'cut', 0, false]];
      let hx = H[0], hy = H[1], dx = M[0], dy = M[1];
      hv.push([0, hx, hy, 'cut', 0, false]);
      // the tag team: he blinks behind enemy k and thrusts; the hero runs in from the front and cuts
      for (let k = 0; k < 4; k++) {
        const [fx, fy] = A.foe(k), T = CF.tag[k], HT = T + CF.tagGap;
        dv.push([T - 0.14, dx, dy, 'cut', 0, k ? true : false], [T - 0.1, fx + 32, fy - 2, 'cut', 0, true], [T, fx + 28, fy - 2, 'out', 0, true]);
        dx = fx + 28; dy = fy - 2;
        hv.push([HT - 0.3, hx, hy, 'cut', 0, false], [HT - 0.145, fx - 52, fy + 2, 'in', 0, false], [HT - 0.05, fx - 40, fy + 2, 'out', 0, false]);
        hx = fx - 40; hy = fy + 2;
      }
      // he vaults back over them to the duelist's side
      dv.push([CF.vault, dx, dy, 'cut', 0, true], [CF.vault + 0.22, (dx + D[0]) / 2, Math.min(dy, D[1]) - 2, 'out', 64, true], [CF.land, D[0], D[1], 'in', 0, false]);
      // the hero in among them for the tornado, turning round and round as he whirls
      const [mx, my] = A.mid();
      hv.push([CF.torIn - 0.35, hx, hy, 'cut', 0, false], [CF.torIn, mx - 6, my + 2, 'in', 0, false]);
      // (v0.70.7) turned to the duelist, he throws from right there, in among them; after the catch he leaps back
      // beside the duelist and turns round to watch
      const BX = D[0] + 62, BY = D[1] + 9;
      hv.push([CF.leap, mx - 6, my + 2, 'cut', 0, true], [CF_HB, mx - 6, my + 2, 'cut', 0, true], [CF_HB + 0.2, (mx + BX) / 2, BY - 4, 'out', 46, true], [CF_HB + 0.4, BX, BY, 'in', 0, true]);
      hv.push([CF_HB + 0.6, BX, BY, 'cut', 0, false]);
      // the flurry: a blink to each cut, round the enemy it lands on, behind and before, low and high
      dv.push([CF.fl0 - 0.2, D[0], D[1], 'cut', 0, false]);
      CF.fl.forEach((T, i) => {
        const [fx, fy] = A.foe(i), side = i % 2 ? 1 : -1, x = fx + side * (26 + (i % 3) * 7);
        dv.push([T - cfLead(i), x, fy - 1, 'cut', CF_FLUP[i], side > 0]);
        dx = x; dy = fy - 1;
      });
      // his last pass, through all of them from one side to the other; round to face the hero
      const xs = [0, 1, 2].map(k => A.foe(k)[0]), lo = Math.min(...xs), hi = Math.max(...xs), ex = Math.min(hi + 72, AW - 44);          // (v0.70.6) on the stage, for the split screen
      dv.push([CF.coup - 0.2, lo - 54, my - 1, 'cut', 0, false], [CF.coup + 0.1, ex - 14, my - 1, 'in', 0, false], [CF.coup + 0.36, ex, my - 1, 'out', 0, false], [CF.coup + 0.5, ex, my - 1, 'cut', 0, true]);
      dx = ex; dy = my - 1;
      // the hero runs in and leaps; catches the sword at the top; comes down on the middle of them
      hv.push([CF.run, BX, BY, 'cut', 0, false], [CF.jump, mx - 74, my + 2, 'in', 0, false], [CF.grab, mx - 44, my, 'out', 124, false], [CF.slam - 0.16, mx - 38, my, 'lin', 132, false], [CF.slam, mx - 32, my + 2, 'in', 0, false]);
      // and both back to their places
      hv.push([CF.slam + 1.0, mx - 32, my + 2, 'cut', 0, false], [CF.slam + 1.25, (mx + H[0]) / 2, (my + H[1]) / 2, 'out', 30, false], [CF.slam + 1.5, H[0], H[1], 'in', 0, false]);
      dv.push([CF.slam + 0.95, dx, dy, 'cut', 0, true], [CF.slam + 1.25, (dx + M[0]) / 2, (dy + M[1]) / 2, 'out', 40, true], [CF.slam + 1.55, M[0], M[1], 'in', 0, false]);
      return { actor: hv, partner: dv };
    },
    // his own track
    keys: [
      [0.2, 'salute', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [CF.pose - 0.1, 'salute', 0.14, 'out'], [CF.pose + 0.9, 'ready', 0.3],
      ...[0, 1, 2, 3].flatMap(k => {
        const T = CF.tag[k], P = CF_THRUST[k];
        return [[T - 0.1, P[0], 0.1], [T + 0.04, P[1], 0.125, 'in'], [T + 0.2, P[2], 0.145, 'out'], [T + 0.52, 'ready', 0.23]];
      }),
      [CF.vault, 'hop', 0.13], [CF.vault + 0.18, 'fxRise', 0.18], [CF.land, 'settle', 0.15],
      [CF.bare - 0.44, 'mkFace', 0.25], [CF.bare, 'mkPull', 0.15, 'in'], [CF.bare + 0.24, 'mkSwing', 0.18, 'out'], [CF.bare + 0.7, 'ready', 0.4],
      [CF.toss, 'cfWait', 0.32], [CF.catch, 'cfTake', 0.27, 'out'],
      [CF.catch + 0.14, 'cfYield', 0.14, 'out'], [CF.catch + 0.43, 'cfShow', 0.25],
      [CF.str[0], 'cfOpen', 0.22], [CF.str[1], 'cfFold', 0.23],
      [CF.str[2], 'cfSweep', 0.23, 'in'], [CF.str[3], 'cfFan', 0.22, 'out'],
      // Compress the preparation as the blinks accelerate. The hit remains
      // at T and the trailing gesture finishes before the next arrival.
      ...CF.fl.flatMap((T, i) => {
        const lead = cfLead(i), poses = i === CF.fl.length - 1 ? ['cfFold', 'cfDouble', 'cfOpenLow'] : CF_PHRASE[i % 4];
        const next = i + 1 < CF.fl.length ? CF.fl[i + 1] - cfLead(i + 1) : CF.coup - 0.2;
        const out = Math.min(0.105, (next - T) * 0.8);
        return [[T - lead, poses[0], 0.025], [T, poses[1], lead, 'in'], [T + out, poses[2], out, 'out']];
      }),
      [CF.coup - 0.2, 'cfFold', 0.05], [CF.coup, 'cfSweep', 0.16, 'in'], [CF.coup + 0.19, 'cfSkid', 0.18, 'out'],
      [CF.back - 0.18, 'cfUnder', 0.21], [CF.back, 'cfSend', 0.18, 'in'], [CF.back + 0.14, 'cfHigh', 0.14, 'out'],
      [CF.proc - 0.17, 'cfSeal', 0.29], [CF.proc, 'cfSnap', 0.145, 'in'], [CF.proc + 0.18, 'cfEnd', 0.17, 'out'],
      [CF.slam + 0.86, 'settle', 0.34], [CF.slam + 1.55, 'idle', 0.26],
    ],
    fx: (V, a, t, due) => CrossFx.act(V, a, t, due),
    land: (V, e) => CrossFx.land(V, e),
  },
};
PAIR_MOVES['hero+duelist'] = 'crossfire';

// Crossfire uses the scene paths for translation, including all jumps. Only
// bend the legs here. A second root lift would pull the hand off its catch.
if (typeof GCH !== 'undefined' && typeof ART !== 'undefined' && ART.duelist) (function crossfirePoses() {
  const P = GCH.poses, D = ART.duelist.poses;
  const ash = (name, like, ...marks) => {
    P[name] = gcFlat(ashPose(...marks), { adv: 1, bk: 0, dz: 0 });
    HERO_POSES[name] = Object.assign({}, HERO_POSES[like], { adv: 1, air: 0 });
  };
  // A short check after each tag, then step into the next one.
  ash('cfCheck', 'settle', [2, 10, 3], [13, -8], [17, 5, 69], [-0.35, 0.46], 0.1);
  ash('cfWind', 'cwLow', [-7, 6, 3], [7, -12], [-16, 7, 65], [-2.95, 0.16], 1.12, [16, -10, 71]);
  ash('cfWheel', 'cwCut', [7, 8, 7], [15, -7], [33, 4, 66], [-0.09, 0.04], -0.64, [-7, -8, 76]);
  ash('cfCarry', 'cwCutF', [8, 10, 1], [14, -6, 0, 6], [10, 11, 89], [0.6, 0.58], -1.06, [0, -9, 55]);
  // Turn through the back view without flipping the whole sprite every few frames.
  for (const [name, base, spin] of [['cfThrough', 'cfCarry', 0.8], ['cfPivot', 'cfWheel', Math.PI],
    ['cfSpin', 'cfWheel', 2 * Math.PI], ['cfAround', 'cfCarry', 2 * Math.PI + 0.8],
    ['cfTurn', 'cfWheel', 3 * Math.PI], ['cfFinish', 'cfWheel', 4 * Math.PI]]) {
    P[name] = Object.assign({}, P[base], { spin });
    HERO_POSES[name] = HERO_POSES[base];
  }
  // On the pass he opens the free arm, then the weight of the empty
  // hand carries him low. Keep both hands empty for the run back.
  ash('cfPassLoad', 'gatherA', [-6, 9, -4], [6, -11, 5], [-14, 8, 93], [0, 2.65], 0.85, [13, -7, 68]);
  ash('cfPass', 'cutA', [7, 12, 5], [15, -6, 0, 3], [31, 5, 91], [0, 0.69], -0.62, [-5, -10, 68]);
  ash('cfRelease', 'followA', [10, 7, 10], [15, -5, 0, 3], [30, 4, 63], [0, 0.03], -0.88, [1, -13, 88]);
  ash('cfWatch', 'settle', [2, 12, 2], [11, -9], [11, 6, 56], [0, 0.32], 0.26, [6, -9, 58]);
  ash('cfSprint', 'dash', [3, 8, 10], [9, -12, 6, 4], [-3, 9, 55], [0, 0], 0.62, [20, -8, 84]);
  ash('cfSpring', 'reLow', [-3, 5, 9], [10, -10], [-8, 6, 62], [0, 0.5], 0.55, [1, -13, 50]);
  ash('cfFly', 'reUp', [3, 14, 1], [13, -10, 12, 2], [20, 6, 103], [0, 0.93], -0.5, [-9, -11, 56]);
  ash('cfReach', 'reApex', [1, 12, 4], [11, -11, 12, 7], [23, 5, 94], [0, 1.2], -0.62, [3, -11, 64]);
  ash('cfGrab', 'ulCall2', [1, 13, 1], [11, -10, 12, 4], [28, 5, 100], [0, 1.22], -0.21, [10, -8, 83]);
  ash('cfCrown', 'ulCoil', [-4, 10, -7], [8, -14, 11, 9], [-15, 4, 110], [0, 3.24], 0.54);
  ash('cfFall', 'ulSlam', [7, 10, 9], [15, -6, 0, 4], [33, 3, 82], [0, -0.36], -0.28);
  ash('cfKnee', 'ulSlamF', [9, 4, 12], [15, -6, 0, 2], [29, 3, 69], [-0.08, -0.29], -0.56);
  ash('cfRecover', 'settle', [6, 7, 6], [15, -6], [21, 4, 70], [-0.26, -0.28], -0.28);

  // Simon's stance [front, rear, drop, lean, head, front lift, rear lift].
  // Each arm is [elbow x/y, hand x/y, angle in degrees]. The far arm is
  // responsible for the borrowed sword from the first catch to the return.
  const simon = (name, [ff, fb, drop, lean, tip, ffy = 0, fby = 0],
    [rEx, rEy, rHx, rHy, wa], [lEx, lEy, lHx, lHy, wb]) => {
    D[name] = Object.assign({}, D.ready, { ff, fb, drop, lean, tip, ffy, fby,
      rEx, rEy, rHx, rHy, wa, lEx, lEy, lHx, lHy, wb, wk: 0 });
  };
  simon('cfWait', [6,-7,2,-3,-5], [-6,-17,-3,-12,50], [5,-19,12,-23,-52]);
  simon('cfTake', [10,-7,4,5,3], [-8,-19,-12,-16,188], [9,-25,15,-30,-56]);
  simon('cfYield', [10,-8,7,-4,6], [-6,-21,-13,-17,188], [3,-24,8,-22,-95]);
  simon('cfShow', [6,-5,1,-1,-8], [-7,-18,-10,-14,203], [4,-22,10,-26,-72]);
  simon('cfOpen', [9,-6,3,2,-4], [-5,-23,1,-28,-77], [10,-20,15,-19,19]);
  simon('cfFold', [7,-9,5,-5,8,3], [-8,-24,-2,-28,-24], [-6,-19,-12,-18,-163]);
  simon('cfSweep', [11,-8,6,7,12], [-6,-19,-10,-15,-186], [9,-22,16,-21,-6]);
  simon('cfDouble', [12,-9,7,8,10], [8,-17,16,-17,8], [9,-24,15,-26,-12]);
  simon('cfFan', [8,-6,2,-2,-8,0,4], [8,-23,13,-28,-36], [5,-26,10,-32,-103]);
  simon('cfOpenLow', [10,-8,6,5,8], [9,-18,15,-16,-7], [-6,-23,-11,-24,-167]);
  simon('cfRisePrep', [7,-9,5,-4,4,5], [-6,-24,-12,-20,-185], [2,-22,6,-25,135]);
  simon('cfRiseHit', [11,-7,4,5,0,0,3], [-8,-22,-10,-18,-189], [10,-21,16,-22,4]);
  simon('cfRiseEnd', [8,-6,1,0,-10,0,6], [7,-17,13,-18,-16], [4,-27,8,-33,-69]);
  simon('cfJabPrep', [7,-7,4,-3,-3,5], [-7,-21,1,-23,-9], [-5,-22,-8,-27,-118]);
  simon('cfJab', [12,-9,6,7,9], [7,-22,15,-22,0], [-4,-23,-12,-22,-176]);
  simon('cfJabEnd', [12,-8,7,8,12,0,3], [9,-20,16,-19,5], [-4,-24,-12,-26,-158]);
  simon('cfSkid', [12,-9,7,-4,7], [8,-20,13,-17,5], [-8,-19,-12,-14,-185]);
  simon('cfUnder', [7,-9,6,-5,5], [-6,-22,-13,-18,-186], [2,-17,7,-14,-6]);
  simon('cfSend', [10,-7,3,4,-11,0,4], [-6,-20,-11,-15,-196], [8,-26,13,-33,-83]);
  simon('cfHigh', [8,-6,1,2,-14,0,5], [-5,-21,-10,-18,-195], [5,-28,7,-35,-96]);
  simon('cfSeal', [9,-8,4,-3,-6], [-4,-26,5,-31,-112], [4,-19,8,-15,140]);
  simon('cfSnap', [12,-9,6,6,8], [7,-21,15,-21,3], [-5,-22,-10,-19,166]);
  simon('cfEnd', [12,-9,7,6,11], [5,-18,11,-15,23], [-8,-24,-13,-23,165]);
})();

function cfPartnerBlend(from, to, u, key) {
  const x = key.ease === 'in' ? u * u : key.ease === 'out' ? u * (2 - u) : smooth(u);
  const p = poseMix(from, to, x);
  if (key.ease === 'in') {
    for (const k of ['ff', 'ffy', 'fb', 'fby']) p[k] = lerp(from[k], to[k], smooth(1.55 * u));
    p.drop = lerp(from.drop, to.drop, smooth(1.25 * u));
    p.lean = lerp(from.lean, to.lean, smooth(u));
    for (const k of ['rEx','rEy','lEx','lEy','rHx','rHy','lHx','lHy']) p[k] = lerp(from[k], to[k], u ** 1.4);
  }
  // Keep the rapier on its short arc. The far hand follows its authored
  // direction on the rising cuts and the transition into the return.
  for (const k of ['wa', 'wb']) {
    const delta = to[k] - from[k];
    if (Math.abs(delta) > 180) p[k] = from[k] + turnD(delta) * x;
  }
  return p;
}

// Use the endpoint poses and the same scene transforms as the sprites.
// The local edge starts just beyond the grip, on either rig.
function cfSocket(a, partner, q, pose) {
  const u = partner ? a.partner : a.actor, o = PairScene.posAt(u, a.t0 + q) || { x: u.x, y: u.y, up: 0 };
  const A = ART[artOf(u.kind)], p = A.poses[pose];
  const edge = partner ? A.edgeL(p) : A.edge(p), g = edge[0], end = edge[edge.length - 1];
  const sign = o.flip ? -1 : 1;
  return { x: o.x + sign * g.x, y: o.y - o.up + g.y, ang: Math.atan2(end.y - g.y, sign * (end.x - g.x)) };
}

function cfFlight(a, back) {
  const t0 = back ? CF.back : CF.toss, t1 = back ? CF.grab : CF.catch;
  const start = cfSocket(a, back, t0, back ? 'cfSend' : 'cfPass');
  const end = cfSocket(a, !back, t1, back ? 'cfGrab' : 'cfTake');
  const delta = end.ang - start.ang;
  const turn = Math.atan2(Math.sin(delta), Math.cos(delta)) + (back ? TAU : -TAU);
  Fx.kind('cfSword', { x0: start.x, y0: start.y, x1: end.x, y1: end.y, start: start.ang, turn,
    arc: back ? 21 : 36, t0: a.t0 + t0, life: t1 - t0, seed: back ? 43 : 41 });
}

// ---------------------------------------------------------------- what it looks like
// (v0.70.7) the edge of the hero's sword in the duelist's far hand, on the stage, at fight time t
function cfOffEdge(v, t) {
  if (!v || !v.p || !ART.duelist.edgeL) return null;
  const hs = View.heldSword && View.heldSword(v.u, t, v.p); if (!hs) return null;
  const [a, b] = ART.duelist.edgeL(v.p, hs.ang), s = v.flip ? -1 : 1, y = v.y + (v.lift || 0);
  return { x0: v.x + a.x * s, y0: y + a.y, x1: v.x + b.x * s, y1: y + b.y };
}
const CrossFx = {
  // (v0.70.6) drawn over everything (m.pair.overlay): the split screen's dividing line
  overlay(t, q, S) {
    const g = UI.g, k = cfSplit(q);
    if (k) {
      const D = cfLine(k), n = Math.hypot(D.nx, D.ny), ox = D.nx / n, oy = D.ny / n, sl = cfSlide(k, q);
      // the line slides in from the edge and back out (cfSlide), extended past the screen at both ends
      const ex = (D.x1 - D.x0) * 0.2, ey = (D.y1 - D.y0) * 0.2, X0 = D.x0 - ex + ox * sl, Y0 = D.y0 - ey + oy * sl, X1 = D.x1 + ex + ox * sl, Y1 = D.y1 + ey + oy * sl;
      g.save(); g.lineCap = 'butt';
      const ln = (w, col, dx, dy, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X0 + dx, Y0 + dy); g.lineTo(X1 + dx, Y1 + dy); g.stroke(); };
      ln(7, '#05040a', 0, 0);
      ln(2, k === 1 ? CF_DUEL[3] : '#ffb060', -ox * 2.5, -oy * 2.5);          // the first camera's side: his violet, then the hero's fire
      ln(2, k === 1 ? '#ffb060' : CF_DUEL[3], ox * 2.5, oy * 2.5);
      ln(1, '#ffffff', 0, 0);
      g.restore();
    }
  },
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), dv = V.of(p), S = this.scene();
    // Large foes can otherwise hide a whole hand-off or an entire blink.
    if (S) { hv.ord = { t, y: AH + 2 }; dv.ord = { t, y: AH + 1 }; }
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    if (!a.cfM) a.cfM = new Map();
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: his rapier up in a salute, a violet gleam running up it; the hero's sword up, an ember flare
    if (due('cf-pose', T0 + CF.pose)) {
      const T = T0 + CF.pose, E = pfEdge(V, dv), b = V.bladeAt(hv);
      Sfx.play('rvGlint', T - t); Sfx.play('ignite', T - t + 0.06);
      if (E) { Fx.kind('cfGleam', { v: dv, t0: T, life: 0.45 }); Fx.kind('flare', { place: () => { const E2 = pfEdge(V, dv) || E; return { x: E2.x1, y: E2.y1 }; }, r: 14, ang: 45, life: 0.24, t0: T + 0.12 }); }
      Fx.kind('flare', { place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, r: 16, ang: 90, life: 0.24, t0: T + 0.12 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: CF_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: CF_FIRE });
      Fx.sparks({ place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, dx: 0, dy: -1, n: 14, speed: 110, t0: T + 0.12, tones: CF_FIRE });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#ffffff', a: 0.14 });
      V.shake = { t0: T + 0.04, amp: 1.5 };
    }
    // ---- the heat: fire on his blade from his first cut, growing with each until the throw; the Marks over them
    if (due('cf-heat', T0 + CF.tag[0] + CF.tagGap)) {
      const T = T0 + CF.tag[0] + CF.tagGap;
      a.cfFire = Fx.kind('fsBladeFire', { v: hv, t0: T, life: T0 + CF.toss - T, k0: 0.15, k1: 1, ramp: CF.tor[2] - CF.tag[0] - CF.tagGap, seed: 31 });
      V.lights.push({ follow: hv, r: 60, col: [255, 140, 70], a: 0.3, t0: T, life: T0 + CF.toss - T });
      Fx.kind('cfMarks', { a, t0: T0 + CF.tag[0], life: CF.proc - CF.tag[0], glow: T0 + CF.bare });
    }
    // ---- his blinks behind them: a violet streak from where he was to where he strikes
    for (let k = 0; k < 4; k++) {
      const T = T0 + CF.tag[k] - 0.1, b = a.blows.find(q => q.def.cfMark === k);
      if (!live(b) || !due('cf-bl' + k, T)) continue;
      const f = this.at(p, T - 0.05), to = this.at(p, T + 0.01);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.35, seed: 600 + k });
      Fx.ring({ x: to.x, y: to.y, t0: T, r0: 3, r1: 22, ry: 0.4, life: 0.25, tones: CF_SPARK });
    }
    // Keep the trail local to this swing. Marks already carry the count until the final release.
    a.blows.forEach(b => {
      const d = b.def; if (d.cfCut == null && d.cfTor == null) return;
      const tor = d.cfTor != null, T = b.L - (tor ? 0.16 : 0.12);
      if (!live(b) || !due('cf-sw' + b.i, T)) return;
      const pts = pfSwingPath(V, a, T, b.L, b.L + (tor ? 0.17 : 0.12), 20, tor ? 1.32 : d.cfCut === 2 ? 1.2 : 1.1);
      (a.cfSw = a.cfSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: tor ? 0.33 : 0.24, wide: tor ? 0.85 : 0.62, noFire: !tor, t0: T, life: 0.54, seed: 900 + b.i });
    });
    // ---- the vault back: a ring off the floor as he goes; the mask comes off and every Mark lights up
    if (due('cf-vault', T0 + CF.vault)) {
      const T = T0 + CF.vault, f = this.at(p, T);
      Sfx.play('windA', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 5, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 4, r1: 34, life: 0.35, tones: CF_SPARK });
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 30, x1: (f.x + this.at(p, T0 + CF.land).x) / 2, y1: f.y - 90, t0: T + 0.05, life: 0.4, thin: true, seed: 640 });
    }
    if (due('cf-bare', T0 + CF.bare)) {
      const T = T0 + CF.bare, f = this.at(p, T), fy = f.y - 31;
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.1);
      Fx.kind('cfWink', { v: dv, t0: T + 0.06, life: 0.5, big: false });
      Fx.ring({ x: f.x, y: f.y - 1, t0: T + 0.02, r0: 3, r1: 26, ry: 0.35, life: 0.3, tones: CF_SPARK });
      Fx.ring({ x: f.x, y: f.y, t0: T + 0.04, r0: 8, r1: 90, life: 0.6, tones: CF_SPARK });
      Fx.sparks({ x: f.x + 2, y: fy, dx: 0, dy: -1, n: 18, speed: 110, t0: T + 0.02, tones: CF_SPARK });
      for (const u of es) Fx.ring({ x: u.x, y: u.y - (V.artOf(u).tall || 40) - 8, t0: T + 0.12, r0: 2, r1: 18, ry: 1, life: 0.3, tones: CF_SPARK });
      HeroFx.flashes.push({ t0: T + 0.03, life: 0.05, col: '#eadcff', a: 0.14 });
      V.lights.push({ follow: dv, r: 70, col: [180, 140, 255], a: 0.4, t0: T, life: 0.6 });
    }
    // ---- the fire tornado: up round him in among them (its far face under them, its near face over them); dust
    // whipped round its foot
    if (due('cf-tor', T0 + CF.torIn)) {
      const T = T0 + CF.torIn, o = { x: mid[0] - 6, y: mid[1] + 3, R: 40, hv, lvl: 0, tTop: T0 + CF.tor[2] - 0.2, tEnd: T0 + CF.leap, t0: T, life: CF.leap - CF.torIn + 0.3 };
      if (FX_KINDS.psTor) { a.cfTor = Fx.kind('psTor', o); a.cfTorF = Fx.kind('psTor', Object.assign({}, o, { front: true, floor: false })); }
      Sfx.play('ignite', T - t); Sfx.play('lmWhirl', T - t + 0.1);
      V.lights.push({ x: mid[0], y: mid[1] - 50, r: 140, col: [255, 140, 60], a: 0.4, t0: T, life: CF.leap - CF.torIn });
    }
    for (let k = 0; k < 14; k++) {
      const tk = T0 + CF.torIn + 0.05 + k * 0.11;
      if (tk > T0 + CF.leap) break;
      if (due('cf-td' + k, tk)) { const ang = k * 2.1, s = Math.cos(ang) > 0 ? 1 : -1; Fx.dust({ x: mid[0] + Math.cos(ang) * 32, y: mid[1] + Math.sin(ang) * 5, dir: Math.sin(ang) > 0 ? -s : s, n: 3, t0: tk }); }
    }
    // ---- the leap back, and the throw: the sword end over end, burning, from his hand to the duelist's
    if (due('cf-leap', T0 + CF_HB)) {
      const T = T0 + CF_HB, f = this.at(a.actor, T);
      Sfx.play('windB', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: -1, n: 6, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: CF_FIRE });
    }
    const toss = blow('cfToss');
    if (live(toss) && due('cf-toss', T0 + CF.toss)) {
      const T = T0 + CF.toss;
      Sfx.play('itemToss', T - t); Sfx.play('ignite', T - t + 0.05);
      cfFlight(a, false);
    }
    // ---- the catch: in a salute, the sword up before his face, and it takes light; then the wink
    if (live(toss) && due('cf-catch', T0 + CF.catch)) {
      const T = T0 + CF.catch, d = this.at(p, T), END = T0 + CF.back;
      const grip = cfSocket(a, true, CF.catch, 'cfTake');
      Sfx.play('flCatch', T - t); Sfx.play('ignite', T - t + 0.03);
      a.cfFire2 = Fx.kind('fsBladeFire', { v: dv, edge: tt => cfOffEdge(dv, tt), t0: T, life: END - T, k0: 0.5, k1: 0.55, ramp: 0.1, seed: 33 });          // (v0.70.7) on the sword in his far hand
      Fx.ring({ x: grip.x, y: grip.y, t0: T, r0: 2, r1: 17, ry: 0.5, life: 0.14, tones: CF_FIRE });
      Fx.ring({ x: d.x, y: d.y, t0: T + 0.02, r0: 8, r1: 70, life: 0.5, tones: CF_SPARK });
      Fx.sparks({ x: grip.x, y: grip.y, dx: 0, dy: -1, n: 9, speed: 115, t0: T, tones: CF_FIRE });
      V.shake = { t0: T, amp: 2 };
      V.lights.push({ follow: dv, r: 70, col: [255, 150, 90], a: 0.35, t0: T, life: END - T });
    }
    if (live(toss) && due('cf-wink', T0 + CF.wink)) {
      const T = T0 + CF.wink;
      Sfx.play('rvGlint', T - t);
      Fx.kind('cfWink', { v: dv, t0: T, life: 0.6, big: true });
    }
    // ---- the flurry: each blink a streak from the last cut to the next, fire and violet
    const fl = a.blows.filter(b => b.def.cfFl != null);
    fl.forEach((b, i) => {
      const T = b.L - cfLead(i) - 0.01;
      if (!live(b) || !due('cf-fl' + i, T)) return;
      const f = this.at(p, T - 0.02), to = this.at(p, T + 0.03);
      Sfx.play(i % 3 === 2 ? 'windC' : i % 2 ? 'windA' : 'brBlink', T - t);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20 - f.up, x1: to.x, y1: to.y - 20 - to.up, t0: T, life: 0.3, fire: true, seed: 700 + i });
    });
    const coup = blow('cfCoup');
    if (live(coup) && due('cf-coup', coup.L - 0.12)) {
      const T = coup.L - 0.12, f = this.at(p, T - 0.05), to = this.at(p, T + 0.25);
      Sfx.play('brBlink', T - t); Sfx.play('windC', T - t + 0.05);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.6, fire: true, big: true, seed: 760 });
      for (const u of es) Fx.kind('cfSlash', { x: u.x, y: u.y - (V.artOf(u).hitY || 25), len: 64, ang: -3, t0: T + 0.12, life: 0.52, fire: true, seed: 770 + u.id });
    }
    // ---- together: the hero runs and leaps; the duelist throws the sword up; the catch in the air
    if (due('cf-run', T0 + CF.run)) { const T = T0 + CF.run, f = this.at(a.actor, T); Sfx.play('windA', T - t); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 5, t0: T }); }
    if (due('cf-jump', T0 + CF.jump)) {
      const T = T0 + CF.jump, f = this.at(a.actor, T);
      Sfx.play('windB', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 8, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: CF_FIRE });
    }
    if (due('cf-back', T0 + CF.back)) {
      const T = T0 + CF.back;
      Sfx.play('itemToss', T - t);
      cfFlight(a, true);
    }
    const slam = blow('cfSlam'), proc = blow('cfProc');
    if (due('cf-grab', T0 + CF.grab)) {
      const T = T0 + CF.grab, grip = cfSocket(a, false, CF.grab, 'cfGrab'), END = (slam ? slam.L : T0 + CF.slam) + 0.1;
      Sfx.play('ogCatch', T - t); Sfx.play('ignite', T - t + 0.02);
      a.cfFire3 = Fx.kind('fsBladeFire', { v: hv, t0: T, life: END - T, k0: 1, k1: 1, ramp: 0.1, seed: 35 });
      Fx.kind('flare', { x: grip.x, y: grip.y, r: 16, ang: 45, life: 0.17, t0: T });
      Fx.sparks({ x: grip.x, y: grip.y, dx: 0, dy: -1, n: 20, speed: 150, t0: T, tones: CF_FIRE });
      Fx.kind('fsTrail', { v: hv, t0: T, life: END - T, seed: 14 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff0d0', a: 0.06 });
      V.lights.push({ follow: hv, r: 90, col: [255, 160, 90], a: 0.45, t0: T, life: END - T });
    }
    // ---- the two explosions as one: his fire dome from the strike, and every Mark bursting violet on the enemy it is on
    if (slam && live(slam) && due('cf-slam', slam.L - 0.02)) {
      const T = slam.L - 0.02, k = 0.45 + 0.55 * HeroFx.heat(a), cx = mid[0], fy = mid[1];
      Sfx.play('ultBoom', T - t + 0.02); Sfx.play('ignite', T - t); Sfx.play('csBolt', T - t + 0.04);
      Fx.kind('cfGreatX', { x: cx, y: fy - 36, L: 168, a0: 27, dir: 1, t0: T + 0.01, life: 0.39, seed: 7 });          // (plan 43: his half of the great X; it was Firestorm's fire dome)
      Fx.kind('crack', { x: cx, y: fy + 1, r: 70 * k, n: 10, life: 2.5, t0: T, cols: ['#1c0a4c', '#44209c', '#7a48e4', '#ff7a2a', '#ffd890', '#ffffff'] });
      Fx.ring({ x: cx, y: fy, t0: T + 0.02, r0: 8, r1: 150, life: 0.7, tones: CF_FIRE });
      Fx.ring({ x: cx, y: fy, t0: T + 0.1, r0: 6, r1: 120, life: 0.6, tones: CF_SPARK });
      Fx.ring({ x: cx, y: fy, t0: T + 0.24, r0: 6, r1: 220, life: 0.8, tones: [CF_DUEL[3], CF_DUEL[2], CF_DUEL[1]] });
      Fx.sparks({ x: cx, y: fy - 6, dx: 0, dy: -1, n: 21, speed: 240, t0: T + 0.03, tones: CF_FIRE });
      Fx.sparks({ x: cx, y: fy - 2, dx: 0, dy: -1, n: 12, speed: 220, t0: T + 0.04, tones: ['#c4c6ec', '#8a8cc0', '#4a4a88'] });          // ice thrown up
      Fx.kind('fsSmoke', { x: cx, y: fy, w: 150, t0: T + 0.35, life: 1.6, seed: 10 });
      Fx.kind('embers', { x: cx - 160, y: fy + 6, w: 320, h: 160, n: 40, life: 2.2, t0: T + 0.3 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#ffffff', a: 0.2 * k }, { t0: T + 0.08, life: 0.45, col: '#ff7a3a', a: 0.1 * k }, { t0: T + 0.16, life: 0.5, col: '#7a48e4', a: 0.12 * k });
      V.shake = { t0: T, amp: 3 + 3 * k };
      V.lights.push({ x: cx, y: fy - 40, r: 210, col: [255, 160, 80], a: 0.27 * k, t0: T, life: 0.45 });
    }
    if (proc && live(proc) && due('cf-proc', proc.L - 0.02)) {
      const T = proc.L - 0.02;
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.02);
      Fx.kind('cfGreatX', { x: mid[0], y: mid[1] - 36, L: 168, a0: -27, dir: 1, cold: true, t0: T + 0.05, life: 0.34, seed: 19 });          // the duelist's half, violet, back up across it
      es.forEach((u, i) => {
        const AU = V.artOf(u), cy = u.y - (AU.hitY || 25), n = Math.max(1, a.cfM.get(u) || 1);
        Fx.kind('cfCross', { x: u.x, y: cy, len: 18 + 2 * Math.min(6, n), t0: T + i * 0.024, life: 0.16 });
        Fx.sparks({ x: u.x, y: cy, dx: 0, dy: -1, n: 5 + n, speed: 200, t0: T + i * 0.04, tones: CF_SPARK });
      });
      V.lights.push({ x: mid[0], y: mid[1] - 30, r: 180, col: [180, 130, 255], a: 0.24, t0: T, life: 0.36 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, AU = V.artOf(u), c = { x: u.x - (AU.hitX || 5), y: u.y - (AU.hitY || 25) };
    if (!a.cfM) a.cfM = new Map();
    if (d.pairRune != null) {
      // a key of his: a rune over him in his violet
      const pv = V.of(a.partner), at = { x: pv.x + 2, y: pv.y + (pv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: CF_DUEL, seed: b.i });
      if (hit) Fx.ring({ x: at.x, y: at.y, t0: T, r0: 2, r1: 14, ry: 1, life: 0.25, tones: CF_SPARK });
      if (hit && d.cfStr != null) Fx.kind('cfGleam', { v: pv, t0: T, life: 0.25 });
      return;
    }
    if (d.cfMark != null) {
      // his thrust from behind: violet sparks out the front, and a Mark set on it
      if (!hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) }); return; }
      a.cfM.set(u, (a.cfM.get(u) || 0) + (g === 'clean' ? 2 : 1));
      Fx.sparks({ x: c.x, y: c.y, dx: -1, dy: -0.3, n: 12, speed: 170, t0: T, tones: CF_SPARK });
      Fx.kind('flare', { x: c.x, y: c.y, r: 12, ang: 0, life: 0.18, t0: T });
      Fx.ring({ x: c.x, y: c.y, t0: T, r0: 3, r1: 20, ry: 0.35, life: 0.22, tones: CF_SPARK });
      Sfx.play('csLock', 0.02);
      return;
    }
    if (d.cfCut != null || d.cfTor != null) {
      // his cuts: each its own finish, to go with the swing (the slash itself is traced from his blade: pfSwing)
      if (!hit) { const sw = a.cfSw && a.cfSw[b.i]; if (sw) sw.cold = true; Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 3, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      const k = d.cfCut;
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.4, n: 12, speed: 180, t0: T, tones: CF_FIRE });
      V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 170, 100], a: 0.35, t0: T, life: 0.15 });
      if (k === 0) {          // down on the slant: an X of light, sparks thrown down, the ice cracks under it
        Fx.kind('flare', { x: c.x, y: c.y, r: 22, ang: 45, life: 0.2, t0: T });
        Fx.sparks({ x: c.x, y: c.y, dx: 0.4, dy: 1, n: 14, speed: 160, t0: T, tones: CF_FIRE });
        Fx.kind('crack', { x: u.x, y: u.y + 1, r: 20, n: 5, life: 1.2, t0: T, cols: ['#0c0c22', '#22224e', '#4a4a88', '#c4c6ec', '#ffd890', '#ffffff'] });
      } else if (k === 1) {   // up from under: a column of embers thrown up after it
        Fx.sparks({ x: c.x, y: c.y + 8, dx: 0, dy: -1, n: 26, speed: 230, t0: T, tones: CF_FIRE });
        Fx.kind('flare', { x: c.x, y: c.y - 6, r: 18, ang: 80, life: 0.2, t0: T });
      } else if (k === 2) {   // the heavy one, flat across: a shockwave along the ice, a frame of speed lines
        Fx.ring({ x: u.x, y: u.y, t0: T, r0: 6, r1: 70, ry: 0.25, life: 0.4, tones: CF_FIRE });
        Fx.kind('flare', { x: c.x, y: c.y, r: 28, ang: 0, life: 0.22, t0: T });
        V.shake = { t0: T, amp: 3 };
      } else if (k === 3) {   // the spin: a ring of fire round him as he comes out of it
        const h = this.at(a.actor, T);
        Fx.kind('flameArc', { x: h.x, y: h.y - 20, r: 30, a0: 180, a1: -180, dir: 1, w: 8, h: 26, life: 0.6, sweep: 0.12, t0: T - 0.04, seed: 61 });
        Fx.ring({ x: h.x, y: h.y, t0: T, r0: 8, r1: 54, ry: 0.3, life: 0.4, tones: CF_FIRE });
      } else {                // the tornado's cuts feed it
        Fx.kind('flare', { x: c.x, y: c.y, r: 16, ang: 30 * d.cfTor, life: 0.18, t0: T });
        if (a.cfTor) for (const p of [a.cfTor, a.cfTorF]) if (p) p.lvl = (p.lvl || 0) + 1;
      }
      if (k === 2 || d.cfTor === 2) HeroFx.flashes.push({ t0: T, life: 0.04, col: '#fff0d0', a: 0.14 });
      return;
    }
    if (d.cfFl != null) {
      // a cut of the flurry, left hanging in the air until the end; a Mark more. (v0.70.7) Two blades, each its own
      // shape: the hero's sword (even cuts) a big burning crescent along its swing, over or under; his rapier (odd
      // cuts) three quick thrusts and a thin violet line; the last both at once
      if (!hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 3, speed: 40, t0: T, tones: ASH.slice(2) }); return; }
      a.cfM.set(u, (a.cfM.get(u) || 0) + 1);
      const i = d.cfFl, o = this.at(a.partner, T), dir = o.flip ? -1 : 1, hang = 0.34, last = i === CF.fl.length - 1;
      const cy = c.y + (hash2(i, 2, 811) - 0.5) * 10 - CF_FLUP[i] * 0.15;
      if (i % 2 === 0 || last) {
        // Sample the same wrist and blade the partner is drawing, including his mirrored arrivals.
        const D = ART.duelist, pts = [], lead = cfLead(i);
        if (a.pairK) for (let k = 0; k <= 16; k++) {
          const t = T - lead + (lead + 0.04) * k / 16;
          const [g, e] = D.edgeL(poseAt(a.pairK, D.poses, D.rest, t));
          pts.push({ ox: o.x + dir * e.x, oy: o.y - o.up + e.y,
            ix: o.x + dir * lerp(g.x, e.x, 0.68), iy: o.y - o.up + lerp(g.y, e.y, 0.68) });
        }
        Fx.kind('pfSwing', { pts, sw: lead + 0.04, wide: 0.56, noFire: true, t0: T - lead, life: hang + lead, seed: 830 + i });
        Fx.sparks({ x: c.x, y: cy, dx: dir, dy: -0.3, n: 10, speed: 180, t0: T, tones: CF_FIRE });
      }
      if (i % 2 === 1 || last) {
        Fx.kind('cfThrust', { x: c.x, y: cy, dir, t0: T - 0.05, life: 0.3, seed: 840 + i });
        Fx.kind('cfSlash', { x: c.x + (hash2(i, 1, 811) - 0.5) * 8, y: cy, len: 38 + (i % 3) * 8, ang: CF_FLANG[i], t0: T, life: hang, fire: false, seed: 820 + i });
        Fx.sparks({ x: c.x, y: cy, dx: -dir, dy: -0.3, n: 8, speed: 170, t0: T, tones: CF_SPARK });
      }
      V.lights.push({ x: c.x, y: c.y, r: 36, col: [220, 160, 255], a: 0.26, t0: T, life: 0.12 });
      V.shake = { t0: T, amp: 1 + (i > 7 ? 1 : 0) };
      return;
    }
    if (d.cfCoup && hit) {
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 14, speed: 220, t0: T, tones: CF_SPARK });
      HeroFx.flashes.push({ t0: T, life: 0.04, col: '#eadcff', a: 0.12 });
      V.shake = { t0: T, amp: 2.5 };
    }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a gleam running up his blade, guard to point: a short bright band travelling along the edge
  cfGleam(q, e, u) {
    const E = pfEdge(View, e.v); if (!E) return;
    const s0 = u * 1.3 - 0.3;
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, d = Math.abs(s - s0);
      if (d > 0.15) continue;
      q.fillStyle = d < 0.05 ? CF_DUEL[4] : CF_DUEL[3];
      q.fillRect(Math.round(lerp(E.x0, E.x1, s)), Math.round(lerp(E.y0, E.y1, s)), d < 0.05 ? 2 : 1, d < 0.05 ? 2 : 1);
    }
  },
  // the Marks: violet diamonds over each enemy, one per Mark (up to eight), flickering in as they are set; from the
  // unmasking on they burn bright and arcs jump between them
  cfMarks(q, e, u, dt, t) {
    const a = e.a; if (!a || !a.cfM) return;
    const lit = t >= e.glow, f = Math.floor(t * 15);
    for (const [v, n0] of a.cfM) {
      if (v.down || (typeof PairScene !== 'undefined' && PairScene.hides(v))) continue;
      const vv = View.of(v); if (!vv) continue;
      const n = Math.min(8, n0), A = View.artOf(v), y = Math.round(vv.y + (vv.lift || 0) - (A.tall || 40) - 10), x0 = Math.round(vv.x - (n - 1) * 3.5);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 7, bob = lit ? Math.round(Math.sin(t * 8 + i) * 1) : 0, hot = lit && (f + i) % 4 === 0;
        q.fillStyle = CF_DUEL[1]; q.fillRect(x - 2, y + bob, 5, 1); q.fillRect(x, y - 2 + bob, 1, 5);
        q.fillStyle = hot ? CF_DUEL[4] : lit ? CF_DUEL[3] : CF_DUEL[2]; q.fillRect(x - 1, y + bob, 3, 1); q.fillRect(x, y - 1 + bob, 1, 3);
        if (lit) { q.fillStyle = CF_DUEL[4]; q.fillRect(x, y + bob, 1, 1); }
      }
      if (lit && n > 1 && f % 3 === 0 && typeof mfxBolt === 'function') mfxBolt(q, x0, y, x0 + (n - 1) * 7, y, CF_DUEL, f + v.id, 1);
    }
  },
  // his blink: a violet streak along the way he went, white at the head, thinning from the tail; fire: the burning
  // sword's streak, ember along its middle; big: his last pass
  cfStreak(q, e, u, dt) {
    const grow = clamp(dt / 0.05, 0, 1), tail = clamp((dt - 0.06) / (e.life - 0.06), 0, 1);
    const n = Math.max(2, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0))), th = (e.big ? 5 : e.thin ? 1 : 3) * (1 - tail);
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      if (s > grow || s < tail) continue;
      const x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s), head = Math.max(0, 1 - (grow - s) * 2), h = Math.max(0, Math.round(th * (0.4 + 0.6 * head)));
      for (let j = -h; j <= h; j++) {
        const c = Math.abs(j) / (h + 0.01);
        q.fillStyle = c < 0.3 ? (e.fire ? CF_FIRE[0] : CF_DUEL[4]) : c < 0.65 ? (e.fire && j > 0 ? CF_FIRE[1] : CF_DUEL[3]) : CF_DUEL[2];
        q.fillRect(Math.round(x), Math.round(y + j), 1, 1);
      }
    }
    // little diamonds shed along it
    for (let i = 0; i < (e.big ? 8 : 4); i++) {
      const s = hash2(i, 1, e.seed); if (s > grow || s < tail) continue;
      const x = Math.round(lerp(e.x0, e.x1, s)), y = Math.round(lerp(e.y0, e.y1, s) + (hash2(i, 2, e.seed) - 0.5) * 14 + dt * 20);
      q.fillStyle = CF_DUEL[3]; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3);
    }
  },
  // the hero's sword in flight: end over end along an arc, one body of fire round it, embers falling off the way
  cfSword(q, e, u, dt, t) {
    const k = clamp(u, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - e.arc * 4 * k * (1 - k), an = e.start + e.turn * k;
    const cx = Math.cos(an), cy = Math.sin(an), seg = (s0, s1, w, col) => { for (let s = s0; s <= s1; s += 0.5) for (let j = -w; j <= w; j++) { q.fillStyle = col; q.fillRect(Math.round(x + cx * s - cy * j * 0.5), Math.round(y + cy * s + cx * j * 0.5), 1, 1); } };
    skBlaze(q, Math.round(x - 30), Math.round(y - 50), 60, 70, (px, py) => {
      const s = clamp((px - x) * cx + (py - y) * cy, -6, 18), d = Math.hypot(px - (x + cx * s), py - (y + cy * s));
      return d < 5 ? 1.2 * (1 - d / 5) * (s > 0 ? 1 : 0.4) : 0;
    }, { len: 26, seed: e.seed, t, wind: 0, wisp: 0.8 });
    seg(-7, -2, 0.5, '#3a2418');          // the grip
    seg(-2, -1.5, 3, '#c08a3a');          // the guard
    seg(-1, 18, 1, '#a8a4b8');            // the blade
    seg(0, 17, 0, '#ffffff');
    for (let i = 0; i < 10; i++) { const ph = (dt * 3 + hash2(i, 1, e.seed)) % 1, bk = clamp(k - ph * 0.3, 0, 1); q.fillStyle = ph < 0.3 ? CF_FIRE[0] : CF_FIRE[2]; q.fillRect(Math.round(lerp(e.x0, e.x1, bk) + (hash2(i, 2, e.seed) - 0.5) * 8), Math.round(lerp(e.y0, e.y1, bk) - e.arc * 4 * bk * (1 - bk) + ph * 18), 1, 1); }
  },
  // (v0.70.7) his rapier's thrusts: three quick lines shooting through the enemy from his side, high, middle and low,
  // one after another, white at the point, violet behind, gone as fast
  cfThrust(q, e, u, dt) {
    for (let k = 0; k < 3; k++) {
      const d = dt - k * 0.05; if (d < 0 || d > 0.16) continue;
      const out = clamp(d / 0.04, 0, 1), back = clamp((d - 0.07) / 0.09, 0, 1), y = e.y + [-7, 0, 6][k], tilt = [-0.12, 0.04, 0.16][k];
      const x0 = e.x - e.dir * 34, L = 50 * out, L0 = 50 * back;
      for (let s = L0; s <= L; s++) {
        const x = Math.round(x0 + e.dir * s), yy = Math.round(y + tilt * (s - 34));
        q.fillStyle = s > L - 4 ? '#ffffff' : s > L - 14 ? CF_DUEL[3] : CF_DUEL[2]; q.fillRect(x, yy, 1, 1);
        if (s > L - 3) { q.fillStyle = CF_DUEL[4]; q.fillRect(x, yy - 1, 1, 1); q.fillRect(x, yy + 1, 1, 1); }
      }
      if (out >= 1 && back <= 0) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x0 + e.dir * 50) - 1, Math.round(y + tilt * 16) - 1, 3, 3); }
    }
  },
  // (the hero's sword over his rapier, v0.69: retired in v0.70.7 for the sword in his far hand)
  cfHeld(q, e) {
    const E = pfEdge(View, e.v); if (!E) return;
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.round(L);
    for (let i = 0; i <= n; i++) {
      const s = i / n, x = E.x0 + dx * s, y = E.y0 + dy * s, w = s > 0.9 ? 0 : 1;
      for (let j = -w; j <= w; j++) { q.fillStyle = j === 0 ? '#ffffff' : j > 0 ? '#a8a4b8' : '#d4d0e0'; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1); }
    }
    for (let j = -3; j <= 3; j++) { q.fillStyle = '#c08a3a'; q.fillRect(Math.round(E.x0 + nx * j), Math.round(E.y0 + ny * j), 1, 1); }
  },
  // the wink: a four-point star at his eye, opening and turning, white at the heart, his violet at the points; big:
  // two little ones pop after it
  cfWink(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    const A = v.art, s = v.flip ? -1 : 1, ex = v.x + ((A.face && A.face.x) || 1) * s + 2 * s, ey = v.y + (v.lift || 0) + ((A.face && A.face.y) || -31) - 1;
    const star = (x, y, L) => {
      if (L < 1) return;
      for (let i = -L; i <= L; i++) { const c = Math.abs(i) < L * 0.35 ? CF_DUEL[4] : CF_DUEL[3]; q.fillStyle = c; q.fillRect(Math.round(x + i), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y + i * 1.2), 1, 1); }
      if (L > 3) { q.fillStyle = CF_DUEL[2]; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) q.fillRect(Math.round(x + a * 2), Math.round(y + b * 2), 1, 1); }
      q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    };
    const k = Math.sin(clamp(u, 0, 1) * Math.PI), L = Math.round((e.big ? 9 : 6) * k);
    star(ex + 6 * s, ey - 4, L);
    if (e.big) { star(ex + 16 * s, ey - 12, Math.round(4 * Math.sin(clamp((u - 0.25) / 0.6, 0, 1) * Math.PI))); star(ex + 1 * s, ey - 16, Math.round(3 * Math.sin(clamp((u - 0.4) / 0.6, 0, 1) * Math.PI))); }
  },
  // a cut left hanging in the air: a white line drawn across in a blink, then it holds, a thin violet edge round a
  // white core (fire: burning along its length), shimmering briefly before the next cut
  cfSlash(q, e, u, dt, t) {
    const a = e.ang * D2R, cx = Math.cos(a), cy = Math.sin(a), L = e.len, grow = clamp(dt / 0.05, 0, 1), end = u > 0.96;
    if (e.fire && dt > 0.06 && !end) {
      const k = 0.55;
      skBlaze(q, Math.round(e.x - L / 2 - 8), Math.round(e.y - Math.abs(cy) * L / 2 - 26), L + 16, Math.round(Math.abs(cy) * L + 34), (x, y) => {
        const s = clamp((x - e.x) * cx + (y - e.y) * cy, -L / 2, L / 2), d = Math.hypot(x - (e.x + cx * s), y - (e.y + cy * s));
        return d < 2 ? k * (1 - d / 2) * (1 - Math.abs(s) / (L / 2) * 0.7) : 0;
      }, { len: 10, seed: e.seed, t, wisp: 0.9 });
    }
    const f = Math.floor(dt * 20);
    for (let i = -L / 2; i <= -L / 2 + L * grow; i++) {
      const s = Math.abs(i) / (L / 2), x = Math.round(e.x + cx * i), y = Math.round(e.y + cy * i);
      if (s > 0.85 && (f + i) % 2) continue;
      q.fillStyle = end ? '#ffffff' : CF_DUEL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1);
      q.fillStyle = dt < 0.1 || end || (f + Math.round(i / 6)) % 5 === 0 ? '#ffffff' : CF_DUEL[3]; q.fillRect(x, y, 1, 1);
    }
  },
  // CROSSFIRE (plan 43): one half of the great X that the two of them cut through the whole group: his comes down in
  // fire, the duelist's goes back up in violet, and they cross on the enemies. Each half is one long cut: drawn fast
  // from end to end, thick in the middle and pointed at both ends, white along its edge at first; then it opens and
  // burns, the flames standing up off it, and separates from the center to reveal the landing.
  cfGreatX(q, e, u, dt, t) {
    if (e.cold && !PF_VIOLET) return;
    const an = e.a0 * D2R, cx = Math.cos(an), cy = Math.sin(an), L = e.L, go = easeOut(clamp(dt / 0.075, 0, 1)), out = smooth((dt - 0.085) / (e.life - 0.085));
    const open = 0.35 + 0.65 * easeOut(clamp((dt - 0.06) / 0.2, 0, 1)), reach = 1 - 0.15 * out, W = Math.round(cx * L * 2 + 40), HB = Math.round(Math.abs(cy) * L * 2 + 30), up = 56;
    const x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - HB / 2 - up);
    skBlaze(q, x0, y0, W, HB + up, (x, y) => {
      const dx = x - e.x, dy = y - e.y, s = (dx * cx + dy * cy) / L;
      if (Math.abs(s) < out * 0.98 || Math.abs(s) > reach || (s + 1) / 2 > go) return 0;
      const n = -dx * cy + dy * cx, r = s / reach, th = 9 * open * (1 - r * r) * (1 - 0.45 * out) + 1, d = Math.abs(n + 5 * (1 - r * r)) / th;
      return d < 1 ? (e.cold ? 0.8 : 1) * (1 - 0.55 * d * d) * (1 - 0.72 * out) * (0.86 + 0.24 * hash2(Math.floor((s + 2) * 16 - dt * 9), 2, e.seed)) : 0;
    }, { len: 6 + 15 * clamp((dt - 0.06) / 0.1, 0, 1) * (1 - 0.5 * out), seed: e.seed, t, wind: 0, wisp: 0.75, pal: e.cold ? PF_VIOLET : undefined });
    // the edge itself, white while it is new
    const wk = 1 - clamp((dt - 0.045) / 0.09, 0, 1);
    if (wk > 0) for (let i = -L; i <= L; i++) {
      const s = i / L; if ((s + 1) / 2 > go || Math.abs(s) > 0.55 + 0.45 * wk) continue;
      const h = Math.max(1, Math.round(4 * (1 - s * s) * wk)), X = Math.round(e.x + cx * i), Y = Math.round(e.y + cy * i);
      q.fillStyle = e.cold ? CF_DUEL[3] : EMB[4]; q.fillRect(X, Y - h, 1, h * 2 + 1); q.fillStyle = '#ffffff'; q.fillRect(X, Y - (h >> 1), 1, (h >> 1) * 2 + 1);
    }
  },
  // a Mark going off: a ragged ring of violet flame torn outward from the enemy's middle, hollowing as it goes, its
  // tongues licking up (one body of flame: skBlaze, never a ball)
  cfBurst(q, e, u, dt, t) {
    if (!PF_VIOLET) return;
    const R = e.R * easeOut(clamp(dt / 0.2, 0, 1)), k = u < 0.2 ? 1 : 1 - (u - 0.2) / 0.8, hollow = clamp(dt / 0.35, 0.25, 0.75);
    if (k <= 0 || R < 2) return;
    skBlaze(q, Math.round(e.x - R - 12), Math.round(e.y - R - 44), Math.round(R * 2 + 24), Math.round(R * 2 + 56), (x, y) => {
      const an = Math.atan2(y - e.y, x - e.x), rag = 0.75 + 0.35 * hash2(Math.floor(an * 5 + 20), Math.floor(dt * 10), e.seed);
      const d = Math.hypot(x - e.x, (y - e.y) * 1.25) / (R * rag);
      return d < 1 && d > hollow ? k * 0.95 * (1 - Math.abs(d - (1 + hollow) / 2) / ((1 - hollow) / 2 + 0.01)) : 0;
    }, { len: 18 + 22 * k, seed: e.seed, t, wind: 0, wisp: 0.9, pal: PF_VIOLET });
  },
  // his X on each of them as the Marks go: two white cuts crossing, violet round them, opening out and gone
  cfCross(q, e, u) {
    const L = e.len * easeOut(clamp(u / 0.2, 0, 1)), k = 1 - u;
    for (const an of [-40, 40]) {
      const a = an * D2R, cx = Math.cos(a), cy = Math.sin(a);
      for (let i = -L / 2; i <= L / 2; i++) {
        const x = Math.round(e.x + cx * i), y = Math.round(e.y + cy * i);
        q.fillStyle = CF_DUEL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1);
        q.fillStyle = k > 0.5 ? '#ffffff' : CF_DUEL[3]; q.fillRect(x, y, 1, 1);
      }
    }
  },
});

// ---------------------------------------------------------------- (plan 62) Crossfire before its rework
// With ?kit=61 (ANIM62 off) the pair move is the one plan 61 left: the whole file as it was, in a scope of its own, so
// its names don't meet the rework's. It replaces MOVES.crossfire and its effects; js/paircharge.js then retimes it as before.
if (typeof ANIM62 !== 'undefined' && !ANIM62) (function crossfire61() {
'use strict';
// CROSSFIRE (v0.69.0), the hero and the duelist: their pair move, learned in their third bond talk (js/bonds.js:
// "Can I hold your sword?" ... "Mind if I borrow it?" "Bring it back."). It plays as a scene on the Glass Lake
// (js/pairfields.js), through js/pairscene.js, with effects of its own here (m.pair.fx, m.pair.land).
//
// From the user's notebook page: "3rd member disappears same as others. It's a tag team, the duelist starts masked
// and builds marks while the hero attacks and builds heat. The duelist jumps back to unmask and starts to proc the
// marks but the hero finishes a fire tornado and jumps back to the duelist. The hero passes the duelist his sword
// (that is fully on fire from heat) and the duelist catches it with a sparkle wink and goes ham on the enemy
// (cutscene zooming in) with a special omnislash type move and before he finishes and procs the ability, the hero
// comes jumping back in, the duelist passes him the sword mid jump and the fire jump slash explosion and mark proc
// damage explosion coincide."
//
//   the pose       masked, the duelist salutes; the hero raises his sword. CROSS in the duelist's hand, FIRE in his.
//   tag team       four rounds: the duelist's key (A S D F) blinks him behind an enemy for a thrust that leaves a Mark;
//                  the hero's press runs him in from the front for a cut. His blade heats with every one.
//   the mask       the duelist vaults back over them and takes the mask off; every Mark lights up. Meanwhile the hero
//                  spins up a fire tornado in among them: three presses.
//   the pass       the hero leaps back beside him and throws him the sword, burning end over end. He catches it in a
//                  salute, close up: a wink, a sparkle.
//   the flurry     his key string (Q W E R), then he blinks round them twelve times with the burning sword, quicker and
//                  quicker, each cut left hanging in the air; one last pass through all of them.
//   together       the hero runs in and leaps; the duelist throws the sword back up to him; he catches it in the air
//                  and comes down. His fire and every Mark go off at the same moment.

const CF = {
  pose: 4.1, tag: [5.3, 6.2, 7.1, 8.0], tagGap: 0.45, vault: 9.1, land: 9.55, bare: 10.3,
  torIn: 10.6, tor: [10.8, 11.35, 11.9], leap: 12.25, toss: 12.88, catch: 13.28, wink: 13.55,
  str: [14.05, 14.3, 14.55, 14.8], fl0: 14.95, coup: 17.25, run: 17.55, jump: 17.95, back: 18.05, grab: 18.4,
  slam: 18.72, proc: 18.76, finish: 20.4,
};
// the twelve cuts of the flurry: each gap shorter than the one before (0.24 s down to 0.12 s)
CF.fl = (function () { const T = [CF.fl0]; for (let i = 1; i < 12; i++) T.push(+(T[i - 1] + 0.24 - 0.12 * (i - 1) / 10).toFixed(3)); return T; })();
// (v0.70.6) camera trick: the two split screens (zooms: the throw across, the throw up). (v0.70.7: the shots from under the ice taken out)
// (v0.70.7) he throws the sword from where the tornado left him, in among them, and leaps back beside the duelist
// after the catch, at CF_HB
const CF_HB = CF.str[0] - 0.1;
// (v0.70.7) the hero's sword in the duelist's far hand, from the catch to the throw back up (m.pair.heldSword): its
// angle (degrees, 0 ahead, 90 down), null for the pose's own. Up in a salute at the catch, spun twice through his key
// string, trailing behind him ready; in the flurry the even cuts are its: a big swing over (down) or under (rising),
// the odd ones the rapier's, the sword drawn back between; level ahead for his last pass; up for the throw back
const CF_SW = [[-140, 50], null, [130, -50], null];          // the sword's cuts: from, to
function cfSwordAng(q) {
  if (q < CF.catch || q >= CF.back) return null;
  if (q < CF.str[0] - 0.12) return -70;
  if (q < CF.str[3] + 0.1) return -70 + 720 * smooth((q - CF.str[0] + 0.12) / (CF.str[3] - CF.str[0] + 0.22));
  if (q < CF.fl0 - 0.07) return lerp(-70, 200, smooth((q - CF.str[3] - 0.1) / 0.1));
  if (q < CF.coup - 0.2) {
    let j = 0; for (let i = 0; i < CF.fl.length; i++) if (CF.fl[i] - 0.07 <= q) j = i;
    const T = CF.fl[j], W = CF_SW[j % 4];
    if (W) return lerp(W[0], W[1], easeOut((q - T + 0.07) / 0.11));
    const P = CF_SW[(j + 3) % 4];          // a rapier cut: the sword drawn back from where its last swing ended
    return lerp(P ? P[1] : 200, 200, smooth((q - T + 0.07) / 0.1));
  }
  if (q < CF.back - 0.2) return 8;
  return -100;
}
// (v0.70.7) smoother: one zoom on both sides (each fighter in the middle of his half, so neither shows twice), the
// second camera still (set where its fighter stands, not following his sprite), and the line sliding in and out with
// the second picture riding on it instead of popping
const CF_SPZ = 3.4, CF_SPZ2 = 2.4;
const CF_SPW = [null, { q0: CF.toss - 0.16, q1: CF.catch - 0.02, lock: CF.toss }, { q0: CF.back - 0.14, q1: CF.grab + 0.1, lock: CF.back }];
const cfSplit = q => q >= CF_SPW[1].q0 && q < CF_SPW[1].q1 ? 1 : q >= CF_SPW[2].q0 && q < CF_SPW[2].q1 ? 2 : 0;
// how far open (0 .. 1) and how far the line has still to slide (interface pixels along its normal)
const cfOpen = (k, q) => { const W = CF_SPW[k]; return smooth((q - W.q0) / 0.14) * (1 - smooth((q - (W.q1 - 0.12)) / 0.12)); };
const cfSlide = (k, q) => (1 - cfOpen(k, q)) * (k === 1 ? AW / 2 + 70 : AH / 2 + 40);
// the dividing line, in the interface's pixels: a point on it and its normal (the second camera is on the normal's side)
const cfLine = k => k === 1 ? { x0: AW / 2 + 40, y0: 0, x1: AW / 2 - 40, y1: AH, nx: AH, ny: 80 } : { x0: 0, y0: AH * 0.58, x1: AW, y1: AH * 0.42, nx: AH * 0.16, ny: AW };
const CF_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];          // his violet, darkest to white
const CF_SPARK = [CF_DUEL[4], CF_DUEL[3], CF_DUEL[2]];
const CF_FIRE = typeof EMB !== 'undefined' ? [EMB[5], EMB[4], EMB[3]] : ['#fff4c0', '#ffc860', '#ff7a2a'];
// his thrusts in the tag team, a different one each round; the hero's cuts, likewise
const CF_THRUST = [['thG', 'th', 'thF'], ['thLoG', 'thLo', 'thLoF'], ['thHiG', 'thHi', 'thHiF'], ['fxG', 'fxT', 'fxT']];
const CF_CUT = [
  [[-0.3, 'dash', 0.08], [-0.1, 'gatherA', 0.06], [0, 'cutA', 0.04, 'in'], [0.14, 'followA', 0.12, 'out'], [0.38, 'ready', 0.15]],
  [[-0.3, 'dash', 0.08], [-0.1, 'gatherB', 0.06], [0, 'cutB', 0.04, 'in'], [0.14, 'followB', 0.12, 'out'], [0.38, 'ready', 0.15]],
  [[-0.3, 'dash', 0.08], [-0.14, 'gatherC', 0.05], [-0.06, 'coilC', 0.04], [0, 'cutC', 0.04, 'in'], [0.14, 'followC', 0.12, 'out'], [0.38, 'ready', 0.15]],
  [[-0.3, 'dash', 0.08], [-0.1, 'qsG', 0.06], [0, 'qsCut', 0.04, 'in'], [0.16, 'qsF', 0.12, 'out'], [0.5, 'settle', 0.2]],
];
// the flurry's poses and where each cut comes from: which side of the enemy (1: behind it), how high off the floor
const CF_FLP = ['fxT', 'fxHi', 'fxLo', 'fxUp', 'fxDv', 'fxTb', 'fxHiB', 'fxLoB', 'fxT', 'fxRise', 'fxHi', 'fxDv'];
const CF_FLUP = [0, 34, 0, 52, 14, 0, 40, 0, 26, 60, 8, 0];
const CF_FLANG = [-24, 30, -60, 12, 70, -38, 20, -8, 48, -70, 4, 36];

const cfTag = k => [
  // his key: a blink behind the enemy, a thrust that leaves a Mark (on his stats)
  { at: CF.tag[k], input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'brBlink', ult: 'charge', pairRune: k, keys: [] },
  { at: CF.tag[k] + 0.04, input: 'auto', partner: true, from: k * 3, hop: k, wt: 3, str: 0.5, cfMark: k, keys: [] },
  // the hero's press: in from the front, a cut
  { at: CF.tag[k] + CF.tagGap, input: 'press', hop: k, wt: 5, str: 0.7, mag: 0.2, wind: -0.14, sfx: 'windA', cfCut: k, keys: CF_CUT[k] },
];

MOVES.crossfire = {
  name: 'Crossfire', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true,
  hint: "With Simon. His keys, then your cuts, in turns; the tornado; his key string; then your strike from the air.",
  note: "Needs both ultimate rings full, and empties them. Once a fight. Takes Simon's turn too. Both must be in the front three.",
  // the keys: in turns, his over him and the hero's over the hero; the tornado; his string; the strike from the air
  qte: { groups: [[0], [1], [2], [3], [4], [5], [6], [7], [8, 9, 10], [11, 12, 13, 14], [15]] },
  lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [CF.pose, 'ulCall', 0.16, 'out'], [CF.pose + 0.9, 'ready', 0.3]],
  blows: [
    ...cfTag(0), ...cfTag(1), ...cfTag(2), ...cfTag(3),
    // the fire tornado, in among them: two cuts and a whirl that takes all of them
    { at: CF.tor[0], input: 'press', hop: 0, wt: 4, str: 0.5, mag: 0.2, wind: -0.14, sfx: 'windB', cfTor: 0,
      keys: [[CF.torIn - CF.tor[0] - 0.35, 'dash', 0.1], [-0.2, 'cwLow', 0.12], [0, 'cwCut', 0.05, 'in'], [0.2, 'cwCutF', 0.1, 'out'], [0.36, 'cwLow', 0.12]] },
    { at: CF.tor[1], input: 'press', hop: 1, wt: 4, str: 0.5, mag: 0.2, wind: -0.14, sfx: 'windB', cfTor: 1,
      keys: [[-0.16, 'cwLow', 0.1], [0, 'cwCut', 0.05, 'in'], [0.2, 'cwCutF', 0.1, 'out'], [0.36, 'cwLow', 0.12]] },
    { at: CF.tor[2], input: 'press', hop: 0, all: true, wt: 8, str: 0.8, mag: 0.3, wind: -0.2, sfx: 'windC', cfTor: 2,
      keys: [[-0.16, 'cwLow', 0.1], [0, 'cwCut', 0.05, 'in'], [0.22, 'cwCutF', 0.12, 'out'], [CF.leap - CF.tor[2], 'settle', 0.1]] },
    // the throw: the burning sword, end over end, to him (no key: it goes with the whirl)
    { at: CF.toss, input: 'auto', from: 14, beat: true, wt: 0, cfToss: true,
      keys: [[-0.22, 'gatherA', 0.12], [0, 'cutA', 0.05, 'in'], [0.16, 'followA', 0.12, 'out'], [0.6, 'ready', 0.3],
        [CF_HB - CF.toss, 'hop', 0.08], [CF_HB - CF.toss + 0.4, 'settle', 0.06], [CF_HB - CF.toss + 0.7, 'ready', 0.25]] },          // (his cut, turned to the duelist, letting go; then (v0.70.7) the leap back)
    // his key string, the burning sword in his hand
    ...CF.str.map((at, i) => ({ at, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'rune', ult: 'charge', pairRune: 4 + i, cfStr: i, keys: [] })),
    // the flurry: twelve blinks round them, on his stats, each as good as the key of the string it follows
    ...CF.fl.map((at, i) => ({ at, input: 'auto', partner: true, from: 16 + (i % 4), hop: i, wt: 2, str: 0.22, el: 'fire', cfFl: i, keys: [] })),
    // his last pass, through all of them
    { at: CF.coup, input: 'auto', partner: true, from: 19, hop: 0, all: true, wt: 4, str: 0.4, el: 'fire', cfCoup: true, keys: [] },
    // the hero's strike from the air, the sword back in his hands, on all of them
    { at: CF.slam, input: 'press', hop: 0, all: true, wt: 18, str: 2.8, mag: 0.6, wind: -0.9, sfx: 'charge', ult: 'fall', burst: true, cfSlam: true, push: { clean: 0.3, good: 0.15 },
      keys: [[CF.run - CF.slam, 'dash', 0.1], [CF.jump - CF.slam - 0.06, 'ulLow', 0.08], [CF.jump - CF.slam, 'ulUp', 0.1, 'out'], [CF.grab - CF.slam - 0.15, 'ulHang', 0.12],
        [CF.grab - CF.slam, 'ulCall2', 0.05, 'in'], [-0.2, 'ulCoil', 0.1], [0, 'ulSlam', 0.05, 'in'], [0.2, 'ulSlamF', 0.12, 'out']] },
    // and every Mark on them goes off with it
    { at: CF.proc, input: 'auto', partner: true, from: 33, hop: 0, all: true, wt: 14, str: 2.6, cfProc: true, keys: [] },
  ],
  tail: [[0.75, 'settle', 0.2], [1.05, 'hop', 0.12], [1.35, 'home', 0.25]], end: 0.9,
  pair: { who: 'duelist', area: 'glasslake', portAt: 1.05, bannerOut: 1.0, finish: CF.finish, bareAt: CF.bare,
    place: { actor: [250, 292], partner: [190, 280] },
    lines: [[2.5, 'duelist', 'Mind if I borrow it?', 1.0], [3.4, 'hero', 'Bring it back.', 0.6]],
    title: [CF.pose + 0.05, [['CROSS', 'duelist'], ['FIRE', 'hero']], 1.0],
    // (v0.69.1) slow motion on the beats to be seen: the throw, the catch, the sword going back up, the strike
    slow: [[CF.toss - 0.05, 0.42, 0.35], [CF.catch - 0.02, 0.1, 0.12], [CF.back - 0.04, 0.42, 0.35], [CF.slam - 0.03, 0.45, 0.14]],
    // (v0.70.6) a camera trick (js/lens.js): each sword throw on a slanted split screen (the hero throwing on one side,
    // the duelist catching on the other; then the hero in the air above and the duelist throwing up from below)
    lens(q, S, V, c, t) {
      const L = {}, k = cfSplit(q);
      if (k) {
        const D = cfLine(k), z = k === 1 ? CF_SPZ : CF_SPZ2, n = Math.hypot(D.nx, D.ny), sl = cfSlide(k, q), lockT = S.t0 + CF_SPW[k].lock;
        const b = k === 1 ? PairScene.point(V, 'actorUp', z, lockT) : PairScene.point(V, 'partner', z, lockT);
        if (k === 1) b.x -= 6 + AW / 4 / z; else b.y -= 14;
        b.x = clamp(b.x, AW / 2 / z - 8, AW + 8 - AW / 2 / z); b.y = Math.min(b.y, AH + 8 - AH / 2 / z);          // the second camera stays on the stage
        b.x -= sl * D.nx / n / z; b.y -= sl * D.ny / n / z;          // its picture rides in on the line
        L.split = { x: b.x, y: b.y, z, nx: D.nx, ny: D.ny, off: D.nx * (D.x0 + D.x1) / 2 + D.ny * (D.y0 + D.y1) / 2 + sl * n };
      }
      return L;
    },
    overlay: (t, q, S) => CrossFx.overlay(t, q, S),
    // (v0.69.1) cut-ins: the duelist's wink as he catches the sword; the hero (v0.70.7) once he has his sword back
    cutins: [[CF.wink - 0.12, 'duelist', 0.8, { y: 46, side: -1, spark: [0.6, 0.42] }], [CF.grab + 0.02, 'hero', 0.36, { y: 46, side: 1 }]],
    // his sword is out of his hands from the throw until he catches it again in the air
    bladeOff: [[CF.toss, CF.grab]],
    // (v0.70.7) and in the duelist's far hand, beside his own rapier, from the catch to the throw back
    heldSword: q => (q >= CF.catch && q < CF.back ? { ang: cfSwordAng(q) } : null),
    shots: [
      [1.6, 'wide', 1.1, 0, 0.03],
      [2.4, 'pair', 2.0, 0.5, 0.04],
      [CF.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
      [CF.tag[0] - 0.25, 'foes', 1.5, 0.25, 0.02],
      [CF.tag[2] - 0.2, 'foes', 1.75, 0.2, 0.04],
      [CF.vault - 0.05, 'partnerWide', 1.5, 0.25],
      [CF.bare - 0.5, 'faceP', 3.0, 0.15, 0.05],          // the mask comes off, close
      [CF.torIn, 'foes', 1.4, 0.25, 0.02],                // the tornado
      [CF.tor[2] - 0.1, 'foes', 1.65, 0.1, 0.05],
      [CF.leap, 'pair', 1.4, 0.25, 0.02],                 // (v0.70.7) both of them, far apart: the throw
      [CF.toss - 0.16, 'partner', CF_SPZ, 0.14, 0.015, { dx: AW / 4 / CF_SPZ - 10, dy: -4 }],          // (v0.70.6) the split screen: the duelist's side (v0.70.7: eased in)
      [CF.catch - 0.06, 'faceP', 3.4, 0.14, 0.05],        // the catch, the wink
      [CF.str[0] - 0.15, 'partner', 2.2, 0.2, 0.04],
      [CF.fl0 - 0.1, 'foes', 1.8, 0.1, 0.12],             // the flurry: the camera keeps pushing in
      [CF.fl[6], 'foes', 2.3, 0.4, 0.14],
      [CF.coup - 0.2, 'foes', 1.4, 0.08],
      [CF.run, 'actor', 1.8, 0.1, 0.03],
      [CF.jump - 0.05, 'actorUp', 1.8, 0.2, 0.04],
      [CF.back - 0.14, 'actorUp', CF_SPZ2, 0.14, 0.03, { dy: 16 }],          // (v0.70.6) the split screen: the hero above (v0.70.7: eased)
      [CF.grab + 0.04, 'actorUp', 2.5, 0.14, 0.08],           // the catch in the air
      [CF.slam - 0.1, 'foes', 1.25, 0, 0.02],
      [CF.slam + 0.8, 'wide', 1.15, 0.5],
    ],
    frames: [
      [CF.tag[0], 'speed', 0.25, { at: 'foes', col: '#eadcff', a: 0.35 }],
      [CF.vault, 'speed', 0.3, { at: 'partner', col: '#eadcff', a: 0.3 }],
      [CF.bare, 'speed', 0.4, { at: 'partner', col: '#b88eff', a: 0.4 }],
      [CF.tor[2], 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
      [CF.catch, 'speed', 0.3, { at: 'partner', col: '#ffd890', a: 0.45 }],
      [CF.fl0 - 0.05, 'speed', 0.4, { at: 'foes', col: '#eadcff', a: 0.45 }],
      [CF.fl[8], 'speed', 0.5, { at: 'foes', col: '#ffd890', a: 0.4 }],
      [CF.coup, 'impact', 0.08, { at: 'foes' }],
      [CF.jump, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.4 }],
      [CF.slam, 'impact', 0.04, { at: 'foes' }], [CF.slam + 0.04, 'speed', 0.6, { at: 'foes', col: '#fff0d0' }],
    ],
    path(A) {
      const H = A.home.actor, M = A.home.partner, D = [M[0] + 30, M[1] + 1], hv = [];
      const dv = [[0, M[0], M[1], 'cut', 0, false]];
      let hx = H[0], hy = H[1], dx = M[0], dy = M[1];
      hv.push([0, hx, hy, 'cut', 0, false]);
      // the tag team: he blinks behind enemy k and thrusts; the hero runs in from the front and cuts
      for (let k = 0; k < 4; k++) {
        const [fx, fy] = A.foe(k), T = CF.tag[k], HT = T + CF.tagGap;
        dv.push([T - 0.14, dx, dy, 'cut', 0, k ? true : false], [T - 0.1, fx + 32, fy - 2, 'cut', 0, true], [T + 0.06, fx + 22, fy - 2, 'in', 0, true]);
        dx = fx + 22; dy = fy - 2;
        hv.push([HT - 0.3, hx, hy, 'cut', 0, false], [HT - 0.03, fx - 40, fy + 2, 'in', 0, false], [HT + 0.2, fx - 32, fy + 2, 'out', 0, false]);
        hx = fx - 32; hy = fy + 2;
      }
      // he vaults back over them to the duelist's side
      dv.push([CF.vault, dx, dy, 'cut', 0, true], [CF.vault + 0.22, (dx + D[0]) / 2, Math.min(dy, D[1]) - 2, 'out', 64, true], [CF.land, D[0], D[1], 'in', 0, false]);
      // the hero in among them for the tornado, turning round and round as he whirls
      const [mx, my] = A.mid();
      hv.push([CF.torIn - 0.35, hx, hy, 'cut', 0, false], [CF.torIn, mx - 6, my + 2, 'in', 0, false]);
      for (let i = 0, q = CF.torIn + 0.1; q < CF.leap - 0.05; i++, q += 0.09) hv.push([q, mx - 6, my + 2, 'cut', 0, i % 2 === 0]);
      // (v0.70.7) turned to the duelist, he throws from right there, in among them; after the catch he leaps back
      // beside the duelist and turns round to watch
      const BX = D[0] + 62, BY = D[1] + 9;
      hv.push([CF.leap, mx - 6, my + 2, 'cut', 0, true], [CF_HB, mx - 6, my + 2, 'cut', 0, true], [CF_HB + 0.2, (mx + BX) / 2, BY - 4, 'out', 46, true], [CF_HB + 0.4, BX, BY, 'in', 0, true]);
      hv.push([CF_HB + 0.6, BX, BY, 'cut', 0, false]);
      // the flurry: a blink to each cut, round the enemy it lands on, behind and before, low and high
      dv.push([CF.fl0 - 0.2, D[0], D[1], 'cut', 0, false]);
      CF.fl.forEach((T, i) => {
        const [fx, fy] = A.foe(i), side = i % 2 ? 1 : -1, x = fx + side * (26 + (i % 3) * 7);
        dv.push([T - 0.06, x, fy - 1, 'cut', CF_FLUP[i], side > 0]);
        dx = x; dy = fy - 1;
      });
      // his last pass, through all of them from one side to the other; round to face the hero
      const xs = [0, 1, 2].map(k => A.foe(k)[0]), lo = Math.min(...xs), hi = Math.max(...xs), ex = Math.min(hi + 72, AW - 44);          // (v0.70.6) on the stage, for the split screen
      dv.push([CF.coup - 0.2, lo - 54, my - 1, 'cut', 0, false], [CF.coup + 0.1, ex - 14, my - 1, 'in', 0, false], [CF.coup + 0.36, ex, my - 1, 'out', 0, false], [CF.coup + 0.5, ex, my - 1, 'cut', 0, true]);
      dx = ex; dy = my - 1;
      // the hero runs in and leaps; catches the sword at the top; comes down on the middle of them
      hv.push([CF.run, BX, BY, 'cut', 0, false], [CF.jump, mx - 74, my + 2, 'in', 0, false], [CF.grab, mx - 22, my, 'out', 124, false], [CF.slam - 0.14, mx - 16, my, 'lin', 132, false], [CF.slam, mx, my + 2, 'in', 0, false]);
      // and both back to their places
      hv.push([CF.slam + 1.0, mx, my + 2, 'cut', 0, false], [CF.slam + 1.25, (mx + H[0]) / 2, (my + H[1]) / 2, 'out', 30, false], [CF.slam + 1.5, H[0], H[1], 'in', 0, false]);
      dv.push([CF.slam + 0.95, dx, dy, 'cut', 0, true], [CF.slam + 1.25, (dx + M[0]) / 2, (dy + M[1]) / 2, 'out', 40, true], [CF.slam + 1.55, M[0], M[1], 'in', 0, false]);
      return { actor: hv, partner: dv };
    },
    // his own track
    keys: [
      [0.2, 'salute', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [CF.pose - 0.1, 'salute', 0.14, 'out'], [CF.pose + 0.9, 'ready', 0.3],
      ...[0, 1, 2, 3].flatMap(k => { const T = CF.tag[k], P = CF_THRUST[k]; return [[T - 0.1, P[0], 0.04], [T + 0.03, P[1], 0.04, 'in'], [T + 0.18, P[2], 0.1, 'out'], [T + 0.45, 'ready', 0.15]]; }),
      [CF.vault, 'hop', 0.06], [CF.vault + 0.1, 'fxRise', 0.1], [CF.land, 'settle', 0.06],
      [CF.bare - 0.44, 'mkFace', 0.2], [CF.bare, 'mkPull', 0.12, 'in'], [CF.bare + 0.24, 'mkSwing', 0.1, 'out'], [CF.bare + 0.7, 'ready', 0.3],
      [CF.catch - 0.12, 'settle', 0.06], [CF.catch, 'ready', 0.08, 'out'],          // the catch: straight on guard with it, the point at them
      [CF.str[0] - 0.12, 'flour', 0.1], [CF.str[1], 'flourB', 0.1, 'in'], [CF.str[2], 'flour', 0.1, 'in'], [CF.str[3], 'hfCoil', 0.1, 'in'],
      ...CF.fl.map((T, i) => [T - 0.05, CF_FLP[i], 0.04, 'in']),
      [CF.coup - 0.2, 'coupRun', 0.05], [CF.coup, 'coup', 0.05, 'in'], [CF.coup + 0.15, 'coupSk', 0.1, 'out'], [CF.coup + 0.36, 'coupSt', 0.12],
      [CF.back - 0.2, 'tossW', 0.12], [CF.back, 'toss', 0.05, 'in'], [CF.back + 0.15, 'tossF', 0.1],
      [CF.proc - 0.25, 'coupFlG', 0.12], [CF.proc - 0.02, 'coupFl', 0.05, 'in'], [CF.slam + 0.9, 'settle', 0.2], [CF.slam + 1.55, 'idle', 0.26],
    ],
    fx: (V, a, t, due) => CrossFx.act(V, a, t, due),
    land: (V, e) => CrossFx.land(V, e),
  },
};
PAIR_MOVES['hero+duelist'] = 'crossfire';

// ---------------------------------------------------------------- what it looks like
// (v0.70.7) the edge of the hero's sword in the duelist's far hand, on the stage, at fight time t
function cfOffEdge(v, t) {
  if (!v || !v.p || !ART.duelist.edgeL) return null;
  const hs = View.heldSword && View.heldSword(v.u, t, v.p); if (!hs) return null;
  const [a, b] = ART.duelist.edgeL(v.p, hs.ang), s = v.flip ? -1 : 1, y = v.y + (v.lift || 0);
  return { x0: v.x + a.x * s, y0: y + a.y, x1: v.x + b.x * s, y1: y + b.y };
}
const CrossFx = {
  // (v0.70.6) drawn over everything (m.pair.overlay): the split screen's dividing line
  overlay(t, q, S) {
    const g = UI.g, k = cfSplit(q);
    if (k) {
      const D = cfLine(k), n = Math.hypot(D.nx, D.ny), ox = D.nx / n, oy = D.ny / n, sl = cfSlide(k, q);
      // the line slides in from the edge and back out (cfSlide), extended past the screen at both ends
      const ex = (D.x1 - D.x0) * 0.2, ey = (D.y1 - D.y0) * 0.2, X0 = D.x0 - ex + ox * sl, Y0 = D.y0 - ey + oy * sl, X1 = D.x1 + ex + ox * sl, Y1 = D.y1 + ey + oy * sl;
      g.save(); g.lineCap = 'butt';
      const ln = (w, col, dx, dy, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X0 + dx, Y0 + dy); g.lineTo(X1 + dx, Y1 + dy); g.stroke(); };
      ln(7, '#05040a', 0, 0);
      ln(2, k === 1 ? CF_DUEL[3] : '#ffb060', -ox * 2.5, -oy * 2.5);          // the first camera's side: his violet, then the hero's fire
      ln(2, k === 1 ? '#ffb060' : CF_DUEL[3], ox * 2.5, oy * 2.5);
      ln(1, '#ffffff', 0, 0);
      g.restore();
    }
  },
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), dv = V.of(p), S = this.scene();
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    if (!a.cfM) a.cfM = new Map();
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: his rapier up in a salute, a violet gleam running up it; the hero's sword up, an ember flare
    if (due('cf-pose', T0 + CF.pose)) {
      const T = T0 + CF.pose, E = pfEdge(V, dv), b = V.bladeAt(hv);
      Sfx.play('rvGlint', T - t); Sfx.play('ignite', T - t + 0.06);
      if (E) { Fx.kind('cfGleam', { v: dv, t0: T, life: 0.45 }); Fx.kind('flare', { place: () => { const E2 = pfEdge(V, dv) || E; return { x: E2.x1, y: E2.y1 }; }, r: 14, ang: 45, life: 0.24, t0: T + 0.12 }); }
      Fx.kind('flare', { place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, r: 16, ang: 90, life: 0.24, t0: T + 0.12 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: CF_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: CF_FIRE });
      Fx.sparks({ place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, dx: 0, dy: -1, n: 14, speed: 110, t0: T + 0.12, tones: CF_FIRE });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#ffffff', a: 0.14 });
      V.shake = { t0: T + 0.04, amp: 1.5 };
    }
    // ---- the heat: fire on his blade from his first cut, growing with each until the throw; the Marks over them
    if (due('cf-heat', T0 + CF.tag[0] + CF.tagGap)) {
      const T = T0 + CF.tag[0] + CF.tagGap;
      a.cfFire = Fx.kind('fsBladeFire', { v: hv, t0: T, life: T0 + CF.toss - T, k0: 0.15, k1: 1, ramp: CF.tor[2] - CF.tag[0] - CF.tagGap, seed: 31 });
      V.lights.push({ follow: hv, r: 60, col: [255, 140, 70], a: 0.3, t0: T, life: T0 + CF.toss - T });
      Fx.kind('cfMarks', { a, t0: T0 + CF.tag[0], life: CF.proc - CF.tag[0], glow: T0 + CF.bare });
    }
    // ---- his blinks behind them: a violet streak from where he was to where he strikes
    for (let k = 0; k < 4; k++) {
      const T = T0 + CF.tag[k] - 0.1, b = a.blows.find(q => q.def.cfMark === k);
      if (!live(b) || !due('cf-bl' + k, T)) continue;
      const f = this.at(p, T - 0.05), to = this.at(p, T + 0.01);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.35, seed: 600 + k });
      Fx.ring({ x: to.x, y: to.y, t0: T, r0: 3, r1: 22, ry: 0.4, life: 0.25, tones: CF_SPARK });
    }
    // ---- (v0.69.1) his slashes: the shape his blade really sweeps on each cut, hanging until the strike from the air
    a.blows.forEach(b => {
      const d = b.def; if (d.cfCut == null && d.cfTor == null) return;
      const tor = d.cfTor != null, T = b.L - (tor ? 0.07 : 0.05);
      if (!live(b) || !due('cf-sw' + b.i, T)) return;
      const pts = pfSwingPath(V, a, b.L - (tor ? 0.07 : 0.05), b.L, b.L + (tor ? 0.22 : 0.14), 20, tor ? 1.6 : d.cfCut === 2 ? 1.5 : 1.35), until = a.t0 + CF.proc;
      (a.cfSw = a.cfSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: tor ? 0.18 : 0.12, wide: d.cfCut === 2 || tor ? 1.3 : 1, until, t0: T, life: until - T + 0.1, seed: 900 + b.i });
    });
    // ---- the vault back: a ring off the floor as he goes; the mask comes off and every Mark lights up
    if (due('cf-vault', T0 + CF.vault)) {
      const T = T0 + CF.vault, f = this.at(p, T);
      Sfx.play('windA', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 5, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 4, r1: 34, life: 0.35, tones: CF_SPARK });
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 30, x1: (f.x + this.at(p, T0 + CF.land).x) / 2, y1: f.y - 90, t0: T + 0.05, life: 0.4, thin: true, seed: 640 });
    }
    if (due('cf-bare', T0 + CF.bare)) {
      const T = T0 + CF.bare, f = this.at(p, T), fy = f.y - 31;
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.1);
      Fx.kind('cfWink', { v: dv, t0: T + 0.06, life: 0.5, big: false });
      Fx.ring({ x: f.x, y: f.y - 1, t0: T + 0.02, r0: 3, r1: 26, ry: 0.35, life: 0.3, tones: CF_SPARK });
      Fx.ring({ x: f.x, y: f.y, t0: T + 0.04, r0: 8, r1: 90, life: 0.6, tones: CF_SPARK });
      Fx.sparks({ x: f.x + 2, y: fy, dx: 0, dy: -1, n: 18, speed: 110, t0: T + 0.02, tones: CF_SPARK });
      for (const u of es) Fx.ring({ x: u.x, y: u.y - (V.artOf(u).tall || 40) - 8, t0: T + 0.12, r0: 2, r1: 18, ry: 1, life: 0.3, tones: CF_SPARK });
      HeroFx.flashes.push({ t0: T + 0.03, life: 0.05, col: '#eadcff', a: 0.14 });
      V.lights.push({ follow: dv, r: 70, col: [180, 140, 255], a: 0.4, t0: T, life: 0.6 });
    }
    // ---- the fire tornado: up round him in among them (its far face under them, its near face over them); dust
    // whipped round its foot
    if (due('cf-tor', T0 + CF.torIn)) {
      const T = T0 + CF.torIn, o = { x: mid[0] - 6, y: mid[1] + 3, R: 40, hv, lvl: 0, tTop: T0 + CF.tor[2] - 0.2, tEnd: T0 + CF.leap, t0: T, life: CF.leap - CF.torIn + 0.3 };
      if (FX_KINDS.psTor) { a.cfTor = Fx.kind('psTor', o); a.cfTorF = Fx.kind('psTor', Object.assign({}, o, { front: true, floor: false })); }
      Sfx.play('ignite', T - t); Sfx.play('lmWhirl', T - t + 0.1);
      V.lights.push({ x: mid[0], y: mid[1] - 50, r: 140, col: [255, 140, 60], a: 0.4, t0: T, life: CF.leap - CF.torIn });
    }
    for (let k = 0; k < 14; k++) {
      const tk = T0 + CF.torIn + 0.05 + k * 0.11;
      if (tk > T0 + CF.leap) break;
      if (due('cf-td' + k, tk)) { const ang = k * 2.1, s = Math.cos(ang) > 0 ? 1 : -1; Fx.dust({ x: mid[0] + Math.cos(ang) * 32, y: mid[1] + Math.sin(ang) * 5, dir: Math.sin(ang) > 0 ? -s : s, n: 3, t0: tk }); }
    }
    // ---- the leap back, and the throw: the sword end over end, burning, from his hand to the duelist's
    if (due('cf-leap', T0 + CF_HB)) {
      const T = T0 + CF_HB, f = this.at(a.actor, T);
      Sfx.play('windB', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: -1, n: 6, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: CF_FIRE });
    }
    const toss = blow('cfToss');
    if (live(toss) && due('cf-toss', T0 + CF.toss)) {
      const T = T0 + CF.toss, h = this.at(a.actor, T), d = this.at(p, T0 + CF.catch);
      Sfx.play('itemToss', T - t); Sfx.play('ignite', T - t + 0.05);
      Fx.kind('cfSword', { x0: h.x - 10, y0: h.y - 30, x1: d.x - 8, y1: d.y - 34, arc: 62, spin: -16, t0: T, life: CF.catch - CF.toss, seed: 41 });
    }
    // ---- the catch: in a salute, the sword up before his face, and it takes light; then the wink
    if (live(toss) && due('cf-catch', T0 + CF.catch)) {
      const T = T0 + CF.catch, d = this.at(p, T), END = T0 + CF.back;
      Sfx.play('flCatch', T - t); Sfx.play('ignite', T - t + 0.03);
      a.cfFire2 = Fx.kind('fsBladeFire', { v: dv, edge: tt => cfOffEdge(dv, tt), t0: T, life: END - T, k0: 0.7, k1: 0.7, ramp: 0.1, seed: 33 });          // (v0.70.7) on the sword in his far hand
      Fx.ring({ x: d.x + 14, y: d.y - 20, t0: T, r0: 3, r1: 30, ry: 0.3, life: 0.26, tones: CF_FIRE });
      Fx.ring({ x: d.x, y: d.y, t0: T + 0.02, r0: 8, r1: 70, life: 0.5, tones: CF_SPARK });
      Fx.sparks({ x: d.x + 4, y: d.y - 40, dx: 0, dy: -1, n: 22, speed: 140, t0: T, tones: CF_FIRE });
      V.shake = { t0: T, amp: 2 };
      V.lights.push({ follow: dv, r: 70, col: [255, 150, 90], a: 0.35, t0: T, life: END - T });
    }
    if (live(toss) && due('cf-wink', T0 + CF.wink)) {
      const T = T0 + CF.wink;
      Sfx.play('rvGlint', T - t);
      Fx.kind('cfWink', { v: dv, t0: T, life: 0.6, big: true });
    }
    // ---- the flurry: each blink a streak from the last cut to the next, fire and violet
    const fl = a.blows.filter(b => b.def.cfFl != null);
    fl.forEach((b, i) => {
      const T = b.L - 0.07;
      if (!live(b) || !due('cf-fl' + i, T)) return;
      const f = this.at(p, T - 0.02), to = this.at(p, T + 0.03);
      Sfx.play(i % 3 === 2 ? 'windC' : i % 2 ? 'windA' : 'brBlink', T - t);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20 - f.up, x1: to.x, y1: to.y - 20 - to.up, t0: T, life: 0.3, fire: true, seed: 700 + i });
    });
    const coup = blow('cfCoup');
    if (live(coup) && due('cf-coup', coup.L - 0.12)) {
      const T = coup.L - 0.12, f = this.at(p, T - 0.05), to = this.at(p, T + 0.25);
      Sfx.play('brBlink', T - t); Sfx.play('windC', T - t + 0.05);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.6, fire: true, big: true, seed: 760 });
      for (const u of es) Fx.kind('cfSlash', { x: u.x, y: u.y - (V.artOf(u).hitY || 25), len: 64, ang: -3, t0: T + 0.12, life: CF.proc - CF.coup + 0.05, fire: true, seed: 770 + u.id });
    }
    // ---- together: the hero runs and leaps; the duelist throws the sword up; the catch in the air
    if (due('cf-run', T0 + CF.run)) { const T = T0 + CF.run, f = this.at(a.actor, T); Sfx.play('windA', T - t); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 5, t0: T }); }
    if (due('cf-jump', T0 + CF.jump)) {
      const T = T0 + CF.jump, f = this.at(a.actor, T);
      Sfx.play('windB', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 8, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: CF_FIRE });
    }
    if (due('cf-back', T0 + CF.back)) {
      const T = T0 + CF.back, d = this.at(p, T), h = this.at(a.actor, T0 + CF.grab);
      Sfx.play('itemToss', T - t);
      Fx.kind('cfSword', { x0: d.x - 6, y0: d.y - 34, x1: h.x + 6, y1: h.y - h.up - 40, arc: 30, spin: 18, t0: T, life: CF.grab - CF.back, seed: 43 });
    }
    const slam = blow('cfSlam'), proc = blow('cfProc');
    if (due('cf-grab', T0 + CF.grab)) {
      const T = T0 + CF.grab, h = this.at(a.actor, T), END = (slam ? slam.L : T0 + CF.slam) + 0.1;
      Sfx.play('ogCatch', T - t); Sfx.play('ignite', T - t + 0.02);
      a.cfFire3 = Fx.kind('fsBladeFire', { v: hv, t0: T, life: END - T, k0: 1, k1: 1, ramp: 0.1, seed: 35 });
      Fx.kind('flare', { x: h.x + 6, y: h.y - h.up - 40, r: 26, ang: 45, life: 0.3, t0: T });
      Fx.sparks({ x: h.x + 6, y: h.y - h.up - 40, dx: 0, dy: -1, n: 20, speed: 150, t0: T, tones: CF_FIRE });
      Fx.kind('fsTrail', { v: hv, t0: T, life: END - T, seed: 14 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff0d0', a: 0.16 });
      V.lights.push({ follow: hv, r: 90, col: [255, 160, 90], a: 0.45, t0: T, life: END - T });
    }
    // ---- the two explosions as one: his fire dome from the strike, and every Mark bursting violet on the enemy it is on
    if (slam && live(slam) && due('cf-slam', slam.L - 0.02)) {
      const T = slam.L - 0.02, k = 0.45 + 0.55 * HeroFx.heat(a), cx = mid[0], fy = mid[1];
      Sfx.play('ultBoom', T - t + 0.02); Sfx.play('ignite', T - t); Sfx.play('csBolt', T - t + 0.04);
      Fx.kind('cfGreatX', { x: cx, y: fy - 36, L: 168, a0: 27, dir: 1, t0: T + 0.01, life: 1.45, seed: 7 });          // (plan 43: his half of the great X; it was Firestorm's fire dome)
      Fx.kind('crack', { x: cx, y: fy + 1, r: 70 * k, n: 10, life: 2.5, t0: T, cols: ['#1c0a4c', '#44209c', '#7a48e4', '#ff7a2a', '#ffd890', '#ffffff'] });
      Fx.ring({ x: cx, y: fy, t0: T + 0.02, r0: 8, r1: 150, life: 0.7, tones: CF_FIRE });
      Fx.ring({ x: cx, y: fy, t0: T + 0.1, r0: 6, r1: 120, life: 0.6, tones: CF_SPARK });
      Fx.ring({ x: cx, y: fy, t0: T + 0.24, r0: 6, r1: 220, life: 0.8, tones: [CF_DUEL[3], CF_DUEL[2], CF_DUEL[1]] });
      Fx.sparks({ x: cx, y: fy - 6, dx: 0, dy: -1, n: 40, speed: 240, t0: T + 0.03, tones: CF_FIRE });
      Fx.sparks({ x: cx, y: fy - 2, dx: 0, dy: -1, n: 22, speed: 220, t0: T + 0.04, tones: ['#c4c6ec', '#8a8cc0', '#4a4a88'] });          // ice thrown up
      Fx.kind('fsSmoke', { x: cx, y: fy, w: 150, t0: T + 0.35, life: 1.6, seed: 10 });
      Fx.kind('embers', { x: cx - 160, y: fy + 6, w: 320, h: 160, n: 40, life: 2.2, t0: T + 0.3 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#ffffff', a: 0.2 * k }, { t0: T + 0.08, life: 0.45, col: '#ff7a3a', a: 0.1 * k }, { t0: T + 0.16, life: 0.5, col: '#7a48e4', a: 0.12 * k });
      V.shake = { t0: T, amp: 6 + 4 * k };
      V.lights.push({ x: cx, y: fy - 40, r: 210, col: [255, 160, 80], a: 0.55 * k, t0: T, life: 1.0 });
    }
    if (proc && live(proc) && due('cf-proc', proc.L - 0.02)) {
      const T = proc.L - 0.02;
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.02);
      Fx.kind('cfGreatX', { x: mid[0], y: mid[1] - 36, L: 168, a0: -27, dir: 1, cold: true, t0: T + 0.05, life: 1.35, seed: 19 });          // the duelist's half, violet, back up across it
      es.forEach((u, i) => {
        const AU = V.artOf(u), cy = u.y - (AU.hitY || 25), n = Math.max(1, a.cfM.get(u) || 1);
        Fx.kind('cfCross', { x: u.x, y: cy, len: 30 + 3 * Math.min(6, n), t0: T + i * 0.04, life: 0.4 });
        Fx.sparks({ x: u.x, y: cy, dx: 0, dy: -1, n: 12 + 2 * n, speed: 200, t0: T + i * 0.04, tones: CF_SPARK });
      });
      V.lights.push({ x: mid[0], y: mid[1] - 30, r: 180, col: [180, 130, 255], a: 0.5, t0: T, life: 0.8 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, AU = V.artOf(u), c = { x: u.x - (AU.hitX || 5), y: u.y - (AU.hitY || 25) };
    if (!a.cfM) a.cfM = new Map();
    if (d.pairRune != null) {
      // a key of his: a rune over him in his violet
      const pv = V.of(a.partner), at = { x: pv.x + 2, y: pv.y + (pv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: CF_DUEL, seed: b.i });
      if (hit) Fx.ring({ x: at.x, y: at.y, t0: T, r0: 2, r1: 14, ry: 1, life: 0.25, tones: CF_SPARK });
      if (hit && d.cfStr != null) Fx.kind('cfGleam', { v: pv, t0: T, life: 0.25 });
      return;
    }
    if (d.cfMark != null) {
      // his thrust from behind: violet sparks out the front, and a Mark set on it
      if (!hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) }); return; }
      a.cfM.set(u, (a.cfM.get(u) || 0) + (g === 'clean' ? 2 : 1));
      Fx.sparks({ x: c.x, y: c.y, dx: -1, dy: -0.3, n: 12, speed: 170, t0: T, tones: CF_SPARK });
      Fx.kind('flare', { x: c.x, y: c.y, r: 12, ang: 0, life: 0.18, t0: T });
      Fx.ring({ x: c.x, y: c.y, t0: T, r0: 3, r1: 20, ry: 0.35, life: 0.22, tones: CF_SPARK });
      Sfx.play('csLock', 0.02);
      return;
    }
    if (d.cfCut != null || d.cfTor != null) {
      // his cuts: each its own finish, to go with the swing (the slash itself is traced from his blade: pfSwing)
      if (!hit) { const sw = a.cfSw && a.cfSw[b.i]; if (sw) sw.cold = true; Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 3, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      const k = d.cfCut;
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.4, n: 12, speed: 180, t0: T, tones: CF_FIRE });
      V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 170, 100], a: 0.35, t0: T, life: 0.15 });
      if (k === 0) {          // down on the slant: an X of light, sparks thrown down, the ice cracks under it
        Fx.kind('flare', { x: c.x, y: c.y, r: 22, ang: 45, life: 0.2, t0: T });
        Fx.sparks({ x: c.x, y: c.y, dx: 0.4, dy: 1, n: 14, speed: 160, t0: T, tones: CF_FIRE });
        Fx.kind('crack', { x: u.x, y: u.y + 1, r: 20, n: 5, life: 1.2, t0: T, cols: ['#0c0c22', '#22224e', '#4a4a88', '#c4c6ec', '#ffd890', '#ffffff'] });
      } else if (k === 1) {   // up from under: a column of embers thrown up after it
        Fx.sparks({ x: c.x, y: c.y + 8, dx: 0, dy: -1, n: 26, speed: 230, t0: T, tones: CF_FIRE });
        Fx.kind('flare', { x: c.x, y: c.y - 6, r: 18, ang: 80, life: 0.2, t0: T });
      } else if (k === 2) {   // the heavy one, flat across: a shockwave along the ice, a frame of speed lines
        Fx.ring({ x: u.x, y: u.y, t0: T, r0: 6, r1: 70, ry: 0.25, life: 0.4, tones: CF_FIRE });
        Fx.kind('flare', { x: c.x, y: c.y, r: 28, ang: 0, life: 0.22, t0: T });
        V.shake = { t0: T, amp: 3 };
      } else if (k === 3) {   // the spin: a ring of fire round him as he comes out of it
        const h = this.at(a.actor, T);
        Fx.kind('flameArc', { x: h.x, y: h.y - 20, r: 30, a0: 180, a1: -180, dir: 1, w: 8, h: 26, life: 0.6, sweep: 0.12, t0: T - 0.04, seed: 61 });
        Fx.ring({ x: h.x, y: h.y, t0: T, r0: 8, r1: 54, ry: 0.3, life: 0.4, tones: CF_FIRE });
      } else {                // the tornado's cuts feed it
        Fx.kind('flare', { x: c.x, y: c.y, r: 16, ang: 30 * d.cfTor, life: 0.18, t0: T });
        if (a.cfTor) for (const p of [a.cfTor, a.cfTorF]) if (p) p.lvl = (p.lvl || 0) + 1;
      }
      if (k === 2 || d.cfTor === 2) HeroFx.flashes.push({ t0: T, life: 0.04, col: '#fff0d0', a: 0.14 });
      return;
    }
    if (d.cfFl != null) {
      // a cut of the flurry, left hanging in the air until the end; a Mark more. (v0.70.7) Two blades, each its own
      // shape: the hero's sword (even cuts) a big burning crescent along its swing, over or under; his rapier (odd
      // cuts) three quick thrusts and a thin violet line; the last both at once
      if (!hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 3, speed: 40, t0: T, tones: ASH.slice(2) }); return; }
      a.cfM.set(u, (a.cfM.get(u) || 0) + 1);
      const i = d.cfFl, o = this.at(a.partner, T), dir = o.flip ? -1 : 1, hang = Math.max(0.4, a.t0 + CF.proc - T + 0.05), last = i === CF.fl.length - 1;
      const cy = c.y + (hash2(i, 2, 811) - 0.5) * 10 - CF_FLUP[i] * 0.15;
      if (i % 2 === 0 || last) {
        const W = CF_SW[i % 4] || CF_SW[0], R = 30 + (i % 3) * 4, pts = [];
        for (let k = 0; k <= 20; k++) { const an = lerp(W[0], W[1], k / 20) * D2R, cx = Math.cos(an) * dir, sy = Math.sin(an) * 0.62; pts.push({ ox: c.x + cx * R, oy: cy + sy * R, ix: c.x + cx * R * 0.74, iy: cy + sy * R * 0.74 }); }
        Fx.kind('pfSwing', { pts, sw: 0.08, wide: 1.1, until: a.t0 + CF.proc, t0: T - 0.03, life: hang + 0.05, seed: 830 + i });
        Fx.sparks({ x: c.x, y: cy, dx: dir, dy: -0.3, n: 10, speed: 180, t0: T, tones: CF_FIRE });
      }
      if (i % 2 === 1 || last) {
        Fx.kind('cfThrust', { x: c.x, y: cy, dir, t0: T - 0.05, life: 0.3, seed: 840 + i });
        Fx.kind('cfSlash', { x: c.x + (hash2(i, 1, 811) - 0.5) * 8, y: cy, len: 38 + (i % 3) * 8, ang: CF_FLANG[i], t0: T, life: hang, fire: false, seed: 820 + i });
        Fx.sparks({ x: c.x, y: cy, dx: -dir, dy: -0.3, n: 8, speed: 170, t0: T, tones: CF_SPARK });
      }
      V.lights.push({ x: c.x, y: c.y, r: 36, col: [220, 160, 255], a: 0.26, t0: T, life: 0.12 });
      V.shake = { t0: T, amp: 1 + (i > 7 ? 1 : 0) };
      return;
    }
    if (d.cfCoup && hit) {
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 14, speed: 220, t0: T, tones: CF_SPARK });
      HeroFx.flashes.push({ t0: T, life: 0.04, col: '#eadcff', a: 0.12 });
      V.shake = { t0: T, amp: 2.5 };
    }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a gleam running up his blade, guard to point: a short bright band travelling along the edge
  cfGleam(q, e, u) {
    const E = pfEdge(View, e.v); if (!E) return;
    const s0 = u * 1.3 - 0.3;
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, d = Math.abs(s - s0);
      if (d > 0.15) continue;
      q.fillStyle = d < 0.05 ? CF_DUEL[4] : CF_DUEL[3];
      q.fillRect(Math.round(lerp(E.x0, E.x1, s)), Math.round(lerp(E.y0, E.y1, s)), d < 0.05 ? 2 : 1, d < 0.05 ? 2 : 1);
    }
  },
  // the Marks: violet diamonds over each enemy, one per Mark (up to eight), flickering in as they are set; from the
  // unmasking on they burn bright and arcs jump between them
  cfMarks(q, e, u, dt, t) {
    const a = e.a; if (!a || !a.cfM) return;
    const lit = t >= e.glow, f = Math.floor(t * 15);
    for (const [v, n0] of a.cfM) {
      if (v.down || (typeof PairScene !== 'undefined' && PairScene.hides(v))) continue;
      const vv = View.of(v); if (!vv) continue;
      const n = Math.min(8, n0), A = View.artOf(v), y = Math.round(vv.y + (vv.lift || 0) - (A.tall || 40) - 10), x0 = Math.round(vv.x - (n - 1) * 3.5);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 7, bob = lit ? Math.round(Math.sin(t * 8 + i) * 1) : 0, hot = lit && (f + i) % 4 === 0;
        q.fillStyle = CF_DUEL[1]; q.fillRect(x - 2, y + bob, 5, 1); q.fillRect(x, y - 2 + bob, 1, 5);
        q.fillStyle = hot ? CF_DUEL[4] : lit ? CF_DUEL[3] : CF_DUEL[2]; q.fillRect(x - 1, y + bob, 3, 1); q.fillRect(x, y - 1 + bob, 1, 3);
        if (lit) { q.fillStyle = CF_DUEL[4]; q.fillRect(x, y + bob, 1, 1); }
      }
      if (lit && n > 1 && f % 3 === 0 && typeof mfxBolt === 'function') mfxBolt(q, x0, y, x0 + (n - 1) * 7, y, CF_DUEL, f + v.id, 1);
    }
  },
  // his blink: a violet streak along the way he went, white at the head, thinning from the tail; fire: the burning
  // sword's streak, ember along its middle; big: his last pass
  cfStreak(q, e, u, dt) {
    const grow = clamp(dt / 0.05, 0, 1), tail = clamp((dt - 0.06) / (e.life - 0.06), 0, 1);
    const n = Math.max(2, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0))), th = (e.big ? 5 : e.thin ? 1 : 3) * (1 - tail);
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      if (s > grow || s < tail) continue;
      const x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s), head = Math.max(0, 1 - (grow - s) * 2), h = Math.max(0, Math.round(th * (0.4 + 0.6 * head)));
      for (let j = -h; j <= h; j++) {
        const c = Math.abs(j) / (h + 0.01);
        q.fillStyle = c < 0.3 ? (e.fire ? CF_FIRE[0] : CF_DUEL[4]) : c < 0.65 ? (e.fire && j > 0 ? CF_FIRE[1] : CF_DUEL[3]) : CF_DUEL[2];
        q.fillRect(Math.round(x), Math.round(y + j), 1, 1);
      }
    }
    // little diamonds shed along it
    for (let i = 0; i < (e.big ? 8 : 4); i++) {
      const s = hash2(i, 1, e.seed); if (s > grow || s < tail) continue;
      const x = Math.round(lerp(e.x0, e.x1, s)), y = Math.round(lerp(e.y0, e.y1, s) + (hash2(i, 2, e.seed) - 0.5) * 14 + dt * 20);
      q.fillStyle = CF_DUEL[3]; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3);
    }
  },
  // the hero's sword in flight: end over end along an arc, one body of fire round it, embers falling off the way
  cfSword(q, e, u, dt, t) {
    const k = clamp(u, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - e.arc * 4 * k * (1 - k), an = e.spin * dt;
    const cx = Math.cos(an), cy = Math.sin(an), seg = (s0, s1, w, col) => { for (let s = s0; s <= s1; s += 0.5) for (let j = -w; j <= w; j++) { q.fillStyle = col; q.fillRect(Math.round(x + cx * s - cy * j * 0.5), Math.round(y + cy * s + cx * j * 0.5), 1, 1); } };
    skBlaze(q, Math.round(x - 30), Math.round(y - 50), 60, 70, (px, py) => {
      const s = clamp((px - x) * cx + (py - y) * cy, -6, 18), d = Math.hypot(px - (x + cx * s), py - (y + cy * s));
      return d < 5 ? 1.2 * (1 - d / 5) * (s > 0 ? 1 : 0.4) : 0;
    }, { len: 26, seed: e.seed, t, wind: 0, wisp: 0.8 });
    seg(-7, -2, 0.5, '#3a2418');          // the grip
    seg(-2, -1.5, 3, '#c08a3a');          // the guard
    seg(-1, 18, 1, '#a8a4b8');            // the blade
    seg(0, 17, 0, '#ffffff');
    for (let i = 0; i < 10; i++) { const ph = (dt * 3 + hash2(i, 1, e.seed)) % 1, bk = clamp(k - ph * 0.3, 0, 1); q.fillStyle = ph < 0.3 ? CF_FIRE[0] : CF_FIRE[2]; q.fillRect(Math.round(lerp(e.x0, e.x1, bk) + (hash2(i, 2, e.seed) - 0.5) * 8), Math.round(lerp(e.y0, e.y1, bk) - e.arc * 4 * bk * (1 - bk) + ph * 18), 1, 1); }
  },
  // (v0.70.7) his rapier's thrusts: three quick lines shooting through the enemy from his side, high, middle and low,
  // one after another, white at the point, violet behind, gone as fast
  cfThrust(q, e, u, dt) {
    for (let k = 0; k < 3; k++) {
      const d = dt - k * 0.05; if (d < 0 || d > 0.16) continue;
      const out = clamp(d / 0.04, 0, 1), back = clamp((d - 0.07) / 0.09, 0, 1), y = e.y + [-7, 0, 6][k], tilt = [-0.12, 0.04, 0.16][k];
      const x0 = e.x - e.dir * 34, L = 50 * out, L0 = 50 * back;
      for (let s = L0; s <= L; s++) {
        const x = Math.round(x0 + e.dir * s), yy = Math.round(y + tilt * (s - 34));
        q.fillStyle = s > L - 4 ? '#ffffff' : s > L - 14 ? CF_DUEL[3] : CF_DUEL[2]; q.fillRect(x, yy, 1, 1);
        if (s > L - 3) { q.fillStyle = CF_DUEL[4]; q.fillRect(x, yy - 1, 1, 1); q.fillRect(x, yy + 1, 1, 1); }
      }
      if (out >= 1 && back <= 0) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x0 + e.dir * 50) - 1, Math.round(y + tilt * 16) - 1, 3, 3); }
    }
  },
  // (the hero's sword over his rapier, v0.69: retired in v0.70.7 for the sword in his far hand)
  cfHeld(q, e) {
    const E = pfEdge(View, e.v); if (!E) return;
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.round(L);
    for (let i = 0; i <= n; i++) {
      const s = i / n, x = E.x0 + dx * s, y = E.y0 + dy * s, w = s > 0.9 ? 0 : 1;
      for (let j = -w; j <= w; j++) { q.fillStyle = j === 0 ? '#ffffff' : j > 0 ? '#a8a4b8' : '#d4d0e0'; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1); }
    }
    for (let j = -3; j <= 3; j++) { q.fillStyle = '#c08a3a'; q.fillRect(Math.round(E.x0 + nx * j), Math.round(E.y0 + ny * j), 1, 1); }
  },
  // the wink: a four-point star at his eye, opening and turning, white at the heart, his violet at the points; big:
  // two little ones pop after it
  cfWink(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    const A = v.art, s = v.flip ? -1 : 1, ex = v.x + ((A.face && A.face.x) || 1) * s + 2 * s, ey = v.y + (v.lift || 0) + ((A.face && A.face.y) || -31) - 1;
    const star = (x, y, L) => {
      if (L < 1) return;
      for (let i = -L; i <= L; i++) { const c = Math.abs(i) < L * 0.35 ? CF_DUEL[4] : CF_DUEL[3]; q.fillStyle = c; q.fillRect(Math.round(x + i), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y + i * 1.2), 1, 1); }
      if (L > 3) { q.fillStyle = CF_DUEL[2]; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) q.fillRect(Math.round(x + a * 2), Math.round(y + b * 2), 1, 1); }
      q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    };
    const k = Math.sin(clamp(u, 0, 1) * Math.PI), L = Math.round((e.big ? 9 : 6) * k);
    star(ex + 6 * s, ey - 4, L);
    if (e.big) { star(ex + 16 * s, ey - 12, Math.round(4 * Math.sin(clamp((u - 0.25) / 0.6, 0, 1) * Math.PI))); star(ex + 1 * s, ey - 16, Math.round(3 * Math.sin(clamp((u - 0.4) / 0.6, 0, 1) * Math.PI))); }
  },
  // a cut left hanging in the air: a white line drawn across in a blink, then it holds, a thin violet edge round a
  // white core (fire: burning along its length), shimmering, until the Marks go off; then a flash and it's gone
  cfSlash(q, e, u, dt, t) {
    const a = e.ang * D2R, cx = Math.cos(a), cy = Math.sin(a), L = e.len, grow = clamp(dt / 0.05, 0, 1), end = u > 0.96;
    if (e.fire && dt > 0.06 && !end) {
      const k = 0.55;
      skBlaze(q, Math.round(e.x - L / 2 - 8), Math.round(e.y - Math.abs(cy) * L / 2 - 26), L + 16, Math.round(Math.abs(cy) * L + 34), (x, y) => {
        const s = clamp((x - e.x) * cx + (y - e.y) * cy, -L / 2, L / 2), d = Math.hypot(x - (e.x + cx * s), y - (e.y + cy * s));
        return d < 2 ? k * (1 - d / 2) * (1 - Math.abs(s) / (L / 2) * 0.7) : 0;
      }, { len: 10, seed: e.seed, t, wisp: 0.9 });
    }
    const f = Math.floor(dt * 20);
    for (let i = -L / 2; i <= -L / 2 + L * grow; i++) {
      const s = Math.abs(i) / (L / 2), x = Math.round(e.x + cx * i), y = Math.round(e.y + cy * i);
      if (s > 0.85 && (f + i) % 2) continue;
      q.fillStyle = end ? '#ffffff' : CF_DUEL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1);
      q.fillStyle = dt < 0.1 || end || (f + Math.round(i / 6)) % 5 === 0 ? '#ffffff' : CF_DUEL[3]; q.fillRect(x, y, 1, 1);
    }
  },
  // CROSSFIRE (plan 43): one half of the great X that the two of them cut through the whole group: his comes down in
  // fire, the duelist's goes back up in violet, and they cross on the enemies. Each half is one long cut: drawn fast
  // from end to end, thick in the middle and pointed at both ends, white along its edge at first; then it opens and
  // burns, the flames standing up off it, and goes out from the points inward.
  cfGreatX(q, e, u, dt, t) {
    if (e.cold && !PF_VIOLET) return;
    const an = e.a0 * D2R, cx = Math.cos(an), cy = Math.sin(an), L = e.L, go = easeOut(clamp(dt / 0.11, 0, 1)), out = clamp((dt - 0.5) / (e.life - 0.5), 0, 1);
    const open = 0.35 + 0.65 * easeOut(clamp((dt - 0.06) / 0.2, 0, 1)), reach = 1 - 0.75 * easeIn(out), W = Math.round(cx * L * 2 + 40), HB = Math.round(Math.abs(cy) * L * 2 + 30), up = 56;
    const x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - HB / 2 - up);
    skBlaze(q, x0, y0, W, HB + up, (x, y) => {
      const dx = x - e.x, dy = y - e.y, s = (dx * cx + dy * cy) / L;
      if (s < -reach || s > reach || (s + 1) / 2 > go) return 0;
      const n = -dx * cy + dy * cx, r = s / reach, th = 15 * open * (1 - r * r) * (1 - 0.45 * out) + 1, d = Math.abs(n + 5 * (1 - r * r)) / th;
      return d < 1 ? (e.cold ? 0.8 : 1) * (1 - 0.55 * d * d) * (1 - 0.72 * out) * (0.86 + 0.24 * hash2(Math.floor((s + 2) * 16 - dt * 9), 2, e.seed)) : 0;
    }, { len: 12 + 26 * clamp((dt - 0.08) / 0.25, 0, 1) * (1 - 0.5 * out), seed: e.seed, t, wind: 0, wisp: 0.75, pal: e.cold ? PF_VIOLET : undefined });
    // the edge itself, white while it is new
    const wk = 1 - clamp((dt - 0.1) / 0.3, 0, 1);
    if (wk > 0) for (let i = -L; i <= L; i++) {
      const s = i / L; if ((s + 1) / 2 > go || Math.abs(s) > 0.55 + 0.45 * wk) continue;
      const h = Math.max(1, Math.round(4 * (1 - s * s) * wk)), X = Math.round(e.x + cx * i), Y = Math.round(e.y + cy * i);
      q.fillStyle = e.cold ? CF_DUEL[3] : EMB[4]; q.fillRect(X, Y - h, 1, h * 2 + 1); q.fillStyle = '#ffffff'; q.fillRect(X, Y - (h >> 1), 1, (h >> 1) * 2 + 1);
    }
  },
  // a Mark going off: a ragged ring of violet flame torn outward from the enemy's middle, hollowing as it goes, its
  // tongues licking up (one body of flame: skBlaze, never a ball)
  cfBurst(q, e, u, dt, t) {
    if (!PF_VIOLET) return;
    const R = e.R * easeOut(clamp(dt / 0.2, 0, 1)), k = u < 0.2 ? 1 : 1 - (u - 0.2) / 0.8, hollow = clamp(dt / 0.35, 0.25, 0.75);
    if (k <= 0 || R < 2) return;
    skBlaze(q, Math.round(e.x - R - 12), Math.round(e.y - R - 44), Math.round(R * 2 + 24), Math.round(R * 2 + 56), (x, y) => {
      const an = Math.atan2(y - e.y, x - e.x), rag = 0.75 + 0.35 * hash2(Math.floor(an * 5 + 20), Math.floor(dt * 10), e.seed);
      const d = Math.hypot(x - e.x, (y - e.y) * 1.25) / (R * rag);
      return d < 1 && d > hollow ? k * 0.95 * (1 - Math.abs(d - (1 + hollow) / 2) / ((1 - hollow) / 2 + 0.01)) : 0;
    }, { len: 18 + 22 * k, seed: e.seed, t, wind: 0, wisp: 0.9, pal: PF_VIOLET });
  },
  // his X on each of them as the Marks go: two white cuts crossing, violet round them, opening out and gone
  cfCross(q, e, u) {
    const L = e.len * easeOut(clamp(u / 0.2, 0, 1)), k = 1 - u;
    for (const an of [-40, 40]) {
      const a = an * D2R, cx = Math.cos(a), cy = Math.sin(a);
      for (let i = -L / 2; i <= L / 2; i++) {
        const x = Math.round(e.x + cx * i), y = Math.round(e.y + cy * i);
        q.fillStyle = CF_DUEL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1);
        q.fillStyle = k > 0.5 ? '#ffffff' : CF_DUEL[3]; q.fillRect(x, y, 1, 1);
      }
    }
  },
});
})();
