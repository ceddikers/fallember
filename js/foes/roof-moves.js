'use strict';
// The Thing on the Roof (area 1 act 3's elite, in Hollowdeep Mine): its moves, its kit and test fights (data only:
// tools/check.js loads this file). docs/plan/12-story.md section 8 ("it hangs out of reach of swords. Only the archer's
// arrows reach it until it is brought down") and docs/plan/done/16-monsters.md (act 3: out of reach and harms).
// Drawn in js/foes/roof.js. (Redone 2026-12-06: more moves, weight in every move, a fuller body.)
//
// A heavy cave thing far bigger than a man that hangs head down from the mine roof by its two hind legs, its front
// legs folded on its ribs, a bony tail running up into the dark like a rope, six violet lamp eyes in a long skull, and
// two long arms with hooked claws.
//  - Out of reach (aloft, engine.js fightAloft): blows that aren't arrows do a share of their physical damage, and
//    (aloftStag) fill its stagger gauge by the same share. Arrows and spells do it in full.
//  - Brought down (its gauge full): it crashes to the floor. It lies there through its lost turn, gets up and fights on
//    the floor for one turn (grounded, open to every blow), and on the turn after it springs off whoever is nearest
//    and climbs back to the roof.
//  - Its harms: poison (its venom) and silence (its shriek).
// It hangs like a weight on a rope, so its blows come at the bottom of a swing (roof.js: sw), and it creeps fast and
// stops hard, the body swinging on past. The beats below are each move's own rhythm.
// On the roof:
//   rfRake   Hanging Rake  over him; the forehand on the swing out, the backhand on the swing back, then a pump up high
//                          behind and both arms with the whole body at the bottom of the biggest swing. 3 hits.
//   rfRain   Venom Rain    from where it hangs, the venom glowing through its ribs: two gobs, a beat, a third, a long
//                          heave and one big gob, each on whoever it picks (they spread over the party). 4 hits, poison.
//   rfSnatch Snatch        over the one at the back (the archer, in act 3): a swoop closes both hands on them; hauled up
//                          to the roof and shaken; flung down onto the floor. 2 hits: a grab, then the heavy fall.
//   rfSweep  Long Sweep    over the party, swung far back with one arm stretched out, and the whole body brought through
//                          along the row: the claws through each of them in turn, nearest first. 3 quick hits.
//   rfShriek Shriek        hauled up tight, the chest swelling; it drops on its legs and screams down the tunnel, three
//                          pulses, one on each of them. 3 light hits, Silence.
//   rfFall   Roof Fall     the set piece. It hauls up tight and is gone along the roof into the dark over them; the head
//                          comes down out of the dark and its six eyes light one by one; it lets go and drops like a stone
//                          on the nearest (one huge blow), the tail snaps it back up, and as it climbs the tail hand over
//                          hand the rocks it shook loose come down on each of them. 4 hits.
//   rfLob    Spit          (more moves, 2026-12-06: its quick move) from where it hangs, no build: it jerks its head
//                          back, whips the whole body and spits one fast flat gob at one of them. 1 hit (lands 0.78 s).
// On the floor:
//   rfThrash Thrash        it scuttles at him on all six limbs, rears and claws twice fast, coils and lunges with its
//                          jaws, then rears up tall and brings both arms down. 4 hits.
//   rfFrenzy Frenzy        it rears up on its hind legs and strikes with the other four: one arm, the other, one front
//                          leg stabbing down, the other, a bite, and all four at once. 6 hits, the bite poisons.
//   rfVault  Climb Back    its last turn there. It scuttles in, coils, and springs off him: its hind legs kick him as it
//                          leaps; it catches the roof and hangs by its arms, hauls its legs up, hooks its feet and swings
//                          down under the roof. 1 hit.
// Every blow is guarded (input 'guard'), aimed about 20 px up the target (memory: party-same-height). The claws, the
// jaws and the front legs never lag (lagOff: they are what strikes).
//
// Two flags read by the engine and the view (plan 16, Thing on the Roof): spread 'row' (one blow after another on
// each of the party in turn, nearest first, every blow kept) and spreadAll (the blows spread at random, every blow
// kept). rfAt (roof.js rfAimX): a move aimed at the row carries it along the roof to this many art pixels past the
// first one it strikes.
const RF_ARMS = ['nhx', 'nhy', 'fhx', 'fhy'];

