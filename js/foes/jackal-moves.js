'use strict';
// Ash Jackal (area 2 act 1): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A pack hunter of the Ashfall Steppe that hides in ash clouds. Lean and fast: each move has its own rhythm.
//   ajNip   Dart Nip      a coil on its haunches, then one very fast dash and a snap. 1 hit, lands 0.5 s in.
//   ajAsh   Ash Ambush    it lopes halfway, whirls on the spot and kicks up an ash cloud that swallows it; the cloud
//                         rolls up to the hero and it strikes out of it three times (a lunge, a leap from the top of
//                         the cloud after a long wait, then a quick low snap). The last flings ash: Blind if taken.
//   ajHam   Hamstring     four quick low bites at the legs, uneven: two quick, a feint, two quick. The last can Slow.
//   ajLeap  Sky Pounce    it stalks in belly-low, stops, wriggles its haunches and springs high, diving down on him
//                         nose first: one heavy blow, lands 2.46 s in.
//   ajYip   Cackling Yip  at home, three yips and a cackle: it hastes itself (two actions). No blow.
// Every blow is guarded (input 'guard'). The landings are what the player learns; the keys round them are the body.

Object.assign(MOVES, {
  ajNip: {
    name: 'Dart Nip', who: 'jackal', reach: 47, delay: 0.8,
    lead: [[0.14, 'ajSet', 0.14]],
    blows: [
      { at: 0.5, input: 'guard', wt: 4, str: 0.75, wind: -0.36, sfx: 'ajSnarl', body: true,
        keys: [[-0.3, 'ajDart0', 0.06, 'in'], [-0.2, 'ajDartG', 0.1, 'lin'], [-0.1, 'ajDart1', 0.1, 'lin'], [-0.03, 'ajDart2', 0.07, 'lin'], [0, 'ajNip', 0.03, 'lin'], [0.14, 'ajNipF', 0.14, 'out']] },
    ],
    tail: [[0.36, 'ajNipSet', 0.2], [0.56, 'ajTrA', 0.2], [0.59, 'ajTrB', 0.03], [0.8, 'ajTurn', 0.21, 'out'], [1.08, 'ajLopeHome', 0.28, 'lin'], [1.24, 'ajHmA', 0.16], [1.27, 'ajHmB', 0.03], [1.46, 'home', 0.19, 'out']], end: 1.48,
  },
  ajAsh: {
    name: 'Ash Ambush', who: 'jackal', reach: 47, delay: 1.2,
    lead: [[0.18, 'ajLope1', 0.18, 'in'], [0.38, 'ajLope2', 0.2, 'lin'], [0.56, 'ajBrake', 0.18, 'out']],
    blows: [
      { at: 1.9, input: 'guard', wt: 4, str: 0.5, wind: -0.3, sfx: 'ajSnarl', body: true, cloud: true,
        keys: [[-1.18, 'ajWhirl1', 0.16], [-1.0, 'ajWhirl2', 0.18, 'lin'], [-0.82, 'ajWhirl3', 0.18, 'lin'], [-0.64, 'ajWhirl4', 0.18, 'out'],
          [-0.5, 'ajHid', 0.12], [-0.16, 'ajCreep', 0.3], [-0.06, 'ajBurst', 0.1, 'in'], [0, 'ajAshBite', 0.06, 'lin'], [0.18, 'ajAshBack', 0.18, 'out']] },
      { at: 2.66, input: 'guard', wt: 5, str: 0.6, wind: -0.26, sfx: 'ajSnarl', body: true,
        keys: [[-0.5, 'ajHid2', 0.1], [-0.18, 'ajAshUp', 0.24], [-0.06, 'ajAshDrop', 0.12, 'in'], [0, 'ajPounce', 0.06, 'lin'], [0.16, 'ajPounceF', 0.14, 'out']] },
      { at: 2.98, input: 'guard', wt: 4, str: 0.45, wind: -0.12, sfx: 'ajSnap', body: true, inflict: { id: 'blind', n: 2 },
        keys: [[-0.06, 'ajLowSet', 0.1], [0, 'ajLowSnap', 0.06, 'in'], [0.14, 'ajLowF', 0.12, 'out']] },
    ],
    tail: [[0.24, 'ajAshOut', 0.16], [0.44, 'ajTrA', 0.2], [0.47, 'ajTrB', 0.03], [0.68, 'ajTurn', 0.21, 'out'], [0.96, 'ajLopeHome', 0.28, 'lin'], [1.12, 'ajHmA', 0.16], [1.15, 'ajHmB', 0.03], [1.34, 'home', 0.19, 'out']], end: 1.36,
  },
  ajHam: {
    name: 'Hamstring', who: 'jackal', reach: 46, delay: 1.1,
    lead: [[0.16, 'ajLope1', 0.16, 'in'], [0.36, 'ajLope2', 0.2, 'lin'], [0.54, 'ajStalk', 0.18, 'out']],
    blows: [
      { at: 1.0, input: 'guard', wt: 3, str: 0.32, wind: -0.1, sfx: 'ajSnap', body: true,
        keys: [[-0.32, 'ajHamCoil', 0.14], [-0.05, 'ajHamGo', 0.08, 'in'], [0, 'ajHam1', 0.05, 'lin'], [0.12, 'ajHam1F', 0.1, 'out']] },
      { at: 1.26, input: 'guard', wt: 3, str: 0.32, wind: -0.06, sfx: 'ajSnap', body: true,
        keys: [[-0.04, 'ajHamGo2', 0.06, 'in'], [0, 'ajHam2', 0.04, 'lin'], [0.12, 'ajHam2F', 0.1, 'out']] },
      { at: 1.72, input: 'guard', wt: 3, str: 0.32, wind: -0.1, sfx: 'ajSnap', body: true,
        keys: [[-0.18, 'ajHamFeint', 0.12], [-0.06, 'ajHamGo', 0.12, 'in'], [0, 'ajHam1', 0.06, 'lin'], [0.1, 'ajHam3F', 0.08, 'out']] },
      { at: 1.96, input: 'guard', wt: 4, str: 0.4, wind: -0.06, sfx: 'ajSnap', body: true, slow: 1,
        keys: [[-0.04, 'ajHamGo2', 0.04, 'in'], [0, 'ajHam4', 0.04, 'lin'], [0.14, 'ajRip', 0.12, 'out']] },
    ],
    tail: [[0.34, 'ajRipF', 0.18], [0.54, 'ajTrA', 0.2], [0.57, 'ajTrB', 0.03], [0.78, 'ajTurn', 0.21, 'out'], [1.06, 'ajLopeHome', 0.28, 'lin'], [1.22, 'ajHmA', 0.16], [1.25, 'ajHmB', 0.03], [1.44, 'home', 0.19, 'out']], end: 1.46,
  },
  // (more moves, Ash Jackal) Sky Pounce: its slow, heavy move. It lopes halfway, then stalks in belly-low, stops dead
  // and cocks its head at him, wriggles its haunches, and springs straight up, high over him, to dive down nose first.
  ajLeap: {
    name: 'Sky Pounce', who: 'jackal', reach: 47, delay: 1.3,
    lead: [[0.18, 'ajLope1', 0.18, 'in'], [0.36, 'plBrake', 0.18, 'out'], [0.66, 'plStalk1', 0.3], [0.96, 'plStalk2', 0.3], [1.24, 'plStalk3', 0.28]],
    blows: [
      { at: 2.46, input: 'guard', wt: 9, str: 1.2, wind: -0.4, sfx: 'ajLeapUp', body: true,
        keys: [[-1.06, 'plFreeze', 0.16], [-0.86, 'plCock', 0.2], [-0.74, 'plWig1', 0.12], [-0.64, 'plWig2', 0.1], [-0.54, 'plWig1', 0.1], [-0.44, 'plGather', 0.1],
          [-0.3, 'plUp', 0.14, 'out'], [-0.17, 'plApex', 0.13, 'lin'], [-0.06, 'plDive', 0.11, 'in'], [0, 'plStrike', 0.06, 'lin'], [0.2, 'plPin', 0.2, 'out']] },
    ],
    tail: [[0.44, 'plRise', 0.24], [0.64, 'ajTrA', 0.2], [0.67, 'ajTrB', 0.03], [0.88, 'ajTurn', 0.21, 'out'], [1.16, 'ajLopeHome', 0.28, 'lin'], [1.32, 'ajHmA', 0.16], [1.35, 'ajHmB', 0.03], [1.54, 'home', 0.19, 'out']], end: 1.56,
  },
  // no blow: it stays home. Its Haste is laid by its kit's pick (below), as the yip begins.
  ajYip: {
    name: 'Cackling Yip', who: 'jackal', ranged: true, delay: 0.7, blows: [],
    lead: [[0.22, 'ajYipSet', 0.2], [0.36, 'ajYip1', 0.07, 'out'], [0.5, 'ajYipDn', 0.12], [0.6, 'ajYip2', 0.06, 'out'], [0.72, 'ajYipDn2', 0.1],
      [0.98, 'ajYip3', 0.16, 'out'], [1.1, 'ajYip3b', 0.1], [1.2, 'ajYip3c', 0.1], [1.32, 'ajYip3b', 0.1], [1.62, 'home', 0.3]],
    tail: [], end: 1.7,
  },
});

