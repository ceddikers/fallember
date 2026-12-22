'use strict';
// THE CINDER BEETLE, REMADE (plan 27 step 1; its kit is docs/plan/done/25-area-2-enemies.md section 1, "Act 1 > Cinder
// Beetle", and section 11). Its moves, its kit, its mind and the engine hooks (data and engine only: tools/check.js
// loads this file in Node). How it looks, its arrival, hurt and fall, and its sounds: js/foes/beetle2-fx.js. Its art:
// js/foes/beetle.js (the yaw, swell, vents, handstand, horn heat, sink and drain channels were added for these moves).
//
// A walking furnace. Its shell opens and shuts like a stove door. Heavy and slow, heat shimmer over its back.
//  Bellows        (magic, one) it plants all six feet, the plates lift and it breathes in until its body swells; it drops
//                 flat and the fire comes out of the front, one jet that pulses twice. Burn each.
//  Slag Ball      (physical, the row) it turns its back on them, stands on its head like a dung beetle and rolls a ball
//                 of glowing slag with its hind legs, then kicks it: the ball bounces along the row, smaller and a
//                 little sooner each bounce.
//  Brand Toss     (physical, one) it walks up while its horn heats from red to white, a third at a time; it hooks them
//                 under, lifts them over its back and throws them down behind it, then turns round. Burn 2. It goes
//                 for whoever hit it last.
//  Steam Whistle  (magic, one) it rears, the holes down its sides open, and it screams steam at them in three bursts,
//                 rocking back with each. The third leaves them Weak.
//  Blowout        (magic, the row) the shell splits wide open and it throws out all its heat: a ring of fire runs out
//                 along the floor from under it for each of them. Then it stands open and steaming, and its shell is
//                 cool (no burn for hitting it) until its next move.
// The rule, the hot shell, is kept (the engine's hotShell: Blowout is its vent move).
// Mind: Blowout after every third move. Brand Toss goes for whoever hit it last.
//
// The kit has no Magic stat (its stats are kept), so its "magic" moves scale from Strength like the rest; they are
// fire (el), against its own kind of armour the same as its physical moves. Damage is as the plan lists it.

