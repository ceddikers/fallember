'use strict';
// Thunder Ram (area 2 act 2): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A heavy storm ram of the Ashfall Steppe. Its great curled horns hold a charge: on its big charge the charge goes off
// into whoever it hits, unless the block is perfect (shock: a merely good block still takes the Stun; engine.js,
// "plan 16, Thunder Ram"). Four moves, each with its own rhythm:
//   trButt    Head Butt      a trot in, it rears and drops its whole weight through its horns. 1 hit, quick.
//   trHooks   Horn Hooks     five hooks of the horns side to side: two quick, a pause, two quick and a tossing
//                            hook that lifts. 5 hits, uneven.
//   trStamp   Storm Stamp    from home it rears and stamps; lightning runs along the floor to him: stamp, stamp, then
//                            a long rear with the horns crackling and the big one. 3 hits, ranged.
//   trCharge  Thunder Charge its signature: it paws three times as its horns fill with lightning, drops its head, charges
//                            the whole field and drives on through him. 1 heavy hit; the charge goes off (Stun) unless
//                            the block is perfect.
// Every blow is guarded (input 'guard').

Object.assign(MOVES, {
  trButt: {
    name: 'Head Butt', who: 'ram', reach: 50, delay: 0.9,
    lead: [[0.16, 'trTrot1', 0.16, 'in'], [0.36, 'trTrot2', 0.2, 'lin']],
    blows: [
      { at: 0.7, input: 'guard', wt: 6, str: 0.85, wind: -0.3, sfx: 'trSnort', body: true,
        keys: [[-0.2, 'trRear', 0.14, 'out'], [-0.07, 'trRearTop', 0.13], [0, 'trButt', 0.07, 'in'], [0.18, 'trButtF', 0.18, 'out']] },
    ],
    tail: [[0.36, 'trBack', 0.18], [0.58, 'trTurn', 0.22, 'in'], [0.86, 'trTrotHome', 0.28, 'lin'], [1.04, 'home', 0.18, 'out']], end: 1.06,
  },
  trHooks: {
    name: 'Horn Hooks', who: 'ram', reach: 46, delay: 1.1,
    lead: [[0.16, 'trTrot1', 0.16, 'in'], [0.36, 'trTrot2', 0.2, 'lin'], [0.54, 'trSquare', 0.18, 'out']],
    blows: [
      { at: 0.8, input: 'guard', wt: 3, str: 0.3, wind: -0.18, sfx: 'trGrunt', body: true,
        keys: [[-0.12, 'trHookCoil', 0.14], [0, 'trHookA', 0.08, 'in'], [0.12, 'trHookAF', 0.12, 'out']] },
      { at: 1.06, input: 'guard', wt: 3, str: 0.3, wind: -0.06, sfx: 'trGrunt', body: true,
        keys: [[0, 'trHookB', 0.1, 'in'], [0.12, 'trHookBF', 0.12, 'out']] },
      { at: 1.58, input: 'guard', wt: 3, str: 0.3, wind: -0.2, sfx: 'trGrunt', body: true,
        keys: [[-0.12, 'trHookCoil', 0.24], [0, 'trHookA', 0.08, 'in'], [0.1, 'trHookAF', 0.1, 'out']] },
      { at: 1.82, input: 'guard', wt: 3, str: 0.3, wind: -0.06, sfx: 'trGrunt', body: true,
        keys: [[0, 'trHookB', 0.08, 'in'], [0.1, 'trHookBF', 0.1, 'out']] },
      { at: 2.18, input: 'guard', wt: 6, str: 0.6, wind: -0.14, sfx: 'trSnort', body: true,
        keys: [[-0.1, 'trTossCoil', 0.1], [0, 'trToss', 0.1, 'in'], [0.22, 'trTossF', 0.22, 'out']] },
    ],
    tail: [[0.44, 'trBack', 0.18], [0.66, 'trTurn', 0.22, 'in'], [0.96, 'trTrotHome', 0.3, 'lin'], [1.14, 'home', 0.18, 'out']], end: 1.16,
  },
  trStamp: {
    name: 'Storm Stamp', who: 'ram', ranged: true, delay: 1.1,
    lead: [[0.14, 'trSet', 0.14]],
    // (the forefeet strike the floor 0.14 s before each landing: the lightning runs to him along it)
    blows: [
      { at: 0.82, input: 'guard', wt: 3, str: 0.35, wind: -0.44, sfx: 'trGrunt', crawl: 1,
        keys: [[-0.4, 'trRearS', 0.26, 'out'], [-0.14, 'trStamp', 0.08, 'in'], [0, 'trStampSet', 0.12], [0.14, 'trStampF', 0.12, 'out']] },
      { at: 1.16, input: 'guard', wt: 3, str: 0.35, wind: -0.2, sfx: 'trGrunt', crawl: 1,
        keys: [[-0.14, 'trStamp2', 0.04, 'in'], [0, 'trStampSet2', 0.12], [0.2, 'trStampF2', 0.18, 'out']] },
      { at: 2.14, input: 'guard', wt: 7, str: 0.6, wind: -0.8, sfx: 'trBellow', crawl: 2,
        keys: [[-0.5, 'trRearHigh', 0.3, 'out'], [-0.3, 'trRearHold', 0.2], [-0.16, 'trStampBig', 0.08, 'in'], [0, 'trStampBigSet', 0.14], [0.26, 'trStampBigF', 0.24, 'out']] },
    ],
    tail: [[0.4, 'trStand', 0.22], [0.7, 'home', 0.3]], end: 0.72,
  },
  trCharge: {
    // (more moves, Thunder Ram) re-timed slow: three pawings as the horns fill, a snort as it drops its head, then the charge
    name: 'Thunder Charge', who: 'ram', reach: 48, delay: 1.3,
    lead: [[0.2, 'trPaw1', 0.2], [0.38, 'trPaw2', 0.16], [0.6, 'trPaw1b', 0.2], [0.78, 'trPaw2b', 0.16], [1.0, 'trPaw1c', 0.2], [1.18, 'trPaw2c', 0.16], [1.52, 'trLower', 0.3, 'out'], [1.66, 'trLowerB', 0.14]],
    blows: [
      { at: 2.32, input: 'guard', wt: 10, str: 1.3, wind: -0.62, sfx: 'trBellow', body: true, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.5, 'trBurst', 0.12, 'in'], [-0.32, 'trGal1', 0.18, 'lin'], [-0.16, 'trGal2', 0.16, 'lin'], [-0.05, 'trGal3', 0.11, 'lin'],
          [0, 'trRam', 0.05, 'lin'], [0.16, 'trThrough', 0.16, 'lin'], [0.38, 'trSkid', 0.22, 'out']] },
    ],
    tail: [[0.6, 'trSkid2', 0.22], [0.86, 'trTurnB', 0.26, 'in'], [1.2, 'trTrotHome', 0.34, 'lin'], [1.4, 'home', 0.2, 'out']], end: 1.42,
  },
});

Object.assign(KITS, {
  ram: { name: 'Thunder Ram', art: 'ram', storm: true, hp: 1750, stats: { str: 44, def: 20, res: 12, spd: 19 }, stagger: 36,
    weak: ['earth'], resist: ['storm'], moves: ['trButt', 'trHooks', 'trStamp', 'trCharge'],
    ai: (F, u) => aiMix(F, u, ['trButt', 'trStamp', 'trHooks', 'trCharge']) },
});

// test fight: the ram alone
FIGHTS.ram = { name: 'Thunder Ram', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ram', x: 452, y: FIGHT_Y }] };
