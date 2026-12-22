'use strict';
// ASH'S SISTER (plan 69 section 3): her seven moves, as data and as keys. Her body is js/foes/sister.js, what the moves look like is
// js/foes/sister-fx.js. Not in the game yet: only tools/film.html and tools/sister.html load these.
//
// How her moves are built (2026-12-22, the user: "design her moves and make them amazing take inspo from hoyo games"). What was taken is
// method, from the Zenless Zone Zero team's own notes on Miyabi (hoyolab.com/article/35641363), and never anybody's move:
//   - a cut is 12 to 20 pictures long at 60 a second, never one
//   - before the big cut the pace breaks: she slows, stops dead, turns, and only then goes
//   - a fifth of that character's animation is how moves END, because that is where you see who she is. Every move here has an ending of its own
//   - effects have edges drawn like a comic's, and a sign that is hers alone: here, the sun and what comes off it
// The wait before a cut changes (holds); the last wind-up is always the same length, so it can be read.
//
//   sisThree  Three Cuts, and One More   Ash's first move done properly, then a cut he was never taught            ends: a curtsy
//   sisElbow  Elbow                      strolls in, elbow, leans on them, cuts her way round                      ends: walks off waving
//   sisRoof   Off the Roof               up out of the picture, lands on her own sun, kicks off it                 ends: dusts off her skirt
//   sisScarf  Made You Look              her scarf over their head, a look at them from below, and through it      ends: ties it again
//   sisCircle Full Circle                one lap round all of them, the fire stands up behind her                  ends: a skid, and a click of the sword
//   sisUp     Up                         under the guard, up into the air together, three meetings                 ends: lands walking
//   sisLight  First Light                she stops playing                                                         ends: daylight

