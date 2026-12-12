'use strict';
// THE BELL WARDENS (area 1 act 3's second elite, at the Lantern Abbey): their moves, kits and test fights (data only:
// tools/check.js loads this file). docs/plan/12-story.md section 8: "two people from the villain's house, each with a
// great bell. The healer knows them. They helped raise her. Her songs undo their bells." Drawn in js/foes/warden.js.
//
// Two keepers of the Abbey in its grey robes, fought together (names are stand-ins; the user names people):
//  - the TALL WARDEN (bwtall): a big grey-bearded man, slow and calm, with the Abbey's great bronze bell on a heavy
//    chain held in both hands. Everything he does is the bell's swing: he pumps it like a pendulum and lets its weight
//    do the work.
//  - the QUICK WARDEN (bwquick): a smaller woman, hood up, light on her feet, a bronze hand bell in each hand with white
//    ribbons on the handles. She strikes with them, and rings them.
// Their trick: their bells ring harms onto the party (the v0.31.0 statuses: sleep, silence, weak, confused, vuln), and
// the healer's songs undo them. Two engine flags (js/engine.js, "plan 16, Bell Wardens"):
//  - songUndo: when the healer finishes any song (her Lantern Song too), every harm a warden laid on the party is gone.
//  - spare: 'healer': they never ring a harm onto the girl they raised (their blows still hurt her).
// So with her the harms come and go; without her they pile up (only a Clearwater clears them).
//
// Their moves (each its own rhythm; every blow guarded, aimed about 20 px up the target):
//   bwToll   Great Toll   tall. He walks in, pumps the bell back and forward, heaves it up over his head, and brings
//                         it down on one of them with his whole weight. 1 huge hit; taken in full it Slows.
//   bwSwing  Swing Back   tall. An underhand swing up into him; the bell flies on up, falls back behind, and he
//                         lunges into the bigger swing on its way back. 2 hits, the second heavier, a long gap.
//   bwHum    Low Hum      tall, from where he stands. He swings the bell in long slow arcs; each arc rings, and the
//                         low tone rolls over the party in three waves. The last puts them to sleep.
//   bwPatter Bell Patter  quick. She darts in and strikes with both bells: two fast, a turn, two more, and both
//                         bells clapped together on him. 5 hits; the last leaves him Confused.
//   bwHush   Hush         quick, from where she stands. Bells pressed to her chest, she draws them apart in three
//                         soft notes, and a closing ring of sound takes one of them: Silence.
//   bwSour   Sour Peal    quick. She spins with both bells flung out; each turn rings a warped wave. 3 hits, Weak.
//   bwPeal   Full Peal    the pair (the tall one's move; the quick one must be standing and able). He pumps the great
//                         bell higher and higher; she runs to him and leaps, and strikes it twice with both her bells at
//                         the top of its swing; he brings it down on the floor and the peal rolls over everyone.
//                         3 hits (two rings and the peal); the peal leaves them Vulnerable.
//   (more moves, 2026-12-06: a quick move for him, a slow heavy one for her)
//   bwStrike Sharp Ring   tall, from where he stands. He hefts the bell back and snaps it forward hard and short; one
//                         sharp clang flies straight at one of them. 1 quick hit (lands 0.78 s).
//   bwLeap   Falling Bells quick. She runs in, crouches and rings both bells up in front of her, sinks deep, springs
//                         high and comes down with both bells and all her weight. 1 heavy hit (lands 2.4 s).

const BW_HARM = { slow: 1 };          // (Great Toll's Slow, a blow field)