Object.assign(MOVES, {
  // ---- Hanging Rake. reach: where it hangs, this far in front of him
  rfRake: {
    name: 'Hanging Rake', who: 'roof', reach: 60, delay: 1.1, lagOff: RF_ARMS,
    lead: [[0.32, 'goA', 0.32], [0.5, 'goB', 0.18, 'out'], [0.72, 'rkOver', 0.22], [1.02, 'rkBack', 0.3]],
    blows: [
      { at: 1.22, input: 'guard', wt: 4, str: 0.36, wind: -0.3, sfx: 'rfSwish', body: true, rake: 1,
        keys: [[0, 'rk1', 0.2, 'in'], [0.16, 'rk1F', 0.16, 'out']] },
      { at: 1.62, input: 'guard', wt: 4, str: 0.36, wind: -0.2, sfx: 'rfSwish', body: true, rake: 2,
        keys: [[0, 'rk2', 0.24, 'in'], [0.18, 'rk2F', 0.18, 'out']] },
      { at: 2.75, input: 'guard', wt: 9, str: 0.85, wind: -0.75, sfx: 'rfGroan', body: true, rake: 3,
        keys: [[-0.55, 'rkHigh', 0.4], [-0.43, 'rkTop', 0.12], [0, 'rk3', 0.43, 'in'], [0.22, 'rk3F', 0.22, 'out']] },
    ],
    tail: [[0.5, 'rkRet', 0.28], [0.85, 'rkRet2', 0.35], [1.3, 'goHome', 0.45], [1.62, 'idle', 0.32, 'out']], end: 1.64,
  },
  // ---- Venom Rain. spreadAll: every gob falls on someone picked at random. A gob leaves its jaws RF_GOB (0.24 s)
  // before it lands
  rfRain: {
    name: 'Venom Rain', who: 'roof', ranged: true, spread: true, spreadAll: true, delay: 1.2,
    lead: [[0.35, 'vrDraw', 0.35], [0.85, 'vrSwell', 0.5, 'out']],
    blows: [
      { at: 1.25, input: 'guard', wt: 2, str: 0.2, mag: 0.14, wind: -0.3, sfx: 'rfSpit', body: true, gob: 1, inflict: { id: 'poison', n: 3 },
        keys: [[-0.3, 'vrCock1', 0.1], [-0.24, 'vrSpit1', 0.06, 'in'], [0, 'vrRec1', 0.24, 'out']] },
      { at: 1.75, input: 'guard', wt: 2, str: 0.2, mag: 0.14, wind: -0.28, sfx: 'rfSpit', body: true, gob: 2, inflict: { id: 'poison', n: 3 },
        keys: [[-0.28, 'vrCock2', 0.06], [-0.24, 'vrSpit2', 0.04, 'in'], [0, 'vrRec2', 0.24, 'out']] },
      { at: 2.45, input: 'guard', wt: 2, str: 0.2, mag: 0.14, wind: -0.34, sfx: 'rfSpit', body: true, gob: 3, inflict: { id: 'poison', n: 3 },
        keys: [[-0.4, 'vrCock3', 0.14], [-0.24, 'vrSpit3', 0.1, 'in'], [0, 'vrRec1', 0.24, 'out']] },
      { at: 3.65, input: 'guard', wt: 5, str: 0.42, mag: 0.26, wind: -0.8, sfx: 'rfGurgle', body: true, gob: 4, big: true, inflict: { id: 'poison', n: 3 },
        keys: [[-0.8, 'vrHeave', 0.24], [-0.4, 'vrBig', 0.4], [-0.24, 'vrSpit4', 0.16, 'in'], [0, 'vrRec4', 0.24, 'out']] },
    ],
    tail: [[0.45, 'vrSettle', 0.45], [1.0, 'idle', 0.55]], end: 1.02,
  },
  // ---- Spit (more moves, Thing on the Roof): one fast gob, no poison (Venom Rain carries that). The gob leaves its
  // jaws RF_GOB (0.24 s) before it lands, like the rain's
  rfLob: {
    name: 'Spit', who: 'roof', ranged: true, delay: 0.8,
    lead: [[0.28, 'vrDraw', 0.28]],
    blows: [
      { at: 0.78, input: 'guard', wt: 3, str: 0.26, mag: 0.16, wind: -0.42, sfx: 'rfHack', body: true, gob: 1,
        keys: [[-0.4, 'vrCock1', 0.1], [-0.24, 'vrSpit1', 0.06, 'in'], [0, 'vrRec1', 0.24, 'out']] },
    ],
    tail: [[0.4, 'vrSettle', 0.4], [0.9, 'idle', 0.5, 'out']], end: 0.92,
  },
  // ---- Snatch. aimBack: it goes for the one furthest back. The one it holds is carried with its hands (roof.js
  // carryOf) from the grab until RF_DROP (0.3 s) before the drop lands
  rfSnatch: {
    name: 'Snatch', who: 'roof', reach: 40, aimBack: true, delay: 1.3, lagOff: RF_ARMS,
    lead: [[0.32, 'goA', 0.32], [0.5, 'goB', 0.18, 'out'], [0.86, 'snBack', 0.36]],
    blows: [
      { at: 1.12, input: 'guard', wt: 3, str: 0.25, wind: -0.3, sfx: 'rfSwish', body: true, grab: true,
        keys: [[0, 'snGrab', 0.26, 'in'], [0.14, 'snGrabF', 0.14, 'out']] },
      // (the block is on the grab, the user: "i think the block should be on the grab!": blocked in time, the hero
      // gets away and there is nothing to drop; taken, the drop lands by itself)
      { at: 2.3, input: 'auto', wt: 10, str: 0.8, wind: -0.3, sfx: 'rfThrow', body: true, drop: true,
        keys: [[-0.82, 'snHaul', 0.2], [-0.55, 'snShake', 0.14], [-0.42, 'snShake2', 0.12], [-0.3, 'snFling', 0.12, 'in'], [0, 'snWatch', 0.3, 'out']] },
    ],
    tail: [[0.45, 'snRet', 0.4], [0.95, 'goHome', 0.45], [1.3, 'idle', 0.35, 'out']], end: 1.32,
  },
  // ---- Long Sweep. spread 'row': the blows go along the party, nearest first. The claws pass on through without
  // stopping (the in-betweens sw12, sw23 keep the arm going at one speed between the blows)
  rfSweep: {
    name: 'Long Sweep', who: 'roof', ranged: true, spread: 'row', rfAt: 30, delay: 1.3, lagOff: RF_ARMS,
    lead: [[0.4, 'swGo', 0.4], [0.58, 'goB', 0.18, 'out'], [1.0, 'swBack', 0.42]],
    blows: [
      { at: 1.4, input: 'guard', wt: 5, str: 0.42, wind: -0.4, sfx: 'rfSwish', body: true, rake: 1,
        keys: [[0, 'sw1', 0.4, 'in'], [0.16, 'sw12', 0.16, 'lin']] },
      { at: 1.6, input: 'guard', wt: 5, str: 0.42, wind: -0.1, body: true, rake: 2,
        keys: [[0, 'sw2', 0.04, 'lin'], [0.16, 'sw23', 0.16, 'lin']] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.48, wind: -0.1, body: true, rake: 3,
        keys: [[0, 'sw3', 0.04, 'lin'], [0.26, 'sw3F', 0.26, 'out']] },
    ],
    tail: [[0.72, 'swRet', 0.46], [1.15, 'rkRet2', 0.43], [1.6, 'goHome', 0.45], [1.95, 'idle', 0.35, 'out']], end: 1.98,
  },
  // ---- Shriek. spread 'row': one pulse on each of them, nearest first
  rfShriek: {
    name: 'Shriek', who: 'roof', ranged: true, spread: 'row', delay: 1.2,
    lead: [[0.4, 'shDraw', 0.4], [0.95, 'shDraw2', 0.55, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 2, str: 0.1, mag: 0.16, wind: -0.35, sfx: 'rfShriek', body: true, scream: 1, inflict: { id: 'silence', n: 2 },
        keys: [[0, 'sh1', 0.35, 'in'], [0.14, 'sh1F', 0.14, 'out']] },
      { at: 1.62, input: 'guard', wt: 2, str: 0.1, mag: 0.16, body: true, scream: 2, inflict: { id: 'silence', n: 2 },
        keys: [[0, 'sh2', 0.16, 'in'], [0.18, 'shGulp', 0.17, 'out']] },
      { at: 2.0, input: 'guard', wt: 3, str: 0.12, mag: 0.2, body: true, scream: 3, inflict: { id: 'silence', n: 2 },
        keys: [[0, 'sh3', 0.2, 'in'], [0.1, 'sh3J', 0.1, 'out'], [0.34, 'sh3F', 0.24]] },
    ],
    tail: [[0.6, 'shShake', 0.3], [1.0, 'idle', 0.4, 'out']], end: 1.02,
  },
  // ---- Roof Fall. spread 'row': the fall on the nearest, then a rock on each of them in turn (the nearest last).
  // rfAt: it falls just in front of the one it falls on
  rfFall: {
    name: 'Roof Fall', who: 'roof', ranged: true, spread: 'row', rfAt: 18, delay: 1.5,
    lead: [[0.45, 'fFHaul', 0.45], [0.95, 'fFGo', 0.5, 'lin'], [1.15, 'fFStop', 0.2, 'out']],
    blows: [
      { at: 2.5, input: 'guard', wt: 12, str: 1.1, wind: -0.42, sfx: 'rfFallS', body: true, fall: true,
        keys: [[-0.75, 'fFEyes', 0.6], [-0.48, 'fFEyes2', 0.27], [-0.42, 'fFLet', 0.06, 'in'], [0, 'fFSlam', 0.42, 'in'], [0.2, 'fFSlamF', 0.2, 'out']] },
      { at: 3.0, input: 'guard', wt: 3, str: 0.26, wind: -0.45, sfx: 'rfRock', body: true, rock: 1,
        keys: [[-0.14, 'fFYank', 0.2], [0, 'fFHang', 0.14]] },
      { at: 3.35, input: 'guard', wt: 3, str: 0.26, wind: -0.45, sfx: 'rfRock', body: true, rock: 2,
        keys: [[0, 'fFClimb1', 0.19]] },
      { at: 3.7, input: 'guard', wt: 3, str: 0.26, wind: -0.45, sfx: 'rfRock', body: true, rock: 3,
        keys: [[0, 'fFClimb2', 0.19]] },
    ],
    tail: [[0.45, 'fFGrip', 0.45, 'out'], [0.95, 'goHome', 0.5], [1.3, 'idle', 0.35, 'out']], end: 1.32,
  },
  // ---- Thrash (on the floor). stance: it stays on the floor between turns
  rfThrash: {
    name: 'Thrash', who: 'roof', reach: 40, delay: 1, stance: 'flIdle', lagOff: RF_ARMS.concat(['ha', 'jaw']),
    lead: [[0.02, 'flIdle', 0.02], [0.28, 'thRun1', 0.26], [0.5, 'thRun2', 0.22, 'lin'], [0.74, 'thRear', 0.24, 'out']],
    blows: [
      // (v0.56.4: wind -0.22, was -0.14: its sound peaked after the hit, telling you to block late)
      { at: 1.0, input: 'guard', wt: 4, str: 0.34, wind: -0.22, sfx: 'rfSwish', body: true,
        keys: [[-0.14, 'th1A', 0.12], [0, 'th1', 0.08, 'in'], [0.12, 'th1F', 0.12, 'out']] },
      // (v0.56.4: wind -0.22, was -0.06: its sound peaked after the hit, telling you to block late)
      { at: 1.22, input: 'guard', wt: 4, str: 0.34, wind: -0.22, sfx: 'rfSwish', body: true,
        keys: [[0, 'th2', 0.06, 'in'], [0.12, 'th2F', 0.12, 'out']] },
      { at: 2.1, input: 'guard', wt: 6, str: 0.5, wind: -0.5, sfx: 'rfHiss', body: true, bite: true,
        keys: [[-0.5, 'th3A', 0.22], [-0.14, 'th3B', 0.36], [0, 'th3', 0.1, 'in'], [0.16, 'th3F', 0.16, 'out']] },
      { at: 3.05, input: 'guard', wt: 9, str: 0.9, wind: -0.6, sfx: 'rfGroan', body: true, smash: true,
        keys: [[-0.55, 'th4A', 0.22], [-0.16, 'th4B', 0.39], [0, 'th4', 0.16, 'in'], [0.24, 'th4F', 0.24, 'out']] },
    ],
    tail: [[0.5, 'thBackA', 0.26], [0.88, 'thBackB', 0.38, 'lin'], [1.12, 'flIdle', 0.24, 'out']], end: 1.14,
  },
  // ---- Frenzy (on the floor): all six limbs
  rfFrenzy: {
    name: 'Frenzy', who: 'roof', reach: 34, delay: 1.1, stance: 'flIdle', lagOff: RF_ARMS.concat(['nfx', 'nfy', 'ffx', 'ffy', 'ha', 'jaw']),
    lead: [[0.02, 'flIdle', 0.02], [0.3, 'frRun', 0.28], [0.52, 'frRun2', 0.22, 'lin'], [0.8, 'frRear', 0.28, 'out']],
    blows: [
      { at: 1.02, input: 'guard', wt: 3, str: 0.24, wind: -0.2, sfx: 'rfSwish', body: true, limb: 'arm',
        keys: [[0, 'fr1', 0.22, 'in'], [0.1, 'fr1F', 0.1, 'out']] },
      // (v0.56.4: wind -0.22, was -0.06: its sound peaked after the hit, telling you to block late)
      { at: 1.24, input: 'guard', wt: 3, str: 0.24, wind: -0.22, sfx: 'rfSwish', body: true, limb: 'arm',
        keys: [[0, 'fr2', 0.06, 'in'], [0.1, 'fr2F', 0.1, 'out']] },
      { at: 1.56, input: 'guard', wt: 3, str: 0.26, wind: -0.12, sfx: 'rfStab', body: true, limb: 'leg',
        keys: [[-0.1, 'fr3A', 0.06], [0, 'fr3', 0.08, 'in'], [0.1, 'fr3F', 0.1, 'out']] },
      { at: 1.76, input: 'guard', wt: 3, str: 0.26, wind: -0.06, sfx: 'rfStab', body: true, limb: 'leg',
        keys: [[0, 'fr4', 0.04, 'in'], [0.1, 'fr4F', 0.1, 'out']] },
      { at: 2.26, input: 'guard', wt: 5, str: 0.4, wind: -0.3, sfx: 'rfHiss', body: true, bite: true, inflict: { id: 'poison', n: 2 },
        keys: [[-0.24, 'fr5A', 0.1], [0, 'fr5', 0.12, 'in'], [0.14, 'fr5F', 0.14, 'out']] },
      { at: 3.2, input: 'guard', wt: 9, str: 0.8, wind: -0.66, sfx: 'rfGroan', body: true, smash: true,
        keys: [[-0.6, 'fr6A', 0.16], [-0.16, 'fr6B', 0.4], [0, 'fr6', 0.16, 'in'], [0.26, 'fr6F', 0.26, 'out']] },
    ],
    tail: [[0.55, 'frOff', 0.3], [0.95, 'frBack', 0.4], [1.2, 'flIdle', 0.25, 'out']], end: 1.22,
  },
  // ---- Climb Back (from the floor). fromStance: it leaves the floor
  rfVault: {
    name: 'Climb Back', who: 'roof', reach: 30, delay: 1, fromStance: true,
    lead: [[0.02, 'flIdle', 0.02], [0.34, 'vtRun', 0.32], [0.56, 'vtCrouch', 0.22, 'out']],
    blows: [
      { at: 1.08, input: 'guard', wt: 8, str: 0.75, wind: -0.34, sfx: 'rfHiss', body: true, kick: true,
        keys: [[-0.34, 'vtCoil', 0.18], [-0.08, 'vtLaunch', 0.26, 'in'], [0, 'vtKick', 0.08, 'in'], [0.16, 'vtFly', 0.16, 'out']] },
    ],
    tail: [[0.36, 'vtGrab', 0.2, 'out'], [0.7, 'vtHaul1', 0.34], [1.02, 'vtHaul2', 0.32], [1.34, 'vtSwing', 0.32, 'in'], [1.68, 'vtSwing2', 0.34], [2.0, 'vtSwing3', 0.32],
      [2.4, 'goHome', 0.4], [2.72, 'idle', 0.32, 'out']], end: 2.74,
  },
});

