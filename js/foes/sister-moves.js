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
//   sisThree  Three Cuts, and One More   through him, up through him, down through him, and the sun comes up         ends: blows the sword out
//   sisElbow  Elbow                      skips round him, elbow, leans on him, and round in a wheel of flame         ends: walks home waving
//   sisRoof   Off the Roof               the brightest star is her, upside down on a sun of her own; a comet         ends: dusts her skirt, and a star lands on her
//   sisScarf  Made You Look              her scarf over their head; she is behind them; it is a bird of fire         ends: the bird sits on her head, and is a scarf
//   sisCircle Full Circle                two or three times round, a wall of fire higher each time, a sun in it      ends: a tap of the sword and it is all out
//   sisUp     Up                         under the guard and up, round and round them, into the stars; and down      ends: down the stairs she makes, and a curtsy
//   sisLight  First Light                a whole night: the dark, a lake, the sky under it, one line; and it is morning ends: a stretch, and a hop home
// Where she is, how she is turned, the dark, the camera and the moments of each: sister-light.js (the first, and how it works), sister-suns.js (the rest), sister-dawn.js (First Light)

const sisIs = u => !!u && (u.kind === 'sister' || u.kind === 'sister1' || u.kind === 'lastsis');          // (sister1: the first spar, sister-spar-moves.js)
if (typeof sisPose === 'function') {          // (the rules' own check loads this file without her body)
  const P = sisPose, TAU2 = Math.PI * 2, PI = Math.PI;
  // ---------------------------------------------------------------- shared: the ways home
  P('push', [[-4, 7, 7], [9, -8], [-8, 10, 48], [-2.7, 0.1], 0.5, [10, -10, 50]]);
  P('land', [[-2, 8, 4], [11, -10], [-6, 14, 50], [-2.3, 0.1], 0.3, [8, -16, 66]], { adv: 0, roll: -360, face: 0.4 });
  // ---------------------------------------------------------------- 1. Three Cuts, and One More: Ash's own cuts, taller, his shoulders turned further
  // the one more: she stands straight up and looks at him, the sword up on her shoulder; coils; a whole turn off the back foot; through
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
  // ---------------------------------------------------------------- 2. Elbow (where she is and how she is turned: sister-suns.js)
  const sk = (n, o, x) => N(n, o, Object.assign({ face: 0.7 }, x));          // skipping, the sword on her shoulder
  sk('eS1', [[1, 13, 2], [9, -8, 0, 5], [-5, 11, 65], [-2.95, 0.5], 0.2, [-6, -9, 50]]);
  sk('eS2', [[1, 16, -1], [5, -5, 10, 3], [-5, 11, 68], [-2.95, 0.62], 0, [8, -10, 66]], { jy: 10 });
  sk('eS3', [[1, 13, 2], [-8, 9, 5, 0], [-5, 11, 65], [-2.95, 0.5], -0.1, [9, -9, 58]]);
  sk('eS4', [[1, 16, -1], [-4, 5, 3, 10], [-5, 11, 68], [-2.95, 0.62], 0.1, [-7, -10, 54]], { jy: 10 });
  N('eP', [[-2, 12, 12], [7, -7, 0, 4], [-10, 7, 48], [-2.8, -0.25], 0, [-8, -7, 48]], { face: 0.5 });          // (bent forward to look up at them, both hands behind her)
  N('eT', [[0, 15, -1], [4, -3, 6, 2], [-9, 9, 50], [-2.7, -0.2], 0.1, [6, -12, 72]], { jy: 3 });          // (slips round them on her toes)
  N('eG', [[5, 11, 9], [9, -4], [6, 9, 60], [0.5, 1.2], -0.2, [12, -9, 56]], { face: 0.4 });          // (leaning away first)
  N('eE', [[-9, 8, -13], [9, -8], [-5, 12, 63], [0.5, 1.25], 0.7, [12, -9, 62]], { face: 0.4 });          // (and back into them, elbow and all)
  N('eL', [[-6, 14, -8], [8, 1, 0, 0], [5, 8, 57], [0.5, 1.42], 0.05, [8, -3, 57]], { face: 0.7 });          // (stays there, one ankle over the other, arms folded round the sword)
  N('eL2', [[-6, 14, -10], [9, 1, 3, 0], [5, 8, 58], [0.5, 1.45], 0.05, [8, -3, 58]], { face: 0.9 });
  N('eW', [[-2, 4, 11], [11, -11], [-11, 12, 34], [-2.7, -0.1], 0.9, [14, -9, 50]], { face: 0 });          // (drops)
  N('eR', [[4, 6, 14], [15, -14, 0, 6], [-13, 13, 42], [-2.5, 0], 0.9, [16, -10, 60]], { face: 0 });          // (round them, the blade out behind)
  N('eC', [[7, 7, 11], [18, -13, 0, 4], [16, -20, 58], [-1.5, 0.05], -0.7, [-8, -14, 74]], { face: 0, fl: 0 });          // (through)
  N('eF', [[4, 5, 10], [18, -15, 0, 3], [3, 21, 56], [1.9, 0.12], 1.0, [14, -14, 70]], { face: 0, fl: 0 });
  N('eH', [[-3, 5, 3], [15, -12], [-10, 17, 54], [2.6, 0.16], 1.0, [15, -13, 78]], { face: 0.2, fl: 0 });          // (heels in, her back to them, the sword out behind her)
  // walks home without looking round, the sword over her shoulder and one hand up
  const aw = (n, o) => N(n, o, { fl: 0 });
  aw('b0', [[0, 15, 0], [6, -6], [-5, 11, 66], [-2.95, 0.55], 0, [6, -12, 62]]);
  aw('b1', [[2, 14, 1], [9, -8, 0, 4], [-5, 11, 65], [-2.95, 0.55], 0.1, [2, -14, 104]]);
  aw('b2', [[2, 15, 1], [-7, 9, 5, 0], [-5, 11, 66], [-2.95, 0.55], -0.1, [2, -19, 101]]);
  aw('b3', [[2, 14, 1], [9, -8, 0, 4], [-5, 11, 65], [-2.95, 0.55], 0.1, [2, -13, 104]]);
  // ---------------------------------------------------------------- 3. Off the Roof
  N('oG', [[0, 15, -5], [4, -4], [-6, 9, 46], [-2.75, -0.42], 0.1, [11, -4, 82]], { face: 0.7 });          // (a hand over her eyes: how high is that?)
  N('oD', [[-1, 4, 9], [9, -8], [-10, 11, 36], [-2.7, 0.2], 0.4, [-8, -13, 40]], { face: 0.4 });
  N('oU', [[2, 17, 1], [2, -5, 2, 0], [4, 8, 108], [0, 1.4], 0, [4, -8, 108]], { face: 0.4 });
  N('oF', [[2, 16, 2], [7, -8, 9, 13], [24, 6, 44], [0, -0.6], 0, [-9, -17, 78]], { roll: 24, face: 1 });          // (on her way: the point of her sword first, looking right at us, the rest of her streaming out behind)
  N('oF2', [[0, 16, -2], [10, -6, 15, 4], [15, 17, 78], [0.7, 0.8], 0, [-6, -19, 74]], { roll: 10, face: 1 });          // (and near enough: arms wide, up with it)
  N('oV', [[-3, 14, -8], [11, -7, 14, 5], [-2, 9, 106], [0.2, 2.3], 0.3, [6, -15, 90]], { roll: -4, face: 1 });
  N('oC', [[8, 6, 14], [18, -13, 0, 4], [30, 3, 58], [0, -0.5], -0.35, [-12, -14, 72]]);
  N('oL', [[7, 2, 16], [19, -14], [25, 4, 32], [0, -0.5], -0.4, [2, -20, 50]]);          // (low, the sword in the floor)
  N('oL2', [[4, 4, 11], [18, -13], [24, 4, 37], [0, -0.55], -0.2, [2, -18, 56]]);
  N('oW', [[1, 12, 3], [13, -10], [15, 13, 40], [0, -0.9], -0.1, [-4, -18, 66]], { face: 0.7 });          // (up, one arm out, watching where it goes)
  N('oP', [[-4, 7, 7], [9, -8], [-8, 10, 48], [-2.7, 0.1], 0.5, [10, -10, 50]]);
  P('dust', [[-1, 14, 4], [5, -5], [-8, 12, 52], [-2.6, -0.2], 0.2, [7, -7, 40]], { adv: 0, face: 1 });
  P('dustB', [[-1, 14, 5], [5, -5], [-8, 12, 52], [-2.6, -0.2], 0.2, [1, -11, 38]], { adv: 0, face: 1 });
  N('oB', [[-1, 11, 4], [5, -5], [-8, 11, 44], [-2.6, -0.3], 0.1, [9, -11, 54]], { face: 1 });          // (something lands on her head)
  N('oB2', [[0, 15, -4], [4, -4], [-7, 10, 46], [-2.7, -0.4], 0.1, [6, -8, 88]], { face: 1 });          // (what was that?)
  // ---------------------------------------------------------------- 4. Made You Look (ns 1: her scarf is somewhere else)
  N('scP', [[-2, 14, -3], [6, -6], [-7, 9, 48], [-2.7, -0.3], -0.3, [8, -3, 88]], { face: 0.7 });
  N('scW', [[-6, 12, -6], [6, -10, 5], [-7, 9, 50], [-2.7, -0.2], -0.9, [-14, -14, 92]], { face: 0.4, ns: 1 });
  N('scT', [[6, 12, 6], [14, -8, 0, 3], [-10, 10, 54], [-2.8, 0], 0.8, [26, -6, 88]], { ns: 1 });
  N('scR', [[3, 9, 12], [15, -15, 0, 7], [-13, 9, 56], [-2.95, 0.05], 0.55, [17, -9, 70]], { ns: 1, jy: 2 });
  N('scL', [[-1, 11, 12], [8, -8], [-10, 6, 47], [-2.9, 0.1], 0.1, [-8, -6, 47]], { ns: 1, face: 0.6 });          // (bent forward, both hands behind her, looking up under it)
  N('scL2', [[-2, 12, 11], [8, -8, 0, 5], [-10, 6, 48], [-2.9, 0.15], -0.15, [-8, -6, 48]], { ns: 1, face: 0.9 });
  N('scS1', [[1, 10, 8], [7, -5, 0, 7], [-9, 11, 46], [-2.8, -0.1], 0.1, [10, -12, 72]], { ns: 1, face: 0 });          // (on tiptoe, knees up)
  N('scS2', [[1, 11, 8], [-4, 6, 7, 0], [-9, 11, 47], [-2.8, -0.1], -0.1, [9, -13, 68]], { ns: 1, face: 0 });
  N('scG', [[-6, 4, 12], [10, -12], [-13, 11, 34], [-2.7, -0.35], 1.0, [14, -9, 52]], { ns: 1, fl: 0 });          // (behind them, low)
  N('scG2', [[-7, 3, 13], [10, -12], [-14, 11, 31], [-2.7, -0.4], 1.1, [15, -8, 50]], { ns: 1, fl: 0 });
  N('scC', [[7, 13, 3], [13, -9, 5, 9], [28, 5, 72], [0, 0.4], -0.1, [-7, -14, 74]], { ns: 1, fl: 0 });
  N('scF', [[4, 17, -8], [8, -12, 12, 3], [8, 3, 112], [0, 1.9], 0.4, [-9, -14, 82]], { ns: 1, fl: 0 });
  N('scF2', [[0, 11, 8], [8, 2, 14, 12], [-6, 12, 72], [-2.4, 0.5], 0.3, [9, -9, 58]], { ns: 1, fl: 0, roll: -150 });
  N('scF3', [[0, 11, 8], [8, 2, 14, 12], [-6, 12, 72], [-2.4, 0.5], 0.3, [9, -9, 58]], { ns: 1, roll: -210, hd: 0 });
  N('scK', [[0, 12, 3], [8, -6, 8, 4], [-8, 14, 64], [-2.4, 0.1], 0.2, [10, -12, 74]], { ns: 1, roll: -345 });
  N('scD', [[-2, 6, 5], [12, -11], [-8, 14, 46], [-2.4, 0.1], 0.3, [10, -16, 66]], { ns: 1, roll: -360, face: 0.4 });
  N('scD0', [[-2, 6, 5], [12, -11], [-8, 14, 46], [-2.4, 0.1], 0.3, [10, -16, 66]], { ns: 1, face: 0.4 });
  N('scH', [[-2, 14, -3], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [25, -4, 62]], { face: 0.6, ns: 1 });          // (home, an arm held out for it)
  N('scH2', [[-1, 12, 3], [5, -5], [-7, 10, 44], [-2.7, -0.3], 0.1, [22, -5, 54]], { face: 0.9, ns: 1 });          // (it has sat down on her head instead)
  N('scH3', [[-1, 14.5, 0], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [12, -9, 50]], { face: 1, ns: 1 });
  N('scN', [[0, 14, 3], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [6, -3, 74]], { face: 1, ns: 1 });
  N('scN2', [[0, 15, 0], [5, -5], [-7, 10, 48], [-2.7, -0.3], 0.1, [6, -4, 72]], { face: 1, ns: 0 });
  // ---------------------------------------------------------------- 5. Full Circle (where she is: sisLapAt; how she is turned: sister-suns.js)
  N('ccR', [[-3, 6, 10], [10, -11], [-10, 14, 40], [-2.6, -0.35], 0.7, [12, -9, 56]]);
  N('ccA', [[5, 8, 14], [16, -15, 0, 8], [-6, 20, 42], [-2.0, -0.36], 0.6, [17, -10, 70]], { jy: 1 });          // (the point of it on the floor beside her)
  N('ccB', [[5, 9, 14], [-13, 14, 9, 0], [-6, 20, 43], [-2.0, -0.36], 0.35, [2, -13, 62]], { jy: 3 });
  N('ccG', [[2, 8, 12], [13, -13, 4, 4], [-8, 14, 70], [-1.9, 0.5], 1.1, [14, -10, 70]], { jy: 2 });
  N('ccC', [[7, 9, 9], [17, -13, 0, 5], [14, 27, 66], [1.1, 0], -0.2, [4, -15, 74]]);
  N('ccF', [[7, 9, 9], [-11, 14, 6, 0], [24, 8, 80], [-0.4, 0.5], -0.9, [-6, -14, 70]]);
  N('ccS', [[-9, 4, -9], [16, -11], [-7, 18, 40], [-2.0, -0.3], 0.5, [14, -17, 86]]);          // (heels in)
  N('ccS2', [[-7, 7, -4], [12, -9], [-7, 17, 46], [-2.1, -0.3], 0.4, [12, -14, 74]]);
  N('ccU', [[0, 15, -2], [5, -5], [9, 8, 82], [0.2, 1.4], 0, [6, -9, 56]], { face: 0.7 });          // (the sword up)
  N('ccE', [[1, 13, 4], [6, -5], [15, 7, 46], [0.1, -1.25], 0, [6, -9, 56]], { face: 0.6 });          // (and its point down on the floor: out)
  N('ccL', [[0, 13, 8], [6, -5], [-6, 10, 45], [-2.7, -0.4], 0.1, [-5, -8, 50]], { face: 0.5 });          // (she looks at what is left)
  N('ccK', [[-1, 15, -1], [13, -4, 12, 0], [-7, 10, 48], [-2.7, -0.3], 0.1, [7, -12, 66]], { face: 0.5 });          // (a foot up)
  N('ccT', [[1, 13, 5], [15, -4, 0, 0], [-7, 10, 46], [-2.7, -0.35], 0.1, [5, -12, 56]], { face: 0.5 });          // (and on it)
  // ---------------------------------------------------------------- 6. Up (where she is and how she is turned: sister-suns.js)
  N('uR1', [[3, 9, 13], [16, -15, 0, 8], [-14, 11, 52], [-2.95, 0], 0.55, [17, -9, 70]], { jy: 1 });
  N('uR2', [[3, 10, 13], [-13, 13, 9, 0], [-13, 11, 53], [-2.9, 0.05], 0.35, [2, -12, 60]], { jy: 3 });
  N('uD', [[-7, 3, -9], [19, -9], [-11, 10, 34], [-2.85, 0.1], 0.6, [-10, -14, 42]], { low: 1 });          // (sliding in on one leg, nearly sitting)
  N('uG', [[-4, 4, 6], [12, -11], [-10, 7, 32], [-2.8, -0.4], 0.9, [14, -9, 52]]);
  N('uC', [[6, 14, 2], [12, -8, 2, 6], [29, 4, 76], [0, 0.45], -0.4, [-6, -10, 60]]);
  N('uS', [[1, 15, 2], [7, -6, 10, 4], [17, 17, 72], [0.8, 0.1], 0.3, [-9, -15, 74]], { face: 0 });          // (round them, arms out, the sword the furthest out)
  N('uC2', [[6, 14, 3], [11, -8, 8, 3], [29, 5, 74], [0, 0.35], -0.3, [-7, -14, 80]], { face: 0 });
  N('uH', [[-1, 14, -9], [7, -5, 11, 3], [-3, 5, 112], [0, 2.75], 0.35, [5, -14, 96]], { face: 0.3 });          // (up there, the sword right back behind her head)
  N('uH2', [[-3, 13, -12], [8, -4, 13, 4], [-6, 5, 110], [0, 2.95], 0.45, [8, -15, 98]], { face: 0.2 });
  N('uC3', [[7, 11, 12], [12, -9, 6, 5], [31, 3, 72], [0, -0.4], -0.3, [-9, -12, 74]]);
  N('uF3', [[8, 8, 15], [12, -10, 8, 8], [22, 3, 44], [-0.1, -1.1], -0.45, [-12, -13, 68]]);
  N('uW', [[0, 14, 1], [6, -4, 6, 12], [-8, 12, 62], [-2.6, 0.1], 0.1, [9, -14, 80]], { face: 0.8 });          // (nothing under her, and in no hurry about it)
  sk('uT1', [[2, 14, 3], [9, -7, 0, 6], [-5, 11, 65], [-2.95, 0.5], 0.1, [6, -14, 78]], { fl: 0 }); sk('uT2', [[1, 16, 0], [4, -5, 9, 5], [-5, 11, 67], [-2.95, 0.6], 0, [8, -14, 86]], { fl: 0 });
  sk('uT3', [[2, 14, 3], [-7, 9, 6, 0], [-5, 11, 65], [-2.95, 0.5], -0.1, [8, -14, 82]], { fl: 0 });
  N('uL', [[-1, 7, 5], [7, -7], [-8, 12, 48], [-2.6, 0], 0.1, [10, -14, 62]], { face: 0.7, fl: 0 });
  N('uB', [[-3, 9, 12], [7, -11, 0, 2], [-14, 10, 60], [-2.8, 0.3], 0.3, [13, -14, 48]], { face: 0.9 });          // (a curtsy)
  // ---------------------------------------------------------------- 7. First Light, the first three hours of it (sister-dawn.js). Her own sun is out the whole night (lit 0)
  const G = (n, o, x) => N(n, o, Object.assign({ lit: 0 }, x));
  // the dark: through them, over them, up through them
  G('gA', [[-7, 5, 10], [10, -14], [-13, 12, 44], [-2.8, 0.05], 1.0, [15, -7, 50]]);
  G('gA2', [[5, 6, 17], [17, -18, 1, 8], [-15, 12, 50], [-2.9, 0.05], 0.95, [17, -8, 60]]);
  G('gB', [[9, 6, 13], [20, -13, 0, 4], [31, 4, 60], [-0.1, 0.04], -0.4, [-8, -14, 74]]);
  G('gB2', [[7, 4, 13], [19, -15, 0, 4], [6, -20, 54], [-2.3, 0.05], -1.3, [5, 15, 60]]);
  G('gB3', [[-6, 5, -7], [15, -10], [-13, 11, 40], [-2.7, 0.1], 0.7, [14, -14, 80]], { fl: 0 });
  G('gD', [[-2, 13, -9], [9, -7, 13, 6], [-12, 5, 104], [0, 2.9], 0.5, [10, -10, 88]], { fl: 0 });
  G('gE', [[8, 9, 12], [14, -9, 3, 6], [30, 3, 62], [0, -0.45], -0.25, [-8, -12, 72]], { fl: 0 });
  G('gE2', [[7, 3, 17], [18, -14], [23, 3, 28], [0, -0.6], -0.4, [-13, -13, 58]], { fl: 0 });
  G('gF', [[-6, 4, 11], [10, -12], [-13, 9, 30], [-2.7, -0.35], 0.95, [14, -8, 56]]);
  G('gF2', [[-4, 3, 13], [12, -13], [-14, 9, 27], [-2.7, -0.45], 1.05, [15, -8, 52]]);
  G('gG', [[7, 14, 1], [13, -9, 5, 9], [28, 5, 72], [0, 0.5], -0.1, [-7, -13, 72]]);
  G('gG2', [[4, 17, -8], [8, -12, 12, 4], [8, 4, 112], [0, 1.9], 0.45, [-9, -13, 80]]);
  G('gG3', [[0, 11, 8], [8, 2, 14, 12], [-6, 12, 70], [-2.4, 0.5], 0.3, [9, -9, 60]], { roll: -210 });
  G('gL', [[-2, 6, 5], [12, -11], [-8, 13, 44], [-2.5, 0.1], 0.3, [10, -15, 64]], { roll: -360, face: 0.4 });
  G('gL0', [[-2, 6, 5], [12, -11], [-8, 13, 44], [-2.5, 0.1], 0.3, [10, -15, 64]], { face: 0.4 });
  // one finger to it; and then she watches, both hands behind her
  G('gP0', [[-3, 14, -1], [6, -6], [-7, 10, 46], [-2.7, -0.3], 0.2, [10, -4, 62]], { face: 0.7 });
  G('gP1', [[-5, 13, -4], [6, -7], [-8, 10, 46], [-2.7, -0.3], 0.35, [6, -6, 64]], { face: 0.7 });
  G('gP', [[3, 13, 6], [8, -7, 0, 2], [-9, 11, 46], [-2.7, -0.3], -0.15, [21, -1, 60]], { face: 0.5 });
  G('gQ', [[-1, 15, -3], [5, -5], [-8, 9, 46], [-2.7, -0.35], 0.1, [-7, -8, 46]], { face: 0.9 });
  // the lake: on one foot and then the other, the point of the sword in the water behind her
  G('gS1', [[5, 9, 14], [14, -16, 0, 8], [-12, 14, 40], [-2.6, -0.25], 0.6, [14, -12, 66]], { jy: 1 });
  G('gS2', [[5, 9, 14], [-10, 14, 8, 0], [-12, 15, 40], [-2.6, -0.25], 0.4, [4, -16, 64]], { jy: 1 });
  G('gV0', [[-2, 7, 12], [13, -13, 3, 4], [-10, 14, 56], [-2.1, 0.3], 1.1, [14, -10, 68]]);
  G('gV1', [[8, 9, 9], [17, -13, 0, 5], [20, 24, 62], [0.9, 0.1], -0.2, [4, -15, 74]]);
  G('gV2', [[7, 8, 9], [17, -13, 0, 4], [22, -4, 84], [-0.5, 0.6], -0.8, [-7, -14, 68]]);
  G('gV3', [[-6, 6, -6], [15, -10], [-8, 17, 42], [-2, -0.3], 0.5, [13, -16, 82]]);
  G('gJ0', [[-1, 5, 9], [9, -9], [-10, 12, 36], [-2.6, 0], 0.4, [-7, -13, 42]]);
  G('gJ', [[2, 16, -2], [6, -6, 8, 4], [14, 16, 96], [0.6, 1.2], -0.4, [-9, -14, 80]]);
  G('gSit', [[-3, 9, -3], [14, 11, 2, 8], [-9, 12, 44], [-2.6, -0.2], 0.1, [18, -4, 60]], { face: 0.8 });          // (sat on it, legs swinging: you go)
  G('gSit2', [[-3, 9, -4], [12, 14, 8, 2], [-9, 12, 44], [-2.6, -0.2], 0.1, [7, -7, 46]], { face: 0.8 });
  G('gSl', [[3, 14, 2], [8, -7, 5, 13], [28, 5, 70], [0, 0.72], -0.3, [-7, -12, 56]], { face: 0.6 });          // (their swords, tapped together)
  G('gX0', [[-1, 15, -5], [7, -6, 10, 14], [8, 4, 110], [0, -1.4], 0, [9, -4, 110]]);
  G('gX', [[4, 3, 12], [13, -11], [17, 3, 38], [0, -1.45], 0, [16, -4, 40]]);
  // the one in the water: out of it, and her sword up for the other's
  G('gC0', [[-6, 5, 12], [10, -12], [-13, 9, 30], [-2.7, -0.4], 0.95, [14, -8, 54]]);
  G('gC1', [[7, 14, 2], [13, -9, 5, 9], [28, 5, 74], [0, 0.55], -0.1, [-7, -13, 72]]);
  G('gC2', [[4, 17, -7], [8, -12, 12, 4], [8, 4, 112], [0, 1.9], 0.45, [-9, -13, 80]]);
  G('gHi0', [[-1, 15, -2], [7, -6, 7, 13], [-6, 11, 84], [-2.2, 1.0], 0.2, [8, -10, 58]], { face: 0.6 });
  G('gHi', [[3, 14, 2], [8, -7, 5, 13], [28, 5, 70], [0, 0.72], -0.3, [-7, -12, 56]], { face: 0.6 });
  // the fall
  G('gY', [[0, 14, -3], [8, -8, 8, 14], [-12, 16, 80], [-2.2, 0.5], 0.1, [11, -17, 88]], { face: 0.6 });
  G('gZ0', [[-3, 13, -10], [8, -5, 13, 5], [-13, 6, 104], [-0.2, 2.9], 0.6, [9, -12, 90]]);
  G('gZ1', [[9, 8, 16], [10, -14, 6, 12], [30, 3, 66], [0, -0.3], -0.3, [-10, -13, 70]]);
  G('gZ2', [[8, 7, 18], [8, -15, 9, 14], [18, 3, 36], [-0.1, -1.0], -0.45, [-14, -13, 66]]);
  G('gU0', [[-5, 7, 12], [11, -11, 4, 10], [-13, 9, 34], [-2.7, -0.4], 1.0, [14, -9, 56]], { fl: 0 });
  G('gU1', [[7, 14, 1], [13, -9, 5, 9], [28, 5, 72], [0, 0.55], -0.1, [-7, -13, 72]], { fl: 0 });
  G('gU2', [[4, 17, -7], [7, -13, 14, 6], [6, 4, 112], [0, 1.9], 0.4, [-10, -14, 82]], { fl: 0 });
  G('gU3', [[0, 16, -3], [5, -5, 9, 13], [7, 8, 108], [0, 1.5], 0, [5, -9, 108]], { fl: 0, face: 1 });          // (the sword straight up, and everything goes into it)
  G('gW', [[0, 5, 8], [10, -10], [9, 6, 46], [0, 1.1], 0.1, [9, -4, 40]], { face: 0.4 });
  // ---------------------------------------------------------------- and the last hour of it (lit: how much of her own sun is burning)
  N('fA', [[0, 14, 2], [5, -5], [12, 4, 54], [0.1, 1.1], 0.05, [11, -2, 47]], { face: 1 });          // (both hands on it, for once)
  N('fB', [[0, 15, -2], [4, -4], [12, 3, 62], [0, 1.5], 0, [12, -1, 55]], { face: 0.9, lit: 0.9 });
  N('fB2', [[0, 14.5, 0], [4, -4], [12, 3, 60], [0, 1.5], 0, [12, -1, 53]], { face: 0.9, lit: 0 });
  N('fC', [[-4, 10, 3], [9, -12], [-5, 10, 58], [-2.8, 0.1], 0.8, [4, 5, 58]], { lit: 0 });
  N('fD', [[-9, 7, 5], [9, -17], [-12, 8, 76], [-3.1, 0], 1.1, [-4, 2, 79]], { lit: 0 });          // (the sword level behind her)
  N('fE', [[-11, 6, 6], [9, -17], [-14, 8, 76], [-3.12, 0], 1.18, [-6, 2, 79]], { lit: 0 });
  N('fG', [[8, 5, 16], [20, -17, 0, 6], [-10, 12, 50], [-2.7, 0], 0.9, [4, 1, 54]], { lit: 0 });
  N('fT', [[9, 7, 12], [19, -15, 0, 5], [14, 23, 54], [1.2, 0], 0.2, [10, 6, 56]], { lit: 0 });
  N('fU', [[10, 7, 11], [20, -14, 0, 5], [31, 3, 55], [0, 0], -0.5, [22, -3, 56]], { lit: 0 });
  N('fV', [[11, 6, 11], [20, -12, 0, 4], [18, -18, 54], [-1.6, 0], -1.2, [9, -11, 56]], { lit: 0 });
  N('fW', [[7, 3, 13], [18, -15], [3, -20, 46], [-2.6, 0], -1.25, [0, -13, 48]], { lit: 0 });          // (past them, low, and quite still)
  N('fX', [[0, 15, 0], [5, -5], [-6, 10, 46], [-2.7, -0.5], 0.1, [7, -9, 48]], { lit: 0 });          // (that's that)
  N('fX1', [[0, 15, 0], [5, -5], [-6, 10, 46], [-2.7, -0.5], 0.1, [7, -9, 48]]);
  N('fS', [[-2, 16, -6], [4, -4], [-5, 26, 84], [-1.6, 1.0], 0, [14, -2, 74]], { face: 1 });          // (a yawn, a hand over it, the other arm out as far as it goes. It's morning)
  N('fS2', [[-3, 17, -9], [3, -3], [-8, 27, 98], [-1.6, 1.15], 0, [14, -2, 77]], { face: 1 });
  // ---------------------------------------------------------------- the sun is up (sister-day.js). All of these face right, until she turns to them
  const Y = (n, o, x) => N(n, o, Object.assign({ fl: 0 }, x));
  Y('hL', [[-2, 16, -5], [5, -5], [-7, 9, 44], [-2.7, -0.4], 0.1, [14, -3, 90]], { face: 0.8 });          // (a hand over her eyes: that far?)
  Y('hL1', [[-2, 17, -7], [4, -4, 2, 2], [-7, 9, 45], [-2.7, -0.4], 0.1, [14, -3, 93]], { face: 0.8 });          // (up on her toes, to see over it)
  Y('hJ0', [[-1, 5, 11], [9, -9], [-12, 12, 36], [-2.7, 0], 0.5, [-9, -13, 40]]);
  Y('hJ', [[4, 16, 6], [12, -14, 12, 0], [-13, 11, 56], [-2.8, 0.1], 0.4, [16, -10, 86]]);
  Y('hJt', [[0, 8, 16], [11, 6, 12, 9], [-10, 12, 52], [-2.7, 0.1], 0.4, [12, -8, 48]]);
  Y('hrA', [[4, 11, 11], [16, -15, 0, 9], [-13, 11, 56], [-2.9, 0.1], 0.6, [17, -9, 72]]);
  Y('hrB', [[4, 12, 11], [-13, 13, 10, 0], [-13, 11, 58], [-2.85, 0.15], 0.35, [2, -12, 62]]);
  Y('hSk', [[-6, 8, -9], [13, -7], [-12, 11, 60], [-2.7, 0.1], 0.4, [14, -12, 80]]);          // (both heels in)
  Y('hPt', [[1, 15, 5], [8, -8, 0, 2], [25, 2, 66], [0, -0.9], -0.3, [-3, -11, 58]], { fl: 1, face: 0.35 });          // (the whole arm out at them, the other hand on her hip: you)
  Y('hCr', [[-2, 4, 14], [10, -10], [-14, 12, 36], [-2.7, 0], 0.7, [10, -13, 42]]);
  Y('hPu', [[-14, 7, -22], [15, -10, 7, 0], [11, 3, 66], [0, 0.1], 0.1, [6, -3, 62]], { fl: 1, face: 0.7 });          // (leaning right back on it, one foot off the ground)
  Y('hO', [[7, 9, 19], [-8, -16, 8, 12], [-14, 11, 54], [-2.95, 0.05], 0.8, [20, -9, 66]]);          // (flat out, both feet behind her)
  Y('hG', [[5, 9, 16], [-4, -15, 10, 12], [-13, 9, 62], [-2.6, 0.6], 1.0, [17, -8, 62]]);
  Y('hC', [[8, 9, 15], [-6, -17, 8, 12], [27, 3, 50], [0, 0.02], -0.3, [-9, -13, 66]]);          // (upside down, the blade straight out in front of her)
  Y('hF', [[7, 9, 14], [-5, -17, 7, 13], [6, -18, 66], [-2.2, 0.3], -1.2, [6, 14, 60]]);
  Y('hT0', [[-2, 9, 4], [10, -9], [-10, 12, 46], [-2.6, 0.1], 0.3, [12, -14, 72]]);
  Y('hP', [[0, 17, -1], [2, 6, 0, 13], [3, 5, 112], [0, 1.56], 0, [10, -15, 74]], { face: 0.6 });          // (on one toe, the sword straight up)
  Y('hW', [[-5, 10, -9], [10, -9, 5, 0], [-12, 5, 102], [0, 2.7], 0.6, [14, -9, 82]], { fl: 1 });
  Y('hTh', [[9, 8, 17], [18, -13, 0, 7], [30, 2, 52], [0, -0.35], -0.35, [-11, -13, 72]], { fl: 1 });
  Y('hTh2', [[8, 6, 19], [18, -14, 0, 8], [22, 2, 30], [0, -0.7], -0.5, [-14, -13, 64]], { fl: 1 });
  Y('hU0', [[-1, 7, 7], [6, -6], [8, 5, 52], [0, 1.5], 0.1, [8, -2, 45]], { fl: 1, face: 0.8 });
  Y('hU', [[0, 16, -4], [5, -5], [4, 3, 108], [0, 1.57], 0, [4, -3, 101]], { fl: 1, face: 1 });          // (both hands, as high as she goes)
  Y('hU2', [[-1, 17, -7], [6, -6, 2, 2], [3, 3, 111], [0, 1.57], 0, [3, -3, 104]], { fl: 1, face: 1 });
  // (heavier than she thought: it goes, and takes her with it as far as one foot; she gets under it, leaning the other way)
  Y('hB1', [[5, 15, 10], [8, -9, 0, 6], [18, 3, 88], [0, 0.6], -0.1, [16, -3, 82]], { fl: 1, face: 0.7 });
  Y('hB2', [[4, 12, 8], [12, -16, 0, 15], [22, 3, 66], [0, 0.06], -0.1, [16, -3, 62]], { fl: 1, face: 0.7 });
  Y('hB3', [[-7, 9, -10], [9, -10], [15, 3, 62], [0, 0.1], 0.1, [9, -3, 58]], { fl: 1, face: 0.7 });
  Y('hK', [[-6, 5, -4], [9, -9], [14, 3, 48], [0, 0.1], 0.1, [8, -3, 44]], { fl: 1, face: 0.6 });
  Y('hV', [[2, 15, -2], [6, -12, 12, 4], [16, 3, 80], [0, 0.1], 0.1, [10, -3, 76]], { fl: 1, face: 0.4 });
  Y('hV2', [[-4, 14, -13], [9, -8, 14, 12], [-12, 3, 100], [0, 2.95], 0.1, [-8, -3, 96]]);          // (all of it behind her)
  Y('hS', [[10, 5, 17], [21, -16, 0, 5], [29, 3, 42], [0, 0.0], -0.4, [22, -3, 43]]);
  Y('hS2', [[9, 4, 18], [21, -16], [27, 3, 36], [0, -0.06], -0.45, [20, -3, 37]]);
  Y('hS3', [[3, 9, 8], [15, -10], [18, 4, 38], [0, -0.35], -0.2, [12, -4, 40]]);
  N('fJ', [[1, 5, 12], [8, -8], [-9, 12, 40], [-2.6, 0], 0.2, [-6, -13, 42]]);
  N('fK', [[1, 15, 1], [8, -8, 7, 12], [-9, 15, 84], [-2.5, 0.4], 0.1, [9, -15, 92]], { face: 0.4 });          // (across the whole of it, arms out)
}