Object.assign(MOVES, {
  // ---- Great Toll. reach: his feet this far in front of the target (the bell's chain is long)
  bwToll: {
    name: 'Great Toll', who: 'bwtall', reach: 34, delay: 1.4,
    lead: [[0.42, 'tWalk1', 0.42], [0.86, 'tWalk2', 0.44, 'lin'], [1.26, 'tSet', 0.4, 'out']],
    blows: [
      { at: 3.0, input: 'guard', wt: 12, str: 1.25, wind: -0.5, sfx: 'bwHeave', body: true, slow: BW_HARM.slow, toll: true,
        keys: [[-1.38, 'tPumpB', 0.36], [-0.92, 'tPumpF', 0.46], [-0.5, 'tLift', 0.42], [-0.18, 'tTop', 0.32], [0, 'tToll', 0.18, 'in'], [0.3, 'tTollF', 0.3, 'out']] },
    ],
    tail: [[0.55, 'tHaul', 0.25], [1.15, 'tBackA', 0.6], [1.7, 'idle', 0.55, 'out']], end: 1.72,
  },
  // ---- Swing Back
  bwSwing: {
    name: 'Swing Back', who: 'bwtall', reach: 30, delay: 1.2,
    lead: [[0.4, 'tWalk1', 0.4], [0.8, 'tWalk2', 0.4, 'lin'], [1.12, 'sSet', 0.32, 'out']],
    blows: [
      { at: 1.62, input: 'guard', wt: 6, str: 0.55, wind: -0.36, sfx: 'bwSwish', body: true,
        keys: [[-0.3, 'sBack1', 0.18], [0, 's1', 0.3, 'in'], [0.16, 's1F', 0.16, 'out']] },
      { at: 2.92, input: 'guard', wt: 9, str: 0.8, wind: -0.5, sfx: 'bwHeave', body: true, big: true,
        keys: [[-0.98, 'sFall', 0.16], [-0.4, 'sBack2', 0.52, 'out'], [0, 's2', 0.4, 'in'], [0.26, 's2F', 0.26, 'out']] },
    ],
    tail: [[0.6, 'sSettle', 0.34], [1.2, 'tBackA', 0.6], [1.66, 'idle', 0.46, 'out']], end: 1.68,
  },
  // ---- Low Hum (spread: each wave rolls over one of them, picked at random). The bell swings in place.
  bwHum: {
    name: 'Low Hum', who: 'bwtall', ranged: true, spread: true, delay: 1.1,
    lead: [[0.42, 'hPlant', 0.42], [0.92, 'hBack0', 0.5, 'out']],
    blows: [
      { at: 1.72, input: 'guard', wt: 2, str: 0.14, mag: 0.32, wind: -0.6, sfx: 'bwHum', body: true, wave: 1,
        keys: [[0, 'hFwd1', 0.8]] },
      { at: 2.52, input: 'guard', wt: 2, str: 0.14, mag: 0.32, wind: -0.6, sfx: 'bwHum', body: true, wave: 2,
        keys: [[0, 'hBack1', 0.64]] },
      { at: 3.46, input: 'guard', wt: 3, str: 0.2, mag: 0.42, wind: -0.7, sfx: 'bwHumBig', body: true, wave: 3, inflict: { id: 'sleep', n: 2 },
        keys: [[0, 'hFwd2', 0.78]] },
    ],
    tail: [[0.7, 'hBack2', 0.7], [1.4, 'hSettle', 0.7], [1.9, 'idle', 0.5, 'out']], end: 1.92,
  },

  // ---- Sharp Ring (more moves, Bell Wardens): the clang leaves the bell 0.3 s before it lands
  bwStrike: {
    name: 'Sharp Ring', who: 'bwtall', ranged: true, delay: 0.9,
    lead: [[0.16, 'kGrip', 0.16]],
    blows: [
      { at: 0.78, input: 'guard', wt: 4, str: 0.2, mag: 0.36, wind: -0.5, sfx: 'bwSwish', body: true, sharp: true,
        keys: [[-0.5, 'kBack', 0.12], [-0.3, 'kSnap', 0.12, 'in'], [0, 'kSnapF', 0.3, 'out']] },
    ],
    tail: [[0.4, 'hSettle', 0.4], [0.9, 'idle', 0.5, 'out']], end: 0.92,
  },
  // ---- Falling Bells (more moves, Bell Wardens)
  bwLeap: {
    name: 'Falling Bells', who: 'bwquick', reach: 44,          // (she rings them a step off; the leap carries her onto him: bk in the poses)
    delay: 1.3,
    lead: [[0.2, 'qDash1', 0.2, 'in'], [0.42, 'qDash2', 0.22, 'lin'], [0.6, 'qSet', 0.18, 'out']],
    blows: [
      { at: 2.4, input: 'guard', wt: 9, str: 0.85, wind: -0.5, sfx: 'bwSwish', body: true, leap: true,
        keys: [[-1.6, 'lbCrouch', 0.2], [-1.2, 'lbRing', 0.4], [-0.8, 'lbSink', 0.4], [-0.5, 'lbLeap', 0.3, 'in'], [-0.2, 'lbTop', 0.3, 'out'],
          [0, 'lbSlam', 0.2, 'in'], [0.3, 'lbSlamF', 0.3, 'out']] },
    ],
    tail: [[0.5, 'qBackA', 0.3], [0.86, 'qBackB', 0.36, 'lin'], [1.1, 'qidle', 0.24, 'out']], end: 1.12,
  },
  // ---- Bell Patter
  bwPatter: {
    name: 'Bell Patter', who: 'bwquick', reach: 24, delay: 1.0,
    lead: [[0.2, 'qDash1', 0.2, 'in'], [0.42, 'qDash2', 0.22, 'lin'], [0.6, 'qSet', 0.18, 'out']],
    blows: [
      { at: 0.92, input: 'guard', wt: 3, str: 0.26, wind: -0.2, sfx: 'bwClank', body: true, side: 1,
        keys: [[-0.18, 'p1A', 0.14], [0, 'p1', 0.08, 'in'], [0.12, 'p1F', 0.12, 'out']] },
      { at: 1.16, input: 'guard', wt: 3, str: 0.26, wind: -0.1, sfx: 'bwClank', body: true, side: 2,
        keys: [[-0.06, 'p2A', 0.02], [0, 'p2', 0.06, 'in'], [0.1, 'p2F', 0.1, 'out']] },
      { at: 1.86, input: 'guard', wt: 3, str: 0.28, wind: -0.3, sfx: 'bwClank', body: true, side: 1,
        keys: [[-0.42, 'pTurn', 0.12], [-0.16, 'p3A', 0.24], [0, 'p3', 0.08, 'in'], [0.12, 'p3F', 0.12, 'out']] },
      { at: 2.08, input: 'guard', wt: 3, str: 0.28, wind: -0.08, sfx: 'bwClank', body: true, side: 2,
        keys: [[-0.04, 'p4A', 0.02], [0, 'p4', 0.04, 'in'], [0.12, 'p4F', 0.12, 'out']] },
      { at: 2.76, input: 'guard', wt: 6, str: 0.5, wind: -0.42, sfx: 'bwClap', body: true, clap: true, inflict: { id: 'confused', n: 3 },
        keys: [[-0.4, 'p5A', 0.12], [-0.14, 'p5B', 0.26], [0, 'p5', 0.1, 'in'], [0.2, 'p5F', 0.2, 'out']] },
    ],
    tail: [[0.4, 'qBackA', 0.26], [0.74, 'qBackB', 0.34, 'lin'], [0.98, 'qidle', 0.24, 'out']], end: 1.0,
  },
  // ---- Hush (from where she stands, at one of them)
  bwHush: {
    name: 'Hush', who: 'bwquick', ranged: true, delay: 0.9,
    lead: [[0.34, 'hsHold', 0.34], [0.8, 'hsStep', 0.46, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 2, str: 0.12, mag: 0.26, wind: -0.4, sfx: 'bwNote1', body: true, note: 1,
        keys: [[-0.3, 'hs1A', 0.3], [0, 'hs1', 0.2, 'out']] },
      { at: 1.92, input: 'guard', wt: 2, str: 0.12, mag: 0.26, wind: -0.3, sfx: 'bwNote2', body: true, note: 2,
        keys: [[-0.2, 'hs2A', 0.06], [0, 'hs2', 0.2, 'out']] },
      { at: 3.0, input: 'guard', wt: 3, str: 0.2, mag: 0.4, wind: -0.7, sfx: 'bwNote3', body: true, note: 3, inflict: { id: 'silence', n: 3 },
        keys: [[-0.7, 'hs3A', 0.22], [-0.24, 'hs3B', 0.46], [0, 'hs3', 0.22, 'out']] },
    ],
    tail: [[0.7, 'hs3F', 0.7], [1.2, 'qidle', 0.5, 'out']], end: 1.22,
  },
  // ---- Sour Peal (spread: each warped wave takes one of them)
  bwSour: {
    name: 'Sour Peal', who: 'bwquick', ranged: true, spread: true, delay: 1.0,
    lead: [[0.3, 'srGather', 0.3], [0.72, 'srCoil', 0.42, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 2, str: 0.14, mag: 0.3, wind: -0.3, sfx: 'bwSour', body: true, turn: 1, inflict: { id: 'weak', n: 4 },
        keys: [[-0.3, 'srA1', 0.18], [-0.12, 'srB1', 0.12, 'lin'], [0, 'sr1', 0.12, 'out']] },
      { at: 1.86, input: 'guard', wt: 2, str: 0.14, mag: 0.3, wind: -0.3, sfx: 'bwSour', body: true, turn: 2, inflict: { id: 'weak', n: 4 },
        keys: [[-0.34, 'srA2', 0.06], [-0.14, 'srB2', 0.2, 'lin'], [0, 'sr2', 0.14, 'out']] },
      { at: 2.6, input: 'guard', wt: 3, str: 0.18, mag: 0.38, wind: -0.5, sfx: 'bwSour', body: true, turn: 3, inflict: { id: 'weak', n: 4 },
        keys: [[-0.5, 'srA3', 0.08], [-0.18, 'srB3', 0.32, 'lin'], [0, 'sr3', 0.18, 'out']] },
    ],
    tail: [[0.5, 'srF', 0.5], [1.0, 'qidle', 0.5, 'out']], end: 1.02,
  },

  // ---- Full Peal: the pair. The tall one's move; the quick one's part is `partner` (poses of hers on the same clock,
  // played by js/foes/warden.js while he acts: lead keys from the move's start, then the blows' keys). spread: each
  // ring rolls over one of them.
  bwPeal: {
    name: 'Full Peal', who: 'bwtall', ranged: true, spread: true, delay: 1.6, pair: 'bwquick',
    lead: [[0.4, 'plPlant', 0.4], [1.0, 'plPump1', 0.6], [1.62, 'plPump2', 0.62], [2.12, 'plPump3', 0.5]],
    blows: [
      { at: 2.62, input: 'guard', wt: 3, str: 0.16, mag: 0.3, wind: -0.3, sfx: 'bwChime', body: true, ring: 1,
        keys: [[0, 'plHigh', 0.5], [0.14, 'plJolt', 0.13, 'out']] },
      { at: 3.02, input: 'guard', wt: 3, str: 0.16, mag: 0.3, wind: -0.2, sfx: 'bwChime', body: true, ring: 2,
        keys: [[0, 'plHigh2', 0.24], [0.15, 'plJolt2', 0.14, 'out']] },
      { at: 3.9, input: 'guard', wt: 10, str: 0.55, mag: 0.7, wind: -0.6, sfx: 'bwPeal', body: true, peal: true, inflict: { id: 'vuln', n: 4 },
        keys: [[-0.5, 'plLift', 0.22], [-0.16, 'plTop', 0.34], [0, 'plSlam', 0.16, 'in'], [0.4, 'plSlamF', 0.4, 'out']] },
    ],
    tail: [[0.7, 'plRise', 0.3], [1.5, 'idle', 0.8, 'out']], end: 1.52,
    // her part: [time from the move's start, pose, seconds taken, ease]; dx: how far she is carried toward him (0 at
    // her place .. 1 beside him), set by the poses' own pk channel
    partner: [[0.5, 'qpLook', 0.4], [1.0, 'qpRun1', 0.4, 'in'], [1.4, 'qpRun2', 0.4, 'lin'], [1.8, 'qpSet', 0.4, 'out'],
      [2.3, 'qpCrouch', 0.5], [2.52, 'qpLeap', 0.22, 'in'], [2.62, 'qpHit1', 0.1, 'in'], [2.86, 'qpAir', 0.24, 'out'], [3.0, 'qpHit2', 0.14, 'in'],
      [3.3, 'qpFall', 0.3, 'in'], [3.44, 'qpLand', 0.14, 'out'], [3.9, 'qpWatch', 0.46], [4.5, 'qpRun1', 0.5], [5.0, 'qpRun2', 0.5, 'lin'], [5.42, 'qidle', 0.42, 'out']],
  },
});

