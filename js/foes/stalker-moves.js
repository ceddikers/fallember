'use strict';
// Mire Stalker (area 1 act 2): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A tall heron-like thing from the reeds of the Frozen Mere (js/foes/stalker.js draws it). Act 2's trick is "mist and
// dodging": it stands back out of the line (Evasion 30), and when it sinks into its own mist it is harder still to
// hit (Evasion 55) until it comes out of it, which it does with its heaviest blow.
// Its moves (each thrown by a different part of it, each with its own rhythm):
//   Talon Kicks   it bounds over on its wings, rears, and kicks with one foot and at once with the other (two quick
//                 blows); a long pause while a wingbeat carries it up; then it comes down on him feet first (heavy).
//   Frost Gust    from where it stands: it rears with its wings high and beats them down twice; each beat rolls a
//                 sheet of freezing mist along the floor. Taken in full, a sheet Slows.
//   Hide in Mist  no blow. One hop on a wingbeat, and it sinks into the mist it raised (stance msMist: Evasion up).
//                 Quick: its next turn comes soon.
//   Wing Buffet   (more moves) its quick one: one wingbeat carries it over and it beats both wings down on him
//                 twice, fast, then leaps back out of the line.
//   Spear Lunge   the set piece, and how it leaves the mist. A long coil where it stands, the beak aimed; then the
//                 legs throw the whole bird across the floor behind its neck. One heavy blow. It yanks free and
//                 leaps back to where it stood.
// (No beak flurry: the user dislikes poke-style attacks. Its one beak strike is the lunge, thrown by the whole body.)