// Its Haste: two of its actions sped up (TEMPO.haste), plus the yip's own, which the turn clock spends at once.
// (The engine has no move field for an enemy hasting itself, so the kit's pick lays it, as the yip is chosen.
// A move field such as selfHaste, read in engine.js, would be cleaner.)
const AJ_YIP_HASTE = 2;
Object.assign(KITS, {
  jackal: { name: 'Ash Jackal', art: 'jackal', hp: 780, stats: { str: 38, def: 8, res: 14, spd: 30, eva: 30 }, stagger: 18,
    weak: ['water'], resist: ['fire'], moves: ['ajNip', 'ajAsh', 'ajHam', 'ajYip', 'ajLeap'],
    ai: (F, u) => {
      let id = aiMix(F, u, ['ajNip', 'ajYip', 'ajHam', 'ajLeap', 'ajAsh']);
      if (id === 'ajYip' && u.haste > 0) id = 'ajNip';          // already quick: it bites instead
      if (id === 'ajYip') { u.haste = Math.max(u.haste, AJ_YIP_HASTE + 1); u.slow = 0; }
      return id;
    } },
});

// test fights: one alone (for filming each move), and the pack as it will be met (placed as run.js's placeEnemies places three)
FIGHTS.jackal = { name: 'Ash Jackal', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'jackal', x: 452, y: FIGHT_Y }] };
FIGHTS.jackals = { name: 'Ash Jackals', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'jackal', name: 'Ash Jackal A', x: 430, y: FIGHT_Y + 12 }, { kind: 'jackal', name: 'Ash Jackal B', x: 490, y: FIGHT_Y - 22 }, { kind: 'jackal', name: 'Ash Jackal C', x: 556, y: FIGHT_Y + 2 }] };
