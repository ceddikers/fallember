'use strict';
// Mine Crawler (area 1 act 3): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
// A giant centipede of Hollowdeep Mine (js/foes/crawler.js draws it). Act 3's trick is "out of reach and harms": it climbs
// out of sight and drops on you from the ceiling, and its bites and spit poison.
//   Drop Bite     one heavy bite from above, poison. It climbs off the top of the screen, grit falls as it crosses the
//                 ceiling, it lowers itself head first over him, draws back, and drops the last of the way.  (signature)
//   Coil and Lash a long wind-up into a tall S, then three blows of the whole body: a slam, a snap back up through
//                 him, a pause while it winds higher, and the whole length brought down.
//   Fang Flurry   five quick bites in an uneven rhythm: two fast, a pause, two fast, one hard.
//   Venom Spit    from where it stands: it draws its head back, venom welling at the fangs, and spits one glob. Poison.
//   Rush Bite     quick: one flat rush across the floor into a bite, then it wrenches him down and aside. 2 hits.
//   Ore Whip      (plan 19, its basic attack) its tail end crusted with ore into a stone club, brought up over its back
//                 like a scorpion's: a crack, then a long wind and the whole length smashed down. 2 hits.
Object.assign(MOVES, {
  mcDrop: {
    name: 'Drop Bite', who: 'crawler', reach: 16, delay: 1.3,
    lead: [[0.3, 'dbRear', 0.3], [0.86, 'dbClimb', 0.5, 'in'], [1.1, 'dbGone', 0.24, 'lin'], [1.6, 'dbOver', 0.4]],
    blows: [
      { at: 2.36, input: 'guard', wt: 10, str: 1.25, body: true, inflict: { id: 'poison', n: 3 }, wind: -0.62, sfx: 'mcHiss', drop: true,
        keys: [[-0.38, 'dbLower', 0.38, 'out'], [-0.13, 'dbPoise', 0.25], [0, 'dbBite', 0.13, 'in'], [0.3, 'dbHold', 0.3, 'out']] },
    ],
    tail: [[0.62, 'dbPull', 0.32, 'in'], [0.86, 'dbSwap', 0.24], [1.5, 'dbHome', 0.58, 'out'], [1.72, 'idle', 0.22]], end: 1.74,
  },
  mcLash: {
    name: 'Coil and Lash', who: 'crawler', reach: 62, delay: 1.3,
    lead: [[0.14, 'run0', 0.14], [0.42, 'run1', 0.28, 'lin'], [0.62, 'run2', 0.2, 'out']],
    blows: [
      { at: 1.86, input: 'guard', wt: 7, str: 0.6, body: true, wind: -0.95, sfx: 'mcRattle', slam: true,
        keys: [[-0.74, 'lsCoil1', 0.48], [-0.2, 'lsCoil2', 0.54], [-0.1, 'lsOver1', 0.1, 'in'], [-0.045, 'lsDive1', 0.055, 'lin'], [0, 'ls1', 0.045, 'lin'], [0.14, 'ls1F', 0.14, 'out']] },
      { at: 2.2, input: 'guard', wt: 4, str: 0.35, body: true, wind: -0.16, sfx: 'mcClick',
        keys: [[-0.1, 'ls2A', 0.08], [0, 'ls2', 0.1, 'in'], [0.14, 'ls2F', 0.14, 'out']] },
      { at: 3.06, input: 'guard', wt: 9, str: 0.8, body: true, wind: -0.6, sfx: 'mcRattle', slam: true,
        keys: [[-0.22, 'lsCoil3', 0.48], [-0.11, 'lsOver3', 0.11, 'in'], [-0.05, 'lsDive3', 0.06, 'lin'], [0, 'ls3', 0.05, 'lin'], [0.16, 'ls3F', 0.16, 'out']] },
    ],
    tail: [[0.4, 'lsGather', 0.24], [0.62, 'backA', 0.2], [1.02, 'backB', 0.4, 'lin'], [1.2, 'idle', 0.18, 'out']], end: 1.22,
  },
  mcFlurry: {
    name: 'Fang Flurry', who: 'crawler', reach: 40, delay: 1,
    lead: [[0.14, 'run0', 0.14], [0.42, 'run1', 0.28, 'lin'], [0.62, 'run2', 0.2, 'out'], [0.8, 'fbReady', 0.18]],
    blows: [
      { at: 1.16, input: 'guard', wt: 3, str: 0.32, wind: -0.3, sfx: 'mcClick',
        keys: [[-0.12, 'fbCock1', 0.22], [0, 'fbBite1', 0.07, 'in'], [0.1, 'fbBack1', 0.1, 'out']] },
      { at: 1.43, input: 'guard', wt: 3, str: 0.32, wind: -0.1, sfx: 'mcClick',
        keys: [[-0.06, 'fbCock2', 0.05], [0, 'fbBite2', 0.06, 'in'], [0.1, 'fbBack2', 0.1, 'out']] },
      { at: 2.04, input: 'guard', wt: 3, str: 0.32, wind: -0.34, sfx: 'mcClick',
        keys: [[-0.12, 'fbCock3', 0.3], [0, 'fbBite3', 0.08, 'in'], [0.1, 'fbBack3', 0.1, 'out']] },
      { at: 2.31, input: 'guard', wt: 3, str: 0.32, wind: -0.1, sfx: 'mcClick',
        keys: [[-0.06, 'fbCock4', 0.05], [0, 'fbBite4', 0.06, 'in'], [0.1, 'fbBack4', 0.1, 'out']] },
      { at: 2.9, input: 'guard', wt: 5, str: 0.5, wind: -0.36, sfx: 'mcHiss',
        keys: [[-0.12, 'fbCock5', 0.3], [0, 'fbBite5', 0.08, 'in'], [0.16, 'fbBite5F', 0.16, 'out']] },
    ],
    tail: [[0.34, 'backA', 0.18], [0.74, 'backB', 0.4, 'lin'], [0.92, 'idle', 0.18, 'out']], end: 0.94,
  },
  // (more moves, Mine Crawler) Rush Bite: its quick move. It drops flat and pours across the floor in one rush, rears at
  // the end of it without stopping and bites; holding on, it hauls its head back and wrenches him down and aside.
  mcRush: {
    name: 'Rush Bite', who: 'crawler', reach: 40, delay: 0.9,
    lead: [[0.08, 'rbLow', 0.08], [0.4, 'rbRun', 0.32, 'lin']],
    blows: [
      { at: 0.68, input: 'guard', wt: 4, str: 0.5, body: true, wind: -0.3, sfx: 'mcRush',
        keys: [[-0.12, 'rbRear', 0.16], [0, 'rbBite', 0.1, 'in'], [0.1, 'rbClamp', 0.1, 'out']] },
      { at: 1.1, input: 'guard', wt: 6, str: 0.6, body: true, wind: -0.26, sfx: 'mcCrunch',
        keys: [[-0.16, 'rbHaul', 0.1], [0, 'rbWrench', 0.1, 'in'], [0.16, 'rbWrenchF', 0.16, 'out']] },
    ],
    tail: [[0.36, 'backA', 0.2], [0.76, 'backB', 0.4, 'lin'], [0.94, 'idle', 0.18, 'out']], end: 0.96,
  },
  // (plan 19, its basic attack) Ore Whip: its tail end is crusted with ore into a stone club. It runs in and plants its
  // front low; the club climbs up behind it, grinding, curled back like a scorpion's; it cracks it down over its own
  // back onto him; the club bounces up and it hauls it higher, holds it; and brings the whole length down. 2 hits:
  // a crack, then a long wind and the smash.
  mcWhip: {
    name: 'Ore Whip', who: 'crawler', reach: 24, delay: 1.1,
    lead: [[0.14, 'run0', 0.14], [0.42, 'run1', 0.28, 'lin'], [0.62, 'run2', 0.2, 'out'], [0.9, 'owPlant', 0.28, 'out'], [1.4, 'owRaise', 0.5]],
    blows: [
      { at: 1.86, input: 'guard', wt: 4, str: 0.4, body: true, wind: -0.3, sfx: 'mcRattle', club: 1,
        keys: [[-0.16, 'owCock', 0.3], [0, 'ow1', 0.14, 'in'], [0.2, 'ow1F', 0.2, 'out']] },
      { at: 2.96, input: 'guard', wt: 8, str: 0.75, body: true, wind: -0.5, sfx: 'mcRattle', club: 2, big: true,
        keys: [[-0.56, 'owHaul', 0.34, 'out'], [-0.2, 'owTop', 0.36], [0, 'ow2', 0.2, 'in'], [0.24, 'ow2F', 0.24, 'out']] },
    ],
    tail: [[0.5, 'owDrag', 0.4], [0.74, 'backA', 0.24], [1.14, 'backB', 0.4, 'lin'], [1.32, 'idle', 0.18, 'out']], end: 1.34,
  },
  mcSpit: {
    name: 'Venom Spit', who: 'crawler', ranged: true, delay: 1.1,
    lead: [[0.24, 'spRear', 0.24]],
    blows: [
      { at: 1.5, input: 'guard', wt: 6, str: 0.7, body: true, inflict: { id: 'poison', n: 3 }, wind: -0.95, sfx: 'mcGurgle', spit: -0.3,
        keys: [[-0.98, 'spDraw', 0.28], [-0.8, 'spGulp', 0.18], [-0.62, 'spGulp2', 0.18], [-0.36, 'spCoil', 0.26], [-0.3, 'spThrow', 0.06, 'in'], [-0.18, 'spWhip', 0.12, 'out'], [0, 'spBack', 0.18], [0.2, 'spFollow', 0.2]] },
    ],
    tail: [[0.44, 'idle', 0.24]], end: 0.46,
  },
});
Object.assign(KITS, {
  crawler: { name: 'Mine Crawler', art: 'crawler', hp: 1050, stats: { str: 30, def: 12, res: 12, spd: 24, eva: 10 }, stagger: 24, weak: ['fire'], resist: ['earth'],
    moves: ['mcWhip', 'mcFlurry', 'mcSpit', 'mcLash', 'mcDrop', 'mcRush'],
    // (plan 19) Ore Whip is its basic attack, the one it reaches for most; Rush Bite stays its quick second
    ai: (F, u) => aiMix(F, u, ['mcWhip', 'mcRush', 'mcWhip', 'mcFlurry', 'mcDrop', 'mcWhip', 'mcSpit', 'mcLash']) },
});
FIGHTS.crawler = { name: 'Mine Crawler', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'crawler', x: 452, y: FIGHT_Y }] };