Object.assign(MOVES, {
  // ---- Talon Kicks. reach: its feet stand this far in front of him (the kicking foot is thrown 34 px forward)
  msKicks: {
    name: 'Talon Kicks', who: 'stalker', reach: 36, delay: 1.2,
    lead: [[0.18, 'inGather', 0.18], [0.4, 'inLeap', 0.22, 'in'], [0.62, 'inGlide', 0.22, 'lin'], [0.86, 'inLand', 0.24, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 4, str: 0.45, wind: -0.46, sfx: 'msCroak', body: true, kick: 1,
        keys: [[-0.42, 'k1Rear', 0.2], [-0.11, 'k1Cock', 0.3], [0, 'k1', 0.11, 'in'], [0.13, 'k1F', 0.13, 'out']] },
      { at: 1.84, input: 'guard', wt: 4, str: 0.45, wind: -0.16, sfx: 'msFlap', body: true, kick: 2,
        keys: [[-0.09, 'k2Cock', 0.09], [0, 'k2', 0.09, 'in'], [0.13, 'k2F', 0.13, 'out']] },
      { at: 2.92, input: 'guard', wt: 9, str: 0.9, wind: -0.74, sfx: 'msCroak', body: true, kick: 3,
        keys: [[-0.72, 'k3Sink', 0.2], [-0.44, 'k3Up', 0.28, 'out'], [-0.14, 'k3Hang', 0.3], [0, 'k3', 0.14, 'in'], [0.16, 'k3F', 0.16, 'out']] },
    ],
    tail: [[0.4, 'bkGather', 0.22], [0.6, 'bkLeap', 0.2, 'in'], [0.84, 'bkGlide', 0.24, 'lin'], [1.08, 'bkLand', 0.24, 'out'], [1.32, 'home', 0.22]], end: 1.34,
  },
  // ---- Frost Gust. gust: the sheet leaves its wings 0.2 s before it lands (as they come down)
  msGust: {
    name: 'Frost Gust', who: 'stalker', ranged: true, delay: 1.1,
    lead: [[0.24, 'gsSet', 0.24]],
    blows: [
      { at: 1.42, input: 'guard', wt: 5, str: 0.48, slow: 1, wind: -0.9, sfx: 'msCroak', body: true, gust: 1,
        keys: [[-0.84, 'gsRaise', 0.3], [-0.42, 'gsHigh', 0.4], [-0.3, 'gsBeat', 0.12, 'in'], [-0.2, 'gsBeatA', 0.1, 'lin'], [0, 'gsBeatF', 0.2, 'out']] },
      { at: 2.1, input: 'guard', wt: 6, str: 0.56, slow: 1, wind: -0.5, sfx: 'msFlap', body: true, gust: 2,
        keys: [[-0.36, 'gsRaise2', 0.16], [-0.28, 'gsBeat2', 0.08, 'in'], [-0.2, 'gsBeat2A', 0.08, 'lin'], [0, 'gsBeat2F', 0.2, 'out']] },
    ],
    tail: [[0.4, 'gsSettle', 0.28], [0.72, 'home', 0.3]], end: 0.74,
  },
  // ---- (more moves, Mire Stalker) Wing Buffet, its quick one: one wingbeat throws it across to him; it comes in
  // high with its wings up and beats them down on him twice, the whole body pitched in behind each beat, then
  // leaps back out of the line. 2 hits.
  msBuffet: {
    name: 'Wing Buffet', who: 'stalker', reach: 26, delay: 0.8,
    lead: [[0.12, 'wbGather', 0.12, 'out'], [0.32, 'wbLeap', 0.2, 'in'], [0.52, 'wbRise', 0.2, 'lin']],
    blows: [
      { at: 0.74, input: 'guard', wt: 4, str: 0.42, wind: -0.6, sfx: 'msCroak', body: true,
        keys: [[-0.1, 'wbHigh', 0.12, 'out'], [0, 'wbBeat', 0.1, 'in'], [0.14, 'wbBeatF', 0.14, 'out']] },
      { at: 1.08, input: 'guard', wt: 5, str: 0.5, body: true,
        keys: [[-0.1, 'wbUp2', 0.08, 'out'], [0, 'wbBeat2', 0.1, 'in'], [0.16, 'wbBeat2F', 0.16, 'out']] },
    ],
    tail: [[0.36, 'bkGather', 0.2], [0.56, 'bkLeap', 0.2, 'in'], [0.8, 'bkGlide', 0.24, 'lin'], [1.04, 'bkLand', 0.24, 'out'], [1.28, 'home', 0.22]], end: 1.3,
  },
  // ---- Hide in Mist: no blow. stance: the pose it keeps until its next move (engine.js). mist: for its effects
  msHide: {
    name: 'Hide in Mist', who: 'stalker', ranged: true, delay: 0.5, stance: 'msMist', mist: true,
    lead: [[0.2, 'stGather', 0.2], [0.4, 'stHop', 0.2, 'in'], [0.62, 'stHang', 0.22], [0.82, 'stLand', 0.2, 'in'], [1.2, 'stSink', 0.36], [1.5, 'msMist', 0.3]],
    blows: [], tail: [], end: 1.5,
  },
  // ---- Spear Lunge. reach: where its feet come down, the length of its thrown neck and beak short of him.
  // fromStance: it leaves its mist (engine.js)
  msLunge: {
    name: 'Spear Lunge', who: 'stalker', reach: 82, delay: 1.4, fromStance: true,
    lead: [[0.34, 'lgCoil1', 0.34]],
    // (more moves, Mire Stalker) re-timed slower (lands at 2.36 s, was 1.9): the coil now draws back in two
    // stages with the head weaving to aim between them, so the build reads and never holds still
    blows: [
      { at: 2.36, input: 'guard', wt: 12, str: 1.35, wind: -1.3, sfx: 'msCoil', body: true, lunge: true,
        keys: [[-1.56, 'lgCoil2', 0.46], [-1.0, 'lgAim', 0.56], [-0.3, 'lgCoil3', 0.7], [-0.07, 'lgLeap', 0.23, 'in'], [0, 'lgStrike', 0.07, 'lin'], [0.18, 'lgStrikeF', 0.18, 'out']] },
    ],
    tail: [[0.46, 'lgYank', 0.24], [0.68, 'bkGather', 0.22], [0.9, 'bkLeap', 0.22, 'in'], [1.16, 'bkGlide', 0.26, 'lin'], [1.42, 'bkLand', 0.26, 'out'], [1.66, 'home', 0.22]], end: 1.68,
  },
});

// stanceEva: the Evasion a pose held between turns adds (engine.js fightEva: plan 16, Mire Stalker)
KITS.stalker = { name: 'Mire Stalker', art: 'stalker', hp: 760, stats: { str: 31, def: 10, res: 14, spd: 25, eva: 30 }, stagger: 20, weak: ['storm'], resist: ['frost', 'water'],
  stanceEva: { msMist: 25 },
  moves: ['msKicks', 'msGust', 'msHide', 'msLunge', 'msBuffet'],
  // out of its mist it always lunges; otherwise its other three, mixed
  ai: (F, u) => (u.stance === 'msMist' ? 'msLunge' : aiMix(F, u, ['msKicks', 'msBuffet', 'msHide', 'msGust'])) };
FIGHTS.stalker = { name: 'A Mire Stalker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stalker', x: 452, y: FIGHT_Y }] };
