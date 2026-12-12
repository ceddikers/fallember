'use strict';
// White Stag: its moves, its kit and a test fight (data only: tools/check.js loads this in Node). docs/plan/done/16-monsters.md
// Act 2's elite. Its trick is the act's: Evasion 55, so clean strings can miss until the duelist's Marks wear it
// down (engine.js fightEva). Drawn in js/foes/stag.js; this replaces act2.js's stand-in (stGore, stCharge, stFrenzy).

Object.assign(MOVES, {
  // Antler Rush: the head drops, a forehoof scrapes the floor twice, it sinks onto its haunches with the antlers
  // levelled, springs, and gallops across the floor faster all the way: one heavy blow, the whole body behind it.
  sgRush: {
    name: 'Antler Rush', who: 'stag', reach: 54, delay: 1.2,
    lead: [[0.3, 'lower', 0.3], [0.55, 'scrape', 0.2], [0.72, 'scrapeB', 0.14, 'in'], [0.88, 'scrape', 0.14], [1.02, 'scrapeB', 0.13, 'in'], [1.32, 'set', 0.28, 'out']],
    blows: [
      { at: 2.0, input: 'guard', wt: 13, str: 1.35, wind: -0.6, sfx: 'sgSnort', body: true,
        keys: [[-0.5, 'spring', 0.18, 'out'], [-0.03, 'run1', 0.44, 'in'], [0, 'ram', 0.03, 'lin'], [0.18, 'toss', 0.18, 'out']] },
    ],
    tail: [[0.42, 'skid', 0.24, 'out'], [0.66, 'turn', 0.24, 'in'], [1.06, 'walkHome', 0.4, 'lin'], [1.26, 'home', 0.2, 'out']], end: 1.3,
  },
  // Frost Stamp: from where it stands it rears up tall, throws its forelegs out with a bellow and crashes down.
  // Frost cracks across the floor to him and ice spikes up under him; then a forehoof stamps again and a big
  // crystal heaves up through him. Two blows: the first light and quick after the crash, the second heavy, slowing.
  sgStamp: {
    name: 'Frost Stamp', who: 'stag', ranged: true, delay: 1.3, el: 'frost',
    lead: [[0.3, 'stLook', 0.3], [0.75, 'stSink', 0.4], [1.15, 'stRise', 0.4, 'out'], [1.45, 'stUp', 0.3, 'out'], [1.75, 'stTop', 0.3]],
    blows: [
      // frost: when it crashes down, from the landing (the crack takes that long to reach him)
      { at: 2.3, input: 'guard', wt: 5, str: 0.45, body: true, frost: -0.42,
        keys: [[-0.42, 'stDown', 0.13, 'in'], [-0.2, 'stDownF', 0.18, 'out'], [0, 'stDownF', 0.2]] },
      { at: 3.05, input: 'guard', wt: 10, str: 0.85, body: true, slow: 1,
        keys: [[-0.34, 'stPaw2', 0.24], [-0.2, 'stStamp2', 0.1, 'in'], [0, 'stStamp2F', 0.2, 'out']] },
    ],
    tail: [[0.42, 'stBack', 0.36], [0.82, 'home', 0.36]], end: 0.86,
  },
  // Antler Hooks: it walks in and hooks with the antlers, side to side: two quick, a gather, one more, and a toss
  // that lifts its front off the floor. Four blows, uneven.
  sgHooks: {
    name: 'Antler Hooks', who: 'stag', reach: 46, delay: 1.1,
    lead: [[0.3, 'walk1', 0.3, 'in'], [0.7, 'walk2', 0.4, 'lin'], [0.92, 'pull', 0.22, 'out']],
    blows: [
      { at: 1.4, input: 'guard', wt: 3, str: 0.3, wind: -0.3, sfx: 'sgSnort',
        keys: [[-0.3, 'hkCock1', 0.18], [-0.1, 'hkDrive1', 0.14], [0, 'hk1', 0.1, 'in'], [0.14, 'hk1F', 0.14, 'out']] },
      { at: 1.78, input: 'guard', wt: 3, str: 0.3,
        keys: [[-0.12, 'hkCock2', 0.1], [0, 'hk2', 0.1, 'in'], [0.14, 'hk2F', 0.14, 'out']] },
      { at: 2.6, input: 'guard', wt: 4, str: 0.38,
        keys: [[-0.42, 'hkGather', 0.24], [-0.1, 'hkDrive3', 0.2], [0, 'hk3', 0.1, 'in'], [0.14, 'hk3F', 0.14, 'out']] },
      { at: 2.92, input: 'guard', wt: 7, str: 0.6,
        keys: [[-0.07, 'hk4Dip', 0.09], [0, 'hk4', 0.07, 'in'], [0.16, 'hk4Up', 0.16, 'out'], [0.38, 'hk4F', 0.2]] },
    ],
    tail: [[0.6, 'settle', 0.2], [0.84, 'turn', 0.24, 'in'], [1.2, 'walkHome', 0.36, 'lin'], [1.38, 'home', 0.18, 'out']], end: 1.42,
  },
  // (more moves, White Stag) Forehoof Strike, its quick one: it dips, bounds across in two strides, rears as it
  // arrives and chops both forehooves down through him; up again at once and a second, harder chop that carries it
  // to the floor; then it springs back out of his reach into the mist and stands again at home. 2 hits, fast.
  sgStrike: {
    name: 'Forehoof Strike', who: 'stag', reach: 54, delay: 0.8,
    lead: [[0.12, 'fsDip', 0.12, 'out'], [0.5, 'fsRun', 0.38, 'in'], [0.68, 'fsRear', 0.18, 'out']],
    blows: [
      { at: 0.86, input: 'guard', wt: 5, str: 0.5, wind: -0.72, sfx: 'sgSnort', body: true,
        keys: [[0, 'fsChop1', 0.18, 'in'], [0.1, 'fsChop1F', 0.1, 'out']] },
      { at: 1.2, input: 'guard', wt: 7, str: 0.62, body: true,
        keys: [[-0.08, 'fsRear2', 0.1, 'out'], [0, 'fsChop2', 0.08, 'in'], [0.07, 'fsChop2D', 0.07, 'lin'], [0.22, 'fsChop2F', 0.15, 'out']] },
    ],
    tail: [[0.4, 'fsPush', 0.18], [0.62, 'fsHop', 0.22, 'out'], [0.84, 'fsLand', 0.22, 'in'], [0.92, 'mHome', 0.08], [1.5, 'mRise', 0.58]], end: 1.55,
  },
  // Mist Walk (its set piece): the mist comes up round it and takes it. Out of the mist behind him it lunges, and
  // is gone; out of the mist in front, a hook, and gone; a long wait; then it rises up out of the mist over him,
  // rearing, and comes down on him. The mist takes it again and it stands at home. Three blows from three places.
  sgMist: {
    name: 'Mist Walk', who: 'stag', reach: 54, delay: 1.5,
    lead: [[0.3, 'mBow', 0.3], [0.95, 'mGone', 0.62], [1.25, 'mBehind', 0.25]],
    blows: [
      { at: 1.85, input: 'guard', wt: 6, str: 0.6, body: true,
        keys: [[-0.35, 'mLunge0', 0.25], [0, 'mLunge', 0.12, 'in'], [0.2, 'mLungeF', 0.2, 'out'], [0.4, 'mLungeG', 0.2]] },
      { at: 2.9, input: 'guard', wt: 4, str: 0.45,
        keys: [[-0.6, 'mFront', 0.05], [-0.3, 'mHook0', 0.24], [0, 'mHook', 0.1, 'in'], [0.16, 'mHookF', 0.16, 'out'], [0.36, 'mHookG', 0.2]] },
      { at: 4.35, input: 'guard', wt: 11, str: 1.0, body: true, inflict: { id: 'blind', n: 2 },
        keys: [[-1.04, 'mOver', 0.04], [-0.5, 'mOverUp', 0.5, 'out'], [-0.3, 'mOverPaw', 0.2], [-0.13, 'mOverTop', 0.17], [0, 'mCrash', 0.12, 'in'], [0.07, 'mCrashD', 0.07, 'lin'], [0.27, 'mCrashF', 0.2, 'out']] },
    ],
    tail: [[0.55, 'mSink', 0.3], [0.9, 'mHome', 0.1], [1.5, 'mRise', 0.6]], end: 1.55,
  },
});

Object.assign(KITS, {
  stag: { name: 'White Stag', art: 'stag', hp: 2600, stats: { str: 34, def: 18, res: 22, spd: 26, eva: 55 }, stagger: 34, weak: ['storm'], resist: ['frost'],
    moves: ['sgHooks', 'sgRush', 'sgStamp', 'sgMist', 'sgStrike'], ai: (F, u) => aiMix(F, u, ['sgHooks', 'sgRush', 'sgStamp', 'sgMist', 'sgStrike']) },
});

FIGHTS.stag = { name: 'The White Stag', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stag', x: 452, y: FIGHT_Y }] };