// ---------------------------------------------------------------- the waits
// b.holds: how much later than written this blow (and what follows) comes; one of them each time, never the same twice running
function sisPlan(F, a) {
  const u = a.actor, mem = u.mem = u.mem || {}; let add = 0;
  a.blows.forEach((b, i) => { const H = b.def.holds; if (H) { const key = a.id + i, L = H.map((_, j) => j).filter(j => H.length < 2 || j !== (mem.sisHold || {})[key]); const j = u.sisHold != null ? Math.min(u.sisHold, H.length - 1) : L[Math.floor(F.rng() * L.length)]; (mem.sisHold = mem.sisHold || {})[key] = j; add += H[j]; b.hold = H[j]; } b.L += add; b.tgt = b.tgt || a.target; });
}
// Full Circle: one blow for each who is standing, in the order she comes to them
function sisLapPlan(F, a) {
  const u = a.actor, H = F.living('hero').slice().sort((p, q) => q.y - p.y || q.x - p.x); a.blows = a.blows.slice(0, H.length); a.blows.forEach((b, i) => { b.i = i; b.tgt = H[i]; }); a.target = H[0]; { const m = u.mem = u.mem || {}, j = u.sisHold != null ? Math.min(1, u.sisHold) : m.sisLaps === 2 ? (F.rng() < 0.75 ? 1 : 0) : m.sisLaps === 3 ? (F.rng() < 0.75 ? 0 : 1) : F.rng() < 0.5 ? 0 : 1; a.sisLaps = m.sisLaps = 2 + j; } sisLapTimes(a); sisLapKeys(a);
}
// First Light: seven on anybody, nobody twice running and nobody left out for long; then one line through everyone still standing, the nearest first
function sisLightPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => q.x - p.x || q.y - p.y), n = H.length, L = []; let bag = [];
  for (let i = 0; i < 7; i++) { if (!bag.length) bag = H.slice(); let P = bag.filter(h => h !== L[i - 1]); if (!P.length) P = bag; const h = P[Math.floor(F.rng() * P.length)]; bag.splice(bag.indexOf(h), 1); L.push(h); }
  // (the sun is up: one of them, another of them, and then everybody at once. With fewer of them in the line it all comes that much sooner)
  const last = L[6], P = H.length > 1 ? H.filter(h => h !== H[n - 1]) : H, o = P[Math.floor(F.rng() * P.length)], R = H.length > 1 ? H.filter(h => h !== o) : H, r = R[Math.floor(F.rng() * R.length)]; void last;
  a.blows = a.blows.filter(b => (b.def.ln == null || b.def.ln < n) && (b.def.day !== 3 || (b.def.same || 0) < n)); a.blows.forEach((b, i) => { b.i = i; b.tgt = i < 7 ? L[i] : b.def.ln != null ? H[b.def.ln] : b.def.day === 1 ? o : b.def.day === 2 ? r : H[b.def.same || 0]; if (b.def.day) b.L -= (3 - n) * 0.44; }); a.target = a.blows[0].tgt; sisPlan(F, a);
  { const b = a.blows[6 + n]; b.def = Object.assign({}, b.def, { keys: b.def.keys.concat([[0.34, 'fW', 0.14, 'out'], [1.06, 'fW', 0], [1.42, 'hL', 0.34], [1.49, 'hL', 0], [1.63, 'hJ0', 0.14], [1.67, 'hJ0', 0], [1.77, 'hJ', 0.1, 'out'], [1.91, 'hJt', 0.14], [2.01, 'hrB', 0.08]].concat([0, 1, 2, 3, 4, 5, 6].map(i => [2.09 + i * 0.08, i % 2 ? 'hrB' : 'hrA', 0.08, 'lin']), [[2.68, 'hSk', 0.11, 'out'], [2.9, 'hPt', 0.18, 'out']])) });
    const h = a.blows[8 + n], f = a.blows[9 + n]; if (h && f) { const k = Math.max(1, Math.round((f.L - h.L - 2.6) / DY_TUG)); h.def = Object.assign({}, h.def, { keys: h.def.keys.concat(...Array.from({ length: k }, (_, j) => [[1.92 + j * DY_TUG + 0.2, 'hPu', 0.18, 'out'], [1.92 + j * DY_TUG + 0.31, 'hB3', 0.1, 'in']])) }); } }          // (the last of the line: she stays down while it opens, and then has a look at it)
}
// a blow that comes down on several of them at the same instant (b.def.same): one press, and it is all of theirs
if (typeof fightPress === 'function') {
  const fp = fightPress; fightPress = function (F, p) {
    const a = F.act, b = a && F.phase === 'act' && a.blows[a.bi], G = b && !b.grade && a.blows[a.bi + 1] && a.blows[a.bi + 1].def.same ? a.blows.slice(a.bi).filter((q, i) => !i || q.def.same) : null; if (!G) return fp.call(this, F, p);
    if (fxHelpless(a.target)) { const q = G.find(c => !fxHelpless(c.tgt)); if (q) { const t = b.tgt; b.tgt = q.tgt; q.tgt = t; a.target = b.tgt; } }          // (one of them can't lift a hand: the others still can)
    const r = fp.call(this, F, p); if (b.grade) for (const q of G) if (q !== b && !fxHelpless(q.tgt)) { q.grade = b.grade; q.key = b.key; q.d = b.d; q.pressT = b.pressT; } return r;
  };
}
// Off the Roof: she comes down on one of them, and the wave of it goes out to the others, the nearest first
function sisRoofPlan(F, a) {
  const g = a.target, H = F.living('hero').filter(h => h !== g).sort((p, q) => Math.hypot(p.x - g.x, p.y - g.y) - Math.hypot(q.x - g.x, q.y - g.y)); a.blows = a.blows.slice(0, H.length + 1); a.blows.forEach((b, i) => { b.i = i; b.tgt = i ? H[i - 1] : g; }); sisPlan(F, a);
}
// the lap: right round them, out of the front and back up behind. { x, y, hd } at T
const SIS_LAP = { start: 0.5, lap: 1.16, turn: 0.34 };          // (a.sisLaps: how many times round, two or three; turn: what getting up to speed and stopping add)
const sisLapEnd = a => SIS_LAP.start + SIS_LAP.lap * (a.sisLaps || 2) + SIS_LAP.turn;
function sisLapPts(a) {
  if (a._lap) return a._lap; const H = a.blows.map(b => b.tgt || a.target), xs = H.map(h => h.x), ys = H.map(h => h.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return (a._lap = { cx, cy, rx: (Math.max(...xs) - Math.min(...xs)) / 2 + 50, ry: Math.min(47, (Math.max(...ys) - Math.min(...ys)) / 2 + 24) });
}
// she starts at the right of them, comes down in front (nearer us), round the left and back behind: angle 0 at the right, a quarter turn at the front
const sisLapAng = (a, T) => { const n = a.sisLaps || 2, D = SIS_LAP.lap * n + SIS_LAP.turn, s = clamp(T - a.t0 - SIS_LAP.start, 0, D), r = SIS_LAP.turn, v = 1 / (D - r), k = s < r ? s * s / (2 * r) : s > D - r ? D - r - (D - s) * (D - s) / (2 * r) : s - r / 2; return k * v * Math.PI * 2 * (n - 0.02); };
function sisLapAt(a, T) {
  const L = sisLapPts(a), A = sisLapAng(a, T), u = a.actor, w = smooth(clamp((T - a.t0 - 0.18) / 0.34, 0, 1)), x = L.cx + Math.cos(A) * L.rx, y = L.cy + Math.sin(A) * L.ry;
  return { x: lerp(u.x, x, w), y: lerp(u.y, y, w), A, w };
}
function sisLapTimes(a) {          // (each is cut as she passes them the last time round)
  const n = a.sisLaps || 2, dt = 0.005, E = a.t0 + sisLapEnd(a), from = E - SIS_LAP.lap - SIS_LAP.turn * 0.5;
  const when = h => { let best = 1e9, at = from; for (let T = from; T < E - 0.12; T += dt) { const p = sisLapAt(a, T), d = Math.hypot(p.x - h.x, (p.y - h.y) * 1.5); if (d < best) { best = d; at = T; } } return at; }; void n;
  const W = a.blows.map(b => ({ h: b.tgt, t: when(b.tgt) })).sort((p, q) => p.t - q.t); let last = -9;
  a.blows.forEach((b, i) => { b.tgt = W[i].h; b.L = Math.max(W[i].t, last + 0.3); last = b.L; }); a.target = a.blows[0].tgt;
}

// she runs from when she sets off to when she stops, whatever the blows come to: her strides are filled in between them
function sisLapKeys(a) {
  const m = a.move, B = a.blows, E = a.t0 + sisLapEnd(a), last = B[B.length - 1].L, O = E - last; let foot = 0; const run = (from, to) => { const K = [], n = Math.max(1, Math.round((to - from) / 0.115)); for (let i = 1; i <= n; i++) K.push([from + (to - from) * i / n, foot++ % 2 ? 'ccA' : 'ccB', (to - from) / n, 'lin']); return K; };
  const lead = m.lead.concat(run(0.36, B[0].L - a.t0 - 0.12)); B.forEach((b, i) => { b.def = Object.assign({}, b.def, { keys: b.def.keys.concat(i < B.length - 1 ? run(0.18, B[i + 1].L - b.L - 0.12) : []) }); });
  const tail = run(0.18, Math.max(0.24, O - 0.04)).concat([[0.08, 'ccS', 0.12, 'out'], [0.42, 'ccS', 0], [0.58, 'ccS2', 0.16], [0.84, 'ccU', 0.2], [0.94, 'ccU', 0], [1.04, 'ccE', 0.1, 'in'], [1.34, 'ccE', 0], [1.52, 'ccL', 0.18], [1.74, 'ccL', 0], [1.92, 'ccK', 0.18], [2.02, 'ccT', 0.1, 'in'], [2.24, 'ccT', 0], [2.42, 'up', 0.18], [2.52, 'idle', 0.1]].map(k => [k[0] + O, k[1], k[2], k[3]]));
  a.move = Object.assign({}, m, { lead, tail, end: O + 2.56 });
}
// ---------------------------------------------------------------- the moves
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
    lead: [[0.14, 'up', 0.14], [0.24, 'eS1', 0.1], [0.34, 'eS2', 0.1, 'out'], [0.48, 'eS3', 0.14, 'in'], [0.62, 'eS4', 0.14, 'out'], [0.76, 'eS1', 0.14, 'in'], [0.88, 'eS2', 0.12, 'out'], [0.98, 'eS1', 0.1, 'in'], [1.1, 'eP', 0.12, 'out'], [1.2, 'eP', 0], [1.36, 'eT', 0.14]],
    blows: [
      { at: 1.76, input: 'guard', wt: 4, str: 0.3, wind: -0.16, sfx: 'rvSwish', body: true, keys: [[-0.12, 'eG', 0.16], [0, 'eE', 0.12, 'in'], [0.2, 'eL', 0.2, 'out']] },
      { at: 2.56, input: 'guard', wt: 9, str: 1.0, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.35, 0.7], big: true, keys: [[-0.62, 'eL2', 0.2], [-0.48, 'eW', 0.12, 'out'], [-0.3, 'eR', 0.18], [-0.1, 'eR', 0], [0, 'eC', 0.1, 'in'], [0.1, 'eF', 0.1, 'out']] }],
    tail: [[0.26, 'eH', 0.16, 'out'], [0.6, 'eH', 0], [0.76, 'b0', 0.16], [0.94, 'b1', 0.18, 'lin'], [1.22, 'b2', 0.28, 'lin'], [1.5, 'b3', 0.28, 'lin'], [1.68, 'b0', 0.18], [1.96, 'up', 0.24], [2.06, 'idle', 0.1]], end: 2.1,
  },
  sisRoof: {
    name: 'Off the Roof', who: 'sister', reach: 41, delay: 1.2, plan: sisRoofPlan, sis: 'roof', spread: 'row',
    lead: [[0.12, 'up', 0.12], [0.28, 'oG', 0.16], [0.44, 'oG', 0], [0.58, 'oD', 0.14, 'out'], [0.64, 'oD', 0], [0.7, 'oU', 0.06, 'out'], [1.0, 'oU', 0]],
    blows: [0, 1, 2].map(i => (i ? { at: 3.05 + i * 0.5, input: 'guard', wt: 6, str: 0.6, wind: -0.2, sfx: 'rvSwish', keys: i === 1 ? [[-0.12, 'oL', 0], [0.12, 'oL2', 0.24]] : [[-0.2, 'oL2', 0], [0.1, 'oW', 0.3]] }
      : { at: 3.05, input: 'guard', wt: 13, str: 1.35, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.35, 0.7, 1.05], big: true, burst: true, keys: [[-1.35, 'oF', 0], [-0.42, 'oF', 0], [-0.26, 'oF2', 0.16], [-0.14, 'oV', 0.12, 'out'], [-0.09, 'oV', 0], [0, 'oC', 0.09, 'in'], [0.08, 'oL', 0.08, 'out']] })),
    tail: [[0.42, 'oL2', 0.26], [0.5, 'oL2', 0], [0.6, 'oP', 0.1], [0.7, 'n4r', 0.1, 'lin'], [0.98, 'n4q', 0.28, 'lin'], [1.1, 'n5l', 0.12, 'lin'], [1.1, 'n5m', 0], [1.28, 'dust', 0.16], [1.38, 'dustB', 0.1], [1.48, 'dust', 0.1], [1.58, 'dustB', 0.1], [1.7, 'up', 0.12], [1.84, 'up', 0], [1.9, 'oB', 0.06, 'out'], [2.12, 'oB2', 0.22], [2.36, 'oB2', 0], [2.54, 'up', 0.18], [2.64, 'idle', 0.1]], end: 2.86,
  },
  sisScarf: {
    name: 'Made You Look', who: 'sister', reach: 43, delay: 1.2, plan: sisPlan, sis: 'scarf',
    lead: [[0.14, 'up', 0.14], [0.34, 'scP', 0.2], [0.58, 'scW', 0.22], [0.7, 'scT', 0.12, 'in'], [0.8, 'scT', 0], [0.96, 'scR', 0.14], [1.08, 'scR', 0], [1.22, 'scL', 0.14, 'out'], [1.46, 'scL2', 0.18], [1.6, 'scL', 0.12], [1.76, 'scS1', 0.14], [1.9, 'scS2', 0.14], [2.04, 'scS1', 0.14], [2.16, 'scS2', 0.12]],
    blows: [{ at: 2.75, input: 'guard', wt: 10, str: 1.2, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.35, 0.7], big: true, keys: [[-0.42, 'scG', 0.16], [-0.2, 'scG2', 0.14], [-0.14, 'scG2', 0], [0, 'scC', 0.14, 'in'], [0.12, 'scF', 0.12, 'out']] }],
    tail: [[0.4, 'scF2', 0.28, 'lin'], [0.42, 'scF3', 0.02, 'lin'], [0.8, 'scK', 0.38, 'lin'], [0.96, 'scD', 0.12, 'lin'], [0.96, 'scD0', 0], [1.3, 'scH', 0.26], [1.6, 'scH', 0], [1.7, 'scH2', 0.1, 'out'], [1.88, 'scH3', 0.18], [2.06, 'scH3', 0], [2.2, 'scN', 0.14], [2.42, 'scN', 0], [2.43, 'scN2', 0.01, 'lin'], [2.52, 'scN2', 0], [2.68, 'up', 0.18], [2.78, 'idle', 0.1]], end: 2.82,
  },
  sisCircle: {
    name: 'Full Circle', who: 'sister', reach: 40, delay: 1.3, plan: sisLapPlan, sis: 'circle', spread: 'row', walks: true,
    lead: [[0.14, 'ccR', 0.14], [0.24, 'ccR', 0], [0.36, 'ccA', 0.12, 'in']],
    blows: [0, 1, 2].map(i => ({ at: 1.2 + i * 0.5, input: 'guard', wt: 7, str: 0.8, wind: -0.16, sfx: 'rvSwish', keys: [[-0.12, 'ccG', 0.12], [0, 'ccC', 0.12, 'in'], [0.09, 'ccF', 0.09, 'out'], [0.18, 'ccA', 0.09, 'lin']] })),
    tail: [[0.1, 'ccB', 0.1, 'lin']], end: 3.4,
  },
  sisUp: {
    name: 'Up', who: 'sister', reach: 41, delay: 1.2, plan: sisPlan, sis: 'up',
    lead: [[0.12, 'bounce', 0.12], [0.22, 'oP', 0.1], [0.33, 'uR1', 0.11, 'in'], [0.45, 'uR2', 0.12, 'lin'], [0.57, 'uR1', 0.12, 'lin'], [0.72, 'uD', 0.13, 'out']],
    blows: [
      { at: 1.22, input: 'guard', wt: 7, str: 0.6, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.3], keys: [[-0.24, 'uD', 0], [-0.12, 'uG', 0.12], [0, 'uC', 0.12, 'in'], [0.1, 'uS', 0.1, 'out'], [0.42, 'uS', 0]] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.5, wind: -0.2, sfx: 'rvSwish', keys: [[-0.1, 'uS', 0], [0, 'uC2', 0.1, 'in'], [0.1, 'uS', 0.1, 'out'], [0.4, 'uS', 0], [0.6, 'uH', 0.2]] },
      { at: 2.85, input: 'guard', wt: 11, str: 1.0, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.25, 0.5], big: true, keys: [[-0.3, 'uH', 0], [-0.14, 'uH2', 0.16], [0, 'uC3', 0.14, 'in'], [0.08, 'uF3', 0.08, 'out']] }],
    tail: [[0.4, 'uW', 0.24], [0.56, 'uW', 0], [0.7, 'uT2', 0.14], [0.84, 'uT1', 0.12], [0.94, 'uT2', 0.1, 'out'], [1.04, 'uT3', 0.1, 'in'], [1.14, 'uT2', 0.1, 'out'], [1.24, 'uT1', 0.1, 'in'], [1.34, 'uT2', 0.1, 'out'], [1.44, 'uT3', 0.1, 'in'], [1.56, 'uT2', 0.12, 'out'], [1.7, 'uL', 0.1, 'in'], [1.94, 'up', 0.2], [2.14, 'uB', 0.18], [2.4, 'uB', 0], [2.6, 'up', 0.2], [2.7, 'idle', 0.1]], end: 2.74,
  },
  sisLight: {          // (a whole night: the dark, the lake, the fall, the line: sister-dawn.js. And then the sun: sister-day.js. Thirteen, for a party of three, the last of them on everybody)
    name: 'First Light', who: 'sister', reach: 40, delay: 1.6, plan: sisLightPlan, sis: 'light', spread: 'row', ult: true, walks: true,
    lead: [[0.24, 'up', 0.24], [0.54, 'fA', 0.26], [0.7, 'fB', 0.16], [1.2, 'fB2', 0.5], [1.76, 'fB2', 0], [2.16, 'gA', 0.34]],
    blows: [
      { at: 2.7, input: 'guard', wt: 6, str: 0.35, wind: -0.18, sfx: 'rvSwish', holds: [0, 0.3, 0.6], keys: [[-0.26, 'gA', 0], [-0.15, 'gA2', 0.11, 'out'], [0, 'gB', 0.13, 'in'], [0.1, 'gB2', 0.1, 'out'], [0.2, 'gB2', 0], [0.32, 'gB3', 0.12]] },
      { at: 3.25, input: 'guard', wt: 6, str: 0.35, wind: -0.18, sfx: 'rvSwish', keys: [[-0.15, 'gD', 0.1, 'out'], [-0.12, 'gD', 0], [0, 'gE', 0.12, 'in'], [0.1, 'gE2', 0.1, 'out'], [0.3, 'gE2', 0], [0.44, 'gF', 0.14]] },
      { at: 4.15, input: 'guard', wt: 7, str: 0.45, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.35, 0.7], keys: [[-0.26, 'gF', 0], [-0.12, 'gF2', 0.14, 'out'], [0, 'gG', 0.12, 'in'], [0.12, 'gG2', 0.12, 'out'], [0.3, 'gG3', 0.18, 'lin'], [0.56, 'gL', 0.24, 'lin'], [0.56, 'gL0', 0], [0.74, 'gP0', 0.18], [0.84, 'gP0', 0], [0.94, 'gP1', 0.1, 'out'], [1.01, 'gP', 0.07, 'in'], [1.24, 'gP', 0], [1.44, 'gQ', 0.2]] },
      { at: 6.85, input: 'guard', wt: 8, str: 0.5, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.3, 0.6], big: true, keys: [[-0.8, 'gQ', 0], [-0.64, 'gS1', 0.16], [-0.44, 'gS2', 0.2], [-0.24, 'gS1', 0.2], [-0.12, 'gV0', 0.12], [0, 'gV1', 0.12, 'in'], [0.1, 'gV2', 0.1, 'out'], [0.26, 'gV3', 0.16], [0.36, 'gJ0', 0.1], [0.42, 'gJ0', 0], [0.54, 'gJ', 0.1, 'out'], [0.84, 'gSit', 0.24]] },
      { at: 8.2, input: 'guard', wt: 8, str: 0.5, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.3, 0.6], big: true, keys: [[-0.4, 'gSit', 0], [-0.2, 'gSit2', 0.2], [0, 'gSit', 0.2], [0.2, 'gSit2', 0.2], [0.36, 'gSit2', 0], [0.55, 'gSl', 0.19, 'in'], [0.8, 'gSl', 0], [0.96, 'gX0', 0.16, 'out'], [1.02, 'gX0', 0], [1.13, 'gX', 0.11, 'in'], [1.3, 'gX', 0], [1.66, 'gY', 0.34]] },
      { at: 10.56, input: 'guard', wt: 8, str: 0.45, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.3, 0.6], keys: [[-0.5, 'gY', 0], [-0.3, 'gZ0', 0.2, 'out'], [-0.13, 'gZ0', 0], [0, 'gZ1', 0.13, 'in'], [0.1, 'gZ2', 0.1, 'out'], [0.26, 'gZ2', 0], [0.44, 'gU0', 0.18]] },
      { at: 11.24, input: 'guard', wt: 9, str: 0.55, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.25], big: true, keys: [[-0.13, 'gU0', 0], [0, 'gU1', 0.13, 'in'], [0.12, 'gU2', 0.12, 'out'], [0.34, 'gU2', 0], [0.56, 'gU3', 0.22], [1.02, 'gU3', 0], [1.2, 'gW', 0.16], [1.4, 'fC', 0.2], [1.62, 'fD', 0.22], [1.9, 'fE', 0.28]] },
    ].concat([0, 1, 2].map(i => ({ at: 13.9 + i * 0.44, input: 'guard', wt: i === 2 ? 15 : 11, str: 0.4, ln: i, wind: -0.3, sfx: 'rvHeavy', big: true, holds: i ? undefined : [0, 0.5, 1.0], keys: i === 0 ? [[-0.3, 'fE', 0], [-0.16, 'fG', 0.14, 'in'], [0, 'fT', 0.16, 'in'], [0.22, 'fU', 0.22, 'lin']] : [[0, i === 1 ? 'fU' : 'fV', 0.2, 'in'], [0.2, i === 1 ? 'fU' : 'fV', 0]] })), [
      { at: 18.85, day: 1, input: 'guard', wt: 11, str: 0.45, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.3, 0.6], big: true, keys: [[-0.84, 'hPt', 0], [-0.64, 'hCr', 0.18], [-0.52, 'hCr', 0], [-0.42, 'hO', 0.1, 'out'], [-0.24, 'hO', 0], [-0.13, 'hG', 0.1], [0, 'hC', 0.13, 'in'], [0.1, 'hF', 0.1, 'out'], [0.34, 'hO', 0.2], [0.44, 'hrA', 0.08], [0.54, 'hrB', 0.1, 'lin'], [0.63, 'hrA', 0.09, 'lin'], [0.72, 'hrB', 0.09, 'lin'], [0.82, 'hT0', 0.1, 'out'], [0.96, 'hP', 0.14], [1.48, 'hP', 0], [1.64, 'hW', 0.16, 'out']] },
      { at: 21.27, day: 2, input: 'guard', wt: 11, str: 0.45, wind: -0.3, sfx: 'rvHeavy', holds: [0, 0.35], big: true, keys: [[-0.53, 'hW', 0], [-0.39, 'hTh', 0.12, 'in'], [-0.22, 'hTh2', 0.16, 'out'], [0, 'hTh2', 0.1], [0.24, 'hTh2', 0], [0.4, 'hU0', 0.16], [0.6, 'hU', 0.2, 'out'], [1.2, 'hU2', 0.6, 'lin'], [1.43, 'hU2', 0], [1.62, 'hB1', 0.19, 'in'], [1.75, 'hB2', 0.12, 'out'], [1.92, 'hB3', 0.16]] },
    ], [0, 1, 2].map(i => ({ at: 24.23, day: 3, same: i, crash: true, input: 'guard', wt: 16, str: 0.7, wind: -0.4, sfx: 'rvHeavy', big: true, burst: true, holds: i ? undefined : [0, 0.36, 0.72], keys: i ? [] : [[-0.68, 'hB3', 0], [-0.6, 'hK', 0.07], [-0.48, 'hV', 0.1, 'out'], [-0.3, 'hV2', 0.17], [-0.24, 'hV2', 0], [0, 'hS', 0.22, 'in']] }))),
    tail: [[0.12, 'hS2', 0.12, 'out'], [0.62, 'hS2', 0], [0.9, 'hS3', 0.28], [1.3, 'fX', 0.4], [1.5, 'fX1', 0.2], [1.62, 'fX1', 0], [1.94, 'fS', 0.32], [2.4, 'fS2', 0.4], [2.7, 'fX1', 0.26], [2.8, 'fX1', 0], [2.96, 'fJ', 0.16], [3.02, 'fJ', 0], [3.16, 'fK', 0.14, 'out'], [3.8, 'fK', 0], [3.97, 'uL', 0.14, 'in'], [4.24, 'up', 0.22], [4.4, 'idle', 0.16]], end: 4.5,
  },
});

KITS.sister = { get name() { return typeof nameIn === 'undefined' ? 'Sister' : nameIn('{sister}'); }, art: 'sister', boss: true, hp: 15000, stats: { str: 60, mag: 60, def: 20, res: 20, spd: 42, eva: 4 }, stagger: 60, weak: [], resist: ['fire'], immune: ['burn', 'stun', 'sleep'],
  moves: ['sisThree', 'sisElbow', 'sisRoof', 'sisScarf', 'sisCircle', 'sisUp', 'sisLight'],
  ai(F, u) { const m = u.mem, L = ['sisThree', 'sisElbow', 'sisRoof', 'sisScarf', 'sisUp'].concat(F.living('hero').length > 1 ? ['sisCircle'] : []).filter(id => id !== m.last && id !== m.last2); if (u.hp <= u.hpMax / 4 && !m.light) { m.light = true; return 'sisLight'; } m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)]); } };
FIGHTS.sister = { get name() { return typeof nameIn === 'undefined' ? 'Sister' : nameIn('{sister}'); }, field: 'woundin', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sister', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.sisterAct = withParty(FIGHTS.sister, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