// Its turns. On the floor: Frenzy or Thrash (not the same twice running), then it climbs back (grounded counts its
// turns there down: engine.js). On the roof: it opens with a quick Spit, then Venom Rain (more moves, 2026-12-06); the
// rake or the sweep (the sweep when there is a row to sweep) on its fifth turn; Roof Fall on its third turn and every fifth after; Snatch on the turn after that (it takes the
// one at the back, the bow that hurts it); the Shriek from its fifth turn while someone who casts is on the stage and
// none of the party is silenced, not more than once in four turns; Venom Rain while none of the party is poisoned
// (never twice running); otherwise the rake, the sweep, or the rain now and then.
function rfAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (u.grounded > 0) {
    if (u.grounded <= 1) return done('rfVault');
    return done(m.fl = m.fl === 'rfFrenzy' ? 'rfThrash' : m.fl === 'rfThrash' ? 'rfFrenzy' : aiMix(F, u, ['rfFrenzy', 'rfThrash']));
  }
  const n = m.n = (m.n || 0) + 1, hs = F.living('hero'), row = hs.length > 1;
  if (n === 1) return done('rfLob');          // (more moves, Thing on the Roof: it opens with a quick spit, then the rain)
  if (n === 2) return done('rfRain');
  if (n === 3 || (n > 3 && (n - 3) % 5 === 0 && m.prev !== 'rfFall')) return done('rfFall');
  if (n === 4 || (n > 4 && (n - 4) % 5 === 0)) return done('rfSnatch');
  if (n === 5) return done(row ? 'rfSweep' : 'rfRake');
  const cast = hs.some(h => h.kind === 'mage' || h.kind === 'healer'), mute = hs.some(h => fxHas(h, 'silence'));
  if (n >= 6 && cast && !mute && (m.shriek == null || n - m.shriek >= 4)) { m.shriek = n; return done('rfShriek'); }
  if (!hs.some(h => fxHas(h, 'poison')) && m.prev !== 'rfRain') return done('rfRain');
  const pool = (row ? ['rfRake', 'rfSweep', 'rfSweep', 'rfRain', 'rfLob'] : ['rfRake', 'rfRake', 'rfSweep', 'rfRain', 'rfLob']).filter(id => id !== m.prev);          // (more moves: Spit)
  return done(aiMix(F, u, pool));
}