// Their turns. The tall one: the Full Peal on his second turn and every fourth after (when she is standing and can
// move); the Low Hum when none of the party is asleep (never twice running); otherwise Great Toll or Swing Back.
function bwTallAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  if (m.n === 1) return done('bwStrike');          // (more moves, Bell Wardens: he opens with a quick Sharp Ring)
  const mate = F.living('enemy').find(q => q.kind === 'bwquick' && !fxHelpless(q) && !q.broken);
  if (mate && (m.n === 2 || (m.n > 2 && (m.n - 2) % 4 === 0)) && m.prev !== 'bwPeal') return done('bwPeal');
  const asleep = F.living('hero').some(h => fxHas(h, 'sleep'));
  if (!asleep && m.prev !== 'bwHum' && (m.n % 3 === 1 || !m.hummed)) { m.hummed = true; return done('bwHum'); }
  return done(aiMix(F, u, ['bwToll', 'bwSwing', 'bwStrike'].filter(id => id !== m.prev)));          // (more moves, Bell Wardens: Sharp Ring)
}
// The quick one: Hush when none of the party is silenced, Sour Peal when none is weak, never the same ring twice
// running; otherwise her Bell Patter.
function bwQuickAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  const hs = F.living('hero'), has = id => hs.some(h => fxHas(h, id));
  if (!has('silence') && m.prev !== 'bwHush' && m.prev !== 'bwSour') return done('bwHush');
  if (!has('weak') && m.prev !== 'bwSour' && m.prev !== 'bwHush') return done('bwSour');
  if (m.prev === 'bwPatter' || m.prev === 'bwLeap') return done(!has('weak') ? 'bwSour' : 'bwHush');
  return done(m.hit = m.hit === 'bwPatter' ? 'bwLeap' : 'bwPatter');          // (more moves, Bell Wardens: Falling Bells, in turn with the patter)
}

