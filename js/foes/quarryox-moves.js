'use strict';
// THE QUARRY OX (area 1 act 1, plan 19): his moves, kit and test fight (data only: tools/check.js loads this file).
// Drawn in js/foes/quarryox.js. Look A from docs/look/foes/millstone-looks.png: the user (2026-12-07) "A can be a
// completely different enemy too but also built".
//
// A huge bald quarryman with a short beard, bare arms, a leather apron. His maul is a millstone fixed on the end of
// an oak pole as long as he is tall: the "big bat man" of the user's friend. He is proud of it, and slow, and good:
// he works like a man who has split stone all his life. Where the Sackhead is a trickster, the Ox is a craftsman.
//
// His moves (each its own rhythm; every blow guarded, aimed about 20 px up the target):
//   qxSplit  Splitter     He walks in, raises the maul high and drives it down at their feet: the floor cracks.
//                         Then he stamps on the pole like a wedge, and a slab of floor heaves up under them.
//                         2 hits: the maul, and later the slab from below (watch his foot).
//   qxSpin   Hammer Throw  He swings the maul round him at arm's length like a hammer thrower, faster each turn;
//                         it hits on every pass in front. 3 hits, the last heaviest.
//   qxDrive  Quarry Drive  From where he stands: he sets a lump of stone on the floor, waggles the maul at it twice
//                         like a golfer, and drives it at one of them. He shades his eyes to watch it land.
//                         1 hit, landing a beat after the swing.
//   qxButt   Butt End     Quick: a short run in and the pole's butt end jabbed into them. 1 fast hit (lands 0.9 s),
//                         to catch a guard that's waiting for a big swing.

