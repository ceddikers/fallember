'use strict';
// ARROWSTEP (v0.71.0), the duelist and the archer: their pair move (plan 28, third draft). It plays as a scene in the
// Red Canyon at sunset (painted here), through js/pairscene.js, with effects of its own here (m.pair.fx, m.pair.land).
// The WOW moment: a fan of a dozen arrows, slowed right down; he blinks onto every one and leaves a copy of himself
// standing on each, then all twelve cut at once.
//
//   the pose       her bow up; his rapier up in a salute. ARROW in her green, STEP in his violet.
//   arrowsteps     six keys in turns: she shoots; he blinks to the arrowhead and cuts with it, leaving a Mark.
//   the walls      four of her keys: arrows into the canyon walls above them; he blinks to each, kicks off it and
//                  comes down through one of them.
//   the fan        her key: twelve arrows at once, fanned over them. Slow motion: he blinks onto every arrow and
//                  leaves a copy of himself on each. His key: all twelve cut at once.
//   the copies     five keys in turns: each of hers sends a few copies in with her arrow, each of his takes a few
//                  in with him; they are used up.
//   the drill      his key: a leap into a spin, a wheel of violet coming down onto her line. Her key: she shoots
//                  through the middle of it; the arrow comes out as a violet and green drill through all of them,
//                  and every Mark goes off.
//   back to back   he lands beside her, back to back, and they look out at what's left.

const AS = {
  pose: 4.1, step: [4.75, 5.65, 6.55], fly: 0.3, meet: 0.24,
  wall: [7.45, 8.0, 8.55, 9.1], stick: 0.16, perch: 0.2, kick: 0.33, dive: 0.44,
  fan: 9.95, blink0: 10.12, gap: 0.095, all: 11.55,
  turn: [12.3, 12.75, 13.2, 13.65, 14.1],
  leap: 14.5, spin: 14.75, drill: 15.45, land: 15.95, b2b: 16.35, home: 17.95, finish: 18.7,
};
AS.blink = Array.from({ length: 12 }, (_, j) => +(AS.blink0 + j * AS.gap).toFixed(3));
const AS_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];          // his violet, darkest to white
const AS_GREEN = ['#0e2414', '#1f5a26', '#3fae3a', '#9ae878', '#f0ffe0'];          // her green
const AS_VSPARK = [AS_DUEL[4], AS_DUEL[3], AS_DUEL[2]], AS_GSPARK = [AS_GREEN[4], AS_GREEN[3], AS_GREEN[2]];
const AS_ROCK = ['#f0c890', '#c07848', '#6a3428'];
// the fan: where each of the twelve arrows hangs (across over them, the heights taking turns), and the pose he (and
// the copy he leaves) takes on it
const AS_FAN_X = j => lerp(334, 604, j / 11);
const AS_FAN_UP = [70, 128, 96, 150, 78, 122, 104, 146, 74, 118, 92, 138];
const AS_FAN_P = ['fxHi', 'fxUp', 'fxPt', 'fxRise', 'fxHiB', 'fxT', 'fxPtUp', 'fxUp', 'fxHi', 'fxRise', 'fxPt', 'fxHiB'];
// after the cut all at once: where each copy comes out, round them on the floor, low and ready (side: which side of
// its enemy), and which of the five turns uses it up
const AS_AFT_P = ['fxLo', 'siA', 'fxLoB', 'axF', 'fxLo', 'siB', 'fxLoB', 'baF', 'fxLo', 'siA', 'fxLoB', 'axF'];
const AS_GROUP = [[0, 1, 2], [3, 4], [5, 6, 7], [8, 9], [10, 11]];
const asGroupOf = j => AS_GROUP.findIndex(G => G.includes(j));
// his three cuts in the arrowsteps, each its own
const AS_STEP_CUT = [
  [[-0.07, 'thG', 0.03], [0, 'th', 0.03, 'in'], [0.12, 'thF', 0.08, 'out'], [0.4, 'ready', 0.15]],
  [[-0.07, 'cutG', 0.03], [0, 'cut', 0.03, 'in'], [0.12, 'cutF', 0.08, 'out'], [0.4, 'ready', 0.15]],
  [[-0.07, 'upG', 0.03], [0, 'up', 0.03, 'in'], [0.12, 'upF', 0.08, 'out'], [0.4, 'ready', 0.15]],
];

