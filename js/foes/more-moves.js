'use strict';
// MORE MOVES (2026-12-06, the user: "does every enemy in the game have at least 3 moves with differing speeds?"). Act 1's
// Tusker and Duskwing each opened every move at about 1.2-1.3 s. Each gets a quick move (first blow at about 0.7 s) and
// a slow, heavy one (a long build, first blow past 2.2 s), in its base kit and its AI. Data only (tools/check.js loads
// this file); drawn in js/foes/more.js. Their old moves are not touched.
//
//   Tusker    tkRip     Tusk Rip    springs from where it stands, rips its tusks across him, and back. 2 hits, 0.72 s
//             tkUproot  Uproot      trots over, drives its tusks into the floor in front of him, heaves and heaves while
//                                   the floor cracks, and tears it up under him. 1 heavy hit, 2.44 s; Slow if taken in full
//   Duskwing  dwSnap    Snap        one downstroke throws it low across the floor and it bites. 1 hit, 0.74 s
//             dwGale    Gale        it rises where it hovers, rears, and beats the air at him: two quick gusts, then a
//                                   great one that throws grit in his eyes. 3 hits, 2.3 s; the last Blinds if taken in full
//
// (The Hunter stand-in in js/act2.js copies the Duskwing's moves when it loads, before this file: it keeps its three.)

Object.assign(MOVES, {
  // ---- the Tusker, quick: Tusk Rip. Sunk on its haunches at home, it springs and covers the floor in one low bound,
  // its head low and turned; as it reaches him it rips its tusks sideways and up across him, and off the top of that
  // swing it slashes them back down the other way.
  tkRip: {
    name: 'Tusk Rip', who: 'tusker', reach: 78, delay: 0.9,
    lead: [[0.12, 'tqSet', 0.12]],
    blows: [
      { at: 0.72, input: 'guard', wt: 6, str: 0.55, wind: -0.46, sfx: 'tkSqueal',
        keys: [[-0.46, 'tqSpring', 0.14], [-0.08, 'tqLunge', 0.38, 'in'], [0, 'tqRip', 0.08, 'lin'], [0.14, 'tqRipF', 0.14, 'out']] },
      { at: 1.08, input: 'guard', wt: 6, str: 0.55, wind: -0.12, sfx: 'tkSlash',
        keys: [[-0.1, 'tqBack', 0.1], [0, 'tqRip2', 0.08, 'in'], [0.16, 'tqRip2F', 0.16, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.2], [0.56, 'turn', 0.2, 'in'], [0.8, 'trotHome', 0.24, 'lin'], [0.96, 'home', 0.16, 'out']], end: 0.98,
  },
  // ---- the Tusker, slow: Uproot. It trots over and drops its nose to the floor in front of him, drives its tusks in,
  // and heaves: back onto its haunches, forward again, back, while the floor cracks round its tusks; then it sinks as
  // low as it goes and tears the floor up under him with a toss of its whole front end.
  tkUproot: {
    name: 'Uproot', who: 'tusker', reach: 80, delay: 1.4,
    lead: [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out'],
      [0.8, 'upLow', 0.26], [1.04, 'upDig', 0.22, 'in'], [1.34, 'upStrainA', 0.28], [1.62, 'upStrainB', 0.26], [1.88, 'upStrainA', 0.24]],
    blows: [
      { at: 2.44, input: 'guard', wt: 14, str: 1.5, slow: 1, wind: -0.34, sfx: 'tkHeave', body: true,
        keys: [[-0.32, 'upSink', 0.24], [-0.1, 'upHeave', 0.18, 'in'], [0, 'upToss', 0.1, 'lin'], [0.2, 'upTossF', 0.2, 'out']] },
    ],
    tail: [[0.5, 'upLand', 0.3, 'in'], [0.74, 'turn', 0.24, 'in'], [1.0, 'trotHome', 0.26, 'lin'], [1.16, 'home', 0.16, 'out']], end: 1.18,
  },

  // ---- the Duskwing, quick: Snap. It dips and springs, and one great downstroke throws it low across the floor with
  // its jaws open; it bites along its own neck as it reaches him, and wrenches free.
  dwSnap: {
    name: 'Snap', who: 'duskwing', reach: 58, delay: 0.9,
    lead: [[0.1, 'launch', 0.1]],
    blows: [
      { at: 0.74, input: 'guard', wt: 6, str: 0.75, wind: -0.3, sfx: 'dwSnapS',
        keys: [[-0.5, 'dqDart', 0.14], [-0.1, 'dqSkim', 0.4, 'in'], [0, 'bite', 0.1, 'lin'], [0.16, 'biteF', 0.16, 'out']] },
    ],
    tail: [[0.34, 'flyOut', 0.2], [0.66, 'home', 0.32]], end: 0.7,
  },
  // ---- the Duskwing, slow: Gale. Where it hovers it rises and rears, roaring, and gives one great beat that only
  // stirs the dust; it draws its wings up high, and beats: a gust rolls across the floor onto him, and a second off the
  // next quick beat; then it rears higher than before, wings right up, and brings both down with its whole body: a wall
  // of grit that breaks over him.
  dwGale: {
    name: 'Gale', who: 'duskwing', ranged: true, delay: 1.3, camTall: 240,
    lead: [[0.24, 'gaLift', 0.24], [0.62, 'gaRear', 0.38, 'out'], [0.92, 'gaBeat0', 0.26, 'in'], [1.3, 'gaRise0', 0.38]],
    blows: [
      { at: 2.3, input: 'guard', wt: 3, str: 0.35, wind: -0.66, sfx: 'dScreech',
        keys: [[-0.66, 'gaCock', 0.34], [-0.3, 'gaStroke', 0.24, 'in'], [-0.14, 'gaRise1', 0.16, 'out'], [0, 'gaStroke2', 0.14, 'in']] },
      { at: 2.62, input: 'guard', wt: 3, str: 0.35,
        keys: [[0, 'gaFollow2', 0.16, 'out']] },
      { at: 3.42, input: 'guard', wt: 9, str: 0.8, wind: -0.62, sfx: 'dScreech', inflict: { id: 'blind', n: 2 },
        keys: [[-0.44, 'gaCock3', 0.2], [-0.3, 'gaStroke3', 0.14, 'in'], [0, 'gaThrow3', 0.3, 'out']] },
    ],
    tail: [[0.4, 'gaSettle', 0.4], [0.9, 'home', 0.5]], end: 0.92,
  },
});

// in their base kits (act 1 on), and in their turns
KITS.tusker.moves.push('tkRip', 'tkUproot');
KITS.tusker.ai = (F, u) => aiMix(F, u, ['gore', 'tkRip', 'tkUproot', 'frenzy', 'charge']);
KITS.duskwing.moves.push('dwSnap', 'dwGale');
KITS.duskwing.ai = (F, u) => aiMix(F, u, ['rake', 'dwSnap', 'dwGale', 'flurry', 'dive']);