Object.assign(MOVES, {
  // ---- Splitter (44 px off: the stone comes down just short of them)
  qxSplit: {
    name: 'Splitter', who: 'quarryox', reach: 44, delay: 1.4,
    lead: [[0.42, 'walk1', 0.42], [0.86, 'walk2', 0.44, 'lin'], [1.2, 'spSet', 0.34, 'out']],
    blows: [
      { at: 2.3, input: 'guard', wt: 10, str: 0.9, wind: -0.5, sfx: 'qxHeave', body: true, split: 1,
        keys: [[-0.82, 'spCrouch', 0.28], [-0.5, 'spLift', 0.32, 'out'], [-0.3, 'spSway', 0.2], [-0.13, 'spCoil', 0.17], [0, 'spSlam', 0.13, 'in'], [0.11, 'spSlamB', 0.11, 'out'], [0.28, 'spSlamF', 0.17]] },
      { at: 3.3, input: 'guard', wt: 8, str: 0.7, wind: -0.3, sfx: 'qxStamp', body: true, split: 2,
        keys: [[-0.52, 'spTug', 0.2, 'out'], [-0.34, 'spFoot', 0.18], [-0.13, 'spFootUp', 0.21, 'out'], [0, 'spStamp', 0.1, 'in'], [0.11, 'spStampB', 0.11, 'out'], [0.28, 'spStampF', 0.17]] },
    ],
    tail: [[0.56, 'spPull', 0.28], [0.78, 'spHeft', 0.2, 'in'], [1.0, 'spShoulder', 0.22, 'out'], [1.6, 'back1', 0.6], [2.06, 'idle', 0.46, 'out']], end: 2.08,
  },
  // ---- Hammer Throw (40 px off): the maul swung round him, each turn quicker; it lands on each pass in front
  qxSpin: {
    name: 'Hammer Throw', who: 'quarryox', reach: 40, delay: 1.3,
    lead: [[0.42, 'walk1', 0.42], [0.86, 'walk2', 0.44, 'lin'], [1.2, 'snSet', 0.34, 'out']],
    blows: [
      { at: 2.0, input: 'guard', wt: 5, str: 0.42, wind: -0.4, sfx: 'qxSwing', body: true, spin: 1,
        keys: [[-0.5, 'snWind', 0.3, 'out'], [-0.22, 'snAway', 0.28, 'lin'], [0, 'snFront', 0.22, 'lin'], [0.18, 'snCam', 0.18, 'lin']] },
      { at: 2.52, input: 'guard', wt: 5, str: 0.42, wind: -0.3, sfx: 'qxSwing', body: true, spin: 2,
        keys: [[-0.2, 'snBack', 0.14, 'lin'], [-0.1, 'snAway2', 0.1, 'lin'], [0, 'snFront2', 0.1, 'lin'], [0.16, 'snCam2', 0.16, 'lin']] },
      { at: 3.04, input: 'guard', wt: 9, str: 0.8, wind: -0.3, sfx: 'qxSwing', body: true, spin: 3, big: true,
        keys: [[-0.2, 'snBack2', 0.16, 'lin'], [-0.1, 'snAway2', 0.1, 'lin'], [0, 'snLast', 0.1, 'lin'], [0.14, 'snOver', 0.14, 'out'], [0.34, 'snLastF', 0.2]] },
    ],
    tail: [[0.5, 'snStagger', 0.2], [0.9, 'spShoulder', 0.4, 'out'], [1.5, 'back1', 0.6], [1.96, 'idle', 0.46, 'out']], end: 1.98,
  },
  // ---- Quarry Drive (from where he stands): the rock leaves the maul 0.44 s before it lands
  qxDrive: {
    name: 'Quarry Drive', who: 'quarryox', ranged: true, delay: 1.2,
    lead: [[0.36, 'dDown', 0.36], [0.62, 'dSet', 0.26, 'out'], [0.92, 'dAim', 0.3, 'out'], [1.1, 'dAim', 0.18], [1.3, 'dWag2', 0.2], [1.44, 'dWag1', 0.14]],
    blows: [
      { at: 2.8, input: 'guard', wt: 7, str: 0.66, wind: -0.6, sfx: 'qxDrive', body: true, drive: true,
        keys: [[-1.12, 'dPress', 0.24], [-0.78, 'dBack', 0.34, 'out'], [-0.56, 'dWind', 0.22], [-0.44, 'dHit', 0.12, 'in'], [-0.28, 'dThru', 0.16, 'out'], [-0.16, 'dThruF', 0.12], [0, 'dWatch', 0.16]] },
    ],
    tail: [[0.3, 'dWatchS', 0.28, 'out'], [0.64, 'dWatch2', 0.3], [1.0, 'idle', 0.36, 'out']], end: 1.02,
  },
  // ---- Butt End (22 px off): quick
  qxButt: {
    name: 'Butt End', who: 'quarryox', reach: 22, delay: 0.8,
    lead: [[0.24, 'run1', 0.24, 'in'], [0.5, 'run2', 0.26, 'lin'], [0.62, 'bSet', 0.12, 'out']],
    blows: [
      { at: 0.9, input: 'guard', wt: 5, str: 0.5, wind: -0.16, sfx: 'qxJab', body: true, butt: true,
        keys: [[-0.16, 'bCock', 0.12], [0, 'bJab', 0.06, 'in'], [0.14, 'bJabF', 0.14, 'out']] },
    ],
    tail: [[0.46, 'spShoulder', 0.32], [1.06, 'back1', 0.6], [1.5, 'idle', 0.44, 'out']], end: 1.52,
  },
});

// He opens with a Drive from far off; then the others in a seeded mix, never the same twice running; after a big
// swing he likes the quick jab.
function qxAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  if (m.n === 1) return done('qxDrive');
  if ((m.prev === 'qxSplit' || m.prev === 'qxSpin') && !m.jabbed) { m.jabbed = true; return done('qxButt'); }
  m.jabbed = false;
  return done(aiMix(F, u, ['qxSplit', 'qxSpin', 'qxDrive', 'qxButt'].filter(id => id !== m.prev)));
}
KITS.quarryox = { name: 'Quarry Ox', art: 'quarryox', hp: 1900, stats: { str: 38, def: 20, res: 8, spd: 15 }, stagger: 44,
  weak: ['storm'], resist: ['earth'], moves: ['qxSplit', 'qxSpin', 'qxDrive', 'qxButt'], ai: qxAi };

FIGHTS.quarryox = { name: 'The Quarry Ox', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quarryox', x: 460, y: FIGHT_Y }] };
// the pair, the Sackhead in front (whichever of the two files loads second sets this up)
function qxQuarryFights() {
  if (!KITS.sackhead || !KITS.quarryox || FIGHTS.quarry) return;
  FIGHTS.quarry = { name: 'The Quarry', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
    enemies: [{ kind: 'sackhead', x: 440, y: FIGHT_Y + 14 }, { kind: 'quarryox', x: 528, y: FIGHT_Y - 14 }] };
  if (typeof withParty === 'function') FIGHTS.quarryAct = withParty(FIGHTS.quarry, [{ kind: 'mage' }], []);
}
qxQuarryFights();