// aloft: the share of a sword's (any blow not an arrow) physical damage and stagger that reaches it on the roof.
// grounded: its own turns on the floor after it is brought down (the last one climbs back).
// (v0.64.2, area 1 balance at act 3's level 7: hp 3000 to 3800, str 34 to 60, mag 26 to 46, spd 26 to 32; a 40% timing
// party won 20 of 20 with two thirds of its health left; now 12 of 20, like the other elites)
KITS.roof = { name: 'Thing on the Roof', art: 'roof', hp: 3800, stats: { str: 60, mag: 46, def: 14, res: 16, spd: 32 }, stagger: 100,
  weak: ['storm'], resist: ['earth'], aloft: 0.35, aloftStag: true, grounded: 2,
  moves: ['rfRake', 'rfRain', 'rfSnatch', 'rfSweep', 'rfShriek', 'rfFall', 'rfThrash', 'rfFrenzy', 'rfVault', 'rfLob'], ai: rfAi };

FIGHTS.roof = { name: 'The Thing on the Roof', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'roof', x: 452, y: FIGHT_Y }] };
// on the floor from the start (grounded: engine.js makeFight), to see its floor moves
FIGHTS.roofDown = { name: 'The Thing on the Roof', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'roof', x: 452, y: FIGHT_Y, grounded: 2 }] };
FIGHTS.roofLast = { name: 'The Thing on the Roof', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'roof', x: 452, y: FIGHT_Y, grounded: 1 }] };          // (its last turn down: for filming Climb Back)
// act 3's party: the hero with the archer and the healer on the stage, the mage and the duelist on the bench
FIGHTS.roofAct = withParty(FIGHTS.roof, [{ kind: 'archer' }, { kind: 'healer' }], [{ kind: 'mage' }, { kind: 'duelist' }]);