// songUndo, spare: js/engine.js (plan 16, Bell Wardens), above
KITS.bwtall = { name: 'Tall Warden', art: 'bwtall', hp: 1800, stats: { str: 34, mag: 27, def: 18, res: 14, spd: 18 }, stagger: 44,
  weak: ['storm'], resist: ['earth'], songUndo: true, spare: 'healer',
  moves: ['bwToll', 'bwSwing', 'bwHum', 'bwPeal', 'bwStrike'], ai: bwTallAi };
KITS.bwquick = { name: 'Quick Warden', art: 'bwquick', hp: 1250, stats: { str: 27, mag: 30, def: 11, res: 18, spd: 30, eva: 10 }, stagger: 30,
  weak: ['frost'], resist: ['wind'], songUndo: true, spare: 'healer',
  moves: ['bwPatter', 'bwHush', 'bwSour', 'bwLeap'], ai: bwQuickAi };

// test fights: each alone beside the hero, and the pair where the run places them (the quick one in front)
FIGHTS.bwtall = { name: 'The Tall Warden', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'bwtall', x: 452, y: FIGHT_Y }] };
FIGHTS.bwquick = { name: 'The Quick Warden', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'bwquick', x: 452, y: FIGHT_Y }] };
FIGHTS.warden = { name: 'The Bell Wardens', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'bwquick', x: 440, y: FIGHT_Y + 14 }, { kind: 'bwtall', x: 522, y: FIGHT_Y - 14 }] };
// (for filming the Full Peal: he acts first)
FIGHTS.wardenPeal = Object.assign({}, FIGHTS.warden, { enemies: [{ kind: 'bwquick', x: 440, y: FIGHT_Y + 14, stats: { spd: 4 } }, { kind: 'bwtall', x: 522, y: FIGHT_Y - 14, stats: { spd: 60 } }] });
// act 3's party: the hero with the archer and the healer on the stage, the mage and the duelist on the bench
FIGHTS.wardenAct = withParty(FIGHTS.warden, [{ kind: 'archer' }, { kind: 'healer' }], [{ kind: 'mage' }, { kind: 'duelist' }]);
// the same without her (the duelist in her place), to see what she is worth
FIGHTS.wardenNoHeal = withParty(FIGHTS.warden, [{ kind: 'archer' }, { kind: 'duelist' }], [{ kind: 'mage' }]);
