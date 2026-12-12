'use strict';
// Fogfang (area 1 act 2): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
// Grey wolves that come in threes and fade into the mist. Evasion 40, so clean strings can miss until the duelist's
// Marks pin them (engine.js fightEva). One howls and the others go first (rally, engine.js, plan 16 Fogfang).
// Drawn in js/foes/fogfang.js. Its numbers are one pack member's: three come at once.

Object.assign(MOVES, {
  // Snap: it lopes in and pulls up low; a quick nip at his legs, another at his middle, a gather onto its haunches,
  // and a lunging bite that it tears back with its whole weight. Two fast, a pause, one heavier.
  ffSnap: {
    name: 'Snap', who: 'fogfang', reach: 30, delay: 0.9,
    lead: [[0.25, 'lope1', 0.25, 'in'], [0.55, 'lope2', 0.3, 'lin'], [0.72, 'crouchIn', 0.17, 'out']],
    blows: [
      { at: 0.95, input: 'guard', wt: 2, str: 0.32, wind: -0.2, sfx: 'ffGrowl',
        keys: [[-0.12, 'snapCock', 0.1], [0, 'snap1', 0.06, 'in'], [0.12, 'snap1F', 0.12, 'out']] },
      { at: 1.3, input: 'guard', wt: 2, str: 0.32,
        keys: [[-0.1, 'snapCock2', 0.06], [0, 'snap2', 0.06, 'in'], [0.12, 'snap2F', 0.12, 'out']] },
      { at: 1.95, input: 'guard', wt: 5, str: 0.62, body: true,
        keys: [[-0.3, 'tearGather', 0.18], [-0.08, 'tearIn', 0.16, 'in'], [0, 'tear', 0.06, 'in'], [0.24, 'tearF', 0.22, 'out']] },
    ],
    tail: [[0.5, 'backOff', 0.24], [0.74, 'turn', 0.22, 'in'], [1.08, 'lopeHome', 0.34, 'lin'], [1.24, 'home', 0.16, 'out']], end: 1.28,
  },
  // Lunge: it creeps in belly-low, coils from well off, and leaps at him: one heavy bite with the whole body in
  // the air behind it, which knocks him down (Slow). A long build, then one blow.
  ffLunge: {
    name: 'Lunge', who: 'fogfang', reach: 30, delay: 1.2,
    lead: [[0.4, 'stalk0', 0.4], [1.05, 'stalk1', 0.65, 'lin'], [1.38, 'coil', 0.33, 'out']],
    blows: [
      { at: 1.85, input: 'guard', wt: 8, str: 0.95, body: true, slow: 1,
        keys: [[-0.32, 'leap0', 0.15, 'out'], [-0.06, 'leapAir', 0.26, 'lin'], [0, 'leapBite', 0.06, 'in'], [0.22, 'leapLand', 0.2, 'out']] },
    ],
    tail: [[0.5, 'worry', 0.14], [0.66, 'leapLand', 0.14], [0.94, 'turn', 0.24, 'in'], [1.3, 'lopeHome', 0.36, 'lin'], [1.46, 'home', 0.16, 'out']], end: 1.5,
  },
  // Howl (the pack's trick): it sits back and howls, and every other wolf of the pack moves sooner (rally); then it
  // darts in for one nip. The rally is the howl's, so a guard doesn't stop it.
  ffHowl: {
    name: 'Howl', who: 'fogfang', reach: 30, delay: 0.8,
    lead: [[0.3, 'howlSit', 0.3], [0.62, 'howlUp', 0.32, 'out'], [0.9, 'howlSwell', 0.28], [1.2, 'howlRoll', 0.3], [1.5, 'howlHold', 0.3], [1.78, 'howlDown', 0.28]],
    blows: [
      { at: 2.36, input: 'guard', wt: 2, str: 0.3, rally: 0.6,
        keys: [[-0.4, 'dart0', 0.18, 'in'], [-0.06, 'dartRun', 0.34, 'lin'], [0, 'nip', 0.06, 'in'], [0.14, 'nipF', 0.14, 'out']] },
    ],
    tail: [[0.4, 'backOff', 0.22], [0.64, 'turn', 0.22, 'in'], [0.98, 'lopeHome', 0.34, 'lin'], [1.14, 'home', 0.16, 'out']], end: 1.18,
  },
  // Fog Fangs (its set piece): it sinks into its own fog, which runs out over the floor to him. From the fog behind
  // him it bites, and is gone; in front, and gone; at once behind again; a long wait; then up out of the fog further
  // off, and a leaping bite. Four blows from three places: a pause, two fast, a long wait, one heavy.
  ffFade: {
    name: 'Fog Fangs', who: 'fogfang', reach: 30, delay: 1.3,
    lead: [[0.3, 'fSink', 0.3], [0.85, 'fGone', 0.55], [1.06, 'fBehind', 0.04]],
    blows: [
      { at: 1.6, input: 'guard', wt: 3, str: 0.34,
        keys: [[-0.3, 'fBite0B', 0.2], [0, 'fBiteB', 0.07, 'in'], [0.14, 'fBiteBF', 0.14, 'out'], [0.3, 'fGoneB', 0.14]] },
      { at: 2.25, input: 'guard', wt: 3, str: 0.34,
        keys: [[-0.46, 'fFront', 0.02], [-0.24, 'fBite0', 0.18], [0, 'fBite', 0.07, 'in'], [0.1, 'fBiteF', 0.08, 'out'], [0.16, 'fGoneF', 0.06]] },
      { at: 2.62, input: 'guard', wt: 3, str: 0.34,
        keys: [[-0.19, 'fBehind', 0.02], [-0.06, 'fBite0B', 0.1], [0, 'fBiteB', 0.06, 'in'], [0.14, 'fBiteBF', 0.14, 'out'], [0.32, 'fGoneB', 0.18]] },
      { at: 3.9, input: 'guard', wt: 7, str: 0.8, body: true,
        keys: [[-0.9, 'fFar', 0.02], [-0.54, 'fCoil', 0.36], [-0.34, 'fCoil2', 0.2], [-0.1, 'fLeap', 0.24, 'out'], [0, 'fLast', 0.1, 'in'], [0.2, 'fLand', 0.2, 'out']] },
    ],
    tail: [[0.6, 'fSinkEnd', 0.4], [0.75, 'fHome', 0.1], [1.35, 'fRise', 0.6]], end: 1.4,
  },
  // Pack Relay (plan 19, its basic attack): the pack passes him between them, each bite from another side. The one
  // whose turn it is runs in and bites from the front; a packmate has already run round the far side of him and bites
  // from behind; the third comes in low down the field and bites from there; and the first, gone up the field and
  // coiled, leaps on him from above. The rhythm: a hold, three bites a beat apart, a held breath, the leap.
  // Two wolves: the first takes the low bite too, and the other leaps from behind. Its packmates follow the move's
  // mates keys on its clock (ART.fogfang.state); the first plays alt2 instead of its own blow keys (ART.fogfang.keysOf).
  ffRelay: {
    name: 'Pack Relay', who: 'fogfang', reach: 30, delay: 1.0,
    lead: [[0.2, 'prGrowl', 0.2], [0.52, 'prLope1', 0.32, 'in'], [0.86, 'prLope2', 0.34, 'lin'], [1.04, 'prSet', 0.18, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 2, str: 0.28, wind: -0.2, body: true, relay: 'A',
        keys: [[-0.1, 'prCock', 0.16], [0, 'prBite', 0.1, 'in'], [0.16, 'prBiteF', 0.16, 'out']] },
      { at: 1.72, input: 'guard', wt: 2, str: 0.28, wind: -0.2, relay: 'B',
        keys: [[0, 'prOutUp', 0.26, 'out']] },
      { at: 2.1, input: 'guard', wt: 2, str: 0.28, wind: -0.2, relay: 'C',
        keys: [[0, 'prCoilUp', 0.2]] },
      { at: 2.7, input: 'guard', wt: 6, str: 0.5, wind: -0.36, body: true, relay: 'A', big: true,
        keys: [[-0.3, 'prLeap0', 0.12, 'out'], [-0.08, 'prLeapAir', 0.22, 'lin'], [0, 'prLeapBite', 0.08, 'in'], [0.22, 'prLand', 0.22, 'out']] },
    ],
    tail: [[0.44, 'backOff', 0.22], [0.68, 'turn', 0.22, 'in'], [1.02, 'lopeHome', 0.34, 'lin'], [1.18, 'home', 0.16, 'out']], end: 1.22,
    // two wolves: who bites each blow, and the first one's keys for each blow
    biters2: ['A', 'B', 'A', 'B'],
    alt2: [
      [[-0.1, 'prCock', 0.16], [0, 'prBite', 0.1, 'in'], [0.16, 'prBiteF', 0.16, 'out']],
      [[0, 'prSlide', 0.26, 'out']],
      [[-0.1, 'prCockL', 0.12], [0, 'prBiteL', 0.1, 'in'], [0.16, 'prBiteLF', 0.16, 'out']],
      [[0, 'prWatch', 0.3]],
    ],
    // the packmates' keys, on the fight clock from the move's start: B round the far side of him and in from behind (B3,
    // three wolves; B2, two, ending in the leap); C in low down the field
    mates: {
      B3: [[0.3, 'mWake', 0.24], [0.76, 'mbUp', 0.46, 'in'], [1.12, 'mbPast', 0.36, 'lin'], [1.32, 'mbTurn', 0.2, 'out'], [1.46, 'mbSet', 0.14],
        [1.62, 'mbCock', 0.12], [1.72, 'mbBite', 0.1, 'in'], [1.9, 'mbBiteF', 0.18, 'out'], [2.22, 'mbOff', 0.32], [2.9, 'mbWatch', 0.4],
        [3.24, 'mbRun3', 0.34, 'in'], [3.64, 'mbRun4', 0.4, 'lin'], [3.88, 'mHome', 0.24, 'out']],
      B2: [[0.3, 'mWake', 0.24], [0.76, 'mbUp', 0.46, 'in'], [1.12, 'mbPast', 0.36, 'lin'], [1.32, 'mbTurn', 0.2, 'out'], [1.46, 'mbSet', 0.14],
        [1.62, 'mbCock', 0.12], [1.72, 'mbBite', 0.1, 'in'], [1.9, 'mbBiteF', 0.18, 'out'], [2.16, 'mbOff2', 0.26], [2.32, 'mbCoil', 0.16],
        [2.48, 'mbLeap0', 0.08, 'out'], [2.62, 'mbLeapAir', 0.14, 'lin'], [2.7, 'mbLeapBite', 0.08, 'in'], [2.92, 'mbLand', 0.22, 'out'],
        [3.14, 'mbBack', 0.22], [3.5, 'mbRun3', 0.36, 'in'], [3.74, 'mbRun4', 0.24, 'lin'], [3.88, 'mHome', 0.14, 'out']],
      C3: [[0.42, 'mWake', 0.26], [0.96, 'mcIn1', 0.46, 'in'], [1.44, 'mcIn2', 0.48, 'lin'], [1.72, 'mcSet', 0.28, 'out'],
        [2.0, 'mcCock', 0.12], [2.1, 'mcBite', 0.1, 'in'], [2.28, 'mcBiteF', 0.18, 'out'], [2.56, 'mcOff', 0.28], [2.84, 'mcTurn', 0.26, 'in'],
        [3.3, 'mcRun', 0.46, 'in'], [3.68, 'mcRun2', 0.38, 'lin'], [3.88, 'mHome', 0.2, 'out']],
    },
    // (smoothing) where the packmates run, on the same clock: [from, to, points, share of the time speeding up, share
    // slowing down, face]. A curve through the points (x in lengths of his strike point from him, + toward the pack, -
    // behind him; y px, - up the field; 'H' its own place), walked at an even speed, so a run round him bends and never
    // turns a corner; face: it looks the way it runs (otherwise its keys turn it, backing off still facing him)
    runs: {
      B3: [[0.36, 1.48, ['H', [1.8, -24], [0.5, -33], [-0.7, -28], [-1.35, -13], [-1, 0]], 0.28, 0.3, 1],
        [1.9, 2.24, [[-1, 0], [-1.5, -8]], 0.25, 0.55], [2.24, 2.9, [[-1.5, -8], [-1.6, -12]], 0.45, 0.5],
        [2.9, 3.9, [[-1.6, -12], [-1.1, -31], [0.6, -40], [2.2, -32], 'H'], 0.32, 0.24, 1]],
      B2: [[0.36, 1.48, ['H', [1.8, -24], [0.5, -33], [-0.7, -28], [-1.35, -13], [-1, 0]], 0.28, 0.3, 1],
        [1.9, 2.18, [[-1, 0], [-1.75, -2]], 0.25, 0.55], [2.42, 2.7, [[-1.75, -2], [-1, 0]], 0.2, 0, 1],
        [2.7, 2.92, [[-1, 0], [-0.92, 0]], 0, 0.85], [2.92, 3.16, [[-0.92, 0], [-1.3, -8]], 0.3, 0.5],
        [3.16, 3.9, [[-1.3, -8], [-0.8, -30], [0.8, -39], [2.2, -31], 'H'], 0.32, 0.24, 1]],
      C3: [[0.5, 1.74, ['H', [2.7, 22], [1.7, 17], [1.05, 12]], 0.25, 0.45, 1],
        [2.28, 2.56, [[1.05, 12], [1.6, 15]], 0.25, 0.55], [2.56, 2.84, [[1.6, 15], [1.75, 16]], 0.5, 0.5],
        [2.84, 3.9, [[1.75, 16], [2.6, 23], 'H'], 0.35, 0.24, 1]],
    },
  },
  // Pack Relay alone (no packmate standing): the same opening bite from the front, and then it runs round him itself,
  // up the field and round behind, wheels, and bites from behind. Two blows, the second after a long run.
  ffRelay1: {
    name: 'Pack Relay', who: 'fogfang', reach: 30, delay: 0.9,
    lead: [[0.2, 'prGrowl', 0.2], [0.52, 'prLope1', 0.32, 'in'], [0.86, 'prLope2', 0.34, 'lin'], [1.04, 'prSet', 0.18, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 3, str: 0.42, wind: -0.2, body: true, relay: 'A',
        keys: [[-0.1, 'prCock', 0.16], [0, 'prBite', 0.1, 'in'], [0.16, 'prBiteF', 0.16, 'out']] },
      { at: 2.2, input: 'guard', wt: 4, str: 0.5, wind: -0.24, body: true, relay: 'A', behind: true,
        keys: [[-0.6, 'prRound1', 0.14, 'in'], [-0.44, 'prRound2', 0.16, 'lin'], [-0.3, 'prSetB', 0.14, 'out'], [-0.1, 'prCockB', 0.1],
          [0, 'prBiteB', 0.1, 'in'], [0.16, 'prBiteBF', 0.16, 'out']] },
    ],
    tail: [[0.4, 'prBackB', 0.24], [0.72, 'prHomeA', 0.32, 'in'], [1.0, 'lopeHome', 0.28, 'lin'], [1.26, 'home', 0.26, 'out']], end: 1.3,
    // (smoothing) its own runs, the packmates' way (ffRelay runs): round him before the second bite (the clock from
    // that blow's landing) and home after it (from the tail's start)
    runs: { round: [[-0.76, -0.3, [[1, 0], [0.8, -21], [-0.2, -31], [-1.2, -17], [-1, 0]], 0.3, 0.32, 1]],
      home: [[0.16, 0.42, [[-1, 0], [-1.45, -4]], 0.25, 0.55], [0.44, 1.12, [[-1.45, -4], [-0.9, -24], [0.5, -31], [2, -17], 'H'], 0.3, 0.24, 1]] },
  },
});