MOVES.arrowstep = (function () {
  const B = [];
  // the arrowsteps: her key (a shot at the k-th of them), his press as he meets the arrowhead, her arrow landing
  AS.step.forEach((at, k) => {
    const her = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.3, sfx: 'draw', ult: 'charge', pairRune: k, asShot: k, keys: [] });
    B.push({ at: at + AS.meet, input: 'press', hop: k, wt: 4, str: 0.6, mark: 1, wind: -0.1, sfx: 'brBlink', asStep: k, keys: AS_STEP_CUT[k] });
    B.push({ at: at + AS.fly, input: 'auto', partner: true, from: her, hop: k, wt: 2, str: 0.5, asPin: k, keys: [] });
  });
  // the walls: her key, an arrow into the rock above them; he blinks onto it, kicks off and comes down through one
  AS.wall.forEach((at, k) => {
    const her = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'draw', ult: 'charge', pairRune: 3 + k, asWall: k, keys: [] });
    B.push({ at: at + AS.dive, input: 'auto', from: her, hop: k, wt: 3, str: 0.55, mark: 1, asDive: k,
      keys: [[AS.perch - AS.dive, 'axCr', 0.03], [AS.kick - AS.dive - 0.03, 'axCr', 0.02], [AS.kick - AS.dive, 'fxRise', 0.04, 'out'], [-0.05, 'fxDv', 0.03, 'in'],
        [0, 'fxT', 0.03, 'in'], [0.1, 'fxLo', 0.06, 'out'], [k === 3 ? 0.3 : 0.25, 'ready', 0.1]] });
  });
  // the fan: her key; then his blinks onto all twelve (on the scene's path), and his key: all twelve cut at once
  B.push({ at: AS.fan, input: 'press', beat: true, wt: 0, wind: -0.45, sfx: 'draw', ult: 'charge', pairRune: 7, asFan: true, keys: [] });
  B.push({ at: AS.all, input: 'press', hop: 0, all: true, wt: 10, str: 1.3, mark: 2, wind: -0.2, sfx: 'brBlink', asAll: true,
    keys: [[AS.blink0 - 0.12 - AS.all, 'hop', 0.04], ...AS.blink.map((T, j) => [T - 0.03 - AS.all, AS_FAN_P[j], 0.03, 'in']),
      [-0.14, 'fxG', 0.06], [0, 'fxDv', 0.03, 'in'], [0.12, 'fxLo', 0.08, 'out'], [0.45, 'ready', 0.2]] });
  // the copies, used up in five turns: hers (an arrow, with copies running in beside it) and his (a lunge through, the
  // copies with him)
  AS.turn.forEach((at, i) => {
    if (i % 2 === 0) {
      const her = B.length;
      B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'draw', ult: 'charge', pairRune: 8 + i, asTurn: i, keys: [] });
      B.push({ at: at + 0.1, input: 'auto', partner: true, from: her, hop: i, wt: 3, str: 0.65, asTurnHit: i, keys: [] });
    } else {
      B.push({ at, input: 'press', hop: i, wt: 4, str: 0.65, mark: 1, wind: -0.1, sfx: 'brBlink', asTurn: i,
        keys: i === 1 ? [[-0.08, 'baG', 0.04], [-0.03, 'baHop', 0.03], [0, 'ba', 0.03, 'in'], [0.14, 'baF', 0.08, 'out'], [0.36, 'ready', 0.12]]
          : [[-0.08, 'spTk', 0.04], [0, 'spCut', 0.03, 'in'], [0.14, 'spCutF', 0.08, 'out'], [0.36, 'ready', 0.12]] });
    }
  });
  // the drill: his leap into the spin (a cut on all of them as the wheel comes round), her shot through it, and every
  // Mark going off
  const spinPoses = [];
  // (up in the air an axel, turning; coming down onto her line a pirouette on his toes, so the wheel sits on it)
  for (let q = AS.leap + 0.1, i = 0; q < AS.drill + 0.1; q += 0.07, i++) spinPoses.push([q - AS.spin, q > AS.drill - 0.3 ? (i % 2 ? 'spB' : 'spA') : (i % 2 ? 'axB' : 'axA2'), 0.03]);
  B.push({ at: AS.spin, input: 'press', hop: 0, all: true, wt: 3, str: 0.4, mark: 1, wind: -0.15, sfx: 'windB', asSpin: true,
    keys: [[AS.leap - 0.12 - AS.spin, 'axCr', 0.06], ...spinPoses, [AS.land - 0.06 - AS.spin, 'axL', 0.04, 'in'], [AS.land + 0.12 - AS.spin, 'axF', 0.1, 'out'], [AS.land + 0.32 - AS.spin, 'ready', 0.15]] });
  const her = B.length;
  B.push({ at: AS.drill, input: 'press', beat: true, wt: 0, wind: -0.5, sfx: 'draw', pairRune: 13, asDrill: true, keys: [] });
  B.push({ at: AS.drill + 0.1, input: 'auto', partner: true, from: her, hop: 0, all: true, wt: 8, str: 1.5, asBore: true, keys: [] });
  B.push({ at: AS.drill + 0.18, input: 'auto', from: her, hop: 0, all: true, wt: 10, str: 1.1, reap: 1, asProc: true, keys: [] });
  return {
    name: 'Arrowstep', who: 'duelist', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, hops: true,
    hint: "Leap between Tess's arrows to hit all enemies. Enter at least half the keys in order to build Marks.",
    note: 'The last hit then spends all Marks for +100% damage per Mark. Once per fight. Uses both turns and both full ultimate rings. Both must be in the front three.',
    qte: { groups: Array.from({ length: 19 }, (_, i) => [i]) },
    lead: [[0.14, 'salute', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [AS.pose - 0.1, 'salute', 0.14, 'out'], [AS.step[0] + AS.meet - 0.45, 'ready', 0.3]],
    blows: B,
    tail: [[AS.home - AS.drill - 0.18, 'ready', 0.2], [AS.finish - AS.drill - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'archer', area: 'canyon', portAt: 1.05, bannerOut: 1.0, finish: AS.finish,
      place: { actor: [256, 292], partner: [188, 282] },
      lines: [[2.5, 'archer', 'Keep up.', 0.9], [3.3, 'duelist', 'Lead the way.', 0.7]],
      title: [AS.pose + 0.05, [['ARROW', 'archer'], ['STEP', 'duelist']], 1.0],
      // slow motion on the fan (all twelve blinks), the cut all at once, and the drill
      slow: [[AS.fan + 0.04, AS.all - AS.fan - 0.06, 0.32], [AS.all - 0.02, 0.1, 0.2], [AS.drill - 0.03, 0.26, 0.3]],
      cutins: [[AS.fan - 0.46, 'duelist', 0.45, { y: 46, side: 1 }], [AS.drill - 0.5, 'archer', 0.5, { y: 236, side: -1 }]],
      // the stage dims for the fan, so the copies stand out against it; back as they cut
      dim: q => 0.35 * smooth(clamp((q - AS.fan) / 0.25, 0, 1)) * (1 - smooth(clamp((q - AS.all) / 0.2, 0, 1))),
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [AS.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [AS.step[0] - 0.35, 'wide', 1.35, 0.2, 0.02],
        [AS.step[1] - 0.2, 'foes', 1.55, 0.2, 0.03],
        [AS.step[2] - 0.2, 'foes', 1.75, 0.15, 0.04],
        [AS.wall[0] - 0.25, 'foes', 1.3, 0.25, 0.02, { dy: -46 }],          // up, to see the walls
        [AS.wall[2] - 0.1, 'foes', 1.45, 0.2, 0.03, { dy: -36 }],
        [AS.fan - 0.55, 'partner', 2.4, 0.2, 0.04],          // her draw, close
        [AS.fan + 0.03, 'foes', 1.12, 0.25, 0.02, { dx: -30, dy: -56 }],          // out wide for the fan
        [AS.blink[6], 'foes', 1.3, 0.7, 0.04, { dy: -50 }],
        [AS.all - 0.06, 'foes', 1.5, 0.05, 0.04, { dy: -20 }],
        [AS.all + 0.3, 'foes', 1.3, 0.3, 0.02],
        [AS.turn[0] - 0.1, 'wide', 1.3, 0.2, 0.02],
        [AS.turn[3] - 0.1, 'foes', 1.5, 0.2, 0.03],
        [AS.leap - 0.05, 'actorUp', 1.9, 0.2, 0.04],
        [AS.drill - 0.45, 'partner', 1.7, 0.15, 0.03, { dx: 70, dy: -10 }],          // her draw, his wheel coming down onto her line
        [AS.drill + 0.02, 'wide', 1.12, 0.06, 0.02],
        [AS.b2b - 0.05, 'pair', 2.7, 0.3, 0.03],
        [AS.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [AS.step[0] + AS.meet, 'speed', 0.25, { at: 'foes', col: '#eadcff', a: 0.35 }],
        [AS.wall[0] + AS.kick, 'speed', 0.3, { at: 'foes', col: '#eadcff', a: 0.35 }],
        [AS.wall[3] + AS.kick, 'speed', 0.3, { at: 'foes', col: '#eadcff', a: 0.4 }],
        [AS.fan, 'speed', 0.4, { at: 'partner', col: '#e0ffd0', a: 0.45 }],
        [AS.all, 'impact', 0.07, { at: 'foes' }], [AS.all + 0.07, 'speed', 0.45, { at: 'foes', col: '#eadcff' }],
        [AS.turn[4], 'speed', 0.3, { at: 'foes', col: '#e0ffd0', a: 0.35 }],
        [AS.spin, 'speed', 0.4, { at: 'actor', col: '#eadcff', a: 0.4 }],
        [AS.drill + 0.1, 'impact', 0.06, { at: 'foes' }], [AS.drill + 0.16, 'speed', 0.6, { at: 'foes', col: '#e0ffd0' }],
      ],
      // where the k-th wall arrow sticks: high on the rock, the left wall and the right taking turns
      wallAt(A, k) { const [, my] = A.mid(), up = [132, 150, 140, 158][k], y = my - up; return { x: Math.round(k % 2 ? rcRight(y) + 12 : rcLeft(y) - 12), up }; },
      // where he spins: in the air on her line, a little way out toward them
      spinAt(A) { const [mx, my] = A.mid(), M = A.home.partner; return { x: Math.round(lerp(M[0], mx, 0.5)) + 10, y: my }; },
      path(A) {
        const H = A.home.actor, M = A.home.partner, [mx, my] = A.mid(), dv = [[0, H[0], H[1], 'cut', 0, false]];
        let x = H[0], y = H[1];
        // the arrowsteps: a blink to the arrowhead, just before the enemy, and the cut
        AS.step.forEach((T, k) => {
          const [fx, fy] = A.foe(k);
          dv.push([T + AS.meet - 0.06, x, y, 'cut', 0, false], [T + AS.meet - 0.04, fx - 34, fy + 1, 'cut', 0, false], [T + AS.meet + 0.2, fx - 26, fy + 1, 'out', 0, false]);
          x = fx - 26; y = fy + 1;
        });
        // the walls: onto the arrow in the rock, a kick off it, down through the enemy and out the other side
        AS.wall.forEach((T, k) => {
          const [fx, fy] = A.foe(k), w = this.wallAt(A, k), s = w.x > fx ? -1 : 1;
          dv.push([T + AS.perch - 0.03, x, y, 'cut', 0, k % 2 === 1], [T + AS.perch, w.x, fy, 'cut', w.up, s < 0], [T + AS.kick, w.x, fy, 'cut', w.up, s < 0],
            [T + AS.dive, fx - s * 6, fy + 1, 'in', 0, s < 0], [T + AS.dive + 0.08, fx + s * 30, fy + 1, 'out', 0, s < 0]);
          x = fx + s * 30; y = fy + 1;
        });
        // back beside her to watch her draw; onto each arrow of the fan in turn; down through them all at once
        dv.push([AS.wall[3] + 0.75, x, y, 'cut', 0, false], [AS.wall[3] + 0.78, M[0] + 40, M[1] + 6, 'cut', 0, false]);
        AS.blink.forEach((T, j) => dv.push([T - 0.03, AS_FAN_X(j), my, 'cut', AS_FAN_UP[j], false]));
        dv.push([AS.all - 0.04, AS_FAN_X(11), my, 'cut', AS_FAN_UP[11], false], [AS.all + 0.06, mx + 6, my + 2, 'in', 0, false], [AS.all + 0.3, mx + 14, my + 2, 'out', 0, false]);
        x = mx + 14; y = my + 2;
        // his two turns: a lunge through the one in his way, to the far side
        AS.turn.forEach((T, i) => {
          if (i % 2 === 0) return;
          const [fx, fy] = A.foe(i);
          dv.push([T - 0.08, x, y, 'cut', 0, false], [T - 0.05, fx - 40, fy + 1, 'cut', 0, false], [T, fx - 18, fy + 1, 'in', 0, false], [T + 0.16, fx + 28, fy + 1, 'out', 0, false], [T + 0.3, fx + 28, fy + 1, 'cut', 0, true]);
          x = fx + 28; y = fy + 1;
        });
        // the spin: up off the floor, round and round on her line, coming down as she shoots
        const P = this.spinAt(A);
        dv.push([AS.leap - 0.05, x, y, 'cut', 0, true], [AS.leap, P.x, P.y, 'cut', 0, false]);
        for (let q = AS.leap + 0.07, i = 0; q < AS.drill + 0.12; q += 0.07, i++) {
          const k = (q - AS.leap) / (AS.drill - AS.leap), up = Math.round(78 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5) * (1 - 0.9 * smooth(clamp((k - 0.3) / 0.7, 0, 1))));
          dv.push([q, P.x, P.y, 'lin', up, i % 2 === 1]);
        }
        dv.push([AS.land, P.x + 22, P.y, 'in', 0, false]);
        // back to back with her: he blinks to her side, turned away from her; then home
        dv.push([AS.b2b - 0.03, P.x + 22, P.y, 'cut', 0, false], [AS.b2b, M[0] + 27, M[1] + 2, 'cut', 0, false]);
        dv.push([AS.home, M[0] + 27, M[1] + 2, 'cut', 0, false], [AS.home + 0.25, (M[0] + 27 + H[0]) / 2, (M[1] + H[1]) / 2, 'out', 24, false], [AS.home + 0.5, H[0], H[1], 'in', 0, false]);
        return { actor: dv, partner: [[0, M[0], M[1], 'cut', 0, false], [AS.b2b, M[0], M[1], 'cut', 0, true], [AS.home + 0.1, M[0], M[1], 'cut', 0, false]] };
      },
      // her own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [AS.pose - 0.1, 'shFull', 0.14, 'out'], [AS.step[0] - 0.5, 'ready', 0.22],
        ...AS.step.flatMap((T, k) => k === 1
          ? [[T - 0.4, 'nock', 0.08], [T - 0.3, 'knDraw', 0.1], [T - 0.15, 'knFull', 0.12], [T, 'knLoose', 0.03, 'in'], [T + 0.12, 'knLooseF', 0.1, 'out']]
          : [[T - 0.4, 'nock', 0.08], [T - 0.3, 'draw', 0.1], [T - 0.15, 'full', 0.12], [T, 'loose', 0.03, 'in'], [T + 0.12, 'looseF', 0.1, 'out']]),
        [AS.step[2] + 0.5, 'ready', 0.15],
        ...AS.wall.flatMap(T => [[T - 0.3, 'nock', 0.06], [T - 0.22, 'drawUp', 0.08], [T - 0.1, 'fullUp', 0.08], [T, 'looseUp', 0.03, 'in'], [T + 0.1, 'looseUpF', 0.08, 'out']]),
        [AS.fan - 0.7, 'nock', 0.12], [AS.fan - 0.5, 'drawUp', 0.15], [AS.fan - 0.28, 'fullUp', 0.2], [AS.fan, 'looseUp', 0.03, 'in'], [AS.fan + 0.14, 'looseUpF', 0.12, 'out'], [AS.all + 0.3, 'ready', 0.2],
        ...[0, 2, 4].flatMap(i => { const T = AS.turn[i]; return [[T - 0.32, 'nock', 0.06], [T - 0.24, 'knDraw', 0.08], [T - 0.12, 'knFull', 0.08], [T, 'knLoose', 0.03, 'in'], [T + 0.1, 'knLooseF', 0.08, 'out']]; }),
        [AS.turn[4] + 0.35, 'ready', 0.15],
        [AS.drill - 0.6, 'nock', 0.1], [AS.drill - 0.45, 'draw', 0.15], [AS.drill - 0.25, 'full', 0.2], [AS.drill, 'loose', 0.03, 'in'], [AS.drill + 0.15, 'looseF', 0.12, 'out'],
        [AS.b2b - 0.05, 'ready', 0.1], [AS.b2b + 0.3, 'settle', 0.3], [AS.home + 0.1, 'ready', 0.2], [AS.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => StepFx.act(V, a, t, due),
      land: (V, e) => StepFx.land(V, e),
    },
  };
})();
PAIR_MOVES['duelist+archer'] = 'arrowstep';

// ---------------------------------------------------------------- what it looks like
const StepFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  hitOf(V, u) { const A = V.artOf(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) }; },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[k % S.foes.length] : a.target; },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, dv = V.of(a.actor), av = V.of(p), S = this.scene(), A = S ? PairScene.api(S) : null;
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const mid = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: his rapier up, a violet gleam up it; her bow up, a green glint on its tip
    if (due('as-pose', T0 + AS.pose)) {
      const T = T0 + AS.pose;
      Sfx.play('rvGlint', T - t); Sfx.play('twang', T - t + 0.08);
      if (FX_KINDS.cfGleam) Fx.kind('cfGleam', { v: dv, t0: T, life: 0.45 });
      Fx.kind('flare', { place: () => V.bladeAt(av), r: 16, ang: 45, life: 0.26, t0: T + 0.08 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: AS_VSPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: AS_GSPARK });
      Fx.sparks({ place: () => V.bladeAt(av), dx: 0, dy: -1, n: 12, speed: 110, t0: T + 0.05, tones: AS_GSPARK });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#f0ffe8', a: 0.14 });
      // the Marks over them, from the first cut to the drill
      Fx.kind('asMarks', { a, t0: T, life: AS.drill + 0.5 - AS.pose });
    }
    // ---- her draws: light gathering on the arrowhead while she holds
    a.blows.forEach(b => {
      const d = b.def; if (d.pairRune == null || !live(b)) return;
      if (due('as-g' + b.i, b.L + d.wind)) Fx.kind('asGather', { v: av, t0: b.L + d.wind, life: -d.wind, big: !!(d.asFan || d.asDrill) });
      if (due('as-tw' + b.i, b.L)) { Sfx.play('twang', b.L - t); const h = V.bladeAt(av); Fx.kind('flare', { x: h.x, y: h.y, r: d.asFan || d.asDrill ? 24 : 13, ang: 0, life: 0.16, t0: b.L }); V.lights.push({ x: h.x, y: h.y, r: 40, col: [200, 255, 170], a: 0.3, t0: b.L, life: 0.18 }); }
    });
    // ---- the arrowsteps: her arrow at the k-th; his blink to its head as it gets there; the arrow on into it
    a.blows.forEach(b => {
      const d = b.def; if (d.asShot == null || !live(b) || !due('as-sh' + b.i, b.L)) return;
      const u = this.foeOf(S, a, d.asShot), h = V.bladeAt(av), c = this.hitOf(V, u);
      Fx.kind('asArrow', { x0: h.x, y0: h.y, x1: c.x, y1: c.y, t0: b.L, life: AS.fly, seed: 40 + b.i });
    });
    a.blows.forEach(b => {
      const d = b.def; if (d.asStep == null || !live(b) || !due('as-st' + b.i, b.L - 0.06)) return;
      const T = b.L - 0.06, f = this.at(a.actor, T - 0.01), to = this.at(a.actor, T + 0.03);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.32, seed: 600 + b.i });
      Fx.ring({ x: to.x, y: to.y, t0: T + 0.02, r0: 3, r1: 22, ry: 0.4, life: 0.25, tones: AS_VSPARK });
    });
    // ---- the walls: her arrow up into the rock; it sticks, chips flying; he appears on it, crouched; the kick off,
    // rock bursting; the streak down through the enemy
    a.blows.forEach(b => {
      const d = b.def; if (d.asWall == null || !live(b) || !A) return;
      const k = d.asWall, w = S.a.move.pair.wallAt(A, k), wy = mid[1] - w.up, T = b.L;
      if (due('as-w' + k, T)) {
        const h = V.bladeAt(av);
        Fx.kind('asArrow', { x0: h.x, y0: h.y, x1: w.x, y1: wy, t0: T, life: AS.stick, seed: 50 + k });
        Fx.kind('asStuck', { x: w.x, y: wy, ang: Math.atan2(wy - h.y, w.x - h.x), t0: T + AS.stick, life: AS.kick - AS.stick + 0.05, seed: 52 + k });
      }
      if (due('as-wh' + k, T + AS.stick)) {
        const Ts = T + AS.stick;
        Sfx.play('thud', Ts - t);
        Fx.sparks({ x: w.x, y: wy, dx: -1, dy: 0.2, n: 10, speed: 120, t0: Ts, tones: AS_ROCK });
        Fx.ring({ x: w.x, y: wy, t0: Ts, r0: 2, r1: 16, ry: 1, life: 0.2, tones: AS_GSPARK });
      }
      if (due('as-wp' + k, T + AS.perch - 0.03)) {
        const Tp = T + AS.perch - 0.03, f = this.at(a.actor, Tp - 0.02);
        Sfx.play('brBlink', Tp - t);
        Fx.kind('cfStreak', { x0: f.x, y0: f.y - f.up - 20, x1: w.x, y1: wy - 14, t0: Tp, life: 0.28, seed: 620 + k });
      }
      if (due('as-wk' + k, T + AS.kick)) {
        const Tk = T + AS.kick, u = this.foeOf(S, a, k), c = this.hitOf(V, u);
        Sfx.play('windB', Tk - t); Sfx.play('crack', Tk - t + 0.02);
        Fx.sparks({ x: w.x, y: wy, dx: w.x > u.x ? 1 : -1, dy: -0.4, n: 18, speed: 160, t0: Tk, tones: AS_ROCK });
        Fx.ring({ x: w.x, y: wy, t0: Tk, r0: 3, r1: 30, ry: 1, life: 0.3, tones: AS_VSPARK });
        Fx.kind('asChips', { x: w.x, y: wy, t0: Tk, life: 0.9, seed: 70 + k });
        Fx.kind('cfStreak', { x0: w.x, y0: wy - 14, x1: c.x + (w.x > u.x ? -38 : 38), y1: c.y + 18, t0: Tk + 0.03, life: 0.35, big: true, seed: 630 + k });
      }
    });
    // ---- the fan: twelve arrows leaving her bow at once, spreading over them and slowing as they go; each holds where
    // he lands on it
    const fan = blow('asFan');
    if (live(fan) && due('as-fan', T0 + AS.fan)) {
      const T = T0 + AS.fan, h = V.bladeAt(av), my = mid[1];
      Sfx.play('windC', T - t + 0.02); Sfx.play('rvGlint', T - t + 0.1);
      a.asFan = AS.blink.map((B, j) => Fx.kind('asFanArrow', { x0: h.x, y0: h.y, x1: AS_FAN_X(j), y1: my - AS_FAN_UP[j] + 1, t0: T, arrive: T0 + B - 0.03, end: T0 + AS.all, life: AS.all - AS.fan + 0.3, seed: 80 + j }));
      Fx.ring({ x: h.x, y: h.y, t0: T, r0: 4, r1: 40, ry: 1, life: 0.35, tones: AS_GSPARK });
      Fx.sparks({ x: h.x, y: h.y, dx: 1, dy: -0.8, n: 20, speed: 200, t0: T, tones: AS_GSPARK });
      V.lights.push({ x: h.x, y: h.y, r: 70, col: [190, 255, 160], a: 0.4, t0: T, life: 0.3 });
    }
    // ---- his blinks onto the arrows, each leaving a copy of him standing on it, in the pose he had there
    if (live(fan)) AS.blink.forEach((B, j) => {
      const T = T0 + B - 0.03;
      if (!due('as-b' + j, T)) return;
      const f = this.at(a.actor, T - 0.01), to = this.at(a.actor, T + 0.01);
      Sfx.play(j % 3 === 2 ? 'windA' : 'brBlink', T - t);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - f.up - 20, x1: to.x, y1: to.y - to.up - 20, t0: T, life: 0.3, thin: j % 2 === 1, seed: 650 + j });
      Fx.ring({ x: to.x, y: to.y - to.up, t0: T + 0.01, r0: 2, r1: 14, ry: 0.4, life: 0.22, tones: AS_VSPARK });
      if (j < 11) {
        const g = asGroupOf(j), [fx, fy] = A ? A.foe(g) : [a.target.x, a.target.y], side = j % 2 ? 1 : -1;
        const ax = fx + side * (30 + (j % 3) * 8), aU = AS_AFT_P[j] === 'axF' ? 0 : (j % 4 === 1 ? 14 : 0);
        Fx.kind('asCopy', { x: AS_FAN_X(j), y: mid[1] - AS_FAN_UP[j], pose: AS_FAN_P[j], flip: false,
          cut: T0 + AS.all, ax, ay: fy + 1 - aU, apose: AS_AFT_P[j], aflip: side > 0,
          go: T0 + AS.turn[g] - 0.05, tx: fx - side * 34, ty: fy, t0: T + 0.095, life: AS.turn[g] + 0.3 - B, seed: 700 + j });
      }
    });
    // ---- all twelve at once: every copy (and he) down through them; the cuts left hanging a moment
    const all = blow('asAll');
    if (live(all) && due('as-all', all.L - 0.03)) {
      const T = all.L - 0.03;
      Sfx.play('csLock', T - t); Sfx.play('windC', T - t + 0.02); Sfx.play('ultBoom', T - t + 0.06);
      this.foes(V, S).forEach((u, i) => {
        const c = this.hitOf(V, u);
        [-50, 20, -14, 62].forEach((an, k) => Fx.kind('cfSlash', { x: c.x + (k - 1.5) * 3, y: c.y + (k % 2 ? -4 : 4), len: 52 + k * 6, ang: an, t0: T + 0.04 + k * 0.015, life: 0.55, seed: 760 + i * 5 + k }));
        Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 18, speed: 210, t0: T + 0.05, tones: AS_VSPARK });
      });
      HeroFx.flashes.push({ t0: T + 0.08, life: 0.3, col: '#7a48e4', a: 0.12 });
      V.shake = { t0: T + 0.05, amp: 5 };
      V.lights.push({ x: mid[0], y: mid[1] - 40, r: 200, col: [180, 130, 255], a: 0.5, t0: T, life: 0.5 });
    }
    // ---- the five turns: hers (an arrow at the i-th, the copies running in with it) and his (a lunge through)
    a.blows.forEach(b => {
      const d = b.def; if (d.asTurn == null || !live(b)) return;
      const i = d.asTurn, u = this.foeOf(S, a, i), c = this.hitOf(V, u);
      if (i % 2 === 0 && due('as-tn' + i, b.L)) {
        const h = V.bladeAt(av);
        Fx.kind('asArrow', { x0: h.x, y0: h.y, x1: c.x, y1: c.y, t0: b.L, life: 0.1, big: true, seed: 90 + i });
      }
      if (i % 2 === 1 && due('as-tn' + i, b.L - 0.06)) {
        const T = b.L - 0.06, f = this.at(a.actor, T - 0.02), to = this.at(a.actor, T + 0.2);
        Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T, life: 0.35, big: true, seed: 670 + i });
      }
    });
    // ---- the spin: off the floor and round, a wheel of violet round him, held until her arrow goes through it
    const spin = blow('asSpin');
    if (live(spin) && due('as-leap', T0 + AS.leap)) {
      const T = T0 + AS.leap, f = this.at(a.actor, T + 0.01);
      Sfx.play('brBlink', T - t); Sfx.play('windB', T - t + 0.1);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 6, t0: T + 0.02 }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 6, t0: T + 0.02 });
      Fx.ring({ x: f.x, y: f.y, t0: T + 0.02, r0: 6, r1: 46, life: 0.4, tones: AS_VSPARK });
    }
    if (live(spin) && due('as-wheel', spin.L - 0.1)) {
      const T = spin.L - 0.1;
      Sfx.play('lmWhirl', T - t);
      a.asWheel = Fx.kind('asWheel', { v: dv, t0: T, life: T0 + AS.drill + 0.16 - T, seed: 91 });
      V.lights.push({ follow: dv, r: 70, col: [180, 130, 255], a: 0.4, t0: T, life: T0 + AS.drill + 0.2 - T });
    }
    // ---- the drill: her arrow through the middle of his wheel, coming out as a violet and green drill through all of
    // them; then every Mark on them goes off
    const drill = blow('asDrill');
    if (live(drill) && due('as-drill', drill.L)) {
      // (straight from her bow at the middle of them, through his wheel where it crosses)
      const T = drill.L, h = V.bladeAt(av), es = this.foes(V, S), hs = es.length ? es.map(u => this.hitOf(V, u)) : [this.hitOf(V, a.target)];
      const gx = hs.reduce((n, c) => n + c.x, 0) / hs.length, gy = hs.reduce((n, c) => n + c.y, 0) / hs.length, wx = dv.x, wy = lerp(h.y, gy, (wx - h.x) / Math.max(1, gx - h.x));
      const ux = gx - h.x, uy = gy - h.y, L = Math.hypot(ux, uy) || 1, X1 = AW + 40, k1 = (X1 - h.x) / (ux / L);
      Sfx.play('windC', T - t); Sfx.play('csBolt', T - t + 0.06); Sfx.play('ultBoom', T - t + 0.1);
      Fx.kind('asDrill', { x0: h.x, y0: h.y, wx, wy, x1: X1, y1: h.y + uy / L * k1, t0: T, life: 0.85, seed: 95 });
      a.asU = [ux / L, uy / L];
      for (const u of es) { Fx.dust({ x: u.x, y: u.y, dir: 1, n: 9, t0: T + 0.1 }); Fx.dust({ x: u.x + 8, y: u.y + 2, dir: 1, n: 6, t0: T + 0.16 }); }
      Fx.ring({ x: wx, y: wy, t0: T + 0.04, r0: 6, r1: 60, ry: 1, life: 0.4, tones: AS_GSPARK });
      Fx.ring({ x: wx, y: wy, t0: T + 0.08, r0: 4, r1: 44, ry: 1, life: 0.35, tones: AS_VSPARK });
      HeroFx.flashes.push({ t0: T + 0.08, life: 0.05, col: '#ffffff', a: 0.12 }, { t0: T + 0.14, life: 0.45, col: '#3fae3a', a: 0.06 });
      V.shake = { t0: T + 0.1, amp: 6 };
      V.lights.push({ x: mid[0], y: mid[1] - 30, r: 200, col: [200, 230, 255], a: 0.3, t0: T + 0.08, life: 0.6 });
    }
    const proc = blow('asProc');
    if (proc && live(proc) && due('as-proc', proc.L - 0.02)) {
      const T = proc.L - 0.02;
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.02);
      this.foes(V, S).forEach((u, i) => {
        const c = this.hitOf(V, u), n = Math.max(1, Math.min(6, u.marks || a.asM && a.asM.get(u) || 1));
        Fx.kind('asPierce', { x: c.x, y: c.y, ux: a.asU ? a.asU[0] : 1, uy: a.asU ? a.asU[1] : 0, n, t0: T + i * 0.05, life: 0.75, seed: 800 + u.id });          // (plan 43: was Crossfire's violet rings)
        Fx.sparks({ x: u.x, y: c.y, dx: 0, dy: -1, n: 12 + 2 * n, speed: 200, t0: T + i * 0.04, tones: AS_GSPARK });
      });
      Fx.kind('fsSmoke', { x: mid[0], y: mid[1], w: 150, t0: T + 0.3, life: 1.4, seed: 12 });
    }
    // ---- back to back: a blink to her side; a ring under the two of them as they stand
    if (due('as-b2b', T0 + AS.b2b)) {
      const T = T0 + AS.b2b, f = this.at(a.actor, T - 0.05), to = this.at(a.actor, T + 0.01);
      Sfx.play('brBlink', T - t); Sfx.play('rvGlint', T - t + 0.25);
      Fx.kind('cfStreak', { x0: f.x, y0: f.y - 20, x1: to.x, y1: to.y - 20, t0: T - 0.02, life: 0.3, seed: 690 });
      Fx.ring({ x: (to.x + p.x) / 2, y: Math.max(to.y, p.y) + 1, t0: T + 0.1, r0: 6, r1: 50, life: 0.6, tones: AS_VSPARK });
      Fx.ring({ x: (to.x + p.x) / 2, y: Math.max(to.y, p.y) + 1, t0: T + 0.18, r0: 4, r1: 40, life: 0.5, tones: AS_GSPARK });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    if (!a.asM) a.asM = new Map();
    if (d.pairRune != null) {
      // a key of hers: its rune over her in her green
      const pv = V.of(a.partner), at = { x: pv.x + 2, y: pv.y + (pv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: AS_GREEN, seed: b.i });
      if (hit) Fx.ring({ x: at.x, y: at.y, t0: T, r0: 2, r1: 14, ry: 1, life: 0.25, tones: AS_GSPARK });
      return;
    }
    const miss = () => Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) });
    if (d.asStep != null) {
      // his cut with her arrow under the blade: violet and green out the far side, the arrow's flare
      if (!hit) { miss(); return; }
      a.asM.set(u, (a.asM.get(u) || 0) + 1);
      const k = d.asStep, ang = [0, 40, -50][k];
      Fx.kind('cfSlash', { x: c.x, y: c.y, len: 44, ang, t0: T, life: 0.3, seed: 860 + k });
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 12, speed: 170, t0: T, tones: AS_VSPARK });
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: 0.2, n: 8, speed: 150, t0: T, tones: AS_GSPARK });
      Fx.kind('flare', { x: c.x, y: c.y, r: 14, ang, life: 0.18, t0: T });
      V.lights.push({ x: c.x, y: c.y, r: 40, col: [200, 170, 255], a: 0.3, t0: T, life: 0.14 });
      Sfx.play('csLock', 0.02);
      return;
    }
    if (d.asPin != null || d.asTurnHit != null) {
      // her arrow into it: a green burst, and it stays stuck a while
      if (!hit) { miss(); return; }
      Fx.ring({ x: c.x, y: c.y, t0: T, r0: 3, r1: 20, ry: 1, life: 0.22, tones: AS_GSPARK });
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 10, speed: 160, t0: T, tones: AS_GSPARK });
      if (FX_KINDS.suStuck) Fx.kind('suStuck', { u, dx: -(V.artOf(u).hitX || 5) - 2 + (hash2(b.i, 1, 3) - 0.5) * 6, dy: -(V.artOf(u).hitY || 25) + (hash2(b.i, 2, 3) - 0.5) * 8, t0: T, life: 1.4, seed: 300 + b.i });
      return;
    }
    if (d.asDive != null) {
      if (!hit) { miss(); return; }
      a.asM.set(u, (a.asM.get(u) || 0) + 1);
      Fx.kind('cfSlash', { x: c.x, y: c.y, len: 56, ang: d.asDive % 2 ? 58 : -58, t0: T, life: 0.35, seed: 870 + d.asDive });
      Fx.sparks({ x: c.x, y: c.y + 6, dx: 0, dy: 1, n: 12, speed: 170, t0: T, tones: AS_VSPARK });
      Fx.dust({ x: u.x, y: u.y, dir: 1, n: 5, t0: T }); Fx.dust({ x: u.x, y: u.y, dir: -1, n: 5, t0: T });
      V.shake = { t0: T, amp: 2 };
      return;
    }
    if (d.asTurn != null) {
      if (!hit) { miss(); return; }
      a.asM.set(u, (a.asM.get(u) || 0) + 1);
      Fx.kind('cfSlash', { x: c.x, y: c.y, len: 60, ang: d.asTurn === 1 ? -6 : 8, t0: T, life: 0.3, seed: 880 + d.asTurn });
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 14, speed: 210, t0: T, tones: AS_VSPARK });
      V.shake = { t0: T, amp: 2.5 };
      return;
    }
    if (d.asSpin && hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 8, speed: 140, t0: T, tones: AS_VSPARK }); return; }
    if (d.asBore && hit) { HeroFx.flashes.push({ t0: T, life: 0.04, col: '#e0ffd0', a: 0.12 }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // her arrow in flight: a green streak behind a pale shaft, white at the head; big: thicker, his violet down its middle
  asArrow(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1); if (k >= 1) return;
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, x = e.x0 + dx * k, y = e.y0 + dy * k, tl = e.big ? 70 : 44;
    for (let j = 0; j < tl; j++) {
      const s = k * L - j; if (s <= 0) break;
      const px = Math.round(e.x0 + ux * s), py = Math.round(e.y0 + uy * s);
      q.fillStyle = j < 4 ? AS_GREEN[4] : j < tl * 0.45 ? AS_GREEN[3] : AS_GREEN[2]; q.fillRect(px, py, 1, 1);
      if (e.big && j < tl * 0.6) { q.fillStyle = j % 3 ? AS_DUEL[3] : AS_GREEN[3]; q.fillRect(px - Math.round(uy), py + Math.round(ux), 1, 1); q.fillRect(px + Math.round(uy), py - Math.round(ux), 1, 1); }
    }
    for (let j = 0; j < 12; j++) { q.fillStyle = j < 3 ? '#f0f4ff' : '#4a3020'; q.fillRect(Math.round(x - ux * j), Math.round(y - uy * j), 1, 1); }
    q.fillStyle = AS_GREEN[3]; q.fillRect(Math.round(x - ux * 11 - uy), Math.round(y - uy * 11 + ux), 1, 1); q.fillRect(Math.round(x - ux * 11 + uy), Math.round(y - uy * 11 - ux), 1, 1);
  },
  // an arrow stuck in the rock, quivering after it hits; green fletching
  asStuck(q, e, u, dt) {
    const ux = Math.cos(e.ang), uy = Math.sin(e.ang), wob = Math.sin(dt * 60) * Math.max(0, 1 - dt / 0.3) * 0.12, cx = Math.cos(wob), sx = Math.sin(wob);
    const rx = ux * cx - uy * sx, ry = ux * sx + uy * cx;
    for (let j = 1; j < 14; j++) { q.fillStyle = j > 10 ? AS_GREEN[3] : j < 3 ? '#c8c0b0' : '#4a3020'; q.fillRect(Math.round(e.x - rx * j), Math.round(e.y - ry * j), 1, 1); }
    q.fillStyle = AS_GREEN[2]; q.fillRect(Math.round(e.x - rx * 12 - ry), Math.round(e.y - ry * 12 + rx), 1, 1); q.fillRect(Math.round(e.x - rx * 12 + ry), Math.round(e.y - ry * 12 - rx), 1, 1);
  },
  // rock thrown off the wall where he kicks: chunks falling, turning, a trail of grit
  asChips(q, e, u, dt) {
    for (let i = 0; i < 10; i++) {
      const vx = (hash2(i, 1, e.seed) - 0.3) * 90, vy = -30 - hash2(i, 2, e.seed) * 40, x = e.x + vx * dt, y = e.y + vy * dt + 180 * dt * dt, s = hash2(i, 3, e.seed) < 0.4 ? 2 : 1;
      if (u > 0.7 && hash2(i, 4, e.seed) < (u - 0.7) * 3) continue;
      q.fillStyle = AS_ROCK[2]; q.fillRect(Math.round(x), Math.round(y), s + 1, s);
      q.fillStyle = AS_ROCK[1]; q.fillRect(Math.round(x), Math.round(y), s, 1);
    }
  },
  // light gathering on her arrowhead as she draws: green motes drawn in, quicker as the shot nears
  asGather(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    const c = View.bladeAt(v), n = e.big ? 14 : 8, R = e.big ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const ph = (u * (1.5 + u) + hash2(i, 1, 21)) % 1, an = hash2(i, 2, 21) * TAU + t * 2, r = R * (1 - ph);
      q.fillStyle = ph > 0.7 ? AS_GREEN[4] : AS_GREEN[3]; q.fillRect(Math.round(c.x + Math.cos(an) * r), Math.round(c.y + Math.sin(an) * r * 0.8), 1, 1);
    }
    if (u > 0.5) { q.fillStyle = AS_GREEN[4]; q.fillRect(Math.round(c.x) - 1, Math.round(c.y), 3, 1); q.fillRect(Math.round(c.x), Math.round(c.y) - 1, 1, 3); }
  },
  // the fan's arrows: out from her bow, slowing as they spread, held where he stands on them (a slow drift along their
  // line), lit violet once he has; at the cut all at once they break
  asFanArrow(q, e, u, dt, t) {
    const T = e.t0 + dt, k = easeOut(clamp((T - e.t0) / Math.max(0.05, e.arrive - e.t0), 0, 1)), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    if (T > e.end + 0.04) {
      // broken: two halves falling, turning
      const f = T - e.end;
      if (f > 0.3) return;
      for (const [s, o] of [[-1, 0], [1, 6]]) for (let j = 0; j < 6; j++) { q.fillStyle = j < 2 && s < 0 ? '#ffffff' : '#4a3020'; q.fillRect(Math.round(e.x1 - ux * (o + j) + s * f * 30), Math.round(e.y1 - uy * (o + j) + 140 * f * f + j * s * f * 2), 1, 1); }
      return;
    }
    const drift = Math.max(0, T - e.arrive) * 6, x = e.x0 + dx * k + ux * drift, y = e.y0 + dy * k + uy * drift, held = T >= e.arrive;
    const tl = held ? 10 : 30;
    for (let j = 0; j < tl; j++) {
      const s = k * L + drift - j; if (s <= 0) break;
      q.globalAlpha = held ? 0.5 * (1 - j / tl) : 1;
      q.fillStyle = j < 4 ? AS_GREEN[4] : held ? AS_DUEL[3] : AS_GREEN[3]; q.fillRect(Math.round(e.x0 + ux * s), Math.round(e.y0 + uy * s), 1, 1);
    }
    q.globalAlpha = 1;
    for (let j = 0; j < 14; j++) { q.fillStyle = j < 3 ? (held && Math.floor(t * 12) % 2 ? AS_DUEL[4] : '#f0f4ff') : '#4a3020'; q.fillRect(Math.round(x - ux * j), Math.round(y - uy * j), 1, 1); }
    q.fillStyle = AS_GREEN[3]; q.fillRect(Math.round(x - ux * 13 - uy), Math.round(y - uy * 13 + ux), 1, 1); q.fillRect(Math.round(x - ux * 13 + uy), Math.round(y - uy * 13 - ux), 1, 1);
  },
  // a copy of him, left standing on an arrow of the fan: his own figure washed violet, flickering at its edges. At the
  // cut all at once it streaks down through them and comes out low on the far side, holding; on its turn it goes
  // in again with her arrow or with him, and breaks into violet sparks
  asCopy(q, e, u, dt, t) {
    const T = e.t0 + dt, ART_ = typeof ART !== 'undefined' && ART.duelist; if (!ART_) return;
    let x, y, pose, flip, a = 0.72;
    if (T < e.cut - 0.02) { x = e.x; y = e.y; pose = e.pose; flip = e.flip; a = 0.62 + 0.12 * Math.sin(t * 20 + e.seed); }
    else if (T < e.cut + 0.08) {
      // the cut: a streak from the arrow to where it comes out
      const k = clamp((T - e.cut + 0.02) / 0.1, 0, 1);
      for (let s = 0; s <= 1; s += 0.02) { if (s > k) break; q.fillStyle = s > k - 0.15 ? AS_DUEL[4] : AS_DUEL[3]; q.fillRect(Math.round(lerp(e.x, e.ax, s)), Math.round(lerp(e.y - 20, e.ay - 14, s)), 2, 2); }
      return;
    } else if (T < e.go) { x = e.ax; y = e.ay; pose = e.apose; flip = e.aflip; a = 0.58 + 0.1 * Math.sin(t * 16 + e.seed); }
    else {
      // its turn: in through the one it goes for, and gone in sparks
      const f = T - e.go;
      if (f < 0.1) { for (let s = 0; s <= 1; s += 0.02) { if (s > f / 0.1) break; q.fillStyle = AS_DUEL[s > f / 0.1 - 0.2 ? 4 : 3]; q.fillRect(Math.round(lerp(e.ax, e.tx, s)), Math.round(lerp(e.ay - 18, e.ty - 22, s)), 2, 2); } return; }
      if (f < 0.35) { const k = (f - 0.1) / 0.25; for (let i = 0; i < 12; i++) { const an = hash2(i, 1, e.seed) * TAU, r = 4 + 30 * k * hash2(i, 2, e.seed); if (hash2(i, 3, e.seed) < k) continue; q.fillStyle = i % 3 ? AS_DUEL[3] : AS_DUEL[4]; q.fillRect(Math.round(e.tx + Math.cos(an) * r), Math.round(e.ty - 22 + Math.sin(an) * r * 0.7), 1, 1); } }
      return;
    }
    // drawn from his own art, washed violet (kept like a sprite until its pose changes)
    const key = pose + '|' + flip;
    if (e.key !== key) {
      e.key = key; e.st = e.st || {};
      // The arrow already supplies the elevation. The aerial poses' own
      // lift used to leave several of the copies floating above the shaft.
      const P = { ...(ART_.poses[pose] || ART_.poses.ready), flip, fl: flip ? 1 : 0, air: 0 };
      ART_.draw(P, e.st, { tint: { color: '#7a48e4', a: 0.55 } });
    }
    // its edge, broken: a pixel offset copy in his lightest violet behind it
    sprDraw(q, e.st, x + (Math.floor(t * 20 + e.seed) % 2 ? 1 : -1), y, { alpha: a * 0.35, flip });
    sprDraw(q, e.st, x, y, { alpha: a, flip });
  },
  // the Marks: violet diamonds over each enemy, one per Mark, from their real count
  asMarks(q, e, u, dt, t) {
    const S = typeof PairScene !== 'undefined' ? PairScene.S : null, foes = S ? S.foes : View.F.living('enemy'), f = Math.floor(t * 15);
    for (const v of foes) {
      if (v.down || (typeof PairScene !== 'undefined' && PairScene.hides(v)) || !v.marks) continue;
      const vv = View.of(v); if (!vv) continue;
      const n = Math.min(8, v.marks), A = View.artOf(v), y = Math.round(vv.y + (vv.lift || 0) - (A.tall || 40) - 10), x0 = Math.round(vv.x - (n - 1) * 3.5);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 7, hot = (f + i) % 5 === 0;
        q.fillStyle = AS_DUEL[1]; q.fillRect(x - 2, y, 5, 1); q.fillRect(x, y - 2, 1, 5);
        q.fillStyle = hot ? AS_DUEL[4] : AS_DUEL[3]; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3);
      }
    }
  },
  // the wheel: his rapier's path round him as he spins, a ring of violet blades, the leading edge white, three faint
  // rings behind; it tightens and brightens as her arrow comes
  asWheel(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    const cx = v.x, cy = v.y + (v.lift || 0) - ((v.p && v.p.air) || 0) - 20, grow = easeOut(clamp(dt / 0.12, 0, 1)), R = 26 * grow * (1 - 0.15 * u), rot = dt * 22;
    for (let ring = 0; ring < 3; ring++) {
      const r = R - ring * 4; if (r < 3) continue;
      const n = Math.ceil(r * 7);
      for (let i = 0; i < n; i++) {
        const an = i / n * TAU, lead = ((an - rot * (1 + ring * 0.1)) % TAU + TAU) % TAU, tail = lead / TAU;
        if (tail > 0.8 - ring * 0.2) continue;
        q.fillStyle = tail < 0.08 ? AS_DUEL[4] : tail < 0.3 ? AS_DUEL[3] : AS_DUEL[2];
        q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 1, 1);
      }
    }
    // shards thrown off its rim
    for (let i = 0; i < 6; i++) { const an = -rot + i * 1.05, r = R + 4 + (dt * 40 + i * 7) % 14; q.fillStyle = AS_DUEL[3]; q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 1, 1); }
  },
  // the drill: her arrow from the bow to his wheel, then out of it as two strands (his violet, her green) wound round a
  // white core, wider past the wheel, running through to the far edge; it spins a moment, then unwinds from the back
  asPierce(q, e, u, dt) {
    const ux = e.ux, uy = e.uy, nx = -uy, ny = ux, k = easeOut(clamp(dt / 0.4, 0, 1)), fade = 1 - clamp((u - 0.55) / 0.45, 0, 1);
    // where the shot went out: a ring torn open round the line, seen nearly edge on, blown back the way it went
    const R = 5 + 25 * easeOut(clamp(dt / 0.22, 0, 1)), rk = 1 - clamp((dt - 0.08) / 0.3, 0, 1), th = Math.max(1, Math.round(4 * rk));
    if (rk > 0) for (let i = 0; i < 96; i++) {
      const an = i / 96 * TAU, a0 = Math.cos(an) * R * 0.3 + k * 16 + Math.abs(Math.sin(an)) * -6 * k, b0 = Math.sin(an) * R * (0.9 + 0.2 * hash2(i >> 2, 1, e.seed));
      const X = Math.round(e.x + ux * a0 + nx * b0), Y = Math.round(e.y + uy * a0 + ny * b0);
      mfxQuarter(q, rk * 1.2); q.fillStyle = AS_DUEL[2]; q.fillRect(X - 1, Y - 1, th + 1, th + 1); q.fillStyle = rk > 0.5 ? '#ffffff' : AS_DUEL[3]; q.fillRect(X, Y, Math.max(1, th - 2), Math.max(1, th - 2));
    }
    // the Marks driven out the far side: long blades, violet with a few of her green among them, all down the line of the shot
    const n = 12 + 2 * e.n;
    for (let i = 0; i < n; i++) {
      const sp = (hash2(i, 2, e.seed) - 0.5) * 1.3, far = 26 + 74 * hash2(i, 3, e.seed) * (1 - Math.abs(sp) * 0.7), c = Math.cos(sp), s = Math.sin(sp), vx = ux * c + nx * s, vy = uy * c + ny * s;
      const L = (9 + 15 * hash2(i, 4, e.seed)) * Math.min(1, dt / 0.07) * (0.35 + 0.65 * fade), W = 1.2 + 1.5 * hash2(i, 5, e.seed), d = 4 + far * k, P = i % 4 === 3 ? AS_GREEN : AS_DUEL;
      for (const [g, col] of [[1, P[0]], [0, P[2]], [-0.9, P[3]], [-1.7, '#ffffff']]) {
        mfxQuarter(q, g === 1 ? fade * 0.75 : fade); q.fillStyle = col;
        for (let m = 0; m <= L; m += 0.7) {
          const f = m / L, w = W * (f < 0.65 ? f / 0.65 : (1 - f) / 0.35) + g; if (w < 0) continue;          // thin at the back, widest near the point
          const X = e.x + vx * (d + m), Y = e.y + vy * (d + m);
          for (let j = -w; j <= w; j++) q.fillRect(Math.round(X - vy * j), Math.round(Y + vx * j), 1, 1);
        }
      }
    }
    q.globalAlpha = 1;
  },
  asDrill(q, e, u, dt) {
    const grow = clamp(dt / 0.12, 0, 1), gone = clamp((dt - 0.35) / 0.5, 0, 1);
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const sW = (e.wx - e.x0) * ux + (e.wy - e.y0) * uy, head = L * grow, tail = L * gone;
    for (let s = Math.max(0, tail); s <= head; s += 0.7) {
      const past = s > sW, w = past ? Math.min(9, 3 + (s - sW) * 0.08) : 1.2, fade = past ? 1 : 0.8, x = e.x0 + ux * s, y = e.y0 + uy * s;
      // the core
      for (let j = -Math.ceil(w * 0.4); j <= Math.ceil(w * 0.4); j++) { q.fillStyle = Math.abs(j) < 1 ? '#ffffff' : AS_GREEN[4]; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1); }
      if (!past) continue;
      // the two strands, wound round it
      const ph = s * 0.32 - dt * 40;
      for (const [o, P] of [[0, AS_DUEL], [Math.PI, AS_GREEN]]) {
        const sn = Math.sin(ph + o), j = sn * w, front = Math.cos(ph + o) > 0;
        q.fillStyle = front ? P[4] : P[2]; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), front ? 2 : 1, front ? 2 : 1);
        if (front) { q.fillStyle = P[3]; q.fillRect(Math.round(x + nx * j * 0.8), Math.round(y + ny * j * 0.8), 1, 1); }
      }
      // the outer edge: sparks off the spiral
      if (hash2(Math.round(s), Math.floor(dt * 20), e.seed) < 0.06 * fade) { q.fillStyle = AS_DUEL[3]; q.fillRect(Math.round(x + nx * (w + 3)), Math.round(y + ny * (w + 3)), 1, 1); q.fillStyle = AS_GREEN[3]; q.fillRect(Math.round(x - nx * (w + 3)), Math.round(y - ny * (w + 3)), 1, 1); }
    }
    // its head: a white point
    if (grow < 1) { const x = e.x0 + ux * head, y = e.y0 + uy * head; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); }
  },
});

