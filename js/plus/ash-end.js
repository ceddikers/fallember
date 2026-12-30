'use strict';
// ASH'S FOUR LAST MOVES (docs/plan/91-every-move-again-ash.md): what they do and how he stands. Their films are in js/plus/ash-end-split.js, -runaway.js,
// -ashfall.js and -every.js, and what they share in js/plus/ash-end-kit.js. The user: "definitely end game, super cool looking moves".
// Runaway Blade 33, Ashfall 38, Split Second 43 and Every Ember (an ultimate) 48. Each is a film with real presses: a tap as each hit lands (m.scene.live).
{
  // ---------------------------------------------------------------- how he stands
  const P = GCH.poses, ash = (n, m, x) => { P[n] = gcFlat(ashPose(...m), Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x)); };
  // Split Second. The walk: low and long, his head down, the sword trailing with its point on the floor. A foot down in front (A his left, B his right), and
  // between them the other one coming through
  const low = [-2.86, -0.36];
  ash('spStand', [[0, 13.5, 2], [9, -8], [-7, 13, 42], low, 0.12, [3, -12, 46]]);
  ash('spWalkA', [[3, 10.6, 7], [18, -15, 0, 3], [-10, 14, 41], low, 0.22, [-7, -14, 46]]);
  ash('spWalkA2', [[2, 12.6, 6], [2, -4, 0, 6], [-8, 14, 43], low, 0.08, [1, -13, 47]]);
  ash('spWalkB', [[3, 10.6, 7], [-15, 18, 3, 0], [-7, 14, 41], low, -0.1, [10, -11, 48]]);
  ash('spWalkB2', [[2, 12.6, 6], [-4, 2, 6, 0], [-8, 14, 43], low, 0.06, [3, -13, 47]]);
  // the last step goes long, and he sinks behind the blade; and further
  ash('spSet', [[0, 10, 5], [13, -10], [0, -4, 52], [-3.05, -0.12], 0.7, [6, -8, 54]]);
  ash('spCoil', [[-3, 6, 8], [14, -13], [2, -6, 50], [-3.0, 0.05], 0.9, [8, -8, 52]], { coil: 1 });
  // through it: the hips first, the blade coming round, out in front, and past
  ash('spGo1', [[4, 8, 8], [18, -12, 0, 3], [18, 2, 56], [-1.5, 0.02], 0.3, [-2, -12, 56]]);
  ash('spGo2', [[8, 9, 7], [19, -14, 0, 4], [30, 7, 60], [-0.45, 0.08], -0.25, [-6, -14, 60]]);
  ash('spGo3', [[8, 8, 6], [19, -14, 0, 3], [32, 5, 63], [-0.1, 0.12], -0.4, [-8, -14, 60]]);
  ash('spEnd', [[7, 8, 5], [18, -13], [30, 4, 66], [0.1, 0.16], -0.5, [-8, -14, 60]]);
  ash('spRise', [[2, 14, 1], [9, -8], [16, 12, 58], [-0.3, -0.35], -0.15, [0, -12, 50]]);
  ash('spDone', [[0, 16.5, -1], [6, -6], [9, 13, 50], [-0.45, -0.85], 0.02, [1, -12, 48]]);
  ash('spFlick', [[1, 15, 1], [8, -7], [4, 17, 45], [-1.9, -0.75], -0.3, [2, -12, 50]]);

  // Runaway Blade. Wound right up, thrown; after it with nothing in his hands; boot first into it; up after it, upside down with it, over and over, down
  ash('rbWind', [[-6, 10, -5], [11, -15], [-22, 12, 54], [-2.9, 0.4], 0.75, [15, -10, 50]]);
  ash('rbWind2', [[-8, 8.5, -7], [12, -16, 2, 0], [-25, 10, 52], [-3.1, 0.25], 0.95, [17, -8, 52]]);
  ash('rbWhip', [[2, 9, 6], [16, -14], [8, 24, 54], [-1.3, 0.12], 0.05, [2, -14, 50]]);
  ash('rbThrow', [[9, 8, 14], [20, -16, 0, 5], [32, -2, 48], [0.35, -0.1], -0.65, [-12, -15, 58]]);
  ash('rbRunA', [[4, 12, 9], [17, -15, 2, 9], [-15, 15, 46], [-2.8, -0.2], 0.25, [-14, -13, 50]]);
  ash('rbRunA2', [[4, 14, 8], [3, 0, 0, 9], [-15, 15, 47], [-2.8, -0.2], 0.05, [-14, -13, 50]]);
  ash('rbRunB', [[4, 12, 9], [-15, 17, 9, 2], [-14, 15, 46], [-2.8, -0.2], -0.2, [-13, -13, 50]]);
  ash('rbRunB2', [[4, 14, 8], [0, 3, 9, 0], [-15, 15, 47], [-2.8, -0.2], 0.05, [-14, -13, 50]]);
  ash('rbTuck', [[-1, 16, 3], [10, 2, 15, 10], [-12, 14, 50], [-2.8, 0], 0.3, [8, -13, 54]]);
  ash('rbKick', [[-8, 17, -15], [27, -3, 19, 9], [-20, 14, 50], [-2.8, 0], 0.45, [2, -16, 56]]);
  ash('rbStep', [[3, 11, 10], [12, 4, 6, 0], [-8, 14, 44], [-2.8, 0], 0.1, [6, -13, 48]]);
  ash('rbUp', [[4, 19, 4], [-5, -13, 6, 0], [13, 9, 76], [0.6, 1.2], -0.35, [-9, -13, 46]]);
  ash('rbCatch', [[0, 16, -6], [9, -9, 12, 3], [17, 10, 74], [0.2, 0.7], -0.3, [-14, -15, 58]], { roll: -180, piv: 26 });
  ash('rbHang', [[0, 16, -10], [13, -10, 15, 5], [22, 8, 70], [0.1, 0.25], -0.5, [-17, -14, 62]], { roll: -196, piv: 26 });
  ash('rbCoil', [[-11, 10, 14], [9, 1, 9, 9], [6, 13, 62], [-0.6, 1.3], 0.3, [6, -12, 52]], { roll: -150, piv: 16 });
  ash('rbSpun', [[-11, 10, 14], [9, 1, 9, 9], [18, 10, 56], [0.1, 0.5], 0, [6, -12, 52]], { roll: 690, piv: 16 });
  ash('rbLand', [[7, 5.5, 13], [18, -15], [26, 4, 33], [0.05, -0.42], -0.45, [-12, -15, 58]]);
  ash('rbHeld', [[6, 6, 11], [17, -14], [24, 5, 33], [0.05, -0.4], -0.35, [-10, -14, 54]]);
  // (the extra hit) down on the grip with both hands; torn up out of the floor and let go; his back to it; a hand out; and it's in it
  ash('rbGrip', [[1, 4.2, 13], [16, -14], [15, 5, 29], [0.05, -1.05], 0.25, [14, -4, 31]]);
  ash('rbRip', [[4, 18.5, -7], [7, -11, 0, 7], [13, 8, 98], [0.3, 1.35], -0.45, [-13, -14, 60]]);
  ash('rbAway', [[0, 15.8, -1], [5, -6], [1, 13, 40], [-0.5, -0.95], 0, [0, -12, 42]]);
  ash('rbOpen', [[0, 15.8, -2], [5, -6], [9, 19, 60], [0.25, 0.95], -0.1, [0, -12, 43]]);
  ash('rbTaken', [[0, 14.4, 1], [7, -7], [8, 17, 47], [-0.25, -0.8], -0.05, [0, -12, 44]]);
  ash('rbPull', [[0, 13, 0], [10, -9], [2, 16, 58], [-1.6, 0.9], 0.2, [4, -12, 50]]);

  // Ashfall. He lets go of himself; up there with the point down; down; on one knee with the blade in the floor
  ash('afStand', [[0, 15.5, 1], [5, -6], [11, 9, 48], [0.15, -0.85], 0, [6, -10, 48]]);
  ash('afLet', [[-1, 15.5, -6], [6, -7], [10, 20, 58], [0.9, -0.55], -0.1, [2, -22, 60]]);
  ash('afTop', [[0, 17, 7], [9, -7, 13, 7], [7, 7, 84], [0.2, 1.05], 0.1, [6, -8, 80]]);
  ash('afDrop', [[2, 17, 5], [7, -6, 15, 10], [13, 5, 56], [0.05, -1.3], 0, [12, -4, 58]]);
  ash('afLand', [[3, 5.5, 9], [14, -13], [19, 4, 38], [0.05, -1.15], -0.1, [17, -3, 40]]);
  // up there, the sword brought over; and (the extra hit) both hands turning it in the floor, and letting it do the rest
  ash('afTop2', [[-2, 17.4, 2], [11, -5, 15, 9], [3, 15, 92], [-0.35, 1.45], 0.1, [2, 1, 88]]);
  ash('afTurn', [[1, 7.5, 3], [15, -14], [16, 9, 46], [-0.3, -1.1], 0.25, [14, 2, 48]]);
  ash('afTurn2', [[-1, 6, -3], [16, -14], [14, 3, 44], [0.4, -1.15], -0.35, [12, -5, 46]]);
  ash('afUp', [[1, 13.5, 1], [9, -9], [14, 8, 48], [0.1, -1], 0, [4, -12, 48]]);

  // Every Ember. The sword held up in front of him; its point let down at them; down behind it. Then the cuts: over and down, back across, up, across, down, up, over
  ash('evHold', [[0, 16, -1], [5, -5], [9, 3, 43], [0.1, 1.42], 0, [8, -4, 38]]);
  ash('evIn', [[-1, 16.6, -5], [5, -5], [8, 4, 45], [0.1, 1.5], 0.05, [7, -3, 40]]);
  ash('evBow', [[1, 15.6, 5], [5, -6], [10, 3, 40], [0.05, 1.32], 0, [9, -4, 35]]);
  ash('evAim', [[2, 14.6, 2], [9, -9], [24, 7, 58], [0, 0.06], -0.3, [-4, -13, 48]]);
  ash('evCoil', [[-4, 6.5, 9], [14, -13], [-2, -6, 52], [-3.0, 0.15], 0.95, [9, -8, 52]], { coil: 1 });
  ash('evLeap', [[2, 17, 4], [8, -9, 14, 5], [-8, 12, 76], [-2.7, 0.75], 0.45, [8, -13, 62]]);
  ash('evDown', [[5, 9, 11], [17, -14, 0, 3], [28, 3, 34], [0.05, -0.55], -0.45, [-10, -14, 58]]);
  ash('evTurn', [[-2, 13, -3], [10, -9, 7, 0], [-12, 9, 72], [-2.6, 0.8], 0.6, [10, -11, 54]]);
  ash('evSink', [[1, 5.5, 10], [13, -13], [-6, 7, 28], [-2.8, -0.5], 0.6, [10, -9, 46]]);
  ash('evUp', [[3, 20, 0], [2, -9, 9, 0], [11, 7, 82], [0.3, 1.35], -0.35, [-8, -12, 42]]);
  ash('evOver', [[8, 16, 13], [-8, -17, 17, 12], [30, 3, 60], [0.02, 0.02], -0.5, [-13, -14, 60]]);
  ash('evFall', [[3, 17, 11], [4, -8, 17, 12], [15, 5, 46], [0.05, -1.2], 0, [13, -4, 48]]);
  ash('evKneel', [[4, 5.5, 13], [15, -13], [20, 4, 31], [0.05, -0.95], -0.2, [17, -4, 34]]);
  ash('evLook', [[0, 15.8, -5], [7, -7], [2, 13, 46], [-0.6, -0.85], 0.05, [0, -12, 46]]);
  // on the guard: easy, one hand on the grip; down with both; what's left of him coming down slowly; and the sword held up to catch the last of it
  // (up the flat of the blade: as long a step as he has, one knee high and the other leg stretched out behind him, bent right into the slope, the sword out behind him)
  ash('evRunA', [[7, 13, 15], [22, -24, 9, 13], [-15, 14, 46], [-2.9, 0.4], 0.42, [-15, -13, 46]]);
  ash('evRunA2', [[6, 17, 13], [9, -6, 0, 19], [-13, 14, 48], [-2.9, 0.46], 0.1, [-2, -14, 50]]);
  ash('evRunB', [[7, 13, 15], [-24, 22, 13, 9], [-12, 14, 47], [-2.9, 0.4], -0.34, [16, -12, 56]]);
  ash('evRunB2', [[6, 17, 13], [-6, 9, 19, 0], [-13, 14, 48], [-2.9, 0.46], -0.02, [4, -14, 52]]);
  ash('evRide', [[0, 15.6, -2], [6, -5], [-9, 12, 44], [-2.6, -0.6], -0.2, [21, 2, 50]]);
  ash('evPull', [[-2, 14.5, -5], [8, -7], [17, 5, 64], [0.1, -1.42], 0, [20, -1, 54]]);
  ash('evDrive', [[2, 6.5, 12], [9, -8], [16, 5, 34], [0.1, -1.1], -0.1, [15, -4, 34]]);
  // down on the guard where he lands on it, a hand to the grip; both hands on it, his weight down; off it backward; and down again a long way back, one leg out in front
  ash('evGuard', [[1, 5.5, 9], [13, -12], [-9, 11, 30], [-2.7, -0.3], 0.3, [19, 0, 34]]);
  ash('evTake', [[0, 9.5, 8], [11, -11], [17, 5, 44], [0.1, -1.42], 0.1, [19, -1, 36]]);
  ash('evCoil3', [[-3, 5, 4], [11, -12], [4, 9, 40], [-0.4, 0.5], 0.3, [8, -10, 44]]);
  ash('evBack', [[-5, 17, -14], [17, 6, 17, 12], [7, 15, 62], [0.35, 0.75], 0.25, [-4, -17, 66]]);
  ash('evSlide', [[-6, 5.5, 9], [21, -10], [-10, 13, 36], [-2.6, -0.1], 0.45, [15, -9, 22]]);
  ash('evFloat', [[0, 17, -7], [4, -6, 9, 4], [-6, 15, 52], [-2.4, -0.7], 0.1, [5, -19, 56]]);
  ash('evCatch', [[0, 16.4, -4], [6, -7], [11, 7, 66], [0.15, 1.25], -0.15, [0, -12, 46]]);

  // (the extra hit) the sword drawn back beside his head; and brought down to point at them
  ash('evCoil2', [[-4, 11, -3], [11, -12], [-10, 9, 68], [-0.12, 0.18], 0.6, [13, -9, 60]]);
  ash('evPoint', [[4, 13.6, 5], [13, -11], [27, 6, 60], [0, 0.04], -0.4, [-7, -13, 50]]);

  // ---------------------------------------------------------------- what they do
  const learn = (id, lv, m) => { MOVES[id] = Object.assign({ who: 'hero', el: 'fire', noCut: true, reach: 50 }, m); (m.ult ? ARTS.hero.ults : ARTS.hero.skills).push(id); LEARN.hero[id] = { lv }; };
  learn('runawayBlade', 33, {
    name: 'Runaway Blade', cost: 4, delay: 1.2, power: 0.85, kind: 'press',
    hint: 'Throw the sword at one enemy, then go and get it.',
    note: 'Press at the throw, the kick, the catch and the landing.',
    lead: [[0.26, 'rbWind', 0.2]],
    blows: [
      { at: 0.62, input: 'press', beat: true, wt: 0, wind: -0.2, keys: [[-0.1, 'rbWind2', 0.12], [0, 'rbThrow', 0.06, 'in']] },
      { at: 0.84, input: 'auto', from: 0, wt: 5, str: 0.58, mag: 0.24, keys: [[0, 'rbThrow', 0.1]] },
      { at: 1.12, input: 'auto', from: 0, wt: 4, str: 0.47, mag: 0.24, keys: [[0, 'rbRunA', 0.1]] },
      { at: 1.38, input: 'auto', from: 0, wt: 4, str: 0.47, mag: 0.24, keys: [[0, 'rbTuck', 0.1]] },
      { at: 1.66, input: 'press', wt: 9, str: 2.9, mag: 0.45, keys: [[0, 'rbKick', 0.07, 'in']] },
      { at: 2.56, input: 'press', beat: true, wt: 0, wind: -0.2, keys: [[0, 'rbCatch', 0.06, 'in']] },
      { at: 3.6, input: 'press', wt: 14, str: 4.7, mag: 1.55, keys: [[0, 'rbLand', 0.06, 'in']] },
    ],
    tail: [[0.4, 'rbHeld', 0.1], [1.0, 'home', 0.3]], end: 1.3,
  });
  learn('ashfall', 38, {
    name: 'Ashfall', cost: 5, delay: 1.4, power: 0.74, kind: 'press', all: true,
    hint: 'Turn to ash, move through every enemy, and come down on fire.',
    note: 'Time every press and land cleanly to Blind every enemy for 3 turns, or 2 on a boss.',
    lead: [[0.3, 'afStand', 0.24]],
    blows: [
      { at: 0.82, input: 'press', beat: true, wt: 0, wind: -0.2, keys: [[0, 'afLet', 0.14]] },
      { at: 1.66, input: 'press', all: true, wt: 6, str: 1.3, mag: 0.85, keys: [[0, 'afLet', 0.1]] },
      { at: 2.24, input: 'press', all: true, wt: 6, str: 1.3, mag: 0.85, keys: [[0, 'afLet', 0.1]] },
      { at: 3.86, input: 'press', beat: true, wt: 0, wind: -0.2, keys: [[0, 'afDrop', 0.06, 'in']] },
      { at: 4.04, input: 'auto', from: 3, all: true, wt: 14, str: 2.8, mag: 2.55, inflict: { id: 'blind' }, cleanOnly: true, keys: [[0, 'afLand', 0.06, 'in']] },
    ],
    tail: [[0.6, 'afUp', 0.2], [1.3, 'home', 0.3]], end: 1.6,
  });
  learn('splitSecond', 43, {
    name: 'Split Second', cost: 5, delay: 1.3, power: 0.68, kind: 'press',
    hint: 'Walk up to one enemy and cut it once.',
    note: 'A Clean slash spends 2 embers if available for 25% more damage on that slash.',
    lead: [[0.2, 'spStand', 0.2]],
    blows: [
      { at: 3.3, input: 'press', beat: true, wt: 0, wind: -0.3, keys: [[-0.3, 'spCoil', 0.2], [0, 'spGo2', 0.06, 'in']] },
      { at: 4.8, input: 'auto', wt: 16, str: 12.25, mag: 4.6, emberCut: 0.25, keys: [[0, 'spDone', 0.1]] },
    ],
    tail: [[0.4, 'spFlick', 0.1], [1.4, 'home', 0.3]], end: 1.8,
  });
  learn('everyEmber', 48, {
    name: 'Every Ember', cost: 6, delay: 1.8, power: 0.76, kind: 'ult', ult: true,
    hint: 'Cut a sword as tall as the sky and bring it down on one enemy.',
    note: 'Deals more damage to one enemy than anything else {hero} can do.',
    lead: [[0.3, 'evHold', 0.24]],
    // (seven keys at the start, then it plays by itself: seven cuts, the point going in, the guard slamming down on them, and all of it going off)
    blows: [
      { at: 2.54, input: 'auto', wt: 6, str: 1.2, mag: 0.6, wind: -0.2, keys: [[0, 'evDown', 0.06, 'in']] },
      { at: 3.2, input: 'auto', wt: 6, str: 1.25, mag: 0.6, keys: [[0, 'evUp', 0.06, 'in']] },
      { at: 3.78, input: 'auto', wt: 6, str: 1.35, mag: 0.7, keys: [[0, 'evUp', 0.06, 'in']] },
      { at: 4.28, input: 'auto', wt: 6, str: 1.4, mag: 0.7, keys: [[0, 'evOver', 0.06, 'in']] },
      { at: 4.7, input: 'auto', wt: 7, str: 1.5, mag: 0.75, keys: [[0, 'evDown', 0.06, 'in']] },
      { at: 5.04, input: 'auto', wt: 7, str: 1.6, mag: 0.8, keys: [[0, 'evUp', 0.06, 'in']] },
      { at: 5.78, input: 'auto', wt: 10, str: 2.1, mag: 1.05, keys: [[0, 'evOver', 0.06, 'in']] },
      { at: 12.82, input: 'auto', wt: 14, str: 3.5, mag: 2.5, keys: [[0, 'evDrive', 0.06, 'in']] },
      { at: 13.38, input: 'auto', wt: 10, str: 2.6, mag: 1.9, keys: [[0, 'evDrive', 0.06, 'in']] },
      { at: 13.6, input: 'auto', wt: 14, str: 5.6, mag: 4.1, keys: [[0, 'evDrive', 0.06, 'in']] },
    ],
    tail: [[1.8, 'evLook', 0.3], [3.6, 'home', 0.3]], end: 5,
  });
}