// the packmates who can run in Pack Relay: other Fogfangs standing and free to move, the one furthest up the field first
function ffMatesOf(F, u) { return F.living('enemy').filter(o => o !== u && o.kind === 'fogfang' && !fxHelpless(o)).sort((p, q) => p.y - q.y || p.x - q.x); }

Object.assign(KITS, {
  fogfang: { name: 'Fogfang', art: 'fogfang', hp: 460, stats: { str: 26, def: 8, res: 12, spd: 30, eva: 40 }, stagger: 14, weak: ['fire'], resist: ['frost'],
    moves: ['ffRelay', 'ffRelay1', 'ffSnap', 'ffLunge', 'ffHowl', 'ffFade'],
    // a wolf howls only with a packmate standing to hear it, and not right after another howl
    ai: (F, u) => {
      const mates = F.living('enemy').filter(o => o !== u);
      const quiet = F.ffHowlAt === undefined || F.now - F.ffHowlAt > 3 * 100 / u.spd;
      if (mates.length && quiet && !u.mem.howled && F.rng() < 0.45) { u.mem.howled = true; F.ffHowlAt = F.now; return 'ffHowl'; }
      // (plan 19) Pack Relay is its basic attack: with a packmate up to run round him, the pack's; alone, its own
      const id = aiMix(F, u, ['ffRelay', 'ffSnap', 'ffRelay', 'ffFade', 'ffLunge', 'ffRelay']);
      return id === 'ffRelay' && !ffMatesOf(F, u).length ? 'ffRelay1' : id;
    } },
});

FIGHTS.fogfang = { name: 'A Fogfang', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'fogfang', x: 452, y: FIGHT_Y }] };
// the pack as it comes: three, where placeEnemies (run.js) stands three
FIGHTS.fogfangPack = { name: 'Fogfang pack', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'fogfang', name: 'Fogfang A', x: 430, y: FIGHT_Y + 12 }, { kind: 'fogfang', name: 'Fogfang B', x: 490, y: FIGHT_Y - 22 }, { kind: 'fogfang', name: 'Fogfang C', x: 556, y: FIGHT_Y + 2 }] };
// (Pack Relay) two of them, for its two-wolf way
FIGHTS.fogfangPair = { name: 'Two Fogfangs', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'fogfang', name: 'Fogfang A', x: 440, y: FIGHT_Y + 12 }, { kind: 'fogfang', name: 'Fogfang B', x: 510, y: FIGHT_Y - 16 }] };
