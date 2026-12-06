'use strict';
// Fogfang (area 1 act 2): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/16-monsters.md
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
    lead: [[0.3, 'howlSit', 0.3], [0.62, 'howlUp', 0.32, 'out'], [1.5, 'howlHold', 0.88], [1.78, 'howlDown', 0.28]],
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
        keys: [[-0.9, 'fFar', 0.02], [-0.5, 'fCoil', 0.4], [-0.34, 'fCoil', 0.16], [-0.1, 'fLeap', 0.24, 'out'], [0, 'fLast', 0.1, 'in'], [0.2, 'fLand', 0.2, 'out']] },
    ],
    tail: [[0.6, 'fSinkEnd', 0.4], [0.75, 'fHome', 0.1], [1.35, 'fRise', 0.6]], end: 1.4,
  },
});

Object.assign(KITS, {
  fogfang: { name: 'Fogfang', art: 'fogfang', hp: 460, stats: { str: 26, def: 8, res: 12, spd: 30, eva: 40 }, stagger: 14, weak: ['fire'], resist: ['frost'],
    moves: ['ffSnap', 'ffLunge', 'ffHowl', 'ffFade'],
    // a wolf howls only with a packmate standing to hear it, and not right after another howl
    ai: (F, u) => {
      const mates = F.living('enemy').filter(o => o !== u);
      const quiet = F.ffHowlAt === undefined || F.now - F.ffHowlAt > 3 * 100 / u.spd;
      if (mates.length && quiet && !u.mem.howled && F.rng() < 0.45) { u.mem.howled = true; F.ffHowlAt = F.now; return 'ffHowl'; }
      return aiMix(F, u, ['ffSnap', 'ffFade', 'ffLunge', 'ffSnap']);
    } },
});

FIGHTS.fogfang = { name: 'A Fogfang', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'fogfang', x: 452, y: FIGHT_Y }] };
// the pack as it comes: three, where placeEnemies (run.js) stands three
FIGHTS.fogfangPack = { name: 'Fogfang pack', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'fogfang', name: 'Fogfang A', x: 430, y: FIGHT_Y + 12 }, { kind: 'fogfang', name: 'Fogfang B', x: 490, y: FIGHT_Y - 22 }, { kind: 'fogfang', name: 'Fogfang C', x: 556, y: FIGHT_Y + 2 }] };