Object.assign(MOVES, {
  // ---- Bellows: lands 1.50, 1.95. Tell: the swell; the drop 0.3 s before the first.
  //   gather   plant (0.18-0.32), plates up and the long breath in, swelling (0.4-1.1), held
  //   strike   drops flat at 1.20 and pours; the second pulse is a squeeze of its whole body (1.71-1.95)
  //   follow   spent, plates down, the breath gone out of it
  cbBellows: {
    name: 'Bellows', who: 'beetle', ranged: true, delay: 1.2, el: 'fire', cbJet: { t0: 1.2, reach: 1.5, pulse2: 1.72, off: 2.2 },
    lead: [[0.18, 'bwPlant', 0.18], [0.32, 'bwPlant2', 0.12, 'out'], [0.75, 'bwDraw1', 0.4], [1.1, 'bwDraw2', 0.32, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 5, str: 0.5, el: 'fire', inflict: { id: 'burn' }, wind: -0.3, sfx: 'cbRoar',
        keys: [[-0.3, 'bwDrop', 0.08, 'in'], [0, 'bwPour1', 0.3, 'lin'], [0.14, 'bwPour1F', 0.14, 'out']] },
      { at: 1.95, input: 'guard', wt: 6, str: 0.5, el: 'fire', inflict: { id: 'burn' }, wind: -0.24,
        keys: [[-0.2, 'bwPump', 0.09], [0, 'bwPour2', 0.2, 'in'], [0.3, 'bwPour2F', 0.3, 'out']] },
    ],
    tail: [[0.4, 'bwSpent', 0.3], [0.85, 'idle', 0.4, 'out']], end: 0.9,
  },
  // ---- Slag Ball: lands 1.80, 2.45, 2.95 on one of them, bouncing up off them (2026-12-23: it hopped along the row; each bounce sooner; a ring closes 0.9 s ahead)
  //   gather   turns its back on them (0.1-0.46), stands on its head with the ball under its hind feet (0.62-0.82),
  //            rolls it twice (0.84-1.16), and draws its legs in (1.3), held
  //   strike   the kick at 1.38: the ball flies one path, planned as the move starts (its own clock: beetle2-fx.js)
  //   follow   watches it go on its head; comes down off its head (2.0-2.45), turns back round
  cbSlag: {
    name: 'Slag Ball', who: 'beetle', ranged: true, delay: 1.3, cbBall: { kick: 1.38 },
    lead: [[0.1, 'sbSet', 0.1], [0.46, 'sbTurn', 0.36], [0.62, 'sbDig', 0.16], [0.82, 'sbHand', 0.2, 'out'], [1.0, 'sbRoll1', 0.18], [1.16, 'sbRoll2', 0.16], [1.3, 'sbCoil', 0.14, 'out']],
    blows: [
      { at: 1.8, input: 'guard', wt: 6, str: 0.55, wind: -0.42, sfx: 'cbKick',
        keys: [[-0.42, 'sbKick', 0.05, 'in'], [-0.2, 'sbKickF', 0.2, 'out'], [0, 'sbWatch', 0.2]] },
      { at: 2.45, input: 'guard', wt: 5, str: 0.55, wind: -0.1,
        keys: [[0, 'sbDown1', 0.45]] },
      { at: 2.95, input: 'guard', wt: 5, str: 0.55, wind: -0.1,
        keys: [[0, 'sbBack', 0.34]] },
    ],
    tail: [[0.45, 'sbTurnBack', 0.45], [0.8, 'idle', 0.3, 'out']], end: 0.85,
  },
  // ---- Brand Toss: lands 2.40. Tell: the horn goes white 0.4 s before (2.0), low to the floor and held.
  //   gather   walks up (0-0.85); the horn heats a third at a time (1.05, 1.4, 1.75), white at 2.0, the head right down
  //   strike   the drive in under them (2.3-2.4): the horn hooks them
  //   follow   lifts them over its back (2.6-2.8), throws them down behind it (2.88), turns round to glare (3.1-3.7);
  //            taken in full only: blocked in time, the horn heaves up empty (beetle2-fx.js keysOf)
  cbBrand: {
    name: 'Brand Toss', who: 'beetle', reach: 62, delay: 1.4, el: 'fire', cbBrand: true,
    aimAt: (F, u) => cbLastHit(F, u),
    lead: [[0.16, 'walk0', 0.16], [0.55, 'walk1', 0.39, 'lin'], [0.85, 'walk2', 0.3, 'out'],
      [1.05, 'btHeat1', 0.12, 'out'], [1.22, 'btHeat1H', 0.17], [1.4, 'btHeat2', 0.12, 'out'], [1.57, 'btHeat2H', 0.17], [1.75, 'btHeat3', 0.12, 'out'], [2.0, 'btLow', 0.2, 'out']],
    blows: [
      { at: 2.4, input: 'guard', wt: 10, str: 1.25, body: true, inflict: { id: 'burn' }, wind: -0.42, sfx: 'cbGrind',
        keys: [[-0.1, 'btScoop', 0.08, 'in'], [0, 'btHook', 0.1, 'in'], [0.2, 'btLift', 0.2, 'out'], [0.4, 'btOver', 0.2], [0.48, 'btThrow', 0.08, 'in'],
          [0.64, 'btThrowF', 0.16, 'out'], [0.98, 'btTurn', 0.32], [1.12, 'btGlare', 0.14, 'out'], [1.3, 'btGlareH', 0.18]] },
    ],
    tail: [[1.8, 'btBack', 0.5, 'lin'], [2.2, 'btTurn2', 0.4], [2.36, 'idle', 0.16, 'out']], end: 2.4,
  },
  // ---- Steam Whistle: lands 1.30, 1.58, 1.86. Tell: a rising whistle; three even bursts.
  //   gather   rears (0-0.55), the holes down its sides open (0.6-0.95), held while the whistle climbs
  //   strike   each burst rocks it back as the steam leaves (0.1 s before each landing)
  //   follow   holds the last, comes down
  cbWhistle: {
    name: 'Steam Whistle', who: 'beetle', ranged: true, delay: 1.0, cbSteam: { lead: 0.1 },
    lead: [[0.22, 'swRear0', 0.22], [0.55, 'swRear', 0.3, 'out'], [0.95, 'swOpen', 0.36]],
    blows: [
      { at: 1.3, input: 'guard', wt: 3, str: 0.3, wind: -0.75,
        keys: [[-0.25, 'swOpenH', 0.1], [0, 'swPuff1', 0.1, 'in'], [0.12, 'swPuff1F', 0.12, 'out']] },
      { at: 1.58, input: 'guard', wt: 3, str: 0.3, wind: -0.1,
        keys: [[-0.1, 'swSet2', 0.02], [0, 'swPuff2', 0.1, 'in'], [0.12, 'swPuff2F', 0.12, 'out']] },
      { at: 1.86, input: 'guard', wt: 5, str: 0.3, inflict: { id: 'weak', n: 2 }, wind: -0.1,
        keys: [[-0.1, 'swSet3', 0.02], [0, 'swPuff3', 0.1, 'in'], [0.3, 'swPuff3F', 0.3, 'out']] },
    ],
    tail: [[0.65, 'swDown', 0.3], [1.0, 'idle', 0.35, 'out']], end: 1.05,
  },
  // ---- Blowout: lands 1.90, 2.35, 2.80 along the row, nearest first. Then its shell is cool until its next move (vent).
  //   gather   squats (0-0.25), the shell splits (0.3-0.6) and lifts wide open, the inside white-hot (0.65-1.1), held
  //   strike   each slam down throws out a ring of fire along the floor (0.22 s before its landing, reaching that one
  //            as it lands); between, it heaves up again
  //   follow   stands open and steaming, dark; the shell closes, ticking as it cools
  cbBlowout: {
    name: 'Blowout', who: 'beetle', ranged: true, spread: 'row', delay: 1.5, el: 'fire', vent: true, cbRing: { lead: 0.22 },
    lead: [[0.25, 'boSquat', 0.25], [0.6, 'boSplit', 0.3, 'out'], [1.1, 'boHeave', 0.45]],
    blows: [
      { at: 1.9, input: 'guard', wt: 5, str: 0.6, el: 'fire', wind: -0.6, sfx: 'cbRoar',
        keys: [[-0.22, 'boSlam1', 0.06, 'in'], [0, 'boVent1', 0.22], [0.15, 'boRise', 0.15, 'out']] },
      { at: 2.35, input: 'guard', wt: 5, str: 0.6, el: 'fire', wind: -0.22,
        keys: [[-0.22, 'boSlam2', 0.07, 'in'], [0, 'boVent2', 0.22], [0.15, 'boRise2', 0.15, 'out']] },
      { at: 2.8, input: 'guard', wt: 7, str: 0.6, el: 'fire', wind: -0.22,
        keys: [[-0.22, 'boSlam3', 0.07, 'in'], [0, 'boVent3', 0.22], [0.4, 'boSpent', 0.4, 'out']] },
    ],
    tail: [[0.9, 'boSpentH', 0.5], [1.4, 'boClose', 0.45], [1.6, 'idle', 0.2]], end: 1.65,
  },
});