// ================================================================ The Red Canyon (duelist + archer: Arrowstep)
// Down in a canyon at sunset, looking along it to where it opens: the sun low at the far end between the walls. One
// idea: the walls are close and high (his blinks bounce off them, her arrows stick in them), the light is the sky's at
// the far end. The two walls lean in, striped with red rock that runs off toward the far end; their inner edges catch
// the sun gold, their faces go dark toward us. The floor is sand and stones, brightest down the middle where the light
// comes along it, the walls' shade on either side. Far off, between them, flat-topped rocks in the haze.
const RCAN = {
  vp: [322, 166], sun: [322, 150, 13],
  sky: [[0, '#26183e'], [0.35, '#5a2a5c'], [0.62, '#b4485a'], [0.82, '#ee8a54'], [1, '#ffd890']],
  rim: [255, 196, 120], lit: [196, 92, 52], mid: [138, 58, 44], shade: [76, 34, 46], deep: [40, 20, 36],
};
// the walls' inner edges, row by row (ragged ledges), and where they meet the floor
const rcLeft = y => y <= 166 ? lerp(186, 292, Math.pow(y / 166, 1.1)) + (flbNoise(0, y * 0.09, 1701) - 0.5) * 22 + (hash2(Math.floor(y / 9), 1, 1702) < 0.3 ? -8 : 0) : 292 - (y - 166) * 4.6;
const rcRight = y => y <= 166 ? lerp(470, 354, Math.pow(y / 166, 1.1)) + (flbNoise(1, y * 0.09, 1703) - 0.5) * 22 + (hash2(Math.floor(y / 8), 2, 1704) < 0.3 ? 8 : 0) : 354 + (y - 166) * 4.4;
function rcRock(x, y, side) {
  // strata running toward the far end (lines through the vanishing point), broken by cracks; lit at the inner edge
  const [vx, vy] = RCAN.vp, edge = side < 0 ? rcLeft(y) : rcRight(y), din = Math.abs(x - edge), sl = (y - vy) / Math.max(4, Math.abs(vx - x));
  const band = Math.floor(sl * 34 + flbNoise(x * 0.02, y * 0.05, 1705 + side) * 3), str = ((band % 4) + 4) % 4;
  let c = str === 0 ? RCAN.lit : str === 1 ? RCAN.mid : str === 2 ? [170, 76, 50] : [112, 46, 42];
  c = mixRGB(c, RCAN.shade, clamp(din / 150, 0, 0.85));          // darker away from the sun's edge
  c = mixRGB(c, RCAN.deep, clamp((y - 120) / 160, 0, 0.5) * clamp(din / 60, 0, 1));
  // cracks running down, and desert varnish streaks
  const cx = Math.floor(x / 3), crack = hash2(cx, Math.floor(y / 40), 1707) < 0.08 && flbNoise(x * 0.3, y * 0.02, 1708) > 0.4;
  if (crack) c = mixRGB(c, RCAN.deep, 0.6);
  if (hash2(Math.floor(x / 2), 3, 1709) < 0.12) c = mixRGB(c, [60, 30, 40], 0.25 * clamp((y % 60) / 60, 0, 1));
  if (din < 2.5) c = mixRGB(c, RCAN.rim, 0.75);          // the sun on its edge
  else if (din < 7) c = mixRGB(c, RCAN.rim, 0.3 * (1 - din / 7));
  return c;
}
FIELDS.canyon = {
  name: 'The Red Canyon', sun: { x: RCAN.sun[0], y: RCAN.sun[1] }, sunCol: [255, 190, 130], amb: [0.8, 0.66, 0.66], lanterns: [],
  lights: [
    { x: RCAN.sun[0], y: RCAN.sun[1], r: 220, col: [255, 190, 120], a: 0.1 },
    { x: 330, y: 260, r: 200, ry: 0.35, col: [255, 170, 110], a: 0.04 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), [vx, vy] = RCAN.vp, [sx, sy, sr] = RCAN.sun;
    for (let y = -c.M; y < AH + c.M; y++) {
      const L = rcLeft(y), R = rcRight(y);
      for (let x = -c.M; x < AW + c.M; x++) {
        let col;
        if (x < L) col = rcRock(x, y, -1);
        else if (x > R) col = rcRock(x, y, 1);
        else if (y < vy) {
          // the sky between the walls, and the sun's glow
          col = pf2Grad(RCAN.sky, clamp((y + 10) / (vy + 10), 0, 1));
          const d = Math.hypot(x - sx, (y - sy) * 1.2);
          if (d < sr * 5) col = mixRGB(col, [255, 220, 160], 0.4 * Math.pow(1 - d / (sr * 5), 2));
          if (d < sr) col = d > sr - 1.5 ? [255, 210, 140] : [255, 248, 224];
          // long thin clouds lit from below
          const band = flbNoise(x * 0.01, y * 0.12, 1711);
          if (y > 40 && y < 130 && band > 0.64) col = mixRGB(col, y % 3 ? [250, 150, 110] : [120, 50, 90], 0.45);
          // far rocks in the haze, flat on top
          const mesa = vy - 4 - (Math.abs(x - 300) < 16 ? 12 : Math.abs(x - 346) < 10 ? 18 : Math.abs(x - 270) < 8 ? 7 : 2) - (flbNoise(x * 0.2, 0, 1712) - 0.5) * 2;
          if (y > mesa && !(d < sr && y < sy)) col = mixRGB([150, 72, 96], [220, 140, 120], y < mesa + 1.5 ? 0.8 : 0.2);
        } else {
          // the floor: bright down the middle where the light comes, the walls' shade at its sides; ripples, stones
          const dep = clamp((y - vy) / (AH - vy), 0, 1), mid = (L + R) / 2, half = (R - L) / 2, off = Math.abs(x - mid) / Math.max(1, half);
          col = mixRGB([206, 120, 78], [128, 58, 44], Math.pow(dep, 0.6));
          col = mixRGB(col, [240, 180, 120], 0.16 * (1 - off) * (1 - dep * 0.6));
          col = mixRGB(col, [70, 34, 48], clamp((off - 0.6) / 0.4, 0, 1) * 0.55);
          const rip = Math.sin((y - vy) * (1.2 - dep * 0.8) + flbNoise(x * 0.03, y * 0.05, 1713) * 6);
          if (rip > 0.85) col = mixRGB(col, [255, 200, 140], 0.18 * (1 - off));
          if (rip < -0.9) col = mixRGB(col, [90, 40, 46], 0.18);
          if (hash2(x >> 1, y, 1714) < 0.004 + dep * 0.004) col = mixRGB(col, [70, 36, 40], 0.6);          // pebbles
          if (y - vy < 1.5) col = [226, 150, 110];
        }
        pf2Px(c, x, y, col, 7);
      }
    }
    // stones on the floor, each lit on the side toward the far end, a shadow toward us
    for (let i = 0; i < 26; i++) {
      const y = Math.round(lerp(190, AH + 10, Math.pow(hash2(i, 1, 1720), 0.7))), L = rcLeft(y), R = rcRight(y), x = Math.round(lerp(L + 10, R - 10, hash2(i, 2, 1720)));
      if (x > 150 && x < 620 && y > 262 && y < 306) continue;          // not where they stand
      const r = 1 + Math.round((y - 166) / 40 * hash2(i, 3, 1720) * 2.5);
      for (let yy = -r; yy <= 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
        if (xx * xx / ((r + 1) * (r + 1)) + yy * yy / (r * r + 0.5) > 1) continue;
        pf2Px(c, x + xx, y + yy, yy < -r * 0.4 ? [200, 120, 90] : [100, 48, 46], 5);
      }
      for (let xx = -r; xx <= r + 3; xx++) pf2Px(c, x + xx, y + 2, [70, 30, 40], 3);
    }
    // dry scrub where the floor meets each wall
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1, y = Math.round(lerp(176, AH, hash2(i, 4, 1721))), x = Math.round((side < 0 ? rcLeft(y) : rcRight(y)) - side * (4 + hash2(i, 5, 1721) * 14));
      for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (hash2(i, j, 1722) - 0.5) * 2.2, L = 3 + hash2(i, j + 9, 1722) * 6; for (let s = 0; s < L; s++) pf2Px(c, x + Math.cos(a) * s, y + Math.sin(a) * s, s > L - 2 ? [210, 160, 90] : [90, 70, 40], 4); }
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.canyon = {
  back(q, t) {
    faSlide(q, faBand('rcHaze', 900, 5, '#ffc8a0', 0.25, 41), 150, 3, t, 0.35);
    // a hawk circling high between the walls
    const an = t * 0.5, x = 322 + Math.cos(an) * 40, y = 70 + Math.sin(an) * 10, f = Math.floor(t * 5) % 3 === 0;
    q.fillStyle = '#2a1428'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    for (const s of [-1, 1]) { q.fillRect(Math.round(x + s), Math.round(y - (f ? 1 : 0)), 1, 1); q.fillRect(Math.round(x + s * 2), Math.round(y - (f ? 1 : 0) - (f ? 0 : 1)), 1, 1); }
    // grit drifting down off the walls
    for (let i = 0; i < 12; i++) { const k = (t * 0.25 + hash2(i, 1, 1731)) % 1, side = i % 2 ? 1 : -1, y0 = 20 + hash2(i, 2, 1731) * 120, x = (side < 0 ? rcLeft(y0) - 2 : rcRight(y0) + 2) + side * k * 4; q.fillStyle = k < 0.5 ? '#e8a070' : '#9a5040'; q.fillRect(Math.round(x), Math.round(y0 + k * 60), 1, 1); }
  },
  front(q, t) {
    faSlide(q, faBand('rcDust', 1100, 12, '#f0b080', 0.35, 43), 312, 22, t, 0.4);
    faSlide(q, faBand('rcDust2', 1000, 8, '#c07060', 0.3, 45), 326, -14, t, 0.35);
    for (let i = 0; i < 16; i++) { const x = (hash2(i, 1, 1733) * AW + t * 14) % AW, y = 200 + hash2(i, 2, 1733) * 120 + Math.sin(t + i) * 3; if (Math.sin(t * 2 + i) > 0.4) { q.fillStyle = '#ffe0b0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  },
  glow(g, t) {
    faBlob(g, RCAN.sun[0], RCAN.sun[1], 70, [255, 200, 140], 0.14 + 0.02 * Math.sin(t * 0.8));
    faBlob(g, RCAN.sun[0], RCAN.sun[1] + 30, 150, [255, 150, 100], 0.05);
  },
};