const sisIs = u => !!u && u.kind === 'sister';
if (typeof sisPose === 'function') {          // (the rules' own check loads this file without her body)
  const P = sisPose, TAU2 = Math.PI * 2, PI = Math.PI;
  // ---------------------------------------------------------------- shared: the ways home
  P('push', [[-4, 7, 7], [9, -8], [-8, 10, 48], [-2.7, 0.1], 0.5, [10, -10, 50]]);
  P('flipA', [[0, 11, 5], [8, -3, 9, 8], [-4, 12, 60], [-2.4, 0.3], 0.3, [10, -8, 60]], { adv: 0.62, jy: 40, roll: -190 });
  P('flipB', [[0, 13, 2], [7, -7, 6, 3], [-8, 14, 66], [-2.4, 0.1], 0.2, [8, -14, 72]], { adv: 0.14, jy: 16, roll: -345 });
  P('land', [[-2, 8, 4], [11, -10], [-6, 14, 50], [-2.3, 0.1], 0.3, [8, -16, 66]], { adv: 0, roll: -360, face: 0.4 });
  P('land0', [[-2, 8, 4], [11, -10], [-6, 14, 50], [-2.3, 0.1], 0.3, [8, -16, 66]], { adv: 0, face: 0.4 });
  // ---------------------------------------------------------------- 1. Three Cuts, and One More: Ash's own cuts, taller, his shoulders turned further
  P('t1g', [[-6, 13, -4], [5, -11, 6], [-9, 7, 96], [-1.15, 1.78], 1.0]);
  P('t1c', [[7, 11, 7], [15, -7], [30, 4, 78], [-0.12, -0.04], -0.5]);
  P('t1f', [[9, 8, 9], [15, -7, 0, 3], [20, -8, 54], [-1.6, -0.5], -1.0]);
  P('t2g', [[-5, 8, 4], [11, -10], [-7, -5, 55], [-2.6, -0.2], -1.08]);
  P('t2c', [[7, 13, 4], [15, -6], [30, 7, 66], [-0.16, 0.15], 0.05]);
  P('t2f', [[8, 16, -3], [15, -3, 0, 5], [16, 14, 98], [0.35, 1.42], 0.7]);
  P('t3g', [[-3, 15, -3], [7, -7, 9], [1, 4, 112], [0, 2.24], 0.38]);
  P('t3k', [[-7, 12, -6], [6, -10, 6], [-13, 4, 105], [0, 3.03], 0.56]);
  P('t3c', [[9, 10, 8], [17, -6, 0, 2], [33, 3, 82], [0, -0.23], -0.28]);
  P('t3f', [[10, 7, 11], [17, -5, 0, 2], [26, 3, 66], [-0.25, -0.4], -0.45]);
  // the one more: she stands straight up and looks at him, the sword up on her shoulder; coils; a whole turn off the back foot; through
  P('t4s', [[-2, 15, -2], [5, -5], [2, 9, 72], [-2.7, 0.95], 0.1, [8, -9, 56]], { face: 0.9 });
  P('t4g', [[-7, 8, 2], [7, -11], [-11, 9, 60], [-2.75, 0.1], 1.15, [14, -9, 72]], { hd: 0 });
  P('t4a', [[0, 13, 3], [6, -5, 7, 3], [-2, 22, 66], [-1.5, 0.05], 0.4, [6, -16, 74]], { hd: -PI, jy: 9 });
  P('t4c', [[9, 10, 6], [17, -8, 0, 3], [32, 4, 70], [-0.1, 0], -0.55, [-6, -16, 84]], { hd: -TAU2 });
  P('t4f', [[11, 6, 9], [18, -9, 0, 4], [12, -16, 58], [-2.0, -0.12], -1.25, [2, 14, 66]], { hd: -TAU2 });
  P('t4h', [[11, 6, 9], [18, -9, 0, 4], [12, -16, 58], [-2.0, -0.12], -1.25, [2, 14, 66]]);
  P('curt', [[-3, 9, 11], [7, -11, 0, 2], [-16, 10, 66], [-2.8, 0.32], 0.35, [14, -13, 50]], { adv: 0, face: 1 });
  // (2026-12-23) the second try: through him and out the other side, up through him, down through him, and one more. Where she is comes from
  // SIS_PATH.three (sister-light.js), so nothing here says adv. fl 1 faces left, at him; fl 0 the other way
  const N = (n, o, x = {}) => P(n, o, Object.assign({ adv: 0 }, x));
  N('n0', [[-1, 15, -2], [6, -5], [19, 2, 60], [0, 1.32], 0.1, [7, 3, 52]], { face: 0.8 });          // (the sword up in front of her, watching it light)
  N('n0b', [[-1, 14.5, -1], [6, -5], [20, 2, 58], [0, 1.26], 0.1, [7, 2, 50]], { face: 0.7 });
  N('n1p', [[-7, 6, 9], [10, -13], [-13, 12, 46], [-2.8, 0.05], 0.95, [16, -6, 50]]);
  N('n1d', [[5, 7, 17], [17, -18, 2, 8], [-15, 12, 52], [-2.9, 0.05], 0.9, [18, -8, 62]]);
  N('n1c', [[8, 7, 13], [19, -12, 0, 4], [31, 5, 64], [-0.1, 0], -0.4, [-8, -14, 76]]);
  N('n1f', [[7, 6, 12], [18, -14, 0, 5], [6, -19, 60], [-2.3, 0.05], -1.3, [4, 15, 62]]);
  N('n1s', [[-7, 6, -8], [15, -9], [-13, 11, 40], [-2.7, -0.1], 0.7, [14, -14, 82]], { fl: 0 });          // (turned round, heels in)
  N('n2g', [[-6, 4, 11], [9, -12], [-14, 8, 30], [-2.7, -0.3], 0.95, [14, -8, 58]], { fl: 0 });
  N('n2c', [[7, 14, 2], [13, -9, 5, 9], [29, 6, 66], [-0.1, 0.25], 0.0, [-6, -12, 70]], { fl: 0 });
  N('n2f', [[5, 17, -7], [8, -12, 12, 3], [10, 6, 112], [0.2, 1.7], 0.6, [-10, -10, 74]], { fl: 0 });
  N('n2t', [[0, 11, 9], [8, 3, 15, 13], [-6, 11, 74], [-2.4, 0.5], 0.4, [9, -8, 56]], { fl: 0, roll: -170 });
  N('n3g', [[-3, 12, -9], [9, -8, 13, 6], [-13, 5, 104], [0, 2.95], 0.6, [10, -10, 88]], { roll: -360 });
  N('n3g0', [[-3, 12, -9], [9, -8, 13, 6], [-13, 5, 104], [0, 2.95], 0.6, [10, -10, 88]]);
  N('n3c', [[9, 10, 11], [14, -8, 4, 6], [31, 3, 76], [0, -0.25], -0.25, [-8, -12, 74]]);
  N('n3f', [[8, 3, 17], [19, -13], [25, 3, 34], [-0.15, -0.35], -0.4, [-13, -13, 60]]);
  N('n4s', [[-2, 15, -2], [5, -5], [-5, 11, 66], [-2.95, 0.55], 0.1, [8, -9, 56]], { face: 1 });          // (straight up, the sword on her shoulder, taking her time)
  N('n4t', [[-3, 14.5, -3], [6, -3], [-5, 11, 65], [-2.95, 0.5], 0.2, [10, -12, 60]], { face: 0.6 });
  N('n4g', [[-8, 5, 7], [9, -14], [-14, 11, 46], [-2.8, 0], 1.3, [16, -8, 60]]);
  N('n4a', [[2, 11, 6], [9, -9, 6, 8], [-4, 22, 60], [-1.5, 0.1], 0.5, [6, -16, 70]], { hd: -Math.PI });
  N('n4c', [[8, 12, 5], [16, -12, 4, 9], [32, 5, 68], [-0.1, 0.15], -0.5, [-8, -16, 80]], { hd: -TAU2 });
  N('n4f', [[4, 15, -5], [9, -14, 9, 4], [2, -18, 92], [-2.2, 0.7], -1.3, [4, 16, 76]], { hd: -TAU2 });
  N('n4f0', [[4, 15, -5], [9, -14, 9, 4], [2, -18, 92], [-2.2, 0.7], -1.3, [4, 16, 76]]);
  N('n4h', [[-2, 14, -11], [6, -9, 12, 5], [-8, 14, 78], [-2.5, 0.6], 0.2, [2, -20, 92]], { roll: -40 });          // (hung there in front of it, arms wide)
  N('n4r', [[0, 11, 8], [8, 2, 14, 12], [-6, 12, 66], [-2.4, 0.4], 0.3, [9, -8, 58]], { roll: -210 });
  N('n4q', [[0, 12, 3], [8, -6, 8, 4], [-8, 14, 66], [-2.4, 0.2], 0.2, [10, -12, 70]], { roll: -345 });
  N('n5l', [[-2, 6, 5], [12, -11], [-8, 14, 46], [-2.4, 0.1], 0.3, [10, -16, 66]], { roll: -360, face: 0.4 });
  N('n5m', [[-2, 6, 5], [12, -11], [-8, 14, 46], [-2.4, 0.1], 0.3, [10, -16, 66]], { face: 0.4 });
  N('n5c', [[-3, 14, -1], [6, -5], [13, 4, 50], [-0.05, 0.42], 0.15, [9, 5, 44]], { face: 0.55 });          // (the sword held out level with her face, like a candle)
  N('n5b', [[-5, 14, -6], [6, -5], [13, 4, 51], [-0.05, 0.42], 0.2, [6, 5, 46]], { face: 0.55 });          // (a breath in)
  N('n5p', [[3, 13, 10], [7, -7, 0, 3], [12, 4, 49], [-0.05, 0.42], 0.05, [4, 7, 44]], { face: 0.5 });          // (and out)
  // ---------------------------------------------------------------- 2. Elbow
  const wk = (n, adv, o) => P(n, o, { adv, face: 0.75 });
  wk('w1', 0.25, [[2, 14, 1], [9, -8, 0, 4], [-9, 8, 50], [-2.8, -0.2], 0.3, [-6, -7, 52]]);
  wk('w2', 0.5, [[2, 15, 0], [-7, 9, 5, 0], [-10, 8, 52], [-2.8, -0.1], 0.1, [-7, -7, 54]]);
  wk('w3', 0.75, [[2, 14, 1], [9, -8, 0, 4], [-9, 8, 50], [-2.8, -0.2], 0.3, [-6, -7, 52]]);
  P('elG', [[-4, 12, -2], [8, -8, 4], [6, 12, 70], [-2.2, 0.7], 0.6, [16, -4, 74]], { hx: -9 });
  P('elT', [[-7, 11, -9], [8, -10], [-15, 13, 78], [0.5, 1.2], 0.5, [10, -9, 60]], { hd: 2.5, hx: -16 });
  P('elL', [[-5, 14, -6], [9, -3, 0, 0], [6, 14, 58], [0.5, 1.35], 0.05, [9, -8, 60]], { hd: 2.2, hx: -15 });
  P('elW', [[2, 9, 4], [10, -9], [8, 16, 58], [0.9, 0.1], 0.9, [14, -10, 70]], { hd: 2.9, hx: -6 });
  P('elC', [[8, 9, 7], [17, -8, 0, 3], [33, 4, 74], [-0.1, 0.02], -0.5, [-8, -15, 86]], { hd: TAU2 });
  P('elF', [[9, 9, 5], [17, -7, 0, 4], [12, -14, 88], [-1.8, 0.7], -1.15, [2, 14, 60]], { hd: TAU2 });
  P('elH', [[9, 9, 5], [17, -7, 0, 4], [12, -14, 88], [-1.8, 0.7], -1.15, [2, 14, 60]]);
  // walks home with her back to them, the sword over her shoulder and one hand up
  const aw = (n, adv, o) => P(n, o, { adv, hd: PI * 0.88 });
  aw('b0', 1, [[0, 15, 0], [6, -6], [9, 8, 78], [-2.9, 0.75], 0, [2, -14, 60]]);
  aw('b1', 0.68, [[2, 14, 1], [9, -8, 0, 4], [9, 8, 78], [-2.9, 0.75], 0.1, [2, -16, 104]]);
  aw('b2', 0.36, [[2, 15, 1], [-7, 9, 5, 0], [9, 8, 79], [-2.9, 0.75], -0.1, [2, -20, 102]]);
  aw('b3', 0.05, [[2, 14, 1], [9, -8, 0, 4], [9, 8, 78], [-2.9, 0.75], 0.1, [2, -14, 104]]);
  // ---------------------------------------------------------------- 3. Off the Roof
  P('rfD', [[-1, 5, 7], [8, -7], [-9, 10, 40], [-2.7, 0.2], 0.4, [-6, -12, 42]], { adv: 0, face: 0.4 });
  P('rfU', [[2, 17, 1], [2, -5, 2, 0], [4, 8, 108], [0, 1.4], 0, [4, -8, 108]], { adv: 0.12, jy: 60, face: 0.4 });
  P('rfG', [[2, 15, 1], [4, -4, 5, 6], [2, 9, 104], [-0.4, 1.4], 0, [6, -8, 90]], { adv: 0.4, jy: 350, roll: 0 });
  P('rfT', [[0, 9, 9], [7, 3, 10, 9], [6, 9, 66], [-2.2, 0.4], 0.2, [10, -8, 60]], { adv: 0.46, jy: 262, roll: 80 });
  P('rfS', [[0, 8, 5], [5, -5], [-8, 10, 74], [-2.4, 0.9], 0.5, [10, -8, 60]], { adv: 0.42, jy: 168, roll: 122 });          // (crouched on her own sun, which stands on its edge behind her)
  P('rfK', [[2, 16, 4], [2, -9, 3, 6], [-5, 4, 108], [0, 2.7], 0.3], { adv: 0.62, jy: 110, roll: 60 });
  P('rfC', [[7, 9, 9], [15, -10, 0, 5], [31, 3, 74], [0, -0.35], -0.3], { jy: 0, roll: 0 });
  P('rfL', [[5, 3, 10], [14, -11], [25, 4, 44], [-0.1, -0.5], -0.4, [6, -20, 46]]);
  P('dust', [[-1, 14, 4], [5, -5], [-8, 12, 52], [-2.6, -0.2], 0.2, [7, -7, 40]], { adv: 0, face: 1 });
  P('dustB', [[-1, 14, 5], [5, -5], [-8, 12, 52], [-2.6, -0.2], 0.2, [1, -11, 38]], { adv: 0, face: 1 });
  // ---------------------------------------------------------------- 4. Made You Look
  P('scP', [[-2, 14, -3], [6, -6], [-7, 9, 48], [-2.7, -0.3], -0.3, [8, -3, 88]], { adv: 0, face: 0.7 });
  P('scW', [[-6, 12, -6], [6, -10, 5], [-7, 9, 50], [-2.7, -0.2], -0.9, [-14, -14, 92]], { adv: 0, face: 0.4, ns: 1 });
  P('scT', [[6, 12, 6], [14, -8, 0, 3], [-10, 10, 54], [-2.8, 0], 0.8, [26, -6, 88]], { adv: 0.04, ns: 1 });
  P('scR', [[3, 9, 12], [15, -15, 0, 7], [-13, 9, 56], [-2.95, 0.05], 0.55, [17, -9, 70]], { ns: 1, jy: 2 });
  P('scL', [[-2, 13, 9], [7, -8], [-10, 6, 52], [-2.9, 0.15], 0.1, [-8, -6, 52]], { ns: 1, face: 0.8, hx: 4 });          // (bent forward, both hands behind her, looking up at them)
  P('scL2', [[-3, 13, 10], [7, -8, 0, 5], [-10, 6, 53], [-2.9, 0.2], -0.1, [-8, -6, 53]], { ns: 1, face: 0.8, hx: 4 });
  P('scG', [[-8, 7, 3], [6, -13], [-12, 8, 62], [-2.9, 0.1], 1.1, [14, -9, 70]], { ns: 1 });
  P('scC', [[8, 9, 7], [17, -8, 0, 3], [32, 5, 86], [-0.12, 0.05], -0.5, [-6, -15, 80]], { ns: 1 });
  P('scF', [[11, 9, 6], [18, -7, 0, 4], [10, -14, 92], [-2.1, 0.45], -1.25, [2, 14, 62]], { ns: 1 });
  P('scH', [[-2, 14, -2], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [8, -5, 104]], { adv: 0, face: 1, ns: 1 });          // (home, a hand up: half of it comes back to her)
  P('scN', [[0, 14, 2], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [7, -2, 80]], { adv: 0, face: 1, ns: 0 });
  // ---------------------------------------------------------------- 5. Full Circle (where she is: sisLap; which way she faces is taken from it)
  P('ccR', [[-3, 7, 9], [9, -10], [-10, 14, 42], [-2.6, -0.35], 0.6, [12, -9, 56]], { adv: 0 });
  P('ccA', [[4, 9, 12], [15, -14, 0, 8], [-6, 21, 48], [-2.1, -0.3], 0.55, [16, -10, 70]], { jy: 1 });
  P('ccB', [[4, 10, 12], [-12, 13, 9, 0], [-6, 21, 49], [-2.1, -0.3], 0.35, [2, -13, 62]], { jy: 2 });
  P('ccG', [[2, 9, 10], [12, -12, 4, 4], [-8, 14, 70], [-1.9, 0.5], 1.0, [14, -10, 70]], { jy: 2 });
  P('ccC', [[6, 9, 9], [16, -12, 0, 5], [12, 27, 68], [1.1, 0], -0.1, [4, -15, 74]]);
  P('ccF', [[7, 9, 9], [-10, 13, 6, 0], [24, 8, 80], [-0.4, 0.5], -0.8, [-6, -14, 70]]);
  P('ccS', [[-8, 6, -7], [14, -9], [-7, 18, 44], [-2.0, -0.3], 0.5, [14, -16, 84]]);          // (heels in)
  P('ccE', [[-1, 14, -2], [5, -5], [10, 10, 62], [-1.4, 1.2], 0, [7, -8, 58]], { face: 0.8 });
  // ---------------------------------------------------------------- 6. Up
  P('upD', [[-7, 3, -9], [18, -9], [-11, 10, 36], [-2.85, 0.1], 0.6, [-10, -14, 44]], { hx: -4 });          // (sliding in on one leg, nearly sitting)
  P('upG', [[-4, 4, 4], [11, -10], [-9, 6, 38], [-2.9, -0.2], 0.8, [14, -9, 56]], { hx: -6 });
  P('upC', [[6, 14, 2], [12, -8, 0, 5], [30, 4, 78], [-0.05, 0.35], -0.5, [-6, -9, 60]], { hx: -6 });
  P('upF', [[4, 17, -5], [6, -8, 8, 3], [10, 6, 112], [0, 1.75], -0.2, [-6, -10, 58]], { jy: 46, hx: -4 });
  P('upK', [[-2, 12, 5], [8, 0, 11, 8], [-10, 9, 92], [-1.0, 1.9], 0.9, [12, -9, 70]], { jy: 66, hx: -2, hd: -PI });
  P('upC2', [[6, 13, 6], [12, -8, 7, 3], [31, 4, 72], [-0.1, -0.05], -0.5, [-7, -14, 82]], { jy: 68, hx: -2, hd: -TAU2 });
  P('upF2', [[7, 12, 6], [10, -8, 8, 5], [14, -12, 56], [-1.8, -0.5], -1.1, [2, 12, 70]], { jy: 70, hx: -2, hd: -TAU2 });
  P('upF2z', [[7, 12, 6], [10, -8, 8, 5], [14, -12, 56], [-1.8, -0.5], -1.1, [2, 12, 70]], { jy: 70, hx: -2 });
  P('upK3', [[-5, 13, -7], [10, -4, 11, 8], [-9, 3, 110], [0, 2.8], 0.4], { jy: 84, hx: -2 });
  P('upC3', [[7, 11, 9], [12, -9, 6, 4], [32, 3, 76], [0, -0.2], -0.3], { jy: 72, hx: -2 });
  P('upF3', [[8, 9, 10], [11, -9, 8, 5], [24, 3, 58], [-0.2, -0.6], -0.45], { jy: 60, hx: -2 });
  P('upB', [[-4, 12, -8], [17, -2, 14, 6], [-8, 14, 74], [-2.2, 0.6], 0.3, [-6, -16, 82]], { jy: 58, hx: -4 });          // (both feet against them)
  P('upA', [[0, 11, 5], [7, -2, 9, 9], [-6, 13, 62], [-2.4, 0.3], 0.3, [9, -9, 60]], { adv: 0.55, jy: 78, roll: -200 });
  P('upW', [[2, 14, 1], [10, -8, 0, 4], [-9, 9, 52], [-2.8, -0.1], 0.3, [8, -9, 58]], { adv: 0.2, roll: -360, face: 0.7 });
  P('upW0', [[2, 14, 1], [10, -8, 0, 4], [-9, 9, 52], [-2.8, -0.1], 0.3, [8, -9, 58]], { adv: 0.2, face: 0.7 });
  P('upW1', [[2, 15, 0], [-7, 9, 5, 0], [-9, 9, 52], [-2.8, -0.1], 0.1, [-4, -11, 60]], { adv: 0.1, face: 0.8 });
  // ---------------------------------------------------------------- 7. First Light
  P('flA', [[0, 15, -1], [4, -4], [11, 5, 66], [-0.6, -0.9], 0, [9, -2, 68]], { adv: 0, face: 1 });          // (both hands on it, for once)
  P('flB', [[1, 15, 1], [4, -5], [12, 3, 84], [0, 1.5], 0, [12, -1, 78]], { adv: 0, face: 0.6 });
  P('flC', [[-4, 11, 1], [9, -13], [-6, 9, 72], [-2.6, 0.12], 0.8, [2, 5, 72]], { adv: 0 });
  P('flD', [[-9, 8, 3], [8, -16], [-12, 8, 66], [-3.05, 0.02], 1.1, [-5, 2, 68]], { adv: 0 });
  P('flE', [[-10, 7, 4], [8, -16], [-13, 8, 64], [-3.1, 0], 1.18, [-6, 2, 66]], { adv: 0 });
  P('flG', [[8, 6, 14], [19, -17, 0, 6], [-8, 12, 64], [-2.7, 0], 0.9, [2, 2, 66]], { adv: 1 });
  P('flT', [[10, 7, 11], [20, -16, 0, 6], [24, 20, 70], [0.9, 0], 0.1, [14, 6, 70]], { adv: 1 });
  P('flU', [[11, 6, 10], [20, -14, 0, 5], [33, 0, 70], [-0.3, 0], -0.6, [24, -6, 68]], { adv: 1 });
  P('flV', [[12, 6, 9], [20, -12, 0, 4], [12, -18, 66], [-2.2, 0.1], -1.3, [8, -12, 66]], { adv: 1 });
  P('flW', [[10, 6, 6], [18, -12], [6, -17, 60], [-2.5, 0], -1.2, [0, -12, 60]], { adv: 1 });
  P('flX', [[0, 15, 0], [5, -5], [-6, 9, 46], [-2.75, -0.42], 0.1, [7, -8, 58]], { adv: 1, face: 0.6 });
}