// ---------------------------------------------------------------- its mind
const CB_MOVES = ['cbBellows', 'cbSlag', 'cbBrand', 'cbWhistle'];
// whoever hit it last, if they still stand (and aren't hidden in the mist, or off the stage); else nobody (the dice choose)
function cbLastHit(F, u) {
  const id = u.mem && u.mem.cbBy;
  if (id == null) return null;
  return F.living('hero').find(h => h.id === id && !h.off && !h.veiled) || null;
}
Object.assign(KITS.beetle, {
  moves: CB_MOVES.concat('cbBlowout'),
  about: 'Its shell burns. Hit it up close and you catch Burn. Arrows and spells are safe. Every fourth move is Blowout; after it, the shell is cool until it moves again. Brand Toss goes for whoever hit it last.',
  // Blowout after every third move; the others in turn first (so a first fight shows each), then at random
  ai(F, u) {
    const m = u.mem;
    m.cbN = (m.cbN || 0) + 1;
    if (m.cbN % 4 === 0) return 'cbBlowout';
    return aiMix(F, u, CB_MOVES);
  },
});

// ---------------------------------------------------------------- the engine hooks
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    // whoever lands a blow on it is remembered (Brand Toss goes for them)
    if (a.actor.side === 'hero' && a.target && a.target.kind === 'beetle' && b.dmg > 0) a.target.mem.cbBy = a.actor.id;
    // Brand Toss taken in full: a second Burn
    if (a.move.cbBrand && a.actor.side === 'enemy' && b.grade === 'miss' && b.dmg > 0 && !b.sidestep && !a.target.down) fightAfflict(F, a.target, 'burn', { by: a.actor });
    return r;
  };
}

// test fights: the beetle against the party of three (the row moves), and alone with the hero
FIGHTS.beetle2 = { name: 'Cinder Beetle', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }, { kind: 'duelist', x: 186, y: FIGHT_Y + 30 }],
  enemies: [{ kind: 'beetle', x: 452, y: FIGHT_Y }] };