// ---------------------------------------------------------------- the waits
// b.holds: how much later than written this blow (and what follows) comes; one of them each time, never the same twice running
function sisPlan(F, a) {
  const u = a.actor, mem = u.mem = u.mem || {}; let add = 0;
  a.blows.forEach((b, i) => { const H = b.def.holds; if (H) { const key = a.id + i, L = H.map((_, j) => j).filter(j => H.length < 2 || j !== (mem.sisHold || {})[key]); const j = u.sisHold != null ? Math.min(u.sisHold, H.length - 1) : L[Math.floor(F.rng() * L.length)]; (mem.sisHold = mem.sisHold || {})[key] = j; add += H[j]; b.hold = H[j]; } b.L += add; b.tgt = b.tgt || a.target; });
}
// Full Circle: one blow for each who is standing, in the order she comes to them. First Light: the same, nearest first
function sisLapPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => q.y - p.y || q.x - p.x); a.blows = a.blows.slice(0, H.length); a.blows.forEach((b, i) => { b.i = i; b.tgt = H[i]; }); a.target = H[0]; sisLapTimes(a);
}
function sisLightPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => q.x - p.x || q.y - p.y); a.blows = a.blows.slice(0, H.length); a.blows.forEach((b, i) => { b.i = i; b.tgt = H[i]; }); a.target = H[0];
}
// the lap: right round them, out of the front and back up behind. { x, y, hd } at T
const SIS_LAP = { start: 0.5, end: 2.9 };
function sisLapPts(a) {
  if (a._lap) return a._lap; const H = a.blows.map(b => b.tgt || a.target), xs = H.map(h => h.x), ys = H.map(h => h.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return (a._lap = { cx, cy, rx: (Math.max(...xs) - Math.min(...xs)) / 2 + 46, ry: Math.min(46, (Math.max(...ys) - Math.min(...ys)) / 2 + 24) });
}
// she starts at the right of them, comes down in front (nearer us), round the left and back behind: angle 0 at the right, a quarter turn at the front
const sisLapAng = (a, T) => { const s = clamp((T - a.t0 - SIS_LAP.start) / (SIS_LAP.end - SIS_LAP.start), 0, 1), k = s < 0.12 ? s * s / 0.24 : s > 0.86 ? 1 - (1 - s) * (1 - s) / 0.28 : s - 0.06; return clamp(k / 1.0 * (1 / 0.87), 0, 1.03) * Math.PI * 2 * 0.965; };
function sisLapAt(a, T) {
  const L = sisLapPts(a), A = sisLapAng(a, T), u = a.actor, w = smooth(clamp((T - a.t0 - 0.18) / 0.34, 0, 1)), x = L.cx + Math.cos(A) * L.rx, y = L.cy + Math.sin(A) * L.ry;
  return { x: lerp(u.x, x, w), y: lerp(u.y, y, w), A, w };
}
function sisLapTimes(a) {
  const L = sisLapPts(a), n = a.blows.length, dt = 0.01;
  const when = h => { let best = 1e9, at = 0; for (let T = a.t0 + SIS_LAP.start + 0.25; T < a.t0 + SIS_LAP.end - 0.2; T += dt) { const p = sisLapAt(a, T), d = Math.hypot(p.x - h.x, (p.y - h.y) * 1.5); if (d < best) { best = d; at = T; } } return at; };
  void L; const W = a.blows.map(b => ({ h: b.tgt, t: when(b.tgt) })).sort((p, q) => p.t - q.t); let last = -9;
  a.blows.forEach((b, i) => { b.tgt = W[i].h; b.L = Math.max(W[i].t, last + 0.45); last = b.L; }); a.target = a.blows[0].tgt; void n;
}

// ---------------------------------------------------------------- the moves
const SIS_FLIP = T => [[T, 'push', 0.14], [T + 0.2, 'flipA', 0.2, 'lin'], [T + 0.38, 'flipB', 0.18, 'lin'], [T + 0.46, 'land', 0.08, 'lin'], [T + 0.46, 'land0', 0]];
const SIS_RUN = [[-0.0, 'runA', 0]];
void SIS_RUN;
Object.assign(MOVES, {
  sisThree: {
    name: 'Three Cuts, and One More', who: 'sister', reach: 43, delay: 1.2, plan: sisPlan, sis: 'three',
    lead: [[0.14, 'up', 0.14], [0.36, 'n0', 0.2], [0.8, 'n0b', 0.44, 'lin'], [0.94, 'n1p', 0.14, 'out'], [1.02, 'n1p', 0], [1.12, 'n1d', 0.1, 'in']],
    blows: [
      { at: 1.42, input: 'guard', wt: 6, str: 0.5, wind: -0.18, sfx: 'rvSwish', keys: [[-0.13, 'n1d', 0], [0, 'n1c', 0.13, 'in'], [0.09, 'n1f', 0.09, 'out'], [0.2, 'n1f', 0], [0.34, 'n1s', 0.14]] },
      { at: 2.06, input: 'guard', wt: 6, str: 0.5, wind: -0.18, sfx: 'rvSwish', keys: [[-0.2, 'n2g', 0.1], [-0.13, 'n2g', 0], [0, 'n2c', 0.13, 'in'], [0.12, 'n2f', 0.12, 'out'], [0.24, 'n2t', 0.12, 'lin'], [0.37, 'n3g', 0.13, 'lin'], [0.37, 'n3g0', 0]] },
      { at: 2.7, input: 'guard', wt: 8, str: 0.7, wind: -0.2, sfx: 'rvSwish', keys: [[-0.13, 'n3g0', 0], [0, 'n3c', 0.13, 'in'], [0.07, 'n3f', 0.07, 'out'], [0.5, 'n3f', 0]] },
      { at: 4.0, input: 'guard', wt: 12, str: 1.1, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.3, 0.6], big: true, keys: [[-0.62, 'n4s', 0.18], [-0.46, 'n4t', 0.16], [-0.3, 'n4g', 0.14, 'out'], [-0.2, 'n4g', 0], [-0.1, 'n4a', 0.1, 'lin'], [0, 'n4c', 0.1, 'lin'], [0.12, 'n4f', 0.12, 'out'], [0.12, 'n4f0', 0]] }],
    tail: [[0.4, 'n4h', 0.26, 'out'], [0.58, 'n4h', 0], [0.82, 'n4r', 0.24, 'in'], [1.04, 'n4q', 0.22, 'lin'], [1.14, 'n5l', 0.1, 'lin'], [1.14, 'n5m', 0], [1.36, 'n5c', 0.2], [1.6, 'n5c', 0], [1.78, 'n5b', 0.18], [1.86, 'n5p', 0.08, 'out'], [2.06, 'n5p', 0], [2.26, 'up', 0.2], [2.38, 'idle', 0.12]], end: 2.42,
  },
  sisElbow: {
    name: 'Elbow', who: 'sister', reach: 43, delay: 1.1, plan: sisPlan, sis: 'elbow',
    lead: [[0.16, 'up', 0.16], [0.42, 'w1', 0.26, 'lin'], [0.68, 'w2', 0.26, 'lin'], [0.94, 'w3', 0.26, 'lin'], [1.16, 'elG', 0.2]],
    blows: [
      { at: 1.34, input: 'guard', wt: 4, str: 0.3, wind: -0.16, sfx: 'rvSwish', body: true, keys: [[-0.12, 'elG', 0], [0, 'elT', 0.12, 'in'], [0.16, 'elL', 0.16, 'out']] },
      { at: 1.84, input: 'guard', wt: 9, str: 1.0, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.35], big: true, keys: [[-0.17, 'elW', 0.15], [0, 'elC', 0.17, 'in'], [0.13, 'elF', 0.13, 'out'], [0.13, 'elH', 0]] }],
    tail: [[0.34, 'elH', 0], [0.56, 'b0', 0.22], [0.84, 'b1', 0.28, 'lin'], [1.12, 'b2', 0.28, 'lin'], [1.4, 'b3', 0.28, 'lin'], [1.62, 'up', 0.22], [1.74, 'idle', 0.12]], end: 1.78,
  },
  sisRoof: {
    name: 'Off the Roof', who: 'sister', reach: 41, delay: 1.2, plan: sisPlan, sis: 'roof',
    lead: [[0.12, 'up', 0.12], [0.4, 'rfD', 0.24], [0.5, 'rfD', 0], [0.6, 'rfU', 0.1, 'out'], [0.92, 'rfG', 0.32, 'lin']],
    blows: [{ at: 2.2, input: 'guard', wt: 12, str: 1.35, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.4, 0.8], big: true, burst: true, keys: [[-0.86, 'rfG', 0], [-0.62, 'rfT', 0.24, 'lin'], [-0.42, 'rfS', 0.2, 'out'], [-0.2, 'rfS', 0], [-0.1, 'rfK', 0.1, 'in'], [0, 'rfC', 0.1, 'lin'], [0.12, 'rfL', 0.12, 'out']] }],
    tail: [[0.5, 'rfL', 0], ...SIS_FLIP(0.66), [1.24, 'dust', 0.14], [1.36, 'dustB', 0.1], [1.48, 'dust', 0.1], [1.6, 'dustB', 0.1], [1.82, 'up', 0.2], [1.94, 'idle', 0.12]], end: 1.98,
  },
  sisScarf: {
    name: 'Made You Look', who: 'sister', reach: 43, delay: 1.2, plan: sisPlan, sis: 'scarf',
    lead: [[0.14, 'up', 0.14], [0.34, 'scP', 0.2], [0.56, 'scW', 0.2], [0.68, 'scT', 0.12, 'in'], [0.78, 'scT', 0], [1.12, 'scR', 0.34, 'in'], [1.28, 'scL', 0.16, 'out']],
    blows: [{ at: 2.05, input: 'guard', wt: 10, str: 1.2, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.4, 0.8], big: true, keys: [[-0.56, 'scL2', 0.2], [-0.46, 'scL', 0.1], [-0.2, 'scG', 0.18], [-0.15, 'scG', 0], [0, 'scC', 0.15, 'in'], [0.13, 'scF', 0.13, 'out']] }],
    tail: [[0.44, 'scF', 0], ...[[0.58, 'push', 0.14], [0.78, 'flipA', 0.2, 'lin'], [0.96, 'flipB', 0.18, 'lin'], [1.04, 'land', 0.08, 'lin'], [1.04, 'land0', 0]].map(k => [k[0], k[1] + 'N', k[2], k[3]]), [1.2, 'scH', 0.16], [1.44, 'scH', 0], [1.6, 'scN', 0.14], [1.84, 'scN', 0], [2.0, 'up', 0.16], [2.1, 'idle', 0.1]], end: 2.12,
  },
  sisCircle: {
    name: 'Full Circle', who: 'sister', reach: 40, delay: 1.3, plan: sisLapPlan, sis: 'circle', spread: 'row', walks: true,
    lead: [[0.14, 'ccR', 0.14], [0.22, 'ccR', 0], [0.36, 'ccA', 0.14, 'in'], [0.5, 'ccB', 0.14, 'lin'], [0.64, 'ccA', 0.14, 'lin'], [0.78, 'ccB', 0.14, 'lin']],
    blows: [0, 1, 2].map(i => ({ at: 1.2 + i * 0.5, input: 'guard', wt: 7, str: 0.8, wind: -0.16, sfx: 'rvSwish', keys: [[-0.13, 'ccG', 0.14], [0, 'ccC', 0.13, 'in'], [0.1, 'ccF', 0.1, 'out'], [0.24, 'ccA', 0.12, 'lin']] })),
    tail: [[0.36, 'ccB', 0.12, 'lin'], [0.5, 'ccA', 0.14, 'lin'], [0.62, 'ccB', 0.12, 'lin'], [0.74, 'ccS', 0.12, 'out'], [1.1, 'ccS', 0], [1.34, 'ccE', 0.22, 'out'], [1.7, 'ccE', 0], [1.98, 'up', 0.28], [2.1, 'idle', 0.12]], end: 2.14,
  },
  sisUp: {
    name: 'Up', who: 'sister', reach: 41, delay: 1.2, plan: sisPlan, sis: 'up',
    lead: [[0.12, 'bounce', 0.12], [0.22, 'push2', 0.1], [0.36, 'r1', 0.14, 'in'], [0.5, 'r2', 0.14, 'lin'], [0.64, 'r3', 0.14, 'lin'], [0.86, 'upD', 0.2, 'lin']],
    blows: [
      { at: 1.22, input: 'guard', wt: 7, str: 0.6, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.3], keys: [[-0.26, 'upD', 0], [-0.14, 'upG', 0.12], [0, 'upC', 0.14, 'in'], [0.2, 'upF', 0.2, 'out']] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.5, wind: -0.2, sfx: 'rvSwish', keys: [[-0.14, 'upK', 0.2, 'lin'], [0, 'upC2', 0.14, 'in'], [0.11, 'upF2', 0.11, 'out'], [0.11, 'upF2z', 0]] },
      { at: 2.5, input: 'guard', wt: 11, str: 1.0, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.25], big: true, keys: [[-0.15, 'upK3', 0.3], [0, 'upC3', 0.15, 'in'], [0.1, 'upF3', 0.1, 'out']] }],
    tail: [[0.2, 'upB', 0.1], [0.48, 'upA', 0.28, 'out'], [0.78, 'upW', 0.3, 'in'], [0.78, 'upW0', 0], [1.0, 'upW1', 0.22, 'lin'], [1.2, 'up', 0.2], [1.32, 'idle', 0.12]], end: 1.4,
  },
  sisLight: {
    name: 'First Light', who: 'sister', reach: 40, delay: 1.6, plan: sisLightPlan, sis: 'light', spread: 'row', ult: true, walks: true,
    lead: [[0.3, 'up', 0.3], [0.8, 'flA', 0.4], [1.2, 'flA', 0], [1.6, 'flB', 0.4], [1.95, 'flB', 0], [2.35, 'flC', 0.4], [2.75, 'flD', 0.4], [3.6, 'flE', 0.85]],
    blows: [0, 1, 2].map(i => ({ at: 4.0 + i * 0.45, input: 'guard', wt: i === 2 ? 15 : 11, str: i === 2 ? 1.2 : 0.9, wind: -0.3, sfx: 'rvHeavy', big: true, keys: i === 0 ? [[-0.24, 'flG', 0.16, 'in'], [0, 'flT', 0.2, 'in'], [0.2, 'flU', 0.2, 'lin']] : [[0, i === 1 ? 'flU' : 'flV', 0.2, 'in'], [0.2, i === 1 ? 'flU' : 'flV', 0]] })),
    tail: [[0.3, 'flW', 0.3, 'out'], [1.1, 'flW', 0], [1.6, 'flX', 0.5], [2.4, 'flX', 0], [3.0, 'home', 0.6]], end: 3.1,
  },
});
if (typeof SIS_POSES !== 'undefined') { // the same ways home without her scarf; a start for a dash; three strides
  const N = o => Object.assign({}, o, { ns: 1 }), S = SIS_POSES; for (const n of ['push', 'flipA', 'flipB', 'land', 'land0']) S[n + 'N'] = N(S[n]);
  S.push2 = Object.assign({}, S.push, { adv: 0 }); S.r1 = Object.assign({}, S.runA, { adv: 0.24 }); S.r2 = Object.assign({}, S.runB, { adv: 0.52 }); S.r3 = Object.assign({}, S.runA, { adv: 0.78 });
}

KITS.sister = { name: 'Ash\'s Sister', art: 'sister', boss: true, hp: 15000, stats: { str: 60, mag: 60, def: 20, res: 20, spd: 42, eva: 4 }, stagger: 60, weak: [], resist: ['fire'], immune: ['burn', 'stun', 'sleep'],
  moves: ['sisThree', 'sisElbow', 'sisRoof', 'sisScarf', 'sisCircle', 'sisUp', 'sisLight'],
  ai(F, u) { const m = u.mem, L = ['sisThree', 'sisElbow', 'sisRoof', 'sisScarf', 'sisUp'].concat(F.living('hero').length > 1 ? ['sisCircle'] : []).filter(id => id !== m.last && id !== m.last2); if (u.hp <= u.hpMax / 4 && !m.light) { m.light = true; return 'sisLight'; } m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)]); } };
FIGHTS.sister = { name: 'Ash\'s Sister', field: 'woundin', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sister', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.sisterAct = withParty(FIGHTS.sister, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
